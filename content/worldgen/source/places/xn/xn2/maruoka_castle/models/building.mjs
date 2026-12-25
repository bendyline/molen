/**
 * Maruoka Castle, a small old-fashioned keep on a high base of field stones: one broad storey of brown boards
 * under white plaster, a great hip-and-gable roof with its gable to the front and a dormer gable on each side,
 * and a narrow lookout with a railed balcony on heavy beams. The roofs are laid with stone tiles.
 *
 * Frame (footprint.json): the origin is the middle of the mapped keep, +Z faces the stairs and the great gable
 * (east) and +X runs north. Published: floors of 137, 40 and 40 square metres. All other sizes were measured by
 * fitting the cameras of photographs from the north-east and the south-east to those floors. Y = 0 is the courtyard.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { balcony, boxOn, face, frame, gable, irimoya, opening, pick, quad4, ramp, rgb, ringOf, sideOf, stones, storey, style } from './keep.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  boards: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.82 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  rows: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 }, // the round tiles on it, hollow underneath
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const WHITE = rgb('e9e8e2'),
  DARK = rgb('1b1816'),
  TIMBER = rgb('54483d'),
  OLD = rgb('8f8373'), // bare weathered wood
  STONES = [rgb('988a7a'), rgb('8c8074'), rgb('a39481'), rgb('a89a82'), rgb('928a7f'), rgb('847a70'), rgb('ab9b82')],
  JOINT = rgb('4c443b');
/** Tiles cut from greenish stone, weathered to tan. */
const st = style({
  rowSlot: 'rows',
  tile: rgb('7f7865'),
  rib: rgb('b5aa8b'),
  ridge: rgb('8b836d'),
  ridgeTop: rgb('ada186'),
  edge: rgb('646052'),
  dot: rgb('9c9d8c'),
  fascia: ['wood', rgb('3e352d')],
  soffit: ['wood', rgb('342c26')],
  rafter: ['wood', rgb('463b32')],
  board: ['wood', rgb('75685a')],
  boardUnder: ['wood', rgb('40362e')],
  face: ['plaster', rgb('d9d3bf')],
  pendant: ['wood', rgb('9a9083')],
  wall: ['plaster', WHITE],
  boards: ['boards', rgb('594d43')],
  batten: ['boards', rgb('463c34')],
  bar: ['boards', rgb('5a4e44')],
  dark: ['paint', DARK],
  wood: ['wood', TIMBER],
  fish: ['paint', rgb('7c7d6c')],
});
/** The front's boards keep their red-brown. */
const front = { ...st, boards: ['boards', rgb('6e4e3a')], batten: ['boards', rgb('4c372a')] };

const f = frame(),
  t = frame(0, 0, 0, 1); // local X from front to back, along the ridges
const H = [5.62, 6.01],
  LOOK = [2.83, 3.43],
  FLOOR = 6.95;
/** The entrance: the middle of its opening, half its width, and its head. */
const DOOR = { x: -3, half: 0.81, head: 8.55 };

function base(out, detail) {
  const look = { tones: STONES, joint: JOINT, quoin: rgb('a29480'), size: 0.6, rough: 0.55 };
  stones(out, f, ringOf([H[0] + 0.32, H[1] + 0.32]), { ...look, y0: -2, y1: FLOOR - 0.2, batter: 2.9 }, detail);
  // The low terrace before it, planted on top, and the stairs beside it.
  const low = [-2, 4.1, 5, 10.1];
  stones(out, f, ringOf(low), { ...look, y0: -2, y1: 3.45, batter: 0.9, seed: 7, cap: null, skip: detail > 1 ? [2] : [] }, detail);
  const [x0, x1, z0, z1] = low;
  quad4(out, 'lawn', [x0, 3.45, z1], [x1, 3.45, z1], [x1, 3.45, z0], [x0, 3.45, z0], rgb('55603a'));
  ramp(out, [-2.7, 5.6], [-2.3, 17.3], { half: 1, ya: FLOOR - 0.05, yb: 0.15, count: 34, tread: ['stone', rgb('968a78')], tones: STONES, joint: JOINT, size: 0.62 }, detail);
  // Boards shed the rain from the foot of the walls onto the stones.
  if (detail) for (const k of [0, 1, 2, 3]) {
    const F = sideOf(f, k),
      [w, d] = k % 2 ? [H[1], H[0]] : [H[0], H[1]],
      [a, b] = [-w - 0.5, k === 0 && detail > 1 ? DOOR.x - 1.05 : w + 0.5];
    const run = (u0, u1) => {
      quad4(out, 'wood', F.P(u0, FLOOR - 0.36, d + 0.55), F.P(u1, FLOOR - 0.36, d + 0.55), F.P(u1, FLOOR + 0.02, d + 0.08), F.P(u0, FLOOR + 0.02, d + 0.08), rgb('6d6257'));
      if (detail === 3) for (let u = u0 + 0.3; u < u1; u += 0.34) quad4(out, 'wood', F.P(u - 0.02, FLOOR - 0.35, d + 0.57), F.P(u + 0.02, FLOOR - 0.35, d + 0.57), F.P(u + 0.02, FLOOR + 0.03, d + 0.1), F.P(u - 0.02, FLOOR + 0.03, d + 0.1), rgb('3f372f'));
    };
    if (b > a + 0.1) run(a, b);
    if (k === 0 && detail > 1) run(-1.6, w + 0.5);
  }
}

