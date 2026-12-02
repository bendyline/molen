/** Restored north waiting room, limestone portico and Michigan Central's office tower. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.84, metallic: 0 },
  terracotta: { graph: 'clay_fired', slot: 'trim', roughness: 0.87, metallic: 0 },
  stone: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.53, metallic: 0.2 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'restored station glazing',
    slot: 'window',
    doubleSided: true,
    roughness: 0.29,
    metallic: 0.1,
  },
};
const beige = [0.7, 0.665, 0.595];
const light = [0.767, 0.731, 0.664];
const gray = [0.57, 0.54, 0.48];
const roof = [0.39, 0.394, 0.361];
const glass = [0.245, 0.317, 0.329];
const crown = [0.61, 0.57, 0.503];
const metal = [0.44, 0.396, 0.32];
const ref = 'palette:#ffffff';

function slab(out, slot, x0, z0, x1, z1, y0, y1, color) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
}
function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}
function triangle(out, slot, p, color) {
  out.addTriangle(
    slot,
    ref,
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    color,
  );
}
function window(out, a, b, lo, hi) {
  face(
    out,
    'glass',
    [
      [a[0], lo, a[1]],
      [b[0], lo, b[1]],
      [b[0], hi, b[1]],
      [a[0], hi, a[1]],
    ],
    glass,
  );
}
function verticalBays(out, level, rect, lo, hi, floors, long, short) {
  const [x0, z0, x1, z1] = rect;
  const bounds = [
    [x0 - 0.02, z0 - 0.02],
    [x1 + 0.02, z0 - 0.02],
    [x1 + 0.02, z1 + 0.02],
    [x0 - 0.02, z1 + 0.02],
  ];
  const n =
    level === 'master'
      ? floors
      : level === 'district'
        ? Math.ceil(floors * 0.72)
        : Math.max(2, Math.ceil(floors * 0.34));
  for (let j = 0; j < 4; j++) {
    const a = bounds[j],
      b = bounds[(j + 1) % 4];
    const length = j % 2 === 0 ? long : short;
    const columns =
      level === 'master'
        ? length
        : level === 'district'
          ? Math.ceil(length * 0.7)
          : Math.max(2, Math.ceil(length * 0.36));
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let row = 0; row < n; row++) {
      const step = (hi - lo) / n;
      for (let i = 0; i < columns; i++)
        window(
          out,
          at((i + 0.73) / columns),
          at((i + 0.23) / columns),
          lo + step * (row + 0.19),
          lo + step * (row + 0.8),
        );
    }
  }
}
function office(out, level) {
  const rect = [-53.9, -22.1, 53.9, 5.8];
  slab(out, 'limestone', ...rect, 17.55, 68.56, beige);
  verticalBays(out, level, rect, 20.0, 66.2, 15, 27, 8);
  slab(out, 'terracotta', -55.0, -23.17, 55.0, 6.76, 66.7, 68.83, light);
  slab(out, 'limestone', -53.92, -22.1, 53.92, 5.91, 68.78, 70.0, beige);
  slab(out, 'roof', -53.0, -21.17, 53.0, 4.96, 70, 70.18, roof);
  for (const x of [-44, -31, 0, 31, 44]) {
    slab(out, 'limestone', x - 3.1, -19.0, x + 3.1, -14.0, 70.12, 71.15, crown);
  }
  if (level !== 'skyline') {
    for (const side of [-1, 1])
      for (const z of [-21.8, 5.42]) {
        const x = side * 52.35;
        slab(out, 'terracotta', x - 0.32, z - 0.48, x + 0.32, z + 0.48, 24.2, 65.3, light);
        slab(out, 'terracotta', x - 0.6, z - 0.75, x + 0.6, z + 0.75, 65.03, 66.2, light);
      }
  }
}
function arch(out, level, x, z, r, y0, spring) {
  window(out, [x - r, z], [x + r, z], y0, spring);
  const n = level === 'master' ? 12 : level === 'district' ? 8 : 5;
  const points = Array.from({ length: n + 1 }, (_, i) => [
    x + r * Math.cos((i * Math.PI) / n),
    spring + r * Math.sin((i * Math.PI) / n),
    z,
  ]);
  for (let i = 0; i < n; i++)
    triangle(out, 'glass', [[x, spring, z], points[i], points[i + 1]], glass);
  if (level !== 'skyline') {
    tubePath(
      out,
      'terracotta',
      points.map(([x, y, z]) => [x, y, z + 0.11]),
      0.2,
      light,
      5,
    );
    for (const u of [-0.52, 0, 0.52]) {
      const a = x + u * r;
      const end = spring + Math.sqrt(1 - u * u) * r - 0.4;
      slab(out, 'metal', a - 0.047, z + 0.018, a + 0.047, z + 0.075, y0, end, metal);
    }
  }
}
function front(out, level) {
  slab(out, 'stone', -58.15, -31.5, 58.15, 33.85, 0, 1.57, gray);
  slab(out, 'limestone', -56.2, -29.8, 56.2, 32.12, 1.56, 21.1, beige);
  slab(out, 'terracotta', -56.45, -30.0, 56.45, 32.37, 19.55, 21.36, light);
  slab(out, 'roof', -55.69, -29.125, 55.69, 31.58, 21.36, 21.57, roof);
  slab(out, 'limestone', -36.5, 31.8, 36.5, 34.9, 1.56, 23.75, light);
  slab(out, 'terracotta', -37.16, 31.45, 37.16, 35.72, 23.05, 25.15, light);
  slab(out, 'limestone', -34.75, 31.8, 34.75, 34.87, 25.15, 26.62, beige);
  slab(out, 'roof', -34.66, 31.9, 34.66, 34.68, 26.62, 26.78, roof);
  for (const x of [-18.8, 0, 18.8]) arch(out, level, x, 34.96, 6.85, 2.27, 14.65);
  for (const x of [-31.18, -26.9, -10.1, 10.1, 26.9, 31.18]) {
    const sides = level === 'master' ? 10 : level === 'district' ? 8 : 5;
    tubePath(
      out,
      'limestone',
      [
        [x, 2.0, 35.43],
        [x, 22.58, 35.43],
      ],
      0.66,
      light,
      sides,
    );
    slab(out, 'terracotta', x - 0.9, 34.52, x + 0.9, 36.39, 21.86, 23.01, light);
    slab(out, 'stone', x - 0.79, 34.58, x + 0.79, 36.27, 1.55, 2.39, gray);
  }
  for (const x of [-48, -41.5, 41.5, 48]) arch(out, level, x, 32.19, 2.18, 2.25, 8.52);
  const steps = level === 'skyline' ? 3 : 6;
  for (let i = 0; i < steps; i++) {
    const z0 = 35.88 + (3.38 * i) / steps;
    const z1 = 35.88 + (3.38 * (i + 1)) / steps;
    slab(out, 'stone', -37.28, z0, 37.28, z1, 0, 1.57 * (1 - i / steps), gray);
  }
  if (level !== 'skyline')
    verticalBays(out, level, [-56.2, -29.8, 56.2, 32.12], 5.6, 16.8, 2, 12, 9);
}
function station(out, level) {
  front(out, level);
  office(out, level);
}
export const buildMaster = (out) => station(out, 'master');
export const buildDistrict = (out) => station(out, 'district');
export const buildSkyline = (out) => station(out, 'skyline');
