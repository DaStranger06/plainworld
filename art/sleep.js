// Hideout, Sleep: a small bedroom at night. An arched window lets moonlight fall across the bed; a
// bedside lamp makes a warm corner; a wardrobe stands in the dark; slippers wait on a round mat.
// Flat gouache shapes with no outlines. The moon, the rain, the cat, the music box and the sheep are
// live on top. Always night: this room is for falling asleep. Units 960 x 540 (canvas 2x). Original art.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 7177);
const soft = (cx, cy, rx, ry, col, a, layers = 4) => P.wash(P.blob(cx, cy, rx, ry, 14), col, { layers, alpha: a, spread: .5 });
const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const rr = (x0, y0, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fill(); };
const blurred = (b, fn) => { x.save(); x.filter = `blur(${b}px)`; fn(); x.restore(); };
const lightShape = (pts, col, b) => blurred(b, () => poly(pts, col));
const texture = (pts, cols, n, a) => { x.save(); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip(); const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; for (let i = 0; i < n; i++) soft(x0 + P.R() * (x1 - x0), y0 + P.R() * (y1 - y0), 30 + P.R() * 60, 16 + P.R() * 30, cols[i % cols.length], a); x.restore(); };

// --- walls and floor: dusky plum plaster, a painted dado below, wide dark boards
x.fillStyle = lin(0, 0, 0, 452, [[0, '#1c1624'], [.7, '#2c2234'], [1, '#33263a']]); x.fillRect(0, 0, 960, 452);
texture([[0, 0], [960, 0], [960, 452], [0, 452]], ['#3a2c44', '#221a2c', '#40304a'], 16, .06);
x.fillStyle = '#241a28'; x.fillRect(0, 300, 960, 152); x.fillStyle = '#3a2c3e'; x.fillRect(0, 296, 960, 6);
x.fillStyle = lin(0, 452, 0, 540, [[0, '#2a1c1a'], [1, '#3e2a22']]); x.fillRect(0, 452, 960, 88);
for (const yy of [470, 494, 522]) P.stroke([[0, yy], [960, yy]], 'rgba(0,0,0,.35)', .8, .8);
x.fillStyle = '#160f16'; x.fillRect(0, 446, 960, 8);

