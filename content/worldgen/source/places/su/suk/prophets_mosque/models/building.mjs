/**
 * The Prophet's Mosque (Al-Masjid an-Nabawi), Medina, from outside: the great rectangle of the King Fahd
 * expansion with its striped arches and projecting portals, its flat white roof with the twenty-seven
 * sliding domes, the six tall minarets and the two of the first Saudi expansion, and on the south side
 * the Ottoman hall with the Green Dome, the silver dome, the Ra'isiyya and Bab as-Salam minarets. The
 * first rows of the great umbrellas stand open along the walls.
 *
 * Frame (footprint.json): +X is east, +Z is south; Y = 0 is the levelled plaza. One recipe draws four
 * levels: 0 skyline (its own short function), 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.88 },
  trim: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'stone_marble', roughness: 0.75 },
  green: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.5 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.38, metallic: 0.5 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
  canvas: { slot: 'trim', graph: 'fabric_canvas', roughness: 0.9 },
};

const WALL = rgb('d9bda4'),
  PLINTH = rgb('a98a78'),
  PINK = rgb('d3ac95'),
  CREAM = rgb('efe4d2'),
  PALE = rgb('f5efe4'),
  SHADE = rgb('b9a794'),
  STRIPE = rgb('7f8890'),
  BAND = rgb('8b98a0'),
  ROOF = rgb('eeebe4'),
  FLOOR = rgb('d8d2c7'),
  DOME = rgb('eee5d3'),
  LEAD = rgb('dfe6ea'),
  SILVER = rgb('dbe0e4'),
  GREEN = rgb('256a45'),
  TILE = rgb('2f7a63'),
  DEEP = rgb('1f4f3d'),
  GOLD = rgb('dba53a'),
  BRONZE = rgb('6e5226'),
  DARK = rgb('2f2b28'),
  CANVAS = rgb('eee6d6'),
  TURQUOISE = rgb('8fc3c9');

const TOP = 13.4, // the parapet
  DECK = 12.3; // the roof

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
const xz = (p) => [p[0], p[2]];
const sides = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};
const square = ([x, z], h) => [[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]];
/** A regular polygon whose flats stand a from the centre, a flat facing each axis. */
const poly = ([x, z], a, n) => {
  const r = a / Math.cos(Math.PI / n);
  return Array.from({ length: n }, (_, i) => {
    const t = Math.PI / n + (i / n) * 2 * Math.PI;
    return [x + r * Math.cos(t), z + r * Math.sin(t)];
  });
};
/** A solid of revolution given by the distance of its flats, [y, a]. */
const turned = (out, slot, at, rings, n, color, more = {}) =>
  lathe(out, slot, at, rings.map(([y, a]) => [y, a / Math.cos(Math.PI / n), a / Math.cos(Math.PI / n)]), n, color, { rotation: Math.PI / n, ...more });

function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.2, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
function reveal(out, slot, F, a, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...a[i], dB), F.P(...a[i + 1], dB), F.P(...a[i + 1], dA), color);
}
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** The two-coloured voussoirs round an arch: alternate grey stones on a cream ring. */
function voussoirs(out, F, o, steps, width, d, all) {
  const a = arch(o, steps).slice(1, -1),
    b = arch({ ...o, half: o.half + width, rise: (o.rise ?? o.half * 1.2) + width * 1.15 }, steps).slice(1, -1);
  for (let i = 0; i + 1 < a.length; i++) {
    if (!all && i % 2) continue;
    quad4(out, 'trim', F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), F.P(...b[i], d), i % 2 ? PALE : STRIPE);
  }
}

const PROFILES = [
  [[0, 1], [0.5, 0.86], [1, 0.05]],
  [[0, 0.98], [0.35, 0.93], [0.7, 0.66], [1, 0.05]],
  [[0, 0.98], [0.18, 1], [0.38, 0.93], [0.58, 0.79], [0.77, 0.56], [0.91, 0.3], [1, 0.04]],
];
function dome(out, slot, at, y, r, h, n, rows, color, more = {}) {
  lathe(out, slot, at, PROFILES[rows].map(([t, k]) => [y + h * t, r * k, r * k]), n, color, { capTop: false, ...more });
}
/** Gilded balls and, where the picture is close enough, the crescent. */
function finial(out, at, y, h, detail, crescent = true) {
  const r = h * 0.09;
  if (detail < 2) return lathe(out, 'gold', at, [[y - 0.2, r * 1.3, r * 1.3], [y + h, 0, 0]], 3, GOLD);
  const n = detail === 3 ? 6 : 4;
  lathe(out, 'gold', at, [[y - 0.2, 0.5], [y + h * 0.14, 1.3], [y + h * 0.3, 0.35], [y + h * 0.42, 1], [y + h * 0.54, 0.3], [y + h * 0.64, 0.7], [y + h * 0.74, 0.2]].map(([v, k]) => [v, r * k, r * k]), n, GOLD);
  if (!crescent) return;
  const m = detail === 3 ? 9 : 5,
    c = y + h * 0.88,
    R = h * 0.13;
  const at3 = (i, k, dz) => {
    const t = Math.PI / 2 + 0.35 + (i / m) * (2 * Math.PI - 0.7);
    return [at[0] + R * k * Math.cos(t), c + R * k * Math.sin(t), at[1] + dz];
  };
  const w = R * 0.16;
  for (let i = 0; i < m; i++) {
    const thin = (j) => 0.93 - 0.24 * Math.sin((Math.PI * j) / m);
    quad4(out, 'gold', at3(i, 1, w), at3(i + 1, 1, w), at3(i + 1, thin(i + 1), w), at3(i, thin(i), w), GOLD);
    quad4(out, 'gold', at3(i + 1, 1, -w), at3(i, 1, -w), at3(i, thin(i), -w), at3(i + 1, thin(i + 1), -w), GOLD);
    quad4(out, 'gold', at3(i, 1, -w), at3(i + 1, 1, -w), at3(i + 1, 1, w), at3(i, 1, w), GOLD);
  }
}

// ---------------------------------------------------------------------------------- minarets

/** A corbelled balcony: stepped stalactites from the shaft out to a pierced parapet. */
function balcony(out, at, n, y0, a0, y1, a1, rail, detail, color = CREAM) {
  const h = y1 - y0,
    w = a1 - a0;
  const steps = detail === 3 ? [[y0, a0], [y0 + h * 0.44, a0 + w * 0.36], [y0 + h * 0.46, a0 + w * 0.58], [y1, a1], [y1 + rail, a1], [y1 + rail, a1 * 0.93], [y1 + 0.4, a1 * 0.92]] : [[y0, a0], [y1, a1], [y1 + rail, a1]];
  turned(out, 'trim', at, steps, n, color);
  if (detail < 3) return;
  for (const F of sides(poly(at, a1, n))) {
    const m = Math.max(1, Math.round(F.length / 1.5));
    for (let i = 0; i < m; i++) flat(out, 'dark', F, (F.length * (i + 0.24)) / m, (F.length * (i + 0.76)) / m, y1 + rail * 0.26, y1 + rail * 0.76, 0.05, SHADE);
  }
}

