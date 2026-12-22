// Draws Night Owl on a canvas and moves the visitors around it.
// The room is a painting (public/art/owl-room-*.webp) with a front layer for the counter
// (owl-front), scaled once per screen size into canvases at device resolution. Each frame draws
// those two images plus only what moves: rain and lightning in the window, the pendant lamps, table lamps,
// steam, the barista, the cat and the visitors (small ink figures, each with a scarf in their colour).
// Light is drawn as shapes (cones, pools), never as round glows. The room always fills the screen: it is scaled to cover, and the
// painting runs past the room's sides so wide screens see more wall instead of black bars.
// Movement is time-based, so a dropped frame never changes speed.

import {
  W, H, ART_X, ART_W, ART_V, FLOOR, ENTRY, BAR, GRAMO, WINDOW, BAND, BASS_FOOT, PENDANTS, KETTLE, CAT, BARISTA_HOME, CANDLES, RUG,
  COLOURS, DRINKS, SEATS, OBSTACLES,
} from './hangout-art';
import type { Inst } from '../data/jam';

export type Dot = {
  id: string; c: number; me?: boolean;
  x: number; y: number; tx: number; ty: number;
  seat: number; h: number;
  cup: number; // drink index, or -1 for none
  sip: number; wave: number; cheer: number; born: number; leaving: number; phase: number;
  v?: number; // nights visited: regulars (5+) wear a faint gold ring
  dance?: number; // seconds left of a dance move
  bubbles: { kind: Bubble; at: number }[];
  onArrive?: () => void;
  typed?: boolean; // has typed something, so can be reported
  line?: { text: string; at: number }; // what they just said
};
export type Bubble = 'heart' | 'note' | 'zzz' | 'cheers' | 'wave' | 'right';
export type Hit =
  | { kind: 'dot'; dot: Dot } | { kind: 'seat'; seat: number } | { kind: 'bar' } | { kind: 'gramophone' } | { kind: 'cat' }
  | { kind: 'window' } | { kind: 'kettle' } | { kind: 'lamp'; n: number } | { kind: 'band'; inst: Inst } | { kind: 'floor' };

const SPEED = 190;
/** Visitors are soft lights, not bodies (Siam, 20 Dec: thousands of people, no guessing who is who). */
const FIG = 1;
const STAND_H = 58 * FIG;
const BG = '#10151c';
/** The box the front layer (counter, kettle, stools) fills, in room units. */
const FRONT = { x0: 590, y0: 330, x1: 990, y1: 512 };

const canvasOf = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
function glowSprite(col: string, size: number, core = 0.18) {
  const c = canvasOf(size, size); const g = c.getContext('2d')!; const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, col); grd.addColorStop(core, col + 'cc'); grd.addColorStop(0.45, col + '33'); grd.addColorStop(1, col + '00');
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  return c;
}

/** Everything you can tap, sparkled for a few seconds when you arrive (and on demand). */
const HINTS: [number, number][] = [
  [WINDOW.x, WINDOW.y + 40], [CAT.x, CAT.y - 8], ...Object.values(BAND).map((b): [number, number] => [b.x, b.y]), [PENDANTS[0].x, PENDANTS[0].y - 8],
  [GRAMO.horn.x, GRAMO.horn.y], [KETTLE.x, KETTLE.y - 4], [SEATS[6].x, SEATS[6].y + 20], [790, 420],
];

export class Room {
  hintAt = 1.2;
  ctx: CanvasRenderingContext2D;
  dpr = 1; scale = 1; vw = 0; vh = 0; camX = 0; camY = 0;
  /** Dots and their tap targets grow on small screens so you can always find yourself. */
  dotK = 1;
  taps: { x: number; y: number; at: number }[] = [];
  toasts: { x: number; y: number; at: number }[] = [];
  bg?: HTMLCanvasElement; front?: HTMLCanvasElement;
  art?: Promise<[HTMLImageElement, HTMLImageElement]>;
  glows = new Map<string, HTMLCanvasElement>();
  dots = new Map<string, Dot>();
  me?: Dot;
  music = false; reduced = false;
  last = 0; t = 0; raf = 0; sizeGen = 0;
  steam: { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number }[] = [];
  notes: { x: number; y: number; vx: number; age: number; col: string }[] = [];
  flying: { k: number; x0: number; y0: number; to: Dot; at: number; done: () => void }[] = [];
  sparks: { x: number; y: number; at: number; col: string }[] = [];
  /** Rain falling past the lower half of the window (the blinds cover the top). */
  rain = Array.from({ length: 46 }, () => ({ x: WINDOW.x0 + Math.random() * (WINDOW.x1 - WINDOW.x0), y: Math.random(), v: 0.55 + Math.random() * 0.5, l: 8 + Math.random() * 10 }));
  flashAt = -9; // when the last lightning flash started
  /** Pendant lamps: swing angle, its speed, and whether the lamp is turned down. */
  lamps = PENDANTS.map(() => ({ a: 0, v: 0, dim: false }));
  cat = { pet: 0, wake: 0 };
  barista = { x: BARISTA_HOME, tx: BARISTA_HOME, busy: 0, queue: [] as { k: number; ready: () => void }[], making: null as null | { k: number; ready: () => void; until: number } };
  look: number | null = null; lookUntil = 0;
  onFrame?: () => void;
  /** Private-room animations (hangout-shows.ts): over everything, and outside the window. */
  overlay?: (g: CanvasRenderingContext2D) => void; outside?: (g: CanvasRenderingContext2D) => void;
  /** 0 to 1: how far the visitors float off the floor (the room is under water). */
  lift = 0;

  constructor(public canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    COLOURS.forEach((c) => this.glows.set(c, glowSprite(c, 128)));
    this.glows.set('steam', glowSprite('#e8d6c4', 64, 0.05));
  }

  /** The painting, loaded once at the size that suits this screen. */
  loadArt(base: string) {
    const big = (window.devicePixelRatio || 1) * Math.max(window.innerWidth, window.innerHeight * 1.43) > 1500;
    const size = big ? 2800 : 1400;
    this.art = Promise.all([loadImg(`${base}art/owl-room-${size}.webp${ART_V}`), loadImg(`${base}art/owl-front-${size}.webp${ART_V}`)]);
  }

