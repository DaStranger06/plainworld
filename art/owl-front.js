// Night Owl front layer (transparent): the counter, the espresso machine and the bar stools.
// Drawn over the barista, under the visitors. Room units 1000 x 700, matching src/lib/hangout-art.ts.
const c = document.getElementById('scene'), x = c.getContext('2d'); const P = painter(x, 909);
x.translate(200, 0); // same 1400-unit canvas as owl.js
// counter front: dark walnut panels, a brass foot rail
x.fillStyle = '#20150e'; x.fillRect(600, 404, 376, 76);
x.save(); x.beginPath(); x.rect(600, 404, 376, 76); x.clip(); for (const [col, a] of [['#3a2416', .06], ['#120b07', .07]]) for (let i = 0; i < 4; i++) P.wash(P.blob(620 + P.R() * 340, 440, 80, 22), col, { layers: 8, alpha: a, spread: .3 }); x.restore();
for (let X = 640; X < 976; X += 56) { P.stroke([[X, 414], [X, 478]], 'rgba(6,4,3,.55)', 1.2, 1.2); P.stroke([[X + 3, 416], [X + 3, 476]], 'rgba(220,160,90,.08)', 1, 1); }
x.fillStyle = '#b8873a'; x.fillRect(604, 470, 368, 3); x.fillStyle = 'rgba(255,220,150,.45)'; x.fillRect(604, 470, 368, 1);
for (const bx of [640, 760, 880]) { x.fillStyle = '#8a6428'; x.fillRect(bx, 472, 3, 8); }
// counter top, lit from the pendants above
x.fillStyle = '#3a2418'; x.fillRect(592, 392, 392, 13);
x.fillStyle = 'rgba(250,200,130,.5)'; x.fillRect(594, 392, 388, 1.6);
for (const lx of [700, 880]) { x.fillStyle = 'rgba(255,200,130,.12)'; x.beginPath(); x.ellipse(lx, 396, 70, 4, 0, 0, 7); x.fill(); }
x.fillStyle = 'rgba(4,2,1,.5)'; x.fillRect(600, 405, 376, 3);
// espresso machine: a low chrome body with a brass boiler dome and gauge on top, two group heads with
// cups under them at the front edge, a steam wand on the right (steam is drawn live from 735, 340)
x.fillStyle = '#7d7972'; x.fillRect(668, 352, 66, 30);
x.fillStyle = 'rgba(255,244,228,.5)'; x.fillRect(668, 354, 66, 2); x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(668, 376, 66, 6);
x.fillStyle = '#b8873a'; x.beginPath(); x.ellipse(701, 352, 26, 12, 0, Math.PI, 7); x.fill();
x.fillStyle = 'rgba(255,226,160,.55)'; x.beginPath(); x.ellipse(694, 346, 10, 3, -.3, 0, 7); x.fill();
x.fillStyle = '#8a6428'; x.fillRect(699, 334, 4, 6); x.beginPath(); x.arc(701, 333, 3.5, 0, 7); x.fill();
x.fillStyle = '#e8e0d0'; x.beginPath(); x.arc(724, 344, 5, 0, 7); x.fill(); x.strokeStyle = '#3a2a1a'; x.lineWidth = 1; x.beginPath(); x.moveTo(724, 344); x.lineTo(727, 341); x.stroke();
x.fillStyle = '#2a221a'; x.fillRect(664, 382, 74, 10);
for (const gx of [684, 716]) { x.fillStyle = '#4a4640'; x.fillRect(gx - 7, 382, 14, 4); x.fillStyle = '#efe6d6'; x.fillRect(gx - 4, 386, 8, 6); }
x.strokeStyle = '#6e6a64'; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(734, 360); x.lineTo(740, 362); x.lineTo(735, 341); x.stroke();
// cups waiting on the counter
for (const cx of [770, 788, 806]) { x.fillStyle = '#efe6d6'; x.beginPath(); x.moveTo(cx - 6, 381); x.lineTo(cx + 6, 381); x.lineTo(cx + 4, 392); x.lineTo(cx - 4, 392); x.fill(); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(cx + 2, 382, 2, 9); }
// bar stools: round wine-leather seats on a dark pole with a brass foot ring
for (const sx of [655, 725, 795, 865]) {
  x.fillStyle = '#14100c'; x.fillRect(sx - 2, 476, 4, 28); x.beginPath(); x.ellipse(sx, 503, 12, 3, 0, 0, 7); x.fill();
  x.strokeStyle = '#a87a34'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(sx, 492, 9, 2.4, 0, 0, 7); x.stroke();
  x.fillStyle = '#4a1c22'; x.beginPath(); x.ellipse(sx, 474, 17, 6, 0, 0, 7); x.fill();
  x.fillStyle = '#6a2a30'; x.beginPath(); x.ellipse(sx, 472, 16, 4.5, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,210,160,.3)'; x.beginPath(); x.ellipse(sx - 3, 471, 9, 1.8, 0, Math.PI, 7); x.fill();
}
