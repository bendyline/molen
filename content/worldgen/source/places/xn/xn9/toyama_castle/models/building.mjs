/**
 * Toyama Castle, the city's history museum of 1954 in the shape of a keep: a white three-storey tower with a
 * brown balcony and waved gables, a long low wing along the moat, a two-storey wing behind it with a small
 * corner turret, and a gabled entrance block on the court. Tiles are almost black, the bases grey stone.
 *
 * Frame (footprint.json): the origin lies in the middle of the mapped building, +Z faces the court and the
 * entrance (about north), +X runs west. Y = 0 is the court; the moat before the south wall lies 3 to 4 m lower.
 * The mapped outline gives the eaves. Walls, roofs, gables and windows were measured by fitting the cameras of
 * six photographs (court, moat, air, north, two from the north-east) to it together. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { balcony, bar, box, boxOn, face, frame, gable, irimoya, opening, pent, pick, quad4, rgb, sideOf, skirt, steps, stones, storey, style, tint, waveGable, wing } from './keep.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  under: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 }, // ceilings over the open air, seen from below only
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.8 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.55 },
  rows: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.55 }, // the round tiles on it, hollow underneath
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const WHITE = rgb('f3f3f0'),
  DARK = rgb('1f2023'),
  BROWN = rgb('70493c'),
  STEEL = rgb('4b463f');
const st = style({
  rowSlot: 'rows',
  tile: rgb('2d2f34'),
  rib: rgb('4a4c53'),
  ridge: rgb('2a2c32'),
  ridgeTop: rgb('41444c'),
  edge: rgb('24262a'),
  dot: rgb('494c54'),
  wall: ['plaster', WHITE],
  fascia: ['plaster', rgb('eeeeea')],
  soffit: ['plaster', rgb('dcdcd7')],
  rafter: ['plaster', rgb('eeeeea')],
  board: ['plaster', rgb('f1f1ed')],
  boardUnder: ['under', rgb('d6d6d1')],
  face: ['plaster', rgb('e6e6e2')],
  pendant: ['plaster', rgb('f5f5f2')],
  dark: ['paint', DARK],
  bar: ['plaster', WHITE],
  wood: ['wood', BROWN],
  fish: ['paint', rgb('2b2d31')],
});
const EAVE = { edge: 0.13, band: 0.2, under: 0.1, lift: 0.32 };

const f = frame();
const STONE = 3.79;
/** The keep: its first and second storey, the lookout and their middles. */
const K1 = [-8.42, 6.93, -13.43, -2.51],
  K2 = [-7.13, 6.02, -12.42, -3.83],
  LOOK = [2.8, 2.86],
  CX = -0.56,
  CZ = -8.12;
const top = frame(CX, CZ);

function base(out, detail) {
  const look = { tones: [rgb('9a948b'), rgb('8c877e'), rgb('a8a197'), rgb('948c80'), rgb('a29b90'), rgb('87837d')], joint: rgb('4b473f'), quoin: rgb('aaa497'), size: 0.82, sweep: 1.2, rough: 0.5, y1: STONE };
  // On the court the stone is a plainer grey than over the moat.
  const court = { tones: [rgb('94918b'), rgb('88857f'), rgb('a09d96'), rgb('8e8a83'), rgb('9b978f'), rgb('827f7a')], joint: rgb('494642'), quoin: rgb('a5a19a') };
  // Under the keep and the wing by the moat; then under the wing on the court, which steps back at the entrance.
  stones(out, f, [[-25.65, -6.25], [-8.45, -6.25], [-8.45, -2.45], [6.97, -2.45], [6.97, -13.47], [-25.65, -13.47]], { ...look, y0: -5, batter: [0.8, 0.5, 0.8, 1.9, 3.9, 2.6] }, detail);
  stones(out, f, [[-0.2, 12.5], [26.22, 12.5], [26.22, 5.88], [6.26, 5.88], [6.26, -3], [-0.2, -3]], { ...look, ...court, y0: -2.2, batter: [1.55, 1.55, 1.4, 1.2, 0.2, 0.35], seed: 5 }, detail);
}

const win = (u, w, y = 5.24, h = 1.05, bars = 4) => ({ u, y, w, h, kind: 'bars', bars, thick: 0.05, barDepth: 0.05, deep: 0.3 });
/** Two groups of white bars with a wider one between. */
const wide = (u, w, y = 5.5, h = 1.08) => [win(u - w * 0.27, w * 0.46, y, h, 3), win(u + w * 0.27, w * 0.46, y, h, 3)];

