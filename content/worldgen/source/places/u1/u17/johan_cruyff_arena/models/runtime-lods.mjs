/** The Johan Cruijff ArenA's four browser levels, from the curves and sizes of its master recipe. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { loft, normalFor, normalize, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  ajaxStrokes,
  archY,
  arenaName,
  eastSurface,
  outer,
  roofPoint,
  rounded,
  seat,
} from '../../../../../../../../packages/worldgen/scripts/cruyff-arena-model.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  aisles,
  band,
  beam,
  between,
  box,
  chairRows,
  cloth,
  face,
  openBox,
  pipe,
  pitch,
  ribbon,
  rod,
  seats,
  sheet,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0 },
  etfe: { slot: 'wall', graph: 'etfe_film', roughness: 0.25, metallic: 0 },
  plastic: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'molded-seat-and-paint',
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
    name: 'solar-modules-and-glazing',
    roughness: 0.24,
    metallic: 0.14,
  },
  translucentRoof: {
    slot: 'roof',
    localRef: 'palette:#f6f9f7',
    name: 'milky-translucent-roof-cladding',
    roughness: 0.48,
    metallic: 0,
    baseColorFactor: [1, 1, 1, 0.82],
    alphaMode: 'BLEND',
    doubleSided: true,
  },
};

const TAU = Math.PI * 2,
  FIELD = 10.5;
const white = [0.87, 0.89, 0.86],
  concrete = [0.61, 0.63, 0.6],
  red = [0.64, 0.018, 0.033],
  dark = [0.024, 0.039, 0.044],
  glass = [0.11, 0.18, 0.2],
  solar = [0.025, 0.053, 0.082],
  skin = [0.57, 0.61, 0.6],
  shell = [0.56, 0.59, 0.56],
  milky = [0.81, 0.87, 0.86];

const details = [
  { curve: 2, side: 1, roof: [0.25, 1], bowl: 14, rows: [1, 1], arch: 8 },
  { curve: 4, side: 1, roof: [0.25, 0.68, 0.82, 1], bowl: 28, rows: [2, 2], arch: 9 },
  { curve: 6, side: 2, roof: [0.25, 0.47, 0.68, 0.82, 1], rows: [3, 4], block: 1, arch: 18 },
  {
    curve: 14,
    side: 5,
    roof: [0.25, 0.4, 0.55, 0.68, 0.77, 0.86, 1],
    rows: [15, 18],
    block: 2,
    arch: 36,
  },
];

/** Cuts round the rounded plan: `curve` cells in each corner, `side` on each half of a straight. */
function around({ curve, side }) {
  // Where the outer corner arc begins, the inner opening's corner lies, and the arc ends.
  const quarter = [
    ...steps(side, 0, 0.0374),
    ...steps(curve / 2, 0.0374, 0.0932).slice(1),
    ...steps(curve / 2, 0.0932, 0.1729).slice(1),
    ...steps(side, 0.1729, 0.25).slice(1),
  ];
  const half = [...quarter, ...quarter.toReversed().slice(1).map((s) => 0.5 - s)];
  return [...half, ...half.slice(1).map((s) => s + 0.5)];
}
/** A level curve `dr` in or out from the roof's edge. */
const rim = (dr, y) => (s) => {
  const [x, , z] = outer(s * TAU);
  const k = 1 + dr / Math.hypot(x, z);
  return [x * k, y, z * k];
};
/** A curve on the fixed roof, `t` from the opening (0) to the edge (1), moved `reach` m outwards. */
const roofAt =
  (t, lift = 0, reach = 0) =>
  (s) => {
    const [p, q] = [roofPoint(s * TAU, 0), roofPoint(s * TAU, 1)];
    const [x, y, z] = roofPoint(s * TAU, t + reach / Math.hypot(q[0] - p[0], q[2] - p[2]));
    return [x, y + lift, z];
  };
const rise = (p, h) => [p[0], p[1] + h, p[2]];

/** The fixed roof falls from the opening to a level edge; seven rows of solar modules near the rim. */
function roof(out, level) {
  const cuts = around(details[level]);
  band(out, 'translucentRoof', cuts, roofAt(0), roofAt(0.25), milky, 'up');
  const { roof: rows } = details[level];
  cloth(out, 'metal', cuts, rows.map((t) => roofAt(t)), skin, 'up');
  // The lining follows the same folds; from afar it does with fewer, a little lower.
  const under = level === 1 ? [0.25, 0.68, 1] : rows;
  cloth(out, 'metal', cuts, under.map((t) => roofAt(t, level === 1 ? -0.5 : -0.12)), skin, 'down');
  const lift = [0.5, 0.35, 0.25, 0.18][level];
  const frames = [0.4, 0.43, 0.45];
  if (level === 0) {
    // The rows run together into one dark ring.
    const tone = between(solar, skin, 0.12);
    cloth(out, 'glass', cuts, [roofAt(0.69, lift), roofAt(0.94, lift)], tone, 'up');
  } else {
    const tone = between(solar, frames, level === 3 ? 0.02 : 0.06);
    for (let row = 0; row < 7; row++) {
      const edge = (reach) => roofAt(0.7 + row * 0.038, lift, reach);
      cloth(out, 'glass', cuts, [edge(-0.825), edge(0.825)], tone, 'up');
    }
  }
  edgeRing(out, level, cuts);
  for (const z of [-59, 59]) arch(out, level, z);
  for (const side of [-1, 1]) {
    leaf(out, level, side);
    if (level) girder(out, level, side * 35.5);
  }
  if (level < 2) return;
  // Every second module joint, and the purlins under the sheeting.
  for (let i = 0; level === 3 && i < 300; i++) {
    const line = [0.685, 0.945].map((t) => roofAt(t, lift + 0.03)(i / 300));
    ribbon(out, 'metal', ...line, 0.07, frames, [0, 1, 0]);
  }
  for (let i = 0; i < 100; i += level === 3 ? 1 : 2) {
    const line = [0.01, 0.68].map((t) => roofAt(t, 0.06)(i / 100));
    ribbon(out, 'metal', ...line, level === 3 ? 0.08 : 0.14, white, [0, 1, 0]);
  }
  for (const t of level === 3 ? [0.125, 0.25, 0.375, 0.5, 0.625] : [0.4]) {
    const line = roofAt(t, 0.07);
    for (let i = 1; i < cuts.length; i++)
      ribbon(out, 'metal', line(cuts[i - 1]), line(cuts[i]), 0.1, white, [0, 1, 0]);
  }
  for (let k = 0; k < 50; k++) roofFrame(out, level, k / 50);
}

