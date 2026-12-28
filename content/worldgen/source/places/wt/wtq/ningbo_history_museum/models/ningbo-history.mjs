import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  tile: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91 },
  plinth: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  threshold: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.13 },
};
const tiles = ['888889', '787b80', '8f8c8a', '958781', '6e7071', 'a2a19a', '716e6d', '928d86'].map(
  rgb,
);
const graphite = rgb('6c6b63');
const cement = rgb('a5a39a');
const shadow = rgb('777c76');
const voidTint = rgb('465353');
const top = rgb('999a8e');
const foundation = rgb('a4a79e');

function facet(out, section, detail) {
  const [low, high, corners, roofPoints, which] = section;
  const count = detail === 'master' ? 16 : detail === 'district' ? 6 : 2;
  const bands = detail === 'master' ? 15 : detail === 'district' ? 5 : 1;
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i],
      b = corners[(i + 1) % corners.length];
    const d = roofPoints[i],
      c = roofPoints[(i + 1) % roofPoints.length];
    function map(u, v) {
      const x0 = a[0] + (b[0] - a[0]) * u,
        z0 = a[1] + (b[1] - a[1]) * u;
      const x1 = d[0] + (c[0] - d[0]) * u,
        z1 = d[1] + (c[1] - d[1]) * u;
      const y1 = d[2] + (c[2] - d[2]) * u;
      return [x0 + (x1 - x0) * v, low + (y1 - low) * v, z0 + (z1 - z0) * v];
    }
    for (let j = 0; j < bands; j++)
      for (let k = 0; k < count; k++) {
        const [v, w] = [j / bands, (j + 1) / bands],
          [p, q] = [k / count, (k + 1) / count];
        const p0 = map(p, v),
          p1 = map(p, w),
          p2 = map(q, w),
          p3 = map(q, v);
        const opening =
          detail !== 'skyline' &&
          ((j * 7 + k * 9 + i * 5) % 12 === 3 || ((j + i) % 6 === 3 && k % 9 === 2)) &&
          j > 1 &&
          j < bands - 1;
        const tile = (i + which.length) % 3 !== 0;
        const slot = opening ? 'glass' : tile ? 'tile' : 'concrete';
        const color = opening
          ? voidTint
          : tile
            ? which === 'upper' && j > 0.7 * bands && (k + i * 3 + j * 2) % 12 < 2
              ? rgb('a26b56')
              : tiles[(3 * k + j * 5 + i) % tiles.length]
            : cement;
        tri(out, slot, p0, p1, p2, color);
        tri(out, slot, p0, p2, p3, color);
      }
    const last = roofPoints.at(-1);
    const center = [
      roofPoints.reduce((sum, p) => sum + p[0], 0) / roofPoints.length,
      high - 0.05,
      roofPoints.reduce((sum, p) => sum + p[1], 0) / roofPoints.length,
    ];
    tri(out, 'roof', center, [c[0], c[2], c[1]], [d[0], d[2], d[1]], top);
  }
}
const sections = [
  [
    0,
    13,
    [
      [-70, -30],
      [-9, -31],
      [-8, 30],
      [-71, 29],
    ],
    [
      [-72, -32, 13],
      [-10, -31, 13],
      [-10, 31.5, 13],
      [-72, 32, 13],
    ],
    'lower',
  ],
  [
    0,
    13,
    [
      [10, -31],
      [69, -30],
      [70, 28],
      [8, 29],
    ],
    [
      [12, -32, 13],
      [72, -31, 13],
      [72, 32, 13],
      [10, 31, 13],
    ],
    'lower',
  ],
  [
    0,
    10,
    [
      [-9, -30],
      [10, -30],
      [10, 6],
      [-9, 6],
    ],
    [
      [-10, -31, 10],
      [12, -31, 10],
      [12, 6, 10],
      [-10, 6, 10],
    ],
    'lower',
  ],
  [
    12.6,
    24,
    [
      [-67, -27],
      [-37, -30],
      [-31, -9],
      [-40, 23],
      [-68, 26],
    ],
    [
      [-67, -31, 22.0],
      [-37, -29, 22.4],
      [-30, -10, 21.3],
      [-41, 25, 24],
      [-71, 28, 23],
    ],
    'upper',
  ],
  [
    12.6,
    22.6,
    [
      [-34, -26],
      [-12, -22],
      [-11, 29],
      [-34, 29],
      [-45, 14],
    ],
    [
      [-35, -27, 21.0],
      [-9, -23, 21.3],
      [-9, 30, 22.6],
      [-36, 32.1, 22.3],
      [-43, 13, 22.1],
    ],
    'upper',
  ],
  [
    12.6,
    23.3,
    [
      [18, -26],
      [43, -27],
      [49, 9],
      [27, 23],
      [12, 13],
    ],
    [
      [18, -31, 23.3],
      [43, -26, 22.5],
      [48, 10, 21.9],
      [27, 24, 22.6],
      [10, 14, 21.3],
    ],
    'upper',
  ],
  [
    12.6,
    23.5,
    [
      [48, -25],
      [67, -29],
      [70, 28],
      [43, 27],
      [39, 16],
    ],
    [
      [48, -25, 22.5],
      [71, -30.4, 23],
      [71, 30.5, 22.1],
      [42, 28, 23.5],
      [38, 16, 22.7],
    ],
    'upper',
  ],
];
function build(out, detail) {
  abox(out, 'plinth', [-71.1, 0, -32.5], [71.1, 0.42, 32.5], foundation);
  for (const s of sections) facet(out, s, detail);
  abox(out, 'glass', [-8.25, 0.41, 7.74], [10.4, 10.16, 8.12], voidTint);
  abox(out, 'threshold', [-8.5, 10.08, 7.68], [10.66, 10.46, 8.71], graphite);
  if (detail !== 'skyline')
    for (const x of [-8, -4.6, -1.3, 2, 5.4, 9.1])
      abox(out, 'threshold', [x - 0.07, 0.41, 8.04], [x + 0.07, 10.08, 8.17], shadow);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