function moatWing(out, detail) {
  // Two of the north windows are seen beside the storehouse; the two behind it follow the south side's.
  const small = (u, y) => win(u, 0.68, y, 0.98, 2);
  storey(out, f, { walls: [-25.61, -8, -13.43, -6.32], y0: STONE - 0.02, y1: 6.85, openings: [[-8.9, -12.92, -17.14, -21.2].map((u) => small(u, 5.36)), [], [13.03, 17.14, 21.2].map((u) => small(u, 5.24)), [win(-7.85, 1.4, 4.95, 0.97)]] }, detail, st);
  wing(out, f, { end: 3, to: -6.3, eave: [-26.95, 0, -14.75, -5], wall: [-25.61, -6.3, -13.43, -6.32], gable: -24.7, half: 2.35, yE: 7.1, yR: 10.6, verge: 0.6, sag: 0.24, ...EAVE, ends: { boardHeight: 0.34, pendant: 0.6 }, ridge: { high: 0.34 } }, detail, st);
}

function courtWing(out, detail) {
  const S = sideOf(f, 1);
  // The long storey on the stone, and its roof that runs on under the upper hall.
  storey(out, f, {
    walls: [0.11, 26.18, 5.92, 12.45], y0: STONE - 0.02, y1: 7.35, sides: [0, 1, 2],
    openings: [[7.21, 11.91, 16.61, 21.83].map((u) => win(u, 1.7)), [win(-9.2, 1.5)], [win(-11.7, 1.68, 5.26, 1.12), win(-16.37, 1.68, 5.26, 1.12), win(-21.7, 1.68, 5.26, 1.12)]],
  }, detail, st);
  skirt(out, f, { eave: [-1.34, 27.6, 4.45, 13.94], top: [3.4, 22.9, 9.17, 9.21], wall: [0.11, 26.18, 5.92, 12.45], yE: 7.6, yT: 10.55, sag: 0.16, ...EAVE }, detail, st);
  bar(out, 'tile', [f.p(5.7, 10.5, 9.19), f.p(18.5, 10.5, 9.19)], 0.4, 0.36, st.ridge);
  storey(out, f, { walls: [0.11, 6.24, -3, 6], y0: STONE - 0.02, y1: 7.4, sides: [1], openings: [[], [win(0.25, 1.6, 5.3, 0.95)]] }, detail, st);
  pent(out, S, { u0: -5.5, u1: 3.2, yE: 7.5, yT: 8.7, d0: 7.6, d1: 5.78, wall: 6.24, edge: 0.13, band: 0.2 }, detail, st);
  // The upper hall, its ridge running back to the keep.
  storey(out, f, {
    walls: [0.11, 5.78, -4.2, 12.45], y0: 7.9, y1: 11.05, sides: [0, 1, 3],
    openings: [wide(2.31, 2.1, 9.07, 1.36), [win(0.83, 1.64, 9.2, 0.85), win(-6.35, 1.7, 9.1, 0.88)], [win(10.3, 0.72, 9.25, 0.92, 2), win(4, 1.6, 9.2, 0.9)]],
  }, detail, st);
  const t = frame(0, 0, 0, 1);
  wing(out, t, { end: 3, to: 4.4, eave: [-13.93, 0, -1.37, 7.26], wall: [-12.45, 4.4, 0.11, 5.78], gable: -12.3, half: 2.7, yE: 11.2, yR: 14.3, verge: 0.62, sag: 0.3, ...EAVE, ends: { boardHeight: 0.36, pendant: 0.7 }, ridge: { high: 0.36 } }, detail, st);
}

/** The small upper storey at the west end of the wing. */
function turret(out, detail) {
  const g = frame(21.72, 9.21),
    o = (u) => ({ u, y: 9.05, w: 0.52, h: 0.88, kind: 'shut', leaf: ['plaster', rgb('cfcfc9')] });
  storey(out, g, { walls: [3.34, 2.15], y0: 8.2, y1: 10.95, openings: [[o(-1.48), o(1.49)], [], [o(-1.72), o(1.3)], []] }, detail, st);
  irimoya(out, g, { eave: [4.71, 3.52], wall: [3.34, 2.15], yE: 11.05, yR: 13.55, gable: [2.95, 1.85], verge: 0.45, sag: 0.32, ...EAVE, ends: { boardHeight: 0.26, pendant: 0.5 }, ridge: { high: 0.36, wide: 0.36, fish: 0 } }, detail, st);
}