/** Courses of zigzag stone on a round or many-sided shaft. */
function chevrons(out, at, a, y0, y1, rows, segments, color) {
  const p = (i, y) => {
    const t = (i / segments) * 2 * Math.PI,
      r = a * 1.035;
    return [at[0] + r * Math.cos(t), y, at[1] + r * Math.sin(t)];
  };
  const h = (y1 - y0) / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < segments; i++) {
      const y = y0 + h * (j + 0.2),
        lift = (k) => (k % 2 ? h * 0.42 : 0);
      quad4(out, 'trim', p(i, y + lift(i)), p(i, y + lift(i) + h * 0.38), p(i + 1, y + lift(i + 1) + h * 0.38), p(i + 1, y + lift(i + 1)), color);
    }
}

/**
 * One of the tall minarets. `k` scales the heights and `w` the widths: the six of 1994 stand 104 m, the
 * two of the 1950s have the same stages at about 70 m.
 */
function minaret(out, at, detail, k = 1, w = 1) {
  const Y = (y) => y * k,
    A = (a) => a * w;
  if (detail === 1) {
    turned(out, 'stone', at, [[-1.2, 3.1], [26, 3.1], [28.6, 4.6], [30.4, 4.6], [30.5, 3.2], [46.4, 3.2], [49.6, 4.4], [50.7, 3]].map(([y, a]) => [y < 0 ? y : Y(y), A(a)]), 4, WALL, { capTop: false });
    turned(out, 'trim', at, [[50.6, 3], [63.9, 3], [67, 3.8], [68.2, 2.4], [77.3, 2.4], [80, 3.4], [81.2, 2.1], [86.6, 2.2], [92.6, 0.6], [95.4, 1.3], [103.9, 0]].map(([y, a]) => [Y(y), A(a)]), 4, CREAM);
    for (const F of sides(square(at, A(3.2)))) flat(out, 'dark', F, A(2.2), A(4.2), Y(33.4), Y(40.6), 0.13, DARK);
    return;
  }
  const oct = 8,
    rnd = pick(detail, 0, 0, 8, 12);
  const s = square(at, A(3.1));
  extrude(out, 'stone', s, -1.2, Y(26), WALL, { top: false });
  if (detail > 1) turned(out, 'trim', at, [[Y(22.8), A(3.1)], [Y(22.9), A(3.2)], [Y(26), A(3.2)]], 4, CREAM, { capTop: false });
  balcony(out, at, 4, Y(26), A(3.15), Y(28.6), A(4.6), Y(1.7), detail);
  // The eight-sided storey with its arches between slender columns.
  turned(out, 'stone', at, [[Y(29), A(3.3)], [Y(46.6), A(3.3)]], oct, WALL, { capTop: false });
  balcony(out, at, oct, Y(46.4), A(3.3), Y(48.9), A(4.5), Y(1.7), detail);
  const lantern = (ring, y0, y1, half, n) => {
    for (const F of sides(ring)) {
      const o = arch({ u: F.length / 2, half, low: y0, spring: y1 - half * 1.6, rise: half * 1.5 }, detail === 3 ? 3 : 1);
      pane(out, 'dark', F, o, 0.08, DARK);
      if (detail === 3)
        for (const q of [-1, 1]) flat(out, 'trim', F, F.length / 2 + q * (half + 0.16) - 0.12, F.length / 2 + q * (half + 0.16) + 0.12, y0, y0 + (y1 - y0) * 0.55, 0.13, n);
    }
  };
  if (detail > 1) {
    const ring = poly(at, A(3.3), 8);
    lantern(ring, Y(33.4), Y(41), A(0.62), BAND);
    for (const F of sides(ring)) {
      const c = F.length / 2;
      if (detail === 3) {
        fan(out, 'dark', Array.from({ length: 8 }, (_, i) => F.P(c + A(0.4) * Math.cos((i / 4) * Math.PI), Y(43.6) + A(0.4) * Math.sin((i / 4) * Math.PI), 0.07)), DARK);
        flat(out, 'trim', F, 0, F.length, Y(32.4), Y(32.9), 0.1, CREAM);
      }
    }
  }
  // The round shaft with its zigzag courses between grey bands.
  turned(out, 'trim', at, [[Y(49.3), A(3.05)], [Y(52.6), A(3.05)]], rnd, BAND, { capTop: false });
  turned(out, 'stone', at, [[Y(52.6), A(3.05)], [Y(62.3), A(3)]], rnd, WALL, { capTop: false });
  turned(out, 'trim', at, [[Y(62.3), A(3.05)], [Y(64), A(3.05)]], rnd, BAND, { capTop: false });
  if (detail === 3) chevrons(out, at, A(3.05), Y(52.8), Y(62.2), 6, 24, PALE);
  else if (detail === 2) for (let i = 0; i < 2; i++) turned(out, 'trim', at, [[Y(54.6 + i * 4), A(3.15)], [Y(56.4 + i * 4), A(3.15)]], rnd, PALE, { capTop: false });
  balcony(out, at, rnd, Y(63.9), A(3.02), Y(66.4), A(3.7), Y(1.7), detail);
  // The open lantern.
  turned(out, 'stone', at, [[Y(67), A(2.45)], [Y(77.5), A(2.45)]], oct, WALL, { capTop: false });
  if (detail > 1) lantern(poly(at, A(2.45), 8), Y(68.3), Y(75.6), A(0.52), PALE);
  balcony(out, at, rnd, Y(77.3), A(2.5), Y(79.5), A(3.4), Y(1.6), detail);
  turned(out, 'trim', at, detail > 1 ? [[Y(80), A(2.1)], [Y(85.4), A(2.1)], [Y(86.4), A(2.65)], [Y(86.7), A(1.6)]] : [[Y(80), A(2.1)], [Y(86.4), A(2.3)]], rnd, CREAM);
  if (detail === 3)
    for (const F of sides(poly(at, A(2.1), 12))) flat(out, 'trim', F, F.length * 0.28, F.length * 0.72, Y(81.6), Y(85), 0.07, SHADE);
  const bulb = detail > 1 ? [[86.4, 1.5], [88.6, 1.05], [92.6, 0.62], [94.2, 1.18], [95.6, 1.32], [97, 0.98], [98.2, 0.35]] : [[86.4, 1.4], [92.6, 0.6], [95.4, 1.3], [98.4, 0.3]];
  lathe(out, 'trim', at, bulb.map(([y, a]) => [Y(y), A(a), A(a)]), pick(detail, 4, 5, 6, 12), CREAM);
  finial(out, at, Y(98), Y(5.9), detail === 2 ? 1 : detail);
  // The lattice slot up the square shaft.
  if (detail > 1) for (const F of sides(s)) flat(out, 'dark', F, F.length / 2 - A(0.45), F.length / 2 + A(0.45), DECK + 1.2, Y(22), 0.08, SHADE);
}

