// Scores: rendering shared by the build (snapshot in src/data/scores.json) and the browser (live refresh
// from the Worker every minute). Both produce the same HTML from the same functions.
export type Team = { name: string; abbr: string; logo?: string; score: string; winner: boolean; home: boolean; color?: string; alt?: string };
export type Match = { id: string; sport: string; league: string; date: string; state: 'pre' | 'in' | 'post'; detail: string; note: string; teams: Team[]; link: string; tv?: string[] };
export type Scores = { updated: string | null; matches: Match[] };

export const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const SPORTS = ['Football', 'Cricket', 'Basketball', 'American football', 'Ice hockey'];

// Front page: live games first, then the latest results.
export function headlineMatches(all: Match[], n = 4): Match[] {
  const live = all.filter((m) => m.state === 'in');
  const done = all.filter((m) => m.state === 'post').sort((a, b) => b.date.localeCompare(a.date));
  return [...live, ...done].slice(0, n);
}

// Team crest: ESPN's logo, shrunk by ESPN's image resizer. If that fails, the full-size file; if that fails
// too (or there is no logo), the team's short code in a small circle.
export function initials(t: Pick<Team, 'name' | 'abbr'>): string {
  if (t.abbr && t.abbr.length <= 3) return t.abbr.toUpperCase();
  const words = t.name.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '').slice(0, 2)).toUpperCase();
}
const small = (u: string, px: number) => {
  const m = /^https:\/\/a\d?\.espncdn\.com(\/i\/[\w\-./]+\.png)$/i.exec(u);
  return m ? `https://a.espncdn.com/combiner/i?img=${m[1]}&w=${px}&h=${px}` : u;
};
const FALLBACK = "if(this.dataset.full){this.src=this.dataset.full;this.dataset.full=''}else{this.parentNode.classList.add('no-logo');this.remove()}";
export function crestHTML(t: Team, px = 48): string {
  const code = esc(initials(t));
  if (!t.logo || !/^https:\/\//.test(t.logo)) return `<span class="crest no-logo" aria-hidden="true">${code}</span>`;
  const s = small(t.logo, px);
  const full = s !== t.logo ? ` data-full="${esc(t.logo)}"` : '';
  return `<span class="crest" aria-hidden="true" data-code="${code}"><img src="${esc(s)}"${full} alt="" width="20" height="20" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="${FALLBACK}"></span>`;
}

// One match: status on the left (63' / FT / kick-off time), the two teams with scores on the right.
// It links to ESPN, or with `button` it opens the game at the top of Matchday.
export function matchHTML(m: Match, { league: showLeague = false, button = false } = {}): string {
  const status = m.state === 'pre'
    ? `<time class="kickoff" datetime="${esc(m.date)}">${esc(m.date.slice(11, 16))}</time>`
    : m.state === 'in'
      ? `<span class="st-live">${esc(m.detail && m.detail.length <= 6 && !/^live$/i.test(m.detail) ? m.detail : 'Live')}</span>`
      : `<span>${esc(/^(final|result)$/i.test(m.detail) || !m.detail ? 'FT' : m.detail)}</span>`;
  const teams = m.teams
    .map((t) => `<span class="team${t.winner ? ' won' : ''}"><span class="team-id">${crestHTML(t)}<span class="team-name">${esc(t.name)}</span></span><span class="team-score">${m.state === 'pre' ? '' : esc(t.score)}</span></span>`)
    .join('');
  const note = m.note && m.state !== 'pre' && !/^(live|result|final)$/i.test(m.note) ? `<span class="match-note">${esc(m.note)}</span>` : '';
  const league = showLeague ? `<span class="match-league">${esc(m.league)}</span>` : '';
  const inner = `<span class="match-status">${status}</span><span class="match-teams">${teams}${note}${league}</span>`;
  if (button) return `<li class="match is-${m.state}"><button type="button" class="match-link" data-show="${esc(m.id)}">${inner}</button></li>`;
  return `<li class="match is-${m.state}" data-id="${esc(m.id)}">${m.link ? `<a class="match-link" href="${esc(m.link)}" rel="noopener">${inner}</a>` : `<div class="match-link">${inner}</div>`}</li>`;
}

// Front page: a few games, grouped under their sport.
export function homeHTML(all: Match[]): string {
  const list = headlineMatches(all, 3);
  if (!list.length) return '<p class="empty">No games right now.</p>';
  return SPORTS.filter((s) => list.some((m) => m.sport === s))
    .map((s) => `<h3 class="sport-head">${esc(s)}</h3><ul class="matches">${list.filter((m) => m.sport === s).map((m) => matchHTML(m, { league: true })).join('')}</ul>`)
    .join('');
}
