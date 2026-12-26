/**
 * Wakayama Castle's keep compound: a three-storey keep with a two-storey small keep beside it, joined by
 * galleries, a kitchen turret, two corner turrets and the Kusunoki gate into a ring round a court, on walls of
 * greenish schist. White plaster, grey tiles; ridges and gables of the two keeps are green copper.
 *
 * Frame (footprint.json): the origin lies in the middle of the mapped keep, +Z faces the court and the two
 * corner turrets (west-south-west), +X the plaza before the gate (south-south-east). Y = 0 is the court; the
 * plaza lies about 7 m lower. The mapped outlines give the plan. Heights, roofs and windows were measured by
 * fitting the cameras of photographs to it together: from the plaza, the court, the moat and the keep's own
 * balcony, and for the back, the small keep and the outer side from the city office, the foot of the hill and
 * the path along the outer wall. Neither the keep's base nor the small keep's lower storey is a rectangle, so
 * their storeys and eaves are drawn in skewed frames (`pushed`, `lean`).
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { balcony, bar, box, boxOn, face, fan, frame, gable, irimoya, mouldings, opening, pent, pick, pierced, quad4, ramp, rgb, shift, sideOf, skirt, stones, storey, style, wing } from './keep.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  under: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 }, // ceilings over the open air, seen from below only
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.82 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.6 },
  rows: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.6 }, // the round tiles on it, hollow underneath
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.7 },
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const WHITE = rgb('f4f3ef'),
  DARK = rgb('1d1d1c'),
  TIMBER = rgb('4a3c31'),
  RUST = ['wood', rgb('6f4232')],
  LEAF = ['plaster', rgb('d6d6d1')];
/** The galleries and turrets: grey ridges, white gables with green lattices. */
const st = style({
  rowSlot: 'rows',
  tile: rgb('4a4c4d'),
  rib: rgb('7b7c7a'),
  ridge: rgb('424546'),
  ridgeTop: rgb('626566'),
  edge: rgb('3a3c3e'),
  dot: rgb('787b7c'),
  wall: ['plaster', WHITE],
  fascia: ['plaster', rgb('f0efea')],
  soffit: ['plaster', rgb('dcdbd5')],
  rafter: ['plaster', rgb('efeee9')],
  board: ['plaster', rgb('f2f1ec')],
  boardUnder: ['under', rgb('d5d4ce')],
  face: ['copper', rgb('76988a')],
  faceMean: rgb('a9bab1'),
  pendant: ['plaster', rgb('f4f3ef')],
  dark: ['paint', DARK],
  bar: RUST,
  wood: ['wood', TIMBER],
  fish: ['copper', rgb('7a807d')],
});
/** The two keeps: copper ridges, bargeboards and gable walls. */
const cu = style({ ...st, mean: undefined, ridge: rgb('72a590'), ridgeTop: rgb('96c2ae'), board: ['copper', rgb('4a7265')], boardUnder: ['under', rgb('5c7a70')], face: ['copper', rgb('86a99b')], faceMean: rgb('80a395'), pendant: ['copper', rgb('3f6a5e')], fish: ['copper', rgb('7fb39b')], sheetEnd: rgb('4f7d6f') });
const WAVE = { half: 3.75, rise: 1.55 }; // the wave in the eaves on the keep's front and back
const eave = (detail) => ({ edge: 0.14, band: 0.2, under: 0.1, lift: 0.34, rafters: detail === 3 ? 1.15 : 0, gap: 0.58, gap2: 2.4, cuts: { 1: 3, 2: 3, 3: 8 } });
/** The roofs of the ring are smaller and drawn a little coarser than the keep's. */
const ring = (detail) => ({ ...eave(detail), rafters: detail === 3 ? 1.5 : 0, gap: 0.78, gap2: 2.8, cuts: { 1: 2, 2: 3, 3: 6 }, rows: { 2: 1, 3: 1 } });
const TONES = { tones: [rgb('757468'), rgb('7a7261'), rgb('6b6f64'), rgb('7e7766'), rgb('646a60'), rgb('746d5d'), rgb('6f7368')], joint: rgb('45443b'), quoin: rgb('7f7c6a'), rough: 0.7, sweep: 1.2, flat: 0.52 };

const f = frame(); // the keep's first storey and the ground
const DEEP = -4.6; // walls on the court go down behind the stone: the terrain steps down under the galleries
const rad = (deg) => (deg * Math.PI) / 180;
const win = (u, w, y, h, bars = 4, look = {}) => ({ u, y, w, h, kind: 'bars', bars, thick: 0.05, barDepth: 0.05, deep: 0.28, ...look });
/** The keeps' bars are thinner and nearly black. */
const KEEP = { bar: ['wood', rgb('3a302b')], thick: 0.035 };
const shut = (u, w, y, h) => ({ u, y, w, h, kind: 'shut', leaf: LEAF, deep: 0.12 });
/** Two openings side by side: 1.6 m over both. */
const pair = (u, y = 1.2, h = 0.82, w = 1.6, look = {}) => [win(u - w * 0.28, w * 0.44, y, h, 3, look), win(u + w * 0.28, w * 0.44, y, h, 3, look)];
const pairShut = (u, y = 1.2, h = 0.82, w = 1.6) => [shut(u - w * 0.28, w * 0.44, y, h), shut(u + w * 0.28, w * 0.44, y, h)];
/** Small barred vents at the foot of a wall. */
const vents = (...list) => list.map((u) => win(u, 0.42, 2.3, 0.18, 3, KEEP));
const holes = (y, ...list) => list.map((u) => ({ u, y, w: 0.2, h: 0.42, kind: 'hole', deep: 0.18 }));

/** A curved chute round the corner (cx, cz) of a frame: it leans out over the stone and drops at its foot. */
function cornerChute(out, g, [cx, cz], [sx, sz], [a, b], [y0, y1], reach, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? 6 : 2,
    o = (t) => reach * (1 - t * t * (3 - 2 * t)) + 0.02,
    p = (x, y, z) => g.p(cx + sx * x, y, cz + sz * z),
    put = (slot, v, color) => quad4(out, slot, ...(sx * sz > 0 ? v : v.reverse()), color);
  for (let i = 0; i < n; i++) {
    const [t, u] = [i / n, (i + 1) / n],
      [y, h] = [y0 + (y1 - y0) * t, y0 + (y1 - y0) * u],
      [q, r] = [o(t), o(u)];
    put('plaster', [p(-a, y, q), p(q, y, q), p(r, h, r), p(-a, h, r)], WHITE);
    put('plaster', [p(q, y, q), p(q, y, -b), p(r, h, -b), p(r, h, r)], WHITE);
    put('plaster', [p(-a, y, 0), p(-a, y, q), p(-a, h, r), p(-a, h, 0)], WHITE);
    put('plaster', [p(q, y, -b), p(0, y, -b), p(0, h, -b), p(r, h, -b)], WHITE);
  }
  const q = o(0),
    dim = rgb('8d8c86');
  put('under', [p(-a, y0, 0), p(q, y0, 0), p(q, y0, q), p(-a, y0, q)], dim);
  put('under', [p(0, y0, -b), p(q, y0, -b), p(q, y0, 0), p(0, y0, 0)], dim);
}

