/** Álvaro Siza's white concrete art museum and enclosed hanging ramps. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.83, metallic: 0 },
  base: { graph: 'concrete_boardformed', slot: 'foundation', roughness: 0.87, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.1 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'sparse gallery glazing',
    slot: 'window',
    roughness: 0.36,
    metallic: 0.06,
  },
};
/** Underside of the platform's edge walls, below the lowest open terrain along the avenue. */
const FOOT = -2.6;
const white = [0.84, 0.825, 0.775];
const stained = [0.61, 0.6, 0.57];
const warm = [0.76, 0.755, 0.7];
const dull = [0.64, 0.65, 0.61];
const dark = [0.05, 0.055, 0.06];
const glass = [0.29, 0.39, 0.4];

function q(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}
function block(out, slot, lo, hi, tint) {
  box(out, slot, lo, hi, tint);
}
function stonePlatform(out, outer, holes = []) {
  const polygon = [outer, ...holes];
  const points = polygon.flat();
  const holeIndices = polygon.slice(0, -1).map((_, i) =>
    polygon.slice(0, i + 1).reduce((count, ring) => count + ring.length, 0),
  );
  const indices = earcut(points.flat(), holeIndices);
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices.slice(i, i + 3).map(index => {
      const [x, z] = points[index];
      return [x, 0, z];
    });
    if (normalFor(...triangle)[1] < 0) triangle.reverse();
    out.addTriangle('base', 'palette:#ffffff', triangle, [0, 1, 0],
      [[0, 0], [1, 0], [0, 1]], warm);
  }
  for (const ring of polygon) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      q(out, 'base', [[b[0], FOOT, b[1]], [a[0], FOOT, a[1]],
        [a[0], 0, a[1]], [b[0], 0, b[1]]], warm);
    }
  }
}

function publicApproach(out) {
  stonePlatform(out, site.outer, [site.courtyard]);
  stonePlatform(out, site.apron);
  const [innerLeft, innerRight, outerRight, outerLeft] = site.approach;
  const lip = ([x, z], y) => [x, y, z];
  const floor = -site.rise;
  q(out, 'base',[lip(outerLeft, floor), lip(outerRight, floor),
    lip(innerRight, 0), lip(innerLeft, 0)], white);
  q(out, 'base',[lip(innerLeft, FOOT), lip(outerLeft, FOOT),
    lip(outerLeft, floor), lip(innerLeft, 0)], warm);
  q(out, 'base',[lip(outerRight, FOOT), lip(innerRight, FOOT),
    lip(innerRight, 0), lip(outerRight, floor)], warm);
}

/** Parapet height above the platform, from the photographs over the mapped plan. */
const TOP = 21.4;
/** The S-shaped wall behind the void: concave beside the corner pier, then swelling to the avenue. */
const curve = [
  [-19.62, -4.9],
  [-15.9, -5.3],
  [-14.3, -4.1],
  [-12.8, -1.6],
  [-11.3, 1.0],
  [-9.3, 3.8],
  [-6.3, 6.3],
  [-2, 8.4],
  [3, 9.9],
  [8.2, 10.69],
];
const straight = [
  [20.5987, 10.68793],
  [18.8553, -10.68793],
  [4.21616, -9.05674],
  [-20.5987, -9.11907],
];
/** Rounds a run of points by cutting its corners once. */
function smooth(points) {
  return points.flatMap((p, i) => {
    if (i === 0 || i === points.length - 1) return [p];
    const mix = (q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    return [mix(points[i - 1], 0.25), mix(points[i + 1], 0.25)];
  });
}

function mass(out, level) {
  const wall =
    level === 'skyline' ? curve.filter((_, i) => i !== 4 && i !== 6) : smooth(curve);
  const ring = [...wall, ...straight];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    q(out, 'wall', [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], TOP, b[1]], [a[0], TOP, a[1]]], white);
  }
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const face = indices.slice(i, i + 3).map((k) => [ring[k][0], TOP, ring[k][1]]);
    if (normalFor(...face)[1] < 0) face.reverse();
    out.addTriangle('wall', 'palette:#ffffff', face, [0, 1, 0], [[0, 0], [1, 0], [0, 1]], white);
  }
  block(out, 'roof', [-7.6, TOP - 0.1, -8], [17.6, TOP + 0.32, 4.6], dull);
}

