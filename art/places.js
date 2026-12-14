// The home scenes, one per season and place, each painted under three lights by art/gouache.js.
// Temperate scenes (winter, spring, summer, autumn) are a lowland farm valley of the kind found across
// Britain and northern Europe. The six Bengal scenes follow the ritu. Every scene keeps the left side calm
// for the quote, and passes a sanity check: nobody out in a field or on water at night, no kites after dark,
// smoke only from a lived-in house, blossom only in spring, snow-free ground unless it is really winter.

const SKY = {
  winter: { day: [[0, '#aeadbf'], [0.45, '#d9d2d0'], [0.8, '#efdcc4'], [1, '#f3dcbc']], golden: [[0, '#5e5774'], [0.45, '#b98e93'], [0.8, '#eab089'], [1, '#f4c99a']], night: [[0, '#0f0d18'], [0.55, '#1d1827'], [1, '#33283a']] },
  spring: { day: [[0, '#cfd2cf'], [0.55, '#ece6d6'], [1, '#f3ead6']], golden: [[0, '#6c6280'], [0.45, '#d29e95'], [0.8, '#f0bd8e'], [1, '#f6d6a4']], night: [[0, '#100e1a'], [0.55, '#1f1a2a'], [1, '#382c3c']] },
  summer: { day: [[0, '#d6d3c9'], [0.5, '#efe6cf'], [1, '#f6e9c9']], golden: [[0, '#6e5f7c'], [0.45, '#dc9c84'], [0.8, '#f4b878'], [1, '#f8d49a']], night: [[0, '#110f1b'], [0.55, '#211b2b'], [1, '#3b2d3a']] },
  autumn: { day: [[0, '#cbc6c2'], [0.5, '#eadfcd'], [1, '#f2e3c8']], golden: [[0, '#62577a'], [0.45, '#c98d82'], [0.8, '#eea873'], [1, '#f5c88e']], night: [[0, '#100d18'], [0.55, '#1f1826'], [1, '#382a35']] },
};
const LOOK = {
  winter: { water: { day: ['#c9c6c0', '#a9a5a0', '#efebe2'], golden: ['#e2b09a', '#a58584', '#f8d4ae'], night: ['#231e2a', '#16131b', '#463c4a'] }, haze: { day: '#e2d3c6', golden: '#dcaa98', night: '#2a2232' }, cloud: { day: '#f5f1ea', golden: '#f0bfa2', night: '#2a2232' } },
  spring: { water: { day: ['#c9c6c0', '#a9a5a0', '#efebe2'], golden: ['#e2b09a', '#a58584', '#f8d4ae'], night: ['#231e2a', '#16131b', '#463c4a'] }, haze: { day: '#e6e2d6', golden: '#e2b39a', night: '#2c2434' }, cloud: { day: '#f7f3ea', golden: '#f3c7a6', night: '#2a2232' } },
  summer: { water: { day: ['#c9c6c0', '#a9a5a0', '#efebe2'], golden: ['#e2b09a', '#a58584', '#f8d4ae'], night: ['#231e2a', '#16131b', '#463c4a'] }, haze: { day: '#eee5cf', golden: '#e8b48c', night: '#2e2533' }, cloud: { day: '#fbf6ea', golden: '#f6c79b', night: '#2b2331' } },
  autumn: { water: { day: ['#c9c6c0', '#a9a5a0', '#efebe2'], golden: ['#e2b09a', '#a58584', '#f8d4ae'], night: ['#231e2a', '#16131b', '#463c4a'] }, haze: { day: '#e6dccb', golden: '#dfa98a', night: '#2b2230' }, cloud: { day: '#f6efe3', golden: '#f2bd96', night: '#292130' } },
};

