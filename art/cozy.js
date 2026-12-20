// Hideout, Cozy room (preview): a small room on a rainy night, painted. A deep window onto a dark
// valley with a few lit farmhouses, heavy rust curtains, an armchair under a floor lamp, a record
// player on a low cabinet, a wood stove on a brick hearth, a braided rug with the cat asleep on it.
// Flat gouache shapes, no outlines; light is laid into surfaces as washes, never as halo circles.
// Original art. Units are 960 x 540 (the canvas is scaled 2x).
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 1207);
const soft = (cx, cy, rx, ry, col, a, layers = 4) => P.wash(P.blob(cx, cy, rx, ry, 14), col, { layers, alpha: a, spread: .5 });
const quad = (pts, col, a, layers = 6, spread = .06) => P.wash(pts.map(([px, py]) => [px, py, .05]), col, { layers, alpha: a, spread, depth: 2 });
const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const FLOOR = 428;
// Light that lands on things: a shape filled once and blurred, so it has a direction but no hard edge.
const lightShape = (pts, col, blur) => { x.save(); x.filter = `blur(${blur}px)`; poly(pts, col); x.restore(); };
const rr = (x0, y0, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fill(); };

// --- back wall: warm plaster, darker up high and in the corners; lamp and fire warm it from each side
x.fillStyle = lin(0, 0, 0, FLOOR, [[0, '#2a1d1c'], [.5, '#47302a'], [1, '#55392d']]); x.fillRect(0, 0, 960, FLOOR);
for (const [col, a] of [['#5e4334', .09], ['#2c1f1d', .1], ['#6a4a36', .06]]) for (let i = 0; i < 7; i++) soft(P.R() * 960, 60 + P.R() * 340, 90 + P.R() * 120, 40 + P.R() * 60, col, a);
x.fillStyle = lin(0, 0, 260, 0, [[0, 'rgba(225,150,80,.26)'], [1, 'rgba(225,150,80,0)']]); x.fillRect(0, 80, 260, FLOOR - 80);
x.fillStyle = lin(960, 0, 700, 0, [[0, 'rgba(230,120,60,.28)'], [1, 'rgba(230,120,60,0)']]); x.fillRect(700, 120, 260, FLOOR - 120);
x.fillStyle = lin(0, 0, 0, 90, [[0, 'rgba(10,6,8,.55)'], [1, 'rgba(10,6,8,0)']]); x.fillRect(0, 0, 960, 90);
// a picture rail and a low wainscot of painted boards
x.fillStyle = '#2b1c17'; x.fillRect(0, 300, 960, 128);
for (let X = 8; X < 960; X += 46) { P.stroke([[X, 306], [X + P.g() * .6, 426]], 'rgba(12,7,6,.5)', 1.2, 1.2); P.stroke([[X + 3, 308], [X + 3, 424]], 'rgba(230,160,100,.06)', 1, 1); }
x.fillStyle = '#3b271e'; x.fillRect(0, 296, 960, 8); P.stroke([[0, 297], [960, 297]], 'rgba(240,180,120,.22)', 1, 1);

