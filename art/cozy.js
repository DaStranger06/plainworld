// Hideout, Cozy room (draft 2): a small room on a rainy night, seen in depth. The back wall holds a
// deep window onto a dark valley; the left wall runs towards you with a bookcase; a wingback chair
// sits under a floor lamp; a wood stove burns on the right; the cat sleeps on the rug; a low table
// in the foreground holds a mug and an open book. Flat gouache shapes with no outlines. Light is
// laid into surfaces as soft blurred shapes, never as halo circles. Original art.
// Units are 960 x 540 (the canvas is scaled 2x).
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 2207);
const soft = (cx, cy, rx, ry, col, a, layers = 4) => P.wash(P.blob(cx, cy, rx, ry, 14), col, { layers, alpha: a, spread: .5 });
const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const rr = (x0, y0, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fill(); };
const blurred = (b, fn) => { x.save(); x.filter = `blur(${b}px)`; fn(); x.restore(); };
const lightShape = (pts, col, b) => blurred(b, () => poly(pts, col));
const texture = (pts, cols, n, a) => { x.save(); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip(); const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; for (let i = 0; i < n; i++) soft(x0 + P.R() * (x1 - x0), y0 + P.R() * (y1 - y0), 30 + P.R() * 60, 16 + P.R() * 30, cols[i % cols.length], a); x.restore(); };

// Room geometry: back wall, left wall running towards the viewer, ceiling, floor.
const BL = 250, BT = 64, BB = 392; // back wall left edge, top, bottom (it runs off the right of the frame)
const VX = 560, VY = 236; // vanishing point
const leftWall = [[0, -40], [BL, BT], [BL, BB], [0, 600]];

// --- ceiling: dark boards with beams running across
poly([[0, 0], [960, 0], [960, BT], [BL, BT], [0, -40]], '#1a1210');
for (const k of [.2, .5, .78]) { const yb = BT * k; poly([[0, yb - 30 * (1 - k)], [960, yb], [960, yb + 8], [0, yb - 30 * (1 - k) + 14]], '#0e0a09'); }

// --- back wall: warm plaster, darker high up
poly([[BL, BT], [960, BT], [960, BB], [BL, BB]], lin(0, BT, 0, BB, [[0, '#2c1e1b'], [.6, '#4a3229'], [1, '#56392b']]));
texture([[BL, BT], [960, BT], [960, BB], [BL, BB]], ['#5e4334', '#2a1d1a', '#6a4a36'], 16, .08);
// --- left wall, in shadow
poly(leftWall, lin(0, 0, BL, 0, [[0, '#24181a'], [1, '#3a2822']]));
texture(leftWall, ['#3f2a24', '#1d1416'], 10, .08);
poly([[BL, BB - 6], [960, BB - 6], [960, BB + 2], [BL, BB + 2]], '#22150f');
poly([[0, 560], [BL, BB - 6], [BL, BB + 2], [0, 600]], '#1d120d');

// --- floor: wide boards converging on the vanishing point
const floorPts = [[BL, BB], [960, BB], [960, 540], [0, 540], [0, 600]];
poly(floorPts, lin(0, BB, 0, 540, [[0, '#2a1912'], [1, '#43291a']]));
x.save(); x.beginPath(); floorPts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip();
for (let k = -18; k <= 16; k++) { const bx = VX + k * 70; const t = (BB - VY) / (540 - VY); P.stroke([[VX + (bx - VX) * t, BB], [bx, 540]], 'rgba(10,5,3,.42)', .7, 1.8); }
for (const yy of [410, 432, 462, 500]) P.stroke([[0, yy], [960, yy]], 'rgba(10,5,3,.14)', .6, .6);
x.restore();

