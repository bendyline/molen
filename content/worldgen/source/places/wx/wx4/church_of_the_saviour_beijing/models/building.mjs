/**
 * Church of the Saviour (Beitang, Xishiku Church), Beijing: a brick Gothic cathedral whose front is laid over with white
 * marble, with two towers of four spires, a nave with buttresses, polygonal transepts and choir inside a low ring of
 * chapels, and the two Chinese pavilions before its doors.
 *
 * Frame (footprint.json): origin on the axis, about in the middle of the nave's north end, +Z along the axis to the south
 * front; Y = 0 is the paved terrace before the doors. Plan after the mapped outline; the front is measured in a
 * rectified frontal photograph and scaled to the published 31 m; the flank comes from an oblique photograph, the
 * transepts and the choir from an old aerial view and the map. gothic.mjs holds the masonry; palace.mjs, hall.mjs and
 * wa.mjs the pavilions.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { cross, crockets, curve, disc, field, figure, fill, gable, lancets, niches, orders, path, pinnacle, range, ring, spire, splayTop, strip } from './gothic.mjs';
import { beams, colonnade, marks, platform, skirt, skirtRoof, topRoof } from './palace.mjs';
import { around, bar, box, flat, frame, lathe, patch, pick, quad, rgb, side, slab, tri } from './wa.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_marble', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'tile_glazed', roughness: 0.6 },
  slates: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
  paint: { slot: 'door', graph: 'metal_painted', roughness: 0.5 },
};

const BRICK = rgb('a9a69e'),
  BRICK2 = rgb('98948b'),
  SIDE = rgb('9a9489'),
  WHITE = rgb('eceae4'),
  SHADE = rgb('d3d0c8'),
  STONE = rgb('b3aa9c'),
  STONE2 = rgb('a2998b'),
  SPIRE = rgb('b4b0a8'),
  RED = rgb('a14a43'),
  RED2 = rgb('863b36'),
  LOUVRE = rgb('8f4640'),
  LOUVRE_FAR = rgb('7a3c37'),
  SLAT = rgb('47211e'),
  GLASS = rgb('3c4a52'),
  LEAD = rgb('5e6a5c'),
  SLATE = rgb('6f7577'),
  RIDGE = rgb('83898a'),
  GOLD = rgb('d9b23e'),
  DARK = rgb('26292b');
const O = frame(0, 0, 0);
/** Walls read as u = x (front) or u = z (west), −z (east), −x (north). */
const south = (z) => side(O, [0, z], [1, z]),
  north = (z) => side(O, [0, z], [-1, z]),
  west = (x) => side(O, [x, 0], [x, 1]),
  east = (x) => side(O, [x, 0], [x, -1]);
const FRONT = 28.6,
  BASE = 29.55,
  BACK = 21.7,
  [TI, TO] = [2.8, 9.75];

// --------------------------------------------------------------------------- the front

