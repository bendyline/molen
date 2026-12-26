/**
 * Guia Fortress, Macau: the chapel of Our Lady of Guia and the lighthouse of 1865 on the upper terrace of the fort, with the
 * stone cottage beside the chapel, the vaulted service rooms and the signal house under the terrace, the lower court with
 * its ramp, gate block, parapets, sentry box and signal mast.
 *
 * Frame (footprint.json): origin in the middle of the chapel's front, +Z out of its door (south-west), Y = 0 the paving
 * before the chapel. The lower court lies COURT below it, the landing between the stairs LANDING. Plans after the mapped
 * outlines; the chapel's front and the lighthouse are measured in three photographs fitted together on the mapped
 * distance between them; the court is scaled from photographs by its doors and steps.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { disc, field, fill, orders, range, splayTop, strip } from './gothic.mjs';
import { bar, box, flat, frame, lathe, patch, pick, quad, rgb, side, slab, tri } from './wa.mjs';

export const surfaces = {
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  yellow: { slot: 'trim', graph: 'stucco', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.95 },
  plain: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
  paint: { slot: 'door', graph: 'metal_painted', roughness: 0.55 },
};

const WHITE = rgb('eeece5'),
  WORN = rgb('d8d6cf'),
  YELLOW = rgb('dcb766'),
  YELLOW2 = rgb('cda553'),
  CREAM = rgb('e2cd98'),
  TILE = rgb('a8543b'),
  TILE2 = rgb('b9664a'),
  RED = rgb('9c4a35'),
  STONE = rgb('a89d8a'),
  COPE = rgb('6d685e'),
  GRANITE = rgb('8f887a'),
  PAVE = rgb('a09c92'),
  COURT_TILE = rgb('a9705a'),
  TREAD = rgb('8d8577'),
  GREEN = rgb('1c3a33'),
  SLAT = rgb('2b5046'),
  DARK = rgb('1d2428'),
  GLASS = rgb('5b7078'),
  BLUE = rgb('27356b'),
  DOME = rgb('9a2531'),
  IRON = rgb('4a3a33'),
  TIMBER = rgb('2b2826');
const O = frame(0, 0, 0),
  south = (z) => side(O, [0, z], [1, z]),
  north = (z) => side(O, [0, z], [-1, z]),
  west = (x) => side(O, [x, 0], [x, 1]),
  east = (x) => side(O, [x, 0], [x, -1]);
const COURT = -4.2,
  LANDING = -2.5,
  DEEP = -8.5;
/** Inner line of the south-east parapet, and of the court's front wall. */
const seX = (z) => 24.6 - (24.6 - z) * 0.268,
  swZ = (x) => 20.4 + (x + 0.55) * 0.167;

/** A level piece of paving through the points, seen from above. */
function floor(out, pts, y, color, slot = 'plain') {
  for (let i = 1; i + 1 < pts.length; i++) tri(out, slot, [pts[0][0], y, pts[0][1]], [pts[i][0], y, pts[i][1]], [pts[i + 1][0], y, pts[i + 1][1]], color);
}
/** One slope of barrel tiles: eave a → b, ridge d → c (parallel to the eave, possibly shorter). */
function tiles(out, a, b, c, d, detail, pitch = 0.42) {
  if (Math.hypot(c[0] - d[0], c[2] - d[2]) < 0.01) tri(out, 'tile', a, b, c, TILE);
  else quad(out, 'tile', O, a, b, c, d, TILE);
  if (detail < 3) return;
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]),
    e = [(b[0] - a[0]) / L, 0, (b[2] - a[2]) / L],
    at = (p) => (p[0] - a[0]) * e[0] + (p[2] - a[2]) * e[2],
    [l, r] = [at(d), at(c)],
    n = Math.floor(L / pitch),
    rise = [d[0] - a[0] - e[0] * l, d[1] - a[1], d[2] - a[2] - e[2] * l];
  for (let i = 0; i < n; i++) {
    const x = (L * (i + 0.5)) / n,
      t = Math.min(1, l > 0.01 ? x / l : 1, r < L - 0.01 ? (L - x) / (L - r) : 1),
      P = (s, k, h) => [a[0] + e[0] * (x + s) + rise[0] * k, a[1] + rise[1] * k + h, a[2] + e[2] * (x + s) + rise[2] * k],
      w = 0.09,
      [p, q, m, m2] = [-w, w, 0.1, t * 0.985];
    quad(out, 'tile', O, P(p, 0, 0.01), P(0, 0, m), P(0, m2, m), P(p, m2, 0.01), TILE2);
    quad(out, 'tile', O, P(0, 0, m), P(q, 0, 0.01), P(q, m2, 0.01), P(0, m2, m), TILE2);
    tri(out, 'tile', P(p, 0, 0.01), P(q, 0, 0.01), P(0, 0, m), TILE2);
  }
}
/** A shuttered window or door with a flat frame. */
function shutter(out, S, u, y0, w, h, detail, { frame: c = CREAM, t = 0.16, slot = 'yellow', color = GREEN, slats = SLAT, sill = true, d = 0.05 } = {}) {
  if (detail < 1) return;
  if (detail > 1) {
    for (const [a, b, e, g] of [[u - w / 2 - t, u - w / 2, y0, y0 + h + t], [u + w / 2, u + w / 2 + t, y0, y0 + h + t], [u - w / 2, u + w / 2, y0 + h, y0 + h + t]]) slab(out, slot, S, a, b, e, g, 0, d, c, { bottom: detail > 2 });
    if (sill) slab(out, slot, S, u - w / 2 - t - 0.06, u + w / 2 + t + 0.06, y0 - 0.12, y0, 0, d + 0.06, c);
  }
  flat(out, 'paint', S, u - w / 2, u + w / 2, y0, y0 + h, 0.02, color);
  if (detail < 3 || !slats) return;
  slab(out, 'paint', S, u - 0.03, u + 0.03, y0, y0 + h, 0.02, 0.05, slats, { bottom: false });
  const n = Math.round(h / 0.16);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) flat(out, 'paint', S, u + s * w * 0.25 - w * 0.19, u + s * w * 0.25 + w * 0.19, y0 + 0.08 + ((h - 0.12) * i) / n, y0 + 0.08 + ((h - 0.12) * (i + 0.45)) / n, 0.035, slats);
}

// --------------------------------------------------------------------------- the chapel

const EAVE = 5.05,
  RIDGE = 7.25,
  LEN = 18,
  HX = 3.65;
