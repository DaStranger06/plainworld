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
  const proj = geoOrthographic().clipAngle(90).precision(0.6);
  const path = geoPath(proj, ctx);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rot: [number, number] = [-10, -18]; // start over Europe and Africa
  let vel = reduce ? 0 : 0.06; // degrees per frame
  let dragging = false, last = { x: 0, y: 0, t: 0 }, w = 0, h = 0, r = 0, dpr = 1, hover: Pin | null = null, picked: Pin | null = null;
  let colors = { land: '', coast: '', grid: '', sea: '', pin: '', pinHead: '', rim: '' };
  const readColors = () => { colors = { land: css(canvas, '--g-land'), coast: css(canvas, '--g-coast'), grid: css(canvas, '--g-grid'), sea: css(canvas, '--g-sea'), pin: css(canvas, '--g-pin'), pinHead: css(canvas, '--g-pin-head'), rim: css(canvas, '--g-rim') }; };

  const resize = () => {
    const b = canvas.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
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
    // Pins: a needle standing out of the surface with a flag-like head; the hovered or picked one grows.
    for (const p of pins) {
      if (!visible(p)) continue;
      const [x, y] = screen(p);
      const dx = x - w / 2, dy = y - h / 2, len = Math.hypot(dx, dy) || 1;
      const out = 18 + (p === hover || p === picked ? 10 : 0);
      const hx = x + (dx / len) * out * 0.35, hy = y - out;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(hx, hy); ctx.strokeStyle = colors.pin; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y, 4, 2, 0, 0, Math.PI * 2); ctx.fillStyle = colors.pin; ctx.fill();
      const s = p === hover || p === picked ? 9 : 6.5;
      ctx.beginPath(); ctx.moveTo(hx, hy - s); ctx.lineTo(hx + s * 1.6, hy - s * 0.4); ctx.lineTo(hx, hy + s * 0.25); ctx.closePath();
      ctx.fillStyle = colors.pinHead; ctx.fill();
    }
  }

  const hit = (x: number, y: number) => {
    let best: Pin | null = null, bd = 26;
    for (const p of pins) { if (!visible(p)) continue; const [px, py] = screen(p); const d = Math.hypot(px - x, py - 14 - y); if (d < bd) { bd = d; best = p; } }
    return best;
  };

  let raf = 0, running = true;
  const tick = () => {
    if (!dragging) { rot[0] += vel; if (Math.abs(vel) > 0.06) vel *= 0.95; else if (!reduce) vel = vel < 0 ? -0.06 : 0.06; }
    draw();
    raf = running ? requestAnimationFrame(tick) : 0;
  };
  const io = new IntersectionObserver(([e]) => { running = e.isIntersecting && !document.hidden; if (running && !raf) raf = requestAnimationFrame(tick); });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running && !raf) raf = requestAnimationFrame(tick); });

  const pos = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  let moved = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; const p = pos(e); last = { ...p, t: performance.now() }; canvas.setPointerCapture(e.pointerId); vel = 0; });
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
  return { clear: () => { picked = null; } };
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
