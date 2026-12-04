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
const sand = rgb('d2bc9d');
const wall = rgb('b9a388');
const roof = rgb('a59e8e');
const sill = rgb('e4d4bf');
const shadow = rgb('605d54');
const edge = rgb('af8063');

function emit(out, detail) {
  const n = detail === 0 ? 16 : detail === 1 ? 30 : 52;
  round(
    out,
    'stone',
    [
      [-0.2, 44.0],
      [0.47, 44.0],
      [2.15, 43.0],
    ],
    n,
    wall,
  );
  round(
    out,
    'concrete',
    [
      [2.12, 42.9],
      [7.3, 42.9],
      [11.9, 41.9],
    ],
    n,
    sand,
  );
  round(
    out,
    'stone',
    [
      [4.25, 43.04],
      [4.94, 43.12],
    ],
    n,
    edge,
  );
  round(
    out,
    'roof',
    [
      [11.58, 45],
      [12.66, 45],
      [14.14, 39.9],
      [15.45, 30.1],
      [16.2, 15],
      [16.39, 2],
    ],
    n,
    roof,
  );
  round(
    out,
    'metal',
    [
      [11.91, 45.05],
      [12.26, 45.05],
    ],
    n,
    wall,
  );
  const count = detail === 0 ? 10 : 20;
  for (let i = 0; i < count; i++) {
    const angle = ((i + 0.5) * Math.PI * 2) / count;
    const point = (radius, y) => [radius * Math.sin(angle), y, radius * Math.cos(angle)];
    const [a, b, c] = [point(46.4, 0.13), point(44.8, 7.0), point(42.4, 11.9)];
    beam(out, 'concrete', a, b, 1.28, 1.32, sill);
    if (detail || i % 2 === 0) beam(out, 'concrete', b, c, 1.36, 1.36, sill);
  }
  B(out, 'concrete', 0, 2.04, 41.23, 33, 7.55, 8.8, sand);
  B(out, 'metal', 0, 2.3, 45.65, 15.6, 3.85, 0.26, shadow);
  B(out, 'concrete', 0, 6.28, 46.2, 17.25, 0.6, 2.4, sill);
  B(out, 'stone', 0, 0.04, 45.1, 32.5, 2.17, 6.6, wall);
  for (const x of [-10.7, 10.7]) {
    for (let i = 0; i < 7; i++)
      B(out, 'stone', x, -0.1, 49.0 + i * 0.62, 7.25, 2.07 - i * 0.28, 1.02, sill);
    const [a, b] = [
      [x + 3.65, 2.73, 49.0],
      [x + 3.65, 0.9, 53.21],
    ];
    if (detail) beam(out, 'metal', a, b, 0.18, 0.18, wall);
  }
  const clock = radialRing(0, 1.27, 1.27, detail ? 22 : 10).map(([x, , z]) => [x, 8.13 - z, 45.69]);
  out.addConvexPolygon('stone', 'palette:#ffffff', clock, [0, 0, 1], ([x, y]) => [x, y], sill);
  beam(out, 'metal', [0, 8.13, 45.72], [0.58, 8.16, 45.72], 0.09, 0.09, shadow);
  beam(out, 'metal', [0, 8.13, 45.72], [-0.08, 8.84, 45.72], 0.08, 0.09, shadow);
  if (detail === 2) {
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 1.88;
      B(out, 'metal', x, 2.34, 45.86, 0.13, 3.8, 0.16, sill);
    }
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10;
      const p = (r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
      beam(out, 'metal', p(30.03, 15.49), p(39.95, 14.19), 0.1, 0.18, sill);
      beam(out, 'metal', p(39.95, 14.19), p(44.75, 12.79), 0.1, 0.18, sill);
    }
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
