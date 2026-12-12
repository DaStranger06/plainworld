// The Hangout room: layout, hand-drawn art and the light plan. The room is 1000 x 700 units.
// The art is drawn fully lit as SVG, then darkened through a light map (LIGHTS below) once per
// screen size, the way a real bar is lit: a very low warm ambient, with pools of light from
// candles, lamps, the back bar, the neon and the rain-blue window. Everything that moves is drawn
// on top each frame by src/lib/hangout-room.ts.
// Original art: a small late-night jazz cafe on a rainy harbour planet. No real place, show or brand.

export const W = 1000;
export const H = 700;
export const FLOOR = { top: 484, bottom: 690, left: 22, right: 984 };
export const DOOR = { x: 74, y: 500 };
export const BAR = { x0: 505, x1: 815, top: 392, front: 478 };
export const JUKEBOX = { x0: 438, x1: 500, y0: 312, y1: 470 };
export const WINDOW = { x0: 150, x1: 420, y0: 120, y1: 380, blinds: 196 };
export const MACHINE = { x: 576, y: 372 };
export const SPOT = { x: 905, y: 40 };
export const LAMPS = [{ x: 205, y: 120 }, { x: 420, y: 128 }];
export const FAN = { x: 300, y: 54 };
export const NEON = { x: 660, y: 140 };
export const CAT = { x: 900, y: 316 };
export const PIANO = { x0: 846, x1: 958, keysY: 394 };
export const BOARD = { x0: 852, x1: 960, y0: 150, y1: 268 };
export const BARISTA_HOME = 690;
/** The dartboard on the wall above the door. */
export const DART = { x: 74, y: 176, r: 24 };
/** The worn rug in front of the stage: the dance floor. */
export const RUG = { x: 760, y: 580, rx: 150, ry: 34 };
/** The two bottle shelves on the back bar: tap a bottle and it rings like a tuned glass. 8 slots a shelf. */
export const BOTTLES = { x0: 540, x1: 780, rows: [{ y0: 198, y1: 246 }, { y0: 252, y1: 300 }] };
/** The double bass leaning on the stage. */
export const BASS = { x0: 952, x1: 1000, y0: 288, y1: 432, cx: 975 };
/** The front door (knock) and the espresso machine on the counter (steam). */
export const DOORWAY = { x0: 30, x1: 118, y0: 242, y1: 470 };
export const STEAMER = { x0: 544, x1: 610, y0: 334, y1: 396 };

export const COLOURS = ['#ffb44d', '#ff6f61', '#ff7ab8', '#b98cff', '#6fa8ff', '#57e3ff', '#5cf2a6', '#d8ff6a'];
export const DRINKS = [
  { id: 'espresso', name: 'Espresso', fill: '#3a1d10' },
  { id: 'latte', name: 'Latte', fill: '#c99a6b' },
  { id: 'cocoa', name: 'Hot chocolate', fill: '#5a2c1a' },
  { id: 'tea', name: 'Jasmine tea', fill: '#c9a24a' },
  { id: 'soda', name: 'Night soda', fill: '#6a3cff' },
];

export type Seat = { x: number; y: number; base: number };
export const TABLES = [{ x: 200, y: 600 }, { x: 420, y: 662 }, { x: 664, y: 612 }, { x: 870, y: 646 }];
export const CANDLES = TABLES.map((t) => ({ x: t.x + 14, y: t.y - 47 }));
export const SEATS: Seat[] = [
  ...[560, 610, 660, 710, 760].map((x) => ({ x, y: 470, base: 506 })),
  ...TABLES.flatMap((t) => [{ x: t.x - 47, y: t.y - 30, base: t.y + 2 }, { x: t.x + 47, y: t.y - 30, base: t.y + 2 }]),
  { x: 900, y: 436, base: 458 },
];
export const PIANO_SEAT = SEATS.length - 1;
export const OBSTACLES = TABLES.map((t) => ({ x: t.x, y: t.y, rx: 34, ry: 14 }));

