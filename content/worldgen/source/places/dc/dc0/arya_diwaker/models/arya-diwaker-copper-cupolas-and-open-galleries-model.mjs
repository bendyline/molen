import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  white: { slot: 'wall', graph: 'stone_limestone', roughness: 0.91 },
  plaster: { slot: 'trim', graph: 'concrete_plain', roughness: 0.91 },
  foundation: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.73 },
  copper: { slot: 'roof', graph: 'clay_fired', roughness: 0.87 },
};
const C = {
  white: rgb('d8d9ce'),
  plaster: rgb('d0d3ca'),
  base: rgb('b1aaa0'),
  copper: rgb('b66d4d'),
  trim: rgb('dedbd0'),
  shade: rgb('667475'),
  rib: rgb('c28564'),
};
const g = site.grade;
const at = (p, y) => [p[0], g + y, p[1]];
const oct = (c, r, n = 8, phase = Math.PI / 8) =>
  Array.from({ length: n }, (_, i) => {
    const t = phase + (i * 2 * Math.PI) / n;
    return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
  });
const dome = (out, c, r, profile, n) =>
  lathe(
    out,
    'copper',
    c,
    profile.map(([y, r0]) => [g + y, r * r0, r * r0]),
    n,
    C.copper,
  );

function gallery(out, ring, from, to, detail, frontOnly = false) {
  const p = outwardRing(ring);
  for (const [i, a] of p.entries()) {
    const w = wallFace(a, p[(i + 1) % p.length]);
    if (w.length < 1.36 || (frontOnly && w.normal[0] < -0.45)) continue;
    const bays = Math.max(1, Math.round(w.length / (detail > 1 ? 2.86 : detail ? 4.75 : 18)));
    for (let j = 0; j < bays; j++) {
      const u = ((j + 0.06) * w.length) / bays;
      const width = detail ? 0.123 : 0.177;
      fbox(out, 'white', w, u - width, u + width, g + from, g + to, 0.01, 0.32, C.white);
      if (detail) {
        const a = u + width,
          b = Math.min(w.length, u + w.length / bays - width);
        const span = Math.max(0.18, b - a);
        const spring = Math.min(1.16, span * 0.49);
        const P = (t, rise) => w.P(a + t * span, g + to - rise, 0.055);
        const rim = [
          [0, spring],
          [0.25, spring * 0.47],
          [0.5, 0.085],
          [0.75, spring * 0.47],
          [1, spring],
        ];
        for (const [[x, t], [z, m]] of rim.slice(1).map((q, i) => [rim[i], q]))
          quad4(out, 'plaster', P(x, t), P(z, m), P(z, 0), P(x, 0), C.trim);
        quad4(
          out,
          'plaster',
          w.P(a, g + from + 0.01, 0.055),
          w.P(b, g + from + 0.01, 0.055),
          w.P(b, g + from + 0.36, 0.055),
          w.P(a, g + from + 0.36, 0.055),
          C.trim,
        );
      }
    }
    quad4(
      out,
      'plaster',
      w.P(0, g + to - 0.16, 0.012),
      w.P(w.length, g + to - 0.16, 0.012),
      w.P(w.length, g + to + 0.04, 0.012),
      w.P(0, g + to + 0.04, 0.012),
      C.trim,
    );
    if (detail > 0)
      quad4(
        out,
        'plaster',
        w.P(0, g + from + 0.88, 0.02),
        w.P(w.length, g + from + 0.88, 0.02),
        w.P(w.length, g + from + 1.02, 0.02),
        w.P(0, g + from + 1.02, 0.02),
        C.trim,
      );
    if (detail > 1)
      for (let u = 0.48; u < w.length; u += 0.73)
        fbox(
          out,
          'plaster',
          w,
          u - 0.046,
          Math.min(w.length, u + 0.046),
          g + from + 0.16,
          g + from + 0.88,
          0.016,
          0.087,
          C.trim,
        );
  }
}