/** One of the fifty triangular girders under the fixed roof. */
function roofFrame(out, level, s) {
  const top = (t) => roofAt(t, -0.15)(s),
    low = (t) => roofAt(t, -2.3)(s);
  const end = 0.94;
  rod(out, 'metal', low(0), low(end), level === 3 ? 0.18 : 0.24, white);
  if (level === 3) rod(out, 'metal', top(0), top(end), 0.24, white);
  const webs = level === 3 ? 10 : 2,
    a = s * TAU;
  for (let j = 0; j < webs; j++)
    for (const side of [1, -1])
      ribbon(
        out,
        'metal',
        low((j * end) / webs),
        top(((j + 1) * end) / webs),
        level === 3 ? 0.12 : 0.2,
        white,
        [side * Math.cos(a), 0, -side * Math.sin(a)],
      );
}

/** The grey edge tube over the fascia. */
function edgeRing(out, level, cuts) {
  const grey = [0.48, 0.51, 0.5];
  if (level === 3) {
    pipe(out, 'metal', cuts.map(rim(0, 52)), 1.3, grey, 6);
    band(out, 'metal', cuts, rim(-0.16, 51), rim(0, 51.5), [0.53, 0.57, 0.55], 'out');
    return;
  }
  if (level === 0) return;
  band(out, 'metal', cuts, rim(-0.2, 51), rim(0.55, 51.6), grey, 'out');
  band(out, 'metal', cuts, rim(0.55, 51.6), rim(-1, 52.25), grey, 'up');
}

/** A three-chord arch over 177 m that carries the rails of the moving roof. */
function arch(out, level, z) {
  const { arch: parts } = details[level];
  const at = (t) => -88.5 + 177 * t;
  const top = (t) => [at(t), archY(at(t)), z];
  const low = (side) => (t) => [
    at(t),
    archY(at(t)) - 1 - 5 * Math.sin(Math.PI * t),
    z + side * 3.2,
  ];
  const along = steps(parts);
  const sides = level === 3 ? 5 : 3;
  pipe(out, 'metal', along.map(top), [1, 0.85, 0.76, 0.72][level], white, sides);
  // From the skyline's distance the two lower chords read as one.
  for (const side of level ? [-1, 1] : [0])
    pipe(out, 'metal', along.map(low(side)), [1, 0.65, 0.6, 0.58][level], white, sides);
  if (level === 0) return;
  for (let j = 0; j < parts; j++)
    for (const side of [-1, 1]) {
      const [a, b, c, d] = [top(along[j]), top(along[j + 1]), low(side)(along[j]), low(side)(along[j + 1])];
      if (level < 3) {
        // A zigzag stands for the crossed braces, seen from outside.
        const [p, q] = j % 2 ? [c, b] : [a, d];
        for (const way of [1, -1])
          ribbon(out, 'metal', p, q, level === 1 ? 0.6 : 0.4, white, [0, way, way * side * 2]);
        continue;
      }
      rod(out, 'metal', a, d, 0.32, white);
      rod(out, 'metal', c, b, 0.32, white);
      rod(out, 'metal', c, a, 0.3, white);
      ribbon(out, 'metal', c, low(-side)(along[j + 1]), 0.24, white, [0, -1, 0]);
    }
  for (const dz of [-0.7, 0.7])
    strut(out, 'metal', [-88.5, 52, z + dz], [88.5, 52, z + dz], 0.32, 0.62, white);
  if (level === 1) return;
  for (let j = 3; j < 36; j += 3) {
    const [x, y] = low(0)(j / 36);
    rod(out, 'metal', [x, 52, z], [x, y, z], 0.26, white);
  }
}

