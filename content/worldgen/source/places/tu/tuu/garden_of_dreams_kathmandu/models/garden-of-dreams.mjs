import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.96 },
  water: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.42 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.93 },
};
const cream = rgb('e3d4b8'),
  pale = rgb('ebddc2'),
  stone = rgb('b5a28a');
const roof = rgb('ac6f57'),
  path = rgb('b6a68f'),
  dark = rgb('635e4c');
const water = rgb('6e887d'),
  grass = rgb('87946b');
const point = (r, a, x, y, z) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];

function recess(out, x, z, y, r, h, n) {
  const e = y + h * 0.57;
  quad4(out, 'shade', [x - r, y, z], [x + r, y, z], [x + r, e, z], [x - r, e, z], dark);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    tri(
      out,
      'shade',
      [x, e, z],
      [x + r * Math.cos(a), e + h * 0.43 * Math.sin(a), z],
      [x + r * Math.cos(b), e + h * 0.43 * Math.sin(b), z],
      dark,
    );
  }
}
function column(out, x, z, y, top, r, n) {
  profile(
    out,
    [
      [y, r * 1.21, r * 1.21],
      [y + 0.15, r * 1.2, r * 1.2, 'trim', stone],
      [y + 0.26, r, r, 'stone', pale],
      [top - 0.14, r * 0.89, r * 0.89, 'stone', pale],
      [top, r * 1.19, r * 1.19, 'trim', pale],
    ],
    n,
    [x, z],
  );
}
function dome(out, x, z, y, r, h, n) {
  profile(
    out,
    [
      [y, r, r],
      [y + 0.31, r, r, 'trim', pale],
      [y + 0.73, r * 0.95, r * 0.95, 'roof', roof],
      [y + h * 0.45, r * 0.87, r * 0.87, 'roof', roof],
      [y + h * 0.72, r * 0.61, r * 0.61, 'roof', roof],
      [y + h * 0.88, r * 0.29, r * 0.29, 'roof', roof],
      [y + h, r * 0.06, r * 0.06, 'trim', stone],
    ],
    n,
    [x, z],
  );
}
function mainPavilion(out, tier) {
  const x = -23,
    z = -17;
  box(out, 'paving', [x - 14.76, 0, z - 7.49], [x + 14.76, 0.56, z + 7.5], path);
  box(out, 'stone', [x - 12.96, 0.55, z - 6.42], [x + 12.96, 6.24, z + 3.25], cream);
  box(out, 'stone', [x - 5.65, 6.19, z - 5.82], [x + 5.65, 7.36, z + 3.61], cream);
  box(out, 'trim', [x - 13.17, 6.14, z - 6.6], [x + 13.17, 6.54, z + 5.8], pale);
  const n = tier === 2 ? 24 : tier === 1 ? 12 : 8;
  dome(out, x, z - 0.63, 7.35, 4.81, 3.83, n);
  for (const off of [-10.73, -5.45, 5.45, 10.73]) {
    if (tier) column(out, x + off, z + 5.19, 0.57, 6.29, 0.37, tier === 2 ? 9 : 6);
    else
      box(out, 'stone', [x + off - 0.31, 0.57, z + 4.88], [x + off + 0.31, 6.29, z + 5.5], cream);
  }
  if (tier) {
    recess(out, x, z + 3.28, 0.64, 2.51, 5.21, tier === 2 ? 14 : 6);
    for (const dx of [-8.13, 8.13])
      recess(out, x + dx, z + 3.277, 1.28, 1.33, 3.98, tier === 2 ? 11 : 5);
    for (let i = 0; i < 3; i++)
      box(
        out,
        'paving',
        [x - 5.83, 0, z + 6.25],
        [x + 5.83, (i + 1) * 0.19, z + 8.56 - i * 0.49],
        path,
      );
  }
}

