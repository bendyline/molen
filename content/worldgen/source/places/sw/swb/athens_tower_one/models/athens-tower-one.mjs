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
const marble = rgb('dcd6c6');
const spandrel = rgb('8b6a5b');
const mullion = rgb('b3a48f');
// Dark glass, and the olive blinds drawn behind about half of it.
const glazing = ['3f484d', '6f6c5c', '474f52', '7a7563', '39434a', '66675b', '4c5356'].map(rgb);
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

// The shaft, read from an open photograph (reference-rights/sources.json): pale marble piers run the
// full height, seven on a broad side and four on a short one, joined by a beam over an open crown.
// Between them lie fine mullions, red-brown spandrels and dark glass, some of it behind blinds.
const WIDTH = 47.84;
const DEPTH = 20.29;
const PIER = 1.25;
const INSET = 0.6;
const SHAFT = [7.03, 91.9];
const BEAM = [94.9, 96.42];

function piers(out) {
  const along = (span, bays, i) => ((span - PIER) * i) / bays - (span - PIER) / 2;
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 6; i++)
      box(out, 'trim', along(WIDTH, 6, i), side * (DEPTH / 2 - PIER / 2), PIER, PIER, 6.9, BEAM[0], marble);
    for (const i of [1, 2])
      box(out, 'trim', side * (WIDTH / 2 - PIER / 2), along(DEPTH, 3, i), PIER, PIER, 6.9, BEAM[0], marble);
    box(out, 'trim', 0, side * (DEPTH / 2 - PIER / 2), WIDTH, PIER, ...BEAM, marble);
    box(out, 'trim', side * (WIDTH / 2 - PIER / 2), 0, PIER, DEPTH - 2 * PIER, ...BEAM, marble);
  }
}

function make(out, detail) {
  podiumBand(out, 'base', -1.6, 0.78, foot);
  podiumBand(out, 'glass', 0.76, 6.03, tint[2], 0.979);
  podiumBand(out, 'base', 5.94, 7.03, pale, 0.994);
  eastArrival(out, detail);
  for (const x of [-28.2, -22.8, -17.4, -10.7, 5.78]) {
    box(out, 'base', x, 17.73, 0.66, 0.71, 0.42, 6.46, pale);
  }

  const w = WIDTH - 2 * INSET;
  const d = DEPTH - 2 * INSET;
  box(out, 'wall', 0, 0, w, d, ...SHAFT, spandrel);
  box(out, 'roof', 0, 0, w - 0.1, d - 0.1, SHAFT[1] - 0.4, SHAFT[1] + 0.1, rooftop);
  piers(out);
  // Plant rooms fill the crown behind the middle bays and leave the corner bays open to the sky.
  box(out, 'wall', 0, 0, WIDTH - 17.4, DEPTH - 3.4, SHAFT[1] + 0.05, 95.4, spandrel);
  box(out, 'roof', 0, 0, WIDTH - 18, DEPTH - 4, 95.3, 95.6, rooftop);
  box(out, 'roof', -9.4, -1.1, 7.2, 8.4, 95.5, 98.6, rooftop);
  box(out, 'wall', 3.2, 0.6, 6.4, 5.2, 95.5, 98.2, pale);
  box(out, 'roof', 11.6, -1.6, 4.4, 6, 95.5, 97.6, rooftop);
  for (const [x, z, top] of [[0.73, -4.2, 103], [-4.6, 3.4, 101.6], [8.2, 3.1, 100.4]]) {
    box(out, 'trim', x, z, 0.34, 0.34, 95.5, top, frame);
    if (detail > 0) box(out, 'trim', x, z, 2.2, 0.12, top - 1.9, top - 1.74, frame);
  }

  const facades = [
    [facade([-w / 2, d / 2], [1, 0]), w, 6],
    [facade([w / 2, d / 2], [0, -1]), d, 3],
    [facade([w / 2, -d / 2], [-1, 0]), w, 6],
    [facade([-w / 2, -d / 2], [0, 1]), d, 3],
  ];
  const floors = [7, 13, 25][detail];
  const panes = [1, 2, 3][detail];
  const step = (SHAFT[1] - SHAFT[0]) / floors;
  for (const [j, [F, span, bays]] of facades.entries()) {
    // Piers stand on the outer width, so the bays start inside the first one.
    const outer = span + 2 * INSET;
    const pitch = (outer - PIER) / bays;
    for (let bay = 0; bay < bays; bay++) {
      const from = bay * pitch + PIER - INSET;
      const clear = pitch - PIER;
      for (let floor = 0; floor < floors; floor++) {
        const y = SHAFT[0] + step * floor;
        for (let pane = 0; pane < panes; pane++) {
          const u0 = from + (clear * (pane + 0.03)) / panes;
          const u1 = from + (clear * (pane + 0.97)) / panes;
          const [a, b, c, e] = [
            [u0, 0.4],
            [u1, 0.4],
            [u1, 0.93],
            [u0, 0.93],
          ].map(([u, k]) => F.P(u, y + k * step, 0.06));
          quad4(out, 'glass', a, b, c, e, glazing[(5 * floor + 3 * bay + 2 * pane + j) % glazing.length]);
        }
      }
      if (detail < 2) continue;
      for (let i = 1; i < 6; i++) {
        const u = from + (clear * i) / 6;
        const [a, b, c, e] = [
          [u - 0.06, SHAFT[0]],
          [u + 0.06, SHAFT[0]],
          [u + 0.06, SHAFT[1]],
          [u - 0.06, SHAFT[1]],
        ].map(([v, y]) => F.P(v, y, 0.16));
        quad4(out, 'trim', a, b, c, e, mullion);
      }
    }
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
