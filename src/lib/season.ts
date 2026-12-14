// Which season the visitor is in, from where they are (their time zone's city, or their own position when the
// browser already allows it). Bangladesh keeps six seasons on the revised Bangla calendar (2019): each starts on a
// fixed Gregorian date. India keeps six ritus on its own dates. South and Southeast Asia get hot, rain and cool seasons.
// Everywhere else gets four meteorological seasons, flipped south of the equator, painted as a temperate valley.
// Sources: Banglapedia "Season"; Wikipedia "Seasons in Bangladesh"; Financial Express (2019 calendar revision).

import { ZONES } from '../data/zones.ts';

export type Scene = 'grishsho' | 'borsha' | 'shorot' | 'hemonto' | 'sheet' | 'boshonto' | 'winter' | 'spring' | 'summer' | 'autumn';
export type Season = { scene: Scene; name: string; en: string; place: string };

// [month (1-12), day, scene, local name, English]
type Start = [number, number, Scene, string, string];

const BANGLADESH: Start[] = [
  [2, 14, 'boshonto', 'Boshonto', 'spring'],
  [4, 14, 'grishsho', 'Grishsho', 'summer'],
  [6, 15, 'borsha', 'Borsha', 'monsoon'],
  [8, 16, 'shorot', 'Shorot', 'autumn'],
  [10, 17, 'hemonto', 'Hemonto', 'late autumn, the harvest'],
  [12, 16, 'sheet', 'Sheet', 'winter'],
];
const INDIA: Start[] = [
  [1, 15, 'sheet', 'Shishir', 'late winter'],
  [3, 15, 'boshonto', 'Vasant', 'spring'],
  [5, 15, 'grishsho', 'Grishm', 'summer'],
  [7, 15, 'borsha', 'Varsha', 'monsoon'],
  [9, 15, 'shorot', 'Sharad', 'autumn'],
  [11, 15, 'hemonto', 'Hemant', 'late autumn'],
];
const MONSOON_ASIA: Start[] = [
  [3, 1, 'grishsho', 'Hot season', 'hot season'],
  [6, 1, 'borsha', 'Rainy season', 'monsoon'],
  [11, 1, 'sheet', 'Cool season', 'cool season'],
];
const NORTH: Start[] = [
  [3, 1, 'spring', 'Spring', 'spring'],
  [6, 1, 'summer', 'Summer', 'summer'],
  [9, 1, 'autumn', 'Autumn', 'autumn'],
  [12, 1, 'winter', 'Winter', 'winter'],
];
const SOUTH: Start[] = [
  [3, 1, 'autumn', 'Autumn', 'autumn'],
  [6, 1, 'winter', 'Winter', 'winter'],
  [9, 1, 'spring', 'Spring', 'spring'],
  [12, 1, 'summer', 'Summer', 'summer'],
];
const MONSOON_SOUTH: Start[] = [
  [5, 1, 'sheet', 'Cool season', 'cool season'],
  [9, 1, 'grishsho', 'Hot season', 'hot season'],
  [12, 1, 'borsha', 'Rainy season', 'rainy season'],
];

/** Where a time zone's main city is: [latitude, longitude, country code], or null for an unknown zone. */
let zoneMap: Map<string, [number, number, string]> | null = null;
export function zoneInfo(tz: string): [number, number, string] | null {
  if (!zoneMap) { zoneMap = new Map(); for (const row of ZONES.split(';')) { const [z, la, lo, cc] = row.split('|'); zoneMap.set(z, [Number(la), Number(lo), cc]); } }
  return zoneMap.get(tz) ?? null;
}

const MONSOON_COUNTRIES = /^(TH|VN|MM|KH|LA|PH|NP|LK|BT|MY|SG|ID|TL|BN)$/;

const pick = (table: Start[], m: number, d: number): Start => {
  // The last start on or before today; before the first start of the year, the year's last season still runs.
  let hit = table[table.length - 1];
  for (const s of table) if (m > s[0] || (m === s[0] && d >= s[1])) hit = s;
  return hit;
};

/** The season for a date, a time zone and (optionally) the visitor's own latitude. */
export function seasonFor(date: Date, timeZone: string, lat?: number): Season {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: timeZone || 'UTC', month: 'numeric', day: 'numeric' }).formatToParts(date);
  const m = Number(parts.find((p) => p.type === 'month')?.value), d = Number(parts.find((p) => p.type === 'day')?.value);
  const z = zoneInfo(timeZone); const la = lat ?? z?.[0] ?? 40; const cc = z?.[2] ?? '';
  let table = la < 0 ? SOUTH : NORTH, place = '';
  if (cc === 'BD') { table = BANGLADESH; place = 'Bangladesh'; }
  else if (cc === 'IN') { table = INDIA; place = 'India'; }
  else if (MONSOON_COUNTRIES.test(cc) || (Math.abs(la) < 23.5 && cc)) table = la < 0 ? MONSOON_SOUTH : MONSOON_ASIA;
  const [, , scene, name, en] = pick(table, m, d);
  return { scene, name, en, place };
}

