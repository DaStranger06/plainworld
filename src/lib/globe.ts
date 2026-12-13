// The front-page globe: real coastlines (Natural Earth via world-atlas, public domain) drawn on a 2D canvas with an
// orthographic projection. It turns slowly, you can spin it with a finger or the mouse (it keeps spinning and slows,
// like a real globe), and today's stories stand on it as pins. Tap a pin to see the headline.
import { geoOrthographic, geoPath, geoGraticule10, geoDistance } from 'd3-geo';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';

export type Pin = { lon: number; lat: number; title: string; url: string; label: string };

const css = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim();

export function startGlobe(canvas: HTMLCanvasElement, pins: Pin[], onPick: (p: Pin | null, x: number, y: number) => void) {
  const ctx = canvas.getContext('2d')!;
  const land = feature(land110 as any, (land110 as any).objects.land) as any;
  const grat = geoGraticule10();
  const proj = geoOrthographic().clipAngle(90).precision(1.2);
  const path = geoPath(proj, ctx);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rot: [number, number] = [-10, -18]; // start over Europe and Africa
  let vel = reduce ? 0 : 0.06; // degrees per frame
  let focused: Pin | null = null, target: [number, number] | null = null;
  let dragging = false, last = { x: 0, y: 0, t: 0 }, w = 0, h = 0, r = 0, dpr = 1, hover: Pin | null = null, picked: Pin | null = null;
  let colors = { land: '', coast: '', grid: '', sea: '', pin: '', pinHead: '', rim: '' };
  const readColors = () => { colors = { land: css(canvas, '--g-land'), coast: css(canvas, '--g-coast'), grid: css(canvas, '--g-grid'), sea: css(canvas, '--g-sea'), pin: css(canvas, '--g-pin'), pinHead: css(canvas, '--g-pin-head'), rim: css(canvas, '--g-rim') }; };

  const resize = () => {
    const b = canvas.getBoundingClientRect();
    dpr = Math.min(1.5, devicePixelRatio || 1);
    w = b.width; h = b.height; r = Math.min(w, h) / 2 - 2;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    proj.translate([w / 2, h / 2]).scale(r);
    readColors(); draw();
  };

  const visible = (p: Pin) => geoDistance([p.lon, p.lat], [-rot[0], -rot[1]]) < Math.PI / 2 - 0.08;
  const screen = (p: Pin) => proj([p.lon, p.lat]) as [number, number];

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    proj.rotate([rot[0], rot[1], 0]);
    // Sea disc, a soft terminator shade on one side so it reads as a sphere, then grid, land and coast.
    ctx.beginPath(); path({ type: 'Sphere' } as any); ctx.fillStyle = colors.sea; ctx.fill();
    ctx.beginPath(); path(grat); ctx.strokeStyle = colors.grid; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); path(land); ctx.fillStyle = colors.land; ctx.fill(); ctx.strokeStyle = colors.coast; ctx.lineWidth = 1.2; ctx.stroke();
    const g = ctx.createRadialGradient(w / 2 - r * 0.35, h / 2 - r * 0.4, r * 0.2, w / 2, h / 2, r);
    g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.beginPath(); path({ type: 'Sphere' } as any); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); path({ type: 'Sphere' } as any); ctx.strokeStyle = colors.rim; ctx.lineWidth = 1.5; ctx.stroke();
    // Pins: a short needle out of the surface topped by a numbered gold disc. The number matches the story list.
    pins.forEach((p, i) => {
      if (!visible(p)) return;
      const [x, y] = screen(p);
      const on = p === hover || p === picked || p === focused;
      const lift = on ? 26 : 18, hy = y - lift, rad = on ? 12 : 9.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, hy + rad); ctx.strokeStyle = colors.pin; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y, 3.5, 1.6, 0, 0, Math.PI * 2); ctx.fillStyle = colors.pin; ctx.fill();
      if (on) { ctx.beginPath(); ctx.arc(x, hy, rad + 5, 0, Math.PI * 2); ctx.strokeStyle = colors.pin; ctx.lineWidth = 1; ctx.stroke(); }
      ctx.beginPath(); ctx.arc(x, hy, rad, 0, Math.PI * 2); ctx.fillStyle = on ? colors.pinHead : colors.pin; ctx.fill();
      ctx.fillStyle = colors.coast; ctx.font = `600 ${on ? 13 : 11}px Geist Variable, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x, hy + 0.5);
    });
  }

  const hit = (x: number, y: number) => {
    let best: Pin | null = null, bd = 26;
    for (const p of pins) { if (!visible(p)) continue; const [px, py] = screen(p); const d = Math.hypot(px - x, py - 14 - y); if (d < bd) { bd = d; best = p; } }
    return best;
  };

  let raf = 0, running = true, frame = 0, cost = 0, slow = false;
  const tick = () => {
    if (target && !dragging) {
      let d0 = ((target[0] - rot[0] + 540) % 360) - 180; const d1 = target[1] - rot[1];
      rot = [rot[0] + d0 * (reduce ? 1 : 0.09), rot[1] + d1 * (reduce ? 1 : 0.09)];
      if (Math.abs(d0) < 0.05 && Math.abs(d1) < 0.05) target = null;
    } else if (!dragging && !focused) { rot[0] += vel; if (Math.abs(vel) > 0.06) vel *= 0.95; else if (!reduce) vel = vel < 0 ? -0.06 : 0.06; }
    // Slow phones: while the globe only drifts on its own, draw every other frame at twice the step.
    const idle = !dragging && !target && !focused && Math.abs(vel) <= 0.06;
    if (!(slow && idle && (frame++ & 1))) { const t0 = performance.now(); draw(); cost = cost * 0.9 + (performance.now() - t0) * 0.1; slow = cost > 7; }
    else rot[0] += vel;
    raf = running ? requestAnimationFrame(tick) : 0;
  };
  const io = new IntersectionObserver(([e]) => { running = e.isIntersecting && !document.hidden; if (running && !raf) raf = requestAnimationFrame(tick); });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running && !raf) raf = requestAnimationFrame(tick); });

  const pos = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  let moved = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; target = null; focused = null; moved = 0; const p = pos(e); last = { ...p, t: performance.now() }; canvas.setPointerCapture(e.pointerId); vel = 0; });
  canvas.addEventListener('pointermove', (e) => {
    const p = pos(e);
    if (!dragging) { const hv = hit(p.x, p.y); if (hv !== hover) { hover = hv; canvas.style.cursor = hv ? 'pointer' : 'grab'; } return; }
    const k = 90 / r, now = performance.now();
    const dx = p.x - last.x, dy = p.y - last.y; moved += Math.abs(dx) + Math.abs(dy);
    rot = [rot[0] + dx * k, Math.max(-60, Math.min(60, rot[1] - dy * k))];
    vel = (dx * k) / Math.max(1, (now - last.t) / 16.7);
    last = { ...p, t: now };
  });
  const up = (e: PointerEvent) => {
    if (!dragging) return; dragging = false;
    if (moved < 6) { const p = pos(e); picked = hit(p.x, p.y); const sp = picked ? screen(picked) : [p.x, p.y]; onPick(picked, sp[0], sp[1]); }
    if (reduce) vel = 0;
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  resize(); raf = requestAnimationFrame(tick);
  return {
    clear: () => { picked = null; },
    // Turn the globe so this pin faces the reader, and hold it there until focus(null).
    focus: (p: Pin | null) => { focused = p; target = p ? [-p.lon, Math.max(-60, Math.min(60, -p.lat + 12))] : null; if (!p) vel = reduce ? 0 : 0.06; if (!raf) raf = requestAnimationFrame(tick); },
  };
}

// Rough centres for the regions our explainers use. Stories in one region spread a little so pins don't stack.
const REGIONS: Record<string, [number, number]> = {
  Europe: [12, 50], Africa: [20, 5], Americas: [-75, 5], 'North America': [-98, 40], 'United States': [-98, 39],
  Asia: [100, 33], 'Asia-Pacific': [130, 0], 'Middle East': [44, 29], 'South Asia': [78, 22], 'Latin America': [-60, -15], Oceania: [140, -25],
};
export function regionPoint(region: string, seed: string): [number, number] | null {
  const c = REGIONS[region]; if (!c) return null;
  let hsh = 0; for (const ch of seed) hsh = (hsh * 31 + ch.charCodeAt(0)) | 0;
  return [c[0] + ((hsh % 13) - 6) * 1.6, c[1] + (((hsh >> 4) % 9) - 4) * 1.4];
}
// Fan out stories that share a region so their pins never sit on top of each other.
const FAN: [number, number][] = [[0, 0], [11, 7], [-11, -6], [7, -11], [-8, 10], [15, -3]];
export function regionSpot(region: string, k: number): [number, number] | null {
  const c = REGIONS[region]; if (!c) return null;
  const f = FAN[k % FAN.length];
  return [c[0] + f[0], c[1] + f[1]];
}
