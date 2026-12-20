// Hideout, Study: a quiet study above the city. A big window onto rooftops on the left, a cork board
// and a clock on the back wall, a walnut desk with a laptop, a radio and an anglepoise lamp, a chair
// pulled up to it, and a tall shelf on the right. Flat gouache shapes with no outlines. The books,
// the plant, the note, the clock hands, the rain and the lit windows are drawn live on top.
// Units are 960 x 540 (the canvas is scaled 2x). Original art.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 3119);
const LIGHT = globalThis.STUDY_LIGHT || 'night'; const DAY = LIGHT === 'day';
const soft = (cx, cy, rx, ry, col, a, layers = 4) => P.wash(P.blob(cx, cy, rx, ry, 14), col, { layers, alpha: a, spread: .5 });
const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const rr = (x0, y0, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fill(); };
const blurred = (b, fn) => { x.save(); x.filter = `blur(${b}px)`; fn(); x.restore(); };
const lightShape = (pts, col, b) => blurred(b, () => poly(pts, col));
const texture = (pts, cols, n, a) => { x.save(); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip(); const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; for (let i = 0; i < n; i++) soft(x0 + P.R() * (x1 - x0), y0 + P.R() * (y1 - y0), 30 + P.R() * 60, 16 + P.R() * 30, cols[i % cols.length], a); x.restore(); };

// Room: back wall facing you, thin side walls, a sloping ceiling and a floor in one-point perspective.
const BL = 70, BR = 930, BT = 40, BB = 400, VX = 500, VY = 250;
poly([[0, 0], [960, 0], [BR, BT], [BL, BT]], DAY ? '#4a3a3a' : '#1c1418');
for (const k of [.4, .75]) poly([[BL * (1 - k), BT * k], [960 - (960 - BR) * k, BT * k], [960 - (960 - BR) * k, BT * k + 4], [BL * (1 - k), BT * k + 4]], '#140e12');
poly([[BL, BT], [BR, BT], [BR, BB], [BL, BB]], DAY ? lin(0, BT, 0, BB, [[0, '#8a7470'], [1, '#a08a80']]) : lin(0, BT, 0, BB, [[0, '#2e2228'], [1, '#43323a']]));
texture([[BL, BT], [BR, BT], [BR, BB], [BL, BB]], DAY ? ['#9a8480', '#7e6866', '#b09a8e'] : ['#4a3640', '#2a1e24', '#55404a'], 14, DAY ? .045 : .06);
poly([[0, 0], [BL, BT], [BL, BB], [0, 540]], DAY ? '#5e4a4a' : '#20171c');
poly([[960, 0], [BR, BT], [BR, BB], [960, 540]], DAY ? '#6a5452' : '#271c22');
poly([[BL, BB - 8], [BR, BB - 8], [BR, BB], [BL, BB]], '#2a1c1c');
// floor: honey boards converging on the vanishing point
const floorPts = [[BL, BB], [BR, BB], [960, 540], [0, 540]];
poly(floorPts, DAY ? lin(0, BB, 0, 540, [[0, '#6a4a34'], [1, '#86603e']]) : lin(0, BB, 0, 540, [[0, '#2e1e18'], [1, '#4a3022']]));
x.save(); x.beginPath(); floorPts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip();
for (let k = -14; k <= 14; k++) { const bx = VX + k * 64; const t = (BB - VY) / (540 - VY); P.stroke([[VX + (bx - VX) * t, BB], [bx, 540]], 'rgba(20,10,6,.38)', .7, 1.6); }
x.restore();

