// Even split: a 6×6 grid of two tile kinds (0 and 1). Rules: each row and column holds three of each,
// and no three of the same kind sit together in a row or column. Puzzles have exactly one answer.
import { shuffle } from './rand.ts';

export const N = 6;
export type Cell = 0 | 1 | null;

/** Does placing values so far break a rule? (Partial grids allowed.) */
export function broken(g: Cell[]): Set<number> {
  const bad = new Set<number>();
  const lines: number[][] = [];
  for (let i = 0; i < N; i++) { lines.push([...Array(N)].map((_, j) => i * N + j)); lines.push([...Array(N)].map((_, j) => j * N + i)); }
  for (const L of lines) {
    for (const v of [0, 1] as const) if (L.filter((k) => g[k] === v).length > N / 2) L.forEach((k) => g[k] === v && bad.add(k));
    for (let j = 0; j + 2 < N; j++) { const [a, b, c] = [L[j], L[j + 1], L[j + 2]]; if (g[a] != null && g[a] === g[b] && g[b] === g[c]) [a, b, c].forEach((k) => bad.add(k)); }
  }
  return bad;
}
const ok = (g: Cell[]) => broken(g).size === 0;

/** Count answers, stopping at `cap`. */
export function count(g: Cell[], cap = 2): number {
  const i = g.indexOf(null);
  if (i < 0) return 1;
  let n = 0;
  for (const v of [0, 1] as const) { g[i] = v; if (ok(g)) n += count(g, cap - n); g[i] = null; if (n >= cap) break; }
  return n;
}

function fill(g: Cell[], r: () => number): boolean {
  const i = g.indexOf(null);
  if (i < 0) return true;
  for (const v of (r() < 0.5 ? [0, 1] : [1, 0]) as Cell[]) { g[i] = v; if (ok(g) && fill(g, r)) return true; }
  g[i] = null; return false;
}

/** A full answer, then clues taken away while the answer stays the only one. */
export function makeSplit(r: () => number, keep = 12): { start: Cell[]; answer: (0 | 1)[] } {
  const g: Cell[] = Array(N * N).fill(null);
  fill(g, r);
  const answer = g.slice() as (0 | 1)[];
  const start = g.slice();
  for (const k of shuffle([...Array(N * N).keys()], r)) {
    if (start.filter((c) => c != null).length <= keep) break;
    const was = start[k]; start[k] = null;
    if (count(start.slice()) !== 1) start[k] = was;
  }
  return { start, answer };
}

/** One row of six with exactly one way to finish it, and at least three tiles to fill. */
export function row(r: () => number): Cell[] {
  const fits = (v: Cell[]) => v.filter((x) => x === 0).length === 3 && !v.some((x, i) => i > 1 && x === v[i - 1] && x === v[i - 2]);
  const every = [...Array(64).keys()].map((k) => [...Array(N)].map((_, i) => ((k >> i) & 1) as Cell)).filter(fits);
  for (;;) {
    const out = every[Math.floor(r() * every.length)].slice();
    for (const i of shuffle([...Array(N).keys()], r)) { const was = out[i]; out[i] = null; if (every.filter((e) => out.every((c, k) => c == null || c === e[k])).length !== 1) out[i] = was; }
    if (out.filter((c) => c == null).length >= 3) return out;
  }
}
