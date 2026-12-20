import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  cream: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.8 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.47, metallic: 0.15 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.79 },
};

const sculpt = (out, material, center, levels, tint) =>
  loft(
    out,
    material,
    levels.map(([y, w, d = w, c = w * 0.083]) =>
      chamferedRectangle(center[0], y, center[1], w, d, c),
    ),
    tint,
  );
const round = (out, material, center, levels, n, tint) =>
  loft(
    out,
    material,
    levels.map(([y, r]) => radialRing(y, r, r, n, center)),
    tint,
  );
const cream = rgb('e0d6c5');
const bright = rgb('ece3d1');
const pink = rgb('c19684');
const pale = rgb('d6b7a0');
const shaded = rgb('898374');
const gold = rgb('b89a59');

function centralTower(out, detail) {
  const center = [0, -6.1];
  const profile = [
    [9.6, 18.2],
    [13.3, 17.95],
    [17.3, 17.31],
    [24.7, 16.3],
    [32.9, 14.7],
    [40.1, 12.62],
    [47.4, 10.45],
    [54.5, 8.35],
    [60.64, 6.38],
    [65.3, 4.77],
    [69.74, 3.36],
  ];
  sculpt(
    out,
    'cream',
    center,
    detail ? profile : profile.filter((_, i) => i % 2 === 0 || i === profile.length - 1),
    cream,
  );
  const crown = detail === 2 ? 24 : detail === 1 ? 16 : 10;
  round(
    out,
    'trim',
    center,
    [
      [69.65, 1.66],
      [70.37, 2.03],
      [70.88, 2.3],
      [71.54, 2.22],
      [72.22, 1.52],
    ],
    crown,
    bright,
  );
  round(
    out,
    'metal',
    center,
    [
      [72.08, 0.96],
      [73.2, 1.19],
      [74.01, 0.71],
      [75.05, 0.37],
      [76.03, 0.32],
      [77, 0.12],
    ],
    10,
    gold,
  );
  const ribs =
    detail === 2
      ? [-0.33, -0.23, -0.12, 0, 0.12, 0.23, 0.33]
      : detail === 1
        ? [-0.29, 0, 0.29]
        : [];
  for (const axis of [0, 1]) {
    for (const side of [-1, 1]) {
      for (const offset of ribs) {
        for (let i = 1; i < profile.length; i++) {
          const point = ([y, w]) =>
            axis === 0
              ? [side * (w * 0.5 + 0.05), y, center[1] + w * offset]
              : [w * offset, y, center[1] + side * (w * 0.5 + 0.05)];
          beam(
            out,
            'trim',
            point(profile[i - 1]),
            point(profile[i]),
            detail === 2 ? 0.26 : 0.4,
            detail === 2 ? 0.21 : 0.33,
            bright,
          );
        }
      }
      if (detail) {
        for (const [y, w, h] of [
          [20.0, 16.9, 13],
          [38.05, 13.05, 12],
        ]) {
          const x = axis === 0 ? side * (w * 0.48) : 0;
          const z = center[1] + (axis === 1 ? side * (w * 0.48) : 0);
          sculpt(
            out,
            'cream',
            [x, z],
            [
              [y, 3.22],
              [y + h * 0.48, 2.55],
              [y + h * 0.79, 1.75],
              [y + h, 0.73],
            ],
            pale,
          );
        }
      }
    }
  }
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.19, 0, 42.4, 0.52, 41.1, pink);
  B(out, 'trim', 0, 0.3, 0, 40.35, 1.84, 39.06, pale);
  B(out, 'stone', 0, 2.11, 0, 39.22, 0.45, 37.82, pink);
  B(out, 'cream', 0, 2.51, -4.95, 31.3, 7.7, 25.6, cream);
  B(out, 'trim', 0, 9.94, -4.99, 33.1, 0.75, 27.15, bright);
  centralTower(out, detail);

  for (const x of [-12.62, 12.62])
    for (const z of [-14.47, 8.5]) {
      if (detail === 0) {
        sculpt(
          out,
          'cream',
          [x, z],
          [
            [9.97, 6],
            [17.53, 4.44],
            [25.5, 0.78],
          ],
          cream,
        );
        round(
          out,
          'trim',
          [x, z],
          [
            [25.45, 0.79],
            [26.42, 0.59],
          ],
          6,
          bright,
        );
        round(
          out,
          'metal',
          [x, z],
          [
            [26.38, 0.48],
            [27.61, 0.16],
          ],
          6,
          gold,
        );
        continue;
      }
      sculpt(
        out,
        'cream',
        [x, z],
        [
          [9.97, 6],
          [13.4, 5.36],
          [17.53, 4.44],
          [21.6, 2.97],
          [24.1, 1.77],
          [25.5, 0.78],
        ],
        cream,
      );
      round(
        out,
        'trim',
        [x, z],
        [
          [25.45, 0.79],
          [25.99, 0.98],
          [26.42, 0.59],
        ],
        10,
        bright,
      );
      round(
        out,
        'metal',
        [x, z],
        [
          [26.38, 0.48],
          [26.87, 0.57],
          [27.61, 0.16],
        ],
        8,
        gold,
      );
    }
  B(out, 'cream', 0, 2.54, 13.2, 31.2, 2.34, 19.1, cream);
  B(out, 'cream', 0, 4.71, 7.42, 23.3, 7.11, 6.13, cream);
  B(out, 'trim', 0, 10.85, 13.34, 31.31, 0.22, 19.23, pale);
  B(out, 'trim', 0, 11.51, 13.31, 31.72, 0.63, 19.72, bright);
  B(out, 'roof', 0, 12.08, 13.12, 30.7, 0.42, 18.84, pale);
  for (const x of [-12, -8, -4, 0, 4, 8, 12]) {
    if (detail === 0 && x % 8 !== 0) continue;
    B(out, 'trim', x, 4.79, 20.15, 0.75, 6.21, 0.74, bright);
    if (detail) {
      B(out, 'trim', x, 4.8, 20.15, 1.06, 0.42, 0.96, bright);
      B(out, 'trim', x, 10.51, 20.15, 1.03, 0.43, 1.01, pale);
    }
  }
  B(out, 'metal', 0, 4.82, 10.51, 5.2, 4.99, 0.12, shaded);
  if (detail)
    for (const x of [-10, -6, 6, 10]) B(out, 'metal', x, 5.43, 10.59, 2.34, 3.28, 0.12, shaded);
  const step = detail === 0 ? 3 : detail === 1 ? 7 : 10;
  for (let i = 0; i < step; i++) {
    const f = i / step;
    B(
      out,
      'stone',
      0,
      -0.1,
      22.9 + f * 7.4,
      14.5,
      4.95 - f * 4.73,
      1 + 7.4 / step,
      i % 2 ? pale : pink,
    );
  }
  if (detail) {
    B(out, 'cream', 0, 12.42, 15.9, 13.08, 2.0, 8.28, cream);
    B(out, 'trim', 0, 14.38, 15.9, 13.33, 0.4, 8.52, bright);
    for (const x of [-5.1, -2.55, 0, 2.55, 5.1])
      B(out, 'metal', x, 12.55, 20.07, 1.64, 1.56, 0.12, shaded);
  }
}
export const buildSkyline = layered((out) => emit(out, 0));
export const buildDistrict = layered((out) => emit(out, 1));
export const buildMaster = layered((out) => emit(out, 2));
