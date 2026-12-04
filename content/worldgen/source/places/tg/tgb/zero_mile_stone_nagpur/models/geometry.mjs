import {
  beam,
  loft,
  normalFor,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cream: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.83 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.79 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.46, metallic: 0.12 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.72 },
};
const round = (out, material, levels, sides, color, center = [0, 0]) =>
  loft(
    out,
    material,
    levels.map(([y, r]) => radialRing(y, r, r, sides, center)),
    color,
  );
const sandstone = rgb('ab7551');
const edge = rgb('b68664');
const bronze = rgb('96614b');
const dark = rgb('775345');
const base = rgb('c4a183');

function horse(out, x, z, y, detail, raise) {
  const center = [x, z];
  const n = detail === 0 ? 8 : 12;
  const rings = [
    radialRing(y + 1.11, 0.2, 0.57, n, center),
    radialRing(y + 1.42, 0.33, 0.81, n, center),
    radialRing(y + 1.78, 0.26, 0.65, n, [x, z + 0.06]),
  ];
  loft(out, 'stone', rings, bronze);
  beam(out, 'stone', [x, y + 1.49, z + 0.41], [x, y + 2.37 + raise, z + 0.7], 0.46, 0.43, bronze);
  beam(
    out,
    'stone',
    [x, y + 2.3 + raise, z + 0.63],
    [x, y + 2.18 + raise, z + 1.13],
    0.37,
    0.27,
    edge,
  );
  for (const i of [-1, 1]) {
    const xx = x + i * 0.245;
    const rear = [xx, y + 1.43, z - 0.51];
    const heel = [xx, y + 0.16, z - 0.72 + i * 0.11];
    if (detail) {
      const hock = [xx, y + 0.72, z - 0.47 - i * 0.05];
      beam(out, 'stone', rear, hock, 0.21, 0.19, bronze);
      beam(out, 'stone', hock, heel, 0.126, 0.136, bronze);
      B(out, 'stone', xx, y + 0.06, z - 0.75 + i * 0.11, 0.2, 0.15, 0.31, dark);
      const tip = [xx, y + 2.58 + raise, z + 0.55];
      beam(out, 'stone', [xx, y + 2.29 + raise, z + 0.64], tip, 0.1, 0.12, edge);
    } else {
      beam(out, 'stone', rear, heel, 0.18, 0.18, bronze);
    }
    const wrist = [xx, y + 0.78 + i * 0.21, z + 1.04];
    beam(out, 'stone', [xx, y + 1.47, z + 0.5], wrist, 0.16, 0.18, edge);
    if (detail) beam(out, 'stone', wrist, [xx, y + 0.94 + i * 0.18, z + 1.41], 0.125, 0.125, dark);
  }
  beam(out, 'stone', [x, y + 1.55, z - 0.65], [x - 0.12, y + 0.6, z - 0.97], 0.14, 0.16, dark);
  if (detail === 2) {
    beam(out, 'metal', [x, y + 2.24 + raise, z + 0.74], [x, y + 1.71, z + 0.13], 0.1, 0.1, dark);
    B(out, 'stone', x, y + 2.11 + raise, z + 1.17, 0.31, 0.1, 0.19, bronze);
  }
}

function emit(out, detail) {
  const n = detail === 0 ? 6 : 12;
  B(out, 'stone', -0.5, -0.13, 0.65, 9.5, 0.21, 7.1, base);
  round(
    out,
    'stone',
    [
      [0.07, 0.91],
      [0.39, 0.91],
      [0.63, 0.74],
    ],
    6,
    sandstone,
  );
  round(
    out,
    'stone',
    [
      [0.61, 0.59],
      [1.42, 0.59],
      [1.49, 0.56],
    ],
    6,
    edge,
  );
  round(
    out,
    'stone',
    [
      [1.48, 0.45],
      [5.24, 0.35],
    ],
    n,
    sandstone,
  );
  round(
    out,
    'trim',
    [
      [5.18, 0.49],
      [5.43, 0.49],
      [5.64, 0.36],
    ],
    n,
    edge,
  );
  B(out, 'stone', -2.05, 0.08, -0.91, 1.07, 0.78, 0.81, sandstone);
  B(out, 'trim', -2.05, 0.83, -0.91, 1.19, 0.14, 0.94, edge);
  B(out, 'stone', -0.08, 0.08, 2.52, 5.31, 0.55, 2.73, sandstone);
  for (const [x, z, dy] of [
    [-1.9, 2.55, 0.13],
    [-0.69, 2.69, 0.27],
    [0.53, 2.62, 0.26],
    [1.77, 2.46, 0.1],
  ])
    horse(out, x, z, 0.57, detail, dy);
  if (detail) {
    B(out, 'metal', 0, 0.89, 0.517, 0.79, 0.39, 0.054, dark);
    for (let i = 0; i < 5; i++)
      B(out, 'trim', 0, 0.92 + i * 0.057, 0.549, 0.64, 0.018, 0.015, edge);
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
