// @ts-nocheck
// Working cut-away toilet tank for the "Fix a running toilet" guide.
// Flush it, break a part, drag the float: each fault shows the symptom the guide describes.
export function toiletTank(root: HTMLElement) {
  const cv = root.querySelector('canvas') as HTMLCanvasElement; const ctx = cv.getContext('2d')!;
  let C = { line: '', water: '', surf: '', acc: '', part: '', bg: '' };
  const readCol = () => { const cs = getComputedStyle(root); const v = (n: string) => cs.getPropertyValue(n).trim();
    C = { line: v('--ink'), water: `color-mix(in srgb, ${v('--muted')} 38%, transparent)`, surf: v('--muted'), acc: v('--accent'), part: v('--paper-2'), bg: v('--paper') }; };


const S = { L: .75, stop: .75, open: 0, flapAng: 0, valve: false, flapper: 'good', chain: 'good', speed: 1, flow: 0, over: 0, leak: 0, ghost: 0, fillAge: 99, pulled: 0, msg: '' };
const OVER = .83, BOT = 620, TOP = 140; const yOf = (l) => BOT - l * (BOT - TOP);
let dpr = Math.min(2, devicePixelRatio || 1);
function size() { const r = cv.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.width * .72 * dpr; }

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
let t = 0;
function draw() {
  const k = cv.width / 1000, c = C; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, 1000, 720);
  ctx.lineWidth = 3; ctx.lineJoin = ctx.lineCap = 'round';
  // water
  const wy = yOf(S.L); const amp = Math.min(6, (S.flow + (S.valve ? .5 : 0)) * 6);
  ctx.save(); rr(118, 98, 764, 522, [0, 0, 22, 22]); ctx.clip();
  ctx.fillStyle = c.water; ctx.beginPath(); ctx.moveTo(118, 720);
  for (let x = 118; x <= 882; x += 12) ctx.lineTo(x, wy + Math.sin(x / 38 + t * 5) * amp * .5);
  ctx.lineTo(882, 720); ctx.fill();
  ctx.strokeStyle = c.surf; ctx.lineWidth = 2; ctx.beginPath();
  for (let x = 118; x <= 882; x += 12) ctx[x === 118 ? 'moveTo' : 'lineTo'](x, wy + Math.sin(x / 38 + t * 5) * amp * .5); ctx.stroke(); ctx.restore();
  // fill line mark
  ctx.setLineDash([10, 8]); ctx.strokeStyle = c.acc; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(130, yOf(S.stop)); ctx.lineTo(300, yOf(S.stop)); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = c.acc; ctx.font = `600 ${Math.max(20, 11 / k)}px 'Bricolage Grotesque Variable', sans-serif`; ctx.fillText('water stops here', 134, yOf(S.stop) - 10);
  // tank
  ctx.strokeStyle = c.line; ctx.lineWidth = 5; rr(110, 90, 780, 538, [4, 4, 30, 30]); ctx.stroke();
  rr(96, 70, 808, 22, 6); ctx.fillStyle = c.line; ctx.fill();
  // outlet pipe to bowl
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(440, 628); ctx.lineTo(440, 720); ctx.moveTo(520, 628); ctx.lineTo(520, 720); ctx.stroke();
  // streams: flush/leak into outlet, overflow down tube
  const stream = (x, y0, y1, w) => { if (w <= .2) return; ctx.save(); ctx.strokeStyle = c.surf; ctx.lineWidth = w; ctx.setLineDash([26, 14]); ctx.lineDashOffset = -t * 220; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); ctx.restore(); };
  stream(480, 612, 720, Math.min(40, S.flow * 60 + S.leak * 900));
  stream(395, yOf(OVER) + 6, 720, Math.min(10, S.over * 1500));
  // overflow tube
  ctx.strokeStyle = c.line; ctx.lineWidth = 3; ctx.fillStyle = c.bg;
  rr(378, yOf(OVER), 34, 600 - yOf(OVER), 3); ctx.stroke();
  // flush valve seat
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(420, 612); ctx.lineTo(440, 612); ctx.moveTo(520, 612); ctx.lineTo(540, 612); ctx.stroke();
  // flapper hinged at (420,600)
  ctx.save(); ctx.translate(422, 604); ctx.rotate(-S.flapAng); ctx.fillStyle = c.part; ctx.strokeStyle = c.line; ctx.lineWidth = 3;
  rr(0, -6, 124, 16, 8); ctx.fill(); ctx.stroke();
  if (S.flapper === 'worn') { ctx.strokeStyle = c.acc; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(30, 10); ctx.lineTo(44, 4); ctx.lineTo(58, 11); ctx.lineTo(76, 5); ctx.stroke(); }
  ctx.restore();
  const tip = { x: 422 + Math.cos(-S.flapAng) * 116, y: 604 + Math.sin(-S.flapAng) * 116 };
  // handle + lever arm (rotates when pulled)
  const pull = S.pulled; ctx.save(); ctx.translate(150, 170); ctx.rotate(-pull * .35);
  ctx.strokeStyle = c.line; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-30, 0); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(380, 8); ctx.stroke(); ctx.restore();
  const arm = { x: 150 + Math.cos(-pull * .35) * 380 - Math.sin(-pull * .35) * 8, y: 170 + Math.sin(-pull * .35) * 380 + Math.cos(-pull * .35) * 8 };
  ctx.fillStyle = c.line; ctx.beginPath(); ctx.arc(150, 170, 12, 0, 7); ctx.fill();
  // chain
  const len = Math.hypot(tip.x - arm.x, tip.y - arm.y); const slackLen = { tight: 0, good: 26, loose: 120 }[S.chain];
  ctx.strokeStyle = c.line; ctx.lineWidth = 2.5; ctx.setLineDash([8, 5]); ctx.beginPath(); ctx.moveTo(arm.x, arm.y);
  const sag = Math.max(0, slackLen - (len - (430))) ; const mx = (arm.x + tip.x) / 2 + sag * .9, my = (arm.y + tip.y) / 2;
  ctx.quadraticCurveTo(mx, my, tip.x, tip.y); ctx.stroke(); ctx.setLineDash([]);
  // fill valve
  ctx.strokeStyle = c.line; ctx.lineWidth = 3; ctx.fillStyle = c.bg;
  rr(762, 210, 26, 400, 4); ctx.fill(); ctx.stroke(); rr(744, 186, 62, 34, 8); ctx.fillStyle = S.valve ? c.acc : c.bg; ctx.fill(); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(775, 628); ctx.lineTo(775, 720); ctx.stroke();
  // refill tube to overflow
  ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(744, 196); ctx.bezierCurveTo(600, 150, 430, 160, 398, yOf(OVER) - 4); ctx.stroke();
  if (S.valve) stream(398, yOf(OVER) - 2, 720, 3);
  if (S.valve) { ctx.save(); ctx.strokeStyle = c.surf; ctx.lineWidth = 6; ctx.setLineDash([18, 10]); ctx.lineDashOffset = -t * 200; ctx.beginPath(); ctx.moveTo(775, 600); ctx.lineTo(775, 230); ctx.stroke(); ctx.restore(); }
  // cup float rides the water; arm to valve
  const fy = Math.max(yOf(S.stop) - 10, Math.min(560, wy - 10)); S.floatY = fy;
  ctx.lineWidth = 3; ctx.strokeStyle = c.line; ctx.fillStyle = c.part; rr(726, fy - 26, 98, 56, 10); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(806, fy - 26); ctx.lineTo(806, 220); ctx.stroke();
  // labels
  const fs = Math.max(19, 11 / k); ctx.fillStyle = c.line; ctx.font = `600 ${fs}px 'Bricolage Grotesque Variable', sans-serif`;
  ctx.fillText('flapper', 552, 600); ctx.textAlign = 'right'; ctx.fillText('overflow', 368, yOf(OVER) + 70); ctx.fillText('tube', 368, yOf(OVER) + 70 + fs * 1.1); ctx.textAlign = 'left'; ctx.fillText('fill valve', 812, 180); ctx.fillText('float', 830, fy + 50); ctx.fillText('chain', arm.x + 14, arm.y + 40);
}
function setStatus(m) { if (m !== S.msg) { S.msg = m; root.querySelector('[data-status]').textContent = m; } }
let last = performance.now();
function step(now) {
  const fdt = Math.min(.25, (now - last) / 1000) * S.speed; last = now; t += fdt;
  for (let n = Math.ceil(fdt / .02), i = 0; i < n; i++) sim(fdt / n);
  draw(); if (on) requestAnimationFrame(step);
}
function sim(dt) {
  // handle springs back
  S.pulled = Math.max(0, S.pulled - dt * 2.2);
  // flapper: open after pull while water is high enough to float it; chain decides how far it can lift
  const lift = { tight: 1, good: 1, loose: .45 }[S.chain];
  if (S.pulled > .6) S.open = lift;
  if (S.open && S.L < (S.chain === 'loose' ? .45 : .08)) S.open = 0;
  const rest = S.chain === 'tight' ? .07 : 0;
  const target = S.open ? 1.15 * S.open : rest; S.flapAng += (target - S.flapAng) * Math.min(1, dt * 9);
  // flows (tank fractions per second)
  S.flow = S.open ? .8 * Math.sqrt(Math.max(0, S.L)) : 0;
  S.leak = (S.flapper === 'worn' && !S.open ? .006 : 0) + (S.chain === 'tight' && !S.open ? .012 : 0);
  // fill valve with float: opens when water is a little below the stop line
  const was = S.valve; if (S.L < S.stop - .015) S.valve = true; if (S.L >= S.stop) S.valve = false;
  if (S.valve && !was && !S.open && S.fillAge > 3) S.ghost++;
  if (S.open) S.fillAge = 0; else S.fillAge += dt;
  const fill = S.valve ? .16 : 0;
  S.L = Math.max(0, S.L + (fill - S.flow - S.leak) * dt);
  S.over = 0; if (S.L > OVER) { S.over = (S.L - OVER) / Math.max(dt, 1e-3) * .001; S.L = OVER; S.over = fill * .01; }
  // what the visitor should notice
  if (S.open && S.chain === 'loose') setStatus('The loose chain barely lifts the flapper. A weak flush.');
  else if (S.open) setStatus('Flapper up. The tank empties into the bowl.');
  else if (S.stop > OVER && S.L >= OVER - .002) setStatus('Float set too high: water spills down the overflow tube, forever.');
  else if (S.ghost > 0 && S.leak > 0) setStatus(`Refilled by itself ${S.ghost} time${S.ghost > 1 ? 's' : ''}. Water is leaking past the flapper.`);
  else if (S.leak > 0) setStatus('Water is slipping past the flapper. Watch the level drop.');
  else if (S.valve) setStatus('Float down, fill valve open. Refilling.');
  else setStatus('Tank full. Float up, valve shut. Quiet.');
}
root.querySelector('[data-flush]').onclick = () => { S.pulled = 1; S.ghost = 0; };
root.querySelectorAll('.tm-seg').forEach((g) => g.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); S[g.dataset.k] = b.dataset.v; S.ghost = 0; });
root.querySelector('[data-speed]').oninput = (e) => S.speed = +e.target.value;
// drag the float to set the stop level
let drag = false; const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 1000, y: (e.clientY - r.top) / r.width * 1000 }; };
cv.addEventListener('pointerdown', (e) => { const p = pt(e); if (p.x > 700 && p.x < 860 && Math.abs(p.y - S.floatY) < 60) { drag = true; cv.setPointerCapture(e.pointerId); } else if (p.x < 260 && p.y < 230) { S.pulled = 1; S.ghost = 0; } });
cv.addEventListener('pointermove', (e) => { const p = pt(e); cv.style.cursor = (p.x > 700 && p.x < 860 && Math.abs(p.y - S.floatY) < 60) || drag ? 'ns-resize' : (p.x < 260 && p.y < 230 ? 'pointer' : 'default'); if (!drag) return; S.stop = Math.max(.4, Math.min(.92, (BOT - p.y - 10) / (BOT - TOP))); S.ghost = 0; });
cv.addEventListener('pointerup', () => drag = false);
size(); addEventListener('resize', size);
  readCol(); new MutationObserver(readCol).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readCol);
  let on = false; new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(step); } }).observe(cv);

}
