/**
 * Bitchu Matsuyama Castle, the keep on the ridge of Mount Gagyu: a small two-storey keep of white plaster over
 * black boards with a wave-gabled lattice bay, side wings and hipped lean-to roofs, on a base of tan rubble; the
 * two-storey turret behind it; and below, on high stone walls, the two gate turrets with the gate, the stairs
 * and white loopholed walls.
 *
 * Frame (footprint.json): the origin lies in the mapped keep, +Z faces the main court (south-south-west), +X
 * east-south-east. Y = 0 is that court; the keep's base ends 6.9 m above it and the outer court before the
 * stairs lies 4.1 m below it. The mapped outlines give the plan. Heights, roofs and openings were measured by
 * fitting the cameras of five photographs to it together.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { bar, box, boxOn, chute, disc, dobei, face, frame, gable, grain, irimoya, opening, pent, pick, pierced, quad4, rgb, shachi, sideOf, skirt, steps, stones, storey, style, waveGable } from './keep.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  under: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 }, // ceilings over the open air, seen from below only
  boards: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.6 },
  rows: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.6 }, // the round tiles on it, hollow underneath
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const WHITE = rgb('f2efe6'),
  BLACK = ['boards', rgb('201e1d')],
  BROWN = ['boards', rgb('43302a')],
  RED = ['boards', rgb('4c3529')],
  RUST = ['boards', rgb('6b452e')],
  GREY = ['boards', rgb('6f6860')],
  LEAF = ['plaster', rgb('e6e2d8')];
/** The keep: black boards, black eaves boards, white lattices. */
const st = style({
  rowSlot: 'rows',
  tile: rgb('55585a'),
  rib: rgb('868a8b'),
  ridge: rgb('4a4d4f'),
  ridgeTop: rgb('7b7f80'),
  edge: rgb('3d4143'),
  dot: rgb('7f8384'),
  wall: ['plaster', WHITE],
  fascia: BLACK,
  sheetEnd: rgb('d8d5cc'),
  soffit: ['plaster', rgb('dcd7cb')],
  rafter: ['plaster', rgb('ece8dd')],
  board: ['plaster', rgb('f1eee5')],
  boardUnder: ['under', rgb('d2cec3')],
  face: ['plaster', rgb('efece3')],
  pendant: BLACK,
  boards: BLACK,
  batten: ['boards', rgb('2c2927')],
  dark: ['paint', rgb('1a1918')],
  bar: ['plaster', rgb('f0ede4')],
  wood: BLACK,
  fish: ['tile', rgb('4c5051')],
});
/** The gate turrets and the turret behind the keep, with brown boards. */
const low = { ...st, boards: BROWN, batten: ['boards', rgb('392824')], fascia: ['boards', rgb('241f1d')] },
  rear = { ...st, boards: RED, batten: ['boards', rgb('37271f')], bar: ['plaster', rgb('b9b4a8')], fascia: ['boards', rgb('2a2320')] },
  rust = { ...rear, boards: RUST, batten: ['boards', rgb('4a3326')] },
  boss = { ...st, dark: ['plaster', WHITE] }; // the white boss in the middle of the black gable carving
const TAN = [rgb('a98b64'), rgb('b2966d'), rgb('998059'), rgb('a17e54'), rgb('8e7e65'), rgb('b99f77'), rgb('9d8a6d')],
  ROUGH = [rgb('a89778'), rgb('b29d78'), rgb('90806a'), rgb('857466'), rgb('9f8763'), rgb('7d7168'), rgb('a59a84')],
  ASHLAR = [rgb('918c7f'), rgb('9b9686'), rgb('86837a'), rgb('a19a88'), rgb('979079')],
  JOINT = rgb('50463a');

const rad = (deg) => (deg * Math.PI) / 180,
  f = frame(),
  KX = 2.05; // the middle of the keep
/** Mapped and fitted places of the turrets. */
const NIJU = [-4.03, -32.47, rad(-16.1)],
  FIVE = [-10.33, 41.77, rad(11.5)],
  SIX = [0.85, 41.91, rad(11.5)];
const eave = (detail) => ({ edge: 0.13, band: 0.2, under: 0.12, lift: 0.32, rafters: detail === 3 ? 1.05 : 0, gap: 0.46, gap2: 1.5, cuts: { 1: 3, 2: 4, 3: 8 } });
const small = (detail) => ({ ...eave(detail), lift: 0.3, cuts: { 1: 3, 2: 4, 3: 6 } });
const WIDE = { reveal: ['plaster', WHITE], thick: 0.05 };
const win = (u, w, y, h, bars = 5, look = {}) => ({ u, y, w, h, kind: 'bars', bars, thick: 0.055, barDepth: 0.05, deep: 0.22, ...look });

