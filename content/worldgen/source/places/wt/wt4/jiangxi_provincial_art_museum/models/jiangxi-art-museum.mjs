import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.91 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.77 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const stucco = ['bf986c', 'c3a27b', 'ccaa78', 'c7a578'].map(rgb);
const stone = rgb('c6a06c'),
  sill = rgb('aba799'),
  roof = rgb('79584b');
const glass = ['4a535b', '475560', '535a65', '44515a'].map(rgb),
  shadow = rgb('8f8879');
function archedBay(out, x, y, z, w, h, index, back, detail) {
  const p = (X, Y, offset = 0) => [x + X, y + Y, z + offset],
    r = w / 2,
    top = h - r;
  const a = p(-r, 0),
    b = p(r, 0),
    c = p(r, top),
    d = p(-r, top);
  const color = glass[index % 4];
  if (back) quad4(out, 'glass', b, a, d, c, color);
  else quad4(out, 'glass', a, b, c, d, color);
  const n = detail === 'master' ? 12 : detail === 'district' ? 7 : 4;
  const offset = back ? -0.14 : 0.14;
  for (let i = 0; i < n; i++) {
    const k = (i * Math.PI) / n,
      L = ((i + 1) * Math.PI) / n;
    const at = (t, R, o) => p(Math.cos(t) * R, top + Math.sin(t) * R, o);
    const m = at(k, r, 0),
      q = at(L, r, 0),
      o = at(k, r + 0.18, offset),
      s = at(L, r + 0.18, offset);
    if (back) tri(out, 'glass', p(0, top), q, m, color);
    else tri(out, 'glass', p(0, top), m, q, color);
    if (detail !== 'master') continue;
    if (back) quad4(out, 'stone', m, q, s, o, stone);
    else quad4(out, 'stone', q, m, o, s, stone);
  }
  if (detail === 'master') {
    beam(out, 'trim', p(0, 0, offset * 0.5), p(0, h, offset * 0.5), 0.11, 0.13, shadow);
    for (const y0 of [0.82, top])
      beam(out, 'trim', p(-r, y0, offset * 0.6), p(r, y0, offset * 0.6), 0.12, 0.11, shadow);
  }
}
function wing(out, side, detail) {
  const mid = side * 43.5,
    min = mid - 22,
    max = mid + 22;
  abox(out, 'wall', [min, 1.26, -25], [max, 17.9, 17.3], stucco[side < 0 ? 0 : 2]);
  abox(out, 'stone', [min - 0.36, 16.76, -25.37], [max + 0.36, 17.66, 17.65], stone);
  abox(out, 'roof', [min - 0.1, 17.9, -25.1], [max + 0.1, 18.17, 17.37], roof);
  const x = side * 60;
  abox(out, 'wall', [x - 10.1, 1.26, -15.6], [x + 10.1, 21.94, 20.87], stucco[1]);
  abox(out, 'stone', [x - 10.45, 20.66, -15.98], [x + 10.45, 21.29, 21.2], stone);
  abox(out, 'roof', [x - 10.33, 21.95, -15.72], [x + 10.33, 22.22, 21.01], roof);
  const bays = detail === 'master' ? 7 : detail === 'district' ? 5 : 3;
  for (let i = 0; i < bays; i++) {
    const tx = min + ((i + 0.5) * (max - min)) / bays;
    const z = Math.abs(tx - x) < 10.1 ? 20.91 : 17.34;
    abox(out, 'glass', [tx - 1.83, 2.12, z - 0.28], [tx + 1.83, 16.26, z + 0.16], glass[i % 4]);
    if (detail !== 'skyline') {
      for (const dx of [-1.68, 0, 1.68])
        beam(out, 'trim', [tx + dx, 2.15, z + 0.25], [tx + dx, 16.3, z + 0.25], 0.17, 0.16, shadow);
      for (let y = 3.7; y < 16; y += detail === 'master' ? 0.8 : 2.8)
        beam(out, 'trim', [tx - 1.85, y, z + 0.27], [tx + 1.85, y, z + 0.27], 0.09, 0.09, shadow);
    }
    archedBay(out, tx, 9.16, -25.045, 2.68, 4.18, i, true, detail);
  }
  abox(out, 'stone', [min - 0.16, 8.51, -25.2], [max + 0.16, 8.94, 17.54], stone);
}
function wreath(out, detail) {
  const n = detail === 'master' ? 24 : detail === 'district' ? 16 : 10;
  const O = [0, 25.55, 24.96],
    outer = 3.65,
    inner = 0.04;
  const p = (a, r, z = 0) => [O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r, O[2] + z];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    quad4(out, 'stone', p(a, inner), p(a, outer), p(b, outer), p(b, inner), rgb('b49766'));
  }
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5,
      b = a + Math.PI / 5;
    tri(
      out,
      'trim',
      [O[0], O[1], O[2] + 0.04],
      p(a, i % 2 === 0 ? 3.4 : 1.38, 0.04),
      p(b, i % 2 === 0 ? 1.38 : 3.4, 0.04),
      rgb('b34633'),
    );
  }
}
function make(out, detail) {
  abox(out, 'base', [-70.7, 0, -26.1], [70.7, 1.26, 23.64], sill);
  for (const side of [-1, 1]) wing(out, side, detail);
  abox(out, 'wall', [-22.1, 1.26, -26], [22.1, 23.95, 17.51], stucco[2]);
  abox(out, 'stone', [-23.5, 19.54, 14], [23.5, 23.22, 24.43], stone);
  abox(out, 'stone', [-19.6, 23.05, 14.8], [19.6, 25.19, 24.45], stone);
  // The public exhibition center view shows a raised red panel and a pair
  // of lantern towers either side of the tall entry colonnade.
  abox(out, 'trim', [-11, 23.62, 22], [11, 28.4, 24.74], rgb('b86349'));
  for (const x of [-22, 22]) {
    abox(out, 'wall', [x - 2.72, 1.23, 17], [x + 2.72, 22.3, 24.77], stucco[1]);
    abox(out, 'roof', [x - 3.1, 22.3, 17.1], [x + 3.1, 23, 25.12], roof);
    abox(out, 'glass', [x - 2.43, 23, 17.5], [x + 2.43, 25.1, 24.5], glass[0]);
    abox(out, 'roof', [x - 2.94, 25.1, 17], [x + 2.94, 25.8, 25.07], roof);
    abox(out, 'roof', [x - 2.25, 25.8, 17.7], [x + 2.25, 26.47, 24.35], roof);
  }
  wreath(out, detail);
  for (let i = 0; i < 8; i++)
    abox(out, 'base', [-21, 0, 23.35 + i * 0.6], [21, 1.25 - i * 0.148, 24.1 + i * 0.6], sill);
  for (const x of [-19.7, -13.1, -6.56, 0, 6.56, 13.1, 19.7]) {
    const n = detail === 'master' ? 14 : detail === 'district' ? 10 : 4;
    lathe(
      out,
      'stone',
      [x, 22.2],
      [
        [1.27, 1.23, 1.23],
        [2.22, 0.91, 0.91],
        [17.85, 0.92, 0.92],
        [18.64, 1.23, 1.23],
        [19.51, 1.42, 1.42],
      ],
      n,
      stone,
    );
  }
  abox(out, 'glass', [-19.2, 1.24, 17.4], [19.2, 19.3, 17.7], glass[0]);
  if (detail !== 'skyline')
    for (let i = -12; i <= 12; i++)
      beam(out, 'trim', [i * 1.54, 1.3, 17.8], [i * 1.54, 19.3, 17.8], 0.11, 0.1, shadow);
  if (detail !== 'skyline') {
    abox(out, 'roof', [-11.35, 23.92, -17.3], [11.35, 24.58, -2.86], roof);
    lathe(
      out,
      'glass',
      [0, -9.8],
      [
        [24.55, 5.8, 5.8],
        [25.11, 5.5, 5.5],
        [26.78, 3.87, 3.87],
        [27.5, 0.9, 0.9],
      ],
      detail === 'master' ? 20 : 12,
      glass[1],
    );
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
