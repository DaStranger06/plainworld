// The learning rules from Siam's learning prompt (21 Dec 2026), checked in code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fresh, schedule, queue, difficulty, calibration, recalled, daysThisWeek, dayKey, dayStart, DAY, DAILY_CAP, STEPS, type CardState } from '../src/lib/learn-core.ts';

const t0 = new Date(2026, 11, 21, 10, 0).getTime();
const gapDays = (c: CardState, now: number) => Math.round((c.due - dayStart(now)) / DAY);

test('gaps start at 1, 3, 7, 21 and 60 days', () => {
  assert.deepEqual(STEPS, [1, 3, 7, 21, 60]);
  assert.equal(gapDays(fresh(t0), t0), 1);
});

test('a success lengthens the gap, a miss sends it back to tomorrow', () => {
  let c = fresh(t0);
  c = schedule(c, 'got', t0); const g1 = gapDays(c, t0);
  assert.ok(g1 >= 3, `after one success the gap is ${g1}`);
  c = schedule(c, 'got', t0); assert.ok(gapDays(c, t0) > g1);
  c = schedule(c, 'notyet', t0); assert.equal(gapDays(c, t0), 1);
});

test('"partly" keeps the step but shortens the gap', () => {
  let c = schedule(fresh(t0), 'got', t0); const before = gapDays(c, t0);
  c = schedule(c, 'partly', t0); assert.ok(gapDays(c, t0) <= before);
});

test('"I don\'t know yet" costs nothing: ease stays the same', () => {
  const c = schedule(fresh(t0), 'got', t0);
  const d = schedule(c, 'dunno', t0);
  assert.equal(d.ease, c.ease); assert.equal(gapDays(d, t0), 1);
});

test('never more than five checks a day, however many are waiting', () => {
  const states: Record<string, CardState> = {};
  for (let i = 0; i < 40; i++) states[`c${i}`] = { ...fresh(t0 - 10 * DAY), due: t0 - DAY };
  assert.equal(queue(states, t0).length, DAILY_CAP);
  states.c0 = schedule(states.c0, 'got', t0); states.c1 = schedule(states.c1, 'notyet', t0);
  assert.equal(queue(states, t0).length, DAILY_CAP - 2);
});

test('two misses in a row make the next question easier; a run of wins makes it harder', () => {
  assert.equal(difficulty(['got', 'notyet', 'notyet']), 'easy');
  assert.equal(difficulty(['notyet', 'dunno']), 'easy');
  assert.equal(difficulty(['got', 'got', 'got']), 'hard');
  assert.equal(difficulty(['got', 'notyet']), 'normal');
});

test('calibration compares "sure" and "guessing" with real results', () => {
  let c = fresh(t0); c = schedule(c, 'got', t0, 'sure'); c = schedule(c, 'notyet', t0, 'sure'); c = schedule(c, 'got', t0, 'guess');
  const cal = calibration({ a: c });
  assert.deepEqual(cal.sure, { n: 2, right: 1 }); assert.deepEqual(cal.guess, { n: 1, right: 1 });
});

test('only ideas recalled correctly count as known', () => {
  const read = fresh(t0); const missed = schedule(fresh(t0), 'notyet', t0); const got = schedule(fresh(t0), 'got', t0);
  assert.deepEqual(recalled({ read, missed, got }, t0).ids, ['got']);
});

test('the week counts learning days and nothing else', () => {
  const mon = new Date(2026, 11, 21).getTime(); // a Monday
  const wed = mon + 2 * DAY;
  assert.equal(daysThisWeek([dayKey(mon), dayKey(wed), dayKey(mon - DAY)], wed + 3600_000), 2);
});

// Banned copy: no loss framing, guilt, streaks that break, overdue piles or fake urgency in learning features.
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : [p]; });
const learning = ['src/lib/learn.ts', 'src/lib/learn-core.ts', 'src/lib/recall-ui.ts', 'src/lib/review.ts', 'src/components/TodaysThree.astro', 'src/pages/saved.astro', 'src/pages/learn.astro', 'src/pages/index.astro', ...files('src/pages/basics')];
const BANNED = [/overdue/i, /don.t lose/i, /streak (?:broken|lost|ends)/i, /we miss you/i, /hurry/i, /last chance/i, /leaderboard/i, /you failed/i, /wrong!/i];
test('learning copy has no guilt, loss framing or urgency', () => {
  for (const f of learning) {
    const code = readFileSync(f, 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
    for (const re of BANNED) assert.doesNotMatch(code, re, `${f} matches ${re}`);
  }
});

test('calibration by week: share felt sure vs share right, weeks with 3+ rated checks only', async () => {
  const { calibrationWeeks } = await import('../src/lib/learn-core.ts');
  const mon = new Date(2026, 11, 14, 10).getTime();
  let c = fresh(mon);
  c = schedule(c, 'got', mon, 'sure'); c = schedule(c, 'notyet', mon, 'sure'); c = schedule(c, 'got', mon, 'guess');
  c = schedule(c, 'got', mon + 7 * DAY, 'sure'); // only one rated check in the second week
  const w = calibrationWeeks({ c }, mon + 7 * DAY);
  assert.equal(w.length, 1);
  assert.equal(w[0].n, 3); assert.ok(Math.abs(w[0].sure - 2 / 3) < 1e-9); assert.ok(Math.abs(w[0].right - 2 / 3) < 1e-9);
});
