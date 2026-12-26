/**
 * The two halls of the opera house as folded, round-edged bodies.
 *
 * Corners come from a joint camera fit of open photographs to the mapped outline and to the mapped
 * towers around the site: +X east, +Z south, metres above the pool-side paving. The walls lean
 * outward, so the mapped outline is the roof edge and the feet stand further in.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.85, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2, metallic: 0.2 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
};

export const operaHouseSite = {
  anchor: [113.31710744210828, 23.11779644404376],
  heading: 0,
  elevation: 4.4,
  footingBottom: -2.95,
  height: 43.1,
};

const tint = (hex) =>
  [0, 2, 4].map((index) => {
    const value = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
const paletteRef = 'palette:#ffffff';
const wallGlass = ['2a3b40', '30444a', '27373d', '364a4f'].map(tint);
const roofGlass = ['7d98a4', '88a3ad', '738f9d', '8fa8b0'].map(tint);
const slat = tint('2b2e2f');

/** The main hall: a long low prow to the south and a raised crown over the stage. */
const main = {
  stone: ['777873', '7f807a', '73746f', '84847d'].map(tint),
  mullion: tint('7f8d8e'),
  foot: tint('6d6f6b'),
  inside: [-36, 12, -8],
  points: {
    // feet
    f0: [-23.5, 0, 53],
    f0e: [-11, 0, 35.5],
    f1: [3, 0, 16],
    f2: [17, 0, -6],
    f3: [20, 0, -33],
    f4: [3, 0, -53],
    f5: [-38, 0, -61],
    f6: [-86, 0, -59],
    f7: [-89, 0, 5],
    f8: [-60, 0, 41],
    // points on the wall folds: end of the glazing at both sides of the prow, bulge to the north
    t0: [-16.6, 19.9, 62.8],
    g1: [5.3, 12.4, 16.9],
    g8: [-60.4, 5, 42.2],
    b4: [9, 15, -61.5],
    b5: [-38, 14.5, -68.5],
    b6: [-91, 11, -64],
    // roof edge
    r0: [-14.5, 26.2, 67],
    r1: [7, 21.2, 17.5],
    u1: [2.5, 26.4, 15],
    r2: [21, 27.8, -9],
    r3: [25.5, 29.6, -33],
    r4: [8.5, 32.6, -57],
    r5: [-38, 28, -62],
    r6: [-90, 21, -63],
    r7: [-94, 21, 7],
    r8: [-62, 26, 47],
    // foot of the crown and the crown
    c0: [-36.5, 33, 14],
    c1: [-10, 30.6, -9.5],
    c2: [-10, 34.4, -28],
    c3: [-18, 35.2, -56],
    c6: [-74, 27.5, -47],
    c7: [-80, 28, -10],
    k0: [-57, 43.5, -5],
    k1: [-28, 42.6, -9],
    k2: [-33, 43.5, -37],
  },
  faces: [
    ['glass', 'r1', 'r0', 't0', 'f0', 'f0e', 'g1'],
    ['granite', 'f0e', 'f1', 'g1'],
    ['roofGlass', 'r0', 'r1', 'u1'],
    ['roofGlass', 'r1', 'r2', 'u1'],
    ['granite', 'g1', 'f1', 'f2', 'r2', 'r1'],
    ['granite', 'f2', 'f3', 'r3', 'r2'],
    ['granite', 'f3', 'f4', 'b4', 'r4', 'r3'],
    ['granite', 'f4', 'f5', 'b5', 'b4'],
    ['granite', 'b4', 'b5', 'r5', 'r4'],
    ['granite', 'f5', 'f6', 'b6', 'b5'],
    ['granite', 'b5', 'b6', 'r6', 'r5'],
    ['granite', 'b6', 'f6', 'f7', 'r7', 'r6'],
    ['granite', 'g8', 'f7', 'f8'],
    ['granite', 'g8', 'r8', 'r7', 'f7'],
    ['glass', 't0', 'g8', 'f8', 'f0'],
    ['granite', 't0', 'r0', 'r8', 'g8'],
    ['granite', 'c0', 'r8', 'r0'],
    ['granite', 'c0', 'r0', 'u1'],
    ['granite', 'c0', 'u1', 'c1'],
    ['granite', 'c0', 'r7', 'r8'],
    ['granite', 'c1', 'u1', 'r2'],
    ['granite', 'c1', 'r2', 'r3', 'c2'],
    ['granite', 'c2', 'r3', 'r4', 'c3'],
    ['granite', 'c3', 'r4', 'r5'],
    ['granite', 'k1', 'k0', 'c0'],
    ['granite', 'k1', 'c0', 'c1'],
    ['granite', 'k1', 'c1', 'c2', 'k2'],
    ['granite', 'k2', 'c2', 'c3'],
    ['granite', 'k0', 'k1', 'k2'],
    ['granite', 'k0', 'c7', 'r7', 'c0'],
    ['granite', 'k0', 'k2', 'c6', 'c7'],
    ['granite', 'k2', 'c3', 'r5', 'c6'],
    ['granite', 'c7', 'c6', 'r6', 'r7'],
    ['granite', 'c6', 'r5', 'r6'],
  ],
  insets: [
    // roof light south of the crown, seen from the forecourt
    {
      kind: 'light',
      plane: ['c0', 'r8', 'r0'],
      outline: [
        [-37, 49],
        [-52, 41.5],
        [-49, 32],
        [-40.5, 39.5],
      ],
    },
    // ventilation slots in the crown and in the wall toward the annex
    {
      kind: 'slots',
      plane: ['k1', 'c0', 'c1'],
      outline: [
        [34.6, -1.5],
        [34.4, -10.5],
        [32.2, -10],
        [32.4, -1],
      ],
      rows: 4,
    },
  ],
  wallSlots: [
    {
      plane: ['f3', 'r4', 'r3'],
      along: ['r3', 'r4'],
      from: 0.34,
      to: 0.8,
      top: 3,
      depth: 3.2,
      rows: 5,
    },
  ],
};

