// The panel of ready-made lines: tabs, quick answers to the last thing said, the last few lines, and mute.
import { SAY, answersTo } from '../data/say';
import { COLOURS, COLOUR_NAMES } from './hangout-art';

const $ = (id: string) => document.getElementById(id)!;
const FRESH = 90000; // an answer makes sense for this long

export class Lines {
  private last: { n: number; at: number } | null = null;
  private tab = 'hello'; private sentAt = 0;
  private btns = [...$('ln-list').querySelectorAll<HTMLButtonElement>('button')];
  private tabs = [...$('ln-tabs').querySelectorAll<HTMLButtonElement>('button')];

  /** more: open the choices for someone who spoke (mute, report). */
  constructor(private speak: (n: number) => void, private more: (id: string) => void) {
    $('ln-tabs').addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button'); if (b) this.pick(b.dataset.g!); });
    $('ln-list').addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button'); if (!b) return;
      if (performance.now() - this.sentAt < 1300) return; // the room takes one line every 1.2 seconds
      this.sentAt = performance.now(); this.last = null; this.speak(Number(b.dataset.l));
    });
  }
  private pick(g: string) {
    this.tab = g;
    this.tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.g === g)));
    const ans = g === 'answer' && this.last ? answersTo(this.last.n) : null;
    this.btns.forEach((b, i) => { b.hidden = ans ? !ans.includes(i) : b.dataset.g !== g; });
  }
  /** Called as the panel opens: straight to answers when somebody has just spoken. */
  opened() {
    const can = !!this.last && performance.now() - this.last.at < FRESH && answersTo(this.last.n).length > 0;
    this.tabs[0].hidden = !can; this.pick(can ? 'answer' : this.tab === 'answer' ? 'hello' : this.tab);
  }
  /** what: a ready-made line's number, or typed text. id: who said it. */
  add(what: number | string, c: number, id = '') {
    const mine = !id; const who = mine ? 'You' : COLOUR_NAMES[c]; const text = typeof what === 'number' ? SAY[what].t : what;
    const li = document.createElement('li'); li.style.setProperty('--c', COLOURS[c]);
    const b = document.createElement('b'); b.textContent = who; const s = document.createElement('span'); s.append(b, ` ${text}`); li.append(document.createElement('i'), s);
    if (!mine) { const m = document.createElement('button'); m.type = 'button'; m.textContent = 'Options'; m.setAttribute('aria-label', `Options for ${who}`); m.addEventListener('click', () => this.more(id)); li.append(m); }
    const log = $('ln-log'); log.append(li); while (log.children.length > 30) log.firstElementChild!.remove(); log.scrollTop = log.scrollHeight;
    if (mine) return;
    this.last = typeof what === 'number' ? { n: what, at: performance.now() } : null;
    const p = document.createElement('p'); p.textContent = `${who}: ${text}`; const h = $('heard'); h.append(p); while (h.children.length > 12) h.firstElementChild!.remove();
    if (!$('pop-lines').hidden) this.opened();
  }
  clear() { $('ln-log').replaceChildren(); $('heard').replaceChildren(); this.last = null; }
}
