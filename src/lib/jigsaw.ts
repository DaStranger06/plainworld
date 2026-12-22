// The sums behind the Unwind room's jigsaw: how the pieces interlock, where they start and when one clicks
// home. No page in here, so tests/unwind.test.ts can check them.
export type Pt = { x: number; y: number };
export type Board = { w: number; h: number; x: number; y: number; bw: number; bh: number };
export const COLS = 4, ROWS = 3;

/** Two layouts: pieces beside the board on a wide screen, below it on a tall one. */
export const layout = (tall: boolean): Board => (tall ? { w: 600, h: 940, x: 30, y: 30, bw: 540, bh: 360 } : { w: 1000, h: 500, x: 24, y: 72, bw: 510, bh: 340 });

/** Which way each inner edge bulges. Neighbours share one number, so a tab always meets its hole. */
export function cut(rnd = Math.random) {
  const s = () => (rnd() < 0.5 ? -1 : 1);
  const down = Array.from({ length: ROWS - 1 }, () => Array.from({ length: COLS }, s)); // edge below row r
  const across = Array.from({ length: ROWS }, () => Array.from({ length: COLS - 1 }, s)); // edge right of column c
  return (c: number, r: number) => [r ? -down[r - 1][c] : 0, c < COLS - 1 ? across[r][c] : 0, r < ROWS - 1 ? down[r][c] : 0, c ? -across[r][c - 1] : 0];
}

/** One piece's outline from its top left corner. `edges` is top, right, bottom, left: 1 bulges out, -1 in, 0 is flat. */
export function outline(w: number, h: number, edges: number[]): string {
  const corners: Pt[] = [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }]; const bump = Math.min(w, h) * 0.98; let d = 'M0 0';
  edges.forEach((e, i) => {
    const a = corners[i], b = corners[(i + 1) % 4]; const len = Math.hypot(b.x - a.x, b.y - a.y); const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
    // `t` runs along the edge from its middle, `n` stands outwards from it, both in tab sizes.
    const at = (t: number, n: number) => `${(a.x + ux * (len / 2 + t * bump) + uy * n * e * bump).toFixed(2)} ${(a.y + uy * (len / 2 + t * bump) - ux * n * e * bump).toFixed(2)}`;
    if (e) d += `L${at(-0.13, 0)}C${at(-0.05, 0)} ${at(-0.06, 0.05)} ${at(-0.09, 0.1)}C${at(-0.17, 0.25)} ${at(0.17, 0.25)} ${at(0.09, 0.1)}C${at(0.06, 0.05)} ${at(0.05, 0)} ${at(0.13, 0)}`;
    d += `L${b.x} ${b.y}`;
  });
  return `${d}z`;
}
export const home = (b: Board, i: number): Pt => ({ x: b.x + (i % COLS) * (b.bw / COLS), y: b.y + Math.floor(i / COLS) * (b.bh / ROWS) });

/** Where the loose pieces lie, shuffled, each fully on the table and clear of the board. */
export function scatter(b: Board, tall: boolean, rnd = Math.random): Pt[] {
  const n = COLS * ROWS; const pw = b.bw / COLS, ph = b.bh / ROWS; const spots: Pt[] = []; const cols = tall ? 4 : 3, rows = n / cols;
  const box = tall ? { x: 18, y: b.y + b.bh + 40, w: b.w - 36, h: b.h - b.y - b.bh - 60 } : { x: b.x + b.bw + 30, y: 16, w: b.w - b.x - b.bw - 48, h: b.h - 32 };
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    spots.push({ x: box.x + (cols > 1 ? c / (cols - 1) : 0) * (box.w - pw) + (rnd() - 0.5) * 8, y: box.y + (r / (rows - 1)) * (box.h - ph) + (rnd() - 0.5) * 8 });
  }
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  return spots;
}
/** Close enough to click in: generous, because this is for resting. */
export const fits = (p: Pt, h: Pt, b: Board) => Math.hypot(p.x - h.x, p.y - h.y) < (b.bw / COLS) * 0.24;

/** How brown a marshmallow is after `ms` this close to the embers (0 is far, 1 is right on them). 0 raw, 1 golden all over, past 1.6 it burns. */
export const toast = (now: number, ms: number, close: number) => Math.min(2, now + (ms / 6500) * (0.45 + 1.25 * Math.max(0, Math.min(1, close))));
export const word = (t: number) => (t < 0.45 ? 'Warm' : t < 0.85 ? 'Soft and pale gold' : t < 1.25 ? 'Golden' : t < 1.6 ? 'Dark and crisp' : 'Burnt, and still sweet');
/** Its colour at that point, as [r, g, b]. */
export function browned(t: number): number[] {
  const stops: [number, number[]][] = [[0, [250, 240, 226]], [0.5, [240, 208, 156]], [1, [206, 138, 66]], [1.5, [112, 62, 30]], [2, [34, 22, 18]]];
  const i = Math.max(0, Math.min(stops.length - 2, stops.findIndex(([s]) => s > t) - 1)); const last = t >= 2; const [a, ca] = stops[last ? 3 : i], [b, cb] = stops[last ? 4 : i + 1]; const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return ca.map((v, j) => Math.round(v + (cb[j] - v) * k));
}
