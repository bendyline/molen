/**
 * Kanda Shrine (Kanda Myojin), Tokyo: the main hall of 1934, built in reinforced concrete in the forms of
 * timber, with a broad gable and a wave-shaped gable over its porch, the inner sanctuary and the ranges
 * behind it under green copper tiles, the two-storeyed Zuishin-mon gate with its low side ranges,
 * the water pavilion, and at the foot of the approach street the bronze torii on granite blocks.
 *
 * Frame (footprint.json): origin on the axis of the gate and the hall, under the hall's front slope; the
 * front faces +Z, south-west; Y = 0 is the paved court. Plans follow the mapped roofs and the orthophoto,
 * heights are fitted to four photographs taken along the axis against mapped widths. The street falls
 * 2.8 m from the gate to the torii. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { kit } from './halls.mjs';
import { stoneLantern } from './precinct.mjs';
import { around, bar, bow, box, fall, flat, flight, frame, irimoya, lathe, patch, pick, post, quad, railing, rgb, side, slab } from './wa.mjs';

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.55 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.7 },
  bronze: { slot: 'wall', graph: 'metal_copper', roughness: 0.65 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const RED = rgb('ab3021'),
  WALL = rgb('96291f'),
  VERM = rgb('c23a24'),
  DEEP = rgb('7f241b'),
  TILE = rgb('62a093'),
  LIGHT = rgb('86bcad'),
  EDGE = rgb('44776d'),
  PALE = rgb('b2cfbd'),
  GOLD = rgb('d2a544'),
  DARK = rgb('231a18'),
  GREEN = rgb('4c8a78'),
  WHITE = rgb('ece7de'),
  STONE = rgb('b3afa6'),
  PAVE = rgb('cbc8bf'),
  BLACK = rgb('26262a'),
  GREY = rgb('565c60'),
  GUTTER = rgb('4c5755'),
  BRONZE = rgb('6da596'),
  STREET = -2.8; // the ground at the torii

const base = {
  ridge: [EDGE, LIGHT, rgb('4d8378')],
  post: ['paint', RED],
  wall: ['paint', WALL],
  under: ['paint', DEEP, rgb('b5502f')],
  dark: ['paint', DARK],
  door: ['paint', DEEP],
  bars: GREEN,
  shutter: ['paint', DARK],
  stone: ['stone', STONE, PAVE],
  gable: ['paint', WALL],
  ornament: GOLD,
};
/** Green copper tiles over vermilion timber forms. */
const K = kit({ ...base, roof: ['tile', TILE, EDGE, LIGHT] });
/** The low ranges behind and beside: sheets of paler copper. */
const L = kit({ ...base, roof: ['copper', PALE, EDGE, PALE], ridge: [rgb('8fb3a3'), PALE, PALE] });
/** Dark grey tiles on the low walls beside the gate. */
const D = kit({ ...base, roof: ['tile', GREY, rgb('3c4144'), GREY], ridge: [rgb('474d51'), GREY, GREY] });
/** The water pavilion: sheets of light grey metal, brown ridges and edges. */
const G = kit({ ...base, roof: ['copper', rgb('b7babb'), rgb('5a4b47'), rgb('a3a5a5')], ridge: [rgb('5d524e'), rgb('5d524e'), rgb('7b726e')] });

/** Rounded rows of tiles running down a slope: raised strips between points given for each side of the strip. */
function ribs(out, f, rows, color, w = 0.16, along = 0) {
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < rows[j].length; i++) {
      const a = rows[j][i],
        b = rows[j + 1][i],
        e = along ? [0, -along * w] : [Math.sign(b[2] - a[2]) * w, 0],
        at = (p, k, up) => [p[0] + e[0] * k, p[1] + up, p[2] + e[1] * k];
      quad(out, 'tile', f, at(b, -1, 0), at(b, 0, 0.13), at(a, 0, 0.13), at(a, -1, 0), color);
      quad(out, 'tile', f, at(b, 0, 0.13), at(b, 1, 0), at(a, 1, 0), at(a, 0, 0.13), color);
    }
}

/** Tile rows over all slopes of a hip-and-gable roof drawn with the same measures by irimoya(). */
function tiled(out, f, { hx, hz, yE, yR, gx, gable, sag, lift, verge }, step) {
  const Y = (t) => yR - (yR - yE) * fall(t, sag),
    yT = Y(gable),
    k = sag * (1 - gable),
    tz = hz * gable,
    gv = gx + verge - 0.75;
  for (const s of [1, -1]) {
    const n = Math.round((2 * gv) / step),
      rows = [];
    for (let j = 0; j <= 4; j++) rows.push(Array.from({ length: n + 1 }, (_, i) => [s * (-gv + (2 * gv * i) / n), Y((gable * j) / 4) + 0.02, (s * hz * gable * j) / 4]));
    ribs(out, f, rows, LIGHT);
  }
  // The skirt: straight rows that begin at the hips.
  for (const [a, b, ta, tb, turn] of [[hx, hz, gx, tz, false], [hz, hx, tz, gx, true]]) {
    const n = Math.round((2 * a - 0.8) / step);
    for (const s of [1, -1]) for (let i = 0; i <= n; i++) {
      const u = -a + 0.4 + ((2 * a - 0.8) * i) / n,
        s0 = Math.max(0, (Math.abs(u) - ta) / (a - ta)),
        pts = [];
      if (s0 > 0.92) continue;
      for (let j = 0; j <= 3; j++) {
        const q = s0 + ((1 - s0) * j) / 3,
          A = ta + (a - ta) * q,
          y = yT - (yT - yE) * fall(q, k) + lift * Math.pow(u / A, 4) * Math.pow(q, 3) + 0.03,
          z = tb + (b - tb) * q;
        pts.push([turn ? [s * z, y, -s * u] : [s * u, y, s * z]]);
      }
      ribs(out, f, pts, LIGHT, 0.16, turn ? s : 0);
    }
  }
}

/**
 * A roof with a front edge that swells into a wave: straight eaves at yE, a full bow of `rise` over |x| < w.
 * Every column runs from the front edge at z1 back to z0 at height yB, into the slope behind.
 */
