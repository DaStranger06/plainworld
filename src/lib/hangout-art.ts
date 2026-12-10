// The Hangout room: layout and hand-drawn art. The room is 1000 x 700 units.
// The static parts are SVG, rasterised once per screen size onto canvases; everything that moves
// (rain, lights, fan, steam, visitors) is drawn on top each frame by src/lib/hangout-room.ts.
// Original art: a small late-night jazz cafe on a harbour planet. No real place, show or brand.

export const W = 1000;
export const H = 700;
export const FLOOR = { top: 482, bottom: 690, left: 22, right: 984 };
export const DOOR = { x: 74, y: 500 };
export const BAR = { x0: 505, x1: 815, top: 392, front: 478 };
export const JUKEBOX = { x0: 438, x1: 500, y0: 312, y1: 470 };
export const WINDOW = { x0: 150, x1: 420, y0: 120, y1: 380 };
export const STEAM_AT = { x: 590, y: 352 };
export const SPOT = { x: 905, y: 40 };
export const LAMPS = [{ x: 205, y: 96 }, { x: 420, y: 96 }];
export const FAN = { x: 300, y: 54 };

export const COLOURS = ['#ffb44d', '#ff6f61', '#ff7ab8', '#b98cff', '#6fa8ff', '#57e3ff', '#5cf2a6', '#d8ff6a'];

export type Seat = { x: number; y: number; base: number };
const TABLES = [{ x: 200, y: 600 }, { x: 420, y: 662 }, { x: 664, y: 612 }, { x: 870, y: 646 }];
export const SEATS: Seat[] = [
  ...[560, 610, 660, 710, 760].map((x) => ({ x, y: 470, base: 506 })),
  ...TABLES.flatMap((t) => [{ x: t.x - 47, y: t.y - 30, base: t.y + 2 }, { x: t.x + 47, y: t.y - 30, base: t.y + 2 }]),
  { x: 900, y: 436, base: 458 },
];
export const OBSTACLES = TABLES.map((t) => ({ x: t.x, y: t.y, rx: 34, ry: 14 }));

let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r1 = (n: number) => Math.round(n * 10) / 10;

