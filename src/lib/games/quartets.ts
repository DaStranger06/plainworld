// Builds a Quartets puzzle: four groups, four words each, with no word that could belong to two of them.
import type { Group } from '../../data/games/quartets';
import { shuffle } from './rand.ts';

export interface Puzzle { groups: { name: string; level: number; words: string[] }[]; tiles: string[] }

/** Best of many tries: the puzzle with the most false trails (another group that three tiles seem to
 *  belong to), but never a false group of four, which would be unfair. */
export function makePuzzle(all: Group[], clash: [string, string][], r: () => number, tries = 80, leave = new Set<string>()): Puzzle {
  let best: Puzzle | null = null, bestScore = -1;
  const from = all.filter((g) => !leave.has(g.name));
  for (let t = 0; t < tries; t++) {
    const p = onePuzzle(from, clash, r);
    const tiles = new Set(p.tiles.map((w) => w.toLowerCase())), names = new Set(p.groups.map((g) => g.name));
    let score = 0, fair = true;
    for (const g of all) {
      if (names.has(g.name)) continue;
      const n = g.words.filter((w) => tiles.has(w.toLowerCase())).length;
      if (n >= 4) { fair = false; break; }
      if (n >= 2) score += n === 3 ? 3 : 1;
    }
    if (fair && score > bestScore) { best = p; bestScore = score; }
  }
  if (!best) throw new Error('No fair puzzle found');
  return best;
}

function onePuzzle(all: Group[], clash: [string, string][], r: () => number): Puzzle {
  const bad = new Set(clash.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));
  for (let attempt = 0; attempt < 400; attempt++) {
    // One plain group, one or two middling, at least one tricky: the order a person solves them in.
    const pool = shuffle(all, r), chosen: Group[] = [];
    const want = [1, 2, 3, 4];
    for (const lvl of want) {
      const g = pool.find((x) => !chosen.includes(x) && (x.level === lvl || (lvl === 3 && x.level === 2)) && chosen.every((c) => !bad.has(`${c.name}|${x.name}`)));
      if (g) chosen.push(g);
    }
    if (chosen.length < 4) continue;
    const used = new Set<string>(), out: Puzzle['groups'] = [];
    let ok = true;
    for (const g of chosen) {
      const others = chosen.filter((c) => c !== g).flatMap((c) => c.words.map((w) => w.toLowerCase()));
      const fit = shuffle(g.words, r).filter((w) => !others.includes(w.toLowerCase()) && !used.has(w.toLowerCase())).slice(0, 4);
      if (fit.length < 4) { ok = false; break; }
      fit.forEach((w) => used.add(w.toLowerCase()));
      out.push({ name: g.name, level: g.level, words: fit });
    }
    if (!ok) continue;
    out.sort((a, b) => a.level - b.level);
    return { groups: out, tiles: shuffle(out.flatMap((g) => g.words), r) };
  }
  throw new Error('No puzzle found');
}

/** A puzzle from groups this player has not found yet. `seen` lists the found ones, oldest first. There is
 *  always another grid: when a level runs short, the groups found longest ago come
 *  back in, with new neighbours. */
export function freshPuzzle(all: Group[], clash: [string, string][], r: () => number, seen: string[]): Puzzle {
  for (let skip = 0; ; skip += Math.max(1, Math.ceil(seen.length / 8))) {
    const out = new Set(seen.slice(skip));
    try { return makePuzzle(all, clash, r, 80, out); } catch (e) { if (!out.size) throw e; }
  }
}
