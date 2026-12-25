/**
 * Inuyama Castle, the keep over the Kiso River: a broad two-storey hall of white plaster over black
 * boards under one great hip-and-gable roof, a wave-shaped gable on its south and north slopes, and on
 * the ridge a small lookout with bell-shaped windows, an open balcony and dark timber eaves. A gabled
 * turret stands at the south-east corner, a one-storey annex at the north-west corner with its gable to the
 * west, and the entrance goes in through the field-stone base.
 *
 * Frame (footprint.json): the origin is the middle of the mapped keep, +Z faces the entrance front (south,
 * about 19 degrees toward the east) and +X runs along it. Published: base 5 m, keep 19 m, storeys of
 * 9 by 8 bays and 3 by 4 bays. The heights and sizes between were measured by fitting the cameras of two
 * photographs of the front and three distant ones (north, east, south-west) to the mapped plan. Y = 0 is the
 * landing before the entrance (`COURT`), some ten steps above the castle court; the site grade carries it
 * under the whole keep. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { balcony, box, boxOn, face, frame, gable, irimoya, opening, pick, quad4, rgb, sideOf, skirt, stones, storey, style, waveGable } from './keep.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  under: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 }, // ceilings over the open air, seen from below only
  boards: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.82 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.72 },
  rows: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.72 }, // the round tiles on it, hollow underneath
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
  cloth: { slot: 'door', graph: 'fabric_canvas', roughness: 0.9 },
};

const WHITE = rgb('efeee9'),
  BLACK = rgb('3a3531'),
  BATTEN = rgb('45403a'),
  TIMBER = rgb('594c40'),
  RAIL = rgb('857768'),
  DARK = rgb('1d1b1a'),
  STONES = [rgb('b39a7c'), rgb('a58a6d'), rgb('998b7b'), rgb('bfa78a'), rgb('8d8379')],
  JOINT = rgb('5d5045');
/** Weathered grey tiles, a little warm. */
const ROOF = {
  rowSlot: 'rows',
  tile: rgb('66655f'),
  rib: rgb('989690'),
  ridge: rgb('6b6963'),
  ridgeTop: rgb('8c8a83'),
  edge: rgb('45433f'),
  dot: rgb('9a9891'),
  fish: ['paint', rgb('6a6963')],
};
const st = style({
  ...ROOF,
  wall: ['plaster', WHITE],
  boards: ['boards', BLACK],
  batten: ['boards', BATTEN],
  bar: ['boards', rgb('2c2825')],
});
/** The lookout's eaves and gables are bare dark timber. */
const top = style({
  ...ROOF,
  wall: ['plaster', WHITE],
  fascia: ['wood', TIMBER],
  soffit: ['wood', rgb('4a3f36')],
  rafter: ['wood', rgb('5a4e43')],
  board: ['wood', rgb('423932')],
  boardUnder: ['wood', rgb('3a322c')],
  face: ['wood', rgb('37302a')],
  faceMean: rgb('4a4139'),
  pendant: ['wood', rgb('4c4239')],
  boards: ['wood', TIMBER],
});

const COURT = 0;
const WALLS = [8.3, 7.4],
  BASE = 5,
  LOOK = [3.13, 3.8]; // the lookout's walls
const f = frame(0, 0, COURT, 0);
/** The turret at the south-east corner, its gable to the front. */
const TX = [6.35, 10.8],
  TZ = 11.6,
  TB = 5.5;
const GATE = [0.55, 6.05]; // the entrance cut into the front of the base
/** The annex at the north-west corner: its west wall and its two long walls. */
const AX = -10.25,
  AZ = [-7.4, -2.5];

