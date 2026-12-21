// Hideout, Prayer room: a quiet limewashed room with an arched lattice window set in a deep recess,
// a band of glazed star tiles, a cedar floor and a prayer rug laid toward the wall. Flat gouache shapes
// with no outlines. No people, no animals and nothing musical. The palm, rain and moon in the window,
// the drawn curtain, the beads, the board's text, the Bismillah, the compass needle, the ewer's pour,
// the bakhoor smoke and the light on the floor are live on top (Prayer.astro). Units 960 x 540, canvas 2x.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 7861);
const LIGHT = globalThis.PRAYER_LIGHT || 'day'; const DAY = LIGHT === 'day';
const D = (d, n) => (DAY ? d : n);
const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const rr = (x0, y0, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fill(); };
const blurred = (b, fn) => { x.save(); x.filter = `blur(${b}px)`; fn(); x.restore(); };
const soft = (cx, cy, rx, ry, col, a, layers = 4) => P.wash(P.blob(cx, cy, rx, ry, 14), col, { layers, alpha: a, spread: .5 });
const arch = (l, r, top, bottom) => { const m = (l + r) / 2, w = r - l; x.beginPath(); x.moveTo(l, bottom); x.lineTo(l, top + w * .55); x.bezierCurveTo(l, top + w * .2, m - w * .2, top + w * .04, m, top); x.bezierCurveTo(m + w * .2, top + w * .04, r, top + w * .2, r, top + w * .55); x.lineTo(r, bottom); x.closePath(); };
const star = (cx, cy, r) => { x.beginPath(); x.rect(cx - r, cy - r, 2 * r, 2 * r); x.moveTo(cx, cy - r * 1.41); x.lineTo(cx + r * 1.41, cy); x.lineTo(cx, cy + r * 1.41); x.lineTo(cx - r * 1.41, cy); x.closePath(); };

// --- wall: limewash, warm by day, moon-grey by night, mottled by hand
x.fillStyle = D(lin(0, 0, 0, 452, [[0, '#e6d8be'], [1, '#efe4cf']]), lin(0, 0, 0, 452, [[0, '#2e3044'], [1, '#3c3c4a']])); x.fillRect(0, 0, 960, 452);
for (let i = 0; i < 26; i++) soft(P.R() * 960, P.R() * 400, 60 + P.R() * 90, 30 + P.R() * 50, D(P.R() < .5 ? '#d9c6a4' : '#f6eedd', '#1e2030'), .05, 3);
// a cedar beam under the ceiling
x.fillStyle = D('#7a5236', '#1e1a20'); x.fillRect(0, 0, 960, 14); x.fillStyle = D('#5e3e2a', '#151218'); x.fillRect(0, 14, 960, 4);
for (let k = 0; k < 24; k++) { x.fillStyle = D('rgba(60,36,20,.25)', 'rgba(0,0,0,.25)'); x.fillRect(k * 42 + 6, 3, 2, 9); }

// --- the deep arched recess around the window
x.fillStyle = D('#dccaa9', '#2c2c3a'); arch(340, 620, 22, 452); x.fill();
// its inner side, in shade, so the recess has depth
x.save(); arch(340, 620, 22, 452); x.clip();
x.fillStyle = D('rgba(120,86,52,.16)', 'rgba(0,0,0,.24)'); arch(352, 608, 40, 452); x.fill();
x.fillStyle = D('#e3d3b4', '#30303d'); arch(360, 600, 48, 452); x.fill();
x.restore();
// a thin painted band round the recess: small stars in ochre on indigo
x.save(); x.lineWidth = 9; x.strokeStyle = D('#2e3a5c', '#161a2c'); arch(336, 624, 18, 452); x.stroke(); x.restore();
for (let t = 0; t <= 1.0001; t += 1 / 34) {
  // walk the band's centre line
  const l = 336, r = 624, top = 18, w = r - l, m = (l + r) / 2; let px, py;
  if (t < .25) { px = l; py = 452 - (452 - (top + w * .55)) * (t / .25); }
  else if (t > .75) { px = r; py = (top + w * .55) + (452 - (top + w * .55)) * ((t - .75) / .25); }
  else { const u = (t - .25) / .5, a = Math.PI * (1 - u); px = m + Math.cos(a) * w / 2; py = top + w * .55 - Math.sin(a) * w * .55; }
  x.fillStyle = D('#d2a656', '#6a5a3a'); x.beginPath(); x.moveTo(px, py - 3); x.lineTo(px + 3, py); x.lineTo(px, py + 3); x.lineTo(px - 3, py); x.fill();
}

