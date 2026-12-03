import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  podium: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  debris: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  pavement: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
};
const C = {
  podium: rgb('b9a483'),
  step: rgb('c1ad8a'),
  rubble: rgb('b29b7b'),
  cap: rgb('c3ae8d'),
  base: rgb('a38b6d'),
  colors: ['bcaa8d', 'c4ad86', 'b89e7c', 'c3ad8e', 'cbb696'].map(rgb),
};
const F = wallFace(...site.frame),
  Y = (y) => site.grade + y;
const xz = ([x, , z]) => [x, z];
function block(out, u, v, a, b, l, h, slot = 'podium', color = C.podium) {
  fbox(out, slot, F, u, v, Y(l), Y(h), a, b, color);
}
const cellaWreck = [
  [1.42, 2.17, 10.1, 23.23, 1.06],
  [2.17, 3.89, 23.2, 24.18, 0.76],
  [4.05, 6.76, 23.48, 24.53, 1.34],
  [6.74, 9.28, 23.3, 24.38, 1.06],
  [9.27, 10.12, 13.43, 24.4, 1.23],
  [9.36, 10.25, 10.1, 13.53, 0.46],
  [1.98, 3.61, 14.52, 15.64, 0.61],
  [4.21, 5.74, 16.77, 17.86, 0.29],
  [7.82, 8.97, 13.56, 14.6, 0.48],
];
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'debris', site.outline, site.foundation, Y(0.18), C.base, {
    topSlot: 'pavement',
    topColor: C.cap,
  });
  block(out, 0.13, 11.31, 6.89, 27.14, 0.12, 2.87);
  block(out, 0.18, 11.3, 6.82, 27.09, 2.64, 2.79, 'trim', C.cap);
  block(out, 0.34, 11.19, 7.05, 26.88, 2.83, 3.06, 'pavement', C.cap);
  const stairs = level === 0 ? 6 : 12,
    delta = 2.87 / stairs;
  for (let j = 0; j < stairs; j++) {
    const d = 0.53 + ((j + 0.02) * 6.4) / stairs,
      h = (j + 1) * delta + 0.14;
    block(
      out,
      1.8 + j * 0.019,
      9.65 - j * 0.031,
      d,
      6.96,
      h - delta - 0.023,
      h,
      'podium',
      C.colors[j % 5],
    );
  }
  for (const [i, side] of [
    [0.29, 1.81],
    [9.59, 11.05],
  ].entries()) {
    for (let j = 0; j < (level === 0 ? 3 : 6); j++) {
      const n = level === 0 ? 3 : 6,
        d = 0.57 + (j * 6.29) / n,
        h = 0.53 + (j * 2.43) / n;
      block(
        out,
        side[0] + (j % 3) * 0.07,
        side[1] - 0.053,
        d,
        d + 6.31 / n,
        0.14,
        h,
        'debris',
        C.colors[(j + i) % 5],
      );
    }
  }
  for (const [i, [u, v, d, e, h]] of cellaWreck.entries())
    block(out, u, v, d, e, 3.04, 3.04 + h, 'debris', C.colors[i % 5]);
  for (const [i, [u, d, h, r]] of [
    [2.7, 8.42, 1.36, 0.39],
    [5.4, 8.52, 0.21, 0.34],
    [8.57, 8.63, 0.96, 0.36],
    [8.82, 20.76, 1.15, 0.3],
  ].entries()) {
    block(out, u - 0.65, u + 0.65, d - 0.65, d + 0.65, 3.04, 3.22, 'trim', C.cap);
    lathe(
      out,
      'trim',
      xz(F.P(u, 0, d)),
      [
        [Y(3.18), r * 1.24, r * 1.24],
        [Y(3.31), r, r],
        [Y(3.21 + h), r * 0.91, r * 0.94],
      ],
      level === 0 ? 8 : level === 1 ? 10 : 16,
      C.colors[(i + 1) % 5],
    );
  }
  if (level >= 1)
    for (let i = 0; i < 19; i++) {
      const u = 0.36 + ((i * 71) % 103) * 0.1,
        d = 8.5 + ((i * 113) % 180) * 0.103;
      block(
        out,
        u,
        u + 0.44 + (i % 3) * 0.11,
        d,
        d + 0.5,
        3.052,
        3.22 + (i % 5) * 0.09,
        'debris',
        C.colors[(i + 3) % 5],
      );
    }
  if (level >= 2) {
    for (let i = 0; i < 22; i++) {
      const u = 0.15 + (i % 5) * 2.13,
        d = 8.03 + ((i * 71) % 106) * 0.16,
        y = 0.28 + (i % 4) * 0.48;
      const a = i % 2 ? 0.08 : 11.19,
        b = i % 2 ? 0.3 : 11.43;
      block(
        out,
        a,
        b,
        d,
        d + 1.1 + (i % 4) * 0.18,
        y,
        y + 0.19 + (i % 3) * 0.1,
        'podium',
        C.colors[(i + 2) % 5],
      );
      if (i < 10) block(out, u, u + 1.12, 25.8, 27.27, y, y + 0.3, 'podium', C.colors[i % 5]);
    }
  }
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