function wave(out, K2, f, { half, w, rise, yE, yB, z0, z1, depth, thick = 0.34, board = 0.6, gold = 1, gutter = 0 }, detail) {
  const n = pick(detail, 2, 4, 10, 18),
    xs = [],
    swell = (x) => (Math.abs(x) >= w ? 0 : rise * Math.pow((Math.cos((Math.PI * x) / w) + 1) / 2, 0.85));
  if (half > w + 0.1) xs.push(-half);
  for (let i = 0; i <= n; i++) xs.push(-w + (2 * w * i) / n);
  if (half > w + 0.1) xs.push(half);
  const front = xs.map((x) => [x, yE + swell(x), z1]),
    back = xs.map((x) => [x, Math.max(yB, yE + swell(x) + 0.05), z0]),
    slot = K2.roof,
    [, TC, EC] = K2.P.roof;
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b, c, d] = [front[i], front[i + 1], back[i + 1], back[i]],
      low = (p, dy, z = p[2]) => [p[0], p[1] - dy, z];
    quad(out, slot, f, a, b, c, d, TC);
    quad(out, slot, f, low(a, thick), low(b, thick), b, a, EC);
    if (!detail) continue;
    // The red board below the tiles, and the lining behind it.
    quad(out, 'paint', f, low(a, thick + board, z1 - 0.14), low(b, thick + board, z1 - 0.14), low(b, thick, z1 - 0.14), low(a, thick, z1 - 0.14), Math.abs((xs[i] + xs[i + 1]) / 2) < w * 1.01 ? RED : DEEP);
    if (gutter && Math.abs((xs[i] + xs[i + 1]) / 2) > w) bar(out, 'paint', f, [a[0], a[1] - thick - 0.02, z1 + 0.02], [b[0], b[1] - thick - 0.02, z1 + 0.02], 0.2, 0.06, GUTTER, 0.16, true);
    quad(out, 'paint', f, low(a, thick + 0.02, z1 - 0.14), low(b, thick + 0.02, z1 - 0.14), low(b, thick, z1), low(a, thick, z1), DEEP);
    quad(out, 'paint', f, low(a, thick + board, depth), low(b, thick + board, depth), low(b, thick + board, z1 - 0.14), low(a, thick + board, z1 - 0.14), DEEP);
    // The space under the bow is closed by a dark board further in.
    if (swell(xs[i]) + swell(xs[i + 1]) > 0) patch(out, 'paint', f, [a[0], yE - thick - board, depth], [b[0], yE - thick - board, depth], low(b, thick + board, depth), low(a, thick + board, depth), DEEP);
    const m = Math.abs((xs[i] + xs[i + 1]) / 2) / w;
    if (detail > 1 && (m < 0.3 || (m > 0.8 && m < 1.15)) && gold) quad(out, 'paint', f, low(a, thick + board * 0.8, z1 - 0.1), low(b, thick + board * 0.8, z1 - 0.1), low(b, thick + 0.02, z1 - 0.1), low(a, thick + 0.02, z1 - 0.1), GOLD);
    if (detail === 3 && half > w + 0.1) {
      const k = Math.max(1, Math.round((xs[i + 1] - xs[i]) / 0.47));
      for (let j = 0; j < k; j++) {
        const t = (j + 0.5) / k,
          mix = (p, q) => p.map((v, e) => v + (q[e] - v) * t);
        ribs(out, f, [[mix(d, c)], [mix(a, b)]], LIGHT);
      }
    }
  }
  for (const s of [-1, 1]) {
    // The ends of the roof.
    const a = s > 0 ? front.at(-1) : front[0],
      b = s > 0 ? back.at(-1) : back[0],
      q = [[a[0], a[1] - thick, a[2]], [b[0], b[1] - thick, b[2]], b, a];
    if (s < 0) q.reverse();
    quad(out, slot, f, ...q, EC);
  }
  if (detail < 2) return;
  // The pendant in the middle and the crest above it.
  const top = yE + rise,
    p = (x, y) => [x, y, z1 - 0.06];
  quad(out, 'paint', f, p(0, top - thick - board * 2.3), p(w * 0.12, top - thick - board * 1.2), p(0, top - thick - board * 0.7), p(-w * 0.12, top - thick - board * 1.2), RED);
  box(out, slot, f, [-w * 0.2, top - 0.05, z1 - 0.7], [w * 0.2, top + rise * 0.18, z1 - 0.1], EC);
  box(out, slot, f, [-w * 0.09, top + rise * 0.15, z1 - 0.6], [w * 0.09, top + rise * 0.55, z1 - 0.15], K2.P.ridge[2]);
  if (detail === 3) lathe(out, 'paint', f.xz(0, z1 - 0.13), [[f.y + top + rise * 0.22, 0, 0], [f.y + top + rise * 0.3, 0.12, 0.05], [f.y + top + rise * 0.38, 0, 0]], 8, GOLD);
}

/** A pointed gable standing on the slope of a greater roof; `at(y)` tells where that slope has the height y. */
function dormer(out, f, { zf, W, yT, yF, at }, detail) {
  const n = pick(detail, 1, 2, 4, 7),
    H = yT - yF,
    y = (t) => yT - H * fall(t, 0.5),
    P = (s, t, z) => [s * W * t, y(t), z],
    low = (p, d, z) => [p[0], p[1] - d, z],
    face = (s, ...q) => (s > 0 ? q : [q[1], q[0], q[3], q[2]]),
    zw = zf - 0.95,
    foot = yF - 0.25;
  for (const s of [1, -1]) {
    for (let i = 0; i < n; i++) {
      const t0 = i / n,
        t1 = (i + 1) / n,
        a = P(s, t0, zf),
        b = P(s, t1, zf),
        c = P(s, t1, Math.min(zf, at(y(t1)) - 0.5)),
        d = P(s, t0, at(y(t0)) - 0.5);
      quad(out, 'tile', f, ...face(s, a, b, c, d), TILE);
      quad(out, 'tile', f, ...face(s, low(a, 0.34, zf), low(b, 0.34, zf), b, a), LIGHT);
      if (!detail) continue;
      // The great red board under the tiles, the lining, and the wall behind.
      quad(out, 'paint', f, ...face(s, low(a, 1.05, zf - 0.14), low(b, 0.95, zf - 0.14), low(b, 0.34, zf - 0.14), low(a, 0.34, zf - 0.14)), RED);
      quad(out, 'paint', f, ...face(s, low(a, 1.05, zw), low(b, 0.95, zw), low(b, 0.95, zf - 0.14), low(a, 1.05, zf - 0.14)), DEEP);
      const g0 = Math.max(foot, a[1] - 1),
        g1 = Math.max(foot, b[1] - 0.9);
      if (g0 > foot) quad(out, 'paint', f, ...face(s, [a[0], foot, zw], [b[0], foot - 0.01, zw], [b[0], g1, zw], [a[0], g0, zw]), DEEP);
      if (detail < 2) continue;
      // Gilt openwork at the peak and at the feet.
      const m = (t0 + t1) / 2;
      if (m < 0.3 || m > 0.8) quad(out, 'paint', f, ...face(s, low(a, 0.98, zf - 0.09), low(b, 0.86, zf - 0.09), low(b, 0.38, zf - 0.09), low(a, 0.38, zf - 0.09)), GOLD);
      bar(out, 'tile', f, [a[0], a[1], zf - 0.75], [b[0], b[1], zf - 0.75], 0.36, 0.26, LIGHT);
      if (detail === 3) {
        // The round tile ends along the edge.
        const k = Math.round((W / n) / 0.42);
        for (let j = 0; j < k; j++) {
          const u = (j + 0.5) / k,
            q = a.map((v, e) => v + (b[e] - v) * u);
          box(out, 'tile', f, [q[0] - 0.09, q[1] - 0.2, zf - 0.5], [q[0] + 0.09, q[1] + 0.1, zf + 0.06], j % 2 ? LIGHT : TILE);
        }
      }
    }
  }
  bar(out, 'tile', f, [0, yT, zf - 0.1], [0, yT, at(yT) - 0.4], 0.5, 0.35, LIGHT);
  if (detail < 2) return;
  const S = side(f, [-W, zw], [W, zw]),
    band = (half, y0, y1, d, color) => flat(out, 'paint', S, W - half, W + half, y0, y1, d, color),
    h = H - 0.8;
  // Pale lattice between red tie beams.
  band(W * 0.44, foot + h * 0.2, foot + h * 0.38, 0.05, rgb('b7a39b'));
  band(W * 0.24, foot + h * 0.47, foot + h * 0.6, 0.05, rgb('b7a39b'));
  if (detail === 3) {
    for (let i = 1; i < 26; i++) flat(out, 'paint', S, W + W * 0.44 * (i / 13 - 1) - 0.06, W + W * 0.44 * (i / 13 - 1) + 0.06, foot + h * 0.2, foot + h * 0.38, 0.08, DEEP);
    for (let i = 1; i < 14; i++) flat(out, 'paint', S, W + W * 0.24 * (i / 7 - 1) - 0.06, W + W * 0.24 * (i / 7 - 1) + 0.06, foot + h * 0.47, foot + h * 0.6, 0.08, DEEP);
    for (const v of [0.26, 0.32]) band(W * 0.44, foot + h * v - 0.05, foot + h * v + 0.05, 0.09, DEEP);
    band(W * 0.24, foot + h * 0.535 - 0.05, foot + h * 0.535 + 0.05, 0.09, DEEP);
  }
  for (const [half, v0, v1] of [[W * 0.66, 0.04, 0.18], [W * 0.36, 0.38, 0.46]]) slab(out, 'paint', S, W - half, W + half, foot + h * v0, foot + h * v1, 0, 0.22, RED);
  for (const u of [-0.42, 0, 0.42]) flat(out, 'paint', S, W + u * W - 0.42, W + u * W + 0.42, foot + h * 0.06, foot + h * 0.16, 0.26, GOLD);
  for (const u of [-0.3, 0.3]) slab(out, 'paint', S, W + u * W - 0.16, W + u * W + 0.16, foot + h * 0.18, foot + h * 0.42, 0, 0.3, RED);
  // The pendant, and the curled crest with its forward-pointing tile.
  const p = (x, v, d = 0) => [x, v, zf - 0.02 + d];
  quad(out, 'paint', f, p(0, yT - 3), p(0.75, yT - 2.1), p(0, yT - 1.25), p(-0.75, yT - 2.1), GOLD);
  quad(out, 'paint', f, p(0, yT - 2.85, 0.04), p(0.62, yT - 2.1, 0.04), p(0, yT - 1.4, 0.04), p(-0.62, yT - 2.1, 0.04), RED);
  box(out, 'tile', f, [-0.42, yT - 0.1, zf - 0.45], [0.42, yT + 1, zf - 0.08], EDGE);
  for (const s of [-1, 1]) box(out, 'tile', f, [s * 0.68 - 0.3, yT - 0.42, zf - 0.42], [s * 0.68 + 0.3, yT + 0.5, zf - 0.1], TILE);
  box(out, 'tile', f, [-0.14, yT + 1, zf - 0.7], [0.14, yT + 1.28, zf + 0.12], LIGHT);
}