// --- the window: sky behind a cedar star lattice (the palm, moon and rain are live in front of the sky)
const ARCH = () => arch(390, 570, 54, 310);
x.save(); ARCH(); x.clip();
x.fillStyle = D(lin(0, 54, 0, 310, [[0, '#a9c0cf'], [.6, '#dfe1d8'], [1, '#f3e6cc']]), lin(0, 54, 0, 310, [[0, '#0e1028'], [.7, '#1c2244'], [1, '#2a2c4e']])); x.fillRect(390, 54, 180, 256);
for (let i = 0; i < 5; i++) soft(400 + P.R() * 160, 90 + P.R() * 120, 60, 10, D('#fbf6ec', '#2a3058'), .12, 3);
// a far town wall and a low dome, soft, beyond the palm
x.fillStyle = D('#c9b79a', '#1a1a32'); x.fillRect(390, 282, 180, 30);
x.beginPath(); x.ellipse(432, 284, 26, 22, 0, Math.PI, 0); x.fill(); x.fillRect(456, 270, 8, 14);
x.fillStyle = D('#bba98c', '#161630'); x.fillRect(520, 262, 14, 22); x.beginPath(); x.moveTo(518, 262); x.lineTo(527, 248); x.lineTo(536, 262); x.fill();
x.restore();
// lattice
x.save(); ARCH(); x.clip(); x.strokeStyle = D('#6e4a30', '#141016'); x.lineWidth = 3.4; x.lineJoin = 'round';
for (let y = 112; y <= 292; y += 36) for (let sx = 402 + ((y - 112) / 36 % 2) * 18; sx <= 558; sx += 36) { star(sx, y, 11); x.stroke(); }
x.restore();
x.save(); x.lineWidth = 9; x.strokeStyle = D('#6b4a32', '#18121a'); x.lineJoin = 'round'; ARCH(); x.stroke(); x.restore();
x.save(); x.lineWidth = 2; x.strokeStyle = D('rgba(240,210,160,.35)', 'rgba(120,120,170,.18)'); arch(394, 566, 59, 306); x.stroke(); x.restore();
// the sill, with light on its top edge
poly([[374, 308], [586, 308], [590, 320], [370, 320]], D('#b48a5c', '#2e2428')); x.fillStyle = D('#d6b07c', '#3e3440'); x.fillRect(374, 307, 212, 2.5);

// --- curtain rod and the curtain gathered to the left (the drawn curtain is live)
P.stroke([[300, 34], [660, 34]], D('#5a3c28', '#120e12'), 5, 5);
for (const k of [300, 660]) { x.fillStyle = D('#c8a050', '#5a4a30'); x.beginPath(); x.arc(k, 34, 5, 0, 7); x.fill(); }
{ const cl = D(['#8e3b2c', '#7a3024', '#a24a36'], ['#3e1c20', '#30161a', '#4a2428']);
  x.fillStyle = cl[0]; x.beginPath(); x.moveTo(304, 36); x.lineTo(362, 36); x.bezierCurveTo(359, 120, 368, 180, 360, 250); x.bezierCurveTo(372, 300, 366, 330, 368, 358); x.lineTo(306, 358); x.bezierCurveTo(310, 320, 300, 290, 306, 250); x.bezierCurveTo(300, 180, 308, 110, 304, 36); x.fill();
  for (const [fx, w, col] of [[316, 6, cl[1]], [331, 8, cl[2]], [346, 6, cl[1]], [356, 4, cl[2]]]) P.stroke([[fx, 40], [fx + 2, 140], [fx - 2, 246], [fx + 3, 300], [fx + 1, 354]], col, w, w * .7);
  x.fillStyle = D('rgba(0,0,0,.16)', 'rgba(0,0,0,.3)'); x.fillRect(360, 40, 5, 316);
  P.stroke([[300, 250], [333, 258], [366, 250]], D('#d2a04e', '#6a5432'), 4, 4); }

