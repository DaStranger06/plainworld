// Hideout, Lakeside: a still mountain lake seen from the end of a wooden jetty. Layered ridges fade into
// mist, the far shore is a dark band of pines, the water holds their reflection, and an empty chair
// waits on the jetty. Flat gouache shapes, no outlines. The sun or moon, the boat, the reeds, the birds,
// the wind chime and the ripples are drawn live on top. Units 960 x 540 (canvas scaled 2x). Original art.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 5027);
const LIGHT = globalThis.LAKE_LIGHT || 'night'; const DAY = LIGHT === 'day';
const soft = (cx, cy, rx, ry, col, a, layers = 4) => P.wash(P.blob(cx, cy, rx, ry, 14), col, { layers, alpha: a, spread: .5 });
const poly = (pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill(); };
const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const blurred = (b, fn) => { x.save(); x.filter = `blur(${b}px)`; fn(); x.restore(); };
const H = 290; // the waterline
// a ridge line from seeded noise, as a list of points across the width
const ridge = (base, amp, step, seed) => { const pts = []; let y = base; let s = seed; for (let px = -20; px <= 980; px += step) { s = (s * 16807) % 2147483647; y += ((s / 2147483647) - .5) * amp; y += (base - y) * .25; pts.push([px, y]); } const sm = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; sm.push(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4]); } sm.push(pts[pts.length - 1]); return sm; };

