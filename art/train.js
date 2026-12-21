// Hideout, Night train: a sleeper compartment. Walnut panels, plum velvet berths, brass racks and a
// pelmet with the blind rolled up over a wide window. Flat gouache shapes with no outlines.
// The window itself is left for the live view (Train.astro lays the moving land under this painting,
// masked to the pane), so the pane here is just a dark fill. Day: daylight through the glass, reading
// lamp off. Night (the room is always night, so this is the one painted): the reading lamp is on. Units 960 x 540, canvas 2x.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 4417);
const LIGHT = globalThis.TRAIN_LIGHT || 'day'; const DAY = LIGHT === 'day';
const D = (d, n) => (DAY ? d : n);
const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const rr = (x0, y0, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fill(); };
const blurred = (b, fn) => { x.save(); x.filter = `blur(${b}px)`; fn(); x.restore(); };
const soft = (cx, cy, rx, ry, col, a, layers = 4) => P.wash(P.blob(cx, cy, rx, ry, 14), col, { layers, alpha: a, spread: .5 });

// --- ceiling: a low curved roof in cream enamel, with a brass rail where it meets the wall
x.fillStyle = D(lin(0, 0, 0, 60, [[0, '#d8cbb2'], [1, '#e8dcc4']]), lin(0, 0, 0, 60, [[0, '#2a1c18'], [1, '#4a3428']])); x.fillRect(0, 0, 960, 60);
for (let k = 0; k < 8; k++) { x.fillStyle = D('rgba(150,120,80,.12)', 'rgba(0,0,0,.2)'); x.fillRect(k * 130 + 40, 0, 3, 56); }
x.fillStyle = D('#b08a4a', '#7a5a30'); x.fillRect(0, 56, 960, 4); x.fillStyle = D('#d8b46a', '#a07a40'); x.fillRect(0, 56, 960, 1.4);

// --- walnut panelled wall
x.fillStyle = D(lin(0, 60, 0, 360, [[0, '#6e4630'], [1, '#5a3826']]), lin(0, 60, 0, 360, [[0, '#4a2c20'], [1, '#3a2218']])); x.fillRect(0, 60, 960, 300);
// grain
for (let k = 0; k < 90; k++) { const gx = P.R() * 960; P.stroke([[gx, 60], [gx + P.g() * 4, 200], [gx + P.g() * 6, 360]], D('rgba(40,20,10,.10)', 'rgba(0,0,0,.12)'), .8 + P.R(), .6); }
// raised panels with darker frames, either side of the window
for (const [px0, pw] of [[18, 92], [128, 92], [752, 92], [862, 82]]) for (const [py0, ph] of [[150, 90], [254, 92]]) {
  rr(px0, py0, pw, ph, 3, D('#5a3624', '#38201a'));
  rr(px0 + 5, py0 + 5, pw - 10, ph - 10, 2, D('#7a4e36', '#4e3022'));
  x.fillStyle = D('rgba(255,220,170,.12)', 'rgba(255,200,140,.06)'); x.fillRect(px0 + 5, py0 + 5, pw - 10, 2);
}
// below the window: the wall runs down to the floor between the berths, with low panels
x.fillStyle = D('#5a3826', '#3a2218'); x.fillRect(0, 340, 960, 124);
for (const px0 of [244, 404, 564]) { rr(px0, 360, 152, 90, 3, D('#4e2e1e', '#301c14')); rr(px0 + 5, 365, 142, 80, 2, D('#6a4230', '#442a1e')); x.fillStyle = D('rgba(255,220,170,.10)', 'rgba(255,200,140,.05)'); x.fillRect(px0 + 5, 365, 142, 2); }
x.fillStyle = D('#3a2216', '#1e120c'); x.fillRect(0, 452, 960, 10); x.fillStyle = D('#c99a4e', '#7a5a30'); x.fillRect(0, 452, 960, 1.6);
// a radiator grille low under the table
rr(420, 410, 120, 32, 3, D('#3a2216', '#1e120c')); for (let k = 426; k < 536; k += 8) { x.fillStyle = D('#b08a4a', '#6a4e2a'); x.fillRect(k, 414, 3, 24); }
// a narrow marquetry band with brass studs
x.fillStyle = D('#4a2c1c', '#2a1812'); x.fillRect(0, 140, 960, 6);
for (let k = 0; k < 48; k++) { x.fillStyle = D('#d2a656', '#8a6a3a'); x.beginPath(); x.moveTo(k * 20 + 10, 140); x.lineTo(k * 20 + 13, 143); x.lineTo(k * 20 + 10, 146); x.lineTo(k * 20 + 7, 143); x.fill(); }

