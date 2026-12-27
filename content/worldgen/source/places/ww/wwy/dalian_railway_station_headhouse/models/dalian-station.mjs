import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.91 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.16 },
};
const cream = rgb('c6bba8');
const lintel = rgb('d0c5b2');
const shadow = rgb('a89e90');
const stone = rgb('ada69b');
const gray = rgb('9da39f');
const glass = rgb('52616b');
const blue = rgb('61808b');
const clock = rgb('d2d3c6');
const dial = rgb('4a4b43');
const green = rgb('4c7b65');
function disk(out, slot, center, r, n, color) {
  const [x, y, z] = center;
  const point = (i) => [
    x + r * Math.cos((i * 2 * Math.PI) / n),
    y + r * Math.sin((i * 2 * Math.PI) / n),
    z,
  ];
  for (let i = 0; i < n; i++) tri(out, slot, center, point(i), point(i + 1), color);
}
function clockFace(out, detail, front) {
  const sides = detail === 'master' ? 28 : 12;
  const x = 0,
    y = 21.2;
  disk(out, 'stone', [x, y, front], 2.29, sides, shadow);
  disk(out, 'trim', [x, y, front + 0.04], 2.08, sides, dial);
  disk(out, 'stone', [x, y, front + 0.08], 1.92, sides, clock);
  for (const [h, len, width] of [
    [1.4, 1.31, 0.115],
    [-0.52, 0.98, 0.17],
  ]) {
    beam(
      out,
      'trim',
      [0, y, front + 0.13],
      [Math.sin(h) * len, y + Math.cos(h) * len, front + 0.13],
      width,
      0.048,
      dial,
    );
  }
  if (detail !== 'master') return;
  for (let i = 0; i < 12; i++) {
    const a = (i * 2 * Math.PI) / 12;
    const point = (r) => [r * Math.cos(a), y + r * Math.sin(a), front + 0.12];
    beam(out, 'trim', point(1.68), point(1.83), 0.085, 0.045, dial);
  }
}
function curvedBlock(out, detail) {
  const width = 23;
  const front = (x) => 18.0 + 4.3 * (1 - (x / width) * (x / width));
  const sides = detail === 'master' ? 24 : detail === 'district' ? 12 : 6;
  const bands = [
    [-0.04, 3.48, 'stone', cream],
    [3.48, 15.9, 'glass', blue],
    [15.9, 16.54, 'stone', lintel],
    [16.54, 23.97, 'stone', cream],
    [23.97, 24.75, 'roof', shadow],
  ];
  for (let i = 0; i < sides; i++) {
    const a = -width + (2 * width * i) / sides,
      b = -width + (2 * width * (i + 1)) / sides;
    for (const [y1, y2, slot, color] of bands) {
      quad4(
        out,
        slot,
        [a, Math.max(0.08, y1), front(a)],
        [b, Math.max(0.08, y1), front(b)],
        [b, y2, front(b)],
        [a, y2, front(a)],
        color,
      );
    }
    const zz = front(a) + 0.055;
    if (detail !== 'skyline' && i > 0)
      beam(out, 'stone', [a, 3.3, zz], [a, 16.49, zz], 0.58, 0.52, lintel);
    if (detail === 'master')
      for (const y of [6.05, 9.4, 12.75]) {
        beam(out, 'trim', [a, y, front(a) + 0.08], [b, y, front(b) + 0.08], 0.13, 0.11, gray);
      }
    quad4(
      out,
      'roof',
      [a, 24.75, -14],
      [a, 24.75, front(a)],
      [b, 24.75, front(b)],
      [b, 24.75, -14],
      shadow,
    );
  }
  abox(out, 'stone', [-width, 0.15, -15], [width, 24.1, 17.6], cream);
  clockFace(out, detail, 22.47);
  for (const a of [-16, -10, -4, 2, 8, 14]) {
    abox(out, 'glass', [a, 0.76, 21.5], [a + 4.0, 3.47, 22.31], glass);
  }
  if (detail === 'master') {
    const marks = [
      [-5.55, 18.45, -2.05, 18.45],
      [-3.8, 19.39, -3.96, 18.0],
      [-3.96, 18.0, -5.38, 17.26],
      [-3.96, 18.0, -2.18, 17.21],
      [2.76, 19.12, 5.38, 19.12],
      [3.72, 19.32, 3.02, 18.52],
      [3.02, 18.52, 4.96, 18.52],
      [3.12, 18.07, 5.42, 18.07],
      [4.36, 19.01, 4.36, 17.64],
      [1.95, 19.04, 2.3, 18.76],
      [1.73, 18.4, 2.42, 18.4],
      [2.42, 18.4, 2.37, 17.73],
      [2.37, 17.73, 1.84, 17.46],
      [2.37, 17.73, 3.17, 17.31],
      [3.17, 17.31, 5.77, 17.28],
    ];
    for (const [a, y, b, v] of marks)
      beam(out, 'trim', [a, y, 22.48], [b, v, 22.48], 0.22, 0.09, green);
  }
}
function build(out, detail) {
  // Match the 100 m headhouse width and stop at the adjoining waiting room (OSM 219032855).

  abox(out, 'base', [-50, 0, -17], [50, 0.36, 21.4], stone);
  abox(out, 'stone', [-48.5, 0.36, -16], [48.5, 14.8, 13.9], cream);
  abox(out, 'roof', [-49, 14.74, -16.35], [49, 15.23, 14.52], shadow);
  for (const side of [-1, 1]) {
    const n = detail === 'skyline' ? 3 : 8;
    const left = side === -1 ? -49 : 23;
    const right = side === -1 ? -23 : 49;
    for (let i = 0; i < n; i++) {
      const x = left + ((right - left) * (i + 0.2)) / n;
      const w = ((right - left) * 0.61) / n;
      for (const [y, h] of [
        [2.9, 2.55],
        [7.21, 2.63],
        [10.55, 2.02],
      ]) {
        abox(out, 'glass', [x, y, 13.87], [x + w, y + h, 14.02], glass);
        if (detail !== 'skyline') abox(out, 'glass', [x, y, -16.13], [x + w, y + h, -15.95], glass);
      }
    }
  }
  for (const y of [2.59, 6.53, 10.02, 13.79]) {
    abox(out, 'stone', [-49, y, 13.81], [49, y + 0.24, 14.25], lintel);
  }
  // Low continuous canopy along the forecourt seen in the south station photographs.
  abox(out, 'roof', [-48, 4.9, 13.5], [48, 5.53, 23.4], shadow);
  for (const x of [-44, -33, -22, -11, 0, 11, 22, 33, 44])
    abox(out, 'stone', [x - 0.39, 0.29, 20.2], [x + 0.39, 4.93, 20.99], cream);
  curvedBlock(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
