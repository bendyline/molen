/** Catetinho: the raised timber house of 1956, with its long veranda, slim posts and side stair. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wood: { slot: 'wall', graph: 'wood_weatherboard', roughness: 0.92 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  painted: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  glass: { slot: 'window', localRef: 'palette:#3c4543', name: 'Dark panes', roughness: 0.45 },
};
const white = rgb('e6e3da'),
  wall = rgb('dcdad2'),
  slab = rgb('eeebe2'),
  cream = rgb('d9d0ba'),
  red = rgb('6d2f27'),
  timber = rgb('8f8a80'),
  tread = rgb('a9977a'),
  metal = rgb('96989a'),
  paving = rgb('c6ab80'),
  frame = rgb('efeee8'),
  slats = rgb('c3c4be'),
  dark = rgb('4a5250'),
  door = rgb('e4e4df');

// Ten bays of 3.3 m. +Z is the veranda, -X the open end with the stair.
const X = 16.5,
  BAY = 3.3,
  REAR = -3.3,
  FRONT = 3.1, // room wall behind the veranda
  POSTS = 2.9, // ground floor posts
  RAIL = 4.45, // veranda posts
  EDGE = 4.72;
const FOOT = -1.6, // foundation under the paving
  PAVE = 0.15,
  UNDER = 2.12,
  FLOOR = 2.45;
const roofAt = (z) => 5.42 - ((z + 3.75) * 0.6) / 8.85; // falls toward the veranda

function pane(out, z, s) {
  const at = (d) => (s > 0 ? [z, z + d] : [z - d, z]);
  const put = (slot, a, b, c, d, depth, tint) => {
    const [p, q] = at(depth);
    box(out, slot, [a, c, p], [b, d, q], tint);
  };
  return put;
}
/** Two-leaf window: dark glass above, louvers below. */
function window(out, x, z, s, tier, half = 0.56, y0 = 3.22, y1 = 4.45) {
  const put = pane(out, z, s);
  if (!tier) {
    put('glass', x - half, x + half, y0 + 0.5, y1, 0.055, dark);
    return;
  }
  put('painted', x - half - 0.07, x + half + 0.07, y0 - 0.07, y1 + 0.07, 0.04, frame);
  const middle = y0 + (y1 - y0) * 0.56;
  put('glass', x - half, x + half, middle, y1, 0.055, dark);
  put('painted', x - half, x + half, y0, middle, 0.055, slats);
  put('painted', x - 0.05, x + 0.05, y0, y1, 0.075, frame);
  put('painted', x - half, x + half, middle - 0.03, middle + 0.03, 0.075, frame);
  if (tier < 2) return;
  const count = 7;
  for (let i = 1; i < count; i++) {
    const y = y0 + ((middle - y0) * i) / count;
    for (const [a, b] of [
      [x - half + 0.04, x - 0.05],
      [x + 0.05, x + half - 0.04],
    ])
      put('painted', a, b, y - 0.022, y + 0.022, 0.085, frame);
  }
}
function leaf(out, x, open) {
  const put = pane(out, FRONT, 1);
  put('painted', x - 0.5, x + 0.5, FLOOR, 4.6, 0.04, frame);
  put(open ? 'glass' : 'painted', x - 0.42, x + 0.42, FLOOR, 4.52, 0.055, open ? dark : door);
}

