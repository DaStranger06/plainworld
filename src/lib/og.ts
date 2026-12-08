import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const font = (w: number) => readFileSync(require.resolve(`@fontsource/inter/files/inter-latin-${w}-normal.woff`));
const fonts = [
  { name: 'Inter', data: font(400), weight: 400 as const, style: 'normal' as const },
  { name: 'Inter', data: font(800), weight: 800 as const, style: 'normal' as const },
];

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({ type, props: { style, children } });

export async function ogPng(opts: { kicker: string; title: string; footer: string }): Promise<Buffer> {
  const size = opts.title.length > 80 ? 56 : opts.title.length > 50 ? 64 : 76;
  const tree = h(
    'div',
    { width: 1200, height: 630, position: 'relative', display: 'flex', flexDirection: 'column', paddingLeft: 72, background: '#1d1b26', color: '#ffffff', fontFamily: 'Inter' },
    [
      h('div', { display: 'flex', marginTop: 60, fontSize: 28, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', color: '#ff8a65' }, opts.kicker),
      h('div', { display: 'flex', marginTop: 48, width: 1056, fontSize: size, fontWeight: 800, lineHeight: 1.12, letterSpacing: -1 }, opts.title),
      h('div', { display: 'flex', position: 'absolute', left: 72, bottom: 56, width: 1056, fontSize: 30, color: '#d9d5cf', borderTop: '4px solid #ff5b35', paddingTop: 24 }, `Plainworld   ·   ${opts.footer}`),
    ],
  );
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
