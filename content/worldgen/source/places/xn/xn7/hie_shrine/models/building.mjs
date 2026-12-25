/**
 * Hie Shrine (Sanno), Akasaka, Tokyo, as rebuilt in 1958: the walled court on its hilltop with the main hall under
 * a teal copper roof, the Sanno Yume Court beside it, the five-part gate and the galleries, the Inari hall with its
 * red torii, the treasure hall, and on the west side the approach with the granite sanno torii (the one with a
 * pointed gable over its lintel), the wide stairs, the bridge and the escalators.
 *
 * Frame (footprint.json): origin in the middle of the court on the axis of gate and hall; the hall's front faces
 * +Z, east; Y = 0 is the court. Plans follow mapped roofs and the orthophoto, heights are scaled from
 * photographs fitted to mapped corners. The street at the west torii lies 19.5 m below the court.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { kit } from './halls.mjs';
import { around, bar, bow, box, fall, flat, flight, frame, irimoya, lathe, patch, pick, post, quad, railing, rgb, side, slab, tri } from './wa.mjs';

export const surfaces = {
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.68 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.7 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const RED = rgb('c23d2a'),
  DEEP = rgb('8c2a1e'),
  TEAL = rgb('5a9897'),
  TEAL_EDGE = rgb('39756f'),
  TEAL_HIP = rgb('74aba7'),
  PALE = rgb('b0cdb6'),
  PALE_HIP = rgb('c2dcc8'),
  BLACKISH = rgb('37423f'),
  GREY = rgb('869c9b'),
  GREY_EDGE = rgb('4d6664'),
  GOLD = rgb('d6a943'),
  WHITE = rgb('eee9df'),
  SOFFIT = rgb('cdbfb2'),
  DARK = rgb('231c1a'),
  STONE = rgb('b9b5aa'),
  PAVE = rgb('cdc8bc'),
  GRANITE = rgb('c9c8c3'),
  MINT = rgb('9fcbb4'),
  INK = rgb('26272b'),
  PLINTH = rgb('878a90'),
  BRONZE = rgb('3f4a45'),
  BASE = -19.5; // the street in front of the west torii

const base = {
  post: ['paint', RED],
  wall: ['paint', WHITE],
  under: ['paint', SOFFIT, RED],
  dark: ['paint', DARK],
  door: ['paint', DEEP],
  bars: rgb('4b4a48'),
  shutter: ['paint', DARK],
  stone: ['stone', STONE, PAVE],
  gable: ['paint', DEEP],
  board: RED,
  ornament: GOLD,
};
/** The main hall: teal copper. */
const K = kit({ ...base, roof: ['copper', TEAL, TEAL_EDGE, TEAL_HIP], ridge: [TEAL_EDGE, TEAL_HIP, rgb('4b8a86')] });
/** The gate and the galleries: pale green copper with black edges. */
const G = kit({ ...base, roof: ['copper', PALE, BLACKISH, PALE_HIP], ridge: [rgb('9cc2ae'), PALE_HIP, PALE] });
/** The north gallery: the same roof, green bars in its windows. */
const N = kit({ ...G.P, bars: MINT });
/** The Yume Court and the Inari hall: grey-blue copper. */
const Y = kit({ ...base, roof: ['copper', GREY, GREY_EDGE, rgb('9fb3b1')], ridge: [GREY_EDGE, rgb('9fb3b1'), GREY] });
const I = kit({ ...base, roof: ['copper', rgb('7b99a0'), rgb('44626a'), rgb('97b2b6')], ridge: [rgb('44626a'), rgb('97b2b6'), rgb('7b99a0')] });
/** Grey tiled roofs: the long hall south of the court, and the treasure hall in black timber. */
const T = kit({ ...base, roof: ['tile', rgb('8f959c'), rgb('5e646b'), rgb('a4a9ae')], ridge: [rgb('70767d'), rgb('a4a9ae'), rgb('8f959c')], post: ['paint', rgb('6d4a3a')], gable: ['paint', WHITE], board: rgb('6d4a3a') });
const H = kit({ ...base, roof: ['tile', rgb('8d9096'), rgb('6a6e74'), rgb('a6a9ad')], ridge: [rgb('70747a'), rgb('a6a9ad'), rgb('8d9096')], post: ['paint', INK], wall: ['paint', rgb('ddd3c4')], under: ['paint', INK, WHITE], gable: ['paint', rgb('ddd3c4')], board: INK });

// ---------------------------------------------------------------------------------- roof parts

/** A finder for the place of height y on a slope: from the ridge at z = 0, yR, down to the eave at hz, yE. */
const slope = (zc, hz, yR, yE, sag) => (y) => {
  let a = 0,
    b = 1;
  for (let i = 0; i < 30; i++) {
    const m = (a + b) / 2;
    if (yR - (yR - yE) * fall(m, sag) > y) a = m;
    else b = m;
  }
  return zc + hz * a;
};

/**
 * A roof with a front edge that swells into a wave: straight eaves at yE, a full bow of `rise` over |x| < w
 * (none with rise 0: a plain eave).
 * Every column runs from the front edge at z1 back into the slope behind, which has the height y at at(y).
 */
function wave(out, K2, f, { half, w, rise, yE, yB, z1, depth, at, thick = 0.32, board = 0.5 }, detail) {
  const n = rise ? pick(detail, 2, 4, 10, 20) : 1,
    xs = [],
    swell = (x) => (Math.abs(x) >= w || !rise ? 0 : rise * Math.pow((Math.cos((Math.PI * x) / w) + 1) / 2, 0.85));
  if (half > w + 0.1) xs.push(-half);
  for (let i = 0; i <= n; i++) xs.push(-w + (2 * w * i) / n);
  if (half > w + 0.1) xs.push(half);
  const front = xs.map((x) => [x, yE + swell(x), z1]),
    back = xs.map((x) => { const y = Math.max(yB, yE + swell(x) + 0.05); return [x, y, at(y) - 0.15]; }),
    slot = K2.roof,
    [, TC, EC] = K2.P.roof,
    lining = K2.P.under[1];
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b, c, d] = [front[i], front[i + 1], back[i + 1], back[i]],
      low = (p, dy, z = p[2]) => [p[0], p[1] - dy, z];
    quad(out, slot, f, a, b, c, d, TC);
    quad(out, slot, f, low(a, thick), low(b, thick), b, a, EC);
    if (!detail) continue;
    // The red board below the copper, and the lining behind it.
    quad(out, 'paint', f, low(a, thick + board, z1 - 0.14), low(b, thick + board, z1 - 0.14), low(b, thick, z1 - 0.14), low(a, thick, z1 - 0.14), RED);
    quad(out, 'paint', f, low(a, thick + 0.02, z1 - 0.14), low(b, thick + 0.02, z1 - 0.14), low(b, thick, z1), low(a, thick, z1), DEEP);
    quad(out, 'paint', f, low(a, thick + board, depth), low(b, thick + board, depth), low(b, thick + board, z1 - 0.14), low(a, thick + board, z1 - 0.14), lining);
    // The space under the bow is closed by a wall further in.
    if (swell(xs[i]) + swell(xs[i + 1]) > 0) patch(out, 'paint', f, [a[0], yE - thick - board, depth], [b[0], yE - thick - board, depth], low(b, thick + board, depth), low(a, thick + board, depth), DEEP);
    const m = Math.abs((xs[i] + xs[i + 1]) / 2) / w;
    if (rise && detail > 1 && (m < 0.27 || (half > w + 0.1 ? m > 1 : m > 0.82))) quad(out, 'paint', f, low(a, thick + board * 0.85, z1 - 0.1), low(b, thick + board * 0.85, z1 - 0.1), low(b, thick + 0.02, z1 - 0.1), low(a, thick + 0.02, z1 - 0.1), GOLD);
  }
  for (const s of [-1, 1]) {
    // The ends of the roof.
    const a = s > 0 ? front.at(-1) : front[0],
      b = s > 0 ? back.at(-1) : back[0],
      q = [[a[0], a[1] - thick, a[2]], [b[0], b[1] - thick, b[2]], b, a];
    if (s < 0) q.reverse();
    quad(out, slot, f, ...q, EC);
    if (detail > 1) box(out, 'paint', f, [s * (half - 0.12) - 0.09, yE - thick - board, depth], [s * (half - 0.12) + 0.09, yE - thick + 0.02, z1 - 0.1], RED, { bottom: true });
  }
  if (detail < 2 || !rise) return;
  // The pendant in the middle and the crest above it.
  const top = yE + rise,
    p = (x, y) => [x, y, z1 - 0.06];
  quad(out, 'paint', f, p(0, top - thick - board * 2.6), p(w * 0.16, top - thick - board * 1.6), p(0, top - thick - board * 0.8), p(-w * 0.16, top - thick - board * 1.6), GOLD);
  bar(out, slot, f, [0, top, z1 - 0.1], [0, top + 0.08, at(top + 0.08)], 0.34, 0.2, K2.P.roof[3]);
  crest(out, K2, f, [0, top + 0.05, z1 - 0.3], w * 0.2, detail);
}

/** The curled end tile of a ridge that looks to +Z: a plate with two scrolls, a gilt boss and a forward tile. */
function crest(out, K2, f, [x, y, z], s, detail) {
  const [slot, C, E, L] = K2.P.roof,
    d = s * 0.2,
    plate = (w0, y0, w1, y1, c) => {
      const p = (u, v, e) => [x + u * s, y + v * s, z + e];
      quad(out, slot, f, p(-w0, y0, d), p(w0, y0, d), p(w1, y1, d), p(-w1, y1, d), c);
      quad(out, slot, f, p(w0, y0, -d), p(-w0, y0, -d), p(-w1, y1, -d), p(w1, y1, -d), c);
      quad(out, slot, f, p(w0, y0, d), p(w0, y0, -d), p(w1, y1, -d), p(w1, y1, d), E);
      quad(out, slot, f, p(-w0, y0, -d), p(-w0, y0, d), p(-w1, y1, d), p(-w1, y1, -d), E);
      quad(out, slot, f, p(-w1, y1, d), p(w1, y1, d), p(w1, y1, -d), p(-w1, y1, -d), E);
    };
  plate(1.4, -0.62, 1.05, -0.05, C);
  plate(0.78, -0.05, 0.62, 0.6, C);
  plate(0.62, 0.6, 0.34, 1, C);
  box(out, slot, f, [x - s * 0.15, y + s, z - s * 0.6], [x + s * 0.15, y + s * 1.34, z + s * 0.42], L, { bottom: true });
  if (detail < 3) return;
  const q = (r, a) => [x + r * Math.cos(a), y + s * 0.42 + r * Math.sin(a), z + d + 0.02];
  for (let i = 0; i < 4; i++) quad(out, 'paint', f, q(0, 0), q(s * 0.3, (i * Math.PI) / 2), q(s * 0.3, ((i + 0.5) * Math.PI) / 2), q(s * 0.3, ((i + 1) * Math.PI) / 2), GOLD);
}

/**
 * A pointed gable standing on the slope of a greater roof; `at(y)` tells where that slope has the height y.
 * k scales its boards: 1 for a great hall.
 */
