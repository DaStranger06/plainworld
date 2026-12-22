// Everything Sekai knows about your learning, kept only in this browser (localStorage "pw-learn").
// Nothing is sent anywhere. Stash has Export and Delete everything.
import { fresh, schedule, queue, dayKey, dayStart, DAY, STEPS, type CardState, type Grade, type Sure } from './learn-core';

/** A recall card, built at deploy time from a guide or explainer (src/pages/cards.json.ts). */
export type Card = {
  id: string; // `${url}#gist`, `${url}#q0` ...
  u: string; // source page path
  t: string; // source title
  c: string; // Basics category key, or "news"
  p: string; // the question
  a: string[]; // model answer, one point per line
  w?: string; // why it is true (the worked explanation)
  o?: string[]; // options, for the easier multiple-choice fallback
  k?: number; // index of the right option
};

type Store = {
  v: 1;
  cards: Record<string, CardState>;
  srcs: Record<string, number>; // pages you learned, and when
  days: string[]; // local dates with any learning
  worth: { t: number; a: 'yes' | 'somewhat' | 'no'; r?: string; where: string }[];
  conf: Record<string, { b?: number; a?: number }>; // confidence before and after a guide, 1 to 4
  today?: { d: string; done: string[]; peek?: boolean }; // Today's three
};

const KEY = 'pw-learn';
const empty = (): Store => ({ v: 1, cards: {}, srcs: {}, days: [], worth: [], conf: {} });

export function load(): Store {
  let s: Store;
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? 'null'); s = v && v.v === 1 ? { ...empty(), ...v } : empty(); } catch { s = empty(); }
  // Guides learned under the old guide-level "Due back" (pw-review) keep their next date.
  try {
    const old = JSON.parse(localStorage.getItem('pw-review') ?? 'null') as Record<string, { due: number }> | null;
    if (old && typeof old === 'object') {
      for (const [u, l] of Object.entries(old)) if (!s.srcs[u]) s.srcs[u] = Math.min(Date.now(), (l.due ?? Date.now()) - DAY);
      localStorage.removeItem('pw-review'); save(s);
    }
  } catch { /* ignore */ }
  return s;
}
export function save(s: Store) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage off or full */ } }

const markDay = (s: Store, now: number) => { const k = dayKey(now); if (!s.days.includes(k)) s.days = [...s.days, k].slice(-400); };

/** Learned a page: its cards come back from tomorrow. */
export function enroll(url: string, now = Date.now()) { const s = load(); if (!s.srcs[url]) { s.srcs[url] = now; markDay(s, now); save(s); } }
export function unenroll(url: string) {
  const s = load(); delete s.srcs[url];
  for (const id of Object.keys(s.cards)) if (id.startsWith(url + '#')) delete s.cards[id];
  save(s);
}
export const enrolled = (url: string) => !!load().srcs[url];

/** Give every card from a learned page a place in the schedule. Run after cards.json loads. */
export function sync(cards: Card[]) {
  const s = load(); let changed = false; const nth: Record<string, number> = {};
  // A page's cards come back one a day, not all at once: day 1, 2, 3... after it was learned.
  for (const c of cards) {
    if (!s.srcs[c.u]) continue;
    const i = (nth[c.u] = (nth[c.u] ?? -1) + 1);
    if (!s.cards[c.id]) { s.cards[c.id] = fresh(s.srcs[c.u] + i * DAY); changed = true; }
  }
  if (changed) save(s);
  return s;
}

/** Add one card now (Today's three adds the story you just read). */
export function addCard(id: string, now = Date.now()) { const s = load(); if (!s.cards[id]) { s.cards[id] = fresh(now); save(s); } }

export function answer(id: string, g: Grade, sure?: Sure, now = Date.now()) {
  const s = load(); const c = s.cards[id] ?? fresh(now);
  s.cards[id] = schedule(c, g, now, sure); markDay(s, now); save(s);
  return s.cards[id];
}

/** The next date any card from this page comes back. */
export function nextDue(url: string): number | undefined {
  const s = load(); let best: number | undefined;
  for (const [id, c] of Object.entries(s.cards)) if (id.startsWith(url + '#')) best = best === undefined ? c.due : Math.min(best, c.due);
  if (best === undefined && s.srcs[url]) best = dayStart(s.srcs[url]) + STEPS[0] * DAY;
  return best;
}

export const todayQueue = (known?: (id: string) => boolean, now = Date.now()) => queue(load().cards, now, known);

export function setConf(url: string, when: 'b' | 'a', v: number) { const s = load(); s.conf[url] = { ...s.conf[url], [when]: v }; save(s); }
/** Record an answer; a reason added a moment later attaches to that same answer. */
export function worth(a: 'yes' | 'somewhat' | 'no', where: string, r?: string) {
  const s = load(); const last = s.worth[s.worth.length - 1];
  if (r !== undefined && last && last.where === where && last.a === a && !last.r && Date.now() - last.t < 3_600_000) { if (r) last.r = r.slice(0, 300); }
  else s.worth = [...s.worth, { t: Date.now(), a, where, ...(r ? { r: r.slice(0, 300) } : {}) }].slice(-200);
  save(s);
}
export function touchDay(now = Date.now()) { const s = load(); markDay(s, now); save(s); }

export function today(now = Date.now()) {
  const s = load(); const d = dayKey(now);
  return s.today?.d === d ? s.today : { d, done: [] as string[] };
}
export function setToday(t: { d: string; done: string[]; peek?: boolean }) { const s = load(); s.today = t; markDay(s, Date.now()); save(s); }

/** Cards live in one static file; fetched once per page view. */
let cache: Promise<Card[]> | undefined;
export function cards(): Promise<Card[]> {
  const base = (document.querySelector<HTMLAnchorElement>('a.brand')?.pathname ?? '/').replace(/\/$/, '');
  cache ??= fetch(`${base}/cards.json`).then((r) => (r.ok ? r.json() : [])).catch(() => []);
  return cache;
}

/** Every Sekai key in this browser, for Export and Delete everything on Stash. */
export const ourKeys = () => { const ks: string[] = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('pw-')) ks.push(k); } return ks; };
