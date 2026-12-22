// The learning engine's pure parts: scheduling, the daily queue, accuracy and calibration.
// No storage and no DOM here, so tests/learn.test.ts can check every rule.
//
// Science behind the rules (see /learn/ and docs/learning.md):
// - Practice testing and spaced practice were the two techniques Dunlosky et al. (2013) rated most useful,
//   so every card asks you to recall before it shows, and the gaps between checks grow.
// - Gaps start at 1, 3, 7, 21 and 60 days and are stretched or shrunk per card by its "ease".
// - Wilson et al. (2019) found learning fastest at about 85% accuracy, in models, not classrooms.
//   We treat 85% as a starting target: below about 70% the next cards get easier, above about 95% harder.
// - Lally et al. (2010): a missed day barely matters to a habit, so nothing here ever punishes a gap.

export const STEPS = [1, 3, 7, 21, 60];
export const DAILY_CAP = 5; // never show more than five checks in a day, however many are waiting
export const DAY = 86_400_000;
export const TARGET = 0.85;

export type Grade = 'got' | 'partly' | 'notyet' | 'dunno';
export type Sure = 'sure' | 'guess' | undefined;
/** One recall attempt: time, grade, how sure the reader said they were. */
export type Try = { t: number; g: Grade; s?: Sure };
/** A card's place in the schedule. step indexes STEPS; ease stretches or shrinks the gap. */
export type CardState = { step: number; ease: number; due: number; tries: Try[] };

export const dayStart = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const dayKey = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function fresh(now: number): CardState {
  return { step: 0, ease: 1, due: dayStart(now) + STEPS[0] * DAY, tries: [] };
}

/**
 * After a check:
 * - got it: one step further, ease up a little (it was easy, so stretch the next gap).
 * - partly: stay on this step, ease down a little.
 * - not yet: back to tomorrow, ease down.
 * - I don't know yet: back to tomorrow, ease unchanged. Saying so costs nothing.
 */
export function schedule(c: CardState, g: Grade, now: number, s?: Sure): CardState {
  let { step, ease } = c;
  if (g === 'got') { step = Math.min(step + 1, STEPS.length - 1); ease = Math.min(1.5, ease + 0.1); }
  else if (g === 'partly') { ease = Math.max(0.7, ease - 0.05); }
  else if (g === 'notyet') { step = 0; ease = Math.max(0.7, ease - 0.15); }
  else { step = 0; }
  const gap = Math.max(1, Math.round(STEPS[step] * ease));
  const tries = [...c.tries, { t: now, g, ...(s ? { s } : {}) }].slice(-30);
  return { step, ease: Math.round(ease * 100) / 100, due: dayStart(now) + gap * DAY, tries };
}

/** How many checks the reader has already done today, across all cards. */
export function doneToday(states: Record<string, CardState>, now: number): number {
  const k = dayKey(now); let n = 0;
  for (const c of Object.values(states)) for (const t of c.tries) if (dayKey(t.t) === k) n++;
  return n;
}

/** Today's checks: due cards, oldest first, capped so the day never holds more than DAILY_CAP. */
export function queue(states: Record<string, CardState>, now: number, known?: (id: string) => boolean): string[] {
  const room = Math.max(0, DAILY_CAP - doneToday(states, now));
  return Object.entries(states)
    .filter(([id, c]) => c.due <= now && (!known || known(id)))
    .sort((a, b) => a[1].due - b[1].due)
    .slice(0, room)
    .map(([id]) => id);
}

const allTries = (states: Record<string, CardState>) => Object.values(states).flatMap((c) => c.tries).sort((a, b) => a.t - b.t);
const score = (g: Grade) => (g === 'got' ? 1 : g === 'partly' ? 0.5 : 0);

/** Share of recent checks that came back right (partly counts half). undefined until there are 3. */
export function accuracy(states: Record<string, CardState>, last = 10): number | undefined {
  const t = allTries(states).slice(-last);
  if (t.length < 3) return undefined;
  return t.reduce((a, x) => a + score(x.g), 0) / t.length;
}

/** easy after two misses in a row or when recent accuracy is well under target; hard after a run of wins. */
export function difficulty(recent: Grade[], acc?: number): 'easy' | 'normal' | 'hard' {
  const tail = recent.slice(-3);
  if (tail.length >= 2 && tail.slice(-2).every((g) => g === 'notyet' || g === 'dunno')) return 'easy';
  if (acc !== undefined && acc < 0.7) return 'easy';
  if (tail.length === 3 && tail.every((g) => g === 'got')) return 'hard';
  if (acc !== undefined && acc > 0.95 && recent.length >= 3) return 'hard';
  return 'normal';
}

/** Calibration: how often "sure" answers were right, and how often "guess" answers were. */
export function calibration(states: Record<string, CardState>) {
  const t = allTries(states);
  const pick = (s: Sure) => { const xs = t.filter((x) => x.s === s); return { n: xs.length, right: xs.filter((x) => x.g === 'got').length }; };
  return { sure: pick('sure'), guess: pick('guess') };
}

/** Ideas recalled from memory at least once, and how many were first recalled this calendar month and last. */
export function recalled(states: Record<string, CardState>, now: number) {
  const d = new Date(now);
  const mStart = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const lmStart = new Date(d.getFullYear(), d.getMonth() - 1, 1).getTime();
  const ids: string[] = []; let thisMonth = 0, lastMonth = 0;
  for (const [id, c] of Object.entries(states)) {
    const first = c.tries.find((x) => x.g === 'got'); if (!first) continue;
    ids.push(id);
    if (first.t >= mStart) thisMonth++; else if (first.t >= lmStart) lastMonth++;
  }
  return { ids, thisMonth, lastMonth };
}

/** Days this week (Monday start) with any learning. Rest days are simply not counted, never shown as misses. */
export function daysThisWeek(days: string[], now: number): number {
  const d = new Date(dayStart(now)); const back = (d.getDay() + 6) % 7;
  const mon = d.getTime() - back * DAY;
  const keys = new Set<string>(); for (let i = 0; i <= back; i++) keys.add(dayKey(mon + i * DAY + DAY / 2));
  return new Set(days.filter((k) => keys.has(k))).size;
}

/** Plain-words gap: "tomorrow", "in 3 days". */
export const later = (due: number, now: number) => { const n = Math.round((dayStart(due) - dayStart(now)) / DAY); return n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`; };

/** Week by week (Monday start), among checks where the reader said how sure they were:
 *  share they felt sure, and share they got right. Weeks with fewer than 3 such checks are left out. */
export function calibrationWeeks(states: Record<string, CardState>, now: number, weeks = 8) {
  const d = new Date(dayStart(now)); const mon = d.getTime() - ((d.getDay() + 6) % 7) * DAY;
  const out: { start: number; n: number; sure: number; right: number }[] = [];
  const tries = allTries(states).filter((t) => t.s);
  for (let w = weeks - 1; w >= 0; w--) {
    const start = dayStart(mon - w * 7 * DAY + DAY / 2); const end = dayStart(start + 7 * DAY + DAY / 2);
    const xs = tries.filter((t) => t.t >= start && t.t < end);
    if (xs.length < 3) continue;
    out.push({ start, n: xs.length, sure: xs.filter((t) => t.s === 'sure').length / xs.length, right: xs.filter((t) => t.g === 'got').length / xs.length });
  }
  return out;
}
