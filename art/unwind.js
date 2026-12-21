// Hideout, Unwind: a living room in the last light of the day. A whitewashed stone fireplace on the
// left, a window holding a peach-and-violet sky over a line of trees, a deep rose sofa with a knitted
// blanket and a round cushion, a side table and a reading lamp. Flat gouache shapes with no outlines.
// The flames, the rain, the cat, the tea, the speaker, the journal and the phone are live on top.
// Always early evening. Units 960 x 540 (canvas 2x). Original art.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 9091);
const soft = (cx, cy, rx, ry, col, a, layers = 4) => P.wash(P.blob(cx, cy, rx, ry, 14), col, { layers, alpha: a, spread: .5 });
const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const rr = (x0, y0, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fill(); };
const blurred = (b, fn) => { x.save(); x.filter = `blur(${b}px)`; fn(); x.restore(); };
const lightShape = (pts, col, b) => blurred(b, () => poly(pts, col));
const texture = (pts, cols, n, a) => { x.save(); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip(); const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; for (let i = 0; i < n; i++) soft(x0 + P.R() * (x1 - x0), y0 + P.R() * (y1 - y0), 30 + P.R() * 60, 16 + P.R() * 30, cols[i % cols.length], a); x.restore(); };

// --- walls: warm clay plaster in the evening, picture rail, oak floor
x.fillStyle = lin(0, 0, 0, 452, [[0, '#5a3e3a'], [.6, '#7a5448'], [1, '#86604e']]); x.fillRect(0, 0, 960, 452);
texture([[0, 0], [960, 0], [960, 452], [0, 452]], ['#8a6452', '#6a4a42', '#946a56'], 18, .05);
x.fillStyle = '#4a302c'; x.fillRect(0, 54, 960, 5);
x.fillStyle = lin(0, 452, 0, 540, [[0, '#5a3a26'], [1, '#7a5034']]); x.fillRect(0, 452, 960, 88);
for (const yy of [472, 498, 528]) P.stroke([[0, yy], [960, yy]], 'rgba(30,14,8,.3)', .8, .8);
for (let k = 0; k < 14; k++) P.stroke([[k * 74 + (k % 2) * 30, 452], [k * 74 + (k % 2) * 30, 472]], 'rgba(30,14,8,.25)', .8, .8);
x.fillStyle = '#3a2418'; x.fillRect(0, 446, 960, 8);

// --- window: the sky after sunset over a line of trees (the rain is live)
x.save(); x.beginPath(); x.rect(420, 70, 200, 190); x.clip();
x.fillStyle = lin(0, 70, 0, 260, [[0, '#4a3a6a'], [.45, '#a8708a'], [.8, '#e8a07a'], [1, '#f0c090']]); x.fillRect(420, 70, 200, 190);
soft(520, 140, 90, 12, '#c88aa0', .18, 5); soft(470, 110, 60, 8, '#6a5280', .2, 4);
for (let k = 0; k < 16; k++) { const tx = 420 + k * 14 + P.R() * 6, th = 22 + P.R() * 30; x.fillStyle = '#3a2a3a'; x.beginPath(); x.ellipse(tx, 236 - th * .4, 12 + P.R() * 6, th * .6, 0, 0, 7); x.fill(); }
poly([[420, 260], [420, 232], [620, 232], [620, 260]], '#3a2a3a');
poly([[420, 260], [420, 244], [480, 240], [540, 246], [620, 238], [620, 260]], '#2a1e2c');
x.restore();
x.fillStyle = '#efe4d2'; x.fillRect(414, 64, 212, 6); x.fillRect(414, 260, 212, 8); x.fillRect(414, 64, 6, 204); x.fillRect(620, 64, 6, 204); x.fillRect(517, 70, 6, 190); x.fillRect(420, 162, 200, 6);
poly([[404, 268], [636, 268], [640, 278], [400, 278]], '#e6d8c2');
// evening light from the window laid on the wall and the floor
lightShape([[420, 278], [620, 278], [700, 452], [380, 452]], 'rgba(240,170,130,.10)', 20);

// --- fireplace: whitewashed stone, a deep black opening, a timber mantel with a few things on it
rr(40, 262, 220, 190, 2, '#d8ccba'); texture([[40, 262], [260, 262], [260, 452], [40, 452]], ['#c4b6a2', '#e6dccc', '#b8a892'], 14, .12);
for (let r = 0; r < 8; r++) for (let k = 0; k < 5; k++) { if (P.R() < .3) continue; x.fillStyle = 'rgba(120,100,80,.16)'; x.fillRect(46 + k * 44 + (r % 2) * 22, 270 + r * 22, 40, 1.4); }
x.fillStyle = '#161012'; x.beginPath(); x.moveTo(90, 452); x.lineTo(90, 340); x.quadraticCurveTo(150, 306, 210, 340); x.lineTo(210, 452); x.closePath(); x.fill();
x.fillStyle = lin(0, 380, 0, 452, [[0, 'rgba(120,40,20,0)'], [1, 'rgba(160,60,24,.5)']]); x.fillRect(90, 380, 120, 72);
x.fillStyle = '#3a2a22'; x.fillRect(108, 440, 84, 8); x.fillStyle = '#5a3a26'; x.fillRect(116, 432, 70, 9);
rr(30, 246, 240, 18, 2, '#6a4430'); x.fillStyle = '#4a2e1e'; x.fillRect(30, 262, 240, 4);
x.fillStyle = '#e8dcc6'; x.fillRect(100, 214, 42, 32); x.fillStyle = '#8a6a8a'; x.fillRect(104, 218, 34, 24);
x.fillStyle = '#5a6a4a'; x.beginPath(); x.ellipse(236, 238, 12, 10, 0, 0, 7); x.fill(); x.fillStyle = '#b8846a'; x.fillRect(228, 238, 16, 8);
// hearth stone
poly([[30, 452], [270, 452], [284, 468], [16, 468]], '#b8aa96');
// basket of logs by the fire
poly([[270, 410], [320, 410], [314, 452], [276, 452]], '#7a5a3a'); for (const [lx, ly] of [[284, 404], [304, 404], [294, 396]]) { x.fillStyle = '#5a3a22'; x.beginPath(); x.ellipse(lx, ly, 10, 6, 0, 0, 7); x.fill(); x.fillStyle = '#c09a6a'; x.beginPath(); x.ellipse(lx + 7, ly, 3, 5, 0, 0, 7); x.fill(); }