const HX = 13,
  HZ = 10.2,
  ZC = -2.3,
  YE = 6.2,
  YR = 14.2,
  SAG = 0.3,
  F = 1; // the floor of the main hall
/** Where the front slope of the main hall has the height y. */
const slopeAt = (y) => {
  let a = 0,
    b = 1;
  for (let i = 0; i < 30; i++) {
    const m = (a + b) / 2;
    if (YR - (YR - YE) * fall(m, SAG) > y) a = m;
    else b = m;
  }
  return ZC + HZ * a;
};

/** Main hall: hip-and-gable roof, a pointed gable on its front slope, and the porch with its wave. */
function haiden(out, detail) {
  const f = frame(-0.1, 0, 0),
    r = frame(-0.1, ZC, 0),
    X = 9.9,
    back = -10,
    front = 4.6;
  box(out, 'stone', f, [-10.9, -1.5, -11], [10.9, F, 8.6], STONE, { topColor: PAVE });
  box(out, 'paint', f, [-X, F, back], [X, 6.4, front], WALL, { top: false });
  const roof = { hx: HX, hz: HZ, yE: YE, yR: YR, gx: 9.4, gable: 0.6, sag: SAG, lift: 0.95, verge: 0.45 };
  if (detail === 3) tiled(out, r, roof, 0.55);
  irimoya(out, 'tile', r, roof, detail, K.look([X + 0.1, 7.4, 0.35], { thick: 0.45, fascia: DEEP, rafters: 0.42, board: RED, face: ['paint', DEEP] }));
  dormer(out, f, { zf: 5.4, W: 7.4, yT: 13.1, yF: 7.9, at: slopeAt }, detail);
  wave(out, K, f, { half: 9.4, w: 4.7, rise: 1.08, yE: 6.2, yB: 7.45, z0: 5.6, z1: 10, depth: 8.4, thick: 0.3, board: 0.55, gutter: 1 }, detail);
  if (!detail) {
    // The open porch reads as a dark band.
    flat(out, 'paint', side(f, [-7.4, 4.62], [7.4, 4.62]), 0, 14.8, F, 4.6, 0, DARK);
    return;
  }
  K.top(out, r, 9.7, YR - 0.05, 0.62, 0.55, detail);
  // The ceiling of the porch, its beam, six square posts with gilt shoes, white curtains between them.
  quad(out, 'paint', f, [-9, 5.42, front], [9, 5.42, front], [9, 5.16, 9.86], [-9, 5.16, 9.86], DEEP);
  const cols = [-7.4, -5.1, -2.75, 2.75, 5.1, 7.4],
    B = side(f, [-7.7, 8.1], [7.7, 8.1]);
  slab(out, 'paint', B, 0, 15.4, 4.4, 4.9, -0.2, 0.2, RED);
  slab(out, 'paint', B, 0.2, 15.2, 4.9, 5.4, -0.1, 0.05, DEEP, { top: false });
  cols.forEach((x) => {
    box(out, 'paint', f, [x - 0.26, F, 7.84], [x + 0.26, 4.5, 8.36], RED, { top: false });
    if (detail < 2) return;
    box(out, 'paint', f, [x - 0.3, F + 0.1, 7.8], [x + 0.3, F + 0.5, 8.4], GOLD, { bottom: true });
    box(out, 'stone', f, [x - 0.4, F - 0.02, 7.7], [x + 0.4, F + 0.12, 8.5], PAVE);
    box(out, 'paint', f, [x - 0.34, 4.35, 7.76], [x + 0.34, 5.2, 8.5], RED, { bottom: true });
    box(out, 'paint', f, [x - 0.75, 4.95, 7.9], [x + 0.75, 5.25, 8.46], RED, { bottom: true });
    for (const [z0, z1] of [[front, 7.84]]) box(out, 'paint', f, [x - 0.15, 4.45, z0], [x + 0.15, 4.85, z1], RED, { bottom: true });
  });
  for (let i = 0; i < 5; i++) {
    const [a, b] = [cols[i] + 0.27, cols[i + 1] - 0.27],
      C = side(f, [a, 8.16], [b, 8.16]);
    flat(out, 'paint', C, 0, b - a, detail > 1 ? 3.55 : 3.7, 4.42, 0, WHITE);
    if (detail === 3) {
      const m = Math.round((b - a) / 0.55);
      for (let j = 0; j < m; j++) {
        const u = ((b - a) * (j + 0.5)) / m;
        quad(out, 'paint', f, C.q(u, 3.78, 0.02), C.q(u + 0.16, 4, 0.02), C.q(u, 4.22, 0.02), C.q(u - 0.16, 4, 0.02), rgb('c07a62'));
      }
      flat(out, 'paint', C, 0, b - a, 3.55, 3.61, 0.02, GOLD);
    }
  }
  // The front wall: dark middle opening, green bars, half doors, and walls of small white lanterns.
  const S = side(f, [-X, front], [X, front]),
    fill = (x0, x1, y0, y1, d, c) => flat(out, 'paint', S, X + x0, X + x1, y0, y1, d, c);
  fill(-2.55, 2.55, F, 4.4, 0.05, DARK);
  for (const s of [-1, 1]) {
    const at = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    fill(...at(3.15, 4.75), 1.95, 4.1, 0.05, DARK);
    fill(...at(5.5, 7.1), F, 4.1, 0.05, DARK);
    fill(...at(7.7, 9.6), 1.75, 4.55, 0.05, detail === 3 ? DEEP : rgb('a8877c'));
    if (detail < 2) continue;
    const nb = detail === 3 ? 9 : 4;
    for (let i = 0; i < nb; i++) {
      const [a, b] = at(3.15 + (1.6 * (i + 0.2)) / nb, 3.15 + (1.6 * (i + 0.75)) / nb);
      fill(a, b, 1.95, 4.1, 0.1, GREEN);
    }
    fill(...at(5.5, 7.1), F, 2.35, 0.1, RED);
    if (detail === 3) {
      for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
        const [a, b] = at(7.76 + i * 0.205, 7.76 + i * 0.205 + 0.15);
        fill(a, b, 1.82 + j * 0.3, 2.04 + j * 0.3, 0.12, j % 1 ? RED : WHITE);
      }
      for (const v of [1.2, 2.2]) fill(...at(6.15, 6.45), v, v + 0.12, 0.12, GOLD);
    }
  }
  const round = pick(detail, 0, 4, 8, 12);
  for (const x of [-9.75, -7.4, -5.1, -2.75, 2.75, 5.1, 7.4, 9.75]) post(out, 'paint', f, x, front, F, 5.5, 0.27, round, RED);
  slab(out, 'paint', S, 0, 2 * X, 4.45, 4.85, 0, 0.3, RED);
  if (detail > 1) for (const y of [F, 1.5]) for (const s of [-1, 1]) slab(out, 'paint', S, X + (s > 0 ? 2.75 : -9.75), X + (s > 0 ? 9.75 : -2.75), y, y + 0.22, 0, 0.18, RED, { ends: false, bottom: y > F });
  // Sides and back.
  const w = around(frame(-0.1, (front + back) / 2, 0), X, (front - back) / 2);
  for (const k of [1, 2, 3]) K.run(out, w[k], 0, w[k].length, k === 2 ? 7 : 5, F, 5.1, detail, (i) => (i % 2 ? 'door' : 'window'), { width: 0.4 });
  K.arms(out, frame(-0.1, (front + back) / 2, 0), X, (front - back) / 2, 5.1, 6.05, 0.9, detail, { step: 2.4 });
  flight(out, 'stone', f, 7.3, 8.6, F, 10.5, 0, 5, detail, PAVE, { side: STONE, wall: 0 });
  if (detail < 2) return;
  // Black railings with gilt caps beside the steps and round the terrace.
  const cap = (x, z, y) => lathe(out, 'paint', f.xz(x, z), [[y - 0.3, 0.17, 0.17], [y, 0.2, 0.2], [y + 0.14, 0.13, 0.13], [y + 0.34, 0, 0]], detail === 3 ? 8 : 4, GOLD);
  for (const s of [-1, 1]) {
    railing(out, f, [[s * 7.5, 8.45], [s * 10.7, 8.45], [s * 10.7, -10.8]], F, detail, { color: BLACK, slot: 'paint', h: 0.85, caps: false, gap: 1.9 });
    for (const [x, z, y0, y1] of [[7.5, 8.45, F, F + 1.15], [7.5, 10.85, -0.2, 1.15], [10.7, 8.45, F, F + 1.05]]) {
      box(out, 'paint', f, [s * x - 0.15, y0, z - 0.15], [s * x + 0.15, y1, z + 0.15], BLACK, { top: false });
      cap(s * x, z, y1 + 0.2);
    }
    for (const h of [0.45, 0.85]) bar(out, 'paint', f, [s * 7.5, F + h, 8.5], [s * 7.5, h, 10.8], 0.12, 0.06, BLACK, 0.06);
    // The rain barrel with its gilt crest.
    box(out, 'stone', f, [s * 9 - 0.75, -0.3, 9.1], [s * 9 + 0.75, 0.32, 10.3], STONE);
    box(out, 'paint', f, [s * 9 - 0.8, 0.34, 9.15], [s * 9 + 0.8, 1.3, 10.25], BLACK, { bottom: true });
    if (detail === 3) {
      const q = Array.from({ length: 12 }, (_, i) => [s * 9 + 0.36 * Math.cos((i * Math.PI) / 6), 0.82 + 0.36 * Math.sin((i * Math.PI) / 6), 10.28]);
      for (let i = 1; i < 11; i += 2) quad(out, 'paint', f, q[0], q[i], q[i + 1], q[Math.min(i + 2, 11)], GOLD);
    }
    // The great lantern on its stand, under a small red roof.
    const l = f.xz(s * 2.75, 8.75),
      c = detail === 3 ? 12 : 7;
    box(out, 'paint', f, [s * 2.75 - 0.24, F - 0.1, 8.51], [s * 2.75 + 0.24, F + 0.42, 8.99], RED);
    lathe(out, 'paint', l, [[F + 0.4, 0.05, 0.05], [F + 0.62, 0.05, 0.05]], 4, RED);
    lathe(out, 'paint', l, [[F + 0.6, 0.12, 0.12], [F + 0.7, 0.2, 0.2], [F + 0.95, 0.29, 0.29], [F + 1.3, 0.31, 0.31], [F + 1.6, 0.27, 0.27], [F + 1.8, 0.16, 0.16]], c, WHITE);
    lathe(out, 'paint', l, [[F + 1.78, 0.05, 0.05], [F + 1.86, 0.58, 0.58], [F + 1.93, 0.58, 0.58], [F + 2.2, 0.05, 0.05]], 4, RED, { rotation: Math.PI / 4 });
    if (detail === 3) for (const [i, y] of [0.92, 1.12, 1.32, 1.52].entries()) flat(out, 'paint', side(f, [s * 2.75 - 0.09, 9.07], [s * 2.75 + 0.09, 9.07]), 0, 0.18, F + y - 0.07, F + y + 0.07, i % 3 ? 0 : -0.02, DARK);
  }
  box(out, 'paint', f, [-1.25, F, 5.6], [1.25, F + 0.95, 6.6], rgb('4a2f24'));
  if (detail < 3) return;
  for (const x of [-0.95, 0.95]) box(out, 'paint', f, [x - 0.12, F + 0.55, 6.55], [x + 0.12, F + 0.97, 6.63], GOLD);
  // Rafter ends with gilt caps under the front and the side eaves.
  for (const [k, E] of around(r, HX - 0.35, HZ - 0.35).entries()) {
    if (k === 2) continue;
    const m = Math.round((E.length * 0.86) / 0.5);
    for (let i = 0; i <= m; i++) {
      const u = E.length * (0.07 + (0.86 * i) / m),
        a = (u / E.length) * 2 - 1,
        y = YE - 0.62 + 0.95 * Math.pow(a, 4);
      if (k === 0 && Math.abs(u - E.length / 2) < 9) continue;
      flat(out, 'paint', E, u - 0.09, u + 0.09, y, y + 0.17, 0.06, GOLD);
    }
  }
  // Two rows of them beside the bow of the porch.
  const E = side(f, [-9, 9.75], [9, 9.75]);
  for (let i = 0; i < 36; i++) if (Math.abs(i * 0.5 - 8.75) > 4.9) for (const [y, d] of [[5.62, 0.13], [5.24, -0.45]]) slab(out, 'paint', E, i * 0.5 + 0.16, i * 0.5 + 0.34, y, y + 0.17, d - 0.5, d, GOLD);
}

