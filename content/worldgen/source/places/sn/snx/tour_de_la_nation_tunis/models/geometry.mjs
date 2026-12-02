import {
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6c8e9c',
    name: 'Nation Tower curtain wall',
    roughness: 0.45,
  },
};
const concrete = rgb('aea99c'),
  silver = rgb('bdc3b8'),
  edge = rgb('8e9b96'),
  white = rgb('c4c7b8'),
  roof = rgb('87908b'),
  blue = rgb('6a8593'),
  teal = rgb('668586'),
  dark = rgb('617783');
const panelColors = ['76909a', '6f8896', '64828f', '7a959b'].map(rgb);
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function crown(out) {
  B(out, 'roof', -3.1, 75.4, -2.9, 29.51, 0.58, 28.53, roof);
  B(out, 'wall', -7.4, 74.92, -4.85, 17.4, 5.51, 22.82, white);
  B(out, 'glass', -2.98, 76.32, 5.53, 9.03, 2.82, 0.22, blue);
  B(out, 'roof', -7.4, 80.1, -4.85, 18.05, 0.65, 23.44, roof);
  B(out, 'trim', -7.36, 80.74, -4.61, 0.34, 1.8, 0.38, silver);
}
function podium(out, detail) {
  B(out, 'base', 0, -0.36, -3.42, 51.12, 1.03, 47.16, concrete);
  B(out, 'wall', 2.6, 0.64, -6.1, 44.77, 9.21, 36.14, white);
  B(out, 'roof', 2.6, 9.62, -6.16, 45.65, 0.58, 37.17, roof);
  for (const y of [2.1, 5.91]) {
    B(out, 'glass', 3.4, y, 12.14, 40.64, 2.69, 0.2, dark);
    B(out, 'trim', 3.4, y + 2.57, 12.31, 41.78, 0.22, 0.29, silver);
  }
  B(out, 'trim', 0, 5.43, 15.87, 23.81, 0.59, 6.99, edge);
  for (const x of [-10.14, -3.8, 3.8, 10.14])
    B(out, 'wall', x, 0.64, 18.22, 0.47, 4.83, 0.46, white);
  if (detail)
    for (let i = 0; i < 17; i++)
      B(out, 'trim', -16.9 + i * 2.54, 2.12, 12.31, 0.1, 6.35, 0.16, edge);
}
function tower(out, detail) {
  const ring = (y, w, d) => chamferedRectangle(-3.16, y, -2.96, w, d, 1.52);
  loft(
    out,
    'glass',
    [ring(8.42, 34.12, 31.07), ring(72.3, 34.12, 31.07), ring(75.52, 29.58, 28.12)],
    blue,
  );
  for (const z of [-16.11, 10.62]) {
    B(out, 'wall', -19.79, 10.14, z, 1.12, 64.12, 2.48, white);
    B(out, 'trim', 13.51, 9.91, z, 0.81, 64.19, 2.13, edge);
  }
  B(out, 'glass', -1.3, 9.95, 12.61, 13.45, 63.11, 0.49, teal);
  B(out, 'trim', -9.01, 9.89, 12.91, 0.56, 65.04, 0.69, silver);
  B(out, 'trim', 6.29, 9.89, 12.91, 0.55, 65.12, 0.69, silver);
  const columns = detail > 1 ? 13 : detail ? 9 : 5,
    floors = detail ? 23 : 8;
  for (const side of [-1, 1]) {
    const z = -2.96 + 15.54 * side;
    for (let i = 0; i < columns; i++) {
      const x = -18.85 + ((i + 0.5) * 31.3) / columns;
      B(
        out,
        'glass',
        x,
        10.31,
        z,
        31.1 / columns - 0.12,
        63.56,
        0.14,
        panelColors[(i + (side > 0 ? 1 : 0)) % 4],
      );
      B(out, 'trim', x, 9.92, z + 0.11 * side, 0.12, 64.07, 0.17, silver);
    }
    for (let i = 0; i < floors; i++) {
      const y = 10.36 + (63.12 * i) / floors;
      B(out, 'trim', -3.16, y, z + 0.09 * side, 32.01, 0.122, 0.21, edge);
    }
  }
  for (const side of [-1, 1]) {
    const x = -3.16 + 17.12 * side;
    const sideColumns = detail > 1 ? 9 : detail ? 6 : 4;
    for (let i = 0; i < sideColumns; i++) {
      const z = -15.54 + ((i + 0.5) * 25.45) / sideColumns;
      B(out, 'glass', x, 10.31, z, 0.16, 61.92, 25.31 / sideColumns - 0.12, panelColors[i % 4]);
      if (detail) B(out, 'trim', x + 0.13 * side, 10.31, z, 0.17, 61.92, 0.12, silver);
    }
    if (detail)
      for (let i = 0; i < floorBandCount(detail); i++) {
        const y = 11.11 + (61.8 * i) / floorBandCount(detail);
        B(out, 'trim', x, y, -2.94, 0.15, 0.14, 29.47, edge);
      }
  }
}
function floorBandCount(detail) {
  return detail > 1 ? 23 : 12;
}
function build(out, detail) {
  podium(out, detail);
  tower(out, detail);
  crown(out);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
