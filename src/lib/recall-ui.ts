// The recall check, shared by Stash ("Due back") and the home page ("Today's three").
// Answer first, then look: typing or saying an answer before the reveal is practice testing,
// which beats rereading (Dunlosky et al. 2013). Short answers beat multiple choice, so choices are
// only the easier fallback after two misses in a row. No timers, no crosses, no points to lose.
import { answer, load } from './learn';
import { accuracy, difficulty, later, type Grade, type Sure } from './learn-core';
import type { Card } from './learn';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => {
  const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e;
};
const button = (text: string, cls = 'btn') => { const b = el('button', cls, text); b.type = 'button'; return b; };
const base = () => (document.querySelector<HTMLAnchorElement>('a.brand')?.pathname ?? '/').replace(/\/$/, '');
const firstWords = (s: string, n = 3) => s.split(/\s+/).slice(0, n).join(' ');

type Opts = { where: string; onEnd?: (done: number) => void; mode?: 'easy' | 'normal' | 'hard' };
type Session = { recent: Grade[] };

/** Ask the cards one at a time inside box. */
export function runChecks(box: HTMLElement, list: Card[], opts: Opts) {
  const ses: Session = { recent: [] };
  let i = 0;
  const next = () => {
    box.textContent = '';
    if (i >= list.length) { opts.onEnd?.(i); return; }
    const card = list[i++];
    box.append(checkCard(card, ses, list.length > 1 ? `${i} of ${list.length}` : '', next, i === 1 ? opts.mode : undefined));
  };
  next();
}

