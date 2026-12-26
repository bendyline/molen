/**
 * Azuri Towers, Lagos, measured from an open photograph that was solved against the three mapped
 * tower outlines: the 146 m balcony tower on the north-east outline, the residential tower with
 * small windows on the south outline, the blue glass tower on the west outline, and the white
 * podium that joins them.
 *
 * Everything is laid out in metres east and north of the anchor and turned into the bundle frame.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.8, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'windows, balcony glass and glass walls',
    roughness: 0.3,
    metallic: 0.12,
  },
};
const cream = rgb('e9e3d3'),
  creamShade = rgb('d3ccbc'),
  white = rgb('ebebe6'),
  whiteShade = rgb('cfcfca'),
  clay = rgb('d98360'),
  clayDark = rgb('b87556'),
  stone = rgb('c9c0b0'),
  slate = rgb('7b7b80'),
  brown = rgb('8a7268'),
  beige = rgb('c6b3a4'),
  rail = rgb('b7d8cc'),
  dark = rgb('3c4448'),
  opening = rgb('4b5054'),
  deckTone = rgb('a59a8a'),
  roofTone = rgb('a9a69e'),
  water = rgb('5a9aa0'),
  grid = rgb('3a5270'),
  gridLight = rgb('8facc4'),
  clayMixed = rgb('96685a'),
  mixed = rgb('9a9d9a'); // windows and wall between them, seen from afar
const panes = ['545f65', '636f74', '4a555b', '6f7b80'].map((c) => rgb(c));
const blues = ['4d6d90', '547699', '476688', '5a7da0'].map((c) => rgb(c));

const HEADING = 0.4505931309,
  C = Math.cos(HEADING),
  S = Math.sin(HEADING);
const at = ([e, n], y) => [e * C + n * S, y, e * S - n * C];

/** A wall from its left to its right end as seen from outside: u along, d in front of it. */
function wall(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const plan = (u, d) => [a[0] + t[0] * u + t[1] * d, a[1] + t[1] * u - t[0] * d];
  return { l, plan, P: (u, y, d = 0) => at(plan(u, d), y) };
}
const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** A closed bar in front of a wall. */
function bar(out, slot, F, u0, u1, y0, y1, d0, d1, color, { top = color, under = true, ends = true } = {}) {
  const { P } = F;
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, P(u0, y1, d1), P(u1, y1, d1), P(u1, y1, d0), P(u0, y1, d0), top);
  if (under) quad4(out, slot, P(u0, y0, d0), P(u1, y0, d0), P(u1, y0, d1), P(u0, y0, d1), color);
  if (ends) {
    quad4(out, slot, P(u0, y0, d0), P(u0, y0, d1), P(u0, y1, d1), P(u0, y1, d0), color);
    quad4(out, slot, P(u1, y0, d1), P(u1, y0, d0), P(u1, y1, d0), P(u1, y1, d1), color);
  }
}
/** Outline corners run north-east, north-west, south-west, south-east; walls come in that order. */
const wallsOf = (ring) => ring.map((p, i) => wall(p, ring[(i + 1) % ring.length]));
function inset(ring, d) {
  const F = wallsOf(ring);
  return ring.map((p, i) => {
    const a = F[(i + ring.length - 1) % ring.length],
      b = F[i];
    // Corner of the two walls moved in by d.
    const p0 = a.plan(0, -d),
      p1 = a.plan(a.l, -d),
      q0 = b.plan(0, -d),
      q1 = b.plan(b.l, -d);
    const r = [p1[0] - p0[0], p1[1] - p0[1]],
      s = [q1[0] - q0[0], q1[1] - q0[1]];
    const k = ((q0[0] - p0[0]) * s[1] - (q0[1] - p0[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]);
    return [p0[0] + r[0] * k, p0[1] + r[1] * k];
  });
}
function block(out, slot, ring, y0, y1, color, { top = roofTone, topSlot = 'roof', under = null } = {}) {
  const f = (c, i) => (Array.isArray(c[0]) ? c[i] : c);
  for (const [i, F] of wallsOf(ring).entries())
    flat(out, Array.isArray(slot) ? slot[i] : slot, F, 0, F.l, y0, y1, 0, f(color, i));
  if (top) fan(out, topSlot, ring.map((p) => at(p, y1)), top);
  if (under) fan(out, 'wall', [...ring].reverse().map((p) => at(p, y0)), under);
}

const GROUND = -1.2,
  DECK = 21.6;
/** The mapped outlines, OpenStreetMap ways 743462616, 743462618 and 743462617. */
const NORTH = [[58.3, 36.3], [20.4, 35.9], [20.7, 4.8], [58.5, 5.2]],
  SOUTH = [[37.7, -45.6], [3.2, -46.8], [4.2, -73], [38.7, -71.8]],
  WEST = [[-27.1, 15.5], [-41.4, -14.1], [-8.7, -29.6], [5.6, 0]];
/** Podium rim, clockwise seen from the ground plan's outside like the towers. */
const PODIUM = [[57.6, 40.5], [-20, 40.5], [-31, 19], [-45, -15], [2, -76], [57.6, -76]],
  NORTH_FRONT = [[59.5, 40.5], [-20, 40.5]],
  EAST_FRONT = [[59.5, -76], [59.5, 5]];

/* The balcony tower. ------------------------------------------------------------------------- */
const FLOORS = [
  ...Array.from({ length: 21 }, (_, i) => 25.5 + 4.2286 * i),
  114.3, 118.9, 123.4, 128, 133,
];
const TERRACE = 138.1,
  UPPER = 21,
  BALCONY = 1.5;

function balconyTower(out, level) {
  const [ne, nw, sw, se] = NORTH;
  // The balconies fill the outline on both long sides, so the walls stand back by their depth.
  const slim = (p, q) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [p[0] + ((q[0] - p[0]) / l) * BALCONY, p[1] + ((q[1] - p[1]) / l) * BALCONY];
  };
  const body = [slim(ne, se), slim(nw, sw), slim(sw, nw), slim(se, ne)];
  // On the south side the end walls run on to the outline and close the balconies in.
  const F = [wall(body[0], body[1]), wall(body[1], sw), wall(body[2], body[3]), wall(se, body[0])];
  const bottom = 24;
  // Long sides: a glazed wall behind the balconies. Short sides: cream walls down to the ground.
  flat(out, 'glass', F[0], 0, F[0].l, bottom, TERRACE, 0, panes[1]);
  flat(out, 'glass', F[2], 0, F[2].l, bottom, TERRACE, 0, panes[1]);
  for (const i of [1, 3]) flat(out, 'wall', F[i], 0, F[i].l, GROUND, TERRACE, 0, cream);
  for (const i of [0, 2]) flat(out, 'wall', F[i], 0, F[i].l, GROUND, bottom, 0, cream);
  fan(out, 'roof', body.map((p) => at(p, TERRACE)), roofTone);
  const CHEEK = 0.8,
    B = F[2];
  for (const [u, side] of [[0, 1], [B.l, -1]]) {
    const inner = u + side * CHEEK;
    flat(out, 'wall', B, Math.min(u, inner), Math.max(u, inner), GROUND, TERRACE, BALCONY, cream);
    const [d0, d1] = side > 0 ? [BALCONY, 0] : [0, BALCONY];
    quad4(out, 'wall', B.P(inner, bottom, d0), B.P(inner, bottom, d1), B.P(inner, TERRACE, d1), B.P(inner, TERRACE, d0), cream);
  }
  balconySide(out, F[0], level, true);
  balconySide(out, F[2], level, false);
  for (const i of [1, 3]) shortSide(out, F[i], level, i === 3);
  // Roof storey: dark glass set back under a deep white slab.
  const loggia = inset(NORTH, 3),
    glassTop = 143.3;
  block(out, 'glass', loggia, TERRACE, glassTop, dark, { top: null });
  if (level > 0)
    for (const G of wallsOf(loggia))
      for (let k = 0, n = Math.round(G.l / 6); k <= n; k++) {
        const u = 0.3 + ((G.l - 0.6) * k) / n;
        if (level > 1) bar(out, 'wall', G, u - 0.3, u + 0.3, TERRACE, glassTop, 0, 0.35, cream, { under: false });
        else flat(out, 'wall', G, u - 0.3, u + 0.3, TERRACE, glassTop, 0.12, cream);
      }
  block(out, 'wall', inset(NORTH, 0.2), glassTop, 146, cream, { under: creamShade });
}

