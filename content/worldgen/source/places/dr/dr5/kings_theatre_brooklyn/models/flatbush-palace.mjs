import {
  beam,
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93, metallic: 0 },
  glazed: { slot: 'wall', graph: 'terracotta_screen', roughness: 0.75, metallic: 0 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.9, metallic: 0.14 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.32 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.06 },
};
const tint = {
  brick: rgb('a9816c'),
  darkBrick: rgb('9e7f73'),
  lime: rgb('d5bda1'),
  warm: rgb('d6aa80'),
  highlights: rgb('ead3b1'),
  roof: rgb('676964'),
  glass: rgb('5a6361'),
  door: rgb('5d4a41'),
  red: rgb('955241'),
  gold: rgb('c9975c'),
};
const ref = 'palette:#ffffff';
function face(out, slot, p, color) {
  const normal = normalFor(...p);
  const uv = p.map(([x, y, z]) => [x + z, y]);
  if (p.length === 3) out.addTriangle(slot, ref, p, normal, uv, color);
  else out.addQuad(slot, ref, p, normal, uv, color);
}
function arch(out, x, y, z, rise, half, band, height, detail) {
  const n = detail ? 12 : 6;
  const point = (t, w, h, zz) => [x + Math.cos(t) * w, y + height + Math.sin(t) * h, zz];
  const center = [x, y + height, z];
  B(out, 'glass', x, y, z - 0.15, 2 * half, height, 0.25, tint.glass);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    face(out, 'glass', [center, point(a, half, rise, z), point(b, half, rise, z)], tint.glass);
    face(
      out,
      'stone',
      [
        point(a, half, rise, z + 0.25),
        point(a, half + band, rise + band, z + 0.25),
        point(b, half + band, rise + band, z + 0.25),
        point(b, half, rise, z + 0.25),
      ],
      i % 2 ? tint.lime : tint.highlights,
    );
  }
  for (const side of [-1, 1])
    B(out, 'stone', x + side * (half + band / 2), y, z, band, height, 0.46, tint.lime);
  if (detail) {
    B(out, 'metal', x, y, z + 0.05, 0.11, height + rise, 0.18, tint.door);
    for (const offset of [height * 0.44, height * 0.78, height]) {
      B(out, 'metal', x, y + offset, z + 0.08, half * 2, 0.12, 0.2, tint.door);
    }
  }
}
function toward(out, material, points, normal, color) {
  const projected = normalFor(...points).reduce(
    (sum, value, index) => sum + value * normal[index],
    0,
  );
  face(out, material, projected > 0 ? points : [...points].reverse(), color);
}

function cap(out, surface, ring, y, color) {
  const indices = triangulate(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((index) => [ring[index][0], y, ring[index][1]]);
    toward(out, surface, points, [0, 1, 0], color);
  }
}

function walls(out, material, ring, low, high, color, stage = false) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 0.003) continue;
    const normal = [(b[1] - a[1]) / length, 0, (a[0] - b[0]) / length];
    const p = (u, y, d = 0) => [
      a[0] + (b[0] - a[0]) * u + normal[0] * d,
      y,
      a[1] + (b[1] - a[1]) * u + normal[2] * d,
    ];
    const panel = (start, end, y0, y1, surface, tint, d = 0) =>
      toward(
        out,
        surface,
        [p(start, y0, d), p(end, y0, d), p(end, y1, d), p(start, y1, d)],
        normal,
        tint,
      );
    panel(0, 1, low, high, material, color);
    if (stage && i === site.loadingEdge) {
      for (const [lo, hi] of [
        [0.12, 0.34],
        [0.43, 0.65],
      ]) {
        panel(lo - 0.012, hi + 0.012, 0.055, 4.25, 'stone', tint.lime, 0.024);
        panel(lo, hi, 0.055, 4.12, 'metal', tint.door, 0.04);
        for (const y of [0.44, 1.02, 1.6, 2.18, 2.76, 3.34, 3.91])
          panel(lo, hi, y, y + 0.035, 'metal', tint.brick, 0.05);
      }
    }
  }
}

function volumes(out) {
  walls(out, 'brick', site.outline, site.foundationY, 1.04, tint.darkBrick);
  for (const [rings, height, color, loading] of [
    [site.auditorium, 22.08, tint.brick, false],
    [site.lobby, 15.59, tint.brick, false],
    [site.stage, 29.568, tint.darkBrick, true],
    [site.services, 11.32, tint.brick, false],
  ]) {
    for (const ring of rings) {
      walls(out, 'brick', ring, 1, height - 0.44, color, loading);
      walls(out, 'stone', ring, height - 0.445, height, tint.lime);
      cap(out, 'roof', ring, height, tint.roof);
    }
  }
}

