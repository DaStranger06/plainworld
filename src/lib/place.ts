// Where a reader stopped in a guide, so the page can offer to take them back there.
// Kept only in this browser (localStorage "pw-place"). Resume.astro reads it before the page is painted.
export type Places = Record<string, { id: string; at: number }>;
export const KEY = 'pw-place';
export const DWELL = 3000; // ms on one section before it counts, so flinging past a section is not reading it
export const KEEP = 40;    // guides remembered; the oldest go first

/** The section being read: the last heading above the reading line. -1 above the first heading. */
export function sectionAt(tops: number[], line: number): number {
  let at = -1;
  tops.forEach((t, i) => { if (t <= line) at = i; });
  return at;
}

/** What to remember now. Above the text nothing changes; the first section is barely a start; the end clears the place. */
export function nextPlaces(places: Places, url: string, ids: string[], at: number, ended: boolean, now: number): Places {
  if (!ended && at < 0) return places;
  const { [url]: _, ...rest } = places;
  if (ended || at === 0 || !ids[at]) return rest;
  const newest = Object.entries(rest).sort((a, b) => b[1].at - a[1].at).slice(0, KEEP - 1);
  return Object.fromEntries([[url, { id: ids[at], at: now }], ...newest]);
}

export function readPlaces(): Places {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; }
}
export function keepPlaces(p: Places) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage off */ } }
