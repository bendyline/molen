import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.82 },
  granite: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  blue: { slot: 'roof', graph: 'metal_painted', metallic: 0.27, roughness: 0.47 },
  frame: { slot: 'trim', graph: 'metal_stainless', metallic: 0.28, roughness: 0.44 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.19, roughness: 0.32 },
};
const limestone = rgb('dce1df');
const pale = rgb('ecede6');
const granite = rgb('bab3a4');
const dark = rgb('394f5d');
const trim = rgb('929d9b');
const mullion = rgb('9ebcc4');
const roof = rgb('968f7d');
const panes = ['6c98b7', '729bb7', '82a6c4', '6894b5', '739cb9', '779fb8'].map(rgb);

function dome(out, detail) {
  const { domeSides: sides, domeRows: rows } = detail;
  // Equivalent radius of the mapped dome part (OSM way 737537259); the base keeps the
  // photographed 24.4 m crown.
  const base = 7.4;
  const radius = 17.0;
  const height = 17.0;
  const center = [0, base, 0];
  const at = (row, col) => {
    if (row === rows) return [center[0], base + height, center[2]];
    const p = ((row / rows) * Math.PI) / 2;
    const a = ((col + (row % 2) / 2) / sides) * Math.PI * 2;
    return [
      center[0] + Math.cos(a) * Math.cos(p) * radius,
      base + Math.sin(p) * height,
      center[2] + Math.sin(a) * Math.cos(p) * radius,
    ];
  };
  const trim = new Map();
  function triangle(points, row, col, shift) {
    let n = normalFor(...points);
    if (n.reduce((dot, v, i) => dot + v * (points[0][i] - center[i]), 0) < 0) {
      points = [points[0], points[2], points[1]];
      n = n.map((value) => -value);
    }
    out.addTriangle(
      'blue',
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      panes[(row * 3 + col * 7 + shift) % panes.length],
    );
    if (!detail.domeFrame) return;
    for (let i = 0; i < 3; i++) {
      const endpoints = [points[i], points[(i + 1) % 3]];
      const key = endpoints
        .map((p) => p.map((v) => v.toFixed(4)).join(','))
        .sort()
        .join('|');
      trim.set(key, endpoints);
    }
  }
  loft(
    out,
    'concrete',
    [
      radialRing(-2.8, 17.0, 17.0, sides),
      radialRing(base - 0.35, 17.0, 17.0, sides),
      radialRing(base, 16.75, 16.75, sides),
    ],
    limestone,
  );
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < sides; col++) {
      const a = at(row, col);
      const b = at(row, col + 1);
      if (row === rows - 1) {
        triangle([a, b, at(rows, col)], row, col, 0);
        continue;
      }
      const c = at(row + 1, col);
      const d = at(row + 1, col + 1);
      if (row % 2 === 0) {
        triangle([a, b, c], row, col, 0);
        triangle([b, d, c], row, col, 1);
      } else {
        triangle([a, b, d], row, col, 0);
        triangle([a, d, c], row, col, 1);
      }
    }
  for (const [a, b] of trim.values()) {
    tube(out, 'frame', a, b, detail.domeFrame, mullion, 4);
  }
}

// Exterior wall runs in the dome-centered map frame. The two roof wings angle toward the plaza.
const body = [
  [-38.02, 23.75], [-19.51, 5.27], [-16.0, 2.72], [16.24, 2.38], [20.19, 5.13],
  [39.75, 23.62], [40.0, -29.46], [34.96, -33.34], [18.0, -32.66], [34.45, -49.02],
  [24.68, -58.13], [-23.48, -58.13], [-32.7, -49.7], [-16.26, -33.1],
  [-33.47, -32.97], [-38.12, -29.45],
];
const sideRoofs = [
  [[-38.43, 34.02], [-38.26, 24.1], [-19.68, 5.94], [-16.08, 11.68]],
  [[39.42, 33.7], [39.66, 24.18], [20.24, 5.53], [15.94, 10.53]],
];

function mainBuilding(out, detail) {
  prism(out, 'concrete', body, -3.1, 9.95, limestone, { top: false });
  prism(out, 'roof', body, 9.95, 10.34, roof, { bottom: false });
  for (const x of [-37.6, 39.15]) {
    const z = x < 0 ? -3.2 : -3.9;
    const sides = Math.max(8, detail.columnSides + 2);
    const ring = (y, rx, rz) => radialRing(y, rx, rz, sides, [x, z]);
    loft(out, 'concrete', [ring(-2.8, 4.0, 4.4), ring(12.6, 4.0, 4.4), ring(13.94, 4.2, 4.5)], pale);
  }
  for (const [a, b, direction] of [[body[0], body[1], 1], [body[5], body[4], -1]]) {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    const n = [(-dz * direction) / len, 0, (dx * direction) / len];
    const at = (t, y, offset) => [a[0] + t * dx + offset * n[0], y, a[1] + t * dz + offset * n[2]];
    const row = (slot, y0, y1, start, end, tint, offset) => {
      const quadPoints = [at(start, y0, offset), at(end, y0, offset), at(end, y1, offset), at(start, y1, offset)];
      quad(out, slot, quadPoints, n, tint);
    };
    row('glass', 1.55, 8.96, 0.06, 0.97, dark, 0.08);
    row('concrete', 4.62, 4.91, 0.03, 1, pale, 0.155);
    for (let i = 1; i < detail.panes; i++) {
      const t = i / detail.panes;
      row('frame', 1.62, 8.97, t - 0.003, t + 0.003, trim, 0.12);
    }
  }
}

