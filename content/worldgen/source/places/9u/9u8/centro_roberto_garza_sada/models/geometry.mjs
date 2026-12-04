/** The continuous raised concrete body, two supports and folded public opening. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  seams: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#64777e',
    name: 'Recessed classroom glass',
    roughness: 0.42,
  },
};

const concrete = rgb('c4c2b9');
const concreteLight = rgb('cac8bc');
const concreteDark = rgb('adaba0');
const trim = rgb('9b9e95');
const grey = rgb('7b817c');
const glass = rgb('506367');
const shade = rgb('6f7067');

const heights = [-2.8, 0.18, 8.6, 16.2, 23.8];
const sections = [
  { z: -13.5, left: [-27.0, -27.0, -27.2, -20.6, -9.6], right: [33.4, 33.4, 24.7, 17.0, 9.6] },
  { z: -5.2, left: [-29.4, -29.4, -26.5, -15.3, -7.9], right: [30.8, 30.8, 22.5, 17.2, 11.4] },
  { z: 4.5, left: [-30.7, -30.7, -25.7, -14.5, -4.8], right: [29.5, 29.5, 24.8, 20.2, 13.0] },
  { z: 13.5, left: [-33.6, -33.6, -24.8, -13.4, -1.3], right: [27.5, 27.5, 25.9, 22.3, 14.5] },
];

function face(out, points, tint) {
  quad(out, 'wall', points, normalFor(points[0], points[1], points[2]), tint);
}

function perimeter(out, section, front) {
  const z = section.z;
  for (let i = 1; i < heights.length; i++) {
    const lower = heights[i - 1],
      upper = heights[i];
    const left = [
      [-49.5, lower, z],
      [section.left[i - 1], lower, z],
      [section.left[i], upper, z],
      [-49.5, upper, z],
    ];
    const right = [
      [section.right[i - 1], lower, z],
      [49.5, lower, z],
      [49.5, upper, z],
      [section.right[i], upper, z],
    ];
    face(out, front ? left : left.toReversed(), concreteLight);
    face(out, front ? right : right.toReversed(), concrete);
  }
}

function folds(out, detail) {
  const profiles = detail === 0 ? [sections[0], sections[1], sections[3]] : sections;
  for (let j = 1; j < profiles.length; j++) {
    const tail = profiles[j - 1],
      head = profiles[j];
    for (let i = 1; i < heights.length; i++) {
      const y0 = heights[i - 1],
        y1 = heights[i];
      const left = [
        [tail.left[i - 1], y0, tail.z],
        [head.left[i - 1], y0, head.z],
        [head.left[i], y1, head.z],
        [tail.left[i], y1, tail.z],
      ];
      const right = [
        [head.right[i - 1], y0, head.z],
        [tail.right[i - 1], y0, tail.z],
        [tail.right[i], y1, tail.z],
        [head.right[i], y1, head.z],
      ];
      face(out, left.toReversed(), j % 2 ? concreteDark : concrete);
      face(out, right.toReversed(), j % 2 ? concrete : concreteDark);
    }
  }
  for (const [x, s] of [
    [-49.5, -1],
    [49.5, 1],
  ]) {
    const points = [
      [x, -2.8, 13.5],
      [x, -2.8, -13.5],
      [x, 23.8, -13.5],
      [x, 23.8, 13.5],
    ];
    face(out, s > 0 ? points : points.toReversed(), concrete);
  }
}

function glazing(out, detail) {
  box(out, 'glazing', [-46.2, 6.45, 13.46], [-36.0, 7.78, 13.55], glass);
  box(out, 'glazing', [33.5, 7.02, -13.56], [45.5, 8.49, -13.46], glass);
  if (detail > 1) {
    for (const [z, x0, x1, y0, y1] of [
      [13.58, -46, -36.3, 6.47, 7.76],
      [-13.59, 33.7, 45.2, 7.04, 8.47],
    ]) {
      for (let x = x0; x < x1; x += 2.08) {
        beam(out, 'seams', [x, y0, z], [x, y1, z], 0.054, 0.06, trim);
      }
    }
  }
}

function formwork(out, detail) {
  if (detail === 0) return;
  const zFaces = [-13.53, 13.53];
  const heightSpacing = detail === 1 ? 2.56 : 1.28;
  const widthSpacing = detail === 1 ? 9 : 4.5;
  for (const z of zFaces) {
    for (let y = 24.2; y < 32.39; y += heightSpacing) {
      box(
        out,
        'wall',
        [-49.495, y - 0.018, z - 0.025],
        [49.495, y + 0.018, z + 0.025],
        concreteDark,
      );
    }
    for (let x = -45; x < 49; x += widthSpacing) {
      box(out, 'wall', [x - 0.014, 24.02, z - 0.023], [x + 0.014, 32.36, z + 0.023], concreteDark);
    }
  }
  if (detail < 3) return;
  for (const x of [-44.6, -42.4, -40.2, -38.0, -35.8, 35.8, 38, 40.2, 42.4, 44.6]) {
    for (const z of zFaces) {
      for (const y of [11.3, 13.8, 16.3, 18.8, 21.3]) {
        box(
          out,
          'wall',
          [x - 0.065, y - 0.065, z - 0.025],
          [x + 0.065, y + 0.065, z + 0.025],
          shade,
        );
      }
    }
  }
}

function build(out, detail) {
  const a = sections[0],
    b = sections.at(-1);
  perimeter(out, a, false);
  perimeter(out, b, true);
  folds(out, detail);
  box(out, 'wall', [-49.5, 23.8, -13.5], [49.5, 32.09, 13.5], concreteLight);
  box(out, 'roof', [-49.5, 32.07, -13.5], [49.5, 32.4, 13.5], grey);
  box(out, 'foundation', [-48.8, -2.93, -13.4], [-34.4, -2.53, 13.4], concreteDark);
  box(out, 'foundation', [35.0, -2.93, -13.4], [48.8, -2.53, 13.4], concreteDark);
  box(out, 'foundation', [-35.1, -0.29, -13.85], [35.1, 0.02, 13.85], concreteDark);
  glazing(out, detail);
  formwork(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
