// The six shared animations of a private room, drawn over the painting in room units.
// Everything is worked out from a seed the room hands out, so friends see the same planes and fish.
// With reduced motion each one is a still picture that fades in and out.
import { WINDOW, COLOURS, BAR } from './hangout-art';
import { SHOWS } from '../data/say';
import type { Room } from './hangout-room';

const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ease = (k: number) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const PAPER = ['#f1e8d4', '#e9b334', '#d86f4a', '#a8c8ff', '#f49ac1', '#8fb8a8'];
type P = { a: number; b: number; c: number; d: number; e: number; col: string; popped?: number };

export class Shows {
  n = -1; at = 0; parts: P[] = []; from = { x: 430, y: 560 };
  onPop?: () => void;
  constructor(private room: Room) {
    room.overlay = (g) => this.draw(g);
    room.outside = (g) => this.outside(g);
  }
  get busy() { return this.n >= 0; }
  play(n: number, seed: number, from?: { x: number; y: number }) {
    if (!SHOWS[n]) return;
    const r = rng(seed); const count = [16, 130, 28, 120, 9, 11][n];
    this.n = n; this.at = this.room.t; this.from = from ?? this.from;
    this.parts = Array.from({ length: count }, (_, i) => ({ a: r(), b: r(), c: r(), d: r(), e: r(), col: (n === 5 ? COLOURS : PAPER)[i % (n === 5 ? COLOURS.length : PAPER.length)] }));
    if (n === 4) this.room.lookAt(WINDOW.x);
  }
  stop() { if (this.n === 4) this.room.look = null; this.n = -1; this.parts = []; this.room.lift = 0; }

  /** Seconds in, and how visible: with reduced motion the clock stands still halfway. */
  private clock() {
    const secs = SHOWS[this.n].secs; const real = this.room.t - this.at;
    if (real >= secs) { this.stop(); return null; }
    const vis = Math.min(1, real / 0.6, (secs - real) / 1.4);
    return { e: this.room.reduced ? secs * 0.42 : real, secs, vis: ease(vis) };
  }
  private view() { const r = this.room; return { x: r.camX, y: r.camY, w: r.vw / r.scale, h: r.vh / r.scale }; }

  /** True if a soap bubble was popped. */
  tap(x: number, y: number) {
    if (this.n !== 2) return false;
    const e = this.room.reduced ? SHOWS[2].secs * 0.42 : this.room.t - this.at;
    for (const p of this.parts) {
      const q = this.bubbleAt(p, e); if (p.popped || !q) continue;
      if (Math.hypot(x - q.x, y - q.y) < q.r + 12 / Math.min(1, this.room.scale)) { p.popped = this.room.t; this.onPop?.(); return true; }
    }
    return false;
  }
  private bubbleAt(p: P, e: number) {
    const t = e - p.a * 7; if (t < 0) return null;
    const y = 700 - t * (52 + p.b * 46); if (y < -40) return null;
    return { x: 40 + p.c * 920 + Math.sin(t * 0.9 + p.d * 6) * 22, y, r: 9 + p.e * 17 };
  }

  private draw(g: CanvasRenderingContext2D) {
    if (this.n < 0 || this.n === 4) return;
    const c = this.clock(); if (!c) return;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    [this.planes, this.confetti, this.bubbles, this.snow, () => {}, this.sea][this.n].call(this, g, c.e, c.secs, c.vis);
    g.restore(); g.globalAlpha = 1;
  }

  private planes(g: CanvasRenderingContext2D, e: number, _s: number, vis: number) {
    for (const p of this.parts) {
      const t = e - p.a * 2.6; if (t < 0) continue;
      const dir = p.b < 0.5 ? -1 : 1; const sp = 120 + p.c * 90; const loop = p.d > 0.6;
      const pos = (u: number) => {
        let x = this.from.x + dir * sp * u; let y = this.from.y - 34 - (150 + p.e * 260) * (1 - Math.exp(-u * 0.9)) + Math.sin(u * 1.7 + p.d * 6) * 14 + u * u * 3;
        if (loop) { const q = ease((u - 1.1) / 1.1) * Math.PI * 2; x += dir * Math.sin(q) * 44; y -= (1 - Math.cos(q)) * 44; }
        return { x, y };
      };
      const a = pos(t); const b = pos(t + 0.03);
      g.save(); g.translate(a.x, a.y); g.rotate(Math.atan2(b.y - a.y, b.x - a.x)); if (dir < 0) g.scale(1, -1);
      const k = 1 + p.c * 0.7; g.scale(k, k); g.globalAlpha = vis * Math.min(1, t * 5);
      g.fillStyle = p.col; g.beginPath(); g.moveTo(17, 0); g.lineTo(-13, -10); g.lineTo(-7, 0); g.fill();
      g.fillStyle = '#2a1d1566'; g.beginPath(); g.moveTo(17, 0); g.lineTo(-7, 0); g.lineTo(-10, 6); g.fill();
      g.fillStyle = p.col; g.globalAlpha *= 0.82; g.beginPath(); g.moveTo(17, 0); g.lineTo(-7, 0); g.lineTo(-15, -3); g.fill();
      g.restore();
    }
  }

