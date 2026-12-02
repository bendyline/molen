import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  rim: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.19 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.2 },
  panes: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.24 },
};
const stone = rgb('aba79a');
const gray = rgb('b7bdb6');
const silver = rgb('a8b0a9');
const bronze = rgb('8f7f61');
const glazing = ['6a8490', '64808b', '6a8a92', '617785'].map(rgb);
const roof = rgb('acb5ad');
const trim = rgb('a3aeaa');
function drum(out, detail) {
  const n = detail === 'master' ? 68 : detail === 'district' ? 34 : 14;
  const coords = ([y, r], i) => [
    r * Math.cos((i * 2 * Math.PI) / n),
    y,
    r * Math.sin((i * 2 * Math.PI) / n),
  ];
  const sections = [
    [0.55, 36.5],
    [2.3, 36.5],
    [5.2, 35.0],
    [13.3, 33.3],
    [18.7, 37.7],
    [20.1, 41.5],
    [22.4, 41.7],
    [24.1, 39.1],
  ];
  for (let j = 0; j < sections.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const a = coords(sections[j], i),
        b = coords(sections[j], i + 1),
        c = coords(sections[j + 1], i + 1),
        d = coords(sections[j + 1], i);
      const glass = j >= 1 && j <= 4;
      const s = glass ? 'panes' : j === 5 ? 'rim' : 'roof';
      const tint = glass ? glazing[(i >> 1) % glazing.length] : j === 5 ? silver : gray;
      tri(out, s, b, a, d, tint);
      tri(out, s, b, d, c, tint);
      if (detail === 'master' && glass && i % 2 === 0) beam(out, 'metal', a, d, 0.21, 0.18, trim);
    }
  lathe(
    out,
    'roof',
    [0, 0],
    [
      [23.9, 39.15, 39.15],
      [24.27, 39.16, 39.16],
      [24.8, 31.7, 31.7],
    ],
    n,
    roof,
  );
  if (detail !== 'skyline') {
    lathe(
      out,
      'metal',
      [0, 0],
      [
        [20.32, 41.55, 41.55],
        [20.72, 41.68, 41.68],
      ],
      n,
      bronze,
      { capTop: false },
    );
    for (let i = 0; i < (detail === 'master' ? n : 24); i += 2) {
      const a = (i * 2 * Math.PI) / (detail === 'master' ? n : 24);
      const p = (r, y, t) => [r * Math.cos(t), y, r * Math.sin(t)];
      const [a0, a1] = [a - 0.03, a + 0.03];
      tri(out, 'metal', p(41.71, 21.28, a0), p(41.7, 22.08, a), p(41.71, 21.28, a1), bronze);
    }
  }
}
function build(out, detail) {
  abox(out, 'footing', [-51, 0, -39], [51, 0.55, 42], stone);
  abox(out, 'rim', [-53, 0.55, -18], [-28, 11.9, 15], gray);
  abox(out, 'rim', [28, 0.55, -22], [56, 12.4, 12], gray);
  abox(out, 'panes', [-52, 1.08, 14.8], [-28.0, 9.9, 15.13], glazing[0]);
  abox(out, 'panes', [32, 1.21, 11.73], [55.5, 10.4, 12.09], glazing[1]);
  for (let j = 0; j < 7; j++) {
    const y = j * 0.26;
    abox(
      out,
      'footing',
      [-18 + j * 0.39, y, 40 - j * 1.2],
      [18 - j * 0.39, y + 0.27, 54 - j * 1.2],
      stone,
    );
  }
  abox(out, 'roof', [-19, 9.47, 29], [19, 10.05, 43.5], roof);
  for (const x of [-15.6, -5.2, 5.2, 15.6]) {
    abox(out, 'metal', [x - 0.36, 1.67, 41.95], [x + 0.36, 9.74, 42.68], trim);
  }
  drum(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
