import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  fill: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
};

const rubble = ['c7b49a', 'bcad97', 'd0bea2', 'cbb796', 'b9a88d'].map(rgb);
const footing = rgb('b2a184');
const pale = rgb('d3c6a7');
const buff = rgb('c1ad8a');
const worn = rgb('aca18d');
const dark = rgb('a39781');
const earth = rgb('a89b80');

const xs = [-18, -12, -6, 0, 5, 10, 16];
const zs = [-21, -15, -8, 0, 7, 14, 21];
const heights = [
  [-0.335, 0.105, 0.483, 0.791, 1.019, 1.239, 1.525],
  [-0.567, -0.14, 0.218, 0.513, 0.727, 0.935, 1.209],
  [-0.76, -0.361, -0.027, 0.247, 0.447, 0.639, 0.887],
  [-0.939, -0.577, -0.265, 0.0, 0.198, 0.381, 0.607],
  [-1.129, -0.801, -0.501, -0.228, -0.022, 0.172, 0.404],
  [-1.344, -1.056, -0.769, -0.488, -0.263, -0.047, 0.202],
  [-1.544, -1.289, -1.013, -0.725, -0.481, -0.248, 0.019],
];

function bracket(value, stops) {
  const index = stops.findIndex((stop) => stop > value);
  return index < 0 ? stops.length - 2 : Math.max(0, index - 1);
}

function stock(x, z) {
  const i = bracket(x, xs),
    j = bracket(z, zs);
  const a = (x - xs[i]) / (xs[i + 1] - xs[i]),
    b = (z - zs[j]) / (zs[j + 1] - zs[j]);
  return (
    (heights[j][i] * (1 - a) + heights[j][i + 1] * a) * (1 - b) +
    (heights[j + 1][i] * (1 - a) + heights[j + 1][i + 1] * a) * b
  );
}

// North wall edges, broken interior runs, the south chamber and Cardo II room thresholds.
const walls = [
  [-11.48, -14.91, -6.12, -14.68, 0.58, 0.35, 0],
  [-5.12, -15.62, -1.94, -15.72, 0.61, 0.27, 0],
  [2.42, -17.36, 9.23, -17.11, 0.69, 0.62, 1],
  [10.96, -15.52, 15.41, -15.49, 0.62, 0.59, 1],
  [15.52, -15.31, 15.68, -10.82, 0.53, 0.39, 0],
  [-17.6, -10.0, -14.25, -9.91, 0.68, 0.6, 1],
  [-13.66, -9.94, -10.62, -9.9, 0.8, 0.65, 1],
  [-9.92, -10.34, -5.93, -10.4, 0.67, 0.55, 1],
  [-4.82, -10.19, -1.26, -10.23, 0.63, 0.42, 1],
  [11.64, -9.91, 15.8, -9.9, 0.62, 0.42, 1],
  [9.97, -16.9, 10.1, -11.38, 0.5, 0.47, 1],
  [10.18, -10.25, 10.25, -6.33, 0.58, 0.33, 0],
  [15.53, -9.63, 15.66, -6.56, 0.59, 0.33, 0],
  [11.94, -5.74, 15.57, -5.63, 0.62, 0.45, 1],
  [12.06, -9.55, 12.08, -5.96, 0.49, 0.39, 0],
  [2.7, -10.28, 5.8, -10.48, 0.48, 0.29, 0],
  [6.75, -10.53, 9.88, -10.83, 0.51, 0.37, 0],
  [-16.69, -5.25, -12.57, -5.13, 0.56, 0.56, 1],
  [-11.79, -5.14, -8.25, -5.33, 0.56, 0.4, 0],
  [-6.79, -5.4, -3.93, -5.47, 0.53, 0.42, 0],
  [-3.07, -5.33, -1.44, -5.42, 0.52, 0.35, 0],
  [-14.73, -10.14, -14.75, -5.94, 0.59, 0.52, 0],
  [-6.49, -10.21, -6.48, -6.46, 0.59, 0.48, 0],
  [-13.67, -2.14, -9.61, -1.88, 0.54, 0.46, 1],
  [-18.69, 1.03, -13.59, 0.83, 0.79, 0.73, 1],
  [-17.9, 4.82, -13.12, 4.69, 0.8, 0.83, 1],
  [-16.96, 1.17, -17.07, 4.41, 0.58, 0.47, 0],
  [-13.64, 1.04, -13.14, 4.37, 0.58, 0.35, 0],
  [-12.07, 7.62, -10.51, 7.57, 0.63, 0.58, 0],
  [-10.52, 7.62, -8.77, 5.2, 0.71, 0.67, 0],
  [-6.42, 4.83, -2.25, 4.96, 0.64, 0.55, 1],
  [-5.95, 9.35, -2.56, 9.4, 0.72, 0.67, 1],
  [-2.26, 5.35, -2.31, 8.72, 0.52, 0.47, 0],
  [-6.18, 5.12, -6.13, 8.73, 0.54, 0.51, 0],
  [-9.54, 9.41, -7.14, 9.29, 0.52, 0.43, 0],
  [-12.44, 9.51, -10.92, 9.5, 0.55, 0.33, 0],
  [-14.94, 14.04, -10.58, 13.92, 0.55, 0.43, 1],
  [-10.62, 10.15, -10.49, 13.56, 0.54, 0.42, 0],
  [-6.65, 14.11, -2.28, 13.97, 0.58, 0.43, 1],
  [-2.43, 12.16, 7.21, 11.81, 0.7, 0.62, 1],
  [-1.06, 6.34, 7.53, 6.27, 0.75, 0.78, 1],
  [8.73, 6.22, 15.14, 6.25, 0.72, 0.55, 1],
  [7.74, 7.5, 7.73, 11.73, 0.55, 0.39, 0],
  [14.93, 6.5, 15.21, 8.49, 0.56, 0.45, 0],
  [15.28, 10.56, 15.3, 13.48, 0.57, 0.48, 0],
  [-1.98, 14.91, 2.63, 14.52, 0.69, 0.48, 1],
  [3.22, 14.55, 8.02, 14.36, 0.66, 0.42, 1],
  [8.98, 14.36, 11.68, 14.4, 0.6, 0.38, 0],
  [12.4, 14.46, 16.09, 14.44, 0.68, 0.45, 1],
  [11.43, -0.25, 15.47, -0.2, 0.64, 0.56, 1],
  [15.47, -1.18, 15.42, 1.37, 0.5, 0.35, 0],
  [-8.13, 17.64, -2.7, 17.46, 0.57, 0.42, 1],
  [-5.84, 19.02, -2.54, 18.92, 0.58, 0.36, 0],
  [6.2, 20.02, 8.67, 19.99, 0.52, 0.34, 0],
  [9.22, 19.88, 16.1, 19.85, 0.67, 0.48, 1],
];

