import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  blue: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.77 },
  gold: { slot: 'roof', graph: 'metal_painted', roughness: 0.79 },
  glass: {
    slot: 'window',
    localRef: 'palette:#708b96',
    name: 'University curtain-wall panels',
    roughness: 0.48,
  },
};
const concrete = rgb('a6a598'),
  ochre = rgb('b49b73'),
  orange = rgb('b39368'),
  blue = rgb('778e9d'),
  steel = rgb('9da6a0'),
  gold = rgb('b7a06d'),
  white = rgb('c4c5b3'),
  glass = rgb('718b94'),
  shade = rgb('697f8d');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function dome(out, x, z, y, r, h, detail) {
  const ring = (v, k) => radialRing(y + v * h, r * k, r * k, detail > 1 ? 16 : 8, [x, z]);
  loft(out, 'gold', [ring(0, 1), ring(0.33, 0.92), ring(0.71, 0.65), ring(1, 0.14)], gold);
}
function barrel(out, detail) {
  const n = detail > 1 ? 16 : 8;
  const points = (z) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [-22.5 * Math.cos(a), 23.65 + 5.95 * Math.sin(a), z];
    });
  const front = points(10.54),
    back = points(-20.14);
  for (let i = 0; i < n; i++) {
    const p = [back[i], front[i], front[i + 1], back[i + 1]];
    quad(out, 'blue', p, normalFor(p[0], p[1], p[2]), blue);
    if (detail > 1) beam(out, 'trim', front[i], back[i], 0.11, 0.14, steel);
    for (const [z, edge] of [
      [10.54, front],
      [-20.14, back],
    ]) {
      const a = edge[i],
        b = edge[i + 1];
      const skirt = [[a[0], 23.5, z], [b[0], 23.5, z], b, a];
      if (z < 0) skirt.reverse();
      quad(out, 'blue', skirt, normalFor(skirt[0], skirt[1], skirt[2]), blue);
    }
  }
}
function mass(out, detail) {
  B(out, 'base', 0, -0.43, 1.27, 93.2, 1.03, 57, concrete);
  B(out, 'wall', 0, 0.59, -2.72, 88.26, 20.97, 36.72, ochre);
  B(out, 'wall', 0, 0.59, 5.01, 49.04, 23.25, 30.2, orange);
  B(out, 'trim', 0, 20.05, 16.25, 88.64, 1.67, 0.8, blue);
  B(out, 'trim', 0, 23.13, 20.25, 52.59, 1.03, 1.31, steel);
  B(out, 'wall', 0, 21.8, 20.8, 45.0, 1.12, 0.12, white);
  B(out, 'glass', 0, 2.08, 20.21, 31.38, 19.12, 0.22, glass);
  B(out, 'glass', 0, 2.36, -21.12, 37.79, 15.36, 0.22, shade);
  const cols = detail > 1 ? 16 : detail ? 10 : 6;
  for (let i = 0; i < cols; i++) {
    const x = -15.38 + (30.76 * (i + 0.5)) / cols;
    B(out, 'trim', x, 2.23, 20.37, 0.19, 18.87, 0.1, steel);
    if (detail) B(out, 'trim', x * 1.162, 2.47, -21.3, 0.17, 15.1, 0.12, steel);
  }
  for (const y of [7.05, 11.57, 16.37]) B(out, 'trim', 0, y, 20.37, 32.29, 0.19, 0.21, blue);
  for (const side of [-1, 1]) {
    B(out, 'wall', 38.3 * side, 19.41, 9.37, 8.2, 3.49, 10.62, orange);
    dome(out, 38.3 * side, 9.37, 22.8, 3.9, 3.18, detail);
    for (const x of detail ? [27.1, 30.91, 34.77, 38.6, 42.48] : [28.6, 34.8, 41.02]) {
      for (const y of [4.56, 9.82, 15.0]) {
        B(out, 'glass', x * side, y, 15.79, 2.87, 2.78, 0.22, shade);
        if (detail) B(out, 'trim', x * side, y + 2.63, 15.93, 3.36, 0.26, 0.2, steel);
      }
    }
    B(out, 'trim', 34.27 * side, 10.4, 16.21, 18.72, 0.43, 0.97, blue);
    if (detail)
      for (let i = 0; i < 9; i++) {
        const x = side * (25.71 + 2.11 * i);
        B(out, 'trim', x, 10.71, 16.65, 0.13, 1.31, 0.15, white);
        if (detail > 1)
          beam(out, 'trim', [x, 10.76, 16.68], [x + 0.88, 11.99, 16.68], 0.15, 0.17, white);
      }
  }
}
function portico(out, detail) {
  const ring = (y, w, d) => chamferedRectangle(0, y, 23.17, w, d, 0.34);
  loft(out, 'base', [ring(0.61, 16.8, 10.18), ring(1.18, 16.8, 10.18)], concrete);
  B(out, 'trim', 0, 7.55, 23.28, 15.06, 0.67, 8.27, blue);
  for (const x of [-6.55, -4.75, 4.75, 6.55])
    B(out, 'wall', x, 0.62, 26.48, 0.58, 7.33, 0.61, ochre);
  dome(out, 0, 24.18, 8.22, 4.2, 4.04, detail);
}
function build(out, detail) {
  mass(out, detail);
  barrel(out, detail);
  portico(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
