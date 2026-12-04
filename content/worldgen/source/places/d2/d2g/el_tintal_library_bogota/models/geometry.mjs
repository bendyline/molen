/** El Tintal's reused industrial hall, retained viaduct and seven north-facing roof monitors. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  gray: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.86, metallic: 0 },
  lime: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.83, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.12 },
  glass: {
    slot: 'window',
    localRef: 'palette:#849c99',
    name: 'daylight and reading room glazing',
    roughness: 0.28,
    metallic: 0.14,
  },
  dark: {
    slot: 'window',
    localRef: 'palette:#586462',
    name: 'shadowed openings in the retained shell',
    roughness: 0.55,
    metallic: 0.08,
  },
};
const old = [0.52, 0.53, 0.48];
const cream = [0.76, 0.74, 0.65];
const roof = [0.62, 0.63, 0.59];
const dark = [0.25, 0.32, 0.31];
const sage = [0.42, 0.53, 0.51];
const steel = [0.57, 0.61, 0.59];

function face(out, slot, p, c) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), c);
}

function hall(out, detail) {
  box(out, 'base', [-52.5, 0, -19.7], [42.8, 0.49, 38.6], old);
  box(out, 'gray', [-36, 0.45, -12.5], [36, 11.6, 12.5], old);
  box(out, 'lime', [-35.7, 10.78, -12.32], [35.7, 12.83, 12.32], cream);
  box(out, 'roof', [-36.3, 12.79, -12.67], [36.36, 13.24, 12.69], roof);
  box(out, 'lime', [-28.8, 0.45, -17.7], [18.2, 4.52, -11.15], cream);
  box(out, 'roof', [-29.1, 4.48, -18.05], [18.53, 4.82, -10.87], roof);
  for (const [x0, x1] of [
    [-35.5, -25.4],
    [22.4, 35.55],
  ]) {
    face(
      out,
      'glass',
      [
        [x0, 5.6, 12.56],
        [x1, 5.6, 12.56],
        [x1, 10.35, 12.56],
        [x0, 10.35, 12.56],
      ],
      sage,
    );
  }
  for (const sign of [-1, 1]) {
    const x = sign * 36.04;
    const q = [
      [x, 2.1, -8.6],
      [x, 2.1, 9.24],
      [x, 10.58, 9.24],
      [x, 10.58, -8.6],
    ];
    face(out, 'glass', sign < 0 ? q : q.reverse(), dark);
  }
  const bays = detail === 'master' ? 18 : detail === 'district' ? 8 : 4;
  for (let i = 0; i < bays; i++) {
    const x = -33.8 + (i * 68) / bays,
      w = 68 / bays - 0.38;
    face(
      out,
      'glass',
      [
        [x, 1.11, 12.56],
        [x + w, 1.11, 12.56],
        [x + w, 4.39, 12.56],
        [x, 4.39, 12.56],
      ],
      sage,
    );
    if (detail === 'skyline') continue;
    box(out, 'trim', [x - 0.043, 1.08, 12.54], [x + 0.072, 4.43, 12.64], steel);
  }
  if (detail === 'skyline') return;
  for (const x of [-30.5, -25.1, 25.4, 30.8]) {
    const a = radialRing(0, 1.16, 1.16, detail === 'master' ? 16 : 10);
    const uv = [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ];
    const c = [x, 3.1, -12.573];
    for (let j = 0; j < a.length; j++) {
      const point = (p) => [x + p[0], 3.1 + p[2], c[2]];
      const t = [c, point(a[j]), point(a[(j + 1) % a.length])];
      out.addTriangle('dark', '', t, normalFor(...t), uv, dark);
    }
  }
}

function monitors(out, detail) {
  for (let i = 0; i < 7; i++) {
    const a = -32.1 + i * 9.14,
      b = a + 8.1;
    const lo = -9.8,
      hi = 7.2,
      base = 13.05,
      top = 16.95;
    face(
      out,
      'roof',
      [
        [a, base, lo],
        [a, top, hi],
        [b, top, hi],
        [b, base, lo],
      ],
      cream,
    );
    const uv = [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ];
    const left = [
      [a, base, lo],
      [a, base, hi],
      [a, top, hi],
    ];
    const right = [
      [b, base, hi],
      [b, base, lo],
      [b, top, hi],
    ];
    for (const tri of [left, right]) out.addTriangle('lime', '', tri, normalFor(...tri), uv, cream);
    face(
      out,
      'glass',
      [
        [a, base, hi],
        [b, base, hi],
        [b, top, hi],
        [a, top, hi],
      ],
      sage,
    );
    if (detail === 'skyline') continue;
    for (const x of [a + 1.2, (a + b) * 0.5, b - 1.2])
      box(out, 'trim', [x - 0.067, base, hi - 0.033], [x + 0.061, top, hi + 0.042], steel);
  }
}

function accessViaduct(out, detail) {
  const a = [-40.9, 0.56, 30.9],
    b = [33.6, 5.71, 25.1];
  const offset = 2.55;
  const w = (p, d) => [p[0], p[1], p[2] + d];
  const down = ([x, y, z]) => [x, Math.max(0, y - 0.64), z];
  const shape = [w(a, -offset), w(a, offset), w(b, offset), w(b, -offset)];
  face(out, 'base', shape, old);
  face(out, 'gray', [down(shape[1]), down(shape[2]), shape[2], shape[1]], old);
  face(out, 'gray', [down(shape[3]), down(shape[0]), shape[0], shape[3]], old);
  box(out, 'gray', [27.1, 5.02, 11.8], [34.5, 5.9, 27.4], old);
  const supports = detail === 'master' ? 8 : detail === 'district' ? 6 : 3;
  for (let i = 1; i <= supports; i++) {
    const t = i / (supports + 1);
    const [x, y, z] = a.map((value, index) => value + (b[index] - value) * t);
    box(out, 'gray', [x - 0.39, 0.49, z - 1.83], [x + 0.39, y - 0.52, z - 1.13], old);
    box(out, 'gray', [x - 0.39, 0.49, z + 1.13], [x + 0.39, y - 0.52, z + 1.83], old);
    if (detail === 'skyline') continue;
    for (const s of [-1, 1])
      box(
        out,
        'trim',
        [x - 0.062, y, z + s * 2.43 - 0.07],
        [x + 0.062, y + 0.82, z + s * 2.43 + 0.07],
        steel,
      );
  }
  for (const z of [-2.43, 2.43]) {
    const t = (v) => [v[0], v[1] + 0.86, v[2] + z];
    const p = t(a),
      q = t(b);
    face(out, 'trim', [[p[0], p[1] - 0.095, p[2]], [q[0], q[1] - 0.095, q[2]], q, p], steel);
  }
}

function library(out, detail) {
  hall(out, detail);
  monitors(out, detail);
  accessViaduct(out, detail);
}
export const buildModel = (out) => library(out, 'master');
export const buildDistrict = (out) => library(out, 'district');
export const buildSkyline = (out) => library(out, 'skyline');
