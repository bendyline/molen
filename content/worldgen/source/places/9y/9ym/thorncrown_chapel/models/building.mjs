/**
 * Thorncrown Chapel (E. Fay Jones, 1980): a glass and timber chapel in the woods near Eureka Springs. A steep
 * gable roof 25.5 m long and 12.5 m wide stands on slender posts over low fieldstone walls; crossing braces
 * between the posts form the lattice, and two free lattice frames hang under the overhang at each end.
 *
 * Frame (footprint.json): origin at the middle of the roof, +Z the entrance (southwest, where the footpath
 * arrives), +X the uphill side (southeast). Y = 0 is the level pad the chapel is cut into; the floor lies at
 * 0.3 m. The panes are left out: they are clear, and the World draws window glass opaque, which would hide the
 * lattice, the pews and the trees behind. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  shingle: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.95 },
  flag: { slot: 'foundation', graph: 'stone', roughness: 0.9 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const WOOD = rgb('a69f94'),
  WOOD_DARK = rgb('8d867c'),
  SOFFIT = rgb('8a8177'),
  ROOF = rgb('dcc5ad'),
  OPENING = rgb('4d4a46');
const FIELDSTONE = rgb('ccbaa3'),
  FLAG = rgb('b9ad9c'),
  ROCK = rgb('aaa599');
const OAK = rgb('c49c66'),
  PEW = rgb('ad9068'),
  LAMP = rgb('b3937a'),
  BLUE = rgb('7899b4');

/** Roof: top of the deck at the ridge, fall per metre, half width, half length, depth of the deck. */
const RIDGE = 13.95,
  FALL = 0.68,
  HALF = 6.25,
  END = 12.75,
  DECK = 0.22;
const SKY = 1.35,
  SKY_END = 6;
const top = (x) => RIDGE - FALL * Math.abs(x);
const under = (x) => top(x) - DECK;

const FLOOR = 0.3,
  LEDGE = 1.05;
/** Posts every six feet along the sides; the glass stands one bay behind the end posts. */
const BAY = 1.83,
  SIDE = 3.5,
  INNER = 1.55,
  BENTS = Array.from({ length: 11 }, (_, i) => (5 - i) * BAY),
  GLASS_END = 4 * BAY;
/** Braces rise at about 33 degrees; each pair crosses on the axis at one of these heights. */
const RISE = 0.66,
  CROSSINGS = [6, 8.1, 10.2];

/** A counterclockwise outline in the XY plane, z0 to z1 deep. */
function prism(out, slot, ring, z0, z1, color, { ends = true, faces } = {}) {
  const at = (p, z) => [p[0], p[1], z];
  if (ends)
    for (let i = 1; i + 1 < ring.length; i += 2) {
      const [a, b, c, d] = [ring[0], ring[i], ring[i + 1], ring[i + 2]];
      if (d) {
        quad4(out, slot, at(a, z1), at(b, z1), at(c, z1), at(d, z1), color);
        quad4(out, slot, at(d, z0), at(c, z0), at(b, z0), at(a, z0), color);
      } else {
        tri(out, slot, at(a, z1), at(b, z1), at(c, z1), color);
        tri(out, slot, at(c, z0), at(b, z0), at(a, z0), color);
      }
    }
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      [s, c] = faces?.[i] ?? [slot, color];
    quad4(out, s, at(a, z0), at(b, z0), at(b, z1), at(a, z1), c);
  });
}

/** A sloping member of vertical depth h from one point of its centre line to another. */
function member(out, slot, p, q, h, z0, z1, color) {
  const [a, b] = p[0] < q[0] ? [p, q] : [q, p];
  prism(out, slot, [[a[0], a[1] - h / 2], [b[0], b[1] - h / 2], [b[0], b[1] + h / 2], [a[0], a[1] + h / 2]], z0, z1, color);
}

/** An upright from y0 to the underside of the roof, its head cut to the slope. */
function upright(out, x, w, z0, z1, y0, color, { point = 0 } = {}) {
  const [l, r] = [x - w / 2, x + w / 2],
    s = Math.sign(x);
  const ring = [[l, y0 + (s > 0 ? point : 0)], [r, y0 + (s > 0 ? 0 : point)], [r, under(r) + 0.03], [l, under(l) + 0.03]];
  prism(out, 'wood', ring, z0, z1, color);
}