function entrance(out, detail) {
  const F = sideOf(f, 0),
    E = sideOf(f, 3),
    [X0, X1, Z0, Z1] = [-9.2, 0.05, 3.6, 12.5];
  const [r0, r1, deep] = [-6.75, -0.2, 10.8]; // the recess with the doors
  const big = [[-5.32, 1.48, 5], [-2.62, 2.96, 11]].map(([u, w, bars]) => ({ ...win(u, w, 4.28, 1.36, bars), thick: 0.09, frame: st.wall, frameWidth: 0.16 }));
  storey(out, f, { walls: [X0, X1, Z0, Z1], y0: 2.9, y1: 6.35, sides: [0], openings: [big] }, detail, st);
  storey(out, f, { walls: [X0, X1, Z0, Z1], y0: -1, y1: 6.35, sides: [2, 3], openings: [[], [], [], [win(6.66, 1.4, 4.98, 0.9), win(10.32, 1.5, 4.98, 0.9), win(8.41, 2.8, 0.95, 1.65, 10)]] }, detail, st);
  face(out, st.wall, F, X0, r0, -1, 2.9, Z1);
  if (detail) {
    face(out, ['wood', STEEL], F, r0, r1, -0.6, 3.1, deep);
    quad4(out, 'plaster', F.P(r0, 2.9, deep), F.P(r1, 2.9, deep), F.P(r1, 2.9, Z1), F.P(r0, 2.9, Z1), rgb('b9b7b0'));
    quad4(out, 'plaster', F.P(r0, -0.6, Z1), F.P(r0, -0.6, deep), F.P(r0, 2.9, deep), F.P(r0, 2.9, Z1), rgb('dadad5'));
  } else face(out, ['wood', STEEL], F, r0, r1, -0.6, 3.1, Z1 + 0.02);
  if (detail > 1) {
    const post = ['wood', rgb('5d5750')];
    for (const u of [r0 + 0.15, -5.6, -4.3, -1.5, r1 - 0.2]) boxOn(out, post, F, u - 0.13, u + 0.13, -0.6, 2.7, deep, deep + 0.3);
    boxOn(out, post, F, r0, r1, 2.5, 2.9, deep + 0.05, Z1 + 0.1, true);
    for (const u of [r0 + 0.12, -4.3, r1 - 0.12]) boxOn(out, post, F, u - 0.12, u + 0.12, -0.6, 2.6, Z1 - 0.2, Z1 + 0.05);
    face(out, ['paint', DARK], F, -4.1, -1.7, 0, 2.35, deep + 0.05);
    face(out, ['paint', DARK], F, -5.4, -4.5, 0.05, 2.2, deep + 0.05);
    boxOn(out, ['wood', rgb('77706a')], F, -2.94, -2.86, 0, 2.35, deep + 0.05, deep + 0.12);
    // A notice on the wall under a small tiled hood.
    pent(out, F, { u0: -8.1, u1: -6.8, yE: 2.28, yT: 2.55, d0: Z1 + 0.42, d1: Z1, edge: 0.07, band: 0.07, rafters: 0 }, detail, st);
    face(out, ['paint', rgb('c9b9a0')], F, -7.8, -7.25, 0.95, 1.65, Z1 + 0.03);
    const step = ['stone', rgb('b3ada3')];
    box(out, step, f, [r0 + 0.3, -1, deep], [r1, 0.12, Z1 + 1], false);
    steps(out, step, F, r0 + 0.3, r1, Z1 + 1, 0.12, Z1 + 1.35, 0, 1, detail, { foot: 0.6 });
    // The long low window on the court's side, under its own roof.
    boxOn(out, st.wall, E, 6.78, 6.93, 0.75, 2.7, -X0, -X0 + 0.16, true);
    boxOn(out, st.wall, E, 9.89, 10.04, 0.75, 2.7, -X0, -X0 + 0.16, true);
  }
  // Its ground floor stands on a low plinth.
  if (detail) boxOn(out, ['stone', rgb('77726a')], E, Z0, Z1, -1, 0.42, -X0, -X0 + 0.08);
  pent(out, F, { u0: -7.55, u1: -0.08, yE: 3.05, yT: 4.0, d0: Z1 + 1.55, d1: Z1, edge: 0.12, band: 0.18, sag: 0.3 }, detail, st);
  pent(out, E, { u0: 5.97, u1: 10.71, yE: 2.82, yT: 3.4, d0: -X0 + 1, d1: -X0, edge: 0.1, band: 0.12 }, detail, st);
  wing(out, f, { end: 3, to: 0.3, eave: [-10.68, 0, 2.15, 14.02], wall: [X0, 0.3, Z0, Z1], gable: -9.0, half: 3.5, yE: 6.62, yR: 10.3, verge: 0.65, sag: 0.3, ...EAVE, ends: { boardHeight: 0.4, pendant: 0.85 }, ridge: { high: 0.34 } }, detail, st);
}