/** A portal: a gabled porch of white stone over a pointed door. */
function portal(out, S, u, { W, foot, apex, spring, outer, rise, door, dRise, finial, plaque }, detail) {
  const a = { u, w: outer, y: spring, rise, n: pick(detail, 1, 2, 4, 6) },
    b = { ...a, w: door, rise: dRise },
    D = 0.5,
    top = (v) => apex - ((apex - foot) * Math.abs(v - u)) / W;
  if (detail < 2) {
    flat(out, 'trim', S, u - W, u + W, 0, foot, 0.3, WHITE);
    patch(out, 'trim', S.f, S.q(u - W, foot, 0.3), S.q(u + W, foot, 0.3), S.q(u, apex, 0.3), S.q(u, apex, 0.3), WHITE);
    fill(out, 'paint', S, { ...b, n: 1 }, 0, 0.36, RED);
    return;
  }
  field(out, 'trim', S, a, [u - W, u + W], 0, (v) => Math.min(top(v), 99), D, WHITE);
  for (const s of [-1, 1]) {
    const q = [S.q(u + s * W, 0, D), S.q(u + s * W, 0, 0), S.q(u + s * W, foot, 0), S.q(u + s * W, foot, D)];
    if (s < 0) q.reverse();
    quad(out, 'trim', S.f, ...q, WHITE);
  }
  orders(out, 'trim', S, a, b, 0, detail > 2 ? [D, D - 0.06, 0.2, 0.14, -0.15, -0.2, -0.6] : [D, 0, -0.6], [WHITE, SHADE]);
  fill(out, 'paint', S, b, 0, -0.6, RED);
  // The field over the arch is brick; rakes with leaves and a cross close it.
  gable(out, 'trim', S, u, W, foot, apex, 0.42, 0, D + 0.12, WHITE, { leaves: detail > 2 ? (finial > 1.1 ? 7 : 6) : 0, size: 0.34, finial });
  if (detail < 3) return;
  const y1 = spring + rise + 0.25,
    y2 = apex - 1.1,
    w1 = Math.max(0.15, (W * (apex - y1)) / (apex - foot) - 0.62);
  patch(out, 'brick', S.f, S.q(u - w1, y1, D + 0.02), S.q(u + w1, y1, D + 0.02), S.q(u, y2, D + 0.02), S.q(u, y2, D + 0.02), BRICK);
  cross(out, 'trim', S, u, spring + rise - 0.1, 0.9, D + 0.1, WHITE);
  // Columns in the jambs, the lintel, the leaves of the door.
  for (const s of [-1, 1])
    for (const [w, d] of [[outer - 0.13, 0.42], [(outer + door) / 2, 0.12], [door + 0.16, -0.22]]) {
      const p = S.q(u + s * w, 0, d);
      lathe(out, 'trim', S.f.xz(p[0], p[2]), [[0, 0.17, 0.17], [0.5, 0.16, 0.16], [0.55, 0.1, 0.1], [spring - 0.3, 0.1, 0.1], [spring, 0.19, 0.19]], 6, WHITE);
    }
  slab(out, 'paint', S, u - door, u + door, spring - 0.45, spring + 0.05, -0.6, -0.45, RED);
  for (const s of [-1, 1]) {
    const [p, q] = s < 0 ? [u - door + 0.12, u - 0.05] : [u + 0.05, u + door - 0.12];
    flat(out, 'paint', S, p, q, 0.45, spring - 0.6, -0.57, RED2);
  }
  if (plaque) flat(out, 'trim', S, u - 0.2, u + 0.2, spring + 0.2, spring + 1.05, -0.55, WHITE);
}
/** Statue niche on a pier: pedestal, figure, two columns and a gabled canopy. */
function niche(out, S, u, half, detail) {
  if (detail < 2) {
    if (detail) flat(out, 'trim', S, u - half, u + half, 3.1, 7.6, 0.2, WHITE);
    return;
  }
  const [y0, spring, top] = [3.15, 5.75, 7.85],
    a = { u, w: half - 0.26, y: spring, rise: 0.75, n: 3 },
    D = 0.42;
  flat(out, 'brick', S, u - half + 0.1, u + half - 0.1, y0, spring + 0.8, 0.02, BRICK2);
  field(out, 'trim', S, a, [u - half, u + half], spring, (v) => top - ((top - spring - 0.45) * Math.abs(v - u)) / half, D, WHITE);
  splayTop(out, 'trim', S, a, D, 0.02, SHADE);
  gable(out, 'trim', S, u, half, spring + 0.45, top, 0.12, 0, D + 0.05, WHITE, { leaves: detail > 2 ? 4 : 0, size: 0.17, finial: 0.5 });
  for (const s of [-1, 1]) {
    const c = u + s * (half - 0.13);
    slab(out, 'trim', S, c - 0.1, c + 0.1, y0, spring, 0, D - 0.04, WHITE, { bottom: false, top: false });
    slab(out, 'trim', S, c - 0.15, c + 0.15, spring - 0.2, spring + 0.04, 0, D + 0.02, WHITE);
    slab(out, 'trim', S, c - 0.11, c + 0.11, spring, 7.1, 0, D - 0.06, WHITE, { bottom: false });
    const p = S.q(c, 0, D / 2 - 0.03);
    spire(out, 'trim', S.f, p[0], p[2], 0.13, 7.1, 7.95, detail > 2 ? 2 : 0, WHITE, WHITE, { size: 0.1 });
  }
  slab(out, 'trim', S, u - 0.42, u + 0.42, y0, y0 + 1.05, 0, 0.5, WHITE, { bottom: false });
  const p = S.q(u, 0, 0.26);
  figure(out, 'trim', S.f, p[0], p[2], y0 + 1.05, 1.62, detail, WHITE);
}
/** The lower storey, standing out before the towers, with its three portals and four niches. */
function lower(out, detail) {
  const S = south(BASE),
    X = 10.7,
    Y = 8.25;
  // Walls: the front in fields round the portals, the short returns, the slope back to the towers.
  const doors = [[-6.39, { W: 1.72, foot: 4.7, apex: 8.4, spring: 2.95, outer: 1.52, rise: 2.35, door: 0.72, dRise: 1.4, finial: 1.0 }], [0, { W: 2.3, foot: 4.95, apex: 10.1, spring: 3.05, outer: 2.05, rise: 3.45, door: 1.07, dRise: 1.95, finial: 1.25, plaque: true }], [6.39, { W: 1.72, foot: 4.7, apex: 8.4, spring: 2.95, outer: 1.52, rise: 2.35, door: 0.72, dRise: 1.4, finial: 1.0 }]];
  if (detail < 2) flat(out, 'brick', S, -X, X, -1.2, Y, 0, BRICK);
  else {
    let from = -X;
    for (const [u, p] of doors) {
      flat(out, 'brick', S, from, u - p.W + 0.02, -1.2, Y, 0, BRICK);
      const a = { u, w: p.outer, y: p.spring, rise: p.rise, n: pick(detail, 1, 2, 4, 6) };
      field(out, 'brick', S, a, [u - p.W + 0.02, u + p.W - 0.02], 0, Y, 0, BRICK);
      flat(out, 'trim', S, u - p.W, u + p.W, -1.2, 0, 0.5, WHITE);
      quad(out, 'trim', O, S.q(u - p.W, 0, 0.5), S.q(u + p.W, 0, 0.5), S.q(u + p.W, 0, -0.6), S.q(u - p.W, 0, -0.6), SHADE);
      from = u + p.W - 0.02;
    }
    flat(out, 'brick', S, from, X, -1.2, Y, 0, BRICK);
  }
  for (const s of [-1, 1]) {
    const R = s < 0 ? west(-X) : east(X),
      [a, b] = s < 0 ? [26.9, BASE] : [-BASE, -26.9];
    flat(out, 'brick', R, a, b, -1.2, Y, 0, BRICK);
    const N = north(26.9);
    flat(out, 'brick', N, s < 0 ? TO : -X, s < 0 ? X : -TO, -1.2, Y, 0, BRICK);
    if (detail > 1) {
      niche(out, side(O, [s * X, 0], [s * X, s < 0 ? 1 : -1]), s < 0 ? 28.65 : -28.65, 0.72, detail);
      slab(out, 'trim', R, a, b, -1.2, 1.3, 0, 0.1, WHITE, { bottom: false });
    }
    quad(out, 'stone', O, [s < 0 ? -X : TO, Y, BASE], [s < 0 ? -TO : X, Y, BASE], [s < 0 ? -TO : X, Y, 26.9], [s < 0 ? -X : TO, Y, 26.9], STONE);
  }
  quad(out, 'stone', O, [-X, Y, BASE], [X, Y, BASE], [X, Y + 0.45, FRONT - 0.02], [-X, Y + 0.45, FRONT - 0.02], STONE);
  for (const [u, p] of doors) portal(out, S, u, p, detail);
  if (!detail) return;
  const piers = [[-9.72, 0.78], [-3.55, 0.7], [3.55, 0.7], [9.72, 0.78]];
  for (const [u, h] of piers) niche(out, S, u, h, detail);
  if (detail > 1) {
    // White plinth, string course, blind arcade under the cornice, and the brick buttress spires behind the niches.
    const gaps = [[-X, -8.11], [-4.67, -2.3], [2.3, 4.67], [8.11, X]];
    for (const [a, b] of gaps) {
      slab(out, 'trim', S, a, b, -1.2, 1.3, 0, 0.1, WHITE, { bottom: false });
      slab(out, 'trim', S, a, b, 3.0, 3.14, 0, 0.12, WHITE);
      const n = Math.round((b - a) / 0.46);
      niches(out, 'trim', S, a, b, 7.1, 8.1, n, 0.04, WHITE, BRICK2, { innerSlot: 'brick' });
    }
    for (const [a, b] of [[-7.3, -5.5], [5.5, 7.3]]) niches(out, 'trim', S, a, b, 7.1, 8.1, 4, 0.03, WHITE, BRICK2, { innerSlot: 'brick' });
    slab(out, 'stone', S, -X - 0.08, X + 0.08, 8.12, 8.32, 0, 0.14, STONE);
  }
  for (const [u] of piers) {
    const z = Math.abs(u) > 5 ? BASE - 0.75 : BASE - 0.55,
      r = Math.abs(u) > 5 ? 0.72 : 0.5;
    if (detail < 2) spire(out, 'brick', O, u, z, r, Y, 11.5, 0, SPIRE, SPIRE);
    else spire(out, 'brick', O, u, z, r, Y - 0.1, 11.5, detail > 2 ? 6 : 0, SPIRE, SPIRE, { size: 0.24 });
  }
}

