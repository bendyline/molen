import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  pale: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_travertine', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  paving: { slot: 'foundation', graph: 'stone_marble', roughness: 0.91 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.63 },
  tip: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.74 },
};
const y = site.slab;
const C = {
  walls: rgb('d9ccb5'),
  cream: rgb('e4dcca'),
  roof: rgb('a2aaa7'),
  dark: rgb('7b877f'),
  paving: rgb('bdb2a2'),
  glass: rgb('586b6b'),
  tip: rgb('b7a17b'),
};
function dome(out, center, r, base, rise, detail, main = false) {
  const n = detail === 0 ? 2 : detail === 1 ? 5 : main ? 11 : 7;
  const sides = detail === 0 ? (main ? 12 : 6) : detail === 1 ? (main ? 20 : 10) : main ? 34 : 16;
  const rings = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * 0.5 * i) / n,
      rad = i === n ? 0 : r * Math.cos(a);
    return [base + rise * Math.sin(a), rad, rad];
  });
  lathe(out, 'roof', center, rings, sides, C.roof);
  if (detail && main)
    lathe(
      out,
      'tip',
      center,
      [
        [base + rise - 0.43, 0.23, 0.23],
        [base + rise + 0.14, 0.12, 0.12],
        [base + rise + 0.91, 0, 0],
      ],
      8,
      C.tip,
    );
}
function shaft(out, t, detail) {
  const n = detail === 0 ? 7 : detail === 1 ? 10 : 16,
    r = t.radius,
    h = t.height;
  const shape =
    detail === 0
      ? [
          [0, r],
          [7.1, r],
          [h - 11.3, r * 0.64],
          [h - 10.75, r * 0.78],
          [h, 0],
        ]
      : [
          [0, r],
          [6.3, r],
          [8.04, r * 0.61],
          ...[0.43, 0.55, 0.65].flatMap((f) => [
            [h * f - 0.65, r * 0.59],
            [h * f - 0.18, r * 0.95],
            [h * f + 0.48, r * 0.95],
            [h * f + 0.56, r * 0.6],
          ]),
          [h - 11.3, r * 0.6],
          [h - 10.75, r * 0.88],
        ];
  const base = shape.map(([h, r]) => [y + h, r, r]);
  if (detail) {
    lathe(out, 'pale', t.center, base, n, C.cream, { capTop: false });
    lathe(
      out,
      'roof',
      t.center,
      [
        [y + h - 10.75, r * 0.88, r * 0.88],
        [y + h - 1.3, r * 0.12, r * 0.12],
        [y + h, 0, 0],
      ],
      n,
      C.dark,
    );
  } else lathe(out, 'pale', t.center, base, n, C.cream);
}
function court(out, detail) {
  const ring = outwardRing(site.court).reverse();
  if (!detail) {
    ribbon(out, 'trim', ring, y + 9.8, y + 11.93, C.cream, { offset: 0 });
    return;
  }
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]),
      count = Math.max(1, Math.round(W.length / 5.4));
    openArcade(out, W, {
      bottom: y,
      top: y + 12,
      spring: y + 5.75,
      count,
      openRatio: 0.33,
      depth: 1.46,
      steps: detail >= 2 ? 8 : 4,
      slot: 'pale',
      color: C.cream,
      shallow: detail === 1,
    });
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'pale', site.outline, site.foundation, y, C.walls, {
    holes: [site.court],
    topSlot: 'paving',
    topColor: C.paving,
  });
  extrude(out, 'paving', site.court, y - 0.32, y - 0.12, C.paving);
  extrude(out, 'pale', site.upper, y - 0.012, y + 24.06, C.cream, {
    topSlot: 'roof',
    topColor: C.dark,
  });
  extrude(out, 'pale', site.drum, y + 24.01, y + 36.37, C.walls, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (detail >= 2) {
    const ring = outwardRing(site.upper);
    ribbon(out, 'trim', ring, y + 19.59, y + 20.24, C.cream, { offset: 0.38 });
    ribbon(out, 'trim', ring, y + 23.52, y + 24.17, C.cream, { offset: 0.41 });
    for (const [i, p] of ring.entries()) {
      const W = wallFace(p, ring[(i + 1) % ring.length]);
      const n = Math.round(W.length / 4.83);
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5) * W.length) / n;
        for (const [a, w, h] of [
          [3.49, 1.7, 4.71],
          [12.55, 2.23, 4.2],
        ]) {
          opening(out, W, u, y + a, w, h, {
            d: 0.035,
            glassSlot: 'glass',
            glass: C.glass,
            frameSlot: 'trim',
            frame: C.walls,
            frameWidth: 0.155,
            frameDepth: 0.106,
            sill: detail >= 2,
          });
        }
        if (detail >= 2 && j > 0)
          fbox(out, 'trim', W, u - 2.71, u - 2.2, y + 0.2, y + 19.46, -0.025, 0.29, C.cream);
      }
    }
  }
  for (const d of detail >= 2 ? site.domeTiers : site.domeTiers.slice(0, 8)) {
    const top = y + d.y;
    if (d.r > 4 && detail)
      lathe(
        out,
        'pale',
        d.center,
        [
          [y + 22, d.r, d.r],
          [top, d.r, d.r],
        ],
        detail === 1 ? 10 : 16,
        C.cream,
        { capTop: false },
      );
    dome(out, d.center, d.r, top, d.h, detail);
  }
  dome(out, site.dome, 16, y + 36.37, 17.63, detail, true);
  for (const t of site.minarets) shaft(out, t, detail);
  court(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4, maxTriangles: 64000 });
export const buildMaster = buildCloseup;
