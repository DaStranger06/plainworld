// The site's mood follows the visitor: their season, the sun where they are, and their weather right now.
// - Place: the browser's own position if the visitor has already allowed it for this site (never asked here),
//   otherwise the main city of their time zone (src/data/zones.ts). Coordinates are rounded to 0.1 degree.
// - Light: the sun's height there now. Above 8 degrees is day, -6 to 8 is golden hour, below that is night.
// - Weather: Open-Meteo (free, no key, CORS), cached for 30 minutes. Offline or blocked, the scene stays clear.
// The result lands on <html> as data-season, data-light and data-weather, the painted scene as --scene,
// and the page goes dark at night unless the visitor picked a theme in the last 8 hours.
import { seasonFor, zoneInfo, type Scene } from './season';
import { occasionOn, type Occasion } from '../data/occasions';

export type Light = 'day' | 'golden' | 'night';
export type Weather = 'clear' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'storm' | 'snow';
export interface Ambient { scene: Scene; light: Light; weather: Weather; lat: number; lon: number; temp?: number; wind?: number; moon: number; sunAlt: number; moonAlt: number; country: string; place: string; occasion: Occasion | null }

const RAD = Math.PI / 180;
/** The sun's altitude in degrees (NOAA's simplified solar position; good to about a degree). */
export function sunAltitude(date: Date, lat: number, lon: number): number {
  const d = date.getTime() / 86400000 - 10957.5; // days since J2000
  const g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = ((gmst * 15 + lon) * RAD - ra);
  return Math.asin(Math.sin(lat * RAD) * Math.sin(dec) + Math.cos(lat * RAD) * Math.cos(dec) * Math.cos(ha)) / RAD;
}
export const lightFor = (alt: number): Light => (alt > 8 ? 'day' : alt > -6 ? 'golden' : 'night');

/** Moon phase, 0 new, 0.5 full, from a known new moon (6 Jan 2000 18:14 UTC) and the synodic month. */
export const moonPhase = (date: Date) => ((((date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) / 29.530588853) % 1 + 1) % 1;

/** WMO weather code to the scene's weather. */
export function weatherFor(code: number, cloud = 0): Weather {
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code === 45 || code === 48) return 'fog';
  if (code === 3 || cloud >= 70) return 'cloud';
  return 'clear';
}

const KEY = 'pw-amb';
type Wx = { t: number; lat: number; lon: number; code: number; cloud: number; temp: number; wind: number };

async function position(tz: string): Promise<[number, number]> {
  const z = zoneInfo(tz); let at: [number, number] = z ? [z[0], z[1]] : [51.5, -(new Date().getTimezoneOffset() / 4)];
  try {
    const p = await navigator.permissions?.query({ name: 'geolocation' as PermissionName });
    if (p?.state === 'granted') at = await new Promise((res) => navigator.geolocation.getCurrentPosition((g) => res([g.coords.latitude, g.coords.longitude]), () => res(at), { maximumAge: 3600000, timeout: 4000 }));
  } catch {}
  return [Math.round(at[0] * 10) / 10, Math.round(at[1] * 10) / 10];
}

