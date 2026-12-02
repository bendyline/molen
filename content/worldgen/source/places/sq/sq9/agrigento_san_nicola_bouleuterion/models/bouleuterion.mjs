import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  courses: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  seats: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  floor: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
};

const sandy = rgb('c8ab82');
const lightSeat = rgb('d0b58e');
const seatTints = [sandy, lightSeat, rgb('c0a47b'), rgb('ceb392'), rgb('c3ad87')];
const deepStone = rgb('ac916c');
const pitted = [rgb('c0a583'), rgb('c9ad86'), rgb('b79b76'), rgb('c6ac89')];
const soil = rgb('a98d68');
const tesserae = rgb('d7c9aa');
const tesseraTints = [rgb('d0bea0'), rgb('e1d3b2'), rgb('cbb897'), rgb('d9ccb0')];
const terracotta = rgb('a37460');
const terracottaPale = rgb('b4876e');

function shapedStone(out, material, outline, bottom, top, tone, wear = 0.0) {
  const center = outline.reduce(
    ([x, z], [u, v]) => [x + u / outline.length, z + v / outline.length],
    [0, 0],
  );
  const ring = (y, bevel = 0) =>
    outline.map(([x, z], i) => {
      const tuck = bevel * (i % 2 === 0 ? 0.6 : 1);
      return [x + (center[0] - x) * tuck, y, z + (center[1] - z) * tuck];
    });
  const rings = [ring(bottom)];
  if (wear) rings.push(ring(top - Math.min(0.065, (top - bottom) * 0.34)));
  rings.push(ring(top, wear));
  loft(out, material, rings, tone);
}

function block(out, slot, [x0, z0], [x1, z1], width, bottom, top, color, wear = 0) {
  const length = Math.hypot(x1 - x0, z1 - z0);
  const dx = (((z1 - z0) / length) * width) / 2;
  const dz = (((x0 - x1) / length) * width) / 2;
  shapedStone(
    out,
    slot,
    [
      [x0 + dx, z0 + dz],
      [x0 - dx, z0 - dz],
      [x1 - dx, z1 - dz],
      [x1 + dx, z1 + dz],
    ],
    bottom,
    top,
    color,
    wear,
  );
}

const caveaOrigin = [0.28, 0.44];
const atSeat = (angle, radius) => [
  caveaOrigin[0] + Math.cos(angle) * radius * 1.08,
  caveaOrigin[1] - Math.sin(angle) * radius,
];
const seatRows = [
  {
    radius: 1.61,
    depth: 0.6,
    rise: 0.34,
    ranges: [
      [0.31, 1.42],
      [1.51, 2.48],
      [2.61, 2.93],
    ],
  },
  {
    radius: 2.19,
    depth: 0.64,
    rise: 0.48,
    ranges: [
      [0.25, 1.37],
      [1.5, 2.44],
      [2.57, 2.99],
    ],
  },
  {
    radius: 2.8,
    depth: 0.64,
    rise: 0.64,
    ranges: [
      [0.18, 1.31],
      [1.48, 2.43],
      [2.59, 2.96],
    ],
  },
  {
    radius: 3.41,
    depth: 0.63,
    rise: 0.81,
    ranges: [
      [0.25, 1.3],
      [1.46, 1.97],
      [2.16, 2.81],
    ],
  },
  {
    radius: 4.01,
    depth: 0.6,
    rise: 1.01,
    ranges: [
      [0.35, 1.29],
      [1.49, 1.9],
      [2.26, 2.67],
    ],
  },
  {
    radius: 4.55,
    depth: 0.53,
    rise: 1.15,
    ranges: [
      [0.42, 1.27],
      [1.51, 1.8],
      [2.32, 2.54],
    ],
  },
];

function cavea(out, level) {
  const rows = level === 0 ? [0, 1, 3, 5] : [0, 1, 2, 3, 4, 5];
  for (const rowId of rows) {
    const row = seatRows[rowId];
    const depth = level === 0 && (rowId === 1 || rowId === 3) ? row.depth + 0.56 : row.depth;
    for (const [start, end] of row.ranges) {
      const count = Math.max(
        1,
        Math.ceil((end - start) * (level >= 2 ? (row.radius + 0.4) * 1.05 : level ? 2.2 : 1.7)),
      );
      const piece = (end - start) / count;
      for (let i = 0; i < count; i++) {
        const front = start + i * piece;
        const gap = level >= 2 ? 0.046 / row.radius : 0;
        const a = front + gap * 0.52;
        const b = front + piece - gap * 0.48;
        const r0 = row.radius + (level >= 2 ? (((i * 3 + rowId) % 5) - 2) * 0.018 : 0);
        const r1 = row.radius + depth;
        const top = row.rise + (level >= 2 ? (((rowId + i * 7) % 5) - 2) * 0.028 : 0);
        shapedStone(
          out,
          'seats',
          [atSeat(a, r0), atSeat(a, r1), atSeat(b, r1), atSeat(b, r0)],
          -0.35,
          top,
          level >= 2
            ? seatTints[(i * 7 + rowId * 11) % seatTints.length]
            : rowId % 3 === 1
              ? lightSeat
              : sandy,
          level >= 2 ? 0.13 + ((i + rowId) % 4) * 0.053 : 0,
        );
      }
    }
  }
}

