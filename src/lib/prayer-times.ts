// Prayer times, qibla and the Hijri date, worked out in the browser. Nothing is sent anywhere.
// The sun's position uses the same simplified NOAA/USNO formulas as ambient.ts (good to about a minute
// of time). Fajr and Isha follow the twilight angles of the calculation method most used in the
// visitor's region; Asr follows the shadow ratio (1 = Shafi'i, Maliki, Hanbali; 2 = Hanafi).
// Above about 48 degrees the sun may never get low enough in summer: then Fajr and Isha use the
// "angle-based" rule, a share of the night equal to angle / 60. Mosques differ, so the card says so.

export type Method = { id: string; name: string; fajr: number; isha: number | { after: number }; asr: 1 | 2 };
export const METHODS: Record<string, Method> = {
  mwl: { id: 'mwl', name: 'Muslim World League', fajr: 18, isha: 17, asr: 1 },
  karachi: { id: 'karachi', name: 'University of Islamic Sciences, Karachi', fajr: 18, isha: 18, asr: 2 },
  isna: { id: 'isna', name: 'Islamic Society of North America', fajr: 15, isha: 15, asr: 1 },
  egypt: { id: 'egypt', name: 'Egyptian General Authority of Survey', fajr: 19.5, isha: 17.5, asr: 1 },
  makkah: { id: 'makkah', name: 'Umm al-Qura, Makkah', fajr: 18.5, isha: { after: 90 }, asr: 1 },
  turkey: { id: 'turkey', name: 'Diyanet, Turkey', fajr: 18, isha: 17, asr: 1 },
};

/** The method most mosques in this country use (by ISO country code from the time zone). */
export function methodFor(country: string): Method {
  if (['BD', 'PK', 'IN', 'AF', 'NP', 'LK'].includes(country)) return METHODS.karachi;
  if (['US', 'CA'].includes(country)) return METHODS.isna;
  if (['EG', 'SD', 'LY', 'SY', 'LB', 'IQ', 'JO', 'PS'].includes(country)) return METHODS.egypt;
  if (['SA', 'YE', 'OM', 'BH', 'KW', 'QA', 'AE'].includes(country)) return METHODS.makkah;
  if (country === 'TR') return METHODS.turkey;
  return METHODS.mwl;
}

export const PRAYERS = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;
export type PrayerName = (typeof PRAYERS)[number];
export const ARABIC: Record<PrayerName, string> = { Fajr: 'الفجر', Sunrise: 'الشروق', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };

const RAD = Math.PI / 180;
const sin = (d: number) => Math.sin(d * RAD), cos = (d: number) => Math.cos(d * RAD), tan = (d: number) => Math.tan(d * RAD);
const asin = (x: number) => Math.asin(x) / RAD, acos = (x: number) => Math.acos(x) / RAD, atan2 = (y: number, x: number) => Math.atan2(y, x) / RAD;
const fix = (a: number, b: number) => ((a % b) + b) % b;

/** Sun declination and equation of time (hours) for a Julian day. */
function sun(jd: number) {
  const d = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * d, 360), q = fix(280.459 + 0.98564736 * d, 360);
  const L = fix(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360), e = 23.439 - 0.00000036 * d;
  const ra = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
  return { dec: asin(sin(e) * sin(L)), eqt: q / 15 - ra };
}

/**
 * Times for the calendar day `y-m-d` at lat/lon, as Date objects (show them in the visitor's own time zone).
 * The day is the one at that longitude, so pass the visitor's local date.
 */
export function prayerTimes(y: number, m: number, d: number, lat: number, lon: number, method: Method, asr: 1 | 2 = method.asr) {
  const jd = Date.UTC(y, m - 1, d) / 86400000 + 2440587.5 - lon / 360;
  // Each time is refined once with the sun's position at that time.
  const at = (h: number) => sun(jd + h / 24);
  const noon = (h: number) => fix(12 - at(h).eqt, 24);
  const hourAngle = (angle: number, h: number, ccw: boolean) => {
    const { dec } = at(h); const x = (-sin(angle) - sin(dec) * sin(lat)) / (cos(dec) * cos(lat));
    if (x < -1 || x > 1) return NaN;
    const t = acos(x) / 15; return noon(h) + (ccw ? -t : t);
  };
  const asrTime = (h: number) => {
    const { dec } = at(h); const a = -Math.atan(1 / (asr + tan(Math.abs(lat - dec)))) / RAD;
    return hourAngle(a, h, false);
  };
  const g = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 };
  const isha = method.isha;
  const pass = (t: typeof g) => ({
    fajr: hourAngle(method.fajr, t.fajr, true), sunrise: hourAngle(0.833, t.sunrise, true), dhuhr: noon(t.dhuhr),
    asr: asrTime(t.asr), sunset: hourAngle(0.833, t.sunset, false), isha: typeof isha === 'number' ? hourAngle(isha, t.isha, false) : NaN,
  });
  let t = pass(g); t = pass({ ...g, ...Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Number.isNaN(v) ? (g as Record<string, number>)[k] : v])) } as typeof g);
  // Night = sunset to sunrise. Angle-based rule where twilight never ends or comes too late.
  const night = 24 - (t.sunset - t.sunrise);
  const fajrMax = t.sunrise - (method.fajr / 60) * night;
  if (Number.isNaN(t.fajr) || t.fajr < fajrMax) t.fajr = fajrMax;
  if (typeof isha === 'number') { const ishaMax = t.sunset + (isha / 60) * night; if (Number.isNaN(t.isha) || t.isha > ishaMax) t.isha = ishaMax; }
  else t.isha = t.sunset + isha.after / 60;
  // Hours here are in local mean solar terms at longitude 0: shift to the visitor's clock.
  const toDate = (h: number) => (Number.isNaN(h) ? null : new Date(Date.UTC(y, m - 1, d) + (h - lon / 15) * 3600000));
  const out = { Fajr: toDate(t.fajr), Sunrise: toDate(t.sunrise), Dhuhr: toDate(t.dhuhr + 1 / 60), Asr: toDate(t.asr), Maghrib: toDate(t.sunset), Isha: toDate(t.isha) };
  return out as Record<PrayerName, Date | null>;
}

/** Bearing to the Kaaba in degrees clockwise from true north. */
export function qibla(lat: number, lon: number) {
  const kLat = 21.4225, kLon = 39.8262;
  return fix(atan2(sin(kLon - lon), cos(lat) * tan(kLat) - sin(lat) * cos(kLon - lon)), 360);
}
export const compassWord = (deg: number) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(deg / 45) % 8];

/** Hijri date in the Umm al-Qura calendar, from the browser's own calendar data. */
export function hijri(date: Date, tz?: string) {
  try { return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(date).replace(/\s*AH$/, ' AH'); } catch { return ''; }
}
