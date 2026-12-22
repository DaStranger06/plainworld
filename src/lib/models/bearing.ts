// Map and compass model (How to read a map and use a compass): the land, the bearings and where you end up.
// Distances are metres; x runs east and y runs south, so the map is drawn north up.
export type Pt = { x: number; y: number };
export const MAP = { w: 4000, h: 2880, unit: 4 }; // 4 m to one drawing unit: 1000 x 720
export const YOU: Pt = { x: 2000, y: 1700 };
export const PLACES = {
  hut: { name: 'the hut', label: 'Hut', x: 860, y: 1140 },
  pillar: { name: 'the hilltop pillar', label: 'Pillar', x: 2930, y: 760 },
  chapel: { name: 'the chapel', label: 'Chapel', x: 2560, y: 2540 },
} as const;
export type PlaceId = keyof typeof PLACES;

export const norm = (d: number) => ((d % 360) + 360) % 360;
/** Shortest turn from b to a, -180 to 180. Positive is clockwise. */
export const turn = (a: number, b: number) => { const d = norm(a - b); return d > 180 ? d - 360 : d; };
export const bearing = (a: Pt, b: Pt) => norm(Math.atan2(b.x - a.x, a.y - b.y) * 180 / Math.PI);
export const distance = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
export const walk = (a: Pt, heading: number, d: number): Pt => { const r = heading * Math.PI / 180; return { x: a.x + Math.sin(r) * d, y: a.y - Math.cos(r) * d }; };

export type Tries = { edge: number; dial: number; heading: number };
/** Where a walk ends, and which of the three steps put it off course the most. */
export function outcome(place: PlaceId, t: Tries) {
  const to = PLACES[place]; const d = distance(YOU, to); const end = walk(YOU, t.heading, d);
  const off = turn(t.heading, bearing(YOU, to));
  const errs = { edge: turn(t.edge, bearing(YOU, to)), dial: turn(t.dial, t.edge), heading: turn(t.heading, t.dial) };
  const worst = (Object.keys(errs) as (keyof typeof errs)[]).reduce((a, b) => (Math.abs(errs[b]) > Math.abs(errs[a]) ? b : a));
  return { end, off, miss: distance(end, to), distance: d, errs, worst };
}

// The hills: a sum of smooth bumps, so the contour lines and the skyline come from the same ground.
const HILLS: [number, number, number, number, number][] = [
  [2930, 760, 210, 520, 430], [3420, 1250, 90, 420, 380], [700, 620, 150, 620, 420], [1100, 2350, 120, 560, 420],
  [3300, 2450, 130, 520, 460], [1900, 250, 60, 420, 260], [-500, 1500, 190, 700, 900], [4700, 1700, 200, 700, 900],
  [2000, 3900, 180, 1200, 700], [2000, -1100, 210, 1300, 700],
];
export const height = (x: number, y: number) => 120 + HILLS.reduce((s, [hx, hy, a, sx, sy]) => s + a * Math.exp(-(((x - hx) / sx) ** 2) - ((y - hy) / sy) ** 2), 0);

/** One contour level as an SVG path in drawing units (marching squares, segments joined into lines). */
export function contour(level: number, step = 40): string {
  const nx = MAP.w / step, ny = MAP.h / step; const key = (p: Pt) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  const segs: [Pt, Pt][] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => ({ x: a * step, y: b * step }));
    const v = c.map((p) => height(p.x, p.y) - level); const cut: Pt[] = [];
    for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if (v[e] > 0 !== v[f] > 0) { const k = v[e] / (v[e] - v[f]); cut.push({ x: c[e].x + (c[f].x - c[e].x) * k, y: c[e].y + (c[f].y - c[e].y) * k }); } }
    for (let q = 0; q + 1 < cut.length; q += 2) segs.push([cut[q], cut[q + 1]]);
  }
  const at = new Map<string, number[]>();
  segs.forEach((s, i) => s.forEach((p) => at.set(key(p), [...(at.get(key(p)) ?? []), i])));
  const used = new Set<number>(); let d = '';
  const grow = (from: Pt) => { const out: Pt[] = []; let p = from; for (;;) { const i = (at.get(key(p)) ?? []).find((n) => !used.has(n)); if (i === undefined) return out; used.add(i); const [a, b] = segs[i]; p = key(a) === key(p) ? b : a; out.push(p); } };
  segs.forEach((s, i) => {
    if (used.has(i)) return; used.add(i);
    const line = [...grow(s[0]).reverse(), s[0], s[1], ...grow(s[1])];
    d += 'M' + line.map((p) => `${(p.x / MAP.unit).toFixed(1)} ${(p.y / MAP.unit).toFixed(1)}`).join('L');
  });
  return d;
}

/** The skyline seen from where you stand, all the way round, for land between two distances. y is up from eye level, in degrees. */
export function skyline(near: number, far: number, step = 2): { b: number; up: number }[] {
  const eye = height(YOU.x, YOU.y) + 1.7; const out = [];
  for (let b = 0; b <= 360; b += step) {
    let up = -90;
    for (let d = near; d <= far; d += 40) { const p = walk(YOU, b, d); up = Math.max(up, Math.atan2(height(p.x, p.y) - eye, d) * 180 / Math.PI); }
    out.push({ b, up });
  }
  return out;
}
