import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#405957', roughness: 0.43 },
};
const plaster = rgb('c9b782');
const ivory = rgb('dfd8bc');
const stone = rgb('a29b84');
const foliage = rgb('687e67');
const darkGreen = rgb('56705d');
const glass = rgb('526669');
const gold = rgb('bba36e');

const foundations = [
  [
    [
      [-42.53, -42.89],
      [-42.24, -56.85],
      [41.81, -55.96],
      [41.74, -41.98],
      [16.42, -42.3],
      [16.434, -40.59],
      [11.95, -40.59],
      [11.95, -39.443],
      [-13.11, -39.777],
      [-13.11, -41.31],
      [-17.223, -41.31],
      [-17.21, -42.57],
    ],
  ],
  [
    [
      [-27.03, 39.07],
      [-25.95, 39.18],
      [-25.87, -30.1],
      [-17.34, -30.13],
      [-17.291, -34.82],
      [-13.371, -34.82],
      [-13.41, -30.17],
      [12.15, -30.05],
      [12.176, -34.12],
      [16.487, -34.12],
      [16.52, -30.05],
      [25.91, -30],
      [25.92, 38.41],
      [26.81, 38.27],
      [26.82, 51.39],
      [25.96, 51.3],
      [25.9, 54.14],
      [17.61, 53.97],
      [17.57, 60.96],
      [-17.55, 60.33],
      [-17.32, 53.58],
      [-26.06, 53.59],
      [-26.02, 50.97],
      [-26.91, 51.1],
    ],
  ],
];
const main = [
  [25.9, 54.14],
  [-26.06, 53.59],
  [-26.02, 50.97],
  [-26.91, 51.1],
  [-27.03, 39.07],
  [-25.95, 39.18],
  [-25.87, -30.1],
  [25.91, -30],
  [25.92, 38.41],
  [26.81, 38.27],
  [26.8, 45.05],
  [26.82, 51.39],
  [25.96, 51.3],
];
const stage = [
  [17.86, -12.66],
  [17.83, 14.22],
  [12.16, 14.1],
  [12.26, 10.83],
  [-12.41, 10.57],
  [-12.3, 13.86],
  [-17.97, 13.74],
  [-17.52, -12.88],
];
const stageRear = [
  [18.04, -29.9],
  [17.86, -12.66],
  [-17.52, -12.88],
  [-17.34, -30.13],
];
const westBridge = [
  [-13.21, -45.45],
  [-13.41, -30.17],
  [-17.34, -30.13],
  [-17.12, -45.62],
];
const eastBridge = [
  [16.48, -45.14],
  [16.52, -30.05],
  [12.15, -30.05],
  [12.11, -45.13],
];
const rearEast = [
  [41.81, -55.96],
  [41.74, -41.98],
  [16.42, -42.3],
  [16.49, -56.28],
];
const rearWest = [
  [-17.14, -56.55],
  [-17.21, -42.57],
  [-42.53, -42.89],
  [-42.24, -56.85],
];
const rearMiddle = [
  [-17.14, -56.55],
  [16.49, -56.28],
  [16.48, -45.14],
  [-17.12, -45.62],
];
const rearCourt = [
  [12.11, -45.13],
  [12.21, -39.44],
  [-13.33, -39.78],
  [-13.21, -45.45],
];

