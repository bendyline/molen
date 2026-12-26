/**
 * Bitchu Matsuyama Castle, the keep on the ridge of Mount Gagyu: a small two-storey keep of white plaster over
 * black boards with a wave-gabled lattice bay in front, hip-and-gable wings behind and on the east, and a lean-to
 * entrance on the west, on a base of tan rubble; the two-storey turret behind it, joined to it by two white
 * walls and a small gate; and below, on high stone walls, the two gate turrets with the gate, the stairs and
 * white loopholed walls.
 *
 * Frame (footprint.json): the origin lies in the mapped keep, +Z faces the main court (south-south-west), +X
 * east-south-east. Y = 0 is that court; the keep's base ends 6.9 m above it and the outer court before the
 * stairs lies 4.1 m below it. The mapped outlines give the plan. Heights, roofs and openings were measured by
 * fitting the cameras of eleven photographs to it, six of the front and five of the back and the turret.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { bar, box, boxOn, chute, disc, dobei, face, frame, gable, grain, irimoya, ogre, opening, pent, pick, pierced, quad4, rgb, rise, shachi, sideOf, skirt, steps, stones, storey, style, tri, waveGable, wing } from './keep.mjs';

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
  rust = { ...rear, boards: RUST, batten: ['boards', rgb('4a3326')] };
const TAN = [rgb('a98b64'), rgb('b2966d'), rgb('998059'), rgb('a17e54'), rgb('8e7e65'), rgb('b99f77'), rgb('9d8a6d')],
  ROUGH = [rgb('a89778'), rgb('b29d78'), rgb('90806a'), rgb('857466'), rgb('9f8763'), rgb('7d7168'), rgb('a59a84')],
  ASHLAR = [rgb('918c7f'), rgb('9b9686'), rgb('86837a'), rgb('a19a88'), rgb('979079')],
  ROCK = [rgb('968c7b'), rgb('a39883'), rgb('857c6e'), rgb('8f8776')],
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

/** The black carving under the top of a gable: two long wings along the slopes and a lobed drop with a white boss. */
function carving(out, F, u, y, d, k, detail) {
  if (detail < 2) return;
  const P = (a, b, o = 0) => F.P(u + a * k, y + b * k, d + o),
    [slot, ink] = BLACK;
  for (const s of [1, -1]) {
    const flip = (v) => (s > 0 ? v : v.reverse());
    quad4(out, slot, ...flip([P(0, 0.12), P(s * 0.22, 0.13), P(s * 0.2, 0.36), P(0, 0.58)]), ink);
    quad4(out, slot, ...flip([P(s * 0.22, 0.13), P(s * 0.52, -0.02), P(s * 0.5, 0.12), P(s * 0.2, 0.36)]), ink);
    tri(out, slot, ...flip([P(s * 0.52, -0.02), P(s * 0.88, -0.18), P(s * 0.5, 0.12)]), ink);
    quad4(out, slot, ...flip([P(0, -0.3), P(s * 0.13, -0.17), P(s * 0.28, 0), P(0, 0)]), ink);
    quad4(out, slot, ...flip([P(0, 0), P(s * 0.28, 0), P(s * 0.16, 0.14), P(0, 0.14)]), ink);
  }
  disc(out, ['plaster', WHITE], F, u, y, 0.105 * k, d + 0.02, detail === 3 ? 12 : 8);
}

