// Fifteen votes and the lines around them (How elections work). Which neighbours vote for what never changes; only the lines do.
export const COLS = 5, ROWS = 3, ALL = COLS * ROWS, SIZE = 5, SEATS = ALL / SIZE;
export type Side = 'tea' | 'coffee';
/** c is a coffee vote, t a tea vote. Straight rows give tea all three seats; the lines have to bend for the other results. */
const TOWN = 'cttct' + 'ctttc' + 'ctttc';
export const VOTES: Side[] = [...TOWN].map((v) => (v === 'c' ? 'coffee' : 'tea'));
export const TEA = VOTES.filter((v) => v === 'tea').length, COFFEE = ALL - TEA;

const bit = (i: number) => 1 << i;
export const has = (area: number, i: number) => (area & bit(i)) !== 0;
export const homes = (area: number) => VOTES.map((_, i) => i).filter((i) => has(area, i));
export const near = (i: number) => [i % COLS ? i - 1 : -1, i % COLS < COLS - 1 ? i + 1 : -1, i - COLS, i + COLS].filter((j) => j >= 0 && j < ALL);
/** True when every home in the area can be reached from every other without leaving it. */
export function joined(area: number): boolean {
  const all = homes(area); if (!all.length) return false;
  const seen = new Set([all[0]]), queue = [all[0]];
  while (queue.length) for (const j of near(queue.pop()!)) if (has(area, j) && !seen.has(j)) { seen.add(j); queue.push(j); }
  return seen.size === all.length;
}

/** Every way to cut the town into three joined areas of five. */
export const MAPS: number[][] = (() => {
  const out: number[][] = [];
  const fill = (free: number, areas: number[]) => {
    if (!free) { out.push(areas); return; }
    const seen = new Set<number>();
    const grow = (area: number) => {
      if (seen.has(area)) return; seen.add(area);
      if (homes(area).length === SIZE) { fill(free & ~area, [...areas, area]); return; }
      for (const i of homes(area)) for (const j of near(i)) if (has(free, j) && !has(area, j)) grow(area | bit(j));
    };
    grow(bit(homes(free)[0]));
  };
  fill(bit(ALL) - 1, []);
  return out;
})();

export const cups = (area: number, side: Side) => homes(area).filter((i) => VOTES[i] === side).length;
export const winner = (area: number): Side => (cups(area, 'tea') * 2 > homes(area).length ? 'tea' : 'coffee');
export const seats = (areas: number[], side: Side) => areas.filter((a) => winner(a) === side).length;

export const RESULTS = [{ tea: 3, label: 'Tea 3 to 0' }, { tea: 2, label: 'Tea 2 to 1' }, { tea: 1, label: 'Coffee 2 to 1' }];
export const resultOf = (areas: number[]) => RESULTS.findIndex((r) => r.tea === seats(areas, 'tea'));

/** Maps that keep the finished areas and leave room for the one being drawn. */
export const open = (done: number[], drawing = 0) => MAPS.filter((m) => done.every((a) => m.includes(a)) && m.some((a) => !done.includes(a) && (a & drawing) === drawing));
/** Can this home join the area being drawn? 'cut' means it would strand homes that could then never make a five. */
export function join(done: number[], drawing: number, i: number): 'yes' | 'far' | 'cut' {
  if (drawing && !near(i).some((j) => has(drawing, j))) return 'far';
  return open(done, drawing | bit(i)).length ? 'yes' : 'cut';
}
export const add = (area: number, i: number) => area | bit(i);
/** Take one home out. If that would split the area, the whole area goes. */
export const drop = (area: number, i: number) => { const left = area & ~bit(i); return left && joined(left) ? left : 0; };

/** Seats shared by votes across the whole town: whole shares first, then the largest remainder. */
export function share(votes: number[], places = SEATS): number[] {
  const total = votes.reduce((a, b) => a + b, 0), exact = votes.map((v) => (v * places) / total), out = exact.map(Math.floor);
  const order = exact.map((x, i) => [x - out[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; out.reduce((a, b) => a + b, 0) < places; k++) out[order[k][1]]++;
  return out;
}

/** The lines between homes that belong to different areas, plus the outer edge of any area. One unit is one home. */
export function lines(areas: number[]): string {
  const of = (x: number, y: number) => (x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : areas.findIndex((a) => has(a, y * COLS + x)));
  let d = '';
  for (let y = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) {
    if (x < COLS && of(x, y) !== of(x, y - 1)) d += `M${x} ${y}h1`;
    if (y < ROWS && of(x, y) !== of(x - 1, y)) d += `M${x} ${y}v1`;
  }
  return d;
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export function areaWords(area: number, left: number): string {
  const w = winner(area), n = cups(area, w);
  return `${cap(w)} wins this area, ${n} votes to ${SIZE - n}. ${left === 2 ? 'Now draw the next one.' : ''}`.trim();
}
export function mapWords(areas: number[], again: boolean): string {
  const lead = ['Tea wins every seat. Six people voted coffee and got none.', 'Tea wins 2 seats to 1. That is close to its share of the votes.', 'Coffee wins 2 seats to 1, with 6 votes out of 15.'][resultOf(areas)];
  return again ? `${lead} You have found this result before.` : lead;
}
export function nextWords(found: boolean[]): string {
  const todo = found.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0);
  if (todo.length === 3) return 'Nobody changes their vote. Only the lines are yours.';
  if (todo.includes(2)) return 'Nobody changes their vote. Can you draw lines that make coffee win?';
  if (todo.length) return ['Can you draw lines that leave coffee with nothing?', 'Can you draw lines where tea wins 2 to 1?'][todo[0]];
  return 'Tap a small map to see it again.';
}