// --- the window on the back wall: rain over a dark valley with a few farmhouse lights
const W0 = 430, W1 = 690, WT = 96, WB = 300;
x.save(); x.beginPath(); x.rect(W0, WT, W1 - W0, WB - WT); x.clip();
x.fillStyle = lin(0, WT, 0, WB, [[0, '#0c1324'], [.55, '#1c2842'], [1, '#2f3448']]); x.fillRect(W0, WT, W1 - W0, WB - WT);
soft(560, 140, 150, 34, '#2b3858', .12, 5);
const hill = (pts, col) => poly([[W0 - 10, WB + 10], ...pts, [W1 + 10, WB + 10]], col);
hill([[W0 - 10, 222], [470, 204], [520, 214], [590, 192], [640, 208], [W1 + 10, 200]], '#18203a');
hill([[W0 - 10, 246], [490, 238], [560, 250], [620, 232], [W1 + 10, 244]], '#111829');
for (const [hx, hy] of [[478, 243], [598, 238], [662, 246]]) { x.fillStyle = '#0b0f1b'; x.fillRect(hx - 8, hy - 6, 16, 8); poly([[hx - 10, hy - 6], [hx, hy - 12], [hx + 10, hy - 6]], '#0b0f1b'); x.fillStyle = 'rgba(240,180,100,.9)'; x.fillRect(hx - 3, hy - 3, 3, 3); }
hill([[W0 - 10, 274], [500, 268], [580, 276], [W1 + 10, 266]], '#0a0e18');
for (let i = 0; i < 150; i++) { const rx = W0 + P.R() * (W1 - W0), ry = WT + P.R() * (WB - WT); P.stroke([[rx, ry], [rx - 3, ry + 10 + P.R() * 10]], 'rgba(170,190,220,.18)', .7, .4); }
for (let i = 0; i < 50; i++) { const rx = W0 + P.R() * (W1 - W0), ry = WT + 16 + P.R() * (WB - WT - 16); x.fillStyle = 'rgba(200,214,235,.35)'; x.beginPath(); x.arc(rx, ry, .8 + P.R() * 1.5, 0, 7); x.fill(); if (P.R() < .35) P.stroke([[rx, ry - 18 - P.R() * 18], [rx + P.g() * .5, ry]], 'rgba(200,214,235,.14)', .6, 1.2); }
x.fillStyle = lin(0, 210, 0, WB, [[0, 'rgba(220,140,80,0)'], [1, 'rgba(220,140,80,.10)']]); x.fillRect(W0, 210, W1 - W0, WB - 210);
x.restore();
// deep reveal: the wall is thick, so the inner sides of the opening show
poly([[W0 - 16, WT - 14], [W0, WT], [W0, WB], [W0 - 16, WB + 10]], '#3a2720');
poly([[W1 + 16, WT - 14], [W1, WT], [W1, WB], [W1 + 16, WB + 10]], '#5a3d2e');
poly([[W0 - 16, WT - 14], [W1 + 16, WT - 14], [W1, WT], [W0, WT]], '#24170f');
x.fillStyle = '#2d1e18'; x.fillRect(W0, WT, W1 - W0, 4); x.fillRect(557, WT, 6, WB - WT); x.fillRect(W0, 196, W1 - W0, 5);
// the sill, with a cushion, a mug and a fern
poly([[W0 - 26, WB + 10], [W1 + 26, WB + 10], [W1 + 34, WB + 22], [W0 - 34, WB + 22]], '#5d3c29'); x.fillStyle = '#38241a'; x.fillRect(W0 - 34, WB + 22, W1 - W0 + 68, 6);
P.stroke([[W0 - 26, WB + 11], [W1 + 26, WB + 11]], 'rgba(250,200,140,.3)', 1, 1);
rr(450, WB + 1, 64, 12, 6, '#7d4f35'); rr(454, WB + 2, 56, 4, 2, 'rgba(230,170,120,.25)');
x.fillStyle = '#d9cbb2'; x.fillRect(530, WB - 2, 11, 13); P.stroke([[541, WB + 1], [545, WB + 4], [541, WB + 8]], '#d9cbb2', 1.8, 1.8);
poly([[640, WB + 11], [660, WB + 11], [663, WB - 5], [637, WB - 5]], '#a4583a');
for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .32; P.stroke([[650, WB - 5], [650 + Math.cos(a) * 13, WB - 14 + Math.sin(a) * 7], [650 + Math.cos(a) * 24, WB - 14 + Math.sin(a) * 16]], i % 2 ? '#4f6a3e' : '#3f5634', 2, .6); }
lightShape([[W0 + 10, BB + 4], [W1 - 10, BB + 4], [W1 + 90, 500], [W0 - 40, 500]], 'rgba(120,140,190,.10)', 16);

