// Matchday: one big match in the two teams' colours, a short line-up, and folded lists.
// The line between the colours is the only chart on the page: it leans towards whoever is ahead.
// Pure functions, shared by the build and the browser (src/lib/matchday-client.ts).
import { usChannels, watchLink } from './watch.ts';
import { SPORTS, crestHTML, esc, initials, matchHTML, type Match, type Team } from './scores.ts';

// ---------- Colour ----------
type RGB = [number, number, number];
const INK: RGB = [15, 23, 34], WHITE: RGB = [255, 255, 255];
const parse = (s?: string): RGB | null => { const m = /^#?([0-9a-f]{6})$/i.exec(s ?? ''); return m ? ([0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) as RGB) : null; };
const hex = (c: RGB) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t) as RGB;
const lin = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c: RGB) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const contrastRGB = (a: RGB, b: RGB) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export const contrast = (a: string, b: string) => contrastRGB(parse(a)!, parse(b)!);
// Distance in OKLab, so "too alike" means alike to the eye.
const lab = (c: RGB) => {
  const [r, g, b] = c.map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const apart = (a: RGB, b: RGB) => { const x = lab(a), y = lab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const chroma = (c: RGB) => Math.hypot(lab(c)[1], lab(c)[2]);
export const distance = (a: string, b: string) => apart(parse(a)!, parse(b)!);

// Cricket feeds carry no national colours, or raw ones like pure blue, so the main sides get their usual shirt colour here.
const SHIRTS: Record<string, string> = {
  bangladesh: '00664a', india: '1b56a4', pakistan: '1c5a34', australia: 'f2c230', england: '1e3a6e', 'new zealand': '20242a', 'south africa': '1a6b4a',
  'sri lanka': '1d3f8f', 'west indies': '7a1f3d', afghanistan: '2a63b8', ireland: '2f8a57', zimbabwe: 'b8332c', netherlands: 'e2711d', scotland: '4a2f7a',
};
const side = (t: Team) => t.name.toLowerCase().replace(/ (women|w)$/, '');
const SPARE = ['1f2b4d', '6e2230', 'b63f22', 'e0a04e', '58788a', '4a3a63'];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export type Paint = { bg: string; ink: string };
const paint = (c: RGB): Paint => {
  const ink = contrastRGB(c, WHITE) >= contrastRGB(c, INK) ? WHITE : INK;
  // Mid tones can fail with both inks: move the background away from its text until it passes.
  let bg = c;
  for (let i = 0; i < 20 && contrastRGB(bg, ink) < 4.6; i++) bg = mix(bg, ink === WHITE ? INK : WHITE, 0.06);
  return { bg: hex(bg), ink: hex(ink) };
};
/** Two colours for a match: each team's own, settled a little, and never two that look the same. */
export function matchColors(home: Team, away: Team): [Paint, Paint] {
  const options = (t: Team, salt: number) => {
    const own = [SHIRTS[side(t)], t.color, t.alt].map(parse).filter((c): c is RGB => !!c);
    // White and near-white shirts read as an empty page, so the second colour goes first.
    own.sort((a, b) => Number(lum(a) > 0.82) - Number(lum(b) > 0.82));
    const at = hash(t.name) + salt;
    // Screen-pure blues need more settling than the rest.
    return [...own, ...SPARE.map((_, i) => parse(SPARE[(at + i) % SPARE.length])!)].map((c) => mix(c, INK, chroma(c) > 0.27 ? 0.4 : 0.2));
  };
  const h = paint(options(home, 0)[0]);
  const all = options(away, 1).map(paint);
  return [h, all.find((c) => distance(c.bg, h.bg) > 0.14) ?? all[0]];
}

// ---------- Which games ----------
const LEAGUES = ['Champions League', 'Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1', 'Europa League', 'FA Cup', 'League Cup', 'Conference League'];
// In cricket, games between the main national sides come before local leagues.
const rank = (m: Match) => { if (m.sport === 'Cricket') return m.teams.every((t) => SHIRTS[side(t)]) ? 0 : LEAGUES.length; const i = LEAGUES.indexOf(m.league); return i < 0 ? LEAGUES.length : i; };
const soon = (a: Match, b: Match) => a.date.localeCompare(b.date);
const late = (a: Match, b: Match) => b.date.localeCompare(a.date);

/** Scores and fixtures for one sport, without repeats. The live copy of a game wins. */
export function poolFor(scores: Match[], fixtures: Match[], sport: string, now: number): Match[] {
  const mine = scores.filter((m) => m.sport === sport);
  const seen = new Set(mine.map((m) => m.id));
  return [...mine, ...fixtures.filter((m) => m.sport === sport && !seen.has(m.id) && Date.parse(m.date) > now)];
}
/** At most five games: up to three live ones, then the next to start and the latest results in turn. */
export function lineup(pool: Match[], now: number, n = 5): Match[] {
  const live = pool.filter((m) => m.state === 'in').sort((a, b) => rank(a) - rank(b) || soon(a, b)).slice(0, 3);
  const pre = pool.filter((m) => m.state === 'pre');
  const near = pre.filter((m) => Date.parse(m.date) < now + 30 * 3600e3).sort((a, b) => rank(a) - rank(b) || soon(a, b));
  const next = [...near, ...pre.filter((m) => !near.includes(m)).sort(soon)];
  const done = pool.filter((m) => m.state === 'post').sort((a, b) => rank(a) - rank(b) || late(a, b));
  const out = [...live];
  while (out.length < n && (next.length || done.length)) {
    if (next.length) out.push(next.shift()!);
    if (out.length < n && done.length) out.push(done.shift()!);
  }
  return out;
}
export const canPick = (m: Match, now: number) => m.state === 'pre' && Date.parse(m.date) > now;

// ---------- The line ----------
const STEP: Record<string, number> = { Football: 7, 'Ice hockey': 6, Basketball: 0.8, 'American football': 0.8 };
export const LIMIT = 18;
/** Where the line sits, in per cent from the home side. 50 is level. */
export function split(m: Match, pick?: string): number {
  const [h, a] = m.teams;
  if (m.state === 'pre') return pick === h.name ? 50 + 14 : pick === a.name ? 50 - 14 : 50;
  const lead = /^\d+$/.test(h.score) && /^\d+$/.test(a.score) && STEP[m.sport] ? (Number(h.score) - Number(a.score)) * STEP[m.sport] : 0;
  const won = m.state === 'post' ? (h.winner ? 8 : a.winner ? -8 : 0) : 0;
  const by = won && Math.abs(lead) < 8 ? won : lead;
  return 50 + Math.max(-LIMIT, Math.min(LIMIT, by));
}

// ---------- Words ----------
/** "445 & 123/4 (38.2 ov)" -> "445 & 123/4": the overs are one tap away, in the list. */
export const shortScore = (s: string) => s.replace(/\s*\([^)]*\)/g, '').trim();
export function when(iso: string, now: number, zone?: string): string {
  const d = new Date(iso);
  if (isNaN(+d)) return '';
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: zone });
  const day = (t: Date) => t.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: zone });
  if (day(d) === day(new Date(now))) return `Today ${time}`;
  if (day(d) === day(new Date(now + 86400e3))) return `Tomorrow ${time}`;
  return `${day(d)}, ${time}`;
}
const PLAIN: Record<string, string> = { ht: 'Half time', halftime: 'Half time', ft: 'Full time', final: 'Final score', result: 'Final score', 'ft-pens': 'Decided on penalties', aet: 'After extra time', 'final/ot': 'Final, after overtime', 'final/so': 'Final, after a shootout' };
export function status(m: Match, now: number, zone?: string): string {
  if (m.state === 'pre') return Date.parse(m.date) > now ? when(m.date, now, zone) : 'About to start';
  if (m.state === 'in' && /^stumps$/i.test(m.detail)) return 'Play is over for today';
  const d = PLAIN[m.detail.toLowerCase()] ?? m.detail;
  if (m.state === 'post') return d || 'Final score';
  return !d || /^live$/i.test(d) ? 'Live' : `Live, ${d[0].toLowerCase()}${d.slice(1)}`;
}
const tileStatus = (m: Match, now: number, zone?: string) => {
  if (m.state === 'in') return m.detail && m.detail.length <= 5 ? m.detail : 'Live';
  if (m.state === 'post') return 'Ended';
  return when(m.date, now, zone).replace(/^Today /, '').replace(/^Tomorrow .*/, 'Tomorrow').replace(/^(\w+) .*/, '$1');
};
const spoken = (m: Match, now: number, zone?: string) => {
  const [h, a] = m.teams;
  return m.state === 'pre' ? `${h.name} against ${a.name}, ${status(m, now, zone)}` : `${h.name} ${h.score}, ${a.name} ${a.score}, ${status(m, now, zone)}`;
};