/** The same on one side only. */
function sideChute(out, F, u0, u1, [y0, y1], d, reach, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? 6 : 2,
    p = (u, t) => F.P(u, y0 + (y1 - y0) * t, d + reach * (1 - t * t * (3 - 2 * t)) + 0.02),
    w = (u, t) => F.P(u, y0 + (y1 - y0) * t, d);
  for (let i = 0; i < n; i++) {
    const [t, v] = [i / n, (i + 1) / n];
    quad4(out, 'plaster', p(u0, t), p(u1, t), p(u1, v), p(u0, v), WHITE);
    quad4(out, 'plaster', w(u0, t), p(u0, t), p(u0, v), w(u0, v), WHITE);
    quad4(out, 'plaster', p(u1, t), w(u1, t), w(u1, v), p(u1, v), WHITE);
  }
  quad4(out, 'under', w(u0, 0), w(u1, 0), p(u1, 0), p(u0, 0), rgb('8d8c86'));
}

/** A long house along local X: walls on both sides, a tiled roof, a low ridge. */
function gallery(out, g, { along: [x0, x1], eave, wall, yE, yR, front = [], rear = [], foot = -0.7, deep = DEEP, ends = [] }, detail) {
  storey(out, g, { walls: [x0, x1, -wall, wall], y0: foot, y1: yE - 0.18, sides: [0], openings: [front] }, detail, st);
  storey(out, g, { walls: [x0, x1, -wall, wall], y0: deep, y1: yE - 0.18, sides: [2, ...ends], openings: [[], [], rear] }, detail, st);
  for (const k of [0, 2]) pent(out, sideOf(g, k), { u0: k ? -x1 : x0, u1: k ? -x0 : x1, yE, yT: yR, d0: eave, d1: 0, wall, edge: 0.12, band: 0.17, rafters: k ? 0 : 1.05, gap: 0.7 }, detail, st);
  if (detail === 3) for (let i = 0, n = Math.round((x1 - x0) / 1.9); i < n; i++) { const u = x0 + ((i + 0.5) / n) * (x1 - x0); boxOn(out, st.wall, sideOf(g, 0), u - 0.2, u + 0.2, yE - 0.72, yE - 0.28, wall, wall + 0.07); }
  if (detail) bar(out, 'tile', [g.p(x0, yR, 0), g.p(x1, yR, 0)], 0.36, 0.28, st.ridge, 0.15);
  if (detail === 3) bar(out, 'tile', [g.p(x0, yR + 0.28, 0), g.p(x1, yR + 0.28, 0)], 0.24, 0.08, st.ridgeTop, 0.02);
}

/**
 * A frame whose lower part is pushed aside in plan by `by(a, b)`: the walls and eaves of a storey that is no
 * rectangle under a storey that is one. Over the eaves the push fades out up to the wall above (`top`).
 */
function pushed(g, { eave: [x0, x1, z0, z1], top: [a0, a1, b0, b1], yE }, by) {
  const p = (a, h, b) => {
    const t = Math.min((a - x0) / (a0 - x0), (x1 - a) / (x1 - a1), (b - z0) / (b0 - z0), (z1 - b) / (z1 - b1)),
      k = h > yE - 0.12 ? 1 - Math.min(1, Math.max(0, t)) : 1,
      [da, db] = by(a, b);
    return g.p(a + da * k, h, b + db * k);
  };
  return { p, turns: g.turns };
}
/** Sides of a skirt that each draw the hip at their end, whatever draws the side beyond it. */
const hipped = (...k) => Object.assign(k, { includes: () => true });
/** A side in plan between three lines, each from the viewer's left to right: the foot of the roof's upper edge, the wall, the eaves. */
function lean(top, wall, eave, run, over) {
  const L = Math.hypot(wall[1][0] - wall[0][0], wall[1][1] - wall[0][1]),
    on = (l, u, i) => l[0][i] + ((l[1][i] - l[0][i]) * u) / L;
  return { L, k: 0, P: (u, y, d) => { const q = (i) => (d < 0 ? on(wall, u, i) + ((on(top, u, i) - on(wall, u, i)) * -d) / run : on(wall, u, i) + ((on(eave, u, i) - on(wall, u, i)) * d) / over); return [q(0), y, q(1)]; } };
}

/** Mapped places of the ring: middles and turns. */
const C1 = frame(5.3, 24.4, 0, 1, rad(8.3)),
  C2 = frame(-16, 60.8, 0, 0, rad(-23.3)),
  C3 = frame(-29.1, 43, 0, 3, rad(7.4)),
  GATE = [0.78, 42.15, rad(8.4)],
  NINO = [-1.1, 54.4, rad(8.4)],
  INUI = [-31.6, 64.05, rad(-6.5)];

