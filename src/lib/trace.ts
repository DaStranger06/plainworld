// Tracing practice: the guide shapes and the score (average distance of your trace from the guide).
// Shapes are polylines in a 600 x 360 drawing box, dense enough that "nearest point" is close to
// "nearest point on the curve".

export type Pt = [number, number];
export const W = 600, H = 360;
export const SHAPES = ['line', 'circle', 'wave', 'spiral'] as const;
export type Shape = (typeof SHAPES)[number];
export const SHAPE_NAMES: Record<Shape, string> = { line: 'Line', circle: 'Circle', wave: 'Wave', spiral: 'Spiral' };

export function path(shape: Shape, n = 600): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (shape === 'line') out.push([60 + t * 480, 180]);
    else if (shape === 'circle') out.push([300 + 130 * Math.cos(t * 2 * Math.PI), 180 + 130 * Math.sin(t * 2 * Math.PI)]);
    else if (shape === 'wave') out.push([50 + t * 500, 180 + 70 * Math.sin(t * 4 * Math.PI)]);
    else { const a = t * 6 * Math.PI; const r = 12 + t * 140; out.push([300 + r * Math.cos(a), 180 + r * Math.sin(a)]); }
  }
  return out;
}

/** Average distance (drawing units) from each traced point to the nearest point of the guide. */
export function score(trace: Pt[], guide: Pt[]): number {
  if (!trace.length) return Infinity;
  let sum = 0;
  for (const [x, y] of trace) {
    let best = Infinity;
    for (const [gx, gy] of guide) { const d = (x - gx) ** 2 + (y - gy) ** 2; if (d < best) best = d; }
    sum += Math.sqrt(best);
  }
  return sum / trace.length;
}

/** Share of the guide your trace came near (within `near` units), so a tiny scribble on the line can't score well. */
export function coverage(trace: Pt[], guide: Pt[], near = 18): number {
  if (!trace.length) return 0;
  let hit = 0;
  for (const [gx, gy] of guide) if (trace.some(([x, y]) => (x - gx) ** 2 + (y - gy) ** 2 <= near * near)) hit++;
  return hit / guide.length;
}
