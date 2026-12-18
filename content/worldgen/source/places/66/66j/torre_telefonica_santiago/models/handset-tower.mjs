/** Independently authored from OSM building parts and licensed exterior photographs. */
import { ShapeUtils, Vector2 } from 'three';
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  core: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.27 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.13 },
};

const pale = [0.67, 0.705, 0.745];
const pilaster = [0.73, 0.754, 0.775];
const structure = [0.79, 0.813, 0.823];
const base = [0.55, 0.569, 0.573];
const blue = [0.155, 0.289, 0.455];
const shaded = [0.071, 0.122, 0.154];
const louver = [0.147, 0.326, 0.329];
const cover = [0.299, 0.323, 0.325];
const recessedGround = -3.5;
const tint = (rgb, factor) => rgb.map((value) => value * factor);
const wall = (out, slot, points, color) =>
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
const whiteRef = 'palette:#ffffff';
const wingSill = (x) => 0.89 + Math.min(3.02, Math.max(0, (-x - 24) * 0.041));

function footprint(name) {
  const points = site.outlineParts[name].outline.map(([x, z]) => [
    Math.round(x * 10000) / 10000,
    Math.round(z * 10000) / 10000,
  ]);
  const vectors = points.map(([x, z]) => new Vector2(x, z));
  if (ShapeUtils.isClockWise(vectors)) return points;
  return points.reverse();
}

const outline = Object.fromEntries(
  Object.keys(site.outlineParts).map((name) => [name, footprint(name)]),
);

function walls(out, slot, ring, low, high, color) {
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const baseA = typeof low === 'function' ? low(a[0]) : low;
    const baseB = typeof low === 'function' ? low(b[0]) : low;
    const topA = typeof high === 'function' ? high(a[0]) : high;
    const topB = typeof high === 'function' ? high(b[0]) : high;
    wall(
      out,
      slot,
      [
        [a[0], baseA, a[1]],
        [b[0], baseB, b[1]],
        [b[0], topB, b[1]],
        [a[0], topA, a[1]],
      ],
      color,
    );
  }
}

function cap(out, slot, ring, height, color, upward = true) {
  const vertices = ring.map(([x, z]) => new Vector2(x, z));
  const normal = [0, upward ? 1 : -1, 0];
  for (const indices of ShapeUtils.triangulateShape(vertices, [])) {
    const points = indices.map((index) => [ring[index][0], height, ring[index][1]]);
    out.addTriangle(
      slot,
      whiteRef,
      points,
      normal,
      points.map(([x, , z]) => [x, z]),
      color,
    );
  }
}

function officeBands(top, rows, strip) {
  for (let i = 0; i < rows; i++) {
    const low = 4.75 + ((top - 5.65) * i) / rows;
    const high = 4.75 + ((top - 5.65) * (i + 1)) / rows;
    const gap = (high - low) * 0.32;
    strip('core', low, high - gap, pale);
    strip('glass', high - gap, high, tint(blue, i % 2 ? 0.84 : 0.93));
  }
}

function tieredWing(out, ring, top, floors, detail) {
  // Ground rises toward the east. Keep the sill clear of the approximate filtered grade.
  walls(out, 'base', ring, recessedGround, wingSill, base);
  cap(out, 'base', ring, recessedGround, base, false);
  walls(out, 'glass', ring, wingSill, 4.75, shaded);
  if (detail) {
    const rows = detail === 1 ? Math.ceil(floors * 0.7) : floors;
    officeBands(top, rows, (slot, low, high, color) => walls(out, slot, ring, low, high, color));
  } else {
    for (let edge = 0; edge < ring.length; edge++) {
      const [a, b] = [ring[edge], ring[(edge + 1) % ring.length]];
      // Preserve the long plaza-facing wing's banding at the skyline transition.
      const rows = a[1] > 15 && b[1] > 15 && Math.abs(a[0] - b[0]) > 45 ? 7 : 2;
      officeBands(top, rows, (slot, low, high, color) =>
        wall(
          out,
          slot,
          [
            [a[0], low, a[1]],
            [b[0], low, b[1]],
            [b[0], high, b[1]],
            [a[0], high, a[1]],
          ],
          color,
        ),
      );
    }
  }
  walls(out, 'core', ring, top - 0.9, top, pilaster);
  cap(out, 'roof', ring, top, cover);
}

