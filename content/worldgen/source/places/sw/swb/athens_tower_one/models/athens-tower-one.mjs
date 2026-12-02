import {
  abox,
  facade,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
};
const tint = ['657777', '607376', '687a7a', '698181', '657975', '647675'].map(rgb);
const pale = rgb('d3cbb4');
const frame = rgb('a4aa9e');
const brown = rgb('a19a83');
const rooftop = rgb('8d9e9a');
const foot = rgb('b2afa1');
const box = (out, slot, x, z, w, d, y0, y1, color) =>
  abox(out, slot, [x - w / 2, y0, z - d / 2], [x + w / 2, y1, z + d / 2], color);

function make(out, detail) {
  box(out, 'base', 0, 0, 44, 40, 0, 0.78, foot);
  box(out, 'wall', -0.6, -1.35, 40, 35, 0.78, 5.78, brown);
  box(out, 'glass', -0.6, 2, 39.87, 31, 0.98, 6.1, tint[2]);
  box(out, 'base', -0.6, -1.64, 40.8, 35.77, 5.92, 7.03, pale);
  const w = 30.4,
    d = 24.65;
  box(out, 'wall', 0, 0, w, d, 7.03, 95.34, brown);
  box(out, 'trim', 0, 0, 31.22, 25.28, 95.22, 96.42, frame);
  box(out, 'roof', -0.2, -1.1, 18.1, 13.7, 96.42, 99.07, rooftop);
  box(out, 'wall', 7.2, -5.1, 5.65, 3.45, 96.4, 98.65, pale);
  box(out, 'trim', 0.73, -0.2, 0.34, 0.34, 98.8, 103, frame);
  box(out, 'trim', -0.9, -0.6, 3.77, 0.12, 101.7, 101.86, frame);

  for (const x of [-15.22, -10.14, -5.04, 0, 5.04, 10.14, 15.22]) {
    box(out, 'base', x, 16.22, 0.66, 0.71, 0.78, 6.46, pale);
  }
  for (const face of [-1, 1]) {
    const z = face * 12.33;
    box(out, 'trim', 0, z, w + 0.22, 0.09, 7.19, 95.13, frame);
    for (const x of [-14.98, 14.98]) box(out, 'wall', x, z, 0.45, 0.3, 7.23, 95.16, pale);
  }
  const facades = [
    [facade([-w / 2, d / 2], [1, 0]), w],
    [facade([w / 2, d / 2], [0, -1]), d],
    [facade([w / 2, -d / 2], [-1, 0]), w],
    [facade([-w / 2, -d / 2], [0, 1]), d],
  ];
  const floors = detail === 0 ? 9 : detail === 1 ? 18 : 28;
  const bays = detail === 0 ? 4 : detail === 1 ? 8 : 14;
  const step = 87.7 / floors;
  for (const [j, [F, span]] of facades.entries()) {
    const pitch = span / bays;
    for (let floor = 0; floor < floors; floor++)
      for (let bay = 0; bay < bays; bay++) {
        const u = (bay + 0.5) * pitch,
          p = pitch * 0.43,
          y = 7.2 + step * floor;
        const a = F.P(u - p, y + 0.19 * step, 0.064),
          b = F.P(u + p, y + 0.19 * step, 0.064);
        const c = F.P(u + p, y + 0.81 * step, 0.064),
          d0 = F.P(u - p, y + 0.81 * step, 0.064);
        quad4(out, 'glass', a, b, c, d0, tint[(floor + 2 * bay + j) % tint.length]);
      }
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
