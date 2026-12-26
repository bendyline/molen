/**
 * Omkareshwar Temple on Mandhata island, seen from the Narmada: the banded pink spire over the shrine, the pillared
 * hall beside it with a little domed kiosk, the court they stand on, and in front of them the tall open gallery of
 * concrete posts, decks and ramps that brings pilgrims up from the bank.
 *
 * Sizes come from a camera solved on the one open photograph taken across the river, scaled by the mapped line of
 * the precinct's river side and the mapped bank and footbridge. X runs along the bank to the east by south, Z to the
 * river; the origin is on the bank in front of the gallery and Y = 0 is the bank's level.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, coursed, flat, lid, pick, rod, shikhara, sides, skin, spirelet, turn } from './indic.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  frame: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'plaster_lime', roughness: 0.9 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
  court: { slot: 'foundation', graph: 'plaster_lime', roughness: 0.95 },
};
const STONE = rgb('bd9a8f'),
  GROOVE = rgb('8f6d63'),
  STONED = rgb('a98277'),
  PINK = rgb('b57a74'),
  PINKD = rgb('99635e'),
  EAVE = rgb('dcb0ae'),
  WALL = rgb('c69a92'),
  COLUMN = rgb('d9b4ad'),
  TILE = rgb('a15f59'),
  TILED = rgb('874c47'),
  FLOOR = rgb('b39c92'),
  ROCK = rgb('5b4238'),
  BANK = rgb('6d6f52'),
  GRASS = rgb('606a48'),
  CRAG = rgb('7b6d5d'),
  DARK = rgb('2a1c1a'),
  RAIL = rgb('9d9089'),
  WHITE = rgb('d3bfb6'),
  ORANGE = rgb('d9693f');

/** The gallery's two wings: u runs along each front from its west end, d out to the river. */
const L = facade([-51, -12.3], [1, 0.2126]),
  R = facade([-14, -6], [1, -0.123]);
/** Front posts of the west wing, of the recess that joins the wings and of the east wing. */
const LP = [0.5, 3.4, 8.8, 14.7, 21.1, 27.7, 32],
  RP = [0, 3.4, 7.1, 11.1, 14.5, 19.8, 25.9, 31.3, 37.3, 40.8, 44.4, 49.2];
/** The rounded east end: front points past the last straight post, and the back of the decks there. */
const END = [[37.1, -12.9], [38.6, -14.6], [39.1, -16.8]],
  ENDBACK = [[35, -18.9], [35.8, -18.8], [36.4, -18.6]];
/** Deck levels from the bank up: frame beams, then the two open storeys under the roof. */
const LV = { f: 3.2, e: 7.7, d: 11.5, c: 15.3, b: 19.4, a: 23.2, t: 27.3 };
/** The court behind the gallery, the hall's floor and the shrine's middle. */
const COURT = [[-36, -17.4], [-20, -13.6], [-14, -13.2], [14, -16.6], [14.6, -26], [12.6, -35], [12.6, -38], [-36, -38]],
  HALL = { x0: -26, x1: -3.6, z0: -37, z1: -25, y: 27.4 },
  S = [1.1, -31];

/** A deck between a front and a back line of points; y gives its top at each pair, t its thickness. */
function deck(out, slot, front, back, y, t, color, top = color) {
  const at = ([x, z], v) => [x, v, z];
  const n = front.length;
  const Y = front.map((_, i) => (typeof y === 'number' ? y : y[i]));
  for (let i = 0; i + 1 < n; i++) {
    const [a, b, c, e] = [front[i], front[i + 1], back[i + 1], back[i]],
      [p, q] = [Y[i], Y[i + 1]];
    quad4(out, slot, at(a, p), at(b, q), at(c, q), at(e, p), top);
    quad4(out, slot, at(e, p - t), at(c, q - t), at(b, q - t), at(a, p - t), color);
    quad4(out, slot, at(a, p - t), at(b, q - t), at(b, q), at(a, p), color);
    quad4(out, slot, at(c, q - t), at(e, p - t), at(e, p), at(c, q), color);
  }
  quad4(out, slot, at(back[0], Y[0] - t), at(front[0], Y[0] - t), at(front[0], Y[0]), at(back[0], Y[0]), color);
  quad4(out, slot, at(front[n - 1], Y[n - 1] - t), at(back[n - 1], Y[n - 1] - t), at(back[n - 1], Y[n - 1]), at(front[n - 1], Y[n - 1]), color);
}
const xz = (F, u, d) => {
  const p = F.P(u, 0, d);
  return [p[0], p[2]];
};
/** A square post on a facade, open at top and foot. */
const post = (out, F, u, d, y0, y1, w, color = PINK) => fbox(out, 'frame', F, u - w, u + w, y0, y1, d - w * 2, d, color);

