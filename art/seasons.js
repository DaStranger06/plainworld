// Six seasons of Bengal, painted for the home page (day). Each scene keeps the left half quiet for the headline.
// Grishsho (summer), Borsha (monsoon), Shorot (autumn), Hemonto (late autumn), Sheet (winter), Boshonto (spring).
// Uses painter(), curve(), drawFig() from paint.js and figures.js. Coordinates are 1440 x 720.
const ridge = (y0, amp, f, ph, yb) => { const p = []; for (let X = 0; X <= 1440; X += 40) p.push([X, y0 + Math.sin(X * f + ph) * amp + Math.sin(X * f * 2.7 + ph * 2) * amp * 0.4]); p.push([1440, yb], [0, yb]); return p; };
const band = (P, y0, amp, ph, yb, col, a = 0.05, layers = 30) => P.wash(ridge(y0, amp, 0.004, ph, yb), col, { layers, alpha: a, seg: 40, spread: 0.5 });
const sun = (x, cx, cy, r, col, a = 0.9) => { const g = x.createRadialGradient(cx, cy, r * 0.2, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.globalAlpha = 1; };
const ink = '#2a1f18';
const trunk = (P, base, top, w0, w1) => P.stroke(curve([base, [(base[0] + top[0]) / 2 + 12, (base[1] + top[1]) / 2], top]), ink, w0, w1);
const blooms = (P, x, cx, cy, rx, ry, n, cols, r0 = 5, r1 = 10) => { for (let i = 0; i < n; i++) { const a = P.R() * 7, d = Math.sqrt(P.R()); const fx = cx + Math.cos(a) * rx * d, fy = cy + Math.sin(a) * ry * d; x.fillStyle = cols[Math.floor(P.R() * cols.length)]; x.globalAlpha = 0.85; const r = r0 + P.R() * (r1 - r0); for (let k = 0; k < 5; k++) { const b = k / 5 * 7 + P.R(); x.beginPath(); x.ellipse(fx + Math.cos(b) * r * 0.5, fy + Math.sin(b) * r * 0.5, r * 0.5, r * 0.38, b, 0, 7); x.fill(); } } x.globalAlpha = 1; };

const SCENES = {
  // Late autumn: the paddy is gold and the harvest is in. Mist, dew and a low sun.
  hemonto(x, P) {
    sun(x, 1180, 250, 120, 'rgba(240,170,90,0.55)');
    band(P, 430, 18, 1, 520, '#e3d3bb', 0.045);
    band(P, 470, 14, 3, 560, '#d9b77e', 0.05);
    band(P, 520, 10, 2, 720, '#d8a94a', 0.055, 34);
    band(P, 590, 8, 5, 720, '#c08a2c', 0.045, 26);
    for (let i = 0; i < 160; i++) { const X = P.R() * 1440, Y = 540 + P.R() * 150, h = 10 + P.R() * 18; P.stroke([[X, Y], [X + 2 + P.g() * 2, Y - h * 0.6], [X + 6 + P.g() * 3, Y - h]], P.R() < 0.3 ? '#8a5a1a' : '#b7832a', 1.3, 0.3); }
    for (let i = 0; i < 6; i++) { const X = 900 + i * 70 + P.g() * 10, Y = 600 + P.g() * 6; P.wash(P.blob(X, Y - 18, 14, 22, 9), '#a8721f', { layers: 10, alpha: 0.12, spread: 0.4 }); P.stroke([[X - 10, Y - 4], [X, Y - 40], [X + 10, Y - 4]], '#6e4a16', 1.6, 0.6); }
    trunk(P, [1330, 640], [1290, 380], 18, 8); P.stroke(curve([[1295, 420], [1230, 360], [1150, 330]]), ink, 6, 1.5); P.stroke(curve([[1300, 400], [1340, 330], [1370, 280]]), ink, 5, 1.2);
    for (const [c, a] of [['#c9822e', 0.04], ['#e0a64a', 0.045], ['#8a4a1e', 0.03], ['#f0c987', 0.04]]) for (let i = 0; i < 5; i++) P.wash(P.blob(1180 + P.R() * 220, 280 + P.R() * 120, 50 + P.R() * 60, 34 + P.R() * 30), c, { layers: 18, alpha: a, spread: 0.6 });
    drawFig(x, 'walker', 840, 612, 0.95, {});
    x.fillStyle = '#a8721f'; x.beginPath(); x.ellipse(841, 548, 26, 9, -0.1, 0, 7); x.fill();
  },
  // Winter: fog, bare trees, date palms with clay pots for khejur rosh, someone wrapped in a shawl.
  sheet(x, P) {
    sun(x, 1120, 230, 70, 'rgba(214,120,90,0.45)');
    for (let i = 0; i < 6; i++) P.wash(P.blob(900 + P.R() * 600, 300 + P.R() * 220, 260, 60), '#d9d2c6', { layers: 18, alpha: 0.05, spread: 0.6 });
    band(P, 470, 10, 2, 560, '#cfc6b8', 0.04);
    band(P, 560, 6, 4, 720, '#bfb3a3', 0.05);
    const palm = (bx, by, h, lean) => { const top = [bx + lean, by - h]; P.stroke(curve([[bx, by], [bx + lean * 0.4, by - h * 0.5], top]), '#3a2c22', 9, 5); for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.38; P.stroke(curve([top, [top[0] + Math.cos(a) * 40, top[1] + Math.sin(a) * 30 - 6], [top[0] + Math.cos(a) * 80, top[1] + Math.sin(a) * 50 + 22]]), '#3a2c22', 3.2, 0.6); } x.fillStyle = '#9a4a2a'; x.beginPath(); x.ellipse(top[0] + 4, top[1] + 30, 10, 12, 0, 0, 7); x.fill(); x.fillStyle = '#6e3018'; x.fillRect(top[0] - 3, top[1] + 16, 14, 4); };
    palm(1240, 600, 300, -18); palm(1340, 610, 250, 14);
    P.stroke(curve([[1040, 612], [1030, 520], [1010, 430], [1000, 380]]), ink, 11, 3); for (const b of [[[1030, 520], [1080, 470], [1120, 430], [1150, 420]], [[1015, 460], [970, 420], [930, 405]], [[1006, 410], [1040, 370], [1060, 330]], [[1080, 470], [1095, 430], [1090, 400]], [[985, 430], [960, 380], [965, 350]]]) P.stroke(curve(b), ink, 3.6, 0.6);
    for (let i = 0; i < 5; i++) P.wash([[0, 500 + i * 30], [1440, 490 + i * 32], [1440, 520 + i * 30], [0, 530 + i * 30]], '#eae4d9', { layers: 8, alpha: 0.08, seg: 60, spread: 0.3 });
    drawFig(x, 'walker', 880, 618, 0.95, { color: '#3a2c22' });
    x.fillStyle = '#9a3b26'; x.beginPath(); x.moveTo(872, 563); x.quadraticCurveTo(884, 557, 896, 565); x.lineTo(893, 574); x.quadraticCurveTo(884, 568, 874, 573); x.fill();
  },
  // Spring: a bare shimul tree in full red flower, a cuckoo on the branch, mustard in the field.
  boshonto(x, P) {
    band(P, 450, 16, 1, 540, '#eadcc6', 0.045);
    band(P, 520, 10, 3, 600, '#e2c35a', 0.05);
    band(P, 575, 8, 2, 720, '#d9a83a', 0.05, 32);
    for (let i = 0; i < 90; i++) { const X = P.R() * 1440, Y = 560 + P.R() * 120; x.fillStyle = P.R() < 0.5 ? '#e9c23a' : '#f2d667'; x.globalAlpha = 0.6; x.beginPath(); x.ellipse(X, Y, 4 + P.R() * 3, 2.4, P.R(), 0, 7); x.fill(); } x.globalAlpha = 1;
    trunk(P, [1210, 650], [1180, 330], 22, 10);
    const br = [curve([[1185, 380], [1100, 300], [990, 270]]), curve([[1190, 360], [1260, 280], [1330, 240]]), curve([[1182, 340], [1170, 250], [1150, 170]]), curve([[1120, 320], [1060, 240], [1030, 190]]), curve([[1250, 300], [1320, 330], [1390, 320]])];
    br.forEach((b, i) => P.stroke(b, ink, i < 3 ? 8 : 5, 1.4));
    for (const b of br) for (let k = 3; k < b.length; k += 2) blooms(P, x, b[k][0], b[k][1] - 4, 16, 10, 2, ['#c2402a', '#d9532f', '#a82d1f'], 6, 11);
    x.fillStyle = ink; const cx = 1036, cy = 268; x.beginPath(); x.ellipse(cx, cy, 13, 7, -0.2, 0, 7); x.fill(); x.beginPath(); x.arc(cx + 12, cy - 6, 5, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx - 10, cy + 2); x.lineTo(cx - 34, cy + 12); x.lineTo(cx - 30, cy + 4); x.fill(); x.fillStyle = '#c2402a'; x.beginPath(); x.arc(cx + 14, cy - 7, 1.4, 0, 7); x.fill();
    for (let i = 0; i < 10; i++) blooms(P, x, 1100 + P.R() * 260, 640 + P.R() * 40, 4, 2, 1, ['#c2402a', '#d9532f'], 5, 8);
    drawFig(x, 'sitter', 940, 640, 0.9, {});
  },
  // Summer: a krishnachura in flame, a white-hot sky, and a kalbaishakhi storm building far off.
  grishsho(x, P) {
    sun(x, 1000, 170, 160, 'rgba(255,236,190,0.9)');
    for (let i = 0; i < 5; i++) P.wash(P.blob(1360 + P.R() * 100, 110 + P.R() * 60, 150, 60), '#6a5a5e', { layers: 14, alpha: 0.035, spread: 0.6 });
    band(P, 470, 14, 2, 560, '#e7cfa6', 0.05);
    band(P, 540, 8, 4, 720, '#d4a86a', 0.05, 32);
    trunk(P, [1140, 640], [1110, 400], 20, 9); P.stroke(curve([[1115, 430], [1040, 380], [960, 370]]), ink, 7, 1.5); P.stroke(curve([[1120, 420], [1200, 370], [1280, 360]]), ink, 7, 1.5);
    for (const [c, a] of [['#7a1f14', 0.035], ['#b8301c', 0.045], ['#d9442a', 0.05], ['#ee6a32', 0.045], ['#f39a4a', 0.035]]) for (let i = 0; i < 8; i++) P.wash(P.blob(940 + P.R() * 360, 270 + P.R() * 130, 60 + P.R() * 70, 30 + P.R() * 35), c, { layers: 20, alpha: a, spread: 0.6 });
    for (let i = 0; i < 26; i++) blooms(P, x, 1000 + P.R() * 300, 620 + P.R() * 50, 3, 2, 1, ['#d9442a', '#ee6a32'], 4, 7);
    x.fillStyle = '#e8a13a'; for (const [mx, my] of [[1010, 420], [1180, 430], [1230, 410]]) { x.beginPath(); x.ellipse(mx, my, 6, 9, 0.3, 0, 7); x.fill(); }
    drawFig(x, 'sitter', 1100, 650, 0.9, {});
  },
  // Monsoon: slanting rain over a wide river, a boat with its boatman, a kadam tree heavy with yellow balls.
  borsha(x, P) {
    for (let i = 0; i < 6; i++) P.wash(P.blob(800 + P.R() * 700, 120 + P.R() * 160, 260, 90), '#7d7a84', { layers: 16, alpha: 0.04, spread: 0.6 });
    band(P, 440, 10, 1, 500, '#b9b3ad', 0.05);
    P.wash([[0, 495], [1440, 492], [1440, 600], [0, 604]], '#aaa59e', { layers: 26, alpha: 0.05, seg: 40, spread: 0.3 });
    for (let i = 0; i < 16; i++) { const y = 505 + i * 6, x0 = P.R() * 1100; P.wash([[x0, y], [x0 + 180 + P.R() * 260, y - 1], [x0 + 180 + P.R() * 260, y + 2], [x0, y + 3]], '#d5d2cf', { layers: 4, alpha: 0.1, seg: 30, spread: 0.3 }); }
    band(P, 600, 8, 3, 720, '#8a7a68', 0.05, 30);
    trunk(P, [1300, 640], [1280, 360], 18, 8); P.stroke(curve([[1285, 400], [1220, 340], [1150, 320]]), ink, 6, 1.4); P.stroke(curve([[1290, 380], [1350, 320], [1400, 300]]), ink, 6, 1.4);
    for (const [c, a] of [['#3a3029', 0.04], ['#5a4c40', 0.045], ['#2a221c', 0.035]]) for (let i = 0; i < 7; i++) P.wash(P.blob(1180 + P.R() * 220, 270 + P.R() * 110, 60 + P.R() * 50, 40 + P.R() * 30), c, { layers: 18, alpha: a, spread: 0.6 });
    for (let i = 0; i < 22; i++) { const kx = 1170 + P.R() * 240, ky = 250 + P.R() * 120; x.fillStyle = '#e6b52a'; x.globalAlpha = 0.95; x.beginPath(); x.arc(kx, ky, 6 + P.R() * 3, 0, 7); x.fill(); x.fillStyle = '#fff1b8'; x.globalAlpha = 0.6; x.beginPath(); x.arc(kx - 2, ky - 2, 2.2, 0, 7); x.fill(); } x.globalAlpha = 1;
    const bx = 860, by = 560; x.fillStyle = ink; x.beginPath(); x.moveTo(bx - 90, by - 8); x.quadraticCurveTo(bx, by + 18, bx + 95, by - 10); x.lineTo(bx + 80, by + 2); x.quadraticCurveTo(bx, by + 22, bx - 78, by + 2); x.fill();
    x.beginPath(); x.moveTo(bx - 30, by - 6); x.quadraticCurveTo(bx, by - 46, bx + 34, by - 6); x.fill();
    drawFig(x, 'walker', bx + 60, by - 6, 0.7, { shadow: false }); P.stroke([[bx + 75, by - 50], [bx + 120, by + 30]], ink, 2, 1.5);
    x.strokeStyle = 'rgba(90,86,96,0.35)'; x.lineWidth = 1.2; for (let i = 0; i < 260; i++) { const rx = P.R() * 1500, ry = P.R() * 700, l = 14 + P.R() * 22; x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - l * 0.35, ry + l); x.stroke(); }
  },
  // Autumn: kash flowers white along the river, cotton clouds in a clear sky, shiuli on the ground.
  shorot(x, P) {
    for (let i = 0; i < 8; i++) P.wash(P.blob(900 + P.R() * 560, 150 + P.R() * 200, 260, 140), '#a9c0d2', { layers: 12, alpha: 0.022, spread: 0.6 });
    for (let i = 0; i < 7; i++) P.wash(P.blob(850 + P.R() * 560, 120 + P.R() * 180, 110 + P.R() * 60, 40 + P.R() * 20), '#fbf8f1', { layers: 22, alpha: 0.12, spread: 0.55 });
    band(P, 470, 10, 2, 530, '#cfc8bc', 0.05);
    P.wash([[0, 525], [1440, 522], [1440, 580], [0, 584]], '#b7c0c6', { layers: 22, alpha: 0.05, seg: 40, spread: 0.3 });
    band(P, 585, 8, 4, 720, '#c9b38e', 0.05, 30);
    for (let i = 0; i < 70; i++) { const X = 600 + P.R() * 840, Y = 600 + P.R() * 100, h = 50 + P.R() * 70, lean = 10 + P.R() * 25; P.stroke(curve([[X, Y], [X + lean * 0.3, Y - h * 0.5], [X + lean, Y - h]]), '#8a7656', 1.4, 0.5); const tip = [X + lean, Y - h]; for (let k = 0; k < 6; k++) P.stroke([[tip[0] - k * 2, tip[1] + k * 4], [tip[0] - 10 - k * 2 + P.g() * 3, tip[1] + 6 + k * 4]], '#fbf6ea', 3.4, 0.6); }
    for (let i = 0; i < 18; i++) { const sx = 880 + P.R() * 500, sy = 680 + P.R() * 25; x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(sx, sy, 3, 0, 7); x.fill(); x.fillStyle = '#e0782a'; x.beginPath(); x.arc(sx, sy, 1.2, 0, 7); x.fill(); }
    drawFig(x, 'walker', 980, 650, 0.95, {});
  },
};
