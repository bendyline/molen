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

const rubble = ['c6af90', 'bca78a', 'cbb69a', 'c1ac8c', 'b7a083'].map(rgb);
const footing = rgb('ae9c7e');
const ashlar = rgb('cbb591');
const floorTone = rgb('c8bca6');
const scuffedFloor = rgb('bbad95');

const xs = [-24, -18, -12, -6, 0, 6, 12, 18];
const zs = [-20, -14, -8, -2, 4, 10, 16, 22];
const heights = [
  [-0.2843, 0.0113, 0.3647, 0.803, 1.297, 1.8106, 2.3318, 2.8803],
  [-0.6085, -0.326, 0.0218, 0.4413, 0.9104, 1.3924, 1.8724, 2.3773],
  [-0.9013, -0.637, -0.3118, 0.0785, 0.5094, 0.948, 1.3948, 1.8655],
  [-1.1463, -0.9004, -0.6107, -0.2642, 0.1202, 0.5166, 0.9242, 1.3657],
  [-1.3412, -1.1146, -0.8484, -0.5441, -0.2118, 0.1366, 0.5159, 0.927],
  [-1.5167, -1.2902, -1.0424, -0.7715, -0.4757, -0.1577, 0.1858, 0.5742],
  [-1.7039, -1.4626, -1.2212, -0.9654, -0.6938, -0.4043, -0.0785, 0.2832],
  [-1.89, -1.6335, -1.3876, -1.1439, -0.8915, -0.6209, -0.3181, 0.0168],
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

// Exposed wall traces within the western half of Insula II. The open southern and median ambitus control the limits.
const walls = [
  [-11.28, -20.84, -7.63, -20.84, 0.55, 0.62, 1],
  [-6.84, -20.87, -3.85, -20.85, 0.55, 0.53, 0],
  [-3.19, -20.87, 0.0, -20.87, 0.56, 0.76, 1],
  [0.03, -20.87, 3.96, -20.91, 0.58, 0.79, 1],
  [-2.23, -20.44, -2.23, -17.29, 0.51, 0.56, 0],
  [1.18, -20.32, 1.18, -16.6, 0.53, 0.62, 0],
  [-11.31, -19.19, -8.45, -19.21, 0.53, 0.62, 1],
  [-6.07, -19.22, -3.84, -19.2, 0.51, 0.61, 0],
  [-11.33, -18.78, -11.34, -15.01, 0.52, 0.47, 0],
  [-2.05, -16.19, 1.8, -16.17, 0.51, 0.63, 1],
  [2.43, -16.14, 4.03, -16.14, 0.5, 0.48, 0],
  [-11.2, -13.36, -8.53, -13.35, 0.57, 0.81, 1],
  [-6.89, -13.43, -5.42, -13.43, 0.52, 0.52, 0],
  [-4.08, -13.52, -2.73, -13.46, 0.53, 0.64, 1],
  [-1.7, -13.54, 0.35, -13.63, 0.53, 0.57, 1],
  [1.85, -13.64, 4.03, -13.68, 0.56, 0.75, 1],
  [4.11, -16.0, 4.14, -13.69, 0.51, 0.52, 0],
  [-11.24, -9.77, -8.06, -9.79, 0.55, 0.72, 1],
  [-8.0, -12.99, -8.02, -10.14, 0.53, 0.61, 0],
  [-8.04, -9.6, -7.97, -5.84, 0.48, 0.49, 0],
  [-11.18, -5.4, -8.69, -5.38, 0.54, 0.7, 1],
  [-7.94, -5.02, -7.9, -1.38, 0.51, 0.66, 1],
  [-11.18, -0.77, -8.22, -0.78, 0.56, 0.69, 1],
  [-8.0, -0.68, -7.91, 2.92, 0.52, 0.52, 0],
  [-11.2, 3.52, -8.08, 3.54, 0.57, 0.75, 1],
  [-7.96, 3.8, -7.89, 7.43, 0.53, 0.59, 1],
  [-11.08, 7.75, -8.09, 7.77, 0.55, 0.78, 1],
  [-11.17, 8.1, -11.18, 12.29, 0.54, 0.66, 1],
  [-11.01, 12.94, -6.04, 12.96, 0.57, 0.74, 1],
  [-7.92, 8.17, -7.89, 12.55, 0.51, 0.54, 0],
  [-9.32, 13.3, -9.35, 16.96, 0.53, 0.47, 0],
  [-8.72, 17.41, -5.94, 17.43, 0.56, 0.72, 1],
  [-5.82, 17.4, -1.33, 17.42, 0.56, 0.7, 1],
  [-1.22, 17.4, 2.93, 17.37, 0.59, 0.67, 1],
  [3.02, 17.35, 4.07, 17.32, 0.58, 0.62, 0],
  [-6.34, 13.37, -6.36, 16.78, 0.51, 0.52, 0],
  [-6.77, 7.78, -2.88, 7.74, 0.54, 0.66, 1],
  [-2.79, 7.73, 1.02, 7.74, 0.56, 0.66, 1],
  [1.09, 7.74, 4.29, 7.69, 0.56, 0.65, 1],
  [4.22, -9.45, 4.25, -6.02, 0.53, 0.48, 0],
  [1.82, -5.74, 4.29, -5.72, 0.58, 0.69, 1],
  [4.27, -5.49, 4.21, -2.19, 0.52, 0.56, 0],
  [4.26, -0.79, 4.29, 2.76, 0.52, 0.46, 0],
  [2.74, 4.44, 4.19, 4.5, 0.52, 0.48, 0],
  [4.25, 8.1, 4.26, 11.26, 0.52, 0.52, 0],
  [-5.6, -9.76, -2.85, -9.72, 0.48, 0.61, 2],
  [-2.8, -9.71, -0.2, -9.75, 0.48, 0.61, 2],
  [-5.6, -9.44, -5.63, -6.17, 0.47, 0.6, 2],
  [-5.63, -5.93, -5.58, -2.99, 0.46, 0.43, 2],
  [-5.58, -2.82, -5.57, 0.27, 0.46, 0.56, 2],
  [-5.58, 0.49, -5.56, 3.78, 0.46, 0.47, 2],
  [-5.27, 4.12, -2.87, 4.15, 0.47, 0.48, 2],
  [-2.38, 4.16, -0.3, 4.18, 0.48, 0.46, 2],
  [-0.05, -9.4, -0.13, -6.5, 0.49, 0.49, 2],
  [-0.13, -6.42, -0.14, -3.46, 0.49, 0.5, 2],
  [-0.14, -3.34, -0.16, -0.51, 0.48, 0.49, 2],
  [-0.18, -0.42, -0.2, 1.7, 0.47, 0.46, 2],
  [-0.22, 2.58, -0.26, 4.01, 0.48, 0.52, 2],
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
      [-10.59, -4.96],
      [-10.6, -1.28],
      [-8.5, -1.25],
      [-8.43, -4.92],
    ],
    [
      [-4.86, 4.68],
      [-4.9, 6.83],
      [-1.87, 6.74],
      [-1.08, 5.52],
      [-1.23, 4.71],
    ],
    [
      [0.49, -12.84],
      [0.56, -10.49],
      [3.1, -10.51],
      [3.4, -11.57],
      [3.36, -12.79],
    ],
  ];
  for (const [index, polygon] of remnants.entries()) {
    stone(out, 'fill', polygon, -0.17, 0.13, index === 0 ? scuffedFloor : floorTone);
  }
  const fragments = [
    [-5.54, -9.52, 0.31, 0.43],
    [-5.55, -2.21, 0.28, 0.29],
    [-5.53, 3.93, 0.31, 0.43],
    [-2.74, 4.12, 0.27, 0.34],
    [-0.14, 4.02, 0.28, 0.37],
    [2.88, 0.61, 0.32, 0.24],
    [-4.32, 11.38, 0.28, 0.27],
    [-2.53, 14.67, 0.31, 0.29],
    [-9.52, -16.13, 0.28, 0.24],
  ];
  for (const [i, [x, z, radius, height]] of fragments.entries()) {
    if (level === 0 && i % 3 !== 0) continue;
    lowDisk(out, [x, z], radius, -0.13, height, level, ashlar);
  }
}

// Three standing shafts along the east edge of the long peristyle.
function columns(out, level) {
  const sides = [7, 10, 14, 18][level];
  for (const [x, z, h] of [
    [-0.14, -7.62, 2.83],
    [-0.15, -4.29, 2.64],
    [-0.18, -0.96, 2.51],
  ]) {
    const y = stock(x, z);
    const ring = (height, radius) => radialRing(y + height, radius, radius, sides, [x, z]);
    loft(out, 'dressed', [ring(-0.16, 0.32), ring(0.12, 0.31), ring(0.2, 0.255)], ashlar);
    loft(out, 'dressed', [ring(0.19, 0.242), ring(h - 0.19, 0.198)], ashlar);
    loft(out, 'dressed', [ring(h - 0.19, 0.21), ring(h - 0.085, 0.263), ring(h, 0.262)], ashlar);
    if (level >= 2) loft(out, 'dressed', [ring(1.1, 0.228), ring(1.127, 0.228)], footing);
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