function base(out, detail) {
  const look = { tones: STONES, joint: JOINT, quoin: rgb('ab9a84'), size: 0.62, batter: 1.35, y0: -6.6, y1: BASE };
  const [X, Z] = WALLS;
  if (detail < 2) {
    stones(out, f, [[-X, Z], [X, Z], [X, -Z], [AX, -Z], [AX, AZ[1]], [-X, AZ[1]]], look, detail);
    face(out, ['paint', DARK], sideOf(f, 0), GATE[0], GATE[1], -1, 4.1, Z + 1.3);
  } else {
    // The front steps back at the gate, whose black wall stands under the hall's.
    const deep = Z - 2.2;
    stones(out, f, [[-X, Z], [GATE[0], Z], [GATE[0], deep], [GATE[1], deep], [GATE[1], Z], [X, Z], [X, -Z], [AX, -Z], [AX, AZ[1]], [-X, AZ[1]]], { ...look, skip: [2], seed: 3 }, detail);
    const F = sideOf(f, 0);
    const o = [GATE[0] - 0.05, GATE[1] + 0.05];
    face(out, ['boards', BLACK], F, o[0], o[1], 3.05, BASE + 0.1, Z - 0.02);
    quad4(out, 'boards', F.P(o[0], 3.05, deep), F.P(o[1], 3.05, deep), F.P(o[1], 3.05, Z - 0.02), F.P(o[0], 3.05, Z - 0.02), DARK);
    face(out, ['boards', rgb('2f2a26')], F, o[0], o[1], -1.6, 3.05, deep + 0.05);
    face(out, ['paint', DARK], F, 2.1, 4.6, 0, 2.6, deep + 0.09);
    for (const u of [1.0, 2.0, 4.7, 5.6]) boxOn(out, ['wood', TIMBER], F, u - 0.12, u + 0.12, 0, 3.05, deep + 0.05, deep + 0.25);
    for (const [a, b] of [[2.5, 3.4], [3.7, 4.6]]) {
      face(out, ['paint', DARK], F, a, b, 4.25, 4.85, Z + 0.03);
      if (detail === 3) for (let i = 0; i < 5; i++) face(out, ['boards', BATTEN], F, a + 0.09 + i * 0.18, a + 0.14 + i * 0.18, 4.25, 4.85, Z + 0.06);
    }
    // The small tiled roof over the way in, and its floor.
    const p = (u, y, d) => F.P(u, y, Z + d);
    quad4(out, 'tile', p(o[0], 3.45, 1.5), p(o[1], 3.45, 1.5), p(o[1], 4.1, 0), p(o[0], 4.1, 0), st.mean);
    quad4(out, 'tile', p(o[0], 3.3, 1.5), p(o[1], 3.3, 1.5), p(o[1], 3.45, 1.5), p(o[0], 3.45, 1.5), st.edge);
    quad4(out, 'wood', p(o[0], 3.3, 0), p(o[1], 3.3, 0), p(o[1], 3.3, 1.5), p(o[0], 3.3, 1.5), TIMBER);
    if (detail === 3) for (let i = 0; i < 12; i++) { const u = GATE[0] + 0.23 + i * 0.458; quad4(out, 'tile', p(u - 0.1, 3.5, 1.52), p(u + 0.1, 3.5, 1.52), p(u + 0.1, 4.15, 0), p(u - 0.1, 4.15, 0), st.rib); }
    box(out, ['stone', rgb('8f8270')], f, [GATE[0] - 0.1, -1.6, deep], [GATE[1] + 0.1, 0.02, Z + 1.6]);
  }
  const t = [TX[0] + 0.05, TX[1], WALLS[1] - 1, TZ];
  stones(out, f, [[t[0], t[3]], [t[1], t[3]], [t[1], t[2]], [t[0], t[2]]], { ...look, y1: TB, y0: -4, batter: 1.1, seed: 9 }, detail);
}

