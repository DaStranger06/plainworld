// Refreshes scores in the browser from the free Worker. Falls back silently to the snapshot already on the page.
import { homeHTML, type Match } from './scores';

export function localTimes(root: ParentNode = document) {
  root.querySelectorAll<HTMLTimeElement>('time.kickoff').forEach((t) => {
    const d = new Date(t.dateTime);
    if (isNaN(+d)) return;
    const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const today = d.toDateString() === new Date().toDateString();
    t.textContent = today ? time : `${d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}\n${time}`;
  });
}

/** Asks for new scores now, every minute, and when the tab comes back into view. */
export function watchScores(api: string, onUpdate: (matches: Match[], when: Date) => void) {
  const load = async () => {
    if (!api || document.hidden) return;
    try {
      const r = await fetch(api, { cache: 'no-store' });
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.json();
      if (Array.isArray(data.matches) && data.matches.length) onUpdate(data.matches, new Date(data.updated ?? Date.now()));
    } catch {
      /* keep the snapshot */
    }
  };
  load();
  window.setInterval(load, 60_000);
  document.addEventListener('visibilitychange', load);
}

/** The few scores on the front page. */
export function startHomeScores(el: HTMLElement, api: string) {
  localTimes(el);
  watchScores(api, (matches) => { el.innerHTML = homeHTML(matches); localTimes(el); });
}
