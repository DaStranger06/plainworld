// Scores: rendering shared by the build (snapshot in src/data/scores.json) and the browser (live refresh
// from the Worker every minute). Both produce the same HTML from the same functions.
export type Team = { name: string; abbr: string; score: string; winner: boolean; home: boolean };
export type Match = { id: string; sport: string; league: string; date: string; state: 'pre' | 'in' | 'post'; detail: string; note: string; teams: Team[]; link: string };
export type Scores = { updated: string | null; matches: Match[] };

const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const ORDER = { in: 0, post: 1, pre: 2 } as const;
export const SPORTS = ['Football', 'Cricket', 'Basketball', 'American football', 'Ice hockey'];
export const sportsIn = (all: Match[]) => SPORTS.filter((s) => all.some((m) => m.sport === s));

// Front page: live games first, then the latest results.
export function headlineMatches(all: Match[], n = 4): Match[] {
  const live = all.filter((m) => m.state === 'in');
  const done = all.filter((m) => m.state === 'post').sort((a, b) => b.date.localeCompare(a.date));
  return [...live, ...done].slice(0, n);
}

// One match: status on the left (Live 63' / FT / kick-off time), the two teams with scores on the right.
export function matchHTML(m: Match, showLeague = false): string {
  const status = m.state === 'pre'
    ? `<time class="kickoff" datetime="${esc(m.date)}">${esc(m.date.slice(11, 16))}</time>`
    : m.state === 'in'
      ? `<span class="st-live"><span class="live-dot" aria-hidden="true"></span>${esc(m.detail && m.detail.length <= 6 && !/^live$/i.test(m.detail) ? m.detail : 'Live')}</span>`
      : `<span>${esc(/^(final|result)$/i.test(m.detail) || !m.detail ? 'FT' : m.detail)}</span>`;
  const teams = m.teams
    .map((t) => `<span class="team${t.winner ? ' won' : ''}"><span class="team-name">${esc(t.name)}</span><span class="team-score">${m.state === 'pre' ? '' : esc(t.score)}</span></span>`)
    .join('');
  const note = m.note && m.state !== 'pre' && !/^(live|result|final)$/i.test(m.note) ? `<span class="match-note">${esc(m.note)}</span>` : '';
  const league = showLeague ? `<span class="match-league">${esc(m.league)}</span>` : '';
  const inner = `<span class="match-status">${status}</span><span class="match-teams">${teams}${note}${league}</span>`;
  return `<li class="match is-${m.state}">${m.link ? `<a class="match-link" href="${esc(m.link)}" rel="noopener">${inner}</a>` : `<div class="match-link">${inner}</div>`}</li>`;
}

// Front page: a few games, grouped under their sport.
export function homeHTML(all: Match[]): string {
  const list = headlineMatches(all, 3);
  if (!list.length) return '<p class="empty">No games right now.</p>';
  return SPORTS.filter((s) => list.some((m) => m.sport === s))
    .map((s) => `<h3 class="sport-head">${esc(s)}</h3><ul class="matches">${list.filter((m) => m.sport === s).map((m) => matchHTML(m, true)).join('')}</ul>`)
    .join('');
}

// Scores page: one sport at a time, grouped by competition. Competitions with live games come first.
export function pageHTML(all: Match[], sport: string): string {
  const ms = all.filter((m) => m.sport === sport);
  if (!ms.length) return '<p class="empty">No games right now.</p>';
  const leagues = new Map<string, Match[]>();
  for (const m of ms) leagues.set(m.league, [...(leagues.get(m.league) ?? []), m]);
  const groups = [...leagues.entries()]
    .map(([name, list]) => ({ name, list: list.sort((a, b) => ORDER[a.state] - ORDER[b.state] || (a.state === 'pre' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date))) }))
    .sort((a, b) => ORDER[a.list[0].state] - ORDER[b.list[0].state]);
  return groups.map((g) => `<section class="league"><h2>${esc(g.name)}</h2><ul class="matches">${g.list.map((m) => matchHTML(m)).join('')}</ul></section>`).join('');
}

// Fixtures: upcoming games for one sport, grouped by competition, soonest first.
export function fixturesHTML(all: Match[], sport: string): string {
  const ms = all.filter((m) => m.sport === sport).sort((a, b) => a.date.localeCompare(b.date));
  if (!ms.length) return '<p class="empty">No fixtures in the next 7 days.</p>';
  const leagues = new Map<string, Match[]>();
  for (const m of ms) leagues.set(m.league, [...(leagues.get(m.league) ?? []), m]);
  return [...leagues.entries()]
    .map(([name, list]) => `<section class="league"><h2>${esc(name)}</h2><ul class="matches">${list.map((m) => matchHTML(m)).join('')}</ul></section>`)
    .join('');
}