/** The visitors' canopy before the gate: arched canvas on thin posts. */
function canopy(out, detail) {
  const F = sideOf(f, 0),
    n = pick(detail, 2, 4, 6, 12),
    [a, b] = [-1.2, 3.8],
    [z0, z1] = [9.2, 15.4];
  const at = (i, d, h = 0) => { const s = (2 * i) / n - 1; return F.P((a + b) / 2 + (s * (b - a)) / 2, 2.35 + 1.15 * (1 - s * s) + h, d); };
  for (let i = 0; i < n; i++) {
    quad4(out, 'cloth', at(i, z1), at(i + 1, z1), at(i + 1, z0), at(i, z0), rgb('8a7a5f'));
    quad4(out, 'cloth', at(i, z0, -0.05), at(i + 1, z0, -0.05), at(i + 1, z1, -0.05), at(i, z1, -0.05), rgb('6f6250'));
    for (const d of [z0, z1]) if (detail > 1) quad4(out, 'paint', at(i, d + 0.02, -0.14), at(i + 1, d + 0.02, -0.14), at(i + 1, d + 0.02, 0.03), at(i, d + 0.02, 0.03), rgb('3b3a38'));
  }
  for (const u of [a + 0.05, b - 0.05]) for (const d of detail > 1 ? [z0 + 0.1, (z0 + z1) / 2, z1 - 0.1] : [z0 + 0.1, z1 - 0.1]) boxOn(out, ['paint', rgb('3b3a38')], F, u - 0.05, u + 0.05, -1.5, 2.35, d - 0.05, d + 0.05);
}

const bars = (u, y = 6.45, w = 1.4, h = 0.85) => ({ u, y, w, h, kind: 'bars', frame: ['boards', BATTEN], bars: 6 });
const shutter = (u, y, w, h, leaf = ['plaster', WHITE]) => ({ u, y, w, h, kind: 'shut', leaf, frame: ['boards', BLACK], frameWidth: 0.05 });
const dark = (u) => shutter(u, 9.84, 1.32, 0.62, ['boards', rgb('4a423b')]); // brown board shutters, half behind the roof below
const half = (u, y = 10.0) => ({ u, y, w: 1.42, h: 0.86, kind: 'half', frame: ['boards', BLACK], frameWidth: 0.07 });

