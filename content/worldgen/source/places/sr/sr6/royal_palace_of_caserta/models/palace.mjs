import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const { outline, courts, bounds, courtBounds, east, south } = JSON.parse(
  readFileSync(new URL('../caserta-layout.json', import.meta.url)),
);
const palest = rgb('e8e2d1'),
  body = rgb('e1cbb4'),
  footing = rgb('c1c3be'),
  sill = rgb('e4dbca');
const roof = rgb('bf9479'),
  hipRoof = rgb('b98367'),
  glass = rgb('646769'),
  shade = rgb('a3a09a');
const material = 'palette:#ffffff';
export const surfaces = {
  body: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  base: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  glazing: { slot: 'window', graph: 'window_punched', roughness: 0.52 },
};
const rings = [outline, ...courts].map((ring) => ring.slice(0, -1));
const modelPoints = rings.flat(),
  holes = rings
    .slice(1)
    .map((_, i) => rings.slice(0, i + 1).reduce((count, ring) => count + ring.length, 0));
const cap = earcut(modelPoints.flat(), holes);
const eave = 33.8;
const southAxis = 0.78;
const rotate = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
function face(out, slot, points, color) {
  const mapped = points.map(rotate),
    method = mapped.length === 3 ? 'addTriangle' : 'addQuad';
  out[method](slot, material, mapped, normalFor(...mapped), [], color);
}
function upper(out, slot, points, color) {
  if (normalFor(...points)[1] < 0) points.reverse();
  face(out, slot, points, color);
}

function wall(out, a, b, tier, court) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 0.04) return;
  const dx = (b[0] - a[0]) / length,
    dz = (b[1] - a[1]) / length;
  const at = (u, y, n = 0) => [a[0] + u * dx + n * dz, y, a[1] + u * dz - n * dx];
  const panel = (lo, hi, y0, y1, d, slot, color) =>
    face(out, slot, [at(lo, y0, d), at(lo, y1, d), at(hi, y1, d), at(hi, y0, d)], color);
  const molding = (lo, hi, y0, y1, offset, color = sill) => {
    panel(lo, hi, y0, y1, offset, 'trim', color);
    if (tier >= 2)
      upper(out, 'trim', [at(lo, y1), at(lo, y1, offset), at(hi, y1, offset), at(hi, y1)], color);
  };
  const xmin = Math.min(a[0], b[0]),
    xmax = Math.max(a[0], b[0]);
  const crossesAxis = Math.abs(dx) > 0.998 && length > 5;
  const portalXs = court ? [] : a[1] > 88 ? [-49.8, 1.0, 51.0] : a[1] < -88 ? [1.0] : [];
  const radius = 2.65;
  const portals = (crossesAxis ? portalXs : [])
    .filter((x) => x > xmin - radius && x < xmax + radius)
    .map((x) => (x - a[0]) / dx)
    .sort((u, v) => u - v);
  let start = 0;
  for (const center of portals) {
    const spring = 3.9,
      rise = 2.3,
      left = Math.max(0, center - radius),
      right = Math.min(length, center + radius);
    if (left > start + 0.005) panel(start, left, -8.6, 9.55, 0, 'base', footing);
    const count = [4, 6, 10, 14][tier];
    for (let i = 0; i < count; i++) {
      const u = left + ((right - left) * i) / count,
        v = left + ((right - left) * (i + 1)) / count;
      const arch = (l) => spring + rise * Math.sqrt(Math.max(0, 1 - ((l - center) / radius) ** 2));
      const y0 = arch(u),
        y1 = arch(v);
      face(out, 'base', [at(u, y0), at(u, 9.55), at(v, 9.55), at(v, y1)], footing);
      face(out, 'base', [at(u, y0), at(v, y1), at(v, y1, -2.2), at(u, y0, -2.2)], shade);
      if (tier >= 2)
        face(
          out,
          'trim',
          [at(u, y0, 0.04), at(u, y0 + 0.25, 0.04), at(v, y1 + 0.25, 0.04), at(v, y1, 0.04)],
          palest,
        );
    }
    for (const sign of [-1, 1]) {
      const u = center + sign * radius;
      if (u < 0 || u > length) continue;
      const points = [at(u, -8.6), at(u, -8.6, -2.2), at(u, spring, -2.2), at(u, spring)];
      face(out, 'base', sign > 0 ? points : points.reverse(), shade);
    }
    start = right;
  }
  if (length > start + 0.005) panel(start, length, -8.6, 9.55, 0, 'base', footing);
  panel(0, length, 9.55, eave, 0, 'body', body);
  for (const [y0, y1, d] of [
    [9.49, 9.81, 0.38],
    [19.78, 20.02, 0.22],
    [30.21, 30.52, 0.4],
    [33.31, 33.82, 0.63],
  ])
    if (tier || y0 === 9.49 || y0 === 33.31) molding(0, length, y0, y1, d, palest);
  if (!tier || length < 1.8) return;
  const count = Math.max(1, Math.round(length / [0, 8.1, 5.93, 4.55][tier])),
    bay = length / count;
  for (let i = 0; i < count; i++) {
    const c = bay * (i + 0.5),
      half = Math.min(1.06, bay * 0.24);
    const levels =
      tier === 1
        ? [
            [13.1, 17.2],
            [24.7, 28.25],
          ]
        : [
            [3.2, 5.4],
            [12.57, 17.11],
            [21.18, 24.26],
            [26.02, 29.56],
          ];
    for (const [y0, y1] of levels) {
      if (y0 < 9 && portals.some((x) => Math.abs(x - c) < 3.8)) continue;
      panel(c - half, c + half, y0, y1, 0.039, 'glazing', glass);
      if (tier === 3) {
        for (const [l, r] of [
          [c - half - 0.16, c - half],
          [c + half, c + half + 0.16],
        ])
          molding(l, r, y0 - 0.055, y1 + 0.095, 0.12);
        molding(c - half - 0.15, c + half + 0.15, y1, y1 + 0.17, 0.14);
        const division = y0 + (y1 - y0) * 0.58;
        panel(c - 0.029, c + 0.029, y0, y1, 0.045, 'trim', sill);
        panel(c - half, c + half, division - 0.021, division + 0.021, 0.045, 'trim', sill);
      }
      if (tier >= 2) molding(c - half - 0.2, c + half + 0.2, y0 - 0.2, y0, 0.14);
    }
    if (!court && tier >= 2 && i > 0) {
      const p = i * bay;
      molding(p - 0.18, p + 0.18, 10.12, 30.15, 0.35, palest);
      molding(p - 0.36, p + 0.36, 10.06, 10.5, 0.42);
      molding(p - 0.33, p + 0.33, 29.7, 30.19, 0.42, palest);
    }
  }
}