/** The white hip rafters that stick out under the corners of the eaves. */
function tips(out, g, [x0, x1, z0, z1], [a0, a1, b0, b1], yE, lift, corners, detail) {
  if (detail < 2) return;
  for (const [i, k] of corners) {
    const [ex, ez, wx, wz] = [i ? x1 : x0, k ? z1 : z0, i ? a1 : a0, k ? b1 : b0];
    bar(out, 'plaster', [g.p(wx, yE - 0.34, wz), g.p(ex + (i ? 0.02 : -0.02), yE + lift - 0.36, ez + (k ? 0.02 : -0.02))], 0.2, 0.02, rgb('f1eee5'), 0.22);
  }
}
const ALL = [[0, 0], [0, 1], [1, 0], [1, 1]];

/** A plastered box window that stands out from a wall under its own little tiled roof. */
function boxWindow(out, F, [u0, u1], [y0, y1], d, reach, detail, { bars = 0, roof = null, look = st } = {}) {
  if (!detail) return;
  const D = d + reach,
    w = look.wall,
    o = { u: (u0 + u1) / 2, y: y0 + 0.13, w: u1 - u0 - 0.2, h: y1 - y0 - 0.2, kind: 'bars', bars, thick: 0.05, barDepth: 0.05, deep: 0.2 };
  pierced(out, w, F, u0, u1, y0, y1, D, bars && detail === 3 ? [o] : []);
  if (bars) opening(out, F, D, o, detail, look);
  for (const s of [0, 1]) {
    const u = s ? u1 : u0,
      side = { P: (a, y, e = 0) => F.P(u + (s ? e : -e), y, s ? D - a : d + a) };
    face(out, w, side, 0, reach, y0, y1, 0);
    if (detail === 3) for (const t of [0.16, 0.56]) face(out, look.dark, side, reach * t, reach * (t + 0.26), y0 + 0.13, y1 - 0.1, 0.012);
  }
  quad4(out, w[0], F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y0, D), F.P(u0, y0, D), rgb('cfcabf'));
  if (detail > 1) boxOn(out, w, F, u0 - 0.05, u1 + 0.05, y0 - 0.08, y0 + 0.05, D - 0.02, D + 0.06, true);
  const [a, b] = roof ?? [u0 - 0.22, u1 + 0.22];
  pent(out, F, { u0: a, u1: b, yE: y1 + 0.08, yT: y1 + 0.42, d0: D + 0.24, d1: d, wall: D, edge: 0.09, band: 0.07, rafters: 0, gap: 0.42 }, detail, { ...look, fascia: look.wall });
}

/** Round and square loopholes in a plaster wall, seen from outside: `list` holds [u, round]. */
function ports(out, F, list, y, d, detail) {
  if (detail < 2) return;
  for (const [u, round] of list) {
    if (round) {
      disc(out, ['plaster', rgb('cbc6b9')], F, u, y, 0.2, d + 0.02, detail === 3 ? 12 : 8);
      disc(out, st.dark, F, u - 0.03, y - 0.02, 0.09, d + 0.035, 8);
    } else {
      face(out, ['plaster', rgb('cbc6b9')], F, u - 0.15, u + 0.15, y - 0.24, y + 0.24, d + 0.02);
      face(out, st.dark, F, u - 0.08, u + 0.06, y - 0.2, y + 0.1, d + 0.035);
    }
  }
}
/** A loopholed wall from a to b with its outer face to the viewer's side; holes at shares of its length. */
function wall(out, a, b, y0, h, detail, { y1 = y0, holes = [], foot = 0.3 } = {}) {
  dobei(out, f, a, b, y0, h, detail, st, { holes: 0, foot, y1, thick: 0.34 });
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    F = { P: (u, y, d = 0) => [a[0] + t[0] * u - t[1] * d, y + ((y1 - y0) * u) / L, a[1] + t[1] * u + t[0] * d], k: 0 };
  ports(out, F, holes.map(([s, round]) => [s * L, round]), y0 + h * 0.5, 0.17, detail);
}

/** A stone-dropping skirt of boards round the corner (x, z) of a frame, looking to +X and +Z. */
function cornerSkirt(out, g, [x, z], [a, b], [y0, y1], reach, look, detail) {
  if (!detail) return;
  const p = (u, y, v) => g.p(x + u, y, z + v),
    [slot, color] = look,
    dark = rgb('2b2724');
  quad4(out, slot, p(-a, y0, reach), p(reach, y0, reach), p(0.05, y1, 0.05), p(-a, y1, 0.05), color);
  quad4(out, slot, p(reach, y0, reach), p(reach, y0, -b), p(0.05, y1, -b), p(0.05, y1, 0.05), color);
  quad4(out, slot, p(-a, y0, 0), p(-a, y0, reach), p(-a, y1, 0.05), p(-a, y1, 0), color);
  quad4(out, slot, p(reach, y0, -b), p(0, y0, -b), p(0, y1, -b), p(0.05, y1, -b), color);
  quad4(out, slot, p(-a, y0, 0), p(reach, y0, 0), p(reach, y0, reach), p(-a, y0, reach), dark);
  quad4(out, slot, p(0, y0, -b), p(reach, y0, -b), p(reach, y0, 0), p(0, y0, 0), dark);
  if (detail < 2) return;
  const n = pick(detail, 0, 0, 5, 12);
  for (const s of [0, 1])
    for (let i = 0; i <= n; i++) {
      const l = s ? b : a,
        t = i / n,
        w = 0.035,
        [c0, c1] = [reach - 0.05 - t * (l + reach - 0.1), -t * (l - 0.05)], // spread toward the corner's foot
        q = (e, y, o, c) => (s ? p(o, y, c - e) : p(c + e, y, o));
      quad4(out, slot, q(-w, y0, reach + 0.03, c0), q(w, y0, reach + 0.03, c0), q(w, y1, 0.09, c1), q(-w, y1, 0.09, c1), i % 2 ? rgb('544d46') : rgb('8a8279'));
    }
}

