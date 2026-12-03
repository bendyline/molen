import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_travertine', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  window: { slot: 'window', graph: 'window_punched', roughness: 0.64 },
};
const C = {
  wall: rgb('e6dfcc'),
  stone: rgb('b6a18a'),
  trim: rgb('e5dbca'),
  roof: rgb('52585b'),
  darkRoof: rgb('454c50'),
  window: rgb('53626a'),
};
const g = site.grade;
const pt = (u, v) => site.origin.map((x, i) => x + site.axis[i] * u + site.cross[i] * v);
const [u0, v0, u1, v1] = site.ext;
const center = pt((u0 + u1) * 0.5, (v0 + v1) * 0.5);
const y = (h) => g + h;

function mansard(out, detail) {
  const ring = outwardRing(site.outline);
  const layers = detail
    ? [
        [11.2, 1.015],
        [11.54, 1],
        [14.58, 0.855],
        [15.7, 0.685],
        [16.36, 0.585],
      ]
    : [
        [11.2, 1.01],
        [14.66, 0.86],
        [16.36, 0.585],
      ];
  const row = ([h, s]) =>
    ring.map((p) => [center[0] + (p[0] - center[0]) * s, y(h), center[1] + (p[1] - center[1]) * s]);
  const rows = layers.map(row);
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1],
      b = rows[j];
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length;
      tri(out, 'roof', a[i], a[k], b[k], C.roof);
      tri(out, 'roof', a[i], b[k], b[i], C.roof);
    }
  }
  if (
    !out.addCap(
      'roof',
      'metric:uv',
      rows.at(-1).map(([x, , z]) => [x, z]),
      [],
      () => y(16.36),
      [0, 1, 0],
      (p) => p,
      C.roof,
    )
  )
    throw new Error('Charlottenlund roof inset did not triangulate');
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 3.3) continue;
    fbox(out, 'trim', W, 0, W.length, y(10.86), y(11.25), -0.037, 0.16, C.trim);
    if (!detail) continue;
    const n = Math.max(1, Math.round(W.length / 4.45));
    for (let j = 0; j < n; j++) {
      const u = (W.length * (j + 0.5)) / n;
      for (const [base, H, w] of [
        [0.32, 1.12, 0.8],
        [2.49, 2.35, 1.42],
        [6.12, 2.27, 1.42],
      ]) {
        opening(out, W, u, y(base), w, H, {
          d: 0.034,
          glassSlot: 'window',
          glass: C.window,
          frameSlot: 'trim',
          frame: C.trim,
          frameWidth: 0.145,
          frameDepth: 0.105,
          sill: detail > 1,
        });
      }
      if (detail > 1) {
        const dormer = (u) => W.P(u, y(12.0), -0.56);
        const [x, , z] = dormer(u);
        const D = wallFace(
          [x - W.along[0] * 0.69, z - W.along[1] * 0.69],
          [x + W.along[0] * 0.69, z + W.along[1] * 0.69],
        );
        fbox(out, 'roof', D, 0, D.length, y(11.74), y(14.19), -0.81, 0.021, C.darkRoof);
        opening(out, D, D.length * 0.5, y(12.21), 0.82, 1.04, {
          d: 0.043,
          glassSlot: 'window',
          glass: C.window,
          frameSlot: 'trim',
          frame: C.trim,
          frameWidth: 0.089,
          frameDepth: 0.08,
        });
      }
    }
  }
}

function lantern(out, detail) {
  const center = site.center;
  extrude(out, 'wall', site.crown, y(8.86), y(15.52), C.wall);
  const roof = [
    [15.23, 4.86],
    [16.08, 4.82],
    [17.92, 4.43],
    [19.89, 3.61],
    [21.15, 2.67],
    [22.01, 1.76],
    [22.49, 1.23],
  ];
  const rounded = (table, slot, col, thin = 1) =>
    lathe(
      out,
      slot,
      center,
      table.map(([h, r]) => [y(h), r, r * thin]),
      detail === 0 ? 8 : detail === 1 ? 12 : 20,
      col,
      { capBottom: true },
    );
  rounded(roof, 'roof', C.darkRoof, 0.85);
  rounded(
    [
      [22.31, 1.38],
      [22.61, 1.59],
      [23.25, 1.31],
      [25.25, 1.25],
      [25.43, 1.58],
    ],
    'roof',
    C.roof,
  );
  rounded(
    [
      [25.38, 1.55],
      [26.45, 1.05],
      [27.34, 0.42],
      [28.33, 0.08],
    ],
    'roof',
    C.darkRoof,
  );
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'stone', site.outline, site.foundation, y(1.19), C.stone);
  extrude(out, 'wall', site.outline, y(1.12), y(11.24), C.wall);
  mansard(out, detail);
  lantern(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