// --- the Bismillah panel's frame (its words are live text)
rr(108, 88, 202, 82, 4, D('rgba(60,36,20,.2)', 'rgba(0,0,0,.3)'));
rr(104, 84, 202, 82, 4, D('#6b4a32', '#1e161a'));
rr(112, 92, 186, 66, 2, D('#25335a', '#141a30'));
x.strokeStyle = D('#c9a45a', '#6a5a3a'); x.lineWidth = 1.4; x.strokeRect(117, 97, 176, 56);
for (const [cx, cy] of [[117, 97], [293, 97], [117, 153], [293, 153]]) { x.fillStyle = D('#c9a45a', '#6a5a3a'); x.beginPath(); x.moveTo(cx, cy - 4); x.lineTo(cx + 4, cy); x.lineTo(cx, cy + 4); x.lineTo(cx - 4, cy); x.fill(); }

// --- the board of prayer times (text is live): cedar, a cream face, hung from a peg
x.strokeStyle = D('#5a3c28', '#140e12'); x.lineWidth = 1.6; x.beginPath(); x.moveTo(750, 100); x.lineTo(790, 66); x.lineTo(830, 100); x.stroke();
x.fillStyle = D('#5e3e2a', '#140e12'); x.beginPath(); x.arc(790, 64, 4, 0, 7); x.fill();
rr(710, 102, 168, 134, 6, D('rgba(60,36,20,.2)', 'rgba(0,0,0,.3)'));
rr(706, 98, 168, 134, 6, D('#74492e', '#22181a'));
rr(714, 106, 152, 118, 3, D('#f4ecdb', '#625c54'));
for (let i = 0; i < 6; i++) soft(730 + P.R() * 120, 120 + P.R() * 90, 30, 14, D('#e8dcc4', '#58524a'), .08, 2);

// --- shelf of books, a little stand with an open book
x.fillStyle = D('rgba(60,36,20,.18)', 'rgba(0,0,0,.25)'); x.fillRect(744, 309, 140, 6);
x.fillStyle = D('#7a5236', '#22181a'); x.fillRect(740, 300, 140, 9);
P.stroke([[752, 309], [762, 323]], D('#5e3e2a', '#140e12'), 4, 4); P.stroke([[868, 309], [858, 323]], D('#5e3e2a', '#140e12'), 4, 4);
for (const [bx, by, bw, bh, col, coln] of [[752, 250, 16, 50, '#25335a', '#141a30'], [770, 256, 13, 44, '#8e3b2c', '#3a1a1c'], [785, 246, 18, 54, '#5a4a6a', '#24202e'], [805, 258, 12, 42, '#b0884e', '#4a3a28']]) {
  rr(bx, by, bw, bh, 2, D(col, coln)); x.fillStyle = D('rgba(255,240,210,.14)', 'rgba(200,200,255,.05)'); x.fillRect(bx + 1, by + 1, 2.5, bh - 2);
  x.fillStyle = D('#d9b766', '#6a5a3a'); x.fillRect(bx + 3, by + 10, bw - 6, 1.6); x.fillRect(bx + 3, by + bh - 10, bw - 6, 1.6);
}
poly([[828, 300], [858, 264], [870, 268], [842, 300]], D('#5c3a26', '#1a1216'));
poly([[836, 296], [860, 268], [868, 271], [846, 296]], D('#f2e8d4', '#5e5850'));

