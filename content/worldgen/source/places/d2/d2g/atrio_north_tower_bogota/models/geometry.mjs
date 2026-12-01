/** ATRIO's completed north tower with orange structural diagonals and open plaza. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.48, metallic: 0.21 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87, metallic: 0 },
  brace: {
    slot: 'trim',
    localRef: 'palette:#c28052',
    name: 'orange expressed steel frame',
    roughness: 0.53,
    metallic: 0.13,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#66899d',
    name: 'blue glazed office curtain',
    roughness: 0.26,
    metallic: 0.19,
  },
};
const pale = [0.64, 0.65, 0.62];
const shade = [0.45, 0.46, 0.43];
const steel = [0.54, 0.61, 0.61];
const orange = [0.66, 0.29, 0.12];
const glass = [
  [0.29, 0.42, 0.49],
  [0.3, 0.43, 0.52],
  [0.33, 0.44, 0.51],
];

function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function half(y) {
  const t = (y - 27.1) / (199.2 - 27.1);
  return [26.7 - 2.5 * t, 23.2 - 1.7 * t];
}
function quadrants(y, offset = 0) {
  const [w, d] = half(y);
  return [
    [-w - offset, y, -d - offset],
    [-w - offset, y, d + offset],
    [w + offset, y, d + offset],
    [w + offset, y, -d - offset],
  ];
}
function frameAt(side, u, y, d = 0) {
  const [w, z] = half(y);
  const alongx = u * w,
    alongz = u * z;
  return [
    [alongx, y, z + d],
    [w + d, y, -alongz],
    [-alongx, y, -z - d],
    [-w - d, y, alongz],
  ][side];
}

function plaza(out, detail) {
  box(out, 'base', [-40.8, 0, -38.1], [41.6, 0.42, 39.9], shade);
  box(out, 'wall', [-8.2, 0.41, -12.6], [8.2, 27.37, 12.75], shade);
  box(out, 'glass', [-11.9, 0.42, -6.8], [11.8, 11.78, 10.2], glass[1]);
  for (const x of [-22.4, 22.4])
    for (const z of [-15.4, 15.4]) {
      box(out, 'base', [x - 1.31, 0.4, z - 1.31], [x + 1.31, 1.27, z + 1.31], pale);
      beam(out, 'brace', [x * 0.87, 1.13, z * 0.81], [x, 26.91, z], 1.23, 1.33, orange);
      beam(out, 'brace', [x * 0.87, 13.9, z * 0.81], [-x * 0.12, 27.15, z], 0.82, 0.91, orange);
    }
  box(out, 'wall', [-28.1, 25.9, -24.3], [28.1, 27.23, 24.3], pale);
  if (detail === 'skyline') return;
  for (let i = 0; i < 5; i++)
    box(
      out,
      'base',
      [-15.8, 0.42, 25.9 + i * 1.83],
      [15.9, 0.87 - i * 0.096, 27.79 + i * 1.83],
      pale,
    );
}

function curtain(out, detail) {
  loft(out, 'glass', [quadrants(27.1), quadrants(199.2)], glass[1]);
  loft(out, 'steel', [quadrants(197.96, 0.19), quadrants(200.65, 0.42)], steel);
  box(out, 'roof', [-17.6, 200.42, -13.5], [16.1, 201, 17.0], shade);
  const rows = { master: 44, district: 16, skyline: 4 }[detail];
  const columns = { master: 13, district: 7, skyline: 3 }[detail];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < rows; i++) {
      const y = 27.36 + (171.6 * i) / rows;
      const high = y + 171.6 / rows - 0.12;
      for (let j = 0; j < columns; j++) {
        const a = -0.989 + (1.978 * j) / columns,
          b = a + 1.978 / columns - 0.008;
        face(
          out,
          'glass',
          [
            frameAt(side, a, y, 0.038),
            frameAt(side, b, y, 0.038),
            frameAt(side, b, high, 0.038),
            frameAt(side, a, high, 0.038),
          ],
          glass[(i + j * 3 + side) % glass.length],
        );
      }
    }
    for (let j = 0; j <= columns; j++) {
      const a = -1 + (2 * j) / columns;
      const b = Math.min(1.016, a + 0.0075);
      face(
        out,
        'steel',
        [
          frameAt(side, a, 27.27, 0.12),
          frameAt(side, b, 27.27, 0.12),
          frameAt(side, b, 199.0, 0.12),
          frameAt(side, a, 199.0, 0.12),
        ],
        steel,
      );
    }
  }
}

function braces(out, detail) {
  for (const side of [0, 2]) {
    const divisions = [
      [27.58, 62.7],
      [62.7, 100.35],
      [100.35, 139.2],
      [139.2, 173.4],
      [173.4, 197.82],
    ];
    for (const [i, [lo, hi]] of divisions.entries()) {
      const sign = i % 2 === 0 ? 1 : -1;
      const mark = (u, y) => frameAt(side, u, y, detail === 'skyline' ? 0.51 : 0.43);
      beam(out, 'brace', mark(-0.91 * sign, lo), mark(0.91 * sign, hi), 0.86, 0.91, orange);
      if (i < 4)
        beam(out, 'brace', mark(0.88 * sign, lo), mark(-0.88 * sign, hi), 0.69, 0.94, orange);
    }
    for (const u of [-0.933, 0.933]) {
      beam(
        out,
        'brace',
        frameAt(side, u, 27.4, 0.51),
        frameAt(side, u, 197.9, 0.51),
        0.58,
        0.52,
        orange,
      );
    }
  }
}

function tower(out, detail) {
  plaza(out, detail);
  curtain(out, detail);
  braces(out, detail);
}
export const buildModel = (out) => tower(out, 'master');
export const buildDistrict = (out) => tower(out, 'district');
export const buildSkyline = (out) => tower(out, 'skyline');