  canPan() { return this.vw / this.scale < W - 4; }

  /**
   * Cover the screen. The scale is the larger of "fill the height" and "fill the width with the
   * painting's spare edges", and on wide screens it grows until at least 560 units of height
   * show, so the room never looks like a thin strip. The ceiling is cropped before the floor.
   */
  async resize(vw: number, vh: number) {
    this.vw = vw; this.vh = vh;
    this.scale = Math.max(vh / H, vw / ART_W, Math.min(vh / 560, vw / W));
    this.dpr = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(1.3e6 / Math.max(1, vw * vh)));
    this.canvas.width = Math.round(vw * this.dpr); this.canvas.height = Math.round(vh * this.dpr);
    this.dotK = Math.max(1, Math.min(1.7, 1.1 / this.scale));
    const viewH = vh / this.scale; const crop = Math.max(0, H - viewH);
    this.restY = Math.min(crop, Math.max(0, Math.min(70, crop * 0.4))); if (this.tilt === null) this.camY = this.restY;
    const gen = ++this.sizeGen;
    if (!this.art) return;
    const [room, front] = await this.art;
    if (gen !== this.sizeGen) return;
    // Pre-scale both layers to device pixels: each frame is then two plain copies.
    const k = this.scale * this.dpr;
    // The front layer is only the counter, so it is cut to that box: a full-screen transparent
    // layer would cost a second full-screen blend every frame.
    const bake = (img: HTMLImageElement, x0: number, y0: number, w: number, h: number) => {
      const c = canvasOf(w * k, h * k); const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high';
      const sx = img.naturalWidth / ART_W; g.drawImage(img, (x0 - ART_X) * sx, y0 * sx, w * sx, h * sx, 0, 0, c.width, c.height); return c;
    };
    this.bg = bake(room, ART_X, 0, ART_W, H); this.front = bake(front, FRONT.x0, FRONT.y0, FRONT.x1 - FRONT.x0, FRONT.y1 - FRONT.y0);
    this.camX = this.targetCam();
  }

  targetCam() {
    const viewW = this.vw / this.scale;
    if (viewW >= W) return (W - viewW) / 2;
    if (this.look !== null && this.t > this.lookUntil) this.look = null;
    const x = this.look ?? (this.me ? this.me.x : W / 2);
    return Math.max(0, Math.min(W - viewW, x - viewW / 2));
  }
  /** A ring where you tapped, so every tap answers at once. */
  tapMark(x: number, y: number) { this.taps.push({ x, y, at: this.t }); if (this.taps.length > 4) this.taps.shift(); }
  toRoom(px: number, py: number) { return { x: px / this.scale + this.camX, y: py / this.scale + this.camY }; }
  toScreen(x: number, y: number) { return { x: (x - this.camX) * this.scale, y: (y - this.camY) * this.scale }; }

  start() {
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0);
      this.last = now; this.t += dt;
      this.update(dt); this.draw(); this.onFrame?.();
    };
    this.raf = requestAnimationFrame(loop);
  }

  // ---------- People ----------
  add(d: Partial<Dot> & { id: string; c: number; x: number; y: number }, fromDoor = false) {
    const dot: Dot = {
      seat: -1, cup: -1, sip: 0, wave: 0, cheer: 0, leaving: 0, phase: Math.random() * 6.28, h: STAND_H, bubbles: [],
      tx: d.x, ty: d.y, born: this.t, ...d,
    };
    if (dot.seat >= SEATS.length) dot.seat = -1;
    if (fromDoor) { dot.tx = dot.x; dot.ty = dot.y; dot.x = ENTRY.x; dot.y = ENTRY.y; }
    if (dot.seat >= 0 && !fromDoor) { const s = SEATS[dot.seat]; dot.x = dot.tx = s.x; dot.y = dot.ty = s.base + 1; dot.h = dot.y - s.y + 10 + 34 * (FIG - 1); }
    else if (dot.seat >= 0) this.sit(dot, dot.seat);
    this.dots.set(dot.id, dot);
    if (dot.me) this.me = dot;
    return dot;
  }
  remove(id: string) { const d = this.dots.get(id); if (d) d.leaving = this.t; }
  walk(d: Dot, x: number, y: number, then?: () => void) {
    const p = this.clampFloor(x, y);
    d.seat = -1; d.tx = p.x; d.ty = p.y; d.onArrive = then;
    return p;
  }
  sit(d: Dot, s: number) { const seat = SEATS[s]; if (!seat) return; d.seat = s; d.tx = seat.x; d.ty = seat.base + 1; d.onArrive = undefined; }
  /** Get up without going anywhere (a new room has its own seats). */
  stand(d: Dot) { if (d.seat >= 0) this.walk(d, d.x, d.y + 20); }
  clampFloor(x: number, y: number) {
    x = Math.max(FLOOR.left, Math.min(FLOOR.right, x)); y = Math.max(FLOOR.top, Math.min(FLOOR.bottom, y));
    for (const o of OBSTACLES) {
      const dx = (x - o.x) / o.rx; const dy = (y - o.y) / o.ry; const r = Math.hypot(dx, dy);
      if (r < 1) { const k = 1 / Math.max(r, 0.01); x = o.x + dx * k * o.rx * 1.02; y = o.y + (dy || 0.6) * k * o.ry * 1.02; }
    }
    return { x: Math.max(FLOOR.left, Math.min(FLOOR.right, x)), y: Math.max(FLOOR.top, Math.min(FLOOR.bottom, y)) };
  }
  seatTaken(s: number, except?: Dot) { for (const d of this.dots.values()) if (d !== except && d.seat === s && !d.leaving) return true; return false; }
  orbAt(d: Dot) { const s = this.depth(d.y) * this.dotK; return { x: d.x, y: d.y - d.h * s - this.floating(d) }; }
  floating(d: Dot) { return this.lift * (70 + 40 * Math.sin(d.phase * 3) + (this.reduced ? 0 : 8 * Math.sin(this.t * 1.3 + d.phase))); }
  /** What is under a point. Generous targets: a finger is wide and the room is small on phones. */
  hit(x: number, y: number): Hit {
    const pad = 10 / Math.min(1, this.scale);
    let best: Dot | null = null; let bd = 24 * this.dotK;
    for (const d of this.dots.values()) { if (d.me || d.leaving) continue; const o = this.orbAt(d); const dd = Math.hypot(x - o.x, y - o.y); if (dd < bd) { bd = dd; best = d; } }
    if (best) return { kind: 'dot', dot: best };
    let seat = -1; let sd = 30 + pad * 0.5;
    SEATS.forEach((s, i) => { const dd = Math.hypot(x - s.x, (y - (s.y + 22)) * 1.2); if (dd < sd) { sd = dd; seat = i; } });
    if (seat >= 0) return { kind: 'seat', seat };
    for (const [inst, b] of Object.entries(BAND)) if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return { kind: 'band', inst: inst as Inst };
    if (Math.hypot(x - CAT.x, (y - CAT.y + 6) * 1.4) < 30 + pad) return { kind: 'cat' };
    if (Math.hypot(x - KETTLE.x - 8, y - KETTLE.y) < 30 + pad) return { kind: 'kettle' };
    if (x >= GRAMO.x0 - pad && x <= GRAMO.x1 + pad && y >= GRAMO.y0 - pad && y <= GRAMO.y1) return { kind: 'gramophone' };
    for (let n = 0; n < PENDANTS.length; n++) if (Math.hypot(x - PENDANTS[n].x, (y - PENDANTS[n].y + 8) * 1.3) < 24 + pad) return { kind: 'lamp', n };
    if (x >= WINDOW.x0 && x <= WINDOW.x1 && y >= WINDOW.y0 && y <= WINDOW.y1 + 6) return { kind: 'window' };
    if (x >= BAR.x0 - 10 && x <= BAR.x1 + 10 && y >= BAR.top - 70 && y <= BAR.front) return { kind: 'bar' };
    return { kind: 'floor' };
  }
  barSpot(from: number) { return this.clampFloor(Math.max(BAR.x0 + 30, Math.min(BAR.x1 - 30, from)), BAR.front + 8); }

  // ---------- Things that happen ----------
  puff(n = 6, at = KETTLE.spout) {
    for (let i = 0; i < n; i++) this.steam.push({ x: at.x + (Math.random() - 0.5) * 6, y: at.y, vx: 6 + Math.random() * 8, vy: -20 - Math.random() * 14, age: 0, life: 1.8 + Math.random() * 1.4, r: 5 + Math.random() * 5 });
  }
  bubble(d: Dot, kind: Bubble) { d.bubbles.push({ kind, at: this.t }); if (d.bubbles.length > 4) d.bubbles.shift(); }
  /** The barista makes a drink: walk to the kettle, pour with steam, then hand it over. */
  order(k: number, ready: () => void) { this.barista.queue.push({ k, ready }); }
  /** A drink travels across the room to someone (a gift). */
  send(k: number, from: { x: number; y: number }, to: Dot, done: () => void) { this.flying.push({ k, x0: from.x, y0: from.y, to, at: this.t, done }); }
  cheers(d: Dot) {
    d.cheer = 1; const o = this.orbAt(d);
    for (let i = 0; i < 10; i++) this.sparks.push({ x: o.x + 12, y: o.y - 4, at: this.t + i * 0.02, col: COLOURS[d.c] });
  }
  /** Tap the window: lightning over the city. */
  lightning() { this.flashAt = this.t; }
  /** Tap a pendant: it swings, and turns down (or back up). */
  swingLamp(n: number) { const l = this.lamps[n]; if (!l) return; l.v += (Math.random() < 0.5 ? -1 : 1) * 1.6; l.dim = !l.dim; }
  /** One of the band's instruments just played: a note rises from it, and the bass's strings shiver. */
  sounded(inst: Inst) {
    if (inst === 'bass') this.pluckAt = this.t;
    const b = BAND[inst]; if (this.reduced || this.notes.length > 14) return;
    this.notes.push({ x: b.x + (Math.random() - 0.5) * 18, y: b.y - 6, vx: 3 + Math.random() * 9, age: 0, col: ['#ffcf8a', '#ffb06b', '#f49ac1', '#f3e6cf'][Math.floor(Math.random() * 4)] });
  }
  /** On narrow screens, turn towards a spot and stay there. */
  lookAt(x: number) { this.look = x; this.lookUntil = this.t + 600; }
  /** Tilt the view down to this height (room units), or back to normal with null. */
  raise(y: number | null) { this.tilt = y === null ? null : Math.max(this.restY, y); }
  tilt: number | null = null; restY = 0;
  keepLooking() { if (this.look !== null) this.lookUntil = this.t + 600; }
  pluckAt = -9;
  toast(x: number, y: number) {
    this.toasts.push({ x, y, at: this.t });
    for (let i = 0; i < 28; i++) this.sparks.push({ x: x + (Math.random() - 0.5) * 60, y: y - 10 + (Math.random() - 0.5) * 30, at: this.t + i * 0.025, col: COLOURS[i % COLOURS.length] });
  }
  petCat() { this.cat.pet = 1; this.cat.wake = this.t; }
  onRug(d: Dot) { return Math.hypot((d.x - RUG.x) / RUG.rx, (d.y - RUG.y) / RUG.ry) < 1; }

  update(dt: number) {
    const t = this.t;
    for (const d of this.dots.values()) {
      const dx = d.tx - d.x; const dy = d.ty - d.y; const dist = Math.hypot(dx, dy);
      if (dist > 0.5) {
        const step = Math.min(dist, SPEED * dt);
        d.x += (dx / dist) * step; d.y += (dy / dist) * step;
        if (dist - step <= 0.5 && d.onArrive) { const f = d.onArrive; d.onArrive = undefined; f(); }
      } else if (d.onArrive) { const f = d.onArrive; d.onArrive = undefined; f(); }
      const seat = d.seat >= 0 ? SEATS[d.seat] : null;
      const want = seat && dist < 30 ? d.y - seat.y + 10 + 34 * (FIG - 1) : STAND_H;
      d.h += (want - d.h) * Math.min(1, dt * 7);
      if (d.sip) d.sip = Math.max(0, d.sip - dt / 1.6);
      if (d.wave) d.wave = Math.max(0, d.wave - dt / 1.8);
      if (d.cheer) d.cheer = Math.max(0, d.cheer - dt / 1.2);
      if (d.dance) d.dance = Math.max(0, d.dance - dt);
      d.bubbles = d.bubbles.filter((b) => t - b.at < 2.6);
      if (d.leaving && t - d.leaving > 1) this.dots.delete(d.id);
    }
    this.toasts = this.toasts.filter((p) => t - p.at < 1.4);
    // The barista idles by the cups; brews orders one at a time at the kettle.
    const b = this.barista; const brewX = KETTLE.x + 34;
    if (!b.making && b.queue.length) { const o = b.queue.shift()!; b.making = { ...o, until: Infinity }; b.tx = brewX; }
    if (b.making) {
      if (Math.abs(b.x - brewX) < 2 && b.making.until === Infinity) b.making.until = t + 1.8;
      if (b.making.until !== Infinity && t < b.making.until && Math.random() < dt * 10) this.puff(1);
      if (t >= b.making.until) { const m = b.making; b.making = null; b.tx = this.me ? Math.max(BAR.x0 + 40, Math.min(BAR.x1 - 40, this.me.x)) : BARISTA_HOME; b.busy = t + 3; m.ready(); }
    } else if (t > b.busy && !b.queue.length) b.tx = BARISTA_HOME;
    const bd = b.tx - b.x; b.x += Math.sign(bd) * Math.min(Math.abs(bd), 110 * dt);

    if (!this.reduced && Math.random() < dt * 0.5) this.puff(1);
    this.steam = this.steam.filter((s) => { s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx += Math.sin(t * 2 + s.y * 0.05) * dt * 6; return s.age < s.life; });
    this.notes = this.notes.filter((n) => { n.age += dt; n.y -= 24 * dt; n.x += n.vx * dt + Math.sin(t * 3 + n.age * 4) * 6 * dt; return n.age < 2.6; });
    if (this.music && !this.reduced && Math.random() < dt * 1.2) this.notes.push({ x: GRAMO.horn.x + (Math.random() - 0.5) * 16, y: GRAMO.horn.y - 6, vx: 4 + Math.random() * 12, age: 0, col: ['#ffcf8a', '#ffb06b', '#f49ac1', '#f3e6cf'][Math.floor(Math.random() * 4)] });
    this.flying = this.flying.filter((f) => { if (t - f.at >= 1.1) { f.done(); return false; } return true; });
    this.sparks = this.sparks.filter((s) => t - s.at < 0.9);
    for (const l of this.lamps) { l.v += (-l.a * 9 - l.v * 0.9) * dt; l.a += l.v * dt; }
    for (const r of this.rain) { r.y += r.v * dt; if (r.y > 1) { r.y -= 1; r.x = WINDOW.x0 + Math.random() * (WINDOW.x1 - WINDOW.x0); } }
    if (this.cat.pet > 0) this.cat.pet = Math.max(0, this.cat.pet - dt / 4);
    const dragging = this.look !== null && this.lookUntil - t > 30;
    this.camY += ((this.tilt ?? this.restY) - this.camY) * (this.reduced ? 1 : Math.min(1, dt * 4));
    this.camX += (this.targetCam() - this.camX) * Math.min(1, dt * (dragging ? 20 : 3));
  }

  // ---------- Drawing ----------
  draw() {
    const g = this.ctx; const k = this.scale * this.dpr; const t = this.t;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (!this.bg || !this.front) { g.fillStyle = BG; g.fillRect(0, 0, this.canvas.width, this.canvas.height); return; }
    // The painting, copied 1:1 in device pixels (the cheapest draw a canvas has).
    // Only the visible part of the painting is copied.
    const sx = Math.max(0, Math.round((this.camX - ART_X) * k)); const sy = Math.max(0, Math.round(this.camY * k));
    const cw = Math.min(this.canvas.width, this.bg.width - sx); const ch = Math.min(this.canvas.height, this.bg.height - sy);
    g.fillStyle = this.tilt === null ? BG : '#2a1f16'; if (cw < this.canvas.width || ch < this.canvas.height) g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    g.drawImage(this.bg, sx, sy, cw, ch, Math.max(0, -Math.round((this.camX - ART_X) * k)), 0, cw, ch);
    g.setTransform(k, 0, 0, k, -this.camX * k, -this.camY * k);

    this.drawWindow(g, t);
    this.outside?.(g);
    this.drawCat(g, t);
    this.drawGramophone(g, t);
    this.drawBarista(g, t);
    g.drawImage(this.front, FRONT.x0, FRONT.y0, FRONT.x1 - FRONT.x0, FRONT.y1 - FRONT.y0);
    this.drawLamps(g);
    this.drawBass(g, t);
    this.drawSteam(g);
    this.drawCandles(g, t);

    // Visitors' shadows on the floor, then the visitors, nearest last.
    g.fillStyle = '#050403';
    for (const d of this.dots.values()) { g.globalAlpha = this.alpha(d) * 0.4; const r = 11 * this.depth(d.y) * this.dotK; g.beginPath(); g.ellipse(d.x, d.y, r, r * 0.28, 0, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
    [...this.dots.values()].sort((a, b) => a.y - b.y).forEach((d) => this.drawDot(g, d));

    this.drawNotes(g);
    this.drawFlying(g, t);
    this.drawSparks(g, t);
    this.overlay?.(g);
    for (const d of this.dots.values()) this.drawBubbles(g, d);
    this.drawLines(g);
    this.drawHints(g, t);
    this.taps = this.taps.filter((p) => t - p.at < 0.5);
    for (const p of this.taps) {
      const q = (t - p.at) / 0.5; const r = (8 + q * 22) / this.scale;
      g.strokeStyle = '#ffe2b0'; g.globalAlpha = (1 - q) * 0.8; g.lineWidth = 2 / this.scale;
      g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  hint() { this.hintAt = this.t; }
  drawHints(g: CanvasRenderingContext2D, t: number) {
    const e = t - this.hintAt; if (e < 0 || e > 5) return;
    const r0 = 8 / Math.min(1, this.scale);
    HINTS.forEach(([x, y], i) => {
      const q = e - i * 0.14; if (q < 0 || q > 3.2) return;
      const a = Math.sin(Math.min(1, q / 3.2) * Math.PI) * (0.6 + 0.4 * Math.sin(q * 6));
      const r = r0 + 3 * Math.sin(q * 3);
      // A ring that opens and fades: here is something to touch.
      const k = (q % 1.1) / 1.1;
      g.globalAlpha = Math.max(0, a) * (1 - k); g.strokeStyle = '#ffd9a0'; g.lineWidth = 1.6 / Math.min(1, this.scale);
      g.beginPath(); g.arc(x, y, r * (0.6 + k * 1.8), 0, Math.PI * 2); g.stroke();
    });
    g.globalAlpha = 1;
  }
  depth(y: number) { return 0.86 + 0.3 * ((y - 470) / 230); }
  alpha(d: Dot) {
    let a = Math.min(1, (this.t - d.born) / 0.8);
    if (d.leaving) a *= Math.max(0, 1 - (this.t - d.leaving));
    return a;
  }

  /** A clay cup (bhar) for chai, a small china cup for the rest. */
  drawCup(g: CanvasRenderingContext2D, cx: number, cy: number, s: number, k: number, steam: boolean, ph = 0) {
    const drink = DRINKS[k] || DRINKS[0];
    const clay = drink.id === 'chai';
    g.fillStyle = clay ? '#a0522d' : '#f2eadb';
    g.beginPath(); g.moveTo(cx - 4 * s, cy - 3.5 * s); g.lineTo(cx + 4 * s, cy - 3.5 * s); g.lineTo(cx + 3 * s, cy + 3 * s); g.lineTo(cx - 3 * s, cy + 3 * s); g.closePath(); g.fill();
    g.fillStyle = drink.fill; g.beginPath(); g.ellipse(cx, cy - 3.4 * s, 3.8 * s, 1 * s, 0, 0, Math.PI * 2); g.fill();
    if (!clay) { g.strokeStyle = '#f2eadb'; g.lineWidth = 1.2 * s; g.beginPath(); g.arc(cx + 4.4 * s, cy - 0.5 * s, 1.8 * s, -Math.PI / 2, Math.PI / 2); g.stroke(); }
    if (!steam || this.reduced) return;
    g.strokeStyle = '#fff4e6'; g.lineWidth = 0.9; const a = g.globalAlpha;
    for (let i = 0; i < 2; i++) {
      const p = (this.t * 0.6 + i * 0.5 + ph) % 1; g.globalAlpha = a * (1 - p) * 0.5;
      g.beginPath(); const sx = cx - 1 + i * 2.4; g.moveTo(sx, cy - 4 * s - p * 10);
      g.quadraticCurveTo(sx + Math.sin(this.t * 3 + i) * 2.5, cy - 7 * s - p * 12, sx, cy - 10 * s - p * 14); g.stroke();
    }
    g.globalAlpha = a;
  }

  drawDot(g: CanvasRenderingContext2D, d: Dot) {
    const col = COLOURS[d.c]; const s = this.depth(d.y) * this.dotK; const a = this.alpha(d); const t = this.t;
    const moving = Math.hypot(d.tx - d.x, d.ty - d.y) > 1;
    const sway = this.music && !moving ? Math.sin(t * 2 * Math.PI * 0.75 + d.phase * 0.3) : 0;
    const bob = d.seat >= 0 ? Math.abs(sway) * 1.6 : Math.sin(t * (moving ? 9 : 1.6) + d.phase) * (moving ? 2.2 : 1.6) + Math.abs(sway) * 2;
    const breathe = 1 + Math.sin(t * 1.2 + d.phase) * 0.06 + d.sip * 0.3 + d.cheer * 0.25;
    const dancing = d.seat < 0 && !moving && (d.dance || (this.music && this.onRug(d)));
    const beat = dancing ? Math.abs(Math.sin(t * Math.PI * 2.1 + d.phase)) : 0;
    const x = d.x + sway * 1.5 + (dancing ? Math.sin(t * Math.PI * 1.05 + d.phase) * 5 * s : 0);
    const y = d.y - d.h * s - bob - beat * 7 * s - this.floating(d);
    g.globalAlpha = a;
    if (d.me) {
      g.strokeStyle = col; g.globalAlpha = a * 0.6; g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(d.x, d.y, 14 * s, 4.2 * s, 0, 0, Math.PI * 2); g.stroke(); g.globalAlpha = a;
    }
    this.drawFigure(g, d, x, y, s * FIG, moving, dancing, t);
    if (d.wave) {
      const q = 1 - d.wave; g.strokeStyle = col; g.globalAlpha = a * d.wave * 0.9; g.lineWidth = 1.6;
      for (const off of [0, 0.25]) { const kk = Math.max(0, q - off); g.beginPath(); g.arc(x, y, 8 + kk * 34 * s, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = a;
    }
    if (d.cup >= 0) {
      const lift = d.sip ? Math.sin(Math.min(1, (1 - d.sip) * 1.6) * Math.PI) : d.cheer ? Math.sin(d.cheer * Math.PI) * 0.8 : 0;
      const sf = s * FIG; this.drawCup(g, x + 13 * sf - lift * 6 * sf, y + 10 * sf - lift * 10 * sf, s * 1.6, d.cup, true, d.phase);
    }
    g.globalAlpha = 1;
  }

  /**
   * A visitor is a small light in their own colour: a soft halo and a warm core that breathes.
   * Regulars (5+ nights) carry a thin gold ring. (x, y) is the centre of the light.
   */
  drawFigure(g: CanvasRenderingContext2D, d: Dot, x: number, y: number, s: number, _moving: boolean, _dancing: boolean | number | undefined, t: number) {
    const col = COLOURS[d.c]; const a = g.globalAlpha;
    const breathe = 1 + Math.sin(t * 1.2 + d.phase) * 0.06 + d.sip * 0.3 + d.cheer * 0.25;
    const R = 20 * s * breathe;
    const halo = g.createRadialGradient(x, y, 0, x, y, R);
    halo.addColorStop(0, col); halo.addColorStop(0.35, col + '88'); halo.addColorStop(1, col + '00');
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.55; g.fillStyle = halo;
    g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = a;
    g.fillStyle = '#fff6e4'; g.beginPath(); g.arc(x, y, 4.4 * s * (0.95 + d.sip * 0.2), 0, Math.PI * 2); g.fill();
    if ((d.v || 0) >= 5) {
      g.strokeStyle = '#e8c27a'; g.lineWidth = 1; g.globalAlpha = a * 0.7;
      g.beginPath(); g.arc(x, y, 8.5 * s, 0, Math.PI * 2); g.stroke(); g.globalAlpha = a;
    }
  }

  say(d: Dot, text: string) { d.line = { text, at: this.t }; }
  /** Spoken lines on slips of paper above each light. Text keeps one size on screen, whatever the zoom. */
  drawLines(g: CanvasRenderingContext2D) {
    const px = 1 / this.scale; const placed: { x: number; y: number; w: number; h: number }[] = [];
    const vx = this.camX; const vw = this.vw * px;
    for (const d of [...this.dots.values()].sort((a, b) => b.y - a.y)) {
      if (!d.line) continue;
      const age = this.t - d.line.at; const life = 4.5 + d.line.text.length * 0.07;
      if (age > life) { d.line = undefined; continue; }
      g.font = `500 ${15 * px}px "Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif`;
      const rows: string[] = []; let row = ''; const wide = (d.line.text.length > 60 ? 230 : 170) * px;
      for (const word of d.line.text.split(' ').flatMap((w) => w.match(/.{1,20}/gu) ?? [])) { const next = row ? `${row} ${word}` : word; if (row && g.measureText(next).width > wide) { rows.push(row); row = word; } else row = next; }
      rows.push(row);
      const w = Math.max(...rows.map((r) => g.measureText(r).width)) + 22 * px; const h = (rows.length * 19 + 13) * px;
      const o = this.orbAt(d); if (o.x < vx - 20 || o.x > vx + vw + 20) continue;
      const x = Math.max(vx + 6 * px, Math.min(vx + vw - w - 6 * px, o.x - w / 2)); let y = o.y - 22 * this.dotK - h;
      for (const p of placed) if (x < p.x + p.w && x + w > p.x && y < p.y + p.h && y + h > p.y) y = p.y - h - 5 * px;
      placed.push({ x, y, w, h });
      g.globalAlpha = Math.min(1, age * 6, (life - age) * 2) * this.alpha(d);
      g.fillStyle = '#f1e8d4'; g.beginPath(); g.roundRect(x, y, w, h, 6 * px); g.fill();
      const tx = Math.max(x + 12 * px, Math.min(x + w - 12 * px, o.x));
      g.beginPath(); g.moveTo(tx - 6 * px, y + h - 0.5 * px); g.lineTo(tx + 6 * px, y + h - 0.5 * px); g.lineTo(o.x, y + h + 8 * px); g.fill();
      g.fillStyle = COLOURS[d.c]; g.fillRect(x + 11 * px, y + h - 6 * px, w - 22 * px, 2.5 * px);
      g.fillStyle = '#241811'; g.textBaseline = 'top'; rows.forEach((r, i) => g.fillText(r, x + 11 * px, y + (6 + i * 19) * px)); g.textBaseline = 'alphabetic';
    }
    g.globalAlpha = 1;
  }

  drawBubbles(g: CanvasRenderingContext2D, d: Dot) {
    if (!d.bubbles.length) return;
    const o = this.orbAt(d); const s = this.depth(d.y);
    d.bubbles.forEach((b, i) => {
      const age = this.t - b.at; const q = age / 2.6;
      const x = o.x + (i % 2 ? 8 : -8) * s + Math.sin(age * 3 + i) * 3; const y = o.y - 22 * s - age * 16;
      g.globalAlpha = Math.min(1, age * 5) * (1 - q) * this.alpha(d);
      const col = COLOURS[d.c]; g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1.6;
      g.save(); g.translate(x, y); g.scale(s * 1.2, s * 1.2);
      if (b.kind === 'heart') { g.beginPath(); g.moveTo(0, 4); g.bezierCurveTo(-8, -2, -4, -8, 0, -3); g.bezierCurveTo(4, -8, 8, -2, 0, 4); g.fill(); }
      else if (b.kind === 'note') { g.beginPath(); g.ellipse(-2, 3, 3, 2.2, -0.4, 0, Math.PI * 2); g.fill(); g.fillRect(0.4, -7, 1.4, 10); g.beginPath(); g.moveTo(1.8, -7); g.quadraticCurveTo(6, -5, 5, -1); g.stroke(); }
      else if (b.kind === 'zzz') { g.font = 'italic 700 9px Georgia, serif'; g.fillText('z', -4, 2); g.font = 'italic 700 7px Georgia, serif'; g.fillText('z', 2, -4); }
      else if (b.kind === 'right') { g.lineWidth = 2.2; g.strokeStyle = '#ffd98a'; g.beginPath(); g.moveTo(-5, -1); g.lineTo(-1.5, 3); g.lineTo(6, -6); g.stroke(); }
      else if (b.kind === 'cheers') { g.beginPath(); g.moveTo(-6, -5); g.lineTo(-1, 4); g.moveTo(6, -5); g.lineTo(1, 4); g.stroke(); g.beginPath(); g.arc(0, -7, 1.4, 0, Math.PI * 2); g.fill(); }
      g.restore();
    });
    g.globalAlpha = 1;
  }

  /** Rain past the glass, and a flash of lightning over the city after a tap. */
  drawWindow(g: CanvasRenderingContext2D, t: number) {
    const { x0, y0, x1, y1 } = WINDOW; const top = y0 + 124;
    g.save(); g.beginPath(); g.rect(x0, top, x1 - x0, y1 - top); g.clip();
    const k = t - this.flashAt;
    if (k >= 0 && k < 0.9) {
      const f = k < 0.08 ? 1 : k < 0.18 ? 0.25 : k < 0.3 ? 0.8 : Math.max(0, 1 - (k - 0.3) / 0.6) * 0.5;
      g.globalAlpha = f * 0.55; g.fillStyle = '#c9d6ff'; g.fillRect(x0, top, x1 - x0, y1 - top);
      if (k < 0.3) { g.globalAlpha = f; g.strokeStyle = '#f4f6ff'; g.lineWidth = 1.6; g.beginPath(); let bx = x0 + 150, by = top; g.moveTo(bx, by); while (by < top + 90) { bx += (Math.sin(by * 1.7) * 9); by += 12; g.lineTo(bx, by); } g.stroke(); }
    }
    g.strokeStyle = '#b9c6d8'; g.lineWidth = 0.9;
    if (!this.reduced) for (const r of this.rain) {
      const y = top + r.y * (y1 - top + 20) - 10; g.globalAlpha = 0.28;
      g.beginPath(); g.moveTo(r.x, y); g.lineTo(r.x - 1.5, y + r.l); g.stroke();
    }
    g.restore(); g.globalAlpha = 1;
  }

  /** Pendant lamps over the counter: a cord, a dark shade, and the patch of light they leave on the counter. */
  drawLamps(g: CanvasRenderingContext2D) {
    PENDANTS.forEach((p, i) => {
      const l = this.lamps[i]; const ang = this.reduced ? 0 : l.a * 0.12;
      const sx = p.x + Math.sin(ang) * p.y; const sy = Math.cos(ang) * p.y;
      const on = l.dim ? 0.3 : 1;
      // No cone in the air: the light shows only where it lands, a flat warm patch on the counter top.
      const px = p.x + (sx - p.x) * 1.6;
      g.fillStyle = `rgba(255,214,150,${0.16 * on})`;
      g.beginPath(); g.ellipse(px, 398, 62, 7, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#08090b'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(p.x, 0); g.lineTo(sx, sy - 20); g.stroke();
      g.save(); g.translate(sx, sy); g.rotate(-ang);
      g.fillStyle = '#16211d'; g.beginPath(); g.moveTo(-6, -20); g.lineTo(6, -20); g.lineTo(22, 0); g.lineTo(-22, 0); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(-4, -19, 3, 16);
      g.fillStyle = l.dim ? '#7a5a3a' : '#ffdea0'; g.beginPath(); g.ellipse(0, 0, 20, 3.2, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    });
  }

  /** The bass's strings shiver after a pluck. */
  drawBass(g: CanvasRenderingContext2D, t: number) {
    const k = t - this.pluckAt; if (k < 0 || k > 1.2 || this.reduced) return;
    // Matches the painted bass (art/owl.js): leaning 0.16 rad from its foot.
    g.save(); g.translate(BASS_FOOT.x, BASS_FOOT.y); g.rotate(-0.16);
    g.strokeStyle = 'rgba(255,236,200,0.8)'; g.lineWidth = 0.8;
    for (const sx of [-2, -0.7, 0.7, 2]) {
      const w = Math.sin(k * 60 + sx) * 2.2 * (1 - k / 1.2);
      g.beginPath(); g.moveTo(sx, -230); g.quadraticCurveTo(sx * 1.5 + w, -133, sx * 2, -36); g.stroke();
    }
    g.restore();
  }

  drawGramophone(g: CanvasRenderingContext2D, t: number) {
    const { x, y } = GRAMO.plate;
    // The record turns while music plays: a light streak sweeps round it.
    if (this.music) {
      const a = this.reduced ? 0 : t * 3.5;
      g.strokeStyle = 'rgba(255,220,170,0.45)'; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(x, y, 26, 6.8, 0, a, a + 0.8); g.stroke();
      g.beginPath(); g.ellipse(x, y, 18, 4.6, 0, a + Math.PI, a + Math.PI + 0.7); g.stroke();
    }
    g.fillStyle = '#c9a56a'; g.beginPath(); g.arc(x, y, 2.4, 0, Math.PI * 2); g.fill();
  }

  drawNotes(g: CanvasRenderingContext2D) {
    for (const n of this.notes) {
      g.globalAlpha = Math.min(1, n.age * 3) * (1 - n.age / 2.6) * 0.85; g.fillStyle = n.col; g.strokeStyle = n.col; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(n.x, n.y, 3, 2.2, -0.4, 0, Math.PI * 2); g.fill(); g.fillRect(n.x + 2, n.y - 9, 1.2, 9);
    }
    g.globalAlpha = 1;
  }

  drawBarista(g: CanvasRenderingContext2D, t: number) {
    // A calm ink figure behind the counter with a warm rim from the stove.
    const b = this.barista; const x = b.x; const top = 300;
    const walking = Math.abs(b.tx - b.x) > 1; const brewing = !!b.making && !walking;
    const breathe = this.reduced ? 0 : Math.sin(t * 1.4) * 0.8;
    g.save(); g.translate(x, top + breathe * 0.3);
    g.fillStyle = '#160d09'; g.beginPath(); g.moveTo(-17, 96); g.quadraticCurveTo(-19, 36, -10, 28); g.lineTo(10, 28); g.quadraticCurveTo(19, 36, 17, 96); g.fill();
    g.fillStyle = '#7a2a1c'; g.beginPath(); g.moveTo(-11, 48); g.lineTo(11, 48); g.lineTo(13, 96); g.lineTo(-13, 96); g.fill();
    g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(0, 15, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0e0806'; g.beginPath(); g.arc(0, 12, 10.5, Math.PI * 1.02, Math.PI * 2.02); g.fill(); g.beginPath(); g.ellipse(-7, 9, 5, 6, -0.3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,180,110,0.55)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 14, 11, Math.PI * 0.9, Math.PI * 1.35); g.stroke();
    g.beginPath(); g.moveTo(-16, 90); g.quadraticCurveTo(-18, 38, -10, 29); g.stroke();
    g.strokeStyle = '#160d09'; g.lineWidth = 5; g.lineCap = 'round';
    if (brewing) {
      g.beginPath(); g.moveTo(-12, 36); g.lineTo(-22, 54); g.lineTo(-30, 58 + Math.sin(t * 6) * 1.5); g.stroke();
      g.beginPath(); g.moveTo(12, 36); g.lineTo(8, 56); g.lineTo(-4, 62); g.stroke();
    } else {
      const a = this.reduced ? 0 : t * 2.2; const hx = Math.cos(a) * 3; const hy = Math.sin(a) * 2;
      g.beginPath(); g.moveTo(-12, 36); g.lineTo(-10, 58); g.lineTo(-3, 60); g.stroke();
      g.beginPath(); g.moveTo(12, 36); g.lineTo(9, 56); g.lineTo(2 + hx, 54 + hy); g.stroke();
      g.fillStyle = '#a0522d'; g.beginPath(); g.moveTo(-4, 50); g.lineTo(4, 50); g.lineTo(3, 59); g.lineTo(-3, 59); g.fill();
    }
    g.restore();
  }

  /** The cat curled on the sill: breathes, flicks its tail, wakes up purring when petted. */
  drawCat(g: CanvasRenderingContext2D, t: number) {
    const { x, y } = CAT; const awake = this.cat.pet > 0;
    const br = this.reduced ? 0 : Math.sin(t * 1.1) * 0.6;
    g.save(); g.translate(x, y);
    g.fillStyle = '#5a3a26';
    g.beginPath(); g.ellipse(0, -6 - br * 0.5, 22, 9 + br, 0, 0, Math.PI * 2); g.fill();
    const tail = this.reduced ? 0 : Math.sin(t * 0.7) * 0.25 + (awake ? Math.sin(t * 5) * 0.3 : 0);
    g.strokeStyle = '#5a3a26'; g.lineWidth = 3.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(20, -3); g.quadraticCurveTo(30, 3, 24 + Math.cos(tail) * 4, -6 + Math.sin(tail) * 8); g.stroke();
    const hx = -19; const hy = awake ? -17 : -9;
    g.beginPath(); g.arc(hx, hy, 7.5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(hx - 6.5, hy - 3); g.lineTo(hx - 5, hy - 12); g.lineTo(hx - 1, hy - 6); g.fill();
    g.beginPath(); g.moveTo(hx + 1, hy - 6); g.lineTo(hx + 5, hy - 12); g.lineTo(hx + 6.5, hy - 3); g.fill();
    // moonlight on its back
    // tabby stripes, then moonlight on its back
    g.strokeStyle = 'rgba(30,16,10,0.55)'; g.lineWidth = 1.6; for (const sx of [-6, 1, 8]) { g.beginPath(); g.moveTo(sx, -14); g.quadraticCurveTo(sx + 2, -8, sx, -2); g.stroke(); }
    g.strokeStyle = 'rgba(255,226,180,0.85)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, -6 - br * 0.5, 22, 9 + br, 0, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.beginPath(); g.arc(hx, hy, 7.7, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    if (awake) { g.fillStyle = '#ffcf6a'; g.fillRect(hx - 4, hy - 1, 2.2, 1.6); g.fillRect(hx + 1.5, hy - 1, 2.2, 1.6); }
    g.restore();
    if (awake && !this.reduced) {
      const age = t - this.cat.wake;
      for (let i = 0; i < 3; i++) {
        const a = age - i * 0.6; if (a < 0 || a > 2.4) continue;
        g.globalAlpha = (1 - a / 2.4) * 0.9; g.fillStyle = '#f49ac1';
        const hx2 = x - 18 + i * 8 + Math.sin(a * 3) * 3; const hy2 = y - 28 - a * 14;
        g.beginPath(); g.moveTo(hx2, hy2 + 3); g.bezierCurveTo(hx2 - 5, hy2 - 1, hx2 - 3, hy2 - 5, hx2, hy2 - 2); g.bezierCurveTo(hx2 + 3, hy2 - 5, hx2 + 5, hy2 - 1, hx2, hy2 + 3); g.fill();
      }
      g.globalAlpha = 1;
    }
  }

  /** A small brass lamp on each table with a cream shade, and the warm patch it lays on the table top. */
  drawCandles(g: CanvasRenderingContext2D, t: number) {
    CANDLES.forEach((c, i) => {
      const f = this.reduced ? 1 : 0.92 + 0.08 * Math.sin(t * 2.3 + i * 1.7);
      g.globalAlpha = 0.22 * f; g.fillStyle = '#ffcf8a'; g.beginPath(); g.ellipse(c.x - 18, c.y + 2, 34, 6, 0, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1; g.fillStyle = '#8a6428'; g.fillRect(c.x - 0.8, c.y - 12, 1.6, 12); g.fillRect(c.x - 4, c.y - 1, 8, 2);
      g.fillStyle = '#efdcb4'; g.beginPath(); g.moveTo(c.x - 3, c.y - 18); g.lineTo(c.x + 3, c.y - 18); g.lineTo(c.x + 6, c.y - 10); g.lineTo(c.x - 6, c.y - 10); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,214,150,0.9)'; g.fillRect(c.x - 6, c.y - 10.5, 12, 1.2);
    });
  }

  drawSteam(g: CanvasRenderingContext2D) {
    g.globalCompositeOperation = 'lighter';
    for (const s of this.steam) {
      const q = s.age / s.life; const r = s.r * (1.2 + q * 1.6);
      g.globalAlpha = Math.sin(q * Math.PI) * 0.28; g.drawImage(this.glows.get('steam')!, s.x - r, s.y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  drawFlying(g: CanvasRenderingContext2D, t: number) {
    for (const f of this.flying) {
      const q = Math.min(1, (t - f.at) / 1.1); const o = this.orbAt(f.to);
      const x = f.x0 + (o.x + 12 - f.x0) * q; const y = f.y0 + (o.y + 8 - f.y0) * q - Math.sin(q * Math.PI) * 60;
      this.drawCup(g, x, y, 1.6, f.k, false);
    }
  }

  drawSparks(g: CanvasRenderingContext2D, t: number) {
    for (const s of this.sparks) {
      const q = (t - s.at) / 0.9; if (q < 0) continue;
      g.globalAlpha = 1 - q; g.fillStyle = s.col;
      const a = (s.x * 13.7 + s.y) % 6.28; const d = q * 26;
      g.beginPath(); g.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d - q * 10, 1.8, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  }
}

export { W, H };
