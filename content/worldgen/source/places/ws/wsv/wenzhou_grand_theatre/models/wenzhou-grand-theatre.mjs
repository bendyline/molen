import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  cladding: { slot: 'wall', graph: 'metal_painted', roughness: 0.81 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
  edge: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.81 },
  landing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const bronze = ['a08e74', 'aa977c', 'a49078', 'ad997e', '9d8b74'].map(rgb);
const seam = ['9a9e94', 'a2a499', '969991', 'a5a69e'].map(rgb);
const glass = ['687b80', '687b7e', '62767b', '637377', '6e8082'].map(rgb);
const stone = rgb('afaa9e'),
  edge = rgb('958c78'),
  support = rgb('b4b1a5');
const halls = [
  {
    bottom: [
      [-105, 20],
      [-67, 34],
      [-31, 24],
      [-25, -15],
      [-45, -42],
      [-101, -39],
    ],
    upper: [
      [-117, 18, 34.5],
      [-65, 38, 37.82],
      [-24, 27, 30.1],
      [-19, -14, 33.52],
      [-45, -46, 39.15],
      [-111, -42, 35.8],
    ],
  },
  {
    bottom: [
      [20, 22],
      [58, 32],
      [91, 23],
      [112, -8],
      [101, -39],
      [36, -40],
    ],
    upper: [
      [13, 25, 23.3],
      [62, 39, 27.71],
      [108, 26, 32.8],
      [125, -4, 34.5],
      [110, -43, 28.6],
      [33, -43, 22.9],
    ],
  },
];
function venue(out, hall, k, detail) {
  const n = hall.bottom.length,
    m = detail === 'master' ? 11 : detail === 'district' ? 7 : 3;
  const intervals = detail === 'master' ? 8 : detail === 'district' ? 4 : 1;
  for (let edgeIndex = 0; edgeIndex < n; edgeIndex++) {
    const k = (edgeIndex + 1) % n;
    const s = hall.bottom[edgeIndex],
      t = hall.bottom[k],
      u = hall.upper[edgeIndex],
      v = hall.upper[k];
    const at = (x, y) => {
      const l = s.map((a, j) => a + (t[j] - a) * x),
        p = u.map((a, j) => a + (v[j] - a) * x);
      return [l[0] + (p[0] - l[0]) * y, 1.9 + (p[2] - 1.9) * y, l[1] + (p[1] - l[1]) * y];
    };
    for (let j = 0; j < m; j++) {
      const T = j / m,
        U = (j + 1) / m,
        front = edgeIndex < 2;
      for (let i = 0; i < intervals; i++) {
        const H = i / intervals,
          I = (i + 1) / intervals;
        const a = at(T, H),
          b = at(U, H),
          c = at(U, I),
          d = at(T, I);
        const transparent = front && H < (edgeIndex === 0 ? 0.6 : 0.48) && detail !== 'skyline';
        const surface = transparent ? 'window' : 'cladding';
        const color = transparent ? glass[(i + j) % 5] : bronze[(edgeIndex + i + j) % 5];
        tri(out, surface, a, b, c, color);
        tri(out, surface, a, c, d, color);
      }
      if (detail !== 'skyline' && front) {
        const from = at(T, 0.01),
          to = at(T, 0.62);
        beam(out, 'edge', from, to, 0.18, 0.19, edge);
        if (detail === 'master') beam(out, 'edge', at(T, 0.41), at(U, 0.41), 0.12, 0.15, edge);
      }
    }
    const p = at(0, 1),
      q = at(1, 1),
      low = at(0, 0.965),
      end = at(1, 0.965);
    quad4(out, 'edge', low, end, q, p, edge);
  }
  const top = hall.upper.map(([x, z, y]) => [x, y, z]);
  const mid = top.reduce((r, v) => r.map((a, i) => a + v[i] / n), [0, 0, 0]);
  mid[1] += k === 0 ? 0.98 : 2.11;
  for (let i = 0; i < n; i++) {
    tri(out, 'roof', top[i], top[(i + 1) % n], mid, seam[(i + k) % 4]);
    if (detail === 'master')
      beam(
        out,
        'edge',
        top[i].map((a, j) => a + (j === 1 ? 0.06 : 0)),
        mid,
        0.13,
        0.15,
        edge,
      );
  }
}
function connector(out, detail) {
  const base = 1.9,
    roofY = 14.8;
  abox(out, 'wall', [-31, base, -35], [29, 2.12, 24.49], support);
  abox(out, 'edge', [-35, roofY, -37], [32, 15.91, 26.8], edge);
  abox(out, 'roof', [-34.8, 15.89, -36.87], [31.85, 16.15, 26.67], seam[1]);
  const n = detail === 'master' ? 16 : detail === 'district' ? 9 : 5;
  for (let i = 0; i < n; i++) {
    const x = -30.86 + (i * 60) / n,
      X = x + 60 / n;
    for (const side of [-1, 1]) {
      const z = side * (side < 0 ? 34.9 : 24.47);
      const a = [x, base, z],
        b = [X, base, z],
        c = [X, roofY, z],
        d = [x, roofY, z];
      if (side > 0) quad4(out, 'window', a, b, c, d, glass[i % 5]);
      else quad4(out, 'window', b, a, d, c, glass[i % 5]);
      if (detail !== 'skyline') beam(out, 'edge', a, d, 0.17, 0.17, edge);
    }
  }
  for (const x of [-28, -13, 8, 24]) {
    abox(out, 'wall', [x - 0.26, 1.9, 25.56], [x + 0.26, 14.8, 26.08], support);
  }
}
function make(out, detail) {
  abox(out, 'landing', [-119, 0, -46], [125, 1.9, 37], stone);
  for (let i = 0; i < 10; i++)
    abox(out, 'landing', [-78, 0, 36.2 + i * 0.71], [75, 1.86 - i * 0.18, 37.02 + i * 0.71], stone);
  for (let i = 0; i < halls.length; i++) venue(out, halls[i], i, detail);
  connector(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