/** One tower, its middle at x = m: two storeys of louvred lancets, four corner turrets with spires, four gables. */
function tower(out, m, detail) {
  const h = (TO - TI) / 2,
    zc = (FRONT + BACK) / 2,
    hz = (FRONT - BACK) / 2,
    f = frame(m, zc, 0),
    W = around(f, h, hz),
    T = 23.2,
    louvre = detail > 1 ? LOUVRE : LOUVRE_FAR,
    // The free flank lies back between its two corner buttresses, above a sloping sill.
    free = m < 0 ? 3 : 1,
    back = detail > 1 ? 0.7 : 0,
    plain = W[free];
  if (back) W[free] = around(f, h - back, hz)[free];
  if (detail < 1) {
    box(out, 'brick', f, [-h, -1.2, -hz], [h, T, hz], BRICK, { topColor: SLATE });
    for (const y of [9.05, 16.1]) {
      flat(out, 'trim', W[0], h - 1.7, h + 1.7, y, y + 3.6, 0.05, WHITE);
      flat(out, 'window', W[0], h - 1.3, h + 1.3, y, y + 2.8, 0.1, louvre);
    }
  } else {
    W.forEach((S, k) => flat(out, 'brick', S, 0, S.length, k === 0 ? 8.2 : back && k === free ? 8.8 : -1.2, T, 0, k ? SIDE : BRICK));
    if (back) {
      const L = plain.length;
      flat(out, 'brick', plain, 0, L, -1.2, 8.0, 0, SIDE);
      quad(out, 'brick', f, plain.q(0, 8.0, 0), plain.q(L, 8.0, 0), plain.q(L, 8.85, -back), plain.q(0, 8.85, -back), SIDE);
    }
    const [l, r] = [m < 0 ? h - back : h, m < 0 ? h : h - back];
    quad(out, 'slates', f, [-l, T, hz], [r, T, hz], [r, T, -hz], [-l, T, -hz], SLATE);
  }
  // Gables on all four sides and the crossed roofs behind them.
  const gw = 2.1,
    [gy, ga] = [23.25, 27.45];
  for (const [k, S] of W.entries()) {
    const u = S.length / 2,
      far = -(k % 2 ? h : hz),
      c = k ? STONE : WHITE,
      P = (a, y, d) => S.q(u + a, y, d);
    patch(out, k ? 'brick' : 'trim', f, P(-gw, gy, -0.35), P(gw, gy, -0.35), P(0, ga, -0.35), P(0, ga, -0.35), k ? SIDE : WHITE);
    quad(out, 'slates', f, P(gw, gy, -0.35), P(gw, gy, far), P(0, ga, far), P(0, ga, -0.35), SLATE);
    quad(out, 'slates', f, P(-gw, gy, far), P(-gw, gy, -0.35), P(0, ga, -0.35), P(0, ga, far), SLATE);
    if (detail < 2) continue;
    gable(out, k ? 'stone' : 'trim', S, u, gw, gy, ga, 0.3, -0.42, -0.12, c, { leaves: detail > 2 ? (k ? 6 : 8) : 0, size: 0.3 });
    const s = 1.02;
    if (k === 0) {
      slab(out, 'trim', S, u - 0.42, u + 0.42, ga + 0.2, ga + 0.55, -0.6, 0.1, WHITE);
      slab(out, 'trim', S, u - 0.17, u + 0.17, ga - 0.15, ga + 0.2, -0.45, -0.05, WHITE, { bottom: false });
      if (detail > 2) {
        patch(out, 'stone', f, S.q(u - 0.8, 23.7, -0.33), S.q(u + 0.8, 23.7, -0.33), S.q(u, 25.45, -0.33), S.q(u, 25.45, -0.33), STONE);
        // The monograms: A over M, and S over J.
        const L = m < 0 ? [[-0.42, 23.85, 0, 25.1], [0, 25.1, 0.42, 23.85], [-0.3, 24.3, 0.3, 24.3], [-0.45, 24.1, -0.2, 24.45], [0.2, 24.45, 0.45, 24.1]] : [[-0.05, 24.95, -0.05, 24.0], [-0.05, 24.0, -0.35, 23.95], [0.28, 24.6, -0.25, 24.55], [-0.25, 24.55, 0.3, 24.2], [0.3, 24.2, 0.05, 23.9]];
        for (const [a, b, c2, d] of L) strip(out, 'trim', S, a < c2 ? [u + a, b] : [u + c2, d], a < c2 ? [u + c2, d] : [u + a, b], 0.07, -0.33, -0.3, WHITE, { inner: false, outer: false });
      }
    } else slab(out, 'stone', S, u - 0.2, u + 0.2, ga - 0.1, ga + 0.5, -0.45, -0.05, c, { bottom: false });
    // Band of pointed panels under the gable, cornices.
    niches(out, 'stone', S, s + 0.3, S.length - s - 0.3, 22.0, 23.15, k % 2 ? 9 : 9, 0.05, STONE2, k ? STONE : WHITE, { innerSlot: k ? 'stone' : 'trim', share: 0.68 });
    for (const [y0, y1, d, col] of [[23.12, 23.27, 0.22, STONE], [21.45, 21.7, 0.1, STONE2], [21.7, 21.95, 0.2, STONE]]) slab(out, 'stone', S, 0, S.length, y0, y1, 0, d, col, { ends: false });
  }
  if (detail > 1) {
    const p = f.xz(0, hz - 0.25);
    statue(out, p[0], p[1], 28.0, 1.95, detail, m < 0 ? -1 : 1);
  } else if (detail) spire(out, 'paint', f, 0, hz - 0.25, 0.3, 27.4, 29.9, 0, GOLD, GOLD);
  // Corner turrets from the ground up.
  const r = 0.66;
  for (const a of [-1, 1])
    for (const b of [1, -1]) {
      const [x, z] = [a * (h - r + 0.02), b * (hz - r + 0.02)],
        y0 = b > 0 ? 8.3 : -1.2,
        g = frame(m + x, zc + z, 0),
        front = b > 0;
      const Y = 26.0;
      box(out, 'brick', g, [-r, y0, -r], [r, detail > 1 ? Y + 1.2 : Y + 1.6, r], front ? BRICK : SIDE, { top: false });
      spire(out, 'brick', g, 0, 0, r * 0.94, detail > 1 ? Y + 1.2 : Y + 1.6, 30.65, detail > 2 ? 8 : 0, SPIRE, front ? WHITE : STONE, { size: 0.27 });
      if (detail < 2) continue;
      around(g, r, r).forEach((S, k) => {
        // Only faces that look out of the tower.
        const out2 = (k === 0 && b > 0) || (k === 2 && b < 0) || (k === 1 && a > 0) || (k === 3 && a < 0);
        const white = k === 0,
          c = white ? WHITE : STONE,
          slot = white ? 'trim' : 'stone';
        lancets(out, S, { u: r, n: 1, pitch: 1.0, half: 0.36, y0: 23.35, spring: 25.75, y1: 27.95, d: 0.1 }, detail, { slot, color: c, panelSlot: 'brick', panel: BRICK2 });
        if (!out2) return;
        slab(out, slot, S, -0.02, 2 * r + 0.02, 23.1, 23.28, 0, 0.12, c, { ends: false });
        slab(out, 'stone', S, 0, 2 * r, 21.7, 21.95, 0, 0.14, STONE, { ends: false });
        if (white) for (const y of [9.05, 16.1]) lancets(out, S, { u: r, n: 1, pitch: 1.02, half: 0.38, y0: y, spring: y + 2.55, y1: y + 4.25, d: 0.12 }, detail, { color: WHITE, panelSlot: 'brick', panel: BRICK2 });
        if (k === 0) for (const [y, d] of [[14.55, 0.12], [15.1, 0.1]]) slab(out, 'stone', S, 0, 2 * r, y, y + 0.14, 0, d, STONE, { ends: false });
      });
    }
  if (detail < 1) return;
  // The storeys of the front, then of the free flank.
  const F = W[0];
  for (const y of [9.05, 16.1]) lancets(out, F, { u: h, n: 3, pitch: 0.98, half: 0.29, y0: y, spring: y + 2.55, y1: y + 4.25 }, detail, { color: WHITE, panel: louvre, louvre: SLAT });
  slab(out, 'trim', F, 1.32, 2 * h - 1.32, 14.62, 15.06, 0, 0.08, WHITE, { ends: false });
  for (const [k, S] of W.entries()) {
    if (k === 0 || k === (m < 0 ? 1 : 3)) continue;
    const u = S.length / 2;
    if (k === 2) {
      lancets(out, S, { u, n: 3, pitch: 0.98, half: 0.29, y0: 17.6, spring: 19.4, y1: 20.8 }, detail, { slot: 'stone', color: STONE, panel: louvre, louvre: SLAT, lines: 6 });
      continue;
    }
    sideWindow(out, S, u, { y0: 9.0, spring: 11.4, w: 1.15, rise: 1.9, foot: 11.9, apex: 15.0, glass: louvre }, detail);
    lancets(out, S, { u, n: 2, pitch: 1.0, half: 0.32, y0: 16.3, spring: 19.0, y1: 21.0 }, detail, { slot: 'stone', color: STONE, panel: louvre, louvre: SLAT });
  }
}
/** Gilt figure on a gable, one arm raised on the side `e`. */
function statue(out, x, z, y, h, detail, e, lance = false) {
  figure(out, 'paint', O, x, z, y, h * 0.93, detail, GOLD);
  const s = h * 0.78;
  bar(out, 'paint', O, [x - 0.12, y + s - 0.1, z + 0.05], [x - 0.42, y + s + 0.35, z + 0.12], 0.11, 0.11, GOLD, 0);
  if (detail < 3) return;
  bar(out, 'paint', O, [x + 0.12, y + s - 0.12, z + 0.05], [x + 0.34, y + s - 0.5, z + 0.2], 0.11, 0.11, GOLD, 0);
  if (lance) {
    bar(out, 'paint', O, [x + 0.3, y + 0.5, z + 0.15], [x - 0.62, y + h + 0.6, z + 0.12], 0.05, 0.05, GOLD, 0);
    disc(out, 'paint', side(O, [x, z + 0.24], [x + 1, z + 0.24]), [0.42, y + h * 0.48], 0.32, 0, 8, GOLD);
  }
}
/** The middle of the front: rose window, relief of the Last Supper, great gable with St Michael. */
function middle(out, detail) {
  const S = south(FRONT);
  flat(out, 'brick', S, -TI - 0.05, TI + 0.05, detail ? 8.2 : -1, 17.75, 0, BRICK);
  const [gw, gy, ga] = [2.68, 17.75, 22.95];
  patch(out, 'trim', O, S.q(-gw, gy, -0.05), S.q(gw, gy, -0.05), S.q(0, ga, -0.05), S.q(0, ga, -0.05), WHITE);
  // The back of the gable and its thickness.
  patch(out, 'brick', O, S.q(gw, gy, -0.55), S.q(-gw, gy, -0.55), S.q(0, ga, -0.55), S.q(0, ga, -0.55), SIDE);
  for (const s of [-1, 1]) {
    const q = [S.q(s * gw, gy, -0.05), S.q(s * gw, gy, -0.55), S.q(0, ga, -0.55), S.q(0, ga, -0.05)];
    if (s < 0) q.reverse();
    quad(out, 'trim', O, ...q, SHADE);
  }
  flat(out, 'brick', north(FRONT - 0.55), -TI, TI, 15, 17.75, 0, SIDE);
  quad(out, 'stone', O, [-TI, 17.75, FRONT], [TI, 17.75, FRONT], [TI, 17.75, 24], [-TI, 17.75, 24], STONE);
  const c = [0, 11.8];
  if (detail < 2) {
    disc(out, 'trim', S, c, 2.1, 0.06, 10, WHITE);
    disc(out, 'window', S, c, 1.15, 0.1, 8, GLASS);
    return;
  }
  gable(out, 'trim', S, 0, gw, gy, ga, 0.36, -0.1, 0.18, WHITE, { leaves: detail > 2 ? 9 : 0, size: 0.34, edge: SHADE });
  slab(out, 'trim', S, -0.2, 0.2, ga - 0.1, ga + 0.35, -0.35, 0.1, WHITE, { bottom: false });
  slab(out, 'trim', S, -0.4, 0.4, ga + 0.35, ga + 0.65, -0.5, 0.2, WHITE);
  statue(out, 0, FRONT - 0.15, ga + 0.65, 1.5, detail, -1, true);
  slab(out, 'trim', S, -gw, gw, gy - 0.12, gy + 0.05, -0.1, 0.24, WHITE);
  // The relief in its frames.
  slab(out, 'stone', S, -2.75, 2.75, 15.25, 17.45, 0, 0.08, STONE2, { bottom: false });
  slab(out, 'stone', S, -2.15, 2.15, 15.42, 17.05, 0.08, 0.16, STONE);
  flat(out, 'trim', S, -1.92, 1.92, 15.57, 16.85, 0.18, WHITE);
  slab(out, 'trim', S, -TI + 0.05, TI - 0.05, 14.62, 15.06, 0, 0.1, WHITE, { ends: false });
  // Rose.
  const n = pick(detail, 8, 8, 14, 28);
  ring(out, 'stone', S, c, 2.18, 0.02, 2.1, 0.16, n, STONE);
  ring(out, 'stone', S, c, 2.1, 0.16, 1.92, 0.16, n, STONE);
  ring(out, 'trim', S, c, 1.92, 0.16, 1.88, 0.26, n, WHITE);
  ring(out, 'trim', S, c, 1.88, 0.26, 1.62, 0.26, n, WHITE);
  ring(out, 'trim', S, c, 1.62, 0.26, 1.5, 0.08, n, SHADE);
  ring(out, 'trim', S, c, 1.5, 0.08, 1.13, 0.05, n, WHITE);
  disc(out, 'window', S, c, 1.15, 0.03, n, GLASS);
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * 2 * Math.PI,
      [co, si] = [Math.cos(t), Math.sin(t)],
      P = (a, b) => S.q(c[0] + co * a - si * b, c[1] + si * a + co * b, 0.09);
    quad(out, 'trim', O, P(0.2, -0.05), P(1.14, -0.05), P(1.14, 0.05), P(0.2, 0.05), WHITE);
    if (detail < 3) continue;
    patch(out, 'trim', O, P(1.16, -0.2), P(1.16, 0.2), P(0.82, 0), P(0.82, 0), WHITE);
    // The scalloped edge between the spokes.
    const e = ((i + 0.5) / 8) * 2 * Math.PI;
    for (const s of [-0.24, 0.24]) disc(out, 'trim', S, [c[0] + 1.1 * Math.cos(e + s), c[1] + 1.1 * Math.sin(e + s)], 0.1, 0.085, 6, WHITE);
  }
  disc(out, 'trim', S, c, 0.3, 0.1, 10, WHITE);
  for (const [x, y] of [[-2.13, 13.8], [2.13, 13.8], [-2.13, 9.8], [2.13, 9.8]])
    for (const [a, b] of detail > 2 ? [[-0.24, 0.16], [0.24, 0.16], [0, -0.24]] : [[0, 0]]) disc(out, 'trim', S, [x + a, y + b], detail > 2 ? 0.28 : 0.46, 0.08, detail > 2 ? 8 : 6, WHITE);
  if (detail < 3) return;
  // Figures of the relief, and IHS under a cross.
  for (const i of range(11)) slab(out, 'trim', S, -1.75 + i * 0.33, -1.5 + i * 0.33, 15.65, i === 5 ? 16.75 : 16.3 + (i % 3) * 0.08, 0.18, 0.25, SHADE, { bottom: false });
  patch(out, 'stone', O, S.q(-0.72, 18.55, -0.03), S.q(0.72, 18.55, -0.03), S.q(0, 20.1, -0.03), S.q(0, 20.1, -0.03), STONE);
  for (const [a, b, p, q] of [[-0.38, 18.7, -0.38, 19.05], [-0.18, 18.7, -0.18, 19.15], [0.1, 18.7, 0.1, 19.15], [-0.18, 18.93, 0.1, 18.93], [-0.04, 18.93, -0.04, 19.6], [-0.18, 19.38, 0.1, 19.38], [0.22, 18.72, 0.42, 18.8], [0.24, 18.98, 0.42, 18.8], [0.24, 18.98, 0.4, 19.08]]) {
    if (Math.abs(a - p) < 0.01) flat(out, 'trim', S, a - 0.03, a + 0.03, b, q, 0.0, WHITE);
    else strip(out, 'trim', S, [a, b], [p, q], 0.06, -0.03, 0, WHITE, { inner: false, outer: false });
  }
}

