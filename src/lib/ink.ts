// Ink drawing: an illustration draws itself the way a person would draw it.
// Outlines grow along their own path in document order (the order the motif was drawn in),
// each fill washes in just behind its outline, and marks without an outline (shadows, dashes, text) settle in last.
// Elements start hidden by the `.ink-pending` class, which an inline script adds before first paint.
// Only compositor-cheap properties change per frame on a small SVG; everything is cleaned up afterwards.

const GEOM = 'path,rect,circle,ellipse,line,polyline,polygon,text';

export function inkDraw(host: HTMLElement): Promise<void> {
  const svg = host.querySelector('svg');
  host.classList.remove('ink-pending');
  if (!svg) return Promise.resolve();
  const bg = svg.firstElementChild;
  const els = [...svg.querySelectorAll<SVGGraphicsElement>(GEOM)].filter((el) => el !== bg);
  const n = els.length;
  if (!n) return Promise.resolve();
  const step = Math.min(55, 760 / n);
  const anims: Animation[] = [];
  const done: (() => void)[] = [];

  els.forEach((el, i) => {
    const cs = getComputedStyle(el);
    const delay = i * step;
    const stroked = cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0 && cs.strokeDasharray === 'none' && el.tagName !== 'text';
    let len = 0;
    if (stroked) { try { len = (el as unknown as SVGGeometryElement).getTotalLength(); } catch { len = 0; } }
    if (len > 0) {
      const dur = Math.max(260, Math.min(700, len * 1.3));
      // Start the dash a full stroke width before the path, so a round cap cannot show as a dot.
      const cap = parseFloat(cs.strokeWidth) + 1;
      el.style.strokeDasharray = `${len} ${len + cap * 2 + 60}`;
      anims.push(el.animate([{ strokeDashoffset: len + cap }, { strokeDashoffset: 0 }], { duration: dur, delay, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'backwards' }));
      if (cs.fill !== 'none') {
        const to = cs.fillOpacity || '1';
        anims.push(el.animate([{ fillOpacity: 0 }, { fillOpacity: to }], { duration: 380, delay: delay + dur * 0.55, easing: 'ease-out', fill: 'backwards' }));
      }
      done.push(() => { el.style.strokeDasharray = ''; });
    } else {
      const to = cs.opacity || '1';
      anims.push(el.animate([{ opacity: 0 }, { opacity: to }], { duration: 320, delay: delay + 200, easing: 'ease-out', fill: 'backwards' }));
    }
  });

  return Promise.all(anims.map((a) => a.finished)).catch(() => {}).then(() => {
    for (const f of done) f();
  });
}

/** Draw every `.ink-pending` illustration once, when most of it is on screen. */
export function inkWhenSeen() {
  const hosts = [...document.querySelectorAll<HTMLElement>('.ink-pending')];
  if (!hosts.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    for (const h of hosts) h.classList.remove('ink-pending');
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const host = e.target as HTMLElement;
      // A page transition may already have carried the finished picture here: then it stays as it is.
      if (host.classList.contains('ink-pending')) inkDraw(host);
    }
  }, { threshold: 0.4 });
  for (const h of hosts) io.observe(h);
}
