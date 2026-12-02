import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  structure: { slot: 'wall', graph: 'metal_painted', roughness: 0.73 },
  brace: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, doubleSided: true },
  platform: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
};
const steel = rgb('a9b3ad');
const diagonal = rgb('98a6a0');
const pale = rgb('c2c6b9');
const dark = rgb('808b84');
const stone = rgb('a4a99c');
const bell = rgb('998e66');
const outer = [
  [0.76, 11.7],
  [6, 10.55],
  [13.8, 8.21],
  [24.3, 5.78],
  [33.9, 4],
  [43.8, 2.87],
  [53.7, 2.13],
  [62.07, 1.48],
  [68.28, 1.05],
];
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const station = (level, corner) => {
  const [y, radius] = outer[level],
    [x, z] = corners[corner];
  return [radius * x, y, radius * z];
};
function ribbon(out, a, b) {
  const [x, y, z] = a,
    [x1, y1, z1] = b;
  quad4(
    out,
    'brace',
    [x - 0.105, y, z],
    [x + 0.105, y, z],
    [x1 + 0.105, y1, z1],
    [x1 - 0.105, y1, z1],
    diagonal,
  );
}
function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, paint) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], paint);
  for (const [x, z] of corners) {
    const cx = x * 11.7,
      cz = z * 11.7;
    box('base', cx - 0.96, 0, cz - 0.94, cx + 0.96, 0.34, cz + 0.94, stone);
    box('base', cx - 0.78, 0.33, cz - 0.76, cx + 0.78, 0.84, cz + 0.76, pale);
  }
  for (const [corner, [x, z]] of corners.entries()) {
    const next = (corner + 1) % corners.length;
    for (let i = 1; i < outer.length; i++) {
      const a = station(i - 1, corner),
        b = station(i, corner),
        width = 0.72 - 0.063 * i;
      beam(out, 'structure', a, b, width, width, steel);
      if (detail > 0) {
        const inner = (p) => [p[0] - x * width * 0.87, p[1], p[2] - z * width * 0.87];
        beam(out, 'brace', inner(a), inner(b), width * 0.28, width * 0.28, pale);
        beam(out, 'brace', a, inner(b), width * 0.2, width * 0.2, diagonal);
      }
      if (i < 3) continue;
      const sideA = station(i - 1, next),
        sideB = station(i, next);
      if (detail === 0) {
        ribbon(out, a, sideB);
        ribbon(out, sideA, b);
      } else {
        beam(out, 'brace', a, sideB, 0.17, 0.14, diagonal);
        beam(out, 'brace', sideA, b, 0.17, 0.14, diagonal);
      }
      if (i % 2 === 0 || detail > 0) beam(out, 'brace', b, sideB, 0.19, 0.19, pale);
    }
    const a = station(1, corner),
      b = station(1, next);
    const steps = detail === 0 ? 4 : detail === 1 ? 6 : 8;
    const arch = (t) => {
      const inset = 0.88 + 0.12 * Math.pow(2 * t - 1, 2);
      return [
        (a[0] + (b[0] - a[0]) * t) * inset,
        6 + 12.2 * Math.sin(Math.PI * t),
        (a[2] + (b[2] - a[2]) * t) * inset,
      ];
    };
    for (let i = 0; i < steps; i++)
      beam(out, 'structure', arch(i / steps), arch((i + 1) / steps), 0.33, 0.31, steel);
    if (detail < 2) continue;
    const p = station(3, corner),
      q = station(3, next);
    for (let i = 1; i < steps; i++) {
      const u = i / steps;
      beam(
        out,
        'brace',
        arch(u),
        [p[0] + (q[0] - p[0]) * u, p[1], p[2] + (q[2] - p[2]) * u],
        0.074,
        0.074,
        diagonal,
      );
    }
  }
  box('platform', -5.83, 24.01, -5.83, 5.83, 24.63, 5.83, steel);
  box('platform', -2.99, 43.45, -2.99, 2.99, 43.83, 2.99, dark);
  box('platform', -1.42, 65.92, -1.42, 1.42, 66.13, 1.42, steel);
  box('platform', -1.14, 68.21, -1.14, 1.14, 68.47, 1.14, pale);
  box('brace', -0.61, 66.12, -0.42, 0.61, 67.29, 0.42, bell);
  box('brace', -0.23, 68.43, -0.23, 0.23, 71.85, 0.23, dark);
  box('platform', -0.45, 70.52, -0.45, 0.45, 71.17, 0.45, pale);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