/** A parked half of the sliding roof: milky sheets on a white grid, on trusses across. */
function leaf(out, level, side) {
  const parts = [2, 3, 6, 10][level];
  const at = (t, z, lift = 0.5) => {
    const x = 35.5 + 37 * t;
    return [side * x, archY(x) + lift, z];
  };
  const along = steps(parts);
  const up = [0, 1, 0];
  for (let j = 1; j < along.length; j++) {
    const [t, u] = [along[j - 1], along[j]];
    const sheet = [at(t, -59), at(u, -59), at(u, 59), at(t, 59)];
    face(out, 'translucentRoof', sheet, milky, up);
    const lines = [0, 5, 12, 36][level];
    for (let k = 0; k <= lines && lines; k++) {
      const z = -59 + (118 * k) / lines;
      ribbon(out, 'metal', at(t, z, 0.58), at(u, z, 0.58), [0, 0.3, 0.16, 0.08][level], white, up);
    }
    if (level < 3) continue;
    for (let k = 0; k < 9; k++) {
      const z = -59 + (118 * k) / 9;
      rod(out, 'metal', at(t, z, -1.6), at(u, z, -1.6), 0.15, white);
      for (const way of [1, -1])
        ribbon(out, 'metal', at(t, z, -1.6), at(u, z, 0.45), 0.09, white, [0, 0, way]);
    }
  }
  if (level === 0) return;
  for (const t of steps(level === 3 ? 10 : 2))
    ribbon(out, 'metal', at(t, -59, 0.6), at(t, 59, 0.6), level === 3 ? 0.1 : 0.3, white, up);
  if (level < 3) return;
  for (const z of [-59, 59])
    for (let j = 0; j < 8; j++) {
      const x = side * (37 + j * 4.8),
        y = archY(x);
      box(out, 'metal', [x - 0.38, y - 0.2, z - 0.5], [x + 0.38, y + 0.36, z + 0.5], [0.34, 0.38, 0.38]);
    }
}

/** The box girder along the opening, with loudspeakers and floodlights under it. */
function girder(out, level, x) {
  const line = (dx, y, size) => rod(out, 'metal', [x + dx, y, -59], [x + dx, y, 59], size, white);
  line(0, 53, level === 3 ? 0.46 : 0.6);
  line(-2.4, 59, level === 3 ? 0.38 : 0.5);
  line(2.4, 59, level === 3 ? 0.38 : 0.5);
  const bays = [0, 6, 8, 24][level];
  for (let k = 0; k < bays; k++) {
    const z = -59 + (118 * k) / bays,
      next = z + 118 / bays;
    for (const dx of [-2.4, 2.4])
      if (level === 1) ribbon(out, 'metal', [x, 53, z], [x + dx, 59, next], 0.4, white, [dx, 1, 0]);
      else rod(out, 'metal', [x, 53, z], [x + dx, 59, next], 0.24, white);
    if (level === 1) continue;
    const mid = (z + next) / 2;
    openBox(out, 'plastic', [x - 0.45, 50.7, mid - 0.55], [x + 0.45, 52.45, mid + 0.55], dark, '+y');
    const lamp = Math.sign(x) * 34.4;
    if (level < 3) continue;
    openBox(out, 'metal', [x - 1, 52.5, mid - 0.8], [x + 1, 52.9, mid + 0.8], white, '');
    openBox(out, 'metal', [lamp - 0.3, 51.2, mid - 0.32], [lamp + 0.3, 51.65, mid + 0.32], white, '-y');
    face(
      out,
      'glass',
      [
        [lamp - 0.3, 51.2, mid - 0.32],
        [lamp + 0.3, 51.2, mid - 0.32],
        [lamp + 0.3, 51.2, mid + 0.32],
        [lamp - 0.3, 51.2, mid + 0.32],
      ],
      [0.94, 0.97, 0.94],
      [0, -1, 0],
    );
  }
}

const seatRow =
  (tier, row, lift = 0) =>
  (s) =>
    rise(seat(s * TAU, tier, row), lift);

/** Two red tiers round the raised field, a glazed ring with a red board between them. */
function bowl(out, level) {
  const { bowl: round, rows, block } = details[level];
  const blocks = block ? aisles(40, block, 0.094) : undefined;
  const cuts = blocks?.cuts ?? round,
    lift = level > 1 ? 0.34 : 0;
  // Between the chairs some concrete shows.
  const tone = red.map((value, i) => value + (concrete[i] - value) * [0.2, 0.2, 0.08, 0.08][level]);
  // In the district level the upper tier runs on under the edge of the roof.
  const inRows = [27, [34, 37.6, 35, 35][level]];
  for (const tier of [0, 1]) {
    const shape = {
      cuts,
      rows: rows[tier],
      rake: (t) => seatRow(tier, t * inRows[tier]),
      color: () => tone,
    };
    if (level < 2) seats(out, shape);
    else
      chairRows(out, { ...shape, floor: concrete, aisle: (c) => (blocks.isAisle(c) ? concrete : undefined) });
    if (level < 2) continue;
    // Soffit and back, seen from the open concourses.
    const under = level === 3 ? 80 : 40,
      last = (h) => seatRow(tier, inRows[tier], h);
    band(out, 'concrete', under, seatRow(tier, 0, -0.65), last(-0.65), concrete, 'out');
    band(out, 'concrete', under, last(-0.65), last(lift), concrete, 'out');
  }
  // AJAX in white chairs, as strips just over the backs of the rows as each level draws them.
  const over = level > 1 ? 0.44 + (0.43 * 27 * 0.4) / rows[0] : 0.12;
  const chair = ([z, row]) => [-39 - row * 0.8, 11.2 + row * 0.4 + over, z];
  for (const [a, b] of level ? ajaxStrokes : []) ribbon(out, 'plastic', chair(a), chair(b), 2.7, white, [1, 2, 0]);
  const front = seatRow(0, 0, lift);
  band(out, 'concrete', cuts, seatRow(0, 0, -0.7), front, concrete, 'in');
  // The ring between the tiers: 7 m of glazing under the upper one, with the red board on it.
  const above = (h, back = 1) => (s) => {
    const [x, y, z] = seatRow(1, 0)(s);
    return [x * back, y + h, z * back];
  };
  if (level === 0) {
    band(out, 'glass', cuts, seatRow(0, 27), above(0), glass, 'in');
    return;
  }
  band(out, 'glass', cuts, above(-9), above(level > 1 ? -0.3 : 0), glass, 'in');
  band(out, 'plastic', cuts, above(-1.95, 0.998), above(-1.1, 0.998), red, 'in');
  if (level > 1) {
    band(out, 'concrete', cuts, above(-0.3, 0.998), above(lift, 0.998), white, 'in');
    band(out, 'glass', level === 3 ? 80 : 40, above(-9, 1.002), above(-0.6, 1.002), glass, 'out');
    for (let i = 0; i < 100; i += level === 3 ? 1 : 2) {
      const [p, q] = [above(-7, 0.997)(i / 100), above(-0.3, 0.997)(i / 100)];
      ribbon(out, 'metal', p, q, level === 3 ? 0.08 : 0.14, white, [-p[0], 0, -p[2]]);
    }
    stairHeads(out, level);
  }
  for (const side of [-1, 1]) screen(out, level, side);
}

