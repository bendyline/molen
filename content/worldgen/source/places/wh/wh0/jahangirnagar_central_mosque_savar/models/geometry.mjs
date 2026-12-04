import {
  beamPath,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.87 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5c6963',
    name: 'Deep-set prayer hall glazing',
    roughness: 0.62,
  },
};

const rose = rgb('cb9690');
const deepRose = rgb('ac7977');
const cream = rgb('dfceba');
const pale = rgb('dedbd1');
const sun = rgb('e0bbaf');
const terrace = rgb('ab9a88');
const roof = rgb('ba9c91');
const glass = rgb('58615d');
const iron = rgb('565d54');
const width = 39.6;
const depth = 28.2;
const wallHeight = 8.8;

const front = ([u, y, v]) => [u, y, v];
const back = ([u, y, v]) => [-u, y, -v];
const right = ([u, y, v]) => [v, y, -u];
const left = ([u, y, v]) => [-v, y, u];
const facades = [
  { turn: front, span: width, plane: depth / 2, bays: [-14.3, -9.8, 9.8, 14.3] },
  { turn: back, span: width, plane: depth / 2, bays: [-14.3, -9.5, -4.75, 0, 4.75, 9.5, 14.3] },
  { turn: right, span: depth, plane: width / 2, bays: [-9.4, -4.7, 0, 4.7, 9.4] },
  { turn: left, span: depth, plane: width / 2, bays: [-9.4, -4.7, 0, 4.7, 9.4] },
];

function block(out, surface, center, size, color, turn = front) {
  const lower = turn(center.map((n, i) => n - size[i] / 2));
  const upper = turn(center.map((n, i) => n + size[i] / 2));
  box(
    out,
    surface,
    lower.map((n, i) => Math.min(n, upper[i])),
    lower.map((n, i) => Math.max(n, upper[i])),
    color,
  );
}

function archedOpening(out, turn, x, z, bottom, width, spring, rise, detail, door = false) {
  const segments = [4, 5, 9, 12][detail];
  const foot = bottom + spring;
  const arch = Array.from({ length: segments + 1 }, (_, i) => {
    const t = (i * Math.PI) / segments;
    return [x + (width * Math.cos(t)) / 2, foot + rise * Math.sin(t), z];
  });
  const polygon = [[x - width / 2, bottom, z], [x + width / 2, bottom, z], ...arch];
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    polygon.map(turn),
    turn([0, 0, 1]),
    (p) => [p[0], p[1]],
    glass,
  );
  if (!detail) return;
  const rim = [
    [x + width / 2, bottom, z + 0.02],
    ...arch.map(([a, b, c]) => [a, b, c + 0.02]),
    [x - width / 2, bottom, z + 0.02],
  ];
  beamPath(out, 'trim', rim.map(turn), door ? 0.25 : 0.17, 0.18, cream);
  block(out, 'trim', [x, bottom - 0.14, z + 0.02], [width + 0.42, 0.19, 0.26], cream, turn);
  if (detail > 1) {
    const mullions = door ? [-0.41, -0.26, -0.13, 0, 0.13, 0.26, 0.41] : [-0.25, 0, 0.25];
    for (const division of mullions)
      block(
        out,
        'metal',
        [x + division * width, bottom + spring / 2, z + 0.037],
        [0.063, spring, 0.083],
        iron,
        turn,
      );
    block(out, 'metal', [x, foot - 0.24, z + 0.034], [width - 0.08, 0.085, 0.076], iron, turn);
  }
}

function perimeter(out, detail) {
  block(out, 'base', [0, 0.33, 0], [40.05, 1.14, 28.76], terrace);
  block(out, 'wall', [0, 4.82, 0], [width, 7.96, depth], rose);
  block(out, 'roof', [0, 8.79, 0], [width + 0.27, 0.3, depth + 0.25], roof);
  for (const { turn, span, plane, bays } of facades) {
    if (detail) block(out, 'trim', [0, 7.61, plane], [span + 0.3, 0.23, 0.21], cream, turn);
    block(out, 'wall', [0, 9.12, plane], [span + 0.15, 1.18, 0.37], rose, turn);
    block(out, 'trim', [0, 9.59, plane], [span + 0.26, 0.16, 0.52], cream, turn);
    const count = Math.round(span / (detail ? 1.96 : 5.9));
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count - 0.5) * span;
      block(out, 'trim', [u, 9.87, plane], [detail ? 0.93 : 1.33, 0.48, 0.43], sun, turn);
      if (detail > 1) block(out, 'trim', [u, 10.07, plane], [1.01, 0.1, 0.53], cream, turn);
    }
    const visibleBays = detail ? bays : bays.filter((_, i) => i % 3 === 0);
    for (const [index, x] of visibleBays.entries()) {
      const openingDetail = detail === 1 && index % 2 === 0 ? 0 : detail;
      archedOpening(out, turn, x, plane + 0.03, 2.15, 2.29, 2.55, 1.18, openingDetail);
      if (detail > 1) block(out, 'wall', [x + 1.93, 4.72, plane], [0.22, 5.67, 0.24], sun, turn);
    }
  }
}

