/** Original UB Tower exterior geometry for central Bengaluru. */
import {
  beam,
  chamferedRectangle,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.76 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.75 },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.35, roughness: 0.5 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque office curtain wall',
    roughness: 0.3,
  },
};
const cream = rgb('ddd6c5');
const pale = rgb('ede5d5');
const sand = rgb('babaac');
const blue = rgb('5f8996');
const shade = rgb('38585f');
const green = rgb('57786d');
const darkGreen = rgb('475f58');
const copper = rgb('957c49');
const grays = ['537381', '608893', '66878f', '78969a', '496c7c'].map(rgb);

function body(out, slot, profiles, tint) {
  loft(
    out,
    slot,
    profiles.map(([y, w, d]) => chamferedRectangle(0, y, 0, w, d, 2.03)),
    tint,
  );
}

function windows(out, detail) {
  const rows = [4, 9, 16, 20][detail];
  for (const side of [-1, 1]) {
    const front = (x, y, z) => [side * x, y, side * z];
    const flank = (x, y, z) => [side * z, y, -side * x];
    for (const [plane, bays, width, depth] of [
      [front, detail ? 7 : 5, 30.1, 13.58],
      [flank, detail ? 5 : 4, 22.1, 17.22],
    ]) {
      const span = width / bays;
      for (let bay = 0; bay < bays; bay++) {
        const u = -width / 2 + span * (bay + 0.5);
        const a = plane(u - span * 0.42, 10.12, depth);
        const b = plane(u + span * 0.42, 94.65, depth + 0.28);
        const lo = a.map((v, i) => Math.min(v, b[i]));
        const hi = a.map((v, i) => Math.max(v, b[i]));
        box(out, 'glass', lo, hi, grays[(bay + side + 5) % grays.length]);
        if (detail) {
          for (let row = 0; row < rows; row++) {
            const y = 11.4 + (row * 81.2) / rows;
            beam(
              out,
              'frame',
              plane(u - span * 0.39, y, depth + 0.33),
              plane(u + span * 0.39, y, depth + 0.33),
              0.18,
              0.17,
              sand,
            );
          }
        }
      }
      for (const u of [-width / 2, width / 2, -width / 6, width / 6])
        beam(
          out,
          'stone',
          plane(u, 9.2, depth + 0.32),
          plane(u, 95.8, depth + 0.32),
          0.59,
          0.66,
          pale,
        );
    }
  }
}

function crown(out, detail) {
  body(
    out,
    'stone',
    [
      [94.6, 34.3, 27.5],
      [96.85, 35.4, 28.1],
      [98.43, 35.4, 28.2],
    ],
    cream,
  );
  body(
    out,
    'glass',
    [
      [98.2, 31.1, 24.6],
      [102.25, 30.3, 24.15],
    ],
    shade,
  );
  body(
    out,
    'stone',
    [
      [101.97, 32.9, 25.5],
      [103.82, 32.9, 25.5],
      [106.1, 25.05, 20.9],
    ],
    pale,
  );
  body(
    out,
    'stone',
    [
      [105.86, 23.9, 19.8],
      [109.21, 23.9, 19.8],
      [110.57, 18.8, 15.3],
    ],
    cream,
  );
  const n = [8, 16, 24, 32][detail];
  const oval = ([y, r]) => radialRing(y, r, r * 0.82, n, [0, 0]);
  loft(
    out,
    'frame',
    [
      [109.99, 9.15],
      [111.62, 9.15],
      [112.03, 8.89],
    ].map(oval),
    darkGreen,
  );
  loft(
    out,
    'roof',
    [
      [112, 8.9],
      [114.15, 8.6],
      [116.54, 6.86],
      [118.39, 4.45],
      [119.54, 1.92],
    ].map(oval),
    green,
  );
  loft(
    out,
    'frame',
    [
      [119.46, 1.89],
      [120.16, 1.77],
      [121.33, 0.72],
      [123, 0.11],
    ].map(oval),
    copper,
  );
  if (detail >= 2) {
    for (const side of [-1, 1]) {
      for (const x of [-11, -7, -3, 3, 7, 11])
        beam(out, 'stone', [x, 99.1, side * 12.57], [x, 103.21, side * 12.57], 0.37, 0.28, cream);
    }
  }
}

function buildTower(out, detail) {
  body(
    out,
    'stone',
    [
      [-0.63, 51, 40],
      [1.34, 51, 40],
    ],
    sand,
  );
  body(
    out,
    'stone',
    [
      [1.2, 46.5, 36],
      [8.8, 46.5, 36],
      [10.48, 47, 37.5],
    ],
    cream,
  );
  body(
    out,
    'stone',
    [
      [9.79, 34.2, 26.8],
      [95.61, 34.2, 26.8],
    ],
    cream,
  );
  windows(out, detail);
  crown(out, detail);
  box(out, 'glass', [-17.1, 1.6, 17.95], [17.1, 8.2, 18.16], blue);
  box(out, 'frame', [-15.1, 6.9, 18.0], [15.1, 7.34, 20.94], sand);
  for (const x of [-16, -10.7, -5.3, 0, 5.3, 10.7, 16]) {
    beam(out, 'stone', [x, 1.28, 18.45], [x, 9.25, 18.45], 0.72, 0.77, pale);
    if (detail >= 2) box(out, 'stone', [x - 0.47, 1.25, 18.0], [x + 0.47, 1.61, 18.86], sand);
  }
  box(out, 'stone', [-17.9, -0.25, 18], [17.9, 0.59, 22], sand);
  box(out, 'stone', [-17.5, 0.56, 18], [17.5, 1.2, 21.33], cream);
  if (detail)
    for (const side of [-1, 1])
      for (const z of [-12, -7, -2, 3, 8, 13]) {
        const x = side * 23.28;
        box(out, 'glass', [x - 0.15, 2.15, z - 1.32], [x + 0.15, 7.28, z + 1.32], shade);
      }
}

export const buildSkyline = (out) => buildTower(out, 0);
export const buildDistrict = (out) => buildTower(out, 1);
export const buildStreet = (out) => buildTower(out, 2);
export const buildCloseup = (out) => buildTower(out, 3);