const slats = (u, w = 0.72, y = 7.6, h = 0.8) => ({ u, y, w, h, kind: 'prop', bars: 5, reach: 0.72, open: 0.35 });
const hole = (u, y = 7.82) => ({ u, y, w: 0.26, h: 0.28, kind: 'hole' });

function hall(out, detail) {
  const shape = { walls: H, y0: FLOOR - 0.03, y1: 9.5, skirtTop: 8.57, battens: 0.47, lap: 0.54, proud: 0.07 };
  storey(out, f, { ...shape, sides: [0], openings: [[{ u: DOOR.x, y: FLOOR, w: 2 * DOOR.half, h: DOOR.head - FLOOR, kind: 'door' }, slats(4.06, 0.86, 7.45, 0.82), hole(-5.08, 7.54), hole(2.08)]] }, detail, front);
  if (detail > 1) {
    // The entrance's weathered posts and its heavy lintel.
    const F = sideOf(f, 0),
      look = ['wood', rgb('8a7b69')];
    for (const s of [-1, 1]) boxOn(out, look, F, DOOR.x + s * (DOOR.half + 0.14) - 0.14, DOOR.x + s * (DOOR.half + 0.14) + 0.14, FLOOR, DOOR.head, H[1], H[1] + 0.17);
    boxOn(out, ['wood', rgb('5a4d41')], F, DOOR.x - 1.18, DOOR.x + 1.18, DOOR.head, DOOR.head + 0.27, H[1], H[1] + 0.24, true);
  }
  storey(out, f, { ...shape, sides: [1, 2, 3], openings: [[], [slats(-4.49), slats(4.9), hole(-5.3), hole(-2.4), hole(3.2)], [slats(-3.6), slats(0), slats(3.6)], [slats(-4.8), slats(4.9), hole(3.5), hole(-5.6)]] }, detail, st);
  if (detail > 1) face(out, ['boards', rgb('6d4730')], sideOf(f, 0), 2.72, 3.52, 7.5, 8.36, H[1] + 0.12);
  // The bay with loopholes in its floor, on both long sides.
  for (const k of [1, 3]) {
    const F = sideOf(f, k),
      [a, b, y0, y1, d0, d1] = [-1, 0.95, 6.68, 8.42, H[0], H[0] + 0.8];
    boxOn(out, ['boards', st.boards[1]], F, a, b, y0, y1, d0, d1, true);
    if (detail) {
      quad4(out, 'boards', F.P(a - 0.15, y1 - 0.06, d1 + 0.3), F.P(b + 0.15, y1 - 0.06, d1 + 0.3), F.P(b + 0.15, y1 + 0.28, d0), F.P(a - 0.15, y1 + 0.28, d0), rgb('4d433a'));
      quad4(out, 'boards', F.P(a - 0.15, y1 + 0.2, d0), F.P(b + 0.15, y1 + 0.2, d0), F.P(b + 0.15, y1 - 0.13, d1 + 0.3), F.P(a - 0.15, y1 - 0.13, d1 + 0.3), rgb('332b25'));
    }
    if (detail > 1) {
      const n = pick(detail, 0, 0, 5, 11);
      for (let i = 0; i <= n; i++) { const u = a + 0.06 + ((b - a - 0.12) * i) / n; boxOn(out, ['boards', rgb('7a6e62')], F, u - 0.045, u + 0.045, y0 + 0.1, y1 - 0.1, d1, d1 + 0.05); }
      face(out, ['paint', DARK], F, a + 0.15, b - 0.15, y0 + 0.75, y1 - 0.12, d1 + 0.015);
      boxOn(out, ['boards', rgb('463c34')], F, a - 0.05, b + 0.05, y0 - 0.08, y0 + 0.12, d0, d1 + 0.07, true);
    }
  }
  // The great roof, its gables to the front and the back.
  irimoya(out, t, { eave: [H[1] + 1, H[0] + 0.98], wall: [H[1], H[0]], yE: 9.42, yR: 12.85, gable: [4.42, 4.35], verge: 0.7, lift: 0.26, sag: 0.16, under: 0.34, gap: 0.36, rafters: 0.42, edge: 0.18, band: 0.14, ends: { boardHeight: 0.42, pendant: 0.85, beam: ['wood', TIMBER], sag: 0.3 }, ridge: { high: 0.3, wide: 0.34, fish: 0 } }, detail, st);
  for (const k of [0, 2]) {
    const F = sideOf(f, k),
      d = 4.42;
    if (!detail) continue;
    for (const u of [-0.32, 0.6]) {
      face(out, ['paint', DARK], F, u - 0.3, u + 0.3, 11, 11.58, d + 0.03);
      if (detail > 1) for (const e of [-0.4, 0.32]) boxOn(out, ['plaster', WHITE], F, u + e, u + e + 0.08, 10.9, 11.64, d, d + 0.08);
    }
    if (detail > 1) for (const s of [-1, 1]) boxOn(out, ['boards', rgb('4c4037')], F, Math.min(s * 1.15, s * 3.3), Math.max(s * 1.15, s * 3.3), 10.6, 11.15, d, d + 0.07);
  }
  for (const k of [1, 3]) {
    const F = sideOf(f, k);
    gable(out, F, { half: 2.6, y0: 10.72, yR: 12.62, back: 0.6, wall: 4.75, over: 0.62, base: 9.95, boardHeight: 0.3, pendant: 0.62, sag: 0.32, flare: 0.16, edge: 0.18 }, detail, st);
    opening(out, F, 4.75, { u: 0, y: 10.35, w: 1.3, h: 0.62, kind: 'prop', bars: 5, reach: 0.6, open: 0.4 }, detail, st);
  }
}

