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

const rubble = ['c8ae86', 'c4ad8b', 'bea381', 'c8b497', 'b7a186'].map(rgb);
const footing = rgb('ae9c7e');
const ashlar = rgb('c6ae85');
const floorTone = rgb('c8bca6');
const scuffedFloor = rgb('bbad95');

const xs = [-24, -18, -12, -6, 0, 6, 12, 18];
const zs = [-20, -14, -8, -2, 4, 10, 16, 22];
const heights = [
  [-0.4394, -0.1919, 0.0758, 0.3617, 0.672, 1.0146, 1.3978, 1.7975],
  [-0.6123, -0.3686, -0.1179, 0.15, 0.437, 0.7587, 1.1148, 1.4842],
  [-0.7766, -0.5317, -0.2872, -0.0393, 0.2223, 0.5222, 0.8475, 1.1773],
  [-0.9083, -0.6551, -0.4187, -0.1897, 0.0501, 0.3085, 0.5868, 0.8708],
  [-0.9909, -0.729, -0.4966, -0.2812, -0.0759, 0.1417, 0.3703, 0.5919],
  [-1.0452, -0.7678, -0.5308, -0.3273, -0.1425, 0.034, 0.209, 0.3791],
  [-1.0917, -0.8, -0.5525, -0.3541, -0.1877, -0.0452, 0.0881, 0.2169],
  [-1.144, -0.8377, -0.5877, -0.3876, -0.2404, -0.1232, -0.0264, 0.0713],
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

// The main exposed parcel is north of the transverse ambitus and south of the Cryptoporticus.
// Broken wall courses and room partitions are traced from the local orthophoto.
const walls = [
  [-15.3, -11.67, -11.18, -11.64, 0.68, 0.96, 2],
  [-11.12, -11.63, -7.52, -11.67, 0.69, 1.09, 2],
  [-7.38, -11.66, -2.68, -11.76, 0.69, 0.92, 2],
  [-15.42, -11.26, -15.38, -7.68, 0.6, 0.6, 0],
  [-10.91, -11.3, -10.96, -7.67, 0.59, 0.72, 1],
  [-6.13, -11.42, -6.13, -7.42, 0.59, 0.63, 1],
  [-15.32, -6.79, -14.37, -6.72, 0.59, 0.8, 0],
  [-12.99, -6.64, -9.23, -6.64, 0.63, 0.93, 1],
  [-8.82, -6.59, -5.6, -7.07, 0.61, 0.69, 0],
  [-5.21, -6.99, -1.11, -7.02, 0.63, 0.91, 1],
  [-0.49, -11.38, -0.59, -7.63, 0.6, 0.51, 0],
  [-0.42, -5.36, 4.96, -5.49, 0.61, 0.57, 1],
  [5.95, -7.06, 9.21, -7.15, 0.6, 0.47, 0],
  [9.76, -7.67, 15.06, -7.76, 0.68, 0.77, 1],
  [10.3, -11.62, 10.37, -8.33, 0.57, 0.49, 0],
  [14.91, -11.16, 14.94, -8.08, 0.57, 0.54, 0],
  [15.14, -7.3, 15.14, -4.94, 0.59, 0.47, 0],
  [11.89, -3.32, 15.04, -3.44, 0.64, 0.75, 1],
  [8.45, -7.18, 8.49, -4.47, 0.54, 0.48, 0],
  [8.52, -3.82, 8.62, -0.44, 0.58, 0.59, 0],
  [12.86, 1.24, 15.12, 1.29, 0.52, 0.43, 0],
  [11.89, 5.12, 14.96, 5.13, 0.68, 0.71, 2],
  [10.93, 4.1, 10.97, 7.39, 0.56, 0.55, 0],
  [14.97, 5.55, 14.95, 7.83, 0.6, 0.58, 0],
  [10.08, 8.49, 14.89, 8.5, 0.6, 0.65, 1],
  [10.26, 10.91, 14.94, 10.98, 0.59, 0.58, 1],
  [14.88, 11.34, 14.93, 13.19, 0.55, 0.44, 0],
  [11.75, 13.14, 14.66, 13.19, 0.64, 0.66, 0],
  [8.72, 9.89, 8.7, 13.45, 0.64, 0.73, 1],
  [-15.34, -6.33, -15.34, -3.48, 0.63, 0.63, 0],
  [-15.37, -3.19, -13.81, -3.2, 0.62, 0.81, 1],
  [-13.51, -6.19, -13.52, -3.55, 0.58, 0.75, 0],
  [-10.85, -5.65, -10.8, -3.05, 0.58, 0.65, 2],
  [-10.77, -2.36, -10.7, 0.94, 0.6, 0.48, 2],
  [-15.68, 0.72, -12.0, 0.76, 0.59, 0.69, 1],
  [-15.63, 1.13, -15.63, 4.68, 0.62, 0.78, 0],
  [-13.02, 1.1, -13.05, 4.58, 0.59, 0.52, 0],
  [-15.5, 4.96, -12.73, 4.99, 0.65, 1.07, 1],
  [-8.78, 5.16, -6.48, 5.24, 0.6, 0.63, 2],
  [-5.9, 5.35, -2.48, 5.41, 0.61, 0.68, 2],
  [-15.57, 7.58, -10.0, 7.52, 0.67, 1.03, 2],
  [-9.92, 7.53, -7.58, 7.51, 0.66, 0.94, 2],
  [-15.45, 9.42, -12.43, 9.5, 0.59, 0.79, 1],
  [-12.34, 7.89, -12.34, 10.85, 0.61, 0.73, 0],
  [-15.49, 12.45, -11.26, 12.41, 0.61, 0.77, 1],
  [-10.37, 12.39, -8.56, 12.4, 0.57, 0.65, 0],
  [-15.52, 12.83, -15.5, 14.75, 0.61, 0.52, 0],
  [-3.26, 7.85, -0.46, 7.88, 0.65, 0.71, 1],
  [0.01, 8.98, 2.94, 9.06, 0.62, 0.69, 1],
  [4.37, 9.01, 7.17, 8.96, 0.63, 0.64, 1],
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
      [0.18, 0.09],
      [0.34, 3.84],
      [3.94, 3.79],
      [3.94, 0.23],
    ],
    [
      [0.15, 4.58],
      [0.3, 7.88],
      [4.38, 7.64],
      [6.59, 6.59],
      [5.7, 4.51],
    ],
    [
      [9.47, -2.96],
      [9.72, 0.23],
      [13.89, 0.26],
      [14.58, -0.55],
      [14.31, -3.17],
    ],
  ];
  for (const [index, polygon] of remnants.entries()) {
    stone(out, 'fill', polygon, -0.18, 0.15, index === 1 ? scuffedFloor : floorTone);
  }
  const fragments = [
    [-8.97, -4.21, 0.32, 0.4],
    [-8.7, 4.23, 0.4, 0.36],
    [-6.13, 4.77, 0.26, 0.23],
    [-2.76, 4.94, 0.37, 0.34],
    [-3.09, -3.66, 0.31, 0.25],
    [5.12, -1.53, 0.31, 0.31],
    [8.35, 2.27, 0.36, 0.26],
    [7.02, 12.28, 0.4, 0.35],
  ];
  for (const [i, [x, z, radius, height]] of fragments.entries()) {
    if (level === 0 && i % 3 !== 0) continue;
    lowDisk(out, [x, z], radius, -0.1, height, level, ashlar);
  }
}

// The two standing shafts and plain surviving collars identify the western peristyle.
// Shaft profiles taper, and the pictured repair joint is represented by a narrow color seam.
function columns(out, level) {
  const sides = [7, 10, 14, 18][level];
  for (const [x, z, h] of [
    [-10.54, -3.83, 2.94],
    [-10.58, 0.51, 3.42],
  ]) {
    const y = stock(x, z);
    const ring = (height, radius) => radialRing(y + height, radius, radius, sides, [x, z]);
    loft(out, 'dressed', [ring(-0.2, 0.42), ring(0.15, 0.39), ring(0.24, 0.33)], ashlar);
    const shaft = [ring(0.22, 0.262), ring(h - 0.18, 0.207)];
    loft(out, 'dressed', shaft, ashlar);
    loft(out, 'dressed', [ring(h - 0.18, 0.216), ring(h - 0.08, 0.263), ring(h, 0.262)], ashlar);
    if (level >= 2) loft(out, 'dressed', [ring(0.67, 0.254), ring(0.7, 0.254)], footing);
  }
}

function build(out, level) {
  masonry(out, level);
  floorRemnants(out, level);
  columns(out, level);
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
