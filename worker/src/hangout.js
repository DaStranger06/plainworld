import { DurableObject } from 'cloudflare:workers';
import { check } from './filter.js';

// Hangout: a shared late-night cafe where every visitor is a glowing dot.
// One Durable Object per room holds the open WebSockets. It uses the hibernation API, so between
// messages the object sleeps and costs nothing; each visitor's state lives on their socket.
// Visitors move, sit, change colour, do a few fixed gestures, pick ready-made lines (sent as a number,
// src/data/say.ts) and type. Typing works only while TYPING in wrangler.toml is "on". A typed message
// goes through filter.js, then in the bar a safety model, is passed on, and is not stored; each person's
// last one stays on their own connection until they leave, so that a report can be checked. Everything is
// size-capped, validated and rate-limited. A private booth is the same object under a random 22-character name: two
// people, shared animations, and it wipes itself when the last one leaves.
//
// Free-plan budget: incoming WebSocket messages count 20 to 1 against 100,000 requests a day.
// Clients send a destination per tap (not a stream of positions), so a visitor sends a few
// messages a minute.

export const ROOM_CAP = 32;
export const PRIVATE_CAP = 2;
export const PRIVATE_KEY = /^[A-Za-z0-9_-]{22}$/;
const SAY = 47; // ready-made lines (src/data/say.ts)
const SAY_GAP = 1200;
const SHOWS = 6; // shared animations in private rooms
const SHOW_GAP = 6000;
const INVITE_GAP = 10000;
const MSG_GAP = 1200; const MSG_BURST = 8; const MSG_WINDOW = 30000; // typing: 8 messages in 30 seconds
const OUT_MS = 24 * 3600 * 1000; // someone removed after a report stays out for a day
const GUARD = '@cf/meta/llama-guard-3-8b';
const GUARD_DAY = 250; // checks a day before passing on, so the Ask page keeps its share of the free AI allowance
// Threats, crime, sexual crime, child safety, weapons, hate, sexual content. Someone saying they feel low (S11) is never silenced.
const STOP = /\bS(1|2|3|4|9|10|12)\b/;
const W = 1000;
const FLOOR = [430, 690]; // walkable band of the room, in room units (y)
const COLOURS = 8;
const SEATS = 14;
const ACTS = new Set(['sip', 'wave', 'nod', 'cheers', 'heart', 'note', 'zzz', 'pet', 'dance', 'right']);
const DRINKS = 5;
const KEYS = 22;
// Jukebox stations and how many tracks each has (src/data/hangout-music.ts). The last is the house
// band, which plays generated music on each device, with 3 records.
const STATIONS = [12, 13, 11, 10, 10, 11, 9, 8, 8, 9, 10, 12, 12, 12, 12, 7, 12, 3];
// Things in the room anyone can play or poke, heard and seen by everyone: bottles on the back bar
// (a glass xylophone), the double bass, the lamps, the ceiling fan, the ferry's horn, a knock at
// the door, the espresso machine's steam wand. n is which bottle, string or lamp. jam is a note played
// with the band: tune, instrument and note packed into one number (src/data/jam.ts encode).
const FX = { glass: 16, bass: 8, lamp: 2, fan: 1, horn: 1, knock: 1, steam: 1, jam: 256 };
const JB_COOLDOWN = 4000; // one song change per room every 4 seconds
const JB_OWN = 500; // but whoever changed it last may keep skipping (src/lib/jukebox-ask.ts)
const IDLE_MS = 90000; // a socket with no message or ping for this long is a ghost (a phone asleep)

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const num = (v, lo, hi, d) => (Number.isFinite(v) ? clamp(Math.round(v), lo, hi) : d);