// --- the window: rooftops and towers outside, a deep reveal and a wide sill
const W0 = 120, W1 = 410, WT = 70, WB = 300;
x.save(); x.beginPath(); x.rect(W0, WT, W1 - W0, WB - WT); x.clip();
x.fillStyle = DAY ? lin(0, WT, 0, WB, [[0, '#9aa0aa'], [1, '#c4bfb8']]) : lin(0, WT, 0, WB, [[0, '#120f24'], [.6, '#262040'], [1, '#3e2c44']]); x.fillRect(W0, WT, W1 - W0, WB - WT);
texture([[W0, WT], [W1, WT], [W1, 170], [W0, 170]], DAY ? ['#b0b2b8', '#8c909a'] : ['#2a2446', '#1a1630'], 8, .08);
// far towers, then the near block the live windows sit on
poly([[W0, 240], [140, 240], [140, 168], [158, 168], [158, 150], [176, 150], [176, 200], [214, 200], [214, 136], [226, 128], [238, 136], [238, 210], [282, 210], [282, 160], [318, 160], [318, 220], [356, 220], [356, 176], [372, 170], [388, 176], [388, 230], [W1, 230], [W1, WB], [W0, WB]], DAY ? '#8a8490' : '#1e1a32');
poly([[120, 300], [120, 230], [150, 230], [150, 200], [176, 200], [176, 244], [206, 244], [206, 170], [240, 170], [240, 230], [262, 230], [262, 190], [302, 190], [302, 260], [328, 260], [328, 204], [358, 204], [358, 240], [384, 240], [384, 216], [410, 216], [410, 300]], DAY ? '#6a6070' : '#120e1e');
if (!DAY) x.fillStyle = 'rgba(230,140,90,.08)', x.fillRect(W0, 250, W1 - W0, 50);
for (let i = 0; i < 120; i++) { const rx = W0 + P.R() * (W1 - W0), ry = WT + P.R() * (WB - WT); P.stroke([[rx, ry], [rx - 3, ry + 9 + P.R() * 10]], DAY ? 'rgba(240,240,245,.22)' : 'rgba(180,170,220,.16)', .7, .4); }
x.restore();
poly([[W0 - 14, WT - 12], [W0, WT], [W0, WB], [W0 - 14, WB + 8]], DAY ? '#5a4444' : '#22181c');
poly([[W1 + 14, WT - 12], [W1, WT], [W1, WB], [W1 + 14, WB + 8]], DAY ? '#7a6260' : '#3a2a30');
poly([[W0 - 14, WT - 12], [W1 + 14, WT - 12], [W1, WT], [W0, WT]], '#1e1418');
x.fillStyle = '#2a1e22'; x.fillRect(W0, WT, W1 - W0, 4); x.fillRect(263, WT, 5, WB - WT); x.fillRect(W0, 183, W1 - W0, 5);
poly([[W0 - 20, WB], [W1 + 20, WB], [W1 + 26, WB + 12], [W0 - 26, WB + 12]], DAY ? '#e0d4c4' : '#8a7a72'); x.fillStyle = '#3a2a2a'; x.fillRect(W0 - 26, WB + 12, W1 - W0 + 52, 5);
// a stack of paperbacks and a stone on the sill
rr(150, WB - 12, 46, 6, 1, '#b04a34'); rr(154, WB - 18, 40, 6, 1, '#d9cbb2'); rr(148, WB - 6, 50, 6, 1, '#3a3e5a');
x.fillStyle = '#7a7480'; x.beginPath(); x.ellipse(360, WB - 4, 12, 5, 0, 0, 7); x.fill();
// daylight or city light falling through onto the floor
lightShape([[W0 + 10, BB + 4], [W1 - 10, BB + 4], [W1 + 160, 540], [W0 + 40, 540]], DAY ? 'rgba(230,236,245,.16)' : 'rgba(150,130,200,.07)', 18);

// --- cork board behind the live sticky note
rr(422, 94, 168, 182, 4, '#3a2618'); rr(428, 100, 156, 170, 2, DAY ? '#b88a5a' : '#7a5636');
texture([[428, 100], [584, 100], [584, 270], [428, 270]], DAY ? ['#a07848', '#c89a68'] : ['#6a4a2e', '#8a6440'], 10, .12);
rr(548, 112, 26, 34, 1, '#e8dcc6'); rr(440, 232, 36, 26, 1, DAY ? '#d6cfe0' : '#9a92a8');

