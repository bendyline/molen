/** Original medium-fi exterior based on the State Bank Museum public building record. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.89 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.25 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque period glazing',
    roughness: 0.43,
  },
};
const sandstone = rgb('bf9e82');
const cream = rgb('d2b799');
const antique = rgb('af8c70');
const pink = rgb('c9a68b');
const dark = rgb('514d43');
const gray = rgb('87827b');
const blue = rgb('84979a');
const grayBlue = rgb('708890');
const trim = rgb('817665');

function layer(out, slot, w, d, z, y0, y1, tint) {
  const foot = (y) => chamferedRectangle(0, y, z, w, d, 1.28);
  loft(out, slot, [foot(y0), foot(y1)], tint);
}

function arch(out, place, h, w, y0, reveal) {
  const roof = h - w * 0.33;
  const points = [
    place(-w, y0, 0),
    place(w, y0, 0),
    place(w, y0 + roof, 0),
    place(w * 0.61, y0 + h * 0.97, 0),
    place(0, y0 + h, 0),
    place(-w * 0.61, y0 + h * 0.97, 0),
    place(-w, y0 + roof, 0),
  ];
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    points,
    normalFor(...points.slice(0, 3)),
    ([x, y, z]) => [x + z, y],
    dark,
  );
  if (!reveal) return;
  for (let i = 1; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    beam(out, 'stone', a, b, 0.22, 0.18, cream);
  }
  beam(out, 'metal', place(0, y0 + 0.02, 0.15), place(0, y0 + h - 0.05, 0.15), 0.095, 0.09, trim);
}

function column(out, x, detail) {
  const n = [6, 10, 14, 18][detail];
  const z = 18.25;
  const ring = ([y, r]) => radialRing(y, r, r, n, [x, z]);
  box(out, 'stone', [x - 0.67, 1.02, z - 0.65], [x + 0.67, 1.34, z + 0.65], antique);
  const profile = detail
    ? [
        [1.29, 0.66],
        [1.46, 0.66],
        [1.63, 0.47],
        [5.8, 0.427],
        [9.59, 0.39],
        [9.9, 0.52],
        [10.2, 0.65],
      ]
    : [
        [1.29, 0.66],
        [1.62, 0.47],
        [9.79, 0.4],
        [10.2, 0.65],
      ];
  loft(out, 'stone', profile.map(ring), cream);

  box(out, 'stone', [x - 0.65, 10.12, z - 0.67], [x + 0.65, 10.43, z + 0.67], pink);
}

function pediment(out, detail) {
  layer(out, 'stone', 29.25, 6.67, 16.2, 10.28, 11.42, sandstone);
  layer(out, 'stone', 30.05, 6.93, 16.15, 11.4, 11.77, cream);
  layer(out, 'stone', 30.15, 7.08, 16.19, 11.75, 12.15, pink);
  const L = [-14.9, 12.07, 19.71],
    R = [14.9, 12.07, 19.71],
    peak = [0, 14.59, 19.71];
  out.addTriangle(
    'stone',
    'palette:#ffffff',
    [L, R, peak],
    [0, 0, 1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    antique,
  );
  out.addTriangle(
    'stone',
    'palette:#ffffff',
    [
      R.map((v, i) => (i === 2 ? 11.68 : v)),
      L.map((v, i) => (i === 2 ? 11.68 : v)),
      peak.map((v, i) => (i === 2 ? 11.68 : v)),
    ],
    [0, 0, -1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    antique,
  );
  const ridge = [0, 14.64, 11.68];
  for (const p of [L, R]) {
    beam(out, 'stone', p, peak, 0.35, 0.48, cream);
    const inner = [p[0], p[1], 11.68];
    const side = p === L ? [p, peak, ridge, inner] : [p, inner, ridge, peak];
    out.addConvexPolygon(
      'roof',
      'palette:#ffffff',
      side,
      normalFor(...side.slice(0, 3)),
      ([x, , z]) => [x, z],
      gray,
    );
  }
  if (detail >= 2)
    for (let i = -8; i <= 8; i++) {
      const x = i * 1.55;
      box(out, 'stone', [x - 0.18, 11.36, 19.63], [x + 0.18, 11.8, 19.82], cream);
    }
}

function buildMuseum(out, detail) {
  // The foundation courses continue below the public stair datum into the native depression.
  layer(out, 'stone', 47.97, 35.16, -1.4, -2.5, -0.51, antique);
  box(out, 'stone', [-15.16, -1.14, 12.18], [15.16, -0.09, 22.63], antique);
  layer(out, 'stone', 48.3, 35.5, -1.4, -0.55, 1.48, antique);
  layer(out, 'stone', 46.9, 34.8, -1.36, 1.4, 10.77, sandstone);
  layer(out, 'stone', 47.56, 35.27, -1.36, 10.33, 11.16, cream);
  layer(out, 'stone', 48.02, 35.56, -1.36, 11.13, 11.55, pink);
  layer(out, 'stone', 45.91, 33.43, -1.42, 11.48, 12.46, cream);
  layer(out, 'roof', 44.9, 32.4, -1.42, 12.08, 12.48, gray);
  layer(out, 'glass', 14.8, 7.8, -4.1, 12.39, 12.94, grayBlue);
  const skylight = (y, w, d) => chamferedRectangle(0, y, -4.05, w, d, 0.48);
  loft(
    out,
    'glass',
    [skylight(12.95, 14.52, 7.7), skylight(14.39, 11.3, 4.9), skylight(14.8, 9.4, 3.0)],
    blue,
  );
  if (detail) {
    const r1 = skylight(12.96, 14.61, 7.76);
    const r2 = skylight(14.44, 11.29, 5.0);
    for (let i = 0; i < r1.length; i++) beam(out, 'metal', r1[i], r2[i], 0.11, 0.13, trim);
  }
  const approach = [3, 5, 7, 9][detail];
  for (let i = 0; i < approach; i++) {
    const w = 15.3 - i * 0.19;
    box(
      out,
      'stone',
      [-w, -0.12, 12.13],
      [w, ((i + 1) * 1.46) / approach, 22.75 - i * 0.47],
      i % 3 ? pink : cream,
    );
  }
  pediment(out, detail);
  for (const x of [-12.25, -7.34, -2.44, 2.44, 7.34, 12.25]) column(out, x, detail);
  for (const x of [-19.2, -14.7, -9.8, -5, 0, 5, 9.8, 14.7, 19.2]) {
    if (!detail && Math.abs(x) > 0 && Math.abs(x) < 6) continue;
    arch(
      out,
      (u, y, d) => [x + u, y, 16.08 + d],
      x === 0 ? 6.65 : 4.6,
      x === 0 ? 1.64 : 1.16,
      2.2,
      detail >= 2,
    );
  }
  for (const side of [-1, 1]) {
    const zList = detail ? [-14.9, -10.25, -5.6, -0.95, 3.7, 8.35, 13] : [-10, -3, 4, 11];
    for (const z of zList) {
      arch(out, (u, y, d) => [side * (23.5 + d), y, z - side * u], 5.2, 1.15, 2.87, detail >= 2);
      if (detail)
        box(
          out,
          'stone',
          [side * 23.4 - 0.27, 1.47, z + 2.25],
          [side * 23.4 + 0.27, 10.68, z + 2.55],
          pink,
        );
    }
  }
  if (detail >= 2)
    for (const x of [-17, -11, -5, 0, 5, 11, 17])
      arch(out, (u, y, d) => [x - u, y, -18.81 - d], 4.8, 1.2, 2.54, detail === 3);
}

export const buildSkyline = (out) => buildMuseum(out, 0);
export const buildDistrict = (out) => buildMuseum(out, 1);
export const buildStreet = (out) => buildMuseum(out, 2);
export const buildCloseup = (out) => buildMuseum(out, 3);
