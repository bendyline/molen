import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pine: { graph: 'wood_vertical', slot: 'trim', roughness: 0.84, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.79, metallic: 0.18 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.77, metallic: 0.15 },
  curb: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
};

const timber = [0.69, 0.43, 0.27];
const timberDark = [0.56, 0.34, 0.23];
const roof = [0.5, 0.43, 0.35];
const steel = [0.28, 0.31, 0.27];
const concrete = [0.59, 0.6, 0.57];
const span = 5.05;
const crown = 11.6;
const directions = [
  [1, 0],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [0, -1],
  [1, -1],
];
const moduleAxes = [
  [-2, 0],
  [-2, 1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 0],
  [0, 1],
  [1, -1],
  [1, 0],
  [2, -1],
];
const hubs = moduleAxes.map(([a, b]) => [2 * a - b, a + 3 * b]);
const panels = hubs.flatMap(([q, r]) => directions.map(([dq, dr]) => [q + dq, r + dr]));
const panelSet = new Set(panels.map(([q, r]) => q + '/' + r));
const plan = (q, r) => [span * Math.sqrt(3) * (q + r / 2) + 2.2, span * 1.5 * r];

function vertex(center, radius, height, i) {
  const a = ((30 + 60 * i) * Math.PI) / 180;
  return [center[0] + radius * Math.cos(a), height, center[1] + radius * Math.sin(a)];
}

function face(out, material, points, tint) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), tint);
}

function skin(out, center, material, height, radius, tint, up) {
  const ring = Array.from({ length: 6 }, (_, i) => vertex(center, radius, height, up ? 5 - i : i));
  out.addConvexPolygon(
    material,
    'palette:#ffffff',
    ring,
    [0, up ? 1 : -1, 0],
    (p) => [p[0] / 5, p[2] / 5],
    tint,
  );
}

function canopyCell(out, q, r, detail) {
  const center = plan(q, r);
  const radius = span - (detail === 2 ? 0.07 : 0);
  skin(out, center, 'roof', crown + 0.23, radius, roof, true);
  skin(out, center, 'pine', crown - 0.48, radius, timber, false);
  for (let i = 0; i < 6; i++) {
    const [dq, dr] = directions[(i + 1) % 6];
    if (detail < 2 && panelSet.has(q + dq + '/' + (r + dr))) continue;
    if (detail === 0 && (i === 1 || i === 4)) continue;
    const edge = [
      vertex(center, radius, crown - 0.48, i),
      vertex(center, radius, crown + 0.23, i),
      vertex(center, radius, crown + 0.23, i + 1),
      vertex(center, radius, crown - 0.48, i + 1),
    ];
    face(out, 'pine', edge, i % 2 === 0 ? timber : timberDark);
  }
  if (detail === 2) {
    for (let j = -5; j <= 5; j++) {
      const z = j * 0.69;
      const half = ((radius * Math.sqrt(3)) / 2) * Math.min(1, 2 - (2 * Math.abs(z)) / radius);
      const p = [center[0] - half, crown - 0.54, center[1] + z - 0.084];
      const q = [center[0] + half, crown - 0.54, center[1] + z - 0.084];
      face(out, 'pine', [p, q, [q[0], q[1], q[2] + 0.168], [p[0], p[1], p[2] + 0.168]], timberDark);
    }
  }
}

function trunk(out, center, detail) {
  for (let i = 0; i < 6; i++) {
    const ground = vertex(center, 2.03, 0, i);
    const start = vertex(center, 2.03, 0.19, i);
    const fork = vertex(center, 2.42, 6.37, i);
    const end = vertex(center, 4.99, crown - 0.36, i);
    if (detail || i % 3 === 0)
      tube(out, 'steel', start, fork, detail ? 0.135 : 0.19, steel, detail ? 4 : 3);
    const shoulder = [
      vertex(center, 2.42, 6.37, i + 0.13),
      vertex(center, 5.01, crown - 0.43, i),
      vertex(center, 5.01, crown - 0.43, i + 0.94),
      vertex(center, 2.42, 6.37, i + 0.87),
    ];
    face(out, 'pine', shoulder, timberDark);
    if (detail) face(out, 'pine', [...shoulder].reverse(), timber);
    const next = vertex(center, 2.03, 0, i + 1);
    if (detail || i === 0)
      face(
        out,
        'curb',
        [ground, [ground[0], 0.15, ground[2]], [next[0], 0.15, next[2]], next],
        concrete,
      );
    if (detail) {
      tube(out, 'steel', fork, end, 0.145, steel, 4);
      for (let slat = 1; slat <= (detail === 2 ? 8 : 3); slat++) {
        const f = slat / (detail === 2 ? 9 : 4);
        const a = vertex(center, 2.41, 6.34, i + 0.13 + 0.74 * f);
        const b = vertex(center, 5.0, crown - 0.45, i + 0.94 * f);
        tube(out, 'pine', a, b, detail === 2 ? 0.07 : 0.1, timber, 3);
      }
    }
  }
}

function build(out, detail) {
  for (const [q, r] of panels) canopyCell(out, q, r, detail);
  for (const [q, r] of hubs) trunk(out, plan(q, r), detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