/** Three rails along a deck's edge, with uprights close up. */
function rails(out, F, u0, u1, y0, y1, d, detail) {
  if (detail < 2) return;
  for (const h of pick(detail, [], [], [1.05], [0.4, 0.75, 1.1])) {
    const e = 0.035;
    quad4(out, 'frame', F.P(u0, y0 + h - e, d), F.P(u1, y1 + h - e, d), F.P(u1, y1 + h + e, d), F.P(u0, y0 + h + e, d), RAIL);
    if (detail === 3) quad4(out, 'frame', F.P(u0, y0 + h + e, d), F.P(u1, y1 + h + e, d), F.P(u1, y1 + h + e, d - 0.07), F.P(u0, y0 + h + e, d - 0.07), RAIL);
  }
  if (detail < 3) return;
  const n = Math.max(1, Math.round((u1 - u0) / 1.5));
  for (let i = 1; i < n; i++) {
    const u = u0 + ((u1 - u0) * i) / n,
      y = y0 + ((y1 - y0) * i) / n;
    flat(out, 'frame', F, u - 0.03, u + 0.03, y, y + 1.1, d - 0.02, RAIL);
  }
}

/** A stepped tile pyramid with a knob, on a low plinth. */
function pyramid(out, [x, z], y, h, w, d) {
  const q = Math.SQRT2,
    a = -0.21;
  const o = { rotation: Math.PI / 4 + a };
  turn(out, 'frame', [x, z], [[y - 0.6, w * 0.96 * q], [y, w * 0.96 * q]], 4, PINK, o);
  const n = pick(d, 1, 1, 4, 7);
  for (let i = 0; i < n; i++) {
    const [r, s] = [w * (1 - i / n) * q, w * (1 - (i + 1) / n) * q],
      [e, f] = [y + (h * i) / n, y + (h * (i + 1)) / n];
    if (n === 1) turn(out, 'tile', [x, z], [[e, r], [f, 0]], 4, TILE, o);
    else {
      turn(out, 'tile', [x, z], [[e - 0.08, r + 0.05], [e, r + 0.05]], 4, TILED, { ...o, capTop: false });
      turn(out, 'tile', [x, z], [[e, r + 0.05], [f, s]], 4, TILE, { ...o, capTop: false });
    }
  }
  if (d > 1) turn(out, 'frame', [x, z], [[y + h - 0.1, 0.1], [y + h + 0.12, 0.17], [y + h + 0.5, 0]], pick(d, 4, 4, 4, 6), EAVE);
}

