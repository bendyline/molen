import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  lathe,
  quad4,
  tri,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  white: { graph: 'concrete_plain', slot: 'wall', roughness: 0.83, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0.03 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.48, metallic: 0.21 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.18 },
};

import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
function volume(out, plan, bands, base, top) {
  // The sides expect a consistent winding in the XZ plane.
  const area = plan.reduce((v, [x, z], i) => {
    const [a, b] = plan[(i + 1) % plan.length];
    return v + x * b - z * a;
  }, 0);
  if (area < 0) plan = plan.toReversed();
  const indices = earcut(plan.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => plan[j]);
    const cap = (y, k, r, s, t) =>
      tri(out, k[0], [r[0], y, r[1]], [s[0], y, s[1]], [t[0], y, t[1]], k[1]);
    cap(bands[0][0], base, a, b, c);
    cap(bands.at(-1)[0], top, c, b, a);
  }
  for (let k = 1; k < bands.length; k++) {
    const y = bands[k - 1][0],
      [Y, material, color] = bands[k];
    for (let j = 0; j < plan.length; j++) {
      const [x, z] = plan[j],
        [X, Z] = plan[(j + 1) % plan.length];
      quad4(out, material, [x, y, z], [x, Y, z], [X, Y, Z], [X, y, Z], color);
    }
  }
}

const white = rgb('d6d7d0'),
  roof = rgb('e0dfd9'),
  stone = rgb('aca89c'),
  glass = rgb('607a83'),
  trim = rgb('8e9b9e');