function balconySide(out, F, level, wrap) {
  const L = F.l;
  // Cream wall in the middle with small windows and one strong post.
  const mid = [0.41 * L, 0.6 * L],
    split = FLOORS[UPPER] - 0.35;
  flat(out, 'wall', F, mid[0], mid[1], 24, split, 0.12, creamShade);
  if (level > 0)
    for (const f of [0, 0.243, 0.41, 0.6, 0.745, 1]) {
      const u = Math.min(L - 0.4, Math.max(0.4, f * L)),
        y1 = TERRACE;
      if (level > 1) bar(out, 'wall', F, u - 0.4, u + 0.4, 24, y1, 0, 0.42, cream, { under: false });
      else flat(out, 'wall', F, u - 0.4, u + 0.4, 24, y1, 0.3, cream);
    }
  if (level > 1) bar(out, 'wall', F, 0.497 * L - 0.55, 0.497 * L + 0.55, 24, split, 0, 0.9, white, { under: false });
  else flat(out, 'wall', F, 0.497 * L - 0.55, 0.497 * L + 0.55, 24, split, 0.5, white);
  if (level > 0)
    for (const [i, y] of FLOORS.entries()) {
      if (i >= UPPER) continue;
      for (const f of [0.45, 0.545]) flat(out, 'glass', F, f * L - 0.75, f * L + 0.75, y + 0.5, y + 2.7, 0.2, dark);
    }
  if (level > 1)
    // Panes of different tone between the posts, so that the wall does not read as one sheet.
    for (const [i, y] of FLOORS.entries())
      for (const [b, [f0, f1]] of [[0, 0.243], [0.243, 0.41], [0.6, 0.745], [0.745, 1]].entries()) {
        const n = level > 2 ? 3 : 2,
          u0 = f0 * L + 0.55,
          w = (f1 - f0) * L - 1.1;
        for (let k = 0; k < n; k++)
          flat(out, 'glass', F, u0 + (w * (k + 0.04)) / n, u0 + (w * (k + 0.96)) / n, y + 0.15, y + 3.5, 0.06,
            panes[(i * 3 + b * 2 + k + (i >> 2)) % 4]);
      }
  for (const [i, y] of [...FLOORS, TERRACE].entries()) {
    const e = wrap ? 0.02 : 0.8,
      upper = i >= UPPER;
    const spans = upper ? [[e, L - e]] : [[e, 0.4 * L], [0.61 * L, L - e]];
    // Round the northern corners the railing runs on in front of the balconies of the short sides.
    const more = wrap && upper ? 1.05 : 0;
    for (const [u0, u1] of spans) balcony(out, F, u0, u1, y, BALCONY, level, u0 - more, u1 + more);
  }
}
/** Slab and glass railing. Far levels take one closed bar for both. */
function balcony(out, F, u0, u1, y, d, level, r0 = u0, r1 = u1) {
  if (level === 0) {
    flat(out, 'glass', F, r0, r1, y - 0.35, y + 1.2, 0.6, rail);
    return;
  }
  if (level === 1) {
    bar(out, 'glass', F, r0, r1, y - 0.35, y + 1.2, 0, d, rail);
    return;
  }
  bar(out, 'wall', F, u0, u1, y - 0.38, y, 0, d, cream, { top: creamShade });
  bar(out, 'glass', F, r0, r1, y + 0.02, y + 1.22, d - 0.14, d - 0.06, rail);
  if (level > 2) {
    bar(out, 'trim', F, r0, r1, y + 1.22, y + 1.3, d - 0.17, d - 0.03, whiteShade);
    for (let k = 1, n = Math.round((u1 - u0) / 3.2); k < n; k++) {
      const u = u0 + ((u1 - u0) * k) / n;
      flat(out, 'trim', F, u - 0.05, u + 0.05, y, y + 1.22, d - 0.02, whiteShade);
    }
  }
}