/** Light sources baked into the light map: [x, y, radius x, radius y, colour, strength]. */
export const LIGHTS: [number, number, number, number, string, number][] = [
  // back bar: backlit bottles and the counter under them
  [660, 262, 150, 110, '#ffcf8a', 1], [660, 395, 190, 40, '#ffb870', 0.75],
  // neon spill on the wall and counter top
  [600, 140, 140, 90, '#5fe7ff', 0.55], [720, 150, 130, 90, '#ff5fa8', 0.55], [660, 420, 220, 60, '#c77dff', 0.25],
  // pendant lamps: small warm pools
  [205, 175, 70, 70, '#ffc477', 0.7], [205, 590, 120, 40, '#ffc477', 0.55], [420, 185, 70, 70, '#ffc477', 0.6], [420, 650, 120, 40, '#ffc477', 0.5],
  // candles on each table (the flicker is drawn live on top)
  ...TABLES.map((t) => [t.x + 10, t.y - 30, 110, 70, '#ffb062', 0.6] as [number, number, number, number, string, number]),
  // the window: cold rain light, with a magenta wash from the neon across the street
  [285, 250, 170, 150, '#6f8fff', 0.55], [300, 470, 200, 50, '#7f6cff', 0.25], [380, 330, 90, 70, '#ff4fa3', 0.35],
  // jukebox, stage spotlight, door crack, espresso machine
  [470, 390, 70, 90, '#ff8a5c', 0.6], [905, 360, 120, 150, '#bcd6ff', 0.7], [905, 470, 130, 34, '#bcd6ff', 0.5], [760, 580, 170, 50, '#ff9a6a', 0.3],
  [74, 470, 60, 20, '#ffcf8a', 0.5], [578, 372, 50, 30, '#ffd9a0', 0.4],
  // the chalkboard has its own little picture light
  [906, 200, 80, 70, '#ffd9a0', 0.55],
  // fill: a warm wall sconce by the door, and the floor in front catching the table lamps,
  // so no corner of the room goes to black
  [120, 330, 150, 150, '#ffc98a', 0.45], [130, 560, 200, 80, '#ffb878', 0.35], [520, 650, 520, 110, '#ffb070', 0.42],
  [470, 230, 120, 100, '#ffc98a', 0.25],
];
// The room's ambient: low enough to keep the late-night mood, high enough that every corner reads.
export const AMBIENT = '#5a4a68';

let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r1 = (n: number) => Math.round(n * 10) / 10;