const north = [
  [-63.2, -6.8],
  [-65.3, -8.7],
  [-67.9, -9.8],
  [-68.6, -13.2],
  [-68.7, -18.1],
  [-67.5, -22.8],
  [-64.8, -27.7],
  [-61.5, -31.3],
  [-57.3, -34.3],
  [-54.8, -35.2],
  [-46.3, -10.1],
  [10.2, -15.2],
  [12.4, -15.4],
  [14.8, -15.2],
  [18.9, -14.6],
  [18.7, -12.3],
  [26, -12.5],
  [29.2, -12.8],
  [34.9, -13.5],
  [36.8, -13.7],
  [46, -16],
  [52.6, -19.8],
  [59.9, -26],
  [65.3, -33.2],
  [68.4, -39.2],
  [70.5, -45.6],
  [71.6, -50.9],
  [71.9, -53.9],
  [53.7, -60.3],
  [53.3, -55.9],
  [52.6, -50.6],
  [50.7, -45.3],
  [48, -40.6],
  [43.8, -36.5],
  [38.6, -33.3],
  [31.7, -31.4],
  [24.5, -31.2],
  [19.3, -31.8],
  [22.8, -58.3],
  [12.8, -59.6],
  [2.5, -60.3],
  [-8.4, -60.3],
  [-19.5, -59.7],
  [-28.9, -58.3],
  [-38.3, -56.5],
  [-48.9, -54.2],
  [-57.4, -51.7],
  [-65.3, -48.3],
  [-70.8, -44.8],
  [-75.7, -40.2],
  [-80, -33.9],
  [-82.7, -28.5],
  [-84.5, -21.6],
  [-85.2, -14.6],
  [-84.7, -9.5],
  [-83.3, -5],
  [-80, -0.4],
  [-75.8, 3.5],
  [-73.8, 5.2],
  [-71.2, 6.2],
  [-68.4, 6.2],
  [-65.8, 5.3],
  [-63.5, 3.6],
  [-62.1, 1.2],
  [-61.5, -1.5],
  [-61.9, -4.3],
];
const south = [
  [41.3, 19],
  [33.8, 17.6],
  [27.8, 17],
  [24.7, 17.1],
  [21.1, 17.1],
  [13.4, 18.1],
  [3.4, 20.7],
  [-7.3, 25],
  [-16.2, 29.9],
  [-22.7, 34.5],
  [-28.2, 38.8],
  [-31.3, 42.6],
  [-33.6, 48.3],
  [-34.8, 54.3],
  [-33.9, 60.4],
  [-31.1, 65.8],
  [-26.9, 69.8],
  [-21.6, 72.3],
  [-14.6, 75],
  [-8.9, 76.5],
  [-3.1, 77.2],
  [3.8, 77.3],
  [11.5, 76.9],
  [20.4, 75.2],
  [29.3, 72.7],
  [37.7, 69.6],
  [45.6, 65],
  [49, 62.2],
  [53.4, 57.4],
  [57.3, 53.7],
  [60.9, 49],
  [63.4, 43.7],
  [63.8, 38],
  [62.5, 33],
  [61.7, 31.7],
  [58.9, 27],
  [53.8, 23],
  [47.9, 20.3],
];
const link = [
  [10.2, -15.2],
  [16.2, -10.6],
  [19.9, -6.4],
  [21.7, -2.1],
  [22.9, 4],
  [23.2, 10.2],
  [22.1, 13.9],
  [17.8, 24.5],
  [22.9, 22],
  [24.1, 21.4],
  [26.4, 14.4],
  [30.8, 19.8],
  [34.1, 19.2],
  [36.2, 19.2],
  [32.2, 15.2],
  [28.8, 10.8],
  [28, 8.4],
  [27.7, 3.9],
  [27.8, -0.1],
  [29.6, -4.3],
  [32.1, -9.1],
  [34.9, -13.5],
  [29.2, -12.8],
  [26.3, -8.1],
  [25.8, -6.8],
  [23.5, -6.6],
  [21.3, -9.3],
  [18.1, -12.3],
  [15.6, -14.6],
  [14.8, -15.2],
  [12.4, -15.4],
];
function palace(out, tier) {
  const close = tier === 'master',
    far = tier === 'skyline';
  const profile = (p, n) => (far ? p.filter((_, i) => i % n === 0) : p);
  const block = (plan, levels) => {
    const bands = [[-5], [2.8, 'base', stone]];
    if (far) bands.push([levels * 3.6, 'glass', glass], [levels * 4, 'white', white]);
    else
      for (let i = 0; i < levels; i++)
        bands.push([4 * i + 3.4, 'glass', glass], [4 * i + 4, 'white', white]);
    volume(out, profile(plan, 3), bands, ['base', stone], ['roof', roof]);
  };
  block(north, 6);
  block(south, 3);
  volume(
    out,
    profile(link, 2),
    [[5], [5.7, 'white', white], [11.4, 'glass', glass], [12.3, 'white', white]],
    ['white', white],
    ['roof', roof],
  );
  const n = close ? 52 : far ? 10 : 24;
  for (const [x, z, r, h] of [
    [-16.7, 54.9, 17.9, 10.5],
    [31, 43.1, 22.6, 14],
  ]) {
    const count = close ? 10 : far ? 3 : 6;
    const rings = Array.from({ length: count + 1 }, (_, i) => {
      const t = (Math.PI * i) / (2 * count),
        w = i === count ? 0 : r * Math.cos(t);
      return [11.91 + h * Math.sin(t), w, w];
    });
    lathe(out, 'roof', [x, z], rings, n, roof, { capBottom: true });
  }
  const center = [-69.2, -0.6],
    m = close ? 28 : far ? 6 : 12;
  lathe(
    out,
    'white',
    center,
    [
      [21.8, 3.55, 3.55],
      [59, 3.55, 3.55],
      [60, 4.6, 4.6],
    ],
    m,
    white,
  );
  lathe(
    out,
    'glass',
    center,
    [
      [59.96, 4.58, 4.58],
      [63.8, 4.58, 4.58],
    ],
    m,
    glass,
    { capTop: false },
  );
  lathe(
    out,
    'roof',
    center,
    [
      [63.8, 4.58, 4.58],
      [65, 4.3, 4.3],
      [67, 2.8, 2.8],
      [68, 0, 0],
    ],
    m,
    roof,
  );
  if (close)
    for (let i = 0; i < 9; i++)
      lathe(
        out,
        'metal',
        center,
        [
          [25 + i * 3.7, 3.51, 3.51],
          [25.1 + i * 3.7, 3.65, 3.65],
          [25.35 + i * 3.7, 3.65, 3.65],
          [25.45 + i * 3.7, 3.51, 3.51],
        ],
        m,
        trim,
        { capTop: false },
      );
}
export const buildMaster = outward((out) => palace(out, 'master'));
export const buildDistrict = outward((out) => palace(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => palace(out, 'skyline'), { maxTriangles: 1000 });