const walls = [
  { a: [4.95, -5.05], b: [4.62, -1.45], width: 0.66, tops: [0.41, 0.51, 0.4, 0.48] },
  { a: [4.71, -1.4], b: [5.19, 1.4], width: 0.57, tops: [0.57, 0.85, 0.75] },
  { a: [5.16, 1.65], b: [4.45, 3.54], width: 0.68, tops: [0.71, 0.91, 0.73] },
  { a: [4.4, 3.61], b: [1.77, 3.25], width: 0.61, tops: [0.78, 0.6, 0.73, 0.67] },
  { a: [1.72, 3.21], b: [-2.13, 2.96], width: 0.54, tops: [0.54, 0.66, 0.52, 0.71, 0.61] },
  { a: [-4.6, -2.64], b: [-3.96, 0.59], width: 0.72, tops: [0.63, 0.51, 0.69, 0.55] },
  { a: [-4.58, -3.0], b: [-5.1, -5.4], width: 0.66, tops: [0.42, 0.53, 0.36] },
  { a: [-6.75, -3.75], b: [-7.04, -2.16], width: 0.66, tops: [0.67, 0.45] },
  { a: [-6.93, -2.19], b: [-5.58, -0.88], width: 0.57, tops: [0.5, 0.41] },
];

function fragmentedWalls(out, level) {
  for (const wall of walls) {
    const { a, b, width, tops } = wall;
    const count = level ? tops.length : Math.ceil(tops.length / 2);
    const lerp = (t) => a.map((v, i) => v + (b[i] - v) * t);
    block(out, 'courses', a, b, width + 0.06, -0.43, level >= 2 ? 0.23 : 0.26, deepStone);
    for (let i = 0; i < count; i++) {
      const joint = level ? 0.018 : 0.004;
      const h = tops[level ? i : i * 2];
      const from = lerp((i + joint) / count),
        to = lerp((i + 1 - joint) / count);
      const tone = pitted[(i + Math.floor(width * 10)) % pitted.length];
      block(out, 'courses', from, to, width, 0.18, h, tone, level >= 2 ? 0.19 : 0);
      if (level >= 2 && h > 0.65) {
        const mid = lerp((i + 0.26) / count);
        block(
          out,
          'courses',
          mid,
          to,
          width * 0.65,
          h - 0.17,
          h + (i % 2 ? 0.08 : 0.05),
          pitted[i % 4],
          0.26,
        );
      }
    }
  }
}

const mosaic = [
  [-2.82, 0.63],
  [-3.05, 1.08],
  [-2.79, 2.12],
  [-1.89, 2.64],
  [-1.56, 2.43],
  [-0.3, 2.52],
  [0.14, 2.67],
  [0.78, 2.24],
  [1.58, 2.58],
  [2.53, 2.39],
  [2.68, 1.23],
  [2.26, 0.64],
  [1.44, 0.46],
  [1.09, 0.61],
  [0.08, 0.39],
  [-0.75, 0.56],
  [-1.75, 0.42],
];
const floorY = 0.239;

function tesseraStrip(out, center, radius, from, to, width, count, tone) {
  const pt = (a, r) => [center[0] + Math.cos(a) * r, floorY + 0.013, center[1] - Math.sin(a) * r];
  for (let i = 0; i < count; i++) {
    if (i % 13 === 9 || (radius > 0.5 && i === count - 3)) continue;
    const a = from + (i / count) * (to - from);
    const b = from + ((i + 0.91) / count) * (to - from);
    const r = radius + (((i * 3) % 7) - 3) * 0.0045;
    const chippedWidth = width * (0.81 + (i % 4) * 0.095);
    quad4(out, 'seats', pt(a, r), pt(a, r + chippedWidth), pt(b, r + chippedWidth), pt(b, r), tone);
  }
}

