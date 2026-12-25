/**
 * Bhimashankar Temple in the Sahyadri hills: a curved shikhara of dark basalt whose four faces carry rows of small
 * spires and a stack of half-spires on the axis, the low block before the shrine, and in front of it the pillared
 * hall of the eighteenth century with scalloped arches, a pale roof and a parapet of stone pots. The lamp tower and
 * the bell frame of the court stand before the door.
 *
 * Sizes come from cameras solved together on four open photographs, scaled by the mapped width of the hall.
 * Z runs east to the front door, X north; the origin is the middle of the mapped outline and Y = 0 is the court.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { amalaka, beast, box, curve, faces, figure, flat, lid, mould, pennant, pick, plan, rect, rod, shikhara, sides, skin, turn } from './indic.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.95 },
  slab: { slot: 'roof', graph: 'plaster_lime', roughness: 0.95 },
  lamp: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  gold: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.8 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const STONE = rgb('958568'),
  PALE = rgb('a69674'),
  STONED = rgb('82735a'),
  RIB = rgb('7b6d54'),
  GROOVE = rgb('5d513d'),
  DEEP = rgb('483e30'),
  HALL = rgb('8b7660'),
  HALLD = rgb('73604d'),
  ROOF = rgb('b8a594'),
  LAMP = rgb('4d4640'),
  LAMPD = rgb('3d3732'),
  DARK = rgb('17130f'),
  IRON = rgb('4a4744'),
  STEEL = rgb('a9a6a0'),
  WHITE = rgb('d6cdc4'),
  RED = rgb('7d3229'),
  BRONZE = rgb('9a8556'),
  GOLD = rgb('d8a63c'),
  BAMBOO = rgb('6b5138'),
  FLAG = rgb('e8571f');

/** The shrine's middle, and the hall: half-width to its pillar faces, back and front, roof levels. */
const C = [0, -7],
  H = { x: 6.3, z0: -3.8, z1: 12, under: 3.72, edge: 3.97, top: 4.5 },
  MID = { x: 3.31, z0: -2.8, z1: 8.5 };
/** Stepped plans of the walls, of the spire and of the half-spires, for one side of a square of half-width 1. */
const WALLS = [[-0.92, 0.92], [-0.62, 0.92], [-0.62, 0.96], [-0.3, 0.96], [-0.3, 1], [0.3, 1], [0.3, 0.96], [0.62, 0.96], [0.62, 0.92]],
  SPIRE = [[-0.8, 0.8], [-0.62, 0.8], [-0.62, 0.9], [-0.36, 0.9], [-0.36, 1], [0.36, 1], [0.36, 0.9], [0.62, 0.9], [0.62, 0.8]],
  MINI = [[-0.86, 0.86], [-0.42, 1], [0.42, 1]],
  PLAIN = [[-0.86, 0.86], [-0.5, 0.96], [0.5, 0.96]];
/** The same with a narrow slit at every step, which draws the upright joints of the close view. */
const slits = (a, b, [p, q]) => {
  const half = [[-p, p], [-a, p], [-a, p - 0.035], [-a + 0.04, p - 0.035], [-a + 0.04, q], [-b, q], [-b, q - 0.035], [-b + 0.04, q - 0.035], [-b + 0.04, 1]];
  return [...half, ...half.slice(1).reverse().map(([u, d]) => [-u, d])];
};
const BODY = slits(0.6, 0.32, [0.8, 0.9]),
  HALF = slits(0.58, 0.28, [0.82, 0.92]);
/** Rows of small spires up each face: foot, height, half-width, distance of the corner one and places between. */
const ROWS = [
  { y: 4.68, h: 1.52, w: 0.245, e: 2.16, at: [0.74, 1.21, 1.68] },
  { y: 6.22, h: 1.12, w: 0.255, e: 1.88, at: [0.74, 1.3] },
  { y: 7.07, h: 1.05, w: 0.25, e: 1.62, at: [1.02] },
  { y: 7.92, h: 0.88, w: 0.22, e: 1.36, at: [] },
];
/** Half-spires on the axis of each face, from the top one down: distance out, foot, shoulder, ribbed disc and tip. */
const STACK = [
  { o: 1.16, y0: 8, h0: 0.86, y1: 9.55, h1: 0.54, r: 0.47, tip: 10.43 },
  { o: 1.62, y0: 7.05, h0: 0.56, y1: 8.45, h1: 0.33, r: 0.31, tip: 9.1 },
  { o: 2.12, y0: 6.25, h0: 0.34, y1: 7.33, h1: 0.22, r: 0.23, tip: 7.86 },
];

