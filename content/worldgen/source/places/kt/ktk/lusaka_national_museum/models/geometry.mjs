/** Lusaka National Museum's panelled modern shell and shaded entry terrace. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  panel: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5a6f66',
    name: 'Museum entrance glazing',
    roughness: 0.44,
  },
};
const base = rgb('a29b86'),
  buff = rgb('c3b89d'),
  pale = rgb('d2c8b0');
const buffShade = rgb('b8ad94'),
  dark = rgb('575d50'),
  stone = rgb('b0aa99');
const glass = rgb('5d7167'),
  glassShade = rgb('4e625c'),
  roof = rgb('7e8073');

function B(out, s, x0, x1, z0, z1, y0, y1, c) {
  box(out, s, [x0, y0, z0], [x1, y1, z1], c);
}
function block(out, x, z, w, d, h, col) {
  const profile = (y) => chamferedRectangle(x, y, z, w, d, 0.51);
  loft(out, 'panel', [profile(0.47), profile(h)], col);
  const parapet = (y) => chamferedRectangle(x, y, z, w + 0.19, d + 0.2, 0.54);
  loft(out, 'roof', [parapet(h - 0.07), parapet(h + 0.27)], roof);
}
function shell(out, detail) {
  B(out, 'base', -35.3, 35.3, -24.36, 23.24, -2.2, 0.55, base);
  block(out, 0, -8.3, 69.8, 31.72, 11.45, buff);
  block(out, -25.95, 11.6, 17.73, 22.76, 12.26, pale);
  block(out, 25.95, 11.6, 17.73, 22.76, 12.26, pale);
  block(out, 0, -3.43, 28.4, 38.5, 14.48, buffShade);
  B(out, 'panel', -34.67, -16.83, 22.94, 23.22, 3.08, 11.95, buffShade);
  B(out, 'panel', 16.83, 34.67, 22.94, 23.22, 3.08, 11.95, buffShade);
  B(out, 'trim', -34.81, -16.74, 23.14, 23.44, 11.91, 12.53, pale);
  B(out, 'trim', 16.74, 34.81, 23.14, 23.44, 11.91, 12.53, pale);
  if (detail > 0) {
    for (const s of [-1, 1]) {
      for (let i = 1; i < 9; i++) {
        const x = s * (17.16 + i * 1.99);
        B(out, 'trim', x - 0.044, x + 0.044, 23.24, 23.29, 3.12, 11.91, stone);
      }
      for (const y of [5.13, 7.2, 9.25, 11.31]) {
        const [a, b] = s < 0 ? [-34.64, -16.89] : [16.89, 34.64];
        B(out, 'trim', a, b, 23.24, 23.31, y, y + 0.055, stone);
      }
      const inner = 34.925 * s,
        edge = 35.04 * s;
      for (const z of [-15.2, -7.2, 0.8, 8.8, 16.8]) {
        B(
          out,
          'glass',
          Math.min(inner, edge),
          Math.max(inner, edge),
          z - 0.91,
          z + 0.91,
          7.96,
          9.02,
          glassShade,
        );
      }
    }
  }
}

function entrance(out, detail) {
  B(out, 'base', -18.01, 18.01, 16, 27.57, -2.2, 1.84, base);
  const n = [4, 6, 8, 9][detail];
  for (let i = 0; i < n; i++) {
    const z = 27.53 + (i * 3.37) / n;
    B(
      out,
      'base',
      -15.3,
      15.3,
      z,
      z + 3.38 / n,
      -2.2,
      1.78 - (i * 1.68) / n,
      i % 2 ? base : stone,
    );
  }
  B(out, 'glass', -15.64, 15.64, 15.62, 16.19, 1.82, 8.49, glass);
  B(out, 'panel', -17.23, -15.58, 15.5, 23.27, 1.84, 11.91, pale);
  B(out, 'panel', 15.58, 17.23, 15.5, 23.27, 1.84, 11.91, pale);
  B(out, 'panel', -17.27, 17.27, 15.44, 23.31, 8.45, 11.92, pale);
  B(out, 'trim', -17.33, 17.33, 15.49, 23.53, 8.3, 8.65, buffShade);
  B(out, 'trim', -17.36, 17.36, 15.45, 23.64, 11.81, 12.17, pale);
  B(out, 'glass', -13.38, 13.38, 15.81, 16.25, 12.65, 13.61, glassShade);
  const canopy = [
    [-16.1, 7.66, 16.04],
    [-16.1, 7.31, 22.43],
    [16.1, 7.31, 22.43],
    [16.1, 7.66, 16.04],
  ];
  quad(out, 'roof', canopy, normalFor(...canopy), dark);
  const underside = [...canopy].reverse().map(([x, y, z]) => [x, y - 0.32, z]);
  quad(out, 'roof', underside, normalFor(...underside), dark);
  for (const x of [-14.42, -6.39, 6.39, 14.42])
    beam(out, 'trim', [x, 1.81, 21.94], [x, 7.38, 21.94], 0.27, 0.25, dark);
  const count = [5, 7, 10, 12][detail];
  for (let i = 1; i < count; i++) {
    const x = -15.44 + (i * 30.88) / count;
    B(out, 'trim', x - 0.053, x + 0.053, 16.18, 16.34, 1.83, 7.63, dark);
  }
  B(out, 'trim', -15.62, 15.62, 16.16, 16.31, 4.92, 5.07, dark);
  if (detail > 0)
    for (const [a, b] of [
      [-8.46, -3.33],
      [-2.87, 2.85],
      [3.31, 8.43],
    ]) {
      B(out, 'glass', a, b, 16.31, 16.39, 1.84, 4.51, glassShade);
      B(out, 'trim', a, b, 16.32, 16.42, 4.49, 4.64, dark);
    }
}
// Fit the original façade and roof bands to the retained W288801150 axes.
function fitted(out) {
  const align = ([x, y, z]) => [-4.25 + 0.64 * x, y, -6 + 0.884 * z];
  const face = (method, slot, ref, points, uv, color) => {
    const placed = points.map(align);
    out[method](slot, ref, placed, normalFor(placed[0], placed[1], placed[2]), uv, color);
  };
  return {
    addTriangle(slot, ref, points, _normal, uv, color) {
      face('addTriangle', slot, ref, points, uv, color);
    },
    addQuad(slot, ref, points, _normal, uv, color) {
      face('addQuad', slot, ref, points, uv, color);
    },
    addConvexPolygon(slot, ref, points, _normal, uv, color) {
      face('addConvexPolygon', slot, ref, points, uv, color);
    },
  };
}

function build(out, detail) {
  const fit = fitted(out);
  shell(fit, detail);
  entrance(fit, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
