// Night Owl: a small painted tea room at night. Room units are 1000 x 700 (the canvas is scaled 2x).
// The canvas is 1400 x 700 units (x from -200 to 1200). Painted once into public/art/owl-room-*.webp; what moves (fireflies, candles, steam, people, cat) is drawn live.
// The counter front is a separate layer (owl-front) so the barista stands behind it.
// Geometry must match src/lib/hangout-art.ts.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 707);
// The art runs 200 units past the room on both sides, so wide screens never see an edge.
x.translate(200, 0);
const ink = '#140c08';
const rect = (x0, y0, x1, y1) => [[x0, y0, .15], [x1, y0, .15], [x1, y1, .15], [x0, y1, .15]];

// --- wall: layered red-lacquer and umber washes, never flat
const wall = x.createLinearGradient(0, 0, 0, 340); wall.addColorStop(0, '#24130d'); wall.addColorStop(.5, '#3b2015'); wall.addColorStop(1, '#2e1910'); x.fillStyle = wall; x.fillRect(-200, 0, 1400, 700);
for (const [col, a] of [['#4a2519', .09], ['#5e2e1d', .07], ['#1e100a', .09]]) for (let i = 0; i < 5; i++) P.wash(P.blob(P.R() * 1400 - 200, 60 + P.R() * 240, 120 + P.R() * 120, 60 + P.R() * 50), col, { layers: 4, alpha: a, spread: .45 });
// warm light from the stove on the counter and moonlight from the window, painted into the wall
for (const [lx, ly, r] of [[700, 360, 300], [260, 240, 240]]) { const gr = x.createRadialGradient(lx, ly, 10, lx, ly, r); gr.addColorStop(0, 'rgba(240,140,80,.3)'); gr.addColorStop(.5, 'rgba(200,90,50,.12)'); gr.addColorStop(1, 'rgba(200,90,50,0)'); x.fillStyle = gr; x.fillRect(lx - r, ly - r, r * 2, r * 2); }
// ceiling beams
x.fillStyle = '#120a07'; x.fillRect(-200, 0, 1400, 26);
for (const bx of [-160, 90, 340, 600, 860, 1110]) { P.wash(rect(bx - 16, 0, bx + 16, 34), '#0e0805', { layers: 10, alpha: .25, spread: .2 }); }
// wainscot: dark wood panels along the lower wall
x.fillStyle = '#1f110b'; x.fillRect(-200, 330, 1400, 102);
for (let X = -186; X <= 1200; X += 62) P.stroke([[X + P.g() * 1.5, 334], [X + P.g() * 1.5, 430]], 'rgba(10,6,4,.6)', 1.4, 1);
P.stroke([[-200, 331], [1200, 330]], '#0f0806', 3, 3);
P.stroke([[-200, 338], [1200, 338]], 'rgba(220,150,90,.25)', 1, 1);