/** The west wing: five open decks joined by ramps under two sloping roofs, on a pink base wall. */
function westWing(out, d) {
  const depth = (u) => (u < 9 ? 4.2 : 7.4);
  const line = (us, o = 0) => [us.map((u) => xz(L, u, o)), us.map((u) => xz(L, u, -depth(u)))];
  const us = d ? [0, 8.95, 9.05, 32.3] : [0, 32.3];
  for (const k of ['e', 'd', 'c', 'b']) {
    const [f, b] = line(us);
    deck(out, 'frame', f, b, LV[k], 0.6, PINK, FLOOR);
    rails(out, L, 0.8, 32, LV[k], LV[k], -0.2, d);
  }
  // The lowest deck climbs to the west.
  deck(out, 'frame', [xz(L, 0.4, 0), xz(L, 21.1, 0)], [xz(L, 0.4, -4), xz(L, 21.1, -4)], [4.9, 2.8], 0.5, PINK, FLOOR);
  fbox(out, 'court', L, 20.4, 32.6, -2, 2.8, -7, 0.25, WALL);
  // Roofs, both rising to the east.
  deck(out, 'frame', [xz(L, -0.8, 0.9), xz(L, 28, 0.9)], [xz(L, -0.8, -4.4), xz(L, 28, -7.6)], [22.8, 23.8], 0.35, EAVE);
  deck(out, 'frame', [xz(L, 2.6, -0.5), xz(L, 27.6, -0.5), xz(L, 28, 0.6), xz(L, 41.4, 0.6)], [xz(L, 2.6, -4.3), xz(L, 27.6, -7.8), xz(L, 28, -7.8), xz(L, 41.4, -5.5)], [24.6, 25.4, 25.4, 25.8], 0.35, EAVE);
  deck(out, 'frame', [xz(L, 27.7, 0), xz(L, 32.3, 0)], [xz(L, 27.7, -7.4), xz(L, 32.3, -7.4)], 22.3, 0.6, PINK, FLOOR);
  const roofAt = (u) => (u < 27 ? 22.5 + u / 28 : 25.1);
  LP.forEach((u, i) => {
    if (d === 0 && i % 2 === 0 && i !== 6) return;
    post(out, L, u, -0.05, u > 21 && d < 2 ? 2.6 : -2, roofAt(u), 0.33);
    if (d) post(out, L, u, -depth(u) + 1, -2, roofAt(u) - 0.1, 0.28, PINKD);
    if (d > 1 && u > 6) post(out, L, u, -3, -2, roofAt(u) - 0.1, 0.24, PINKD);
    if (d > 1 && u > 3 && u < 27) post(out, L, u, -0.8, 22.4 + u / 28, 24.4 + u / 31, 0.2);
  });
  // Ramps climbing from deck to deck behind the posts.
  if (d > 1)
    for (const [y, Y] of [[LV.e, LV.d], [LV.d, LV.c], [LV.c, LV.b], [2.9, LV.e]]) {
      const [a, b] = [9.5, 27];
      deck(out, 'frame', [xz(L, a, -3.4), xz(L, b, -3.4)], [xz(L, a, -6.2), xz(L, b, -6.2)], [y + 0.02, Y - 0.02], 0.3, PINKD, FLOOR);
      rails(out, L, a, b, y, Y, -3.4, d);
    }
  // Dark hillside behind the lower decks.
  flat(out, 'dark', L, 9.1, 37.4, -2, LV.b - 0.6, -7.3, ROCK);
  for (const [u, w, h, o] of [[8.3, 2.6, 3.3, -2.8], [25.2, 3.2, 3.4, -4.2]]) pyramid(out, xz(L, u, o), 24.9 + u / 31, h, w, d);
}

/** The recess between the wings: set-back decks, a blind pink panel and a small spired shrine at its foot. */
function recess(out, d) {
  const o = -2.6;
  for (const y of [LV.e, LV.d, LV.c, LV.b, 22.3]) deck(out, 'frame', [xz(L, 32.2, o), xz(L, 38.2, o)], [xz(L, 32.2, -7.2), xz(L, 38.2, -7.2)], y, 0.6, PINK, FLOOR);
  fbox(out, 'frame', L, 33.2, 38, LV.c, LV.b - 0.5, o - 0.4, o - 0.15, PINK);
  if (d) post(out, L, 33.6, o + 0.05, 0, 22.2, 0.24);
  spirelet(out, 'stone', [-16.5, -5.5], -1, 1.95, 11.2, d, [WHITE, STONE, WHITE]);
}