/** The Ra'isiyya minaret beside the Green Dome. */
function raisiyya(out, at, detail) {
  const n8 = pick(detail, 4, 6, 8, 8),
    rnd = pick(detail, 4, 6, 8, 16);
  const s = square(at, 2.65);
  extrude(out, 'trim', s, -1.2, 23.6, PALE, { top: false });
  if (detail > 1)
    for (const F of sides(s)) {
      // A tall niche with a balcony on each face.
      pane(out, 'trim', F, arch({ u: 2.65, half: 1, low: 17.6, spring: 21, rise: 1.5 }, detail === 3 ? 4 : 1), 0.08, SHADE);
      flat(out, 'dark', F, 2.3, 3, 18.4, 20, 0.14, DARK);
      if (detail === 3) {
        fbox(out, 'trim', F, 1.75, 3.55, 17.2, 18.2, 0, 0.75, PALE, { bottom: true });
        fbox(out, 'trim', F, 2.05, 3.25, 16, 17.2, 0, 0.4, CREAM, { bottom: true });
        for (const q of [0.35, 4.95]) fbox(out, 'trim', F, q - 0.16, q + 0.16, 16.4, 23, 0, 0.12, CREAM);
        flat(out, 'dark', F, 2.45, 2.85, 14.2, 15.4, 0.07, DARK);
      }
    }
  balcony(out, at, 4, 23.6, 2.65, 26.4, 3.3, 1.7, detail, PALE);
  turned(out, 'trim', at, [[27, 2.1], [33.6, 2.05]], n8, PALE, { capTop: false });
  if (detail === 3) chevrons(out, at, 2.2, 27.6, 32.2, 6, 24, rgb('8b6656'));
  else if (detail === 2) for (let i = 0; i < 3; i++) turned(out, 'trim', at, [[28.2 + i * 1.5, 2.16], [28.9 + i * 1.5, 2.16]], n8, rgb('a88a7c'), { capTop: false });
  balcony(out, at, n8, 33.2, 2.05, 35.6, 2.65, 0.25, detail, PALE);
  turned(out, 'trim', at, [[35.8, 1.8], [39, 1.8]], rnd, PALE, { capTop: false });
  if (detail > 1) for (const F of sides(poly(at, 1.8, 8))) flat(out, 'dark', F, F.length / 2 - 0.22, F.length / 2 + 0.22, 36.4, 38, 0.08, DARK);
  balcony(out, at, rnd, 38.4, 1.8, 40.6, 2.3, 0.25, detail, PALE);
  lathe(out, 'trim', at, [[40.8, 1.5, 1.5], [41.8, 1.5, 1.5], [42.6, 1.75, 1.75], [42.8, 1.2, 1.2], [45, 1.2, 1.2], [45.9, 0.6, 0.6], [46.5, 0.5, 0.5]].slice(0, detail === 1 ? 99 : 99).filter((_, i) => detail > 1 || i % 2 === 0), pick(detail, 4, 5, 8, 16), PALE);
  if (detail > 1) for (const [y, a] of [[35.85, 2.65], [40.85, 2.3]]) turned(out, 'green', at, [[y, a], [y + 0.95, a], [y + 0.95, a - 0.12], [y, a - 0.12]], rnd, DEEP, { capTop: false });
  finial(out, at, 46.4, 3.6, detail);
}

/** The Bab as-Salam minaret, with its green pencil spire. */
function babSalam(out, at, detail) {
  const rnd = pick(detail, 4, 6, 8, 16);
  const s = square(at, 2.5);
  extrude(out, 'trim', s, -1.2, 24, PALE, { top: false });
  if (detail > 1) for (const F of sides(s)) for (const y of [14.4, 17.2, 20, 22.6]) flat(out, 'dark', F, 2.38, 2.62, y, y + 0.8, 0.07, DARK);
  balcony(out, at, 4, 23.6, 2.5, 25.8, 3.1, 1.2, detail, PALE);
  turned(out, 'trim', at, [[26.2, 1.85], [31, 1.8]], pick(detail, 4, 6, 8, 8), PALE, { capTop: false });
  // The flared gallery: pale ribs on dark green.
  lathe(out, 'green', at, [[30.8, 1.85, 1.85], [31.6, 2, 2], [33, 2.5, 2.5], [33.5, 2.8, 2.8]], rnd, DEEP);
  if (detail === 3) for (const F of sides(poly(at, 2, 16))) quad4(out, 'trim', F.P(F.length * 0.28, 31.4, 0.05), F.P(F.length * 0.72, 31.4, 0.05), F.P(F.length * 0.85, 33.4, 0.8), F.P(F.length * 0.15, 33.4, 0.8), PALE);
  lathe(out, 'trim', at, [[33.4, 2.85, 2.85], [33.65, 2.85, 2.85]], rnd, PALE, { capBottom: true });
  if (detail > 1) lathe(out, 'green', at, [[33.65, 2.8, 2.8], [34.6, 2.8, 2.8], [34.6, 2.68, 2.68], [33.65, 2.68, 2.68]], rnd, DEEP, { capTop: false });
  lathe(out, 'trim', at, [[33.6, 1.55, 1.55], [38, 1.5, 1.5]], rnd, PALE, { capTop: false });
  lathe(out, 'green', at, [[37.8, 1.45, 1.45], [38, 1.75, 1.75], [38.4, 1.6, 1.6], [47.4, 0.22, 0.22]], rnd, GREEN, { capBottom: true });
  finial(out, at, 47.2, 3.6, detail);
}

// ---------------------------------------------------------------------------------- walls

/**
 * The outline, edge by edge, clockwise from the north-west: [x, z, kind of the edge that starts here].
 * w plain wall with windows · p a projecting portal's front · g the bays between two portals · s a short
 * return · n hidden behind the old hall.
 */
