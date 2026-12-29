// A small feed that learns only from how long you stay on each post (How social media algorithms decide what you see).

export interface Topic { name: string; on: string; hex: string; facts?: number[]; lines?: string[] }
// Facts are places in FACTS (src/data/daily.ts), where each has its source. The arguments are opinions written for this page.
// Colours are Wada's, the same ones the Arcade uses (src/data/games/worlds.ts); black ink reads on all five.
export const TOPICS: Topic[] = [
  { name: 'Animals', on: 'animals', hex: '#a7d4e4', facts: [17, 49, 62, 66, 68, 69, 83, 93] },
  { name: 'Space', on: 'space', hex: '#ebd3a2', facts: [16, 52, 58, 77, 78, 97] },
  { name: 'Food', on: 'food', hex: '#fcb315', facts: [92, 96, 108, 120, 121, 123] },
  { name: 'Machines', on: 'machines', hex: '#f8b6ba', facts: [71, 73, 84, 132, 134, 124] },
  { name: 'Arguments', on: 'arguments', hex: '#f48067', lines: [
    'People who recline their seat on a short flight are selfish.', 'Putting the milk in first ruins a good cup of tea.', 'A voice note over one minute should have been a call.',
    'Turning up early is just as rude as turning up late.', 'Film trailers give away the whole story these days.', 'Nobody has ever really needed to press “reply all”.',
  ] },
];
export const INK = '#111314';
export const FIRST = TOPICS.length, NEXT = 6, ALL = FIRST + NEXT;
/** Longest pause that counts. After this the reader has probably looked away. */
export const CAP = 20;

export function shuffle<T>(list: T[], rnd: () => number = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export interface Seen { topic: number; secs: number }
/** Topics by average pause, longest first. A tie goes to the one seen first. */
export function rank(seen: Seen[]): number[] {
  const sum = new Map<number, [number, number]>();
  for (const { topic, secs } of seen) { const s = sum.get(topic) ?? [0, 0]; sum.set(topic, [s[0] + secs, s[1] + 1]); }
  return [...sum].map(([topic, [t, n]]) => ({ topic, avg: t / n })).sort((a, b) => b.avg - a.avg).map((x) => x.topic);
}
/** What the feed serves after one post on each topic: three of the longest pause, two of the second, one of the third. */
export const serve = (seen: Seen[]): number[] => { const [a, b, c] = rank(seen); return [a, b, a, c, b, a]; };

export const secs = (n: number) => `${n.toFixed(1)} s`;
/** What it worked out, in words. */
export function found(first: Seen[]): string {
  const top = rank(first)[0], long = first.find((s) => s.topic === top)!, on = TOPICS[top].on;
  const others = first.filter((s) => s !== long).map((s) => s.secs), close = long.secs < Math.max(...others) * 1.25;
  return `It was timing you. You stayed longest on ${on}, ${long.secs.toFixed(1)} seconds${close ? ', by a hair' : ''}, so it gave you three more.`;
}

// Mozilla Foundation, "Does this button work?", 20 September 2022: YouTube, volunteers with a browser add-on.
// Share of unwanted recommendations each control prevented, compared with pressing nothing.
export interface Control { label: string; stops: number }
export const CONTROLS: Control[] = [
  { label: 'Dislike', stops: 12 }, { label: 'Not interested', stops: 11 },
  { label: 'Remove from watch history', stops: 29 }, { label: 'Don’t recommend channel', stops: 43 },
];
export const BEST = CONTROLS.reduce((a, b) => (b.stops > a.stops ? b : a));
/** What a control did to 100 unwanted posts. */
export const outcome = (c: Control) => `${c.label}: ${c.stops} of 100 stopped, ${100 - c.stops} still came.${c === BEST ? ' That was the best of the four.' : ''}`;
/** Which of the 100 fall, in a fixed scattered order, so a stronger control always clears the same ones and more. */
export const FALL = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100);