// ---------- Markup ----------
const vars = (m: Match, pick?: string) => {
  const [h, a] = matchColors(m.teams[0], m.teams[1]);
  return `--h:${h.bg};--hi:${h.ink};--a:${a.bg};--ai:${a.ink};--to:${split(m, pick)}%`;
};

/** The big match. Before kick-off each side is a button; after it, the sides just show the score. */
export function fieldHTML(m: Match, now: number, pick?: string): string {
  const open = canPick(m, now);
  // Both scores share one size, set by the longer one, so neither side looks more important than it is.
  const longest = Math.max(...m.teams.map((t) => shortScore(t.score).length));
  const size = longest <= 3 ? 'big' : longest <= 6 ? 'mid' : 'long';
  const side = (t: Team, cls: string) => {
    const sc = m.state === 'pre' ? '' : shortScore(t.score);
    const inner = `<span class="md-in"><span class="md-id">${t.logo ? crestHTML(t, 144) : ''}<span class="md-name">${esc(t.name)}</span></span>${sc ? `<span class="md-score is-${size}">${esc(sc)}</span>` : ''}</span>`;
    return open
      ? `<button type="button" class="md-side ${cls}" data-pick="${esc(t.name)}" aria-pressed="${pick === t.name}" aria-label="${esc(t.name)} to win">${inner}</button>`
      : `<div class="md-side ${cls}">${inner}</div>`;
  };
  const grip = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>';
  const seam = !open ? '' : m.sport === 'Football'
    ? `<button type="button" class="md-seam" data-pick="draw" aria-pressed="${pick === 'draw'}" aria-label="A draw">Draw</button>`
    : `<span class="md-seam" aria-hidden="true">${grip}</span>`;
  return `<div class="md-field is-${m.state}${open ? ' is-open' : ''}" data-id="${esc(m.id)}" style="${vars(m, pick)}" role="group" aria-label="${esc(m.teams[0].name)} against ${esc(m.teams[1].name)}">${side(m.teams[0], 'md-home')}${side(m.teams[1], 'md-away')}${seam}</div>`;
}

