import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STATIONS, programmeAt, programmeOrder } from '../src/data/hangout-music.ts';

const DAY = 86400000;

test('the worker knows every station and its size', () => {
  const src = readFileSync(new URL('../worker/src/hangout.js', import.meta.url), 'utf8');
  const sizes = JSON.parse(src.match(/const STATIONS = (\[[^\]]+\])/)![1]);
  assert.deepEqual(sizes.slice(0, -1), STATIONS.map((s) => s.tracks.length));
});

test('the programme order is a full shuffle that changes from day to day', () => {
  const a = programmeOrder(20800), b = programmeOrder(20801);
  assert.deepEqual([...a].sort((x, y) => x - y), STATIONS.map((_, i) => i));
  assert.notDeepEqual(a, b);
});

test('the programme opens on a different station on most days', () => {
  const firsts = new Set(Array.from({ length: 14 }, (_, d) => programmeAt((20800 + d) * DAY + 1000).s));
  assert.ok(firsts.size >= 5, `only ${firsts.size} opening stations in two weeks`);
});

test('the programme always lands inside a real track', () => {
  for (let k = 0; k < 500; k++) {
    const now = 1.79e12 + k * 7_777_777;
    const w = programmeAt(now); const tr = STATIONS[w.s].tracks[w.i];
    assert.ok(tr && w.off >= 0 && w.off < tr.len && Math.abs(w.left - (tr.len - w.off)) < 1e-6);
  }
});

test('no track is shorter than a minute (a bad length would skip songs)', () => {
  for (const s of STATIONS) for (const t of s.tracks) assert.ok(t.len > 60, `${s.id}: ${t.t}`);
});
