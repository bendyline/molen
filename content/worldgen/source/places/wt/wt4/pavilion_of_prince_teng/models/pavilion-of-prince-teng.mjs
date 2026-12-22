import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  terrace: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  base: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.93 },
  frame: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.87 },
  soffit: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'tile_glazed', roughness: 0.78 },
  raised: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.31 },
};
const stone = rgb('b1aca0'),
  postStone = rgb('c3bcae'),
  backing = rgb('969286');
const lacquer = ['9e6356', 'a06b5b', '905e51', 'a16755'].map(rgb);
const green = ['637b68', '687e6a', '6b826d', '68836d', '6f836d'].map(rgb);
const olive = rgb('a09d78'),
  umber = rgb('716451'),
  inside = rgb('665e53'),
  glazing = rgb('78675d');
function point(w, d, x, z, y, rise, side, u, v) {
  const half = w * (1 - v * 0.46),
    depth = d * (1 - v * 0.94);
  const corners = [
    [-half, depth],
    [half, depth],
    [half, -depth],
    [-half, -depth],
  ];
  const a = corners[side],
    b = corners[(side + 1) % 4];
  return [
    x + a[0] + u * (b[0] - a[0]),
    y + rise * Math.pow(v, 2.0) + 1.12 * Math.pow(Math.abs(2 * u - 1), 4) * (1 - v),
    z + a[1] + u * (b[1] - a[1]),
  ];
}
function roof(out, x, z, w, d, y, rise, detail) {
  const sections = detail === 'master' ? 8 : detail === 'district' ? 4 : 2;
  const steps = detail === 'master' ? 5 : detail === 'district' ? 2 : 1;
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < sections; i++)
      for (let j = 0; j < steps; j++) {
        const u = i / sections,
          U = (i + 1) / sections,
          v = j / steps,
          V = (j + 1) / steps;
        const at = (u, v, h = 0) => point(w, d, x, z, y + h, rise, side, u, v);
        const a = at(u, v),
          b = at(U, v),
          c = at(U, V),
          e = at(u, V);
        const color = green[(i + side) % 5];
        tri(out, 'roof', a, b, c, color);
        tri(out, 'roof', a, c, e, color);
        if (detail !== 'skyline' || j === 0) {
          const A = at(u, v, -0.47),
            B = at(U, v, -0.47),
            C = at(U, V, -0.47),
            E = at(u, V, -0.47);
          tri(out, 'soffit', A, C, B, umber);
          tri(out, 'soffit', A, E, C, umber);
          if (j === 0) quad4(out, 'raised', b, a, A, B, green[(i + 1) % 5]);
        }
        if (detail === 'master' && j === 0) beam(out, 'raised', a, b, 0.28, 0.37, green[1]);
      }
  const alt = y + rise,
    w2 = w * 0.541,
    d2 = d * 0.063;
  abox(out, 'raised', [x - w2, alt - 0.14, z - d2], [x + w2, alt + 0.24, z + d2], olive);
  if (detail === 'master') {
    for (const k of [-1, 1]) {
      tri(
        out,
        'raised',
        [x + k * w2, alt - 0.13, z - 0.24],
        [x + k * (w2 + 0.78), alt - 0.13, z],
        [x + k * w2, alt + 0.64, z + 0.03],
        olive,
      );
    }
  }
}
function gallery(out, x, z, w, d, lower, upper, detail) {
  abox(out, 'frame', [x - w, lower, z - d], [x + w, lower + 0.48, z + d], lacquer[2]);
  abox(
    out,
    'frame',
    [x - w * 0.79, lower + 0.48, z - d * 0.73],
    [x + w * 0.79, upper, z + d * 0.73],
    lacquer[1],
  );
  if (detail === 'skyline') return;
  const pattern = detail === 'master' ? 8 : 4;
  for (const side of [-1, 1]) {
    for (let i = 0; i <= pattern; i++) {
      const X = x - w * 0.94 + (i * w * 1.88) / pattern,
        Z = z + side * d * 0.86;
      beam(out, 'frame', [X, lower + 0.4, Z], [X, upper + 0.12, Z], 0.64, 0.58, lacquer[i % 4]);
      if (i === pattern || detail === 'skyline') continue;
      const n = X + (w * 1.88) / pattern;
      const zGlass = z + side * d * 0.742,
        y = lower + 1.45,
        Y = upper - 1.03;
      const a = [X + 0.24, y, zGlass],
        b = [n - 0.2, y, zGlass],
        c = [n - 0.2, Y, zGlass],
        e = [X + 0.24, Y, zGlass];
      if (side > 0) quad4(out, 'glass', a, b, c, e, i % 3 === 0 ? inside : glazing);
      else quad4(out, 'glass', b, a, e, c, i % 3 === 0 ? inside : glazing);
    }
    if (detail !== 'skyline') {
      const Z = z + side * d * 0.96,
        yf = lower + 1.28;
      beam(out, 'frame', [x - w, yf, Z], [x + w, yf, Z], 0.22, 0.29, lacquer[0]);
    }
  }
}
function wings(out, x, detail) {
  gallery(out, x, -3.1, 10.8, 10.3, 12, 17.66, detail);
  roof(out, x, -3.1, 13.4, 13.4, 17.2, 6.05, detail);
  if (detail !== 'skyline') {
    const side = x > 0 ? -1 : 1,
      start = x + 10.5 * side,
      end = x + 22.3 * side;
    abox(
      out,
      'frame',
      [Math.min(start, end), 12, -5.2],
      [Math.max(start, end), 12.43, 5.9],
      lacquer[1],
    );
    const top = 15.33;
    const shadeX = (start + end) / 2;
    roof(out, shadeX, 0.35, Math.abs(start - end) * 0.52, 5.9, top, 2.2, detail);
    for (const at of [start, end])
      beam(out, 'frame', [at, 12.4, 4.65], [at, top, 4.65], 0.55, 0.5, lacquer[0]);
  }
}
function make(out, detail) {
  abox(out, 'terrace', [-49, 0, -28], [49, 3.8, 23], stone);
  abox(out, 'base', [-44.7, 3.8, -26.4], [44.7, 10.85, 20.1], backing);
  abox(out, 'terrace', [-47, 10.8, -27], [47, 12, 21.75], stone);
  const steps = detail === 'master' ? 33 : detail === 'district' ? 17 : 8;
  for (let i = 0; i < steps; i++) {
    const z = 51 - (i * 29.7) / steps,
      y = (12 * (i + 1)) / steps;
    abox(
      out,
      'terrace',
      [-16.1, 0, z - 29.7 / steps - 0.1],
      [16.1, y, z],
      i % 5 === 0 ? postStone : stone,
    );
  }
  for (const side of [-1, 1]) {
    beam(
      out,
      'terrace',
      [side * 16.6, 0.35, 51],
      [side * 16.6, 12.24, 21.4],
      0.89,
      0.62,
      postStone,
    );
    if (detail !== 'skyline') {
      for (let i = 0; i < 11; i++) {
        const x = side * (17.3 + i * 2.38);
        abox(out, 'terrace', [x - 0.12, 12, 21.23], [x + 0.12, 13.15, 21.58], postStone);
      }
      beam(
        out,
        'terrace',
        [side * 17.3, 13.07, 21.43],
        [side * 41.13, 13.07, 21.43],
        0.33,
        0.23,
        postStone,
      );
    }
  }
  for (const x of [-32, 32]) wings(out, x, detail);
  const decks = [
    [17.85, 14.75, 12, 20.75, 22.15, 17.68, 4.1],
    [14.9, 12.45, 19.53, 27.18, 19.1, 15.75, 4.35],
    [13.45, 11.46, 25.64, 34.19, 16.9, 14.19, 3.86],
    [10.9, 9.4, 32.69, 41.83, 14.65, 12.3, 4.32],
    [9.01, 8.01, 40.06, 48.87, 12.7, 10.6, 4.1],
    [7.6, 6.3, 47.32, 52.08, 10.7, 8.64, 4.55],
  ];
  for (const [w, d, lower, upper, rw, rd, h] of decks) {
    gallery(out, 0, -2.1, w, d, lower, upper, detail);
    roof(out, 0, -2.17, rw, rd, upper - 0.58, h, detail);
  }
  const c = [0, 56.05, -2.17];
  beam(out, 'raised', c, [0, 57.48, -2.17], 0.2, 0.19, olive);
  abox(out, 'raised', [-0.08, 57.26, -2.24], [0.08, 57.5, -2.1], olive);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => make(out, 'skyline'));
