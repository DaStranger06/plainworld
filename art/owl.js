// Night Owl: a small jazz café late at night, painted. Mood only, from late-night jazz-bar noir: smoky
// blue air, amber lamplight, rain on the city outside, light through half-open blinds lying in stripes
// on the floor, an upright bass waiting in the corner. Original art; nothing traced or copied.
// Room units are 1000 x 700 (the canvas is scaled 2x). The canvas is 1400 x 700 units (x from -200 to
// 1200), painted once into public/art/owl-room-*.webp; what moves (rain, lamps, steam, people, cat) is
// drawn live. The counter front is a separate layer (owl-front). Geometry must match src/lib/hangout-art.ts.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 707);
x.translate(200, 0);
const rect = (x0, y0, x1, y1, v = .15) => [[x0, y0, v], [x1, y0, v], [x1, y1, v], [x0, y1, v]];
const soft = (cx, cy, rx, ry, col, a, layers = 4) => P.wash(P.blob(cx, cy, rx, ry, 14), col, { layers, alpha: a, spread: .5 });
// A pale shape of light: a quad washed a few times so its edges stay soft but it keeps its shape.
const beam = (pts, col, a) => { P.wash(pts.map(([px, py]) => [px, py, .05]), col, { layers: 6, alpha: a, spread: .06, depth: 2 }); };

// --- wall: smoky slate blue, darker at the top, warmer towards the counter
const wall = x.createLinearGradient(0, 0, 0, 340); wall.addColorStop(0, '#0f151d'); wall.addColorStop(.55, '#1a2531'); wall.addColorStop(1, '#202a33'); x.fillStyle = wall; x.fillRect(-200, 0, 1400, 700);
for (const [col, a] of [['#26384a', .1], ['#141c26', .12], ['#2c3a44', .08]]) for (let i = 0; i < 6; i++) soft(P.R() * 1400 - 200, 70 + P.R() * 240, 130 + P.R() * 140, 60 + P.R() * 50, col, a);
// old brick showing through the plaster, left of the window and over the stage
x.save(); x.beginPath(); x.rect(-200, 40, 310, 290); x.clip();
for (let row = 0; row < 16; row++) for (let k = 0; k < 14; k++) {
  const bx = -200 + k * 30 + (row % 2) * 15 + P.g(), by = 44 + row * 18 + P.g() * .6; const fade = Math.max(0, 1 - Math.hypot(bx + 40, by - 170) / 230);
  if (P.R() > fade * 1.4) continue; x.globalAlpha = .18 + fade * .25; x.fillStyle = P.R() < .5 ? '#4a2a22' : '#3a2620'; x.fillRect(bx, by, 27, 15);
}
x.restore(); x.globalAlpha = 1;
// amber light from the counter lamps, laid into the wall as washes (not halos)
{ const w = x.createLinearGradient(0, 160, 0, 332); w.addColorStop(0, 'rgba(200,130,70,0)'); w.addColorStop(1, 'rgba(200,130,70,.16)'); x.fillStyle = w; x.fillRect(600, 160, 400, 172); const e = x.createLinearGradient(600, 0, 1000, 0); e.addColorStop(0, 'rgba(26,37,49,1)'); e.addColorStop(.18, 'rgba(26,37,49,0)'); e.addColorStop(.82, 'rgba(26,37,49,0)'); e.addColorStop(1, 'rgba(26,37,49,1)'); x.globalAlpha = .9; x.fillStyle = e; x.fillRect(600, 160, 400, 172); x.globalAlpha = 1; }
// ceiling and beams
x.fillStyle = '#0a0e13'; x.fillRect(-200, 0, 1400, 24);
for (const bx of [-160, 90, 340, 600, 860, 1110]) P.wash(rect(bx - 14, 0, bx + 14, 30, .1), '#07090c', { layers: 8, alpha: .3, spread: .15 });
// wainscot: dark walnut panels with a brass rail
x.fillStyle = '#1c130e'; x.fillRect(-200, 330, 1400, 102);
for (let X = -186; X <= 1200; X += 62) { P.stroke([[X + P.g() * 1.2, 336], [X + P.g() * 1.2, 428]], 'rgba(6,4,3,.6)', 1.3, 1); P.stroke([[X + 3, 338], [X + 3, 426]], 'rgba(200,140,80,.07)', 1, 1); }
P.stroke([[-200, 331], [1200, 330]], '#0a0705', 3, 3); P.stroke([[-200, 337], [1200, 337]], 'rgba(214,160,90,.3)', 1.2, 1.2);

