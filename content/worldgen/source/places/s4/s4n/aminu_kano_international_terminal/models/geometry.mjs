import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.77 },
  posts: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6e8d9e',
    name: 'Blue terminal curtain wall',
    roughness: 0.48,
  },
};
const concrete = rgb('aaa99e'),
  white = rgb('caced0'),
  stone = rgb('c4c6bb'),
  metal = rgb('b3bdb9'),
  blue = rgb('718fa8'),
  glass = rgb('72909f'),
  shadow = rgb('66838f');
const glassColor = ['70909f', '7999a5', '698898', '829aa4'].map(rgb);
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function main(out, detail) {
  B(out, 'base', 0, -0.4, -0.6, 205.5, 0.99, 82.2, concrete);
  B(out, 'wall', -0.29, 0.57, -4.31, 195.8, 12.35, 61.6, stone);
  B(out, 'wall', -4.9, 11.25, -2.6, 134.8, 6.27, 61.1, white);
  B(out, 'roof', -0.29, 12.29, -4.31, 197.9, 0.55, 63.1, metal);
  const sheet = (y, w, d) =>
    chamferedRectangle(-4.8, y, -2.1, w, d, 5.8).map(([x, h, z]) => [x, h + (x + 78) * 0.029, z]);
  loft(
    out,
    'roof',
    [sheet(16.87, 155.1, 69.8), sheet(18.17, 151.8, 70.34), sheet(18.86, 109.2, 54.1)],
    metal,
  );
  const peak = (y, w, d) => chamferedRectangle(48.8, y, -4.6, w, d, 2.15);
  loft(out, 'roof', [peak(20.56, 57.17, 57.11), peak(22.5, 44.65, 51.2)], white);
  B(out, 'glass', -3.86, 1.06, 26.66, 137.0, 15.03, 0.24, glass);
  B(out, 'glass', -4.32, 1.21, -35.19, 155.18, 10.69, 0.26, shadow);
  const columns = detail > 1 ? 28 : detail ? 18 : 9;
  for (let i = 0; i < columns; i++) {
    const x = -69.84 + ((i + 0.5) * 132.0) / columns;
    B(out, 'glass', x, 1.25, 26.815, 131.6 / columns - 0.1, 14.31, 0.08, glassColor[i % 4]);
    B(out, 'posts', x + 65.9 / columns, 1.15, 26.96, 0.13, 14.87, 0.17, metal);
    if (detail) B(out, 'posts', x, 3.34, -35.39, 0.11, 8.33, 0.15, metal);
  }
  for (const h of [5.1, 9.64, 13.94]) B(out, 'posts', -3.86, h, 26.94, 136.96, 0.13, 0.17, metal);
  if (detail)
    for (const x of [-90, -80, 78, 88, 94]) {
      B(out, 'glass', x, 3.15, 26.59, 4.03, 4.51, 0.23, shadow);
      if (detail > 1) B(out, 'posts', x, 7.5, 26.72, 4.3, 0.2, 0.34, metal);
    }
}
function canopy(out, detail) {
  const n = detail ? 12 : 6;
  const cover = (y, w, d) => chamferedRectangle(-4.4, y, 32.07, w, d, 0.54);
  loft(out, 'posts', [cover(5.87, 155.8, 12.88), cover(6.42, 156.0, 13.28)], blue);
  for (let i = 0; i < n; i++) {
    const x = -78.4 + (149.7 * (i + 0.5)) / n;
    B(out, 'posts', x, 0.61, 37.17, 0.27, 5.54, 0.32, blue);
    if (detail) beam(out, 'posts', [x, 4.81, 37.17], [x + 1.47, 5.9, 36.3], 0.21, 0.24, blue);
  }
  if (detail > 1)
    for (const x of [-77, -48, -18, 13, 44, 74])
      B(out, 'base', x, 0.58, 32.2, 2.96, 0.29, 2.11, concrete);
}
function build(out, detail) {
  main(out, detail);
  canopy(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
