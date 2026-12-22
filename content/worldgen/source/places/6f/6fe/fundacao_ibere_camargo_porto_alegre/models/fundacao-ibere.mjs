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
const white = [0.87, 0.858, 0.8];
const warm = [0.76, 0.755, 0.7];
const dull = [0.64, 0.65, 0.61];
const dark = [0.28, 0.32, 0.31];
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
      q(out, 'base', [[b[0], -0.81, b[1]], [a[0], -0.81, a[1]],
        [a[0], 0, a[1]], [b[0], 0, b[1]]], warm);
    }
  }
}

function quarryRetainingWalls(out) {
  for (const wall of site.bankWalls) {
    for (const [i, a] of wall.slice(0, -1).entries()) {
      const b = wall[i + 1];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const distance = Math.hypot(dx, dz);
      const inset = [-(dz / distance) * 0.25, (dx / distance) * 0.25];
      const bottom = ([x, z], offset = [0, 0]) => [x + offset[0], -0.80, z + offset[1]];
      const top = ([x, z, y], offset = [0, 0]) => [x + offset[0], y, z + offset[1]];
      q(out, 'base', [bottom(a, inset), bottom(b, inset), top(b, inset), top(a, inset)], warm);
      q(out, 'base', [bottom(b), bottom(a), top(a), top(b)], warm);
      q(out, 'base', [top(a), top(a, inset), top(b, inset), top(b)], warm);
    }
  }
}

function publicApproach(out) {
  stonePlatform(out, site.outer, [site.courtyard]);
  quarryRetainingWalls(out);
  stonePlatform(out, site.apron);
  const [innerLeft, innerRight, outerRight, outerLeft] = site.approach;
  const lip = ([x, z], y) => [x, y, z];
  const floor = -site.rise;
  q(out, 'base',[lip(outerLeft, floor), lip(outerRight, floor),
    lip(innerRight, 0), lip(innerLeft, 0)], white);
  q(out, 'base',[lip(innerLeft, -0.80), lip(outerLeft, -0.80),
    lip(outerLeft, floor), lip(innerLeft, 0)], warm);
  q(out, 'base',[lip(outerRight, -0.80), lip(innerRight, -0.80),
    lip(innerRight, 0), lip(outerRight, floor)], warm);
}

function mass(out, level) {
  const curve =
    level === 'skyline'
      ? [
          [-17, -13],
          [12.4, -13],
          [15, -7],
          [16.6, 4],
          [11.4, 9],
          [-13, 8],
          [-17, 3],
        ]
      : [
          [-17, -13],
          [12.4, -13],
          [14.05, -10],
          [15.18, -6],
          [16.3, -2],
          [16.7, 2.5],
          [16.1, 5.7],
          [13.7, 8.4],
          [11.4, 9],
          [-13, 8],
          [-17, 3],
        ];
  const ring = (y, k) => [...curve].reverse().map(([x, z]) => [x * k, y, z * k]);
  loft(out, 'wall', [ring(2.35, 1.0), ring(23.2, 1.0), ring(26.35, 0.99)], white);
  block(out, 'base', [-10.85, 0, -8.9], [16.1, 2.37, 2.96], warm);
  block(out, 'glass', [-8.7, 0.06, 2.91], [9.5, 2.40, 3.06], glass);
  block(out, 'glass', [-8.1, 0.05, 3.06], [-4.3, 2.27, 3.12], dark);
  block(out, 'wall', [-16.6, 2.4, 3.2], [13.4, 3.45, 8.5], white);
  block(out, 'roof', [-12.0, 26.31, -12.4], [10.1, 26.57, -0.8], dull);
  for (const [a, b, y0, y1] of [
    [-8.6, -4.6, 10.25, 11.7],
    [5.2, 9.4, 16.2, 18.25],
    [-12.1, -6.6, 21.9, 23.25],
  ]) {
    block(out, 'glass', [a, y0, 8.26], [b, y1, 8.36], glass);
  }
}
function ramp(out, section, width, height, level) {
  const slices = section.map(([x, y, z]) => [
    [x, y, z - width / 2],
    [x, y + height, z - width / 2],
    [x, y + height, z + width / 2],
    [x, y, z + width / 2],
  ]);
  for (let i = 0; i < slices.length - 1; i++) {
    const a = slices[i],
      b = slices[i + 1];
    for (let j = 0; j < 4; j++) {
      const n = (j + 1) % 4;
      q(out, 'wall', [a[j], a[n], b[n], b[j]], j === 3 ? white : warm);
    }
  }
  const e = slices.at(-1);
  q(out, 'wall', [e[0], e[3], e[2], e[1]], white);
  if (level === 'skyline' || level === 'district') return;
  const [a, b, c] = section;
  const between = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const p = between(a, b, 0.32),
    r = between(a, b, 0.55);
  const face = ([x, y, z], dy) => [x, y + dy, z + width / 2 + 0.017];
  q(out, 'glass', [face(p, 0.5), face(r, 0.5), face(r, 1.34), face(p, 1.34)], glass);
}
function build(out, level) {
  publicApproach(out);
  mass(out, level);
  ramp(
    out,
    [
      [-13.3, 6.8, 7.6],
      [-23.0, 7.4, 10.2],
      [-12.4, 9.3, 15.4],
      [4.1, 10.3, 14.4],
      [5.8, 10.3, 7.9],
    ],
    3.1,
    2.75,
    level,
  );
  ramp(
    out,
    [
      [-10.6, 14.2, 7.7],
      [-17.5, 14.3, 14.9],
      [-7.4, 15.6, 19.4],
      [9.8, 17.3, 16.5],
      [12.6, 17.3, 7.9],
    ],
    3.0,
    2.73,
    level,
  );
  ramp(
    out,
    [
      [-12.7, 20.9, 7.3],
      [-21.1, 21.1, 12.25],
      [-13, 22.45, 16.6],
      [4.4, 23.1, 13.4],
      [4.7, 23.1, 8.2],
    ],
    2.8,
    2.54,
    level,
  );
  block(out, 'frame', [-6.23, 0.04, 3.07], [-6.11, 2.33, 3.14], dark);
  if (level === 'master') {
    for (const x of [-8.45, -4.2, 0.48, 5.04, 9.17])
      block(out, 'frame', [x, 0.06, 3.04], [x + 0.045, 2.36, 3.13], dark);
  }
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildStreet = outward((out) => build(out, 'street'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