/** The first storey, its bay, the side wings and the first roof. */
function keepLow(out, detail) {
  const W = [KX - 5.08, KX + 5.08, -10.4, 3.37],
    E = [KX - 6.36, KX + 6.36, -11.4, 4.38],
    [F, R, B, L] = [0, 1, 2, 3].map((k) => sideOf(f, k));
  const pair = (u) => [win(u - 0.5, 0.62, 8.06, 1.38, 4), win(u + 0.42, 0.86, 8.06, 1.38, 4)];
  storey(out, f, { walls: W, y0: 6.85, y1: 10.25, skirtTop: 8, battens: 0.5, lap: 0, openings: [detail > 1 ? [...pair(-2), ...pair(6.08)] : [win(-2, 1.6, 8.06, 1.38), win(6.08, 1.6, 8.06, 1.38)], [], [win(-4.6, 1.5, 8.06, 1.2), win(2.2, 1.5, 8.06, 1.2)], []] }, detail, st);
  if (detail) {
    // Black boards rise beside the bay and up to the eaves on the two side walls.
    boxOn(out, BLACK, F, -1.1, KX - 2.3, 7.9, 9.48, 3.3, 3.46);
    boxOn(out, BLACK, F, KX + 2.3, 5.18, 7.9, 9.48, 3.3, 3.46);
    boxOn(out, BLACK, L, -10.45, 3.44, 7.9, 9.88, 5.08 - KX - 0.06, 5.08 - KX + 0.09);
    boxOn(out, BLACK, R, -3.44, 10.45, 7.9, 9.88, KX + 5, KX + 5.17);
  }
  if (detail === 3) for (const u of [-2.02, 6.06]) for (const c of [-0.48, 0.44]) boxOn(out, st.wall, F, u + c - 0.42, u + c + 0.42, 8.98, 9.1, 3.24, 3.35, true);
  // The bay with its broad white lattice, hung out over the stone.
  const bay = [KX - 2.27, KX + 2.27, 3.3, 4.5];
  storey(out, f, { walls: bay, y0: 6.86, y1: 10.75, skirtTop: 7.84, battens: 0.4, lap: 0, sides: [0, 1, 3], openings: [[win(1, 1.74, 7.98, 1.3, 9), win(3.04, 1.7, 7.98, 1.3, 9)], [win(-3.95, 0.62, 7.98, 1.3, 3)], [], [win(3.95, 0.62, 7.98, 1.3, 3)]] }, detail, st);
  if (detail) quad4(out, 'boards', f.p(bay[0] - 0.09, 6.86, 3.3), f.p(bay[1] + 0.09, 6.86, 3.3), f.p(bay[1] + 0.09, 6.86, 4.59), f.p(bay[0] - 0.09, 6.86, 4.59), rgb('141312'));
  if (detail > 1) {
    for (const [y, h] of [[9.36, 0.1], [9.84, 0.1], [10.46, 0.12]]) boxOn(out, st.wall, F, bay[0] + 0.3, bay[1] - 0.3, y, y + h, 4.5, 4.55, true);
    boxOn(out, st.wall, F, KX - 0.07, KX + 0.07, 9.94, 11.2, 4.5, 4.54, true);
  }
  waveGable(out, F, { u: KX, half: 3.25, y0: 10.86, rise: 1.2, back: 1.5, wall: 4.5, over: 0.56, wallHalf: 2.27, base: 10.7, boardHeight: 0.4, pendant: 0.62, full: 0.8, tip: 0.12 }, detail, st);
  if (detail > 1) disc(out, ['plaster', WHITE], F, KX, 11.33, 0.1, 5.03, 8);
  skirt(out, f, { eave: E, wall: W, top: [KX - 3.2, KX + 3.2, -8.3, 1.5], yE: 10.35, yT: 12.3, sag: 0.16, ...eave(detail), rows: { 2: 1, 3: 2 } }, detail, st);
  tips(out, f, E, W, 10.35, 0.32, ALL, detail);
  // The gables of the first roof, east and west.
  const side = { half: 2.35, y0: 11.12, yR: 13.35, over: 0.45, boardHeight: 0.34, pendant: 0.62, sag: 0.3, base: 10.9, gap: 0.44 };
  gable(out, L, { u: -3.45, back: 1, wall: 2.95, ...side }, detail, boss);
  gable(out, R, { u: 3.45, back: 5.1, wall: 7.05, ...side }, detail, boss);
  if (detail > 1) {
    shachi(out, f.p(-2.6, 13.75, -3.45), [1, 0], 0.52, detail, st.fish);
    shachi(out, f.p(6.7, 13.75, -3.45), [-1, 0], 0.52, detail, st.fish);
  }
}

