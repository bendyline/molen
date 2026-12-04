/** Pale planes, inclined strata bands and the separate vista toward the canal. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.79 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.83 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6a7d7a',
    name: 'Recessed glazed foyer',
    roughness: 0.49,
  },
};
const pale = rgb('ccc4b4'),
  bright = rgb('d3cbbb'),
  matt = rgb('aaa59a');
const stone = rgb('bfb69f'),
  tar = rgb('878783'),
  shadow = rgb('716f65');
const dark = rgb('51645f'),
  glass = rgb('71847d');

function plane(out, slot, pts, color) {
  quad(out, slot, pts, normalFor(pts[0], pts[1], pts[2]), color);
}

function main(out, detail) {
  const footprint = [
    [-36, -26],
    [-34, 17],
    [-26, 27],
    [-4, 28],
    [18, 26],
    [29, 19],
    [35, 8],
    [32, -26],
  ];
  const rings = [
    [3.7, 0.946, -0.5, 0],
    [7.5, 1, -0.11, 0],
    [13.0, 0.944, 0.3, 0],
    [17.9, 0.886, 0.9, -1.2],
  ].map(([y, f, shift, zs]) => footprint.map(([x, z]) => [x * f + shift, y, z * f + zs]));
  loft(out, 'wall', rings, pale);

  // One clear pale roof plate and an inset observation-level band.
  const top = rings.at(-1),
    raised = top.map(([x, , z]) => [x * 1.023, 18.9, z * 1.016]);
  loft(out, 'roof', [top, raised], tar);
  const lines = [
    [-29, 3.96, 25.7],
    [-7, 5.24, 28.29],
    [17, 5.88, 26.51],
    [28.6, 6.3, 19.8],
  ];
  for (let i = 1; i < lines.length; i++) {
    const a = lines[i - 1],
      b = lines[i];
    beam(out, 'stone', a, b, 0.44, 0.63, bright);
  }
  if (detail === 0) return;
  const divisions = [0, 6, 8, 12][detail];
  for (let k = 1; k < divisions; k++) {
    const x = -26 + (51 * k) / divisions;
    const f = k / divisions;
    const z = 27 + 3.5 * Math.sin(Math.PI * f) - 7 * f;
    beam(
      out,
      'stone',
      [x, 7.0 + f * 0.51, z],
      [x - 1.2, 12.71 + f * 0.58, z - 0.76],
      0.088,
      0.1,
      bright,
    );
  }
  const lowerRear = [
    [-29.8, 8.43, -25.4],
    [29.4, 8.07, -25.615],
    [29.4, 9.2, -25.615],
    [-29.8, 9.83, -25.4],
  ];
  plane(out, 'stone', lowerRear.toReversed(), shadow);
  if (detail >= 2) {
    for (let i = 0; i < detail * 3; i++) {
      const x = -25.2 + 7.2 * i;
      if (x > 26) break;
      box(out, 'glass', [x - 1.19, 9.82, -25.19], [x + 1.19, 11.36, -24.85], dark);
    }
  }
}

function ground(out, detail) {
  box(out, 'base', [-33, -2.5, -25], [33, 0.5, 22], matt);
  box(out, 'wall', [-31.4, 0.44, -24.5], [31.2, 3.82, 16.1], bright);
  box(out, 'glass', [-26.3, 0.58, 15.9], [24.5, 4.22, 20.73], dark);
  box(out, 'glass', [-16.2, 3.42, 21.1], [15.33, 5.14, 24.31], glass);
  box(out, 'wall', [-33.8, 3.72, 16.6], [32.7, 4.38, 21.75], pale);
  box(out, 'stone', [-16.8, 4.83, 23.0], [16.4, 5.38, 27.35], stone);
  for (const x of [-25.7, -15.5, -5.3, 4.9, 15.1, 24.9])
    box(out, 'wall', [x - 0.32, 0.11, 20.6], [x + 0.32, 4.42, 21.35], pale);
  const n = [2, 3, 5, 7][detail];
  for (let i = 0; i < n; i++) {
    const f = i / n;
    box(out, 'base', [-15.4, -0.49, 20.92], [16, 0.43 * f + 0.07, 28.85 - 7.2 * f], stone);
  }
}

function build(out, detail) {
  ground(out, detail);
  main(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
