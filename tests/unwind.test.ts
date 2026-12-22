import { test } from 'node:test';
import assert from 'node:assert/strict';
import { browned, COLS, cut, fits, home, layout, outline, ROWS, scatter, toast, word } from '../src/lib/jigsaw.ts';

test('every tab meets a hole, and the outside edges are flat', () => {
  for (let k = 0; k < 50; k++) {
    const e = cut();
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const [t, ri, b, l] = e(c, r);
      if (c < COLS - 1) assert.equal(ri, -e(c + 1, r)[3]); else assert.equal(ri, 0);
      if (r < ROWS - 1) assert.equal(b, -e(c, r + 1)[0]); else assert.equal(b, 0);
      if (!r) assert.equal(t, 0); if (!c) assert.equal(l, 0);
      assert.match(outline(100, 90, [t, ri, b, l]), /^M0 0[^N]*z$/);
    }
  }
});

test('loose pieces lie on the table, off the board, and none starts at home', () => {
  for (const tall of [true, false]) for (let k = 0; k < 100; k++) {
    const b = layout(tall); const s = scatter(b, tall); assert.equal(s.length, COLS * ROWS);
    s.forEach((p, i) => {
      assert.ok(p.x >= 0 && p.y >= 0 && p.x + b.bw / COLS <= b.w && p.y + b.bh / ROWS <= b.h, JSON.stringify(p));
      assert.ok(tall ? p.y > b.y + b.bh : p.x > b.x + b.bw); assert.ok(!fits(p, home(b, i), b));
    });
  }
});

test('a marshmallow browns slowly, faster near the embers, and stops at burnt', () => {
  assert.ok(toast(0, 1000, 1) > toast(0, 1000, 0)); assert.equal(toast(1.9, 60000, 1), 2);
  assert.equal(word(1), 'Golden'); assert.deepEqual(browned(0), [250, 240, 226]); assert.deepEqual(browned(2), [34, 22, 18]);
  for (let t = 0; t < 2; t += 0.1) assert.ok(browned(t).every((v) => v >= 0 && v <= 255));
});
