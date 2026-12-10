// Draws the Hangout room on a canvas and moves the visitors around it.
// The static room is rasterised once per size (src/lib/hangout-art.ts); each frame draws only the
// moving parts, so it stays smooth on phones. Movement is time-based, so frame drops never change speed.

import { W, H, FLOOR, DOOR, BAR, JUKEBOX, WINDOW, STEAM_AT, SPOT, LAMPS, FAN, COLOURS, SEATS, OBSTACLES, PROPS, backgroundSvg, propSvg } from './hangout-art';

export type Dot = {
  id: string; c: number; me?: boolean;
  x: number; y: number; tx: number; ty: number; // floor position and where it is walking to
  seat: number; h: number; // seat index (-1 = standing) and how high the light floats
  cup: boolean; sip: number; wave: number; nod: number; born: number; leaving: number; phase: number;
  onArrive?: () => void;
};

const SPEED = 170; // room units per second
const STAND_H = 28;
const ease = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);

function loadSvg(svg: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img); img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

function glowSprite(col: string, size: number) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!; const r = size / 2;
  const grd = g.createRadialGradient(r, r, 0, r, r, r);
  grd.addColorStop(0, col); grd.addColorStop(0.18, col + 'cc'); grd.addColorStop(0.45, col + '33'); grd.addColorStop(1, col + '00');
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  return c;
}