const PLAN = [
  [-209.4, -125.5, 's'], [-196.4, -125.5, 's'], [-196.4, -133, 'w'], [-165.2, -133, 's'], [-165.2, -144, 'p'], [-148.6, -144, 's'], [-148.6, -140.8, 'g'],
  [-107.6, -140.8, 's'], [-107.6, -144, 'p'], [-91, -144, 's'], [-91, -132.6, 'w'], [-35.3, -132.6, 's'], [-35.3, -144.5, 'p'], [-25.2, -144.5, 's'],
  [-25.2, -140.8, 'g'], [14.5, -140.8, 's'], [14.5, -144.5, 'p'], [24.4, -144.5, 's'], [24.4, -134, 'w'], [86.8, -134, 's'], [86.8, -144.6, 'p'],
  [97, -144.6, 's'], [97, -142, 'g'], [140, -142, 's'], [140, -144.6, 'p'], [154.4, -144.6, 's'], [154.4, -134.5, 'w'], [187.6, -134.5, 's'],
  [187.6, -125.8, 's'], [201.2, -125.8, 'p'], [201.2, -110, 's'], [198.8, -110, 'g'], [198.8, -62.7, 's'], [202, -62.7, 'p'], [202, -54.3, 's'],
  [191.4, -54.3, 'w'], [191.4, -36.6, 's'], [203.2, -36.6, 'p'], [203.2, -10.4, 's'], [191.6, -10.4, 'w'], [191.6, 9.9, 's'], [205.8, 9.9, 'p'],
  [205.8, 22.4, 's'], [202.4, 22.4, 'g'], [202.4, 62.6, 's'], [205.3, 62.6, 'p'], [205.3, 70.2, 's'], [193.8, 70.2, 'w'], [193.8, 91.6, 'w'],
  [147.1, 91.6, 's'], [147.1, 99.8, 'g'], [112, 99.8, 's'], [112, 90.8, 'w'], [34.9, 90.8, 'n'], [-54.5, 90.8, 'w'], [-111.1, 90.8, 's'],
  [-111.1, 100.8, 'g'], [-149.7, 100.8, 's'], [-149.7, 90.6, 'w'], [-199.7, 90.6, 's'], [-199.7, 84.9, 's'], [-211.1, 84.9, 'p'], [-211.1, 65.6, 's'],
  [-207.6, 65.6, 'g'], [-207.6, 25.6, 's'], [-211.6, 25.6, 'p'], [-211.6, 5.8, 's'], [-199.4, 5.8, 'w'], [-199.4, -10.5, 's'], [-211.3, -10.5, 'p'],
  [-211.3, -41, 's'], [-200.5, -41, 'w'], [-200.5, -53.2, 's'], [-210.3, -53.2, 'p'], [-210.3, -74.1, 's'], [-206.5, -74.1, 'g'], [-206.5, -108.6, 's'],
  [-209.4, -108.6, 'p'],
];
const RING = PLAN.map(([x, z]) => [x, z]);

/** The row of small grouped windows under the parapet, with its string courses. */
function frieze(out, F, a, b, detail) {
  const L = b - a;
  if (L < 3) return;
  if (detail === 1) return L > 12 && flat(out, 'dark', F, a + 0.8, b - 0.8, 10.9, 12.2, 0.12, SHADE);
  const n = Math.max(1, Math.round(L / 5.2)),
    w = L / n;
  if (detail === 3) {
    fbox(out, 'trim', F, a, b, 10.25, 10.5, 0, 0.14, CREAM, { bottom: true });
  }
  for (let i = 0; i < n; i++) {
    const c = a + w * (i + 0.5);
    if (detail === 2) flat(out, 'dark', F, c - w * 0.36, c + w * 0.36, 10.8, 12.3, 0.08, SHADE);
    else {
      flat(out, 'dark', F, c - w * 0.37, c + w * 0.37, 10.75, 12.35, 0.05, rgb('8a7a68'));
      for (let j = 1; j < 4; j++) flat(out, 'trim', F, c - w * 0.37 + (w * 0.74 * j) / 4 - 0.17, c - w * 0.37 + (w * 0.74 * j) / 4 + 0.17, 10.75, 12.35, 0.12, CREAM);
    }
  }
}
function wall(out, F, L, detail) {
  frieze(out, F, 0.4, L - 0.4, detail);
  if (detail === 1) return flat(out, 'dark', F, 1.5, L - 1.5, 2.4, 4.8, 0.12, SHADE);
  flat(out, 'stone', F, 0, L, -1.2, 1.4, 0.09, PLINTH);
  const n = Math.max(1, Math.round(L / 6.4)),
    w = L / n;
  for (let i = 0; i < n; i++) {
    const c = w * (i + 0.5);
    if (detail === 2) {
      pane(out, 'dark', F, arch({ u: c, half: 0.95, low: 2.1, spring: 5.6, round: true }, 1), 0.1, BRONZE);
      continue;
    }
    flat(out, 'dark', F, c - 0.95, c + 0.95, 2.1, 4.7, 0.07, BRONZE);
    fbox(out, 'trim', F, c - 1.1, c + 1.1, 4.7, 4.95, 0, 0.13, CREAM);
    const o = { u: c, half: 0.62, low: 5, spring: 5.75, rise: 0.8 };
    pane(out, 'dark', F, arch(o, 2), 0.07, DARK);
    voussoirs(out, F, o, 3, 0.62, 0.09, false);
    fan(out, 'trim', Array.from({ length: 6 }, (_, j) => F.P(c + w / 2 - 0.05 + 0.32 * Math.cos((j / 3) * Math.PI), 8.4 + 0.32 * Math.sin((j / 3) * Math.PI), 0.08)), PALE);
  }
}
/** A portal block's front: one tall pointed recess under a panel of lattice. */
function portal(out, F, L, detail) {
  const bays = L > 24 ? 2 : 1,
    w = L / bays;
  for (let i = 0; i < bays; i++) {
    const c = w * (i + 0.5),
      half = Math.min(2.3, w * 0.24);
    const o = { u: c, half, low: 0, spring: 6, rise: half * 1.5 };
    if (detail === 1) {
      pane(out, 'dark', F, arch(o, 1), 0.12, DARK);
      continue;
    }
    pane(out, 'dark', F, arch(o, detail === 3 ? 5 : 2), 0.08, DARK);
    flat(out, 'trim', F, c - half - 0.9, c + half + 0.9, 10.2, 12.6, 0.1, CREAM);
    if (detail < 3) continue;
    const g = arch(o, 5),
      G = arch({ ...o, half: half + 0.45, rise: half * 1.5 + 0.55 }, 5);
    for (let j = 0; j + 1 < g.length; j++) quad4(out, 'trim', F.P(...g[j], 0.16), F.P(...g[j + 1], 0.16), F.P(...G[j + 1], 0.16), F.P(...G[j], 0.16), CREAM);
    flat(out, 'gold', F, c - half * 0.8, c + half * 0.8, 0.2, 4.2, 0.13, BRONZE);
    // Diamonds of lattice.
    for (let j = 0; j < 5; j++) {
      const u = c - half - 0.5 + ((2 * half + 1) * (j + 0.5)) / 5;
      for (const y of [10.9, 11.9]) quad4(out, 'trim', F.P(u - 0.38, y, 0.16), F.P(u, y - 0.42, 0.16), F.P(u + 0.38, y, 0.16), F.P(u, y + 0.42, 0.16), SHADE);
    }
  }
  if (detail > 1) flat(out, 'stone', F, 0, L, -1.2, 1.4, 0.05, PLINTH);
}
/** The bays between two portals: striped arches on white columns under a green tiled eave. */
function gate(out, F, L, detail) {
  frieze(out, F, 0.4, L - 0.4, detail);
  const n = L > 38 ? 5 : 5,
    m = Math.min(L - 3, 36),
    a = (L - m) / 2,
    w = m / n;
  const eave = (y, d) => [F.P(a - 0.6, y, d), F.P(a + m + 0.6, y, d)];
  const [p, q] = eave(9.05, 2),
    [r, s] = eave(10.2, 0);
  quad4(out, 'green', p, q, s, r, TILE);
  if (detail > 1) {
    const [P, Q] = eave(8.8, 2),
      [R, S] = eave(9.6, 0);
    quad4(out, 'trim', P, Q, q, p, CREAM);
    quad4(out, 'trim', Q, P, R, S, SHADE);
    tri(out, 'trim', p, r, R, CREAM);
    tri(out, 'trim', p, R, P, CREAM);
    tri(out, 'trim', q, S, s, CREAM);
    tri(out, 'trim', q, Q, S, CREAM);
  }
  for (let i = 0; i < n; i++) {
    const c = a + w * (i + 0.5);
    const o = { u: c, half: w * 0.29, low: 0, spring: 5.2, rise: w * 0.36 };
    if (detail === 1) {
      pane(out, 'dark', F, arch(o, 1), 0.12, DARK);
      continue;
    }
    pane(out, 'dark', F, arch(o, detail === 3 ? 4 : 2), 0.08, DARK);
    voussoirs(out, F, o, detail === 3 ? 4 : 2, 0.75, 0.12, detail === 3);
    if (detail < 3) continue;
    flat(out, 'gold', F, c - o.half * 0.85, c + o.half * 0.85, 0.1, 3.6, 0.13, BRONZE);
    fbox(out, 'trim', F, c - o.half, c + o.half, 3.7, 4.3, 0.05, 0.2, CREAM);
    for (const [u, y] of [[-0.45, 4.9], [0.45, 4.9], [0, 5.6], [-0.75, 5.6], [0.75, 5.6], [0, 6.6]]) quad4(out, 'trim', F.P(c + u - 0.2, y, 0.13), F.P(c + u, y - 0.32, 0.13), F.P(c + u + 0.2, y, 0.13), F.P(c + u, y + 0.32, 0.13), CREAM);
  }
  if (detail > 1)
    for (let i = 0; i <= n; i++) {
      const c = a + w * i;
      for (const k of detail === 3 ? [-0.42, 0.42] : [0]) lathe(out, 'roof', xz(F.P(c + k, 0, 0.75)), [[-0.2, 0.26, 0.26], [4.4, 0.24, 0.24]], detail === 3 ? 7 : 4, PALE, { capTop: false });
      if (detail === 3) fbox(out, 'gold', F, c - 0.8, c + 0.8, 4.4, 4.75, 0.35, 1.15, GOLD, { bottom: true });
      fbox(out, 'trim', F, c - 0.8, c + 0.8, detail === 3 ? 4.75 : 4.4, 5.3, 0, 1.15, CREAM, { bottom: detail < 3 });
    }
}

