/** Classical north portico and the Paraninfo roof volume at MUSA. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  facade: { slot: 'wall', graph: 'stucco', roughness: 0.78 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.78 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#5f706d',
    name: 'Recessed charcoal openings',
    roughness: 0.46,
  },
};
const cream = rgb('d6cab2'),
  warm = rgb('c7b69b'),
  pale = rgb('dfd3bd');
const stone = rgb('baa990'),
  base = rgb('b6aa97'),
  slate = rgb('858b84');
const shade = rgb('7b7463'),
  glass = rgb('5c6d70');

function band(out, lo, hi, tint) {
  box(out, 'stone', lo, hi, tint);
}

function column(out, x, z, detail) {
  const sides = [8, 10, 12, 15][detail];
  const rings = [
    radialRing(1.12, 0.68, 0.66, sides, [x, z]),
    radialRing(1.54, 0.58, 0.57, sides, [x, z]),
    radialRing(1.75, 0.48, 0.48, sides, [x, z]),
    radialRing(10.9, 0.4, 0.4, sides, [x, z]),
    radialRing(11.14, 0.51, 0.49, sides, [x, z]),
    radialRing(11.46, 0.69, 0.67, sides, [x, z]),
  ];
  loft(out, 'stone', detail === 0 ? [rings[0], rings[2], rings[3], rings[5]] : rings, pale);
}

function roof(out, detail) {
  const count = [12, 20, 27, 32][detail];
  loft(
    out,
    'facade',
    [
      radialRing(13.65, 11.2, 8.5, count, [0, -4.8]),
      radialRing(16.72, 11.2, 8.5, count, [0, -4.8]),
    ],
    cream,
  );
  const levels = [
    [16.7, 11.45, 8.73],
    [17.65, 10.3, 7.99],
    [18.57, 7.5, 6.0],
    [19.25, 4.85, 4.02],
    [19.8, 1.22, 1.11],
  ];
  loft(
    out,
    'roof',
    levels.map(([y, w, d]) => radialRing(y, w, d, count, [0, -4.8])),
    slate,
  );
}

function entry(out, detail) {
  box(out, 'glazing', [-10.45, 1.12, 20.38], [10.45, 11.52, 20.65], shade);
  band(out, [-12.75, 11.31, 19.69], [12.75, 12.69, 25.7], pale);
  band(out, [-13.43, 12.65, 20.08], [13.43, 13.53, 26.25], cream);
  band(out, [-12.97, 13.45, 20.15], [12.97, 14.05, 25.9], warm);
  const edge = [
    [-11.9, 13.3, 25.8],
    [11.9, 13.3, 25.8],
    [0, 15.58, 25.8],
  ];
  out.addTriangle(
    'stone',
    'palette:#ffffff',
    edge,
    normalFor(...edge),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    pale,
  );
  band(out, [-10.28, 14.02, 19.95], [10.28, 15.01, 23.4], warm);
  for (const x of [-9.8, -5.87, -1.96, 1.96, 5.87, 9.8]) column(out, x, 24.05, detail);
  const steps = [3, 5, 7, 9][detail];
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    band(out, [-12.8, -3.35, 23.58], [12.8, 0.12 + t * 1.12, 30.4 - t * 6.47], stone);
  }
  if (detail > 0) {
    for (const x of [-7.2, 0, 7.2]) {
      box(out, 'glazing', [x - 1.15, 1.26, 20.66], [x + 1.15, 7.11, 20.83], glass);
      band(out, [x - 1.44, 7.1, 20.65], [x + 1.44, 7.45, 21.18], pale);
    }
  }
}

function build(out, detail) {
  box(out, 'foundation', [-36.0, -3.15, -20.7], [36.0, 1.19, 23.4], base);
  box(out, 'facade', [-34.4, 1.12, -20.05], [34.4, 13.41, 19.9], cream);
  box(out, 'facade', [-35.1, 1.14, 12.48], [-12.1, 13.57, 22.45], warm);
  box(out, 'facade', [12.1, 1.14, 12.48], [35.1, 13.57, 22.45], warm);
  box(out, 'facade', [-24.17, 12.96, -11.1], [24.17, 14.3, 14.3], cream);
  box(out, 'roof', [-34.9, 13.31, -20.44], [34.9, 13.79, 22.78], slate);
  band(out, [-35.49, 12.41, 21.75], [-12.09, 13.28, 22.86], pale);
  band(out, [12.09, 12.41, 21.75], [35.49, 13.28, 22.86], pale);
  band(out, [-35.3, 6.62, 22.25], [-12.05, 7.01, 22.69], cream);
  band(out, [12.05, 6.62, 22.25], [35.3, 7.01, 22.69], cream);
  for (const x of [-30.6, -25.2, -19.8, 19.8, 25.2, 30.6]) {
    if (detail === 0 && Math.abs(x) === 25.2) continue;
    for (const y of [2.85, 8.05]) {
      box(out, 'glazing', [x - 1.17, y, 22.42], [x + 1.17, y + 3.13, 22.59], glass);
      band(out, [x - 1.57, y - 0.18, 22.42], [x + 1.57, y + 0.15, 22.93], pale);
      if (detail >= 1) band(out, [x - 1.62, y + 3.07, 22.42], [x + 1.62, y + 3.38, 22.97], pale);
    }
  }
  if (detail >= 2) {
    for (const x of [-34.65, -13.04, 13.04, 34.65]) {
      for (let y = 1.34; y < 12.1; y += 0.87)
        band(out, [x - 0.42, y, 22.4], [x + 0.42, y + 0.15, 22.68], pale);
    }
    for (const x of [-34.5, 34.5]) {
      for (const z of [-14.45, -8.6, -2.5, 3.5, 9.4])
        box(out, 'glazing', [x - 0.14, 3.63, z - 0.75], [x + 0.14, 8.2, z + 0.75], glass);
    }
  }
  entry(out, detail);
  roof(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
