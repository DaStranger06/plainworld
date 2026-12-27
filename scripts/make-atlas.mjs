#!/usr/bin/env node
// Cuts the maps for the Arcade game Atlas (src/data/games/atlas.json) from Natural Earth, which is public domain.
// Run it only when the maps change: node scripts/make-atlas.mjs
// Shapes are drawn once here, so the page needs no map library.
import { readFile, writeFile } from 'node:fs/promises';
import { geoAzimuthalEqualArea } from 'd3-geo';
import { mergeArcs } from 'topojson-client';
import { VIEWS, COUNTRIES } from '../src/data/games/atlas-views.ts';

const topo = JSON.parse(await readFile(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url)));
const all = topo.objects.countries.geometries.filter((g) => g.type);
const named = (n) => all.find((g) => g.properties.name === n);
const polys = (g) => (g.type === 'Polygon' ? [g.arcs] : g.arcs);

// ---------- Three changes, so the pieces match the borders used on UN maps ----------
// Crimea belongs to Ukraine (UN General Assembly resolution 68/262). Somaliland is part of Somalia and the north of
// Cyprus is part of Cyprus. Western Sahara reaches up to 27°40'N; the source gives most of it to Morocco (cut below).
const { transform: { scale: [kx, ky], translate: [tx, ty] } } = topo;
const arcs = topo.arcs.map((a) => { let x = 0, y = 0; return a.map(([dx, dy]) => [(x += dx) * kx + tx, (y += dy) * ky + ty]); });
const ringPts = (ring) => { const out = []; for (const i of ring) { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; out.push(...(out.length ? a.slice(1) : a)); } return out; };
const russia = named('Russia'), isCrimea = (p) => { const r = ringPts(p[0]), xs = r.map((q) => q[0]), ys = r.map((q) => q[1]); return Math.min(...xs) > 32 && Math.max(...xs) < 37 && Math.max(...ys) < 47 && Math.min(...ys) > 44; };
const crimea = polys(russia).filter(isCrimea);
if (crimea.length !== 1) throw new Error('Crimea not found in the source map');
russia.arcs = polys(russia).filter((p) => !isCrimea(p));
const merge = (...gs) => mergeArcs(topo, gs);
const shapes = new Map(all.map((g) => [g.properties.name, g]));
shapes.set('Ukraine', merge(named('Ukraine'), { type: 'MultiPolygon', arcs: crimea }));
shapes.set('Somalia', merge(named('Somalia'), named('Somaliland'))); shapes.delete('Somaliland');
shapes.set('Cyprus', merge(named('Cyprus'), named('N. Cyprus'))); shapes.delete('N. Cyprus');

// ---------- Drawing ----------
const area = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(s / 2); };
/** Douglas-Peucker on one shared border, so both neighbours keep exactly the same line. */
function thin(pts, tol) {
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const closed = pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1];
  const go = (a, b) => {
    let far = 0, at = -1; const [x1, y1] = pts[a], dx = pts[b][0] - x1, dy = pts[b][1] - y1, L = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) { const d = L ? Math.abs((pts[i][0] - x1) * dy - (pts[i][1] - y1) * dx) / L : Math.hypot(pts[i][0] - x1, pts[i][1] - y1); if (d > far) { far = d; at = i; } }
    if (far > tol) { keep[at] = 1; go(a, at); go(at, b); }
  };
  if (closed && pts.length > 4) { const m = pts.reduce((b, p, i) => (Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]) > Math.hypot(pts[b][0] - pts[0][0], pts[b][1] - pts[0][1]) ? i : b), 0); keep[m] = 1; go(0, m); go(m, pts.length - 1); } else go(0, pts.length - 1);
  return pts.filter((_, i) => keep[i]);
}
/** Keep the part of a ring on one side of a line: inside(p) tells the side, cross(a, b) gives the point on it. */
function cut(r, inside, cross) {
  const out = [];
  r.forEach((p, i) => { const q = r[(i + r.length - 1) % r.length]; if (inside(p) !== inside(q)) out.push(cross(q, p)); if (inside(p)) out.push(p); });
  return out;
}
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const frame = (r, w, h, m = 30) => [[0, -m, 1], [0, w + m, -1], [1, -m, 1], [1, h + m, -1]].reduce((s, [ax, at, sg]) => (s.length ? cut(s, (p) => (p[ax] - at) * sg >= 0, (a, b) => lerp(a, b, (at - a[ax]) / (b[ax] - a[ax]))) : s), r);
const path = (rings) => rings.map((r) => { let [x, y] = r[0].map(Math.round), d = `M${x} ${y}`, line = ''; for (const p of r.slice(1)) { const [a, b] = p.map(Math.round); if (a === x && b === y) continue; line += `${a - x < 0 || !line ? '' : ' '}${a - x}${b - y < 0 ? '' : ' '}${b - y}`; x = a; y = b; } return line ? `${d}l${line}z` : ''; }).join('');