function build(out, tier) {
  const posts = Array.from({ length: 11 }, (_, i) => -X + 0.1 + (i * (2 * X - 0.2)) / 10);
  // Paving and ground floor.
  box(out, 'paving', [-X - 0.4, FOOT, -3.7], [X + 0.4, PAVE, 5.6], paving);
  box(out, 'plaster', [0.2, PAVE, -3.2], [X - 0.1, UNDER, 2.1], cream);
  // Boarded end wall of the open part, with its window opening.
  const end = [
    [-3.2, -0.55, PAVE, UNDER],
    [0.95, 2.8, PAVE, UNDER],
    [-0.55, 0.95, PAVE, 0.98],
    [-0.55, 0.95, 1.9, UNDER],
  ];
  if (tier)
    for (const [z0, z1, y0, y1] of end)
      box(out, 'wood', [-X + 0.05, y0, z0], [-X + 0.17, y1, z1], wall);
  else box(out, 'wood', [-X + 0.05, PAVE, -3.2], [-X + 0.17, UNDER, 2.8], wall);
  for (const [i, x] of posts.entries()) {
    if (!tier && i % 2) continue;
    box(out, 'painted', [x - 0.09, PAVE, POSTS - 0.09], [x + 0.09, UNDER, POSTS + 0.09], red);
    if (x < 0)
      box(out, 'painted', [x - 0.09, PAVE, REAR - 0.02], [x + 0.09, UNDER, REAR + 0.16], timber);
  }
  // Floor with the thick white edge of the veranda, and the beam below it.
  box(out, 'painted', [-X, UNDER, REAR], [X, FLOOR, FRONT], slab);
  box(out, 'painted', [-7, UNDER + 0.06, FRONT], [X, FLOOR, EDGE], slab);
  box(out, 'painted', [-X, UNDER + 0.16, FRONT], [-7, FLOOR, EDGE - 0.12], red);
  if (tier) box(out, 'painted', [-X, UNDER - 0.14, POSTS - 0.07], [X, UNDER, POSTS + 0.07], red);
  // Rooms.
  const top = (z) => roofAt(z) - 0.02;
  const [a, b] = [top(REAR), top(FRONT)];
  quad4(out, 'wood', [X, UNDER, REAR], [-X, UNDER, REAR], [-X, a, REAR], [X, a, REAR], white);
  quad4(out, 'wood', [-X, FLOOR, FRONT], [X, FLOOR, FRONT], [X, b, FRONT], [-X, b, FRONT], wall);
  quad4(out, 'wood', [-X, UNDER, REAR], [-X, UNDER, FRONT], [-X, b, FRONT], [-X, a, REAR], white);
  quad4(out, 'wood', [X, UNDER, FRONT], [X, UNDER, REAR], [X, a, REAR], [X, b, FRONT], white);
  // Rear windows, and doors and windows along the veranda.
  for (let i = 0; i < 10; i++) window(out, -15.6 + i * 3.4, REAR, -1, tier);
  for (let i = 0; i < 10; i++) {
    const x = -X + (i + 0.5) * BAY;
    if (i === 5) {
      // The bar: a recess with a counter.
      box(out, 'glass', [x - 1.1, FLOOR, FRONT], [x + 1.1, 4.5, FRONT + 0.05], dark);
      box(out, 'painted', [x - 1.05, FLOOR, FRONT + 0.05], [x + 0.5, 3.45, FRONT + 0.12], frame);
      continue;
    }
    if (tier) leaf(out, x + (i % 2 ? -0.95 : 0.95), i === 6);
    window(out, x + (i % 2 ? 0.75 : -0.75), FRONT, 1, tier ? 1 : 0, 0.48, 3.3, 4.4);
  }
  // Veranda posts, tie beams and the sagging handrail.
  const railY = 3.38;
  for (const [i, x] of posts.entries()) {
    if (!tier && i % 2) continue;
    box(
      out,
      'painted',
      [x - 0.08, FLOOR, RAIL - 0.08],
      [x + 0.08, roofAt(RAIL) - 0.16, RAIL + 0.08],
      red,
    );
    if (tier) box(out, 'painted', [x - 0.05, 4.62, FRONT], [x + 0.05, 4.74, RAIL], red);
  }
  const parts = [1, 2, 6][tier];
  for (let i = 1; i < posts.length; i++) {
    if (i === 4) continue; // head of the stair
    const p = (f) => [
      posts[i - 1] + (posts[i] - posts[i - 1]) * f,
      railY - 0.13 * 4 * f * (1 - f) * (tier ? 1 : 0),
      RAIL,
    ];
    for (let k = 0; k < parts; k++)
      beam(out, 'painted', p(k / parts), p((k + 1) / parts), 0.07, 0.11, red);
  }
  box(
    out,
    'painted',
    [-X, roofAt(RAIL) - 0.17, RAIL - 0.07],
    [X, roofAt(RAIL) - 0.03, RAIL + 0.07],
    red,
  );
  if (tier) box(out, 'painted', [-X, roofAt(3.8) - 0.12, 3.75], [X, roofAt(3.8) - 0.03, 3.85], red);
  // Thin metal roof with a small overhang on all sides.
  const r = X + 0.65,
    z0 = -3.75,
    z1 = 5.1,
    t = 0.07;
  const at = (x, z, d = 0) => [x, roofAt(z) + d, z];
  quad4(out, 'roof', at(-r, z1, t), at(r, z1, t), at(r, z0, t), at(-r, z0, t), metal);
  quad4(out, 'roof', at(-r, z0), at(r, z0), at(r, z1), at(-r, z1), metal);
  quad4(out, 'roof', at(-r, z1), at(r, z1), at(r, z1, t), at(-r, z1, t), metal);
  quad4(out, 'roof', at(r, z0), at(-r, z0), at(-r, z0, t), at(r, z0, t), metal);
  quad4(out, 'roof', at(-r, z0), at(-r, z1), at(-r, z1, t), at(-r, z0, t), metal);
  quad4(out, 'roof', at(r, z1), at(r, z0), at(r, z0, t), at(r, z1, t), metal);
  stair(out, tier);
}