/** The lean-to wings: the entrance on the west, a closed one on the east and a low room behind. */
function wings(out, detail) {
  const [F, , , L] = [0, 1, 2, 3].map((k) => sideOf(f, k));
  // West: the way in.
  const W = [-6.36, -3, -6.6, 3.13],
    E = [-7.47, -3, -7.54, 4.2];
  storey(out, f, { walls: W, y0: 2.6, y1: 7.64, skirtTop: 6.06, battens: 0.42, lap: 0, sides: [0], openings: [[{ u: -4.4, y: 4.2, w: 1.02, h: 2.06, kind: 'door', leaf: st.dark, deep: 0.5, reveal: ['plaster', rgb('d9d4c7')] }]] }, detail, st);
  if (detail) face(out, st.dark, F, -4.9, -3.9, 4.2, 6.24, detail === 3 ? 2.75 : 3.25);
  storey(out, f, { walls: W, y0: 2.6, y1: 7.64, skirtTop: 6.68, battens: 0.42, lap: 0, sides: [2, 3], openings: [[], [], [], [{ u: 2.05, y: 5.32, w: 1.5, h: 0.82, kind: 'shut', leaf: LEAF, deep: 0.02 }]] }, detail, st);
  for (const [a, b] of [[-1.98, -0.08], [-5.58, -3.7]]) boxWindow(out, L, [a, b], [5.8, 7], 6.36, 0.5, detail, { roof: a > -3 ? [-3.4, 1.3] : [-7.1, -3.4] });
  if (detail) chute(out, L, -6.4, -4.1, 4.45, 5.8, 6.45, 0.62, BLACK, detail, { ...st, dark: BLACK });
  skirt(out, f, { eave: E, wall: W, top: [-3, -3, -3.2, -0.14], yE: 7.74, yT: 9.97, sag: 0.08, ...small(detail), rows: { 3: 1 }, sides: [2, 3, 0], open: 1 }, detail, st);
  tips(out, f, E, W, 7.74, 0.3, [[0, 0], [0, 1]], detail);
  if (detail > 1) steps(out, BLACK, F, -5.05, -3.72, 3.2, 4.2, 3.95, 3.6, 3, detail, { foot: 0.6 });
  // East.
  const We = [7, 10.09, -8.1, 1.59],
    Ee = [7, 11.08, -9.2, 2.83];
  storey(out, f, { walls: We, y0: 6.82, y1: 8.86, skirtTop: 8.58, battens: 0.42, lap: 0, sides: [0], openings: [[win(9, 1.4, 8.06, 0.84, 5)]] }, detail, { ...st, boards: BLACK });
  storey(out, f, { walls: We, y0: 6.82, y1: 8.86, skirtTop: 8, battens: 0.42, lap: 0, sides: [1, 2], openings: [[], [win(1.2, 1.5, 8.06, 0.55), win(5.4, 1.5, 8.06, 0.55)]] }, detail, st);
  skirt(out, f, { eave: Ee, wall: We, top: [7, 7, -5, -1.4], yE: 8.96, yT: 10.3, sag: 0.05, ...small(detail), rows: { 3: 1 }, sides: [0, 1, 2], open: 3 }, detail, st);
  tips(out, f, Ee, We, 8.96, 0.3, [[1, 0], [1, 1]], detail);
  // North: the raised room, seen in no photograph.
  const Wn = [-1, 5.2, -13.4, -10.2],
    En = [-2.05, 6.25, -14.4, -10.2];
  storey(out, f, { walls: Wn, y0: 6.85, y1: 9.26, skirtTop: 8, battens: 0.5, lap: 0, sides: [1, 2, 3], openings: [[], [], [win(-2.1, 2, 8.06, 0.8)]] }, detail, st);
  skirt(out, f, { eave: En, wall: Wn, top: [0.6, 3.6, -10.2, -10.2], yE: 9.36, yT: 10.6, sag: 0.05, ...small(detail), rows: { 3: 1 }, sides: [1, 2, 3], open: 0 }, detail, st);
  tips(out, f, En, Wn, 9.36, 0.3, [[0, 0], [1, 0]], detail);
}

