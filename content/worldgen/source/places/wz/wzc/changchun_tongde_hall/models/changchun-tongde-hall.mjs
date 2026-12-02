import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_glazed', roughness: 0.72 },
  soffit: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const walls = ['c6bcaa', 'c1b9a9', 'c3bba8', 'b9b1a1'].map(rgb);
const gold = ['a38150', 'ae8c56', '9e7e4d', 'ad8954', 'b08d56'].map(rgb);
const base = rgb('a49f93'),
  frame = rgb('9e9787'),
  cornice = rgb('d0c6b1'),
  under = rgb('72695a');
const glass = ['646a64', '656c66', '626861', '68706b'].map(rgb);
function roofPoint(x, z, w, d, y, h, side, u, t, offset = 0) {
  const halfX = w * (1 - 0.42 * t),
    halfZ = d * (1 - 0.94 * t);
  const corners = [
    [-halfX, halfZ],
    [halfX, halfZ],
    [halfX, -halfZ],
    [-halfX, -halfZ],
  ];
  const [p, q] = [corners[side], corners[(side + 1) % 4]];
  return [
    x + p[0] + (q[0] - p[0]) * u,
    y + h * Math.pow(t, 1.64) + 0.43 * Math.pow(Math.abs(2 * u - 1), 3) * (1 - t) + offset,
    z + p[1] + (q[1] - p[1]) * u,
  ];
}
function tileRoof(out, x, z, w, d, y, h, detail) {
  const n = detail === 'master' ? 10 : detail === 'district' ? 5 : 2,
    rows = detail === 'master' ? 6 : detail === 'district' ? 4 : 2;
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < rows; j++) {
        const u = i / n,
          U = (i + 1) / n,
          t = j / rows,
          T = (j + 1) / rows;
        const at = (u, t, y = 0) => roofPoint(x, z, w, d, y0, h, side, u, t, y);
        const y0 = y;
        const a = at(u, t),
          b = at(U, t),
          c = at(U, T),
          e = at(u, T);
        tri(out, 'roof', a, b, c, gold[(i + side) % 5]);
        tri(out, 'roof', a, c, e, gold[(i + side) % 5]);
        if (j <= 1 || detail !== 'skyline') {
          const A = at(u, t, -0.47),
            B = at(U, t, -0.47),
            C = at(U, T, -0.47),
            E = at(u, T, -0.47);
          tri(out, 'soffit', A, C, B, under);
          tri(out, 'soffit', A, E, C, under);
          if (j === 0) quad4(out, 'roof', b, a, A, B, gold[1]);
        }
      }
  const ridge = 0.58 * w,
    zRidge = 0.07 * d;
  abox(
    out,
    'roof',
    [x - ridge, y + h - 0.04, z - zRidge],
    [x + ridge, y + h + 0.27, z + zRidge],
    gold[2],
  );
  if (detail === 'master') {
    for (const side of [0, 2]) {
      for (let i = 0; i < n; i++) {
        const a = roofPoint(x, z, w, d, y, h, side, i / n, 0),
          b = roofPoint(x, z, w, d, y, h, side, (i + 1) / n, 0);
        beam(out, 'roof', a, b, 0.27, 0.23, gold[2]);
      }
    }
  }
}
function windows(out, x, z, w, level, detail, flipped = false) {
  const n = detail === 'master' ? 10 : detail === 'district' ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const mid = x - w / 2 + ((i + 0.5) * w) / n,
      gap = detail === 'skyline' ? 0.73 : 1.08;
    const y = level + (i % 2 === 0 ? 0 : 0.035),
      Y = y + 2.45;
    const p = [mid - gap, y, z],
      q = [mid + gap, y, z],
      r = [mid + gap, Y, z],
      s = [mid - gap, Y, z];
    if (flipped) quad4(out, 'glass', q, p, s, r, glass[i % 4]);
    else quad4(out, 'glass', p, q, r, s, glass[i % 4]);
    if (detail !== 'master') continue;
    const Z = z + (flipped ? -0.055 : 0.055);
    beam(out, 'trim', [mid - gap, y, Z], [mid + gap, y, Z], 0.17, 0.19, frame);
    beam(out, 'trim', [mid, y, Z], [mid, Y, Z], 0.11, 0.1, frame);
  }
}
function make(out, detail) {
  abox(out, 'foundation', [-47, 0, -21.8], [47, 1.2, 24], base);
  abox(out, 'stone', [-44, 1.2, -19], [44, 13.7, 15], walls[0]);
  abox(out, 'stone', [-18, 1.2, -19], [18, 19.05, 18.7], walls[1]);
  for (const i of [-1, 1]) {
    const x = i * 31.5;
    tileRoof(out, x, -2.1, 15.66, 19.0, 13.3, 5.7, detail);
    for (const y of [3.0, 8.46]) {
      windows(out, x, 15.035, 23.8, y, detail);
      windows(out, x, -19.052, 23.6, y, detail, true);
    }
  }
  tileRoof(out, 0, -0.2, 20.3, 21.7, 18.5, 8.6, detail);
  windows(out, 0, 18.75, 31, 11.5, detail);
  windows(out, 0, -19.06, 31, 14.9, detail, true);
  abox(out, 'trim', [-12.0, 10.5, 17.7], [12, 11.2, 23.3], cornice);
  abox(out, 'foundation', [-12.8, 0, 17.2], [12.8, 1.45, 24.8], base);
  for (let i = 0; i < 7; i++) {
    abox(
      out,
      'foundation',
      [-11.7, 0, 24.0 + i * 0.42],
      [11.7, 1.42 - i * 0.198, 24.7 + i * 0.42],
      base,
    );
  }
  for (const x of [-10.3, -6.2, -2.1, 2.1, 6.2, 10.3]) {
    lathe(
      out,
      'trim',
      [x, 21.7],
      [
        [1.45, 0.96, 0.96],
        [2.24, 0.71, 0.71],
        [9.82, 0.66, 0.66],
        [10.58, 0.91, 0.91],
      ],
      detail === 'master' ? 10 : 6,
      cornice,
    );
  }
  abox(out, 'soffit', [-9.4, 1.44, 18.67], [9.4, 8.6, 18.8], under);
  if (detail === 'master') {
    for (const x of [-7, -3.5, 0, 3.5, 7]) {
      beam(out, 'trim', [x, 1.45, 18.84], [x, 8.6, 18.84], 0.17, 0.17, frame);
    }
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