/** The brace that crosses the axis at yc, rising towards side s, from x = -from to the roof or x = to. */
function brace(out, s, yc, from, to, z, h, color) {
  const limit = (RIDGE - DECK - h * 0.45 - yc) / (RISE + FALL),
    e = Math.min(to, limit);
  member(out, 'wood', [-s * from, yc - RISE * from], [s * e, yc + RISE * e], h, z - 0.045, z + 0.045, color);
}

function roof(out, detail) {
  for (const s of [-1, 1]) {
    // From the eave to the skylight's edge, then the ends of the ridge.
    const strip = (x0, x1, z0, z1) => {
      const ring = s > 0 ? [[x0, under(x0)], [x1, under(x1)], [x1, top(x1)], [x0, top(x0)]] : [[-x1, under(x1)], [-x0, under(x0)], [-x0, top(x0)], [-x1, top(x1)]];
      prism(out, 'wood', ring, z0, z1, SOFFIT, { faces: { 2: ['shingle', ROOF] } });
    };
    if (detail < 2) {
      strip(0, HALF, -END, END);
      const y = (x) => top(x) + 0.06,
        P = (x, z) => [s * x, y(x), z];
      const q = [P(0.08, SKY_END), P(SKY, SKY_END), P(SKY, -SKY_END), P(0.08, -SKY_END)];
      quad4(out, 'wood', ...(s > 0 ? q : q.reverse()), OPENING);
      continue;
    }
    strip(SKY, HALF, -END, END);
    strip(0, SKY, SKY_END, END);
    strip(0, SKY, -END, -SKY_END);
    // Skylight: a raised kerb, bars every four feet and the ridge.
    abox(out, 'wood', [Math.min(s * (SKY - 0.02), s * (SKY + 0.12)), top(SKY) - 0.12, -SKY_END - 0.1], [Math.max(s * (SKY - 0.02), s * (SKY + 0.12)), top(SKY) + 0.1, SKY_END + 0.1], WOOD);
    for (let i = 0; i <= 10; i++) {
      const z = -SKY_END + (i * SKY_END) / 5;
      member(out, 'wood', [0, RIDGE + 0.06], [s * (SKY + 0.05), top(SKY) + 0.04], 0.14, z - 0.05, z + 0.05, WOOD);
    }
    // Rafters under the deck at every bent, and the tails that show past the eave.
    const rafter = (z, x0, x1, h) => member(out, 'wood', [s * x0, under(x0) - h / 2 + 0.03], [s * x1, under(x1) - h / 2 + 0.03], h, z - 0.05, z + 0.05, WOOD_DARK);
    for (const z of [...BENTS, 11.4, -11.4]) rafter(z, Math.abs(z) < SKY_END ? SKY : 0.02, HALF - 0.15, 0.26);
    const tails = detail > 2 ? 27 : 13;
    for (let i = 0; i <= tails; i++) {
      const z = -END + 0.35 + (i * (2 * END - 0.7)) / tails;
      rafter(z, HALF - 0.7, HALF + 0.28, 0.16);
    }
  }
  if (detail > 1) abox(out, 'wood', [-0.12, RIDGE - 0.12, -SKY_END - 0.1], [0.12, RIDGE + 0.17, SKY_END + 0.1], WOOD);
}

function posts(out, detail) {
  const bents = detail === 0 ? BENTS.filter((_, i) => i % 2 === 0) : BENTS;
  for (const s of [-1, 1]) {
    for (const z of bents) {
      upright(out, s * SIDE, detail ? 0.26 : 0.36, z - 0.07, z + 0.07, LEDGE - 0.1, WOOD);
      // The posts are thicker below, where boards are bolted on.
      if (detail > 1) abox(out, 'wood', [s * SIDE - 0.21, LEDGE - 0.1, z - 0.045], [s * SIDE + 0.21, 4.1, z + 0.045], WOOD_DARK);
    }
    for (const z of [BENTS[0], BENTS[10]]) {
      upright(out, s * INNER, 0.36, z - 0.08, z + 0.08, FLOOR - 0.1, WOOD);
      if (detail > 1) upright(out, s * (INNER - 0.05), 0.2, z - 0.3 * Math.sign(z) - 0.06, z - 0.3 * Math.sign(z) + 0.06, FLOOR - 0.1, WOOD_DARK);
    }
    if (detail === 0) continue;
    // Uprights that hang from the roof inside, ending in a point three metres over the floor.
    for (const z of bents.slice(1, -1)) upright(out, s * INNER, 0.24, z - 0.05, z + 0.05, 3.35, WOOD, { point: 0.2 });
    // Plates along the roof, and the deep beam at the height of the doors' gable.
    for (const x of [SIDE, INNER]) abox(out, 'wood', [s * x - 0.09, under(x) - 0.42, -END + 0.45], [s * x + 0.09, under(x) - 0.08, END - 0.45], WOOD_DARK);
    abox(out, 'wood', [s * SIDE - 0.05, 3.85, -5 * BAY], [s * SIDE + 0.05, 4.25, 5 * BAY], WOOD);
  }
}