function walls(out, detail) {
  if (detail === 1) extrude(out, 'stone', RING, -1.2, TOP - 0.9, WALL, { topSlot: 'roof', topColor: ROOF });
  else {
    extrude(out, 'stone', RING, -1.2, TOP, WALL, { top: false });
    extrude(out, 'roof', RING, DECK - 0.4, DECK, ROOF);
  }
  PLAN.forEach(([x, z, kind], i) => {
    const b = PLAN[(i + 1) % PLAN.length];
    const F = wallFace([b[0], b[1]], [x, z]), // the plan runs clockwise, a wall's face the other way
      L = F.length;
    if (kind === 'w') wall(out, F, L, detail);
    if (kind === 'g') gate(out, F, L, detail);
    if (kind === 'p') {
      portal(out, F, L, detail);
      // The block rises above the wall.
      const deep = 9;
      fbox(out, 'stone', F, 0, L, TOP - 0.1, TOP + 1.1, -deep, 0, WALL, { bottom: detail === 1 });
      if (detail > 1) fbox(out, 'trim', F, -0.15, L + 0.15, TOP + 1.05, TOP + 1.4, -deep - 0.15, 0.15, PALE, { bottom: true });
    }
    // The broad gallery roof behind the parapet.
    if (detail > 1 && kind !== 's' && kind !== 'p' && kind !== 'n') fbox(out, 'roof', F, -0.04, L + 0.04, TOP - 0.9, TOP + 0.05, kind === 'g' ? -14 : -9, 0.2, ROOF, { bottom: true });
  });
}

// ---------------------------------------------------------------------------------- the roof

const COLUMNS = [-155, -129, -103, 93, 119, 145],
  ROWS = [-101, -50, 1, 52];

function slidingDome(out, [x, z], detail) {
  const y = DECK;
  if (detail === 1) {
    lathe(out, 'trim', [x, z], [[y - 0.1, 14.6, 14.6], [y + 4.1, 14.6, 14.6]], 4, CREAM, { rotation: Math.PI / 4 });
    return lathe(out, 'trim', [x, z], [[y + 4, 7.9, 7.9], [y + 7.4, 6, 6], [y + 9.4, 0, 0]], 5, DOME);
  }
  box(out, 'trim', [x - 9.7, y - 0.1, z - 9.7], [x + 9.7, y + 3.7, z + 9.7], CREAM);
  box(out, 'trim', [x - 10.8, y + 3.6, z - 10.8], [x + 10.8, y + 4.1, z + 10.8], PALE, true);
  for (const F of sides(square([x, z], 9.7)))
    if (detail === 2) flat(out, 'dark', F, 0.6, 18.8, y + 1.2, y + 2.9, 0.1, SHADE);
    else for (let i = 0; i < 4; i++) {
      const c = 19.4 * ((i + 0.5) / 4);
      flat(out, 'dark', F, c - 1.9, c + 1.9, y + 1.2, y + 2.9, 0.08, BRONZE);
      if (detail === 3) for (let j = 1; j < 4; j++) flat(out, 'trim', F, c - 1.9 + 0.95 * j - 0.14, c - 1.9 + 0.95 * j + 0.14, y + 1.2, y + 2.9, 0.14, CREAM);
    }
  if (detail === 3) lathe(out, 'trim', [x, z], [[y + 4.05, 8.1, 8.1], [y + 4.5, 7.7, 7.7]], 15, PALE, { capTop: false });
  dome(out, 'trim', [x, z], y + 4.4, 7.6, 5, pick(detail, 0, 0, 8, 15), pick(detail, 0, 0, 0, 2), DOME);
  finial(out, [x, z], y + 9.3, 1.5, 1, false);
  if (detail === 3)
    // The painted scrolls round the shoulder.
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * 2 * Math.PI,
        p = (r, h, k) => [x + r * Math.cos(t + k), y + 4.4 + h, z + r * Math.sin(t + k)];
      quad4(out, 'trim', p(6.45, 3.02, -0.06), p(4.7, 4.1, 0), p(6.45, 3.02, 0.06), p(7.15, 2.1, 0), TURQUOISE);
    }
}