// --- luggage racks: brass rails on brackets, a suitcase on the right, a hatbox and folded coat on the left
const rack = (x0, x1) => {
  x.fillStyle = D('rgba(30,16,10,.25)', 'rgba(0,0,0,.3)'); x.fillRect(x0, 124, x1 - x0, 6);
  for (let k = x0 + 4; k < x1; k += 7) { x.fillStyle = D('#b08a4a', '#7a5a30'); x.fillRect(k, 104, 1.4, 16); }
  x.fillStyle = D('#c99a4e', '#8a6a3a'); x.fillRect(x0, 102, x1 - x0, 3); x.fillRect(x0, 118, x1 - x0, 3);
  for (const b of [x0 + 6, x1 - 8]) P.stroke([[b, 120], [b, 136], [b - 4, 140]], D('#a07a40', '#6a4e2a'), 3, 3);
};
rack(10, 214); rack(746, 950);
// suitcase: tan leather, two straps, brass corners
rr(790, 64, 120, 40, 5, D('#a8703e', '#5e3a22')); x.fillStyle = D('#8a5630', '#4a2c1a'); x.fillRect(790, 82, 120, 3);
for (const s of [818, 880]) { x.fillStyle = D('#5a3422', '#2e1a12'); x.fillRect(s, 64, 7, 40); }
for (const [cx, cy] of [[792, 66], [906, 66], [792, 100], [906, 100]]) { x.fillStyle = D('#d2a656', '#8a6a3a'); x.fillRect(cx - 2, cy - 2, 6, 6); }
rr(842, 56, 18, 8, 4, D('#5a3422', '#2e1a12'));
// hatbox (round, striped) and a folded wool coat
x.fillStyle = D('#3e4a6a', '#1e2236'); x.beginPath(); x.ellipse(70, 100, 34, 6, 0, 0, 7); x.fill(); x.fillRect(36, 72, 68, 28);
x.fillStyle = D('#c8b48a', '#5a4e3a'); for (let k = 0; k < 4; k++) x.fillRect(36, 76 + k * 7, 68, 2);
x.fillStyle = D('#4a5470', '#262a3e'); x.beginPath(); x.ellipse(70, 72, 34, 6, 0, 0, 7); x.fill();
rr(120, 84, 80, 18, 6, D('#6a4a5a', '#30222c')); P.stroke([[124, 92], [196, 90]], D('#5a3a4a', '#241a22'), 2, 2);

// --- the window: deep walnut surround, a pelmet with a fringe, the blind rolled up under it
rr(232, 72, 496, 256, 34, D('#4a2c1c', '#2a1812'));
rr(240, 80, 480, 240, 32, D('#8a5a3a', '#4e3022'));
x.fillStyle = D('#3a2418', '#1e120e'); x.beginPath(); x.roundRect(250, 90, 460, 220, 28); x.fill();
// a thin brass edge round the glass
x.save(); x.strokeStyle = D('#c99a4e', '#8a6a3a'); x.lineWidth = 2; x.beginPath(); x.roundRect(248, 88, 464, 224, 30); x.stroke(); x.restore();
// pelmet
rr(222, 60, 516, 26, 3, D('#5e2a3a', '#341620')); x.fillStyle = D('#d2a656', '#8a6a3a'); x.fillRect(222, 84, 516, 2);
for (let k = 226; k < 736; k += 6) { x.fillStyle = D('#c99a4e', '#7a5a30'); x.fillRect(k, 86, 2, 7 + (k % 12 ? 0 : 3)); }
// the rolled blind, peeking below the pelmet
rr(262, 88, 436, 12, 6, D('#d89068', '#7a4030')); x.fillStyle = D('rgba(80,30,10,.2)', 'rgba(0,0,0,.25)'); x.fillRect(262, 96, 436, 4);
// velvet curtains tied back each side
const curtain = (x0, dir) => {
  const cols = D(['#6e2a40', '#5a2034', '#80344c'], ['#3a1622', '#2c101a', '#4a1c2a']);
  x.fillStyle = cols[0]; x.beginPath(); x.moveTo(x0, 86); x.lineTo(x0 + 44 * dir, 86); x.bezierCurveTo(x0 + 40 * dir, 150, x0 + 18 * dir, 200, x0 + 16 * dir, 230); x.bezierCurveTo(x0 + 30 * dir, 270, x0 + 36 * dir, 310, x0 + 34 * dir, 340); x.lineTo(x0 - 4 * dir, 340); x.closePath(); x.fill();
  for (const [o, w, col] of [[8, 5, cols[1]], [20, 6, cols[2]], [32, 4, cols[1]]]) P.stroke([[x0 + o * dir, 90], [x0 + (o - 4) * dir, 160], [x0 + (o * .4) * dir, 228], [x0 + (o * .8) * dir, 290], [x0 + o * .9 * dir, 336]], col, w, w * .7);
  P.stroke([[x0 - 2 * dir, 226], [x0 + 12 * dir, 232], [x0 + 26 * dir, 228]], D('#d2a656', '#8a6a3a'), 4, 4);
};
curtain(232, 1); curtain(728, -1);