// --- sofa: deep rose velvet, rolled arms, a knitted blanket and a round cushion
const rose = '#8a4a52', roseD = '#6a343c', roseL = '#a45e64';
rr(330, 266, 440, 104, 26, rose); texture([[330, 266], [770, 266], [770, 370], [330, 370]], [roseL, roseD], 10, .12);
x.fillStyle = roseD; x.fillRect(548, 274, 3, 90);
rr(310, 356, 480, 68, 8, roseL); x.fillStyle = 'rgba(60,20,30,.25)'; x.fillRect(310, 410, 480, 14); x.fillRect(548, 358, 3, 52);
rr(292, 306, 58, 126, 26, rose); rr(750, 306, 58, 126, 26, rose);
x.fillStyle = roseD; x.fillRect(292, 400, 58, 32); x.fillRect(750, 400, 58, 32);
x.fillStyle = '#2a1812'; x.fillRect(320, 430, 10, 20); x.fillRect(772, 430, 10, 20);
blurred(5, () => { x.fillStyle = 'rgba(20,8,6,.4)'; x.fillRect(296, 446, 512, 8); });
// round cushion where the cat sleeps
x.fillStyle = '#d8b880'; x.beginPath(); x.ellipse(435, 340, 64, 22, 0, 0, 7); x.fill(); x.fillStyle = '#c4a46c'; x.beginPath(); x.ellipse(435, 346, 54, 12, 0, 0, 7); x.fill();
// knitted blanket over the right side, in cream with ochre bands
poly([[560, 290], [700, 296], [720, 408], [550, 410]], '#e6dac6');
for (const [y0, y1] of [[318, 330], [376, 388]]) poly([[556, y0], [708, y0 + 4], [710, y1 + 4], [555, y1]], '#c8944a');
for (let k = 0; k < 16; k++) P.stroke([[564 + k * 9, 294], [558 + k * 10, 408]], 'rgba(120,90,60,.14)', 1, 1);
for (let k = 0; k < 8; k++) P.stroke([[552 + k * 22, 410], [552 + k * 22, 420]], '#e6dac6', 2, 1.6);

// --- side table and a reading lamp on the right
x.fillStyle = '#4a2e1e'; x.fillRect(770, 360, 60, 6); x.fillRect(796, 366, 6, 86); x.fillRect(780, 446, 40, 6);
x.fillStyle = '#2a1c16'; x.fillRect(878, 200, 4, 252); x.fillRect(856, 448, 48, 6);
poly([[846, 200], [914, 200], [898, 150], [862, 150]], '#e0b884'); for (let k = 0; k < 8; k++) P.stroke([[850 + k * 8.5, 199], [864 + k * 4.6, 151]], 'rgba(150,90,40,.22)', 1, 1);
x.fillStyle = 'rgba(255,230,180,.85)'; x.fillRect(848, 198, 64, 3);
lightShape([[846, 202], [914, 202], [960, 452], [760, 452]], 'rgba(250,190,120,.12)', 20);
lightShape([[820, 150], [940, 150], [940, 210], [820, 210]], 'rgba(250,200,140,.08)', 22);
// framed print and a small shelf of books over the sofa
rr(680, 120, 120, 84, 2, '#3a2620'); rr(687, 127, 106, 70, 1, '#e8d2b0'); for (const [lx, ly, a, col] of [[722, 186, -.5, '#7a6a4a'], [740, 180, 0, '#8a7a52'], [758, 186, .5, '#6a5a40']]) { x.fillStyle = col; x.beginPath(); x.ellipse(lx, ly - 22, 9, 26, a, 0, 7); x.fill(); P.stroke([[lx, ly + 6], [lx + Math.sin(a) * 26, ly - 44]], 'rgba(40,30,20,.35)', 1, 1); }

// --- rug: a soft wool rug with a plain border (the journal and phone are live on it)
x.fillStyle = '#a88a6e'; x.beginPath(); x.ellipse(550, 494, 230, 26, 0, 0, 7); x.fill();
x.fillStyle = '#c4a888'; x.beginPath(); x.ellipse(550, 494, 214, 21, 0, 0, 7); x.fill();

// --- firelight on the hearth and the floor, and an evening dimness in the far corners
lightShape([[60, 440], [240, 440], [330, 540], [-20, 540]], 'rgba(240,140,70,.12)', 24);
x.fillStyle = lin(0, 0, 960, 0, [[0, 'rgba(20,8,10,.25)'], [.3, 'rgba(0,0,0,0)'], [.8, 'rgba(0,0,0,0)'], [1, 'rgba(20,8,10,.2)']]); x.fillRect(0, 0, 960, 540);
x.fillStyle = lin(0, 0, 0, 80, [[0, 'rgba(20,8,10,.3)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, 960, 80);
