import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  support: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  panel: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.79 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const steel = ['a6aca8', 'a5aca6', 'aeb1a8', 'b2b4ab'].map(rgb);
const shell = ['b4b5a8', 'afb1a6', 'b5b6af', 'a9aeaa', 'acb1a9'].map(rgb);
const glaze = ['656e6b', '62716f', '687672', '697570'].map(rgb);
const gray = rgb('a6a39a'),
  aerialWhite = rgb('b2b6ae'),
  aerialRed = rgb('a66a5b');
const spine = [
  [1.42, 16],
  [13, 13],
  [28, 10.4],
  [45, 8.4],
  [62, 6.25],
  [79, 5.35],
  [111, 4.67],
  [140, 4.13],
  [171.5, 3.62],
  [194, 3.17],
  [224.1, 1.63],
];
function pole(y, r, a) {
  return [r * Math.cos(a), y, r * Math.sin(a)];
}
function lattice(out, detail) {
  const n = 4,
    rotation = Math.PI / 4;
  const levels = detail === 'skyline' ? spine.filter((_, index) => index % 2 === 0) : spine;
  for (let k = 0; k < n; k++) {
    const a = rotation + (k * 2 * Math.PI) / n,
      b = a + (2 * Math.PI) / n;
    const at = (entry, angle) => pole(entry[0], entry[1], angle);
    const size = detail === 'skyline' ? 0.68 : 0.81;
    for (let i = 0; i + 1 < levels.length; i++) {
      const lower = levels[i],
        upper = levels[i + 1];
      const p = at(lower, a),
        q = at(upper, a),
        r = at(upper, b),
        t = at(lower, b);
      const width = (i < 4 ? 1.2 : i < 7 ? 0.83 : 0.57) * size;
      beam(out, 'support', p, q, width, width, steel[k]);
      if (detail !== 'skyline' || i === 2) {
        beam(out, 'support', q, r, width * 0.77, width * 0.79, steel[(k + i) % 4]);
        if (detail !== 'skyline' && i < levels.length - 2)
          beam(out, 'support', p, r, width * 0.49, width * 0.51, steel[(k + i + 1) % 4]);
      }
      if (detail === 'master' && i < 8) {
        beam(out, 'support', p, r, width * 0.32, width * 0.48, steel[2]);
        beam(out, 'support', t, q, width * 0.44, width * 0.51, steel[3]);
      }
    }
  }
}
function body(out, detail) {
  const n = detail === 'master' ? 28 : detail === 'district' ? 16 : 8;
  const pl = (slot, rows, color) =>
    lathe(
      out,
      slot,
      [0, 0],
      rows.map(([y, x, z = x]) => [y, x, z]),
      n,
      color,
      { rotation: Math.PI / 8 },
    );
  pl(
    'panel',
    [
      [59.7, 5.0],
      [62.7, 13.9],
      [65.0, 17.8],
      [66.68, 17.9],
    ],
    shell[0],
  );
  pl(
    'glass',
    [
      [66.67, 17.9],
      [71.44, 17.43],
    ],
    glaze[1],
  );
  pl(
    'panel',
    [
      [71.43, 17.43],
      [74.82, 14.31],
      [77.22, 5.04],
    ],
    shell[1],
  );
  pl(
    'panel',
    [
      [163.4, 4.31],
      [167.6, 13.1],
      [171.55, 18.58],
      [177.1, 22.32],
      [180.48, 23.25],
    ],
    shell[1],
  );
  pl(
    'glass',
    [
      [180.47, 23.26],
      [184.36, 23.45],
      [190.86, 22.96],
    ],
    glaze[2],
  );
  pl(
    'panel',
    [
      [190.85, 22.98],
      [194.4, 21.17],
      [198.64, 14.1],
      [201.8, 8.22],
      [202.81, 4.55],
    ],
    shell[2],
  );
  pl(
    'trim',
    [
      [179.9, 23.08],
      [180.22, 23.43],
      [180.65, 23.33],
    ],
    steel[1],
  );
  pl(
    'trim',
    [
      [190.27, 22.96],
      [190.58, 23.13],
      [191.15, 22.91],
    ],
    steel[2],
  );
  if (detail === 'skyline') return;
  const ringCount = detail === 'master' ? 36 : 14;
  for (let i = 0; i < ringCount; i++) {
    const a = (i * 2 * Math.PI) / ringCount;
    const p = (y, r) => pole(y, r, a);
    beam(out, 'support', p(180.48, 23.27), p(190.98, 23.02), 0.19, 0.21, steel[i % 4]);
    if (detail === 'master')
      beam(out, 'support', p(66.27, 17.98), p(71.52, 17.53), 0.16, 0.17, steel[(i + 2) % 4]);
  }
}
function antenna(out, detail) {
  const n = detail === 'master' ? 14 : detail === 'district' ? 10 : 6;
  const stage = [
    [199.4, 3.61],
    [215, 3.25],
    [224, 2.2],
    [231, 2.05],
    [238, 1.76],
    [246, 1.6],
    [254, 1.35],
    [262, 1.1],
    [269, 0.82],
    [275.2, 0.45],
    [279.9, 0.16],
    [280, 0.14],
  ];
  for (let i = 0; i + 1 < stage.length; i++) {
    const a = stage[i],
      b = stage[i + 1];
    lathe(
      out,
      'support',
      [0, 0],
      [a, b].map(([y, r]) => [y, r, r]),
      n,
      i % 2 === 0 ? aerialWhite : aerialRed,
      { capTop: i === stage.length - 2 },
    );
  }
}
function make(out, detail) {
  abox(out, 'base', [-20, 0, -20], [20, 1.38, 20], gray);
  for (const sign of [-1, 1])
    for (const side of [-1, 1]) {
      const x = sign * 11.3,
        z = side * 11.3;
      abox(out, 'base', [x - 2.66, 0, z - 2.67], [x + 2.66, 1.43, z + 2.67], gray);
    }
  lattice(out, detail);
  body(out, detail);
  antenna(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
