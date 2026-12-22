// Night Owl's room: where things are, in room units (1000 x 700). The room itself is painted once
// (art/owl.js and art/owl-front.js, rendered by `npm run paint` into public/art/owl-*.webp); this
// file only says where the things you can tap and sit on are. The painting runs 200 units past
// each side so wide screens see more wall, never a black edge.

export const W = 1000;
export const H = 700;
/** The painted canvas: x from ART_X to ART_X + ART_W. */
export const ART_X = -200;
export const ART_W = 1400;
/** Change this whenever the painting changes, or returning visitors see the old picture under the new tap areas. */
export const ART_V = '?v=7';
/** Walkable floor. The worker keeps y inside 430 to 690, so stay within that. */
export const FLOOR = { top: 446, bottom: 688, left: 24, right: 976 };
/** Where newcomers step in: the left edge of the room. */
export const ENTRY = { x: 30, y: 520 };
export const BAR = { x0: 600, x1: 976, top: 392, front: 482 };
/** The gramophone on its cabinet: tap it for the record crate. */
export const GRAMO = { x0: 456, x1: 612, y0: 258, y1: 446, horn: { x: 596, y: 276 }, plate: { x: 500, y: 350 } };
/** The window: rain over the city, blinds half down. x/y is its centre (for hints). */
export const WINDOW = { x: 250, y: 205, x0: 124, y0: 72, x1: 376, y1: 330 };
/** The house band's instruments, left to right along the wall. Tap one to sit in and play it. x/y is where its notes rise from. */
export const BAND = {
  sax: { x: -14, y: 312, x0: -60, x1: 26, y0: 290, y1: 446 },
  bass: { x: 66, y: 300, x0: 26, x1: 122, y0: 160, y1: 446 },
  piano: { x: 324, y: 356, x0: 254, x1: 392, y0: 344, y1: 456 },
  brushes: { x: 422, y: 384, x0: 392, x1: 452, y0: 352, y1: 456 },
} as const;
/** The foot of the upright bass; it leans 0.16 rad to the left (art/owl.js). */
export const BASS_FOOT = { x: 76, y: 416 };
/** Pendant lamps over the counter (they swing and dim when tapped). */
export const PENDANTS = [{ x: 700, y: 168 }, { x: 880, y: 168 }];
export const KETTLE = { x: 700, y: 356, spout: { x: 735, y: 340 } };
export const CAT = { x: 186, y: 332 };
export const BARISTA_HOME = 850;
export const TABLES = [{ x: 170, y: 560 }, { x: 430, y: 600 }, { x: 740, y: 585 }];
/** A small shaded lamp on each table. */
export const CANDLES = TABLES.map((t) => ({ x: t.x + 18, y: t.y - 32 }));
/** The woven mat: dance here while a record plays. */
export const RUG = { x: 430, y: 598, rx: 210, ry: 63 };

export const COLOURS = ['#ffb44d', '#ff7a5c', '#f49ac1', '#c9a0ff', '#ffe08a', '#ff9d4d', '#f3e6cf', '#a8c8ff'];
export const COLOUR_NAMES = ['Amber', 'Coral', 'Pink', 'Violet', 'Yellow', 'Orange', 'Cream', 'Blue'];
export const DRINKS = [
  { id: 'chai', name: 'Masala chai', fill: '#b07a45' },
  { id: 'espresso', name: 'Espresso', fill: '#3a1d10' },
  { id: 'latte', name: 'Latte', fill: '#c99a6b' },
  { id: 'cocoa', name: 'Hot chocolate', fill: '#5a2c1a' },
  { id: 'tea', name: 'Jasmine tea', fill: '#c9a24a' },
];

/** y is just below a seated visitor's head; base is the floor point the seat stands on. */
export type Seat = { x: number; y: number; base: number };
export const SEATS: Seat[] = [
  ...[655, 725, 795, 865].map((x) => ({ x, y: 446, base: 508 })),
  ...TABLES.flatMap((t) => [{ x: t.x - 58, y: t.y - 40, base: t.y + 2 }, { x: t.x + 58, y: t.y - 40, base: t.y + 2 }]),
];
export const OBSTACLES = [
  ...TABLES.map((t) => ({ x: t.x, y: t.y - 8, rx: 46, ry: 14 })),
  { x: 511, y: 446, rx: 60, ry: 8 },
  { x: 324, y: 450, rx: 74, ry: 16 },
];
