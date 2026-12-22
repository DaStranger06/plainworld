import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canPick, captionHTML, contrast, distance, fieldHTML, lineup, listsHTML, matchColors, poolFor, shortScore, split, status, when } from '../src/lib/matchday.ts';
import { usChannels, watchLink } from '../src/lib/watch.ts';
import type { Match, Team } from '../src/lib/scores.ts';

const now = Date.parse('2026-12-22T19:40:00Z');
const team = (name: string, score = '', o: Partial<Team> = {}): Team => ({ name, abbr: name.slice(0, 3), score, winner: false, home: false, ...o });
const match = (id: string, state: Match['state'], hours: number, o: Partial<Match> = {}): Match => ({ id, sport: 'Football', league: 'Premier League', date: new Date(now + hours * 3600e3).toISOString(), state, detail: '', note: '', teams: [team('Arsenal'), team('Chelsea')], link: '', ...o });

test('every pair of team colours is readable and easy to tell apart', () => {
  const raw = ['ef0107', 'ffffff', '000000', '6cabdd', 'fdb913', '007a33', '808080', 'c8102e', 'dc052d', '241f20', '777777', ''];
  for (const a of raw) for (const b of raw) for (const alt of ['', 'ffffff', 'ef0107']) {
    const [h, w] = matchColors(team('One', '', { color: a, alt }), team('Two', '', { color: b, alt }));
    assert.ok(contrast(h.bg, h.ink) >= 4.5 && contrast(w.bg, w.ink) >= 4.5, `${a}/${b}: text too faint`);
    assert.ok(distance(h.bg, w.bg) > 0.14, `${a}/${b}/${alt}: ${h.bg} and ${w.bg} look alike`);
  }
});

test('the line-up shows five at most, live first, and always leaves room for a game to pick', () => {
  const pool = [...Array.from({ length: 6 }, (_, i) => match(`l${i}`, 'in', -1)), ...Array.from({ length: 6 }, (_, i) => match(`p${i}`, 'post', -20)), match('n', 'pre', 5)];
  const five = lineup(pool, now);
  assert.deepEqual(five.map((m) => m.state), ['in', 'in', 'in', 'pre', 'post']);
  assert.deepEqual(lineup([], now), []);
});

test('a game in both feeds appears once, and past fixtures are dropped', () => {
  const pool = poolFor([match('a', 'in', -1)], [match('a', 'pre', 1), match('b', 'pre', 2), match('old', 'pre', -3)], 'Football', now);
  assert.deepEqual(pool.map((m) => [m.id, m.state]), [['a', 'in'], ['b', 'pre']]);
});

test('the line leans to whoever is ahead, stays level on a draw, and never squeezes a side out', () => {
  const at = (h: string, a: string, o: Partial<Match> = {}, w = '') => split(match('x', 'post', -3, { teams: [team('H', h, { winner: w === 'h' }), team('A', a, { winner: w === 'a' })], ...o }));
  assert.ok(at('2', '1', {}, 'h') > 50);
  assert.ok(at('2', '2', {}, 'a') < 50, 'won on penalties');
  assert.equal(at('1', '1'), 50);
  assert.ok(at('0', '9', {}, 'a') >= 32);
  assert.ok(at('445 & 123/4 (38.2 ov)', '286', { sport: 'Cricket' }, 'h') > 50);
  assert.ok(split(match('p', 'pre', 3), 'Chelsea') < 50);
});

test('picks close at kick-off', () => {
  assert.equal(canPick(match('a', 'pre', 1), now), true);
  assert.equal(canPick(match('a', 'pre', -0.1), now), false);
  assert.equal(canPick(match('a', 'in', -1), now), false);
  assert.doesNotMatch(fieldHTML(match('a', 'in', -1), now), /<button/);
});

test('times and states read as plain words', () => {
  assert.equal(when('2026-12-22T21:00Z', now, 'UTC'), 'Today 21:00');
  assert.equal(when('2026-12-22T21:00Z', now, 'Asia/Dhaka'), 'Today 03:00');
  assert.equal(when('2026-12-23T12:00Z', now, 'UTC'), 'Tomorrow 12:00');
  assert.equal(status(match('a', 'post', -3, { detail: 'Final/OT' }), now), 'Final, after overtime');
  assert.equal(status(match('a', 'in', -1, { detail: 'HT' }), now), 'Live, half time');
  assert.equal(shortScore('445 & 123/4 (38.2/50 ov, target 121)'), '445 & 123/4');
});

test('names from the feed cannot inject markup, and lists start folded', () => {
  const m = match('a', 'pre', 3, { teams: [team('<img src=x>'), team('B"C')] });
  assert.doesNotMatch(fieldHTML(m, now), /<img/);
  assert.doesNotMatch(listsHTML([m, match('b', 'post', -3)]), /<img|<details[^>]* open/);
});

test('cricket puts national sides, women included, ahead of local leagues', () => {
  const c = (id: string, h: number, a: string, b: string) => match(id, 'pre', h, { sport: 'Cricket', league: id, teams: [team(a), team(b)] });
  assert.deepEqual(lineup([c('street', 2, 'Mumbai', 'Delhi'), c('tour', 9, 'South Africa Women', 'India Women')], now).map((m) => m.id), ['tour', 'street']);
});

test('watch links are official https pages, only before or during a game, and never a guess', () => {
  const g = (league: string, state: Match['state'] = 'in', o: Partial<Match> = {}) => match('w', state, 1, { league, ...o });
  assert.match(watchLink(g('Premier League'))!.href, /^https:\/\/www\.premierleague\.com\//);
  assert.equal(watchLink(g('Premier League', 'post')), null);
  assert.equal(watchLink(g('Serie A')), null);
  assert.equal(watchLink(g('La Liga'), 'Asia/Dhaka'), null);
  assert.match(watchLink(g('La Liga'), 'Europe/London')!.href, /en-GB/);
  assert.match(watchLink(g('Indian Super League'))!.label, /YouTube/);
});
test('US channels show only to US time zones', () => {
  const m = match('n', 'pre', 2, { league: 'NBA', tv: ['NBC', '<b>'] });
  assert.equal(usChannels(m, 'Europe/London'), '');
  assert.equal(usChannels(m, 'America/Chicago'), 'On NBC, <b>');
  assert.doesNotMatch(captionHTML(m, now, undefined, 'America/Chicago'), /<b>/);
});
