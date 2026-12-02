import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  fill: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
};

const rubble = ['c1ad91', 'c4b093', 'baa486', 'c8b69b', 'b5a189'].map(rgb);
const footing = rgb('ae9c7e');
const ashlar = rgb('c3b396');
const floorTone = rgb('c8bca6');
const scuffedFloor = rgb('bbad95');

const xs = [-24, -18, -12, -6, 0, 6, 12, 18];
const zs = [-20, -14, -8, -2, 4, 10, 16, 22];
const heights = [
  [-0.5772, -0.3036, -0.0769, 0.1076, 0.2652, 0.4067, 0.5419, 0.6675],
  [-0.6222, -0.3389, -0.1085, 0.0679, 0.2069, 0.3149, 0.4135, 0.5129],
  [-0.6801, -0.3852, -0.1559, 0.0141, 0.1299, 0.2127, 0.2819, 0.3544],
  [-0.7513, -0.45, -0.2237, -0.0618, 0.0352, 0.0966, 0.1419, 0.1859],
  [-0.8502, -0.5443, -0.3144, -0.1657, -0.0797, -0.0399, -0.0118, 0.0107],
  [-0.9899, -0.6858, -0.4562, -0.3093, -0.2374, -0.2081, -0.1922, -0.1855],
  [-1.1854, -0.8759, -0.6583, -0.5192, -0.4566, -0.4329, -0.4277, -0.4319],
  [-1.4038, -1.1127, -0.9034, -0.7825, -0.7329, -0.7218, -0.7251, -0.7387],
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

// Regional orthophoto traces, aligned to the site's transverse wall course and Cardo II.
// Coordinates are metres. The western covered room and the Villa Giambertoni edge stay outside.
const walls = [
  [-17.6, -16.57, -12.34, -16.79, 0.76, 0.84, 2],
  [-12.28, -16.79, -6.94, -17.07, 0.76, 0.88, 2],
  [-6.9, -17.08, -1.43, -17.31, 0.77, 0.81, 2],
  [-1.38, -17.35, 4.2, -17.6, 0.77, 0.89, 2],
  [4.23, -17.61, 9.0, -17.74, 0.79, 0.91, 2],
  [9.04, -17.74, 13.69, -17.85, 0.78, 0.81, 2],
  [-17.61, -16.27, -17.75, -13.43, 0.66, 0.68, 0],
  [-17.7, -12.73, -12.51, -12.76, 0.59, 0.66, 1],
  [-12.49, -12.75, -8.34, -12.67, 0.57, 0.71, 1],
  [-8.18, -12.68, -3.46, -12.58, 0.59, 0.68, 1],
  [-12.13, -16.43, -12.13, -13.05, 0.55, 0.47, 0],
  [-8.41, -16.42, -8.38, -13.02, 0.55, 0.49, 0],
  [-3.24, -16.96, -3.15, -14.05, 0.55, 0.52, 0],
  [-2.83, -11.1, 1.87, -10.96, 0.57, 0.59, 1],
  [2.71, -10.92, 5.87, -10.89, 0.54, 0.48, 0],
  [2.08, -12.24, 2.16, -11.17, 0.52, 0.42, 0],
  [9.56, -10.23, 13.62, -10.15, 0.58, 0.55, 0],
  [13.58, -16.66, 13.59, -13.16, 0.57, 0.48, 0],
  [13.45, -9.5, 13.44, -6.21, 0.59, 0.51, 0],
  [9.84, -6.24, 13.58, -6.23, 0.58, 0.58, 1],
  [6.94, -5.88, 8.76, -5.8, 0.54, 0.43, 0],
  [-17.82, -8.89, -17.93, -6.1, 0.56, 0.46, 0],
  [-17.82, -5.78, -11.61, -5.7, 0.63, 0.74, 1],
  [-11.12, -12.38, -11.08, -9.53, 0.58, 0.53, 1],
  [-11.06, -8.53, -11.04, -6.09, 0.58, 0.49, 0],
  [-12.09, -5.53, -12.08, -2.36, 0.57, 0.67, 0],
  [-17.97, -2.2, -12.57, -2.17, 0.61, 0.67, 1],
  [-12.52, -2.17, -9.24, -2.18, 0.63, 0.58, 2],
  [-9.2, -2.19, -4.4, -2.13, 0.63, 0.47, 2],
  [-3.52, -2.13, 0.31, -2.1, 0.6, 0.43, 2],
  [0.4, -2.08, 5.76, -2.01, 0.61, 0.48, 2],
  [6.02, -1.9, 6.0, 2.1, 0.58, 0.42, 2],
  [5.99, 2.2, 5.91, 5.22, 0.56, 0.32, 2],
  [-9.26, -1.64, -9.4, 2.12, 0.58, 0.48, 2],
  [-9.41, 2.2, -9.43, 5.95, 0.57, 0.38, 2],
  [-9.83, 9.86, -6.46, 9.87, 0.63, 0.57, 2],
  [-6.35, 9.88, -2.71, 9.88, 0.65, 0.58, 2],
  [-10.19, 10.2, -10.43, 12.49, 0.53, 0.44, 0],
  [8.9, -4.58, 8.99, -0.25, 0.53, 0.47, 0],
  [9.39, -2.0, 12.74, -2.02, 0.55, 0.4, 0],
  [-16.89, -0.52, -14.2, -0.38, 0.54, 0.54, 0],
  [-14.11, -0.31, -14.13, 1.62, 0.55, 0.57, 0],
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
      course(out, major === 2 ? 'dressed' : 'rubble', a, b, w, -0.27, h, rubble[index % 5]);
      continue;
    }
    course(out, 'rubble', a, b, w + 0.035, -0.28, 0.15, footing);
    const count = Math.max(1, Math.ceil(length / (level === 1 ? 2.3 : level === 2 ? 1.35 : 0.91)));
    const at = (t) => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
    for (let i = 0; i < count; i++) {
      const n = (i * 17 + index * 13) % 13,
        left = (i + 0.035) / count,
        right = (i + 0.965) / count;
      const top = h + ((n % 5) - 2) * 0.043;
      course(
        out,
        major === 2 ? 'dressed' : 'rubble',
        at(left),
        at(right),
        w * (0.91 + (n % 4) * 0.027),
        0.075,
        top,
        rubble[(i + index) % 5],
        level >= 2 ? 0.13 + (n % 4) * 0.035 : 0,
      );
      if (level >= 2 && major !== 2 && top > 0.56 && n % 3 === 1)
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

function floorRemnants(out, level) {
  const remnants = [
    [
      [-17.09, -12.25],
      [-16.97, -6.24],
      [-12.2, -6.24],
      [-11.55, -6.64],
      [-11.67, -12.2],
    ],
    [
      [-17.49, -5.28],
      [-17.55, -2.68],
      [-12.73, -2.67],
      [-12.66, -5.22],
    ],
    [
      [-2.44, -10.51],
      [-2.27, -7.54],
      [0.13, -7.48],
      [0.77, -8.26],
      [0.7, -10.45],
    ],
  ];
  for (const [index, polygon] of remnants.entries()) {
    stone(out, 'fill', polygon, -0.18, 0.16, index === 2 ? scuffedFloor : floorTone);
  }
  const fragments = [
    [-8.6, -0.14, 0.31, 0.33],
    [-7.62, 6.9, 0.38, 0.49],
    [-7.06, 7.24, 0.24, 0.21],
    [2.73, 6.41, 0.39, 0.32],
    [4.68, 3.05, 0.29, 0.28],
    [5.98, 0.35, 0.33, 0.43],
    [-3.45, -6.45, 0.33, 0.39],
    [-5.21, -5.32, 0.33, 0.3],
    [1.23, -6.52, 0.34, 0.33],
    [-9.73, -10.23, 0.28, 0.3],
  ];
  for (const [i, [x, z, radius, height]] of fragments.entries()) {
    if (level === 0 && i % 3 !== 0) continue;
    lowDisk(out, [x, z], radius, -0.1, height, level, ashlar);
  }
  if (level < 2) return;
  for (const [a, b, w, top] of [
    [[-9.04, -4.73], [-8.22, -4.74], 0.38, 0.37],
    [[-8.04, -4.71], [-7.71, -4.67], 0.32, 0.57],
    [[-7.69, -4.64], [-7.15, -4.7], 0.26, 0.25],
    [[-3.84, -6.08], [-3.11, -6.25], 0.46, 0.31],
    [[-5.15, 6.76], [-4.35, 6.73], 0.39, 0.27],
  ]) {
    course(out, 'rubble', a, b, w, -0.16, top, rubble[2], 0.23);
  }
}

function build(out, level) {
  masonry(out, level);
  floorRemnants(out, level);
}

export function buildSkyline(out) {
  build(out, 0);
}

export function buildDistrict(out) {
  build(out, 1);
}

export function buildStreet(out) {
  build(out, 2);
}

export function buildCloseup(out) {
  build(out, 3);
}

export const buildMaster = buildCloseup;