// --- folding table under the window: walnut leaf on a bracket, a linen runner
x.fillStyle = D('rgba(30,16,10,.3)', 'rgba(0,0,0,.35)'); x.fillRect(332, 342, 300, 8);
rr(326, 326, 308, 14, 3, D('#7a4a30', '#40261a')); x.fillStyle = D('#9a6a48', '#5a3a28'); x.fillRect(328, 326, 304, 2.5);
poly([[380, 326], [580, 326], [584, 340], [376, 340]], D('#eee4d2', '#7a7066'));
x.fillStyle = D('#b5432c', '#5a2420'); x.fillRect(378, 336, 204, 1.6);
P.stroke([[480, 340], [480, 420]], D('#4a2c1c', '#22140e'), 8, 6); P.stroke([[480, 360], [452, 340]], D('#4a2c1c', '#22140e'), 4, 4); P.stroke([[480, 360], [508, 340]], D('#4a2c1c', '#22140e'), 4, 4);
// a paperback face down and a ticket by it
poly([[444, 322], [478, 316], [482, 326], [446, 330]], D('#3e5a7a', '#1e2a3a')); poly([[460, 319], [462, 318], [466, 328], [464, 328]], D('#e8dcc4', '#6a6258'));
poly([[600, 322], [624, 320], [626, 328], [602, 330]], D('#e8c88a', '#6a5a3a'));

// --- the berths: plum velvet benches with buttoned backs
const berth = (x0, x1, flip) => {
  // back
  rr(x0, 300, x1 - x0, 70, 6, D('#5e2438', '#30121c'));
  for (let bx = x0 + 18; bx < x1 - 8; bx += 32) for (const by of [318, 346]) { x.fillStyle = D('#4a1a2c', '#220c14'); x.beginPath(); x.arc(bx + (by === 346 ? 16 : 0), by, 2.4, 0, 7); x.fill(); }
  for (let bx = x0 + 18; bx < x1 - 8; bx += 32) P.stroke([[bx, 318], [bx + 16, 346]], D('rgba(40,10,20,.25)', 'rgba(0,0,0,.25)'), 1, 1);
  // seat
  x.fillStyle = D('rgba(20,8,12,.3)', 'rgba(0,0,0,.4)'); x.fillRect(x0, 366, x1 - x0, 8);
  rr(x0 - 4, 360, x1 - x0 + 8, 40, 8, D('#6e2a40', '#3a1622'));
  x.fillStyle = D('#7e3650', '#4a1c2a'); x.fillRect(x0, 362, x1 - x0, 6);
  // walnut base
  x.fillStyle = D('#4a2c1c', '#22140e'); x.fillRect(x0, 400, x1 - x0, 62);
  x.fillStyle = D('#5a3624', '#2e1a12'); x.fillRect(x0 + 8, 408, x1 - x0 - 16, 46);
  x.fillStyle = D('#c99a4e', '#7a5a30'); x.fillRect(x0, 400, x1 - x0, 2);
};
berth(-10, 222, 0); berth(738, 970, 1);
// left: a white pillow and a folded tartan blanket
x.fillStyle = D('#f2ece0', '#8a8278'); x.beginPath(); x.moveTo(20, 340); x.bezierCurveTo(20, 328, 34, 324, 54, 324); x.lineTo(112, 324); x.bezierCurveTo(130, 324, 138, 332, 138, 342); x.bezierCurveTo(138, 354, 128, 362, 112, 362); x.lineTo(50, 362); x.bezierCurveTo(30, 362, 20, 354, 20, 340); x.fill();
x.fillStyle = D('rgba(150,130,110,.25)', 'rgba(0,0,0,.2)'); x.fillRect(30, 352, 100, 4);
rr(140, 346, 72, 22, 4, D('#2e3e5e', '#161c2c'));
x.fillStyle = D('rgba(200,120,60,.6)', 'rgba(120,70,40,.5)'); for (const k of [150, 172, 194]) x.fillRect(k, 346, 3, 22); x.fillRect(140, 354, 72, 3);
// right: the blanket spread over the seat
x.fillStyle = D('#2e3e5e', '#161c2c'); x.beginPath(); x.moveTo(752, 356); x.bezierCurveTo(800, 348, 900, 348, 956, 356); x.lineTo(960, 392); x.lineTo(748, 392); x.fill();
x.fillStyle = D('rgba(200,120,60,.55)', 'rgba(120,70,40,.45)'); for (const k of [790, 840, 890, 930]) x.fillRect(k, 352, 3, 40); x.fillRect(750, 370, 208, 3);
// a framed little route map on the right wall: one line, four stops
rr(806, 196, 96, 52, 2, D('#3a2214', '#1e120c')); rr(810, 200, 88, 44, 1, D('#efe6d2', '#6a6258'));
x.fillStyle = D('#bccad4', '#4a5260'); x.beginPath(); x.ellipse(880, 234, 13, 7, -.3, 0, 7); x.fill();
P.stroke(curve([[818, 236], [832, 220], [850, 228], [868, 212], [890, 216]], 10), D('#b5432c', '#5a2420'), 2.2, 2.2);
for (const [sx, sy] of [[818, 236], [850, 228], [890, 216]]) { x.fillStyle = D('#2b2520', '#1a1614'); x.beginPath(); x.arc(sx, sy, 2.6, 0, 7); x.fill(); }