/** The glazed ground floor under the curved wall, seen from the terrace through the void. */
function entrance(out, level) {
  const [a, b] = [curve[3], curve[5]];
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dz);
  const n = [-dz / length, dx / length];
  // Far enough out to clear the swelling of the wall between its two ends.
  const at = (t, y, off) => [a[0] + dx * t + n[0] * off, y, a[1] + dz * t + n[1] * off];
  const pane = (t0, t1, y0, y1, off, tint) => {
    q(out, 'glass', [at(t0, y0, off), at(t1, y0, off), at(t1, y1, off), at(t0, y1, off)], tint);
  };
  pane(-0.1, 1.05, 0.05, 2.7, 0.5, glass);
  for (const [t, u] of [[-0.1, -0.1], [1.05, 1.05]])
    q(out, 'wall', [at(t, 0, 0.5), at(u, 0, -0.6), at(u, 3.1, -0.6), at(t, 3.1, 0.5)], white);
  q(out, 'wall', [at(-0.1, 2.7, 0.53), at(1.05, 2.7, 0.53), at(1.05, 3.1, 0.53), at(-0.1, 3.1, 0.53)], white);
  q(out, 'wall', [at(-0.1, 3.1, 0.53), at(1.05, 3.1, 0.53), at(1.05, 3.1, -0.6), at(-0.1, 3.1, -0.6)], white);
  if (level === 'skyline' || level === 'district') return;
  for (const t of [0.14, 0.38, 0.62, 0.84]) pane(t, t + 0.012, 0.05, 2.7, 0.55, dark);
}

/** Plan of the ramps: the mapped outer edge and the edge of the mapped void. */
const stations = [
  { outer: [-19.68, -5.2], inner: [-15.72, -5.2] },
  { outer: [-17.78, 3.15], inner: [-15.69, 1.16] },
  { outer: [-11.5, 10.63], inner: [-10.43, 7.42] },
  { outer: [7.4, 10.72], inner: [0.6, 7.62] },
];
function ramp(out, levels, opening, level) {
  const slices = stations.map(({ outer, inner }, i) => {
    const [y0, y1] = levels[i];
    return [
      [outer[0], y0, outer[1]],
      [outer[0], y1, outer[1]],
      [inner[0], y1, inner[1]],
      [inner[0], y0, inner[1]],
    ];
  });
  const tints = [stained, white, stained, warm];
  for (let i = 0; i < slices.length - 1; i++) {
    const [a, b] = [slices[i], slices[i + 1]];
    for (let j = 0; j < 4; j++) {
      const n = (j + 1) % 4;
      // Two triangles: roof and soffit of a rising, narrowing ramp are not flat.
      for (const face of [
        [a[j], b[j], b[n]],
        [a[j], b[n], a[n]],
      ])
        out.addTriangle('wall', 'palette:#ffffff', face, normalFor(...face), [[0, 0], [1, 0], [0, 1]], tints[j]);
    }
  }
  if (!opening || level === 'skyline') return;
  const { span, from, to, drop } = opening;
  const [a, b] = [slices[span], slices[span + 1]];
  const [dx, dz] = [b[0][0] - a[0][0], b[0][2] - a[0][2]];
  const length = Math.hypot(dx, dz);
  const point = (t, d) => [
    a[1][0] + dx * t - (dz / length) * 0.05,
    a[1][1] + (b[1][1] - a[1][1]) * t - d,
    a[1][2] + dz * t + (dx / length) * 0.05,
  ];
  q(out, 'glass', [point(from, drop + 0.5), point(to, drop + 0.5), point(to, drop), point(from, drop)], dark);
}
function build(out, level) {
  publicApproach(out);
  mass(out, level);
  entrance(out, level);
  // Bottom and top at the corner pier, the two mapped bends and the avenue wall.
  ramp(out, [[5.1, 7.9], [3.9, 6.7], [2.7, 5.6], [2.2, 5.1]], { span: 0, from: 0.72, to: 0.86, drop: 0.45 }, level);
  ramp(out, [[6.8, 9.6], [7.9, 10.8], [8.4, 11.3], [8.8, 11.7]], undefined, level);
  ramp(out, [[14.1, 16.8], [14.7, 17.4], [14.1, 16.9], [13.7, 16.5]], { span: 1, from: 0.62, to: 0.76, drop: 0.7 }, level);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildStreet = outward((out) => build(out, 'street'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