/** Discs, neck and bud above the shoulder of a spire: shoulder y0, tip y1, radius r of the largest disc. */
function crown(out, at, y0, y1, r, d) {
  const h = y1 - y0;
  if (d < 3) return turn(out, 'stone', at, [[y0 - 0.02, r * 0.8], [y0 + h * 0.2, r * 1.05], [y0 + h * 0.34, r * 0.8], [y0 + h * 0.5, r * 0.45], [y1, 0]].filter((_, i) => d === 2 || i % 3 === 0 || i === 1), pick(d, 4, 6, 8), STONE);
  const n = 10;
  turn(out, 'stone', at, [[y0 - 0.02, r * 0.74], [y0 + h * 0.2, r * 0.74]], n, DEEP, { capTop: false });
  amalaka(out, 'stone', at, y0 + h * 0.13, r, h * 0.24, 18, d, [STONE, RIB]);
  turn(out, 'stone', at, [[y0 + h * 0.34, r * 0.8], [y0 + h * 0.46, r * 0.36], [y0 + h * 0.52, r * 0.52], [y0 + h * 0.6, r * 0.52], [y0 + h * 0.66, r * 0.26], [y0 + h * 0.72, r * 0.34], [y0 + h * 0.78, r * 0.3], [y1, 0]], n, STONE);
}

/** A small spire: moulded foot, swelling ribbed body, disc and bud. */
function mini(out, at, y, w, h, d, front) {
  if (d < 2) return turn(out, 'stone', at, pick(d, [[y, w * 1.3], [y + h, 0]], [[y, w * 1.35], [y + h * 0.55, w * 1.2], [y + h, 0]]), 4, STONE, { rotation: Math.PI / 4 });
  const rows = d === 3
    ? [[0, 1], [0.07, 1], [0.09, 0.86], [0.14, 1], [0.2, 1], [0.22, 0.84], [0.42, 0.88], [0.6, 0.79], [0.75, 0.46]]
    : [[0, 1], [0.2, 1], [0.22, 0.86], [0.5, 0.86], [0.75, 0.46]];
  shikhara(out, 'stone', at, rows.map(([a, b]) => [y + h * a, w * b]), d === 3 ? MINI : [[-0.9, 0.9]], [STONE, GROOVE], { cap: false, reveal: w * 0.4, front });
  turn(out, 'stone', at, (d === 3 ? [[0.74, 0.44], [0.77, 0.66], [0.82, 0.66], [0.85, 0.3], [0.88, 0.38], [0.92, 0.3], [1, 0]] : [[0.74, 0.44], [0.8, 0.68], [0.86, 0.3], [1, 0]]).map(([a, b]) => [y + h * a, w * b]), d === 3 ? 7 : 5, STONE);
}

/** The shrine's walls below the eave, with the carved band, and the eave itself. */
function walls(out, d) {
  const side = d > 1 ? WALLS : [[-0.96, 0.96]],
    h = 2.36;
  const rows = pick(
    d,
    [[-1.5, h], [4.4, h]],
    [[-1.5, h + 0.12], [0.7, h + 0.12], [0.8, h], [4.4, h]],
    [[-1.5, h + 0.16], [0.6, h + 0.16], [0.75, h], [3.05, h], [3.1, h + 0.07], [3.45, h + 0.07], [3.5, h], [4.4, h]],
    [[-1.5, h + 0.2], [0.35, h + 0.2], [0.45, h + 0.1], [0.62, h + 0.16], [0.78, h + 0.16], [0.9, h + 0.03], [2.85, h + 0.03], [2.88, h + 0.09], [3.02, h + 0.09], [3.05, h + 0.02], [3.46, h + 0.02], [3.48, h + 0.09], [3.56, h + 0.09], [3.6, h], [4.2, h], [4.22, h + 0.07], [4.42, h + 0.07]],
  );
  shikhara(out, 'stone', C, rows, side, [PALE, GROOVE], { cap: false, reveal: 0.16 });
  shikhara(out, 'stone', C, d > 1 ? [[4.4, h], [4.44, 2.66], [4.53, 2.68], [4.6, 2.55], [4.68, 2.45]] : [[4.4, h], [4.47, 2.66], [4.66, 2.5]], side, [STONE, GROOVE], { reveal: 0.16 });
  if (d < 3) return;
  // The band of carving: a row of small figures and leaves, uneven as in the photographs.
  for (const F of faces(plan(C, h + 0.02, WALLS))) {
    const n = Math.round(F.length / 0.17);
    if (F.length < 0.3) continue;
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * F.length) / n,
        k = (i * 7) % 5;
      fbox(out, 'stone', F, u - 0.055, u + 0.055, 3.08 + (k % 2) * 0.03, 3.3 + k * 0.03, 0, 0.05 + (k % 3) * 0.015, STONE, { bottom: true });
      if (k % 2) fbox(out, 'stone', F, u - 0.03, u + 0.03, 3.3, 3.43, 0, 0.09, PALE, { bottom: true });
    }
  }
}

