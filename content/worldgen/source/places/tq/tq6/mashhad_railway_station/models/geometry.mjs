/** Historic pale modernist station and its long double-row portico. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87, metallic: 0 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.69, metallic: 0.08 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.16 },
  glass: {
    slot: 'window',
    localRef: 'palette:#68796e',
    name: 'Inlaid terminal glazing',
    roughness: 0.39,
    metallic: 0.13,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#4a5148',
    name: 'Station entrance doors',
    roughness: 0.6,
    metallic: 0.13,
  },
};
const stone = [0.57, 0.54, 0.47],
  pale = [0.76, 0.73, 0.63],
  light = [0.82, 0.78, 0.66],
  dark = [0.44, 0.45, 0.4];
const glass = [
  [0.28, 0.34, 0.32],
  [0.3, 0.38, 0.36],
  [0.34, 0.4, 0.36],
  [0.37, 0.43, 0.39],
];
function face(out, s, q, c) {
  quad(out, s, q, normalFor(...q.slice(0, 3)), c);
}
function roofHeight(x, z) {
  const s = x / 91.5,
    t = z / 24.7;
  return 15.85 + 3.3 * (1 - s * s) + 2.28 * t * t + 0.54 * Math.cos(14.6 * s);
}
function roof(out, tier) {
  const n = tier === 2 ? 52 : tier === 1 ? 31 : 16,
    m = tier === 2 ? 13 : tier === 1 ? 8 : 5;
  const point = (i, j, lift = 0) => {
    const x = -91.5 + (183 * i) / n,
      z = -24.72 + (52.34 * j) / m;
    return [x, roofHeight(x, z) + lift, z];
  };
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      face(
        out,
        'roof',
        [point(i, j), point(i, j + 1), point(i + 1, j + 1), point(i + 1, j)],
        i % 4 === 0 ? pale : light,
      );
      face(
        out,
        'roof',
        [
          point(i, j, -0.86),
          point(i + 1, j, -0.86),
          point(i + 1, j + 1, -0.86),
          point(i, j + 1, -0.86),
        ],
        pale,
      );
    }
    for (const j of [0, m]) {
      const q = [point(i, j, -1.12), point(i + 1, j, -1.12), point(i + 1, j), point(i, j)];
      face(out, 'roof', j === 0 ? q.reverse() : q, light);
    }
  }
  for (const i of [0, n])
    for (let j = 0; j < m; j++) {
      const q = [point(i, j, -1.05), point(i, j + 1, -1.05), point(i, j + 1), point(i, j)];
      face(out, 'roof', i === n ? q.reverse() : q, light);
    }
}
function main(out, tier) {
  box(out, 'base', [-89, 0, -28], [89, 1.22, 27.3], stone);
  box(out, 'wall', [-80.7, 1.2, -20.7], [80.7, 16.0, 13.2], pale);
  const bays = tier === 2 ? 32 : tier === 1 ? 16 : 8;
  for (let i = 0; i < bays; i++) {
    const a = -78 + (i * 156) / bays,
      b = a + 156 / bays - 0.27;
    for (const z of [-20.75, 13.27]) {
      const q = [
        [a, 2.51, z],
        [b, 2.51, z],
        [b, 14.85, z],
        [a, 14.85, z],
      ];
      face(out, 'glass', z > 0 ? q : q.reverse(), glass[i % glass.length]);
      if (tier === 2)
        box(out, 'trim', [a - 0.105, 2.53, z - 0.08], [a + 0.105, 14.85, z + 0.09], dark);
    }
  }
  box(out, 'trim', [-80.4, 8.16, 13.21], [80.4, 8.47, 13.57], dark);
  const n = tier === 2 ? 20 : tier === 1 ? 18 : 11;
  for (let i = 0; i < n; i++) {
    const x = -83.5 + (i * 167) / (n - 1);
    for (const z of [16.05, 24.31]) {
      const pts = tier === 2 ? 10 : 6;
      const y = roofHeight(x, z);
      loft(
        out,
        'wall',
        [
          radialRing(1.19, 0.58, 1.02, pts, [x, z]),
          radialRing(y - 2.18, 0.65, 0.94, pts, [x, z]),
          radialRing(y - 0.79, 0.96, 1.12, pts, [x, z]),
        ],
        pale,
      );
    }
  }
  for (const x of [-63.4, -23, 23, 63.4])
    box(out, 'door', [x - 4.8, 1.22, 13.24], [x + 4.8, 5.9, 13.66], glass[1]);
  const steps = tier === 2 ? 7 : tier === 1 ? 4 : 3;
  for (let i = 0; i < steps; i++) {
    const z = 27.15 + (i * 6.6) / steps;
    box(out, 'base', [-86, 0, z], [86, 1.2 * (1 - i / steps), z + 6.6 / steps + 0.06], stone);
  }
  roof(out, tier);
}
export const buildModel = (out) => main(out, 2);
export const buildDistrict = (out) => main(out, 1);
export function buildSkyline(out) {
  box(out, 'base', [-89, 0, -28], [89, 1.22, 30.1], stone);
  box(out, 'wall', [-80.7, 1.21, -20.7], [80.7, 16.0, 13.2], pale);
  box(out, 'glass', [-78, 2.51, 13.2], [78, 14.8, 13.43], glass[1]);
  box(out, 'glass', [-78, 2.51, -20.8], [78, 14.8, -20.68], glass[1]);
  roof(out, 0);
  for (let i = 0; i < 14; i++) {
    const x = -83 + (i * 166) / 13;
    box(out, 'wall', [x - 0.56, 1.21, 23.67], [x + 0.56, roofHeight(x, 24.2) - 0.8, 24.65], pale);
  }
}
