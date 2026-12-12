// Shared helpers for the games: a daily seed (same puzzles for everyone on a UTC day),
// best scores kept in this browser, tiny synthesised sounds and a haptic tick.

export const todayKey = () => new Date().toISOString().slice(0, 10);

/** Small fast seeded random generator (mulberry32). */
export function rng(seed: string | number) {
  let h = typeof seed === 'number' ? seed : 0;
  if (typeof seed === 'string') for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 2654435761);
  let a = h >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], r: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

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
export function finish(game: string, score: number, lower = false): boolean {
  const r = read(game);
  const better = r.best == null || (lower ? score < r.best : score > r.best);
  write(game, { best: better ? score : r.best, plays: (r.plays ?? 0) + 1, last: todayKey(), today: score });
  return better;
}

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
