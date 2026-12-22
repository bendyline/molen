/** Parken's four browser levels, modeled from the dimensions of its master (parken-stadium-model.mjs). */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  band,
  between,
  chairRows,
  face,
  openBox,
  pitch,
  ribbon,
  rod,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  membrane: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  plastic: {
    slot: 'trim',
    name: 'molded-seat-and-paint',
    localRef: 'palette:#ffffff',
    roughness: 0.68,
    metallic: 0,
  },
  turf: {
    slot: 'foundation',
    name: 'pitch-grass',
    localRef: 'palette:#fefefe',
    roughness: 1,
    metallic: 0,
  },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
};

const cream = [0.73, 0.72, 0.65],
  white = [0.84, 0.85, 0.81],
  concrete = [0.56, 0.57, 0.54],
  steel = [0.49, 0.53, 0.54],
  glass = [0.055, 0.105, 0.12],
  red = [0.64, 0.028, 0.027],
  dark = [0.025, 0.035, 0.04];
const FRONT = [0, 0, 1],
  INWARD = [0, 0, -1],
  UP = [0, 1, 0],
  DOWN = [0, -1, 0];

/** A window `lift` in front of a wall at z that looks along +z, or along -z with `way` -1. */
function pane(out, x0, x1, y0, y1, z, { color = glass, way = 1, slot = 'glass' } = {}) {
  const x = (x0 + x1) / 2;
  ribbon(out, slot, [x, y0, z], [x, y1, z], x1 - x0, color, [0, 0, way]);
}
/** A row of white bars in front of a window strip. */
function bars(out, xs, y0, y1, z, way = 1) {
  for (const x of xs)
    pane(out, x - 0.05, x + 0.05, y0, y1, z, { color: white, way, slot: 'metal' });
}
const range = (from, to, step) =>
  Array.from({ length: Math.floor((to - from) / step + 1e-6) + 1 }, (_, i) => from + i * step);

/** The stands: the side they stand on, width, distance of the first row, rows and stairs. */
const stands = [
  ...[Math.PI / 2, -Math.PI / 2].flatMap((angle) => [
    {
      angle,
      span: 130,
      start: 38.5,
      rows: 27,
      rise: 0.405,
      tread: 0.57,
      y0: 1.8,
      stairs: range(-57, 57, 19),
    },
    {
      angle,
      span: 128,
      start: 56.6,
      rows: 28,
      rise: 0.61,
      tread: 0.7,
      y0: 15.4,
      stairs: range(-55, 55, 22),
      upper: true,
    },
  ]),
  {
    angle: Math.PI,
    span: 91,
    start: 58.6,
    rows: 27,
    rise: 0.41,
    tread: 0.59,
    y0: 1.8,
    stairs: [-37, -18, 0, 18, 37],
  },
  {
    angle: Math.PI,
    span: 89,
    start: 75.6,
    rows: 27,
    rise: 0.6,
    tread: 0.68,
    y0: 16.4,
    stairs: [-34, -11, 11, 34],
    upper: true,
  },
  {
    angle: 0,
    span: 91,
    start: 58.6,
    rows: 19,
    rise: 0.43,
    tread: 0.71,
    y0: 1.25,
    stairs: [-31, 0, 31],
  },
  {
    angle: 0,
    span: 92,
    start: 72.4,
    rows: 5,
    rise: 0.46,
    tread: 0.76,
    y0: 10.2,
    stairs: [-31, 0, 31],
  },
];

