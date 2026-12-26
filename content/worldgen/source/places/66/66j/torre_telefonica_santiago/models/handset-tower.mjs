/** Independently authored from OSM building parts and licensed exterior photographs. */
import { ShapeUtils, Vector2 } from 'three';
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  core: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.27 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.13 },
};

const pale = [0.61, 0.63, 0.685];
const pilaster = [0.68, 0.7, 0.735];
/** Pale reflecting glass of the tall front, and the joints that divide it. */
const mirror = [0.36, 0.455, 0.47];
const seam = [0.52, 0.57, 0.58];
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

/** The low wing's frame: a recessed top storey with round posts, a colonnade, a glazed east end. */
function wingDetails(out, detail) {
  const front = 18.53,
    plate = (slot, a, b, y0, y1, z, color) =>
      wall(
        out,
        slot,
        [
          [a, y0, z],
          [b, y0, z],
          [b, y1, z],
          [a, y1, z],
        ],
        color,
      );
  plate('core', -86, -25.7, 31.2, 38, front + 0.02, pilaster);
  plate('glass', -83, -28.5, 32, 34.6, front + 0.06, tint(shaded, 0.8));
  plate('core', -86, -83, 4.75, 31.2, front + 0.02, pilaster);
  if (detail === 2)
    for (let i = 1; i < 9; i++) {
      const x = -83 + (54.5 * i) / 9;
      box(out, 'core', [x - 0.35, 32, front], [x + 0.35, 34.6, front + 0.12], pale);
    }
  const end = (x, z0, z1, y0, y1, slot, color) =>
    wall(
      out,
      slot,
      [
        [x, y0, z0],
        [x, y0, z1],
        [x, y1, z1],
        [x, y1, z0],
      ],
      color,
    );
  for (const [x, z0, z1, a, b] of [
    [-86.03, -7.9, 18.5, 2.6, 15.6],
    [-95.27, -19.5, -4.9, -17.4, -7.4],
  ]) {
    end(x, z0, z1, 13, 38, 'core', pilaster);
    end(x - 0.04, a, b, 14.2, 33.6, 'glass', tint(blue, 0.8));
  }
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
/** The upper curtain is wider than the lower one: it laps over the eastern core and stands proud. */
const LOWER = { x0: -15, x1: 15, y0: 5.3, y1: 77, lift: 0 };
const UPPER = { x0: -20.6, x1: 15, y0: 82, y1: 117.4, lift: 2.5 };

function frontPane(out, left, right, low, high, offset, shade, slot = 'glass') {
  wall(
    out,
    slot,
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
  for (const [index, { x0, x1, y0, y1, lift }] of [LOWER, UPPER].entries()) {
    const columns = detail === 2 ? 12 : detail === 1 ? 8 : 2,
      rows = detail === 2 ? [20, 10][index] : detail === 1 ? [10, 5][index] : [4, 2][index],
      line = detail === 0 ? 0 : 0.16;
    const x = (i) => x0 + ((x1 - x0) * i) / columns,
      y = (i) => y0 + ((y1 - y0) * i) / rows;
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < columns; col++) {
        const shade = 0.9 + ((row * 11 + col * 7 + index) % 11) * 0.02;
        frontPane(out, x(col), x(col + 1), y(row), y(row + 1) - line, lift, tint(mirror, shade));
        if (line) frontPane(out, x(col), x(col + 1), y(row + 1) - line, y(row + 1), lift, tint(mirror, 0.72));
      }
    // Three upright joints split each field into quarters.
    if (detail === 2)
      for (const t of [0.25, 0.5, 0.75]) {
        const at = x0 + (x1 - x0) * t;
        frontPane(out, at - 0.09, at + 0.09, y0, y1, lift + 0.06, seam, 'steel');
      }
  }
  // Edge of the wider upper field: its free east side, its underside and its top.
  const { x0, x1, y0, y1, lift } = UPPER,
    side = [x0, planeZ(x0)],
    far = [x1, planeZ(x1)];
  wall(
    out,
    'glass',
    [
      [x0, y0, side[1] - 0.4],
      [x0, y0, side[1] + lift],
      [x0, y1, side[1] + lift],
      [x0, y1, side[1] - 0.4],
    ],
    tint(shaded, 1.6),
  );
  if (detail) {
    const folds = detail === 2 ? 10 : 6,
      rise = (y1 - y0) / folds,
      z = (i) => side[1] + (i % 2 ? lift - 0.25 : -0.15);
    for (let i = 0; i < folds; i++)
      beam(out, 'steel', [x0 - 0.12, y0 + i * rise, z(i)], [x0 - 0.12, y0 + (i + 1) * rise, z(i + 1)], 0.42, 0.3, structure);
    for (const at of [-0.15, lift - 0.2])
      beam(out, 'steel', [x0 - 0.1, y0, side[1] + at], [x0 - 0.1, y1, side[1] + at], 0.4, 0.34, structure);
  }
  wall(
    out,
    'steel',
    [
      [x1, y0, far[1] + lift],
      [x1, y0, far[1] - 0.4],
      [x1, y1, far[1] - 0.4],
      [x1, y1, far[1] + lift],
    ],
    pilaster,
  );
  for (const [y, up] of [
    [y0, false],
    [y1, true],
  ]) {
    const points = [
      [x0, y, side[1] + lift],
      [x1, y, far[1] + lift],
      [x1, y, far[1] - 1.6],
      [x0, y, side[1] - 1.6],
    ];
    wall(out, 'steel', up ? points : points.toReversed(), up ? pilaster : cover);
  }
  // Dark recesses behind the two open trusses.
  frontPane(out, -15, 15, 77, 82, -0.45, shaded);
  frontPane(out, -15, 15, 117.4, 122.6, -0.45, shaded);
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

function frontBrace(out, ax, ay, bx, by, radius, detail, lift = 0) {
  const support = (x, y) => [x, y, planeZ(x) + 0.28 + lift];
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
  for (const [i, { x0, x1, y0, y1, lift }] of [LOWER, UPPER].entries()) {
    const rows = i === 0 ? 4 : 2,
      wide = (x1 - x0) / 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < 2; col++) {
        const a = x0 + col * wide;
        const lo = y0 + ((y1 - y0) * row) / rows;
        const hi = y0 + ((y1 - y0) * (row + 1)) / rows;
        frontBrace(out, a, lo, a + wide, hi, detail ? 0.43 : 0.5, detail, lift);
        frontBrace(out, a + wide, lo, a, hi, detail ? 0.43 : 0.5, detail, lift);
      }
    }
  }
  // Crossed truss between the two fields, and the open truss under the roof visor.
  for (let n = 0; n < 4; n++) {
    const a = -15 + 7.5 * n;
    frontBrace(out, a + 0.3, 77.2, a + 7.2, 81.8, 0.5, detail);
    if (detail) frontBrace(out, a + 7.2, 77.2, a + 0.3, 81.8, 0.5, detail);
  }
  const bays = detail ? 7 : 4;
  for (let n = 0; n < bays; n++) {
    const a = -15 + (30 * n) / bays;
    const b = -15 + (30 * (n + 1)) / bays;
    frontBrace(out, a, n % 2 ? 122.2 : 117.8, b, n % 2 ? 117.8 : 122.2, 0.42, detail);
  }
  if (detail) frontBrace(out, -14.9, 77.1, 14.9, 77.12, 0.47, detail);
}

