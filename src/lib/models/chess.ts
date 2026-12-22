// Chess rules for the working board (How to play chess), a set of small exercises, and a gentle opponent.
// Squares run 0 to 63 from a8 to h1. White pieces are capitals. Move counts are checked in tests/chess.test.ts.
export type Side = 'w' | 'b';
export type State = { b: string[]; turn: Side; castle: string; ep: number; half: number };
export type Move = { from: number; to: number; piece: string; taken: string; promo?: string; castle?: 'K' | 'Q'; ep?: boolean };

export const sq = (n: string) => n.charCodeAt(0) - 97 + (8 - Number(n[1])) * 8;
export const name = (i: number) => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
export const sideOf = (p: string): Side | '' => (!p ? '' : p === p.toUpperCase() ? 'w' : 'b');
export const NAMES: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';

export function read(fen: string): State {
  const [rows, turn = 'w', castle = '-', ep = '-', half = '0'] = fen.split(' ');
  const b = rows.split('/').flatMap((r) => [...r].flatMap((c) => (/\d/.test(c) ? Array(Number(c)).fill('') : [c])));
  return { b, turn: turn as Side, castle: castle === '-' ? '' : castle, ep: ep === '-' ? -1 : sq(ep), half: Number(half) };
}

const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], LINE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const JUMP = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const DIRS: Record<string, number[][]> = { b: DIAG, r: LINE, q: [...DIAG, ...LINE], k: [...DIAG, ...LINE], n: JUMP };
const step = (i: number, dx: number, dy: number) => { const x = (i % 8) + dx, y = (i >> 3) + dy; return x < 0 || x > 7 || y < 0 || y > 7 ? -1 : y * 8 + x; };

/** Squares of every piece of one side that attacks a square. */
export function attackers(b: string[], to: number, by: Side): number[] {
  const out: number[] = [];
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p || sideOf(p) !== by) continue; const k = p.toLowerCase();
    if (k === 'p') { const dy = by === 'w' ? -1 : 1; if (step(i, 1, dy) === to || step(i, -1, dy) === to) out.push(i); continue; }
    for (const [dx, dy] of DIRS[k]) { let t = step(i, dx, dy); while (t >= 0) { if (t === to) { out.push(i); break; } if (b[t] || k === 'n' || k === 'k') break; t = step(t, dx, dy); } }
  }
  return out;
}
const other = (s: Side): Side => (s === 'w' ? 'b' : 'w');
export const kingAt = (b: string[], s: Side) => b.indexOf(s === 'w' ? 'K' : 'k');
/** A side with no king on the board (the one-piece exercises) is never in check. */
export const inCheck = (s: State, side: Side = s.turn) => { const k = kingAt(s.b, side); return k >= 0 && attackers(s.b, k, other(side)).length > 0; };

export function make(s: State, m: Move): State {
  const b = [...s.b]; b[m.to] = m.promo ?? m.piece; b[m.from] = '';
  if (m.ep) b[m.to + (s.turn === 'w' ? 8 : -8)] = '';
  if (m.castle) { const [f, t] = m.castle === 'K' ? [m.to + 1, m.to - 1] : [m.to - 2, m.to + 1]; b[t] = b[f]; b[f] = ''; }
  const lost = new Set([m.from, m.to].flatMap((i) => ({ 0: ['q'], 7: ['k'], 4: ['k', 'q'], 56: ['Q'], 63: ['K'], 60: ['K', 'Q'] } as Record<number, string[]>)[i] ?? []));
  const pawn = m.piece.toLowerCase() === 'p';
  return { b, turn: other(s.turn), castle: [...s.castle].filter((c) => !lost.has(c)).join(''), ep: pawn && Math.abs(m.to - m.from) === 16 ? (m.from + m.to) / 2 : -1, half: pawn || m.taken ? 0 : s.half + 1 };
}

export function moves(s: State, only = -1): Move[] {
  const out: Move[] = [], me = s.turn;
  for (let i = 0; i < 64; i++) {
    if (only >= 0 && i !== only) continue;
    const p = s.b[i]; if (!p || sideOf(p) !== me) continue; const k = p.toLowerCase();
    const add = (to: number, extra: Partial<Move> = {}) => out.push({ from: i, to, piece: p, taken: s.b[to], ...extra });
    if (k === 'p') {
      const dy = me === 'w' ? -1 : 1;
      const put = (to: number, extra: Partial<Move> = {}) => { if (to < 8 || to > 55) for (const q of 'qrbn') add(to, { ...extra, promo: me === 'w' ? q.toUpperCase() : q }); else add(to, extra); };
      const one = step(i, 0, dy);
      if (one >= 0 && !s.b[one]) { put(one); const two = step(one, 0, dy); if ((i >> 3) === (me === 'w' ? 6 : 1) && !s.b[two]) add(two); }
      for (const dx of [-1, 1]) { const t = step(i, dx, dy); if (t < 0) continue; if (s.b[t] && sideOf(s.b[t]) !== me) put(t); else if (t === s.ep && !s.b[t]) add(t, { ep: true, taken: me === 'w' ? 'p' : 'P' }); }
      continue;
    }
    for (const [dx, dy] of DIRS[k]) { let t = step(i, dx, dy); while (t >= 0) { if (s.b[t]) { if (sideOf(s.b[t]) !== me) add(t); break; } add(t); if (k === 'n' || k === 'k') break; t = step(t, dx, dy); } }
    if (k === 'k' && i === (me === 'w' ? 60 : 4)) {
      const safe = (t: number) => !attackers(s.b, t, other(me)).length; const [K, Q] = me === 'w' ? ['K', 'Q'] : ['k', 'q'];
      if (s.castle.includes(K) && !s.b[i + 1] && !s.b[i + 2] && safe(i) && safe(i + 1) && safe(i + 2)) add(i + 2, { castle: 'K' });
      if (s.castle.includes(Q) && !s.b[i - 1] && !s.b[i - 2] && !s.b[i - 3] && safe(i) && safe(i - 1) && safe(i - 2)) add(i - 2, { castle: 'Q' });
    }
  }
  return out.filter((m) => !inCheck(make(s, m), me) && m.taken.toLowerCase() !== 'k');
}