// ---------- Background ----------
function cityAndSky() {
  const { x0, x1, y0, y1 } = WINDOW;
  let stars = '';
  for (let i = 0; i < 50; i++) stars += `<circle cx="${r1(x0 + rand() * (x1 - x0))}" cy="${r1(y0 + rand() * 150)}" r="${r1(0.4 + rand() * 0.8)}" fill="#e9e4ff" opacity="${r1(0.25 + rand() * 0.5)}"/>`;
  let far = ''; let near = ''; let lit = '';
  for (let x = x0 - 10; x < x1;) {
    const w = 14 + rand() * 22; const h = 40 + rand() * 70;
    far += `<rect x="${r1(x)}" y="${r1(y1 - 40 - h)}" width="${r1(w)}" height="${r1(h + 40)}"/>`;
    if (rand() < 0.3) far += `<rect x="${r1(x + w / 2 - 1)}" y="${r1(y1 - 40 - h - 14)}" width="2" height="14"/>`;
    x += w + rand() * 4;
  }
  for (let x = x0 - 6; x < x1;) {
    const w = 22 + rand() * 30; const h = 20 + rand() * 60;
    near += `<rect x="${r1(x)}" y="${r1(y1 - h)}" width="${r1(w)}" height="${r1(h)}"/>`;
    for (let wy = y1 - h + 6; wy < y1 - 4; wy += 7) for (let wx = x + 4; wx < x + w - 4; wx += 6) {
      if (rand() < 0.2) lit += `<rect x="${r1(wx)}" y="${r1(wy)}" width="2.6" height="3.2" fill="${rand() < 0.75 ? '#ffcf7a' : '#9fe6ff'}" opacity="${r1(0.55 + rand() * 0.45)}"/>`;
    }
    x += w + 2 + rand() * 6;
  }
  return `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a22"/><stop offset="0.65" stop-color="#1a1c46"/><stop offset="1" stop-color="#3a2450"/></linearGradient>
    <radialGradient id="planet" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#e8b48c"/><stop offset="0.55" stop-color="#a8606a"/><stop offset="1" stop-color="#4a2848"/></radialGradient>
    <clipPath id="win"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath>
  </defs>
  <g clip-path="url(#win)">
    <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#sky)"/>
    ${stars}
    <ellipse cx="330" cy="300" rx="190" ry="26" transform="rotate(-14 330 300)" fill="none" stroke="#e8b48c" stroke-opacity="0.3" stroke-width="7"/>
    <circle cx="330" cy="300" r="112" fill="url(#planet)"/>
    <g opacity="0.3" fill="none" stroke="#5a2a48" stroke-width="7"><path d="M222 268 q108 -22 216 6"/><path d="M220 302 q110 -16 220 10"/><path d="M232 340 q100 -10 196 8"/></g>
    <path d="M 194.9 330 A 190 26 0 0 0 512 268" transform="rotate(-14 330 300)" fill="none" stroke="#f0c39a" stroke-opacity="0.45" stroke-width="6"/>
    <g fill="#221c3e" opacity="0.95">${far}</g>
    <g fill="#100c1f">${near}</g>
    ${lit}
    <!-- a neon sign on the building across the street -->
    <rect x="356" y="296" width="44" height="66" rx="3" fill="#160c1c"/>
    <path d="M364 306 v46 M378 306 v46 M392 306 v46" stroke="#ff4fa3" stroke-width="3" stroke-linecap="round"/>
    <!-- venetian blinds, half down -->
    ${Array.from({ length: Math.floor((WINDOW.blinds - y0) / 7) }, (_, i) => `<rect x="${x0}" y="${y0 + i * 7}" width="${x1 - x0}" height="5.4" fill="#c9b9a0"/><rect x="${x0}" y="${y0 + i * 7 + 4}" width="${x1 - x0}" height="1.4" fill="#6b5a48"/>`).join('')}
    <rect x="${x0}" y="${WINDOW.blinds - 2}" width="${x1 - x0}" height="5" fill="#8a7860"/>
    <line x1="${x0 + 40}" y1="${y0}" x2="${x0 + 40}" y2="${WINDOW.blinds + 30}" stroke="#d8cbb4" stroke-width="0.8"/><circle cx="${x0 + 40}" cy="${WINDOW.blinds + 31}" r="2" fill="#d8cbb4"/>
  </g>`;
}

function shelves() {
  let s = '';
  const cols = ['#c98a2e', '#5f8f4a', '#d9d2c0', '#8a3a2c', '#3d6c7a', '#b46a2a', '#e0c37a'];
  for (const sy of [246, 300]) {
    s += `<rect x="540" y="${sy}" width="240" height="5" fill="#5a3522"/><rect x="540" y="${sy + 5}" width="240" height="2" fill="#2a160e"/>`;
    for (let x = 548; x < 770;) {
      const w = 9 + rand() * 7; const h = 22 + rand() * 18; const c = cols[Math.floor(rand() * cols.length)];
      if (rand() < 0.15) { x += 10; continue; }
      s += `<rect x="${r1(x)}" y="${r1(sy - h)}" width="${r1(w)}" height="${r1(h)}" rx="2" fill="${c}" opacity="0.9"/>`
        + `<rect x="${r1(x + w / 2 - 2)}" y="${r1(sy - h - 9)}" width="4" height="10" fill="${c}" opacity="0.9"/>`
        + `<rect x="${r1(x + 1.5)}" y="${r1(sy - h + 3)}" width="1.6" height="${r1(h - 6)}" fill="#fff" opacity="0.45"/>`
        + `<rect x="${r1(x + 1)}" y="${r1(sy - h * 0.6)}" width="${r1(w - 2)}" height="${r1(h * 0.28)}" fill="#efe6d2" opacity="0.55"/>`;
      x += w + 3 + rand() * 4;
    }
  }
  // cups stacked on top of the machine side, and jars of beans
  s += [548, 562].map((x) => `<rect x="${x}" y="225" width="11" height="21" rx="2" fill="#d9cdb4" opacity="0.8"/><rect x="${x}" y="228" width="11" height="8" fill="#5a3320" opacity="0.8"/>`).join('');
  return s;
}