// --- sky
x.fillStyle = DAY ? lin(0, 0, 0, H, [[0, '#8fa6b8'], [.6, '#c9c6c0'], [1, '#e6d6c0']]) : lin(0, 0, 0, H, [[0, '#0d0f22'], [.55, '#23203c'], [1, '#4a3048']]);
x.fillRect(0, 0, 960, H);
// soft cloud banks
for (let i = 0; i < 7; i++) soft(80 + P.R() * 800, 50 + P.R() * 120, 120 + P.R() * 120, 14 + P.R() * 14, DAY ? '#f2eee6' : '#3a3450', DAY ? .14 : .12, 5);
if (!DAY) for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(240,230,210,${.25 + P.R() * .5})`; x.fillRect(P.R() * 960, P.R() * 200, 1.2, 1.2); }

// --- mountains: four ridges, each paler and bluer with distance, with mist laid between them
const ridges = [
  [168, 120, 60, 11, DAY ? '#a8aeb8' : '#2e2a48'],
  [204, 90, 48, 23, DAY ? '#8c92a0' : '#262240'],
  [238, 60, 40, 37, DAY ? '#6e7484' : '#1e1a34'],
  [266, 30, 30, 51, DAY ? '#505666' : '#16132a'],
];
const shapes = [];
for (const [base, amp, step, seed, col] of ridges) {
  const pts = ridge(base, amp, step, seed); shapes.push([pts, col]);
  poly([...pts, [980, H + 2], [-20, H + 2]], col);
  blurred(10, () => { x.fillStyle = DAY ? 'rgba(236,230,220,.28)' : 'rgba(80,60,100,.22)'; x.fillRect(0, base + 16, 960, 26); });
}
// the far shore: a band of dark pines along the water
const pines = [];
for (let px = -10; px < 980; px += 7 + P.R() * 9) pines.push([px, 6 + P.R() * 16]);
const shore = DAY ? '#2e3438' : '#0c0a18';
poly([[-20, H - 6], [980, H - 6], [980, H + 2], [-20, H + 2]], shore);
for (const [px, h] of pines) poly([[px - 4, H - 4], [px, H - 6 - h], [px + 4, H - 4]], shore);

// --- water: the sky's colours reversed and darkened, with the mountains and pines mirrored
x.fillStyle = DAY ? lin(0, H, 0, 540, [[0, '#b8b4ae'], [.4, '#7a8290'], [1, '#3e4656']]) : lin(0, H, 0, 540, [[0, '#3a2a40'], [.35, '#1c1a30'], [1, '#0a0a16']]);
x.fillRect(0, H, 960, 250);
x.save(); x.beginPath(); x.rect(0, H, 960, 250); x.clip(); x.globalAlpha = .45; x.filter = 'blur(3px)';
for (const [pts, col] of shapes) poly([...pts.map(([px, py]) => [px, 2 * H - py]), [980, H], [-20, H]], col);
for (const [px, h] of pines) poly([[px - 4, H + 4], [px, H + 6 + h], [px + 4, H + 4]], shore);
x.restore();
x.fillStyle = DAY ? lin(0, H, 0, 540, [[0, 'rgba(62,70,86,0)'], [.5, 'rgba(62,70,86,.45)'], [1, 'rgba(62,70,86,.8)']]) : lin(0, H, 0, 540, [[0, 'rgba(10,10,22,0)'], [.5, 'rgba(10,10,22,.5)'], [1, 'rgba(10,10,22,.85)']]); x.fillRect(0, H, 960, 250);
// still-water lines: thin pale strokes, longer and further apart near you
for (let i = 0; i < 70; i++) { const yy = H + 4 + Math.pow(P.R(), 1.6) * 240; const len = 20 + (yy - H) * .5 * P.R(); const xx = P.R() * 960; P.stroke([[xx, yy], [xx + len, yy]], DAY ? 'rgba(240,236,228,.22)' : 'rgba(170,150,200,.12)', .8, .8); }

// --- the jetty: boards running away from you to a T-end, posts in the water
const J = { n0: 250, n1: 610, f0: 420, f1: 520, fy: 400 }; // near and far edges
poly([[J.n0, 540], [J.n1, 540], [J.f1, J.fy], [J.f0, J.fy]], DAY ? '#8a6a4c' : '#3e2c26');
x.save(); x.beginPath(); x.moveTo(J.n0, 540); x.lineTo(J.n1, 540); x.lineTo(J.f1, J.fy); x.lineTo(J.f0, J.fy); x.closePath(); x.clip();
for (let k = 0; k < 20; k++) { const t = k / 20; const yy = J.fy + (540 - J.fy) * Math.pow(t, 1.5); P.stroke([[0, yy], [960, yy]], DAY ? 'rgba(40,24,14,.35)' : 'rgba(0,0,0,.4)', .8 + t * 1.4, .8 + t * 1.4); }
for (let i = 0; i < 40; i++) soft(J.f0 + P.R() * 180, J.fy + 20 + P.R() * 120, 30, 6, DAY ? '#6a4c34' : '#2a1c18', .08, 3);
x.restore();
// T-end of the jetty
poly([[J.f0 - 50, J.fy], [J.f1 + 50, J.fy], [J.f1 + 46, J.fy - 14], [J.f0 - 46, J.fy - 14]], DAY ? '#9a7a5a' : '#4a3630');
x.fillStyle = DAY ? '#5a3e2a' : '#22161a'; x.fillRect(J.f0 - 50, J.fy, J.f1 - J.f0 + 100, 5);
// posts: near ones big, far ones small, each with a short reflection
for (const [px, top, w, bottom] of [[J.f0 - 46, J.fy - 34, 6, J.fy + 22], [J.f1 + 40, J.fy - 34, 6, J.fy + 22], [J.f0 - 16, J.fy + 2, 7, J.fy + 34], [J.f1 + 10, J.fy + 2, 7, J.fy + 34], [J.n0 + 34, 470, 12, 540], [J.n1 - 46, 470, 12, 540]]) {
  x.fillStyle = DAY ? '#4a3222' : '#1a1012'; x.fillRect(px, top, w, bottom - top);
  x.fillStyle = DAY ? 'rgba(40,24,14,.3)' : 'rgba(0,0,0,.35)'; x.fillRect(px, bottom, w, (bottom - top) * .5);
}
// an empty chair at the end of the jetty, facing the water
{
  const cx = 470, cy = J.fy - 12; const col = DAY ? '#ece4d4' : '#8a7e88';
  poly([[cx - 22, cy - 6], [cx + 22, cy - 6], [cx + 24, cy], [cx - 24, cy]], col);
  poly([[cx - 18, cy - 6], [cx + 18, cy - 6], [cx + 14, cy - 44], [cx - 14, cy - 44]], DAY ? '#ddd4c2' : '#766a76');
  for (const k of [-1, 1]) { x.fillStyle = col; x.fillRect(cx + k * 22 - 2, cy - 22, 4, 22); x.fillRect(cx + k * 24 - (k > 0 ? 6 : 0), cy - 24, 6, 3); }
  for (let k = -2; k <= 2; k++) { x.fillStyle = DAY ? 'rgba(90,70,50,.2)' : 'rgba(0,0,0,.2)'; x.fillRect(cx + k * 6 - .5, cy - 42, 1, 36); }
  blurred(3, () => { x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(cx - 26, cy, 52, 4); });
}
// a coil of rope and a lamp-less hook on the near post
x.fillStyle = DAY ? '#b8a070' : '#5a4a3a'; x.beginPath(); x.ellipse(J.n1 - 70, 506, 18, 6, 0, 0, 7); x.fill(); x.fillStyle = DAY ? '#8a744c' : '#3a2e26'; x.beginPath(); x.ellipse(J.n1 - 70, 506, 9, 3, 0, 0, 7); x.fill();

// --- edges: the frame darkens a little at the corners
x.fillStyle = lin(0, 0, 960, 0, [[0, DAY ? 'rgba(20,20,30,.16)' : 'rgba(0,0,8,.35)'], [.25, 'rgba(0,0,0,0)'], [.75, 'rgba(0,0,0,0)'], [1, DAY ? 'rgba(20,20,30,.16)' : 'rgba(0,0,8,.35)']]); x.fillRect(0, 0, 960, 540);