function stone(out, slot, outline, bottom, top, tone, chip = 0) {
  const center = outline.reduce(
    ([x, z], [a, b]) => [x + a / outline.length, z + b / outline.length],
    [0, 0],
  );
  const ring = (h, tuck) =>
    outline.map(([x, z], i) => {
      const f = tuck * (i % 2 ? 1 : 0.55);
      return [x + (center[0] - x) * f, stock(x, z) + h, z + (center[1] - z) * f];
    });
  const rings = [ring(bottom, 0)];
  if (chip) rings.push(ring(top - Math.min(0.075, (top - bottom) * 0.24), 0));
  rings.push(ring(top, chip));
  loft(out, slot, rings, tone);
}

function course(out, slot, a, b, width, bottom, top, tint, chip = 0) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    half = width / (2 * Math.hypot(dx, dz));
  const u = dz * half,
    v = -dx * half;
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
    tint,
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
      course(out, 'rubble', a, b, w, -0.27, h, rubble[index % 5]);
      continue;
    }
    course(out, 'rubble', a, b, w + 0.035, -0.28, 0.15, footing);
    const count = Math.max(1, Math.ceil(length / (level === 1 ? 2.15 : level === 2 ? 1.25 : 0.87)));
    const at = (t) => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
    for (let i = 0; i < count; i++) {
      const n = (i * 17 + index * 13) % 13,
        left = (i + 0.035) / count,
        right = (i + 0.965) / count;
      const top = h + ((n % 5) - 2) * 0.043;
      course(
        out,
        'rubble',
        at(left),
        at(right),
        w * (0.91 + (n % 4) * 0.027),
        0.075,
        top,
        rubble[(i + index) % 5],
        level >= 2 ? 0.13 + (n % 4) * 0.035 : 0,
      );
      if (level >= 2 && top > 0.56 && n % 3 === 1)
        course(
          out,
          'rubble',
          at(left + 0.15 / count),
          at(right - 0.09 / count),
          w * 0.66,
          top - 0.1,
          top + 0.07,
          rubble[(i + index + 2) % 5],
          0.25,
        );
    }
  }
}

function lowDisk(out, [x, z], r, bottom, top, level, tint) {
  const y = stock(x, z),
    n = [6, 8, 13, 17][level];
  loft(
    out,
    'dressed',
    [radialRing(y + bottom, r, r, n, [x, z]), radialRing(y + top, r * 0.89, r * 0.9, n, [x, z])],
    tint,
  );
}

