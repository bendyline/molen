import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.86 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.83 },
  recess: {
    slot: 'window',
    localRef: 'palette:#4f3d34',
    name: 'Shrine and gate recesses',
    roughness: 0.93,
  },
};
const laterite = rgb('a16e4e'),
  paving = rgb('b6a486'),
  post = rgb('6b4b38'),
  dark = rgb('514035'),
  ochre = rgb('b58052'),
  clay = rgb('a3634d'),
  edge = rgb('86523e');
function B(out, slot, x, z, y, w, d, h, color) {
  box(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], color);
}
function roof(out, x, z, y, w, d, rise, detail) {
  const ring = (h, w, d) => chamferedRectangle(x, h, z, w, d, 0.18);
  loft(out, 'timber', [ring(y - 0.25, w, d), ring(y, w - 0.13, d - 0.13)], dark);
  loft(out, 'roof', [ring(y, w, d), ring(y + rise, w * 0.47, d * 0.09)], clay);
  B(out, 'roof', x, z, y + rise - 0.08, w * 0.47 + 0.15, 0.2, 0.19, edge);
  if (!detail) return;
  for (const side of [-1, 1])
    for (let i = 1; i <= detail * 4 + 3; i++) {
      const u = (i / (detail * 4 + 4) - 0.5) * w * 0.9;
      beam(
        out,
        'timber',
        [x + u, y - 0.24, z + d * 0.44 * side],
        [x + u, y - 0.25, z + d * 0.503 * side],
        0.065,
        0.075,
        dark,
      );
    }
}
function shrine(out, detail) {
  B(out, 'base', 0, -4, -0.22, 26.2, 20.4, 0.67, paving);
  B(out, 'wall', 0, -4, 0.43, 21.2, 16.9, 4.97, laterite);
  roof(out, 0, -4, 5.62, 25.4, 21.2, 2.8, detail);
  B(out, 'timber', 0, -4, 7.65, 12.9, 9.71, 2.18, post);
  roof(out, 0, -4, 9.84, 16.92, 13.33, 2.65, detail);
  B(out, 'recess', 0, 4.51, 0.83, 4.25, 0.18, 3.58, dark);
  for (const x of [-9, -6, -3, 3, 6, 9]) {
    B(out, 'timber', x, 5.42, 0.45, 0.29, 0.32, 4.9, post);
    if (detail) B(out, 'timber', x, 5.42, 5.06, 0.51, 0.53, 0.28, ochre);
  }
}
function gate(out, detail) {
  const z = 13.72;
  for (const x of [-5.91, 5.91]) {
    B(out, 'wall', x, z, -0.09, 5.5, 5.89, 2.97, laterite);
    B(out, 'timber', x, z, 2.82, 5.77, 5.9, 1.07, post);
  }
  B(out, 'timber', 0, z, 3.81, 15.51, 5.51, 1.29, post);
  roof(out, 0, z, 5.13, 17.65, 8.65, 2.54, detail);
  B(out, 'timber', 0, z, 7.34, 9.1, 4.4, 0.97, post);
  roof(out, 0, z, 8.31, 10.6, 6.25, 1.76, detail);
  for (const x of [-10.16, 10.16]) {
    B(out, 'wall', x, z, -0.08, 2.85, 4.7, 2.19, laterite);
    roof(out, x, z, 2.18, 3.77, 5.36, 0.59, 0);
  }
  B(out, 'base', 0, z + 3.32, 0.01, 9.25, 1.35, 0.21, paving);
}
function build(out, detail) {
  shrine(out, detail);
  gate(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
