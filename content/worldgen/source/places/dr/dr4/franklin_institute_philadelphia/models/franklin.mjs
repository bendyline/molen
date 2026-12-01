/** Original 1934 Franklin Institute exterior and entry on Logan Square. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', metallic: 0, roughness: 0.86 },
  granite: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.91 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.17, roughness: 0.46 },
  bronze: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.62 },
};
const stone = ['c4bbab', 'bfb5a4', 'c8beab', 'bdb4a5', 'c0b5a1'].map(rgb);
const base = rgb('96918b');
const ash = rgb('a6a29a');
const glass = rgb('565b5c');
const bronze = rgb('6a6557');
const roof = rgb('777c72');

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function column(out, x, z, n, profiled) {
  box(out, 'stone', [x - 1.29, 2.96, z - 1.29], [x + 1.29, 3.42, z + 1.29], stone[1]);
  const bands = profiled
    ? [
        [3.42, 1.08],
        [3.6, 1.13],
        [3.85, 1.02],
        [4.05, 0.95],
        [11.9, 0.89],
        [17.12, 0.78],
        [17.35, 0.87],
        [18.05, 1.07],
        [18.34, 1.04],
        [18.61, 1.19],
      ]
    : [
        [3.42, 1.07],
        [4.0, 0.95],
        [17.26, 0.82],
        [18.61, 1.18],
      ];
  const profile = ([y, r]) =>
    radialRing(y, r, r, n, [x, z]).map(([a, b, c], i) => {
      if (!profiled || y <= 4 || y >= 17.3 || i % 2 === 0) return [a, b, c];
      return [x + (a - x) * 0.955, b, z + (c - z) * 0.955];
    });
  loft(out, 'stone', bands.map(profile), stone[2]);
  box(out, 'stone', [x - 1.24, 18.6, z - 1.22], [x + 1.24, 18.96, z + 1.22], stone[0]);
  if (!profiled) return;
  for (const [dx, dz] of [
    [-0.76, -0.76],
    [-0.76, 0.76],
    [0.76, -0.76],
    [0.76, 0.76],
  ])
    loft(
      out,
      'stone',
      [
        [17.48, 0.26],
        [17.86, 0.33],
        [18.36, 0.43],
      ].map(([y, r]) => radialRing(y, r, r, 8, [x + dx, z + dz])),
      stone[1],
      { cap: false },
    );
}

function tympanum(out, hiDetail) {
  const a = [-20.3, 22.39, 39.51],
    b = [20.3, 22.39, 39.51],
    c = [0, 28.37, 39.51];
  const back = 24.1;
  const d = [a[0], a[1], back],
    e = [b[0], b[1], back],
    f = [c[0], c[1], back];
  for (const points of [
    [a, b, c],
    [e, d, f],
  ])
    out.addTriangle(
      'stone',
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [20, 0],
        [10, 3],
      ],
      stone[1],
    );
  face(out, 'roof', [a, c, f, d], roof);
  face(out, 'roof', [c, b, e, f], roof);
  for (const z of [39.8, 24.08]) {
    for (const dx of [-1, 1])
      beam(out, 'stone', [dx * 20.54, 22.44, z], [0, 28.51, z], 0.86, 0.73, stone[2]);
  }
  if (!hiDetail) return;
  for (let i = 0; i < 31; i++) {
    const x = -19.85 + i * 1.32;
    box(out, 'stone', [x - 0.33, 21.15, 39.19], [x + 0.33, 21.61, 39.78], stone[i % stone.length]);
  }
}

function window(out, x, y, z, width, height, front, partitions) {
  const s = front ? 1 : -1;
  const p = (a, b, d) => [x + a, y + b, z + d * s];
  const edge = [
    [-width / 2, 0],
    [width / 2, 0],
    [width / 2, height],
    [-width / 2, height],
  ];
  const panel = edge.map(([a, b]) => p(a, b, 0.06));
  if (!front) panel.reverse();
  face(out, 'glass', panel, glass);
  beam(
    out,
    'stone',
    p(-width / 2 - 0.19, -0.1, 0.18),
    p(width / 2 + 0.19, -0.1, 0.18),
    0.25,
    0.21,
    stone[1],
  );
  if (!partitions) return;
  beam(out, 'bronze', p(0, 0, 0.11), p(0, height, 0.11), 0.076, 0.076, bronze);
  beam(
    out,
    'bronze',
    p(-width / 2, height * 0.64, 0.11),
    p(width / 2, height * 0.64, 0.11),
    0.079,
    0.075,
    bronze,
  );
}

function wing(out, side, level) {
  const x0 = side > 0 ? 18.0 : -54.4;
  const x1 = side > 0 ? 54.4 : -18.0;
  box(out, 'granite', [x0 - 0.2, 0, -32.8], [x1 + 0.2, 3.0, 25.2], base);
  box(out, 'stone', [x0, 2.75, -32.6], [x1, 20.6, 24.9], stone[0]);
  box(out, 'stone', [x0 - 0.4, 19.59, -32.8], [x1 + 0.4, 20.93, 25.36], stone[2]);
  box(out, 'stone', [x0 - 0.09, 20.88, -32.52], [x1 + 0.09, 22.32, 25.0], stone[1]);
  box(out, 'roof', [x0 + 0.55, 22.3, -31.9], [x1 - 0.55, 22.46, 24.2], roof);
  if (level < 1) return;
  const count = 5;
  for (let i = 0; i < count; i++) {
    const x = x0 + 4.35 + (i * (x1 - x0 - 8.7)) / (count - 1);
    window(out, x, 6.28, 24.9, 2.12, 7.44, true, level > 1);
    window(out, x, 14.8, 24.9, 2.03, 2.88, true, level > 1);
    window(out, x, 5.0, -32.6, 2.36, 7.42, false, level > 1);
    if (level < 2 || i === 0) continue;
    const pil = x - 3.4;
    box(
      out,
      'stone',
      [pil - 0.41, 3.1, 24.89],
      [pil + 0.41, 18.95, 25.23],
      stone[i % stone.length],
    );
  }
  if (level < 2) return;
  const ext = side > 0 ? x1 : x0;
  const rowCount = level > 2 ? 10 : 7;
  for (let i = 0; i < rowCount; i++) {
    const z = -28.4 + (i * 48.0) / (rowCount - 1);
    const x = ext + 0.08 * side;
    const corners = [
      [x, 6.5, z + 1.16],
      [x, 6.5, z - 1.16],
      [x, 13.3, z - 1.16],
      [x, 13.3, z + 1.16],
    ];
    if (side < 0) corners.reverse();
    face(out, 'glass', corners, glass);
    if (level > 2)
      beam(
        out,
        'bronze',
        [x + 0.05 * side, 6.5, z],
        [x + 0.05 * side, 13.3, z],
        0.077,
        0.074,
        bronze,
      );
  }
}

function build(out, level) {
  for (const s of [-1, 1]) wing(out, s, level);
  box(out, 'stone', [-19.9, 0, -32.6], [19.9, 22.45, 25.17], stone[0]);
  box(out, 'stone', [-11.9, 22.37, -11.8], [11.9, 30.73, 12.35], stone[1]);
  box(out, 'stone', [-12.28, 29.8, -12.11], [12.28, 31.4, 12.66], stone[0]);
  box(out, 'roof', [-11.41, 31.27, -11.19], [11.41, 31.65, 11.8], roof);
  const steps = level > 0 ? 12 : 4;
  for (let i = 0; i < steps; i++)
    box(
      out,
      'granite',
      [-23.2, (2.95 * i) / steps, 25.0],
      [23.2, (2.95 * (i + 1)) / steps, 45.64 - (6.62 * i) / steps],
      i % 2 ? base : ash,
    );
  for (const s of [-1, 1]) {
    const x = s * 23.2;
    box(out, 'granite', [x - 0.5, 0, 26.0], [x + 0.5, 3.1, 44.87], base);
  }
  box(out, 'stone', [-20.18, 18.92, 25.0], [20.18, 21.79, 39.23], stone[0]);
  box(out, 'stone', [-20.72, 21.66, 24.65], [20.72, 22.62, 39.56], stone[2]);
  tympanum(out, level > 1);
  for (let i = 0; i < 6; i++)
    column(out, (i - 2.5) * 6.22, 36.68, [6, 12, 16, 24][level], level > 1);
  if (level < 1) return;
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 6.22;
    window(out, x, 3.2, 25.18, 4.25, 4.7, true, level > 1);
    window(out, x, 9.8, 25.18, 3.12, 6.32, true, level > 1);
  }
  box(out, 'stone', [-17.6, 8.2, 24.99], [17.6, 9.16, 25.73], stone[2]);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