// --- the reading lamp on the left wall: brass arm and a pleated shade (lit at night)
P.stroke([[150, 214], [150, 204], [138, 200]], D('#a07a40', '#7a5a30'), 4, 4);
rr(144, 196, 12, 22, 3, D('#b08a4a', '#8a6a3a'));
poly([[114, 214], [156, 214], [148, 232], [122, 232]], D('#d8c4a0', '#f4d08e'));
for (let k = 0; k < 6; k++) P.stroke([[118 + k * 7, 215], [124 + k * 5, 231]], D('rgba(120,90,50,.25)', 'rgba(200,120,40,.25)'), 1, 1);
x.fillStyle = D('#b08a4a', '#c99a4e'); x.fillRect(114, 213, 42, 2);

// --- carpet: deep red with a gold diamond border
x.fillStyle = D(lin(0, 460, 0, 540, [[0, '#5a2026'], [1, '#4a1a1e']]), lin(0, 460, 0, 540, [[0, '#2e1014'], [1, '#240c10']])); x.fillRect(0, 460, 960, 80);
x.fillStyle = D('rgba(20,6,8,.4)', 'rgba(0,0,0,.5)'); x.fillRect(0, 460, 960, 8);
for (let k = 0; k < 40; k++) { const cx = k * 24 + 12; x.fillStyle = D('#b08a4a', '#5a4428'); x.beginPath(); x.moveTo(cx, 488); x.lineTo(cx + 6, 494); x.lineTo(cx, 500); x.lineTo(cx - 6, 494); x.fill(); }
x.fillStyle = D('#8a6a3a', '#4a3a24'); x.fillRect(0, 482, 960, 1.6); x.fillRect(0, 506, 960, 1.6);
for (let i = 0; i < 40; i++) soft(P.R() * 960, 520 + P.R() * 20, 50, 6, D('#3a1216', '#1a080a'), .08, 2);

// --- light
if (DAY) {
  // daylight from the window falls on the table, the berth fronts and the carpet
  blurred(26, () => poly([[250, 310], [710, 310], [820, 540], [140, 540]], 'rgba(255,244,220,.10)'));
  blurred(30, () => { x.fillStyle = 'rgba(255,248,230,.08)'; x.fillRect(230, 60, 500, 280); });
} else {
  // the reading lamp: warm light down the left wall, across the pillow and the near carpet
  blurred(40, () => poly([[118, 232], [152, 232], [300, 540], [-40, 540]], 'rgba(255,190,110,.20)'));
  blurred(60, () => { x.fillStyle = 'rgba(255,170,90,.10)'; x.fillRect(0, 150, 360, 260); });
}
// corners fall into shade
x.fillStyle = lin(0, 0, 960, 0, [[0, D('rgba(30,14,8,.2)', 'rgba(8,4,4,.3)')], [.2, 'rgba(0,0,0,0)'], [.8, 'rgba(0,0,0,0)'], [1, D('rgba(30,14,8,.2)', 'rgba(8,4,4,.45)')]]); x.fillRect(0, 0, 960, 540);
x.fillStyle = lin(0, 440, 0, 540, [[0, 'rgba(0,0,0,0)'], [1, D('rgba(20,8,8,.25)', 'rgba(0,0,0,.4)')]]); x.fillRect(0, 440, 960, 100);
