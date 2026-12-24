import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  brick: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87 },
  stone: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.89 },
  paint: { graph: 'wood_plain', slot: 'trim', roughness: 0.75 },
  clock: { graph: 'metal_painted', slot: 'trim', roughness: 0.72 },
};
const masonry = rgb('bd8d7d');
const warmBrick = rgb('c29585');
const stone = rgb('bcad99');
const pale = rgb('e0d6c6');
const rail = rgb('d7d3c3');
const green = rgb('386653');
const darkGreen = rgb('244d39');
const dark = rgb('34302c');
const tealRoof = rgb('3a6560');
const faceSlate = rgb('6b7775');
const clockMark = rgb('dbd3c1');
const spin = [
  ([x, y, z]) => [x, y, z],
  ([x, y, z]) => [z, y, -x],
  ([x, y, z]) => [-x, y, -z],
  ([x, y, z]) => [-z, y, x],
];

function octagon(out, slot, tiers, color) {
  loft(
    out,
    slot,
    tiers.map(([y, radius]) => radialRing(y, radius, radius, 8, [0, 0], Math.PI / 8)),
    color,
  );
}

function panel(out, slot, turn, contour, color) {
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    contour.map(turn),
    turn([0, 0, 1]),
    (p) => [p[0], p[1]],
    color,
  );
}

function arch(out, turn, y, z, width, rise, detail) {
  const half = width / 2;
  const count = detail === 0 ? 4 : detail === 1 ? 7 : 10;
  function shape(scale, depth) {
    const r = half * scale;
    const spring = y + rise * scale;
    return [
      [-r, y, depth],
      [r, y, depth],
      ...Array.from({ length: count + 1 }, (_, i) => {
        const theta = (Math.PI * i) / count;
        const span = Math.cos(theta);
        return [r * span, spring + r * (1.23 * Math.sin(theta) + 0.48 * (1 - Math.abs(span))), depth];
      }),
    ];
  }
  panel(out, 'stone', turn, shape(1.11, z), pale);
  panel(out, 'paint', turn, shape(0.85, z + 0.016), green);
  if (detail > 0) {
    for (const x of [-width * 0.22, 0, width * 0.22]) {
      beam(
        out,
        'paint',
        turn([x, y + 0.05, z + 0.027]),
        turn([x, y + rise * 0.81, z + 0.027]),
        0.036,
        0.024,
        darkGreen,
      );
    }
  }
}

function clock(out, turn, detail) {
  const y = 21.49;
  const z = 1.43;
  const size = detail === 0 ? 10 : 22;
  const dial = (radius, depth) =>
    Array.from({ length: size }, (_, i) => {
      const theta = (2 * Math.PI * i) / size;
      return [radius * Math.cos(theta), y + radius * Math.sin(theta), depth];
    });
  panel(out, 'clock', turn, dial(0.70, z), dark);
  panel(out, 'clock', turn, dial(0.60, z + 0.025), faceSlate);
  for (const [x, dy] of [
    [-0.3, 0.21],
    [0.36, 0.28],
  ]) {
    beam(out, 'clock', turn([0, y, z + 0.047]), turn([x, y + dy, z + 0.047]), 0.035, 0.015, clockMark);
  }
  if (detail < 2) return;
  for (let i = 0; i < 12; i++) {
    const theta = (Math.PI * i) / 6;
    const at = (radius) =>
      turn([radius * Math.cos(theta), y + radius * Math.sin(theta), z + 0.044]);
    beam(out, 'clock', at(0.46), at(0.54), 0.022, 0.012, clockMark);
  }
}

function gallery(out, y, radius, detail) {
  octagon(out, 'stone', [
    [y - 0.43, radius - 0.34],
    [y - 0.12, radius - 0.08],
    [y, radius],
    [y + 0.11, radius],
  ], pale);
  if (detail === 0) return;
  const perimeter = radialRing(y + 0.68, radius - 0.09, radius - 0.09, 8, [0, 0], Math.PI / 8);
  for (const [i, corner] of perimeter.entries()) {
    const next = perimeter[(i + 1) % perimeter.length];
    beam(out, 'paint', corner, next, 0.059, 0.057, darkGreen);
    const posts = detail > 1 ? 4 : 2;
    for (let j = 0; j < posts; j++) {
      const t = j / posts;
      const x = corner[0] + (next[0] - corner[0]) * t;
      const z = corner[2] + (next[2] - corner[2]) * t;
      beam(out, j === 0 ? 'stone' : 'paint', [x, y + 0.11, z], [x, y + 0.66, z], j === 0 ? 0.12 : 0.048, j === 0 ? 0.11 : 0.046, j === 0 ? rail : darkGreen);
    }
  }
}

function build(out, detail) {
  octagon(
    out,
    'stone',
    [
      [-0.55, 1.98],
      [0.42, 1.98],
      [0.64, 1.77],
    ],
    stone,
  );
  octagon(
    out,
    'brick',
    [
      [0.62, 1.71],
      [7.36, 1.74],
      [8.43, 1.65],
    ],
    masonry,
  );
  octagon(
    out,
    'brick',
    [
      [8.12, 1.62],
      [14.51, 1.52],
    ],
    warmBrick,
  );
  octagon(
    out,
    'brick',
    [
      [14.24, 1.48],
      [19.57, 1.46],
    ],
    warmBrick,
  );
  octagon(
    out,
    'brick',
    [
      [19.29, 1.48],
      [22.63, 1.45],
      [23.15, 1.53],
    ],
    masonry,
  );
  octagon(
    out,
    'stone',
    [
      [22.77, 1.48],
      [23.22, 1.94],
      [23.51, 1.96],
      [23.68, 1.63],
    ],
    pale,
  );
  octagon(
    out,
    'stone',
    [
      [23.56, 1.28],
      [23.79, 1.29],
    ],
    stone,
  );
  octagon(
    out,
    'clock',
    [
      [23.76, 1.28],
      [24.19, 1.23],
      [24.67, 0.96],
      [25.02, 0.65],
      [25.27, 0.31],
      [25.43, 0.12],
    ],
    tealRoof,
  );
  octagon(
    out,
    'clock',
    [
      [25.38, 0.12],
      [25.83, 0.12],
      [26, 0.03],
    ],
    dark,
  );
  gallery(out, 8.25, 1.96, detail);
  gallery(out, 14.39, 1.87, detail);
  gallery(out, 19.48, 1.68, detail);
  for (const turn of spin) {
    if (detail > 0) arch(out, turn, 9.07, 1.53, 0.94, 1.59, detail);
    arch(out, turn, 15.13, 1.40, 0.92, 1.42, detail);
    clock(out, turn, detail);
  }
  if (detail > 2) {
    arch(out, spin[0], 0.65, 1.61, 1.28, 1.86, detail);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