/** A flat-roofed colonnade on the roof terrace. */
function colonnade(out, [x0, z0], [x1, z1], detail) {
  const y = DECK,
    long = z1 - z0 > x1 - x0;
  box(out, 'trim', [x0, y + 3.3, z0], [x1, y + 3.9, z1], PALE, true);
  if (detail < 2) return box(out, 'dark', [x0 + 1, y - 0.1, z0 + 1], [x1 - 1, y + 3.35, z1 - 1], SHADE);
  const L = long ? z1 - z0 : x1 - x0,
    n = Math.round(L / (detail === 3 ? 7.5 : 20));
  for (let i = 0; i <= n; i++)
    for (const s of [0, 1]) {
      const u = 0.6 + ((L - 1.2) * i) / n,
        v = s ? (long ? x1 - x0 : z1 - z0) - 0.6 : 0.6;
      lathe(out, 'roof', long ? [x0 + v, z0 + u] : [x0 + u, z0 + v], [[y - 0.1, 0.28, 0.28], [y + 3.35, 0.28, 0.28]], detail === 3 ? 6 : 3, PALE, { capTop: false });
    }
  if (detail === 3) {
    // Low tent-like vents along the ridge.
    const m = Math.round(L / 10),
      w = Math.min(x1 - x0, z1 - z0) / 2 - 0.8;
    for (let i = 0; i < m; i++) {
      const u = (L * (i + 0.5)) / m;
      const c = long ? [(x0 + x1) / 2, z0 + u] : [x0 + u, (z0 + z1) / 2];
      lathe(out, 'trim', c, [[y + 3.85, w * 1.3, w * 1.3], [y + 5.1, 0, 0]], 4, CREAM, { rotation: Math.PI / 4 });
    }
  }
}

function roofs(out, detail) {
  for (const x of COLUMNS) {
    for (const z of ROWS) slidingDome(out, [x, z], detail);
    // The rails the domes slide on, and the green awnings between them.
    if (detail === 1) {
      quad4(out, 'green', [x - 9.2, DECK + 0.5, 78], [x + 9.2, DECK + 0.5, 78], [x + 9.2, DECK + 0.5, -89], [x - 9.2, DECK + 0.5, -89], DEEP);
      continue;
    }
    for (const s of [-1, 1]) box(out, 'trim', [x + s * 11.5 - 0.7, DECK - 0.1, -118], [x + s * 11.5 + 0.7, DECK + 1.5, 79], PALE);
    for (let i = 0; i < 4; i++) box(out, 'green', [x - 9.2, DECK - 0.1, ROWS[i] + 11.4], [x + 9.2, DECK + 0.7, i < 3 ? ROWS[i + 1] - 11.4 : 78], DEEP);
  }
  for (const x of [-31, -5.4, 20.2]) slidingDome(out, [x, -106], detail);
  colonnade(out, [58, -84], [65, 86], detail);
  colonnade(out, [-76, -84], [-69, 86], detail);
  colonnade(out, [-60, -78], [50, -71], detail);
  // The first Saudi extension: two courts under twelve umbrellas.
  for (const z of [16, 58]) {
    box(out, 'roof', [-37, DECK - 0.1, z - 15], [24, DECK + 0.25, z + 15], FLOOR);
    for (const x of [-26, -6.5, 13]) for (const s of [-1, 1]) umbrella(out, [x, z + s * 7.2], DECK - 6.4, 6.6, 7.6, detail - 1, 0.62);
  }
  // Five small domes over the King Fahd gate and one on each of its portals.
  const small = (at, y, r) => {
    if (detail > 1) box(out, 'trim', [at[0] - r * 1.15, y - 0.6, at[1] - r * 1.15], [at[0] + r * 1.15, y + 0.5, at[1] + r * 1.15], CREAM);
    lathe(out, 'trim', at, [[y + (detail > 1 ? 0.45 : -0.1), r, r], [y + 1.5, r, r]], pick(detail, 5, 5, 9, 18), detail > 1 ? TURQUOISE : CREAM, { capTop: false });
    dome(out, 'trim', at, y + 1.45, r, r * 1.15, pick(detail, 5, 5, 9, 18), pick(detail, 0, 0, 1, 2), DOME);
    if (detail > 1) finial(out, at, y + 1.4 + r * 1.15, 1.4, 1, false);
  };
  box(out, 'trim', [-24.2, TOP - 0.1, -139], [13.6, TOP + 1.2, -130.5], CREAM);
  for (let i = 0; i < 5; i++) small([-20.3 + i * 7.5, -134.8], TOP + 1.2, 3.2);
  for (const x of [-30.2, 19.4]) small([x, -139.2], TOP + 1.4, 3.1);
}

/** One of the great umbrellas, open: a funnel of eight ribs on a mast with a lantern. */
function umbrella(out, [x, z], ground, y0, half, detail, k = 1) {
  const edge = ground + y0 + 7.4 * k,
    low = ground + y0 + 1.6 * k;
  const rim = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]].map(([a, b], i) => [x + a * half * (i % 2 ? 0.965 : 1), edge + (i % 2 ? 0 : 0.55 * k), z + b * half * (i % 2 ? 0.965 : 1)]);
  const ring = (r, y) => rim.map((_, i) => { const t = -0.75 * Math.PI + (i / 8) * 2 * Math.PI; return [x + r * Math.cos(t), y, z + r * Math.sin(t)]; });
  if (detail < 1) return quad4(out, 'canvas', rim[6], rim[4], rim[2], rim[0], CANVAS);
  if (detail === 1) {
    // A closed funnel: four sloping sides under a flat top.
    for (let i = 0; i < 8; i += 2) tri(out, 'canvas', [x, low, z], rim[i], rim[(i + 2) % 8], CANVAS);
    return quad4(out, 'canvas', rim[6], rim[4], rim[2], rim[0], CANVAS);
  }
  const rows = detail === 1 ? [[[x, low, z]], rim] : [ring(0.7 * k, low), ...(detail === 3 ? [ring(4.6 * k, low + 3.2 * k)] : []), rim];
  const step = detail < 3 ? 2 : 1;
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < 8; i += step) {
      const q = (i + step) % 8,
        a = rows[j],
        b = rows[j + 1];
      if (a.length === 1) {
        tri(out, 'canvas', a[0], b[q], b[i], CANVAS);
        tri(out, 'canvas', [a[0][0], a[0][1] - 0.12, a[0][2]], [b[i][0], b[i][1] - 0.12, b[i][2]], [b[q][0], b[q][1] - 0.12, b[q][2]], CANVAS);
      } else {
        quad4(out, 'canvas', a[i], a[q], b[q], b[i], CANVAS);
        const d = (p) => [p[0], p[1] - 0.12, p[2]];
        quad4(out, 'canvas', d(a[q]), d(a[i]), d(b[i]), d(b[q]), CANVAS);
      }
    }
  if (y0 < 7 && ground > 0) return; // the inner courts: only the canopies show over the roof
  if (detail === 3) {
    lathe(out, 'stone', [x, z], [[-0.8, 0.85, 0.85], [0.9, 0.85, 0.85], [1.1, 0.5, 0.5], [low - 2.2, 0.45, 0.45], [low - 1.6, 0.85, 0.85], [low - 0.3, 0.85, 0.85], [low + 0.1, 0.5, 0.5]], 6, PINK);
    lathe(out, 'gold', [x, z], [[low, 0.5, 0.5], [low + 1.4, 0.35, 0.35], [low + 2, 0.75, 0.75], [low + 3.4, 0, 0]], 6, GOLD);
  } else lathe(out, 'stone', [x, z], [[-0.8, 0.6, 0.6], [low + 0.2, 0.55, 0.55]], detail === 2 ? 4 : 3, PINK, { capTop: false });
}

