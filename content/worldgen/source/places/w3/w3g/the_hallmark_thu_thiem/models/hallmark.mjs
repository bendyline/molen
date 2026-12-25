/**
 * The Hallmark and its podium beside Ba Son Bridge. The broad sides are drawn in upright fins and the
 * end walls in dark floor bands, with a pale finned strip in the corner cut: an open photograph of
 * September 2023 shows this on the south and east sides, and the other two repeat it.
 */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import plan from './geometry-controls.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.2 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.08, roughness: 0.55 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87 },
};
const color = {
  podium: rgb('3c5260'),
  finned: rgb('5d7888'),
  spandrel: rgb('566f7e'),
  banded: rgb('5f7d8d'),
  band: rgb('3b505d'),
  notch: rgb('a3bac5'),
  notchLine: rgb('97aeb9'),
  entrance: rgb('718993'),
  doorGlass: rgb('8197a1'),
  darkTrim: rgb('394751'),
  steel: rgb('9ea9ab'),
  fin: rgb('a9b8bf'),
  warm: rgb('858174'),
  bronze: rgb('b98a5c'),
  light: rgb('c6c7bf'),
  coping: rgb('b4bab8'),
  rooftop: rgb('748080'),
  terrace: rgb('586b4d'),
};

const deck = 17.15;
const upperRim = 118.4;
const roofTop = 119.16;
const storey = 3.95;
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

/** What a wall of the tower is: the pale strip in a corner cut, a finned broad side or a banded end. */
function wallKind(a, b) {
  const across = Math.abs(a[0] - b[0]) < Math.abs(a[1] - b[1]);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 4) return 'return';
  if (across && a[0] > 25 && length < 12) return 'notch';
  return across ? 'banded' : 'finned';
}

function tower(out, detail) {
  const ring = plan.tower.toReversed();
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const kind = wallKind(a, b);
    const glass = { return: color.band, notch: color.notch, banded: color.banded };
    fascia(out, a, b, deck - 0.15, upperRim, glass[kind] ?? color.finned, 0, 'glass');
    if (kind === 'return') continue;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const upright = kind !== 'banded';
    // Two meters between fins, as counted on the corner strip; the far levels draw every second or fourth.
    const bays = Math.max(2, Math.round(length / (upright ? [6, 4, 2, 2][detail] : [13, 13, 4, 4][detail])));
    const [width, reach] = detail > 1 ? [0.09, 0.32] : [0.17, 0.36];
    for (let k = 0; k <= bays; k++) {
      const [x, z] = faceDepth([a, b], Math.min(0.995, Math.max(0.005, k / bays)));
      const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
      const [w, d] = upright ? [width, reach] : [0.07, 0.16];
      const [ex, ez] = [Math.abs(ux) * w + Math.abs(uz) * d, Math.abs(uz) * w + Math.abs(ux) * d];
      box(out, 'trim', [x - ex, deck, z - ez], [x + ex, 118.9, z + ez], upright ? color.fin : color.steel);
    }
    const every = upright ? [0, 0, 1, 1][detail] : [2, 1, 1, 1][detail];
    if (!every) continue;
    for (let floor = every; floor <= 25; floor += every) {
      const y = deck + storey * floor;
      if (upright) {
        const line = kind === 'notch' ? color.notchLine : color.spandrel;
        fascia(out, a, b, y, y + 0.7, line, 0.05, 'glass');
      } else fascia(out, a, b, y - 0.3, y + 0.9 * every, color.band, 0.05, 'glass');
    }
  }
  // The roof follows the plan and meets the rim all round.
  shell(out, 'trim', ring, upperRim, roofTop, color.steel);
  const corners = earcut(ring.flat());
  for (let i = 0; i < corners.length; i += 3)
    tri(out, 'roof', ...[2, 1, 0].map((k) => point(ring[corners[i + k]], roofTop)), color.rooftop);
  box(out, 'roof', [-10, 119.13, -17.8], [17, 120, 2.6], color.rooftop);
  if (detail > 0) {
    box(out, 'trim', [-26, 119.05, -22], [-17, 119.38, -7], color.fin);
    box(out, 'trim', [18.6, 119.05, -23], [27.8, 119.53, -17.9], color.fin);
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
      beam(out, 'trim', ...pair, height * 0.17, height * 0.05, ink);
    }
    offset += letter * 1.4;
  }
}