function entryDetails(out, detail) {
  const columns = detail === 2 ? 10 : 5;
  for (let i = 0; i <= columns; i++) {
    const x = -14.8 + (29.6 * i) / columns;
    const width = i === 0 || i === columns ? 0.16 : 0.065;
    box(out, 'steel', [x - width, 0.63, 11.49], [x + width, 5.31, 11.62], tint(cover, 1.4));
  }
  box(out, 'steel', [-14.95, 3.18, 11.45], [14.95, 3.31, 11.63], tint(cover, 1.4));
  for (const x of [-82, -74, -66, -58, -50, -42, -34]) {
    box(out, 'core', [x - 0.29, wingSill(x) - 0.05, 18.32], [x + 0.29, 4.75, 18.58], pilaster);
  }
}

const planeZ = (x) => 13.08 - x * 0.08;
const width = 30;
const faceSpans = [
  [5.3, 78.1],
  [83.3, 120.5],
];

function frontPane(out, left, right, low, high, offset, shade) {
  wall(
    out,
    'glass',
    [
      [left, low, planeZ(left) + offset],
      [right, low, planeZ(right) + offset],
      [right, high, planeZ(right) + offset],
      [left, high, planeZ(left) + offset],
    ],
    shade,
  );
}

function curtain(out, detail) {
  const columns = detail === 2 ? 14 : detail === 1 ? 8 : 2;
  for (const [index, [low, high]] of faceSpans.entries()) {
    const rows = detail === 2 ? [22, 11][index] : detail === 1 ? [11, 5][index] : [4, 2][index];
    for (let row = 0; row < rows; row++) {
      const y0 = low + ((high - low) * row) / rows;
      const y1 = low + ((high - low) * (row + 1)) / rows;
      for (let col = 0; col < columns; col++) {
        const a = -width / 2 + (width * col) / columns;
        const b = -width / 2 + (width * (col + 1)) / columns;
        const shade = 0.9 + ((row * 11 + col * 7 + index) % 11) * 0.023;
        frontPane(out, a, b, y0, y1 - (detail === 0 ? 0.57 : 0.25), 0, tint(blue, shade));
        frontPane(out, a, b, y1 - (detail === 0 ? 0.57 : 0.25), y1, 0, tint(shaded, 1.19));
      }
    }
  }
  frontPane(out, -15, 15, 78.1, 83.3, -0.45, shaded);
  frontPane(out, -15, 15, 120.5, 126, -0.45, shaded);
  const rear = -14.35;
  box(out, 'glass', [-14.95, 5.28, rear], [14.95, 120.55, 10.85], tint(shaded, 1.25));
  const columnsRear = detail === 2 ? 23 : detail === 1 ? 11 : 4;
  for (let row = 1; row < columnsRear; row++) {
    const y = 5.3 + (114.8 * row) / columnsRear;
    box(
      out,
      'steel',
      [-14.95, y, rear - 0.13],
      [14.95, y + 0.18, rear + 0.025],
      tint(pilaster, 0.66),
    );
  }
}

function frontBrace(out, ax, ay, bx, by, radius, detail) {
  const support = (x, y) => [x, y, planeZ(x) + 0.28];
  if (detail) {
    beam(out, 'steel', support(ax, ay), support(bx, by), radius, 0.22, structure);
    return;
  }
  const run = Math.hypot(bx - ax, by - ay);
  const dx = ((by - ay) * radius) / (2 * run);
  const dy = ((ax - bx) * radius) / (2 * run);
  const quadPoints = [
    support(ax - dx, ay - dy),
    support(bx - dx, by - dy),
    support(bx + dx, by + dy),
    support(ax + dx, ay + dy),
  ];
  if (normalFor(...quadPoints.slice(0, 3))[2] < 0) quadPoints.reverse();
  wall(out, 'steel', quadPoints, structure);
}

function bracing(out, detail) {
  for (const [i, [y0, y1]] of faceSpans.entries()) {
    const rows = i === 0 ? 4 : 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < 2; col++) {
        const x0 = -15 + col * 15;
        const x1 = x0 + 15;
        const lo = y0 + ((y1 - y0) * row) / rows;
        const hi = y0 + ((y1 - y0) * (row + 1)) / rows;
        frontBrace(out, x0, lo, x1, hi, detail ? 0.43 : 0.5, detail);
        frontBrace(out, x1, lo, x0, hi, detail ? 0.43 : 0.5, detail);
      }
    }
  }
  for (const [low, high, bays] of [
    [78.5, 83.1, 8],
    [121, 125.95, 7],
  ]) {
    for (let n = 0; n < bays; n++) {
      const a = -15 + (30 * n) / bays;
      const b = -15 + (30 * (n + 1)) / bays;
      frontBrace(out, a, n % 2 ? high : low, b, n % 2 ? low : high, 0.36, detail);
    }
    frontBrace(out, -14.9, low, 14.9, low + 0.02, 0.47, detail);
    frontBrace(out, -14.9, high, 14.9, high + 0.02, 0.29, detail);
  }
}