// --- the window: rain over a dark valley with a few farmhouse lights
const W0 = 336, W1 = 624, WT = 66, WB = 300;
x.save(); x.beginPath(); x.rect(W0, WT, W1 - W0, WB - WT); x.clip();
x.fillStyle = lin(0, WT, 0, WB, [[0, '#0d1424'], [.55, '#1c2840'], [1, '#2f3447']]); x.fillRect(W0, WT, W1 - W0, WB - WT);
soft(470, 120, 160, 40, '#2b3858', .12, 5); // cloud bank
const hill = (pts, col) => { poly([[W0 - 10, WB + 10], ...pts, [W1 + 10, WB + 10]], col); };
hill([[W0 - 10, 210], [380, 190], [430, 202], [500, 178], [560, 196], [W1 + 10, 186]], '#18203a');
hill([[W0 - 10, 238], [400, 228], [470, 240], [540, 222], [W1 + 10, 236]], '#111829');
for (const [hx, hy] of [[392, 233], [520, 228], [585, 238]]) { x.fillStyle = '#0b0f1b'; x.fillRect(hx - 9, hy - 7, 18, 9); poly([[hx - 11, hy - 7], [hx, hy - 14], [hx + 11, hy - 7]], '#0b0f1b'); x.fillStyle = 'rgba(240,180,100,.9)'; x.fillRect(hx - 4, hy - 4, 3, 3); }
hill([[W0 - 10, 268], [420, 262], [500, 270], [W1 + 10, 258]], '#0a0e18');
// rain: long faint streaks outside, drops and runs on the glass
for (let i = 0; i < 160; i++) { const rx = W0 + P.R() * (W1 - W0), ry = WT + P.R() * (WB - WT); P.stroke([[rx, ry], [rx - 3, ry + 12 + P.R() * 10]], 'rgba(170,190,220,.18)', .7, .4); }
for (let i = 0; i < 55; i++) { const rx = W0 + P.R() * (W1 - W0), ry = WT + 20 + P.R() * (WB - WT - 20); x.fillStyle = 'rgba(200,214,235,.35)'; x.beginPath(); x.arc(rx, ry, .8 + P.R() * 1.6, 0, 7); x.fill(); if (P.R() < .35) P.stroke([[rx, ry - 20 - P.R() * 20], [rx + P.g() * .5, ry]], 'rgba(200,214,235,.14)', .6, 1.2); }
// warm room reflected faintly in the lower glass
x.fillStyle = lin(0, 200, 0, WB, [[0, 'rgba(220,140,80,0)'], [1, 'rgba(220,140,80,.10)']]); x.fillRect(W0, 200, W1 - W0, WB - 200);
x.restore();
// frame, glazing bars, deep sill
const frame = '#2d1e18';
x.fillStyle = frame; x.fillRect(W0 - 12, WT - 12, W1 - W0 + 24, 12); x.fillRect(W0 - 12, WT, 12, WB - WT); x.fillRect(W1, WT, 12, WB - WT);
x.fillRect(478, WT, 6, WB - WT); x.fillRect(W0, 178, W1 - W0, 6);
P.stroke([[W0 - 12, WT - 11], [W1 + 12, WT - 11]], 'rgba(240,170,110,.18)', 1, 1);
poly([[W0 - 30, WB], [W1 + 30, WB], [W1 + 46, WB + 18], [W0 - 46, WB + 18]], '#5a3a28'); x.fillStyle = '#3a2519'; x.fillRect(W0 - 46, WB + 18, W1 - W0 + 92, 7);
P.stroke([[W0 - 30, WB + 1], [W1 + 30, WB + 1]], 'rgba(250,200,140,.3)', 1, 1);
// on the sill: a cushion, a mug, a small fern in a clay pot
rr(358, WB - 9, 68, 16, 7, '#7d4f35'); rr(362, WB - 8, 60, 5, 3, 'rgba(230,170,120,.25)');
x.fillStyle = '#d9cbb2'; x.fillRect(452, WB - 14, 13, 16); P.stroke([[465, WB - 10], [470, WB - 7], [465, WB - 3]], '#d9cbb2', 2, 2);
poly([[574, WB + 2], [596, WB + 2], [600, WB - 16], [570, WB - 16]], '#a4583a');
for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .32; P.stroke([[585, WB - 16], [585 + Math.cos(a) * 14, WB - 26 + Math.sin(a) * 8], [585 + Math.cos(a) * 26, WB - 26 + Math.sin(a) * 18]], i % 2 ? '#4f6a3e' : '#3f5634', 2.2, .6); }

// --- curtains: heavy rust linen on a dark rod, gathered to the sides
P.stroke([[W0 - 70, 52], [W1 + 70, 52]], '#1a110d', 4, 4);
const curtain = (x0, x1, inner, dir) => {
  const pts = [[x0, 54], [x1, 54], [inner, 200], [x1 + dir * 4, 360], [x0, 362]];
  poly(pts, '#6e2f22');
  for (let k = 0; k < 6; k++) { const fx = x0 + (x1 - x0) * (k + .5) / 6; const fx2 = fx + (inner - x1) * .55 * ((k + .5) / 6); P.stroke([[fx, 58], [fx2, 200], [fx + dir * 2, 358]], k % 2 ? 'rgba(30,10,8,.38)' : 'rgba(210,110,80,.16)', 5, 3); }
  quad([[x0, 54], [x1, 54], [x1 + dir * 4, 360], [x0, 362]], '#8a3c2a', .05, 8, .1);
};
curtain(W0 - 66, W0 + 8, W0 + 22, 1);
curtain(W1 + 66, W1 - 8, W1 - 22, -1);