/** A classical gable: entablature from −w to w at y0, rakes up to y1. */
function pediment(out, S, u, w, y0, h, y1, d, detail, back) {
  const c = YELLOW,
    top = y0 + h,
    e = d * 0.55;
  slab(out, 'yellow', S, u - w + e, u + w - e, y0, y0 + h * 0.55, back, d * 0.45, c, { top: false });
  if (detail > 2) slab(out, 'yellow', S, u - w + e * 0.5, u + w - e * 0.5, y0 + h * 0.55, y0 + h * 0.8, back, d * 0.72, YELLOW2, { top: false });
  slab(out, 'yellow', S, u - w, u + w, y0 + h * (detail > 2 ? 0.8 : 0.55), top, back, d, c);
  const t = (y1 - top) * 0.36;
  for (const s of [-1, 1]) {
    const [p, q] = s < 0 ? [[u - w, top], [u, y1]] : [[u, y1], [u + w, top]];
    strip(out, 'yellow', S, p, q, -t, back, d, c, { outer: false });
    quad(out, 'yellow', S.f, S.q(...p, d), S.q(...q, d), S.q(...q, back), S.q(...p, back), YELLOW2);
    if (detail > 2) strip(out, 'yellow', S, p.map((v, i) => (i ? v - t * 1.02 : v + (s < 0 ? 0.35 : 0))), q.map((v, i) => (i ? v - t * 1.02 : v - (s > 0 ? 0.35 : 0))), -t * 0.35, back, d * 0.6, YELLOW2, { outer: false });
  }
  patch(out, 'white', S.f, S.q(u - w * 0.95, top, d * 0.12), S.q(u + w * 0.95, top, d * 0.12), S.q(u, y1 - t * 0.6, d * 0.12), S.q(u, y1 - t * 0.6, d * 0.12), WHITE);
}
function pilaster(out, S, a, b, y0, y1, h, d, detail) {
  slab(out, 'yellow', S, a, b, y0, y1, 0, d, YELLOW, { bottom: false, top: false });
  if (detail < 2) return;
  const n = detail > 2 ? 3 : 1;
  for (const i of range(n)) slab(out, 'yellow', S, a - 0.05 * (i + 1), b + 0.05 * (i + 1), y1 - h + (h * i) / n, y1 - h + (h * (i + 1)) / n, 0, d + 0.05 * (i + 1), i === 1 ? YELLOW2 : YELLOW);
  slab(out, 'yellow', S, a - 0.05, b + 0.05, y0, y0 + 0.16, 0, d + 0.06, YELLOW, { bottom: false });
}
function chapel(out, detail) {
  const S = south(0),
    T = 0.9;
  // The front is a slab of its own that rises over the roof.
  flat(out, 'white', S, -HX, HX, -0.4, 5.6, 0, WHITE);
  if (detail) {
    for (const s of [-1, 1]) pilaster(out, S, s < 0 ? -HX : 2.87, s < 0 ? -2.87 : HX, 0, 5.6, 0.45, 0.14, detail);
    pediment(out, S, 0, 4.12, 5.6, 0.72, 7.85, 0.5, detail, -T);
  } else patch(out, 'yellow', O, S.q(-4, 5.6, 0.2), S.q(4, 5.6, 0.2), S.q(0, 7.85, 0.2), S.q(0, 7.85, 0.2), YELLOW);
  const N = north(-T);
  flat(out, 'white', N, -HX, HX, 4.8, 6.32, 0, WORN);
  patch(out, 'white', O, N.q(-4.1, 6.32, 0), N.q(4.1, 6.32, 0), N.q(0, 7.85, 0), N.q(0, 7.85, 0), WORN);
  // Body: flanks, east end, roof.
  for (const s of [-1, 1]) {
    const R = s < 0 ? west(-HX) : east(HX);
    flat(out, 'white', R, s < 0 ? -LEN : 0, s < 0 ? 0 : LEN, -0.4, detail ? 5.65 : EAVE, 0, WHITE);
    if (detail > 1) for (const [a, b, d] of [[4.55, 4.85, 0.12], [4.85, EAVE + 0.02, 0.26]]) slab(out, 'yellow', R, s < 0 ? -LEN - 0.1 : T, s < 0 ? -T : LEN + 0.1, a, b, 0, d, YELLOW, { bottom: true });
    const e = s * (HX + 0.36);
    const z = [-T, -LEN - 0.25];
    if (s > 0) tiles(out, [e, EAVE, z[0]], [e, EAVE, z[1]], [0, RIDGE, z[1]], [0, RIDGE, z[0]], detail);
    else tiles(out, [e, EAVE, z[1]], [e, EAVE, z[0]], [0, RIDGE, z[0]], [0, RIDGE, z[1]], detail);
  }
  if (detail > 1) bar(out, 'tile', O, [0, RIDGE - 0.04, -T], [0, RIDGE - 0.04, -LEN - 0.25], 0.32, 0.14, TILE2, 0.1);
  const E = north(-LEN);
  flat(out, 'white', E, -HX, HX, -0.4, EAVE, 0, WHITE);
  patch(out, 'white', O, E.q(-HX, EAVE, 0), E.q(HX, EAVE, 0), E.q(0, RIDGE - 0.1, 0), E.q(0, RIDGE - 0.1, 0), WHITE);
  // The low sanctuary behind.
  const A = frame(0.2, -LEN - 0.9, 0);
  box(out, 'white', A, [-2, -0.4, -0.9], [2, 3.6, 0.9], WHITE, { top: false });
  quad(out, 'tile', O, [-2.05, 3.5, -LEN - 2], [2.45, 3.5, -LEN - 2], [2.45, 4.5, -LEN], [-2.05, 4.5, -LEN], TILE);
  for (const s of [-1, 1]) patch(out, 'white', O, [0.2 + s * 2, 3.55, -LEN - (s > 0 ? 0 : 1.8)], [0.2 + s * 2, 3.55, -LEN - (s > 0 ? 1.8 : 0)], [0.2 + s * 2, 4.4, -LEN], [0.2 + s * 2, 4.4, -LEN], WHITE);
  // The door with its small gable, the quatrefoil, the cross.
  if (detail < 1) flat(out, 'paint', S, -0.92, 0.92, 0, 2.9, 0.05, GREEN);
  else {
    flat(out, 'paint', S, -0.92, 0.92, 0, 2.95, 0.02, GREEN);
    if (detail > 1) {
      for (const s of [-1, 1]) pilaster(out, S, s < 0 ? -1.46 : 1.0, s < 0 ? -1.0 : 1.46, 0, 3.4, 0.34, 0.16, detail);
      pediment(out, S, 0, 1.76, 3.4, 0.36, 4.42, 0.36, detail, 0);
      slab(out, 'white', S, -1.0, 1.0, 2.9, 3.4, 0, 0.12, WHITE);
      for (const s of [-1, 1]) slab(out, 'white', S, s < 0 ? -1.0 : 0.92, s < 0 ? -0.92 : 1.0, 0, 2.9, 0, 0.12, WHITE);
      slab(out, 'plain', S, -1.0, 1.0, -0.1, 0.06, 0, 0.35, GRANITE);
      if (detail > 2) {
        slab(out, 'paint', S, -0.04, 0.04, 0.06, 2.9, 0.02, 0.06, SLAT);
        for (const s of [-1, 1]) for (const [a, b] of [[0.25, 1.35], [1.5, 2.0], [2.12, 2.75]]) flat(out, 'paint', S, s * 0.48 - 0.34, s * 0.48 + 0.34, a, b, 0.05, SLAT);
      }
    }
    const q = [[0, 0.24], [0.24, 0], [0, -0.24], [-0.24, 0]],
      n = detail > 2 ? 12 : 8;
    if (detail < 2) disc(out, 'plain', S, [0, 5.0], 0.5, 0.05, 6, DARK);
    else {
      for (const [a, b] of q) disc(out, 'yellow', S, [a, 5.0 + b], 0.38, 0.09, n, YELLOW);
      for (const [a, b] of q) disc(out, 'plain', S, [a, 5.0 + b], 0.25, 0.12, n, DARK);
      flat(out, 'plain', S, -0.24, 0.24, 4.76, 5.24, 0.12, DARK);
      if (detail > 2) for (const [a, b] of [[1, 1], [1, -1]]) strip(out, 'white', S, a * b > 0 ? [-0.3, 4.7] : [-0.3, 5.3], a * b > 0 ? [0.3, 5.3] : [0.3, 4.7], 0.05, 0.1, 0.14, WORN);
    }
  }
  if (detail > 1) {
    const g = frame(0, -0.2, 0);
    for (const [r, a, b] of [[0.36, 7.75, 8.08], [0.27, 8.08, 8.33], [0.19, 8.33, 8.55]]) box(out, 'plain', g, [-r, a, -r], [r, b, r], COPE);
    box(out, 'paint', g, [-0.035, 8.55, -0.035], [0.035, 9.55, 0.035], IRON);
    box(out, 'paint', g, [-0.31, 9.22, -0.03], [0.31, 9.29, 0.03], IRON, { bottom: true });
  }
  if (detail < 1) return;
  // Buttresses with tiled caps, the side door between the first two, windows.
  for (const s of [-1, 1]) {
    const R = s < 0 ? west(-HX) : east(HX),
      U = (z) => (s < 0 ? z : -z),
      span = (a, b) => [Math.min(U(a), U(b)), Math.max(U(a), U(b))];
    const low = span(-0.12, -1.25);
    slab(out, 'white', R, ...low, -0.4, 2.95, 0, 0.95, WHITE, { bottom: false });
    slab(out, 'white', R, ...low, 2.95, 3.65, 0, 0.5, WHITE, { bottom: false });
    if (detail > 1) for (const [y, d] of [[2.95, 1.0], [3.65, 0.55]]) slab(out, 'tile', R, low[0] - 0.05, low[1] + 0.05, y, y + 0.1, 0, d, RED);
    for (const z of s > 0 ? [-2.95, -8.1, -13.2] : [-2.95, -7.2]) {
      const b = span(z, z - 1.25);
      slab(out, 'white', R, ...b, -0.4, 4.3, 0, 1.0, WHITE, { bottom: false });
      if (detail < 2) continue;
      slab(out, 'yellow', R, b[0] - 0.08, b[1] + 0.08, 4.1, 4.32, 0, 1.1, YELLOW);
      quad(out, 'tile', O, R.q(b[0] - 0.2, 4.36, 1.25), R.q(b[1] + 0.2, 4.36, 1.25), R.q(b[1] + 0.2, 4.72, 0), R.q(b[0] - 0.2, 4.72, 0), TILE2);
      slab(out, 'tile', R, b[0] - 0.2, b[1] + 0.2, 4.3, 4.38, 0, 1.25, RED);
    }
    if (detail < 2) continue;
    const d = U(-2.1);
    shutter(out, R, d, 0.9, 1.0, 2.6, detail, { frame: WHITE, slot: 'white', t: 0.08, slats: null });
    for (const i of range(5)) slab(out, 'white', R, d - 0.55, d + 0.55, 0.18 * i - (i ? 0 : 0.3), 0.18 * (i + 1), 0, 1.35 - 0.27 * i, WHITE, { bottom: false });
    for (const z of s > 0 ? [-6.1, -11.2, -15.9] : [-5.7]) shutter(out, R, U(z), 1.5, 1.0, 1.7, detail);
  }
}
/** The stone cottage on the chapel's north side. */
function cottage(out, detail) {
  const [x0, x1, z0, z1, H] = [-21.3, -HX, -17.9, -8.7, 3.05];
  const S = south(z1);
  flat(out, 'rubble', S, x0, x1, -0.6, H, 0, STONE);
  flat(out, 'rubble', north(z0), -x1, -x0, -0.6, H, 0, STONE);
  flat(out, 'rubble', west(x0), z0, z1, -0.6, H, 0, STONE);
  const e = 0.4,
    [a, b, c, d] = [x0 - e, x1, z0 - e, z1 + e],
    [y, r, m, hip] = [H - 0.02, 4.95, (z0 + z1) / 2, x0 + 3.6];
  tiles(out, [a, y, d], [b, y, d], [b, r, m], [hip, r, m], detail, 0.5);
  tiles(out, [b, y, c], [a, y, c], [hip, r, m], [b, r, m], detail, 0.5);
  tiles(out, [a, y, c], [a, y, d], [hip, r, m], [hip, r, m], detail, 0.5);
  if (detail < 1) return;
  if (detail > 1) {
    bar(out, 'tile', O, [hip, r - 0.05, m], [b, r - 0.05, m], 0.3, 0.14, TILE2, 0.1);
    slab(out, 'white', S, x0 - 0.2, x1, H - 0.22, H, 0, 0.2, WORN);
  }
  const at = [-19.4, -16.4, -11.2, -5.2];
  for (const u of at) shutter(out, S, u, 0.9, 1.3, 1.5, detail, { frame: WHITE, slot: 'white', t: 0.12, color: GLASS, slats: null });
  for (const u of [5.2, 9, 13, 17, 20]) shutter(out, north(z0), u, 1.0, 1.1, 1.4, detail, { frame: WHITE, slot: 'white', t: 0.12, color: GLASS, slats: null });
  for (const z of [-15, -11.6]) shutter(out, west(x0), z, 1.0, 1.1, 1.4, detail, { frame: WHITE, slot: 'white', t: 0.12, color: GLASS, slats: null });
  // The porch.
  const p = -8.3,
    F = south(z1 + 0.7),
    g = { u: p, w: 0.75, y: 1.75, rise: 0.75, n: pick(detail, 1, 2, 3, 5), round: true };
  field(out, 'white', F, g, [p - 1.4, p + 1.4], -0.4, 3.0, 0, WHITE);
  fill(out, 'paint', F, g, -0.05, -0.55, GREEN);
  if (detail > 1) {
    orders(out, 'white', F, g, g, -0.05, [0, -0.55], [WORN]);
    slab(out, 'yellow', F, p - 1.5, p + 1.5, 2.85, 3.05, -0.7, 0.14, CREAM);
  }
  for (const s of [-1, 1]) flat(out, 'white', s < 0 ? west(p - 1.4) : east(p + 1.4), ...(s < 0 ? [z1, z1 + 0.7] : [-z1 - 0.7, -z1]), -0.4, 3.0, 0, WHITE);
}