// --- tall shelf on the right: the frame and boards (the books and the plant are live)
poly([[682, 50], [918, 50], [918, 356], [682, 356]], DAY ? '#4a3024' : '#24160f');
x.fillStyle = DAY ? '#3a2219' : '#1a0f0a'; x.fillRect(690, 58, 220, 290);
x.fillStyle = DAY ? '#6a4630' : '#3e271a'; x.fillRect(682, 50, 8, 306); x.fillRect(910, 50, 8, 306);
for (const y of [120, 230, 340]) { x.fillStyle = DAY ? '#7a5238' : '#4a2e1e'; x.fillRect(690, y, 220, 10); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(690, y + 10, 220, 4); }
x.fillStyle = DAY ? '#6a4630' : '#3e271a'; x.fillRect(676, 44, 248, 8);
x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(676, 356, 248, 44);

// --- the desk: walnut top in perspective, a drawer, two legs
poly([[372, 318], [690, 318], [700, 334], [362, 334]], DAY ? '#7a4e32' : '#4a2c1c');
poly([[362, 334], [700, 334], [700, 346], [362, 346]], DAY ? '#4e301e' : '#2a170e');
x.fillStyle = DAY ? '#4e301e' : '#2a170e'; x.fillRect(372, 346, 12, 112); x.fillRect(678, 346, 12, 112); x.fillRect(560, 346, 110, 26);
x.fillStyle = 'rgba(255,220,170,.18)'; x.fillRect(606, 357, 18, 3);
blurred(4, () => { x.fillStyle = 'rgba(10,5,3,.35)'; x.fillRect(368, 456, 330, 10); });
// laptop, open: dark screen with a few warm code lines
poly([[430, 330], [438, 274], [534, 274], [542, 330]], '#2a2a30');
poly([[442, 324], [449, 280], [529, 280], [535, 324]], DAY ? '#3a3e4a' : '#1c2030');
for (let k = 0; k < 4; k++) { x.fillStyle = ['rgba(232,180,110,.7)', 'rgba(200,200,220,.5)', 'rgba(232,140,110,.6)', 'rgba(200,200,220,.5)'][k]; x.fillRect(456 + (k % 2) * 6, 290 + k * 8, [26, 44, 30, 20][k], 2.4); }
poly([[420, 330], [552, 330], [558, 336], [414, 336]], '#5a5a64');
// radio: cream body, a speaker cloth and a dial
rr(552, 292, 70, 38, 8, DAY ? '#d8c4a0' : '#a8906c'); rr(560, 300, 26, 22, 4, DAY ? '#8a5a3c' : '#5a3824');
for (let k = 0; k < 5; k++) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(562, 302 + k * 4, 22, 1.4); }
x.fillStyle = '#3a2a22'; x.fillRect(592, 302, 22, 2); x.fillRect(592, 312, 22, 2); x.fillRect(592, 322, 14, 2);
P.stroke([[606, 292], [620, 266]], '#6a6a6a', 1.6, 1.2);
// anglepoise lamp: base, two arms, a deep shade
x.fillStyle = '#2a2624'; x.beginPath(); x.ellipse(638, 328, 22, 5, 0, 0, 7); x.fill();
P.stroke([[640, 326], [634, 318], [660, 260], [622, 228]], DAY ? '#b8442e' : '#8a3424', 4, 3.4);
poly([[596, 214], [636, 230], [622, 256], [586, 238]], DAY ? '#c44a30' : '#9a3826');
if (!DAY) {
  poly([[590, 240], [620, 256], [616, 260], [586, 244]], 'rgba(255,224,170,.9)');
  lightShape([[588, 246], [622, 258], [690, 330], [420, 330]], 'rgba(255,206,140,.22)', 14);
  lightShape([[420, 318], [700, 318], [700, 336], [420, 336]], 'rgba(255,190,120,.18)', 10);
  lightShape([[520, 200], [700, 200], [700, 320], [520, 320]], 'rgba(255,190,120,.06)', 30);
}
// the chair, back to you: bentwood back and seat, legs to the floor
poly([[502, 376], [580, 376], [584, 388], [498, 388]], DAY ? '#5a3422' : '#331c12');
x.fillStyle = DAY ? '#4a2a1a' : '#26140c'; x.fillRect(503, 388, 9, 70); x.fillRect(571, 388, 9, 70); x.fillRect(520, 388, 5, 56); x.fillRect(558, 388, 5, 56);
P.stroke(curve([[512, 378], [510, 330], [541, 312], [572, 330], [570, 378]]), DAY ? '#5a3422' : '#331c12', 11, 10);
poly([[516, 340], [566, 340], [564, 352], [518, 352]], DAY ? '#5a3422' : '#331c12');
P.stroke([[526, 330], [528, 376]], DAY ? '#5a3422' : '#331c12', 4, 4); P.stroke([[556, 330], [554, 376]], DAY ? '#5a3422' : '#331c12', 4, 4);
blurred(4, () => { x.fillStyle = 'rgba(10,5,3,.35)'; x.beginPath(); x.ellipse(541, 460, 52, 7, 0, 0, 7); x.fill(); });
// a striped kilim runner in perspective under the chair
{
  const q = [[400, 462], [690, 462], [760, 532], [330, 532]];
  poly(q, '#8a3e30');
  x.save(); x.beginPath(); q.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip();
  for (let k = 0; k < 9; k++) { const y = 466 + k * 7.6; x.fillStyle = ['#d8b070', '#3a2a40', '#c46a3e', '#e8d8b8', '#3a2a40', '#c46a3e', '#d8b070', '#5a2a2a', '#d8b070'][k]; x.fillRect(300, y, 480, 2.2 + (k % 3)); }
  x.restore();
  P.stroke([[400, 462], [330, 532]], 'rgba(20,10,6,.3)', 1, 1); P.stroke([[690, 462], [760, 532]], 'rgba(20,10,6,.3)', 1, 1);
}
// a cast-iron radiator under the window
x.fillStyle = DAY ? '#c8bcb0' : '#5a4e50'; x.fillRect(150, 330, 230, 56);
for (let k = 0; k < 16; k++) { x.fillStyle = DAY ? 'rgba(60,40,40,.22)' : 'rgba(0,0,0,.3)'; x.fillRect(156 + k * 14, 334, 3, 48); }
x.fillStyle = DAY ? '#a89a8e' : '#3e3436'; x.fillRect(150, 330, 230, 4); x.fillRect(156, 386, 6, 12); x.fillRect(368, 386, 6, 12);
blurred(3, () => { x.fillStyle = 'rgba(10,5,3,.3)'; x.fillRect(150, 396, 232, 5); });
// a pile of books on the floor by the shelf
for (let k = 0; k < 5; k++) rr(724 + (k % 2) * 6, 420 - k * 10, 74 - k * 4, 10, 1, ['#3a3e5a', '#c4703a', '#d9cbb2', '#6a2f28', '#b28a4a'][k]);
blurred(3, () => { x.fillStyle = 'rgba(10,5,3,.35)'; x.fillRect(720, 430, 84, 5); });
// a basket of paper and a bin at the foot of the desk
blurred(3, () => { x.fillStyle = 'rgba(10,5,3,.35)'; x.beginPath(); x.ellipse(312, 446, 24, 4, 0, 0, 7); x.fill(); });
x.fillStyle = DAY ? '#8a6a44' : '#4a3420'; poly([[294, 416], [330, 416], [326, 446], [298, 446]], x.fillStyle);
x.fillStyle = '#e8dcc6'; x.beginPath(); x.ellipse(306, 414, 7, 5, 0, 0, 7); x.ellipse(319, 412, 6, 5, 0, 0, 7); x.fill();
// cool night or grey day over the edges of the room
x.fillStyle = lin(0, 0, 960, 0, [[0, DAY ? 'rgba(30,20,30,.18)' : 'rgba(8,4,12,.4)'], [.3, 'rgba(0,0,0,0)'], [.75, 'rgba(0,0,0,0)'], [1, DAY ? 'rgba(30,20,30,.15)' : 'rgba(8,4,12,.35)']]); x.fillRect(0, 0, 960, 540);
x.fillStyle = lin(0, 440, 0, 540, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(8,4,8,.3)']]); x.fillRect(0, 440, 960, 100);
