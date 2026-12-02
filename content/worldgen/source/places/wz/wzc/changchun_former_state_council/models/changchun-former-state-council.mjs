import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  block: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_glazed', roughness: 0.78 },
  under: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
};
const renderStone = ['b9ad99', 'beb09b', 'c0b4a2', 'c1b3a0'].map(rgb);
const roof = ['687468', '6e796b', '647366', '687667', '6c7a6b'].map(rgb);
const limestone = rgb('c8beab'),
  base = rgb('a8a394'),
  under = rgb('656958');
const glass = ['66716d', '68736f', '64706d', '616e67'].map(rgb),
  shadow = rgb('8a8679');
function tiledCap(out, x, z, w, d, y, h, detail, tower) {
  const nx = detail === 'master' ? 9 : detail === 'district' ? 6 : 3;
  const nz = detail === 'master' ? 6 : detail === 'district' ? 3 : 1;
  function at(side, u, t, offset = 0) {
    const W = w * (1 - t * 0.36),
      D = d * (1 - (tower ? 0.91 : 0.96) * t);
    const corners = [
      [-W, D],
      [W, D],
      [W, -D],
      [-W, -D],
    ];
    const p = corners[side],
      q = corners[(side + 1) % 4];
    return [
      x + p[0] + u * (q[0] - p[0]),
      y + h * Math.pow(t, 1.82) + 0.48 * (1 - t) * Math.pow(Math.abs(2 * u - 1), 3) + offset,
      z + p[1] + u * (q[1] - p[1]),
    ];
  }
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const u = i / nx,
          U = (i + 1) / nx,
          s = j / nz,
          S = (j + 1) / nz;
        const a = at(k, u, s),
          b = at(k, U, s),
          c = at(k, U, S),
          d = at(k, u, S);
        const A = at(k, u, s, -0.45),
          B = at(k, U, s, -0.45),
          C = at(k, U, S, -0.45),
          D = at(k, u, S, -0.45);
        const color = roof[(i + k) % 5];
        tri(out, 'roof', a, b, c, color);
        tri(out, 'roof', a, c, d, color);
        tri(out, 'under', A, C, B, under);
        tri(out, 'under', A, D, C, under);
        if (j === 0) quad4(out, 'roof', b, a, A, B, roof[2]);
      }
  const W = w * 0.648,
    D = d * (tower ? 0.099 : 0.045);
  abox(out, 'roof', [x - W, y + h - 0.05, z - D], [x + W, y + h + 0.42, z + D], roof[2]);
}
function rectangularBay(out, cx, y, z, w, h, index, back, detail) {
  const n = detail === 'master' ? 4 : detail === 'district' ? 2 : 1;
  const span = w / n;
  for (let i = 0; i < n; i++) {
    const left = cx - w / 2 + i * span,
      right = left + span;
    const a = [left, y, z],
      b = [right, y, z],
      c = [right, y + h, z],
      d = [left, y + h, z];
    if (back) quad4(out, 'glass', b, a, d, c, glass[(index + i) % 4]);
    else quad4(out, 'glass', a, b, c, d, glass[(index + i) % 4]);
    if (detail === 'skyline' || i === 0) continue;
    const zf = z + (back ? -0.11 : 0.11);
    beam(out, 'frame', [left, y, zf], [left, y + h, zf], 0.12, 0.13, shadow);
  }
  if (detail === 'skyline') return;
  const zz = z + (back ? -0.14 : 0.14);
  beam(
    out,
    'trim',
    [cx - w / 2 - 0.31, y - 0.14, zz],
    [cx + w / 2 + 0.31, y - 0.14, zz],
    0.28,
    0.25,
    limestone,
  );
}
function wings(out, side, detail) {
  const center = side * 42,
    min = center - 22.3,
    max = center + 22.3;
  abox(out, 'block', [min, 1.35, -27.25], [max, 17.74, 17.35], renderStone[side < 0 ? 0 : 2]);
  abox(out, 'trim', [min - 0.22, 15.96, -27.47], [max + 0.22, 16.31, 17.63], limestone);
  const end = side * 62.1;
  abox(out, 'block', [end - 10.5, 1.35, -20.5], [end + 10.5, 19.4, 20.1], renderStone[2]);
  abox(out, 'trim', [end - 10.85, 18.71, -20.8], [end + 10.85, 19.14, 20.46], limestone);
  tiledCap(out, end, -0.32, 11.06, 21.45, 19.39, 3.25, detail, false);
  abox(out, 'roof', [min, 17.73, -27.24], [max, 18.27, 17.37], roof[2]);
  const n = detail === 'master' ? 10 : detail === 'district' ? 6 : 4;
  for (let i = 0; i < n; i++) {
    const x = min + ((i + 0.5) * (max - min)) / n;
    const z = Math.abs(x - end) < 10.5 ? 20.16 : 17.41;
    for (const [y, h] of [
      [3.06, 4.06],
      [9.41, 4.64],
    ])
      rectangularBay(out, x, y, z, 2.21, h, i, false, detail);
    rectangularBay(out, x, 8.72, -27.31, 2.07, 4.5, i, true, detail);
  }
}
function center(out, detail) {
  abox(out, 'block', [-24.1, 1.35, -31.2], [24.1, 21.8, 18.9], renderStone[1]);
  abox(out, 'trim', [-24.63, 19.87, -31.49], [24.63, 20.49, 19.21], limestone);
  abox(out, 'block', [-13.08, 21.8, -14.61], [13.08, 28.24, 11.34], renderStone[2]);
  abox(out, 'trim', [-14.25, 27.11, -15.18], [14.25, 28.06, 11.95], limestone);
  tiledCap(out, 0, -1.25, 14.9, 14.58, 27.95, 4.52, detail, true);
  abox(out, 'block', [-8.45, 31.01, -9.7], [8.45, 37.67, 7.02], renderStone[1]);
  abox(out, 'trim', [-8.91, 36.8, -10.03], [8.91, 37.24, 7.44], limestone);
  tiledCap(out, 0, -1.25, 10.28, 10.24, 37.35, 7.8, detail, true);
  for (let i = 0; i < 5; i++) {
    const x = -9.4 + i * 4.7;
    rectangularBay(out, x, 23.35, 11.39, 2.08, 3.34, i, false, detail);
    if (i > 0 && i < 4) rectangularBay(out, x, 32.3, 7.09, 1.78, 3.35, i, false, detail);
  }
  abox(out, 'trim', [-19.7, 16.45, 18.04], [19.7, 19.86, 27.03], limestone);
  abox(out, 'stone', [-20.3, 0, 19.1], [20.3, 1.35, 27.4], base);
  for (let i = 0; i < 8; i++)
    abox(
      out,
      'stone',
      [-19.1, 0, 27.2 + i * 0.58],
      [19.1, 1.34 - i * 0.16, 27.82 + i * 0.58],
      base,
    );
  for (const x of [-16, -9.6, -3.2, 3.2, 9.6, 16]) {
    const seg = detail === 'master' ? 12 : detail === 'district' ? 8 : 6;
    lathe(
      out,
      'trim',
      [x, 24.1],
      [
        [1.35, 1.19, 1.19],
        [2.3, 0.91, 0.91],
        [15.43, 0.84, 0.84],
        [16.35, 1.19, 1.19],
      ],
      seg,
      limestone,
    );
  }
  for (let i = 0; i < 5; i++)
    rectangularBay(out, -12.8 + 6.4 * i, 1.39, 18.96, 3.9, 11.7, i, false, detail);
}
function make(out, detail) {
  abox(out, 'stone', [-73, 0, -31.35], [73, 1.35, 25.4], base);
  for (const side of [-1, 1]) wings(out, side, detail);
  center(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