/** The lookout storey: lattice boxes round its two front corners, a dark band of shutters between them. */
function keepTop(out, detail) {
  const [x0, x1, z0, z1] = [KX - 3.2, KX + 3.2, -8.3, 1.5],
    F = sideOf(f, 0);
  storey(out, f, { walls: [x0, x1, z0, z1], y0: 11.7, y1: 14, openings: [[], [win(4, 2.2, 12.5, 1)], [win(-KX - 1.4, 1.6, 12.5, 1), win(-KX + 1.4, 1.6, 12.5, 1)], [win(-4, 2.2, 12.5, 1)]] }, detail, st);
  boxOn(out, BLACK, F, KX - 1.1, KX + 0.95, 12.2, 13.42, 1.4, 1.6);
  if (detail)
    for (const s of [0, 1]) {
      const B = s ? [2.98, 5.62, -0.1, 1.92] : [-1.52, 0.95, -0.1, 1.92],
        roof = s ? [2.75, 5.9, -0.4, 2.2] : [-1.8, 1.18, -0.4, 2.2],
        top = s ? [3.1, x1, -0.4, z1] : [x0, 0.85, -0.4, z1],
        m = (B[0] + B[1]) / 2;
      storey(out, f, { walls: B, y0: 12.4, y1: 13.56, sides: s ? [0, 1] : [3, 0], openings: [[win(m, B[1] - B[0] - 0.28, 12.55, 0.88, 9)], [win(-0.9, 1.7, 12.55, 0.88, 6)], [], [win(0.9, 1.7, 12.55, 0.88, 6)]] }, detail, st);
      face(out, st.wall, sideOf(f, s ? 3 : 1), s ? z1 : -1.92, s ? 1.92 : -z1, 12.4, 13.56, s ? -B[0] : B[1]);
      quad4(out, 'under', f.p(B[0], 12.4, B[2]), f.p(B[1], 12.4, B[2]), f.p(B[1], 12.4, B[3]), f.p(B[0], 12.4, B[3]), rgb('cbc6ba'));
      if (detail > 1) skirt(out, f, { eave: roof, wall: B, top, yE: 13.64, yT: 13.88, sag: 0, edge: 0.09, band: 0.07, under: 0, lift: 0.06, rafters: 0, gap: 0.42, cuts: { 2: 1, 3: 2 }, rows: { 3: 1 }, sides: s ? [0, 1] : [3, 0] }, detail, { ...st, fascia: st.wall });
    }
  const g = frame(KX, -3.4, 0, 1),
    E = [6.02, 4.41];
  irimoya(out, g, { eave: E, wall: [4.9, 3.2], yE: 14.08, yR: 17.42, gable: [4.3, 2.75], verge: 0.56, sag: 0.3, ...eave(detail), lift: 0.36, rows: { 2: 1, 3: 3 }, ends: { boardHeight: 0.42, pendant: 0.98 }, ridge: { high: 0.4, wide: 0.36, fish: detail && 0.58 } }, detail, boss);
  tips(out, f, [KX - E[1], KX + E[1], -3.4 - E[0], -3.4 + E[0]], [x0, x1, z0, z1], 14.08, 0.36, ALL, detail);
}

/** The rubble base of the keep and the footing of its wing. */
function base(out, detail) {
  const look = { tones: TAN, joint: JOINT, quoin: rgb('b0966f'), size: 0.72, rough: 0.7 };
  stones(out, f, [[-3.3, 3.55], [7.55, 3.55], [7.55, 1.8], [10.4, 1.8], [10.4, -8.4], [7.4, -8.4], [7.4, -10.7], [5.5, -10.7], [5.5, -13.7], [-1.3, -13.7], [-1.3, -10.7], [-3.3, -10.7]], { ...look, y0: 1.2, y1: 6.87, batter: 0.95, sweep: 1.1, cap: rgb('8c7a5e'), seed: 5 }, detail);
  if (detail) stones(out, f, [[-6.7, 3.35], [-3, 3.35], [-3, -6.9], [-6.7, -6.9]], { ...look, size: 0.62, y0: 0.6, y1: 3.84, batter: [0.4, 0, 0.5, 0.6], skip: [1], cap: rgb('8c7a5e'), seed: 12 }, detail);
}

/** A hexagonal vent of dark wood in a gable. */
function vent(out, F, u, y, d, r, detail) {
  if (detail < 2) return;
  disc(out, ['boards', rgb('5b473a')], F, u, y, r, d + 0.03, 6);
  if (detail === 3) disc(out, st.dark, F, u, y, r * 0.5, d + 0.045, 6);
}