function dormer(out, K2, f, { zf, W, yT, yF, at, k = 1, sag = 0.5, wall = DEEP, fill = true, tip = 0.72 * k }, detail) {
  const n = pick(detail, 1, 2, 4, 8),
    H1 = yT - yF,
    y = (t) => yT - H1 * fall(t, sag),
    P = (s, t, z) => [s * W * t, y(t), z],
    low = (p, d, z) => [p[0], p[1] - d * k, z],
    face = (s, ...q) => (s > 0 ? q : [q[1], q[0], q[3], q[2]]),
    zw = zf - 0.95 * k,
    foot = yF - 0.25 * k,
    B = (t) => 0.95 - 0.17 * t,
    [slot, TC, EC, HC] = K2.P.roof;
  for (const s of [1, -1]) {
    for (let i = 0; i < n; i++) {
      const t0 = i / n,
        t1 = (i + 1) / n,
        a = P(s, t0, zf),
        b = P(s, t1, zf),
        c = P(s, t1, Math.min(zf, at(y(t1)) - 0.3 * k)),
        d = P(s, t0, at(y(t0)) - 0.3 * k);
      quad(out, slot, f, ...face(s, a, b, c, d), TC);
      quad(out, slot, f, ...face(s, low(a, 0.34, zf), low(b, 0.34, zf), b, a), EC);
      if (!detail) continue;
      // The great red board under the copper, the lining, and the wall behind.
      quad(out, 'paint', f, ...face(s, low(a, B(t0), zf - 0.12 * k), low(b, B(t1), zf - 0.12 * k), low(b, 0.34, zf - 0.12 * k), low(a, 0.34, zf - 0.12 * k)), RED);
      quad(out, 'paint', f, ...face(s, low(a, B(t0), zw), low(b, B(t1), zw), low(b, B(t1), zf - 0.12 * k), low(a, B(t0), zf - 0.12 * k)), DEEP);
      const g0 = Math.max(foot, a[1] - (B(t0) - 0.05) * k),
        g1 = Math.max(foot, b[1] - (B(t1) - 0.05) * k);
      if (g0 > foot) quad(out, 'paint', f, ...face(s, [a[0], foot, zw], [b[0], foot - 0.01, zw], [b[0], g1, zw], [a[0], g0, zw]), wall);
      if (detail < 2) continue;
      // Gilt openwork at the peak and at the feet, and the ridge that runs down beside the edge.
      const m = (t0 + t1) / 2;
      if (m < 0.26 || m > 0.86) quad(out, 'paint', f, ...face(s, low(a, B(t0) - 0.07, zf - 0.07 * k), low(b, B(t1) - 0.07, zf - 0.07 * k), low(b, 0.38, zf - 0.07 * k), low(a, 0.38, zf - 0.07 * k)), GOLD);
      bar(out, slot, f, [a[0], a[1], zf - 0.6 * k], [b[0], b[1], zf - 0.6 * k], 0.3 * k, 0.16 * k, HC);
    }
  }
  bar(out, slot, f, [0, yT, zf - 0.1 * k], [0, yT, at(yT) - 0.3 * k], 0.46 * k, 0.32 * k, HC);
  if (detail < 2) return;
  crest(out, K2, f, [0, yT + 0.05 * k, zf - 0.3 * k], tip, detail);
  // The pendant under the peak.
  const p = (x, v, d = 0) => [x * k, yT - v * k, zf + (d - 0.03) * k];
  quad(out, 'paint', f, p(0, 2.55), p(0.62, 1.8), p(0, 1.1), p(-0.62, 1.8), GOLD);
  quad(out, 'paint', f, p(0, 2.38, 0.05), p(0.46, 1.8, 0.05), p(0, 1.28, 0.05), p(-0.46, 1.8, 0.05), DEEP);
  if (!fill) return;
  const S = side(f, [-W, zw], [W, zw]),
    h = H1 - 0.8 * k,
    band = (half, v0, v1, d, color) => slab(out, 'paint', S, W - half, W + half, foot + h * v0, foot + h * v1, 0, d, color);
  // White panels with small barred openings between red tie beams.
  flat(out, 'paint', S, W * 0.45, W * 1.55, foot + h * 0.16, foot + h * 0.4, 0.04, WHITE);
  for (const [a, b] of [[0.55, 0.84], [1.16, 1.45]]) {
    flat(out, 'paint', S, W * a, W * b, foot + h * 0.2, foot + h * 0.35, 0.07, DARK);
    if (detail === 3) for (let i = 1; i < 9; i++) flat(out, 'paint', S, W * (a + ((b - a) * i) / 9) - 0.03, W * (a + ((b - a) * i) / 9) + 0.03, foot + h * 0.2, foot + h * 0.35, 0.1, MINT);
  }
  band(W * 0.68, 0.04, 0.16, 0.2, RED);
  band(W * 0.45, 0.38, 0.47, 0.2, RED);
  for (const u of [-0.12, 0.12]) slab(out, 'paint', S, W + u * W - 0.13 * k, W + u * W + 0.13 * k, foot + h * 0.14, foot + h * 0.62, 0, 0.26 * k, RED);
}

/** A plain gabled roof with its ridge, over walls at ±wz whose heads are at yW. */
function gabled(out, K2, f, { half, hz, yE, yR, wz, yW, lift = 0.3, sag = 0.3, thick = 0.36, crestH = 0.3, wall, drop = 0.45 }, detail) {
  if (!detail) {
    for (const s of [1, -1]) {
      const q = [[-half, yE, s * hz], [half, yE, s * hz], [half, yR, 0], [-half, yR, 0]];
      if (s < 0) q.reverse();
      quad(out, K2.roof, f, ...q, K2.P.roof[1]);
    }
    return;
  }
  irimoya(out, K2.roof, f, { hx: half, hz, yE, yR, gx: half - 0.3, gable: 1, sag, lift: detail > 1 ? lift : 0, verge: 0.3 }, detail, K2.look([half - 0.3, wz, 0.22, yW], { thick, rafters: 0.5, drop, ...(wall ? { face: ['paint', wall] } : {}) }));
  if (detail > 1) K2.top(out, f, half - 0.05, yR - 0.05, crestH, crestH + 0.05, detail);
}

// ---------------------------------------------------------------------------------- the court

const HALL = { zc: -26.5, hz: 7.35, yE: 5.85, yR: 10.4, sag: 0.3 },
  F = 0.95; // the floor of the main hall

/** Main hall: hip-and-gable roof, a pointed gable on its front slope, the porch with its wave, and the halls behind. */
function haiden(out, detail) {
  const f = frame(0, 0, 0),
    r = frame(0, HALL.zc, 0),
    at = slope(HALL.zc, HALL.hz, HALL.yR, HALL.yE, HALL.sag),
    X = 9.6,
    front = -21.6,
    back = -33;
  box(out, 'stone', f, [-10.1, -1.2, -43], [10.1, F, front + 0.5], STONE, { topColor: PAVE });
  box(out, 'stone', f, [-8.6, -1.2, -22], [8.6, F, -15.4], STONE, { topColor: PAVE });
  box(out, 'paint', f, [-X, F, back], [X, 6.1, front], WHITE, { top: false });
  const roof = { hx: 11.8, hz: HALL.hz, yE: HALL.yE, yR: HALL.yR, gx: 9.6, gable: 0.83, sag: HALL.sag, lift: 0.28, verge: 0.38 };
  irimoya(out, 'copper', r, roof, detail, K.look([X + 0.1, 4.9, 0.3], { thick: 0.4, rafters: 0.45 }));
  // The upper, gabled roof ends in an eave of its own, a step above the skirt round it.
  if (detail > 1) for (const s of [1, -1]) box(out, 'copper', r, [-9.98, 6.42, s > 0 ? 5.9 : -6.24], [9.98, 6.72, s > 0 ? 6.24 : -5.9], TEAL_EDGE, { bottom: true, topColor: TEAL });
  dormer(out, K, f, { zf: -22, W: 6, yT: 11.25, yF: 7.75, at, tip: 0.86 }, detail);
  // The porch: a straight eave, and over the middle a narrower roof of its own that swells into a wave.
  for (const s of [-1, 1]) wave(out, K, frame(s * 5.6, 0, 0), { half: 1.85, w: 1.85, rise: 0, yE: 5.46, yB: 6.2, z1: -15.6, depth: -17, at, thick: 0.28, board: 0.34 }, detail);
  wave(out, K, f, { half: 3.9, w: 3.1, rise: 0.72, yE: 5.88, yB: 6.5, z1: -15.35, depth: -17, at, thick: 0.34, board: 0.5 }, detail);
  if (!detail) return flat(out, 'paint', side(f, [-6.4, front + 0.02], [6.4, front + 0.02]), 0, 12.8, F, 4.6, 0, DARK);
  K.top(out, r, 9.75, HALL.yR - 0.05, 0.5, 0.5, detail);
  // The ceiling of the porch, its beam, four posts on granite blocks, and the great white curtain.
  quad(out, 'paint', f, [-7.3, 5.15, front], [7.3, 5.15, front], [7.3, 4.84, -15.75], [-7.3, 4.84, -15.75], SOFFIT);
  const B = side(f, [-7, -17.63], [7, -17.63]);
  slab(out, 'paint', B, 0, 14, 4.2, 4.5, -0.18, 0.18, RED);
  slab(out, 'paint', B, 0.1, 13.9, 4.5, 5, -0.1, 0.02, WHITE, { top: false });
  for (const x of [-5.23, -1.85, 1.85, 5.23]) {
    box(out, 'paint', f, [x - 0.22, F, -17.85], [x + 0.22, 4.3, -17.41], RED, { top: false });
    if (detail < 2) continue;
    box(out, 'stone', f, [x - 0.3, F - 0.02, -17.93], [x + 0.3, F + 0.55, -17.33], GRANITE);
    box(out, 'paint', f, [x - 0.3, 4.44, -17.93], [x + 0.3, 4.75, -17.33], RED, { bottom: true });
    box(out, 'paint', f, [x - 0.72, 4.62, -17.83], [x + 0.72, 4.88, -17.38], RED, { bottom: true });
    box(out, 'paint', f, [x - 0.14, 4.2, front], [x + 0.14, 4.5, -17.85], RED, { bottom: true });
    box(out, 'paint', f, [x - 0.15, 4.22, -17.42], [x + 0.15, 4.56, -17.24], GOLD, { bottom: true });
  }
  curtain(out, f, detail);
  // The front wall behind: dark open doors in the middle, white panels at the sides.
  const S = side(f, [-X, front], [X, front]),
    fill = (x0, x1, y0, y1, d, c) => flat(out, 'paint', S, X + x0, X + x1, y0, y1, d, c);
  fill(-6, 6, F, 4.25, 0.04, DARK);
  for (const x of [-X + 0.05, -5.85, -3.6, -1.85, 1.85, 3.6, 5.85, X - 0.05]) post(out, 'paint', f, x, front, F, 5.6, 0.24, pick(detail, 0, 4, 6, 10), RED);
  slab(out, 'paint', S, 0, 2 * X, 4.25, 4.52, 0, 0.26, RED);
  slab(out, 'paint', S, 0, 2 * X, 5.1, 5.4, 0, 0.26, RED);
  if (detail > 1) {
    for (const s of [-1, 1]) {
      const p = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
      // A grey dado, a red sill and a latticed window at both ends of the front.
      const U = p(6.05, 9.45).map((v) => v + X),
        W = p(6.25, 8.05).map((v) => v + X);
      flat(out, 'paint', S, ...U, F, 1.72, 0.06, PLINTH);
      slab(out, 'paint', S, ...U, 1.7, 2.1, 0, 0.18, RED);
      flat(out, 'paint', S, ...W, 2.45, 4.05, 0.05, DARK);
      if (detail === 3) {
        for (let i = 0; i <= 7; i++) flat(out, 'paint', S, W[0] + 0.02 + (1.72 * i) / 7, W[0] + 0.06 + (1.72 * i) / 7, 2.45, 4.05, 0.09, rgb('4b4a48'));
        for (let i = 0; i <= 6; i++) flat(out, 'paint', S, ...W, 2.45 + (1.56 * i) / 6, 2.49 + (1.56 * i) / 6, 0.09, rgb('4b4a48'));
      }
      slab(out, 'paint', S, W[s > 0 ? 1 : 0] - 0.12, W[s > 0 ? 1 : 0] + 0.12, 2.1, 4.25, 0, 0.16, RED, { top: false, bottom: false });
      // Black folding doors standing open.
      for (const x of [2.05, 3.85]) box(out, 'paint', f, [s * x - 0.05, F, front + 0.1], [s * x + 0.05, 4.1, front + 1], INK);
    }
    // The offering chest behind the curtain and low gates in the doorways.
    box(out, 'paint', f, [-1.3, F, -19.6], [1.3, F + 0.85, -18.8], rgb('5b3a28'));
    for (const x of [-5, -2.7, 2.7, 5]) railing(out, f, [[x - 1, front + 0.35], [x + 1, front + 0.35]], F, 2, { color: rgb('b98f3f'), slot: 'paint', h: 0.8, caps: false });
  }
  // Sides.
  const w = around(frame(0, (front + back) / 2, 0), X, (front - back) / 2);
  for (const k of [1, 3]) K.run(out, w[k], 0, w[k].length, 5, F, 5.4, detail, (i) => (i % 2 ? 'door' : 'beams'), { width: 0.36 });
  K.arms(out, frame(0, (front + back) / 2, 0), X, (front - back) / 2, 5.25, 5.75, 0.8, detail, { step: 2.4 });
  behind(out, detail);
  // Granite steps with balustrades.
  flight(out, 'stone', f, 6.4, -15.4, F, -13.1, 0, 6, detail, PAVE, { side: STONE, wall: 0 });
  if (detail < 2) return;
  const rail = { slot: 'stone', color: GRANITE, h: 0.85, caps: false, gap: 0.75 };
  for (const s of [-1, 1]) {
    railing(out, f, [[s * 6.5, -15.55], [s * 8.45, -15.55], [s * 8.45, -21]], F, detail, rail);
    for (const [z, y] of [[-15.5, F], [-13.05, 0]]) box(out, 'stone', f, [s * 6.5 - 0.17, y - 0.5, z - 0.17], [s * 6.5 + 0.17, y + 1.08, z + 0.17], GRANITE);
    for (const h of [0.2, 0.78]) bar(out, 'stone', f, [s * 6.5, F + h, -15.4], [s * 6.5, h, -13.1], 0.2, 0.1, GRANITE, 0.08, true);
    if (detail === 3) for (let i = 1; i < 6; i++) box(out, 'stone', f, [s * 6.5 - 0.07, F * (1 - i / 6), -15.4 + i * 0.383 - 0.07], [s * 6.5 + 0.07, F * (1 - i / 6) + 0.75, -15.4 + i * 0.383 + 0.07], GRANITE, { top: false });
  }
  if (detail < 3) return;
  // Gilt ends of the rafters under the front and side eaves, and a line of gilt studs along the ridge.
  for (const [k, E] of around(r, 11.45, HALL.hz - 0.35).entries()) {
    if (k === 2) continue;
    const m = Math.round((E.length * 0.9) / 0.62);
    for (let i = 0; i <= m; i++) {
      const u = E.length * (0.05 + (0.9 * i) / m),
        a = (u / E.length) * 2 - 1;
      if (k === 0 && Math.abs(u - E.length / 2) < 7.4) continue;
      const y = HALL.yE - 0.6 + 0.28 * Math.pow(a, 4);
      flat(out, 'paint', E, u - 0.12, u + 0.12, y, y + 0.17, 0.06, GOLD);
    }
  }
}

