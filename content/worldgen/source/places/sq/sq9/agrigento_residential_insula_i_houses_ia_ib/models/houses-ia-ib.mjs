import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  surfaces: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
};

const colors = {
  footing: rgb('b4a18a'),
  rubble: ['c9b79a', 'c2b29d', 'd1c1aa', 'c9b693', 'bca88b'].map(rgb),
  pale: rgb('d2c4a7'),
  shaded: rgb('b3a083'),
  terracotta: rgb('a8907e'),
  lime: rgb('c2bbab'),
  tile: ['e0d9c6', 'dbd2bf', 'c6beab', 'c9beab'].map(rgb),
  earth: rgb('a29375'),
  basin: rgb('847b66'),
};

const gradesX = [-17, -12, -6, 0, 5, 10, 16];
const gradesZ = [-17, -10, 0, 6, 11, 18, 25, 28];
const gradeRows = [
  [-0.446, -0.234, 0.04, 0.327, 0.574, 0.812, 1.08],
  [-0.608, -0.41, -0.14, 0.16, 0.421, 0.678, 0.967],
  [-0.785, -0.585, -0.315, 0.0, 0.276, 0.557, 0.876],
  [-0.863, -0.661, -0.388, -0.077, 0.202, 0.492, 0.825],
  [-0.918, -0.715, -0.444, -0.138, 0.141, 0.433, 0.779],
  [-0.994, -0.792, -0.53, -0.231, 0.045, 0.34, 0.7],
  [-1.107, -0.908, -0.65, -0.364, -0.086, 0.22, 0.594],
  [-1.173, -0.977, -0.724, -0.438, -0.156, 0.155, 0.533],
];

function bracket(value, stops) {
  const index = stops.findIndex((stop) => stop > value);
  return index < 0 ? stops.length - 2 : Math.max(0, index - 1);
}
function stock(x, z) {
  const i = bracket(x, gradesX);
  const j = bracket(z, gradesZ);
  const u = (x - gradesX[i]) / (gradesX[i + 1] - gradesX[i]);
  const v = (z - gradesZ[j]) / (gradesZ[j + 1] - gradesZ[j]);
  const a = gradeRows[j][i] * (1 - u) + gradeRows[j][i + 1] * u;
  const b = gradeRows[j + 1][i] * (1 - u) + gradeRows[j + 1][i + 1] * u;
  return a * (1 - v) + b * v;
}

