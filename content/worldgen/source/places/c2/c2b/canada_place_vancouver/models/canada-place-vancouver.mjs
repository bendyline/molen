import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  sail: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  mast: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  apron: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const fabric = ['e3e4d9', 'e5e5db', 'e4e7dd', 'e5e7dc', 'e2e4da'].map(rgb);
const post = ['b7bcb4', 'b6bab2', 'b9bcb3', 'b6bbb3'].map(rgb);
const glass = ['66777a', '697c7e', '6a7979', '647579', '65787b'].map(rgb);
const concrete = rgb('a6a79e'),
  face = rgb('bdc0b4'),
  gray = rgb('a9aba1');
function surfacePoint(x, u, v) {
  const X = x + (u - 0.5) * 35.3 + 1.88 * Math.sin(Math.PI * v);
  const z = -21.8 + 44.4 * v;
  const rise = Math.pow(1 - Math.abs(2 * u - 1), 1.24);
  const sweep = 1 - 0.67 * Math.pow(Math.abs(2 * v - 1), 0.91);
  const peak = 8.62 + 24.05 * rise * sweep + 1.8 * Math.sin(Math.PI * v);
  return [X, peak, z];
}
function sail(out, x, index, detail) {
  const n = detail === 'master' ? 18 : detail === 'district' ? 10 : 6;
  const m = detail === 'master' ? 10 : detail === 'district' ? 6 : 4;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = surfacePoint(x, i / n, j / m),
        b = surfacePoint(x, i / n, (j + 1) / m);
      const c = surfacePoint(x, (i + 1) / n, (j + 1) / m),
        d = surfacePoint(x, (i + 1) / n, j / m);
      tri(out, 'sail', a, b, c, fabric[(i + j + index) % 5]);
      tri(out, 'sail', a, c, d, fabric[(i + j + index) % 5]);
      const offset = (p) => [p[0], p[1] - 0.12, p[2]];
      tri(out, 'sail', offset(a), offset(c), offset(b), fabric[(i + 2) % 5]);
      tri(out, 'sail', offset(a), offset(d), offset(c), fabric[(i + 2) % 5]);
    }
  const points = [
    surfacePoint(x, 0.5, 0.49),
    surfacePoint(x, 0.5, 0.06),
    surfacePoint(x, 0.5, 0.96),
  ];
  const mast = [points[0][0] - 0.79, 35.98, 0.13];
  const foot = [mast[0], 4.93, mast[2]];
  beam(out, 'mast', foot, mast, 0.64, 0.72, post[index % 4]);
  if (detail === 'skyline') return;
  for (const target of points) beam(out, 'mast', mast, target, 0.12, 0.14, post[0]);
  for (const z of [-22.23, 22.61]) {
    beam(out, 'mast', [x - 16.4, 8.67, z], [x + 16.45, 8.64, z], 0.26, 0.27, post[2]);
    beam(out, 'mast', [x - 14.1, 5.03, z], [x - 13.7, 10.95, z], 0.41, 0.39, post[1]);
  }
}
function pier(out, detail) {
  abox(out, 'deck', [-112.1, 0, -31.2], [113.4, 0.94, 31.2], concrete);
  abox(out, 'wall', [-103.7, 0.93, -23.1], [101.6, 8.61, 23.12], face);
  abox(out, 'deck', [-105, 8.38, -24.4], [103.45, 9.13, 24.44], gray);
  abox(out, 'apron', [-114.1, 0, 24.81], [115.27, 1.13, 32.41], concrete);
  const n = detail === 'master' ? 38 : detail === 'district' ? 22 : 10;
  for (let i = 0; i < n; i++) {
    const x = -102.9 + (i * 204.5) / n,
      X = x + 204.5 / n;
    for (const s of [-1, 1]) {
      const z = s * (s < 0 ? 23.19 : 23.2);
      const a = [x, 1.64, z],
        b = [X, 1.64, z],
        c = [X, 7.92, z],
        d = [x, 7.92, z];
      if (s > 0) quad4(out, 'glass', a, b, c, d, glass[i % 5]);
      else quad4(out, 'glass', b, a, d, c, glass[i % 5]);
      if (detail !== 'skyline')
        beam(
          out,
          'mast',
          [x, 1.55, z + s * 0.068],
          [x, 8.03, z + s * 0.068],
          0.23,
          0.24,
          post[i % 4],
        );
    }
  }
  if (detail !== 'skyline') {
    for (const z of [-30.82, 31.8]) {
      beam(out, 'mast', [-111.1, 2.21, z], [112.88, 2.21, z], 0.15, 0.17, post[1]);
      const c = detail === 'master' ? 50 : 25;
      for (let i = 0; i <= c; i++) {
        const x = -111.1 + (i * 223.98) / c;
        beam(out, 'mast', [x, 0.99, z], [x, 2.24, z], 0.13, 0.15, post[i % 4]);
      }
    }
  }
}
function make(out, detail) {
  pier(out, detail);
  for (let i = 0; i < 5; i++) sail(out, -78.4 + i * 39.2, i, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