// --------------------------------------------------------------------------- the lighthouse

const LX = 10.65,
  LZ = -6.1;
/** Rails on posts round a circle. */
function railing(out, r, y, h, posts, detail, rails = [0.35, 0.68, 1]) {
  if (detail < 2) return;
  const P = (i, n, k = 1) => [LX + r * k * Math.sin((i / n) * 2 * Math.PI), LZ + r * k * Math.cos((i / n) * 2 * Math.PI)];
  const m = detail > 2 ? posts * 2 : posts;
  for (const t of detail > 2 ? rails : [0.5, 1])
    for (let i = 0; i < m; i++) {
      const [a, b] = [P(i, m), P(i + 1, m)];
      bar(out, 'paint', O, [a[0], y + h * t, a[1]], [b[0], y + h * t, b[1]], 0.045, 0.045, BLUE, 0);
    }
  for (let i = 0; i < posts; i++) {
    const [a, b] = P(i, posts);
    box(out, 'paint', frame(a, b, 0), [-0.035, y, -0.035], [0.035, y + h + 0.06, 0.035], BLUE);
  }
}
function lighthouse(out, detail) {
  const n = pick(detail, 8, 14, 24, 40),
    c = [LX, LZ],
    lath = (slot, l, color, o) => lathe(out, slot, c, l.map(([y, r]) => [y, r, r]), n, color, o),
    k = detail < 2 ? { capTop: true } : { capTop: false };
  const body = [[-0.5, 4.55], [0.3, 4.25], [1, 3.87], [2, 3.62], [3, 3.46], [4.2, 3.32], [6, 3.16], [9.5, 2.97]];
  lath('white', detail < 1 ? [body[0], body[3], body.at(-1)] : detail < 2 ? body.filter((_, i) => i % 2 || !i) : body, WHITE, k);
  if (detail < 2) lath('yellow', [[9.45, 3.16], [9.9, 3.22]], YELLOW, { capTop: true, capBottom: true });
  else {
    lath('yellow', [[9.44, 2.98], [9.5, 3.05], [9.6, 3.06], [9.64, 3.13], [9.74, 3.15], [9.78, 3.22]], YELLOW, { capTop: false });
    lath('plain', [[9.78, 3.24], [9.9, 3.24], [9.92, 3.2], [9.92, 2.6]], COPE, { capTop: false });
  }
  lath('white', [[9.86, 2.72], [11.88, 2.72]], WHITE, k);
  if (detail > 1) lath('yellow', [[11.82, 2.73], [11.9, 2.79], [12.0, 2.8], [12.06, 2.87], [12.16, 2.88], [12.22, 2.94]], YELLOW, { capTop: false });
  else lath('yellow', [[11.85, 2.84], [12.22, 2.9]], YELLOW, { capBottom: true });
  lath('white', [[12.22, 2.93], [12.68, 2.93], [12.7, 2.8], [12.6, 2.75]], WHITE, { capTop: false });
  lathe(out, 'plain', c, [[12.6, 2.8, 2.8], [12.61, 0.5, 0.5]], n, PAVE, { capTop: true });
  // Lantern.
  const m = pick(detail, 6, 8, 12, 24);
  lathe(out, 'white', c, [[12.6, 1.14, 1.14], [12.95, 1.14, 1.14]], m, WHITE, { capTop: true });
  lathe(out, 'plain', c, [[12.95, 1.04, 1.04], [14.6, 1.04, 1.04]], m, GLASS, { capTop: false });
  if (detail > 2) for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * Math.PI; box(out, 'white', frame(LX + 1.06 * Math.sin(a), LZ + 1.06 * Math.cos(a), 0, [Math.sin(a), Math.cos(a)]), [-0.045, 12.95, -0.05], [0.045, 14.6, 0.05], WHITE, { top: false }); }
  lathe(out, 'white', c, [[14.5, 1.03, 1.03], [14.6, 1.25, 1.25], [14.79, 1.27, 1.27], [15.05, 0.88, 0.88]], m, WHITE, { capTop: false });
  lathe(out, 'paint', c, [[15.05, 0.88, 0.88], [15.4, 0.62, 0.62], [15.68, 0.24, 0.24]], m, DOME, { capTop: true });
  if (detail) lathe(out, 'paint', c, [[15.66, 0.18, 0.18], [15.82, 0.27, 0.27], [16.08, 0.32, 0.32], [16.32, 0.23, 0.23], [16.44, 0, 0]], pick(detail, 5, 6, 8, 14), DOME, { capTop: false });
  if (detail > 1) {
    box(out, 'paint', frame(...c, 0), [-0.025, 16.4, -0.025], [0.025, 18.0, 0.025], IRON);
    box(out, 'paint', frame(...c, 0), [-0.42, 16.78, -0.02], [0.42, 16.82, 0.02], IRON, { bottom: true });
    box(out, 'paint', frame(...c, 0, [1, 0]), [-0.42, 16.78, -0.02], [0.42, 16.82, 0.02], IRON, { bottom: true });
    const V = side(frame(...c, 0, [1, 1]), [0, 0], [1, 0]);
    patch(out, 'paint', V.f, V.q(0.05, 17.12, 0), V.q(0.5, 16.97, 0), V.q(0.5, 17.37, 0), V.q(0.5, 17.37, 0), DOME);
  }
  railing(out, 3.1, 9.92, 0.9, 14, detail);
  railing(out, 2.72, 12.68, 0.6, 13, detail, [0.45, 1]);
  if (detail < 1) return;
  /** Something flat on the round wall: angle from +Z towards +X, distance r of its plane. */
  const on = (deg, r) => { const a = (deg * Math.PI) / 180; return side(frame(LX, LZ, 0, [Math.sin(a), Math.cos(a)]), [0, r], [1, r]); };
  // Hatch beside the lantern, door to the gallery.
  box(out, 'white', frame(LX, LZ, 0, [-1, -0.4]), [-0.6, 12.6, 0.85], [0.6, 14.4, 2.15], WHITE);
  for (const a of [13, 193]) {
    const G = on(a, 2.7);
    shutter(out, G, 0, 9.94, 0.95, 1.85, detail, { frame: WHITE, slot: 'white', t: 0.05, slats: null, sill: false, d: 0.07 });
  }
  for (const a of [-62, 100]) shutter(out, on(a, 2.7), 0, 10.55, 0.45, 0.95, detail, { frame: WHITE, slot: 'white', t: 0.05, slats: null, sill: false, color: DARK });
  // Windows in granite frames under yellow hoods.
  const hood = (S, w, y, t, flank) => {
    const h = 0.26;
    const pts = [[-w, y - 0.12], [-w * 0.62, y], [-w * 0.3, y + h * 0.85], [0, y + h * 1.05], [w * 0.3, y + h * 0.85], [w * 0.62, y], [w, y - 0.12]];
    for (let i = 0; i + 1 < pts.length; i++) strip(out, 'yellow', S, pts[i], pts[i + 1], t, -0.3, 0.24, YELLOW);
    fill(out, 'yellow', S, { u: 0, w: w * 0.62, y: y - 0.02, rise: h * 1.05, n: 3, round: true }, y - 0.04, 0.05, CREAM);
    for (const s of [-1, 1]) slab(out, 'yellow', S, s * w * 0.8 - 0.1, s * w * 0.8 + 0.1, y - flank, y - 0.08, -0.3, 0.16, YELLOW);
  };
  for (const [a, y, r] of [[-22, 6.0, 3.14], [68, 6.0, 3.14], [158, 6.0, 3.14], [15, 2.05, 3.55], [66, 2.35, 3.52], [150, 2.05, 3.55]]) {
    const S = on(a, r);
    if (detail < 2) {
      flat(out, 'plain', S, -0.25, 0.25, y + 0.2, y + 1.0, 0.06, DARK);
      continue;
    }
    slab(out, 'plain', S, -0.42, 0.42, y, y + 1.2, -0.3, 0.05, GRANITE);
    flat(out, 'white', S, -0.2, 0.2, y + 0.24, y + 1.0, 0.07, WHITE);
    flat(out, 'plain', S, -0.14, 0.14, y + 0.3, y + 0.94, 0.09, DARK);
    hood(S, 0.85, y + 1.32, 0.13, 0.5);
  }
  // The entrance towards the chapel.
  const D = on(-54, 4.46),
    g = { u: 0, w: 0.42, y: 1.55, rise: 0.36, n: 4, round: true };
  if (detail < 2) {
    slab(out, 'yellow', D, -1.12, 1.12, -0.3, 2.3, -1.3, 0.1, YELLOW, { bottom: false });
    flat(out, 'paint', D, -0.45, 0.45, 0, 1.8, 0.14, GREEN);
  } else {
    const o = { u: 0, w: 1.12, y: 1.85, rise: 0.5, n: 4, round: true };
    field(out, 'plain', D, g, [-0.72, 0.72], 0, 2.05, 0.12, GRANITE);
    fill(out, 'paint', D, g, 0, -0.02, GREEN);
    splayTop(out, 'plain', D, g, 0.12, -0.02, GRANITE);
    for (const s of [-1, 1]) slab(out, 'yellow', D, s < 0 ? -1.12 : 0.72, s < 0 ? -0.72 : 1.12, -0.3, 1.9, -1.4, 0.18, YELLOW, { bottom: false });
    for (const s of [-1, 1]) slab(out, 'yellow', D, s < 0 ? -1.12 : 0.74, s < 0 ? -0.74 : 1.12, 1.88, 2.16, -1.4, 0.16, YELLOW, { bottom: false });
    field(out, 'yellow', D, { ...o, w: 0.72, y: 1.9, rise: 0.22 }, [-1.12, 1.12], 1.9, (v) => 2.1 + 0.32 * Math.sqrt(Math.max(0, 1 - Math.pow(v / 1.13, 2))), 0.18, YELLOW);
    fill(out, 'white', D, { ...o, w: 0.72, y: 1.9, rise: 0.22 }, 1.86, 0.14, WORN);
    const pts = range(7).map((i) => [-1.25 + (2.5 * i) / 6, 2.1 + 0.36 * Math.sin((i / 6) * Math.PI)]);
    for (let i = 0; i < 6; i++) strip(out, 'white', D, pts[i], pts[i + 1], 0.12, -1.75, 0.3, WHITE, { ends: i === 0 || i === 5 });
  }
}