// One valley, four seasons. Far downs, a patchwork of fields with hedgerows, a cottage up the lane, a big oak.
function valley(P, ctx, season) {
  const { R, light } = P;
  P.sky(SKY[season], season === 'summer' ? 4 : 7);
  if (light === 'golden') P.glow(260, 440, 620, '#ffcf8a', 0.55);
  if (light === 'night') P.glow(200, 470, 520, '#6a4a5a', 0.35); // the last of the light low in the west

  const far = P.ridge(445, 70, 0.0021, 11);
  const fieldCol = { winter: ['#c9b48e', '#a88d6e'], spring: ['#b6ae8c', '#a09a74'], summer: ['#d8bf7c', '#c9a65e'], autumn: ['#b99872', '#a07a56'] }[season];
  P.land(far, 720, season === 'summer' ? '#b4ab9f' : '#a39eab', '#aea6a3', 0.95, { n: 300, size: 14, a: 0.12 });

  // Mid hills: fields stitched with hedgerows.
  const mid = P.ridge(520, 130, 0.0014, 23);
  P.land(mid, 720, fieldCol[0], fieldCol[1], 0.62, { n: 1600, size: 12, a: 0.16, cols: fieldCol.concat(season === 'autumn' ? ['#8c6446'] : season === 'summer' ? ['#e3cd8f'] : ['#b8ad97']) });
  const hedge = season === 'winter' ? '#4a3b37' : season === 'autumn' ? '#5a3a2a' : '#4e4a34';
  // Patchwork: contour hedges across the slope, short hedges between them, every field its own tint.
  const rows = [0, 12, 28, 50, 80, 120, 175];
  const rowY = (k, x) => mid(x) + rows[k] * (0.8 + 0.5 * P.fbm(x * 0.002, k * 0.3, 51)) + Math.sin(x * 0.0035 + k * 1.7) * (3 + k * 2.5);
  const tints = fieldCol.concat({ winter: ['#d4c19c', '#b59c76', '#7d6250', '#bfae90'], spring: ['#bfb68f', '#8e8a62', '#c8bf98'], summer: ['#e2c987', '#b99a55', '#cdb070'], autumn: ['#8c6446', '#c2a27a', '#a48660'] }[season]);
  for (let k = 0; k < rows.length - 1; k++) {
    let x0 = -20;
    while (x0 < 1460) {
      const x1 = x0 + 120 + R() * 260 + k * 40; const lean = (R() - 0.5) * 60;
      const top = [], bot = [];
      for (let x = x0; x <= x1; x += 6) top.push([x, rowY(k, x)]);
      for (let x = x1; x >= x0; x -= 6) bot.push([x + lean * ((x - x0) / (x1 - x0) - 0.5) * 0, rowY(k + 1, x)]);
      P.poly(top.concat(bot), tints[Math.floor(R() * tints.length)], 0.66 - k * 0.04, 0.9);
      // furrows or stripes inside some fields
      if (R() < 0.45) { const dir = R() < 0.5 ? 1 : -1; for (let x = x0; x < x1; x += 5 + k) { const yA = rowY(k, x) + 1, yB = rowY(k + 1, x + dir * 6) - 1; if (yB > yA) P.path([[x, yA], [x + dir * 6, yB]], 0.6, 0.6, tints[0], 0.6, 0.22); } }
      // the hedge dividing this field from the next
      const hx = x1; for (let t = 0; t <= 1; t += 0.04) { const y = rowY(k, hx) + (rowY(k + 1, hx) - rowY(k, hx)) * t; ctx.fillStyle = P.C(hedge, 0.64 - k * 0.05, 0.75); ctx.beginPath(); ctx.ellipse(hx + R() * 2, y, 1.2 + k * 0.4 + R(), 1.1 + R(), 0, 0, Math.PI * 2); ctx.fill(); }
      x0 = x1;
    }
  }
  for (let k = 1; k < rows.length - 1; k++) {
    for (let x = -10; x < 1450; x += 2) {
      if (P.fbm(x * 0.012, k, 4) < 0.36) continue; // gaps for gates
      const y = rowY(k, x); const sz = 1.1 + k * 0.45;
      ctx.fillStyle = P.C(R() < 0.25 ? fieldCol[1] : hedge, 0.64 - k * 0.05, 0.8); ctx.beginPath(); ctx.ellipse(x, y - sz * 0.6, sz + R() * 1.5, sz * 0.8 + R() * 1.2, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (let t = 0; t < 3; t++) { const x = 380 + R() * 1060, y = rowY(k, x); if (Math.abs(x - 1010) < 60) continue; const h = 22 + k * 9 + R() * 14; if (season === 'winter') P.bare(x, y, h, hedge, 0.62 - k * 0.05, (R() - 0.5) * 0.2, 6, 0.6); else P.crown(x, y - h * 0.45, h * 0.42, h * 0.36, season === 'autumn' ? ['#5d3523', '#9c5734', '#cf8f50'] : ['#47432e', '#666240', '#938a5c'], 0.6 - k * 0.05, { clumps: 5, dabs: 50 + k * 10, dab: 2 + k * 0.4 }); }
  }

  // The cottage, up the lane, with smoke from the chimney when it is cold or late.
  const hx = 1010, hy = rowY(2, 1010) + 4;
  P.poly([[hx - 30, hy], [hx - 30, hy - 26], [hx + 34, hy - 26], [hx + 34, hy]], '#cbbba3', 0.55);
  P.poly([[hx - 36, hy - 24], [hx - 14, hy - 46], [hx + 22, hy - 46], [hx + 40, hy - 24]], season === 'summer' ? '#8a6a4a' : '#5b5058', 0.55);
  P.poly([[hx + 14, hy - 44], [hx + 14, hy - 58], [hx + 22, hy - 58], [hx + 22, hy - 44]], '#8b7768', 0.55);
  P.window(hx - 20, hy - 18, 8, 8, 0.55); P.window(hx + 18, hy - 18, 8, 8, 0.55);
  if (season !== 'summer' || light !== 'day') P.smoke(hx + 18, hy - 60, 120, light === 'night' ? '#8a7a86' : '#efe9e0', 0.14, 1);

  // Near field.
  const near = P.ridge(610, 40, 0.0024, 37);
  const nearCol = { winter: ['#cdbb97', '#8f7c62'], spring: ['#c9c29e', '#aaa27a'], summer: ['#e2c478', '#cfa24f'], autumn: ['#c9a477', '#a6764c'] }[season];
  P.land(near, 720, nearCol[0], nearCol[1], 0.3, { n: 3000, size: 7, a: 0.12, flat: 0.16, cols: nearCol.concat(season === 'winter' ? ['#efebe4'] : []) });
  const bl = { winter: ['#a8916c', '#e6d8bd', '#7a6650'], spring: ['#8f8a5e', '#b7ad7c', '#d8d0a6'], summer: ['#b78a3c', '#e7c97c', '#9e7530'], autumn: ['#94653d', '#c99a63', '#7a5134'] }[season];
  P.blades(near, 720, 2400, bl, 0.25, 6, 16, 0.2, 1);

  // The lane: from the bottom of the picture up to the cottage gate.
  const c = P.spline([[820, 730], [870, 660], [930, 610], [985, 560], [1005, hy + 2]], 12);
  const left = c.map(([x, y], i) => [x - (28 - i * 0.5) * Math.max(0.12, (y - 480) / 250), y]);
  const right = c.map(([x, y], i) => [x + (34 - i * 0.6) * Math.max(0.12, (y - 480) / 250), y]);
  P.ribbon(left, right, season === 'summer' ? '#d9c59c' : '#cbbfa9', 0.3);
  P.path(c.map(([x, y]) => [x - 8 * Math.max(0.1, (y - 480) / 250), y]), 2.4, 0.6, '#9e917c', 0.3, 0.6);
  P.path(c.map(([x, y]) => [x + 10 * Math.max(0.1, (y - 480) / 250), y]), 2.4, 0.6, '#9e917c', 0.3, 0.6);
  if (season === 'spring') for (let i = 0; i < 260; i++) { const x = 560 + R() * 880, y = near(x) + 30 + R() * 120; if (y > 715) continue; ctx.fillStyle = P.C(R() < 0.7 ? '#efd25a' : '#f6f0dc', 0.2, 0.85); ctx.beginPath(); ctx.arc(x, y, 1.6 + R() * 1.6, 0, 7); ctx.fill(); }
  if (season === 'summer') for (let i = 0; i < 120; i++) { const x = 600 + R() * 840, y = near(x) + 20 + R() * 140; if (y > 715) continue; ctx.fillStyle = P.C('#c8432c', 0.2, 0.9); ctx.beginPath(); ctx.arc(x, y, 1.8 + R() * 1.8, 0, 7); ctx.fill(); }

  // The oak's long shadow, cast away from the low sun (day and golden hour only).
  if (light !== 'night') { ctx.save(); ctx.translate(1300, 690); ctx.scale(1, 0.12); const g = ctx.createRadialGradient(-260, 0, 10, -260, 0, 360); g.addColorStop(0, P.C('#4a3a44', 0.1, 0.35)); g.addColorStop(1, P.C('#4a3a44', 0.1, 0)); ctx.fillStyle = g; ctx.fillRect(-700, -400, 900, 800); ctx.restore(); }
  // The oak, near and to the right: bare in winter, blossom-hazed in spring, full in summer, turning in autumn.
  const ox = 1330, oy = 686;
  const tips = P.bare(ox, oy, season === 'winter' ? 470 : 430, '#3a2f2b', 0.12, -0.12, season === 'winter' ? 9 : 7, 0.72);
  if (season !== 'winter') {
    const cols = { spring: ['#6c6a48', '#9a9564', '#c6c08e'], summer: ['#4d4a30', '#6e6a40', '#9f9560'], autumn: ['#7a3e24', '#b8642f', '#e0a050'] }[season];
    P.foliage(tips, cols, 0.12, { r: 30, dabs: 60, dab: 6, keep: 0.7 });
    if (season === 'spring') for (const [bx, by] of tips) if (R() < 0.6) P.dots(bx, by - 4, 22, 16, 10, ['#f6eadf', '#f0d4d0', '#fbf6ee'], 0.12, 1.2, 2.6);
    if (season === 'autumn') for (let i = 0; i < 160; i++) { const x = ox - 200 + R() * 400, y = oy - 10 + R() * 40; ctx.fillStyle = P.C(R() < 0.5 ? '#b8642f' : '#d89548', 0.1, 0.8); ctx.beginPath(); ctx.ellipse(x, y, 3, 1.6, R() * 3, 0, 7); ctx.fill(); }
  } else {
    // frost along the upper side of the near branches in daylight
    for (const [x, y] of tips) if (R() < 0.3) { ctx.fillStyle = P.C('#f4f1ec', 0.1, 0.5); ctx.fillRect(x - 1, y - 1, 2, 1); }
  }
  // Foreground: a bank of rough grass along the bottom edge.
  P.land((x) => 680 + Math.sin(x * 0.006) * 10 + P.fbm(x * 0.01, 2, 61) * 18, 730, nearCol[1], nearCol[1], 0.05, { n: 600, size: 8, a: 0.3 });
  P.blades((x) => 676, 730, 900, bl, 0.05, 10, 26, 0.25, 1.3);
  P.birds(season === 'winter' ? 6 : 4, 1020, 120, 260, 90, '#2b2426');
}

var PLACES = {
  winter: { look: LOOK.winter, paint: (P, c) => valley(P, c, 'winter') },
  spring: { look: LOOK.spring, paint: (P, c) => valley(P, c, 'spring') },
  summer: { look: LOOK.summer, paint: (P, c) => valley(P, c, 'summer') },
  autumn: { look: LOOK.autumn, paint: (P, c) => valley(P, c, 'autumn') },
};

// Bengal: a flat river plain with village groves on the horizon, a moored country boat, and one tree that
// tells the ritu. People only by day. At night the boat is moored and empty and only house windows glow.
const BSKY = {
  grishsho: { day: [[0, '#c9c2b8'], [0.5, '#eee0c4'], [1, '#f6e2b8']], golden: [[0, '#6d5a70'], [0.45, '#d88f6e'], [0.8, '#f2ae6a'], [1, '#f8cf8c']], night: [[0, '#120e17'], [0.55, '#231a24'], [1, '#3e2c30']] },
  borsha: { day: [[0, '#8e8b93'], [0.5, '#b7b2ad'], [1, '#d3cbbd']], golden: [[0, '#4f4a5c'], [0.5, '#9a8288'], [1, '#d8ad8e']], night: [[0, '#0e0d14'], [0.55, '#1b1820'], [1, '#2c2529']] },
  shorot: { day: [[0, '#b9c4c6'], [0.5, '#e3e2d8'], [1, '#f1ead8']], golden: [[0, '#6b6584'], [0.45, '#d4a49a'], [0.8, '#f0c296'], [1, '#f6dcae']], night: [[0, '#0f0e19'], [0.55, '#1e1a29'], [1, '#352b3a']] },
  hemonto: { day: [[0, '#c8c0b2'], [0.5, '#eddcb9'], [1, '#f4dcaa']], golden: [[0, '#685672'], [0.45, '#d4906c'], [0.8, '#efaa62'], [1, '#f6cc84']], night: [[0, '#110e17'], [0.55, '#211923'], [1, '#3a2a2e']] },
  sheet: { day: [[0, '#c8c4c4'], [0.5, '#e6e0d8'], [1, '#efe8dc']], golden: [[0, '#625a74'], [0.45, '#c9989a'], [0.8, '#eab694'], [1, '#f4d0aa']], night: [[0, '#0f0d17'], [0.55, '#1d1825'], [1, '#332937']] },
  boshonto: { day: [[0, '#c3c5c2'], [0.5, '#ece4d0'], [1, '#f5e6c8']], golden: [[0, '#6a5c7a'], [0.45, '#d8988a'], [0.8, '#f1b88a'], [1, '#f7d6a2']], night: [[0, '#100e18'], [0.55, '#201a28'], [1, '#382b38']] },
};
const BLOOK = (haze, cloud, water) => ({ haze, cloud, water });
const BENGAL_LOOK = {
  grishsho: BLOOK({ day: '#efdcbc', golden: '#e8ae84', night: '#2d2228' }, { day: '#f8f0e0', golden: '#f4c09a', night: '#2a2128' }, { day: ['#d8cfc0', '#bdb3a4', '#f4ecdc'], golden: ['#e8b08a', '#b98a78', '#fbd8a8'], night: ['#2a2128', '#1a1519', '#4a3a3c'] }),
  borsha: BLOOK({ day: '#c4bdb4', golden: '#b59a92', night: '#221d22' }, { day: '#d9d3cb', golden: '#c7a49a', night: '#221c22' }, { day: ['#a9a49e', '#8a857f', '#d7d1c7'], golden: ['#a88d8a', '#7c6a6c', '#e0b89a'], night: ['#1f1b1f', '#141114', '#3a3236'] }),
  shorot: BLOOK({ day: '#e4e1d6', golden: '#e0b29e', night: '#2a2332' }, { day: '#fbf8f0', golden: '#f5ccae', night: '#272030' }, { day: ['#c9cfcc', '#a7aead', '#f2efe6'], golden: ['#d8aa9c', '#a58584', '#f6d2b0'], night: ['#252030', '#171420', '#463c48'] }),
  hemonto: BLOOK({ day: '#ecd8b2', golden: '#e2a476', night: '#2c2228' }, { day: '#f6ecd8', golden: '#f2bc8c', night: '#2a2128' }, { day: ['#d6c8ac', '#b3a386', '#f3e6c8'], golden: ['#e2a680', '#aa8068', '#f8d09a'], night: ['#282026', '#191418', '#463a3a'] }),
  sheet: BLOOK({ day: '#e7e1d8', golden: '#dcb0a2', night: '#2a2330' }, { day: '#f4f0ea', golden: '#f0c6ae', night: '#28212e' }, { day: ['#d2cdc6', '#b4aea6', '#f2eee8'], golden: ['#d6a89c', '#a68484', '#f2cdb4'], night: ['#26202c', '#18141c', '#423844'] }),
  boshonto: BLOOK({ day: '#ece2cc', golden: '#e2ae92', night: '#2b2330' }, { day: '#f8f2e4', golden: '#f4c6a4', night: '#28212e' }, { day: ['#d6d0c0', '#b8b09e', '#f4ecda'], golden: ['#e0aa90', '#a8827c', '#f6d4ac'], night: ['#26202a', '#18141a', '#443a40'] }),
};

function palm(P, ctx, x, y, h, lean, d, kind = 'coconut') {
  const { R, G } = P;
  const top = [x + lean * h, y - h];
  const trunk = P.spline([[x, y], [x + lean * h * 0.3 + 4, y - h * 0.5], top], 16);
  const near = d < 0.5; const tw = near ? h / 40 : h / 55;
  P.path(trunk, tw * (kind === 'date' ? 1.5 : 1.2), tw * (kind === 'date' ? 1.1 : 0.7), '#4a3a30', d);
  if (near) for (let i = 2; i < trunk.length; i += 2) P.path([[trunk[i][0] - tw * 0.6, trunk[i][1]], [trunk[i][0] + tw * 0.6, trunk[i][1] - 1]], 0.8, 0.8, '#2e241e', d, 0.6); // trunk rings
  const n = kind === 'date' ? 16 : 14, L = kind === 'date' ? h * 0.3 : h * 0.36;
  const cols = kind === 'date' ? ['#4f4a34', '#6c6646', '#8a8258'] : ['#3f4230', '#5a5c3e', '#7a7a52'];
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k / (n - 1) - 0.5) * Math.PI * (kind === 'date' ? 1.35 : 1.85) + G() * 0.1;
    const droop = (kind === 'date' ? 0.25 : 0.8) * (0.6 + Math.abs(Math.cos(a)) * 0.8);
    const len = L * (0.8 + R() * 0.35);
    const pts = []; for (let t = 0; t <= 1.001; t += 0.05) pts.push([top[0] + Math.cos(a) * len * t, top[1] + Math.sin(a) * len * t + droop * len * t * t * 0.8]);
    for (let i = 1; i < pts.length; i++) {
      const [px, py] = pts[i], [qx, qy] = pts[i - 1]; const dir = Math.atan2(py - qy, px - qx); const ll = len * 0.2 * Math.sin(Math.PI * Math.min(1, i / pts.length + 0.15));
      for (const sg of [-1, 1]) { const la = dir + sg * (kind === 'date' ? 0.7 : 1.15) + (kind === 'date' ? 0 : 0.5); const ex = px + Math.cos(la) * ll, ey = py + Math.sin(la) * ll + ll * 0.25;
        P.poly([[px, py], [px + Math.cos(la) * ll * 0.5 + Math.cos(dir) * 2, py + Math.sin(la) * ll * 0.5 + Math.sin(dir) * 2], [ex, ey], [px + Math.cos(la) * ll * 0.5, py + Math.sin(la) * ll * 0.5 + 1.5]], cols[(i + k) % 3 === 0 ? 2 : R() < 0.5 ? 0 : 1], d, 0.92); }
    }
    P.path(pts, near ? 2 : 1, 0.5, '#3a3426', d);
  }
  if (kind === 'date') { P.poly([[top[0] - 7, top[1] + 18], [top[0] + 9, top[1] + 18], [top[0] + 12, top[1] + 34], [top[0] + 1, top[1] + 42], [top[0] - 10, top[1] + 34]], '#a0502e', d); P.poly([[top[0] - 6, top[1] + 18], [top[0] + 8, top[1] + 18], [top[0] + 8, top[1] + 21], [top[0] - 6, top[1] + 21]], '#6a3a22', d); }
}
function boat(P, x, y, s, d, hood = false) {
  P.poly([[x - 70 * s, y - 14 * s], [x - 40 * s, y + 2 * s], [x + 40 * s, y + 2 * s], [x + 74 * s, y - 16 * s], [x + 40 * s, y - 4 * s], [x - 40 * s, y - 4 * s]], '#3e2e26', d);
  if (hood) P.poly([[x - 22 * s, y - 4 * s], [x - 18 * s, y - 22 * s], [x + 2 * s, y - 28 * s], [x + 20 * s, y - 22 * s], [x + 24 * s, y - 4 * s]], '#6a5440', d);
  P.path([[x + 52 * s, y - 8 * s], [x + 66 * s, y - 70 * s]], 1.6 * s, 1 * s, '#3e2e26', d); // bamboo pole, staked
}
function hut(P, x, y, s, d, tin = true) {
  P.poly([[x - 22 * s, y], [x - 22 * s, y - 18 * s], [x + 22 * s, y - 18 * s], [x + 22 * s, y]], '#b7a07c', d);
  P.poly([[x - 28 * s, y - 16 * s], [x, y - 34 * s], [x + 28 * s, y - 16 * s]], tin ? '#8a8a86' : '#9b7a48', d);
  P.window(x - 4 * s, y - 12 * s, 6 * s, 7 * s, d);
}
function person(P, x, y, s, d, col = '#3a2c26', load = false) {
  if (P.light === 'night') return;
  P.poly([[x - 4 * s, y], [x - 5 * s, y - 18 * s], [x - 3 * s, y - 26 * s], [x + 3 * s, y - 26 * s], [x + 5 * s, y - 18 * s], [x + 4 * s, y]], col, d);
  P.poly([[x - 3 * s, y - 26 * s], [x - 3.5 * s, y - 31 * s], [x, y - 33 * s], [x + 3.5 * s, y - 31 * s], [x + 3 * s, y - 26 * s]], '#4a3a32', d);
  if (load) P.poly([[x - 12 * s, y - 33 * s], [x - 8 * s, y - 40 * s], [x + 10 * s, y - 40 * s], [x + 13 * s, y - 33 * s]], '#c49a3c', d);
}