// --- floor: wide boards running into the room, warm where the stove lights them
x.fillStyle = lin(0, FLOOR, 0, 540, [[0, '#2b1a13'], [1, '#3e2617']]); x.fillRect(0, FLOOR, 960, 112);
const VX = 480, VY = 240;
for (let k = -14; k <= 14; k++) { const bx = 480 + k * 78; const t0 = (FLOOR - VY) / (540 - VY); P.stroke([[VX + (bx - VX) * t0, FLOOR], [bx, 540]], 'rgba(10,5,3,.45)', .8, 1.6); }
for (const yy of [446, 470, 500]) P.stroke([[0, yy], [960, yy]], 'rgba(10,5,3,.18)', .6, .6);
lightShape([[690, FLOOR + 6], [940, FLOOR + 6], [990, 560], [600, 560]], 'rgba(214,120,58,.22)', 26);
lightShape([[30, FLOOR + 4], [250, FLOOR + 4], [300, 540], [-20, 540]], 'rgba(230,160,90,.16)', 24);
x.fillStyle = '#1c120d'; x.fillRect(0, FLOOR - 2, 960, 5); // skirting shadow

// --- braided round rug, the cat asleep on it
const RX = 470, RY = 492;
for (let r = 0; r < 7; r++) { x.fillStyle = ['#7a3a2a', '#a9773f', '#5a3b4a', '#8e5534', '#c49a5a', '#6a3a2c', '#9a6a3c'][r]; x.beginPath(); x.ellipse(RX, RY, 170 - r * 22, 38 - r * 5, 0, 0, 7); x.fill(); }
for (let r = 0; r < 14; r++) P.stroke(curve([[RX - 168 + r * 11, RY + 2], [RX, RY + 38 - r * 2.6], [RX + 168 - r * 11, RY + 2]]), 'rgba(20,10,6,.12)', .7, .7);
quad([[RX - 170, RY], [RX + 170, RY], [RX + 150, RY + 26], [RX - 150, RY + 26]], '#000', .03, 6);
// cat: a curled loaf, grey-brown with a darker tail wrapped round, ears just showing
const cat = '#6d5a4e';
soft(486, 488, 46, 10, '#1a0f0a', .18, 6);
x.fillStyle = cat; x.beginPath(); x.ellipse(482, 474, 40, 17, -.06, 0, 7); x.fill();
x.beginPath(); x.ellipse(452, 470, 16, 13, .2, 0, 7); x.fill();
poly([[441, 462], [444, 448], [452, 459]], cat); poly([[455, 458], [463, 447], [465, 461]], cat);
P.stroke(curve([[520, 478], [512, 490], [480, 492], [452, 484]]), '#4c3c33', 6, 3);
x.fillStyle = 'rgba(214,150,100,.22)'; x.beginPath(); x.ellipse(500, 466, 22, 6, -.1, Math.PI, 0); x.fill(); // stove light on the back
P.stroke([[446, 471], [452, 472]], '#2a1d18', 1.2, 1); P.stroke([[456, 471], [462, 470]], '#2a1d18', 1.2, 1);