function floor() {
  let s = `<rect x="0" y="470" width="${W}" height="${H - 470}" fill="url(#floorg)"/>`;
  for (let i = -16; i <= 16; i++) {
    const xt = 500 + i * 40; const xb = 500 + i * 40 * 2.1;
    s += `<line x1="${xt}" y1="470" x2="${r1(xb)}" y2="${H}" stroke="#150c08" stroke-width="1.4" opacity="0.6"/>`;
  }
  for (let k = 0; k < 7; k++) {
    const y = 470 + Math.pow(k / 7, 1.6) * 230 + 8;
    for (let i = -16; i <= 16; i++) if (rand() < 0.35) {
      const t = (y - 470) / 230; const xa = 500 + i * 40 * (1 + 1.1 * t); const xb2 = 500 + (i + 1) * 40 * (1 + 1.1 * t);
      s += `<line x1="${r1(xa)}" y1="${r1(y)}" x2="${r1(xb2)}" y2="${r1(y)}" stroke="#150c08" stroke-width="1" opacity="0.45"/>`;
    }
  }
  // a worn rug in front of the stage
  s += `<ellipse cx="760" cy="580" rx="150" ry="34" fill="#4a1e24" opacity="0.7"/><ellipse cx="760" cy="580" rx="136" ry="28" fill="none" stroke="#c9a15a" stroke-width="1.4" opacity="0.4"/>`;
  return s;
}

