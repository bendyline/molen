import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  gableRoof,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28 },
};
const stone = ['bcb7a9', 'c2bdae', 'c4bead', 'b9b4a7'].map(rgb);
const glazing = ['66736f', '667471', '667775', '697874', '6c7771'].map(rgb);
const green = ['76867b', '788a7d', '7b8a80', '778779'].map(rgb);
const foundation = rgb('aaa79b'),
  gray = rgb('91958a'),
  gold = rgb('aa935c');
function archWindow(out, x, y, z, w, h, detail, index, back = false) {
  const n = detail === 'master' ? 10 : detail === 'district' ? 7 : 4;
  const r = w / 2,
    lintel = h - r;
  const p = (x0, y0, depth = 0) => [x + x0, y + y0, z + depth];
  const a = p(-r, 0),
    b = p(r, 0),
    c = p(r, lintel),
    d = p(-r, lintel);
  const color = glazing[index % 5];
  if (back) quad4(out, 'glass', b, a, d, c, color);
  else quad4(out, 'glass', a, b, c, d, color);
  const offset = back ? -0.04 : 0.04;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    const I = p(r * Math.cos(a), lintel + r * Math.sin(a));
    const J = p(r * Math.cos(b), lintel + r * Math.sin(b));
    if (back) tri(out, 'glass', p(0, lintel), J, I, color);
    else tri(out, 'glass', p(0, lintel), I, J, color);
    if (detail === 'skyline') continue;
    const A = p((r + 0.33) * Math.cos(a), lintel + (r + 0.33) * Math.sin(a), offset);
    const B = p((r + 0.33) * Math.cos(b), lintel + (r + 0.33) * Math.sin(b), offset);
    if (back) quad4(out, 'trim', J, B, A, I, stone[2]);
    else quad4(out, 'trim', I, A, B, J, stone[2]);
  }
}
function cupola(out, x, z, y, n, scale) {
  const shape = [
    [0, 2.19],
    [0.63, 2.19],
    [2.34, 2.11],
    [4.01, 1.98],
    [5.66, 1.58],
    [7.04, 0.78],
    [8.3, 0.32],
  ];
  lathe(
    out,
    'copper',
    [x, z],
    shape.map(([h, r]) => [y + h * scale, r * scale, r * scale]),
    n,
    green[1],
  );
  lathe(
    out,
    'trim',
    [x, z],
    [
      [y - 0.22, 2.23 * scale, 2.23 * scale],
      [y + 0.21, 2.3 * scale, 2.3 * scale],
    ],
    n,
    stone[2],
  );
}
function dome(out, detail) {
  const n = detail === 'master' ? 48 : detail === 'district' ? 29 : 10;
  const center = [0, -7.7];
  const ring = (slot, rows, palette) => {
    const used =
      detail === 'skyline' && rows.length >= 6
        ? rows.filter((_, i) => i === rows.length - 1 || i % 2 === 0)
        : rows;
    lathe(
      out,
      slot,
      center,
      used.map(([h, r]) => [h, r, r]),
      n,
      palette,
    );
  };
  ring(
    'masonry',
    [
      [33.49, 16.61],
      [35.72, 17.16],
      [37.91, 16.8],
      [50.44, 16.48],
      [51.43, 16.91],
    ],
    stone[2],
  );
  ring(
    'trim',
    [
      [50.85, 16.91],
      [51.72, 17.32],
      [52.45, 16.58],
    ],
    stone[1],
  );
  ring(
    'copper',
    [
      [52.36, 16.72],
      [57.91, 16.56],
      [63.54, 15.32],
      [69.26, 13.51],
      [74.39, 10.81],
      [78.52, 7.36],
      [81.37, 4.43],
      [82.17, 3.05],
    ],
    green[1],
  );
  ring(
    'masonry',
    [
      [81.98, 3.11],
      [83.04, 3.21],
      [87.26, 2.84],
      [88.08, 3.09],
    ],
    stone[2],
  );
  cupola(out, 0, -7.7, 87.96, detail === 'master' ? 18 : 10, 0.37);
  beam(out, 'gold', [0, 90.79, -7.7], [0, 93.41, -7.7], 0.19, 0.19, gold);
  beam(out, 'gold', [-1.01, 92.34, -7.7], [1.01, 92.34, -7.7], 0.17, 0.18, gold);
  const cols = detail === 'master' ? 24 : detail === 'district' ? 16 : 5;
  for (let i = 0; i < cols; i++) {
    const a = (i * 2 * Math.PI) / cols;
    const p = (r, y) => [r * Math.cos(a), y, -7.7 + r * Math.sin(a)];
    beam(out, 'trim', p(16.77, 38.11), p(16.73, 51.06), 0.35, 0.4, stone[3]);
    if (detail === 'master')
      for (const [l, h] of [
        [
          [16.74, 52.72],
          [16.42, 58.17],
        ],
        [
          [16.42, 58.17],
          [15.31, 63.54],
        ],
        [
          [15.31, 63.54],
          [13.43, 69.35],
        ],
      ]) {
        beam(out, 'roof', p(...l), p(...h), 0.14, 0.16, green[(i + 1) % 4]);
      }
  }
}
function cornerTower(out, x, detail) {
  abox(out, 'masonry', [x - 5.32, 2.43, 20.4], [x + 5.32, 38.74, 32.58], stone[1]);
  abox(out, 'trim', [x - 5.54, 35.63, 20.15], [x + 5.54, 36.36, 32.81], stone[2]);
  abox(out, 'masonry', [x - 4.02, 38.71, 21.98], [x + 4.02, 45.47, 31.39], stone[0]);
  abox(out, 'trim', [x - 4.11, 45.36, 21.91], [x + 4.11, 45.97, 31.49], stone[2]);
  cupola(out, x, 26.69, 45.95, detail === 'master' ? 18 : detail === 'district' ? 12 : 5, 1.25);
  archWindow(out, x, 39.18, 31.45, 2.94, 5.61, detail, 1);
  archWindow(out, x, 19.69, 32.64, 2.81, 10.51, detail, 2);
}
function roseWindow(out, detail) {
  const n = detail === 'master' ? 32 : detail === 'district' ? 20 : 10;
  const center = [0, 29.15, 35.61],
    r = 4.95;
  const p = (a, r, z = 0) => [r * Math.cos(a), center[1] + r * Math.sin(a), center[2] + z];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    tri(out, 'glass', center, p(a, r), p(b, r), glazing[i % 5]);
    quad4(
      out,
      'trim',
      p(a, r, 0.03),
      p(a, r + 0.42, 0.05),
      p(b, r + 0.42, 0.05),
      p(b, r, 0.03),
      stone[2],
    );
    if (detail !== 'skyline' && i % 2 === 0)
      beam(out, 'trim', [0, 29.15, 35.67], p(a, r, 0.06), 0.14, 0.13, stone[0]);
  }
}
function body(out, detail) {
  abox(out, 'masonry', [-20.1, 2.43, -55.4], [20.1, 31.59, 35.54], stone[0]);
  abox(out, 'masonry', [-39.8, 2.44, -23.16], [39.8, 28.46, 10.81], stone[1]);
  gableRoof(out, 'roof', [0, -53.82], [0, 29.5], 38.1, 31.56, 39.14, gray, {
    endSlot: 'masonry',
    endColor: stone[1],
  });
  gableRoof(out, 'roof', [-39.7, -5.37], [39.7, -5.37], 31.16, 28.35, 36.18, gray, {
    endSlot: 'masonry',
    endColor: stone[0],
  });
  for (const x of [-25.19, 25.19]) cornerTower(out, x, detail);
  for (const x of [-10.7, 0, 10.7]) archWindow(out, x, 3.11, 35.59, 5.38, 14.16, detail, 3);
  roseWindow(out, detail);
  const a = [-19.72, 34.17, 35.65],
    b = [19.72, 34.17, 35.65],
    c = [0, 40.32, 35.65];
  tri(out, 'masonry', a, b, c, stone[2]);
  abox(out, 'trim', [-20.12, 33.67, 35.49], [20.12, 34.4, 36.28], stone[2]);
  if (detail !== 'skyline')
    for (const x of [-18.75, -14.7, 14.7, 18.75])
      beam(out, 'trim', [x, 2.44, 35.69], [x, 31.89, 35.69], 0.49, 0.52, stone[2]);
}
function make(out, detail) {
  abox(out, 'base', [-43.2, 0, -57], [43.2, 2.43, 38.91], foundation);
  body(out, detail);
  dome(out, detail);
  const n = detail === 'master' ? 16 : detail === 'district' ? 9 : 5;
  for (let i = 0; i < n; i++) {
    const z = 38.72 + i * 0.66;
    abox(out, 'base', [-23.42, 0, z], [23.42, 2.4 - (i * 2.31) / n, z + 0.72], foundation);
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