/** The niche or barred window under the lowest half-spire of a face. */
function niche(out, F, d, front) {
  const [y0, y1] = front ? [4.68, 7] : [4.68, 6.25],
    w = 0.52;
  if (d < 2) return fbox(out, 'stone', F, -w * 0.8, w * 0.8, y0, y1, 1.9, 2.44, STONE);
  fbox(out, 'stone', F, -0.66, 0.66, y0, y0 + 0.95, 2, 2.3, GROOVE);
  fbox(out, 'stone', F, -w, w, y0, y0 + 0.2, 2, 2.52, STONE);
  const [a, b] = front ? [6.1, 6.83] : [5.18, 6.0],
    e = 2.44,
    n = 0.2;
  fbox(out, 'stone', F, -0.4, -n, y0 + 0.2, y1 - 0.14, 2, e, STONE);
  fbox(out, 'stone', F, n, 0.4, y0 + 0.2, y1 - 0.14, 2, e, STONE);
  fbox(out, 'stone', F, -n, n, y0 + 0.2, a, 2, e, STONE);
  fbox(out, 'stone', F, -n, n, b, y1 - 0.14, 2, e, STONE, { bottom: true });
  fbox(out, 'stone', F, -w, w, y1 - 0.14, y1, 1.8, e + 0.1, PALE, { bottom: true });
  flat(out, 'dark', F, -n, n, a, b, e - 0.28, DARK);
  if (d < 3) return;
  if (front) for (let i = 0; i < 6; i++) flat(out, 'paint', F, -0.17 + i * 0.062, -0.145 + i * 0.062, a, b, e - 0.05, STEEL);
  else figure(out, 'stone', F, 0, a, 0.72, e - 0.28, PALE, d);
  for (const s of [-1, 1]) fbox(out, 'stone', F, s * 0.46 - 0.05, s * 0.46 + 0.05, y0 + 0.2, y1 - 0.2, 2, e - 0.06, GROOVE);
}

/** The tower above the eave. */
function tower(out, d) {
  const body = curve(8.62, 11.4, 1.6, 0.7, 1.12, pick(d, 2, 3, 5, 8));
  const steps = pick(
    d,
    [[4.6, 2.35], [6.25, 2.05], [7.9, 1.75]],
    [[4.6, 2.3], [6.2, 2], [7.05, 1.8], [7.9, 1.6]],
    [[4.6, 2.4], [4.95, 2.4], [5, 2.1], [6.16, 2], [6.2, 2.12], [6.35, 2.12], [6.4, 1.84], [7, 1.75], [7.05, 1.88], [7.18, 1.88], [7.2, 1.6], [7.85, 1.52], [7.9, 1.62], [8.02, 1.62], [8.04, 1.45], [8.5, 1.45], [8.55, 1.64], [8.6, 1.64]],
    [[4.6, 2.42], [4.8, 2.42], [4.83, 2.34], [4.95, 2.34], [5, 2.08], [6.12, 1.98], [6.16, 2.1], [6.22, 2.14], [6.32, 2.14], [6.36, 1.84], [6.98, 1.75], [7.02, 1.86], [7.07, 1.9], [7.16, 1.9], [7.2, 1.6], [7.82, 1.5], [7.87, 1.6], [7.92, 1.64], [8.01, 1.64], [8.04, 1.44], [8.48, 1.42], [8.52, 1.6], [8.58, 1.66], [8.62, 1.66]],
  );
  shikhara(out, 'stone', C, steps, d > 1 ? SPIRE : PLAIN, d > 1 ? [GROOVE, DEEP] : [STONED, GROOVE], { cap: false, reveal: 0.24 });
  shikhara(out, 'stone', C, [[steps.at(-1)[0], steps.at(-1)[1]], ...body], pick(d, PLAIN, PLAIN, SPIRE, BODY), [STONE, GROOVE], { reveal: 0.06 });
  if (d === 3) joints(out, body);
  for (const [i, row] of ROWS.entries()) {
    if (d === 0 && i % 2) continue;
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) mini(out, [C[0] + a * row.e, C[1] + b * row.e], row.y, row.w * (d ? 1 : 1.4), row.h, d);
    if (d === 0) continue;
    for (const F of sides(C, 0)) {
      const n = F.P(0, 0, 1),
        out1 = [n[0] - C[0], n[2] - C[1]];
      const spot = (u, e) => {
        const [x, , z] = F.P(u, 0, e);
        return [x, z];
      };
      for (const u of row.at) for (const s of [-1, 1]) mini(out, spot(s * u, row.e), row.y, row.w, row.h, d, out1);
      if (d < 3) continue;
      // Slender colonnettes with a knob between the small spires.
      const all = [...row.at, row.e];
      for (let k = i === 3 ? 0 : 1; k < all.length; k++)
        for (const s of [-1, 1]) {
          const u = i === 3 ? 1.02 : (all[k] + all[k - 1]) / 2,
            y = row.y + row.h * 0.16;
          turn(out, 'stone', spot(s * u, row.e + 0.02), [[y, 0.045], [y + row.h * 0.52, 0.045], [y + row.h * 0.55, 0.075], [y + row.h * 0.64, 0.075], [y + row.h * 0.72, 0]], 5, PALE);
        }
    }
  }
  for (const [k, F] of sides(C, 0).entries()) {
    const n = F.P(0, 0, 1),
      dir = [n[0] - C[0], n[2] - C[1]];
    for (const [i, s] of STACK.entries()) {
      if (d === 0 && i === 2) continue;
      const y0 = i === 2 && k === 0 ? 7 : s.y0,
        at = [C[0] + dir[0] * s.o, C[1] + dir[1] * s.o];
      const rows = curve(y0 + 0.1, s.y1, s.h0, s.h1, 1.35, pick(d, 1, 2, 3, 6));
      if (d === 0) shikhara(out, 'stone', at, rows, [[-0.92, 0.92]], [STONE, STONE], { cap: false, front: dir });
      else {
        shikhara(out, 'stone', at, [[y0, s.h0 * 1.06], [y0 + 0.08, s.h0 * 1.06], ...rows], pick(d, null, [[-0.92, 0.92]], PLAIN, HALF), [i % 2 ? PALE : STONE, GROOVE], { front: dir, reveal: s.h1 * 0.13 });
      }
      crown(out, at, s.y1, s.tip, s.r, d);
    }
    if (d) niche(out, F, d, k === 0);
  }
  top(out, d);
}