function keep(out, detail) {
  storey(out, f, {
    walls: K1, y0: STONE - 0.02, y1: 8.05,
    openings: [[...wide(4.3, 1.6, 5.5)], [...wide(6.2, 2.1), ...wide(10.15, 2.1)], [...wide(-3.47, 2.07), ...wide(0.43, 2.07), ...wide(4.2, 2.07)], [...wide(-4.6, 1.8)]],
  }, detail, st);
  if (detail) {
    // The stone-dropping chute: the south-west corner leans out over the base.
    const [y0, y1] = [4.7, 8.05],
      A = [K1[1], K1[2]],
      o = 0.55;
    const p = (x, y, z) => f.p(x, y, z);
    quad4(out, 'plaster', p(A[0] + o, y0, A[1] - o), p(4.75, y0, A[1] - o), p(4.75, y1, A[1]), p(A[0], y1, A[1]), WHITE);
    quad4(out, 'plaster', p(A[0] + o, y0, -11.85), p(A[0] + o, y0, A[1] - o), p(A[0], y1, A[1]), p(A[0], y1, -11.85), WHITE);
    quad4(out, 'plaster', p(4.75, y0, A[1] - o), p(4.75, y0, A[1]), p(4.75, y1, A[1]), p(4.75, y1, A[1] - 0.01), rgb('d8d8d3'));
    quad4(out, 'plaster', p(A[0], y0, -11.85), p(A[0] + o, y0, -11.85), p(A[0] + 0.01, y1, -11.85), p(A[0], y1, -11.85), rgb('d8d8d3'));
    quad4(out, 'under', p(4.75, y0, A[1] - o), p(A[0] + o, y0, A[1] - o), p(A[0] + o, y0, A[1]), p(4.75, y0, A[1]), rgb('8f8f8b'));
    quad4(out, 'under', p(A[0], y0, A[1]), p(A[0] + o, y0, A[1]), p(A[0] + o, y0, -11.85), p(A[0], y0, -11.85), rgb('8f8f8b'));
  }
  skirt(out, f, { eave: [K1[0] - 1.28, K1[1] + 1.28, K1[2] - 1.28, K1[3] + 1.28], wall: K1, top: K2, yE: 8.25, yT: 9.5, sag: 0.18, ...EAVE }, detail, st);
  // The small gable on it, over the moat.
  gable(out, sideOf(f, 2), { u: -3.5, half: 3.45, y0: 8.75, yR: 11.4, back: 12.3, wall: 12.75, over: 0.5, base: 8.6, boardHeight: 0.36, pendant: 0.65, sag: 0.34, flare: 0.14 }, detail, st);
  storey(out, f, {
    walls: K2, y0: 9.2, y1: 12,
    openings: [[win(-4.27, 1.32, 10.47, 0.8)], [...wide(6.45, 1.67, 10.05, 0.9), ...wide(10.07, 1.67, 10.05, 0.9)], [...wide(0.34, 1.7, 9.95, 1.02), ...wide(4.2, 1.7, 9.95, 1.02)], [win(-6.23, 1.6, 9.6, 1.04, 5)]],
  }, detail, st);
  irimoya(out, top, { eave: [6.58 + 1.43, 4.3 + 1.43], wall: [6.58, 4.3], yE: 12.0, yR: 15.85, gable: [5.7, 3.85], verge: 0.65, sag: 0.22, ...EAVE, ends: { boardHeight: 0.42, pendant: 0.8 }, ridge: { high: 0.4, wide: 0.42, fish: 0 } }, detail, st);
  if (detail === 3) for (const k of [1, 3]) for (const u of [-0.28, 0.28]) face(out, st.dark, sideOf(top, k), u - 0.14, u + 0.14, 13.35, 13.85, 5.73);
  // Waved gables before the foot of the lookout, on the court's and the moat's side.
  for (const k of [0, 2]) {
    const F = sideOf(top, k);
    waveGable(out, F, { half: 3.4, y0: 13.5, rise: 1.62, back: 2.7, wall: 4.05, over: 0.8, wallHalf: 2.1, base: 12.9, boardHeight: 0.42, tip: 0.1 }, detail, st);
    if (detail) face(out, st.dark, F, -0.95, 0.95, 13.15, 13.82, 4.08);
    if (detail > 1) for (let i = 0; i <= 8; i++) { const u = -0.95 + i * 0.2375; face(out, st.wall, F, u - (i === 4 ? 0.16 : 0.06), u + (i === 4 ? 0.16 : 0.06), 13.15, 13.82, 4.12); }
  }
}

