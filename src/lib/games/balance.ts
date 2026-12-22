// Balance: which pairs make a fair question, how a guess is judged, how the beam tips and how the small weights pile up.
import type { Mass } from '../../data/games/masses';

export interface Pair { id: string; big: Mass; small: Mass; n: number; lo: number; hi: number }
const mid = (m: Mass) => (m.lo + m.hi) / 2;
export const MAX = 60;

/** Every pair whose answer is between 2 and 45 small things: few enough to pile on a pan and look at. */
export function pairs(all: Mass[]): Pair[] {
  const out: Pair[] = [];
  for (const big of all) for (const small of all) {
    const r = mid(big) / mid(small), n = Math.round(r);
    // "Two and a half" has no honest whole answer, so small ratios must sit close to a whole number.
    if (n < 2 || n > 45 || Math.abs(r - n) / r > 0.08) continue;
    out.push({ id: `${big.one}|${small.one}`, big, small, n, // A guess within 7% also counts: the sources round their weights.
      lo: Math.min(Math.round(n * 0.93), Math.ceil(big.lo / small.hi)), hi: Math.max(Math.round(n * 1.07), Math.floor(big.hi / small.lo)) });
  }
  return out;
}

/** 'level' when the guess fits the weights the sources give, 'near' within a third, otherwise 'off'. */
export function judge(p: Pair, guess: number): 'level' | 'near' | 'off' {
  if (guess >= p.lo && guess <= p.hi) return 'level';
  return Math.max(guess, 1) / p.n <= 4 / 3 && p.n / Math.max(guess, 1) <= 4 / 3 ? 'near' : 'off';
}

/** Where the beam comes to rest, in degrees. Positive = the small things' side is down. */
export const tilt = (p: Pair, load: number) => (judge(p, load) === 'level' ? 0 : Math.max(-15, Math.min(15, (34 * (load - p.n)) / (load + p.n))));

/** A tidy pile: rows of small weights, widest at the bottom. x is the centre of each, y its base, both from the pan's middle. */
export function pile(n: number, width: number, biggest = 34): { x: number; y: number; w: number }[] {
  if (n < 1) return [];
  let k = 1; while ((k * (k + 1)) / 2 < n) k++;
  const w = Math.min(biggest, width / k), out: { x: number; y: number; w: number }[] = [];
  for (let row = 0, left = n; left > 0; row++) { const c = Math.min(left, k - row); for (let i = 0; i < c; i++) out.push({ x: (i - (c - 1) / 2) * w, y: -row * w * 0.92, w }); left -= c; }
  return out;
}
