// Your pointer is a breeze in the room: curtains, palms and smoke lean away as it passes and swing back
// on a spring. Mark a thing with data-sway="top" (hangs from its top) or "bottom" (grows from its base).
// Uses the CSS `rotate` property, so it adds to any animation already on the element's transform.
export function initBreeze(room: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  type S = { el: SVGGraphicsElement; a: number; v: number; top: boolean };
  const items = new Map<Element, S>();
  for (const el of room.querySelectorAll<SVGGraphicsElement>('[data-sway]')) {
    const top = el.dataset.sway === 'top';
    el.style.transformBox = 'fill-box'; el.style.transformOrigin = top ? '50% 0' : '50% 100%';
    items.set(el, { el, a: 0, v: 0, top });
  }
  if (!items.size) return;
  let last: { x: number; t: number } | null = null; let raf = 0;
  const step = () => {
    let busy = false;
    for (const s of items.values()) {
      s.v += -s.a * 0.06 - s.v * 0.08; s.a += s.v; // a soft spring with some drag
      if (Math.abs(s.a) > 0.02 || Math.abs(s.v) > 0.02) busy = true; else { s.a = 0; s.v = 0; }
      s.el.style.rotate = `${s.a.toFixed(2)}deg`;
    }
    raf = busy ? requestAnimationFrame(step) : 0;
  };
  room.addEventListener('pointermove', (ev) => {
    const now = performance.now();
    if (last && now - last.t < 80) {
      const vx = (ev.clientX - last.x) / Math.max(8, now - last.t); // px per ms
      for (const s of items.values()) {
        if (!s.el.closest('.scene.active')) continue;
        const r = s.el.getBoundingClientRect(); const pad = 60;
        if (ev.clientX < r.left - pad || ev.clientX > r.right + pad || ev.clientY < r.top - pad || ev.clientY > r.bottom + pad) continue;
        // Hanging things swing away from the pointer's direction; rooted things bend with it.
        s.v += Math.max(-1.2, Math.min(1.2, vx * (s.top ? -0.9 : 0.9)));
      }
      if (!raf) raf = requestAnimationFrame(step);
    }
    last = { x: ev.clientX, t: now };
  }, { passive: true });
}
