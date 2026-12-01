/** Sinuous retained Broadgate podium, glazed office wings and stepped gardens. */

import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'Broadgate glass facade',
    slot: 'window',
    metallic: 0.25,
    roughness: 0.26,
  },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.24, roughness: 0.59 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.84 },
  planted: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.95 },
};
const neutral = [0.56, 0.53, 0.46],
  green = [0.32, 0.42, 0.26],
  bronze = [0.33, 0.29, 0.24],
  glass = [0.21, 0.28, 0.3];
const tone = (a, f) => a.map((x) => x * f);
const lower = [
  [-46, 53],
  [-52, 43],
  [-47, 22],
  [-42, 15],
  [-37, 11],
  [-36, -5],
  [-41, -11],
  [-40, -24],
  [-18, -25],
  [-8, -29],
  [-5, -87],
  [36, -88],
  [36, 2],
  [29, 10],
  [24, 15],
  [28, 21],
  [30, 30],
  [29, 51],
  [10, 52],
  [-12, 46],
  [-33, 48],
];
const southA = [
  [-40, 48],
  [-49, 43],
  [-43, 25],
  [-37, 17],
  [-26, 16],
  [15, 19],
  [28, 23],
  [28, 47],
  [14, 46],
  [-14, 43],
];
const southB = [
  [-34, 45],
  [-42, 40],
  [-36, 24],
  [-28, 20],
  [13, 22],
  [23, 25],
  [23, 43],
  [3, 42],
  [-16, 39],
];
const southC = [
  [-29, 38],
  [-33, 33],
  [-30, 23],
  [11, 24],
  [19, 27],
  [19, 39],
  [3, 38],
  [-14, 35],
];
const northA = [
  [-29, 14],
  [-35, -10],
  [-34, -21],
  [-16, -22],
  [-9, -30],
  [-4, -86],
  [35, -87],
  [35, 1],
  [26, 8],
  [17, 16],
  [-4, 15],
];
const northB = [
  [-18, 11],
  [-24, -4],
  [-11, -14],
  [0, -20],
  [2, -84],
  [34, -85],
  [34, 2],
  [26, 7],
  [15, 9],
];
const northC = [
  [5, 4],
  [6, -84],
  [33, -85],
  [34, 2],
  [28, 5],
  [21, 6],
];
const atrium = [
  [0, 14],
  [-7, 12],
  [-11, 8],
  [-10, 1],
  [-5, -3],
  [4, -4],
  [10, 0],
  [12, 7],
  [9, 12],
];

