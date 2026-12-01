/** Mapped low outline and folded curtain wall at 22 Bishopsgate. */

import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'Bishopsgate blue-grey insulated curtain wall',
    slot: 'window',
    metallic: 0.21,
    roughness: 0.25,
  },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.31, roughness: 0.53 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.29, roughness: 0.71 },
  grade: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
};
// One near-collinear survey sample is omitted from the twenty-three-edge outline.
const plan = [
  [-38.05, 17.07],
  [-39.03, 6.6],
  [-41.47, 5.77],
  [-42.74, -4.2],
  [-45.05, -5.15],
  [-46.15, -15.77],
  [-34.45, -17.31],
  [-27.39, -14.58],
  [-8.35, -17.59],
  [5.26, -25.72],
  [16.02, -26.94],
  [27.84, -22.68],
  [32.85, -13.5],
  [39.7, -15.26],
  [58.08, 6.18],
  [52.2, 11.04],
  [44.87, 12.24],
  [45.44, 15.44],
  [24.58, 18.05],
  [21.36, 16.9],
  [0.32, 20.17],
  [-3.15, 19.0],
  [-24.78, 21.3],
];
const tint = (v, s) => v.map((x) => x * s);
const glass = [0.28, 0.4, 0.46],
  silver = [0.51, 0.56, 0.57],
  roof = [0.58, 0.61, 0.6],
  pavement = [0.48, 0.5, 0.47];
const base = [
  [0, 1, 1, 0],
  [11.2, 0.973, 0.956, 0],
  [31, 0.963, 0.918, -0.5],
  [106, 0.958, 0.907, -0.7],
  [186, 0.94, 0.898, -0.8],
  [241, 0.919, 0.878, -1.05],
  [265.2, 0.907, 0.863, -1.55],
  [271.3, 0.866, 0.819, -2.7],
  [278.2, 0.836, 0.797, -3.15],
];
const mapPoint = ([x, z], y, sx, sz, dx) => [x * sx + dx, y, z * sz - 0.007 * y];
function edgeRing(y) {
  const index = base.findIndex((a) => a[0] >= y);
  if (index === 0) return plan.map((p) => mapPoint(p, ...base[0]));
  const low = base[index - 1],
    high = base[index],
    t = (y - low[0]) / (high[0] - low[0]);
  return plan.map((p) => mapPoint(p, y, ...low.slice(1).map((v, i) => v + (high[i + 1] - v) * t)));
}
function sides(out, key, a, b, color) {
  for (let i = 0; i < plan.length; i++) {
    const k = (i + 1) % plan.length;
    const p = [a[k], a[i], b[i], b[k]];
    quad(out, key, p, normalFor(...p.slice(0, 3)), typeof color === 'function' ? color(i) : color);
  }
}
function cap(out, key, ring, up, color) {
  const triangles = earcut(
    ring.flatMap(([x, , z]) => [x, z]),
    [],
    2,
  );
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((j) => ring[j]);
    if (normalFor(...points)[1] * up < 0) points.reverse();
    out.addTriangle(
      key,
      'palette:#ffffff',
      points,
      [0, up, 0],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}
function curtain(out, tier) {
  const spacing = [25, 9, 4.1][tier];
  const floors = Array.from(
    { length: Math.floor((263 - 14) / spacing) },
    (_, i) => 14 + i * spacing,
  );
  const levels = [...new Set([...base.map((row) => row[0]), ...floors])].sort((a, b) => a - b);
  const upperFooting = edgeRing(0);
  const lowerFooting = upperFooting.map(([x, , z]) => [x, -3.2, z]);
  sides(out, 'grade', lowerFooting, upperFooting, pavement);
  cap(out, 'grade', lowerFooting, -1, pavement);
  for (let index = 0; index < levels.length - 1; index++) {
    const y = levels[index],
      top = levels[index + 1];
    const a = edgeRing(y),
      b = edgeRing(top);
    const inCrown = y >= 265.2;
    const color = (i) =>
      tint(
        glass,
        (inCrown ? 1.19 : 1) + (i % 4) * 0.025 + (index % 5) * 0.018 - (i === 8 ? 0.09 : 0),
      );
    sides(out, 'glazing', a, b, color);
    if (tier === 0 || top - y < 1) continue;
    const lineY = y + Math.min(0.15, (top - y) * 0.15);
    const lineA = edgeRing(y),
      lineB = edgeRing(lineY);
    for (let i = 0; i < plan.length; i++) {
      const k = (i + 1) % plan.length;
      const edge = [lineA[k], lineA[i], lineB[i], lineB[k]];
      const n = normalFor(...edge.slice(0, 3));
      quad(
        out,
        'trim',
        edge.map((p) => p.map((v, j) => v + (j === 1 ? 0 : 0.045 * n[j]))),
        n,
        tint(silver, i % 2 === 0 ? 0.83 : 0.92),
      );
      if (tier !== 2) continue;
      const count = Math.ceil(Math.hypot(a[i][0] - a[k][0], a[i][2] - a[k][2]) / 4.2);
      const mix = (p, q, t) => p.map((v, j) => v + (q[j] - v) * t + (j === 1 ? 0 : n[j] * 0.068));
      for (let j = 1; j < count; j++) {
        const u = j / count,
          du = 0.045 / Math.hypot(a[i][0] - a[k][0], a[i][2] - a[k][2]);
        const facet = [
          mix(a[k], a[i], u - du),
          mix(a[k], a[i], u + du),
          mix(b[k], b[i], u + du),
          mix(b[k], b[i], u - du),
        ];
        quad(out, 'trim', facet, normalFor(...facet.slice(0, 3)), silver);
      }
    }
  }
  cap(out, 'roof', edgeRing(278.2), 1, roof);
}
function build(out, tier) {
  curtain(out, tier);
  if (tier > 0) {
    box(out, 'trim', [-19.8, 5.25, 20.06], [18.5, 5.65, 24.45], silver);
    box(out, 'grade', [-18.5, 0, 17.4], [17.1, 0.32, 24.55], pavement);
    for (const x of [-17.4, -4.6, 7.7, 17.2])
      box(out, 'trim', [x - 0.15, 0.32, 23.9], [x + 0.15, 5.25, 24.19], silver);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