/** The curtain of the main hall: white cloth with chrysanthemum crests, drawn aside in the middle. */
function curtain(out, f, detail) {
  const z = -17.36,
    n = detail === 3 ? 14 : 7,
    hem = (x) => 2.3 + 1 * Math.exp(-Math.pow(x / 1.5, 2) * 1.1);
  for (let i = 0; i < n; i++) {
    const a = -6.9 + (13.8 * i) / n,
      b = -6.9 + (13.8 * (i + 1)) / n,
      w = detail === 3 ? (i % 2 ? 0.08 : 0) : 0,
      v = detail === 3 ? 0.08 - w : 0;
    quad(out, 'paint', f, [a, hem(a), z + w], [b, hem(b), z + v], [b, 4.24, z + v], [a, 4.24, z + w], WHITE);
  }
  if (detail < 2) return;
  for (const x of [-4.4, 4.4]) {
    const m = detail === 3 ? 16 : 8,
      p = (r, i) => [x + r * Math.cos((i * 2 * Math.PI) / m), 3.2 + r * Math.sin((i * 2 * Math.PI) / m), z + 0.14];
    for (let i = 0; i < m; i++) {
      quad(out, 'paint', f, p(0.5, i), p(0.5, i + 1), p(0.44, i + 1), p(0.44, i), INK);
      if (detail === 3) quad(out, 'paint', f, p(0.42, i + 0.4), p(0.42, i + 0.6), p(0.12, i + 0.7), p(0.12, i + 0.3), INK);
    }
  }
}

/** Behind the main hall: the cross hall, the long roof on the axis, the link and the sanctuary. */
function behind(out, detail) {
  const low = detail < 3 ? 1 : 2; // hidden among the other roofs
  const c = frame(0, -35.1, 0);
  K.base(out, c, 13.2, 3.9, -1.2, 0.5);
  K.walls(out, c, 12.7, 3.3, 0.5, 4.7, 5.2, 9, 2, ['beams', 'beams', 'beams', 'beams'], detail, { width: 0.32 });
  gabled(out, K, c, { half: 14.5, hz: 4.6, yE: 5.3, yR: 8.7, wz: 3.4, yW: 4.6, wall: WHITE }, detail);
  const l = frame(0, -35.2, 0, [1, 0]);
  K.walls(out, l, 7.2, 8.6, F, 4.8, 5.3, 4, 6, ['beams', 'beams', 'beams', 'beams'], low, { width: 0.32 });
  gabled(out, K, l, { half: 7.7, hz: 10.2, yE: 5.3, yR: 9.9, wz: 8.7, yW: 4.7, wall: WHITE, lift: 0 }, detail);
  const m = frame(0, -45.3, 0, [1, 0]);
  K.walls(out, m, 3.2, 3.2, 0.6, 4.8, 5.3, 2, 2, ['beams', 'white', 'beams', 'white'], low, { width: 0.32 });
  gabled(out, K, m, { half: 3.4, hz: 4.5, yE: 5.3, yR: 8.3, wz: 3.3, yW: 4.7, wall: WHITE, lift: 0 }, low);
  const s = frame(0, -49.1, 0);
  K.base(out, s, 4.8, 4.2, -1.2, 1.2);
  K.walls(out, s, 4, 3.3, 1.2, 5.6, 6.3, 3, 2, ['plain', 'plain', 'plain', 'plain'], detail, { width: 0.36, mid: 0.4 });
  K.arms(out, s, 4, 3.3, 5.6, 6.1, 0.8, detail, { step: 1.8 });
  irimoya(out, 'copper', s, { hx: 5.6, hz: 5, yE: 6.2, yR: 11.2, gx: 4, gable: 0.6, sag: 0.32, lift: 0.5, verge: 0.35 }, detail, K.look([4.1, 3.4, 0.3], { thick: 0.42, rafters: 0.5 }));
  K.top(out, s, 4.2, 11.15, 0.5, 0.48, detail);
}

/** The far view of everything on the hill: plain blocks under plain roofs. */
function farCourt(out) {
  const wall = (x0, z0, x1, z1, y, c = WHITE) => box(out, 'paint', frame(0, 0, 0), [x0, -1.4, z0], [x1, y, z1], c, { top: false });
  wall(-12.7, -42.6, 12.7, -31.8, 5.4);
  gabled(out, K, frame(0, -35.1, 0), { half: 14.5, hz: 4.6, yE: 5.1, yR: 8.7 }, 0);
  gabled(out, K, frame(0, -37, 0, [1, 0]), { half: 9.6, hz: 10.2, yE: 5.1, yR: 9.9 }, 0);
  K.far(out, frame(0, -49.1, 0), 5.6, 5, 4, -1.2, 5.9, 11.5, 4, 3.3, RED);
  wall(14, -46.5, 25.6, -18, 5.2);
  gabled(out, Y, frame(19.8, -31.8, 0, [1, 0]), { half: 14.6, hz: 7.4, yE: 5.5, yR: 10 }, 0);
  // The gate.
  for (const s of [-1, 1]) wall(s < 0 ? -4.6 : 2.1, 16.4, s < 0 ? -2.1 : 4.6, 21.4, 4.6, RED);
  wall(-4.6, 16.6, 4.6, 21.2, 5, WHITE);
  gabled(out, G, frame(0, 18.9, 0), { half: 7.15, hz: 4.7, yE: 4.55, yR: 8.3 }, 0);
  gabled(out, G, frame(0, 18.9, 0), { half: 9.7, hz: 4.2, yE: 3.55, yR: 6.3 }, 0);
  gabled(out, G, frame(0, 18.9, 0, [1, 0]), { half: 4.75, hz: 3.7, yE: 4.8, yR: 7.6 }, 0);
  // Galleries and the long south hall.
  for (const [x, z, half, hz, wz, d] of [[17.6, 19.2, 7.8, 3.4, 2.3, [0, 1]], [-14, 19, 4.2, 3.7, 2.6, [0, 1]], [22.4, 0, 15.6, 3.9, 2.8, [1, 0]]]) {
    const f = frame(x, z, 0, d);
    box(out, 'paint', f, [-half + 0.3, -1.4, -wz], [half - 0.3, 3.1, wz], RED, { top: false });
    gabled(out, G, f, { half, hz, yE: 2.7, yR: 4.7 }, 0);
  }
  box(out, 'paint', frame(-26.4, -2.6, 0, [1, 0]), [-25.1, -1.4, -6], [25.1, 3.9, 6], WHITE, { top: false });
  gabled(out, T, frame(-26.4, -2.6, 0, [1, 0]), { half: 25.5, hz: 7.2, yE: 3.5, yR: 6.7 }, 0);
}

