import test from 'node:test';
import assert from 'node:assert/strict';
import { BRAKING, deal, EASE, FACES, ride, type Ride } from '../src/lib/train.ts';

const go = (r: Ride, dt: number, on: boolean, ms: number) => { for (let t = 0; t < ms; t += dt) r = ride(r, dt, on); return r; };

test('the train stops right at the station at any frame rate', () => {
  for (const dt of [8, 16.7, 50]) {
    let r: Ride = { rate: 1, at: BRAKING, state: 'coming' }; let last = r.at;
    for (let t = 0; t < 7000 && r.state === 'coming'; t += dt) { r = ride(r, dt, true); assert.ok(r.at <= last); last = r.at; }
    assert.deepEqual(r, { rate: 0, at: 0, state: 'here' });
  }
});
test('it waits at the station, then pulls away until the station is out of sight', () => {
  let r: Ride = { rate: 0, at: 0, state: 'here' }; r = go(r, 16, true, 3000); assert.equal(r.rate, 0);
  r = go({ ...r, state: 'leaving' }, 16, true, 2000); assert.ok(r.at < 0 && r.state === 'leaving');
  r = go(r, 16, true, 8000); assert.deepEqual(r, { rate: 1, at: 0, state: 'none' });
});
test('switched off, it coasts to a stop', () => { assert.equal(go({ rate: 1, at: 0, state: 'none' }, 16, false, EASE * 1000 + 50).rate, 0); });
test('a deal has two of every face', () => { const d = deal(); assert.equal(d.length, 12); FACES.forEach((_, i) => assert.equal(d.filter((c) => c === i).length, 2)); });