function walls(out, detail) {
  const look = { ...TONES, size: 1.2, cap: null };
  // The keep's own base, seen over its whole height from the plaza's side.
  stones(out, f, [[-11.2, 10.8], [10.87, 10.8], [13.22, -10.37], [5.75, -10.37], [5.75, -9.55], [-9, -9.55]], { ...look, y0: -8.2, y1: 2.12, batter: [1.4, 3, 2.7, 0.1, 2.7, 1.2], skip: [3, 5], seed: 3 }, detail);
  quad4(out, 'stone', f.p(5.65, -8.2, -13.07), f.p(5.65, -8.2, -9.5), f.p(5.75, 2.12, -9.5), f.p(5.75, 2.12, -10.37), rgb('77735f'));
  quad4(out, 'stone', f.p(-10.2, -8.2, -12.25), f.p(-12.4, -8.2, 10.8), f.p(-11.2, 2.12, 10.8), f.p(-9, 2.12, -9.55), rgb('77735f'));
  // Under the gallery beside the gate, then round the rest of the ring.
  stones(out, C1, [[-13.4, 2], [15.4, 2], [15.4, -2], [-13.4, -2]], { ...look, y0: -8.2, y1: -0.1, batter: [2.3, 0, 0, 1], skip: [1, 2], seed: 8 }, detail);
  stones(out, f, [
    [-36.2, 69], [-26.7, 67.9], [-26.8, 66.9], [-4.3, 57.8], [1.85, 58.75], [3.25, 48], [0, 47.5], [-5, 47], [-24, 2.65],
    [-27.95, 2.15], [-29.76, 16.08], [-28.02, 16.3], [-29.23, 26.12], [-29.05, 26.14], [-33.1, 57.3], [-35.7, 57.9],
  ], { ...look, y0: -8, y1: -0.25, batter: 2.3, skip: [6, 7], seed: 21 }, detail);
  // Under the small keep the wall stands almost a metre higher.
  stones(out, f, [[-25.94, 2.7], [-8.7, 2.7], [-8.7, -10.54], [-16.92, -10.1], [-22.33, -6.76]], { ...look, y0: -8, y1: 0.68, batter: [0.3, 0.3, 2.3, 2.3, 2.3], skip: [0, 1], seed: 12 }, detail);
  quad4(out, 'stone', f.p(-8.7, -8, -9), f.p(-8.7, -8, -12.8), f.p(-8.7, 0.68, -10.54), f.p(-8.7, 0.68, -9), rgb('77735f'));
}