// Broken runs are traced individually. The gaps preserve door openings and small passes.
const walls = [
  // House IB1, north and west of the connecting rooms.
  [-16.3, -16.15, -12.75, -16.27, 0.6, 0.4, 1],
  [-11.47, -16.25, -7.0, -16.3, 0.55, 0.51, 1],
  [-5.75, -16.31, -1.75, -16.22, 0.56, 0.34, 1],
  [-16.28, -16.03, -16.18, -9.22, 0.58, 0.3, 0],
  [-16.25, -8.08, -16.1, -3.24, 0.55, 0.29, 0],
  [-16.08, -8.08, -13.25, -8.12, 0.46, 0.38, 0],
  [-11.86, -8.06, -7.98, -7.92, 0.58, 0.42, 1],
  [-6.7, -7.92, 1.05, -7.94, 0.56, 0.5, 1],
  [-13.52, -16.22, -13.48, -13.96, 0.5, 0.32, 0],
  [-7.16, -16.04, -7.1, -12.9, 0.5, 0.32, 0],
  [-7.09, -11.42, -7.0, -8.07, 0.54, 0.49, 0],
  [-1.52, -15.98, -1.12, -12.25, 0.57, 0.56, 1],
  [-6.75, -11.18, -2.23, -11.12, 0.49, 0.36, 0],
  [-2.12, -10.97, -2.01, -8.06, 0.49, 0.49, 0],
  [-14.15, -7.97, -14.05, -2.77, 0.55, 0.37, 0],
  [-8.82, -7.9, -8.7, -4.15, 0.49, 0.47, 0],
  [-17.12, -2.01, -12.17, -1.91, 0.53, 0.26, 1],
  [-11.05, -1.94, -5.0, -1.92, 0.64, 0.42, 1],
  [-3.91, -1.95, 1.32, -1.87, 0.62, 0.42, 1],
  // House IB2 and the rooms along Cardo II.
  [2.2, -16.35, 6.13, -16.16, 0.58, 0.47, 1],
  [7.4, -16.2, 11.03, -16.2, 0.55, 0.37, 0],
  [12.1, -16.45, 16.0, -16.43, 0.55, 0.5, 1],
  [12.15, -16.35, 12.2, -11.43, 0.48, 0.37, 0],
  [12.11, -10.22, 12.23, -7.83, 0.51, 0.34, 0],
  [12.33, -11.14, 15.88, -11.12, 0.51, 0.46, 1],
  [15.91, -15.95, 15.93, -12.2, 0.52, 0.38, 0],
  [15.91, -10.73, 15.92, -8.22, 0.55, 0.35, 0],
  [15.96, -7.7, 16.0, -3.68, 0.61, 0.43, 1],
  [15.96, -2.07, 16.23, 1.85, 0.56, 0.44, 1],
  [4.32, -7.89, 7.12, -7.76, 0.58, 0.58, 1],
  [8.62, -7.83, 11.43, -7.84, 0.57, 0.46, 0],
  [12.64, -7.87, 15.95, -7.87, 0.58, 0.58, 1],
  [11.59, -7.73, 11.75, -2.13, 0.49, 0.28, 0],
  [8.02, -7.5, 7.94, -4.7, 0.48, 0.3, 0],
  [7.99, -3.53, 7.97, -2.1, 0.51, 0.43, 0],
  [10.87, -1.93, 16.11, -1.94, 0.58, 0.52, 1],
  [1.45, -7.92, 1.52, -2.14, 0.56, 0.51, 0],
  [1.63, -2.03, 5.31, -2.01, 0.54, 0.31, 0],
  // Visible northern rooms of IA and narrow Cardo II wing.
  [-11.88, -1.82, -11.54, 5.77, 0.53, 0.26, 1],
  [-7.96, -1.65, -7.78, 5.71, 0.56, 0.42, 1],
  [-3.68, -1.73, -3.72, 5.8, 0.52, 0.41, 0],
  [1.37, -1.67, 1.46, 5.8, 0.53, 0.32, 0],
  [7.55, -1.67, 7.54, 2.3, 0.51, 0.35, 0],
  [9.37, -1.58, 9.42, 4.85, 0.51, 0.35, 0],
  [-15.78, 6.12, -8.02, 6.05, 0.61, 0.48, 1],
  [-6.95, 6.07, -2.24, 6.16, 0.55, 0.38, 1],
  [-0.95, 6.18, 4.22, 6.14, 0.55, 0.43, 1],
  [5.46, 6.12, 8.81, 6.13, 0.55, 0.29, 0],
  [11.13, 6.09, 16.28, 6.06, 0.62, 0.57, 1],
  [15.86, 3.15, 16.15, 5.97, 0.53, 0.46, 0],
  [13.45, 11.43, 16.36, 11.42, 0.62, 0.58, 1],
  [13.64, 15.6, 16.42, 15.64, 0.59, 0.53, 1],
  [13.5, 19.58, 16.56, 19.38, 0.65, 0.51, 1],
  [13.8, 22.83, 16.54, 22.72, 0.58, 0.49, 1],
  [16.27, 11.51, 16.37, 15.38, 0.54, 0.53, 0],
  [16.49, 15.75, 16.59, 19.15, 0.59, 0.53, 0],
  [16.61, 19.72, 16.58, 22.63, 0.57, 0.43, 0],
  [16.57, 23.23, 16.51, 25.16, 0.6, 0.38, 0],
  [13.8, 25.32, 16.65, 25.3, 0.6, 0.49, 1],
];