// --------------------------------------------------------------------------- the terrace and the court

/** A wall with a level top along a → b (its outer face to the right of the way), going down to y0 with a batter. */
function rampart(out, a, b, y0, y1, t, batter, { inner = null, color = WHITE, slot = 'white', top = color, topSlot = slot, ends = true } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l],
    P = (p, d, y) => [p[0] + n[0] * d, y, p[1] + n[1] * d];
  quad(out, slot, O, P(a, t + batter, y0), P(b, t + batter, y0), P(b, t, y1), P(a, t, y1), color);
  quad(out, topSlot, O, P(a, t, y1), P(b, t, y1), P(b, 0, y1), P(a, 0, y1), top);
  if (inner !== null) quad(out, slot, O, P(b, 0, inner), P(a, 0, inner), P(a, 0, y1), P(b, 0, y1), color);
  if (!ends) return;
  quad(out, slot, O, P(b, t + batter, y0), P(b, 0, y0), P(b, 0, y1), P(b, t, y1), color);
  quad(out, slot, O, P(a, 0, y0), P(a, t + batter, y0), P(a, t, y1), P(a, 0, y1), color);
}
/** A flight of steps from (z0, y0) to (z1, y1) in a frame, between kerbs with brick on top. */
function stairs(out, f, x0, x1, [z0, y0], [z1, y1], n, detail, { kerb = 0.45, base = 1, up = 0.35 } = {}) {
  const m = pick(detail, 1, 1, Math.ceil(n / 2), n),
    [dz, dy] = [(z1 - z0) / m, (y0 - y1) / m];
  if (m === 1) quad(out, 'plain', f, [x0, y1, z1], [x1, y1, z1], [x1, y0, z0], [x0, y0, z0], TREAD);
  else
    for (let i = 0; i < m; i++) {
      const [y, z] = [y0 - dy * i, z0 + dz * i];
      quad(out, 'plain', f, [x0, y - dy, z], [x1, y - dy, z], [x1, y, z], [x0, y, z], GRANITE);
      quad(out, 'plain', f, [x0, y - dy, z + dz], [x1, y - dy, z + dz], [x1, y - dy, z], [x0, y - dy, z], TREAD);
    }
  for (const [a, b] of kerb ? [[x0 - kerb, x0], [x1, x1 + kerb]] : []) {
    quad(out, 'plain', f, [a, y1 + up, z1], [b, y1 + up, z1], [b, y0 + up, z0], [a, y0 + up, z0], RED);
    quad(out, 'white', f, [b, y1 - base, z1], [b, y1 - base, z0], [b, y0 + up, z0], [b, y1 + up, z1], WHITE);
    quad(out, 'white', f, [a, y1 - base, z0], [a, y1 - base, z1], [a, y1 + up, z1], [a, y0 + up, z0], WHITE);
    quad(out, 'white', f, [a, y1 - base, z1], [b, y1 - base, z1], [b, y1 + up, z1], [a, y1 + up, z1], WHITE);
  }
}
function terrace(out, detail) {
  const B = -20,
    F = 5;
  floor(out, [[-20, 6.3], [-2.1, 6.3], [-2.1, -8.7], [-20, -8.7]], 0, PAVE);
  floor(out, [[-2.1, 1.5], [seX(1.5), 1.5], [seX(B), B], [2.2, B], [2.2, -LEN], [-2.1, -LEN]], 0, PAVE);
  floor(out, [[2.1, F], [seX(F), F], [seX(1.5), 1.5], [2.1, 1.5]], 0, PAVE);
  // Parapet over the court, with its panels, and the sea wall.
  rampart(out, [2.6, F], [seX(F), F], COURT - 0.3, 0.95, 0.5, 0, { inner: 0 });
  rampart(out, [seX(F), F + 0.5], [seX(B), B], DEEP, 0.95, 0.7, 1.6, { inner: 0 });
  rampart(out, [seX(B), B], [2.2, B], DEEP + 2, 0.95, 0.5, 0.6, { inner: 0 });
  if (detail > 1) {
    const S = north(F);
    for (const [a, b] of [[-19.5, -15.2], [-14.8, -10.5], [-10.1, -5.8], [-5.4, -3.0]]) for (const [y0, y1] of detail > 2 ? [[0.2, 0.26], [0.72, 0.78]] : []) slab(out, 'white', S, a + 0.2, b - 0.2, y0, y1, 0, 0.03, WORN);
  }
  // The rubble wall under the garden, dark at its coping.
  const R = south(6.3);
  flat(out, 'rubble', R, -20, -4.5, DEEP + 1, -0.1, 0.02, STONE);
  slab(out, 'plain', R, -20, -4.5, -0.1, 0.85, -0.5, 0.06, COPE);
  flat(out, 'rubble', west(-20), -2, 6.3, DEEP + 1, 0.85, 0, STONE);
  flat(out, 'rubble', west(-20), -8.7, -2, -2, 0, 0, STONE);
  flat(out, 'white', R, -4.5, -2.55, DEEP, 1.0, 0, WHITE);
  slab(out, 'white', R, -4.5, -2.55, -0.2, 1.0, -0.6, 0, WHITE, { ends: true });
  // White wall on the left of the great stairs.
  slab(out, 'white', east(-2.55), -6.3, -1.2, LANDING - 0.4, 1.0, -0.5, 0, WHITE);
}
function stairsAndGate(out, detail) {
  // From the chapel down to the landing.
  stairs(out, O, -2.1, 2.1, [1.5, 0], [6.6, LANDING], 15, detail, { up: 0.42, base: 2.2 });
  floor(out, [[-4.5, 15.2], [1.2, 15.2], [1.2, 6.3], [-4.5, 6.3]], LANDING, PAVE);
  // Ramp and side steps to the court.
  const f = frame(1.2, 13.25, 0, [1, 0]),
    L = 7.6;
  quad(out, 'plain', f, [-1.1, COURT + 0.02, L], [1.1, COURT + 0.02, L], [1.1, LANDING, 0], [-1.1, LANDING, 0], PAVE);
  for (const s of [-1, 1]) stairs(out, f, s < 0 ? -1.95 : 1.35, s < 0 ? -1.35 : 1.95, [0, LANDING], [3.4, COURT], 10, detail, { kerb: 0 });
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-1.35, -1.1] : [1.1, 1.35];
    quad(out, 'plain', f, [a, COURT + 0.2, L], [b, COURT + 0.2, L], [b, LANDING + 0.2, 0], [a, LANDING + 0.2, 0], RED);
    quad(out, 'white', f, [b, COURT - 0.2, L], [b, COURT - 0.2, 0], [b, LANDING + 0.2, 0], [b, COURT + 0.2, L], WHITE);
    quad(out, 'white', f, [a, COURT - 0.2, 0], [a, COURT - 0.2, L], [a, COURT + 0.2, L], [a, LANDING + 0.2, 0], WHITE);
    quad(out, 'white', f, [a, COURT - 0.2, L], [b, COURT - 0.2, L], [b, COURT + 0.2, L], [a, COURT + 0.2, L], WHITE);
  }
  // What carries the steps, the landing and its open edges.
  for (const s of [-1, 1]) {
    const q = [[s * 1.95, COURT, 3.4], [s * 1.95, COURT, 0], [s * 1.95, LANDING, 0]];
    if (s < 0) q.reverse();
    tri(out, 'white', ...q.map((p) => f.p(...p)), WORN);
  }
  flat(out, 'white', east(1.2), -15.2, -11.3, COURT - 0.2, LANDING, 0, WHITE);
  slab(out, 'white', south(15.2), -0.55, 1.2, COURT - 0.2, LANDING + 0.9, -0.3, 0, WHITE, { bottom: false });
  // The outer wall of the landing with the anchor in its gap.
  const W = west(-4.5);
  for (const [a, b, y] of [[6.3, 9.4, -0.6], [9.4, 11.8, -2.1], [11.8, 15.3, -0.7]]) slab(out, 'white', W, a, b, DEEP, y, -0.6, 0, WHITE, { bottom: false });
  if (detail > 1) {
    bar(out, 'paint', O, [-4.8, -2.0, 11.3], [-4.8, -0.25, 9.0], 0.16, 0.16, IRON, 0);
    bar(out, 'paint', O, [-5.7, -0.35, 9.15], [-3.9, -0.25, 9.0], 0.24, 0.26, TIMBER, 0.02);
    for (const s of [-1, 1]) bar(out, 'paint', O, [-4.8, -2.0, 11.35], [-4.8 + s * 0.75, -1.55, 11.1], 0.2, 0.12, IRON, 0.05);
    slab(out, 'plain', W, 10.1, 11.1, -3.3, -2.5, 0, 0.04, GRANITE);
    slab(out, 'plain', north(15.2), 5.6, 7.1, COURT - 0.3, COURT + 2.5, -0.2, 0.36, GRANITE, { bottom: false });
    flat(out, 'plain', north(15.2), 5.85, 6.85, COURT - 0.2, COURT + 2.2, 0.38, DARK);
  }
  // The block with its platform, its steps and its arch to the court.
  const [x0, x1, z0, z1, y, top] = [-9.2, -0.55, 15.2, 20.4, -0.9, -0.2];
  floor(out, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], y, PAVE);
  const t = 0.4;
  rampart(out, [x0 + t, z0 + t], [x0 + t, z1 - t], DEEP, top, t, 1.0, { inner: y });
  rampart(out, [x0 + t, z1 - t], [x1 - t, z1 - t], DEEP, top, t, 1.0, { inner: y });
  rampart(out, [-3.3, z0 + t], [x0 + t, z0 + t], DEEP, top, t, 0.35, { inner: y });
  rampart(out, [x1 - t, z0 + t], [-1.35, z0 + t], DEEP, top, t, 0, { inner: y });
  flat(out, 'white', north(z0), 1.35, 3.3, DEEP, y, 0, WHITE);
  const E = east(x1),
    a = { u: -17.8, w: 0.85, y: COURT + 1.35, rise: 0.85, n: pick(detail, 1, 2, 4, 6), round: true };
  field(out, 'white', E, a, [-z1, -z0], COURT - 0.3, top, 0, WHITE);
  splay2(out, E, a);
  flat(out, 'plain', E, a.u - 1.1, a.u + 1.1, COURT - 0.05, y - 0.5, -0.79, DARK);
  slab(out, 'white', E, -z1 + t, -z0 - t, y, top, -t, 0, WHITE, { bottom: false });
  stairs(out, frame(0, 0, 0, [0, -1]), 1.35, 3.3, [-15.6, y], [-12.6, LANDING], 9, detail, { kerb: 0.35, base: 0.6 });
}
const splay2 = (out, E, a) => orders(out, 'white', E, a, a, COURT - 0.05, [0, -0.8], [WORN]);

