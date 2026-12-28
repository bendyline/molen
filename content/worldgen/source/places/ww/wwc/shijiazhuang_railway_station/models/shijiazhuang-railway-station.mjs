import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  fascia: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.83 },
  wall: { slot: 'wall', graph: 'stone_granite', roughness: 0.92 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
};
const zinc = ['b0b4ad', 'a9aea8', 'b7b8af', 'b0b4ab'].map(rgb);
const gold = ['baa980', 'c0ad85', 'bfad87', 'bca986'].map(rgb);
const glass = ['6c7876', '647272', '687675', '647173', '6b7673'].map(rgb);
const gray = rgb('a9a99e'),
  shadow = rgb('959a91'),
  limestone = rgb('bcb7a9');
const bays = [
  [-102, 45, 24.3],
  [-51, 40.1, 27.2],
  [0, 43.6, 32.5],
  [51, 40.1, 27.2],
  [102, 45, 24.3],
];
function arc(x, half, peak) {
  return 12.9 + peak * Math.pow(Math.max(0, 1 - Math.pow(x / half, 2)), 0.88);
}
function bayRoof(out, cx, half, peak, detail, k) {
  const n = detail === 'master' ? 24 : detail === 'district' ? 13 : 7;
  const m = detail === 'master' ? 5 : detail === 'district' ? 3 : 2;
  // The five bays cross over the tracks. OSM 233215159 measures roughly 208 by 466 m.
  cx *= 0.687;
  half *= 0.687;
  const limitZ = 226.2;
  const roofAt = (u, v, over = 0) => {
    const t = 2 * u - 1,
      x = half * t;
    const z = -226 + v * (limitZ + 226);
    const y =
      arc(x, half, peak) + (2.81 * Math.sin(v * 2.4) - 0.41) * Math.pow(1 - Math.abs(t), 1.5);
    return [cx + x, y + over, z];
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const u = i / n,
        U = (i + 1) / n,
        v = j / m,
        V = (j + 1) / m;
      const a = roofAt(u, v),
        b = roofAt(u, V),
        c = roofAt(U, V),
        d = roofAt(U, v);
      const A = roofAt(u, v, -0.82),
        B = roofAt(u, V, -0.82),
        C = roofAt(U, V, -0.82),
        D = roofAt(U, v, -0.82);
      tri(out, 'roof', a, b, c, zinc[(i + k) % 4]);
      tri(out, 'roof', a, c, d, zinc[(i + k) % 4]);
      tri(out, 'trim', A, C, B, shadow);
      tri(out, 'trim', A, D, C, shadow);
      if (j === 0) quad4(out, 'trim', a, d, D, A, shadow);
      if (j === m - 1)
        quad4(out, 'fascia', c, b, roofAt(u, V, -2.11), roofAt(U, V, -2.11), gold[i % 4]);
    }
  for (const sign of [-1, 1]) {
    const z = sign * (sign < 0 ? 224.75 : 224.8);
    for (let i = 0; i < n; i++) {
      const x = cx - half + (i / n) * 2 * half,
        X = cx - half + ((i + 1) * 2 * half) / n;
      const A = arc(x - cx, half, peak) - 0.99,
        B = arc(X - cx, half, peak) - 0.99;
      const a = [x, 1.11, z],
        b = [X, 1.11, z],
        c = [X, B, z],
        d = [x, A, z];
      if (sign > 0) quad4(out, 'glass', a, b, c, d, glass[(i + k) % 5]);
      else quad4(out, 'glass', b, a, d, c, glass[(i + k) % 5]);
      if (detail === 'skyline') continue;
      const Z = z + sign * 0.075;
      beam(out, 'trim', [x, 1.11, Z], [x, A, Z], 0.35, 0.38, shadow);
      if (detail === 'master')
        for (const y of [7.03, 13.8, 22.4])
          if (y < Math.min(A, B)) beam(out, 'trim', [x, y, Z], [X, y, Z], 0.2, 0.26, shadow);
    }
  }
}
function make(out, detail) {
  // The station hall bridges the platform shed. Leave the central railway and cross passage open.
  for (const z of [-215, 215]) {
    abox(out, 'floor', [-104, 0, z - 18], [104, 1.1, z + 18], gray);
    abox(out, 'wall', [-97, 1.1, z - 9], [97, 13, z + 9], limestone);
  }
  abox(out, 'floor', [-100.8, 11.9, -214], [100.8, 13.1, 214], gray);
  for (const side of [-1, 1]) {
    const x = side * 100.6;
    abox(out, 'glass', [x - 0.8, 12.6, -220], [x + 0.8, 16.1, 220], glass[1]);
  }
  for (const x of [-86, -44, 0, 44, 86]) {
    for (const side of [-1, 1])
      beam(out, 'fascia', [x, 1.07, 229], [x + side * 6, 14, 228], 1.7, 1.95, gold[2]);
  }
  abox(out, 'roof', [-103, 13.5, 223], [103, 14.6, 232], zinc[0]);
  const tiers = detail === 'master' ? 10 : detail === 'district' ? 7 : 4;
  for (let i = 0; i < tiers; i++)
    abox(
      out,
      'floor',
      [-88, 0, 230.8 + i * 0.46],
      [88, 1.09 - (i * 1.01) / tiers, 231.31 + i * 0.46],
      gray,
    );

  for (let i = 0; i < bays.length; i++) bayRoof(out, ...bays[i], detail, i);
  const n = detail === 'master' ? 19 : detail === 'district' ? 11 : 6;
  for (let i = 0; i < n; i++) {
    const x = -94 + (i * 188) / (n - 1);
    abox(out, 'fascia', [x - 0.45, 1.1, 225.6], [x + 0.45, 10.7, 226.52], gold[i % 4]);
  }
  if (detail !== 'skyline') {
    abox(out, 'trim', [-98, 6.43, 224.94], [98, 7.03, 225.58], shadow);
    abox(out, 'fascia', [-46, 10.33, 225.35], [46, 12.43, 226.55], gold[0]);
    abox(out, 'trim', [-95, 1.09, -226.8], [95, 5.23, -224.73], shadow);
  }
}
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
