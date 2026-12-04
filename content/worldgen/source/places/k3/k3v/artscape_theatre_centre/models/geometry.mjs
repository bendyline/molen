/** Public stair, recessed theatre front and clustered fly houses on the Foreshore. */
import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  walls: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.64 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4d656a',
    roughness: 0.46,
    name: 'Recessed foreshore glazing',
  },
};
const pale = rgb('cbc1ae'),
  warm = rgb('b2a895'),
  underside = rgb('817e71');
const dark = rgb('566568'),
  roof = rgb('8b8a81'),
  glazing = rgb('63767a'),
  trim = rgb('95988b');

function shell(out, x, z, w, d, low, high, corner, color) {
  loft(
    out,
    'walls',
    [chamferedRectangle(x, low, z, w, d, corner), chamferedRectangle(x, high, z, w, d, corner)],
    color,
  );
}

function stair(out, x, width, from, to, steps, footing) {
  for (let i = 0; i < steps; i++) {
    const ratio = i / steps;
    const z = from + (to - from) * ratio;
    box(
      out,
      'foundation',
      [x - width / 2, footing, to],
      [x + width / 2, 2.2 * ratio + 0.12, z],
      warm,
    );
  }
}

function build(out, detail) {
  box(out, 'foundation', [-70, -5.95, -42], [69, 2.3, 41], warm);
  shell(out, -32, -10, 72, 56, 2.3, 13.5, 3.0, pale);
  shell(out, 37, -7, 59, 60, 2.3, 12.8, 2.1, pale);

  // The public level can be read independently of the two rear stages.
  box(out, 'glass', [-67.4, 2.3, 18.1], [-3.2, 8.4, 34.0], glazing);
  box(out, 'glass', [2.4, 2.3, 19.1], [65.5, 8.7, 35.1], dark);
  box(out, 'walls', [-72.5, 8.24, 12.7], [-0.8, 11.7, 38.4], pale);
  box(out, 'walls', [1.2, 8.5, 13.9], [71, 11.75, 39.0], pale);
  box(out, 'walls', [-63, 11.7, 6.0], [-5, 14.05, 27.2], warm);
  box(out, 'walls', [5.8, 11.75, 7.9], [63.4, 13.25, 28.1], warm);
  box(out, 'walls', [-6.5, 2.3, 15.7], [6.1, 10.75, 32.7], pale);
  const bays = [4, 7, 10, 14][detail];
  for (const [begin, end, z] of [
    [-65, -3, 35.6],
    [3.4, 66, 36],
  ]) {
    for (let i = 0; i < bays; i++) {
      const x = begin + ((end - begin) * (i + 0.5)) / bays;
      box(out, 'walls', [x - 0.46, 2.3, z - 0.64], [x + 0.46, 8.51, z + 0.43], pale);
      if (detail >= 2 && i % 2 === 0) {
        box(out, 'trim', [x + 1.1, 2.36, z - 1.95], [x + 1.22, 8.29, z - 1.82], trim);
      }
    }
  }

  shell(out, -34, -23, 40, 31, 12.6, 26.85, 2.1, pale);
  box(out, 'roof', [-54.8, 26.75, -39.1], [-13.1, 28, -7.4], roof);
  shell(out, 38, -24.5, 32.5, 29, 12.25, 22.7, 1.86, pale);
  box(out, 'roof', [21.5, 22.5, -39.5], [54.5, 23.6, -9.4], roof);
  shell(out, 0, -24.5, 18, 26.7, 13.1, 16.65, 1.1, warm);
  box(out, 'roof', [-9.4, 16.59, -37.6], [9.4, 17.22, -11], roof);
  box(out, 'walls', [-70, 2.23, -30], [-65.2, 13.15, 19.1], warm);
  box(out, 'walls', [65.2, 2.25, -35], [70.6, 13.2, 17.6], warm);

  stair(out, -33, 59, 56, 41, [3, 5, 8, 10][detail], -0.42);
  stair(out, 38, 51, 54, 41, [3, 5, 8, 10][detail], -4.55);
  box(out, 'foundation', [-68, 0, 39.4], [-65.9, 2.25, 56.7], pale);
  box(out, 'foundation', [64.1, 0, 39.4], [66.4, 2.25, 54.5], pale);

  if (detail >= 2) {
    const fins = [
      [-53, 0],
      [-44, 0],
      [-35, 0],
      [-26, 0],
      [-17, 0],
      [26, 1],
      [31, 1],
      [36, 1],
      [41, 1],
      [46, 1],
      [51, 1],
    ];
    for (const [x, east] of fins) {
      const eave = east ? 22.49 : 26.82;
      box(out, 'walls', [x - 0.16, eave - 8, -39.3], [x + 0.16, eave - 0.55, -38.7], underside);
    }
    for (const x of [-63, -5, 8, 63]) {
      beam(out, 'trim', [x, 1.0, 53], [x, 3.13, 41.3], 0.075, 0.08, trim);
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
