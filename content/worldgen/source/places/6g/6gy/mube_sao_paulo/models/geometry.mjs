/** MuBE's concrete portico and exterior courts, registered to the published site plan. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, prism, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  boardform: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.87, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.94, metallic: 0 },
  mosaic: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91, metallic: 0 },
  water: {
    slot: 'foundation',
    localRef: 'palette:#384b4a',
    name: 'dark reflecting basins',
    roughness: 0.2,
    metallic: 0.12,
  },
  shadow: {
    slot: 'window',
    localRef: 'palette:#35423f',
    name: 'recessed gallery entrance',
    roughness: 0.42,
    metallic: 0.12,
  },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.16 },
  trunk: { slot: 'foundation', graph: 'wood_plain', roughness: 0.94, metallic: 0 },
  foliage: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.97, metallic: 0 },
};

const concrete = [0.62, 0.61, 0.57];
const paving = [0.66, 0.65, 0.61];
const pale = [0.75, 0.72, 0.66];
const water = [0.17, 0.23, 0.21];
const shutter = [0.22, 0.24, 0.22];
const metal = [0.29, 0.27, 0.23];
const upper = 8.57;
const stage = 6.19;
const entry = 1.21;

// Each convex panel follows the published 60.81 by 11.99 m canopy registration.
const planPoint = ([u, v]) => [(v - 301) * 0.1449, (451 - u) * 0.1612];
const rectangle = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const upperPanels = [
  [[493, 149], [606, 149], [637, 254], [490, 254]],
  rectangle(580, 254, 637, 365),
  rectangle(311, 365, 639, 532),
  rectangle(311, 532, 571, 544),
  rectangle(590, 532, 638, 544),
];
const entrancePanels = [
  [[348, 149], [394, 149], [414, 160], [456, 228], [351, 228], [340, 196]],
  [[351, 228], [456, 228], [473, 254], [361, 254], [334, 254]],
  [[334, 254], [361, 254], [342, 325], [321, 325], [319, 276]],
  [[311, 325], [361, 325], [361, 359], [311, 359]],
];
const theaterFloor = rectangle(363, 256, 542, 362);
const triangularBasin = [[191, 488], [310, 273], [310, 488]];
const underCanopyBasin = rectangle(396, 120, 579, 145);
const gateWalk = rectangle(346, 110, 394, 149);
const longRamp = rectangle(394, 104, 579, 119);
const rampStairs = rectangle(579, 104, 598, 149);
const europaRamp = rectangle(571, 532, 590, 546);

export const gradeOpenings = [
  ...upperPanels,
  ...entrancePanels,
  theaterFloor,
  rectangle(542, 255, 581, 365),
  triangularBasin,
  underCanopyBasin,
  gateWalk,
  longRamp,
  rampStairs,
  europaRamp,
  [[414, 149], [494, 149], [490, 254], [473, 254]],
].map((polygon) => polygon.map(planPoint));

function solid(out, material, polygon, bottom, top, color) {
  prism(out, material, polygon.map(planPoint), bottom, top, color);
}

function pavingSlope(out, bounds, floorA, floorB, material = 'paving', color = paving) {
  const [a, b, c, d] = bounds.map(planPoint);
  const raised = ([x, z], y) => [x, y, z];
  quad(
    out,
    material,
    [raised(a, floorA), raised(b, floorB), raised(c, floorB), raised(d, floorA)],
    [0, 1, 0],
    color,
  );
  for (const [from, to, low, high] of [[a, b, floorA, floorB], [d, c, floorA, floorB]]) {
    const dx = to[0] - from[0];
    const dz = to[1] - from[1];
    const length = Math.hypot(dx, dz);
    const side = from === a ? 1 : -1;
    quad(out, 'boardform', [raised(from, 0.3), raised(to, 0.3), raised(to, high), raised(from, low)],
      [(-side * dz) / length, 0, (side * dx) / length], concrete);
  }
}

function portico(out) {
  box(out, 'boardform', [-30.4065, 11.55, -5.993], [30.4065, 13.55, 5.993], concrete);
  box(out, 'boardform', [-26.06, 0, -5.52], [-23.92, 11.56, 5.51], concrete);
  box(out, 'boardform', [27.1, 8.25, -5.52], [29.31, 11.56, 5.51], concrete);
}

function courts(out, level) {
  for (const polygon of upperPanels) solid(out, 'paving', polygon, 3.7, upper, paving);
  for (const polygon of entrancePanels) solid(out, 'mosaic', polygon, 0, entry, pale);
  solid(out, 'paving', theaterFloor, 2.3, stage, paving);
  solid(out, 'boardform', rectangle(359, 252, 363, 365), entry, stage + 0.32, concrete);
  solid(out, 'boardform', rectangle(363, 253, 542, 256), entry, stage + 0.15, concrete);
  solid(out, 'boardform', rectangle(363, 362, 580, 365), 2.3, stage + 0.26, concrete);

  const rows = level === 'skyline' ? 3 : 6;
  for (let i = 0; i < rows; i++) {
    const u = 542 + (39 * i) / rows;
    const height = stage + ((upper - stage) * (i + 1)) / rows;
    solid(out, 'paving', rectangle(u, 255, u + 39 / rows, 365), stage - 0.02, height, paving);
  }

  // The Rua Alemanha entrance passes the basin by the pale mosaic ramp and the glazed recess.
  solid(out, 'mosaic', gateWalk, 0, entry, pale);
  pavingSlope(out, longRamp, entry, stage + 0.72, 'mosaic', pale);
  solid(out, 'mosaic', rectangle(579, 104, 598, 119), 4.1, stage + 0.72, pale);
  for (let i = 0; i < 6; i++) {
    const v = 119 + 5 * i;
    const height = stage + 0.72 + ((upper - stage - 0.72) * (i + 1)) / 6;
    solid(out, 'mosaic', rectangle(579, v, 598, v + 5), 4.1, height, pale);
  }
  pavingSlope(out, [[342, 325], [323, 279], [315, 302], [322, 345]], entry, entry - 0.38);
  const entranceCut = [[414, 149], [494, 149], [490, 254], [473, 254]];
  solid(out, 'boardform', entranceCut, entry, stage + 0.12, concrete);
  const [wallStart, wallEnd] = [[414, 149], [473, 254]].map(planPoint);
  const wallLength = Math.hypot(wallEnd[0] - wallStart[0], wallEnd[1] - wallStart[1]);
  const [dx, dz] = wallEnd.map((n, i) => (n - wallStart[i]) / wallLength);
  const opening = (distance, height) => [
    wallStart[0] + distance * dx - 0.075 * dz,
    height,
    wallStart[1] + distance * dz + 0.075 * dx,
  ];
  quad(
    out,
    'shadow',
    [opening(2.6, entry), opening(13.2, entry), opening(13.2, entry + 2.55), opening(2.6, entry + 2.55)],
    [-dz, 0, dx],
    shutter,
  );
  if (level !== 'skyline') {
    for (const d of [2.6, 5.25, 7.9, 10.55, 13.2])
      beam(out, 'rail', opening(d, entry), opening(d, entry + 2.57), 0.066, 0.07, metal);
  }
  // The second entrance opens off Avenida Europa through the upper garden edge.
  solid(out, 'boardform', europaRamp, 5.15, upper - 0.02, concrete);
  pavingSlope(out, [[571, 532], [571, 546], [590, 546], [590, 532]], upper, upper + 0.58);

  solid(out, 'boardform', triangularBasin, 1.9, upper - 0.23, concrete);
  solid(out, 'water', [[194, 486], [309, 279], [309, 486]], upper - 0.22, upper - 0.17, water);
  solid(out, 'boardform', underCanopyBasin, 0.05, entry - 0.3, concrete);
  solid(out, 'water', rectangle(399, 122, 577, 143), entry - 0.29, entry - 0.23, water);

  if (level === 'master') {
    for (const u of [556, 572]) {
      for (const v of [414, 428]) {
        solid(out, 'boardform', rectangle(u, v, u + 11, v + 11), upper, upper + 0.22, concrete);
        solid(out, 'shadow', rectangle(u + 1, v + 1, u + 10, v + 10), upper + 0.221, upper + 0.245, shutter);
      }
    }
  }
}

function mube(out, level) {
  courts(out, level);
  portico(out);
  if (level === 'skyline') return;
  // Broad canopies stay within the two documented beds behind the sculpture court.
  for (const [u, v, h, width] of [[669, 165, 7.1, 3.9], [788, 155, 9.3, 4.7], [809, 232, 7.4, 3.6],
    [670, 386, 7.4, 3.2], [706, 469, 8.8, 4.2], [791, 505, 7.5, 3.3]]) {
    const [x, z] = planPoint([u, v]);
    const ground = 8.3;
    beam(out, 'trunk', [x, ground - 1.1, z], [x, ground + h * 0.79, z], 0.34, 0.35, [0.27, 0.24, 0.19]);
    sphere(out, 'foliage', [x, ground + h * 0.78, z], [width, 2.05, width * 0.91], [0.17, 0.27, 0.13], 7, 4);
    if (level === 'master')
      sphere(out, 'foliage', [x + width * 0.32, ground + h * 0.86, z + 0.8], [width * 0.66, 1.68, width * 0.68], [0.23, 0.34, 0.16], 6, 3);
  }
}

export const buildModel = outward((out) => mube(out, 'master'));
export const buildDistrict = outward((out) => mube(out, 'district'));
export const buildSkyline = outward((out) => mube(out, 'skyline'));
