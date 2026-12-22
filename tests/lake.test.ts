import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boatStep, lightFor, POST, ROPE, skyline, throwStone, WATERLINE, type Boat } from '../src/lib/lake.ts';

test('a slow drop sinks, a quick flick skips, and it always lands on the water', () => {
  assert.equal(throwStone({ x: 480, y: 400 }, { x: 0, y: -0.1 }).length, 1);
  assert.ok(throwStone({ x: 480, y: 400 }, { x: 0.3, y: -1.6 }, () => 0.5).length >= 4);
  for (let i = 0; i < 500; i++) {
    const hits = throwStone({ x: Math.random() * 960, y: 300 + Math.random() * 220 }, { x: (Math.random() - 0.5) * 6, y: (Math.random() - 0.7) * 6 });
    assert.ok(hits.length >= 1 && hits.length <= 9);
    let t = 0;
    for (const h of hits) { assert.ok(h.y > WATERLINE && h.y <= 540 && h.x >= 0 && h.x <= 960, JSON.stringify(h)); assert.ok(h.t > t); t = h.t; }
  }
});

test('the boat stays on its rope and drifts home when let go', () => {
  const home = { x: 700, y: 446 }; let b: Boat = { ...home, vx: 0, vy: 0 };
  for (let i = 0; i < 200; i++) { b = boatStep(b, 16, { x: 5000, y: 0 }, home); assert.ok(Math.hypot(b.x - POST.x, b.y - POST.y) <= ROPE + 1); }
  assert.ok(b.x > 780);
  for (let i = 0; i < 4000; i++) { b = boatStep(b, 16, null, home); assert.ok(b.x >= 620 && b.x <= 850 && b.y > WATERLINE); }
  assert.ok(Math.hypot(b.x - home.x, b.y - home.y) < 4);
});

test('a high sun is full day, a high moon is full night, and both change smoothly', () => {
  assert.deepEqual(lightFor(64, false), { night: 0, warm: 0 });
  assert.equal(lightFor(64, true).night, 1);
  let last = lightFor(80, false);
  for (let h = 80; h > -120; h--) { const l = lightFor(h, false); assert.ok(l.night >= last.night && l.warm >= last.warm && l.night - last.night < 0.03 && l.warm - last.warm < 0.04 && l.warm <= 1); last = l; }
});

test('the skyline spans the room and stays above the water', () => {
  const s = skyline(); assert.equal(s[0].x, 0); assert.equal(s.at(-1)!.x, 960);
  for (const p of s) assert.ok(p.y > 60 && p.y < WATERLINE);
});