// --- the round moon window
const W0 = { x: 250, y: 205, r: 128 };
x.save(); x.beginPath(); x.arc(W0.x, W0.y, W0.r, 0, 7); x.clip();
const sky = x.createLinearGradient(0, W0.y - W0.r, 0, W0.y + W0.r); sky.addColorStop(0, '#1c1222'); sky.addColorStop(.6, '#3a2230'); sky.addColorStop(1, '#5a3232'); x.fillStyle = sky; x.fillRect(W0.x - W0.r, W0.y - W0.r, W0.r * 2, W0.r * 2);
for (let i = 0; i < 5; i++) P.wash(P.blob(W0.x + P.g() * 60, W0.y + P.g() * 50, 90, 40), '#6a3a3a', { layers: 12, alpha: .04, spread: .6 });
// moon with a soft halo
const mg = x.createRadialGradient(300, 150, 10, 300, 150, 110); mg.addColorStop(0, 'rgba(255,226,170,.45)'); mg.addColorStop(1, 'rgba(255,226,170,0)'); x.fillStyle = mg; x.fillRect(180, 40, 240, 240);
x.fillStyle = '#f6e2b8'; x.beginPath(); x.arc(300, 150, 34, 0, 7); x.fill();
P.wash(P.blob(292, 146, 14, 10), '#d9b987', { layers: 8, alpha: .12, spread: .4 }); P.wash(P.blob(312, 160, 9, 7), '#d9b987', { layers: 8, alpha: .1, spread: .4 });
// rooftops and a date palm across the lane, ink
x.fillStyle = '#120b0c';
x.beginPath(); x.moveTo(110, 300); x.lineTo(130, 262); x.lineTo(175, 262); x.lineTo(190, 280); x.lineTo(235, 280); x.lineTo(235, 248); x.lineTo(262, 236); x.lineTo(290, 248); x.lineTo(290, 286); x.lineTo(340, 286); x.lineTo(352, 270); x.lineTo(390, 270); x.lineTo(390, 340); x.lineTo(110, 340); x.fill();
P.stroke(curve([[352, 272], [348, 220], [356, 176]]), '#120b0c', 5, 3);
for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .38; P.stroke(curve([[356, 176], [356 + Math.cos(a) * 26, 176 + Math.sin(a) * 18 - 4], [356 + Math.cos(a) * 46, 176 + Math.sin(a) * 30 + 14]]), '#120b0c', 2.6, .6); }
for (const [wx, wy] of [[150, 280], [205, 292], [250, 262], [268, 300], [320, 300], [372, 290]]) { x.fillStyle = 'rgba(255,190,110,.85)'; x.fillRect(wx, wy, 6, 8); const lg = x.createRadialGradient(wx + 3, wy + 4, 0, wx + 3, wy + 4, 14); lg.addColorStop(0, 'rgba(255,180,100,.35)'); lg.addColorStop(1, 'rgba(255,180,100,0)'); x.fillStyle = lg; x.fillRect(wx - 12, wy - 12, 30, 32); }
x.restore();
// frame: thick dark wood ring and a light lattice
x.strokeStyle = '#120a07'; x.lineWidth = 16; x.beginPath(); x.arc(W0.x, W0.y, W0.r + 6, 0, 7); x.stroke();
x.strokeStyle = 'rgba(214,150,90,.35)'; x.lineWidth = 1.5; x.beginPath(); x.arc(W0.x, W0.y, W0.r + 14, Math.PI * 1.05, Math.PI * 1.6); x.stroke();
x.save(); x.beginPath(); x.arc(W0.x, W0.y, W0.r, 0, 7); x.clip(); x.strokeStyle = 'rgba(18,10,7,.9)'; x.lineWidth = 3.2;
for (const dx of [-64, 0, 64]) { x.beginPath(); x.moveTo(W0.x + dx, W0.y - W0.r); x.lineTo(W0.x + dx, W0.y + W0.r); x.stroke(); }
x.beginPath(); x.moveTo(W0.x - W0.r, W0.y + 40); x.lineTo(W0.x + W0.r, W0.y + 40); x.stroke(); x.restore();
// sill
x.fillStyle = '#3d2418'; x.fillRect(108, 336, 284, 13); P.stroke([[104, 336], [396, 336]], 'rgba(230,170,100,.4)', 1.2, 1.2);

