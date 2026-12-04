import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  bronze: { slot: 'wall', graph: 'metal_painted', roughness: 0.87 },
  ribbon: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.82 },
  mural: { slot: 'wall', graph: 'tile_ceramic', roughness: 0.84 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const wall = ['8f7a64', '947e67', '9a836a', '98846e'].map(rgb);
const dark = ['746858', '786c59', '7d7160', '7c6e5c'].map(rgb);
const panel = [
  'a75e4a',
  'b88551',
  '65877f',
  'a47b5c',
  'b29a66',
  '698967',
  '8f6c60',
  '777b9a',
  'a7a075',
].map(rgb);
const glass = ['647271', '5d6b68', '606b68', '677675'].map(rgb);
const stone = rgb('aaa69b'),
  coping = rgb('978e80'),
  trim = rgb('898c82');
const blocks = [
  {
    bottom: [
      [-83, 24],
      [-29, 30],
      [-20, -35],
      [-45, -57],
      [-84, -48],
    ],
    top: [
      [-81, 25, 24.1],
      [-22, 34, 26.4],
      [-18, -33, 25.2],
      [-48, -58, 23.6],
      [-84, -48, 23.4],
    ],
    index: 0,
  },
  {
    bottom: [
      [-29, 27],
      [41, 24],
      [47, -42],
      [-21, -52],
    ],
    top: [
      [-22, 25, 22.8],
      [45, 24, 25.2],
      [49, -40, 24.1],
      [-17, -48, 22.8],
    ],
    index: 1,
  },
  {
    bottom: [
      [35, 29],
      [83, 20],
      [83, -49],
      [47, -63],
      [36, -43],
    ],
    top: [
      [32, 28, 30.1],
      [87, 17, 31.8],
      [85, -52, 33.2],
      [45, -64, 31.9],
      [34, -38, 29.7],
    ],
    index: 2,
  },
];
function angularBlock(out, block, detail) {
  const n = block.bottom.length,
    bands = detail === 'master' ? 19 : detail === 'district' ? 11 : 4,
    divisions = detail === 'master' ? 8 : detail === 'district' ? 4 : 1;
  for (let edge = 0; edge < n; edge++) {
    const k = (edge + 1) % n;
    const a = block.bottom[edge],
      b = block.bottom[k],
      c = block.top[edge],
      d = block.top[k];
    const point = (u, v, offset = 0) => {
      const [X, Z] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      const [x, z, h] = c.map((v, j) => v + (d[j] - v) * u);
      const l = Math.hypot(b[1] - a[1], b[0] - a[0]);
      return [
        X + (x - X) * v - ((b[1] - a[1]) * offset) / l,
        2.2 + (h - 2.2) * v,
        Z + (z - Z) * v + ((b[0] - a[0]) * offset) / l,
      ];
    };
    for (let j = 0; j < bands; j++)
      for (let i = 0; i < divisions; i++) {
        const u = i / divisions,
          U = (i + 1) / divisions,
          t = j / bands,
          T = (j + 1) / bands;
        const p = point(u, t),
          q = point(U, t),
          r = point(U, T),
          s = point(u, T);
        const color = wall[(edge + i + j + block.index) % 4];
        tri(out, 'bronze', p, q, r, color);
        tri(out, 'bronze', p, r, s, color);
        const fascia = (j % 2 === 0 || edge === 0) && detail !== 'skyline';
        if (fascia) {
          const lower = (j + 0.12) / bands,
            upper = (j + 0.45) / bands,
            o = j % 3 === 0 ? 0.23 : 0.16;
          quad4(
            out,
            'ribbon',
            point(u, lower, o),
            point(U, lower, o),
            point(U, upper, o),
            point(u, upper, o),
            dark[(edge + j) % 4],
          );
        }
      }
  }
  const top = block.top.map(([x, z, y]) => [x, y, z]);
  const middle = top.reduce((a, b) => a.map((v, i) => v + b[i] / n), [0, 0, 0]);
  for (let i = 0; i < n; i++) tri(out, 'roof', top[i], top[(i + 1) % n], middle, coping);
}
function mural(out, detail) {
  const n = detail === 'master' ? 21 : detail === 'district' ? 11 : 5;
  const m = detail === 'master' ? 9 : detail === 'district' ? 6 : 3;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const x = -28 + (i * 39) / n,
        X = -28 + ((i + 1) * 39) / n,
        y = 12.24 + (j * 9.37) / m,
        Y = 12.24 + ((j + 1) * 9.37) / m;
      const z = 29.63 + (i % 3) * 0.035;
      const index = (i * 5 + j * 3 + Math.floor((i + j) / 5)) % panel.length;
      quad4(
        out,
        'mural',
        [x + 0.035, y + 0.035, z],
        [X - 0.035, y + 0.035, z],
        [X - 0.035, Y - 0.035, z],
        [x + 0.035, Y - 0.035, z],
        panel[index],
      );
    }
  abox(out, 'bronze', [-28.23, 11.98, 27.11], [11.22, 21.99, 29.57], wall[3]);
}
function ground(out, detail) {
  abox(out, 'stone', [-88, 0, -67], [89, 2.22, 35], stone);
  const n = detail === 'master' ? 15 : detail === 'district' ? 9 : 5;
  for (let i = 0; i < n; i++) {
    const z = 44.5 - (i * 9.5) / n;
    abox(out, 'stone', [-50, 0, z - 9.5 / n - 0.04], [52, (2.21 * (i + 1)) / n, z], stone);
  }
}
function foyer(out, detail) {
  const n = detail === 'master' ? 22 : detail === 'district' ? 12 : 5;
  const z = 34.66;
  abox(out, 'bronze', [-32, 10.09, 25.41], [35, 11.44, 37.62], wall[2]);
  for (let i = 0; i < n; i++) {
    const x = -31.5 + (i * 66.1) / n,
      X = x + 66.1 / n;
    quad4(out, 'glass', [x, 2.22, z], [X, 2.22, z], [X, 10.1, z], [x, 10.1, z], glass[i % 4]);
    if (detail !== 'skyline')
      beam(out, 'bronze', [x, 2.22, z + 0.07], [x, 10.17, z + 0.07], 0.13, 0.15, trim);
  }
}
function make(out, detail) {
  ground(out, detail);
  for (const b of blocks) angularBlock(out, b, detail);
  mural(out, detail);
  foyer(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