export function backgroundSvg(px: number, py: number) {
  seed = 11;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${py}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a3a"/><stop offset="1" stop-color="#4a3040"/></linearGradient>
    <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e3a27"/><stop offset="1" stop-color="#7a5034"/></linearGradient>
    <linearGradient id="mirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3c4e58"/><stop offset="0.5" stop-color="#2a3a44"/><stop offset="1" stop-color="#34464f"/></linearGradient>
    <linearGradient id="juke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a2e1c"/><stop offset="0.5" stop-color="#9a5a32"/><stop offset="1" stop-color="#5a2e1c"/></linearGradient>
    <pattern id="stripe" width="18" height="10" patternUnits="userSpaceOnUse"><rect width="1.4" height="10" fill="#1d1320" opacity="0.6"/><rect x="9" width="0.8" height="10" fill="#5a4060" opacity="0.5"/></pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#paper)"/>
  <rect width="${W}" height="470" fill="url(#stripe)"/>
  <rect width="${W}" height="46" fill="#1a1218"/>
  ${[90, 330, 600, 860].map((x) => `<rect x="${x}" y="0" width="34" height="50" fill="#24181c"/>`).join('')}
  <!-- wainscot -->
  <rect y="352" width="${W}" height="118" fill="#22392e"/>
  <rect y="350" width="${W}" height="5" fill="#c9a15a" opacity="0.8"/>
  ${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 80 + 8}" y="366" width="64" height="92" rx="2" fill="none" stroke="#132019" stroke-width="2"/>`).join('')}
  <rect y="462" width="${W}" height="10" fill="#140d0a"/>
  <!-- door -->
  <rect x="26" y="238" width="96" height="234" fill="#120b0a"/>
  <rect x="32" y="244" width="84" height="226" fill="#5a3020"/>
  <rect x="40" y="254" width="68" height="94" rx="3" fill="#43241a"/><rect x="40" y="360" width="68" height="100" rx="3" fill="#43241a"/>
  <circle cx="74" cy="296" r="20" fill="#18284a" stroke="#c9a15a" stroke-width="3"/>
  <circle cx="104" cy="368" r="3.4" fill="#e0b86a"/>
  <!-- a brass wall sconce between door and window -->
  <rect x="132" y="214" width="6" height="16" fill="#8a6a3a"/><path d="M126 214 h18 l-4 -14 h-10 z" fill="#e8c890"/>
  <!-- coat stand by the door -->
  <line x1="136" y1="470" x2="136" y2="300" stroke="#2a1a12" stroke-width="3"/>
  <path d="M136 306 l-12 -8 M136 306 l12 -8" stroke="#2a1a12" stroke-width="2.4"/>
  <path d="M124 300 q-8 30 -2 66 q8 4 16 0 q4 -36 -2 -64 z" fill="#3a2a4a"/>
  <path d="M146 304 q10 6 6 22 q-6 4 -12 0 z" fill="#7a2a2a"/>
  <!-- window -->
  <rect x="${WINDOW.x0 - 12}" y="${WINDOW.y0 - 12}" width="${WINDOW.x1 - WINDOW.x0 + 24}" height="${WINDOW.y1 - WINDOW.y0 + 24}" rx="4" fill="#120b0a"/>
  ${cityAndSky()}
  <g fill="#3a2016">
    <rect x="${WINDOW.x0 - 8}" y="${WINDOW.y0 - 8}" width="${WINDOW.x1 - WINDOW.x0 + 16}" height="8"/>
    <rect x="${WINDOW.x0 - 8}" y="${WINDOW.y1}" width="${WINDOW.x1 - WINDOW.x0 + 16}" height="12"/>
    <rect x="${WINDOW.x0 - 8}" y="${WINDOW.y0 - 8}" width="8" height="${WINDOW.y1 - WINDOW.y0 + 16}"/>
    <rect x="${WINDOW.x1}" y="${WINDOW.y0 - 8}" width="8" height="${WINDOW.y1 - WINDOW.y0 + 16}"/>
    <rect x="${(WINDOW.x0 + WINDOW.x1) / 2 - 3}" y="${WINDOW.y0}" width="6" height="${WINDOW.y1 - WINDOW.y0}"/>
  </g>
  <rect x="${WINDOW.x0 - 16}" y="${WINDOW.y1 + 8}" width="${WINDOW.x1 - WINDOW.x0 + 32}" height="9" fill="#6a3a24"/>
  <path d="M${WINDOW.x0 + 18} ${WINDOW.y1 + 8} q6 -24 2 -40 M${WINDOW.x0 + 22} ${WINDOW.y1 + 8} q-14 -18 -10 -30 M${WINDOW.x0 + 20} ${WINDOW.y1 + 8} q14 -14 12 -30" stroke="#3f7a4a" stroke-width="3" fill="none"/>
  <rect x="${WINDOW.x0 + 10}" y="${WINDOW.y1 - 4}" width="20" height="12" rx="2" fill="#9a4a2c"/>
  <!-- a stack of records and a little radio on the sill -->
  <rect x="${WINDOW.x1 - 70}" y="${WINDOW.y1 - 2}" width="40" height="10" fill="#1a1a1a"/><rect x="${WINDOW.x1 - 68}" y="${WINDOW.y1 - 6}" width="36" height="4" fill="#8a3a2c"/>
  <!-- back bar -->
  <rect x="530" y="176" width="260" height="176" fill="#120b0a"/>
  <rect x="535" y="181" width="250" height="168" fill="url(#mirror)"/>
  <path d="M560 181 l40 168 M640 181 l20 168" stroke="#ffffff" stroke-opacity="0.05" stroke-width="16"/>
  ${shelves()}
  <!-- jukebox -->
  <path d="M${JUKEBOX.x0} 470 V352 a31 38 0 0 1 62 0 V470 z" fill="url(#juke)"/>
  <path d="M${JUKEBOX.x0 + 6} 466 V354 a25 32 0 0 1 50 0 V466 z" fill="none" stroke="#e0b86a" stroke-width="1.6" opacity="0.8"/>
  <rect x="${JUKEBOX.x0 + 12}" y="372" width="38" height="26" rx="3" fill="#1b0f0a"/>
  <g fill="#e8d8b0" opacity="0.6">${Array.from({ length: 4 }, (_, i) => `<rect x="${JUKEBOX.x0 + 15}" y="${376 + i * 5.5}" width="32" height="2.4" rx="1"/>`).join('')}</g>
  <rect x="${JUKEBOX.x0 + 14}" y="410" width="34" height="44" rx="4" fill="#2e180e"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="${JUKEBOX.x0 + 17}" y="${414 + i * 6.5}" width="28" height="2" fill="#7a4a2c"/>`).join('')}
  <!-- chalkboard menu above the piano -->
  <rect x="${BOARD.x0 - 5}" y="${BOARD.y0 - 5}" width="${BOARD.x1 - BOARD.x0 + 10}" height="${BOARD.y1 - BOARD.y0 + 10}" rx="3" fill="#6a4228"/>
  <rect x="${BOARD.x0}" y="${BOARD.y0}" width="${BOARD.x1 - BOARD.x0}" height="${BOARD.y1 - BOARD.y0}" fill="#1f2a26"/>
  <g font-family="'Segoe Print','Bradley Hand','Comic Sans MS',cursive" fill="#ece6d6" opacity="0.88">
    <text x="${(BOARD.x0 + BOARD.x1) / 2}" y="${BOARD.y0 + 20}" font-size="15" text-anchor="middle" font-style="italic">tonight</text>
    ${['espresso', 'latte', 'hot chocolate', 'jasmine tea', 'night soda'].map((t, i) => `<text x="${BOARD.x0 + 9}" y="${BOARD.y0 + 42 + i * 16}" font-size="10.5">${t}</text>`).join('')}
  </g>
  <path d="M${BOARD.x0 + 20} ${BOARD.y0 + 26} h68" stroke="#ece6d6" stroke-width="0.8" opacity="0.6"/>
  <!-- stage -->
  <path d="M812 478 L820 440 H${W} V478 z" fill="#4a2a1a"/>
  <rect x="812" y="440" width="${W - 812}" height="4" fill="#9a6a3a"/>
  <rect x="812" y="444" width="${W - 812}" height="34" fill="#2e1a10"/>
  <!-- upright piano -->
  <rect x="846" y="318" width="112" height="122" rx="3" fill="#24150f"/>
  <rect x="852" y="324" width="100" height="56" rx="2" fill="#2e1c14"/>
  <rect x="868" y="330" width="68" height="22" fill="#e9dfc8" opacity="0.25"/>
  <rect x="840" y="384" width="124" height="10" fill="#3a2418"/>
  <rect x="846" y="394" width="112" height="7" fill="#f4ede0"/>
  ${Array.from({ length: 22 }, (_, i) => `<rect x="${848 + i * 5}" y="394" width="0.8" height="7" fill="#9a9080"/>`).join('')}
  ${Array.from({ length: 15 }, (_, i) => ([1, 2, 4, 5, 6].includes(i % 7) ? `<rect x="${851 + i * 7.3}" y="394" width="3" height="4" fill="#111"/>` : '')).join('')}
  <rect x="852" y="404" width="100" height="34" fill="#26170f"/>
  <!-- double bass -->
  <g transform="rotate(-8 978 400)">
    <path d="M978 300 q-3 -20 0 -40 q3 20 0 40" stroke="#1a0e08" stroke-width="5"/>
    <path d="M978 318 c-20 0 -24 22 -14 36 c-14 10 -18 34 -6 54 c10 14 30 14 40 0 c12 -20 8 -44 -6 -54 c10 -14 6 -36 -14 -36 z" fill="#9a4d22"/>
    <path d="M970 368 q-4 8 0 16 M986 368 q4 8 0 16" stroke="#1a0e08" stroke-width="1.6" fill="none"/>
    <line x1="978" y1="262" x2="978" y2="430" stroke="#e8d6b0" stroke-width="0.7" opacity="0.6"/>
  </g>
  <line x1="832" y1="440" x2="832" y2="372" stroke="#4a4a4a" stroke-width="2.2"/>
  <ellipse cx="832" cy="440" rx="9" ry="2.4" fill="#2a2a2a"/>
  <rect x="828" y="362" width="8" height="13" rx="4" fill="#6a7276"/>
  ${floor()}
  <!-- pendant lamps and fan rod -->
  ${LAMPS.map((l) => `<line x1="${l.x}" y1="46" x2="${l.x}" y2="${l.y - 12}" stroke="#0b0709" stroke-width="2"/><path d="M${l.x - 16} ${l.y} q16 -24 32 0 z" fill="#3a4a3a"/><path d="M${l.x - 16} ${l.y} q16 -24 32 0" fill="none" stroke="#e0b86a" stroke-width="1.2" opacity="0.8"/>`).join('')}
  <line x1="${FAN.x}" y1="46" x2="${FAN.x}" y2="${FAN.y}" stroke="#0b0709" stroke-width="3"/>
  <ellipse cx="${FAN.x}" cy="${FAN.y + 3}" rx="10" ry="5" fill="#3a2a22"/>
  <rect x="${SPOT.x - 9}" y="40" width="18" height="16" rx="3" fill="#2a2a2a" transform="rotate(10 ${SPOT.x} 48)"/>
</svg>`;
}