function mass(out, rings, low, high, slot, tint) {
  for (const [j, ring] of rings.entries()) {
    const side = j === 0 ? 1 : -1;
    for (const [i, [x, z]] of ring.entries()) {
      const [u, v] = ring[(i + 1) % ring.length];
      quad(
        out,
        slot,
        [
          [x, low, z],
          [u, low, v],
          [u, high, v],
          [x, high, z],
        ],
        [(v - z) * side, 0, (x - u) * side],
        tint,
      );
    }
  }
  const coords = rings.flat();
  const starts = rings
    .slice(1)
    .map((_, index) => rings.slice(0, index + 1).reduce((n, ring) => n + ring.length, 0));
  const triangles = earcut(coords.flat(), starts);
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((index) => coords[index]);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points.map(([x, z]) => [x, high, z]),
      [0, 1, 0],
      points,
      tint,
    );
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points.map(([x, z]) => [x, low, z]),
      [0, -1, 0],
      points,
      tint,
    );
  }
}
function rectangle(x0, z0, x1, z1) {
  return [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
}
function profile(out, extents, levels) {
  const [x0, z0, x1, z1] = extents;
  const rings = levels.map(([y, inset]) =>
    rectangle(x0 + inset, z0 + inset, x1 - inset, z1 - inset).map(([x, z]) => [x, y, z]),
  );
  loft(out, 'roof', rings, foliage);
}

function windows(out, detail) {
  for (const side of [-1, 1]) {
    const x = side < 0 ? -25.81 : 25.85;
    for (const z of [-24, -16, -8, 0, 8, 16, 24, 32]) {
      if (!detail && z % 16 !== 0) continue;
      for (const y of [3.05, 9.12, 14.4]) {
        const px = x + side * 0.23;
        box(out, 'glass', [px - 0.13, y, z - 1.24], [px + 0.13, y + 2.82, z + 1.24], glass);
        if (detail > 1) {
          box(out, 'trim', [px - 0.26, y - 0.18, z - 1.41], [px + 0.26, y - 0.03, z + 1.41], ivory);
          box(out, 'trim', [px - 0.18, y + 2.86, z - 1.32], [px + 0.18, y + 3.08, z + 1.32], ivory);
        }
      }
    }
  }
}

function portico(out, tier) {
  box(out, 'base', [-17.5, -2.9, 52.85], [17.5, 1.6, 60.59], stone);
  box(out, 'wall', [-17.4, 1.58, 53.5], [17.4, 18.66, 54.39], plaster);
  box(out, 'trim', [-17.56, 15.2, 54], [17.56, 19.42, 61.08], ivory);
  box(out, 'wall', [-17.47, 16.04, 61.04], [17.47, 18.83, 61.12], gold);
  box(out, 'trim', [-17.82, 18.84, 53.74], [17.82, 19.99, 61.33], ivory);
  box(out, 'roof', [-17.45, 19.97, 53.6], [17.45, 20.25, 60.98], foliage);

  const columns = [-15.08, -10.77, -6.46, -2.15, 2.15, 6.46, 10.77, 15.08];
  for (const [i, x] of columns.entries()) {
    const z = 59.43;
    const sides = tier > 1 ? 12 : tier ? 8 : 6;
    const ring = (r) =>
      Array.from({ length: sides }, (_, i) => {
        const angle = (-i * 2 * Math.PI) / sides;
        return [x + r * Math.cos(angle), z + r * Math.sin(angle)];
      });
    prism(out, 'trim', ring(0.53), 1.97, 14.94, ivory);
    if (tier) {
      box(out, 'trim', [x - 0.7, 1.6, z - 0.7], [x + 0.7, 2.16, z + 0.7], ivory);
      box(out, 'trim', [x - 0.73, 14.59, z - 0.72], [x + 0.73, 15.27, z + 0.72], ivory);
      box(out, 'trim', [x - 0.55, 16.9, 61.1], [x + 0.55, 18.1, 61.23], ivory);
      box(out, 'glass', [x + 0.66, 2.02, 54.36], [x + 2.42, 6.17, 54.46], glass);
    }
    if (tier > 1 && i < columns.length - 1)
      for (const d of [1.22, 2.18, 3.14])
        box(out, 'trim', [x + d - 0.11, 17.03, 61.08], [x + d + 0.11, 17.94, 61.2], ivory);
  }
  for (let i = 0; i < 11; i++) {
    const bottom = i === 10 ? -2.2 : -1.62;
    box(out, 'base', [-16.7, bottom, 60.23], [16.7, 1.54 - i * 0.226, 61.15 + i * 0.45], stone);
  }
  for (const x of [-21.4, 21.2]) {
    for (const y of [2.7, 8.2, 13.6]) {
      box(out, 'glass', [x - 1.65, y, 53.85], [x + 1.65, y + 3.2, 54.38], glass);
      if (tier) box(out, 'trim', [x - 2.08, y + 3.1, 53.83], [x + 2.08, y + 3.53, 54.53], ivory);
    }
  }
}

function build(out, tier) {
  for (const ring of foundations) mass(out, ring, -3.35, 0.7, 'base', stone);
  mass(out, [main], 0.66, 18.98, 'wall', plaster);
  mass(out, [main], 18.88, 19.45, 'trim', ivory);
  profile(
    out,
    [-25.92, -29.93, 25.97, 53.44],
    [
      [19.34, 0],
      [20.3, 1.29],
    ],
  );
  for (const [ring, high] of [
    [rearEast, 12.64],
    [rearWest, 12.64],
    [rearMiddle, 9.64],
    [rearCourt, 4.68],
  ]) {
    mass(out, [ring], 0.63, high, 'wall', plaster);
    mass(out, [ring], high, high + 0.36, 'roof', foliage);
  }
  // The mapped covered links carry the upper corridors across a continuous service drive.
  for (const ring of [westBridge, eastBridge]) {
    mass(out, [ring], 6.59, 10.23, 'wall', plaster);
    mass(out, [ring], 10.23, 10.59, 'roof', foliage);
  }
  mass(out, [stageRear], 19.45, 25.6, 'wall', plaster);
  mass(out, [stageRear], 25.6, 26, 'roof', foliage);
  mass(out, [stage], 19.69, 31.28, 'wall', plaster);
  mass(out, [stage], 31.12, 31.9, 'trim', ivory);
  profile(
    out,
    [-17.58, -12.76, 17.72, 13.75],
    [
      [31.79, 0],
      [33, 1.43],
    ],
  );
  portico(out, tier);
  if (tier) windows(out, tier);
  if (tier > 1) {
    for (const x of [-7.5, -2.5, 2.5, 7.5])
      box(out, 'roof', [x - 0.63, 32.38, -3.4], [x + 0.63, 32.92, -1.2], darkGreen);
  }
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
