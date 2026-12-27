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
const stone = rgb('b5a38a');
const gray = rgb('b7bdb6');
const silver = rgb('a8b0a9');
const bronze = rgb('95754c');
const glazing = ['6a8490', '64808b', '6a8a92', '617785'].map(rgb);
const roof = rgb('acb5ad');
const trim = rgb('a3aeaa');
function drum(out, detail) {
  const n = detail === 'master' ? 68 : detail === 'district' ? 34 : 14;
  const coords = ([y, r], i) => [
    -36 + 0.625 * r * Math.cos((i * 2 * Math.PI) / n),
    y,
    40 + 0.625 * r * Math.sin((i * 2 * Math.PI) / n),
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
    [-36, 40],
    [
      [23.9, 39.15 * 0.625, 39.15 * 0.625],
      [24.27, 39.16 * 0.625, 39.16 * 0.625],
      [24.8, 31.7 * 0.625, 31.7 * 0.625],
    ],
    n,
    roof,
  );
  if (detail !== 'skyline') {
    lathe(
      out,
      'metal',
      [-36, 40],
      [
        [20.32, 41.55 * 0.625, 41.55 * 0.625],
        [20.72, 41.68 * 0.625, 41.68 * 0.625],
      ],
      n,
      bronze,
      { capTop: false },
    );
    for (let i = 0; i < (detail === 'master' ? n : 24); i += 2) {
      const a = (i * 2 * Math.PI) / (detail === 'master' ? n : 24);
      const p = (r, y, t) => [-36 + 0.625 * r * Math.cos(t), y, 40 + 0.625 * r * Math.sin(t)];
      const [a0, a1] = [a - 0.03, a + 0.03];
      tri(out, 'metal', p(41.71, 21.28, a0), p(41.7, 22.08, a), p(41.71, 21.28, a1), bronze);
    }
  }
}
function build(out, detail) {
  // Approximate the four lower galleries with the two courts visible
  // through the mapped ring. The circular entry is at the southwest end.
  const gallery = (plan, h) => {
    const roofPoints = plan.map(([x, z]) => [x, h, z]);
    const center = roofPoints.reduce((a, p) => a.map((v, i) => v + p[i] / plan.length), [0, 0, 0]);
    const low = ([x, , z], y) => [x, y, z];
    for (let i = 0; i < plan.length; i++) {
      const a = roofPoints[i],
        b = roofPoints[(i + 1) % plan.length];
      const band = (x, z, s, c) => quad4(out, s, low(a, x), low(b, x), low(b, z), low(a, z), c);
      band(-6, 4.1, 'footing', stone);
      band(4.1, h - 3, 'rim', gray);
      band(h - 3, h - 1.3, 'panes', glazing[i % 4]);
      band(h - 1.3, h, 'rim', gray);
      tri(out, 'roof', a, b, center, roof);
    }
  };
  gallery(
    [
      [-70, 27],
      [-53, 25],
      [-53, -33],
      [-69, -60],
    ],
    14,
  );
  gallery(
    [
      [-70, -29],
      [-15, 0],
      [20, -18],
      [-12, -48],
      [-69, -69],
    ],
    17,
  );
  gallery(
    [
      [-13, 4],
      [25, 46],
      [70, 47],
      [26, -22],
      [-2, -33],
    ],
    16,
  );
  gallery(
    [
      [-23, 68],
      [69, 49],
      [56, 35],
      [-32, 55],
    ],
    13,
  );
  gallery(
    [
      [-46, 17],
      [-11, 40],
      [1, 6],
      [-15, -5],
      [-32, 15],
    ],
    15,
  );
  lathe(
    out,
    'footing',
    [-36, 40],
    [
      [-6, 24, 24],
      [2.5, 24, 24],
    ],
    detail === 'master' ? 64 : 28,
    stone,
  );
  for (let j = 0; j < 15; j++) {
    const z = 75 - j * 0.88;
    abox(out, 'footing', [-48, -6, z - 1], [-24, -1.45 + (j + 1) * 0.25, z], stone);
  }
  abox(out, 'roof', [-49, 9.1, 58], [-23, 9.73, 67.5], roof);
  for (const x of [-47, -39.7, -32.3, -25])
    abox(out, 'metal', [x - 0.25, 0.8, 65.5], [x + 0.25, 9.2, 66], trim);
  drum(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
