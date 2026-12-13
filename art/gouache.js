// Gouache painter for the home scenes (art/places.js). Original art: no photo or painting is traced or copied.
// Every scene is described once and painted under three lights (day, golden hour, night), so the
// night version is the same place, not a different picture. Coordinates are 1440 x 720 (canvas is 2x).
// Brush dabs give the gouache texture; a Kuwahara filter and paper grain finish it.

const TAU = Math.PI * 2;
const hash = (x, y, s) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, s, o = 5) { let t = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { t += a * vnoise(x * f, y * f, s + i * 17); n += a; f *= 2.03; a *= 0.5; } return t / n; }
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255)).join(',')},${a})`;

// The three lights. amb multiplies every colour, lift keeps night from going to pure black, haze is the air colour
// far things fade into. Night is a warm plum dark, not blue.
const LIGHTS = {
  day: { amb: [1, 1, 1], lift: [0, 0, 0], hazeK: 1, win: 0, sun: 1 },
  golden: { amb: [1.04, 0.9, 0.78], lift: [0.03, 0.0, 0.0], hazeK: 1.1, win: 0.55, sun: 0.7 },
  night: { amb: [0.27, 0.26, 0.34], lift: [0.03, 0.025, 0.045], hazeK: 0.9, win: 1, sun: 0 },
};

function gouache(ctx, seed, light, look) {
  const L = LIGHTS[light];
  let s = seed >>> 0;
  const R = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const G = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
  const haze = hex(look.haze[light]);
  // A colour as it looks in this light, at this depth (0 near, 1 far).
  const C = (h, depth = 0, a = 1) => {
    let c = typeof h === 'string' ? hex(h) : h;
    c = c.map((v, i) => v * L.amb[i] + L.lift[i]);
    return css(mixc(c, haze, Math.min(1, depth * depth * 0.85 * L.hazeK)), a);
  };
  const Craw = (h, depth = 0) => { let c = hex(h).map((v, i) => v * L.amb[i] + L.lift[i]); return mixc(c, haze, Math.min(1, depth * depth * 0.85 * L.hazeK)); };

  const api = {
    R, G, L, light, C, fbm,
    // Sky: a soft vertical gradient with faint painted cloud bands.
    sky(stops, clouds = 6) {
      const g = ctx.createLinearGradient(0, 0, 0, 720);
      for (const [t, c] of stops[light]) g.addColorStop(t, c);
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1440, 720);
      const cc = look.cloud[light];
      for (let k = 0; k < clouds; k++) {
        const cy = 60 + R() * 300, cx = R() * 1600 - 80, w = 260 + R() * 420, h = 18 + R() * 30;
        for (let i = 0; i < 90; i++) {
          const x = cx + (R() - 0.5) * w, y = cy + G() * h * 0.5;
          const e = 1 - Math.abs((x - cx) / (w / 2));
          ctx.fillStyle = css(hex(cc), 0.05 + 0.07 * e);
          ctx.beginPath(); ctx.ellipse(x, y, 30 + R() * 60, 6 + R() * 12, G() * 0.05, 0, TAU); ctx.fill();
        }
      }
    },
    // A glow in the sky (the sun near the horizon at golden hour, or the town light at night).
    glow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(hex(col), a)); g.addColorStop(1, css(hex(col), 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); },
    // A ridge line: y at each x, from layered noise.
    ridge(y0, amp, f, sd, sharp = 0) { return (x) => { let n = fbm(x * f, 0.5, sd, 5); if (sharp) n = 1 - Math.abs(n * 2 - 1); return y0 - n * amp; }; },
    // Fill the land under a ridge with a vertical gradient, a broken painted edge, then brush texture.
    land(top, bottom, cTop, cBot, depth, tex = {}) {
      ctx.beginPath(); ctx.moveTo(-10, bottom);
      for (let x = -10; x <= 1450; x += 3) ctx.lineTo(x, top(x) + (fbm(x * 0.08, 3, 99) - 0.5) * 2.2);
      ctx.lineTo(1450, bottom); ctx.closePath();
      const g = ctx.createLinearGradient(0, 300, 0, bottom); g.addColorStop(0, C(cTop, depth)); g.addColorStop(1, C(cBot, depth)); ctx.fillStyle = g; ctx.fill();
      // A darker, broken rim along the top edge, as when gouache pools at the edge of a stroke.
      for (let x = 0; x < 1440; x += 2) { if (fbm(x * 0.02, 1, 7) < 0.45) continue; ctx.fillStyle = C(tex.rim || cBot, depth, 0.35); ctx.fillRect(x, top(x) - 0.5, 2.2, 1.6); }
      const n = tex.n ?? 900;
      for (let i = 0; i < n; i++) {
        const x = R() * 1440; const yt = top(x); const y = yt + Math.pow(R(), tex.bias ?? 1) * (bottom - yt);
        const t = (y - yt) / Math.max(1, bottom - yt);
        const base = tex.cols ? tex.cols[Math.floor(R() * tex.cols.length)] : (t < 0.5 ? cTop : cBot);
        const sz = (tex.size ?? 10) * (0.5 + R()) * (0.6 + t * 0.8);
        ctx.fillStyle = C(base, depth, (tex.a ?? 0.22) * (0.6 + R() * 0.8));
        ctx.beginPath(); ctx.ellipse(x, y, sz, sz * (tex.flat ?? 0.28), (tex.ang ?? 0) + G() * 0.12, 0, TAU); ctx.fill();
      }
    },
    // Short upright strokes for grass, stubble or paddy.
    blades(top, bottom, n, cols, depth, h0, h1, lean = 0.15, w = 1.2) {
      ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const x = R() * 1440, yt = top(x); const t = Math.pow(R(), 0.7); const y = yt + t * (bottom - yt);
        const h = (h0 + R() * (h1 - h0)) * (0.4 + t); const l = lean + G() * 0.18;
        ctx.strokeStyle = C(cols[Math.floor(R() * cols.length)], depth, 0.55 + R() * 0.4); ctx.lineWidth = w * (0.5 + t);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l * h * 0.3, y - h * 0.6, x + l * h, y - h); ctx.stroke();
      }
    },
    // A branch: tapered, slightly wavering, then two or three children. Gives believable bare trees.
    branch(x, y, len, ang, w, depth, col, d, spread = 0.55, droop = 0) {
      const steps = Math.max(3, Math.round(len / 5)); let px = x, py = y, a = ang;
      ctx.strokeStyle = C(col, d); ctx.lineCap = 'round';
      for (let i = 1; i <= steps; i++) {
        a += G() * 0.07 + droop * 0.01 + (-Math.PI / 2 - a) * (w > 9 ? 0.03 : 0.006); const nx = px + Math.cos(a) * len / steps, ny = py + Math.sin(a) * len / steps;
        ctx.lineWidth = Math.max(0.35, w * (1 - (i / steps) * 0.35)); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke(); px = nx; py = ny;
      }
      if (depth <= 0 || w < 0.4) return [[px, py]];
      const kids = R() < 0.35 ? 3 : 2; let tips = [];
      for (let k = 0; k < kids; k++) {
        const na = a + (k - (kids - 1) / 2) * spread * (0.7 + R() * 0.6) + G() * 0.15;
        tips = tips.concat(api.branch(px, py, len * (0.66 + R() * 0.16), na, w * 0.64, depth - 1, col, d, spread, droop));
      }
      return tips;
    },
    // Bare tree (winter oak, ash, shimul before the leaves).
    bare(x, y, h, col, d, lean = 0, depthN = 7, spread = 0.55) {
      const tips = api.branch(x, y, h * 0.3, -Math.PI / 2 + lean, h * 0.085, depthN, col, d, spread);
      // fine twigs at the crown
      ctx.strokeStyle = C(col, d, 0.45); ctx.lineWidth = 0.45;
      for (const [tx, ty] of tips) for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + G() * 0.9, l = 5 + R() * 10; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * l * 0.5 + G(), ty + Math.sin(a) * l * 0.5, tx + Math.cos(a) * l, ty + Math.sin(a) * l); ctx.stroke(); }
      return tips;
    },
    // Leafy crown: clumps of dabs, lit from the light side (lx: -1 left, 1 right), darker underneath.
    crown(cx, cy, rx, ry, cols, d, opt = {}) {
      const [dark, mid, lit] = cols; const lx = opt.lx ?? 0.6; const clumps = opt.clumps ?? 9; const dabs = opt.dabs ?? 160;
      for (let k = 0; k < clumps; k++) {
        const a = R() * TAU, r = Math.sqrt(R()) * 0.75;
        const kx = cx + Math.cos(a) * rx * r, ky = cy + Math.sin(a) * ry * r * 0.85, kr = (rx + ry) * (0.22 + R() * 0.14);
        for (let i = 0; i < dabs; i++) {
          const b = R() * TAU, q = Math.sqrt(R());
          const px = kx + Math.cos(b) * kr * q, py = ky + Math.sin(b) * kr * q * 0.8;
          const shade = ((px - kx) / kr) * lx * 0.5 - (py - ky) / kr * 0.6 + G() * 0.35;
          const c = shade > 0.35 ? lit : shade > -0.25 ? mid : dark;
          const sz = (opt.dab ?? 5) * (0.6 + R() * 0.9);
          ctx.fillStyle = C(c, d, 0.5 + R() * 0.4); ctx.beginPath(); ctx.ellipse(px, py, sz, sz * 0.6, R() * TAU, 0, TAU); ctx.fill();
        }
      }
    },
    // Foliage that grows on the branch tips, so leaves and branches always agree.
    foliage(tips, cols, d, opt = {}) {
      const [dark, mid, lit] = cols; const r0 = opt.r ?? 26, n = opt.dabs ?? 40, keep = opt.keep ?? 0.55;
      const pts = tips.filter(() => R() < keep);
      for (const pass of [0, 1, 2]) for (const [tx, ty] of pts) {
        const r = r0 * (0.7 + R() * 0.6);
        for (let i = 0; i < n / 3; i++) {
          const b = R() * TAU, q = Math.sqrt(R()); const x = tx + Math.cos(b) * r * q, y = ty + Math.sin(b) * r * q * 0.8 + (pass === 0 ? r * 0.25 : pass === 2 ? -r * 0.2 : 0);
          ctx.fillStyle = C(pass === 0 ? dark : pass === 1 ? mid : lit, d, pass === 2 ? 0.55 : 0.75); const sz = (opt.dab ?? 5) * (0.6 + R() * 0.8);
          if (pass === 2 && (x - tx) * (opt.lx ?? -1) < -r * 0.2) continue;
          ctx.beginPath(); ctx.ellipse(x, y, sz, sz * 0.62, R() * TAU, 0, TAU); ctx.fill();
        }
      }
    },
    // Flowers/blossom dots on a crown or field.
    dots(cx, cy, rx, ry, n, cols, d, r0 = 1.5, r1 = 3.5) { for (let i = 0; i < n; i++) { const a = R() * TAU, q = Math.sqrt(R()); ctx.fillStyle = C(cols[Math.floor(R() * cols.length)], d, 0.75 + R() * 0.25); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, r0 + R() * (r1 - r0), 0, TAU); ctx.fill(); } },
    // Painted polygon with a slightly wobbly edge.
    poly(pts, col, d, a = 1) { ctx.fillStyle = C(col, d, a); ctx.beginPath(); pts.forEach(([x, y], i) => { const jx = x + G() * 0.4, jy = y + G() * 0.4; i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy); }); ctx.closePath(); ctx.fill(); },
    // A lit window: dark by day, warm at golden hour and night, with a soft spill.
    window(x, y, w, h, d) {
      const on = L.win;
      ctx.fillStyle = on ? css(mixc(Craw('#3a3036', d), hex('#f3c06e'), on * 0.95)) : C('#3a3036', d); ctx.fillRect(x, y, w, h);
      if (on) { const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w * 2.2); g.addColorStop(0, css(hex('#f0a85a'), 0.16 * on)); g.addColorStop(1, css(hex('#f0a85a'), 0)); ctx.fillStyle = g; ctx.fillRect(x - w * 2.2, y - w * 2.2, w * 5.4, w * 5.4); }
      ctx.fillStyle = C('#2a2228', d, 0.8); ctx.fillRect(x + w / 2 - 0.5, y, 1, h); ctx.fillRect(x, y + h / 2 - 0.5, w, 1);
    },
    // Chimney smoke or mist: a soft curling column of dabs.
    smoke(x, y, h, col, a = 0.12, drift = 1) { for (let i = 0; i < 70; i++) { const t = i / 70; const px = x + Math.sin(t * 5) * 6 * t + t * t * 90 * drift + G() * 3 * t, py = y - t * h; ctx.fillStyle = C(col, 0.3, a * (1 - t)); ctx.beginPath(); ctx.ellipse(px, py, 4 + t * 26, 3 + t * 12, 0.3, 0, TAU); ctx.fill(); } },
    // A curve as a tapered stroke (lanes, rivers, rims).
    path(pts, w0, w1, col, d, a = 1) { const n = pts.length; ctx.strokeStyle = C(col, d, a); ctx.lineCap = 'round'; for (let i = 1; i < n; i++) { ctx.lineWidth = w0 + (w1 - w0) * (i / n); ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); } },
    spline(pts, steps = 20) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (let s2 = 0; s2 < steps; s2++) { const t = s2 / steps, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); } } out.push(pts[pts.length - 1]); return out; },
    // Fill between two curves (a lane, a river).
    ribbon(left, right, col, d, a = 1) { ctx.fillStyle = C(col, d, a); ctx.beginPath(); left.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]); ctx.closePath(); ctx.fill(); },
    birds(n, x0, y0, w, h, col) { if (light === 'night') return; ctx.strokeStyle = C(col, 0.4, 0.8); ctx.lineWidth = 1.2; for (let i = 0; i < n; i++) { const x = x0 + R() * w, y = y0 + R() * h, s = 3 + R() * 4; ctx.beginPath(); ctx.moveTo(x - s, y - s * 0.3); ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.6, x, y); ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.6, x + s, y - s * 0.4); ctx.stroke(); } },
    // Water: reflects the sky colour, broken by light streaks.
    water(top, bottom, d, opt = {}) {
      const sk = look.water[light]; const g = ctx.createLinearGradient(0, top, 0, bottom); g.addColorStop(0, css(hex(sk[0]))); g.addColorStop(1, css(hex(sk[1]))); ctx.fillStyle = g; ctx.fillRect(0, top, 1440, bottom - top);
      for (let i = 0; i < (opt.n ?? 500); i++) { const y = top + Math.pow(R(), 1.4) * (bottom - top), x = R() * 1440, w = 6 + R() * 40 * (1 + (y - top) / (bottom - top)); ctx.fillStyle = css(hex(R() < 0.5 ? sk[2] : sk[1]), 0.25 + R() * 0.3); ctx.fillRect(x, y, w, 0.9 + R()); }
    },
  };
  return api;
}

// Finish: Kuwahara filter (soft painterly flats with crisp edges), then paper grain. Runs on device pixels.
function finish(ctx, radius = 3, grain = 0.05) {
  const { width: W, height: H } = ctx.canvas; const img = ctx.getImageData(0, 0, W, H), d = img.data;
  const N = (W + 1) * (H + 1); const sr = new Float64Array(N), sg = new Float64Array(N), sb = new Float64Array(N), sl = new Float64Array(N);
  for (let y = 0; y < H; y++) { let ar = 0, ag = 0, ab = 0, al = 0; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; const r = d[i], g = d[i + 1], b = d[i + 2]; const l = 0.3 * r + 0.59 * g + 0.11 * b; ar += r; ag += g; ab += b; al += l * l; const o = (y + 1) * (W + 1) + x + 1, u = y * (W + 1) + x + 1; sr[o] = sr[u] + ar; sg[o] = sg[u] + ag; sb[o] = sb[u] + ab; sl[o] = sl[u] + al; } }
  const lum = new Float32Array(W * H); for (let i = 0; i < W * H; i++) lum[i] = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
  const sm = new Float64Array(N); for (let y = 0; y < H; y++) { let a = 0; for (let x = 0; x < W; x++) { a += lum[y * W + x]; sm[(y + 1) * (W + 1) + x + 1] = sm[y * (W + 1) + x + 1] + a; } }
  const box = (S, x0, y0, x1, y1) => S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0];
  const out = new Uint8ClampedArray(d.length); const r = radius;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let best = 1e18, br = 0, bg = 0, bb = 0;
    for (let q = 0; q < 4; q++) {
      const x0 = Math.max(0, q & 1 ? x : x - r), x1 = Math.min(W, (q & 1 ? x + r : x) + 1), y0 = Math.max(0, q & 2 ? y : y - r), y1 = Math.min(H, (q & 2 ? y + r : y) + 1);
      const n = (x1 - x0) * (y1 - y0); const m = box(sm, x0, y0, x1, y1) / n; const v = box(sl, x0, y0, x1, y1) / n - m * m;
      if (v < best) { best = v; br = box(sr, x0, y0, x1, y1) / n; bg = box(sg, x0, y0, x1, y1) / n; bb = box(sb, x0, y0, x1, y1) / n; }
    }
    const i = (y * W + x) * 4;
    const pg = 1 + (fbm(x * 0.012, y * 0.012, 5, 4) - 0.5) * grain * 1.6 + (hash(x, y, 3) - 0.5) * grain * 0.5;
    out[i] = br * pg; out[i + 1] = bg * pg; out[i + 2] = bb * pg; out[i + 3] = 255;
  }
  img.data.set(out); ctx.putImageData(img, 0, 0);
}