export type PickState = { p: string; res?: 'won' | 'lost' } | undefined;
export function captionHTML(m: Match, now: number, pick?: PickState, zone?: string): string {
  const note = m.note && m.state !== 'pre' && !/^(live|result|final)$/i.test(m.note) ? m.note : '';
  const name = pick && (pick.p === 'draw' ? 'a draw' : pick.p);
  const yours = canPick(m, now)
    ? name ? `You picked ${name}. Tap it again to undo.` : 'Who wins? Tap a side or pull the line.'
    : !name ? '' : pick!.res === 'won' ? `You picked ${name}, and got it right.` : pick!.res === 'lost' ? `You picked ${name}. Not this time.` : `You picked ${name}.`;
  const watch = watchLink(m, zone), tv = usChannels(m, zone);
  const links = (watch ? `<a class="md-watch" href="${esc(watch.href)}" rel="noopener">${esc(watch.label)}</a>` : '')
    + (m.link ? `<a href="${esc(m.link)}" rel="noopener">${m.state === 'in' ? 'Follow live on ESPN' : 'Match details on ESPN'}</a>` : '');
  return `<p class="md-status${m.state === 'in' ? ' is-live' : ''}">${esc(status(m, now, zone))}</p>`
    + `<p class="md-what">${esc(m.league)}${note ? `. ${esc(note)}` : ''}${tv ? `. ${esc(tv)}` : ''}</p>`
    + `<p class="md-yours" aria-live="polite">${esc(yours)}</p>`
    + (links ? `<p class="md-links">${links}</p>` : '');
}

export function tilesHTML(list: Match[], current: string, now: number, zone?: string): string {
  if (list.length < 2) return '';
  const half = (m: Match, t: Team, cls: string) => { const sc = m.state === 'pre' ? '' : shortScore(t.score); return `<span class="${cls}"><span>${esc(initials(t))}</span>${sc && sc.length <= 3 ? `<b>${esc(sc)}</b>` : ''}</span>`; };
  return list.map((m) => `<button type="button" class="md-tile" data-show="${esc(m.id)}" aria-pressed="${m.id === current}" aria-label="${esc(spoken(m, now, zone))}">`
    + `<span class="md-mini" style="${vars(m)}">${half(m, m.teams[0], 'mh')}${half(m, m.teams[1], 'ma')}</span>`
    + `<span class="md-when${m.state === 'in' ? ' is-live' : ''}">${esc(tileStatus(m, now, zone))}</span></button>`).join('');
}

/** Everything else, folded: results and the next 7 days, each grouped by competition. */
export function listsHTML(pool: Match[], open: ReadonlySet<string> = new Set()): string {
  const block = (key: string, title: string, ms: Match[]) => {
    if (!ms.length) return '';
    const leagues = new Map<string, Match[]>();
    for (const m of ms) leagues.set(m.league, [...(leagues.get(m.league) ?? []), m]);
    const groups = [...leagues.entries()].sort((a, b) => rank(a[1][0]) - rank(b[1][0]));
    const rows = (list: Match[]) => `<ul class="matches">${list.map((m) => matchHTML(m, { button: true })).join('')}</ul>`;
    const body = groups.length === 1
      ? `<h3 class="md-only">${esc(groups[0][0])}</h3>${rows(groups[0][1])}`
      : groups.map(([name, list]) => { const k = `${key}:${name}`; return `<details class="md-league" data-k="${esc(k)}"${open.has(k) ? ' open' : ''}><summary>${esc(name)}<span class="md-n">${list.length}</span></summary>${rows(list)}</details>`; }).join('');
    return `<details class="md-more" data-k="${key}"${open.has(key) ? ' open' : ''}><summary>${title}<span class="md-n">${ms.length}</span></summary><div class="md-body">${body}</div></details>`;
  };
  return block('results', 'Live and results', pool.filter((m) => m.state !== 'pre').sort((a, b) => Number(b.state === 'in') - Number(a.state === 'in') || late(a, b)))
    + block('next', 'Next 7 days', pool.filter((m) => m.state === 'pre').sort(soon));
}

export const sportsWith = (scores: Match[], fixtures: Match[]) => SPORTS.filter((s) => [...scores, ...fixtures].some((m) => m.sport === s));
