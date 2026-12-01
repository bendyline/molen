/** Kabul's ochre stone congregational mosque with a large central dome and tall minarets. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.88, metallic: 0 },
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.84, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.78, metallic: 0 },
  roof: { slot: 'roof', graph: 'plaster_tadelakt', roughness: 0.75, metallic: 0.04 },
  glass: {
    slot: 'window',
    localRef: 'palette:#71746a',
    name: 'Inset prayer hall panes',
    roughness: 0.39,
    metallic: 0.15,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#504234',
    name: 'Mosque entrance',
    roughness: 0.68,
    metallic: 0,
  },
  finial: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.62, metallic: 0.25 },
};
const sand = [0.73, 0.57, 0.42],
  pale = [0.84, 0.75, 0.59],
  dusky = [0.64, 0.5, 0.37],
  stone = [0.6, 0.53, 0.44],
  dark = [0.31, 0.31, 0.25],
  gold = [0.58, 0.43, 0.22];
const domeColors = [
  [0.73, 0.63, 0.46],
  [0.78, 0.68, 0.5],
  [0.72, 0.64, 0.48],
  [0.77, 0.66, 0.49],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function location(side, u, y, z) {
  if (side === 0) return [u, y, z];
  if (side === 1) return [z, y, -u];
  if (side === 2) return [-u, y, -z];
  return [-z, y, u];
}
function arch(out, side, x, y, z, w, spring, rise, tier, frame, slot = 'glass', color = dark) {
  const n = tier === 2 ? 12 : tier === 1 ? 6 : 4;
  const height = (t) => spring + rise * (1 - Math.pow(Math.abs(t), 1.55));
  const p = (u, h, offset = 0) => location(side, x + u * w, y + h, z + offset);
  for (let i = 0; i < n; i++) {
    const a = -1 + (i * 2) / n,
      b = a + 2 / n;
    face(out, slot, [p(a, 0), p(b, 0), p(b, height(b)), p(a, height(a))], color);
  }
  if (frame === 0) return;
  const peak = Array.from({ length: n + 1 }, (_, i) => {
    const t = -1 + (i * 2) / n;
    return p(t, height(t), 0.13);
  });
  beamPath(out, 'trim', [p(-1, 0, 0.13), ...peak, p(1, 0, 0.13)], frame, frame * 0.63, pale);
}
const ring = (x, z, y, r, n) => radialRing(y, r, r, n, [x, z]);
function dome(out, x, z, y, rise, r, n, tier, main = false) {
  const design =
    tier === 0 || (tier === 1 && !main)
      ? [
          [0, 0.88],
          [0.19, 1],
          [0.68, 0.79],
          [0.98, 0.14],
          [1, 0.035],
        ]
      : [
          [0, 0.88],
          [0.12, 0.97],
          [0.28, 1],
          [0.48, 0.94],
          [0.68, 0.79],
          [0.84, 0.56],
          [0.94, 0.31],
          [0.99, 0.1],
          [1, 0.035],
        ];
  const rings = design.map(([h, d]) => ring(x, z, y + h * rise, r * d, n));
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      face(
        out,
        'roof',
        [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]],
        domeColors[Math.floor(i / (main ? 3 : 2)) % domeColors.length],
      );
    }
  loft(
    out,
    'finial',
    [ring(x, z, y + rise - 0.01, r * 0.065, 6), ring(x, z, y + rise + 0.1 * r, r * 0.027, 6)],
    gold,
  );
}
function tower(out, x, z, tier) {
  const n = tier === 2 ? 16 : tier === 1 ? 12 : 8;
  const shaft =
    tier === 0
      ? [
          [0, 2.35],
          [11, 1.9],
          [34.2, 1.24],
          [36, 1.64],
          [36.6, 1.1],
          [46.3, 0.68],
        ]
      : [
          [0, 2.45],
          [2.2, 2.38],
          [10.6, 1.98],
          [11.2, 2.05],
          [12, 1.72],
          [22.1, 1.55],
          [22.8, 1.7],
          [23.5, 1.4],
          [34.2, 1.24],
          [34.64, 1.72],
          [35.83, 1.72],
          [36.6, 1.1],
          [45.52, 0.86],
          [46.3, 0.68],
        ];
  loft(
    out,
    'wall',
    shaft.map(([y, r]) => ring(x, z, y, r, n)),
    sand,
  );
  if (tier !== 0)
    for (const [y, r] of [
      [11.26, 2.06],
      [22.3, 1.68],
      [34.63, 1.78],
      [35.76, 1.79],
      [44.83, 0.89],
    ])
      loft(out, 'trim', [ring(x, z, y, r, n), ring(x, z, y + 0.34, r, n)], pale);
  loft(
    out,
    'roof',
    [
      [46.2, 0.71],
      [49.42, 0.5],
      [51.52, 0.13],
    ].map(([y, r]) => ring(x, z, y, r, n)),
    dusky,
  );
  loft(out, 'finial', [ring(x, z, 51.45, 0.15, n), ring(x, z, 52.75, 0.056, n)], gold);
}
function skyline(out) {
  box(out, 'base', [-37, 0, -32], [37, 1.2, 38], stone);
  box(out, 'wall', [-33, 1.14, -28], [33, 16.6, 28], sand);
  box(out, 'trim', [-33.4, 9.7, -28.4], [33.4, 10.3, 28.4], pale);
  box(out, 'wall', [-25, 16.45, -22], [25, 22.45, 22], dusky);
  box(out, 'wall', [-10.1, 1.19, 27.8], [10.1, 20.2, 30.48], sand);
  arch(out, 0, 0, 1.55, 30.53, 5.67, 9.58, 4.98, 0, 0.37, 'door');
  loft(out, 'wall', [ring(0, -2.5, 22.3, 14.45, 12), ring(0, -2.5, 26.9, 14.17, 12)], sand);
  dome(out, 0, -2.5, 26.75, 16, 14.4, 12, 0, true);
  tower(out, -27.3, 21.5, 0);
  tower(out, 27.3, 21.5, 0);
  for (const x of [-21.4, 21.4])
    for (const z of [-18.9, 16.9]) {
      loft(
        out,
        'roof',
        [ring(x, z, 16.55, 3.2, 6), ring(x, z, 18.1, 3.3, 6), ring(x, z, 20.6, 0.5, 6)],
        pale,
      );
    }
}
function mosque(out, tier) {
  loft(
    out,
    'base',
    [chamferedRectangle(0, 0, 3, 75, 70, 3), chamferedRectangle(0, 1.24, 3, 75, 70, 3)],
    stone,
  );
  box(out, 'wall', [-33, 1.24, -28], [33, 16.65, 28], sand);
  box(out, 'wall', [-25.2, 16.54, -22], [25.2, 22.6, 22], dusky);
  box(out, 'trim', [-33.28, 9.7, -28.28], [33.28, 10.25, 28.25], pale);
  box(out, 'trim', [-33.4, 16.02, -28.4], [33.4, 16.71, 28.4], pale);
  box(out, 'trim', [-25.66, 21.9, -22.38], [25.66, 22.69, 22.38], pale);
  box(out, 'wall', [-11, 1.24, 27.8], [11, 20.4, 30.52], sand);
  box(out, 'trim', [-11.52, 19.63, 29.45], [11.52, 20.58, 30.74], pale);
  arch(out, 0, 0, 1.52, 30.55, 7.06, 10.4, 5.86, tier, 0.64, 'glass', [0.47, 0.47, 0.36]);
  arch(out, 0, 0, 1.52, 30.79, 4.78, 6.44, 4.95, tier, 0.35, 'door');
  for (const x of [-9.5, 9.5])
    box(out, 'trim', [x - 0.36, 1.26, 30.45], [x + 0.36, 19.85, 31.08], pale);
  for (let i = 0; i < 6; i++) {
    const z = 30.61 + i * 0.63;
    box(out, 'base', [-11 - i * 0.41, 0, z], [11 + i * 0.41, 1.6 - i * 0.2, z + 0.69], stone);
  }
  const dn = tier === 2 ? 36 : 20;
  loft(out, 'wall', [ring(0, -2.5, 22.55, 14.79, dn), ring(0, -2.5, 26.96, 14.78, dn)], sand);
  loft(out, 'trim', [ring(0, -2.5, 26.24, 15.06, dn), ring(0, -2.5, 27.0, 14.93, dn)], pale);
  dome(out, 0, -2.5, 26.8, 16.0, 14.5, dn, tier, true);
  tower(out, -27.3, 21.5, tier);
  tower(out, 27.3, 21.5, tier);
  const positions = [
    [-24, -20],
    [-14, -21],
    [-4.6, -21],
    [4.6, -21],
    [14, -21],
    [24, -20],
    [-28, -12],
    [-28, -3],
    [-28, 6],
    [-28, 15],
    [28, -12],
    [28, -3],
    [28, 6],
    [28, 15],
    [-23, 22],
    [-15, 22],
    [15, 22],
    [23, 22],
  ];
  for (const [i, [x, z]] of positions.entries()) {
    if (tier === 1 && i % 2 === 1) continue;
    const atY = 16.63;
    const big = Math.abs(x) > 21 && Math.abs(z) > 14;
    const size = big ? 3.05 : 1.93,
      n = tier === 2 ? 12 : 7;
    loft(
      out,
      'wall',
      [ring(x, z, atY, size * 0.88, n), ring(x, z, atY + 1.38, size * 0.93, n)],
      sand,
    );
    dome(out, x, z, atY + 1.27, big ? 3.74 : 2.49, size, n, tier);
  }
  const panes = tier === 2 ? 9 : 7;
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < panes; i++) {
      const half = side % 2 ? 26.8 : 31.8;
      const x = half * (((i + 0.5) * 2) / panes - 1);
      const front = side % 2 ? 33.04 : 28.05;
      if (side === 0 && Math.abs(x) < 11.6) continue;
      arch(out, side, x, 2.27, front, 1.73, 4.25, 1.85, tier, tier === 2 ? 0.17 : 0);
      arch(out, side, x, 10.71, front, 1.47, 2.62, 1.53, tier, 0);
      if (tier === 2 && i % 2 === 0)
        arch(out, side, x * 0.69, 17.22, side % 2 ? 25.26 : 22.07, 1.42, 2.12, 1.34, tier, 0);
    }
}
export const buildModel = (out) => mosque(out, 2);
export const buildDistrict = (out) => mosque(out, 1);
export const buildSkyline = skyline;
