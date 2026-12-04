/** The 1989 Ankara observation tower above the Çankaya street edge. */
import {
  beam,
  loft,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.71 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.69 },
  accent: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.67 },
  glass: {
    slot: 'window',
    localRef: 'palette:#607782',
    name: 'Glazed observation crown',
    roughness: 0.43,
  },
};
const ivory = rgb('d9d9cc'),
  white = rgb('c1c7c6'),
  silver = rgb('abb5b6');
const dark = rgb('52656b'),
  glass = rgb('607780'),
  grey = rgb('9b9c94'),
  red = rgb('a05c48');
function profile(out, slot, rows, sides, color) {
  loft(
    out,
    slot,
    rows.map(([y, rx, rz = rx]) => radialRing(y, rx, rz, sides)),
    color,
  );
}
function tower(out, detail) {
  const n = [12, 20, 36, 52][detail],
    shaft = [8, 12, 16, 24][detail];
  profile(
    out,
    'wall',
    [
      [-0.32, 5.37, 4.48],
      [2.18, 5.32, 4.46],
      [7.5, 3.97, 3.4],
      [57, 3.06, 2.64],
      [86.7, 2.92, 2.57],
      [97.4, 3.37, 2.8],
      [102.9, 4.28, 3.49],
    ],
    shaft,
    ivory,
  );
  profile(
    out,
    'wall',
    [
      [97, 3.22],
      [100.7, 5.45],
      [104.65, 10.72],
      [105.6, 10.8],
    ],
    n,
    white,
  );
  profile(
    out,
    'trim',
    [
      [104.04, 9.8],
      [104.87, 11.52],
      [106, 11.56],
      [106.49, 10.85],
    ],
    n,
    silver,
  );
  profile(
    out,
    'glass',
    [
      [106.22, 10.6],
      [109.62, 10.21],
      [112.17, 9.21],
    ],
    n,
    glass,
  );
  profile(
    out,
    'trim',
    [
      [110.27, 10.02],
      [110.48, 10.34],
      [110.81, 10.34],
      [110.87, 10.01],
    ],
    n,
    white,
  );
  profile(
    out,
    'roof',
    [
      [112.05, 9.18],
      [112.42, 10.2],
      [113.19, 10.24],
      [114.07, 8.68],
    ],
    n,
    white,
  );
  profile(
    out,
    'glass',
    [
      [113.38, 8.17],
      [114.62, 7.87],
      [116.17, 6.76],
    ],
    n,
    dark,
  );
  profile(
    out,
    'trim',
    [
      [115.55, 6.59],
      [115.76, 7.29],
      [116.31, 7.29],
      [116.68, 6.46],
    ],
    n,
    silver,
  );
  profile(
    out,
    'roof',
    [
      [116.35, 6.62],
      [117.62, 4.82],
      [118.32, 2.51],
      [118.65, 0.79],
    ],
    n,
    ivory,
  );
  profile(
    out,
    'trim',
    [
      [118.5, 0.38],
      [124.8, 0.22],
      [125, 0.16],
    ],
    Math.max(8, shaft / 2),
    white,
  );
  if (!detail) return;
  box(out, 'glass', [-0.59, 2.02, 4.36], [0.72, 4.96, 4.57], dark);
  box(out, 'trim', [-0.18, 0.48, 2.49], [0.21, 94.69, 2.65], silver);
  box(out, 'glass', [1.3, 12.2, 2.77], [1.5, 87.12, 2.97], grey);
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const radial = (angle, y, r) => [r * Math.cos(angle), y, r * Math.sin(angle)];
    beam(out, 'trim', radial(a, 106.25, 10.65), radial(a, 112.03, 9.26), 0.16, 0.12, white);
    if (detail > 1) {
      beam(out, 'trim', radial(a, 106.29, 11.09), radial(a, 107.54, 11.12), 0.1, 0.11, silver);
      beam(out, 'trim', radial(a, 107.54, 11.12), radial(b, 107.54, 11.12), 0.09, 0.1, white);
    }
    if (detail === 3)
      beam(out, 'trim', radial(a, 113.52, 8.28), radial(a, 115.64, 7.02), 0.09, 0.12, ivory);
  }
  for (const y of [120.8, 122.5, 124.56])
    profile(
      out,
      'accent',
      [
        [y, 0.37],
        [y + 0.29, 0.32],
      ],
      10,
      red,
    );
  if (detail > 1) sphere(out, 'accent', [0, 124.87, 0], [0.27, 0.13, 0.27], red, 12, 6);
}
export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildStreet = (out) => tower(out, 2);
export const buildCloseup = (out) => tower(out, 3);