function bengal(P, ctx, season) {
  const { R, light } = P;
  P.sky(BSKY[season], season === 'shorot' ? 9 : season === 'borsha' ? 12 : 6);
  if (light === 'golden') P.glow(300, 470, 640, '#ffc47a', 0.5);
  if (light === 'night') P.glow(220, 480, 480, '#5a3e48', 0.3);
  if (season === 'shorot' && light === 'day') for (let k = 0; k < 4; k++) { const cx = 500 + k * 260 + R() * 80, cy = 220 + R() * 60; for (let i = 0; i < 120; i++) { const a = R() * Math.PI, q = Math.sqrt(R()); ctx.fillStyle = P.C(R() < 0.7 ? '#fffdf6' : '#e3dfd6', 0.3, 0.35); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 90 * q, cy - Math.sin(a) * 50 * q, 10 + R() * 16, 0, 7); ctx.fill(); } }

  const hz = 468;
  // Horizon groves: dark mango and bamboo clumps, betel-nut palms, a few roofs.
  const grove = { grishsho: ['#4d4a36', '#6a6446', '#8c8460'], borsha: ['#3f4334', '#555a44', '#717558'], shorot: ['#4a4c3a', '#66674c', '#8a8a66'], hemonto: ['#544a34', '#71654a', '#958863'], sheet: ['#6b6770', '#837d84', '#9c969a'], boshonto: ['#584c3a', '#78684c', '#9b8a64'] }[season];
  for (let i = 0; i < 26; i++) { const x = R() * 1500 - 30, w = 30 + R() * 70; P.crown(x, hz - 6 - R() * 8, w, 18 + R() * 12, grove, 0.85, { clumps: 4, dabs: 60, dab: 4 }); }
  for (let i = 0; i < 9; i++) palm(P, ctx, 300 + R() * 1100, hz - 2, 60 + R() * 40, (R() - 0.5) * 0.15, 0.82);
  for (const hx of [540, 610, 820, 1010, 1060]) hut(P, hx + R() * 40, hz + 4, 0.7, 0.75, R() < 0.6);

  // River, wide and slow, in front of the village.
  const rTop = hz + 10, rBot = season === 'borsha' ? 600 : 540;
  P.water(rTop, rBot, 0.5, { n: 700 });
  // banks
  P.land((x) => rBot - 4 + Math.sin(x * 0.01) * 3, 730, '#b8a27e', '#8a7458', 0.3, { n: 0 });

  // Fields by season.
  const near = (x) => rBot + 6 + Math.sin(x * 0.004) * 6 + P.fbm(x * 0.01, 1, 9) * 8;
  if (season === 'hemonto') { P.land(near, 730, '#e0b04e', '#b88330', 0.25, { n: 2600, size: 7, a: 0.25, cols: ['#e8bf62', '#c99540', '#f0d084', '#a8742a'] }); P.blades(near, 730, 3200, ['#b7832a', '#e3b357', '#8a5a1a', '#f0cf86'], 0.2, 8, 22, 0.25, 1.1); }
  else if (season === 'borsha') { P.land(near, 730, '#9e9a8c', '#7e7a6c', 0.3, { n: 600, size: 10, a: 0.15 }); P.water(near(0) + 30, 730, 0.2, { n: 400 }); P.blades((x) => near(x) + 30, 730, 1800, ['#6d6f4c', '#8e8e62', '#565a3c'], 0.2, 6, 14, 0.05, 1); }
  else if (season === 'sheet') { P.land(near, 730, '#e2c95a', '#b8a050', 0.25, { n: 2400, size: 6, a: 0.3, cols: ['#ecd45a', '#d9b94a', '#f4e48a', '#a89a58'] }); P.blades(near, 730, 1600, ['#8a8a5a', '#d8c050', '#6e6e48'], 0.2, 6, 16, 0.05, 1); }
  else if (season === 'grishsho') { P.land(near, 730, '#cfb48a', '#a68660', 0.25, { n: 1400, size: 10, a: 0.2 }); for (let i = 0; i < 160; i++) { const x = R() * 1440, y = near(x) + 20 + R() * 150; P.path([[x, y], [x + 10 + R() * 20, y + R() * 4 - 2], [x + 20 + R() * 20, y + R() * 6 - 3]], 0.8, 0.3, '#8a6a48', 0.2, 0.5); } }
  else if (season === 'shorot') { P.land(near, 730, '#b9ae8a', '#8f8462', 0.25, { n: 1400, size: 9, a: 0.18 }); P.blades(near, 730, 1500, ['#8a8058', '#b1a674', '#6e6648'], 0.2, 8, 20, 0.1, 1); }
  else { P.land(near, 730, '#c9b88e', '#a18c66', 0.25, { n: 1800, size: 9, a: 0.2 }); P.blades(near, 730, 1500, ['#9a8a5e', '#c2b07c', '#7c6a48'], 0.2, 6, 16, 0.1, 1); }

  // The boat, moored by the near bank; a boatman only by day in the monsoon.
  boat(P, 780, rBot - 6, 1, 0.3, season === 'borsha');
  if (season === 'borsha' && light === 'day') person(P, 800, rBot - 12, 0.9, 0.3);

  // The tree that names the season, on the right.
  const tx = 1250, ty = 690;
  if (season === 'grishsho') { // krishnachura in flame
    const kt = P.bare(tx, ty, 380, '#3b2e2a', 0.1, -0.08, 7, 0.95);
    P.foliage(kt, ['#4c4a30', '#666440', '#8a8458'], 0.1, { r: 24, dabs: 30, dab: 5, keep: 0.8 });
    for (const [bx, by] of kt) if (R() < 0.85) P.dots(bx, by - 6, 26, 16, 18, ['#d6402a', '#e8582c', '#c22f22', '#f07a3a'], 0.1, 2, 4.4);
  } else if (season === 'borsha') { // kadam with its golden balls
    const kd = P.bare(tx, ty, 400, '#3b2e2a', 0.1, 0, 7, 0.7);
    P.foliage(kd, ['#3a3a2c', '#545238', '#757050'], 0.1, { r: 34, dabs: 60, dab: 7, keep: 0.8 });
    for (let i = 0; i < 70; i++) { const [bx, by] = kd[Math.floor(R() * kd.length)]; const x = bx + P.G() * 14, y = by + P.G() * 10; ctx.fillStyle = P.C('#e6c25a', 0.1, 0.95); ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.fillStyle = P.C('#f6ecc8', 0.1, 0.8); ctx.beginPath(); ctx.arc(x - 1, y - 1, 2.4, 0, 7); ctx.fill(); }
  } else if (season === 'shorot') { // kash flowers all along the bank
    for (let c = 0; c < 26; c++) { const cx = 640 + R() * 800, cy = near(cx) + 30 + R() * 110; for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 1.1 + 0.25, h = 30 + R() * 50 * (cy - 500) / 150; const ex = cx + Math.cos(a) * h, ey = cy + Math.sin(a) * h; P.path([[cx, cy], [(cx + ex) / 2, (cy + ey) / 2 + 2], [ex, ey]], 0.9, 0.3, '#857a56', 0.2, 0.8); for (let j = 0; j < 9; j++) { const t = 0.75 + j * 0.035; ctx.fillStyle = P.C('#fbf7ee', 0.2, 0.28); ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * h * t + 3, cy + Math.sin(a) * h * t, 2.2, 7, a + Math.PI / 2 + 0.5, 0, 7); ctx.fill(); } } }
    palm(P, ctx, 1320, 680, 330, -0.08, 0.1);
  } else if (season === 'hemonto') { // the harvest: sheaves, and a farmer carrying rice home by day
    palm(P, ctx, 1300, 690, 360, 0.05, 0.1, 'coconut');
    // cut rice standing in sheaves to dry, in two loose rows
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const sc = 1 + r * 0.45, x = 760 + i * (70 + r * 30) + P.G() * 10, y = 612 + r * 58 + P.G() * 4;
      P.poly([[x - 16 * sc, y], [x - 7 * sc, y - 30 * sc], [x - 2 * sc, y - 46 * sc], [x + 3 * sc, y - 46 * sc], [x + 8 * sc, y - 30 * sc], [x + 16 * sc, y]], '#b98a2c', 0.2);
      P.poly([[x - 2 * sc, y - 46 * sc], [x + 9 * sc, y - 30 * sc], [x + 16 * sc, y], [x + 4 * sc, y]], '#8f6420', 0.2, 0.7);
      P.path([[x - 9 * sc, y - 22 * sc], [x + 9 * sc, y - 22 * sc]], 2.2 * sc, 2.2 * sc, '#6e4a16', 0.2);
      if (P.light !== 'night') { ctx.fillStyle = P.C('#5a4030', 0.2, 0.25); ctx.beginPath(); ctx.ellipse(x - 20 * sc, y + 1, 18 * sc, 3 * sc, 0, 0, 7); ctx.fill(); } }
  } else if (season === 'sheet') { // date palms with clay pots for khejur rosh, morning fog
    palm(P, ctx, 1180, 690, 320, -0.06, 0.1, 'date'); palm(P, ctx, 1330, 700, 280, 0.07, 0.1, 'date');
  } else { // boshonto: shimul in red flower before its leaves
    const tips = P.bare(tx, ty, 420, '#3b2e2a', 0.1, 0, 8, 0.75);
    for (const [bx, by] of tips) if (R() < 0.7) P.dots(bx, by, 10, 7, 4, ['#c8321f', '#e04a2a', '#a82418'], 0.1, 2, 3.4);
    P.birds(3, 1080, 200, 200, 60, '#2b2426');
  }
  if (season === 'sheet' && light !== 'night') for (let k = 0; k < 5; k++) { const y = 440 + k * 28; for (let i = 0; i < 60; i++) { ctx.fillStyle = P.C('#f2ede6', 0.4, 0.06); ctx.beginPath(); ctx.ellipse(R() * 1440, y + P.G() * 8, 120 + R() * 200, 10 + R() * 10, 0, 0, 7); ctx.fill(); } }
  // Bank of grass along the bottom.
  P.blades(() => 690, 730, 700, ['#7a6a48', '#a28e62', '#5a4c38'], 0.05, 10, 24, 0.2, 1.3);
  P.birds(4, 600, 160, 400, 100, '#2b2426');
}
for (const s of ['grishsho', 'borsha', 'shorot', 'hemonto', 'sheet', 'boshonto']) PLACES[s] = { look: BENGAL_LOOK[s], paint: (P, c) => bengal(P, c, s) };


