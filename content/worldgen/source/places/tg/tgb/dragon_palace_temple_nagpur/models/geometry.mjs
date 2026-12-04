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
const white = rgb('e4e1d0');
const moon = rgb('cfcfc1');
const shade = rgb('6f8385');
const slate = rgb('83918b');
const gold = rgb('b69b57');
const water = rgb('859b91');
const pink = rgb('b6a49d');

function gable(out, x, z, w, depth, y, rise, material, color, frontColor) {
  const half = w / 2;
  for (const side of [-1, 1]) {
    const p = [
      [x + side * half, y, z - depth / 2],
      [x + side * half, y, z + depth / 2],
      [x, y + rise, z + depth / 2],
      [x, y + rise, z - depth / 2],
    ];
    if (side === 1) p.reverse();
    quad(out, material, p, normalFor(...p), color);
    const end = [
      [-half, y],
      [half, y],
      [0, y + rise],
    ].map(([dx, height]) => [dx + x, height, z + (side * depth) / 2]);
    if (side < 0) end.reverse();
    out.addConvexPolygon(
      'cream',
      'palette:#ffffff',
      end,
      [0, 0, side],
      ([px, py]) => [px, py],
      frontColor,
    );
  }
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.18, 0, 48.5, 0.48, 45.2, pink);
  B(out, 'cream', 0, 0.29, -0.87, 39.0, 6.31, 33.6, white);
  B(out, 'trim', 0, 6.52, -0.25, 43.28, 0.58, 36.7, white);
  B(out, 'cream', 0, 7.05, -0.25, 38.85, 5.53, 32.4, white);
  B(out, 'trim', 0, 12.52, -0.2, 44.8, 0.55, 37.8, white);
  gable(out, 0, -0.2, 45.4, 38.25, 13.03, 9.4, 'roof', slate, white);
  B(out, 'trim', 0, 12.94, 18.97, 45.5, 0.15, 0.65, white);
  B(out, 'trim', 0, 22.42, -0.25, 0.58, 0.18, 37, white);
  const z = 19.09;
  const triangle = [
    [-11.7, 14.05, z],
    [11.7, 14.05, z],
    [0, 20.07, z],
  ];
  out.addConvexPolygon('metal', 'palette:#ffffff', triangle, [0, 0, 1], ([x, y]) => [x, y], shade);
  beam(out, 'trim', triangle[0], triangle[2], 0.3, 0.21, white);
  beam(out, 'trim', triangle[1], triangle[2], 0.3, 0.21, white);
  beam(out, 'trim', [0, 14.01, z + 0.04], triangle[2], 0.24, 0.16, white);
  for (const x of [-17.4, -11.6, -5.8, 0, 5.8, 11.6, 17.4]) {
    B(out, 'metal', x, 7.21, 16.05, 4.21, 4.93, 0.19, shade);
    B(out, 'trim', x, 7.04, 18.28, 0.48, 5.64, 0.63, white);
    if (detail) B(out, 'trim', x, 8.35, 18.4, 0.16, 3.85, 0.54, moon);
  }
  B(out, 'trim', 0, 7.72, 18.99, 43.18, 0.19, 0.42, white);
  const steps = detail === 0 ? 6 : detail === 1 ? 9 : 13;
  for (const side of [-1, 1]) {
    for (let i = 0; i < steps; i++) {
      const zStep = 18.92 + i * (10.6 / steps);
      B(out, 'trim', side * 11.82, 0.03, zStep, 8.15, 7.02 - (i * 6.66) / steps, 1.04, moon);
    }
    B(out, 'cream', side * 11.82, 0.065, 18.52, 10.0, 7.0, 1.55, white);
    if (detail) {
      for (const x of [side * 11.82 - 4.13, side * 11.82 + 4.13]) {
        beam(out, 'trim', [x, 7.67, 18.9], [x, 1.05, 29.7], 0.23, 0.26, white);
        for (let i = 1; i <= 8; i++) {
          const f = i / 9,
            zRail = 18.9 + 10.8 * f,
            y = 7.0 - 6.56 * f;
          B(out, 'trim', x, y, zRail, 0.16, 0.7, 0.16, white);
        }
      }
    }
  }
  B(out, 'metal', 0, 0.31, 16.14, 3.22, 4.16, 0.23, shade);
  for (const x of [-16, -10, -5, 5, 10, 16]) {
    B(out, 'metal', x, 1.1, 16.07, 3.25, 3.4, 0.22, shade);
    B(out, 'trim', x, 4.4, 16.28, 3.4, 0.2, 0.35, moon);
  }
  if (detail) {
    for (const x of [-20.8, 20.8]) {
      for (const zMid of [-13.6, -8.8, -4.0, 0.8, 5.6, 10.4, 15.2]) {
        B(out, 'trim', x, 7.1, zMid, 0.62, 5.46, 0.52, white);
        B(out, 'metal', x * 0.932, 7.5, zMid, 0.13, 4.5, 3.8, shade);
      }
    }
    for (let i = 0; i < 22; i++)
      B(out, 'trim', (i - 10.5) * 1.91, 7.09, 18.79, 0.16, 0.62, 0.22, white);
    for (const e of [-1, 1])
      round(
        out,
        'metal',
        [
          [21.83, 0.64],
          [22.4, 0.51],
          [23.1, 0.15],
        ],
        10,
        gold,
        [0, e * 15.9],
      );
  }
  B(out, 'stone', 0, 0.018, 36.3, 30, 0.26, 9.0, pink);
  B(out, 'metal', 0, 0.285, 36.3, 28, 0.038, 7.7, water);
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
