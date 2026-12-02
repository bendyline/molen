import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  slats: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.68, metallic: 0.22 },
  strut: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.17 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.2 },
};
const white = ['d1d4ca', 'ccd1c8', 'c1c8c1', 'd9dad0'].map(rgb);
const pale = rgb('b4b8ad');
const metal = rgb('9eaaa5');
const stone = rgb('aaa696');
const glass = rgb('607985');
const dark = rgb('6e7b76');
const hills = [
  [-51, -19, 50.75],
  [39, -32, 43.2],
  [24, 46, 38.5],
];
function hall(out, detail, shape) {
  const [x, z, rx, rz, top] = shape;
  const n = detail === 'master' ? 28 : detail === 'district' ? 16 : 8;
  lathe(
    out,
    'wall',
    [x, z],
    [
      [3.45, rx, rz],
      [13.0, rx * 0.98, rz * 0.98],
      [top - 2.5, rx * 0.79, rz * 0.84],
    ],
    n,
    pale,
  );
  lathe(
    out,
    'glass',
    [x, z],
    [
      [4.5, rx * 1.007, rz * 1.009],
      [13.6, rx * 0.982, rz * 0.981],
    ],
    n,
    glass,
    { capTop: false },
  );
  lathe(
    out,
    'strut',
    [x, z],
    [
      [13.55, rx * 0.982, rz * 0.981],
      [14.1, rx * 0.997, rz * 0.994],
    ],
    n,
    metal,
    { capTop: false },
  );
}
function frame(out, detail) {
  const n = detail === 'master' ? 58 : detail === 'district' ? 34 : 14;
  const layers = detail === 'master' ? 22 : detail === 'district' ? 11 : 5;
  function map(u, v) {
    const a = u * 2 * Math.PI;
    const x = 107 * v * Math.cos(a),
      z = 103 * v * Math.sin(a);
    const hill = (cx, cz, top) =>
      Math.max(0, top - ((x - cx) * (x - cx) + (z - cz) * (z - cz)) * 0.0088);
    const y = Math.max(22.4, hill(...hills[0]), hill(...hills[1]), hill(...hills[2]));
    return [x, y, z];
  }
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 0.66) / n;
    for (let j = 1; j < layers; j++) {
      const bot = Math.max(0.135, j / layers),
        top = (j + 1) / layers;
      if (top <= bot) continue;
      const p = map(a, bot),
        q = map(b, bot),
        r = map(b, top),
        s = map(a, top);
      tri(out, 'slats', p, q, r, white[i % white.length]);
      tri(out, 'slats', p, r, s, white[i % white.length]);
      if (detail !== 'skyline') {
        const under = ([x, y, z]) => [x, y - 0.22, z];
        tri(out, 'slats', under(p), under(r), under(q), pale);
        tri(out, 'slats', under(p), under(s), under(r), pale);
      }
    }
    if (detail !== 'skyline' && i % 2 === 0) {
      const edge = map(a, 0.94);
      const p = [edge[0] * 0.95, 3.1, edge[2] * 0.95];
      beam(out, 'strut', p, edge, 0.46, 0.42, metal);
    }
  }
  // The operatic crown reaches the published absolute building height above the local plinth.
  const [x, z, y] = hills[0];
  const rim = [
    [x - 11, y - 0.96, z],
    [x, y - 0.85, z - 10],
    [x + 11, y - 0.92, z],
    [x, y - 0.81, z + 10],
  ];
  for (let i = 0; i < rim.length; i++)
    tri(out, 'slats', [x, y, z], rim[(i + 1) % 4], rim[i], white[0]);
}
function build(out, detail) {
  abox(out, 'plinth', [-108, 0, -102], [108, 1.4, 103], stone);
  abox(out, 'wall', [-101, 1.4, -97], [101, 3.43, 97], pale);
  abox(out, 'glass', [-88, 1.63, 96.75], [88, 3.37, 97.38], dark);
  for (const h of [
    [-51, -19, 40, 47, 44],
    [39, -32, 34, 37, 35],
    [24, 46, 31, 29, 31],
  ])
    hall(out, detail, h);
  frame(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