function stand(out, { angle, span, start, rows, rise, tread, y0, stairs, upper }, level) {
  const o = transformed(out, angle, [0, 0, 0]);
  const half = span / 2;
  const spot = (x, row, by = 0) => [x, y0 + row * rise + by, start + row * tread];
  // Cuts along the rows: a narrow cell at every stair, blocks of chairs between them.
  const block = [Infinity, Infinity, 12, 3.1][level];
  const xs = [-half];
  const aisle = new Set();
  const fill = (to, parts) => {
    const from = xs.at(-1);
    for (let i = 1; i <= parts; i++) xs.push(from + ((to - from) * i) / parts);
  };
  for (const x of level < 2 ? [] : stairs) {
    fill(x - 0.83, Math.ceil((x - 0.83 - xs.at(-1)) / block));
    aisle.add(xs.length - 1);
    fill(x + 0.83, 1);
  }
  fill(half, Math.ceil((half - xs.at(-1)) / block) || 1);
  const cuts = xs.map((x) => (x + half) / span);
  const line = (row, by) => (s) => spot(-half + s * span, row, by);
  const stair = (cell) => (aisle.has(cell) ? concrete : undefined);
  // No chairs where the glazed stair towers stand in the corners.
  const atTower = (s, row) => {
    const [x, , z] = spot(-half + s * span, row);
    const world = [
      x * Math.cos(angle) + z * Math.sin(angle),
      z * Math.cos(angle) - x * Math.sin(angle),
    ];
    return Math.hypot(Math.abs(world[0]) - 49, Math.abs(world[1]) - 65.5) < 5.6;
  };
  if (level === 3)
    chairRows(o, {
      cuts,
      rows,
      rake: (t) => line(t * rows),
      lift: 0.1,
      share: 0.72,
      floor: concrete,
      aisle: stair,
      color: (cell, row, s) => {
        if (atTower(s, row)) return concrete;
        const tone = 0.92 + (((cell * 7 + row * 5) % 9) / 8) * 0.16;
        return red.map((value) => value * tone);
      },
    });
  else {
    const steps = Math.max(1, Math.round((rows * [0, 2.4, 8][level]) / 27));
    for (let j = 0; j < steps; j++) {
      const tint = between(red, concrete, level === 2 ? 0.04 + 0.12 * (j % 2) : 0.08);
      const [low, high] = [j, j + 1].map((k) => line((k * rows) / steps));
      band(o, 'plastic', cuts, low, high, (cell) => stair(cell) ?? tint, 'up');
    }
    if (level === 1)
      for (const x of stairs)
        ribbon(o, 'concrete', spot(x, 0, 0.12), spot(x, rows, 0.12), 1.7, concrete, [0, 1, -0.6]);
  }
  const flat = (points, color, way) => face(o, 'concrete', points, color, way);
  // The wall under the first row, the raking underside, the rear edge and the cheeks.
  const foot = upper ? y0 - 0.3 : 0;
  if (start < 70)
    flat(
      [spot(-half, 0), spot(half, 0), [half, foot, start], [-half, foot, start]],
      concrete.map((v) => v * 0.6),
      INWARD,
    );
  flat(
    [
      spot(-half, 0, -0.26),
      spot(half, 0, -0.26),
      spot(half, rows, -0.66),
      spot(-half, rows, -0.66),
    ],
    concrete,
    DOWN,
  );
  flat(
    [
      spot(-half, rows, -0.66),
      spot(half, rows, -0.66),
      spot(half, rows, 0.1),
      spot(-half, rows, 0.1),
    ],
    concrete,
    FRONT,
  );
  if (level)
    for (const x of [-half, half])
      flat(
        [spot(x, 0, -0.26), spot(x, rows, -0.66), spot(x, rows, 0.1), spot(x, 0, 0.1)],
        concrete,
        [x, 0, 0],
      );
  if (level === 0) return;
  for (const x of stairs) {
    const [, y, z] = spot(x, Math.floor(rows * 0.48));
    if (level > 1)
      openBox(
        o,
        'concrete',
        [x - 1.65, y + 0.45, z - 0.2],
        [x + 1.65, y + 2.3, z + 1],
        cream,
        level === 3 ? '-y' : '-y +z',
      );
    pane(o, x - 1.4, x + 1.4, y, y + 2.03, z - 0.26, { color: dark, way: -1 });
  }
  if (level < 3 || !upper) return;
  for (const x of range(-half + 3, half, 8)) {
    strut(o, 'concrete', [x, 0, start + 4], spot(x, rows - 1, -0.7), 0.65, 1, concrete);
    strut(
      o,
      'concrete',
      [x, 0, start + rows * tread - 1],
      spot(x, rows - 1, -0.8),
      0.65,
      0.8,
      concrete,
    );
  }
}

