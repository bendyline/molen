import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  glaze: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
  cladding: { slot: 'wall', graph: 'metal_painted', roughness: 0.85 },
  raised: { slot: 'trim', graph: 'stone_limestone', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
};
const glass = ['697978', '657675', '6d7f7b', '627375', '717e7d'].map(rgb);
const rust = ['9f6254', 'a36c5b', 'ab7160', 'a06859'].map(rgb);
const zinc = ['a1a69e', 'a8aba2', 'a3a7a1', 'adb0a7'].map(rgb);
const gray = rgb('aaa79b'),
  limestone = rgb('bab1a0'),
  trim = rgb('96998d');
const halls = [
  [-48, -23, 37, 31, 22.7],
  [49, 23, 31.5, 27.6, 28.2],
];
function point(x, z, a, rx, rz, y, f = 1) {
  return [x + rx * f * Math.cos(a), y, z + rz * f * Math.sin(a)];
}
function circularHall(out, hall, index, detail) {
  const [x, z, rx, rz, Y] = hall;
  const n = detail === 'master' ? 84 : detail === 'district' ? 43 : 18;
  lathe(
    out,
    'foundation',
    [x, z],
    [
      [0, rx * 1.015, rz * 1.015],
      [1.16, rx * 1.015, rz * 1.015],
      [1.75, rx, rz],
    ],
    Math.ceil(n / 2),
    gray,
  );
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    const p = (a, y, r = 1) => point(x, z, a, rx, rz, y, r);
    const lower = 3.71 + 1.6 * Math.cos(a + index),
      upper = 3.71 + 1.6 * Math.cos(b + index);
    const T = Y + 0.92 * Math.sin(a + index * 0.9),
      t = Y + 0.92 * Math.sin(b + index * 0.9);
    const a0 = p(a, 1.7),
      b0 = p(b, 1.7);
    const c = p(b, upper + 8.41),
      d = p(a, lower + 8.41);
    const facing = (Math.sin(a) > -0.6 || index === 0) && detail !== 'skyline';
    const slot = facing ? 'glaze' : 'cladding';
    quad4(out, slot, a0, d, c, b0, facing ? glass[i % 5] : index ? rust[i % 4] : zinc[i % 4]);
    const u = p(a, T, 1.034),
      v = p(b, t, 1.034);
    quad4(out, 'cladding', d, u, v, c, index ? rust[i % 4] : zinc[i % 4]);
    const topA = p(a, T + 0.42, 1.034),
      topB = p(b, t + 0.42, 1.034);
    quad4(out, 'roof', u, topA, topB, v, zinc[i % 4]);
    tri(out, 'roof', [x, Y + 0.21, z], topB, topA, zinc[(index + i) % 4]);
    if (detail !== 'skyline') {
      const P = p(a, 1.75, 1.006),
        Q = p(a, lower + 8.41, 1.006);
      beam(out, 'cladding', P, Q, 0.14, 0.16, index ? rust[0] : trim);
      if (detail === 'master')
        beam(
          out,
          'raised',
          p(a, lower + 4.2, 1.009),
          p(b, upper + 4.2, 1.009),
          0.14,
          0.15,
          limestone,
        );
    }
  }
}
function curve(t) {
  const m = 1 - t;
  const points = [
    [-48, -23],
    [-15, 66],
    [27, -63],
    [49, 23],
  ];
  return [
    m * m * m * points[0][0] +
      3 * m * m * t * points[1][0] +
      3 * m * t * t * points[2][0] +
      t * t * t * points[3][0],
    m * m * m * points[0][1] +
      3 * m * m * t * points[1][1] +
      3 * m * t * t * points[2][1] +
      t * t * t * points[3][1],
  ];
}
function connector(out, detail) {
  const n = detail === 'master' ? 32 : detail === 'district' ? 16 : 8;
  function edge(t, side, y) {
    const [x, z] = curve(t),
      [X, Z] = curve(Math.min(1, t + 0.001)),
      [x0, z0] = curve(Math.max(0, t - 0.001));
    const dx = X - x0,
      dz = Z - z0,
      l = Math.hypot(dx, dz);
    return [x + (side * 12 * dz) / l, y, z - (side * 12 * dx) / l];
  }
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const topA = 16.4 + 4.72 * a,
      topB = 16.4 + 4.72 * b;
    const P = edge(a, -1, 1.68),
      Q = edge(b, -1, 1.68),
      R = edge(b, 1, 1.68),
      S = edge(a, 1, 1.68);
    quad4(out, 'foundation', P, Q, R, S, gray);
    const p = edge(a, -1, topA),
      q = edge(b, -1, topB),
      r = edge(b, 1, topB),
      s = edge(a, 1, topA);
    quad4(out, 'roof', p, q, r, s, zinc[i % 4]);
    quad4(out, 'glaze', P, Q, q, p, glass[i % 5]);
    quad4(out, 'glaze', R, S, s, r, glass[(i + 1) % 5]);
    if (detail !== 'skyline') {
      beam(out, 'raised', p, q, 0.2, 0.21, limestone);
      beam(out, 'raised', s, r, 0.2, 0.21, limestone);
      beam(out, 'cladding', Q, q, 0.15, 0.18, trim);
      beam(out, 'cladding', R, r, 0.15, 0.18, trim);
    }
  }
}
function make(out, detail) {
  for (let i = 0; i < halls.length; i++) circularHall(out, halls[i], i, detail);
  connector(out, detail);
  abox(out, 'foundation', [16.3, 0, 35.5], [76.8, 1.69, 58.6], gray);
  for (let i = 0; i < 6; i++)
    abox(
      out,
      'foundation',
      [17.4, 0, 57.9 + i * 0.74],
      [75.9, 1.63 - i * 0.259, 58.7 + i * 0.74],
      gray,
    );
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
