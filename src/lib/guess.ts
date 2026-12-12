// Front page "Guess first": slide to a guess, lock it in, then see the answer, how close you were and
// the fact behind it. On a later visit, one earlier question comes back as a quick recall check.
// Everything is kept in this browser only.
import type { Guess } from '../data/guesses';
import type { Fact } from '../data/daily';

type Daily = { guesses: Guess[]; facts: Fact[]; gi: number };
type Seen = Record<string, { g: number; day: number; r?: boolean }>;
const KEY = 'pw-guesses';
const load = (): Seen => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const keep = (s: Seen) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const today = () => Math.floor(Date.now() / 86_400_000);
const nf = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });
const round2 = (n: number) => { if (n < 10) return Math.round(n * 10) / 10; const p = 10 ** (Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };

const toVal = (g: Guess, t: number) => {
  if (g.log) return round2(g.min * (g.max / g.min) ** t);
  const step = g.step ?? 1; return Math.round((g.min + t * (g.max - g.min)) / step) * step;
};
const toT = (g: Guess, v: number) => (g.log ? Math.log(v / g.min) / Math.log(g.max / g.min) : (v - g.min) / (g.max - g.min));
const fmt = (g: Guess, v: number) => `${nf.format(v)}${g.unit ? ' ' + g.unit : ''}`;

export function initGuess(daily: Daily) {
  const $ = (id: string) => document.getElementById(id)!;
  const range = $('g-range') as HTMLInputElement; const val = $('g-val'); const lock = $('g-lock') as HTMLButtonElement;
  const ruler = $('ruler'); const mark = $('g-true'); const reveal = $('g-reveal');
  const share = $('share-fact') as HTMLButtonElement;
  const n = daily.guesses.length;
  let gi = daily.gi; let g = daily.guesses[gi]; let touched = false;
  range.min = '0'; range.max = '1000'; range.step = '1';

  const paintVal = () => { const v = toVal(g, +range.value / 1000); val.textContent = touched ? fmt(g, v) : 'Slide to guess'; val.style.setProperty('--t', String(+range.value / 1000)); range.setAttribute('aria-valuetext', fmt(g, v)); };
  const setUp = (i: number) => {
    gi = i; g = daily.guesses[i]; touched = false;
    $('g-q').textContent = g.q; $('g-min').textContent = nf.format(g.min); $('g-max').textContent = nf.format(g.max);
    range.value = '500'; range.disabled = false; ruler.classList.remove('done'); ruler.classList.toggle('log', !!g.log);
    mark.hidden = true; reveal.hidden = true; lock.hidden = false; lock.disabled = true;
    paintVal();
    const seen = load()[i];
    if (seen) { range.value = String(Math.round(toT(g, seen.g) * 1000)); touched = true; paintVal(); show(seen.g, true); }
  };
  range.addEventListener('input', () => { touched = true; lock.disabled = false; paintVal(); });

  const verdict = (guess: number) => {
    const err = Math.abs(toT(g, guess) - toT(g, g.a));
    return err < 0.025 ? 'Spot on.' : err < 0.08 ? 'Very close.' : err < 0.2 ? 'Not bad.' : 'Way off. Now you will remember it.';
  };
  const show = (guess: number, quiet = false) => {
    const f = daily.facts[g.fact];
    range.disabled = true; lock.hidden = true; ruler.classList.add('done');
    mark.style.setProperty('--t', String(Math.max(0, Math.min(1, toT(g, g.a)))));
    mark.textContent = g.show ?? fmt(g, g.a); mark.hidden = false;
    if (!quiet) { mark.classList.remove('land'); void mark.offsetWidth; mark.classList.add('land'); }
    $('g-verdict').innerHTML = '';
    const b = document.createElement('strong'); b.textContent = verdict(guess);
    $('g-verdict').append(b, ` You said ${fmt(g, guess)}. The answer is ${g.show ?? fmt(g, g.a)}.`);
    $('f-text').textContent = f.text; $('f-why').textContent = f.why; ($('f-src') as HTMLAnchorElement).href = f.source.url;
    share.dataset.text = `${g.q} I guessed ${fmt(g, guess)}. The answer: ${g.show ?? fmt(g, g.a)}. ${f.why}`;
    reveal.hidden = false;
  };
  lock.addEventListener('click', () => {
    const guess = toVal(g, +range.value / 1000);
    const s = load(); s[gi] = { g: guess, day: today() }; keep(s);
    show(guess);
  });
  // Another: the next question you have not answered yet.
  $('g-again').addEventListener('click', () => {
    const s = load();
    for (let k = 1; k <= n; k++) { const i = (gi + k) % n; if (!s[i]) return setUp(i); }
    setUp((gi + 1) % n);
  });
  share.addEventListener('click', async () => {
    const text = share.dataset.text + ' Guess yours: ' + location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); share.textContent = 'Copied'; setTimeout(() => (share.textContent = 'Share this'), 2000); }
    } catch {}
  });
  setUp(gi);

  // Recall: one question from an earlier day, as a three-way choice. Pulling an answer back out of
  // memory a day or more later is what makes it last (retrieval practice with spacing).
  const s = load();
  const old = Object.entries(s).filter(([i, x]) => x.day < today() && !x.r && +i !== gi && daily.guesses[+i]).sort((a, b) => b[1].day - a[1].day)[0];
  if (!old) return;
  const ri = +old[0]; const rg = daily.guesses[ri];
  const lin = !rg.log; const span = rg.max - rg.min;
  const near = (v: number) => (lin ? Math.round(Math.max(rg.min, Math.min(rg.max, v)) / (rg.step ?? 1)) * (rg.step ?? 1) : round2(Math.max(rg.min, Math.min(rg.max, v))));
  let opts = [rg.a, near(lin ? rg.a - span * 0.22 : rg.a / 6), near(lin ? rg.a + span * 0.22 : rg.a * 6)];
  opts = [...new Set(opts)]; if (opts.length < 3) opts.push(near(lin ? rg.a + span * 0.4 : rg.a * 40));
  opts.sort(() => Math.random() - 0.5);
  $('recall-q').textContent = rg.q;
  const box = $('recall-opts'); const out = $('recall-out');
  for (const o of opts) {
    const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = fmt(rg, o);
    btn.addEventListener('click', () => {
      const right = o === rg.a;
      box.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.textContent === fmt(rg, rg.a)) x.classList.add('right'); });
      if (!right) btn.classList.add('wrong');
      out.textContent = right ? 'You remembered.' : `It was ${rg.show ?? fmt(rg, rg.a)}. It will come back again another day.`;
      const st = load(); if (st[ri]) { if (right) st[ri].r = true; else st[ri].day = today(); keep(st); }
    });
    box.append(btn);
  }
  $('recall').hidden = false;
}
