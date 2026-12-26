import test from 'node:test';
import assert from 'node:assert/strict';
import { KEEP, nextPlaces, sectionAt, type Places } from '../src/lib/place.ts';

const ids = ['words', 'reef', 'bowline'];
const url = '/basics/essential-knots/';

test('the section being read is the last heading above the reading line', () => {
  assert.equal(sectionAt([500, 900, 1400], 300), -1);
  assert.equal(sectionAt([-900, 200, 900], 300), 1);
  assert.equal(sectionAt([-900, -500, -100], 300), 2);
});
test('stopping partway keeps the section', () => {
  assert.deepEqual(nextPlaces({}, url, ids, 2, false, 5), { [url]: { id: 'bowline', at: 5 } });
});
test('going back up to the title does not lose the place', () => {
  const p: Places = { [url]: { id: 'bowline', at: 5 } };
  assert.equal(nextPlaces(p, url, ids, -1, false, 9), p);
});
test('a bare start is not kept, and the end clears only this guide', () => {
  assert.deepEqual(nextPlaces({}, url, ids, 0, false, 5), {});
  const p: Places = { [url]: { id: 'reef', at: 5 }, '/basics/x/': { id: 'y', at: 1 } };
  assert.deepEqual(nextPlaces(p, url, ids, 2, true, 9), { '/basics/x/': { id: 'y', at: 1 } });
});
test('only the newest guides are remembered', () => {
  let p: Places = {};
  for (let i = 0; i < KEEP + 5; i++) p = nextPlaces(p, `/basics/g${i}/`, ids, 1, false, i);
  assert.equal(Object.keys(p).length, KEEP);
  assert.ok(!p['/basics/g4/'] && p['/basics/g5/']);
});