// --- arched window: night sky and soft hills (the moon and the rain are live)
const arch = () => { x.beginPath(); x.moveTo(560, 250); x.lineTo(560, 130); x.arc(650, 130, 90, Math.PI, 0); x.lineTo(740, 250); x.closePath(); };
x.save(); arch(); x.clip();
x.fillStyle = lin(0, 40, 0, 250, [[0, '#0c0e22'], [.7, '#1e1c3a'], [1, '#34284a']]); x.fillRect(560, 40, 180, 210);
for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(240,230,210,${.3 + P.R() * .5})`; x.fillRect(566 + P.R() * 168, 50 + P.R() * 130, 1.2, 1.2); }
poly([[560, 250], [560, 214], [600, 204], [650, 214], [700, 200], [740, 210], [740, 250]], '#151228');
poly([[560, 250], [560, 230], [620, 226], [680, 234], [740, 226], [740, 250]], '#0e0c1c');
x.restore();
x.save(); arch(); x.lineWidth = 10; x.strokeStyle = '#3e3046'; x.stroke(); x.restore();
x.fillStyle = '#3e3046'; x.fillRect(647, 40, 6, 210); x.fillRect(560, 158, 180, 5);
poly([[544, 250], [756, 250], [762, 262], [538, 262]], '#4a3a4e'); x.fillStyle = '#1a121c'; x.fillRect(538, 262, 224, 4);
// sheer curtains pulled to each side
for (const [x0, dir] of [[536, 1], [764, -1]]) { poly([[x0, 36], [x0 + dir * 26, 36], [x0 + dir * 18, 180], [x0 + dir * 30, 440], [x0, 444]], 'rgba(200,180,210,.16)'); for (let k = 0; k < 3; k++) P.stroke([[x0 + dir * (6 + k * 7), 40], [x0 + dir * (4 + k * 8), 440]], 'rgba(220,200,230,.08)', 2, 2); }
x.fillStyle = '#120c14'; x.fillRect(520, 30, 260, 5);

// --- moonlight: a pale shape falling from the window across the floor and the bed
lightShape([[566, 262], [736, 262], [600, 420], [330, 420]], 'rgba(200,190,240,.10)', 16);

// --- wardrobe on the right, half in the dark
rr(800, 120, 150, 330, 3, '#2a1c22'); x.fillStyle = '#20151a'; x.fillRect(874, 130, 2, 310);
rr(808, 130, 62, 300, 2, '#33232a'); rr(880, 130, 62, 300, 2, '#33232a');
x.fillStyle = '#7a6448'; x.fillRect(864, 280, 3, 14); x.fillRect(884, 280, 3, 14);
x.fillStyle = lin(800, 0, 950, 0, [[0, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,.45)']]); x.fillRect(800, 120, 150, 330);
// a framed print of a crescent over water above the bed
rr(190, 150, 110, 76, 2, '#1a1218'); rr(197, 157, 96, 62, 1, '#2a2440'); x.fillStyle = '#d8cfb8'; x.beginPath(); x.arc(262, 180, 10, 0, 7); x.fill(); x.fillStyle = '#2a2440'; x.beginPath(); x.arc(267, 176, 9, 0, 7); x.fill();
x.fillStyle = '#1a1630'; x.fillRect(197, 202, 96, 17);

// --- the bed: tall upholstered headboard, cream sheets, a madder quilt, two pillows
rr(110, 236, 260, 150, 18, '#4a2c38'); for (let k = 0; k < 6; k++) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(128 + k * 42, 246, 3, 132); }
x.fillStyle = '#3a2028'; x.fillRect(96, 372, 534, 78);
x.fillStyle = '#d6cbbc'; x.beginPath(); x.moveTo(104, 368); x.lineTo(620, 368); x.quadraticCurveTo(630, 368, 630, 380); x.lineTo(630, 392); x.lineTo(98, 392); x.lineTo(98, 378); x.quadraticCurveTo(98, 368, 104, 368); x.fill();
// pillows
x.fillStyle = '#e6ddd0'; x.beginPath(); x.ellipse(214, 334, 76, 22, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(80,60,80,.18)'; x.beginPath(); x.ellipse(220, 346, 66, 8, 0, 0, 7); x.fill();
x.fillStyle = '#cfc4b8'; x.beginPath(); x.ellipse(300, 340, 52, 16, 0, 0, 7); x.fill();
// quilt folded back from the pillows, falling over the side
poly([[248, 344], [624, 344], [640, 400], [234, 400]], '#7a3446');
x.save(); x.beginPath(); x.moveTo(248, 344); x.lineTo(624, 344); x.lineTo(640, 400); x.lineTo(234, 400); x.closePath(); x.clip();
for (let k = 0; k < 9; k++) P.stroke([[264 + k * 44, 344], [254 + k * 46, 400]], 'rgba(40,10,20,.25)', 1.2, 1.2);
for (let k = -6; k < 16; k++) { P.stroke([[240 + k * 36, 344], [240 + k * 36 + 56, 400]], 'rgba(230,190,170,.12)', .9, .9); P.stroke([[240 + k * 36 + 56, 344], [240 + k * 36, 400]], 'rgba(230,190,170,.12)', .9, .9); }
x.restore();
poly([[248, 340], [624, 340], [626, 348], [246, 348]], '#e2d7c8');
poly([[234, 400], [640, 400], [636, 446], [238, 446]], '#6a2c3c');
for (let k = 0; k < 9; k++) P.stroke([[256 + k * 44, 402], [252 + k * 44, 444]], 'rgba(30,8,16,.22)', 1, 1);
x.fillStyle = '#26141a'; x.fillRect(104, 446, 10, 18); x.fillRect(616, 446, 10, 18);
blurred(4, () => { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(100, 458, 532, 8); });

// --- nightstand with a bedside lamp (the music box is live)
rr(660, 360, 120, 90, 3, '#3a2620'); x.fillStyle = '#2a1a16'; x.fillRect(660, 396, 120, 2); x.fillStyle = '#9a7a52'; x.fillRect(714, 378, 14, 3); x.fillRect(714, 420, 14, 3);
x.fillStyle = '#26160f'; x.fillRect(664, 450, 8, 14); x.fillRect(768, 450, 8, 14);
// lamp: a ceramic base and a pleated linen shade, lit warm
x.fillStyle = '#6a4a5a'; x.beginPath(); x.ellipse(680, 344, 12, 16, 0, 0, 7); x.fill(); x.fillStyle = '#4a3040'; x.fillRect(674, 356, 12, 5);
P.stroke([[680, 328], [680, 300]], '#8a7a6a', 2, 2);
poly([[658, 300], [702, 300], [694, 266], [666, 266]], '#e8c890');
for (let k = 0; k < 7; k++) P.stroke([[660 + k * 7, 299], [667 + k * 4.5, 267]], 'rgba(160,100,50,.25)', 1, 1);
x.fillStyle = 'rgba(255,236,190,.9)'; x.fillRect(660, 299, 40, 3);
lightShape([[600, 300], [760, 300], [800, 452], [560, 452]], 'rgba(240,180,110,.10)', 22);
lightShape([[640, 230], [720, 230], [720, 300], [640, 300]], 'rgba(240,190,120,.08)', 24);
lightShape([[656, 358], [784, 358], [784, 364], [656, 364]], 'rgba(255,210,150,.25)', 4);

// --- a round rag mat by the bed with a pair of slippers
x.fillStyle = '#4a3a4a'; x.beginPath(); x.ellipse(440, 500, 150, 22, 0, 0, 7); x.fill();
x.fillStyle = '#5e4a58'; x.beginPath(); x.ellipse(440, 500, 120, 16, 0, 0, 7); x.fill();
x.fillStyle = '#4a3a4a'; x.beginPath(); x.ellipse(440, 500, 80, 10, 0, 0, 7); x.fill();
for (const sx of [520, 548]) { x.fillStyle = '#b89a8a'; x.beginPath(); x.ellipse(sx, 492, 12, 5, -.15, 0, 7); x.fill(); x.fillStyle = '#8a6a64'; x.beginPath(); x.ellipse(sx - 4, 491, 5, 3, -.15, 0, 7); x.fill(); }

// --- the room falls into shadow away from the lamp and the moon
x.fillStyle = lin(0, 0, 960, 0, [[0, 'rgba(6,4,12,.45)'], [.35, 'rgba(6,4,12,.1)'], [.7, 'rgba(6,4,12,0)'], [1, 'rgba(6,4,12,.35)']]); x.fillRect(0, 0, 960, 540);
x.fillStyle = lin(0, 0, 0, 120, [[0, 'rgba(6,4,12,.4)'], [1, 'rgba(6,4,12,0)']]); x.fillRect(0, 0, 960, 120);