// --- curtains: heavy rust linen on a dark rod
P.stroke([[W0 - 70, 84], [W1 + 70, 84]], '#140c09', 4, 4);
const curtain = (x0, x1, inner, dir) => {
  poly([[x0, 86], [x1, 86], [inner, 210], [x1 + dir * 4, 370], [x0, 372]], '#6e2f22');
  for (let k = 0; k < 6; k++) { const fx = x0 + (x1 - x0) * (k + .5) / 6; const fx2 = fx + (inner - x1) * .55 * ((k + .5) / 6); P.stroke([[fx, 90], [fx2, 210], [fx + dir * 2, 368]], k % 2 ? 'rgba(30,10,8,.4)' : 'rgba(210,110,80,.15)', 5, 3); }
};
curtain(W0 - 64, W0 + 6, W0 + 20, 1);
curtain(W1 + 64, W1 - 6, W1 - 20, -1);

// --- left wall: a tall bookcase running with the wall, in perspective
{
  const xa = BL - 30, ta = BT + 40, ba = BB - 6, xb = 70, tb = 10, bb = 500; // far edge, near edge
  poly([[xa, ta], [xb, tb], [xb, bb], [xa, ba]], '#2b1a12');
  poly([[xb, tb], [xb - 16, tb - 6], [xb - 16, bb + 8], [xb, bb]], '#3d2618');
  for (let s = 0; s < 5; s++) {
    const u = s / 5, v = (s + 1) / 5;
    const yA = ta + (ba - ta) * u, yB = tb + (bb - tb) * u, yA2 = ta + (ba - ta) * v, yB2 = tb + (bb - tb) * v;
    for (let k = 0; k < 14; k++) {
      if (P.R() < .12) continue;
      const t0 = k / 14, t1 = t0 + 1 / 14 - .012; const top = .12 + P.R() * .25;
      const X0 = xa + (xb - xa) * t0, X1 = xa + (xb - xa) * t1;
      const y0 = yA + (yB - yA) * t0, y0b = yA2 + (yB2 - yA2) * t0, y1 = yA + (yB - yA) * t1, y1b = yA2 + (yB2 - yA2) * t1;
      poly([[X0, y0 + (y0b - y0) * top], [X1, y1 + (y1b - y1) * top], [X1, y1b - 3], [X0, y0b - 3]], ['#6a2f28', '#2f4256', '#b28a4a', '#47613f', '#7a5a8a', '#c4703a', '#d9cbb2', '#3a2a22'][Math.floor(P.R() * 8)]);
    }
    poly([[xa, yA2 - 3], [xb, yB2 - 3], [xb, yB2 + 3], [xa, yA2 + 2]], '#1c110b');
  }
  poly([[xa, ta], [xb, tb], [xb, tb + 5], [xa, ta + 3]], '#1c110b');
  // the case sits in shadow, lit only where the lamp reaches
  x.save(); x.beginPath(); x.moveTo(xa, ta); x.lineTo(xb - 16, tb - 6); x.lineTo(xb - 16, bb + 8); x.lineTo(xa, ba); x.closePath(); x.clip();
  x.fillStyle = lin(xb, 0, xa, 0, [[0, 'rgba(10,6,6,.62)'], [.7, 'rgba(10,6,6,.25)'], [1, 'rgba(10,6,6,.35)']]); x.fillRect(0, 0, BL, 540);
  x.fillStyle = lin(0, tb, 0, bb, [[0, 'rgba(10,6,6,.35)'], [.45, 'rgba(10,6,6,0)'], [1, 'rgba(10,6,6,.3)']]); x.fillRect(0, 0, BL, 540); x.restore();
}

// --- record player on a low cabinet against the back wall, records below
x.fillStyle = '#4a2f20'; x.fillRect(290, 322, 112, 72); x.fillStyle = '#5b3a27'; x.fillRect(286, 316, 120, 8);
for (let k = 0; k < 8; k++) { x.fillStyle = ['#c43c2a', '#2a3b5c', '#e0b45a', '#1a1a1a', '#6a8a4a', '#d9cbb2', '#8a3c5a', '#c8743a'][k]; x.fillRect(296 + k * 12, 334 + (k % 3), 10, 24); }
x.fillStyle = '#2b1d16'; x.fillRect(306, 302, 80, 15);
x.fillStyle = '#121010'; x.beginPath(); x.ellipse(338, 302, 27, 5.5, 0, 0, 7); x.fill();
x.fillStyle = '#b8402e'; x.beginPath(); x.ellipse(338, 302, 6, 1.4, 0, 0, 7); x.fill();
P.stroke([[378, 297], [366, 300], [352, 303]], '#cfc6b4', 1.5, 1.1);

