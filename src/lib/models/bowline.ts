// Rope model for "How to tie 6 essential knots": one bowline, drawn flat, seen from above.
// The rope is one line through a few guide points. What makes it a knot (or not) is which strand passes on top where it
// crosses itself, and that is all a wrong turn changes. tests/bowline.test.ts works out the knot from the crossings.
export type P = { x: number; y: number };
/** The three things the working end does. true is the way that makes a bowline. */
export type Turns = [up: boolean, behind: boolean, down: boolean];
export const RIGHT: Turns = [true, true, true];

type G = [x: number, y: number, leg: Leg];
type Leg = 'stand' | 'ring' | 'big' | 'in' | 'out' | 'round' | 'back' | 'tail';

// Before the working end sets off: a wide loop, so there is rope to feed through.
const START: G[] = [
  [338, -60, 'stand'], [338, 20, 'stand'], [340, 90, 'stand'], [345, 160, 'stand'],
  [364, 222, 'ring'], [336, 276, 'ring'], [276, 282, 'ring'], [238, 236, 'ring'], [258, 180, 'ring'], [312, 158, 'ring'],
  [400, 168, 'big'], [520, 225, 'big'], [588, 350, 'big'], [560, 500, 'big'], [430, 574, 'big'], [250, 574, 'big'], [90, 520, 'big'], [60, 420, 'big'], [140, 362, 'big'], [235, 352, 'big'],
];
// The same rope once the end is home: the wide loop has given up its slack.
const DONE: G[] = [
  [338, -60, 'stand'], [338, 20, 'stand'], [340, 90, 'stand'], [345, 160, 'stand'],
  [364, 222, 'ring'], [336, 276, 'ring'], [276, 282, 'ring'], [238, 236, 'ring'], [258, 180, 'ring'], [312, 158, 'ring'],
  [395, 170, 'big'], [462, 235, 'big'], [492, 340, 'big'], [472, 450, 'big'], [400, 516, 'big'], [310, 528, 'big'], [222, 496, 'big'], [184, 430, 'big'], [196, 372, 'big'], [240, 335, 'big'],
];
// The way the working end takes. The same line whichever turns are chosen.
const WAY: G[] = [
  [276, 306, 'in'], [284, 262, 'in'], [284, 215, 'out'], [276, 160, 'out'], [270, 105, 'out'], [292, 62, 'round'], [340, 48, 'round'], [388, 66, 'round'], [402, 115, 'back'], [390, 165, 'back'], [350, 212, 'back'], [326, 250, 'tail'], [322, 300, 'tail'], [328, 372, 'tail'],
];
// Pulled tight: the small loop closes on the two strands inside it.
const TIGHT: G[] = [
  [338, -60, 'stand'], [338, 20, 'stand'], [339, 100, 'stand'], [343, 176, 'stand'],
  [374, 224, 'ring'], [346, 274, 'ring'], [290, 276, 'ring'], [258, 236, 'ring'], [274, 192, 'ring'], [314, 176, 'ring'],
  [382, 190, 'big'], [440, 250, 'big'], [472, 345, 'big'], [456, 450, 'big'], [394, 512, 'big'], [318, 524, 'big'], [242, 496, 'big'], [208, 430, 'big'], [218, 360, 'big'], [250, 310, 'big'],
  [276, 292, 'in'], [292, 248, 'in'], [294, 218, 'out'], [290, 176, 'out'], [288, 142, 'out'], [302, 114, 'round'], [340, 104, 'round'], [376, 116, 'round'], [386, 150, 'back'], [374, 184, 'back'], [340, 208, 'back'], [322, 240, 'tail'], [320, 296, 'tail'], [326, 366, 'tail'],
];
export const POST = { x: 350, y: 452, r: 40 };

const mix = (a: G[], b: G[], k: number): G[] => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * k, p[1] + (b[i][1] - p[1]) * k, p[2]]);
const N = 14; // drawn points between two guide points
export type Pt = P & { leg: Leg; s: number };

function curve(g: G[]): Pt[] {
  const out: Pt[] = []; let s = 0;
  const at = (i: number) => g[Math.max(0, Math.min(g.length - 1, i))];
  for (let i = 0; i < g.length - 1; i++) for (let j = 0; j < N; j++) {
    const t = j / N, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    const f = (n: 0 | 1) => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3);
    const x = f(0), y = f(1), last = out.at(-1); if (last) s += Math.hypot(x - last.x, y - last.y);
    out.push({ x, y, leg: b[2], s });
  }
  return out;
}

/** The rope with the end `go` of the way (0 to 1) along its route, and the knot pulled `tight` (0 to 1). */
export function rope(go: number, tight = 0): Pt[] {
  const loose = [...mix(START, DONE, go), ...WAY];
  const all = curve(tight ? mix(loose, TIGHT, tight) : loose);
  const from = (START.length - 1) * N, end = from + go * (all.length - 1 - from), n = Math.floor(end), part = all.slice(0, n + 1);
  const a = all[n], b = all[n + 1];
  if (b && end > n) { const k = end - n; part.push({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, leg: a.leg, s: a.s + (b.s - a.s) * k }); }
  return part;
}