function lattice(out, detail) {
  const inside = detail === 0 ? [BENTS[0], BENTS[5], BENTS[10]] : BENTS;
  const levels = detail === 0 ? [6.3] : detail === 1 ? [6.3, 10.5] : CROSSINGS.map((y) => y + FLOOR);
  const h = detail === 0 ? 0.3 : 0.2;
  for (const z of inside)
    for (const yc of levels)
      for (const s of [-1, 1]) brace(out, s, yc, SIDE, SIDE, z + s * (detail ? 0.075 : 0.06), h, WOOD);
  // The free frames under the overhang at both ends.
  const frames = detail === 0 ? [[11.4, 6.15]] : [[11.5, 6.15], [10.45, 6.45]];
  for (const e of [-1, 1])
    for (const [z, yc] of frames) {
      for (const s of [-1, 1]) {
        upright(out, s * 1.6, detail ? 0.17 : 0.26, e * z - 0.05, e * z + 0.05, 3.35, WOOD, { point: detail > 1 ? 0.15 : 0 });
        brace(out, s, yc, 2.35, 5.4, e * z + s * 0.08, h * 0.95, WOOD);
        if (detail) brace(out, s, yc + 4.1, 2.25, 2.3, e * z + s * 0.08, h * 0.95, WOOD);
      }
    }
}

/** Glazing bars of the side walls and the two glazed ends; the doors in the front one. */
function glazing(out, detail) {
  const rails = detail > 2 ? [2.85, 3.2, 5.6, 7.2, 8.8] : [3.1, 7.2];
  for (const s of [-1, 1])
    for (const y of rails) abox(out, 'wood', [s * SIDE - 0.045, y - 0.045, -GLASS_END], [s * SIDE + 0.045, y + 0.045, GLASS_END], WOOD_DARK);
  for (const e of [-1, 1]) {
    const z = e * GLASS_END,
      base = e > 0 ? FLOOR - 0.05 : FLOOR + 0.3;
    for (const s of [-1, 1]) {
      upright(out, s * 1.02, 0.13, z - 0.06, z + 0.06, base, WOOD_DARK);
      upright(out, s * 2.55, 0.11, z - 0.05, z + 0.05, base, WOOD_DARK);
      for (const y of [3.75 + FLOOR, 7.2]) abox(out, 'wood', [Math.min(s * INNER, s * SIDE), y - 0.05, z - 0.04], [Math.max(s * INNER, s * SIDE), y + 0.05, z + 0.04], WOOD_DARK);
      // The short braces between the end posts and the inner ones.
      const p = e * BENTS[0];
      for (const y of [1.45, 3.7]) member(out, 'wood', [s * 3.45, y + FLOOR], [s * 1.6, y + FLOOR + 1.22], 0.17, p - 0.15, p - 0.09, WOOD);
      member(out, 'wood', [s * 1.02, 2.85 + FLOOR], [0, 3.52 + FLOOR], 0.16, z - 0.09, z + 0.09, WOOD);
    }
  }
  const z = GLASS_END;
  for (const s of [-1, 1]) {
    const leaf = [[0.012, FLOOR + 0.02], [0.78, FLOOR + 0.02], [0.78, FLOOR + 2.45], [0.012, FLOOR + 2.86]];
    const ring = s > 0 ? leaf : leaf.map(([x, y]) => [-x, y]).reverse();
    prism(out, 'paint', ring, z - 0.05, z + 0.04, OAK);
    abox(out, 'wood', [Math.min(s * 0.79, s * 0.95), FLOOR - 0.05, z - 0.08], [Math.max(s * 0.79, s * 0.95), 2.86 + FLOOR, z + 0.08], WOOD_DARK);
    if (detail > 2) abox(out, 'wood', [Math.min(s * 0.06, s * 0.13), FLOOR + 0.55, z + 0.03], [Math.max(s * 0.06, s * 0.13), FLOOR + 1.75, z + 0.09], WOOD_DARK);
  }
}