function corner(out, wing, detail) {
  const { center, radius: r, height } = wing;
  if (!detail) {
    const lower = oct(center, r, 6);
    extrude(out, 'plaster', lower, g + 4.06, g + 4.37, C.trim);
    gallery(out, lower, 4.37, 10.9, detail);
    dome(
      out,
      center,
      r,
      [
        [10.9, 0.75],
        [12.8, 0.88],
        [14, 0.43],
        [15.2, 0.62],
        [16.5, 0.31],
        [18, 0.41],
        [height, 0.012],
      ],
      6,
    );
    return;
  }
  const ring = oct(center, r),
    upper = oct(center, r * 0.77);
  for (const y of [4.07, 7.43, 11.02])
    extrude(out, 'plaster', y < 10 ? ring : upper, g + y - 0.22, g + y + 0.065, C.trim);
  gallery(out, ring, 4.14, 7.31, detail);
  gallery(out, upper, 7.52, 10.91, detail);
  const top = height;
  dome(
    out,
    center,
    r,
    [
      [10.9, 0.75],
      [11.77, 0.84],
      [12.76, 0.91],
      [13.4, 0.75],
      [13.91, 0.43],
      [14.48, 0.63],
      [15.21, 0.66],
      [15.93, 0.46],
      [16.49, 0.31],
      [17.13, 0.46],
      [18.01, 0.43],
      [18.72, 0.23],
      [19.11, 0.27],
      [19.69, 0.16],
      [20.18, 0.05],
      [top, 0.012],
    ],
    detail > 1 ? 21 : detail ? 14 : 8,
  );
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const { center, radius } = site.dome;
  const ring = outwardRing(site.outline);
  extrude(out, 'foundation', ring, site.foundation, g + 0.59, C.base);
  const core = outwardRing(oct(center, radius * 0.885));
  extrude(out, 'white', core, g + 0.55, g + 11.49, C.white);
  for (const [i, p] of core.entries()) {
    const w = wallFace(p, core[(i + 1) % core.length]);
    for (const [lo, hi] of [
      [0.99, 3.81],
      [5.14, 9.72],
    ]) {
      const a = w.length * 0.15,
        b = w.length * 0.85;
      quad4(
        out,
        'glass',
        w.P(a, g + lo, 0.034),
        w.P(b, g + lo, 0.034),
        w.P(b, g + hi, 0.034),
        w.P(a, g + hi, 0.034),
        C.shade,
      );
    }
  }
  for (const h of detail ? [4.08, 10.87] : [10.87])
    extrude(out, 'plaster', ring, g + h - 0.29, g + h + 0.07, C.trim);
  if (detail) {
    gallery(out, ring, 0.62, 3.73, detail, true);
    gallery(out, ring, 4.16, 10.52, detail, true);
  } else gallery(out, ring, 4.16, 10.52, detail, true);
  const porch = facade(
    site.door,
    site.axis.map((x) => -x),
  );
  for (let i = 0; i < 5; i++)
    fbox(
      out,
      'foundation',
      porch,
      -3.84,
      3.84,
      g - 0.25,
      g + 0.17 + 0.77 * i,
      4.75 - i * 0.67,
      5.27 - i * 0.67,
      C.base,
    );
  for (const wing of site.wings) corner(out, wing, detail);
  const profile = [
    [10.67, 1],
    [11.58, 1.035],
    [12.29, 0.99],
    [14.83, 0.86],
    [17.27, 0.63],
    [18.92, 0.4],
    [19.76, 0.17],
    [20.02, 0.11],
    [20.59, 0.1],
    [21.06, 0.16],
    [21.72, 0.11],
    [22.33, 0.04],
    [22.93, 0.008],
  ];
  dome(out, center, radius, profile, detail > 1 ? 32 : detail ? 18 : 10);
  if (detail) {
    const R = outwardRing(oct(center, radius, 8, 0));
    for (const [i, p] of R.entries()) {
      const q = R[(i + 1) % R.length],
        w = wallFace(p, q);
      const middle = w.length * 0.5;
      tri(
        out,
        'plaster',
        w.P(middle - 1.93, g + 10.95, 0.08),
        w.P(middle + 1.93, g + 10.95, 0.08),
        w.P(middle, g + 13.96, -0.46),
        C.trim,
      );
      if (detail > 1) {
        const b = [0, 1].map((k) => center[k] + ((p[k] + q[k]) * 0.5 - center[k]) * 0.97);
        const tip = [center[0] + (b[0] - center[0]) * 0.54, center[1] + (b[1] - center[1]) * 0.54];
        tri(
          out,
          'copper',
          at(b, 13.44),
          at([b[0] + 0.21, b[1] - 0.12], 13.51),
          at(tip, 17.9),
          C.rib,
        );
      }
    }
  }
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
