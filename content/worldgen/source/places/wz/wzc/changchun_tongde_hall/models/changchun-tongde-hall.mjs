import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  gableRoof,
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
  const n = Math.ceil(w / (detail === 'master' ? 3.4 : detail === 'district' ? 4.8 : 6));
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
  for (const [x, X, z, Z, y, j] of [
    [-44.8, -13.82, -8.69, 1.7, 10.92, 0],
    [-14, 44.6, -5.96, 6.98, 11.41, 1],
  ]) {
    abox(out, 'foundation', [x - 0.2, -1.5, z - 0.19], [X + 0.18, 1.02 + j * 0.02, Z + 0.16], base);
    abox(out, 'stone', [x, 1, z], [X, y, Z], walls[j]);
    abox(out, 'trim', [x - 0.12, y - 0.6, z - 0.12], [X + 0.12, y - 0.24, Z + 0.12], cornice);
    tileRoof(
      out,
      (x + X) / 2,
      (z + Z) / 2,
      (X - x) / 2 + 0.98,
      (Z - z) / 2 + 0.87,
      y - 0.23,
      4 + j * 0.7,
      detail,
    );
    for (const v of [2.08, 6.82]) {
      if (j === 1) windows(out, 15.3, 7.03, 56, v, detail);
      else for (const u of [-39.5, -19]) windows(out, u, 1.76, 8.6, v, detail);
      windows(out, (x + X) / 2, z - 0.05, X - x - 2, v, detail, true);
    }
  }
  abox(out, 'foundation', [-34.6, -1.5, 1], [-23.6, 1.06, 8.61], base);
  abox(out, 'stone', [-34.3, 1, 1.57], [-23.95, 11.81, 8.18], walls[2]);
  abox(out, 'soffit', [-32.73, 1.04, 8.17], [-25.58, 6.42, 8.25], under);
  abox(out, 'glass', [-31.95, 1.1, 8.24], [-26.38, 5.86, 8.33], glass[0]);
  if (detail !== 'skyline')
    for (let j = 0; j < 5; j++)
      abox(out, 'trim', [-31.96 + j * 1.38, 1.03, 8.31], [-31.8 + j * 1.38, 5.99, 8.51], frame);
  for (let j = 0; j < 6; j++)
    abox(
      out,
      'foundation',
      [-33.4, -0.29, 8.51 + j * 0.41],
      [-24.8, 1 - j * 0.16, 9.03 + j * 0.41],
      base,
    );
  tileRoof(out, -29.12, 7.8, 5.7, 2.04, 6.34, 1.44, detail);
  windows(out, -29.12, 8.23, 8.36, 8.23, detail);
  gableRoof(out, 'roof', [-29.12, -1], [-29.12, 8.5], 11.2, 11.67, 15.74, gold[3], {
    overhang: 0.58,
    endSlot: 'stone',
    endColor: walls[2],
  });
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
