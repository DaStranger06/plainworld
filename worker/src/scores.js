// Live and recent scores from ESPN's public JSON feeds (no key, no cost; unofficial, so it can change).
// Shared by the Cloudflare Worker (/scores, refreshed every minute) and scripts/fetch-scores.mjs
// (a snapshot baked into the site at every hourly build, used when the Worker is unreachable).
// Only team names, logos, colours, scores and match status are kept. Every match links to ESPN for details.

const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
const HEADER = 'https://site.api.espn.com/apis/personalized/v2/scoreboard/header';

// One entry per competition. `header` sources list every current league for a sport (used for cricket,
// where tournaments change all the time); `board` sources are a single league's scoreboard.
export const SOURCES = [
  { sport: 'Football', kind: 'board', path: 'soccer/eng.1', league: 'Premier League' },
  { sport: 'Football', kind: 'board', path: 'soccer/eng.fa', league: 'FA Cup' },
  { sport: 'Football', kind: 'board', path: 'soccer/eng.league_cup', league: 'League Cup' },
  { sport: 'Football', kind: 'board', path: 'soccer/uefa.champions', league: 'Champions League' },
  { sport: 'Football', kind: 'board', path: 'soccer/uefa.europa', league: 'Europa League' },
  { sport: 'Football', kind: 'board', path: 'soccer/uefa.europa.conf', league: 'Conference League' },
  { sport: 'Football', kind: 'board', path: 'soccer/esp.1', league: 'La Liga' },
  { sport: 'Football', kind: 'board', path: 'soccer/ita.1', league: 'Serie A' },
  { sport: 'Football', kind: 'board', path: 'soccer/ger.1', league: 'Bundesliga' },
  { sport: 'Football', kind: 'board', path: 'soccer/fra.1', league: 'Ligue 1' },
  { sport: 'Football', kind: 'board', path: 'soccer/ksa.1', league: 'Saudi Pro League' },
  { sport: 'Football', kind: 'board', path: 'soccer/ind.1', league: 'Indian Super League' },
  { sport: 'Football', kind: 'board', path: 'soccer/usa.1', league: 'MLS' },
  { sport: 'Cricket', kind: 'header', sportKey: 'cricket', recentH: 72 }, // Tests last days, so keep results longer
  { sport: 'Basketball', kind: 'board', path: 'basketball/nba', league: 'NBA' },
  { sport: 'American football', kind: 'board', path: 'football/nfl', league: 'NFL' },
  { sport: 'Ice hockey', kind: 'board', path: 'hockey/nhl', league: 'NHL' },
];
export const SPORT_ORDER = ['Football', 'Cricket', 'Basketball', 'American football', 'Ice hockey'];

const RECENT_H = 36; // keep finished games this long
const AHEAD_H = 24; // and upcoming games starting within this window
const PER_LEAGUE = 12;

