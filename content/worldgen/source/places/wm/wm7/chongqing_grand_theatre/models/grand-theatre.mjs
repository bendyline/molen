/** Glass-covered halls folded around their long axis above the Jiangbeizui stone terrace. */
import {
  abox,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.86, metallic: 0 },
  floor: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.8, metallic: 0 },
  outerGlass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.22 },
  entryGlass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.2 },
};

const facadeTint = ['9bb8a9', '9fbfb0', 'a8c6b7', '91b1a6', 'b1c7b8', 'a5beb1'].map(rgb);
const roofTint = ['b5c5ba', 'a6bcaf', 'b8c7be', 'adc3b7', 'a4b9ad'].map(rgb);
const entranceTint = ['587176', '627c7a', '6c8281', '718886'].map(rgb);
const plaza = rgb('b4ada0');
const soffit = rgb('9baca1');
const strip = rgb('abbcb2');
const support = rgb('9caaa0');

const platform = [
  [-72, 82],
  [-52, 118],
  [33, 121],
  [72, 89],
  [74, -58],
  [43, -110],
  [-29, -124],
  [-70, -95],
  [-77, -15],
];
const hulls = [
  {
    base: [
      [-43, 13, 80],
      [3, 13, 88],
      [48, 13, 63],
      [46, 14, 2],
      [15, 12, -26],
      [-42, 12, -14],
      [-56, 13, 25],
    ],
    top: [
      [-53, 31, 96],
      [9, 39, 110],
      [61, 51, 68],
      [54, 59, 8],
      [9, 57, -36],
      [-51, 47, -9],
      [-63, 43, 35],
    ],
    crest: [15, 64, 12],
  },
  {
    base: [
      [-50, 16, 20],
      [1, 15, 11],
      [34, 13, -18],
      [37, 12, -72],
      [19, 12, -96],
      [-31, 11, -100],
      [-55, 15, -59],
    ],
    top: [
      [-64, 40, 31],
      [2, 42, 17],
      [46, 53, -22],
      [48, 44, -79],
      [17, 29, -107],
      [-39, 26, -111],
      [-65, 36, -68],
    ],
    crest: [-7, 55, -47],
  },
  {
    base: [
      [-63, 10, 39],
      [-30, 10, 52],
      [2, 10, -2],
      [-12, 10, -67],
      [-58, 10, -75],
      [-68, 10, -20],
    ],
    top: [
      [-69, 24, 46],
      [-29, 28, 50],
      [13, 35, -5],
      [-7, 28, -77],
      [-63, 25, -78],
      [-72, 28, -20],
    ],
    crest: [-37, 39, -13],
  },
];
const detail = {
  skyline: { columns: 3, rows: 2, seams: false, stairs: 4 },
  district: { columns: 7, rows: 4, seams: false, stairs: 7 },
  street: { columns: 13, rows: 6, seams: true, stairs: 13 },
  closeup: { columns: 20, rows: 8, seams: true, stairs: 19 },
};
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const point = (a, b, c, d, u, v) => lerp(lerp(a, b, u), lerp(d, c, u), v);
function patch(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}

function foldedFacade(out, a, b, c, d, options, seed) {
  const at = (u, v) => point(a, b, c, d, u, v);
  for (let x = 0; x < options.columns; x++) {
    const u0 = x / options.columns;
    const u1 = (x + 1) / options.columns;
    for (let y = 0; y < options.rows; y++) {
      const v0 = y / options.rows;
      const v1 = (y + 1) / options.rows;
      patch(
        out,
        'outerGlass',
        at(u0, v0),
        at(u1, v0),
        at(u1, v1),
        at(u0, v1),
        facadeTint[(x * 5 + y * 3 + seed) % facadeTint.length],
      );
    }
    if (options.seams && x > 0) beam(out, 'edge', at(u0, 0), at(u0, 1), 0.1, 0.16, strip);
  }
  if (options.seams)
    for (let y = 1; y < options.rows; y++) {
      beam(out, 'edge', at(0, y / options.rows), at(1, y / options.rows), 0.11, 0.14, strip);
    }
}

function hull(out, { base, top, crest }, i, options) {
  for (let face = 0; face < base.length; face++) {
    const next = (face + 1) % base.length;
    foldedFacade(out, base[face], base[next], top[next], top[face], options, i * 2 + face);
    tri(out, 'roof', top[face], top[next], crest, roofTint[(face + i) % roofTint.length]);
    tri(out, 'edge', base[face], [0, 11, i ? -29 : 32], base[next], soffit);
    if (options.seams) beam(out, 'edge', top[face], top[next], 0.2, 0.21, strip);
  }
}

function recessedHall(out, x0, x1, z0, z1, height, options) {
  abox(out, 'entryGlass', [x0, 1.55, z0], [x1, height, z1], entranceTint[0]);
  const columns = options.columns;
  for (const z of [z0 - 0.11, z1 + 0.11])
    for (let i = 0; i < columns; i++) {
      const a = x0 + ((x1 - x0) * i) / columns;
      const b = x0 + ((x1 - x0) * (i + 1)) / columns;
      const panel = [
        [a, 1.6, z],
        [b, 1.6, z],
        [b, height - 0.04, z],
        [a, height - 0.04, z],
      ];
      if (z < z0) panel.reverse();
      quad4(out, 'entryGlass', ...panel, entranceTint[i % entranceTint.length]);
      if (options.seams && i)
        abox(
          out,
          'edge',
          [a - 0.068, 1.57, z - 0.09],
          [a + 0.068, height + 0.018, z + 0.09],
          support,
        );
    }
}

function steps(out, options) {
  for (let i = 0; i < options.stairs; i++) {
    const start = 3.6 - ((i + 1) * 3.6) / options.stairs;
    const y = 1.45 - (i * 1.45) / options.stairs;
    abox(out, 'floor', [-28, 0, 118 + start], [32, y, 118 + start + 3.9 / options.stairs], plaza);
  }
}

function build(out, options) {
  const slab = (ring, y) => ring.map(([x, z]) => [x, y, z]);
  const lower = slab(platform, 0);
  const upper = slab(platform, 1.55);
  for (let i = 0; i < platform.length; i++) {
    const next = (i + 1) % platform.length;
    quad4(out, 'stone', lower[i], lower[next], upper[next], upper[i], plaza);
  }
  fan(out, 'stone', upper, plaza);
  fan(out, 'stone', lower.toReversed(), plaza);
  recessedHall(out, -37, 29, 34, 82, 15.6, options);
  recessedHall(out, -35, 29, -90, -42, 14.8, options);
  recessedHall(out, -37, 29, -48, 42, 16.2, options);
  for (let i = 0; i < hulls.length; i++) hull(out, hulls[i], i, options);
  for (const x of [-32, -14, 8, 28]) {
    abox(out, 'stone', [x, 1.55, 82], [x + 1.4, 12.9, 84.4], support);
    abox(out, 'stone', [x, 1.55, -92], [x + 1.15, 12.6, -90], support);
  }
  steps(out, options);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
