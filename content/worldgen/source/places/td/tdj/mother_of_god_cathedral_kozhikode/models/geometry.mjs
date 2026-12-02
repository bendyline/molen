import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  glass: {
    slot: 'window',
    localRef: 'palette:#524d43',
    name: 'Dark cathedral glazing and doors',
    roughness: 0.69,
  },
};
const base = rgb('aa9f8b'),
  pale = rgb('d5c9b4'),
  rose = rgb('c49a8d'),
  roseDark = rgb('ab8279'),
  roof = rgb('a56f57'),
  gray = rgb('787565'),
  dark = rgb('5b5246'),
  lightGlass = rgb('76716b');
function B(out, part, x, z, y, w, d, h, color) {
  box(out, part, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], color);
}
function arches(out, x, z, bottom, half, straight, detail) {
  B(out, 'glass', x, z, bottom, half * 2, 0.14, straight, dark);
  if (!detail) {
    B(out, 'trim', x, z + 0.06, bottom + straight, half * 2.14, 0.17, 0.13, pale);
    return;
  }

  const top = bottom + straight;
  const n = 8;
  const rim = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / n;
    return [x + half * Math.cos(a), top + half * Math.sin(a), z + 0.09];
  });
  for (let i = 0; i < n; i++) {
    const y = Math.min(rim[i][1], rim[i + 1][1]);
    if (y > top + 0.04)
      B(
        out,
        'glass',
        (rim[i][0] + rim[i + 1][0]) / 2,
        z,
        top,
        Math.abs(rim[i][0] - rim[i + 1][0]) + 0.018,
        0.14,
        y - top,
        lightGlass,
      );
  }
  beamPath(out, 'trim', rim, 0.17, 0.15, pale);
  for (const dx of [-half, half])
    beam(out, 'trim', [x + dx, bottom, z + 0.09], [x + dx, top, z + 0.09], 0.16, 0.16, pale);
  if (detail) B(out, 'metal', x, z + 0.12, bottom, 0.07, 0.07, straight + half * 0.65, gray);
}
function tower(out, x, detail) {
  const z = 12.5;
  B(out, 'wall', x, z, 0.56, 5.4, 6.2, 21.58, rose);
  for (const dx of [-2.54, 2.54]) B(out, 'trim', x + dx, z + 3.15, 0.58, 0.32, 0.37, 21.53, pale);
  for (const y of [1.48, 8.8, 15.96, 21.56]) B(out, 'trim', x, z, y, 5.69, 6.49, 0.42, pale);
  const top = (y, w, d) => chamferedRectangle(x, y, z, w, d, 0.29);
  loft(
    out,
    'wall',
    [top(22.02, 5.38, 6.3), top(24.05, 4.83, 5.64), top(24.78, 4.46, 5.04)],
    roseDark,
  );
  loft(out, 'roof', [top(24.7, 4.81, 5.37), top(26.81, 1.59, 1.8), top(27.65, 0.42, 0.53)], roof);
  for (const y of [3.2, 11.03, 17.32]) arches(out, x, z + 3.11, y, 0.9, 2.04, detail);
  B(out, 'metal', x, z, 27.55, 0.25, 0.23, 2.35, gray);
  B(out, 'metal', x, z, 28.7, 1.63, 0.23, 0.27, gray);
}
function nave(out, detail) {
  B(out, 'base', 0, -4.1, -0.32, 30.2, 48.1, 0.89, base);
  B(out, 'wall', 0, -6.7, 0.55, 18.4, 40.8, 13.57, rose);
  const roofRing = (y, w, d) => chamferedRectangle(0, y, -6.62, w, d, 0.19);
  loft(out, 'roof', [roofRing(13.92, 19.53, 41.5), roofRing(20.25, 1.2, 36.54)], roof);
  for (const x of [-9.18, 9.18]) {
    B(out, 'trim', x, -6.7, 13.57, 0.32, 40.7, 0.42, pale);
    for (const z of [-22.2, -16.4, -10.6, -4.8, 1, 6.8]) {
      B(out, 'trim', x, z, 0.76, 0.52, 0.35, 12.74, pale);
      if (detail) B(out, 'glass', x, z + 2.21, 6.43, 0.15, 1.84, 4.9, lightGlass);
    }
  }
  B(out, 'wall', 0, 13.61, 0.55, 14.95, 5.15, 17.54, roseDark);
  const gable = (y, w) => chamferedRectangle(0, y, 13.74, w, 5.2, 0.16);
  loft(out, 'wall', [gable(17.91, 14.95), gable(22.2, 0.62)], rose);
  arches(out, 0, 16.26, 11.4, 2.1, 3.27, detail);
  B(out, 'trim', 0, 19.12, 8.14, 14.4, 6.5, 0.48, pale);
  for (const x of [-6.21, -2.07, 2.07, 6.21]) {
    B(out, 'trim', x, 21.65, 0.55, 0.55, 0.52, 7.59, pale);
    B(out, 'base', x, 21.65, 0.53, 0.77, 0.74, 0.39, base);
    if (detail) B(out, 'trim', x, 21.65, 7.87, 0.79, 0.76, 0.32, pale);
  }
  arches(out, 0, 16.3, 0.59, 1.79, 5.41, detail);
  for (let i = 0; i < 3; i++)
    B(out, 'base', 0, 22.1 + i * 0.48, -0.08, 15.18, 0.52, 0.63 - i * 0.17, base);
}
function build(out, detail) {
  nave(out, detail);
  tower(out, -10.67, detail);
  tower(out, 10.67, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