/** Behind the hall: the connecting hall, the main sanctuary, and the ranges round the inner court. */
function inner(out, detail) {
  const s = frame(-0.3, -20.3, 0);
  if (!detail) {
    K.far(out, s, 7.2, 5.9, 5, -1.5, 6, 13, 4.9, 3.6);
    K.far(out, frame(-0.3, -12, 0, [1, 0]), 5.5, 7.5, 5.5, -1.5, 5.6, 10.6, 5.4, 5.4);
    L.far(out, frame(10.4, -22.3, 0, [1, 0]), 8.8, 3.3, 8.6, -1.5, 3.4, 5.8, 8.4, 2.4);
    L.far(out, frame(17.6, -13.7, 0, [1, 0]), 4.6, 3.6, 4.4, -1.5, 3.6, 6.2, 4.2, 2.6);
    L.far(out, frame(-17.4, -8.2, 0, [1, 0]), 8, 3.4, 7.6, -1.5, 3.4, 5.6, 7.4, 2.4);
    return;
  }
  // The connecting hall runs back into the slope of the sanctuary.
  const h = frame(-0.3, -12, 0, [1, 0]);
  K.base(out, h, 6, 6.4, -1.5, F);
  K.walls(out, h, 5.6, 5.4, F, 4.8, 5.6, 4, 2, ['window', 'white', 'window', 'white'], detail, { width: 0.34 });
  irimoya(out, 'tile', h, { hx: 5.7, hz: 7.5, yE: 5.6, yR: 10.3, gx: 5.6, gable: 1, sag: 0.3, lift: 0, verge: 0 }, detail, K.look([5.7, 5.5, 0.25, 5.4], { rafters: 0, ornament: DEEP }));
  K.top(out, h, 5.5, 10.25, 0.4, 0.45, Math.min(detail, 2));
  // The sanctuary.
  K.base(out, s, 6, 4.7, -1.5, 1.3);
  K.walls(out, s, 4.9, 3.6, 1.3, 5.2, 6.4, 3, 3, ['plain', 'plain', 'plain', 'plain'], detail, { width: 0.4, mid: 0.45 });
  K.arms(out, s, 4.9, 3.6, 5.2, 6.1, 0.8, detail, { step: 1.8 });
  const roof = { hx: 7.2, hz: 5.9, yE: 6.3, yR: 12.6, gx: 5, gable: 0.6, sag: 0.32, lift: 0.6, verge: 0.4 };
  if (detail === 3) tiled(out, s, roof, 0.6);
  irimoya(out, 'tile', s, roof, detail, K.look([5, 3.7, 0.3], { thick: 0.42, fascia: DEEP, rafters: 0.5, board: RED, face: ['paint', DEEP] }));
  K.top(out, s, 5.3, 12.55, 0.55, 0.5, detail);
  // Low ranges: east of the sanctuary, along the back, and the two wings beside the main hall.
  const low = Math.min(detail, 3);
  L.gallery(out, [7.3, -31.2, 13.8, -13.4], 0, { h: 3.3, rise: 1.7, eave: 0.8, floor: 0.4, front: 'beams', back: 'window', step: 3 }, low);
  L.gallery(out, [-12.8, -31.3, 7.2, -29.2], 0, { h: 2.7, rise: 0.8, eave: 0.55, floor: 0.4, front: 'white', back: 'window', step: 3 }, low);
  L.gallery(out, [14.1, -18.3, 21.2, -9.3], 0, { h: 3.5, rise: 2.2, eave: 0.9, floor: 0.4, front: 'window', back: 'window', step: 3 }, low);
  L.gallery(out, [17.9, -9.2, 21.2, -0.9], 0, { h: 3, rise: 1.1, eave: 0.6, floor: 0.4, front: 'window', back: 'white', step: 2.8 }, low);
  L.gallery(out, [13.2, -4, 17.8, -0.9], 0, { h: 3, rise: 1, eave: 0.6, floor: 0.4, front: 'window', back: 'white', step: 2.2 }, low);
  L.gallery(out, [-20.6, -16.2, -13.9, -9.5], 0, { h: 3.5, rise: 2, eave: 0.9, floor: 0.4, front: 'white', back: 'window', step: 3, dir: 'z' }, low);
  L.gallery(out, [-19.6, -9.4, -14.4, 0], 0, { h: 3, rise: 0.9, eave: 0.6, floor: 0.4, front: 'white', back: 'window', step: 3 }, low);
}