/** The east wing: a tall open frame of posts and beams, two railed decks and a flat roof, rounded at its east end. */
function eastWing(out, d) {
  const N = 49.2;
  const front = (o) => [xz(R, -0.6, o), xz(R, N, o), ...END.map(([x, z], i) => [x + o * [0.55, 0.85, 1][i], z + o * [0.85, 0.5, 0][i]])],
    back = (o) => [xz(R, -0.6, o), xz(R, N, o), ...ENDBACK];
  const few = d === 0;
  const all = (o, b) => (few ? [[front(o)[0], front(o)[1], front(o)[3]], [back(b)[0], back(b)[1], back(b)[3]]] : [front(o), back(b)]);
  deck(out, 'frame', ...all(0.9, -7), LV.t, 0.45, EAVE);
  deck(out, 'frame', ...all(0, -7), LV.a, 0.85, PINK, FLOOR);
  // The curved lower eave runs from the eighth bay round the end.
  if (d) deck(out, 'frame', [xz(R, 36, 0), ...front(0.95).slice(1)], [xz(R, 36, -0.4), ...front(-0.4).slice(1)], LV.a + 0.05, 0.3, EAVE);
  // The second deck is level to the seventh post, then climbs as a ramp.
  deck(out, 'frame', [xz(R, -0.6, 0), xz(R, 20, 0)], [xz(R, -0.6, -7), xz(R, 20, -7)], LV.b, 0.8, PINK, FLOOR);
  deck(out, 'frame', [xz(R, 20, -0.02), xz(R, N, d ? -1.5 : -0.02)], [xz(R, 20, -7), xz(R, N, -5)], [LV.b, LV.a - 1.0], 0.8, PINK, FLOOR);
  const beam = (u0, u1, y, o, t) => fbox(out, 'frame', R, u0, u1, y - t, y, o - 0.5, o, o < -1 ? PINKD : PINK, { bottom: true });
  for (const [k, u0, u1] of [['b', 37, N], ['c', 0, N], ['d', 0, N], ['e', 0, N], ['f', 0, 25.9]]) {
    beam(u0, u1, LV[k], -0.05, 0.6);
    if (d) beam(u0, u1, LV[k], -2.8, 0.5);
    if (d && k !== 'f') deckEnd(out, LV[k], 0.55);
  }
  RP.forEach((u, i) => {
    if (few && i % 2) return;
    const w = i > 7 ? 0.42 : 0.35;
    post(out, R, u, 0, i > 6 && i !== 8 ? (d < 2 ? 5 : 4) : -2, LV.t - 0.4, w);
    if (d) post(out, R, u, -2.75, i > 6 ? 4 : -2, LV.a - 0.8, 0.27, PINKD);
    if (d > 1) post(out, R, u, -6, LV.b, LV.t - 0.4, 0.27);
  });
  END.forEach(([x, z], i) => {
    if (few && i !== 1) return;
    const E = facade([x, z], [[0.8, -0.6], [0.4, -0.92], [0, -1]][i]);
    post(out, E, 0, 0, 4, LV.t - 0.4, 0.36);
  });
  rails(out, R, 0.4, N, LV.a, LV.a, -0.2, d);
  rails(out, R, 0.4, 20, LV.b, LV.b, -0.2, d);
  rails(out, R, 20, 48.6, LV.b, LV.a - 1, -1.4, d);
  // Blind panels between the hall of the shrine's lower storeys and the frame, and the hillside behind.
  if (d) for (const [a, b] of [[0.4, 3], [3.8, 6.7], [7.5, 10.7], [11.5, 14.1], [14.9, 17]]) flat(out, 'frame', R, a, b, LV.c, LV.b - 0.8, -3.4, PINKD);
  flat(out, 'dark', R, -5, 28, -2, LV.b - 0.8, -6.95, ROCK);
  flat(out, 'dark', R, 28, N + 1, -2, LV.b - 0.8, -6.95, ROCK);
  // The hillside falls away behind that rock face, so that it is no thin sheet from the back or the side.
  const [p, q, r, t] = [xz(R, 28, -6.96), xz(R, N + 1, -6.96), xz(R, N + 1, -9.4), xz(R, 28, -9.4)],
    v = ([x, z], y) => [x, y, z];
  quad4(out, 'court', v(q, LV.b - 0.8), v(p, LV.b - 0.8), v(t, 8), v(r, 8), CRAG);
  quad4(out, 'court', v(r, 8), v(t, 8), v(t, -2), v(r, -2), BANK);
  quad4(out, 'court', v(q, -2), v(r, -2), v(r, 8), v(q, LV.b - 0.8), BANK);
  bank(out, d);
  for (const [x, o] of [[-12.4, -3], [-1.9, -3], [8, -3], [14.6, -3], [27.3, -3]]) pyramid(out, xz(R, x + 14, o), LV.t + 0.45, 2.6, 2.1, d);
}
/** The rough bank the last posts stand on: foot, middle and brow of its face as [x, y, z], open round the ninth post. */
const BANKS = [
  [[12.9, -2, -8.9], [13, 3, -10], [13.2, 5.2, -11.2]],
  [[14.8, -2, -7.3], [15.1, 3.1, -8.4], [15.2, 5.9, -9.1]],
  [[18.9, -2, -7.1], [18.7, 3.4, -8.3], [18.5, 6, -9.4]],
  [[21.6, -2, -8.5], [21.4, 2.6, -10.4], [21.3, 5.6, -12.2]],
  [[24.6, -2, -8.8], [24.7, 2.4, -10.9], [24.9, 5.7, -12.6]],
  [[27, -2, -7.5], [26.6, 3.6, -9], [26.2, 6.1, -10.3]],
  [[31, -2, -7.9], [31.2, 3.1, -9.6], [31, 6.3, -10.7]],
  [[35.9, -2, -8.6], [35.5, 3.6, -10.1], [35.3, 6, -11.3]],
  [[40, -2, -10.2], [39.4, 3.2, -11.5], [38.8, 5.9, -12.3]],
  [[42.1, -2, -13.6], [41.2, 3, -14], [40.3, 5.7, -14.4]],
  [[42.4, -2, -18.8], [41.6, 3.1, -18.7], [40.6, 5.8, -18.6]],
];
function bank(out, d) {
  const rows = d ? BANKS : [1, 6, 8, 10].map((i) => BANKS[i]);
  const patch = (a, b, c, e, color, other) => {
    tri(out, 'court', a, b, c, color);
    tri(out, 'court', a, c, e, other);
  };
  for (let i = 0; i + 1 < rows.length; i++) {
    const [a, b] = [rows[i], rows[i + 1]],
      back = ([x, , z]) => [Math.min(x, 39.5), 6.4, Math.min(z - 0.4, -16.4)];
    const [p, q] = d ? [i % 3 === 1 ? CRAG : BANK, i % 3 ? BANK : CRAG] : [BANK, BANK];
    patch(a[0], b[0], b[1], a[1], p, q);
    patch(a[1], b[1], b[2], a[2], BANK, d ? GRASS : BANK);
    patch(a[2], b[2], back(b[2]), back(a[2]), GRASS, GRASS);
  }
}
/** One frame beam round the east end. */
function deckEnd(out, y, t) {
  const p = [xz(R, 49.2, 0), ...END];
  for (let i = 0; i + 1 < p.length; i++) {
    const F = facade(p[i], [p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]]),
      l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]);
    fbox(out, 'frame', F, 0, l, y - t, y, -0.5, -0.02, PINK, { bottom: true });
  }
}

