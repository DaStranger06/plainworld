// How high the sun is, and what light that makes. No imports: Base.astro also prints sunAltitude into the page's head.
export type Light = 'day' | 'golden' | 'night';

/** The sun's altitude in degrees (NOAA's simplified solar position; good to about a degree). */
export function sunAltitude(date: Date, lat: number, lon: number): number {
  const RAD = Math.PI / 180; // kept inside, so the function works on its own
  const d = date.getTime() / 86400000 - 10957.5; // days since J2000
  const g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = ((gmst * 15 + lon) * RAD - ra);
  return Math.asin(Math.sin(lat * RAD) * Math.sin(dec) + Math.cos(lat * RAD) * Math.cos(dec) * Math.cos(ha)) / RAD;
}
export const lightFor = (alt: number): Light => (alt > 8 ? 'day' : alt > -6 ? 'golden' : 'night');