// ---------- More temperate places: a harbour under chalk cliffs, and a lake under the fells ----------
const TURF = { winter: ['#8f8670', '#a89c80', '#bdb294'], spring: ['#8e8a62', '#a8a274', '#c2bb8c'], summer: ['#a89a5a', '#c2ae68', '#d8c27e'], autumn: ['#8a5e3e', '#a8744a', '#c89a62'] };
function cottageRow(P, xs, base, d, s = 1) {
  const roofs = ['#5b5058', '#6a4a40', '#54525a', '#7a5a46'], walls = ['#e2d8c6', '#cfc2aa', '#d8c8b0', '#bfae96'];
  xs.forEach((x, i) => { const w = (26 + (i % 3) * 6) * s, h = (20 + (i % 2) * 6) * s, y = base(x);
    P.poly([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], walls[i % 4], d);
    P.poly([[x - w / 2 - 3, y - h + 1], [x, y - h - 14 * s], [x + w / 2 + 3, y - h + 1]], roofs[i % 4], d);
    P.window(x - w / 4 - 2, y - h * 0.65, 5 * s, 5 * s, d); if (i % 2) P.window(x + w / 4 - 3, y - h * 0.65, 5 * s, 5 * s, d); });
}
function coast(P, ctx, season) {
  const { R, light } = P;
  P.sky(SKY[season], 6);
  if (light === 'golden') P.glow(240, 430, 640, '#ffcf8a', 0.55);
  if (light === 'night') P.glow(180, 440, 520, '#6a4a5a', 0.3);
  const hz = 430;
  P.water(hz, 720, 0.4, { n: 1400 });
  // a far headland on the horizon
  P.land(P.ridge(hz + 2, 26, 0.004, 71), hz + 6, '#9d97a6', '#a9a2aa', 0.95, { n: 60, size: 10, a: 0.1 });
  // Chalk cliffs side-on, a run of white faces with turf on top, stepping down to a cove where the village sits.
  const hump = (x) => (x < 960 ? 0 : 1) * (60 + 70 * Math.abs(Math.sin((x - 960) * 0.0075)) + (x - 960) * 0.12) + (x < 960 && x > 760 ? 34 + 24 * Math.abs(Math.sin((x - 760) * 0.016)) : 0);
  const cove = (x) => (x > 880 && x < 990) ? Math.max(0, 1 - Math.abs(x - 935) / 55) : 0;
  const foot = (x) => 470 + (x - 760) * 0.12;
  const top = (x) => foot(x) - hump(x) * (1 - cove(x)) - P.fbm(x * 0.02, 1, 81) * 6;
  // downland behind the cliff tops
  ctx.beginPath(); ctx.moveTo(760, foot(760)); for (let x = 760; x <= 1450; x += 4) ctx.lineTo(x, Math.min(top(x), foot(x)) - 10 - (x - 760) * 0.015 - 5 * Math.sin(x * 0.006)); for (let x = 1450; x >= 760; x -= 4) ctx.lineTo(x, top(x) + 2); ctx.closePath(); ctx.fillStyle = P.C(TURF[season][2], 0.55); ctx.fill();
  // the white face
  ctx.beginPath(); ctx.moveTo(760, foot(760)); for (let x = 760; x <= 1450; x += 3) ctx.lineTo(x, top(x)); for (let x = 1450; x >= 760; x -= 3) ctx.lineTo(x, foot(x)); ctx.closePath();
  ctx.fillStyle = P.C('#e9e3d6', 0.35); ctx.fill();
  for (let i = 0; i < 1600; i++) { const x = 762 + R() * 690, t0 = top(x), f0 = foot(x); if (f0 - t0 < 6) continue; const y = t0 + R() * (f0 - t0); P.path([[x, y], [x + P.G(), Math.min(f0, y + 6 + R() * 16)]], 1.2, 0.4, R() < 0.55 ? '#bdb2a0' : '#f6f2ea', 0.35, 0.45); }
  // shadowed base and surf where the chalk meets the sea
  for (let x = 760; x < 1450; x += 2) { const f = foot(x); if (f - top(x) < 4) continue; ctx.fillStyle = P.C('#9e9484', 0.35, 0.5); ctx.fillRect(x, f - 6, 2.2, 6); if (P.fbm(x * 0.03, 2, 3) > 0.45) { ctx.fillStyle = P.C('#f6f3ec', 0.35, 0.7); ctx.fillRect(x, f + R() * 3, 3, 1.4); } }
  // turf lip along the cliff tops
  for (let x = 760; x < 1440; x += 1.6) { const y = top(x); if (foot(x) - y < 4) continue; ctx.fillStyle = P.C(TURF[season][Math.floor(R() * 3)], 0.4, 0.9); ctx.beginPath(); ctx.ellipse(x, y - 1, 3, 2 + R() * 2.5, 0, 0, 7); ctx.fill(); }
  if (season === 'spring') for (let i = 0; i < 200; i++) { const x = 760 + R() * 680, y = top(x) - 4 - R() * 20; ctx.fillStyle = P.C('#e8a2b4', 0.4, 0.9); ctx.beginPath(); ctx.arc(x, y, 1.4 + R(), 0, 7); ctx.fill(); }
  // The village in the cove, a stone pier, boats inside it.
  const quay = (x) => foot(x) + 6;
  cottageRow(P, [905, 935, 965], (x) => quay(x) - 22, 0.45, 0.75);
  cottageRow(P, [890, 918, 948, 978], quay, 0.42, 0.85);
  P.path(P.spline([[900, quay(900) + 6], [860, quay(900) + 12], [820, quay(900) + 8]], 10), 6, 6, '#8f8478', 0.4);
  for (const [bx, sc] of [[850, 0.4], [880, 0.35]]) { const by = quay(900) + 4; boat(P, bx, by, sc, 0.4); if (light !== 'night') P.path([[bx, by - 4], [bx + 2, by - 60 * sc]], 1.2, 0.7, '#3e2e26', 0.4); }
  if (season === 'winter' || light !== 'day') for (const x of [918, 978]) P.smoke(x + 5, quay(x) - 34, 80, light === 'night' ? '#7a6a76' : '#ece6dc', 0.12, 1);
  // Shingle and marram grass in front.
  const beach = (x) => 660 + Math.sin(x * 0.005) * 10 + P.fbm(x * 0.01, 2, 31) * 16;
  P.land(beach, 730, '#cbbca0', '#a8977c', 0.12, { n: 1800, size: 4, a: 0.35, flat: 0.8, cols: ['#d9ccb2', '#9e8f78', '#b8aa90', '#e6dccb'] });
  P.blades((x) => beach(x) - 6, 730, 900, ['#a89a6a', '#8a7c52', '#c8b88a'], 0.08, 14, 36, 0.35, 1.2);
  // foam along the shore
  for (let x = 0; x < 1440; x += 3) { if (P.fbm(x * 0.02, 4, 9) < 0.45) continue; ctx.fillStyle = P.C('#f4f0e8', 0.2, 0.5); ctx.fillRect(x, beach(x) - 3 - R() * 3, 4, 1.4); }
  P.birds(5, 520, 180, 420, 120, '#2b2426');
}
function lake(P, ctx, season) {
  const { R, light } = P;
  P.sky(SKY[season], 7);
  if (light === 'golden') P.glow(300, 380, 620, '#ffcf8a', 0.5);
  if (light === 'night') P.glow(200, 400, 480, '#6a4a5a', 0.3);
  // Fells: two ranges, snow on the tops in winter, bracken in autumn.
  const far = P.ridge(340, 170, 0.0018, 91), near = P.ridge(410, 120, 0.0024, 97);
  const fell = { winter: ['#8e8698', '#a69eae'], spring: ['#8f8a86', '#a8a092'], summer: ['#9a9078', '#b0a588'], autumn: ['#94705e', '#ad8468'] }[season];
  P.land(far, 470, fell[0], fell[1], 0.85, { n: 600, size: 10, a: 0.14 });
  if (season === 'winter') for (let x = 0; x < 1440; x += 2) { const y = far(x); if (y > 250 || P.fbm(x * 0.03, 2, 5) < 0.5) continue; for (let k = 0; k < 3; k++) { ctx.fillStyle = P.C('#f4f1ec', 0.8, 0.6); ctx.beginPath(); ctx.ellipse(x + P.G() * 2, y + 2 + R() * (250 - y) * 0.5, 2.5, 1.4, 0, 0, 7); ctx.fill(); } }
  P.land(near, 470, fell[1], season === 'autumn' ? '#8a5a40' : '#8a8068', 0.55, { n: 1400, size: 9, a: 0.18, cols: fell.concat(season === 'autumn' ? ['#b0623a', '#7a4a30'] : ['#7a7262']) });
  // gullies down the near fell
  for (let k = 0; k < 9; k++) { const x0 = 200 + R() * 1100; const pts = []; for (let t = 0; t <= 1; t += 0.1) pts.push([x0 + t * 30 + P.G() * 3, near(x0) + t * (468 - near(x0))]); P.path(pts, 0.8, 1.8, '#5e564e', 0.55, 0.35); }
  // The lake, with the fells and sky reflected and a jetty with a boathouse on the right.
  const shore = 472;
  P.water(shore, 640, 0.4, { n: 900 });
  for (let x = 0; x < 1440; x += 3) { const h = Math.max(0, 470 - near(x)) * 0.5; ctx.fillStyle = P.C(fell[0], 0.5, 0.25); ctx.fillRect(x, shore, 3, h); }
  const rs = (x) => 512 - (x - 1040) * 0.03 + P.fbm(x * 0.02, 1, 63) * 6;
  ctx.beginPath(); ctx.moveTo(1040, 530); for (let x = 1040; x <= 1450; x += 4) ctx.lineTo(x, rs(x)); ctx.lineTo(1450, 660); ctx.lineTo(1100, 660); ctx.closePath(); ctx.fillStyle = P.C('#8a7e66', 0.3); ctx.fill();
  for (let i = 0; i < 500; i++) { const x = 1050 + R() * 400, y = rs(x) + R() * 140; if (y > 650) continue; ctx.fillStyle = P.C(R() < 0.5 ? '#9a8c70' : '#6e6450', 0.3, 0.35); ctx.beginPath(); ctx.ellipse(x, y, 5, 2, 0, 0, 7); ctx.fill(); }
  P.poly([[1060, 520], [1060, 494], [1100, 482], [1140, 494], [1140, 520]], '#6e5a4c', 0.3); P.poly([[1056, 496], [1100, 474], [1144, 496]], '#4e4448', 0.3);
  P.window(1092, 500, 7, 8, 0.3);
  P.path([[1040, 522], [960, 530]], 4, 4, '#5a4a40', 0.3); for (const x of [970, 995, 1020]) P.path([[x, 528], [x, 540]], 1.6, 1.6, '#3e2e26', 0.3);
  boat(P, 930, 538, 0.45, 0.3);
  // Birches and pines on the right shore.
  for (const [x, h] of [[1200, 230], [1250, 280], [1310, 250], [1380, 300]]) { const y0 = rs(x) + 30;
    if (x % 2) { const t = P.bare(x, y0, h, '#d8d0c4', 0.2, (R() - 0.5) * 0.1, 6, 0.4); if (season !== 'winter') P.foliage(t, season === 'autumn' ? ['#a05a2a', '#d0903e', '#e8b85a'] : ['#6a6644', '#8a8458', '#aaa274'], 0.2, { r: 14, dabs: 24, dab: 3.5 }); }
    else { P.path([[x, y0], [x, y0 - h]], 6, 1, '#3a2e28', 0.2); for (let k = 0; k < 16; k++) { const y = y0 - h + k * h / 18, w = 6 + k * 3.2; P.poly([[x - w, y + 10], [x, y - 6], [x + w, y + 10]], k % 2 ? '#3e3e30' : '#4e4c3a', 0.2, 0.95); } }
  }
  // Reeds and a stony bank in front.
  const bank = (x) => 640 + Math.sin(x * 0.006) * 8;
  P.land(bank, 730, '#9a8c74', '#7a6c58', 0.1, { n: 900, size: 6, a: 0.3 });
  P.blades(bank, 730, 1200, season === 'autumn' ? ['#b07a44', '#8a5a34', '#d0a060'] : ['#8a8058', '#a89a6a', '#6e6648'], 0.08, 20, 60, 0.1, 1.2);
  P.birds(3, 600, 200, 300, 80, '#2b2426');
}

