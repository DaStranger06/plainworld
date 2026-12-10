import { DurableObject } from 'cloudflare:workers';

// Hangout: a shared late-night cafe where every visitor is a glowing dot.
// One Durable Object per room holds the open WebSockets. It uses the hibernation API, so between
// messages the object sleeps and costs nothing; each visitor's state lives on their socket.
// There is no chat: visitors can only move, sit, change colour and do a few fixed gestures,
// so there is nothing to moderate. Every message is size-capped, validated and rate-limited.
//
// Free-plan budget: incoming WebSocket messages count 20 to 1 against 100,000 requests a day.
// Clients send a destination per tap (not a stream of positions), so a visitor sends a few
// messages a minute.

export const ROOM_CAP = 32;
const W = 1000;
const FLOOR = [430, 690]; // walkable band of the room, in room units (y)
const COLOURS = 8;
const SEATS = 14;
const ACTS = new Set(['sip', 'wave', 'nod', 'cheers', 'heart', 'note', 'zzz', 'pet']);
const DRINKS = 5;
const KEYS = 22;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const num = (v, lo, hi, d) => (Number.isFinite(v) ? clamp(Math.round(v), lo, hi) : d);

export class Hangout extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // Keep-alive pings are answered without waking the object.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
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
    if (request.headers.get('Upgrade') !== 'websocket') {
      return Response.json({ here: this.people().length });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const full = this.ctx.getWebSockets().length >= ROOM_CAP;
    this.ctx.acceptWebSocket(server);
    if (full) {
      server.send(JSON.stringify({ t: 'full' }));
      server.close(4001, 'full');
    } else {
      server.serializeAttachment({ id: crypto.randomUUID().slice(0, 8), ready: false, tokens: 12, at: Date.now(), strikes: 0 });
    }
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
    if (typeof raw !== 'string' || raw.length > 200) return this.kick(ws, 'size');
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
      ws.serializeAttachment(p);
      const others = this.people().filter((o) => o.ws !== ws).map(({ p: o }) => pub(o));
      this.send(ws, JSON.stringify({ t: 'all', me: p.id, p: others }));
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
  async webSocketClose(ws, code) { this.leave(ws); try { ws.close(1000, 'bye'); } catch {} }
  async webSocketError(ws) { this.leave(ws); }
}

const pub = (p) => ({ id: p.id, c: p.c, x: p.x, y: p.y, s: p.s, cup: p.cup });