/** The long sides: glazed boxes between the tiers and the street front of posts and tall windows. */
function longSide(out, angle, level) {
  const o = transformed(out, angle, [0, 0, 0]);
  openBox(o, 'concrete', [-65, 12.7, 54], [65, 13.1, 57], cream, '');
  pane(o, -65, 65, 13.1, 15, 54.02, { way: -1 });
  openBox(o, 'concrete', [-65, 15, 54], [65, 15.35, 57], cream, '');
  if (level > 1) bars(o, range(-64, 64, level === 3 ? 2.8 : 8), 13.1, 15, 53.95, -1);
  openBox(o, 'concrete', [-66, 0, 77], [66, 28.6, 79], cream, '-y');
  // The far levels draw every second bay twice as wide.
  const bay = level === 0 ? 16 : 8,
    wide = bay / 8;
  for (const x of range(-62, 62, bay)) {
    if (level > 1) openBox(o, 'concrete', [x - 0.55, 0, 79], [x + 0.55, 33, 80.1], cream, '-y -z');
    else if (level === 1)
      pane(o, x - 0.65, x + 0.65, 0, 33, 80, { color: cream, slot: 'concrete' });
    if (x < 60 || level)
      for (const y of [2, 8.3, 18, 23]) {
        const [x0, x1] = [x + 0.8 * wide, x + 6.7 * wide].map((v) => Math.min(v, 65.8));
        const y1 = y + (y < 10 ? 4.3 : 3);
        pane(o, x0, x1, y, y1, 79.06);
        if (level > 1 && x < 60)
          bars(
            o,
            (level === 3 ? [1, 2, 3] : [2]).map((k) => x + 0.8 + k * 1.475),
            y,
            y1,
            79.12,
          );
      }
    if (level > 1) strut(o, 'concrete', [x, 34.3, 78], [x, 33.5, 61], 0.75, 1.1, cream);
  }
  if (level)
    for (const y of [7, 15, 21.5, 27.2])
      openBox(
        o,
        'concrete',
        [-66, y, 79],
        [66, y + 0.55, 79.95],
        cream,
        level === 1 ? '-x +x -y -z' : '-z',
      );
}

/** The south end (B): a street wall with square windows; the north end (D): eight office floors. */
function ends(out, level) {
  const b = transformed(out, Math.PI, [0, 0, 0]);
  openBox(b, 'concrete', [-47, 0, 95], [47, 29.5, 97], cream, '-y');
  const bay = level === 0 ? 16 : 8,
    wide = bay / 8;
  for (const x of range(-43, 43, bay)) {
    if (level > 1) openBox(b, 'concrete', [x - 0.5, 0, 97], [x + 0.5, 34, 98.2], cream, '-y -z');
    else if (level === 1)
      pane(b, x - 0.6, x + 0.6, 0, 34, 98.1, { color: cream, slot: 'concrete' });
    for (const y of [2, 9, 20, 25])
      pane(b, x + 0.8 * wide, Math.min(x + 6.7 * wide, 46.8), y, y + 3.7, 97.08);
  }
  openBox(b, 'concrete', [-45, 12.4, 74.4], [45, 15.3, 77], cream, '-x +x -y +z');
  pane(b, -45, 45, 13.1, 15.1, 74.32, { way: -1 });
  face(
    b,
    'concrete',
    [
      [-45, 15.3, 75.6],
      [45, 15.3, 75.6],
      [45, 16.4, 75.6],
      [-45, 16.4, 75.6],
    ],
    cream,
    INWARD,
  );

  openBox(out, 'concrete', [-47, 0, 80], [47, 32.6, 99], cream, '-y');
  // Passages behind the two parts of the family stand.
  for (const [y0, z0, y1, z1] of [
    [9.2, 71.9, 10.2, 72.4],
    [12, 76.2, 12, 80],
  ])
    face(
      out,
      'concrete',
      [
        [-46, y0, z0],
        [46, y0, z0],
        [46, y1, z1],
        [-46, y1, z1],
      ],
      concrete,
      [0, 1, -1],
    );
  for (const [z, way] of [
    [79.92, -1],
    [99.08, 1],
  ])
    for (let floor = way < 0 ? 3 : 0; floor < 8; floor++) {
      const y = 1.1 + floor * 3.9;
      pane(out, -46, 46, y, y + 2.25, z, { way });
      if (level > 1)
        bars(out, range(-45, 45, level === 3 ? 2.5 : 5), y, y + 2.25, z + way * 0.06, way);
    }
  for (const x of [-31, 0, 31]) {
    if (level === 0) {
      // Only the canopies over the three entrances.
      openBox(out, 'metal', [x - 5, 3.42, 99], [x + 5, 3.67, 103], white, '-x +x -y -z');
      continue;
    }
    openBox(out, 'concrete', [x - 4.5, 0, 99], [x + 4.5, 3.4, 101], cream, '-y -z');
    pane(out, x - 3.8, x + 3.8, 0.15, 2.8, 101.06);
    openBox(out, 'metal', [x - 5, 3.42, 99], [x + 5, 3.67, 103], white, '-z');
  }
}

