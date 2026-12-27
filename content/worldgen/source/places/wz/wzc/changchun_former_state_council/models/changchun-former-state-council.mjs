import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  block: { slot: 'wall', graph: 'brick', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_glazed', roughness: 0.78 },
  under: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
};
const renderStone = ['a57760', 'ab7e62', '9c715e', 'a8775d'].map(rgb);
const roof = ['766e60', '756c61', '726b60', '70685e', '7b7368'].map(rgb);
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
    if (detail !== 'master' || i === 0) continue;
    const zf = z + (back ? -0.11 : 0.11);
    beam(out, 'frame', [left, y, zf], [left, y + h, zf], 0.12, 0.13, shadow);
  }
  if (detail !== 'master') return;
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
  const end = side < 0 ? 36 : 40;
  const x = 54.6 * side;
  abox(out, 'stone', [x - 6.8, -1.5, -end], [x + 6.8, 1.27, 46], base);
  abox(out, 'block', [x - 6.56, 1.26, 0.2 - end], [x + 6.56, 17.4, 45.8], renderStone[2]);
  abox(out, 'trim', [x - 6.82, 16.65, -end - 0.1], [x + 6.82, 17, 46.1], limestone);
  abox(out, 'roof', [x - 6.86, 17.38, -end - 0.2], [x + 6.86, 18.07, 46.2], roof[0]);
  const count = detail === 'master' ? 24 : detail === 'district' ? 13 : 7;
  for (const face of [-1, 1]) {
    const X = x + 6.58 * face;
    for (let j = 0; j < count; j++) {
      const z = 1 - end + ((j + 0.5) * (end + 44)) / count;
      if (Math.abs(z) < 7 && face !== side) continue;
      for (const y of detail === 'skyline' ? [4] : [2, 5.7, 9.4, 13.1]) {
        const h = detail === 'skyline' ? 9 : 2.6,
          w = detail === 'skyline' ? 4 : 1.17;
        quad4(
          out,
          'glass',
          [X, y, z + w * face],
          [X, y, z - w * face],
          [X, y + h, z - w * face],
          [X, y + h, z + w * face],
          glass[j % 4],
        );
      }
    }
    if (detail !== 'skyline')
      for (const y of [2, 5.7, 9.4, 13.1])
        for (const dx of [-4, 0, 4])
          rectangularBay(
            out,
            x + dx,
            y,
            face > 0 ? 45.86 : 0.14 - end,
            2.2,
            2.6,
            0,
            face < 0,
            detail,
          );
  }
}
function make(out, detail) {
  abox(out, 'stone', [-48.2, -1.5, -6.24], [48.2, 1.35, 6.24], base);
  abox(out, 'block', [-48.3, 1.34, -6.03], [48.3, 17.76, 6.03], renderStone[0]);
  abox(out, 'trim', [-48.25, 16.89, -6.21], [48.25, 17.24, 6.21], limestone);
  abox(out, 'roof', [-48.21, 17.75, -6.16], [48.21, 18.12, 6.16], roof[1]);
  for (const side of [-1, 1]) {
    wings(out, side, detail);
    const n = detail === 'master' ? 9 : detail === 'district' ? 6 : 4;
    for (let j = 0; j < n; j++)
      for (const y of detail === 'skyline' ? [3.8] : [2, 5.7, 9.4, 13.1])
        for (const face of [-1, 1])
          rectangularBay(
            out,
            side * (13.6 + ((j + 0.5) * 34) / n),
            y,
            face * 6.09,
            2.19,
            detail === 'skyline' ? 10 : 2.65,
            j,
            face < 0,
            detail,
          );
  }
  abox(out, 'stone', [-9.35, -1.5, -37.8], [9.35, 1.28, -5], base);
  abox(out, 'block', [-9.16, 1.26, -37.6], [9.16, 16.91, -5.4], renderStone[0]);
  abox(out, 'roof', [-9.38, 16.89, -37.9], [9.38, 17.78, -5.3], roof[2]);
  if (detail !== 'skyline')
    for (const side of [-1, 1])
      for (let j = 0; j < 9; j++)
        for (const y of [2, 5.7, 9.4, 13.1]) {
          const z = -35 + j * 2.72,
            X = side * 9.2;
          quad4(
            out,
            'glass',
            [X, y, z + side],
            [X, y, z - side],
            [X, y + 2.4, z - side],
            [X, y + 2.4, z + side],
            glass[j % 4],
          );
        }
  abox(out, 'stone', [-13.4, -1.5, -11], [13.4, 1.32, 9.35], base);
  abox(out, 'block', [-13.2, 1.3, -10.75], [13.2, 21.81, 9.17], renderStone[1]);
  abox(out, 'trim', [-13.53, 20.1, -11.02], [13.53, 20.62, 9.51], limestone);
  // The service road passes under the west porch, between the doors and the piers.
  abox(out, 'trim', [-11.2, 14.9, 9], [11.2, 17.2, 22], limestone);
  for (const x of [-9, -5.4, -1.8, 1.8, 5.4, 9]) {
    abox(out, 'stone', [x - 1, -1.5, 18.95], [x + 1, 1, 21], base);
    lathe(
      out,
      'trim',
      [x, 20],
      [
        [0.99, 0.95, 0.95],
        [1.62, 0.72, 0.72],
        [14.21, 0.72, 0.72],
        [15.01, 1, 1],
      ],
      detail === 'master' ? 10 : 6,
      limestone,
    );
  }
  for (let j = 0; j < 5; j++)
    rectangularBay(out, -8 + j * 4, 1.39, 9.21, 2.74, 10, j, false, detail);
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
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
