import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  metal: { slot: 'wall', graph: 'metal_painted', roughness: 0.72 },
  seam: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.76 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const steel = ['b6bdba', 'b9c0bb', 'b3bab8', 'bac0bb', 'b2bbb9', 'b8bfbc'].map(rgb);
const gray = ['a7aeaa', 'adb4af', 'b0b8b2', 'b3b9b4'].map(rgb);
const red = ['a57a66', 'a37d6a', 'a87c67', 'a17a66'].map(rgb);
const glass = ['687979', '687676', '627375', '6d7c79'].map(rgb);
const base = rgb('aaa79b'),
  trim = rgb('a1a9a5');
const folds = [
  {
    a: [
      [-45, 20],
      [-33, 22],
      [-29, 14],
      [-41, 11],
    ],
    b: [
      [-50, 24, 30.2],
      [-32, 26, 35.0],
      [-29, 16, 31.8],
      [-46, 14, 25.4],
    ],
    bow: 1.4,
  },
  {
    a: [
      [-36, 25],
      [-17, 27],
      [-14, 17],
      [-31, 15],
    ],
    b: [
      [-41, 23, 35.6],
      [-12, 33, 36.1],
      [-12, 19, 32.7],
      [-34, 15, 25.9],
    ],
    bow: -2.2,
  },
  {
    a: [
      [-19, 23],
      [3, 25],
      [8, 12],
      [-12, 9],
    ],
    b: [
      [-21, 26, 29.8],
      [5, 34, 35.4],
      [13, 18, 39.1],
      [-9, 11, 30.7],
    ],
    bow: 4.25,
  },
  {
    a: [
      [1, 23],
      [24, 20],
      [25, 9],
      [9, 11],
    ],
    b: [
      [2, 29, 36.3],
      [28, 25, 29.3],
      [31, 10, 34.4],
      [11, 14, 32.9],
    ],
    bow: -2.7,
  },
  {
    a: [
      [23, 24],
      [38, 19],
      [41, 9],
      [28, 9],
    ],
    b: [
      [21, 28, 29.7],
      [41, 23, 32.4],
      [44, 11, 29.77],
      [27, 11, 25.6],
    ],
    bow: 2.1,
  },
];
function folded(out, item, index, detail) {
  const n = detail === 'master' ? 12 : detail === 'district' ? 7 : 3;
  const m = detail === 'master' ? 8 : detail === 'district' ? 5 : 2;
  function p(side, u, t) {
    const next = (side + 1) % item.a.length;
    const a = item.a[side],
      b = item.a[next],
      c = item.b[side],
      d = item.b[next];
    const x = a[0] + (b[0] - a[0]) * u,
      z = a[1] + (b[1] - a[1]) * u;
    const X = c[0] + (d[0] - c[0]) * u,
      Z = c[1] + (d[1] - c[1]) * u,
      Y = c[2] + (d[2] - c[2]) * u;
    const wave = item.bow * Math.sin(Math.PI * u) * Math.sin(Math.PI * t);
    return [
      x + (X - x) * t + wave * 0.23,
      6.48 + (Y - 6.48) * t,
      z + (Z - z) * t + wave * (side === 0 ? 1 : 0.36),
    ];
  }
  for (let side = 0; side < item.a.length; side++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const u = i / n,
          U = (i + 1) / n,
          t = j / m,
          T = (j + 1) / m;
        const a = p(side, u, t),
          b = p(side, U, t),
          c = p(side, U, T),
          d = p(side, u, T);
        const color = steel[(side + j + Math.floor(i / 3) + index) % 6];
        tri(out, 'metal', a, b, c, color);
        tri(out, 'metal', a, c, d, color);
        if (j === Math.floor(m * 0.62) && side === 0 && detail !== 'skyline')
          beam(out, 'frame', a, b, 0.13, 0.14, trim);
      }
  const roof = item.b.map(([x, z, y]) => [x, y, z]);
  const middle = roof.reduce((a, b) => a.map((x, j) => x + b[j] / roof.length), [0, 0, 0]);
  for (let i = 0; i < roof.length; i++)
    tri(out, 'seam', roof[i], roof[(i + 1) % roof.length], middle, gray[(i + index) % 4]);
}
function brickBlock(out, detail) {
  abox(out, 'stone', [-49, 0, -37.9], [46.3, 2.41, 24.1], base);
  abox(out, 'brick', [-46.2, 2.41, -36.27], [43.2, 23.18, 13.36], red[1]);
  abox(out, 'seam', [-46.42, 23.11, -36.41], [43.37, 23.49, 13.61], gray[1]);
  abox(out, 'brick', [-45.2, 2.42, -12.2], [-25.4, 19.5, 20.33], red[0]);
  abox(out, 'brick', [28.52, 2.41, -17.81], [44.3, 21.92, 22.16], red[2]);
  const n = detail === 'master' ? 16 : detail === 'district' ? 9 : 4,
    z = -36.31;
  for (let i = 0; i < n; i++) {
    const x = -43.39 + (i * 84) / n,
      X = x + (84 / n) * 0.62;
    quad4(out, 'glass', [X, 6.42, z], [x, 6.42, z], [x, 16.36, z], [X, 16.36, z], glass[i % 4]);
    if (detail === 'master')
      beam(
        out,
        'frame',
        [(X + x) / 2, 6.45, z - 0.08],
        [(X + x) / 2, 16.29, z - 0.08],
        0.11,
        0.13,
        trim,
      );
  }
}
function make(out, detail) {
  brickBlock(out, detail);
  for (let i = 0; i < folds.length; i++) folded(out, folds[i], i, detail);
  abox(out, 'stone', [-41.32, 0, 23.9], [28.52, 2.46, 33.04], base);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