function keep(out, detail) {
  // The first storey is askew, as its base is: along Z everything moves 0.111 m toward +X per metre to the back.
  const askew = (z0, y = 6.5) => pushed(f, { eave: [-12.82, 12.02, z0, 12.14], top: [-7.42, 9.52, -8.1, 8.56], yE: y }, (_, b) => [0.111 * (12.14 - b), 0]),
    low = askew(-10.79, 99),
    W2 = [-7.42, 9.52, -8.1, 8.56],
    W3 = [-4.2, 6.3, -5.1, 5.55],
    c = frame(1.05, 0.23),
    F = [0, 1, 2, 3].map((k) => sideOf(f, k));
  storey(out, low, {
    walls: [-10.7, 10.67, -10.32, 10.75], y0: 2.1, y1: 6.3, sides: [0, 1],
    openings: [[...pairShut(-4.75, 4, 1), ...pairShut(0.25, 4, 1)], [shut(-7.75, 0.62, 4.25, 0.8), ...pairShut(-4.2, 4, 1), ...pairShut(1.35, 4, 1), ...pairShut(7, 4, 1), ...holes(3.45, -1.29, 2.64, 4.19), ...vents(-5.56, 5.6)]],
  }, detail, st);
  storey(out, low, {
    walls: [-10.7, 3.3, -9.5, 10.75], y0: 2.1, y1: 6.3, sides: [2, 3],
    openings: [[], [], [shut(-0.19, 0.8, 3.79, 1.21), win(0.89, 0.8, 3.79, 1.21, 4, KEEP), win(6.03, 0.8, 3.79, 1.21, 4, KEEP), win(7.03, 0.8, 3.79, 1.21, 4, KEEP), ...holes(3.48, 3.3), ...vents(-0.96, 3.73)], [...pairShut(6.6, 4, 1)]],
  }, detail, st);
  storey(out, low, { walls: [3.3, 10.67, -10.32, -9.4], y0: 2.1, y1: 6.3, sides: [2, 3], openings: [[], [], [win(-6.62, 0.75, 3.7, 1.25, 4, KEEP)]] }, detail, st);
  cornerChute(out, low, [10.67, 10.75], [1, 1], [1.75, 3], [2.25, 5.7], 1.15, detail);
  cornerChute(out, low, [10.67, -10.32], [1, -1], [2.5, 1.9], [2.05, 5.7], 0.95, detail);
  cornerChute(out, low, [3.3, -10.32], [-1, -1], [2.2, 0.82], [2.05, 5.7], 0.95, detail);
  cornerChute(out, low, [-10.7, -9.5], [-1, -1], [3.3, 1.6], [2.05, 5.7], 0.8, detail);
  // First roof: its back stands out over the bay at the plaza's end. Two gables each on its front and back.
  const first = { wall: [-10.7, 10.67, -9.5, 10.75], top: W2, yE: 6.5, yT: 8.6, sag: 0, ...eave(detail), rows: { 2: 1, 3: 1 } };
  skirt(out, askew(-10.79), { ...first, eave: [-12.82, 12.02, -10.79, 12.14], sides: hipped(0, 3) }, detail, cu);
  skirt(out, askew(-10.79), { ...first, eave: [-12.82, 12.02, -10.79, 12.14], sides: [2, 3].slice(0, 1), open: 1 }, detail, cu);
  skirt(out, askew(-11.62), { ...first, lift: 0.5, eave: [-12.82, 12.02, -11.62, 12.14], wall: [-10.7, 10.67, -10.32, 10.75], sides: hipped(1) }, detail, cu);
  skirt(out, askew(-11.62), { ...first, lift: 0.5, eave: [1.62, 12.02, -11.62, -10.3], wall: [3.3, 10.67, -10.32, -9.4], top: [2.9, 9.52, -8.1, -8.02], cuts: { 1: 2, 2: 3, 3: 6 }, sides: detail ? [2, 3] : [2] }, detail, cu);
  const tooth = { over: 0.62, base: 6.9, boardHeight: 0.34, pendant: 0.62, sag: 0.34 };
  gable(out, F[0], { u: 7.1, half: 3.85, y0: 7.12, yR: 9.3, back: 8, wall: 11.05, ...tooth }, detail, cu);
  gable(out, F[0], { u: -7.3, half: 3.85, y0: 7.12, yR: 9.3, back: 8, wall: 11.05, ...tooth }, detail, cu);
  if (detail) gable(out, F[2], { u: -10.05, half: 3.9, y0: 6.95, yR: 8.95, back: 7.8, wall: 10.55, ...tooth }, detail, cu);
  if (detail) gable(out, F[2], { u: 4.65, half: 3.45, y0: 6.95, yR: 9, back: 7.8, wall: 9.75, ...tooth }, detail, cu);
  // Second storey with its bay toward the plaza.
  storey(out, f, {
    walls: W2, y0: 7.6, y1: 11.2,
    openings: [
      [shut(-4.9, 0.62, 8.8, 1.1), ...pairShut(-1.75, 8.8, 1.1), shut(1.3, 1.6, 10.42, 0.32), ...pair(4.1, 8.8, 1.15, 1.6, KEEP), shut(7.4, 0.66, 9.3, 0.75)],
      [...pair(-4.9, 8.9, 1.15, 1.2, KEEP)],
      [win(-7.67, 0.75, 8.82, 1.19, 3, KEEP), ...pair(-4, 8.82, 1.19, 1.86, KEEP), shut(-0.98, 1.77, 10.39, 0.32), ...pair(2.03, 8.82, 1.19, 1.77, KEEP), shut(5.51, 0.74, 9.3, 0.7)],
      [win(-7, 0.68, 8.9, 1.05, 3, KEEP)],
    ],
  }, detail, st);
  const bay = [9.4, 11.8, -5.7, 4.2];
  storey(out, f, { walls: bay, y0: 7.2, y1: 10.2, sides: [0, 1, 2], openings: [[], pairShut(0.75, 8.6, 1.1)] }, detail, st);
  wing(out, f, { end: 1, to: 6, eave: [0, 13.16, -7.07, 5.55], wall: [6, 11.8, -5.7, 4.2], gable: 11.35, half: 4.4, yE: 10.5, yR: 13.45, verge: 0.55, sag: 0.3, ...eave(detail), rows: { 2: 1, 3: 2 }, cap: false, ends: { boardHeight: 0.4, pendant: 0.75 }, ridge: { high: 0.34, wide: 0.36 } }, detail, cu);
  skirt(out, f, { eave: [-9.25, 11.34, -9.92, 10.38], wall: W2, top: detail ? [-4.7, 6.8, -5.6, 6.05] : W3, yE: 11.38, yT: 13.72, sag: 0.14, ...eave(detail), rows: { 2: 1, 3: 2 }, waves: { 0: { u: 1.2, ...WAVE }, 2: { u: -1.2, ...WAVE } } }, detail, cu);
  // The black board along the wave and the green carving under its crest.
  for (const k of detail ? [0, 2] : []) {
    const m = pick(detail, 4, 8, 12, 20),
      [d, c0] = [k ? 9.92 : 10.38, k ? -1.2 : 1.2],
      h = (v) => 11.38 + WAVE.rise * Math.pow((Math.cos(Math.PI * Math.abs(v)) + 1) / 2, 0.85),
      deep = (v) => 0.55 + 0.35 * (1 - v * v);
    for (let i = 0; i < m; i++) {
      const [a, b] = [(2 * i) / m - 1, (2 * i + 2) / m - 1],
        p = (v, y) => F[k].P(c0 + v * WAVE.half, y, d + 0.03);
      quad4(out, 'wood', p(a, h(a) - (detail ? 0.14 : 0) - deep(a)), p(b, h(b) - (detail ? 0.14 : 0) - deep(b)), p(b, h(b) - (detail ? 0.14 : 0)), p(a, h(a) - (detail ? 0.14 : 0)), rgb('26302d'));
    }
    if (detail > 1) {
      const q = [[-1.05, 0.22], [-0.7, -0.16], [-0.32, -0.12], [0, -0.5], [0.32, -0.12], [0.7, -0.16], [1.05, 0.22]].map(([u, v]) => F[k].P(c0 + u, 11.95 + v, d + 0.07));
      fan(out, 'copper', [q[0], q[1], q[2], q[3], q[4], q[5], q[6]], rgb('5f9583'));
    }
    if (detail > 1) for (const s of [-1, 1]) boxOn(out, ['plaster', rgb('eceae4')], F[k], c0 + s * 2.55 - 0.13, c0 + s * 2.55 + 0.13, 10.62, 10.98, k ? 8.1 : 8.56, d - 0.12, true);
  }
  // The lookout.
  storey(out, f, {
    walls: W3, y0: 13.4, y1: 17.05,
    openings: [[{ u: 0.9, y: 14.12, w: 1.56, h: 1.85, kind: 'door', leaf: ['paint', rgb('24211e')] }], [{ u: 0.26, y: 14.12, w: 0.88, h: 1.74, kind: 'door', leaf: ['paint', rgb('24211e')] }], [{ u: -1.05, y: 14.12, w: 1.72, h: 1.85, kind: 'door', leaf: ['paint', rgb('24211e')] }], [{ u: 0.33, y: 14.12, w: 1.87, h: 1.85, kind: 'door', leaf: ['paint', rgb('24211e')] }]],
  }, detail, st);
  if (detail) balcony(out, c, { walls: [5.25, 5.33], out: 0.95, y: 14.07, rail: 1, thick: 0.26, posts: 1.15, look: ['wood', rgb('4a5450')], floor: ['wood', rgb('6c7a72')] }, detail, st);
  if (detail) for (let k = 0; k < 4; k++) {
    const S = sideOf(c, k),
      [w, d] = k % 2 ? [5.33, 5.25] : [5.25, 5.33];
    boxOn(out, ['plaster', rgb('e3e1da')], S, -w, w, 16.14, 16.3, d, d + 0.07, true);
    if (detail > 1) for (const t of [-0.96, -0.6, -0.24, 0.24, 0.6, 0.96]) boxOn(out, ['plaster', rgb('dedcd5')], S, t * w - 0.06, t * w + 0.06, 16.3, 16.95, d, d + 0.05);
    if (detail === 3) for (const t of [-0.96, -0.56, 0.52, 0.96]) boxOn(out, ['plaster', rgb('e6e4dd')], S, t * w - 0.035, t * w + 0.035, 14.12, 16.14, d, d + 0.035);
  }
  irimoya(out, frame(1.05, 0.23, 0, 1), { eave: [7.1, 6.98], wall: [5.33, 5.25], yE: 17.14, yR: 21.95, gable: [4.75, 4.6], verge: 0.62, sag: 0.3, ...eave(detail), lift: 0.38, rows: { 2: 1, 3: 3 }, ends: { boardHeight: 0.55, pendant: 1 }, ridge: { high: 0.52, wide: 0.44, fish: 1.35 } }, detail, cu);
  if (detail > 1) for (const z of [-2.6, 3.4]) boxOn(out, ['paint', rgb('9a9d9e')], sideOf(c, 0), 0.25, 0.29, 22, 25.2, z, z + 0.04);
}

