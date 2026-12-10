// Things to play with in the Nook's rooms (/calm/): skip stones on the lake, rake a sand garden,
// draw on the train's misty window, count sheep, a to-do note, a three-good-things journal, a phone
// to turn face down and a shelf to pull a guide from. Everything stays in this browser.
import type { Engine } from './calm-audio';

type Ctx = {
  room: HTMLElement;
  engine: () => Promise<Engine>;
  chip: (text: string, ms?: number) => void;
  press: (el: Element, go: (ev?: Event) => void) => void;
  base: string;
};

const NS = 'http://www.w3.org/2000/svg';
const svgEl = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
};
// Screen point to the scene's own 960 x 540 drawing units.
const toSvg = (svg: SVGSVGElement, x: number, y: number) => {
  const m = svg.getScreenCTM(); if (!m) return { x: 480, y: 400 };
  const p = new DOMPoint(x, y).matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
};
const store = {
  get<T>(k: string, d: T): T { try { return JSON.parse(localStorage.getItem(k) || '') ?? d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const today = () => new Date().toLocaleDateString('en-CA');

export function initToys(ctx: Ctx) {
  const { room, engine, chip, press } = ctx;

  // ---- Sheet: a card over the room ----
  const sheet = document.getElementById('sheet')!; const card = document.getElementById('sheet-card')!;
  let onClose: (() => void) | null = null;
  const closeSheet = () => { if (sheet.hidden) return; sheet.hidden = true; card.className = 'sheet-card'; card.innerHTML = ''; onClose?.(); onClose = null; };
  const openSheet = (build: (c: HTMLElement) => void, wide = false, close?: () => void) => {
    closeSheet(); card.className = wide ? 'sheet-card wide' : 'sheet-card'; build(card); sheet.hidden = false; onClose = close ?? null;
    (card.querySelector('input, button') as HTMLElement | null)?.focus({ preventScroll: true });
  };
  sheet.addEventListener('click', (ev) => { if (ev.target === sheet) closeSheet(); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeSheet(); });
  // Changing rooms closes the card.
  new MutationObserver(closeSheet).observe(room, { attributes: true, attributeFilter: ['data-room'] });
  const btn = (label: string, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls; return b; };

  // A drag that started on a drawable thing must not also count as a tap.
  let swallow = false;
  room.addEventListener('click', (ev) => { if (swallow) { ev.stopPropagation(); ev.preventDefault(); swallow = false; } }, true);

  // ---- Lakeside: skip a stone from the deck to where you tapped ----
  const splash = document.getElementById('lk-splash') as SVGGElement | null;
  const lake = document.querySelector<SVGGElement>('[data-toy="skip"]');
  let best = store.get<number>('pw-skips', 0);
  if (lake && splash) {
    const svg = lake.ownerSVGElement!;
    press(lake, async (ev) => {
      const me = ev as MouseEvent | undefined;
      let target = me && me.clientX ? toSvg(svg, me.clientX, me.clientY) : { x: 480 + (Math.random() - 0.5) * 300, y: 380 };
      target = { x: Math.max(40, Math.min(920, target.x)), y: Math.max(330, Math.min(500, target.y)) };
      const e = await engine();
      // Most throws skip 2 to 5 times; now and then a great one.
      const r = Math.random(); const skips = r < 0.08 ? 1 : r < 0.75 ? 2 + Math.floor(Math.random() * 4) : 6 + Math.floor(Math.random() * 5);
      const start = { x: 480, y: 540 };
      const dir = { x: target.x - start.x, y: target.y - start.y }; const len = Math.hypot(dir.x, dir.y) || 1;
      const ux = dir.x / len, uy = dir.y / len;
      let p = { ...target }; let step = Math.min(120, len * 0.55); let t = 0;
      const stone = svgEl('ellipse', { class: 'stone', rx: 5, ry: 3, cx: 0, cy: 0 }); splash.append(stone);
      const frames: Keyframe[] = []; const times: number[] = []; let prev = start; let at = 0;
      const pts: { x: number; y: number; t: number; s: number }[] = [];
      for (let i = 0; i < skips; i++) {
        const s = Math.max(0.35, (p.y - 300) / 220); // further away = smaller
        const dur = i === 0 ? 420 : Math.max(120, 300 * Math.pow(0.82, i));
        at += dur; pts.push({ ...p, t: at, s });
        prev = p; p = { x: p.x + ux * step, y: Math.max(305, p.y + uy * step) }; step *= 0.72;
        if (p.y <= 306) break;
      }
      // The stone's flight: little arcs between bounces.
      prev = start; let last = 0;
      for (const q of [{ ...start, t: 0, s: 1.4 }, ...pts]) {
        if (q.t === 0) { frames.push({ transform: `translate(${start.x}px,${start.y}px) scale(1.4)`, offset: 0 }); continue; }
        const mid = { x: (prev.x + q.x) / 2, y: (prev.y + q.y) / 2 - (q.t - last) * 0.12 };
        frames.push({ transform: `translate(${mid.x}px,${mid.y}px) scale(${q.s})`, offset: (last + (q.t - last) / 2) / at });
        frames.push({ transform: `translate(${q.x}px,${q.y}px) scale(${q.s})`, offset: q.t / at });
        prev = q; last = q.t;
      }
      stone.animate(frames, { duration: at, easing: 'linear', fill: 'forwards' }).finished.then(() => stone.remove());
      const t0 = e.ctx.currentTime;
      pts.forEach((q, i) => {
        setTimeout(() => {
          const ring = svgEl('ellipse', { cx: q.x, cy: q.y, rx: 16 * q.s, ry: 4 * q.s }); splash.append(ring);
          ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = '50% 50%';
          ring.animate([{ transform: 'scale(.3)', opacity: 0.9 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 1800, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => ring.remove());
        }, q.t);
        const tt = t0 + q.t / 1000; const last = i === pts.length - 1;
        e.tone(tt, last ? 320 : 700 + i * 60, last ? 0.25 : 0.08, last ? 0.05 : 0.025 * q.s, e.master, 'sine', 0.002);
        e.burst(tt, last ? 0.35 : 0.08, last ? 0.05 : 0.025, 'bandpass', last ? 900 : 2400, 1.2, e.master, (q.x - 480) / 600, 'pink');
      });
      setTimeout(() => {
        const n = pts.length; const rec = n > best; if (rec) { best = n; store.set('pw-skips', best); }
        chip(n === 1 ? 'Plop. 1 skip' : `${n} skips${rec && n > 2 ? ' · your best' : best > n ? ` · best ${best}` : ''}`, 3500);
      }, at + 150);
      t = at; void t;
    });
  }

  // ---- Peace: rake a sand garden ----
  const sandTray = document.querySelector('[data-toy="sand"]');
  if (sandTray) press(sandTray, () => openSheet((c) => {
    const svg = svgEl('svg', { viewBox: '0 0 960 540', class: 'sand-svg', preserveAspectRatio: 'xMidYMid slice', role: 'img', 'aria-label': 'Sand garden. Drag to rake.' });
    const defs = svgEl('defs'); const pat = svgEl('pattern', { id: 'grain', width: 6, height: 6, patternUnits: 'userSpaceOnUse' });
    pat.append(svgEl('rect', { width: 6, height: 6, fill: '#e8dcc0' }), svgEl('circle', { cx: 1, cy: 2, r: 0.6, fill: '#d6c7a4' }), svgEl('circle', { cx: 4, cy: 5, r: 0.5, fill: '#f3ead6' }));
    defs.append(pat); svg.append(defs, svgEl('rect', { width: 960, height: 540, fill: 'url(#grain)' }));
    const lines = svgEl('g'); svg.append(lines);
    const rocks = svgEl('g');
    for (const [x, y, r] of [[300, 220, 46], [640, 330, 32], [700, 160, 20]]) {
      rocks.append(svgEl('ellipse', { cx: x + 4, cy: y + r * 0.55, rx: r * 1.1, ry: r * 0.35, fill: '#cdbd98' }),
        svgEl('path', { d: `M${x - r} ${y + r * 0.4}c0-${r * 0.9} ${r * 0.5}-${r * 1.2} ${r}-${r * 1.2}s${r} ${r * 0.4} ${r} ${r * 1.2}c0 ${r * 0.3}-${r * 0.6} ${r * 0.45}-${r} ${r * 0.45}s-${r}-${r * 0.15}-${r}-${r * 0.45}z`, fill: '#7d766c', stroke: '#4b463f', 'stroke-width': 3 }));
    }
    svg.append(rocks);
    const bar = document.createElement('div'); bar.className = 'sand-bar';
    const tines = document.createElement('div'); tines.className = 'tines';
    let nT = 5;
    const tb = [3, 5, 9].map((n) => { const b = btn(`${n} tines`); b.setAttribute('aria-pressed', String(n === nT)); b.onclick = () => { nT = n; tb.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }; return b; });
    tines.append(...tb);
    const right = document.createElement('div'); right.className = 'tines';
    const smooth = btn('Smooth'); smooth.onclick = () => { lines.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700 }).finished.then(() => lines.replaceChildren()); };
    const done = btn('Done'); done.onclick = closeSheet;
    right.append(smooth, done); bar.append(tines, right);
    c.append(svg, bar);
    // Each stroke: the rake's tines as parallel grooves, each a shadow line and a lit edge.
    let pts: { x: number; y: number }[] = []; let paths: SVGPathElement[] = []; let lastSound = 0;
    const draw = () => {
      const gap = nT > 5 ? 9 : 13; const half = (nT - 1) / 2;
      paths.forEach((p, k) => {
        const off = (Math.floor(k / 2) - half) * gap + (k % 2 ? 2 : 0);
        let d = '';
        pts.forEach((q, i) => {
          const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)];
          let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
          d += `${i ? 'L' : 'M'}${(q.x + nx * off).toFixed(1)} ${(q.y + ny * off).toFixed(1)}`;
        });
        p.setAttribute('d', d);
      });
    };
    svg.addEventListener('pointerdown', async (ev) => {
      svg.setPointerCapture(ev.pointerId); pts = [toSvg(svg as SVGSVGElement, ev.clientX, ev.clientY)];
      paths = [];
      for (let k = 0; k < nT; k++) {
        paths.push(lines.appendChild(svgEl('path', { fill: 'none', stroke: '#c4b28a', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) as SVGPathElement);
        paths.push(lines.appendChild(svgEl('path', { fill: 'none', stroke: '#f6eedb', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) as SVGPathElement);
      }
      await engine();
    });
    svg.addEventListener('pointermove', async (ev) => {
      if (!paths.length) return;
      const q = toSvg(svg as SVGSVGElement, ev.clientX, ev.clientY); const l = pts[pts.length - 1];
      const dist = Math.hypot(q.x - l.x, q.y - l.y); if (dist < 4) return;
      pts.push(q); if (pts.length > 600) pts.shift(); draw();
      const now = performance.now();
      if (now - lastSound > 70) { lastSound = now; const e = await engine(); e.burst(e.ctx.currentTime, 0.12, Math.min(0.035, 0.008 + dist / 900), 'bandpass', 1800 + Math.random() * 1500, 0.9, e.master, (q.x - 480) / 700, 'pink', 0.02); }
    });
    const end = () => { paths = []; pts = []; };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  }, true));

  // ---- Night train: draw on the misty glass ----
  const fog = document.querySelector<SVGRectElement>('[data-draw="fog"]');
  const fogLines = document.getElementById('tr-fog-lines');
  if (fog && fogLines) {
    const svg = fog.ownerSVGElement!;
    let path: SVGPathElement | null = null; let d = ''; let start = { x: 0, y: 0 }; let moved = false;
    fog.addEventListener('pointerdown', (ev) => {
      fog.setPointerCapture(ev.pointerId); start = toSvg(svg, ev.clientX, ev.clientY); moved = false; d = `M${start.x.toFixed(1)} ${start.y.toFixed(1)}`; path = null;
    });
    fog.addEventListener('pointermove', (ev) => {
      if (!fog.hasPointerCapture(ev.pointerId)) return;
      const q = toSvg(svg, ev.clientX, ev.clientY);
      if (!moved && Math.hypot(q.x - start.x, q.y - start.y) < 6) return;
      if (!path) { moved = true; path = fogLines.appendChild(svgEl('path')) as SVGPathElement; }
      d += `L${q.x.toFixed(1)} ${q.y.toFixed(1)}`; path.setAttribute('d', d);
    });
    const end = () => {
      if (moved) swallow = true;
      const p = path; path = null;
      // The glass mists over again, slowly.
      if (p) p.animate([{ strokeOpacity: 1 }, { strokeOpacity: 1, offset: 0.25 }, { strokeOpacity: 0 }], { duration: 40000, fill: 'forwards' }).finished.then(() => p.remove());
    };
    fog.addEventListener('pointerup', end); fog.addEventListener('pointercancel', end);
  }

  // ---- Sleep: count sheep ----
  const sheep = document.getElementById('sl-sheep');
  const pillow = document.querySelector('[data-toy="sheep"]');
  let counted = 0; let hopping = false;
  if (sheep && pillow) press(pillow, async () => {
    if (hopping) return; hopping = true; counted++;
    const e = await engine();
    const y = 498; const k = (x: number, yy: number, r = 0) => `translate(${x}px,${yy}px) rotate(${r}deg)`;
    sheep.style.opacity = '1';
    const a = sheep.animate([
      { transform: k(-60, y), offset: 0 }, { transform: k(250, y - 4), offset: 0.33 }, { transform: k(300, y - 30, -10), offset: 0.38 },
      { transform: k(360, 404, -4), offset: 0.47 }, { transform: k(420, y - 30, 10), offset: 0.56 }, { transform: k(460, y), offset: 0.62 }, { transform: k(1030, y - 4), offset: 1 },
    ], { duration: 4200, easing: 'linear' });
    setTimeout(() => { e.tone(e.ctx.currentTime, 392, 0.18, 0.04, e.master, 'triangle', 0.01); e.tone(e.ctx.currentTime + 0.12, 523, 0.3, 0.035, e.master, 'triangle', 0.01); }, 1500);
    chip(counted === 1 ? '1 sheep' : `${counted} sheep`, 5000);
    await a.finished; sheep.style.opacity = '0'; hopping = false;
  });

  // ---- Study: a to-do note ----
  const noteEl = document.querySelector('[data-toy="notes"]');
  if (noteEl) press(noteEl, () => openSheet((c) => {
    type N = { t: string; d: boolean };
    let notes = store.get<N[]>('pw-notes', []);
    const h = document.createElement('h3'); h.textContent = 'To do';
    const list = document.createElement('div');
    const save = () => store.set('pw-notes', notes.filter((n) => n.t.trim()));
    const render = () => {
      list.replaceChildren();
      const rows = [...notes, { t: '', d: false }].slice(0, 7);
      rows.forEach((n, i) => {
        const row = document.createElement('div'); row.className = 'srow' + (n.d ? ' done' : '');
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = n.d; cb.disabled = !n.t; cb.setAttribute('aria-label', 'Done');
        const tx = document.createElement('input'); tx.type = 'text'; tx.value = n.t; tx.maxLength = 80; tx.placeholder = i === 0 ? 'One thing to do' : 'Another'; tx.setAttribute('aria-label', 'Task');
        cb.onchange = async () => { notes[i].d = cb.checked; row.classList.toggle('done', cb.checked); save(); if (cb.checked) { const e = await engine(); e.chime(660, 0.05); } };
        tx.oninput = () => { if (i >= notes.length) { notes.push({ t: tx.value, d: false }); render(); (list.querySelectorAll<HTMLInputElement>('input[type="text"]')[i]).focus(); } else notes[i].t = tx.value; cb.disabled = !tx.value; save(); };
        row.append(cb, tx); list.append(row);
      });
    };
    render();
    const acts = document.createElement('div'); acts.className = 'acts';
    const clr = btn('Clear done'); clr.onclick = () => { notes = notes.filter((n) => !n.d); save(); render(); };
    const ok = btn('Done', 'main'); ok.onclick = closeSheet;
    acts.append(clr, ok);
    const meta = document.createElement('p'); meta.className = 'meta'; meta.textContent = 'Kept on this device only.';
    c.append(h, list, acts, meta);
  }));

  // ---- Study: pull a book off the shelf ----
  const shelf = document.querySelector('[data-toy="book"]');
  const SHELF = JSON.parse(document.getElementById('shelf-data')?.textContent || '[]') as { t: string; u: string }[];
  let lastBook = -1;
  if (shelf && SHELF.length) press(shelf, async () => {
    const books = [...shelf.querySelectorAll<SVGRectElement>('.st-book')];
    const b = books[Math.floor(Math.random() * books.length)];
    books.forEach((x) => x.classList.remove('out')); b.style.transformBox = 'fill-box'; b.classList.add('out');
    setTimeout(() => b.classList.remove('out'), 2200);
    const e = await engine(); e.burst(e.ctx.currentTime, 0.15, 0.03, 'bandpass', 2500, 0.8, e.master, 0.3, 'pink');
    let i = Math.floor(Math.random() * SHELF.length); if (i === lastBook) i = (i + 1) % SHELF.length; lastBook = i;
    const g = SHELF[i];
    openSheet((c) => {
      const h = document.createElement('h3'); h.textContent = g.t;
      const acts = document.createElement('div'); acts.className = 'acts';
      const another = btn('Another'); another.onclick = () => (shelf as HTMLElement).dispatchEvent(new MouseEvent('click'));
      const read = document.createElement('a'); read.href = ctx.base + g.u; read.textContent = 'Read it'; read.className = 'main';
      read.setAttribute('style', 'display:inline-flex;align-items:center;font:600 .9rem/1 var(--sans);min-height:38px;padding:.5rem .9rem;border-radius:999px;background:#2b2520;color:#fff8e0;text-decoration:none');
      acts.append(another, read); c.append(h, acts);
    });
  });

  // ---- Unwind: three good things ----
  const journal = document.querySelector('[data-toy="journal"]');
  if (journal) press(journal, () => openSheet((c) => {
    const all = store.get<Record<string, string[]>>('pw-journal', {});
    const day = today(); const entry = [...(all[day] || []), '', '', ''].slice(0, 3);
    const h = document.createElement('h3'); h.textContent = 'Three good things today';
    const fields = entry.map((v, i) => {
      const row = document.createElement('div'); row.className = 'srow';
      const n = document.createElement('span'); n.textContent = `${i + 1}.`; n.style.cssText = 'font:600 .95rem/1 var(--sans);width:1.2rem;color:#7a6d5c';
      const tx = document.createElement('input'); tx.type = 'text'; tx.value = v; tx.maxLength = 120; tx.setAttribute('aria-label', `Good thing ${i + 1}`);
      tx.placeholder = ['A small win', 'Someone who helped', 'Something nice you noticed'][i];
      row.append(n, tx); c.append(row); return tx;
    });
    c.prepend(h);
    const days = Object.keys(all).filter((k) => all[k].some((x) => x.trim()));
    const meta = document.createElement('p'); meta.className = 'meta';
    meta.textContent = days.length ? `${days.length} ${days.length === 1 ? 'day' : 'days'} written · kept on this device only` : 'Kept on this device only.';
    const save = () => { all[day] = fields.map((f) => f.value.trim()); if (!all[day].some(Boolean)) delete all[day]; store.set('pw-journal', all); };
    fields.forEach((f) => f.addEventListener('input', save));
    const acts = document.createElement('div'); acts.className = 'acts';
    const ok = btn('Done', 'main'); ok.onclick = async () => { save(); closeSheet(); if (fields.some((f) => f.value.trim())) { const e = await engine(); e.chime(528, 0.06); chip('Saved. Good day.', 3000); } };
    acts.append(ok); c.append(acts, meta);
  }));

  // ---- Unwind: turn the phone face down ----
  const phone = document.querySelector<HTMLElement>('[data-toy="phone"]');
  if (phone) press(phone, async () => {
    const down = phone.getAttribute('aria-pressed') !== 'true';
    phone.setAttribute('aria-pressed', String(down)); phone.setAttribute('aria-label', down ? 'Pick the phone up' : 'Put the phone face down');
    const e = await engine(); e.tone(e.ctx.currentTime, down ? 140 : 220, 0.12, 0.06, e.master, 'sine', 0.003);
    chip(down ? 'Phone down' : 'Phone up', 2500);
  });

  return { closeSheet };
}
