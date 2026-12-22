// One day of sun where the visitor is: sunrise, sunset, how long the light lasts, and what each moment is called.
// Pure maths for the draggable sun on the home page (src/lib/sun-drag.ts), kept apart so it can be tested.
import { sunAltitude } from './sun.ts';

const MIN = 60000;
/** The sun's upper edge touches the horizon here: half its width plus the bending of light by air. */
const EDGE = -0.833;

export interface SunDay { start: number; alts: number[]; max: number; min: number; noon: number; rise: number | null; set: number | null; daylight: number }

/** The day from `start` (local midnight): height every 10 minutes, and the minutes past midnight of rise, set and noon. */
export function sunDay(start: Date, lat: number, lon: number): SunDay {
  const t0 = start.getTime(); const at = (m: number) => sunAltitude(new Date(t0 + m * MIN), lat, lon);
  const alts = Array.from({ length: 145 }, (_, i) => at(i * 10));
  let noon = 0, max = -90, min = 90, rise: number | null = null, set: number | null = null, daylight = 0;
  for (let m = 0; m < 1440; m++) {
    const a = at(m), b = at(m + 1);
    if (a > max) { max = a; noon = m; } if (a < min) min = a;
    if (a > EDGE) daylight++;
    if (a <= EDGE && b > EDGE) rise = m + 1; if (a > EDGE && b <= EDGE) set = m + 1;
  }
  return { start: t0, alts, max, min, noon, rise, set, daylight };
}

export const altAt = (d: SunDay, m: number, lat: number, lon: number) => sunAltitude(new Date(d.start + m * MIN), lat, lon);

/** A plain name for a moment of the day. */
export function phaseName(d: SunDay, m: number, alt: number): string {
  if (d.rise !== null && Math.abs(m - d.rise) <= 6) return 'Sunrise';
  if (d.set !== null && Math.abs(m - d.set) <= 6) return 'Sunset';
  const morning = ((m - d.noon + 2160) % 1440) - 720 < 0;
  if (alt > EDGE) {
    if (Math.abs(m - d.noon) <= 6) return 'The sun at its highest';
    return alt < 6 ? (morning ? 'Early light' : 'Golden light') : morning ? 'Morning' : 'Afternoon';
  }
  if (alt > -6) return morning ? 'Dawn' : 'Dusk';
  return alt > -18 ? (morning ? 'First light' : 'Last light') : 'Night';
}

export function daylightText(d: SunDay): string {
  if (d.daylight >= 1440) return 'The sun stays up all day today';
  if (d.daylight === 0) return 'The sun stays down all day today';
  const h = Math.floor(d.daylight / 60), m = d.daylight % 60;
  return `${h} h${m ? ` ${m} min` : ''} of daylight today`;
}

export const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

const step = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How much of each printed light shows at this height. Never more than two at once; they always add up to 1. */
export function lightMix(alt: number): { night: number; golden: number; day: number } {
  const up = step(-9, -4, alt), day = step(3, 10, alt);
  return { night: 1 - up, golden: up - day, day };
}
