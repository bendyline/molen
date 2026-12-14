/** The photographed Hallmark tower and its own podium beside Ba Son Bridge. */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import plan from './geometry-controls.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.2 },
  trim: { slot: 'trim', graph: 'metal_stainless', metallic: 0.37, roughness: 0.5 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87 },
};
const color = {
  deep: rgb('344a56'),
  upper: rgb('5c7a8a'),
  lower: rgb('445c69'),
  grayGlass: rgb('718993'),
  doorGlass: rgb('8197a1'),
  darkTrim: rgb('394751'),
  steel: rgb('9ea9ab'),
  aluminum: rgb('77898d'),
  warm: rgb('858174'),
  bronze: rgb('caa564'),
  light: rgb('c6c7bf'),
  rooftop: rgb('748080'),
  terrace: rgb('586b4d'),
};

const deck = 17.15;
const upperRim = 118.4;
const faceDepth = ([a, b], t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const point = ([x, z], y) => [x, y, z];
const wrap = (ring, y) => ring.map((p) => point(p, y));
const shell = (out, slot, ring, low, high, tint, cap = false) =>
  loft(out, slot, [wrap(ring, low), wrap(ring, high)], tint, { cap });

function fascia(out, a, b, low, high, tint, inset = 0.05, slot = 'trim') {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dz);
  const shift = [(-dz * inset) / length, (dx * inset) / length];
  const x = [a[0] + shift[0], a[1] + shift[1]];
  const z = [b[0] + shift[0], b[1] + shift[1]];
  const points = [point(x, low), point(z, low), point(z, high), point(x, high)];
  out.addQuad(
    slot,
    'palette:#ffffff',
    points,
    [-dz / length, 0, dx / length],
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    tint,
  );
}

function tower(out, detail) {
  const towerPlan = plan.tower.toReversed();
  shell(out, 'glass', towerPlan, deck - 0.15, 63.2, color.lower);
  shell(out, 'glass', towerPlan, 63.2, upperRim, color.upper);
  shell(out, 'trim', towerPlan, upperRim, 119.1, color.darkTrim);
  // Close the roof behind the perimeter with the two broad volumes defined by the notches.
  box(out, 'roof', [-32.2, 118.9, -25.38], [32.1, 119.16, -0.43], color.rooftop);
  box(out, 'roof', [-19.6, 118.9, -0.46], [29.5, 119.16, 9.62], color.rooftop);
  box(out, 'roof', [-32.1, 118.9, -0.46], [-19.58, 119.16, 8.13], color.rooftop);
  box(out, 'roof', [-10, 119.13, -17.8], [17, 120, 2.6], color.rooftop);
  if (detail > 0) {
    box(out, 'trim', [-26, 119.05, -22], [-17, 119.38, -7], color.aluminum);
    box(out, 'trim', [15.6, 119.05, -23], [25.8, 119.53, -17.9], color.aluminum);
  }
  for (let i = 0; i < towerPlan.length; i++) {
    const a = towerPlan[i];
    const b = towerPlan[(i + 1) % towerPlan.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const bays = Math.max(1, Math.round(length / [10.5, 4.2, 2.95, 2.3][detail]));
    const interval = [4, 2, 1, 1][detail];
    if (length > 7 && length < 12 && a[0] > 25 && Math.abs(a[0] - b[0]) < 0.15) {
      fascia(out, a, b, deck, 118.39, color.grayGlass, 0.07, 'glass');
    }
    for (let k = 0; k <= bays; k++) {
      const position = faceDepth([a, b], Math.min(0.989, Math.max(0.011, k / bays)));
      const thickness = k % 4 === 0 ? 0.2 : 0.115;
      const [x, z] = position;
      box(
        out,
        'trim',
        [x - thickness, deck - 0.16, z - thickness],
        [x + thickness, 119.05, z + thickness],
        color.aluminum,
      );
    }
    for (let floor = interval; floor <= 25; floor += interval) {
      const y = deck + 3.95 * floor;
      fascia(out, a, b, y, y + (detail ? 0.43 : 0.72), color.darkTrim);
    }
    if (detail > 0 && length > 7) {
      for (const floor of [7, 12, 18, 21, 24]) {
        const y = deck + 3.95 * floor;
        fascia(
          out,
          faceDepth([a, b], 0.13),
          faceDepth([a, b], 0.73),
          y - 0.74,
          y - 0.2,
          color.grayGlass,
          0.075,
        );
      }
    }
  }
}

const glyph = {
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  H: [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 0.5, 1, 0.5],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.82, 0.5],
    [0, 0, 1, 0],
  ],
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.23, 0.44, 0.77, 0.44],
  ],
  L: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.39],
    [0.5, 0.39, 1, 1],
    [1, 1, 1, 0],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 0.9, 1],
    [0.9, 1, 0.9, 0.54],
    [0.9, 0.54, 0, 0.54],
    [0.44, 0.54, 1, 0],
  ],
  K: [
    [0, 0, 0, 1],
    [0, 0.46, 1, 1],
    [0, 0.46, 1, 0],
  ],
};