/** The multifunction hall: pale, with the glazed foyer toward the pool and a tail to the north. */
const annex = {
  stone: ['cfccc1', 'd5d2c8', 'cac8bd', 'd9d6cc'].map(tint),
  mullion: tint('9ba3a3'),
  foot: tint('a5a79e'),
  inside: [58, 7, -10],
  // the faces of the recess look toward this open point, not away from the middle of the hall
  open: { at: [87, 3, -32], points: ['i1', 'i2'] },
  points: {
    f0: [69, 0, 20.5],
    f0w: [43.5, 0, 23.5],
    f1: [88.5, 0, -2],
    f2: [96, 0, -24],
    f3: [64, 0, -46],
    f4: [37, 0, -46],
    f5: [30.5, 0, -32],
    f6: [28.5, 0, 0],
    f7: [26, 0, 25.5],
    p0: [67.6, 9.9, 24.8],
    r0: [74.8, 21, 28.2],
    g0: [88.6, 17.1, 9],
    g1: [93.4, 15.2, -2.8],
    r1: [96, 13.6, -10.5],
    r3: [66, 9.5, -55],
    r4: [37, 11.2, -51],
    r5: [27.6, 13.6, -34],
    r6: [24.8, 15.2, 2],
    r7: [34.8, 15.4, 32.6],
    a0: [77, 21.2, 8],
    a1: [56, 22.8, -1],
    a2: [78, 21.2, -8.5],
    a3: [57, 21.4, -28],
    q0: [75.5, 15.6, -33],
    // recess under the overhanging roof edge of the tail
    i0: [80, 0, -21],
    i1: [82.5, 8.5, -19.5],
    i2: [66.5, 5.5, -46.5],
  },
  faces: [
    ['granite', 'f7', 'f0w', 'p0', 'r0', 'r7'],
    ['glass', 'f0w', 'f0', 'p0'],
    ['granite', 'r0', 'p0', 'g0'],
    ['glass', 'p0', 'f0', 'f1', 'g1', 'g0'],
    ['granite', 'g1', 'f1', 'f2', 'r1'],
    ['granite', 'r1', 'f2', 'i0', 'i1'],
    ['granite', 'r1', 'i1', 'i2', 'r3'],
    ['glass', 'i1', 'i0', 'f3', 'i2'],
    ['granite', 'i2', 'f3', 'r3'],
    ['granite', 'f3', 'f4', 'r4', 'r3'],
    ['granite', 'f4', 'f5', 'r5', 'r4'],
    ['granite', 'f5', 'f6', 'r6', 'r5'],
    ['granite', 'f6', 'f7', 'r7', 'r6'],
    ['granite', 'a1', 'r7', 'r0'],
    ['granite', 'a1', 'r0', 'a0'],
    ['granite', 'a0', 'r0', 'g0'],
    ['roofGlass', 'a0', 'g0', 'g1', 'a2'],
    ['granite', 'a2', 'g1', 'r1'],
    ['granite', 'a2', 'r1', 'q0'],
    ['roofGlass', 'a2', 'q0', 'a3'],
    ['granite', 'a3', 'q0', 'r3'],
    ['granite', 'q0', 'r1', 'r3'],
    ['granite', 'a1', 'a0', 'a2', 'a3'],
    ['granite', 'a1', 'r6', 'r7'],
    ['granite', 'a1', 'a3', 'r5', 'r6'],
    ['granite', 'a3', 'r4', 'r5'],
    ['granite', 'a3', 'r3', 'r4'],
  ],
  insets: [],
  wallSlots: [
    {
      plane: ['f7', 'f0w', 'p0'],
      along: ['f7', 'f0w'],
      from: 0.12,
      to: 0.46,
      top: -4.2,
      depth: 3.4,
      rows: 0,
    },
  ],
};

