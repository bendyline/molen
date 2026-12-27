import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.3 },
  rib: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.27 },
  canopy: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.63, metallic: 0.29 },
  grade: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
};
const pane = ['405974', '455e77', '486483', '5e7591', '405571'].map(rgb);
const silver = rgb('c7cfcd');
const bronze = rgb('838e8d');
const stone = rgb('a9a999');
const dark = rgb('5a6468');
const band = rgb('aab5af');
const forms = [
  [0, 35],
  [12.8, 35.4],
  [45, 34.7],
  [80, 33.6],
  [120, 32.4],
  [162, 31.1],
  [198, 29.6],
  [238, 28.2],
  [278, 26.7],
  [316, 25.6],
  [350, 24.2],
  [378, 23.6],
  [394, 23.8],
  [409, 24.6],
];
function build(out, detail) {
  const n = detail === 'master' ? 60 : detail === 'district' ? 32 : 16;
  const levels =
    detail === 'master'
      ? forms
      : detail === 'district'
        ? forms.filter((_, i) => i % 2 === 0 || i === 13)
        : [forms[0], forms[4], forms[8], forms[12], forms[13]];
  function point([y, r], s) {
    const a = (s * 2 * Math.PI) / n;
    const taper = 0.84 + 0.14 * Math.cos(4 * a) * Math.max(0.28, 1 - y / 520);
    const thread = 0.055 * Math.cos(12 * a);
    // About 63 m across at the widest point, between the road and Hankyu.
    const outline = 0.73 * r * (1 + taper * 0.18 + thread);
    return [
      Math.cos(a) * outline,
      y - (y === 409 ? (1 - Math.cos(4 * a)) * 6.8 : 0),
      Math.sin(a) * outline,
    ];
  }
  for (const [j, low] of levels.slice(0, -1).entries()) {
    const top = levels[j + 1];
    for (let i = 0; i < n; i++) {
      const a = point(low, i),
        b = point(low, i + 1),
        c = point(top, i + 1),
        d = point(top, i);
      const slot = j === levels.length - 2 && i % 2 === 0 ? 'canopy' : 'glass';
      const color = slot === 'glass' ? pane[(i + (j % 2)) % pane.length] : bronze;
      tri(out, slot, b, a, d, color);
      tri(out, slot, b, d, c, color);
      if (detail === 'master' && i % 3 === 0 && j > 0 && j < levels.length - 2)
        beam(out, 'rib', a, d, 0.28, 0.28, silver);
    }
  }
  const cap = levels.at(-2);
  for (let i = 0; i < n; i++) {
    tri(out, 'canopy', [0, cap[0], 0], point(cap, i + 1), point(cap, i), bronze);
    if (detail !== 'skyline' && i % 5 === 0) {
      for (const turn of [-1, 1]) {
        const a = point(forms[1], i),
          b = point(forms[3], i + (turn * n) / 24);
        beam(out, 'rib', a, b, 1.1, 1.15, silver);
      }
    }
  }
  abox(out, 'grade', [-35, 0, -36], [58, 0.49, 28], stone);
  abox(out, 'wall', [-33, 0.48, -34], [56, 14.8, 25], band);
  abox(out, 'glass', [-33.1, 2.45, -34.1], [56.12, 13.8, 25.14], dark);
  for (const y of [1.96, 7.1, 14.37]) {
    abox(out, 'rib', [-33.3, y, -34.3], [56.3, y + 0.27, 25.39], band);
  }
  abox(out, 'canopy', [-33.65, 14.75, -34.61], [56.47, 15.4, 25.8], bronze);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