async function weather(lat: number, lon: number): Promise<Wx | null> {
  try { const c = JSON.parse(localStorage.getItem(KEY) || 'null') as Wx | null; if (c && Date.now() - c.t < 1800000 && Math.abs(c.lat - lat) < 0.3 && Math.abs(c.lon - lon) < 0.3) return c; } catch {}
  try {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 5000);
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code,cloud_cover,temperature_2m,wind_speed_10m&forecast_days=1`, { signal: ctl.signal });
    clearTimeout(timer); if (!r.ok) return null;
    const j = await r.json(); const c = j.current;
    const wx: Wx = { t: Date.now(), lat, lon, code: c.weather_code, cloud: c.cloud_cover, temp: c.temperature_2m, wind: c.wind_speed_10m };
    try { localStorage.setItem(KEY, JSON.stringify(wx)); } catch {}
    return wx;
  } catch { return null; }
}

// Each season has three places, one a day in turn: the valley, the coast and the lake for temperate seasons;
// the village plain and the river ghat for the Bengal seasons.
const TEMPERATE = ['winter', 'spring', 'summer', 'autumn'];
export function placeFor(scene: Scene, dayNo: number): string {
  const set = TEMPERATE.includes(scene) ? ['', 'coast-', 'lake-'] : ['', 'ghat-'];
  return set[((dayNo % set.length) + set.length) % set.length] + scene;
}

/** The kind of place a scene shows, for the print's layers: valley, coast or lake in temperate lands, plain or ghat in Bengal. */
export function placeKind(place: string, scene: Scene): string {
  const pre = place.includes('-') ? place.split('-')[0] : '';
  return pre || (TEMPERATE.includes(scene) ? 'valley' : 'plain');
}

/** Apply a mood to the page: data attributes, the painted scene, and the automatic theme. */
export function apply(a: Pick<Ambient, 'scene' | 'light' | 'weather' | 'place'> & { occasion?: Occasion | null }) {
  const root = document.documentElement; const base = (document.querySelector('meta[name="pw-art"]') as HTMLMetaElement | null)?.content ?? '/art/scene/';
  root.dataset.season = a.scene; root.dataset.light = a.light; root.dataset.weather = a.weather;
  root.dataset.place = placeKind(a.place, a.scene); root.dataset.region = TEMPERATE.includes(a.scene) ? 't' : 'bd';
  const f = (w: number) => `url(${base}${a.place}-${a.light}-${w}.webp)`;
  root.style.setProperty('--scene', `image-set(${f(1440)} 1x, ${f(2880)} 2x)`);
  root.style.setProperty('--scene-1x', f(1440));
  let manual = false;
  try { const m = JSON.parse(localStorage.getItem('theme-at') || 'null'); manual = !!m && Date.now() - m < 8 * 3600000 && !!localStorage.getItem('theme'); } catch {}
  if (!manual) root.dataset.theme = a.light === 'night' ? 'dark' : 'light';
  try { localStorage.setItem('pw-mood', JSON.stringify({ scene: a.scene, place: a.place, light: a.light, weather: a.weather, t: Date.now() })); } catch {}
}

/** Work out the visitor's mood now; calls back once at once (season and sun) and again when the weather arrives. */
export async function readAmbient(onChange: (a: Ambient) => void, now = new Date()) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const z = zoneInfo(tz); const [lat0, lon0] = z ? [z[0], z[1]] : [51.5, 0];
  const make = (lat: number, lon: number, wx: Wx | null): Ambient => {
    const sunAlt = sunAltitude(now, lat, lon);
    const moon = moonPhase(now);
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz || 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
    const [y, m, d] = ['year', 'month', 'day'].map((k) => Number(parts.find((p) => p.type === k)?.value));
    const dayNo = Math.floor(Date.UTC(y, m - 1, d) / 86400000); const country = z?.[2] ?? '';
    const scene = seasonFor(now, tz, lat).scene;
    // The moon trails the sun by its phase (about 50 minutes a day), so its height is roughly the sun's that long ago.
    const moonAlt = sunAltitude(new Date(now.getTime() - moon * 24.84 * 3600000), lat, lon);
    return { scene, place: placeFor(scene, dayNo), occasion: occasionOn(y, m, d, country), light: lightFor(sunAlt), weather: wx ? weatherFor(wx.code, wx.cloud) : 'clear', lat, lon, temp: wx?.temp, wind: wx?.wind, moon, sunAlt, moonAlt, country };
  };
  let cached: Wx | null = null; try { cached = JSON.parse(localStorage.getItem(KEY) || 'null'); if (cached && Date.now() - cached.t > 1800000) cached = null; } catch {}
  onChange(make(lat0, lon0, cached));
  const [lat, lon] = await position(tz);
  const wx = await weather(lat, lon);
  onChange(make(lat, lon, wx));
}
