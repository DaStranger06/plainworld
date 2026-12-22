// Pick the winner: before a game starts, choose who you think will win (or a draw in football).
// Picks stay in this browser (localStorage pw-picks). Once the result is in, the match shows whether you were right,
// and Matchday keeps a running tally.
import type { Match } from './scores.ts';

export type Pick = { p: string; t: string; d: string; sport: string; res?: 'won' | 'lost' };
const KEY = 'pw-picks';
const load = (): Record<string, Pick> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const save = (all: Record<string, Pick>) => {
  // Keep the newest 300 picks.
  const ids = Object.keys(all).sort((a, b) => all[b].d.localeCompare(all[a].d)).slice(0, 300);
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(ids.map((i) => [i, all[i]])))); } catch {}
};

export const getPick = (id: string): Pick | undefined => load()[id];

/** Save a pick, or clear it with null. */
export function setPick(m: Match, choice: string | null) {
  const all = load();
  if (choice === null) delete all[m.id];
  else all[m.id] = { p: choice, t: m.teams.map((t) => t.name).join(' v '), d: m.date, sport: m.sport };
  save(all);
}

/** Settle picks for finished games. */
export function settlePicks(matches: Match[]) {
  const all = load();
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
}

export function tallyText(): string {
  const all = Object.values(load());
  const done = all.filter((p) => p.res), open = all.length - done.length;
  if (done.length) return `Your picks: ${done.filter((p) => p.res === 'won').length} of ${done.length} right${open ? `, ${open} waiting` : ''}`;
  return open ? `${open} pick${open > 1 ? 's' : ''} waiting for a result` : '';
}
