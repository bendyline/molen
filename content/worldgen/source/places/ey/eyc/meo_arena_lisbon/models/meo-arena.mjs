import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  zinc: { graph: 'metal_painted', slot: 'roof', roughness: 0.76, metallic: 0.13 },
  dark: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.09 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  glazed: {
    localRef: 'palette:#ffffff',
    name: 'low interior blue-gray curtain wall',
    slot: 'window',
    roughness: 0.37,
    metallic: 0.12,
  },
  skylight: {
    localRef: 'palette:#b7c8d3',
    name: 'dark narrow roof openings',
    slot: 'roof',
    roughness: 0.43,
    metallic: 0.12,
  },
};
const grey = [0.65, 0.66, 0.62],
  cool = [0.59, 0.61, 0.6],
  dark = [0.3, 0.35, 0.36],
  glass = [0.37, 0.46, 0.48],
  paving = [0.62, 0.59, 0.54],
  white = [0.73, 0.72, 0.65];
const cap = 38.4;
function edge(y, r, n) {
  return Array.from({ length: n }, (_, i) => {
    const angle = (i * Math.PI * 2) / n;
    const z = Math.cos(angle) * r;
    return [73.4 * Math.sin(angle) * r * (1 - 0.076 * z), y, z * 95.8];
  });
}
function hullY(r, z) {
  return 9.8 + (cap - 9.8) * Math.sqrt(Math.max(0, 1 - r * r)) - 0.63 * z * z;
}
function hullRing(r, n) {
  return edge(0, r, n).map(([x, y, z]) => [x, hullY(r, z / 95.8), z]);
}
function roofPoint(u, v, lift = 0) {
  const rr = Math.hypot(u, v);
  return [73.4 * u * (1 - 0.076 * v), Math.min(cap - 0.012, hullY(rr, v) + lift), 95.8 * v];
}
function face(out, slot, p, c) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), c);
}
function arena(out, detail) {
  const n = [20, 44, 88][detail];
  loft(out, 'concrete', [edge(0, 0.967, n), edge(0.83, 0.967, n)], paving);
  loft(out, 'glazed', [edge(0.8, 0.928, n), edge(10.65, 0.944, n)], glass);
  loft(out, 'zinc', [edge(8.78, 0.988, n), edge(9.8, 1, n)], cool);
  const steps =
    detail === 0
      ? [1, 0.91, 0.64, 0.29, 0.003]
      : detail === 1
        ? [1, 0.969, 0.89, 0.75, 0.53, 0.33, 0.003]
        : [1, 0.987, 0.96, 0.9, 0.82, 0.7, 0.54, 0.39, 0.19, 0.06, 0.003];
  const rafters = steps.map((r) => hullRing(r, n));
  rafters[rafters.length - 1] = edge(cap, 0.003, n);
  loft(out, 'zinc', rafters, grey);
  for (const stripe of [-0.58, -0.36, -0.113, 0.15, 0.41, 0.63]) {
    for (let j = 0; j < (detail === 2 ? 12 : 5); j++) {
      const rows = detail === 2 ? 12 : 5;
      const width = 0.68 * Math.sqrt(1 - stripe * stripe);
      const x = -width + (2 * width * j) / rows,
        x2 = -width + (2 * width * (j + 1)) / rows;
      const s0 = stripe - 0.019,
        s1 = stripe + 0.018;
      face(
        out,
        'skylight',
        [
          roofPoint(x, s1, 0.2),
          roofPoint(x2, s1, 0.2),
          roofPoint(x2, s0, 0.2),
          roofPoint(x, s0, 0.2),
        ],
        dark,
      );
    }
  }
  box(out, 'wall', [-66.9, 0, 48.02], [-40.17, 8.66, 91.76], white);
  box(out, 'zinc', [-67.4, 8.45, 47.55], [-39.66, 8.92, 92.16], cool);
  box(out, 'glazed', [-19.3, 1.06, 84.7], [24.04, 7.42, 92.8], glass);
  box(out, 'zinc', [-20.35, 7.34, 84.5], [25.05, 7.94, 94.07], cool);
  if (detail) {
    for (let i = 0; i <= 16; i++) {
      const x = -19.21 + (43.2 * i) / 16;
      box(out, 'dark', [x - 0.046, 1.08, 92.78], [x + 0.046, 7.33, 92.9], dark);
    }
    const ribs = detail === 2 ? 32 : 16;
    for (let i = 0; i < ribs; i++) {
      const theta = (i * Math.PI * 2) / ribs;
      const r = 0.944;
      const v = r * Math.cos(theta);
      const x = 73.4 * r * Math.sin(theta) * (1 - 0.076 * v),
        z = 95.8 * v;
      tube(out, 'dark', [x, 1.01, z], [x, 9.26, z], 0.078, white, detail === 2 ? 5 : 4);
    }
  }
}
export function buildMaster(out) {
  arena(out, 2);
}
export function buildDistrict(out) {
  arena(out, 1);
}
export function buildSkyline(out) {
  arena(out, 0);
}
