/** Lalbagh's pale Italianate wings and carved projecting portico. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
  pale: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  glass: {
    slot: 'window',
    localRef: 'palette:#515d58',
    name: 'Dark palace window bays',
    roughness: 0.45,
  },
};
const ivory = rgb('dbcfb3'),
  cream = rgb('e1d5bd'),
  taupe = rgb('c0ad90');
const stone = rgb('a89b83'),
  glass = rgb('4e5b54'),
  roof = rgb('8b8580');
const shadow = rgb('8e8778'),
  trim = rgb('bda889');

function B(out, slot, x0, x1, z0, z1, y0, y1, c) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], c);
}

function hip(out, cx, cz, w, d, eave, ridge) {
  loft(
    out,
    'roof',
    [
      chamferedRectangle(cx, eave, cz, w, d, 0.18),
      chamferedRectangle(cx, ridge, cz, w * 0.72, d * 0.21, 0.15),
    ],
    roof,
  );
}

function pane(out, plane, u, y, w, h, arch, detail) {
  const n = [4, 6, 8, 10][detail],
    r = w / 2;
  const round = (r, up) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (i * Math.PI) / n;
      return [u + r * Math.cos(a), y + h - w / 2 + up * Math.sin(a)];
    });
  const shape = (r, bottom, up) =>
    arch
      ? [[u - r, y - bottom], [u + r, y - bottom], ...round(r, up)]
      : [
          [u - r, y - bottom],
          [u + r, y - bottom],
          [u + r, y + h + up],
          [u - r, y + h + up],
        ];
  const cap = (r, bottom, up, d, slot, col) => {
    const points = shape(r, bottom, up).map(([x, v]) => plane(x, v, d));
    out.addConvexPolygon(
      slot,
      'palette:#ffffff',
      points,
      normalFor(...points),
      (p) => [p[0] + p[2], p[1]],
      col,
    );
  };
  cap(r, 0, arch ? r : 0, 0.042, 'glass', glass);
  if (detail === 0) return;
  cap(r + 0.11, 0.135, arch ? r + 0.12 : 0.1, 0.027, 'pale', taupe);
  beam(
    out,
    'pale',
    plane(u - r - 0.17, y - 0.085, 0.108),
    plane(u + r + 0.17, y - 0.085, 0.108),
    0.16,
    0.17,
    cream,
  );
  if (detail > 1) {
    beam(out, 'iron', plane(u, y, 0.095), plane(u, y + h - 0.09, 0.095), 0.056, 0.064, shadow);
    beam(
      out,
      'iron',
      plane(u - r, y + h * 0.53, 0.087),
      plane(u + r, y + h * 0.53, 0.087),
      0.062,
      0.065,
      shadow,
    );
  }
}

function volume(out, detail) {
  B(out, 'base', -32.2, 32.2, -19.6, 18.02, -0.53, 0.57, stone);
  B(out, 'wall', -31.4, 31.4, -18.92, 17.08, 0.48, 13.32, ivory);
  B(out, 'pale', -31.75, 31.75, -19.12, 17.37, 6.65, 6.98, cream);
  B(out, 'pale', -31.92, 31.92, -19.35, 17.47, 12.97, 13.58, cream);
  B(out, 'wall', -31.55, 31.55, -19.08, 17.27, 13.55, 14.24, ivory);
  hip(out, 0, -0.83, 62.26, 34.1, 14.23, 15.82);
  for (const x of [-25.5, 25.5]) {
    B(out, 'wall', x - 5.58, x + 5.58, 16.74, 19.08, 0.52, 13.68, ivory);
    B(out, 'pale', x - 5.87, x + 5.87, 16.63, 19.23, 12.93, 13.53, cream);
    B(out, 'wall', x - 5.64, x + 5.64, 16.54, 19.13, 13.5, 14.42, ivory);
  }
  const front = (u, y, d) => [u, y, 17.091 + d];
  const wing = (u, y, d) => [u, y, 19.09 + d];
  const back = (u, y, d) => [-u, y, -18.947 - d];
  const ext =
    detail === 0
      ? [-25.5, -13.5, 13.5, 25.5]
      : [-27.66, -23.13, -17.42, -12.36, 12.36, 17.42, 23.13, 27.66];
  for (const x of ext) {
    const p = Math.abs(x) > 20 ? wing : front;
    pane(out, p, x, 2.65, 1.8, 3.21, true, detail);
    pane(out, p, x, 8.35, 1.64, 2.81, false, detail);
    pane(out, back, x, 8.61, 1.76, 2.53, false, detail);
    if (detail > 0) pane(out, back, x, 3.14, 1.55, 2.92, true, detail);
  }
  if (detail > 0) {
    for (const s of [-1, 1]) {
      const plane = (u, y, d) => [s * (31.4 + d), y, -s * u];
      for (const z of [-14.48, -8.32, -2.16, 4.0, 10.16])
        for (const [y, h] of [
          [2.65, 3.28],
          [8.47, 2.55],
        ])
          pane(out, plane, z * s, y, 1.72, h, y < 5, detail);
    }
    for (const x of [-30.28, -21.65, -19.88, -10.52, 10.52, 19.88, 21.65, 30.28]) {
      const z = Math.abs(x) > 21 ? 18.99 : 17.03;
      B(out, 'pale', x - 0.19, x + 0.19, z - 0.13, z + 0.29, 1.12, 12.98, cream);
      B(out, 'pale', x - 0.27, x + 0.27, z - 0.22, z + 0.39, 1.03, 1.45, trim);
    }
  }
}
function porch(out, detail) {
  const front = (u, y, d) => [u, y, 17.17 + d];
  for (const x of [-5.1, 0, 5.1]) pane(out, front, x, 1.75, 2.67, 5.53, true, detail);
  for (const x of [-4.68, 0, 4.68]) pane(out, front, x, 8.44, 2.25, 3.35, true, detail);
  B(out, 'base', -10.17, 10.17, 17, 23.07, 0.31, 1.66, stone);
  const count = [3, 5, 7, 8][detail];
  for (let i = 0; i < count; i++) {
    const z = 23.04 + (i * 2.89) / count,
      h = 1.55 - (i * 1.35) / count;
    B(out, 'base', -8.53, 8.53, z, z + 2.91 / count, -0.04, h, taupe);
  }
  const n = [6, 8, 12, 14][detail];
  for (const x of [-7.96, -4.68, 4.68, 7.96]) {
    const z = 22;
    B(out, 'pale', x - 0.58, x + 0.58, z - 0.57, z + 0.57, 1.58, 1.92, cream);
    loft(
      out,
      'pale',
      [
        radialRing(1.88, 0.46, 0.46, n, [x, z]),
        radialRing(7.05, 0.34, 0.34, n, [x, z]),
        radialRing(7.45, 0.57, 0.57, n, [x, z]),
      ],
      cream,
    );
  }
  B(out, 'pale', -9.81, 9.81, 17.01, 23.17, 7.37, 8.14, cream);
  B(out, 'wall', -9.63, 9.63, 16.98, 21.22, 8.13, 14.06, ivory);
  B(out, 'pale', -9.89, 9.89, 17, 21.45, 13.71, 14.56, cream);
  const upper = (u, y, d) => [u, y, 21.228 + d];
  for (const u of [-5.0, 0, 5.0]) pane(out, upper, u, 9.13, 2.5, 3.3, true, detail);
  const crown = [
    [-10.13, 14.48, 21.46],
    [10.13, 14.48, 21.46],
    [0, 17.82, 21.46],
  ];
  out.addConvexPolygon(
    'wall',
    'palette:#ffffff',
    crown,
    normalFor(...crown),
    (p) => [p[0], p[1]],
    ivory,
  );
  const nRoof = [
    chamferedRectangle(0, 14.56, 19.47, 20.37, 4.39, 0.13),
    chamferedRectangle(0, 17.82, 19.47, 0.38, 4.04, 0.12),
  ];
  loft(out, 'roof', nRoof, roof);
  if (detail >= 1) {
    const rail = [
      [-8.75, 8.91, 22.3],
      [-5.53, 8.99, 23.01],
      [5.53, 8.99, 23.01],
      [8.75, 8.91, 22.3],
    ];
    beamPath(out, 'pale', rail, 0.17, 0.16, cream);
    for (let i = 0; i < 13; i++) {
      const x = -8.45 + i * 1.41,
        z = 23.03 - Math.max(0, Math.abs(x) - 5.53) * 0.23;
      beam(out, 'pale', [x, 8.13, z], [x, 8.91, z], 0.123, 0.125, cream);
    }
  }
}
function build(out, detail) {
  volume(out, detail);
  porch(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