// --- a framed print above the record player: an original little mountain at dusk
x.fillStyle = '#2a1a12'; x.fillRect(300, 176, 84, 66); x.fillStyle = '#e4d6bb'; x.fillRect(306, 182, 72, 54);
x.fillStyle = lin(0, 188, 0, 230, [[0, '#e8b48a'], [1, '#b86a52']]); x.fillRect(312, 188, 60, 42);
poly([[312, 230], [330, 206], [342, 216], [356, 200], [372, 220], [372, 230]], '#3f3550');

// --- right: a cast-iron stove on a brick hearth against the back wall
const SX = 790;
x.fillStyle = '#743c2b'; x.fillRect(SX - 50, 180, 230, BB - 180);
x.save(); x.beginPath(); x.rect(SX - 50, 180, 230, BB - 180); x.clip();
for (let row = 0; row < 15; row++) for (let k = 0; k < 9; k++) { if (P.R() < .25) continue; x.fillStyle = P.R() < .5 ? 'rgba(40,14,10,.25)' : 'rgba(200,110,70,.12)'; x.fillRect(SX - 50 + k * 28 + (row % 2) * 14, 182 + row * 15, 26, 13); }
x.restore();
poly([[SX - 64, BB - 4], [SX + 196, BB - 4], [SX + 220, BB + 20], [SX - 86, BB + 20]], '#6e3a2c');
for (let k = 0; k < 11; k++) P.stroke([[SX - 76 + k * 28, BB - 2], [SX - 84 + k * 30, BB + 19]], 'rgba(30,12,8,.4)', 1, 1);
x.fillStyle = '#1b1919'; x.fillRect(SX, 292, 126, 98); x.fillRect(SX - 8, 284, 142, 10); x.fillRect(SX + 52, 30, 22, 256);
x.fillRect(SX + 6, 388, 8, 12); x.fillRect(SX + 112, 388, 8, 12);
x.fillStyle = lin(0, 306, 0, 374, [[0, '#2a120a'], [1, '#7a2a12']]); x.fillRect(SX + 14, 306, 98, 68);
const flame = (fx, base, h, w, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(fx - w, base); x.bezierCurveTo(fx - w, base - h * .5, fx - w * .2, base - h * .7, fx + w * .15, base - h); x.bezierCurveTo(fx + w * .3, base - h * .6, fx + w, base - h * .45, fx + w, base); x.closePath(); x.fill(); };
x.save(); x.beginPath(); x.rect(SX + 14, 306, 98, 68); x.clip(); x.filter = 'blur(1.2px)';
for (const [fx, h, w] of [[30, 32, 11], [46, 46, 13], [64, 54, 14], [82, 40, 12], [96, 26, 9]]) flame(SX + fx, 370, h, w, '#e0602a');
for (const [fx, h, w] of [[42, 28, 9], [62, 40, 10], [80, 28, 8]]) flame(SX + fx, 370, h, w, '#f3a046');
for (const [fx, h, w] of [[58, 20, 6], [72, 16, 5]]) flame(SX + fx, 370, h, w, '#ffe0a0');
x.restore();
x.fillStyle = '#3a1f14'; x.fillRect(SX + 22, 366, 82, 8);
x.strokeStyle = '#2c2828'; x.lineWidth = 4; x.strokeRect(SX + 14, 306, 98, 68); P.stroke([[SX + 63, 306], [SX + 63, 374]], '#2c2828', 3, 3);
P.stroke([[SX + 122, 294], [SX + 122, 386]], 'rgba(255,150,90,.28)', 1.4, 1);
x.fillStyle = '#7a5a3a'; x.beginPath(); x.ellipse(SX + 96, 272, 18, 12, 0, 0, 7); x.fill(); x.fillRect(SX + 78, 272, 36, 11);
P.stroke(curve([[SX + 83, 264], [SX + 96, 248], [SX + 109, 264]]), '#3a2a1c', 2.2, 2.2); P.stroke([[SX + 114, 270], [SX + 127, 262]], '#7a5a3a', 4, 2);
lightShape([[SX - 70, BB + 6], [SX + 200, BB + 6], [SX + 300, 520], [SX - 180, 520]], 'rgba(226,120,52,.20)', 28);
lightShape([[SX - 60, 200], [SX + 190, 200], [SX + 190, BB], [SX - 60, BB]], 'rgba(226,120,52,.10)', 30);
poly([[SX + 150, 368], [SX + 200, 368], [SX + 196, 396], [SX + 154, 396]], '#6a4a2a');
for (const [lx, ly] of [[SX + 162, 362], [SX + 182, 362], [SX + 172, 352]]) { x.fillStyle = '#5a3a22'; x.beginPath(); x.ellipse(lx, ly, 10, 6, 0, 0, 7); x.fill(); x.fillStyle = '#b08a5a'; x.beginPath(); x.ellipse(lx + 7, ly, 3, 5, 0, 0, 7); x.fill(); }