/** The court, and the plain blocks on it west of the hall. */
function court(out, d) {
  skin(out, 'court', [[COURT, -2], [COURT, LV.a - 0.02]], STONED);
  lid(out, 'court', COURT, LV.a - 0.02, FLOOR);
  box(out, 'court', -35.6, LV.a - 0.1, -36.6, -26, 26.6, -25.4, WALL);
  if (d) {
    box(out, 'court', -35.6, 26.6, -25.7, -26, 27.3, -25.4, WALL);
    box(out, 'court', -35.6, 26.6, -36.6, -35.3, 27.3, -25.7, WALL);
  }
}

/** The pillared hall: open to the river between its posts, a flat roof with a parapet, a kiosk on its west corner. */
function hall(out, d) {
  const { x0, x1, z0, z1, y } = HALL,
    end = -6.3;
  box(out, 'court', x0, LV.a - 0.1, z0, x1, y, z1, WALL);
  const F = facade([x0, z1], [1, 0]),
    n = pick(d, 4, 7, 9, 9),
    w = end - x0;
  box(out, 'court', x0 + 0.4, y, z0 + 0.3, end, 30.7, -30.5, WALL);
  flat(out, 'dark', F, 0.6, w, y + 0.2, 30.5, -5.4, DARK);
  box(out, 'court', end, y - 0.1, z0, x1, 32.3, z1 + 0.1, WALL);
  box(out, 'frame', x0 - 0.7, 30.5, z0 - 0.2, end + 0.8, 30.8, z1 + 0.8, EAVE, true);
  box(out, 'court', x0, 30.8, z0, end, 31.7, z1 + 0.2, WALL);
  for (let i = 0; i < n; i++) {
    const u = 0.35 + ((w - 0.7) * i) / (n - 1);
    for (const o of pick(d, [0], [0], [0, -2.7], [0, -2.7])) {
      const p = F.P(u, 0, o - 0.35);
      if (d < 3) fbox(out, 'frame', F, u - 0.17, u + 0.17, y, 30.6, o - 0.52, o - 0.18, COLUMN);
      else {
        turn(out, 'frame', [p[0], p[2]], [[y, 0.27], [y + 0.35, 0.27], [y + 0.42, 0.17], [30.0, 0.15], [30.12, 0.25], [30.3, 0.3], [30.5, 0.3]], 8, COLUMN);
      }
    }
  }
  rails(out, F, 0.4, w, y, y, -0.15, d);
  if (d > 1) {
    const G = facade([end, z1 + 0.1], [1, 0]);
    for (const u of [0.5, 1.35, 2.2]) fbox(out, 'court', G, u - 0.12, u + 0.12, y, 32.1, 0, 0.09, STONED);
    fbox(out, 'court', G, -0.1, 2.8, 32.05, 32.4, 0, 0.18, WALL, { bottom: true });
    for (const f of sides([(x0 + end) / 2, (z0 + z1) / 2 + 0.1], (end - x0) / 2, (z1 - z0) / 2 + 0.1).slice(0, 1)) fbox(out, 'court', f, -9.8, 9.8, 31.6, 31.85, -0.25, 0.12, EAVE, { bottom: true });
  }
  // Domed kiosk.
  const K = [-23.9, -25.9];
  const k = pick(d, 4, 6, 8, 16);
  if (d > 1) {
    for (const a of [45, 135, 225, 315]) {
      const [cx, cz] = [K[0] + 1.35 * Math.cos((a * Math.PI) / 180), K[1] + 1.35 * Math.sin((a * Math.PI) / 180)];
      turn(out, 'frame', [cx, cz], [[31.6, 0.16], [32.6, 0.16]], 4, COLUMN);
    }
    turn(out, 'dark', K, [[31.6, 0.7], [32.6, 0.7]], 6, DARK);
  } else turn(out, 'court', K, [[31.5, 1.35], [32.6, 1.35]], k, WALL);
  turn(out, 'frame', K, d > 1 ? [[32.5, 1.2], [32.55, 1.85], [32.72, 1.8], [32.75, 1.5], [33.2, 1.38], [33.6, 1.05], [33.9, 0.55], [34.05, 0.12], [34.3, 0.2], [34.7, 0]] : [[32.6, 1.7], [33.3, 1.3], [34.2, 0]], k, EAVE);
}