function stairHeads(out, level) {
  for (let k = 0; k < 40; k++)
    for (const tier of [0, 1]) {
      const a = (k * TAU) / 40,
        o = transformed(out, a, seat(a, tier, tier ? 13 : 15));
      openBox(o, 'concrete', [-1.2, 0, -0.2], [1.2, 2.6, 3], white, level === 3 ? '-y +z' : '-y +z -x +x');
      face(
        o,
        'glass',
        [
          [-1, 0.4, -0.25],
          [1, 0.4, -0.25],
          [1, 2.3, -0.25],
          [-1, 2.3, -0.25],
        ],
        dark,
        [0, 0, -1],
      );
      if (level < 3) continue;
      const last = tier ? 35 : 27;
      const rail = (row, h) => rise(seat(a + 0.012, tier, row), h);
      rod(out, 'metal', rail(0, 1.4), rail(last, 1.4), 0.06, white);
      for (const t of steps(3)) rod(out, 'metal', rail(t * last, 0.3), rail(t * last, 1.4), 0.06, white);
    }
}

function screen(out, level, side) {
  const o = transformed(out, side > 0 ? 0 : Math.PI, [0, 45, side * 62]);
  openBox(o, 'plastic', [-7.5, 0, -0.5], [7.5, 6, 0.4], red, level === 1 ? '-x +x -y +y' : '');
  face(
    o,
    'glass',
    [
      [-7.2, 0.25, -0.56],
      [7.2, 0.25, -0.56],
      [7.2, 5.75, -0.56],
      [-7.2, 5.75, -0.56],
    ],
    dark,
    [0, 0, -1],
  );
  for (const x of level > 1 ? [-6, 6] : []) rod(o, 'metal', [x, 6, 0], [x, 13, 0], 0.14, white);
}

/** Fifty leaning frames, the ribbed shell they carry, and open ring concourses below. */
function facade(out, level) {
  const cuts = around(details[level]);
  const tone = level === 3 ? shell : between(shell, [0.62, 0.65, 0.62], 0.45);
  const along = level < 2 ? cuts : around({ curve: 6, side: 2 });
  const slope = (t) => rim(-10.16 + t * 10, 30 + t * 21);
  if (level === 0) band(out, 'metal', along, rim(-10.16, 30), rim(0, 52), tone, 'out');
  else sheet(out, 'metal', along, steps(level === 3 ? 6 : 1).map(slope), tone, 'out');
  if (level > 1) band(out, 'metal', around({ curve: 4, side: 2 }), rim(-10.5, 30), rim(-0.5, 51), tone, 'in');
  for (let k = 0; level && k < 50; k++) frame(out, level, k / 50);
  if (level < 2) {
    closedConcourses(out, level, cuts);
    return;
  }
  // Pale horizontal blades on the shell.
  for (let j = 0; level === 3 && j < 26; j++) {
    const at = (t) => rim(-9.95 + t * 10, 30 + t * 21);
    band(out, 'metal', along, at(j / 26), at((j + 0.45) / 26), [0.62, 0.65, 0.62], 'out');
  }
  const round = level === 3 ? around({ curve: 8, side: 3 }) : cuts;
  for (const y of level === 3 ? [4.1, 8, 10.4, 16.4, 23, 29] : [4.1, 9.5, 16.4, 23, 29]) {
    band(out, 'concrete', round, rim(-22, y), rim(-9.9, y + 0.02), concrete, 'up');
    band(out, 'concrete', round, rim(-22, y - 0.25), rim(-9.9, y - 0.25), concrete, 'down');
    band(out, 'concrete', round, rim(-9.9, y - 0.25), rim(-9.9, y + 0.25), white, 'out');
  }
  for (const y of [16.4, 23]) {
    const wall = (slot, low, high, color) =>
      band(out, slot, round, rim(-9.8, y + low), rim(-9.8, y + high), color, 'out');
    wall('metal', 0.2, 1.2, white);
    wall('glass', 1.2, 2.5, glass);
    wall('metal', 2.5, 3.8, white);
    band(out, 'metal', round, rim(-9.95, y), rim(-9.95, y + 3.8), white, 'in');
  }
  for (const x of [-71, -48, 48, 71])
    for (const z of [-92, -65, -37, 32, 61, 88])
      openBox(out, 'concrete', [x - 0.65, 0, z - 0.65], [x + 0.65, 10.4, z + 0.65], concrete, '-y +y');
  for (const x of [-84, 84]) {
    for (const z of [-52, 31])
      openBox(out, 'concrete', [x - 1.5, 0, z - 1.5], [x + 1.5, 10.4, z + 1.5], concrete, '-y');
    beam(out, 'concrete', [x, 8.8, -50], [x, 8.8, 29], 1.7, 1.1, concrete);
  }
}

