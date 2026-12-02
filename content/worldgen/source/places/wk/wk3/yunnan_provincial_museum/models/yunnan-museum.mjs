import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  skin: { slot: 'wall', graph: 'metal_perforated_square', roughness: 0.78 },
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const copper = ['a56852', 'a96c56', 'a66b56', 'a36754', 'aa6c57', 'a86952'].map(rgb);
const roof = ['9b6755', '986354', 'a2725c', 'ac755c'].map(rgb);
const shadow = ['796658', '6c5a52', '897b71'].map(rgb);
const glass = ['4c5250', '625b54', '555951'].map(rgb);
const paving = rgb('a6a09a');
const blocks = [
  {
    bottom: [
      [-51, 51],
      [-11, 51],
      [-19, 14],
      [-36, 6],
      [-51, -3],
    ],
    top: [
      [-51, 51, 31.1],
      [-17, 51, 34.2],
      [-6, 14, 29.3],
      [-33, 1, 30.2],
      [-51, -3, 29.5],
    ],
    base: 1.4,
  },
  {
    bottom: [
      [11, 51],
      [51, 51],
      [51, -3],
      [34, 1],
      [16, 14],
    ],
    top: [
      [14, 51, 32.7],
      [51, 51, 33.3],
      [51, -3, 29.6],
      [31, 0, 28.3],
      [9, 19, 29.4],
    ],
    base: 1.4,
  },
  {
    bottom: [
      [51, -3],
      [51, -51],
      [4, -51],
      [19, -19],
      [34, 1],
    ],
    top: [
      [51, -3, 29.4],
      [51, -51, 34.0],
      [6, -51, 33.1],
      [10, -15, 30.5],
      [35, 3, 29.8],
    ],
    base: 2.1,
  },
  {
    bottom: [
      [-51, -3],
      [-36, 6],
      [-21, -18],
      [-4, -51],
      [-51, -51],
    ],
    top: [
      [-51, -3, 28.8],
      [-33, 1, 27.7],
      [-14, -16, 31.4],
      [-9, -51, 32.5],
      [-51, -51, 32.8],
    ],
    base: 1.4,
  },
];
function skinPoint(block, index, u, v) {
  const next = (index + 1) % block.bottom.length;
  const [ax, az] = block.bottom[index],
    [bx, bz] = block.bottom[next];
  const [cx, cz, cy] = block.top[index],
    [dx, dz, dy] = block.top[next];
  const px = ax + (bx - ax) * u,
    pz = az + (bz - az) * u;
  const qx = cx + (dx - cx) * u,
    qz = cz + (dz - cz) * u,
    qy = cy + (dy - cy) * u;
  return [px + (qx - px) * v, block.base + (qy - block.base) * v, pz + (qz - pz) * v];
}
function foldedBlock(out, block, detail, variant) {
  const count = block.bottom.length;
  for (let edge = 0; edge < count; edge++) {
    const nx = detail === 'master' ? 10 : detail === 'district' ? 5 : 1;
    const ny = detail === 'master' ? 6 : detail === 'district' ? 4 : 1;
    const [x, z] = block.bottom[edge];
    const [xx, zz] = block.bottom[(edge + 1) % count];
    const span = Math.hypot(xx - x, zz - z);
    const lining = ([px, py, pz]) => [
      px + (0.19 * (zz - z)) / span,
      py,
      pz - (0.19 * (xx - x)) / span,
    ];
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const a = skinPoint(block, edge, i / nx, j / ny),
          b = skinPoint(block, edge, (i + 1) / nx, j / ny);
        const c = skinPoint(block, edge, (i + 1) / nx, (j + 1) / ny),
          d = skinPoint(block, edge, i / nx, (j + 1) / ny);
        const isInset = edge === 2 || edge === 3;
        const index = (i * 9 + j * 5 + edge + variant * 2) % copper.length;
        const color = isInset && j === 0 ? shadow[(i + edge) % 3] : copper[index];
        const panel = detail === 'skyline' ? 'panel' : 'skin';
        tri(out, panel, a, b, c, color);
        tri(out, panel, a, c, d, color);
        if (detail !== 'skyline') {
          const A = lining(a),
            B = lining(b),
            C = lining(c),
            D = lining(d);
          tri(out, 'panel', A, B, C, color);
          tri(out, 'panel', A, C, D, color);
        }
      }
    const bottomA = skinPoint(block, edge, 0, 0),
      bottomB = skinPoint(block, edge, 1, 0);
    const lower = bottomA.map((v, k) => (v + bottomB[k]) * 0.5);
    const mid = block.bottom.reduce((a, p) => [a[0] + p[0] / count, a[1] + p[1] / count], [0, 0]);
    const inside = [mid[0], lower[1], mid[1]];
    tri(out, 'edge', bottomB, bottomA, inside, shadow[1]);
    if (detail === 'master')
      beam(
        out,
        'edge',
        skinPoint(block, edge, 0, 0.07),
        skinPoint(block, edge, 1, 0.07),
        0.22,
        0.19,
        shadow[0],
      );
  }
  const vertices = block.top.map(([x, z, y]) => [x, y, z]);
  const center = vertices.reduce((a, p) => a.map((v, k) => v + p[k] / count), [0, 0, 0]);
  for (let i = 0; i < count; i++)
    tri(out, 'roof', center, vertices[i], vertices[(i + 1) % count], roof[(variant + i) % 4]);
}
function foyer(out, detail) {
  const uv = [
    [-14, 33],
    [-16, 13],
    [-8, 0],
    [8, 0],
    [18, 13],
    [14, 33],
  ];
  const depth = detail === 'master' ? 9 : 4;
  for (let i = 0; i < uv.length - 1; i++) {
    const [x, z] = uv[i],
      [xx, zz] = uv[i + 1];
    for (let j = 0; j < depth; j++) {
      const t = j / depth,
        s = (j + 1) / depth;
      const a = x + (xx - x) * t,
        b = z + (zz - z) * t,
        c = x + (xx - x) * s,
        d = z + (zz - z) * s;
      quad4(out, 'glass', [a, 1.4, b], [c, 1.4, d], [c, 17, d], [a, 17, b], glass[(i + j) % 3]);
      if (detail !== 'skyline') beam(out, 'edge', [a, 1.4, b], [a, 17, b], 0.16, 0.16, shadow[2]);
    }
  }
  abox(out, 'edge', [-14, 17, 3], [15, 19, 31], shadow[2]);
  abox(out, 'floor', [-11, 0, 27], [11, 1.45, 42], paving);
}
function make(out, detail) {
  abox(out, 'floor', [-52, 0, -52], [52, 1.4, 52], paving);
  for (let i = 0; i < blocks.length; i++) foldedBlock(out, blocks[i], detail, i);
  foyer(out, detail);
  for (let i = 0; i < 5; i++) {
    const z = 55 - i * 1.28;
    abox(out, 'floor', [-18, 0, z - 1.36], [18, 0.23 + i * 0.23, z], paving);
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