export class Hangout extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Keep-alive pings are answered without waking the object.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    // The room's jukebox: which station, which track, and when it started. Everyone computes the
    // same playing position from this, so the whole room hears the same moment of the same song.
    this.jb = { s: 0, k: 0, at: 0, by: '' };
    ctx.blockConcurrencyWhile(async () => {
      const j = await ctx.storage.get('jb'); if (j) this.jb = j;
      this.priv = !!(await ctx.storage.get('priv'));
    });
  }

  /** Close sockets that have gone quiet: a phone put to sleep can hold a socket open for hours. */
  sweep(quiet = IDLE_MS) {
    const now = Date.now();
    for (const ws of this.ctx.getWebSockets()) {
      const p = ws.deserializeAttachment();
      if (!p) continue;
      let pinged = 0;
      try { pinged = this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() || 0; } catch {}
      if (now - Math.max(p.at || 0, pinged) > quiet) { this.leave(ws); try { ws.close(4003, 'idle'); } catch {} }
    }
  }
  async alarm() {
    this.sweep();
    await this.tidy();
    if (this.ctx.getWebSockets().length) await this.ctx.storage.setAlarm(Date.now() + 60000);
    else if (this.priv) await this.forget();
  }
  /** An empty private room keeps nothing. */
  async forget() { this.priv = false; this.jb = { s: 0, k: 0, at: 0, by: '' }; await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async keepSweeping() {
    if ((await this.ctx.storage.getAlarm()) == null) await this.ctx.storage.setAlarm(Date.now() + 60000);
  }

  typing() { return this.env.TYPING === 'on'; }
  /** A one-way mark for an address, so a removed person can be kept out without storing the address. */
  async mark(ip) {
    let salt = await this.ctx.storage.get('salt');
    if (!salt) { salt = crypto.randomUUID(); await this.ctx.storage.put('salt', salt); }
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ip));
    return [...new Uint8Array(d).slice(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  async tidy() { for (const [k, until] of await this.ctx.storage.list({ prefix: 'out:' })) if (until < Date.now()) await this.ctx.storage.delete(k); }
  /** The safety model's verdict: '' when it sees nothing wrong or cannot answer in time, else its categories. */
  async guard(text) {
    try {
      const r = await Promise.race([
        this.env.AI.run(GUARD, { messages: [{ role: 'user', content: text }], max_tokens: 20, temperature: 0 }),
        new Promise((_, no) => setTimeout(() => no(new Error('slow')), 2500)),
      ]);
      const v = typeof r.response === 'string' ? r.response : JSON.stringify(r.response ?? '');
      return /unsafe|"safe":\s*false/i.test(v) ? v : '';
    } catch { return ''; }
  }
  /** Before a message reaches strangers in the bar. */
  async screen(text) {
    const day = Math.floor(Date.now() / 86400000);
    if (this.guardDay !== day) { this.guardDay = day; this.guarded = 0; }
    if (this.guarded++ >= GUARD_DAY) return true;
    return !STOP.test(await this.guard(text));
  }

  people() {
    const out = [];
    for (const ws of this.ctx.getWebSockets()) {
      const p = ws.deserializeAttachment();
      if (p && p.ready) out.push({ ws, p });
    }
    return out;
  }

  async fetch(request) {
    const priv = PRIVATE_KEY.test(new URL(request.url).searchParams.get('room') || '');
    this.sweep(priv ? 40000 : IDLE_MS); // a booth has two seats, so a phone that dropped off must not hold one
    if (request.headers.get('Upgrade') !== 'websocket') {
      return Response.json({ here: this.people().length });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const full = this.ctx.getWebSockets().length >= (priv ? PRIVATE_CAP : ROOM_CAP);
    const h = await this.mark(request.headers.get('CF-Connecting-IP') || '');
    this.ctx.acceptWebSocket(server);
    if ((await this.ctx.storage.get(`out:${h}`)) > Date.now()) { server.close(4004, 'removed'); return new Response(null, { status: 101, webSocket: client }); }
    if (full) {
      server.send(JSON.stringify({ t: 'full' }));
      server.close(4001, 'full');
    } else {
      server.serializeAttachment({ id: crypto.randomUUID().slice(0, 8), priv, h, ready: false, tokens: 12, at: Date.now(), strikes: 0 });
    }
    if (priv && !this.priv) { this.priv = true; this.ctx.storage.put('priv', true); }
    await this.keepSweeping();
    return new Response(null, { status: 101, webSocket: client });
  }

  send(ws, msg) { try { ws.send(msg); } catch {} }
  broadcast(msg, except) {
    const s = JSON.stringify(msg);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except) continue;
      const p = ws.deserializeAttachment();
      if (p && p.ready) this.send(ws, s);
    }
  }

  async webSocketMessage(ws, raw) {
    const p = ws.deserializeAttachment();
    if (!p) return;
    if (typeof raw !== 'string' || raw.length > 900) return this.kick(ws, 'size');
    // Token bucket: about 6 messages a second sustained, bursts of 12.
    const now = Date.now();
    p.tokens = Math.min(12, p.tokens + ((now - p.at) / 1000) * 6);
    p.at = now;
    if (p.tokens < 1) {
      p.strikes += 1;
      ws.serializeAttachment(p);
      if (p.strikes > 40) this.kick(ws, 'flood');
      return;
    }
    p.tokens -= 1;
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m.t !== 'string') return;

    if (m.t === 'hi' && !p.ready) {
      p.ready = true;
      p.c = num(m.c, 0, COLOURS - 1, Math.floor(Math.random() * COLOURS));
      p.x = num(m.x, 0, W, 500);
      p.y = num(m.y, FLOOR[0], FLOOR[1], 640);
      p.s = -1;
      p.cup = -1;
      p.v = num(m.v, 0, 999, 0);
      ws.serializeAttachment(p);
      const others = this.people().filter((o) => o.ws !== ws).map(({ p: o }) => pub(o));
      this.send(ws, JSON.stringify({ t: 'all', me: p.id, p: others, jb: this.jb, now: Date.now(), typing: this.typing() }));
      this.broadcast({ t: 'join', ...pub(p) }, ws);
      return;
    }
    if (!p.ready) return;

    if (m.t === 'go') {
      p.x = num(m.x, 0, W, p.x);
      p.y = num(m.y, FLOOR[0], FLOOR[1], p.y);
      p.s = -1;
      ws.serializeAttachment(p);
      this.broadcast({ t: 'go', id: p.id, x: p.x, y: p.y }, ws);
    } else if (m.t === 'sit') {
      const s = num(m.s, 0, SEATS - 1, -1);
      if (s < 0) return;
      const taken = this.people().some(({ ws: o, p: q }) => o !== ws && q.s === s);
      if (taken) { this.send(ws, JSON.stringify({ t: 'taken', s })); return; }
      p.s = s;
      ws.serializeAttachment(p);
      this.broadcast({ t: 'sit', id: p.id, s }, ws);
    } else if (m.t === 'col') {
      p.c = num(m.c, 0, COLOURS - 1, p.c);
      ws.serializeAttachment(p);
      this.broadcast({ t: 'col', id: p.id, c: p.c }, ws);
    } else if (m.t === 'cup') {
      p.cup = m.k === -1 ? -1 : num(m.k, 0, DRINKS - 1, 0);
      ws.serializeAttachment(p);
      this.broadcast({ t: 'cup', id: p.id, k: p.cup }, ws);
    } else if (m.t === 'gift' && typeof m.to === 'string') {
      // A drink sent to someone else: it lands in their hand for everyone.
      const k = num(m.k, 0, DRINKS - 1, 0);
      const target = this.people().find(({ p: q }) => q.id === m.to);
      if (!target || target.ws === ws) return;
      target.p.cup = k; target.ws.serializeAttachment(target.p);
      ws.serializeAttachment(p);
      this.broadcast({ t: 'gift', from: p.id, to: m.to, k });
    } else if (m.t === 'key') {
      // A note on the piano, heard by everyone in the room. Only from the piano bench.
      if (p.s !== SEATS - 1) return;
      p.tokens += 0.5; // notes are cheap, so a quick run of keys is not cut off
      ws.serializeAttachment(p);
      this.broadcast({ t: 'key', id: p.id, n: num(m.n, 0, KEYS - 1, 0) }, ws);
    } else if (m.t === 'jb') {
      // Someone picked a station or skipped a song: it changes for the whole room.
      ws.serializeAttachment(p);
      const st = num(m.s, 0, STATIONS.length - 1, -1);
      const now = Date.now();
      if (st < 0 || now - this.jb.at < (this.jb.by === p.id ? JB_OWN : JB_COOLDOWN)) { this.send(ws, JSON.stringify({ t: 'jb', ...this.jb, now })); return; }
      this.jb = { s: st, k: num(m.k, 0, STATIONS[st] - 1, 0), at: now, by: p.id };
      this.ctx.storage.put('jb', this.jb);
      this.broadcast({ t: 'jb', ...this.jb, now });
    } else if (m.t === 'dart') {
      // A dart at the board by the door: where it landed (board units) and the score.
      ws.serializeAttachment(p);
      this.broadcast({ t: 'dart', id: p.id, x: num(m.x, -40, 40, 0), y: num(m.y, -40, 40, 0), v: num(m.v, 0, 60, 0) }, ws);
    } else if (m.t === 'fx' && Object.hasOwn(FX, m.f)) {
      if (m.f === 'glass' || m.f === 'bass' || m.f === 'jam') p.tokens += 0.5; // notes are cheap, like piano keys
      ws.serializeAttachment(p);
      this.broadcast({ t: 'fx', id: p.id, f: m.f, n: num(m.n, 0, FX[m.f] - 1, 0) }, ws);
    } else if (m.t === 'say') {
      const n = num(m.n, 0, SAY - 1, -1);
      const quiet = n < 0 || now - (p.said || 0) < SAY_GAP;
      if (!quiet) p.said = now;
      ws.serializeAttachment(p);
      if (!quiet) this.broadcast({ t: 'say', id: p.id, n }, ws);
    } else if (m.t === 'msg') {
      const recent = (p.typed || []).filter((at) => now - at < MSG_WINDOW);
      const r = !this.typing() ? { why: 'off' } : now - (recent.at(-1) || 0) < MSG_GAP || recent.length >= MSG_BURST ? { why: 'fast' } : check(m.x);
      if (!r.why && r.text === p.last && recent.length) r.why = 'same';
      if (!r.why) { recent.push(now); p.last = r.text; }
      p.typed = recent;
      ws.serializeAttachment(p);
      if (!r.why && !p.priv && !(await this.screen(r.text))) r.why = 'word';
      if (r.why) this.send(ws, JSON.stringify({ t: 'held', why: r.why }));
      else this.broadcast({ t: 'msg', id: p.id, x: r.text });
    } else if (m.t === 'report' && typeof m.to === 'string') {
      // One report plus the safety model, or two reports from different people, removes someone for a day.
      ws.serializeAttachment(p);
      const target = this.people().find(({ p: q }) => q.id === m.to);
      if (!target || target.ws === ws || !target.p.last || (target.p.reps || []).includes(p.h)) return;
      const bad = await this.guard(target.p.last);
      const q = target.ws.deserializeAttachment(); // it may have changed while we asked
      if (!q?.ready) return;
      q.reps = [...(q.reps || []), p.h].slice(-4);
      target.ws.serializeAttachment(q);
      if (!bad && q.reps.length < 2) return;
      await this.ctx.storage.put(`out:${q.h}`, Date.now() + OUT_MS);
      this.leave(target.ws);
      try { target.ws.close(4004, 'removed'); } catch {}
    } else if (m.t === 'invite' && typeof m.to === 'string' && typeof m.k === 'string' && PRIVATE_KEY.test(m.k)) {
      // "Come to a booth": only the person asked sees it, with the key to the booth.
      const target = this.people().find(({ p: q }) => q.id === m.to);
      const ok = !p.priv && target && target.ws !== ws && now - (p.asked || 0) >= INVITE_GAP;
      if (ok) p.asked = now;
      ws.serializeAttachment(p);
      if (ok) this.send(target.ws, JSON.stringify({ t: 'invite', id: p.id, k: m.k }));
    } else if (m.t === 'show') {
      // An animation for the whole private room. The seed makes everyone's look the same.
      ws.serializeAttachment(p);
      const n = num(m.n, 0, SHOWS - 1, -1);
      if (!p.priv || n < 0 || now - (this.shownAt || 0) < SHOW_GAP) return;
      this.shownAt = now;
      this.broadcast({ t: 'show', id: p.id, n, r: Math.floor(Math.random() * 1e9) });
    } else if (m.t === 'act' && ACTS.has(m.a)) {
      ws.serializeAttachment(p);
      this.broadcast({ t: 'act', id: p.id, a: m.a }, ws);
    } else {
      ws.serializeAttachment(p);
    }
  }

  kick(ws, why) { try { ws.close(4002, why); } catch {} }

  leave(ws) {
    const p = ws.deserializeAttachment();
    if (p && p.ready) {
      p.ready = false;
      try { ws.serializeAttachment(p); } catch {}
      this.broadcast({ t: 'bye', id: p.id }, ws);
    }
  }
  async webSocketClose(ws, code) { this.leave(ws); try { ws.close(1000, 'bye'); } catch {} await this.lastOut(ws); }
  async webSocketError(ws) { this.leave(ws); await this.lastOut(ws); }
  async lastOut(ws) { if (this.priv && !this.ctx.getWebSockets().some((o) => o !== ws)) await this.forget(); }
}

const pub = (p) => ({ id: p.id, c: p.c, x: p.x, y: p.y, s: p.s, cup: p.cup, v: p.v || 0 });
