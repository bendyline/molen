/** Reused industrial shed, translucent end gables and a continuous market passage. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.65 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.64 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#77989d',
    roughness: 0.52,
    name: 'Pale translucent end gables',
  },
};

const stone = rgb('b8ada1'),
  cream = rgb('cdc7b5'),
  decking = rgb('a19885');
const blue = rgb('6b848b'),
  roof = rgb('65737a'),
  paleRoof = rgb('748288');
const steel = rgb('51666b'),
  window = rgb('86a3a1'),
  darker = rgb('405b62');

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function gable(out, left, right, ridge, front, back, detail) {
  const center = (left + right) / 2,
    eave = 10.9;
  const slope = (x, y, z) => [x, y, z];
  for (const [x1, y1, x2, y2] of [
    [left, eave, center, ridge],
    [center, ridge, right, eave],
  ]) {
    face(
      out,
      'roof',
      [slope(x1, y1, front), slope(x2, y2, front), slope(x2, y2, back), slope(x1, y1, back)],
      x1 === left ? roof : paleRoof,
    );
    face(
      out,
      'roof',
      [
        slope(x1, y1 - 0.14, back),
        slope(x2, y2 - 0.14, back),
        slope(x2, y2 - 0.14, front),
        slope(x1, y1 - 0.14, front),
      ],
      darker,
    );
    if (detail >= 2) {
      for (let z = front - 5; z > back + 2; z -= 4.4) {
        beam(out, 'frame', [x1, y1 + 0.09, z], [x2, y2 + 0.09, z], 0.07, 0.07, steel);
      }
    }
  }
  const c = (left + right) / 2;
  for (const z of [front - 0.17, back + 0.17]) {
    const points = [
      [left, eave - 0.8, z],
      [right, eave - 0.8, z],
      [right, eave, z],
      [c, ridge - 0.18, z],
      [left, eave, z],
    ];
    const order = z > 0 ? points : points.toReversed();
    out.addConvexPolygon(
      'glazing',
      'palette:#ffffff',
      order,
      normalFor(order[0], order[1], order[2]),
      (p) => [p[0], p[1]],
      window,
    );
    beam(out, 'frame', [left, eave, z], [c, ridge - 0.1, z], 0.21, 0.24, steel);
    beam(out, 'frame', [c, ridge - 0.1, z], [right, eave, z], 0.21, 0.24, steel);
    if (detail > 0) {
      beam(out, 'frame', [c, eave - 0.76, z], [c, ridge - 0.15, z], 0.16, 0.17, steel);
      for (const t of [0.2, 0.4, 0.6, 0.8]) {
        const x = left + (right - left) * t;
        const height = eave + (ridge - eave) * (1 - Math.abs(t - 0.5) * 2);
        beam(out, 'frame', [x, eave - 0.76, z], [x, height - 0.1, z], 0.09, 0.12, steel);
      }
    }
  }
}

function build(out, detail) {
  box(out, 'foundation', [-26, -1.05, -51.1], [26, 0.09, 51.25], stone);
  gable(out, -26.28, 0.04, 16.4, 51.6, -51.59, detail);
  gable(out, 0.04, 26.28, 15.6, 51.6, -51.59, detail);
  for (const x of [-26, 26]) {
    box(out, 'wall', [x - 0.24, 0.08, -51.1], [x + 0.24, 2.65, 51.05], cream);
    box(out, 'roof', [x - 0.29, 6.86, -51.22], [x + 0.29, 10.92, 51.15], blue);
    for (const z of [-47, -37, -27, -17, -7, 3, 13, 23, 33, 43]) {
      box(out, 'glazing', [x - 0.27, 2.65, z - 3.72], [x + 0.27, 6.84, z + 3.72], window);
      box(out, 'frame', [x - 0.31, 2.53, z + 3.72], [x + 0.31, 10.93, z + 4.05], steel);
    }
  }

  // Leave a clear north-to-south ground passage through both ends.
  for (const z of [-50.9, 50.9]) {
    for (const [left, right] of [
      [-26, -14.2],
      [14.2, 26],
    ]) {
      box(out, 'wall', [left, 0.09, z - 0.36], [right, 2.2, z + 0.36], cream);
      box(out, 'glazing', [left, 2.21, z - 0.17], [right, 10.08, z + 0.17], window);
    }
    box(out, 'frame', [-15, 9.75, z - 0.26], [15, 10.15, z + 0.26], steel);
    for (const x of [-25, -14.1, 0, 14.1, 25]) {
      if (x === 0) continue;
      box(out, 'frame', [x - 0.2, 0.11, z - 0.36], [x + 0.2, 10.72, z + 0.37], steel);
    }
  }

  for (const [left, right] of [
    [-24.7, -6.05],
    [6.05, 24.7],
  ]) {
    box(out, 'wall', [left, 5.52, -25], [right, 6.04, 25], decking);
    if (detail > 0) {
      for (const z of [-24, -12, 0, 12, 24]) {
        const x = right < 0 ? right : left;
        beam(out, 'frame', [x, 6.02, z], [x, 10.88, z], 0.16, 0.16, steel);
      }
    }
  }
  if (detail > 0) {
    const bays = detail === 1 ? [-40, -15, 15, 40] : [-46, -34, -23, -12, 0, 12, 24, 36, 47];
    for (const z of bays) {
      for (const [a, b, ridge] of [
        [-26, 0, 16.13],
        [0, 26, 15.34],
      ]) {
        const c = (a + b) / 2;
        beam(out, 'frame', [a, 10.58, z], [b, 10.58, z], 0.23, 0.3, steel);
        beam(out, 'frame', [a, 10.6, z], [c, ridge, z], 0.2, 0.25, steel);
        beam(out, 'frame', [b, 10.6, z], [c, ridge, z], 0.2, 0.25, steel);
        if (detail > 1) beam(out, 'frame', [c, 10.6, z], [c, ridge, z], 0.12, 0.14, steel);
      }
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
