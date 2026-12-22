// "Strange but true" on the front page: a pad of five slips a day. Each fact has one word missing. Pick a word, the
// right one drops into the sentence, "true" is stamped on, and the slip turns over for the why. Then the next slip.
// Guessing first makes a fact stick better than reading it, even after a wrong guess (see src/data/guesses.ts).
// The sentence is never shown in a false form: people who skim remember what they saw, not that it was wrong.
import { answersFor, type Fact } from '../data/daily';

type Daily = { facts: Fact[]; pad: number[]; day: number };
const KEY = 'pw-slip';

export function startSlip({ facts, pad, day }: Daily) {
  const $ = (id: string) => document.getElementById(id)!;
  const card = $('fact-card'), toss = card.querySelector<HTMLElement>('.slip-toss')!, slip = card.querySelector<HTMLElement>('.slip')!, stamp = card.querySelector<HTMLElement>('.slip-stamp')!;
  const turn = $('ff-turn'), opts = $('ff-opts'), said = $('ff-said'), nexts = [...card.querySelectorAll<HTMLButtonElement>('[data-next]')];
  const front = card.querySelector<HTMLElement>('.slip-front')!, back = card.querySelector<HTMLElement>('.slip-back')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; const ease = 'cubic-bezier(0.2, 0.75, 0.25, 1)';
  let at = 0, busy = false;
  // Which slip you had reached today. Kept in this browser only.
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s?.day === day && s.at > 0 && s.at < pad.length) at = s.at; } catch {}

  const setTurned = (on: boolean, focus = true) => {
    card.classList.toggle('turned', on); turn.setAttribute('aria-expanded', String(on)); front.inert = on; back.inert = !on;
    if (focus) (on ? nexts[1] : turn).focus({ preventScroll: true });
  };

  function show() {
    const f = facts[pad[at]], [a, b] = f.text.split(f.gap!.word), words = answersFor(f, day + at), last = at === pad.length - 1;
    card.classList.remove('answered'); card.dataset.left = String(pad.length - 1 - at); setTurned(false, false);
    $('ff-n').textContent = `${at + 1} of ${pad.length}`; said.textContent = '';
    const gap = $('ff-gap'); gap.replaceChildren(...words.map((w) => { const s = document.createElement('span'); s.className = 'gap-w'; s.textContent = w; s.setAttribute('aria-hidden', 'true'); return s; }));
    const blank = document.createElement('span'); blank.className = 'visually-hidden'; blank.textContent = '(missing word)'; gap.append(blank);
    $('ff-text').replaceChildren(a, gap, b);
    opts.replaceChildren(...words.map((w) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = w; x.addEventListener('click', () => answer(x, w)); return x; }));
    $('ff-why').textContent = f.why; ($('ff-src') as HTMLAnchorElement).href = f.source.url;
    nexts.forEach((n) => (n.textContent = last ? 'Play again' : 'Next one'));
  }

  function answer(btn: HTMLElement, w: string) {
    if (card.classList.contains('answered')) return;
    const f = facts[pad[at]], right = w === f.gap!.word, last = at === pad.length - 1;
    const word = [...$('ff-gap').querySelectorAll<HTMLElement>('.gap-w')].find((x) => x.textContent === f.gap!.word)!;
    const from = [...opts.children].find((x) => x.textContent === f.gap!.word) as HTMLElement;
    // Measured inside the slip, which is tilted, so the word flies straight whatever the angle.
    const spot = (e: HTMLElement) => { let x = e.offsetWidth / 2, y = e.offsetHeight / 2, n: HTMLElement | null = e; while (n && n !== card) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; } return [x, y]; };
    const [x0, y0] = spot(from), [x1, y1] = spot(word);
    word.classList.add('in'); word.removeAttribute('aria-hidden'); $('ff-gap').querySelector('.visually-hidden')?.remove();
    card.classList.add('answered');
    const end = last ? ' That’s today’s five.' : '';
    said.textContent = (right ? 'You got it.' : `Not “${w}” this time.`) + end;
    if (!still) {
      word.animate([{ transform: `translate(${x0 - x1}px, ${y0 - y1}px)` }, { transform: 'none' }], { duration: 380, easing: ease });
      stamp.animate([{ transform: 'rotate(-14deg) scale(2.1)', opacity: 0 }, { transform: 'rotate(-5deg) scale(1)', opacity: 1 }], { duration: 220, delay: 340, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)', fill: 'backwards' });
    }
    if (btn.contains(document.activeElement)) turn.focus({ preventScroll: true });
  }

  async function next() {
    if (busy) return; busy = true;
    if (!still) await toss.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(34%, -26%) rotate(13deg)', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(0.5, 0, 0.8, 0.5)' }).finished.catch(() => {});
    slip.style.transition = 'none'; at = (at + 1) % pad.length;
    try { localStorage.setItem(KEY, JSON.stringify({ day, at })); } catch {}
    show(); void slip.offsetWidth; slip.style.transition = '';
    if (!still) toss.animate([{ transform: 'translateY(7px) scale(0.985)' }, { transform: 'none' }], { duration: 220, easing: ease });
    (opts.firstElementChild as HTMLElement).focus({ preventScroll: true }); busy = false;
  }

  turn.addEventListener('click', () => setTurned(true)); $('ff-back').addEventListener('click', () => setTurned(false));
  nexts.forEach((n) => n.addEventListener('click', next));
  // Once it is answered the whole slip turns, not just the word on it.
  card.addEventListener('click', (e) => { if (card.classList.contains('answered') && !(e.target as Element).closest('a, button') && !getSelection()?.toString()) setTurned(!card.classList.contains('turned')); });
  show();
}
