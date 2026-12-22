// The sums behind the Cozy room's toys: how the ball of wool rolls, how long a log burns, how far a curtain
// is drawn. No page in here, so tests/cozy.test.ts can check them. Units are the scene's 960 x 540.
export type Pt = { x: number; y: number };
export type Ball = Pt & { vx: number; vy: number; turn: number };

/** The floor the ball can roll on: right of the armchair, in front of the wall, clear of the table and basket. */
export const FLOOR = { left: 404, right: 730, top: 410, bottom: 482 };
export const CAT = { x: 592, y: 444, rx: 56, ry: 13 };
/** Things on the floor look bigger the nearer they are. */
export const near = (y: number) => 0.8 + ((y - FLOOR.top) / (FLOOR.bottom - FLOOR.top)) * 0.4;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Is this point on the cat? */
export const onCat = (p: Pt) => ((p.x - CAT.x) / CAT.rx) ** 2 + ((p.y - CAT.y) / CAT.ry) ** 2 < 1;

/** One step of a rolling ball (speeds in units a second). `bat` is true when it has just run into the cat. */
export function rollStep(b: Ball, ms: number): Ball & { bat: boolean } {
  const s = ms / 1000; const drag = Math.exp(-1.5 * s);
  let { vx, vy } = b; let x = b.x + vx * s, y = b.y + vy * s;
  if (x < FLOOR.left || x > FLOOR.right) { vx *= -0.5; x = clamp(x, FLOOR.left, FLOOR.right); }
  if (y < FLOOR.top || y > FLOOR.bottom) { vy *= -0.5; y = clamp(y, FLOOR.top, FLOOR.bottom); }
  let bat = false;
  if (onCat({ x, y })) {
    // Back out to the cat's edge, the way it came in.
    const ax = (x - CAT.x) / CAT.rx, ay = (y - CAT.y) / CAT.ry; const k = Math.hypot(ax, ay) || 1;
    x = CAT.x + (k > 0.01 ? ax / k : 0) * CAT.rx * 1.02; y = CAT.y + (k > 0.01 ? ay / k : 1) * CAT.ry * 1.02; bat = true; vx = 0; vy = 0;
  }
  vx *= drag; vy *= drag; if (Math.hypot(vx, vy) < 4) { vx = 0; vy = 0; }
  return { x, y, vx, vy, turn: b.turn + ((x - b.x) / (9 * near(y))) * 57.3, bat };
}

/** Where a gentle bat sends the ball: away from the cat, never hard. */
export function batted(b: Pt, rnd = Math.random): Pt {
  const side = Math.abs(b.x - CAT.x) < 12 ? (rnd() < 0.5 ? -1 : 1) : Math.sign(b.x - CAT.x);
  return { x: side * (110 + rnd() * 70), y: (b.y >= CAT.y ? 1 : -1) * (20 + rnd() * 30) };
}

/** How high the fire burns, 0 to 1, given when each log went on. A log catches in 2 s and lasts about 50 s. */
export const BURN = 50000;
export function fireHeat(logs: number[], now: number): number {
  let h = 0; for (const t of logs) { const age = now - t; if (age >= 0 && age < BURN) h += Math.min(1, age / 2000) * (1 - age / BURN) ** 0.7 * 0.62; }
  return Math.min(1, h);
}

/** Curtains: 0 is open, 1 is drawn. Open, this is the very shape art/cozy.js paints, so the live cloth can
 *  take over from the painting without a jump. `edge` is the outer side, `rod` and `waist` the inner side. */
export const CLOTH = { left: { edge: 372, rod: [442, 563], waist: [456, 565], dir: 1 }, right: { edge: 748, rod: [678, 557], waist: [664, 555], dir: -1 } };
export function cloth(side: 'left' | 'right', shut: number) {
  const c = CLOTH[side]; const k = clamp(shut, 0, 1); const mix = ([a, b]: number[]) => a + (b - a) * k; const rod = mix(c.rod), waist = mix(c.waist); const n = (v: number) => v.toFixed(1);
  return {
    shape: `M${c.edge} 86L${n(rod)} 86L${n(waist)} 210L${n(rod + c.dir * 4)} 370L${c.edge} 372z`,
    folds: Array.from({ length: 6 }, (_, i) => { const f = (i + 0.5) / 6; const x = c.edge + (rod - c.edge) * f; return `M${n(x)} 88Q${n(x + (waist - rod) * 0.55 * f * 1.6)} 210 ${n(x + c.dir * 2)} 369`; }),
    width: 5 + k * 5, inner: Math.min(...[rod, waist].map((v) => c.dir * v)) * c.dir,
  };
}
/** Pulling the left curtain rightwards, or the right one leftwards, closes both. */
export const pull = (shut: number, side: 'left' | 'right', dx: number) => clamp(shut + (side === 'left' ? dx : -dx) / 108, 0, 1);