// --- the window: rain over the city, blinds half down
const WX0 = 124, WY0 = 72, WX1 = 376, WY1 = 330;
x.save(); x.beginPath(); x.rect(WX0, WY0, WX1 - WX0, WY1 - WY0); x.clip();
const sky = x.createLinearGradient(0, WY0, 0, WY1); sky.addColorStop(0, '#0b1220'); sky.addColorStop(.6, '#1b2740'); sky.addColorStop(1, '#3a3346'); x.fillStyle = sky; x.fillRect(WX0, WY0, WX1 - WX0, WY1 - WY0);
soft(250, 300, 200, 50, '#6a4a3a', .12, 5); // sodium haze from the street
// far towers, then near roofs, each a flat ink-blue silhouette with a few lit windows
const tower = (tx, top, w, col, lit) => { x.fillStyle = col; x.fillRect(tx, top, w, WY1 - top); for (let wy = top + 8; wy < WY1 - 6; wy += 11) for (let wx = tx + 4; wx < tx + w - 5; wx += 8) if (P.R() < lit) { x.fillStyle = P.R() < .8 ? 'rgba(236,182,104,.8)' : 'rgba(150,196,200,.7)'; x.fillRect(wx, wy, 3, 4); x.fillStyle = col; } };
for (const [tx, top, w] of [[130, 170, 40], [176, 132, 34], [214, 188, 46], [266, 150, 30], [300, 120, 44], [350, 176, 30]]) tower(tx, top, w, '#18223a', .22);
// a red sign hanging down a building far away: a dark board with lit bars, no halo
x.fillStyle = '#2a1416'; x.fillRect(314, 130, 13, 60); x.fillStyle = 'rgba(196,70,56,.85)'; for (let i = 0; i < 6; i++) x.fillRect(317, 135 + i * 9, 7, 5);
for (const [tx, top, w] of [[124, 246, 70], [196, 262, 60], [262, 236, 56], [322, 258, 56]]) tower(tx, top, w, '#0e1424', .12);
// rain-streaked glass: soft vertical runs of light
for (let i = 0; i < 60; i++) { const rx = WX0 + P.R() * (WX1 - WX0), ry = WY0 + 80 + P.R() * 180; P.stroke([[rx, ry], [rx + P.g() * .6, ry + 8 + P.R() * 20]], 'rgba(200,214,230,.16)', .8, .4); }
// blinds over the top half: slats catching the room's light on their lower edges
for (let sy = WY0; sy < WY0 + 118; sy += 9) { x.fillStyle = 'rgba(196,176,140,.82)'; x.fillRect(WX0, sy, WX1 - WX0, 6); x.fillStyle = 'rgba(255,214,150,.35)'; x.fillRect(WX0, sy + 5, WX1 - WX0, 1); }
x.fillStyle = '#a89270'; x.fillRect(WX0, WY0 + 117, WX1 - WX0, 6); // bottom rail of the blind
x.restore();
// cords of the blind
P.stroke([[362, WY0], [362, 250]], 'rgba(200,180,140,.6)', 1, 1); x.fillStyle = '#c8b48c'; x.fillRect(359, 248, 6, 10);
// frame and sill
x.strokeStyle = '#0b0807'; x.lineWidth = 12; x.strokeRect(WX0 - 4, WY0 - 4, WX1 - WX0 + 8, WY1 - WY0 + 8);
x.strokeStyle = 'rgba(0,0,0,.9)'; x.lineWidth = 4; x.beginPath(); x.moveTo(250, WY0); x.lineTo(250, WY1); x.moveTo(WX0, 214); x.lineTo(WX1, 214); x.stroke();
x.fillStyle = '#2e2018'; x.fillRect(108, 334, 284, 12); P.stroke([[104, 334], [396, 334]], 'rgba(230,170,100,.35)', 1.2, 1.2);

