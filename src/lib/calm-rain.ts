// Rain streaks for a window. Each layer is one tile of streaks repeated along the direction of
// fall, so moving the layer by exactly one tile (see the fall-far / fall-near keyframes on
// /calm/) loops with no visible jump. A seeded random keeps every build identical.
export function rainPaths(x: number, y: number, w: number, h: number, seed = 7) {
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const layer = (count: number, tileH: number, drift: number, len: number) => {
    const n = Math.max(4, Math.round((count * w) / 300));
    const base = Array.from({ length: n }, () => [x + rand() * (w + drift * 8), rand() * tileH, len * (0.7 + rand() * 0.6)]);
    const d: string[] = [];
    for (let k = -3; k <= Math.ceil(h / tileH) + 1; k++) for (const [bx, by, l] of base) {
      d.push(`M${(bx - drift * k).toFixed(1)} ${(y + by + tileH * k).toFixed(1)}l${((-drift / tileH) * l).toFixed(1)} ${l.toFixed(1)}`);
    }
    return d.join('');
  };
  return { far: layer(26, 60, 8, 12), near: layer(12, 110, 18, 26) };
}
