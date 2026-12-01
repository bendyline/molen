/** Endo's raised gallery box, recessed public rooms and passage windows. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cladding: { graph: 'metal_painted', slot: 'wall', metallic: 0.16, roughness: 0.85 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.27, roughness: 0.6 },
  floor: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.9 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'deep passage glass',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.23,
  },
  garden: {
    localRef: 'palette:#ffffff',
    name: 'museum lawn',
    slot: 'roof',
    metallic: 0,
    roughness: 0.99,
  },
};
const black = [0.043, 0.05, 0.054],
  rail = [0.23, 0.25, 0.24],
  shadow = [0.09, 0.104, 0.11];
const glass = [0.25, 0.41, 0.45],
  ground = [0.57, 0.57, 0.53],
  lawn = [0.23, 0.37, 0.19];
const tint = (c, v) => c.map((x) => x * v);
const views = [
  {
    dir: [0, 0, 1],
    point: (u, y, d) => [u, y, 31.5 - d],
    apertures: [
      [-20.3, -14.1, 12.0, 24.85],
      [-20.3, 8.9, 12.0, 15.05],
    ],
  },
  {
    dir: [0, 0, -1],
    point: (u, y, d) => [-u, y, -31.5 + d],
    apertures: [[-4.9, 11.1, 17.7, 24.2]],
  },
  {
    dir: [1, 0, 0],
    point: (u, y, d) => [31.5 - d, y, -u],
    apertures: [[-11.9, -0.9, 13.15, 20.2]],
  },
  { dir: [-1, 0, 0], point: (u, y, d) => [-31.5 + d, y, u], apertures: [[0.4, 13.6, 11.5, 18.9]] },
];
function panel(out, key, points, direction, c) {
  const n = normalFor(...points.slice(0, 3));
  const p =
    n.reduce((sum, x, i) => sum + x * direction[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), c);
}
function breaks(lo, hi, count, exact) {
  return [
    ...new Set([
      ...Array.from({ length: count + 1 }, (_, i) => lo + ((hi - lo) * i) / count),
      ...exact,
    ]),
  ].sort((a, b) => a - b);
}
function wall(out, { dir, point, apertures }, panels, rows, detail) {
  const ux = breaks(
    -31.5,
    31.5,
    panels,
    apertures.flatMap(([a, b]) => [a, b]),
  );
  const vy = breaks(
    8.1,
    26.4,
    rows,
    apertures.flatMap(([, , a, b]) => [a, b]),
  );
  const room = (u, y) => apertures.some(([u0, u1, y0, y1]) => u > u0 && u < u1 && y > y0 && y < y1);
  for (let j = 0; j + 1 < vy.length; j++) {
    const y0 = vy[j],
      y1 = vy[j + 1];
    for (let i = 0; i + 1 < ux.length; i++) {
      const u0 = ux[i],
        u1 = ux[i + 1],
        m = (u0 + u1) / 2,
        n = (y0 + y1) / 2;
      const aperture = room(m, n),
        d = aperture ? 1.55 : 0;
      const color = aperture
        ? tint(glass, 0.92 + 0.08 * (i % 4))
        : tint(black, 0.92 + 0.035 * ((i * 3 + j * 7) % 5));
      panel(
        out,
        aperture ? 'glass' : 'cladding',
        [point(u0, y0, d), point(u1, y0, d), point(u1, y1, d), point(u0, y1, d)],
        dir,
        color,
      );
      if (!aperture) continue;
      if (!room(u0 - 0.012, n))
        panel(
          out,
          'frame',
          [point(u0, y0, 0), point(u0, y0, d), point(u0, y1, d), point(u0, y1, 0)],
          [point(u1, 0, 0)[0] - point(u0, 0, 0)[0], 0, point(u1, 0, 0)[2] - point(u0, 0, 0)[2]],
          shadow,
        );
      if (!room(u1 + 0.012, n))
        panel(
          out,
          'frame',
          [point(u1, y0, 0), point(u1, y0, d), point(u1, y1, d), point(u1, y1, 0)],
          [point(u0, 0, 0)[0] - point(u1, 0, 0)[0], 0, point(u0, 0, 0)[2] - point(u1, 0, 0)[2]],
          shadow,
        );
      if (!room(m, y0 - 0.012))
        panel(
          out,
          'frame',
          [point(u0, y0, 0), point(u1, y0, 0), point(u1, y0, d), point(u0, y0, d)],
          [0, 1, 0],
          shadow,
        );
      if (!room(m, y1 + 0.012))
        panel(
          out,
          'frame',
          [point(u0, y1, 0), point(u1, y1, 0), point(u1, y1, d), point(u0, y1, d)],
          [0, -1, 0],
          shadow,
        );
      if (detail && u1 - u0 > 0.8)
        panel(
          out,
          'frame',
          [
            point(m - 0.043, y0, d - 0.035),
            point(m + 0.043, y0, d - 0.035),
            point(m + 0.043, y1, d - 0.035),
            point(m - 0.043, y1, d - 0.035),
          ],
          dir,
          rail,
        );
    }
  }
}
function baseRooms(out, detail) {
  box(out, 'floor', [-31.5, 0, -31.5], [31.5, 0.52, 31.5], ground);
  box(out, 'cladding', [-31.5, 7.62, -31.5], [31.5, 8.1, 31.5], black);
  for (const sign of [-1, 1]) {
    const [x0, x1] = sign < 0 ? [-23, -8.3] : [8.3, 23];
    const z0 = -19.6,
      z1 = 20.8;
    box(out, 'glass', [x0, 0.54, z0], [x1, 7.63, z1], tint(glass, 0.78));
    box(out, 'floor', [x0, 3.85, z0], [x1, 4.25, z1], tint(ground, 0.79));
    for (let i = 0; i < 3; i++) {
      const z = -18 + i * 17.8;
      const x = sign * 18.13;
      box(out, 'floor', [x - 0.45, 0.52, z - 0.52], [x + 0.45, 7.62, z + 0.52], tint(ground, 0.84));
    }
    if (detail) {
      for (let j = 0; j <= 8; j++) {
        const z = -19.6 + j * 5.05;
        const x = sign * 23.04;
        box(out, 'frame', [x - 0.061, 0.52, z - 0.046], [x + 0.061, 7.62, z + 0.046], rail);
      }
    }
  }
  publicDeck(out, detail);
}
function publicDeck(out, detail) {
  const terraceTop = 4.25;
  // The south deck terminates at the museum-side mapped pedestrian-bridge landing.
  box(out, 'floor', [-10.15, 3.85, 11.8], [5.0, terraceTop, 38.38], ground);
  box(out, 'floor', [-31.5, 3.85, 20.85], [-10.15, terraceTop, 33.15], ground);
  box(out, 'floor', [5.0, 3.85, 20.55], [26.43, terraceTop, 31.54], ground);
  // The northern edge is the shared landing to the elevated routes on either side.
  box(out, 'floor', [-33.7, 3.9, -34.68], [30.1, terraceTop, -19.55], ground);
  box(out, 'garden', [12.5, 4.251, -34.64], [23.8, 4.36, -30.11], lawn);
  box(out, 'floor', [26.43, 3.87, -19.55], [31.2, terraceTop, 30.1], ground);
  for (const [x, z] of [
    [-9.4, 29.78],
    [4.3, 29.78],
    [-11, -31.1],
    [13.8, -30.6],
    [28.94, -7.7],
    [28.94, 11.75],
  ])
    box(out, 'floor', [x - 0.4, 0.36, z - 0.42], [x + 0.4, 3.9, z + 0.42], tint(ground, 0.8));
  const steps = detail ? 18 : 7;
  for (let i = 0; i < steps; i += 1) {
    const upperZ = 35.1 - (13.6 * i) / steps;
    const top = 0.52 + ((terraceTop - 0.52) * (i + 1)) / steps;
    box(
      out,
      'floor',
      [5.07, 0.46, upperZ - 13.6 / steps],
      [10.12, top, upperZ],
      tint(ground, 0.93 + 0.036 * (i % 3)),
    );
  }
  localBridgeLanding(out, detail);
  if (!detail) return;
  for (const [a, b] of [
    [
      [-10.12, 35.2],
      [-10.12, 38.12],
    ],
    [
      [4.85, 32.47],
      [4.85, 38.12],
    ],
    [
      [-31.4, 33.12],
      [-10.16, 33.12],
    ],
    [
      [10.18, 31.53],
      [27.47, 31.53],
    ],
    [
      [-33.52, -34.55],
      [-8.0, -34.55],
    ],
    [
      [-7.85, -34.55],
      [23.7, -34.55],
    ],
    [
      [30.97, -26.62],
      [30.97, 29.48],
    ],
  ]) {
    const [x, z] = a;
    const [xx, zz] = b;
    beam(out, 'frame', [x, 5.23, z], [xx, 5.23, zz], 0.071, 0.07, rail);
    const posts = Math.ceil(Math.hypot(xx - x, zz - z) / 3.82);
    for (let i = 0; i <= posts; i += 1) {
      const px = x + ((xx - x) * i) / posts,
        pz = z + ((zz - z) * i) / posts;
      box(
        out,
        'frame',
        [px - 0.038, terraceTop - 0.03, pz - 0.04],
        [px + 0.038, 5.25, pz + 0.04],
        rail,
      );
    }
  }
}
function localBridgeLanding(out, detail) {
  // The retained cross-road bridge is preserved beyond this short site-side continuation.
  const start = [-3.09, 4.07, 38.38];
  const finish = [-2.77, 4.07, 43.65];
  beam(out, 'floor', start, finish, 4.7, 0.36, ground);
  if (!detail) return;
  for (const side of [-1, 1]) {
    const x = side * 2.25;
    beam(
      out,
      'frame',
      [start[0] + x, 5.25, start[2]],
      [finish[0] + x, 5.25, finish[2]],
      0.075,
      0.072,
      rail,
    );
    for (const t of [0, 0.5, 1]) {
      const a = start[0] * (1 - t) + finish[0] * t + x;
      const b = start[2] * (1 - t) + finish[2] * t;
      box(out, 'frame', [a - 0.045, 4.227, b - 0.041], [a + 0.045, 5.25, b + 0.041], rail);
    }
  }
}
function building(out, mode) {
  const columns = mode === 0 ? 2 : mode === 1 ? 12 : 22;
  const rows = mode === 0 ? 1 : mode === 1 ? 5 : 9;
  for (const view of views) wall(out, view, columns, rows, mode !== 0);
  baseRooms(out, mode !== 0);
  box(out, 'roof', [-31.5, 26.05, -31.5], [31.5, 26.4, 31.5], tint(black, 1.2));
  box(out, 'frame', [-6.5, 26.06, -12.1], [8.1, 26.39, 18], black);
}
export const buildSkyline = (out) => building(out, 0);
export const buildDistrict = (out) => building(out, 1);
export const buildMaster = (out) => building(out, 2);
