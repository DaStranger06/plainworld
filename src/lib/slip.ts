// "Strange but true" on the front page. Each fact has one word missing. Pick a word, the
// right one drops into the sentence, "true" is stamped on, and the slip turns over for the why. Then the next slip.
// Guessing first makes a fact stick better than reading it, even after a wrong guess (see src/data/guesses.ts).
// The sentence is never shown in a false form: people who skim remember what they saw, not that it was wrong.
// An answered fact never comes back by itself: this browser keeps a list. When all are read, the slip says so.
import { answersFor, PAD, type Fact } from '../data/daily.ts';

const KEY = 'pw-facts';
/** Facts answered in this browser, by their number in FACTS. Where storage is blocked it lasts as long as the page. */
let kept: number[] = [];
export const readFacts = (): number[] => { try { kept = JSON.parse(localStorage.getItem(KEY) || 'null') ?? kept; } catch {} return kept; };
export const keepFacts = (list: number[]) => { kept = list; try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };
/** The facts with a gap that are not in `done`. */
export const freshFacts = (facts: (Fact | null)[], done: number[]): number[] => { const d = new Set(done); return facts.flatMap((f, i) => (f?.gap && !d.has(i) ? [i] : [])); };

/** `facts` holds a few facts in their FACTS places and null elsewhere; `load` fetches them all. `hidden` is the fact
 *  Guess first is asking about further down the page: it waits its turn, so the slip does not give the answer away. */
export function startSlip({ facts, first }: { facts: (Fact | null)[]; first: number }, load: () => Promise<Fact[] | null>, hidden: () => number) {
  const $ = (id: string) => document.getElementById(id)!;
  const card = $('fact-card'), toss = card.querySelector<HTMLElement>('.slip-toss')!, slip = card.querySelector<HTMLElement>('.slip')!, stamp = card.querySelector<HTMLElement>('.slip-stamp')!;
  const turn = $('ff-turn'), opts = $('ff-opts'), said = $('ff-said'), nexts = [...card.querySelectorAll<HTMLButtonElement>('[data-next]')];
  const front = card.querySelector<HTMLElement>('.slip-front')!, back = card.querySelector<HTMLElement>('.slip-back')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; const ease = 'cubic-bezier(0.2, 0.75, 0.25, 1)';
  // `n` counts the slips in this pad of five. A pad has an end, so there is a natural place to stop.
  let now = -1, n = 0, busy = false;
  const gap = $('ff-gap');

  /** A fact you have not answered: the one already printed if it is new to you, otherwise any other. */
  async function pick(): Promise<number> {
    const left = () => { const l = freshFacts(facts, readFacts()), clear = l.filter((i) => i !== hidden()); return clear.length ? clear : l; };
    let from = left();
    if (from.length < 2) { const all = await load(); if (all) { facts = all; from = left(); } }
    if (now < 0 && from.includes(first)) return first;
    return from.length ? from[Math.floor(Math.random() * from.length)] : -1;
  }

  const setTurned = (on: boolean, focus = true) => {
    card.classList.toggle('turned', on); turn.setAttribute('aria-expanded', String(on)); front.inert = on; back.inert = !on;
    if (focus) (on ? nexts[1] : turn).focus({ preventScroll: true });
  };

  async function show() {
    now = await pick(); if (now < 0) return done();
    const f = facts[now]!, [a, b] = f.text.split(f.gap!.word), words = answersFor(f, Math.floor(Math.random() * 6)), last = n === PAD - 1;
    card.classList.remove('answered', 'all-read'); card.dataset.left = String(PAD - 1 - n); setTurned(false, false);
    $('ff-n').textContent = `${n + 1} of ${PAD}`; said.textContent = '';
    gap.replaceChildren(...words.map((w) => { const s = document.createElement('span'); s.className = 'gap-w'; s.textContent = w; s.setAttribute('aria-hidden', 'true'); return s; }));
    const blank = document.createElement('span'); blank.className = 'visually-hidden'; blank.textContent = '(missing word)'; gap.append(blank);
    $('ff-text').replaceChildren(a, gap, b);
    opts.replaceChildren(...words.map((w) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = w; x.addEventListener('click', () => answer(x, w)); return x; }));
    $('ff-why').textContent = f.why; ($('ff-src') as HTMLAnchorElement).href = f.source.url;
    nexts.forEach((n) => (n.textContent = last ? 'Five more' : 'Next one'));
  }

  /** Every fact is read. Say so instead of starting again, and go round only if asked. */
  function done() {
    card.classList.add('answered', 'all-read'); card.dataset.left = '0'; setTurned(false, false); $('ff-n').textContent = '';
    const all = facts.every(Boolean);
    $('ff-text').textContent = all ? 'You have read every strange fact here.' : 'The next facts did not load.';
    said.textContent = all ? 'New ones are added most days.' : 'Your connection may be weak. Try again in a bit.';
    nexts.forEach((x) => (x.textContent = 'Go round again'));
  }

  function answer(btn: HTMLElement, w: string) {
    if (card.classList.contains('answered')) return;
    const f = facts[now]!, right = w === f.gap!.word, last = n === PAD - 1;
    keepFacts([...readFacts(), now]); void load().then((all) => { if (all) facts = all; });
    const word = [...gap.querySelectorAll<HTMLElement>('.gap-w')].find((x) => x.textContent === f.gap!.word)!;
    const from = [...opts.children].find((x) => x.textContent === f.gap!.word) as HTMLElement;
    // Measured inside the slip, which is tilted, so the word flies straight whatever the angle.
    const spot = (e: HTMLElement) => { let x = e.offsetWidth / 2, y = e.offsetHeight / 2, n: HTMLElement | null = e; while (n && n !== card) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; } return [x, y]; };
    const [x0, y0] = spot(from), [x1, y1] = spot(word);
    word.classList.add('in'); word.removeAttribute('aria-hidden'); gap.querySelector('.visually-hidden')?.remove();
    card.classList.add('answered');
    const end = last ? ' That’s five.' : '';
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
    slip.style.transition = 'none';
    if (card.classList.contains('all-read')) { keepFacts([]); n = 0; } else n = (n + 1) % PAD;
    await show(); void slip.offsetWidth; slip.style.transition = '';
    if (!still) toss.animate([{ transform: 'translateY(7px) scale(0.985)' }, { transform: 'none' }], { duration: 220, easing: ease });
    (card.classList.contains('all-read') ? nexts[0] : (opts.firstElementChild as HTMLElement)).focus({ preventScroll: true }); busy = false;
  }

  turn.addEventListener('click', () => setTurned(true)); $('ff-back').addEventListener('click', () => setTurned(false));
  nexts.forEach((n) => n.addEventListener('click', next));
  // Once it is answered the whole slip turns, not just the word on it.
  card.addEventListener('click', (e) => { if (card.classList.contains('answered') && !card.classList.contains('all-read') && !(e.target as Element).closest('a, button') && !getSelection()?.toString()) setTurned(!card.classList.contains('turned')); });
  void show();
}
