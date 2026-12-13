// Draws the Hangout room on a canvas and moves the visitors around it.
// The room art is lit once per screen size through a light map (a dark, warm ambient with pools
// of light), so the room reads as a dim bar at night. Each frame then adds only what moves or
// glows: neon and its reflection on the floor, candles, rain, haze, the barista, the cat and the
// visitors. Movement is time-based, so a dropped frame never changes speed.

import {
  W, H, FLOOR, DOOR, BAR, JUKEBOX, WINDOW, SPOT, LAMPS, FAN, NEON, CAT, PIANO, BOARD, BARISTA_HOME, DART, RUG, BOTTLES, BASS, DOORWAY, STEAMER,
  COLOURS, DRINKS, SEATS, PIANO_SEAT, OBSTACLES, PROPS, CANDLES, LIGHTS, AMBIENT, backgroundSvg, propSvg,
} from './hangout-art';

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
};
export type Bubble = 'heart' | 'note' | 'zzz' | 'cheers' | 'wave' | 'right';
export type Hit =
  | { kind: 'dot'; dot: Dot } | { kind: 'seat'; seat: number } | { kind: 'bar' } | { kind: 'jukebox' } | { kind: 'cat' }
  | { kind: 'window' } | { kind: 'neon' } | { kind: 'candle'; i: number } | { kind: 'board' } | { kind: 'dart' } | { kind: 'floor' }
  | { kind: 'glass'; n: number } | { kind: 'bass'; n: number } | { kind: 'lamp'; i: number } | { kind: 'fan' } | { kind: 'ship' }
  | { kind: 'door' } | { kind: 'steam' };

const SPEED = 170;
const STAND_H = 28;
const STEAM_AT = { x: 590, y: 350 };

function loadSvg(svg: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img); img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
const canvasOf = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
function glowSprite(col: string, size: number, core = 0.18) {
  const c = canvasOf(size, size); const g = c.getContext('2d')!; const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, col); grd.addColorStop(core, col + 'cc'); grd.addColorStop(0.45, col + '33'); grd.addColorStop(1, col + '00');
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  return c;
}

// Places worth tapping, sparkled for a few seconds when you arrive (and on demand), so the room explains itself.
const HINTS: [number, number][] = [
  [NEON.x, NEON.y], [(WINDOW.x0 + WINDOW.x1) / 2, WINDOW.y0 + 40], [(WINDOW.x0 + WINDOW.x1) / 2, WINDOW.blinds + 90], [CAT.x, CAT.y],
  [DART.x, DART.y], [(JUKEBOX.x0 + JUKEBOX.x1) / 2, JUKEBOX.y0 + 50], [(BOTTLES.x0 + BOTTLES.x1) / 2, BOTTLES.rows[0].y0 + 20],
  [BASS.cx, (BASS.y0 + BASS.y1) / 2], [(STEAMER.x0 + STEAMER.x1) / 2, STEAMER.y0 + 20], [(DOORWAY.x0 + DOORWAY.x1) / 2, DOORWAY.y0 + 90],
  [FAN.x, FAN.y], [LAMPS[0].x, LAMPS[0].y], [LAMPS[1].x, LAMPS[1].y], [(BOARD.x0 + BOARD.x1) / 2, (BOARD.y0 + BOARD.y1) / 2],
  [(PIANO.x0 + PIANO.x1) / 2, PIANO.keysY], ...CANDLES.slice(0, 3).map((c) => [c.x, c.y] as [number, number]),
];
export class Room {
  hintAt = 1.2;
  ctx: CanvasRenderingContext2D;
  dpr = 1; scale = 1; vw = 0; vh = 0; camX = 0;
  /** Screen pixels kept free under the room for the toolbar, and room units cropped off the ceiling on tall screens. */
  padB = 0; cropT = 0;
  /** Dots and their tap targets grow on small screens so you can always find yourself. */
  dotK = 1;
  taps: { x: number; y: number; at: number }[] = [];
  /** Darts: in flight, then stuck in the board until the round of three is over. */
  darts: { x0: number; y0: number; bx: number; by: number; at: number; v: number; col: string }[] = [];
  toasts: { x: number; y: number; at: number }[] = [];
  dancers = 0;
  bg?: HTMLCanvasElement; haze?: HTMLCanvasElement;
  props: { p: (typeof PROPS)[number]; img: HTMLCanvasElement }[] = [];
  glows = new Map<string, HTMLCanvasElement>();
  dots = new Map<string, Dot>();
  me?: Dot;
  music = false; reduced = false;
  last = 0; t = 0; raf = 0; sizeGen = 0;
  steam: { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number }[] = [];
  notes: { x: number; y: number; vx: number; age: number; col: string }[] = [];
  flying: { k: number; x0: number; y0: number; to: Dot; at: number; done: () => void }[] = [];
  sparks: { x: number; y: number; at: number; col: string }[] = [];
  motes = Array.from({ length: 18 }, () => ({ x: Math.random(), y: Math.random(), s: 0.3 + Math.random() * 0.7, p: Math.random() * 6 }));
  ferry = { at: -20, dir: 1 };
  flicker = 0; flash = 0; neonBurst = 0;
  candles = CANDLES.map(() => true);
  lamps = LAMPS.map(() => true);
  /** Bottles ringing (slot -> time, colour), bass strings shaking, the fan's speed, a knock at the door. */
  glass = new Map<number, { at: number; col: string }>();
  bassAt = -9; bassN = 0; fanA = 0; fanV = 1; knockAt = -9;
  keysLit = new Map<number, number>();
  cat = { pet: 0, wake: 0 };
  barista = { x: BARISTA_HOME, tx: BARISTA_HOME, busy: 0, queue: [] as { k: number; ready: () => void }[], making: null as null | { k: number; ready: () => void; until: number } };
  look: number | null = null; lookUntil = 0;
  neon: (HTMLCanvasElement | undefined)[] = [];
  onFrame?: () => void;

  constructor(public canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    COLOURS.forEach((c) => this.glows.set(c, glowSprite(c, 128)));
    this.glows.set('lamp', glowSprite('#ffc477', 256, 0.12));
    this.glows.set('candle', glowSprite('#ffa04a', 128, 0.1));
    this.glows.set('cyan', glowSprite('#5fe7ff', 256, 0.1));
    this.glows.set('pink', glowSprite('#ff4fa3', 256, 0.1));
    this.glows.set('steam', glowSprite('#ffffff', 64));
  }

  canPan() { return this.vw / this.scale < W; }

