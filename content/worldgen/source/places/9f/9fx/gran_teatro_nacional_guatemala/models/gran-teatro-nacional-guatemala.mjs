import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  tile: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.33 },
};
const foundation = rgb('95968a');
const stone = rgb('a8a497');
const white = rgb('dedac9');
const cream = rgb('c3c0af');
const plaster = rgb('cdccba');
const underside = rgb('9da79e');
const pane = ['557074', '617779', '657a7c', '5a7477'].map(rgb);
const blue = ['5f7f91', '698796', '6c8697', '526f83'].map(rgb);
const outline = [
  [-49, -18],
  [-33, -36],
  [-11, -40],
  [20, -38],
  [39, -30],
  [49, -15],
  [51, 6],
  [45, 21],
  [35, 28],
  [17, 32],
  [-3, 35],
  [-24, 33],
  [-41, 25],
  [-50, 13],
];

function volume(out, slot, lower, upper, low, high, colors, cap = false) {
  const cx = upper.reduce((x, p) => x + p[0] / upper.length, 0),
    cz = upper.reduce((z, p) => z + p[1] / upper.length, 0);
  for (let j = 0; j < upper.length; j++) {
    const k = (j + 1) % upper.length;
    const a = [lower[j][0], low, lower[j][1]],
      b = [lower[k][0], low, lower[k][1]];
    const c = [upper[j][0], high, upper[j][1]],
      d = [upper[k][0], high, upper[k][1]];
    quad4(out, slot, a, c, d, b, colors[j % colors.length]);
    if (cap) tri(out, 'roof', [cx, high, cz], d, c, colors[0]);
  }
}
const scale = (ring, x, z, dx = 0, dz = 0) => ring.map(([px, pz]) => [px * x + dx, pz * z + dz]);
function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, paint) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], paint);
  volume(out, 'base', outline, outline, 0, 0.5, [foundation], true);
  volume(
    out,
    'wall',
    scale(outline, 0.995, 0.99),
    scale(outline, 0.952, 0.951),
    0.49,
    5.12,
    [stone, cream, cream, plaster],
    true,
  );
  volume(
    out,
    'wall',
    scale(outline, 0.908, 0.891, 0, -0.25),
    scale(outline, 0.89, 0.86, -0.21, -0.66),
    4.95,
    13.96,
    [plaster, white, plaster, cream],
    true,
  );
  const gallery = scale(outline, 0.938, 0.92, 0.56, 1.48);
  volume(out, 'wall', scale(outline, 0.9, 0.866, 0.15, 0.78), gallery, 13.74, 15.85, [white], true);
  const next = scale(outline, 0.837, 0.769, -1.96, -2.79);
  volume(
    out,
    'wall',
    next,
    scale(outline, 0.763, 0.713, -2.01, -3.92),
    15.83,
    19.41,
    [plaster, white, plaster],
    true,
  );
  volume(
    out,
    'wall',
    scale(outline, 0.786, 0.73, -2.21, -4.26),
    scale(outline, 0.797, 0.751, -2.15, -4.64),
    19.27,
    20.63,
    [white],
    true,
  );
  const base = [
    [-24, -27],
    [14, -29],
    [27, -20],
    [29, -4],
    [18, 5],
    [-22, 7],
    [-29, -5],
  ];
  const shoulder = [
    [-24, -26],
    [14, -27],
    [24, -19],
    [24, -6],
    [13, 1],
    [-20, 2],
    [-26, -6],
  ];
  const crest = [
    [-17, -22],
    [11, -22],
    [18, -15],
    [14, -8],
    [7, -4],
    [-15, -4],
    [-19, -10],
  ];
  volume(out, 'tile', base, shoulder, 20.17, 25.6, blue);
  volume(out, 'tile', shoulder, crest, 25.58, 35.21, blue, true);
  volume(out, 'tile', crest, scale(crest, 0.94, 0.93, -0.54, -0.22), 35.2, 36.06, [blue[1]], true);
  box('wall', -36.13, 12.87, -27.65, -27.52, 26.17, -14.23, plaster);
  box('roof', -36.35, 25.88, -27.86, -27.2, 26.49, -14.03, cream);
  box('tile', 30.07, 15.6, -26.6, 38.68, 22.13, -14.16, blue[2]);
  for (const [a, b] of [
    [6, 7],
    [7, 8],
    [8, 9],
    [9, 10],
    [10, 11],
    [11, 12],
    [12, 13],
  ]) {
    const [x, z] = outline[a],
      [x1, z1] = outline[b];
    const count = detail === 0 ? 2 : detail === 1 ? 4 : 7;
    for (let i = 0; i < count; i++) {
      const u0 = (i + 0.085) / count,
        u1 = (i + 0.941) / count;
      const p = (u, y, factor) => {
        const px = x + (x1 - x) * u,
          pz = z + (z1 - z) * u;
        return [px * factor, y, pz * factor + 0.13];
      };
      quad4(
        out,
        'glass',
        p(u1, 6.14, 0.918),
        p(u0, 6.14, 0.918),
        p(u0, 12.83, 0.904),
        p(u1, 12.83, 0.904),
        pane[(i + a) % pane.length],
      );
      if (detail > 0)
        quad4(
          out,
          'tile',
          p(u1, 10.19, 0.91),
          p(u0, 10.19, 0.91),
          p(u0, 10.45, 0.91),
          p(u1, 10.45, 0.91),
          blue[(i + a) % blue.length],
        );
    }
  }
  const stepCount = detail === 0 ? 5 : detail === 1 ? 10 : 15,
    tread = 12.5 / (stepCount - 1);
  for (let i = 0; i < stepCount; i++) {
    const w = 22.18 - i * 0.27,
      z = 42.95 - i * tread;
    box('base', -w, 0, z - tread - 0.04, w, (5.19 * (i + 1)) / stepCount, z, stone);
  }
  box('base', -23.31, 0, 24.91, 22.96, 5.11, 30.66, stone);
  box('wall', -28.3, 0.45, 26.41, -23.53, 5.46, 31.56, underside);
  box('wall', 23.22, 0.45, 26.41, 28.3, 5.46, 31.56, underside);
  const portal = [
    [-22, 20],
    [23, 20],
    [32, 24.3],
    [23, 32.17],
    [1, 37.36],
    [-22, 33],
    [-33, 25],
  ];
  volume(out, 'wall', portal, scale(portal, 0.989, 0.981), 10.55, 11.66, [white], true);
  for (const [x, z] of [
    [-20.94, 29.25],
    [-11.15, 31.7],
    [12.17, 31.12],
    [21.84, 29.27],
  ]) {
    box('wall', x - 0.27, 5.11, z - 0.31, x + 0.27, 10.77, z + 0.31, white);
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