/** The Sanno Yume Court: a gable end over a wave-shaped porch eave, white panels between red beams. */
function yume(out, detail) {
  const f = frame(19.8, -31.8, 0, [1, 0]),
    c = frame(19.8, -32.05, 0, [1, 0]),
    g = frame(19.8, 0, 0),
    zw = -18.3, // the front wall
    F1 = 0.95,
    at = (y) => Math.min(-18.8, -18.8 - (y - 7) * 1.1);
  box(out, 'stone', g, [-6.4, -1.4, -47], [6.4, F1, -17.85], STONE, { topColor: PAVE });
  Y.walls(out, c, 13.75, 5.8, F1, 5.35, 5.9, 9, 4, ['beams', 'beams', 'beams', 'beams'], detail, { width: 0.36 });
  irimoya(out, 'copper', f, { hx: 15.1, hz: 7.4, yE: 5.95, yR: 9.95, gx: 12.7, gable: 0.68, sag: 0.3, lift: 0.42, verge: 0.4 }, detail, Y.look([13.7, 5.9, 0.3], { thick: 0.38, rafters: 0.6 }));
  Y.top(out, f, 12.9, 9.9, 0.45, 0.42, detail);
  // The porch eave: straight at both ends, a wave with its own crest in the middle.
  for (const s of [-1, 1]) wave(out, Y, frame(19.8 + s * 4.4, 0, 0), { half: 0.9, w: 0.9, rise: 0, yE: 5.72, yB: 6.35, z1: -15.6, depth: -17, at, thick: 0.3, board: 0.34 }, detail);
  wave(out, Y, g, { half: 3.7, w: 3.1, rise: 0.85, yE: 5.85, yB: 6.6, z1: -15.35, depth: -17, at, thick: 0.36, board: 0.48 }, detail);
  quad(out, 'paint', g, [-5.25, 5.4, zw], [5.25, 5.4, zw], [5.25, 5.08, -15.75], [-5.25, 5.08, -15.75], SOFFIT);
  if (detail > 1) crest(out, Y, g, [0, 9.98, -18.6], 0.72, detail);
  // The front: a wide lattice screen on the axis, black doors to its left, an open entrance to its right.
  const S = side(g, [-5.8, zw], [5.8, zw]),
    fill = (x0, x1, y0, y1, d, col) => flat(out, 'paint', S, 5.8 + x0, 5.8 + x1, y0, y1, d, col),
    beam = (x0, x1, y0, y1, d, col = RED) => slab(out, 'paint', S, 5.8 + x0, 5.8 + x1, y0, y1, 0, d, col);
  fill(-2.25, 2.25, F1, 3.7, 0.16, DARK);
  if (detail < 2) return;
  fill(-5.6, 5.6, F1, 5.2, 0.13, WHITE);
  for (const x of [-5.7, -3.15, 3.15, 5.7]) {
    lathe(out, 'paint', g.xz(x, zw + 0.3), [[x > 5 ? 0 : F1, 0.27, 0.27], [5.1, 0.27, 0.27]], detail === 3 ? 12 : 6, RED);
    box(out, 'paint', g, [x - 0.36, 5, zw], [x + 0.36, 5.4, zw + 0.62], RED, { bottom: true });
    box(out, 'paint', g, [x - 0.13, 4.95, zw + 0.3], [x + 0.13, 5.25, -17], RED, { bottom: true });
  }
  beam(-3.5, 3.5, 3.72, 4.22, 0.52);
  for (const s of [-1, 1]) beam(s > 0 ? 3.15 : -6, s > 0 ? 6 : -3.15, 3.56, 4.04, 0.5);
  beam(-5.95, 5.95, 5, 5.3, 0.45);
  for (const s of [-1, 1]) beam(s * 2.33 - 0.09, s * 2.33 + 0.09, F1, 3.75, 0.24);
  // Doors with panes on the left; steps go up inside the entrance on the right.
  fill(-5.1, -3.5, F1, 3.4, 0.17, INK);
  fill(3.5, 5.25, F1, 3.56, 0.17, DARK);
  box(out, 'stone', g, [3.35, -1, -17.9], [5.4, F1 / 2, -17.5], PAVE);
  // The name board leans out over the screen.
  quad(out, 'paint', g, [-1.25, 4, zw + 0.58], [1.25, 4, zw + 0.58], [1.25, 4.72, zw + 0.78], [-1.25, 4.72, zw + 0.78], rgb('4a3223'));
  quad(out, 'paint', g, [1.25, 4.72, zw + 0.68], [-1.25, 4.72, zw + 0.68], [-1.25, 4.72, zw + 0.78], [1.25, 4.72, zw + 0.78], rgb('4a3223'));
  // The low red railing before the screen.
  railing(out, g, [[-3.05, -17.95], [3.05, -17.95]], F1, detail, { color: RED, slot: 'paint', h: 0.55, caps: false, gap: 1.2 });
  if (detail < 3) return;
  for (let i = 1; i < 30; i++) fill(-2.25 + (4.5 * i) / 30 - 0.03, -2.25 + (4.5 * i) / 30 + 0.03, F1, 3.7, 0.19, i % 7.5 === 0 || i === 7 || i === 22 ? INK : rgb('44423f'));
  for (let i = 1; i < 18; i++) fill(-2.25, 2.25, F1 + (2.75 * i) / 18 - 0.03, F1 + (2.75 * i) / 18 + 0.03, 0.19, rgb('44423f'));
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) for (let k = 0; k < 6; k++) fill(-4.3 + s * 0.42 - 0.28 + i * 0.3, -4.3 + s * 0.42 - 0.02 + i * 0.3, 2 + k * 0.22, 2.18 + k * 0.22, 0.19, rgb('b9bcb9'));
  fill(-4.32, -4.28, F1, 3.4, 0.2, rgb('57554f'));
  for (let i = 0; i < 5; i++) {
    const x = -1 + i * 0.44;
    quad(out, 'paint', g, [x, 4.2, zw + 0.66], [x + 0.28, 4.2, zw + 0.66], [x + 0.28, 4.52, zw + 0.75], [x, 4.52, zw + 0.75], GOLD);
  }
  // The iron lantern under the eave.
  lathe(out, 'paint', g.xz(-4.3, -17.1), [[4.2, 0.18, 0.18], [4.22, 0.24, 0.24], [4.56, 0.24, 0.24], [4.58, 0.36, 0.36], [4.72, 0.08, 0.08], [5.2, 0.02, 0.02]], 6, INK);
}

// ---------------------------------------------------------------------------------- the gate and the galleries

/** The gate: a raised middle roof parted by a pointed gable, two lower roofs beside it, guardians behind green rails. */
function gate(out, detail) {
  const f = frame(0, 18.9, 0),
    at = slope(0, 4.65, 7.95, 4.8, 0.3),
    Z = 2.3,
    IN = 2.1,
    EX = 4.55,
    E2 = 7,
    HEAD = 3.35;
  box(out, 'stone', f, [-9.9, -1.2, -3.9], [9.9, 0.12, 3.9], STONE, { topColor: PAVE });
  for (const s of [-1, 1]) {
    // Three roofs on each side: the raised one, a middle one that runs in under it, and a low one at the end.
    gabled(out, G, frame(s * 4.15, 18.9, 0), { half: 3, hz: 4.65, yE: 4.8, yR: 7.95, wz: Z, yW: 4, wall: WHITE, crestH: 0.5, lift: 0.3 }, detail);
    gabled(out, G, frame(s * 6.3, 18.9, 0), { half: 3.38, hz: 4.15, yE: 3.76, yR: 6.1, wz: Z, yW: 3.5, wall: WHITE, crestH: 0.4, lift: 0.36 }, detail);
    gabled(out, G, frame(s * 7.85, 19.05, 0), { half: 1.8, hz: 3.6, yE: 2.92, yR: 4.65, wz: Z, yW: 3, wall: WHITE, crestH: 0.34, lift: 0.14, thick: 0.28 }, detail);
  }
  for (const d of [-1, 1]) dormer(out, G, frame(0, 18.9, 0, [0, d]), { zf: 4.72, W: 3.7, yT: 7.4, yF: 4.95, at, k: 0.8, sag: 0.42, tip: 0.8 }, detail);
  const n = pick(detail, 0, 5, 8, 14);
  for (const s of [-1, 1]) {
    for (const x of [IN, EX]) for (const z of detail > 1 ? [-Z, 0, Z] : [-Z, Z]) post(out, 'paint', f, s * x, z, 0.1, x === IN ? 4.7 : HEAD + 0.1, 0.27, n, RED);
    const [a, b] = s < 0 ? [-EX, -IN] : [IN, EX];
    // The guardian's room: closed at the sides, a pane in front of the figure, green rails below.
    for (const x of [IN, EX]) box(out, 'paint', f, [s * x - 0.06, 0.12, -Z], [s * x + 0.06, HEAD, Z], RED, { top: false });
    box(out, 'paint', f, [a, 0.12, -0.08], [b, HEAD, 0.08], DARK, { top: false });
    box(out, 'paint', f, [a, HEAD, -Z + 0.02], [b, 5.2, Z - 0.02], WHITE, { bottom: true, top: false });
    for (const e of [-1, 1]) {
      const S = side(f, e > 0 ? [a, Z] : [b, -Z], e > 0 ? [b, Z] : [a, -Z]),
        l = b - a;
      slab(out, 'paint', S, 0, l, HEAD - 0.28, HEAD + 0.02, -0.15, 0.15, RED);
      if (detail === 1) {
        flat(out, 'paint', S, 0, l, 0.4, 1.65, 0.02, MINT);
        continue;
      }
      flat(out, 'paint', S, 0, l, 0.4, HEAD - 0.28, -0.5, rgb('5c5550'));
      slab(out, 'paint', S, 0, l, 0.12, 0.45, -0.14, 0.14, RED);
      slab(out, 'paint', S, 0, l, 3.72, 3.97, -0.02, 0.16, RED);
      const m = detail === 3 ? 13 : 7;
      for (let i = 0; i < m; i++) slab(out, 'paint', S, 0.25 + ((l - 0.5) * (i + 0.14)) / m, 0.25 + ((l - 0.5) * (i + 0.86)) / m, 0.45, Math.abs(i - (m - 1) / 2) < m * 0.17 ? 1.76 : 1.6, 0.02, 0.09, MINT, { bottom: false });
      guardian(out, f, (a + b) / 2, e * (Z - 0.95), e, detail);
    }
    // The open passage under the lower roof, its beam and short curtain.
    for (const z of detail > 1 ? [-Z, Z] : [Z]) box(out, 'paint', f, [Math.min(s * EX, s * E2), HEAD - 0.32, z - 0.13], [Math.max(s * EX, s * E2), HEAD, z + 0.13], RED, { bottom: true });
    box(out, 'paint', f, [Math.min(s * EX, s * E2), HEAD - 0.02, -Z], [Math.max(s * EX, s * E2), 3.75, Z], WHITE, { bottom: true, top: false });
    if (detail > 1) for (const e of [-1, 1]) cloth(out, f, Math.min(s * EX, s * E2) + 0.3, Math.max(s * EX, s * E2) - 0.3, e * 0.2, e, 2.35, 3.03, detail);
    box(out, 'paint', f, [Math.min(s * E2, s * 9.6), 0.12, -Z], [Math.max(s * E2, s * 9.6), 3.5, Z], WHITE, { top: false });
    if (detail > 1) for (const e of [-1, 1]) {
      const [p, q] = [Math.min(s * E2, s * 9.7), Math.max(s * E2, s * 9.7)],
        S = side(f, e > 0 ? [p, Z] : [q, -Z], e > 0 ? [q, Z] : [p, -Z]);
      G.run(out, S, 0, q - p, 1, 0.12, 3, detail, 'window', { width: 0.4 });
    }
  }
  // Over the middle passage: the red lintel, a white frieze and red bars up to the gable.
  box(out, 'paint', f, [-IN, 4.55, -Z], [IN, 5.4, Z], DEEP, { bottom: true, top: false });
  for (const e of [-1, 1]) {
    const S = side(f, e > 0 ? [-IN, Z] : [IN, -Z], e > 0 ? [IN, Z] : [-IN, -Z]),
      l = 2 * IN;
    slab(out, 'paint', S, 0, l, HEAD - 0.05, HEAD + 0.32, -0.16, 0.2, RED);
    slab(out, 'paint', S, 0, l, HEAD + 0.32, HEAD + 0.84, -0.08, 0.02, WHITE);
    slab(out, 'paint', S, 0, l, HEAD + 0.84, HEAD + 1.15, -0.12, 0.16, RED);
    slab(out, 'paint', S, 0, l, HEAD + 1.15, 5.35, -0.08, 0, DEEP, { top: false });
    if (detail < 2) continue;
    const m = detail === 3 ? 12 : 6;
    for (let i = 0; i < m; i++) slab(out, 'paint', S, 0.15 + ((l - 0.3) * (i + 0.2)) / m, 0.15 + ((l - 0.3) * (i + 0.8)) / m, HEAD + 1.15, 5.2, 0, 0.1, RED, { top: false, bottom: false });
    // Coloured carvings in the frieze and at the ends of the lintel.
    const c = l / 2,
      q = (u, v, d = 0.08) => S.q(u, v, d);
    quad(out, 'paint', f, q(c - 0.95, HEAD + 0.34), q(c + 0.95, HEAD + 0.34), q(c + 0.35, HEAD + 0.8), q(c - 0.35, HEAD + 0.8), rgb('4f7fae'));
    quad(out, 'paint', f, q(c - 0.4, HEAD + 0.36, 0.11), q(c + 0.4, HEAD + 0.36, 0.11), q(c + 0.2, HEAD + 0.78, 0.11), q(c - 0.2, HEAD + 0.78, 0.11), GOLD);
    for (const s of [-1, 1]) quad(out, 'paint', f, ...((s > 0 ? [q(c + 1.15, HEAD - 0.37, 0.14), q(l - 0.2, HEAD - 0.37, 0.14), q(l - 0.2, HEAD - 0.05, 0.14), q(c + 1.15, HEAD - 0.05, 0.14)] : [q(0.2, HEAD - 0.37, 0.14), q(c - 1.15, HEAD - 0.37, 0.14), q(c - 1.15, HEAD - 0.05, 0.14), q(0.2, HEAD - 0.05, 0.14)])), MINT);
  }
  if (detail < 2) return;
  cloth(out, f, -1.75, 1.75, -0.2, -1, 2.53, 3.2, detail);
  cloth(out, f, -1.75, 1.75, 0.2, 1, 2.53, 3.2, detail);
  box(out, 'paint', f, [-1.9, 3.15, -0.12], [1.9, 3.35, 0.12], RED, { bottom: true });
  for (const s of [-1, 1]) box(out, 'paint', f, [s * 1.88 - 0.05, 0.12, -1.6], [s * 1.88 + 0.05, 2.9, 0.1], DEEP);
  // The blue name boards in their gilt frames, over the passage on both sides.
  for (const e of [-1, 1]) {
    const b = (x0, y0, x1, y1, z0, z1, c) => box(out, 'paint', f, [x0, y0, e > 0 ? Z + z0 : -Z - z1], [x1, y1, e > 0 ? Z + z1 : -Z - z0], c, { bottom: true });
    b(-0.6, 4.05, 0.6, 5.55, 0.55, 0.72, rgb('8d6f3a'));
    b(-0.76, 5.45, 0.76, 5.65, 0.5, 0.76, GOLD);
    for (const s of [-1, 1]) b(s * 0.5 - 0.16, 3.93, s * 0.5 + 0.16, 4.11, 0.52, 0.76, GOLD);
    b(-0.31, 4.3, 0.31, 5.38, 0.72, 0.76, rgb('2f55b0'));
    if (detail === 3) for (const [i, y] of [5.14, 4.9, 4.66, 4.44].entries()) b(-0.11, y - 0.07, 0.11, y + (i ? 0.07 : 0.09), 0.76, 0.79, GOLD);
  }
  // Hanging lanterns beside the inner posts, and gilt caps on the beam ends.
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    lathe(out, 'paint', f.xz(s * 2.6, e * (Z + 0.55)), [[3.6, 0.2, 0.2], [3.62, 0.27, 0.27], [3.98, 0.27, 0.27], [4, 0.4, 0.4], [4.18, 0.1, 0.1], [4.33, 0.02, 0.02]], 6, INK);
    lathe(out, 'paint', f.xz(s * 2.6, e * (Z + 0.55)), [[3.68, 0.285, 0.285], [3.92, 0.285, 0.285]], 6, rgb('e9dfc4'));
    for (const [x, y] of [[IN, 3.25], [EX, 3.25], [2.9, 4.46], [5.6, 4.46]]) box(out, 'paint', f, [s * x - 0.13, y - 0.12, e > 0 ? Z + 0.28 : -Z - 0.4], [s * x + 0.13, y + 0.18, e > 0 ? Z + 0.4 : -Z - 0.28], GOLD, { bottom: true });
    for (const [x, y, z] of [[2.9, 4.3, 0.28], [5.6, 4.3, 0.28]]) box(out, 'paint', f, [s * x - 0.1, y, e > 0 ? 0 : -Z - z], [s * x + 0.1, y + 0.26, e > 0 ? Z + z : 0], RED, { bottom: true });
  }
}
/** A seated guardian in court robes. */
function guardian(out, f, x, z, e, detail) {
  const n = detail === 3 ? 10 : 5,
    blob = (dz, y0, y1, rx, rz, c) => lathe(out, 'paint', f.xz(x, z + dz * e), [[y0, rx, rz], [y0 + (y1 - y0) * 0.6, rx * 0.8, rz * 0.8], [y1, rx * 0.2, rz * 0.2]], n, c);
  box(out, 'paint', f, [x - 0.8, 0.12, z - 0.45], [x + 0.8, 0.9, z + 0.45], INK);
  blob(0, 0.9, 1.75, 0.68, 0.42, rgb('7fae92'));
  blob(-0.05, 1.3, 2.3, 0.45, 0.32, rgb('b98352'));
  blob(0, 2.15, 2.55, 0.16, 0.16, rgb('e3cbb2'));
  blob(-0.03, 2.48, 2.85, 0.13, 0.12, INK);
}
/** A short white curtain in panels with a crest on each. */
function cloth(out, f, x0, x1, z, e, y0, y1, detail) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.62)),
    S = side(f, e > 0 ? [x0, z] : [x1, z], e > 0 ? [x1, z] : [x0, z]);
  if (detail < 3) return flat(out, 'paint', S, 0, x1 - x0, y0, y1, 0, WHITE);
  for (let i = 0; i < n; i++) {
    const w = (x1 - x0) / n,
      c = w * (i + 0.5),
      m = (y0 + y1) / 2;
    flat(out, 'paint', S, w * i + 0.03, w * (i + 1) - 0.03, y0, y1, 0, WHITE);
    quad(out, 'paint', f, S.q(c, m - 0.16, 0.015), S.q(c + 0.16, m, 0.015), S.q(c, m + 0.16, 0.015), S.q(c - 0.16, m, 0.015), rgb('8b8580'));
  }
}

