import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bearing, turn, walk, outcome, contour, skyline, height, PLACES, YOU, distance, type PlaceId } from '../src/lib/models/bearing.ts';

test('bearings run clockwise from north', () => {
  const o = { x: 0, y: 0 };
  assert.equal(bearing(o, { x: 0, y: -10 }), 0);
  assert.equal(bearing(o, { x: 10, y: 0 }), 90);
  assert.equal(bearing(o, { x: 0, y: 10 }), 180);
  assert.equal(bearing(o, { x: -10, y: 0 }), 270);
  assert.equal(turn(10, 350), 20);
  assert.equal(turn(350, 10), -20);
});

test('walking the right bearing arrives, and mistakes are blamed on the right step', () => {
  for (const id of Object.keys(PLACES) as PlaceId[]) {
    const b = bearing(YOU, PLACES[id]);
    assert.ok(outcome(id, { edge: b, dial: b, heading: b }).miss < 0.01);
    assert.equal(outcome(id, { edge: b + 9, dial: b + 9, heading: b + 9 }).worst, 'edge');
    assert.equal(outcome(id, { edge: b, dial: b + 180, heading: b + 180 }).worst, 'dial');
    assert.equal(outcome(id, { edge: b, dial: b, heading: b - 20 }).worst, 'heading');
  }
});

test('one degree is about 17 metres off for each kilometre', () => {
  const a = walk(YOU, 40, 1000), b = walk(YOU, 41, 1000);
  assert.ok(Math.abs(distance(a, b) - 17.45) < 0.1);
});

test('the land is real: the pillar is on a hilltop, contours and skyline exist', () => {
  const p = PLACES.pillar; const top = height(p.x, p.y);
  for (const [dx, dy] of [[300, 0], [-300, 0], [0, 300], [0, -300]]) assert.ok(height(p.x + dx, p.y + dy) < top);
  assert.match(contour(200), /^M[\d.]+ [\d.]+L/);
  const s = skyline(1200, 3000); assert.equal(s.length, 181); assert.ok(Math.abs(s[0].up - s[180].up) < 1e-6);
});
