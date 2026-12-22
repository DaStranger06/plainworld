// The home print's touch: layers part as the pointer moves (nearer layers move more), the plate prints itself
// on arrival and again on "Print another", and a long quote steps down in size until it clears the hills.

export function startPrint(stage: HTMLElement) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layers = [...stage.querySelectorAll<HTMLElement | SVGGElement>('.pr-l, .hero-quote')];
  const depth = (el: Element) => Number((el as HTMLElement).dataset.depth ?? 0);
  // While the sun is being pulled the layers hold still: copies of them are on show (src/lib/sun-drag.ts).
  const held = () => stage.classList.contains('sun-moved');

  if (!still && matchMedia('(pointer: fine)').matches) {
    let raf = 0, x = 0, y = 0;
    stage.addEventListener('pointermove', (e) => {
      if (held()) return;
      const r = stage.getBoundingClientRect(); x = (e.clientX - r.left) / r.width - 0.5; y = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; for (const l of layers) (l as HTMLElement).style.transform = `translate(${(-x * depth(l)).toFixed(1)}px, ${(-y * depth(l) * 0.45).toFixed(1)}px)`; });
    });
    stage.addEventListener('pointerleave', () => { if (held()) return; for (const l of layers) (l as HTMLElement).style.transform = ''; });
  }

  // Phones tilt instead: a gentle shift with the device, only where the browser allows it without a prompt.
  if (!still && matchMedia('(pointer: coarse)').matches && 'DeviceOrientationEvent' in window && !(DeviceOrientationEvent as any).requestPermission) {
    addEventListener('deviceorientation', (e) => {
      if (e.gamma == null || e.beta == null || held()) return;
      const gx = Math.max(-1, Math.min(1, e.gamma / 30)), gy = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      for (const l of layers) (l as HTMLElement).style.transform = `translate(${(-gx * depth(l) * 0.6).toFixed(1)}px, ${(-gy * depth(l) * 0.3).toFixed(1)}px)`;
    });
  }

  fitQuote(stage);
  addEventListener('resize', () => fitQuote(stage));
  document.fonts?.ready.then(() => fitQuote(stage));
  if (!still) reprint(stage);
}

/** Print the plate again: every colour pass lands a little out of register and settles. */
export function reprint(stage: HTMLElement) {
  stage.classList.remove('printing'); void stage.offsetWidth; stage.classList.add('printing');
  setTimeout(() => stage.classList.remove('printing'), 1000);
}

/** Shrink the quote step by step until it ends above the near hills (54% down on wide screens, 60% on phones). */
export function fitQuote(stage: HTMLElement) {
  const p = stage.querySelector<HTMLElement>('.hero-quote p'); const copy = stage.querySelector<HTMLElement>('.hero-copy');
  if (!p || !copy) return;
  p.style.removeProperty('--qsize');
  const limit = stage.clientHeight * (innerWidth < 700 ? 0.6 : 0.54);
  let size = parseFloat(getComputedStyle(p).fontSize);
  for (let i = 0; i < 24 && copy.offsetTop + copy.offsetHeight > limit && size > 22; i++) { size *= 0.93; p.style.setProperty('--qsize', `${size.toFixed(1)}px`); }
}
