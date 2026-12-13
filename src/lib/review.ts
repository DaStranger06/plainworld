// "Due back": spaced review for guides you have learned, kept only in this browser (localStorage pw-review).
// Testing yourself beats rereading (Roediger and Karpicke 2006; NN/g), and the gaps between tests should grow.
// Like a library loan, each learned guide comes back after 1, 3, 7, 16 and 35 days. Remembering it moves it a step on;
// forgetting sends it back to tomorrow.
const KEY = 'pw-review';
export const STEPS = [1, 3, 7, 16, 35];
const DAY = 86_400_000;
export type Loan = { step: number; due: number };
type Book = Record<string, Loan>;

const read = (): Book => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const write = (b: Book) => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* storage off */ } };
// Due at the start of the local day, so a guide learned at 23:00 is not due at 23:00 tomorrow but all of tomorrow.
const dayStart = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };

export function lend(url: string, now = Date.now()) { const b = read(); if (!b[url]) { b[url] = { step: 0, due: dayStart(now) + STEPS[0] * DAY }; write(b); } }
export function unlend(url: string) { const b = read(); delete b[url]; write(b); }
export function loan(url: string): Loan | undefined { return read()[url]; }
export function dueList(now = Date.now()): [string, Loan][] { return Object.entries(read()).filter(([, l]) => l.due <= now).sort((a, b) => a[1].due - b[1].due); }
export function allLoans(): [string, Loan][] { return Object.entries(read()).sort((a, b) => a[1].due - b[1].due); }
/** remembered: next, longer gap (after the last step the guide stays on a 35-day loop). forgot: back to tomorrow. */
export function returned(url: string, remembered: boolean, now = Date.now()) {
  const b = read(); const l = b[url] ?? { step: 0, due: now };
  const step = remembered ? Math.min(l.step + 1, STEPS.length - 1) : 0;
  b[url] = { step, due: dayStart(now) + STEPS[step] * DAY }; write(b);
  return b[url];
}
export const stampDate = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
