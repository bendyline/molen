import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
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
const glass = ['536675', '546471', '526373', '59697d', '526779'].map(rgb);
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

function gallery(out, x, X, z, Z, h, detail, index) {
  abox(out, 'floor', [x - 0.35, -1.5, z - 0.33], [X + 0.35, 1.52 + index * 0.02, Z + 0.34], gray);
  abox(out, 'wall', [x, 1.5, z], [X, h, Z], stone[index]);
  abox(out, 'detail', [x - 0.14, h - 1.16, z - 0.14], [X + 0.14, h - 0.69, Z + 0.14], stone[3]);
  abox(out, 'roof', [x - 0.15, h - 0.02, z - 0.15], [X + 0.15, h + 0.36, Z + 0.15], roof);
  for (let face of [-1, 1]) {
    const n = detail === 'skyline' ? Math.round((X - x) / 8) : Math.round((X - x) / 5.46);
    for (let j = 0; j < n; j++) {
      const u = x + ((j + 0.5) * (X - x)) / n;
      if (
        (face > 0 && index === 0 && Math.abs(u) < 19) ||
        (face < 0 && index === 0 && Math.abs(u) < 18) ||
        (face > 0 && index === 1 && Math.abs(u) < 18) ||
        index === 2
      )
        continue;
      glazing(
        out,
        u - 1.46,
        u + 1.46,
        face > 0 ? Z + 0.053 : z - 0.053,
        2.2,
        h - 2.43,
        j,
        detail,
        face < 0,
      );
    }
  }
}
function make(out, detail) {
  gallery(out, -77, 77, 14, 45, 18.92, detail, 0);
  gallery(out, -61, 77, -44, -25, 16.18, detail, 1);
  gallery(out, -17.1, 18.6, -25.3, 14.5, 17.74, detail, 2);
  abox(out, 'floor', [-16, -1.5, -62], [15, 1.59, -43], gray);
  abox(out, 'wall', [-15, 1.51, -59], [14, 15.41, -43], stone[1]);
  abox(out, 'roof', [-15.42, 15.38, -59.4], [14.4, 15.82, -43], roof);
  abox(out, 'wall', [-19, 1.48, 17], [19, 22.5, 46.01], stone[2]);
  abox(out, 'wall', [-13.8, 21.85, 17.4], [13.8, 26.2, 45.98], stone[0]);
  abox(out, 'roof', [-13.97, 26.18, 17.24], [13.97, 26.55, 46.14], roof);
  for (const side of [-1, 1]) {
    const x = side * 13.74;
    abox(out, 'detail', [x - 3.8, 1.49, 45.84], [x + 3.8, 22.53, 48.63], stone[1]);
  }
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * 3.94;
    glazing(out, x - 1.31, x + 1.31, 46.08, 8.6, 21.9, j, detail, false);
    if (detail === 'master')
      for (let k = 0; k < 10; k++)
        abox(
          out,
          'trim',
          [x - 1.31, 9 + 0.99 * k, 46.14],
          [x + 1.31, 9.18 + 0.99 * k, 46.36],
          trim,
        );
  }
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 3.94;
    abox(out, 'detail', [x - 0.62, 8.16, 45.95], [x + 0.62, 22.73, 47.24], stone[3]);
  }
  for (let j = -1; j <= 1; j++) {
    let x = j * 6.18;
    abox(out, 'trim', [x - 2.3, 1.47, 46], [x + 2.3, 7.54, 46.25], rgb('684536'));
    for (const dx of [-1, 1])
      abox(out, 'glass', [x + dx - 0.83, 2.26, 46.22], [x + dx + 0.83, 6.37, 46.32], glass[1]);
  }
  abox(out, 'detail', [-10.49, 7.51, 45.96], [10.49, 8.58, 48.27], stone[0]);
  abox(out, 'floor', [-18, -1.5, 44.9], [18, 1.54, 49.13], gray);
  const n = detail === 'skyline' ? 4 : 10;
  for (let j = 0; j < n; j++)
    abox(
      out,
      'floor',
      [-14, -0.4, 49 + (j * 5) / n],
      [14, 1.47 - (j * 1.43) / n, 49.08 + ((j + 1) * 5) / n],
      gray,
    );
  beam(out, 'trim', [0, 26.5, 41], [0, 31.04, 41], 0.13, 0.13, metal);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