function shortSide(out, F, level, portal) {
  const L = F.l,
    east = portal;
  // The west side repeats the documented east side in the mirror.
  const span = (a, b) => (east ? [a * L, b * L] : [(1 - b) * L, (1 - a) * L]);
  const put = (slot, a, b, y0, y1, d, color) => flat(out, slot, F, ...span(a, b), y0, y1, d, color);
  const foot = portal ? 25.4 : DECK;
  put('wall', 0.28, 0.72, foot, FLOORS[UPPER] - 0.4, 0.14, clay);
  put('wall', 0.42, 0.66, FLOORS[UPPER] - 0.4, 135.6, 0.14, clay);
  if (level === 0) {
    put('glass', 0.33, 0.42, foot, FLOORS[UPPER] - 1, 0.24, clayMixed);
    put('glass', 0.6, 0.72, foot, FLOORS[UPPER] - 1, 0.24, clayMixed);
  }
  // Upper floors: balconies run round the northern corner.
  put('glass', 0.67, 1, FLOORS[UPPER] - 0.38, 135.6, 0.08, panes[0]);
  for (const [i, y] of FLOORS.entries()) {
    if (level > 0) {
      put('glass', 0.33, 0.42, y + 0.9, y + 3, i < UPPER ? 0.24 : 0.08, dark);
      if (i < UPPER) put('glass', 0.6, 0.72, y + 0.7, y + 3.1, 0.24, panes[i % 2]);
      else put('glass', 0.5, 0.57, y + 0.9, y + 3, 0.24, dark);
      if (level > 1) {
        put('glass', 0.235, 0.268, y + 1, y + 2.8, 0.08, dark);
        // A light post in the middle of the paired windows, as in the photograph.
        put('trim', 0.368, 0.378, y + 0.9, y + 3, i < UPPER ? 0.3 : 0.14, beige);
        if (i < UPPER) put('trim', 0.655, 0.665, y + 0.7, y + 3.1, 0.3, beige);
      }
    }
    if (i >= UPPER) {
      const [u0, u1] = span(0.665, 1);
      // On past the wall's northern edge, to the front of the long side's balconies.
      balcony(out, F, east ? u0 : u0 - BALCONY + 0.05, east ? u1 + BALCONY - 0.05 : u1, y, 1.05, level);
    }
  }
  if (level > 1) {
    const [u0, u1] = span(0.88, 1);
    bar(out, 'wall', F, u0, u1, FLOORS[UPPER] + 1.3, 135.6, 0, 0.5, cream);
  }
  bar(out, 'wall', F, -0.05, L + 0.05, 135.6, TERRACE + 0.5, 0, 1.15, cream);
  if (!portal) return;
  // Portal: a stone frame with three tall windows over slate piers.
  const X = (x) => (x - 499) * 0.543; // photograph columns to metres along the east wall
  bar(out, 'wall', F, 0, X(549), 14.2, 25.6, 0, 0.45, stone);
  flat(out, 'wall', F, X(514), X(533), 14.2, 25.6, 0.52, clay);
  for (const [a, b] of [[503, 511], [518, 526], [533.3, 541]]) {
    flat(out, 'glass', F, X(a), X(b), 14.9, 24.1, 0.6, dark);
    if (level > 1)
      for (const y of [17.2, 19.5, 21.8]) flat(out, 'trim', F, X(a), X(b), y - 0.07, y + 0.07, 0.65, beige);
  }
  bar(out, 'wall', F, -0.3, X(550), 13, 14.2, 0, 1, white);
  flat(out, 'wall', F, 0, X(549), GROUND, 13, 0.3, slate);
  for (const [a, b] of [[505, 514.5], [520.5, 527], [534, 540]]) {
    flat(out, 'glass', F, X(a), X(b), 0.3, 12.4, 0.36, dark);
    if (level > 0) for (const y of [9.9, 6]) flat(out, 'wall', F, X(a) + 0.6, X(b) + 0.2, y, y + (y > 9 ? 1.1 : 0.4), 0.45, white);
  }
}