// --- the tile band: glazed eight-point stars and small crosses, cream ground
x.fillStyle = D('#ece2cf', '#3a3840'); x.fillRect(0, 398, 960, 54);
x.fillStyle = D('#b08a52', '#4a4034'); x.fillRect(0, 396, 960, 3); x.fillRect(0, 450, 960, 3);
for (let i = 0; i < 20; i++) {
  const tx = 24 + i * 48;
  x.fillStyle = D('#2e4a6e', '#1a2236'); star(tx, 425, 9); x.fill('evenodd');
  x.fillStyle = D('#3f6a86', '#222c42'); star(tx, 425, 5.5); x.fill();
  x.fillStyle = D('#d2a656', '#5a4a34'); x.beginPath(); x.arc(tx, 425, 2.2, 0, 7); x.fill();
  x.fillStyle = D('#b5432c', '#4a2224'); x.beginPath(); x.moveTo(tx + 24, 419); x.lineTo(tx + 30, 425); x.lineTo(tx + 24, 431); x.lineTo(tx + 18, 425); x.fill();
}
for (let i = 0; i < 60; i++) { x.fillStyle = D('rgba(255,255,255,.16)', 'rgba(255,255,255,.04)'); x.fillRect(P.R() * 960, 400 + P.R() * 50, 6 + P.R() * 10, 1.2); }