// The rows nearest the walls, 25.5 m apart.
const UMBRELLAS = [
  ...Array.from({ length: 15 }, (_, i) => [-183.6 + i * 25.7, -161]),
  ...Array.from({ length: 7 }, (_, i) => [221.5, -92 + i * 25.7]),
  ...Array.from({ length: 7 }, (_, i) => [-227.5, -92 + i * 25.7]),
  ...[-69.5, -95.2].flatMap((x) => [[x, 119], [x, 144.7]]),
  ...[55.8, 81.5].flatMap((x) => [[x, 119], [x, 144.7]]),
];

// ---------------------------------------------------------------------------------- the old hall

function crenellation(out, F, a, b, y, detail) {
  if (detail < 3) return;
  const n = Math.round((b - a) / 0.95),
    w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const c = a + w * (i + 0.5);
    const p = [F.P(c - 0.36, y, 0), F.P(c + 0.36, y, 0), F.P(c, y + 0.75, -0.1)],
      q = [F.P(c - 0.36, y, -0.2), F.P(c + 0.36, y, -0.2), F.P(c, y + 0.75, -0.1)];
    tri(out, 'trim', p[0], p[1], p[2], PALE);
    tri(out, 'trim', q[1], q[0], q[2], PALE);
  }
}

function oldHall(out, detail) {
  const x0 = -54.5,
    x1 = 40.4,
    zN = 90,
    zS = 142.6,
    zA = 147.7,
    H = 12.7,
    A = 7.4;
  box(out, 'stone', [x0, -1.2, zN - 2], [x1, H, zS], PINK);
  box(out, 'trim', [x0 + 0.02, -1.2, zS - 0.5], [x1 - 0.02, A, zA], CREAM, true);
  const S = facade([x0, zA], [1, 0]),
    U = facade([x0, zS], [1, 0]),
    W = facade([x0, zN + 0.8], [0, 1]),
    E = facade([x1, zS], [0, -1]);
  const L = x1 - x0;
  crenellation(out, S, 0, L, A, detail);
  crenellation(out, U, 0, L, H, detail);
  crenellation(out, W, 0, zS - zN - 0.8, H, detail);
  crenellation(out, E, 0, zS - zN - 0.8, H, detail);
  if (detail > 1) {
    fbox(out, 'trim', U, 0, L, H - 0.45, H - 0.2, 0, 0.12, PALE);
    fbox(out, 'trim', S, 0, L, A - 0.75, A - 0.55, 0, 0.12, PALE);
    for (const F of [U, W, E]) flat(out, 'trim', F, 0.2, (F === U ? L : zS - zN - 1) - 0.2, 9.6, 9.8, 0.07, PALE);
  }
  // The arcade along the qibla wall.
  const n = 21,
    w = (L - 3) / n;
  if (detail === 1) for (let i = 0; i < 7; i++) flat(out, 'dark', S, 2 + (i * (L - 4)) / 7, 1 + ((i + 1) * (L - 4)) / 7, 3.2, 5.6, 0.12, SHADE);
  else
    for (let i = 0; i < n; i++) {
      const c = 1.5 + w * (i + 0.5);
      const o = { u: c, half: 1.65, low: 0.6, spring: 4.1, round: true };
      const steps = detail === 3 ? 4 : 2;
      pane(out, 'trim', S, arch(o, steps), 0.08, PALE);
      const head = arch({ ...o, low: 4.1, half: 1.45 }, steps).slice(1, -1);
      pane(out, 'dark', S, head, 0.14, SHADE);
      if (detail < 3) continue;
      const g = arch(o, 4).slice(1, -1),
        G = arch({ ...o, half: 1.95 }, 4).slice(1, -1);
      for (let j = 0; j + 1 < g.length; j++) quad4(out, 'trim', S.P(...g[j], 0.2), S.P(...g[j + 1], 0.2), S.P(...G[j + 1], 0.2), S.P(...G[j], 0.2), CREAM);
      for (const [u, y] of [[-0.95, 4.45], [-0.32, 4.45], [0.32, 4.45], [0.95, 4.45], [-0.64, 4.95], [0, 4.95], [0.64, 4.95], [-0.32, 5.4], [0.32, 5.4]]) quad4(out, 'trim', S.P(c + u - 0.17, y, 0.19), S.P(c + u, y - 0.23, 0.19), S.P(c + u + 0.17, y, 0.19), S.P(c + u, y + 0.23, 0.19), PALE);
      fbox(out, 'trim', S, c - w / 2 - 0.17, c - w / 2 + 0.17, 0, 4.1, 0, 0.3, PALE);
      fbox(out, 'trim', S, c - w / 2 - 0.28, c - w / 2 + 0.28, 4.05, 4.35, 0, 0.4, PALE, { bottom: true });
      for (const u of [-0.8, 0, 0.8]) flat(out, 'trim', S, c + u - 0.33, c + u + 0.33, 0.9, 3.7, 0.13, CREAM);
      if (i === 11) flat(out, 'dark', S, c - 0.9, c + 0.9, 0, 3, 0.2, BRONZE);
    }
  // Doors on the west and east: Bab as-Salam, Bab ar-Rahma, Bab Jibril.
  if (detail > 0)
    for (const [F, us] of [[W, [8, 14, 20, 30, 44]], [E, [6.5, 26, 34, 42, 48]]])
      for (const u of us) {
        const o = { u, half: 1.7, low: 0, spring: 5, rise: 2 };
        pane(out, 'dark', F, arch(o, pick(detail, 1, 1, 2, 4)), 0.12, DARK);
        if (detail > 1) voussoirs(out, F, o, detail === 3 ? 4 : 2, 0.7, 0.14, detail === 3);
      }
  // The low lead domes of the prayer hall.
  const nx = pick(detail, 5, 5, 8, 11),
    nz = pick(detail, 4, 4, 5, 7);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = -48 + (i * 60) / (nx - 1),
        z = 98 + (j * 36) / (nz - 1);
      if (Math.hypot(x - 2.8, z - 132.7) < 8.5 || Math.hypot(x + 45, z - 138.5) < 6) continue;
      const r = pick(detail, 4, 4, 3.3, 2.45);
      lathe(out, 'trim', [x, z], detail === 1 ? [[H - 0.1, r, r], [H + 1.9, 0, 0]] : [[H - 0.1, r, r], [H + 0.9, r * 0.86, r * 0.86], [H + 1.8, 0, 0]], pick(detail, 4, 4, 5, 9), LEAD);
    }
  // The silver dome over the mihrab.
  const s = [2.8, 132.7];
  lathe(out, 'trim', s, [[H - 0.2, 4.4, 4.4], [H + 2.1, 4.4, 4.4], [H + 2.3, 4.7, 4.7], [H + 2.6, 4, 4]], pick(detail, 6, 6, 8, 12), PALE);
  if (detail > 1) for (const F of sides(poly(s, 4.4 * Math.cos(Math.PI / 12), 12))) pane(out, 'dark', F, arch({ u: F.length / 2, half: 0.42, low: H + 0.5, spring: H + 1.3, rise: 0.5 }, detail === 3 ? 2 : 1), 0.09, DARK);
  gores(out, 'gold', s, [[H + 2.4, 3.95], [H + 3.4, 3.85], [H + 4.6, 3.2], [H + 5.7, 2.1], [H + 6.5, 0.9], [H + 7, 0.15]], pick(detail, 6, 6, 12, 24), SILVER, detail);
  finial(out, s, H + 6.9, 1.7, detail, false);
  // The Green Dome.
  const g = [25, 121.7];
  turned(out, 'trim', g, [[H - 0.2, 8.1], [H + 2.4, 8.1], [H + 2.7, 6.4], [H + 3.6, 6.3]], 8, PALE);
  if (detail > 1)
    for (const F of sides(poly(g, 8.1, 8)))
      for (const u of [-1.7, 0, 1.7]) {
        const c = F.length / 2 + u,
          y = H + 1.2;
        fan(out, 'dark', Array.from({ length: detail === 3 ? 8 : 5 }, (_, i) => F.P(c + 0.5 * Math.cos((i / (detail === 3 ? 8 : 5)) * 2 * Math.PI), y + 0.5 * Math.sin((i / (detail === 3 ? 8 : 5)) * 2 * Math.PI), 0.08)), DARK);
      }
  lathe(out, 'green', g, [[H + 3.4, 6.35, 6.35], [H + 3.9, 6.35, 6.35], [H + 4.3, 5.95, 5.95]], pick(detail, 8, 8, 16, 32), GREEN);
  gores(out, 'green', g, [[H + 4.2, 5.95], [H + 5.7, 5.95], [H + 5.8, 5.7], [H + 7.2, 5.65], [H + 8.6, 5.15], [H + 9.9, 4.2], [H + 11, 2.9], [H + 11.8, 1.5], [H + 12.3, 0.25]], pick(detail, 8, 8, 16, 40), GREEN, detail);
  finial(out, g, H + 12.2, 2.6, detail, false);
  raisiyya(out, [35.2, 137.4], detail);
  babSalam(out, [-44.8, 138.5], detail);
}
/** A dome of flat gores with raised seams: alternate points sit slightly inside. */
function gores(out, slot, [x, z], rings, n, color, detail) {
  const R = detail > 1 ? rings : rings.filter((_, i) => i % 2 === 0 || i === rings.length - 1);
  const at = (j, i) => {
    const t = (i / n) * 2 * Math.PI,
      k = R[j][1] * (i % 2 && n > 11 ? 0.965 : 1);
    return [x + k * Math.cos(t), R[j][0], z + k * Math.sin(t)];
  };
  for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) quad4(out, slot, at(j, i), at(j + 1, i), at(j + 1, i + 1), at(j, i + 1), color);
}