/* The residential tower with small windows. -------------------------------------------------- */
const RES_FLOORS = Array.from({ length: 25 }, (_, i) => 25.4 + 4.02 * i),
  RES_TOP = 126,
  RES_HIGH = 130.1;

function residentialTower(out, level) {
  const F = wallsOf(SOUTH);
  const [ne, nw, sw, se] = SOUTH;
  block(out, 'wall', SOUTH, GROUND, RES_TOP, cream);
  // The northern part stands one storey higher, with its corner at the terracotta pier.
  const part = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  block(out, 'wall', [ne, nw, part(nw, sw, 0.3), part(ne, se, 0.3)], RES_TOP, RES_HIGH, cream);
  if (level > 1) {
    const cap = [ne, nw, part(nw, sw, 0.3), part(ne, se, 0.3)];
    for (const G of wallsOf(cap)) bar(out, 'wall', G, -0.25, G.l + 0.25, RES_HIGH - 0.9, RES_HIGH + 0.15, 0, 0.25, white);
    for (const G of F) bar(out, 'wall', G, 0, G.l, RES_TOP - 0.8, RES_TOP - 0.2, 0, 0.2, white);
  }
  const strips = {
    // Short sides, from the southern to the northern corner: from the photograph.
    short: {
      clay: [[0.05, 0.29], [0.89, 1]],
      shade: [],
      small: [[0.09, 0.128], [0.16, 0.2], [0.34, 0.378], [0.52, 0.558], [0.63, 0.668]],
      large: [[0.785, 0.88]],
      groove: [0.45],
    },
    // Long sides: the northern corner is visible, the rest repeats it.
    long: {
      clay: [[0, 0.055], [0.945, 1]],
      shade: [[0.18, 0.25], [0.75, 0.82]],
      small: [[0.36, 0.39], [0.61, 0.64]],
      large: [[0.085, 0.165], [0.265, 0.32], [0.44, 0.56], [0.68, 0.735], [0.835, 0.915]],
      groove: [],
    },
  };
  for (const [i, G] of F.entries()) {
    const short = i % 2 === 1,
      s = short ? strips.short : strips.long,
      L = G.l;
    const span = (a, b) => (i === 1 ? [(1 - b) * L, (1 - a) * L] : [a * L, b * L]);
    for (const [a, b] of s.clay) flat(out, 'wall', G, ...span(a, b), DECK, RES_TOP - 0.9, 0.12, short ? clay : clayDark);
    for (const [a, b] of s.shade) flat(out, 'wall', G, ...span(a, b), DECK, RES_TOP - 0.9, 0.12, beige);
    if (level > 1)
      for (const a of s.groove) flat(out, 'wall', G, ...span(a, a + 0.012), DECK, RES_TOP - 0.9, 0.1, beige);
    if (level === 0) {
      for (const [a, b] of s.large) flat(out, 'glass', G, ...span(a, b), DECK, RES_TOP - 2, 0.1, mixed);
      if (short) for (const [k, [a, b]] of s.small.entries()) flat(out, 'glass', G, ...span(a, b), DECK, RES_TOP - 2, 0.2, k < 2 ? clayMixed : mixed);
      continue;
    }
    for (const [k, y] of RES_FLOORS.entries()) {
      for (const [a, b] of s.large) flat(out, 'glass', G, ...span(a, b), y + 0.7, y + 3.1, 0.2, panes[(k + i) % 3]);
      if (level > 1 || short)
        for (const [a, b] of s.small) flat(out, 'glass', G, ...span(a, b), y + 0.9, y + 2.9, 0.2, dark);
      if (level > 2)
        for (const [a, b] of s.large) {
          const [u0, u1] = span(a, b);
          flat(out, 'trim', G, (u0 + u1) / 2 - 0.05, (u0 + u1) / 2 + 0.05, y + 0.7, y + 3.1, 0.25, whiteShade);
          flat(out, 'wall', G, u0 - 0.15, u1 + 0.15, y + 0.5, y + 0.7, 0.25, white);
        }
    }
  }
}