export class Room {
  ctx: CanvasRenderingContext2D;
  dpr = 1; scale = 1; vw = 0; vh = 0; ox = 0; oy = 0; camX = 0; camY = 0;
  bg?: HTMLCanvasElement; props: { p: (typeof PROPS)[number]; img: HTMLCanvasElement }[] = [];
  glows = new Map<string, HTMLCanvasElement>();
  dots = new Map<string, Dot>();
  me?: Dot;
  music = false; reduced = false; hidden = false;
  last = 0; t = 0; raf = 0; sizeGen = 0;
  steam: { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number }[] = [];
  motes = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), s: 0.3 + Math.random() * 0.7, p: Math.random() * 6 }));
  ferry = { at: -20, dir: 1 };
  flicker = 0;
  /** Where a drag has pointed the view (room x), until it drifts back to you. */
  look: number | null = null; lookUntil = 0;
  canPan() { return this.vw / this.scale < W; }
  onFrame?: () => void;

  constructor(public canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    COLOURS.forEach((c) => this.glows.set(c, glowSprite(c, 128)));
    this.glows.set('lamp', glowSprite('#ffd89a', 256));
    this.glows.set('neon', glowSprite('#5fe7ff', 256));
    this.glows.set('pink', glowSprite('#ff5fa8', 256));
    this.glows.set('steam', glowSprite('#ffffff', 64));
  }

  /** Fit the room to the stage. Wide screens see the whole room; tall ones see part of it and follow you. */
  async resize(vw: number, vh: number) {
    this.vw = vw; this.vh = vh;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(vw * this.dpr); this.canvas.height = Math.round(vh * this.dpr);
    const fit = Math.min(vw / W, vh / H);
    this.scale = vw / W < vh / H ? Math.min(vh / H, vw / 380) : fit;
    const gen = ++this.sizeGen;
    const k = this.scale * this.dpr;
    const img = await loadSvg(backgroundSvg(Math.round(W * k), Math.round(H * k)));
    const props = await Promise.all(PROPS.map(async (p) => ({ p, img: await loadSvg(propSvg(p, k)) })));
    if (gen !== this.sizeGen) return;
    const bg = document.createElement('canvas'); bg.width = Math.round(W * k); bg.height = Math.round(H * k);
    bg.getContext('2d')!.drawImage(img, 0, 0, bg.width, bg.height);
    this.bg = bg;
    this.props = props.map(({ p, img }) => {
      const c = document.createElement('canvas'); c.width = Math.ceil(p.w * k); c.height = Math.ceil(p.h * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); return { p, img: c };
    });
    this.neon = [];
    this.camX = this.targetCam(); this.camY = 0;
  }

  /** Room-space left edge of the view. */
  targetCam() {
    const viewW = this.vw / this.scale;
    if (viewW >= W) return (W - viewW) / 2;
    if (this.look !== null && this.t > this.lookUntil) this.look = null;
    const x = this.look ?? (this.me ? this.me.x : W / 2);
    return Math.max(0, Math.min(W - viewW, x - viewW / 2));
  }
  toRoom(px: number, py: number) {
    const viewH = this.vh / this.scale; const offY = viewH > H ? (viewH - H) / 2 : 0;
    return { x: px / this.scale + this.camX, y: py / this.scale - offY };
  }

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
      seat: -1, cup: false, sip: 0, wave: 0, nod: 0, leaving: 0, phase: Math.random() * 6.28, h: STAND_H,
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
  sit(d: Dot, s: number) {
    const seat = SEATS[s]; d.seat = s; d.tx = seat.x; d.ty = seat.base + 1; d.onArrive = undefined;
  }
  clampFloor(x: number, y: number) {
    x = Math.max(FLOOR.left, Math.min(FLOOR.right, x)); y = Math.max(FLOOR.top, Math.min(FLOOR.bottom, y));
    for (const o of OBSTACLES) {
      const dx = (x - o.x) / o.rx; const dy = (y - o.y) / o.ry; const r = Math.hypot(dx, dy);
      if (r < 1) { const k = 1 / Math.max(r, 0.01); x = o.x + dx * k * o.rx * 1.02; y = o.y + (dy || 0.6) * k * o.ry * 1.02; }
    }
    return { x: Math.max(FLOOR.left, Math.min(FLOOR.right, x)), y: Math.max(FLOOR.top, Math.min(FLOOR.bottom, y)) };
  }
  seatAt(x: number, y: number) {
    let best = -1; let bd = 30;
    SEATS.forEach((s, i) => { const d = Math.hypot(x - s.x, (y - (s.y + 8)) * 1.3); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  seatTaken(s: number, except?: Dot) { for (const d of this.dots.values()) if (d !== except && d.seat === s && !d.leaving) return true; return false; }
  hit(x: number, y: number): { kind: 'seat'; seat: number } | { kind: 'bar' } | { kind: 'jukebox' } | { kind: 'floor' } {
    const s = this.seatAt(x, y);
    if (s >= 0) return { kind: 'seat', seat: s };
    if (x >= JUKEBOX.x0 - 4 && x <= JUKEBOX.x1 + 4 && y >= JUKEBOX.y0 && y <= JUKEBOX.y1 + 6) return { kind: 'jukebox' };
    if (x >= BAR.x0 - 10 && x <= BAR.x1 + 10 && y >= BAR.top - 50 && y <= BAR.front) return { kind: 'bar' };
    return { kind: 'floor' };
  }
  barSpot(from: number) { return this.clampFloor(Math.max(BAR.x0 + 20, Math.min(BAR.x1 - 20, from)), FLOOR.top + 4); }

  puff(n = 6) {
    for (let i = 0; i < n; i++) this.steam.push({ x: STEAM_AT.x + (Math.random() - 0.5) * 6, y: STEAM_AT.y, vx: (Math.random() - 0.5) * 8, vy: -18 - Math.random() * 14, age: 0, life: 1.8 + Math.random() * 1.4, r: 5 + Math.random() * 5 });
  }

  update(dt: number) {
    for (const d of this.dots.values()) {
      const dx = d.tx - d.x; const dy = d.ty - d.y; const dist = Math.hypot(dx, dy);
      if (dist > 0.5) {
        const step = Math.min(dist, SPEED * dt);
        d.x += (dx / dist) * step; d.y += (dy / dist) * step;
        if (dist - step <= 0.5 && d.onArrive) { const f = d.onArrive; d.onArrive = undefined; f(); }
      } else if (d.onArrive) { const f = d.onArrive; d.onArrive = undefined; f(); }
      // Float height: standing lights hover; seated ones settle onto the seat once they get there.
      const seat = d.seat >= 0 ? SEATS[d.seat] : null;
      const want = seat && dist < 30 ? d.y - seat.y + 10 : STAND_H;
      d.h += (want - d.h) * Math.min(1, dt * 7);
      if (d.sip) d.sip = Math.max(0, d.sip - dt / 1.6);
      if (d.wave) d.wave = Math.max(0, d.wave - dt / 1.8);
      if (d.nod) d.nod = Math.max(0, d.nod - dt / 1.2);
      if (d.leaving && this.t - d.leaving > 1) this.dots.delete(d.id);
    }
    if (!this.reduced && Math.random() < dt * 0.4) this.puff(2);
    this.steam = this.steam.filter((s) => { s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx += Math.sin(this.t * 2 + s.y * 0.05) * dt * 6; return s.age < s.life; });
    // A ferry drifts across the window every so often.
    this.ferry.at += dt;
    if (this.ferry.at > 70) this.ferry = { at: 0, dir: Math.random() < 0.5 ? 1 : -1 };
    if (this.flicker > 0) this.flicker -= dt; else if (Math.random() < dt * 0.05) this.flicker = 0.35;
    const want = this.targetCam();
    const dragging = this.look !== null && this.lookUntil - this.t > 30;
    this.camX += (want - this.camX) * Math.min(1, dt * (dragging ? 20 : 3));
  }

  // ---------- Drawing ----------
  draw() {
    const g = this.ctx; const k = this.scale * this.dpr; const t = this.t;
    const viewH = this.vh / this.scale; const offY = viewH > H ? (viewH - H) / 2 : 0;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#0d0910'; g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    if (!this.bg) return;
    g.setTransform(k, 0, 0, k, -this.camX * k, offY * k);
    g.imageSmoothingEnabled = true;
    g.drawImage(this.bg, 0, 0, W, H);

    this.drawWindow(g, t);
    this.drawNeon(g, t);
    this.drawJukebox(g, t);

    // Light pools that the visitors cast on the floor.
    g.globalCompositeOperation = 'lighter';
    for (const d of this.dots.values()) {
      const a = this.alpha(d) * (0.32 + d.sip * 0.4);
      g.globalAlpha = a; const sp = this.glows.get(COLOURS[d.c])!; const r = 46 * this.depth(d.y);
      g.drawImage(sp, d.x - r, d.y - r * 0.32, r * 2, r * 0.64);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';

    // Props and visitors, back to front.
    const items: { y: number; draw: () => void }[] = this.props.map(({ p, img }) => ({ y: p.base, draw: () => g.drawImage(img, p.x, p.y, p.w, p.h) }));
    for (const d of this.dots.values()) items.push({ y: d.y + 0.5, draw: () => this.drawDot(g, d) });
    items.sort((a, b) => a.y - b.y).forEach((i) => i.draw());

    this.drawLights(g, t);
    this.drawSteam(g);
    if (!this.reduced) this.drawFan(g, t);
    // Where the screen is wider or taller than the room, its edges fade into the dark.
    g.globalAlpha = 1;
    if (this.vw / this.scale > W) for (const [x0, x1] of [[0, 40], [W, W - 40]]) {
      const grd = g.createLinearGradient(x0, 0, x1, 0); grd.addColorStop(0, '#0d0910'); grd.addColorStop(1, 'rgba(13,9,16,0)');
      g.fillStyle = grd; g.fillRect(Math.min(x0, x1), 0, 40, H);
    }
    if (viewH > H) for (const [y0, y1] of [[0, 30], [H, H - 30]]) {
      const grd = g.createLinearGradient(0, y0, 0, y1); grd.addColorStop(0, '#0d0910'); grd.addColorStop(1, 'rgba(13,9,16,0)');
      g.fillStyle = grd; g.fillRect(this.camX, Math.min(y0, y1), this.vw / this.scale, 30);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  depth(y: number) { return 0.86 + 0.3 * ((y - 470) / 230); }
  alpha(d: Dot) {
    let a = Math.min(1, (this.t - d.born) / 0.8);
    if (d.leaving) a *= Math.max(0, 1 - (this.t - d.leaving));
    return a;
  }

  drawDot(g: CanvasRenderingContext2D, d: Dot) {
    const col = COLOURS[d.c]; const s = this.depth(d.y); const a = this.alpha(d); const t = this.t;
    const moving = Math.hypot(d.tx - d.x, d.ty - d.y) > 1;
    const bob = d.seat >= 0 ? 0 : Math.sin(t * (moving ? 9 : 1.6) + d.phase) * (moving ? 2.2 : 1.6);
    const nod = d.nod ? Math.abs(Math.sin(d.nod * Math.PI * 3)) * 6 : 0;
    const breathe = 1 + Math.sin(t * 1.2 + d.phase) * 0.06 + d.sip * 0.3;
    const x = d.x; const y = d.y - d.h * s + bob - nod;
    g.globalAlpha = a;
    // Your own light has a faint ring on the floor so you can find yourself.
    if (d.me) {
      g.strokeStyle = col; g.globalAlpha = a * 0.45; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(d.x, d.y, 14 * s, 4.2 * s, 0, 0, Math.PI * 2); g.stroke(); g.globalAlpha = a;
    }
    g.globalCompositeOperation = 'lighter';
    const sp = this.glows.get(col)!; const R = 36 * s * breathe;
    g.drawImage(sp, x - R, y - R, R * 2, R * 2);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(x, y, 4.6 * s * (0.95 + d.sip * 0.2), 0, Math.PI * 2); g.fill();
    // A wave is a ring that opens out.
    if (d.wave) {
      const k = 1 - d.wave; g.strokeStyle = col; g.globalAlpha = a * d.wave * 0.9; g.lineWidth = 1.6;
      for (const off of [0, 0.25]) { const kk = Math.max(0, k - off); g.beginPath(); g.arc(x, y, 8 + kk * 34 * s, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = a;
    }
    // Coffee cup, lifted to the light while sipping.
    if (d.cup) {
      const lift = d.sip ? Math.sin(Math.min(1, (1 - d.sip) * 1.6) * Math.PI) : 0;
      const cs = s * 1.35; const cx = x + 13 * s - lift * 6 * s; const cy = y + 10 * s - lift * 10 * s;
      g.fillStyle = '#efe6d4';
      g.beginPath(); g.moveTo(cx - 4 * cs, cy - 3.5 * cs); g.lineTo(cx + 4 * cs, cy - 3.5 * cs); g.lineTo(cx + 3 * cs, cy + 3 * cs); g.lineTo(cx - 3 * cs, cy + 3 * cs); g.closePath(); g.fill();
      g.strokeStyle = '#efe6d4'; g.lineWidth = 1.2 * cs; g.beginPath(); g.arc(cx + 4.4 * cs, cy - 0.5 * cs, 1.8 * cs, -Math.PI / 2, Math.PI / 2); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 0.9;
      for (let i = 0; i < 2; i++) {
        const ph = (t * 0.6 + i * 0.5 + d.phase) % 1; g.globalAlpha = a * (1 - ph) * 0.5;
        g.beginPath(); const sx = cx - 1 + i * 2.4; g.moveTo(sx, cy - 4 * s - ph * 10);
        g.quadraticCurveTo(sx + Math.sin(t * 3 + i) * 2.5, cy - 7 * s - ph * 12, sx, cy - 10 * s - ph * 14); g.stroke();
      }
    }
    g.globalAlpha = 1;
  }

  drawWindow(g: CanvasRenderingContext2D, t: number) {
    const { x0, x1, y0, y1 } = WINDOW;
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    // Ferry light.
    const f = this.ferry; if (f.at < 60) {
      const k = f.at / 60; const fx = f.dir > 0 ? x0 - 20 + k * (x1 - x0 + 40) : x1 + 20 - k * (x1 - x0 + 40); const fy = y0 + 70 + Math.sin(k * 3) * 6;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9;
      g.drawImage(this.glows.get('lamp')!, fx - 10, fy - 10, 20, 20);
      g.fillStyle = Math.sin(t * 6) > 0.6 ? '#ff6f61' : '#ffe8b0'; g.fillRect(fx - 1, fy - 1, 2, 2);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    // Rain on the glass: streaks that fall at a steady rate, each with its own lane and phase.
    if (!this.reduced) {
      g.strokeStyle = '#cfe0ff'; g.lineWidth = 0.8;
      for (let i = 0; i < 70; i++) {
        const lane = (i * 97.13) % 1; const sp = 160 + ((i * 53.7) % 1) * 120; const len = 8 + ((i * 31.3) % 1) * 10;
        const ph = ((t * sp) / (y1 - y0 + 40) + (i * 0.618)) % 1;
        const x = x0 + lane * (x1 - x0) - ph * 10; const y = y0 - 20 + ph * (y1 - y0 + 40);
        g.globalAlpha = 0.16 + ((i * 17.1) % 1) * 0.18;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * 0.18, y + len); g.stroke();
      }
      g.globalAlpha = 1;
    }
    g.restore();
  }

  drawNeon(g: CanvasRenderingContext2D, t: number) {
    const x = 660; const y = 146;
    const off = this.flicker > 0 && Math.sin(this.flicker * 60) > 0;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.55 + Math.sin(t * 2.1) * 0.03; g.drawImage(this.glows.get('neon')!, x - 170, y - 70, 340, 140);
    g.globalAlpha = 0.5; g.drawImage(this.glows.get('neon')!, 520, 330, 280, 160); // glow on the counter
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(this.neonSprite(off), x - 160, y - 60, 320, 120);
  }

  neon: (HTMLCanvasElement | undefined)[] = [];
  /** The sign is drawn once per size (blurred glows are slow to draw every frame). */
  neonSprite(off: boolean) {
    const i = off ? 1 : 0;
    if (this.neon[i]) return this.neon[i]!;
    const k = this.scale * this.dpr; const c = document.createElement('canvas');
    c.width = Math.ceil(320 * k); c.height = Math.ceil(120 * k);
    const g = c.getContext('2d')!; g.scale(k, k); const x = 160; const y = 60;
    g.font = 'italic 600 46px "Literata Variable", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.shadowBlur = 14 * k; g.shadowColor = '#5fe7ff'; g.strokeStyle = '#bff6ff'; g.lineWidth = 2.6; g.strokeText('Blue', x - 62, y - 2);
    g.shadowColor = '#ff5fa8'; g.strokeStyle = off ? 'rgba(255,170,210,0.25)' : '#ffd0e6'; g.strokeText('Hour', x + 58, y + 6);
    g.shadowColor = '#ffb44d'; g.shadowBlur = 8 * k; g.strokeStyle = '#ffd38a'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(x - 9, y + 34); g.lineTo(x + 9, y + 34); g.lineTo(x + 7, y + 46); g.lineTo(x - 7, y + 46); g.closePath(); g.stroke();
    g.beginPath(); g.arc(x + 10, y + 39, 3.2, -Math.PI / 2, Math.PI / 2); g.stroke();
    this.neon[i] = c; return c;
  }

  drawJukebox(g: CanvasRenderingContext2D, t: number) {
    const { x0, x1 } = JUKEBOX; const cx = (x0 + x1) / 2;
    const beat = this.music ? 0.5 + 0.5 * Math.sin(t * 4.4) : 0;
    const cols = ['#ff7a3d', '#ffcf4d', '#ff5fa8', '#57e3ff'];
    g.globalCompositeOperation = 'lighter';
    cols.forEach((c, i) => {
      const r = 26 - i * 5; g.strokeStyle = c; g.globalAlpha = (this.music ? 0.55 + 0.35 * Math.sin(t * 2 + i) : 0.22) ; g.lineWidth = 2.2;
      g.beginPath(); g.ellipse(cx, 352, r, r * 1.2, 0, Math.PI, 0); g.stroke();
    });
    g.globalAlpha = this.music ? 0.35 + beat * 0.2 : 0.12; g.drawImage(this.glows.get('pink')!, cx - 70, 330, 140, 150);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  drawLights(g: CanvasRenderingContext2D, t: number) {
    g.globalCompositeOperation = 'lighter';
    const lamp = this.glows.get('lamp')!;
    for (const l of LAMPS) {
      // Cone of light from the shade, then the pool it makes on the floor.
      const grd = g.createLinearGradient(0, l.y, 0, 640);
      grd.addColorStop(0, 'rgba(255,214,150,0.16)'); grd.addColorStop(1, 'rgba(255,214,150,0)');
      g.fillStyle = grd; g.beginPath(); g.moveTo(l.x - 16, l.y); g.lineTo(l.x + 16, l.y); g.lineTo(l.x + 120, 640); g.lineTo(l.x - 120, 640); g.closePath(); g.fill();
      g.globalAlpha = 0.35; g.drawImage(lamp, l.x - 150, 560, 300, 90);
      g.globalAlpha = 0.6; g.drawImage(lamp, l.x - 40, l.y - 16, 80, 40); g.globalAlpha = 1;
    }
    // Stage spotlight with dust drifting through it.
    const grd = g.createLinearGradient(0, SPOT.y, 0, 470);
    grd.addColorStop(0, 'rgba(190,220,255,0.12)'); grd.addColorStop(1, 'rgba(190,220,255,0.02)');
    g.fillStyle = grd; g.beginPath(); g.moveTo(SPOT.x - 6, SPOT.y + 14); g.lineTo(SPOT.x + 8, SPOT.y + 14); g.lineTo(SPOT.x + 70, 465); g.lineTo(SPOT.x - 90, 465); g.closePath(); g.fill();
    g.globalAlpha = 0.25; g.drawImage(lamp, SPOT.x - 110, 430, 220, 50); g.globalAlpha = 1;
    if (!this.reduced) {
      g.fillStyle = '#e8f0ff';
      for (const m of this.motes) {
        const yy = (m.y + t * 0.012 * m.s) % 1; const top = SPOT.y + 20 + yy * 400; const spread = (top - SPOT.y) / 420;
        const xx = SPOT.x - 6 + (m.x - 0.5) * 150 * spread + Math.sin(t * 0.5 + m.p) * 6;
        g.globalAlpha = 0.35 * Math.sin(yy * Math.PI); g.fillRect(xx, top, 1.3, 1.3);
      }
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'source-over';
  }

  drawSteam(g: CanvasRenderingContext2D) {
    const sp = this.glows.get('steam')!;
    for (const s of this.steam) {
      const k = s.age / s.life; const r = s.r * (1 + k * 2.4);
      g.globalAlpha = 0.22 * Math.sin(k * Math.PI); g.drawImage(sp, s.x - r, s.y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
  }

  drawFan(g: CanvasRenderingContext2D, t: number) {
    const a0 = t * 1.3; g.fillStyle = '#2b1e18';
    for (let i = 0; i < 4; i++) {
      const a = a0 + (i * Math.PI) / 2; const c = Math.cos(a); const s = Math.sin(a);
      const px = -s; const py = c; // blade width direction
      const L = 72; const w = 7;
      const pts = [[c * 8 - px * 3, s * 8 - py * 3], [c * L - px * w, s * L - py * w], [c * L + px * w, s * L + py * w], [c * 8 + px * 3, s * 8 + py * 3]];
      g.beginPath(); pts.forEach(([x, y], j) => { const X = FAN.x + x; const Y = FAN.y + 4 + y * 0.14; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill();
    }
    g.fillStyle = '#3a2a22'; g.beginPath(); g.ellipse(FAN.x, FAN.y + 4, 9, 4, 0, 0, Math.PI * 2); g.fill();
  }
}