// ---------- Background ----------
function cityAndSky() {
  const { x0, x1, y0, y1 } = WINDOW;
  let stars = '';
  for (let i = 0; i < 70; i++) stars += `<circle cx="${r1(x0 + rand() * (x1 - x0))}" cy="${r1(y0 + rand() * 150)}" r="${r1(0.4 + rand() * 0.9)}" fill="#e9e4ff" opacity="${r1(0.3 + rand() * 0.6)}"/>`;
  // Skyline: two rows of towers, the far one hazier. Lit windows are scattered, a few warm, a few cold.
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
      if (rand() < 0.22) lit += `<rect x="${r1(wx)}" y="${r1(wy)}" width="2.6" height="3.2" fill="${rand() < 0.75 ? '#ffcf7a' : '#9fe6ff'}" opacity="${r1(0.55 + rand() * 0.45)}"/>`;
    }
    x += w + 2 + rand() * 6;
  }
  return `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset="0.65" stop-color="#232658"/><stop offset="1" stop-color="#4b2f5c"/></linearGradient>
    <radialGradient id="planet" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#f2c59a"/><stop offset="0.55" stop-color="#c77a6a"/><stop offset="1" stop-color="#5a3050"/></radialGradient>
    <clipPath id="win"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath>
  </defs>
  <g clip-path="url(#win)">
    <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#sky)"/>
    ${stars}
    <g transform="rotate(-14 330 300)">
      <ellipse cx="330" cy="300" rx="190" ry="26" fill="none" stroke="#e8b48c" stroke-opacity="0.35" stroke-width="7"/>
    </g>
    <circle cx="330" cy="300" r="112" fill="url(#planet)"/>
    <g clip-path="url(#win)" opacity="0.35" fill="none" stroke="#6b3550" stroke-width="7">
      <path d="M222 268 q108 -22 216 6"/><path d="M220 302 q110 -16 220 10"/><path d="M232 340 q100 -10 196 8"/>
    </g>
    <path d="M 194.9 330 A 190 26 0 0 0 512 268" transform="rotate(-14 330 300)" fill="none" stroke="#f0c39a" stroke-opacity="0.55" stroke-width="6"/>
    <g fill="#2a2347" opacity="0.92">${far}</g>
    <rect x="${x0}" y="${y1 - 60}" width="${x1 - x0}" height="60" fill="#3d2a52" opacity="0.35"/>
    <g fill="#140f26">${near}</g>
    ${lit}
    <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#7fb0ff" opacity="0.05"/>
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
      s += `<g><rect x="${r1(x)}" y="${r1(sy - h)}" width="${r1(w)}" height="${r1(h)}" rx="2" fill="${c}" opacity="0.85"/>`
        + `<rect x="${r1(x + w / 2 - 2)}" y="${r1(sy - h - 9)}" width="4" height="10" fill="${c}" opacity="0.85"/>`
        + `<rect x="${r1(x + 1.5)}" y="${r1(sy - h + 3)}" width="1.6" height="${r1(h - 6)}" fill="#fff" opacity="0.35"/>`
        + `<rect x="${r1(x + 1)}" y="${r1(sy - h * 0.6)}" width="${r1(w - 2)}" height="${r1(h * 0.28)}" fill="#efe6d2" opacity="0.5"/></g>`;
      x += w + 3 + rand() * 4;
    }
  }
  return s;
}

function floor() {
  let s = `<rect x="0" y="470" width="${W}" height="${H - 470}" fill="url(#floorg)"/>`;
  // Planks run towards a vanishing point above the bar.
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
  return s;
}

export function backgroundSvg(px: number, py: number) {
  seed = 11;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${py}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1626"/><stop offset="1" stop-color="#2b1d2c"/></linearGradient>
    <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a14"/><stop offset="1" stop-color="#3b261b"/></linearGradient>
    <linearGradient id="mirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c3d48"/><stop offset="0.5" stop-color="#1c2a33"/><stop offset="1" stop-color="#24343e"/></linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2618"/><stop offset="1" stop-color="#2a130c"/></linearGradient>
    <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5d666c"/><stop offset="0.35" stop-color="#d6dde0"/><stop offset="0.6" stop-color="#8e989e"/><stop offset="1" stop-color="#4a5257"/></linearGradient>
    <linearGradient id="juke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a1e14"/><stop offset="0.5" stop-color="#6b3a22"/><stop offset="1" stop-color="#3a1e14"/></linearGradient>
    <pattern id="stripe" width="18" height="10" patternUnits="userSpaceOnUse"><rect width="18" height="10" fill="none"/><rect width="1.4" height="10" fill="#140d19" opacity="0.6"/><rect x="9" width="0.8" height="10" fill="#3a2a3e" opacity="0.5"/></pattern>
  </defs>
  <!-- ceiling and wall -->
  <rect width="${W}" height="${H}" fill="url(#paper)"/>
  <rect width="${W}" height="470" fill="url(#stripe)"/>
  <rect width="${W}" height="46" fill="#120c12"/>
  ${[90, 330, 600, 860].map((x) => `<rect x="${x}" y="0" width="34" height="50" fill="#1a1115"/><rect x="${x}" y="46" width="34" height="4" fill="#0b070a"/>`).join('')}
  <rect y="46" width="${W}" height="6" fill="#0d080b" opacity="0.8"/>
  <!-- wainscot -->
  <rect y="352" width="${W}" height="118" fill="#18261f"/>
  <rect y="350" width="${W}" height="5" fill="#a9834a" opacity="0.75"/>
  ${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 80 + 8}" y="366" width="64" height="92" rx="2" fill="none" stroke="#0e1712" stroke-width="2"/><rect x="${i * 80 + 10}" y="368" width="60" height="1.4" fill="#2c4036"/>`).join('')}
  <rect y="462" width="${W}" height="10" fill="#0f0a08"/>
  <!-- door -->
  <rect x="26" y="238" width="96" height="234" fill="#120b0a"/>
  <rect x="32" y="244" width="84" height="226" fill="#3a2016"/>
  <rect x="40" y="254" width="68" height="94" rx="3" fill="#2b170f"/><rect x="40" y="360" width="68" height="100" rx="3" fill="#2b170f"/>
  <circle cx="74" cy="296" r="20" fill="#0e1a2c" stroke="#b08a4a" stroke-width="3"/>
  <circle cx="68" cy="290" r="6" fill="#7fb0ff" opacity="0.15"/>
  <circle cx="104" cy="368" r="3.4" fill="#c9a15a"/>
  <rect x="32" y="467" width="84" height="4" fill="#ffcf8a" opacity="0.35"/>
  <!-- window -->
  <rect x="${WINDOW.x0 - 12}" y="${WINDOW.y0 - 12}" width="${WINDOW.x1 - WINDOW.x0 + 24}" height="${WINDOW.y1 - WINDOW.y0 + 24}" rx="4" fill="#120b0a"/>
  ${cityAndSky()}
  <g fill="#24140e">
    <rect x="${WINDOW.x0 - 8}" y="${WINDOW.y0 - 8}" width="${WINDOW.x1 - WINDOW.x0 + 16}" height="8"/>
    <rect x="${WINDOW.x0 - 8}" y="${WINDOW.y1}" width="${WINDOW.x1 - WINDOW.x0 + 16}" height="12"/>
    <rect x="${WINDOW.x0 - 8}" y="${WINDOW.y0 - 8}" width="8" height="${WINDOW.y1 - WINDOW.y0 + 16}"/>
    <rect x="${WINDOW.x1}" y="${WINDOW.y0 - 8}" width="8" height="${WINDOW.y1 - WINDOW.y0 + 16}"/>
    <rect x="${(WINDOW.x0 + WINDOW.x1) / 2 - 3}" y="${WINDOW.y0}" width="6" height="${WINDOW.y1 - WINDOW.y0}"/>
    <rect x="${WINDOW.x0}" y="${WINDOW.y0 + 92}" width="${WINDOW.x1 - WINDOW.x0}" height="5"/>
  </g>
  <rect x="${WINDOW.x0 - 16}" y="${WINDOW.y1 + 8}" width="${WINDOW.x1 - WINDOW.x0 + 32}" height="9" fill="#4a2a1a"/>
  <path d="M${WINDOW.x0 + 18} ${WINDOW.y1 + 8} q6 -24 2 -40 M${WINDOW.x0 + 22} ${WINDOW.y1 + 8} q-14 -18 -10 -30" stroke="#2f5a3a" stroke-width="3" fill="none"/>
  <rect x="${WINDOW.x0 + 10}" y="${WINDOW.y1 - 4}" width="20" height="12" rx="2" fill="#7a3a24"/>
  <!-- back bar -->
  <rect x="530" y="176" width="260" height="176" fill="#120b0a"/>
  <rect x="535" y="181" width="250" height="168" fill="url(#mirror)"/>
  <path d="M560 181 l40 168 M640 181 l20 168" stroke="#ffffff" stroke-opacity="0.04" stroke-width="16"/>
  ${shelves()}
  <!-- jukebox -->
  <path d="M${JUKEBOX.x0} 470 V352 a31 38 0 0 1 62 0 V470 z" fill="url(#juke)"/>
  <path d="M${JUKEBOX.x0 + 6} 466 V354 a25 32 0 0 1 50 0 V466 z" fill="none" stroke="#c9a15a" stroke-width="1.6" opacity="0.8"/>
  <rect x="${JUKEBOX.x0 + 12}" y="372" width="38" height="26" rx="3" fill="#1b0f0a"/>
  <g fill="#e8d8b0" opacity="0.55">${Array.from({ length: 4 }, (_, i) => `<rect x="${JUKEBOX.x0 + 15}" y="${376 + i * 5.5}" width="32" height="2.4" rx="1"/>`).join('')}</g>
  <rect x="${JUKEBOX.x0 + 14}" y="410" width="34" height="44" rx="4" fill="#24130c"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="${JUKEBOX.x0 + 17}" y="${414 + i * 6.5}" width="28" height="2" fill="#5a3a24"/>`).join('')}
  <!-- counter -->
  <path d="M${BAR.x0} ${BAR.top} H${BAR.x1} L${BAR.x1 + 8} ${BAR.top + 12} H${BAR.x0 - 8} z" fill="#6b3a22"/>
  <rect x="${BAR.x0 - 8}" y="${BAR.top + 11}" width="${BAR.x1 - BAR.x0 + 16}" height="3" fill="#a8683c" opacity="0.6"/>
  <rect x="${BAR.x0 - 6}" y="${BAR.top + 14}" width="${BAR.x1 - BAR.x0 + 12}" height="${BAR.front - BAR.top - 14}" fill="url(#wood)"/>
  ${Array.from({ length: 7 }, (_, i) => `<rect x="${BAR.x0 + 6 + i * 44}" y="${BAR.top + 22}" width="38" height="42" rx="2" fill="none" stroke="#1d0d07" stroke-width="2"/>`).join('')}
  <rect x="${BAR.x0 - 6}" y="${BAR.front - 12}" width="${BAR.x1 - BAR.x0 + 12}" height="3" fill="#c9a15a" opacity="0.85"/>
  <!-- espresso machine and cups on the counter -->
  <rect x="546" y="356" width="60" height="38" rx="5" fill="url(#chrome)"/>
  <path d="M552 356 q24 -22 48 0 z" fill="url(#chrome)"/>
  <circle cx="576" cy="344" r="3" fill="#2a2a2a"/>
  <rect x="556" y="378" width="10" height="10" fill="#222"/><rect x="586" y="378" width="10" height="10" fill="#222"/>
  <rect x="550" y="366" width="52" height="3" fill="#ffffff" opacity="0.25"/>
  ${[640, 652, 722].map((x) => `<path d="M${x} 384 h10 l-1.5 8 h-7 z" fill="#eee6d6"/><ellipse cx="${x + 5}" cy="384" rx="5" ry="1.4" fill="#5a3320"/>`).join('')}
  <rect x="690" y="372" width="18" height="20" rx="2" fill="#c98a2e" opacity="0.7"/><rect x="696" y="364" width="6" height="9" fill="#c98a2e" opacity="0.7"/>
  <!-- stage -->
  <path d="M812 478 L820 440 H${W} V478 z" fill="#2e1a12"/>
  <rect x="812" y="440" width="${W - 812}" height="4" fill="#7a4a2a"/>
  <rect x="812" y="444" width="${W - 812}" height="34" fill="#1f110b"/>
  <!-- upright piano -->
  <rect x="846" y="318" width="112" height="122" rx="3" fill="#160d0b"/>
  <rect x="852" y="324" width="100" height="56" rx="2" fill="#1f1310"/>
  <rect x="868" y="330" width="68" height="22" fill="#e9dfc8" opacity="0.18"/>
  <rect x="840" y="384" width="124" height="10" fill="#241612"/>
  <rect x="846" y="394" width="112" height="7" fill="#efe7d6"/>
  ${Array.from({ length: 22 }, (_, i) => `<rect x="${848 + i * 5}" y="394" width="0.8" height="7" fill="#9a9080"/>`).join('')}
  ${Array.from({ length: 15 }, (_, i) => ([1, 2, 4, 5, 6].includes(i % 7) ? `<rect x="${851 + i * 7.3}" y="394" width="3" height="4" fill="#111"/>` : '')).join('')}
  <rect x="852" y="404" width="100" height="34" fill="#1a100d"/>
  <!-- double bass, resting on its side against the wall -->
  <g transform="rotate(-8 978 400)">
    <path d="M978 300 q-3 -20 0 -40 q3 20 0 40" stroke="#1a0e08" stroke-width="5"/>
    <path d="M978 318 c-20 0 -24 22 -14 36 c-14 10 -18 34 -6 54 c10 14 30 14 40 0 c12 -20 8 -44 -6 -54 c10 -14 6 -36 -14 -36 z" fill="#7a3d1c"/>
    <path d="M970 368 q-4 8 0 16 M986 368 q4 8 0 16" stroke="#1a0e08" stroke-width="1.6" fill="none"/>
    <line x1="978" y1="262" x2="978" y2="430" stroke="#e8d6b0" stroke-width="0.7" opacity="0.6"/>
  </g>
  <!-- mic stand -->
  <line x1="832" y1="440" x2="832" y2="372" stroke="#3a3a3a" stroke-width="2.2"/>
  <ellipse cx="832" cy="440" rx="9" ry="2.4" fill="#2a2a2a"/>
  <rect x="828" y="362" width="8" height="13" rx="4" fill="#555c60"/>
  ${floor()}
  <!-- light spills on the floor -->
  <ellipse cx="660" cy="500" rx="190" ry="24" fill="#57e3ff" opacity="0.05"/>
  <ellipse cx="74" cy="480" rx="60" ry="10" fill="#ffcf8a" opacity="0.07"/>
  <!-- pendant lamps and fan rod -->
  ${LAMPS.map((l) => `<line x1="${l.x}" y1="46" x2="${l.x}" y2="${l.y - 14}" stroke="#0b0709" stroke-width="2"/><path d="M${l.x - 22} ${l.y} q22 -30 44 0 z" fill="#2a3a2f"/><path d="M${l.x - 22} ${l.y} q22 -30 44 0" fill="none" stroke="#c9a15a" stroke-width="1.2" opacity="0.7"/><ellipse cx="${l.x}" cy="${l.y}" rx="18" ry="3.2" fill="#ffe2a8"/>`).join('')}
  <line x1="${FAN.x}" y1="46" x2="${FAN.x}" y2="${FAN.y}" stroke="#0b0709" stroke-width="3"/>
  <ellipse cx="${FAN.x}" cy="${FAN.y + 3}" rx="10" ry="5" fill="#2a1d18"/>
  <!-- spotlight can -->
  <rect x="${SPOT.x - 9}" y="40" width="18" height="16" rx="3" fill="#202020" transform="rotate(10 ${SPOT.x} 48)"/>
</svg>`;
}

