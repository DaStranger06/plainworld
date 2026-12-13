// Night Owl's room: where things are, in room units (1000 x 700). The room itself is painted once
// (art/owl.js and art/owl-front.js, rendered by `npm run paint` into public/art/owl-*.webp); this
// file only says where the things you can tap and sit on are. The painting runs 200 units past
// each side so wide screens see more wall, never a black edge.

export const W = 1000;
export const H = 700;
/** The painted canvas: x from ART_X to ART_X + ART_W. */
export const ART_X = -200;
export const ART_W = 1400;
/** Walkable floor. The worker keeps y inside 430 to 690, so stay within that. */
export const FLOOR = { top: 446, bottom: 688, left: 24, right: 976 };
/** Where newcomers step in: the left edge of the room. */
export const ENTRY = { x: 30, y: 520 };
export const BAR = { x0: 600, x1: 976, top: 392, front: 482 };
/** The gramophone on its cabinet: tap it for the record crate. */
export const GRAMO = { x0: 456, x1: 612, y0: 258, y1: 446, horn: { x: 596, y: 276 }, plate: { x: 500, y: 350 } };
/** The round moon window. */
export const WINDOW = { x: 250, y: 205, r: 128 };
/** Paper lanterns on cords from the ceiling: r is the body's half-width. */
export const LANTERNS = [{ x: 420, y: 168, r: 34, cord: 26 }, { x: 650, y: 132, r: 22, cord: 26 }];
export const KETTLE = { x: 700, y: 356, spout: { x: 735, y: 340 } };
export const CAT = { x: 186, y: 332 };
export const BARISTA_HOME = 850;
export const TABLES = [{ x: 170, y: 560 }, { x: 430, y: 600 }, { x: 740, y: 585 }];
export const CANDLES = TABLES.map((t) => ({ x: t.x + 18, y: t.y - 32 }));
/** The woven mat: dance here while a record plays. */
export const RUG = { x: 430, y: 598, rx: 210, ry: 63 };

export const COLOURS = ['#ffb44d', '#ff7a5c', '#f49ac1', '#c9a0ff', '#ffe08a', '#ff9d4d', '#f3e6cf', '#a8c8ff'];
export const DRINKS = [
  { id: 'chai', name: 'Masala chai', fill: '#b07a45' },
  { id: 'espresso', name: 'Espresso', fill: '#3a1d10' },
  { id: 'latte', name: 'Latte', fill: '#c99a6b' },
  { id: 'cocoa', name: 'Hot chocolate', fill: '#5a2c1a' },
  { id: 'tea', name: 'Jasmine tea', fill: '#c9a24a' },
];

/** y is where the light floats when seated; base is the floor point it sits on. */
export type Seat = { x: number; y: number; base: number };
export const SEATS: Seat[] = [
  ...[655, 725, 795, 865].map((x) => ({ x, y: 446, base: 508 })),
  ...TABLES.flatMap((t) => [{ x: t.x - 58, y: t.y - 32, base: t.y + 2 }, { x: t.x + 58, y: t.y - 32, base: t.y + 2 }]),
];
export const OBSTACLES = [
  ...TABLES.map((t) => ({ x: t.x, y: t.y - 8, rx: 46, ry: 14 })),
  { x: 511, y: 446, rx: 60, ry: 8 },
];
