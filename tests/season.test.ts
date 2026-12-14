import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seasonFor } from '../src/lib/season.ts';

const at = (iso: string, tz: string) => seasonFor(new Date(iso), tz).scene;

test('Bangladesh follows the six seasons of the 2019 Bangla calendar', () => {
  assert.equal(at('2026-12-13T06:00:00Z', 'Asia/Dhaka'), 'hemonto');
  assert.equal(at('2026-12-16T06:00:00Z', 'Asia/Dhaka'), 'sheet');
  assert.equal(at('2027-01-20T06:00:00Z', 'Asia/Dhaka'), 'sheet');
  assert.equal(at('2027-02-14T06:00:00Z', 'Asia/Dhaka'), 'boshonto');
  assert.equal(at('2027-04-14T06:00:00Z', 'Asia/Dhaka'), 'grishsho');
  assert.equal(at('2027-06-15T06:00:00Z', 'Asia/Dhaka'), 'borsha');
  assert.equal(at('2027-08-16T06:00:00Z', 'Asia/Dhaka'), 'shorot');
  assert.equal(at('2027-10-17T06:00:00Z', 'Asia/Dhaka'), 'hemonto');
});
test('the local date decides: 15 Dec 20:00 UTC is already 16 Dec in Dhaka', () => {
  assert.equal(at('2026-12-15T20:00:00Z', 'Asia/Dhaka'), 'sheet');
});
test('four seasons in the north, flipped in the south', () => {
  assert.equal(at('2026-12-13T12:00:00Z', 'Europe/London'), 'winter');
  assert.equal(at('2026-07-01T12:00:00Z', 'America/New_York'), 'summer');
  assert.equal(at('2026-10-01T12:00:00Z', 'Europe/Paris'), 'autumn');
  assert.equal(at('2026-12-13T12:00:00Z', 'Australia/Sydney'), 'summer');
  assert.equal(at('2026-12-13T12:00:00Z', 'Australia/Hobart'), 'summer');
  assert.equal(at('2026-04-10T12:00:00Z', 'America/Argentina/Buenos_Aires'), 'autumn');
});
test('India and monsoon Asia', () => {
  assert.equal(at('2026-08-01T12:00:00Z', 'Asia/Kolkata'), 'borsha');
  assert.equal(at('2026-08-01T12:00:00Z', 'Asia/Bangkok'), 'borsha');
  assert.equal(at('2026-12-13T12:00:00Z', 'Asia/Bangkok'), 'sheet');
});
test('an unknown or empty zone still gets a season', () => {
  assert.ok(at('2026-12-13T12:00:00Z', ''));
});
test('a UK visitor in December gets winter, never a Bangladesh season', () => {
  const s = seasonFor(new Date('2026-12-13T12:00:00Z'), 'Europe/London');
  assert.equal(s.scene, 'winter'); assert.equal(s.place, '');
});