const TALL = [[-197.7, 75.9], [189.2, 77.5], [-196.7, -119.3], [189.2, -120.5], [28, -130.4], [-36.6, -131.4]],
  INNER = [[-50.5, -28.8], [38.8, -28.6]];

function build(out, detail) {
  walls(out, detail);
  roofs(out, detail);
  oldHall(out, detail);
  for (const at of TALL) minaret(out, at, detail);
  for (const at of INNER) minaret(out, at, detail, 0.675, 0.8);
  for (const at of UMBRELLAS) umbrella(out, at, 0, 7, 12.6, detail);
}

/** From kilometres away: the white-roofed block, its domes, ten minarets and the green of the dome. */
function skyline(out) {
  const plain = [[-210, -125.5], [-196, -133], [-165, -133], [-165, -143], [-91, -143], [-91, -133], [-35, -133], [-35, -143], [24, -143], [24, -134], [87, -134], [87, -143], [154, -143], [154, -134], [201, -125], [201, -36], [204, 70], [194, 91], [147, 91], [147, 99.5], [112, 99.5], [112, 91], [-111, 91], [-111, 100.5], [-150, 100.5], [-150, 91], [-211, 85]];
  extrude(out, 'stone', plain, -1.2, TOP, WALL, { topSlot: 'roof', topColor: ROOF });
  box(out, 'stone', [-54.5, -1.2, 88], [40.4, 12.9, 143], PINK);
  box(out, 'trim', [-54.5, -1.2, 142], [40.4, 7.4, 147.7], CREAM);
  for (const x of COLUMNS) for (const z of ROWS) lathe(out, 'trim', [x, z], [[TOP - 0.1, 15, 15], [TOP + 9, 0, 0]], 4, DOME, { rotation: Math.PI / 4 });
  for (const x of COLUMNS) quad4(out, 'green', [x - 9.2, TOP + 0.6, 78], [x + 9.2, TOP + 0.6, 78], [x + 9.2, TOP + 0.6, -89], [x - 9.2, TOP + 0.6, -89], DEEP);
  for (const x of [-31, -5.4, 20.2]) lathe(out, 'trim', [x, -106], [[TOP - 0.1, 12, 12], [TOP + 9, 0, 0]], 4, DOME, { rotation: Math.PI / 4 });
  for (const [list, k, w] of [[TALL, 1, 1], [INNER, 0.675, 0.8]])
    for (const at of list) lathe(out, 'trim', at, [[-1, 4.4], [26 * k, 4.4], [29.5 * k, 6.2], [31 * k, 4.4], [66 * k, 4.2], [80 * k, 3], [98 * k, 1.4], [103.9 * k, 0]].map(([y, a]) => [y, a * w, a * w]), 4, WALL, { rotation: Math.PI / 4 });
  lathe(out, 'trim', [35.2, 137.4], [[-1, 3.6, 3.6], [26, 4.2, 4.2], [40, 2.6, 2.6], [50, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
  lathe(out, 'trim', [-44.8, 138.5], [[-1, 3.4, 3.4], [26.8, 3.8, 3.8], [38, 2.2, 2.2]], 4, PALE, { rotation: Math.PI / 4 });
  lathe(out, 'green', [-44.8, 138.5], [[38, 2.3, 2.3], [50, 0, 0]], 4, GREEN, { rotation: Math.PI / 4, capBottom: true });
  lathe(out, 'trim', [25, 121.7], [[12.6, 8.3, 8.3], [16.3, 7, 7]], 8, PALE);
  lathe(out, 'green', [25, 121.7], [[16.2, 6.2, 6.2], [20.5, 5.7, 5.7], [25.4, 0, 0]], 8, GREEN);
  lathe(out, 'gold', [2.8, 132.7], [[12.6, 4.6, 4.6], [16.3, 4, 4], [20, 0, 0]], 6, SILVER);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'trim', 'roof', 'canvas', 'green', 'gold', 'dark'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
