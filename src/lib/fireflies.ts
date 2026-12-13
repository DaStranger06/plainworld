// Live fireflies (jonaki) and swaying paddy over the night scene on the home page.
// - Fireflies wander, blink on their own rhythm, drift toward a cursor or finger, and scatter on a tap,
//   then flash together for a moment before going back to their own time.
// - Paddy blades along the bottom sway in the breeze, lean with scroll speed, and part where the
//   pointer passes through them.
// Runs only while the night scene is showing and on screen. Reduced motion: one still frame.

type Fly = { x: number; y: number; vx: number; vy: number; ph: number; rate: number; seed: number; sync: number };
type Blade = { x: number; h: number; w: number; tip: boolean; ph: number; bend: number; v: number };

export function startFireflies(host: HTMLElement, isNight: () => boolean) {
  const canvas = document.createElement('canvas');
  canvas.className = 'fireflies';
  canvas.setAttribute('aria-hidden', 'true');
  host.querySelector('.scene')!.append(canvas);
  const g = canvas.getContext('2d')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w = 0, h = 0, dpr = 1;
  let flies: Fly[] = [];
  let blades: Blade[] = [];
  const pointer = { x: -1e4, y: -1e4, on: false, at: 0 };
  let wind = 0, scrollV = 0, lastY = scrollY, raf = 0, last = 0, t = 0, visible = false, syncUntil = 0;

  // A soft halo, drawn once and stamped for every firefly.
  const halo = document.createElement('canvas'); halo.width = halo.height = 64;
  { const q = halo.getContext('2d')!; const gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,236,170,0.95)'); gr.addColorStop(0.18, 'rgba(255,214,120,0.55)'); gr.addColorStop(0.5, 'rgba(255,190,90,0.12)'); gr.addColorStop(1, 'rgba(255,190,90,0)');
    q.fillStyle = gr; q.fillRect(0, 0, 64, 64); }

  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  function layout() {
    const r = host.getBoundingClientRect();
    w = r.width; h = r.height; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const n = Math.round(Math.min(46, Math.max(18, w / 30)));
    // Most fireflies keep to the right, away from the headline; a few stray left.
    flies = Array.from({ length: n }, (_, i) => ({
      x: (i < n * 0.8 ? rnd(0.45, 1) : rnd(0.05, 0.45)) * w, y: rnd(0.45, 0.8) * h, vx: rnd(-8, 8), vy: rnd(-6, 6),
      ph: Math.random(), rate: rnd(0.22, 0.45), seed: Math.random() * 100, sync: 0,
    }));
    const nb = 0; // the painting has its own grasses
    blades = Array.from({ length: nb }, (_, i) => ({ x: (i + Math.random()) / nb * w, h: rnd(0.07, 0.17) * h, w: rnd(1, 2.2), tip: Math.random() < 0.22, ph: Math.random() * 6.28, bend: rnd(-0.18, 0.18), v: 0 }));
    blades.sort((a, b) => a.h - b.h);
  }

  /** A firefly's light: a short bright flash, then darkness, like the real thing (0..1). */
  const glowOf = (f: Fly) => {
    if (t < syncUntil) { const s = (t * 1.6) % 1; return Math.max(f.sync * 0.3, s < 0.25 ? Math.sin(s / 0.25 * Math.PI) : 0); }
    const p = (t * f.rate + f.ph) % 1;
    return 0.12 + (p < 0.22 ? Math.sin(p / 0.22 * Math.PI) * 0.88 : 0);
  };

  function step(dt: number) {
    t += dt;
    wind += (Math.sin(t * 0.37) * 0.6 + Math.sin(t * 0.13 + 1) * 0.4 - wind) * Math.min(1, dt * 0.8);
    scrollV *= Math.exp(-dt * 3);
    for (const f of flies) {
      // wander: smooth noise from sines
      const ax = Math.sin(t * 0.7 + f.seed) * 14 + Math.sin(t * 0.31 + f.seed * 2) * 9 + wind * 6;
      const ay = Math.cos(t * 0.6 + f.seed * 1.3) * 10 + Math.sin(t * 0.23 + f.seed) * 6;
      f.vx += ax * dt; f.vy += ay * dt;
      // drift toward the pointer, circling it rather than landing on it
      if (pointer.on) {
        const dx = pointer.x - f.x, dy = pointer.y - f.y, d = Math.hypot(dx, dy);
        if (d < 260 && d > 1) { const k = (1 - d / 260) * 60; const orbit = d < 50 ? -1 : 1; f.vx += (dx / d * orbit * k - dy / d * 18) * dt; f.vy += (dy / d * orbit * k + dx / d * 18) * dt; }
      }
      f.vx *= Math.exp(-dt * 1.1); f.vy *= Math.exp(-dt * 1.1);
      f.x += f.vx * dt; f.y += f.vy * dt - scrollV * 0.02;
      // stay in the field, softly
      if (f.x < 0) f.vx += 30 * dt; if (f.x > w) f.vx -= 30 * dt;
      if (f.y < h * 0.3) f.vy += 30 * dt; if (f.y > h * 0.8) f.vy -= 30 * dt;
      f.sync *= Math.exp(-dt * 1.5);
    }
    for (const b of blades) {
      // breeze + scroll lean + parting around the pointer, on a spring
      let push = wind * 0.25 + Math.sin(t * 1.3 + b.ph + b.x * 0.01) * 0.12 + scrollV * 0.0006;
      if (pointer.on) { const dx = b.x - pointer.x; const dy = (h * 0.8 - b.h * 0.6) - pointer.y; const d = Math.hypot(dx, dy); if (d < 90) push += Math.sign(dx || 1) * (1 - d / 90) * 0.9; }
      b.v += ((push - b.bend) * 26 - b.v * 5) * dt; b.bend += b.v * dt;
    }
  }

  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    // paddy, back to front
    g.lineCap = 'round';
    for (const b of blades) {
      const base = h * 0.8; const top = base - b.h; const lean = b.bend * b.h;
      g.strokeStyle = b.tip ? 'rgba(200,158,98,0.55)' : 'rgba(46,30,22,0.92)'; g.lineWidth = b.w;
      g.beginPath(); g.moveTo(b.x, base); g.quadraticCurveTo(b.x + lean * 0.3, base - b.h * 0.55, b.x + lean, top); g.stroke();
    }
    // fireflies
    g.globalCompositeOperation = 'lighter';
    for (const f of flies) {
      const a = glowOf(f); if (a < 0.02) continue;
      const r = 12 + a * 20;
      g.globalAlpha = Math.min(1, a); g.drawImage(halo, f.x - r, f.y - r, r * 2, r * 2);
      g.globalAlpha = a; g.fillStyle = '#fff4cc'; g.beginPath(); g.arc(f.x, f.y, 1.5 + a * 0.9, 0, Math.PI * 2); g.fill();
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }

  const loop = (now: number) => {
    raf = 0;
    if (!visible || !isNight() || document.hidden) { last = 0; return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    step(dt); draw();
    raf = requestAnimationFrame(loop);
  };
  const kick = () => {
    if (reduced) { if (isNight()) { t = 0.1; draw(); } return; }
    if (!raf && visible && isNight() && !document.hidden) raf = requestAnimationFrame(loop);
  };

  // Pointer: positions are relative to the hero. Nothing is prevented, so links and text still work.
  const toLocal = (e: PointerEvent) => { const r = host.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
  host.addEventListener('pointermove', (e) => { toLocal(e); pointer.on = true; });
  host.addEventListener('pointerleave', () => { pointer.on = false; });
  host.addEventListener('pointerdown', (e) => {
    if (!isNight() || reduced) return;
    toLocal(e); pointer.on = e.pointerType === 'mouse';
    // scatter away from the tap, then everyone flashes together for a few beats
    for (const f of flies) {
      const dx = f.x - pointer.x, dy = f.y - pointer.y, d = Math.max(20, Math.hypot(dx, dy));
      const k = Math.max(0, 1 - d / 420) * 260; f.vx += dx / d * k; f.vy += dy / d * k; f.sync = 1;
    }
    syncUntil = t + 2.6;
  });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointer.on = false; });
  addEventListener('scroll', () => { const y = scrollY; scrollV += (y - lastY) * 12; scrollV = Math.max(-900, Math.min(900, scrollV)); lastY = y; }, { passive: true });

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(host);
  new ResizeObserver(() => { layout(); if (reduced || !raf) kick(); }).observe(host);
  document.addEventListener('visibilitychange', kick);
  new MutationObserver(kick).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', kick);
  layout();
}