// ---------- Props (drawn in depth order with the visitors) ----------
export type Prop = { svg: string; x: number; y: number; w: number; h: number; base: number };

const stool = (x: number): Prop => ({
  x: x - 20, y: 462, w: 40, h: 50, base: 506,
  svg: `<ellipse cx="20" cy="42" rx="11" ry="3" fill="#120a07"/><rect x="18" y="14" width="4" height="28" fill="#b8b2a6"/>
    <rect x="11" y="30" width="18" height="2" rx="1" fill="#b8b2a6"/>
    <path d="M4 12 q16 -10 32 0 v4 q-16 6 -32 0 z" fill="#a8303c"/><path d="M6 11 q14 -7 28 0" stroke="#e0707a" stroke-width="1.4" fill="none"/>`,
});

const table = (cx: number, cy: number): Prop => {
  const chair = (dx: number, flip: boolean) => {
    const s = flip ? -1 : 1; const bx = 60 + dx;
    return `<line x1="${bx - 10 * s}" y1="44" x2="${bx - 13 * s}" y2="72" stroke="#3a1e10" stroke-width="3"/>
      <line x1="${bx + 10 * s}" y1="44" x2="${bx + 12 * s}" y2="72" stroke="#3a1e10" stroke-width="3"/>
      <path d="M${bx - 12 * s} 44 q-6 -18 -2 -34" stroke="#5a2e18" stroke-width="3.4" fill="none"/>
      <path d="M${bx - 12 * s} 26 q-3 -8 -1 -14" stroke="#5a2e18" stroke-width="2" fill="none"/>
      <ellipse cx="${bx}" cy="43" rx="14" ry="4.4" fill="#6a3620"/><ellipse cx="${bx}" cy="42" rx="12" ry="3" fill="#8a4a2c"/>`;
  };
  return {
    x: cx - 60, y: cy - 72, w: 120, h: 76, base: cy,
    svg: `<ellipse cx="60" cy="72" rx="44" ry="6" fill="#000" opacity="0.35"/>
      ${chair(-47, false)}${chair(47, true)}
      <rect x="57.5" y="36" width="5" height="34" fill="#3a3a3a"/><ellipse cx="60" cy="71" rx="13" ry="3.4" fill="#2a2a2a"/>
      <ellipse cx="60" cy="33" rx="38" ry="10" fill="#2a2a2a"/><ellipse cx="60" cy="31" rx="38" ry="10" fill="#e8dcc4"/>
      <ellipse cx="60" cy="31" rx="33" ry="8" fill="#f2e9d6"/>
      <rect x="69" y="20" width="10" height="11" rx="2" fill="#c9732f" opacity="0.55"/><rect x="71" y="22" width="6" height="8" fill="#f0e4c8"/>
      <rect x="42" y="25" width="12" height="2" rx="1" fill="#b9ab90"/>`,
  };
};

