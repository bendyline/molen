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
const ochre = rgb('c0a054');
const ochres = ['c9ab5f', 'c0a054', 'c6a561'].map(rgb);
const pale = rgb('c7b686');
const stone = rgb('a8a18e');
const red = rgb('875a49');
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
    box('footing', [lo, 0, 50], [hi, 0.46, 60], stone);
    box('wall', [lo, 0.46, 50.1], [hi, 7.23, 60], ochres[side % 3]);
  }
  box('wall', [-5.82, 4.2, 50.1], [5.82, 7.28, 60], ochre);
  for (const y of [0.95, 3.96, 7.12]) {
    box('trim', [-60, y, 59.74], [60, y + 0.15, 60.13], y === 3.96 ? trim : pale);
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
  const windowCount = detail === 'master' ? 12 : 7;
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
    box('wall', [x - 0.57, 0.44, 50.1], [x + 0.57, 3.18, 60.23], ochre);
  }
}
function build(out, detail) {
  for (let i = 0; i < 4; i++) wing(out, i, detail);
}
export const buildMaster = layered((out) => build(out, 'master'));
export const buildDistrict = layered((out) => build(out, 'district'));
export const buildSkyline = layered((out) => build(out, 'skyline'));
