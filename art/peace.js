// Hideout, Peace: a quiet tea room with its screens slid open onto an autumn garden. A maple in rust
// and ochre leans over a raked gravel bed, a stone water basin sits by a bamboo spout, a clay wall
// with a tiled cap closes the garden, and hills fade behind it. Inside: warm cedar posts, tatami,
// paper screens. Flat gouache shapes with no outlines. The falling leaves, the water, the chime, the
// sand tray, the tea and the bowl are live on top. Units 960 x 540 (canvas 2x). Original art.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 1213);
const LIGHT = globalThis.PEACE_LIGHT || 'day'; const DAY = LIGHT === 'day';
const soft = (cx, cy, rx, ry, col, a, layers = 4) => P.wash(P.blob(cx, cy, rx, ry, 14), col, { layers, alpha: a, spread: .5 });
const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const rr = (x0, y0, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fill(); };
const blurred = (b, fn) => { x.save(); x.filter = `blur(${b}px)`; fn(); x.restore(); };
const lightShape = (pts, col, b) => blurred(b, () => poly(pts, col));

// --- the garden, seen through the opening (x 200-760, y 64-394)
x.save(); x.beginPath(); x.rect(200, 64, 560, 330); x.clip();
x.fillStyle = DAY ? lin(0, 64, 0, 300, [[0, '#b8c2c8'], [1, '#e8ddc8']]) : lin(0, 64, 0, 300, [[0, '#14142a'], [1, '#3a2a40']]); x.fillRect(200, 64, 560, 330);
for (let i = 0; i < 2; i++) soft(300 + P.R() * 360, 110 + P.R() * 40, 140, 10, DAY ? '#f4eee2' : '#2a2440', .1, 3);
// a grove of tall cedars behind the wall, soft and far
for (let k = 0; k < 22; k++) { const gx = 200 + k * 27 + P.R() * 10, gh = 70 + P.R() * 60; x.fillStyle = DAY ? (k % 2 ? '#8a8494' : '#7a7486') : (k % 2 ? '#221e34' : '#1a162a'); x.beginPath(); x.moveTo(gx - 16, 262); x.quadraticCurveTo(gx - 12, 262 - gh * .7, gx, 262 - gh); x.quadraticCurveTo(gx + 12, 262 - gh * .7, gx + 16, 262); x.fill(); }
// clay garden wall with a tiled cap
x.fillStyle = DAY ? '#c8a882' : '#4a3a3a'; x.fillRect(200, 262, 560, 46);
for (let k = 0; k < 12; k++) { x.fillStyle = DAY ? 'rgba(120,80,50,.12)' : 'rgba(0,0,0,.15)'; x.fillRect(200 + k * 48 + P.R() * 10, 268 + P.R() * 30, 30, 2); }
x.fillStyle = DAY ? '#4a4450' : '#1a1620'; x.fillRect(196, 254, 568, 10); x.fillStyle = DAY ? '#5e5864' : '#24202a'; x.fillRect(196, 252, 568, 3);
// raked gravel bed: pale ground with long rake lines curving round the basin
x.fillStyle = DAY ? '#e2d8c4' : '#5a5060'; x.fillRect(200, 306, 560, 90);
for (let k = 0; k < 9; k++) P.stroke([[200, 314 + k * 9], [300, 312 + k * 9], [420, 316 + k * 9], [560, 312 + k * 9], [760, 316 + k * 9]], DAY ? 'rgba(150,130,100,.4)' : 'rgba(20,16,24,.35)', 1, 1);
// a few stones set in the gravel, with a little muted moss round their feet
for (const [sx, sy, rx, ry] of [[470, 340, 30, 14], [520, 352, 16, 8], [640, 334, 22, 10]]) { x.fillStyle = DAY ? '#6a6670' : '#2a2632'; x.beginPath(); x.ellipse(sx, sy, rx, ry, 0, Math.PI, 0); x.fill(); x.fillStyle = DAY ? '#8a8676' : '#3a3640'; x.beginPath(); x.ellipse(sx, sy + 1, rx + 4, 3, 0, 0, 7); x.fill(); }
// the maple: a leaning trunk and a broad crown in rust, madder and ochre
P.stroke([[640, 396], [646, 330], [668, 260], [700, 214]], DAY ? '#3a2a26' : '#140e12', 14, 8);
P.stroke([[662, 280], [620, 246], [584, 236]], DAY ? '#3a2a26' : '#140e12', 6, 3);
P.stroke([[690, 230], [740, 206]], DAY ? '#3a2a26' : '#140e12', 5, 3);
const crown = DAY ? ['#b8542e', '#a8402e', '#c8742e', '#8a3a2a', '#d08a3a'] : ['#4a2428', '#3a1c22', '#5a3028', '#2e161c', '#5a3a2e'];
// many small leaves in clusters, darker underneath, lit on top
for (let i = 0; i < 520; i++) { const a = P.R() * Math.PI * 2, r = Math.sqrt(P.R()); const cx = 660 + Math.cos(a) * r * 104, cy = 202 + Math.sin(a) * r * 52; const top = cy < 200; x.fillStyle = crown[(i + (top ? 0 : 3)) % crown.length]; x.globalAlpha = .6 + P.R() * .35; x.beginPath(); x.ellipse(cx, cy, 4 + P.R() * 5, 2.4 + P.R() * 3, P.R() * 3, 0, 7); x.fill(); }
x.globalAlpha = 1;
for (let i = 0; i < 30; i++) { x.fillStyle = crown[i % crown.length]; x.beginPath(); x.ellipse(600 + P.R() * 150, 340 + P.R() * 50, 3, 1.6, P.R() * 3, 0, 7); x.fill(); }
// the stone basin and bamboo spout
x.fillStyle = DAY ? '#6a6670' : '#2a2632'; x.beginPath(); x.ellipse(360, 352, 44, 14, 0, 0, 7); x.fill();
x.beginPath(); x.moveTo(316, 352); x.bezierCurveTo(316, 380, 336, 384, 360, 384); x.bezierCurveTo(384, 384, 404, 380, 404, 352); x.fill();
x.fillStyle = DAY ? '#4a5260' : '#14141e'; x.beginPath(); x.ellipse(360, 350, 34, 9, 0, 0, 7); x.fill();
x.fillStyle = DAY ? '#c8b070' : '#5a5030'; x.fillRect(290, 300, 70, 9); x.fillRect(298, 309, 7, 62);
for (const k of [306, 330]) { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(k, 300, 2, 9); }
x.restore();

