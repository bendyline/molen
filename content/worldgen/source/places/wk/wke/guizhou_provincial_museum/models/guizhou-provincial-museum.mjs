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
const wall = ['654b47', '6c5351', '694d4b', '705451'].map(rgb);
const dark = ['a9998f', '9e8c86', '997e72', 'a48d86'].map(rgb);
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
// Relative to the center of OSM way 671094641. The split between the
// folded wings and central hall is an estimate.
const blocks = [
  {
    index: 0,
    bottom: [
      [-54, 55],
      [-21, 33],
      [-17, -46],
      [-34, -49],
      [-33, -15],
    ],
    top: [
      [-55.5, 56, 29],
      [-21, 34, 27],
      [-17, -48, 28],
      [-34.6, -49.5, 29],
      [-34, -15, 29],
    ],
  },
  {
    index: 1,
    bottom: [
      [-22, 33],
      [26, 35],
      [29, -43],
      [-18, -46],
    ],
    top: [
      [-22, 33.5, 25],
      [26, 36, 25],
      [29, -44, 25],
      [-18, -48, 25],
    ],
  },
  {
    index: 2,
    bottom: [
      [26, 51],
      [47, 54],
      [53, -15],
      [47, -17],
      [55, -55],
      [27, -43],
      [25, 36],
    ],
    top: [
      [25.7, 51.1, 30],
      [48.4, 55.1, 30],
      [53.7, -15.7, 30],
      [47.3, -17.5, 30],
      [55.6, -55.9, 30],
      [26.2, -43.9, 30],
      [25, 37, 30],
    ],
  },
];
function angularBlock(out, block, detail) {
  const n = block.bottom.length,
    bands = detail === 'master' ? 25 : detail === 'district' ? 12 : 4,
    divisions = detail === 'master' || block.index === 1 ? 6 : detail === 'district' ? 4 : 1;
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
        const accent = block.index === 1 && edge === 0 && (u < 0.13 || U > 0.87);
        const color = accent
          ? panel[(i * 7 + j + Math.floor(j / 3)) % panel.length]
          : wall[(edge + i + j + block.index) % 4];
        tri(out, accent ? 'mural' : 'bronze', p, q, r, color);
        tri(out, accent ? 'mural' : 'bronze', p, r, s, color);
        const fascia = !accent && detail !== 'skyline';
        if (fascia) {
          const lower = (j + 0.12) / bands,
            upper = (j + 0.26) / bands,
            o = j % 3 === 0 ? 0.12 : 0.11;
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
function ground(out, detail) {
  // The base fills the height difference between the eastern terrace and
  // the lower western service street. Keep all three folds supported.
  for (const block of blocks) {
    const top = block.bottom.map(([x, z]) => [x, 2.21 + block.index * 0.003, z]);
    const center = top.reduce((v, p) => v.map((a, i) => a + p[i] / top.length), [0, 0, 0]);
    for (let i = 0; i < top.length; i++) {
      let a = top[i],
        b = top[(i + 1) % top.length];
      const low = ([x, , z]) => [x, -9, z];
      quad4(out, 'stone', low(a), low(b), b, a, stone);
      tri(out, 'stone', a, b, center, stone);
    }
  }
  const n = detail === 'master' ? 18 : detail === 'district' ? 9 : 4;
  for (let i = 0; i < n; i++) {
    const z = 47 - (i * 9) / n;
    abox(out, 'stone', [-15, -3, z - 9 / n - 0.03], [15, 0.4 + (1.86 * (i + 1)) / n, z], stone);
  }
}
function foyer(out, detail) {
  const n = detail === 'master' ? 23 : detail === 'district' ? 12 : 5;
  abox(out, 'stone', [-17, -3, 32], [18, 2.26, 38.05], stone);
  abox(out, 'bronze', [-17, 8.89, 32.6], [18, 9.56, 38.65], wall[1]);
  for (let i = 0; i < n; i++) {
    const x = -17 + (35 * i) / n,
      X = x + 35 / n;
    quad4(
      out,
      'glass',
      [x, 2.22, 37.7],
      [X, 2.22, 37.7],
      [X, 8.92, 37.7],
      [x, 8.92, 37.7],
      glass[i % 4],
    );
    if (detail !== 'skyline')
      beam(out, 'bronze', [x, 2.21, 37.76], [x, 8.93, 37.76], 0.14, 0.16, trim);
  }
  for (const x of [-17, 18]) {
    const z = x < 0 ? 32 : 35;
    const a = [x, 2.2, z],
      b = [x, 2.2, 37.7],
      c = [x, 8.95, 37.7],
      d = [x, 8.95, z];
    if (x < 0) quad4(out, 'glass', a, b, c, d, glass[1]);
    else quad4(out, 'glass', d, c, b, a, glass[2]);
  }
}
function make(out, detail) {
  ground(out, detail);
  for (const b of blocks) angularBlock(out, b, detail);

  foyer(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
