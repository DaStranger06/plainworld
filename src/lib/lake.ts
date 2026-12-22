// The sums behind the Lakeside room (/calm/), kept apart from the drawing so they can be tested.
// Units are the scene's own 960 x 540; the waterline is y 290 and nearer things are lower and bigger.
export type Pt = { x: number; y: number };
export const WATERLINE = 290;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** How big something floating at height y looks. */
export const depth = (y: number) => clamp((y - 250) / 210, 0.2, 1.3);

/** The mountain skyline of art/lake.js (same seeds), so the sun can go down behind it. */
export function skyline(): Pt[] {
  const lines = ([[168, 120, 60, 11], [204, 90, 48, 23], [238, 60, 40, 37], [266, 30, 30, 51]] as const).map(([base, amp, step, seed]) => {
    const pts: Pt[] = []; let y: number = base; let s: number = seed;
    for (let x = -20; x <= 1100; x += step) { s = (s * 16807) % 2147483647; y += (s / 2147483647 - 0.5) * amp; y += (base - y) * 0.25; pts.push({ x, y }); }
    const out: Pt[] = [];
    pts.forEach((a, i) => { out.push(a); const b = pts[i + 1]; if (b) out.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 4 }); });
    return out;
  });
  const at = (l: Pt[], x: number) => { const i = Math.max(1, l.findIndex((p) => p.x >= x)); const a = l[i - 1], b = l[i]; return a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y); };
  return Array.from({ length: 121 }, (_, i) => ({ x: i * 8, y: Math.min(...lines.map((l) => at(l, i * 8))) }));
}

/** The light for a sun (or moon) h units above the skyline (negative = behind it): how much night, how much sunset. */
export function lightFor(h: number, moon: boolean) {
  const low = 1 - smooth(4, 60, h), under = smooth(-14, 90, -h);
  return moon ? { night: 1 - 0.55 * under, warm: 0.4 * under } : { night: 0.55 * under, warm: 0.8 * low };
}

/** Where a thrown stone touches the water. A quick, flat throw skips; a slow one drops straight in. */
export function throwStone(from: Pt, v: Pt, rand: () => number = Math.random): (Pt & { t: number; s: number })[] {
  const speed = Math.hypot(v.x, v.y); // drawing units per millisecond
  const up = Math.min(-0.05, v.y);
  const reach = clamp(speed * 95, 30, 210);
  const len = Math.hypot(v.x, up) || 1; const ux = v.x / len, uy = up / len;
  // Water starts beyond the jetty; a throw always lands on it.
  let p = { x: clamp(from.x + ux * reach * 1.1, 20, 940), y: clamp(from.y + uy * reach, WATERLINE + 22, 500) };
  const n = speed < 0.35 ? 1 : clamp(Math.round(1 + speed * 2.6 + rand() * 1.6), 2, 9);
  let step = clamp(speed * 42, 26, 120); let t = 380; const out = [{ ...p, t, s: depth(p.y) }];
  for (let i = 1; i < n; i++) {
    const s = depth(p.y);
    p = { x: p.x + ux * step * Math.max(0.5, s), y: Math.max(WATERLINE + 8, p.y + uy * step * 0.5 * s) };
    if (p.x < 6 || p.x > 954) break;
    t += Math.max(110, 300 * Math.pow(0.84, i)); step *= 0.8;
    out.push({ ...p, t, s: depth(p.y) });
  }
  return out;
}

/** One step of the moored boat: it glides, slows in the water, and a tight rope brings it home. */
export type Boat = Pt & { vx: number; vy: number };
export const POST: Pt = { x: 570, y: 482 };
export const ROPE = 300;
export function boatStep(b: Boat, dt: number, held: Pt | null, home: Pt): Boat {
  let { x, y, vx, vy } = b; const k = Math.min(dt, 40) / 1000;
  if (held) { const px = x, py = y; const f = 1 - Math.exp(-k * 7); x += (held.x - x) * f; y += (held.y - y) * f; if (k) { vx = (x - px) / k; vy = (y - py) / k; } }
  else {
    vx += (home.x - x) * 0.22 * k; vy += (home.y - y) * 0.22 * k;
    const drag = Math.exp(-k * 0.75); vx *= drag; vy *= drag; x += vx * k; y += vy * k;
  }
  const d = Math.hypot(x - POST.x, y - POST.y); if (d > ROPE) { x = POST.x + ((x - POST.x) / d) * ROPE; y = POST.y + ((y - POST.y) / d) * ROPE; }
  // Stay on the water, clear of the jetty and the reeds.
  const ny = clamp(y, WATERLINE + 40, 486); const nx = clamp(x, 652 - (486 - ny) * 0.12, 850);
  if (nx !== x) vx = 0; if (ny !== y) vy = 0;
  return { x: nx, y: ny, vx, vy };
}
/** The rope from post to bow: slack when the boat is near, straight when it is far. */
export function ropePath(bow: Pt) {
  const d = Math.hypot(bow.x - POST.x, bow.y - POST.y); const sag = Math.sqrt(Math.max(0, 1 - (d / ROPE) ** 2)) * 26;
  return `M${POST.x} ${POST.y}Q${((POST.x + bow.x) / 2).toFixed(1)} ${((POST.y + bow.y) / 2 + sag).toFixed(1)} ${bow.x.toFixed(1)} ${bow.y.toFixed(1)}`;
}