/** The Zuishin-mon: three bays, the middle one open, a balcony on brackets, an upper storey and one great roof. */
function gate(out, detail) {
  const f = frame(-0.2, 57.1, 0),
    X = 4.9,
    Z = 3.1,
    IN = 2.45,
    B = 0.35,
    T = 4.1;
  if (!detail) {
    for (const s of [-1, 1]) box(out, 'paint', f, [s * 3.7 - 1.2, -1.2, -Z], [s * 3.7 + 1.2, 5.3, Z], VERM, { top: false });
    box(out, 'paint', f, [-5.2, 4.1, -3.6], [5.2, 5.5, 3.6], VERM, { bottom: true });
    box(out, 'paint', f, [-4.4, 5.4, -2.9], [4.4, 8.3, 2.9], WALL, { top: false });
    return K.far(out, f, 7, 6.2, 4.9, 7.9, 8.1, 12.5, 4.4, 2.9);
  }
  K.base(out, f, X + 0.9, Z + 1.1, -1.2, B);
  const n = pick(detail, 0, 5, 8, 12),
    rows = detail > 1 ? [-Z, 0, Z] : [-Z, Z],
    grey = rgb('2b2c2f'),
    pale = rgb('cdb9ad');
  for (const x of [-X, -IN, IN, X]) for (const z of rows) {
    post(out, 'paint', f, x, z, B - 0.05, T + 0.1, 0.25, n, VERM);
    if (detail === 3) lathe(out, 'paint', f.xz(x, z), [[T - 0.3, 0.29, 0.29], [T + 0.12, 0.29, 0.29]], 8, rgb('c9ced2'));
  }
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-X, -IN] : [IN, X];
    // The end bays: closed to the sides, the passage and between the two guardian rooms.
    box(out, 'paint', f, [s * X - 0.06, B, -Z], [s * X + 0.06, T, Z], VERM, { top: false });
    box(out, 'paint', f, [s * IN - 0.06, B, -Z], [s * IN + 0.06, T, Z], WALL, { top: false });
    box(out, 'paint', f, [a, B, -0.08], [b, T, 0.08], DARK, { top: false });
    for (const z of detail > 1 ? [Z, -Z] : [Z - 0.1, -Z + 0.1]) {
      const S = z > 0 ? side(f, [a, z], [b, z]) : side(f, [b, z], [a, z]),
        w = b - a,
        q = (y0, y1, d0, d1, c, o) => slab(out, 'paint', S, 0, w, y0, y1, d0, d1, c, { ends: false, ...o });
      // Dark glass over green pickets and a red rail, a painted frieze under the beam.
      flat(out, 'paint', S, 0, w, B, 3.05, -0.12, grey);
      if (detail === 1) {
        flat(out, 'paint', S, 0, w, B, 1.68, 0.02, GREEN);
        flat(out, 'paint', S, 0, w, 3, T, 0.05, GREEN);
        continue;
      }
      q(3, 3.13, -0.12, 0.05, pale);
      q(3.13, 3.52, -0.12, 0.03, rgb('3d6c93'));
      q(B, B + 0.14, -0.1, 0.1, VERM);
      q(1.14, 1.42, -0.1, 0.12, VERM);
      if (detail === 2) for (const [y0, y1] of [[B + 0.14, 1.14], [1.42, 1.68]]) q(y0, y1, -0.1, 0.02, GREEN);
      else {
        const m = 15;
        for (let i = 0; i < m; i++) for (const [y0, y1] of [[B + 0.14, 1.14], [1.42, 1.68]]) slab(out, 'paint', S, 0.24 + ((w - 0.48) * i) / m, 0.24 + ((w - 0.48) * (i + 0.72)) / m, y0, y1, -0.1, 0.02, GREEN, { bottom: false });
        for (let i = 0; i < 4; i++) quad(out, 'paint', f, S.q(0.3 + i * 0.47, 3.3, 0.06), S.q(0.52 + i * 0.47, 3.18, 0.06), S.q(0.76 + i * 0.47, 3.32, 0.06), S.q(0.52 + i * 0.47, 3.47, 0.06), i % 2 ? rgb('b24a35') : GOLD);
      }
      // The guardian figure sits behind the glass.
      flat(out, 'paint', S, w / 2 - 0.5, w / 2 + 0.5, 1.6, 2.15, -0.1, rgb('5d3a30'));
      flat(out, 'paint', S, w / 2 - 0.17, w / 2 + 0.17, 2.15, 2.5, -0.1, rgb('8d7566'));
    }
  }
  for (const z of rows) {
    const S = side(f, [-X, z], [X, z]);
    if (detail === 1) slab(out, 'paint', S, 0, 2 * X, 3.52, T, -0.12, 0.12, VERM);
    else {
      slab(out, 'paint', S, 0, 2 * X, 3.52, 3.94, -0.14, 0.14, rgb('33463f'));
      slab(out, 'paint', S, 0, 2 * X, 3.94, T, -0.16, 0.16, pale);
      if (detail === 3 && z) for (const d of [-0.15, 0.15]) for (let i = 0; i < 16; i++) {
        const u = 0.42 + i * 0.598,
          p = [S.q(u, 3.72, d), S.q(u + 0.2, 3.6, d), S.q(u + 0.4, 3.74, d), S.q(u + 0.2, 3.86, d)];
        quad(out, 'paint', f, ...(d > 0 ? p : p.reverse()), i % 5 === 2 ? GOLD : rgb('5fa08c'));
      }
    }
  }
  if (detail > 1) {
    // The white curtain at the back of the passage.
    for (const d of [0.03, -0.03]) box(out, 'paint', f, [-IN + 0.2, 2.65, -Z + d - 0.01], [IN - 0.2, 3.56, -Z + d + 0.01], WHITE, { bottom: true });
    if (detail === 3) for (let i = 0; i < 8; i++) for (const [z, s] of [[-Z + 0.05, 1], [-Z - 0.05, -1]]) {
      const c = -1.93 + i * 0.55,
        p = [[c, 2.85, z], [c + s * 0.17, 3.1, z], [c, 3.35, z], [c - s * 0.17, 3.1, z]];
      quad(out, 'paint', f, ...p, rgb('c9b79a'));
    }
  }
  box(out, 'paint', f, [-X, T - 0.02, -Z], [X, T + 0.14, Z], DEEP, { bottom: true });
  box(out, 'paint', f, [-X + 0.05, T, -Z + 0.05], [X - 0.05, 5.3, Z - 0.05], DEEP, { top: false });
  // Two tiers of brackets with white block ends carry the balcony.
  if (detail === 2) K.arms(out, f, X, Z, T + 0.12, 5.2, 0.9, detail, { step: 1.22, color: VERM });
  if (detail === 3) for (const S of around(f, X, Z)) {
    const m = Math.round(S.length / 1.22);
    for (let i = 0; i <= m; i++) {
      const u = (S.length * i) / m;
      for (const [y, h, d] of [[4.24, 0.3, 0.3], [4.54, 0.26, 0.62], [4.94, 0.26, 0.98]]) {
        slab(out, 'paint', S, u - 0.11, u + 0.11, y, y + h, 0, d, VERM);
        if (d > 0.4) flat(out, 'paint', S, u - 0.09, u + 0.09, y + 0.05, y + 0.22, d + 0.01, WHITE);
      }
      slab(out, 'paint', S, u - 0.42, u + 0.42, 4.6, 4.74, 0, 0.42, VERM);
      if (i < m) slab(out, 'paint', S, u, u + S.length / m, 4.98, 5.12, 0.4, 0.7, VERM, { ends: false });
    }
  }
  box(out, 'paint', f, [-6.05, 5.18, -4.25], [6.05, 5.42, 4.25], VERM, { bottom: true });
  if (detail > 1) for (const S of around(f, 6.06, 4.26)) flat(out, 'paint', S, 0, S.length, 5.24, 5.4, 0.01, GOLD);
  const r = [5.9, 4.1];
  railing(out, f, [[-r[0], r[1]], [r[0], r[1]], [r[0], -r[1]], [-r[0], -r[1]], [-r[0], r[1]]], 5.42, detail, { color: VERM, slot: 'paint', h: 0.62, caps: false, gap: 1.2 });
  if (detail === 3) for (const S of around(f, r[0], r[1])) for (let i = 0; i <= 8; i++) flat(out, 'paint', S, (S.length * i) / 8 - 0.12, (S.length * i) / 8 + 0.12, 5.9, 6.03, 0.12, GOLD);
  // The upper storey: gilt-mounted black doors in the middle, green panels with gilt beasts at the sides.
  const x = 4.4,
    z = 2.9;
  box(out, 'paint', f, [-x, 5.35, -z], [x, 8.75, z], WALL, { top: false });
  for (const [k, S] of around(f, x, z).entries()) {
    const l = S.length,
      m = l / 2;
    if (k % 2 === 0) {
      flat(out, 'paint', S, m - 1.15, m + 1.15, 5.42, 6.45, 0.06, DARK);
      for (const s of [-1, 1]) flat(out, 'paint', S, m + s * 3.35 - 0.86, m + s * 3.35 + 0.86, 5.9, 6.65, 0.06, rgb('2f4f48'));
      if (detail === 3) {
        for (const s of [-1, 1]) {
          const c = m + s * 3.35;
          quad(out, 'paint', f, S.q(c, 6.05, 0.1), S.q(c + 0.45, 6.27, 0.1), S.q(c, 6.5, 0.1), S.q(c - 0.45, 6.27, 0.1), GOLD);
          for (const v of [5.84, 6.62]) slab(out, 'paint', S, c - 0.9, c + 0.9, v, v + 0.08, 0.04, 0.1, GOLD, { ends: false });
          for (const v of [5.65, 6.0, 6.3]) quad(out, 'paint', f, S.q(m + s * 0.58, v - 0.12, 0.1), S.q(m + s * 0.58 + 0.34, v, 0.1), S.q(m + s * 0.58, v + 0.12, 0.1), S.q(m + s * 0.58 - 0.34, v, 0.1), GOLD);
          slab(out, 'paint', S, m + s * 1.23 - 0.08, m + s * 1.23 + 0.08, 5.42, 6.62, 0.04, 0.12, DARK);
        }
        slab(out, 'paint', S, m - 1.31, m + 1.31, 6.45, 6.62, 0.04, 0.12, GOLD);
      }
    } else flat(out, 'paint', S, 0.6, l - 0.6, 5.9, 6.65, 0.05, DEEP);
    if (detail > 1) {
      for (const u of k % 2 ? [0, m, l] : [0, m - 2.35, m + 2.35, l]) slab(out, 'paint', S, Math.max(u - 0.2, -0.2), Math.min(u + 0.2, l + 0.2), 5.4, 7.5, 0, 0.2, WALL, { bottom: false, top: false });
      // White, painted green and pale bands under the brackets.
      slab(out, 'paint', S, -0.2, l + 0.2, 6.72, 6.84, 0, 0.21, pale, { ends: false });
      slab(out, 'paint', S, -0.2, l + 0.2, 6.84, 7.1, 0, 0.22, rgb('33463f'), { ends: false });
      slab(out, 'paint', S, -0.2, l + 0.2, 7.1, 7.24, 0, 0.23, pale, { ends: false });
      if (detail === 3) for (let i = 0, c = Math.round(l / 0.6); i < c; i++) {
        const u = (l * (i + 0.5)) / c;
        quad(out, 'paint', f, S.q(u, 6.87, 0.23), S.q(u + 0.2, 6.97, 0.23), S.q(u, 7.07, 0.23), S.q(u - 0.2, 6.97, 0.23), rgb('5fa08c'));
      }
    }
  }
  if (detail === 2) K.arms(out, f, x, z, 7.3, 8.3, 1.2, detail, { step: 1.1, color: DEEP });
  if (detail === 3) for (const S of around(f, x, z)) {
    const m = Math.round(S.length / 1.1);
    for (let i = 0; i <= m; i++) {
      const u = (S.length * i) / m;
      for (const [y, h, d, w] of [[7.3, 0.24, 0.45, 0.4], [7.58, 0.22, 0.85, 0.34], [7.84, 0.22, 1.25, 0.34]]) {
        slab(out, 'paint', S, u - w, u + w, y, y + h * 0.7, 0, d - 0.15, DEEP);
        slab(out, 'paint', S, u - 0.1, u + 0.1, y, y + h, 0, d, DEEP);
        flat(out, 'paint', S, u - 0.08, u + 0.08, y + 0.04, y + h - 0.03, d + 0.01, WHITE);
      }
    }
    slab(out, 'paint', S, -1.1, S.length + 1.1, 8.04, 8.24, 1, 1.18, DEEP, { ends: false });
  }
  const roof = { hx: 7, hz: 6.2, yE: 8.35, yR: 11.95, gx: 4.95, gable: 0.54, sag: 0.3, lift: 0.4, verge: 0.4 };
  if (detail === 3) tiled(out, f, roof, 0.45);
  irimoya(out, 'tile', f, roof, detail, K.look([x + 0.1, z + 0.1, 0.5], { thick: 0.5, fascia: RED, rafters: 0.4, board: RED, face: ['paint', DEEP] }));
  K.top(out, f, 5.2, 11.9, 0.62, 0.55, detail);
  if (detail > 1) for (const s of [1, -1]) {
    box(out, 'paint', f, [-0.42, 6.42, s * 3.95 - 0.09], [0.42, 7.46, s * 3.95 + 0.09], GOLD, { bottom: true });
    flat(out, 'paint', s > 0 ? side(f, [-0.3, 4.05], [0.3, 4.05]) : side(f, [0.3, -4.05], [-0.3, -4.05]), 0, 0.6, 6.54, 7.34, 0, rgb('2a3350'));
    // Its stem reaches back to the wall under the brackets.
    box(out, 'paint', f, [-0.1, 7.2, s > 0 ? 2.8 : -3.9], [0.1, 7.34, s > 0 ? 3.9 : -2.8], DEEP, { bottom: true });
    if (detail === 3) {
      // Gilt rafter ends in a line under the eaves.
      for (const [k, E] of around(f, 6.72, 5.92).entries()) {
        if (s < 0) break;
        const m = Math.round((E.length * 0.9) / 0.4);
        for (let i = 0; i <= m; i++) {
          const u = E.length * (0.05 + (0.9 * i) / m),
            a = (u / E.length) * 2 - 1;
          flat(out, 'paint', E, u - 0.07, u + 0.07, 7.8 + 0.4 * Math.pow(a, 4), 7.93 + 0.4 * Math.pow(a, 4), 0.05 + (k % 2) * 0.01, GOLD);
        }
      }
    }
  }
  // Beside the gate: low walls with green bars under dark tiles, close the way to the ranges.
  for (const s of [-1, 1]) {
    D.gallery(out, s < 0 ? [-7.95, 56, -4.75, 58.2] : [4.35, 56, 7.55, 58.2], 0, { h: 2.65, rise: 0.75, eave: 0.45, floor: 0.35, front: 'window', back: 'window', step: 2.6 }, detail);
    if (detail < 2) continue;
    // The great paper lantern under its own small gable, on a red stand.
    const l = frame(f.xz(s * 5.85, Z + 0.95)[0], f.xz(0, Z + 0.95)[1], -0.18),
      c = detail === 3 ? 12 : 7;
    box(out, 'paint', l, [-0.6, -0.3, -0.13], [0.6, 0.62, 0.13], DEEP);
    box(out, 'paint', l, [-0.13, -0.3, -0.5], [0.13, 0.42, 0.5], DEEP);
    box(out, 'paint', l, [-0.09, 0.6, -0.09], [0.09, 1.36, 0.09], DEEP, { top: false });
    lathe(out, 'paint', l.xz(0, 0), [[1.28, 0.17, 0.17], [1.36, 0.24, 0.24], [1.6, 0.37, 0.37], [2, 0.41, 0.41], [2.4, 0.37, 0.37], [2.62, 0.24, 0.24], [2.7, 0.17, 0.17]], c, WHITE);
    box(out, 'paint', l, [-0.07, 2.65, -0.07], [0.07, 3.3, 0.07], DEEP, { top: false });
    if (detail === 3) for (const k of [1, -1]) for (const [i, y] of [1.64, 1.87, 2.1, 2.33].entries()) quad(out, 'paint', l, ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [k * u * 0.1, y + v * 0.08, k * (0.425 - 0.45 * Math.pow(y + v * 0.08 - 2, 2))]), i % 3 ? DARK : grey);
    hood(out, l, detail);
    // Red pickets before the guardians.
    const P = side(f, s < 0 ? [-5.3, Z + 0.75] : [2.5, Z + 0.75], s < 0 ? [-2.5, Z + 0.75] : [5.3, Z + 0.75]);
    for (const y of [0.52, 1.1]) slab(out, 'paint', P, 0, P.length, y, y + 0.08, -0.03, 0.03, DEEP);
    const g = detail === 3 ? 18 : 6;
    for (let i = 0; i <= g; i++) slab(out, 'paint', P, Math.max(0, (P.length * i) / g - 0.03), Math.min(P.length, (P.length * i) / g + 0.03), 0.3, 1.24, -0.045, 0.045, DEEP);
  }
}

