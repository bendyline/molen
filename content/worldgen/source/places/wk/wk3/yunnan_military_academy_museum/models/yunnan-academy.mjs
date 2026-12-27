import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  gableRoof,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const shade = rgb('5d655d');
const ochre = rgb('c58b3f');
const ochres = ['c89042', 'ca9147', 'c58838'].map(rgb);
const pale = rgb('c7b686');
const stone = rgb('a8a18e');
const red = rgb('82362f');
const trim = rgb('a7764e');
const glass = rgb('536160');
const roofs = ['77776a', '6b6c63', '727367'].map(rgb);
function wing(out, side, detail) {
  const a = (side * Math.PI) / 2,
    c = Math.cos(a),
    s = Math.sin(a);
  const p = (x, y, z) => [c * x + s * z, y, -s * x + c * z];
  const box = (slot, lo, hi, color) => {
    const left = p(...lo),
      right = p(...hi);
    abox(
      out,
      slot,
      left.map((x, i) => Math.min(x, right[i])),
      left.map((x, i) => Math.max(x, right[i])),
      color,
    );
  };
  for (const [lo, hi] of [
    [-60, -5.8],
    [5.8, 60],
  ]) {
    box('footing', [lo, -3.5, 50], [hi, 0.46, 60], stone);
    box('wall', [lo, 0.46, 50.1], [hi, 7.23, 60], ochres[side % 3]);
  }
  box('wall', [-5.82, 4.2, 50.1], [5.82, 7.28, 60], ochre);
  for (const y of [0.95, 3.96, 7.12]) {
    for (const [lo, hi] of [
      [-60, -5.7],
      [5.7, 60],
    ])
      box('trim', [lo, y, 59.74], [hi, y + 0.15, 60.13], y === 3.96 ? trim : pale);
  }
  const roofPos = (x, z) => {
    const p2 = p(x, 0, z);
    return [p2[0], p2[2]];
  };
  gableRoof(
    out,
    'roof',
    roofPos(-59.78, 55),
    roofPos(59.78, 55),
    10.05,
    7.42,
    10,
    roofs[side % 3],
    { overhang: 0.55, endSlot: 'wall', endColor: ochre },
  );
  if (detail === 'skyline') return;
  const windowCount = detail === 'master' ? 12 : 6;
  for (const side of [-1, 1])
    for (let i = 0; i < windowCount; i++) {
      const x = side * (9 + (48 * (i + 0.3)) / windowCount);
      for (const [base, height] of [
        [1.68, 1.37],
        [4.81, 1.48],
      ]) {
        box('trim', [x - 0.82, base - 0.13, 59.94], [x + 0.82, base + height + 0.12, 60.2], red);
        box('glass', [x - 0.66, base, 60.18], [x + 0.66, base + height, 60.23], glass);
        if (detail === 'master')
          beam(out, 'trim', p(x, base, 60.26), p(x, base + height, 60.26), 0.07, 0.08, pale);
      }
      if (detail === 'master') {
        const outer = p(x, 1.49, 49.89),
          inner = p(x, 3.18, 49.89);
        beam(out, 'trim', outer, inner, 1.43, 0.18, red);
      }
    }
  if (side === 0) return;
  const span = 4.8;
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 14,
      b = ((i + 1) * Math.PI) / 14;
    const center = 2.21;
    const f = (r, t) => [r * Math.cos(t), center + r * 0.42 * Math.sin(t)];
    const quad = [f(span, a), f(span, b), f(span + 0.52, b), f(span + 0.52, a)].map(([x, y]) =>
      p(x, y, 60.15),
    );
    quad4(out, 'wall', ...quad.reverse(), pale);
  }
  for (const x of [-5.35, 5.35]) {
    box('wall', [x - 0.57, -3.5, 50.1], [x + 0.57, 3.18, 60.23], ochre);
  }
}
// The gatehouse looks east through the separate fence on Cuihu West Road.
function easternGate(out, detail) {
  const box = (slot, lo, hi, tint) => abox(out, slot, lo, hi, tint);
  for (const x of [-5.25, 5.25]) {
    box('wall', [x - 2.6, -3.5, 49.8], [x + 2.6, 3.35, 61.7], ochre);
    box('footing', [x - 2.69, -3.5, 61.4], [x + 2.69, -0.94, 61.9], stone);
  }
  box('wall', [-7.85, 3.25, 49.8], [7.85, 12.3, 61.7], ochre);
  box('wall', [-5.92, 12.24, 50], [5.92, 13.68, 61.6], ochre);
  box('wall', [-2.85, 13.64, 50.1], [2.85, 14.72, 61.58], ochre);
  box('trim', [-0.25, 14.68, 60.45], [0.25, 16.5, 61.64], stone);
  if (detail === 'skyline') return;
  for (let i = 0; i < 16; i++) {
    const p = (n, r) => [
      r * Math.cos((n * Math.PI) / 16),
      0.73 + r * Math.sin((n * Math.PI) / 16),
      61.98,
    ];
    beam(out, 'footing', p(i, 2.7), p(i + 1, 2.7), 0.38, 0.35, stone);
    const a = p(i, 2.62),
      b = p(i + 1, 2.62);
    quad4(out, 'wall', a, [a[0], 3.6, 61.97], [b[0], 3.6, 61.97], b, ochre);
  }
  for (const x of [-2.71, 2.71])
    box('footing', [x - 0.21, -3.5, 61.67], [x + 0.21, 0.8, 62.12], stone);
  for (const [half, y] of [
    [8, 3.65],
    [8, 7.6],
    [8, 12.25],
    [6, 13.56],
    [3, 14.65],
  ])
    box('trim', [-half, y, 61.4], [half, y + 0.16, 61.97], trim);
  for (const x of [-5.08, 0, 5.08])
    for (const y of [4.3, 8.64]) {
      if (!x && y === 4.3) continue;
      const h = x ? 2.16 : 2.76;
      box('trim', [x - 0.89, y, 61.64], [x + 0.89, y + h, 61.93], red);
      box('glass', [x - 0.73, y + 0.14, 61.89], [x + 0.73, y + h - 0.14, 62], glass);
      box('trim', [x - 0.06, y, 61.98], [x + 0.06, y + h, 62.05], red);
      box('trim', [x - 0.73, y + h * 0.62, 61.98], [x + 0.73, y + h * 0.62 + 0.12, 62.03], red);
    }
  box('wall', [-2.16, 4.9, 61.67], [2.16, 6, 61.99], pale);
  for (const x of [-6.85, -2.58, 2.58, 6.85]) {
    const top = Math.abs(x) > 6 ? 12.8 : 14.98;
    box('trim', [x - 0.18, 3.58, 61.57], [x + 0.18, top, 61.95], trim);
  }
}
function build(out, detail) {
  easternGate(out, detail);
  for (let i = 0; i < 4; i++) wing(out, i, detail);
}
export const buildMaster = layered((out) => build(out, 'master'));
export const buildDistrict = layered((out) => build(out, 'district'));
export const buildSkyline = layered((out) => build(out, 'skyline'));
