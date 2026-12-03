import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  fill: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
};

const rubble = ['c1b095', 'b5a283', 'c5b698', 'b8a484', 'b09a7c'].map(rgb);
const footing = rgb('ac9879');
const ashlar = rgb('c2ae8f');
const floorTone = rgb('c5b696');
const scuffedFloor = rgb('a97d64');

const xs = [-24, -18, -12, -6, 0, 6, 12, 18];
const zs = [-20, -14, -8, -2, 4, 10, 16, 22];
const heights = [
  [-0.2214, 0.1222, 0.4961, 0.8747, 1.2273, 1.5607, 1.8849, 2.2281],
  [-0.4498, -0.1296, 0.2131, 0.5509, 0.8544, 1.1272, 1.389, 1.6615],
  [-0.6535, -0.3684, -0.0685, 0.218, 0.4755, 0.7007, 0.9063, 1.1207],
  [-0.8087, -0.5727, -0.3304, -0.0931, 0.1126, 0.2879, 0.4475, 0.612],
  [-0.9105, -0.7174, -0.5278, -0.3506, -0.1953, -0.0593, 0.0481, 0.1553],
  [-0.9708, -0.8226, -0.6787, -0.5431, -0.4233, -0.3327, -0.2646, -0.2015],
  [-1.027, -0.9126, -0.8074, -0.7025, -0.6154, -0.5495, -0.5128, -0.4936],
  [-1.1012, -1.0141, -0.9377, -0.8594, -0.7973, -0.7566, -0.7457, -0.7561],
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

// Discontinuous courses in the exposed Cardo III room strip. The uphill yard and excavation limits stay open.
const walls = [
  [-2.66, -8.9, -2.69, -6.26, 0.47, 0.44, 1],
  [-2.29, -6.04, -0.83, -6.06, 0.45, 0.51, 1],
  [-0.47, -6.05, 0.41, -6.07, 0.44, 0.43, 0],
  [0.5, -8.61, 0.5, -6.25, 0.49, 0.57, 1],
  [0.52, -5.75, 0.52, -3.66, 0.49, 0.61, 1],
  [-2.69, -5.72, -2.72, -3.89, 0.46, 0.42, 1],
  [-2.7, -3.23, -2.76, -1.19, 0.46, 0.45, 1],
  [-2.47, -3.56, -1.91, -3.62, 0.45, 0.49, 0],
  [-0.2, -3.72, 0.57, -3.75, 0.32, 0.42, 0],
  [1.08, -2.54, 2.33, -2.6, 0.45, 0.53, 1],
  [2.36, -2.36, 2.34, -0.32, 0.49, 0.72, 1],
  [-2.6, -0.15, -1.42, -0.22, 0.52, 0.59, 2],
  [-2.45, 0.69, -1.2, 0.69, 0.52, 0.58, 2],
  [-0.93, 0.78, 1.25, 0.81, 0.51, 0.64, 1],
  [1.38, 0.81, 2.29, 0.86, 0.48, 0.61, 1],
  [-2.85, 1.03, -2.88, 2.29, 0.49, 0.47, 1],
  [-2.89, 2.97, -2.92, 4.77, 0.47, 0.49, 1],
  [2.32, 1.12, 2.3, 3.32, 0.49, 0.83, 1],
  [2.31, 3.64, 2.28, 5.55, 0.5, 0.88, 1],
  [2.27, 5.91, 2.25, 7.65, 0.49, 0.7, 1],
  [-2.94, 5.5, -2.97, 7.46, 0.48, 0.42, 0],
  [1.13, 7.68, 1.88, 7.67, 0.46, 0.36, 0],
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
  // Shallow, irregular wearing beds supported by the daylight excavation and restoration views.
  const patches = [
    [
      [-1.81, -8.39],
      [-0.08, -8.2],
      [0.12, -7.28],
      [-0.63, -6.76],
      [-1.81, -7.02],
    ],
    [
      [-0.88, 2.34],
      [0.43, 2.44],
      [0.76, 3.38],
      [0.36, 4.37],
      [-0.59, 4.51],
      [-1.06, 3.65],
    ],
  ];
  for (const [i, ring] of patches.entries()) {
    stone(out, 'fill', [...ring].reverse(), -0.16, 0.082, i === 1 ? scuffedFloor : floorTone);
  }
  const fragments = [
    [-2.3, -0.45, 0.2, 0.3],
    [-0.68, 1.17, 0.22, 0.29],
    [1.96, 1.91, 0.23, 0.29],
    [0.91, 6.77, 0.19, 0.25],
    [-1.75, -2.38, 0.19, 0.25],
    [1.96, 6.06, 0.22, 0.32],
  ];
  for (const [i, [x, z, radius, height]] of fragments.entries()) {
    if (level === 0 && i > 1) continue;
    course(
      out,
      'dressed',
      [x - radius, z - 0.05],
      [x + radius, z + 0.05],
      radius * 1.45,
      -0.15,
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