function mosaicPatch(out, level) {
  // The narrowing strip follows the discontinuous stone edge seen in the restoration photo.
  const center = [0, 1.53];
  for (let i = 0; i < mosaic.length; i++) {
    const next = (i + 1) % mosaic.length;
    const ring = [center, mosaic[i], mosaic[next]];
    shapedStone(out, 'seats', ring, -0.31, floorY, tesserae);
  }
  if (level >= 2) {
    const tesseraRows = level === 3 ? 12 : 7;
    for (let i = 0; i < tesseraRows; i++) {
      for (let j = 0; j < 29; j++) {
        if ((i * 23 + j * 17) % 11 < 4) continue;
        const x = -2.6 + j * 0.175 + (i % 3) * 0.021;
        const z = 0.9 + (i * 1.18) / tesseraRows + (j % 4) * 0.017;
        const dx = 0.036 + (j % 3) * 0.017;
        const y = floorY + 0.003;
        quad4(
          out,
          'seats',
          [x, y, z],
          [x, y, z + 0.055],
          [x + dx, y, z + 0.048],
          [x + dx, y, z - 0.012],
          tesseraTints[(i + j * 3) % tesseraTints.length],
        );
      }
    }
  }
  if (level >= 1) {
    const patternCenters = [
      [-1.9, 1.5],
      [-0.36, 1.56],
      [1.31, 1.52],
    ];
    for (const [i, p] of patternCenters.entries()) {
      tesseraStrip(out, p, 0.54, 0.43, 5.71, 0.063, level * 6 + 6, terracottaPale);
      if (level >= 2) {
        tesseraStrip(out, p, 0.31, 0.42 + i * 0.14, 5.32, 0.048, 16, terracotta);
        tesseraStrip(out, p, 0.14, 0.17, 4.43, 0.045, 12, terracottaPale);
      }
    }
    // Irregular conservator-exposed fragments leave portions of the underlying bed visible.
    for (const [a, b, w] of [
      [[-1.19, 1.01], [-0.78, 1.3], 0.29],
      [[-0.74, 1.31], [-0.27, 1.61], 0.19],
      [[0.71, 2.2], [1.25, 2.28], 0.21],
      [[1.63, 0.74], [2.28, 0.81], 0.19],
    ])
      block(out, 'floor', a, b, w, floorY + 0.004, floorY + 0.021, soil, 0.17);
  }
}

function floors(out, level) {
  shapedStone(
    out,
    'floor',
    [
      [-3.32, 2.57],
      [3.34, 2.78],
      [4.49, 0.6],
      [3.13, -2.01],
      [-0.32, -2.53],
      [-3.16, -1.71],
    ],
    -0.38,
    0.16,
    soil,
  );
  mosaicPatch(out, level);
}

const fragments = [
  [4.1, -3.27, 0.59],
  [3.64, -4.77, 0.39],
  [-4.57, -5.92, 0.24],
  [-3.65, -5.17, 0.34],
  [-3.56, -4.06, 0.31],
  [3.48, 4.94, 0.4],
  [2.11, 4.63, 0.21],
  [0.46, 4.24, 0.29],
  [-5.57, -0.98, 0.46],
  [-5.96, -1.57, 0.32],
  [-3.45, 1.79, 0.44],
  [1.93, -4.87, 0.31],
];

function looseFabric(out, level) {
  for (const [i, [x, z, h]] of fragments.entries()) {
    if (!level && i % 2) continue;
    const half = 0.22 + (i % 3) * 0.1;
    const ring = [
      [x - half, z + 0.13],
      [x + half * 0.63, z + 0.23],
      [x + half, z - 0.17],
      [x + 0.08, z - 0.26],
      [x - half * 0.88, z - 0.19],
    ];
    shapedStone(out, 'courses', ring, -0.35, h, pitted[i % 4], level >= 2 ? 0.29 : 0);
  }
  if (level >= 3) {
    // Low eroded aisle treads interrupt the stepped seating on either side of the visible floor.
    for (const [x, z, h] of [
      [3.65, -1.2, 0.36],
      [3.87, -1.37, 0.48],
      [-3.13, -0.61, 0.32],
      [-3.34, -0.55, 0.43],
    ]) {
      block(out, 'seats', [x - 0.11, z - 0.28], [x + 0.12, z + 0.23], 0.38, -0.22, h, sandy, 0.17);
    }
  }
}

function build(out, level) {
  floors(out, level);
  cavea(out, level);
  fragmentedWalls(out, level);
  looseFabric(out, level);
}

export const buildSkyline = (out) => {
  build(out, 0);
};
export const buildDistrict = (out) => {
  build(out, 1);
};
export const buildStreet = (out) => {
  build(out, 2);
};
export const buildCloseup = (out) => {
  build(out, 3);
};
export function buildMaster(out) {
  build(out, 3);
}