function smooth(points, steps) {
  if (steps < 2) return points;
  return points.flatMap((p, i) => {
    const a = points[(i + points.length - 1) % points.length],
      b = points[(i + 1) % points.length];
    const near = p.map((v, j) => v + (a[j] - v) * 0.22),
      far = p.map((v, j) => v + (b[j] - v) * 0.22);
    return Array.from({ length: steps }, (_, k) => {
      const t = k / (steps - 1);
      return near.map((v, j) => v * (1 - t) * (1 - t) + 2 * p[j] * t * (1 - t) + far[j] * t * t);
    });
  });
}
function cap(out, key, ring, y, dir, color) {
  const indices = earcut(ring.flat(), [], 2);
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]);
    if (normalFor(...points)[1] * dir < 0) points.reverse();
    out.addTriangle(
      key,
      'palette:#ffffff',
      points,
      [0, dir, 0],
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}
function volume(out, corners, low, high, tier, { base = false, atrium = false } = {}) {
  const round = [1, 2, 5][tier],
    ring = smooth(corners, round);
  const signed = ring.reduce(
    (v, p, i) => v + p[0] * ring[(i + 1) % ring.length][1] - p[1] * ring[(i + 1) % ring.length][0],
    0,
  );
  const n = Math.max(1, Math.ceil((high - low) / [11, 7.7, 4.0][tier]));
  const bandHeight = base ? 0.51 : 0.21;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const width = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const facing = ([x, z], y) => [x, y, z];
    const panel = (y0, y1) => {
      const points = [facing(b, y0), facing(a, y0), facing(a, y1), facing(b, y1)];
      return signed > 0 ? points : points.reverse();
    };
    if (base) {
      const footing = panel(-1.4, 0);
      quad(out, 'base', footing, normalFor(...footing.slice(0, 3)), neutral);
    }
    const color = tone(
      base ? tone(glass, 0.77) : glass,
      0.93 + 0.032 * (i % 5) + (atrium ? 0.13 : 0),
    );
    for (let k = 0; k < n; k++) {
      const y0 = low + ((high - low) * k) / n,
        y1 = low + ((high - low) * (k + 1)) / n;
      const pts = panel(y0, y1);
      const normal = normalFor(...pts.slice(0, 3));
      quad(out, 'glazing', pts, normal, tone(color, 0.96 + 0.024 * (k % 4)));
      if (tier === 0) continue;
      const band = panel(y1 - bandHeight, y1).map((p) => p.map((v, j) => v + 0.034 * normal[j]));
      quad(out, 'frame', band, normal, bronze);
      const div = Math.ceil(width / (tier === 1 ? 11 : 3.7));
      const offset = base ? 0.11 : 0.074;
      const p = (t, y) => [
        a[0] + (b[0] - a[0]) * t + 0.06 * normal[0],
        y,
        a[1] + (b[1] - a[1]) * t + 0.06 * normal[2],
      ];
      for (let j = 0; j < div; j++) {
        const t = (j + 0.23) / div,
          t1 = Math.min(0.96, t + offset / width);
        if (t1 <= t) continue;
        const face = [p(t1, y0), p(t, y0), p(t, y1), p(t1, y1)];
        if (signed < 0) face.reverse();
        quad(out, 'frame', face, normal, bronze);
      }
    }
  }
  if (base) cap(out, 'base', ring, -1.4, -1, neutral);
  cap(out, atrium ? 'glazing' : 'base', ring, high, 1, atrium ? tone(glass, 1.25) : neutral);
}
function planters(out, y, groves, tier) {
  for (const [x, z, w, depth] of groves) {
    box(out, 'base', [x, y, z], [x + w, y + 0.3, z + depth], tone(neutral, 1.03));
    box(
      out,
      'planted',
      [x + 0.23, y + 0.3, z + 0.2],
      [x + w - 0.27, y + 0.85, z + depth - 0.2],
      green,
    );
    if (tier <= 1) continue;
    const n = Math.floor(w / 3.1);
    for (let i = 0; i < n; i++) {
      const px = x + 0.7 + 3.1 * i;
      box(
        out,
        'planted',
        [px, y + 0.79, z + 0.43],
        [px + 1.62, y + 1.29 + 0.2 * (i % 3), z + depth - 0.52],
        tone(green, 0.9 + 0.14 * (i % 3)),
      );
    }
  }
}
function build(out, tier) {
  volume(out, lower, 0, 10.1, tier, { base: true });
  volume(out, lower, 10.1, 28.6, tier);
  volume(out, southA, 28.6, 35, tier);
  volume(out, southB, 35, 47, tier);
  volume(out, southC, 47, 53, tier);
  volume(out, northA, 28.6, 35, tier);
  volume(out, northB, 35, 50, tier);
  volume(out, northC, 50, 53, tier);
  volume(out, atrium, 28.6, 44, tier, { atrium: true });
  const s =
    tier === 0
      ? []
      : [
          [-37, 44, 11, 1.7],
          [-16, 44, 19, 1.7],
          [14, 44, 10, 1.5],
        ];
  planters(out, 35, s, tier);
  planters(
    out,
    47,
    [
      [-32, 39, 10, 2],
      [-11, 40.1, 12, 1.4],
      [3, 40.7, 10, 1.2],
    ],
    tier,
  );
  if (tier > 0)
    planters(
      out,
      35,
      [
        [-25, 4, 6, 1.9],
        [-27, -13, 7, 2.9],
        [-22, -19, 9, 1.8],
      ],
      tier,
    );
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