/** A leaning frame with its red head and the red bay marks on the concourse walls. */
function frame(out, level, s) {
  const foot = rim(-14, 0)(s),
    knee = rim(-10, 29)(s),
    head = rim(0, 51.2)(s);
  const away = [foot[0], 0, foot[2]];
  if (level === 1) {
    ribbon(out, 'concrete', rim(-9.6, 30)(s), rim(0.25, 50.9)(s), 0.85, concrete, away);
    ribbon(out, 'plastic', rim(-0.2, 49.4)(s), rim(0.7, 51.2)(s), 1.3, red, away);
  } else {
    strut(out, 'concrete', foot, knee, 0.8, 1.3, concrete);
    strut(out, 'concrete', knee, head, 0.85, 1.35, concrete);
    if (level === 3) beam(out, 'plastic', rim(-0.55, 49.6)(s), rim(0, 51.3)(s), 0.95, 1.5, red);
    else ribbon(out, 'plastic', rim(0.2, 49.5)(s), rim(1, 51.2)(s), 1, red, away);
  }
  for (const y of [16.4, 23]) {
    const [p, q] = [rim(-9.45, y)(s), rim(-9.45, y + 3.8)(s)];
    ribbon(out, 'plastic', p, q, level === 1 ? 0.9 : 0.65, red, away);
  }
}

/** From afar the gaps between the concourse floors are shaded bands. */
function closedConcourses(out, level, cuts) {
  const deck = [0.66, 0.68, 0.65],
    gap = [0.4, 0.43, 0.39];
  const bands = level
    ? [
        [0, 3.9, gap],
        [3.9, 10.6, deck],
        [10.6, 16.2, gap],
        [16.2, 17.6, white],
        [17.6, 18.9, glass],
        [18.9, 20.2, white],
        [20.2, 22.8, gap],
        [22.8, 24.2, white],
        [24.2, 25.5, glass],
        [25.5, 30, between(white, gap, 0.25)],
      ]
    : [
        [0, 10.6, between(gap, deck, 0.6)],
        [10.6, 16.2, gap],
        [16.2, 23, between(white, gap, 0.45)],
        [23, 30, between(white, glass, 0.3)],
      ];
  for (const [low, high, color] of bands)
    band(out, color === glass ? 'glass' : 'concrete', cuts, rim(-10.16, low), rim(-10.16, high), color, 'out');
}

/** The nine-hole stair block at each end, laced like a football boot. */
function endStairs(out, level, side) {
  const o = transformed(out, side > 0 ? 0 : Math.PI, [-3.6, 0, side * 123]);
  const pale = [0.7, 0.71, 0.68];
  if (level < 2) {
    openBox(o, 'concrete', [-11.25, 0, -8.5], [11.25, 28.5, 5], between(concrete, pale, 0.5), '-y');
    for (let k = 0; k < 9; k++) {
      const center = [((k % 3) - 1) * 7.5, 8 + Math.floor(k / 3) * 7.6, 5.12];
      hole(o, center, level ? 6 : 4, [0.42, 0.43, 0.42]);
    }
    return;
  }
  const sides = level === 3 ? 20 : 6;
  for (let k = 0; k < 9; k++) portal(o, [((k % 3) - 1) * 7.5, 8 + Math.floor(k / 3) * 7.6], sides, pale);
  openBox(o, 'concrete', [-11.25, 0, -1.4], [11.25, 4.2, 5], concrete, '-y +y');
  openBox(o, 'concrete', [-11.25, 27, -1.4], [11.25, 28.5, 5], concrete, '');
  for (const x of [-11.25, 11.05])
    openBox(o, 'concrete', [x, 0, -8.5], [x + 0.2, 28.5, 4.96], concrete, '-y');
  for (const x of [-8, 0, 8])
    face(
      o,
      'glass',
      [
        [x - 2.4, 0.3, 5.06],
        [x + 2.4, 0.3, 5.06],
        [x + 2.4, 3.6, 5.06],
        [x - 2.4, 3.6, 5.06],
      ],
      glass,
      [0, 0, 1],
    );
  for (let flight = 0; flight < 6; flight++) {
    const y = 4 + flight * 4,
      way = flight % 2 ? 1 : -1;
    const [p, q] = [
      [way * -9, y, -5],
      [way * 9, y + 4, -5],
    ];
    beam(o, 'concrete', p, q, 4, 0.5, concrete);
    const rail = [rise(p, 1.2), rise(q, 1.2)].map((v) => [v[0], v[1], -2.95]);
    rod(o, 'metal', ...rail, 0.08, white);
  }
  for (let row = 0; row < 2; row++)
    for (const s of [-1, 1])
      rod(
        o,
        'metal',
        [s * 7.5, 8 + row * 7.6, 5.1],
        [-s * 7.5, 15.6 + row * 7.6, 5.1],
        level === 3 ? 0.17 : 0.24,
        [0.39, 0.43, 0.42],
      );
}

