import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  walls: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  column: { slot: 'trim', graph: 'stone_marble', roughness: 0.88 },
  ground: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
};
const wall = ['c0b8a8', 'bdb5a3', 'c4bcab', 'c6bcaa'].map(rgb);
const stone = rgb('c7bfaf'),
  gray = rgb('aaa89f'),
  roof = rgb('989994');
const glazing = ['74807b', '6d7976', '6b7773', '6f7c78', '6a7573'].map(rgb);
const trim = rgb('989e97'),
  shade = rgb('8e8d83');
function curtain(out, min, max, z, y, top, detail, back) {
  const n = detail === 'master' ? 22 : detail === 'district' ? 12 : 6;
  const at = (i, Y) => [min + ((max - min) * i) / n, Y, z];
  for (let i = 0; i < n; i++) {
    const a = at(i, y),
      b = at(i + 1, y),
      c = at(i + 1, top),
      d = at(i, top);
    if (back) quad4(out, 'glass', b, a, d, c, glazing[i % 5]);
    else quad4(out, 'glass', a, b, c, d, glazing[i % 5]);
    if (detail === 'skyline') continue;
    beam(out, 'frame', a, d, 0.24, 0.24, trim);
    if (detail === 'master')
      for (const Y of [y + (top - y) * 0.34, y + (top - y) * 0.67]) {
        beam(out, 'frame', at(i, Y), at(i + 1, Y), 0.18, 0.21, trim);
      }
  }
}
function clerestory(out, detail) {
  const wide = 36.3,
    deep = 25.8,
    z = -14.65;
  const ring = [
    [-wide, z + deep],
    [wide, z + deep],
    [wide, z - deep],
    [-wide, z - deep],
  ];
  const tiers = detail === 'master' ? 16 : detail === 'district' ? 9 : 4;
  for (let side = 0; side < 4; side++) {
    const a = ring[side],
      b = ring[(side + 1) % 4];
    const at = (i, y, shrink) => {
      const x1 = a[0] + ((b[0] - a[0]) * i) / tiers,
        z1 = a[1] + ((b[1] - a[1]) * i) / tiers;
      return [x1 * shrink, y, z + (z1 - z) * shrink];
    };
    for (let i = 0; i < tiers; i++) {
      const a = at(i, 24.3, 1),
        b = at(i + 1, 24.3, 1),
        c = at(i + 1, 32.6, 0.94),
        d = at(i, 32.6, 0.94);
      quad4(out, 'glass', a, b, c, d, glazing[(i + side) % 5]);
      const e = at(i, 36.3, 0.57),
        f = at(i + 1, 36.3, 0.57);
      tri(out, 'roof', d, c, f, roof);
      tri(out, 'roof', d, f, e, roof);
      if (detail !== 'skyline') beam(out, 'frame', a, d, 0.34, 0.39, trim);
    }
  }
  abox(
    out,
    'roof',
    [-wide * 0.58, 36.26, z - deep * 0.58],
    [wide * 0.58, 36.68, z + deep * 0.58],
    roof,
  );
}
function museumSide(out, side, detail) {
  const min = side < 0 ? -83.5 : 50.5,
    max = side < 0 ? -50.5 : 83.5;
  abox(out, 'walls', [min, 2.12, -65], [max, 23.9, 24.7], wall[side < 0 ? 1 : 2]);
  abox(out, 'walls', [min - 0.21, 22.29, -65.3], [max + 0.21, 24.42, 25.0], wall[0]);
  abox(out, 'roof', [min - 0.11, 24.43, -65.18], [max + 0.11, 24.68, 24.85], roof);
  abox(out, 'walls', [min, 2.12, 21.9], [max, 13.84, 30.59], wall[3]);
  if (detail === 'skyline') return;
  const n = detail === 'master' ? 7 : 4;
  for (let i = 0; i < n; i++) {
    const x = min + 1.01 + (i * (max - min - 2.2)) / n;
    beam(out, 'column', [x, 2.14, 30.61], [x, 13.8, 30.61], 0.14, 0.17, stone);
  }
}
function make(out, detail) {
  abox(out, 'ground', [-86, 0, -67], [86, 2.12, 33], gray);
  abox(out, 'walls', [-52, 2.12, -65], [52, 24.39, 24.02], wall[1]);
  abox(out, 'walls', [-65.4, 22.2, 15.8], [65.4, 25.8, 38.08], wall[2]);
  abox(out, 'roof', [-65.47, 25.76, 15.62], [65.47, 26.07, 38.13], roof);
  for (const side of [-1, 1]) museumSide(out, side, detail);
  clerestory(out, detail);
  const stairs = detail === 'master' ? 12 : detail === 'district' ? 8 : 5;
  for (let i = 0; i < stairs; i++)
    abox(
      out,
      'ground',
      [-56.4, 0, 32.77 + i * 0.66],
      [56.4, 2.11 - (2.04 * i) / stairs, 33.47 + i * 0.66],
      gray,
    );
  curtain(out, -49, 49, 24.07, 2.12, 21.98, detail, false);
  curtain(out, -43, 43, -65.08, 2.12, 20.12, detail, true);
  const n = detail === 'master' ? 17 : detail === 'district' ? 13 : 9;
  for (let i = 0; i < n; i++) {
    const x = -59.5 + (i * 119) / (n - 1),
      z = 33.94;
    const segments = detail === 'master' ? 14 : detail === 'district' ? 9 : 5;
    lathe(
      out,
      'column',
      [x, z],
      [
        [2.11, 1.01, 1.01],
        [2.96, 0.83, 0.83],
        [21.47, 0.74, 0.74],
        [22.22, 1.07, 1.07],
      ],
      segments,
      stone,
    );
  }
  abox(out, 'ground', [-63, 0, 27.6], [63, 2.12, 36.07], gray);
  if (detail === 'master') {
    for (const x of [-65, -54, 54, 65])
      beam(out, 'column', [x, 2.1, 24.3], [x, 21.91, 24.3], 0.52, 0.56, shade);
  }
}
export const buildMaster = layered((out) => make(out, 'master'));
export const buildDistrict = layered((out) => make(out, 'district'));
export const buildSkyline = layered((out) => make(out, 'skyline'));