// --- floor lamp and the wingback chair, in front of the bookcase
const LX = 214, LY = 452;
x.fillStyle = '#2a1c12'; x.beginPath(); x.ellipse(LX, LY, 15, 3.5, 0, 0, 7); x.fill();
P.stroke([[LX, LY], [LX, 168]], '#8a6a40', 2.6, 2.6);
poly([[LX - 26, 168], [LX + 26, 168], [LX + 38, 126], [LX - 38, 126]], '#e9c48a');
for (let k = 0; k < 9; k++) P.stroke([[LX - 36 + k * 9, 127], [LX - 24 + k * 6, 167]], 'rgba(150,90,40,.25)', 1, 1);
x.fillStyle = 'rgba(255,230,180,.85)'; x.fillRect(LX - 24, 166, 48, 3);
lightShape([[LX - 24, 170], [LX + 24, 170], [LX + 110, 470], [LX - 110, 470]], 'rgba(241,192,122,.13)', 20);
const ch = '#a87a2c', chD = '#6a4a1a', chL = '#cfa04a';
blurred(7, () => { x.fillStyle = 'rgba(8,4,2,.5)'; x.beginPath(); x.ellipse(300, 474, 100, 11, 0, 0, 7); x.fill(); });
x.fillStyle = '#1c120c'; x.fillRect(222, 452, 8, 22); x.fillRect(366, 448, 8, 22); x.fillRect(250, 444, 7, 18);
x.fillStyle = chD; x.beginPath(); x.moveTo(228, 450); x.bezierCurveTo(214, 360, 222, 318, 278, 310); x.bezierCurveTo(330, 304, 352, 322, 350, 360); x.lineTo(354, 448); x.closePath(); x.fill();
x.fillStyle = lin(220, 0, 350, 0, [[0, 'rgba(255,210,140,.22)'], [1, 'rgba(255,210,140,0)']]); x.fill();
x.fillStyle = chD; x.beginPath(); x.moveTo(228, 338); x.bezierCurveTo(206, 336, 204, 352, 210, 380); x.lineTo(232, 384); x.closePath(); x.fill();
rr(238, 396, 132, 30, 11, ch);
x.fillStyle = lin(0, 396, 0, 426, [[0, 'rgba(255,220,150,.28)'], [1, 'rgba(0,0,0,0)']]); x.beginPath(); x.roundRect(238, 396, 132, 30, 11); x.fill();
rr(232, 420, 146, 34, 7, chD);
rr(214, 372, 34, 86, 14, ch); rr(214, 372, 34, 15, 8, chL);
rr(356, 370, 30, 84, 13, chD);
x.fillStyle = '#e2d4b9'; x.beginPath(); x.moveTo(344, 368); x.bezierCurveTo(366, 362, 388, 366, 390, 378); x.lineTo(394, 440); x.bezierCurveTo(386, 450, 364, 452, 350, 444); x.bezierCurveTo(344, 420, 340, 392, 344, 368); x.fill();
for (let k = 0; k < 8; k++) P.stroke(curve([[348 + k * 5, 370], [350 + k * 5.2, 408], [352 + k * 5, 444]]), 'rgba(140,110,80,.22)', 1, 1);
P.stroke(curve([[345, 406], [368, 410], [392, 408]]), '#a33a2a', 4, 4);
for (let k = 0; k < 10; k++) P.stroke([[352 + k * 4, 445 + Math.sin(k) * 2], [352 + k * 4 + P.g(), 453 + Math.sin(k) * 2]], '#d9c8a8', 1, .6);

