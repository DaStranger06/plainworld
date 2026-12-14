// Small physical answers to the pointer, site-wide (Hideout and Night Owl run their own rooms and opt out with data-native-scroll).
// - Magnetic: the Menu button and solid buttons lean toward a nearby pointer and spring back.
// - Picture parallax: a story's picture shifts a few pixels against the pointer while you hover it.
// - Paper lift: the torn cards on the front page tilt toward the pointer like a sheet picked up by one corner.
// Mouse and trackpad only; touch gets the press states in motion.css. All writes are transforms, once per frame.

const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function follow(el: HTMLElement, target: HTMLElement, fn: (x: number, y: number) => string) {
  let raf = 0, px = 0, py = 0;
  const paint = () => { raf = 0; target.style.transform = fn(px, py); };
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width - 0.5;
    py = (e.clientY - r.top) / r.height - 0.5;
    if (!raf) raf = requestAnimationFrame(paint);
  });
  el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); raf = 0; target.style.transform = ''; });
}

export function startFeel() {
  if (!fine || calm || document.body.hasAttribute('data-native-scroll')) return;
  for (const b of document.querySelectorAll<HTMLElement>('.menu-btn, .btn:not(.btn-line)')) {
    b.classList.add('magnet');
    follow(b, b, (x, y) => `translate(${(x * 7).toFixed(2)}px, ${(y * 6).toFixed(2)}px)`);
  }
  for (const s of document.querySelectorAll<HTMLElement>('.story')) {
    const svg = s.querySelector<HTMLElement>('.illo svg');
    if (svg) follow(s, svg, (x, y) => `scale(1.06) translate(${(-x * 10).toFixed(2)}px, ${(-y * 8).toFixed(2)}px)`);
  }
  for (const c of document.querySelectorAll<HTMLElement>('.fact-card, .alm.torn')) {
    c.classList.add('lift');
    follow(c, c, (x, y) => `perspective(900px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3.4).toFixed(2)}deg) translateY(-3px)`);
  }
}