/** The two-storey turret behind the keep. */
function niju(out, detail) {
  const [x, z, yaw] = NIJU,
    g = frame(x, z, 0, 0, yaw),
    top = frame(x, z, 0, 1, yaw),
    [F, , , L] = [0, 1, 2, 3].map((k) => sideOf(g, k)),
    W = [-3.25, 3.25, -3.9, 3.9],
    E = [-4.57, 4.57, -5.14, 5.14];
  stones(out, g, [[-3.4, 4.05], [3.4, 4.05], [3.4, -4.05], [-3.4, -4.05]], { tones: TAN, joint: JOINT, quoin: rgb('a8926f'), size: 0.75, rough: 0.7, y0: 0.4, y1: 6.05, batter: 1, cap: null, seed: 41 }, detail);
  storey(out, g, { walls: W, y0: 5.95, y1: 9.34, skirtTop: 8.15, battens: 0.55, lap: 0, openings: [[win(-2.55, 0.56, 7.36, 0.78, 3), detail > 1 && { u: 0.09, y: 6.3, w: 1.62, h: 1.8, kind: 'shut', leaf: st.dark, deep: 0.08 }], [win(-1.6, 1.3, 7.4, 0.7, 4), win(1.6, 1.3, 7.4, 0.7, 4)], [win(0, 1.3, 7.4, 0.7, 4)], []] }, detail, rear);
  if (detail) {
    face(out, st.dark, F, -0.72, 0.9, 6.3, 8.54, 4.06);
    pent(out, F, { u0: -1.62, u1: 1.76, yE: 8.86, yT: 9.4, d0: 4.72, d1: 3.9, wall: 3.9, edge: 0.1, band: 0.16, rafters: 0, gap: 0.46 }, detail, { ...rear, fascia: st.wall });
    if (detail > 1) for (const u of [-1.16, 1.2]) bar(out, 'plaster', [F.P(u, 7.5, 4), F.P(u, 8.62, 4.6)], 0.16, 0.08, rgb('ded9cd'), 0.08);
  }
  for (const [a, b] of [[0.5, 3.25], [-4.05, -1.52]]) boxWindow(out, L, [a, Math.min(b, 3.25)], [7.22, 8.28], 3.25, 0.5, detail, { look: { ...rear, wall: ['plaster', rgb('dcd7ca')] }, roof: [a - 0.25, b + 0.3] });
  for (const [a, b] of [[1.96, 4.4], [-4, -1.7]]) chute(out, L, a, b, 5.85, 7.5, 3.34, 0.72, GREY, detail, { ...st, dark: BLACK });
  skirt(out, g, { eave: E, wall: W, top: [-2.5, 2.5, -3.4, 3.4], yE: 9.42, yT: 10.9, sag: 0.1, ...eave(detail), rows: { 3: 1 } }, detail, rear);
  tips(out, g, E, W, 9.42, 0.32, ALL, detail);
  storey(out, g, { walls: [2.5, 3.4], y0: 10.5, y1: 12.24, skirtTop: 11.5, battens: 0.42, lap: 0, openings: [[win(-1.76, 0.92, 11.32, 0.68, 4)], [win(0.6, 2.4, 11.3, 0.7, 7)], [win(0.6, 1.2, 11.3, 0.7, 4)], []] }, detail, rust);
  boxWindow(out, L, [-3.2, 0.9], [11.2, 12.02], 2.5, 0.48, detail > 1 ? detail : 0, { bars: 10, look: rear, roof: [-3.35, 1.1] });
  irimoya(out, top, { eave: [4.67, 3.81], wall: [3.4, 2.5], yE: 12.32, yR: 15.05, gable: [2.95, 2.36], verge: 0.52, sag: 0.32, ...eave(detail), rows: { 2: 1, 3: 2 }, ends: { boardHeight: 0.36, pendant: 0 }, ridge: { high: 0.34, wide: 0.34, fish: detail && 0.6 } }, detail, rear);
  for (const k of [0, 2]) vent(out, sideOf(g, k), 0, 14.15, 2.95, 0.24, detail);
  tips(out, g, [-3.81, 3.81, -4.67, 4.67], [-2.5, 2.5, -3.4, 3.4], 12.32, 0.32, ALL, detail);
}

/** The two single-storey turrets beside the gate. */
function gateTurrets(out, detail) {
  for (const [[x, z, yaw], [w, d], [ex, ez], gx, gz, yE, yR, front, end] of [
    [FIVE, [4.05, 1.5], [4.99, 2.55], 4.1, 1.36, 2.8, 4.66, [], []],
    [SIX, [2.9, 1.83], [3.84, 2.83], 2.42, 1.38, 2.57, 4.62, [win(-0.42, 0.68, 1.13, 0.7, 4, WIDE), win(0.42, 0.68, 1.13, 0.7, 4, WIDE)], []],
  ]) {
    const g = frame(x, z, 0, 0, yaw),
      W = [-w, w, -d, d],
      six = w < 4,
      [F, R] = [sideOf(g, 0), sideOf(g, 1)];
    storey(out, g, { walls: W, y0: -0.4, y1: yE - 0.08, skirtTop: six ? 1.79 : 1.9, battens: 0.4, lap: 0, openings: [front, end, [win(-1.2, 1.2, 1, 0.7, 4), win(1.6, 1.2, 1, 0.7, 4)], []] }, detail, low);
    irimoya(out, g, { eave: [ex, ez], wall: [w, d], yE, yR, gable: [gx, gz], verge: 0.5, sag: 0.3, ...small(detail), rows: { 2: 1, 3: 2 }, ends: { boardHeight: 0.26, pendant: 0 }, ridge: { high: 0.32, wide: 0.32, fish: detail && 0.46 } }, detail, low);
    tips(out, g, [-ex, ex, -ez, ez], W, yE, 0.3, ALL, detail);
    vent(out, R, 0, yR - 0.72, gx, 0.17, detail);
    cornerSkirt(out, g, [w + 0.09, d + 0.09], six ? [2.05, 1.6] : [1.3, 1], six ? [0.02, 1.4] : [0.1, 1.45], 0.72, GREY, detail);
    if (six) {
      boxWindow(out, R, [-1.22, 0.62], [0.98, 1.8], w, 0.6, detail, { bars: 8, look: low, roof: [-1.75, 0.85] });
      if (detail > 1) for (const u of [-2.23, -1.36, 1.39, 2.27]) face(out, st.dark, F, u - 0.08, u + 0.08, 1.42, 1.6, d + 0.13);
    } else {
      boxWindow(out, R, [-0.7, 1.2], [1.2, 2.05], w, 0.5, detail, { bars: 7, look: low, roof: [-1.1, 1.4] });
      for (const [a, b] of [[0.5, 2.62], [-2.35, -0.62]]) boxWindow(out, F, [a, b], [1.14, 2.2], d, 0.5, detail, { bars: 8, look: low, roof: [a - 0.3, b + 0.25] });
    }
  }
}