function hall(out, detail) {
  // First storey: black boards to a third of its height, plaster above.
  storey(out, f, {
    walls: WALLS, y0: BASE - 0.05, y1: 9.35, skirtTop: 7.42,
    openings: [
      [bars(-5.6), bars(-1.2), bars(2.33)],
      [bars(-4.9), bars(-0.6), bars(3.6)],
      [shutter(-2.07, 6.4, 1.27, 0.74), shutter(3.07, 6.4, 1.27, 0.74)],
      [bars(0.4), bars(4.4)],
    ],
  }, detail, st);
  // The roof below the second storey stops at the annex on the north and west sides.
  const low = { yE: 9.02, yT: 9.82, lift: 0.28, sag: 0.12, under: 0.12 },
    [X, Z] = WALLS,
    c = (AZ[0] + AZ[1]) / 2;
  skirt(out, f, { ...low, eave: [9.95, 9.05], wall: WALLS, top: WALLS, sides: [0, 1] }, detail, st);
  skirt(out, f, { ...low, eave: [-8.4, 9.95, -9.05, 9.05], wall: [-X, X, -Z, Z], top: [-X, X, -Z, Z], sides: [2], open: 3 }, detail, st);
  skirt(out, f, { ...low, eave: [-9.95, 9.95, c, 9.05], wall: [-X, X, c, Z], top: [-X, X, c, Z], sides: [3], open: 2 }, detail, st);
  storey(out, f, {
    walls: WALLS, y0: 9.4, y1: 12,
    openings: [
      [half(-3.38), half(0.42), half(3.75)],
      [dark(-2.79), dark(4.6)],
      [dark(-5.2), dark(1.44), dark(6.95)],
      [dark(-1.9), dark(1.9)],
    ],
  }, detail, st);
  // The great roof, ridge from west to east, and what shows of the third storey over it.
  irimoya(out, f, { eave: [9.75, 8.85], wall: WALLS, yE: 11.6, yR: 16.8, gable: [5.5, 5.0], verge: 0.85, lift: 0.45, sag: 0.5, under: 0.16, ends: { beam: ['plaster', WHITE] }, ridge: { high: 0.46, fish: 0 } }, detail, st);
  // The dark window in each end gable.
  if (detail) for (const k of [1, 3]) {
    const F = sideOf(f, k);
    face(out, ['boards', rgb('2f2a27')], F, -1.05, 1.05, 13.75, 14.7, 5.54);
    if (detail > 1) for (const [a, b, c, d] of [[-1.13, 1.13, 14.7, 14.78], [-1.13, 1.13, 13.67, 13.75], [-1.13, -1.05, 13.67, 14.78], [1.05, 1.13, 13.67, 14.78], [-1.05, 1.05, 14.18, 14.24]]) boxOn(out, ['boards', BATTEN], F, a, b, c, d, 5.5, 5.58, true);
  }
  for (const k of [0, 2]) {
    const F = sideOf(f, k),
      s = k ? -1 : 1;
    waveGable(out, F, { u: 0.12 * s, half: 3.85, y0: 14.5, rise: 1.6, back: 2.7, wall: 5.35, over: 0.75, wallHalf: 2.4, base: 12.9, boardHeight: 0.5, tip: 0.12 }, detail, st);
    const w = { u: 0.12 * s, y: 14.12, w: 2.7, h: 1.08, kind: 'prop', bars: 11, reach: 0.5, open: 0.5 };
    if (detail > 0) face(out, ['paint', DARK], F, w.u - w.w / 2, w.u + w.w / 2, w.y, w.y + w.h, 5.38);
    if (detail > 1) {
      const m = pick(detail, 0, 0, 6, 12);
      for (let i = 0; i < m; i++) { const u = w.u - w.w / 2 + (w.w * (i + 0.5)) / m; face(out, ['boards', rgb('38322d')], F, u - 0.05, u + 0.05, w.y, w.y + w.h, 5.42); }
      for (const [a, b] of [[w.u - 1.42, w.u - 0.03], [w.u + 0.03, w.u + 1.42]]) {
        // Two board shutters, pushed out from below.
        const p = (u, y, d) => F.P(u, y, 5.36 + d);
        quad4(out, 'boards', p(a, 14.9, 0.62), p(b, 14.9, 0.62), p(b, 15.24, 0.04), p(a, 15.24, 0.04), BLACK);
        quad4(out, 'boards', p(a, 15.17, 0.04), p(b, 15.17, 0.04), p(b, 14.83, 0.62), p(a, 14.83, 0.62), DARK);
        quad4(out, 'boards', p(a, 14.83, 0.62), p(b, 14.83, 0.62), p(b, 14.9, 0.62), p(a, 14.9, 0.62), BLACK);
      }
      for (const u of [-1.5, 0, 1.5]) boxOn(out, ['plaster', WHITE], F, w.u + u - 0.09, w.u + u + 0.09, 13.0, 14.12, 5.35, 5.45);
    }
  }
}