/** Is the later strand on top where `b` crosses the earlier `a`? */
function laterOnTop(a: Leg, b: Leg, t: Turns): boolean {
  if (b === 'in') return !t[0];          // up from underneath, so under the near rim
  if (b === 'out') return t[0];          // and then over the far one
  if (b === 'round') return !t[1];       // behind the standing rope
  if (b === 'tail') return !t[2];        // down the hole, so under the near rim
  return true;                           // the small loop is made with the end on top, and the way back starts on top
}
export type Cross = P & { over: number; under: number; half: number };
/** Every place the rope crosses itself, as distances along it. */
export function crossings(r: Pt[], t: Turns): Cross[] {
  const out: Cross[] = [];
  for (let j = 2; j < r.length; j++) { const c = r[j - 1], d = r[j];
    for (let i = 1; i < j - 1; i++) { const a = r[i - 1], b = r[i];
      if (Math.max(a.x, b.x) < Math.min(c.x, d.x) || Math.min(a.x, b.x) > Math.max(c.x, d.x) || Math.max(a.y, b.y) < Math.min(c.y, d.y) || Math.min(a.y, b.y) > Math.max(c.y, d.y)) continue;
      const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x); if (!den) continue;
      const u = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den, v = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / den;
      if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
      const first = a.s + (b.s - a.s) * u, later = c.s + (d.s - c.s) * v, top = laterOnTop(a.leg, c.leg, t);
      // The shallower the angle, the longer the stretch that lies on top.
      const w = Math.hypot(b.x - a.x, b.y - a.y) * Math.hypot(d.x - c.x, d.y - c.y), sin = Math.abs(den) / w, cos = Math.abs((b.x - a.x) * (d.x - c.x) + (b.y - a.y) * (d.y - c.y)) / w;
      out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, over: top ? later : first, under: top ? first : later, half: Math.min(36, 12 * (1 + cos) / sin + 3) });
    } }
  return out;
}

/** Where the end has finished each of its three moves. */
export const STOPS = [5 / WAY.length, 9 / WAY.length, 1];

const n1 = (n: number) => String(Math.round(n * 10) / 10);
const trace = (ps: P[]) => ps.map((p, i) => `${i ? 'L' : 'M'}${n1(p.x)} ${n1(p.y)}`).join('');
const TWIST = 15;
/** The rope between two distances along it, with its ends worked out exactly. */
function cut(r: Pt[], from: number, to: number): P[] {
  const at = (s: number): P => { let i = 1; while (i < r.length - 1 && r[i].s < s) i++; const a = r[i - 1], b = r[i], k = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s || 1))); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; };
  return [at(from), ...r.filter((p) => p.s > from && p.s < to), at(to)];
}
/** The slanted marks of a laid rope. `slip` moves them along as the rope is pulled through. */
function twist(r: Pt[], from: number, to: number, slip: number): string {
  let d = '', i = 1;
  for (let s = Math.ceil((from + slip) / TWIST) * TWIST - slip; s < to; s += TWIST) {
    if (s <= 0) continue; while (i < r.length - 1 && r[i].s < s) i++;
    const a = r[i - 1], b = r[i], w = b.s - a.s || 1, k = (s - a.s) / w, tx = (b.x - a.x) / w, ty = (b.y - a.y) / w, x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
    d += `M${n1(x - ty * 8 - tx * 5)} ${n1(y + tx * 8 - ty * 5)}L${n1(x + ty * 8 + tx * 5)} ${n1(y - tx * 8 + ty * 5)}`;
  }
  return d;
}
/** Everything the picture needs: the whole rope, then each strand that lies on top, drawn again over it. */
export function picture(go: number, tight: number, turns: Turns) {
  const r = rope(go, tight), end = r.at(-1)!.s, slip = tight ? rope(go).at(-1)!.s - end : 0;
  return {
    line: trace(r), twist: twist(r, 0, end - 26, slip), tip: trace(cut(r, end - 26, end)), at: { x: r.at(-1)!.x, y: r.at(-1)!.y },
    over: crossings(r, turns).map((c) => { const a = Math.max(0, c.over - c.half), b = Math.min(end, c.over + c.half); return { line: trace(cut(r, a, b)), fill: trace(cut(r, Math.max(0, a - 1), Math.min(end, b + 1))), twist: twist(r, a, Math.min(b, end - 26), slip), tip: b > end - 26 ? trace(cut(r, Math.max(a, end - 26), b)) : '' }; }),
  };
}
export const MOST = 7; // crossings in the finished knot
/** The route to the end of the next move, split into what passes under the rope and what passes over it. */
export function ahead(go: number): { under: string; over: string } {
  const to = STOPS.find((s) => s > go + .005); if (!to) return { under: '', over: '' };
  const full = rope(to), here = rope(go).length, way = full.slice(Math.min(here, full.length - 2)); if (way.length < 3) return { under: '', over: '' };
  const low = (l: Leg) => l === 'in' || l === 'round' || l === 'tail'; const d = { under: '', over: '' };
  way.forEach((p, i) => { const k = low(p.leg) ? 'under' : 'over', prev = way[i - 1]; if (!prev || low(prev.leg) !== low(p.leg)) d[k] += `M${n1((prev ?? p).x)} ${n1((prev ?? p).y)}`; d[k] += `L${n1(p.x)} ${n1(p.y)}`; });
  const b = way.at(-1)!, a = way.at(-3)!, l = Math.hypot(b.x - a.x, b.y - a.y), x = (b.x - a.x) / l * 13, y = (b.y - a.y) / l * 13;
  d[low(b.leg) ? 'under' : 'over'] += `M${n1(b.x - x - y)} ${n1(b.y - y + x)}L${n1(b.x)} ${n1(b.y)}L${n1(b.x - x + y)} ${n1(b.y - y - x)}`;
  return d;
}
/** Follow a finger: the nearest place on the route, looking only a little way ahead and behind, so the end cannot jump strands. */
export function follow(go: number, p: P): number {
  let best = go, far = Infinity;
  for (let g = Math.max(0, go - .12); g <= Math.min(1, go + .12) + 1e-9; g += .005) { const e = rope(Math.min(1, g)).at(-1)!, d = Math.hypot(e.x - p.x, e.y - p.y); if (d < far) { far = d; best = Math.min(1, g); } }
  return best;
}
