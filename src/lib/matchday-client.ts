// Matchday in the browser: swaps the big match, takes picks (tap a side or drag the line), and refreshes live scores
// without closing lists, stealing focus or interrupting a drag.
import type { Match } from './scores';
import { canPick, captionHTML, fieldHTML, lineup, listsHTML, poolFor, split, sportsWith, tilesHTML } from './matchday';
import { getPick, setPick, settlePicks, tallyText } from './picks';
import { localTimes, watchScores } from './scores-client';

export function startMatchday(cfg: { api: string; initial: Match[]; fixtures: Match[]; first: string; updated: string | null }) {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const root = $('matchday'), field = $('md-field'), caption = $('md-caption'), tiles = $('md-tiles'), lists = $('md-lists');
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('#sport-tabs button')];
  let scores = cfg.initial;
  let sport = cfg.first, shown = '';
  try { sport = JSON.parse(localStorage.getItem('pw-scores') || '{}').sport || sport; } catch {}
  const open = new Set<string>();
  let dragging = false;

  // The device's own time zone picks the right country's page. It never leaves the browser.
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const last = new Map<HTMLElement, string>();
  /** Replace a part only when it changed, and put keyboard focus back where it was. */
  const put = (el: HTMLElement, html: string) => {
    if (last.get(el) === html) return false;
    last.set(el, html);
    const f = document.activeElement as HTMLElement | null;
    const key = f && el.contains(f) ? (['data-show', 'data-pick'] as const).map((k) => f.getAttribute(k) && `[${k}="${CSS.escape(f.getAttribute(k)!)}"]`).find(Boolean) ?? (f.closest('details') && `[data-k="${CSS.escape(f.closest('details')!.dataset.k!)}"] > summary`) : null;
    el.innerHTML = html;
    if (key) el.querySelector<HTMLElement>(key)?.focus({ preventScroll: true });
    return true;
  };

  let pool: Match[] = [];
  const current = () => pool.find((m) => m.id === shown);
  const drawField = (m: Match) => {
    const now = Date.now(), old = field.firstElementChild as HTMLElement | null;
    const same = old?.dataset.id === m.id;
    const html = fieldHTML(m, now, getPick(m.id)?.p);
    if (last.get(field) === html) return;
    const from = same ? old!.style.getPropertyValue('--to') : '';
    const before = same ? [...old!.querySelectorAll('.md-score')].map((s) => s.textContent) : [];
    put(field, html);
    if (!same) return;
    // The same match with news: move the line from where it was, and show which score changed.
    const el = field.firstElementChild as HTMLElement, to = el.style.getPropertyValue('--to');
    el.classList.add('is-settled');
    el.querySelectorAll('.md-score').forEach((s, i) => { if (before.length && before[i] !== s.textContent) s.classList.add('is-new'); });
    if (from && from !== to) { el.style.setProperty('--to', from); void el.offsetWidth; el.style.setProperty('--to', to); }
  };
  const render = () => {
    const now = Date.now(), have = sportsWith(scores, cfg.fixtures);
    if (!have.includes(sport)) sport = have[0] ?? sport;
    tabs.forEach((t) => {
      const s = t.dataset.sport!;
      t.hidden = !have.includes(s);
      t.setAttribute('aria-pressed', String(s === sport));
      t.querySelector<HTMLElement>('.tab-live')!.hidden = !scores.some((m) => m.sport === s && m.state === 'in');
    });
    document.querySelectorAll<HTMLElement>('[data-guide]').forEach((g) => { g.hidden = g.dataset.guide !== sport; });
    settlePicks(scores);
    pool = poolFor(scores, cfg.fixtures, sport, now);
    const five = lineup(pool, now);
    if (!current()) shown = five[0]?.id ?? '';
    const m = current();
    root.classList.toggle('is-empty', !m);
    if (m) {
      if (!dragging) drawField(m);
      put(caption, captionHTML(m, now, getPick(m.id), zone));
      put(tiles, tilesHTML(five, shown, now));
    }
    if (put(lists, listsHTML(pool, open))) localTimes(lists);
    const tally = $('pick-tally');
    tally.textContent = tallyText(); tally.hidden = !tally.textContent;
  };

  const pick = (choice: string | null) => {
    const m = current();
    if (!m || !canPick(m, Date.now())) { render(); return; }
    setPick(m, choice);
    const el = field.firstElementChild as HTMLElement;
    el.classList.add('is-settled');
    el.style.setProperty('--to', `${split(m, choice ?? undefined)}%`);
    el.querySelectorAll<HTMLElement>('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === choice)));
    last.set(field, fieldHTML(m, Date.now(), choice ?? undefined));
    put(caption, captionHTML(m, Date.now(), getPick(m.id), zone));
    const tally = $('pick-tally');
    tally.textContent = tallyText(); tally.hidden = !tally.textContent;
    try { navigator.vibrate?.(8); } catch {}
  };

  // Drag the line. A drag that barely moves is a tap, and the button handles that itself.
  let start = 0, moved = false, at = 50;
  const upright = () => matchMedia('(max-width: 640px)').matches;
  const where = (e: PointerEvent) => { const r = field.getBoundingClientRect(); return upright() ? ((e.clientY - r.top) / r.height) * 100 : ((e.clientX - r.left) / r.width) * 100; };
  field.addEventListener('pointerdown', (e) => {
    const seam = (e.target as HTMLElement).closest<HTMLElement>('.md-seam');
    if (!seam || e.button) return;
    seam.setPointerCapture(e.pointerId);
    dragging = true; moved = false; start = upright() ? e.clientY : e.clientX;
  });
  field.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    if (!moved && Math.abs((upright() ? e.clientY : e.clientX) - start) < 6) return;
    moved = true;
    at = Math.max(30, Math.min(70, where(e)));
    const el = field.firstElementChild as HTMLElement;
    el.classList.add('is-settled', 'is-dragging');
    el.style.setProperty('--to', `${at.toFixed(1)}%`);
  });
  const drop = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    if (!moved) return;
    const el = field.firstElementChild as HTMLElement, m = current();
    el.classList.remove('is-dragging'); void el.offsetWidth;
    if (e.type === 'pointercancel' || !m) { if (m) el.style.setProperty('--to', `${split(m, getPick(m.id)?.p)}%`); return; }
    pick(at > 55 ? m.teams[0].name : at < 45 ? m.teams[1].name : m.sport === 'Football' ? 'draw' : null);
  };
  field.addEventListener('pointerup', drop);
  field.addEventListener('pointercancel', drop);
  field.addEventListener('click', (e) => {
    if (moved) { moved = false; if ((e.target as HTMLElement).closest('.md-seam')) return; }
    const b = (e.target as HTMLElement).closest<HTMLElement>('button[data-pick]');
    if (b) pick(b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.pick!);
  });

  const show = (id: string) => { shown = id; render(); };
  tiles.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-show]'); if (b) show(b.dataset.show!); });
  lists.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-show]');
    if (!b) return;
    show(b.dataset.show!);
    caption.focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  lists.addEventListener('toggle', (e) => {
    const d = e.target as HTMLDetailsElement;
    if (!d.dataset.k || !d.isConnected) return;
    if (d.open) open.add(d.dataset.k); else open.delete(d.dataset.k);
  }, true);
  tabs.forEach((t) => t.addEventListener('click', () => {
    if (sport === t.dataset.sport) return;
    sport = t.dataset.sport!; shown = ''; open.clear();
    try { localStorage.setItem('pw-scores', JSON.stringify({ sport })); } catch {}
    render();
  }));

  const stamp = (d: Date) => { $('scores-updated').textContent = `Updated ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`; };
  if (cfg.updated) stamp(new Date(cfg.updated));
  // Keep the match drawn at build time if it is still the right one, so nothing blinks on load.
  const built = cfg.initial.concat(cfg.fixtures).find((m) => m.id === (field.firstElementChild as HTMLElement | null)?.dataset.id);
  if (built) last.set(field, fieldHTML(built, Date.now()));
  render();
  watchScores(cfg.api, (ms, d) => { scores = ms; render(); stamp(d); });
}