/** Draws a roof but leaves out its eave between x0 and x1: what lies in front of z there, and what hangs below y in front. */
function broken(out, x0, x1, z, y) {
  const cut = (pts, axis, at, s) =>
    pts.flatMap((p, i) => {
      const q = pts[(i + 1) % pts.length],
        [a, b] = [(p[axis] - at) * s, (q[axis] - at) * s],
        t = a / (a - b);
      return [...(a >= 0 ? [p] : []), ...((a > 1e-6 && b < -1e-6) || (a < -1e-6 && b > 1e-6) ? [p.map((v, k) => v + (q[k] - v) * t)] : [])];
    });
  const put = (whole) => (slot, ref, pts, n, uv, color) => {
    if (pts.every((p) => p[2] < 0 || p[0] <= x0 || p[0] >= x1)) return out[whole](slot, ref, pts, n, uv, color);
    const add = (P) => {
      const wide = P.length > 2 && P.slice(2).some((c, i) => {
        const [u, v] = [P[i + 1], c].map((q) => q.map((w, k) => w - P[0][k]));
        return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) > 2e-4;
      });
      if (wide) out.addConvexPolygon(slot, ref, P, n, () => [0, 0], color);
    };
    add(cut(pts, 0, x0, -1));
    add(cut(pts, 0, x1, 1));
    const mid = cut(cut(cut(pts, 0, x0, 1), 0, x1, -1), 2, z, -1);
    if (mid.some((p) => p[1] > y)) add(mid);
  };
  return Object.fromEntries(['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [k, put(k)]));
}

/** A lattice box that stands out round a corner of the building under its own tiled roof. B: its rectangle, sides: the two it shows. */
function cornerBox(out, B, [y0, y1], sides, openings, { roof = 0.27, top, yE = y1 + 0.08, yT = yE + 0.24, shut = [] }, detail) {
  if (!detail) return;
  storey(out, f, { walls: B, y0, y1, sides, openings }, detail, st);
  for (const k of [0, 1, 2, 3].filter((v) => !sides.includes(v) && !shut.includes(v))) {
    const F = sideOf(f, k),
      [a, b, d] = [[B[0], B[1], B[3]], [-B[3], -B[2], B[1]], [-B[1], -B[0], -B[2]], [B[2], B[3], -B[0]]][k];
    face(out, st.wall, F, a, b, y0, y1, d);
  }
  quad4(out, 'under', f.p(B[0], y0, B[2]), f.p(B[1], y0, B[2]), f.p(B[1], y0, B[3]), f.p(B[0], y0, B[3]), rgb('cbc6ba'));
  if (detail > 1) {
    const g = [B[0] - roof, B[1] + roof, B[2] - roof, B[3] + roof];
    skirt(out, f, { eave: g, wall: B, top, yE, yT, sag: 0, edge: 0.09, band: 0.07, under: 0, lift: 0.06, rafters: 0, gap: 0.42, cuts: { 2: 1, 3: 2 }, rows: { 3: 1 }, sides }, detail, { ...st, fascia: st.wall });
  }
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
function wall(out, a, b, y0, h, detail, { y1 = y0, holes = [], foot = 0.3, both = false } = {}) {
  dobei(out, f, a, b, y0, h, detail, st, { holes: 0, foot, y1, thick: 0.34 });
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    F = { P: (u, y, d = 0) => [a[0] + t[0] * u - t[1] * d, y + ((y1 - y0) * u) / L, a[1] + t[1] * u + t[0] * d], k: 0 };
  ports(out, F, holes.map(([s, round]) => [s * L, round]), y0 + h * 0.5, 0.17, detail);
  if (both) ports(out, { P: (u, y, d = 0) => F.P(L - u, y, -d), k: 2 }, holes.map(([s, round]) => [(1 - s) * L, round]), y0 + h * 0.5, 0.17, detail);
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
  storey(out, f, { walls: W, y0: 6.85, y1: 10.25, skirtTop: 8, battens: 0.5, lap: 0, openings: [detail > 1 ? [...pair(-2), ...pair(6.08)] : [win(-2, 1.6, 8.06, 1.38), win(6.08, 1.6, 8.06, 1.38)], [], [], []] }, detail, st);
  if (detail) {
    // Black boards rise beside the bay, up to the eaves on the two side walls, and beside the back wing.
    for (const [a, b] of [[-7.15, -5.4], [1.15, 3.05]]) boxOn(out, BLACK, B, a, b, 7.9, 8.91, 10.3, 10.49);
    boxOn(out, BLACK, F, -1.1, KX - 2.3, 7.9, 9.48, 3.3, 3.46);
    boxOn(out, BLACK, F, KX + 2.3, 5.18, 7.9, 9.48, 3.3, 3.46);
    boxOn(out, BLACK, L, -10.45, 3.44, 7.9, 9.88, 5.08 - KX - 0.06, 5.08 - KX + 0.09);
    boxOn(out, BLACK, R, -3.44, 10.45, 7.9, 9.88, KX + 5, KX + 5.17);
  }
  if (detail === 3) for (const u of [-2.02, 6.06]) for (const c of [-0.48, 0.44]) boxOn(out, st.wall, F, u + c - 0.42, u + c + 0.42, 8.98, 9.1, 3.24, 3.35, true);
  // The lattice box round the corner by the entrance.
  cornerBox(out, [-3.5, -1.98, -10.78, -8.55], [7.7, 9.12], [2, 3], [[], [], [win(2.74, 1.24, 7.86, 1.16, 6)], [win(-9.66, 1.96, 7.86, 1.16, 9)]], { top: [-3.03, -2, -10.4, -8.7], yT: 9.66 }, detail);
  // The bay with its broad white lattice, hung out over the stone.
  const bay = [KX - 2.27, KX + 2.27, 3.3, 4.2];
  storey(out, f, { walls: bay, y0: 6.86, y1: 10.75, skirtTop: 7.84, battens: 0.4, lap: 0, sides: [0, 1, 3], openings: [[win(1, 1.74, 7.98, 1.3, 9), win(3.04, 1.7, 7.98, 1.3, 9)], [win(-3.8, 0.5, 7.98, 1.3, 3)], [], [win(3.8, 0.5, 7.98, 1.3, 3)]] }, detail, st);
  if (detail) quad4(out, 'boards', f.p(bay[0] - 0.09, 6.86, 3.3), f.p(bay[1] + 0.09, 6.86, 3.3), f.p(bay[1] + 0.09, 6.86, 4.29), f.p(bay[0] - 0.09, 6.86, 4.29), rgb('141312'));
  if (detail > 1) {
    for (const [y, h] of [[9.36, 0.1], [9.84, 0.1], [10.46, 0.12]]) boxOn(out, st.wall, F, bay[0] + 0.3, bay[1] - 0.3, y, y + h, 4.2, 4.25, true);
    boxOn(out, st.wall, F, KX - 0.07, KX + 0.07, 9.94, 11.2, 4.2, 4.24, true);
  }
  waveGable(out, F, { u: KX, half: 3.25, y0: 10.62, rise: 1.44, back: 1.5, wall: 4.2, over: 0.8, wallHalf: 2.27, base: 10.1, boardHeight: 0.4, pendant: 0.62, full: 0.75, tip: 0.1 }, detail, st);
  if (detail > 1) disc(out, ['plaster', WHITE], F, KX, 11.33, 0.1, 4.97, 8);
  if (detail) for (const s of [-1, 1]) face(out, st.wall, F, KX + (s < 0 ? -3.2 : 2.2), KX + (s < 0 ? -2.2 : 3.2), 10.2, 10.6, 3.32);
  // The eave stops on both sides of the wave gable, which takes its place.
  skirt(detail ? broken(out, KX - 3.2, KX + 3.2, 3.7, 10.34) : out, f, { eave: E, wall: W, top: [KX - 3.2, KX + 3.2, -8.3, 1.5], yE: 10.35, yT: 12.3, sag: 0.16, ...eave(detail), rows: { 2: 1, 3: 2 } }, detail, st);
  tips(out, f, E, W, 10.35, 0.32, ALL, detail);
  // The gable of the first roof over the entrance.
  gable(out, L, { u: -3.45, back: 1, wall: 2.95, half: 2.35, y0: 11.12, yR: 13.35, over: 0.45, boardHeight: 0.34, pendant: 0, sag: 0.3, base: 10.9, gap: 0.44 }, detail, st);
  carving(out, L, -3.45, 12.35, 2.98, 0.72, detail);
  if (detail > 1) shachi(out, f.p(-2.7, 13.75, -3.45), [1, 0], 0.52, detail, st.fish);
}

/** The wings: the lean-to entrance on the west and the two hip-and-gable ones on the east and behind. */
function wings(out, detail) {
  const [F, , B, L] = [0, 1, 2, 3].map((k) => sideOf(f, k));
  // West: the way in, under a lean-to roof hipped in front and cut off straight at the back.
  const W = [-6.36, -3, -7.05, 3.13],
    E = [-7.47, -2.7, -7.42, 4.2];
  storey(out, f, { walls: W, y0: 2.6, y1: 7.64, skirtTop: 6.06, battens: 0.42, lap: 0, sides: [0], openings: [[{ u: -4.4, y: 4.2, w: 1.02, h: 2.06, kind: 'door', leaf: st.dark, deep: 0.5, reveal: ['plaster', rgb('d9d4c7')] }]] }, detail, st);
  if (detail) face(out, st.dark, F, -4.9, -3.9, 4.2, 6.24, detail === 3 ? 2.75 : 3.25);
  storey(out, f, { walls: W, y0: 2.6, y1: 7.64, skirtTop: 7.08, battens: 0.42, lap: 0, sides: [2] }, detail, st);
  storey(out, f, { walls: W, y0: 2.6, y1: 7.64, skirtTop: 6.68, battens: 0.42, lap: 0, sides: [3], openings: [[], [], [], [{ u: 2.05, y: 5.32, w: 1.5, h: 0.82, kind: 'shut', leaf: LEAF, deep: 0.02 }]] }, detail, st);
  for (const [a, b] of [[-1.98, -0.08], [-5.58, -3.7]]) boxWindow(out, L, [a, b], [5.8, 7], 6.36, 0.5, detail, { roof: a > -3 ? [-3.4, 1.3] : [-7.05, -3.4] });
  if (detail) chute(out, L, -6.4, -4.1, 4.45, 5.8, 6.45, 0.62, BLACK, detail, { ...st, dark: BLACK });
  const lean = { eave: E, wall: W, top: [-3, -3, E[2], -0.14], yE: 7.74, yT: 9.97, sag: 0.08, ...small(detail), rows: { 3: 1 } },
    y = (x) => lean.yE + (lean.yT - lean.yE) * rise((x - E[0]) / (-3 - E[0]), lean.sag);
  skirt(out, f, { ...lean, sides: [3], open: 2 }, detail, st);
  skirt(out, f, { ...lean, sides: [0], open: 1 }, detail, st);
  if (detail > 1) {
    const hip = Array.from({ length: 5 }, (_, i) => 0.03 + 0.97 * (i / 4)).map((t) => f.p(E[0] + (-3 - E[0]) * t, y(E[0] + (-3 - E[0]) * t) + 0.3 * Math.pow(1 - t, 1.5) + 0.02, E[3] + (-0.14 - E[3]) * t));
    bar(out, st.tileSlot, hip, 0.34, 0.24, st.ridge);
    if (detail === 3) ogre(out, hip[0], [-0.72, 0.69], 0.5, st);
  }
  tips(out, f, E, W, 7.74, 0.3, [[0, 1]], detail);
  // Its straight end: plaster up to the roof, a white bargeboard, and the edge of the tiles.
  quad4(out, st.wall[0], B.P(3, 7.6, 7.05), B.P(6.36, 7.6, 7.05), B.P(6.36, y(-6.36) - 0.1, 7.05), B.P(3, y(-3) - 0.1, 7.05), st.wall[1]);
  if (detail) {
    const cut = (z, a, b) => [f.p(-3, y(-3) + a, z), f.p(E[0], y(E[0]) + a, z), f.p(E[0], y(E[0]) + b, z), f.p(-3, y(-3) + b, z)];
    quad4(out, st.board[0], ...cut(E[2] + 0.04, -0.46, -0.12), st.board[1]);
    quad4(out, st.tileSlot, ...cut(E[2], -0.14, 0.03), st.edge);
    const under = (z) => [f.p(E[0], y(E[0]) - 0.46, z), f.p(-3, y(-3) - 0.46, z)];
    quad4(out, 'under', ...under(-7.05), ...under(E[2] + 0.04).reverse(), rgb('cbc6ba'));
    if (detail > 1) bar(out, st.tileSlot, [f.p(-3.1, y(-3.1) + 0.02, E[2] + 0.14), f.p(E[0], y(E[0]) + 0.02, E[2] + 0.14)], 0.26, 0.12, st.rib, 0.1);
  }
  if (detail > 1) steps(out, BLACK, F, -5.05, -3.72, 3.2, 4.2, 3.95, 3.6, 3, detail, { foot: 0.6 });
  // East: a low room whose hip-and-gable roof climbs to the lookout storey.
  const We = [7, 10.09, -8.1, 1.59],
    Ee = [5.3, 11.24, -9.2, 2.83];
  storey(out, f, { walls: We, y0: 6.82, y1: 8.86, skirtTop: 8.58, battens: 0.42, lap: 0, sides: [0], openings: [[win(9, 1.68, 8.1, 0.76, 8)]] }, detail, st);
  storey(out, f, { walls: We, y0: 6.82, y1: 8.86, skirtTop: 8.58, battens: 0.42, lap: 0, sides: [1, 2], openings: [[], [win(1.2, 1.5, 8.06, 0.7), win(5.4, 1.5, 8.06, 0.7)]] }, detail, st);
  const ends = { boardHeight: 0.4, pendant: 0 };
  wing(out, f, { end: 1, to: 5.3, eave: Ee, wall: We, gable: 9, half: 4.15, verge: 0.5, yE: 8.96, yR: 13.4, ...small(detail), sag: 0.3, rows: { 2: 1, 3: 2 }, cap: false, ends, ridge: { high: 0.32, wide: 0.34, bend: 0.06 } }, detail, st);
  carving(out, sideOf(f, 1), 3.185, 12, 9.03, 1, detail);
  if (detail > 1) shachi(out, f.p(8.85, 13.82, -3.185), [-1, 0], 0.52, detail, st.fish);
  tips(out, f, [Ee[0], Ee[1], Ee[2], Ee[3]], We, 8.96, 0.3, [[1, 0], [1, 1]], detail);
  // Behind: a higher room on its own base, its gable to the turret, lattice boxes round both corners.
  const Wn = [-1.15, 5.38, -13.6, -10.3],
    g = frame(KX, 0, 0, 1);
  storey(out, f, { walls: Wn, y0: 8.3, y1: 10.74, skirtTop: 8.95, battens: 0.5, lap: 0, sides: [1, 2, 3] }, detail, st);
  if (detail) boxOn(out, BLACK, B, -3.05, -1.22, 8.9, 9.94, 13.55, 13.69);
  cornerBox(out, [-1.38, 1.22, -13.92, -11.4], [8.85, 10.24], [2, 3], [[], [], [win(0.08, 2.3, 9.02, 1.12, 11)], [win(-12.66, 2.2, 9.02, 1.12, 9)]], { top: [-1.15, 1.25, -13.6, -11.4], yT: 10.72 }, detail);
  cornerBox(out, [3.05, 5.61, -13.92, -11.4], [8.85, 10.24], [1, 2], [[], [win(12.66, 2.2, 9.02, 1.12, 9)], [win(-4.33, 2.26, 9.02, 1.12, 9)]], { top: [3, 5.38, -13.6, -11.4], yT: 10.72 }, detail);
  wing(out, g, { end: 1, to: 8.3, eave: [8.3, 14.66, -4.18, 4.18], wall: [8.3, 13.6, -3.2, 3.33], gable: 13.5, half: 2.85, verge: 0.5, yE: 10.84, yR: 13.6, ...small(detail), sag: 0.3, rows: { 2: 1, 3: 2 }, cap: false, ends, ridge: { high: 0.34, wide: 0.36, bend: 0.1 } }, detail, st);
  carving(out, B, -KX, 12.31, 13.53, 1, detail);
  if (detail > 1) shachi(out, f.p(KX, 14.06, -13.35), [0, 1], 0.55, detail, st.fish);
  tips(out, f, [KX - 4.18, KX + 4.18, -14.66, -8.3], Wn, 10.84, 0.3, [[0, 0], [1, 0]], detail);
}

/** The lookout storey: lattice boxes round its two front corners, a dark band of shutters between them. */
function keepTop(out, detail) {
  const [x0, x1, z0, z1] = [KX - 3.2, KX + 3.2, -8.3, 1.5],
    F = sideOf(f, 0);
  storey(out, f, { walls: [x0, x1, z0, z1], y0: 11.7, y1: 14, skirtTop: 13.35, battens: 0.42, lap: 0, openings: [[], [win(5.83, 1.6, 12.5, 0.94, 4)], [], [win(-5.83, 1.6, 12.5, 0.94, 4)]] }, detail, st);
  for (const s of [0, 1]) {
    const B = s ? [2.98, 5.62, -0.1, 1.92] : [-1.52, 0.95, -0.1, 1.92],
      side = win(s ? -0.9 : 0.9, 1.7, 12.55, 0.88, 6),
      front = [win((B[0] + B[1]) / 2, B[1] - B[0] - 0.28, 12.55, 0.88, 9)];
    cornerBox(out, B, [12.4, 13.56], s ? [0, 1] : [3, 0], [front, [side], [], [side]], { top: s ? [3.1, x1, -0.4, z1] : [x0, 0.85, -0.4, z1], shut: [2] }, detail);
  }
  const g = frame(KX, -3.4, 0, 1),
    E = [6.02, 4.41];
  irimoya(out, g, { eave: E, wall: [4.9, 3.2], yE: 14.08, yR: 17.42, gable: [4.3, 2.75], verge: 0.56, sag: 0.3, ...eave(detail), lift: 0.36, rows: { 2: 1, 3: 3 }, ends: { boardHeight: 0.42, pendant: 0 }, ridge: { high: 0.4, wide: 0.36, fish: detail && 0.58 } }, detail, st);
  for (const k of [0, 2]) carving(out, sideOf(f, k), k ? -KX : KX, 15.88, k ? 7.73 : 0.93, 1, detail);
  tips(out, f, [KX - E[1], KX + E[1], -3.4 - E[0], -3.4 + E[0]], [x0, x1, z0, z1], 14.08, 0.36, ALL, detail);
}

/** The rubble base of the keep and the footing of its wing. */
function base(out, detail) {
  const look = { tones: TAN, joint: JOINT, quoin: rgb('b0966f'), size: 0.72, rough: 0.7 };
  stones(out, f, [[-3.3, 3.55], [7.55, 3.55], [7.55, 1.8], [10.4, 1.8], [10.4, -8.4], [7.4, -8.4], [7.4, -10.75], [-3.3, -10.75]], { ...look, y0: 1.2, y1: 6.87, batter: 0.95, sweep: 1.1, cap: rgb('8c7a5e'), seed: 5 }, detail);
  // The higher base of the wing behind, close to upright.
  stones(out, f, [[-1.25, -10.4], [5.5, -10.4], [5.5, -13.72], [-1.25, -13.72]], { ...look, y0: 1.2, y1: 8.36, batter: [0, 0.6, 0.6, 0.6], sweep: 1.1, skip: [0], cap: rgb('8c7a5e'), seed: 15 }, detail);
  if (detail) stones(out, f, [[-6.7, 3.35], [-3, 3.35], [-3, -7.35], [-6.7, -7.35]], { ...look, size: 0.62, y0: 0.6, y1: 3.84, batter: [0.4, 0, 0.5, 0.6], skip: [1], cap: rgb('8c7a5e'), seed: 12 }, detail);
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
  stones(out, g, [[-3.4, 4.05], [3.4, 4.05], [3.4, -4.05], [-3.4, -4.05]], { tones: TAN, joint: JOINT, quoin: rgb('a8926f'), size: 0.75, rough: 0.7, y0: 0.4, y1: 6.05, batter: 1, cap: null, seed: 41, foot: { to: 0.46, tones: ROCK } }, detail);
  storey(out, g, { walls: W, y0: 5.95, y1: 9.34, skirtTop: 8.15, battens: 0.55, lap: 0, openings: [[win(-2.55, 0.56, 7.36, 0.78, 3), detail > 1 && { u: 0.09, y: 6.3, w: 1.62, h: 1.8, kind: 'shut', leaf: st.dark, deep: 0.08 }], [win(-0.1, 3.6, 7.78, 0.68, 16)], [{ u: -0.45, y: 6.65, w: 1.4, h: 1.65, kind: 'shut', leaf: st.dark, deep: 0.08 }], []] }, detail, rear);
  if (detail) {
    face(out, st.dark, F, -0.72, 0.9, 6.3, 8.54, 4.06);
    face(out, st.dark, sideOf(g, 2), -1.15, 0.25, 6.65, 8.42, 4.06);
    // Both doors, to the keep and to the back, have a small roof on brackets.
    for (const [S, u0, u1, a, b] of [[F, -1.62, 1.76, -1.16, 1.2], [sideOf(g, 2), -1.95, 2.2, -1.3, 1.15]]) {
      pent(out, S, { u0, u1, yE: 8.86, yT: 9.4, d0: 4.72, d1: 3.9, wall: 3.9, edge: 0.1, band: 0.16, rafters: 0, gap: 0.46 }, detail, { ...rear, fascia: st.wall });
      if (detail > 1) for (const u of [a, b]) bar(out, 'plaster', [S.P(u, 7.6, 4), S.P(u, 8.62, 4.6)], 0.16, 0.08, rgb('ded9cd'), 0.08);
    }
  }
  for (const [a, b] of [[0.5, 3.25], [-4.05, -1.52]]) boxWindow(out, L, [a, Math.min(b, 3.25)], [7.22, 8.28], 3.25, 0.5, detail, { look: { ...rear, wall: ['plaster', rgb('dcd7ca')] }, roof: [a - 0.25, b + 0.3] });
  for (const [a, b] of [[1.96, 4.4], [-4, -1.7]]) chute(out, L, a, b, 5.85, 7.5, 3.34, 0.72, GREY, detail, { ...st, dark: BLACK });
  skirt(out, g, { eave: E, wall: W, top: [-2.5, 2.5, -3.4, 3.4], yE: 9.42, yT: 10.9, sag: 0.1, ...eave(detail), rows: { 3: 1 } }, detail, rear);
  tips(out, g, E, W, 9.42, 0.32, ALL, detail);
  storey(out, g, { walls: [2.5, 3.4], y0: 10.5, y1: 12.24, skirtTop: 11.5, battens: 0.42, lap: 0, openings: [[win(-1.76, 0.92, 11.32, 0.68, 4)], [win(-0.28, 2.35, 11.05, 0.98, 9)], [], []] }, detail, rust);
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
    const s = shiftFrame(g, -4.85, 0.8);
    gatehouse(out, s, 1.35, 1.55, -0.4, detail);
    // The leaves stand open.
    if (detail > 1) for (const u of [-1.32, 1.32]) box(out, WOOD, s, [u - 0.04, 0, -1.5], [u + 0.04, 1.95, -0.2]);
  }
  const FRONT = { tones: ROUGH, joint: JOINT, quoin: rgb('a3957b'), size: 0.82, rough: 0.7, y0: -6.6, sweep: 1.1 };
  // The bastion before the left turret.
  stones(out, f, [[-6.3, 49.9], [-1.32, 45.87], [-4.6, 42.6], [-10.6, 44.6]], { ...FRONT, y1: -0.5, batter: [0.95, 0.12, 0, 0.9], skip: [2], cap: rgb('9a8a6c'), seed: 9 }, detail);
  // Under both turrets, round the corner and along the east side of the court; it shares the corner of the right turret's wall.
  const corner = [[-3, 2.05], [3.12, 2.05], [3.12, -2.05]].map(([a, b]) => [g.p(a, 0, b)[0], g.p(a, 0, b)[2]]);
  stones(out, f, [[-15, 41.6], [-14.8, 42.6], ...corner, [4.95, 36], [5.5, 31], [6.9, 26], [9.6, 21], [-15, 21]], { ...FRONT, tones: ASHLAR, quoin: rgb('a8a190'), y1: -0.02, batter: [0.2, 0.3, 1, 1, 1, 1, 1, 1, 0], skip: [0, 1, 2, 8, 9], cap: null, seed: 27 }, detail);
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
const WOOD = ['boards', rgb('2a211d')];
/** A roofed gate of dark wood: tiled slopes to both sides of a ridge along the frame's x, posts at +-half. */
function gatehouse(out, s, reach, half, low, detail) {
  const F = sideOf(s, 0);
  for (const k of [0, 2]) pent(out, sideOf(s, k), { u0: -2.3, u1: 2.3, yE: 2.42, yT: 3.12, d0: reach, d1: 0, wall: 0.3, edge: 0.1, band: 0.1, rafters: 0.5, gap: 0.46 }, detail, { ...st, fascia: ['boards', rgb('241f1d')], soffit: WOOD, rafter: WOOD });
  bar(out, 'tile', [s.p(-2.3, 3.12, 0), s.p(2.3, 3.12, 0)], 0.3, 0.26, st.ridge, 0.15);
  box(out, WOOD, s, [-2.2, 1.95, -0.2], [2.2, 2.4, 0.2], true);
  for (const u of [-half, half]) box(out, WOOD, s, [u - 0.18, low, -0.2], [u + 0.18, 2, 0.2]);
  for (const u of [-half - 0.35, half + 0.35]) face(out, WOOD, F, u - 0.35, u + 0.35, low, 2, 0.05);
}
/** A frame moved along its own axes. */
function shiftFrame(g, a, b) {
  return { p: (u, h, v) => g.p(u + a, h, v + b), turns: g.turns };
}

/** The passage from the keep back to the turret: a white wall on either side and a small gate to the east. */
function passage(out, detail) {
  if (!detail) return;
  const look = { tones: TAN, joint: JOINT, size: 0.7, rough: 0.7, y0: 1, cap: rgb('8c7a5e') };
  // West: from the turret's front, with a jog, to the back of the entrance.
  const [a, b, c, d, e] = [[-5.55, -28], [-3.85, -16.15], [-5.05, -15.9], [-5.85, -12.5], [-6.5, -7.1]];
  stones(out, f, [[-6, -28], [-4.3, -16.7], [-5.45, -16.4], [-6.25, -12.5], [-6.9, -7], [-6, -7], [-4.7, -15.3], [-3.4, -15.6], [-5, -28]], { ...look, y1: 4.72, batter: [0.5, 0.5, 0.5, 0.5, 0, 0, 0, 0, 0], skip: [4, 5, 6, 7, 8], seed: 51 }, detail);
  wall(out, a, b, 5.5, 1.05, detail, { holes: [[0.15, 0], [0.4, 1], [0.62, 0], [0.85, 1]], y1: 5.05, foot: 0.9, both: true });
  wall(out, b, c, 5.05, 1.05, detail, { foot: 0.6 });
  wall(out, c, d, 5.05, 1.05, detail, { holes: [[0.5, 1]], y1: 4.95, foot: 0.6 });
  wall(out, d, e, 4.95, 1.05, detail, { holes: [[0.35, 0], [0.75, 1]], y1: 4.8, foot: 0.6 });
  // East: from the gate to the turret's front.
  const [p, q] = [[-0.3, -17.6], [-1.5, -29]];
  stones(out, f, [[-0.8, -17.5], [0.15, -17.5], [-1.05, -29], [-1.95, -29]], { ...look, y1: 4.9, batter: [0, 0.4, 0, 0], skip: [0, 2, 3], seed: 53 }, detail);
  wall(out, p, q, 5.2, 1.05, detail, { holes: [[0.2, 1], [0.45, 0], [0.75, 1]], y1: 5.5, foot: 0.9, both: true });
  // The gate stands in the gap between that wall and the slope, its leaves shut.
  const s = frame(1.25, -18.1, 5.95, 0, -0.12);
  gatehouse(out, s, 1.1, 1.5, -1.6, detail);
  box(out, WOOD, s, [-1.35, -1.5, -0.06], [1.35, 1.95, 0.06]);
  // Steps to the turret's door.
  const [x, z, yaw] = NIJU;
  steps(out, ['stone', rgb('a3947a')], sideOf(frame(x, z, 0, 0, yaw), 0), -1.3, 1.05, 4.4, 5.85, 5.3, 4.6, 4, detail, { foot: 1 });
}

function build(out, detail) {
  base(out, detail);
  keepLow(out, detail);
  wings(out, detail);
  keepTop(out, detail);
  niju(out, detail);
  gateTurrets(out, detail);
  gate(out, detail);
  passage(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles, ground: ['under', 'rows'] }), { over: ['stone', 'under', 'plaster', 'boards', 'paint', 'tile', 'rows'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