const NORTH = 27 + 40 / 60; // the northern border of Western Sahara
const out = {};
for (const v of VIEWS) {
  const W = 1000, proj = geoAzimuthalEqualArea().rotate([-v.centre[0], -v.centre[1]]).scale(1).translate([0, 0]);
  const [w, s, e, n] = v.box, edge = [];
  for (let k = 0; k <= 20; k++) edge.push([w + ((e - w) * k) / 20, s], [w + ((e - w) * k) / 20, n], [w, s + ((n - s) * k) / 20], [e, s + ((n - s) * k) / 20]);
  const P = edge.map((p) => proj(p)), x0 = Math.min(...P.map((p) => p[0])), x1 = Math.max(...P.map((p) => p[0])), y0 = Math.min(...P.map((p) => p[1])), y1 = Math.max(...P.map((p) => p[1]));
  const K = W / (x1 - x0), H = Math.round((y1 - y0) * K);
  proj.scale(K).translate([-x0 * K, -y0 * K]);
  const flat = arcs.map((a) => thin(a.map((p) => [...proj(p), p[1]]), 1.6)); // third number: latitude, for the cut above
  const rings = (g) => polys(g).flatMap((p) => p.map((ring) => { const o = []; for (const i of ring) { const a = i < 0 ? flat[~i].slice().reverse() : flat[i]; o.push(...(o.length ? a.slice(1) : a)); } return o.slice(0, -1); }));
  const split = (rs, up) => rs.map((r) => cut(r, (p) => (p[2] >= NORTH) === up, (a, b) => lerp(a, b, (NORTH - a[2]) / (b[2] - a[2])))).filter((r) => r.length > 2);
  const big = (rs, min) => { const s = rs.map((r) => [area(r), r]).sort((a, b) => b[0] - a[0]); return s.filter(([a, r], i) => r.length > 2 && (i === 0 || a > min)).map(([, r]) => r); };
  const pieces = [], rest = [];
  for (const [name, g] of shapes) {
    if (name === 'Antarctica') continue;
    let rs = rings(g);
    if (name === 'Morocco') { rest.push(...split(rs, false)); rs = split(rs, true); }
    const c = COUNTRIES[name], mine = c && c.view === v.id;
    if (!mine) { rest.push(...rs); continue; }
    // Far-off islands and overseas land would make a piece you cannot hold (France with Guiana): keep what is in the frame.
    const inside = rs.map((r) => frame(r, W, H, 0)).filter((r) => r.length > 2), keep = big(inside, 6);
    const p = keep.flat(), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), bx = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round);
    pieces.push({ id: g.id ?? named(name).id, name: c.name ?? name, capital: c.capital, box: bx, d: path(keep), size: keep.reduce((t, r) => t + area(r), 0), rings: keep, arcs: new Set(polys(g).flat(2).map((i) => (i < 0 ? ~i : i))) });
  }
  // Too small to pick up with a thumb: plain land.
  const tiny = pieces.filter((p) => Math.max(p.box[2] - p.box[0], p.box[3] - p.box[1]) < 40 || p.size < 500);
  if (tiny.length) console.log(`  ${v.id}: too small to hold: ${tiny.map((p) => p.name).join(', ')}`);
  rest.push(...tiny.flatMap((p) => p.rings));
  const kept = pieces.filter((p) => !tiny.includes(p)).sort((a, b) => b.size - a.size);
  // Colours: four are always enough so that no two neighbours are alike.
  const next = kept.map((p) => kept.filter((q) => q !== p && [...p.arcs].some((a) => q.arcs.has(a))));
  const order = kept.map((_, i) => i).sort((a, b) => next[b].length - next[a].length);
  const paint = (k) => k === order.length || [0, 1, 2, 3].map((t) => (t + k) % 4).some((t) => { const p = kept[order[k]]; if (next[order[k]].some((q) => q.tone === t)) return false; p.tone = t; if (paint(k + 1)) return true; delete p.tone; return false; });
  if (!paint(0)) throw new Error(`${v.id}: could not colour the map`);
  const around = path(big(rest.map((r) => frame(r, W, H)).filter((r) => r.length > 2), 6));
  out[v.id] = { id: v.id, name: v.name, w: W, h: H, k: +K.toFixed(3), x: +(-x0 * K).toFixed(2), y: +(-y0 * K).toFixed(2), centre: v.centre, dock: v.dock, around, pieces: kept.map(({ id, name, capital, box, tone, d }) => ({ id, name, capital, box, tone, d })) };
  console.log(`${v.id}: ${kept.length} pieces, ${W}x${H}, ${Math.round(JSON.stringify(out[v.id]).length / 1024)} KB`);
}
const missing = Object.keys(COUNTRIES).filter((n) => !shapes.has(n)); if (missing.length) throw new Error(`Not in the source map: ${missing}`);
await writeFile(new URL('../src/data/games/atlas.json', import.meta.url), JSON.stringify(out) + '\n');