/** The one-storey turret whose gable faces the visitor. */
function turret(out, detail) {
  const g = frame((TX[0] + TX[1]) / 2, 0, COURT, 0),
    h = (TX[1] - TX[0]) / 2,
    F = sideOf(g, 0);
  const rect = [-h, h, WALLS[1] - 0.5, TZ];
  storey(out, g, {
    walls: rect, y0: TB - 0.05, y1: 9.6, skirtTop: 8.3, lap: 0.5,
    openings: [[bars(0.75, 6.75, 1.25, 0.95), { u: -0.45, y: 8.36, w: 0.95, h: 0.62, kind: 'shut', frame: ['boards', BLACK], frameWidth: 0.07 }], [bars(-9.5, 6.75, 1.3, 0.95)]],
  }, detail, st);
  gable(out, F, { half: h + 0.98, y0: 9.45, yR: 11.55, back: WALLS[1] - 0.4, wall: TZ, over: 0.7, base: 9.3, boardHeight: 0.38, pendant: 0.75, sag: 0.4, flare: 0.2, rear: true }, detail, st);
  if (detail > 1) for (const s of [-1, 1]) boxOn(out, ['plaster', WHITE], F, Math.min(s * (h - 0.15), s * (h + 0.3)), Math.max(s * (h - 0.15), s * (h + 0.3)), 9.0, 9.45, TZ, TZ + 0.5, true);
  // The wall between the turret's sides and its roof.
  for (const s of [-1, 1]) {
    const S = sideOf(g, s > 0 ? 1 : 3),
      a = s > 0 ? -TZ : WALLS[1] - 0.5;
    face(out, st.wall, S, a, a + TZ - WALLS[1] + 0.5, 9.5, 9.75, h - 0.01);
  }
}

/** The one-storey annex at the north-west corner under a plain roof with its gable to the west. */
function annex(out, detail) {
  const c = (AZ[0] + AZ[1]) / 2,
    F = sideOf(f, 3),
    roof = { yE: 9.02, yT: 10.85, d: 4.15 };
  storey(out, f, { walls: [AX, -8, AZ[0], AZ[1]], y0: BASE - 0.05, y1: 9.6, skirtTop: 7.42, sides: [0, 2, 3], openings: [[], [], [], [shutter(-4.05, 6.1, 1.05, 0.8)]] }, detail, st);
  gable(out, F, { u: c, half: roof.d, y0: roof.yE, yR: roof.yT, back: 8.25, wall: -AX, over: 0.55, base: 9.0, boardHeight: 0.3, pendant: 0.6, sag: 0.1, flare: 0.05 }, detail, st);
  // The boarded ceiling of its eaves on both long sides.
  if (detail) for (const k of [0, 2]) {
    const S = sideOf(f, k),
      s = k ? -1 : 1, // the side's right is west on the north side
      at = (x, y, z) => S.P(s * x, y, s * z),
      w = s > 0 ? AZ[1] : AZ[0],
      e = c + s * (roof.d - 0.08),
      q = [at(AX - 0.45, 8.76, e), at(-8.25, 8.76, e), at(-8.25, 8.76, w), at(AX - 0.45, 8.76, w)];
    quad4(out, 'under', ...(s > 0 ? q : q.reverse()), rgb('d8d5cc'));
    // The tiles' edge along the eaves, and the wall that closes the eaves under the verge.
    const E = s * c + roof.d + 0.03;
    face(out, [st.tileSlot, st.edge], S, Math.min(s * (AX - 0.5), s * -8.35), Math.max(s * (AX - 0.5), s * -8.35), roof.yE - 0.26, roof.yE + 0.02, E);
    if (detail === 3) for (let i = 0; i < 6; i++) { const u = s * (-8.55 - i * 0.44); face(out, [st.rowSlot, st.dot], S, u - 0.11, u + 0.11, roof.yE - 0.13, roof.yE + 0.1, E + 0.02); }
    const d = 0.45 - AX,
      [i0, i1] = [F.P(w, 8.76, d), F.P(w, 9.62, d)],
      [o0, o1] = [F.P(e, 8.76, d), F.P(e, 9.02, d)];
    quad4(out, st.wall[0], ...(s > 0 ? [i0, o0, o1, i1] : [o0, i0, i1, o1]), st.wall[1]);
    const [b0, b1] = [F.P(w, 8.76, -AX), F.P(w, 9.62, -AX)];
    quad4(out, st.wall[0], ...(s > 0 ? [b0, i0, i1, b1] : [i0, b0, b1, i1]), st.wall[1]);
    if (detail === 3) for (let i = 0; i < 6; i++) { const x = -8.45 - i * 0.44; boxOn(out, st.wall, S, s * x - 0.09, s * x + 0.09, 8.6, 8.76, s * w, s * e - 0.06, true); }
  }
}