/** Pale mortar joints between the courses on the open upper part of the spire. */
function joints(out, body) {
  const ring = plan([0, 0], 1, BODY),
    n = ring.length;
  for (let j = 1; j + 1 < body.length; j++) {
    const [y, h] = body[j];
    for (let i = 0; i < n; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % n]];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.13) continue;
      const P = ([x, z], v, k) => [C[0] + x * (h * k), v, C[1] + z * (h * k)];
      quad4(out, 'stone', P(a, y - 0.012, 1.008), P(b, y - 0.012, 1.008), P(b, y + 0.012, 1.004), P(a, y + 0.012, 1.004), PALE);
    }
  }
}

/** Ribbed discs, small lions and the gilded pot at the very top. */
function top(out, d) {
  const n = pick(d, 5, 8, 10, 16);
  if (d < 2) {
    turn(out, 'stone', C, [[11.38, 0.5], [11.7, 0.62], [11.95, 0.3], [12.55, 0.12]], n, GROOVE);
    return turn(out, 'gold', C, [[12.5, 0.1], [12.9, 0]], 4, GOLD);
  }
  turn(out, 'stone', C, [[11.38, 0.5], [11.6, 0.5]], n, DEEP, { capTop: false });
  amalaka(out, 'stone', C, 11.56, 0.64, 0.28, 24, d, [STONE, RIB]);
  turn(out, 'stone', C, [[11.8, 0.5], [11.93, 0.2]], n, STONE);
  amalaka(out, 'stone', C, 11.9, 0.32, 0.17, 14, d, [STONE, RIB]);
  turn(out, 'stone', C, [[12.04, 0.24], [12.14, 0.12], [12.25, 0.12]], n, STONE);
  amalaka(out, 'stone', C, 12.2, 0.2, 0.13, 10, d, [STONE, RIB]);
  turn(out, 'stone', C, [[12.3, 0.15], [12.38, 0.08], [12.42, 0.12], [12.48, 0.12], [12.52, 0.05]], d === 3 ? 8 : 6, STONE);
  turn(out, 'gold', C, [[12.5, 0.04], [12.56, 0.08], [12.64, 0.07], [12.7, 0.03], [12.75, 0.045], [12.95, 0]], 8, GOLD);
  if (d < 3) return;
  for (const [i, F] of sides(C, 0).entries()) {
    beast(out, 'stone', F, 0, 11.4, 0.22, 0.6, PALE, 2);
    for (const s of i % 2 ? [-1, 1] : []) beast(out, 'stone', F, s * 0.5, 11.4, 0.2, 0.52, PALE, 2);
  }
}

/** The low block between hall and shrine, with its piers, lions and obelisk posts. */
function block(out, d) {
  const x = 3.62,
    ring = rect(-x, -5, x, -2.8);
  mould(out, 'stone', ring, d > 1 ? [[0.1, -1.5], [0.1, 0.7], [0, 0.8], [0, 4.4], [0.24, 4.45], [0.26, 4.54], [0.1, 4.62], [0.1, 4.78], [0.04, 4.82], [0.04, 4.95], [0, 5], [0, 5.72], [0.08, 5.75], [0.08, 5.88]] : [[0, -1.5], [0, 5.88]], STONE, { top: true, topColor: GROOVE });
  if (d === 0) return;
  for (const s of [-1, 1]) {
    mould(out, 'stone', rect(s * 3.42 - 0.36, -3.4, s * 3.42 + 0.36, -2.72), d > 1 ? [[0.14, 4.5], [0.14, 4.75], [0.05, 4.8], [0.05, 5], [0, 5.05], [0, 5.8], [0.07, 5.84], [0.07, 5.98]] : [[0, 4.5], [0, 5.98]], PALE, { top: true });
    turn(out, 'stone', [s * 3.3, -4.15], d > 1 ? [[5.88, 0.27], [6.0, 0.27], [6.02, 0.2], [6.3, 0.2], [6.32, 0.25], [6.38, 0.23], [6.85, 0]] : [[5.88, 0.25], [6.85, 0]], 4, PALE, { rotation: Math.PI / 4 });
    turn(out, 'stone', [s * 2.9, -4.7], [[5.88, 0.16], [6.3, 0.15], [6.33, 0.2], [6.4, 0.18], [6.58, 0]].filter((_, i) => d > 1 || i % 2 === 0), 4, STONE, { rotation: Math.PI / 4 });
    const G = facade([s * 3.42, -3.06], [0, 1]);
    if (d > 1) beast(out, 'stone', G, 0, 5.98, 0.62, 0, STONE, 2);
    if (d < 3) continue;
    // Dentils under the block's flank.
    const S = s > 0 ? facade([x, -3.9], [0, -1]) : facade([-x, -3.9], [0, 1]);
    for (let i = 0; i < 9; i++) fbox(out, 'stone', S, -1.02 + i * 0.17, -0.93 + i * 0.17, 4.63, 4.76, 0.08, 0.17, PALE, { bottom: true });
    for (const u of [-0.7, -0.1, 0.45]) fbox(out, 'stone', S, u - 0.02, u + 0.02, 5.02, 5.7, 0, 0.012, GROOVE);
  }
}

