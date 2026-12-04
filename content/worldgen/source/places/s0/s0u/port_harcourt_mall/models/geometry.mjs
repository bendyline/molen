/** Broad Azikiwe Road commercial frontage and the recessed atrium. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  glass: {
    slot: 'window',
    localRef: 'palette:#526b6b',
    name: 'Glazed shopping atrium',
    roughness: 0.36,
  },
};
const base = rgb('a8a89c'),
  pale = rgb('dddcd3'),
  silver = rgb('ccd0c8');
const sheen = rgb('b5bcb7'),
  gray = rgb('8b938a'),
  roof = rgb('8c8f87');
const metal = rgb('737e76'),
  glass = rgb('56716e'),
  dark = rgb('4d5e59');

function B(out, slot, x0, x1, z0, z1, y0, y1, c) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], c);
}
function face(out, slot, p, c) {
  quad(out, slot, p, normalFor(...p), c);
}
function walledBlock(out, x, z, width, depth, top, c) {
  loft(
    out,
    'wall',
    [
      chamferedRectangle(x, 0.48, z, width, depth, 1.15),
      chamferedRectangle(x, top + 0.04, z, width, depth, 1.15),
    ],
    c,
  );
  loft(
    out,
    'roof',
    [
      chamferedRectangle(x, top, z, width + 0.45, depth + 0.45, 1.35),
      chamferedRectangle(x, top + 0.43, z, width + 0.45, depth + 0.45, 1.35),
    ],
    roof,
  );
}

function baseShell(out, detail) {
  B(out, 'base', -56.9, 57.3, -38.0, 33.6, -0.54, 0.57, base);
  walledBlock(out, 0, -14.2, 111.3, 48.2, 12.05, pale);
  walledBlock(out, -32.8, 17.97, 45.9, 30.8, 13.33, pale);
  walledBlock(out, 36.8, 16.8, 38.7, 32.9, 12.18, silver);
  walledBlock(out, 19.0, -15.35, 34.8, 19.3, 13.64, sheen);
  B(out, 'trim', -53.8, -13.1, 33.3, 33.79, 11.66, 13.36, pale);
  B(out, 'trim', 18.1, 54.8, 33.19, 33.67, 10.88, 12.26, silver);
  B(out, 'base', -55.5, -10.34, 32.93, 33.79, 0.29, 1.19, gray);
  B(out, 'base', 17.63, 55.87, 32.66, 33.82, 0.33, 1.37, gray);
  if (detail > 0) {
    for (const x of [-51, -45, -39, -33, -27, -21, -15, 22, 28, 34, 40, 46, 52]) {
      const y = x < 0 ? 11.69 : 10.84;
      B(out, 'trim', x - 0.042, x + 0.042, 33.36, 33.78, 1.3, y, gray);
    }
    for (const x of [-51, -31, 9.5, 28, 47]) {
      B(out, 'glass', x - 2.45, x + 2.45, -38.42, -38.21, 1.1, 4.63, dark);
      if (detail > 1) B(out, 'trim', x - 2.7, x + 2.7, -38.72, -38.31, 4.32, 4.97, gray);
    }
  }
}
function publicEntry(out, detail) {
  B(out, 'glass', -10.46, 17.85, 16.92, 31.33, 0.55, 12.51, glass);
  B(out, 'wall', -10.64, -9.06, 17.11, 32.3, 0.57, 14.68, pale);
  B(out, 'wall', 16.57, 18.11, 17.17, 32.3, 0.57, 14.68, pale);
  B(out, 'wall', -10.7, 18.15, 31.58, 32.47, 11.8, 14.69, silver);
  B(out, 'base', -11.0, 18.3, 31.4, 37.72, 0.29, 1.19, base);
  const canopy = [
    [-11.4, 6.46, 32.04],
    [-11.4, 5.96, 36.06],
    [19.2, 5.96, 36.06],
    [19.2, 6.46, 32.04],
  ];
  face(out, 'trim', canopy, sheen);
  face(
    out,
    'trim',
    [...canopy].reverse().map(([x, y, z]) => [x, y - 0.27, z]),
    metal,
  );
  B(out, 'trim', -11.47, 19.27, 35.93, 36.18, 5.95, 6.28, silver);
  for (const x of [-8.95, 3.45, 16.73]) {
    B(out, 'wall', x - 0.19, x + 0.19, 35.07, 35.46, 1.1, 6.06, pale);
  }
  B(out, 'trim', -10.68, 17.9, 31.34, 31.59, 8.23, 8.57, metal);
  B(out, 'trim', -10.68, 17.9, 31.33, 31.57, 3.85, 4.09, metal);
  const seams = [4, 6, 9, 11][detail];
  for (let i = 1; i < seams; i++) {
    const x = -10.3 + (27.95 * i) / seams;
    B(out, 'trim', x - 0.072, x + 0.072, 31.314, 31.54, 1.16, 11.71, metal);
  }
  const heights = [
    chamferedRectangle(3.83, 14.58, 24.45, 29.11, 15.47, 0.72),
    chamferedRectangle(3.83, 16.1, 24.45, 24.91, 10.33, 0.64),
  ];
  loft(out, 'roof', heights, roof);
  if (detail > 0) {
    for (const [a, b] of [
      [-6.4, -1.46],
      [0.88, 5.86],
      [8.17, 13.17],
    ])
      B(out, 'glass', a, b, 31.48, 31.57, 1.17, 3.61, dark);
    beam(out, 'trim', [-10.92, 1.03, 36.83], [18.21, 1.03, 36.83], 0.084, 0.093, gray);
  }
}

function build(out, detail) {
  baseShell(out, detail);
  publicEntry(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
