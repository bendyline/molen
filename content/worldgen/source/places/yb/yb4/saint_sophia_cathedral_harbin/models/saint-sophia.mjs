import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  bands: { slot: 'trim', graph: 'stone_granite', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.18 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.38 },
};
const brick = rgb('9a6357');
const darkBrick = rgb('8c594f');
const trim = rgb('c2a991');
const green = rgb('487467');
const glass = rgb('485053');
const stone = rgb('aaa193');
const gold = rgb('c6a063');
const corners = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

function solid(out, slot, center, profile, sides, color, rotation = 0) {
  lathe(
    out,
    slot,
    center,
    profile.map(([y, rx, rz = rx]) => [y, rx, rz]),
    sides,
    color,
    { rotation },
  );
}
function cross(out, x, y, z, scale) {
  const half = 0.49 * scale;
  beam(out, 'bands', [x, y, z], [x, y + scale, z], 0.1 * scale, 0.1 * scale, gold);
  beam(
    out,
    'bands',
    [x - half, y + 0.69 * scale, z],
    [x + half, y + 0.69 * scale, z],
    0.095 * scale,
    0.094 * scale,
    gold,
  );
}
function axisFacade(axis, fixed, offset) {
  if (axis === 'north') return (u, y, p) => [u + offset, y, fixed - p];
  if (axis === 'south') return (u, y, p) => [-u + offset, y, fixed + p];
  if (axis === 'east') return (u, y, p) => [fixed + p, y, u + offset];
  return (u, y, p) => [fixed - p, y, -u + offset];
}
function arch(out, mount, base, width, h, depth, detail) {
  const points = (w, sill, rise) => [
    [-w, sill],
    [-w, sill + rise - w],
    [-w * 0.86, sill + rise - w * 0.5],
    [-w * 0.5, sill + rise - w * 0.14],
    [0, sill + rise],
    [w * 0.5, sill + rise - w * 0.14],
    [w * 0.86, sill + rise - w * 0.5],
    [w, sill + rise - w],
    [w, sill],
  ];
  const frame = points(width * 0.57, base - 0.17, h + 0.36);
  const pane = points(width * 0.5, base, h);
  const center = mount(0, base + h * 0.5, depth + 0.012);
  for (let i = 0; i < pane.length - 1; i++) {
    const [a, b] = pane[i],
      [c, d] = pane[i + 1];
    tri(out, 'glass', center, mount(a, b, depth + 0.014), mount(c, d, depth + 0.014), glass);
    const [e, f] = frame[i],
      [g, j] = frame[i + 1];
    quad4(
      out,
      'bands',
      mount(e, f, depth),
      mount(g, j, depth),
      mount(c, d, depth + 0.014),
      mount(a, b, depth + 0.014),
      trim,
    );
  }
  if (detail === 'master') {
    beam(
      out,
      'bands',
      mount(0, base, depth + 0.05),
      mount(0, base + h - 0.08, depth + 0.05),
      0.075,
      0.07,
      trim,
    );
    beam(
      out,
      'bands',
      mount(-width * 0.44, base + h * 0.55, depth + 0.05),
      mount(width * 0.44, base + h * 0.55, depth + 0.05),
      0.075,
      0.07,
      trim,
    );
  }
}
function hips(out, center, footprint, y0, y1) {
  const [w, l] = footprint;
  solid(
    out,
    'roof',
    center,
    [
      [y0, w, l],
      [y0 + 0.28, w, l],
      [y1, w * 0.24, l * 0.28],
    ],
    4,
    green,
    Math.PI / 4,
  );
}
function build(out, detail) {
  const skyline = detail === 'skyline';
  const s = detail === 'master' ? 32 : detail === 'district' ? 16 : 6;
  abox(out, 'footing', [-9, 0, -18.35], [9, 0.72, 20.1], stone);
  abox(out, 'footing', [-17.85, 0, -7.2], [17.85, 0.72, 7.2], stone);
  abox(out, 'brick', [-8.4, 0.65, -17.7], [8.4, 16.7, 19.4], brick);
  abox(out, 'brick', [-17.1, 0.65, -6.65], [17.1, 15.75, 6.65], brick);
  abox(out, 'brick', [-9.8, 1.0, -9.3], [9.8, 21.5, 9.3], brick);
  abox(out, 'bands', [-9.98, 21.37, -9.51], [9.98, 22.1, 9.51], trim);
  for (const x of [-13.25, 13.25]) hips(out, [x, 0], [6.75, 10.25], 15.65, 21.2);
  hips(out, [0, -13.4], [12.18, 6.8], 16.5, 21.9);
  hips(out, [0, 13.65], [12.2, 8.65], 16.5, 22.2);
  solid(
    out,
    'brick',
    [0, 0],
    [
      [22.1, 8.14],
      [29.7, 8.1],
      [32.2, 7.78],
    ],
    s,
    darkBrick,
  );
  solid(
    out,
    'bands',
    [0, 0],
    [
      [31.9, 7.83],
      [32.22, 8.23],
      [32.65, 8.23],
      [32.96, 7.95],
    ],
    s,
    trim,
  );
  solid(
    out,
    'roof',
    [0, 0],
    [
      [32.72, 7.77],
      [34.1, 8.37],
      [36.5, 8.62],
      [38.7, 8.12],
      [41, 6.85],
      [43.55, 4.88],
      [45.55, 2.55],
      [47.8, 1.03],
      [48.2, 0.65],
    ],
    s,
    green,
  );
  solid(
    out,
    'bands',
    [0, 0],
    [
      [47.85, 0.58],
      [49.7, 0.51],
      [50.35, 0.74],
      [50.71, 0.5],
    ],
    Math.min(12, s),
    gold,
  );
  cross(out, 0, 50.65, 0, 2.7);
  for (const [cx, cz] of corners) {
    const p = [cx * 7.38, cz * 7.2];
    solid(
      out,
      'brick',
      p,
      [
        [19.7, 1.95],
        [26.7, 1.63],
        [27.1, 1.82],
      ],
      Math.min(12, s),
      darkBrick,
    );
    solid(
      out,
      'roof',
      p,
      [
        [27.06, 1.75],
        [28.25, 2.03],
        [29.3, 1.77],
        [29.95, 1.16],
        [31.1, 0.3],
        [31.45, 0.19],
      ],
      Math.min(12, s),
      green,
    );
    if (!skyline) cross(out, p[0], 31.44, p[1], 0.97);
  }
  abox(out, 'brick', [-4.25, 0.68, 15.6], [4.25, 21.0, 20.45], darkBrick);
  solid(
    out,
    'brick',
    [0, 17.55],
    [
      [20.92, 4.03, 3.1],
      [27.9, 3.75, 2.95],
    ],
    8,
    darkBrick,
  );
  solid(
    out,
    'roof',
    [0, 17.55],
    [
      [27.73, 3.9, 3.15],
      [29.1, 3.92, 3.16],
      [33.0, 2.25, 1.94],
      [36.3, 0.57, 0.51],
      [37.35, 0.3, 0.3],
    ],
    8,
    green,
    Math.PI / 8,
  );
  cross(out, 0, 37.2, 17.55, 1.72);
  if (skyline) return;
  for (const [axis, depth, positions] of [
    ['north', -17.7, [-4.05, 0, 4.05]],
    ['south', 19.4, [-5.95, 5.95]],
    ['west', -17.1, [-3.55, 0, 3.55]],
    ['east', 17.1, [-3.55, 0, 3.55]],
  ]) {
    for (const u of positions) {
      const mount = axisFacade(axis, depth, u);
      arch(out, mount, 4.25, 1.55, 5.8, 0.05, detail);
      arch(out, mount, 12.3, 1.18, 2.16, 0.05, detail);
    }
  }
  arch(out, axisFacade('south', 20.45, 0), 0.72, 2.29, 6.1, 0.05, detail);
  arch(out, axisFacade('south', 20.45, 0), 13.7, 1.83, 3.76, 0.05, detail);
  for (const [axis, depth] of [
    ['north', -17.7],
    ['south', 19.4],
    ['west', -17.1],
    ['east', 17.1],
  ]) {
    const mount = axisFacade(axis, depth, 0);
    for (const y of [2.55, 10.41, 14.55]) {
      const length = axis === 'north' || axis === 'south' ? 8.38 : 6.63;
      beam(out, 'bands', mount(-length, y, 0.12), mount(length, y, 0.12), 0.12, 0.22, trim);
    }
  }
  if (detail === 'master')
    for (let i = 0; i < 16; i++) {
      const angle = ((i + 0.5) * Math.PI) / 8;
      const r = 8.076;
      const mount = (x, y, p) => [
        (r + p) * Math.cos(angle) + x * Math.sin(angle),
        y,
        (r + p) * Math.sin(angle) - x * Math.cos(angle),
      ];
      arch(out, mount, 23.35, 1.02, 5.6, 0.059, detail);
    }
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