/** The gate between them, its stairs and the stone walls on the outer court. */
function gate(out, detail) {
  const [x, z, yaw] = SIX,
    g = frame(x, z, 0, 0, yaw);
  if (detail) {
    const wood = ['boards', rgb('2a211d')],
      s = shiftFrame(g, -4.85, 0.8),
      F = sideOf(s, 0);
    for (const k of [0, 2]) pent(out, sideOf(s, k), { u0: -2.3, u1: 2.3, yE: 2.42, yT: 3.12, d0: 1.35, d1: 0, wall: 0.3, edge: 0.1, band: 0.1, rafters: 0.5, gap: 0.46 }, detail, { ...low, soffit: wood, rafter: wood });
    bar(out, 'tile', [s.p(-2.3, 3.12, 0), s.p(2.3, 3.12, 0)], 0.3, 0.26, st.ridge, 0.15);
    box(out, wood, s, [-2.2, 1.95, -0.2], [2.2, 2.4, 0.2], true);
    for (const u of [-1.55, 1.55]) box(out, wood, s, [u - 0.18, -0.4, -0.2], [u + 0.18, 2, 0.2]);
    for (const u of [-1.9, 1.9]) face(out, wood, F, u - 0.35, u + 0.35, -0.4, 2, 0.05);
    // The leaves stand open.
    if (detail > 1) for (const u of [-1.32, 1.32]) box(out, wood, s, [u - 0.04, 0, -1.5], [u + 0.04, 1.95, -0.2]);
  }
  const FRONT = { tones: ROUGH, joint: JOINT, quoin: rgb('a3957b'), size: 0.82, rough: 0.7, y0: -6.6, sweep: 1.1 };
  // The bastion before the left turret.
  stones(out, f, [[-6.3, 49.9], [-1.32, 45.87], [-4.6, 42.6], [-10.6, 44.6]], { ...FRONT, y1: -0.5, batter: [0.95, 0.12, 0, 0.9], skip: [2], cap: rgb('9a8a6c'), seed: 9 }, detail);
  // Under both turrets, round the corner and along the east side of the court.
  stones(out, f, [[-15, 41.6], [-14.8, 42.6], [-2.1, 43.35], [3.47, 44.45], [4.32, 40.6], [4.95, 36], [5.5, 31], [6.9, 26], [9.6, 21], [-15, 21]], { ...FRONT, tones: ASHLAR, quoin: rgb('a8a190'), y1: -0.06, batter: [0.2, 0.3, 1, 1, 1, 1, 1, 1, 0], skip: [0, 1, 2, 8, 9], cap: null, seed: 27 }, detail);
  stones(out, g, [[-3, 2.05], [3.12, 2.05], [3.12, -2.05], [-3, -2.05]], { ...FRONT, tones: TAN, quoin: rgb('a8a190'), size: 0.75, y1: -0.02, batter: [1, 1, 0, 0.1], skip: [1, 2], cap: rgb('8f8064'), seed: 33 }, detail);
  if (detail) stones(out, frame(FIVE[0], FIVE[1], 0, 0, FIVE[2]), [[-4.3, 1.75], [4.3, 1.75], [4.3, -1.75], [-4.3, -1.75]], { ...FRONT, tones: TAN, size: 0.7, y0: -3.5, y1: -0.02, batter: 0.4, skip: [2], cap: rgb('8f8064'), seed: 36 }, detail);
  // The white walls.
  wall(out, [-6.05, 49.45], [-1.45, 45.72], -0.5, 1.08, detail, { holes: [[0.27, 1], [0.52, 0], [0.76, 1]] });
  wall(out, [-8.5, 46.6], [-6.2, 49.35], -0.5, 1.08, detail);
  const line = [[4.18, 40.7], [4.75, 36], [5.3, 31], [6.7, 26], [9.4, 21]];
  for (let i = 0; i + 1 < line.length; i++) wall(out, line[i], line[i + 1], -0.15, 0.92, detail, { holes: [[0.18, i % 2], [0.5, 1], [0.8, (i + 1) % 2]] });
  if (!detail) return;
  // The edge of the court along the wall, just under its level: it shows where the terrain dips to the wall's foot.
  for (let i = 0; i + 1 < line.length; i++) {
    const [[ax, az], [bx, bz]] = [line[i], line[i + 1]];
    quad4(out, 'stone', f.p(ax, -0.06, az), f.p(bx, -0.06, bz), f.p(bx - 5.6, -0.06, bz), f.p(ax - 5.6, -0.06, az), rgb('a0947a'));
  }
  // The stairs climb along the right turret's wall behind a sloping curb, then turn in to the gate.
  const curb = rgb('a39a85'),
    tread = ['stone', rgb('a3947a')],
    P = (a, y, b) => g.p(a, y, b),
    [a0, a1] = [-1.1, 4.35],
    [y0, y1] = [-1.75, -4.4],
    [b0, b1] = [2.4, 4.25];
  const S = { P: (u, y, d = 0) => P(d, y, 3.35 - u), k: 0 }; // looks along the stairs, down to the right
  steps(out, tread, S, -0.75, 0.95, a0, y0, a1, y1, 14, detail, { foot: 2 });
  const q = (a, y, b) => P(a, y, b),
    lean = (a) => y0 + ((y1 - y0) * (a - a0)) / (a1 - a0);
  quad4(out, 'stone', q(a0, lean(a0) + 0.3, b1 + 0.2), q(a1 + 0.3, lean(a1) + 0.12, b1 + 0.2), q(a1 + 0.3, lean(a1) + 0.12, b1 - 0.2), q(a0, lean(a0) + 0.3, b1 - 0.2), curb);
  quad4(out, 'stone', q(a0, -6.6, b1 + 0.2), q(a1 + 0.3, -6.6, b1 + 0.2), q(a1 + 0.3, lean(a1) + 0.12, b1 + 0.2), q(a0, lean(a0) + 0.3, b1 + 0.2), detail > 1 ? JOINT : rgb('857a68'));
  if (detail > 1)
    for (let row = 0; row < 6; row++)
      for (let a = a0 + 0.03, i = 0; a < a1 + 0.2; i++) {
        // Rubble under the sloping curb.
        const w = 0.42 + 0.34 * grain(i, row, 3),
          e = Math.min(a + w, a1 + 0.27),
          low = -5 + row * 0.5,
          y = (at) => Math.min(low + 0.46, lean(at) + 0.02);
        if (y(e) > low + 0.08) quad4(out, 'stone', q(a, low, b1 + 0.23), q(e, low, b1 + 0.23), q(e, y(e), b1 + 0.23), q(a, y(a), b1 + 0.23), ROUGH[Math.floor(grain(row, i, 8) * ROUGH.length) % ROUGH.length]);
        a = e + 0.04;
      }
  quad4(out, 'stone', q(a1 + 0.3, -6.6, b1 + 0.2), q(a1 + 0.3, -6.6, b1 - 0.2), q(a1 + 0.3, lean(a1) + 0.12, b1 - 0.2), q(a1 + 0.3, lean(a1) + 0.12, b1 + 0.2), curb);
  quad4(out, 'stone', q(a1 + 0.3, lean(a1), b1 - 0.2), q(a0, lean(a0), b1 - 0.2), q(a0, lean(a0) + 0.3, b1 - 0.2), q(a1 + 0.3, lean(a1) + 0.12, b1 - 0.2), curb);
  // The landing and the upper flight.
  box(out, tread, g, [-3.4, -5, b0 - 0.2], [a0, y0, b1]);
  const T = { P: (u, y, d = 0) => P(-4.2 + u * 0.98 + d * 0.35, y, 0.6 + d), k: 0 };
  steps(out, tread, T, -1.1, 1.1, 0.3, 0.02, 3, y0, 9, detail, { foot: 2.5 });
}
/** A frame moved along its own axes. */
function shiftFrame(g, a, b) {
  return { p: (u, h, v) => g.p(u + a, h, v + b), turns: g.turns };
}

