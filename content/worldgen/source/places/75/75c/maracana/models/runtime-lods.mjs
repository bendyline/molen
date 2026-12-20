/** The Maracanã's four browser levels, modeled from the dimensions of its master (stadium-models.mjs). */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  aisles,
  band,
  beam,
  box,
  ellipse,
  face,
  hoop,
  pitch,
  seats,
  sheet,
  slab,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0 },
  plastic: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'seats-and-field-lines',
    roughness: 0.68,
    metallic: 0,
  },
  turf: {
    slot: 'foundation',
    localRef: 'palette:#fefefe',
    name: 'pitch-grass',
    roughness: 1,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dark-openings-and-panels',
    roughness: 0.24,
    metallic: 0.14,
  },
};

const TAU = Math.PI * 2;
const concrete = [0.59, 0.61, 0.58],
  pale = [0.8, 0.82, 0.79],
  steel = [0.35, 0.39, 0.39],
  white = [0.91, 0.92, 0.89],
  dark = [0.035, 0.047, 0.05],
  yellow = [0.84, 0.57, 0.065],
  blue = [0.06, 0.4, 0.65],
  gray = [0.67, 0.69, 0.62];
const E = (rx, rz, y, a) => [rx * Math.sin(a), y, rz * Math.cos(a)];

const details = [
  { round: 28, roof: [0, 0.26, 1], under: [0, 1], rows: [1, 1] },
  { round: 60, coarse: 40, roof: [0, 0.26, 1], under: [0, 1], rows: [3, 3] },
  {
    round: 120,
    coarse: 60,
    roof: [0, 0.13, 0.26, 0.5, 0.75, 1],
    under: [0, 0.26, 0.6, 1],
    rows: [5, 7],
    stairs: 40,
  },
  {
    round: 120,
    coarse: 120,
    roof: [0, 0.09, 0.18, 0.26, 0.39, 0.54, 0.7, 0.85, 1],
    under: [0, 0.13, 0.26, 0.4, 0.6, 0.8, 1],
    rows: [21, 27],
    stairs: 48,
    block: 2,
  },
];

