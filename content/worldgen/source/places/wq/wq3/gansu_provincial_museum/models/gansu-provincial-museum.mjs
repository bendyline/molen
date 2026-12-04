import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.91 },
  detail: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.92 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
};
const stone = ['c3bba9', 'c0b8a7', 'bfb7a7', 'c5bdac'].map(rgb);
const glass = ['6b7977', '687673', '687875', '647374', '697a76'].map(rgb);
const gray = rgb('a6a59b'),
  metal = rgb('9ca098'),
  trim = rgb('a5a398'),
  roof = rgb('9c9c92');
function glazing(out, x, X, z, y, Y, index, detail, back) {
  const a = [x, y, z],
    b = [X, y, z],
    c = [X, Y, z],
    d = [x, Y, z];
  if (back) quad4(out, 'glass', b, a, d, c, glass[index % 5]);
  else quad4(out, 'glass', a, b, c, d, glass[index % 5]);
  if (detail === 'skyline') return;
  const Z = z + (back ? -0.054 : 0.054);
  beam(out, 'trim', [x, y, Z], [x, Y, Z], 0.13, 0.14, metal);
  if (detail === 'master') {
    for (const f of [0.41, 0.68]) {
      const p = y + (Y - y) * f;
      beam(out, 'trim', [x, p, Z], [X, p, Z], 0.1, 0.11, metal);
    }
  }
}
function wing(out, side, detail) {
  const x = side < 0 ? -72.3 : 24.9,
    X = side < 0 ? -24.9 : 72.3;
  const z = -48.4,
    Z = 19.3;
  abox(out, 'wall', [x, 1.51, z], [X, 19.3, Z], stone[side < 0 ? 0 : 1]);
  abox(out, 'detail', [x - 0.27, 17.81, z - 0.29], [X + 0.27, 18.62, Z + 0.28], stone[2]);
  abox(out, 'roof', [x - 0.13, 19.21, z - 0.11], [X + 0.13, 19.53, Z + 0.12], roof);
  const n = detail === 'master' ? 12 : detail === 'district' ? 8 : 5;
  for (let i = 0; i < n; i++) {
    const A = x + 1.2 + ((i + 0.18) * (X - x - 2.4)) / n,
      B = A + 1.84;
    glazing(out, A, B, Z + 0.048, 4.35, 15.3, i, detail, false);
    glazing(out, A, B, z - 0.051, 4.35, 12.03, i, detail, true);
    if (detail !== 'skyline') {
      const p = A - 0.31;
      abox(
        out,
        'detail',
        [p - 0.15, 3.42, Z - 0.017],
        [p + 0.15, 16.35, Z + 0.17],
        stone[(i + 1) % 4],
      );
    }
  }
}
function center(out, detail) {
  abox(out, 'wall', [-26.3, 1.51, -49], [26.3, 25.79, 20.38], stone[0]);
  abox(out, 'detail', [-27.15, 22.31, 19.1], [27.15, 25.45, 23.48], stone[3]);
  abox(out, 'detail', [-27.45, 24.67, -49.35], [27.45, 26.01, 23.81], stone[2]);
  abox(out, 'roof', [-27.55, 25.99, -49.42], [27.55, 26.21, 23.86], roof);
  abox(out, 'wall', [-21.69, 1.5, 18.18], [21.69, 16.15, 23.39], stone[1]);
  const n = detail === 'master' ? 14 : detail === 'district' ? 9 : 5;
  for (let i = 0; i < n; i++) {
    const x = -21.65 + (i * 43.3) / n,
      X = x + 43.3 / n;
    glazing(out, x, X, 23.42, 1.51, 15.75, i, detail, false);
    if (i % 2 === 0) {
      abox(out, 'detail', [x - 0.15, 2.4, 23.48], [x + 0.19, 17.02, 23.86], stone[3]);
      if (detail === 'master') {
        const y = 18.56,
          z = 23.58;
        tri(
          out,
          'detail',
          [x - 0.36, y, z],
          [x + 0.41, y, z],
          [x + 0.04, y + 0.33, z + 0.11],
          trim,
        );
      }
    }
  }
  abox(out, 'detail', [-21.8, 16.04, 23.23], [21.8, 16.56, 24.44], stone[3]);
  abox(out, 'detail', [-22.6, 20.71, 20.29], [22.6, 21.39, 20.65], trim);
  beam(out, 'trim', [1.2, 26.2, 17.4], [1.2, 31.02, 17.4], 0.085, 0.085, metal);
}
function make(out, detail) {
  abox(out, 'floor', [-74.2, 0, -50.1], [74.2, 1.51, 27.6], gray);
  wing(out, -1, detail);
  wing(out, 1, detail);
  center(out, detail);
  const n = detail === 'master' ? 12 : detail === 'district' ? 8 : 5;
  for (let i = 0; i < n; i++) {
    const z = 27.43 + i * 0.64;
    abox(out, 'floor', [-29.4, 0, z], [29.4, 1.48 - (i * 1.41) / n, z + 0.71], gray);
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
