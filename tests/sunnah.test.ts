import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HADITHS, DEEDS, ticksFor, hadithFor, dayKey } from '../src/data/sunnah.ts';

test('every hadith carries a checkable reference from Bukhari or Muslim', () => {
  for (const h of HADITHS) {
    assert.match(h.ref, /^Sahih (al-Bukhari|Muslim) \d+$/, h.ref);
    assert.ok(h.en.length > 20 && h.by.length > 2, h.ref);
  }
  assert.equal(new Set(HADITHS.map((h) => h.ref)).size, HADITHS.length, 'no hadith twice');
});

test('every deed has a source and a unique id', () => {
  for (const d of DEEDS) assert.ok(d.ref && d.why && d.label, d.id);
  assert.equal(new Set(DEEDS.map((d) => d.id)).size, DEEDS.length);
});

test('ticks only count on the day they were made', () => {
  assert.deepEqual(ticksFor({ day: '2026-12-21', done: ['quran', 'forgive'] }, '2026-12-21'), ['quran', 'forgive']);
  assert.deepEqual(ticksFor({ day: '2026-12-20', done: ['quran'] }, '2026-12-21'), []);
  assert.deepEqual(ticksFor({ day: '2026-12-21', done: ['gone'] }, '2026-12-21'), []);
  assert.deepEqual(ticksFor(null, '2026-12-21'), []);
  assert.equal(dayKey(new Date(2026, 11, 21, 23, 59)), '2026-12-21');
});

test('one hadith a day, and Another moves on', () => {
  const d = new Date('2026-12-21T12:00:00Z');
  assert.equal(hadithFor(d), hadithFor(new Date('2026-12-21T13:00:00Z')));
  assert.notEqual(hadithFor(d), hadithFor(d, 1));
});