function hip(out, x0, x1, z0, z1, y, ridge, color, outset) {
  const dx = Math.min((x1 - x0) * 0.44, outset),
    dz = Math.min((z1 - z0) * 0.46, outset);
  const a = [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    b = [
      [x0 + dx, ridge, z0 + dz],
      [x1 - dx, ridge, z0 + dz],
      [x1 - dx, ridge, z1 - dz],
      [x0 + dx, ridge, z1 - dz],
    ];
  for (let i = 0; i < 4; i++)
    upper(out, 'roof', [a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], color);
  upper(out, 'roof', b, color);
}

function principalFront(out, tier) {
  const z = bounds[3] + 0.14;
  const panel = (x0, x1, y0, y1, depth, tint) =>
    face(
      out,
      'trim',
      [
        [x0, y0, z + depth],
        [x1, y0, z + depth],
        [x1, y1, z + depth],
        [x0, y1, z + depth],
      ],
      tint,
    );
  const pediment = [
    [-11.8, 34, z],
    [1.1, 39.1, z],
    [13.4, 34, z],
  ];
  face(out, 'trim', pediment.reverse(), palest);
  if (!tier) return;
  const field = [
    [-10.7, 34.58, z + 0.035],
    [1.1, 38.53, z + 0.035],
    [12.3, 34.58, z + 0.035],
  ];
  face(out, 'trim', field.reverse(), body);
  const pavilions = [
    [-117, -93.3],
    [southAxis - 11.1, southAxis + 11.1],
    [94.1, 118.5],
  ];
  for (const [l, r] of pavilions) {
    panel(l, r, 9.77, 10.38, 0.43, palest);
    panel(l, r, 29.95, 30.47, 0.52, palest);
    for (let i = 0; i < 4; i++) {
      const x = l + 0.6 + ((r - l - 1.2) * i) / 3;
      panel(x - 0.41, x + 0.41, 10.38, 29.95, 0.5, palest);
      panel(x - 0.61, x + 0.61, 10.37, 10.98, 0.57, sill);
      panel(x - 0.59, x + 0.59, 29.45, 30.1, 0.56, sill);
    }
  }
  if (tier >= 2) {
    for (const center of [-49.8, southAxis, 51]) {
      const w = center === southAxis ? 3.48 : 3.13;
      for (const side of [-1, 1]) {
        const x = center + side * w;
        panel(x - 0.26, x + 0.26, -1.3, 4.47, 0.43, footing);
        panel(x - 0.42, x + 0.42, 3.96, 4.55, 0.48, palest);
      }
    }
  }
}

function build(out, tier) {
  const area = (ring) =>
    ring.reduce((sum, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return sum + x * v - u * z;
    }, 0);
  rings.forEach((ring, i) => {
    // Wall normals point out of the palace and into the four independent open courts.
    const points = area(ring) > 0 === (i === 0) ? ring : [...ring].reverse();
    for (let j = 0; j < points.length; j++)
      wall(out, points[j], points[(j + 1) % points.length], tier, i > 0);
  });
  for (let i = 0; i < cap.length; i += 3)
    upper(
      out,
      'roof',
      cap.slice(i, i + 3).map((j) => [modelPoints[j][0], eave - 0.07, modelPoints[j][1]]),
      roof,
    );
  const n = Math.min(...courtBounds.map((p) => p[1])),
    s = Math.max(...courtBounds.map((p) => p[3]));
  const west = Math.min(...courtBounds.map((p) => p[0])),
    eastmost = Math.max(...courtBounds.map((p) => p[2]));
  hip(out, -114.4, 114.2, -89.9, n - 0.38, eave, 41.1, roof, 10.6);
  hip(out, -119, 120, s + 0.35, 92.0, eave, 41.9, hipRoof, 10.7);
  hip(out, -114.5, west - 0.44, n - 0.35, s + 0.31, eave, 41.2, roof, 10.6);
  hip(out, eastmost + 0.44, 114.6, n - 0.35, s + 0.31, eave, 41.2, roof, 10.6);
  hip(out, -12.4, 13.7, n - 0.72, s + 0.64, eave, 41.65, hipRoof, 10.6);
  hip(out, west + 0.6, eastmost - 0.8, -11.78, 14.85, eave, 40.95, roof, 10.2);
  principalFront(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