/** The wall from the keep's wing back to the turret, on its ledge of stone. */
function rearWall(out, detail) {
  if (!detail) return;
  const a = [-6.55, -7.2],
    b = [-6.1, -14.5],
    c = [-5.75, -27.4];
  stones(out, f, [[-6.8, -28], [-6.9, -14.5], [-6.9, -7], [-6, -7], [-5.2, -14.5], [-5, -28]], { tones: TAN, joint: JOINT, size: 0.7, rough: 0.7, y0: 1, y1: 4.72, batter: 0.5, skip: [2, 3, 4, 5], cap: null, seed: 51 }, detail);
  wall(out, b, a, 5.05, 1.05, detail, { holes: [[0.2, 0], [0.55, 1], [0.85, 0]], y1: 4.85, foot: 0.6 });
  wall(out, c, b, 5.5, 1.05, detail, { holes: [[0.15, 0], [0.4, 1], [0.62, 0], [0.85, 1]], y1: 5.05, foot: 0.9 });
}

function build(out, detail) {
  base(out, detail);
  keepLow(out, detail);
  wings(out, detail);
  keepTop(out, detail);
  niju(out, detail);
  gateTurrets(out, detail);
  gate(out, detail);
  rearWall(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles, ground: ['under', 'rows'] }), { over: ['stone', 'under', 'plaster', 'boards', 'paint', 'tile', 'rows'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