/** Boards that lean out over the base at a corner, where stones could be dropped: from the corner along both walls. */
function corner(out, s, x0, x1, z0, z1, detail) {
  if (!detail) return;
  const [b, t, e, o] = [BASE - 0.02, 7.72, 0.9, 0.12],
    P = (x, y, z) => f.p(s * x, y, -z),
    put = (look, ...q) => quad4(out, look[0], ...(s > 0 ? q.reverse() : q), look[1]);
  const north = (u, h, i = 0) => { const k = o + ((e - o) * (t - h)) / (t - b); return P(x0 + (x1 + k - x0) * u, h, z1 + k + i); },
    side = (u, h, i = 0) => { const k = o + ((e - o) * (t - h)) / (t - b); return P(x1 + k + i, h, z1 + k + (z0 - z1 - k) * u); };
  const worn = ['boards', rgb('463d38')];
  put(worn, north(0, b), north(1, b), north(1, t), north(0, t));
  put(worn, side(0, b), side(1, b), side(1, t), side(0, t));
  put(st.batten, north(0, t), north(1, t), P(x1, t, z1), P(x0, t, z1));
  put(st.batten, side(0, t), side(1, t), P(x1, t, z0), P(x1, t, z1));
  put(st.boards, P(x0, b, z1), north(0, b), north(0, t), P(x0, t, z1));
  put(st.boards, side(1, b), P(x1, b, z0), P(x1, t, z0), side(1, t));
  put(st.dark, P(x0, b, z1), P(x1, b, z1), north(1, b), north(0, b));
  put(st.dark, P(x1, b, z1), P(x1, b, z0), side(1, b), side(0, b));
  if (detail < 2) return;
  for (const [g, n] of [[north, Math.round((x1 - x0) / 0.75)], [side, Math.round((z1 - z0) / 0.75)]])
    for (let i = 0; i <= n; i++) { const u = Math.min(0.97, Math.max(0.03, i / n)); put(['boards', rgb('6a5e55')], g(u - 0.03, b, 0.04), g(u + 0.03, b, 0.04), g(u + 0.03, t, 0.04), g(u - 0.03, t, 0.04)); }
}

/**
 * The lookout: posts and rails with white between them over dark boards. Doors and bell windows look north
 * and south, the long sides are plain.
 */