function facade(out, detail) {
  B(out, 'glazed', -2.4, 0, 45.5, 23.2, 15.4, 0.82, tint.warm);
  B(out, 'glazed', -2.4, 14.8, 45.55, 16.1, 3.62, 1.08, tint.lime);
  B(out, 'stone', -2.4, 18.34, 46, 17.15, 0.54, 1.2, tint.highlights);
  B(out, 'stone', -2.4, 14.58, 45.8, 24, 0.4, 1.2, tint.lime);
  B(out, 'stone', -2.4, 4.97, 46, 23.5, 0.25, 0.94, tint.highlights);
  B(out, 'metal', -2.4, 3.4, 48.38, 22.5, 1.25, 5.75, tint.red);
  B(out, 'stone', -2.4, 3.46, 51.3, 22.46, 0.14, 0.19, tint.gold);
  B(out, 'stone', -2.4, 4.46, 51.3, 22.46, 0.16, 0.18, tint.gold);
  for (const x of [-9.5, -2.4, 4.7]) {
    arch(out, x, 6.32, 46.02, 2.68, 2.37, 0.44, 3.41, detail > 0);
    if (detail) {
      B(out, 'stone', x, 12.39, 46.47, 0.48, 0.76, 0.4, tint.highlights);
      B(out, 'glass', x, 0.039, 46.0, 3.89, 2.9, 0.38, tint.door);
      B(out, 'stone', x, 3.01, 46.27, 4.38, 0.38, 0.5, tint.highlights);
    }
  }
  for (const x of [-13, -6, 1.2, 8.3]) {
    B(out, 'stone', x, 5.15, 46.19, 1.03, 8.65, 0.74, tint.lime);
    if (detail) {
      B(out, 'stone', x, 5.22, 46.42, 1.36, 0.51, 1.0, tint.highlights);
      B(out, 'stone', x, 13.62, 46.42, 1.4, 0.64, 0.98, tint.highlights);
    }
  }
  if (detail) {
    for (const x of [-10, -2.4, 5.2]) {
      B(out, 'stone', x, 15.65, 46.2, 1.2, 1.42, 0.4, tint.lime);
      B(out, 'glazed', x, 15.85, 46.42, 0.82, 0.98, 0.2, tint.warm);
    }
    B(out, 'metal', 8.55, 6.3, 47.9, 0.95, 9.6, 0.81, tint.red);
    beam(out, 'metal', [8.54, 7.3, 46.25], [8.54, 7.3, 48.12], 0.15, 0.16, tint.door);
    beam(out, 'metal', [8.54, 14.6, 46.25], [8.54, 14.6, 48.12], 0.15, 0.16, tint.door);
  }
  if (detail === 2) {
    for (let i = 0; i < 14; i++) {
      const x = -12.3 + i * 1.51;
      B(out, 'stone', x, 14.25, 46.24, 0.34, 0.47, 0.38, tint.highlights);
    }
    for (const x of [-12, -9.82, -6.94, -4.72, -0.12, 2.1, 5.02, 7.1]) {
      B(out, 'metal', x, 0.043, 46.28, 0.09, 2.65, 0.13, tint.door);
    }
    for (let i = 0; i < 25; i++)
      B(out, 'stone', -13 + 0.88 * i, 3.56, 51.41, 0.123, 0.13, 0.064, tint.highlights);
  }
}
function build(out, detail) {
  const { center, z, scale, projection } = site.facade;
  const point = ([x, y, v]) => [center + (x + 2.4) * scale, y, z + (v - 45.78) * projection];
  const normal = ([x, y, z]) => normalize([x / scale, y, z / projection]);
  const fitted = {
    addQuad(slot, material, p, n, uv, color) {
      out.addQuad(slot, material, p.map(point), normal(n), uv, color);
    },
    addTriangle(slot, material, p, n, uv, color) {
      out.addTriangle(slot, material, p.map(point), normal(n), uv, color);
    },
    addConvexPolygon(slot, material, p, n, uv, color) {
      out.addConvexPolygon(slot, material, p.map(point), normal(n), uv, color);
    },
  };
  volumes(out);
  facade(fitted, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
