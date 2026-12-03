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
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  limestone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  top: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
};
const S = {
  wall: rgb('c2ac89'),
  top: rgb('c9b58e'),
  rubble: rgb('b7a181'),
  base: rgb('cbb694'),
  shafts: ['cfbe9a', 'bfa986', 'cbb893', 'd0be99', 'c9b38a', 'cbb691'].map(rgb),
};
const F = wallFace(...site.frame),
  Y = (y) => site.grade + y;
const xz = ([x, , z]) => [x, z];
function block(out, u, v, left, right, bottom, top, slot = 'wall', color = S.wall) {
  fbox(out, slot, F, u, v, Y(bottom), Y(top), left, right, color);
}
function rect(mesh, u, v, a, b, low, high) {
  const ring = [
    [u, a],
    [u, b],
    [v, b],
    [v, a],
  ].map(([x, z]) => xz(F.P(x, 0, z)));
  extrude(mesh, 'wall', ring, Y(low), Y(high), S.wall, { topSlot: 'top', topColor: S.top });
}

const col = [
  [8.32, 7.28, 7.43, 0.54],
  [12.34, 7.25, 7.25, 0.53],
  [16.38, 7.2, 7.31, 0.53],
  [20.47, 7.22, 7.43, 0.55],
  [24.55, 7.25, 7.51, 0.56],
  [28.77, 7.28, 7.76, 0.58],
];
function shaft(out, u, d, y, h, r, level, i, standing) {
  const steps = level === 0 ? 8 : level === 1 ? 10 : level === 2 ? 14 : 18;
  const c = xz(F.P(u, 0, d)),
    stone = S.shafts[i % S.shafts.length];
  block(
    out,
    u - r * 1.62,
    u + r * 1.62,
    d - r * 1.62,
    d + r * 1.62,
    y - 0.19,
    y + 0.14,
    'limestone',
    S.base,
  );
  const profile =
    standing && level === 0
      ? [
          [0, 1.24],
          [0.22, 1.0],
          [h - 0.5, 0.81],
          [h, 1.22],
        ]
      : standing
        ? [
            [0, 1.28],
            [0.18, 1.31],
            [0.28, 1.0],
            [h * 0.48, 0.92],
            [h - 0.58, 0.81],
            [h - 0.36, 1.16],
            [h - 0.13, 1.24],
            [h, 1.22],
          ]
        : level === 0
          ? [
              [0, 1.2],
              [h, 0.91],
            ]
          : [
              [0, 1.3],
              [0.16, 1.18],
              [0.24, 1.02],
              [h, 0.91],
            ];
  lathe(
    out,
    'limestone',
    c,
    profile.map(([z, k]) => [Y(y + z), r * k, r * k]),
    steps,
    stone,
  );
  if (standing && level >= 2) {
    for (let j = 0; j < 6; j++) {
      const angle = (j * 0.168 + i * 0.021) * Math.PI * 2;
      const k = [Math.cos(angle), Math.sin(angle)];
      const leaf = [c[0] + k[0] * r * 0.98, c[1] + k[1] * r * 0.98];
      lathe(
        out,
        'limestone',
        leaf,
        [
          [Y(y + h - 0.6), 0.043, 0.043],
          [Y(y + h - 0.26), 0.14, 0.13],
          [Y(y + h - 0.16), 0.082, 0.081],
        ],
        5,
        S.shafts[(i + j) % S.shafts.length],
      );
    }
    block(
      out,
      u - r * 1.22,
      u + r * 1.22,
      d - r * 1.2,
      d + r * 1.2,
      y + h - 0.09,
      y + h + 0.085,
      'limestone',
      stone,
    );
  }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  rect(mesh, 5.38, 34.2, 4.1, 25.22, site.foundation - site.grade, 0.24);
  rect(mesh, 6.44, 32.38, 5.75, 15.32, 0.14, 1.38);
  rect(mesh, 6.33, 32.65, 6.27, 14.81, 1.3, 1.69);
  for (let j = 0; j < 5; j++) {
    const y = 0.29 + j * 0.264,
      d = 21.7 - j * 0.84;
    block(out, 10.4 - j * 0.25, 24.9 + j * 0.24, 14.72, d, y - 0.326, y, 'limestone', S.base);
  }
  block(out, 6.3, 8.42, 10.18, 24.5, 0.17, 0.92, 'rubble', S.rubble);
  block(out, 30.72, 33.12, 10.75, 23.33, 0.17, 1.1, 'rubble', S.rubble);
  block(out, 12.36, 20.53, 6.1, 7.92, 1.54, 2.28, 'rubble', S.rubble);
  for (const [i, [u, d, h, r]] of col.entries()) shaft(out, u, d, 1.72, h, r, level, i, true);
  const broken = [
    [8.1, 19.25, 1.32, 0.39],
    [9.91, 21.1, 2.41, 0.4],
    [15.11, 20.48, 0.83, 0.41],
    [20.73, 20.68, 2.95, 0.45],
    [25.42, 19.91, 1.72, 0.42],
    [29.94, 18.86, 0.62, 0.43],
  ];
  for (const [i, [u, d, h, r]] of broken.entries()) shaft(out, u, d, 0.26, h, r, level, i, false);
  if (level >= 1) {
    for (let i = 0; i < 16; i++) {
      const u = 6.7 + i * 1.54,
        w = 0.58 + ((i * 37) % 7) * 0.135;
      block(
        out,
        u,
        u + w,
        5.59,
        6.31,
        0.22,
        0.74 + (i % 4) * 0.11,
        'rubble',
        S.shafts[(i + 2) % 6],
      );
    }
    for (const [u, d, h] of [
      [7.7, 16.3, 0.49],
      [16.83, 10.08, 0.64],
      [25.7, 11.42, 0.51],
      [28.4, 11.9, 1.04],
      [31.25, 16.96, 0.74],
    ])
      block(out, u, u + 1.14, d, d + 0.83, 1.43, 1.43 + h, 'rubble', S.rubble);
  }
  if (level >= 2)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 11; i++) {
        const x = 6.4 + i * 2.46,
          d = 21.96 + j * 0.69;
        block(out, x, x + 2.41, d, d + 0.64, 0.226, 0.256, 'top', S.shafts[(i + 2 * j) % 6]);
      }
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