/** Straight stair beside the veranda. It climbs toward the open end. */
function stair(out, tier) {
  const x0 = -1.1,
    x1 = -6.6,
    z0 = EDGE + 0.05,
    z1 = EDGE + 1.2;
  box(out, 'paving', [-1.9, FOOT, z0 - 0.1], [0.3, 0.32, z1 + 0.3], cream);
  box(out, 'paving', [-1.7, 0.3, z0], [-0.7, 0.5, z1 + 0.1], cream);
  const y0 = 0.5,
    y1 = FLOOR;
  for (const z of [z0, z1]) beam(out, 'painted', [x0, y0, z], [x1, y1 - 0.1, z], 0.07, 0.26, red);
  const n = [4, 8, 12][tier];
  for (let i = 1; i <= n; i++) {
    const f = i / n,
      x = x0 + (x1 - x0) * f,
      y = y0 + (y1 - y0) * f;
    box(out, 'painted', [x - 0.02, y - 0.05, z0], [x + (tier === 2 ? 0.28 : 0.4), y, z1], tread);
  }
  // Landing back to the veranda, and the single handrail on the outside.
  box(out, 'painted', [x1 - 1, FLOOR - 0.12, EDGE - 0.12], [x1, FLOOR, z1], red);
  beam(out, 'painted', [x0, y0 + 0.92, z1], [x1, FLOOR + 0.92, z1], 0.06, 0.1, red);
  beam(out, 'painted', [x1, FLOOR + 0.92, z1], [x1 - 1, FLOOR + 0.92, z1], 0.06, 0.1, red);
  box(out, 'painted', [x0 - 0.05, 0.32, z1 - 0.05], [x0 + 0.05, y0 + 0.95, z1 + 0.05], red);
  box(out, 'painted', [x1 - 1, PAVE, z1 - 0.05], [x1 - 0.9, FLOOR + 0.95, z1 + 0.05], red);
  if (tier)
    box(out, 'painted', [x1 - 0.05, PAVE, z1 - 0.05], [x1 + 0.05, FLOOR + 0.95, z1 + 0.05], red);
}
const over = { over: ['paving', 'wood', 'plaster', 'roof', 'painted', 'glass'] };
export const buildMaster = layered((out) => build(out, 2), over);
export const buildDistrict = layered((out) => build(out, 1), over);
export const buildSkyline = layered((out) => build(out, 0), over);
