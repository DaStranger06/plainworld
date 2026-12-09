// Scores: rendering shared by the build (snapshot in src/data/scores.json) and the browser (live refresh
// from the Worker every minute). Both produce the same HTML from the same functions.
export type Team = { name: string; abbr: string; score: string; winner: boolean; home: boolean };
export type Match = { id: string; sport: string; league: string; date: string; state: 'pre' | 'in' | 'post'; detail: string; note: string; teams: Team[]; link: string };
export type Scores = { updated: string | null; matches: Match[] };

const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// Front page: live games first, then the latest results.
export function headlineMatches(all: Match[], n = 4): Match[] {
  const live = all.filter((m) => m.state === 'in');
  const done = all.filter((m) => m.state === 'post').sort((a, b) => b.date.localeCompare(a.date));
  return [...live, ...done].slice(0, n);
}

export function matchHTML(m: Match, showLeague = false): string {
  const status = m.state === 'in' ? m.detail || 'Live' : m.state === 'post' ? m.detail || 'Full time' : '';
  const teams = m.teams
    .map((t) => `<span class="team${t.winner ? ' won' : ''}"><span class="team-name">${esc(t.name)}</span><span class="team-score">${m.state === 'pre' ? '' : esc(t.score)}</span></span>`)
    .join('');
  const when = m.state === 'pre'
    ? `<time class="kickoff" datetime="${esc(m.date)}">${esc(m.date.slice(11, 16))} UTC</time>`
    : `<span>${m.state === 'in' ? '<span class="live-dot" aria-hidden="true"></span>' : ''}${esc(status)}</span>`;
  const league = showLeague ? `<span class="match-league">${esc(m.league)}</span>` : '';
  const note = m.note && m.state !== 'pre' && m.note !== status ? `<span class="match-note">${esc(m.note)}</span>` : '';
  const inner = `<span class="match-teams">${teams}</span><span class="match-status">${when}${league}</span>${note}`;
  return `<li class="match is-${m.state}">${m.link ? `<a class="match-link" href="${esc(m.link)}" rel="noopener">${inner}</a>` : `<div class="match-link">${inner}</div>`}</li>`;
}

export function homeHTML(all: Match[]): string {
  const list = headlineMatches(all);
  if (!list.length) return '<p class="empty">No major games in the last day and a half.</p>';
  return `<ul class="matches">${list.map((m) => matchHTML(m, true)).join('')}</ul>`;
}

const SPORTS = ['Football', 'Cricket', 'Basketball', 'American football', 'Ice hockey'];
const STATES: [Match['state'], string][] = [['in', 'Live now'], ['post', 'Results'], ['pre', 'Coming up']];

// Scores page: one block per sport, each split into live, results and coming up.
export function pageHTML(all: Match[], sport = 'all'): string {
  const sports = SPORTS.filter((s) => (sport === 'all' || s === sport) && all.some((m) => m.sport === s));
  if (!sports.length) return '<p class="empty">No games to show right now. Check back later.</p>';
  return sports.map((s) => {
    const ms = all.filter((m) => m.sport === s);
    const parts = STATES.map(([st, label]) => {
      const list = ms.filter((m) => m.state === st);
      return list.length ? `<h3 class="state-head${st === 'in' ? ' is-live' : ''}">${label}</h3><ul class="matches">${list.map((m) => matchHTML(m, true)).join('')}</ul>` : '';
    }).join('');
    return `<section class="sport" aria-label="${esc(s)}"><h2>${esc(s)}</h2>${parts}</section>`;
  }).join('');
}

export const sportsIn = (all: Match[]) => SPORTS.filter((s) => all.some((m) => m.sport === s));
