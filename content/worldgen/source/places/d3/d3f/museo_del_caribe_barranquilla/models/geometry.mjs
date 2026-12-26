/** The stone box of the Museo del Caribe, floating over its open entrance level and plaza ramp. */
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { foundation, outline, ramp, terrace } from './plan.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.88 },
  footing: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.71, metallic: 0.07 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.39 },
};
const c = {
  stone: rgb('c8c3ad'),
  shade: rgb('bcb7a2'),
  lip: rgb('b3ad9a'),
  concrete: rgb('b4b1a6'),
  paving: rgb('8f8a83'),
  riser: rgb('807b74'),
  rampWall: rgb('9a978b'),
  roof: rgb('a5a196'),
  beam: rgb('dedcd4'),
  white: rgb('e2dfd4'),
  dark: rgb('23282b'),
  glass: rgb('2f3a3e'),
  louver: rgb('4a4b49'),
  metal: rgb('565c5c'),
  bench: rgb('3a3836'),
  sign: rgb('4d4d48'),
};
// Heights: the box hangs 3.6 m above the terrace and is 24 m tall.
const under = 5.5,
  lipTop = 6.35,
  top = 29.4,
  slotLow = 9.6;
const west = -16.35,
  east = 13.95,
  front = 17.5,
  rear = -17.75;
const slot = [1.7, 4.75, 12.4];
const inner = 2.4;
const box = (out, role, x0, x1, y0, y1, z0, z1, color) =>
  abox(out, role, [x0, y0, z0], [x1, y1, z1], color);

/** Plan of the box above the slot sill: front and rear slabs with recessed sides. */
function plan(notched) {
  const w = west + inner,
    e = east - inner,
    [a, b, d] = slot;
  return [
    [west, front],
    ...(notched
      ? [
          [a, front],
          [a, d],
          [b, d],
          [b, front],
        ]
      : []),
    [east, front],
    [east, 15.9],
    [e, 15.9],
    [e, -13.9],
    [east, -13.9],
    [east, rear],
    [west, rear],
    [west, -13.9],
    [w, -13.9],
    [w, 15.9],
    [west, 15.9],
  ];
}

/** Walls of a plan ring (counterclockwise from above) with flat caps given as rectangles. */
function prism(out, role, ring, rects, y0, y1, color, { bottom = false, capRole, capColor } = {}) {
  ring.forEach(([x0, z0], i) => {
    const [x1, z1] = ring[(i + 1) % ring.length];
    quad4(out, role, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], color);
  });
  for (const [x0, x1, z0, z1] of rects) {
    const cap = (y) => [
      [x0, y, z1],
      [x1, y, z1],
      [x1, y, z0],
      [x0, y, z0],
    ];
    quad4(out, capRole ?? role, ...cap(y1), capColor ?? color);
    if (bottom) quad4(out, role, ...cap(y0).toReversed(), color);
  }
}

function mass(out) {
  const w = west + inner,
    e = east - inner,
    [a, b, d] = slot;
  const [, , [lipEast], [lipWest, lipFront]] = outline;
  // The projecting lip under the front wall, then the box itself.
  box(out, 'footing', lipWest, lipEast, under, lipTop, 15.2, lipFront, c.lip);
  const rearSlab = [west, east, rear, -13.9];
  prism(
    out,
    'stone',
    plan(false),
    [[west, east, 15.9, front], [w, e, -13.9, 15.9], rearSlab],
    under + 0.05,
    slotLow,
    c.stone,
    { bottom: true },
  );
  prism(
    out,
    'stone',
    plan(true),
    [
      [west, a, 15.9, front],
      [b, east, 15.9, front],
      [w, a, d, 15.9],
      [b, e, d, 15.9],
      [w, e, -13.9, d],
      rearSlab,
    ],
    slotLow,
    top,
    c.stone,
    { capRole: 'roof', capColor: c.roof },
  );
  // Roof slabs bridge the recessed sides.
  for (const [x0, x1] of [
    [west + 0.04, west + inner],
    [east - inner, east - 0.04],
  ])
    box(out, 'stone', x0, x1, top - 0.95, top - 0.04, -13.95, 15.95, c.lip);
}

function louvers(out, F, u0, u1, y0, y1, count) {
  for (let i = 0; i < count; i++) {
    const y = y0 + ((i + 0.3) * (y1 - y0)) / count;
    F(out, 'trim', u0, u1, y, y + Math.min(0.16, (0.35 * (y1 - y0)) / count), c.louver);
  }
}

