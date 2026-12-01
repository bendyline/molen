/** Elevated Ladozhsky rail concourse and arched light-hall roof ranges. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.68 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.61 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#78959d',
    name: 'Blue-gray railway hall glazing',
    roughness: 0.44,
  },
};
const limestone = rgb('bdbfb7'),
  pale = rgb('cdd1cb'),
  silver = rgb('bfc8ca');
const slate = rgb('98a9ae'),
  seam = rgb('a2aaab'),
  glass = rgb('7b9197'),
  shade = rgb('526a72');
function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points), color);
}
function vault(out, x, width, depth, top, detail) {
  const count = [8, 12, 20, 28][detail];
  const start = 14.2,
    rise = top - start;
  const radius = width / 2;
  const at = (angle, z, extra = 0) => [
    x + (radius + extra) * Math.cos(angle),
    start + (rise + extra) * Math.sin(angle),
    z,
  ];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * i) / count,
      b = (Math.PI * (i + 1)) / count;
    const A = at(a, -depth),
      B = at(a, depth),
      C = at(b, depth),
      D = at(b, -depth);
    face(out, 'roof', [D, C, B, A], i % 4 === 0 ? slate : silver);
    if (detail > 1 && i % 2 === 0)
      beam(out, 'frame', at(a, -depth, 0.038), at(a, depth, 0.038), 0.081, 0.055, seam);
    for (const sign of [-1, 1]) {
      const z = sign * (depth - 0.42);
      const u = at(a, z),
        v = at(b, z);
      const bottomU = [u[0], 8.88, z],
        bottomV = [v[0], 8.88, z];
      const order = [bottomV, bottomU, u, v];
      quad(out, 'glazing', order, [0, 0, sign], i % 3 === 0 ? shade : glass);
      if (detail) {
        const zz = z + sign * 0.09;
        beam(out, 'frame', [u[0], 8.9, zz], [u[0], u[1], zz], 0.15, 0.15, pale);
        beam(out, 'frame', at(a, z + sign * 0.12), at(b, z + sign * 0.12), 0.32, 0.31, pale);
      }
    }
  }
  for (const side of [-1, 1]) {
    const end = x + side * radius;
    box(
      out,
      'glazing',
      [end - 0.12, 8.67, -depth + 0.04],
      [end + 0.12, 14.37, depth - 0.04],
      shade,
    );
    box(out, 'frame', [end - 0.38, 13.96, -depth - 0.11], [end + 0.38, 14.41, depth + 0.11], pale);
  }
  for (const sign of [-1, 1]) {
    for (const y of detail ? [10.4, 13.9, 17.19] : [13.9]) {
      const limit = radius * Math.sqrt(Math.max(0.06, 1 - Math.pow((y - start) / rise, 2)));
      box(
        out,
        'frame',
        [x - limit, y, sign * (depth - 0.41) - 0.1],
        [x + limit, y + 0.205, sign * (depth - 0.41) + 0.1],
        pale,
      );
    }
  }
}
function turret(out, x, z, detail) {
  const segments = [6, 10, 16, 22][detail];
  const rings = [
    radialRing(6.5, 3.35, 3.35, segments, [x, z]),
    radialRing(16.86, 3.06, 3.06, segments, [x, z]),
    radialRing(23.1, 3.07, 3.07, segments, [x, z]),
    radialRing(23.68, 2.26, 2.26, segments, [x, z]),
  ];
  loft(out, 'glazing', rings, slate);
  loft(
    out,
    'roof',
    [
      radialRing(23.22, 3.42, 3.42, segments, [x, z]),
      radialRing(24.19, 3.07, 3.07, segments, [x, z]),
      radialRing(24.82, 2.31, 2.31, segments, [x, z]),
    ],
    silver,
  );
  if (detail)
    for (const y of [10.83, 15.12, 19.38, 21.32]) {
      loft(
        out,
        'frame',
        [
          radialRing(y, 3.13, 3.13, segments, [x, z]),
          radialRing(y + 0.16, 3.14, 3.14, segments, [x, z]),
        ],
        seam,
      );
    }
}
function concourse(out, detail) {
  box(out, 'stone', [-82, 6.08, -42.8], [82, 8.88, 41.6], limestone);
  box(out, 'frame', [-82.45, 8.38, -43.08], [82.45, 8.9, 41.9], pale);
  for (const cx of [-73.5, -48.1, -24.15, 0, 24.15, 48.1, 73.5]) {
    for (const z of [-31.5, 19.5]) {
      box(out, 'stone', [cx - 1.23, -0.29, z - 1.52], [cx + 1.23, 6.38, z + 1.52], limestone);
      if (detail) box(out, 'stone', [cx - 1.75, 5.49, z - 2.47], [cx + 1.75, 6.24, z + 2.47], pale);
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 71.7;
    box(out, 'stone', [x - 8.85, -0.26, -9.95], [x + 8.85, 8.88, 29.1], limestone);
    box(out, 'glazing', [x - 8.38, 0.9, 28.93], [x + 8.38, 7.2, 29.48], shade);
  }
  box(out, 'stone', [-38, -0.31, 38.52], [38, 1.34, 54.1], limestone);
  box(out, 'glazing', [-34.8, 1.31, 39.1], [34.8, 6.7, 53.63], glass);
  box(out, 'roof', [-37.56, 6.58, 37.88], [37.56, 7.28, 56.64], silver);
  if (detail) {
    const n = [0, 7, 13, 17][detail];
    for (let i = 0; i < n; i++) {
      const x = -36.16 + (72.32 * i) / (n - 1);
      beam(out, 'frame', [x, 1.24, 54.46], [x, 6.77, 55.53], 0.21, 0.21, pale);
    }
  }
}
function station(out, detail) {
  concourse(out, detail);
  for (const [cx, width, depth, rise] of [
    [-52.3, 46.3, 39.4, 24.4],
    [0, 52.9, 40.9, 26.45],
    [52.3, 46.3, 39.4, 24.4],
  ])
    vault(out, cx, width, depth, rise, detail);
  for (const x of [-78.82, -27.05, 27.05, 78.82]) turret(out, x, 39.58, detail);
}
export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildStreet = (out) => station(out, 2);
export const buildCloseup = (out) => station(out, 3);
