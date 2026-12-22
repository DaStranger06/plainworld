// The scene in front of the camera: three painted layers, and the photo made from them.
// Each photo is an average of many exposures through different parts of the lens at different instants,
// which is how a real lens and shutter blur things.
import { W, H, ISOS, PX_PER_M, blurRadius, travel, stops, type Dials, type Light } from './camera';

const layer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')!] as const; };
const seeded = (n: number) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const GROUND = 500;

const TONES = {
  day: { sky: ['#b9c4cc', '#e9e2d3'], hill: '#a3a9ab', homes: ['#b9775a', '#cfa36e', '#a8624c', '#d8bd92', '#8f6a5c', '#c58a63'], roof: '#6d5850', pane: '#5d6268', lit: '#f3dfae', litShare: 0.12, tree: '#b08a4e', water: ['#a9b2b5', '#8e999e'], path: '#c9b79b', edge: '#93836d', reed: '#7d6a45', lamp: '#ece4d2' },
  dusk: { sky: ['#4d5670', '#d9966f'], hill: '#5b5c70', homes: ['#6a4741', '#76584a', '#5d3d3c', '#7e6554', '#54424a', '#6f4d44'], roof: '#3a3238', pane: '#393a47', lit: '#ffd98a', litShare: 0.62, tree: '#5c4a40', water: ['#8d6f6a', '#4d4c5e'], path: '#7d6b62', edge: '#4d423f', reed: '#352e2d', lamp: '#fff0c4' },
};

function paintFar(light: Light) {
  const [c, x] = layer(), T = TONES[light], r = seeded(7);
  let g = x.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, T.sky[0]); g.addColorStop(1, T.sky[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = T.hill; x.beginPath(); x.moveTo(0, 250); x.bezierCurveTo(180, 170, 300, 240, 470, 205); x.bezierCurveTo(640, 165, 760, 230, W, 190); x.lineTo(W, 360); x.lineTo(0, 360); x.fill();
  // a terrace of houses across the water
  for (let px = -20, i = 0; px < W; i++) {
    const w = 74 + r() * 46, h = 120 + r() * 70, y = 372 - h; x.fillStyle = T.homes[i % T.homes.length]; x.fillRect(px, y, w + 1, h);
    x.fillStyle = T.roof; x.beginPath(); if (i % 3) { x.moveTo(px - 3, y); x.lineTo(px + w / 2, y - 34 - r() * 14); x.lineTo(px + w + 3, y); } else x.rect(px - 2, y - 9, w + 4, 11); x.fill();
    const cols = w > 98 ? 3 : 2, gap = w / cols;
    for (let row = 0; row < Math.floor(h / 42); row++) for (let k = 0; k < cols; k++) { x.fillStyle = r() < T.litShare ? T.lit : T.pane; x.fillRect(px + gap * (k + 0.5) - 8, y + 14 + row * 40, 16, 23); }
    px += w;
  }
  for (const [tx, s] of [[120, 1], [372, 0.8], [655, 1.1], [838, 0.85]]) { x.fillStyle = T.roof; x.fillRect(tx - 3, 320, 6, 60); x.fillStyle = T.tree; for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(tx + (r() - 0.5) * 60 * s, 300 + (r() - 0.5) * 60 * s, (16 + r() * 14) * s, 0, 7); x.fill(); } }
  g = x.createLinearGradient(0, 372, 0, GROUND); g.addColorStop(0, T.water[0]); g.addColorStop(1, T.water[1]); x.fillStyle = g; x.fillRect(0, 372, W, H);
  for (let k = 0; k < 46; k++) { x.fillStyle = r() < 0.45 ? T.lit : T.homes[k % 6]; x.globalAlpha = 0.28; x.fillRect(r() * W, 380 + r() * 100, 20 + r() * 60, 3); } x.globalAlpha = 1;
  // a string of lamps along the far bank
  for (let k = 0; k < 11; k++) { const lx = 30 + k * 86; x.fillStyle = T.roof; x.fillRect(lx - 1.5, 338, 3, 36); x.fillStyle = T.lamp; x.beginPath(); x.arc(lx, 336, light === 'dusk' ? 6.5 : 4, 0, 7); x.fill(); }
  return c;
}
function paintPath(light: Light) {
  const [c, x] = layer(), T = TONES[light], r = seeded(3);
  x.fillStyle = T.edge; x.fillRect(0, GROUND - 26, W, 16); x.fillStyle = T.path; x.fillRect(0, GROUND - 12, W, H);
  x.fillStyle = T.edge; x.globalAlpha = 0.5; for (let k = 0; k < 90; k++) x.fillRect(r() * W, GROUND - 4 + r() * 100, 5 + r() * 16, 2); x.globalAlpha = 1;
  return c;
}
/** Reeds close to the camera, white on black: a coverage map, coloured after it is blurred. */
function paintNear() {
  const [c, x] = layer(), r = seeded(11); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.strokeStyle = x.fillStyle = '#fff'; x.lineCap = 'round';
  for (let k = 0; k < 44; k++) { const left = k % 2, bx = left ? r() * 190 : W - r() * 150, h = 90 + r() * 190, lean = (r() - 0.5) * 70; x.lineWidth = 3 + r() * 3; x.beginPath(); x.moveTo(bx, H + 20); x.quadraticCurveTo(bx, H - h * 0.6, bx + lean, H - h); x.stroke(); if (k % 3 === 0) { x.save(); x.translate(bx + lean, H - h); x.rotate(lean / 160); x.beginPath(); x.ellipse(0, 0, 6, 21, 0, 0, 7); x.fill(); x.restore(); } }
  return c;
}