function ground(out, detail) {
  // Floor, the flagstone apron before the doors with its step, and the walls the posts stand on.
  abox(out, 'flag', [-3.6, -1.6, -9.5], [3.6, FLOOR, 9.6], FLAG, { bottom: false });
  abox(out, 'flag', [-2.3, -1.6, 9.5], [2.3, FLOOR - 0.02, 13.4], FLAG, { bottom: false });
  if (detail) abox(out, 'flag', [-2.6, -1.6, 13.3], [2.6, 0.14, 14], FLAG, { bottom: false });
  for (const s of [-1, 1]) {
    const wall = (x0, x1, z0, z1, y) => abox(out, 'wall', [Math.min(s * x0, s * x1), -1.8, z0], [Math.max(s * x0, s * x1), y, z1], FIELDSTONE, { bottom: false });
    wall(3.2, 4.05, -9.3, 8.7, LEDGE);
    if (!detail) continue;
    wall(2.95, 4.35, 8.5, 9.95, LEDGE + 0.03);
    wall(1.95, 4.35, -9.95, -9.2, LEDGE + 0.03);
  }
  if (detail < 2) return;
  // Rock shelves beside the path.
  const rock = (ring, y) => extrude(out, 'flag', ring, -1, y, ROCK, {});
  rock([[-6.9, 12.9], [-5.6, 11.8], [-4.1, 11.9], [-3, 13], [-3.3, 14.6], [-4.9, 15.9], [-6.5, 15]].reverse(), 0.42);
  rock([[-6.2, 13], [-4.9, 12.4], [-3.9, 13.2], [-4.4, 14.3], [-5.7, 14.6]].reverse(), 0.68);
  rock([[3.2, 12.7], [4.4, 11.9], [5.7, 12.3], [6, 13.4], [4.8, 14.2], [3.6, 13.8]].reverse(), 0.38);
}

function inside(out, detail) {
  // Raised end of the floor with two steps, where the speaker stands.
  abox(out, 'flag', [-3.3, 0, -9.3], [3.3, FLOOR + 0.35, -5.9], FLAG, { bottom: false });
  abox(out, 'flag', [-1, 0, -5.95], [1, FLOOR + 0.17, -5.5], FLAG, { bottom: false });
  for (const s of [-1, 1]) {
    const box = (x0, x1, y0, y1, z0, z1, c, slot = 'paint') => abox(out, slot, [Math.min(s * x0, s * x1), y0, z0], [Math.max(s * x0, s * x1), y1, z1], c);
    box(1.95, 3, FLOOR + 0.3, 2.75, -6.9, -6.75, PEW);
    if (detail > 2) box(2.2, 2.75, 1.2, 2.55, -6.77, -6.7, BLUE);
    for (let i = 0; i < 10; i++) {
      const z = 5.3 - i * 1.02;
      if (detail < 3) {
        box(0.8, 3.1, FLOOR - 0.05, FLOOR + 0.62, z - 0.45, z, PEW);
        continue;
      }
      box(0.95, 3, FLOOR - 0.05, FLOOR + 0.28, z - 0.33, z - 0.15, PEW);
      box(0.8, 3.1, FLOOR + 0.27, FLOOR + 0.36, z - 0.5, z - 0.02, PEW);
      box(0.84, 3.08, FLOOR + 0.35, FLOOR + 0.43, z - 0.48, z - 0.08, BLUE);
      box(0.82, 3.1, FLOOR + 0.5, FLOOR + 0.88, z - 0.05, z + 0.02, PEW);
      box(1.3, 1.38, FLOOR + 0.3, FLOOR + 0.8, z - 0.02, z + 0.05, BLUE);
      box(2.55, 2.63, FLOOR + 0.3, FLOOR + 0.8, z - 0.02, z + 0.05, BLUE);
    }
    if (detail > 2)
      for (const z of BENTS.slice(2, -2)) {
        box(3.04, 3.3, 1.7, 2.45, z - 0.12, z + 0.12, LAMP);
        box(3.0, 3.34, 1.85, 2.6, z - 0.05, z + 0.05, OAK);
      }
  }
}

export function build(out, detail) {
  roof(out, detail);
  posts(out, detail);
  lattice(out, detail);
  ground(out, detail);
  if (detail > 1) {
    glazing(out, detail);
    inside(out, detail);
  } else abox(out, 'paint', [-0.78, FLOOR - 0.05, GLASS_END - 0.05], [0.78, FLOOR + 2.6, GLASS_END + 0.05], OAK);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['wood', 'paint', 'shingle', 'wall', 'flag'] });
export const raw = { skyline: (out) => build(out, 0), district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