function arc(out, [x, z], ra, rb, from, to, height, level, tint) {
  const count = [3, 5, 8, 11][level];
  const q = (a, r) => [x + Math.cos(a) * r, z - Math.sin(a) * r];
  for (let i = 0; i < count; i++) {
    const gap = level >= 2 ? 0.012 : 0;
    const a = from + ((i + gap) * (to - from)) / count,
      b = from + ((i + 1 - gap) * (to - from)) / count;
    stone(
      out,
      'dressed',
      [q(a, ra), q(a, rb), q(b, rb), q(b, ra)],
      -0.13,
      height + (level >= 2 ? ((i % 3) - 1) * 0.027 : 0),
      tint,
      level >= 2 ? 0.12 : 0,
    );
  }
}

function vanoS(out, level) {
  // The excavation records two embedded bases, a quarter-circle masonry footing, and the southern drain cover.
  // The current aerial distinguishes the exposed room. The exact inset positions and wear are approximate.
  stone(
    out,
    'fill',
    [
      [9.0, 7.19],
      [8.86, 11.97],
      [9.45, 13.49],
      [13.91, 13.51],
      [14.5, 12.67],
      [14.62, 7.62],
      [13.28, 7.17],
    ],
    -0.13,
    0.13,
    earth,
  );
  lowDisk(out, [10.72, 9.75], 0.52, 0.08, 0.31, level, pale);
  lowDisk(out, [12.83, 11.53], 0.6, 0.08, 0.28, level, buff);
  arc(out, [13.54, 8.21], 0.66, 1.2, 0.13, 1.77, 0.32, level, rubble[2]);
  if (level >= 2) {
    for (const [x, z, r, a, b] of [
      [10.72, 9.75, 0.86, 0.44, 3.97],
      [12.83, 11.53, 0.92, 0.25, 5.42],
    ]) {
      for (let i = 0; i < 12; i++) {
        if (i === 4 || i === 9) continue;
        const t = a + ((b - a) * i) / 12,
          u = a + ((b - a) * (i + 0.79)) / 12;
        const y = stock(x, z) + 0.137;
        const q = (r, a) => [x + Math.cos(a) * r, y, z - Math.sin(a) * r];
        quad4(out, 'fill', q(r, t), q(r + 0.047, t), q(r + 0.044, u), q(r, u), dark);
      }
    }
  }
  const slabs = level >= 2 ? 7 : 4;
  for (let i = 0; i < slabs; i++) {
    const start = 8.1 + (i * 6.4) / slabs,
      finish = 8.1 + ((i + 0.96) * 6.4) / slabs;
    course(
      out,
      'dressed',
      [start, 13.86],
      [finish, 13.8],
      0.58,
      -0.12,
      0.2 + ((i % 3) - 1) * 0.025,
      i % 3 === 0 ? pale : worn,
      level >= 2 ? 0.15 : 0,
    );
  }
}

function openCourtsAndLooseStone(out, level) {
  // Isolated masonry and traces remain intermittent around the stock-ground courts.
  const stones = [
    [-0.62, -12.24, 0.27],
    [1.81, -13.63, 0.26],
    [6.52, -12.68, 0.33],
    [8.56, -13.18, 0.29],
    [2.81, -4.22, 0.23],
    [0.84, -2.32, 0.36],
    [6.28, 2.88, 0.19],
    [8.25, 4.29, 0.31],
    [-8.58, 0.29, 0.3],
    [-11.31, -4.12, 0.31],
    [-7.05, 11.42, 0.29],
    [-4.19, 11.05, 0.3],
    [-5.43, 12.69, 0.24],
    [-3.22, 15.93, 0.21],
  ];
  for (const [i, [x, z, h]] of stones.entries()) {
    if (!level && i % 3) continue;
    const w = 0.28 + (i % 4) * 0.08;
    stone(
      out,
      'rubble',
      [
        [x - w, z - 0.22],
        [x - w + 0.09, z + 0.19],
        [x + w - 0.07, z + 0.24],
        [x + w, z - 0.16],
      ],
      -0.16,
      h,
      rubble[i % 5],
      level >= 2 ? 0.27 : 0,
    );
  }
  stone(
    out,
    'fill',
    [
      [-5.51, 5.42],
      [-5.57, 8.69],
      [-4.72, 8.88],
      [-3.1, 8.76],
      [-2.94, 5.61],
      [-3.89, 5.34],
    ],
    -0.12,
    0.14,
    rgb('c5bb9e'),
  );
}

function build(out, level) {
  masonry(out, level);
  vanoS(out, level);
  openCourtsAndLooseStone(out, level);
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