// --- shelf above the counter: tea tins, jars, a teapot, cups (no bottles)
P.stroke([[640, 214], [950, 214]], '#120a07', 6, 6); P.stroke([[640, 210], [950, 210]], 'rgba(230,170,100,.35)', 1, 1);
const tin = (tx, w, h, col) => { P.wash(rect(tx, 210 - h, tx + w, 210), col, { layers: 10, alpha: .35, spread: .1 }); x.fillStyle = 'rgba(255,220,170,.18)'; x.fillRect(tx + 2, 212 - h, 2, h - 4); };
tin(652, 26, 40, '#8a2f1f'); tin(684, 22, 32, '#b77a2a'); tin(712, 30, 46, '#5a2a1e');
x.fillStyle = '#d9c9a8'; x.beginPath(); x.ellipse(770, 192, 22, 17, 0, 0, 7); x.fill(); x.fillRect(758, 172, 24, 6); x.strokeStyle = '#d9c9a8'; x.lineWidth = 4; x.beginPath(); x.moveTo(790, 190); x.quadraticCurveTo(806, 184, 808, 172); x.stroke(); x.beginPath(); x.arc(752, 190, 9, Math.PI * .5, Math.PI * 1.5); x.stroke();
P.wash(P.blob(778, 196, 12, 9), '#8a6a48', { layers: 8, alpha: .2, spread: .3 });
for (let i = 0; i < 4; i++) { const cx = 832 + i * 26; x.fillStyle = i % 2 ? '#c9b48e' : '#e6d6b6'; x.beginPath(); x.moveTo(cx - 9, 196); x.lineTo(cx + 9, 196); x.lineTo(cx + 7, 210); x.lineTo(cx - 7, 210); x.fill(); }
P.wash(rect(928, 170, 946, 210), '#7a3a22', { layers: 8, alpha: .35, spread: .1 });
// a little ink sign above the shelf, hand lettered: the room's name
x.save(); x.fillStyle = '#e9d6b4'; x.font = 'italic 600 30px "Literata", Georgia, serif'; x.textAlign = 'center'; x.globalAlpha = .82; x.fillText('Night Owl', 795, 120); x.restore();
P.stroke(curve([[730, 132], [795, 138], [860, 131]]), 'rgba(181,67,44,.8)', 2.2, .6);

// --- record player on a low cabinet (left of the counter)
P.wash(rect(456, 368, 566, 444), '#3a2217', { layers: 14, alpha: .35, spread: .12 });
P.stroke([[456, 368], [566, 368]], 'rgba(230,170,100,.4)', 1.2, 1.2); P.stroke([[511, 372], [511, 440]], 'rgba(10,6,4,.6)', 1.2, 1.2);
x.fillStyle = '#c9a56a'; x.beginPath(); x.arc(497, 405, 3, 0, 7); x.arc(525, 405, 3, 0, 7); x.fill();
x.fillStyle = '#5a301e'; x.beginPath(); x.moveTo(458, 368); x.lineTo(564, 368); x.lineTo(556, 346); x.lineTo(466, 346); x.fill();
x.fillStyle = 'rgba(250,190,120,.35)'; x.fillRect(466, 346, 90, 1.4);
// a gramophone horn: the room's music comes from here
x.fillStyle = '#b07a3a'; x.beginPath(); x.moveTo(540, 344); x.quadraticCurveTo(548, 300, 586, 262); x.quadraticCurveTo(604, 268, 606, 290); x.quadraticCurveTo(566, 300, 548, 346); x.fill();
x.fillStyle = '#e0b46a'; x.beginPath(); x.ellipse(596, 276, 12, 22, -.7, 0, 7); x.fill(); x.fillStyle = '#3a2010'; x.beginPath(); x.ellipse(597, 277, 7, 15, -.7, 0, 7); x.fill();

