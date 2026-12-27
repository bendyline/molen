/** Xi'anbei's two plaza façades and low skylit intercity terminal envelope. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.32, roughness: 0.6 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.27, roughness: 0.65 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'station façade and skylight glazing',
    slot: 'window',
    metallic: 0.21,
    roughness: 0.28,
  },
};
const pearl = [0.82, 0.83, 0.78],
  trim = [0.56, 0.6, 0.59],
  stone = [0.56, 0.57, 0.53];
const pale = [0.7, 0.69, 0.63],
  glass = [0.17, 0.29, 0.35],
  sky = [0.39, 0.53, 0.57],
  red = [0.65, 0.15, 0.1];
const tint = (rgb, f) => rgb.map((v) => v * f);

function build(out, tier) {
  const slab = (m, x, y, z, X, Y, Z, c) => box(out, m, [x, y, z], [X, Y, Z], c);
  slab('base', -98, -1.5, -260, 73, 2.8, 237, stone);
  slab('glass', -94, 2.7, -253, 70, 28.9, 230, glass);
  slab('wall', -95, 2.75, -254, 71, 10.4, 231, pale);
  slab('trim', -96, 9.92, -255, 72, 11, 232, pearl);
  slab('roof', -110, 26.1, -270, 86, 28.2, 247, pearl);
  const face = (pts, dir, c) => {
    const n = normalFor(...pts.slice(0, 3));
    const oriented = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...pts].reverse() : pts;
    quad(out, 'roof', oriented, normalFor(...oriented.slice(0, 3)), c);
  };
  const ring = (x, z, y) => [
    [-12 - x, y, -11.5 - z],
    [-12 + x, y, -11.5 - z],
    [-12 + x, y, -11.5 + z],
    [-12 - x, y, -11.5 + z],
  ];
  const e = ring(98, 258.5, 28.2),
    c = ring(46, 203, 39.4);
  for (let j = 0; j < 4; j++) face([e[j], e[(j + 1) % 4], c[(j + 1) % 4], c[j]], [0, 1, 0], trim);
  face(c, [0, 1, 0], pearl);
  for (const side of [-1, 1]) {
    const z = side === 1 ? 231 : -254;
    for (let j = -3; j <= 3; j++) {
      const x = -12 + 23 * j,
        v = z + side * 1.1;
      slab('wall', x - 11.3, 2.78, v - 1, x - 9.8, 26.35, v + 1, pearl);
      slab('glass', x - 8, 2.83, v - 0.3, x + 8, 8.68, v + 0.3, tint(glass, 0.74));
      if (tier > 0) {
        const at = (k) => [
          x + 10 * Math.cos((k * Math.PI) / 8),
          18 + 5.9 * Math.sin((k * Math.PI) / 8),
          v + side * 1.2,
        ];
        for (let k = 0; k < 8; k++) beam(out, 'trim', at(k), at(k + 1), 0.91, 0.9, pearl);
        if (tier === 2)
          for (let l = -4; l <= 4; l++)
            slab(
              'trim',
              x + l * 2 - 0.11,
              10.98,
              v - side - 0.14,
              x + l * 2 + 0.11,
              25.9,
              v - side + 0.14,
              trim,
            );
      }
    }
    const X = side === 1 ? 67 : -234,
      U = side === 1 ? 219 : -91;
    slab('roof', X, 18, -208, U, 19.4, 196, pearl);
    const n = [6, 16, 16][tier];
    for (let j = 0; j < n; j++) {
      const w = -208 + ((j + 0.5) * 404) / n;
      slab('glass', X + 0.5, 19.39, w - 1.79, U - 0.5, 19.75, w + 1.79, sky);
      if (tier > 0) slab('trim', X + 0.9, 17.08, w - 1.3, U - 0.9, 18.1, w + 1.3, trim);
      for (const x of side === 1 ? [122, 201] : [-215, -148]) {
        slab('wall', x - 1.1, -1.5, w - 1, x + 1.1, 17.98, w + 1, pale);
        if (tier === 2)
          for (const d of [-1, 1]) beam(out, 'trim', [x, 12, w], [x + d * 7, 17.9, w], 1, 1, pearl);
      }
    }
    if (side === 1 && tier > 0)
      for (let j = 0; j < 12; j++) {
        const w = -195 + 33.5 * j;
        slab('glass', -62.4, 39.38, w - 3, 38.4, 39.8, w + 3, sky);
      }
  }
  signboard(out, tier);
}
const signs = [
  [
    [
      [0.08, 0.93],
      [0.93, 0.93],
    ],
    [
      [0.15, 0.69],
      [0.85, 0.69],
      [0.85, 0.13],
      [0.15, 0.13],
      [0.15, 0.69],
    ],
    [
      [0.38, 0.92],
      [0.38, 0.51],
      [0.23, 0.36],
    ],
    [
      [0.61, 0.92],
      [0.61, 0.4],
      [0.82, 0.4],
    ],
  ],
  [
    [
      [0.48, 0.98],
      [0.55, 0.88],
    ],
    [
      [0.17, 0.72],
      [0.19, 0.85],
      [0.88, 0.85],
      [0.84, 0.71],
    ],
    [
      [0.11, 0.6],
      [0.9, 0.6],
    ],
    [
      [0.51, 0.75],
      [0.35, 0.33],
      [0.81, 0.11],
    ],
    [
      [0.71, 0.6],
      [0.57, 0.35],
      [0.21, 0.13],
    ],
  ],
  [
    [
      [0.41, 0.92],
      [0.41, 0.12],
    ],
    [
      [0.13, 0.67],
      [0.41, 0.67],
    ],
    [
      [0.1, 0.26],
      [0.41, 0.44],
    ],
    [
      [0.6, 0.92],
      [0.6, 0.23],
      [0.7, 0.15],
      [0.9, 0.15],
      [0.92, 0.36],
    ],
    [
      [0.61, 0.53],
      [0.88, 0.75],
    ],
  ],
  [
    [
      [0.24, 0.92],
      [0.32, 0.82],
    ],
    [
      [0.08, 0.77],
      [0.39, 0.77],
    ],
    [
      [0.12, 0.65],
      [0.19, 0.42],
    ],
    [
      [0.34, 0.66],
      [0.28, 0.39],
    ],
    [
      [0.05, 0.28],
      [0.41, 0.43],
    ],
    [
      [0.61, 0.96],
      [0.61, 0.54],
    ],
    [
      [0.6, 0.76],
      [0.91, 0.76],
    ],
    [
      [0.47, 0.53],
      [0.87, 0.53],
      [0.87, 0.15],
      [0.47, 0.15],
      [0.47, 0.53],
    ],
  ],
];
function signboard(out, tier) {
  if (tier === 0) return;
  for (let i = 0; i < signs.length; i++) {
    const x = -34.4 + i * 11.9;
    for (const walk of signs[i])
      for (let j = 0; j < walk.length - 1; j++) {
        const pt = ([a, b]) => [x + 8.75 * a, 27.33 + 8.65 * b, 247.4];
        beam(out, 'trim', pt(walk[j]), pt(walk[j + 1]), 0.6, 0.36, red);
      }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