/** The tall open cut in the front wall, with its pale cross beams. */
function openCut(out, detail) {
  const [a, b, d] = slot;
  quad4(
    out,
    'glass',
    [a, slotLow, d + 0.06],
    [b, slotLow, d + 0.06],
    [b, 25.4, d + 0.06],
    [a, 25.4, d + 0.06],
    c.dark,
  );
  const strip = (o, role, u0, u1, y0, y1, color) =>
    box(o, role, u0, u1, y0, y1, d + 0.1, d + 0.32, color);
  if (detail > 0)
    louvers(out, strip, a + 0.02, b - 0.02, slotLow + 0.3, 25, [0, 9, 20, 30][detail]);
  // Dark lining of the cut, so that it reads as a deep shadow and not as a stone niche.
  for (const [x, n] of [
    [a + 0.04, 1],
    [b - 0.04, -1],
  ]) {
    const p = [
      [x, slotLow, front - 1.1],
      [x, slotLow, d],
      [x, 25.4, d],
      [x, 25.4, front - 1.1],
    ];
    quad4(out, 'glass', ...(n > 0 ? p : p.toReversed()), c.glass);
  }
  for (const [y, h, z] of [
    [17.1, 0.55, front - 0.75],
    [13.3, 0.24, front - 0.75],
    [28.2, 0.5, front - 0.6],
    [28.2, 0.5, front - 2.3],
    [28.2, 0.5, front - 4],
  ])
    box(out, 'trim', a, b, y, y + h, z - 0.2, z + 0.2, c.beam);
}

function sides(out, detail) {
  for (const s of [1, -1]) {
    const wall = s > 0 ? east - inner : west + inner;
    const pane = (z0, z1, y0, y1, depth, color, role = 'glass') =>
      box(
        out,
        role,
        Math.min(wall + s * 0.01, wall + s * depth),
        Math.max(wall + s * 0.01, wall + s * depth),
        y0,
        y1,
        z0,
        z1,
        color,
      );
    // Louvered strip beside the front wall and the clerestory under the roof slab.
    pane(12.9, 15.88, under + 0.1, top - 1, 0.12, c.dark);
    pane(1.5, 12.8, 23.6, top - 1, 0.13, c.dark);
    // One narrow full-height window and the pale projecting box window.
    pane(7.2, 8.1, 8.6, 21.8, 0.11, c.glass);
    pane(-7.4, -2.4, 15.2, 21, 1.9, c.white, 'footing');
    const face = wall + s * 1.94;
    box(
      out,
      'glass',
      Math.min(face - 0.03, face + 0.03),
      Math.max(face - 0.03, face + 0.03),
      17,
      19.9,
      -6.2,
      -3.6,
      c.dark,
    );
    if (detail === 0) continue;
    const slats = (z0, z1) => (o, role, _a, _b, y0, y1, color) =>
      box(
        o,
        role,
        Math.min(wall + s * 0.15, wall + s * 0.42),
        Math.max(wall + s * 0.15, wall + s * 0.42),
        y0,
        y1,
        z0,
        z1,
        color,
      );
    louvers(out, slats(12.95, 15.85), 0, 0, under + 0.3, top - 1.1, [0, 12, 30, 44][detail]);
    louvers(out, slats(1.55, 12.75), 0, 0, 23.8, top - 1.1, [0, 4, 8, 12][detail]);
  }
}

/** The set-back entrance level: stone end block, louvered bays, glass doors and a pale kiosk. */
function entrance(out, detail) {
  const y = terrace.y,
    z = 14,
    back = terrace.back;
  // Block behind the passage that the mapped footway takes under the building.
  box(out, 'stone', west + 0.9, east - 2.6, foundation, under + 0.02, rear + 0.5, 6.62, c.shade);
  const bays = [
    ['stone', -14.9, -11.6, c.stone, 0.5],
    ['glass', -11.6, -7.9, c.dark, 0],
    ['footing', -7.9, -3.4, c.concrete, 0.25],
    ['glass', -3.4, 3.1, c.glass, -0.4],
    ['footing', 3.1, 5.6, c.white, 0.9],
    ['stone', 5.6, 6.8, c.shade, 0.1],
    ['glass', 6.8, 12.2, c.dark, 0],
  ];
  for (const [role, x0, x1, color, d] of bays)
    box(out, role, x0, x1, y - 0.1, under + 0.02, back, z + d, color);
  if (detail === 0) return;
  for (const [x0, x1] of [
    [-11.5, -8],
    [6.9, 12.1],
  ]) {
    const slats = (o, role, a, b, y0, y1, color) => box(o, role, a, b, y0, y1, z + 0.1, z + 0.4, color);
    louvers(out, slats, x0, x1, y, under - 0.1, [0, 5, 8, 9][detail]);
  }
  for (const x of [-1.8, 0, 1.6])
    box(out, 'trim', x - 0.05, x + 0.05, y, under, z - 0.36, z - 0.28, c.metal);
  box(out, 'glass', -7.2, -4.1, 3.1, 3.35, z + 0.2, z + 0.29, c.dark);
  for (const h of [3.05, 4.05])
    box(out, 'glass', 3.4, 5.3, h, h + 0.55, z + 0.85, z + 0.94, c.dark);
}