/* The glass tower. --------------------------------------------------------------------------- */
const GLASS_TOP = 134.1;
function glassTower(out, level) {
  block(out, 'glass', WEST, GROUND, GLASS_TOP, blues[0], { top: null });
  const F = wallsOf(WEST);
  const floors = Array.from({ length: 26 }, (_, i) => 25.6 + 4.17 * i);
  for (const [i, G] of F.entries()) {
    if (level > 0) {
      const n = level > 1 ? 10 : 5;
      // Fields of slightly different blue, then the fine lines of floors and posts.
      for (let k = 0; k < n; k++)
        for (let r = 0; r < (level > 1 ? 13 : 5); r++) {
          const h = (GLASS_TOP - 25.6) / (level > 1 ? 13 : 5),
            tone = (k * 5 + r * 3 + i + ((k * r) >> 1)) % 4;
          if (tone) flat(out, 'glass', G, (G.l * k) / n, (G.l * (k + 1)) / n, 25.6 + h * r, 25.6 + h * (r + 1), 0.04, blues[tone]);
        }
    }
    // Bands of light panes seen on the face towards the camera.
    if (level > 0)
      for (const y of [96.6, 105.3])
        for (let k = 0, n = level > 1 ? 15 : 8; k < n; k++)
          flat(out, 'glass', G, (G.l * (k + 0.2)) / n, (G.l * (k + 0.8)) / n, y, y + 2.5, 0.08, gridLight);
    if (level > 1) {
      for (const y of floors) flat(out, 'glass', G, 0, G.l, y - 0.09, y + 0.09, 0.11, grid);
      for (let k = 1, n = level > 2 ? 26 : 13; k < n; k++)
        flat(out, 'glass', G, (G.l * k) / n - 0.05, (G.l * k) / n + 0.05, 25.6, GLASS_TOP, 0.14, grid);
    }
    // The dark line that frames one part of the north-east face.
    if (i === 3) {
      const [u0, u1] = [0.36 * G.l, 0.54 * G.l],
        w = level > 0 ? 0.3 : 0.6;
      flat(out, 'glass', G, u0, u1, 111.2, 111.2 + w, 0.18, dark);
      flat(out, 'glass', G, u1 - w, u1, DECK, 111.2, 0.18, dark);
      if (level > 0) flat(out, 'glass', G, u0, u0 + w, DECK, 111.2, 0.18, dark);
    }
  }
  // Crown: white band, set-back storey and roof slab, seen between palm leaves.
  block(out, 'wall', inset(WEST, -0.25), GLASS_TOP, 136.4, white, { under: whiteShade });
  block(out, 'wall', inset(WEST, 2.6), 136.4, 139.6, beige, { top: null });
  if (level > 0)
    for (const G of wallsOf(inset(WEST, 2.6)))
      for (let k = 0; k < 4; k++) flat(out, 'glass', G, (G.l * (k + 0.15)) / 4, (G.l * (k + 0.75)) / 4, 136.9, 139.2, 0.08, panes[k % 3]);
  block(out, 'wall', inset(WEST, 0.3), 139.6, 141.8, white, { under: whiteShade });
}

