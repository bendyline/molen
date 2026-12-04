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
const profile = (x, z) => 31.7 + 3.8 * (1 - (x * x) / (220 * 220)) - (3.25 * z * z) / (275 * 275);
const at = (x, z, y = 0) => [x, profile(x, z) + y, z];
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function northSouthRoof(out, tier) {
  const nx = [5, 12, 32][tier],
    nz = [7, 17, 32][tier];
  for (let i = 0; i < nx; i++) {
    const x = -220 + (440 * i) / nx,
      u = -220 + (440 * (i + 1)) / nx;
    for (let j = 0; j < nz; j++) {
      const z = -275 + (550 * j) / nz,
        v = -275 + (550 * (j + 1)) / nz;
      const panel = [at(x, z), at(u, z), at(u, v), at(x, v)];
      surface(out, 'roof', panel, [0, 1, 0], tint(pearl, 0.963 + 0.011 * (i % 5)));
      if (tier > 0)
        surface(
          out,
          'roof',
          panel.map(([a, y, b]) => [a, y - 1.7, b]),
          [0, -1, 0],
          tint(trim, 0.94),
        );
      if (i === 0)
        surface(
          out,
          'trim',
          [at(x, z), at(x, v), at(x, v, -1.7), at(x, z, -1.7)],
          [-1, 0, 0],
          trim,
        );
      if (i === nx - 1)
        surface(out, 'trim', [at(u, z), at(u, v), at(u, v, -1.7), at(u, z, -1.7)], [1, 0, 0], trim);
      if (j === 0)
        surface(
          out,
          'trim',
          [at(x, z), at(u, z), at(u, z, -1.7), at(x, z, -1.7)],
          [0, 0, -1],
          trim,
        );
      if (j === nz - 1)
        surface(out, 'trim', [at(x, v), at(u, v), at(u, v, -1.7), at(x, v, -1.7)], [0, 0, 1], trim);
    }
  }
  const wells = [
    [-166, -147, -202, 198],
    [-111, -94, -209, 203],
    [-36, -18, -214, 207],
    [18, 36, -214, 207],
    [94, 111, -209, 203],
    [147, 166, -202, 198],
  ];
  const divisions = [5, 11, 22][tier];
  for (const [x, u, lo, hi] of wells) {
    const m = (x + u) / 2;
    for (let i = 0; i < divisions; i++) {
      const z = lo + ((hi - lo) * i) / divisions,
        v = lo + ((hi - lo) * (i + 1)) / divisions;
      const panel = [at(x, z, 0.49), at(u, z, 0.49), at(u, v, 0.49), at(x, v, 0.49)];
      surface(out, 'glass', panel, [0, 1, 0], tint(sky, 0.89 + 0.029 * (i % 5)));
      if (tier === 0) continue;
      surface(
        out,
        'trim',
        [at(x, z, 0.52), at(u, z, 0.52), at(u, z + 0.37, 0.52), at(x, z + 0.37, 0.52)],
        [0, 1, 0],
        trim,
      );
      surface(
        out,
        'trim',
        [
          at(m - 0.16, z, 0.52),
          at(m + 0.16, z, 0.52),
          at(m + 0.16, v, 0.52),
          at(m - 0.16, v, 0.52),
        ],
        [0, 1, 0],
        trim,
      );
    }
  }
}
function entrances(out, tier) {
  const count = [11, 23, 29][tier];
  for (const sign of [-1, 1]) {
    const z = sign * 258.2;
    const dir = [0, 0, sign];
    for (let i = 0; i < count; i++) {
      const x = -212 + (424 * i) / count,
        u = -212 + (424 * (i + 1)) / count;
      const panel = (h, t, zOffset) => [t, h, z + sign * zOffset];
      const wallHeight = profile((x + u) / 2, z) - 2.0;
      surface(
        out,
        'glass',
        [panel(3.25, x, 0), panel(3.25, u, 0), panel(wallHeight, u, 0), panel(wallHeight, x, 0)],
        dir,
        tint(glass, 0.89 + 0.049 * (i % 5)),
      );
      const width = tier === 0 ? 3.6 : 2.1;
      box(
        out,
        'wall',
        [x - 0.42 * width, 3.0, z + sign * 9.2 - 1.3],
        [x + 0.58 * width, profile(x, z) - 1.95, z + sign * 9.2 + 1.3],
        pale,
      );
      const band = (h, zOff) =>
        surface(
          out,
          'trim',
          [
            panel(h, x, zOff),
            panel(h, u, zOff),
            panel(h + 0.56, u, zOff),
            panel(h + 0.56, x, zOff),
          ],
          dir,
          trim,
        );
      band(12.3, 0.3);
      band(21.0, 0.3);
      if (tier > 0)
        for (let j = 1; j < 4; j++) {
          const a = (j / 4) * (u - x) + x,
            w = 0.127;
          surface(
            out,
            'trim',
            [
              panel(3.36, a - w, 0.2),
              panel(3.36, a + w, 0.2),
              panel(wallHeight, a + w, 0.2),
              panel(wallHeight, a - w, 0.2),
            ],
            dir,
            tint(trim, 0.87),
          );
        }
    }
    const slabZ = sign * 266;
    box(out, 'wall', [-215.25, 4.18, slabZ - 1.0], [215.25, 5.12, slabZ + 1.0], pearl);
    box(out, 'roof', [-217.55, 23.09, slabZ - 5.8], [217.55, 24.1, slabZ + 5.8], pearl);
  }
}
function grade(out, tier) {
  box(out, 'base', [-220, 0, -267.8], [220, 3.36, 268], stone);
  for (const x of [-215, 215]) {
    box(out, 'wall', [x - 1.65, 3.3, -258.1], [x + 1.65, 29.7, 258.1], pale);
    box(out, 'wall', [x - 1.72, 15.0, -258.5], [x + 1.72, 16.2, 258.5], stone);
  }
  if (tier === 0) return;
  for (const sign of [-1, 1])
    for (let k = 0; k < 7; k++) {
      const z = 267.15 + 1.85 * k,
        w = sign * z;
      box(
        out,
        'base',
        [-191, 0, Math.min(w, w + 1.85 * sign)],
        [191, 3.33 - 0.44 * k, Math.max(w, w + 1.85 * sign)],
        tint(pale, 0.95 + 0.018 * (k % 4)),
      );
    }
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
    const x = -22.4 + i * 11.9;
    for (const walk of signs[i])
      for (let j = 0; j < walk.length - 1; j++) {
        const pt = ([a, b]) => [x + 8.75 * a, 27.33 + 8.65 * b, 275.3];
        beam(out, 'trim', pt(walk[j]), pt(walk[j + 1]), 0.6, 0.36, red);
      }
  }
}
function build(out, tier) {
  grade(out, tier);
  entrances(out, tier);
  northSouthRoof(out, tier);
  signboard(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
