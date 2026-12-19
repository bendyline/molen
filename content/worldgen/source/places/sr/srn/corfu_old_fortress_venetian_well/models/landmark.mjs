import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  trim: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
};
const C = palette({
    stone: 'aeb2b0',
    trim: 'c8c9c4',
    light: 'bfc1bd',
    dark: '989c9a',
    iron: '252d29',
  }),
  N = 8,
  A = Math.PI / 8;
const p = (r, y, a) => [r * Math.cos(a), y, r * Math.sin(a)],
  P = (o, s, q, n, c) => face(o, s, q, n, c);
function band(o, r0, r1, y0, y1, s = 'trim', color = C.trim) {
  for (let i = 0; i < N; i++) {
    const a = A + (i * Math.PI) / 4,
      b = a + Math.PI / 4,
      n = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
    P(o, s, [p(r0, y0, a), p(r0, y0, b), p(r1, y1, b), p(r1, y1, a)], n, color);
    P(o, s, [[0, y1, 0], p(r1, y1, b), p(r1, y1, a)], [0, 1, 0], color);
  }
}
function point(i, u, y, d = 0) {
  const a = A + ((i + 0.5) * Math.PI) / 4,
    n = [Math.cos(a), Math.sin(a)],
    dist = 1.48 * Math.cos(Math.PI / 8) + d;
  return [n[0] * dist - n[1] * u, y, n[1] * dist + n[0] * u];
}
function reliefLine(o, i, points, width = 0.026, color = C.light) {
  for (let j = 1; j < points.length; j++)
    beam(
      o,
      'stone',
      point(i, ...points[j - 1], 0.025),
      point(i, ...points[j], 0.025),
      width,
      width,
      color,
    );
}
function build(o, tier) {
  // Only the shallow original plinth is visible; the inset skirt buries into unchanged coarse ground.
  band(o, 1.94, 1.94, -0.7, 0.01, 'trim', C.dark);
  band(o, 2.0, 2.0, -0.04, 0.09);
  band(o, 2.0, 1.94, 0.09, 0.14);
  band(o, 1.78, 1.78, 0.14, 0.31);
  band(o, 1.78, 1.86, 0.31, 0.36);
  band(o, 1.86, 1.84, 0.36, 0.4);
  for (let i = 0; i < N; i++) {
    const a = A + (i * Math.PI) / 4,
      b = a + Math.PI / 4,
      n = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
      color = i % 3 === 0 ? C.light : C.stone;
    P(o, 'stone', [p(1.48, 0.4, a), p(1.48, 0.4, b), p(1.5, 1.52, b), p(1.5, 1.52, a)], n, color);
    if (tier) {
      const q = (u, y, d = 0.023) => point(i, u, y, d);
      for (const [u0, y0, u1, y1] of [
        [-0.555, 0.4, 0.555, 0.46],
        [-0.555, 1.43, 0.555, 1.5],
        [-0.555, 0.46, -0.5, 1.43],
        [0.5, 0.46, 0.555, 1.43],
      ]) {
        P(o, 'trim', [q(u0, y0), q(u1, y0), q(u1, y1), q(u0, y1)], n, C.trim);
      }
      if (tier > 1)
        for (const u of [-0.53, 0.53])
          beam(o, 'trim', q(u, 0.44, 0.028), q(u, 1.47, 0.028), 0.024, 0.024, C.trim);
    }
  }
  // Dark protective lid and shallow bars are shown in the reference; no invented deep shaft/interior.
  band(o, 1.46, 1.46, 1.515, 1.535, 'metal', C.iron);
  if (tier) {
    for (const x of [-1.45, 1.45])
      box(o, 'metal', [x - 0.025, 1.535, -0.65], [x + 0.025, 1.57, 0.65], C.iron);
    for (const z of [-0.65, 0.65])
      box(o, 'metal', [-1.475, 1.535, z - 0.025], [1.475, 1.57, z + 0.025], C.iron);
    for (const z of [-0.32, 0, 0.32])
      box(o, 'metal', [-1.35, 1.537, z - 0.012], [1.35, 1.551, z + 0.012], C.iron);
  }
  if (tier > 1) {
    // Medium-fi cartouches and relief masses, not a transcription of eroded heraldry.
    const steps = tier === 2 ? 12 : 20,
      oval = [];
    for (let j = 0; j <= steps; j++) {
      const a = (j / steps) * Math.PI * 2;
      oval.push([0.29 * Math.cos(a), 0.97 + 0.38 * Math.sin(a)]);
    }
    reliefLine(o, 2, oval, 0.035);
    reliefLine(
      o,
      2,
      [
        [-0.2, 0.77],
        [-0.04, 0.72],
        [0.14, 0.82],
        [0.18, 1.03],
        [0.1, 1.16],
        [-0.03, 1.21],
        [-0.12, 1.15],
        [-0.09, 1.04],
        [-0.2, 0.97],
        [-0.2, 0.77],
      ],
      0.055,
    );
    for (let j = 0; j < 5; j++)
      reliefLine(
        o,
        2,
        [
          [0.12 - j * 0.025, 0.83 + j * 0.055],
          [0.22, 1.15 + j * 0.025],
          [0.07, 1.28],
        ],
        0.018,
      );
    const shield = [
      [-0.21, 1.21],
      [0.21, 1.21],
      [0.2, 0.89],
      [0.1, 0.77],
      [0, 0.72],
      [-0.1, 0.77],
      [-0.2, 0.89],
      [-0.21, 1.21],
    ];
    reliefLine(o, 0, shield, 0.042);
    reliefLine(
      o,
      0,
      [
        [-0.16, 1.13],
        [0.16, 0.84],
      ],
      0.035,
    );
    reliefLine(
      o,
      0,
      [
        [-0.23, 1.28],
        [-0.19, 1.37],
        [0, 1.42],
        [0.19, 1.37],
        [0.23, 1.28],
        [-0.23, 1.28],
      ],
      0.035,
    );
    for (const side of [-1, 1])
      for (let j = 0; j < 4; j++)
        reliefLine(
          o,
          0,
          [
            [side * 0.21, 0.83 + j * 0.11],
            [side * 0.32, 0.89 + j * 0.11],
            [side * 0.25, 0.96 + j * 0.11],
          ],
          0.024,
        );
  }
  if (tier > 2) {
    // The visible split in the central plain panel and small worn lower loss are low relief marks.
    reliefLine(
      o,
      1,
      [
        [-0.29, 1.48],
        [-0.3, 1.22],
        [-0.26, 0.99],
        [-0.27, 0.78],
        [-0.25, 0.47],
      ],
      0.01,
      C.dark,
    );
    for (let j = 0; j < 8; j++) {
      const a = A + (j * Math.PI) / 4;
      beam(o, 'trim', p(1.5, 0.15, a), p(1.98, 0.15, a), 0.012, 0.012, C.dark);
    }
  }
}
export const buildSkyline = outward((o) => build(o, 0));
export const buildDistrict = outward((o) => build(o, 1));
export const buildStreet = outward((o) => build(o, 2));
export const buildCloseup = outward((o) => build(o, 3));
export const buildMaster = buildCloseup;