/** A dark disc that stands for an opening. */
function hole(o, [x, y, z], sides, color, r = 2.48) {
  const points = Array.from({ length: sides }, (_, i) => {
    const a = ((i + 0.5) * TAU) / sides;
    return [x + r * Math.cos(a), y + r * Math.sin(a), z];
  });
  o.addConvexPolygon('concrete', 'palette:#ffffff', points, [0, 0, 1], (p) => [p[0], p[1]], color);
}

/** One cell of the stair block's front with its round opening, 6.4 m deep. */
function portal(o, [cx, cy], sides, color) {
  const half = [3.75, 3.8],
    r = 2.48;
  const at = (i, reach, z) => {
    const a = ((i + 0.5) * TAU) / sides;
    const edge = Math.min(half[0] / Math.abs(Math.cos(a) || 1e-9), half[1] / Math.abs(Math.sin(a) || 1e-9));
    const d = reach ? edge : r;
    return [cx + d * Math.cos(a), cy + d * Math.sin(a), z];
  };
  for (let i = 0; i < sides; i++) {
    const a = ((i + 1) * TAU) / sides;
    // Where the cell's corner lies between two spokes, a triangle fills it.
    const corner = [cx + Math.sign(Math.cos(a)) * half[0], cy + Math.sign(Math.sin(a)) * half[1]];
    const [p, q] = [at(i, 1, 5), at(i + 1, 1, 5)];
    const onTwoEdges = Math.abs(p[0] - q[0]) > 1e-6 && Math.abs(p[1] - q[1]) > 1e-6;
    for (const [z, way] of [
      [5, 1],
      [-1.4, -1],
    ]) {
      const ring = [at(i, 0, z), at(i, 1, z), ...(onTwoEdges ? [[...corner, z]] : []), at(i + 1, 1, z), at(i + 1, 0, z)];
      for (let k = 1; k + 1 < ring.length; k++) triangle(o, 'concrete', [ring[0], ring[k], ring[k + 1]], color, [0, 0, way]);
    }
    face(o, 'concrete', [at(i, 0, 5), at(i, 0, -1.4), at(i + 1, 0, -1.4), at(i + 1, 0, 5)], color, [
      -Math.cos(a),
      -Math.sin(a),
      0,
    ]);
  }
}

/** A triangle that faces `facing`; `look` bends its shading towards the surface it is part of. */
function triangle(out, slot, points, color, facing, look) {
  const normal = normalFor(...points);
  const side = normal.reduce((sum, value, i) => sum + value * facing[i], 0) < 0 ? -1 : 1;
  const uv = [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ];
  let way = normal.map((value) => value * side);
  if (look) {
    const turn = look.reduce((sum, value, i) => sum + value * facing[i], 0) < 0 ? -1 : 1;
    way = normalize(way.map((value, i) => value * 0.2 + look[i] * turn * 0.8));
  }
  out.addTriangle(slot, 'palette:#ffffff', points, way, uv, color);
}

/** A corner core: two concrete shafts with portholes, glass between, dish-topped pylons, escalators. */
function cornerCore(out, level, sx, sz) {
  const o = transformed(out, (sx * Math.PI) / 2, [sx * 98, 0, sz * 59]);
  const shaft = [0.62, 0.64, 0.61];
  if (level < 2) {
    openBox(o, 'concrete', [-13, 0, -4], [13, 30.3, 4.02], shaft, '-y');
    face(
      o,
      'glass',
      [
        [-6, 0, 4.25],
        [6, 0, 4.25],
        [6, 30, 4.25],
        [-6, 30, 4.25],
      ],
      between(glass, white, 0.05),
      [0, 0, 1],
    );
  } else openBox(o, 'glass', [-6, 0, -4], [6, 31, 3.2], glass, '-y -x +x');
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -13 : 6;
    if (level > 1) openBox(o, 'concrete', [x0, 0, -4], [x0 + 7, 30, 4.02], shaft, '-y');
    for (let y = 4; level === 3 && y < 29; y += 4.2) hole(o, [s * 9.5, y, 4.06], 12, dark, 0.5);
    pylon(o, level, s * 9.5);
    for (const floor of [0, 1]) {
      const a = [s * 8, 8 + floor * 9.5, 0],
        b = [s * 32, 17.5 + floor * 9.5, -2];
      if (level === 0) continue;
      const tube = [0.21, 0.3, 0.26];
      beam(o, 'glass', rise(a, 1.4), rise(b, 1.4), 2.45, level === 1 ? 3.1 : 2.6, tube);
      if (level === 1) continue;
      beam(o, 'metal', a, b, 2.6, 0.5, white);
      for (let j = 0; level === 3 && j <= 20; j++) {
        const p = between(a, b, j / 20);
        ribbon(o, 'metal', [p[0], p[1] + 2.83, p[2] - 1.25], [p[0], p[1] + 2.83, p[2] + 1.25], 0.06, white, [0, 1, 0]);
      }
    }
  }
  if (level < 2) return;
  openBox(o, 'concrete', [-6, 29.5, 3.2], [6, 30, 4], white, '-z');
  const step = level === 3 ? 1.2 : 2.4;
  const out1 = [0, 0, 1],
    wide = level === 3 ? 0.06 : 0.12;
  for (let y = 1; y < 29.4; y += step) ribbon(o, 'metal', [-6, y, 3.26], [6, y, 3.26], wide, white, out1);
  for (let x = -6 + step; x < 5.9; x += step) ribbon(o, 'metal', [x, 0, 3.25], [x, 29.5, 3.25], wide, white, out1);
}

