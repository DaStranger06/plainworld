// Sitting down in a Hideout room: tap the chair and the view moves in closer; Stand up, or Escape, moves back.
// Each room gives its own two framings, [x, y, width, height] in scene units, which may differ on phones.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const phone = matchMedia('(max-width: 600px) and (orientation: portrait)');
type Seat = { room: HTMLElement; id: string; scene: SVGSVGElement; chair: SVGElement; press: (el: Element, go: () => void) => void; whole: () => number[]; near: () => number[]; onSit?: () => void };

export function initSeat({ room, id, scene, chair, press, whole, near, onSit }: Seat) {
  const here = () => room.dataset.room === id; const stand = document.getElementById('stand-up')!;
  let view = whole(); let run = 0; let down = false;
  const look = (to: number[], ms = 1500) => {
    const me = ++run; const from = view; const t0 = performance.now(); if (calm.matches) ms = 0;
    const f = (t: number) => {
      if (me !== run) return; const k = ms ? Math.max(0, Math.min(1, (t - t0) / ms)) : 1; const q = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      view = from.map((v, i) => v + (to[i] - v) * q); scene.setAttribute('viewBox', view.map((v) => v.toFixed(2)).join(' ')); if (k < 1) requestAnimationFrame(f);
    }; f(t0);
  };
  const rise = (ms = 1200) => { if (!down) return; down = false; room.classList.remove('seated'); look(whole(), ms); };
  press(chair, () => { down = true; room.classList.add('seated'); look(near()); stand.focus({ preventScroll: true }); onSit?.(); });
  stand.addEventListener('click', (ev) => { if (!here()) return; ev.stopPropagation(); rise(); chair.focus({ preventScroll: true }); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') rise(); });
  look(whole(), 0); phone.addEventListener('change', () => look(down ? near() : whole(), 0));
  return { rise };
}
