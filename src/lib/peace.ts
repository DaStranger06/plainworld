// The sums behind the Peace room: how stones rest on each other, how far round the bowl you have gone, and
// the lines a rake leaves. No page in here, so tests/peace.test.ts can check them. Units are the scene's.
export type Pt = { x: number; y: number };
/** `y` is the underside. `w` is half the width, `h` the height. */
export type Stone = Pt & { w: number; h: number };
export const BOARD = { left: 700, right: 856, y: 500 };
export const STONES: Stone[] = [{ x: 736, y: 500, w: 32, h: 17 }, { x: 806, y: 500, w: 27, h: 15 }, { x: 742, y: 483, w: 21, h: 13 }, { x: 812, y: 485, w: 16, h: 11 }, { x: 838, y: 500, w: 11, h: 9 }];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Where a stone let go at (x, y) comes to rest. It stays on another stone if its middle is over it; if not, it rolls off. */
export function rest(s: Stone, others: Stone[]): Pt & { rolled: boolean } {
  let x = clamp(s.x, BOARD.left + s.w, BOARD.right - s.w), from = s.y, rolled = false;
  for (let k = 0; k < 12; k++) {
    let under: Stone | null = null;
    for (const o of others) if (Math.abs(o.x - x) < o.w + s.w * 0.3 && o.y - o.h >= from - 5 && (!under || o.y - o.h < under.y - under.h)) under = o;
    if (!under) return { x, y: BOARD.y, rolled };
    if (Math.abs(under.x - x) <= under.w * 0.7) return { x, y: under.y - under.h, rolled };
    rolled = true; from = under.y - under.h; const side = Math.sign(x - under.x) || 1; const to = under.x + side * (under.w + s.w * 0.36);
    // No room on that side of the board: it settles where it is, leaning on the edge.
    if (to < BOARD.left + s.w || to > BOARD.right - s.w) { x = clamp(under.x + side * under.w * 0.6, BOARD.left + s.w, BOARD.right - s.w); if (Math.abs(under.x - x) > under.w * 0.7) x = under.x; return { x, y: under.y - under.h, rolled }; }
    x = to;
  }
  return { x, y: BOARD.y, rolled };
}
/** After one stone is lifted away, everything that was on it drops. Lowest first. */
export function settleAll(stones: Stone[], lifted: number): Pt[] {
  const order = stones.map((_, i) => i).filter((i) => i !== lifted).sort((a, b) => stones[b].y - stones[a].y); const out = stones.map((s) => ({ ...s })); const down: Stone[] = [];
  for (const i of order) { const r = rest(stones[i], down); out[i] = { ...stones[i], x: r.x, y: r.y }; down.push(out[i]); }
  return out;
}

/** The angle round the bowl's rim, seen at a slant, and the shortest turn between two angles. */
export const RIM = { x: 620, y: 462, rx: 36, ry: 13 };
export const around = (p: Pt) => Math.atan2((p.y - RIM.y) / RIM.ry, (p.x - RIM.x) / RIM.rx);
export const turn = (a: number, b: number) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
/** How loud the bowl sings, 0 to 1, moving towards how fast you circle it (radians a second). It builds slowly and dies slower. */
export const sing = (now: number, speed: number, ms: number) => { const want = speed < 0.6 ? 0 : clamp(speed / 5, 0, 1); return now + (want - now) * (1 - Math.exp(-ms / (want > now ? 900 : 1900))); };

/** The rake: five lines side by side, following a path of points. Closer together further away. */
export const GRAVEL = { top: 309, bottom: 392 };
export function grooves(path: Pt[], tines = 5): string[] {
  const out = Array.from({ length: tines }, () => ''); if (path.length < 2) return out;
  path.forEach((p, i) => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)]; const dx = b.x - a.x, dy = (b.y - a.y) * 2.2; const len = Math.hypot(dx, dy) || 1; const gap = 4.5 + ((p.y - GRAVEL.top) / (GRAVEL.bottom - GRAVEL.top)) * 3.5;
    for (let t = 0; t < tines; t++) { const o = (t - (tines - 1) / 2) * gap; out[t] += `${i ? 'L' : 'M'}${(p.x - (dy / len) * o).toFixed(1)} ${(p.y + ((dx / len) * o) / 2.2 * 1.3).toFixed(1)}`; }
  });
  return out;
}