/** Openings of the small keep's outer wall. */
const WEST = [win(1.8, 0.62, 2.33, 0.76, 3), win(2.67, 0.62, 2.33, 0.76, 3), win(6.07, 0.62, 2.33, 0.76, 3), shut(7.03, 0.62, 2.33, 0.76), ...holes(1.55, 1.4, 4.4)];
function smallKeep(out, detail) {
  const S = [-25.9, -9.5, -8.5, 2.1],
    // The outer wall toward the kitchen turret and the wall of the link to the keep: neither stands square to the storey above.
    west = lean([[-20.19, -7.1], [-20.19, 0.45]], [[-22.3, -6.3], [-24.9, 0.22]], [[-23.46, -6.76], [-26.06, -0.24]], 4, 1.25),
    south = lean([[-20.19, 0.45], [-23.9, 2.75]], [[-24.9, 0.22], [-25.9, 2.72]], [[-26.06, -0.24], [-27.06, 2.26]], 4, 1.25),
    whole = lean([[-20.19, -7.1], [-20.19, 0.45]], [[-22.3, -6.3], [-25.9, 2.72]], [[-23.46, -6.76], [-27.06, 2.26]], 4, 1.25),
    bay = frame(-19.59, -8.39, 0, 2, -0.55),
    g = frame(-17.42, -3.27, 0, 1, 0.09);
  // Lower storey: the court's side, the link, the outer wall, and the bay that cuts the corner between them.
  storey(out, f, { walls: S, y0: DEEP, y1: 3.55, sides: [0], openings: [] }, detail, st);
  storey(out, f, { walls: [-17, -8.7, -10.49, 2], y0: 0.6, y1: 3.75, sides: [1, 2], openings: [[], [], [win(13.77, 0.69, 2.1, 0.8, 4, KEEP), shut(14.9, 0.72, 2.1, 0.75), win(15.95, 0.62, 2.1, 0.75, 4, KEEP)]] }, detail, st);
  pierced(out, st.wall, whole, -0.6, whole.L, 0.6, 3.85, 0, detail === 3 ? WEST : []);
  if (detail) for (const o of WEST) opening(out, whole, 0, o, detail, st);
  storey(out, bay, { walls: [-3.17, 3.17, -2.6, 0], y0: 0.6, y1: 3.55, sides: [0, 1, 3], openings: [[shut(-0.59, 0.72, 2.4, 0.9), shut(0.45, 0.72, 2.4, 0.9), ...holes(1.45, 0.45)]] }, detail, st);
  for (const s of [-1, 1]) cornerChute(out, bay, [s * 3.17, 0], [s, 1], [1.5, 1.4], [0.72, 3.3], 0.8, detail);
  // Its roofs: grey tiles under green ridges.
  skirt(out, f, { eave: [-26, -9.2, -9.78, 3.35], wall: S, top: [-20.19, -10, -8.35, 0.45], yE: 3.72, yT: 5.35, sag: 0, ...ring(detail), rows: { 3: 1 }, sides: [0], open: 1 }, detail, cu);
  const roof = { yE: 3.98, yT: 5.66, d0: 1.25, d1: -4, wall: 0, edge: 0.14, band: 0.2, rafters: 1.1, gap: 0.68 };
  pent(out, west, { u0: -0.9, u1: west.L, ...roof }, detail, st);
  // Its last stretch before the kitchen twists from the one roof into the other: drawn in strips.
  for (let i = 0, n = pick(detail, 1, 1, 2, 3); i < n; i++) pent(out, south, { ...roof, u0: (south.L * i) / n, u1: (south.L * (i + 1)) / n }, detail, { ...st, ridge: st.rib });
  const link = lean([[-9.95, -6.87], [-18.5, -6.87]], [[-9.95, -10.49], [-16.25, -10.49]], [[-9.95, -11.74], [-16.25, -11.74]], 3.62, 1.25);
  pent(out, link, { ...roof, u0: 0, u1: link.L, yE: 3.95, yT: 6.45, d1: -3.62 }, detail, st);
  pent(out, sideOf(f, 0), { u0: -15.5, u1: -9.9, yE: 5.33, yT: 6.45, d0: 0.62, d1: -6.87, wall: 0, edge: 0.06, band: 0.02, rafters: 0, gap: 0.95 }, detail, st);
  // The end of the link beside the keep, plastered up to its roof.
  if (detail) quad4(out, 'plaster', f.p(-9.86, 3.4, 0.52), f.p(-9.86, 3.4, -6.87), f.p(-9.86, 6.43, -6.87), f.p(-9.86, 5.31, 0.52), WHITE);
  skirt(out, bay, { eave: [-4.42, 4.42, -2.2, 1.25], wall: [-3.17, 3.17, -2.6, 0], top: [-3.2, 3.2, -2.2, 0.1], yE: 3.8, yT: 4.4, sag: 0, ...ring(detail), lift: 0.26, rows: { 3: 1 }, sides: detail ? [0, 1, 3] : [0], open: 2, waves: { 0: { u: 0, half: 1.55, rise: 0.5 } } }, detail, cu);
  const tooth = { over: 0.55, boardHeight: 0.32, pendant: 0.5, sag: 0.34 };
  gable(out, sideOf(bay, 0), { u: 0, half: 3.7, y0: 4.12, yR: 5.95, back: -3.4, wall: 0.1, base: 3.9, ...tooth }, detail, cu);
  gable(out, sideOf(g, 2), { u: 1.5, half: 3.55, y0: 5.8, yR: 7.15, back: 2.9, wall: 4.73, base: 4.7, ...tooth }, detail, cu);
  // Upper storey.
  storey(out, g, { walls: [3.68, 2.94], y0: 4.6, y1: 8.9, openings: [[], [win(-0.59, 0.7, 6.87, 1, 4, KEEP), win(0.55, 0.7, 6.87, 1, 4, KEEP)], [win(-0.51, 0.74, 6.87, 1, 4, KEEP)], []] }, detail, st);
  mouldings(out, g, [3.68, 2.94], [6.76, 7.98], detail, st, { high: 0.16, proud: 0.05 });
  irimoya(out, g, { eave: [5.36, 4.62], wall: [3.68, 2.94], yE: 9.07, yR: 12.5, gable: [3.35, 3], verge: 0.52, sag: 0.3, ...ring(detail), ends: { boardHeight: 0.4, pendant: 0.72 }, ridge: { high: 0.36, wide: 0.36, fish: detail && 0.95 } }, detail, cu);
}

