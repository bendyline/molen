import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
};
const glass = ['687f8a', '647884', '647c84', '617985', '6b8190'].map(rgb);
const spines = ['b5b8b1', 'b9bbb6', 'b2b8b1', 'b9beb6'].map(rgb);
const stone = rgb('bab6a9'),
  ground = rgb('a4a49a'),
  edge = rgb('9ba6a3');
const outline = [
  [-0.72, 0.96],
  [0.61, 0.96],
  [0.93, 0.72],
  [1, 0.29],
  [0.88, -0.69],
  [0.53, -0.95],
  [-0.66, -0.94],
  [-0.91, -0.66],
  [-1, 0.55],
];
const floors = [
  [31.51, 30.0, 25.8, 0, -0.6],
  [79, 29.8, 25.8, 0.6, -0.1],
  [142, 28.6, 24.83, 1.3, -0.6],
  [194, 27.88, 24.22, 2.16, -0.7],
  [229, 26.92, 23.7, 2.75, -0.85],
  [244, 25.7, 23.2, 3.3, -0.9],
  [259, 22.92, 20.19, 4.7, -0.72],
  [277, 14.7, 15.2, 6.3, 0.15],
  [291.6, 8.9, 10.69, 8.2, 1.4],
];
function panelPoint(i, stage, u) {
  const [y, w, d, cx, cz] = stage;
  const a = outline[i],
    b = outline[(i + 1) % outline.length];
  return [cx + w * (a[0] + (b[0] - a[0]) * u), y, cz + d * (a[1] + (b[1] - a[1]) * u)];
}
function mass(out, detail) {
  const nx = detail === 'master' ? 11 : detail === 'district' ? 6 : 2;
  const ny = detail === 'master' ? 8 : detail === 'district' ? 2 : 1;
  for (let i = 0; i < outline.length; i++) {
    const narrow = i === 1 || i === 2 || i === 4 || i === 6 || i === 8;
    const n = narrow ? Math.max(1, Math.floor(nx / 2)) : nx;
    for (let row = 0; row + 1 < floors.length; row++) {
      const a = floors[row],
        b = floors[row + 1];
      const slice = (t) => a.map((v, j) => v + (b[j] - v) * t);
      for (let k = 0; k < n; k++) {
        const u = k / n,
          U = (k + 1) / n;
        for (let j = 0; j < ny; j++) {
          const s = slice(j / ny),
            S = slice((j + 1) / ny);
          const p = panelPoint(i, s, u),
            q = panelPoint(i, s, U),
            r = panelPoint(i, S, U),
            v = panelPoint(i, S, u);
          const color = glass[(i + Math.floor(k / 3) + (row >= 6 ? 1 : 0)) % 5];
          tri(out, 'glass', p, q, r, color);
          tri(out, 'glass', p, r, v, color);
          if (detail === 'master' && !narrow && k % 5 === 0 && j % 4 === 0)
            beam(out, 'rail', p, q, 0.15, 0.12, edge);
        }
      }
      if (detail !== 'skyline') {
        const part = detail === 'master' ? [0, 0.5, 0.99] : [0, 0.99];
        const color = spines[(i + 1) % 4];
        for (const u of part)
          beam(
            out,
            'rail',
            panelPoint(i, a, u),
            panelPoint(i, b, u),
            narrow ? 0.28 : 0.39,
            0.39,
            color,
          );
      }
    }
  }
}
function crown(out, detail) {
  const low = floors.at(-1);
  const high = [303.8, 4.2, 6.1, 9.8, 2.3],
    tip = [12.733, 321.9, 4.36];
  for (let i = 0; i < outline.length; i++) {
    const a = panelPoint(i, low, 0),
      b = panelPoint(i, low, 1),
      c = panelPoint(i, high, 1),
      d = panelPoint(i, high, 0);
    tri(out, 'roof', a, b, c, spines[i % 4]);
    tri(out, 'roof', a, c, d, spines[i % 4]);
    tri(out, 'roof', d, c, tip, spines[(i + 2) % 4]);
    if (detail !== 'skyline') {
      beam(out, 'rail', a, d, 0.28, 0.32, spines[2]);
      beam(
        out,
        'rail',
        d,
        d.map((v, k) => v + (tip[k] - v) * 0.98),
        0.13,
        0.17,
        spines[2],
      );
    }
  }
  const spine = [
    [-17.8, 31.5, 25.08],
    [-17.76, 144, 24.07],
    [-17.43, 239.8, 23.15],
    [-15.05, 261, 20.28],
    [-8.3, 284, 14.8],
  ];
  for (let i = 0; i + 1 < spine.length; i++)
    beam(out, 'rail', spine[i], spine[i + 1], detail === 'skyline' ? 0.77 : 1.32, 1.41, spines[0]);
}
function base(out, detail) {
  abox(out, 'base', [-42.6, 0, -36.7], [42.6, 1.16, 37.8], ground);
  abox(out, 'wall', [-41.7, 1.16, -35.1], [40.8, 27.8, 35.21], stone);
  abox(out, 'wall', [-36.1, 27.79, -30.71], [36.3, 32, 29.76], stone);
  abox(out, 'roof', [-41.69, 27.78, -34.95], [40.51, 28.1, 35.06], edge);
  const n = detail === 'master' ? 23 : detail === 'district' ? 13 : 7;
  for (let i = 0; i < n; i++) {
    const x = -39 + (i * 78) / n,
      X = x + 78 / n;
    for (const [y, Y] of [
      [1.16, 9.68],
      [11.84, 18.69],
      [20.62, 24.57],
    ]) {
      quad4(out, 'glass', [x, y, 35.27], [X, y, 35.27], [X, Y, 35.27], [x, Y, 35.27], glass[i % 5]);
      if (detail !== 'skyline') beam(out, 'rail', [x, y, 35.31], [x, Y, 35.31], 0.17, 0.21, edge);
    }
  }
  abox(out, 'wall', [-24, 10.02, 34.97], [24, 11.23, 38.53], stone);
}
function make(out, detail) {
  base(out, detail);
  mass(out, detail);
  crown(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
