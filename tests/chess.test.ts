import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, moves, make, START, LESSONS, MATES, ending, inCheck, keyOf, reply, loose, sq, type State } from '../src/lib/models/chess.ts';

const perft = (s: State, d: number): number => (d === 0 ? 1 : moves(s).reduce((n, m) => n + perft(make(s, m), d - 1), 0));

// Published move counts (chessprogramming.org, "Perft Results"): they only come out right if castling, en passant,
// promotion, pins and check are all right.
test('legal moves match the published counts', () => {
  assert.equal(perft(read(START), 1), 20);
  assert.equal(perft(read(START), 2), 400);
  assert.equal(perft(read(START), 3), 8902);
  const kiwi = read('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -');
  assert.equal(perft(kiwi, 1), 48); assert.equal(perft(kiwi, 2), 2039);
  assert.equal(perft(read('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -'), 3), 2812);
  assert.equal(perft(read('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -'), 2), 264);
  assert.equal(perft(read('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -'), 2), 1486);
});

test('every one-piece exercise can be done, in the number of moves it says', () => {
  for (const [k, l] of Object.entries(LESSONS)) {
    let edge = [read(l.fen)], n = 0; const seen = new Set<string>();
    const done = (s: State) => !s.b.some((p) => p && p === p.toLowerCase());
    while (!edge.some(done)) {
      n++; assert.ok(n < 8, k);
      edge = edge.flatMap((s) => moves(s).map((m) => ({ ...make(s, m), turn: 'w' as const, ep: -1 }))).filter((s) => { const q = keyOf(s); if (seen.has(q)) return false; seen.add(q); return true; });
    }
    assert.equal(n, l.best, `${k} takes ${n}`);
  }
});

test('every checkmate puzzle has exactly one answer, and the last has a stalemate trap', () => {
  MATES.forEach((p, i) => {
    const s = read(p.fen); const ends = moves(s).map((m) => ending(make(s, m)));
    assert.equal(ends.filter((e) => e === 'mate').length, 1, `puzzle ${i + 1}: ${ends.filter((e) => e === 'mate').length} mates`);
    if (i === MATES.length - 1) assert.ok(ends.includes('stalemate'));
  });
});

test('endings and the undefended-piece hint', () => {
  assert.equal(ending(read('7k/5Q2/6K1/8/8/8/8/8 b')), 'stalemate');
  assert.equal(ending(read('8/8/4k3/8/8/3K4/8/8 w')), 'material');
  const s = read(START); assert.equal(ending(s, [keyOf(s), keyOf(s), keyOf(s)]), 'repeat');
  assert.deepEqual(loose(read('4k3/8/8/8/8/2b5/8/4K2R w'), 'w'), []);
  assert.deepEqual(loose(read('4k3/8/8/8/3b4/8/8/4K1N1 w'), 'w'), [sq('g1')]);
});

test('the opponent always plays a legal move and takes a free queen', () => {
  let s = read(START);
  for (let i = 0; i < 40 && !ending(s); i++) { const m = reply(s, () => (i * 0.37) % 1); assert.ok(moves(s).some((x) => x.from === m.from && x.to === m.to)); s = make(s, m); }
  assert.equal(reply(read('4k3/8/8/3p4/4Q3/8/8/4K3 b'), () => 0).to, sq('e4'));
  assert.equal(inCheck(read('4k3/8/8/8/4Q3/8/8/4K3 b')), true);
});