/** Four eight-storey corner blocks, each with a round glazed stair tower towards the pitch. */
function offices(out, level) {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [cx, cz] = [sx * 61.4, sz * 81.3];
      const block = transformed(out, 0, [cx, 0, cz]);
      openBox(block, 'concrete', [-12.6, 0, -16.1], [12.6, 32.6, 16.1], cream, '-y');
      if (level > 1)
        openBox(
          block,
          'concrete',
          [-12.85, 32.6, -16.35],
          [12.85, 33, 16.35],
          cream,
          level === 3 ? '' : '-y',
        );
      openBox(block, 'metal', [-6, 32.6, -7], [6, 35, 7], steel, '-y');
      for (const z of level === 0 ? [0] : range(-5, 5, 2))
        if (level === 3) openBox(block, 'metal', [-5, 35, z - 0.2], [5, 35.4, z + 0.2], dark, '-y');
        else
          ribbon(
            block,
            'metal',
            [-5, 35.12, z],
            [5, 35.12, z],
            level ? 0.5 : 6,
            level ? dark : between(dark, steel, 0.6),
            UP,
          );
      for (let side = 0; side < 4; side++) {
        const angle = (side * Math.PI) / 2;
        const outside = side % 2 ? sx * Math.sin(angle) > 0 : sz * Math.cos(angle) > 0;
        if (level === 0 && !outside) continue;
        const wall = transformed(out, angle, [cx, 0, cz]);
        const [half, deep] = side % 2 ? [16.1, 12.6] : [12.6, 16.1];
        for (let floor = 0; floor < 8; floor++) {
          const y = 1.25 + floor * 3.85;
          pane(wall, 1 - half, half - 1, y, y + 2, deep + 0.06);
          if (level > 1)
            bars(wall, range(2 - half, half - 1.2, level === 3 ? 2.5 : 5), y, y + 2, deep + 0.12);
        }
      }
      tower(out, sx, sz, level);
    }
}

function tower(out, sx, sz, level) {
  const centre = [sx * 49, sz * 65.5];
  const from = Math.atan2(-sx, -sz) / (Math.PI * 2) - 0.25;
  const round = (r, y) => (s) => {
    const a = (from + s / 2) * Math.PI * 2;
    return [centre[0] + r * Math.sin(a), y, centre[1] + r * Math.cos(a)];
  };
  // `band` looks from the middle of the pitch, so the half drum is drawn facet by facet.
  const drum = (slot, r0, y0, r1, y1, cuts, color) => {
    for (let i = 0; i < cuts; i++) {
      const [s, t] = [i / cuts, (i + 1) / cuts];
      const middle = round(1, 0)((s + t) / 2);
      const way = [middle[0] - centre[0], y0 === y1 ? 9 : 0, middle[2] - centre[1]];
      face(
        out,
        slot,
        [round(r0, y0)(s), round(r0, y0)(t), round(r1, y1)(t), round(r1, y1)(s)],
        color,
        way,
      );
    }
  };
  const cuts = [5, 10, 14, 24][level];
  const tint = level === 0 ? between(glass, white, 0.12) : glass;
  drum('glass', 5.2, 0, 5.2, 30.7, cuts, tint);
  drum('metal', 5.2, 30.75, 0.05, 30.75, cuts, white);
  if (level === 0) return;
  const size = [0, 0.26, 0.2, 0.18][level];
  for (let floor = 0; floor < 8; floor++) {
    const y = 1 + floor * 3.85;
    drum('metal', 5.27, y - size / 2, 5.27, y + size / 2, cuts, white);
  }
  if (level < 2) return;
  const posts = level === 3 ? 20 : 10;
  for (let i = 0; i <= posts; i++) {
    const [low, high] = [round(5.25, 0.3)(i / posts), round(5.25, 30.7)(i / posts)];
    ribbon(out, 'metal', low, high, level === 3 ? 0.08 : 0.12, white, [
      low[0] - centre[0],
      0,
      low[2] - centre[1],
    ]);
  }
}

