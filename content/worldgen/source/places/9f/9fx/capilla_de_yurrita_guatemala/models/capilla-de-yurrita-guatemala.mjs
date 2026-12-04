import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'brick', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.84 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const red = rgb('ad6559');
const salmon = rgb('bc7965');
const dark = rgb('885348');
const violet = rgb('6f5a58');
const tiles = ['956358', 'a66b5d', 'b47766', '986457'].map(rgb);
const stone = rgb('b69678');
const cream = rgb('d1b596');
const base = rgb('a49785');
const glass = rgb('4c5757');

function courses(out, slot, x, z, profiles, count, colors, angle = 0) {
  const point = (i, a) => [
    x + Math.cos(a) * profiles[i][1],
    profiles[i][0],
    z + Math.sin(a) * profiles[i][1],
  ];
  for (let j = 0; j < count; j++) {
    const a = angle + (j / count) * 2 * Math.PI,
      b = angle + ((j + 1) / count) * 2 * Math.PI;
    for (let i = 1; i < profiles.length; i++) {
      const color = colors[(j + i) % colors.length];
      if (profiles[i][1] === 0)
        tri(out, slot, point(i - 1, a), point(i, a), point(i - 1, b), color);
      else quad4(out, slot, point(i - 1, a), point(i, a), point(i, b), point(i - 1, b), color);
    }
  }
}
function clock(out, F, y, detail) {
  const count = detail === 0 ? 8 : detail === 1 ? 14 : 20;
  const ring = (a, r, d) => F.P(r * Math.cos(a), y + r * Math.sin(a), d);
  for (let j = 0; j < count; j++) {
    const a = (j / count) * 2 * Math.PI,
      b = ((j + 1) / count) * 2 * Math.PI;
    tri(out, 'glass', F.P(0, y, 0.04), ring(a, 0.81, 0.04), ring(b, 0.81, 0.04), violet);
    quad4(
      out,
      'trim',
      ring(a, 0.8, 0.056),
      ring(a, 0.96, 0.056),
      ring(b, 0.96, 0.056),
      ring(b, 0.8, 0.056),
      cream,
    );
  }
  if (detail > 0) {
    const pin = F.P(0, y, 0.075);
    beam(out, 'trim', pin, F.P(-0.32, y + 0.29, 0.075), 0.052, 0.048, cream);
    beam(out, 'trim', pin, F.P(0.47, y + 0.41, 0.075), 0.052, 0.049, cream);
  }
}
function make(out, detail) {
  const box = (s, x0, y0, z0, x1, y1, z1, color) => abox(out, s, [x0, y0, z0], [x1, y1, z1], color);
  box('base', -9.39, 0, -14.22, 9.83, 0.56, 14.94, base);
  box('wall', -6.38, 0.55, -12.86, 7.29, 10.19, 11.22, red);
  box('wall', 6.93, 0.54, -8.73, 9.37, 7.19, 7.54, salmon);
  box('wall', -8.84, 0.55, -8.43, -6.01, 7.77, 5.43, salmon);
  box('trim', -6.58, 9.64, -13.1, 7.48, 10.21, 11.45, stone);
  quad4(
    out,
    'tile',
    [-6.61, 10.2, 10.59],
    [0.53, 14.89, 10.59],
    [0.53, 14.89, -13.28],
    [-6.61, 10.2, -13.28],
    tiles[0],
  );
  quad4(
    out,
    'tile',
    [0.53, 14.89, -13.28],
    [0.53, 14.89, 10.59],
    [7.53, 10.2, 10.59],
    [7.53, 10.2, -13.28],
    tiles[1],
  );
  tri(out, 'wall', [7.31, 10.14, -13.02], [-6.4, 10.14, -13.02], [0.53, 14.83, -13.02], red);
  tri(out, 'wall', [-6.4, 10.14, 10.55], [7.31, 10.14, 10.55], [0.53, 14.83, 10.55], salmon);

  const x = -4.45,
    z = 6.72,
    corner = Math.PI / 4;
  courses(
    out,
    'wall',
    x,
    z,
    [
      [0.54, 4.12],
      [7.31, 4.07],
      [11.62, 3.61],
      [14.61, 3.31],
      [17.15, 2.7],
    ],
    4,
    [red, salmon, dark, red],
    corner,
  );
  courses(
    out,
    'trim',
    x,
    z,
    [
      [11.54, 3.73],
      [12.08, 3.74],
      [12.37, 3.61],
    ],
    4,
    [stone, cream],
    corner,
  );
  courses(
    out,
    'trim',
    x,
    z,
    [
      [16.75, 2.9],
      [17.23, 2.9],
      [17.54, 2.67],
    ],
    4,
    [cream, stone],
    corner,
  );
  courses(
    out,
    'tile',
    x,
    z,
    [
      [17.35, 2.69],
      [18.78, 2.29],
      [20.24, 1.72],
      [21.64, 1.16],
      [23.64, 0.53],
      [24.41, 0.2],
      [24.76, 0],
    ],
    detail === 0 ? 8 : detail === 1 ? 12 : 16,
    tiles,
    corner,
  );
  box('trim', x - 0.092, 24.69, z - 0.089, x + 0.092, 25.4, z + 0.09, cream);
  box('trim', x - 0.33, 25.12, z - 0.079, x + 0.33, 25.25, z + 0.08, cream);
  for (const [x0, z0, height] of [
    [-6.98, 9.1, 13.42],
    [6.42, 8.31, 14.04],
    [-7.06, -6.51, 10.95],
    [7.98, -9.56, 12.18],
  ]) {
    courses(
      out,
      'wall',
      x0,
      z0,
      [
        [0.55, 1.18],
        [height - 3.03, 1.19],
        [height - 2.66, 1.07],
      ],
      6,
      [red, salmon],
    );
    courses(
      out,
      'trim',
      x0,
      z0,
      [
        [height - 3.24, 1.29],
        [height - 2.87, 1.24],
      ],
      6,
      [stone],
    );
    courses(
      out,
      'tile',
      x0,
      z0,
      [
        [height - 2.8, 1.2],
        [height - 1.72, 0.76],
        [height - 0.52, 0.27],
        [height, 0],
      ],
      8,
      tiles,
    );
  }
  box('base', -4.81, 0, 11.12, 5.7, 0.24, 15.33, base);
  box('base', -4.57, 0.23, 11.26, 5.43, 0.45, 14.36, stone);
  box('wall', -4.58, 0.45, 10.12, 5.47, 8.82, 12.53, red);
  const front = facade([0, 12.54], [1, 0]);
  opening(out, front, 0.52, 0.59, 3.17, 6.43, {
    head: 'pointed',
    rise: 1.73,
    d: 0.09,
    frameSlot: 'trim',
    glassSlot: 'glass',
    frameWidth: 0.29,
    frameDepth: 0.19,
    glass,
    frame: cream,
    sill: false,
  });
  for (const vx of [-2.56, 3.66]) {
    box('trim', vx - 0.228, 0.55, 12.51, vx + 0.228, 8.47, 12.97, stone);
    box('trim', vx - 0.38, 5.84, 12.56, vx + 0.38, 6.18, 13.1, cream);
  }
  box('trim', -4.6, 8.48, 12.46, 5.54, 8.83, 12.81, stone);
  box('wall', x - 2.21, 13.8, z - 1.98, x + 2.47, 15.93, z + 2.47, red);
  clock(out, facade([x, z + 2.48], [1, 0]), 14.866, detail);
  if (detail === 0) return;
  clock(out, facade([x + 2.48, z], [0, -1]), 14.866, detail);
  clock(out, facade([x - 2.22, z], [0, 1]), 14.866, detail);
  for (const side of [-1, 1]) {
    const F = facade([side < 0 ? -8.85 : 9.38, 0], [0, -side]);
    for (const position of [-5.72, -1.8, 2.15, 5.04]) {
      opening(out, F, -side * position, 3.04, 0.93, 3.45, {
        head: 'pointed',
        rise: 0.84,
        d: 0.051,
        frameSlot: 'trim',
        glassSlot: 'glass',
        frameWidth: 0.09,
        frameDepth: 0.1,
        glass,
        frame: cream,
        sill: false,
      });
    }
  }
  for (const [cx, cz, y] of [
    [-3.56, 10.71, 9.26],
    [4.86, 10.79, 9.33],
    [x, z + 2.32, 12.49],
  ]) {
    box('trim', cx - 1.1, y, cz - 0.51, cx + 1.1, y + 0.24, cz + 0.88, cream);
    for (const dx of [-0.83, -0.42, 0, 0.42, 0.83])
      box(
        'trim',
        cx + dx - 0.053,
        y + 0.23,
        cz + 0.73,
        cx + dx + 0.053,
        y + 0.94,
        cz + 0.83,
        stone,
      );
    box('trim', cx - 1.1, y + 0.86, cz + 0.69, cx + 1.1, y + 1.02, cz + 0.9, cream);
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
