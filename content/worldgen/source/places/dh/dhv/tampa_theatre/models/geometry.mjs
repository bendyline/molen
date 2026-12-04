import {
  beamPath,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.67 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5e574e',
    name: 'Theatre and office glazing',
    roughness: 0.55,
  },
};
const stone = rgb('b4a586'),
  terra = rgb('b47a59'),
  brick = rgb('a06d57'),
  cream = rgb('c9b796'),
  shadow = rgb('645748'),
  dark = rgb('79634e'),
  blue = rgb('537b86'),
  red = rgb('ba6e5d'),
  roof = rgb('746359');
function B(out, slot, x, z, y, w, d, h, c) {
  box(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function wing(out, detail) {
  B(out, 'base', 1, -11.2, -0.38, 32.3, 67.2, 1.06, stone);
  B(out, 'brick', 0.74, -22.3, 0.66, 29.7, 44.1, 18.9, brick);
  B(out, 'roof', 0.74, -22.3, 19.45, 30.11, 44.54, 0.54, roof);
  B(out, 'brick', 8.5, -33.4, 17.51, 10.63, 13.54, 6.27, brick);
  B(out, 'roof', 8.5, -33.4, 23.75, 10.95, 13.82, 0.35, roof);
  if (detail)
    for (const x of [-14.2, 15.6]) {
      for (const z of [-39.2, -32, -24.8, -17.6, -10.4]) {
        B(out, 'brick', x, z, 0.67, 0.31, 0.48, 18.6, terra);
        if (detail > 1) B(out, 'glass', x, z + 1.63, 10.2, 0.15, 1.18, 3.38, shadow);
      }
    }
}
function facade(out, detail) {
  B(out, 'brick', 0, 13.31, 0.65, 28.15, 17.48, 39.14, brick);
  B(out, 'roof', 0, 13.31, 39.61, 28.42, 17.71, 0.44, roof);
  const cols = [-10.55, -5.62, -1.97, 1.97, 5.62, 10.55];
  const levels = detail
    ? [11.44, 14.47, 17.51, 20.55, 23.58, 26.63, 30.02, 33.85]
    : [12.72, 21.87, 31.01, 35.79];
  for (const y of levels)
    for (const x of cols) {
      B(out, 'glass', x, 22.08, y, 1.99, 0.13, detail ? 1.94 : 2.3, shadow);
      if (detail) B(out, 'trim', x, 22.18, y - 0.11, 2.18, 0.22, 0.2, cream);
      if (detail > 1) B(out, 'metal', x, 22.14, y + 0.98, 1.89, 0.09, 0.053, dark);
    }
  for (const y of [4.56, 9.08, 29.3, 36.98, 38.94])
    B(out, 'trim', 0, 22.15, y, 28.31, 0.32, 0.56, cream);
  for (const x of [-11.3, 11.3]) {
    B(out, 'brick', x, 16.9, 37.11, 4.75, 8.9, 5.88, terra);
    const cap = (h, w, d) => chamferedRectangle(x, h, 17, h === 46 ? w * 0.55 : w, d, 0.16);
    loft(out, 'roof', [cap(42.86, 5.11, 9.2), cap(44.62, 4.59, 7.81), cap(46, 2.76, 5.79)], roof);
    B(out, 'glass', x, 21.68, 39.5, 1.41, 0.17, 2.35, shadow);
    B(out, 'trim', x, 21.71, 42.25, 4.73, 0.28, 0.51, cream);
  }
  B(out, 'glass', 0, 22.09, 0.77, 13.77, 0.25, 4.51, shadow);
  for (const x of [-6.49, -3.28, 3.28, 6.49])
    B(out, 'trim', x, 22.38, 0.68, 0.55, 0.53, 5.21, cream);
  B(out, 'metal', 0, 24.13, 4.48, 15.12, 4.39, 0.45, blue);
  B(out, 'trim', 0, 26.35, 4.47, 15.15, 0.16, 0.22, cream);
  B(out, 'metal', -9.06, 23.09, 5.12, 0.74, 2.25, 9.18, blue);
  if (detail) {
    for (let i = 0; i < 9; i++) B(out, 'trim', -9.06, 24.23, 5.3 + i * 0.91, 0.48, 0.15, 0.46, red);
    for (const x of [-5.2, 0, 5.2]) {
      const arch = Array.from({ length: 7 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return [x + 1.28 * Math.cos(a), 37.83 + 0.73 * Math.sin(a), 22.44];
      });
      beamPath(out, 'trim', arch, 0.15, 0.19, cream);
    }
  }
}
function build(out, detail) {
  wing(out, detail);
  facade(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