// --- left: a floor lamp, an armchair with a throw, books on the floor
// lamp: thin brass pole, a pleated linen shade lit from within
P.stroke([[118, 424], [118, 140]], '#3a2a1c', 3, 3); x.fillStyle = '#2a1c12'; x.beginPath(); x.ellipse(118, 426, 14, 3, 0, 0, 7); x.fill();
poly([[90, 140], [146, 140], [158, 96], [78, 96]], '#e9c48a');
for (let k = 0; k < 9; k++) P.stroke([[80 + k * 9.6, 97], [92 + k * 6.6, 139]], 'rgba(150,90,40,.25)', 1, 1);
x.fillStyle = 'rgba(255,230,180,.85)'; x.fillRect(92, 138, 52, 3);
lightShape([[96, 144], [140, 144], [214, 420], [26, 420]], 'rgba(241,192,122,.12)', 18); // lamplight falling on the chair
// armchair: mustard velvet wingback, three-quarter view towards the window
const ch = '#a87a2c', chD = '#6e4e1c', chL = '#c99a46';
x.fillStyle = '#1c120c'; x.fillRect(146, 412, 7, 18); x.fillRect(276, 410, 7, 18); x.fillRect(166, 404, 6, 16);
x.save(); x.filter = 'blur(6px)'; x.fillStyle = 'rgba(10,5,3,.45)'; x.beginPath(); x.ellipse(214, 428, 90, 9, 0, 0, 7); x.fill(); x.restore();
x.fillStyle = chD; x.beginPath(); x.moveTo(150, 406); x.bezierCurveTo(140, 330, 150, 296, 200, 290); x.bezierCurveTo(240, 286, 258, 300, 258, 330); x.lineTo(262, 404); x.closePath(); x.fill(); // back and wings
x.fillStyle = lin(150, 0, 258, 0, [[0, 'rgba(255,210,140,.18)'], [1, 'rgba(255,210,140,0)']]); x.fill();
rr(158, 360, 120, 30, 10, ch); // seat cushion
x.fillStyle = lin(0, 360, 0, 390, [[0, 'rgba(255,220,150,.25)'], [1, 'rgba(0,0,0,0)']]); x.beginPath(); x.roundRect(158, 360, 120, 30, 10); x.fill();
rr(150, 384, 136, 30, 6, chD); // front of the seat
rr(136, 336, 30, 80, 13, ch); rr(136, 336, 30, 14, 7, chL); // near arm, rolled
rr(262, 334, 28, 80, 13, chD); // far arm
// a knitted throw over the far arm and the seat edge, with a red stripe and a fringe
x.fillStyle = '#e2d4b9'; x.beginPath(); x.moveTo(250, 332); x.bezierCurveTo(272, 326, 292, 330, 294, 342); x.lineTo(298, 400); x.bezierCurveTo(290, 410, 270, 412, 256, 404); x.bezierCurveTo(250, 380, 246, 356, 250, 332); x.fill();
for (let k = 0; k < 8; k++) P.stroke(curve([[254 + k * 5, 334], [256 + k * 5.2, 370], [258 + k * 5, 404]]), 'rgba(140,110,80,.22)', 1, 1);
P.stroke(curve([[251, 370], [274, 374], [297, 372]]), '#a33a2a', 4, 4);
for (let k = 0; k < 10; k++) P.stroke([[258 + k * 4, 405 + Math.sin(k) * 2], [258 + k * 4 + P.g(), 413 + Math.sin(k) * 2]], '#d9c8a8', 1, .6);
// books: a short stack by the chair
for (const [bx, by, bw, col] of [[34, 418, 62, '#6a2f28'], [38, 408, 56, '#2f4256'], [32, 399, 60, '#b28a4a'], [40, 391, 50, '#47613f']]) { x.fillStyle = col; x.fillRect(bx, by, bw, 9); x.fillStyle = 'rgba(240,220,190,.5)'; x.fillRect(bx + bw - 4, by + 2, 3, 5); }

// --- centre-left: a low cabinet with the record player, records in a crate below
x.fillStyle = '#4a2f20'; x.fillRect(300, 346, 120, 80); x.fillStyle = '#5b3a27'; x.fillRect(296, 340, 128, 8);
P.stroke([[360, 352], [360, 424]], 'rgba(10,5,3,.5)', 1, 1); x.fillStyle = '#c8a060'; x.fillRect(352, 384, 3, 6); x.fillRect(365, 384, 3, 6);
for (let k = 0; k < 9; k++) { x.fillStyle = ['#c43c2a', '#2a3b5c', '#e0b45a', '#1a1a1a', '#6a8a4a', '#d9cbb2', '#8a3c5a', '#2a2a2a', '#c8743a'][k]; x.fillRect(306 + k * 12, 358 + (k % 3), 10, 26); }
x.fillStyle = '#2b1d16'; x.fillRect(318, 324, 86, 18); // turntable plinth
x.fillStyle = '#121010'; x.beginPath(); x.ellipse(352, 324, 30, 6, 0, 0, 7); x.fill();
x.fillStyle = '#b8402e'; x.beginPath(); x.ellipse(352, 324, 7, 1.6, 0, 0, 7); x.fill();
P.stroke([[396, 318], [384, 322], [368, 325]], '#cfc6b4', 1.6, 1.2);

