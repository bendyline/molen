import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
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
const rust = ['b77a5e', 'bc8065', 'b87459', 'be8064'].map(rgb);
const zinc = ['c4a894', 'ccb19b', 'cfac95', 'cfbaab'].map(rgb);
const gray = rgb('aaa79b'),
  limestone = rgb('bab1a0'),
  trim = rgb('96998d');
const halls = [
  [18.5, -65, 24, 24, 20],
  [-1, 48, 41, 40.5, 28],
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
      [-4, rx * 1.015, rz * 1.015],
      [index ? 1.16 : 4.26, rx * 1.015, rz * 1.015],
      [index ? 1.75 : 5.1, rx, rz],
    ],
    n,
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
    const a0 = p(a, index ? 1.7 : 5),
      b0 = p(b, index ? 1.7 : 5);
    const c = p(b, upper + 8.41),
      d = p(a, lower + 8.41);
    const facing = (Math.sin(a) > -0.6 || index === 0) && detail !== 'skyline';
    const slot = facing ? 'glaze' : 'cladding';
    quad4(out, slot, a0, d, c, b0, facing ? glass[i % 5] : index ? rust[i % 4] : zinc[i % 4]);
    const u = p(a, T, 1.034),
      v = p(b, t, 1.034);
    quad4(out, 'cladding', d, u, v, c, index ? rust[i % 4] : zinc[i % 4]);
    if (detail === 'skyline') quad4(out, 'cladding', c, v, u, d, gray);
    const topA = p(a, T + 0.42, 1.034),
      topB = p(b, t + 0.42, 1.034);
    quad4(out, 'roof', u, topA, topB, v, zinc[i % 4]);
    if (detail === 'skyline') quad4(out, 'roof', v, topB, topA, u, gray);
    tri(out, 'roof', [x, Y + 0.21, z], topB, topA, zinc[(index + i) % 4]);
    if (detail !== 'skyline') {
      const P = p(a, index ? 1.75 : 5.1, 1.006),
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
  return [1 + 27 * t, -65 + 98 * t];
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
    return [x + (side * 8 * dz) / l, y === 1.68 ? 5.03 - 3.35 * t : y, z - (side * 8 * dx) / l];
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
    const floor = (q) => [q[0], -4, q[2]];
    quad4(out, 'foundation', floor(S), floor(R), floor(Q), floor(P), gray);
    quad4(out, 'foundation', floor(P), floor(Q), Q, P, gray);
    quad4(out, 'foundation', floor(R), floor(S), S, R, gray);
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
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