function lookout(out, detail) {
  const [X, Z] = LOOK,
    y = 15.53;
  storey(out, top, { walls: LOOK, y0: 12.6, y1: 18.95, openings: [] }, detail, st);
  balcony(out, top, { walls: LOOK, out: 1.11, y, rail: 0.92, thick: 0.24, posts: 1.15, look: ['wood', BROWN], floor: ['plaster', rgb('cfcbc3')] }, detail, st);
  if (detail) for (let k = 0; k < 4; k++) {
    const F = sideOf(top, k),
      [w, d] = k % 2 ? [Z, X] : [X, Z];
    // The brown board below the rail, the doors, and round-headed barred windows.
    boxOn(out, ['wood', BROWN], F, -w - 1.08, w + 1.08, y + 0.02, y + 0.3, d + 0.98, d + 1.06, true);
    face(out, ['wood', rgb('6d4a37')], F, -0.75, 0.75, y, 17.93, d + 0.04);
    if (detail > 1) {
      boxOn(out, ['wood', rgb('54382b')], F, -0.04, 0.04, y, 17.93, d + 0.04, d + 0.09);
      for (const s of [-1, 1]) boxOn(out, st.wall, F, s * 0.86 - 0.11, s * 0.86 + 0.11, y, 18.05, d, d + 0.1);
      boxOn(out, st.wall, F, -w, w, 18.05, 18.2, d, d + 0.1, true);
      for (const e of [-w + 0.12, w - 0.12]) boxOn(out, st.wall, F, e - 0.12, e + 0.12, y, 18.8, d, d + 0.08);
    }
    for (const s of [-1, 1]) {
      const n = pick(detail, 0, 4, 6, 10),
        u = s * 1.82,
        arc = Array.from({ length: n + 1 }, (_, i) => { const a = (Math.PI * i) / n; return [u + 0.47 * Math.cos(a), 17.12 + 0.47 * Math.sin(a)]; });
      const e = d + 0.04;
      face(out, st.dark, F, u - 0.47, u + 0.47, 16.5, 17.12, e);
      for (let i = 0; i < n; i++) quad4(out, 'paint', F.P(u, 17.12, e), F.P(arc[i][0], arc[i][1], e), F.P(arc[i + 1][0], arc[i + 1][1], e), F.P(u, 17.12, e), DARK);
      if (detail > 1) for (const g of detail === 3 ? [-0.3, -0.15, 0, 0.15, 0.3] : [-0.2, 0.05, 0.3]) face(out, st.bar, F, u + g - 0.025, u + g + 0.025, 16.5, 17.12 + Math.sqrt(0.2209 - g * g) - 0.02, e + 0.04);
    }
    if (detail < 3) continue;
    // The safety net's thin frame, leaning out from the rail to the eaves.
    const wire = ['paint', rgb('8b8985')],
      a = d + 1.15,
      b = d + 1.6;
    const at = (u, t) => F.P(u * (1 + 0.14 * t), y + 0.2 + 3 * t, a + (b - a) * t);
    const m = Math.round((w + 1.15) / 0.62);
    for (let i = 0; i <= m; i++) { const u = (w + 1.15) * ((2 * i) / m - 1); bar(out, wire[0], [at(u, 0), at(u, 1)], 0.03, 0.03, wire[1], 0); }
    for (const t of [0.45, 0.75]) bar(out, wire[0], [at(-w - 1.15, t), at(w + 1.15, t)], 0.03, 0.03, wire[1], 0);
  }
  const t = frame(CX, CZ, 0, 1);
  irimoya(out, t, { eave: [Z + 1.78, X + 1.78], wall: [Z, X], yE: 18.85, yR: 22.0, gable: [2.5, 2.85], verge: 0.45, sag: 0.34, ...EAVE, lift: 0.4, ends: { boardHeight: 0.36, pendant: 0.75 }, ridge: { high: 0.36, wide: 0.36, fish: 1.05 } }, detail, st);
  if (detail > 1) boxOn(out, ['paint', rgb('bfc3c6')], sideOf(top, 0), -0.03, 0.03, 22, 25.3, -0.5, -0.44);
}

function build(out, detail) {
  base(out, detail);
  moatWing(out, detail);
  courtWing(out, detail);
  turret(out, detail);
  entrance(out, detail);
  keep(out, detail);
  lookout(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles, ground: ['under', 'rows'] }), { over: ['stone', 'under', 'plaster', 'wood', 'paint', 'tile', 'rows'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