/** Boards and posts under the balcony, its beams, and the open room above. */
function lookout(out, detail) {
  const [X, Z] = LOOK,
    y = 13.47;
  storey(out, f, { walls: LOOK, y0: 11.2, y1: 13.35, skirtTop: 13.3, battens: 0.55, lap: 0.55 }, detail, { ...st, boards: ['boards', rgb('574a40')] });
  balcony(out, f, { walls: LOOK, out: 0.95, y, rail: 0.68, thick: 0.18, posts: 1.2, look: ['wood', OLD], floor: ['wood', rgb('5a4f43')], joists: false }, detail, st);
  if (detail > 1) for (let k = 0; k < 4; k++) {
    const F = sideOf(f, k),
      [w, d] = k % 2 ? [Z, X] : [X, Z];
    for (const u of k % 2 ? [-2.4, -0.8, 0.8, 2.4] : [-2.3, -0.75, 0.88, 2.3]) {
      boxOn(out, ['wood', rgb('45392f')], F, u - 0.16, u + 0.16, 12.93, 13.29, d, d + 0.8, true);
      face(out, ['wood', rgb('a4978a')], F, u - 0.16, u + 0.16, 12.93, 13.29, d + 0.82);
    }
    if (detail === 3) boxOn(out, ['wood', rgb('3e342b')], F, -w - 0.7, w + 0.7, 13.18, 13.3, d + 0.42, d + 0.6, true);
  }
  storey(out, f, { walls: LOOK, y0: y - 0.1, y1: 15.95 }, detail, st);
  for (let k = 0; k < 4; k++) {
    const F = sideOf(f, k),
      [w, d] = k % 2 ? [Z, X] : [X, Z],
      open = [-1.32, 1.24],
      P = ['wood', TIMBER];
    face(out, ['paint', DARK], F, open[0], open[1], y, 14.72, d + 0.03);
    if (!detail) continue;
    // The shutter over the opening, pushed up until it lies nearly level.
    const p = (u, h, o) => F.P(u, h, d + o);
    quad4(out, 'wood', p(open[0], 14.72, 0.95), p(open[1], 14.72, 0.95), p(open[1], 14.98, 0.05), p(open[0], 14.98, 0.05), rgb('5b4e43'));
    quad4(out, 'wood', p(open[0], 14.92, 0.05), p(open[1], 14.92, 0.05), p(open[1], 14.66, 0.95), p(open[0], 14.66, 0.95), rgb('3a3029'));
    quad4(out, 'wood', p(open[0], 14.66, 0.95), p(open[1], 14.66, 0.95), p(open[1], 14.72, 0.95), p(open[0], 14.72, 0.95), rgb('7c6f61'));
    if (detail < 2) continue;
    for (const u of [-w + 0.1, open[0] - 0.09, open[1] + 0.09, w - 0.1]) boxOn(out, P, F, u - 0.1, u + 0.1, y, 15.5, d, d + 0.07);
    for (const [a, h] of [[14.75, 0.24], [y + 0.02, 0.12], [15.32, 0.16]]) boxOn(out, P, F, -w, w, a, a + h, d, d + 0.06, true);
    if (detail === 3) for (let u = open[0] + 0.2; u < open[1]; u += 0.36) boxOn(out, ['wood', rgb('4a3e35')], F, u - 0.02, u + 0.02, y, y + 0.55, d + 0.04, d + 0.08);
  }
  irimoya(out, t, { eave: [Z + 1.15, X + 1.15], wall: [Z, X], yE: 15.52, yR: 17.85, gable: [2.8, 1.72], verge: 0.52, lift: 0.34, sag: 0.3, under: 0.18, gap: 0.36, rafters: 0.42, edge: 0.18, band: 0.14, ends: { boardHeight: 0.26, pendant: 0.55 }, ridge: { high: 0.34, wide: 0.36, fish: 1.05 } }, detail, { ...st, face: ['wood', rgb('5a4d41')] });
}

function build(out, detail) {
  base(out, detail);
  hall(out, detail);
  lookout(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles, ground: ['rows'] }), { over: ['stone', 'lawn', 'plaster', 'boards', 'wood', 'paint', 'tile', 'rows'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
