// The sums behind the Sleep room's quiet things: stars to join, sheer curtains, a wind-up music box.
export type Pt = { x: number; y: number };

// Stars in the arched window, clear of the moon, the hills and the glazing bars.
export const STARS: Pt[] = [[580, 118], [592, 86], [612, 104], [634, 68], [628, 128], [604, 146], [578, 178], [612, 186], [638, 172], [664, 70], [668, 118], [664, 148], [690, 142], [722, 138], [728, 176], [700, 178], [672, 184]].map(([x, y]) => ({ x, y }));
/** The star under a finger, or -1. */
export const starAt = (p: Pt, reach = 13) => { let best = -1, far = reach; STARS.forEach((s, i) => { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < far) { far = d; best = i; } }); return best; };
/** A walk from one star to its nearest unvisited neighbours. */
export function chain(from: number, n: number): number[] {
  const seen = [from]; while (seen.length < Math.min(n, STARS.length)) { const a = STARS[seen[seen.length - 1]]; let best = -1, far = Infinity; STARS.forEach((s, i) => { const d = Math.hypot(s.x - a.x, s.y - a.y); if (!seen.includes(i) && d < far) { far = d; best = i; } }); seen.push(best); } return seen;
}
/** Higher in the sky is a higher note, always from one gentle scale. */
export const NOTES = [392, 440, 523.25, 587.33, 659.25, 784];
export const starNote = (i: number) => NOTES[Math.max(0, Math.min(NOTES.length - 1, Math.floor(((190 - STARS[i].y) / 125) * NOTES.length)))];

// ---------- Curtains ----------
export const RAIL = { left: 536, right: 764, top: 35, bottom: 440 };
/** One sheer curtain, side -1 left or 1 right, drawn a of the way across. Closed, the two overlap a little. */
export function sheer(side: -1 | 1, a: number) {
  const x0 = side < 0 ? RAIL.left : RAIL.right; const k = -side; const w = 26 + a * 92; const X = (f: number) => (x0 + k * w * f).toFixed(1); const { top, bottom } = RAIL;
  const body = `M${x0} ${top}H${X(1)}C${X(0.82 + a * 0.16)} ${top + 120} ${X(0.86 + a * 0.12)} 300 ${X(1.06)} ${bottom}H${x0}z`;
  const folds = [0.2, 0.42, 0.64, 0.86].map((f) => `M${X(f)} ${top + 4}C${X(f - 0.05)} 170 ${X(f + 0.02)} 310 ${X(f + 0.04)} ${bottom}`).join('');
  return { body, folds };
}

// ---------- Music box ----------
// Brahms's cradle song (Op. 49 No. 4, 1868, out of copyright): [note, beats]. C major, high on the comb.
const C = 523.25; const up = (n: number) => C * 2 ** (n / 12);
const T: [number, number][] = [[4, .5], [4, .5], [7, 2], [4, .5], [4, .5], [7, 2], [4, .5], [7, .5], [12, 1], [11, 1.5], [9, .5], [9, 1], [7, 1], [2, .5], [4, .5], [5, 1], [2, 1], [2, .5], [4, .5], [5, 2], [2, .5], [5, .5], [11, .5], [9, .5], [7, 1], [11, 1], [12, 3]];
export const TUNE = T.map(([n, beats]) => ({ f: up(n), beats }));
export const FULL = TUNE.length * 2; // a full wind plays it twice
/** Milliseconds a beat lasts: steady while the spring is strong, slower and slower over its last notes. */
export const beatMs = (left: number) => 620 + Math.max(0, 12 - left) ** 1.6 * 16;
