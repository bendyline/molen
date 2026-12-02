import {
  beam,
  beamPath,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.84 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6b7e7c',
    name: 'Sports hall glazing',
    roughness: 0.56,
  },
};
const sand = rgb('b4ada0'),
  white = rgb('c9cabe'),
  stone = rgb('bdc0b3'),
  shadow = rgb('9da99d'),
  glass = rgb('6b8180'),
  rail = rgb('a3aca2');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function build(out, detail) {
  const n = [12, 24, 32, 40][detail];
  const ring = (y, r) => radialRing(y, r, r * 0.986, n);
  loft(out, 'base', [ring(-0.4, 57.94), ring(0.54, 57.94)], sand);
  loft(out, 'wall', [ring(0.53, 43.91), ring(3.12, 44.25), ring(4.92, 46.37)], white);
  loft(out, 'glass', [ring(4.85, 46.15), ring(11.12, 48.87)], glass);
  loft(out, 'wall', [ring(11, 48.81), ring(12.25, 52.8), ring(14.16, 54.8)], stone);
  loft(out, 'trim', [ring(13.7, 55.24), ring(14.29, 55.23)], shadow);
  const roof = [
    [14.19, 55.14],
    [17.22, 52.33],
    [20.63, 46.89],
    [24.27, 37.14],
    [27.51, 24.8],
    [29, 4.52],
  ].map(([y, r]) => ring(y, r));
  loft(out, 'roof', roof, white);
  const supports = detail > 1 ? 30 : detail ? 22 : 10;
  for (let i = 0; i < supports; i++) {
    const a = (2 * Math.PI * i) / supports;
    const point = (y, r) => [r * Math.cos(a), y, r * 0.986 * Math.sin(a)];
    beamPath(
      out,
      'wall',
      [point(0.59, 54.04), point(5.95, 52.6), point(12.59, 50.89)],
      0.83,
      0.92,
      stone,
    );
    if (detail) beam(out, 'trim', point(5.01, 46.31), point(11.16, 48.98), 0.14, 0.15, rail);
  }
  if (detail > 1)
    for (let i = 0; i < n; i += 3)
      beamPath(
        out,
        'trim',
        roof.map((r) => r[i]),
        0.083,
        0.076,
        rail,
      );
  B(out, 'glass', 0, 0.75, 45.12, 18.8, 5.36, 0.62, glass);
  B(out, 'wall', 0, 5.22, 48.64, 22.7, 0.5, 8.88, white);
  B(out, 'base', 0, 0.48, 49, 23.3, 1.13, 8.41, sand);
  const steps = detail ? 6 : 4;
  for (let i = 0; i < steps; i++) {
    B(
      out,
      'base',
      0,
      -0.02,
      53.51 + (4.93 * i) / (steps - 1),
      24.22 + i * 0.13,
      1.49 - (1.25 * i) / (steps - 1),
      4.93 / (steps - 1) + 0.07,
      sand,
    );
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
