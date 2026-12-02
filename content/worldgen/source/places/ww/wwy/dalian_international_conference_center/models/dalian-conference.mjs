import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.68, metallic: 0.22 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.19 },
  plinth: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  walls: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.22 },
};
const pale = ['c5cbca', 'bac3c3', 'd1d4d0', 'aeb9bc', 'c6cac5'].map(rgb);
const silver = rgb('a6b1af');
const stone = rgb('aba99c');
const glass = ['526d78', '607c84', '647680'].map(rgb);
const shade = rgb('727e7d');
const rim = [
  [96, -46, 32, 1],
  [110, -12, 33, 1],
  [92, 22, 41, 0.7],
  [105, 57, 43, 1],
  [77, 84, 37, 0.81],
  [22, 91, 43, 1],
  [-16, 100, 43, 0.8],
  [-50, 87, 50, 0.8],
  [-74, 56, 52, 1],
  [-105, 51, 45, 0.8],
  [-110, 13, 46, 1],
  [-85, -16, 48, 0.7],
  [-103, -49, 52, 1],
  [-93, -78, 46, 0.8],
  [-71, -93, 43, 0.8],
  [-36, -100, 44, 1],
  [3, -85, 51, 0.75],
  [44, -87, 49, 0.87],
  [77, -76, 44, 0.9],
];
function shell(out, detail) {
  const facets = detail === 'master' ? 5 : detail === 'district' ? 2 : 1;
  function corner(index, level) {
    const [x, z, high, protrusion] = rim[(index + rim.length) % rim.length];
    const [scale, y, shiftX, shiftZ] = [
      [0.59, 5.0, 0, -3],
      [0.65, 15.3, 1, -2],
      [0.93 + 0.07 * protrusion, 17 + high * 0.26, 0, 0],
      [1, high, 0, 0],
      [0.78, high + 5, 1, -3],
      [0.43, high + 5, 7, -5],
      [0.2, 56.5, 3, -3],
    ][level];
    return [x * scale + shiftX, y, z * scale + shiftZ];
  }
  function between(index, t, level) {
    const a = corner(index, level),
      b = corner(index + 1, level);
    return a.map((v, i) => v + (b[i] - v) * t);
  }
  for (let i = 0; i < rim.length; i++) {
    for (let j = 0; j < facets; j++) {
      const p = j / facets,
        q = (j + 1) / facets;
      for (let v = 0; v < 6; v++) {
        const a = between(i, p, v),
          b = between(i, q, v),
          c = between(i, q, v + 1),
          d = between(i, p, v + 1);
        const pane =
          v === 0 ||
          (v === 2 && (i % 4 === 1 || i === 5 || i === 13)) ||
          (v === 5 && i >= 14 && i <= 16);
        const slot = pane ? 'glass' : v === 1 ? 'walls' : 'shell';
        const colors = pane ? glass : pale;
        const t = colors[(i + Math.floor(j / 2) + v) % colors.length];
        tri(out, slot, b, a, d, t);
        tri(out, slot, b, d, c, t);
        if (detail === 'master' && (v === 2 || v === 3)) {
          const offset = ([x, y, z], step) => [x * 1.0018, y + step, z * 1.0018];
          for (const y of [0.19, 0.84, 1.46]) {
            beam(out, 'steel', offset(a, y), offset(b, y), 0.12, 0.18, silver);
          }
        }
      }
    }
  }
  for (let i = 0; i < rim.length; i++)
    tri(out, 'shell', [6, 60, -12], corner(i + 1, 6), corner(i, 6), pale[2]);
}
function core(out, detail) {
  abox(out, 'plinth', [-71, 0, -68], [75, 0.67, 61], stone);
  abox(out, 'plinth', [-52, 0.67, -57], [53, 4.66, 53], stone);
  abox(out, 'glass', [-53.1, 4.5, -56.0], [54.1, 14.38, 55.3], glass[0]);
  abox(out, 'steel', [-62.15, 14.15, -63.45], [67.41, 15.42, 61.61], shade);
  for (const x of [-55, -36, -18, 0, 18, 36, 54]) {
    abox(out, 'walls', [x - 0.83, 0.67, 54.75], [x + 0.83, 14.56, 57.25], stone);
    if (detail !== 'skyline')
      abox(out, 'walls', [x - 1.05, 0.67, -60.15], [x + 1.05, 14.56, -56.48], stone);
  }
  if (detail !== 'skyline')
    for (let x = -46; x <= 46; x += 5.75) {
      beam(out, 'steel', [x, 4.67, 55.38], [x, 14.15, 55.38], 0.19, 0.17, silver);
    }
}
function build(out, detail) {
  core(out, detail);
  shell(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