/** Terrace, ramp, the level stone wall on its left and the dark benches. */
function approach(out, detail) {
  const { x0, x1, foot, footY } = ramp,
    y = terrace.y,
    z = terrace.front,
    low = -5;
  box(out, 'footing', x0, x1, foundation, y, terrace.back - 0.1, z, c.paving);
  quad4(out, 'footing', [x0, footY, foot], [x1, footY, foot], [x1, y, z], [x0, y, z], c.paving);
  quad4(out, 'footing', [x1, low, foot], [x1, low, z], [x1, y, z], [x1, footY, foot], c.riser);
  quad4(out, 'footing', [x0, low, z], [x0, low, foot], [x0, footY, foot], [x0, y, z], c.riser);
  quad4(out, 'footing', [x0, low, foot], [x1, low, foot], [x1, footY, foot], [x0, footY, foot], c.riser);
  box(out, 'stone', x0 - 0.55, x0 - 0.04, low, 3.2, 20.5, 44, c.rampWall);
  if (detail === 0) return;
  const at = (v) => y + ((footY - y) * (v - z)) / (foot - z);
  for (const [x, v] of [
    [-6.5, 20],
    [8.5, 20.3],
    [-1, 23],
    [-4.5, 26.5],
    [11, 26],
    [4, 30],
    [-9.5, 31],
    [9.5, 34],
  ])
    box(out, 'trim', x - 2, x + 2, at(v) - 0.3, at(v) + 0.42, v - 0.28, v + 0.28, c.bench);
}

const glyphs = {
  D: [[0, 0, 0.26, 1], [0.74, 0.15, 1, 0.85], [0.26, 0.75, 0.74, 1], [0.26, 0, 0.74, 0.25]],
  L: [[0, 0, 0.26, 1], [0.26, 0, 1, 0.25]],
  M: [[0, 0, 0.22, 1], [0.78, 0, 1, 1], [0.22, 0.62, 0.78, 0.86]],
  U: [[0, 0, 0.26, 1], [0.74, 0, 1, 1], [0.26, 0, 0.74, 0.2]],
  S: [[0, 0.8, 1, 1], [0, 0.4, 1, 0.6], [0, 0, 1, 0.2], [0, 0.6, 0.26, 0.8], [0.74, 0.2, 1, 0.4]],
  E: [[0, 0, 0.26, 1], [0.26, 0.8, 1, 1], [0.26, 0.4, 0.9, 0.6], [0.26, 0, 1, 0.2]],
  O: [[0, 0, 0.26, 1], [0.74, 0, 1, 1], [0.26, 0.8, 0.74, 1], [0.26, 0, 0.74, 0.2]],
  C: [[0, 0, 0.26, 1], [0.26, 0.8, 1, 1], [0.26, 0, 1, 0.2]],
  A: [[0, 0, 0.26, 1], [0.74, 0, 1, 1], [0.26, 0.8, 0.74, 1], [0.26, 0.36, 0.74, 0.54]],
  R: [[0, 0, 0.26, 1], [0.74, 0.5, 1, 1], [0.26, 0.8, 0.74, 1], [0.26, 0.4, 0.74, 0.58], [0.66, 0, 0.94, 0.4]],
  I: [[0.32, 0, 0.68, 1]],
  B: [[0, 0, 0.26, 1], [0.74, 0, 1, 1], [0.26, 0.8, 0.74, 1], [0.26, 0.4, 0.74, 0.6], [0.26, 0, 0.74, 0.2]],
};
/** MUSEO DEL CARIBE in plain block letters over a rule, low on the left of the front wall. */
function sign(out, detail) {
  const z = front + 0.05,
    y = 8.05;
  const bar = (a, b, lo, hi) =>
    quad4(out, 'trim', [a, lo, z], [b, lo, z], [b, hi, z], [a, hi, z], c.sign);
  bar(-15.4, -7.68, y - 0.34, y - 0.2);
  if (detail < 2) {
    bar(-13.95, -11.3, y + 0.1, y + 0.7);
    bar(-10.68, -7.68, y + 0.1, y + 0.7);
    return;
  }
  bar(-15.4, -15.28, y - 0.2, y + 0.95);
  bar(-15.28, -14.3, y + 0.83, y + 0.95);
  bar(-15, -14.88, y - 0.2, y + 0.55);
  bar(-14.88, -14.3, y + 0.43, y + 0.55);
  bar(-14.42, -14.3, y - 0.2, y + 0.43);
  const write = (text, x, width, height, base) => {
    for (const letter of text) {
      for (const [a, lo, b, hi] of glyphs[letter])
        bar(x + a * width, x + b * width, base + lo * height, base + hi * height);
      x += width * 1.24;
    }
  };
  write('MUSEO', -13.95, 0.45, 0.72, y);
  for (const [letter, k] of [
    ['D', 2],
    ['E', 1],
    ['L', 0],
  ])
    write(letter, -11.13, 0.3, 0.2, y + k * 0.26);
  write('CARIBE', -10.68, 0.41, 0.72, y);
}

function make(out, detail) {
  mass(out);
  openCut(out, detail);
  sides(out, detail);
  entrance(out, detail);
  approach(out, detail);
  if (detail > 0) sign(out, detail);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
