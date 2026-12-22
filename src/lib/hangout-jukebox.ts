// The Hangout jukebox player. The room agrees on {station, track, started at}; each visitor's
// browser works out where in the song the room is and plays it from there, so everyone hears the
// same moment. Streams come straight from the Internet Archive through a plain <audio> element
// (no CORS needed). Two elements take turns so the next song can fade in.
import { STATIONS, HOUSE, PICK_LIFE, trackUrl, scheduleAt, programmeAt, type Track } from '../data/hangout-music';

export type JbState = { s: number; k: number; at: number };

export class Jukebox {
  els = [new Audio(), new Audio()];
  cur = 0;
  state: JbState = { s: 0, k: 0, at: 0 };
  skew = 0; // server clock minus ours
  on = false;
  vol = 0.7;
  playing: { s: number; i: number; at: number } | null = null;
  bad = new Set<string>();
  onTrack?: (s: number, i: number, tr: Track | null) => void;
  onHouse?: (k: number | null) => void;
  private timer = 0;
  private fades = new Map<HTMLAudioElement, number>();

  constructor() {
    for (const el of this.els) {
      el.preload = 'auto';
      el.addEventListener('ended', () => { if (el === this.el) this.sync(true); });
      el.addEventListener('error', () => { if (el === this.el && this.playing) { this.bad.add(el.src); this.skipLocal(); } });
    }
  }
  get el() { return this.els[this.cur]; }
  /** The song is on its way but not sounding yet. */
  get loading() { return this.on && !!this.playing && (this.el.paused || this.el.readyState < 3); }
  /** Call inside a tap: iPhones only let an audio element play later if a tap touched it first. */
  unlock() { for (const el of this.els) if (!el.src) el.load(); }
  now() { return Date.now() + this.skew; }

  set(st: JbState, serverNow?: number) {
    if (serverNow) this.skew = serverNow - Date.now();
    this.state = { s: st.s, k: st.k, at: st.at };
    this.playing = null; this.sync(true);
  }
  setOn(on: boolean) {
    if (on && this.on) return; // already playing: do not load the song twice
    this.on = on;
    if (!on) { for (const el of this.els) this.fade(el, 0, 0.4, true); this.onHouse?.(null); this.playing = null; clearInterval(this.timer); this.timer = 0; return; }
    this.playing = null; this.sync(true);
    if (!this.timer) this.timer = window.setInterval(() => this.sync(false), 3000);
  }
  /** Where the room is now. Station HOUSE has no schedule: it is generated on each device. */
  where() {
    const { s, k, at } = this.state; const now = this.now();
    // Nobody has picked a record lately: the room runs the day's programme through the whole crate.
    if (!at || now - at > PICK_LIFE) return programmeAt(now);
    if (s >= HOUSE || !STATIONS[s]) return null;
    return { s, ...scheduleAt(s, k, at, now) };
  }
  current(): Track | null { const w = this.where(); return w ? STATIONS[w.s].tracks[w.i] : null; }

  sync(force: boolean) {
    const { s, k, at } = this.state;
    if (s >= HOUSE && at && this.now() - at <= PICK_LIFE) { this.onTrack?.(s, k, null); if (this.on) { for (const el of this.els) this.fade(el, 0, 0.6, true); this.onHouse?.(k); } this.playing = null; return; }
    this.onHouse?.(null);
    const w = this.where(); if (!w) return;
    const tr = STATIONS[w.s].tracks[w.i];
    const same = this.playing && this.playing.s === w.s && this.playing.i === w.i;
    if (same && !force) {
      // Drifted (buffering, a slow phone)? Jump back to where the room is.
      const el = this.el;
      if (this.on && !el.paused && Math.abs(el.currentTime - w.off) > 6 && el.seekable.length) el.currentTime = w.off;
      if (this.on && el.paused && !el.ended && el.readyState >= 2) el.play().then(() => { if (this.el === el && this.on) this.fade(el, this.vol, 1.2); }).catch(() => {});
      return;
    }
    if (same && force && w.left < 6) { window.setTimeout(() => this.sync(true), w.left * 1000 + 300); return; }
    if (same) return;
    const mine = this.playing = { s: w.s, i: w.i, at: this.state.at };
    this.onTrack?.(w.s, w.i, tr);
    if (!this.on) return;
    const prev = this.el; this.cur = 1 - this.cur; const el = this.el;
    this.fade(prev, 0, 1.2, true);
    clearInterval(this.fades.get(el)); // it may still be fading out, which would end in a pause
    el.src = trackUrl(tr); el.volume = 0;
    // Skipped again while this one was loading? Then it must never start, or two songs overlap.
    const current = () => this.playing === mine && this.el === el && this.on;
    const seek = () => {
      const pos = current() ? this.where() : null;
      // A few seconds late is fine, and starting at the top is much quicker than jumping ahead.
      if (pos && pos.i === w.i && pos.off > 5 && pos.off < tr.len - 2) { try { el.currentTime = pos.off; } catch {} }
    };
    if (el.readyState >= 1) seek(); else el.addEventListener('loadedmetadata', seek, { once: true });
    // Asked for straight away, while the tap still counts: phones refuse a play() that comes later.
    el.play().then(() => { if (current()) this.fade(el, this.vol, 1.2); }).catch(() => {});
  }
  /** A track would not load: play the next one here (the rest of the room is unaffected). */
  skipLocal() {
    const w = this.where(); if (!w) return;
    const n = STATIONS[w.s].tracks.length;
    let i = (w.i + 1) % n; let guard = 0;
    while (this.bad.has(trackUrl(STATIONS[w.s].tracks[i])) && guard++ < n) i = (i + 1) % n;
    this.state = { s: w.s, k: i, at: this.now() }; // from its start, right now
    this.playing = null; this.sync(true);
  }
  fade(el: HTMLAudioElement, to: number, secs: number, pauseAfter = false) {
    clearInterval(this.fades.get(el));
    const from = el.volume; const t0 = performance.now();
    const id = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / (secs * 1000));
      try { el.volume = Math.max(0, Math.min(1, from + (to - from) * k)); } catch {}
      if (k >= 1) { clearInterval(id); if (pauseAfter && to === 0) el.pause(); }
    }, 50);
    this.fades.set(el, id);
  }
}
