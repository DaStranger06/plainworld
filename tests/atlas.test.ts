import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { geoAzimuthalEqualArea } from 'd3-geo';
import { VIEWS, COUNTRIES } from '../src/data/games/atlas-views.ts';
const { reach, dockAt, unproject, wayTo, missText, about, dealMap, clearMap } = await import('../src/lib/games/atlas.ts');
const { saw, seenIn } = await import('../src/lib/games/common.ts');
const maps = Object.values(JSON.parse(readFileSync(new URL('../src/data/games/atlas.json', import.meta.url), 'utf8'))) as any[];
const pieces = maps.flatMap((m) => m.pieces.map((p: any) => ({ m, p })));
const find = (name: string) => pieces.find((x) => x.p.name === name)!;

test('the maps hold more than 100 countries, each asked once, and none that the list does not name', () => {
  assert.equal(maps.length, VIEWS.length);
  assert.ok(pieces.length > 100, String(pieces.length));
  assert.equal(new Set(pieces.map((x) => x.p.id)).size, pieces.length);
  const names = new Set(Object.entries(COUNTRIES).map(([n, c]) => c.name ?? n));
  for (const { p } of pieces) assert.ok(names.has(p.name), p.name);
});
test('disputed places are never asked', () => { for (const n of ['Israel', 'Palestine', 'Kosovo', 'Taiwan', 'W. Sahara', 'Western Sahara', 'Somaliland', 'N. Cyprus']) assert.ok(!find(n), n); });
test('Ukraine includes Crimea, and Morocco stops at 27°40′N', () => {
  const at = (name: string, lon: number, lat: number) => { const { m, p } = find(name), pr = geoAzimuthalEqualArea().rotate([-m.centre[0], -m.centre[1]]).scale(m.k).translate([m.x, m.y]); const [x, y] = pr([lon, lat])!; return { x, y, box: p.box }; };
  const c = at('Ukraine', 34.1, 44.5); assert.ok(c.y < c.box[3] + 2, 'south coast of Crimea is inside the piece');
  const w = at('Morocco', -11, 27.6667); assert.ok(Math.abs(w.y - w.box[3]) < 12, `${w.y} ${w.box[3]}`);
});
test('no two neighbours have the same colour', async () => {
  const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url), 'utf8')), { neighbors } = await import('topojson-client');
  const g = topo.objects.countries.geometries, near = neighbors(g), tone = new Map(pieces.map((x) => [x.p.id, x]));
  g.forEach((a: any, i: number) => near[i].forEach((j: number) => { const p = tone.get(a.id), q = tone.get(g[j].id); if (p && q && p !== q && p.m === q.m) assert.notEqual(p.p.tone, q.p.tone, `${p.p.name} and ${q.p.name}`); }));
});
test('every piece waits whole on the map and out of its own reach', () => {
  for (const { m, p } of pieces) {
    const [dx, dy] = dockAt(m, p); assert.ok(Math.hypot(dx, dy) > reach(p, true) + 20, `${p.name} waits on its answer`);
    assert.ok(p.box[0] + dx >= 0 && p.box[2] + dx <= m.w && p.box[1] + dy >= 0 && p.box[3] + dy <= m.h, `${p.name} waits off the map`);
  }
});
test('a map point turns back into the right longitude and latitude', () => {
  for (const m of maps) { const pr = geoAzimuthalEqualArea().rotate([-m.centre[0], -m.centre[1]]).scale(m.k).translate([m.x, m.y]); for (const q of [[50, 60], [500, 300], [940, 500]]) { const [lo, la] = pr.invert!(q as [number, number])!, [a, b] = unproject(m, q[0], q[1]); assert.ok(Math.abs(((a * 180) / Math.PI - lo + 540) % 360 - 180) < 1e-3 && Math.abs((b * 180) / Math.PI - la) < 1e-3, m.id); } }
});
test('a miss says how far and which way to go', () => {
  const { m, p } = find('Chad');
  assert.equal(wayTo(m, p, 0, -200).way, 'south'); assert.equal(wayTo(m, p, 200, 0).way, 'west'); assert.equal(wayTo(m, p, -150, -150).way, 'south-east');
  const km = wayTo(m, p, 0, -200).km; assert.ok(Math.abs(km - (200 / m.k) * 6371) < km * 0.05, String(km));
  assert.match(missText(m, p, 0, -200), /^Chad is about [\d,]+ km further south\.$/);
});
test('capitals read as sentences', () => { assert.equal(about(find('Kenya').p), 'Kenya. Capital: Nairobi.'); assert.match(about(find('South Africa').p), /Capitals: Pretoria, /); assert.equal(about(find('Indonesia').p), 'Indonesia.'); });
test('a round opens with the biggest piece, never repeats a placed one, and a map can be taken apart alone', () => {
  const [a, b] = maps; const seen = new Set<string>();
  for (let k = 0; k < 20; k++) { const r = dealMap(a); if (!r.length) break; if (!k) assert.equal(r[0].name, 'Brazil'); for (const p of r) { assert.ok(!seen.has(p.id)); seen.add(p.id); saw('atlas', p.id); } }
  assert.equal(seen.size, a.pieces.length); assert.equal(dealMap(a).length, 0);
  saw('atlas', b.pieces[0].id); clearMap(a); assert.equal(dealMap(a).length, 6); assert.deepEqual(seenIn('atlas'), [b.pieces[0].id]);
});