function podium(out, detail) {
  const ring = plan.podium.toReversed();
  shell(out, 'foundation', ring, -1.48, 1.1, color.warm);
  shell(out, 'glass', ring, 1.1, deck, color.podium);
  shell(out, 'roof', ring, deck, deck + 0.32, color.coping, true);
  // The narrow roof terraces sit outside the upper plate along the bridge and street edges.
  box(out, 'roof', [-32.1, deck + 0.29, 11.1], [30.9, deck + 0.4, 14.7], color.terrace);
  box(out, 'roof', [32.6, deck + 0.29, -23.5], [38.1, deck + 0.4, 8.9], color.terrace);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const bays = Math.max(1, Math.round(length / [12, 6, 2, 2][detail]));
    for (let j = 1; j < bays; j++) {
      const [x, z] = faceDepth([a, b], j / bays);
      box(out, 'trim', [x - 0.12, 1.03, z - 0.12], [x + 0.12, deck, z + 0.12], color.steel);
    }
    fascia(out, a, b, 16.1, deck, color.coping, 0.15);
    const [ux, uz] = [((b[0] - a[0]) * 0.15) / length, ((b[1] - a[1]) * 0.15) / length];
    quad4(out, 'trim', point(a, deck), point([a[0] - uz, a[1] + ux], deck), point([b[0] - uz, b[1] + ux], deck), point(b, deck), color.coping);
    if (detail > 0) fascia(out, a, b, 5.75, 6.05, color.darkTrim, 0.05);
  }
  // A generic street entrance. The ground is about 0.7 m above the datum on this side.
  const eastSill = 0.95;
  box(out, 'glass', [38.54, eastSill, -13.2], [39.62, 5.92, 5.0], color.entrance);
  box(out, 'trim', [38.8, 5.8, -14.6], [42.0, 6.22, 6.25], color.darkTrim);
  box(out, 'foundation', [38.5, -0.02, -14.7], [40.75, eastSill, 6.3], color.light);
  for (const z of [-13.7, 5.45]) {
    box(out, 'wall', [39.85, eastSill - 0.02, z - 0.3], [40.5, 5.85, z + 0.3], color.light);
  }
  // A generic lobby canopy faces the mapped drop-off loop in the north court.
  box(out, 'glass', [-15, 0.24, -25.77], [22.75, 6.05, -25.19], color.entrance);
  box(out, 'trim', [-16.8, 5.93, -29.24], [24.3, 6.47, -25.4], color.darkTrim);
  box(out, 'foundation', [-16.9, -0.33, -27.5], [24.45, 0.21, -25.4], color.light);
  for (const x of [-15.8, -4.2, 10.5, 23.0]) {
    box(out, 'wall', [x - 0.36, 0.15, -28.87], [x + 0.36, 5.94, -28.23], color.warm);
  }
  if (detail > 0) {
    for (const x of [-13.4, -8.2, -3, 2.2, 7.4, 12.6, 17.8, 22.9]) {
      box(out, 'trim', [x - 0.07, 0.23, -25.88], [x + 0.07, 5.87, -25.66], color.fin);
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
          color.fin,
        );
      }
      box(out, 'trim', [x - 1.75, 3.95, -25.97], [x + 1.75, 4.02, -25.77], color.fin);
    }
    box(out, 'glass', [39.43, eastSill, -6.97], [39.73, 5.12, -3.11], color.doorGlass);
    for (const z of [-6.97, -5.04, -3.11]) {
      box(out, 'trim', [39.58, eastSill, z - 0.05], [39.77, 5.15, z + 0.05], color.fin);
    }
    box(out, 'trim', [39.58, 5.08, -7.02], [39.77, 5.15, -3.06], color.fin);
  }
  if (detail > 1) {
    sign(out, 'THE', [32.62, 113.6, -2.6], true, 1.2, color.bronze);
    sign(out, 'HALLMARK', [32.62, 110.9, -2.6], true, 1.85, color.bronze);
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