const str = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v)).trim().slice(0, 120);
const safeUrl = (u) => (typeof u === 'string' && /^https:\/\/(www\.)?espn(cricinfo)?\.(com|co\.uk|in|com\.au)\//.test(u) ? u : '');
// Team logos come from ESPN's image CDN only.
const safeLogo = (u) => (typeof u === 'string' && /^https:\/\/a\d?\.espncdn\.com\/[\w\-./]+\.(png|svg)$/i.test(u) ? u : '');
// Team colours are six hex digits; anything else is dropped.
const safeHex = (c) => (typeof c === 'string' && /^#?[0-9a-f]{6}$/i.test(c) ? c.replace('#', '').toLowerCase() : '');
const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');

function team(c) {
  const t = c.team ?? c;
  return {
    name: str(t.shortDisplayName || t.displayName || t.name),
    abbr: str(t.abbreviation),
    logo: safeLogo(t.logo || t.logos?.[0]?.href),
    score: str(c.score?.displayValue ?? c.score),
    winner: c.winner === true,
    home: c.homeAway === 'home',
    color: safeHex(t.color),
    alt: safeHex(t.alternateColor),
  };
}

// Normalise one event from either feed shape.
function normalise(ev, sport, league) {
  const comp = ev.competitions?.[0] ?? ev;
  const st = ev.status?.type ?? ev.fullStatus?.type ?? {};
  let state = ['pre', 'in', 'post'].includes(st.state) ? st.state : ['pre', 'in', 'post'].includes(ev.status) ? ev.status : '';
  // Cricket feeds mark a match "in" on match day before the first ball ("Starts at 10:00 local time").
  if (state === 'in' && /^starts at/i.test(ev.fullStatus?.summary ?? '')) state = 'pre';
  if (!state || st.name === 'STATUS_POSTPONED' || st.name === 'STATUS_CANCELED') return null;
  const teams = (comp.competitors ?? []).slice(0, 2).map(team);
  if (teams.length !== 2 || !teams[0].name || !teams[1].name) return null;
  // Home team first ("Arsenal v Spurs"), when the feed says which is home.
  if (teams.some((t) => t.home)) teams.sort((a, b) => Number(b.home) - Number(a.home));
  // National channels, for the US leagues only: ESPN lists no others.
  const tv = (Array.isArray(comp.broadcasts) ? comp.broadcasts : []).filter((b) => b?.market === 'national').flatMap((b) => (Array.isArray(b.names) ? b.names : [])).map(str).filter(Boolean).slice(0, 3);
  const link = safeUrl(ev.link) || safeUrl(ev.links?.find?.((l) => l.rel?.includes('summary') || l.rel?.includes('gamecast'))?.href) || safeUrl(ev.links?.[0]?.href);
  return {
    id: str(ev.id),
    sport,
    league: str(league),
    date: str(ev.date),
    state,
    detail: str(st.shortDetail || st.detail || ev.summary),
    note: str(ev.fullStatus?.summary || ev.note || ''),
    teams,
    link,
    ...(tv.length && state !== 'post' ? { tv } : {}),
  };
}

async function getJSON(url, fetchImpl) {
  const r = await fetchImpl(url, { headers: { accept: 'application/json', 'user-agent': 'Mozilla/5.0 (compatible; PlainworldScores/1.0)' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

async function fromSource(s, now, fetchImpl, offsets = [-1, 0]) {
  if (s.kind === 'header') {
    const data = await getJSON(`${HEADER}?sport=${s.sportKey}&lang=en&region=gb`, fetchImpl);
    const out = [];
    for (const sp of data.sports ?? []) for (const lg of sp.leagues ?? []) for (const ev of lg.events ?? []) {
      // Skip events with no named competition: these are minor domestic games.
      if (!(lg.shortName || lg.name)) continue;
      const m = normalise(ev, s.sport, lg.shortName || lg.name);
      if (m) out.push(m);
    }
    return out;
  }
  // The scoreboard takes one day at a time (date ranges are rejected).
  const days = offsets.map((d) => ymd(new Date(now + d * 86400e3)));
  const got = await Promise.allSettled(days.map((d) => getJSON(`${SITE}/${s.path}/scoreboard?dates=${d}`, fetchImpl)));
  if (got.every((g) => g.status === 'rejected')) throw got[0].reason;
  return got.flatMap((g) => (g.status === 'fulfilled' ? g.value.events ?? [] : [])).map((ev) => normalise(ev, s.sport, s.league)).filter(Boolean);
}

const rank = { in: 0, post: 1, pre: 2 };

export async function collectScores({ now = Date.now(), fetchImpl = fetch } = {}) {
  const results = await Promise.allSettled(SOURCES.map((s) => fromSource(s, now, fetchImpl)));
  const failed = results.filter((r) => r.status === 'rejected').length;
  const seen = new Set();
  const matches = [];
  for (const [i, r] of results.entries()) {
    if (r.status !== 'fulfilled') continue;
    const recentH = SOURCES[i].recentH ?? RECENT_H;
    const perLeague = {};
    for (const m of r.value) {
      const t = Date.parse(m.date);
      if (!Number.isFinite(t)) continue;
      if (m.state === 'post' && now - t > recentH * 3600e3) continue;
      if (m.state === 'pre' && (t - now > AHEAD_H * 3600e3 || now - t > 6 * 3600e3)) continue;
      const key = m.id || `${m.teams[0].name}-${m.teams[1].name}-${m.date}`;
      if (seen.has(key)) continue;
      perLeague[m.league] = (perLeague[m.league] ?? 0) + 1;
      if (perLeague[m.league] > PER_LEAGUE) continue;
      seen.add(key);
      matches.push(m);
    }
  }
  matches.sort((a, b) =>
    SPORT_ORDER.indexOf(a.sport) - SPORT_ORDER.indexOf(b.sport) ||
    rank[a.state] - rank[b.state] ||
    (a.state === 'pre' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
  return { updated: new Date(now).toISOString(), source: 'ESPN', failed, matches };
}

// Fixtures: games not yet started over the next `days` days, for every competition. Used at build time
// (hourly), not by the Worker, because it needs many more requests than the Worker's free plan allows.
export async function collectFixtures({ now = Date.now(), days = 7, fetchImpl = fetch } = {}) {
  const offsets = Array.from({ length: days + 1 }, (_, i) => i);
  const results = await Promise.allSettled(SOURCES.map((s) => fromSource(s, now, fetchImpl, offsets)));
  const seen = new Set();
  const matches = [];
  for (const r of results) {
    if (r.status !== 'fulfilled') continue;
    for (const m of r.value) {
      const t = Date.parse(m.date);
      if (m.state !== 'pre' || !Number.isFinite(t) || t < now - 3600e3 || t > now + days * 86400e3) continue;
      const key = m.id || `${m.teams[0].name}-${m.teams[1].name}-${m.date}`;
      if (seen.has(key)) continue;
      seen.add(key);
      matches.push(m);
    }
  }
  matches.sort((a, b) => SPORT_ORDER.indexOf(a.sport) - SPORT_ORDER.indexOf(b.sport) || a.date.localeCompare(b.date));
  return { updated: new Date(now).toISOString(), failed: results.filter((r) => r.status === 'rejected').length, matches };
}
