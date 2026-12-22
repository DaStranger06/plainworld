// Tangent-plane projection around a figure's own centre (works across RA 0h and near the pole).
// East is to the left, as on a sky chart. Units are arbitrary: the caller scales to fit.
export function raw(stars: { ra: number; dec: number }[]): { x: number; y: number }[] {
  const rad = Math.PI / 180;
  const v = stars.map((s) => { const a = s.ra * 15 * rad, d = s.dec * rad; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; });
  const m = [0, 1, 2].map((k) => v.reduce((t, p) => t + p[k], 0));
  const a0 = Math.atan2(m[1], m[0]), d0 = Math.atan2(m[2], Math.hypot(m[0], m[1]));
  return stars.map((s) => {
    const a = s.ra * 15 * rad, d = s.dec * rad, cc = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(a - a0);
    return { x: -(Math.cos(d) * Math.sin(a - a0)) / cc, y: -(Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(a - a0)) / cc };
  });
}
/** Fit projected points inside a w x h box with a margin. */
export function fit(pts: { x: number; y: number }[], w: number, h: number, mx: number, my: number) {
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const bw = Math.max(...xs) - Math.min(...xs) || 1, bh = Math.max(...ys) - Math.min(...ys) || 1;
  const k = Math.min((w - 2 * mx) / bw, (h - 2 * my) / bh);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  return pts.map((p) => ({ x: w / 2 + (p.x - cx) * k, y: h / 2 + (p.y - cy) * k }));
}