function sign(out, text, position, turn, height, ink) {
  const [x, y, z] = position;
  const letter = height * 0.58;
  let offset = 0;
  for (const key of text) {
    for (const [u0, v0, u1, v1] of glyph[key] ?? []) {
      const before = offset + u0 * letter;
      const after = offset + u1 * letter;
      const pair = turn
        ? [
            [x, y + v0 * height, z - before],
            [x, y + v1 * height, z - after],
          ]
        : [
            [x - before, y + v0 * height, z],
            [x - after, y + v1 * height, z],
          ];
      beam(out, 'trim', ...pair, height * 0.11, height * 0.033, ink);
    }
    offset += letter * 1.4;
  }
}

function podium(out, detail) {
  const ring = plan.podium.toReversed();
  shell(out, 'foundation', ring, -1.48, 1.1, color.warm);
  shell(out, 'glass', ring, 0.13, deck, color.deep);
  shell(out, 'roof', ring, deck, deck + 0.32, color.rooftop, true);
  // The narrow roof terraces sit outside the upper plate along the bridge and street edges.
  box(out, 'roof', [-32.1, deck + 0.29, 11.1], [30.9, deck + 0.4, 14.7], color.terrace);
  box(out, 'roof', [32.6, deck + 0.29, -23.5], [38.1, deck + 0.4, 8.9], color.terrace);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const bays = Math.max(1, Math.round(length / [18, 5.1, 3.8, 2.9][detail]));
    for (let j = 1; j < bays; j++) {
      const [x, z] = faceDepth([a, b], j / bays);
      box(out, 'trim', [x - 0.1, 1.03, z - 0.1], [x + 0.1, deck, z + 0.1], color.steel);
    }
    for (const y of detail > 0 ? [5.75, 10.1, 14.08, 16.94] : [5.75, 16.94]) {
      fascia(out, a, b, y, y + 0.17, color.aluminum);
    }
  }
  // Existing signed road-facing entrance. The public walkway rises slightly on this side.
  const eastSill = 1.96;
  box(out, 'glass', [38.54, eastSill, -13.2], [39.62, 5.92, 5.0], color.grayGlass);
  box(out, 'trim', [38.8, 5.8, -14.6], [42.0, 6.22, 6.25], color.darkTrim);
  box(out, 'foundation', [38.5, -0.02, -14.7], [40.75, eastSill, 6.3], color.light);
  for (const z of [-13.7, 5.45]) {
    box(out, 'wall', [39.85, eastSill - 0.02, z - 0.3], [40.5, 5.85, z + 0.3], color.light);
  }
  // The independent shared drive stays open beneath the inset courtyard lobby overhang.
  box(out, 'glass', [-15, 0.24, -25.77], [22.75, 6.05, -25.19], color.grayGlass);
  box(out, 'trim', [-16.8, 5.93, -29.24], [24.3, 6.47, -25.4], color.darkTrim);
  box(out, 'foundation', [-16.9, -0.33, -27.5], [24.45, 0.21, -25.4], color.light);
  for (const x of [-15.8, -4.2, 10.5, 23.0]) {
    box(out, 'wall', [x - 0.36, 0.15, -28.87], [x + 0.36, 5.94, -28.23], color.warm);
  }
  if (detail > 0) {
    for (const x of [-13.4, -8.2, -3, 2.2, 7.4, 12.6, 17.8, 22.9]) {
      box(out, 'trim', [x - 0.07, 0.23, -25.88], [x + 0.07, 5.87, -25.66], color.aluminum);
      box(out, 'trim', [x - 0.065, 5.81, -29.09], [x + 0.065, 5.94, -25.82], color.steel);
    }
    for (const z of [-11.4, -7.8, -4.1, -0.5, 3.14]) {
      box(out, 'trim', [39.39, eastSill, z - 0.062], [39.7, 5.82, z + 0.062], color.steel);
    }
    for (const x of [-3.3, 7.6]) {
      box(out, 'glass', [x - 1.7, 0.24, -25.92], [x + 1.7, 3.96, -25.74], color.doorGlass);
      for (const jamb of [x - 1.7, x, x + 1.7]) {
        box(
          out,
          'trim',
          [jamb - 0.055, 0.24, -25.97],
          [jamb + 0.055, 3.99, -25.77],
          color.aluminum,
        );
      }
      box(out, 'trim', [x - 1.75, 3.95, -25.97], [x + 1.75, 4.02, -25.77], color.aluminum);
    }
    box(out, 'glass', [39.43, eastSill, -6.97], [39.73, 5.12, -3.11], color.doorGlass);
    for (const z of [-6.97, -5.04, -3.11]) {
      box(out, 'trim', [39.58, eastSill, z - 0.05], [39.77, 5.15, z + 0.05], color.aluminum);
    }
    box(out, 'trim', [39.58, 5.08, -7.02], [39.77, 5.15, -3.06], color.aluminum);
  }
  if (detail > 1) sign(out, 'THE HALLMARK', [8.4, 6.52, -29.25], false, 0.73, color.bronze);
  if (detail > 1) {
    sign(out, 'THE', [32.5, 110.55, -2.4], true, 1.3, color.bronze);
    sign(out, 'HALLMARK', [32.5, 108.95, -2.4], true, 1.18, color.bronze);
  }
}

function build(out, detail) {
  podium(out, detail);
  tower(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
