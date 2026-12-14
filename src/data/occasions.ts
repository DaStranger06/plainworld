// Days the home scene marks, for the visitor's own country (or everyone). Each adds a line beside the date and,
// where it fits, a touch in the live sky (src/lib/sky-fx.ts). Days of mourning or remembrance get quiet touches,
// never fireworks. Religious days follow moon sighting, so dates below are the expected ones and run for a few days
// to cover a day either side; add the next year's dates each December.
// Sources: UNESCO (International Mother Language Day); Bangladesh public holiday list (Victory Day, Independence Day,
// Pohela Boishakh, Ekushey); gov.uk (Remembrance Sunday, Bonfire Night); UAE Astronomy Centre via Khaleej Times
// (Eid 2027, expected); hindu-blog.com and drikpanchang.com (Durga Puja, Diwali 2027).

export type Fx = 'fireworks' | 'flags-bd' | 'flowers' | 'poppies' | 'bunting' | 'fairy' | 'diya' | '';
export interface Occasion {
  name: string;
  /** Countries (ISO codes from the visitor's time zone). Empty means everyone. */
  where: string[];
  /** Fixed yearly date [month, day], or exact start dates 'YYYY-MM-DD'. */
  on: [number, number] | string[];
  days?: number;
  /** What the sky does by day and by night. */
  day: Fx;
  night: Fx;
}

export const OCCASIONS: Occasion[] = [
  { name: 'New Year', where: [], on: [1, 1], day: '', night: 'fireworks' },
  { name: "New Year's Eve", where: [], on: [12, 31], day: '', night: 'fireworks' },
  { name: 'International Mother Language Day', where: [], on: [2, 21], day: 'flowers', night: 'flowers' },
  { name: 'Independence Day', where: ['BD'], on: [3, 26], day: 'flags-bd', night: 'fireworks' },
  { name: 'Pohela Boishakh, Bangla New Year', where: ['BD'], on: [4, 14], day: 'bunting', night: 'fairy' },
  { name: 'Victory Day', where: ['BD'], on: [12, 16], day: 'flags-bd', night: 'fireworks' },
  { name: 'Bonfire Night', where: ['GB'], on: [11, 5], day: '', night: 'fireworks' },
  { name: 'Armistice Day', where: ['GB', 'FR', 'BE', 'CA', 'AU', 'NZ'], on: [11, 11], day: 'poppies', night: 'poppies' },
  { name: 'Christmas', where: [], on: [12, 24], days: 3, day: '', night: 'fairy' },
  { name: 'Eid ul-Fitr', where: [], on: ['2027-03-09'], days: 3, day: 'bunting', night: 'fairy' },
  { name: 'Eid ul-Adha', where: [], on: ['2027-05-16'], days: 3, day: 'bunting', night: 'fairy' },
  { name: 'Durga Puja', where: ['BD', 'IN'], on: ['2027-10-05'], days: 5, day: 'bunting', night: 'fairy' },
  { name: 'Diwali', where: ['IN', 'NP', 'GB', 'LK', 'MY', 'SG', 'FJ', 'MU', 'TT', 'GY'], on: ['2027-10-29'], days: 1, day: '', night: 'diya' },
];

/** The occasion on a local date (y, m, d) for a country, if any. Country-specific days win over global ones. */
export function occasionOn(y: number, m: number, d: number, country: string): Occasion | null {
  const t = Date.UTC(y, m - 1, d);
  const hits = OCCASIONS.filter((o) => {
    if (o.where.length && !o.where.includes(country)) return false;
    const n = o.days ?? 1;
    const starts = Array.isArray(o.on) && typeof o.on[0] === 'string' ? (o.on as string[]).map((s) => Date.parse(s + 'T00:00:00Z')) : [Date.UTC(y, (o.on as [number, number])[0] - 1, (o.on as [number, number])[1]), Date.UTC(y - 1, (o.on as [number, number])[0] - 1, (o.on as [number, number])[1])];
    return starts.some((s) => t >= s && t < s + n * 86400000);
  });
  return hits.find((o) => o.where.length) ?? hits[0] ?? null;
}