/** The flat canopies with their rooflights, trusses, floodlights and the rails of the moving roof. */
function canopies(out, level) {
  const lower = (z) => 31 + (3.25 * (z - 46)) / 34;
  for (const angle of [Math.PI / 2, -Math.PI / 2]) {
    const o = transformed(out, angle, [0, 0, 0]);
    openBox(o, 'metal', [-68, 34.5, 45.8], [68, 35.2, 82], white, '');
    for (const x of range(-61, 61, 10))
      ribbon(
        o,
        'glass',
        [x, level < 2 ? 35.3 : 35.26, 53],
        [x, level < 2 ? 35.3 : 35.26, 78],
        level ? 1.1 : 1.6,
        glass,
        UP,
      );
    openBox(o, 'metal', [-98, 35.25, 46.5], [98, 35.57, 48], steel, level === 3 ? '' : '-x +x -y');
    if (level === 3) {
      rod(o, 'metal', [-67, 36.3, 81], [67, 36.3, 81], 0.08, steel);
      for (const x of range(-67, 67, 3.35))
        rod(o, 'metal', [x, 35.2, 81], [x, 36.3, 81], 0.07, steel);
    }
    if (level === 0) continue;
    if (level > 1)
      for (const x of range(-93, 92, level === 3 ? 5 : 10)) {
        openBox(o, 'metal', [x - 0.7, 35.57, 46.2], [x + 0.7, 35.9, 48.2], steel, '-y');
        if (level === 3)
          openBox(o, 'metal', [x - 0.2, 35.9, 46.55], [x + 0.2, 36.1, 47.85], dark, '-y');
      }
    const size = [0, 0.34, 0.3, 0.28][level];
    for (const z of level === 1 ? [46] : [46, 80]) {
      rod(o, 'metal', [-68, lower(z), z], [68, lower(z), z], size, steel);
      const bays = level === 3 ? 24 : 12;
      for (let i = 0; i < bays; i++) {
        const [x0, x1] = [i, i + 1].map((k) => -68 + (136 * k) / bays);
        const [y0, y1] = i % 2 ? [34.5, lower(z)] : [lower(z), 34.5];
        rod(o, 'metal', [x0, y0, z], [x1, y1, z], size * 0.8, steel);
      }
    }
    if (level === 1) continue;
    for (const x of range(-65, 65, 10)) {
      rod(o, 'metal', [x, lower(46), 46], [x, lower(80), 80], 0.3, steel);
      const panels = level === 3 ? 6 : 3;
      for (let i = 0; i < panels; i++) {
        const [z0, z1] = [i, i + 1].map((k) => 46 + (33 * k) / panels);
        rod(o, 'metal', [x, 34.5, z0], [x, lower(z1), z1], 0.24, steel);
        if (level === 3 || i % 2) rod(o, 'metal', [x, lower(z0), z0], [x, 34.5, z1], 0.24, steel);
      }
    }
    const lamps = range(-64, 64, level === 3 ? 3.1 : 6.2);
    for (const x of lamps) {
      openBox(
        o,
        'metal',
        [x - 0.6, 30.75, 44.8],
        [x + 0.6, 31.4, 45.3],
        dark,
        level === 3 ? '' : '+y +z',
      );
      pane(o, x - 0.5, x + 0.5, 30.85, 31.3, 44.76, { color: [0.81, 0.87, 0.8], way: -1 });
    }
  }
  for (const angle of [0, Math.PI]) {
    const o = transformed(out, angle, [0, 0, 0]);
    openBox(o, 'metal', [-47, 34.1, 67.5], [47, 34.6, 99.5], white, '');
    if (level === 0) continue;
    const under = (z) => 31 + (2.8 * (z - 68)) / 31;
    for (const y of [31, 34]) rod(o, 'metal', [-47, y, 67], [47, y, 67], 0.3, steel);
    const bays = [0, 10, 12, 20][level];
    for (let i = 0; i < bays; i++) {
      const [x0, x1] = [i, i + 1].map((k) => -47 + (94 * k) / bays);
      rod(
        o,
        'metal',
        [x0, i % 2 && level < 3 ? 34 : 31, 67],
        [x1, i % 2 && level < 3 ? 31 : 34, 67],
        0.2,
        steel,
      );
    }
    if (level === 1) continue;
    for (const x of range(-43, 43, level === 3 ? 9 : 14.3)) {
      rod(o, 'metal', [x, under(68), 68], [x, under(99), 99], 0.28, steel);
      for (const z of [68, 74, 80, 86, 92])
        rod(o, 'metal', [x, under(z), z], [x, 34.1, z + 6], 0.2, steel);
    }
  }
}

