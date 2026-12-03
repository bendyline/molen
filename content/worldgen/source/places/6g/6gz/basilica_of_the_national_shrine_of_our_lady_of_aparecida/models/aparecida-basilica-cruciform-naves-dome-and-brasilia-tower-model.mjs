import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.73 },
  footing: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
};
const C = {
  brick: rgb('a8806c'),
  trim: rgb('d0c5af'),
  dark: rgb('947464'),
  glass: rgb('5d6768'),
  roof: rgb('8b9290'),
  base: rgb('b0a795'),
  green: rgb('798889'),
};
const g = site.grade;
const p = ([x, z], h) => [x, g + h, z];

function tower(out, detail) {
  const r = outwardRing(site.bell),
    c = site.bellCenter;
  extrude(out, 'brick', r, site.foundation, g + 105.95, C.brick, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  for (const [i, a] of r.entries()) {
    const f = wallFace(a, r[(i + 1) % r.length]),
      l = f.length;
    const count = detail > 1 ? 6 : detail ? 4 : 3;
    for (let j = 0; j < count; j++) {
      const u = (l * (j + 0.5)) / count,
        w = Math.min(1.17, (l / count) * 0.29);
      quad4(
        out,
        'glass',
        f.P(u - w, g + 5.4, 0.035),
        f.P(u + w, g + 5.4, 0.035),
        f.P(u + w, g + 101.2, 0.035),
        f.P(u - w, g + 101.2, 0.035),
        C.glass,
      );
      if (detail)
        fbox(
          out,
          'trim',
          f,
          u - w - 0.16,
          u - w - 0.035,
          g + 4.53,
          g + 101.75,
          0.012,
          0.16,
          C.trim,
        );
    }
    for (const h of [4.34, 60.55, 96.11, 105.05])
      fbox(out, 'trim', f, 0.02, l - 0.02, g + h - 0.19, g + h + 0.28, -0.045, 0.38, C.trim);
  }
  const f = facade(c, site.axis);
  fbox(out, 'trim', f, -0.16, 0.16, g + 105.9, g + 109, -0.163, 0.163, C.trim);
  fbox(out, 'trim', f, -0.73, 0.73, g + 107.54, g + 107.84, -0.124, 0.123, C.trim);
}

function nave(out, part, detail) {
  const { ring, axis, center } = part,
    normal = [-axis[1], axis[0]];
  const x = ring.map((q) => q.reduce((s, v, i) => s + (v - center[i]) * axis[i], 0));
  const z = ring.map((q) => q.reduce((s, v, i) => s + (v - center[i]) * normal[i], 0));
  const width = Math.max(...z) - Math.min(...z),
    length = Math.max(...x) - Math.min(...x);
  if (width < 1.26 || length < 1.3) return;
  const z0 = (Math.max(...z) + Math.min(...z)) * 0.5;
  const P = (u) => center.map((v, i) => v + u * axis[i] + z0 * normal[i]);
  extrude(out, 'brick', ring, detail ? g + 1.77 : site.foundation, g + 35.38, C.brick, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  gableRoof(out, 'roof', P(Math.min(...x)), P(Math.max(...x)), width, g + 35.33, g + 40, C.roof, {
    overhang: detail ? 0.24 : 0.07,
    endSlot: 'brick',
    endColor: C.dark,
  });
  const r = outwardRing(ring);
  for (const [i, a] of r.entries()) {
    const f = wallFace(a, r[(i + 1) % r.length]),
      l = f.length;
    if (l < (detail ? 3.25 : 6.63)) continue;
    const n = Math.max(1, Math.floor(l / [10.4, 9.4, 8.34, 6.18][detail]));
    for (let j = 0; j < n; j++) {
      const u = (l * (j + 0.5)) / n;
      for (const [y, h] of [
        [4.81, 10.32],
        [17.6, 12.33],
      ])
        opening(out, f, u, g + y, Math.min(2.63, (l / n) * 0.54), h, {
          head: detail > 1 ? 'round' : 'flat',
          d: 0.034,
          glassSlot: 'glass',
          glass: C.glass,
          frameSlot: 'trim',
          frame: C.trim,
          frameWidth: detail === 3 || (detail === 2 && y > 10) ? 0.18 : 0,
          frameDepth: 0.16,
          sill: false,
        });
      if (detail)
        fbox(
          out,
          'trim',
          f,
          (l * j) / n + 0.011,
          (l * j) / n + 0.37,
          g + 2.43,
          g + 35.14,
          -0.012,
          0.23,
          C.trim,
        );
    }
  }
}

function dome(out, detail) {
  const c = site.center,
    r = site.dome;
  const radius = Math.min(...r.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1])));
  extrude(out, 'brick', r, g + 1.54, g + 46.56, C.brick);
  const bands = [
    [46.39, 1.014],
    [47.15, 1.014],
    [49.35, 0.98],
    [54.42, 0.923],
    [59.34, 0.78],
    [62.9, 0.57],
    [65.68, 0.33],
    [66.63, 0.091],
    [67.79, 0.083],
    [68.88, 0.061],
    [70, 0.018],
  ];
  const n = detail > 1 ? 40 : detail ? 25 : 11;
  lathe(
    out,
    'roof',
    c,
    bands.map(([y, k]) => [g + y, radius * k, radius * k]),
    n,
    C.green,
  );
  if (!detail) return;
  const ribs = detail > 1 ? 24 : 12;
  for (let j = 0; j < ribs; j++) {
    const t = (j * 2 * Math.PI) / ribs;
    const P = ([y, k], delta) =>
      p(
        [
          c[0] + (radius * k + 0.128) * Math.cos(t + delta),
          c[1] + (radius * k + 0.128) * Math.sin(t + delta),
        ],
        y,
      );
    for (let i = 2; i < 8; i++) {
      const a = P(bands[i - 1], -0.011),
        b = P(bands[i - 1], 0.011),
        d = P(bands[i], -0.011),
        q = P(bands[i], 0.011);
      tri(out, 'trim', a, d, q, C.trim);
      tri(out, 'trim', a, q, b, C.trim);
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  if (detail)
    extrude(out, 'footing', site.outline, site.foundation, g + 1.92, C.base, {
      holes: site.courts,
    });
  for (const p of site.nave) nave(out, p, detail);
  dome(out, detail);
  tower(out, detail);
  if (detail < 2) return;
  const ring = outwardRing(site.outline);
  for (const [i, a] of ring.entries()) {
    const q = ring[(i + 1) % ring.length];
    if (a[1] < 69 || q[1] < 69) continue;
    const f = wallFace(a, q);
    if (f.length < 1.32) continue;
    fbox(out, 'roof', f, 0.01, f.length - 0.011, g + 6.72, g + 7.06, -1.11, 0.21, C.roof);
    const n = Math.max(1, Math.round(f.length / 5.39));
    for (let j = 0; j < n; j++) {
      const u = (f.length * (j + 0.5)) / n;
      fbox(out, 'trim', f, u - 0.23, u + 0.23, g + 1.92, g + 6.81, -0.32, 0.14, C.trim);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