/** Four legs, 30 m high, under a white dish. */
function pylon(o, level, x) {
  const dish = [
    [59.2, 1.8],
    [60.5, 3.4],
    [60.7, 3.4],
  ];
  const round = [4, 6, 10, 24][level];
  const rings = (level < 3 ? [dish[0], dish[2]] : dish).map(([y, r]) => radialRing(y, r, r, round, [x, 0]));
  loft(o, 'metal', rings, white);
  if (level < 2) {
    const legs = level ? [-1.2, 1.2] : [0];
    for (const dx of legs) rod(o, 'metal', [x + dx, 30, 0], [x + dx, 59.4, 0], level ? 0.9 : 1.8, white);
    return;
  }
  for (const [dx, z, size] of [
    [-1.5, 0, 0.64],
    [1.5, 0, 0.64],
    [0, -1.65, 0.56],
    [0, 1.65, 0.56],
  ])
    pipe(o, 'metal', [[x + dx, 30, z], [x + dx, 59.6, z]], size, white, level === 3 ? 8 : 4);
  for (const y of level === 3 ? [38, 47, 55] : [47]) {
    strut(o, 'metal', [x + 1.5, y, 0], [x - 1.5, y, 0], 0.2, 0.2, white);
    strut(o, 'metal', [x, y, -1.65], [x, y, 1.65], 0.2, 0.2, white);
  }
}

/** Lower edge of the cushion skin, and the parts of a strip of it that the two eyes leave. */
const hem = (z) => 29 + 8 * Math.exp(-((z / 40) ** 2));
function strips(z) {
  const eye = [-59, 59].map((e) => 1 - ((z - e) / 21) ** 2).find((value) => value > -1e-9);
  if (eye === undefined) return [[hem(z), 52]];
  const half = 11.9 * Math.sqrt(Math.max(0, eye));
  return [
    [hem(z), Math.max(hem(z), 42.7 - half)],
    [Math.min(52, 42.7 + half), 52],
  ];
}

/** The 2018 east front: diamond cushions with two oval eyes round the old stair towers. */
function cushions(out, level) {
  const size = [0, 2, 1, 1][level];
  const edges = [-110, -80, -38, 38, 80, 110];
  const marks = size
    ? steps(72 / size, -108, 108)
    : [-95, -66, -52, -20, 0, 20, 52, 66, 95];
  const columns = [...new Set([...edges, ...marks])].sort((a, b) => a - b);
  const pale = [0.82, 0.86, 0.84],
    blue = [0.68, 0.75, 0.73];
  for (let i = 1; i < columns.length; i++) {
    const [z0, z1] = [columns[i - 1], columns[i]];
    // Both ends are read just inside the strip, where an eye begins or ends.
    const left = strips(z0 + 1e-6),
      right = strips(z1 - 1e-6);
    for (let part = 0; part < left.length; part++) {
      const [low0, high0] = left[part],
        [low1, high1] = right[part] ?? left[part];
      if (high0 - low0 < 0.01 && high1 - low1 < 0.01) continue;
      const region = [
        [z0, low0],
        [z1, low1],
        [z1, high1],
        [z0, high0],
      ];
      if (size) diamonds(out, level, region, size, [pale, blue]);
      else {
        const shape = region.filter((p, k) => !region.slice(0, k).some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01));
        fan(out, shape.map(([z, y]) => eastSurface(z, y)), i % 2 ? pale : between(pale, blue, 0.6));
      }
    }
  }
  if (level < 2) return;
  hems(out, level);
}

function fan(out, points, color, look) {
  const away = [points[0][0], 0, points[0][2]];
  for (let k = 1; k + 1 < points.length; k++)
    triangle(out, 'etfe', [points[0], points[k], points[k + 1]], color, away, look);
}

/** The diamonds of a strip, cut to its outline. Each cushion rises 0.42 m to its middle. */
function diamonds(out, level, region, size, [pale, blue]) {
  const [w, h] = [3 * size, 4.2 * size];
  const m0 = Math.floor((region[0][0] + 108 + 1e-6) / w);
  const rows = region.map((p) => (p[1] - 28) / h);
  for (let r = Math.floor(Math.min(...rows)); r < Math.max(...rows) - 1e-6; r++) {
    const node = (m, n) => [-108 + m * w, 28 + n * h];
    const even = (((m0 - r) % 2) + 2) % 2 === 0;
    // Two cushions meet along the cell's diagonal; each has its middle in the corner across.
    const [b, d] = even ? [node(m0 + 1, r), node(m0, r + 1)] : [node(m0, r), node(m0 + 1, r + 1)];
    const middles = even
      ? [
          [m0, r],
          [m0 + 1, r + 1],
        ]
      : [
          [m0 + 1, r],
          [m0, r + 1],
        ];
    for (const [m, n] of middles) {
      const center = node(m, n);
      let shape = [center, b, d];
      for (let k = 0; k < 4 && shape.length > 2; k++) shape = clip(shape, region[k], region[(k + 1) % 4]);
      if (shape.length < 3) continue;
      const tint = (((n + Math.floor((m - (n & 1)) / 2)) % 3) + 3) % 3 ? pale : blue;
      const bulge = ([z, y]) =>
        level === 1 ? 0 : 0.42 * Math.max(0, 1 - Math.abs(z - center[0]) / w - Math.abs(y - center[1]) / h);
      // All four faces of a cushion look nearly the same way, as its smooth film does.
      const height = Math.min(50, Math.max(31, center[1]));
      const at = (dz, dy) => eastSurface(center[0] + dz, height + dy);
      const film = normalFor(at(1, 0), at(-1, 0), at(0, 1));
      fan(out, shape.map((p) => eastSurface(...p, bulge(p))), tint, film);
    }
    const middle = [(b[0] + d[0]) / 2, (b[1] + d[1]) / 2];
    const inside = (p) => region.every((q, k) => leftOf(q, region[(k + 1) % 4], p) > -0.02);
    if (level < 3 || ![between(b, d, 0.1), middle, between(b, d, 0.9)].every(inside)) continue;
    ribbon(out, 'metal', eastSurface(...b, 0.06), eastSurface(...d, 0.06), 0.11, white, [-1, 0, 0]);
  }
}
const leftOf = (a, b, p) => {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / length;
};
/** The part of a polygon left of the line from a to b. */
function clip(polygon, a, b) {
  if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-6) return polygon;
  return polygon
    .flatMap((p, i) => {
      const q = polygon[(i + 1) % polygon.length];
      const [from, to] = [leftOf(a, b, p), leftOf(a, b, q)];
      const cut = from * to < -1e-9 ? [between(p, q, from / (from - to))] : [];
      return from >= -1e-6 ? [p, ...cut] : cut;
    })
    .filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-3);
}

