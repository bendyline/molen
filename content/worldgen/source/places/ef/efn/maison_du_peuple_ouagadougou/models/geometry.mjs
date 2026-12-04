import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.85 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.76 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.56, metallic: 0.22 },
};
const round = (out, material, levels, sides, color, center = [0, 0]) => {
  const rings = levels.map(([y, radius]) => radialRing(y, radius, radius, sides, center));
  loft(out, material, rings, color);
};
const sand = rgb('c9b596');
const raw = rgb('a59e8b');
const brick = rgb('a1624c');
const roof = rgb('a9a18c');
const dark = rgb('665b51');
const stone = rgb('a8aaa1');
const pale = rgb('cab99e');

function emit(out, detail) {
  const sides = detail === 0 ? 12 : detail === 1 ? 28 : 44;
  round(
    out,
    'concrete',
    [
      [-0.1, 27.4],
      [0.43, 27.4],
      [0.62, 26.9],
    ],
    sides,
    sand,
  );
  round(
    out,
    'concrete',
    [
      [0.59, 26.9],
      [6.65, 26.9],
    ],
    sides,
    raw,
  );
  round(
    out,
    'brick',
    [
      [6.64, 26.94],
      [8.47, 26.94],
    ],
    sides,
    brick,
  );
  round(
    out,
    'roof',
    [
      [8.4, 27.63],
      [8.94, 27.08],
      [10.3, 22.5],
      [10.85, 11.8],
      [10.99, 3.9],
    ],
    sides,
    roof,
  );
  B(out, 'concrete', 0, 0.37, 22.6, 40, 7.73, 11.0, sand);
  B(out, 'metal', 0, 0.58, 28.15, 12.1, 3.96, 0.24, dark);
  B(out, 'concrete', 0, 4.48, 29.1, 43.1, 0.53, 4.1, pale);
  for (const x of [-18, -12, -6, 6, 12, 18])
    B(out, 'brick', x, 0.54, 28.3, 0.66, 3.95, 0.68, brick);
  B(out, 'stone', 0, 0.0, 31.1, 23, 0.37, 3.3, pale);
  for (const [count, radius, y] of [
    [22, 22, 10.04],
    [18, 13.65, 10.58],
  ]) {
    const step = detail ? 1 : 2;
    for (let i = 0; i < count; i += step) {
      const angle = ((i + 0.35) * Math.PI * 2) / count;
      const x = radius * Math.sin(angle);
      const z = radius * Math.cos(angle);
      B(out, 'metal', x, y, z, 2.62, 0.75, 2.62, dark);
      const rings = [
        radialRing(y + 0.69, 1.91, 1.91, 4, [x, z], Math.PI / 4),
        radialRing(y + 2.47, 0.16, 0.16, 4, [x, z], Math.PI / 4),
      ];
      loft(out, 'roof', rings, pale);
    }
  }
  if (detail !== 0) {
    for (let i = 0; i < 24; i++) {
      const theta = (i * Math.PI) / 12;
      if (Math.cos(theta) > 0.75) continue;
      const end = [27 * Math.sin(theta), 8.26, 27 * Math.cos(theta)];
      beam(out, 'concrete', [end[0], 0.61, end[2]], end, 0.56, 0.7, sand);
    }
    for (const x of [-13, 13]) {
      B(out, 'stone', x, 0.34, 30.8, 2.2, 0.62, 3.0, stone);
      B(out, 'stone', x, 0.95, 30.9, 1.56, 1.27, 2.1, stone);
      B(out, 'stone', x, 1.01, 32.07, 1.2, 1.27, 0.82, stone);
      beam(out, 'stone', [x, 1.77, 32.38], [x, 0.84, 32.96], 0.39, 0.39, stone);
      for (const dx of [-0.5, 0.5]) B(out, 'stone', x + dx, 0.69, 31.23, 0.42, 0.65, 1.7, stone);
    }
  }
  if (detail === 2) {
    for (const center of [-14.5, 14.5])
      for (let j = 0; j < 9; j++) {
        const x = center + (j - 4) * 0.89;
        for (let row = 0; row < 3; row++) {
          const y = 5.38 + row * 0.62;
          B(out, 'metal', x, y, 28.19, 0.64, 0.36, 0.14, dark);
          if ((j + row) % 2 === 0) B(out, 'brick', x, y, 28.32, 0.18, 0.45, 0.16, brick);
        }
      }
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