function kitchen(out, detail) {
  const y = rad(7.4),
    a = frame(-25.2, 12.1, 0, 1, y),
    b = frame(-25.42, 23.2, 0, 1, y),
    near = 9.47;
  storey(out, a, { walls: [-4.48, near, -3.95, 3.95], y0: DEEP, y1: 3.1, openings: [[...pair(-2, 1.3)], [], [...pairShut(-5.45, 0.85, 0.78, 1.75), ...pairShut(0.47, 0.85, 0.78, 1.75), ...holes(0.32, -7.17, -3.72, -1.32, 2.16)], []] }, detail, st);
  // One long roof that runs in under that of the small keep; its end wall shows beside the lower wall there.
  wing(out, a, { end: 3, to: near, eave: [-5, 0, -5.05, 5.05], wall: [-4.48, near, -3.95, 3.95], gable: -3.55, half: 3.3, yE: 3.25, yR: 5.55, verge: 0.5, sag: 0.1, ...ring(detail), cap: detail > 0, ends: { boardHeight: 0.32, pendant: 0.5 }, ridge: { high: 0.3, wide: 0.34 } }, detail, st);
  const end = detail ? [[2.9, -3.95], [2.9, -1], [5, -1], [3.6, -3.95]] : [[2.91, -5.05], [2.91, 0], [5.5, 0], [3.25, -5.05]];
  fan(out, 'plaster', end.map(([h, b]) => a.p(near, h, b)).reverse(), WHITE);
  if (detail) pent(out, sideOf(a, 0), { u0: near, u1: 12.4, yE: 3.25, yT: 5.5, d0: 5.05, d1: 0, wall: 3.95, edge: 0.12, band: 0.17, rafters: 0, gap: 0.68 }, detail, st);
  storey(out, b, { walls: [-3.32, 7, -3.35, 2.95], y0: DEEP, y1: 3.1, sides: [0, 2, 3], openings: [[], [], [...pair(-4.6, 0.97, 0.78, 1.7), ...pair(0.87, 0.97, 0.78, 1.7), ...holes(0.4, -2.87, -0.86, 2.58)], []] }, detail, st);
  wing(out, b, { end: 3, to: 6.7, eave: [-3.7, 0, -4.45, 4.05], wall: [-3.32, 6.7, -3.35, 2.95], gable: -2.4, half: 2.8, yE: 3.3, yR: 5.2, verge: 0.45, sag: 0.1, ...ring(detail), cap: false, ends: { boardHeight: 0.26, pendant: 0.4 }, ridge: { high: 0.3, wide: 0.34 } }, detail, st);
  postern(out, sideOf(b, 2), detail);
}

/** The postern under the kitchen turret: a door in a frame of stone, set in the lean of the wall, and rough steps down to the path. */
function postern(out, F, detail) {
  if (!detail) return;
  const S = { k: F.k, P: (u, y, d) => F.P(u + 0.15, y, d + Math.max(0, -1.1 - y) * 0.26) },
    pale = ['stone', rgb('8b8a80')];
  face(out, ['paint', rgb('15181c')], S, -0.95, 0.95, -3.35, -1.5, 3.74);
  for (const [a, b] of [[-1.24, -0.93], [0.93, 1.24]]) boxOn(out, pale, S, a, b, -3.45, -1.5, 3.3, 3.84);
  boxOn(out, pale, S, -1.34, 1.34, -1.52, -1.1, 3.3, 3.84, true);
  if (detail === 3) for (const u of [-0.72, -0.43, -0.14, 0.14, 0.43, 0.72]) boxOn(out, ['wood', TIMBER], S, u - 0.04, u + 0.04, -3.35, -1.5, 3.74, 3.79);
  const n = pick(detail, 0, 1, 4, 8);
  for (let i = 0; i < n; i++) boxOn(out, ['stone', TONES.tones[i % 7]], F, -1.15 - i * 0.05, 1.65 + i * 0.07, -8, -3.37 - (2.2 * i) / n, 3.4, 4.5 + (2.5 * (i + 1)) / n);
}

/** The small gabled block at the gallery's end beside the keep. */
function annex(out, detail) {
  storey(out, C1, { walls: [10.6, 14.6, -1.9, 1.88], y0: DEEP, y1: 4.15, sides: [0, 2, 3], openings: [[shut(12.7, 0.9, 2.55, 0.85)]] }, detail, st);
  const t = frame(0, 0, 0, 1);
  box(out, st.wall, f, [5.5, 2.4, 10.6], [8.72, 4.15, 14]);
  wing(out, t, { end: 3, to: -10.2, eave: [-14.95, 0, 4.4, 9.7], wall: [-14, -10.2, 5.5, 8.72], gable: -13.95, half: 1.75, yE: 4.25, yR: 5.8, verge: 0.45, sag: 0.24, ...ring(detail), lift: 0.22, cap: false, ends: { boardHeight: 0.24, pendant: 0.34, base: 4.3 }, ridge: { high: 0.26, wide: 0.3 } }, detail, { ...st, face: st.board, faceMean: WHITE });
}

function galleries(out, detail) {
  // From the keep to the gate; its last bay before the keep is a small gabled block.
  gallery(out, C1, {
    along: [-13.2, 10.6], eave: 2.75, wall: 1.88, yE: 2.72, yR: 4.7, ends: [3],
    front: [...pairShut(-7.9), ...pairShut(-2.1), ...pair(3.6), ...pair(10), ...holes(0.35, -10.6, -5.2, -0.1, 1.4, 5.9, 7.8, 11.3)],
  }, detail);
  if (detail > 1) annex(out, detail);
  // Between the turrets, and from the corner turret to the kitchen.
  gallery(out, C2, {
    along: [-10.6, 12.4], eave: 2.55, wall: 1.72, yE: 2.72, yR: 4.45,
    front: [...pair(-9.1 + 1.2, 1.25), ...pairShut(-3.44, 1.25), ...pair(2.26, 1.25), ...pair(7.9, 1.25), ...holes(0.35, -5.7, -0.6, 1, 5.1, 6.6)],
    rear: [{ u: -11.2, y: 0.1, w: 1.5, h: 2, kind: 'shut', leaf: LEAF }, ...pair(-8.7, 1.2, 0.85, 1.75), { u: -4.6, y: 0.1, w: 1.3, h: 2, kind: 'shut', leaf: LEAF }, ...pair(-1.2, 1.2, 0.85, 1.75), ...pair(4.6, 1.2, 0.85, 1.75)],
  }, detail);
  gallery(out, C3, {
    along: [-16.8, 15.9], eave: 2.95, wall: 2.06, yE: 2.56, yR: 3.95,
    front: [...pair(-13, 0.98, 0.79, 1.7), ...pair(-7.1, 0.98, 0.79, 1.7), ...pair(-1.08, 0.98, 0.79, 1.7), ...pair(4.92, 0.98, 0.79, 1.7), ...pair(11, 0.98, 0.79, 1.7), ...holes(0.45, -14.23, -11.27, -8.3, -5.3, -2.35, 0.65, 3.7, 6.7, 9.7, 12.74)],
    rear: [...pair(-9), ...pair(0), ...pair(8)],
  }, detail);
}