// --- cedar floor in perspective
x.fillStyle = D(lin(0, 452, 0, 540, [[0, '#b8946a'], [1, '#a07c56']]), lin(0, 452, 0, 540, [[0, '#2a2226'], [1, '#221c20']])); x.fillRect(0, 452, 960, 88);
for (const [y0, h] of [[452, 24], [476, 30], [506, 34]]) {
  x.fillStyle = D('rgba(80,50,30,.35)', 'rgba(0,0,0,.4)'); x.fillRect(0, y0, 960, 1.6);
  let px = -P.R() * 200; while (px < 960) { const w = 140 + P.R() * 160; x.fillStyle = D(`rgba(${120 + P.R() * 40 | 0},${80 + P.R() * 30 | 0},50,.12)`, `rgba(${30 + P.R() * 20 | 0},${24 + P.R() * 14 | 0},30,.3)`); x.fillRect(px, y0 + 2, w - 2, h - 2); x.fillStyle = D('rgba(80,50,30,.3)', 'rgba(0,0,0,.35)'); x.fillRect(px + w - 2, y0, 1.6, h); px += w; }
  for (let k = 0; k < 6; k++) P.stroke([[0, y0 + 4 + P.R() * (h - 6)], [960, y0 + 4 + P.R() * (h - 6)]], D('rgba(90,60,30,.12)', 'rgba(0,0,0,.12)'), .8, .8);
}
// shade where the floor meets the wall
x.fillStyle = lin(0, 452, 0, 470, [[0, D('rgba(60,36,20,.3)', 'rgba(0,0,0,.45)')], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 452, 960, 18);

// --- the prayer rug, laid toward the wall: madder field, gold border, a niche at its head
x.fillStyle = D('rgba(60,30,20,.25)', 'rgba(0,0,0,.4)'); poly([[372, 530], [406, 404], [556, 404], [590, 530]], x.fillStyle);
poly([[376, 526], [408, 404], [552, 404], [584, 526]], D('#8a3136', '#3a1a20'));
poly([[386, 518], [413, 412], [547, 412], [574, 518]], D('#d6a356', '#5a4632'));
poly([[391, 514], [417, 416], [543, 416], [569, 514]], D('#6a2a2e', '#2e161a'));
poly([[399, 507], [422, 422], [538, 422], [561, 507]], D('#8a3136', '#3a1a20'));
// small diamonds along the border
for (let i = 0; i < 14; i++) { const t = (i + .5) / 14; for (const [ax, ay, bx2, by2] of [[389, 516, 415, 414], [571, 516, 545, 414]]) { const px2 = ax + (bx2 - ax) * t, py2 = ay + (by2 - ay) * t; x.fillStyle = D('#e8c27a', '#6a5638'); x.beginPath(); x.moveTo(px2, py2 - 2.4); x.lineTo(px2 + 2.4, py2); x.lineTo(px2, py2 + 2.4); x.lineTo(px2 - 2.4, py2); x.fill(); } }
// the niche (mihrab) at the head of the rug, with a hanging lamp shape woven in
x.fillStyle = D('#5f2328', '#28121a'); x.beginPath(); x.moveTo(438, 504); x.lineTo(448, 454); x.bezierCurveTo(452, 437, 465, 428, 480, 428); x.bezierCurveTo(495, 428, 508, 437, 512, 454); x.lineTo(522, 504); x.closePath(); x.fill();
x.strokeStyle = D('#d6a356', '#5a4632'); x.lineWidth = 2; x.stroke();
x.fillStyle = D('#d6a356', '#5a4632'); star(480, 452, 6); x.fill(); x.fillStyle = D('#5f2328', '#28121a'); star(480, 452, 3); x.fill();
for (let i = 0; i < 4; i++) { x.fillStyle = D('#c66a4a', '#4a2a24'); x.beginPath(); x.ellipse(480, 474 + i * 8, 8 - i, 2, 0, 0, 7); x.fill(); }
// woven texture across the rug
x.save(); x.beginPath(); x.moveTo(376, 526); x.lineTo(408, 404); x.lineTo(552, 404); x.lineTo(584, 526); x.closePath(); x.clip();
for (let y = 404; y < 527; y += 2.2) { x.fillStyle = D('rgba(255,220,180,.05)', 'rgba(255,220,200,.025)'); x.fillRect(370, y, 220, 1); }
x.restore();
x.strokeStyle = D('#eadcc4', '#6a6260'); x.lineWidth = 2; for (const fx of [380, 390, 400, 410, 550, 560, 570, 580]) { x.beginPath(); x.moveTo(fx, 527); x.lineTo(fx + (fx < 480 ? -1 : 1), 535); x.stroke(); }

// --- the wudu stool and its brass basin (the ewer, its pour and the ripples are live)
x.fillStyle = D('rgba(60,36,20,.25)', 'rgba(0,0,0,.4)'); x.beginPath(); x.ellipse(154, 502, 82, 7, 0, 0, 7); x.fill();
P.stroke([[88, 466], [82, 500]], D('#6a4630', '#1a1216'), 5, 5); P.stroke([[218, 466], [224, 500]], D('#6a4630', '#1a1216'), 5, 5);
P.stroke([[100, 466], [98, 494]], D('#5a3c28', '#140e12'), 4, 4); P.stroke([[206, 466], [208, 494]], D('#5a3c28', '#140e12'), 4, 4);
rr(76, 455, 154, 12, 2, D('#7a5236', '#22181a')); x.fillStyle = D('#946a48', '#2e2224'); x.fillRect(78, 455, 150, 2.4);
x.fillStyle = D('#a87c34', '#4a3a24'); x.beginPath(); x.ellipse(132, 448, 40, 10, 0, 0, 7); x.fill();
x.fillStyle = D('#b88a3e', '#5a4628'); x.beginPath(); x.moveTo(92, 448); x.bezierCurveTo(96, 460, 114, 466, 132, 466); x.bezierCurveTo(150, 466, 168, 460, 172, 448); x.fill();
x.fillStyle = D('#dcb46a', '#7a6440'); x.beginPath(); x.ellipse(118, 457, 10, 3, -.2, 0, 7); x.fill();
x.fillStyle = D('#8fb0b8', '#3a4a5a'); x.beginPath(); x.ellipse(132, 447, 32, 6.5, 0, 0, 7); x.fill();
x.fillStyle = D('rgba(255,255,255,.35)', 'rgba(200,210,255,.15)'); x.beginPath(); x.ellipse(140, 445.5, 12, 1.6, 0, 0, 7); x.fill();
// a folded towel over the stool's end
poly([[200, 455], [228, 455], [226, 478], [204, 474]], D('#efe6d4', '#6a6468')); x.fillStyle = D('#c66a4a', '#4a2a24'); x.fillRect(204, 470, 22, 2);

// --- sandals left by the door
for (const [sx, sy] of [[26, 520], [40, 534]]) { x.fillStyle = D('#6b4a32', '#22181a'); x.beginPath(); x.moveTo(sx, sy); x.bezierCurveTo(sx + 2, sy - 12, sx + 14, sy - 16, sx + 30, sy - 14); x.bezierCurveTo(sx + 40, sy - 12, sx + 42, sy - 6, sx + 38, sy - 2); x.bezierCurveTo(sx + 32, sy + 4, sx + 10, sy + 6, sx, sy); x.fill(); P.stroke([[sx + 18, sy - 12], [sx + 16, sy - 6], [sx + 22, sy - 2]], D('#3e2a1e', '#0e0a0c'), 3, 3); }

// --- the Qur'an open on its folding stand (rehal)
x.fillStyle = D('rgba(60,36,20,.25)', 'rgba(0,0,0,.4)'); x.beginPath(); x.ellipse(720, 476, 74, 6, 0, 0, 7); x.fill();
P.stroke([[720, 418], [658, 470]], D('#6b4630', '#1e1418'), 8, 8); P.stroke([[720, 418], [782, 470]], D('#5a3a26', '#18101a'), 8, 8);
P.stroke([[650, 474], [674, 474]], D('#5a3a26', '#18101a'), 5, 5); P.stroke([[766, 474], [790, 474]], D('#5a3a26', '#18101a'), 5, 5);
// carved cut-outs on the stand's legs
for (const [cx, cy] of [[700, 436], [740, 436]]) { x.fillStyle = D('#3e2a1e', '#0e0a0c'); star(cx, cy, 3); x.fill(); }
x.fillStyle = D('#25335a', '#141a30'); x.beginPath(); x.moveTo(666, 424); x.bezierCurveTo(684, 412, 702, 412, 720, 421); x.bezierCurveTo(738, 412, 756, 412, 774, 424); x.lineTo(772, 430); x.bezierCurveTo(754, 420, 738, 420, 720, 428); x.bezierCurveTo(702, 420, 686, 420, 668, 430); x.fill();
x.fillStyle = D('#fbf6ea', '#6a645a'); x.beginPath(); x.moveTo(672, 420); x.bezierCurveTo(688, 410, 704, 410, 720, 418); x.lineTo(720, 386); x.bezierCurveTo(704, 378, 688, 378, 672, 388); x.fill();
x.fillStyle = D('#f3ecdc', '#625c54'); x.beginPath(); x.moveTo(720, 418); x.bezierCurveTo(736, 410, 752, 410, 768, 420); x.lineTo(768, 388); x.bezierCurveTo(752, 378, 736, 378, 720, 386); x.fill();
// a gilt border on each page and lines of text, not legible (the recitation is the words)
x.strokeStyle = D('#c9a45a', '#6a5a3a'); x.lineWidth = 1;
x.beginPath(); x.moveTo(676, 416); x.bezierCurveTo(690, 408, 704, 408, 716, 414); x.lineTo(716, 389); x.bezierCurveTo(704, 383, 690, 383, 676, 391); x.closePath(); x.stroke();
x.beginPath(); x.moveTo(724, 414); x.bezierCurveTo(736, 408, 750, 408, 764, 416); x.lineTo(764, 391); x.bezierCurveTo(750, 383, 736, 383, 724, 389); x.closePath(); x.stroke();
for (let k = 0; k < 4; k++) { const y = 396 + k * 5; P.stroke([[680, y], [692, y - 3], [712, y]], D('rgba(80,64,50,.6)', 'rgba(40,36,34,.6)'), 1, 1); P.stroke([[728, y], [748, y - 3], [760, y]], D('rgba(80,64,50,.6)', 'rgba(40,36,34,.6)'), 1, 1); }
P.stroke([[720, 418], [720, 440], [717, 446]], D('#b5432c', '#4a2224'), 2, 2);

// --- the qibla compass's brass case (the needle is live)
x.fillStyle = D('rgba(60,40,20,.25)', 'rgba(0,0,0,.4)'); x.beginPath(); x.ellipse(640, 513, 31, 8, 0, 0, 7); x.fill();
x.fillStyle = D('#9a7032', '#4a3a24'); x.beginPath(); x.ellipse(640, 508, 30, 12, 0, 0, 7); x.fill();
x.fillStyle = D('#b88a3e', '#5a4628'); x.beginPath(); x.ellipse(640, 506, 30, 12, 0, 0, 7); x.fill();
x.fillStyle = D('#f4ecdb', '#5a544c'); x.beginPath(); x.ellipse(640, 504, 25, 9.5, 0, 0, 7); x.fill();
x.strokeStyle = D('rgba(90,70,50,.5)', 'rgba(30,30,30,.5)'); x.lineWidth = .8; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; x.beginPath(); x.moveTo(640 + Math.cos(a) * 21, 504 + Math.sin(a) * 8); x.lineTo(640 + Math.cos(a) * 24, 504 + Math.sin(a) * 9); x.stroke(); }