// --------------------------------------------------------------------------- the body

/** Two lancets and an eye under one pointed arch, with a gable over it. */
function sideWindow(out, S, u, { y0, spring, w, rise, foot, apex, glass = GLASS }, detail, { slot = 'stone', color = STONE, leaves = 5 } = {}) {
  const a = { u, w, y: spring, rise, n: pick(detail, 1, 1, 2, 4) };
  if (detail < 2) return fill(out, 'window', S, { ...a, n: 1, w: w * 0.8 }, y0, 0.05, glass);
  const o = { ...a, w: w + 0.24, rise: rise + 0.32 };
  // The frame: a flat ring round the arch, then the splay to the glass.
  const [p, q] = [path(o, y0), path(a, y0)];
  for (let i = 0; i + 1 < p.length; i++) {
    quad(out, slot, S.f, S.q(...p[i], 0.18), S.q(...q[i], 0.18), S.q(...q[i + 1], 0.18), S.q(...p[i + 1], 0.18), color);
    quad(out, slot, S.f, S.q(...q[i], 0.18), S.q(...q[i], 0.02), S.q(...q[i + 1], 0.02), S.q(...q[i + 1], 0.18), color);
    if (detail > 2) quad(out, slot, S.f, S.q(...p[i], 0), S.q(...p[i], 0.18), S.q(...p[i + 1], 0.18), S.q(...p[i + 1], 0), color);
  }
  fill(out, slot, S, a, y0, 0.03, color);
  const l = w * 0.44;
  for (const s of [-1, 1]) {
    const c = { u: u + s * (l + 0.07), w: l * 0.92, y: spring - 0.15, rise: l * 1.7, n: detail > 2 ? 3 : 2 };
    fill(out, 'window', S, c, y0 + 0.08, 0.05, glass);
    if (detail > 2) {
      const lead = glass === GLASS,
        n = Math.round((c.y - y0) / (lead ? 0.75 : 0.3)),
        t = lead ? 0.025 : 0.045;
      for (let i = 1; i < n; i++) flat(out, 'window', S, c.u - c.w, c.u + c.w, y0 + 0.08 + ((c.y - y0) * i) / n - t, y0 + 0.08 + ((c.y - y0) * i) / n + t, 0.06, lead ? LEAD : SLAT);
    }
  }
  slab(out, slot, S, u - 0.08, u + 0.08, y0, spring - 0.1, 0.03, 0.14, color, { bottom: false, top: false });
  const e = [u, spring + rise * 0.52];
  if (detail > 2) ring(out, slot, S, e, w * 0.36, 0.1, w * 0.26, 0.05, 10, color);
  disc(out, 'window', S, e, w * 0.27, 0.05, detail > 2 ? 10 : 6, glass);
  slab(out, slot, S, u - w - 0.3, u + w + 0.3, y0 - 0.22, y0, 0, 0.26, color, { bottom: true });
  if (apex) gable(out, slot, S, u, w + 0.55, foot, apex, 0.2, 0, 0.3, color, { leaves: detail > 2 ? leaves : 0, size: 0.27, finial: detail > 2 ? 0.9 : 0 });
}
/** A buttress of two steps with its pinnacle. */
function buttress(out, S, u, w, [y1, d1], [y2, d2], tip, detail, { base = -1.2 } = {}) {
  if (detail < 1) return;
  const q = (a, y, d) => S.q(u + a, y, d),
    h = w / 2;
  const lift = (a0, a1, dd, ya, yb) => {
    slab(out, 'brick', S, u + a0, u + a1, ya, yb, 0, dd, SIDE, { bottom: false, top: false });
  };
  if (detail < 2) {
    lift(-h, h, d1, base, y2);
    quad(out, 'stone', S.f, q(-h, y2, d1), q(h, y2, d1), q(h, y2, 0), q(-h, y2, 0), STONE);
    return;
  }
  lift(-h, h, d1, base, y1);
  lift(-h, h, d2, y1, y2);
  // The weathering between the steps.
  const y = y1 + (d1 - d2) * 1.2;
  quad(out, 'stone', S.f, q(-h, y1, d1), q(h, y1, d1), q(h, y, d2), q(-h, y, d2), STONE);
  patch(out, 'brick', S.f, q(h, y1, d1), q(h, y1, d2), q(h, y, d2), q(h, y, d2), SIDE);
  patch(out, 'brick', S.f, q(-h, y1, d2), q(-h, y1, d1), q(-h, y, d2), q(-h, y, d2), SIDE);
  const p = S.q(u, 0, d2 / 2 - 0.02);
  pinnacle(out, 'brick', S.f, p[0], p[2], h * 0.86, y2 - 0.02, y2 + 0.75, tip, detail, SIDE, STONE, { rows: 3, size: 0.17 });
  quad(out, 'stone', S.f, q(-h, y2, d2), q(h, y2, d2), q(h, y2, 0), q(-h, y2, 0), STONE);
}
/** Parapet of pointed niches along the top of a wall. */
function parapet(out, S, u0, u1, y0, y1, detail, per = 0.62) {
  if (detail < 2) return;
  slab(out, 'stone', S, u0, u1, y0 - 0.2, y0, 0, 0.2, STONE, { ends: false });
  if (detail > 2) niches(out, 'stone', S, u0, u1, y0, y1, Math.max(1, Math.round((u1 - u0) / per)), 0.06, STONE, STONE2, { share: 0.62 });
  slab(out, 'stone', S, u0, u1, y1, y1 + 0.16, -0.35, 0.14, STONE, { ends: false });
}
const EAVE = 16.1,
  CZ = -10.4;