function checkCard(card: Card, ses: Session, count: string, onNext: () => void, force?: 'easy' | 'normal' | 'hard'): HTMLElement {
  const mode = force ?? difficulty(ses.recent, accuracy(load().cards));
  const wrap = el('article', 'rc');
  wrap.dataset.mode = mode;
  const top = el('p', 'rc-src');
  const a = el('a', '', card.t); a.href = base() + card.u; top.append(count ? `${count} · ` : '', 'From ', a);
  const q = el('p', 'rc-q', card.p);
  wrap.append(top, q);
  if (mode === 'hard') wrap.append(el('p', 'rc-hint', 'Then say why it is true.'));
  else if (mode === 'easy' && !card.o) wrap.append(el('p', 'rc-hint', `Hint: it starts “${firstWords(card.a[0])}…”`));

  const area = el('div', 'rc-area'); wrap.append(area);

  const reveal = (typed: string, g?: Grade, sure?: Sure, picked?: number) => {
    area.textContent = '';
    const back = el('div', 'rc-back');
    if (typed) { back.append(el('p', 'rc-k', 'You said'), el('p', 'rc-yours', typed)); }
    back.append(el('p', 'rc-k', 'The answer'));
    const ul = el('ul', 'rc-ans'); card.a.forEach((x) => ul.append(el('li', '', x))); back.append(ul);
    if (picked !== undefined && card.o && picked !== card.k) back.append(el('p', 'rc-why', `You picked “${card.o[picked]}”.`));
    if (card.w) back.append(el('p', 'rc-why', card.w));
    area.append(back);
    const done = (grade: Grade) => {
      const c = answer(card.id, grade, sure); ses.recent.push(grade);
      area.querySelector('.rc-grade')?.remove();
      const when = later(c.due, Date.now());
      const msg = grade === 'got' ? `Got it. Next check ${when}.`
        : grade === 'partly' ? `Nearly there. It comes back ${when}.`
        : grade === 'dunno' ? 'That is how it starts to stick. It comes back tomorrow.'
        : 'Not yet, and that is fine. It comes back tomorrow, when it will feel easier.';
      const foot = el('div', 'rc-foot');
      foot.append(el('p', 'rc-msg', msg));
      const tail = ses.recent.slice(-2);
      if (tail.length === 2 && tail.every((x) => x === 'notyet' || x === 'dunno')) foot.append(el('p', 'rc-msg rc-soft', 'Two tricky ones in a row. The next one comes with a hint.'));
      const n = button('Next', 'btn rc-next'); n.addEventListener('click', onNext); foot.append(n);
      area.append(foot); n.focus({ preventScroll: true });
    };
    if (g) { done(g); return; }
    const row = el('div', 'rc-grade'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'How did you do?');
    row.append(el('p', 'rc-k', 'How did you do?'));
    ([['got', 'Got it'], ['partly', 'Partly'], ['notyet', 'Not yet']] as [Grade, string][]).forEach(([k, t]) => {
      const b = button(t, k === 'got' ? 'btn' : 'btn btn-line'); b.addEventListener('click', () => done(k)); row.append(b);
    });
    area.append(row); (row.querySelector('button') as HTMLButtonElement).focus({ preventScroll: true });
  };

  const dunno = button('I don’t know yet', 'link-btn rc-dunno');
  dunno.addEventListener('click', () => reveal('', 'dunno'));

  if (mode === 'easy' && card.o && card.k !== undefined) {
    const opts = el('div', 'rc-opts'); opts.setAttribute('role', 'group'); opts.setAttribute('aria-label', 'Choose an answer');
    card.o.forEach((o, j) => { const b = button(o, 'rc-opt'); b.addEventListener('click', () => reveal('', j === card.k ? 'got' : 'notyet', undefined, j)); opts.append(b); });
    area.append(opts, dunno);
    return wrap;
  }

  const id = `rc-${Math.random().toString(36).slice(2, 8)}`;
  const label = el('label', 'rc-label', 'Your answer, typed, said or just thought'); label.htmlFor = id;
  const ta = el('textarea', 'rc-input'); ta.id = id; ta.rows = 3; ta.maxLength = 600; ta.setAttribute('autocomplete', 'off');
  const row = el('div', 'rc-actions');
  const sure = button('Check: I’m fairly sure'); const guess = button('Check: I’m guessing', 'btn btn-line');
  sure.addEventListener('click', () => reveal(ta.value.trim(), undefined, 'sure'));
  guess.addEventListener('click', () => reveal(ta.value.trim(), undefined, 'guess'));
  row.append(sure, guess);
  // Say it instead of typing, where the browser can listen (on-device or the browser's own service; nothing reaches Sekai).
  const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
  if (SR) {
    const mic = button('Say it', 'link-btn rc-mic');
    mic.addEventListener('click', () => {
      const r = new SR(); r.lang = document.documentElement.lang || 'en'; r.interimResults = false;
      mic.textContent = 'Listening…'; mic.disabled = true;
      r.onresult = (e: any) => { ta.value = (ta.value ? ta.value + ' ' : '') + e.results[0][0].transcript; };
      r.onend = () => { mic.textContent = 'Say it'; mic.disabled = false; };
      try { r.start(); } catch { r.onend(); }
    });
    row.append(mic);
  }
  row.append(dunno);
  area.append(label, ta, row);
  return wrap;
}

/** "Was this worth your time?" Optional, one tap, kept on this device. */
export function worthAsk(box: HTMLElement, where: string, save: (a: 'yes' | 'somewhat' | 'no', where: string, r?: string) => void) {
  const w = el('div', 'worth'); w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Was this worth your time?');
  w.append(el('p', 'rc-k', 'Was this worth your time?'));
  const row = el('div', 'worth-row');
  ([['yes', 'Yes'], ['somewhat', 'Somewhat'], ['no', 'No']] as const).forEach(([k, t]) => {
    const b = button(t, 'btn btn-line'); row.append(b);
    b.addEventListener('click', () => {
      save(k, where); row.remove();
      if (k === 'yes') { w.append(el('p', 'rc-msg', 'Thanks. Kept on this device only.')); return; }
      const id = `why-${where}`;
      const l = el('label', 'rc-label', 'What would have made it better? (optional)'); l.htmlFor = id;
      const inp = el('input', 'rc-input'); inp.id = id; inp.maxLength = 300;
      const ok = button('Keep note', 'btn btn-line');
      ok.addEventListener('click', () => { save(k, where, inp.value.trim()); l.remove(); inp.remove(); ok.remove(); w.append(el('p', 'rc-msg', 'Thanks. Kept on this device only.')); });
      w.append(l, inp, ok);
    });
  });
  w.append(row); box.append(w);
}
