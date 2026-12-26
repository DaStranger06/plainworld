// A crowd of 1,000 that shows what a headline's percentage means (How to read numbers in the news).
export const COLS = 40, ROWS = 25, ALL = COLS * ROWS, W = 10, H = 12.5;

export interface Story { unit: 'person' | 'plane'; headline: string; ask: string; was: string; before: number; after: number; pct: number; plain: string; why: string; note: string }
// Figures, each checked at its source on 26 December 2026. The headlines are written for this page, not quoted.
export const STORIES: Story[] = [
  // University of Reading: 17.7 hours a year in 1979, 27.4 in 2020, at a typical point. Out of 8,766 hours: 2.0 and 3.1 in 1,000.
  { unit: 'plane', headline: 'Severe turbulence up 55%', ask: 'Over the North Atlantic, 2 hours in every 1,000 had severe turbulence in 1979. How many by 2020?', was: 'in 1979', before: 2, after: 3, pct: 55,
    plain: '3 rough hours in 1,000, up from 2', why: 'A rise of 55% on something rare is still rare.', note: 'At a typical point in the sky, all year round. University of Reading, 2023.' },
  // Cancer Research UK: 56 per 1,000 of those eating the least, 66 of those eating the most, "around a 17 per cent higher risk".
  { unit: 'person', headline: 'Processed meat raises bowel cancer risk by 17%', ask: 'Of 1,000 people who eat the least, 56 get bowel cancer in their lives. How many of 1,000 who eat the most?', was: 'who eat the least', before: 56, after: 66, pct: 17,
    plain: '66 people in 1,000, up from 56', why: 'That is a real difference, and most people in both groups never get it.', note: 'UK figures. Cancer Research UK, 2015.' },
  // CDC: up to 9 in 10 unprotected people close to a case catch it; about 3 in 100 with two doses do if exposed.
  { unit: 'person', headline: 'Measles vaccine cuts your risk by 97%', ask: 'Put 1,000 unprotected people near measles and up to 900 catch it. How many after two doses?', was: 'without it', before: 900, after: 30, pct: -97,
    plain: '30 people in 1,000, down from 900', why: 'A big percentage of something common is a lot of people.', note: 'US Centers for Disease Control and Prevention.' },
];

const clamp = (n: number) => Math.max(0, Math.min(ALL, Math.round(n)));
/** How many in 1,000 after a change of pct percent. Over is true when the sum passes the whole crowd. */
export const change = (before: number, pct: number) => { const n = before * (1 + pct / 100); return { n: clamp(n), over: n > ALL, raw: n }; };
/** The outline round places from..to (counted from 0, to not included), row by row. */
export function area(from: number, to: number) {
  let d = '';
  for (let r = Math.floor(from / COLS); r * COLS < to; r++) {
    const a = Math.max(from, r * COLS) - r * COLS, b = Math.min(to, (r + 1) * COLS) - r * COLS;
    if (b > a) d += `M${a * W} ${r * H}H${b * W}V${(r + 1) * H}H${a * W}Z`;
  }
  return d;
}
/** Which number in the crowd stands at this point of the drawing, 1 to 1,000. */
export const placeAt = (x: number, y: number) => {
  const c = Math.max(0, Math.min(COLS - 1, Math.floor(x / W))), r = Math.max(0, Math.min(ROWS - 1, Math.floor(y / H)));
  return r * COLS + c + 1;
};
/** What to say about a guess. Never a score. */
export function reply(s: Story, guess: number) {
  const off = Math.abs(guess - s.after), near = off <= Math.max(1, Math.abs(s.after - s.before) * .15);
  return `${off === 0 ? `Yes, ${s.after}.` : near ? `Very close. It is ${s.after}.` : `You said ${guess}. It is ${s.after}.`} ${s.why}`;
}
/** The visitor's own headline, in words. */
export function own(before: number, pct: number) {
  const { n, over, raw } = change(before, pct);
  if (!pct) return 'No change. Move the second slider to what the headline says.';
  if (over) return `That would be more than everyone. A thing that happens to ${before} in 1,000 can't go up ${pct}%.`;
  const diff = Math.abs(n - before), way = pct > 0 ? 'more' : 'fewer';
  if (Math.abs(raw - before) < 1) return `Less than one ${way} in 1,000.`;
  return `${pct > 0 ? 'Up' : 'Down'} ${Math.abs(pct)}% means about ${diff} ${way} in 1,000.`;
}