function nave(out, detail) {
  const [X, z0, z1] = [8.9, -17.4, BACK],
    wallTop = EAVE;
  for (const s of [-1, 1]) {
    const S = s < 0 ? west(-X) : east(X),
      U = (z) => (s < 0 ? z : -z),
      seg = (a, b) => [Math.min(U(a), U(b)), Math.max(U(a), U(b))];
    flat(out, 'brick', S, ...seg(z0, z1), -1.2, wallTop, 0, SIDE);
    if (!detail) continue;
    // Five bays between the tower and the transept.
    const n = 5,
      from = -4.6,
      w = (z1 - from) / n;
    for (let i = 0; i < n; i++) {
      const c = U(z1 - w * (i + 0.5));
      // The east aisle covers the lowest part of the two northern bays.
      const low = s > 0 && i >= 2 && i < 5;
      sideWindow(out, S, c, { y0: low ? 6.9 : 2.7, spring: 10.0, w: 1.3, rise: 2.5, foot: 11.6, apex: 15.7 }, detail);
      if (i) buttress(out, S, U(z1 - w * i), 0.85, [10.2, 1.0], [15.0, 0.62], 18.5, detail);
    }
    parapet(out, S, ...seg(from, z1), 14.75, wallTop, detail);
  }
  flat(out, 'brick', north(z0), -X, X, -1.2, wallTop, 0, SIDE);
  // The roof, from behind the great gable to the choir.
  const [e, y, r, za] = [X - 0.35, wallTop - 0.55, 20.7, 24];
  for (const s of [-1, 1]) {
    const q = [[s * e, y, za], [s * e, y, z0 + 0.3], [0, r, z0 + 0.3], [0, r, za]];
    if (s < 0) q.reverse();
    quad(out, 'slates', O, ...q, SLATE);
    if (detail) quad(out, 'stone', O, ...(s > 0 ? [[X, y, z1], [X, y, z0], [e, y, z0], [e, y, z1]] : [[-e, y, z1], [-e, y, z0], [-X, y, z0], [-X, y, z1]]), STONE);
    // The inner face of the parapet.
    if (detail > 1) { const I = s < 0 ? east(-X + 0.33) : west(X - 0.33); const g = s < 0 ? [-z1, -z0] : [z0, z1]; flat(out, 'stone', I, ...g, y - 0.1, wallTop, 0, STONE2); }
  }
  patch(out, 'brick', O, [-e, y, za], [e, y, za], [0, r, za], [0, r, za], SIDE);
  patch(out, 'brick', O, [e, y, z0 + 0.3], [-e, y, z0 + 0.3], [0, r, z0 + 0.3], [0, r, z0 + 0.3], SIDE);
  if (detail > 1) bar(out, 'slates', O, [0, r - 0.05, za], [0, r - 0.05, z0 + 0.3], 0.3, 0.22, RIDGE);
}
/** An arm with three-sided end: outline from the nave out, walls to y1, hipped roof with its ridge from `start`. */
function arm(out, f, { half, straight, end, cut, start }, detail) {
  // Local frame: z runs outward from the axis of the church.
  const y1 = EAVE - 0.35,
    pts = [[half, start], [half, straight], [cut, end], [-cut, end], [-half, straight], [-half, start]],
    yR = 19.7,
    y = y1 - 0.5,
    zr = straight - half * 0.35;
  for (let i = 0; i < 5; i++) {
    const S = side(f, pts[i + 1], pts[i]),
      L = S.length;
    flat(out, 'brick', S, 0, L, -1.2, y1, 0, SIDE);
    if (!detail) continue;
    parapet(out, S, 0, L, y1 - 1.35, y1, detail);
    if (i > 0 && i < 4) sideWindow(out, S, L / 2, { y0: 8.4, spring: 11.6, w: Math.min(1.2, L / 2 - 0.75), rise: 2.1, foot: 12.4, apex: 15.4 }, detail);
    else {
      const len = straight - Math.max(start, 8.9),
        c = i === 0 ? len / 2 : L - len / 2;
      if (len > 3) sideWindow(out, S, c, { y0: 8.4, spring: 11.6, w: 1.2, rise: 2.1, foot: 12.4, apex: 15.4 }, detail);
    }
  }
  if (detail > 1)
    for (const [x, z] of pts.slice(1, 5)) {
      const l = Math.hypot(x, z - (straight - 2)),
        [a, b] = [(x / l) * 0.2, ((z - (straight - 2)) / l) * 0.2];
      pinnacle(out, 'brick', f, x + a, z + b, 0.45, -1.2, y1 + 0.75, y1 + 3.0, detail, SIDE, STONE, { rows: 3, size: 0.17 });
    }
  const R = [0, yR, zr],
    B = [0, yR, start],
    q = pts.map(([a, b], i) => [a * 0.95, y, i % 5 ? b - 0.25 : b]);
  quad(out, 'slates', f, q[1], q[0], B, R, SLATE);
  patch(out, 'slates', f, q[2], q[1], R, R, SLATE);
  patch(out, 'slates', f, q[3], q[2], R, R, SLATE);
  patch(out, 'slates', f, q[4], q[3], R, R, SLATE);
  quad(out, 'slates', f, q[5], q[4], R, B, SLATE);
  if (detail > 1) {
    // The gutter behind the parapet.
    for (let i = 0; i < 5; i++) quad(out, 'stone', f, [pts[i + 1][0], y + 0.02, pts[i + 1][1]], [pts[i][0], y + 0.02, pts[i][1]], [q[i][0], y + 0.02, q[i][2]], [q[i + 1][0], y + 0.02, q[i + 1][2]], STONE2);
    bar(out, 'slates', f, [0, yR - 0.05, start], [0, yR - 0.05, zr], 0.26, 0.2, RIDGE);
    // Inner faces of the parapet.
    for (let i = 0; i < 5; i++) flat(out, 'stone', side(f, pts[i].map((v) => v * 0.985), pts[i + 1].map((v) => v * 0.985)), 0, Math.hypot(pts[i][0] - pts[i + 1][0], pts[i][1] - pts[i + 1][1]) * 0.985, y, y1, 0, STONE2);
  }
}
/** The low chapels round an arm: wall along `pts`, a flat roof rising to the high wall. */
function chapels(out, pts, inner, detail, windows) {
  const Y = 6.7,
    y = 6.1;
  for (let i = 0; i + 1 < pts.length; i++) {
    const S = side(O, pts[i], pts[i + 1]),
      L = S.length,
      n = windows[i];
    flat(out, 'brick', S, 0, L, -1.2, Y, 0, SIDE);
    if (!detail) continue;
    parapet(out, S, 0, L, 5.7, Y, detail);
    for (let j = 0; j < n; j++) {
      const u = (L * (j + 0.5)) / n;
      const a = { u, w: 0.78, y: 3.2, rise: 1.35, n: pick(detail, 1, 1, 2, 4) };
      fill(out, 'window', S, a, 1.5, 0.05, GLASS);
      if (detail < 2) continue;
      const [p, q] = [path({ ...a, w: 1.02, rise: 1.65 }, 1.5), path(a, 1.5)];
      for (let k = 0; k + 1 < p.length; k++) {
        quad(out, 'stone', S.f, S.q(...p[k], 0.14), S.q(...q[k], 0.14), S.q(...q[k + 1], 0.14), S.q(...p[k + 1], 0.14), STONE);
        quad(out, 'stone', S.f, S.q(...q[k], 0.14), S.q(...q[k], 0.03), S.q(...q[k + 1], 0.03), S.q(...q[k + 1], 0.14), STONE);
      }
      slab(out, 'stone', S, u - 1.1, u + 1.1, 1.28, 1.5, 0, 0.22, STONE);
      if (detail > 2) slab(out, 'stone', S, u - 0.05, u + 0.05, 1.5, 4.2, 0.05, 0.12, STONE, { bottom: false, top: false });
      if (j) buttress(out, S, (L * j) / n, 0.6, [4.2, 0.6], [5.6, 0.4], 8.4, detail);
    }
    if (detail > 1) {
      // A buttress on every corner.
      const [x, z] = pts[i];
      if (i) pinnacle(out, 'brick', O, x, z, 0.42, -1.2, 7.2, 9.3, detail, SIDE, STONE, { rows: 2, size: 0.16 });
    }
  }
  // Roof strips to the high walls.
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b, c, d] = [pts[i], pts[i + 1], inner[i + 1], inner[i]];
    tri(out, 'slates', [a[0], y, a[1]], [b[0], y, b[1]], [c[0], 7.6, c[1]], SLATE);
    if (Math.hypot(c[0] - d[0], c[1] - d[1]) > 0.01) tri(out, 'slates', [a[0], y, a[1]], [c[0], 7.6, c[1]], [d[0], 7.6, d[1]], SLATE);
  }
}
/** The low east aisle with three gabled doors. */
function eastAisle(out, detail) {
  const [x, z0, z1, Y] = [12.5, -2.3, 12.9, 6.3],
    S = east(x);
  flat(out, 'brick', S, -z1, -z0, -1.2, Y, 0, SIDE);
  flat(out, 'brick', south(z1), 8.9, x, -1.2, Y, 0, SIDE);
  quad(out, 'slates', O, [x, Y - 0.5, z1], [x, Y - 0.5, z0], [8.9, 7.7, z0], [8.9, 7.7, z1], SLATE);
  patch(out, 'brick', O, [8.9, Y - 0.6, z1], [x, Y - 0.6, z1], [8.9, 7.7, z1], [8.9, 7.7, z1], SIDE);
  if (!detail) return;
  const n = 3,
    w = (z1 - z0) / n;
  parapet(out, S, -z1, -z0, 5.35, Y, detail);
  for (let i = 0; i < n; i++) {
    const u = -z1 + w * (i + 0.5),
      a = { u, w: 0.95, y: 2.9, rise: 1.6, n: pick(detail, 1, 1, 3, 4) };
    if (i) buttress(out, S, -z1 + w * i, 0.75, [4.3, 0.75], [6.3, 0.5], 9.0, detail);
    if (detail < 2) {
      fill(out, 'paint', S, a, 0, 0.05, RED);
      continue;
    }
    const o = { ...a, w: 1.3, rise: 2.05 };
    orders(out, 'stone', S, o, a, 0, [0.3, 0.25, 0.04], [STONE, STONE2]);
    field(out, 'stone', S, o, [u - 1.7, u + 1.7], 0, (v) => 7.4 - ((7.4 - 4.2) * Math.abs(v - u)) / 1.7, 0.3, SIDE);
    gable(out, 'stone', S, u, 1.7, 4.2, 7.4, 0.24, -0.3, 0.42, STONE, { leaves: detail > 2 ? 6 : 0, size: 0.28, finial: 0.8 });
    fill(out, 'window', S, a, 2.75, 0.05, GLASS);
    flat(out, 'paint', S, u - a.w, u + a.w, 0, 2.75, 0.06, RED);
    slab(out, 'paint', S, u - a.w, u + a.w, 2.7, 2.85, 0.04, 0.14, RED);
    if (detail < 3) continue;
    for (const s of [-1, 1]) for (const [p, q] of [[1.35, 1.95], [2.0, 2.6]]) for (const t of [0.14, 0.52]) flat(out, 'window', S, u + s * (t + 0.18) - 0.16, u + s * (t + 0.18) + 0.16, p, q, 0.075, rgb('b9b29a'));
  }
}

