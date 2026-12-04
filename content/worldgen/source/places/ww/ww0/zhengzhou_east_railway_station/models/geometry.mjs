/** Zhengzhou East's wide city-gate roof, portal and immediate railway sheds. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.62, metallic: 0.18 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.15 },
  glass: {
    slot: 'window',
    localRef: 'palette:#546973',
    name: 'central concourse glazing',
    roughness: 0.26,
    metallic: 0.16,
  },
  concourse: {
    slot: 'wall',
    localRef: 'palette:#9a8f78',
    name: 'champagne front spandrels',
    roughness: 0.75,
    metallic: 0.09,
  },
};
const stone = [0.53, 0.53, 0.48];
const bronze = [0.55, 0.51, 0.42];
const silver = [
  [0.64, 0.67, 0.67],
  [0.68, 0.7, 0.68],
  [0.71, 0.72, 0.7],
  [0.66, 0.68, 0.66],
];
const dark = [0.33, 0.36, 0.36];
const glass = [
  [0.21, 0.3, 0.36],
  [0.24, 0.35, 0.4],
  [0.27, 0.4, 0.43],
  [0.29, 0.38, 0.41],
];
function face(out, s, q, color) {
  quad(out, s, q, normalFor(...q.slice(0, 3)), color);
}
function roofAt(x, z, delta = 0) {
  const u = x / 224,
    v = z / 211;
  return [x, 52.3 - 6.1 * u * u - 3.6 * v * v + 3.15 * Math.pow(Math.abs(u * v), 4) + delta, z];
}
function roof(out, detail) {
  const xs = detail === 'master' ? 30 : detail === 'district' ? 15 : 8;
  const strips =
    detail === 'skyline'
      ? [-211, -123, 0, 123, 211]
      : [-211, -200, -154, -83, 0, 83, 154, 200, 211];
  for (let i = 0; i < xs; i++) {
    const a = -224 + (i * 448) / xs,
      b = a + 448 / xs;
    for (let j = 0; j < strips.length - 1; j++) {
      const z = strips[j],
        end = strips[j + 1];
      face(
        out,
        'roof',
        [roofAt(a, z), roofAt(a, end), roofAt(b, end), roofAt(b, z)],
        silver[(i + j) % silver.length],
      );
      if (detail !== 'skyline')
        face(
          out,
          'roof',
          [roofAt(a, z, -1.52), roofAt(b, z, -1.52), roofAt(b, end, -1.52), roofAt(a, end, -1.52)],
          dark,
        );
    }
    for (const z of [-211, 211]) {
      const q = [roofAt(a, z, -2.9), roofAt(b, z, -2.9), roofAt(b, z, 0.06), roofAt(a, z, 0.06)];
      face(out, 'trim', z < 0 ? q.reverse() : q, silver[1]);
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 224;
    for (let j = 0; j < strips.length - 1; j++) {
      const z = strips[j],
        end = strips[j + 1];
      const q = [roofAt(x, z, -1.53), roofAt(x, end, -1.53), roofAt(x, end), roofAt(x, z)];
      face(out, 'trim', sign < 0 ? q : q.reverse(), silver[0]);
    }
  }
}
function facade(out, sign, detail) {
  const z = sign * 197.9;
  const low = 4.63,
    high = 45.03;
  const point = (x, y, d = 0) => [x, y, z + sign * d];
  const region = [
    [-213, -99, 24.0, 39.8],
    [-99, 99, 11.2, 46.6],
    [99, 213, 24.0, 39.8],
  ];
  for (const [a, b, y, top] of region) {
    const n = detail === 'master' ? 32 : detail === 'district' ? 16 : 7;
    for (let i = 0; i < n; i++) {
      const l = a + ((b - a) * i) / n,
        r = a + ((b - a) * (i + 1)) / n - 0.23;
      const q = [point(l, y), point(r, y), point(r, top), point(l, top)];
      face(
        out,
        'glass',
        sign < 0 ? q.reverse() : q,
        glass[(i + (top > 45 ? 1 : 0)) % glass.length],
      );
      if (detail === 'skyline') continue;
      const profile = [
        point(l - 0.25, y, 0.22),
        point(l + 0.24, y, 0.21),
        point(l + 0.24, top, 0.21),
        point(l - 0.25, top, 0.22),
      ];
      face(out, 'trim', sign < 0 ? profile.reverse() : profile, silver[2]);
    }
  }
  const plane = (y) => [-213, y, sign > 0 ? 197.4 : -198.42];
  const planeEnd = (y) => [213, y, sign > 0 ? 198.42 : -197.4];
  box(out, 'concourse', plane(low), planeEnd(11.1), bronze);
  for (const x of [-159, -118, 118, 159])
    box(out, 'wall', [x - 4.3, 10.41, z - 3.2], [x + 4.3, 44.1, z + 3.27], stone);
  for (const x of [-212, 102])
    box(out, 'concourse', [x, 10.99, z - 0.6], [x + 110, 24.02, z + 0.2], bronze);
  box(out, 'concourse', [-219, high, z - 2.2], [220, 46.28, z + 2.2], bronze);
  for (const y of [15, 28, 37])
    box(out, 'trim', [-202, y, z - 0.2], [202, y + 0.46, z + 0.2], dark);
  if (detail === 'skyline') return;
  for (let i = 0; i < 8; i++) {
    const a = 199 + i * 3.1,
      b = a + 3.23;
    box(
      out,
      'foundation',
      [-92, 0, sign > 0 ? a : -b],
      [93, 5.45 - i * 0.6, sign > 0 ? b : -a],
      stone,
    );
  }
}
const signPaths = [
  [
    [0.8, 8.7, 2.0, 7.1],
    [4.8, 8.7, 3.9, 7.1],
    [0.4, 6.9, 5.2, 6.9],
    [0.6, 5.0, 5.3, 5.0],
    [3.1, 7.1, 3.0, 4.7],
    [3.0, 4.7, 1.0, 1.1],
    [3.1, 4.7, 5.4, 1.4],
    [6.1, 8.8, 9.3, 8.8],
    [9.3, 8.8, 8.0, 6.4],
    [8.0, 6.4, 9.4, 4.4],
    [9.4, 4.4, 8.0, 3.7],
    [6.1, 8.8, 6.1, 0.8],
  ],
  [
    [1.0, 6.5, 0.4, 4.1],
    [2.7, 8.9, 2.5, 4.2],
    [2.5, 4.2, 1.1, 0.6],
    [4.2, 6.5, 4.7, 4.6],
    [5.7, 8.8, 5.7, 1.4],
    [7.1, 6.5, 7.6, 4.6],
    [8.8, 9.0, 8.8, 0.8],
  ],
  [
    [0.5, 8, 9.5, 8],
    [4.8, 9.2, 2.2, 5.3],
    [2.2, 5.3, 8.1, 5.3],
    [5.4, 7.8, 5.4, 0.8],
    [5.4, 0.8, 3.7, 1.2],
    [3, 4.1, 0.9, 1.5],
    [7, 4.1, 9.3, 1.9],
  ],
  [
    [0.5, 7.8, 4.2, 7.8],
    [2.1, 9.5, 2.7, 8],
    [1.2, 6.8, 1.8, 3.6],
    [3.7, 6.9, 3.1, 3],
    [0.5, 2.9, 4.2, 3.6],
    [6.4, 9.6, 6.4, 5.5],
    [6.4, 7.6, 9.2, 7.6],
    [5.2, 5.5, 8.8, 5.5],
    [5.2, 5.5, 5.2, 1],
    [8.8, 5.5, 8.8, 1],
    [5.2, 1.3, 8.8, 1.3],
  ],
];

function signboard(out) {
  for (const [i, strokes] of signPaths.entries()) {
    for (const [x, y, u, v] of strokes) {
      const left = -23 + i * 12.4;
      beam(
        out,
        'concourse',
        [left + x, 47.4 + y * 0.42, 211.12],
        [left + u, 47.4 + v * 0.42, 211.12],
        0.29,
        0.16,
        [0.56, 0.15, 0.12],
      );
    }
  }
}

function station(out, detail) {
  box(out, 'foundation', [-225, 0, -251], [225, 1.36, 251], stone);
  box(out, 'wall', [-214, 1.35, -191], [214, 11.2, 191], stone);
  box(out, 'glass', [-202, 11.18, -194], [202, 44.8, 194], glass[0]);
  const shell = (w, d, y) => [
    [-w, y, -d],
    [-w, y, d],
    [w, y, d],
    [w, y, -d],
  ];
  for (const sign of [-1, 1]) {
    const x = sign * 210.6;
    const runs = detail === 'skyline' ? 8 : 19;
    for (let i = 0; i < runs; i++) {
      const z = -189.6 + (379.2 * i) / runs;
      box(out, 'trim', [x - 1.34, 1.34, z - 0.42], [x + 1.35, 30.2, z + 0.42], dark);
    }
    const offset = (p) => p.map(([x, y, z]) => [x + sign * 197, y, z]);
    loft(out, 'roof', [offset(shell(25.5, 241, 28.1)), offset(shell(23.8, 238, 29.65))], silver[0]);
  }
  facade(out, 1, detail);
  facade(out, -1, detail);
  roof(out, detail);
  if (detail !== 'skyline') signboard(out);
}
export const buildModel = (out) => station(out, 'master');
export const buildDistrict = (out) => station(out, 'district');
export const buildSkyline = (out) => station(out, 'skyline');