/** The small hollow gable over a great lantern: ridge along Z, dark tiles, a gilt pendant in front. */
function hood(out, l, detail) {
  const n = detail === 3 ? 4 : 2,
    slope = (t) => 3.5 - 0.72 * fall(t, 0.5);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n],
      p = (t, z, d = 0) => [s * t, slope(t) - d, z],
      q = (...v) => quad(out, 'tile', l, ...(s > 0 ? v : v.reverse()), GREY);
    q(p(a, 0.6), p(b, 0.6), p(b, -0.6), p(a, -0.6));
    q(p(a, -0.6, 0.12), p(b, -0.6, 0.12), p(b, 0.6, 0.12), p(a, 0.6, 0.12));
    q(p(a, 0.6, 0.12), p(b, 0.6, 0.12), p(b, 0.6), p(a, 0.6));
    q(p(b, -0.6, 0.12), p(a, -0.6, 0.12), p(a, -0.6), p(b, -0.6));
    if (i === n - 1) q(p(1, 0.6, 0.12), p(1, -0.6, 0.12), p(1, -0.6), p(1, 0.6));
    for (const [z, k] of [[0.52, 1], [-0.52, -1]]) {
      const v = [p(a, z, 0.34), p(b, z, 0.24), p(b, z, 0.11), p(a, z, 0.11)];
      quad(out, 'paint', l, ...(s * k > 0 ? v : v.reverse()), i === n - 1 ? GOLD : RED);
    }
  }
  bar(out, 'tile', l, [0, 3.5, 0.66], [0, 3.5, -0.66], 0.16, 0.14, GREY, 0.1);
  for (const [z, k] of [[0.55, 1], [-0.55, -1]]) quad(out, 'paint', l, [-k * 0.22, 3.02, z], [0, 2.86, z], [k * 0.22, 3.02, z], [0, 3.24, z], rgb('3f6fb0'));
}

