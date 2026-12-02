import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  blue: { slot: 'wall', graph: 'metal_painted', roughness: 0.83 },
  rib: { slot: 'trim', graph: 'metal_corrugated', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  ground: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  structure: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const blue = ['607284', '637687', '5d6f81', '647687', '5f7284'].map(rgb);
const dark = ['586575', '5b6878', '5f6c7a', '5b6977'].map(rgb);
const glazing = ['677779', '66717a', '657781', '63737a'].map(rgb);
const amber = ['ad8950', 'ab8245', 'a47e48', 'b88f51'].map(rgb);
const grade = rgb('a6a499'),
  metal = rgb('8f9997'),
  roofing = rgb('8d9794');
function enclosure(out, detail) {
  abox(out, 'ground', [-58.8, 0, -40.2], [57.1, 0.97, 31.3], grade);
  abox(out, 'structure', [-57.1, 0.97, -38.9], [53.8, 12.86, 28.3], blue[1]);
  abox(out, 'blue', [-53.5, 12.83, -37.4], [-13.8, 37.8, 28.44], blue[2]);
  abox(out, 'blue', [9.36, 12.7, -37.6], [53.65, 41.92, 27.91], blue[0]);
  abox(out, 'blue', [-15.1, 12.82, -28.2], [10.37, 34.1, 20.97], blue[3]);
  abox(out, 'roof', [-53.85, 37.72, -37.64], [-13.6, 38.26, 28.64], roofing);
  abox(out, 'roof', [9.2, 41.85, -37.8], [53.83, 42.36, 28.17], roofing);
  abox(out, 'roof', [-15.2, 34.03, -28.28], [10.51, 34.4, 21.09], roofing);
  const n = detail === 'master' ? 44 : detail === 'district' ? 22 : 12;
  lathe(
    out,
    'blue',
    [-34.8, -9.8],
    [
      [37.78, 17.7, 16.8],
      [48.7, 17.7, 16.8],
      [49.31, 17.02, 16.01],
    ],
    n,
    blue[1],
  );
  lathe(
    out,
    'roof',
    [-34.8, -9.8],
    [
      [49.28, 17.04, 16.05],
      [49.72, 16.96, 15.93],
    ],
    n,
    roofing,
  );
  const bays = detail === 'master' ? 27 : detail === 'district' ? 15 : 6;
  for (let i = 0; i < bays; i++) {
    const x = -55.65 + (i * 108.65) / bays,
      X = x + 108.65 / bays,
      z = 28.34;
    quad4(out, 'glass', [x, 1.22, z], [X, 1.22, z], [X, 11.91, z], [x, 11.91, z], glazing[i % 4]);
    if (detail !== 'skyline')
      beam(out, 'rib', [x, 1.19, z + 0.09], [x, 11.98, z + 0.09], 0.15, 0.17, metal);
  }
}
function bridge(out, detail) {
  const back = 26.81,
    end = 81.06,
    low = 16.76,
    ceiling = 25.65;
  const edges = [
    [-8.13, back],
    [5.32, back],
    [4.51, end],
    [-6.32, end],
  ];
  const point = (i, y) => [edges[i][0], y, edges[i][1]];
  quad4(
    out,
    'roof',
    point(0, ceiling),
    point(3, ceiling),
    point(2, ceiling),
    point(1, ceiling),
    blue[4],
  );
  quad4(out, 'blue', point(3, low), point(0, low), point(1, low), point(2, low), dark[1]);
  for (const [i, j] of [
    [0, 3],
    [2, 1],
  ]) {
    const n = detail === 'master' ? 12 : detail === 'district' ? 7 : 3;
    const at = (t, y) => {
      const a = point(i, y),
        b = point(j, y);
      return a.map((v, k) => v + (b[k] - v) * t);
    };
    for (let k = 0; k < n; k++) {
      const t = k / n,
        T = (k + 1) / n;
      const p = at(t, low),
        q = at(T, low),
        r = at(T, ceiling),
        s = at(t, ceiling);
      quad4(out, 'blue', p, q, r, s, blue[(i + k) % 5]);
      if (detail !== 'skyline' && k % 3 === 0) {
        const offset = i === 0 ? -0.08 : 0.08;
        const at2 = (t, y) => at(t, y).map((v, j) => (j === 0 ? v + offset : v));
        quad4(
          out,
          'glass',
          at2(t + 0.011, 21.8),
          at2(T - 0.018, 21.8),
          at2(T - 0.018, 23.48),
          at2(t + 0.011, 23.48),
          glazing[(k + i) % 4],
        );
      }
    }
  }
  quad4(
    out,
    'glass',
    point(3, low + 0.14),
    point(2, low + 0.14),
    point(2, ceiling - 0.3),
    point(3, ceiling - 0.3),
    glazing[1],
  );
  if (detail !== 'skyline')
    for (const x of [-5.4, -1.32, 3.5])
      beam(out, 'rib', [x, low, 81.12], [x, ceiling, 81.12], 0.13, 0.17, metal);
  const a = [-8.14, 15.04, back],
    b = [-6.32, 16.76, end],
    c = [-8.13, 16.76, back];
  tri(out, 'rib', a, b, c, dark[2]);
  tri(out, 'rib', [5.29, 15.04, back], [5.32, 16.76, back], [4.51, 16.76, end], dark[2]);
}
function amberBox(out, detail) {
  const [x, X, y, Y, z] = [29.6, 49.1, 31.29, 37.42, 32.6];
  abox(out, 'roof', [x, 37.35, 26.25], [X, 37.65, 32.74], blue[3]);
  abox(out, 'blue', [x, 31.08, 26.25], [X, 31.31, 32.74], blue[1]);
  const n = detail === 'master' ? 11 : detail === 'district' ? 6 : 4;
  for (let i = 0; i < n; i++) {
    const a = x + ((X - x) * i) / n,
      b = x + ((X - x) * (i + 1)) / n;
    quad4(out, 'glass', [a, y, z], [b, y, z], [b, Y, z], [a, Y, z], amber[i % 4]);
    if (detail !== 'skyline')
      beam(out, 'rib', [a, y, z + 0.04], [a, Y, z + 0.04], 0.1, 0.11, metal);
  }
}
function make(out, detail) {
  enclosure(out, detail);
  bridge(out, detail);
  amberBox(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
