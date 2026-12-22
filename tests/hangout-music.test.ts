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

test('the programme plays every song once, in an order that changes from day to day', () => {
  const key = (d: number) => programmeOrder(d).map((x) => `${x.s}/${x.k}`);
  const a = key(20800);
  assert.equal(new Set(a).size, STATIONS.reduce((n, s) => n + s.tracks.length, 0));
  assert.equal(a.length, new Set(a).size);
  assert.notDeepEqual(a, key(20801));
});

test('no two songs in a row come from the same record', () => {
  for (let d = 20800; d < 20860; d++) { const o = programmeOrder(d); o.forEach((x, i) => assert.ok(!i || x.s !== o[i - 1].s, `day ${d}, song ${i}`)); }
});

test('someone who stays half an hour hears at least five different records', () => {
  for (let k = 0; k < 40; k++) {
    const heard = new Set<number>(); const from = 20800 * DAY + k * 7_919_000;
    for (let m = 0; m < 30; m++) heard.add(programmeAt(from + m * 60000).s);
    assert.ok(heard.size >= 5, `only ${heard.size}`);
  }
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