/** Thirteen arched box girders parked over the north end, the folded roof cloth between them. */
const arch = (x) => 35.7 + 4.7 * Math.max(0, 1 - (x / 47) ** 2) ** 0.68;
function parkedRoof(out, level) {
  const bays = [10, 14, 20, 32][level];
  // Closer together near the ends, where the arch is steep.
  const xs = steps(bays).map((t) => (level === 3 ? -47 + 94 * t : -47 * Math.cos(Math.PI * t)));
  const z = (girder) => 72.5 + girder * 1.96;
  const at = (x, y, depth) => [x, y, depth];
  const cloth = (z0, y0, z1, y1, way) => {
    for (let i = 1; i < xs.length; i++) {
      const [a, b] = [xs[i - 1], xs[i]];
      const points = [
        at(a, arch(a) + y0, z0),
        at(b, arch(b) + y0, z0),
        at(b, arch(b) + y1, z1),
        at(a, arch(a) + y1, z1),
      ];
      face(out, 'membrane', points, white, way);
    }
  };
  const folds = [1, 2, 2, 6][level];
  if (level === 0) cloth(z(0), 0, z(12), 0, UP);
  else
    for (let girder = 0; girder < 12; girder++)
      for (let k = 0; k < folds; k++) {
        const [t, u] = [k / folds, (k + 1) / folds];
        const sag = (v) => 0.05 - 1.25 * Math.sin(v * Math.PI);
        cloth(z(girder) + 1.96 * t, sag(t), z(girder) + 1.96 * u, sag(u), UP);
      }
  if (level < 2) cloth(z(0), -1.3, z(12), -1.3, DOWN);
  else
    for (let girder = 0; girder < 12; girder++) {
      cloth(z(girder), -0.4, z(girder + 0.5), -1.4, DOWN);
      cloth(z(girder + 0.5), -1.4, z(girder + 1), -0.4, DOWN);
    }
  for (const [girder, side] of [
    [0, -1],
    [12, 1],
  ]) {
    if (level < 2) {
      // The lattice of the outer girders, seen against the shade behind it.
      const depth = z(girder) + side * 0.5;
      const tone = between(white, steel, 0.5);
      for (let i = 1; i < xs.length; i++) {
        const [a, b] = [xs[i - 1], xs[i]];
        const points = [
          at(a, arch(a) - 3.1, depth),
          at(b, arch(b) - 3.1, depth),
          at(b, arch(b), depth),
          at(a, arch(a), depth),
        ];
        face(out, 'metal', points, level === 1 ? tone.map((v) => v * (i % 2 ? 0.9 : 1.05)) : tone, [
          0,
          0,
          side,
        ]);
      }
      continue;
    }
    for (const plane of level === 3 ? [-0.48, 0.48] : [side * 0.48])
      lattice(out, xs, z(girder) + plane);
    cloth(z(girder) + side * 0.9 - 0.05, -3.1, z(girder) + side * 0.9 + 0.05, -3.1, DOWN);
  }
  if (level < 2) return;
  for (let girder = 0; girder < 13; girder++) {
    for (const edge of level === 3 ? [-0.48, 0.48] : [0])
      for (let i = 1; i < xs.length; i++) {
        const [a, b] = [xs[i - 1], xs[i]].map((x) => [x, arch(x) + 0.1, z(girder) + edge]);
        if (level === 3) rod(out, 'metal', a, b, 0.3, white);
        else ribbon(out, 'metal', a, b, 0.5, white, UP);
      }
    for (const x of [-47, 47])
      openBox(
        out,
        'metal',
        [x - 0.7, 35.5, z(girder) - 0.8],
        [x + 0.7, 36.4, z(girder) + 0.8],
        steel,
        '-y',
      );
  }
}