function lookout(out, detail) {
  const [X, Z] = LOOK,
    [y0, y1] = [16.27, 19.95],
    SILL = 17.38;
  storey(out, f, { walls: LOOK, y0: 13.5, y1, openings: [] }, detail, top);
  balcony(out, f, { walls: LOOK, out: 1.27, y: y0, rail: 0.85, thick: 0.24, posts: 1.35, look: ['wood', RAIL], floor: ['wood', rgb('5b4e42')] }, detail, top);
  if (!detail) return;
  for (let k = 0; k < 4; k++) {
    const F = sideOf(f, k),
      [w, d] = k % 2 ? [Z, X] : [X, Z],
      P = ['wood', TIMBER];
    const gate = 0.92,
      ends = k % 2 === 0;
    face(out, ['boards', rgb('3f3832')], F, -w, w, y0, SILL, d + 0.03);
    if (ends) {
      // The doorway in the middle: open to the front, its leaves folded back, and closed to the north.
      face(out, k ? ['wood', rgb('7d6350')] : ['paint', DARK], F, -gate, gate, y0, 18.78, d + 0.05);
      if (k && detail === 3) for (const u of [-0.46, 0, 0.46]) face(out, ['wood', rgb('5f4a3b')], F, u - 0.025, u + 0.025, y0, 18.78, d + 0.07);
      if (k && detail === 3) for (const y of [17.2, 17.75]) face(out, ['wood', rgb('5f4a3b')], F, -gate, gate, y - 0.025, y + 0.025, d + 0.075);
    }
    const posts = ends ? [-w + 0.1, -1.07, 1.07, w - 0.1] : [-w + 0.1, -1.85, 0, 1.85, w - 0.1];
    if (detail > 1) {
      for (const u of posts) boxOn(out, P, F, u - 0.1, u + 0.1, 14.6, y1, d, d + 0.09);
      for (const [y, h] of [[18.42, 0.13], [SILL - 0.06, 0.12]])
        for (const [a, b] of ends ? [[-w, -gate - 0.1], [gate + 0.1, w]] : [[-w, w]]) boxOn(out, P, F, a, b, y, y + h, d, d + 0.08, true);
      if (ends) boxOn(out, P, F, -1.42, 1.42, 18.78, 18.95, d, d + 0.14, true);
      if (!k) for (const s of [-1, 1]) boxOn(out, ['wood', rgb('54402f')], F, Math.min(s * 0.98, s * 1.55), Math.max(s * 0.98, s * 1.55), y0 + 0.05, 18.75, d + 0.1, d + 0.18);
      // Curved struts carrying the balcony's corners.
      for (const s of [-1, 1]) {
        const u = s * (w - 0.12),
          a = [u - 0.1, u + 0.1];
        const pts = [[14.9, 0], [15.55, 0.35], [16.03, 1.05], [16.03, 0]];
        for (const [e, t] of [[a[0], -1], [a[1], 1]]) { const v = pts.map(([y, o]) => F.P(e, y, d + 0.05 + o)); quad4(out, 'wood', ...(t < 0 ? v.reverse() : v), rgb('3f362e')); }
        quad4(out, 'wood', F.P(a[0], 14.9, d + 0.05), F.P(a[1], 14.9, d + 0.05), F.P(a[1], 15.55, d + 0.4), F.P(a[0], 15.55, d + 0.4), rgb('3f362e'));
        quad4(out, 'wood', F.P(a[0], 15.55, d + 0.4), F.P(a[1], 15.55, d + 0.4), F.P(a[1], 16.03, d + 1.1), F.P(a[0], 16.03, d + 1.1), rgb('3f362e'));
      }
    }
    if (k % 2 === 0)
      for (const s of [-1, 1]) bellWindow(out, F, s * 2.2, d, detail);
  }
}
function bellWindow(out, F, u, d, detail) {
  if (detail === 1) return face(out, ['paint', rgb('55534f')], F, u - 0.42, u + 0.42, 17.5, 18.36, d + 0.05);
  opening(out, F, d, { u, y: 17.46, w: 0.98, h: 0.98, kind: 'kato', frame: ['boards', rgb('2a2623')], grid: ['boards', rgb('2a2623')], pane: ['plaster', rgb('b9b8b2')] }, detail, top);
}

function crown(out, detail) {
  // Its ridge runs north to south: the frame is turned so that local X does.
  const t = frame(0, 0, COURT, 1);
  irimoya(out, t, { eave: [LOOK[1] + 1.95, LOOK[0] + 1.95], wall: [LOOK[1], LOOK[0]], yE: 19.5, yR: 23.05, gable: [3.3, 2.75], verge: 0.55, lift: 0.62, sag: 0.42, under: 0.18, rafters: 0.36, ends: { lattice: ['wood', rgb('6d6256')], beam: ['wood', rgb('4c4239')], boardHeight: 0.34 }, ridge: { high: 0.45, fish: 1.3 } }, detail, top);
}

function build(out, detail) {
  base(out, detail);
  if (detail) canopy(out, detail);
  hall(out, detail);
  turret(out, detail);
  annex(out, detail);
  corner(out, 1, 6.1, 8.3, 5.4, 7.4, detail);
  corner(out, -1, 7.85, -AX, 5.2, 7.4, detail);
  lookout(out, detail);
  crown(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles, ground: ['under', 'rows'] }), { over: ['stone', 'under', 'plaster', 'boards', 'wood', 'paint', 'tile', 'rows'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