// ---------- Another Bengal place: a river ghat with sailing boats ----------
function ghat(P, ctx, season) {
  const { R, light } = P;
  P.sky(BSKY[season], season === 'borsha' ? 12 : 6);
  if (light === 'golden') P.glow(260, 460, 640, '#ffc47a', 0.5);
  if (light === 'night') P.glow(200, 470, 480, '#5a3e48', 0.3);
  const hz = 455;
  // the far bank: a thin line of groves and palms, kash in autumn
  const grove = { grishsho: ['#4d4a36', '#6a6446', '#8c8460'], borsha: ['#3f4334', '#555a44', '#717558'], shorot: ['#4a4c3a', '#66674c', '#8a8a66'], hemonto: ['#544a34', '#71654a', '#958863'], sheet: ['#6b6770', '#837d84', '#9c969a'], boshonto: ['#584c3a', '#78684c', '#9b8a64'] }[season];
  for (let i = 0; i < 22; i++) { const x = R() * 1500 - 30; P.crown(x, hz - 4, 30 + R() * 50, 10 + R() * 8, grove, 0.9, { clumps: 3, dabs: 40, dab: 3 }); }
  for (let i = 0; i < 6; i++) palm(P, ctx, 200 + R() * 1200, hz, 40 + R() * 24, (R() - 0.5) * 0.15, 0.88);
  if (season === 'shorot') for (let i = 0; i < 400; i++) { const x = R() * 1440; ctx.fillStyle = P.C('#fbf7ee', 0.7, 0.4); ctx.beginPath(); ctx.ellipse(x, hz + 2 - R() * 6, 2, 5, 0.4, 0, 7); ctx.fill(); }
  P.water(hz + 4, 720, 0.5, { n: 1600 });
  // Sailing boats out on the river by day and evening; at night they are moored by the steps.
  if (light !== 'night') for (const [bx, by, sc] of [[520, 520, 0.6], [760, 500, 0.45], [380, 560, 0.85]]) {
    boat(P, bx, by, sc, 0.45, true);
    P.path([[bx, by - 4], [bx, by - 120 * sc]], 1.6, 1, '#3e2e26', 0.45);
    P.poly([[bx + 2, by - 118 * sc], [bx + 58 * sc, by - 70 * sc], [bx + 50 * sc, by - 20 * sc], [bx + 2, by - 18 * sc]], R() < 0.5 ? '#d9c8a6' : '#c9a07a', 0.45, 0.95);
    for (let k = 1; k < 4; k++) P.path([[bx + 2, by - (18 + k * 25) * sc], [bx + (50 + k) * sc, by - (20 + k * 24) * sc]], 0.6, 0.6, '#8a7458', 0.45, 0.6);
  }
  // Brick ghat steps on the right running down into the water: lit treads, shadowed risers, a side wall.
  for (let i = 0; i < 8; i++) { const y = 500 + i * 24, x0 = 1060 - i * 22;
    P.poly([[x0, y], [1450, y], [1450, y + 8], [x0 - 4, y + 8]], '#c99a7c', 0.2);
    P.poly([[x0 - 4, y + 8], [1450, y + 8], [1450, y + 24], [x0 - 8, y + 24]], i % 2 ? '#8e4e3a' : '#9a5842', 0.2); }
  P.poly([[1060, 500], [1040, 470], [1450, 470], [1450, 500]], '#a8987a', 0.25);
  P.poly([[1060, 500], [1078, 488], [1078, 500], [906, 700], [890, 700]], '#7a4232', 0.2); // side wall
  // water laps over the lowest steps
  ctx.fillStyle = P.C(BENGAL_LOOK[season].water[light][0], 0.2, 0.55); ctx.fillRect(870, 668, 580, 52);
  const bt = P.bare(1300, 470, 300, '#4a3a30', 0.25, -0.05, 7, 0.8);
  P.foliage(bt, ['#3f3e2c', '#57553a', '#777250'], 0.25, { r: 26, dabs: 46, dab: 5, keep: 0.75 });
  for (let k = 0; k < 6; k++) { const [x, y] = bt[Math.floor(R() * bt.length)]; if (y > 360) continue; P.path([[x, y + 10], [x + P.G() * 3, 470]], 1.6, 1.2, '#4a3a30', 0.25, 0.7); } // aerial roots
  if (light === 'night') { boat(P, 940, 690, 1, 0.1, true); boat(P, 860, 660, 0.8, 0.15); }
  else { boat(P, 930, 700, 1, 0.1); }
  P.birds(5, 500, 160, 400, 100, '#2b2426');
}
for (const s of ['winter', 'spring', 'summer', 'autumn']) { PLACES[`coast-${s}`] = { look: LOOK[s], paint: (P, c) => coast(P, c, s) }; PLACES[`lake-${s}`] = { look: LOOK[s], paint: (P, c) => lake(P, c, s) }; }
for (const s of ['grishsho', 'borsha', 'shorot', 'hemonto', 'sheet', 'boshonto']) { PLACES[`ghat-${s}`] = { look: BENGAL_LOOK[s], paint: (P, c) => ghat(P, c, s) }; }
