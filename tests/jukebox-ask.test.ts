import { test, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { SongAsk } from '../src/lib/jukebox-ask.ts';

// A stand-in for the room in worker/src/hangout.js.
const room = (own = 500) => {
  const r = { jb: { s: 0, k: 0, at: 0, by: '' }, out: [] as any[], sent: 0,
    ask(s: number, k: number, by: string) {
      const now = Date.now(); if (by === 'me') r.sent++;
      if (now - r.jb.at < (r.jb.by === by ? own : 4000)) { r.out.push({ ...r.jb, now }); return; }
      r.jb = { s, k, at: now, by }; r.out.push({ ...r.jb, now });
    } };
  return r;
};
const run = (r: ReturnType<typeof room>, a: SongAsk, ms: number) => {
  const said: string[] = [];
  for (let t = 0; t <= ms; t += 50) { while (r.out.length) said.push(a.heard(r.out.shift(), 'me')); mock.timers.tick(50); }
  return said;
};
beforeEach(() => mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1e12 }));
afterEach(() => mock.timers.reset());

test('five quick presses end on the last pick and never snap back', () => {
  const r = room(); const a = new SongAsk((s, k) => { r.ask(s, k, 'me'); return true; });
  const said: string[] = [];
  for (let i = 1; i <= 5; i++) { a.pick(i, i); said.push(...run(r, a, 150)); }
  said.push(...run(r, a, 2000));
  assert.ok(!said.includes('room')); assert.equal(said.at(-1), 'mine');
  assert.deepEqual([r.jb.s, r.jb.k], [5, 5]); assert.ok(r.sent <= 3);
});
test('a pick just after somebody else waits its turn', () => {
  const r = room(); const a = new SongAsk((s, k) => { r.ask(s, k, 'me'); return true; });
  r.ask(9, 9, 'other'); r.out.length = 0; mock.timers.tick(1000);
  a.pick(2, 3); const said = run(r, a, 5000);
  assert.ok(!said.includes('room')); assert.equal(said.at(-1), 'mine'); assert.equal(r.jb.s, 2);
});
test('works with a room that makes everyone wait four seconds', () => {
  const r = room(4000); const a = new SongAsk((s, k) => { r.ask(s, k, 'me'); return true; });
  a.pick(1, 1); run(r, a, 1000); a.pick(2, 2);
  const said = run(r, a, 6000);
  assert.ok(!said.includes('room')); assert.equal(r.jb.s, 2);
});
test('somebody else changing the song later is followed', () => {
  const r = room(); const a = new SongAsk((s, k) => { r.ask(s, k, 'me'); return true; });
  a.pick(1, 1); run(r, a, 5000); r.ask(7, 7, 'other');
  assert.deepEqual(run(r, a, 100), ['room']);
});