function stone(out, slot, outline, bottom, top, tone, chip = 0) {
  const center = outline.reduce(
    ([x, z], [a, b]) => [x + a / outline.length, z + b / outline.length],
    [0, 0],
  );
  const ring = (h, tuck) =>
    outline.map(([x, z], i) => {
      const f = tuck * (i % 2 ? 1.0 : 0.55);
      return [x + (center[0] - x) * f, stock(x, z) + h, z + (center[1] - z) * f];
    });
  const rings = [ring(bottom, 0)];
  if (chip) rings.push(ring(top - Math.min(0.065, (top - bottom) * 0.23), 0));
  rings.push(ring(top, chip));
  loft(out, slot, rings, tone);
}

function course(out, slot, a, b, width, bottom, top, tone, chip = 0) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const h = width / (2 * Math.hypot(dx, dz));
  const u = dz * h,
    v = -dx * h;
  stone(
    out,
    slot,
    [
      [a[0] + u, a[1] + v],
      [a[0] - u, a[1] - v],
      [b[0] - u, b[1] - v],
      [b[0] + u, b[1] + v],
    ],
    bottom,
    top,
    tone,
    chip,
  );
}

function masonry(out, level) {
  for (const [index, [x0, z0, x1, z1, w, h, major]] of walls.entries()) {
    if (!level && !major) continue;
    const a = [x0, z0],
      b = [x1, z1],
      length = Math.hypot(x1 - x0, z1 - z0);
    if (!level) {
      course(out, 'rubble', a, b, w, -0.26, h, colors.rubble[index % 5]);
      continue;
    }
    const count = Math.max(1, Math.ceil(length / (level === 1 ? 1.95 : level === 2 ? 1.12 : 0.84)));
    const at = (t) => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
    course(out, 'rubble', a, b, w + 0.035, -0.28, 0.12, colors.footing);
    for (let i = 0; i < count; i++) {
      const n = (i * 17 + index * 13) % 13,
        start = (i + 0.035) / count,
        finish = (i + 0.965) / count;
      const rise = h + ((n % 5) - 2) * 0.045;
      course(
        out,
        'rubble',
        at(start),
        at(finish),
        w * (0.91 + (n % 4) * 0.027),
        0.06,
        rise,
        colors.rubble[(i * 11 + index) % 5],
        level >= 2 ? 0.12 + (n % 4) * 0.03 : 0,
      );
      if (level >= 2 && rise > 0.42 && n % 4 === 1)
        course(
          out,
          'rubble',
          at(start + 0.16 / count),
          at(finish - 0.09 / count),
          w * 0.68,
          rise - 0.09,
          rise + 0.07,
          colors.pale,
          0.25,
        );
    }
  }
}

function drum(out, x, z, radius, bottom, height, level, full = false) {
  const y = stock(x, z);
  const sides = level === 0 ? (full ? 7 : 4) : level === 1 ? 7 : level === 2 ? 12 : 16;
  const tone = full ? colors.pale : colors.rubble[Math.abs(Math.round(x + 2 * z)) % 5];
  loft(
    out,
    'dressed',
    [
      radialRing(y + bottom, radius, radius, sides, [x, z]),
      radialRing(y + bottom + height, radius * 0.9, radius * 0.9, sides, [x, z]),
    ],
    tone,
  );
}
function porticoBases(x0, x1, z0, z1, across, along) {
  const bases = [];
  for (let i = 0; i < across; i++) {
    const x = x0 + (i * (x1 - x0)) / (across - 1);
    bases.push([x, z0], [x, z1]);
  }
  for (let i = 1; i < along - 1; i++) {
    const z = z0 + (i * (z1 - z0)) / (along - 1);
    bases.push([x0, z], [x1, z]);
  }
  return bases;
}

