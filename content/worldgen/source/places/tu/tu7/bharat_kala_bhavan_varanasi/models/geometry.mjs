import {
  beam,
  chamferedRectangle,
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
  cream: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.8 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.47, metallic: 0.15 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.79 },
};

const sculpt = (out, material, center, levels, tint) =>
  loft(
    out,
    material,
    levels.map(([y, w, d = w, c = w * 0.083]) =>
      chamferedRectangle(center[0], y, center[1], w, d, c),
    ),
    tint,
  );
const round = (out, material, center, levels, n, tint) =>
  loft(
    out,
    material,
    levels.map(([y, r]) => radialRing(y, r, r, n, center)),
    tint,
  );
const cream = rgb('dfcdb0');
const buff = rgb('d9c4a3');
const rosy = rgb('b47f71');
const band = rgb('a86a58');
const iron = rgb('5c6d72');
const teal = rgb('749291');
const shadow = rgb('645c56');

function emit(out, detail) {
  B(out, 'stone', 0, -0.19, 0, 74, 0.52, 37.7, buff);
  B(out, 'cream', 0, 0.31, -1.35, 70.3, 13.61, 32.3, cream);
  B(out, 'trim', 0, 5.23, -1.35, 70.9, 0.38, 32.78, band);
  B(out, 'trim', 0, 9.45, -1.35, 70.81, 0.37, 32.67, band);
  B(out, 'trim', 0, 13.69, -1.35, 71.85, 0.66, 33.5, band);
  B(out, 'roof', 0, 14.31, -1.18, 70.9, 0.64, 32.37, buff);
  for (const x of [-27, 27]) {
    B(out, 'cream', x, 0.32, 1.11, 15.3, 14.28, 31.41, cream);
    B(out, 'trim', x, 13.85, 1.11, 15.89, 0.61, 32.24, rosy);
  }
  B(out, 'stone', 0, 0.36, 9.28, 22.12, 16.18, 18.55, buff);
  B(out, 'cream', 0, 16.5, 7.69, 20.04, 5.85, 18.16, cream);
  B(out, 'trim', 0, 21.65, 7.69, 21.7, 0.48, 19.1, band);
  B(out, 'trim', 0, 22.1, 7.69, 19.49, 0.59, 18.12, rosy);
  B(out, 'roof', 0, 22.6, 7.69, 18.8, 0.4, 17.12, buff);
  B(out, 'trim', 0, -0.1, 20.66, 26.4, 1.17, 14.9, buff);
  B(out, 'cream', 0, 7.25, 20.39, 25.5, 0.52, 15.02, cream);
  B(out, 'trim', 0, 7.73, 20.55, 25.82, 0.52, 15.31, rosy);
  B(out, 'trim', 0, 10.12, 20.29, 22.43, 0.47, 14.28, band);
  B(out, 'metal', 0, 3.42, 18.62, 7.14, 3.34, 0.29, shadow);
  for (const x of [-9.53, -5.71, -1.9, 1.9, 5.71, 9.53]) {
    if (detail === 0 && (x === -1.9 || x === 1.9)) continue;
    round(
      out,
      'stone',
      [x, 26.36],
      [
        [0.98, 0.52],
        [1.27, 0.44],
        [6.52, 0.33],
        [7.2, 0.46],
      ],
      detail ? 12 : 8,
      rosy,
    );
    if (detail) {
      B(out, 'trim', x, 0.98, 26.36, 1.14, 0.21, 1.1, buff);
      B(out, 'trim', x, 6.97, 26.36, 0.97, 0.26, 0.94, buff);
    }
  }
  B(out, 'trim', 0, 0.02, 29.08, 17.49, 0.36, 4.62, buff);
  B(out, 'trim', 0, 0.34, 28.35, 17.3, 0.29, 3.08, rosy);
  B(out, 'trim', 0, 0.6, 27.83, 17.22, 0.51, 2.16, buff);
  B(out, 'metal', 0, 9.32, 27.85, 13.31, 0.54, 0.13, teal);
  const bays = detail === 2 ? 10 : detail === 1 ? 7 : 5;
  for (let i = 0; i < bays; i++) {
    const x = -31.45 + (62.9 * i) / (bays - 1);
    if (Math.abs(x) < 11) continue;
    const z = Math.abs(x) > 19.1 ? 16.89 : 14.88;
    for (const y of [1.6, 5.63, 9.83]) {
      B(out, 'metal', x, y, z, detail ? 3.25 : 4.1, 2.58, 0.12, iron);
      B(out, 'metal', x, y, -17.54, 3.47, 2.59, 0.18, iron);
      if (detail) {
        B(out, 'trim', x, y - 0.13, z + 0.08, 3.53, 0.18, 0.39, rosy);
        B(out, 'trim', x, y + 2.58, z + 0.08, 3.57, 0.18, 0.37, band);
      }
    }
  }
  for (const x of [-5.77, 0, 5.77]) {
    B(out, 'metal', x, 10.77, 18.62, 3.47, 3.47, 0.17, iron);
    B(out, 'metal', x, 17.19, 16.82, 3.38, 3.84, 0.2, iron);
    if (detail) B(out, 'trim', x, 17.14, 16.95, 0.13, 3.91, 0.14, cream);
  }
  if (detail) {
    for (let i = 0; i < 24; i++) {
      const x = (i - 11.5) * 0.82;
      B(out, 'trim', x, 8.21, 27.04, 0.17, 1.78, 0.32, rosy);
    }
    for (const x of [-10.95, 10.95]) B(out, 'cream', x, 8.22, 26.97, 1.07, 1.86, 0.88, cream);
  }
  if (detail === 2)
    for (const side of [-1, 1])
      for (const z of [-11, -4.7, 1.4, 7.7]) {
        B(out, 'metal', side * 35.24, 6.28, z, 0.12, 2.26, 2.13, iron);
        B(out, 'trim', side * 35.32, 6.11, z, 0.44, 0.18, 2.51, band);
      }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