/** One bay of the hall: a wall between u0 and u1 with an arched opening round (m, yc) of radius r, dark inside. */
function bay(out, F, u0, u1, { m, yc, r, low = 0, lobes = 0, jamb = r }, e, d) {
  const yT = 3.56,
    in0 = e - 0.45;
  const yL = yc - r * Math.sin(low),
    P = (u, y, v = e) => F.P(u, y, v);
  if (d < 2) {
    // From afar the wall is whole and the opening a dark panel just proud of it.
    flat(out, 'stone', F, u0, u1, -0.05, yT, e, HALL);
    const n = pick(d, 3, 5),
      p = [P(m - jamb, 0, e + 0.03), P(m + jamb, 0, e + 0.03)];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI;
      p.push(P(m + r * Math.cos(a), yc + r * Math.sin(a), e + 0.03));
    }
    return fan(out, 'dark', p, DARK);
  }
  const span = Math.PI + 2 * low,
    step = lobes && d === 3 ? 4 : 1,
    n = lobes && d === 3 ? lobes * step : pick(d, 0, 0, 8, 14);
  const rad = (a) => {
    if (!lobes || d < 3) return r;
    const t = (((a + low) / span) * lobes) % 1;
    return r * (0.9 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))));
  };
  const corner = [[u1, yT], [u0, yT], [u1, yL], [u0, yL]].map(([u, y]) => Math.atan2(y - yc, u - m)).map((a) => (a < -Math.PI / 2 ? a + 2 * Math.PI : a));
  const list = [...Array.from({ length: n + 1 }, (_, i) => -low + (i / n) * span), ...corner.filter((a) => a > -low + 1e-4 && a < Math.PI + low - 1e-4)].sort((a, b) => a - b);
  const angles = list.filter((a, i) => i === 0 || a - list[i - 1] > 1e-4);
  const inner = angles.map((a) => [m + rad(a) * Math.cos(a), yc + rad(a) * Math.sin(a)]);
  const outer = angles.map((a) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = Math.min(c > 1e-9 ? (u1 - m) / c : Infinity, c < -1e-9 ? (u0 - m) / c : Infinity, s > 1e-9 ? (yT - yc) / s : Infinity, s < -1e-9 ? (yL - yc) / s : Infinity);
    return [m + c * k, yc + s * k];
  });
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-3;
  for (let i = 0; i + 1 < angles.length; i++) {
    const [a, b, A, B] = [inner[i], inner[i + 1], outer[i], outer[i + 1]];
    if (same(a, A)) tri(out, 'stone', P(...b), P(...a), P(...B), HALL);
    else if (same(b, B)) tri(out, 'stone', P(...b), P(...a), P(...A), HALL);
    else quad4(out, 'stone', P(...b), P(...a), P(...A), P(...B), HALL);
    quad4(out, 'stone', P(...a), P(...b), P(...b, in0), P(...a, in0), HALLD);
  }
  // Jambs below the arch, and the bracket where it starts.
  const w = inner[0][0] - m;
  flat(out, 'stone', F, u0, m - jamb, -0.05, yL, e, HALL);
  flat(out, 'stone', F, m + jamb, u1, -0.05, yL, e, HALL);
  quad4(out, 'stone', P(m - jamb, -0.05), P(m - jamb, -0.05, in0), P(m - jamb, yL, in0), P(m - jamb, yL), HALLD);
  quad4(out, 'stone', P(m + jamb, -0.05, in0), P(m + jamb, -0.05), P(m + jamb, yL), P(m + jamb, yL, in0), HALLD);
  for (const s of [-1, 1]) {
    if (Math.abs(jamb - w) > 0.01) fbox(out, 'stone', F, Math.min(s * w, s * jamb) + m, Math.max(s * w, s * jamb) + m, yL, yL + 0.02, in0, e, HALLD, { bottom: true });
    if (d === 3) fbox(out, 'stone', F, m + s * (jamb + 0.05) - 0.08, m + s * (jamb + 0.05) + 0.08, yL - 0.16, yL, in0, e + 0.05, PALE, { bottom: true });
  }
  flat(out, 'dark', F, m - Math.max(r, jamb), m + Math.max(r, jamb), -0.05, yc + r, in0, DARK);
  // The threshold, back to the dark.
  quad4(out, 'stone', P(m - jamb, 0.02), P(m + jamb, 0.02), P(m + jamb, 0.02, in0), P(m - jamb, 0.02, in0), HALLD);
}

