import {
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.83 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6c7c75',
    name: 'Museum windows and portico',
    roughness: 0.61,
  },
};
const stone = rgb('b7afa0'),
  white = rgb('d6d3c3'),
  pale = rgb('c9c9ba'),
  gray = rgb('9da49b'),
  dark = rgb('6c7c73'),
  cream = rgb('d1cdbb');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function arch(out, x, y, z, w, h, detail) {
  const n = detail ? 12 : 6;
  const spring = y + h - w / 2;
  const ring = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n;
    return [x + (w * Math.cos(a)) / 2, spring + (w * Math.sin(a)) / 2, z];
  });
  B(out, 'glass', x, y, z, w, h - w / 2, 0.13, dark);
  for (let i = 0; i < n; i++) {
    const c = [x, spring, z + 0.01],
      a = ring[i],
      b = ring[i + 1];
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      [c, a, b],
      normalFor(c, a, b),
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      dark,
    );
  }
  if (detail)
    beamPath(out, 'trim', [[x + w / 2, y, z], ...ring, [x - w / 2, y, z]], 0.24, 0.22, cream);
}
function build(out, detail) {
  B(out, 'base', 0, -0.41, 0, 101.2, 1.02, 51.4, stone);
  B(out, 'wall', 0, 0.59, -3.6, 95.1, 13.08, 39.3, white);
  B(out, 'roof', 0, 13.31, -3.53, 95.51, 0.51, 39.81, gray);
  B(out, 'wall', 0, 12.89, -3.45, 94.92, 1.52, 38.78, pale);
  B(out, 'wall', 0, 0.62, 11.7, 34.6, 15.59, 20.37, white);
  const ring = (y, w, d) => chamferedRectangle(0, y, 12.1, w, d, 0.45);
  loft(out, 'roof', [ring(15.99, 35.42, 21.11), ring(17.3, 33.9, 20.18)], pale);
  B(out, 'trim', 0, 6.01, 16.05, 95.58, 0.45, 1.61, cream);
  B(out, 'trim', 0, 12.37, 16.24, 95.58, 0.55, 0.67, pale);
  B(out, 'trim', 0, 6.59, 20.54, 34.91, 0.62, 5.06, white);
  B(out, 'trim', 0, 12.19, 19.52, 35.28, 0.62, 4.42, cream);
  for (const x of [-11.58, 0, 11.58]) arch(out, x, 1.12, 21.96, 6.96, 4.91, detail);
  for (const x of [-15.8, -6.9, 6.9, 15.8])
    B(out, 'trim', x, 0.62, 22.14, 0.92, 11.65, 0.96, white);
  for (const x of [-10.43, 0, 10.43]) B(out, 'glass', x, 7.52, 21.96, 6.02, 3.91, 0.19, dark);
  for (const side of [-1, 1]) {
    for (const x of detail ? [20.7, 25.8, 30.9, 36, 41.2, 45.7] : [21.7, 31.85, 42.05]) {
      arch(out, x * side, 1.7, 16.12, 2.82, 3.96, detail && x < 40);
      B(out, 'glass', x * side, 7.47, 16.13, 2.64, 3.74, 0.17, dark);
      if (detail) B(out, 'trim', x * side, 7.21, 16.32, 2.92, 0.26, 0.36, cream);
      if (detail > 1) B(out, 'glass', x * side, 7.37, -23.34, 2.61, 3.63, 0.17, dark);
    }
  }
  if (detail)
    for (let i = 0; i < 23; i++)
      B(out, 'trim', -16.6 + i * 1.49, 6.76, 23.005, 0.16, 0.81, 0.2, white);
  B(out, 'trim', 0, 7.5, 23.0, 33.6, 0.135, 0.25, white);
  for (let i = 0; i < (detail ? 7 : 4); i++)
    B(
      out,
      'base',
      0,
      0.46,
      22.53 + i * (detail ? 0.37 : 0.66),
      20.36 + 0.14 * i,
      1.48 - i * (detail ? 0.165 : 0.29),
      detail ? 0.38 : 0.68,
      stone,
    );
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
