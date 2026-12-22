// Press-and-drag for things in the Hideout's rooms, by mouse, pen or finger. A drag never also counts as a
// tap: the click that follows it is swallowed, and only that one. Nothing here reacts to a hovering pointer.
export type P = { x: number; y: number };
export type Drag = { start?: (p: P, ev: PointerEvent) => void; move?: (p: P, d: P, ev: PointerEvent) => void; end?: (p: P, v: P) => void };

let swallow = false;
export function initDrag(room: HTMLElement) {
  room.addEventListener('pointerdown', () => { swallow = false; }, true);
  room.addEventListener('click', (ev) => { if (swallow) { ev.stopPropagation(); ev.preventDefault(); swallow = false; } }, true);
  room.addEventListener('keydown', () => { swallow = false; }, true); // a drag by finger sends no click, so the next key press must count
  // While you hold something on a touch screen, the page behind it stays put. Browsers ignore touch-action
  // on parts of an SVG, so the room itself listens. data-draw="scroll" (the open water) still scrolls the page.
  let held = false; const opt = { passive: false } as const;
  room.addEventListener('touchstart', (ev) => { const d = (ev.target as Element).closest('[data-draw]'); held = !!d && d.getAttribute('data-draw') !== 'scroll'; }, opt);
  room.addEventListener('touchmove', (ev) => { if (held && ev.cancelable) ev.preventDefault(); }, opt);
}

/** Screen point to the scene's own 960 x 540 drawing units. */
export function toScene(svg: SVGSVGElement, x: number, y: number): P {
  const m = svg.getScreenCTM(); if (!m) return { x: 480, y: 400 };
  const p = new DOMPoint(x, y).matrixTransform(m.inverse()); return { x: p.x, y: p.y };
}

/** Points come in scene units; the speed given to end() is in scene units per millisecond. */
export function onDrag(el: SVGElement, h: Drag) {
  const svg = el.ownerSVGElement!; let id = -1; let from = { x: 0, y: 0 }; let on = false; let trail: (P & { t: number })[] = [];
  el.addEventListener('pointerdown', (ev) => { if (ev.button || id !== -1) return; id = ev.pointerId; from = { x: ev.clientX, y: ev.clientY }; on = false; trail = []; });
  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== id) return;
    if (!on) {
      if (Math.hypot(ev.clientX - from.x, ev.clientY - from.y) < 6) return;
      on = true; try { el.setPointerCapture(id); } catch {}
      const p = toScene(svg, from.x, from.y); trail.push({ ...p, t: ev.timeStamp }); h.start?.(p, ev);
    }
    const p = toScene(svg, ev.clientX, ev.clientY); const l = trail[trail.length - 1];
    trail.push({ ...p, t: ev.timeStamp }); while (trail.length > 2 && ev.timeStamp - trail[0].t > 90) trail.shift();
    h.move?.(p, { x: p.x - l.x, y: p.y - l.y }, ev);
  };
  const end = (ev: PointerEvent) => {
    if (ev.pointerId !== id) return; id = -1; if (!on) return; on = false; swallow = ev.type === 'pointerup';
    const a = trail[0], b = trail[trail.length - 1]; const dt = ev.timeStamp - a.t;
    // Held still before letting go = no throw.
    const still = ev.timeStamp - b.t > 90 || ev.type !== 'pointerup' || dt < 1;
    h.end?.({ x: b.x, y: b.y }, still ? { x: 0, y: 0 } : { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt });
  };
  // On the window until captured, so a quick flick off a small thing still counts.
  addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
}
