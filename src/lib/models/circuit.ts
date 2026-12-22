// A battery, a switch and one or two lamps, for the guide "How electricity works".
export type Layout = 'one' | 'row' | 'side';
export type Lamp = 'in' | 'out' | 'blown';
export type Circuit = { cells: number; on: boolean; layout: Layout; lamps: [Lamp, Lamp] };
export const CELL = 1.5, OHMS = 15, RATED = 6, MAX_CELLS = 6;
/** Most batteries that a lamp on its own can take. */
export const SAFE_CELLS = RATED / CELL;

/** Ohm's law for the whole circuit. Volts are across each lamp, amps are through it. */
export function solve({ cells, on, layout, lamps }: Circuit) {
  const push = cells * CELL, used = layout === 'one' ? lamps.slice(0, 1) : lamps;
  const whole = layout === 'side' || used.every((l) => l === 'in');
  const volts = used.map((l) => (on && whole && l === 'in' ? (layout === 'row' ? push / 2 : push) : 0));
  const amps = volts.map((v) => v / OHMS);
  const total = layout === 'side' ? amps[0] + amps[1] : amps[0];
  return { push, volts, amps, total, watts: push * total };
}
/** Lamps that get more volts than they can take burn out. */
export function burn(c: Circuit): Circuit {
  const { volts } = solve(c);
  return { ...c, lamps: c.lamps.map((l, i) => ((volts[i] ?? 0) > RATED ? 'blown' : l)) as [Lamp, Lamp] };
}

// The drawing, in a 640 by 450 box. The switch sits in the left wire.
const L = 90, R = 550, TOP = 130, MID = 262, BASE = 405;
export const CELL_W = 62, SWITCH = { x: L, from: 300, to: 358 };
export const cellX = (i: number, cells: number) => 320 - (cells * CELL_W) / 2 + i * CELL_W;
export const lampAt = (layout: Layout, i: number) => (layout === 'row' ? { x: i ? 425 : 215, y: TOP } : { x: 320, y: i ? MID : TOP });
/** Wires as paths that run the way the current does: out of the battery, through the lamps, back through the switch. */
export function wires(layout: Layout, cells: number) {
  const a = cellX(0, cells), b = cellX(cells, cells), side = layout === 'side';
  return {
    out: `M${b} ${BASE}H${R}V${side ? MID : TOP}`,
    upper: side ? `M${R} ${MID}V${TOP}H${L}V${MID}` : `M${R} ${TOP}H${L}`,
    lower: side ? `M${R} ${MID}H${L}` : '',
    back: `M${L} ${side ? MID : TOP}V${SWITCH.from}M${L} ${SWITCH.to}V${BASE}H${a}`,
  };
}
export const BASELINE = BASE;