// --- the tea room: cedar posts, the eave, white plaster above the opening, paper screens slid aside
x.fillStyle = DAY ? '#d8ccb8' : '#3a3036'; x.fillRect(0, 0, 960, 64);
x.fillStyle = DAY ? '#4a3226' : '#1e1416'; x.fillRect(160, 40, 640, 24);
x.fillStyle = DAY ? '#6a4632' : '#2a1c1c'; x.fillRect(190, 64, 12, 330); x.fillRect(758, 64, 12, 330);
// side walls of plaster with the paper screens pushed against them
x.fillStyle = DAY ? '#e0d6c4' : '#3e343a'; x.fillRect(0, 64, 190, 330); x.fillRect(770, 64, 190, 330);
for (const sx of [60, 760]) {
  x.fillStyle = DAY ? '#f2ece0' : '#5a525a'; x.fillRect(sx, 64, 140, 330);
  x.fillStyle = DAY ? '#8a6a4e' : '#2a2026';
  for (const yy of [64, 130, 196, 262, 328, 390]) x.fillRect(sx, yy, 140, 4);
  for (const xx of [0, 46, 92, 136]) x.fillRect(sx + xx, 64, 4, 330);
}
x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(196, 64, 6, 330); x.fillRect(758, 64, 6, 330);
// alcove scroll on the left wall: one ink stroke circle (an enso) on paper
rr(14, 120, 36, 120, 1, DAY ? '#efe6d4' : '#5a5258'); { const pts = []; for (let k = 0; k <= 22; k++) { const a = -1.9 + k * .26; pts.push([32 + Math.cos(a) * 11, 172 + Math.sin(a) * 15]); } P.stroke(pts, DAY ? 'rgba(40,30,30,.75)' : 'rgba(10,8,10,.75)', 3.2, 1.2); }
// --- tatami floor with dark cloth borders
x.fillStyle = DAY ? lin(0, 394, 0, 540, [[0, '#cdbf8e'], [1, '#b8a874']]) : lin(0, 394, 0, 540, [[0, '#463a36'], [1, '#382e2c']]); x.fillRect(0, 394, 960, 146);
for (let k = 0; k < 80; k++) P.stroke([[0, 398 + k * 1.8], [960, 398 + k * 1.8]], DAY ? 'rgba(120,100,60,.08)' : 'rgba(0,0,0,.08)', .6, .6);
x.fillStyle = DAY ? '#2a2a26' : '#141412'; x.fillRect(0, 428, 960, 4); x.fillRect(318, 394, 4, 146); x.fillRect(638, 394, 4, 146);
x.fillStyle = DAY ? '#4a3226' : '#1e1416'; x.fillRect(0, 390, 960, 6);
// light through the opening laid on the tatami
lightShape([[202, 396], [758, 396], [840, 540], [120, 540]], DAY ? 'rgba(255,246,220,.16)' : 'rgba(150,130,190,.07)', 18);
if (!DAY) lightShape([[380, 400], [620, 400], [640, 500], [360, 500]], 'rgba(240,190,120,.10)', 26);
x.fillStyle = lin(0, 0, 960, 0, [[0, DAY ? 'rgba(40,24,16,.16)' : 'rgba(4,2,8,.4)'], [.2, 'rgba(0,0,0,0)'], [.8, 'rgba(0,0,0,0)'], [1, DAY ? 'rgba(40,24,16,.16)' : 'rgba(4,2,8,.4)']]); x.fillRect(0, 0, 960, 540);
