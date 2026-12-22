/** Multi-hall convention block and the projecting Heerengracht glazed foyer. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.79 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.65 },
  glass: {
    slot: 'window',
    localRef: 'palette:#577781',
    roughness: 0.36,
    name: 'Blue-green convention foyer glazing',
  },
};
const concrete = rgb('bcb2a4'),
  stone = rgb('d0c6b7'),
  wall = rgb('a5a39e');
const roof = rgb('7e8581'),
  slate = rgb('586873'),
  glass = rgb('678791');
const silver = rgb('97a3a0'),
  shade = rgb('48626a');

function foyer(out, detail) {
  const body = [
    [-71, -15],
    [-71, 22],
    [-60, 42],
    [-26, 52],
    [31, 47],
    [65, 28],
    [65, -15],
  ];
  const ring = (y, factor, zShift) => body.map(([x, z]) => [x * factor, y, z + zShift]);
  loft(out, 'glass', [ring(1.3, 1, 0), ring(14.9, 1.014, 1.2), ring(25.2, 0.951, 1.7)], glass);
  loft(out, 'metal', [ring(25.13, 0.968, 1.94), ring(26.02, 0.962, 1.84)], slate);
  loft(out, 'roof', [ring(26, 0.957, 1.83), ring(27.47, 0.95, 1.79)], roof);
  for (const y of [6.4, 12.5, 17.95, 23.8]) {
    loft(out, 'metal', [ring(y - 0.06, 0.994, 0.81), ring(y + 0.06, 0.994, 0.81)], silver);
  }
  const n = [2, 4, 7, 10][detail];
  const bottom = ring(1.3, 1, 0),
    middle = ring(14.9, 1.014, 1.2),
    top = ring(25.2, 0.951, 1.7);
  for (let side = 0; side < body.length - 1; side++) {
    const next = side + 1;
    const [a, , z] = bottom[side],
      [b, , w] = bottom[next];
    const length = Math.hypot(b - a, w - z);
    const outward = [(z - w) / length, (b - a) / length];
    function point(profile, t) {
      const a = profile[side],
        b = profile[next];
      return [
        a[0] + (b[0] - a[0]) * t + outward[0] * 0.092,
        a[1],
        a[2] + (b[2] - a[2]) * t + outward[1] * 0.092,
      ];
    }
    for (let j = 1; j <= n; j++) {
      const t = j / (n + 1);
      beam(out, 'metal', point(bottom, t), point(middle, t), 0.145, 0.16, silver);
      beam(out, 'metal', point(middle, t), point(top, t), 0.145, 0.16, silver);
    }
  }
}

function build(out, detail) {
  box(out, 'base', [-71, -3.25, -50], [72, 1.53, 34], concrete);
  box(out, 'wall', [-66, 1.47, -50], [68, 23.05, 8], wall);
  box(out, 'roof', [-66.7, 22.85, -50.5], [68.4, 24.37, 8.8], roof);
  box(out, 'wall', [-54, 23.02, -41], [56, 28.85, -6.6], stone);
  box(out, 'roof', [-55.4, 28.72, -41.85], [57.2, 30.4, -6.0], roof);
  box(out, 'wall', [-69, 1.2, -48], [-59, 18.24, -4], stone);
  box(out, 'wall', [62, 1.2, -49], [72, 19.5, 15], stone);

  foyer(out, detail);
  box(out, 'base', [-34, -0.16, 39.9], [29, 1.42, 47.5], concrete);
  box(out, 'base', [-23, -0.17, 47.45], [18, 0.34, 53.4], concrete);
  const canopy = [
    [-34, 6.1, 35],
    [-24, 6.1, 48],
    [17, 6.1, 48],
    [26, 6.1, 37],
  ];
  const diamond = canopy.map(([x, y, z]) => [x, y + 0.44, z]);
  loft(out, 'metal', [canopy, diamond], slate);
  for (const x of [-23, 16]) {
    box(out, 'base', [x - 0.28, 0.15, 46.1], [x + 0.28, 6.18, 46.75], concrete);
  }
  if (detail >= 1) {
    for (const x of [-47, -32, -17, -2, 13, 28, 43]) {
      box(out, 'glass', [x - 4.2, 2.5, -50.63], [x + 4.2, 8.3, -49.98], shade);
      box(out, 'metal', [x - 4.3, 8.24, -50.96], [x + 4.3, 8.49, -50.54], slate);
    }
  }
  if (detail >= 2) {
    for (const x of [-54, -37, -20, -3, 14, 31, 48]) {
      const points = [
        [x, 12.7, -50.61],
        [x + 12, 12.7, -50.61],
        [x + 13.6, 22.3, -50.61],
        [x + 0.9, 22.3, -50.61],
      ];
      quad(out, 'metal', points, normalFor(points[0], points[1], points[2]), shade);
      for (let y = 13.8; y < 22; y += 1.08)
        box(out, 'metal', [x + 0.75, y, -50.78], [x + 11.4, y + 0.22, -50.61], silver);
    }
  }
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