function courts(out, level) {
  const major = porticoBases(-6.85, 9.26, 11.01, 24.77, 8, 7);
  for (const [index, [x, z]] of major.entries()) {
    const restored = index === 9;
    if (!level && index % 2 && !restored) continue;
    drum(out, x, z, 0.38, -0.14, restored ? 0.43 : 0.23 + ((index * 3) % 5) * 0.052, level);
    if (restored) {
      drum(out, x, z, 0.335, 0.21, 2.97, level, true);
      if (level >= 2) drum(out, x, z, 0.33, 3.16, 0.15, level, true);
    }
  }
  const smaller = porticoBases(3.34, 10.61, -15.49, -9.88, 4, 4);
  for (const [index, [x, z]] of smaller.entries()) {
    if (!level && index % 2) continue;
    drum(out, x, z, 0.245, -0.1, 0.23 + (index % 4) * 0.047, level);
  }
  for (const [x, z, h] of [
    [-12.52, -13.31, 0.5],
    [-8.05, -9.55, 0.41],
  ])
    drum(out, x, z, 0.38, -0.13, h, level);
}

function surround(out, xa, xb, za, zb, width, top, tone, slot) {
  const corners = [
    [xa, za],
    [xb, za],
    [xb, zb],
    [xa, zb],
  ];
  for (let i = 0; i < 4; i++)
    course(out, slot, corners[i], corners[(i + 1) % 4], width, -0.16, top, tone, 0.12);
}
function floors(out, level) {
  // Basin edging and adjacent low original remnants leave the centers open to stock terrain.
  surround(out, -4.84, 6.89, 12.95, 22.92, 0.23, 0.22, colors.pale, 'dressed');
  surround(out, 0.78, 3.98, 17.45, 20.38, 0.28, 0.29, colors.shaded, 'dressed');
  surround(out, -11.09, -9.52, -12.9, -11.3, 0.21, 0.17, colors.shaded, 'dressed');
  // Preserve only the pale exposed floor extents registered in the aerial and published north-room material notes.
  stone(
    out,
    'surfaces',
    [
      [-7.44, -1.22],
      [-7.34, 4.7],
      [-6.93, 4.92],
      [-4.47, 4.72],
      [-4.24, 4.01],
      [-4.15, -0.96],
      [-4.64, -1.2],
    ],
    -0.11,
    0.109,
    colors.lime,
  );
  stone(
    out,
    'surfaces',
    [
      [-11.11, -1.03],
      [-10.96, 4.48],
      [-10.65, 4.75],
      [-8.77, 4.8],
      [-8.49, 4.23],
      [-8.42, -0.94],
      [-8.84, -1.18],
    ],
    -0.13,
    0.105,
    colors.lime,
  );
  stone(
    out,
    'surfaces',
    [
      [-3.03, -0.87],
      [-3.02, 4.45],
      [-2.7, 4.7],
      [0.52, 4.75],
      [0.77, 4.44],
      [0.71, -0.94],
      [0.33, -1.17],
    ],
    -0.13,
    0.106,
    colors.terracotta,
  );
  if (level < 2) return;
  for (const [a, b, width] of [
    [[-6.74, 0.03], [-6.18, 0.09], 0.25],
    [[-5.17, 3.18], [-4.57, 3.36], 0.23],
    [[-10.4, 0.22], [-9.91, 0.27], 0.57],
    [[-10.87, 3.25], [-10.42, 3.41], 0.39],
    [[-0.65, 3.05], [-0.07, 3.21], 0.57],
  ])
    course(out, 'surfaces', a, b, width, 0.107, 0.124, colors.earth, 0.13);
  const spacing = level === 2 ? 0.34 : 0.24;
  for (let row = 0; row < Math.floor(5.4 / spacing); row++) {
    for (let column = 0; column < Math.floor(2.76 / spacing); column++) {
      const seed = (row * 71 + column * 19) % 17;
      if (seed > 10) continue;
      const x = -7.28 + column * spacing + (row % 2) * 0.015;
      const z = -0.91 + row * spacing;
      const y = stock(x, z) + 0.119;
      const span = 0.033 + seed * 0.003;
      quad4(
        out,
        'surfaces',
        [x, y, z],
        [x, y, z + span],
        [x + span, y, z + span],
        [x + span, y, z],
        colors.tile[seed % 4],
      );
    }
  }
}

function build(out, level) {
  masonry(out, level);
  courts(out, level);
  floors(out, level);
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
