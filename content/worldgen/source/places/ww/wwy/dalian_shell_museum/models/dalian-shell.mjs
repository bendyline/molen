import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  steel: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.67, metallic: 0.27 },
  fiber: { slot: 'trim', graph: 'metal_painted', roughness: 0.74, metallic: 0.14 },
  site: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.21 },
};
const whites = ['c9cec9', 'c4c9c7', 'cdd0cb', 'b6c1bf'].map(rgb);
const steel = rgb('b9c5c2');
const glass = rgb('607d85');
const darkness = rgb('51696c');
const stone = rgb('a9a99e');
function base(out, detail) {
  const n = detail === 'master' ? 48 : detail === 'district' ? 24 : 10;
  lathe(
    out,
    'site',
    [0, 0],
    [
      [0, 42.5, 33],
      [0.46, 42.5, 33],
      [0.51, 42, 32],
    ],
    n,
    stone,
  );
  lathe(
    out,
    'stone',
    [0, -2],
    [
      [0.5, 39, 29],
      [4.6, 39, 29],
      [5.6, 38, 29],
    ],
    n,
    stone,
  );
  lathe(
    out,
    'glass',
    [0, -1],
    [
      [2.2, 39.1, 29.7],
      [9.0, 39.1, 29.7],
      [10, 37.1, 29.7],
    ],
    n,
    glass,
  );
  if (detail !== 'skyline')
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n;
      const p = (y) => [39.1 * Math.cos(a), y, -1 + 29.72 * Math.sin(a)];
      beam(out, 'fiber', p(2.1), p(9.3), 0.16, 0.13, darkness);
    }
}
function shell(out, detail, shape) {
  const { x, z, rx, rz, y, rise, turn } = shape;
  const n = detail === 'master' ? 47 : detail === 'district' ? 23 : 9;
  const strips = detail === 'master' ? 10 : detail === 'district' ? 6 : 4;
  const transform = (x, z) => [
    x * Math.cos(turn) + z * Math.sin(turn),
    -x * Math.sin(turn) + z * Math.cos(turn),
  ];
  const map = (u, v) => {
    const a = (u * 2 - 1) * Math.PI * 0.51;
    const wave = Math.cos(a);
    const f = 0.32 + 0.68 * Math.sin(Math.PI * (0.095 + v * 0.81));
    const x1 = rx * (u * 2 - 1) * f;
    const z1 = rz * (v * 2 - 1) + 0.16 * rz * Math.sin(a);
    const offset = transform(x1, z1);
    const h =
      y +
      rise * Math.pow(Math.max(0, wave), 0.66) * (0.42 + 0.6 * Math.sin(v * Math.PI * 0.86)) +
      v * v * 3.8;
    return [x + offset[0], h, z + offset[1]];
  };
  const underside = ([x, y, z]) => [x, y - 0.52, z];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < strips; j++) {
      const a = map(i / n, j / strips),
        b = map((i + 1) / n, j / strips),
        c = map((i + 1) / n, (j + 1) / strips),
        d = map(i / n, (j + 1) / strips);
      tri(out, 'steel', a, d, c, whites[Math.floor(i / 4) % 4]);
      tri(out, 'steel', a, c, b, whites[Math.floor(i / 4) % 4]);
      tri(out, 'steel', underside(a), underside(c), underside(d), steel);
      tri(out, 'steel', underside(a), underside(b), underside(c), steel);
      if (detail === 'master' && i % 3 === 0) {
        const shift = ([x, y, z]) => [x, y + 0.11, z];
        beam(out, 'fiber', shift(a), shift(d), 0.1, 0.12, steel);
      }
    }
  // Close the sea-facing arch with a recessed green glass curtain.
  // The steel lip extends beyond this face, as in the Xinghai Bay views.
  if (x < 0) {
    for (let i = 0; i < n; i++) {
      const a = map(i / n, 0.9),
        b = map((i + 1) / n, 0.9);
      const before = map(i / n, 0.1),
        after = map((i + 1) / n, 0.1);
      const low = (p) => [p[0], 8.3, p[2]];
      quad4(out, 'glass', low(a), low(b), b, a, glass);
      quad4(out, 'glass', low(after), low(before), before, after, darkness);
      if (detail !== 'skyline' && i % 2 === 0) {
        beam(out, 'fiber', low(a), a, 0.22, 0.27, steel);
      }
    }
  }
  if (detail !== 'skyline')
    for (const u of [0.2, 0.34, 0.5, 0.66, 0.8]) {
      for (const v of [0.1, 0.89]) {
        const p = underside(map(u, v));
        const start = [p[0] * 0.8, 8.5, p[2] * 0.78];
        beam(out, 'fiber', start, p, 0.23, 0.28, steel);
      }
    }
  for (let i = 0; i < n; i++)
    for (const v of [0, 1]) {
      const a = map(i / n, v),
        b = map((i + 1) / n, v);
      const rim = [underside(a), underside(b), b, a];
      if (v === 0) rim.reverse();
      quad4(out, 'fiber', ...rim, steel);
    }
}
function build(out, detail) {
  base(out, detail);
  for (const shape of [
    { x: -2, z: -1, rx: 40, rz: 32, y: 10.1, rise: 15.9, turn: -0.09 },
    { x: 8, z: 0, rx: 33, rz: 29, y: 10.3, rise: 13.8, turn: -0.31 },
  ])
    shell(out, detail, shape);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
