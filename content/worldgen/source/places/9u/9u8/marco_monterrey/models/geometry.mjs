/** Colonnaded patio, gallery roof blocks and the warm Macroplaza entrance. */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  grade: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.79 },
  cap: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.84 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5b7475',
    name: 'Recessed patio glazing',
    roughness: 0.46,
  },
  water: {
    slot: 'window',
    localRef: 'palette:#6f9491',
    name: 'Courtyard reflecting surface',
    roughness: 0.32,
  },
};
const rose = rgb('c98277'),
  ochre = rgb('c39473'),
  warm = rgb('d5a48a');
const terracotta = rgb('ad695f'),
  dark = rgb('526c68'),
  plaster = rgb('d9b198');
const rooftop = rgb('a88976'),
  floor = rgb('b0a295'),
  shade = rgb('a2876f');

function volume(out, lower, upper, color) {
  box(out, 'stucco', lower, upper, color);
  box(
    out,
    'cap',
    [lower[0] - 0.08, upper[1] - 0.05, lower[2] - 0.06],
    [upper[0] + 0.08, upper[1] + 0.22, upper[2] + 0.06],
    rooftop,
  );
}

function arcade(out, side, n) {
  if (side === 'front' || side === 'back') {
    const z = side === 'front' ? 29 : -24;
    box(out, 'stone', [-28, 6.33, z - 2.5], [28, 7.91, z + 2.48], plaster);
    for (let i = 0; i <= n; i++) {
      const x = -27 + (54 * i) / n;
      box(out, 'stone', [x - 0.58, 0.23, z - 0.56], [x + 0.58, 6.48, z + 0.57], warm);
    }
    return;
  }
  const x = side === 'east' ? 28 : -28;
  box(out, 'stone', [x - 2.3, 6.37, -24], [x + 2.3, 7.88, 29], plaster);
  for (let i = 1; i < n; i++) {
    const z = -24 + (53 * i) / n;
    box(out, 'stone', [x - 0.57, 0.23, z - 0.58], [x + 0.57, 6.45, z + 0.58], warm);
  }
}

function build(out, detail) {
  box(out, 'grade', [-56, -2.65, -47], [56, 0.23, 47], floor);

  // Four independent wings leave the patio open at every detail level.
  volume(out, [-56, 0.23, -47], [-30.5, 15.4, 46.8], ochre);
  volume(out, [30.5, 0.23, -47], [55.6, 13.1, 46.8], warm);
  volume(out, [-30.5, 0.23, -47], [30.5, 14.2, -26.8], plaster);
  volume(out, [-30.5, 0.23, 31.0], [-12.05, 12.65, 46.8], terracotta);
  volume(out, [10.55, 0.23, 31.0], [30.5, 14.3, 46.8], rose);
  volume(out, [-12.05, 8.3, 31.0], [10.55, 15.25, 46.82], rose);
  volume(out, [-48.5, 15.2, -23.8], [-32.0, 18.1, 17.2], warm);
  volume(out, [32.0, 13.0, -35.2], [49.6, 16.6, 5.2], ochre);
  volume(out, [-18.2, 14.05, -45.2], [18.0, 18.6, -33.2], terracotta);
  volume(out, [-53.8, 15.2, 28.1], [-33.1, 22.18, 45.4], rose);
  volume(out, [32.4, 13.0, 14.5], [53.6, 18.7, 40.0], plaster);

  box(out, 'glass', [-30.49, 1, -20], [-30.36, 6.31, 24], dark);
  box(out, 'glass', [30.35, 1, -20], [30.49, 6.31, 22.8], dark);
  box(out, 'glass', [-24, 1.02, -26.78], [24, 6.31, -26.62], dark);
  box(out, 'stone', [-13.02, 0.17, 45.9], [11.39, 0.5, 51.0], plaster);
  box(out, 'stone', [-12.08, 0.45, 42.97], [10.6, 0.75, 48.65], plaster);
  box(out, 'stone', [-12.03, 0.7, 42.8], [10.57, 0.96, 46.9], plaster);
  box(out, 'stone', [-12.02, 7.01, 45.1], [10.55, 7.82, 47.49], rose);
  const bays = [4, 6, 8, 8][detail];
  for (const axis of ['front', 'back', 'east', 'west']) arcade(out, axis, bays);
  box(out, 'stone', [-15.8, 0.24, -12.4], [15.8, 0.58, 14.7], shade);
  box(out, 'water', [-15.34, 0.56, -11.94], [15.34, 0.61, 14.24], rgb('78958c'));

  if (detail >= 1) {
    for (const [x, y, z] of [
      [-42, 18.2, 3],
      [42.2, 16.75, -10],
      [2.3, 18.8, -38],
    ]) {
      for (const d of [-4, 1, 6]) {
        box(out, 'glass', [x + d - 1.34, y, z - 3.1], [x + d + 1.34, y + 0.44, z + 3.1], dark);
      }
    }
  }
  if (detail >= 2) {
    for (const z of [-16, -11, -6, -1, 4, 9, 14, 19]) {
      box(out, 'stone', [-30.33, 1.03, z - 0.045], [-30.27, 6.29, z + 0.045], terracotta);
      box(out, 'stone', [30.27, 1.03, z - 0.045], [30.34, 6.29, z + 0.045], terracotta);
    }
    for (let i = 0; i < 9; i++) {
      const x = -16 + 4 * i;
      box(out, 'stone', [x - 0.03, 0.238, 14.7], [x + 0.03, 0.26, 27.14], shade);
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