function plazaSteps(out, detail) {
  const arc = Math.PI / 5.65;
  const radial = (r, t) => [r * Math.sin(t), r * Math.cos(t)];
  const arcPoints = (r, count) => Array.from({ length: count + 1 }, (_, i) => radial(r, -arc + (2 * arc * i) / count));
  const count = detail.stairs > 4 ? 12 : 6;
  // The white stair spans the fan between the two outer walls and the brick forecourt.
  // Toe on the axis of the mapped steps area (OSM way 737539110); the flight takes the outer half
  // of that area between the mapped drum (r 17.0) and the toe.
  const stairToe = 38.7;
  const stairHead = 27.85;
  const stairRun = stairToe - stairHead;
  for (let i = 0; i < detail.stairs; i++) {
    const outerRadius = stairToe - (i * stairRun) / detail.stairs;
    const innerRadius = stairToe - ((i + 1) * stairRun) / detail.stairs;
    const perimeter = [...arcPoints(outerRadius, count), ...arcPoints(innerRadius, count).reverse()];
    const y = 0.13 + (i * 1.88) / (detail.stairs - 1);
    prism(out, 'granite', perimeter, -0.42, y, granite, { bottom: false });
  }
  const landing = [...arcPoints(stairHead, count), ...arcPoints(16.35, count).reverse()];
  prism(out, 'granite', landing, -0.42, 2.01, granite, { bottom: false });
  for (let i = 0; i < 5; i++) {
    const t = (i - 2) * 0.149;
    const p = radial(17.09, t - 0.065);
    const q = radial(17.09, t + 0.065);
    quad(out, 'glass', [[p[0], 2.02, p[1]], [q[0], 2.02, q[1]], [q[0], 6, q[1]], [p[0], 6, p[1]]], [Math.sin(t), 0, Math.cos(t)], dark);
  }
}

function frontWings(out, detail) {
  for (const plan of sideRoofs) {
    const [outer, , , inside] = plan;
    prism(out, 'concrete', plan, 11.95, 12.48, pale);
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.52) / 7;
      const x = outer[0] * (1 - t) + inside[0] * t;
      const z = outer[1] * (1 - t) + inside[1] * t;
      tube(out, 'concrete', [x, -1.55, z], [x, 12.10, z], 0.43, pale, detail.columnSides);
    }
  }
  // The center threshold carries an open truss in front of the dome.
  const poleCount = detail.stairs >= 6 ? 5 : 3;
  const truss = (i, y, z) => [-11.75 + (i * 23.5) / (poleCount - 1), y, z];
  for (let i = 0; i < poleCount - 1; i++) {
    const a = truss(i, 11.45, 20.35);
    const b = truss(i + 1, 11.45, 20.35);
    const c = truss(i, 12.7, 18.66);
    const d = truss(i + 1, 12.7, 18.66);
    beam(out, 'frame', a, b, 0.18, 0.16, trim);
    beam(out, 'frame', c, d, 0.18, 0.16, trim);
    beam(out, 'frame', a, d, 0.12, 0.115, trim);
  }
  for (const x of [-11.75, 11.75])
    tube(out, 'concrete', [x, 1.8, 20.35], [x, 11.6, 20.35], 0.4, pale, detail.columnSides);
}

function build(out, detail) {
  mainBuilding(out, detail);
  plazaSteps(out, detail);
  frontWings(out, detail);
  dome(out, detail);
}

export function buildSkyline(out) {
  build(out, { domeSides: 12, domeRows: 5, domeFrame: 0, columnSides: 4, stairs: 2, panes: 2 });
}

export function buildDistrict(out) {
  build(out, { domeSides: 18, domeRows: 6, domeFrame: 0, columnSides: 6, stairs: 4, panes: 7 });
}

export function buildStreet(out) {
  build(out, {
    domeSides: 22,
    domeRows: 7,
    domeFrame: 0.055,
    columnSides: 8,
    stairs: 6,
    panes: 12,
  });
}

export function buildCloseup(out) {
  build(out, {
    domeSides: 28,
    domeRows: 9,
    domeFrame: 0.045,
    columnSides: 12,
    stairs: 12,
    panes: 17,
  });
}