// --- the bakhoor burner: a stepped cedar base and a brass bowl (the ember and smoke are live)
x.fillStyle = D('rgba(60,36,20,.25)', 'rgba(0,0,0,.4)'); x.beginPath(); x.ellipse(886, 472, 30, 5, 0, 0, 7); x.fill();
poly([[862, 470], [910, 470], [904, 460], [868, 460]], D('#7a5236', '#22181a'));
poly([[876, 460], [896, 460], [892, 446], [880, 446]], D('#6a4630', '#1e1418'));
x.fillStyle = D('#b88a3e', '#5a4628'); x.beginPath(); x.moveTo(864, 446); x.lineTo(908, 446); x.bezierCurveTo(906, 430, 898, 422, 886, 422); x.bezierCurveTo(874, 422, 866, 430, 864, 446); x.fill();
x.fillStyle = D('#dcb46a', '#7a6440'); x.beginPath(); x.ellipse(876, 436, 4, 6, .3, 0, 7); x.fill();
P.stroke([[862, 424], [910, 424]], D('#8a6428', '#3a2e1e'), 3, 3);
for (const [cx, cy] of [[886, 452], [870, 465], [902, 465]]) { x.fillStyle = D('#c9a45a', '#5a4a30'); x.beginPath(); x.moveTo(cx, cy - 2.4); x.lineTo(cx + 2.4, cy); x.lineTo(cx, cy + 2.4); x.lineTo(cx - 2.4, cy); x.fill(); }

// --- light: by day the window throws a warm wash on the recess; by night the room is moonlit and cool
if (DAY) { blurred(40, () => { x.fillStyle = 'rgba(255,240,205,.22)'; arch(380, 580, 60, 452); x.fill(); }); }
else { blurred(50, () => { x.fillStyle = 'rgba(140,150,210,.10)'; arch(370, 590, 50, 452); x.fill(); }); }
if (DAY) blurred(22, () => poly([[396, 120], [566, 120], [700, 452], [520, 452]], 'rgba(255,236,190,.10)'));
// corners fall into shade
x.fillStyle = lin(0, 0, 960, 0, [[0, D('rgba(60,36,20,.2)', 'rgba(4,4,12,.35)')], [.22, 'rgba(0,0,0,0)'], [.78, 'rgba(0,0,0,0)'], [1, D('rgba(60,36,20,.2)', 'rgba(4,4,12,.35)')]]); x.fillRect(0, 0, 960, 540);
x.fillStyle = lin(0, 0, 0, 120, [[0, D('rgba(60,36,20,.12)', 'rgba(4,4,12,.3)')], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, 960, 120);
