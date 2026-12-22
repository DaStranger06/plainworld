// Live weather over the painted scene on the home page: the visitor's own rain, drizzle, snow, fog, cloud or storm,
// stars and the real moon phase at night, petals in spring and leaves in autumn. The pointer is the wind: rain
// leans and snow swirls away from it. A tap sends a gust; on a clear night it sends a shooting star instead.
// On special days (src/data/occasions.ts) the sky adds fireworks, flags, flowers, bunting or strings of lights;
// tap on a fireworks night to launch one. Runs only while the scene is on screen and the tab is visible; reduced motion gets one still frame.
import type { Ambient } from './ambient';
import { sunAltitude } from './sun';

type P = { x: number; y: number; vx: number; vy: number; s: number; a: number; r: number; k: number };
const TAU = Math.PI * 2;

export function startSky(host: HTMLElement) {
  const canvas = document.createElement('canvas'); canvas.className = 'sky-fx'; canvas.setAttribute('aria-hidden', 'true');
  host.querySelector('.scene')?.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, dpr = 1, amb: Ambient | null = (window as any).__pwAmbient ?? null;
  let drops: P[] = [], stars: P[] = [], mist: P[] = [], bits: P[] = [], streak: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
  type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string };
  let sparks: Spark[] = [], nextShell = 0, deco: P[] = [];
  let wind = 0, gust = 0, px = -1e4, py = -1e4, flash = 0, nextBolt = 0, running = false, visible = true, last = 0;

  const resize = () => {
    const r = canvas.getBoundingClientRect(); dpr = Math.min(1.5, devicePixelRatio || 1);
    W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); seed(); seedDeco(); if (still || !running) draw(0);
  };
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const seed = () => {
    if (!amb || !W) return;
    const area = (W * H) / (1440 * 720); const w = amb.weather; const b = amb.scene;
    const n = w === 'storm' ? 420 : w === 'rain' ? 300 : w === 'drizzle' ? 160 : w === 'snow' ? 180 : 0;
    drops = Array.from({ length: Math.round(n * area) }, () => ({ x: rnd(0, W), y: rnd(-H, H), vx: 0, vy: w === 'snow' ? rnd(30, 70) : w === 'drizzle' ? rnd(380, 520) : rnd(700, 1000), s: w === 'snow' ? rnd(1.2, 3.2) : rnd(0.6, 1.2), a: rnd(0.25, 0.6), r: rnd(0, TAU), k: rnd(0.6, 1.4) }));
    stars = Array.from({ length: Math.round(140 * area) }, () => ({ x: rnd(0, W), y: Math.pow(Math.random(), 1.6) * H * 0.55, vx: 0, vy: 0, s: rnd(0.4, 1.4), a: rnd(0.3, 0.9), r: rnd(0, TAU), k: rnd(0.4, 1.6) }));
    mist = w === 'fog' || w === 'cloud' || (w === 'drizzle' && amb.light !== 'night') ? Array.from({ length: w === 'fog' ? 9 : 6 }, (_, i) => ({ x: rnd(-W * 0.3, W), y: w === 'fog' ? H * (0.45 + i * 0.06) : H * rnd(0.05, 0.4), vx: rnd(4, 12), vy: 0, s: rnd(0.5, 1.1) * W * 0.45, a: w === 'fog' ? rnd(0.18, 0.32) : rnd(0.1, 0.2), r: 0, k: rnd(0.08, 0.16) })) : [];
    const leafy = (b === 'autumn' || b === 'hemonto') ? 'leaf' : (b === 'spring' || b === 'boshonto') ? 'petal' : b === 'shorot' ? 'kash' : '';
    bits = leafy && amb.light !== 'night' && !['rain', 'storm', 'snow'].includes(w) ? Array.from({ length: Math.round(16 * area) + 4 }, () => ({ x: rnd(W * 0.4, W * 1.1), y: rnd(-H, H), vx: rnd(-30, -10), vy: rnd(14, 34), s: rnd(3, 6), a: 0.9, r: rnd(0, TAU), k: leafy === 'leaf' ? 1 : leafy === 'petal' ? 2 : 3 })) : [];
  };

  const night = () => amb?.light === 'night';
  // How dark the sky is, 0 to 1. The visitor can pull the sun to another hour (src/lib/sun-drag.ts).
  let pulled: { night: number; at: number } | null = null;
  const dark = () => (pulled ? pulled.night : night() ? 1 : 0);
  const moonUp = () => (!amb ? 0 : pulled ? sunAltitude(new Date(pulled.at - amb.moon * 24.84 * 3600000), amb.lat, amb.lon) : amb.moonAlt);
  addEventListener('pw-sun', (e) => { pulled = (e as CustomEvent).detail; });
  const clearSky = () => amb && (amb.weather === 'clear' || amb.weather === 'cloud');

  // The moon at its real phase, drawn only when it is up. The unlit part is cut away, not painted dark.
  function drawMoon() {
    if (!amb) return; const high = moonUp(); if (high < 3) return; const ph = amb.moon;
    const lit = 0.5 - 0.5 * Math.cos(ph * TAU); if (lit < 0.03) return; // new moon: nothing to see
    const R = Math.max(10, Math.min(W, H * 2) * 0.022), narrow = W < 700, mx = W * (narrow ? 0.56 : 0.8), my = H * (narrow ? 0.56 : 0.44 - Math.min(high, 50) / 50 * 0.08); // clear of the quote and the chop
    const veil = (amb.weather === 'cloud' ? 0.35 : 1) * dark();
    // Lit shape: from the bright limb to the terminator, an ellipse whose width follows the phase.
    // Waxing is lit on the right (as seen from the north).
    const t = Math.cos(ph * TAU), side = ph < 0.5 ? 1 : -1; const lim: [number, number][] = [], ter: [number, number][] = [];
    for (let i = 0; i <= 40; i++) { const y = -R + (2 * R * i) / 40, w = Math.sqrt(Math.max(0, R * R - y * y)); lim.push([mx + side * w, my + y]); ter.push([mx + side * t * w, my + y]); }
    ctx.save(); ctx.globalAlpha = veil; ctx.beginPath(); lim.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = ter.length - 1; i >= 0; i--) ctx.lineTo(ter[i][0], ter[i][1]); ctx.closePath();
    ctx.fillStyle = '#a08a63'; ctx.fill(); ctx.clip();
    ctx.fillStyle = 'rgba(190,176,160,0.35)'; for (const [dx, dy, r] of [[-0.3, -0.2, 0.22], [0.25, 0.15, 0.16], [-0.05, 0.38, 0.12]]) { ctx.beginPath(); ctx.arc(mx + dx * R, my + dy * R, r * R, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  const fxNow = () => amb?.occasion ? (night() ? amb.occasion.night : amb.occasion.day) : '';
  const shell = (x: number, y: number) => {
    const bd = amb?.occasion?.where.includes('BD'); const cols = bd ? ['#e8463a', '#3f9a5a', '#f6efe0'] : ['#f3c46a', '#e8604a', '#f6efe0', '#e9a0b8'];
    const c = cols[Math.floor(Math.random() * cols.length)]; const n = 64; const sz = Math.max(W, 700) / 1440;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + rnd(-0.05, 0.05), v = rnd(130, 220) * sz; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(1.3, 2), c }); }
  };
  const seedDeco = () => {
    const f = fxNow(); deco = [];
    // Flowers and poppies drift down from above (they can land anywhere: sea, river or field); lamps sit along the bottom.
    if (f === 'flowers' || f === 'poppies' || f === 'diya') { const n = f === 'diya' ? 9 : Math.round(W / 40) + 6; for (let i = 0; i < n; i++) deco.push({ x: f === 'diya' ? W * (0.42 + i * 0.065) : rnd(W * 0.3, W), y: f === 'diya' ? H * 0.9 - (i % 2) * 6 : rnd(-H, H), vx: 0, vy: 0, s: rnd(3, 6), a: 1, r: rnd(0, TAU), k: Math.random() < 0.5 ? 1 : 2 }); deco.sort((a, b) => a.y - b.y); }
  };
  function drawOccasion(dt: number, t: number) {
    const f = fxNow(); if (!f) return;
    if (f === 'fireworks') {
      if (!still && t > nextShell) { shell(rnd(W * 0.45, W * 0.8), rnd(H * 0.1, H * 0.3)); nextShell = t + rnd(1.2, 2.6); }
      ctx.globalCompositeOperation = 'lighter';
      for (const p of sparks) { p.vy += 60 * dt; p.vx *= Math.pow(0.6, dt); p.vy *= Math.pow(0.7, dt); p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life)); ctx.strokeStyle = p.c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.07, p.y - p.vy * 0.07); ctx.stroke(); ctx.fillStyle = '#fff6e4'; ctx.fillRect(p.x - 1, p.y - 1, 2, 2); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; sparks = sparks.filter((p) => p.life > 0);
    }
    if (f === 'bunting' || f === 'fairy' || f === 'flags-bd') {
      for (let k = 0; k < 2; k++) {
        const x0 = W * (0.42 + k * 0.08), x1 = W * 1.02, y0 = H * (0.06 + k * 0.1), sag = H * 0.09;
        const at = (u: number) => [x0 + (x1 - x0) * u, y0 + Math.sin(Math.PI * u) * sag + (k ? -u * H * 0.04 : u * H * 0.02)];
        ctx.strokeStyle = night() ? 'rgba(60,50,56,0.8)' : 'rgba(70,58,50,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); for (let u = 0; u <= 1; u += 0.02) { const [x, y] = at(u); u ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        const n = 22;
        for (let i = 1; i < n; i++) { const u = i / n, [x, y] = at(u);
          if (f === 'flags-bd') { const sw = Math.sin(t * 2.2 + i + k) * (1.5 + wind * 2); ctx.fillStyle = '#1f6b46'; ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.lineTo(x + 8 + sw, y + 12); ctx.lineTo(x - 8 + sw, y + 12); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d4332a'; ctx.beginPath(); ctx.arc(x - 1 + sw / 2, y + 6, 3.6, 0, TAU); ctx.fill(); }
          else if (f === 'bunting') { const sw = Math.sin(t * 2.2 + i + k) * (2 + wind * 3); const cols = ['#c8432c', '#f3ead6', '#e0a640', '#2f7a58'];
            ctx.fillStyle = cols[(i + k) % 4]; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.lineTo(x + sw, y + 16); ctx.closePath(); ctx.fill(); }
          else { const tw = 0.55 + 0.45 * Math.sin(t * 2.5 + i * 1.7 + k); const g = ctx.createRadialGradient(x, y + 3, 0, x, y + 3, 9); g.addColorStop(0, `rgba(255,214,140,${0.9 * tw})`); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 9, y - 6, 18, 18); ctx.fillStyle = `rgba(255,236,200,${tw})`; ctx.beginPath(); ctx.arc(x, y + 3, 1.6, 0, TAU); ctx.fill(); }
        }
      }
    }
    for (const d of deco) {
      if (f === 'flowers' || f === 'poppies') { d.y += (18 + d.s * 3) * dt; d.x += (Math.sin(t * 0.9 + d.r) * 14 + wind * 30 - 8) * dt; if (d.y > H + 10) { d.y = -10; d.x = rnd(W * 0.3, W); } const sw = 0;
        ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(t * 0.6 + d.r); ctx.translate(-d.x, -d.y);
        ctx.fillStyle = f === 'poppies' || d.k === 1 ? '#c42a1e' : '#f6f0e4'; for (let p = 0; p < 5; p++) { const a = (p / 5) * TAU + d.r; ctx.beginPath(); ctx.ellipse(d.x + sw + Math.cos(a) * d.s * 0.55, d.y + Math.sin(a) * d.s * 0.55, d.s * 0.55, d.s * 0.4, a, 0, TAU); ctx.fill(); }
        ctx.fillStyle = f === 'poppies' ? '#1e1a1a' : '#e0b040'; ctx.beginPath(); ctx.arc(d.x + sw, d.y, d.s * 0.28, 0, TAU); ctx.fill(); ctx.restore(); }
      if (f === 'diya') { const fl = 1 + Math.sin(t * 9 + d.r) * 0.12 + Math.sin(t * 13.7 + d.r) * 0.08;
        const g = ctx.createRadialGradient(d.x, d.y - 8, 0, d.x, d.y - 8, 26); g.addColorStop(0, 'rgba(255,190,100,0.35)'); g.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = g; ctx.fillRect(d.x - 26, d.y - 34, 52, 52);
        ctx.fillStyle = '#8a4a2c'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 9, 4, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(d.x - 9, d.y - 1, 18, 2);
        ctx.fillStyle = '#ffd890'; ctx.beginPath(); ctx.ellipse(d.x, d.y - 6 * fl, 2.4, 6 * fl, 0, 0, TAU); ctx.fill(); }

    }
  }

  function draw(dt: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (!amb) return;
    const t = performance.now() / 1000; const w = amb.weather;
    wind += ((px > -1e3 ? (px / W - 0.5) * 2 : 0) * 0.9 + gust - wind) * Math.min(1, dt * 1.5); gust *= Math.pow(0.4, dt);
    if (dark() > 0.02 && clearSky()) {
      for (const s of stars) { const tw = 0.55 + 0.45 * Math.sin(t * s.k * 1.7 + s.r); ctx.fillStyle = `rgba(246,236,214,${s.a * tw * dark() * (w === 'cloud' ? 0.35 : 1)})`; ctx.fillRect(s.x, s.y, s.s, s.s); }
      drawMoon();
    }
    for (const m of mist) {
      m.x += m.vx * dt; if (m.x - m.s > W) m.x = -m.s * 1.2;
      const col = night() ? '60,50,64' : w === 'fog' ? '240,236,228' : '236,232,226';
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.s); g.addColorStop(0, `rgba(${col},${m.a})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.save(); ctx.translate(m.x, m.y); ctx.scale(1, m.k * 2.4); ctx.translate(-m.x, -m.y); ctx.fillStyle = g; ctx.fillRect(m.x - m.s, m.y - m.s, m.s * 2, m.s * 2); ctx.restore();
    }
    if (w === 'snow') {
      ctx.fillStyle = night() ? 'rgba(220,214,224,0.8)' : 'rgba(255,253,248,0.92)';
      for (const p of drops) {
        const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy; if (d2 < 9000) { p.vx += (dx / Math.sqrt(d2 + 1)) * 60 * dt * 4; }
        p.vx *= Math.pow(0.5, dt); p.x += (p.vx + wind * 60 + Math.sin(t * p.k + p.r) * 14) * dt; p.y += p.vy * dt;
        if (p.y > H) { p.y = -5; p.x = rnd(0, W); } if (p.x < -10) p.x = W + 5; if (p.x > W + 10) p.x = -5;
        ctx.globalAlpha = p.a + 0.3; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (drops.length) {
      const slant = 0.12 + wind * 0.35 + (amb.wind ?? 0) / 160;
      ctx.strokeStyle = night() ? 'rgba(200,190,210,0.35)' : 'rgba(96,92,104,0.38)'; ctx.lineCap = 'round';
      ctx.beginPath();
      for (const p of drops) {
        p.y += p.vy * dt * p.k; p.x += p.vy * slant * dt * p.k;
        if (p.y > H) { p.y = rnd(-40, 0); p.x = rnd(-W * 0.2, W); }
        const len = w === 'drizzle' ? 7 : 16 * p.k; ctx.lineWidth = p.s;
        ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - slant * len, p.y - len);
      }
      ctx.stroke();
    }
    for (const b of bits) {
      b.vx += (wind * 40 - b.vx - 18) * dt * 0.5; b.x += b.vx * dt + Math.sin(t * 1.3 + b.r) * 12 * dt; b.y += b.vy * dt; b.r += dt * (b.k === 3 ? 0.3 : 1.6);
      if (b.y > H || b.x < -20) { b.y = rnd(-40, -5); b.x = rnd(W * 0.4, W * 1.1); }
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
      ctx.fillStyle = b.k === 1 ? (amb.scene === 'hemonto' ? '#c9952e' : '#b8622f') : b.k === 2 ? (amb.scene === 'boshonto' ? '#c8321f' : '#f2e4dc') : 'rgba(255,253,246,0.8)';
      ctx.beginPath(); if (b.k === 3) ctx.ellipse(0, 0, b.s * 0.5, b.s * 1.6, 0, 0, TAU); else ctx.ellipse(0, 0, b.s, b.s * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    if (streak) {
      streak.x += streak.vx * dt; streak.y += streak.vy * dt; streak.life -= dt;
      const g = ctx.createLinearGradient(streak.x, streak.y, streak.x - streak.vx * 0.12, streak.y - streak.vy * 0.12);
      g.addColorStop(0, `rgba(255,248,230,${Math.min(1, streak.life * 2)})`); g.addColorStop(1, 'rgba(255,248,230,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(streak.x, streak.y); ctx.lineTo(streak.x - streak.vx * 0.12, streak.y - streak.vy * 0.12); ctx.stroke();
      if (streak.life <= 0) streak = null;
    }
    drawOccasion(dt, t);
    if (w === 'storm' && !still) {
      if (t > nextBolt) { flash = 1; nextBolt = t + rnd(7, 15); }
      if (flash > 0) { ctx.fillStyle = `rgba(250,246,240,${flash * 0.35})`; ctx.fillRect(0, 0, W, H); flash -= dt * 2.6; }
    }
  }

  const loop = (now: number) => { if (!running) return; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; draw(dt); requestAnimationFrame(loop); };
  const kick = () => { const want = !still && visible && !document.hidden && !!amb; if (want && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); } else if (!want) { running = false; if (amb) draw(0); } };

  addEventListener('pw-ambient', (e) => { amb = (e as CustomEvent).detail; seed(); seedDeco(); kick(); });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(host);
  document.addEventListener('visibilitychange', kick);
  host.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
  host.addEventListener('pointerleave', () => { px = py = -1e4; });
  host.addEventListener('click', (e) => {
    if (host.querySelector<HTMLElement>('.scene')?.dataset.dragged) return; // that was a pull on the sun, not a tap
    if ((e.target as Element).closest('a, button, input, .fact-card')) return;
    const r = canvas.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
    if (fxNow() === 'fireworks') { shell(x, Math.min(y, H * 0.6)); return; }
    if (dark() > 0.5 && clearSky() && !streak) { streak = { x: x - 140, y: Math.min(y, H * 0.4) - 60, vx: 520, vy: 210, life: 0.9 }; if (still) draw(0); return; }
    gust = x < W / 2 ? 1.6 : -1.6; for (const b of bits) b.vy -= 18;
  });
  resize(); kick();
}