// --- the stage corner: a low riser, an upright bass leaning on the wall, a microphone
x.fillStyle = '#17100c'; x.beginPath(); x.moveTo(-200, 418); x.lineTo(96, 418); x.lineTo(112, 452); x.lineTo(-200, 452); x.fill();
P.stroke([[-200, 418], [96, 418]], 'rgba(220,160,90,.35)', 1.4, 1.4);
// a pale cone of stage light from above (a shape, not a glow)
beam([[-10, 24], [40, 24], [116, 420], [-90, 420]], '#c9b9a0', .045);
// upright bass
x.save(); x.translate(76, 416); x.rotate(-.16);
const bass = new Path2D('M0 0 C-30 -2 -40 -30 -30 -52 C-26 -62 -30 -70 -24 -80 C-34 -96 -32 -126 -10 -134 L10 -134 C32 -126 34 -96 24 -80 C30 -70 26 -62 30 -52 C40 -30 30 -2 0 0 Z');
x.fillStyle = '#7a3e1e'; x.fill(bass); x.save(); x.clip(bass); soft(-6, -70, 26, 60, '#c47a3a', .18, 5); soft(14, -40, 16, 40, '#3a1a0c', .2, 4); x.restore();
x.fillStyle = '#120a06'; x.fillRect(-3, -230, 6, 100); x.fillRect(-4, -134, 8, 60); // neck and fingerboard
x.beginPath(); x.ellipse(0, -238, 7, 10, 0, 0, 7); x.fill(); // scroll
x.strokeStyle = '#120a06'; x.lineWidth = 2; for (const fx of [-12, 12]) { x.beginPath(); x.moveTo(fx, -64); x.quadraticCurveTo(fx * 1.2, -52, fx, -40); x.stroke(); }
x.fillStyle = '#1a100a'; x.fillRect(-9, -36, 18, 3); x.fillRect(-1, 0, 2, 14);
x.strokeStyle = 'rgba(240,220,180,.5)'; x.lineWidth = .6; for (const sx of [-2, -.7, .7, 2]) { x.beginPath(); x.moveTo(sx, -230); x.lineTo(sx * 2, -36); x.stroke(); }
x.strokeStyle = 'rgba(255,200,130,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-26, -52); x.quadraticCurveTo(-36, -30, -20, -8); x.stroke();
x.restore();
// microphone on a stand
P.stroke([[-96, 418], [-96, 300]], '#0d0a08', 2.4, 2); P.stroke([[-112, 418], [-80, 418]], '#0d0a08', 3, 3);
x.fillStyle = '#b9b2a4'; x.beginPath(); x.ellipse(-96, 294, 6, 9, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(30,30,30,.5)'; for (let k = -6; k < 8; k += 3) x.fillRect(-101, 294 + k, 10, .8);
// a saxophone on its stand at the edge of the riser, brass catching the lamp
x.save(); x.translate(-14, 416);
x.strokeStyle = '#1a120c'; x.lineWidth = 2; x.beginPath(); x.moveTo(-10, 0); x.lineTo(0, -30); x.lineTo(10, 0); x.stroke();
x.fillStyle = '#b8873a'; x.beginPath(); x.moveTo(-2, -110); x.quadraticCurveTo(4, -70, 2, -40); x.quadraticCurveTo(2, -18, 14, -18); x.quadraticCurveTo(28, -20, 26, -40); x.lineTo(20, -46); x.quadraticCurveTo(20, -30, 14, -28); x.quadraticCurveTo(10, -28, 10, -40); x.quadraticCurveTo(12, -72, 4, -112); x.fill();
x.fillStyle = '#d9aa5a'; x.beginPath(); x.ellipse(24, -44, 6, 4, -.5, 0, 7); x.fill();
x.strokeStyle = '#1a120c'; x.lineWidth = 2; x.beginPath(); x.moveTo(-2, -110); x.quadraticCurveTo(-10, -118, -16, -112); x.stroke();
x.fillStyle = 'rgba(40,24,10,.6)'; for (const ky of [-90, -78, -66, -54]) { x.beginPath(); x.arc(5, ky, 1.6, 0, 7); x.fill(); }
x.restore();

// --- the upright piano under the window: walnut case, open lid, sheet music, a stool. Drawn once the
// floor is down (below), so its feet stand on the boards.
const piano = () => {
  x.fillStyle = 'rgba(4,3,2,.5)'; x.beginPath(); x.ellipse(324, 449, 78, 7, 0, 0, 7); x.fill();
  x.fillStyle = '#4a2716'; x.fillRect(258, 350, 132, 96); // case
  x.save(); x.beginPath(); x.rect(258, 350, 132, 96); x.clip();
  for (const [col, a] of [['#7a4322', .12], ['#2a140a', .12]]) for (let i = 0; i < 4; i++) P.wash(P.blob(270 + P.R() * 108, 360 + P.R() * 80, 40, 12), col, { layers: 5, alpha: a, spread: .3 });
  x.restore();
  x.fillStyle = '#5e331c'; x.fillRect(252, 346, 144, 6); x.fillStyle = 'rgba(255,206,140,.4)'; x.fillRect(252, 346, 144, 1.4); // lid
  x.strokeStyle = 'rgba(14,6,3,.6)'; x.lineWidth = 1.4; for (const px of [264, 345]) x.strokeRect(px, 357, 39, 24); // panels either side of the music
  x.fillStyle = '#efe2c4'; x.fillRect(306, 354, 17, 25); x.fillStyle = '#e4d4b0'; x.fillRect(324, 354, 17, 25); // open sheet music
  x.strokeStyle = 'rgba(40,24,16,.55)'; x.lineWidth = .7; for (const px of [308, 326]) for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(px, 359 + k * 4); x.lineTo(px + 13, 359 + k * 4); x.stroke(); }
  x.fillStyle = '#2a140a'; x.fillRect(256, 384, 136, 5); // fallboard
  x.fillStyle = '#efe4cc'; x.fillRect(262, 389, 124, 8); // white keys
  x.fillStyle = 'rgba(60,40,28,.55)'; for (let k = 1; k < 26; k++) x.fillRect(262 + k * 4.77, 389, .7, 8);
  x.fillStyle = '#15100e'; for (let k = 0; k < 26; k++) if (![2, 6].includes(k % 7)) x.fillRect(262 + k * 4.77 + 3.4, 389, 2.5, 5);
  x.fillStyle = '#5e331c'; x.fillRect(254, 397, 140, 5); x.fillStyle = 'rgba(255,206,140,.3)'; x.fillRect(254, 397, 140, 1); // key bed
  x.fillStyle = '#2a140a'; x.fillRect(262, 402, 7, 44); x.fillRect(379, 402, 7, 44); // legs
  x.fillStyle = 'rgba(10,5,3,.35)'; x.fillRect(269, 402, 110, 44);
  x.fillStyle = '#b8873a'; for (const px of [317, 326]) x.fillRect(px, 438, 5, 4); // pedals
  // stool: a round wine seat on a turned post
  x.fillStyle = 'rgba(4,3,2,.45)'; x.beginPath(); x.ellipse(322, 463, 20, 4, 0, 0, 7); x.fill();
  x.strokeStyle = '#1a110b'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(322, 434); x.lineTo(322, 452); x.moveTo(322, 450); x.lineTo(309, 462); x.moveTo(322, 450); x.lineTo(335, 462); x.stroke();
  x.fillStyle = '#4a1c22'; x.beginPath(); x.ellipse(322, 432, 19, 6, 0, 0, 7); x.fill(); x.fillStyle = '#6a2a30'; x.beginPath(); x.ellipse(322, 430, 18, 4.6, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,210,160,.28)'; x.beginPath(); x.ellipse(318, 429, 10, 1.8, 0, Math.PI, 7); x.fill();
};
// a snare drum and one ride cymbal, with a pair of wire brushes laid across the skin
const drums = () => {
  x.fillStyle = 'rgba(4,3,2,.45)'; x.beginPath(); x.ellipse(424, 452, 28, 5, 0, 0, 7); x.fill();
  x.strokeStyle = '#6e6a64'; x.lineWidth = 1.8; x.lineCap = 'round';
  x.beginPath(); x.moveTo(440, 366); x.lineTo(440, 438); x.moveTo(440, 436); x.lineTo(432, 451); x.moveTo(440, 436); x.lineTo(449, 451); x.stroke();
  x.beginPath(); x.moveTo(413, 414); x.lineTo(413, 438); x.moveTo(413, 436); x.lineTo(402, 451); x.moveTo(413, 436); x.lineTo(424, 451); x.stroke();
  x.save(); x.translate(440, 364); x.rotate(.1); x.fillStyle = '#b8873a'; x.beginPath(); x.ellipse(0, 0, 21, 4.4, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,226,160,.6)'; x.beginPath(); x.ellipse(-5, -1, 12, 1.6, 0, 0, 7); x.fill(); x.fillStyle = '#d9aa5a'; x.beginPath(); x.ellipse(0, -2, 5, 2.4, 0, 0, 7); x.fill(); x.restore();
  x.fillStyle = '#6a2a30'; x.fillRect(393, 394, 40, 20); x.beginPath(); x.ellipse(413, 414, 20, 5, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(230,214,180,.75)'; for (const lx of [397, 408, 418, 429]) x.fillRect(lx, 395, 1.6, 21);
  x.fillStyle = '#c9b48a'; x.beginPath(); x.ellipse(413, 394, 21, 6, 0, 0, 7); x.fill(); x.fillStyle = '#f1e6cc'; x.beginPath(); x.ellipse(413, 393.4, 19, 5, 0, 0, 7); x.fill();
  P.stroke([[401, 395], [424, 390]], '#4a4640', 1.6, 1); P.stroke([[404, 391], [428, 396]], '#4a4640', 1.6, 1);
};

// --- shelf above the counter: records standing, coffee tins, a little radio
P.stroke([[640, 214], [950, 214]], '#0a0705', 6, 6); P.stroke([[640, 210], [950, 210]], 'rgba(230,170,100,.3)', 1, 1);
const SLEEVES = ['#c8402e', '#e0b040', '#2c4fc2', '#f1e8d4', '#1d1a22', '#7a3a5a', '#d97a3a', '#3a6a6a'];
for (let i = 0; i < 11; i++) { const sx = 652 + i * 6.5; x.fillStyle = SLEEVES[i % SLEEVES.length]; x.globalAlpha = .85; x.fillRect(sx, 172 + (i % 3), 5.5, 38 - (i % 3)); }
x.globalAlpha = 1; x.save(); x.translate(735, 210); x.rotate(-.22); x.fillStyle = '#e0b040'; x.fillRect(0, -38, 38, 38); x.fillStyle = '#1d1a22'; x.beginPath(); x.arc(19, -19, 11, 0, 7); x.fill(); x.restore();
const tin = (tx, w, h, col) => { P.wash(rect(tx, 210 - h, tx + w, 210, .1), col, { layers: 8, alpha: .4, spread: .08 }); x.fillStyle = 'rgba(255,220,170,.16)'; x.fillRect(tx + 2, 212 - h, 2, h - 4); };
tin(800, 24, 34, '#8a2f1f'); tin(828, 20, 28, '#b77a2a'); tin(852, 26, 40, '#3a3a40');
x.fillStyle = '#5a3a24'; x.fillRect(890, 186, 50, 24); x.fillStyle = '#d9c9a8'; x.fillRect(896, 191, 24, 13); x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(930, 198, 5, 0, 7); x.fill();
// the room's name, a warm tube sign switched low: hand-lettered, amber
x.save(); x.font = 'italic 600 34px "Literata", Georgia, serif'; x.textAlign = 'center';
x.globalAlpha = .95; x.lineWidth = 2.2; x.strokeStyle = '#f3c27a'; x.strokeText('Night Owl', 795, 124); x.restore();
P.stroke(curve([[730, 138], [795, 144], [860, 137]]), 'rgba(196,72,52,.7)', 2, .6);

// --- pendant lamps over the counter are drawn live (they swing and dim): see src/lib/hangout-room.ts

// --- record player on a low cabinet (left of the counter), with a brass horn
P.wash(rect(456, 368, 566, 444, .1), '#2a1c14', { layers: 12, alpha: .4, spread: .1 });
P.stroke([[456, 368], [566, 368]], 'rgba(230,170,100,.35)', 1.2, 1.2); P.stroke([[511, 372], [511, 440]], 'rgba(6,4,3,.6)', 1.2, 1.2);
x.fillStyle = '#c9a56a'; x.beginPath(); x.arc(497, 405, 3, 0, 7); x.arc(525, 405, 3, 0, 7); x.fill();
x.fillStyle = '#3a2418'; x.beginPath(); x.moveTo(458, 368); x.lineTo(564, 368); x.lineTo(556, 346); x.lineTo(466, 346); x.fill();
x.fillStyle = 'rgba(250,190,120,.3)'; x.fillRect(466, 346, 90, 1.4);
x.fillStyle = '#9a6a30'; x.beginPath(); x.moveTo(540, 344); x.quadraticCurveTo(548, 300, 586, 262); x.quadraticCurveTo(604, 268, 606, 290); x.quadraticCurveTo(566, 300, 548, 346); x.fill();
x.fillStyle = '#d9aa5a'; x.beginPath(); x.ellipse(596, 276, 12, 22, -.7, 0, 7); x.fill(); x.fillStyle = '#2a170c'; x.beginPath(); x.ellipse(597, 277, 7, 15, -.7, 0, 7); x.fill();

// --- floor: dark planks in perspective
const fl = x.createLinearGradient(0, 430, 0, 700); fl.addColorStop(0, '#1a1410'); fl.addColorStop(1, '#2e2218'); x.fillStyle = fl; x.fillRect(-200, 430, 1400, 270);
for (const [col, a] of [['#3a2a1c', .12], ['#14100c', .12]]) for (let i = 0; i < 5; i++) P.wash(P.blob(P.R() * 1400 - 200, 480 + P.R() * 200, 160, 40), col, { layers: 3, alpha: a, spread: .4 });
for (let i = -18; i <= 18; i++) P.stroke([[500 + i * 46, 432], [500 + i * 92, 700]], 'rgba(6,4,3,.45)', 1, 1.6);
for (const y of [470, 520, 585, 660]) P.stroke([[-200, y], [1200, y]], 'rgba(6,4,3,.2)', .8, .8);
P.stroke([[-200, 432], [1200, 432]], '#0a0705', 4, 4);
// lamplight pooled under the counter, painted as a flat warm wash
x.save(); x.translate(790, 520); x.scale(1, .18); { const g = x.createRadialGradient(0, 0, 20, 0, 0, 260); g.addColorStop(0, 'rgba(160,110,60,.16)'); g.addColorStop(1, 'rgba(160,110,60,0)'); x.fillStyle = g; x.fillRect(-260, -260, 520, 520); } x.restore();
// streetlight through the lower window and the blinds, lying across the floor in stripes
x.save(); x.filter = 'blur(1.6px)'; x.fillStyle = 'rgba(150,172,204,.055)';
x.beginPath(); x.moveTo(120, 446); x.lineTo(380, 446); x.lineTo(560, 690); x.lineTo(170, 690); x.fill();
x.fillStyle = 'rgba(150,172,204,.06)';
for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = t0 + .055; const L = (t) => [120 + 50 * t, 446 + 244 * t], Rr = (t) => [380 + 180 * t, 446 + 244 * t]; x.beginPath(); x.moveTo(...L(t0)); x.lineTo(...Rr(t0)); x.lineTo(...Rr(t1)); x.lineTo(...L(t1)); x.fill(); }
x.restore();