/* The podium. -------------------------------------------------------------------------------- */
const DECK_ROWS = [[15.6, 18], [11.6, 13.4], [7.2, 9.1], [0.7, 5.4]];

function podium(out, level) {
  block(out, 'wall', PODIUM, GROUND, DECK, white, { top: deckTone, topSlot: 'roof' });
  const F = wallsOf(PODIUM);
  // Two strips in front of the east wall leave the foot of the balcony tower free between them.
  block(out, 'wall', [[59.5, 40.5], [57.6, 40.5], [57.6, 34.7], [59.5, 34.7]], GROUND, 24.6, white);
  block(out, 'wall', [[59.5, 5], [57.6, 5], [57.6, -76], [59.5, -76]], GROUND, DECK, white, { top: deckTone });
  northFront(out, wall(...NORTH_FRONT), level);
  // East side: parking decks between the portal of the balcony tower and the southern block.
  const east = wall(...EAST_FRONT);
  parking(out, east, 36, east.l - 2, level);
  southBlock(out, east, level);
  // A cream storey stands back on the deck above them.
  block(out, 'wall', [[55.5, 3], [44, 3], [44, -41], [55.5, -41]], DECK, 24.8, creamShade);
  // The sides towards the road and the water behind: the same decks, assumed.
  for (const i of [1, 2, 3, 4]) parking(out, F[i], 2, F[i].l - 2, level);
  // Two pools on the deck between the towers; their shape is assumed.
  if (level > 0)
    for (const [e, n] of [[-3, -22], [24, -30]]) {
      const ring = [[e + 15, n + 8], [e, n + 8], [e, n], [e + 15, n]];
      block(out, 'base', inset(ring, -0.8), DECK - 0.1, DECK + 0.12, creamShade, { top: creamShade, topSlot: 'base' });
      fan(out, 'glass', ring.map((p) => at(p, DECK + 0.17)), water);
    }
}

