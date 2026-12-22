import { test } from 'node:test';
import assert from 'node:assert/strict';
import { batted, BURN, CAT, cloth, fireHeat, FLOOR, onCat, pull, rollStep, type Ball } from '../src/lib/cozy.ts';

test('the ball always stays on the floor, off the cat, and comes to rest', () => {
  for (let i = 0; i < 400; i++) {
    let b: Ball = { x: 440 + Math.random() * 60, y: 415 + Math.random() * 60, vx: (Math.random() - 0.5) * 1600, vy: (Math.random() - 0.5) * 900, turn: 0 };
    for (let k = 0; k < 900; k++) {
      const n = rollStep(b, 16 + Math.random() * 30); b = n;
      if (n.bat) { const v = batted(n); b.vx = v.x; b.vy = v.y; }
      assert.ok(b.x >= FLOOR.left && b.x <= FLOOR.right && b.y >= FLOOR.top && b.y <= FLOOR.bottom);
      assert.ok(!onCat(b));
    }
    assert.equal(Math.hypot(b.vx, b.vy), 0);
  }
});

test('a ball rolled at the cat gets batted back the way it came', () => {
  let b: Ball = { x: 440, y: CAT.y, vx: 400, vy: 0, turn: 0 }; let hit = false;
  for (let k = 0; k < 200 && !hit; k++) { const n = rollStep(b, 16); b = n; hit = n.bat; }
  assert.ok(hit); assert.ok(b.x < CAT.x); assert.ok(batted(b).x < 0);
});

test('a log catches, burns down and goes out; more logs burn higher but never past the top', () => {
  assert.equal(fireHeat([], 0), 0); assert.equal(fireHeat([0], 0), 0);
  assert.ok(fireHeat([0], 3000) > fireHeat([0], 30000)); assert.equal(fireHeat([0], BURN), 0);
  assert.ok(fireHeat([0, 0], 3000) > fireHeat([0], 3000)); assert.ok(fireHeat(Array(20).fill(0), 3000) <= 1);
});

test('drawn curtains meet in the middle', () => {
  assert.ok(cloth('left', 1).inner > cloth('right', 1).inner); assert.ok(cloth('left', 0).inner < 445 && cloth('right', 0).inner > 675);
  assert.equal(pull(0, 'left', 500), 1); assert.equal(pull(0, 'right', -500), 1); assert.equal(pull(0.5, 'left', -500), 0);
});
