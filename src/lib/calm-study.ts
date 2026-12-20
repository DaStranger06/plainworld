// The Study in the Nook (/calm/): a to-do list you can always see (on the sticky note in the room and
// on the desk under it), and a bookshelf whose books open right there in the room as a paged book,
// so reading never takes you away from the rain and the music. Everything stays in this browser.
import type { Engine } from './calm-audio';
import { toggleItem, hasItem } from './reader';

type Ctx = {
  room: HTMLElement;
  engine: () => Promise<Engine>;
  chip: (text: string, ms?: number) => void;
  press: (el: Element, go: (ev?: Event) => void) => void;
  base: string;
  openSheet: (build: (c: HTMLElement) => void, wide?: boolean, close?: () => void) => void;
  closeSheet: () => void;
};
type Task = { t: string; d: boolean };
type Book = { t: string; u: string; d: string; cat: string; c: string };

const NS = 'http://www.w3.org/2000/svg';
const store = {
  get<T>(k: string, d: T): T { try { return JSON.parse(localStorage.getItem(k) || '') ?? d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { cls?: string } = {}) => {
  const { cls, ...rest } = props; const e = Object.assign(document.createElement(tag), rest); if (cls) e.className = cls; return e;
};
const MAX = 8;

export function initStudy(ctx: Ctx) {
  const { room, engine, chip, press, openSheet, closeSheet } = ctx;
  const panel = document.getElementById('desk-panel');
  if (!panel) return;
  const showPanel = () => { panel.hidden = room.dataset.room !== 'study'; };
  new MutationObserver(showPanel).observe(room, { attributes: true, attributeFilter: ['data-room'] });
  showPanel();

  // ---------- To do ----------
  let tasks = store.get<Task[]>('pw-notes', []).filter((n) => n && n.t && n.t.trim()).slice(0, MAX);
  const list = document.getElementById('todo-list')!;
  const form = document.getElementById('todo-add') as HTMLFormElement;
  const input = document.getElementById('todo-new') as HTMLInputElement;
  const clear = document.getElementById('todo-clear')!;
  const noteText = document.getElementById('st-note-text');
  const save = () => store.set('pw-notes', tasks);

  // The sticky note in the room shows the first few tasks in handwriting-ish italics.
  const paintNote = () => {
    if (!noteText) return;
    noteText.replaceChildren();
    const fit = (s: string) => (s.length > 15 ? s.slice(0, 14).trimEnd() + '…' : s);
    const open = tasks.filter((x) => !x.d); const done = tasks.filter((x) => x.d);
    const rows = [...open, ...done].slice(0, 5);
    if (!rows.length) rows.push({ t: '', d: false });
    rows.forEach((x, i) => {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', '446'); t.setAttribute('y', String(166 + i * 21));
      if (!x.t) { t.textContent = 'Tap to write'; t.setAttribute('class', 'empty'); }
      else { t.textContent = `${x.d ? '✓' : '·'} ${fit(x.t)}`; if (x.d) t.setAttribute('class', 'done'); }
      noteText.append(t);
    });
    const more = tasks.length - rows.length;
    if (more > 0) { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', '446'); t.setAttribute('y', String(166 + rows.length * 21)); t.setAttribute('class', 'empty'); t.textContent = `+${more} more`; noteText.append(t); }
  };

  const render = () => {
    list.replaceChildren();
    tasks.forEach((x, i) => {
      const li = el('li', { cls: x.d ? 'done' : '' });
      const lab = el('label');
      const cb = el('input', { type: 'checkbox', checked: x.d });
      const tx = el('span', { textContent: x.t });
      cb.addEventListener('change', async () => {
        tasks[i].d = cb.checked; save(); render();
        if (cb.checked) {
          const e = await engine(); e.burst(e.ctx.currentTime, 0.12, 0.05, 'bandpass', 3200, 1.2, e.master, 0.2, 'pink');
          if (tasks.every((n) => n.d)) chip('All done. Nice work.', 3500);
        }
      });
      lab.append(cb, tx);
      const del = el('button', { type: 'button', textContent: '×', cls: 'todo-del' });
      del.setAttribute('aria-label', `Remove "${x.t}"`);
      del.addEventListener('click', () => { tasks.splice(i, 1); save(); render(); input.focus(); });
      li.append(lab, del); list.append(li);
    });
    if (!tasks.length) list.append(el('li', { cls: 'todo-empty', textContent: 'Nothing yet. What is one thing you want to finish?' }));
    clear.hidden = !tasks.some((x) => x.d);
    input.disabled = tasks.length >= MAX; input.placeholder = tasks.length >= MAX ? 'The note is full' : 'Add a task';
    paintNote();
  };
  form.addEventListener('submit', (ev) => {
    ev.preventDefault(); const t = input.value.trim(); if (!t || tasks.length >= MAX) return;
    tasks.push({ t, d: false }); input.value = ''; save(); render();
  });
  clear.addEventListener('click', () => { tasks = tasks.filter((x) => !x.d); save(); render(); });
  render();
  // Tapping the note in the room takes you to the list.
  const noteEl = document.querySelector('[data-toy="notes"]');
  if (noteEl) press(noteEl, () => { panel.hidden = false; panel.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => input.focus({ preventScroll: true }), 350); });
  // Keep the note in step if another tab changes the list.
  addEventListener('storage', (ev) => { if (ev.key === 'pw-notes') { tasks = store.get<Task[]>('pw-notes', []); render(); } });

  // ---------- Bookshelf ----------
  const SHELF = JSON.parse(document.getElementById('shelf-data')?.textContent || '[]') as Book[];
  if (!SHELF.length) return;
  const readNow = document.getElementById('read-now')!;
  type Place = { u: string; f: number };
  let place = store.get<Place | null>('pw-book', null);
  const paintReading = () => {
    readNow.replaceChildren();
    const b = place && SHELF.find((x) => x.u === place!.u);
    if (!b) { readNow.append(el('p', { cls: 'read-none', textContent: `${SHELF.length} beginner guides on the shelf. They open here, so the room keeps playing.` })); return; }
    const btn = el('button', { type: 'button', cls: 'read-cont' });
    btn.append(el('span', { cls: 'read-k', textContent: place!.f >= 0.99 ? 'Finished' : `Continue · ${Math.round(place!.f * 100)}% read` }), el('span', { cls: 'read-t', textContent: b.t }));
    btn.addEventListener('click', () => openBook(b));
    readNow.append(btn);
  };
  paintReading();

  const cache = new Map<string, DocumentFragment>();
  const load = async (b: Book): Promise<DocumentFragment> => {
    if (cache.has(b.u)) return cache.get(b.u)!.cloneNode(true) as DocumentFragment;
    const res = await fetch(ctx.base + b.u); if (!res.ok) throw new Error(String(res.status));
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const frag = document.createDocumentFragment();
    const learn = doc.querySelector('.takeaways'); if (learn) frag.append(learn);
    const safety = doc.querySelector('.safety'); if (safety) frag.append(safety);
    const prose = doc.querySelector('article.prose'); if (!prose) throw new Error('no text');
    prose.querySelectorAll('script, style, iframe, form, button, [data-tools]').forEach((n) => n.remove());
    prose.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    frag.append(...prose.childNodes);
    cache.set(b.u, frag.cloneNode(true) as DocumentFragment);
    return frag;
  };

  const turnSound = async () => { const e = await engine(); e.burst(e.ctx.currentTime, 0.22, 0.035, 'bandpass', 2600, 0.7, e.master, 0.3, 'pink', 0.04); };
  let last = -1;
  const pickRandom = () => { let i = Math.floor(Math.random() * SHELF.length); if (i === last) i = (i + 1) % SHELF.length; last = i; return SHELF[i]; };

  // The shelf as a list, grouped by subject.
  const openShelf = () => openSheet((c) => {
    c.classList.add('book-card');
    const top = el('div', { cls: 'book-top' });
    top.append(el('p', { cls: 'book-title', textContent: 'The shelf' }), closeBtn());
    const scroller = el('div', { cls: 'shelf-list' });
    let cur = '';
    let ul: HTMLUListElement | null = null;
    for (const b of SHELF) {
      if (b.c !== cur) { cur = b.c; scroller.append(el('h3', { textContent: cur })); ul = el('ul'); scroller.append(ul); }
      const li = el('li'); const btn = el('button', { type: 'button' });
      btn.append(el('span', { cls: 'sl-t', textContent: b.t }), el('span', { cls: 'sl-d', textContent: b.d }));
      if (hasItem('learned', b.u)) btn.classList.add('learned');
      btn.addEventListener('click', () => openBook(b));
      li.append(btn); ul!.append(li);
    }
    c.append(top, scroller);
  }, true);

  const closeBtn = () => { const x = el('button', { type: 'button', cls: 'book-x', textContent: 'Close' }); x.addEventListener('click', closeSheet); return x; };

  // One book, in pages: the guide's text flows into columns the size of the page, and turning a page
  // slides the row of columns along by one page (two side by side on wide screens).
  const openBook = (b: Book) => {
    let page = 0; let pages = 1; let step = 0; let ro: ResizeObserver | null = null;
    const keys = (ev: KeyboardEvent) => { if (ev.key === 'ArrowRight') go(page + 1); else if (ev.key === 'ArrowLeft') go(page - 1); };
    let flow: HTMLElement; let view: HTMLElement; let count: HTMLElement; let prev: HTMLButtonElement; let next: HTMLButtonElement;
    const savePlace = () => { place = { u: b.u, f: pages > 1 ? page / (pages - 1) : 1 }; store.set('pw-book', place); paintReading(); };
    const go = (p: number, quiet = false) => {
      p = Math.max(0, Math.min(pages - 1, p));
      if (p !== page && !quiet) turnSound();
      page = p; flow.style.transform = `translateX(${-page * step}px)`;
      count.textContent = `${page + 1} of ${pages}`; prev.disabled = page === 0; next.disabled = page === pages - 1;
      savePlace();
      if (page === pages - 1) finishBox.hidden = false;
    };
    const finishBox = el('div', { cls: 'book-end' });
    const layout = (keepFrac = true) => {
      const f = keepFrac && pages > 1 ? page / (pages - 1) : (place && place.u === b.u ? place.f : 0);
      const w = view.clientWidth; const h = view.clientHeight; const gap = 48;
      const cols = w >= 760 ? 2 : 1; const colW = Math.floor((w - gap * (cols - 1)) / cols);
      flow.style.height = `${h}px`; flow.style.columnWidth = `${colW}px`; flow.style.columnGap = `${gap}px`; flow.style.width = `${w}px`;
      flow.style.setProperty('--img-h', `${Math.round(h * 0.55)}px`);
      step = w + gap;
      pages = Math.max(1, Math.round((flow.scrollWidth + gap) / step));
      go(Math.round(f * (pages - 1)), true);
    };
    openSheet((c) => {
      c.classList.add('book-card');
      const top = el('div', { cls: 'book-top' });
      const shelfBtn = el('button', { type: 'button', cls: 'book-shelf', textContent: 'Shelf' }); shelfBtn.addEventListener('click', openShelf);
      top.append(shelfBtn, el('p', { cls: 'book-title', textContent: b.t }), closeBtn());
      view = el('div', { cls: 'book-view' });
      flow = el('div', { cls: 'book-flow prose' });
      flow.append(el('p', { cls: 'book-loading', textContent: 'Opening the book…' }));
      view.append(flow);
      const bar = el('div', { cls: 'book-bar' });
      prev = el('button', { type: 'button', cls: 'book-turn', textContent: '‹' }); prev.setAttribute('aria-label', 'Previous page');
      next = el('button', { type: 'button', cls: 'book-turn', textContent: '›' }); next.setAttribute('aria-label', 'Next page');
      count = el('span', { cls: 'book-count' }); count.setAttribute('aria-live', 'polite');
      prev.addEventListener('click', () => go(page - 1)); next.addEventListener('click', () => go(page + 1));
      bar.append(prev, count, next);
      c.append(top, view, bar);
      // Tap the left or right edge of the page, or swipe, to turn.
      let sx = 0, sy = 0, st = 0;
      view.addEventListener('pointerdown', (ev) => { sx = ev.clientX; sy = ev.clientY; st = performance.now(); });
      view.addEventListener('pointerup', (ev) => {
        const dx = ev.clientX - sx; const dy = ev.clientY - sy;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { go(page + (dx < 0 ? 1 : -1)); return; }
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && performance.now() - st < 400 && !(ev.target as Element).closest('a, summary, details')) {
          const r = view.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width;
          if (x < 0.2) go(page - 1); else if (x > 0.8) go(page + 1);
        }
      });
      // Links inside a book: another guide opens on the shelf; anything else opens in a new tab.
      flow.addEventListener('click', (ev) => {
        const a = (ev.target as Element).closest('a'); if (!a) return;
        const path = new URL(a.href, location.href).pathname.replace(ctx.base, '');
        const other = SHELF.find((x) => x.u === path);
        if (other) { ev.preventDefault(); openBook(other); return; }
        if (a.hash && a.pathname === location.pathname) return;
        a.target = '_blank'; a.rel = 'noopener';
      });
      document.addEventListener('keydown', keys);
      load(b).then((frag) => {
        flow.replaceChildren(frag);
        const learned = hasItem('learned', b.u);
        const mark = el('button', { type: 'button', cls: 'q-main', textContent: learned ? 'Learned ✓' : 'I\'ve learned this' });
        mark.addEventListener('click', () => {
          const on = toggleItem('learned', { url: b.u, title: b.t, desc: b.d, kind: 'basics', cat: b.cat });
          mark.textContent = on ? 'Learned ✓' : 'I\'ve learned this'; if (on) chip('Added to what you have learned', 3000);
        });
        const another = el('button', { type: 'button', cls: 'q-times-btn', textContent: 'Another book' });
        another.addEventListener('click', () => openBook(pickRandom()));
        finishBox.append(el('p', { textContent: 'The end.' }), mark, another);
        flow.append(finishBox);
        // Wait for pictures so the page count is right.
        const imgs = [...flow.querySelectorAll('img')].filter((i) => !i.complete);
        Promise.all(imgs.map((i) => new Promise((r) => { i.onload = i.onerror = r; }))).then(() => layout());
        layout(false);
        ro = new ResizeObserver(() => layout()); ro.observe(view);
      }).catch(() => { flow.replaceChildren(el('p', { cls: 'book-loading', textContent: 'This book would not open. Check your connection and try again.' })); count.textContent = ''; });
    }, true, () => { document.removeEventListener('keydown', keys); ro?.disconnect(); });
  };

  const shelf = document.querySelector('[data-toy="book"]');
  const pull = async () => {
    if (shelf) {
      const books = [...shelf.querySelectorAll<SVGRectElement>('.st-book')];
      const r = books[Math.floor(Math.random() * books.length)];
      books.forEach((x) => x.classList.remove('out')); r.style.transformBox = 'fill-box'; r.classList.add('out');
      setTimeout(() => r.classList.remove('out'), 2200);
    }
    turnSound();
    openBook(pickRandom());
  };
  if (shelf) press(shelf, pull);
  // The plant: a tap waters it (drops fall, the leaves lift). No message, no sound.
  const plant = document.querySelector('[data-toy="plant"]');
  if (plant) press(plant, () => { plant.classList.remove('watered'); void (plant as SVGGElement).getBBox(); plant.classList.add('watered'); });
  document.getElementById('read-pull')!.addEventListener('click', pull);
  document.getElementById('read-shelf')!.addEventListener('click', openShelf);
}
