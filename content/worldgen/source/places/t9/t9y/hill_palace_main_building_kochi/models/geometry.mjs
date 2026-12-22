import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { floorPlan, foundation, passage } from './plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  cornice: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.76 },
  inset: { slot: 'window', localRef: 'palette:#56605a', roughness: 0.53 },
};
const displayDatum = 31.47;
/** Where the portico leaves the front of the main block. */
const porchLine = 14.65;
const stone = rgb('9e725a');
const plaster = rgb('e5ddc8');
const white = rgb('efead9');
const terra = rgb('9f5b48');
const hipCap = rgb('794739');
const timber = rgb('644534');
const inset = rgb('59564c');
const redSteps = rgb('9c4a3c');
const darkStripe = rgb('5b4f47');
const outline = foundation.map(([x, z]) => [x, z]);
const signedArea = outline.reduce((n, [x, z], i) => {
  const [a, b] = outline[(i + 1) % outline.length];
  return n + x * b - z * a;
}, 0);
const winding = signedArea > 0 ? 1 : -1;

function baseY(x) {
  if (x < -12) return 1.85;
  if (x < 9) return 1.2;
  if (x < 37) return 0.83;
  if (x < 61) return 0.39;
  if (x < 71) return -0.2;
  return -1.0;
}
function wallY(x) {
  if (x < -12) return 8.34;
  if (x < 9) return 7.58;
  if (x < 37) return 7.08;
  if (x < 61) return 6.7;
  if (x < 71) return 6.09;
  return 5.25;
}
/** Wall tops along one side of the plan: each part's walls end under its own eave. */
function wallTops(p, q) {
  const [west, east] = [Math.min(p[0], q[0]), Math.max(p[0], q[0])];
  const [north, south] = [Math.min(p[1], q[1]), Math.max(p[1], q[1])];
  if (east < -32.2 && north > -2.5 && south < 10.4) return [7.5, 7.5]; // the west bay
  if (west > -9 && east < 4.5 && north > porchLine - 0.01) return [6.07, 6.07]; // the portico
  const tops = [wallY(p[0]), wallY(q[0])];
  if (west > -17.3 && east < -7.4 && north > 1.2) return tops.fill(Math.min(...tops)); // the link
  if (west > -1.5 && south < 2.1) return tops.map((y) => Math.min(y, 7.08)); // the eastern range
  return tops;
}
function frameOf(p, q) {
  const cost = q[0] - p[0],
    sint = q[1] - p[1];
  const length = Math.hypot(cost, sint);
  return { length, nx: (winding * sint) / length, nz: (-winding * cost) / length };
}
function strip(out, slot, p, q, bottom, top, normal, color) {
  quad(
    out,
    slot,
    [
      [p[0], bottom[0], p[1]],
      [q[0], bottom[1], q[1]],
      [q[0], top[1], q[1]],
      [p[0], top[0], p[1]],
    ],
    normal,
    color,
  );
}
function roofHip(out, x0, z0, x1, z1, eave, peak, ridgeLength, across = false) {
  const x = (x0 + x1) / 2,
    z = (z0 + z1) / 2;
  const ring = (a, b, c, d, y) => [
    [a, y, b],
    [a, y, d],
    [c, y, d],
    [c, y, b],
  ];
  const ridge = across
    ? ring(x - 0.078, z - ridgeLength / 2, x + 0.078, z + ridgeLength / 2, peak)
    : ring(x - ridgeLength / 2, z - 0.078, x + ridgeLength / 2, z + 0.078, peak);
  loft(out, 'clay', [ring(x0, z0, x1, z1, eave - 0.12), ring(x0, z0, x1, z1, eave), ridge], terra);
  const a = ridge[0],
    b = ridge[2];
  box(
    out,
    'clay',
    [a[0] - 0.025, peak - 0.052, a[2] - 0.025],
    [b[0] + 0.025, peak + 0.058, b[2] + 0.025],
    hipCap,
  );
}
function wings(out) {
  roofHip(out, -32.9, -11.3, -16.1, 19.55, 8.46, 12.31, 18.05, true);
  roofHip(out, -42.1, -2.72, -30.5, 10.65, 7.62, 10.07, 5.3);
  roofHip(out, -19, 0.95, -6.4, 7.45, 7.7, 8.9, 9.4);
  roofHip(out, -8.75, -16.9, 0.2, 2.5, 7.73, 9.5, 10.4, true);
  roofHip(out, -8.58, 0.85, 9.08, 15.5, 7.73, 10.88, 7.6);
  roofHip(out, -1.84, -21.94, 17.25, 1.1, 7.28, 10.25, 11.18, true);
  roofHip(out, 16.22, -20.7, 32.26, 1.55, 7.12, 9.67, 9.74, true);
  roofHip(out, 31.05, -6.2, 39.65, 1.9, 6.9, 8.26, 3.3);
  roofHip(out, 38.42, -19.6, 56.98, 2.39, 6.81, 9.55, 10.6, true);
  roofHip(out, 55.45, -11.46, 62.56, -4.48, 6.6, 8.26, 3.3);
  roofHip(out, 61.35, -20.7, 73.65, 4.76, 6.26, 9.35, 12.0, true);
  roofHip(out, 69.96, -22.12, 82.77, 8.86, 5.76, 8.81, 14.1, true);
  roofHip(out, 76.98, -11.96, 89.43, 10.61, 5.48, 8.22, 10.3, true);
}
function exteriorWall(out, tier, p, q, bottom, covered) {
  const { length, nx, nz } = frameOf(p, q);
  const normal = [nx, 0, nz];
  const base = [baseY(p[0]), baseY(q[0])];
  const stepEdge =
    (p[1] > 25.7 && q[1] > 25.7) || (Math.max(p[1], q[1]) > 26.5 && Math.min(p[1], q[1]) > 14.6);
  const top = wallTops(p, q);
  if (covered) {
    strip(out, 'wall', p, q, [passage.underside, passage.underside], top, normal, plaster);
    return;
  }
  strip(out, 'base', p, q, bottom, base, normal, stone);
  if (stepEdge) return;
  strip(out, 'wall', p, q, base, top, normal, plaster);
  const face = (a, offset) => [
    p[0] + (q[0] - p[0]) * a + nx * offset,
    p[1] + (q[1] - p[1]) * a + nz * offset,
  ];
  if (tier)
    strip(
      out,
      'cornice',
      face(0, 0.055),
      face(1, 0.055),
      top.map((y) => y - 0.28),
      top,
      normal,
      white,
    );
  if (!tier || length < 3.5) return;
  const n = Math.floor(length / (tier > 1 ? 3.45 : 5.1));
  for (let j = 0; j < n; j++) {
    const t = (j + 1) / (n + 1);
    const u = 0.7 / length;
    const h = base[0] * (1 - t) + base[1] * t;
    for (const y of [h + 0.82, h + 3.74]) {
      if (y + 1.69 > Math.min(...top)) continue;
      strip(
        out,
        'wood',
        face(t - u, 0.057),
        face(t + u, 0.057),
        [y, y],
        [y + 1.69, y + 1.69],
        normal,
        timber,
      );
      strip(
        out,
        'inset',
        face(t - u * 0.75, 0.066),
        face(t + u * 0.75, 0.066),
        [y + 0.13, y + 0.13],
        [y + 1.56, y + 1.56],
        normal,
        inset,
      );
      if (tier > 1) {
        strip(
          out,
          'wood',
          face(t - 0.032 / length, 0.078),
          face(t + 0.032 / length, 0.078),
          [y + 0.12, y + 0.12],
          [y + 1.57, y + 1.57],
          normal,
          timber,
        );
        strip(
          out,
          'cornice',
          face(t - u * 1.15, 0.093),
          face(t + u * 1.15, 0.093),
          [y - 0.12, y - 0.12],
          [y + 0.01, y + 0.01],
          normal,
          white,
        );
      }
    }
  }
}
function façade(out, tier) {
  for (const [i, p] of outline.entries()) {
    const j = (i + 1) % outline.length;
    const q = outline[j];
    const floor = [foundation[i][2] - displayDatum - 0.72, foundation[j][2] - displayDatum - 0.72];
    const dx = q[0] - p[0],
      dz = q[1] - p[1];
    const { minX, maxX, minZ, maxZ } = passage;
    if (
      Math.max(p[0], q[0]) < minX ||
      Math.min(p[0], q[0]) > maxX ||
      Math.max(p[1], q[1]) < minZ ||
      Math.min(p[1], q[1]) > maxZ
    ) {
      const t = (porchLine - p[1]) / dz;
      if (t > 0.01 && t < 0.99 && p[0] > -9 && q[0] < 0) {
        const at = [p[0] + dx * t, porchLine],
          level = floor[0] + (floor[1] - floor[0]) * t;
        exteriorWall(out, tier, p, at, [floor[0], level], false);
        exteriorWall(out, tier, at, q, [level, floor[1]], false);
      } else exteriorWall(out, tier, p, q, floor, false);
      continue;
    }
    const cuts = [
      0,
      1,
      ...[minX, maxX].map((x) => (x - p[0]) / dx).filter((t) => t > 0 && t < 1),
      ...[minZ, maxZ].map((z) => (z - p[1]) / dz).filter((t) => t > 0 && t < 1),
    ].sort((a, b) => a - b);
    const point = (t) => [p[0] + dx * t, p[1] + dz * t];
    const y = (t) => floor[0] + (floor[1] - floor[0]) * t;
    for (let n = 1; n < cuts.length; n++) {
      const a = cuts[n - 1],
        b = cuts[n];
      const [x, z] = point((a + b) / 2);
      exteriorWall(
        out,
        tier,
        point(a),
        point(b),
        [y(a), y(b)],
        x > minX && x < maxX && z > minZ && z < maxZ,
      );
    }
  }
  box(
    out,
    'cornice',
    [passage.minX, passage.underside, -10.49],
    [passage.maxX, passage.underside + 0.27, -4.89],
    white,
  );
  for (const x of [passage.minX, passage.maxX])
    box(out, 'wall', [x - 0.05, -1.3, -10.5], [x + 0.05, passage.underside, -4.87], plaster);
}
function entry(out, tier) {
  const x0 = -7.65,
    x1 = 4.18;
  box(out, 'wall', [x0, 1.15, 14.65], [x1 + 0.2, 7.62, 15.13], plaster);
  box(out, 'wood', [-3.17, 1.3, 15.14], [0.25, 4.53, 15.27], timber);
  for (const x of [-6.38, 2.0]) box(out, 'inset', [x, 2.43, 15.14], [x + 1.37, 4.24, 15.19], inset);
  box(out, 'base', [x0, 1.12, 14.85], [x1, 1.3, 29.1], stone);
  box(out, 'cornice', [x0 - 0.2, 5.57, 14.65], [x1 + 0.11, 6.07, 29.04], white);
  roofHip(out, x0 - 0.04, 14.73, x1 + 0.06, 28.85, 6.18, 7.48, 6.25, true);
  for (const x of [-6.45, -3.48, -0.32, 2.6]) {
    const rings = (y, r) => radialRing(y, r, r, tier === 2 ? 10 : 6, [x, 27.9]);
    loft(
      out,
      'cornice',
      [rings(1.31, 0.29), rings(1.68, 0.235), rings(5.23, 0.183), rings(5.52, 0.268)],
      white,
    );
    if (tier) box(out, 'cornice', [x - 0.35, 1.29, 27.55], [x + 0.35, 1.52, 28.25], white);
  }
  const width = 2.65;
  for (let i = 0; i < 6; i++) {
    const z = 29.06 + i * 0.194;
    const y = 1.3 - i * 0.182;
    box(out, 'base', [-1.09 - width, -0.71, z - 0.04], [-1.09 + width, y, z + 0.194], redSteps);
    if (tier) box(out, 'base', [-1.48, y + 0.005, z], [-0.7, y + 0.017, z + 0.194], darkStripe);
  }
  if (tier) box(out, 'cornice', [-3.37, 4.53, 15.15], [0.45, 4.79, 15.48], white);
}
function cap(out) {
  for (const ring of floorPlan) {
    const parts = earcut(ring.flat());
    for (let i = 0; i < parts.length; i += 3) {
      const coords = parts.slice(i, i + 3).map((n) => ring[n]);
      const points = coords.map(([x, z]) => [x, baseY(x) - 0.019, z]);
      out.addTriangle('base', 'palette:#fff', points, [0, 1, 0], coords, stone);
    }
  }
}
function build(out, tier) {
  cap(out);
  façade(out, tier);
  wings(out);
  entry(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4 });
export const buildCloseup = buildStreet;