// --------------------------------------------------------------------------- the pavilions

const P = {
  tile: rgb('b9803f'), rib: rgb('cd9550'), disc: rgb('d8a24d'), edge: rgb('a26a30'), ridge: rgb('bf823a'), horn: rgb('b97b38'), soffit: rgb('2b403a'), board: rgb('8e2f24'), rafter: rgb('3c6357'), tip: rgb('b9ad84'), gable: rgb('a08a4d'), barge: rgb('8a3226'), stud: rgb('c9a24c'),
  column: rgb('9a2f28'), green: rgb('6f8b80'), blue: rgb('4f6f86'), pale: rgb('a9b3a6'), gold: rgb('a59a6a'), under: rgb('25332f'), flame: rgb('8d3a2a'), marble: rgb('d9d4c8'), stone: rgb('b7b2a6'), pave: rgb('a29f97'), wood: rgb('9a2f28'), wall: rgb('9a2f28'),
};
/** Paint and stone of the Chinese parts go to the slots this recipe has. */
const recast = (out) => {
  const map = { tile: 'roof', paint: 'paint', stone: 'stone', plaster: 'paint', dark: 'window' },
    go = (name) => (slot, ...rest) => out[name](map[slot] ?? slot, ...rest);
  return { ...out, addTriangle: go('addTriangle'), addQuad: go('addQuad'), addConvexPolygon: go('addConvexPolygon'), addCap: go('addCap') };
};
function pavilion(raw, x, z, detail) {
  const out = recast(raw),
    f = frame(x, z, 0),
    [hx, w] = [3.75, 2.45],
    F = 0.25,
    at = [marks(w, [1, 1.35, 1]), marks(w, [1, 1.35, 1])],
    o = { wall: [w + 0.85, w + 0.85, 5.15], c: P, thick: 0.26, gap: detail > 2 ? 0.5 : 0.9, hip: 0.26, rafters: 0.9, beasts: 3, cols: pick(detail, 1, 1, 2, 4) },
    u = 1.75;
  platform(out, f, [-3.1, -3.1, 3.1, 3.1], F, detail, P, { deep: 1.2 });
  if (detail < 1) box(out, 'paint', f, [-w, -1, -w], [w, 5, w], rgb('6d3a30'), { top: false });
  else {
    colonnade(out, f, w, w, F, 4.0, at, detail, P, { r: 0.17, base: P.marble, corbel: P.green, corbelAt: { r: 0.4, h: 0.3 } });
    // The stele of the founding inside.
    box(out, 'stone', f, [-0.75, F, -0.5], [0.75, F + 0.9, 0.5], P.stone);
    box(out, 'stone', f, [-0.5, F + 0.9, -0.2], [0.5, 3.9, 0.2], P.stone, { top: false });
    if (detail > 1) box(out, 'paint', f, [-w, 4.0, -w], [w, 4.05, w], P.under, { bottom: true, top: false });
  }
  beams(out, f, w, w, [4.0, 4.7, 5.15], 0.9, detail, at, P, { step: 1.2, two: false });
  skirtRoof(out, f, skirt({ hx, hz: hx, tx: u + 0.1, tz: u + 0.1, yE: 5.35, yT: 6.75, lift: 0.45, swing: 0.15 }), detail, o);
  around(f, u, u).forEach((S) => flat(out, 'paint', S, 0, S.length, 6.6, detail ? 7.05 : 8, 0, P.under));
  beams(out, f, u, u, [7.0, 7.45, 7.9], 0.8, detail, [marks(u, [1]), marks(u, [1])], P, { step: 1.2, two: false });
  topRoof(out, f, { hx: u + 1.25, hz: u + 1.25, yE: 8.05, yR: 10.3, gv: 1.85, sag: 0.3, lift: 0.42, swing: 0.15 }, detail, { ...o, ridge: 0.36, horn: 0.85, wall: [u + 0.76, u + 0.76, 7.88] });
}