/** The galleries round the court and the long tiled hall on its south side. */
function galleries(out, detail) {
  const o = { h: 2.75, rise: 1.75, eave: 1, floor: 0.15, front: 'window', back: 'window', step: 2.7 };
  G.gallery(out, [9.6, 15.8, 25.8, 22.6], 0, o, detail);
  G.gallery(out, [-18.3, 15.3, -9.7, 22.7], 0, o, detail);
  N.gallery(out, [18.4, -7.4, 26.3, 16.4], 0, { ...o, back: 'beams' }, detail);
  canopy(out, detail);
  trellis(out, detail);
  G.gallery(out, [-21, -29.6, -11.9, -23.4], 0, { ...o, h: 2.6, rise: 1.4 }, Math.min(detail, detail === 2 ? 1 : 2));
  T.gallery(out, [-33.8, -28, -19.2, 22.9], 0, { h: 3.5, rise: 3.1, eave: 1.3, floor: 0.3, front: 'window', back: 'window', step: 3.2 }, detail);
  southGate(out, detail);
  // The small roofed stand at the south-west corner of the court.
  const s = frame(-14.75, -10.2, 0);
  for (const x of [-1.9, 1.9]) for (const z of [-1.9, 1.9]) box(out, 'paint', s, [x - 0.11, -0.5, z - 0.11], [x + 0.11, 2.8, z + 0.11], RED, { top: false });
  gabled(out, G, frame(-14.75, -10.2, 0, [1, 0]), { half: 2.5, hz: 2.5, yE: 2.75, yR: 3.7, wz: 1.95, yW: 2.5, lift: 0, thick: 0.24, crestH: 0.2, drop: 0.25 }, Math.min(detail, 2));
}

/** Beside the Yume Court the gallery narrows to a wall with barred windows, under a pale canopy on posts. */
function canopy(out, detail) {
  const g = frame(0, 0, 0),
    [z0, z1] = [-18, -7.3];
  box(out, 'paint', g, [26, -0.4, z0], [26.24, 2.95, z1], WHITE);
  const at = (x, y, z) => [x, y + (x - 20.4) * 0.055, z],
    pale = rgb('c3cfcb'),
    rim = [[20.4, z0 + 1.4], [20.4, z1], [26.5, z1], [26.5, z0 + 1.4]];
  quad(out, 'copper', g, ...rim.map(([x, z]) => at(x, 2.72, z)), pale);
  quad(out, 'copper', g, ...[...rim].reverse().map(([x, z]) => at(x, 2.62, z)), rgb('a9b4b0'));
  for (let i = 0; i < 4; i++) {
    const [p, q] = [rim[i], rim[(i + 1) % 4]];
    quad(out, 'copper', g, at(p[0], 2.62, p[1]), at(q[0], 2.62, q[1]), at(q[0], 2.72, q[1]), at(p[0], 2.72, p[1]), pale);
  }
  if (!detail) return;
  for (const [y0, y1] of [[-0.4, 0.25], [0.85, 1.05], [2.3, 2.6]]) box(out, 'paint', g, [25.9, y0, z0], [26.1, y1, z1], RED);
  for (const z of row(pick(detail, 2, 2, 4, 4), z0 + 0.1, z1 - 0.1)) box(out, 'paint', g, [25.88, -0.4, z - 0.09], [26.1, 2.6, z + 0.09], RED);
  for (const z of row(pick(detail, 1, 1, 2, 3), z0 + 1.9, z1 - 0.5)) {
    box(out, 'paint', g, [25, -0.4, z - 0.08], [25.16, 2.92, z + 0.08], RED);
    if (detail > 1) box(out, 'paint', g, [20.7, 2.5, z - 0.06], [25.9, 2.66, z + 0.06], RED, { bottom: true });
  }
  if (detail > 1) for (const z of row(3, z0 + 1.4, z1 - 1.4)) flat(out, 'paint', side(g, [25.94, z - 1.1], [25.94, z + 1.1]), 0, 2.2, 1.05, 2.3, 0, MINT);
}

/** The wisteria trellis along the north side of the court: bare beams reaching out from posts beside the gallery. */
function trellis(out, detail) {
  const g = frame(0, 0, 0),
    [x0, x1] = [15.5, 18.9],
    wood = rgb('6f625c');
  if (detail < 2) return box(out, 'paint', g, [x0, 2.34, -6.5], [x1, 2.5, 15.2], wood, { bottom: true });
  for (const z of row(detail + 1, -6, 14.7)) {
    box(out, 'paint', g, [17.82, -0.4, z - 0.08], [17.98, 2.3, z + 0.08], wood, { top: false });
    if (detail === 2) box(out, 'paint', g, [x0, 2.32, z - 0.06], [x1, 2.52, z + 0.06], wood, { bottom: true });
  }
  for (const x of [15.9, 17.9]) box(out, 'paint', g, [x - 0.07, 2.2, -6.5], [x + 0.07, 2.36, 15.2], wood, { bottom: true });
  if (detail === 3) for (const z of row(24, -6.4, 15.1)) box(out, 'paint', g, [x0, 2.32, z - 0.05], [x1, 2.52, z + 0.05], wood, { bottom: true });
}

/** Evenly spaced positions, both ends included. */
const row = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** The south gate, a passage through the tiled hall under a low gable that looks away from the court. */
function southGate(out, detail) {
  const f = frame(-26.5, 7.4, 0, [-1, 0]),
    r = frame(-31.2, 7.4, 0),
    wood = rgb('6d4a3a'),
    zw = 6;
  gabled(out, T, r, { half: 3.1, hz: 3.75, yE: 3.5, yR: 5.35, wz: 2.6, yW: 3.2, wall: WHITE, crestH: 0.3, lift: 0.1, thick: 0.26, drop: 0.36 }, detail);
  // The passage: a dark way through, brown posts and lintel, doors folded back, the name board in the gable.
  for (const e of [-1, 1]) flat(out, 'paint', side(f, e > 0 ? [-1.25, zw] : [1.25, -zw], e > 0 ? [1.25, zw] : [-1.25, -zw]), 0, 2.5, 0.05, 2.95, 0.16, DARK);
  for (const s of [-1, 1]) box(out, 'paint', f, [s * 1.55 - 0.3, 0, zw - 0.1], [s * 1.55 + 0.3, 3.3, zw + 0.24], wood, { top: false });
  box(out, 'paint', f, [-2.65, 2.95, zw - 0.1], [2.65, 3.35, zw + 0.3], wood, { bottom: true });
  if (detail < 2) return;
  for (const s of [-1, 1]) box(out, 'paint', f, [s * 1.2 - 0.05, 0.05, zw + 0.1], [s * 1.2 + 0.05, 2.9, zw + 1], INK);
  box(out, 'paint', f, [-0.36, 3.4, 7.9], [0.36, 4.35, 8], INK, { bottom: true });
  if (detail === 3) for (let i = 0; i < 4; i++) box(out, 'paint', f, [-0.1, 4.05 - i * 0.2, 7.99], [0.1, 4.19 - i * 0.2, 8.02], GOLD);
}