function speckle(row, cell) {
  let h = Math.imul(row + 41, 2654435761) ^ Math.imul(cell + 97, 1597334677);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Curve at seat row `row` (0 to 70) of the master's bowl; the upper tier starts 2.7 m back. */
const seatRow = (row, tier) => {
  const gap = tier ? 2.7 : 0;
  return ellipse(43.5 + row * 0.99 + gap, 63.5 + row * 1.02 + gap, 1.35 + row * 0.415 + tier * 1.2);
};

function bowl(out, level) {
  const { rows, stairs, block = 1, coarse, round } = details[level];
  const blocks = stairs ? aisles(stairs, block, 0.14) : undefined;
  for (const [tier, from, to] of [
    [0, 0, 31],
    [1, 31, 70],
  ])
    seats(out, {
      cuts: blocks?.cuts ?? coarse ?? round,
      rows: rows[tier],
      stepped: level > 1,
      rake: (t) => seatRow(from + (to - from) * t, tier),
      aisle: (cell) => (blocks?.isAisle(cell) ? pale : undefined),
      color: (cell, row) => {
        // The chair mosaic: yellow and blue below, then blue with more and more gray to the top.
        const real = from + ((to - from) * (row + 0.5)) / rows[tier];
        const other = real < 28 ? yellow : gray,
          share = real < 28 ? 0.54 : 0.13 + (real - 28) * 0.015;
        // A cell stands for many chairs, so it only leans towards one of the two colors.
        const lean = level === 0 ? 0 : [0, 0.25, 0.4, 0.6][level];
        const amount = share + ((speckle(row, cell) < share ? 1 : 0) - share) * lean;
        return blue.map((value, i) => value + (other[i] - value) * amount);
      },
    });
  // Pitch wall, walkway between the tiers and rim.
  const cuts = coarse ?? round;
  band(out, 'concrete', cuts, ellipse(43.5, 63.5, 0), seatRow(0, 0), concrete, 'in');
  band(out, 'concrete', cuts, seatRow(31, 0), ellipse(76.89, 97.82, 14.21), pale, 'up');
  band(out, 'concrete', cuts, ellipse(76.89, 97.82, 14.21), seatRow(31, 1), pale, 'in');
  // The raking underside closes the bowl towards the concourses.
  const [foot, back] = level < 2 ? [ellipse(117, 137.5, 0), 16] : [ellipse(43.5, 63.5, 0.3), 31];
  band(out, 'concrete', cuts, foot, ellipse(116.4, 137.2, back), concrete, 'out');
  band(out, 'concrete', cuts, ellipse(116.4, 137.2, back), seatRow(70, 1), pale, 'out');
}

function build(out, level) {
  pitch(out, level);
  bowl(out, level);
  concourses(out, level);
  ribs(out, level);
  accessBlocks(out, level);
  for (const side of [1, -1]) ramp(out, side, level);
  roof(out, level);
}

function concourses(out, level) {
  const { round, coarse = round } = details[level];
  if (level < 2) {
    // From afar the open concourses read as a shaded wall behind floors and ribs.
    const shade = concrete.map((value) => value * 0.5);
    band(
      out,
      'concrete',
      coarse,
      ellipse(134, 154.5, 0),
      ellipse(134, 154.5, 27.6),
      level ? shade : (cell) => (cell % 2 ? concrete : shade),
      'out',
    );
    for (const y of level ? [5.83, 11.18, 16.58] : [16.58])
      slab(
        out,
        'concrete',
        coarse,
        ellipse(134, 154.5, y),
        ellipse(139, 159.5, y),
        0.7,
        concrete,
        level ? ['in'] : ['in', 'down'],
      );
    return;
  }
  for (const y of [0.26, 5.83, 11.18, 16.58])
    slab(
      out,
      'concrete',
      coarse,
      ellipse(117, 137.5, y),
      ellipse(139, 159.5, y),
      y < 1 ? 0.6 : 0.48,
      concrete,
      y < 1 ? ['in', 'down'] : ['in'],
    );
  if (level === 3)
    for (const y of [6.63, 11.98, 17.38])
      hoop(out, 'metal', 60, ellipse(138, 158.5, y), 0.07, 0.07, steel);
  for (let i = 0; i < 60; i++) {
    const a = (i * TAU) / 60,
      o = transformed(out, a, E(118, 138, 0.2, a));
    box(o, 'concrete', [-3.8, 0, -1], [3.8, 4.3, 1], pale);
    face(
      o,
      'glass',
      [
        [-2.9, 0.1, 1.04],
        [2.9, 0.1, 1.04],
        [2.9, 3.45, 1.04],
        [-2.9, 3.45, 1.04],
      ],
      dark,
      [0, 0, 1],
    );
    if (level === 3)
      for (let x = -2.5; x < 2.6; x += 1)
        box(o, 'metal', [x - 0.04, 0.1, 1.05], [x + 0.04, 3.45, 1.1], steel);
  }
}

/** Sixty ribs carry the roof ring; white concrete crowns curve out between them. */
function ribs(out, level) {
  if (level === 0) {
    const { round } = details[0];
    band(out, 'concrete', round, ellipse(137, 157, 27.6), ellipse(129, 147.5, 34), pale, 'out');
    return;
  }
  for (let i = 0; i < 60; i++) {
    const a = (i * TAU) / 60;
    const foot = E(136, 156.5, 0, a),
      knee = E(133.5, 153.5, 27.5, a),
      head = E(129, 147.5, 34.35, a);
    strut(out, 'concrete', foot, knee, 1.25, 1.7, concrete);
    if (level > 1) {
      strut(out, 'concrete', knee, head, 1.5, 1.8, concrete);
      strut(out, 'concrete', E(117, 137, 16.5, a), knee, 1, 1.35, pale);
    }
    const span = TAU / 60;
    const crown = (drop) => (t) => (s) =>
      E(132.1 + 5 * t, 151 + 6 * t, 32.7 - drop - 5.1 * t * t, a + span * (0.07 + 0.86 * s));
    const cuts = level === 3 ? [0, 0.3, 0.55, 0.8, 1] : level === 2 ? [0, 0.55, 1] : [0, 1];
    sheet(out, 'concrete', 1, cuts.map(crown(0)), pale, 'up');
    sheet(out, 'concrete', 1, (level === 1 ? cuts : [0, 1]).map(crown(0.12)), pale, 'down');
  }
}

/** Four rounded access blocks on the diagonals keep the outline of the 1950 stadium. */
function accessBlocks(out, level) {
  const half = 0.15 / TAU;
  for (const a of [0.43, -0.43, Math.PI + 0.43, Math.PI - 0.43]) {
    const cuts = steps([1, 2, 6, 10][level], a / TAU - half, a / TAU + half);
    for (const y of level ? [0.55, 5.65, 10.8, 15.95].slice(level === 1 ? 1 : 0) : [15.95])
      slab(
        out,
        'concrete',
        cuts,
        ellipse(136, 157, y),
        ellipse(150, 171, y),
        level ? 0.5 : 1.2,
        pale,
        level < 2 ? ['in'] : [],
      );
    if (level < 2) {
      const shade = pale.map((value) => value * 0.55);
      const wall = (y) => ellipse(148, 169, y);
      band(out, 'concrete', cuts, wall(0), wall(15.6), shade, 'out');
      continue;
    }
    for (let j = 0; j <= 8; j++) {
      const b = a - 0.15 + (j * 0.3) / 8;
      for (const [rx, rz] of [
        [137, 158],
        [149, 170],
      ])
        strut(out, 'concrete', E(rx, rz, 0, b), E(rx, rz, 15.6, b), 0.6, 0.6, pale);
    }
  }
}

/** The two monumental ramps: each a pair of decks on posts, meeting in a fan at the street. */
function ramp(out, side, level) {
  const o = transformed(out, side > 0 ? 0 : Math.PI);
  const x0 = 136,
    x1 = 254,
    w = 8.3;
  const deckAt = (x) => 15.5 - ((x - x0) / (x1 - x0)) * 14.1;
  for (const z of [-18.5, 18.5]) {
    const deck = (y) => [
      [x0, 15.5 + y, z - w],
      [x1, 1.4 + y, z - w],
      [x1, 1.4 + y, z + w],
      [x0, 15.5 + y, z + w],
    ];
    face(o, 'concrete', deck(0), concrete, [0, 1, 0]);
    if (level === 0) {
      for (const edge of [-w, w])
        face(
          o,
          'concrete',
          [
            [x0, 0, z + edge],
            [x1, 0, z + edge],
            [x1, 1.4, z + edge],
            [x0, 15.5, z + edge],
          ],
          pale.map((value) => value * 0.75),
          [0, 0, edge],
        );
      continue;
    }
    face(o, 'concrete', deck(-0.5), concrete, [0, -1, 0]);
    for (const edge of [z - w, z + w]) {
      beam(o, 'concrete', [x0, 15.5, edge], [x1, 1.4, edge], 0.27, 1.08, pale);
      if (level === 3) strut(o, 'metal', [x0, 16.18, edge], [x1, 2.08, edge], 0.1, 0.1, steel);
    }
    for (let x = x0 + 6; x < x1 - 4; x += [0, 25.8, 17.2, 8.6][level])
      for (const edge of level === 1 ? [z] : [z - w + 0.4, z + w - 0.4])
        strut(o, 'concrete', [x, 0, edge], [x, deckAt(x) - 0.4, edge], 0.76, 0.76, pale);
  }
  const at = (r, y) => (s) => {
    const a = -0.6 + 1.2 * s;
    return [216 + r * Math.cos(a), y, r * Math.sin(a)];
  };
  const fan = [2, 4, 8, 14][level];
  band(o, 'concrete', fan, at(38, 1.4), at(48, 0.04), pale, 'up');
  band(o, 'concrete', fan, at(38, 0), at(38, 1.4), pale, [-1, 0, 0]);
}

function roof(out, level) {
  const { round, coarse = round, roof: above, under } = details[level];
  // Sixty folds: every other step stands on a ridge (+0.6 m), the next in a valley.
  const fold = level > 1 ? (s) => (Math.round(s * 120) % 2 ? -0.6 : 0.6) : () => 0;
  const curve = (drop) => (t) => (s) => {
    const peak = t < 0.26 ? t / 0.26 : (1 - t) / 0.74;
    const y = 34.5 - drop + peak * (3.6 + fold(s));
    return E(60.2 + 68.8 * t, 80.3 + 67.2 * t, y, s * TAU);
  };
  sheet(out, 'membrane', round, above.map(curve(0)), white, 'up');
  const lining = [0.84, 0.86, 0.8];
  sheet(out, 'membrane', round, under.map(curve(level < 2 ? 0.4 : 0.25)), lining, 'down');
  // The photovoltaic rows lie just inside the compression ring.
  const panels = [0.13, 0.22, 0.27];
  const row = (d, y) => ellipse(125.4 + d, 143.9 + d, y);
  band(out, 'glass', round, row(0, 35.3), row(3.2, 35.1), panels, 'up');
  if (level < 2) {
    const ring = (y) => ellipse(129, 147.5, y);
    const lip = (y) => ellipse(60.2, 80.3, y);
    band(out, 'metal', round, ring(33.9), ring(35.1), steel, 'out');
    band(out, 'metal', round, lip(33.9), lip(34.5), steel, 'in');
  } else {
    hoop(out, 'metal', round, ellipse(129, 147.5, 34.44), 0.76, 0.76, steel);
    hoop(out, 'metal', coarse, ellipse(60, 80.1, 34.31), 0.36, 0.44, steel);
    hoop(out, 'metal', coarse, ellipse(78, 98, 38.9), 0.24, 0.24, steel);
  }
  if (level === 0) return;
  for (const a of [0.63, -0.63, Math.PI + 0.63, Math.PI - 0.63]) {
    const o = transformed(out, a, E(104, 123, 26, a));
    box(o, 'metal', [-7.5, 0, -0.5], [7.5, 6.4, 0.5], steel);
    if (level < 2) continue;
    face(
      o,
      'glass',
      [
        [-7.14, 0.28, -0.54],
        [7.14, 0.28, -0.54],
        [7.14, 6.13, -0.54],
        [-7.14, 6.13, -0.54],
      ],
      dark,
      [0, 0, -1],
    );
    for (const x of [-5.2, 5.2]) strut(o, 'metal', [x, 6.4, 0], [x, 10, 0], 0.18, 0.18, pale);
  }
  if (level === 1) return;
  const r = level === 3 ? 0.11 : 0.16;
  for (let i = 0; i < 60; i++) {
    const a = (i * TAU) / 60;
    const rim = E(129, 147.5, 34.6, a),
      high = E(78, 98, 38.95, a),
      low = E(78, 98, 32.4, a),
      inner = E(60, 80.1, 34.45, a);
    strut(out, 'metal', rim, high, r, r, steel);
    strut(out, 'metal', high, inner, r, r, steel);
    if (level < 3) continue;
    strut(out, 'metal', E(129, 147.5, 34, a), low, r, r, steel);
    strut(out, 'metal', low, inner, r, r, steel);
    strut(out, 'metal', low, high, 0.14, 0.14, pale);
    const o = transformed(out, a, E(60.1, 80.15, 34.2, a));
    box(o, 'metal', [-1.2, -0.45, -0.5], [1.2, 0, -0.1], steel);
  }
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 });
