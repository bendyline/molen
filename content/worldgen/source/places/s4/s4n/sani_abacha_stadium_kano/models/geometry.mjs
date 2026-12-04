import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  field: {
    slot: 'foundation',
    localRef: 'palette:#738450',
    name: 'Field and track',
    roughness: 0.91,
  },
};
const gray = rgb('a7a69b'),
  cream = rgb('bab9aa'),
  grass = rgb('738951'),
  darkGrass = rgb('6f824d'),
  track = rgb('a46858'),
  white = rgb('c2c6ad'),
  blue = rgb('71889c'),
  gold = rgb('b39b63'),
  roof = rgb('909e9e'),
  metal = rgb('87948f');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function panel(out, s, p, c) {
  quad(out, s, p, normalFor(p[0], p[1], p[2]), c);
}
function shape(y, ax, bz, n) {
  return radialRing(y, 1, 1, n).map(([x, h, z]) => [
    Math.sign(x) * Math.pow(Math.abs(x), 0.72) * ax,
    h,
    z * bz,
  ]);
}
function surface(out, n, detail) {
  loft(out, 'base', [shape(-0.41, 98, 76, n), shape(0.07, 98, 76, n)], gray);
  loft(out, 'field', [shape(0.08, 82.1, 57.1, n), shape(0.15, 82.1, 57.1, n)], track);
  loft(out, 'field', [shape(0.16, 72, 46.8, n), shape(0.24, 72, 46.8, n)], grass);
  B(out, 'field', 0, 0.245, 0, 105, 0.04, 68, darkGrass);
  if (detail) {
    const line = [
      [-52.5, 0.293, -34],
      [52.5, 0.293, -34],
      [52.5, 0.293, 34],
      [-52.5, 0.293, 34],
    ];
    beamPath(out, 'field', line, 0.15, 0.011, white, true);
    beam(out, 'field', [0, 0.298, -34], [0, 0.298, 34], 0.16, 0.014, white);
    beamPath(
      out,
      'field',
      radialRing(0.299, 9.15, 9.15, detail > 1 ? 20 : 12),
      0.15,
      0.015,
      white,
      true,
    );
    for (let lane = 1; lane < (detail > 1 ? 8 : 4); lane++) {
      const t = lane / (detail > 1 ? 8 : 4);
      beamPath(
        out,
        'field',
        shape(0.177, 72.6 + 8.8 * t, 47.1 + 9.3 * t, n),
        0.1,
        0.015,
        white,
        true,
      );
    }
  }
}
function bowl(out, n, detail) {
  const steps = [2, 4, 7, 10][detail];
  for (let row = 0; row < steps; row++) {
    const t = row / steps,
      u = (row + 1) / steps,
      y = 0.33 + 10.5 * t;
    const inner = shape(y, 83.3 + 13.8 * t, 58.29 + 15.7 * t, n);
    const edge = shape(y, 83.3 + 13.8 * u, 58.29 + 15.7 * u, n);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const top = ([x, y, z]) => [x, y + 10.5 / steps, z];
      const color = i % (n / 4) === 0 ? cream : Math.floor((i * 8) / n) % 2 ? blue : gold;
      panel(out, 'base', [inner[j], inner[i], edge[i], edge[j]], color);
      panel(out, 'wall', [edge[j], edge[i], top(edge[i]), top(edge[j])], gray);
    }
  }
  loft(out, 'wall', [shape(0.04, 97.05, 74, n), shape(10.83, 97.05, 74, n)], cream, { cap: false });
  for (const side of [-1, 1]) {
    B(out, 'wall', 0, 0.08, side * 74.4, 48.6, 5.51, 4.71, cream);
    const span = side === 1 ? 91 : 65;
    for (const x of detail ? [-36, -18, 0, 18, 36] : [-span * 0.39, 0, span * 0.39]) {
      if (Math.abs(x) < span / 2) B(out, 'trim', x, 4.17, side * 68, 0.57, 10.06, 0.63, metal);
    }
    B(out, 'roof', 0, 13.92, side * 64.1, span, 0.52, 16.2, roof);
    if (detail) B(out, 'trim', 0, 13.54, side * 56.24, span, 0.41, 0.41, metal);
  }
}
function lights(out, detail) {
  for (const x of [-80.4, 80.4])
    for (const z of [-50.8, 50.8]) {
      B(out, 'base', x, 0.05, z, 2.45, 1.26, 2.45, gray);
      B(out, 'trim', x, 0.9, z, 0.41, 25.27, 0.45, metal);
      B(out, 'trim', x, 25.41, z, 4.13, 1.99, 0.42, metal);
      if (detail)
        for (let i = 0; i < 6; i++)
          B(out, 'trim', x - 1.62 + i * 0.65, 26.01, z * 0.998, 0.46, 0.59, 0.4, white);
    }
}
function build(out, detail) {
  const n = [16, 24, 32, 40][detail];
  surface(out, n, detail);
  bowl(out, n, detail);
  lights(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
