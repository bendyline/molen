/** Rotating rhomboid floorplates above a curving plaza podium. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.81, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.62, metallic: 0.15 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.57, metallic: 0.23 },
  glass: {
    slot: 'window',
    localRef: 'palette:#506d77',
    name: 'Dual-skin glass facade',
    roughness: 0.26,
    metallic: 0.21,
  },
  sign: {
    slot: 'trim',
    localRef: 'palette:#a63b34',
    name: 'Red crown panels',
    roughness: 0.67,
    metallic: 0.16,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#4a5d61',
    name: 'Generali lobby glazing',
    roughness: 0.5,
    metallic: 0.15,
  },
};
const base = [0.57, 0.56, 0.52],
  light = [0.69, 0.71, 0.67],
  silver = [0.61, 0.66, 0.65],
  red = [0.54, 0.15, 0.13];
const glass = [
  [0.24, 0.35, 0.41],
  [0.27, 0.4, 0.46],
  [0.31, 0.44, 0.48],
  [0.29, 0.42, 0.47],
  [0.33, 0.47, 0.49],
];
const power = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
function face(out, s, points, c) {
  quad(out, s, points, normalFor(...points.slice(0, 3)), c);
}
function surface(t, a, extra = 0) {
  const angle = 0.12 - 0.98 * (1 - Math.pow(1 - t, 2.75));
  const scale = 1.0 + 0.18 * Math.exp(-8 * t) - 0.056 * t + 0.04 * Math.sin(Math.PI * t);
  const circ = [Math.cos(a), Math.sin(a)];
  const x = 22.3 * power(circ[0], 0.58) * scale + 2.4 * power(circ[1], 0.58);
  const z = 16.9 * power(circ[1], 0.61) * scale;
  return [
    x * Math.cos(angle) - z * Math.sin(angle) + 1.8 * t + extra * circ[0],
    170 * t,
    z * Math.cos(angle) + x * Math.sin(angle) + 2.2 * t + extra * circ[1],
  ];
}
function tower(out, tier) {
  const n = tier === 2 ? 72 : tier === 1 ? 36 : 20,
    nf = tier === 2 ? 44 : tier === 1 ? 22 : 10;
  const at = (i, t) => surface(t, (-i * 2 * Math.PI) / n);
  const plate = (t) => Array.from({ length: n }, (_, i) => at(i, t));
  for (let j = 0; j < nf; j++) {
    const first = j / nf,
      second = (j + 1) / nf;
    for (let i = 0; i < n; i++) {
      face(
        out,
        'glass',
        [at(i, first), at(i + 1, first), at(i + 1, second), at(i, second)],
        glass[(Math.floor(i / 3) + (j % 3)) % glass.length],
      );
    }
  }
  const roof = plate(1);
  out.addConvexPolygon(
    'roof',
    'palette:#ffffff',
    roof,
    [0, 1, 0],
    (p) => [p[0], p[2]],
    [0.43, 0.48, 0.48],
  );
  for (let i = 0; i < n; i++) {
    const a = at(i, 1),
      b = at(i + 1, 1);
    face(out, 'trim', [a, b, [b[0], b[1] + 1.01, b[2]], [a[0], a[1] + 1.01, a[2]]], light);
  }
  const rings = tier === 2 ? 22 : tier === 1 ? 3 : 0;
  for (let j = 1; j <= rings; j++) {
    const t = j / (rings + 1),
      y = 170 * t;
    const ring = Array.from({ length: n }, (_, i) => surface(t, (-i * 2 * Math.PI) / n, 0.23));
    if (tier === 2) {
      for (let i = 0; i < n; i++) {
        const a = ring[i],
          b = ring[(i + 1) % n];
        face(
          out,
          'trim',
          [
            [a[0], y - 0.18, a[2]],
            [b[0], y - 0.18, b[2]],
            [b[0], y + 0.17, b[2]],
            [a[0], y + 0.17, a[2]],
          ],
          silver,
        );
      }
    } else beamPath(out, 'trim', ring, 0.18, 0.31, silver, true);
  }
  const step = tier === 2 ? 3 : tier === 1 ? 6 : 5;
  for (let i = 0; i < n; i += step) {
    const a = (-i * 2 * Math.PI) / n,
      nseg = tier === 2 ? 22 : tier === 1 ? 12 : 6;
    const path = Array.from({ length: nseg + 1 }, (_, j) =>
      surface(0.006 + (0.994 * j) / nseg, a, 0.11),
    );
    if (tier === 0) {
      for (let j = 1; j < path.length; j++) {
        const lower = path[j - 1],
          upper = path[j],
          delta = 0.17;
        face(
          out,
          'trim',
          [
            [lower[0] - delta * Math.sin(a), lower[1], lower[2] + delta * Math.cos(a)],
            [lower[0] + delta * Math.sin(a), lower[1], lower[2] - delta * Math.cos(a)],
            [upper[0] + delta * Math.sin(a), upper[1], upper[2] - delta * Math.cos(a)],
            [upper[0] - delta * Math.sin(a), upper[1], upper[2] + delta * Math.cos(a)],
          ],
          silver,
        );
      }
    } else
      beamPath(out, 'trim', path, i % 8 === 0 ? 0.39 : 0.19, 0.15, i % 8 === 0 ? light : silver);
  }
}
function crown(out, tier) {
  loft(
    out,
    'roof',
    [
      radialRing(169.9, 14.8, 10.4, 12, [1.8, 2.2], 0.84),
      radialRing(174.1, 13.4, 9.8, 12, [1.8, 2.2], 0.84),
    ],
    [0.45, 0.49, 0.49],
  );
  const n = tier === 2 ? 12 : 6;
  for (const side of [0, Math.PI]) {
    for (let i = 0; i < n; i++) {
      const a = side - 0.61 + (i * 1.22) / n,
        b = a + 1.22 / n;
      const point = (a, y) => [1.8 + 17.1 * Math.sin(a), y, 2.2 + 12.2 * Math.cos(a)];
      face(out, 'sign', [point(a, 175), point(b, 175), point(b, 183.86), point(a, 183.86)], red);
      face(
        out,
        'sign',
        [point(b, 175), point(a, 175), point(a, 183.86), point(b, 183.86)],
        [0.4, 0.15, 0.14],
      );
    }
  }
  box(out, 'roof', [-0.41, 174.02, -0.42], [0.41, 185, 0.42], [0.49, 0.51, 0.5]);
}
function podium(out, tier) {
  const n = tier === 2 ? 38 : tier === 1 ? 24 : 14;
  const pad = (y, w, d, x, z) => radialRing(y, w, d, n, [x, z], 0.16);
  loft(out, 'base', [pad(0, 32, 40, 3.4, 10), pad(0.35, 32, 40, 3.4, 10)], base);
  loft(out, 'glass', [pad(0.34, 25.2, 33, 4.5, 11.8), pad(7.05, 25.5, 33.7, 4.5, 11.8)], glass[0]);
  const top = pad(8.32, 28.9, 37.3, 4.5, 12);
  loft(out, 'roof', [pad(6.98, 26.9, 35, 4.5, 12), top], light);
  for (const z of [44.45, 45.84]) box(out, 'base', [-10, 0, z], [20, 0.53, z + 1.5], base);
  box(out, 'door', [-9, 0.52, 44.22], [17.2, 5.4, 44.67], glass[0]);
  if (tier !== 0) {
    for (let i = 0; i < n; i += 2) {
      const a = (i / n) * 2 * Math.PI;
      const x = 4.5 + 25.3 * Math.cos(a),
        z = 11.8 + 33.2 * Math.sin(a);
      box(out, 'trim', [x - 0.17, 0.44, z - 0.19], [x + 0.18, 6.95, z + 0.18], silver);
    }
  }
}
function building(out, tier) {
  podium(out, tier);
  tower(out, tier);
  crown(out, tier);
}
export const buildModel = (out) => building(out, 2);
export const buildDistrict = (out) => building(out, 1);
export const buildSkyline = (out) => building(out, 0);
