import { test } from 'node:test';
import assert from 'node:assert/strict';
import { occasionOn } from '../src/data/occasions.ts';

test('national days show only in their own country', () => {
  assert.equal(occasionOn(2026, 12, 16, 'BD')?.name, 'Victory Day');
  assert.equal(occasionOn(2026, 12, 16, 'GB'), null);
  assert.equal(occasionOn(2026, 11, 5, 'GB')?.name, 'Bonfire Night');
  assert.equal(occasionOn(2026, 11, 5, 'BD'), null);
});
test('international days and multi-day spans', () => {
  assert.equal(occasionOn(2027, 2, 21, 'US')?.name, 'International Mother Language Day');
  assert.equal(occasionOn(2026, 12, 26, 'GB')?.name, 'Christmas');
  assert.equal(occasionOn(2026, 12, 27, 'GB'), null);
  assert.equal(occasionOn(2027, 3, 11, 'BD')?.name, 'Eid ul-Fitr');
  assert.equal(occasionOn(2027, 1, 1, 'BD')?.name, 'New Year');
});