// --- right: a cast-iron wood stove on a brick hearth, a kettle, logs
poly([[690, 432], [930, 432], [944, 452], [676, 452]], '#6e3a2c');
for (let k = 0; k < 10; k++) P.stroke([[684 + k * 26, 434], [680 + k * 26, 451]], 'rgba(30,12,8,.4)', 1, 1);
x.fillStyle = '#7a3e2c'; x.fillRect(700, 196, 220, 236); // brick chimney breast
x.save(); x.beginPath(); x.rect(700, 196, 220, 236); x.clip();
for (let row = 0; row < 15; row++) for (let k = 0; k < 8; k++) { if (P.R() < .25) continue; x.fillStyle = P.R() < .5 ? 'rgba(40,14,10,.25)' : 'rgba(200,110,70,.12)'; x.fillRect(700 + k * 28 + (row % 2) * 14, 198 + row * 15.6, 26, 14); }
x.restore();
quad([[700, 196], [920, 196], [920, 432], [700, 432]], '#1a0c08', .06, 6, .08);
const stove = '#1d1a1a';
x.fillStyle = stove; x.fillRect(742, 320, 136, 104); x.fillRect(734, 312, 152, 10); x.fillRect(796, 60, 26, 254); // body, top, flue
x.fillRect(748, 424, 8, 10); x.fillRect(864, 424, 8, 10);
// the fire behind the glass door: embers low, flames up, painted not glowing
x.fillStyle = '#2a120a'; x.fillRect(758, 336, 104, 70);
x.save(); x.beginPath(); x.rect(758, 336, 104, 70); x.clip();
x.fillStyle = lin(0, 336, 0, 406, [[0, '#2a120a'], [1, '#7a2a12']]); x.fillRect(758, 336, 104, 70);
const flame = (fx, h, w, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(fx - w, 402); x.bezierCurveTo(fx - w, 402 - h * .5, fx - w * .2, 402 - h * .7, fx + w * .15, 402 - h); x.bezierCurveTo(fx + w * .3, 402 - h * .6, fx + w, 402 - h * .45, fx + w, 402); x.closePath(); x.fill(); };
x.save(); x.filter = 'blur(1.2px)';
for (const [fx, h, w] of [[778, 34, 11], [796, 48, 14], [816, 56, 15], [836, 42, 13], [850, 28, 9]]) flame(fx, h, w, '#e0602a');
for (const [fx, h, w] of [[790, 30, 9], [812, 42, 10], [832, 30, 9]]) flame(fx, h, w, '#f3a046');
for (const [fx, h, w] of [[806, 22, 6], [822, 18, 5]]) flame(fx, h, w, '#ffe0a0');
x.restore();
x.fillStyle = '#3a1f14'; x.fillRect(768, 398, 84, 8);
x.restore();
x.strokeStyle = '#2c2828'; x.lineWidth = 4; x.strokeRect(758, 336, 104, 70); P.stroke([[810, 336], [810, 406]], '#2c2828', 3, 3);
P.stroke([[742, 321], [878, 321]], 'rgba(255,170,110,.25)', 1, 1); P.stroke([[874, 322], [874, 422]], 'rgba(255,150,90,.3)', 1.4, 1);
// kettle on the stove top
x.fillStyle = '#7a5a3a'; x.beginPath(); x.ellipse(842, 300, 20, 13, 0, 0, 7); x.fill(); x.fillRect(822, 300, 40, 12);
P.stroke(curve([[828, 292], [842, 274], [856, 292]]), '#3a2a1c', 2.4, 2.4); P.stroke([[862, 298], [876, 290]], '#7a5a3a', 4, 2);
P.stroke([[826, 296], [836, 292]], 'rgba(255,220,170,.4)', 1.4, 1);
// a basket of logs
poly([[890, 404], [946, 404], [940, 432], [896, 432]], '#6a4a2a');
for (const [lx, ly] of [[904, 398], [924, 398], [914, 388]]) { x.fillStyle = '#5a3a22'; x.beginPath(); x.ellipse(lx, ly, 11, 6, 0, 0, 7); x.fill(); x.fillStyle = '#b08a5a'; x.beginPath(); x.ellipse(lx + 8, ly, 3, 5, 0, 0, 7); x.fill(); }

// --- a framed print above the chair: an original little mountain at dusk
x.fillStyle = '#2a1a12'; x.fillRect(160, 160, 96, 74); x.fillStyle = '#e4d6bb'; x.fillRect(168, 168, 80, 58);
x.fillStyle = lin(0, 168, 0, 226, [[0, '#e8b48a'], [1, '#b86a52']]); x.fillRect(174, 174, 68, 46);
poly([[174, 220], [196, 192], [210, 204], [226, 186], [242, 210], [242, 220]], '#3f3550');
// a shelf on the left wall with a trailing plant and two jars
x.fillStyle = '#3b271c'; x.fillRect(22, 236, 70, 6);
poly([[34, 236], [54, 236], [51, 218], [37, 218]], '#a4583a');
for (let i = 0; i < 4; i++) P.stroke(curve([[44, 222], [34 - i * 3, 250 + i * 10], [30 - i * 4, 290 + i * 16]]), i % 2 ? '#4f6a3e' : '#3f5634', 1.6, .6);
rr(62, 220, 12, 16, 3, 'rgba(200,180,140,.8)'); rr(77, 224, 10, 12, 3, 'rgba(120,150,170,.8)');

// --- haze: one even veil of cool night in the shadows, so the warm parts read as lit
x.fillStyle = lin(0, 0, 960, 0, [[0, 'rgba(20,22,40,0)'], [.45, 'rgba(20,22,40,.12)'], [.62, 'rgba(20,22,40,.10)'], [1, 'rgba(20,22,40,0)']]); x.fillRect(0, 0, 960, 540);
