import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  petal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.67, metallic: 0.23 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.18 },
  podium: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  walls: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26, metallic: 0.21 },
};
const white = ['d2d3c9', 'cecfc6', 'c1c6c1', 'c6cac0'].map(rgb);
const dark = rgb('9da8a1');
const gray = rgb('aeafa2');
const stone = rgb('aaa899');
const glass = rgb('5e7980');
function rotunda(out, detail) {
  const n = detail === 'master' ? 60 : detail === 'district' ? 30 : 12;
  const p = (y, r, a) => [r * Math.cos(a), y, r * Math.sin(a)];
  lathe(
    out,
    'walls',
    [0, -6],
    [
      [3.5, 34.8, 33.0],
      [6.7, 36.0, 34.5],
      [12.0, 35.8, 34.4],
    ],
    n,
    gray,
  );
  lathe(
    out,
    'glass',
    [0, -6],
    [
      [11.6, 34.5, 33.0],
      [28.78, 33.7, 33.1],
    ],
    n,
    glass,
  );
  lathe(
    out,
    'petal',
    [0, -6],
    [
      [28.5, 35.6, 35.6],
      [29.28, 32.2, 32.2],
      [31.7, 25.1, 25.1],
    ],
    n,
    white[2],
  );
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const phi = Math.PI / 12;
    const h = 35.2 + (i % 3) * 0.21;
    const root = p(29.1, 20.5, a),
      knot = p(h, 30.5, a);
    const left = p(31.5, 29.0, a - phi * 0.97),
      right = p(31.5, 29.0, a + phi * 0.97);
    const crown = p(44.8, 40.1, a);
    const leaf = [root, left, crown, right, knot].map(([x, y, z]) => [x, y, z - 6]);
    for (const [b, c] of [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ]) {
      const under = ([x, y, z]) => [x, y - 0.39, z];
      tri(out, 'petal', leaf[4], leaf[c], leaf[b], white[i % white.length]);
      tri(
        out,
        'petal',
        under(leaf[4]),
        under(leaf[b]),
        under(leaf[c]),
        white[(i + 2) % white.length],
      );
      tri(out, 'petal', leaf[b], leaf[c], under(leaf[c]), white[(i + 3) % white.length]);
      tri(out, 'petal', leaf[b], under(leaf[c]), under(leaf[b]), white[(i + 3) % white.length]);
    }
    if (detail !== 'skyline') {
      beam(out, 'edge', [root[0], 28.91, root[2] - 6], leaf[4], 0.23, 0.21, dark);
      beam(out, 'edge', leaf[4], leaf[2], 0.22, 0.24, dark);
    }
  }
  if (detail !== 'skyline')
    for (let i = 0; i < 36; i++) {
      const a = (i * 2 * Math.PI) / 36;
      const along = (radius, y) => [radius * Math.cos(a), y, -6 + radius * Math.sin(a)];
      beam(out, 'edge', along(34.8, 11.76), along(34.1, 28.35), 0.19, 0.23, dark);
    }
}
function build(out, detail) {
  abox(out, 'podium', [-91, 0, -75], [91, 1.55, 69], stone);
  abox(out, 'walls', [-82, 1.54, -68], [82, 11.45, 50.9], gray);
  abox(out, 'glass', [-72, 2.1, 50.88], [72, 9.76, 51.22], glass);
  abox(out, 'petal', [-86, 10.95, -70], [86, 12.02, 55.9], gray);
  abox(out, 'edge', [-84, 11.04, 54.51], [84, 12.13, 56.04], dark);
  for (let i = 0; i < 7; i++) {
    const y = i * 0.24;
    abox(
      out,
      'podium',
      [-42 + i * 0.5, y, 59 - i * 1.7],
      [42 - i * 0.5, y + 0.26, 72 - i * 1.7],
      stone,
    );
  }
  if (detail !== 'skyline')
    for (let i = 0; i <= 16; i++) {
      const x = -72 + 9 * i;
      abox(out, 'edge', [x - 0.2, 2.01, 51.15], [x + 0.2, 10.55, 51.39], dark);
    }
  rotunda(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