function build(out, detail) {
  lower(out, detail);
  middle(out, detail);
  for (const s of [-1, 1]) tower(out, (s * (TI + TO)) / 2, detail);
  nave(out, detail);
  for (const s of [-1, 1]) {
    arm(out, frame(0, CZ, 0, [s, 0]), { half: 5.2, straight: 13.3, end: 16.1, cut: 2.3, start: 4 }, detail);
    const ring = [[8.9, -2.3], [14.5, -2.3], [19.15, -7.2], [19.15, -13.6], [14.6, -18.45], [8.5, -18.45]],
      high = [[8.9, CZ + 5.2], [13.3, CZ + 5.2], [16.1, CZ + 2.3], [16.1, CZ - 2.3], [13.3, CZ - 5.2], [8.9, CZ - 5.2]];
    const turnP = (l) => l.map(([a, b]) => [s * a, b]);
    // Order so that the walls look outward.
    if (s > 0) chapels(out, ring, high, detail, [2, 2, 2, 2, 2]);
    else chapels(out, turnP(ring).reverse(), turnP(high).reverse(), detail, [2, 2, 2, 2, 2]);
  }
  arm(out, frame(0, 0, 0, [0, -1]), { half: 5.6, straight: 27.3, end: 30.8, cut: 2.5, start: 16 }, detail);
  chapels(out, [[8.5, -18.45], [8.5, -28.6], [3.05, -33.85], [-3.05, -33.85], [-8.5, -28.6], [-8.5, -18.45]], [[5.6, -18.45], [5.6, -27.3], [2.5, -30.8], [-2.5, -30.8], [-5.6, -27.3], [-5.6, -18.45]], detail, [3, 2, 2, 2, 3]);
  // The strip of low roof between the choir's chapels and the end wall of the nave.
  for (const s of [-1, 1]) {
    const [A, B, C, D] = [[5.6, 7.6, -18.45], [8.5, 6.1, -18.45], [8.65, 6.65, -17.4], [5.6, 7.6, -17.4]].map(([x, y, z]) => [s * x, y, z]);
    if (s > 0) quad(out, 'slates', O, D, C, B, A, SLATE);
    else quad(out, 'slates', O, A, B, C, D, SLATE);
  }
  eastAisle(out, detail);
  pavilion(out, -13.6, 36.55, detail);
  pavilion(out, 11.95, 36.2, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'stone', 'roof', 'slates', 'trim', 'paint', 'window'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