// ---------- Props (drawn in depth order with the visitors) ----------
export type Prop = { svg: string; x: number; y: number; w: number; h: number; base: number };

const stool = (x: number): Prop => ({
  x: x - 20, y: 462, w: 40, h: 50, base: 506,
  svg: `<ellipse cx="20" cy="42" rx="11" ry="3" fill="#120a07"/><rect x="18" y="14" width="4" height="28" fill="#8e8a80"/>
    <rect x="11" y="30" width="18" height="2" rx="1" fill="#8e8a80"/>
    <path d="M4 12 q16 -10 32 0 v4 q-16 6 -32 0 z" fill="#7a2630"/><path d="M6 11 q14 -7 28 0" stroke="#c0505a" stroke-width="1.4" fill="none"/>`,
});

const table = (cx: number, cy: number): Prop => {
  const chair = (dx: number, flip: boolean) => {
    const s = flip ? -1 : 1; const bx = 60 + dx;
    return `<g>
      <line x1="${bx - 10 * s}" y1="${44}" x2="${bx - 13 * s}" y2="${72}" stroke="#2a150c" stroke-width="3"/>
      <line x1="${bx + 10 * s}" y1="${44}" x2="${bx + 12 * s}" y2="${72}" stroke="#2a150c" stroke-width="3"/>
      <path d="M${bx - 12 * s} 44 q-6 -18 -2 -34" stroke="#3a1e10" stroke-width="3.4" fill="none"/>
      <path d="M${bx - 12 * s} 26 q-3 -8 -1 -14" stroke="#3a1e10" stroke-width="2" fill="none"/>
      <ellipse cx="${bx}" cy="43" rx="14" ry="4.4" fill="#4a2616"/><ellipse cx="${bx}" cy="42" rx="12" ry="3" fill="#5e3220"/>
    </g>`;
  };
  return {
    x: cx - 60, y: cy - 72, w: 120, h: 76, base: cy,
    svg: `<ellipse cx="60" cy="72" rx="44" ry="6" fill="#000" opacity="0.35"/>
      ${chair(-47, false)}${chair(47, true)}
      <rect x="57.5" y="36" width="5" height="34" fill="#2b2b2b"/><ellipse cx="60" cy="71" rx="13" ry="3.4" fill="#1f1f1f"/>
      <ellipse cx="60" cy="33" rx="38" ry="10" fill="#1a1a1a"/><ellipse cx="60" cy="31" rx="38" ry="10" fill="#d8cdb8"/>
      <ellipse cx="60" cy="31" rx="33" ry="8" fill="#e8dfcc"/>
      <rect x="55" y="22" width="9" height="7" rx="1.5" fill="#7a3a24"/><path d="M59.5 22 q2 -5 0 -8" stroke="#ffcf7a" stroke-width="1.6" fill="none"/>`,
  };
};

const bench: Prop = {
  x: 862, y: 432, w: 76, h: 26, base: 458,
  svg: `<rect x="6" y="6" width="64" height="7" rx="2" fill="#1d120e"/><rect x="10" y="13" width="4" height="12" fill="#140c09"/><rect x="62" y="13" width="4" height="12" fill="#140c09"/>`,
};

export const PROPS: Prop[] = [...[560, 610, 660, 710, 760].map(stool), ...TABLES.map((t) => table(t.x, t.y)), bench];
export const propSvg = (p: Prop, scale: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(p.w * scale)}" height="${Math.ceil(p.h * scale)}" viewBox="0 0 ${p.w} ${p.h}">${p.svg}</svg>`;