/** One of the pair of tall bronze lanterns on stepped granite drums. */
function lantern(out, x, z, detail) {
  const n = pick(detail, 0, 6, 10, 18),
    m = pick(detail, 0, 6, 8, 16);
  for (const [r, y0, y1] of detail > 1 ? [[1.02, -0.4, 0.42], [0.88, 0.42, 0.84], [0.74, 0.84, 1.24]] : [[0.88, -0.4, 1.24]]) lathe(out, 'stone', [x, z], [[y0, r, r], [y1, r, r]], n, detail > 1 && y0 === 0.42 ? STONE : PAVE);
  if (detail === 1) return lathe(out, 'paint', [x, z], [[1.24, 0.5, 0.5], [1.7, 0.3, 0.3], [2.6, 0.45, 0.45], [2.75, 0.75, 0.75], [3.72, 0, 0]], 6, BRONZE);
  lathe(out, 'paint', [x, z], [[1.24, 0.6, 0.6], [1.36, 0.6, 0.6], [1.42, 0.46, 0.46], [1.62, 0.4, 0.4], [1.8, 0.24, 0.24], [2, 0.3, 0.3], [2.15, 0.22, 0.22], [2.3, 0.46, 0.46], [2.38, 0.46, 0.46], [2.42, 0.32, 0.32], [2.9, 0.32, 0.32]], m, BRONZE);
  lathe(out, 'paint', [x, z], [[2.88, 0.3, 0.3], [2.84, 0.78, 0.78], [2.92, 0.8, 0.8], [3.06, 0.4, 0.4], [3.2, 0.2, 0.2], [3.3, 0.24, 0.24], [3.46, 0.2, 0.2], [3.56, 0.1, 0.1], [3.72, 0, 0]], m, rgb('4d5a53'));
  const f = frame(x, z, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      c = Math.cos(a),
      s = Math.sin(a);
    // The curled feet of the canopy, and the lit panes of the fire box.
    bar(out, 'paint', f, [c * 0.7, 2.95, s * 0.7], [c * 0.98, 3.05, s * 0.98], 0.1, 0.08, BRONZE, 0.06, true);
    if (detail === 3) bar(out, 'paint', f, [c * 0.93, 3.05, s * 0.93], [c * 0.86, 3.22, s * 0.86], 0.1, 0.05, BRONZE, 0.03, true);
  }
}

/** The Inari hall on the north side: a low front hall under two small gables, and the red torii before it. */
function inari(out, detail) {
  const f = frame(44.4, -29.5, 0, [-1, 0]),
    at = slope(0, 4.7, 5.6, 3.1, 0.3);
  if (!detail) return I.far(out, f, 7.2, 4.6, 7.1, -1, 2.9, 5.5, 6, 3.6, RED);
  I.base(out, f, 6.4, 4.2, -1, 0.15);
  I.walls(out, f, 5.9, 3.3, 0.15, 2.75, 3.1, 6, 3, ['plain', 'beams', 'beams', 'beams'], detail, { width: 0.26, core: rgb('9d3426') });
  gabled(out, I, f, { half: 7.2, hz: 4.7, yE: 3.1, yR: 5.6, wz: 3.4, yW: 2.8, thick: 0.24, lift: 0.14, crestH: 0.3, wall: rgb('9d3426'), drop: 0.35 }, detail);
  for (const x of [-3, 3]) dormer(out, I, frame(...f.xz(x, 0), 0, [-1, 0]), { zf: 2.75, W: 2.4, yT: 5.75, yF: 4.15, at, k: 0.5, sag: 0.42, fill: false }, detail);
  // Three doorways: black doors folded open, white curtains with crests.
  const S = side(f, [-5.9, 3.3], [5.9, 3.3]);
  for (const c of [-3.6, 0, 3.6]) {
    flat(out, 'paint', S, 5.9 + c - 1.3, 5.9 + c + 1.3, 0.15, 2.4, 0.12, DARK);
    if (detail < 2) continue;
    cloth(out, frame(...f.xz(0, 3.46), 0, [-1, 0]), c - 1.3, c + 1.3, 0, 1, 1.85, 2.4, detail);
    for (const s of [-1, 1]) {
      box(out, 'paint', f, [c + s * 1.35 - 0.05, 0.18, 3.35], [c + s * 1.35 + 0.05, 2.35, 4.15], INK);
      if (detail === 3) box(out, 'paint', f, [c + s * 1.35 - 0.06, 1.15, 3.45], [c + s * 1.35 + 0.06, 2.2, 4.05], rgb('cdbfa6'), { top: false });
    }
  }
  // The two small sanctuaries behind the hall.
  for (const z of [-32.75, -26.1]) {
    const g = frame(51.2, z, 0, [-1, 0]);
    I.base(out, g, 1.6, 1.7, -1, 0.5);
    I.walls(out, g, 1.25, 1.2, 0.5, 2.6, 3, 1, 1, ['door', 'plain', 'plain', 'plain'], Math.min(detail, 2), { width: 0.2, core: rgb('9d3426') });
    gabled(out, I, g, { half: 2.05, hz: 2, yE: 2.75, yR: 4.3, wz: 1.25, yW: 2.5, thick: 0.2, lift: 0.08, crestH: 0.22, wall: rgb('9d3426'), drop: 0.25 }, Math.min(detail, 2));
  }
  torii(out, frame(36.3, -28.2, 0, [-1, 0]), { half: 1.95, h: 4.9, r: 0.22, color: rgb('c6402c'), slot: 'paint', foot: 0.2 }, detail);
}
/** A plain vermilion torii: straight round posts with collars, a tie beam with wedges, a curved double lintel. */
function torii(out, f, { half, h, r, color, slot, foot }, detail) {
  const n = pick(detail, 4, 6, 10, 18);
  for (const s of [-1, 1]) {
    lathe(out, slot, f.xz(s * half, 0), [[f.y - 0.6, r * 1.08, r * 1.08], [f.y + h * 0.83, r * 0.95, r * 0.95]], n, color);
    if (detail < 2) continue;
    lathe(out, 'stone', f.xz(s * half, 0), [[f.y - 0.6, r * 1.7, r * 1.7], [f.y + foot * 0.7, r * 1.7, r * 1.7], [f.y + foot, r * 1.4, r * 1.4]], n, PAVE);
    lathe(out, slot, f.xz(s * half, 0), [[f.y + h * 0.8, r * 1.35, r * 1.35], [f.y + h * 0.83, r * 1.35, r * 1.35]], n, color);
    for (const e of [-1, 1]) box(out, slot, f, [s * half + e * r * 1.7 - r * 0.75, h * 0.73, -r * 0.3], [s * half + e * r * 1.7 + r * 0.75, h * 0.76, r * 0.3], color);
  }
  box(out, slot, f, [-half * 1.75, h * 0.64, -r * 0.42], [half * 1.75, h * 0.735, r * 0.42], color, { bottom: true });
  if (detail) box(out, slot, f, [-r * 0.7, h * 0.73, -r * 0.4], [r * 0.7, h * 0.84, r * 0.4], color);
  bow(out, slot, f, half * 1.95, h * 0.83, h * 0.905, r * 0.9, h * 0.035, color, pick(detail, 2, 2, 8, 14), { slant: 0.4 });
  bow(out, slot, f, half * 2.08, h * 0.905, h * 0.965, r * 1.25, h * 0.035, color, pick(detail, 2, 2, 8, 14), { slant: 0.4, topColor: BLACKISH });
}

/** Round rows of tiles running down both slopes of a gabled roof. */
function tileRows(out, f, { half, hz, yE, yR, sag, lift }, step) {
  const n = Math.round((2 * half) / step),
    c = rgb('a2a6ab');
  for (const s of [1, -1]) for (let i = 0; i <= n; i++) {
    const x = s * (-half + (2 * half * i) / n),
      p = (t, u, up) => [x + s * u, yR - (yR - yE) * fall(t, sag) + lift * Math.pow(x / half, 4) * Math.pow(t, 3) + up, s * hz * t];
    for (let j = 0; j < 4; j++) {
      const [a, b] = [0.03 + 0.24 * j, 0.03 + 0.24 * (j + 1)].map((t) => Math.min(1, t));
      quad(out, 'tile', f, p(b, -0.09, 0), p(b, 0, 0.11), p(a, 0, 0.11), p(a, -0.09, 0), c);
      quad(out, 'tile', f, p(b, 0, 0.11), p(b, 0.09, 0), p(a, 0.09, 0), p(a, 0, 0.11), c);
    }
    box(out, 'tile', f, [x - 0.09, yE + lift * Math.pow(x / half, 4) - 0.15, s > 0 ? hz - 0.05 : -hz - 0.04], [x + 0.09, yE + lift * Math.pow(x / half, 4) + 0.1, s > 0 ? hz + 0.04 : -hz + 0.05], c);
  }
}

/** The treasure hall: walls of white three-cornered logs with gilt ends, black timber and a grey tiled gable roof. */
function treasure(out, detail) {
  const f = frame(-22.3, 43.7, -0.6, [0, -1]),
    r = frame(-22.3, 43.7, -0.6, [1, 0]),
    X = 4.9,
    Z = 6.1,
    F0 = 0.95,
    cream = rgb('ddd3c4');
  if (!detail) {
    box(out, 'paint', f, [-X, -5.4, -Z], [X, 5, Z], cream, { top: false });
    return gabled(out, H, r, { half: 7.8, hz: 6.9, yE: 4.2, yR: 7.8 }, 0);
  }
  box(out, 'stone', f, [-X - 0.8, -5.4, -Z - 0.8], [X + 0.8, 0.12, Z + 0.8], STONE, { topColor: PAVE });
  box(out, 'paint', f, [-X, 0.1, -Z], [X, 5.1, Z], cream, { top: false });
  gabled(out, H, r, { half: 7.9, hz: 6.9, yE: 4.3, yR: 7.5, wz: X, yW: 4.6, thick: 0.34, lift: 0.4, sag: 0.4, crestH: 0.42, drop: 0.6 }, detail);
  if (detail === 3) tileRows(out, r, { half: 7.75, hz: 6.9, yE: 4.3, yR: 7.5, sag: 0.4, lift: 0.4 }, 0.36);
  const A = around(f, X, Z);
  for (const [k, S] of A.entries()) {
    const l = S.length;
    slab(out, 'paint', S, -0.12, l + 0.12, F0, F0 + 0.3, 0, 0.2, INK);
    slab(out, 'paint', S, -0.12, l + 0.12, 3.45, 3.72, 0, 0.2, INK);
    if (detail === 1) continue;
    slab(out, 'paint', S, -0.15, l + 0.15, 4.75, 5.05, 0, 0.24, INK);
    for (const u of [0, l / 3, (2 * l) / 3, l]) slab(out, 'paint', S, u - 0.16, u + 0.16, 3.7, 4.8, 0, 0.18, INK, { top: false, bottom: false });
    for (const u of [0, l]) slab(out, 'paint', S, u - 0.16, u + 0.16, 0.1, F0, 0, 0.16, INK, { top: false, bottom: false });
    // Eight courses of logs, wedge-shaped in section, their ends sheathed in gilt.
    const rows = detail === 3 ? 8 : 4,
      h = (3.45 - F0 - 0.3) / rows,
      parts = k === 0 ? [[0.02, l / 2 - 1.35], [l / 2 + 1.35, l - 0.02]] : [[0.02, l - 0.02]];
    for (const [a, b] of parts) for (let i = 0; i < rows; i++) {
      const y = F0 + 0.3 + h * i,
        log = (u0, u1, d, c) => {
          quad(out, 'paint', f, S.q(u0, y, 0.02), S.q(u1, y, 0.02), S.q(u1, y + h / 2, d), S.q(u0, y + h / 2, d), c);
          quad(out, 'paint', f, S.q(u0, y + h / 2, d), S.q(u1, y + h / 2, d), S.q(u1, y + h, 0.02), S.q(u0, y + h, 0.02), c);
        };
      log(a, b, 0.17, cream);
      for (const [p, q] of [[a, a + 0.42], [b - 0.42, b]]) log(p, q, 0.2, GOLD);
    }
  }
  if (detail < 2) return;
  // The gable: a black king post with struts; the door, its lintel and the name board; the granite steps.
  const S = A[0],
    m = X,
    fl = (a, b, y0, y1, d, c) => slab(out, 'paint', S, m + a, m + b, y0, y1, 0, d, c);
  fl(-0.13, 0.13, 5, 6.9, 0.2, INK);
  for (const s of [-1, 1]) {
    quad(out, 'paint', f, ...(s > 0 ? [[2.2, 5.05, Z + 0.12], [2.7, 5.05, Z + 0.12], [0.5, 6.8, Z + 0.12], [0.1, 6.8, Z + 0.12]] : [[-2.7, 5.05, Z + 0.12], [-2.2, 5.05, Z + 0.12], [-0.1, 6.8, Z + 0.12], [-0.5, 6.8, Z + 0.12]]), INK);
    fl(s * 1.2 - 0.12, s * 1.2 + 0.12, F0, 3.6, 0.24, INK);
    // Gilt plates on the barge boards at the peak and at both feet, under a pale line that follows the tiles.
    const e = 7.94,
      Y0 = (x) => 7.5 - 3.2 * fall(x / 6.9, 0.4) + 0.4 * Math.pow(x / 6.9, 3),
      strip = (x0, x1, hi, lo, d, c) => {
        const q = [[s * x0, Y0(x0) - lo, e + d], [s * x1, Y0(x1) - lo, e + d], [s * x1, Y0(x1) - hi, e + d], [s * x0, Y0(x0) - hi, e + d]];
        if (s < 0) q.reverse();
        for (const g of [1, -1]) quad(out, 'paint', f, ...(g > 0 ? q : [...q].reverse()).map(([u, v, z]) => [u, v, g * z]), c);
      };
    for (let i = 0; i < 6; i++) strip((6.9 * i) / 6, (6.9 * (i + 1)) / 6, 0.02, 0.15, 0, cream);
    for (const [x0, x1] of [[0, 0.7], [0.7, 1.5], [5.4, 6.2], [6.2, 6.85]]) strip(x0, x1, 0.17, 0.56, 0.02, GOLD);
  }
  fl(-1.08, 1.08, F0 + 0.28, 3.42, 0.1, WHITE);
  fl(-0.02, 0.02, F0 + 0.28, 3.42, 0.14, INK);
  fl(-1.9, 1.9, 3.5, 3.78, 0.42, INK);
  box(out, 'paint', f, [-0.85, 3.9, Z + 0.25], [0.85, 4.75, Z + 0.38], rgb('4a2a20'), { bottom: true });
  if (detail === 3) {
    for (let i = 0; i < 3; i++) box(out, 'paint', f, [-0.62 + i * 0.45, 4.12, Z + 0.37], [-0.3 + i * 0.45, 4.52, Z + 0.4], GOLD);
    for (const s of [-1, 1]) for (const v of [1.7, 2.95]) fl(s * 0.6 - 0.42, s * 0.6 + 0.42, v, v + 0.09, 0.14, GOLD);
  }
  box(out, 'stone', f, [-2.6, -0.2, Z + 0.1], [2.6, F0, Z + 1.4], PAVE);
  flight(out, 'stone', f, 1.6, Z + 1.4, F0, Z + 3, 0.05, 5, detail, PAVE, { side: STONE, wall: 0 });
  for (const s of [-1, 1]) for (let j = 0; j < 7; j++) box(out, 'paint', f, [s * 2.15 - 0.42 + j * 0.13, 0.12, Z + 1.4], [s * 2.15 - 0.35 + j * 0.13, F0 - 0.15, Z + 1.46], WHITE);
}

