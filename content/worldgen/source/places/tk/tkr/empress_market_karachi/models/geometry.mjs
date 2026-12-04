/** Original medium-fi reconstruction of the Karachi market quadrangle. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.8 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.78 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.52 },
  shade: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark arcade and openings',
    roughness: 0.87,
  },
};
const stone = rgb('c29b6b');
const ochre = rgb('b28a5f');
const ivory = rgb('d9b88b');
const pale = rgb('d5ba95');
const roof = rgb('816d5e');
const shade = rgb('493e36');
const dial = rgb('dfc7a3');
const metal = rgb('4a413a');

function pointOn(side, u, y, z) {
  if (side === 0) return [u, y, z];
  if (side === 1) return [z, y, -u];
  if (side === 2) return [-u, y, -z];
  return [-z, y, u];
}

function arch(out, map, center, y, w, rise, detail) {
  const z = 0.08;
  const point = (u, v) => map(center + u, y + v, z);
  const low = 1.4;
  const shape = [
    point(-w, 0),
    point(w, 0),
    point(w, low),
    point(w * 0.65, low + rise * 0.58),
    point(0, low + rise),
    point(-w * 0.65, low + rise * 0.58),
    point(-w, low),
  ];
  out.addConvexPolygon(
    'shade',
    'palette:#ffffff',
    shape,
    normalFor(...shape.slice(0, 3)),
    ([x, y, z]) => [x + z, y],
    shade,
  );
  if (detail)
    for (let k = 2; k < shape.length - 1; k++)
      beam(out, 'stone', shape[k], shape[k + 1], 0.28, 0.18, ivory);
}

function wing(out, x, z, width, depth, rise, side, far, detail) {
  const ring = (y, w = width, d = depth) => chamferedRectangle(x, y, z, w, d, 0.28);
  loft(out, 'stone', [ring(0), ring(8.4)], stone);
  loft(
    out,
    'stone',
    [ring(7.56, width + 0.45, depth + 0.42), ring(8.47, width + 0.58, depth + 0.6)],
    ivory,
  );
  const horizontal = width > depth;
  const top = horizontal
    ? ring(8.47 + rise, width - 1.2, 0.9)
    : ring(8.47 + rise, 0.9, depth - 1.2);
  loft(out, 'roof', [ring(8.25, width + 0.62, depth + 0.64), top], roof);
  const run = horizontal ? width : depth;
  const count = detail === 0 ? 5 : Math.round(run / 6);
  for (let i = 0; i < count; i++) {
    const u = ((2 * i) / (count - 1) - 1) * (run / 2 - 3.05);
    const map = (x, y, z) => (horizontal ? [u + x, y, far + z] : pointOn(side, u + x, y, far + z));
    arch(out, map, 0, 0.38, 1.62, 4.55, detail >= 2);
    if (detail) {
      const pier = (run - 5.2) / count;
      beam(out, 'stone', map(pier / 2, 0.15, 0.06), map(pier / 2, 7.52, 0.06), 0.54, 0.39, ochre);
    }
  }
}

function tower(out, detail) {
  const center = 23.6;
  const ring = (y, w, d = w) => chamferedRectangle(0, y, center, w, d, 0.57);
  for (const [levels, tint] of [
    [
      [
        [0, 13.2],
        [3, 13.2],
        [11.7, 10.62],
        [12.8, 10.4],
      ],
      stone,
    ],
    [
      [
        [12.54, 10.8],
        [13.48, 10.8],
        [14.08, 8.66],
      ],
      ivory,
    ],
    [
      [
        [13.61, 8.7],
        [24.65, 7.5],
        [27.2, 7.65],
      ],
      ochre,
    ],
    [
      [
        [26.89, 7.66],
        [27.34, 8.44],
        [28.39, 8.05],
      ],
      ivory,
    ],
    [
      [
        [27.94, 8.05],
        [35.45, 7.8],
      ],
      stone,
    ],
    [
      [
        [34.97, 7.81],
        [35.63, 8.44],
        [36.39, 8.44],
      ],
      ivory,
    ],
    [
      [
        [36.3, 7.31],
        [39.04, 6.17],
        [42.06, 1.02],
      ],
      roof,
    ],
    [
      [
        [41.85, 1.08],
        [42.52, 0.43],
        [42.672, 0.22],
      ],
      ivory,
    ],
  ]) {
    loft(
      out,
      'stone',
      levels.map(([y, w]) => ring(y, w)),
      tint,
    );
  }
  for (const side of [0, 1, 2, 3]) {
    const map = (x, y, z) => {
      const p = pointOn(side, x, y, z);
      return [p[0], p[1], p[2] + center];
    };
    const n = [8, 12, 18, 24][detail];
    const radius = 1.47;
    const clock = Array.from({ length: n }, (_, k) => {
      const a = (k * Math.PI * 2) / n;
      return map(Math.cos(a) * radius, 31.3 + Math.sin(a) * radius, 4.061);
    });
    out.addConvexPolygon(
      'metal',
      'palette:#ffffff',
      clock,
      normalFor(...clock.slice(0, 3)),
      ([x, y, z]) => [x + z, y],
      dial,
    );
    beam(out, 'metal', map(0, 31.3, 4.09), map(0.81, 31.62, 4.09), 0.12, 0.09, metal);
    beam(out, 'metal', map(0, 31.3, 4.09), map(-0.27, 32.41, 4.09), 0.105, 0.09, metal);
    if (detail) {
      const opening = (x, y, z) => map(x, y, z + 4.14);
      arch(out, opening, 0, 17.55, 0.85, 3.25, detail >= 2);
      for (const u of [-2.72, 2.72]) {
        beam(out, 'stone', map(u, 14.12, 4.22), map(u * 0.87, 26.43, 3.75), 0.43, 0.36, pale);
        beam(out, 'stone', map(u, 28.15, 3.91), map(u, 35.4, 3.91), 0.42, 0.34, ivory);
      }
    }
    if (detail >= 2)
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        const tick = (r) => map(Math.cos(a) * r, 31.3 + Math.sin(a) * r, 4.07);
        beam(out, 'metal', tick(1.22), tick(1.39), 0.072, 0.065, metal);
      }
  }
  arch(out, (x, y, z) => [x, y, z + 30.21], 0, 0.16, 3.05, 6.55, detail >= 1);
  if (detail >= 2)
    for (const x of [-5.15, 5.15]) {
      box(out, 'stone', [x - 0.39, 0.1, 29.96], [x + 0.39, 10.93, 30.58], ivory);
      box(out, 'stone', [x - 0.6, 10.85, 29.77], [x + 0.6, 11.72, 30.7], pale);
    }
}

function buildMarket(out, detail) {
  box(out, 'foundation', [-35.31, -0.48, -29.56], [35.31, 0.09, 30.8], pale);
  wing(out, 0, 22.25, 70.4, 14, 4.3, 0, 29.26, detail);
  wing(out, -27.05, 0, 16.5, 30.5, 4.3, 3, 35.31, detail);
  wing(out, 27.05, 0, 16.5, 30.5, 4.3, 1, 35.31, detail);
  const ring = (y, w, d) => chamferedRectangle(0, y, -22.25, w, d, 0.28);
  loft(out, 'stone', [ring(0, 70.4, 14), ring(8.4, 70.4, 14)], stone);
  loft(out, 'roof', [ring(8.3, 71, 14.65), ring(12.75, 69.2, 1.2)], roof);
  if (detail) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const z = -12.25 + i * 6.125;
        arch(
          out,
          (u, y, d) => [side * (18.8 - d), y, z + side * u],
          0,
          0.68,
          1.57,
          3.63,
          detail >= 2,
        );
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = -17.2 + i * 4.3;
      arch(out, (u, y, d) => [x - u, y, 15.23 - d], 0, 0.68, 1.43, 3.6, detail >= 2);
    }
  }
  tower(out, detail);
}

export const buildSkyline = (out) => buildMarket(out, 0);
export const buildDistrict = (out) => buildMarket(out, 1);
export const buildStreet = (out) => buildMarket(out, 2);
export const buildCloseup = (out) => buildMarket(out, 3);
