// Refreshes scores in the browser from the free Worker. Falls back silently to the snapshot already on the page.
import { homeHTML, pageHTML, type Match } from './scores';

export function localTimes(root: ParentNode = document) {
  root.querySelectorAll<HTMLTimeElement>('time.kickoff').forEach((t) => {
    const d = new Date(t.dateTime);
    if (!isNaN(+d)) t.textContent = d.toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  });
}

export function startScores(opts: { api: string; mode: 'home' | 'page'; el: HTMLElement; initial: Match[]; sport?: () => string; onUpdate?: (when: Date, live: boolean) => void }) {
  let matches = opts.initial;
  const render = () => {
    opts.el.innerHTML = opts.mode === 'home' ? homeHTML(matches) : pageHTML(matches, opts.sport?.() ?? 'all');
    localTimes(opts.el);
  };
  localTimes(opts.el);
  let timer = 0;
  const load = async () => {
    if (!opts.api || document.hidden) return;
    try {
      const r = await fetch(opts.api, { cache: 'no-store' });
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.json();
      if (Array.isArray(data.matches) && data.matches.length) {
        matches = data.matches;
        render();
        opts.onUpdate?.(new Date(data.updated ?? Date.now()), true);
      }
    } catch {
      /* keep the snapshot */
    }
  };
  load();
  timer = window.setInterval(load, 60_000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
  return { rerender: render, stop: () => clearInterval(timer) };
}
