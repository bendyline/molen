import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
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
  [-0.8, 1],
  [0.8, 1],
  [1, 0.8],
  [1, -0.8],
  [0.8, -1],
  [-0.8, -1],
  [-1, -0.8],
  [-1, 0.8],
];
const floors = [
  [31.5, 24, 24],
  [88, 24, 24],
  [145, 24, 24],
  [202, 24, 24],
  [250, 23.8, 23.8],
  [267, 23, 23],
  [280, 20, 20],
  [292, 15.8, 15.8],
  [305, 8, 8],
].map((v) => [...v, 0, 0]);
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
    const narrow = i % 2 === 1;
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
        }
      }
      if (detail !== 'skyline') {
        const part = detail === 'master' ? [0, 0.25, 0.75] : [0];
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
  const high = [313, 4, 4, 0, 0],
    tip = [0, 321.9, 0];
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
  for (let i = 0; i < outline.length; i += 2)
    for (let j = 1; j < floors.length; j++)
      beam(
        out,
        'rail',
        panelPoint(i, floors[j - 1], 0.5),
        panelPoint(i, floors[j], 0.5),
        1.32,
        1.46,
        spines[0],
      );
}
function base(out, detail) {
  abox(out, 'base', [-25, -6, -34], [29, 6, 34], ground);
  abox(out, 'wall', [-24.8, 6, -33.8], [28.8, 31, 33.8], stone);
  abox(out, 'roof', [-25, 31, -34], [29, 31.5, 34], edge);
  const n = detail === 'master' ? 18 : detail === 'district' ? 8 : 1;
  for (const [y, Y] of [
    [6, 13],
    [15, 21],
    [23, 29],
  ])
    for (let i = 0; i < n; i++) {
      const x = -24 + (52 * i) / n,
        X = -24 + (52 * (i + 1)) / n;
      quad4(out, 'glass', [x, y, 33.85], [X, y, 33.85], [X, Y, 33.85], [x, Y, 33.85], glass[i % 5]);
      if (detail !== 'skyline') beam(out, 'rail', [x, y, 33.85], [x, Y, 33.85], 0.18, 0.2, edge);
    }
}
function make(out, detail) {
  base(out, detail);
  mass(out, detail);
  crown(out, detail);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