function court(out, detail) {
  // Paving: tiles before the rooms, stone on the way to the mast.
  floor(out, [[-0.55, swZ(-0.55)], [24.6, 24.6], [seX(17), 17], [-0.55, 17]], COURT, PAVE);
  floor(out, [[-0.55, 17], [13.1, 17], [13.1, 11.2], [-0.55, 11.2]], COURT + 0.005, COURT_TILE);
  floor(out, [[13.1, 17], [seX(17), 17], [seX(5.4), 5.4], [13.1, 5.4]], COURT, PAVE);
  rampart(out, [-0.55, swZ(-0.55)], [24.6, 24.6], DEEP, COURT + 2.35, 0.55, 1.3, { inner: COURT });
  rampart(out, [24.6, 24.6], [seX(F2), F2], DEEP, COURT + 1.35, 0.7, 1.5, { inner: COURT });
  // Service rooms: a long white front with three buttresses.
  const [x0, x1, z0, z1, top] = [1.2, 13.1, 5.4, 11.3, -0.45],
    S = south(z1);
  flat(out, 'white', S, x0, x1, COURT - 0.4, top, 0, WHITE);
  flat(out, 'white', west(x0), z0 - 3.8, z1, COURT - 0.4, top, 0, WHITE);
  quad(out, 'plain', O, [x0, top, z1], [x1, top, z1], [x1, top, z0], [x0, top, z0], COURT_TILE);
  floor(out, [[x0, z0 + 0.2], [2.7, z0 + 0.2], [2.7, 1.6], [x0, 1.6]], top, COURT_TILE);
  if (detail) {
    slab(out, 'white', S, x0, x1, top, top + 0.16, -0.35, 0, WHITE);
    for (const u of [6.5, 9.0, 11.5]) {
      const P = (y, d, s) => S.q(u + s * 0.42, y, d),
        [y1, y2, d] = [-2.0, -1.25, 0.85];
      slab(out, 'white', S, u - 0.42, u + 0.42, COURT - 0.4, y1, 0, d, WHITE, { bottom: false, top: false });
      quad(out, 'white', O, P(y1, d, -1), P(y1, d, 1), P(y2, 0, 1), P(y2, 0, -1), WORN);
      tri(out, 'white', P(y1, d, 1), P(y1, 0, 1), P(y2, 0, 1), WHITE);
      tri(out, 'white', P(y1, 0, -1), P(y1, d, -1), P(y2, 0, -1), WHITE);
      if (detail > 1) slab(out, 'yellow', S, u - 0.46, u + 0.46, COURT, COURT + 1.05, 0, d + 0.04, CREAM, { bottom: false });
    }
    for (const u of [2.5, 4.4]) {
      if (detail > 1) slab(out, 'plain', S, u - 0.62, u + 0.62, COURT + 0.85, COURT + 2.35, 0, 0.04, GRANITE);
      flat(out, 'plain', S, u - 0.42, u + 0.42, COURT + 1.05, COURT + 2.15, 0.06, DARK);
      if (detail > 2) for (const i of range(4)) flat(out, 'white', S, u - 0.34 + i * 0.22, u - 0.31 + i * 0.22, COURT + 1.05, COURT + 2.15, 0.08, WORN);
    }
    for (const [u, w] of [[7.75, 0.95], [10.25, 1.0], [5.6, 0.7]]) flat(out, 'plain', S, u - w / 2, u + w / 2, COURT, COURT + 2.15, 0.03, DARK);
    shutter(out, S, 12.55, COURT + 0.95, 0.7, 1.2, detail, { frame: GREEN, slot: 'paint', t: 0.05 });
    const X = west(x0);
    if (detail > 1) {
      slab(out, 'plain', X, 8.6, 9.7, LANDING + 0.7, LANDING + 1.5, 0, 0.04, GRANITE);
      flat(out, 'plain', X, 8.75, 9.55, LANDING + 0.8, LANDING + 1.4, 0.06, DARK);
    }
  }
  house(out, detail);
  // Sentry box, signal mast.
  const c = [23.7, 23.6],
    y = COURT,
    n = pick(detail, 6, 8, 14, 24);
  lathe(out, 'white', c, [[DEEP, 1.25, 1.25], [y + 2.45, 1.05, 1.05]], n, WHITE, { capTop: false });
  lathe(out, 'yellow', c, [[y + 2.42, 1.05, 1.05], [y + 2.45, 1.2, 1.2], [y + 2.65, 1.2, 1.2], [y + 2.66, 1.08, 1.08]], n, CREAM, { capTop: false });
  lathe(out, 'yellow', c, [[y + 2.66, 1.08, 1.08], [y + 3.0, 0.98, 0.98], [y + 3.45, 0.7, 0.7], [y + 3.85, 0.3, 0.3], [y + 4.0, 0.24, 0.24], [y + 4.2, 0.24, 0.24]], n, CREAM);
  if (detail > 1) {
    const D = side(frame(...c, 0, [-0.75, -0.66]), [0, 1.08], [1, 1.08]);
    slab(out, 'paint', D, -0.42, 0.42, y, y + 2.05, -0.2, 0.02, GREEN);
    flat(out, 'plain', D, -0.34, 0.34, y, y + 1.97, 0.035, DARK);
  }
  if (detail) {
    const m = frame(20.6, 18.6, 0, [0.4, 1]);
    lathe(out, 'white', [20.6, 18.6], [[y, 0.16, 0.16], [y + 16, 0.09, 0.09]], detail > 2 ? 8 : 5, WHITE);
    box(out, 'white', m, [-2.9, y + 11.6, -0.05], [2.9, y + 11.72, 0.05], WORN, { bottom: true });
    if (detail > 1) for (const s of [-2.8, -1.5, 1.5, 2.8]) bar(out, 'plain', m, [s, y + 11.6, 0], [s * 0.75, y + 1.2, 0], 0.02, 0.02, COPE, 0);
    const V = side(m, [0, 0], [1, 0]);
    flat(out, 'paint', V, 0.1, 1.2, y + 15.1, y + 15.85, 0, rgb('1f6a4c'));
  }
}
const F2 = 5.5;
/** The two-storey signal house. */
function house(out, detail) {
  const [x0, x1, z0, z1] = [13.1, 20.2, 10.9, 15.4],
    [y, h] = [COURT, 5.2],
    m = (z0 + z1) / 2,
    r = y + 6.6,
    e = y + h;
  const G = west(x0),
    S = south(z1),
    E = east(x1),
    N = north(z0);
  for (const [W, a, b] of [[G, z0, z1], [E, -z1, -z0], [S, x0, x1], [N, -x1, -x0]]) flat(out, 'white', W, a, b, y - 0.4, e, 0, WHITE);
  patch(out, 'white', O, G.q(z0, e, 0), G.q(z1, e, 0), G.q(m, r, 0), G.q(m, r, 0), WHITE);
  patch(out, 'white', O, E.q(-z1, e, 0), E.q(-z0, e, 0), E.q(-m, r, 0), E.q(-m, r, 0), WHITE);
  const o = 0.28,
    ye = e - 0.02;
  tiles(out, [x0 - 0.15, ye, z1 + o], [x1 + 0.15, ye, z1 + o], [x1 + 0.15, r + 0.12, m], [x0 - 0.15, r + 0.12, m], detail);
  tiles(out, [x1 + 0.15, ye, z0 - o], [x0 - 0.15, ye, z0 - o], [x0 - 0.15, r + 0.12, m], [x1 + 0.15, r + 0.12, m], detail);
  if (!detail) return;
  if (detail > 1) {
    // Cream rakes, eaves, string course, frame of the ground floor.
    for (const [W, a, b, c] of [[G, z0, z1, m], [E, -z1, -z0, -m]]) for (const [p, q] of [[[a - 0.1, e - 0.1], [c, r - 0.02]], [[c, r - 0.02], [b + 0.1, e - 0.1]]]) strip(out, 'yellow', W, p, q, 0.12, 0, 0.14, CREAM);
    for (const [W, a, b] of [[S, x0, x1], [N, -x1, -x0]]) slab(out, 'yellow', W, a - 0.1, b + 0.1, e - 0.28, e, 0, 0.2, CREAM);
    for (const [W, a, b] of [[G, 11.3, z1], [S, x0, x1]]) slab(out, 'yellow', W, a, b, y + 2.55, y + 2.72, 0, 0.09, CREAM);
    for (const u of [11.4, 13.25, 15.28]) slab(out, 'yellow', G, u - 0.12, u + 0.12, y, y + 2.55, 0, 0.05, CREAM, { bottom: false });
  }
  for (const u of [12.05, 14.15]) shutter(out, G, u, y + 3.05, 1.05, 1.65, detail);
  for (const u of [12.35, 14.25]) shutter(out, G, u, y, 0.95, 2.2, detail, { sill: false, t: 0.1, slats: null });
  for (const u of [14.9, 18.3]) shutter(out, S, u, y + 3.05, 0.95, 1.65, detail);
  shutter(out, S, 16.6, y + 0.95, 1.0, 1.35, detail);
  for (const u of [-13.9, -12.2]) shutter(out, E, u, y + 3.05, 0.95, 1.65, detail);
}

function build(out, detail) {
  terrace(out, detail);
  stairsAndGate(out, detail);
  court(out, detail);
  chapel(out, detail);
  cottage(out, detail);
  lighthouse(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['rubble', 'white', 'tile', 'yellow', 'plain', 'paint'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