  private confetti(g: CanvasRenderingContext2D, e: number, secs: number, vis: number) {
    const v = this.view();
    for (const p of this.parts) {
      const t = e - p.a * 2.4; if (t < 0) continue;
      const rest = 470 + p.b * 215; const y0 = v.y - 20; const fall = 95 + p.c * 80; const y = Math.min(rest, y0 + t * fall); const down = y >= rest;
      const x = v.x + p.d * v.w + (down ? Math.sin(((rest - y0) / fall) * 1.6 + p.e * 6) : Math.sin(t * 1.6 + p.e * 6)) * 20;
      const turn = down ? 0.9 : Math.cos(t * 5 + p.e * 9);
      g.save(); g.translate(x, y); g.rotate(p.e * 6 + (down ? 0 : t * 0.8)); g.scale(1, down ? 0.4 : turn);
      g.globalAlpha = vis * (down ? 0.85 : 1) * Math.min(1, secs - e); g.fillStyle = p.col;
      if (p.c > 0.66) { g.beginPath(); g.moveTo(-5, 4); g.lineTo(5, 4); g.lineTo(0, -5); g.fill(); } else g.fillRect(-3.5, -5, 7, 10);
      g.restore();
    }
  }

  private bubbles(g: CanvasRenderingContext2D, e: number, _s: number, vis: number) {
    for (const p of this.parts) {
      const q = this.bubbleAt(p, e); if (!q) continue;
      if (p.popped) {
        const k = (this.room.t - p.popped) / 0.35; if (k > 1) continue;
        g.globalAlpha = vis * (1 - k); g.strokeStyle = '#eef6ff'; g.lineWidth = 1.6;
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(q.x + Math.cos(a) * q.r * (0.9 + k * 0.4), q.y + Math.sin(a) * q.r * (0.9 + k * 0.4)); g.lineTo(q.x + Math.cos(a) * q.r * (1.1 + k * 0.7), q.y + Math.sin(a) * q.r * (1.1 + k * 0.7)); g.stroke(); }
        continue;
      }
      g.globalAlpha = vis * 0.12; g.fillStyle = p.col; g.beginPath(); g.arc(q.x, q.y, q.r, 0, Math.PI * 2); g.fill();
      g.globalAlpha = vis * 0.8; g.lineWidth = 1.3; g.strokeStyle = '#dbe9f5'; g.stroke();
      g.globalAlpha = vis * 0.9; g.strokeStyle = p.col; g.lineWidth = 1.8; g.beginPath(); g.arc(q.x, q.y, q.r * 0.8, 0.5, 1.5); g.stroke();
      g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(q.x, q.y, q.r * 0.72, Math.PI * 1.12, Math.PI * 1.42); g.stroke();
    }
  }

  private snow(g: CanvasRenderingContext2D, e: number, secs: number, vis: number) {
    const v = this.view();
    // It settles on the counter, then melts.
    const deep = ease(e / 6) * ease((secs - e) / 3) * 7;
    if (deep > 0.2) {
      g.globalAlpha = 0.92; g.fillStyle = '#eef1f4'; g.beginPath(); g.moveTo(BAR.x0, BAR.top + 5);
      for (let x = BAR.x0; x <= BAR.x1; x += 12) g.lineTo(x, BAR.top + 4 - deep * (0.7 + 0.3 * Math.sin(x * 0.09) * Math.sin(x * 0.031)));
      g.lineTo(BAR.x1, BAR.top + 5); g.fill();
    }
    g.strokeStyle = '#f4f7fa';
    for (const p of this.parts) {
      const sp = 26 + p.b * 34; const H = v.h + 40; const y = v.y - 20 + ((p.a * H + e * sp) % H);
      if (e < 3 && y > v.y - 20 + e * sp + 60 * e) continue; // the first flakes arrive from the ceiling
      const x = v.x + p.c * v.w + Math.sin(e * 0.7 + p.d * 6) * 18; const r = 2 + p.e * 4;
      g.globalAlpha = vis * (0.55 + p.e * 0.4); g.lineWidth = 0.9 + p.e * 0.5;
      const w = p.d * 3 + e * 0.3; g.beginPath();
      for (let i = 0; i < 3; i++) { const a = w + (i * Math.PI) / 3; g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      g.stroke();
    }
  }

  private outside(g: CanvasRenderingContext2D) {
    if (this.n !== 4) return;
    const c = this.clock(); if (!c) return;
    const top = WINDOW.y0 + 124;
    g.save(); g.beginPath(); g.rect(WINDOW.x0, top, WINDOW.x1 - WINDOW.x0, WINDOW.y1 - top); g.clip(); g.lineCap = 'round';
    this.parts.forEach((p, i) => {
      const t = c.e - i * 1.05 - p.a * 0.4; if (t < 0 || t > 2.6) return;
      const x = WINDOW.x0 + 45 + p.b * (WINDOW.x1 - WINDOW.x0 - 90); const y = top + 32 + p.c * 46;
      if (t < 0.6) { const q = t / 0.6; const y1 = WINDOW.y1 + (y - WINDOW.y1) * q; g.globalAlpha = c.vis * 0.9; g.strokeStyle = '#ffe2b0'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y1 + 12); g.stroke(); return; }
      const q = (t - 0.6) / 2; const r = (42 + p.d * 30) * (1 - Math.exp(-q * 5));
      g.globalAlpha = c.vis * Math.max(0, 1 - q); g.lineWidth = 2;
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * Math.PI * 2 + p.e; const l = k % 2 ? 0.72 : 1; g.strokeStyle = k % 2 ? '#fff0cf' : p.col;
        g.beginPath(); g.moveTo(x + Math.cos(a) * r * l * 0.72, y + Math.sin(a) * r * l * 0.72 + q * q * 26); g.lineTo(x + Math.cos(a) * r * l, y + Math.sin(a) * r * l + q * q * 30); g.stroke();
      }
    });
    g.restore(); g.globalAlpha = 1;
  }

  private sea(g: CanvasRenderingContext2D, e: number, secs: number, _vis: number) {
    const v = this.view(); const full = ease(e / 3) * ease((secs - e) / 2.6);
    this.room.lift = full;
    const top = v.y + v.h + 14 - full * (v.h + 60);
    g.fillStyle = '#0f4a5c'; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(v.x, v.y + v.h);
    for (let x = v.x; x <= v.x + v.w + 12; x += 12) g.lineTo(x, top + Math.sin(x * 0.024 + e * 2) * 7);
    g.lineTo(v.x + v.w + 12, v.y + v.h); g.fill();
    g.save(); g.beginPath(); g.rect(v.x, Math.max(v.y, top + 8), v.w, v.h + 20); g.clip();
    // A whale goes by behind the fish.
    const wx = v.x - 260 + ((e - 3.4) / 10) * (v.w + 560); const wy = v.y + v.h * 0.36 + Math.sin(e * 0.8) * 10;
    g.globalAlpha = 0.6 * full; g.fillStyle = '#0a2c3a'; const tail = Math.sin(e * 1.6) * 14;
    g.beginPath(); g.moveTo(wx + 170, wy + 8); g.bezierCurveTo(wx + 168, wy - 52, wx + 40, wy - 62, wx - 60, wy - 14); g.quadraticCurveTo(wx - 110, wy + 2, wx - 146, wy + tail * 0.6);
    g.lineTo(wx - 186, wy - 26 + tail); g.lineTo(wx - 172, wy + 4 + tail); g.lineTo(wx - 190, wy + 26 + tail); g.lineTo(wx - 142, wy + 14 + tail * 0.6);
    g.bezierCurveTo(wx - 60, wy + 46, wx + 90, wy + 58, wx + 170, wy + 8); g.fill();
    g.globalAlpha = 0.5 * full; g.strokeStyle = '#5d92a0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(wx + 166, wy + 14); g.quadraticCurveTo(wx + 120, wy + 26, wx + 92, wy + 12); g.stroke();
    g.fillStyle = '#cfe6ea'; g.beginPath(); g.ellipse(wx + 104, wy - 4, 3, 2.4, 0, 0, Math.PI * 2); g.fill();
    for (const p of this.parts) {
      const dir = p.a < 0.5 ? 1 : -1; const sp = 38 + p.b * 40; const span = v.w + 160;
      const x = v.x - 80 + (((p.c * span + dir * sp * e) % span) + span) % span; const y = v.y + v.h * (0.22 + p.d * 0.62) + Math.sin(e * 1.1 + p.e * 6) * 9; const k = 0.9 + p.e * 0.9;
      g.save(); g.translate(x, y); g.scale(dir * k, k); g.globalAlpha = 0.95 * full; g.fillStyle = p.col; const w = Math.sin(e * 7 + p.e * 9) * 5;
      g.beginPath(); g.moveTo(17, 0); g.quadraticCurveTo(4, -12, -11, 0); g.quadraticCurveTo(4, 12, 17, 0); g.fill();
      g.beginPath(); g.moveTo(-9, 0); g.lineTo(-20, -8 + w); g.lineTo(-17, w * 0.6); g.lineTo(-20, 8 + w); g.fill();
      g.fillStyle = '#10222b'; g.fillRect(8, -3, 2.4, 2.4); g.strokeStyle = '#10222b55'; g.lineWidth = 1.2; g.beginPath(); g.arc(1, 0, 6, -0.9, 0.9); g.stroke();
      g.restore();
    }
    g.restore();
    g.globalAlpha = 0.7; g.strokeStyle = '#a9dbe0'; g.lineWidth = 2; g.beginPath();
    for (let x = v.x; x <= v.x + v.w + 12; x += 12) g.lineTo(x, top + Math.sin(x * 0.024 + e * 2) * 7);
    g.stroke();
  }
}