/** The east stairs, Otokozaka, from the forecourt of the gate down to where the map's ground meets them. */
function eastStairs(out, detail) {
  const f = frame(0, 33.4, 0);
  flight(out, 'stone', f, 3.2, 0, -0.1, 14.4, -6.4, 38, Math.min(detail, 2), PAVE, { side: STONE, wall: 0.45, base: 1.2 });
  if (detail > 1) for (const x of [-1.05, 1.05]) for (const h of [0.55, 0.95]) bar(out, 'paint', f, [x, h - 0.1, 0.2], [x, h - 6.3, 14.3], 0.06, 0.03, INK, 0.03, true);
}

// ---------------------------------------------------------------------------------- the west approach

const TOP = [-102.6, -10.2], // the head of the wide stairs
  DOWN = [-0.848, -0.53], // the way they fall
  LAND = -11.1; // the landing before the bridge

/** An escalator between two points of a frame's local Z: a dark truss, glass sides, black handrails, dark steps. */
function escalator(out, f, x, z0, y0, z1, y1, ground, detail, screen = 0) {
  const w = 0.62,
    glass = rgb('bccfc6'),
    steel = rgb('8b9196'),
    e = 1.1, // level ends
    pts = [[z0 - e, y0], [z0, y0], [z1, y1], [z1 + e, y1]];
  if (detail === 1) {
    const q = (u, z, y) => [x + u, y, z],
      [a, b, W] = [z0 - e, z1 + e, w + 0.3];
    quad(out, 'paint', f, q(-W, b, y1 + 0.1), q(W, b, y1 + 0.1), q(W, a, y0 + 0.1), q(-W, a, y0 + 0.1), INK);
    for (const s of [-1, 1]) for (const [u, k] of [[s * W, s], [s * (w + 0.1), -s]]) {
      const lo = (z, y) => (k === s ? Math.min(ground(z), y - 0.1) : y),
        g = [q(u, b, lo(b, y1)), q(u, a, lo(a, y0)), q(u, a, y0 + 0.95), q(u, b, y1 + 0.95)];
      if (k < 0) g.reverse();
      quad(out, 'paint', f, ...g, k === s ? rgb('4a4f54') : glass);
    }
    return;
  }
  for (let i = 0; i < 3; i++) {
    const [a, b] = [pts[i], pts[i + 1]],
      q = (u, p, dy) => [x + u, p[1] + dy, p[0]];
    quad(out, 'paint', f, q(-w, b, 0.06), q(w, b, 0.06), q(w, a, 0.06), q(-w, a, 0.06), INK);
    for (const s of [-1, 1]) {
      const [l, r] = s > 0 ? [w, w + 0.3] : [-w - 0.3, -w];
      // The skirting in steel, and the dark side down to the ground.
      quad(out, 'paint', f, q(l, b, 0.2), q(r, b, 0.2), q(r, a, 0.2), q(l, a, 0.2), steel);
      const o = s > 0 ? r : l,
        n = s > 0 ? l : r,
        lo = (p) => [x + o, Math.min(ground(p[0]), p[1] - 0.1), p[0]];
      quad(out, 'paint', f, ...(s > 0 ? [lo(b), lo(a), q(o, a, 0.2), q(o, b, 0.2)] : [lo(a), lo(b), q(o, b, 0.2), q(o, a, 0.2)]), rgb('3b3f44'));
      quad(out, 'paint', f, ...(s > 0 ? [q(n, a, 0.06), q(n, b, 0.06), q(n, b, 0.2), q(n, a, 0.2)] : [q(n, b, 0.06), q(n, a, 0.06), q(n, a, 0.2), q(n, b, 0.2)]), steel);
      const m = s * (w + 0.12);
      for (const d of [-0.03, 0.03]) {
        const g = [q(m + d, a, 0.2), q(m + d, b, 0.2), q(m + d, b, 0.92), q(m + d, a, 0.92)];
        if (d > 0) g.reverse();
        quad(out, 'paint', f, ...g, glass);
      }
      bar(out, 'paint', f, q(m, a, 0.95), q(m, b, 0.95), 0.12, 0.06, INK, 0.06, true);
    }
  }
  for (const [z, y, s] of [[z0 - e, y0, -1], [z1 + e, y1, 1]]) {
    // Ends of the truss and the round heads of the balustrades.
    for (const u of [-1, 1]) box(out, 'paint', f, [x + u * (w + 0.12) - 0.07, y + 0.2, Math.min(z, z + s * 0.28)], [x + u * (w + 0.12) + 0.07, y + 0.95, Math.max(z, z + s * 0.28)], INK, { bottom: true });
    box(out, 'paint', f, [x - w - 0.3, Math.min(ground(z), y - 0.1), z - 0.05], [x + w + 0.3, y + 0.05, z + 0.05], rgb('3b3f44'));
  }
  if (detail === 3) {
    const n = Math.round(Math.hypot(z1 - z0, y1 - y0) / 0.9);
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        z = z0 + (z1 - z0) * t,
        y = y0 + (y1 - y0) * t + 0.1;
      quad(out, 'paint', f, [x - w + 0.04, y - 0.02, z + 0.05], [x + w - 0.04, y - 0.02, z + 0.05], [x + w - 0.04, y, z], [x - w + 0.04, y, z], GOLD);
    }
  }
  if (!screen) return;
  // The louvred screen on the outer side.
  const o = x + screen * (w + 0.55),
    n = detail === 3 ? 22 : detail === 2 ? 8 : 1,
    S = (i) => { const t = i / n, z = z0 - e + (z1 - z0 + 2 * e) * t; return [z, y0 + (y1 - y0) * Math.max(0, Math.min(1, (z - z0) / (z1 - z0)))]; };
  for (let i = 0; i < n; i++) {
    const [a, b] = [S(i), S(i + 1)],
      d = i % 2 ? 0.09 : 0.03;
    for (const s of [-1, 1]) {
      const g = [[o + s * d, Math.min(ground(b[0]), b[1]), b[0]], [o + s * d, Math.min(ground(a[0]), a[1]), a[0]], [o + s * d, a[1] + 2, a[0]], [o + s * d, b[1] + 2, b[0]]];
      if (s < 0) g.reverse();
      quad(out, 'paint', f, ...g, i % 2 ? rgb('45494e') : rgb('33363b'));
    }
  }
  const [a, b] = [S(0), S(n)];
  bar(out, 'paint', f, [o, y0 + 2, a[0]], [o, y0 + 2, z0], 0.26, 0.08, rgb('5a5f64'), 0.02);
  bar(out, 'paint', f, [o, y0 + 2, z0], [o, y1 + 2, z1], 0.26, 0.08, rgb('5a5f64'), 0.02);
  bar(out, 'paint', f, [o, y1 + 2, z1], [o, y1 + 2, b[0]], 0.26, 0.08, rgb('5a5f64'), 0.02);
}

