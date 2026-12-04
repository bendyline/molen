import {
  beamPath,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.87 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.74 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#6f8688', name: 'Arena glass band', roughness: 0.53 },
};
const stone = rgb('b0aca0'),
  silver = rgb('b8c4c3'),
  light = rgb('c5ccc3'),
  gray = rgb('9ea6a2'),
  blue = rgb('70898c'),
  dark = rgb('667b7d');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function build(out, detail) {
  const n = [16, 24, 36, 48][detail];
  const ring = (y, r) => radialRing(y, r, r * 0.955, n);
  loft(out, 'base', [ring(-0.44, 61.4), ring(0.62, 61.4)], stone);
  loft(out, 'wall', [ring(0.56, 54.8), ring(7.3, 55.04), ring(8.27, 54.22)], light);
  loft(out, 'glass', [ring(8.24, 54.28), ring(13.88, 54.82)], blue);
  loft(out, 'trim', [ring(13.55, 57.16), ring(14.93, 57.21)], gray);
  const section = [
    [14.82, 57.19],
    [18.36, 53.54],
    [22.6, 45.7],
    [26.1, 34.4],
    [28.42, 20.3],
    [29.5, 4.5],
  ];
  const shell = section.map(([y, r]) => ring(y, r));
  loft(out, 'roof', shell, silver);
  if (detail)
    for (let i = 0; i < n; i += detail > 1 ? 2 : 3) {
      const p = shell.map((r) => r[i]);
      beamPath(out, 'trim', p, 0.111, 0.104, gray);
    }
  for (const y of detail ? [2.37, 5.05, 8.41, 13.03] : [5.05, 8.41]) {
    const r = y >= 8 ? 54.83 : 55.1;
    loft(out, 'trim', [ring(y, r), ring(y + 0.105, r)], gray, { cap: false });
  }
  const bays = detail > 1 ? 32 : detail ? 22 : 10;
  for (let i = 0; i < bays; i++) {
    const a = (2 * Math.PI * i) / bays,
      x = 54.43 * Math.cos(a),
      z = 51.95 * Math.sin(a);
    B(out, 'trim', x, 8.33, z, 0.23, 5.2, 0.23, gray);
  }
  B(out, 'glass', 0, 1.38, 52.95, 27.4, 6.15, 0.28, dark);
  B(out, 'wall', 0, 7.24, 52.32, 29.38, 0.66, 3.15, light);
  B(out, 'base', 0, 0.2, 53.65, 29.4, 1.47, 2.24, stone);
  for (let i = 0; i < (detail ? 8 : 4); i++)
    B(
      out,
      'base',
      0,
      0.19,
      55.08 + i * (detail ? 0.6 : 1.4),
      31.2 + i * 0.58,
      1.38 - i * (detail ? 0.17 : 0.39),
      detail ? 0.62 : 1.43,
      stone,
    );
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
