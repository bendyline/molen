import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  fill: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
};

const rubble = ['bdb094', 'b3a487', 'c1b398', 'b8a98f', 'ad9b7f'].map(rgb);
const footing = rgb('ae9c7e');
const ashlar = rgb('bbad94');
const floorTone = rgb('c8bca6');
const scuffedFloor = rgb('bbad95');

const xs = [-24, -18, -12, -6, 0, 6, 12, 18];
const zs = [-20, -14, -8, -2, 4, 10, 16, 22];
const heights = [
  [0.1379, 0.6831, 1.25, 1.8326, 2.4247, 3.0381, 3.6759, 4.339],
  [-0.4064, 0.0878, 0.5959, 1.1171, 1.6592, 2.238, 2.8595, 3.5124],
  [-0.8719, -0.4417, -0.0121, 0.4362, 0.9101, 1.4279, 2.0089, 2.6301],
  [-1.2651, -0.8997, -0.5407, -0.1792, 0.2097, 0.6644, 1.1861, 1.7578],
  [-1.6128, -1.3051, -1.0156, -0.7278, -0.4097, -0.0284, 0.4235, 0.9473],
  [-1.9642, -1.7051, -1.4697, -1.2425, -0.9865, -0.6702, -0.2728, 0.1907],
  [-2.3157, -2.0992, -1.9167, -1.7407, -1.5385, -1.2811, -0.9442, -0.5304],
  [-2.621, -2.4594, -2.3196, -2.1908, -2.0481, -1.8558, -1.5834, -1.2236],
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

// Photo-traced exposed courses within the eastern house. The longitudinal ambitus stays west of these runs.
const walls = [
  [-6.5, -6.7, -3.5, -6.66, 0.49, 0.39, 1],
  [-3.23, -6.63, -0.89, -6.6, 0.49, 0.45, 1],
  [0.18, -6.71, 4.28, -6.64, 0.48, 0.45, 1],
  [4.81, -6.65, 8.3, -6.55, 0.48, 0.39, 1],
  [-6.55, -6.45, -6.56, -3.15, 0.49, 0.47, 1],
  [-6.55, -2.85, -6.56, -0.18, 0.49, 0.45, 1],
  [-6.59, 0.28, -6.65, 2.74, 0.48, 0.46, 1],
  [-6.63, 3.08, -6.66, 6.55, 0.48, 0.43, 1],
  [-6.66, 7.02, -6.67, 9.2, 0.49, 0.37, 0],
  [-6.64, 9.95, -6.66, 12.35, 0.47, 0.36, 0],
  [-3.27, -6.25, -3.28, -3.22, 0.49, 0.4, 0],
  [-6.23, -2.04, -2.94, -2.12, 0.49, 0.53, 2],
  [-2.43, -2.15, -1.39, -2.18, 0.47, 0.31, 0],
  [-6.26, 1.15, -4.47, 1.11, 0.48, 0.42, 2],
  [-3.11, 1.17, -1.55, 1.15, 0.47, 0.35, 1],
  [-6.18, 5.57, -4.42, 5.55, 0.49, 0.48, 2],
  [-3.35, 5.51, -1.75, 5.5, 0.47, 0.38, 0],
  [-6.27, 9.57, -3.72, 9.59, 0.49, 0.5, 1],
  [-3.38, 9.6, -1.38, 9.51, 0.48, 0.39, 1],
  [-2.42, -1.82, -2.46, 0.39, 0.48, 0.39, 0],
  [-2.53, 2.04, -2.54, 4.72, 0.48, 0.36, 0],
  [-2.56, 6.01, -2.59, 8.16, 0.48, 0.39, 0],
  [-6.22, 12.59, -2.29, 12.57, 0.48, 0.43, 1],
  [-2.2, 12.58, 1.87, 12.55, 0.49, 0.38, 1],
  [2.08, 12.51, 5.26, 12.49, 0.48, 0.38, 0],
  [5.62, 12.49, 8.03, 12.48, 0.48, 0.39, 1],
  [7.93, 9.19, 7.89, 12.03, 0.48, 0.37, 0],
  [8.12, 4.94, 8.07, 7.48, 0.48, 0.34, 0],
  [8.35, 0.73, 8.3, 3.26, 0.48, 0.34, 0],
  [8.36, -5.7, 8.35, -3.08, 0.47, 0.32, 0],
  [5.68, -6.26, 5.66, -3.03, 0.48, 0.48, 1],
  [5.69, -2.72, 5.65, -0.83, 0.48, 0.41, 1],
  [5.59, 0.41, 5.55, 2.21, 0.47, 0.38, 0],
  [5.54, 2.84, 5.52, 5.0, 0.49, 0.38, 1],
  [5.53, 5.77, 5.5, 8.07, 0.48, 0.38, 1],
  [5.57, -1.97, 7.92, -2.02, 0.49, 0.34, 0],
  [5.57, 1.5, 7.79, 1.47, 0.48, 0.38, 1],
  [5.53, 5.88, 7.81, 5.86, 0.48, 0.35, 0],
  [1.44, -6.26, 1.4, -3.14, 0.49, 0.4, 0],
  [1.98, -3.12, 4.76, -3.12, 0.48, 0.37, 1],
  [-1.74, -2.02, 0.86, -2.04, 0.46, 0.32, 2],
  [2.05, -1.99, 4.69, -2.05, 0.47, 0.33, 1],
  [-1.17, 8.24, 1.22, 8.17, 0.48, 0.37, 1],
  [2.19, 8.07, 4.82, 8.0, 0.48, 0.37, 2],
  [3.41, 8.44, 3.35, 11.92, 0.48, 0.42, 1],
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

function floorRemnants(out, level) {
  // The court center remains stock ground. Only identified light beds in the room strips are reproduced.
  const patches = [
    [
      [-6.08, -6.04],
      [-6.09, -2.8],
      [-3.9, -2.87],
      [-3.7, -3.83],
      [-3.9, -6.09],
    ],
    [
      [-6.08, 5.96],
      [-6.12, 8.49],
      [-4.13, 8.37],
      [-3.14, 7.24],
      [-3.18, 6.07],
    ],
    [
      [2.2, -6.16],
      [2.23, -3.79],
      [4.97, -3.83],
      [5.14, -5.58],
      [4.84, -6.11],
    ],
  ];
  for (const [i, ring] of patches.entries()) {
    stone(out, 'fill', ring, -0.15, 0.135, i === 1 ? scuffedFloor : floorTone);
  }
  const fragments = [
    [-1.43, -0.59, 0.22, 0.26],
    [-0.75, 5.87, 0.22, 0.27],
    [4.94, 6.78, 0.28, 0.27],
    [-4.16, 10.59, 0.25, 0.27],
    [-4.13, -0.35, 0.26, 0.28],
    [6.95, 10.12, 0.23, 0.25],
  ];
  for (const [i, [x, z, radius, height]] of fragments.entries()) {
    if (level === 0 && i > 1) continue;
    course(
      out,
      'dressed',
      [x - radius, z - 0.05],
      [x + radius, z + 0.05],
      radius * 1.45,
      -0.12,
      height,
      ashlar,
      level >= 2 ? 0.17 : 0,
    );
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
