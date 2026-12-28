import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  eave: { slot: 'trim', graph: 'concrete_boardformed', roughness: 0.88 },
  step: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
};
const limestone = ['b6ad99', 'beb39e', 'bdb4a4', 'b7ad9c'].map(rgb);
const slate = ['4e554f', '454c4e', '515857', '494f51'].map(rgb);
const glass = ['6d7b7a', '647776', '667875', '71807e'].map(rgb);
const stone = rgb('a9a697'),
  beamColor = rgb('9da197');
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
function volume(out, plan, bands, base, top) {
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

const plan = [
  [-80.2, 61.5],
  [-81.5, 39.5],
  [-65.3, 38.6],
  [-69.6, -33.2],
  [-86.7, -32.2],
  [-88, -54.3],
  [33, -61.5],
  [35.4, -21.2],
  [42.9, -21.7],
  [41.9, -38.7],
  [78, -40.8],
  [78.4, -34.7],
  [85.7, -35.2],
  [88, 3.9],
  [76.5, 4.6],
  [77.2, 15.9],
  [69.3, 25],
  [48.4, 26.3],
  [47.9, 18.3],
  [39.2, 18.8],
  [41.3, 54.2],
];
const roof = [
  [-84, -12],
  [-82, 25],
  [-48, 46],
  [60, 10],
  [59, -18],
  [-53, -39],
];
function make(out, detail) {
  const bands = [
    [-5],
    [2.5, 'step', stone],
    [10.7, 'wall', limestone[0]],
    [13.6, 'glass', glass[1]],
    [18, 'wall', limestone[1]],
  ];
  volume(
    out,
    [...plan, [0, 56.7], [0, 12], [-50, 12], [-50, 59.7]],
    bands,
    ['step', stone],
    ['roof', limestone[3]],
  );
  volume(
    out,
    roof,
    [[30], [31, 'eave', limestone[3]], [35.7, 'roof', slate[1]], [36, 'trim', slate[0]]],
    ['eave', slate[3]],
    ['roof', slate[2]],
  );
  abox(out, 'wall', [-64, 17.9, -28], [25, 30.2, 12], limestone[3]);
  abox(out, 'wall', [-72, 17.95, -14], [-57, 30, 13], limestone[2]);
  abox(out, 'wall', [23, 17.95, -15], [45, 30, 9], limestone[0]);
  abox(out, 'step', [-58, -4, 11.8], [5, 4.5, 63], stone);
  abox(out, 'wall', [-60, 3, 53], [-49.8, 21, 61.5], limestone[2]);
  abox(out, 'wall', [-0.35, 3, 51], [37, 21, 58], limestone[1]);
  const n = detail === 'master' ? 23 : detail === 'district' ? 12 : 5;
  for (let i = 0; i < n; i++)
    abox(
      out,
      'step',
      [-48, -3, 63 + (12 * i) / n],
      [-1, 4.5 - (4.45 * i) / n, 63 + (12 * (i + 1)) / n],
      stone,
    );
  const bays = detail === 'master' ? 20 : detail === 'district' ? 10 : 4;
  for (const [z, y, Y] of [[12.1, 4.45, 30]])
    for (let i = 0; i < bays; i++) {
      const x = -50 + (50 * i) / bays,
        X = -50 + (50 * (i + 1)) / bays;
      quad4(out, 'glass', [x, y, z], [X, y, z], [X, Y, z], [x, Y, z], glass[i % 4]);
      if (detail !== 'skyline') beam(out, 'trim', [x, y, z], [x, Y, z], 0.2, 0.22, beamColor);
    }
  abox(out, 'eave', [-53, 17.8, 11.9], [3, 18.4, 23.5], slate[3]);
  for (const x of [-48, -43, -7, -2])
    abox(out, 'wall', [x - 1, 4.49, 20], [x + 1, 30.2, 24], limestone[1]);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
