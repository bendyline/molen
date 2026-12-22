/** Iridescent Kai Tak bowl and an 87 by 141 meter opening between its retracted roof leaves. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.56, metallic: 0.21 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8, metallic: 0 },
  panels: {
    slot: 'wall',
    localRef: 'palette:#70678c',
    name: 'blue violet iridescent panels',
    roughness: 0.53,
    metallic: 0.17,
  },
  glazing: {
    slot: 'window',
    localRef: 'palette:#526776',
    name: 'south stand glazing',
    roughness: 0.29,
    metallic: 0.14,
  },
  seats: {
    slot: 'wall',
    localRef: 'palette:#526b76',
    name: 'stadium seating bands',
    roughness: 0.78,
    metallic: 0,
  },
  grass: {
    slot: 'foundation',
    localRef: 'palette:#608350',
    name: 'field grass',
    roughness: 0.93,
    metallic: 0,
  },
};
const paving = [0.54, 0.53, 0.49];
const steel = [0.65, 0.66, 0.64];
const panel = [
  [0.33, 0.32, 0.47],
  [0.37, 0.33, 0.48],
  [0.39, 0.36, 0.53],
  [0.32, 0.37, 0.52],
  [0.37, 0.42, 0.56],
  [0.42, 0.39, 0.53],
  [0.44, 0.43, 0.58],
  [0.39, 0.34, 0.51],
];
const seatColors = [
  [0.26, 0.38, 0.42],
  [0.29, 0.42, 0.5],
  [0.31, 0.43, 0.47],
  [0.4, 0.36, 0.45],
];
function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function triangle(out, slot, q, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    q,
    normalFor(...q),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    color,
  );
}
function sgnpow(value, p) {
  return Math.sign(value) * Math.pow(Math.abs(value), p);
}
function point(a, y, rx, rz, p = 0.67) {
  return [rx * sgnpow(Math.cos(a), p), y, rz * sgnpow(Math.sin(a), p)];
}
function plaza(out, detail) {
  const n = detail === 'skyline' ? 16 : 36;
  loft(
    out,
    'foundation',
    [radialRing(0, 127, 139, n), radialRing(1.08, 127, 139, n), radialRing(4.55, 121, 131, n)],
    paving,
  );
  for (let i = 0; i < 7; i++)
    box(
      out,
      'foundation',
      [-37, 0, 105 + i * 3.25],
      [36.8, 4.56 - i * 0.51, 109 + i * 3.25],
      paving,
    );
  box(out, 'glazing', [-36.4, 4.48, 109.8], [36.2, 17.45, 119.5], [0.25, 0.34, 0.4]);
  box(out, 'wall', [-36.6, 4.49, 116.5], [-34.9, 17.48, 120.0], paving);
  box(out, 'wall', [34.7, 4.49, 116.5], [36.5, 17.48, 120.0], paving);
  if (detail === 'skyline') return;
  for (let i = 0; i < 11; i++) {
    const x = -32.6 + i * 6.53;
    box(out, 'trim', [x, 4.5, 119.49], [x + 0.16, 17.45, 119.7], steel);
  }
}
function cladding(out, detail) {
  const n = { master: 104, district: 50, skyline: 24 }[detail];
  const cuts =
    detail === 'skyline'
      ? [
          [4.5, 107, 111],
          [31, 120, 128],
          [48, 115, 122],
          [54, 108, 117],
        ]
      : [
          [4.5, 107, 111],
          [11, 111, 120],
          [17, 116, 124],
          [25, 119, 126],
          [32, 120, 128],
          [39, 119, 127],
          [45, 117, 125],
          [49, 114, 122],
          [54, 108, 117],
        ];
  const levels = cuts.map(([y, rx, rz]) =>
    Array.from({ length: n }, (_, i) => point((-2 * Math.PI * i) / n, y, rx, rz)),
  );
  for (let j = 1; j < levels.length; j++) {
    const [a, b] = [levels[j - 1], levels[j]];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const shift = Math.floor(2.3 * Math.sin((i / n) * Math.PI * 4) + 3.3);
      const tone = (shift + ((i * 11 + j * 3) % 5)) % panel.length;
      if (a[i][2] > 103 && Math.abs(a[i][0]) < 29 && b[i][1] <= 17) continue;
      triangle(out, 'panels', [a[i], a[k], b[k]], panel[tone]);
      triangle(
        out,
        'panels',
        [a[i], b[k], b[i]],
        panel[(tone + 2 + ((i * 7 + j) % 4)) % panel.length],
      );
    }
  }
}
function seats(out, detail) {
  const n = detail === 'master' ? 70 : detail === 'district' ? 34 : 16;
  const rows = detail === 'master' ? 13 : detail === 'district' ? 6 : 1;
  for (let j = 0; j < rows; j++) {
    const u = j / rows,
      v = (j + 1) / rows;
    const p = (a, t) =>
      point(a, 4.72 + 27.3 * t, 38.5 + 68.2 * t, 57.5 + 57.9 * t, 0.47 + 0.15 * t);
    for (let i = 0; i < n; i++) {
      const a = (-2 * Math.PI * i) / n,
        b = (-2 * Math.PI * (i + 1)) / n;
      face(
        out,
        'seats',
        [p(a, u), p(a, v), p(b, v), p(b, u)],
        i % 11 === 0 ? paving : seatColors[(i + 2 * j) % seatColors.length],
      );
    }
  }
  const count = detail === 'skyline' ? 5 : 11;
  for (let i = 0; i < count; i++) {
    const z = -57.8 + (115.6 * i) / count;
    box(
      out,
      'grass',
      [-39.2, 4.54, z],
      [39.2, 4.71, z + 115.6 / count],
      i % 2 ? [0.29, 0.43, 0.24] : [0.32, 0.46, 0.24],
    );
  }
  for (const x of [-34, 33.77])
    box(out, 'trim', [x, 4.69, -52.5], [x + 0.23, 4.74, 52.5], [0.7, 0.69, 0.6]);
  for (const z of [-52.5, -0.12, 52.27])
    box(out, 'trim', [-34, 4.69, z], [34, 4.74, z + 0.23], [0.7, 0.69, 0.6]);
}
function roofRing(out, detail) {
  const side = detail === 'master' ? 20 : detail === 'district' ? 11 : 5;
  const corners = [
    [-43.5, -70.5],
    [-43.5, 70.5],
    [43.5, 70.5],
    [43.5, -70.5],
  ];
  const ring = corners.flatMap(([x, z], i) => {
    const [u, v] = corners[(i + 1) % corners.length];
    return Array.from({ length: side }, (_, j) => [
      x + ((u - x) * j) / side,
      z + ((v - z) * j) / side,
    ]);
  });
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const p = (k, t) => {
      const [x, z] = ring[k];
      const h = Math.atan2(z, x);
      const p = point(h, 53.9, 108.2, 117.1);
      return [x + (p[0] - x) * t, 55.25 - 1.35 * t, z + (p[2] - z) * t];
    };
    face(out, 'roof', [p(i, 0), p(i, 1), p(j, 1), p(j, 0)], [0.53, 0.56, 0.54]);
  }
  for (const sign of [-1, 1]) {
    const a = sign < 0 ? -100.8 : 43.8,
      b = sign < 0 ? -43.8 : 100.8;
    const cells = detail === 'master' ? 20 : detail === 'district' ? 10 : 4;
    for (let i = 0; i < cells; i++) {
      const z = -70.48 + (140.96 * i) / cells;
      const end = -70.48 + (140.96 * (i + 1)) / cells;
      box(
        out,
        'roof',
        [a, 55.2, z],
        [b, 58.4, end],
        i % 2 ? [0.63, 0.64, 0.62] : [0.59, 0.61, 0.6],
      );
      if (detail !== 'skyline') box(out, 'trim', [a, 58.37, z + 0.16], [b, 58.52, z + 0.26], steel);
    }
  }
  for (const z of [-71.2, 71.2])
    box(out, 'trim', [-91, 55.0, z - 0.15], [91, 58.58, z + 0.15], steel);
}
function build(out, detail) {
  plaza(out, detail);
  cladding(out, detail);
  seats(out, detail);
  roofRing(out, detail);
}
export const buildModel = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
