// The camera in the photography guide. Exposure counts in stops; blur follows real optics.
// Imagined set-up: a full-frame camera with a 135 mm lens, focused on a cyclist 12 m away riding at 5 m/s.
export const APERTURES = [16, 11, 8, 5.6, 4, 2.8, 2]; // every slider runs darker to brighter, one stop a step
export const SHUTTERS = [2000, 1000, 500, 250, 125, 60, 30, 15, 8, 4]; // 1 over this many seconds
export const ISOS = [100, 200, 400, 800, 1600, 3200, 6400, 12800];
export type Light = 'day' | 'dusk';
export type Goal = 'freeze' | 'soft' | 'speed';
export type Dials = { a: number; t: number; i: number }; // positions in the lists above

export const W = 900, H = 600;
const FOCAL = 135, SENSOR = 36, FOCUS = 12000, FAR = 120000, NEAR = 6000; // mm
export const PX_PER_M = W / (SENSOR / FOCAL * FOCUS / 1000);

/** Stops above or below a well-lit photo. f/11, 1/60 and ISO 100 is right for this overcast day; dusk is 5 stops darker. */
export const stops = (d: Dials, light: Light) => (d.a - 1) + (d.t - 5) + d.i - (light === 'dusk' ? 5 : 0);
/** Radius in pixels of the soft disc that a far or near point turns into. */
export const blurRadius = (a: number, where: 'far' | 'near') => {
  const x = where === 'far' ? 1 / FOCUS - 1 / FAR : 1 / NEAR - 1 / FOCUS;
  return FOCAL ** 2 / APERTURES[a] * x / SENSOR * W / 2;
};
/** How far the cyclist crosses the picture while the shutter is open, in pixels. */
export const travel = (t: number) => 5 * PX_PER_M / SHUTTERS[t];
export const met = (g: Goal, d: Dials) => (g === 'freeze' ? travel(d.t) < 3.5 : g === 'soft' ? APERTURES[d.a] <= 2.8 && travel(d.t) < 6 : travel(d.t) > 40);
export const well = (d: Dials, light: Light) => Math.abs(stops(d, light)) <= 1;

/** Bring the brightness back to right without undoing what the goal needs: ISO down first, then the free dials, then ISO up. */
export function balance(d: Dials, light: Light, g: Goal): Dials {
  const n = { ...d }; if (well(d, light)) return n; const free = (g === 'soft' ? ['t', 'a'] : ['a', 't']) as ('a' | 't')[]; const top = { a: APERTURES.length - 1, t: SHUTTERS.length - 1, i: ISOS.length - 1 };
  const shift = (k: keyof Dials, keep: boolean) => { for (;;) { const s = stops(n, light); if (!s) return; const v = n[k] - Math.sign(s); if (v < 0 || v > top[k]) return; if (keep && met(g, n) && !met(g, { ...n, [k]: v })) return; if (keep && k === 't' && v > n.t && g !== 'speed' && travel(v) >= (g === 'freeze' ? 3.5 : 6)) return; n[k] = v; } };
  if (stops(n, light) > 0) shift('i', true);
  shift(free[0], true); shift('i', true); shift(free[1], true);
  if (!well(n, light)) { shift(free[0], false); shift(free[1], false); }
  return n;
}