/** The bronze torii at the foot of the street, on stepped granite blocks, and the stone pillar with the shrine's name. */
function torii(out, detail) {
  const f = frame(-2.9, 118.8, STREET),
    half = 2.36,
    n = pick(detail, 4, 6, 10, 16),
    c = pick(detail, 2, 2, 8, 14);
  for (const s of [-1, 1]) {
    const x = s * half;
    box(out, 'stone', f, [x - 0.78, -1, -0.78], [x + 0.78, 0.38, 0.78], STONE);
    if (detail) box(out, 'stone', f, [x - 0.62, 0.36, -0.62], [x + 0.62, 0.78, 0.62], PAVE);
    lathe(out, 'bronze', f.xz(x, 0), detail > 1 ? [[f.y + 0.76, 0.46, 0.46], [f.y + 0.95, 0.44, 0.44], [f.y + 1.05, 0.33, 0.33], [f.y + 6.2, 0.3, 0.3], [f.y + 6.22, 0.4, 0.4], [f.y + 6.42, 0.4, 0.4]] : [[f.y + 0.3, 0.34, 0.34], [f.y + 6.42, 0.31, 0.31]], n, BRONZE);
    if (detail > 1) box(out, 'bronze', f, [Math.min(x + s * 0.3, x + s * 1.3), 5.2, -0.13], [Math.max(x + s * 0.3, x + s * 1.3), 5.65, 0.13], BRONZE, { bottom: true });
  }
  box(out, 'bronze', f, [-half, 5.2, -0.13], [half, 5.65, 0.13], BRONZE, { bottom: true });
  bow(out, 'bronze', f, 4.02, 6.4, 6.74, 0.27, 0.26, rgb('5b8f82'), c, { slant: 0.4 });
  bow(out, 'bronze', f, 4.45, 6.74, 7, 0.36, 0.33, BRONZE, c, { slant: 0.4 });
  if (!detail) return;
  box(out, 'paint', f, [-0.42, 5.4, 0.12], [0.42, 6.58, 0.32], GOLD, { bottom: true });
  box(out, 'paint', f, [-0.31, 5.52, 0.3], [0.31, 6.46, 0.35], rgb('1f2b52'));
  if (detail === 3) for (const [i, y] of [6.24, 6.02, 5.8, 5.6].entries()) box(out, 'paint', f, [-0.13, y - 0.07, 0.34], [0.13, y + (i ? 0.07 : 0.09), 0.37], GOLD);
  const p = [3.35, 0.7];
  box(out, 'stone', f, [p[0] - 0.55, -0.8, p[1] - 0.55], [p[0] + 0.55, 0.95, p[1] + 0.55], STONE);
  box(out, 'stone', f, [p[0] - 0.25, 0.95, p[1] - 0.25], [p[0] + 0.25, 3.4, p[1] + 0.25], PAVE);
  if (detail === 3) for (let i = 0; i < 4; i++) box(out, 'paint', f, [p[0] - 0.12, 1.5 + i * 0.45, p[1] + 0.24], [p[0] + 0.12, 1.75 + i * 0.45, p[1] + 0.27], rgb('6d6a62'));
}