/** The sanno torii of granite: round posts on black bases, two courses of lintel, and the pointed gable above. */
function sannoTorii(out, detail) {
  const f = frame(-128.2, -26.7, BASE, DOWN),
    half = 3.2,
    n = pick(detail, 4, 8, 14, 24),
    c = pick(detail, 2, 4, 8, 14),
    s1 = [-1, 1];
  for (const s of s1) {
    const x = s * half;
    lathe(out, 'stone', f.xz(x, 0), [[f.y - 0.8, 0.46, 0.46], [f.y + 8, 0.4, 0.4]], n, GRANITE);
    lathe(out, 'paint', f.xz(x, 0), [[f.y - 0.8, 0.53, 0.53], [f.y + 1.25, 0.53, 0.53], [f.y + 1.3, 0.47, 0.47]], n, rgb('2d3032'));
    if (detail > 1) for (const e of s1) box(out, 'stone', f, [x + e * 0.72 - 0.34, 6.93, -0.17], [x + e * 0.72 + 0.34, 7.11, 0.17], GRANITE);
  }
  box(out, 'stone', f, [-5.45, 6.2, -0.21], [5.45, 6.95, 0.21], GRANITE, { bottom: true });
  bow(out, 'stone', f, 5.9, 7.92, 8.42, 0.34, 0.32, GRANITE, c, { slant: 0.4 });
  bow(out, 'stone', f, 6.25, 8.42, 8.88, 0.46, 0.34, rgb('d3d2cd'), c, { slant: 0.5 });
  // The gable: two curved beams that rise from the lintel to a point, on a short king post.
  const m = pick(detail, 1, 3, 6, 10),
    y = (t) => 8.85 + 2.45 * (1 - fall(t, 0.32));
  for (const s of s1) for (let i = 0; i < m; i++) {
    const t0 = i / m,
      t1 = (i + 1) / m,
      p = (t, low, z) => [s * 3.75 * t, y(t) - (low ? 0.62 - 0.12 * t : 0), z],
      q = (...v) => (s > 0 ? v : v.reverse());
    for (const z of [0.36, -0.36]) {
      const g = z > 0 ? [p(t0, 1, z), p(t1, 1, z), p(t1, 0, z), p(t0, 0, z)] : [p(t1, 1, z), p(t0, 1, z), p(t0, 0, z), p(t1, 0, z)];
      quad(out, 'stone', f, ...q(...g), GRANITE);
    }
    quad(out, 'stone', f, ...q(p(t0, 0, 0.36), p(t1, 0, 0.36), p(t1, 0, -0.36), p(t0, 0, -0.36)), rgb('d3d2cd'));
    quad(out, 'stone', f, ...q(p(t1, 1, 0.36), p(t0, 1, 0.36), p(t0, 1, -0.36), p(t1, 1, -0.36)), GRANITE);
  }
  if (!detail) return;
  box(out, 'stone', f, [-0.42, 8.8, -0.26], [0.42, 10.8, 0.26], GRANITE);
  box(out, 'stone', f, [-0.3, 6.93, -0.2], [0.3, 7.97, 0.2], GRANITE);
  // The black name board in its gilt frame.
  const b = (x0, y0, x1, y1, z0, z1, col) => box(out, 'paint', f, [x0, y0, z0], [x1, y1, z1], col, { bottom: true });
  b(-0.62, 6.4, 0.62, 8.35, 0.5, 0.66, INK);
  if (detail < 2) return;
  b(-0.85, 8.3, 0.85, 8.52, 0.46, 0.7, INK);
  for (const s of s1) {
    b(s * 0.62 - 0.05, 6.25, s * 0.62 + 0.05, 8.35, 0.48, 0.69, GOLD);
    b(s * 0.52 - 0.14, 6.17, s * 0.52 + 0.14, 6.45, 0.48, 0.7, INK);
  }
  if (detail === 3) for (let i = 0; i < 6; i++) b(-0.14, 7.95 - i * 0.24, 0.14, 8.12 - i * 0.24, 0.65, 0.68, GOLD);
}

/** The wide stairs, the landing, the bridge with its shallow steps, the last steps, and escalators beside all of them. */
function approach(out, detail) {
  const s = frame(...TOP, 0, DOWN),
    run = 27,
    floor = BASE - 1.2,
    slopeY = (z) => LAND + ((BASE - LAND) * Math.max(0, Math.min(run, z))) / run;
  const C = 0.5,
    half = 5.7,
    g = frame(...s.xz(C, 0), 0, DOWN);
  flight(out, 'stone', g, half, 0, LAND, run, BASE, 56, detail, PAVE, { side: STONE, wall: 0 });
  // Granite walls beside the stairs, and beyond the escalators.
  for (const [x0, x1, h] of [[-half - 0.5, -half, 0.75], [half, half + 0.5, 0.75], [-half - 3.4, -half - 2.9, 0.3], [half + 3, half + 3.5, 0.3]]) {
    const q = (x, z, dy) => [x, slopeY(z) + dy, z];
    quad(out, 'stone', g, q(x0, run, h), q(x1, run, h), q(x1, 0, h), q(x0, 0, h), GRANITE);
    quad(out, 'stone', g, [x1, floor, run], [x1, floor, 0], q(x1, 0, h), q(x1, run, h), STONE);
    quad(out, 'stone', g, [x0, floor, 0], [x0, floor, run], q(x0, run, h), q(x0, 0, h), STONE);
    quad(out, 'stone', g, [x0, floor, run], [x1, floor, run], q(x1, run, h), q(x0, run, h), STONE);
    quad(out, 'stone', g, [x1, floor, 0], [x0, floor, 0], q(x0, 0, h), q(x1, 0, h), STONE);
    if (detail > 1 && h > 0.5) {
      const x = (x0 + x1) / 2,
        m = 4;
      // Stepped blocks on the wall with a black rail over them.
      for (let i = 0; i < m; i++) {
        const za = (run * (i + 0.12)) / m,
          zb = (run * (i + 0.9)) / m;
        bar(out, 'stone', g, [x, slopeY(za) + h, za], [x, slopeY(zb) + h, zb], 0.72, 0.4, GRANITE, 0.02);
        bar(out, 'paint', g, [x, slopeY(za) + h + 0.55, za], [x, slopeY(zb) + h + 0.55, zb], 0.14, 0.08, INK, 0.05, true);
      }
    }
  }
  if (detail) for (const [x, e] of [[-half - 1.7, -1], [half + 1.75, 1]]) escalator(out, g, x, 0.4, LAND, 21, BASE + 0.05, () => BASE - 0.8, detail, e);
  // The landing: a granite block between stairs and bridge.
  const w = frame(0, 0, 0),
    P = [s.xz(C - half - 3.4, 0), [-96, -14.9], [-96, -3], [-101.5, -1.6], s.xz(C + half + 3.5, 0)];
  for (let i = 0; i < 5; i++) {
    const [a, b] = [P[i], P[(i + 1) % 5]];
    quad(out, 'stone', w, [b[0], floor, b[1]], [a[0], floor, a[1]], [a[0], LAND, a[1]], [b[0], LAND, b[1]], STONE);
    if (i > 0 && i < 4) tri(out, 'stone', [P[0][0], LAND, P[0][1]], [b[0], LAND, b[1]], [a[0], LAND, a[1]], PAVE);
  }
  // The bridge: shallow steps between x = -96 and -67, a deck on a pier, an abutment in the slope.
  const b = frame(-66.8, -8.95, 0, [-1, 0]),
    L = 29.2,
    top = -3.5,
    by = (z) => top + ((LAND - top) * z) / L,
    hw = 5.9,
    slab3 = (x0, x1, up, dn, c, slot = 'stone') => {
      const q = (x, z, dy) => [x, by(z) + dy, z];
      quad(out, slot, b, q(x0, L, up), q(x1, L, up), q(x1, 0, up), q(x0, 0, up), c);
      quad(out, slot, b, q(x1, L, dn), q(x1, 0, dn), q(x1, 0, up), q(x1, L, up), c);
      quad(out, slot, b, q(x0, 0, dn), q(x0, L, dn), q(x0, L, up), q(x0, 0, up), c);
      quad(out, slot, b, q(x1, L, dn), q(x0, L, dn), q(x0, 0, dn), q(x1, 0, dn), rgb('8d8a82'));
      quad(out, slot, b, q(x0, L, dn), q(x1, L, dn), q(x1, L, up), q(x0, L, up), c);
      quad(out, slot, b, q(x1, 0, dn), q(x0, 0, dn), q(x0, 0, up), q(x1, 0, up), c);
    };
  slab3(-hw, hw, -0.25, -1.5, STONE);
  flight(out, 'stone', b, 4, 0, top, L, LAND, 50, detail, PAVE, { side: STONE, wall: 0 });
  for (const e of [-1, 1]) slab3(e > 0 ? hw - 0.3 : -hw, e > 0 ? hw : -hw + 0.3, 0.9, -0.3, STONE);
  if (detail) for (const x of [-4.95, 4.95]) escalator(out, b, x, 1.3, top, L - 1.5, LAND, (z) => by(z) - 0.4, detail < 3 ? 1 : 2);
  box(out, 'stone', b, [-hw + 0.4, floor, 17.4], [hw - 0.4, by(17.4) - 1.2, 18.4], STONE, { top: false });
  for (const e of [-1, 1]) {
    const x = e * (hw - 0.1),
      q = [[x, floor, 11], [x, floor, 0], [x, by(0) - 1.4, 0], [x, by(11) - 1.4, 11]];
    if (e < 0) q.reverse();
    quad(out, 'stone', b, ...q, STONE);
  }
  for (const z of [0, 11]) flat(out, 'stone', side(b, z ? [-hw + 0.1, z] : [hw - 0.1, z], z ? [hw - 0.1, z] : [-hw + 0.1, z]), 0, 2 * hw - 0.2, floor, by(z) - 1.4, 0, STONE);
  // From the bridge to the hilltop: a landing, the last steps, two short escalators.
  const h = frame(-54.8, -9.2, 0, [-1, 0]);
  box(out, 'stone', h, [-7, -7, 7.6], [12.8, top, 12.05], STONE, { topColor: PAVE });
  flight(out, 'stone', h, 2.6, 0, -0.4, 7.7, top, 20, detail, PAVE, { side: STONE, wall: 0.4, base: 1.4 });
  if (detail) for (const x of [-3.6, 12]) escalator(out, h, x, 0.4, -0.35, 7, top, () => top - 1.2, detail < 3 ? 1 : 2);
  if (detail < 2) return;
  // Granite pillars with lamps at the heads of the escalators, and lamp standards on the stairs.
  for (const [x, z] of [[-97.4, -4.9], [-97.4, -13], [-104.2, -4.2], [-99.3, -14.6]]) {
    box(out, 'stone', w, [x - 0.36, LAND - 0.2, z - 0.36], [x + 0.36, LAND + 3, z + 0.36], GRANITE);
    box(out, 'paint', w, [x - 0.4, LAND + 2.95, z - 0.4], [x + 0.4, LAND + 3.1, z + 0.4], rgb('5b5f60'), { bottom: true });
    for (const e of [-1, 1]) box(out, 'paint', w, [x - 0.14, LAND + 0.7, z + e * 0.36 - 0.02], [x + 0.14, LAND + 2.8, z + e * 0.36 + 0.02], rgb('4b5052'));
    for (const [dx, dz] of [[-0.18, -0.18], [0.18, 0.18]]) box(out, 'paint', w, [x + dx - 0.03, LAND + 3.1, z + dz - 0.03], [x + dx + 0.03, LAND + 4.6, z + dz + 0.03], INK);
    box(out, 'paint', w, [x - 0.24, LAND + 4.6, z - 0.24], [x + 0.24, LAND + 5.3, z + 0.24], rgb('ead9a6'), { bottom: true, topColor: INK });
  }
  for (const [x, z] of [[-2.4, 9], [-2.4, 18]]) {
    lathe(out, 'paint', g.xz(x, z), [[slopeY(z) - 0.3, 0.07, 0.07], [slopeY(z) + 2.6, 0.06, 0.06]], 6, INK);
    box(out, 'paint', g, [x - 0.17, slopeY(z) + 2.6, z - 0.17], [x + 0.17, slopeY(z) + 3.2, z + 0.17], rgb('ead9a6'), { bottom: true, topColor: INK });
  }
  for (const x of [-2.4, 2.4]) for (let i = 0; i < 2; i++) {
    const [za, zb] = [1 + i * 13.4, 12.4 + i * 13.4];
    bar(out, 'paint', g, [x, slopeY(za) + 0.85, za], [x, slopeY(zb) + 0.85, zb], 0.07, 0.03, rgb('7d8488'), 0.04, true);
    if (detail === 3) for (let j = 0; j < 6; j++) { const z = za + ((zb - za) * j) / 5; box(out, 'paint', g, [x - 0.03, slopeY(z) - 0.2, z - 0.03], [x + 0.03, slopeY(z) + 0.84, z + 0.03], rgb('7d8488')); }
  }
}

function build(out, detail) {
  const g = frame(0, 0, 0);
  // The paved ways of the court: from the gate to the steps, and across to the south gate.
  for (const [x0, z0, x1, z1] of [[-2, -13.2, 1.8, 15.4], [-19, 5.6, -2, 8.4], [-10, -13, 10, -10.4]]) if (detail) box(out, 'stone', g, [x0, -0.8, z0], [x1, detail > 1 ? 0.05 : 0.06, z1], PAVE);
  if (!detail) farCourt(out);
  haiden(out, detail);
  if (detail) {
    yume(out, detail);
    gate(out, detail);
    galleries(out, detail);
    for (const x of [-6, 6]) lantern(out, x, -5, detail);
  }
  inari(out, detail);
  treasure(out, detail);
  eastStairs(out, detail);
  approach(out, detail);
  sannoTorii(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'tile', 'copper', 'paint'] });
export const raw = { skyline: (out) => build(out, 0), district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