/** An engaged pillar: turned foot, square shaft and a bracket with a rosette under the eave. */
function pillar(out, F, u, d, corner = false) {
  const w = corner ? 0.27 : 0.3;
  if (d < 2) return fbox(out, 'stone', F, u - w, u + w, -1.2, H.under, -0.15, 0, STONE);
  const [x, , z] = F.P(u, 0, -0.18);
  fbox(out, 'stone', F, u - w, u + w, 1.42, H.under, -0.15, 0, HALL, { bottom: true });
  turn(out, 'stone', [x, z], d === 3 ? [[-1.2, 0.46], [0.16, 0.46], [0.2, 0.38], [0.34, 0.42], [0.48, 0.42], [0.54, 0.35], [0.78, 0.38], [1.02, 0.35], [1.08, 0.42], [1.22, 0.42], [1.28, 0.38], [1.45, 0.4]] : [[-1.2, 0.46], [0.2, 0.44], [0.6, 0.37], [1.08, 0.37], [1.16, 0.43], [1.45, 0.4]], d === 3 ? 12 : 8, HALL);
  fbox(out, 'stone', F, u - w - 0.06, u + w + 0.06, 3.16, 3.62, -0.15, 0.1, HALLD, { bottom: true });
  if (d < 3) return;
  const disc = (k, off, c, n = 12) => fan(out, 'stone', Array.from({ length: n }, (_, i) => F.P(u + k * Math.cos((i / n) * 2 * Math.PI), 3.39 + k * Math.sin((i / n) * 2 * Math.PI), off)), c);
  disc(0.19, 0.115, HALL);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI,
      Q = (k, b) => F.P(u + k * Math.cos(a + b), 3.39 + k * Math.sin(a + b), 0.135);
    quad4(out, 'stone', Q(0.05, 0), Q(0.12, -0.26), Q(0.17, 0), Q(0.12, 0.26), PALE);
  }
  disc(0.045, 0.15, PALE, 6);
  fbox(out, 'stone', F, u - w - 0.03, u + w + 0.03, 2.98, 3.06, -0.15, 0.04, HALLD, { bottom: true });
}

/** A metal gate across an opening: frame and upright bars. */
function gate(out, F, a, b, h, off) {
  const n = Math.max(3, Math.round((b - a) / 0.13));
  for (const y of [0.08, h * 0.55, h - 0.03]) flat(out, 'paint', F, a, b, y, y + 0.035, off, STEEL);
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n;
    flat(out, 'paint', F, u - 0.012, u + 0.012, 0.03, h, off + 0.01, STEEL);
  }
}

/** The pillared hall: five arched bays in front, five along each side, eave and pale roof. */
function hall(out, d) {
  const e = -0.13,
    zc = (H.z0 + H.z1) / 2,
    len = H.z1 - H.z0;
  const F = facade([0, H.z1], [1, 0]),
    sidesOf = [facade([-H.x, zc], [0, 1]), facade([H.x, zc], [0, -1])];
  const big = { m: 0, yc: 2.03, r: 1.3, lobes: 13 };
  const front = [[-1.55, 1.55, big]];
  for (const s of [-1, 1]) {
    const pair = (a, b, o) => front.push([Math.min(s * a, s * b), Math.max(s * a, s * b), { ...o, m: s * o.m }]);
    pair(2.1, 3.03, { m: 2.57, yc: 3.1, r: 0.29, low: 0.7, jamb: 0.3 });
    pair(3.6, 5.8, { m: 4.62, yc: 2.46, r: 0.84, low: 0.42, lobes: 11, jamb: 0.84 });
  }
  for (const [a, b, o] of front) bay(out, F, a, b, o, e, d);
  for (const u of [-3.31, -1.83, 1.83, 3.31]) pillar(out, F, u, d);
  for (const u of [-6.03, 6.03]) pillar(out, F, u, d, true);
  const pitch = (len - 0.54) / 5;
  for (const G of sidesOf) {
    for (let i = 0; i < 5; i++) {
      const m = -len / 2 + 0.27 + pitch * (i + 0.5);
      bay(out, G, m - pitch / 2 + 0.28, m + pitch / 2 - 0.28, { m, yc: 2.68, r: 0.66, low: 0.75, jamb: 0.78 }, e, d);
      if (d === 3) gate(out, G, m - 0.78, m + 0.78, 1.25, e - 0.2);
    }
    for (let i = 0; i <= 5; i++) pillar(out, G, -len / 2 + 0.27 + pitch * i, d, i % 5 === 0);
  }
  const B = facade([0, H.z0], [-1, 0]);
  flat(out, 'stone', B, -H.x, H.x, -1.2, H.under, 0, HALLD);
  const wall = rect(-H.x - e, H.z0, H.x + e, H.z1 + e);
  mould(out, 'stone', wall, [[0, -1.2], [0, 0.02]], HALLD);
  // Architrave, eave and the sloping roof up to the parapet.
  const eave = rect(-H.x, H.z0 + 0.2, H.x, H.z1);
  mould(out, 'stone', eave, d > 1 ? [[e, 3.56], [-0.02, 3.56], [0, 3.72], [0.14, 3.75], [0.18, 3.82], [0.3, 3.84], [0.3, 3.97]] : [[0, 3.5], [0.3, 3.8], [0.3, 3.97]], STONE);
  const edge = rect(-H.x - 0.3, H.z0 - 0.1, H.x + 0.3, H.z1 + 0.3);
  const inner = rect(-MID.x - 0.12, MID.z0 - 0.1, MID.x + 0.12, MID.z1 + 0.12);
  skin(out, 'slab', [[edge, H.edge], [inner, H.top]], ROOF);
  lid(out, 'slab', inner, H.top, ROOF);
  if (d === 0) return;
  // The door's pale panel, its fan of steel rods and the gates.
  const fanOf = (r, y, off, n) => Array.from({ length: n + 1 }, (_, i) => F.P(r * Math.cos((i / n) * Math.PI), y + r * Math.sin((i / n) * Math.PI), off));
  fan(out, 'paint', fanOf(d > 1 ? 1.29 : 1.2, 2.05, d > 1 ? e - 0.3 : e + 0.06, pick(d, 4, 5, 8, 16)), WHITE);
  if (d < 2) return;
  const rods = pick(d, 0, 0, 9, 17);
  for (let i = 0; i <= rods; i++) {
    const a = 0.02 + (i / rods) * (Math.PI - 0.04),
      [c, s] = [Math.cos(a), Math.sin(a)],
      Q = (r, w) => F.P(r * c - w * s, 2.07 + r * s + w * c, e - 0.24);
    quad4(out, 'paint', Q(0.16, -0.011), Q(1.2, -0.013), Q(1.2, 0.013), Q(0.16, 0.011), IRON);
  }
  fbox(out, 'paint', F, -1.29, 1.29, 1.98, 2.07, e - 0.34, e - 0.2, IRON, { bottom: true });
  if (d < 3) return;
  for (const s of [-1, 1]) {
    gate(out, F, Math.min(s * 0.62, s * 1.28), Math.max(s * 0.62, s * 1.28), 1.6, e - 0.12);
    gate(out, F, Math.min(s * 2.28, s * 2.86), Math.max(s * 2.28, s * 2.86), 1.3, e - 0.12);
    gate(out, F, Math.min(s * 3.78, s * 5.46), Math.max(s * 3.78, s * 5.46), 1.3, e - 0.12);
    // Rosettes in the spandrels of the scalloped arches.
    for (const [u, y, r] of [[1.36, 3.33, 0.12], [3.82, 3.34, 0.1], [5.5, 3.34, 0.1]])
      for (const [k, off, c] of [[r, 0.02, PALE], [r * 0.6, 0.035, HALLD], [r * 0.3, 0.05, PALE]])
        fan(out, 'stone', Array.from({ length: 10 }, (_, i) => F.P(s * u + k * Math.cos((i / 10) * 2 * Math.PI), y + k * Math.sin((i / 10) * 2 * Math.PI), e + off)), c);
  }
}