// --- floor: warm planks in perspective, painted
const fl = x.createLinearGradient(0, 430, 0, 700); fl.addColorStop(0, '#2a140d'); fl.addColorStop(1, '#4e2618'); x.fillStyle = fl; x.fillRect(-200, 430, 1400, 270);
// (dark low-alpha washes drift to olive in 8-bit, so the floor uses few, stronger layers)
for (const [col, a] of [['#5e2a1a', .1], ['#24100a', .1]]) for (let i = 0; i < 5; i++) P.wash(P.blob(P.R() * 1400 - 200, 480 + P.R() * 200, 160, 40), col, { layers: 3, alpha: a, spread: .4 });
for (let i = -18; i <= 18; i++) P.stroke([[500 + i * 46, 432], [500 + i * 92, 700]], 'rgba(14,8,5,.45)', 1, 1.6);
for (const y of [470, 520, 585, 660]) P.stroke([[-200, y], [1200, y]], 'rgba(14,8,5,.2)', .8, .8);
P.stroke([[-200, 432], [1200, 432]], '#0f0806', 4, 4);
// candle and stove light on the floor
for (const [lx, ly, r] of [[430, 600, 260], [760, 600, 220], [170, 560, 160]]) { const gr = x.createRadialGradient(lx, ly, 10, lx, ly, r); gr.addColorStop(0, 'rgba(235,120,64,.2)'); gr.addColorStop(1, 'rgba(235,120,64,0)'); x.fillStyle = gr; x.save(); x.translate(lx, ly); x.scale(1, .45); x.translate(-lx, -ly); x.fillRect(lx - r, ly - r, r * 2, r * 2); x.restore(); }
// moonlight from the round window, falling on the floor as a soft ellipse
x.save(); x.translate(300, 520); x.scale(1, .32); const ml = x.createRadialGradient(0, 0, 10, 0, 0, 160); ml.addColorStop(0, 'rgba(255,214,190,.14)'); ml.addColorStop(1, 'rgba(255,214,190,0)'); x.fillStyle = ml; x.fillRect(-160, -160, 320, 320); x.restore();

// --- a woven mat (shital pati) under the middle table
x.save(); x.translate(430, 598); x.scale(1, .3);
x.fillStyle = '#9a5a34'; x.beginPath(); x.ellipse(0, 0, 210, 210, 0, 0, 7); x.fill();
x.strokeStyle = 'rgba(60,30,14,.35)'; x.lineWidth = 2; for (let r = 30; r < 210; r += 14) { x.beginPath(); x.ellipse(0, 0, r, r, 0, 0, 7); x.stroke(); }
x.strokeStyle = 'rgba(160,48,30,.7)'; x.lineWidth = 8; x.beginPath(); x.ellipse(0, 0, 190, 190, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(0, 0, 70, 70, 0, 0, 7); x.stroke();
x.restore();


// --- low tables with cushions either side; candles are drawn live
const TABLES = [[170, 560], [430, 600], [740, 585]];
for (const [tx, ty] of TABLES) {
  x.fillStyle = 'rgba(10,5,3,.4)'; x.beginPath(); x.ellipse(tx, ty + 4, 58, 10, 0, 0, 7); x.fill();
  for (const sx of [-58, 58]) { // cushions
    x.fillStyle = '#7a2a1c'; x.beginPath(); x.ellipse(tx + sx, ty - 2, 24, 9, 0, 0, 7); x.fill();
    x.fillStyle = '#9a3b26'; x.beginPath(); x.ellipse(tx + sx, ty - 5, 22, 7, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(240,190,120,.35)'; x.lineWidth = 1; x.beginPath(); x.ellipse(tx + sx, ty - 5, 14, 4, 0, 0, 7); x.stroke();
  }
  x.fillStyle = '#1e110b'; x.fillRect(tx - 32, ty - 22, 5, 22); x.fillRect(tx + 27, ty - 22, 5, 22);
  x.fillStyle = '#4a2a1a'; x.beginPath(); x.moveTo(tx - 42, ty - 30); x.lineTo(tx + 42, ty - 30); x.lineTo(tx + 38, ty - 20); x.lineTo(tx - 38, ty - 20); x.fill();
  x.fillStyle = 'rgba(240,170,100,.35)'; x.fillRect(tx - 40, ty - 31, 80, 1.6);
}
// counter stools: low cane stools (morha), drawn in front of the counter layer by the game? No: they sit on the floor.
for (const sx of [655, 725, 795, 865]) { x.fillStyle = 'rgba(10,5,3,.35)'; x.beginPath(); x.ellipse(sx, 504, 18, 4, 0, 0, 7); x.fill(); }

// --- paper grain over everything
for (let i = 0; i < 3500; i++) { x.fillStyle = P.R() < .5 ? 'rgba(255,230,200,.03)' : 'rgba(0,0,0,.05)'; x.fillRect(P.R() * 1400 - 200, P.R() * 700, 1 + P.R() * 2, 1); }
