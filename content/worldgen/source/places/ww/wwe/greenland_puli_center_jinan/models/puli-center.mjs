import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.32 },
  trims: { slot: 'trim', graph: 'metal_painted', roughness: 0.67, metallic: 0.32 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86 },
  crown: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.64, metallic: 0.34 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
};
const panes = ['637c86', '59727e', '67828b', '607a85', '6b8690'].map(rgb);
const silver = rgb('a5b1af');
const pale = rgb('b7b9ae');
const stone = rgb('a4a59c');
const dark = rgb('536066');
const roof = rgb('738185');
const corners = Array.from({ length: 3 }, (_, i) => {
  const a = Math.PI / 2 + (2 * Math.PI * i) / 3;
  return [Math.cos(a), Math.sin(a)];
});
const rounded = corners.flatMap((point, i) =>
  [-0.11, -0.045, 0, 0.045, 0.11].map((n) => {
    if (n === 0) return point.map((v) => v * 0.968);
    const neighbor = corners[(i + (n < 0 ? 2 : 1)) % 3];
    return point.map((v, j) => v + (neighbor[j] - v) * Math.abs(n));
  }),
);
function ring(out, slot, profile, sides, color, cap = true) {
  lathe(
    out,
    slot,
    [0, 0],
    profile.map(([y, r]) => [y, r, r]),
    sides,
    color,
    { capTop: cap },
  );
}
function body(out, detail) {
  const yBands =
    detail === 'master'
      ? [
          [0, 27.0],
          [5.5, 27.0],
          [20.8, 26.4],
          [48.4, 26.4],
          [72.9, 25.8],
          [99.2, 25.9],
          [125, 25.5],
          [158, 25.1],
          [189, 24.9],
          [213, 24.6],
          [236.5, 24],
          [248.9, 23.7],
          [255.5, 23.4],
          [267, 21.9],
          [285, 17.6],
          [295, 12.2],
          [301.8, 5.8],
        ]
      : [
          [0, 27.0],
          [20.8, 26.4],
          [125, 25.5],
          [236.5, 24],
          [255.5, 23.4],
          [267, 21.9],
          [285, 17.6],
          [295, 12.2],
          [301.8, 5.8],
        ];
  const point = (ring, [y, r]) => [ring[0] * r, y, ring[1] * r];
  for (const [j, low] of yBands.slice(0, -1).entries()) {
    const high = yBands[j + 1];
    for (const [i, first] of rounded.entries()) {
      const second = rounded[(i + 1) % rounded.length];
      const a = point(first, low),
        b = point(second, low),
        c = point(second, high),
        d = point(first, high);
      const color = low[0] > 255 ? dark : panes[(i + Math.floor(j / 3)) % panes.length];
      tri(out, 'glass', b, a, d, color);
      tri(out, 'glass', b, d, c, color);
    }
  }
  // The rounded crown continues the tower envelope almost to its 303 m tip.
  const cap = yBands.at(-1);
  for (let i = 0; i < rounded.length; i++) {
    const next = (i + 1) % rounded.length;
    tri(out, 'crown', [0, cap[0], 0], point(rounded[next], cap), point(rounded[i], cap), roof);
  }
  if (detail === 'skyline') return;
  const count = detail === 'master' ? 15 : 7;
  const divisions = detail === 'master' ? 12 : 5;
  for (let side = 0; side < 3; side++) {
    const a = corners[side],
      b = corners[(side + 1) % 3];
    for (let i = 0; i < count; i++) {
      const q = 0.14 + (0.72 * (i + 0.5)) / count;
      const edge = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
      const at = (t) => {
        const radius = 26.2 - 2.55 * t;
        const swell = 0.23 + 0.67 * (0.5 + 0.5 * Math.sin(t * 5.7 * Math.PI + q * 8.8 + side));
        return [edge[0] * (radius + swell), 19 + t * 232.4, edge[1] * (radius + swell)];
      };
      for (let j = 0; j < divisions; j++)
        beam(
          out,
          'trims',
          at(j / divisions),
          at((j + 1) / divisions),
          0.18 + (i % 3) * 0.055,
          0.34,
          silver,
        );
    }
  }
}
function build(out, detail) {
  const sides = detail === 'master' ? 24 : detail === 'district' ? 14 : 8;
  abox(out, 'base', [-30, 0, -36], [34, 0.62, 21.5], stone);
  abox(out, 'wall', [-25, 0.62, -35], [33, 15.8, 21], stone);
  abox(out, 'glass', [-25.11, 3.6, -35.08], [33.11, 14.4, 21.1], dark);
  for (const y of [2.95, 7.1, 10.7, 14.65]) {
    abox(out, 'trims', [-25.31, y, -35.13], [33.31, y + 0.26, 21.27], silver);
  }
  abox(out, 'wall', [-23.8, 15.5, -33.8], [31.6, 19.0, 20.1], pale);
  body(out, detail);
  if (detail !== 'skyline') {
    for (const vertex of rounded) {
      const top = [
        [252, 23.65],
        [267, 22.1],
        [285, 17.8],
        [295, 12.4],
        [301.85, 5.95],
      ].map(([y, r]) => [vertex[0] * r, y, vertex[1] * r]);
      for (let i = 1; i < top.length; i++)
        beam(out, 'trims', top[i - 1], top[i], 0.43, 0.53, silver);
    }
  }
  ring(
    out,
    'crown',
    [
      [301.7, 2.7],
      [303, 0.65],
    ],
    sides,
    roof,
  );
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
