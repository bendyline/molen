/** The wave-shaped supertall at the east end of Haeundae Beach. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.84 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.56 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#527f8f',
    name: 'Blue-green curved curtain wall',
    roughness: 0.34,
  },
};

const tint = [
  '64819d',
  '546f8f',
  '596f8c',
  '7d94b1',
  '566e8c',
  '435b77',
  '7188a4',
  '526c8a',
  '8297b0',
].map(rgb);
const stone = rgb('a7aaa1'),
  light = rgb('c7cdd1'),
  dark = rgb('455f6c'),
  metal = rgb('a4b3b1');

const major = [
  [0, 30.5, 26, 0, 0],
  [12, 33, 27, 0, 0],
  [36, 33.1, 27.8, 0, 0],
  [78, 33.2, 28.1, -0.7, 0],
  [136, 31.95, 27.4, -1.1, -0.3],
  [190, 30.4, 26.2, -1.6, -0.5],
  [247, 29.15, 25.4, -2.5, -0.55],
  [295, 27.8, 24.7, -2.6, -0.75],
  [340, 25.9, 24.1, -3.7, -0.85],
  [372, 23.75, 22.8, -4.45, -1.2],
  [396, 21.7, 21.8, -4.8, -1.3],
  [411.6, 19.4, 20.2, -5.1, -1.6],
];

function point([y, rx, rz, x, z], angle, border = 0) {
  const ripple = 1 + 0.24 * Math.cos(3 * angle + 1.45) + 0.028 * Math.sin(6 * angle);
  const crownDrop =
    (10.6 * Math.pow(Math.max(0, (y - 371) / 40.6), 1.25) * (1 - Math.cos(3 * angle))) / 2;
  return [
    x + (rx + border) * ripple * Math.cos(angle),
    y - crownDrop,
    z + (rz + border) * ripple * Math.sin(angle),
  ];
}

function poly(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function triangle(out, slot, points, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    color,
  );
}

function facade(out, detail) {
  const sides = [16, 24, 36, 48][detail];
  const angle = (i) => (-2 * Math.PI * i) / sides;
  const rings = major.map((p) => Array.from({ length: sides }, (_, i) => point(p, angle(i))));
  for (let level = 1; level < rings.length; level++) {
    const before = rings[level - 1],
      after = rings[level];
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      const tone = Math.floor((9 * j) / sides);
      const bands = level === 1 || level === 10 ? 2 : 0;
      poly(
        out,
        'glass',
        [before[j], before[k], after[k], after[j]],
        tint[(tone + bands) % tint.length],
      );
    }
  }
  const top = rings.at(-1);
  for (let i = 0; i < sides; i++)
    triangle(out, 'roof', [top[i], top[(i + 1) % sides], [-5.1, 404.2, -1.6]], dark);
  for (const i of [0, Math.floor(sides / 3), Math.floor((2 * sides) / 3)]) {
    const a = angle(i);
    for (let j = 1; j < major.length; j++) {
      beam(out, 'steel', point(major[j - 1], a, 0.25), point(major[j], a, 0.25), 0.9, 0.78, light);
    }
  }
  if (detail === 0) return;
  const ridgeStride = detail === 1 ? 4 : detail === 2 ? 3 : 2;
  for (let i = 1; i < sides; i += ridgeStride) {
    const a = angle(i);
    for (let j = 1; j < major.length; j++)
      beam(
        out,
        'steel',
        point(major[j - 1], a, 0.37),
        point(major[j], a, 0.37),
        0.31,
        0.28,
        i % 3 === 0 ? light : dark,
      );
  }
  if (detail < 2) return;
  for (const level of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    const a = major[level];
    for (let i = 0; i < sides; i++) {
      const before = point(a, angle(i), 0.41),
        after = point(a, angle(i + 1), 0.41);
      beam(out, 'steel', before, after, 0.19, 0.21, level > 7 ? metal : dark);
    }
  }
}

function build(out, detail) {
  const n = [12, 16, 20, 32][detail];
  loft(
    out,
    'base',
    [-0.68, 0.35, 1.1].map((y) =>
      Array.from({ length: n }, (_, i) =>
        point([y, 32.6, 29, 0, 0], (-2 * Math.PI * i) / n, y < 1 ? 1.4 : 0.55),
      ),
    ),
    stone,
  );
  box(out, 'glass', [-23, 0.19, 20.5], [23, 10.25, 29], tint[7]);
  box(out, 'stone', [-26, 10.1, 21], [26, 11.2, 29.65], stone);
  if (detail > 0) {
    for (const x of [-20, -14, -8, -2, 4, 10, 16, 22])
      box(out, 'steel', [x - 0.13, 0.3, 28.84], [x + 0.13, 10.4, 29.18], metal);
  }
  box(out, 'base', [-23.5, -0.58, 20], [23.5, 0.46, 29.82], stone);
  facade(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
