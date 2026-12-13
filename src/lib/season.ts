// Which season the visitor is in, from their time zone alone (no location prompt, nothing sent anywhere).
// Bangladesh keeps six seasons on the revised Bangla calendar (2019): each starts on a fixed Gregorian date.
// India keeps six ritus on its own dates. South and Southeast Asia get hot, rain and cool seasons.
// Everywhere else gets four meteorological seasons, flipped south of the equator.
// Sources: Banglapedia "Season"; Wikipedia "Seasons in Bangladesh"; Financial Express (2019 calendar revision).

export type Scene = 'grishsho' | 'borsha' | 'shorot' | 'hemonto' | 'sheet' | 'boshonto' | 'maple';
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
  [3, 1, 'boshonto', 'Spring', 'spring'],
  [6, 1, 'grishsho', 'Summer', 'summer'],
  [9, 1, 'maple', 'Autumn', 'autumn'],
  [12, 1, 'sheet', 'Winter', 'winter'],
];
const SOUTH: Start[] = [
  [3, 1, 'maple', 'Autumn', 'autumn'],
  [6, 1, 'sheet', 'Winter', 'winter'],
  [9, 1, 'boshonto', 'Spring', 'spring'],
  [12, 1, 'grishsho', 'Summer', 'summer'],
];

const MONSOON_ZONES = /^Asia\/(Bangkok|Ho_Chi_Minh|Saigon|Yangon|Rangoon|Phnom_Penh|Vientiane|Manila|Kathmandu|Katmandu|Colombo|Thimphu)$/;
const SOUTH_ZONES = /^(Australia\/|Antarctica\/|Pacific\/(Auckland|Chatham|Fiji|Noumea|Tongatapu|Apia)|America\/(Argentina\/|Buenos_Aires|Santiago|Sao_Paulo|Montevideo|Asuncion|Punta_Arenas)|Africa\/(Johannesburg|Maputo|Harare|Windhoek|Gaborone|Maseru|Mbabane|Lusaka)|Indian\/(Mauritius|Reunion|Antananarivo)|Atlantic\/(Stanley|South_Georgia))/;

const pick = (table: Start[], m: number, d: number): Start => {
  // The last start on or before today; before the first start of the year, the year's last season still runs.
  let hit = table[table.length - 1];
  for (const s of table) if (m > s[0] || (m === s[0] && d >= s[1])) hit = s;
  return hit;
};

export function seasonFor(date: Date, timeZone: string): Season {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: timeZone || 'UTC', month: 'numeric', day: 'numeric' }).formatToParts(date);
  const m = Number(parts.find((p) => p.type === 'month')?.value), d = Number(parts.find((p) => p.type === 'day')?.value);
  let table = NORTH, place = '';
  if (timeZone === 'Asia/Dhaka') { table = BANGLADESH; place = 'Bangladesh'; }
  else if (timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta') { table = INDIA; place = 'India'; }
  else if (MONSOON_ZONES.test(timeZone)) table = MONSOON_ASIA;
  else if (SOUTH_ZONES.test(timeZone)) table = SOUTH;
  const [, , scene, name, en] = pick(table, m, d);
  return { scene, name, en, place };
}

export const ALL_SCENES: Scene[] = ['boshonto', 'grishsho', 'borsha', 'shorot', 'hemonto', 'sheet'];
export const SCENE_LABEL: Record<Scene, [string, string]> = {
  boshonto: ['Boshonto', 'spring'], grishsho: ['Grishsho', 'summer'], borsha: ['Borsha', 'monsoon'],
  shorot: ['Shorot', 'autumn'], hemonto: ['Hemonto', 'late autumn'], sheet: ['Sheet', 'winter'], maple: ['Autumn', 'autumn'],
};