/** Dark louvred recess on the front or a side of a core. */
function louvres(out, side, at, a, b, low, high, detail) {
  // side 0: front, a to b along x at depth `at`; side 1: west wall, a to b along z at x = `at`.
  const plate = (slot, u0, u1, y0, y1, d, color) =>
    side === 0
      ? wall(
          out,
          slot,
          [
            [u0, y0, at + d],
            [u1, y0, at + d],
            [u1, y1, at + d],
            [u0, y1, at + d],
          ],
          color,
        )
      : wall(
          out,
          slot,
          [
            [at + d, y0, u1],
            [at + d, y0, u0],
            [at + d, y1, u0],
            [at + d, y1, u1],
          ],
          color,
        );
  plate('glass', a, b, low, high, 0.05, shaded);
  if (detail < 2) return;
  for (let y = low + 0.8; y < high - 0.2; y += 1.3) plate('steel', a, b, y, y + 0.14, 0.12, louver);
}

function rectangularCore(out, left, detail) {
  if (left) {
    // Eastern core, beside the low wing: a louvred joint behind the front half, a lower back.
    box(out, 'core', [-25.64, 0.62, 1.8], [-15, 123.4, 14.63], pale);
    box(out, 'glass', [-25.2, 0.62, -2], [-15, 121.6, 1.8], tint(shaded, 1.19));
    box(out, 'core', [-25.64, 0.62, -6.8], [-15, 118.4, -2], pale);
    box(out, 'core', [-25.64, 0.62, -14.6], [-15, 104, -6.8], pale);
    if (detail === 2)
      for (let y = 40; y < 121; y += 1.9)
        box(out, 'steel', [-25.42, y, -1.96], [-25.22, y + 0.5, 1.76], tint(cover, 1.1));
    if (detail) louvres(out, 0, 14.63, -20.6, -19.7, 62, 72, detail);
    return;
  }
  // Western core: three steps down from the corner that carries the mast, split by a glazed joint.
  const [x0, x1] = [15, 25.64],
    front = 14.22;
  box(out, 'core', [x0, 0.62, 1.6], [x1, 124, front], pale);
  box(out, 'glass', [x0, 0.62, -0.7], [x1 - 0.45, 122.4, 1.6], tint(shaded, 1.5));
  box(out, 'core', [x0, 0.62, -5.6], [x1, 116.6, -0.7], pale);
  box(out, 'core', [x0, 0.62, -14.62], [x1, 104, -5.6], pale);
  // Openings in pairs either side of the corner pier.
  for (const [low, high] of [
    [12.8, 16],
    [21.4, 29],
    [34.2, 61.5],
    [66, 70],
    [74.4, 81.8],
    [86.4, 114],
  ]) {
    louvres(out, 0, front, 20.9, x1 - 0.75, low, high, detail);
    louvres(out, 1, x1, 8.6, front - 1.3, low, high, detail);
  }
  if (detail < 2) return;
  for (let y = 4.6; y < 121; y += 3.5)
    box(out, 'steel', [x1 - 0.46, y, -0.68], [x1 - 0.38, y + 0.3, 1.58], tint(cover, 1.3));
}

