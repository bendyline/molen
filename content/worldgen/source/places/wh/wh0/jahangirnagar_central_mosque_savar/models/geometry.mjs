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

const rose = rgb('d3a49c');
const deepRose = rgb('9d6051');
const cream = rgb('e4d3ad');
const terrace = rgb('ab9a88');
const roof = rgb('ba9c91');
const glass = rgb('58615d');
const iron = rgb('565d54');
const width = 33;
const depth = 28.2;

const front = ([u, y, v]) => [u, y, v];
const back = ([u, y, v]) => [-u, y, -v];
const right = ([u, y, v]) => [v, y, -u];
const left = ([u, y, v]) => [-v, y, u];
const facades = [
  {
    turn: front,
    span: width,
    plane: depth / 2,
    bays: [-14.4, -11.95, -9.5, -7.05, 7.05, 9.5, 11.95, 14.4],
  },
  {
    turn: back,
    span: width,
    plane: depth / 2,
    bays: Array.from({ length: 12 }, (_, j) => (j - 5.5) * 2.5),
  },
  {
    turn: right,
    span: depth,
    plane: width / 2,
    bays: Array.from({ length: 10 }, (_, j) => (j - 4.5) * 2.55),
  },
  {
    turn: left,
    span: depth,
    plane: width / 2,
    bays: Array.from({ length: 10 }, (_, j) => (j - 4.5) * 2.55),
  },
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
  block(out, 'base', [0, 0.29, 0], [33.28, 0.92, 28.62], terrace);
  block(out, 'wall', [0, 3.55, 0], [width, 5.73, depth], rose);
  block(out, 'roof', [0, 6.42, 0], [width + 0.27, 0.24, depth + 0.25], roof);
  for (const { turn, span, plane, bays } of facades) {
    block(out, 'wall', [0, 6.53, plane], [span + 0.15, 0.87, 0.37], rose, turn);
    block(out, 'trim', [0, 6.2, plane], [span + 0.26, 0.16, 0.52], cream, turn);
    const count = Math.round(span / (detail > 1 ? 1.04 : detail ? 1.31 : 4.9));
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count - 0.5) * span;
      block(out, 'wall', [u, 7.1, plane], [detail ? 0.54 : 1.1, 0.45, 0.41], rose, turn);
    }
    if (detail) block(out, 'wall', [0, 2.46, plane], [span - 0.06, 3.39, 0.1], deepRose, turn);
    for (const [j, x] of bays.entries()) {
      if (!detail && j % 3) continue;
      const d = detail === 1 && j % 2 === 0 ? 0 : detail;
      archedOpening(out, turn, x, plane + 0.065, 1.53, 1.89, 2.48, 1.24, d);
      if (detail > 1) {
        block(out, 'trim', [x + 1.22, 3.46, plane], [0.23, 5.42, 0.36], cream, turn);
        for (const y of [2.71, 4.02])
          block(out, 'wall', [x, y, plane + 0.12], [2.06, 0.15, 0.24], deepRose, turn);
      }
    }
  }
}
function portico(out, detail) {
  block(out, 'base', [0, 0.35, 15.68], [10.9, 1.1, 3.3], terrace);
  const steps = detail ? 6 : 3;
  for (let i = 0; i < steps; i++) {
    const height = (0.89 * (steps - i)) / (steps + 1);
    const start = 17.21 + (2.52 * i) / steps;
    block(out, 'base', [0, height / 2 - 0.06, start + 0.45], [9.35, height + 0.12, 0.9], terrace);
  }
  block(out, 'wall', [0, 6.74, 15.63], [10.94, 1.22, 3.64], rose);
  block(out, 'trim', [0, 7.34, 15.63], [11.1, 0.26, 3.8], cream);
  for (const x of [-4.89, 4.89]) {
    block(out, 'trim', [x, 3.71, 16.81], [0.68, 5.71, 0.86], cream);
    if (detail) {
      block(out, 'wall', [x, 1.18, 16.81], [0.86, 0.6, 0.97], rose);
      block(out, 'trim', [x, 6.09, 16.81], [0.9, 0.35, 1.02], cream);
    }
  }
  archedOpening(out, front, 0, depth / 2 + 0.075, 0.88, 8.8, 4.08, 0.79, detail, true);
  if (detail)
    for (let i = -4; i <= 4; i++)
      block(out, 'wall', [1.12 * i, 7.66, 17.18], [0.6, 0.43, 0.42], rose);
}
function towers(out, detail) {
  const sides = [6, 8, 16, 24][detail];
  for (const x of [-15.89, 15.89]) {
    const ring = (y, r) => radialRing(y, r, r, sides, [x, 13.42]);
    block(out, 'trim', [x, 8.48, 13.42], [1.22, 4.43, 1.24], cream);
    if (detail) block(out, 'wall', [x, 8.5, 13.42], [0.78, 3.78, 1.29], rose);
    block(out, 'wall', [x, 10.81, 13.42], [1.95, 0.52, 1.92], deepRose);
    loft(out, 'trim', [ring(10.94, 0.53), ring(15.27, 0.45)], cream);
    loft(out, 'wall', [ring(15.06, 0.46), ring(15.46, 0.92), ring(15.76, 0.89)], deepRose);
    loft(out, 'trim', [ring(15.72, 0.73), ring(16.68, 0.69), ring(17.16, 0.22)], cream);
    loft(out, 'metal', [ring(17.07, 0.081), ring(17.61, 0.035)], iron);
    if (detail > 1)
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        block(
          out,
          'metal',
          [x + 0.67 * Math.cos(a), 16.18, 13.42 + 0.67 * Math.sin(a)],
          [0.18, 0.42, 0.19],
          iron,
        );
      }
  }
}

function build(out, detail) {
  perimeter(out, detail);
  portico(out, detail);
  towers(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
