import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.87 },
  stone: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.89 },
  paint: { graph: 'wood_plain', slot: 'trim', roughness: 0.75 },
  clock: { graph: 'metal_painted', slot: 'trim', roughness: 0.72 },
};
const masonry = rgb('ac7350');
const warmBrick = rgb('ba8059');
const stone = rgb('c5a988');
const pale = rgb('e0dac1');
const rail = rgb('e1dfce');
const green = rgb('427255');
const darkGreen = rgb('244d39');
const dark = rgb('34302c');
const faceWhite = rgb('f2eddd');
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
        return [r * Math.cos(theta), spring + r * Math.sin(theta), depth];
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
  const y = 21.34;
  const z = 1.35;
  const size = detail === 0 ? 10 : 22;
  const dial = (radius, depth) =>
    Array.from({ length: size }, (_, i) => {
      const theta = (2 * Math.PI * i) / size;
      return [radius * Math.cos(theta), y + radius * Math.sin(theta), depth];
    });
  panel(out, 'clock', turn, dial(0.64, z), dark);
  panel(out, 'clock', turn, dial(0.55, z + 0.025), faceWhite);
  for (const [x, dy] of [
    [-0.3, 0.21],
    [0.36, 0.28],
  ]) {
    beam(out, 'clock', turn([0, y, z + 0.047]), turn([x, y + dy, z + 0.047]), 0.035, 0.015, dark);
  }
  if (detail < 2) return;
  for (let i = 0; i < 12; i++) {
    const theta = (Math.PI * i) / 6;
    const at = (radius) =>
      turn([radius * Math.cos(theta), y + radius * Math.sin(theta), z + 0.044]);
    beam(out, 'clock', at(0.43), at(0.5), 0.022, 0.012, dark);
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
      [11.82, 1.63],
      [12.65, 1.47],
    ],
    masonry,
  );
  octagon(
    out,
    'stone',
    [
      [10.92, 1.64],
      [11.1, 1.72],
      [11.33, 1.64],
    ],
    pale,
  );
  octagon(
    out,
    'brick',
    [
      [12.6, 1.51],
      [16.33, 1.49],
    ],
    warmBrick,
  );
  octagon(
    out,
    'stone',
    [
      [16.15, 1.49],
      [16.58, 1.77],
      [16.85, 1.96],
      [17.04, 1.96],
    ],
    pale,
  );
  octagon(
    out,
    'brick',
    [
      [16.98, 1.45],
      [19.12, 1.43],
      [19.52, 1.3],
    ],
    warmBrick,
  );
  octagon(
    out,
    'stone',
    [
      [18.0, 1.86],
      [18.13, 1.88],
      [18.23, 1.81],
    ],
    rail,
  );
  octagon(
    out,
    'brick',
    [
      [19.36, 1.43],
      [22.63, 1.4],
      [23.02, 1.29],
    ],
    masonry,
  );
  octagon(
    out,
    'stone',
    [
      [22.61, 1.43],
      [22.8, 1.52],
      [23.05, 1.29],
    ],
    pale,
  );
  octagon(
    out,
    'stone',
    [
      [22.95, 0.94],
      [24.1, 0.9],
    ],
    stone,
  );
  octagon(
    out,
    'stone',
    [
      [24.0, 1.05],
      [24.28, 1.07],
      [24.62, 0.98],
      [25.02, 0.76],
      [25.34, 0.42],
      [25.6, 0.13],
    ],
    pale,
  );
  octagon(
    out,
    'clock',
    [
      [25.5, 0.12],
      [25.83, 0.12],
      [26, 0.03],
    ],
    dark,
  );
  for (const turn of spin) {
    arch(out, turn, 13.04, 1.4, 1.13, 1.12, detail);
    clock(out, turn, detail);
    if (detail === 0) continue;
    for (const x of [-0.56, -0.28, 0, 0.28, 0.56]) {
      beam(out, 'stone', turn([x, 17.0, 1.69]), turn([x, 18.1, 1.69]), 0.07, 0.065, rail);
    }
    if (detail > 1) {
      for (const y of [3.5, 7.8]) arch(out, turn, y, 1.56, 0.43, 0.72, detail);
      arch(out, turn, 23.13, 0.81, 0.44, 0.34, detail);
    }
  }
  if (detail > 2) {
    arch(out, spin[0], 0.63, 1.58, 0.92, 1.71, detail);
    for (const turn of spin) {
      for (const y of [2.42, 8.66, 12.86]) {
        beam(out, 'brick', turn([-0.74, y, 1.61]), turn([0.74, y, 1.61]), 0.045, 0.045, warmBrick);
      }
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
