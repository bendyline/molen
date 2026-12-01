/** Native granite terraces and an independently modeled equestrian silhouette. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93, metallic: 0 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.89, metallic: 0 },
  roof: { slot: 'roof', graph: 'stone_granite', roughness: 0.87, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.61, metallic: 0.3 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4c5851',
    name: 'Recessed museum glass',
    roughness: 0.51,
    metallic: 0.12,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#4b4339',
    name: 'Dark gallery entrances',
    roughness: 0.67,
    metallic: 0.1,
  },
};
const stone = [
  [0.45, 0.45, 0.42],
  [0.52, 0.49, 0.43],
  [0.51, 0.51, 0.46],
  [0.48, 0.48, 0.44],
];
const base = [0.57, 0.55, 0.49],
  dark = [0.32, 0.34, 0.31],
  bronze = [0.31, 0.38, 0.31],
  patina = [0.37, 0.42, 0.32];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function terrace(out, x, z, w, d, y, h, chamfer = 1) {
  loft(
    out,
    'base',
    [chamferedRectangle(x, y, z, w, d, chamfer), chamferedRectangle(x, h, z, w, d, chamfer)],
    base,
  );
}
function gallery(out, [x, z, w, d, y, h], tier) {
  const ring = (height, spread = 0) =>
    chamferedRectangle(x, height, z, w + spread, d + spread, 1.45);
  loft(out, 'granite', [ring(y), ring(h)], stone[1]);
  loft(out, 'roof', [ring(h - 0.27, 0.49), ring(h + 0.17, 0.52)], stone[2]);
  const bands = tier === 2 ? 24 : tier === 1 ? 12 : 6;
  for (let i = 0; i < bands; i++) {
    const lx = x - w / 2 + 1.48 + ((w - 2.96) * i) / bands,
      rx = lx + (w - 2.96) / bands - 0.026;
    for (let j = 0; j < (tier === 2 ? 7 : 3); j++) {
      const count = tier === 2 ? 7 : 3;
      const a = y + ((h - y - 0.28) * j) / count + 0.11,
        b = y + ((h - y - 0.28) * (j + 1)) / count + 0.065;
      const pz = z + d * 0.5 + 0.023 + (Math.floor((i + j * 5) % 4) - 1) * 0.013;
      face(
        out,
        'granite',
        [
          [lx, a, pz],
          [rx, a, pz],
          [rx, b, pz],
          [lx, b, pz],
        ],
        stone[(i * 7 + j * 3) % stone.length],
      );
    }
  }
}
function mountedGroup(out, tier) {
  const x0 = -9.4,
    z0 = 8.3,
    d0 = 10.9;
  const f = (x, y, z) => [x0 + x, d0 + y, z0 + z];
  const n = tier === 2 ? 10 : tier === 1 ? 7 : 5,
    rows = tier === 2 ? 7 : tier === 1 ? 5 : 4;
  const profile = (x, y, z, a, b, c, col = bronze) =>
    sphere(out, 'bronze', f(x, y, z), [a, b, c], col, n, rows);
  const strut = (a, b, w, d, col = bronze) => beam(out, 'bronze', f(...a), f(...b), w, d, col);
  profile(-0.22, 2.45, 0, 1.82, 0.71, 0.62);
  profile(-1.43, 2.43, 0, 0.83, 0.76, 0.65, patina);
  profile(0.94, 2.64, 0, 0.92, 0.75, 0.63);
  strut([0.78, 2.35, 0], [1.59, 3.98, 0], 0.78, 0.74);
  profile(1.62, 3.77, 0, 0.78, 0.43, 0.41);
  profile(2.17, 3.56, 0, 0.41, 0.3, 0.29, patina);
  if (tier !== 0)
    for (const z of [-0.2, 0.2]) strut([1.52, 3.98, z], [1.34, 4.44, z * 1.32], 0.18, 0.14, patina);
  for (const z of [-0.39, 0.39]) {
    strut([-1.09, 2.48, z], [-1.69, 1.24, z], 0.46, 0.43);
    strut([-1.69, 1.24, z], [-1.37, 0.04, z], 0.28, 0.26);
  }
  strut([0.99, 2.49, -0.39], [1.74, 1.56, -0.43], 0.36, 0.34);
  strut([1.74, 1.56, -0.43], [1.38, 0.8, -0.44], 0.24, 0.22);
  strut([0.93, 2.5, 0.39], [0.56, 1.19, 0.38], 0.38, 0.32);
  strut([0.56, 1.19, 0.38], [0.98, 0.08, 0.39], 0.26, 0.22);
  strut([-1.67, 2.56, 0], [-2.63, 1.43, 0], 0.32, 0.27, patina);
  const coat = (x, y, z, w, d) => chamferedRectangle(x0 + x, d0 + y, z0 + z, w, d, 0.17);
  loft(
    out,
    'bronze',
    [
      coat(-0.5, 2.98, 0, 1.27, 0.97),
      coat(-0.43, 4.1, 0, 0.85, 0.76),
      coat(-0.39, 5.63, 0, 0.62, 0.66),
    ],
    bronze,
  );
  profile(-0.39, 5.86, 0, 0.4, 0.52, 0.37, patina);
  strut([-0.43, 5.01, 0], [0.74, 5.28, -0.35], 0.31, 0.31);
  strut([-0.42, 4.43, 0], [-1.15, 4.25, 0.53], 0.32, 0.28);
  for (const z of [-0.64, 0.61]) strut([-0.51, 3.52, 0], [-0.17, 1.96, z], 0.31, 0.3);
  const figures =
    tier === 0
      ? [
          [-2.76, 1.08],
          [-0.7, 1.26],
        ]
      : [
          [-2.71, 0.82],
          [-0.92, 1.35],
          [1.22, 1.41],
        ];
  for (const [x, z] of figures) {
    loft(
      out,
      'bronze',
      [
        coat(x, 0.08, z, 0.76, 0.58),
        coat(x + 0.12, 1.6, z, 0.59, 0.47),
        coat(x + 0.34, 2.73, z, 0.44, 0.48),
      ],
      patina,
    );
    profile(x + 0.31, 2.99, z, 0.24, 0.32, 0.22);
    if (tier === 0) continue;
    strut([x, 1.16, z], [x - 0.49, 0.02, z + 0.24], 0.26, 0.23);
    strut([x + 0.19, 2.54, z], [x + 0.84, 1.58, z + 0.23], 0.23, 0.21);
  }
}
function assembly(out, tier) {
  terrace(out, 0, 0, 57, 46, 0, 0.63, 4.2);
  terrace(out, 0, -2, 49, 36, 0.6, 1.21, 3.1);
  gallery(out, [7, -6, 31, 22, 1.19, 8.16], tier);
  gallery(out, [-18, -9, 17.5, 16.3, 1.19, 7.01], tier);
  gallery(out, [20, 2, 13, 17, 1.19, 6.57], tier);
  loft(
    out,
    'granite',
    [
      chamferedRectangle(-9.4, 0.95, 8.3, 18.3, 12.3, 1.62),
      chamferedRectangle(-9.4, 5.58, 8.3, 14.3, 9.9, 1.44),
      chamferedRectangle(-9.4, 10.91, 8.3, 11.4, 8.0, 1.11),
    ],
    stone[2],
  );
  box(out, 'door', [-1.56, 1.22, 5.04], [13.44, 5.67, 5.34], dark);
  box(out, 'roof', [-3.32, 5.56, 4.47], [15.54, 6.63, 10.24], stone[2]);
  for (let i = 0; i < (tier === 2 ? 8 : tier === 1 ? 5 : 4); i++) {
    const n = tier === 2 ? 8 : tier === 1 ? 5 : 4,
      z = 16.38 + (i * 5.72) / n;
    box(out, 'base', [-18.4, 0, z], [21.5, 1.22 * (1 - i / n), z + 5.72 / n + 0.1], base);
  }
  if (tier !== 0) {
    box(out, 'glass', [15.7, 1.63, 10.52], [23.3, 4.78, 10.77], dark);
    for (const x of [-2, 1.8, 5.6, 9.4, 13.2])
      box(out, 'granite', [x - 0.21, 1.22, 9.0], [x + 0.21, 5.59, 9.36], stone[3]);
  }
  mountedGroup(out, tier);
}
function skyline(out) {
  terrace(out, 0, 0, 57, 46, 0, 0.63, 4.2);
  box(out, 'granite', [-8.5, 0.62, -17], [22.5, 8.15, 5.0], stone[1]);
  box(out, 'granite', [-26.5, 0.62, -17], [-9.15, 7.01, -1.0], stone[3]);
  box(out, 'granite', [13.5, 0.62, -6.5], [26.5, 6.57, 10.5], stone[2]);
  loft(
    out,
    'granite',
    [
      chamferedRectangle(-9.4, 0.6, 8.3, 18.3, 12.3, 1.62),
      chamferedRectangle(-9.4, 10.91, 8.3, 11.4, 8.0, 1.11),
    ],
    stone[2],
  );
  mountedGroup(out, 0);
}
export const buildModel = (out) => assembly(out, 2);
export const buildDistrict = (out) => assembly(out, 1);
export const buildSkyline = skyline;