/** A stone pot on a post of the parapet. */
function pot(out, at, y, d) {
  const w = 0.27;
  const rows = [[-0.02, 0.75], [0.04, 0.75], [0.07, 0.58], [0.11, 0.86], [0.17, 1], [0.25, 0.98], [0.32, 0.78], [0.35, 0.5], [0.38, 0.56], [0.42, 0.5], [0.46, 0.2], [0.54, 0]];
  const some = pick(d, [0, 4, 11], [0, 4, 11], [0, 2, 4, 5, 7, 11], null)?.map((i) => rows[i]) ?? rows;
  turn(out, 'stone', at, some.map(([a, b]) => [y + a, w * b]), pick(d, 4, 5, 6, 12), STONE);
}

/** The parapet round the upper roof: posts with pots, panels pierced by groups of small arched openings. */
function parapet(out, d) {
  const y0 = H.top - 0.02,
    y1 = 5.17,
    zs = [MID.z1, 5.7, 2.9, 0.1, MID.z0 + 0.15];
  const runs = [[facade([0, MID.z1], [1, 0]), [-MID.x, -1.74, 1.74, MID.x], true]];
  for (const s of [-1, 1]) runs.push([facade([s * MID.x, 0], [0, -s]), s > 0 ? zs.map((z) => -z) : [...zs].reverse(), false]);
  for (const [F, us, first] of runs) {
    for (const [i, u] of us.entries()) {
      if (!first && (s0(F, u) || i < 0)) continue;
      if (d) fbox(out, 'stone', F, u - 0.2, u + 0.2, y0, y1 + 0.08, -0.2, 0.2, STONE);
      const [x, , z] = F.P(u, 0, 0);
      if (d || first) pot(out, [x, z], d ? y1 + 0.08 : y1, d);
    }
    for (let i = 0; i + 1 < us.length; i++) {
      const [a, b] = [us[i] + (d ? 0.18 : 0), us[i + 1] - (d ? 0.18 : 0)];
      if (d < 2) {
        fbox(out, 'stone', F, a, b, y0, y1, -0.1, 0.1, STONE);
        if (d === 0) continue;
        const m = (a + b) / 2;
        flat(out, 'dark', F, m - 0.5, m + 0.5, 4.68, 4.95, 0.11, DEEP);
        continue;
      }
      // Groups of three openings, one group to a short panel and two to a long one.
      const groups = b - a > 2.6 ? [a + (b - a) * 0.27, a + (b - a) * 0.73] : [(a + b) / 2];
      const holes = groups.flatMap((m) => [-0.42, 0, 0.42].map((v) => m + v)).filter((u) => u - 0.12 > a && u + 0.12 < b);
      fbox(out, 'stone', F, a, b, y0, 4.62, -0.1, 0.1, STONE);
      fbox(out, 'stone', F, a, b, 4.98, y1 - 0.09, -0.1, 0.1, STONE, { bottom: true });
      fbox(out, 'stone', F, a, b, y1 - 0.09, y1, -0.16, 0.16, PALE, { bottom: true });
      let u = a;
      for (const v of [...holes, b + 0.12]) {
        fbox(out, 'stone', F, u, v - 0.12, 4.62, 4.98, -0.1, 0.1, STONE);
        u = v + 0.12;
      }
      if (d === 3)
        for (const v of holes)
          for (const s of [-1, 1])
            for (const off of [0.1, -0.1]) {
              const t = [F.P(v + s * 0.12, 4.86, off), F.P(v + s * 0.12, 4.98, off), F.P(v + s * 0.02, 4.98, off)];
              if (s > 0 === off > 0) tri(out, 'stone', t[0], t[1], t[2], STONE);
              else tri(out, 'stone', t[0], t[2], t[1], STONE);
            }
    }
  }
}
/** The side runs leave the front corner to the front run. */
const s0 = (F, u) => Math.abs(F.P(u, 0, 0)[2] - MID.z1) < 0.01;

