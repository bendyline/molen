/** The long modern high-speed terminal and high glazed city entrance. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.71 },
  fin: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  glass: {
    slot: 'window',
    localRef: 'palette:#637c84',
    name: 'Sky-lit concourse glass and curtain wall',
    roughness: 0.42,
  },
};
const concrete = rgb('a4aaaa'),
  limestone = rgb('b3b4a6'),
  white = rgb('bbc6c6');
const glass = rgb('627984'),
  deep = rgb('4d646c'),
  teal = rgb('718b92'),
  silver = rgb('aeb7b8');
function profile(out, slot, x0, x1, section, c) {
  const face = (x) => section.map(([y, z]) => [x, y, z]);
  loft(out, slot, [face(x1), face(x0)], c);
}
function sectionRoof(out, detail) {
  profile(
    out,
    'roof',
    -198.9,
    198.9,
    [
      [16.9, -42],
      [24.75, 49.38],
      [27.06, 49.38],
      [19.21, -42],
    ],
    silver,
  );
  profile(
    out,
    'roof',
    -84.05,
    82.9,
    [
      [23.51, -20.15],
      [26.29, 51.46],
      [29.98, 51.46],
      [26.58, -20.15],
    ],
    white,
  );
  box(out, 'wall', [-197.4, -0.35, -40.4], [197.4, 1.32, 45.6], limestone);
  box(out, 'wall', [-195.2, 1.28, -40.05], [195.2, 9.89, -26.84], concrete);
  box(out, 'wall', [-195.2, 1.28, -38.68], [195.2, 15.9, -10], concrete);
  box(out, 'glass', [-196.77, 9.73, -39.63], [196.77, 17.45, -38.61], glass);
  if (!detail) return;
  const n = [0, 12, 21, 32][detail];
  for (let i = 0; i < n; i++) {
    const x = -188 + (376 * (i + 0.5)) / n;
    beam(out, 'roof', [x, 19.2, -40.8], [x, 26.67, 49.28], 0.13, 0.1, white);
  }
  for (const x of [-121, -67, 42, 126]) {
    profile(
      out,
      'glass',
      x - 8.15,
      x + 8.15,
      [
        [21.24, -18.35],
        [23.12, 30.14],
        [24.92, 29.81],
        [23.39, -18.53],
      ],
      teal,
    );
  }
}
function wallGlass(out, x0, x1, z, height, detail, isCenter) {
  box(out, 'glass', [x0, 1.28, z - 0.22], [x1, height, z + 0.07], isCenter ? deep : glass);
  if (!detail) return;
  const n = isCenter ? [0, 13, 22, 37][detail] : [0, 9, 17, 26][detail];
  for (let i = 0; i < n; i++) {
    const step = (x1 - x0) / n,
      x = x0 + step * i;
    box(
      out,
      'glass',
      [x + 0.17, 1.8, z + 0.1],
      [x + step - 0.17, height - 0.18, z + 0.13],
      i % 4 === 2 ? teal : i % 5 === 3 ? deep : glass,
    );
    box(out, 'fin', [x - 0.07, 1.25, z + 0.16], [x + 0.07, height, z + 0.27], white);
  }
  for (const y of [4.3, 8.7, 12.87, 17, 21.25]) {
    box(out, 'fin', [x0, y, z + 0.13], [x1, y + 0.11, z + 0.27], silver);
  }
}
function roadFace(out, detail) {
  wallGlass(out, -195.7, -74.13, 37.4, 24.1, detail, false);
  wallGlass(out, 74.07, 195.7, 37.4, 24.1, detail, false);
  wallGlass(out, -74.64, 74.18, 32.74, 25.65, detail, true);
  if (!detail) return;
  const n = [0, 7, 11, 16][detail];
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const x = side * (77.1 + (116 * i) / n);
      const leaning = side * (i % 5 < 2 ? 6.65 : -3.42);
      beam(out, 'fin', [x, 1.32, 43.3], [x + leaning, 25.96, 47.15], 0.89, 0.84, white);
    }
  }
  for (const [x, tilt] of [
    [-64, 7.7],
    [-42, 9.5],
    [-21, 8.2],
    [21, -7],
    [42, -8.3],
    [64, -6.7],
  ]) {
    beam(out, 'fin', [x, 1.28, 44.62], [x + tilt, 27.69, 50.48], 1.14, 1.1, white);
  }
  for (const x of [-28, -14, 0, 14, 28]) {
    box(out, 'glass', [x - 3, 1.32, 32.9], [x + 3, 4.56, 33.03], darkGlass);
    beam(out, 'fin', [x, 1.3, 33.13], [x, 4.57, 33.13], 0.16, 0.16, white);
  }
  for (let i = 0; i < 4; i++)
    box(out, 'stone', [-79, 0, 44 + i * 0.66], [79, 0.86 - i * 0.2, 47.41 + i * 0.32], limestone);
}
const darkGlass = rgb('4b5d65');
function endsAndRear(out, detail) {
  for (const x of [-196.8, 196.8]) {
    const sign = Math.sign(x);
    box(out, 'glass', [x - 0.13, 1.32, -37.5], [x + 0.13, 18.09, 36.97], glass);
    if (detail) {
      for (let i = 0; i < [0, 7, 14, 22][detail]; i++) {
        const z = -35.5 + (72 * i) / [0, 7, 14, 22][detail];
        box(
          out,
          'fin',
          [x + sign * 0.17 - 0.08, 1.25, z - 0.08],
          [x + sign * 0.17 + 0.08, 19.35 + z * 0.075, z + 0.08],
          white,
        );
      }
    }
  }
  if (!detail) return;
  const n = [0, 34, 57, 84][detail];
  for (let i = 0; i < n; i++) {
    const x = -192 + (384 * i) / n;
    box(out, 'fin', [x - 0.071, 9.7, -39.77], [x + 0.071, 17.55, -39.61], silver);
  }
}
function station(out, detail) {
  sectionRoof(out, detail);
  roadFace(out, detail);
  endsAndRear(out, detail);
}
export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildStreet = (out) => station(out, 2);
export const buildCloseup = (out) => station(out, 3);
