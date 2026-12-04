import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.23 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.71, metallic: 0.18 },
  plinth: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26, metallic: 0.27 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
};
const pale = ['c9cfcb', 'ced2ce', 'c8ceca', 'd2d5ce'].map(rgb);
const silver = rgb('aab3b0');
const glass = ['85979a', '92a4a4', '6c8089', '758b8c'].map(rgb);
const stone = rgb('a7afaa');
const white = rgb('d0d4cd');
const main = [
  [-86, -9, 3, 8],
  [-73, -14, 25, 18],
  [-55, -17, 44, 34],
  [-27, -21, 53, 48],
  [2, -19, 57, 56.48],
  [25, -15, 51, 51],
  [44, -10, 34, 36],
  [57, -7, 17, 19],
  [62, -1, 3, 7.5],
];
const small = [
  [45, -33, 3, 6],
  [52, -30, 16, 12],
  [66, -25, 23, 20],
  [77, -21, 26, 24],
  [88, -17, 24, 22],
  [103, -16, 17, 15],
  [112, -14, 5, 7],
];
function smooth(rows, pos) {
  const index = Math.min(rows.length - 2, Math.floor(pos));
  const t = pos - index;
  const eased = t * t * (3 - 2 * t);
  const a = rows[index],
    b = rows[index + 1];
  return [a[0] + (b[0] - a[0]) * t, ...a.slice(1).map((v, i) => v + (b[i + 1] - v) * eased)];
}
function envelopePoint(rows, length, angle) {
  const [x, middle, ridgeWidth, high] = smooth(rows, length);
  const radial = Math.sin(angle);
  const broad = angle > 0.5 * Math.PI ? 0.9 : 1.0;
  const z = middle + ridgeWidth * Math.cos(angle) * (1 - 0.08 * radial);
  const y = 4.6 + (high - 4.6) * Math.pow(Math.max(0, radial), broad);
  return [x, y, z];
}
function envelope(out, rows, detail, mainHall) {
  const divs = detail === 'master' ? 32 : detail === 'district' ? 18 : 8;
  const segment = detail === 'master' ? 6 : detail === 'district' ? 2 : 1;
  const strips = (rows.length - 1) * segment;
  const sample = (i, j) => envelopePoint(rows, i / segment, (Math.PI * j) / divs);
  for (let i = 0; i < strips; i++) {
    for (let j = 0; j < divs; j++) {
      const a = sample(i, j),
        b = sample(i + 1, j),
        c = sample(i + 1, j + 1),
        d = sample(i, j + 1);
      const x = (a[0] + c[0]) * 0.5;
      const transparent = mainHall
        ? j / divs > 0.055 && j / divs < 0.31 && x > -48 && x < 23
        : j / divs > 0.05 && j / divs < 0.34 && x > 63 && x < 95;
      const slot = transparent ? 'glass' : 'shell';
      const palette = transparent ? glass : pale;
      tri(out, slot, a, b, d, palette[(i + 2 * j) % palette.length]);
      tri(out, slot, b, c, d, palette[(i + 2 * j + 1) % palette.length]);
      if (transparent && detail === 'master') {
        if (i % 2 === 0) beam(out, 'trim', a, c, 0.24, 0.19, silver);
        if (j === Math.ceil(divs * 0.06)) beam(out, 'trim', a, b, 0.23, 0.2, silver);
      }
    }
  }
  for (let i = 0; i < strips; i++) {
    for (const j of [0, divs]) {
      const [a, b] = [sample(i, j), sample(i + 1, j)];
      const baseA = [a[0], 0.54, a[2] * 0.99],
        baseB = [b[0], 0.54, b[2] * 0.99];
      if (j === 0) quad4(out, 'wall', baseA, baseB, b, a, white);
      else quad4(out, 'wall', baseB, baseA, a, b, white);
    }
  }
  for (const i of [0, strips])
    for (let j = 0; j < divs; j++) {
      const [a, b] = [sample(i, j), sample(i, j + 1)];
      const footA = [a[0], 0.54, a[2]],
        footB = [b[0], 0.54, b[2]];
      if (i === 0) quad4(out, 'wall', footA, footB, b, a, white);
      else quad4(out, 'wall', footB, footA, a, b, white);
    }
}
function path(out, detail) {
  if (detail === 'skyline') return;
  const steps = detail === 'master' ? 38 : 12;
  const pc = (t, width) => {
    const section = 1.42 + t * 3.95;
    const angle = 0.64 + t * 1.02 + Math.sin(t * Math.PI * 2) * 0.11;
    const p = envelopePoint(main, section, angle + width * 0.035);
    return [p[0], p[1] + 0.25, p[2]];
  };
  for (let i = 0; i < steps; i++) {
    const a = i / steps,
      b = (i + 1) / steps;
    const left = pc(a, 1),
      right = pc(a, -1),
      nextRight = pc(b, -1),
      nextLeft = pc(b, 1);
    tri(out, 'shell', left, right, nextRight, white);
    tri(out, 'shell', left, nextRight, nextLeft, white);
    if (detail !== 'skyline') {
      for (const side of [-1, 1]) {
        const low = pc(a, side),
          high = pc(b, side);
        beam(
          out,
          'trim',
          [low[0], low[1] + 0.28, low[2]],
          [high[0], high[1] + 0.28, high[2]],
          0.15,
          0.17,
          silver,
        );
      }
    }
  }
}
function build(out, detail) {
  const s = detail === 'master' ? 52 : detail === 'district' ? 24 : 10;
  lathe(
    out,
    'plinth',
    [8, 5],
    [
      [0, 116, 78],
      [0.24, 116, 78],
      [0.57, 111, 75],
    ],
    s,
    stone,
  );
  envelope(out, main, detail, true);
  envelope(out, small, detail, false);
  path(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