function inui(out, detail) {
  const [x, z, yaw] = INUI,
    g = frame(x, z, 0, 0, yaw),
    top = frame(x, z, 0, 1, yaw),
    W = [4.5, 4.3],
    // The corner toward the river stands out: the lower storey follows the bend of the stone wall.
    by = (a, b) => { const k = Math.min(1, (5.75 - a) / 11.5) * Math.min(1, (5.55 - b) / 11.1); return [1.4 * k, -1.9 * k]; },
    skew = (yE) => pushed(g, { eave: [-5.75, 5.75, -5.55, 5.55], top: [-2.54, 2.54, -3.31, 3.31], yE }, by),
    low = skew(99);
  storey(out, low, { walls: W, y0: DEEP, y1: 3.5, openings: [[...pair(0.2, 1.3, 0.95)], [], [], [...pair(0.4, 1.3, 0.95)]] }, detail, st);
  cornerChute(out, low, [-W[0], W[1]], [-1, 1], [1.3, 2.3], [0.15, 2.9], 0.85, detail);
  cornerChute(out, low, W, [1, 1], [1.3, 1.3], [0.15, 2.9], 0.85, detail);
  sideChute(out, sideOf(low, 3), -W[1], 1.7 - W[1], [0.15, 2.9], W[0], 0.85, detail);
  skirt(out, skew(3.66), { eave: [5.75, 5.55], wall: W, top: [2.54, 3.31], yE: 3.66, yT: 4.9, sag: 0, ...ring(detail), rows: { 3: 1 } }, detail, st);
  const roof = { y0: 3.78, over: 0.55, boardHeight: 0.46, pendant: 0.55, sag: 0.32, base: 3.7, gap: 0.54 };
  gable(out, sideOf(g, 1), { u: -1.35, half: 3.6, yR: 6.15, back: 2.45, wall: 5.05, ...roof }, detail, st);
  gable(out, sideOf(g, 2), { u: 0.6, half: 3.6, yR: 6.02, back: 3.2, wall: 5.3, ...roof, y0: 3.7 }, detail, st);
  storey(out, top, { walls: [3.31, 2.54], y0: 4.3, y1: 6.8, openings: [[], [win(-2.12, 0.66, 5.3, 1.05, 4)], [shut(-0.77, 0.62, 4.92, 1.2), shut(0.32, 0.78, 4.92, 1.2)], [win(-0.55, 0.52, 5.05, 1.1, 3), win(0.13, 0.52, 5.05, 1.1, 3)]] }, detail, st);
  irimoya(out, top, { eave: [4.62, 3.84], wall: [3.31, 2.54], yE: 6.9, yR: 9.68, gable: [2.72, 2.5], verge: 0.5, sag: 0.32, ...ring(detail), ends: { boardHeight: 0.52, pendant: 0.68 }, ridge: { high: 0.42, wide: 0.38, fish: detail && 0.9 } }, detail, st);
}

function ninomon(out, detail) {
  const [x, z, yaw] = NINO,
    g = frame(x, z, 0, 0, yaw),
    top = frame(x, z, 0, 1, yaw),
    W = [-2.5, 3.4, -6.9, 4];
  storey(out, g, { walls: W, y0: DEEP, y1: 2.75, openings: [[win(1.2, 0.7, 1.25, 0.8, 3)], [...pair(-0.6, 1.25), ...holes(0.4, 2.4, 4.6)], [], [...pair(-2.1, 1.2, 0.85, 1.75)]] }, detail, st);
  for (const k of detail ? [1, 3] : []) pent(out, sideOf(g, k), { u0: k === 1 ? 2.5 : -7, u1: k === 1 ? 7 : -2.5, yE: 2.72, yT: 4.15, d0: k === 1 ? 4.3 : 3.4, d1: k === 1 ? 0.45 : -0.45, wall: k === 1 ? 3.4 : 2.5, edge: 0.12, band: 0.17, rafters: 0.6 }, detail, st);
  bar(out, 'tile', [g.p(0.45, 4.15, -7), g.p(0.45, 4.15, -2.5)], 0.36, 0.28, st.ridge, 0.15);
  skirt(out, g, { eave: [-3.6, 4.5, -4.35, 5.1], wall: [-2.5, 3.4, -3.3, 4], top: [2.24, 3.08], yE: 3.05, yT: 4.5, sag: 0, ...ring(detail), rows: { 3: 1 } }, detail, st);
  storey(out, top, { walls: [3.08, 2.24], y0: 4, y1: 6.65, openings: [[win(-0.4, 0.66, 4.8, 0.95, 3), win(0.55, 0.66, 4.8, 0.95, 3)], [], [], [win(0.05, 0.7, 4.75, 1, 3), win(1.05, 0.7, 4.75, 1, 3)]] }, detail, st);
  irimoya(out, top, { eave: [4.28, 3.45], wall: [3.08, 2.24], yE: 6.76, yR: 9.08, gable: [2.4, 2.2], verge: 0.48, sag: 0.32, ...ring(detail), ends: { boardHeight: 0.48, pendant: 0.62 }, ridge: { high: 0.38, wide: 0.36, fish: detail && 0.8 } }, detail, st);
}