/** The rider, drawn around the point where the back wheel meets the path's middle. `d` is metres ridden. */
function rider(x: CanvasRenderingContext2D, light: Light, at: number, d: number) {
  const M = PX_PER_M, dark = light === 'dusk'; const R = 0.34 * M, back = { x: -0.52 * M, y: -R }, front = { x: 0.52 * M, y: -R }; const spin = d / 0.34;
  const ink = dark ? '#211d22' : '#2b2624', frame = dark ? '#a98a4c' : '#d8b25c', coat = dark ? '#943f2c' : '#c4502f', legs = dark ? '#2f3346' : '#3d4660', skin = dark ? '#8a5c45' : '#b77a58', hair = dark ? '#1b1719' : '#2a2020';
  x.save(); x.translate(at, GROUND + 34); x.lineCap = x.lineJoin = 'round';
  const line = (w: number, col: string, ...p: number[]) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
  x.fillStyle = dark ? 'rgba(20,16,20,.35)' : 'rgba(60,48,36,.28)'; x.beginPath(); x.ellipse(0, 4, 0.95 * M, 8, 0, 0, 7); x.fill();
  const hub = { x: -0.06 * M, y: -0.29 * M }, seat = { x: -0.2 * M, y: -0.88 * M }, bars = { x: 0.36 * M, y: -0.98 * M }, hip = { x: seat.x + 2, y: seat.y - 12 };
  // knee found from the two leg lengths, so the feet stay on the pedals
  const foot = (a: number) => ({ x: hub.x + Math.cos(a) * 0.17 * M, y: hub.y + Math.sin(a) * 0.17 * M });
  const leg = (f: { x: number; y: number }, col: string) => { const A = 0.42 * M, dx = f.x - hip.x, dy = f.y - hip.y, L = Math.min(Math.hypot(dx, dy), 2 * A - 1), h = Math.sqrt(A * A - L * L / 4), u = Math.hypot(dx, dy); const kx = hip.x + dx / 2 + dy / u * h, ky = hip.y + dy / 2 - dx / u * h; line(25, col, hip.x, hip.y, kx, ky); line(18, col, kx, ky, f.x, f.y); line(13, ink, f.x - 6, f.y + 3, f.x + 17, f.y + 4); };
  const crank = spin / 2.6; leg(foot(crank + Math.PI), dark ? '#262a3a' : '#323a51');
  for (const w of [back, front]) { x.strokeStyle = ink; x.lineWidth = 7; x.beginPath(); x.arc(w.x, w.y, R - 3, 0, 7); x.stroke(); for (let k = 0; k < 9; k++) { const a = spin + k * Math.PI / 4.5; line(1.6, dark ? '#8d8580' : '#6f675f', w.x, w.y, w.x + Math.cos(a) * (R - 7), w.y + Math.sin(a) * (R - 7)); } }
  const head = { x: bars.x - 0.07 * M, y: bars.y + 0.2 * M };
  line(7, frame, back.x, back.y, hub.x, hub.y, head.x, head.y, seat.x + 9, seat.y + 0.2 * M, back.x, back.y); line(7, frame, hub.x, hub.y, seat.x, seat.y); line(7, frame, front.x, front.y, bars.x - 0.09 * M, bars.y + 4); line(6, ink, bars.x - 0.09 * M, bars.y + 4, bars.x + 8, bars.y - 2); line(12, ink, seat.x - 16, seat.y, seat.x + 17, seat.y);
  x.fillStyle = dark ? '#6b5138' : '#a67c4d'; x.fillRect(bars.x + 6, bars.y + 14, 50, 36); // basket
  const p = foot(crank); line(5, ink, hub.x, hub.y, p.x, p.y); leg(p, legs);
  const neck = { x: 0.1 * M, y: -1.43 * M };
  line(46, coat, hip.x + 3, hip.y - 12, neck.x - 5, neck.y + 24); line(15, coat, neck.x + 2, neck.y + 28, 0.17 * M, -1.1 * M, bars.x - 8, bars.y - 8); x.fillStyle = skin; x.beginPath(); x.arc(bars.x - 3, bars.y - 7, 8, 0, 7); x.fill();
  line(14, skin, neck.x + 2, neck.y + 8, neck.x + 8, neck.y - 8); x.fillStyle = skin; x.beginPath(); x.ellipse(neck.x + 15, neck.y - 27, 20, 24, 0.1, 0, 7); x.fill();
  x.fillStyle = hair; x.beginPath(); x.ellipse(neck.x + 7, neck.y - 36, 24, 21, -0.25, 0, 7); x.fill(); x.beginPath(); x.arc(neck.x - 19, neck.y - 36, 10, 0, 7); x.fill();
  line(13, dark ? '#c9a77a' : '#f0dfbd', neck.x - 7, neck.y + 9, neck.x + 17, neck.y + 7); line(11, dark ? '#c9a77a' : '#f0dfbd', neck.x - 6, neck.y + 10, neck.x - 40, neck.y + 4, neck.x - 66, neck.y + 12); // scarf
  x.restore();
}

