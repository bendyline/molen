import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  relief: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  step: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.65 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const cream = rgb('c3baaa'),
  pale = rgb('d5cdbb'),
  base = rgb('a9aa9e');
const glass = ['656f70', '616d71', '728080', '647374'].map(rgb);
const zinc = ['a2a6a5', 'b8bab6', 'acaead', '9a9f9e'].map(rgb);
const relief = ['b0a291', 'bbaa94', 'a99b87', 'c9bba5'].map(rgb);
const beamColor = rgb('8d928f');
function roofPoint(x, z, offset = 0) {
  const u = Math.abs(x) / 34;
  const v = (z + 19) / 52;
  return [x, 18.4 + 4.25 * v + 6 * u * u - 1.65 * v * v + offset, z];
}
function saddle(out, detail) {
  const nx = detail === 'master' ? 28 : detail === 'district' ? 14 : 6;
  const nz = detail === 'master' ? 10 : detail === 'district' ? 6 : 4;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = -34 + (i * 68) / nx,
        xx = -34 + ((i + 1) * 68) / nx,
        z = -19 + (j * 52) / nz,
        zz = -19 + ((j + 1) * 52) / nz;
      const a = roofPoint(x, z),
        b = roofPoint(x, zz),
        c = roofPoint(xx, zz),
        d = roofPoint(xx, z);
      const aa = roofPoint(x, z, -0.62),
        bb = roofPoint(x, zz, -0.62),
        cc = roofPoint(xx, zz, -0.62),
        dd = roofPoint(xx, z, -0.62);
      tri(out, 'roof', a, b, c, zinc[i % 4]);
      tri(out, 'roof', a, c, d, zinc[i % 4]);
      tri(out, 'frame', aa, cc, bb, beamColor);
      tri(out, 'frame', aa, dd, cc, beamColor);
      if (j === 0) quad4(out, 'frame', a, d, dd, aa, beamColor);
      if (j === nz - 1) quad4(out, 'frame', c, b, bb, cc, beamColor);
      if (i === 0) quad4(out, 'frame', b, a, aa, bb, beamColor);
      if (i === nx - 1) quad4(out, 'frame', d, c, cc, dd, beamColor);
    }
  for (const x of [-34, 34]) {
    for (let j = 0; j < nz; j++) {
      const a = roofPoint(x, -19 + (j * 52) / nz, 0.18),
        b = roofPoint(x, -19 + ((j + 1) * 52) / nz, 0.18);
      beam(out, 'frame', a, b, 0.49, 0.37, zinc[1]);
    }
  }
}
function centralGlazing(out, detail) {
  const n = detail === 'master' ? 14 : detail === 'district' ? 8 : 3;
  const start = -25,
    last = 25,
    yf = 2.2;
  for (let i = 0; i < n; i++) {
    const x = start + (i * (last - start)) / n,
      xx = start + ((i + 1) * (last - start)) / n;
    const top = roofPoint(x, 25, -0.64)[1],
      top2 = roofPoint(xx, 25, -0.64)[1],
      z = 23.45;
    quad4(out, 'glass', [x, yf, z], [xx, yf, z], [xx, top2, z], [x, top, z], glass[i % 4]);
    if (detail === 'skyline') continue;
    beam(out, 'frame', [x, yf, z + 0.08], [x, top, z + 0.08], 0.12, 0.14, beamColor);
    for (const y of [5.9, 11.3, 16.2])
      beam(out, 'frame', [x, y, z + 0.09], [xx, y, z + 0.09], 0.13, 0.13, beamColor);
  }
  if (detail !== 'skyline')
    for (const x of detail === 'master' ? [-23, -15, -7, 7, 15, 23] : [-23, -7, 7, 23]) {
      lathe(
        out,
        'wall',
        [x, 29.9],
        [
          [2.2, 0.74, 0.74],
          [3, 0.54, 0.54],
          [roofPoint(x, 29.9, -0.65)[1], 0.49, 0.49],
        ],
        9,
        pale,
      );
    }
}
function stoneRelief(out, x, width, detail) {
  const z = 16.22,
    border = rgb('968c7d');
  abox(out, 'relief', [x, 4, 16], [x + width, 15.2, z], relief[1]);
  if (detail === 'skyline') return;
  const cols = detail === 'master' ? 17 : 8;
  for (let i = 0; i < cols; i++) {
    const xx = x + 0.45 + (width * i) / cols;
    const w = (width / cols) * 0.88;
    const drift = Math.sin(i * 1.71);
    const y = 4.63 + (i % 3) * 0.45 + drift * 0.42;
    const peak = 10.7 + 2.7 * Math.abs(Math.sin(i * 0.4));
    const color = relief[i % 4];
    tri(
      out,
      'relief',
      [xx, y, z + 0.09],
      [xx + w, y + 1.9, z + 0.11],
      [xx + w * 0.62, peak, z + 0.32],
      color,
    );
    if (detail === 'master')
      tri(
        out,
        'relief',
        [xx + w, y + 1.9, z + 0.11],
        [xx + w * 1.16, peak - 1.5, z + 0.24],
        [xx + w * 0.62, peak, z + 0.32],
        relief[(i + 1) % 4],
      );
  }
  abox(out, 'frame', [x, 14.88, z], [x + width, 15.13, z + 0.11], border);
}
function make(out, detail) {
  abox(out, 'step', [-68, 0, -46], [68, 1.1, 21], base);
  for (let i = 0; i < 8; i++) {
    const z = 33 - i * 1.47;
    abox(out, 'step', [-28, 0, z - 2], [28, 0.25 + 0.26 * i, z], i % 2 === 0 ? base : pale);
  }
  abox(out, 'wall', [-66, 1.1, -45], [-26, 17.75, 16], cream);
  abox(out, 'wall', [26, 1.1, -45], [62, 17.75, 16], pale);
  abox(out, 'wall', [-26, 1.1, -45], [26, 15.8, 17.5], cream);
  abox(out, 'wall', [-65, 17.74, -44], [-24, 18.28, 17], pale);
  abox(out, 'wall', [24, 17.74, -44], [62, 18.28, 17], pale);
  stoneRelief(out, -63, 34, detail);
  stoneRelief(out, 30, 25, detail);
  centralGlazing(out, detail);
  const N = detail === 'master' ? 28 : detail === 'district' ? 16 : 10;
  lathe(
    out,
    'wall',
    [57, 12],
    [
      [1.1, 11.4, 11.4],
      [20.25, 11.4, 11.4],
      [20.58, 10.7, 10.7],
    ],
    N,
    pale,
  );
  lathe(
    out,
    'frame',
    [57, 12],
    [
      [20.58, 1.75, 1.75],
      [21.8, 1.65, 1.65],
      [23.2, 2.2, 2.2],
      [24.42, 1.36, 1.36],
      [24.8, 0.23, 0.23],
    ],
    N,
    zinc[2],
  );
  saddle(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
