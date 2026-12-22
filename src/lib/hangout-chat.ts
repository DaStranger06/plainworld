// The message box at Night Owl. The worker decides what goes through; this shows its answer kindly,
// asks once whether the visitor is an adult, and keeps the box above a phone's keyboard.
type Hooks = {
  stage: HTMLElement;
  send: (text: string) => boolean; note: (text: string) => void;
  agreed: () => boolean; agree: () => void;
  lines: () => void; focus: () => void;
  lift: (visible: number | null) => void; // pixels of room still showing above the box, or null
};
const $ = (id: string) => document.getElementById(id)!;
const WHY: Record<string, string> = {
  link: 'Not sent. Links are not allowed here.',
  contact: 'Not sent. Please leave out emails and phone numbers.',
  word: 'Not sent. Try saying that more kindly.',
  fast: 'One moment, then send it again.',
  same: 'You just said that.',
  off: 'Typing is off at the moment. The ready-made lines still work.',
};

export class Chat {
  private input = $('chat-in') as HTMLInputElement; private last = '';
  constructor(private h: Hooks) {
    $('chat').addEventListener('submit', (e) => { e.preventDefault(); this.go(); });
    this.input.addEventListener('focus', () => { h.focus(); if (!h.agreed()) $('rules').hidden = false; this.place(); });
    this.input.addEventListener('blur', () => setTimeout(() => this.place(), 80));
    this.input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('rules').hidden = true; this.input.blur(); } });
    $('rules-yes').addEventListener('click', () => { h.agree(); $('rules').hidden = true; this.input.focus(); if (this.input.value.trim()) this.go(); });
    $('rules-no').addEventListener('click', () => { $('rules').hidden = true; h.lines(); });
    visualViewport?.addEventListener('resize', () => this.place()); visualViewport?.addEventListener('scroll', () => this.place());
  }
  private go() {
    const text = this.input.value.trim(); if (!text) return;
    if (!this.h.agreed()) { $('rules').hidden = false; return; }
    if (!this.h.send(text)) { this.h.note('Not connected yet. Try again in a moment.'); return; }
    this.last = text; this.input.value = '';
  }
  held(why: string) {
    this.h.note(WHY[why] ?? WHY.word);
    if (!this.input.value) this.input.value = this.last;
  }
  private place() {
    const talk = $('talk'); const vv = visualViewport; const box = this.h.stage.getBoundingClientRect();
    const kb = vv && document.activeElement === this.input ? box.bottom - (vv.offsetTop + vv.height) : 0;
    const up = kb > 90; const was = talk.classList.contains('up');
    talk.classList.toggle('up', up); talk.style.setProperty('--kb', `${Math.max(0, kb)}px`);
    if (up) this.h.lift(box.height - kb - 70); else if (was) this.h.lift(null);
  }
}
