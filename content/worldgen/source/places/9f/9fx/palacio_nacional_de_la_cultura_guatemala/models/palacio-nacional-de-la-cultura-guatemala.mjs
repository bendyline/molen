import {
  abox,
  facade,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['base', 'cut', 'glass'];

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  cut: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32 },
};
const green = rgb('a8a98c');
const lime = rgb('b4b49a');
const trim = rgb('bbb69d');
const stone = rgb('a6a58d');
const gray = rgb('8f8d7d');
const lead = rgb('929686');
const oldTile = rgb('8e8570');
const shadow = rgb('62685e');
const recess = rgb('5e6152');
const pale = rgb('c2ba9e');

function make(out, detail) {
  const box = (s, x0, y0, z0, x1, y1, z1, color) => abox(out, s, [x0, y0, z0], [x1, y1, z1], color);
  const wing = (x0, x1, z0, z1, y, paint) => {
    box('base', x0, 0, z0, x1, 0.69, z1, gray);
    box('wall', x0, 0.66, z0, x1, y, z1, paint);
    box('cut', x0 - 0.08, y - 0.45, z0 - 0.09, x1 + 0.08, y + 0.22, z1 + 0.09, trim);
    box('roof', x0 + 0.17, y + 0.21, z0 + 0.24, x1 - 0.17, y + 0.77, z1 - 0.23, lead);
  };
  wing(-63.5, 63.5, 19.24, 34.89, 20.9, green);
  wing(-63.5, 63.5, -34.84, -21.18, 20.17, lime);
  wing(-63.5, -46.5, -21.2, 19.32, 20.31, green);
  wing(46.5, 63.5, -21.2, 19.32, 20.31, green);
  wing(-10.11, 10.11, -21.24, 19.26, 20.27, lime);
  for (const x of [-60, 60]) {
    box('wall', x - 3.42, 0.61, 19.06, x + 3.42, 23.09, 35, green);
    box('cut', x - 3.49, 22.34, 18.89, x + 3.49, 23.31, 35.07, trim);
    const crown = [x, 25.29, 26.91],
      a = [x - 3.36, 23.26, 19.16],
      b = [x + 3.36, 23.26, 19.16];
    const c = [x + 3.36, 23.26, 34.73],
      d = [x - 3.36, 23.26, 34.73];
    for (const [start, end] of [
      [a, b],
      [b, c],
      [c, d],
      [d, a],
    ])
      tri(out, 'roof', start, crown, end, oldTile);
  }
  box('base', -15.57, 0, 33.47, 15.55, 0.32, 38.16, gray);
  box('base', -15.19, 0.23, 33.48, 15.17, 0.64, 37.06, stone);
  box('wall', -15.14, 0.62, 30.14, 15.12, 23.43, 35.69, lime);
  box('cut', -15.43, 22.67, 30.06, 15.42, 23.64, 35.89, trim);
  box('wall', -7.3, 23.6, 27.84, 7.28, 25.5, 35.63, green);
  tri(out, 'cut', [-7.59, 25.36, 35.74], [7.59, 25.36, 35.74], [0, 27.42, 35.74], trim);
  quad4(
    out,
    'roof',
    [-7.59, 25.36, 35.74],
    [0, 27.42, 35.74],
    [0, 27.42, 28.9],
    [-7.59, 25.36, 28.9],
    oldTile,
  );
  quad4(
    out,
    'roof',
    [0, 27.42, 28.9],
    [0, 27.42, 35.74],
    [7.59, 25.36, 35.74],
    [7.59, 25.36, 28.9],
    oldTile,
  );
  const front = facade([0, 34.92], [1, 0]),
    court = facade([0, 19.23], [-1, 0]),
    center = facade([0, 35.71], [1, 0]);
  const vent = (F, x, y, w, h, arch = false) =>
    opening(out, F, x, y, w, h, {
      head: arch ? 'round' : 'flat',
      d: 0.034,
      glassSlot: 'glass',
      frameSlot: 'cut',
      frameDepth: 0.105,
      frameWidth: detail > 1 ? 0.13 : 0,
      glass: shadow,
      frame: pale,
      sill: false,
    });
  const pitch = detail === 0 ? 10.6 : detail === 1 ? 7.77 : 5.83;
  for (const side of [-1, 1]) {
    for (let magnitude = 18.92; magnitude < 59; magnitude += pitch) {
      const x = magnitude * side;
      vent(front, x, 1.66, 2.45, 4.62, true);
      vent(front, x, 8.51, 2.4, 4.62);
      vent(front, x, 15.49, 2.37, 3.62, true);
      if (detail > 0) vent(court, -x, 6.3, 2.58, 5, true);
    }
    for (const y of [6.8, 14.1, 19.75]) {
      const [x0, x1] = side > 0 ? [15.13, 63.5] : [-63.5, -15.13];
      box('cut', x0, y, 34.52, x1, y + 0.22, 35, trim);
    }
    const sideFace = facade([side * 63.51, 0], [0, -side]);
    for (const z of [-28, -18, -7, 4, 15, 26]) {
      vent(sideFace, -side * z, 3.35, 2.4, 3.99, true);
      if (detail > 0) vent(sideFace, -side * z, 12.12, 2.28, 4.22);
    }
  }
  for (const x of [-9.4, -4.7, 0, 4.7, 9.4]) {
    opening(out, center, x, 1.12, 2.96, 6.26, {
      head: 'round',
      d: 0.073,
      glassSlot: 'glass',
      frameSlot: 'cut',
      frameWidth: detail > 0 ? 0.28 : 0,
      frameDepth: 0.25,
      glass: recess,
      frame: pale,
      sill: false,
    });
    vent(center, x, 10.27, 2.92, 5.11, true);
    if (detail > 0) {
      box('cut', x - 0.44, 7.76, 35.61, x + 0.44, 8.2, 36.26, trim);
      box('cut', x - 0.18, 8.2, 35.65, x + 0.18, 19.17, 36.11, pale);
      box('cut', x - 0.44, 19.12, 35.61, x + 0.44, 19.52, 36.22, trim);
    }
  }
  if (detail === 0) return;
  const rear = facade([0, -34.87], [-1, 0]);
  for (let x = -57; x <= 57; x += 8.13) {
    vent(rear, x, 2.75, 2.33, 4, true);
    vent(rear, x, 9.54, 2.33, 4.56);
  }
  for (const [a, b] of [
    [-56.36, -16.77],
    [16.77, 56.36],
  ]) {
    box('cut', a, 21.05, 34.52, b, 21.39, 35.06, trim);
    box('cut', a, 22.36, 34.52, b, 22.57, 35.06, trim);
    for (let x = a; x < b; x += detail === 1 ? 5.18 : 2.29)
      box('cut', x, 21.38, 34.59, x + 0.34, 22.42, 34.97, stone);
  }
}
export const buildSkyline = layered((out) => make(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => make(out, 1), { over: LAYERS });
export const buildMaster = layered((out) => make(out, 2), { over: LAYERS });