function parking(out, F, u0, u1, level) {
  for (const [r, [y0, y1]] of DECK_ROWS.entries()) {
    flat(out, 'glass', F, u0, u1, y0, y1, 0.06, r === 3 ? dark : opening);
    if (level > 1 && r < 3) bar(out, 'wall', F, u0 - 0.4, u1 + 0.4, y1, y1 + 0.3, 0, 0.35, white);
  }
  if (level === 0) return;
  const n = Math.max(1, Math.round((u1 - u0) / 8));
  for (let k = 1; k < n; k++) {
    const u = u0 + ((u1 - u0) * k) / n;
    if (level > 1) bar(out, 'wall', F, u - 0.45, u + 0.45, GROUND, 18.2, 0, 0.3, white, { under: false });
    else flat(out, 'wall', F, u - 0.45, u + 0.45, GROUND, 18.2, 0.16, white);
  }
}

/** The white block at the south end of the east side, one storey higher. */
function southBlock(out, F, level) {
  const u0 = 0,
    u1 = 34;
  const ring = [F.plan(u1, 0), F.plan(u1, -20.6), F.plan(u0, -20.6), F.plan(u0, 0)];
  block(out, 'wall', ring, DECK, 25.8, white);
  flat(out, 'glass', F, 11, 20, 20.6, 23.8, 0.06, rail);
  const wins = [[2.5, 9.5], [11, 18], [24, 27], [28.5, 33]];
  for (const [r, [y0, y1]] of DECK_ROWS.entries())
    for (const [k, [a, b]] of wins.entries()) flat(out, 'glass', F, a, b, y0, y1, 0.06, r === 3 ? dark : panes[(r + k) % 4]);
  if (level > 1)
    for (let k = 1; k < 6; k++) flat(out, 'trim', F, 11 + 1.5 * k - 0.08, 11 + 1.5 * k + 0.08, 20.6, 23.8, 0.12, white);
}

