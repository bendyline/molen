/** SANAA teaching courtyard buildings, dormitory, and southern sports hall. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0.04 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.59, metallic: 0.17 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.17 },
  glass: {
    slot: 'window',
    localRef: 'palette:#85a0a4',
    name: 'Layered campus glazing',
    roughness: 0.32,
    metallic: 0.17,
  },
  court: {
    slot: 'foundation',
    localRef: 'palette:#80966c',
    name: 'Planted courtyard floor',
    roughness: 0.95,
    metallic: 0,
  },
  panel: {
    slot: 'roof',
    localRef: 'palette:#657783',
    name: 'Roof panel fields',
    roughness: 0.48,
    metallic: 0.18,
  },
};
const gray = [0.54, 0.55, 0.49],
  pale = [0.78, 0.78, 0.72],
  silver = [0.61, 0.67, 0.66],
  green = [0.4, 0.5, 0.32];
const glazing = [
  [0.4, 0.51, 0.52],
  [0.43, 0.55, 0.55],
  [0.45, 0.57, 0.57],
  [0.37, 0.49, 0.5],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
const shells = [
  { x: -35, z: 28, rx: 33.6, rz: 25.5, h: 15.9, court: 0.38, phase: 0.15 },
  { x: 20, z: 24, rx: 36, rz: 27.7, h: 19.8, court: 0.41, phase: 2.1 },
  { x: 34, z: -18, rx: 32.2, rz: 24.3, h: 17.8, court: 0.43, phase: -0.7 },
  { x: 63, z: -58, rx: 27.6, rz: 23.7, h: 32.1, court: 0.35, phase: 1.06 },
];
function curved(out, data, tier) {
  const { x, z, rx, rz, h, court, phase } = data;
  const n = tier === 2 ? 48 : tier === 1 ? 26 : 12;
  const floors = tier === 2 ? Math.round(h / 3.7) : tier === 1 ? 4 : 1;
  const section = (y, frac = 1, edge = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = (-2 * Math.PI * i) / n,
        bend = 1 + 0.1 * Math.cos(a * 3 + phase) + 0.045 * Math.sin(a * 2 - phase);
      return [
        x + (rx * bend * frac + edge) * Math.cos(a),
        y,
        z + (rz * bend * frac + edge) * Math.sin(a),
      ];
    });
  const surface = (s, a, b, flip, c) => {
    // Each courtyard edge has its own outward orientation.
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const q = [a[i], a[k], b[k], b[i]];
      face(out, s, flip ? q.reverse() : q, typeof c === 'function' ? c(i) : c);
    }
  };
  const ground = section(0.31),
    top = section(h);
  surface(
    'glass',
    ground,
    top,
    false,
    (i) => glazing[Math.floor(i / (tier === 2 ? 2 : 3)) % glazing.length],
  );
  surface('glass', section(0.31, court), section(h, court), true, glazing[1]);
  surface('roof', section(h, 1, 0.41), section(h, court, -0.18), false, pale);
  surface('trim', section(h - 0.34, 1, 0.43), section(h + 0.22, 1, 0.43), false, pale);
  for (let row = 1; row <= floors; row++) {
    const y = 0.27 + (row * (h - 0.32)) / (floors + 1);
    const edge = row % 2 === 0 ? 0.31 : 0.26;
    surface('trim', section(y - 0.12, 1, edge), section(y + 0.24, 1, edge), false, pale);
    if (tier === 2)
      surface('trim', section(y - 0.14, court, -0.12), section(y + 0.21, court, -0.12), true, pale);
  }
  if (tier !== 0) {
    loft(out, 'court', [section(0.16, court + 0.076), section(0.33, court + 0.076)], green);
    const lower = section(0.53, 1, 0.18),
      upper = section(h - 0.31, 1, 0.18);
    for (let i = 0; i < n; i += tier === 2 ? 1 : 3) {
      const a = lower[i],
        b = upper[i],
        c = lower[(i + 1) % n],
        d = upper[(i + 1) % n];
      const narrow = (v, w) => v.map((u, k) => u + 0.065 * (w[k] - u));
      face(out, 'trim', [a, narrow(a, c), narrow(b, d), b], silver);
    }
  }
}
function pod(out, tier) {
  const n = tier === 2 ? 40 : tier === 1 ? 24 : 12;
  const ring = (y, r, d) => radialRing(y, r, d, n, [1.25, 63]);
  loft(out, 'glass', [ring(0.38, 11.2, 8.65), ring(5.15, 11.2, 8.65)], glazing[2]);
  loft(out, 'roof', [ring(4.91, 11.85, 9.12), ring(5.94, 12.94, 9.62)], pale);
}
function sports(out, tier) {
  const n = tier === 2 ? 52 : tier === 1 ? 24 : 14;
  const x = -21.13,
    z = -60.08,
    rad = (y, w, d) => radialRing(y, w, d, n, [x, z], 0.1);
  loft(out, 'base', [rad(0, 39.5, 31.3), rad(0.36, 39.5, 31.3)], gray);
  loft(out, 'glass', [rad(0.34, 35.0, 26.5), rad(15.54, 36.4, 27.2)], glazing[0]);
  for (const y of tier === 0 ? [5.1, 11.5] : [4.41, 7.9, 11.21, 14.98])
    loft(out, 'trim', [rad(y, 36.55, 27.8), rad(y + 0.48, 37.03, 28.1)], pale);
  loft(
    out,
    'roof',
    [rad(15.4, 36.95, 28.2), rad(16.25, 38.7, 29.55), rad(17.62, 34.1, 25.1)],
    pale,
  );
  if (tier !== 0) {
    const rows = tier === 2 ? 8 : 4;
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < 6; j++) {
        const xx = x - 17 + (34 * i) / rows,
          zz = z - 12 + j * 4.0;
        box(
          out,
          'panel',
          [xx, 17.6, zz],
          [xx + 34 / rows - 0.19, 17.73, zz + 3.82],
          glazing[(i + j) % glazing.length],
        );
      }
  }
}
function paths(out, tier) {
  box(out, 'base', [-82, 0, -92], [97, 0.28, 79], gray);
  for (const [x, z, rx, rz] of [
    [-60, -16, 17, 13],
    [5, -20, 12, 15],
    [68, 29, 18, 24],
    [15, 56, 16, 12],
  ]) {
    const n = tier === 2 ? 22 : tier === 1 ? 14 : 7;
    loft(
      out,
      'court',
      [radialRing(0.26, rx, rz, n, [x, z]), radialRing(0.33, rx, rz, n, [x, z])],
      green,
    );
  }
  if (tier === 0) return;
  const n = tier === 2 ? 40 : 15;
  const path = (t, sp) => [74 * Math.sin(4.1 * t - 1.35) + sp, 0.345, 64 - 129 * t];
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    face(
      out,
      'base',
      [path(a, -1.7), path(a, 1.7), path(b, 1.7), path(b, -1.7)],
      [0.64, 0.64, 0.58],
    );
  }
}
function campus(out, tier) {
  paths(out, tier);
  for (const data of shells) curved(out, data, tier);
  pod(out, tier);
  sports(out, tier);
}
export const buildModel = (out) => campus(out, 2);
export const buildDistrict = (out) => campus(out, 1);
export const buildSkyline = (out) => campus(out, 0);