/** The water pavilion: four posts with gilt shoes, a wave-shaped gable to the court, a granite basin. */
function water(out, detail) {
  const f = frame(-18, 19.6, 0, [1, 0]);
  if (!detail) return G.far(out, f, 2.9, 1.95, 2.8, -0.2, 2.4, 3.5, 1.2, 0.9);
  box(out, 'stone', f, [-1.9, -0.6, -1.5], [1.9, 0.08, 1.5], PAVE);
  for (const x of [-1.2, 1.2]) for (const z of [-0.95, 0.95]) {
    box(out, 'paint', f, [x - 0.1, 0.2, z - 0.1], [x + 0.1, 2.45, z + 0.1], RED, { top: false });
    if (detail === 1) continue;
    box(out, 'stone', f, [x - 0.18, 0, z - 0.18], [x + 0.18, 0.22, z + 0.18], STONE);
    box(out, 'paint', f, [x - 0.12, 0.22, z - 0.12], [x + 0.12, 0.5, z + 0.12], GOLD);
  }
  for (const z of [-0.95, 0.95]) for (const [y, h] of [[1.95, 0.16], [2.3, 0.18]]) box(out, 'paint', f, [-1.45, y, z - 0.09], [1.45, y + h, z + 0.09], RED, { bottom: true });
  for (const x of [-1.2, 1.2]) box(out, 'paint', f, [x - 0.08, 2.3, -1.4], [x + 0.08, 2.48, 1.4], RED, { bottom: true });
  irimoya(out, 'copper', f, { hx: 2.9, hz: 1.95, yE: 2.62, yR: 3.45, gx: 2.75, gable: 1, sag: 0.25, lift: 0.12, verge: 0.12 }, detail, G.look([1.4, 1, 0.1, 2.5], { thick: 0.2, rafters: 0.3, board: RED, drop: 0.3 }));
  wave(out, G, f, { half: 1.95, w: 1.95, rise: 0.55, yE: 2.62, yB: 3, z0: 0.2, z1: 2.05, depth: 1, thick: 0.17, board: 0.2 }, detail);
  // Boards close the roof from below.
  quad(out, 'paint', f, [-1.45, 2.52, 1.02], [-1.45, 2.52, -1.02], [1.45, 2.52, -1.02], [1.45, 2.52, 1.02], DEEP);
  G.top(out, f, 2.7, 3.4, 0.22, 0.24, Math.min(detail, 2));
  box(out, 'stone', f, [-0.82, 0, -0.4], [0.82, 0.55, 0.4], rgb('8d8a84'), { topSlot: 'paint', topColor: rgb('4a5a58') });
  if (detail > 1) for (const z of [-0.3, 0.3]) box(out, 'paint', f, [-0.75, 0.6, z - 0.03], [0.75, 0.65, z + 0.03], rgb('c9b48a'));
}

/** A guardian lion-dog, seated on its granite pedestal, its head turned a little to the middle. */
function lionDog(out, x, z, s, detail) {
  const f = frame(x, z, 0, [s * -0.35, 1]),
    G2 = rgb('b9b4a6');
  box(out, 'stone', f, [-1.15, -0.6, -1.15], [1.15, 0.5, 1.15], STONE);
  if (detail < 2) {
    box(out, 'stone', f, [-0.9, 0.5, -0.9], [0.9, 1.55, 0.9], STONE);
    lathe(out, 'stone', [x, z], [[1.55, 0.6, 0.7], [2.5, 0.5, 0.5], [3.3, 0.3, 0.3]], 4, G2);
    return;
  }
  box(out, 'stone', f, [-0.85, 0.5, -0.85], [0.85, 1.3, 0.85], STONE);
  box(out, 'stone', f, [-1, 1.3, -1], [1, 1.55, 1], PAVE);
  const n = detail === 3 ? 10 : 6,
    blob = (u, w, y0, y1, rx, rz) => lathe(out, 'stone', f.xz(u, w), [[y0, rx * 0.6, rz * 0.6], [y0 + (y1 - y0) * 0.35, rx, rz], [y0 + (y1 - y0) * 0.7, rx * 0.85, rz * 0.85], [y1, rx * 0.25, rz * 0.25]], n, G2);
  // Haunches, chest, mane and head, ears, forelegs, the tail standing up behind.
  blob(0, -0.35, 1.5, 2.4, 0.55, 0.6);
  blob(0, 0.05, 1.7, 2.85, 0.44, 0.45);
  blob(0, 0.2, 2.3, 3.45, 0.5, 0.47);
  box(out, 'stone', f, [-0.21, 2.62, 0.45], [0.21, 2.8, 0.8], G2, { bottom: true });
  box(out, 'stone', f, [-0.24, 2.8, 0.4], [0.24, 3.02, 0.86], G2, { bottom: true });
  for (const e of [-1, 1]) {
    box(out, 'stone', f, [e * 0.27 - 0.1, 1.55, 0.3], [e * 0.27 + 0.1, 2.4, 0.55], G2);
    box(out, 'stone', f, [e * 0.27 - 0.14, 1.55, 0.35], [e * 0.27 + 0.14, 1.7, 0.75], G2);
    box(out, 'stone', f, [e * 0.4 - 0.12, 2.85, 0.05], [e * 0.4 + 0.12, 3.18, 0.22], G2);
  }
  blob(0, -0.85, 1.6, 2.75, 0.22, 0.2);
}

function build(out, detail) {
  // The pale paving of the court, from the gate to the steps of the hall.
  const g = frame(0, 0, 0);
  for (const [x0, z0, x1, z1] of [[-13, 10.4, 8, 34], [-7, 34, 8, 51.5]]) box(out, 'stone', g, [x0, -1, z0], [x1, 0.05, z1], PAVE);
  haiden(out, detail);
  inner(out, detail);
  gate(out, detail);
  // The low ranges beside the gate.
  for (const r of [[-22.6, 53.8, -7.7, 59.9], [7.3, 55.6, 16.2, 61.6]]) {
    if (detail) K.gallery(out, r, 0, { h: 2.9, rise: 1.7, eave: 1.1, floor: 0.35, front: 'window', back: 'window', step: 2.6 }, detail);
    else K.far(out, frame((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 0), (r[2] - r[0]) / 2, 3, (r[2] - r[0]) / 2 - 0.2, -1.2, 2.8, 4.9, (r[2] - r[0]) / 2 - 0.4, 2);
  }
  if (detail > 1) {
    const c = frame(-13.4, 56.85, 0),
      p = (s, t, z) => [s * 1.5 * t, 5.15 - 1.25 * fall(t, 0.4), z],
      m = detail === 3 ? 4 : 2;
    for (const s of [-1, 1]) for (let i = 0; i < m; i++) {
      const v = [p(s, i / m, 2.6), p(s, (i + 1) / m, 2.6), p(s, (i + 1) / m, 0), p(s, i / m, 0)],
        e = [[0, -0.22, 0], [0, -0.22, 0], [0, 0, 0], [0, 0, 0]].map((o, j) => [v[j > 1 ? 3 - j : j][0], v[j > 1 ? 3 - j : j][1] + o[1], 2.6]),
        k = [[v[0][0], 3.3, 2.35], [v[1][0], 3.3, 2.35], [v[1][0], v[1][1] - 0.1, 2.35], [v[0][0], v[0][1] - 0.1, 2.35]];
      quad(out, 'tile', c, ...(s > 0 ? v : v.reverse()), GREY);
      quad(out, 'tile', c, ...(s > 0 ? e : e.reverse()), GREY);
      quad(out, 'paint', c, ...(s > 0 ? k : k.reverse()), WALL);
    }
    bar(out, 'tile', c, [0, 5.15, 2.7], [0, 5.15, 0], 0.26, 0.2, GREY, 0.1);
  }
  water(out, detail);
  torii(out, detail);
  if (!detail) return;
  for (const s of [-1, 1]) lionDog(out, -0.1 + s * 9.3, 14.5, s, detail);
  // The pillar beside the lions, and the two stone lanterns outside the gate.
  box(out, 'stone', g, [10.75, -0.4, 14.1], [11.4, 2.9, 14.5], rgb('a7a59c'));
  for (const x of [-7.3, 7.1]) stoneLantern(out, 'stone', [x, 62.6], 0, 3.1, rgb('c2beb4'), detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'bronze', 'copper', 'tile', 'paint'] });
export const raw = { skyline: (out) => build(out, 0), district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