/** White edge tubes round the cushion skin, and the bars across its eyes. */
function hems(out, level) {
  const sides = level === 3 ? 4 : 3,
    parts = level === 3 ? 60 : 22;
  const along = steps(parts, -110, 110);
  pipe(out, 'metal', along.map((z) => eastSurface(z, hem(z))), 0.4, white, sides);
  pipe(out, 'metal', along.map((z) => eastSurface(z, 52)), 0.36, white, sides);
  for (const e of [-59, 59]) {
    // The eye's outline from one side of the roof edge round to the other.
    const open = Math.asin((52 - 42.7) / 11.9);
    const turn = steps(level === 3 ? 40 : 16, Math.PI - open, TAU + open);
    const edge = turn.map((a) => eastSurface(e + 21 * Math.cos(a), 42.7 + 11.9 * Math.sin(a), 0.03));
    pipe(out, 'metal', edge.filter((p) => p[1] > 29), 0.32, white, sides);
    for (let z = e - 20; level === 3 && z < e + 20; z += 1.5) {
      const half = 11.9 * Math.sqrt(1 - ((z - e) / 21) ** 2);
      const [p, q] = [eastSurface(z, 42.7 - half), eastSurface(z, Math.min(52, 42.7 + half))];
      rod(out, 'metal', p, q, 0.06, white);
    }
  }
}

/** The entrance building over the road on the west side, with the office floors behind it. */
function entrance(out, level) {
  const gold = [0.75, 0.73, 0.59];
  for (const z of [-39, 34])
    openBox(out, 'concrete', [97, 0, z - 7], [112, 14, z + 7], white, level ? '-y +y' : '-y +y -x');
  openBox(out, 'metal', [96.5, 14, -46], [112, 27, 45.5], gold, level ? '' : '-x -y');
  if (level === 0) return;
  const away = [1, 0, 0];
  const pane = (slot, x, y, z, high, wide, color) =>
    face(
      out,
      slot,
      [
        [x, y, z],
        [x, y, z + wide],
        [x, y + high, z + wide],
        [x, y + high, z],
      ],
      color,
      away,
    );
  for (let y = 15.5; y < 26; y += 3.4) {
    if (level === 1) {
      for (let z = -44; z < 45; z += 7.4) pane('glass', 112.12, y, z, 2.35, 5, between(glass, gold, 0.12));
      continue;
    }
    for (let z = -44; z < 45; z += 3.7) {
      pane('glass', 112.06, y, z, 2.35, 2.5, glass);
      if (level === 3) box(out, 'metal', [111.9, y - 0.18, z - 0.24], [112.18, y + 0.12, z + 2.74], [0.72, 0.56, 0.18]);
    }
    if (level === 2) pane('metal', 112.1, y - 0.18, -44.2, 0.3, 89, [0.72, 0.56, 0.18]);
  }
  for (let floor = 0; floor < 8; floor++) {
    const y = 3 + floor * 3.6;
    const hidden = level === 1 ? '-x -z +z -y' : '-x';
    openBox(out, 'metal', [89.5, y, -44], [96.4, y + 0.3, 44], white, hidden);
    for (const z of level > 1 ? [-38, -27, 25, 37] : []) pane('glass', 96.45, y + 0.4, z - 4, 2.9, 8, glass);
  }
  for (const z of level > 1 ? [-38, 36] : [])
    for (let j = 0; j < 5; j++) pane('glass', 112.06, 0.3, z - 5 + j * 2, 2.9, 1.7, glass);
  if (level < 3) return;
  arenaName(transformed(out, Math.PI / 2, [112.2, 27.4, 0]));
}

function build(out, level) {
  bowl(out, level);
  pitch(out, level, { y: FIELD + 0.06, apron: [39.4, 62.2], depth: 0.6 });
  const under = [
    [-40, 9.85, -62],
    [40, 9.85, -62],
    [40, 9.85, 62],
    [-40, 9.85, 62],
  ];
  if (level > 1) face(out, 'concrete', under, concrete, [0, -1, 0]);
  facade(out, level);
  roof(out, level);
  for (const side of [-1, 1]) {
    endStairs(out, level, side);
    for (const x of [-1, 1]) cornerCore(out, level, x, side);
  }
  cushions(out, level);
  entrance(out, level);
}

const open = ['translucentRoof'];
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000, open });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000, open });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000, open });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000, open });