function lattice(out, xs, depth) {
  const low = (x) => [x, arch(x) - 3.1, depth],
    high = (x) => [x, arch(x), depth];
  for (let i = 1; i < xs.length; i++) {
    const [a, b] = [xs[i - 1], xs[i]];
    rod(out, 'metal', low(a), low(b), 0.3, white);
    rod(out, 'metal', high(a), high(b), 0.3, white);
    rod(out, 'metal', low(a), high(b), 0.16, white);
    rod(out, 'metal', high(a), low(a), 0.16, white);
  }
}

/** Boards round the grass, screens in the corners and the two shelters on the east side. */
function fittings(out, level) {
  if (level) {
    const low = 0.25;
    for (const side of [-1, 1]) {
      openBox(
        out,
        'plastic',
        [-43, low, side * 56.8 - 0.15],
        [43, 0.95, side * 56.8 + 0.15],
        dark,
        '-y',
      );
      openBox(
        out,
        'plastic',
        [side * 36.8 - 0.15, low, -52],
        [side * 36.8 + 0.15, 0.95, 52],
        dark,
        '-y',
      );
    }
  }
  for (const x of [-46, 46])
    for (const z of [-64, 64]) {
      const o = transformed(out, Math.atan2(x, z), [x, 26, z]);
      openBox(o, 'metal', [-5, 0, -0.4], [5, 5, 0.3], steel, level ? '' : '-y');
      pane(o, -4.8, 4.8, 0.2, 4.8, -0.46, { color: dark, way: -1 });
    }
  if (level < 2) return;
  for (const z of [-14, 14]) {
    const o = transformed(out, -Math.PI / 2, [-37.6, 0.28, z]);
    openBox(o, 'concrete', [-5, 0, -1.1], [5, 0.2, 1.1], concrete, '-y');
    openBox(o, 'plastic', [-4.7, 0.5, 0.1], [4.7, 1, 0.6], red, '');
    if (level < 3) continue;
    for (const x of [-5, 5])
      for (const [a, b] of [
        [
          [0.2, -1],
          [2, -1],
        ],
        [
          [2, -1],
          [2.5, 0.5],
        ],
        [
          [2.5, 0.5],
          [2.5, 1],
        ],
      ])
        rod(o, 'metal', [x, ...a], [x, ...b], 0.1, steel);
  }
}

function build(out, level) {
  pitch(out, level, { apron: [39, 59.5] });
  for (const part of stands) stand(out, part, level);
  for (const angle of [Math.PI / 2, -Math.PI / 2]) longSide(out, angle, level);
  ends(out, level);
  offices(out, level);
  canopies(out, level);
  parkedRoof(out, level);
  fittings(out, level);
}

// Every level is closed as drawn; the strips on walls need no backs.
const level = (number, maxTriangles) =>
  outward((out) => build(out, number), { maxTriangles, open: Object.keys(surfaces) });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
