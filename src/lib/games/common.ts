// Shared helpers for the games: a daily seed (same puzzles for everyone on a UTC day),
// best scores kept in this browser, tiny synthesised sounds and a haptic tick.

export const todayKey = () => new Date().toISOString().slice(0, 10);

import { rng, shuffle } from './rand.ts';
export { rng, shuffle };

/** Today's picks from a pool: the same for everyone on the same UTC day. */
export const dailyPick = <T,>(game: string, pool: T[], n: number) => shuffle(pool, rng(`${game}:${todayKey()}`)).slice(0, n);

type Rec = { best?: number; plays?: number; last?: string; today?: number; extra?: Record<string, unknown> };
const KEY = 'pw-games';
export function readAll(): Record<string, Rec> { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } }
export function read(game: string): Rec { return readAll()[game] ?? {}; }
export function write(game: string, rec: Rec) {
  try { const all = readAll(); all[game] = { ...all[game], ...rec }; localStorage.setItem(KEY, JSON.stringify(all)); } catch {}
}
/** Record a finished round. `lower` = lower is better (times). Returns whether it is a new best. */
export function finish(game: string, score: number, lower = false, daily = true): boolean {
  const r = read(game);
  const better = r.best == null || (lower ? score < r.best : score > r.best);
  // `today` keeps the first daily score, so the shared result is the honest first try.
  const first = daily && r.last !== todayKey();
  write(game, { best: better ? score : r.best, plays: (r.plays ?? 0) + 1, last: todayKey(), today: first ? score : r.today });
  markDay();
  return better;
}

/** Record a round that ended without a score (a lost puzzle): counts as played today, keeps the best. */
export function played(game: string, daily = true) {
  const r = read(game);
  write(game, { plays: (r.plays ?? 0) + 1, last: todayKey(), today: daily && r.last !== todayKey() ? -1 : r.today });
  markDay();
}

// ---------- no repeats ----------
/** Items this browser has not seen yet, shuffled. When fewer than `n` are left, the deck starts over
 *  (leaving out what was just shown) so a player never sees the same card twice in a row of decks. */
export function freshPick<T>(game: string, pool: T[], n: number, id: (t: T) => string): T[] {
  const r = read(game);
  const seen = new Set<string>(((r.extra?.seen as string[]) ?? []));
  let left = pool.filter((t) => !seen.has(id(t)));
  if (left.length < n) { const last = new Set(((r.extra?.lastDeal as string[]) ?? [])); seen.clear(); left = pool.filter((t) => !last.has(id(t))); }
  const out = shuffle(left, Math.random).slice(0, n);
  out.forEach((t) => seen.add(id(t)));
  write(game, { extra: { ...r.extra, seen: [...seen], lastDeal: out.map(id) } });
  return out;
}
/** Mark items as seen without dealing them (the shared daily set counts too). */
export function markSeen<T>(game: string, items: T[], id: (t: T) => string) {
  const r = read(game);
  const seen = new Set<string>(((r.extra?.seen as string[]) ?? []));
  items.forEach((t) => seen.add(id(t)));
  write(game, { extra: { ...r.extra, seen: [...seen] } });
}
/** Played today's shared set already? Then the game should open on a fresh set instead. */
export const playedToday = (game: string) => read(game).last === todayKey();

// ---------- streak ----------
/** Days with at least one game finished. Kept under the `_days` key. We show the total, which never
 *  resets: a streak that breaks punishes a missed day, and guilt is not why anyone should come back. */
export function markDay() {
  const d = read('_days'), t = todayKey();
  if (d.last === t) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const streak = d.last === y ? (d.today ?? 0) + 1 : 1;
  write('_days', { last: t, today: streak, best: Math.max(streak, d.best ?? 0), total: (d.total ?? d.today ?? 0) + 1 });
}
/** All the days you have played, in any order. */
export const daysPlayed = (): number => read('_days').total ?? read('_days').today ?? 0;
export function streak(): { now: number; best: number } {
  const d = read('_days'), t = todayKey(), y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const alive = d.last === t || d.last === y;
  return { now: alive ? d.today ?? 0 : 0, best: d.best ?? 0 };
}

// ---------- sharing ----------
/** Share a plain-text result: the phone's share sheet, or copy to the clipboard. Returns what happened. */
export async function shareText(text: string): Promise<'shared' | 'copied' | 'failed'> {
  const url = location.origin + location.pathname;
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text: `${text}\n${url}` }); return 'shared'; }
  } catch (e) { if ((e as Error).name === 'AbortError') return 'failed'; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); return 'copied'; } catch { return 'failed'; }
}
/** Wire a share button: label flips to "Copied" for a moment. */
export function shareButton(btn: HTMLButtonElement, text: () => string) {
  btn.onclick = async () => {
    const r = await shareText(text());
    if (r === 'copied') { const was = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = was), 1600); }
  };
}
export const dayLabel = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

// ---------- sound ----------
let ctx: AudioContext | null = null;
export const sound = {
  get on() { try { return localStorage.getItem('pw-games-sound') !== 'off'; } catch { return true; } },
  set on(v: boolean) { try { localStorage.setItem('pw-games-sound', v ? 'on' : 'off'); } catch {} },
};
function ac() {
  if (!sound.on) return null;
  try { ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch { return null; }
}
/** A short soft tone. */
export function tone(freq: number, ms = 90, type: OscillatorType = 'sine', gain = 0.08, when = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + ms / 1000 + 0.02);
}
/** A held tone you stop yourself (Morse sending). */
export function hold(freq = 620) {
  const c = ac(); if (!c) return () => {};
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.value = freq; o.type = 'sine';
  g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.07, c.currentTime + 0.006);
  o.connect(g).connect(c.destination); o.start();
  return () => { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.01); o.stop(t + 0.03); };
}
export const sfx = {
  tick: () => tone(1800, 18, 'square', 0.025),
  good: () => { tone(660, 120, 'triangle', 0.07); tone(990, 180, 'triangle', 0.06, 0.08); },
  bad: () => tone(196, 200, 'sine', 0.08),
  done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 220, 'triangle', 0.05, i * 0.09)),
};
export const buzz = (ms: number | number[] = 8) => { try { navigator.vibrate?.(ms); } catch {} };

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Wire the sound toggle in GameShell. */
export function soundToggle() {
  const b = document.querySelector<HTMLButtonElement>('[data-sound]');
  if (!b) return;
  const paint = () => { b.setAttribute('aria-pressed', String(sound.on)); b.querySelector('span')!.textContent = sound.on ? 'Sound on' : 'Sound off'; };
  b.addEventListener('click', () => { sound.on = !sound.on; paint(); if (sound.on) sfx.tick(); });
  paint();
}

/** Show the stored best in GameShell. */
export function showBest(game: string, fmt: (n: number) => string) {
  const el = document.querySelector<HTMLElement>('[data-best]');
  const r = read(game);
  if (el && r.best != null) { el.textContent = `Your best: ${fmt(r.best)}`; el.hidden = false; }
}

/** Time until the next UTC midnight, e.g. "5 h 12 min". */
export function untilTomorrow() {
  const now = new Date(); const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const m = Math.round((next - now.getTime()) / 60000);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}
