import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOST, POST, RIGHT, STOPS, crossings, follow, rope, type Turns } from '../src/lib/models/bowline.ts';

// The knot determinant, worked out from the crossings alone (Fox colouring). 1: no knot, 3: an overhand knot.
// The two ends are joined outside the picture by a line that lies over everything it meets.
function determinant(go: number, tight: number, turns: Turns): number {
  const r = rope(go, tight), end = r.at(-1)!, pts = [...r]; let s = end.s;
  for (const [x, y] of [[end.x + 3, end.y + 5], [900, end.y + 6], [900, -90], [r[0].x, -90]]) { const l = pts.at(-1)!; s += Math.hypot(x - l.x, y - l.y); pts.push({ x, y, leg: 'big', s }); }
  const cs = crossings(pts, turns).map((c) => { const hi = Math.max(c.over, c.under), lo = Math.min(c.over, c.under); return hi > end.s ? { over: hi, under: lo } : c; });
  const n = cs.length; if (n < 2) return 1;
  const strand = (at: number) => cs.filter((c) => c.under < at).length % n;
  const m = cs.map((c) => { const row = Array(n).fill(0); const i = strand(c.under); row[strand(c.over)] += 2; row[i] -= 1; row[(i + 1) % n] -= 1; return row; }).slice(1).map((row) => row.slice(1));
  let d = 1;
  for (let c = 0; c < n - 1; c++) {
    let p = c; for (let k = c; k < n - 1; k++) if (Math.abs(m[k][c]) > Math.abs(m[p][c])) p = k;
    if (Math.abs(m[p][c]) < 1e-9) return 0; [m[p], m[c]] = [m[c], m[p]]; d *= m[c][c];
    for (let k = c + 1; k < n - 1; k++) { const f = m[k][c] / m[c][c]; for (let j = c; j < n - 1; j++) m[k][j] -= f * m[c][j]; }
  }
  return Math.round(Math.abs(d));
}

test('coming up through the hole makes an overhand knot, going in from on top makes none', () => {
  assert.equal(determinant(STOPS[0], 0, RIGHT), 3);
  assert.equal(determinant(STOPS[0], 0, [false, true, true]), 1);
});
test('the finished knot is more than an overhand, and each wrong turn undoes what its message says', () => {
  assert.equal(determinant(1, 0, RIGHT), 13);
  assert.equal(determinant(1, 0, [true, false, true]), 1, 'in front of the tree: no knot at all');
  assert.equal(determinant(STOPS[1], 0, [true, false, true]), 3, 'before the last move it is still the overhand');
  assert.equal(determinant(1, 0, [true, true, false]), 3, 'over the hole: the last move added nothing');
});
test('pulling it tight never passes the rope through itself', () => {
  for (let k = 0; k <= 1.0001; k += .05) { assert.equal(crossings(rope(1, k), RIGHT).length, MOST, `at ${k}`); assert.equal(determinant(1, k, RIGHT), 13, `at ${k}`); }
});
test('no stray crossings on the way', () => {
  let last = 0; for (let g = 0; g <= 1.0001; g += .01) { const n = crossings(rope(Math.min(1, g)), RIGHT).length; assert.ok(n >= last && n <= MOST, `${n} at ${g}`); last = n; }
});
test('the tail ends inside the big loop, beside the post', () => {
  for (const tight of [0, 1]) {
    const r = rope(1, tight), e = r.at(-1)!, big = r.filter((p) => p.leg === 'big'); let inside = false;
    big.forEach((a, i) => { const b = big[(i + 1) % big.length]; if ((a.y > e.y) !== (b.y > e.y) && e.x < (b.x - a.x) * (e.y - a.y) / (b.y - a.y) + a.x) inside = !inside; });
    assert.ok(inside); assert.ok(Math.hypot(e.x - POST.x, e.y - POST.y) > POST.r + 8);
    for (const p of big) assert.ok(Math.hypot(p.x - POST.x, p.y - POST.y) > POST.r + 11);
  }
});
test('a finger can lead the end all the way, and back', () => {
  let g = 0; for (let t = 0; t <= 1; t += .02) g = follow(g, rope(t).at(-1)!); g = follow(g, rope(1).at(-1)!); assert.ok(g > .97, String(g));
  for (let t = 1; t >= 0; t -= .02) g = follow(g, rope(t).at(-1)!); assert.ok(g < .05, String(g));
});