/** The shrine's plan: a broad middle with three narrow steps to each corner. */
const SIDE = [[-0.86, 0.86], [-0.66, 0.86], [-0.66, 0.91], [-0.48, 0.91], [-0.48, 0.96], [-0.28, 0.96], [-0.28, 1], [0.28, 1], [0.28, 0.96], [0.48, 0.96], [0.48, 0.91], [0.66, 0.91], [0.66, 0.86]];
const PLAIN = [[-0.86, 0.86], [-0.42, 0.96], [0.42, 0.96]];
/** The spire's outline: the top of each band and its half-width. */
const BANDS = [[32.5, 1], [34.2, 0.985], [36.1, 0.95], [37.8, 0.895], [39.6, 0.82], [41.3, 0.735], [43.3, 0.62], [45.1, 0.43], [46.4, 0.23], [47.3, 0.1]];

/** The shrine: plain stepped walls and a tall curved spire cut into bands, its finial wrapped in orange cloth. */
function shrine(out, d) {
  const h = 5.15,
    side = d > 1 ? SIDE : PLAIN;
  const wall = pick(d, [[22, 1], [32.5, 1]], [[22, 1], [32.5, 1]], [[22, 1.05], [24.2, 1.05], [24.3, 1], [32.1, 1], [32.12, 1.04], [32.5, 1.04]], [[22, 1.06], [23.9, 1.06], [24.1, 1.02], [24.6, 1.02], [24.7, 1], [32.0, 1], [32.05, 1.03], [32.2, 1.03], [32.25, 1.05], [32.5, 1.05]]);
  shikhara(out, 'stone', S, wall.map(([y, w]) => [y, w * h]), side, [STONED, GROOVE], { cap: false, reveal: 0.06 });
  const rows = pick(d, [0, 2, 4, 6, 7, 9], [0, 2, 3, 4, 5, 6, 7, 8, 9], null, null)?.map((i) => BANDS[i]) ?? BANDS;
  const body = rows.map(([y, w]) => [y, w * h]);
  const cut = d > 1 ? [...coursed(body.slice(0, 7), 0.05, d === 3 ? 0.11 : 0.14), ...body.slice(7)] : body;
  shikhara(out, 'stone', S, cut, side, [STONE, GROOVE], { reveal: 0.06 });
  if (d === 3)
    for (const F of sides(S, 0)) {
      // Raised frames on the middle of every band and the notched corner stones beside them.
      BANDS.slice(0, 6).forEach(([y, w], i) => {
        const [Y, W] = BANDS[i + 1],
          m = (a) => (w + (W - w) * a) * h;
        for (const [u, v, o] of [[-0.24, -0.02, 1], [0.02, 0.24, 1], [-0.45, -0.31, 0.96], [0.31, 0.45, 0.96]]) {
          const p = (s, a, e) => F.P(s * m(a), y + (Y - y) * a, m(a) * o + e);
          quad4(out, 'stone', p(u, 0.14, 0.07), p(v, 0.14, 0.07), p(v, 0.8, 0.07), p(u, 0.8, 0.07), i % 2 ? STONED : STONE);
          quad4(out, 'stone', p(u, 0.8, 0.07), p(v, 0.8, 0.07), p(v, 0.86, -0.02), p(u, 0.86, -0.02), GROOVE);
          quad4(out, 'stone', p(u, 0.06, -0.02), p(v, 0.06, -0.02), p(v, 0.14, 0.07), p(u, 0.14, 0.07), GROOVE);
        }
      });
    }
  const n = pick(d, 4, 5, 8, 12);
  turn(out, 'stone', S, [[47, 0.62], [47.5, 0.5], [48.9, 0.42]], n, WHITE);
  turn(out, 'tile', S, d > 1 ? [[48.6, 0.4], [48.8, 0.62], [49.7, 0.7], [50.3, 0.5], [50.9, 0.12]] : [[48.6, 0.6], [49.7, 0.7], [50.9, 0]], n, ORANGE);
  if (d) rod(out, 'stone', [S[0], 50.6, S[1]], [S[0], 52.3, S[1]], 0.06, 0.03, WHITE, 4);
  if (d > 1) {
    turn(out, 'stone', S, [[51.5, 0], [51.75, 0.24], [52, 0]], n, WHITE);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) turn(out, 'stone', [S[0] + a * 0.95, S[1] + b * 0.95], [[45.6, 0.26], [46.8, 0.2], [47.0, 0.28], [47.9, 0]], pick(d, 4, 4, 4, 6), WHITE);
  }
}

function draw(out, d) {
  court(out, d);
  hall(out, d);
  shrine(out, d);
  westWing(out, d);
  recess(out, d);
  eastWing(out, d);
}

const build = (detail, maxTriangles) =>
  layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['court', 'stone', 'frame', 'tile', 'dark'] });
export const buildSkyline = build(0, 1000);
export const buildDistrict = build(1, 4000);
export const buildStreet = build(2, 16000);
export const buildCloseup = build(3, 64000);