const add = (a, b, scale = 1) => a.map((value, axis) => value + b[axis] * scale);
const mid = (a, b, t = 0.5) => a.map((value, axis) => value + (b[axis] - value) * t);
const less = (a, b) => a.map((value, axis) => value - b[axis]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => a.map((value) => value / Math.hypot(...a));

function triangle(out, slot, points, color) {
  const uv = [
    [0, 0],
    [1, 0],
    [0, 1],
  ];
  out.addTriangle(slot, paletteRef, points, normalFor(...points), uv, color);
}

/** Outward order of a triangle on a body that is star-shaped around `inside`. */
const outward = (points, inside) =>
  dot(normalFor(...points), less(points[0], inside)) < 0
    ? [points[0], points[2], points[1]]
    : points;

/**
 * Split the folded body into a triangle net and round its folds by about one cell of the finest net.
 * A coarser level takes its corners from that same net, so all levels keep one outline.
 */
function net(form, rounds) {
  const points = Object.values(form.points).map((point) => [...point]);
  const names = Object.keys(form.points);
  let cells = form.faces.flatMap(([kind, ...ring]) => {
    const at = ring.map((name) => names.indexOf(name));
    return at.slice(2).map((_, i) => {
      const cell = [at[0], at[i + 1], at[i + 2]];
      const corners = cell.map((index) => points[index]);
      const recess = form.open?.points.some((name) => ring.includes(name));
      let placed = outward(corners, recess ? form.open.at : form.inside);
      if (recess) placed = [placed[0], placed[2], placed[1]];
      return { kind, at: placed[1] === points[cell[1]] ? cell : [cell[0], cell[2], cell[1]] };
    });
  });
  let kept = cells;
  for (let round = 0; round < 3; round++) {
    const middles = new Map();
    const middle = (a, b) => {
      const key = a < b ? `${a}:${b}` : `${b}:${a}`;
      if (!middles.has(key)) {
        middles.set(key, points.length);
        points.push(mid(points[a], points[b]));
      }
      return middles.get(key);
    };
    cells = cells.flatMap(({ kind, at: [a, b, c] }) => {
      const [ab, bc, ca] = [middle(a, b), middle(b, c), middle(c, a)];
      return [
        [a, ab, ca],
        [ab, b, bc],
        [ca, bc, c],
        [ab, bc, ca],
      ].map((at) => ({ kind, at }));
    });
    if (round + 1 === rounds) kept = cells;
  }
  const around = points.map(() => new Set());
  for (const { at } of cells)
    for (let i = 0; i < 3; i++) {
      around[at[i]].add(at[(i + 1) % 3]);
      around[at[(i + 1) % 3]].add(at[i]);
    }
  const before = points.map((point) => [...point]);
  before.forEach((point, index) => {
    // the foot is rounded along the ground line only
    const near = [...around[index]]
      .map((other) => before[other])
      .filter((other) => point[1] !== 0 || other[1] === 0);
    const center = near.reduce((sum, other) => add(sum, other, 1 / near.length), [0, 0, 0]);
    points[index] = mid(point, center, 0.5);
  });
  return kept.map(({ kind, at }) => ({ kind, points: at.map((index) => points[index]) }));
}

const hash = (points) => {
  const [x, y, z] = points[0].map((value, axis) => value + points[1][axis] + points[2][axis]);
  return Math.abs(Math.round(x * 3.1 + y * 7.3 + z * 5.7)) % 4;
};

/**
 * One cell of the net: a plain stone triangle, or a pane inside mullions of a fixed width.
 * Far away the pane takes in the tone of its mullions.
 */
function panel(out, form, kind, points, framed) {
  if (kind === 'granite') return triangle(out, 'granite', points, form.stone[hash(points)]);
  const colors = kind === 'glass' ? wallGlass : roofGlass;
  if (!framed) return triangle(out, 'glass', points, mid(colors[hash(points)], form.mullion, 0.25));
  const lengths = points.map((_, i) =>
    Math.hypot(...less(points[(i + 1) % 3], points[(i + 2) % 3])),
  );
  const around = lengths[0] + lengths[1] + lengths[2];
  const center = [0, 1, 2].map((axis) =>
    points.reduce((sum, p, i) => sum + (p[axis] * lengths[i]) / around, 0),
  );
  const area = Math.hypot(...cross(less(points[1], points[0]), less(points[2], points[0]))) / 2;
  const share = Math.min(0.3, 0.1 / ((2 * area) / around));
  const inner = points.map((point) => mid(point, center, share));
  triangle(out, 'glass', inner, colors[hash(points)]);
  for (let i = 0; i < 3; i++) {
    const next = (i + 1) % 3;
    triangle(out, 'frame', [points[i], points[next], inner[next]], form.mullion);
    triangle(out, 'frame', [points[i], inner[next], inner[i]], form.mullion);
  }
}
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** A shallow box that stands 0.18 m proud of a wall or roof plane and reaches into the body. */
function box(out, slot, corners, normal, color, topOnly) {
  const top = corners.map((point) => add(point, normal, 0.18));
  const low = corners.map((point) => add(point, normal, -0.25));
  const inside = low.reduce((sum, point) => add(sum, point, 1 / low.length), [0, 0, 0]);
  const put = (points, use = slot, shade = color) =>
    triangle(out, use, outward(points, inside), shade);
  if (!topOnly) for (let i = 1; i + 1 < top.length; i++) put([top[0], top[i], top[i + 1]]);
  top.forEach((point, i) => {
    const next = (i + 1) % top.length;
    put([point, top[next], low[next]], topOnly ? 'frame' : slot);
    put([point, low[next], low[i]], topOnly ? 'frame' : slot);
  });
  for (let i = 1; i + 1 < low.length; i++)
    put([low[0], low[i], low[i + 1]], topOnly ? 'frame' : slot);
  return { top, inside };
}

function planeOf(form, names) {
  const points = names.map((name) => form.points[name]);
  const normal = unit(normalFor(...outward(points, form.inside)));
  return { origin: points[0], normal };
}

function details(out, form) {
  for (const { kind, plane, outline, rows } of form.insets) {
    const { origin, normal } = planeOf(form, plane);
    // slots are given by height and z, the roof light by its plan
    const lift = ([a, z]) => {
      const [given, solved] = kind === 'slots' ? [1, 0] : [0, 1];
      const point = [0, 0, z];
      point[given] = a;
      const rest = normal[given] * (a - origin[given]) + normal[2] * (z - origin[2]);
      point[solved] = origin[solved] - rest / normal[solved];
      return point;
    };
    const corners = outline.map(lift);
    if (kind === 'slots') {
      for (let row = 0; row < rows; row++) {
        const [a, b] = [(row + 0.15) / rows, (row + 0.7) / rows];
        const [p, q, r, s] = corners;
        box(out, 'frame', [mid(p, s, a), mid(q, r, a), mid(q, r, b), mid(p, s, b)], normal, slat);
      }
      continue;
    }
    const { top } = box(out, 'frame', corners, normal, form.mullion, true);
    const [p, q, r, s] = top;
    const columns = 4;
    for (let i = 0; i < columns; i++) {
      const [a, b, c, d] = [
        mid(p, q, i / columns),
        mid(p, q, (i + 1) / columns),
        mid(s, r, (i + 1) / columns),
        mid(s, r, i / columns),
      ];
      for (const cell of [
        [a, b, c],
        [a, c, d],
      ])
        panel(
          out,
          form,
          'roofGlass',
          dot(normalFor(...cell), normal) < 0 ? [cell[0], cell[2], cell[1]] : cell,
          true,
        );
    }
  }
  for (const { plane, along, from, to, top, depth, rows } of form.wallSlots) {
    const { normal } = planeOf(form, plane);
    const [a, b] = along.map((name) => form.points[name]);
    const run = unit(less(b, a));
    let down = cross(run, normal);
    if (down[1] > 0) down = down.map((value) => -value);
    const [p, q] = [mid(a, b, from), mid(a, b, to)];
    const strip = (high, low, slot, color) =>
      box(
        out,
        slot,
        [add(p, down, high), add(q, down, high), add(q, down, low), add(p, down, low)],
        normal,
        color,
      );
    if (rows === 0) strip(top, top + depth, 'glass', wallGlass[1]);
    for (let row = 0; row < rows; row++)
      strip(top + (depth * (row + 0.15)) / rows, top + (depth * (row + 0.7)) / rows, 'frame', slat);
  }
}

function footing(out, form, cells) {
  const bottom = operaHouseSite.footingBottom;
  const middle = [form.inside[0], bottom, form.inside[2]];
  for (const { points } of cells) {
    for (let i = 0; i < 3; i++) {
      const [a, b] = [points[i], points[(i + 1) % 3]];
      if (a[1] !== 0 || b[1] !== 0) continue;
      const [lowA, lowB] = [
        [a[0], bottom, a[2]],
        [b[0], bottom, b[2]],
      ];
      for (const face of [
        [a, b, lowB],
        [a, lowB, lowA],
        [lowA, lowB, middle],
      ])
        triangle(out, 'paving', outward(face, form.inside), form.foot);
    }
  }
}

export function buildOperaHouse(out, level = 'street') {
  for (const form of [main, annex]) {
    const cells = net(form, level === 'street' ? 3 : level === 'district' ? 2 : 1);
    for (const { kind, points } of cells) panel(out, form, kind, points, level === 'street');
    footing(out, form, cells);
    if (level !== 'skyline') details(out, form);
  }
}

export const buildSkyline = (out) => buildOperaHouse(out, 'skyline');
export const buildDistrict = (out) => buildOperaHouse(out, 'district');