export type End = '' | 'mate' | 'stalemate' | 'material' | 'fifty' | 'repeat';
export const keyOf = (s: State) => `${s.b.map((p) => p || '.').join('')}${s.turn}${s.castle}${s.ep}`;
export function ending(s: State, seen: string[] = []): End {
  if (!moves(s).length) return inCheck(s) ? 'mate' : 'stalemate';
  const left = s.b.filter((p) => p && p.toLowerCase() !== 'k').map((p) => p.toLowerCase());
  if (!left.length || (left.length === 1 && 'bn'.includes(left[0]))) return 'material';
  if (s.half >= 100) return 'fifty';
  return seen.filter((k) => k === keyOf(s)).length >= 3 ? 'repeat' : '';
}

/** One white piece, three black pawns that stay put. `best` is the fewest moves, checked by search in the tests. */
export const LESSONS: Record<string, { fen: string; best: number; how: string }> = {
  n: { fen: '8/8/3p4/8/4p3/2p5/8/1N6 w', best: 3, how: 'The knight moves in an L and jumps over anything.' },
  b: { fen: '8/4p3/8/2p5/8/4p3/8/2B5 w', best: 3, how: 'The bishop slides along diagonals and never changes colour.' },
  r: { fen: '8/3p3p/8/8/3p4/8/8/R7 w', best: 4, how: 'The rook slides up, down and sideways.' },
  q: { fen: '8/3p4/8/8/p5p1/8/8/3Q4 w', best: 3, how: 'The queen slides in any straight line.' },
  k: { fen: '8/8/8/8/2p1p3/8/3p4/3K4 w', best: 5, how: 'The king steps one square, never onto an attacked one.' },
  p: { fen: '8/8/8/3p4/4p3/3p4/4P3/8 w', best: 3, how: 'The pawn walks forward but captures diagonally.' },
};
/** One move ends it. In the last one, the tempting move is a draw. */
export const MATES = [
  { fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w', ask: 'The king is stuck behind its own pawns.' },
  { fen: '7k/R7/8/8/8/8/8/1R4K1 w', ask: 'One rook holds a row. Use the other.' },
  { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w', ask: 'The bishop is backing up your queen.' },
  { fen: '6rk/6pp/8/6N1/8/8/8/6K1 w', ask: 'The king has no room, and a knight can jump.' },
  { fen: 'r5k1/5p1p/5QpP/8/8/8/5PPP/6K1 w', ask: 'A pawn can protect a queen.' },
  { fen: '7k/8/6K1/8/8/8/5Q2/8 w', ask: 'Careful: one queen move here is only a draw.' },
];

/** White pieces that can be taken for free or by something cheaper, dearest first. */
export function loose(s: State, side: Side): number[] {
  return s.b.map((p, i) => ({ p, i })).filter(({ p, i }) => {
    if (!p || sideOf(p) !== side || p.toLowerCase() === 'k') return false;
    const by = attackers(s.b, i, other(side)); if (!by.length) return false;
    return !attackers(s.b, i, side).length || by.some((a) => s.b[a].toLowerCase() !== 'k' && VALUE[s.b[a].toLowerCase()] < VALUE[p.toLowerCase()]);
  }).sort((a, b) => VALUE[b.p.toLowerCase()] - VALUE[a.p.toLowerCase()]).map((x) => x.i);
}

/** A beginner's opponent: takes what is free, mostly avoids giving pieces away, and does not look further ahead. */
export function reply(s: State, rnd: () => number = Math.random): Move {
  const me = s.turn, worth = (b: string[]) => b.reduce((t, p) => t + (p ? VALUE[p.toLowerCase()] * (sideOf(p) === me ? 1 : -1) : 0), 0);
  let best: Move | undefined, top = -Infinity;
  for (const m of moves(s)) {
    if (m.promo && m.promo.toLowerCase() !== 'q') continue;
    const n = make(s, m), answers = moves(n);
    let v = answers.length ? Math.min(...answers.map((a) => worth(make(n, a).b))) : inCheck(n) ? 100 : -5;
    const x = m.to % 8, y = m.to >> 3, k = m.piece.toLowerCase();
    v += 0.12 * (3.5 - Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5))) * (k === 'k' || k === 'q' ? 0 : 1) + (m.castle ? 0.6 : 0) + ('nb'.includes(k) && (m.from >> 3) === 0 ? 0.25 : 0) + rnd() * 0.5;
    if (v > top) { top = v; best = m; }
  }
  return best!;
}
