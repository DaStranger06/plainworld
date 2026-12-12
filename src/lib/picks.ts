// Pick the winner: before a game starts, tap who you think will win (or a draw in football).
// Picks stay in this browser (localStorage pw-picks). Once the result is in, the match shows whether you were right,
// and the Scores page keeps a running tally.
import type { Match } from './scores';

type Pick = { p: string; t: string; d: string; sport: string; res?: 'won' | 'lost' };
const KEY = 'pw-picks';
const load = (): Record<string, Pick> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const save = (all: Record<string, Pick>) => {
  // Keep the newest 300 picks.
  const ids = Object.keys(all).sort((a, b) => all[b].d.localeCompare(all[a].d)).slice(0, 300);
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(ids.map((i) => [i, all[i]])))); } catch {}
};
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
// Long club names shortened the way fans say them: "Tottenham Hotspur" -> "Tottenham", "Newcastle United" -> "Newcastle".
const GENERIC = new Set(['united', 'city', 'fc', 'hotspur', 'albion', 'athletic', 'rovers', 'wanderers', 'town', 'county', 'club', 'sc', 'cf', 'afc']);
const short = (n: string) => { if (n.length <= 14) return n; const w = n.split(' ').filter((x) => !GENERIC.has(x.toLowerCase().replace(/[^a-z]/g, '')) && x !== '&'); return w.length ? (w[0].length > 3 ? w[0] : w.slice(0, 2).join(' ')) : n; };

/** Settle picks for finished games. Returns the tally over everything settled. */
function settle(all: Record<string, Pick>, matches: Match[]) {
  let changed = false;
  for (const m of matches) {
    const pk = all[m.id];
    if (!pk || pk.res || m.state !== 'post') continue;
    const win = m.teams.find((t) => t.winner);
    const drew = !win && m.teams.length === 2 && m.teams[0].score !== '' && m.teams[0].score === m.teams[1].score;
    if (!win && !drew) continue;
    pk.res = (drew ? pk.p === 'draw' : pk.p === win!.name) ? 'won' : 'lost';
    changed = true;
  }
  if (changed) save(all);
  const done = Object.values(all).filter((p) => p.res);
  return { right: done.filter((p) => p.res === 'won').length, total: done.length, open: Object.values(all).filter((p) => !p.res).length };
}

export function decoratePicks(el: HTMLElement, matches: Match[], tallyEl?: HTMLElement | null) {
  const all = load();
  const byId = new Map(matches.map((m) => [m.id, m]));
  const tally = settle(all, matches);
  if (tallyEl) {
    tallyEl.textContent = tally.total ? `Your picks: ${tally.right} of ${tally.total} right${tally.open ? `, ${tally.open} waiting` : ''}` : tally.open ? `${tally.open} pick${tally.open > 1 ? 's' : ''} waiting for a result` : '';
    tallyEl.hidden = !tallyEl.textContent;
  }
  el.querySelectorAll<HTMLLIElement>('li.match[data-id]').forEach((li) => {
    const m = byId.get(li.dataset.id!);
    if (!m || m.teams.length !== 2) return;
    const pk = all[m.id];
    if (m.state === 'pre' && Date.parse(m.date) > Date.now()) {
      const opts = [m.teams[0].name, ...(m.sport === 'Football' ? ['draw'] : []), m.teams[1].name];
      const box = document.createElement('div');
      box.className = 'picks'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', `Pick the winner: ${m.teams[0].name} against ${m.teams[1].name}`);
      box.innerHTML = `<span class="picks-q">${pk ? 'Your pick' : 'Who wins?'}</span>` + opts.map((o) => `<button type="button" aria-pressed="${pk?.p === o}" data-o="${esc(o)}">${o === 'draw' ? 'Draw' : esc(short(o))}</button>`).join('');
      li.appendChild(box);
    } else if (pk && (m.state === 'in' || m.state === 'post')) {
      const chip = document.createElement('p');
      chip.className = `pick-chip ${pk.res ?? 'open'}`;
      const name = pk.p === 'draw' ? 'a draw' : short(pk.p);
      chip.textContent = pk.res === 'won' ? `You picked ${name}. Right.` : pk.res === 'lost' ? `You picked ${name}. Not this time.` : `You picked ${name}.`;
      li.appendChild(chip);
    }
  });
}

/** One listener per board: tapping a pick saves it and lights it at once. */
export function bindPicks(el: HTMLElement, getMatches: () => Match[], onChange: () => void) {
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.picks button');
    if (!b) return;
    const li = b.closest<HTMLLIElement>('li.match')!, id = li.dataset.id!;
    const m = getMatches().find((x) => x.id === id);
    if (!m) return;
    const all = load();
    if (all[id]?.p === b.dataset.o) delete all[id];
    else all[id] = { p: b.dataset.o!, t: m.teams.map((t) => t.name).join(' v '), d: m.date, sport: m.sport };
    save(all);
    li.querySelectorAll('.picks button').forEach((x) => x.setAttribute('aria-pressed', String(x === b && !!all[id])));
    const q = li.querySelector('.picks-q'); if (q) q.textContent = all[id] ? 'Your pick' : 'Who wins?';
    try { navigator.vibrate?.(8); } catch {}
    onChange();
  });
}
