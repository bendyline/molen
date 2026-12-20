import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.89 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
  lawn: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const cream = rgb('d4d2bd');
const light = rgb('e0ddca');
const glass = rgb('6d8c8e');
const concrete = rgb('b8b7a5');
const steps = rgb('c2bda7');
const park = rgb('979c69');
const parkDark = rgb('848956');
const cellColors = ['526c79', '597481', '5b7480', '617b84'].map(rgb);
const box = (out, slot, x, z, w, d, y0, y1, tint) =>
  abox(out, slot, [x - w / 2, y0, z - d / 2], [x + w / 2, y1, z + d / 2], tint);

function garden(out) {
  const W = 172,
    z0 = -179,
    z1 = -28,
    y0 = 16.75,
    y1 = 24.3;
  const a = [-W / 2, y0, z0],
    b = [W / 2, y0, z0],
    c = [W / 2, y1, z1],
    d = [-W / 2, y1, z1];
  quad4(out, 'lawn', b, a, d, c, park);
  quad4(out, 'wall', [W / 2, 0, z0], [-W / 2, 0, z0], a, b, concrete);
  quad4(out, 'wall', [-W / 2, 0, z0], [-W / 2, 0, z1], d, a, concrete);
  quad4(out, 'wall', [W / 2, 0, z1], [W / 2, 0, z0], b, c, concrete);
  quad4(out, 'wall', [-W / 2, 0, z1], [W / 2, 0, z1], c, d, concrete);
  for (const [x, width] of [
    [-57.5, 13],
    [-33.5, 9],
    [42.5, 14],
    [65.7, 18],
  ]) {
    const point = (X, Z) => [X, y0 + ((y1 - y0) * (Z - z0)) / (z1 - z0) + 0.043, Z];
    quad4(
      out,
      'lawn',
      point(x + width / 2, z0 + 6),
      point(x - width / 2, z0 + 6),
      point(x - width / 2, z1 - 3),
      point(x + width / 2, z1 - 3),
      parkDark,
    );
  }
}

function opera(out, detail) {
  box(out, 'base', -38, -8, 103, 91, 0, 0.88, concrete);
  box(out, 'wall', -38, -13, 99, 72, 0.88, 24.35, cream);
  box(out, 'glass', -38, 21, 99.65, 4, 0.88, 23.71, glass);
  box(out, 'base', -36.4, 11.4, 101.7, 47.2, 23.41, 24.59, light);
  box(out, 'glass', -34, -9, 38.5, 27.7, 24.38, 35.98, glass);
  box(out, 'base', -34, -9, 40.1, 29.3, 35.68, 36.48, light);
  box(out, 'base', 57.82, 4.8, 69.8, 67.5, 0, 0.89, concrete);
  box(out, 'wall', 57.82, -4, 66.3, 49.1, 0.89, 23.61, cream);
  box(out, 'glass', 58.1, 20.7, 66.8, 3, 0.89, 23.24, glass);
  box(out, 'base', 57.82, 2.5, 68.2, 64.1, 23.61, 24.4, light);
  box(out, 'lawn', 57.82, -7.4, 60.8, 46.84, 24.36, 24.57, park);
  for (const j of [-1, 1])
    for (let k = 0; k < 4; k++) {
      box(out, 'base', 56 + 22 * j, 20.5 + k * 4, 16, 6, 0.15 * k, 0.35 + 0.15 * k, steps);
    }
  const count = detail === 0 ? 5 : detail === 1 ? 13 : 24;
  for (let i = 0; i <= count; i++) {
    const x = -87.4 + (99.65 * i) / count;
    box(out, 'trim', x, 23.04, 0.32, 0.26, 0.96, 23.62, concrete);
    if (detail)
      box(out, 'trim', 24.7 + (66.8 * i) / count, 22.32, 0.24, 0.27, 0.97, 23.23, concrete);
  }
  for (const y of [5.27, 10.5, 16.28, 21.6]) {
    box(out, 'trim', -38, 23.22, 99.5, 0.28, y, y + 0.15, cream);
    box(out, 'trim', 58.1, 22.34, 66.8, 0.22, y, y + 0.15, cream);
  }
}

function canopy(out, detail) {
  const centerX = -37,
    centerZ = -5;
  const yAt = (x, z) => 43.7 + 1.05 * (1 - Math.abs(x) / 50) + 0.9 * (1 - Math.abs(z) / 50);
  const p = (x, z) => [centerX + x, yAt(x, z), centerZ + z];
  const count = detail === 0 ? 3 : detail === 1 ? 8 : 12;
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++) {
      const x = -41.5 + 16.6 * i,
        z = -39.9 + 19.95 * j;
      box(
        out,
        'trim',
        centerX + x,
        centerZ + z,
        detail === 0 ? 0.86 : 0.62,
        detail === 0 ? 0.86 : 0.62,
        24.59,
        yAt(x, z) - 0.3,
        light,
      );
    }
  for (let i = 0; i < count; i++)
    for (let j = 0; j < count; j++) {
      const x = -50 + (100 * i) / count,
        z = -50 + (100 * j) / count,
        u = x + 100 / count,
        v = z + 100 / count;
      const A = p(x, z),
        B = p(u, z),
        C = p(u, v),
        D = p(x, v);
      const sink = ([X, Y, Z]) => [X, Y - 0.51, Z];
      tri(out, 'roof', A, D, C, cream);
      tri(out, 'roof', A, C, B, cream);
      tri(out, 'roof', sink(A), sink(B), sink(C), light);
      tri(out, 'roof', sink(A), sink(C), sink(D), light);
      if (detail && i > 0 && j > 0 && i < count - 1 && j < count - 1) {
        const m = detail === 2 ? 0.24 : 0.58;
        const top = (X, Z) => [centerX + X, yAt(X, Z) + 0.023, centerZ + Z];
        const color = cellColors[(i + 3 * j) % cellColors.length];
        tri(out, 'glass', top(x + m, z + m), top(x + m, v - m), top(u - m, v - m), color);
        tri(out, 'glass', top(x + m, z + m), top(u - m, v - m), top(u - m, z + m), color);
      }
    }
  for (const x of [-50, 50]) box(out, 'roof', centerX + x, centerZ, 0.52, 100, 43.37, 44.16, light);
  for (const z of [-50, 50]) box(out, 'roof', centerX, centerZ + z, 100, 0.52, 43.37, 44.16, light);
}
function make(out, detail) {
  box(out, 'base', 0, 6, 180, 90, 0, 0.6, steps);
  garden(out);
  opera(out, detail);
  canopy(out, detail);
}
export const buildSkyline = layered((out) => make(out, 0), { grade: 0 });
export const buildDistrict = layered((out) => make(out, 1), { grade: 0 });
export const buildMaster = layered((out) => make(out, 2), { grade: 0 });
