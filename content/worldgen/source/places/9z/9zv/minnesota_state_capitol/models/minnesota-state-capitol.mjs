import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.91 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26 },
};
const marble = ['c8c4b7', 'cbc7ba', 'c3c0b5', 'c9c6ba'].map(rgb);
const white = rgb('cbc8bc'),
  stone = rgb('aaa89c'),
  roof = rgb('a2a29a'),
  gold = rgb('b39459');
const glass = ['667371', '6a7472', '64716e', '68746f'].map(rgb);
function windowBay(out, x, y, z, w, h, detail, index, back) {
  const r = w * 0.5,
    Y = h - r,
    n = detail === 'master' ? 10 : detail === 'district' ? 6 : 4;
  const p = (x1, y1) => [x + x1, y + y1, z];
  const a = p(-r, 0),
    b = p(r, 0),
    c = p(r, Y),
    d = p(-r, Y);
  if (back) quad4(out, 'glass', b, a, d, c, glass[Math.abs(index) % 4]);
  else quad4(out, 'glass', a, b, c, d, glass[Math.abs(index) % 4]);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    const q = p(r * Math.cos(a), Y + r * Math.sin(a)),
      t = p(r * Math.cos(b), Y + r * Math.sin(b));
    if (back) tri(out, 'glass', p(0, Y), t, q, glass[Math.abs(index) % 4]);
    else tri(out, 'glass', p(0, Y), q, t, glass[Math.abs(index) % 4]);
  }
  if (detail !== 'skyline') {
    const zz = z + (back ? -0.05 : 0.05);
    beam(
      out,
      'trim',
      [x - r - 0.14, y - 0.14, zz],
      [x + r + 0.14, y - 0.14, zz],
      0.16,
      0.14,
      white,
    );
  }
}
function wing(out, side, detail) {
  const x = side < 0 ? -65.532 : 19.37,
    X = side < 0 ? -19.37 : 65.532;
  abox(out, 'marble', [x, 2.3, -37.8], [X, 21.71, 23.51], marble[side < 0 ? 0 : 2]);
  abox(out, 'trim', [x - 0.18, 20.93, -38.01], [X + 0.18, 22.15, 23.77], white);
  abox(out, 'roof', [x - 0.12, 22.1, -37.95], [X + 0.12, 22.71, 23.64], roof);
  const main = side * 57.24;
  abox(out, 'marble', [main - 8.21, 2.3, -24], [main + 8.21, 25.01, 25.1], marble[1]);
  abox(out, 'trim', [main - 8.39, 24.36, -24.23], [main + 8.39, 25.22, 25.33], white);
  abox(out, 'roof', [main - 8.28, 25.16, -24.14], [main + 8.28, 25.65, 25.24], roof);
  const n = detail === 'master' ? 10 : detail === 'district' ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const a = x + 2.25 + (i * (X - x - 4.5)) / n;
    const z = Math.abs(a - main) < 8.21 ? 25.15 : 23.55;
    windowBay(out, a, 13.8, z, 2.08, 5.0, detail, i, false);
    if (detail !== 'skyline') {
      windowBay(out, a, 5.7, z, 2.08, 4.35, detail, i, false);
      windowBay(out, a, 13.4, -37.85, 2.04, 5.15, detail, i, true);
    }
  }
}
function dome(out, detail) {
  const n = detail === 'master' ? 44 : detail === 'district' ? 26 : 9;
  const center = [0, -7.6];
  const ring = (slot, layout, color, capTop = true) =>
    lathe(
      out,
      slot,
      center,
      layout.map(([y, r]) => [y, r, r]),
      n,
      color,
      { capTop },
    );
  ring(
    'marble',
    [
      [24.9, 16.74],
      [28.9, 16.74],
      [30.04, 16.17],
      [41.19, 15.33],
      [42.12, 15.97],
    ],
    marble[1],
  );
  ring(
    'trim',
    [
      [41.91, 15.93],
      [42.38, 16.16],
      [43.01, 15.43],
    ],
    white,
  );
  ring(
    'marble',
    [
      [43, 15.44],
      [46.89, 14.8],
      [50.94, 13.28],
      [54.4, 10.81],
      [57.52, 7.33],
      [60.2, 3.93],
      [60.86, 2.9],
    ],
    marble[1],
  );
  ring(
    'trim',
    [
      [60.78, 3.05],
      [61.32, 3.19],
      [64.7, 2.57],
      [65.4, 2.67],
      [66.91, 1.06],
      [67.056, 0.52],
    ],
    white,
  );
  const columns = detail === 'master' ? 24 : detail === 'district' ? 16 : 6;
  const at = (a, y, r) => [r * Math.cos(a), y, -7.6 + r * Math.sin(a)];
  for (let i = 0; i < columns; i++) {
    const a = (i * 2 * Math.PI) / columns;
    beam(out, 'trim', at(a, 29.3, 15.91), at(a, 41.4, 15.56), 0.65, 0.69, white);
    if (detail === 'skyline') continue;
    const span = 0.83,
      n = [Math.cos(a), Math.sin(a)],
      p = (u, y) => [15.36 * n[0] + u * n[1], y, -7.6 + 15.36 * n[1] - u * n[0]];
    quad4(
      out,
      'glass',
      p(-span, 31.3),
      p(span, 31.3),
      p(span, 38.31),
      p(-span, 38.31),
      glass[i % 4],
    );
  }
}
function portico(out, detail) {
  abox(out, 'marble', [-21.1, 2.3, -37.84], [21.1, 24.99, 25.39], marble[1]);
  abox(out, 'trim', [-22.45, 17.89, 23.37], [22.45, 22.54, 33.21], white);
  abox(out, 'base', [-22.4, 0, 22.15], [22.4, 3.08, 33.98], stone);
  const cols = detail === 'master' ? 12 : detail === 'district' ? 8 : 5;
  for (const x of [-18.2, -10.92, -3.64, 3.64, 10.92, 18.2]) {
    if (detail === 'skyline')
      abox(out, 'trim', [x - 0.8, 3.07, 29.5], [x + 0.8, 17.94, 31.25], white);
    else
      lathe(
        out,
        'trim',
        [x, 30.38],
        [
          [3.07, 1.03, 1.03],
          [3.71, 1.08, 1.08],
          [4.32, 0.81, 0.81],
          [16.73, 0.73, 0.73],
          [17.94, 1.11, 1.11],
        ],
        cols,
        white,
      );
    windowBay(out, x, 3.12, 25.43, 3.08, 12.41, detail, Math.round(x), false);
  }
  const y = 22.51,
    apex = 26.55;
  tri(out, 'marble', [-17.4, y, 33.29], [17.4, y, 33.29], [0, apex, 33.29], white);
  tri(out, 'marble', [17.4, y, 31.57], [-17.4, y, 31.57], [0, apex, 31.57], marble[2]);
  quad4(
    out,
    'trim',
    [-17.4, y, 31.57],
    [-17.4, y, 33.29],
    [0, apex, 33.29],
    [0, apex, 31.57],
    white,
  );
  quad4(out, 'trim', [0, apex, 31.57], [0, apex, 33.29], [17.4, y, 33.29], [17.4, y, 31.57], white);
  abox(out, 'trim', [-4.19, 25.62, 27.48], [4.19, 26.18, 32.27], white);
  for (const x of [-2.55, -0.86, 0.86, 2.55]) {
    abox(out, 'gold', [x - 0.4, 26.17, 29.19], [x + 0.4, 27.15, 31.08], gold);
    beam(out, 'gold', [x, 26.39, 30.57], [x, 27.81, 31.13], 0.34, 0.38, gold);
  }
  beam(out, 'gold', [0, 26.6, 28.72], [0, 28.41, 28.83], 0.31, 0.34, gold);
}
function make(out, detail) {
  abox(out, 'base', [-66.1, 0, -39.5], [66.1, 2.3, 34.48], stone);
  wing(out, -1, detail);
  wing(out, 1, detail);
  portico(out, detail);
  dome(out, detail);
  const n = detail === 'master' ? 16 : detail === 'district' ? 10 : 6;
  for (let i = 0; i < n; i++) {
    const z = 34.14 + i * 0.62;
    abox(out, 'base', [-26.14, 0, z], [26.14, 3.06 - (i * 2.97) / n, z + 0.68], stone);
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
