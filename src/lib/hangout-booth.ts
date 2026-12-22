// The private booth: the matchbook you strike to get in, the curtains, the invite link, and the way back.
// The page owns the connection; this owns what the visitor sees and does.
import { newKey, keyFrom, linkTo, roomName } from './hangout-private';

type Hooks = {
  stage: HTMLElement; reduced: boolean;
  go: (key: string) => void; // connect to this booth, or to the bar when empty
  invite: (to: string, key: string) => void;
  strike: () => void; // sounds
  scratch: () => void;
  people: () => number; // lights in the room, you included
};
const $ = (id: string) => document.getElementById(id)!;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class Booth {
  key = '';
  private next: { key: string; to?: string } | null = null;
  private lit = false; private run = 0; private busy = false;
  private entered?: () => void;
  private back = $('mb'); private card = this.back.querySelector<HTMLElement>('.mb')!; private scene = $('mb-scene');
  private from: HTMLElement | null = null;
  private board = document.querySelector<HTMLElement>('.hang-board')!; private topic = this.board.innerHTML;

  constructor(private h: Hooks) {
    $('hb-book').addEventListener('click', () => this.make());
    $('mb-strike').addEventListener('click', () => this.light());
    $('mb-no').addEventListener('click', () => this.shut());
    $('bt-leave').addEventListener('click', () => this.leave());
    $('bt-share').addEventListener('click', () => this.share());
    this.back.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') this.shut();
      if (e.key === 'Tab') { const a = [$('mb-strike'), $('mb-no')]; const i = a.indexOf(document.activeElement as HTMLElement); e.preventDefault(); a[(i + (e.shiftKey ? a.length - 1 : 1) + a.length) % a.length].focus(); }
    });
    this.drag();
    addEventListener('hashchange', () => { const k = keyFrom(location.hash); if (k && k !== this.key) this.asked(k); });
    const k = keyFrom(location.hash); if (k) this.asked(k);
  }
  get open() { return !this.back.hidden; }

  /** Start a booth, for a friend with the link or for someone in the bar. */
  make(to?: string) { this.show({ key: newKey(), to }, to ? 'A booth for the two of you. Strike the match and they get your invite.' : 'A booth for two. Strike the match to light it, then invite a friend.'); }
  /** Someone wants to share a booth: from a link, or from across the bar. */
  asked(key: string, who?: string) { if (!this.busy) this.show({ key }, who ? `${who} would like to share a booth with you.` : 'You have been invited to a booth for two.'); }

  private show(next: { key: string; to?: string }, say: string) {
    this.next = next; this.lit = false; this.run = 0; this.from = document.activeElement as HTMLElement;
    $('mb-say').textContent = say; const name = roomName(next.key); $('mb-name').textContent = name; $('mb-name').style.fontSize = name.length > 17 ? '22px' : '';
    this.card.classList.remove('lit'); this.back.hidden = false;
    const w = this.scene.clientWidth; this.place(w * 0.16, w * 0.5); this.scene.style.setProperty('--s', '0');
    this.card.focus({ preventScroll: true });
  }
  private shut() {
    this.back.hidden = true; this.next = null;
    if (!this.key && keyFrom(location.hash)) history.replaceState(history.state, '', location.pathname + location.search);
    this.from?.focus?.({ preventScroll: true });
  }

  // ---------- The match ----------
  private place(x: number, y: number) { const m = $('mb-match').style; m.setProperty('--x', `${x - 16}px`); m.setProperty('--y', `${y - 30}px`); }
  private drag() {
    let last: { x: number } | null = null;
    const at = (e: PointerEvent) => { const r = this.scene.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, k: r.width / 300 }; };
    this.scene.addEventListener('pointerdown', (e) => { if (this.lit) return; this.scene.setPointerCapture(e.pointerId); const p = at(e); last = p; this.place(p.x, p.y); });
    this.scene.addEventListener('pointermove', (e) => {
      if (!last || this.lit) return;
      const p = at(e); this.place(p.x, p.y);
      const onStrip = p.y > 146 * p.k && p.y < 194 * p.k && p.x > 36 * p.k && p.x < 264 * p.k;
      if (onStrip) { const d = Math.abs(p.x - last.x) / p.k; if (this.run === 0 && d > 0) this.h.scratch(); this.run += d; this.scene.style.setProperty('--s', String(Math.min(204, this.run))); }
      last = p;
      if (this.run > 105) this.light();
    });
    const end = () => { last = null; };
    this.scene.addEventListener('pointerup', end); this.scene.addEventListener('pointercancel', end);
  }
  private async light() {
    if (this.lit || !this.next) return;
    const { key, to } = this.next; this.lit = true; this.busy = true;
    this.card.classList.add('lit'); this.h.strike();
    await wait(this.h.reduced ? 250 : 900);
    this.back.hidden = true;
    if (to) this.h.invite(to, key);
    await this.through(key);
  }

  // ---------- The curtains ----------
  private async through(key: string) {
    this.busy = true; const { stage } = this.h; const slow = this.h.reduced ? 60 : 800;
    stage.dataset.cur ||= 'bar'; void stage.offsetWidth; stage.dataset.cur = 'closed';
    await wait(slow);
    this.key = key; stage.classList.toggle('booth', !!key);
    const page = location.pathname + location.search; history.replaceState(history.state, '', key ? linkTo(key, page) : page);
    if (key) this.board.replaceChildren(Object.assign(document.createElement('span'), { textContent: 'Private booth' }), roomName(key)); else this.board.innerHTML = this.topic;
    $('bt').hidden = !key; $('hb-show').hidden = !key; $('bt-link').hidden = true; $('bt-share').textContent = this.shareWord();
    const here = new Promise<void>((r) => { this.entered = r; });
    this.h.go(key); this.count();
    await Promise.race([here, wait(2500)]);
    stage.dataset.cur = key ? 'booth' : 'bar';
    await wait(slow); if (!this.key) delete stage.dataset.cur;
    this.busy = false; this.count();
    (key ? $('bt-share').hidden ? $('hb-say') : $('bt-share') : $('hb-book')).focus({ preventScroll: true });
  }
  /** The room has answered. */
  arrived() { this.entered?.(); this.entered = undefined; this.count(); }
  leave() { if (this.key && !this.busy) this.through(''); }

  count() {
    if (!this.key) return;
    const two = this.h.people() > 1; $('bt').classList.toggle('two', two); $('bt-share').hidden = two; if (two) $('bt-link').hidden = true;
    $('bt-t').textContent = two ? '' : 'Send the link to one friend. This booth has two seats.';
  }
  private shareWord() { return typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches ? 'Send the invite link' : 'Copy the invite link'; }
  private async share() {
    const url = linkTo(this.key, location.href); const b = $('bt-share');
    if (this.shareWord().startsWith('Send')) { try { await navigator.share({ title: 'Night Owl', text: `Meet me in ${roomName(this.key)}.`, url }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; setTimeout(() => { b.textContent = this.shareWord(); }, 2500); }
    catch { const i = $('bt-link') as HTMLInputElement; i.value = url; i.hidden = false; i.focus(); i.select(); }
  }
}