/** The lamp tower on its plinth, the bell between two red posts, and the two flag poles. */
function court(out, d) {
  const at = [0.05, 17.3];
  mould(out, 'lamp', rect(-1.6, 15.7, 1.02, 19.25), d > 1 ? [[0.12, -1.2], [0.12, 0.12], [0, 0.14], [0, 0.46], [0.05, 0.48], [0.05, 0.56]] : [[0.05, -1.2], [0.05, 0.56]], LAMP, { top: true });
  const n = pick(d, 6, 8, 8, 8),
    rows = pick(d, [[0.5, 0.74], [3.82, 0.27]], [[0.5, 0.74], [3.82, 0.27]], [[0.5, 0.76], [0.95, 0.74], [3.82, 0.27]], null);
  if (rows) turn(out, 'lamp', at, rows, n, LAMP);
  else {
    // Eight courses, each a little proud of the one above, as the photographs show its broken outline.
    const list = [];
    for (let i = 0; i < 9; i++) {
      const y = 0.55 + i * 0.364,
        r = (v) => 0.77 - 0.5 * Math.pow((v - 0.55) / 3.28, 1.05);
      list.push([y, r(y) + 0.02], [y + 0.35, r(y + 0.35) + 0.015], [y + 0.355, r(y + 0.355) - 0.02]);
    }
    turn(out, 'lamp', at, list, n, LAMP);
  }
  turn(out, 'lamp', at, d > 1 ? [[3.8, 0.26], [3.86, 0.33], [3.93, 0.33], [3.96, 0.2], [4.04, 0.2], [4.08, 0.27], [4.17, 0.27]] : [[3.8, 0.33], [4.17, 0.27]], n, LAMPD);
  if (d === 0) return;
  const F = facade([0, 13.6], [1, 0]);
  for (const u of [5.35, 6.61]) fbox(out, 'paint', F, u - 0.055, u + 0.055, -0.6, 2.35, -0.055, 0.055, RED);
  fbox(out, 'paint', F, 5.24, 6.72, 2.33, 2.47, -0.07, 0.07, RED, { bottom: true });
  const bell = F.P(5.98, 0, 0);
  turn(out, 'gold', [bell[0], bell[2]], d > 1 ? [[1.5, 0.27], [1.56, 0.25], [1.72, 0.18], [1.98, 0.15], [2.06, 0.1], [2.1, 0.03], [2.35, 0.03]] : [[1.5, 0.27], [2.06, 0.12], [2.35, 0.03]], pick(d, 4, 5, 8, 12), BRONZE, { capBottom: true });
  // One pole leans from the finial, the other is a long bamboo beside the shrine.
  rod(out, 'paint', [0.1, 12.45, C[1]], [0.72, 14.75, C[1]], 0.02, 0.015, IRON, 4);
  pennant(out, 'paint', [0.71, 14.72, C[1]], [0.98, 0.2], 1.35, 1.05, FLAG, true);
  rod(out, 'paint', [-2.35, 5.8, -3.6], [-1.8, 14.3, -3.6], 0.05, 0.035, BAMBOO, d === 3 ? 6 : 4);
  pennant(out, 'paint', [-1.88, 13.1, -3.6], [0.95, 0.3], 0.95, 1.2, FLAG, true);
}

function draw(out, d) {
  walls(out, d);
  tower(out, d);
  block(out, d);
  hall(out, d);
  parapet(out, d);
  court(out, d);
}

const build = (detail, maxTriangles) =>
  layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['lamp', 'slab', 'stone', 'gold', 'paint', 'dark'] });
export const buildSkyline = build(0, 1000);
export const buildDistrict = build(1, 4000);
export const buildStreet = build(2, 16000);
export const buildCloseup = build(3, 64000);
