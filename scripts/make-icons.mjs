// Renders favicon.svg into the PNG/ICO icon set in /public. Run once after changing the logo.
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'node:fs';
const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8');
const png = (size) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
writeFileSync(new URL('../public/logo-512.png', import.meta.url), png(512));
writeFileSync(new URL('../public/icon-192.png', import.meta.url), png(192));
writeFileSync(new URL('../public/apple-touch-icon.png', import.meta.url), png(180));
// ICO container holding a single 32x32 PNG
const p32 = png(32);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6); header.writeUInt8(32, 7); header.writeUInt8(0, 8); header.writeUInt8(0, 9);
header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12); header.writeUInt32LE(p32.length, 14); header.writeUInt32LE(22, 18);
writeFileSync(new URL('../public/favicon.ico', import.meta.url), Buffer.concat([header, p32]));
console.log('icons written');
