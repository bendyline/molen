import {
  beam,
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'roof', graph: 'metal_painted', roughness: 0.77 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  masonry: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  ground: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const s = (1 + Math.sqrt(5)) / 2;
const vertices = [
  [-1, s, 0],
  [1, s, 0],
  [-1, -s, 0],
  [1, -s, 0],
  [0, -1, s],
  [0, 1, s],
  [0, -1, -s],
  [0, 1, -s],
  [s, 0, -1],
  [s, 0, 1],
  [-s, 0, -1],
  [-s, 0, 1],
];
const faces = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];
const sphereColor = ['b1b6b4', 'b9beba', 'b5bcb8', 'b1b8b7', 'b9bfbb', 'b2bbba'].map(rgb);
const red = ['a37365', 'a2695a', 'a67061', 'a86e5d'].map(rgb);
const glass = ['647779', '697a7b', '667577', '617376', '6d7c7b'].map(rgb);
const truss = rgb('c7c9c1'),
  metal = rgb('a8b0ae'),
  concrete = rgb('aaa99f'),
  pale = rgb('c5c1b0');
function dome(out, detail) {
  const n = detail === 'master' ? 5 : detail === 'district' ? 3 : 2,
    origin = [-3.08, 24.5, 0.28],
    radius = 17.72;
  const edges = new Map();
  const key = (p) => p.map((v) => Math.round(v * 1000)).join('/');
  function edge(a, b) {
    const A = key(a),
      B = key(b),
      k = A < B ? A + ';' + B : B + ';' + A;
    if (!edges.has(k)) edges.set(k, [a, b]);
  }
  function patch(a, b, c, color) {
    if (Math.max(a[1], b[1], c[1]) < 9.27) return;
    const u = b.map((v, i) => v - a[i]),
      v = c.map((v, i) => v - a[i]);
    const norm = cross(u, v);
    const outward = a.reduce((sum, p, i) => sum + (p - origin[i]) * norm[i], 0) > 0;
    if (outward) tri(out, 'panel', a, b, c, color);
    else tri(out, 'panel', a, c, b, color);
    if (detail === 'skyline') return;
    edge(a, b);
    edge(b, c);
    edge(c, a);
  }
  for (let fi = 0; fi < faces.length; fi++) {
    const [a, b, c] = faces[fi].map((x) => vertices[x]);
    const at = (u, v) => {
      const f = u / n,
        g = v / n;
      const v0 = normalize(a.map((x, i) => x + (b[i] - x) * f + (c[i] - x) * g));
      return v0.map((x, i) => origin[i] + radius * x);
    };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n - i; j++) {
        const color = sphereColor[(fi * 3 + i * 2 + j) % 6];
        patch(at(i, j), at(i + 1, j), at(i, j + 1), color);
        if (i + j < n - 1)
          patch(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), sphereColor[(fi + i + j + 1) % 6]);
      }
  }
  let i = 0;
  for (const [a, b] of edges.values()) {
    i++;
    if (detail === 'district' && i % 2 !== 0) continue;
    beam(out, 'frame', a, b, detail === 'master' ? 0.12 : 0.15, 0.15, truss);
  }
}
function base(out, detail) {
  const n = detail === 'master' ? 46 : detail === 'district' ? 24 : 14;
  lathe(
    out,
    'ground',
    [-3, 0],
    [
      [0, 22.2, 20.3],
      [0.92, 22.2, 20.3],
      [1.25, 21.9, 19.89],
    ],
    n,
    concrete,
  );
  lathe(
    out,
    'masonry',
    [-3, 0],
    [
      [1.24, 20.1, 17.7],
      [7.88, 20.1, 17.7],
      [9.7, 18.42, 16.59],
      [11.83, 15.72, 14.28],
    ],
    n,
    red[1],
  );
  lathe(
    out,
    'roof',
    [-3, 0],
    [
      [11.72, 16.03, 14.39],
      [12.15, 15.7, 14.22],
    ],
    n,
    metal,
  );
  abox(out, 'ground', [-23.6, 0, 6.3], [25.61, 1.22, 24.8], concrete);
  abox(out, 'masonry', [8.43, 1.21, 0.82], [24.87, 11.92, 19.4], red[0]);
  abox(out, 'masonry', [-29.1, 1.22, 9.15], [7.21, 8.89, 21.95], pale);
  abox(out, 'roof', [-29.23, 8.81, 9.08], [7.31, 9.13, 22.09], metal);
  abox(out, 'roof', [8.32, 11.87, 0.73], [24.95, 12.18, 19.47], metal);
  const m = detail === 'master' ? 17 : detail === 'district' ? 9 : 4;
  for (let i = 0; i < m; i++) {
    const x = -28.6 + (i * 35.48) / m,
      X = x + 35.48 / m,
      z = 22.1;
    quad4(out, 'glass', [x, 1.31, z], [X, 1.31, z], [X, 8.4, z], [x, 8.4, z], glass[i % 5]);
    if (detail !== 'skyline')
      beam(out, 'frame', [x, 1.28, z + 0.055], [x, 8.82, z + 0.055], 0.14, 0.17, red[i % 4]);
  }
}
function make(out, detail) {
  base(out, detail);
  dome(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
