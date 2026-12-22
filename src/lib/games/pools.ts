// The questions the Arcade page can ask, short enough for its small fields. Built into /games/pools.json.
import { CARDS } from '../../data/games/myths';
import { BALLPARK } from '../../data/games/ballpark';
import { EVENTS } from '../../data/games/events';
import { GROUPS, CLASH } from '../../data/games/quartets';
import { CONSTELLATIONS } from '../../data/games/constellations';
import { MASSES } from '../../data/games/masses';
import { raw } from './sky';

const wide = (p: { x: number; y: number }[]) => { const span = (v: number[]) => Math.max(...v) - Math.min(...v); return span(p.map((q) => q.x)) > 0.9 * span(p.map((q) => q.y)); };
export const pools = () => ({
  myth: CARDS.filter((c) => c.s.length < 85).map(({ s, fact, why }) => ({ s, fact, why })),
  ballpark: BALLPARK.filter((b) => b.a >= 20 && b.a < 5e9 && b.q.length < 75).map(({ q, a, unit }) => ({ q, a, unit })),
  sooner: EVENTS.filter((e) => e.e.length < 60).map(({ e, y }) => ({ e, y })),
  sky: CONSTELLATIONS.filter((c) => c.stars.length <= 9 && wide(raw(c.stars))).map((c) => ({ id: c.id, name: c.name, meaning: c.meaning, lines: c.lines, pts: raw(c.stars), mag: c.stars.map((s) => s.mag) })),
  masses: MASSES, groups: GROUPS, clash: CLASH,
});
