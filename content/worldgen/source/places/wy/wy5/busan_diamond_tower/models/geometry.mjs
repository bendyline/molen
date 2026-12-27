/** Yongdusan Park's concrete observation column and flared canopy. */
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.89 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#597076',
    name: 'Observation ribbon glazing',
    roughness: 0.39,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.8 },
};

const pale = rgb('dedbd0'),
  warm = rgb('d7d5cd');
const dark = rgb('4c5858'),
  green = rgb('7a8081'),
  blue = rgb('4b5967');
const base = rgb('8d9086');

function round(out, slot, rings, count, color) {
  loft(
    out,
    slot,
    rings.map(([y, r]) => radialRing(y, r, r, count)),
    color,
  );
}

function build(out, detail) {
  // The mapped lobby continues east under the tower and stops short of the pavilion.
  box(out, 'stone', [-10.1, -0.48, -10.1], [18.75, 0.23, 6.5], base);
  for (const [x0, x1] of [
    [-10, -6.9],
    [7, 18.55],
  ]) {
    box(out, 'concrete', [x0, 0.21, -9.95], [x1, 5.76, 6.42], warm);
    box(out, 'glazing', [x0 + 0.2, 0.44, 6.35], [x1 - 0.22, 3.21, 6.52], blue);
    box(out, 'concrete', [x0 - 0.15, 5.71, -10.15], [x1 + 0.19, 6.04, 6.61], pale);
  }
  box(out, 'concrete', [-7, 0.2, -9.95], [7, 4.21, -5.96], warm);
  const steps = [12, 18, 24, 32][detail];
  box(out, 'stone', [-8.2, -0.45, -6.7], [8.2, 0.28, 7.2], base);
  box(out, 'concrete', [-7.4, 0.26, -6], [7.4, 3.45, 6.6], warm);
  box(out, 'concrete', [-7.9, 3.44, -6.5], [7.9, 4.3, 7.12], pale);
  box(out, 'glazing', [-3.8, 0.3, 6.58], [3.8, 3.28, 6.67], dark);
  box(out, 'trim', [-4.35, 3.27, 6.34], [4.35, 3.64, 7.95], dark);
  round(
    out,
    'concrete',
    [
      [3.75, 3.98],
      [7.6, 3.9],
      [91.55, 2.91],
      [96.1, 3.05],
    ],
    steps,
    pale,
  );
  round(
    out,
    'concrete',
    [
      [93.2, 2.83],
      [95.5, 4.34],
      [98.8, 8.82],
      [100.0, 9.22],
    ],
    8,
    warm,
  );
  round(
    out,
    'trim',
    [
      [99.93, 9.28],
      [100.64, 9.45],
    ],
    8,
    green,
  );
  round(
    out,
    'glazing',
    [
      [100.6, 9.04],
      [105.34, 9.06],
    ],
    8,
    blue,
  );
  round(
    out,
    'trim',
    [
      [102.12, 9.07],
      [102.53, 9.12],
    ],
    8,
    dark,
  );
  round(
    out,
    'concrete',
    [
      [105.2, 9.19],
      [105.54, 9.72],
      [106.23, 10.02],
    ],
    8,
    pale,
  );
  round(
    out,
    'roof',
    [
      [106.21, 10.05],
      [107.08, 9.66],
      [109.35, 6.38],
      [110.38, 4.18],
    ],
    8,
    green,
  );
  round(
    out,
    'concrete',
    [
      [110.18, 4.2],
      [110.62, 3.47],
      [111.65, 2.61],
      [112.25, 2.17],
    ],
    8,
    pale,
  );
  round(
    out,
    'trim',
    [
      [111.95, 1.48],
      [113.3, 0.83],
      [117.67, 0.33],
      [120, 0.055],
    ],
    12,
    green,
  );

  if (detail < 1) return;
  for (const y of [113.15, 114.5, 115.76, 116.85, 117.66]) {
    const r = 0.74 - (y - 113.15) * 0.091;
    round(
      out,
      'trim',
      [
        [y - 0.1, r],
        [y + 0.13, r],
      ],
      12,
      dark,
    );
  }
  const apothem = 9.065 * Math.cos(Math.PI / 8);
  const width = 9.065 * Math.sin(Math.PI / 8);
  for (let face = 0; face < 8; face++) {
    const a = (-(face + 0.5) * Math.PI) / 4;
    const normal = [Math.cos(a), Math.sin(a)];
    for (let pane = 0; pane < (detail > 1 ? 4 : 2); pane++) {
      const num = detail > 1 ? 4 : 2;
      const u = ((2 * pane) / num - 1) * width;
      const x = normal[0] * apothem - normal[1] * u;
      const z = normal[1] * apothem + normal[0] * u;
      beam(
        out,
        'trim',
        [x, 100.59, z],
        [x, 105.39, z],
        pane === 0 ? 0.55 : 0.16,
        pane === 0 ? 0.55 : 0.16,
        pane === 0 ? pale : green,
      );
    }
  }
  if (detail < 2) return;
  for (const x of [-3.1, -1.55, 0, 1.55, 3.1])
    box(out, 'trim', [x - 0.057, 0.3, 6.665], [x + 0.057, 3.26, 6.76], green);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
