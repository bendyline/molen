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
const red = rgb('ab775b');
const buff = rgb('c7ae91');
const pale = rgb('d5be9c');
const shade = rgb('646d69');
const gray = rgb('8d8f80');
const dark = rgb('91644f');

function pointed(out, x, y, z, w, h, detail, side = 1) {
  const half = w * 0.5;
  const profile = detail
    ? [
        [1, 0.55],
        [0.92, 0.66],
        [0.73, 0.79],
        [0.43, 0.91],
        [0, 1],
      ]
    : [
        [1, 0.55],
        [0.77, 0.78],
        [0, 1],
      ];
  const shape = [
    [x - half, y, z],
    [x + half, y, z],
    ...profile.map(([dx, dy]) => [x + dx * half, y + dy * h, z]),
  ];
  shape.push(
    ...profile
      .slice(0, -1)
      .reverse()
      .map(([dx, dy]) => [x - dx * half, y + dy * h, z]),
  );
  if (side < 0) shape.reverse();
  out.addConvexPolygon(
    'metal',
    'palette:#ffffff',
    shape,
    [0, 0, side],
    ([px, py]) => [px, py],
    shade,
  );
  for (const sign of [-1, 1]) {
    B(out, 'trim', x + sign * (half + 0.1), y, z + side * 0.11, 0.16, h * 0.55, 0.23, pale);
    if (detail)
      for (let i = 1; i < profile.length; i++) {
        const [a, b] = [profile[i - 1], profile[i]];
        const point = ([dx, dy]) => [x + sign * (dx * half + 0.09), y + dy * h, z + side * 0.1];
        beam(out, 'trim', point(a), point(b), 0.19, 0.16, pale);
      }
  }
}

function pinnacle(out, x, z, y, h, w, tint) {
  sculpt(
    out,
    'stone',
    [x, z],
    [
      [y, w],
      [y + h * 0.64, w * 0.78],
      [y + h * 0.94, w * 0.23],
      [y + h, w * 0.12],
    ],
    tint,
  );
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.18, 0, 78.2, 0.47, 32.4, red);
  B(out, 'stone', 0, 0.28, -0.2, 74.3, 12.62, 29.3, red);
  B(out, 'trim', 0, 5.93, -0.14, 75.5, 0.43, 29.83, buff);
  B(out, 'trim', 0, 12.54, -0.14, 75.6, 0.56, 30.0, buff);
  B(out, 'roof', 0, 13.07, -0.13, 73.85, 0.47, 29.05, gray);
  B(out, 'stone', 0, 0.31, 4.35, 22.25, 17.54, 24.4, red);
  sculpt(
    out,
    'stone',
    [0, 4.35],
    [
      [17.8, 22.25, 24.4],
      [21.54, 18.12, 23.82],
      [24.49, 7.93, 22.3],
    ],
    red,
  );
  B(out, 'trim', 0, 23.92, 4.34, 8.04, 0.48, 22.49, buff);
  B(out, 'stone', 0, -0.1, 17.4, 17.63, 0.88, 7.51, red);
  for (const x of [-12.82, 12.82]) {
    sculpt(
      out,
      'stone',
      [x, 12.85],
      [
        [0.27, 5.4],
        [9.82, 4.92],
        [15.64, 4.17],
        [20.94, 3.52],
        [24.31, 3.14],
      ],
      red,
    );
    B(out, 'trim', x, 15.31, 12.85, 4.42, 0.48, 4.42, buff);
    B(out, 'trim', x, 23.9, 12.85, 3.68, 0.62, 3.68, pale);
    pinnacle(out, x, 12.85, 24.48, 4.66, 2.75, pale);
    if (detail)
      for (const dx of [-1, 1])
        for (const dz of [-1, 1])
          pinnacle(out, x + dx * 1.26, 12.85 + dz * 1.26, 24.39, 1.86, 0.82, buff);
  }
  for (const x of [-34.2, -27.4, -21.25, 21.25, 27.4, 34.2]) {
    if (detail === 0 && Math.abs(x) === 27.4) continue;
    B(out, 'stone', x, 11.91, 13.64, 2.06, 2.87, 2.48, red);
    pinnacle(out, x, 13.64, 14.69, 3.37, 1.88, pale);
  }
  if (detail) {
    pointed(out, 0, 7.15, 16.65, 11.72, 13.07, detail === 2);
    pointed(out, 0, 0.74, 16.77, 6.61, 6.15, detail === 2);
    const centered = detail === 2 ? [-3.03, -1.51, 0, 1.51, 3.03] : [-2.07, 0, 2.07];
    for (const x of centered)
      B(out, 'trim', x, 7.16, 16.73, 0.18, 11.17 - Math.abs(x) * 0.8, 0.19, pale);
    for (const y of [9.71, 12.22, 14.68, 17.12])
      B(out, 'trim', 0, y, 16.73, 11.4 - (y - 9.71) * 0.79, 0.14, 0.2, buff);
  } else {
    pointed(out, 0, 7.15, 16.65, 11.72, 13.07, false);
    pointed(out, 0, 0.74, 16.77, 6.61, 6.15, false);
  }
  for (const side of [-1, 1]) {
    const n = detail === 2 ? 7 : detail === 1 ? 5 : 2;
    for (let i = 0; i < n; i++) {
      const x = side * (17.25 + (i * 18.8) / (n - 1));
      pointed(out, x, 0.88, 14.51, 2.28, 4.53, detail === 2);
      if (detail) {
        pointed(out, x, 7.02, 14.49, 2.13, 4.34, false);
        B(out, 'trim', x + side * 2.15, 0.46, 14.56, 0.43, 11.64, 0.45, buff);
        pointed(out, x, 1.11, -14.91, 2.52, 4.38, false, -1);
        pointed(out, x, 7.18, -14.89, 2.08, 3.96, false, -1);
      }
    }
  }
  for (const y of [2.85, 4.31, 6.74, 11.56, 14.62, 17.42])
    if (detail) {
      for (const x of [-9.77, 9.77]) B(out, 'trim', x, y, 16.6, 2.5, 0.14, 0.24, buff);
      for (const x of [-11.34, 11.34]) B(out, 'trim', x, y, 15.28, 0.72, 0.19, 0.34, pale);
    }
  if (detail === 2)
    for (let i = 0; i < 17; i++) {
      const x = (i - 8) * 1.17;
      B(out, 'stone', x, 13.49, -13.71, 0.77, 0.81, 1.11, dark);
    }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
