/** The tall open lattice rim, cabins, and paired loading-side supports. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.17 },
  structure: { slot: 'wall', graph: 'metal_painted', roughness: 0.65, metallic: 0.14 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.66, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#647f82',
    name: 'Cabin glazing',
    roughness: 0.43,
    metallic: 0.13,
  },
  cabin: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Cabin paint',
    roughness: 0.67,
    metallic: 0.13,
  },
};
const stone = [0.58, 0.57, 0.53],
  steel = [0.69, 0.7, 0.65],
  shade = [0.46, 0.5, 0.47],
  glass = [0.28, 0.37, 0.38];
const cabinPaint = [
  [0.66, 0.35, 0.24],
  [0.59, 0.57, 0.26],
  [0.39, 0.57, 0.42],
  [0.42, 0.55, 0.63],
  [0.65, 0.43, 0.25],
];
const center = 42,
  radius = 37.76;
const p = (angle, r, z) => [r * Math.cos(angle), center + r * Math.sin(angle), z];
function face(out, slot, q, c) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), c);
}
function support(out, tier) {
  box(out, 'base', [-22.6, 0, -13.5], [22.6, 0.56, 15.2], stone);
  for (const z of [-10.7, 10.7]) {
    for (const x of [-17.2, 17.2]) {
      box(out, 'base', [x - 2.0, 0, z - 1.9], [x + 2.0, 1.37, z + 1.9], stone);
      beam(
        out,
        'structure',
        [x, 1.3, z],
        [0, center + 0.22, z * 0.25],
        tier === 0 ? 0.95 : 0.84,
        1.21,
        steel,
      );
    }
    if (tier !== 0)
      for (const height of [10.3, 19, 26.3]) {
        const width = 17.2 * (1 - height / center),
          d = z * (1 - (0.75 * height) / center);
        beam(out, 'metal', [-width, height, d], [width, height, d], 0.32, 0.37, shade);
      }
  }
  beam(out, 'structure', [0, center, -4.1], [0, center, 4.1], 2.8, 2.8, steel);
  box(out, 'base', [-9, 0, 10.0], [9, 1.54, 15.2], stone);
  const n = tier === 2 ? 9 : tier === 1 ? 5 : 2;
  for (let i = 0; i < n; i++) {
    const z = 15.2 + (i * 3.8) / n;
    box(out, 'base', [-8.9, 0, z], [8.9, 1.54 * (1 - i / n), z + 3.8 / n + 0.08], stone);
  }
  if (tier !== 0) {
    for (const x of [-8.9, 8.9])
      beam(out, 'metal', [x, 2.48, 10], [x, 0.94, 19], 0.21, 0.18, steel);
  }
}
function cabin(out, index, angle, tier) {
  const [x, y] = p(angle, radius - 0.61, 0),
    width = tier === 0 ? 1.65 : 1.89;
  const paint = cabinPaint[index % cabinPaint.length];
  if (tier === 0) {
    box(out, 'cabin', [x - width / 2, y - 2.06, -0.96], [x + width / 2, y - 0.46, 0.96], paint);
    return;
  }
  beam(out, 'metal', [x, y + 0.46, 0], [x, y - 0.56, 0], 0.27, 0.27, steel);
  const plan = (h, w, d) => chamferedRectangle(x, h, 0, w, d, 0.2);
  if (tier === 1) {
    box(out, 'glass', [x - 0.93, y - 2.02, -1.01], [x + 0.93, y - 0.57, 1.01], glass);
    box(out, 'cabin', [x - 0.96, y - 2.19, -1.04], [x + 0.96, y - 1.78, 1.04], paint);
    box(out, 'roof', [x - 1.02, y - 0.66, -1.09], [x + 1.02, y - 0.43, 1.09], paint);
    return;
  }
  loft(out, 'cabin', [plan(y - 2.22, 1.54, 1.76), plan(y - 1.79, 1.91, 2.02)], paint);
  loft(out, 'glass', [plan(y - 1.8, 1.86, 1.97), plan(y - 0.63, 1.93, 2.06)], glass);
  loft(out, 'roof', [plan(y - 0.65, 2.03, 2.12), plan(y - 0.48, 1.78, 1.92)], paint);
  for (const side of [-1, 1]) {
    const z = side * 1.022;
    box(out, 'cabin', [x - 0.11, y - 1.8, z - 0.03], [x + 0.11, y - 0.62, z + 0.03], paint);
  }
}
function wheel(out, tier) {
  support(out, tier);
  const n = tier === 2 ? 112 : tier === 1 ? 56 : 28;
  const front = tier === 0 ? [0] : [-1.07, 1.07];
  for (const z of front) {
    const ring = Array.from({ length: n }, (_, i) => p((2 * Math.PI * i) / n, radius - 0.02, z));
    beamPath(out, 'metal', ring, tier === 0 ? 0.5 : 0.31, tier === 0 ? 0.45 : 0.43, steel, true);
  }
  const spokes = tier === 0 ? 14 : tier === 1 ? 28 : 56;
  for (let i = 0; i < spokes; i++) {
    const a = (2 * Math.PI * i) / spokes;
    if (tier === 0) {
      const [x, y] = p(a, radius - 0.3, 0);
      const dx = 0.16 * Math.sin(a),
        dy = 0.16 * Math.cos(a);
      face(
        out,
        'metal',
        [
          [dx, center - dy, 0],
          [x + dx, y - dy, 0],
          [x - dx, y + dy, 0],
          [-dx, center + dy, 0],
        ],
        shade,
      );
      continue;
    }
    const outpoint = p(a, radius - 0.34, 0);
    const z = i % 2 === 0 ? -2.02 : 2.02;
    beam(out, 'metal', [0, center, z], outpoint, 0.21, 0.2, steel);
    const left = p(a, radius - 0.04, -1.07),
      right = p(a + Math.PI / spokes, radius - 0.04, 1.07);
    beam(out, 'metal', left, right, 0.17, 0.18, shade);
    if (tier === 2)
      beam(
        out,
        'metal',
        p(a, radius - 0.03, 1.07),
        p(a + Math.PI / spokes, radius - 0.03, -1.07),
        0.16,
        0.18,
        steel,
      );
  }
  const count = tier === 2 ? 56 : tier === 1 ? 28 : 14;
  for (let i = 0; i < count; i++) cabin(out, i, (2 * Math.PI * i) / count, tier);
}
export const buildModel = (out) => wheel(out, 2);
export const buildDistrict = (out) => wheel(out, 1);
export const buildSkyline = (out) => wheel(out, 0);
