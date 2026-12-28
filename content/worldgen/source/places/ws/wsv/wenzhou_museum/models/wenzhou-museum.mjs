import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  tri,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const stone = ['c0b29b', 'c7b9a1', 'c5b8a4', 'c1b59f'].map(rgb);
const glass = ['647977', '697c79', '637671', '6e7e7b', '657876'].map(rgb);
const gray = rgb('a9a89d'),
  metal = rgb('9da099'),
  top = rgb('a4a59d');
function glazing(out, x0, x1, z, y, h, detail, back = false) {
  const count = detail === 'master' ? 20 : detail === 'district' ? 12 : 5;
  for (let i = 0; i < count; i++) {
    const x = x0 + (i * (x1 - x0)) / count,
      X = x0 + ((i + 1) * (x1 - x0)) / count;
    const a = [x, y, z],
      b = [X, y, z],
      c = [X, h, z],
      d = [x, h, z];
    if (back) quad4(out, 'glass', b, a, d, c, glass[i % 5]);
    else quad4(out, 'glass', a, b, c, d, glass[i % 5]);
    if (detail !== 'skyline') {
      const Z = z + (back ? -0.08 : 0.08);
      beam(out, 'trim', [x, y, Z], [x, h, Z], 0.17, 0.18, metal);
      if (detail === 'master')
        for (const Y of [y + (h - y) * 0.34, y + (h - y) * 0.68])
          beam(out, 'trim', [x, Y, Z], [X, Y, Z], 0.16, 0.17, metal);
    }
  }
}
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
function volume(out, plan, bands, base, top) {
  const indices = earcut(plan.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => plan[j]);
    const cap = (y, k, r, s, t) =>
      tri(out, k[0], [r[0], y, r[1]], [s[0], y, s[1]], [t[0], y, t[1]], k[1]);
    cap(bands[0][0], base, a, b, c);
    cap(bands.at(-1)[0], top, c, b, a);
  }
  for (let k = 1; k < bands.length; k++) {
    const y = bands[k - 1][0],
      [Y, material, color] = bands[k];
    for (let j = 0; j < plan.length; j++) {
      const [x, z] = plan[j],
        [X, Z] = plan[(j + 1) % plan.length];
      quad4(out, material, [x, y, z], [x, Y, z], [X, Y, Z], [X, y, Z], color);
    }
  }
}

const plan = [
  [-46.5, -8.5],
  [-59.3, -12.5],
  [-56.6, -20.9],
  [-53.2, -19.8],
  [-43.1, -51.5],
  [-39.5, -50.4],
  [-38, -55.3],
  [28.1, -34.4],
  [41.7, -31.3],
  [43.6, -26],
  [24.5, -22.9],
  [20.9, -11.5],
  [24.5, -5.8],
  [25.8, 1.4],
  [24.2, 8.4],
  [20, 14.4],
  [13.9, 18.3],
  [6.8, 19.5],
  [-0.3, 18],
  [-6.2, 13.8],
  [-10.1, 7.7],
  [-11.4, 0.6],
  [-9.8, -6.5],
  [-5.7, -12.5],
  [0.4, -16.4],
  [-41.8, -7.9],
  [-41.7, 9.3],
  [-28.7, 9.2],
  [-30.3, 7.1],
  [-25.9, 6.8],
  [-21.2, 11],
  [-14.3, 16.7],
  [-10.3, 18.8],
  [-4.4, 21.1],
  [3.9, 23],
  [9.7, 23.1],
  [9.9, 27.9],
  [20.5, 25.3],
  [28.4, 20.5],
  [33.2, 14.3],
  [36.4, 3.9],
  [33.4, 3.9],
  [33.4, -3.8],
  [48.1, -5.2],
  [61.4, -7.6],
  [61.7, 4.7],
  [57.3, 4.7],
  [57.5, 50.5],
  [29.3, 50.6],
  [29.3, 48.6],
  [27.1, 48.6],
  [27.1, 55.2],
  [9, 55.3],
  [9, 50.9],
  [-7.8, 51],
  [-7.8, 44.1],
  [-9.8, 44.1],
  [-9.8, 45.6],
  [-25.9, 45.7],
  [-25.9, 39.4],
  [-27.4, 39.4],
  [-27.4, 41.7],
  [-43.7, 41.8],
  [-43.8, 27.9],
  [-61.6, 28],
  [-61.7, 9.4],
  [-46.4, 9.3],
];
function make(out, detail) {
  const bands = [
    [-4],
    [3.6, 'floor', gray],
    [7.8, 'wall', stone[1]],
    [11.4, 'glass', glass[3]],
    [16.4, 'wall', stone[0]],
    [17, 'roof', top],
  ];
  volume(out, plan, bands, ['floor', gray], ['roof', top]);
  abox(out, 'wall', [17, 16.9, 30], [56.8, 24.5, 50.8], stone[2]);
  abox(out, 'roof', [16.9, 24.5, 29.9], [56.9, 25, 50.9], top);
  abox(out, 'wall', [-9, 3.58, 40], [9, 16.7, 55.4], stone[1]);
  glazing(out, -8.9, 8.85, 55.45, 3.65, 15.8, detail);
  abox(out, 'roof', [-11, 14.9, 54], [12, 16, 59], rgb('595e59'));
  abox(out, 'wall', [10, 3.5, 53], [17, 22, 57], stone[0]);
  if (detail !== 'skyline')
    for (let i = 0; i < 7; i++) {
      abox(out, 'trim', [10.05, 5.3 + 2.6 * i, 56.98], [16.95, 5.38 + 2.6 * i, 57.03], metal);
      abox(
        out,
        'trim',
        [29.5, 3.62 + 3.3 * i, 50.42],
        [56.55, 3.72 + 3.3 * i, i < 5 ? 50.64 : 50.84],
        metal,
      );
    }
  const n = detail === 'skyline' ? 4 : 18;
  for (let i = 0; i < n; i++)
    abox(
      out,
      'floor',
      [-9, -3, 55.41 + (i * 6) / n],
      [9, 3.6 - (3.58 * i) / n, 55.41 + ((i + 1) * 6) / n],
      gray,
    );
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