function smallPavilion(out, x, z, width, depth, height, tier) {
  box(out, 'paving', [x - width, 0, z - depth], [x + width, 0.37, z + depth], path);
  box(
    out,
    'stone',
    [x - width + 0.41, 0.37, z - depth + 0.51],
    [x + width - 0.41, height, z + depth - 2.3],
    cream,
  );
  box(
    out,
    'trim',
    [x - width - 0.16, height - 0.21, z - depth - 0.16],
    [x + width + 0.16, height + 0.21, z + depth + 0.16],
    pale,
  );
  profile(
    out,
    [
      [height + 0.19, width * 1.38, depth * 1.38],
      [height + 0.58, width * 1.32, depth * 1.32, 'trim', pale],
      [height + 2.05, width * 0.65, depth * 0.72, 'roof', roof],
    ],
    4,
    [x, z],
    Math.PI / 4,
  );
  for (const sign of [-1, 1]) {
    const xx = x + sign * (width - 0.88);
    box(
      out,
      'stone',
      [xx - 0.28, 0.37, z + depth - 1.03],
      [xx + 0.28, height, z + depth - 0.47],
      pale,
    );
    if (tier)
      recess(
        out,
        x + sign * width * 0.42,
        z + depth - 2.279,
        0.44,
        width * 0.26,
        height * 0.75,
        tier === 2 ? 10 : 5,
      );
  }
}
function stage(out, tier) {
  const n = tier === 2 ? 19 : tier === 1 ? 12 : 6;
  const rows = tier === 2 ? 7 : tier === 1 ? 4 : 2;
  const a = 0.26,
    b = Math.PI - 0.26,
    x = 4,
    z = 13.6;
  for (let j = 0; j < rows; j++) {
    const r = 10.67 + (5.82 * j) / rows,
      r1 = 10.67 + (5.82 * (j + 1)) / rows;
    const y = -0.92 + (0.94 * j) / rows,
      top = -0.92 + (0.94 * (j + 1)) / rows;
    for (let k = 0; k < n; k++) {
      const u = a + ((b - a) * k) / n,
        v = a + ((b - a) * (k + 1)) / n;
      quad4(
        out,
        'paving',
        point(r, u, x, y, z),
        point(r, v, x, y, z),
        point(r, v, x, top, z),
        point(r, u, x, top, z),
        stone,
      );
      quad4(
        out,
        'paving',
        point(r, u, x, top, z),
        point(r, v, x, top, z),
        point(r1, v, x, top, z),
        point(r1, u, x, top, z),
        path,
      );
    }
  }
}
function paths(out, tier) {
  box(out, 'paving', [-43.7, 0, -29.31], [43.67, 0.1, -26.88], path);
  box(out, 'paving', [-43.71, 0, 26.62], [39.18, 0.1, 29.51], path);
  box(out, 'paving', [-44.13, 0, -26.89], [-41.57, 0.1, 26.62], path);
  box(out, 'paving', [39.13, 0, -26.89], [41.87, 0.1, 26.62], path);
  box(out, 'paving', [-39.75, 0, -9.5], [24.84, 0.12, -7.36], path);
  for (const [min, max] of [
    [
      [-39.5, 0, 7.4],
      [-15.3, 0.067, 24.6],
    ],
    [
      [-12.2, 0, -24.7],
      [16.4, 0.067, -11.3],
    ],
    [
      [-10.6, 0, -5.8],
      [15.4, 0.067, 4.2],
    ],
    [
      [17.6, 0, -5.4],
      [36.1, 0.067, 7.2],
    ],
  ])
    box(out, 'water', min, max, grass);
  box(out, 'water', [-32.2, 0, -7.37], [-14.3, 0.04, 4.79], water);
  for (const x of [-32.4, -14.17])
    box(out, 'paving', [x - 0.17, 0, -7.49], [x + 0.17, 0.24, 4.99], pale);
  for (const z of [-7.51, 4.97])
    box(out, 'paving', [-32.51, 0, z - 0.19], [-14.13, 0.24, z + 0.19], pale);
  const n = tier === 2 ? 28 : tier === 1 ? 16 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    const x = 4,
      z = 15.44;
    tri(
      out,
      'water',
      [x, -0.04, z],
      point(9.27, b, x, -0.04, z),
      point(9.27, a, x, -0.04, z),
      water,
    );
  }
  if (tier)
    for (const x of [-40.1, 35.8]) {
      const span = 14.8,
        z = -11.17;
      for (const d of [-1, 1])
        for (let i = 0; i < (tier === 2 ? 7 : 4); i++) {
          const k = tier === 2 ? 7 : 4,
            pz = z + ((i - (k - 1) / 2) * span) / (k - 1);
          box(
            out,
            'stone',
            [x + d * 1.35 - 0.13, 0.12, pz - 0.13],
            [x + d * 1.35 + 0.13, 3.15, pz + 0.13],
            cream,
          );
          if (d === 1)
            box(out, 'trim', [x - 1.49, 3.05, pz - 0.1], [x + 1.49, 3.24, pz + 0.1], pale);
        }
    }
  if (tier === 2) {
    for (const x of [-36.9, -9.18, 17.42, 32.45]) {
      box(out, 'paving', [x - 2.0, 0, 3.75], [x + 2.0, 0.082, 10.7], grass);
    }
  }
}
function build(out, tier) {
  paths(out, tier);
  mainPavilion(out, tier);
  smallPavilion(out, 26.75, -20.44, 7.48, 5.16, 5.33, tier);
  smallPavilion(out, 30.62, 14.48, 8.35, 5.92, 5.82, tier);
  stage(out, tier);
}
export const buildMaster = outward((out) => build(out, 2));
export const buildDistrict = outward((out) => build(out, 1));
export const buildSkyline = outward((out) => build(out, 0));