// --- braided rug and the sleeping cat, mid-floor
const RX = 580, RY = 450;
for (let r = 0; r < 7; r++) { x.fillStyle = ['#6e3426', '#9a6a38', '#553848', '#84502f', '#b38a50', '#62372a', '#8e6236'][r]; x.beginPath(); x.ellipse(RX, RY, 150 - r * 19, 30 - r * 4, 0, 0, 7); x.fill(); }
for (let r = 0; r < 12; r++) P.stroke(curve([[RX - 148 + r * 12, RY + 2], [RX, RY + 30 - r * 2.4], [RX + 148 - r * 12, RY + 2]]), 'rgba(20,10,6,.12)', .7, .7);
const cat = '#6d5a4e', CX = 590, CY = 438;
blurred(4, () => { x.fillStyle = 'rgba(10,5,3,.35)'; x.beginPath(); x.ellipse(CX + 2, CY + 15, 44, 8, 0, 0, 7); x.fill(); });
x.fillStyle = cat; x.beginPath(); x.ellipse(CX, CY, 36, 15, -.05, 0, 7); x.fill();
x.beginPath(); x.ellipse(CX - 28, CY - 4, 14, 12, .2, 0, 7); x.fill();
poly([[CX - 38, CY - 11], [CX - 35, CY - 24], [CX - 28, CY - 14]], cat); poly([[CX - 25, CY - 15], [CX - 18, CY - 25], [CX - 16, CY - 12]], cat);
P.stroke(curve([[CX + 34, CY + 4], [CX + 26, CY + 16], [CX - 2, CY + 17], [CX - 26, CY + 10]]), '#4c3c33', 5.5, 2.6);
x.fillStyle = 'rgba(214,150,100,.25)'; x.beginPath(); x.ellipse(CX + 18, CY - 8, 20, 5, -.1, Math.PI, 0); x.fill();
P.stroke([[CX - 33, CY - 3], [CX - 28, CY - 2]], '#2a1d18', 1.1, 1); P.stroke([[CX - 24, CY - 3], [CX - 19, CY - 4]], '#2a1d18', 1.1, 1);

// --- foreground: the corner of a low table, close to you and in shadow, with a mug and an open book
blurred(1.2, () => {
  poly([[560, 540], [640, 492], [960, 492], [960, 540]], lin(0, 492, 0, 540, [[0, '#4a2c1c'], [1, '#2a170e']]));
  poly([[560, 540], [640, 492], [640, 498], [566, 540]], '#3a2316');
  x.fillStyle = 'rgba(255,180,110,.45)'; x.fillRect(640, 492, 320, 2);
  poly([[700, 510], [770, 502], [776, 524], [708, 534]], '#e6dac2'); poly([[776, 524], [770, 502], [838, 506], [842, 530]], '#dccfb5');
  for (let k = 0; k < 6; k++) { P.stroke([[714, 514 + k * 3], [764, 508 + k * 3]], 'rgba(80,60,40,.25)', .6, .6); P.stroke([[782, 510 + k * 3], [832, 513 + k * 3]], 'rgba(80,60,40,.25)', .6, .6); }
  x.fillStyle = '#8a3a2c'; x.fillRect(872, 474, 30, 34); x.beginPath(); x.ellipse(887, 508, 15, 4, 0, 0, Math.PI); x.fill();
  x.fillStyle = '#3a1a10'; x.beginPath(); x.ellipse(887, 474, 15, 4, 0, 0, 7); x.fill();
  P.stroke(curve([[902, 482], [913, 490], [902, 500]]), '#8a3a2c', 4, 4);
  x.fillStyle = 'rgba(255,190,130,.25)'; x.fillRect(874, 476, 4, 30);
});
// a dark houseplant at the very front left, out of focus: it puts you inside the room
blurred(5, () => {
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .28; const L = 120 + P.R() * 60; x.fillStyle = i % 2 ? '#141a12' : '#0f140e'; x.beginPath(); x.ellipse(40 + Math.cos(a) * L * .5, 560 + Math.sin(a) * L * .55, 14, L * .32, a + Math.PI / 2, 0, 7); x.fill(); }
});

// --- the room's far corners and the ceiling fall away into the night
x.fillStyle = lin(0, 0, 0, 120, [[0, 'rgba(8,5,6,.6)'], [1, 'rgba(8,5,6,0)']]); x.fillRect(0, 0, 960, 120);
x.fillStyle = lin(0, 0, 140, 0, [[0, 'rgba(8,5,6,.4)'], [1, 'rgba(8,5,6,0)']]); x.fillRect(0, 0, 140, 540);
x.fillStyle = lin(0, 470, 0, 540, [[0, 'rgba(8,5,6,0)'], [1, 'rgba(8,5,6,.4)']]); x.fillRect(0, 470, 560, 70);
