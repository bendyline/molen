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
const pane = ['5f7985', '657e89', '607b87', '6d8b93', '587785'].map(rgb);
const silver = rgb('a6b4b2');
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
    const outline = r * (1 + taper * 0.18 + thread);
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
        beam(out, 'rib', a, d, 0.19, 0.18, silver);
    }
  }
  const cap = levels.at(-2);
  for (let i = 0; i < n; i++) {
    tri(out, 'canopy', [0, cap[0], 0], point(cap, i + 1), point(cap, i), bronze);
    if (detail !== 'skyline' && i % 4 === 0) {
      for (const turn of [-1, 1]) {
        const a = point(forms[1], i),
          b = point(forms[4], i + (turn * n) / 12);
        beam(out, 'rib', a, b, 0.39, 0.45, silver);
      }
    }
  }
  abox(out, 'grade', [-47, 0, -52], [70, 0.49, 40], stone);
  abox(out, 'wall', [-42, 0.48, -48], [66, 14.8, 34], band);
  abox(out, 'glass', [-42.1, 2.45, -48.1], [66.12, 13.8, 34.14], dark);
  for (const y of [1.96, 7.1, 14.37]) {
    abox(out, 'rib', [-42.3, y, -48.3], [66.3, y + 0.27, 34.39], band);
  }
  abox(out, 'canopy', [-42.65, 14.75, -48.61], [66.47, 15.4, 34.8], bronze);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
