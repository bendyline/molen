import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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

// The retained main-tower shell leaves the lower tower and elevated connecting element separate.
const podium = [
  [-33.44936, -10.27694],
  [23.99713, -10.15019],
  [23.87495, 10.25581],
  [9.1211, 10.23184],
  [9.17477, 18.28759],
  [-33.51787, 18.18482],
];
const podiumTop = [[0, 2, 1], [0, 3, 2], [0, 5, 3], [5, 4, 3]];

function podiumBand(out, slot, bottom, top, color, scale = 1) {
  const ring = (y) => podium.map(([x, z]) => [x * scale, y, z * scale]);
  const lower = ring(bottom);
  const upper = ring(top);
  loft(out, slot, [lower.slice().reverse(), upper.slice().reverse()], color, { cap: false });
  for (const ids of podiumTop) {
    out.addTriangle(slot, 'palette:#ffffff', ids.map((id) => upper[id]), [0, 1, 0], [[0, 0], [1, 0], [0, 1]], color);
  }
}

function eastArrival(out, detail) {
  const left = -7;
  const right = 3;
  const door = 18.28;
  const front = 20.58;
  loft(
    out,
    'base',
    [
      [[left, 0.76, front], [right, 0.76, front], [right, 0.76, door], [left, 0.76, door]],
      [[left, 2.42, front], [right, 1.84, front], [right, 1.96, door], [left, 2.54, door]],
    ],
    foot,
  );
  if (detail === 0) return;
  const sill = (x) => 2.54 - 0.058 * (x - left);
  abox(out, 'trim', [left, 1.89, 18.2], [right, 5.84, door + 0.015], frame);
  for (let i = 0; i < 5; i++) {
    const a = left + 0.09 + 2 * i;
    const b = a + 1.82;
    quad4(
      out, 'glass', [a, sill(a), door + 0.035], [b, sill(b), door + 0.035],
      [b, 5.66, door + 0.035], [a, 5.66, door + 0.035],
      i === 2 ? tint[3] : tint[1],
    );
  }
}

function make(out, detail) {
  podiumBand(out, 'base', -0.98, 0.78, foot);
  podiumBand(out, 'glass', 0.76, 6.03, tint[2], 0.979);
  podiumBand(out, 'base', 5.94, 7.03, pale, 0.994);
  eastArrival(out, detail);
  const w = 47.84;
  const d = 20.29;
  box(out, 'wall', 0, 0, w, d, 7.03, 95.34, brown);
  box(out, 'trim', 0, 0, w + 0.82, d + 0.63, 95.22, 96.42, frame);
  box(out, 'roof', -0.2, -1.1, 18.1, 13.7, 96.42, 99.07, rooftop);
  box(out, 'wall', 7.2, -5.1, 5.65, 3.45, 96.4, 98.65, pale);
  box(out, 'trim', 0.73, -0.2, 0.34, 0.34, 98.8, 103, frame);
  box(out, 'trim', -0.9, -0.6, 3.77, 0.12, 101.7, 101.86, frame);

  for (const x of [-28.2, -22.8, -17.4, -10.7, 5.78]) {
    box(out, 'base', x, 17.73, 0.66, 0.71, 0.42, 6.46, pale);
  }
  for (const face of [-1, 1]) {
    const z = face * (d / 2 + 0.03);
    box(out, 'trim', 0, z, w + 0.22, 0.09, 7.19, 95.13, frame);
    for (const x of [-w / 2 + 0.22, w / 2 - 0.22]) box(out, 'wall', x, z, 0.45, 0.3, 7.23, 95.16, pale);
  }
  const facades = [
    [facade([-w / 2, d / 2], [1, 0]), w],
    [facade([w / 2, d / 2], [0, -1]), d],
    [facade([w / 2, -d / 2], [-1, 0]), w],
    [facade([-w / 2, -d / 2], [0, 1]), d],
  ];
  const floors = detail === 0 ? 9 : detail === 1 ? 18 : 28;
  const step = 87.7 / floors;
  for (const [j, [F, span]] of facades.entries()) {
    const bays = detail === 0 ? 4 : detail === 1 ? 8 : j % 2 === 0 ? 17 : 9;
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