/** The Kusunoki gate: a white upper storey over timbers in the shade of a small roof, between stone walls. */
function gate(out, detail) {
  const [x, z, yaw] = GATE,
    g = frame(x, z, 0, 0, yaw),
    top = frame(x, z, 0, 1, yaw),
    FLOOR = -4.3,
    wood = ['wood', TIMBER],
    pale = ['wood', rgb('8a7a68')];
  storey(out, g, { walls: [-2.65, 2.62, -5.7, 5.7], y0: 1.4, y1: 3.85, sides: [1, 3], openings: [[], [win(1.25, 1.15, 1.95, 0.85, 6, { bar: wood }), win(-2.6, 1.15, 1.95, 0.85, 6, { bar: wood })], [], []] }, detail, st);
  storey(out, g, { walls: [-2.65, 2.62, -5.7, 5.7], y0: -4.6, y1: 3.85, sides: [0, 2] }, detail, st);
  if (detail > 1) for (const k of [1, 3]) {
    const S = sideOf(g, k), d = k === 1 ? 2.62 : 2.65;
    for (const u of [-5.55, -4.2, -1.45, 0.1, 2.75, 5.55]) boxOn(out, ['plaster', rgb('efeee9')], S, u - 0.1, u + 0.1, 1.5, 3.8, d, d + 0.06);
    for (const y of [1.68, 2.95]) boxOn(out, ['plaster', rgb('efeee9')], S, -5.7, 5.7, y, y + 0.14, d, d + 0.06, true);
  }
  for (const k of [1, 3]) {
    const S = sideOf(g, k),
      s = k === 1 ? 1 : -1,
      d = 2.62;
    pent(out, S, { u0: -6.5, u1: 5, yE: 0.95, yT: 1.62, d0: 4.25, d1: d, wall: d, edge: 0.12, band: 0.1, rafters: 0.6 }, detail, { ...st, soffit: wood, rafter: wood, fascia: wood });
    // Boards and doors in the shade, set back between the posts.
    face(out, wood, S, -5.7, 5.7, FLOOR - 0.3, 1.5, d - 0.9);
    face(out, ['paint', rgb('171513')], S, s * -1.55 - 1.6, s * -1.55 + 1.6, FLOOR, -0.35, d - 0.86);
    if (!detail) continue;
    face(out, ['paint', rgb('1a1715')], S, s * 1.55 - 0.6, s * 1.55 + 0.6, FLOOR, -1.6, d - 0.86);
    for (const u of [-5.1, -3.5, 0.45, 2.6]) boxOn(out, pale, S, s * u - 0.36, s * u + 0.36, FLOOR - 0.3, 0, d - 0.9, d - 0.2);
    boxOn(out, wood, S, -5.7, 5.7, -0.3, 0.35, d - 0.9, d - 0.05, true);
    if (detail > 1) for (const u of [-4.6, -2.6, -0.6, 1.4, 3.4]) boxOn(out, wood, S, u - 0.14, u + 0.14, 0.35, 0.7, d - 0.9, d + 1.3, true);
  }
  irimoya(out, top, { eave: [6.72, 3.8], wall: [5.7, 2.62], yE: 4, yR: 6.75, gable: [4.7, 2.5], verge: 0.5, sag: 0.34, ...ring(detail), ends: { boardHeight: 0.38, pendant: 0.7 }, ridge: { high: 0.3, wide: 0.36, fish: detail && 0.9 } }, detail, { ...st, fish: cu.fish });
}

/** The edge of the gravel court along the buildings, just under its level: it shows where the terrain dips to the galleries. */
function courtEdge(out, detail) {
  if (!detail) return;
  const y = rad(7.4);
  for (const [i, [g, x0, x1, z0, z1]] of [
    [C1, -13.2, 14.6, -6.2, -1.5],
    [frame(GATE[0], GATE[1], 0, 0, GATE[2]), -7, -2.3, -7, 6],
    [frame(NINO[0], NINO[1], 0, 0, NINO[2]), -7, -2.2, -7.5, 1],
    [C2, -11, 6, -6, -1.4],
    [C3, -17.4, 14, -6.4, -1.6],
    [frame(-25.2, 12.1, 0, 1, y), -6.6, 6.65, 3.6, 8],
    [frame(-25.42, 23.2, 0, 1, y), -4.6, 4.5, 2.6, 7.4],
  ].entries())
    quad4(out, 'stone', g.p(x0, -0.06 - i * 0.015, z1), g.p(x1, -0.06 - i * 0.015, z1), g.p(x1, -0.06 - i * 0.015, z0), g.p(x0, -0.06 - i * 0.015, z0), rgb('a59c86'));
}

/** The landing before the gate and the stairs down to the plaza. */
function approach(out, detail) {
  const [x, z, yaw] = GATE,
    g = frame(x, z, 0, 0, yaw),
    top = -4.3,
    at = (a, b) => { const p = g.p(a, 0, b); return [p[0], p[2]]; };
  const tread = ['stone', rgb('8a8878')];
  stones(out, g, [[1.7, 5.5], [12.9, 5.5], [12.9, -0.9], [1.7, -0.9]], { ...TONES, size: 0.95, y0: -8, y1: top, batter: [0.35, 0.35, 0.05, 0.05], skip: [3], cap: rgb('8f8c7f'), seed: 31 }, detail);
  if (!detail) return;
  box(out, tread, g, [1.7, -8, -6.2], [6.4, top, -0.9]);
  ramp(out, at(9.5, -0.9), at(9.5, -16.4), { half: 3.1, ya: top, yb: -7.35, count: 17, tread, low: -8, tones: TONES.tones, joint: TONES.joint, size: 1.05, flat: 0.52, curb: 0.06 }, detail);
  if (detail < 2) return;
  const rail = ['paint', rgb('26282a')],
    edge = [[12.8, 5.3], [12.8, -0.9], [12.8, -16.2]].map(([a, b], i) => g.p(a, i < 2 ? top : -7.3, b));
  for (const h of detail === 3 ? [0.95, 0.5] : [0.95]) bar(out, rail[0], edge.map((p) => [p[0], p[1] + h, p[2]]), 0.06, 0.06, rail[1], 0);
  if (detail === 3) for (let i = 0; i <= 11; i++) {
    const b = 5.3 - (21.5 * i) / 11,
      y = b > -0.9 ? top : top + ((b + 0.9) / 15.3) * 3;
    boxOn(out, rail, sideOf(g, 1), -b - 0.03, -b + 0.03, y, y + 0.95, 12.77, 12.83);
  }
}

/** The storehouse in the court. */
function store(out, detail) {
  const g = frame(-4.4, 23.7, 0, 0, rad(8.9)),
    S = sideOf(g, 0);
  storey(out, g, { walls: [2.35, 4.75], y0: DEEP, y1: 3.2, openings: [[win(0, 1, 1.4, 0.7, 4)], detail === 3 ? [...pair(-2, 1.4), ...pair(2, 1.4)] : [], [], [{ u: 0, y: -0.2, w: 1.8, h: 2.2, kind: 'door' }]] }, detail, st);
  gable(out, S, { half: 3.15, y0: 3.2, yR: 4.75, back: -5.3, wall: 4.75, over: 0.55, rear: true, base: 3, boardHeight: 0.2, pendant: 0.3, sag: 0.1, flare: 0.05, edge: 0.12 }, detail, { ...st, face: st.board, faceMean: WHITE });
}

function build(out, detail) {
  walls(out, detail);
  keep(out, detail);
  smallKeep(out, detail);
  kitchen(out, detail);
  galleries(out, detail);
  inui(out, detail);
  ninomon(out, detail);
  gate(out, detail);
  approach(out, detail);
  courtEdge(out, detail);
  if (detail) store(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles, ground: ['under', 'rows'] }), { over: ['stone', 'under', 'plaster', 'wood', 'copper', 'paint', 'tile', 'rows'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
