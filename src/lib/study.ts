// The sums behind the Study's things to play with: the ball cradle, the paper balls and the shelf.
export type Pt = { x: number; y: number };

// ---------- Ball cradle ----------
export const CRADLE = { x: 275, top: 238, len: 44, r: 7, balls: 5 };
/** The angle of each ball. n balls swing out on one side, then the same number on the other. */
export function cradle(theta: number, n: number): number[] {
  return Array.from({ length: CRADLE.balls }, (_, i) => (theta < 0 ? (i < n ? theta : 0) : i >= CRADLE.balls - n ? theta : 0));
}
/** Which way and how many: pulling ball i to the left takes everything left of it too. */
export const pulled = (i: number, theta: number) => (theta < 0 ? i + 1 : CRADLE.balls - i);

// ---------- Paper balls ----------
export const BASKET = { left: 294, right: 330, top: 416, bottom: 444 };
export const ROOM = { left: 84, right: 876, top: 50 };
export type Ball = Pt & { vx: number; vy: number; r: number; floor: number; in: boolean };
const G = 0.0016; // scene units per ms per ms
/** One small step. Says what the ball did, so the page can make the right sound. */
export function fly(b: Ball, dt: number): '' | 'floor' | 'wall' | 'rim' | 'in' {
  const was = b.y; b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; let did: ReturnType<typeof fly> = '';
  if (b.x < ROOM.left + b.r || b.x > ROOM.right - b.r) { b.x = Math.max(ROOM.left + b.r, Math.min(ROOM.right - b.r, b.x)); b.vx *= -0.45; did = 'wall'; }
  if (b.y < ROOM.top + b.r) { b.y = ROOM.top + b.r; b.vy = Math.abs(b.vy) * 0.3; }
  if (b.vy > 0 && was <= BASKET.top && b.y > BASKET.top && b.x > BASKET.left - 4 && b.x < BASKET.right + 4) {
    b.in = true; b.vx = b.vy = 0; b.x = Math.max(BASKET.left + b.r, Math.min(BASKET.right - b.r, b.x)); return 'in';
  }
  if (b.y > BASKET.top && b.y < BASKET.bottom && b.x + b.r > BASKET.left && b.x - b.r < BASKET.right) {
    const left = b.x < (BASKET.left + BASKET.right) / 2; b.x = left ? BASKET.left - b.r : BASKET.right + b.r; b.vx = (left ? -1 : 1) * Math.abs(b.vx) * 0.4; did = 'rim';
  }
  if (b.y >= b.floor - b.r) {
    b.y = b.floor - b.r; if (b.vy > 0.12) { did = 'floor'; b.vy *= -0.32; } else b.vy = 0;
    b.vx *= b.vy ? 0.7 : Math.pow(0.994, dt); if (Math.abs(b.vx) < 0.004) b.vx = 0;
  }
  return did;
}
export const still = (b: Ball) => b.in || (b.vx === 0 && b.vy === 0 && b.y >= b.floor - b.r - 0.01);
/** The throw that lands at `to` after `ms`. */
export const toss = (from: Pt, to: Pt, ms: number) => ({ vx: (to.x - from.x) / ms, vy: (to.y - from.y) / ms - (G * ms) / 2 });

// ---------- The shelf ----------
export type Book = { x: number; w: number; h: number; row: number };
export const ROWS = [{ top: 58, base: 120, end: 906 }, { top: 130, base: 230, end: 906 }, { top: 240, base: 340, end: 852 }];
export const SHELF_X = 694; const GAP = 1.5;
/** Put book i down at x on a row. The others shuffle along to make room. False if it does not fit. */
export function shelve(books: Book[], i: number, row: number, x: number): boolean {
  const b = books[i]; const r = ROWS[row]; if (!r || b.h > r.base - r.top - 2) return false;
  const others = books.filter((o, j) => j !== i && o.row === row).sort((p, q) => p.x - q.x);
  if (others.reduce((s, o) => s + o.w + GAP, b.w) > r.end - SHELF_X) return false;
  const mid = x + b.w / 2; const k = others.filter((o) => o.x + o.w / 2 < mid).length;
  const line = [...others.slice(0, k), b, ...others.slice(k)]; b.row = row; b.x = Math.max(SHELF_X, Math.min(r.end - b.w, x));
  for (let j = k + 1; j < line.length; j++) line[j].x = Math.max(line[j].x, line[j - 1].x + line[j - 1].w + GAP);
  let limit = r.end; for (let j = line.length - 1; j >= 0; j--) { line[j].x = Math.min(line[j].x, limit - line[j].w); limit = line[j].x - GAP; }
  let from = SHELF_X; for (const o of line) { o.x = Math.max(o.x, from); from = o.x + o.w + GAP; }
  return true;
}
