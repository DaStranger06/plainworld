// The sums behind the Night train: how it slows into a station and pulls away, and the pack of cards.

// ---------- The ride ----------
/** How fast the lineside slides past at full speed, in scene units a second (matches the near layer). */
export const SPEED = 144;
/** Seconds to stop, and to get going again. */
export const EASE = 6;
/** How far off a station has to be when the brakes go on, for the train to stop right in front of it. */
export const BRAKING = (SPEED * EASE) / 2;
export type Ride = { rate: number; at: number; state: 'none' | 'coming' | 'here' | 'leaving' };
/** One step of the ride. `on` is whether the train is running. `at` is how far the station is to the right. */
export function ride(r: Ride, dt: number, on: boolean): Ride {
  const s = Math.min(dt, 100) / 1000; const up = r.state === 'coming' ? false : r.state === 'here' ? false : on;
  const next = Math.max(0, Math.min(1, r.rate + ((up ? 1 : -1) * s) / EASE)); const moved = SPEED * ((r.rate + next) / 2) * s;
  // The last bit of a stop is exact, whatever the frame rate.
  if (r.state === 'coming') { if (next === 0) return { rate: 0, at: 0, state: 'here' }; return { rate: next, at: (SPEED * EASE * next * next) / 2, state: 'coming' }; }
  if (r.state === 'leaving') { const at = r.at - moved; return at < -460 ? { rate: next, at: 0, state: 'none' } : { rate: next, at, state: 'leaving' }; }
  return { ...r, rate: next };
}
export const STOPS = [{ x: 818, y: 236, name: 'Low Moor' }, { x: 850, y: 228, name: 'Owl Hill' }, { x: 890, y: 216, name: 'Pebble Bay' }];

// ---------- Pairs ----------
export const FACES = ['Moon', 'Pine', 'House', 'Tea', 'Key', 'Bird'];
/** Two of each face, shuffled fairly. */
export function deal(rand = Math.random): number[] {
  const c = FACES.flatMap((_, i) => [i, i]); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c;
}