  async resize(vw: number, vh: number, padB = 0) {
    this.vw = vw; this.vh = vh; this.padB = padB;
    // Sharp on phones, but never more than about 2 million pixels a frame: big high-density
    // screens get a slightly softer canvas instead of dropped frames.
    this.dpr = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(1.6e6 / Math.max(1, vw * vh)));
    this.canvas.width = Math.round(vw * this.dpr); this.canvas.height = Math.round(vh * this.dpr);
    // Tall screens lose the bare ceiling; the room sits above the toolbar so nothing walkable hides under it.
    this.cropT = vw / vh < 0.9 || vh < 500 ? 86 : 0;
    const availH = Math.max(120, vh - padB); const roomH = H - this.cropT;
    const fit = Math.min(vw / W, availH / roomH);
    this.scale = vw / W < availH / roomH ? Math.min(availH / roomH, vw / 380) : fit;
    this.dotK = Math.max(1, Math.min(1.7, 1.2 / this.scale));
    const gen = ++this.sizeGen;
    const k = this.scale * this.dpr;
    const [img, props] = await Promise.all([
      loadSvg(backgroundSvg(Math.round(W * k), Math.round(H * k))),
      Promise.all(PROPS.map(async (p) => ({ p, img: await loadSvg(propSvg(p, k)) }))),
    ]);
    if (gen !== this.sizeGen) return;
    const light = this.lightMap(k);
    const bg = canvasOf(W * k, H * k); const b = bg.getContext('2d')!;
    b.drawImage(img, 0, 0, bg.width, bg.height);
    b.globalCompositeOperation = 'multiply'; b.drawImage(light, 0, 0);
    this.bg = bg;
    this.props = props.map(({ p, img }) => {
      const c = canvasOf(p.w * k, p.h * k); const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0, c.width, c.height);
      g.globalCompositeOperation = 'multiply'; g.drawImage(light, p.x * k, p.y * k, c.width, c.height, 0, 0, c.width, c.height);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0, c.width, c.height);
      return { p, img: c };
    });
    // Haze is baked in: a moving full-width layer cost more per frame than it gave on phones.
    this.haze = this.makeHaze();
    b.globalCompositeOperation = 'lighter'; b.globalAlpha = 0.07;
    b.drawImage(this.haze, 0, 40 * k, W * k, 360 * k); b.globalAlpha = 1;
    this.neon = [];
    this.camX = this.targetCam();
  }

  /** The light map: dark ambient plus soft coloured pools (screen-blended), in device pixels. */
  lightMap(k: number) {
    const c = canvasOf(W * k, H * k); const g = c.getContext('2d')!;
    g.scale(k, k);
    g.fillStyle = AMBIENT; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'screen';
    for (const [x, y, rx, ry, col, a] of LIGHTS) {
      g.save(); g.translate(x, y); g.scale(1, ry / rx);
      const grd = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      grd.addColorStop(0, col); grd.addColorStop(0.45, col + '8c'); grd.addColorStop(1, col + '00');
      g.globalAlpha = a; g.fillStyle = grd; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
    }
    g.globalAlpha = 1;
    // Light through the lower half of the window: the glass itself, and stripes on the floor.
    g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(WINDOW.x0, WINDOW.blinds, WINDOW.x1 - WINDOW.x0, WINDOW.y1 - WINDOW.blinds);
    g.fillStyle = 'rgba(170,160,200,0.55)'; g.fillRect(WINDOW.x0, WINDOW.y0, WINDOW.x1 - WINDOW.x0, WINDOW.blinds - WINDOW.y0);
    g.fillStyle = 'rgba(138,124,255,0.18)';
    for (let i = 0; i < 6; i++) { const y = 490 + i * 15; g.beginPath(); g.moveTo(190 + i * 22, y); g.lineTo(350 + i * 22, y); g.lineTo(366 + i * 22, y + 8); g.lineTo(206 + i * 22, y + 8); g.fill(); }
    // The back bar is backlit: the bottles glow.
    g.fillStyle = 'rgba(255,217,168,0.6)'; g.fillRect(535, 181, 250, 168);
    return c;
  }

  makeHaze() {
    // One seamless tile of soft smoke, 1000 room units wide, scrolled slowly.
    const k = Math.min(1, this.scale) * 0.5; const c = canvasOf(W * k, 360 * k); const g = c.getContext('2d')!;
    g.scale(k, k);
    let s = 3; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W; const y = 60 + rnd() * 240; const r = 60 + rnd() * 110;
      for (const dx of [-W, 0, W]) {
        const grd = g.createRadialGradient(x + dx, y, 0, x + dx, y, r);
        grd.addColorStop(0, 'rgba(200,180,255,0.5)'); grd.addColorStop(1, 'rgba(200,180,255,0)');
        g.fillStyle = grd; g.fillRect(x + dx - r, y - r, r * 2, r * 2);
      }
    }
    return c;
  }
  targetCam() {
    const viewW = this.vw / this.scale;
    if (viewW >= W) return (W - viewW) / 2;
    if (this.look !== null && this.t > this.lookUntil) this.look = null;
    const x = this.look ?? (this.me ? this.me.x : W / 2);
    return Math.max(0, Math.min(W - viewW, x - viewW / 2));
  }
  /** Room y + offY = screen y / scale. Negative when the ceiling is cropped. */
  offY() {
    const viewH = (this.vh - this.padB) / this.scale; const roomH = H - this.cropT;
    return viewH > roomH ? (viewH - roomH) / 2 - this.cropT : -this.cropT;
  }
  /** A ring where you tapped, so every tap answers at once. */
  tapMark(x: number, y: number) { this.taps.push({ x, y, at: this.t }); if (this.taps.length > 4) this.taps.shift(); }
  toRoom(px: number, py: number) { return { x: px / this.scale + this.camX, y: py / this.scale - this.offY() }; }
  toScreen(x: number, y: number) { return { x: (x - this.camX) * this.scale, y: (y + this.offY()) * this.scale }; }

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
    if (fromDoor) { dot.tx = dot.x; dot.ty = dot.y; dot.x = DOOR.x; dot.y = DOOR.y; }
    if (dot.seat >= 0 && !fromDoor) { const s = SEATS[dot.seat]; dot.x = dot.tx = s.x; dot.y = dot.ty = s.base + 1; dot.h = dot.y - s.y + 10; }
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
  sit(d: Dot, s: number) { const seat = SEATS[s]; d.seat = s; d.tx = seat.x; d.ty = seat.base + 1; d.onArrive = undefined; }
  clampFloor(x: number, y: number) {
    x = Math.max(FLOOR.left, Math.min(FLOOR.right, x)); y = Math.max(FLOOR.top, Math.min(FLOOR.bottom, y));
    for (const o of OBSTACLES) {
      const dx = (x - o.x) / o.rx; const dy = (y - o.y) / o.ry; const r = Math.hypot(dx, dy);
      if (r < 1) { const k = 1 / Math.max(r, 0.01); x = o.x + dx * k * o.rx * 1.02; y = o.y + (dy || 0.6) * k * o.ry * 1.02; }
    }
    return { x: Math.max(FLOOR.left, Math.min(FLOOR.right, x)), y: Math.max(FLOOR.top, Math.min(FLOOR.bottom, y)) };
  }
  seatTaken(s: number, except?: Dot) { for (const d of this.dots.values()) if (d !== except && d.seat === s && !d.leaving) return true; return false; }
  orbAt(d: Dot) { const s = this.depth(d.y) * this.dotK; return { x: d.x, y: d.y - d.h * s }; }
  hit(x: number, y: number): Hit {
    let best: Dot | null = null; let bd = 22 * this.dotK;
    for (const d of this.dots.values()) { if (d.me || d.leaving) continue; const o = this.orbAt(d); const dd = Math.hypot(x - o.x, y - o.y); if (dd < bd) { bd = dd; best = d; } }
    if (best) return { kind: 'dot', dot: best };
    let seat = -1; let sd = 28;
    SEATS.forEach((s, i) => { const dd = Math.hypot(x - s.x, (y - (s.y + 8)) * 1.3); if (dd < sd) { sd = dd; seat = i; } });
    if (seat >= 0) return { kind: 'seat', seat };
    for (let i = 0; i < CANDLES.length; i++) if (Math.hypot(x - CANDLES[i].x, y - CANDLES[i].y) < 12) return { kind: 'candle', i };
    if (Math.hypot(x - CAT.x, (y - CAT.y) * 1.4) < 26) return { kind: 'cat' };
    if (Math.hypot(x - DART.x, y - DART.y) < DART.r + 8) return { kind: 'dart' };
    for (let i = 0; i < LAMPS.length; i++) if (Math.hypot(x - LAMPS[i].x, (y - LAMPS[i].y + 8) * 1.3) < 24) return { kind: 'lamp', i };
    if (y > 30 && y < 74 && Math.abs(x - FAN.x) < 76) return { kind: 'fan' };
    for (let r = 0; r < BOTTLES.rows.length; r++) {
      const row = BOTTLES.rows[r];
      if (x >= BOTTLES.x0 && x < BOTTLES.x1 && y >= row.y0 && y <= row.y1) return { kind: 'glass', n: (1 - r) * 8 + Math.floor((x - BOTTLES.x0) / ((BOTTLES.x1 - BOTTLES.x0) / 8)) };
    }
    if (x >= BASS.x0 && x <= BASS.x1 && y >= BASS.y0 && y <= BASS.y1) return { kind: 'bass', n: Math.max(0, Math.min(7, Math.floor((y - BASS.y0) / ((BASS.y1 - BASS.y0) / 8)))) };
    if (x >= STEAMER.x0 && x <= STEAMER.x1 && y >= STEAMER.y0 && y <= STEAMER.y1) return { kind: 'steam' };
    if (x >= DOORWAY.x0 && x <= DOORWAY.x1 && y >= DOORWAY.y0 && y <= DOORWAY.y1) return { kind: 'door' };
    if (x >= JUKEBOX.x0 - 4 && x <= JUKEBOX.x1 + 4 && y >= JUKEBOX.y0 && y <= JUKEBOX.y1 + 6) return { kind: 'jukebox' };
    if (x >= BOARD.x0 - 6 && x <= BOARD.x1 + 6 && y >= BOARD.y0 - 6 && y <= BOARD.y1 + 6) return { kind: 'board' };
    if (x >= WINDOW.x0 && x <= WINDOW.x1 && y >= WINDOW.y0 && y <= WINDOW.y1) return y > WINDOW.blinds + 6 ? { kind: 'ship' } : { kind: 'window' };
    if (x >= NEON.x - 160 && x <= NEON.x + 160 && y >= NEON.y - 50 && y <= NEON.y + 55) return { kind: 'neon' };
    if (x >= BAR.x0 - 10 && x <= BAR.x1 + 10 && y >= BAR.top - 60 && y <= BAR.front) return { kind: 'bar' };
    return { kind: 'floor' };
  }
  barSpot(from: number) { return this.clampFloor(Math.max(BAR.x0 + 20, Math.min(BAR.x1 - 20, from)), FLOOR.top + 2); }

  // ---------- Things that happen ----------
  puff(n = 6, at = STEAM_AT) {
    for (let i = 0; i < n; i++) this.steam.push({ x: at.x + (Math.random() - 0.5) * 6, y: at.y, vx: (Math.random() - 0.5) * 8, vy: -18 - Math.random() * 14, age: 0, life: 1.8 + Math.random() * 1.4, r: 5 + Math.random() * 5 });
  }
  bubble(d: Dot, kind: Bubble) { d.bubbles.push({ kind, at: this.t }); if (d.bubbles.length > 4) d.bubbles.shift(); }
  /** Barista makes a drink: walk to the machine, brew with steam, then hand it over. */
  order(k: number, ready: () => void) { this.barista.queue.push({ k, ready }); }
  /** A drink travels across the room to someone (a gift). */
  send(k: number, from: { x: number; y: number }, to: Dot, done: () => void) { this.flying.push({ k, x0: from.x, y0: from.y, to, at: this.t, done }); }
  cheers(d: Dot) {
    d.cheer = 1; const o = this.orbAt(d);
    for (let i = 0; i < 10; i++) this.sparks.push({ x: o.x + 12, y: o.y - 4, at: this.t + i * 0.02, col: COLOURS[d.c] });
  }
  pianoKey(n: number, by?: Dot) {
    this.keysLit.set(n % 22, this.t);
    const col = by ? COLOURS[by.c] : '#ffd38a';
    this.notes.push({ x: PIANO.x0 + 10 + (n % 22) * 4.6, y: PIANO.keysY - 8, vx: (Math.random() - 0.5) * 10, age: 0, col });
  }
  lightning() { this.flash = 1; }
  /** Tap the harbour: a ferry sounds its horn and crosses the window now. */
  sail() { if (this.ferry.at > 50 || this.ferry.at < 0) this.ferry = { at: 0, dir: Math.random() < 0.5 ? 1 : -1 }; this.ferryHorn = this.t; }
  ferryHorn = -9;
  ring(n: number, col: string) { this.glass.set(n, { at: this.t, col }); }
  pluck(n: number) { this.bassAt = this.t; this.bassN = n; }
  spinFan() { this.fanV = Math.min(9, this.fanV + 3.5); }
  knock() { this.knockAt = this.t; }
  onRug(d: Dot) { return Math.hypot((d.x - RUG.x) / RUG.rx, (d.y - RUG.y) / (RUG.ry + 14)) < 1; }
  /** Throw a dart from someone's light; bx, by is where it lands on the board (board radius = 1). */
  dart(from: Dot, bx: number, by: number, v: number) {
    const o = this.orbAt(from);
    if (this.darts.length >= 3) this.darts = [];
    this.darts.push({ x0: o.x, y0: o.y, bx, by, at: this.t, v, col: COLOURS[from.c] });
  }
  /** Two or more people said cheers together: a burst over the room. */
  toast(x: number, y: number) {
    this.toasts.push({ x, y, at: this.t });
    for (let i = 0; i < 28; i++) this.sparks.push({ x: x + (Math.random() - 0.5) * 60, y: y - 10 + (Math.random() - 0.5) * 30, at: this.t + i * 0.025, col: COLOURS[i % COLOURS.length] });
  }
  petCat() { this.cat.pet = 1; this.cat.wake = this.t; }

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
      const want = seat && dist < 30 ? d.y - seat.y + 10 : STAND_H;
      d.h += (want - d.h) * Math.min(1, dt * 7);
      if (d.sip) d.sip = Math.max(0, d.sip - dt / 1.6);
      if (d.wave) d.wave = Math.max(0, d.wave - dt / 1.8);
      if (d.cheer) d.cheer = Math.max(0, d.cheer - dt / 1.2);
      if (d.dance) d.dance = Math.max(0, d.dance - dt);
      d.bubbles = d.bubbles.filter((b) => t - b.at < 2.6);
      if (d.leaving && t - d.leaving > 1) this.dots.delete(d.id);
    }
    let n = 0; for (const d of this.dots.values()) if (!d.leaving && d.seat < 0 && (d.dance || (this.music && this.onRug(d)))) n++;
    this.dancers = n;
    this.toasts = this.toasts.filter((p) => t - p.at < 1.4);
    // The barista: idles polishing a glass; brews orders one at a time.
    const b = this.barista;
    if (!b.making && b.queue.length) { const o = b.queue.shift()!; b.making = { ...o, until: Infinity }; b.tx = 600; }
    if (b.making) {
      if (Math.abs(b.x - 600) < 2 && b.making.until === Infinity) b.making.until = t + 2.4;
      if (b.making.until !== Infinity && t < b.making.until && Math.random() < dt * 8) this.puff(1, { x: 590, y: 378 });
      if (t >= b.making.until) { const m = b.making; b.making = null; b.tx = this.me ? Math.max(560, Math.min(780, this.me.x)) : BARISTA_HOME; b.busy = t + 3; m.ready(); }
    } else if (t > b.busy && !b.queue.length) b.tx = BARISTA_HOME;
    const bd = b.tx - b.x; b.x += Math.sign(bd) * Math.min(Math.abs(bd), 70 * dt);

    if (!this.reduced && Math.random() < dt * 0.3) this.puff(1);
    this.steam = this.steam.filter((s) => { s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx += Math.sin(t * 2 + s.y * 0.05) * dt * 6; return s.age < s.life; });
    this.notes = this.notes.filter((n) => { n.age += dt; n.y -= 22 * dt; n.x += n.vx * dt + Math.sin(t * 3 + n.age * 4) * 6 * dt; return n.age < 2.4; });
    if (this.music && !this.reduced && Math.random() < dt * 1.1) this.notes.push({ x: (JUKEBOX.x0 + JUKEBOX.x1) / 2 + (Math.random() - 0.5) * 20, y: 330, vx: (Math.random() - 0.5) * 14, age: 0, col: ['#ff8a5c', '#ffcf4d', '#ff4fa3', '#5fe7ff'][Math.floor(Math.random() * 4)] });
    this.flying = this.flying.filter((f) => { if (t - f.at >= 1.1) { f.done(); return false; } return true; });
    this.sparks = this.sparks.filter((s) => t - s.at < 0.9);
    this.ferry.at += dt; if (this.ferry.at > 70) this.ferry = { at: 0, dir: Math.random() < 0.5 ? 1 : -1 };
    if (this.flicker > 0) this.flicker -= dt; else if (Math.random() < dt * 0.04) this.flicker = 0.35;
    if (this.neonBurst > 0) this.neonBurst -= dt;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.6);
    this.fanA += dt * 1.3 * this.fanV; this.fanV += (1 - this.fanV) * Math.min(1, dt * 0.45);
    if (this.cat.pet > 0) this.cat.pet = Math.max(0, this.cat.pet - dt / 4);
    const dragging = this.look !== null && this.lookUntil - t > 30;
    this.camX += (this.targetCam() - this.camX) * Math.min(1, dt * (dragging ? 20 : 3));
  }

  // ---------- Drawing ----------
  draw() {
    const g = this.ctx; const k = this.scale * this.dpr; const t = this.t; const offY = this.offY();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.fillStyle = '#07050a';
    if (!this.bg) { g.fillRect(0, 0, this.canvas.width, this.canvas.height); return; }
    g.setTransform(k, 0, 0, k, -this.camX * k, offY * k);
    // Only the margins around the room need clearing; the room itself is opaque.
    const vwR = this.vw / this.scale; const vhR = this.vh / this.scale;
    if (this.camX < 0) { g.fillRect(this.camX, -offY, -this.camX, vhR); g.fillRect(W, -offY, vwR, vhR); }
    if (offY > 0) g.fillRect(this.camX, -offY, vwR, offY);
    const bottom = vhR - offY; if (bottom > H) g.fillRect(this.camX, H, vwR, bottom - H + 1);
    g.drawImage(this.bg, 0, 0, W, H);

    this.drawWindow(g, t);
    this.drawBarista(g, t);
    this.drawCat(g, t);
    this.drawNeon(g, t);
    this.drawJukebox(g, t);
    this.drawPianoKeys(g, t);
    this.drawPlayables(g, t);

    g.globalCompositeOperation = 'lighter';
    for (const d of this.dots.values()) {
      g.globalAlpha = this.alpha(d) * (0.4 + d.sip * 0.4);
      const sp = this.glows.get(COLOURS[d.c])!; const r = 52 * this.depth(d.y) * this.dotK;
      g.drawImage(sp, d.x - r, d.y - r * 0.3, r * 2, r * 0.6);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';

    const items: { y: number; draw: () => void }[] = this.props.map(({ p, img }) => ({ y: p.base, draw: () => g.drawImage(img, p.x, p.y, p.w, p.h) }));
    for (const d of this.dots.values()) items.push({ y: d.y + 0.5, draw: () => this.drawDot(g, d) });
    items.sort((a, b) => a.y - b.y).forEach((i) => i.draw());

    this.drawDarts(g, t);
    this.drawLights(g, t);
    this.drawSteam(g);
    this.drawFlying(g, t);
    this.drawSparks(g, t);
    if (!this.reduced) this.drawFan(g, t);
    for (const d of this.dots.values()) this.drawBubbles(g, d);
    this.drawHints(g, t);
    this.taps = this.taps.filter((p) => t - p.at < 0.6);
    for (const p of this.taps) {
      const k2 = (t - p.at) / 0.6; g.strokeStyle = '#ffe9c4'; g.globalAlpha = (1 - k2) * 0.7; g.lineWidth = 1.5 / this.scale;
      g.beginPath(); g.ellipse(p.x, p.y, (6 + k2 * 18) / this.scale * 0.8, (6 + k2 * 18) / this.scale * 0.8, 0, 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;
    const viewH = this.vh / this.scale;
    if (this.vw / this.scale > W) for (const [x0, x1] of [[0, 50], [W, W - 50]]) {
      const grd = g.createLinearGradient(x0, 0, x1, 0); grd.addColorStop(0, '#07050a'); grd.addColorStop(1, 'rgba(7,5,10,0)');
      g.fillStyle = grd; g.fillRect(Math.min(x0, x1), -offY, 50, viewH);
    }
    const edges: number[][] = []; if (offY > 0) edges.push([0, 40]); if (viewH - offY > H) edges.push([H, H - 40]);
    for (const [y0, y1] of edges) {
      const grd = g.createLinearGradient(0, y0, 0, y1); grd.addColorStop(0, '#07050a'); grd.addColorStop(1, 'rgba(7,5,10,0)');
      g.fillStyle = grd; g.fillRect(this.camX, Math.min(y0, y1), this.vw / this.scale, 40);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (this.flash > 0) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(150,170,255,${(this.flash * 0.12).toFixed(3)})`; g.fillRect(0, 0, this.canvas.width, this.canvas.height); g.globalCompositeOperation = 'source-over'; }
  }

  hint() { this.hintAt = this.t; }
  drawHints(g: CanvasRenderingContext2D, t: number) {
    const e = t - this.hintAt; if (e < 0 || e > 5) return;
    g.globalCompositeOperation = 'lighter';
    HINTS.forEach(([x, y], i) => {
      const k = e - i * 0.12; if (k < 0 || k > 3.2) return;
      const a = Math.sin(Math.min(1, k / 3.2) * Math.PI) * (0.55 + 0.45 * Math.sin(k * 6));
      const r = 9 + 3 * Math.sin(k * 3);
      g.globalAlpha = Math.max(0, a) * 0.5; const halo = g.createRadialGradient(x, y, 0, x, y, r * 2.6); halo.addColorStop(0, 'rgba(255,200,120,0.9)'); halo.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = halo; g.beginPath(); g.arc(x, y, r * 2.6, 0, Math.PI * 2); g.fill();
      g.globalAlpha = Math.max(0, a); g.strokeStyle = '#ffd08a'; g.fillStyle = '#ffe2b0'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x - r * 2, y); g.lineTo(x + r * 2, y); g.moveTo(x, y - r * 2); g.lineTo(x, y + r * 2); g.stroke();
      g.beginPath(); g.arc(x, y, r * 0.5, 0, Math.PI * 2); g.fill();
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  depth(y: number) { return 0.86 + 0.3 * ((y - 470) / 230); }
  alpha(d: Dot) {
    let a = Math.min(1, (this.t - d.born) / 0.8);
    if (d.leaving) a *= Math.max(0, 1 - (this.t - d.leaving));
    return a;
  }

  drawCup(g: CanvasRenderingContext2D, cx: number, cy: number, s: number, k: number, steam: boolean, ph = 0) {
    const drink = DRINKS[k] || DRINKS[0];
    const tall = drink.id === 'soda';
    g.fillStyle = tall ? 'rgba(200,220,255,0.75)' : '#f2eadb';
    g.beginPath();
    if (tall) { g.moveTo(cx - 3 * s, cy - 6 * s); g.lineTo(cx + 3 * s, cy - 6 * s); g.lineTo(cx + 2.5 * s, cy + 4 * s); g.lineTo(cx - 2.5 * s, cy + 4 * s); }
    else { g.moveTo(cx - 4 * s, cy - 3.5 * s); g.lineTo(cx + 4 * s, cy - 3.5 * s); g.lineTo(cx + 3 * s, cy + 3 * s); g.lineTo(cx - 3 * s, cy + 3 * s); }
    g.closePath(); g.fill();
    if (tall) { const a = g.globalAlpha; g.fillStyle = drink.fill; g.globalAlpha = a * 0.85; g.fillRect(cx - 2.6 * s, cy - 4.4 * s, 5.2 * s, 8 * s); g.globalAlpha = a; return; }
    g.fillStyle = drink.fill; g.beginPath(); g.ellipse(cx, cy - 3.4 * s, 3.8 * s, 1 * s, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f2eadb'; g.lineWidth = 1.2 * s; g.beginPath(); g.arc(cx + 4.4 * s, cy - 0.5 * s, 1.8 * s, -Math.PI / 2, Math.PI / 2); g.stroke();
    if (!steam) return;
    g.strokeStyle = '#ffffff'; g.lineWidth = 0.9; const a = g.globalAlpha;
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
    const y = d.y - d.h * s - bob - beat * 7 * s;
    g.globalAlpha = a;
    if (d.me) {
      g.strokeStyle = col; g.globalAlpha = a * 0.5; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(d.x, d.y, 14 * s, 4.2 * s, 0, 0, Math.PI * 2); g.stroke(); g.globalAlpha = a;
    }
    g.globalCompositeOperation = 'lighter';
    const sp = this.glows.get(col)!; const R = 38 * s * breathe;
    g.drawImage(sp, x - R, y - R, R * 2, R * 2);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(x, y, 4.6 * s * (0.95 + d.sip * 0.2), 0, Math.PI * 2); g.fill();
    if ((d.v || 0) >= 5) {
      g.strokeStyle = '#ffd98a'; g.lineWidth = 1; g.globalAlpha = a * 0.55;
      g.beginPath(); g.ellipse(x, y - 11 * s, 6.5 * s, 1.8 * s, 0, 0, Math.PI * 2); g.stroke();
      const ang = t * 1.4 + d.phase; g.globalAlpha = a * 0.9; g.fillStyle = '#fff1c9';
      g.beginPath(); g.arc(x + Math.cos(ang) * 6.5 * s, y - 11 * s + Math.sin(ang) * 1.8 * s, 1.1 * s, 0, Math.PI * 2); g.fill();
      g.globalAlpha = a;
    }
    if (d.wave) {
      const k = 1 - d.wave; g.strokeStyle = col; g.globalAlpha = a * d.wave * 0.9; g.lineWidth = 1.6;
      for (const off of [0, 0.25]) { const kk = Math.max(0, k - off); g.beginPath(); g.arc(x, y, 8 + kk * 34 * s, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = a;
    }
    if (d.cup >= 0) {
      const lift = d.sip ? Math.sin(Math.min(1, (1 - d.sip) * 1.6) * Math.PI) : d.cheer ? Math.sin(d.cheer * Math.PI) * 0.8 : 0;
      this.drawCup(g, x + 13 * s - lift * 6 * s, y + 10 * s - lift * 10 * s, s * 1.35, d.cup, true, d.phase);
    }
    g.globalAlpha = 1;
  }

  drawBubbles(g: CanvasRenderingContext2D, d: Dot) {
    if (!d.bubbles.length) return;
    const o = this.orbAt(d); const s = this.depth(d.y);
    d.bubbles.forEach((b, i) => {
      const age = this.t - b.at; const k = age / 2.6;
      const x = o.x + (i % 2 ? 8 : -8) * s + Math.sin(age * 3 + i) * 3; const y = o.y - 22 * s - age * 16;
      g.globalAlpha = Math.min(1, age * 5) * (1 - k) * this.alpha(d);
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

  drawWindow(g: CanvasRenderingContext2D, t: number) {
    const { x0, x1, y0, y1, blinds } = WINDOW;
    g.save(); g.beginPath(); g.rect(x0, blinds, x1 - x0, y1 - blinds); g.clip();
    g.globalCompositeOperation = 'lighter';
    const f = this.ferry; if (f.at < 60) {
      const k = f.at / 60; const fx = f.dir > 0 ? x0 - 20 + k * (x1 - x0 + 40) : x1 + 20 - k * (x1 - x0 + 40); const fy = blinds + 20 + Math.sin(k * 3) * 5;
      g.globalAlpha = 0.8; g.drawImage(this.glows.get('lamp')!, fx - 10, fy - 10, 20, 20);
      g.fillStyle = Math.sin(t * 6) > 0.6 ? '#ff6f61' : '#ffe8b0'; g.fillRect(fx - 1, fy - 1, 2, 2);
    }
    // The pink sign across the street buzzes.
    g.globalAlpha = 0.45 + 0.15 * Math.sin(t * 1.3) * (Math.sin(t * 17) > 0.97 ? 0 : 1); g.drawImage(this.glows.get('pink')!, 330, 280, 100, 100);
    if (this.flash > 0) { g.globalAlpha = this.flash * 0.7; g.fillStyle = '#b8c8ff'; g.fillRect(x0, y0, x1 - x0, y1 - y0); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (!this.reduced) {
      g.strokeStyle = '#b8c8ff'; g.lineWidth = 0.8;
      for (let i = 0; i < 50; i++) {
        const lane = (i * 97.13) % 1; const sp = 160 + ((i * 53.7) % 1) * 120; const len = 8 + ((i * 31.3) % 1) * 10;
        const ph = ((t * sp) / (y1 - blinds + 40) + i * 0.618) % 1;
        const x = x0 + lane * (x1 - x0) - ph * 8; const y = blinds - 20 + ph * (y1 - blinds + 40);
        g.globalAlpha = 0.14 + ((i * 17.1) % 1) * 0.16;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * 0.15, y + len); g.stroke();
      }
      g.globalAlpha = 1;
    }
    g.restore();
  }

  drawBarista(g: CanvasRenderingContext2D, t: number) {
    // A calm figure behind the counter, backlit by the bottles: mostly silhouette, with a warm rim.
    const b = this.barista; const x = b.x; const top = 316;
    const walking = Math.abs(b.tx - b.x) > 1; const brewing = !!b.making && !walking;
    const breathe = this.reduced ? 0 : Math.sin(t * 1.4) * 0.8;
    g.save(); g.translate(x, top + breathe * 0.3);
    g.fillStyle = '#1a1622'; g.beginPath(); g.moveTo(-16, 80); g.quadraticCurveTo(-18, 34, -10, 26); g.lineTo(10, 26); g.quadraticCurveTo(18, 34, 16, 80); g.fill();
    g.fillStyle = '#4a3f38'; g.beginPath(); g.moveTo(-10, 44); g.lineTo(10, 44); g.lineTo(12, 80); g.lineTo(-12, 80); g.fill();
    g.strokeStyle = '#4a3f38'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-8, 44); g.lineTo(-6, 30); g.moveTo(8, 44); g.lineTo(6, 30); g.stroke();
    g.fillStyle = '#3a2a24'; g.beginPath(); g.arc(0, 14, 9.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#120c10'; g.beginPath(); g.arc(0, 11, 10, Math.PI * 1.02, Math.PI * 2.02); g.fill(); g.beginPath(); g.ellipse(6, 7, 6, 4, 0.4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,200,130,0.55)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 13, 10.5, Math.PI * 1.1, Math.PI * 1.65); g.stroke();
    g.beginPath(); g.moveTo(-15, 78); g.quadraticCurveTo(-17, 36, -10, 27); g.stroke();
    g.strokeStyle = '#1a1622'; g.lineWidth = 5; g.lineCap = 'round';
    if (brewing) {
      g.beginPath(); g.moveTo(-12, 34); g.lineTo(-20, 52); g.lineTo(-28, 56 + Math.sin(t * 6) * 1.5); g.stroke();
      g.beginPath(); g.moveTo(12, 34); g.lineTo(8, 54); g.lineTo(-4, 58); g.stroke();
    } else {
      const a = this.reduced ? 0 : t * 2.2; const hx = Math.cos(a) * 3; const hy = Math.sin(a) * 2;
      g.beginPath(); g.moveTo(-12, 34); g.lineTo(-10, 54); g.lineTo(-3, 56); g.stroke();
      g.beginPath(); g.moveTo(12, 34); g.lineTo(9, 52); g.lineTo(2 + hx, 50 + hy); g.stroke();
      g.fillStyle = 'rgba(210,230,255,0.55)'; g.beginPath(); g.moveTo(-4, 44); g.lineTo(4, 44); g.lineTo(3, 56); g.lineTo(-3, 56); g.fill();
      g.fillStyle = '#d8cfc2'; g.beginPath(); g.ellipse(2 + hx, 50 + hy, 4, 3, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  drawCat(g: CanvasRenderingContext2D, t: number) {
    const { x, y } = CAT; const awake = this.cat.pet > 0;
    const br = this.reduced ? 0 : Math.sin(t * 1.1) * 0.6;
    g.save(); g.translate(x, y);
    g.fillStyle = '#2a2430';
    g.beginPath(); g.ellipse(0, -6 - br * 0.5, 20, 8 + br, 0, 0, Math.PI * 2); g.fill();
    const tail = this.reduced ? 0 : Math.sin(t * 0.7) * 0.25 + (awake ? Math.sin(t * 5) * 0.3 : 0);
    g.strokeStyle = '#2a2430'; g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(18, -4); g.quadraticCurveTo(28, 2, 22 + Math.cos(tail) * 4, -6 + Math.sin(tail) * 8); g.stroke();
    const hx = -17; const hy = awake ? -16 : -9;
    g.beginPath(); g.arc(hx, hy, 7, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(hx - 6, hy - 3); g.lineTo(hx - 5, hy - 11); g.lineTo(hx - 1, hy - 6); g.fill();
    g.beginPath(); g.moveTo(hx + 1, hy - 6); g.lineTo(hx + 5, hy - 11); g.lineTo(hx + 6, hy - 3); g.fill();
    g.strokeStyle = 'rgba(200,222,255,0.8)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, -6 - br * 0.5, 20, 8 + br, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(hx, hy, 7.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    if (awake) { g.fillStyle = '#ecb97d'; g.fillRect(hx - 4, hy - 1, 2.2, 1.6); g.fillRect(hx + 1.5, hy - 1, 2.2, 1.6); }
    else { g.strokeStyle = '#6a6070'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(hx - 4, hy); g.lineTo(hx - 1.5, hy + 0.8); g.moveTo(hx + 1.5, hy + 0.8); g.lineTo(hx + 4, hy); g.stroke(); }
    g.restore();
    if (awake && !this.reduced) {
      const age = t - this.cat.wake;
      for (let i = 0; i < 3; i++) {
        const a = age - i * 0.6; if (a < 0 || a > 2.4) continue;
        g.globalAlpha = (1 - a / 2.4) * 0.9; g.fillStyle = '#ff7ab8';
        const hx2 = x - 18 + i * 8 + Math.sin(a * 3) * 3; const hy2 = y - 26 - a * 14;
        g.beginPath(); g.moveTo(hx2, hy2 + 3); g.bezierCurveTo(hx2 - 5, hy2 - 1, hx2 - 3, hy2 - 5, hx2, hy2 - 2); g.bezierCurveTo(hx2 + 3, hy2 - 5, hx2 + 5, hy2 - 1, hx2, hy2 + 3); g.fill();
      }
      g.globalAlpha = 1;
    }
  }

  neonSprite(off: boolean) {
    const i = off ? 1 : 0;
    if (this.neon[i]) return this.neon[i]!;
    const k = this.scale * this.dpr; const c = canvasOf(340 * k, 130 * k);
    const g = c.getContext('2d')!; g.scale(k, k); const x = 170; const y = 62;
    g.font = 'italic 600 46px "Literata Variable", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const pass of [0, 1]) {
      g.shadowBlur = (pass ? 6 : 22) * k;
      g.shadowColor = '#3fe0ff'; g.strokeStyle = pass ? '#eafdff' : '#6fe9ff'; g.lineWidth = pass ? 1.6 : 3.2; g.strokeText('Blue', x - 62, y - 2);
      g.shadowColor = '#ff3f9a'; g.strokeStyle = off ? 'rgba(255,120,190,0.2)' : pass ? '#fff0f7' : '#ff7ab8'; g.strokeText('Hour', x + 58, y + 6);
    }
    g.shadowColor = '#ffb44d'; g.shadowBlur = 10 * k; g.strokeStyle = '#ffd38a'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(x - 9, y + 34); g.lineTo(x + 9, y + 34); g.lineTo(x + 7, y + 46); g.lineTo(x - 7, y + 46); g.closePath(); g.stroke();
    g.beginPath(); g.arc(x + 10, y + 39, 3.2, -Math.PI / 2, Math.PI / 2); g.stroke();
    this.neon[i] = c; return c;
  }

  drawNeon(g: CanvasRenderingContext2D, t: number) {
    const { x, y } = NEON;
    const off = (this.flicker > 0 && Math.sin(this.flicker * 60) > 0) || (this.neonBurst > 0 && Math.sin(this.neonBurst * 45) > 0.2);
    const hum = 0.92 + Math.sin(t * 2.1) * 0.04;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.5 * hum; g.drawImage(this.glows.get('cyan')!, x - 230, y - 90, 300, 180);
    g.globalAlpha = (off ? 0.15 : 0.5) * hum; g.drawImage(this.glows.get('pink')!, x - 70, y - 90, 300, 180);
    g.globalAlpha = 1; g.drawImage(this.neonSprite(off), x - 170, y - 62, 340, 130);
    // Its reflection, smeared down the polished floor in front of the bar.
    for (const [cx, key, a] of [[x - 62, 'cyan', 0.32], [x + 58, 'pink', off ? 0.08 : 0.3]] as const) {
      for (let i = 0; i < 7; i++) {
        const w = 70 - i * 6; const yy = 490 + i * 16; const wob = this.reduced ? 0 : Math.sin(t * 0.8 + i * 1.3) * 2.5;
        g.globalAlpha = a * 0.7 * (1 - i * 0.12) * hum; g.drawImage(this.glows.get(key)!, cx - w / 2 + wob, yy - 6, w, 14);
      }
    }
    g.globalAlpha = 0.55 * hum; g.fillStyle = '#5fe7ff'; g.fillRect(540, 250.5, 240, 1.2); g.fillRect(540, 304.5, 240, 1.2);
    g.globalAlpha = 0.6 * hum; g.fillStyle = '#ff4fa3'; g.fillRect(BAR.x0 - 8, 406, BAR.x1 - BAR.x0 + 16, 1.6);
    g.globalAlpha = 0.18 * hum; g.drawImage(this.glows.get('pink')!, BAR.x0 - 40, 386, BAR.x1 - BAR.x0 + 80, 44);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  drawJukebox(g: CanvasRenderingContext2D, t: number) {
    const { x0, x1 } = JUKEBOX; const cx = (x0 + x1) / 2;
    const beat = this.music ? 0.5 + 0.5 * Math.sin(t * 4.4) : 0;
    const cols = ['#ff7a3d', '#ffcf4d', '#ff4fa3', '#57e3ff'];
    g.globalCompositeOperation = 'lighter';
    cols.forEach((c, i) => {
      const r = 26 - i * 5; g.strokeStyle = c; g.globalAlpha = this.music ? 0.6 + 0.35 * Math.sin(t * 2 + i) : 0.35; g.lineWidth = 2.4;
      g.beginPath(); g.ellipse(cx, 352, r, r * 1.2, 0, Math.PI, 0); g.stroke();
    });
    g.globalAlpha = this.music ? 0.45 + beat * 0.2 : 0.2; g.drawImage(this.glows.get('pink')!, cx - 80, 320, 160, 170);
    for (const n of this.notes) {
      const a = Math.min(1, n.age * 4) * (1 - n.age / 2.4);
      g.globalAlpha = a * 0.9; g.fillStyle = n.col;
      g.beginPath(); g.ellipse(n.x - 1.5, n.y + 3, 2.3, 1.7, -0.4, 0, Math.PI * 2); g.fill(); g.fillRect(n.x + 0.3, n.y - 5, 1, 8);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  /** Bottles that ring, the bass strings, a knock at the door, the ferry's horn: quick visual answers. */
  drawPlayables(g: CanvasRenderingContext2D, t: number) {
    g.globalCompositeOperation = 'lighter';
    const slot = (BOTTLES.x1 - BOTTLES.x0) / 8;
    for (const [n, gl] of this.glass) {
      const a = 1 - (t - gl.at) / 0.9; if (a <= 0) { this.glass.delete(n); continue; }
      const row = BOTTLES.rows[n < 8 ? 1 : 0]; const cx = BOTTLES.x0 + (n % 8 + 0.5) * slot; const cy = (row.y0 + row.y1) / 2 + 4;
      const sp = this.glows.get(gl.col) || this.glows.get('lamp')!;
      g.globalAlpha = a * 0.95; g.drawImage(sp, cx - 26, cy - 34, 52, 68);
      g.globalAlpha = a * 0.6; g.fillStyle = '#fff6e0'; g.fillRect(cx - slot / 2 + 4, row.y1 - 1, slot - 8, 1.6);
      if (!this.reduced) { const r = 8 + (1 - a) * 22; g.strokeStyle = gl.col; g.lineWidth = 1; g.globalAlpha = a * 0.7; g.beginPath(); g.arc(cx, cy - 6, r, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    }
    const ba = 1 - (t - this.bassAt) / 1.1;
    if (ba > 0) {
      g.save(); g.translate(978, 400); g.rotate(-8 * Math.PI / 180); g.translate(-978, -400);
      g.strokeStyle = '#ffe2b0'; g.lineWidth = 0.9;
      for (let i = -1; i <= 1; i++) {
        const amp = (this.reduced ? 0 : Math.sin(t * 90 + i) * 2.2) * ba; const sx = 978 + i * 2.4;
        g.globalAlpha = ba * 0.8; g.beginPath(); g.moveTo(sx, 262); g.quadraticCurveTo(sx + amp, 346, sx, 430); g.stroke();
      }
      g.globalAlpha = ba * 0.5; g.drawImage(this.glows.get('lamp')!, 950, 330 + this.bassN * 6, 56, 50);
      g.restore();
    }
    const ka = 1 - (t - this.knockAt) / 0.9;
    if (ka > 0) {
      g.strokeStyle = '#ffe9c4'; g.lineWidth = 1.4;
      for (const [k0, yy] of [[0, 300], [0.22, 330]] as const) {
        const a = (t - this.knockAt - k0) / 0.5; if (a < 0 || a > 1) continue;
        g.globalAlpha = (1 - a) * 0.8; g.beginPath(); g.arc(120, yy, 6 + a * 10, -0.7, 0.7); g.stroke();
      }
    }
    const ha = 1 - (t - this.ferryHorn) / 2.2;
    if (ha > 0 && !this.reduced) {
      g.save(); g.beginPath(); g.rect(WINDOW.x0, WINDOW.blinds, WINDOW.x1 - WINDOW.x0, WINDOW.y1 - WINDOW.blinds); g.clip();
      g.strokeStyle = '#ffe8b0'; g.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) { const a = (t - this.ferryHorn) / 2.2 - i * 0.12; if (a < 0) continue; g.globalAlpha = Math.max(0, (1 - a)) * 0.5; g.beginPath(); g.arc(WINDOW.x0 + (WINDOW.x1 - WINDOW.x0) / 2, WINDOW.blinds + 28, 10 + a * 120, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      g.restore();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  drawPianoKeys(g: CanvasRenderingContext2D, t: number) {
    if (!this.keysLit.size) return;
    g.globalCompositeOperation = 'lighter';
    for (const [i, at] of this.keysLit) {
      const a = 1 - (t - at) / 0.6; if (a <= 0) { this.keysLit.delete(i); continue; }
      g.globalAlpha = a * 0.8; g.fillStyle = '#ffd38a'; g.fillRect(PIANO.x0 + 2 + i * 5, PIANO.keysY, 4.4, 7);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  drawLights(g: CanvasRenderingContext2D, t: number) {
    g.globalCompositeOperation = 'lighter';
    const lamp = this.glows.get('lamp')!; const candle = this.glows.get('candle')!;
    LAMPS.forEach((l, li) => {
      if (!this.lamps[li]) {
        // Switched off: pull the baked pool of light back down to the room's ambient.
        g.globalCompositeOperation = 'multiply';
        for (const [cx, cy, rx, ry] of [[l.x, l.y + 50, 80, 80], [l.x, l.y + 470, 130, 44]]) {
          g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
          const dk = g.createRadialGradient(0, 0, 0, 0, 0, rx); dk.addColorStop(0, '#6a5a70'); dk.addColorStop(1, '#ffffff');
          g.fillStyle = dk; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
        }
        g.globalCompositeOperation = 'source-over'; g.fillStyle = '#362c26';
        g.beginPath(); g.moveTo(l.x - 16, l.y); g.quadraticCurveTo(l.x, l.y - 26, l.x + 16, l.y); g.closePath(); g.fill();
        g.fillStyle = '#4a4036'; g.beginPath(); g.ellipse(l.x, l.y, 13, 2.6, 0, 0, Math.PI * 2); g.fill();
        g.globalCompositeOperation = 'lighter'; return;
      }
      const grd = g.createLinearGradient(0, l.y, 0, 600);
      grd.addColorStop(0, 'rgba(255,196,119,0.1)'); grd.addColorStop(1, 'rgba(255,196,119,0)');
      g.fillStyle = grd; g.beginPath(); g.moveTo(l.x - 12, l.y); g.lineTo(l.x + 12, l.y); g.lineTo(l.x + 70, 600); g.lineTo(l.x - 70, 600); g.closePath(); g.fill();
      g.globalAlpha = 0.9; g.drawImage(lamp, l.x - 30, l.y - 14, 60, 30); g.globalAlpha = 1;
      g.fillStyle = '#fff1d0'; g.beginPath(); g.ellipse(l.x, l.y, 13, 2.6, 0, 0, Math.PI * 2); g.fill();
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#362c26';
      g.beginPath(); g.moveTo(l.x - 16, l.y); g.quadraticCurveTo(l.x, l.y - 26, l.x + 16, l.y); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,200,130,0.6)'; g.lineWidth = 1; g.stroke(); g.globalCompositeOperation = 'lighter';
    });
    CANDLES.forEach((c, i) => {
      if (!this.candles[i]) return;
      const f = this.reduced ? 1 : 0.85 + 0.1 * Math.sin(t * 9.3 + i * 2) + 0.06 * Math.sin(t * 23.1 + i * 5);
      g.globalAlpha = 0.55 * f; g.drawImage(candle, c.x - 70, c.y - 30, 140, 90);
      g.globalAlpha = 0.9 * f; g.drawImage(candle, c.x - 10, c.y - 14, 20, 22);
      g.globalAlpha = 1; g.fillStyle = '#fff4d6';
      const sway = this.reduced ? 0 : Math.sin(t * 4 + i) * 0.6;
      g.beginPath(); g.moveTo(c.x - 1.4, c.y - 1); g.quadraticCurveTo(c.x + sway, c.y - 7 * f, c.x + 1.4, c.y - 1); g.fill();
    });
    const grd = g.createLinearGradient(0, SPOT.y, 0, 470);
    let sc = '190,214,255';
    if (this.dancers > 0 && !this.reduced) {
      // Someone is dancing: the stage light drifts through the neon colours.
      const h = (t * 24) % 360; const c = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (0.75 - 0.25 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
      sc = `${c(0)},${c(8)},${c(4)}`;
    }
    grd.addColorStop(0, `rgba(${sc},0.17)`); grd.addColorStop(1, `rgba(${sc},0.04)`);
    g.fillStyle = grd; g.beginPath(); g.moveTo(SPOT.x - 6, SPOT.y + 14); g.lineTo(SPOT.x + 8, SPOT.y + 14); g.lineTo(SPOT.x + 70, 465); g.lineTo(SPOT.x - 90, 465); g.closePath(); g.fill();
    if (!this.reduced) {
      g.fillStyle = '#e8f0ff';
      for (const m of this.motes) {
        const yy = (m.y + t * 0.012 * m.s) % 1; const top = SPOT.y + 20 + yy * 400; const spread = (top - SPOT.y) / 420;
        const xx = SPOT.x - 6 + (m.x - 0.5) * 150 * spread + Math.sin(t * 0.5 + m.p) * 6;
        g.globalAlpha = 0.35 * Math.sin(yy * Math.PI); g.fillRect(xx, top, 1.3, 1.3);
      }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  drawSteam(g: CanvasRenderingContext2D) {
    const sp = this.glows.get('steam')!;
    g.globalCompositeOperation = 'lighter';
    for (const s of this.steam) {
      const k = s.age / s.life; const r = s.r * (1 + k * 2.4);
      g.globalAlpha = 0.14 * Math.sin(k * Math.PI); g.drawImage(sp, s.x - r, s.y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  drawFlying(g: CanvasRenderingContext2D, t: number) {
    for (const f of this.flying) {
      const k = Math.min(1, (t - f.at) / 1.1); const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const o = this.orbAt(f.to); const x = f.x0 + (o.x + 13 - f.x0) * e; const y = f.y0 + (o.y + 10 - f.y0) * e - Math.sin(k * Math.PI) * 60;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(this.glows.get('lamp')!, x - 14, y - 14, 28, 28);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; this.drawCup(g, x, y, 1.3, f.k, false);
    }
  }
  drawDarts(g: CanvasRenderingContext2D, t: number) {
    const { x, y, r } = DART;
    // The board: a dim sisal face with the usual rings, picked out by the door light.
    g.fillStyle = '#1b1310'; g.beginPath(); g.arc(x, y, r + 3, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 20; i++) {
      const a0 = (i - 0.5) * (Math.PI / 10) - Math.PI / 2; const a1 = a0 + Math.PI / 10;
      g.fillStyle = i % 2 ? '#5a4a38' : '#221a15';
      g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0, a1); g.closePath(); g.fill();
    }
    g.lineWidth = 2.2;
    for (const [rr, cols] of [[r * 0.97, ['#6e2a26', '#5b402e']], [r * 0.6, ['#6e2a26', '#5b402e']]] as [number, string[]][]) {
      for (let i = 0; i < 20; i++) { const a0 = (i - 0.5) * (Math.PI / 10) - Math.PI / 2; g.strokeStyle = cols[i % 2]; g.beginPath(); g.arc(x, y, rr - 1.1, a0, a0 + Math.PI / 10); g.stroke(); }
    }
    g.fillStyle = '#5b402e'; g.beginPath(); g.arc(x, y, r * 0.16, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7a2a26'; g.beginPath(); g.arc(x, y, r * 0.07, 0, Math.PI * 2); g.fill();
    // Darts: fly in an arc for 0.45 s, then stay put; the score floats up from the board.
    for (const d of this.darts) {
      const k = Math.min(1, (t - d.at) / 0.45);
      const tx = x + d.bx * r; const ty = y + d.by * r;
      const px = d.x0 + (tx - d.x0) * k; const py = d.y0 + (ty - d.y0) * k - Math.sin(k * Math.PI) * 60;
      const ang = k < 1 ? Math.atan2((ty - d.y0) - Math.cos(k * Math.PI) * 60 * Math.PI, tx - d.x0) : Math.PI * 0.9;
      g.save(); g.translate(px, py); g.rotate(ang);
      g.strokeStyle = '#d8d2c4'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, 0); g.lineTo(-9, 0); g.stroke();
      g.fillStyle = d.col; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-13, -2.6); g.lineTo(-12, 0); g.lineTo(-13, 2.6); g.closePath(); g.fill();
      g.restore();
      if (k >= 1 && t - d.at < 2.2) {
        const age = t - d.at - 0.45; g.globalAlpha = Math.max(0, 1 - age / 1.75);
        g.fillStyle = d.v >= 50 ? '#ffd98a' : d.col; g.font = `600 ${d.v >= 50 ? 15 : 12}px system-ui, sans-serif`; g.textAlign = 'center';
        g.fillText(d.v ? String(d.v) : '0', x + 34, y - 6 - age * 14); g.globalAlpha = 1;
      }
    }
  }

  drawSparks(g: CanvasRenderingContext2D, t: number) {
    g.globalCompositeOperation = 'lighter';
    this.sparks.forEach((s, i) => {
      const a = (t - s.at) / 0.9; if (a < 0) return;
      const ang = i * 2.4; const r = 4 + a * 20;
      g.globalAlpha = 1 - a; g.fillStyle = i % 2 ? '#fff6d8' : s.col; g.fillRect(s.x + Math.cos(ang) * r, s.y + Math.sin(ang) * r - a * 6, 1.8, 1.8);
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  drawFan(g: CanvasRenderingContext2D, t: number) {
    void t; const a0 = this.fanA; g.fillStyle = '#1c1412';
    for (let i = 0; i < 4; i++) {
      const a = a0 + (i * Math.PI) / 2; const c = Math.cos(a); const s = Math.sin(a);
      const px = -s; const py = c; const L = 72; const w = 7;
      const pts = [[c * 8 - px * 3, s * 8 - py * 3], [c * L - px * w, s * L - py * w], [c * L + px * w, s * L + py * w], [c * 8 + px * 3, s * 8 + py * 3]];
      g.beginPath(); pts.forEach(([x, y], j) => { const X = FAN.x + x; const Y = FAN.y + 4 + y * 0.14; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill();
    }
    g.fillStyle = '#2a1e18'; g.beginPath(); g.ellipse(FAN.x, FAN.y + 4, 9, 4, 0, 0, Math.PI * 2); g.fill();
  }
}

export { PIANO_SEAT, DRINKS, COLOURS, SEATS, DOOR, BAR, JUKEBOX };