// --- the piano and drums stand on the floor, against the wall
piano(); drums();

// --- the dance floor: a round rug, deep wine with brass rings
x.save(); x.translate(430, 598); x.scale(1, .3);
x.fillStyle = '#4a1c22'; x.beginPath(); x.ellipse(0, 0, 210, 210, 0, 0, 7); x.fill();
x.strokeStyle = 'rgba(20,6,8,.35)'; x.lineWidth = 2; for (let r = 30; r < 210; r += 14) { x.beginPath(); x.ellipse(0, 0, r, r, 0, 0, 7); x.stroke(); }
x.strokeStyle = 'rgba(214,160,80,.75)'; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, 192, 192, 0, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, 176, 176, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(0, 0, 66, 66, 0, 0, 7); x.stroke();
x.restore();

// --- small round café tables with two bentwood chairs each; the table lamps are drawn live
const TABLES = [[170, 560], [430, 600], [740, 585]];
for (const [tx, ty] of TABLES) {
  x.fillStyle = 'rgba(4,3,2,.45)'; x.beginPath(); x.ellipse(tx, ty + 4, 62, 11, 0, 0, 7); x.fill();
  for (const sx of [-58, 58]) { // chairs, seen side-on: a curved back, a round seat, thin legs
    const cx = tx + sx, d = Math.sign(sx);
    x.strokeStyle = '#1a110b'; x.lineWidth = 3; x.lineCap = 'round';
    x.beginPath(); x.moveTo(cx - 12, ty - 8); x.lineTo(cx - 14, ty + 2); x.moveTo(cx + 12, ty - 8); x.lineTo(cx + 14, ty + 2); x.stroke();
    x.beginPath(); x.moveTo(cx + d * 14, ty - 12); x.quadraticCurveTo(cx + d * 20, ty - 40, cx + d * 12, ty - 52); x.stroke();
    x.fillStyle = '#5a2a20'; x.beginPath(); x.ellipse(cx, ty - 10, 16, 5, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(240,190,120,.3)'; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, ty - 11, 12, 3, 0, Math.PI, 7); x.stroke();
  }
  x.fillStyle = '#120c08'; x.fillRect(tx - 3, ty - 28, 6, 28); x.beginPath(); x.ellipse(tx, ty, 16, 4, 0, 0, 7); x.fill();
  x.fillStyle = '#2a1e18'; x.beginPath(); x.ellipse(tx, ty - 30, 42, 9, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(240,190,120,.28)'; x.beginPath(); x.ellipse(tx, ty - 31, 38, 6, 0, Math.PI, 7); x.fill();
}
for (const sx of [655, 725, 795, 865]) { x.fillStyle = 'rgba(4,3,2,.4)'; x.beginPath(); x.ellipse(sx, 504, 18, 4, 0, 0, 7); x.fill(); }

// --- smoke-blue haze hanging in the upper room
for (let i = 0; i < 6; i++) soft(P.R() * 1400 - 200, 120 + P.R() * 160, 220, 26, '#6a7c92', .035, 4);
// --- paper grain over everything
for (let i = 0; i < 4000; i++) { x.fillStyle = P.R() < .5 ? 'rgba(220,230,255,.025)' : 'rgba(0,0,0,.05)'; x.fillRect(P.R() * 1400 - 200, P.R() * 700, 1 + P.R() * 2, 1); }