/** The north front, window by window from the photograph; u runs from the east corner westwards. */
function northFront(out, F, level) {
  const E = (e) => 59.5 - e;
  const at2 = (e0, e1, n0) => [[e0, 40.5], [e1, 40.5], [e1, n0], [e0, n0]];
  // Upper storey blocks behind the front line, with raised pieces.
  block(out, 'wall', at2(57.6, 22.4, 34.4), DECK, 24.6, white);
  block(out, 'wall', at2(22.4, 16.2, 27), DECK, 26.1, white);
  block(out, 'wall', at2(16.2, 5.5, 27), DECK, 25.6, [cream, cream, cream, cream]);
  block(out, 'wall', at2(-9.6, -20, 27), DECK, 25.6, white);
  if (level > 0) {
    for (const [e0, e1] of [[56, 49.8], [37, 33.4]]) block(out, 'wall', at2(e0, e1, 36), 24.6, 26, white);
    bar(out, 'glass', F, E(5.4), E(-9.5), DECK + 0.05, DECK + 1.15, -0.3, -0.2, rail);
  }
  const rows = [[20.3, 23], [16.2, 18.9], [11.8, 14.6], [7.7, 10.6]];
  const win = (e0, e1, r, color) => {
    const [y0, y1] = rows[r];
    flat(out, 'glass', F, E(e0), E(e1), y0, y1, 0.08, color);
  };
  flat(out, 'wall', F, E(40.1), E(37.1), 6.9, 23.4, 0.1, brown);
  flat(out, 'wall', F, E(33.4), E(31.2), 6.9, 23.4, 0.1, brown);
  flat(out, 'wall', F, E(-10.8), E(-13.1), 11.4, 21.2, 0.1, brown);
  flat(out, 'wall', F, E(16.1), E(5.6), 7.2, DECK, 0.05, cream);
  const east = [[62.6, 61.9], [59, 56.8], [53.6, 52.8], [50, 47.4], [45.6, 40.5], [36, 34.5], [31.2, 29], [28.2, 24.1], [21.5, 18.1]];
  const west = [[4.7, -0.3], [-3, -5.8], [-6.9, -9.6], [-14.3, -16.7], [-17.8, -19.6]];
  for (let r = 0; r < 4; r++) {
    if (level === 0) {
      for (const [a, b] of [[59, 41], [31, 18]]) win(a, b, r, panes[3]);
      if (r) win(4.7, -9.6, r, panes[3]);
      continue;
    }
    for (const [k, [a, b]] of east.entries()) if (a < 59.5) win(a, b, r, panes[(k + r) % 4]);
    win(15.4, 13.1, r, panes[0]);
    win(9.7, 7.4, r, panes[2]);
    if (r) for (const [k, [a, b]] of west.entries()) win(a, b, r, r === 3 && k < 3 ? rail : panes[(k + r) % 4]);
  }
  // White floor bands and posts stand in front of the glass.
  if (level > 1) {
    for (const y of [19.6, 15.4, 11.2]) {
      bar(out, 'wall', F, E(59.4), E(40.4), y - 0.45, y + 0.35, 0, 0.75, white);
      bar(out, 'wall', F, E(31), E(17), y - 0.45, y + 0.35, 0, 0.75, white);
      bar(out, 'wall', F, E(5.2), E(-10.4), y - 0.45, y + 0.35, 0, 0.5, white);
    }
    for (const e of [46.5, 41, 28.6, 23, 16.9, 5.1, -1.6]) bar(out, 'wall', F, E(e) - 0.35, E(e) + 0.35, 6.9, e < 6 ? DECK : 24.4, 0, 0.6, white, { under: false });
    for (const e of [54.6, 51.5]) bar(out, 'wall', F, E(e) - 0.7, E(e) + 0.7, 6.9, 24.4, 0, 0.5, cream, { under: false });
    if (level > 2)
      for (const [e0, e1] of [[59, 41], [31, 17.5]])
        for (const y of [20.2, 15.9, 11.7]) bar(out, 'glass', F, E(e0), E(e1), y, y + 0.9, 0.62, 0.68, rail, { under: false });
  }
  // Ground floor: shop windows behind white posts under a projecting band.
  flat(out, 'glass', F, 0.6, F.l - 0.6, 0.4, 5.9, 0.06, dark);
  bar(out, 'wall', F, -0.6, F.l, 5.9, 7.2, 0, level > 0 ? 1.1 : 0.3, white);
  if (level > 0)
    for (let k = 0, n = 13; k <= n; k++) {
      const u = 0.5 + ((F.l - 1) * k) / n;
      if (level > 1) bar(out, 'wall', F, u - 0.4, u + 0.4, GROUND, 5.9, 0, 0.9, white, { under: false });
      else flat(out, 'wall', F, u - 0.4, u + 0.4, GROUND, 5.9, 0.6, white);
    }
}

function azuri(out, level) {
  podium(out, level);
  balconyTower(out, level);
  residentialTower(out, level);
  glassTower(out, level);
}
const open = { grade: 0 };
export const buildModel = outward((out) => azuri(out, 3), { ...open, maxTriangles: 40000 });
export const buildStreet = outward((out) => azuri(out, 2), { ...open, maxTriangles: 16000 });
export const buildDistrict = outward((out) => azuri(out, 1), { ...open, maxTriangles: 4000 });
export const buildSkyline = outward((out) => azuri(out, 0), { ...open, maxTriangles: 1000 });
