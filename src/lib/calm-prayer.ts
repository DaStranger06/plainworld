// The prayer room's own things: prayer times board, qibla compass, Bismillah panel, a daily du'a,
// wudu water, bakhoor smoke, the curtain, the moon in the window and the light on the floor.
// No music, bells or tones here: the only sounds are water, wood and the recitation.
import { prayerTimes, methodFor, METHODS, PRAYERS, ARABIC, qibla, compassWord, hijri, type PrayerName } from './prayer-times';
import { zoneInfo } from './season';
import { moonPhase, sunAltitude } from './ambient';
import type { Engine } from './calm-audio';
import { DEEDS, dayKey, ticksFor, hadithFor } from '../data/sunnah';

type Ctx = {
  room: HTMLElement; engine: () => Promise<Engine>; chip: (t: string, ms?: number) => void;
  press: (el: Element, go: (ev?: Event) => void) => void;
  openSheet: (build: (c: HTMLElement) => void, wide?: boolean, close?: () => void) => void; closeSheet: () => void;
};

const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const hm = (d: Date | null) => (d ? new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(d) : '–');

// Du'as from the Qur'an, one a day; tap again for the next. Text and translation come from the
// AlQuran Cloud API (the same source as the reader), so nothing is retyped by hand.
const DUAS = ['2:201', '3:8', '7:23', '14:40', '17:24', '18:10', '20:114', '21:87', '23:118', '25:74', '28:24', '2:286'];