const toLin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), toS = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** Average many drawings into one picture. Batches of eight, because one long running average loses faint streaks to rounding. */
function averager() {
  const [one, a] = layer(), [batch, b] = layer();
  return (into: CanvasRenderingContext2D, count: number, draw: (x: CanvasRenderingContext2D, share: number) => void, [x, y, w, h]: number[] = [0, 0, W, H]) => {
    const B = Math.min(8, count), N = Math.ceil(count / B);
    for (let n = 0; n < N; n++) {
      for (let k = 0; k < B; k++) { draw(a, (k * N + n + 0.5) / (B * N)); b.globalAlpha = 1 / (k + 1); b.drawImage(one, x, y, w, h, x, y, w, h); }
      into.globalAlpha = 1 / (n + 1); into.drawImage(batch, x, y, w, h, x, y, w, h);
    }
    into.globalAlpha = 1;
  };
}
// Points spread evenly over the round opening of the lens.
const lens = (share: number, n: number) => { const q = Math.floor(share * n), rad = Math.sqrt((q + 0.5) / n), an = q * 2.39996; return [Math.cos(an) * rad, Math.sin(an) * rad]; };

export function makeCamera(cv: HTMLCanvasElement) {
  cv.width = W; cv.height = H; const out = cv.getContext('2d', { willReadFrequently: true })!; const average = averager();
  const painted = new Map<string, HTMLCanvasElement>(); const keep = (key: string, make: () => HTMLCanvasElement) => { let c = painted.get(key); if (!c) painted.set(key, (c = make())); return c; };
  const grain = new Float32Array(65536); const r = seeded(99); for (let i = 0; i < grain.length; i++) grain[i] = (r() + r() + r() + r() - 2) * 1.7;

  // Only the aperture and the light change these two, so each is made once.
  const behind = (d: Dials, light: Light, rough: boolean) => painted.get(`far${d.a}${light}`) ?? keep(`far${d.a}${light}${rough ? 'r' : ''}`, () => {
    const [c, x] = layer(), far = keep(`far${light}`, () => paintFar(light)), R = blurRadius(d.a, 'far'), n = rough ? 8 : R > 1.5 ? 48 : 8, over = 14;
    average(x, n, (a, k) => { const [u, v] = lens(k, n); a.drawImage(far, u * R - over, v * R - over, W + over * 2, H + over * 2); });
    x.drawImage(paintPath(light), 0, 0); return c;
  });
  const front = (d: Dials, light: Light, rough: boolean) => painted.get(`near${d.a}${light}`) ?? keep(`near${d.a}${light}${rough ? 'r' : ''}`, () => {
    const [c, x] = layer(), near = keep('near', paintNear), R = blurRadius(d.a, 'near'), n = rough ? 8 : R > 1.5 ? 48 : 8;
    average(x, n, (a, k) => { const [u, v] = lens(k, n); a.fillStyle = '#000'; a.fillRect(0, 0, W, H); a.drawImage(near, -u * R, -v * R); });
    const img = x.getImageData(0, 0, W, H), p = img.data, col = [1, 3, 5].map((i) => parseInt(TONES[light].reed.slice(i, i + 2), 16));
    for (let i = 0; i < p.length; i += 4) { p[i + 3] = p[i]; p[i] = col[0]; p[i + 1] = col[1]; p[i + 2] = col[2]; }
    x.putImageData(img, 0, 0); return c;
  });

  /** `rough` is a quick version to show while a slider is still moving. */
  return (d: Dials, light: Light, rough = false) => {
    const far = behind(d, light, rough), run = travel(d.t), mid = W / 2 + 10;
    out.globalAlpha = 1; out.drawImage(far, 0, 0);
    // The rider at many instants while the shutter is open.
    const x0 = Math.max(0, Math.floor(mid - 300 - run / 2)), box = [x0, 60, Math.min(W, Math.ceil(mid + 300 + run / 2)) - x0, H - 60];
    average(out, Math.min(rough ? 12 : 64, Math.ceil(run / 2.6)), (a, k) => { a.drawImage(far, box[0], box[1], box[2], box[3], box[0], box[1], box[2], box[3]); const t = (k - 0.5) * run; rider(a, light, mid + t, 2.35 + t / PX_PER_M); }, box);
    out.drawImage(front(d, light, rough), 0, 0);
    const img = out.getImageData(0, 0, W, H), px = img.data, gain = 2 ** stops(d, light); const map = new Float32Array(256); for (let i = 0; i < 256; i++) map[i] = 255 * toS(Math.min(1, toLin(i / 255) * gain));
    const noise = 1.8 * Math.sqrt(ISOS[d.i] / 100); let g = 0;
    for (let i = 0; i < px.length; i += 4) { if (i % (W * 4) === 0) g = (i * 7919) & 65535; const e = grain[g++ & 65535] * noise; px[i] = map[px[i]] + e + grain[(g * 3) & 65535] * noise * 0.5; px[i + 1] = map[px[i + 1]] + e; px[i + 2] = map[px[i + 2]] + e + grain[(g * 5) & 65535] * noise * 0.6; }
    out.putImageData(img, 0, 0);
  };
}
