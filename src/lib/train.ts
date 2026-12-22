// The sums behind the Night train: the ride from place to place, the whistle, the orange, the pack of cards.

/** How fast the lineside slides past at lever setting 1, in scene units a second. */
export const SPEED = 144;
/** Seconds to go from standing to setting 1, or back. */
export const EASE = 4;
export const PANE = 460;
export const TUNNEL = 600;
/** Without a stop in mind, the train comes to a tunnel, and a new place, after this much track. */
export const STRETCH = 5600;
export const TOP = 2.2;
// The line, in order. x and y are the stops on the route map.
export const LANDS = [
  { id: 'moor', name: 'Low Moor', x: 266, y: 420 }, { id: 'wood', name: 'Owl Hill', x: 302, y: 398 },
  { id: 'town', name: 'Clock Town', x: 338, y: 412 }, { id: 'sea', name: 'Pebble Bay', x: 374, y: 390 },
] as const;

export type Trip = {
  rate: number; went: number; since: number; land: number; goal: number | null;
  tunnel: { x: number; to: number } | null; // x is the near end of the tunnel, from the left edge of the window
  at: number | null; state: 'free' | 'coming' | 'here' | 'leaving'; // at is how far right the station is
};
export const start = (): Trip => ({ rate: 0, went: 0, since: 0, land: 0, goal: null, tunnel: null, at: null, state: 'free' });
/** Track needed to stop from this speed. */
export const braking = (rate: number) => (SPEED * EASE * rate * rate) / 2;

/** One step of the ride. Throttle is the lever: 0 stands still, 1 is steady, TOP is fast. */
export function travel(t: Trip, dt: number, throttle: number): Trip {
  if (t.state === 'here') return throttle > 0 ? { ...t, state: 'leaving' } : t;
  const s = Math.min(dt, 100) / 1000; const n: Trip = { ...t, tunnel: t.tunnel && { ...t.tunnel } };
  const want = t.goal === null ? throttle : Math.max(0.6, throttle);
  n.rate = t.rate < want ? Math.min(want, t.rate + s / EASE) : Math.max(want, t.rate - s / EASE);
  // Coming into a station the brakes decide, so it always stops in front of the window.
  if (t.state === 'coming') n.rate = Math.min(n.rate, Math.sqrt((2 * t.at!) / (SPEED * EASE)));
  const moved = SPEED * ((t.state === 'coming' ? Math.min(t.rate, n.rate) + n.rate : t.rate + n.rate) / 2) * s; n.went += moved; n.since += moved;
  if (t.state === 'coming') { n.at = t.at! - moved; if (n.at <= 0.4) return { ...n, rate: 0, at: 0, goal: null, since: 0, state: 'here' }; }
  if (t.state === 'leaving') { n.at = t.at! - moved; if (n.at < -PANE - 10) { n.at = null; n.state = 'free'; } }
  if (n.tunnel) { n.tunnel.x -= moved; if (n.tunnel.x <= 0) n.land = n.tunnel.to; if (n.tunnel.x < -TUNNEL) { n.tunnel = null; n.since = 0; } return n; }
  if (n.state !== 'free') return n;
  if (n.goal === n.land) { n.state = 'coming'; n.at = Math.max(PANE + 20, braking(n.rate)); }
  else if (n.goal !== null || n.since > STRETCH) n.tunnel = { x: PANE + 10, to: n.goal ?? (n.land + 1) % LANDS.length };
  return n;
}

/** The lever's place in its slot, 0 to 1, and what it asks for. The first bit of the slot is a firm "stop". */
export const throttleAt = (p: number) => (p < 0.1 ? 0 : 0.4 + ((p - 0.1) / 0.9) * (TOP - 0.4));
export const leverAt = (throttle: number) => (throttle <= 0 ? 0 : 0.1 + ((throttle - 0.4) / (TOP - 0.4)) * 0.9);

/** An orange loose on the floor: it rolls back when the train pulls away and forward when it brakes. */
export type Ball = { x: number; y: number; vx: number; vy: number; turn: number };
export const FLOOR = 505;
export function roll(b: Ball, dt: number, push: number, left: number, right: number): Ball {
  const s = Math.min(dt, 50) / 1000; const o = { ...b }; const down = o.y >= FLOOR && o.vy >= 0;
  if (down) { o.vx -= push * 190 * s; o.vx *= Math.exp(-0.7 * s); if (Math.abs(o.vx) < 2 && Math.abs(push) < 0.01) o.vx = 0; } else o.vy += 1500 * s;
  o.x += o.vx * s; o.y += o.vy * s;
  if (o.y >= FLOOR) { o.y = FLOOR; o.vy = o.vy > 90 ? -o.vy * 0.45 : 0; }
  if (o.x < left) { o.x = left; o.vx = Math.abs(o.vx) * 0.5; } if (o.x > right) { o.x = right; o.vx = -Math.abs(o.vx) * 0.5; }
  o.turn += ((o.x - b.x) / 11) * (180 / Math.PI); return o;
}
export const resting = (b: Ball) => b.vx === 0 && b.vy === 0 && b.y >= FLOOR;

// ---------- Pairs ----------
export const FACES = ['Moon', 'Pine', 'House', 'Tea', 'Key', 'Bird'];
/** Two of each face, shuffled fairly. */
export function deal(rand = Math.random): number[] {
  const c = FACES.flatMap((_, i) => [i, i]); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c;
}
