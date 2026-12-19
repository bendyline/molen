import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  stucco: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  foundation: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  windows: { slot: 'window', graph: 'window_grid', roughness: 0.74 },
  doors: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
};
const C = {
  stucco: rgb('d6cdbb'),
  foundation: rgb('aa9b89'),
  trim: rgb('b8a68e'),
  roof: rgb('b4ac9d'),
  windows: rgb('576166'),
  wood: rgb('534033'),
  bell: rgb('726959'),
};
const g = site.grade;
const ringAt = (c, r, n, s = 1) =>
  Array.from({ length: n }, (_, i) => {
    const t = ((i + 0.5) * 2 * Math.PI) / n;
    return c.map(
      (x, j) => x + site.axis[j] * r * Math.cos(t) + site.cross[j] * r * s * Math.sin(t),
    );
  });
const xyz = ([x, z], h) => [x, g + h, z];
const radius = (r, c) => Math.min(...r.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));

function tower(out, p, detail) {
  const r = radius(p.ring, p.center);
  const size = Math.max(3.35, r * 1.73);
  const base = outwardRing(ringAt(p.center, size * 1.31, 4));
  const belfry = outwardRing(ringAt(p.center, size, 4));
  extrude(out, 'stucco', base, g + 10.19, g + 27.16, C.stucco, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  for (const [i, x] of detail ? base.entries() : []) {
    const f = wallFace(x, base[(i + 1) % base.length]);
    opening(out, f, f.length * 0.5, g + 16.73, 1.82, 5.25, {
      head: 'round',
      glassSlot: 'windows',
      glass: C.windows,
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: detail ? 0.22 : 0,
      sill: false,
    });
  }
  extrude(out, 'trim', base, g + 26.73, g + 27.43, C.trim);
  extrude(out, 'trim', belfry, g + 33.89, g + 34.55, C.trim);
  for (const [i, x] of belfry.entries()) {
    const f = wallFace(x, belfry[(i + 1) % belfry.length]);
    const side = f.length * 0.25;
    for (const [a, b] of [
      [0, side],
      [f.length - side, f.length],
    ])
      fbox(out, 'stucco', f, a, b, g + 27.36, g + 34.08, -0.46, 0.16, C.stucco);
    const mid = f.length * 0.5;
    if (detail)
      for (const u of [side - 0.17, f.length - side + 0.17])
        fbox(out, 'trim', f, u - 0.197, u + 0.197, g + 27.45, g + 33.91, -0.16, 0.31, C.trim);
    const top = [
      [-1.21, 31.65],
      [-0.8, 32.91],
      [0, 33.42],
      [0.8, 32.91],
      [1.21, 31.65],
    ];
    for (let j = 1; j < top.length; j++) {
      const [a, y] = top[j - 1],
        [b, h] = top[j];
      quad4(
        out,
        'trim',
        f.P(mid + a, g + y, 0.183),
        f.P(mid + b, g + h, 0.183),
        f.P(mid + b, g + 34.07, 0.183),
        f.P(mid + a, g + 34.07, 0.183),
        C.trim,
      );
    }
  }
  if (detail)
    lathe(
      out,
      'doors',
      p.center,
      [
        [g + 28.51, 0.69, 0.69],
        [g + 29.38, 0.54, 0.54],
        [g + 30.75, 0.32, 0.32],
      ],
      detail ? 12 : 6,
      C.bell,
    );
  const half = Math.max(2.48, r * 1.39);
  const profile = [
    [34.46, 1.3],
    [35.37, 1.27],
    [36.78, 1.13],
    [39.07, 0.86],
    [41.29, 0.5],
    [41.95, 0.26],
    [42.38, 0.18],
    [43.38, 0.149],
    [43.62, 0.067],
  ];
  lathe(
    out,
    'roof',
    p.center,
    profile.map(([y, k]) => [g + y, half * k, half * k]),
    detail > 1 ? 20 : detail ? 12 : 8,
    C.roof,
  );
  const f = facade(p.center, site.axis);
  fbox(out, 'trim', f, -0.043, 0.043, g + 43.55, g + p.top, -0.052, 0.052, C.trim);
  fbox(out, 'trim', f, -0.42, 0.42, g + 44.16, g + 44.24, -0.045, 0.045, C.trim);
}

function plazaFacade(out, detail) {
  const { front, axis, back } = site;
  const original = facade(
    front,
    axis.map((x) => -x * back),
  );
  const width = Math.hypot(
    site.towers[0].center[0] - site.towers[1].center[0],
    site.towers[0].center[1] - site.towers[1].center[1],
  );
  const faceX = site.outline.reduce((d, p) => {
    const dir = p.map((x, i) => x - front[i]);
    const u = dir.reduce((n, x, i) => n + x * original.along[i], 0);
    const v = dir.reduce((n, x, i) => n + x * original.normal[i], 0);
    return Math.abs(u) < width * 0.58 ? Math.max(d, v) : d;
  }, 0);
  const [x, , z] = original.P(0, 0, faceX - 0.16),
    f = facade([x, z], original.along);
  const d = width * 0.35;
  fbox(out, 'trim', f, -d, d, g + 1.08, g + 18.95, -1.3, 0.41, C.trim);
  if (detail)
    for (const y of [5.65, 10.62, 14.98, 18.9])
      fbox(
        out,
        'trim',
        f,
        -d - 0.172,
        d + 0.172,
        g + y - 0.16,
        g + y + 0.14,
        0.24,
        0.62,
        C.foundation,
      );
  tri(
    out,
    'trim',
    f.P(-d, g + 18.94, 0.41),
    f.P(d, g + 18.94, 0.41),
    f.P(0, g + 23.88, 0.415),
    C.trim,
  );
  const opts = {
    head: 'round',
    d: 0.44,
    frameSlot: 'trim',
    frame: C.stucco,
    frameWidth: detail ? 0.27 : 0,
    frameDepth: 0.18,
    sill: false,
  };
  for (const [u, mul] of [
    [-d * 0.72, 0.64],
    [0, 1],
    [d * 0.72, 0.64],
  ]) {
    opening(out, f, u, g + 1.1, 3.24 * mul, 6.71 * mul, {
      ...opts,
      glassSlot: 'doors',
      glass: C.wood,
    });
    opening(out, f, u, g + 10.94, 1.91 * mul, 3.49 * mul, {
      ...opts,
      glassSlot: 'windows',
      glass: C.windows,
    });
  }
  if (detail)
    for (const u of [-0.87, -0.56, -0.23, 0.23, 0.56, 0.87])
      fbox(out, 'stucco', f, u * d - 0.14, u * d + 0.14, g + 1.3, g + 18.23, 0.43, 0.69, C.stucco);
  for (let i = 0; i < (detail ? 4 : 1); i++)
    fbox(
      out,
      'foundation',
      f,
      -d - 1.31,
      d + 1.31,
      g + 0.16,
      g + 0.27 * (i + 1),
      -1.0,
      2.39 - 0.43 * i,
      C.foundation,
    );
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  if (detail) extrude(out, 'foundation', site.outline, site.foundation, g + 0.79, C.foundation);
  extrude(out, 'stucco', site.outline, detail ? g + 0.72 : site.foundation, g + 9.97, C.stucco, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  for (const part of site.sections) {
    const top = g + part.top - part.rise;
    if (top < g + 10.03) continue;
    extrude(out, 'stucco', part.ring, g + 9.89, top, C.stucco, {
      topSlot: 'roof',
      topColor: C.roof,
    });
    if (part.rise && detail) {
      const r = outwardRing(part.ring),
        peak = xyz(part.center, part.top);
      for (const [i, p] of r.entries())
        tri(
          out,
          'roof',
          xyz(p, part.top - part.rise),
          xyz(r[(i + 1) % r.length], part.top - part.rise),
          peak,
          C.roof,
        );
    }
  }
  for (const p of site.towers) tower(out, p, detail);
  for (const [i, c] of site.chapels.entries()) {
    if (!detail && i % 4 !== 0) continue;
    const r = radius(c.ring, c.center);
    const h = Math.max(1.18, r * 0.63);
    const cap =
      detail > 1
        ? [
            [0, 1],
            [0.21, 0.99],
            [0.57, 0.88],
            [0.85, 0.53],
            [1, 0],
          ]
        : [
            [0, 1],
            [0.62, 0.79],
            [1, 0],
          ];
    lathe(
      out,
      'roof',
      c.center,
      cap.map(([t, k]) => [g + c.base - 0.06 + h * t, r * k, r * k]),
      detail > 1 ? 16 : detail ? 10 : 6,
      C.roof,
    );
  }
  plazaFacade(out, detail);
  if (detail > 1)
    for (const [i, p] of outwardRing(site.outline).entries()) {
      const ring = outwardRing(site.outline),
        w = wallFace(p, ring[(i + 1) % ring.length]);
      if (w.length < 5) continue;
      const n = Math.max(1, Math.floor(w.length / 7.07));
      for (let j = 0; j < n; j++) {
        const u = (w.length * (j + 0.5)) / n;
        opening(out, w, u, g + 5.22, 1.43, 3.17, {
          head: 'round',
          d: 0.048,
          glassSlot: 'windows',
          glass: C.windows,
          frameSlot: 'trim',
          frame: C.trim,
          frameWidth: 0.16,
          frameDepth: 0.16,
          sill: false,
        });
      }
    }
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -10, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -10 });
export const buildStreet = outward((out) => build(out, 2), { grade: -10 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -10 });
export const buildMaster = buildCloseup;
