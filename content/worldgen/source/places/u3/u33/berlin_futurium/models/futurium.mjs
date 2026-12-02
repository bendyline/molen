/** Cast-glass wings, deep forecourts, and solar roof of the Futurium on the Spree. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  skin: { graph: 'glass_frit_triangular', slot: 'wall', roughness: 0.33, metallic: 0.12 },
  flashing: { graph: 'metal_stainless_beadblasted', slot: 'trim', roughness: 0.46, metallic: 0.22 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.77, metallic: 0 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'large-glazed-walls',
    slot: 'window',
    baseColorFactor: [0.48, 0.66, 0.72, 0.76],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.24,
    metallic: 0.06,
  },
  solar: {
    localRef: 'palette:#fefefe',
    name: 'roof-solar-cells',
    slot: 'roof',
    roughness: 0.28,
    metallic: 0.27,
  },
};

const upper = [
  [-39, -7],
  [-24, -29],
  [16, -29],
  [28, -19],
  [37, 13],
  [23, 34],
  [-24, 31],
  [-38, 13],
];
const lower = [
  [-36, -7],
  [-22, -12],
  [12, -12],
  [25, -17],
  [32, 12],
  [17, 16],
  [-18, 15],
  [-32, 11],
];
const silver = [0.74, 0.81, 0.82];
const flashing = [0.5, 0.58, 0.6];
const dark = [0.19, 0.23, 0.25];
const darkGlass = [0.53, 0.66, 0.68];
const concrete = [0.67, 0.65, 0.61];
const ref = 'palette:#ffffff';

function roofHeight(x, z) {
  return 20.4 + 0.035 * x + 0.043 * z;
}

function mix(a, b, t) {
  return a.map((value, axis) => value + (b[axis] - value) * t);
}

function face(out, surface, points, color) {
  quad(out, surface, points, normalFor(points[0], points[1], points[2]), color);
}

function plate(out, surface, ring, y, color) {
  const center = [0, y(0, 0), 0];
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i];
    const [nx, nz] = ring[(i + 1) % ring.length];
    const vertices = [center, [nx, y(nx, nz), nz], [x, y(x, z), z]];
    out.addTriangle(
      surface,
      ref,
      vertices,
      normalFor(...vertices),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  }
}

function crown(out, level) {
  plate(out, 'roof', upper, roofHeight, [0.36, 0.39, 0.38]);
  if (level === 'skyline') return;
  const rows = level === 'master' ? 9 : 5;
  const columns = level === 'master' ? 8 : 4;
  for (let row = 0; row < rows; row++) {
    const z0 = -18 + (row * 36) / rows;
    const z1 = z0 + 36 / rows - 0.42;
    for (let column = 0; column < columns; column++) {
      const x0 = -22.5 + (column * 45) / columns;
      const x1 = x0 + 45 / columns - 0.34;
      const vertices = [
        [x0, z1],
        [x1, z1],
        [x1, z0],
        [x0, z0],
      ].map(([x, z]) => [x, roofHeight(x, z) + 0.16, z]);
      const tint = 0.83 + ((row * 17 + column * 11) % 7) * 0.038;
      face(out, 'solar', vertices, [0.18 * tint, 0.27 * tint, 0.34 * tint]);
    }
  }
  const walk = [
    [-28, -18],
    [-25, 18],
    [-21, 24],
    [15, 26],
    [24, 18],
    [22, -17],
  ];
  const rail = walk.map(([x, z]) => [x, roofHeight(x, z) + 1.13, z]);
  tubePath(out, 'flashing', rail, 0.075, flashing, 5);
  if (level === 'master') {
    for (let i = 0; i < rail.length; i++) {
      const [x, y, z] = rail[i];
      box(out, 'flashing', [x - 0.07, y - 1.12, z - 0.07], [x + 0.07, y, z + 0.07], flashing);
    }
  }
}

function viewingSize(edge) {
  if (edge === 1) return [28, 8];
  if (edge === 5) return [28, 11];
  return null;
}

function envelope(out, level) {
  for (let edge = 0; edge < upper.length; edge++) {
    const following = (edge + 1) % upper.length;
    const [x, z] = upper[edge];
    const [nx, nz] = upper[following];
    const lowA = [x, level === 'skyline' ? 7.7 : 8.1, z];
    const lowB = [nx, level === 'skyline' ? 7.7 : 8.1, nz];
    const topA = [x, roofHeight(x, z), z];
    const topB = [nx, roofHeight(nx, nz), nz];
    const distance = Math.hypot(nx - x, nz - z);
    const cassettes =
      level === 'skyline'
        ? 2
        : level === 'district'
          ? Math.ceil(distance / 3.1)
          : Math.ceil(distance / 1.45);
    const tiers = level === 'skyline' ? 1 : level === 'district' ? 4 : 9;
    const glazing = viewingSize(edge);
    const openLeft = glazing ? (1 - glazing[0] / distance) / 2 : 1;
    const openRight = 1 - openLeft;
    const pointAt = (u, v) => mix(mix(lowA, lowB, u), mix(topA, topB, u), v);
    const topOfOpening = glazing ? glazing[1] / (pointAt(0.5, 1)[1] - 8.1) : 0;
    const ranges = glazing
      ? [
          [0, openLeft, 0, 1],
          [openLeft, openRight, topOfOpening, 1],
          [openRight, 1, 0, 1],
        ]
      : [[0, 1, 0, 1]];
    for (const [a, b, lower, upper] of ranges) {
      const n = Math.max(1, Math.ceil(cassettes * (b - a)));
      const rows = Math.max(1, Math.ceil(tiers * (upper - lower)));
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < n; col++) {
          const u0 = a + ((b - a) * col) / n;
          const u1 = a + ((b - a) * (col + 1)) / n;
          const v0 = lower + ((upper - lower) * row) / rows;
          const v1 = lower + ((upper - lower) * (row + 1)) / rows;
          const variation = 0.86 + ((edge * 9 + col * 17 + row * 29) % 13) * 0.018;
          const panel = [pointAt(u1, v0), pointAt(u0, v0), pointAt(u0, v1), pointAt(u1, v1)];
          face(
            out,
            'skin',
            panel,
            silver.map((value) => value * variation),
          );
        }
    }
    if (glazing) {
      const columns = level === 'master' ? 10 : level === 'district' ? 5 : 1;
      for (let i = 0; i < columns; i++) {
        const left = openLeft + ((openRight - openLeft) * i) / columns;
        const right = openLeft + ((openRight - openLeft) * (i + 1)) / columns;
        const bottom = pointAt(left, 0);
        const top = pointAt(left, topOfOpening);
        face(
          out,
          'glazing',
          [pointAt(right, 0), bottom, top, pointAt(right, topOfOpening)],
          darkGlass,
        );
        if (level !== 'skyline') tubePath(out, 'flashing', [bottom, top], 0.054, dark, 5);
      }
    }
    const [bx, bz] = lower[edge];
    const [cx, cz] = lower[following];
    const footA = [bx, 0.22, bz];
    const footB = [cx, 0.22, cz];
    const headA = [bx, 4.1, bz];
    const headB = [cx, 4.1, cz];
    face(out, 'flashing', [headA, headB, lowB, lowA], [0.58, 0.63, 0.63]);
    const floorDivisions =
      level === 'master' ? Math.ceil(distance / 3.0) : level === 'district' ? 4 : 1;
    for (let bay = 0; bay < floorDivisions; bay++) {
      const a = bay / floorDivisions;
      const b = (bay + 1) / floorDivisions;
      const surface = viewingSize(edge) || edge === 6 ? 'glazing' : 'skin';
      face(
        out,
        surface,
        [
          mix(footB, footA, 1 - b),
          mix(footB, footA, 1 - a),
          mix(headA, headB, a),
          mix(headA, headB, b),
        ],
        surface === 'skin' ? silver : darkGlass,
      );
      if (level !== 'skyline')
        tubePath(out, 'flashing', [mix(footA, footB, a), mix(headA, headB, a)], 0.055, dark, 5);
    }
    face(out, 'plinth', [[cx, 0, cz], [bx, 0, bz], footA, footB], concrete);
  }
}

function futurium(out, level) {
  envelope(out, level);
  crown(out, level);
  box(out, 'plinth', [-22, 0, 11], [22, 0.18, 31], concrete);
  box(out, 'plinth', [-24, 0, -31], [16, 0.18, -8], concrete);
  box(out, 'flashing', [-7.5, 0.19, -4.0], [8.0, 4.0, 5.5], dark);
}

export const buildMaster = (out) => futurium(out, 'master');
export const buildDistrict = (out) => futurium(out, 'district');
export const buildSkyline = (out) => futurium(out, 'skyline');
