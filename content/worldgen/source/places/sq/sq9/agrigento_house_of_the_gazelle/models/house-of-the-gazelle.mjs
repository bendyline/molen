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

const rubble = ['c9b89e', 'c5b49a', 'd2c0a6', 'c2b092', 'bca98c'].map(rgb);
const footing = rgb('b4a587');
const pale = rgb('d0c4a6');
const creamed = rgb('c7bfb0');
const grout = rgb('a69c90');
const softMortar = rgb('b0a597');
const mortar = rgb('b1a28c');
const redPlaster = rgb('9e7157');
const greenPlaster = rgb('aba486');
const flakedPlaster = rgb('baa98e');
const wornDust = rgb('b8a889');

const xs = [-18, -12, -5, 0, 5, 10, 16];
const zs = [-23, -16, -8, 0, 8, 16, 24];
const heights = [
  [-0.116, 0.352, 0.907, 1.293, 1.653, 1.987, 2.37],
  [-0.459, 0.035, 0.591, 0.965, 1.296, 1.604, 1.972],
  [-0.879, -0.372, 0.176, 0.517, 0.818, 1.094, 1.43],
  [-1.368, -0.852, -0.321, 0.0, 0.275, 0.529, 0.838],
  [-1.956, -1.445, -0.923, -0.619, -0.358, -0.114, 0.19],
  [-2.565, -2.081, -1.583, -1.291, -1.038, -0.801, -0.496],
  [-3.108, -2.644, -2.175, -1.898, -1.659, -1.429, -1.127],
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

// The interior rooms are separated from the northern shops, Area ID and the two protection roofs.
const walls = [
  [-11.21, -20.07, -8.12, -20.22, 0.59, 0.36, 0],
  [-8.02, -20.1, -7.91, -16.5, 0.57, 0.35, 0],
  [-7.1, -21.21, -3.27, -21.1, 0.6, 0.43, 1],
  [-2.38, -21.02, 1.84, -21.06, 0.62, 0.47, 1],
  [3.61, -20.97, 7.05, -20.75, 0.65, 0.57, 1],
  [8.61, -20.7, 12.77, -20.66, 0.63, 0.55, 1],
  [13.7, -20.71, 14.92, -20.49, 0.66, 0.52, 0],
  [14.75, -20.24, 14.78, -17.53, 0.49, 0.47, 0],
  [2.48, -20.72, 2.37, -17.22, 0.53, 0.41, 0],
  [8.34, -20.21, 8.24, -17.14, 0.56, 0.5, 0],
  [-11.61, -16.91, -8.7, -16.94, 0.59, 0.53, 1],
  [-7.27, -16.92, -3.66, -16.77, 0.56, 0.5, 1],
  [-2.15, -16.89, 2.04, -16.94, 0.65, 0.6, 1],
  [3.1, -16.96, 8.07, -16.88, 0.68, 0.9, 1],
  [8.16, -16.89, 10.49, -17.01, 0.58, 0.6, 0],
  [11.56, -17.04, 14.52, -17.04, 0.62, 0.71, 1],
  [14.78, -16.75, 14.83, -13.88, 0.57, 0.53, 0],
  [10.46, -16.83, 10.61, -13.71, 0.53, 0.53, 0],
  [11.25, -13.84, 14.55, -13.84, 0.61, 0.65, 1],
  [2.52, -16.48, 2.49, -12.54, 0.63, 0.68, 1],
  [8.1, -16.55, 8.13, -12.4, 0.67, 0.76, 1],
  [8.19, -12.27, 10.18, -12.31, 0.57, 0.54, 0],
  [11.16, -12.25, 14.59, -12.22, 0.64, 0.59, 1],
  [-11.39, -15.93, -11.31, -12.18, 0.58, 0.42, 0],
  [-8.11, -15.34, -7.95, -12.12, 0.47, 0.36, 0],
  [-10.21, -12.26, -6.5, -12.26, 0.56, 0.65, 1],
  [-5.56, -12.22, -2.18, -12.15, 0.64, 0.68, 1],
  [-1.63, -12.07, 1.79, -12.15, 0.6, 0.54, 0],
  [-12.05, -11.26, -11.98, -9.1, 0.52, 0.32, 0],
  [-11.71, -9.15, -8.13, -9.14, 0.55, 0.53, 1],
  [-7.42, -9.12, -3.62, -9.1, 0.63, 0.45, 0],
  [-3.39, -8.71, -3.4, -5.28, 0.6, 0.42, 0],
  [-12.35, -8.78, -12.28, -4.21, 0.56, 0.4, 1],
  [-11.83, -4.28, -9.21, -4.22, 0.62, 0.4, 0],
  [-4.13, -4.01, -2.18, -3.96, 0.54, 0.39, 0],
  [12.21, -11.78, 12.37, -9.04, 0.58, 0.53, 0],
  [15.07, -11.71, 15.12, -8.68, 0.58, 0.55, 0],
  [12.44, -8.57, 15.08, -8.55, 0.61, 0.61, 1],
  [15.02, -7.77, 15.14, -4.76, 0.54, 0.46, 0],
  [12.62, -3.36, 15.03, -3.38, 0.6, 0.52, 1],
  [9.36, 0.07, 14.19, 0.13, 0.66, 0.54, 1],
  [14.48, 0.52, 14.53, 2.52, 0.52, 0.5, 0],
  [2.08, 0.29, 7.12, 0.58, 0.54, 0.45, 1],
  [1.4, 0.71, 1.44, 4.64, 0.53, 0.38, 0],
  [7.54, 1.08, 7.56, 4.48, 0.58, 0.39, 0],
  [4.76, 4.38, 8.05, 4.14, 0.64, 0.53, 1],
  [8.85, 2.83, 10.84, 2.77, 0.54, 0.42, 0],
  [12.38, 3.95, 15.6, 3.89, 0.6, 0.56, 0],
  [14.91, 4.45, 15.11, 7.4, 0.52, 0.41, 0],
  [8.82, 4.83, 9.06, 7.74, 0.67, 0.58, 1],
  [1.61, 6.15, 5.48, 6.13, 0.58, 0.53, 0],
  [5.98, 7.05, 7.91, 7.07, 0.56, 0.39, 0],
  [1.46, 10.84, 6.55, 10.46, 0.64, 0.54, 1],
  [6.76, 10.62, 7.15, 13.02, 0.59, 0.42, 0],
  [8.63, 8.87, 12.34, 8.62, 0.58, 0.4, 1],
  [12.9, 8.53, 15.09, 8.69, 0.57, 0.39, 0],
  [10.53, 11.8, 15.79, 11.74, 0.63, 0.5, 1],
  [12.16, 12.13, 12.21, 14.82, 0.6, 0.36, 0],
  [15.34, 12.17, 15.37, 15.47, 0.58, 0.42, 0],
  [9.57, 15.12, 12.15, 15.18, 0.58, 0.45, 1],
  [12.69, 15.21, 15.68, 15.17, 0.59, 0.47, 0],
  [9.24, 16.21, 10.13, 19.88, 0.54, 0.3, 0],
  [10.52, 20.12, 14.49, 20.15, 0.63, 0.48, 1],
  [15.59, 16.83, 15.7, 20.11, 0.57, 0.42, 0],
  [13.11, 20.62, 15.77, 20.87, 0.55, 0.34, 0],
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

function floorsAndRemnants(out, level) {
  // Open, pale floor immediately north of the central shelter. The room-d photographs give the finish.
  const exposedRoom = [
    [2.72, -16.25],
    [2.78, -12.64],
    [3.32, -12.42],
    [7.67, -12.46],
    [7.73, -15.62],
    [7.22, -16.26],
  ];
  stone(out, 'fill', exposedRoom, -0.18, 0.17, creamed);
  if (level >= 1) {
    const step = level === 1 ? 0.39 : level === 2 ? 0.28 : 0.24;
    const pieces = Math.floor(4.34 / step),
      rows = Math.floor(3.18 / step);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < pieces; i++) {
        const x = 3.02 + i * step + ((j % 2) * step) / 2,
          z = -15.97 + j * step * 0.92;
        const seed = (i * 11 + j * 7) % 19;
        const mutedGap = (i > 3 && j < 3) || (i < Math.floor(pieces / 2) && j > rows - 4);
        if (x >= 7.39 || z >= -12.86 || seed < 3 || (mutedGap && seed < 12)) continue;
        const y = stock(x, z) + 0.1735,
          span = step * 0.5;
        const q = (a, b) => [x + a, y, z + b];
        const tone = seed % 4 ? grout : softMortar;
        quad4(
          out,
          'fill',
          q(-0.023, 0.028),
          q(span - 0.023, span + 0.027),
          q(span, 0.006 + span),
          q(0, 0.006),
          tone,
        );
        if (level >= 2 && seed > 7)
          quad4(
            out,
            'fill',
            q(span - 0.018, span - 0.019),
            q(-0.018, span * 2 - 0.019),
            q(0, span * 2),
            q(span, span),
            tone,
          );
      }
    }
  }
  // Worn pale green and terracotta tones come from the documented room-d conservation treatment.
  course(out, 'dressed', [3.12, -16.58], [7.92, -16.58], 0.13, 0.34, 0.51, greenPlaster);
  course(out, 'dressed', [3.23, -16.57], [7.92, -16.57], 0.14, 0.5, 0.655, redPlaster);
  course(out, 'dressed', [2.86, -16.25], [2.86, -12.82], 0.1, 0.27, 0.44, greenPlaster);
  if (level >= 2) {
    for (const [x0, x1, roomZ, h] of [
      [3.57, 4.2, -16.485, 0.53],
      [5.12, 5.73, -16.485, 0.56],
      [6.79, 7.33, -16.483, 0.61],
    ])
      course(out, 'dressed', [x0, roomZ], [x1, roomZ], 0.038, h - 0.11, h, flakedPlaster, 0.1);
  }
  // Keep the sandy courtyards open and the surrounding remnants intermittent.
  const fragments = [
    [-5.96, 4.95, 0.25],
    [-4.27, 8.41, 0.32],
    [-11.82, -5.91, 0.31],
    [-9.93, -6.74, 0.29],
    [-7.83, -7.38, 0.29],
    [-6.55, -2.79, 0.26],
    [-10.45, 2.13, 0.26],
    [-7.35, 7.87, 0.28],
    [-13.13, 6.21, 0.27],
    [4.08, 9.55, 0.3],
    [5.93, 11.95, 0.28],
    [9.16, 13.59, 0.22],
    [12.79, 18.31, 0.26],
    [10.88, 19.0, 0.32],
    [15.03, 19.13, 0.22],
  ];
  for (const [i, [x, z, h]] of fragments.entries()) {
    if (!level && i % 3) continue;
    const w = 0.26 + (i % 4) * 0.06;
    lowDisk(out, [x, z], w, -0.16, h, level, i % 4 === 0 ? pale : rubble[i % 5]);
  }
  stone(
    out,
    'fill',
    [
      [2.0, 1.11],
      [2.05, 4.67],
      [2.92, 4.91],
      [4.0, 4.8],
      [4.16, 2.11],
      [3.53, 1.04],
    ],
    -0.14,
    0.135,
    wornDust,
  );
  stone(
    out,
    'fill',
    [
      [11.23, 12.27],
      [11.18, 13.77],
      [11.72, 14.2],
      [11.84, 13.68],
      [11.82, 12.48],
    ],
    -0.11,
    0.14,
    mortar,
  );
}

function build(out, level) {
  masonry(out, level);
  floorsAndRemnants(out, level);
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