function rectangularCore(out, left, detail) {
  const [x0, x1] = left ? [-25.64, -15] : [15, 25.64];
  const maxY = left ? 123.4 : 132.4;
  const back = left ? -14.6 : -14.62;
  const front = left ? 14.63 : 14.22;
  box(out, 'core', [x0, 0.62, back], [x1, maxY, front], pale);
  const vents = left
    ? [
        [19, 71],
        [84, 115],
      ]
    : [
        [10, 21],
        [26, 36],
        [43, 76],
        [80, 89],
        [103, 125],
      ];
  for (const [low, high] of vents) {
    const center = (x0 + x1) / 2;
    box(
      out,
      'glass',
      [center - 1.37, low, front + 0.007],
      [center + 1.34, high, front + 0.069],
      shaded,
    );
    if (!detail) continue;
    for (let y = low + 0.8; y < high; y += detail === 2 ? 1.16 : 2.45) {
      box(
        out,
        'steel',
        [center - 1.37, y, front + 0.07],
        [center + 1.36, y + 0.095, front + 0.14],
        louver,
      );
    }
  }
  const x = left ? x0 - 0.036 : x1 + 0.018;
  box(
    out,
    'glass',
    [x, 18, -2.72],
    [x + 0.023, maxY - 0.32, 0.36],
    tint(shaded, left ? 1.19 : 0.89),
  );
}

function crown(out, detail) {
  box(out, 'roof', [-15.05, 120.5, -14.61], [15.04, 123.4, 4.8], cover);
  for (const x of [-12, -6, 0, 6, 12]) {
    box(
      out,
      'steel',
      [x - 0.15, 123.38, 3.2],
      [x + 0.15, 127.84 + x * 0.025, 3.5],
      tint(structure, 0.56),
    );
  }
  const sections = detail === 2 ? 14 : 5;
  for (let i = 0; i < sections; i++) {
    const at = (j, z) => {
      const x = -16 + (32 * j) / sections;
      const inset = 2.2 * (x / 16) * (x / 16);
      return [x, 127.8 + 0.8 * (x / 16) + 0.19 * (z - 3.2), z - inset];
    };
    const points = [at(i + 1, 3.2), at(i, 3.2), at(i, 14.5), at(i + 1, 14.5)];
    wall(out, 'roof', points, cover);
    wall(
      out,
      'roof',
      points.toReversed().map(([x, y, z]) => [x, y - 0.09, z]),
      tint(cover, 0.62),
    );
    const [a, b] = [at(i, 14.5), at(i + 1, 14.5)];
    wall(
      out,
      'steel',
      [[a[0], a[1] - 1.36, a[2]], [b[0], b[1] - 1.36, b[2]], b, a],
      tint(structure, 0.55),
    );
  }
  const ring = outline.spireCore;
  walls(out, 'core', ring, 123.29, 132.45, pilaster);
  cap(out, 'roof', ring, 132.45, cover);
  box(out, 'steel', [20.88, 132.28, 3.73], [25.19, 142.35, 6.21], tint(louver, 0.87));
  box(out, 'steel', [21.51, 142.35, 4.11], [24.47, 143, 5.72], tint(pilaster, 0.68));
  const ribs = detail === 2 ? 16 : detail === 1 ? 8 : 3;
  for (let i = 0; i < ribs; i++) {
    const y = 133.1 + (8.95 * i) / ribs;
    box(out, 'steel', [20.76, y, 6.16], [25.24, y + 0.17, 6.31], louver);
  }
}

function build(out, detail) {
  const tower = outline.tower;
  walls(out, 'base', tower, recessedGround, 0.63, base);
  cap(out, 'base', tower, recessedGround, base, false);
  box(out, 'glass', [-15.01, 0.63, -14.05], [15.01, 5.31, 11.5], shaded);
  rectangularCore(out, true, detail);
  rectangularCore(out, false, detail);
  curtain(out, detail);
  bracing(out, detail);
  crown(out, detail);
  tieredWing(out, outline.eastWing, 38, 9, detail);
  tieredWing(out, outline.southWing, 20, 5, detail);
  tieredWing(out, outline.southAnnex, 20.4, 6, detail);
  tieredWing(out, outline.eastAnnex, 12.4, 3, detail);
  if (detail) entryDetails(out, detail);
  walls(out, 'core', outline.eastMechanical, 38, 42, pilaster);
  cap(out, 'roof', outline.eastMechanical, 42, cover);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