/** Visor over the top truss, curved round the eastern core, and the two-bladed mast. */
function crown(out, detail) {
  box(out, 'roof', [-15.05, 120.5, -14.61], [15.04, 123.2, 10.6], cover);
  // The visor sweeps in a quarter round over the eastern core and runs straight to the western one.
  const steps = detail === 2 ? 10 : detail === 1 ? 6 : 3,
    front = (x) => planeZ(x) + 2.6,
    plan = [
      [15, 3.4],
      [15, front(15)],
    ];
  for (let i = 0; i <= steps; i++) {
    const t = Math.PI / 2 + ((Math.PI / 2) * i) / steps;
    plan.push([-12 + 12.6 * Math.cos(t), 2 + (front(-12) - 2) * Math.sin(t)]);
  }
  if (!ShapeUtils.isClockWise(plan.map(([x, z]) => new Vector2(x, z)))) plan.reverse();
  const slats = detail === 2 ? 4 : 1;
  for (let i = 0; i < slats; i++)
    walls(out, 'steel', plan, 123.45 + (2.2 * i) / slats, 123.45 + (2.2 * (i + 1)) / slats, tint(cover, i % 2 ? 1.25 : 0.85));
  cap(out, 'roof', plan, 125.65, cover);
  cap(out, 'steel', plan, 123.45, tint(cover, 0.62), false);
  box(out, 'core', [13.6, 123, 1.75], [19.3, 126.4, 8.35], pilaster);
  const blade = tint(louver, 0.62);
  box(out, 'steel', [19.3, 123.9, 2.2], [25.5, 133, 8], blade);
  box(out, 'steel', [19.3, 133, 2.6], [21.7, 143, 7.6], blade);
  box(out, 'steel', [23.1, 133, 2.6], [25.5, 137.6, 7.6], blade);
  if (detail === 0) return;
  const ribs = detail === 2 ? 11 : 5;
  for (const [x, top] of [
    [19.3, 142.4],
    [23.1, 137],
  ])
    for (let i = 0; i < ribs; i++) {
      const y = 133.4 + ((top - 133.4) * i) / ribs;
      box(out, 'steel', [x - 0.12, y, 7.5], [x + 2.52, y + 0.32, 7.85], tint(louver, 1.5));
    }
}

/** Round stair at the joint of the low wing and the tower. */
function stair(out, detail) {
  const n = detail === 2 ? 14 : 8,
    ring = Array.from({ length: n }, (_, i) => {
      const t = (-2 * Math.PI * i) / n;
      return [-28.2 + 2.5 * Math.cos(t), 18.1 + 2.5 * Math.sin(t)];
    });
  if (!ShapeUtils.isClockWise(ring.map(([x, z]) => new Vector2(x, z)))) ring.reverse();
  walls(out, 'core', ring, 0.6, 39.6, tint(pale, 0.86));
  cap(out, 'roof', ring, 39.6, cover);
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
  if (detail) stair(out, detail);
  tieredWing(out, outline.eastWing, 38, 9, detail);
  tieredWing(out, outline.southWing, 20, 5, detail);
  tieredWing(out, outline.southAnnex, 20.4, 6, detail);
  tieredWing(out, outline.eastAnnex, 12.4, 3, detail);
  if (detail) {
    wingDetails(out, detail);
    entryDetails(out, detail);
  }
  walls(out, 'core', outline.eastMechanical, 38, 42, pilaster);
  cap(out, 'roof', outline.eastMechanical, 42, cover);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