const counter: Prop = {
  x: 495, y: 330, w: 330, h: 150, base: 480,
  svg: `<defs>
      <linearGradient id="wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a3620"/><stop offset="1" stop-color="#3a1a10"/></linearGradient>
      <linearGradient id="cr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d868c"/><stop offset="0.35" stop-color="#eef3f5"/><stop offset="0.6" stop-color="#aab4ba"/><stop offset="1" stop-color="#5a6268"/></linearGradient>
    </defs>
    <path d="M10 62 H320 L328 74 H2 z" fill="#8a4a2a"/>
    <rect x="2" y="73" width="326" height="3" fill="#d08a50" opacity="0.6"/>
    <rect x="4" y="76" width="322" height="72" fill="url(#wd)"/>
    ${Array.from({ length: 7 }, (_, i) => `<rect x="${16 + i * 44}" y="84" width="38" height="42" rx="2" fill="none" stroke="#2a120a" stroke-width="2"/>`).join('')}
    <rect x="4" y="136" width="322" height="3" fill="#e0b86a" opacity="0.9"/>
    <!-- espresso machine -->
    <rect x="51" y="26" width="60" height="38" rx="5" fill="url(#cr)"/>
    <path d="M57 26 q24 -22 48 0 z" fill="url(#cr)"/>
    <circle cx="81" cy="14" r="3" fill="#2a2a2a"/>
    <rect x="61" y="48" width="10" height="10" fill="#222"/><rect x="91" y="48" width="10" height="10" fill="#222"/>
    <rect x="55" y="36" width="52" height="3" fill="#ffffff" opacity="0.35"/>
    <circle cx="70" cy="30" r="3.4" fill="#2a2a2a"/><path d="M70 30 l2 -2" stroke="#ddd" stroke-width="0.8"/>
    <!-- grinder, cups, a tip jar and a little lamp -->
    <rect x="120" y="36" width="16" height="26" rx="2" fill="#2a2a2a"/><path d="M118 36 l10 -14 l10 14 z" fill="#5a3a24" opacity="0.8"/>
    ${[148, 160].map((x) => `<path d="M${x} 54 h10 l-1.5 8 h-7 z" fill="#f4ecdc"/>`).join('')}
    <rect x="196" y="44" width="14" height="18" rx="2" fill="#bfe8ff" opacity="0.35"/><rect x="198" y="54" width="10" height="7" fill="#c9a15a" opacity="0.6"/>
    <path d="M244 62 v-20 M236 42 h16 l-3 -10 h-10 z" stroke="#c9a15a" stroke-width="1.4" fill="#2f4a3a"/>
    <rect x="276" y="44" width="30" height="18" rx="2" fill="#4a2a1a"/><rect x="279" y="47" width="24" height="3" fill="#e0b86a" opacity="0.5"/>`,
};

const bench: Prop = {
  x: 862, y: 432, w: 76, h: 26, base: 458,
  svg: `<rect x="6" y="6" width="64" height="7" rx="2" fill="#2e1c14"/><rect x="10" y="13" width="4" height="12" fill="#1d120c"/><rect x="62" y="13" width="4" height="12" fill="#1d120c"/>`,
};

export const PROPS: Prop[] = [counter, ...[560, 610, 660, 710, 760].map(stool), ...TABLES.map((t) => table(t.x, t.y)), bench];
export const propSvg = (p: Prop, scale: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(p.w * scale)}" height="${Math.ceil(p.h * scale)}" viewBox="0 0 ${p.w} ${p.h}">${p.svg}</svg>`;