function portico(out, detail) {
  block(out, 'base', [0, 0.39, 15.48], [13.8, 1.25, 3.12], terrace);
  const steps = detail ? 6 : 3;
  for (let i = 0; i < steps; i++) {
    const height = (1.02 * (steps - i)) / (steps + 1);
    const start = 16.82 + (i * 1.8) / steps;
    block(out, 'base', [0, height / 2 - 0.06, start + 0.94], [9.62, height + 0.12, 1.88], terrace);
  }
  block(out, 'wall', [0, 6.65, 15.35], [13.6, 0.57, 3.49], rose);
  block(out, 'trim', [0, 7.05, 15.34], [14.04, 0.26, 3.7], cream);
  for (const x of [-6.19, -2.41, 2.41, 6.19]) {
    block(out, 'wall', [x, 3.91, 16.17], [0.64, 5.99, 0.72], deepRose);
    if (detail) {
      block(out, 'trim', [x, 1.2, 16.17], [0.82, 0.34, 0.89], cream);
      block(out, 'trim', [x, 6.3, 16.17], [0.82, 0.26, 0.88], cream);
    }
  }
  for (const [x, openingWidth] of [
    [-4.34, 2.64],
    [0, 3.5],
    [4.34, 2.64],
  ])
    archedOpening(out, front, x, depth / 2 + 0.035, 1.0, openingWidth, 3.05, 1.35, detail, true);
  if (detail) {
    for (const x of [-5.08, 5.08]) {
      block(out, 'base', [x, 0.54, 17.63], [0.46, 1.22, 2.62], deepRose);
      block(out, 'trim', [x, 1.16, 17.63], [0.59, 0.16, 2.73], cream);
    }
  }
}

function towers(out, detail) {
  const sides = [6, 12, 16, 20][detail];
  for (const x of [-16.82, 16.82]) {
    const ring = (y, radius) => radialRing(y, radius, radius, sides, [x, 10.95]);
    if (detail) loft(out, 'wall', [ring(8.65, 1.09), ring(9.54, 1.03), ring(10.21, 0.72)], rose);
    loft(out, 'wall', [ring(8.65, 0.73), ring(15.79, 0.67), ring(17.66, 0.62)], sun);
    loft(out, 'trim', [ring(16.71, 0.68), ring(16.96, 1.06), ring(17.32, 1.04)], cream);
    loft(out, 'wall', [ring(16.94, 0.5), ring(19.54, 0.43)], rose);
    loft(
      out,
      'roof',
      [ring(19.45, 0.68), ring(19.99, 0.59), ring(20.57, 0.36), ring(20.98, 0.15)],
      pale,
    );
    loft(out, 'metal', [ring(20.9, 0.091), ring(21.7, 0.055)], iron);
    if (detail > 1)
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const cx = x + Math.cos(angle) * 0.91;
        const z = 10.95 + Math.sin(angle) * 0.91;
        block(out, 'trim', [cx, 17.56, z], [0.13, 0.57, 0.13], cream);
      }
  }
}

function prayerDome(out, detail) {
  const sides = [10, 20, 48, 56][detail];
  const rows = [2, 5, 13, 16][detail];
  const ring = (y, r) => radialRing(y, r, r * 0.97, sides, [0, -3.86]);
  loft(out, 'wall', [ring(8.84, 6.28), ring(9.99, 6.28)], rose);
  const arcs = Array.from({ length: rows + 1 }, (_, i) => {
    const t = (i * 1.55) / rows;
    return ring(9.98 + Math.sin(t) * 4.57, Math.cos(t) * 6.08);
  });
  loft(out, 'roof', arcs, pale);
  if (detail) loft(out, 'metal', [ring(14.49, 0.105), ring(15.24, 0.043)], iron);
}

function build(out, detail) {
  perimeter(out, detail);
  portico(out, detail);
  prayerDome(out, detail);
  towers(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
