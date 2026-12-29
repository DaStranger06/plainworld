// Sekai illustration kit.
// Every illustration is a small inline SVG scene: a tinted background, soft shapes and one "motif"
// drawn in a consistent flat style with a dark ink outline. Colours come from the subject palette,
// so the whole site shares one look. Add new motifs to MOTIFS and use them via `illustration:` in frontmatter.

import { PALETTE } from '../site.config';

export type P = { m: string; d: string; l: string };
const INK = '#16140f';
const W = '#ffffff';
const CREAM = '#fbf7ee';
const SUN = '#e3b04b';
const SKY = '#a9c2d6';
const LEAF = '#7aa063';
const GREY = '#d8d3c7';

const o = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const thin = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx = 200, rx = 90) => `<ellipse cx="${cx}" cy="214" rx="${rx}" ry="9" fill="${INK}" opacity=".12"/>`;
// Decorative sparkles removed in the editorial redesign; kept as a no-op so motifs stay unchanged.
const spark = (_x: number, _y: number, _s = 1, _c = SUN) => '';

export const MOTIFS: Record<string, (p: P) => string> = {
  // Story-specific motifs for news explainers.
  // Two dolphins leaping side by side over the sea: animal friendships and long lives.
  dolphins: (p) => `<path d="M0 178c30-10 50-10 80 0s50 10 80 0 50-10 80 0 50 10 80 0 50-10 80 0v62H0z" fill="${SKY}" ${o}/>
    <path d="M40 200c20-6 34-6 50 0M180 206c20-6 34-6 50 0M300 198c20-6 34-6 50 0" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    ${[[50, 152, 0], [230, 136, 1]].map(([x, y, k]) => `<g transform="translate(${x} ${y})">
      <path d="M0 40C10 4 52-18 96-10c14 2 24 8 30 16-8 0-14 2-18 6C84 6 50 6 22 34z" fill="${k ? p.d : p.m}" ${o}/>
      <path d="M50-6l10-18 12 14" fill="${k ? p.d : p.m}" ${o}/><path d="M40 18l-8 18 18-6" fill="${k ? p.d : p.m}" ${thin}/>
      <path d="M4 36l-18 4 8 10 10-8z" fill="${k ? p.d : p.m}" ${thin}/><circle cx="98" cy="2" r="3.5" fill="${INK}"/>
      <path d="M30 26c20-14 46-18 70-12" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".45"/></g>`).join('')}
    <path d="M190 70c-6-8-20-4-16 6 3 7 16 14 16 14s13-7 16-14c4-10-10-14-16-6z" fill="${SUN}" ${thin}/>`,

  // A pine forest on a hill with flames, a hot sun and wind: wildfire weather.
  wildfire: (p) => `${shadow(200, 150)}
    <circle cx="320" cy="56" r="28" fill="${SUN}" ${o}/>
    <path d="M40 210c60-40 260-40 320 0z" fill="${p.d}" ${o}/>
    ${[[90, 140, 1], [140, 120, 1.25], [250, 126, 1.1], [300, 146, 0.9]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-60l26 40h-12l20 30H-34l20-30h-12z" fill="${LEAF}" ${o}/><path d="M0 10v14" ${o}/></g>`).join('')}
    <g transform="translate(196 150)"><path d="M0 40c-30 0-40-26-28-50 4 12 12 14 14 6-4-26 10-44 28-56-4 20 6 30 14 22 2 8 0 16-4 22 10-2 16-10 18-18 14 22 6 74-42 74z" fill="#e8833a" ${o}/>
    <path d="M2 34c-14 0-20-12-12-26 4 6 8 6 8 0 0-12 8-20 14-24 0 12 6 16 10 12 4 18-4 38-20 38z" fill="${SUN}" ${thin}/></g>
    <path d="M40 70h70M60 92h56M30 114h48" fill="none" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".8"/>`,

  // A phone with a padlock and an age badge: age limits on social media.
  'teen-phone': (p) => `${shadow(190, 80)}
    <rect x="130" y="26" width="110" height="190" rx="20" fill="${INK}" ${o}/>
    <rect x="140" y="40" width="90" height="160" rx="10" fill="${CREAM}"/>
    ${[56, 92, 128].map((y) => `<rect x="150" y="${y}" width="22" height="22" rx="6" fill="${p.l}" ${thin}/><path d="M180 ${y + 7}h38M180 ${y + 16}h26" stroke="${GREY}" stroke-width="5" stroke-linecap="round"/>`).join('')}
    <g transform="translate(185 150)"><path d="M-14 0v-10a14 14 0 0 1 28 0v10" fill="none" stroke="${INK}" stroke-width="6"/><rect x="-22" y="-2" width="44" height="34" rx="8" fill="${p.m}" ${o}/><circle cx="0" cy="13" r="5" fill="${INK}"/></g>
    <circle cx="282" cy="74" r="38" fill="${p.d}" ${o}/><text x="282" y="86" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="32" fill="${W}">16</text>`,

  // A football next to a tall stack of papers and a judge's gavel: a sports ruling.
  'football-ruling': (p) => `${shadow(200, 140)}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${166 + (i % 2) * 4}" y="${180 - i * 22}" width="110" height="22" rx="3" fill="${i % 2 ? CREAM : W}" ${thin}/>`).join('')}
    <path d="M182 72h70M182 80h52" stroke="${GREY}" stroke-width="4" stroke-linecap="round"/>
    <g transform="translate(106 168)"><circle r="40" fill="${W}" ${o}/><path d="M0-14l13 9-5 16H-8l-5-16z" fill="${INK}"/>
    <path d="M0-14V-40M13-5l25-8M8 11l15 22M-8 11l-15 22M-13-5l-25-8" ${thin}/></g>
    <g transform="translate(316 96) rotate(-35)"><rect x="-34" y="-16" width="68" height="32" rx="6" fill="${p.d}" ${o}/><rect x="-6" y="16" width="12" height="74" rx="5" fill="${p.m}" ${o}/></g>
    <rect x="292" y="196" width="70" height="16" rx="4" fill="${p.d}" ${o}/>`,

  // A phone's camera, a patent document and a no-entry sign: a gadget blocked at the border.
  'phone-blocked': (p) => `${shadow(200, 120)}
    <rect x="96" y="30" width="104" height="184" rx="20" fill="${p.m}" ${o}/>
    <rect x="108" y="44" width="60" height="78" rx="14" fill="${p.d}" ${o}/>
    <circle cx="128" cy="66" r="11" fill="${SKY}" ${thin}/><circle cx="128" cy="100" r="11" fill="${SKY}" ${thin}/><circle cx="152" cy="83" r="9" fill="${SKY}" ${thin}/>
    <g transform="translate(212 70) rotate(6)"><rect width="96" height="120" rx="6" fill="${CREAM}" ${o}/>
    <path d="M16 22h64M16 38h64M16 54h44" stroke="${GREY}" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="92" r="14" fill="${SUN}" ${thin}/><path d="M64 104l-4 14 10-6 10 6-4-14" fill="${SUN}" ${thin}/></g>
    <g transform="translate(176 156)"><circle r="34" fill="#d9583b" ${o}/><rect x="-22" y="-7" width="44" height="14" rx="3" fill="${W}"/></g>`,

  // A music note, a robot face and a bin: a streaming service removing AI-made songs.
  'music-ai-bin': (p) => `${shadow(200, 130)}
    <path d="M108 60v104" ${o}/><path d="M108 60l60-14v96" fill="none" ${o}/><path d="M108 60l60-14v22l-60 14z" fill="${p.m}" ${o}/>
    <ellipse cx="92" cy="166" rx="20" ry="15" fill="${p.m}" ${o}/><ellipse cx="152" cy="144" rx="20" ry="15" fill="${p.m}" ${o}/>
    <g transform="translate(196 66)"><rect width="56" height="46" rx="10" fill="${W}" ${o}/><circle cx="18" cy="20" r="5" fill="${INK}"/><circle cx="38" cy="20" r="5" fill="${INK}"/><path d="M18 34h20" ${thin}/><path d="M28 0v-12" ${thin}/><circle cx="28" cy="-15" r="5" fill="${p.d}" ${thin}/></g>
    <path d="M240 110c20 10 34 30 40 48" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round"/>
    <path d="M268 150h76l-8 64h-60z" fill="${p.d}" ${o}/><path d="M260 140h92" ${o}/><path d="M292 140v-8h28v8" fill="none" ${o}/>
    <path d="M292 166v36M306 166v36M320 166v36" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,

  // A video play button and a stack of coins being cut: royalties withheld.
  'royalty-cut': (p) => `${shadow(200, 130)}
    <rect x="70" y="58" width="150" height="104" rx="26" fill="${p.m}" ${o}/><path d="M128 86l40 24-40 24z" fill="${W}" ${o}/>
        ${[0, 1, 2, 3].map((i) => `<ellipse cx="292" cy="${196 - i * 16}" rx="40" ry="12" fill="${SUN}" ${o}/>`).join('')}
    <ellipse cx="292" cy="132" rx="40" ry="12" fill="${SUN}" ${o}/>
    <path d="M232 92l120 70" stroke="${INK}" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round"/>
    <g transform="translate(240 82) rotate(30)"><circle cx="-14" cy="-10" r="10" fill="${W}" ${o}/><circle cx="-14" cy="14" r="10" fill="${W}" ${o}/><path d="M-6-4l40 14M-6 8l40-14" ${o}/></g>`,

  lock: (p) => `${shadow(200, 70)}
    <path d="M160 104v-22a40 40 0 0 1 80 0v22" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>
    <path d="M160 104v-22a40 40 0 0 1 80 0v22" fill="none" stroke="${p.d}" stroke-width="10" stroke-linecap="round"/>
    <rect x="138" y="100" width="124" height="104" rx="18" fill="${p.m}" ${o}/>
    <rect x="150" y="110" width="20" height="84" rx="8" fill="${W}" opacity=".25"/>
    <circle cx="200" cy="142" r="13" fill="${INK}"/><path d="M194 150h12l4 26h-20z" fill="${INK}"/>
    <g transform="rotate(-30 300 150)"><circle cx="300" cy="150" r="18" fill="${SUN}" ${o}/><circle cx="300" cy="150" r="6" fill="${CREAM}" ${thin}/>
    <path d="M318 150h44v12h-8v-6h-8v8h-8v-8h-20" fill="${SUN}" ${o}/></g>
    ${spark(108, 72, 1.1)}${spark(330, 78, 0.8, W)}`,

  'cracked-lock': (p) => MOTIFS.lock(p) + `<path d="M212 104l-14 22 16 12-12 20 10 14" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(78 120)"><rect x="0" y="0" width="56" height="46" rx="10" fill="${W}" ${o}/><circle cx="18" cy="20" r="5" fill="${INK}"/><circle cx="38" cy="20" r="5" fill="${INK}"/><path d="M16 33h24" ${thin}/><path d="M28 0v-12" ${thin}/><circle cx="28" cy="-15" r="5" fill="${p.m}" ${thin}/></g>`,

  'globe-network': (p) => `${shadow(200, 80)}
    <circle cx="200" cy="120" r="78" fill="${p.l}" ${o}/>
    <path d="M200 42c-34 26-34 130 0 156M200 42c34 26 34 130 0 156M128 92h144M128 148h144M122 120h156" fill="none" ${thin} opacity=".6"/>
    <path d="M150 70c20 6 22 26 8 36s-6 28 12 30M240 66c-10 18 6 26 20 22M232 168c8-14 24-16 34-6" fill="none" stroke="${LEAF}" stroke-width="10" stroke-linecap="round" opacity=".7"/>
    <path d="M80 60L150 100L262 62L318 110L250 170L120 180Z" fill="none" stroke="${p.d}" stroke-width="3" stroke-dasharray="6 7"/>
    ${[[80, 60], [150, 100], [262, 62], [318, 110], [250, 170], [120, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${p.m}" ${o}/>`).join('')}`,

  'code-window': (p) => `${shadow(200, 110)}
    <rect x="86" y="44" width="228" height="164" rx="16" fill="${W}" ${o}/>
    <path d="M86 76h228" ${o}/><path d="M86 60a16 16 0 0 1 16-16h196a16 16 0 0 1 16 16v16H86z" fill="${p.m}" ${o}/>
    <circle cx="106" cy="60" r="5" fill="${W}"/><circle cx="122" cy="60" r="5" fill="${W}"/><circle cx="138" cy="60" r="5" fill="${W}"/>
    <path d="M120 112l-18 18 18 18M168 112l18 18-18 18M152 104l-16 52" fill="none" stroke="${p.d}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="204" y="100" width="88" height="10" rx="5" fill="${p.m}"/><rect x="204" y="122" width="60" height="10" rx="5" fill="${SUN}"/>
    <rect x="216" y="144" width="70" height="10" rx="5" fill="${p.l}" ${thin}/><rect x="204" y="166" width="44" height="10" rx="5" fill="${p.m}" opacity=".5"/>
    <rect x="252" y="166" width="3" height="14" fill="${INK}"/>
    ${spark(330, 44, 0.9)}`,

  'ai-chip': (p) => `${shadow(200, 80)}
    ${[0, 1, 2, 3].map((i) => `<path d="M${162 + i * 25} 56v-18M${162 + i * 25} 184v18M124 ${88 + i * 22}h-18M276 ${88 + i * 22}h18" ${o}/>`).join('')}
    <rect x="124" y="56" width="152" height="128" rx="22" fill="${p.m}" ${o}/>
    <rect x="148" y="80" width="104" height="80" rx="14" fill="${p.d}" ${thin}/>
    ${spark(200, 120, 2.2, SUN)}${spark(236, 98, 0.8, W)}${spark(170, 144, 0.7, W)}
    ${spark(330, 70, 1)}${spark(80, 160, 0.8, p.l)}`,

  candles: (p) => `${shadow(200, 120)}
    <rect x="70" y="40" width="260" height="168" rx="16" fill="${W}" ${o}/>
    ${[[100, 140, 40, 0], [136, 118, 46, 1], [172, 128, 30, 0], [208, 96, 52, 1], [244, 84, 40, 1], [280, 62, 44, 1]]
      .map(([x, y, h, up]) => `<path d="M${x + 9} ${y - 12}v${h + 24}" ${thin}/><rect x="${x}" y="${y}" width="18" height="${h}" rx="4" fill="${up ? LEAF : p.m}" ${thin}/>`).join('')}
    <path d="M90 178L150 150L196 160L250 112L306 86" fill="none" stroke="${p.d}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M290 80l18 4-6 18" fill="none" stroke="${p.d}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,

  'coin-jar': (p) => `${shadow(200, 90)}
    <path d="M150 74h100v18c22 10 30 30 30 56v30a26 26 0 0 1-26 26H146a26 26 0 0 1-26-26v-30c0-26 8-46 30-56z" fill="${W}" ${o}/>
    <rect x="142" y="58" width="116" height="20" rx="8" fill="${p.d}" ${o}/>
    ${[[164, 176], [200, 182], [236, 176], [182, 156], [220, 158], [200, 134]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="20" ry="9" fill="${SUN}" ${thin}/>`).join('')}
    <path d="M300 200v-50" stroke="${LEAF}" stroke-width="6" stroke-linecap="round"/><path d="M300 166c-26-2-32-22-30-34 18 0 30 12 30 34zM300 150c4-24 22-30 34-28 0 18-12 28-34 28z" fill="${LEAF}" ${thin}/>
    <circle cx="96" cy="190" r="22" fill="${SUN}" ${o}/><path d="M96 178v24M90 184h10a5 5 0 0 1 0 10h-8" ${thin}/>
    ${spark(110, 70, 0.9, p.m)}`,

  'magnifier-chart': (p) => `${shadow(200, 110)}
    ${[[90, 150, 50], [130, 120, 80], [170, 140, 60], [210, 96, 104], [250, 110, 90]].map(([x, y, h], i) => `<rect x="${x}" y="${y}" width="30" height="${h}" rx="6" fill="${i === 3 ? p.m : p.l}" ${o}/>`).join('')}
    <circle cx="276" cy="96" r="42" fill="${W}" fill-opacity=".7" ${o}/><circle cx="276" cy="96" r="30" fill="none" stroke="${p.m}" stroke-width="4" opacity=".5"/>
    <path d="M306 126l34 34" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M306 126l34 34" stroke="${p.d}" stroke-width="7" stroke-linecap="round"/>
    <text x="262" y="108" font-family="system-ui,sans-serif" font-weight="800" font-size="34" fill="${INK}">%</text>`,

  scales: (p) => `${shadow(200, 90)}
    <path d="M200 52v150M150 206h100" ${o}/><rect x="186" y="196" width="28" height="12" rx="4" fill="${p.d}" ${o}/>
    <path d="M110 74h180" ${o}/><circle cx="200" cy="58" r="10" fill="${SUN}" ${o}/>
    <path d="M110 74l-26 62M110 74l26 62M290 74l-26 62M290 74l26 62" ${thin}/>
    <path d="M76 136h68a34 34 0 0 1-68 0zM256 136h68a34 34 0 0 1-68 0z" fill="${p.m}" ${o}/>
    <path d="M300 60c10-22 34-26 46-18-6 18-28 26-46 18z" fill="${LEAF}" ${thin}/><path d="M318 72c-4 20 6 36 22 40" fill="none" ${thin}/>
    <path d="M318 92c-18 4-28-6-30-16 14-4 26 2 30 16z" fill="${LEAF}" ${thin}/>`,

  'carbon-cycle': (p) => `${shadow(200, 120)}
    <rect x="70" y="170" width="260" height="34" rx="12" fill="${LEAF}" ${o}/>
    <path d="M132 170v-46" ${o}/><circle cx="132" cy="104" r="34" fill="${LEAF}" ${o}/><circle cx="118" cy="94" r="10" fill="${W}" opacity=".3"/>
    <path d="M236 170v-60h40v60" fill="${GREY}" ${o}/><path d="M246 110v-26h14v26" fill="${GREY}" ${o}/>
    <path d="M252 76c-10-14 6-20 0-34M266 60c14-6 30 6 40-4" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".5"/>
    <path d="M170 60c40-26 90-22 120 6" fill="none" stroke="${p.m}" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 10"/>
    <path d="M196 90c20 10 30 26 26 50" fill="none" stroke="${p.d}" stroke-width="6" stroke-linecap="round"/><path d="M212 130l10 12 10-14" fill="none" stroke="${p.d}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(150 34)"><circle cx="20" cy="20" r="20" fill="${W}" ${thin}/><text x="6" y="27" font-family="system-ui,sans-serif" font-weight="800" font-size="16" fill="${INK}">CO2</text></g>
    <circle cx="330" cy="50" r="18" fill="${SUN}" ${o}/>`,

  'heart-pulse': (p) => `${shadow(200, 90)}
    <path d="M200 196c-60-38-96-70-96-110a46 46 0 0 1 96-20 46 46 0 0 1 96 20c0 40-36 72-96 110z" fill="${p.m}" ${o}/>
    <path d="M130 90a26 26 0 0 1 26-22" fill="none" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".5"/>
    <path d="M70 128h80l14-30 22 62 18-46 12 14h114" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M70 128h80l14-30 22 62 18-46 12 14h114" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(296 150)"><rect width="56" height="44" rx="8" fill="${LEAF}" ${o}/><path d="M28 12v20M18 22h20" stroke="${W}" stroke-width="6" stroke-linecap="round"/><path d="M18 0v-6h20v6" fill="none" ${thin}/></g>`,

  rope: (p) => `${shadow(200, 110)}
    <path d="M70 180C120 180 120 80 180 80S250 170 210 170 150 90 220 70 320 100 330 150" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>
    <path d="M70 180C120 180 120 80 180 80S250 170 210 170 150 90 220 70 320 100 330 150" fill="none" stroke="${SUN}" stroke-width="14" stroke-linecap="round"/>
    <path d="M70 180C120 180 120 80 180 80S250 170 210 170 150 90 220 70 320 100 330 150" fill="none" stroke="${p.d}" stroke-width="3" stroke-dasharray="8 10" stroke-linecap="round" opacity=".5"/>
    <rect x="318" y="150" width="26" height="56" rx="6" fill="${p.m}" ${o}/>
    ${spark(110, 70, 0.9, p.m)}`,

  'rice-bowl': (p) => `${shadow(200, 100)}
    <path d="M118 112c0-40 164-40 164 0" fill="${W}" ${o}/>
    ${[[150, 96], [170, 86], [190, 92], [210, 84], [230, 94], [250, 100], [180, 104], [220, 104]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.5" fill="${CREAM}" ${`stroke="${INK}" stroke-width="2"`}/>`).join('')}
    <path d="M104 112h192c0 50-40 86-96 86s-96-36-96-86z" fill="${p.m}" ${o}/>
    <path d="M128 132c10 26 30 42 56 46" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" opacity=".4"/>
    <path d="M260 40l60 90M276 34l56 92" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M260 40l60 90M276 34l56 92" stroke="${SUN}" stroke-width="4" stroke-linecap="round"/>
    <path d="M168 66c-8-10 8-16 0-28M200 60c-8-10 8-16 0-28M232 66c-8-10 8-16 0-28" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".45"/>`,

  'music-wave': (p) => `${shadow(200, 110)}
    <path d="M70 130h20l10-30 12 60 12-80 12 90 12-60 12 30h14" fill="none" stroke="${p.d}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M226 60v104" ${o}/><path d="M226 60l70-16v100" fill="none" ${o}/><path d="M226 60l70-16v24l-70 16z" fill="${p.m}" ${o}/>
    <ellipse cx="210" cy="166" rx="20" ry="15" fill="${p.m}" ${o}/><ellipse cx="280" cy="148" rx="20" ry="15" fill="${p.m}" ${o}/>
    <g transform="translate(300 166)"><rect x="0" y="0" width="44" height="36" rx="8" fill="${W}" ${o}/><circle cx="14" cy="16" r="4" fill="${INK}"/><circle cx="30" cy="16" r="4" fill="${INK}"/><path d="M14 27h16" ${thin}/></g>
    <path d="M296 170l52 40M348 170l-52 40" stroke="${p.d}" stroke-width="6" stroke-linecap="round" opacity=".85"/>
    ${spark(110, 60, 0.9)}`,

  clock: (p) => `${shadow(200, 90)}
    <circle cx="200" cy="122" r="82" fill="${W}" ${o}/>
    <path d="M200 40a82 82 0 1 1 -21 3" fill="none" stroke="${p.m}" stroke-width="14"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${200 + 62 * Math.sin(a)} ${122 - 62 * Math.cos(a)}L${200 + 70 * Math.sin(a)} ${122 - 70 * Math.cos(a)}" ${thin}/>`; }).join('')}
    <path d="M200 122V78M200 122l30 18" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="200" cy="122" r="7" fill="${p.d}"/>
    <circle cx="66" cy="64" r="20" fill="${SUN}" ${o}/><path d="M332 54a22 22 0 1 0 18 34 18 18 0 0 1-18-34z" fill="${p.l}" ${o}/>`,

  'factory-bars': (p) => `${shadow(200, 120)}
    <path d="M70 204V120l40-24v24l40-24v24l40-24v108z" fill="${GREY}" ${o}/>
    <rect x="96" y="150" width="20" height="20" rx="3" fill="${p.l}" ${thin}/><rect x="136" y="150" width="20" height="20" rx="3" fill="${p.l}" ${thin}/>
    <path d="M168 96V60h16v36" fill="${p.d}" ${o}/>
    ${[[214, 160, 44], [248, 132, 72], [282, 104, 100], [316, 70, 134]].map(([x, y, h]) => `<rect x="${x}" y="${y}" width="26" height="${h}" rx="5" fill="${p.m}" ${o}/>`).join('')}
    <path d="M212 120l34-28 34-14 44-36" fill="none" stroke="${p.d}" stroke-width="5" stroke-linecap="round"/><path d="M310 40l16 2-4 16" fill="none" stroke="${p.d}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,

  'earth-heat': (p) => `${shadow(190, 90)}
    <circle cx="180" cy="124" r="74" fill="${SKY}" ${o}/>
    <path d="M130 84c18 0 26 16 18 28s4 26 20 22 22 14 12 28M214 66c-8 14 2 26 18 24s20 16 12 26M236 156c-16 6-20 20-12 30" fill="none" stroke="${LEAF}" stroke-width="14" stroke-linecap="round"/>
    <path d="M124 92a60 60 0 0 1 34-26" fill="none" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".5"/>
    <rect x="286" y="50" width="30" height="120" rx="15" fill="${W}" ${o}/><circle cx="301" cy="178" r="24" fill="${p.m}" ${o}/><rect x="294" y="90" width="14" height="80" rx="7" fill="${p.m}"/>
    <path d="M286 78h-8M286 102h-8M286 126h-8" ${thin}/>
    <path d="M70 60c10-10 22-10 32 0s22 10 32 0" fill="none" stroke="${p.m}" stroke-width="5" stroke-linecap="round"/>`,

  'git-branch': (p) => `${shadow(200, 110)}
    <path d="M90 180h220" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M90 180h220" stroke="${p.l}" stroke-width="3" stroke-linecap="round"/>
    <path d="M140 180c0-60 30-70 70-70h40c30 0 40 30 40 70" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M140 180c0-60 30-70 70-70h40c30 0 40 30 40 70" fill="none" stroke="${p.m}" stroke-width="3" stroke-linecap="round"/>
    ${[[90, 180], [140, 180], [200, 180], [310, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="${W}" ${o}/>`).join('')}
    ${[[190, 112], [250, 110], [290, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="${p.m}" ${o}/>`).join('')}
    <g transform="translate(150 34)"><rect width="104" height="44" rx="12" fill="${W}" ${o}/><path d="M18 22l10 10 18-20" fill="none" stroke="${LEAF}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="56" y="14" width="34" height="7" rx="3" fill="${GREY}"/><rect x="56" y="26" width="24" height="7" rx="3" fill="${GREY}"/></g>`,

  spreadsheet: (p) => `${shadow(200, 120)}
    <rect x="76" y="40" width="248" height="168" rx="14" fill="${W}" ${o}/>
    <rect x="76" y="40" width="248" height="30" rx="14" fill="${p.m}" ${o}/>
    <text x="90" y="62" font-family="ui-monospace,monospace" font-weight="700" font-size="16" fill="${W}">=SUM(B2:B6)</text>
    ${[0, 1, 2, 3, 4].map((r) => `<path d="M76 ${96 + r * 26}h248" stroke="${INK}" stroke-width="2" opacity=".25"/>`).join('')}
    <path d="M140 70v138M220 70v138" stroke="${INK}" stroke-width="2" opacity=".25"/>
    <rect x="222" y="174" width="100" height="26" fill="${SUN}" opacity=".8"/>
    ${[[96, 110, 116], [104, 230, 70], [110, 230, 60]].length ? '' : ''}
    ${[0, 1, 2, 3].map((r) => `<rect x="${90}" y="${78 + r * 26}" width="${36 - (r % 2) * 10}" height="8" rx="4" fill="${p.l}"/><rect x="${154}" y="${78 + r * 26}" width="${50 - r * 6}" height="8" rx="4" fill="${GREY}"/><rect x="${236 + r * 4}" y="${78 + r * 26}" width="${60 - r * 4}" height="8" rx="4" fill="${p.m}" opacity=".6"/>`).join('')}
    <rect x="236" y="182" width="60" height="9" rx="4" fill="${INK}"/>`,

  'key-password': (p) => `${shadow(200, 110)}
    <rect x="70" y="60" width="260" height="62" rx="16" fill="${W}" ${o}/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => spark(104 + i * 30, 91, 0.9, i < 5 ? p.m : GREY)).join('')}
    <g transform="translate(120 140) rotate(-12)"><circle cx="30" cy="30" r="28" fill="${SUN}" ${o}/><circle cx="30" cy="30" r="10" fill="${CREAM}" ${thin}/><path d="M58 30h120v18h-14v-10h-14v14h-14v-14h-78" fill="${SUN}" ${o}/></g>
    <g transform="translate(300 140)"><path d="M0 0l30 10v24c0 18-14 30-30 36-16-6-30-18-30-36V10z" fill="${LEAF}" ${o}/><path d="M-12 30l9 9 16-18" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`,

  'phish-hook': (p) => `${shadow(190, 100)}
    <path d="M300 20v70a30 30 0 0 1-60 0v-10l18 10" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M300 20v70a30 30 0 0 1-60 0v-10l18 10" fill="none" stroke="${GREY}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="86" y="96" width="180" height="112" rx="12" fill="${W}" ${o}/><path d="M86 108l90 56 90-56" fill="none" ${o}/>
    <circle cx="246" cy="98" r="22" fill="${p.m}" ${o}/><path d="M246 86v14" stroke="${W}" stroke-width="6" stroke-linecap="round"/><circle cx="246" cy="110" r="3.5" fill="${W}"/>
    <path d="M100 190h50" ${thin} opacity=".4"/>`,

  tyre: (p) => `${shadow(180, 90)}
    <circle cx="180" cy="124" r="84" fill="${INK}"/><circle cx="180" cy="124" r="70" fill="#3a3746"/>
    ${Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return `<path d="M${180 + 74 * Math.cos(a)} ${124 + 74 * Math.sin(a)}L${180 + 84 * Math.cos(a)} ${124 + 84 * Math.sin(a)}" stroke="#5b586a" stroke-width="6"/>`; }).join('')}
    <circle cx="180" cy="124" r="42" fill="${GREY}" ${o}/><circle cx="180" cy="124" r="12" fill="${p.m}" ${o}/>
    ${[0, 1, 2, 3, 4].map((i) => { const a = (i * 2 * Math.PI) / 5 - Math.PI / 2; return `<circle cx="${180 + 26 * Math.cos(a)}" cy="${124 + 26 * Math.sin(a)}" r="5" fill="${INK}"/>`; }).join('')}
    <g transform="translate(270 60) rotate(35)"><rect x="0" y="0" width="22" height="120" rx="10" fill="${p.m}" ${o}/><path d="M-10 -8a20 20 0 0 1 42 0l-8 14h-26z" fill="${p.d}" ${o}/></g>`,

  tools: (p) => `${shadow(200, 110)}
    <rect x="96" y="120" width="208" height="86" rx="12" fill="${p.m}" ${o}/><path d="M96 150h208" ${o}/><rect x="186" y="142" width="28" height="18" rx="5" fill="${SUN}" ${o}/>
    <path d="M160 120v-14a10 10 0 0 1 10-10h60a10 10 0 0 1 10 10v14" fill="none" ${o}/>
    <g transform="rotate(-35 150 80)"><rect x="144" y="20" width="14" height="100" rx="6" fill="${GREY}" ${o}/><path d="M136 30a16 16 0 0 1 30-12l-6 10h-10l-4-8" fill="${GREY}" ${o}/></g>
    <g transform="rotate(30 260 70)"><rect x="252" y="50" width="16" height="50" rx="6" fill="${SUN}" ${o}/><path d="M260 50V10" ${o}/></g>`,

  'needle-button': (p) => `${shadow(200, 90)}
    <circle cx="180" cy="128" r="68" fill="${p.m}" ${o}/><circle cx="180" cy="128" r="50" fill="none" stroke="${p.d}" stroke-width="4" opacity=".5"/>
    ${[[160, 108], [200, 108], [160, 148], [200, 148]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${p.l}" ${thin}/>`).join('')}
    <path d="M160 108L200 148M200 108L160 148" stroke="${W}" stroke-width="4" stroke-linecap="round"/>
    <path d="M260 40L330 200" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M260 40L330 200" stroke="${GREY}" stroke-width="4" stroke-linecap="round"/><ellipse cx="266" cy="54" rx="3" ry="7" transform="rotate(-24 266 54)" fill="${INK}"/>
    <path d="M266 54c-40 10-50 60-90 70" fill="none" stroke="${SUN}" stroke-width="4" stroke-linecap="round"/>`,

  'shirt-iron': (p) => `${shadow(190, 110)}
    <path d="M100 60l40-20h60l40 20 30 40-28 18-14-16v100H112V102l-14 16-28-18z" fill="${p.l}" ${o}/>
    <path d="M150 40c6 14 34 14 40 0" fill="none" ${o}/>
    <g transform="translate(220 132)"><path d="M0 60h120c0-40-28-62-74-62H26C10 -2 0 20 0 60z" fill="${p.m}" ${o}/><path d="M20 0c0-14 8-20 22-20h40" fill="none" ${o}/><circle cx="60" cy="34" r="6" fill="${W}"/></g>
    <path d="M90 200c10-6 20 6 30 0s20 6 30 0" fill="none" stroke="${SKY}" stroke-width="4" stroke-linecap="round"/>`,

  'egg-pan': (p) => `${shadow(180, 110)}
    <path d="M280 130l80-40" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M280 130l80-40" stroke="${p.d}" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="180" cy="140" rx="110" ry="54" fill="#3a3746" ${o}/><ellipse cx="180" cy="134" rx="92" ry="40" fill="#55526a"/>
    <path d="M130 130c-6-26 30-34 50-26 20-12 58-6 52 18 16 14-6 34-40 30-22 8-62 4-62-22z" fill="${W}" ${o}/>
    <circle cx="180" cy="128" r="18" fill="${SUN}" ${o}/><circle cx="174" cy="122" r="5" fill="${W}" opacity=".7"/>
    <path d="M150 74c-8-10 8-16 0-28M190 70c-8-10 8-16 0-28" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".45"/>`,

  tie: (p) => `${shadow(200, 70)}
    <path d="M150 30h100l-20 30h-60z" fill="${W}" ${o}/>
    <path d="M184 52h32l-6 20h-20z" fill="${p.d}" ${o}/>
    <path d="M190 72h20l26 112-36 24-36-24z" fill="${p.m}" ${o}/>
    <path d="M178 120l40-16M172 150l52-20M176 178l42-16" stroke="${W}" stroke-width="5" stroke-linecap="round" opacity=".5"/>
    ${spark(110, 90)}${spark(300, 150, 0.8, p.l)}`,

  bulb: (p) => `${shadow(200, 70)}
    <path d="M200 36a62 62 0 0 1 36 112c-6 6-8 14-8 22h-56c0-8-2-16-8-22a62 62 0 0 1 36-112z" fill="${SUN}" ${o}/>
    <path d="M172 72a34 34 0 0 1 20-14" fill="none" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".7"/>
    <path d="M206 74l-22 40h26l-20 38" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="172" y="170" width="56" height="34" rx="8" fill="${GREY}" ${o}/><path d="M174 182h52M174 194h52" ${thin}/>
    ${[[110, 70], [290, 70], [96, 130], [304, 130]].map(([x, y]) => `<path d="M${x} ${y}l${x < 200 ? -20 : 20} ${y < 100 ? -14 : 0}" stroke="${p.m}" stroke-width="6" stroke-linecap="round"/>`).join('')}`,

  weather: (p) => `${shadow(200, 100)}
    <circle cx="150" cy="86" r="40" fill="${SUN}" ${o}/>
    ${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${150 + 52 * Math.cos(a)} ${86 + 52 * Math.sin(a)}L${150 + 64 * Math.cos(a)} ${86 + 64 * Math.sin(a)}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`; }).join('')}
    <path d="M150 170a34 34 0 0 1 8-66 46 46 0 0 1 88-6 36 36 0 0 1 22 72z" fill="${W}" ${o}/>
    ${[[178, 190], [208, 196], [238, 190]].map(([x, y]) => `<path d="M${x} ${y}l-6 14" stroke="${p.m}" stroke-width="6" stroke-linecap="round"/>`).join('')}
    <path d="M300 60l-14 26h16l-12 24" fill="none" stroke="${p.d}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,

  vaccine: (p) => `${shadow(200, 110)}
    <g transform="rotate(-35 200 120)"><rect x="120" y="100" width="150" height="40" rx="10" fill="${W}" ${o}/><rect x="130" y="106" width="90" height="28" rx="6" fill="${p.m}" opacity=".8"/>
    ${[150, 170, 190, 210].map((x) => `<path d="M${x} 100v12" ${thin}/>`).join('')}
    <path d="M270 112h30v16h-30" fill="${GREY}" ${o}/><path d="M300 120h50" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M120 106h-24v28h24" fill="${GREY}" ${o}/><path d="M96 98v44" ${o}/></g>
    <g transform="translate(286 148)"><path d="M0 0l34 12v26c0 20-16 34-34 40-18-6-34-20-34-40V12z" fill="${LEAF}" ${o}/><path d="M-14 36l10 10 18-20" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${[[80, 70], [110, 186]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="${p.l}" ${thin}/><circle cx="${x}" cy="${y}" r="5" fill="${p.m}"/>`).join('')}`,

  sleep: (p) => `${shadow(200, 110)}
    <path d="M206 36a76 76 0 1 0 84 106 62 62 0 0 1-84-106z" fill="${SUN}" ${o}/>
    <rect x="96" y="160" width="208" height="46" rx="20" fill="${p.l}" ${o}/><path d="M120 176c30 8 130 8 160 0" fill="none" ${thin} opacity=".4"/>
    <text x="276" y="76" font-family="system-ui,sans-serif" font-weight="800" font-size="34" fill="${p.d}">z</text><text x="300" y="52" font-family="system-ui,sans-serif" font-weight="800" font-size="24" fill="${p.d}">z</text>
    ${spark(90, 60, 0.8, W)}${spark(120, 110, 0.6, W)}${spark(330, 120, 0.7, W)}`,

  'apple-label': (p) => `${shadow(200, 110)}
    <path d="M150 80c-40-14-70 18-62 60 8 44 36 66 62 56 26 10 54-12 62-56 8-42-22-74-62-60z" fill="${p.m}" ${o}/>
    <path d="M150 80c0-18 6-30 18-38" ${o}/><path d="M156 58c12-18 30-18 40-12-10 16-26 18-40 12z" fill="${LEAF}" ${thin}/>
    <path d="M110 110c0-12 8-20 16-22" fill="none" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".5"/>
    <rect x="236" y="48" width="96" height="156" rx="8" fill="${W}" ${o}/><rect x="246" y="60" width="64" height="10" rx="3" fill="${INK}"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M246 ${88 + i * 18}h76" stroke="${INK}" stroke-width="2" opacity=".3"/><rect x="246" y="${78 + i * 18}" width="${30 + ((i * 13) % 30)}" height="6" rx="3" fill="${i === 2 ? p.m : GREY}"/>`).join('')}`,

  'home-safety': (p) => `${shadow(190, 110)}
    <path d="M90 110l80-66 80 66v96H90z" fill="${W}" ${o}/><path d="M74 118l96-80 96 80" fill="none" ${o}/>
    <rect x="152" y="150" width="36" height="56" rx="4" fill="${p.l}" ${o}/>
    <circle cx="170" cy="92" r="16" fill="${GREY}" ${o}/><circle cx="170" cy="92" r="5" fill="${p.m}"/>
    <g transform="translate(270 92)"><rect x="0" y="20" width="44" height="96" rx="18" fill="${p.m}" ${o}/><path d="M10 20v-10h24v10" fill="${INK}"/><path d="M34 6h24l-6 10" fill="none" ${o}/><rect x="8" y="50" width="28" height="22" rx="4" fill="${W}" ${thin}/></g>`,

  ballot: (p) => `${shadow(200, 110)}
    <g transform="translate(168 26) rotate(-8)"><rect width="74" height="92" rx="6" fill="${W}" ${o}/><path d="M16 30l12 12 22-26" fill="none" stroke="${LEAF}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="14" y="58" width="46" height="7" rx="3" fill="${GREY}"/><rect x="14" y="72" width="32" height="7" rx="3" fill="${GREY}"/></g>
    <rect x="100" y="96" width="200" height="112" rx="12" fill="${p.m}" ${o}/><rect x="150" y="96" width="100" height="12" rx="4" fill="${INK}"/>
    <rect x="120" y="118" width="160" height="12" rx="6" fill="${W}" opacity=".25"/>
    <circle cx="200" cy="164" r="22" fill="${W}" ${o}/><path d="M188 164l8 8 16-16" fill="none" stroke="${p.d}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,

  'globe-laurel': (p) => `${shadow(200, 90)}
    <circle cx="200" cy="112" r="62" fill="${p.l}" ${o}/>
    <path d="M200 50v124M138 112h124M152 78c28 12 68 12 96 0M152 146c28-12 68-12 96 0" fill="none" ${thin} opacity=".55"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${118 - i * 2}" cy="${190 - i * 22}" rx="16" ry="8" transform="rotate(${-60 + i * 12} ${118 - i * 2} ${190 - i * 22})" fill="${LEAF}" ${thin}/><ellipse cx="${282 + i * 2}" cy="${190 - i * 22}" rx="16" ry="8" transform="rotate(${60 - i * 12} ${282 + i * 2} ${190 - i * 22})" fill="${LEAF}" ${thin}/>`).join('')}
    <path d="M130 200c40 14 100 14 140 0" fill="none" ${o}/>`,

  bank: (p) => `${shadow(190, 110)}
    <path d="M70 92l110-54 110 54z" fill="${p.m}" ${o}/><rect x="76" y="92" width="208" height="16" fill="${W}" ${o}/>
    ${[96, 140, 184, 228].map((x) => `<rect x="${x}" y="108" width="20" height="78" fill="${W}" ${o}/>`).join('')}
    <rect x="66" y="186" width="228" height="20" rx="4" fill="${W}" ${o}/>
    <circle cx="180" cy="72" r="10" fill="${SUN}" ${thin}/>
    <g transform="translate(316 140)"><circle r="34" fill="${SUN}" ${o}/><text x="-17" y="13" font-family="system-ui,sans-serif" font-weight="800" font-size="36" fill="${INK}">%</text></g>`,

  compass: (p) => `${shadow(200, 120)}
    <path d="M70 60l70-20 60 20 70-20v148l-70 20-60-20-70 20z" fill="${p.l}" ${o}/><path d="M140 40v148M200 60v148" ${thin} opacity=".4"/>
    <path d="M90 150c30-20 40 10 70-10s50 0 70-20" fill="none" stroke="${p.m}" stroke-width="4" stroke-dasharray="6 8" stroke-linecap="round"/>
    <path d="M222 112l8 8-8 8-8-8z" fill="${p.d}"/>
    <g transform="translate(290 132)"><circle r="50" fill="${W}" ${o}/><circle r="38" fill="none" ${thin} opacity=".3"/><path d="M0 -34l10 34H-10z" fill="${p.m}" ${thin}/><path d="M0 34l10-34H-10z" fill="${GREY}" ${thin}/><circle r="5" fill="${INK}"/></g>`,

  flashcards: (p) => `${shadow(200, 110)}
    <rect x="110" y="70" width="170" height="110" rx="12" transform="rotate(-10 195 125)" fill="${p.l}" ${o}/>
    <rect x="120" y="66" width="170" height="110" rx="12" transform="rotate(4 205 121)" fill="${W}" ${o}/>
    <text x="160" y="136" font-family="system-ui,sans-serif" font-weight="800" font-size="40" fill="${p.m}" transform="rotate(4 205 121)">A = B</text>
    <path d="M300 60a40 40 0 1 1-14 66" fill="none" stroke="${p.d}" stroke-width="6" stroke-linecap="round"/><path d="M276 120l10 8 4-14" fill="none" stroke="${p.d}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    ${spark(96, 70)}`,

  calendar: (p) => `${shadow(200, 110)}
    <rect x="90" y="50" width="200" height="158" rx="14" fill="${W}" ${o}/><path d="M90 64a14 14 0 0 1 14-14h172a14 14 0 0 1 14 14v26H90z" fill="${p.m}" ${o}/>
    <path d="M130 38v24M250 38v24" ${o}/>
    ${Array.from({ length: 12 }, (_, i) => { const x = 110 + (i % 4) * 44, y = 106 + Math.floor(i / 4) * 32; return i < 5 ? `<path d="M${x} ${y + 10}l8 8 14-16" fill="none" stroke="${LEAF}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : `<rect x="${x}" y="${y + 4}" width="26" height="16" rx="4" fill="${i === 7 ? SUN : GREY}"/>`; }).join('')}
    <g transform="translate(312 160)"><circle r="34" fill="${SUN}" ${o}/><path d="M0 -20V0l14 10" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>`,

  microphone: (p) => `${shadow(200, 70)}
    <rect x="170" y="36" width="60" height="100" rx="30" fill="${p.m}" ${o}/><path d="M176 70h48M176 90h48M176 110h48" stroke="${W}" stroke-width="3" opacity=".5"/>
    <path d="M150 112a50 50 0 0 0 100 0" fill="none" ${o}/><path d="M200 162v34M166 206h68" ${o}/>
    <path d="M110 80c-12 20-12 44 0 64M90 66c-20 30-20 62 0 92M290 80c12 20 12 44 0 64M310 66c20 30 20 62 0 92" fill="none" stroke="${p.d}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,

  'cv-doc': (p) => `${shadow(200, 100)}
    <rect x="120" y="34" width="150" height="176" rx="10" fill="${W}" ${o}/>
    <circle cx="160" cy="76" r="20" fill="${p.l}" ${o}/><path d="M146 92c4-10 24-10 28 0" fill="${p.m}" ${thin}/>
    <rect x="192" y="64" width="62" height="10" rx="5" fill="${INK}"/><rect x="192" y="82" width="44" height="8" rx="4" fill="${GREY}"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="140" y="${118 + i * 16}" width="${110 - (i % 3) * 18}" height="8" rx="4" fill="${i === 0 ? p.m : GREY}"/>`).join('')}
    <g transform="translate(262 120) rotate(30)"><rect width="18" height="90" rx="4" fill="${SUN}" ${o}/><path d="M0 90l9 18 9-18" fill="${CREAM}" ${o}/></g>
    ${spark(96, 70, 0.9, p.m)}`,

  'email-plane': (p) => `${shadow(200, 110)}
    <rect x="80" y="86" width="170" height="114" rx="12" fill="${W}" ${o}/><path d="M80 98l85 58 85-58" fill="none" ${o}/>
    <path d="M220 70l120-36-50 120-22-46z" fill="${p.m}" ${o}/><path d="M268 108l72-74" ${thin}/>
    <path d="M190 80c-20-8-40-4-56 6" fill="none" stroke="${p.d}" stroke-width="4" stroke-dasharray="4 8" stroke-linecap="round"/>`,

  'credit-card': (p) => `${shadow(200, 110)}
    <rect x="80" y="80" width="190" height="120" rx="16" fill="${p.m}" ${o}/><rect x="80" y="104" width="190" height="22" fill="${INK}"/>
    <rect x="98" y="146" width="40" height="28" rx="6" fill="${SUN}" ${thin}/><rect x="152" y="160" width="90" height="8" rx="4" fill="${W}" opacity=".6"/>
    <g transform="translate(300 96)"><path d="M-44 0a44 44 0 0 1 88 0" fill="none" stroke="${GREY}" stroke-width="14"/><path d="M-44 0a44 44 0 0 1 72-34" fill="none" stroke="${LEAF}" stroke-width="14"/><path d="M0 0l20-26" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle r="6" fill="${INK}"/></g>`,

  receipt: (p) => `${shadow(200, 90)}
    <path d="M130 30h140v176l-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10z" fill="${W}" ${o}/>
    ${[0, 1, 2, 3].map((i) => `<rect x="150" y="${56 + i * 22}" width="${60 + (i % 2) * 16}" height="8" rx="4" fill="${GREY}"/><rect x="232" y="${56 + i * 22}" width="22" height="8" rx="4" fill="${GREY}"/>`).join('')}
    <path d="M150 148h100" stroke="${INK}" stroke-width="3" stroke-dasharray="4 5"/>
    <rect x="150" y="160" width="40" height="10" rx="5" fill="${INK}"/><rect x="214" y="160" width="40" height="10" rx="5" fill="${p.m}"/>
    <g transform="translate(316 70)"><circle r="30" fill="${p.m}" ${o}/><text x="-15" y="12" font-family="system-ui,sans-serif" font-weight="800" font-size="32" fill="${W}">%</text></g>`,

  'house-key': (p) => `${shadow(190, 110)}
    <path d="M86 116l84-70 84 70v90H86z" fill="${p.l}" ${o}/><path d="M70 124l100-84 100 84" fill="none" ${o}/>
    <rect x="152" y="146" width="36" height="60" rx="4" fill="${p.m}" ${o}/><rect x="104" y="130" width="32" height="28" rx="4" fill="${SKY}" ${thin}/><rect x="206" y="130" width="32" height="28" rx="4" fill="${SKY}" ${thin}/>
    <g transform="translate(276 120) rotate(-30)"><circle r="20" fill="${SUN}" ${o}/><circle r="7" fill="${CREAM}" ${thin}/><path d="M20 0h56v12h-8v-6h-8v8h-8v-8h-32" fill="${SUN}" ${o}/></g>`,

  pot: (p) => `${shadow(200, 110)}
    <path d="M110 110h180v60a36 36 0 0 1-36 36H146a36 36 0 0 1-36-36z" fill="${p.m}" ${o}/>
    <rect x="100" y="96" width="200" height="18" rx="9" fill="${p.d}" ${o}/><path d="M110 130H84M290 130h26" ${o}/>
    <path d="M186 96v-10a14 14 0 0 1 28 0v10" fill="none" ${o}/>
    <path d="M150 70c-8-10 8-16 0-28M200 64c-8-10 8-16 0-28M250 70c-8-10 8-16 0-28" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".45"/>
    <path d="M130 150c4 20 16 32 36 36" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" opacity=".4"/>`,

  'speech-bubbles': (p) => `${shadow(200, 110)}
    <path d="M80 50h140a20 20 0 0 1 20 20v60a20 20 0 0 1-20 20h-90l-30 26v-26H80a20 20 0 0 1-20-20V70a20 20 0 0 1 20-20z" fill="${p.m}" ${o}/>
    <rect x="84" y="80" width="120" height="10" rx="5" fill="${W}" opacity=".7"/><rect x="84" y="102" width="84" height="10" rx="5" fill="${W}" opacity=".7"/>
    <path d="M200 110h120a20 20 0 0 1 20 20v46a20 20 0 0 1-20 20h-10v24l-28-24h-82a20 20 0 0 1-20-20v-46a20 20 0 0 1 20-20z" fill="${W}" ${o}/>
    <rect x="216" y="134" width="100" height="10" rx="5" fill="${GREY}"/><rect x="216" y="156" width="64" height="10" rx="5" fill="${GREY}"/>`,

  'fact-check': (p) => `${shadow(190, 110)}
    <rect x="80" y="44" width="180" height="160" rx="10" fill="${W}" ${o}/><rect x="96" y="60" width="148" height="20" rx="4" fill="${INK}"/>
    <rect x="96" y="92" width="64" height="50" rx="4" fill="${p.l}" ${thin}/>
    ${[0, 1, 2].map((i) => `<rect x="170" y="${94 + i * 16}" width="74" height="8" rx="4" fill="${GREY}"/>`).join('')}
    ${[0, 1, 2].map((i) => `<rect x="96" y="${156 + i * 14}" width="${148 - i * 30}" height="8" rx="4" fill="${GREY}"/>`).join('')}
    <circle cx="290" cy="150" r="38" fill="${LEAF}" ${o}/><path d="M272 150l12 12 24-26" fill="none" stroke="${W}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,

  trophy: (p) => `${shadow(200, 70)}
    <path d="M150 50h100v40a50 50 0 0 1-100 0z" fill="${SUN}" ${o}/><path d="M150 64h-26a24 24 0 0 0 30 40M250 64h26a24 24 0 0 1-30 40" fill="none" ${o}/>
    <path d="M190 138h20v30h-20z" fill="${SUN}" ${o}/><rect x="160" y="168" width="80" height="36" rx="6" fill="${p.m}" ${o}/>
    ${spark(110, 60)}${spark(300, 70, 0.8, p.l)}`,

  'water-drop': (p) => `${shadow(200, 80)}
    <path d="M200 36c40 56 70 90 70 120a70 70 0 0 1-140 0c0-30 30-64 70-120z" fill="${SKY}" ${o}/>
    <path d="M168 150c0 20 12 34 30 38" fill="none" stroke="${W}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
    <g transform="translate(300 150)"><rect x="-14" y="-60" width="28" height="80" rx="6" fill="${GREY}" ${o}/><path d="M-30 20h60" ${o}/></g>`,

  'brain': (p) => `${shadow(200, 90)}
    <path d="M200 52c-18-18-56-12-60 16-26 4-36 34-20 52-14 20 0 50 26 50 6 24 40 30 54 10 14 20 48 14 54-10 26 0 40-30 26-50 16-18 6-48-20-52-4-28-42-34-60-16z" fill="${p.l}" ${o}/>
    <path d="M200 52v128M160 90c14 4 22 16 20 30M240 90c-14 4-22 16-20 30M150 140c14-6 30-2 36 10M250 140c-14-6-30-2-36 10" fill="none" ${thin}/>
    ${spark(320, 60, 1)}${spark(84, 80, 0.8, p.m)}`,

  'camera': (p) => `${shadow(200, 100)}
    <rect x="110" y="78" width="180" height="120" rx="18" fill="${p.m}" ${o}/>
    <path d="M150 78l14-22h72l14 22" fill="${p.d}" ${o}/>
    <circle cx="200" cy="138" r="40" fill="${CREAM}" ${o}/><circle cx="200" cy="138" r="24" fill="${SKY}" ${o}/>
    <circle cx="190" cy="128" r="7" fill="${W}"/><rect x="254" y="92" width="22" height="12" rx="4" fill="${SUN}" ${thin}/>
    ${spark(320, 62, 1)}${spark(84, 90, 0.7, W)}`,

  'running-shoe': (p) => `${shadow(200, 110)}
    <path d="M96 176c0-30 10-62 28-80l26 10c12 22 40 32 66 34l60 8c22 4 34 16 34 30v8H96z" fill="${p.m}" ${o}/>
    <path d="M96 184h214v16H96z" fill="${CREAM}" ${o}/>
    <path d="M150 114l14-10M162 124l14-10M176 132l14-10" ${thin}/>
    <path d="M60 120h30M48 144h36M64 168h24" stroke="${p.d}" stroke-width="6" stroke-linecap="round"/>
    ${spark(320, 70, 1)}`,

  'chess': (p) => `${shadow(200, 100)}
    <path d="M150 200h60l-8-20h-44z" fill="${p.m}" ${o}/>
    <path d="M160 180c-4-30 4-56 0-70 12-30 40-40 54-26l-14 10 12 10c-4 22-10 46-12 76z" fill="${p.m}" ${o}/>
    <circle cx="186" cy="100" r="4" fill="${INK}"/>
    <path d="M232 200h56l-6-18h-44z" fill="${CREAM}" ${o}/><path d="M244 182l6-56h20l6 56z" fill="${CREAM}" ${o}/>
    <circle cx="260" cy="112" r="16" fill="${CREAM}" ${o}/>
    <g opacity=".9"><rect x="90" y="60" width="22" height="22" fill="${INK}"/><rect x="112" y="82" width="22" height="22" fill="${INK}"/><rect x="90" y="82" width="22" height="22" fill="${W}" ${thin}/><rect x="112" y="60" width="22" height="22" fill="${W}" ${thin}/></g>
    ${spark(320, 60, 1)}`,

  'plant-pot': (p) => `${shadow(200, 80)}
    <path d="M150 140h100l-14 66h-72z" fill="${p.m}" ${o}/><rect x="142" y="128" width="116" height="18" rx="6" fill="${p.d}" ${o}/>
    <path d="M200 128V70" ${o}/>
    <path d="M200 100c-30 0-48-20-50-44 26 0 48 16 50 44zM200 86c26 0 44-18 46-40-24 0-44 14-46 40z" fill="${LEAF}" ${o}/>
    <path d="M200 120c-20-4-34-14-38-30 18 2 34 12 38 30z" fill="${LEAF}" ${o}/>
    ${spark(310, 70, 1)}${spark(96, 96, 0.7, W)}`,

  'planet': (p) => `
    <circle cx="200" cy="120" r="60" fill="${p.m}" ${o}/>
    <path d="M160 90c20 8 40 4 60-6M150 130c30 10 60 8 96-4" fill="none" stroke="${p.d}" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="200" cy="124" rx="118" ry="26" fill="none" stroke="${INK}" stroke-width="10" transform="rotate(-12 200 124)"/>
    <ellipse cx="200" cy="124" rx="118" ry="26" fill="none" stroke="${SUN}" stroke-width="5" transform="rotate(-12 200 124)"/>
    <circle cx="320" cy="56" r="10" fill="${CREAM}" ${thin}/>${spark(80, 60, 1, W)}${spark(330, 190, 0.8)}`,

  'volcano': (p) => `${shadow(200, 120)}
    <path d="M80 206l84-110h72l84 110z" fill="${p.d}" ${o}/>
    <path d="M164 96c10 14 20 20 36 18s26-8 36-18" fill="#ff5b35" ${o}/>
    <path d="M176 100l-8 40 14-10 6 30 12-44" fill="#ff5b35" ${thin}/>
    <path d="M200 84c-20-10-30-30-10-44 4-20 34-22 40-4 22-4 30 22 14 32-6 16-30 22-44 16z" fill="${GREY}" ${o}/>
    ${spark(100, 70, 0.8)}${spark(320, 80, 0.9, SUN)}`,

  'bread': (p) => `${shadow(200, 110)}
    <path d="M100 160c0-50 44-80 100-80s100 30 100 80c0 24-10 40-30 40H130c-20 0-30-16-30-40z" fill="${SUN}" ${o}/>
    <path d="M150 110l-12 26M192 102l-12 30M236 106l-12 30" stroke="${p.d}" stroke-width="7" stroke-linecap="round"/>
    <path d="M120 176c40 10 120 10 160 0" fill="none" ${thin}/>
    ${spark(320, 60, 1, W)}${spark(84, 70, 0.8, p.m)}`,

  'car': (p) => `${shadow(200, 130)}
    <path d="M72 168v-28c0-10 8-16 18-18l34-6 30-34h92l36 34c26 4 46 10 46 26v26z" fill="${p.m}" ${o}/>
    <path d="M164 90h36v30h-60zM212 90h30l30 30h-60z" fill="${SKY}" ${o}/>
    <circle cx="130" cy="172" r="24" fill="${INK}"/><circle cx="130" cy="172" r="10" fill="${GREY}"/>
    <circle cx="276" cy="172" r="24" fill="${INK}"/><circle cx="276" cy="172" r="10" fill="${GREY}"/>
    <rect x="316" y="140" width="14" height="10" rx="3" fill="${SUN}" ${thin}/>${spark(330, 60, 1)}`,

  'pencil-art': (p) => `${shadow(200, 100)}
    <rect x="96" y="56" width="170" height="140" rx="8" fill="${CREAM}" ${o}/>
    <path d="M120 170c20-40 40-60 60-40s34 10 50-30" fill="none" stroke="${p.m}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="232" cy="88" r="14" fill="${SUN}" ${thin}/>
    <g transform="rotate(35 300 130)"><rect x="286" y="50" width="28" height="120" rx="4" fill="${SUN}" ${o}/><path d="M286 170l14 30 14-30z" fill="${CREAM}" ${o}/><path d="M296 190l4 10 4-10z" fill="${INK}"/><rect x="286" y="40" width="28" height="16" rx="4" fill="${p.d}" ${o}/></g>`,

  'battery': (p) => `${shadow(200, 90)}
    <rect x="110" y="84" width="170" height="90" rx="14" fill="${CREAM}" ${o}/><rect x="280" y="112" width="18" height="34" rx="4" fill="${INK}"/>
    <rect x="124" y="98" width="44" height="62" rx="6" fill="${LEAF}" ${thin}/><rect x="174" y="98" width="44" height="62" rx="6" fill="${LEAF}" ${thin}/><rect x="224" y="98" width="42" height="62" rx="6" fill="${GREY}" ${thin}/>
    <path d="M200 44l-18 34h20l-14 30" fill="none" stroke="${SUN}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    ${spark(90, 70, 0.8, p.m)}${spark(330, 70, 1)}`,

  'football': (p) => `${shadow(200, 80)}
    <circle cx="200" cy="128" r="72" fill="${W}" ${o}/>
    <path d="M200 98l28 20-10 34h-36l-10-34z" fill="${INK}"/>
    <path d="M200 98V60M228 118l36-12M218 152l22 30M182 152l-22 30M172 118l-36-12" ${thin}/>
    <path d="M60 210h280" stroke="${LEAF}" stroke-width="8" stroke-linecap="round"/>
    ${spark(320, 60, 1)}${spark(84, 70, 0.8, p.m)}`,

  'heart-organ': (p) => `${shadow(200, 80)}
    <path d="M200 196c-60-40-100-74-100-112 0-26 20-44 44-44 24 0 40 14 56 34 16-20 32-34 56-34 24 0 44 18 44 44 0 38-40 72-100 112z" fill="#ff5b35" ${o}/>
    <path d="M150 80c-10 6-16 16-16 28" fill="none" stroke="${W}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
    <path d="M60 130h50l14-26 18 52 14-26h24" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${spark(330, 60, 1)}`,

  'telescope': (p) => `${shadow(200, 90)}
    <g transform="rotate(-24 200 120)"><rect x="110" y="96" width="170" height="44" rx="10" fill="${p.m}" ${o}/><rect x="280" y="90" width="26" height="56" rx="6" fill="${p.d}" ${o}/><rect x="86" y="104" width="26" height="28" rx="5" fill="${CREAM}" ${o}/></g>
    <path d="M200 140l-40 66M200 140l40 66M200 140v66" ${o}/>
    ${spark(320, 50, 1, W)}${spark(350, 100, 0.6, SUN)}${spark(70, 60, 0.8, SUN)}<circle cx="300" cy="200" r="4" fill="${INK}"/>`,

  'shield-check': (p) => `${shadow(200, 80)}
    <path d="M200 40l80 30v54c0 44-34 74-80 90-46-16-80-46-80-90V70z" fill="${p.m}" ${o}/>
    <path d="M166 128l24 24 46-50" fill="none" stroke="${W}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    ${spark(320, 70, 1)}${spark(84, 80, 0.8, W)}`,

  'book-open': (p) => `${shadow(200, 120)}
    <path d="M200 70c-30-18-70-22-110-14v130c40-8 80-4 110 14 30-18 70-22 110-14V56c-40-8-80-4-110 14z" fill="${CREAM}" ${o}/>
    <path d="M200 70v130" ${o}/>
    <path d="M110 86c26-4 50 0 70 8M110 110c26-4 50 0 70 8M110 134c26-4 50 0 70 8M220 94c20-8 44-12 70-8M220 118c20-8 44-12 70-8" fill="none" stroke="${p.d}" stroke-width="5" stroke-linecap="round"/>
    ${spark(330, 50, 1)}`,

  // A phone headset next to a "waiting" chat bubble: customer service, call centres.
  headset: (p) => `${shadow(200, 100)}
    <path d="M130 140v-24a70 70 0 0 1 140 0v24" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
    <path d="M130 140v-24a70 70 0 0 1 140 0v24" fill="none" stroke="${p.d}" stroke-width="8" stroke-linecap="round"/>
    <rect x="108" y="124" width="40" height="64" rx="14" fill="${p.m}" ${o}/>
    <rect x="252" y="124" width="40" height="64" rx="14" fill="${p.m}" ${o}/>
    <path d="M272 188c0 18-20 26-48 26" fill="none" ${o}/><rect x="204" y="204" width="26" height="16" rx="7" fill="${INK}"/>
    <g transform="translate(296 44)"><path d="M0 0h72a12 12 0 0 1 12 12v34a12 12 0 0 1-12 12H30l-18 16V58H0a12 12 0 0 1-12-12V12A12 12 0 0 1 0 0z" fill="${W}" ${o}/>
    <circle cx="14" cy="29" r="5" fill="${INK}"/><circle cx="36" cy="29" r="5" fill="${INK}"/><circle cx="58" cy="29" r="5" fill="${INK}"/></g>`,

  // A column of vertebrae with a small implanted stimulator and its lead: spinal cord, nerves.
  spine: (p) => `${shadow(200, 70)}
    ${[44, 76, 108, 140, 172].map((y, i) => `<rect x="${172 - i * 2}" y="${y}" width="${56 + i * 4}" height="24" rx="10" fill="${CREAM}" ${o}/>
    <path d="M${168 - i * 2} ${y + 12}h-18M${232 + i * 2} ${y + 12}h18" ${thin}/>`).join('')}
    <path d="M200 40v170" fill="none" stroke="${p.m}" stroke-width="6" stroke-linecap="round" opacity=".85"/>
    <rect x="290" y="118" width="54" height="40" rx="10" fill="${p.m}" ${o}/><circle cx="317" cy="138" r="8" fill="${SUN}" ${thin}/>
    <path d="M290 138c-30 0-40 10-62 14" fill="none" ${thin}/>`,

  // An outdoor bug zapper lamp with a glowing grid, and a moth flying towards it.
  'bug-zapper': (p) => `${shadow(170, 70)}
    <path d="M170 30v18" ${o}/><path d="M132 48h76l-6 18h-64z" fill="${p.d}" ${o}/>
    <rect x="128" y="66" width="84" height="120" rx="10" fill="${p.l}" ${o}/>
    <rect x="152" y="76" width="36" height="100" rx="14" fill="${SKY}" ${thin}/>
    <path d="M140 84v94M152 84v94M188 84v94M200 84v94M128 100h84M128 126h84M128 152h84" fill="none" stroke="${INK}" stroke-width="2.5" opacity=".7"/>
    <path d="M136 186h68l6 16h-80z" fill="${p.d}" ${o}/>
    <g transform="translate(292 98) rotate(-14)"><ellipse cx="0" cy="0" rx="7" ry="18" fill="${INK}"/>
    <path d="M-4-6c-30-22-46-6-40 14 4 12 22 10 38-2M4-6c30-22 46-6 40 14-4 12-22 10-38-2" fill="${CREAM}" ${thin}/>
    <path d="M-3-17l-10-14M3-17l10-14" ${thin}/></g>
    <path d="M250 106l-18 4M254 126l-16 10" fill="none" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/>`,

  // A household tap with a falling drop and a glass: drinking water.
  // A smartphone seen from the back: camera bump with a big periscope lens. Phones and gadgets.
  phone: (p) => `${shadow(200, 70)}
    <rect x="148" y="30" width="104" height="184" rx="20" fill="${p.m}" ${o}/>
    <rect x="160" y="44" width="58" height="72" rx="14" fill="${p.d}" ${o}/>
    <circle cx="178" cy="64" r="11" fill="${SKY}" ${thin}/><circle cx="178" cy="96" r="11" fill="${SKY}" ${thin}/>
    <rect x="196" y="54" width="14" height="14" rx="3" fill="${CREAM}" ${thin}/><circle cx="203" cy="100" r="5" fill="${SUN}" ${thin}/>
    <path d="M254 70v26" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
  // An open laptop. Computers and accessories.
  laptop: (p) => `${shadow(200, 130)}
    <rect x="110" y="56" width="180" height="120" rx="10" fill="${p.d}" ${o}/>
    <rect x="122" y="68" width="156" height="96" rx="4" fill="${CREAM}" ${thin}/>
    <path d="M138 88h70M138 104h110M138 120h90" stroke="${p.m}" stroke-width="8" stroke-linecap="round"/>
    <path d="M80 184h240l-14 22H94z" fill="${GREY}" ${o}/><path d="M180 184h40v6h-40z" fill="${INK}" opacity=".3"/>`,
  tap: (p) => `${shadow(200, 100)}
    <rect x="96" y="56" width="22" height="80" rx="6" fill="${GREY}" ${o}/>
    <path d="M118 78h92a26 26 0 0 1 26 26v18h-28v-14h-90z" fill="${p.m}" ${o}/>
    <rect x="150" y="54" width="34" height="14" rx="6" fill="${p.d}" ${o}/><path d="M167 68v10" ${o}/>
    <path d="M222 136c8 12 12 18 12 24a12 12 0 0 1-24 0c0-6 4-12 12-24z" fill="${SKY}" ${thin}/>
    <path d="M190 176h64l-8 40h-48z" fill="${W}" ${o}/><path d="M194 192h56l-5 22h-46z" fill="${SKY}" opacity=".8"/>`,

  // News motifs, used to illustrate hourly headlines from other outlets (src/lib/headline-motif.ts).
  // A judge's gavel and its sound block: courts, trials, rulings.
  gavel: (p) => `${shadow(200, 110)}
    <rect x="112" y="188" width="176" height="22" rx="8" fill="${p.d}" ${o}/>
    <rect x="136" y="172" width="128" height="20" rx="6" fill="${p.m}" ${o}/>
    <g transform="rotate(-28 196 112)">
    <rect x="196" y="104" width="150" height="16" rx="8" fill="${CREAM}" ${o}/>
    <rect x="148" y="66" width="56" height="92" rx="12" fill="${p.m}" ${o}/>
    <rect x="140" y="78" width="72" height="14" rx="5" fill="${p.d}" ${o}/><rect x="140" y="132" width="72" height="14" rx="5" fill="${p.d}" ${o}/>
    <rect x="158" y="98" width="10" height="28" rx="5" fill="${W}" opacity=".3"/></g>
    <path d="M108 160l-18-8M116 142l-20-18M300 166l20-6" fill="none" stroke="${SUN}" stroke-width="6" stroke-linecap="round"/>`,

  // Two hands meeting in a handshake: talks, deals, ceasefires, summits.
  handshake: (p) => `${shadow(200, 130)}
    <path d="M24 94h92l14 44-18 36H24z" fill="${p.m}" ${o}/>
    <path d="M376 94h-92l-14 44 18 36h88z" fill="${p.d}" ${o}/>
    <rect x="104" y="92" width="22" height="84" rx="7" fill="${W}" ${o}/>
    <rect x="274" y="92" width="22" height="84" rx="7" fill="${W}" ${o}/>
    <path d="M126 106c34-14 70-14 104-4l44 4v60l-38 12c-34 8-74 6-110-8z" fill="${CREAM}" ${o}/>
    <path d="M184 120c16 0 34 4 50 14M176 140c20 0 40 4 56 14M180 160c16 2 30 5 42 10" fill="none" ${thin}/>
    <path d="M228 104c-12 12-30 16-50 12" fill="none" ${thin}/>`,

  // A megaphone with sound lines: protests, strikes, rallies.
  megaphone: (p) => `${shadow(200, 110)}
    <path d="M150 168l12 40h24l-8-40z" fill="${p.d}" ${o}/>
    <path d="M136 98l110-50v152l-110-50z" fill="${p.m}" ${o}/>
    <rect x="100" y="94" width="40" height="60" rx="10" fill="${p.d}" ${o}/>
    <ellipse cx="246" cy="124" rx="18" ry="76" fill="${p.l}" ${o}/>
    <path d="M160 108l60-26" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".35"/>
    <path d="M288 84l30-18M296 124h36M288 164l30 18" fill="none" stroke="${SUN}" stroke-width="8" stroke-linecap="round"/>`,

  // A passenger plane climbing: flights, airlines, travel.
  plane: (p) => `${shadow(200, 120)}
    <g transform="rotate(-10 200 120)">
    <path d="M176 112l-46-64h26l72 64z" fill="${p.d}" ${o}/>
    <path d="M60 122c0-14 12-22 28-22h196c30 0 52 10 52 22s-22 22-52 22H88c-16 0-28-8-28-22z" fill="${W}" ${o}/>
    <path d="M74 106l-18-40h20l32 38z" fill="${p.m}" ${o}/>
    <path d="M300 104c12 0 24 6 30 14h-30z" fill="${SKY}" ${thin}/>
    ${[150, 172, 194, 216, 238, 260].map((x) => `<circle cx="${x}" cy="116" r="5" fill="${SKY}" ${thin}/>`).join('')}
    <path d="M70 126h250" stroke="${p.m}" stroke-width="5" opacity=".7"/>
    <path d="M176 132l-46 64h26l72-64z" fill="${p.m}" ${o}/></g>
    <path d="M318 46c12-12 34-8 38 6 14 0 18 16 6 20h-48c-12-6-8-24 4-26z" fill="${CREAM}" ${thin}/>`,

  // A container ship on the water: trade, tariffs, shipping lanes.
  ship: (p) => `
    <rect x="84" y="112" width="44" height="32" fill="${p.m}" ${o}/><rect x="128" y="112" width="44" height="32" fill="${SUN}" ${o}/>
    <rect x="172" y="112" width="44" height="32" fill="${p.l}" ${o}/><rect x="216" y="112" width="44" height="32" fill="${p.m}" ${o}/>
    <rect x="106" y="80" width="44" height="32" fill="${p.l}" ${o}/><rect x="150" y="80" width="44" height="32" fill="${p.d}" ${o}/>
    <rect x="194" y="80" width="44" height="32" fill="${SUN}" ${o}/>
    <rect x="274" y="72" width="40" height="72" rx="4" fill="${W}" ${o}/><path d="M282 88h24M282 104h24" stroke="${SKY}" stroke-width="7" stroke-linecap="round"/>
    <path d="M286 72v-18h16v18" fill="${p.d}" ${o}/>
    <path d="M52 144h300l-26 50H82z" fill="${p.d}" ${o}/><path d="M66 160h276" stroke="${W}" stroke-width="5" opacity=".35"/>
    <path d="M20 204c20-10 40-10 60 0s40 10 60 0 40-10 60 0 40 10 60 0 40-10 60 0 40 10 60 0v36H20z" fill="${SKY}" ${thin}/>`,

  // A rocket lifting off: launches, space agencies, satellites.
  rocket: (p) => `
    ${[[96, 54], [306, 70], [330, 170], [78, 160], [250, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${SUN}"/>`).join('')}
    <path d="M168 118l-30 34v30l32-16zM232 118l30 34v30l-32-16z" fill="${p.d}" ${o}/>
    <path d="M200 22c32 26 42 68 36 128h-72c-6-60 4-102 36-128z" fill="${W}" ${o}/>
    <path d="M200 22c15 12 25 28 31 46h-62c6-18 16-34 31-46z" fill="${p.m}" ${o}/>
    <circle cx="200" cy="100" r="16" fill="${SKY}" ${o}/>
    <path d="M180 150h40l-6 16h-28z" fill="${GREY}" ${o}/>
    <path d="M186 168c-6 22 6 38 14 50 8-12 20-28 14-50z" fill="${SUN}" ${o}/>
    <path d="M194 170c-2 12 2 20 6 26 4-6 8-14 6-26z" fill="${CREAM}"/>`,

  // A soldier's helmet: armies, conflict, defence.
  helmet: (p) => `${shadow(200, 120)}
    <path d="M98 176c0-70 46-118 102-118s102 48 102 118z" fill="${p.m}" ${o}/>
    <path d="M128 112c32 10 112 10 144 0M110 146c40 12 140 12 180 0M168 64c-12 32-14 74-10 112M232 64c12 32 14 74 10 112" fill="none" ${thin} opacity=".45"/>
    <path d="M136 92c10-14 24-22 40-26" stroke="${W}" stroke-width="7" stroke-linecap="round" opacity=".3"/>
    <path d="M82 176h236c8 0 12 6 12 12s-4 12-12 12H82c-8 0-12-6-12-12s4-12 12-12z" fill="${p.d}" ${o}/>`,

  // A fuel pump and nozzle: oil, gas, energy prices.
  'fuel-pump': (p) => `${shadow(190, 100)}
    <path d="M232 92h20c14 0 22 8 22 22v62c0 10 6 16 16 16s16-6 16-16v-74" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M232 92h20c14 0 22 8 22 22v62c0 10 6 16 16 16s16-6 16-16v-74" fill="none" stroke="${p.d}" stroke-width="5" stroke-linecap="round"/>
    <path d="M292 110l10-34h20l-4 38z" fill="${GREY}" ${o}/>
    <rect x="128" y="46" width="104" height="160" rx="12" fill="${p.m}" ${o}/>
    <rect x="144" y="64" width="72" height="46" rx="6" fill="${CREAM}" ${thin}/>
    <path d="M156 80h24M156 96h46" stroke="${p.d}" stroke-width="7" stroke-linecap="round"/>
    <path d="M180 132c10 14 14 22 14 28a14 14 0 0 1-28 0c0-6 4-14 14-28z" fill="${INK}" opacity=".8"/>
    <rect x="116" y="198" width="128" height="16" rx="6" fill="${p.d}" ${o}/>`,

  // A shelter tent with a small aid crate: refugees, aid, humanitarian crises.
  tent: (p) => `${shadow(200, 140)}
    <path d="M118 150l-56 54M282 150l56 54" ${thin}/>
    <path d="M78 204L200 58l122 146z" fill="${p.m}" ${o}/>
    <path d="M200 58l-30 146h60z" fill="${p.d}" ${o}/>
    <path d="M200 58V30" ${o}/><path d="M200 30l28 9-28 9z" fill="${SUN}" ${thin}/>
    <path d="M150 120l26-30" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".3"/>
    <rect x="312" y="170" width="52" height="40" rx="4" fill="${CREAM}" ${o}/><path d="M338 178v24M326 190h24" stroke="${p.d}" stroke-width="7" stroke-linecap="round"/>`,

  // A game controller: consoles, PC gaming.
  gamepad: (p) => `${shadow(200, 120)}
    <path d="M120 76h160c34 0 50 30 56 70 6 40-8 62-30 62-18 0-28-14-38-34H132c-10 20-20 34-38 34-22 0-36-22-30-62 6-40 22-70 56-70z" fill="${p.m}" ${o}/>
    <path d="M128 112v40M108 132h40" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <circle cx="262" cy="116" r="9" fill="${SUN}" ${thin}/><circle cx="286" cy="136" r="9" fill="${p.l}" ${thin}/>
    <circle cx="238" cy="136" r="9" fill="${p.l}" ${thin}/><circle cx="262" cy="156" r="9" fill="${W}" ${thin}/>
    <rect x="182" y="110" width="36" height="10" rx="5" fill="${p.d}"/><path d="M140 88h120" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".3"/>`,


  // A whale breaching the surface with a spout: sea life, oceans, animals in the news.
  whale: (p) => `
    <path d="M200 66c-6-14-18-20-30-18M200 66c6-14 18-20 30-18M200 66v-22" fill="none" stroke="${SKY}" stroke-width="7" stroke-linecap="round"/>
    <path d="M96 150c0-44 46-76 110-76 58 0 96 30 100 70l30-30c8-8 22-2 18 10l-12 30 12 30c4 12-10 18-18 10l-30-30c-12 22-50 36-100 36-64 0-110-18-110-50z" fill="${p.m}" ${o}/>
    <path d="M100 160c30 20 120 26 196 0-14 24-56 38-100 38-54 0-86-14-96-38z" fill="${CREAM}" ${thin}/>
    <circle cx="146" cy="136" r="6" fill="${INK}"/><path d="M180 152c14 8 30 8 42 2" fill="none" ${thin}/>
    <path d="M20 206c20-10 40-10 60 0s40 10 60 0 40-10 60 0 40 10 60 0 40-10 60 0 40 10 60 0v34H20z" fill="${SKY}" ${thin}/>`,

  // A supermarket trolley with a padlock and a crossed-out signal: a shop's online store shut by a cyber attack.
  'cart-offline': (p) => `${shadow(190, 120)}
    <path d="M70 70h34l26 96h120l22-70H118" fill="none" ${o}/>
    <path d="M118 96h154l-22 70H130z" fill="${p.l}" ${o}/>
    <path d="M150 96l8 70M190 96v70M230 96l-6 70M124 120h140M132 144h124" fill="none" stroke="${INK}" stroke-width="2.5" opacity=".6"/>
    <path d="M130 166l-6 18h134" fill="none" ${o}/><circle cx="142" cy="200" r="12" fill="${p.d}" ${o}/><circle cx="240" cy="200" r="12" fill="${p.d}" ${o}/>
    <g transform="translate(300 58)"><path d="M-18 0v-14a18 18 0 0 1 36 0V0" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <rect x="-28" y="0" width="56" height="44" rx="8" fill="${SUN}" ${o}/><circle cx="0" cy="18" r="6" fill="${INK}"/><path d="M0 22v10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>
    <g transform="translate(66 34)" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"><path d="M-22 4a32 32 0 0 1 44 0M-12 14a16 16 0 0 1 24 0"/><circle cx="0" cy="24" r="3" fill="${INK}"/><path d="M-24-8l48 40" stroke="#c4472d" stroke-width="5"/></g>`,

  // A raptor skull with its sickle claw beside it, under a magnifying glass: telling dinosaur species apart.
  'raptor-skull': (p) => `${shadow(200, 130)}
    <path d="M70 150c0-34 30-58 80-62l120-10c26-2 46 8 50 22-16 6-40 8-62 8l-30 4c-10 28-40 52-84 56-46 4-74-6-74-18z" fill="${CREAM}" ${o}/>
    <ellipse cx="150" cy="120" rx="20" ry="16" fill="${p.d}" ${thin}/><ellipse cx="208" cy="108" rx="16" ry="10" fill="${p.d}" ${thin}/><ellipse cx="286" cy="94" rx="8" ry="5" fill="${INK}"/>
    <path d="M94 168c40 4 100-2 160-28" fill="none" ${thin}/>
    ${[0,1,2,3,4,5,6,7].map((i) => `<path d="M${120 + i * 22} ${160 - i * 5}l4 12 6-13" fill="${W}" ${thin}/>`).join('')}
    <path d="M330 196c-6-40 10-74 40-86-14 24-18 54-10 86z" fill="${p.m}" ${o}/>
    <circle cx="112" cy="70" r="34" fill="${SKY}" fill-opacity=".45" ${o}/><path d="M86 94l-30 30" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`,

  // A coiled snake preserved in a labelled museum jar: a new species found in an old collection.
  'snake-jar': (p) => `${shadow(200, 90)}
    <rect x="140" y="44" width="120" height="22" rx="6" fill="${p.d}" ${o}/>
    <path d="M146 66h108v130c0 10-8 18-18 18h-72c-10 0-18-8-18-18z" fill="${SKY}" fill-opacity=".55" ${o}/>
    <path d="M200 190c-34 0-42-22-24-30 18-8 52-2 52-22s-40-18-48-34c-6-12 8-22 24-18" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
    <path d="M200 190c-34 0-42-22-24-30 18-8 52-2 52-22s-40-18-48-34c-6-12 8-22 24-18" fill="none" stroke="${p.m}" stroke-width="13" stroke-linecap="round"/>
    <path d="M200 190c-34 0-42-22-24-30 18-8 52-2 52-22s-40-18-48-34c-6-12 8-22 24-18" fill="none" stroke="${SUN}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>
    <circle cx="210" cy="86" r="3" fill="${INK}"/>
    <path d="M160 74c-4 30-4 80 0 110" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" opacity=".6"/>
    <g transform="translate(272 132) rotate(8)"><path d="M0 0h64v40H0z" fill="${CREAM}" ${o}/><path d="M10 14h40M10 26h26" ${thin}/></g>
    <path d="M254 128l18 8" ${thin}/>`,

  // A semicircular parliament chamber with one bloc of seats coloured in: who controls a state assembly.
  'parliament-seats': (p) => `${shadow(200, 150)}
    ${[60, 90, 120].map((r, ri) => Array.from({ length: 7 + ri * 3 }, (_, i) => {
      const t = Math.PI - (i * Math.PI) / (6 + ri * 3);
      const x = 200 + r * Math.cos(t); const y = 196 - r * Math.sin(t);
      const fill = t > Math.PI * 0.47 ? p.d : (t > Math.PI * 0.42 ? SUN : CREAM);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${fill}" ${thin}/>`;
    }).join('')).join('')}
    <rect x="176" y="176" width="48" height="26" rx="4" fill="${p.m}" ${o}/><path d="M190 176v-16h20v16" fill="${W}" ${thin}/>
    <path d="M40 204h320" ${o}/>`,

  // A phone whose screen is one huge battery with a charging bolt: battery-first flagship phones.
  'phone-battery': (p) => `${shadow(200, 70)}
    <rect x="148" y="28" width="104" height="186" rx="20" fill="${p.d}" ${o}/>
    <rect x="158" y="40" width="84" height="162" rx="12" fill="${CREAM}" ${thin}/>
    <rect x="186" y="56" width="28" height="10" rx="3" fill="${INK}"/>
    <rect x="172" y="66" width="56" height="120" rx="8" fill="${W}" ${o}/>
    <rect x="178" y="86" width="44" height="94" rx="4" fill="${LEAF}"/>
    <path d="M206 96l-18 40h16l-8 34 24-46h-16z" fill="${SUN}" ${thin}/>
    <path d="M110 80l-16-8M108 120h-20M110 160l-16 8M290 80l16-8M292 120h20M290 160l16 8" fill="none" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/>`,

  // A beetle pinned to a card beside a handwritten name label: describing and naming a species.
  'specimen-label': (p) => `${shadow(200, 130)}
    <rect x="70" y="40" width="260" height="168" rx="6" fill="${CREAM}" ${o}/>
    <g transform="translate(160 118)"><ellipse cx="0" cy="8" rx="30" ry="40" fill="${p.d}" ${o}/><path d="M0-32v80" ${thin}/>
      <circle cx="0" cy="-40" r="14" fill="${p.m}" ${o}/><path d="M-8-52l-12-16M8-52l12-16" ${thin}/>
      <path d="M-30-6l-22-10M-30 14l-24 0M-28 34l-20 12M30-6l22-10M30 14l24 0M28 34l20 12" ${thin}/>
      <path d="M0-58v-24" stroke="${INK}" stroke-width="3"/><circle cx="0" cy="-84" r="6" fill="#c4472d" ${thin}/></g>
    <g transform="translate(228 134) rotate(-4)"><rect x="0" y="0" width="86" height="48" fill="${W}" ${thin}/><path d="M10 16h60M10 30h40" ${thin}/></g>`,

  // A petri dish with a yellow slime mold whose veins link four food dots; the chosen route is bolder.
  'slime-mold': (p) => `${shadow(200, 130)}
    <ellipse cx="200" cy="124" rx="150" ry="84" fill="${CREAM}" ${o}/>
    <ellipse cx="200" cy="120" rx="132" ry="70" fill="${p.l}" ${thin}/>
    <path d="M120 96C150 70 230 66 276 92M276 92C300 120 286 150 250 160M250 160C210 172 160 168 132 150M132 150C110 132 108 112 120 96" fill="none" stroke="${SUN}" stroke-width="12" stroke-linecap="round"/>
    <path d="M120 96C150 70 230 66 276 92M276 92C300 120 286 150 250 160M250 160C210 172 160 168 132 150M132 150C110 132 108 112 120 96" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 10"/>
    <path d="M120 96C170 120 210 130 250 160M276 92C240 110 170 130 132 150M200 76c4 20 2 50-6 90" fill="none" stroke="${SUN}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    ${[[120, 96], [276, 92], [250, 160], [132, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${p.d}" ${thin}/>`).join('')}`,

  // A lumpy asteroid beside a sample capsule, with a chain of three phosphate beads.
  'asteroid-sample': (p) => `${shadow(200, 140)}
    <path d="M70 120c-6-34 24-62 56-60 20-22 60-18 72 6 30 2 46 30 36 56 14 26-8 58-40 56-20 20-62 16-74-6-34 0-56-22-50-52z" fill="${GREY}" ${o}/>
    ${[[110, 100, 12], [170, 90, 9], [190, 150, 14], [130, 160, 8], [222, 116, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${CREAM}" ${thin}/>`).join('')}
    <g transform="translate(314 92)"><path d="M-30 0a30 30 0 0 1 60 0v34h-60z" fill="${W}" ${o}/><rect x="-36" y="34" width="72" height="16" rx="4" fill="${p.d}" ${o}/><circle cx="0" cy="8" r="8" fill="${p.l}" ${thin}/></g>
    ${[0, 1, 2].map((i) => `<circle cx="${270 + i * 34}" cy="186" r="15" fill="${i === 1 ? SUN : p.m}" ${thin}/><text x="${270 + i * 34}" y="192" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="16" fill="${INK}">P</text>`).join('')}
    <path d="M285 186h4M319 186h4" ${thin}/>`,

  // Smart glasses: a thick frame with a camera dot and an eye-tracking glint over one lens.
  'smart-glasses': (p) => `${shadow(200, 140)}
    <path d="M60 104h280" ${o}/>
    <path d="M60 104l-22 -16M340 104l22 -16" ${o}/>
    ${[130, 270].map((x) => `<rect x="${x - 62}" y="92" width="124" height="84" rx="30" fill="${p.l}" ${o}/><path d="M${x - 40} 110c10-6 24-8 34-6" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".8"/>`).join('')}
    <path d="M192 120c4-8 12-8 16 0" fill="none" ${o}/>
    <circle cx="82" cy="104" r="8" fill="${INK}"/><circle cx="82" cy="104" r="3" fill="${SKY}"/>
    <g transform="translate(270 136)"><ellipse rx="26" ry="14" fill="${W}" ${thin}/><circle r="9" fill="${p.d}" ${thin}/><circle r="3.5" fill="${INK}"/></g>
    <path d="M300 60l12-14M318 72l18-6M288 54l2-18" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/>`,

  // A wall calendar with holiday dates circled and a small white flag: a short holiday truce.
  'truce-calendar': (p) => `${shadow(200, 130)}
    <rect x="90" y="40" width="200" height="170" rx="10" fill="${W}" ${o}/>
    <rect x="90" y="40" width="200" height="38" rx="10" fill="${p.d}" ${o}/>
    <path d="M130 30v22M250 30v22" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    ${Array.from({ length: 15 }, (_, i) => { const x = 116 + (i % 5) * 37; const y = 104 + Math.floor(i / 5) * 34; const on = [3, 4, 5, 11, 12].includes(i); return `<rect x="${x - 12}" y="${y - 12}" width="24" height="22" rx="4" fill="${on ? p.l : CREAM}" ${thin}/>${on ? `<circle cx="${x}" cy="${y - 1}" r="15" fill="none" stroke="${p.m}" stroke-width="4"/>` : ''}`; }).join('')}
    <g transform="translate(318 210)"><path d="M0 0v-120" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M2-118c20-10 40 10 60 0v40c-20 10-40-10-60 0z" fill="${W}" ${o}/></g>`,

  // A dove carrying an olive branch over a line of sandbags: ceasefires and truces.
  'dove-branch': (p) => `${shadow(200, 150)}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${60 + i * 48}" y="182" width="50" height="26" rx="12" fill="${GREY}" ${thin}/>`).join('')}
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${84 + i * 48}" y="160" width="50" height="26" rx="12" fill="${CREAM}" ${thin}/>`).join('')}
    <g transform="translate(200 92)"><path d="M-70 10c20-40 70-50 110-30 14 8 24 6 34 0-4 16-16 26-32 28-20 30-80 34-112 2z" fill="${W}" ${o}/>
      <path d="M-34 4c-2-34 26-62 70-64-2 36-30 62-64 70z" fill="${W}" ${o}/><path d="M-14-4c10-12 22-22 36-28M-4 4c10-8 20-14 30-18" fill="none" stroke="${GREY}" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="-14" r="3.5" fill="${INK}"/>
      <path d="M72-12l18 2-16 8" fill="${SUN}" ${thin}/>
      <path d="M86-6c14 6 26 16 32 30" fill="none" stroke="${INK}" stroke-width="3"/>
      ${[[96, 0], [106, 10], [114, 22]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4.5" transform="rotate(35 ${x} ${y})" fill="${LEAF}" ${thin}/>`).join('')}</g>`,

  // A computer chip with a one-dollar bill tucked under it: a chief executive paid $1.
  'chip-dollar': (p) => `${shadow(200, 130)}
    <g transform="translate(250 130) rotate(-8)"><rect x="-90" y="-40" width="180" height="80" rx="6" fill="${LEAF}" ${o}/><rect x="-78" y="-28" width="156" height="56" rx="4" fill="none" ${thin}/><circle r="20" fill="${CREAM}" ${thin}/><text y="9" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="26" fill="${INK}">1</text></g>
    <g transform="translate(150 116)">${[-36, -12, 12, 36].map((d) => `<path d="M${d} -64v-14M${d} 64v14M-64 ${d}h-14M64 ${d}h14" ${o}/>`).join('')}
      <rect x="-64" y="-64" width="128" height="128" rx="12" fill="${p.d}" ${o}/><rect x="-40" y="-40" width="80" height="80" rx="6" fill="${p.m}" ${thin}/>
      <path d="M-20 -20h40v40h-40z" fill="none" stroke="${W}" stroke-width="4" opacity=".7"/></g>`,

  // An open umbrella sheltering a small stack of coins from rain: insurance protecting money.
  'umbrella-coins': (p) => `${shadow(200, 120)}
    ${[[60, 30], [110, 50], [300, 36], [350, 60], [80, 90], [330, 100]].map(([x, y]) => `<path d="M${x} ${y}l-6 16" stroke="${SKY}" stroke-width="5" stroke-linecap="round"/>`).join('')}
    <path d="M90 116c0-56 50-86 110-86s110 30 110 86c-18-12-36-12-55 0-18-12-37-12-55 0-18-12-37-12-55 0-18-12-37-12-55 0z" fill="${p.m}" ${o}/>
    <path d="M200 30c-24 26-30 60-28 86M200 30c24 26 30 60 28 86" fill="none" ${thin}/>
    <path d="M200 116v70c0 14-20 14-20 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    ${[0, 1, 2, 3].map((i) => `<ellipse cx="236" cy="${206 - i * 12}" rx="26" ry="8" fill="${SUN}" ${thin}/>`).join('')}
    <ellipse cx="150" cy="206" rx="26" ry="8" fill="${SUN}" ${thin}/><ellipse cx="150" cy="194" rx="26" ry="8" fill="${SUN}" ${thin}/>`,

  // A framed photograph on one pan of a balance and a block of numbers on the other: are AI model weights a copy?
  'photo-weights': (p) => `${shadow(200, 140)}
    <path d="M200 50v150M150 210h100" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <path d="M90 76h220" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="200" cy="50" r="10" fill="${SUN}" ${o}/>
    <path d="M90 76l-30 64h60zM310 76l-30 64h60z" fill="none" ${thin}/>
    <path d="M52 140h76c0 18-16 28-38 28s-38-10-38-28zM272 140h76c0 18-16 28-38 28s-38-10-38-28z" fill="${p.d}" ${o}/>
    <g transform="translate(62 92)"><rect width="56" height="46" rx="3" fill="${W}" ${o}/><rect x="8" y="8" width="40" height="30" fill="${SKY}"/><path d="M8 38l14-14 10 8 8-6 8 12z" fill="${LEAF}"/><circle cx="38" cy="16" r="4" fill="${SUN}"/></g>
    <g transform="translate(282 100)"><rect width="56" height="38" rx="3" fill="${CREAM}" ${o}/><path d="M8 12h12M26 12h20M8 20h20M32 20h14M8 28h8M22 28h24" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`,

  // An eye at the centre of six dots arranged as a hexagon, with pulse rings: attention sampling space in a rhythm.
  'attention-hexagon': (p) => `${shadow(200, 120)}
    <circle cx="200" cy="120" r="88" fill="none" stroke="${p.m}" stroke-width="3" stroke-dasharray="6 10"/>
    <circle cx="200" cy="120" r="62" fill="none" stroke="${p.m}" stroke-width="3" opacity=".6"/>
    <path d="${[0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 3) * i + 0.3; return `${i ? 'L' : 'M'}${(200 + 88 * Math.cos(a)).toFixed(1)} ${(120 + 88 * Math.sin(a)).toFixed(1)}`; }).join('')}Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 3) * i + 0.3; return `<circle cx="${(200 + 88 * Math.cos(a)).toFixed(1)}" cy="${(120 + 88 * Math.sin(a)).toFixed(1)}" r="11" fill="${i % 2 ? SUN : p.d}" ${thin}/>`; }).join('')}
    <path d="M152 120c26-34 70-34 96 0-26 34-70 34-96 0z" fill="${W}" ${o}/>
    <circle cx="200" cy="120" r="17" fill="${p.d}" ${thin}/><circle cx="200" cy="120" r="7" fill="${INK}"/><circle cx="206" cy="114" r="3" fill="${W}"/>`,

  // A big round loaf buried in layers of soil under a field, with a plant on top: Amazonian bread stored underground.
  'buried-bread': (p) => `
    <path d="M0 96h400v144H0z" fill="#b98a5a"/><path d="M0 150h400v90H0z" fill="#9c6f45"/>
    <path d="M0 96c40-6 80 4 120 0s80-6 120 0 80 4 160 0" fill="none" ${o}/>
    ${[[60, 128], [330, 138], [110, 200], [300, 206], [36, 186], [366, 180]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="${GREY}" ${thin}/>`).join('')}
    <ellipse cx="200" cy="172" rx="92" ry="44" fill="${SUN}" ${o}/>
    <path d="M124 160c30-26 122-26 152 0" fill="none" stroke="#c98a35" stroke-width="10" stroke-linecap="round"/>
    <path d="M150 178c10 4 20 4 30 0M210 186c10 4 20 4 30 0M180 150c8 3 16 3 24 0" fill="none" ${thin}/>
    <path d="M210 96V46" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M210 70c-18-14-38-10-44 0 12 8 30 10 44 0zM210 56c16-16 36-14 44-4-12 10-30 12-44 4z" fill="${LEAF}" ${thin}/>`,
  // A vote board reading 58 to 50 above a short row of chamber seats, a few left empty: a government approved without a majority.
  'vote-board': (p) => `${shadow(200, 140)}
    <rect x="96" y="30" width="208" height="110" rx="10" fill="${INK}" ${o}/>
    <rect x="108" y="42" width="88" height="86" rx="6" fill="${p.d}"/><rect x="204" y="42" width="88" height="86" rx="6" fill="${GREY}"/>
    <text x="152" y="102" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="44" fill="${W}">58</text>
    <text x="248" y="102" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="44" fill="${INK}">50</text>
    <path d="M200 140v26" stroke="${INK}" stroke-width="6"/>
    ${Array.from({ length: 12 }, (_, i) => { const x = 68 + i * 24; const fill = i < 6 ? p.m : (i < 10 ? GREY : CREAM); return `<rect x="${x}" y="176" width="18" height="24" rx="5" fill="${fill}" ${thin}/>`; }).join('')}
    <path d="M52 204h296" ${o}/>`,

  // The back of a compact phone with two big round camera lenses stacked in an island: a dual 200 MP camera phone.
  'dual-camera-phone': (p) => `${shadow(200, 80)}
    <rect x="132" y="22" width="136" height="196" rx="26" fill="${p.d}" ${o}/>
    <rect x="148" y="38" width="70" height="132" rx="20" fill="${INK}" ${thin}/>
    ${[72, 136].map((y) => `<circle cx="183" cy="${y}" r="26" fill="${GREY}" ${thin}/><circle cx="183" cy="${y}" r="15" fill="${SKY}" ${thin}/><circle cx="178" cy="${y - 5}" r="4" fill="${W}"/>`).join('')}
    <circle cx="242" cy="56" r="8" fill="${SUN}" ${thin}/><circle cx="242" cy="82" r="6" fill="${CREAM}" ${thin}/>
    <path d="M300 60l18-10M306 90h20M300 120l18 10" fill="none" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/>`,

  // Three party jigsaw pieces in different colours locked together into one block: parties forming a coalition.
  'coalition-puzzle': (p) => `${shadow(200, 130)}
    <path d="M80 60h70v30a14 14 0 1 1 0 28v32H80z" fill="${p.d}" ${o}/>
    <path d="M150 60h100v30a14 14 0 1 0 0 28v32H150v-32a14 14 0 1 0 0-28z" fill="${SUN}" ${o}/>
    <path d="M250 60h70v90h-70v-32a14 14 0 1 1 0-28z" fill="${p.m}" ${o}/>
    <path d="M80 150h240v50H80z" fill="${CREAM}" ${o}/>
    ${[110, 160, 210, 260, 290].map((x) => `<circle cx="${x}" cy="175" r="9" fill="${W}" ${thin}/>`).join('')}
    <path d="M100 82c10-6 22-8 32-6M176 82c10-6 22-8 32-6M272 82c10-6 22-8 32-6" stroke="${W}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
  // A phone whose screen is a slot machine with three reels of short videos and a pull lever: TikTok's "addictive design" fine.
  'slot-machine-phone': (p) => `${shadow(200, 110)}
    <rect x="130" y="20" width="140" height="196" rx="22" fill="${INK}" ${o}/>
    <rect x="142" y="36" width="116" height="164" rx="12" fill="${p.d}"/>
    <rect x="150" y="70" width="100" height="70" rx="8" fill="${CREAM}" ${thin}/>
    ${[0, 1, 2].map((i) => `<rect x="${156 + i * 32}" y="78" width="26" height="54" rx="4" fill="${W}" ${thin}/><path d="M${164 + i * 32} 96v18l12-9z" fill="${i === 1 ? SUN : p.m}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}
    <path d="M160 160h80M170 176h60" stroke="${W}" stroke-width="6" stroke-linecap="round" opacity=".7"/>
    <path d="M270 120h22V58" fill="none" ${o}/><circle cx="292" cy="50" r="12" fill="${SUN}" ${o}/>
    <path d="M100 70l-16-8M96 110h-20M100 150l-16 8" fill="none" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/>`,

  // A red upholstered bench with a crown tag struck through, beside a ballot going into a box: replacing the Lords with an elected senate.
  'lords-to-senate': (p) => `${shadow(200, 150)}
    <path d="M40 120h170v60H40z" fill="#b5413b" ${o}/><path d="M40 92h170v34H40z" fill="#c9554e" ${o}/>
    <path d="M52 180v26M198 180v26" ${o}/>
    <path d="M70 140h110M70 160h110" stroke="${INK}" stroke-width="2.5" opacity=".35"/>
    <g transform="translate(96 40)"><path d="M0 34l8-28 14 16 12-20 12 20 14-16 8 28z" fill="${SUN}" ${thin}/><path d="M-6 44L74 0" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></g>
    <rect x="252" y="130" width="96" height="76" rx="6" fill="${p.m}" ${o}/><path d="M276 130h48" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <g transform="rotate(-8 300 96)"><rect x="276" y="62" width="48" height="62" rx="4" fill="${W}" ${o}/><path d="M286 82l8 8 16-16" fill="none" stroke="${p.d}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M286 106h28" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`,

  // A cross-section of the deep Atlantic: cold water rising up a crack in the sea floor past an undersea ridge, with an arrow.
  'ocean-chimney': (p) => `
    <path d="M0 40h400v200H0z" fill="${SKY}"/><path d="M0 120h400v120H0z" fill="${p.m}" opacity=".55"/>
    <path d="M0 40c30-8 60 8 90 0s60-8 90 0 60 8 90 0 60-8 130 0" fill="none" ${o}/>
    <path d="M0 214l90-20 60 10 50-90 40 80 70-14 90 18v42H0z" fill="#9c6f45" ${o}/>
    <path d="M196 214l8-60 6 60" fill="${INK}" opacity=".5"/>
    <path d="M60 196c50 0 100 4 136 4 0-40 0-90 10-140" fill="none" stroke="${W}" stroke-width="10" stroke-linecap="round"/>
    <path d="M60 196c50 0 100 4 136 4 0-40 0-90 10-140" fill="none" stroke="${p.d}" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 10"/>
    <path d="M192 74l14-22 14 22z" fill="${p.d}" ${thin}/>`,

  // A Roman clay pot tipped over with figs, a tiny fish skeleton and a glass perfume bottle spilling from it: what a Pompeii cesspit holds.
  'roman-cesspit': (p) => `
    <path d="M0 150h400v90H0z" fill="#b98a5a"/><path d="M0 150c60-6 120 6 200 0s140-6 200 0" fill="none" ${o}/>
    <g transform="rotate(-70 170 150)"><path d="M140 70c-30 20-30 100 0 130h60c30-30 30-110 0-130z" fill="#c6744a" ${o}/><path d="M146 70h48v-18h-48z" fill="#c6744a" ${o}/><path d="M152 110h36M150 150h40" stroke="${INK}" stroke-width="3" opacity=".4"/></g>
    ${[[250, 182], [282, 196], [262, 210]].map(([x, y]) => `<path d="M${x} ${y - 14}c-14 4-16 22 0 24 16-2 14-20 0-24z" fill="#7a4a6e" ${thin}/><path d="M${x} ${y - 14}v-6" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`).join('')}
    <g transform="translate(300 170)"><path d="M0 14h46M10 6v16M20 4v20M30 6v16" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M46 14l12-8v16z" fill="${CREAM}" ${thin}/></g>
    <g transform="translate(330 96)"><path d="M10 0h12v14c10 6 14 18 14 30 0 14-10 22-20 22S-4 58-4 44C-4 32 0 20 10 14z" fill="${SKY}" opacity=".85" ${thin}/><path d="M8 34c4-6 10-8 16-6" stroke="${W}" stroke-width="4" stroke-linecap="round"/></g>`,

  // A toilet cistern with its lid lifted, showing the fill valve, float, overflow tube and flapper with a drip below: fixing a running toilet.
  'toilet-tank': (p) => `${shadow(200, 120)}
    <rect x="110" y="34" width="180" height="30" rx="6" fill="${W}" ${o} transform="rotate(-10 110 34)"/>
    <rect x="116" y="70" width="168" height="120" rx="10" fill="${CREAM}" ${o}/>
    <path d="M124 100h152v82a6 6 0 0 1-6 6H130a6 6 0 0 1-6-6z" fill="${SKY}" opacity=".8"/>
    <path d="M124 100h152" stroke="${INK}" stroke-width="2.5" stroke-dasharray="8 6"/>
    <path d="M150 188V96" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><rect x="140" y="118" width="20" height="24" rx="4" fill="${p.m}" ${thin}/>
    <path d="M150 96h18" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <rect x="228" y="84" width="14" height="94" rx="4" fill="${GREY}" ${thin}/>
    <path d="M212 186c0-14 32-14 32 0z" fill="${p.d}" ${thin}/><path d="M228 172c-14-30-40-40-58-60" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 4"/>
    <path d="M150 190v14h100v-14" fill="none" ${o}/>
    <path d="M228 214c-6 8-6 14 0 14s6-6 0-14z" fill="${p.m}" ${thin}/>`,
  // An empty high-backed chair behind a desk with a blank name card and a small "acting" sign beside it: a UN leadership gap.
  'empty-chair': (p) => `${shadow(200, 140)}
    <path d="M60 150h280v18H60z" fill="${p.d}" ${o}/><path d="M76 168v40M324 168v40" ${o}/>
    <path d="M168 42h64c8 0 12 4 12 12v60h-88V54c0-8 4-12 12-12z" fill="${p.m}" ${o}/>
    <path d="M182 60h36M182 78h36" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".5"/>
    <path d="M150 114h100v14H150z" fill="${p.m}" ${o}/><path d="M162 128v22M238 128v22" ${thin}/>
    <path d="M166 150l-6 20h80l-6-20z" fill="${CREAM}" ${thin}/>
    <rect x="178" y="152" width="44" height="14" rx="3" fill="${W}" ${thin}/>
    <g transform="translate(276 92)"><rect x="0" y="0" width="58" height="36" rx="6" fill="${SUN}" ${o}/><path d="M29 36v22" ${o}/>
    <path d="M12 14h34M12 24h22" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>
    <g transform="translate(70 96)"><circle cx="20" cy="20" r="20" fill="${CREAM}" ${o}/><path d="M20 8v12l8 6" fill="none" ${thin}/></g>`,

  // A thumb over a phone whose screen is covered, a webcam eye watching, and a keypad of question marks: a PIN guessed from video.
  'hidden-keypad': (p) => `${shadow(200, 110)}
    <rect x="150" y="40" width="110" height="176" rx="20" fill="${INK}" ${o}/>
    <rect x="160" y="54" width="90" height="148" rx="10" fill="${GREY}"/>
    ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${180 + c * 25}" cy="${96 + r * 30}" r="10" fill="${CREAM}" ${thin}/>`).join('')).join('')}
    <path d="M150 128c26-6 48 4 60 26 6 12 2 24-10 26l-60 6c-22 2-36-14-34-34 2-14 18-22 44-24z" fill="#e7b48b" ${o}/>
    <path d="M196 146c8-2 14 0 18 6" fill="none" ${thin}/>
    <g transform="translate(70 40)"><rect x="0" y="0" width="56" height="40" rx="10" fill="${p.d}" ${o}/><circle cx="28" cy="20" r="11" fill="${W}" ${thin}/><circle cx="28" cy="20" r="5" fill="${INK}"/><path d="M28 40v14" ${o}/></g>
    <path d="M126 70c10 10 18 24 24 40" fill="none" stroke="${p.d}" stroke-width="3" stroke-dasharray="5 7"/>
    <g font-family="Arial, sans-serif" font-weight="800" font-size="26" fill="${p.d}"><text x="292" y="80">?</text><text x="316" y="118">?</text><text x="290" y="156">?</text><text x="320" y="190">?</text></g>`,

  // A brain-shaped outline whose network lines start from one shared centre and branch out in different directions: brains that grow more individual with age.
  'brain-starburst': (p) => `${shadow(200, 110)}
    <path d="M200 40c-26-16-62-8-72 18-26 2-42 28-30 50-14 18-6 46 18 52 6 26 40 36 60 20 8 14 40 14 48 0 20 16 54 6 60-20 24-6 32-34 18-52 12-22-4-48-30-50-10-26-46-34-72-18z" fill="${CREAM}" ${o}/>
    <path d="M200 44v150" stroke="${INK}" stroke-width="3" stroke-dasharray="4 8" opacity=".5"/>
    ${[[-70, -50], [-84, 6], [-60, 52], [64, -56], [86, -4], [72, 48], [-20, -66], [24, 64]].map(([dx, dy], i) => `<path d="M200 118L${200 + dx} ${118 + dy}" stroke="${i % 2 ? p.d : p.m}" stroke-width="5" stroke-linecap="round"/><circle cx="${200 + dx}" cy="${118 + dy}" r="${i % 3 ? 8 : 11}" fill="${i % 2 ? SUN : p.m}" ${thin}/>`).join('')}
    <circle cx="200" cy="118" r="14" fill="${p.d}" ${o}/>`,

  // A maize plant in a field whose topsoil holds bits of brick, ash, bone and eggshell: city waste raising soil phosphorus.
  'waste-soil': (p) => `
    <path d="M0 110h400v130H0z" fill="#a8774c"/><path d="M0 170h400v70H0z" fill="#8c5f3a"/>
    <path d="M0 110c50-6 100 4 150 0s100-6 150 0 70 4 100 0" fill="none" ${o}/>
    ${[[52, 136, 0], [120, 150, 1], [262, 138, 2], [330, 152, 3], [86, 200, 2], [300, 204, 0], [190, 196, 1]].map(([x, y, k]) => k === 0 ? `<rect x="${x - 12}" y="${y - 7}" width="24" height="14" rx="2" fill="#c8553d" ${thin}/>` : k === 1 ? `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="${INK}" opacity=".85"/>` : k === 2 ? `<path d="M${x - 14} ${y}h28M${x - 14} ${y - 5}v10M${x + 14} ${y - 5}v10" stroke="${CREAM}" stroke-width="5" stroke-linecap="round"/>` : `<path d="M${x - 10} ${y + 6}l6-12 6 8 8-6z" fill="${W}" ${thin}/>`).join('')}
    <path d="M200 110V30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M200 96c-24-10-44-4-52 6 16 6 36 6 52-6zM200 76c22-12 44-8 52 2-14 8-36 10-52-2zM200 56c-18-12-36-10-42-2 12 8 28 10 42 2z" fill="${LEAF}" ${thin}/>
    <path d="M206 64c10-4 18 2 18 14s-8 22-14 22-8-10-8-18 0-16 4-18z" fill="${SUN}" ${thin}/>
    <g transform="translate(300 40)"><circle cx="24" cy="24" r="24" fill="${p.m}" ${o}/><text x="24" y="33" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="26" fill="${W}">P</text></g>`,

  // A slatted wooden compost bin with brown leaves and green peelings in layers, a garden fork resting against it: home composting.
  'compost-bin': (p) => `${shadow(200, 130)}
    <path d="M100 90h200v120H100z" fill="#7a5233" ${o}/>
    <path d="M110 120h180v84H110z" fill="#5c3b22"/>
    <path d="M110 120c20-10 40-4 60-8s40 6 60 0 40-4 60 4" fill="none" stroke="${SUN}" stroke-width="10" stroke-linecap="round"/>
    <path d="M118 146c18-6 30 0 46-4M200 140c16 4 30-2 44 2M140 170c14 4 28-2 40 0M220 176c14-4 30 2 44-2" fill="none" stroke="${LEAF}" stroke-width="8" stroke-linecap="round"/>
    ${[100, 130, 160, 190].map((y) => `<path d="M100 ${y + 18}h200" stroke="${INK}" stroke-width="3" opacity=".6"/>`).join('')}
    <path d="M96 90h208" ${o}/><path d="M100 90v120M300 90v120M200 90v120" ${thin}/>
    <path d="M150 90c6-18 18-24 30-22-2 12-14 22-30 22zM226 88c-2-16 8-28 22-30 2 14-8 26-22 30z" fill="${LEAF}" ${thin}/>
    <path d="M196 84c4-12 14-16 22-14-2 8-10 14-22 14z" fill="#e8833a" ${thin}/>
    <g transform="translate(318 60) rotate(12)"><path d="M0 0v130" stroke="#8a6a44" stroke-width="7" stroke-linecap="round"/><path d="M-14 130h28M-14 130v26M-5 130v26M5 130v26M14 130v26" fill="none" stroke="${GREY}" stroke-width="5" stroke-linecap="round"/><path d="M-10 -6h20" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></g>
    <g transform="translate(60 120)"><path d="M0 60c-4-30 10-52 30-60 8 22-2 50-30 60z" fill="${p.m}" ${o}/><path d="M2 58c8-18 16-32 26-52" fill="none" ${thin}/></g>`,
  // An empty high-backed chair beside a gavel and a scroll of charges: an official removed by impeachment.
  'empty-chair-gavel': (p) => `${shadow(200, 140)}
    <path d="M130 40h80v110h-80z" fill="${p.d}" ${o}/>
    <path d="M120 150h100v18H120z" fill="${p.m}" ${o}/>
    <path d="M130 168v44M210 168v44" ${o}/>
    <path d="M146 60h48v70h-48z" fill="${p.m}" ${thin} opacity=".9"/>
    <g transform="translate(270 150) rotate(-30)"><rect x="-34" y="-14" width="68" height="28" rx="6" fill="${SUN}" ${o}/><path d="M0 14v50" ${o}/></g>
    <path d="M236 206h80" ${o}/><rect x="244" y="194" width="64" height="12" rx="3" fill="${GREY}" ${thin}/>
    <path d="M260 60h60v74h-60z" fill="${CREAM}" ${o}/><path d="M270 78h40M270 92h40M270 106h28" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,

  // A scroll of numbered articles with a wax seal, and two chambers' vote counts: how impeachment works.
  'impeachment-scroll': (p) => `${shadow(200, 130)}
    <path d="M110 40h170v150H110z" fill="${CREAM}" ${o}/>
    <rect x="96" y="30" width="198" height="20" rx="10" fill="${p.m}" ${o}/><rect x="96" y="182" width="198" height="20" rx="10" fill="${p.m}" ${o}/>
    ${[0, 1, 2, 3].map((i) => `<text x="128" y="${84 + i * 26}" font-family="Georgia,serif" font-size="18" font-weight="700" fill="${INK}">${['I', 'II', 'III', 'IV'][i]}</text><path d="M162 ${78 + i * 26}h92" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`).join('')}
    <circle cx="276" cy="168" r="22" fill="${p.d}" ${o}/><path d="M266 168l7 7 13-14" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M300 90h40v24h-40zM300 126h40v24h-40z" fill="${SUN}" ${thin}/><path d="M310 102h20M310 138h20" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  // An insulated vaccine cooler on a dirt road, a white truce flag and a health worker's red-cross bag: Ebola response held back by fighting.
  'ebola-truce': (p) => `${shadow(200, 150)}
    <path d="M0 200c80-14 320-14 400 0v40H0z" fill="#c9a77a" ${o}/>
    <path d="M60 222c40-6 80-6 120 0M220 224c40-6 80-6 120 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".35"/>
    <path d="M90 60v148" ${o}/><path d="M90 62c30-10 50 10 84 0v50c-34 10-54-10-84 0z" fill="${W}" ${o}/>
    <rect x="160" y="124" width="104" height="78" rx="10" fill="${p.m}" ${o}/><rect x="152" y="110" width="120" height="22" rx="8" fill="${p.d}" ${o}/>
    <path d="M196 98h32" ${o}/><path d="M200 98v12M224 98v12" ${thin}/>
    <rect x="186" y="146" width="52" height="34" rx="4" fill="${W}" ${thin}/><path d="M212 152v22M201 163h22" stroke="#c8402e" stroke-width="6" stroke-linecap="round"/>
    <g transform="translate(300 150)"><path d="M-30 52V8c0-10 8-18 18-18h24c10 0 18 8 18 18v44z" fill="${CREAM}" ${o}/><path d="M-12-10v-10h24v10" fill="none" ${thin}/><path d="M0 8v26M-13 21h26" stroke="#c8402e" stroke-width="6" stroke-linecap="round"/></g>`,

  // A briefcase holding a "coding test" with a bug crawling out towards a vault door: a fake job interview that led to a breach.
  'job-offer-bug': (p) => `${shadow(200, 150)}
    <rect x="60" y="100" width="150" height="104" rx="12" fill="#8a6a44" ${o}/><path d="M110 100V84c0-6 4-10 10-10h30c6 0 10 4 10 10v16" fill="none" ${o}/>
    <path d="M60 140h150" ${thin}/><rect x="124" y="132" width="22" height="16" rx="3" fill="${SUN}" ${thin}/>
    <rect x="84" y="40" width="96" height="70" rx="4" fill="${W}" ${o}/>
    <text x="96" y="64" font-family="ui-monospace,monospace" font-size="13" font-weight="700" fill="${INK}">test.js</text>
    <path d="M96 78h60M96 90h44" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".6"/>
    <g transform="translate(232 150)"><ellipse cx="0" cy="0" rx="16" ry="11" fill="#c8402e" ${thin}/><circle cx="18" cy="-2" r="7" fill="#c8402e" ${thin}/><path d="M-6-10l-6-10M6-10l6-10M-8 10l-8 10M8 10l8 10M22-8l6-8M22 4l8 2" fill="none" ${thin}/></g>
    <circle cx="320" cy="132" r="62" fill="${p.d}" ${o}/><circle cx="320" cy="132" r="42" fill="${p.m}" ${o}/>
    <circle cx="320" cy="132" r="12" fill="${GREY}" ${thin}/><path d="M320 96v24M320 144v24M284 132h24M332 132h24" ${thin}/>`,

  // One army ant licking the wounded leg of another on a leafy forest floor: field first aid during a raid.
  'ant-medic': (p) => `${shadow(200, 160)}
    <path d="M0 196c70-12 330-12 400 0v44H0z" fill="#8a6a44" ${o}/>
    <path d="M30 196c20-30 60-34 80-24-20 6-46 18-80 24zM300 194c24-26 62-28 80-16-22 4-48 14-80 16z" fill="${LEAF}" ${thin}/>
    <g transform="translate(110 150)">
      <ellipse cx="-44" cy="0" rx="34" ry="24" fill="${p.d}" ${o}/><ellipse cx="0" cy="-4" rx="16" ry="12" fill="${p.d}" ${o}/><ellipse cx="30" cy="-10" rx="18" ry="16" fill="${p.d}" ${o}/>
      <path d="M-10 6l-14 40M0 8l0 42M8 6l18 38M-12-14l-18-26M4-14l6-30" fill="none" ${thin}/>
      <path d="M42-22c12-12 20-26 18-40M38-24c4-14 2-28-6-38" fill="none" ${thin}/><circle cx="38" cy="-14" r="3" fill="${W}"/></g>
    <g transform="translate(290 150) scale(-1 1)">
      <ellipse cx="-30" cy="0" rx="24" ry="17" fill="${p.m}" ${o}/><ellipse cx="0" cy="-2" rx="12" ry="9" fill="${p.m}" ${o}/><ellipse cx="22" cy="-6" rx="13" ry="12" fill="${p.m}" ${o}/>
      <path d="M-6 6l-10 32M2 6l2 34M8 4l12 30" fill="none" ${thin}/>
      <path d="M32-6c14 2 30 4 44 10M30-12c14-4 30-4 44 0" fill="none" ${thin}/><circle cx="28" cy="-10" r="2.5" fill="${W}"/></g>
    <path d="M162 196l40-4" stroke="#c8402e" stroke-width="5" stroke-linecap="round"/>
    <path d="M196 86c-6-8-20-4-16 6 3 7 16 14 16 14s13-7 16-14c4-10-10-14-16-6z" fill="#c8402e" ${thin}/>`,

  // Two pink granite sarcophagi side by side in a sealed rock-cut chamber, with an alabaster jar: a prince's burial at Saqqara.
  'pink-sarcophagus': (p) => `<path d="M0 0h400v240H0z" fill="#d9c49a"/>
    <path d="M40 30h320v180H40z" fill="#b8996a" ${o}/>
    <path d="M60 52h280M60 70h280" stroke="${INK}" stroke-width="2" opacity=".25"/>
    ${[[80, 0], [210, 1]].map(([x, k]) => `<g transform="translate(${x} 104)"><path d="M0 100V20C0 8 8 0 20 0h70c12 0 20 8 20 20v80z" fill="${k ? '#c98a8a' : '#d79c96'}" ${o}/>
      <path d="M18 24h74M18 40h74" stroke="${INK}" stroke-width="3" opacity=".5"/>
      <rect x="34" y="52" width="42" height="34" rx="6" fill="${CREAM}" ${thin}/><path d="M42 62h26M42 72h20" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`).join('')}
    <g transform="translate(334 168)"><path d="M-12 36c-6-20-4-40 4-50h16c8 10 10 30 4 50z" fill="${CREAM}" ${o}/><ellipse cx="0" cy="-16" rx="12" ry="8" fill="${SUN}" ${thin}/></g>
    <path d="M40 210h320" ${o}/>`,

  // A sick person at the centre, linked to a ring of contacts, and a calendar page reading 21: contact tracing stops an outbreak.
  'contact-rings': (p) => `${shadow(200, 150)}
    <circle cx="170" cy="124" r="86" fill="none" stroke="${p.d}" stroke-width="3" stroke-dasharray="8 10"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => { const a = i * Math.PI / 3 - Math.PI / 2; const x = 170 + 86 * Math.cos(a); const y = 124 + 86 * Math.sin(a); return `<path d="M170 124L${x.toFixed(0)} ${y.toFixed(0)}" stroke="${INK}" stroke-width="2.5" opacity=".5"/><g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><circle cy="-8" r="9" fill="${p.m}" ${thin}/><path d="M-12 14c0-10 6-14 12-14s12 4 12 14z" fill="${p.m}" ${thin}/></g>`; }).join('')}
    <g transform="translate(170 124)"><circle cy="-12" r="14" fill="#c8402e" ${o}/><path d="M-20 20c0-16 9-22 20-22s20 6 20 22z" fill="#c8402e" ${o}/></g>
    <g transform="translate(300 70)"><rect x="0" y="0" width="76" height="84" rx="6" fill="${W}" ${o}/><path d="M0 22h76" ${thin}/><rect x="0" y="0" width="76" height="22" rx="6" fill="${p.d}" ${thin}/>
      <text x="38" y="66" text-anchor="middle" font-family="Georgia,serif" font-size="34" font-weight="700" fill="${INK}">21</text></g>`,

  // A computer chip left idle while two small round agents stand under a wedding arch, with a sheet of poetry beside them.
  'agent-wedding': (p) => `${shadow(200, 160)}
    <path d="M150 208V96a62 62 0 0 1 124 0v112" fill="none" stroke="${LEAF}" stroke-width="12" stroke-linecap="round"/>
    ${[[152, 130], [158, 74], [192, 42], [234, 42], [266, 74], [272, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${CREAM}" ${thin}/>`).join('')}
    ${[[186, p.m], [238, '#c98a8a']].map(([x, c]) => `<g transform="translate(${x} 160)"><rect x="-19" y="-26" width="38" height="32" rx="10" fill="${c}" ${o}/><rect x="-16" y="10" width="32" height="38" rx="8" fill="${c}" ${o}/><circle cx="-7" cy="-11" r="3.5" fill="${W}"/><circle cx="7" cy="-11" r="3.5" fill="${W}"/><path d="M0-26v-12" ${thin}/></g>`).join('')}
    <circle cx="207" cy="98" r="11" fill="none" stroke="${SUN}" stroke-width="5"/><circle cx="221" cy="98" r="11" fill="none" stroke="${SUN}" stroke-width="5"/>
    <g transform="translate(80 164)"><path d="M-20-32v-12M0-32v-12M20-32v-12M-20 32v12M0 32v12M20 32v12M-32-18h-12M-32 0h-12M-32 18h-12M32-18h12M32 0h12M32 18h12" ${thin}/><rect x="-32" y="-32" width="64" height="64" rx="8" fill="${p.d}" ${o}/><rect x="-16" y="-16" width="32" height="32" rx="4" fill="${GREY}" ${thin}/></g>
    <g transform="translate(332 150) rotate(7)"><rect x="-30" y="-46" width="60" height="88" rx="4" fill="${W}" ${o}/><path d="M-18-28h30M-18-14h22M-18 0h32M-18 14h18M-18 28h26" stroke="${p.m}" stroke-width="4" stroke-linecap="round"/></g>`,

  // A six-armed snow crystal seen through a lens: patterned on one half, smooth on the other.
  'snow-microscope': (p) => `<path d="M0 0h400v240H0z" fill="#c9d6e2"/>
    <path d="M0 196c60-22 120-14 190-6s140-8 210-2v52H0z" fill="${W}" ${o}/>
    <path d="M284 164l54 54" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M288 168l48 48" stroke="${SUN}" stroke-width="12" stroke-linecap="round"/>
    <circle cx="210" cy="112" r="92" fill="#4f6f8f" ${o}/><path d="M210 20a92 92 0 0 1 0 184z" fill="#2c3e55" ${thin}/>
    <g transform="translate(210 112)" fill="none" stroke="${W}" stroke-linecap="round">
    ${[0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a})"><path d="M0-14V-74" stroke-width="7"/>${a >= 180 ? '<path d="M0-36l-13-13M0-36l13-13M0-54l-11-11M0-54l11-11" stroke-width="4.5"/>' : ''}</g>`).join('')}
    <path d="M0-20l17.3 10v20L0 20l-17.3-10v-20z" fill="${SKY}" stroke-width="5"/></g>
    ${[[52, 60], [84, 128], [350, 54], [362, 118], [40, 164]].map(([x, y]) => `<path d="M${x - 8} ${y}h16M${x - 4} ${y - 7}l8 14M${x + 4} ${y - 7}l-8 14" stroke="${W}" stroke-width="3.5" stroke-linecap="round"/>`).join('')}`,

  // A round Stone Age pot with winding bands and punched marks beside a plain later jar, with an eye looking at the older one.
  'neolithic-pots': (p) => `${shadow(200, 150)}
    <path d="M30 210h340" ${o}/>
    <g transform="translate(130 146)"><path d="M-40-62h80l-6 16c34 14 44 46 24 78-6 10-16 26-26 32h-64c-10-6-20-22-26-32-20-32-10-64 24-78z" fill="#c98f5e" ${o}/>
      <path d="M-56-6c14-22 34-22 44-4s26 18 38 0 24-12 32 0M-60 14c14-22 38-22 48-4s26 18 38 0 26-12 34 0" fill="none" stroke="#5a3620" stroke-width="5" stroke-linecap="round"/>
      <path d="M-44 36l6 5M-28 40l6 5M-12 42l6 5M4 42l6 5M20 40l6 5M36 36l6 5M-28-46h56" stroke="#5a3620" stroke-width="5" stroke-linecap="round"/></g>
    <g transform="translate(290 150)"><path d="M-26-60h52l-5 18c22 10 28 34 22 58l-15 44h-56l-15-44c-6-24 0-48 22-58z" fill="#a9a296" ${o}/><path d="M-30-10c4-10 8-14 14-18" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" opacity=".6"/></g>
    <g transform="translate(212 46)"><path d="M-46 0C-28-26 28-26 46 0 28 26-28 26-46 0z" fill="${W}" ${o}/><circle cx="-9" cy="3" r="15" fill="${p.m}" ${thin}/><circle cx="-11" cy="5" r="6" fill="${INK}"/></g>`,

  // A large open laptop hanging from a spring scale beside a feather: a big screen that weighs under a kilogram.
  'feather-laptop': (p) => `${shadow(180, 120)}
    <path d="M180 14v26" ${o}/><rect x="152" y="26" width="56" height="42" rx="8" fill="${SUN}" ${o}/><text x="180" y="53" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="800" fill="${INK}">990g</text>
    <path d="M180 68v12M180 80L92 100M180 80l88 20" fill="none" ${thin}/>
    <rect x="80" y="98" width="200" height="88" rx="8" fill="${INK}" ${o}/><rect x="90" y="107" width="180" height="71" rx="3" fill="${SKY}"/><path d="M90 178v-16c34-26 60-22 92-8s56 2 88-18v42z" fill="${p.m}"/>
    <path d="M62 188h236l12 14H50z" fill="${GREY}" ${o}/>
    <g transform="translate(340 126) rotate(18)"><path d="M0 62C-30 30-28-28 6-60 30-24 28 28 0 62z" fill="${CREAM}" ${o}/><path d="M4-44L-2 84M2-10l14-12M1 10l16-12M0 30l13-10M2-6l-14-10M1 16l-16-11" fill="none" ${thin}/></g>`,

  // A five-step hunger scale with the fourth and fifth steps lit, beside a food sack: famine is a measured level.
  'famine-scale': (p) => `${shadow(200, 150)}
    ${[['#e9dfc4', 30], ['#e8c878', 54], ['#dd9a4a', 80], ['#b9603a', 108], ['#6e2f2a', 138]].map(([c, h], i) => `<rect x="${44 + i * 40}" y="${210 - (h as number)}" width="40" height="${h}" fill="${c}" ${o}/><text x="${64 + i * 40}" y="${200}" text-anchor="middle" font-family="Georgia,serif" font-size="18" font-weight="700" fill="${i > 2 ? W : INK}">${i + 1}</text>`).join('')}
    <g transform="translate(314 156)"><path d="M-40-44c-14 28-16 74-6 98h92c10-24 8-70-6-98z" fill="${CREAM}" ${o}/><path d="M-44-56c16 10 72 10 88 0l-4 14h-80z" fill="${GREY}" ${o}/>
      <path d="M0 40V-20M0-8c-12-2-16-10-16-18 12 0 16 8 16 18zM0-8c12-2 16-10 16-18-12 0-16 8-16 18zM0 12c-12-2-16-10-16-18 12 0 16 8 16 18zM0 12c12-2 16-10 16-18-12 0-16 8-16 18z" fill="${SUN}" ${thin}/></g>
    <path d="M44 210h200" ${o}/>`,

  // A seesaw with a percent sign up on one side and a bond certificate down on the other: rates up, prices down.
  'bond-seesaw': (p) => `${shadow(200, 150)}
    <path d="M200 142l-34 68h68z" fill="${p.d}" ${o}/>
    <path d="M70 106l260 72" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M70 106l260 72" stroke="${SUN}" stroke-width="8" stroke-linecap="round"/>
    <g transform="translate(96 62) rotate(15)"><circle r="38" fill="${p.m}" ${o}/><path d="M13-15l-26 30" stroke="${W}" stroke-width="6" stroke-linecap="round"/><circle cx="-12" cy="-11" r="7" fill="none" stroke="${W}" stroke-width="5"/><circle cx="12" cy="11" r="7" fill="none" stroke="${W}" stroke-width="5"/></g>
    <g transform="translate(300 126) rotate(15)"><rect x="-52" y="-36" width="104" height="70" rx="4" fill="${CREAM}" ${o}/><rect x="-43" y="-27" width="86" height="52" rx="2" fill="none" stroke="${p.m}" stroke-width="3"/><path d="M-30-14h44M-30-2h32M-30 10h24" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".6"/><circle cx="27" cy="9" r="10" fill="#c8402e" ${thin}/></g>`,

  // The Pacific seen from the side with a hot tongue of water reaching east, and a tall thermometer standing in it.
  'el-nino-thermometer': (p) => `<path d="M0 0h400v240H0z" fill="#e9dfc4"/>
    <circle cx="92" cy="70" r="34" fill="${SUN}" ${o}/>
    <path d="M0 132c34-12 62-12 96 0s62 12 96 0 62-12 96 0 62 12 112 0v108H0z" fill="#4f7fa3" ${o}/>
    <path d="M400 132c-50 12-78 12-112 0s-62-12-96 0c-20 7-38 10-58 8 26 22 60 34 104 38 60 6 112 2 162-6z" fill="#d9713f" ${o}/>
    <path d="M400 140c-60 14-90 8-116 2-30-8-54-6-78 2 40 18 116 24 194 12z" fill="#eda35c"/>
    <path d="M22 196c22-8 40-8 62 0M120 212c22-8 40-8 62 0M250 208c22-8 40-8 62 0" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".6"/>
    <path d="M250 34a18 18 0 0 1 36 0v104a32 32 0 1 1-36 0z" fill="${CREAM}" ${o}/><circle cx="268" cy="164" r="20" fill="#c8402e"/><path d="M268 164V48" stroke="#c8402e" stroke-width="13" stroke-linecap="round"/>
    <path d="M296 46h18M296 68h12M296 90h18M296 112h12" ${thin}/>`,

  // The Pacific as a tilted tray: strong wind pushes warm water up to the left (west), cold water shows on the right.
  'pacific-tilt': (p) => `<path d="M0 0h400v240H0z" fill="#dfe8ee"/>
    <path d="M40 92c60 4 200 40 320 62v52H40z" fill="#3f6f95" ${o}/><path d="M40 92c60 4 200 40 320 62-110 6-230 22-320 34z" fill="#e08a4c" ${o}/>
    <path d="M0 78h34c10 0 14 10 14 22v110H0z" fill="${LEAF}" ${o}/><path d="M400 128h-30c-10 0-16 12-16 26v56h46z" fill="${SUN}" ${o}/>
    <path d="M0 206h400v34H0z" fill="${INK}" opacity=".82"/>
    <path d="M52 58c-14 0-18-20-2-24 2-18 30-20 36-6 16-6 28 10 18 22-4 8-12 8-18 8z" fill="${W}" ${o}/><path d="M58 68l-4 12M76 68l-4 12M94 68l-4 12" stroke="#3f6f95" stroke-width="5" stroke-linecap="round"/>
    <path d="M330 72H190M208 56l-18 16 18 16M330 104H250M266 90l-16 14 16 14" fill="none" ${o}/>
    <path d="M326 200v-28M314 182l12-12 12 12" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,

  // A launch tower with two arms closing round a rocket that is coming down on its engines.
  'tower-catch': (p) => `<path d="M0 0h400v240H0z" fill="#2c3e55"/><path d="M0 210h400v30H0z" fill="#8a7a62" ${o}/>
    <circle cx="66" cy="52" r="20" fill="${CREAM}"/><circle cx="75" cy="46" r="18" fill="#2c3e55"/>
    <path d="M262 24h66v186h-66z" fill="#b9603a" ${o}/><path d="M262 24l66 46-66 46 66 46-66 46M328 24l-66 46 66 46-66 46 66 46" fill="none" ${thin}/>
    <path d="M168 30c16 12 24 30 24 50v84h-48V80c0-20 8-38 24-50z" fill="${GREY}" ${o}/><path d="M168 30c16 12 24 30 24 50v84h-24z" fill="${INK}" opacity=".7"/>
    <path d="M144 134l-18 30h18zM192 134l18 30h-18z" fill="${GREY}" ${o}/><path d="M146 74l-14 10v18l14-4zM190 74l14 10v18l-14-4z" fill="${GREY}" ${thin}/>
    <path d="M152 168c-4 18 4 26 16 40 12-14 20-22 16-40z" fill="${SUN}" ${o}/><path d="M162 170c-2 10 2 14 6 20 4-6 8-10 6-20z" fill="#d9572f"/>
    <path d="M280 104H112v14h168zM280 124H112v12h168z" fill="${SUN}" ${o}/>`,

  // A small worm with scissors cutting a DNA ladder; most rungs already lie in a heap.
  'worm-snips-dna': (p) => `${shadow(200, 160)}
    <path d="M42 176c26-54 62-54 84-14s48 36 66-4" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="M42 176c26-54 62-54 84-14s48 36 66-4" fill="none" stroke="#e3a08a" stroke-width="26" stroke-linecap="round"/>
    <path d="M74 134l10 14M112 142l-12 12M140 172l6-14" ${thin}/><circle cx="188" cy="152" r="4" fill="${INK}"/><circle cx="200" cy="158" r="4" fill="${INK}"/>
    <path d="M62 70c30-36 60-36 90 0s60 36 90 0M62 70c30 36 60 36 90 0s60-36 90 0" fill="none" stroke="${p.m}" stroke-width="8" stroke-linecap="round"/><path d="M78 56v28M94 47v46M110 45v50M128 50v40M176 50v40M194 45v50M210 47v46M226 56v28" stroke="${SUN}" stroke-width="6" stroke-linecap="round"/>
    <g transform="translate(262 70)"><path d="M-14-4L62-34M-14 6L62 34" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M-14-4L62-34M-14 6L62 34" stroke="${GREY}" stroke-width="6" stroke-linecap="round"/><circle cx="82" cy="-40" r="17" fill="none" stroke="#c8402e" stroke-width="9"/><circle cx="82" cy="40" r="17" fill="none" stroke="#c8402e" stroke-width="9"/></g>
    ${[[258, 196, 10], [290, 200, -24], [318, 190, 30], [344, 202, -8], [286, 178, 40], [316, 170, -36]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-16-7h32M-16 7h32" stroke="${p.m}" stroke-width="6" stroke-linecap="round"/><path d="M-8-7v14M8-7v14" stroke="${SUN}" stroke-width="5"/></g>`).join('')}`,

  // A straight-tusked elephant by a lake, with a DNA strand curling out near its ear.
  'elephant-ear-bone': (p) => `<path d="M0 0h400v240H0z" fill="#efe3cb"/><path d="M0 178h400v62H0z" fill="#8fb0c2" ${o}/><path d="M0 178c60-16 150-16 220 0v20H0z" fill="#b59a6a" ${o}/>
    <path d="M60 196V120c0-40 34-62 82-62 24 0 38 4 52 12 10-18 50-22 66 4 10 16 8 34 10 56 2 22 10 40 4 56h-20c0-18-8-30-14-44-10 4-24 4-34-2-2 14-6 26-10 34v22h-32v-34h-62v34z" fill="#8d8279" ${o}/>
    <path d="M186 82c22-8 44 6 42 28-2 18-18 28-32 20-16-8-22-36-10-48z" fill="#a89c91" ${o}/><circle cx="240" cy="96" r="5" fill="${INK}"/>
    <path d="M246 126l88 26-90-10z" fill="${CREAM}" ${o}/><path d="M62 124c-14 12-14 28-10 44" fill="none" ${o}/>
    <path d="M210 104L300 44" stroke="${INK}" stroke-width="3" stroke-dasharray="7 7"/>
    <g transform="translate(330 50)"><circle r="42" fill="${W}" ${o}/><path d="M-12-30c24 14 24 18 0 30s-24 16 0 30M12-30c-24 14-24 18 0 30s24 16 0 30" fill="none" stroke="${p.m}" stroke-width="6" stroke-linecap="round"/><path d="M-7-20H7M-7 20H7M-10-10h20M-10 10h20" stroke="#c8402e" stroke-width="4" stroke-linecap="round"/></g>`,

  // A violet phone showing building blocks, beside an old handset that is crossed out: apps yes, calls no.
  'phone-no-calls': (p) => `${shadow(200, 150)}
    <rect x="76" y="22" width="112" height="192" rx="18" fill="#6a4c93" ${o}/><rect x="87" y="38" width="90" height="156" rx="8" fill="${CREAM}"/>
    <rect x="98" y="150" width="30" height="30" rx="5" fill="${SUN}" ${thin}/><rect x="134" y="150" width="30" height="30" rx="5" fill="#6a4c93" ${thin}/><rect x="116" y="116" width="30" height="30" rx="5" fill="#d9713f" ${thin}/><path d="M118 62l-14 14 14 14M146 62l14 14-14 14M138 58l-12 36" fill="none" ${thin}/>
    <circle cx="290" cy="118" r="66" fill="${W}" ${o}/><path d="M250 98c22-26 58-26 80 0l-10 20-20-6v-12c-6-2-14-2-20 0v12l-20 6z" fill="${INK}"/><path d="M266 126h48l12 32h-72z" fill="${GREY}" ${thin}/><circle cx="290" cy="142" r="9" fill="${W}" ${thin}/>
    <path d="M244 164l92-92" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M244 164l92-92" stroke="#c8402e" stroke-width="10" stroke-linecap="round"/>`,
  // A road barrier across the way, a packed suitcase waiting in front and sandbags at the post: a leader's disputed return over a land border.
  'border-return': (p) => `<path d="M0 176h400v64H0z" fill="${GREY}" ${o}/><path d="M150 240l26-64h48l26 64z" fill="${CREAM}" ${thin}/>
    <rect x="292" y="66" width="82" height="112" rx="4" fill="${p.m}" ${o}/><path d="M280 70l53-34 53 34z" fill="${p.d}" ${o}/><rect x="308" y="90" width="36" height="34" rx="3" fill="${CREAM}" ${thin}/>
    <rect x="266" y="106" width="18" height="74" rx="4" fill="${p.d}" ${o}/>
    <path d="M22 112h254v20H22z" fill="${W}" ${o}/>${[40, 100, 160, 220].map((x) => `<path d="M${x} 112h30l-12 20h-30z" fill="#c8402e" ${thin}/>`).join('')}
    ${[[312, 194], [350, 194], [331, 176]].map(([x, y]) => `<rect x="${x - 21}" y="${y - 9}" width="42" height="20" rx="9" fill="#c9a77a" ${thin}/>`).join('')}
    <path d="M86 150v-14c0-5 4-8 8-8h20c4 0 8 3 8 8v14" fill="none" ${o}/><rect x="60" y="148" width="88" height="62" rx="9" fill="#8a4b3a" ${o}/><path d="M78 148v62M130 148v62" ${thin}/><rect x="95" y="168" width="18" height="14" rx="3" fill="${SUN}" ${thin}/>`,

  // A slim phone whose whole inside is one tall battery, beside a ruler showing how thin it is: the 12,000 mAh phone.
  'giant-battery-phone': (p) => `${shadow(190, 130)}
    <rect x="92" y="22" width="116" height="192" rx="18" fill="${p.d}" ${o}/><rect x="103" y="38" width="94" height="160" rx="8" fill="${CREAM}"/>
    <rect x="134" y="46" width="32" height="12" rx="4" fill="${INK}"/><rect x="114" y="56" width="72" height="134" rx="9" fill="${W}" ${o}/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="121" y="${162 - i * 25}" width="58" height="21" rx="4" fill="${SUN}" ${thin}/>`).join('')}
    <path d="M156 84l-22 36h15l-6 30 24-38h-15z" fill="${INK}"/>
    <rect x="258" y="22" width="20" height="192" rx="9" fill="${p.m}" ${o}/><path d="M258 70h20" ${thin}/>
    <path d="M250 14v-6M286 14v-6M250 11h36" ${thin}/><rect x="300" y="26" width="40" height="184" rx="4" fill="#e7c98f" ${o}/>${[48, 72, 96, 120, 144, 168, 192].map((y, i) => `<path d="M300 ${y}h${i % 2 ? 12 : 22}" ${thin}/>`).join('')}`,

  // The same photo kept on a phone, on a drive and in a cloud: three copies of what matters.
  'three-copies': (p) => {
    const pic = (x: number, y: number) => `<g transform="translate(${x} ${y})"><rect width="52" height="42" rx="4" fill="${W}" ${thin}/><path d="M5 37l14-20 10 13 6-7 12 14z" fill="#d9713f"/><circle cx="39" cy="12" r="5" fill="${SUN}"/></g>`;
    return `${shadow(200, 160)}
    <rect x="34" y="66" width="84" height="146" rx="14" fill="${p.d}" ${o}/><rect x="43" y="80" width="66" height="112" rx="6" fill="${CREAM}"/>${pic(50, 112)}
    <rect x="148" y="122" width="104" height="90" rx="12" fill="${p.m}" ${o}/>${pic(174, 136)}<path d="M160 198h44" ${thin}/><path d="M252 166h18v22" fill="none" ${o}/>
    <path d="M284 158c-34-3-32-50 4-52 6-44 66-46 76-8 34-4 38 56 4 60z" fill="${W}" ${o}/>${pic(298, 106)}`;
  },

  // Two container stacks, one red and one blue, held apart by a big pause sign on a quay.
  'truce-containers': (p) => `<path d="M0 0h400v240H0z" fill="#e7dcc6"/><path d="M0 188h400v52H0z" fill="#4f7fa3" ${o}/><path d="M0 178h400v18H0z" fill="#8a7a62" ${o}/>
    ${[[18, 136, '#c8402e'], [18, 94, '#d9713f'], [42, 52, '#c8402e'], [286, 136, '#2f5b86'], [286, 94, '#5d8bb0'], [262, 52, '#2f5b86']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="96" height="42" fill="${c}" ${o}/><path d="M${+x + 18} ${+y + 9}v24M${+x + 38} ${+y + 9}v24M${+x + 58} ${+y + 9}v24M${+x + 78} ${+y + 9}v24" stroke="${INK}" stroke-width="3" opacity=".45" stroke-linecap="round"/>`).join('')}
    <path d="M194 150h12v36h-12z" fill="${GREY}" ${o}/><circle cx="200" cy="110" r="46" fill="${CREAM}" ${o}/><path d="M178 86h14v48h-14zM208 86h14v48h-14z" fill="${INK}"/>`,

  // A chatbot's ticked answer sliding down a slope as an insistent speech bubble pushes it.
  'chatbot-gives-way': (p) => `${shadow(210, 160)}
    <path d="M30 92L372 206H30z" fill="${GREY}" ${o}/>
    <path d="M30 26h108a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12H76L56 98V82H42a12 12 0 0 1-12-12z" fill="#d9713f" ${o}/><path d="M50 46h80M50 62h52" stroke="${W}" stroke-width="6" stroke-linecap="round"/>
    <path d="M160 66h38M184 52l16 14-16 14" fill="none" ${o}/>
    <g transform="translate(262 112) rotate(18)"><path d="M-52-46H52a12 12 0 0 1 12 12v56a12 12 0 0 1-12 12H-52a12 12 0 0 1-12-12v-56a12 12 0 0 1 12-12z" fill="${W}" ${o}/><path d="M0-46v-18" ${o}/><rect x="-9" y="-78" width="18" height="16" rx="4" fill="${SUN}" ${thin}/>
    <path d="M-34-8l12 14 20-26" fill="none" stroke="${p.m}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M14-14h34M14 2h24M-34 18h72" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity=".45"/></g>`,

  // A cracked clay tablet with wedge writing; one missing piece is moving back into its gap.
  'lost-tablet': (p) => `<path d="M0 0h400v240H0z" fill="#33465c"/>${shadow(180, 130)}
    <path d="M70 42c0-12 8-18 20-18h136l-12 40 26 22-18 34 22 20-6 74H90c-12 0-20-8-20-20z" fill="#c99b67" ${o}/>
    <path d="M276 50l54 6c8 2 12 8 12 16l-8 104c-2 10-8 16-18 16l-54-4 8-46-22-20 18-34-24-20z" fill="#dcb27c" ${o}/>
    ${[52, 82, 112, 142, 172].map((y, r) => [92, 122, 152, 182].map((x, i) => (i + r) % 3 ? `<path d="M${x} ${y}l16 5-16 5zM${x + 16} ${y + 5}h7" fill="${INK}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` : `<path d="M${x + 4} ${y - 3}h12l-6 10zM${x + 10} ${y + 6}v9" fill="${INK}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')).join('')}
    ${[82, 112, 142].map((y) => [284, 306].map((x) => `<path d="M${x} ${y}l15 5-15 5zM${x + 15} ${y + 5}h5" fill="${INK}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')).join('')}`,

  // A box waiting at a striped border barrier beside a customs booth, with a coin going into the booth.
  'tariff-gate': (p) => `<path d="M0 0h400v240H0z" fill="#e4e0ea"/><path d="M0 194h400v46H0z" fill="#8b8494" ${o}/>
    <path d="M262 74h92v122h-92z" fill="${CREAM}" ${o}/><path d="M250 50h116l12 26H238z" fill="#6a4c93" ${o}/><rect x="278" y="94" width="60" height="42" fill="#33465c" ${o}/><path d="M290 156h36" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <g transform="translate(0 44)"><path d="M58 66h88v84H58z" fill="#d6a467" ${o}/><path d="M92 66h20v84H92z" fill="${SUN}" ${thin}/><path d="M58 66l14-20h88l-14 20z" fill="#e6bf8a" ${o}/><path d="M146 66l14-20v80l-14 24z" fill="#b98548" ${o}/></g>
    <path d="M42 152h206v18H42z" fill="${W}" ${o}/><path d="M66 152h28l-12 18H54zM122 152h28l-12 18h-28zM178 152h28l-12 18h-28z" fill="#c8402e"/><path d="M42 152h206v18H42z" fill="none" ${o}/><path d="M236 140h20v56h-20z" fill="${INK}"/>
    <circle cx="206" cy="92" r="26" fill="${SUN}" ${o}/><path d="M198 100l18-18M199 83h1M213 101h1" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,

  // An alarm clock with a small trapdoor open in its base: a hidden way into a scheduling tool.
  'clock-trapdoor': (p) => `<path d="M0 0h400v240H0z" fill="#d9d3e6"/><path d="M0 200h400v40H0z" fill="#5a4a78" ${o}/>
    <path d="M126 192l-20 20M274 192l20 20" ${o}/><path d="M112 62c-16-22 10-46 34-30zM288 62c16-22-10-46-34-30z" fill="${SUN}" ${o}/><path d="M200 36V22" ${o}/><path d="M186 20h28" ${o}/>
    <circle cx="200" cy="120" r="88" fill="${p.m}" ${o}/><circle cx="200" cy="120" r="70" fill="${CREAM}" ${o}/>
    <path d="M200 60v10M260 120h-10M140 120h10" ${o}/><path d="M200 116V82M200 116l26-14" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="200" cy="116" r="6" fill="${INK}"/>
    <path d="M178 140h44v44h-44z" fill="${INK}" ${o}/><path d="M222 140l34 12v46l-34-14z" fill="#d9713f" ${o}/><circle cx="246" cy="172" r="3.5" fill="${INK}"/>
    <path d="M190 184v-24M210 184v-24M190 168h20M190 178h20" stroke="${SUN}" stroke-width="4" stroke-linecap="round"/>`,

  // A shop shelf of ordinary glasses with one gap: the camera pair has been lifted off and tagged.
  'glasses-off-shelf': (p) => {
    const g = (x: number, y: number, k: number, lens: string) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-44-14h36v14a18 16 0 0 1-36 0zM8-14h36v14a18 16 0 0 1-36 0z" fill="${lens}" ${o}/><path d="M-8-8c5-5 11-5 16 0M-44-10l-10-6M44-10l10-6" fill="none" ${o}/></g>`;
    return `<path d="M0 0h400v240H0z" fill="#efe3d2"/><path d="M20 98h360v14H20zM20 206h360v14H20z" fill="#9a6a43" ${o}/>
    ${g(84, 76, 0.85, '#a9c2d6')}${g(316, 76, 0.85, '#d9713f')}
    <path d="M150 92h100" stroke="${INK}" stroke-width="4" stroke-dasharray="8 9" stroke-linecap="round" opacity=".5"/>
    <g transform="translate(200 166) rotate(-7)"><path d="M-68-30h58v24a29 27 0 0 1-58 0zM10-30h58v24a29 27 0 0 1-58 0z" fill="#33465c" ${o}/><path d="M-10-20c6-7 14-7 20 0M-68-24l-14-8M68-24l14-8" fill="none" ${o}/><circle cx="-60" cy="-22" r="8" fill="${W}" ${thin}/><circle cx="-60" cy="-22" r="3" fill="${INK}"/><circle cx="60" cy="-22" r="6" fill="${W}" ${thin}/>
    <path d="M70-6l16 20" ${thin}/><path d="M78 12l24 4 2 32-30-4z" fill="#c8402e" ${thin}/><path d="M84 24l12 12M97 25l-14 10" stroke="${W}" stroke-width="4" stroke-linecap="round"/></g>`;
  },

  // A crushed plastic bottle, chopped links in the middle, and a wrapped oat bar at the end.
  'bottle-to-bar': (p) => `${shadow(200, 165)}
    <path d="M62 44h36v18l16 22v32l-8 12 8 14v56a10 10 0 0 1-10 10H56a10 10 0 0 1-10-10v-56l8-14-8-12V84l16-22z" fill="#a9c2d6" ${o}/><rect x="58" y="26" width="44" height="20" rx="4" fill="#c8402e" ${o}/><path d="M46 100h68M48 150h64M60 84l-4 10" fill="none" ${thin}/>
    ${[[150, 80, -20], [178, 116, 25], [148, 154, -8]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-18 0h36" ${o}/><circle cx="-18" r="8" fill="#a9c2d6" ${thin}/><circle r="8" fill="${W}" ${thin}/><circle cx="18" r="8" fill="#a9c2d6" ${thin}/></g>`).join('')}
    <path d="M206 116h34M228 102l14 14-14 14" fill="none" ${o}/>
    <g transform="translate(314 124) rotate(-14)"><path d="M-54-36H54v72H-54z" fill="#c99b67" ${o}/>${[[-36, -18], [-14, -22], [10, -14], [-28, 4], [-4, 8], [-38, 22], [-14, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="#f0d9ae" ${thin}/>`).join('')}
    <path d="M16-42l10 12-10 12 10 12-10 12 10 12-10 12 10 12H64V-42z" fill="${p.m}" ${o}/><path d="M36-14v28M46-14v28" stroke="${W}" stroke-width="5" stroke-linecap="round"/></g>`,

  // A long pointed buckled shoe seen from the side, with the big-toe bones showing through.
  'pointed-shoe-bone': (p) => `<path d="M0 0h400v240H0z" fill="#e9dcc8"/>${shadow(200, 160)}
    <path d="M66 74c30-10 62-10 88 0 6 34 34 52 74 62 50 12 96 24 142 58 4 5 0 12-8 12H150l-14-20-20 0-2 22H72c-10-44-14-92-6-134z" fill="#8a3f34" ${o}/>
    <path d="M66 74c30-10 62-10 88 0l6 20c-32-8-66-8-96 0z" fill="#c9785f" ${o}/>
    <path d="M150 206h212c8 0 12-7 8-12-6-4-12-8-18-12H146z" fill="#4a2a22" ${o}/>
    <rect x="158" y="106" width="44" height="34" rx="6" transform="rotate(24 180 123)" fill="${SUN}" ${o}/><rect x="168" y="114" width="24" height="18" rx="3" transform="rotate(24 180 123)" fill="#8a3f34" ${thin}/>
    <g fill="${W}" ${thin}><path d="M196 162c-8-8 2-18 10-12l34 10c8-6 18 2 14 11-2 7-10 9-15 5l-34-8c-3 2-7 0-9-6z"/><path d="M262 170c0-8 10-10 14-4l18 7c8-2 12 6 7 11-4 4-9 3-12 0l-19-6c-4 2-8-2-8-8z"/></g>
    <path d="M250 142l6-16M266 146l14-12M238 142l-4-16" stroke="#c8402e" stroke-width="5" stroke-linecap="round"/>`,

  // A desert road between two hut-topped hills, closed by a chain and a stop sign.
  'closed-crossing': (p) => `<path d="M0 0h400v240H0z" fill="#f1d9a8"/><circle cx="200" cy="66" r="30" fill="#e08a3c" ${o}/>
    <path d="M-10 170c40-70 110-90 176-20v90H-10z" fill="#c98b52" ${o}/><path d="M410 170c-40-70-110-90-176-20v90h176z" fill="#7d6a8f" ${o}/>
    <path d="M150 240l34-96h32l34 96z" fill="${CREAM}" ${o}/>
    ${[[62, 112, '#8a4b3a'], [338, 112, '#4d3f63']].map(([x, y, c]) => `<path d="M${+x - 24} ${y}h48v30h-48z" fill="${CREAM}" ${thin}/><path d="M${+x - 34} ${+y + 2}l34-34 34 34z" fill="${c}" ${o}/><path d="M${+x - 6} ${+y + 30}v-18h12v18" fill="${INK}"/>`).join('')}
    <path d="M116 158h16v62h-16zM268 158h16v62h-16z" fill="${INK}"/><path d="M130 170c40 34 100 34 140 0" fill="none" stroke="${INK}" stroke-width="7" stroke-dasharray="12 7" stroke-linecap="round"/>
    <path d="M186 158h28l20 20v28l-20 20h-28l-20-20v-28z" fill="#c8402e" ${o}/><path d="M180 192h40" stroke="${W}" stroke-width="10" stroke-linecap="round"/>`,

  // Two open hands and three beanbags on a sideways figure-of-eight path.
  'juggling-cascade': (p) => `<path d="M0 0h400v240H0z" fill="#f3d9c9"/>
    <path d="M98 150C98 110 140 124 200 100S290 40 262 40 M304 150C304 110 260 124 200 100S110 40 138 40" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round" opacity=".55"/>
    ${[[138, 50, '#c8402e'], [248, 72, '#2f5b86'], [98, 152, '#e3b04b']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="25" fill="${c}" ${o}/><path d="M${+x - 24} ${y}c14-10 34-10 48 0M${x} ${+y - 25}c-9 16-9 34 0 50" fill="none" ${thin}/>`).join('')}
    ${[[98, 1], [304, -1]].map(([x, k]) => `<g transform="translate(${x} 184) scale(${k} 1)"><path d="M-46 0c0-8 10-10 16-4 8 8 44 8 54-2 6-7 18-2 14 8-6 18-22 26-40 26h-10l-4 34h-40l4-36c2-8 6-16 6-26z" fill="#b9784f" ${o}/></g>`).join('')}`,

  // Two shores with a small table and a white flag of talk between them.
  'table-between-shores': (p) => `<path d="M0 0h400v240H0z" fill="#f6dcc0"/><circle cx="200" cy="62" r="30" fill="${SUN}" ${o}/><path d="M0 130h400v110H0z" fill="#5f8fb0"/><path d="M0 130h400" ${o}/>
    <path d="M-10 118c40-16 96-10 112 22 8 40-30 70-112 66z" fill="#c9785f" ${o}/><path d="M410 118c-40-16-96-10-112 22-8 40 30 70 112 66z" fill="#33465c" ${o}/>
    <path d="M130 176h140l-18 34h-104z" fill="${CREAM}" ${o}/><path d="M156 146h88v12h-88zM168 158v18M232 158v18" fill="#9a6a43" ${o}/>
    <path d="M136 176v-40h-6M264 176v-40h6" fill="none" ${o}/><path d="M184 118h44v20h-26l-10 10v-10h-8z" fill="${W}" ${thin}/>
    <path d="M40 222c16-6 28-6 44 0M300 224c16-6 28-6 44 0" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,

  // An office computer whose ledger feeds a pipe straight into a bank, with coins leaking from a crack.
  'ledger-leak': (p) => `${shadow(200, 165)}
    <rect x="34" y="66" width="126" height="92" rx="10" fill="#33465c" ${o}/><rect x="46" y="78" width="102" height="68" rx="4" fill="${CREAM}"/><path d="M56 92h50M56 108h50M56 124h50" stroke="${GREY}" stroke-width="6" stroke-linecap="round"/><path d="M118 92h20M118 108h20" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M118 124h20" stroke="#c8402e" stroke-width="7" stroke-linecap="round"/>
    <path d="M88 158h18v26H88zM66 184h62v14H66z" fill="#33465c" ${o}/>
    <path d="M160 100h106v26H160z" fill="#a9c2d6" ${o}/><path d="M204 98l10 12-10 8 8 10" fill="none" stroke="#c8402e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${[[206, 152], [226, 176], [196, 192]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${SUN}" ${o}/><path d="M${x} ${y - 5}v10" ${thin}/>`).join('')}
    <path d="M258 76l54-34 54 34z" fill="#c9785f" ${o}/><path d="M264 76h96v14h-96zM258 186h108v16H258z" fill="${CREAM}" ${o}/>${[272, 304, 336].map((x) => `<path d="M${x} 90h16v96h-16z" fill="${W}" ${o}/>`).join('')}`,

  // A handheld console from behind, open, with its battery sliding out beside a screwdriver.
  'handheld-battery-swap': (p) => `${shadow(200, 160)}
    <rect x="46" y="58" width="236" height="122" rx="18" fill="#2f3440" ${o}/><rect x="28" y="58" width="40" height="122" rx="18" fill="#c8402e" ${o}/><rect x="260" y="58" width="40" height="122" rx="18" fill="#2f5b86" ${o}/>
    <rect x="84" y="78" width="160" height="82" rx="6" fill="#efe3d2" ${o}/><path d="M96 92h30v22H96zM96 126h30M96 140h30" fill="${GREY}" ${thin}/>
    <g transform="translate(150 24)"><rect width="78" height="92" rx="6" fill="${SUN}" ${o}/><path d="M42 22l-16 26h14l-6 22 20-30H40z" fill="${INK}"/><path d="M26 92v10M52 92v10" ${o}/></g>
    <path d="M206 150v-16M198 142l8-8 8 8" fill="none" ${thin}/>
    <g transform="translate(340 128) rotate(24)"><path d="M-11-66h22v58h-22z" fill="${p.m}" ${o}/><path d="M-4-8h8v66l-4 8-4-8z" fill="${GREY}" ${o}/></g>`,

  // A rod bacterium holding a pencil over a strip of coloured DNA blocks.
  'bacteria-diary': (p) => `<path d="M0 0h400v240H0z" fill="#f4d3c4"/><path d="M0 40c60-30 90 20 150 0s100-26 150 0 70 8 100-6V0H0z" fill="#dd9a86"/>
    <path d="M52 176h296v36H52z" fill="${CREAM}" ${o}/>${['#c8402e', '#e3b04b', '#2f5b86', '#c8402e', '#7a5c8f', '#e3b04b'].map((c, i) => `<path d="M${64 + i * 40} 184h28v20H${64 + i * 40}z" fill="${c}" ${thin}/>`).join('')}
    <g transform="translate(186 104) rotate(-12)"><rect x="-84" y="-36" width="168" height="72" rx="36" fill="#7a5c8f" ${o}/><path d="M-50-14c18-12 36 12 54 0s30-6 44 2M-46 14c20 8 40-8 60 0" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    <path d="M-84-8c-20-10-26 14-46 2M-82 12c-18 2-22 20-40 14" fill="none" ${o}/></g>
    <g transform="translate(318 122) rotate(18)"><path d="M-9-62H9v82L0 40l-9-20z" fill="${SUN}" ${o}/><path d="M-9 20H9" ${thin}/><path d="M-9-62H9v12H-9z" fill="#c8402e" ${thin}/></g><path d="M264 92l44 10" ${o}/>`,

  // A platform seen from the side: people spaced out around one bench, a train arriving.
  'platform-waiting': (p) => `<path d="M0 0h400v240H0z" fill="#dfe6ea"/><path d="M0 182h400v58H0z" fill="#b8a48c" ${o}/><path d="M0 194h400" stroke="${SUN}" stroke-width="7"/>
    <path d="M286 78h130v98H300c-16 0-24-10-24-26l4-56c0-10 0-16 6-16z" fill="#33465c" ${o}/><path d="M298 94h40v38h-44zM354 94h60v38h-60z" fill="#f2dca4" ${o}/>
    <path d="M118 158h88v10h-88zM118 140h88v8h-88zM128 168v18M196 168v18" fill="#9a6a43" ${o}/>
    ${[[30, 112, '#c8402e'], [92, 108, '#7a5c8f'], [234, 110, '#2f5b86']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="12" fill="#b9784f" ${o}/><path d="M${+x - 14} ${+y + 52}v-24c0-20 28-20 28 0v24zM${+x - 7} ${+y + 52}v24M${+x + 7} ${+y + 52}v24" fill="${c}" ${o}/>`).join('')}
    <circle cx="150" cy="108" r="12" fill="#e2b48c" ${o}/><path d="M148 164h26v22M142 164h18v22" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M136 162v-24c0-20 28-20 28 0v24z" fill="${SUN}" ${o}/>
    <path d="M140 30h110v32H140z" fill="${INK}"/><path d="M152 46h40M208 46h28" stroke="${SUN}" stroke-width="6" stroke-linecap="round"/><path d="M160 0v30M230 0v30" ${o}/>`,

  // One person in a crowd with bent arms in front of the chest, making a clear space.
  'crowd-boxer': (p) => `<path d="M0 0h400v240H0z" fill="#f2dfb9"/>
    ${[[40, 92, '#33465c'], [102, 78, '#7a5c8f'], [298, 78, '#2f5b86'], [360, 92, '#9a6a43']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="22" fill="#b9784f" ${o}/><path d="M${+x - 36} 250V${+y + 64}c0-44 72-44 72 0v120z" fill="${c}" ${o}/>`).join('')}
    <circle cx="200" cy="74" r="28" fill="#e2b48c" ${o}/><path d="M172 70c0-40 56-40 56 0-16-14-40-14-56 0z" fill="${INK}"/><path d="M150 250v-90c0-60 100-60 100 0v90z" fill="#c8402e" ${o}/>
    <path d="M158 156l-8 40 40-26M242 156l8 40-40-26" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><path d="M158 156l-8 40 40-26M242 156l8 40-40-26" fill="none" stroke="#dd6a52" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="190" cy="166" r="13" fill="#e2b48c" ${o}/><circle cx="212" cy="166" r="13" fill="#e2b48c" ${o}/>`,

  // Havana-style harbour: a row of warehouses, one roof broken open, a crane and calm water.
  'harbour-warehouse': (p) => `<path d="M0 0h400v240H0z" fill="#e9d3bd"/><path d="M0 178h400v62H0z" fill="#33566e"/><path d="M0 178h400" ${o}/>
    <path d="M232 126c-16-8-14-30 2-32-10-18 8-34 24-26 4-20 34-22 40-4 20-2 28 22 12 32 4 18-22 24-32 12-6 10-18 12-24 8l-6 14z" fill="#8a8178" ${o}/><path d="M244 98c6-8 16-6 20 0M272 82c6-6 14-4 18 2" fill="none" ${thin}/>
    ${[[24, '#c9785f'], [112, '#e3b04b'], [288, '#7a9aa8']].map(([x, c]) => `<path d="M${x} 178v-56l40-24 40 24v56z" fill="${c}" ${o}/><path d="M${+x + 24} 178v-34h32v34z" fill="${INK}"/>`).join('')}
    <path d="M200 178v-56l22-14 8 18 14-12 8 16 28-8v56z" fill="${CREAM}" ${o}/><path d="M224 178v-28h32v28z" fill="${INK}"/>
    <path d="M60 98V34h96M60 52l40-18M140 34v34" fill="none" ${o}/><path d="M132 68h16v12h-16z" fill="#c8402e" ${thin}/>
    <path d="M30 204c16-6 28-6 44 0M170 214c16-6 28-6 44 0M310 202c16-6 28-6 44 0" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,

  // A shelf of bound journals with its power plug pulled out of the wall.
  'unplugged-library': (p) => `${shadow(170, 140)}<path d="M36 44h230v160H36z" fill="#7b5236" ${o}/><path d="M50 58h202v58H50zM50 130h202v60H50z" fill="#2b2320"/>
    ${['#c8402e', '#2f5b86', '#e3b04b', '#7a5c8f', '#efe3d2', '#c9785f'].map((c, i) => `<path d="M${58 + i * 31} ${66 + (i % 2) * 6}h24v${50 - (i % 2) * 6}h-24z" fill="${c}" ${thin}/>`).join('')}
    ${['#7a9aa8', '#e3b04b', '#efe3d2', '#c8402e', '#2f5b86'].map((c, i) => `<path d="M${58 + i * 31} ${138 + (i % 2) * 7}h24v${52 - (i % 2) * 7}h-24z" fill="${c}" ${thin}/>`).join('')}<path d="M216 184l12-44 20 6-10 44z" fill="#7a5c8f" ${thin}/>
    <path d="M266 176c40 0 26 34 52 30 20-4 8-34 14-52" fill="none" ${o}/><path d="M318 128h28v26h-28z" fill="${CREAM}" ${o}/><path d="M325 128v-14M339 128v-14" ${o}/>
    <rect x="306" y="44" width="52" height="44" rx="8" fill="${W}" ${o}/><path d="M324 58v14M340 58v14" ${o}/>`,

  // A phone whose screen is a tear-off calendar with a shield on the last page.
  'phone-expiry': (p) => `${shadow(200, 120)}<rect x="126" y="22" width="112" height="190" rx="18" fill="#2f3440" ${o}/><rect x="138" y="42" width="88" height="146" rx="6" fill="#a9c2d6" ${thin}/>
    <path d="M182 66l30 12v26c0 24-14 38-30 46-16-8-30-22-30-46V78z" fill="${SUN}" ${o}/><path d="M184 68l-8 26 14 10-10 20 6 24" fill="none" ${thin}/>
    <g transform="rotate(8 280 120)"><path d="M240 78h92v88l-18 18h-74z" fill="${CREAM}" ${o}/><path d="M240 78h92v24h-92z" fill="#c8402e" ${o}/><path d="M314 184v-18h18" fill="${GREY}" ${o}/><path d="M258 70v18M314 70v18" ${o}/><path d="M254 118h16M280 118h16M306 118h14M254 138h16M280 138h16M254 158h16" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M276 150l24 18M300 150l-24 18" stroke="#c8402e" stroke-width="6" stroke-linecap="round"/></g>`,

  // Looking down on a sea anemone: tentacles all round and a bright ring at the mouth.
  'anemone-ring': (p) => `<path d="M0 0h400v240H0z" fill="#27404f"/>
    ${Array.from({ length: 14 }, (_, i) => `<path transform="rotate(${(i * 360) / 14} 200 120)" d="M190 78c-8-26 10-34 2-62 12-6 20 4 16 20-4 18 8 26 2 42z" fill="${i % 2 ? '#e8a598' : '#d98474'}" ${thin}/>`).join('')}
    <circle cx="200" cy="120" r="52" fill="#f0c3b4" ${o}/><circle cx="200" cy="120" r="32" fill="none" stroke="${SUN}" stroke-width="9"/>
    ${Array.from({ length: 7 }, (_, i) => { const a = (i * 2 * Math.PI) / 7; return `<circle cx="${(200 + 32 * Math.cos(a)).toFixed(1)}" cy="${(120 + 32 * Math.sin(a)).toFixed(1)}" r="8" fill="${SUN}" ${thin}/>`; }).join('')}
    <ellipse cx="200" cy="120" rx="13" ry="8" fill="#5b2a36" ${thin}/>`,

  // Three round clay ovens in a bench, one with flatbread on its wall, and a big storage jar.
  'clay-ovens': (p) => `<path d="M0 0h400v240H0z" fill="#ecd9bd"/><path d="M0 196h400v44H0z" fill="#b98d62" ${o}/><path d="M20 128h262v74H20z" fill="#d0905f" ${o}/>
    ${[64, 150, 236].map((x) => `<path d="M${x - 34} 134c0-34 10-46 14-52h40c4 6 14 18 14 52z" fill="#b5633f" ${o}/><ellipse cx="${x}" cy="82" rx="22" ry="8" fill="#3a221a" ${o}/><path d="M${x - 9} 78c-4-14 8-16 4-30 14 8 16 20 12 30z" fill="${SUN}" ${thin}/>`).join('')}
    <ellipse cx="150" cy="166" rx="50" ry="13" fill="#f2dca4" ${o}/><path d="M126 164h8M146 169h9M168 163h8" ${thin}/>
    <path d="M318 88h44v14c22 12 28 40 18 70-4 14-12 26-18 32h-44c-6-6-14-18-18-32-10-30-4-58 18-70z" fill="#8f4f34" ${o}/><path d="M312 80h56v12h-56z" fill="#8f4f34" ${o}/><path d="M340 134v30M330 146l10-12 10 12" fill="none" stroke="${CREAM}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,

  // Earth inside a stretched shell of sea, pointing at the Moon.
  'tide-bulge': (p) => `<path d="M0 0h400v240H0z" fill="#26304a"/><ellipse cx="156" cy="124" rx="118" ry="70" fill="#5f8fb0" ${o}/><path d="M60 110c14-8 22-8 34 0M218 146c12-8 22-8 34 0" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    <circle cx="156" cy="124" r="56" fill="#c9785f" ${o}/><path d="M112 104c18-20 34-6 44-18 16-6 30 4 36 14-14 18-28 8-38 22-12 16-36 4-42-18zM144 158c16-12 34-4 40 4-10 12-30 14-40-4z" fill="#e8c48e" ${thin}/>
    <circle cx="336" cy="92" r="32" fill="${CREAM}" ${o}/><path d="M322 84a7 7 0 1 0 1 0M346 104a5 5 0 1 0 1 0" fill="${GREY}" ${thin}/>`,
};

export const DEFAULT_MOTIF: Record<string, string> = {
  research: 'magnifier-chart',
  curious: 'bulb',
  world: 'globe-network', politics: 'ballot', economy: 'candles', technology: 'code-window', science: 'bulb',
  climate: 'earth-heat', health: 'heart-pulse', culture: 'music-wave', sport: 'trophy', gadgets: 'phone',
  'tech-and-coding': 'code-window', money: 'coin-jar', 'health-and-safety': 'heart-pulse', 'home-and-practical': 'tools',
  'science-and-nature': 'carbon-cycle', 'society-and-world': 'globe-laurel', 'life-and-work': 'calendar',
};

/** Full illustration: background scene + motif. `seed` varies the decorative shapes per article. */
export function illustrationSvg(opts: { motif?: string; category: string; seed?: string; title?: string; compact?: boolean }): string {
  const [m, d, l] = PALETTE[opts.category] ?? PALETTE.world;
  const p = { m, d, l };
  const name = opts.motif && MOTIFS[opts.motif] ? opts.motif : DEFAULT_MOTIF[opts.category] ?? 'globe-network';
  const label = opts.title ? ` role="img" aria-label="Illustration: ${opts.title.replace(/"/g, '&quot;')}"` : ' aria-hidden="true"';
  // Compact = thumbnail crop: zoom in on the motif so it still reads at small sizes.
  const box = opts.compact ? '50 22 300 180' : '0 0 400 240';
  return `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg"${label} preserveAspectRatio="xMidYMid slice"><rect width="400" height="240" fill="${l}"/>${MOTIFS[name](p)}</svg>`;
}
