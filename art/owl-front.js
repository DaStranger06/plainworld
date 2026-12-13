// Night Owl front layer (transparent): the tea counter, the kettle on its clay stove, and cane stools.
// Drawn over the barista, under the visitors. Room units 1000 x 700, matching src/lib/hangout-art.ts.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 909);
x.translate(200, 0); // same 1400-unit canvas as owl.js
const rect = (x0, y0, x1, y1) => [[x0, y0, .12], [x1, y0, .12], [x1, y1, .12], [x0, y1, .12]];
// counter front: dark lacquered wood with a vermilion band, painted
x.fillStyle = '#2b170f'; x.fillRect(600, 404, 376, 76);
x.save(); x.beginPath(); x.rect(600, 404, 376, 76); x.clip(); for (const [col, a] of [['#4a2518', .05], ['#1a0d08', .06]]) for (let i = 0; i < 4; i++) P.wash(P.blob(620 + P.R() * 340, 440, 80, 22), col, { layers: 8, alpha: a, spread: .3 }); x.restore();
for (let X = 640; X < 976; X += 56) P.stroke([[X, 414], [X, 478]], 'rgba(10,6,4,.55)', 1.2, 1.2);
x.fillStyle = '#7a2a1c'; x.fillRect(600, 452, 376, 7); x.fillStyle = 'rgba(255,180,120,.25)'; x.fillRect(600, 452, 376, 1);
// counter top
x.fillStyle = '#4e2a1a'; x.fillRect(592, 392, 392, 13);
x.fillStyle = 'rgba(250,190,120,.45)'; x.fillRect(594, 392, 388, 1.6);
x.fillStyle = 'rgba(8,4,2,.5)'; x.fillRect(600, 405, 376, 3);
// clay stove and kettle (steam is drawn live at 700, 342)
P.wash([[678, 392], [722, 392], [716, 366], [684, 366]], '#8a4a2a', { layers: 10, alpha: .5, spread: .1 });
const fire = x.createRadialGradient(700, 384, 0, 700, 384, 14); fire.addColorStop(0, 'rgba(255,170,80,.9)'); fire.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = fire; x.fillRect(684, 372, 32, 22);
x.fillStyle = '#1a120d'; x.beginPath(); x.ellipse(700, 358, 20, 13, 0, 0, 7); x.fill();
x.fillRect(692, 340, 16, 6); x.beginPath(); x.moveTo(716, 356); x.quadraticCurveTo(730, 350, 734, 340); x.lineTo(737, 342); x.quadraticCurveTo(732, 356, 718, 362); x.fill();
x.strokeStyle = '#1a120d'; x.lineWidth = 2.5; x.beginPath(); x.arc(700, 348, 14, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
x.strokeStyle = 'rgba(255,200,130,.5)'; x.lineWidth = 1.2; x.beginPath(); x.arc(700, 358, 19, Math.PI * 1.15, Math.PI * 1.5); x.stroke();
// a few clay cups (bhar) waiting on the counter
for (const cx of [770, 788, 806]) { x.fillStyle = '#a0522d'; x.beginPath(); x.moveTo(cx - 6, 380); x.lineTo(cx + 6, 380); x.lineTo(cx + 4, 392); x.lineTo(cx - 4, 392); x.fill(); x.fillStyle = 'rgba(255,200,140,.4)'; x.fillRect(cx - 6, 380, 12, 1.2); }
// cane stools (morha): hourglass, woven
for (const sx of [655, 725, 795, 865]) {
  x.fillStyle = '#8a5a2a'; x.beginPath(); x.moveTo(sx - 16, 474); x.quadraticCurveTo(sx - 5, 488, sx - 14, 504); x.lineTo(sx + 14, 504); x.quadraticCurveTo(sx + 5, 488, sx + 16, 474); x.fill();
  x.strokeStyle = 'rgba(40,20,8,.55)'; x.lineWidth = 1; for (let k = -12; k <= 12; k += 4) { x.beginPath(); x.moveTo(sx + k, 476); x.lineTo(sx - k * .4, 502); x.stroke(); }
  x.fillStyle = '#5a3418'; x.beginPath(); x.ellipse(sx, 474, 17, 5, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(250,200,130,.35)'; x.beginPath(); x.ellipse(sx, 473, 13, 3, 0, Math.PI, 7); x.fill();
}