export function initPrayer(ctx: Ctx) {
  const { room, engine, chip, press, openSheet, closeSheet } = ctx;
  const scene = document.querySelector<SVGSVGElement>('.scene[data-room="prayer"]');
  if (!scene) return;
  const $ = <T extends Element>(s: string) => scene.querySelector<T>(s);

  // Where: a place you shared for this (kept on this device), else your time zone's main city.
  const z = zoneInfo(TZ);
  const place = () => store.get<{ lat: number; lon: number; exact?: boolean } | null>('pw-prayer-at', null) ?? { lat: z?.[0] ?? 21.4, lon: z?.[1] ?? 39.8, exact: false };
  const city = z ? TZ.split('/').pop()!.replace(/_/g, ' ') : '';
  const method = () => METHODS[store.get('pw-prayer-method', '')] ?? methodFor(z?.[2] ?? '');
  const asrRule = () => store.get<1 | 2>('pw-prayer-asr', method().asr);

  const today = (d = new Date()) => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d); const g = (t: string) => +p.find((x) => x.type === t)!.value; return [g('year'), g('month'), g('day')] as const; };
  const timesFor = (d = new Date()) => { const [y, m, dd] = today(d); const { lat, lon } = place(); return prayerTimes(y, m, dd, lat, lon, method(), asrRule()); };
  const nextPrayer = () => {
    const now = new Date(); const t = timesFor(now);
    const n = PRAYERS.filter((p) => p !== 'Sunrise').find((p) => t[p] && t[p]! > now);
    if (n) return { name: n as PrayerName, at: t[n]! };
    const tm = timesFor(new Date(now.getTime() + 86400000)); return { name: 'Fajr' as PrayerName, at: tm.Fajr! };
  };

  // ---- The board on the wall ----
  const nK = $('#pr-next-k'), nN = $('#pr-next-n'), nT = $('#pr-next-t'), nH = $('#pr-hijri');
  const left = (ms: number) => { const m = Math.round(ms / 60000); return m < 60 ? `in ${m} min` : `in ${Math.floor(m / 60)} h ${m % 60} min`; };
  const paintBoard = () => {
    const n = nextPrayer();
    if (nK) nK.textContent = `Next · ${left(n.at.getTime() - Date.now())}`;
    if (nN) nN.textContent = n.name;
    if (nT) nT.textContent = hm(n.at);
    if (nH) nH.textContent = hijri(new Date(), TZ);
  };
  paintBoard(); setInterval(paintBoard, 30000);

  const timesCard = () => openSheet((c) => {
    const t = timesFor(); const n = nextPrayer(); const { exact } = place();
    c.append(el('h3', '', 'Prayer times today'));
    const sub = el('p', 'pr-sub', `${hijri(new Date(), TZ)} · ${exact ? 'your location' : city || 'Makkah time (share your location for yours)'}`); c.append(sub);
    const list = el('div', 'pr-times');
    for (const p of PRAYERS) {
      const row = el('div', p === n.name && n.at.getDate() === new Date().getDate() ? 'next' : p === 'Sunrise' ? 'sun' : '');
      row.append(el('span', '', p), el('span', 'ar', ARABIC[p]), el('b', '', hm(t[p])));
      row.querySelector('.ar')!.setAttribute('lang', 'ar');
      list.append(row);
    }
    c.append(list);
    const asr = el('div', 'srow pr-asr'); asr.append(el('span', '', 'Asr'));
    for (const [v, label] of [[1, 'Standard'], [2, 'Hanafi']] as const) {
      const b = el('button', asrRule() === v ? 'on' : '', label); b.type = 'button'; b.setAttribute('aria-pressed', String(asrRule() === v));
      b.onclick = () => { store.set('pw-prayer-asr', v); paintBoard(); timesCard(); }; asr.append(b);
    }
    c.append(asr);
    const acts = el('div', 'acts');
    if (!exact && navigator.geolocation) {
      const loc = el('button', '', 'Use my exact location'); loc.type = 'button';
      loc.onclick = () => { loc.textContent = 'Finding you…'; navigator.geolocation.getCurrentPosition((p) => { store.set('pw-prayer-at', { lat: Math.round(p.coords.latitude * 100) / 100, lon: Math.round(p.coords.longitude * 100) / 100, exact: true }); paintBoard(); paintCompass(); timesCard(); }, () => { loc.textContent = 'Location not allowed'; }, { maximumAge: 3600000, timeout: 15000 }); };
      acts.append(loc);
    }
    const ok = el('button', 'main', 'Done'); ok.type = 'button'; ok.onclick = closeSheet; acts.append(ok);
    c.append(acts, el('p', 'meta', `${method().name}. Worked out on this device; your mosque may differ by a few minutes.`));
  });
  const board = $('[data-pr="times"]'); if (board) press(board, timesCard);
  document.getElementById('pt-btn')?.addEventListener('click', () => { room.scrollIntoView({ behavior: 'smooth', block: 'center' }); timesCard(); });

  // ---- Qibla compass: the needle turns to the Kaaba's bearing from north (north is up the room) ----
  const needle = $<SVGGElement>('#pr-needle');
  const paintCompass = (spin = 0) => { const { lat, lon } = place(); needle?.setAttribute('style', `transform: rotate(${qibla(lat, lon) + spin}deg)`); };
  paintCompass();
  const compass = $('[data-pr="qibla"]');
  if (compass) press(compass, async () => {
    const { lat, lon, exact } = place(); const b = qibla(lat, lon);
    paintCompass(-360); requestAnimationFrame(() => requestAnimationFrame(() => paintCompass()));
    chip(`Qibla${exact ? '' : city ? ` from ${city}` : ''}: ${Math.round(b)}° from north, ${compassWord(b)}`, 7000);
    const e = await engine(); e.burst(e.ctx.currentTime, 0.04, 0.05, 'bandpass', 3200, 4, e.master, 0.3);
  });

  // ---- Bismillah panel ----
  const calli = $('[data-pr="calli"]');
  if (calli) press(calli, () => openSheet((c) => {
    c.append(el('h3', '', 'Bismillah'));
    const ar = el('p', 'pr-ar', 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'); ar.lang = 'ar'; ar.dir = 'rtl';
    c.append(ar, el('p', 'pr-tl', 'Bismillāhir-raḥmānir-raḥīm'), el('p', '', 'In the name of Allah, the Entirely Merciful, the Especially Merciful.'),
      el('p', 'meta', 'It opens every surah of the Qur\'an but one (At-Tawba), and many Muslims say it before eating, travelling or starting work.'));
    const acts = el('div', 'acts'); const ok = el('button', 'main', 'Done'); ok.type = 'button'; ok.onclick = closeSheet; acts.append(ok); c.append(acts);
  }));

  // ---- A du'a from the Qur'an ----
  let di = (Math.floor(Date.now() / 86400000)) % DUAS.length;
  const books = $('[data-pr="dua"]');
  const duaCard = () => openSheet(async (c) => {
    const ref = DUAS[di]; const tr = (document.getElementById('q-tr-lang') as HTMLSelectElement | null)?.value || 'en.sahih';
    c.append(el('h3', '', 'A du\'a from the Qur\'an'));
    const ar = el('p', 'pr-ar', '…'); ar.lang = 'ar'; ar.dir = 'rtl'; const en = el('p', '', ''); const meta = el('p', 'meta', '');
    const acts = el('div', 'acts'); const nx = el('button', '', 'Another'); nx.type = 'button'; nx.onclick = () => { di = (di + 1) % DUAS.length; duaCard(); };
    const ok = el('button', 'main', 'Done'); ok.type = 'button'; ok.onclick = closeSheet; acts.append(nx, ok);
    c.append(ar, en, meta, acts);
    const key = `pw-dua-${ref}-${tr}`; let v = store.get<{ ar: string; tr: string; s: string } | null>(key, null);
    if (!v) try {
      const r = await fetch(`https://api.alquran.cloud/v1/ayah/${ref}/editions/quran-uthmani,${tr}`); const j = await r.json();
      v = { ar: j.data[0].text, tr: j.data[1].text, s: j.data[0].surah.englishName }; store.set(key, v);
    } catch { ar.textContent = ''; en.textContent = 'This needs a connection. Try again in a moment.'; return; }
    ar.textContent = v.ar; en.textContent = v.tr; meta.textContent = `Qur'an ${ref} · ${v.s}`;
  });
  if (books) press(books, duaCard);

  // ---- A hadith: the open book on the little stand. One a day, "Another" for the next. ----
  let hstep = 0;
  const hadithBody = (c: HTMLElement) => {
    const h = hadithFor(new Date(), hstep);
    c.append(el('p', 'pr-hadith', `“${h.en}”`), el('p', 'meta', `${h.by} · ${h.ref}`));
  };
  const hadithCard = () => openSheet((c) => {
    c.append(el('h3', '', 'A hadith')); hadithBody(c);
    const acts = el('div', 'acts'); const nx = el('button', '', 'Another'); nx.type = 'button'; nx.onclick = () => { hstep++; hadithCard(); };
    const ok = el('button', 'main', 'Done'); ok.type = 'button'; ok.onclick = closeSheet; acts.append(nx, ok); c.append(acts);
  });
  const stand = $('[data-pr="hadith"]'); if (stand) press(stand, hadithCard);

  // ---- Today's good deeds: a card on the wall. Ticks stay on this device and clear at midnight. ----
  const deedsKey = 'pw-prayer-deeds';
  const done = () => ticksFor(store.get<{ day: string; done: string[] } | null>(deedsKey, null), dayKey());
  const dCount = $('#pr-deeds-n'); const dTicks = [...scene.querySelectorAll<SVGElement>('.pr-tick')];
  const paintDeeds = () => {
    const d = done(); if (dCount) dCount.textContent = `${d.length} / ${DEEDS.length}`;
    DEEDS.forEach((x, i) => dTicks[i]?.classList.toggle('on', d.includes(x.id)));
  };
  paintDeeds(); setInterval(paintDeeds, 60000);
  const deedsCard = () => openSheet((c) => {
    c.append(el('h3', '', 'Today'), el('p', 'pr-sub', 'Small things, done gently. Tick what you did; tomorrow starts fresh.'));
    const list = el('div', 'pr-deeds');
    const note = el('p', 'pr-alldone', '');
    const sync = () => { const d = done(); note.textContent = d.length === DEEDS.length ? 'All done today. May Allah accept it from you.' : ''; };
    for (const x of DEEDS) {
      const row = el('label', 'pr-deed'); const box = el('input'); box.type = 'checkbox'; box.checked = done().includes(x.id);
      const txt = el('span'); txt.append(el('b', '', x.label), el('small', '', `${x.why} (${x.ref})`));
      box.onchange = () => {
        const d = new Set(done()); box.checked ? d.add(x.id) : d.delete(x.id);
        store.set(deedsKey, { day: dayKey(), done: [...d] }); paintDeeds(); sync();
      };
      row.append(box, txt); list.append(row);
    }
    sync(); c.append(list, note);
    const hd = el('div', 'pr-today-hadith'); hd.append(el('h4', '', 'Today\'s hadith')); hadithBody(hd); c.append(hd);
    const acts = el('div', 'acts'); const ok = el('button', 'main', 'Done'); ok.type = 'button'; ok.onclick = closeSheet; acts.append(ok); c.append(acts);
    c.append(el('p', 'meta', 'Kept on this device only. No streaks, nothing counted against you.'));
  });
  const deeds = $('[data-pr="deeds"]'); if (deeds) press(deeds, deedsCard);

  // ---- Wudu: tip the ewer over the basin ----
  const wudu = $('[data-pr="wudu"]');
  let pouring = false;
  if (wudu) press(wudu, async () => {
    if (pouring) return; pouring = true;
    wudu.classList.remove('pouring'); void (wudu as SVGElement).getBoundingClientRect(); wudu.classList.add('pouring');
    chip('Wudu: hands, mouth, nose, face, arms, head, ears, feet', 6000);
    const e = await engine(); const t = e.ctx.currentTime;
    e.burst(t + 0.55, 2.4, 0.09, 'bandpass', 1400, 0.8, e.master, -0.5, 'pink', 0.25);
    for (let i = 0; i < 10; i++) e.burst(t + 0.7 + i * 0.22 + Math.random() * 0.1, 0.03, 0.04, 'bandpass', 900 + Math.random() * 1600, 3, e.master, -0.5);
    setTimeout(() => { wudu.classList.remove('pouring'); pouring = false; }, 3600);
  });

  // ---- Bakhoor ----
  const incense = $('[data-pr="incense"]');
  if (incense) press(incense, async () => {
    const on = incense.getAttribute('aria-pressed') !== 'true';
    incense.setAttribute('aria-pressed', String(on)); incense.setAttribute('aria-label', on ? 'Put out the incense' : 'Light the incense');
    if (on) { chip('Bakhoor: oud chips warming on the coal', 4000); const e = await engine(); e.burst(e.ctx.currentTime, 0.35, 0.05, 'highpass', 3000, 0.7, e.master, 0.6, 'pink', 0.02); }
  });

  // ---- Curtain: drawn across, the room goes dim and the window light leaves the floor ----
  const curtain = $('[data-pr="curtain"]');
  if (curtain) press(curtain, async () => {
    const drawn = !scene.classList.contains('drawn');
    scene.classList.toggle('drawn', drawn); room.classList.toggle('pr-dim', drawn);
    curtain.setAttribute('aria-pressed', String(drawn)); curtain.setAttribute('aria-label', drawn ? 'Open the curtain' : 'Draw the curtain');
    const e = await engine(); e.burst(e.ctx.currentTime, 0.7, 0.05, 'bandpass', 2600, 0.6, e.master, -0.4, 'pink', 0.08);
  });

  // ---- Moon and floor light: the real moon phase, and the patch slides with the sun ----
  const moon = $<SVGPathElement>('#pr-moon-lit'); const patch = $<SVGGElement>('#pr-patch-shape');
  const paintSky = () => {
    const now = new Date(); const ph = moonPhase(now); const r = 8, cx = 510, cy = 112;
    // Lit part: the outer half on the lit side plus the terminator, an ellipse of width r·cos(2π·phase).
    const k = Math.cos(ph * 2 * Math.PI); const right = ph < 0.5; const s = right ? 1 : 0;
    const tx = Math.abs(k) * r; const inner = k > 0 ? (right ? 0 : 1) : (right ? 1 : 0);
    moon?.setAttribute('d', `M${cx} ${cy - r}A${r} ${r} 0 0 ${s} ${cx} ${cy + r}A${tx.toFixed(2)} ${r} 0 0 ${inner} ${cx} ${cy - r}z`);
    // Morning light comes in from one side, evening from the other: skew the patch with the hour.
    const { lat, lon } = place(); const h = now.getHours() + now.getMinutes() / 60;
    const skew = Math.max(-0.55, Math.min(0.55, (h - 12.5) * -0.08)); const up = sunAltitude(now, lat, lon);
    const len = up > 5 ? 0.42 + Math.max(0, (35 - up) / 35) * 0.25 : 0.42;
    patch?.setAttribute('transform', `matrix(1 0 ${skew.toFixed(3)} ${(-len).toFixed(3)} ${(-skew * 310).toFixed(1)} ${(458 + len * 310).toFixed(1)})`);
  };
  paintSky(); setInterval(paintSky, 300000);
}
