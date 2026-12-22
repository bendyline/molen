import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  fill: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
};

const rubble = ['c3a886', 'bba487', 'c8b193', 'bea586', 'b49878'].map(rgb);
const footing = rgb('ae9c7e');
const ashlar = rgb('c6ac84');
const repairStone = rgb('c9bba0');
const wornSigninum = rgb('bba38e');
const floorTone = rgb('c8bca6');
const scuffedFloor = rgb('bbad95');

const xs = [-24, -18, -12, -6, 0, 6, 12, 18];
const zs = [-20, -14, -8, -2, 4, 10, 16, 22];
const heights = [
  [0.0731, 0.3711, 0.7067, 1.101, 1.578, 2.1179, 2.715, 3.3544],
  [-0.432, -0.1326, 0.206, 0.6081, 1.0915, 1.6448, 2.2493, 2.9082],
  [-0.9475, -0.6475, -0.3058, 0.1121, 0.6032, 1.1695, 1.7784, 2.4408],
  [-1.4271, -1.1302, -0.7868, -0.3617, 0.1465, 0.7077, 1.305, 1.9456],
  [-1.8434, -1.5547, -1.2024, -0.779, -0.2753, 0.274, 0.843, 1.4471],
  [-2.2076, -1.9172, -1.576, -1.1477, -0.6551, -0.1346, 0.394, 0.9526],
  [-2.5386, -2.2579, -1.9199, -1.5034, -1.0338, -0.5425, -0.0544, 0.4555],
  [-2.8401, -2.5738, -2.2533, -1.8664, -1.426, -0.9738, -0.5211, -0.0489],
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

// Visible dividing walls around the small court and western rooms. The southern shared IIC wall stays independent.
const walls = [
  [-10.965, -8.92, -6.32, -8.89, 0.53, 0.91, 2],
  [-6.26, -8.88, -1.13, -8.9, 0.54, 0.87, 2],
  [-1.02, -8.9, 3.78, -8.99, 0.55, 0.8, 2],
  [4.1, -8.91, 5.05, -8.92, 0.53, 0.68, 0],
  [-10.965, -8.52, -10.965, -5.07, 0.54, 0.83, 1],
  [-10.96, -4.27, -10.96, -2.31, 0.52, 0.83, 0],
  [-10.965, -1.66, -10.96, 1.74, 0.54, 0.89, 1],
  [-10.96, 2.06, -10.965, 6.0, 0.53, 0.89, 1],
  [-10.95, 8.04, -10.96, 8.87, 0.53, 0.66, 0],
  [-10.85, -3.95, -6.2, -3.97, 0.52, 0.91, 1],
  [-10.85, -0.35, -6.23, -0.31, 0.51, 0.94, 1],
  [-10.83, 6.62, -6.16, 6.66, 0.53, 0.92, 2],
  [-10.54, 8.84, -6.69, 8.89, 0.51, 0.65, 1],
  [-6.0, -8.58, -5.98, -4.19, 0.52, 0.84, 0],
  [-6.01, -3.63, -6.04, -1.81, 0.51, 0.63, 0],
  [-6.03, -0.07, -6.04, 3.44, 0.54, 0.74, 1],
  [-6.08, 4.83, -6.1, 6.43, 0.52, 0.69, 0],
  [-6.1, 6.99, -6.09, 8.89, 0.52, 0.8, 0],
  [-1.69, -8.64, -1.72, -5.54, 0.53, 0.67, 1],
  [-5.68, -4.16, -3.01, -4.11, 0.51, 0.58, 0],
  [-1.5, -4.34, 0.77, -4.29, 0.51, 0.6, 0],
  [2.92, -4.58, 4.95, -4.61, 0.52, 0.73, 1],
  [5.06, -8.53, 5.1, -5.02, 0.52, 0.54, 1],
  [5.13, -4.2, 5.15, -0.91, 0.52, 0.92, 1],
  [5.15, 1.34, 5.18, 4.53, 0.52, 0.84, 1],
  [5.21, 4.71, 5.23, 8.49, 0.52, 0.68, 0],
  [2.96, 4.11, 4.05, 4.08, 0.53, 0.54, 0],
  [0.16, 4.14, 2.47, 4.11, 0.52, 0.57, 1],
  [-2.28, 4.2, -0.33, 4.18, 0.51, 0.64, 1],
  [-3.08, 4.39, -3.08, 7.41, 0.48, 0.48, 0],
  [-2.42, 8.75, 0.73, 8.76, 0.54, 0.78, 1],
  [0.84, 8.75, 3.67, 8.73, 0.54, 0.77, 1],
  [-2.61, -3.1, -2.64, -2.03, 0.43, 0.41, 2],
  [-2.6, -1.23, -2.56, -0.32, 0.42, 0.36, 2],
  [-1.96, -0.31, -0.25, -0.28, 0.43, 0.38, 2],
  [0.43, -0.29, 2.07, -0.29, 0.43, 0.4, 2],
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
  const patches = [
    [
      [-10.53, -8.47],
      [-10.55, -4.62],
      [-7.14, -4.65],
      [-6.4, -5.11],
      [-6.43, -8.36],
    ],
    [
      [-10.45, 0.39],
      [-10.48, 5.98],
      [-6.73, 5.92],
      [-6.58, 0.46],
    ],
    [
      [-1.13, -8.35],
      [-1.14, -5.25],
      [1.99, -5.19],
      [2.83, -6.1],
      [2.83, -8.29],
    ],
  ];
  for (const [index, polygon] of patches.entries()) {
    const tint = index === 0 ? wornSigninum : index === 1 ? floorTone : scuffedFloor;
    stone(out, 'fill', polygon, -0.19, 0.145, tint);
  }
  const stumps = [
    [-2.64, -3.48, 0.32, 0.89],
    [-0.16, -3.5, 0.31, 0.69],
    [-2.64, -0.23, 0.3, 0.46],
    [2.35, -0.24, 0.32, 0.94],
    [-1.18, 2.94, 0.27, 0.26],
    [2.75, 4.71, 0.29, 0.3],
    [-7.31, 7.69, 0.28, 0.31],
    [-3.21, 5.88, 0.3, 0.33],
  ];
  for (const [i, [x, z, radius, height]] of stumps.entries()) {
    if (level === 0 && i > 3) continue;
    lowDisk(out, [x, z], radius, -0.13, height, level, i < 3 ? ashlar : rubble[i % 5]);
  }
  for (const [i, x] of [-10.55, -10.16, -9.77].entries()) {
    course(
      out,
      'dressed',
      [x, 6.66],
      [x, 7.87],
      0.385,
      -0.14,
      0.18 + i * 0.115,
      ashlar,
      level >= 2 ? 0.08 : 0,
    );
  }
}

// One conserved fluted shaft stands at the northeast corner of the small peristyle.
function column(out, level) {
  const x = 2.34,
    z = -3.48,
    y = stock(x, z);
  const plain = (height, radius) =>
    radialRing(y + height, radius, radius, [8, 12, 20, 24][level], [x, z]);
  const shaft = (height, radius) => {
    if (level < 2) return plain(height, radius);
    return Array.from({ length: 60 }, (_, i) => {
      const angle = (i / 60) * Math.PI * 2,
        r = radius * (i % 3 === 1 ? 0.91 : 1);
      return [x + Math.cos(angle) * r, y + height, z + Math.sin(angle) * r];
    });
  };
  loft(out, 'dressed', [plain(-0.16, 0.4), plain(0.12, 0.39), plain(0.22, 0.33)], ashlar);
  loft(out, 'dressed', [shaft(0.21, 0.306), shaft(0.83, 0.29)], repairStone);
  loft(out, 'dressed', [shaft(0.83, 0.29), shaft(2.86, 0.235)], ashlar);
  loft(
    out,
    'dressed',
    [plain(2.83, 0.244), plain(2.95, 0.306), plain(3.04, 0.381), plain(3.095, 0.38)],
    ashlar,
  );
}

function build(out, level) {
  masonry(out, level);
  floorRemnants(out, level);
  column(out, level);
}

export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
}, { grade: -2 });

export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
}, { grade: -2 });

export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
}, { grade: -2 });

export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
}, { grade: -2 });

export const buildMaster = buildCloseup;
