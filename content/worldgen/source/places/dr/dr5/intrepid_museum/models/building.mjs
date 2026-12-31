/**
 * The Intrepid Museum, New York: the aircraft carrier USS Intrepid (CV-11, 1943) moored at Pier 86 on the Hudson,
 * as she stands after her rebuilding of 1957: closed "hurricane" bow with two bridle arms, angled flight deck with a
 * deck-edge lift, island to starboard with its two bridges, stack, pole mast and radars. On the deck stand the white
 * pavilion of the space shuttle Enterprise, a second white tent and the museum's aircraft, simplified: seven jets
 * and four helicopters to port, eight aircraft along the starboard side of the bow, the black A-12 across from them.
 *
 * Frame (footprint.json): +X towards the bow (east-south-east, at the avenue), +Z to starboard, Y = 0 the water line.
 * The hull is lofted from water lines (tables of half-breadths); `mid(x)` is her centre line, which the map lays half
 * a degree off the frame. Outlines of deck, island, tents and every aircraft follow the map, heights the photographs.
 * Across the pier lies the submarine USS Growler (SSG-577), with her two missile hangars in the bow and a Regulus on
 * its launcher, and at the pier's end stands the Concorde G-BOAD; both follow the map in place and plan.
 * The pier itself, its stair towers and the visitor building are the World's own.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade, fan, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// The World's sun warms and the shared graphs darken: the grays below are set by their look there.
export const surfaces = {
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.85, metallic: 0.04 },
  sheet: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55, metallic: 0.05 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.15, metallic: 0.2 },
};

const pick = (detail, ...values) => values[detail];

/** A flat rectangle on a wall, d meters in front of it. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An opening's outline from its left foot over the head to its right foot, as [u, y]. `rise` is the
 * height of the curved head: half the width for a round arch, less for a segmental one, 0 for none. */
function outline({ u, half, low, high, rise = 0 }, steps) {
  if (rise <= 0) return [[u - half, low], [u - half, high], [u + half, high], [u + half, low]];
  const spring = high - rise;
  const R = (half * half + rise * rise) / (2 * rise);
  const open = Math.atan2(half, R - rise);
  const head = [];
  for (let i = 0; i <= steps * 2; i++) {
    const a = -open + (i / (steps * 2)) * 2 * open;
    head.push([u + R * Math.sin(a), spring + rise - R + R * Math.cos(a)]);
  }
  head[0] = [u - half, spring];
  head[steps * 2] = [u + half, spring];
  return spring - low < 1e-3 ? head : [[u - half, low], ...head, [u + half, low]];
}

/** An outline filled in: glass, a door, louvres. */
const pane = (out, slot, F, points, d, color) =>
  fan(out, slot, points.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** The sides of an opening between two outlines: front at dA, back at dB, seen from inside it. */
function reveal(out, slot, F, a, b, dA, dB, color, closed = false) {
  const n = a.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const j = (i + 1) % n;
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[j], dB), F.P(...a[j], dA), color);
  }
}

/** A wall u0..u1, y0..y1 with openings cut through it (ordered along u, none above another), each
 * with its sides and a pane `depth` behind the wall. */
function pierced(out, slot, F, [u0, u1], [y0, y1], holes, color, { d = 0, steps = 4, depth = 0.25, glass = 'glass', tint, sides = slot, sideColor = color } = {}) {
  let at = u0;
  for (const hole of holes) {
    const o = outline(hole, steps);
    const left = hole.u - hole.half,
      right = hole.u + hole.half;
    if (left > at + 0.002) flat(out, slot, F, at, left, y0, y1, d, color);
    if (hole.low > y0 + 0.002) flat(out, slot, F, left, right, y0, hole.low, d, color);
    for (let i = 0; i + 1 < o.length; i++) {
      if (o[i + 1][0] - o[i][0] < 1e-4) continue; // a jamb
      if (y1 - Math.max(o[i][1], o[i + 1][1]) < 0.002 && Math.abs(o[i][1] - o[i + 1][1]) < 0.002) continue;
      quad4(out, slot, F.P(...o[i], d), F.P(...o[i + 1], d), F.P(o[i + 1][0], y1, d), F.P(o[i][0], y1, d), color);
    }
    const back = d - (hole.depth ?? depth);
    const inner = hole.inner ? outline({ ...hole, ...hole.inner }, steps) : o;
    if (!hole.bare) reveal(out, sides, F, o, inner, d, back, sideColor, true);
    if (!hole.open) pane(out, hole.slot ?? glass, F, inner, back, hole.tint ?? tint);
    at = right;
  }
  if (u1 > at + 0.002) flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** The four walls of a rectangle in plan: front (+Z), right (+X), back, left, each u = 0 at its left end. */
const sides = (x0, z0, x1, z1) => [
  wallFace([x0, z1], [x1, z1]),
  wallFace([x1, z1], [x1, z0]),
  wallFace([x1, z0], [x0, z0]),
  wallFace([x0, z0], [x0, z1]),
];

/** A raw level wrapped for the World: outward faces, then no two materials on one plane. */
const grown = (draw, maxTriangles, over, options = {}) =>
  layered(outward(draw, { maxTriangles, ...options }), { over });


const HULL = rgb('a7b3b9'),
  HULL_SHADE = rgb('909ca3'),
  BOOT = rgb('2a2c2f'),
  RED_LEAD = rgb('5b3a36'),
  ISLAND = rgb('adb8be'),
  ISLAND_DARK = rgb('86929a'),
  OPEN = rgb('2b2f32'),
  MAST = rgb('303336'),
  DECK_GREY = rgb('b1b5bb'),
  DECK_PATCH = rgb('a4a9af'),
  EDGE = rgb('c0c6c9'),
  RAIL = rgb('9aa1a3'),
  TENT = rgb('eeefed'),
  TENT_SHADE = rgb('dfe1e1'),
  TENT_BAND = rgb('b9bfc3'),
  CAMOUFLAGE = rgb('69757d'),
  BEIGE = rgb('b9b1a6'),
  GLASS = rgb('35414a'),
  WHITE = rgb('dcdddb'),
  GREY = rgb('a3a9ac'),
  PALE = rgb('c3c8ca'),
  BLACK = rgb('26282b'),
  NAVY = rgb('2f3d5a'),
  BLUE = rgb('6f8ca8'),
  GREEN = rgb('566048'),
  OLIVE = rgb('5d6150'),
  SAND = rgb('b09b7b'),
  RED = rgb('a0453f'),
  YELLOW = rgb('c2a03c'),
  TYRE = rgb('2e2f30');

export const DECK = 17, // flight deck over the water
  HANGAR = 8.2, // hangar deck
  GALLERY = 14; // underside of the gallery deck

// ---------------------------------------------------------------- small vocabulary
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (points) => [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / points.length);
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** A convex polygon turned so that it faces `want`, cut into triangles (a slightly bent one keeps its own normals). */
function face(out, slot, points, want, color) {
  let n = [0, 0, 0];
  for (let i = 1; i + 1 < points.length; i++) n = n.map((v, k) => v + cross(sub(points[i], points[0]), sub(points[i + 1], points[0]))[k]);
  const p = dot(n, want) < 0 ? points.toReversed() : points;
  for (let i = 1; i + 1 < p.length; i++) if (Math.hypot(...cross(sub(p[i], p[0]), sub(p[i + 1], p[0]))) > 1e-5) tri(out, slot, p[0], p[i], p[i + 1], color);
}
/** Rings of equal length joined into a convex tube, its faces turned away from its axis. A function gives each side its color (-1 = the ends). */
function tube(out, slot, rings, color, { a = true, b = true } = {}) {
  const tint = typeof color === 'function' ? color : () => color;
  for (let j = 0; j + 1 < rings.length; j++) {
    const c = mean([...rings[j], ...rings[j + 1]]),
      axis = sub(mean(rings[j + 1]), mean(rings[j])),
      l = dot(axis, axis) || 1;
    rings[j].forEach((_, i) => {
      const k = (i + 1) % rings[j].length,
        q = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      const w = sub(mean(q), c),
        t = dot(w, axis) / l;
      face(out, slot, q, w.map((v, m) => v - axis[m] * t), tint(i));
    });
  }
  const along = sub(mean(rings.at(-1)), mean(rings[0]));
  if (a) face(out, slot, rings[0], along.map((v) => -v), tint(-1));
  if (b) face(out, slot, rings.at(-1), along, tint(-1));
}
/** A straight bar of square section between two points; its ends stay open unless asked for. */
function rod(out, slot, p, q, w, color, { h = w, caps = false } = {}) {
  const axis = sub(q, p),
    l = Math.hypot(...axis),
    e = axis.map((v) => v / l);
  let u = Math.abs(e[1]) > 0.95 ? [1, 0, 0] : cross(e, [0, 1, 0]);
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = cross(u, e);
  const ring = (c) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => c.map((x, i) => x + (u[i] * s * w) / 2 + (v[i] * t * h) / 2));
  tube(out, slot, [ring(p), ring(q)], color, { a: caps, b: caps });
}
const circle = (x, y, z, r, n, turn = 0.5) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(((i + turn) / n) * 2 * Math.PI), y, z + r * Math.sin(((i + turn) / n) * 2 * Math.PI)]);
const box = (out, slot, x0, x1, y0, y1, z0, z1, color, bottom = true) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });

// ---------------------------------------------------------------- hull
const mid = (x) => -0.0075 * x;
/** Value of a table of [x, value] at x: a curve through its points that never overshoots them. */
function table(t, x) {
  if (x <= t[0][0]) return t[0][1];
  let i = 1;
  while (i < t.length && x > t[i][0]) i++;
  if (i === t.length) return t.at(-1)[1];
  const slope = (k) => (t[k][1] - t[k - 1][1]) / (t[k][0] - t[k - 1][0]);
  const tangent = (k) => {
    if (k === 0) return slope(1);
    if (k === t.length - 1) return slope(k);
    const [p, q] = [slope(k), slope(k + 1)];
    return p * q <= 0 ? 0 : (2 * p * q) / (p + q);
  };
  const h = t[i][0] - t[i - 1][0],
    k = (x - t[i - 1][0]) / h;
  return t[i - 1][1] * (1 + 2 * k) * (1 - k) ** 2 + h * tangent(i - 1) * k * (1 - k) ** 2 + t[i][1] * k ** 2 * (3 - 2 * k) + h * tangent(i) * k ** 2 * (k - 1);
}
const BREAK = 62; // forward of here the hull's plating runs up to the flight deck
/** Water lines: height, and half-breadths from the stern to the stem. */
const LOWER = [
  { y: -3, t: [[-126, 0], [-124.5, 2], [-118, 5], [-107, 8.6], [-92, 12], [-75, 14], [30, 14], [50, 12.9], [62, 11.4], [76, 8.8], [88, 6.2], [100, 3.7], [111, 1.6], [120.4, 0]] },
  { y: 0, t: [[-129, 0], [-127.5, 2.6], [-121, 5.8], [-110, 9.6], [-94, 12.9], [-77, 14.2], [35, 14.2], [52, 13.4], [62, 12.2], [76, 9.9], [88, 7.4], [100, 4.7], [111, 2.3], [121, 0]] },
  { y: 2.1, t: [[-131.5, 0], [-130, 3.6], [-124, 7], [-112, 10.6], [-96, 13.4], [-78, 14.3], [38, 14.3], [54, 13.7], [62, 12.8], [76, 10.8], [88, 8.4], [100, 5.6], [111, 2.8], [121.6, 0]] },
  { y: HANGAR, t: [[-136, 0], [-135, 5], [-131, 9], [-120, 12.2], [-101, 14.2], [-80, 14.7], [48, 14.7], [62, 14.3], [76, 13], [88, 11], [100, 8.4], [111, 5.2], [119, 2.3], [124.2, 0]] },
];
const UPPER = [
  LOWER[3],
  { y: 12.9, t: [[62, 14.9], [84, 14.6], [98, 13.4], [110, 11.1], [119, 7.8], [125, 3.9], [128, 0]] },
  { y: 14.6, t: [[62, 15.4], [100, 15.2], [114, 14.6], [122, 13], [127.5, 10], [130.6, 5], [131.1, 0]] },
  { y: 16.6, t: [[62, 16], [110, 16.2], [123, 16], [127.5, 14.6], [130, 11.8], [131.2, 7], [131.5, 0]] },
];
const BODY = [0, 0.004, 0.012, 0.03, 0.06, 0.1, 0.15, 0.21, 0.28, 0.45, 0.65, 0.84, 0.93, 1],
  FORE = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.59, 0.67, 0.74, 0.8, 0.85, 0.89, 0.925, 0.955, 0.98, 1];
const nodes = (list, detail) => pick(detail, list === BODY ? [0, 0.03, 0.28, 1] : [0, 0.4, 0.8, 1], list.filter((_, i) => i % 3 === 0 || i === list.length - 1), list.filter((_, i) => i % 2 === 0 || i === list.length - 1), list);
const LEVELS = [...LOWER, ...UPPER.slice(1)];
/** Heights of the rows of plating, from the bottom to the hangar deck and on to the flight deck. */
const ROWS = (d) => [pick(d, [-3, 2.1, HANGAR], [-3, 0, 2.1, HANGAR], [-3, 0, 2.1, 5, HANGAR], [-3, 0, 2.1, 4, 6, HANGAR]), pick(d, [HANGAR, 14.6, 16.6], [HANGAR, 12.9, 14.6, 16.6], [HANGAR, 10.6, 12.9, 14.6, 16.6], [HANGAR, 9.8, 11.4, 12.9, 13.8, 14.6, 15.6, 16.6])];
/** A point of the plating at height y, a share k of the way from BREAK to the stem (or, abaft, from the stern to BREAK). */
function shell(k, y, side, abaft = false) {
  const set = abaft ? LOWER : LEVELS;
  const at = (l) => (abaft ? l.t[0][0] + (BREAK - l.t[0][0]) * k : BREAK + (l.t.at(-1)[0] - BREAK) * k);
  const x = table(set.map((l) => [l.y, at(l)]), y);
  return [x, y, mid(x) + side * table(set.map((l) => [l.y, table(l.t, at(l))]), y)];
}
const bodyLine = (y, side, d) => nodes(BODY, d).map((k) => shell(k, y, side, true));
const foreLine = (y, side, d) => nodes(FORE, d).map((k) => shell(k, y, side));
function skin(out, slot, low, high, side, color) {
  for (let i = 0; i + 1 < low.length; i++) {
    const q = [low[i], low[i + 1], high[i + 1], high[i]];
    for (const t of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
      const p = side > 0 ? t : t.toReversed();
      if (Math.hypot(...cross(sub(p[1], p[0]), sub(p[2], p[0]))) > 1e-4) tri(out, slot, ...p, color);
    }
  }
}
/** The dark panels of the wartime pattern left on the after part of the starboard side, leaning forward. */
function camouflage(out, d) {
  if (d < 1) return;
  const at = (x, y) => {
    let [a, b] = [0, 1];
    for (let i = 0; i < 24; i++) {
      const m = (a + b) / 2;
      if (shell(m, y, 1, true)[0] < x) a = m;
      else b = m;
    }
    const p = shell(a, y, 1, true);
    return [p[0], y, p[2] + 0.09];
  };
  const rows = pick(d, [2.2, 8.1], [2.2, 8.1], [2.2, 5, 8.1], [2.2, 4, 6, 8.1]);
  for (const [x0, x1, lean, w] of [[-113, -101, 5, 1.1], [-92, -78, 9, 0.8], [-62, -50, 11, 0.9], [-36, -21, 8, 0.7], [-6, 3, 6, 1.4]])
    for (let j = 0; j + 1 < rows.length; j++) {
      const f = (x, y, wide) => x + (lean * (y - 2.2)) / 5.9 + wide * (y - 2.2) * (w - 1);
      const cut = pick(d, 1, 1, 2, 3);
      for (let i = 0; i < cut; i++) {
        const side = (y, k) => at(f(x0, y, 0) + ((f(x1, y, 1) - f(x0, y, 0)) * k) / cut, y);
        face(out, 'steel', [side(rows[j], i), side(rows[j], i + 1), side(rows[j + 1], i + 1), side(rows[j + 1], i)], [0, 0.1, 1], CAMOUFLAGE);
      }
    }
}
function hull(out, d) {
  const [under, over] = ROWS(d);
  const whole = (y, side) => [...bodyLine(y, side, d), ...foreLine(y, side, d).slice(1)];
  for (const side of [1, -1]) {
    for (let j = 0; j + 1 < under.length; j++) skin(out, 'steel', whole(under[j], side), whole(under[j + 1], side), side, under[j + 1] > 2.2 ? HULL : under[j] < 0 && d > 0 ? RED_LEAD : BOOT);
    for (let j = 0; j + 1 < over.length; j++) skin(out, 'steel', foreLine(over[j], side, d), foreLine(over[j + 1], side, d), side, HULL);
    // the plating's after end, beside the open gallery
    const edge = over.map((y) => shell(0, y, side));
    face(out, 'steel', [...edge, [BREAK, 16.6, side * 12.4], [BREAK, HANGAR, side * 12.4]], [-1, 0, 0], HULL_SHADE);
  }
  for (const [draw, y, up, color] of [[whole, -3, -1, RED_LEAD], [(h, side) => bodyLine(h, side, d), HANGAR, 1, ISLAND_DARK]]) {
    const [s, p] = [1, -1].map((side) => draw(y, side));
    for (let i = 0; i + 1 < s.length; i++) face(out, 'steel', [s[i], s[i + 1], p[i + 1], p[i]], [0, up, 0], color);
  }
}

// ---------------------------------------------------------------- flight deck, gallery, hangar
const bowRing = (side, d) => foreLine(16.6, side, d).map((p) => [p[0], p[2]]);
export const deckRing = (d) => [[-129.9, 13.5], [-128, 14.1], [BREAK - 0.1, 14.1], ...bowRing(1, d), ...bowRing(-1, d).reverse().slice(1), [24.2, -19], [22, -31], [4, -31], [-3.7, -32.5], [-23.9, -31.3], [-79.9, -23.9], [-134.6, -14.2]];
function decks(out, d) {
  extrude(out, 'steel', deckRing(d), 16.4, DECK, EDGE, { top: true, bottom: true, topSlot: 'sheet', topColor: DECK_GREY });
  // the round-down at the stern
  const [i0, i1, e0, e1] = [[-134.6, -14.2], [-129.9, 13.5], [-138.7, -13.5], [-134, 14.2]];
  const P = (p, y) => [p[0], y, p[1]];
  face(out, 'steel', [P(i0, DECK), P(i1, DECK), P(e1, 15.7), P(e0, 15.7)], [0, 1, 0], EDGE);
  face(out, 'steel', [P(e0, 15.7), P(e1, 15.7), P(e1, 15), P(e0, 15)], [-1, 0, 0], EDGE);
  face(out, 'steel', [P(e0, 15), P(e1, 15), P(i1, 16.4), P(i0, 16.4)], [0, -1, 0], HULL_SHADE);
  for (const [i, e, z] of [[i0, e0, -1], [i1, e1, 1]]) face(out, 'steel', [P(i, DECK), P(e, 15.7), P(e, 15), P(i, 16.4)], [0, 0, z], EDGE);
  // gallery deck under it
  extrude(out, 'steel', [[-127.5, 12.8], [BREAK - 0.05, 12.8], [BREAK - 0.05, -16.4], [25.6, -17.8], [5.5, -18], [5.5, -29.8], [-3.7, -31], [-23.9, -29.8], [-79.9, -22.4], [-131.5, -12.8]], GALLERY, 16.4, HULL_SHADE, { top: false, bottom: true });
  // the port side flares out from the hull to carry the angled deck
  const xs = pick(d, [-120, 5.5], [-120, -79.9, -23.9, 5.5], [-120, -79.9, -50, -23.9, -3.7, 5.5], [-120, -79.9, -50, -23.9, -3.7, 5.5]);
  const portEdge = [[-131.5, -12.8], [-79.9, -22.4], [-23.9, -29.8], [-3.7, -31], [5.5, -29.8]];
  const low = xs.map((x) => [x, HANGAR, mid(x) - table(LOWER[3].t, x)]),
    high = xs.map((x) => [x, GALLERY, table(portEdge, x)]);
  skin(out, 'steel', low, high, -1, HULL);
  face(out, 'steel', [low.at(-1), high.at(-1), [5.5, GALLERY, -12.6], [5.5, HANGAR, -12.6]], [1, 0, 0], HULL_SHADE);
  // hangar
  const holes = (list) => (d > 0 ? list : []).map(([u, half, high2 = 13.4]) => ({ u, half, low: HANGAR + 0.05, high: high2 }));
  const wall = (F, length, list) => pierced(out, 'steel', F, [0, length], [HANGAR, GALLERY], holes(list), HULL_SHADE, { depth: 1.6, glass: 'steel', tint: OPEN, sideColor: OPEN });
  wall(wallFace([-120, 12.4], [BREAK, 12.4]), 182, [[20, 5], [49.5, 7.6], [85, 6.5], [158, 7], [174, 6.6]]);
  wall(wallFace([BREAK, -12.4], [-120, -12.4]), 182, [[10, 6.5], [27, 6.5], [46, 8]]);
  wall(wallFace([-120, -12.4], [-120, 12.4]), 24.8, [[12.4, 9.5]]);
  if (d < 1) return;
  for (const [x, z] of [[-132.4, -11.2], [-129.4, 11.4], [-126, -12.2], [-124.5, 12]]) box(out, 'steel', x - 0.35, x + 0.35, HANGAR, 16.4, z - 0.35, z + 0.35, HULL_SHADE, false);
  // round gun tubs over the stern
  for (const [x, z] of [[-135.8, -5.6], [-134.8, 4.6]]) {
    const n = pick(d, 6, 8, 10, 14);
    tube(out, 'steel', [circle(x, 5.4, z, 1.2, n), circle(x, 7.6, z, 3.1, n), circle(x, 9.2, z, 3.1, n)], HULL);
  }
  // lift at the front of the angled deck: lattice under its plate
  for (const x of [8.5, 19.5]) {
    rod(out, 'steel', [x, 16.2, -30], [x, 16.2, -18], 0.5, HULL_SHADE, { caps: true });
    rod(out, 'steel', [x, 16, -29.6], [x, 9, -14.6], 0.45, HULL_SHADE);
    if (d > 1) for (const [a, b] of [[-26, 14.3], [-21.5, 12.2]]) rod(out, 'steel', [x, 16, a], [x, b, a], 0.25, HULL_SHADE);
  }
  if (d > 1) for (const [z, y] of [[-26, 14.3], [-21.5, 12.2]]) rod(out, 'steel', [8.5, y, z], [19.5, y, z], 0.3, HULL_SHADE);
  // lines of the angled deck: white at its sides, yellow down the middle
  if (d > 1)
    for (const [a, b, w, color] of [[[-58, -2.6], [21, -13.2], 0.5, WHITE], [[-74, -12.6], [14, -23.4], 0.4, YELLOW], [[-76, -21.4], [2, -30], 0.5, WHITE], [[64, -9], [127, -9], 0.4, WHITE], [[64, 9], [127, 9], 0.4, WHITE]])
      face(out, 'paint', [[a[0], DECK + 0.05, a[1] - w / 2], [b[0], DECK + 0.05, b[1] - w / 2], [b[0], DECK + 0.05, b[1] + w / 2], [a[0], DECK + 0.05, a[1] + w / 2]], [0, 1, 0], color);
  // slightly darker plates in the flight deck
  if (d > 1) for (const [x0, x1, z0, z1] of [[-60, -52.5, -8, 11], [54, 69, -9.6, 0.4], [6, 21, -30.4, -19.6]]) face(out, 'sheet', [[x0, DECK + 0.02, z0], [x1, DECK + 0.02, z0], [x1, DECK + 0.02, z1], [x0, DECK + 0.02, z1]], [0, 1, 0], DECK_PATCH);
}

/** A platform on the ship's side: level on top, its underside running back to the hull. */
function sponson(out, x0, x1, z0, z1, y, { thick = 0.35, drop = 2, color = HULL, taper = 0 } = {}) {
  const s = Math.sign(z1 - z0);
  const end = (x, k) => [[x, y, z0], [x + k * taper, y, z1], [x + k * taper, y - thick, z1], [x, y - drop, z0]];
  const [a, b] = [end(x0, 1), end(x1, -1)];
  face(out, 'steel', [a[0], b[0], b[1], a[1]], [0, 1, 0], ISLAND);
  face(out, 'steel', [a[1], b[1], b[2], a[2]], [0, 0, s], color);
  face(out, 'steel', [a[2], b[2], b[3], a[3]], [0, -1, s], color);
  face(out, 'steel', a, [-1, 0, 0], color);
  face(out, 'steel', b, [1, 0, 0], color);
}
/** Posts and two rails along a line of [x, z]. */
function railing(out, path, y, h, d, pitch, { color = RAIL, closed = false } = {}) {
  if (d < 2) return;
  const line2 = closed ? [...path, path[0]] : path;
  for (let i = 0; i + 1 < line2.length; i++) {
    const [a, b] = [line2[i], line2[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / (d > 2 ? pitch : pitch * 2)));
    const at = (k, up) => [a[0] + (b[0] - a[0]) * k, y + up, a[1] + (b[1] - a[1]) * k];
    rod(out, 'paint', at(0, h), at(1, h), 0.08, color);
    if (d > 2) rod(out, 'paint', at(0, h * 0.5), at(1, h * 0.5), 0.05, color);
    for (let k = 0; k < n; k++) rod(out, 'paint', at(k / n, 0), at(k / n, h), 0.08, color);
  }
}
function fittings(out, d) {
  if (d < 1) return;
  // bridle arms over the bow
  for (const [z, w] of [[-8, 1.5], [8.6, 1.5]]) {
    const ring = (x, y0, y1, h) => [[x, y0, z - h], [x, y0, z + h], [x, y1, z + h], [x, y1, z - h]];
    tube(out, 'steel', [ring(125.5, 13.4, 16.9, w), ring(131.6, 14.3, 16.8, w * 0.95), ring(138.5, 15.4, 16.1, 0.8)], ISLAND, { a: false });
  }
  // big sponson under the starboard side of the bow
  const slope = (x, z) => [x, 9.6, z];
  const S = [[74.5, 76, 95, 97.5], 15, 18.9];
  const [t0, t1, t2, t3] = [[S[0][1], 16.2, S[1] - 0.6], [S[0][2], 16.2, S[1] - 0.6], [S[0][2], 16.2, S[2]], [S[0][1], 16.2, S[2]]];
  const [b2, b3] = [[S[0][2], 13.9, S[2]], [S[0][1], 13.9, S[2]]],
    [f0, f1] = [slope(S[0][0], 13.4), slope(S[0][3], 11.4)];
  const [u0, u1] = [[S[0][0], 16.2, 14.6], [S[0][3], 16.2, 14.4]];
  face(out, 'steel', [t0, t1, t2, t3], [0, 1, 0], ISLAND);
  face(out, 'steel', [t3, t2, b2, b3], [0, 0, 1], ISLAND);
  face(out, 'steel', [b3, b2, f1, f0], [0, -1, 1], HULL);
  for (const [t, b, f, u, k] of [[t3, b3, f0, u0, -1], [t2, b2, f1, u1, 1]]) {
    face(out, 'steel', [t, b, f], [k, 0, 0.3], HULL);
    face(out, 'steel', [t, f, u], [k, 0, 0.3], HULL);
  }
  // sponsons and walkways of the hangar deck and the gallery, to starboard
  const H = HANGAR;
  sponson(out, 26, 62, 14, 16.9, H, { drop: 0.9 });
  sponson(out, 9.5, 26, 14, 16.4, H, { drop: 2.6, taper: 1.5 });
  sponson(out, -10, 8, 14, 17, H, { drop: 2.4, taper: 2 });
  sponson(out, -33, -15, 14, 17, H, { drop: 2.4, taper: 2 });
  sponson(out, -61.5, -42, 14, 19.6, H, { drop: 2.8, taper: 2 });
  sponson(out, -92, -85, 13, 16.6, 12.4, { drop: 2.4, taper: 1 });
  sponson(out, -118, -103, 12, 17.3, 12.4, { drop: 3, taper: 2.5 });
  sponson(out, 32, 45, 12.7, 17, 15.2, { drop: 1.6, taper: 1 });
  // the platform the island stands out on
  sponson(out, -15.5, 29, 12.6, 17, DECK + 0.1, { drop: 5.6, thick: 1, taper: 1.5, color: ISLAND_DARK });
  // the after lift, down at the hangar deck, with its white tent
  box(out, 'steel', -79.6, -62.4, H - 0.9, H, 13.8, 27.2, ISLAND);
  if (d > 1) for (const x of [-78, -64]) rod(out, 'steel', [x, H - 0.8, 26], [x, 3.4, 14], 0.45, HULL_SHADE);
  const [x0, x1, z0, z1] = [-78.8, -63.6, 14.6, 23.6],
    apex = [(x0 + x1) / 2, H + 6.6, (z0 + z1) / 2],
    q = [[x0, H + 3, z0], [x1, H + 3, z0], [x1, H + 3, z1], [x0, H + 3, z1]];
  box(out, 'sheet', x0, x1, H, H + 3, z0, z1, TENT, false);
  q.forEach((p, i) => face(out, 'sheet', [p, q[(i + 1) % 4], apex], sub(mean([p, q[(i + 1) % 4]]), [apex[0], 0, apex[2]]), TENT));
  // bulwarks and a twin gun on the tubs
  if (d > 1) {
    for (const [a, b, z, zz, y] of [[-115.5, -105.5, 12.8, 17.3, 12.4], [-91, -86, 13, 16.6, 12.4]]) {
      box(out, 'steel', a, b, y, y + 1.1, zz - 0.12, zz, HULL);
      for (const x of [a, b - 0.12]) box(out, 'steel', x, x + 0.12, y, y + 1.1, z, zz, HULL);
      const c = (a + b) / 2;
      box(out, 'steel', c - 1, c + 1, y, y + 1.8, z + 1, z + 2.8, ISLAND_DARK);
      for (const k of [-0.45, 0.45]) rod(out, 'steel', [c + k, y + 1.4, z + 2.6], [c + k, y + 2.6, zz + 1.4], 0.18, ISLAND_DARK, { caps: true });
    }
    // stairs from the walkway to the flight deck
    rod(out, 'steel', [50, H + 0.3, 15.8], [59, 16.4, 15.8], 1.1, RAIL, { h: 0.3, caps: true });
    rod(out, 'steel', [56, H, 16.6], [56, 13.7, 16.6], 0.2, RAIL);
    // folded boat crane and the yellow float by it
    rod(out, 'steel', [-58, H, 18.6], [-60.5, 17.6, 16.6], 0.9, MAST, { caps: true });
    rod(out, 'steel', [-55, H, 18.6], [-60.3, 16.4, 16.8], 0.5, MAST, { caps: true });
    tube(out, 'paint', [circle(-52, 9.6, 18.4, 1.3, 8), circle(-52, 10.3, 18.4, 0.5, 8)], YELLOW);
    box(out, 'steel', -52.6, -51.4, H, 9.6, 17.8, 19, MAST, false);
  }
  // anchors at the stem and on the starboard bow
  const stem = mid(124);
  box(out, 'steel', 122.6, 125.6, 8.2, 10.4, stem - 0.5, stem + 0.5, PALE);
  if (d > 1) {
    box(out, 'steel', 124.6, 125.4, 7.9, 8.9, stem - 1.7, stem + 1.7, PALE);
    rod(out, 'steel', [108, 9.8, 7.3], [112.6, 10.2, 6.8], 0.5, MAST, { caps: true });
    rod(out, 'steel', [108, 8.6, 6.4], [108.4, 11, 8.2], 0.6, MAST, { caps: true });
  }
  // rails
  railing(out, [[-61, 14.6], [-59.5, 19.4], [-44, 19.4], [-42, 15]], H, 1.1, d, 2.4);
  railing(out, [[-33, 14.8], [-31, 16.9], [-17, 16.9], [-15, 14.8]], H, 1.1, d, 2.4);
  railing(out, [[-10, 14.8], [-8, 16.9], [6, 16.9], [8, 14.8]], H, 1.1, d, 2.4);
  railing(out, [[11, 16.3], [24.5, 16.3], [26, 16.8], [62, 16.8]], H, 1.1, d, 2.4);
  railing(out, [[-14, 16.9], [27.5, 16.9], [29, 14.2]], DECK + 0.1, 1.1, d, 2.4);
  railing(out, [[-79.4, 14], [-79.4, 27], [-62.6, 27], [-62.6, 14]], H, 1.1, d, 2.4);
  // catwalks a step below the flight deck
  for (const [x0, x1] of [[-60, -16.5], [46, 74]]) {
    sponson(out, x0, x1, x0 > 0 ? 12.8 : 12.8, 15.6, 15.7, { drop: 1, thick: 0.2, color: ISLAND_DARK });
    railing(out, [[x0 + 0.2, 15.5], [x1 - 0.2, 15.5]], 15.7, 1.05, d, 2.4);
  }
  sponson(out, 27, 61.5, -16.6, -19.8, 15.7, { drop: 1.2, thick: 0.2, color: ISLAND_DARK });
  railing(out, [[27.2, -19.7], [61.3, -19.7]], 15.7, 1.05, d, 2.4);
  if (d > 1) {
    // stiffeners of the hangar's side between its doors
    for (let x = -116; x < 60; x += 4) if (![[-106.5, -93.5], [-80, -60.5], [-43.5, -27], [30, 61]].some(([a, b]) => x > a && x < b)) box(out, 'steel', x - 0.12, x + 0.12, HANGAR, GALLERY, 12.4, 12.7, ISLAND_DARK, false);
    // scuttles in the bow
    for (const side of [1, -1]) for (const [x, y] of [[72, 11.6], [78, 11.4], [79.2, 11.4], [86, 11.2], [97, 11.1], [106, 13.4], [109, 13.4], [112, 13.4]]) {
      const at = (dx, dy) => {
        const p = shell((x + dx - BREAK) / (table(LEVELS.map((l) => [l.y, l.t.at(-1)[0]]), y + dy) - BREAK), y + dy, side);
        return [p[0], p[1], p[2] + side * 0.08];
      };
      face(out, 'glass', [at(-0.35, -0.25), at(0.35, -0.25), at(0.35, 0.3), at(-0.35, 0.3)], [0, -0.3, side], OPEN);
    }
  }
  // fence round the flight deck
  const ring = deckRing(2);
  const starboard = [...ring.slice(3)];
  railing(out, starboard.map(([x, z]) => [x > 61 ? x - 0.25 : x, z - Math.sign(z) * 0.25]), DECK, 1.35, d, 3);
  railing(out, [[-129.6, 13.8], [-15.6, 13.8]], DECK, 1.35, d, 3);
  railing(out, [[29.4, 13.8], [61.6, 13.8]], DECK, 1.35, d, 3);
}

/** INTREPID in white strokes across the front of the bow. */
const STROKES = {
  I: [[0.5, 0, 0.5, 1]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
  T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]],
  R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.52], [1, 0.52, 0, 0.52], [0.45, 0.52, 1, 0]],
  E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.5, 0.8, 0.5], [0, 0, 1, 0]],
  P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.48], [1, 0.48, 0, 0.48]],
  D: [[0, 0, 0, 1], [0, 1, 0.7, 1], [0.7, 1, 1, 0.75], [1, 0.75, 1, 0.25], [1, 0.25, 0.7, 0], [0.7, 0, 0, 0]],
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]],
  V: [[0, 1, 0.5, 0], [0.5, 0, 1, 1]],
  Y: [[0, 1, 0.5, 0.45], [1, 1, 0.5, 0.45], [0.5, 0.45, 0.5, 0]],
  5: [[1, 1, 0, 1], [0, 1, 0, 0.55], [0, 0.55, 1, 0.55], [1, 0.55, 1, 0], [1, 0, 0, 0]],
  7: [[0, 1, 1, 1], [1, 1, 0.35, 0]],
};
/** A line of letters w wide and h high in strokes t thick; `at(u, y)` places a point of the line, `want` is the way it faces. */
function write(out, text, at, want, { w, h, gap, t }) {
  [...text].forEach((c, i) => {
    const u = i * (w + gap);
    for (const [a, b, e, f] of STROKES[c]) {
      const [p, q] = [[u + a * w, b * h], [u + e * w, f * h]],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        [m, n] = [((q[0] - p[0]) / l) * (t / 2), ((q[1] - p[1]) / l) * (t / 2)];
      face(out, 'paint', [[p[0] - m + n, p[1] - n - m], [q[0] + m + n, q[1] + n - m], [q[0] + m - n, q[1] + n + m], [p[0] - m - n, p[1] - n + m]].map(([v, y]) => at(v, y)), want, WHITE);
    }
  });
}
function letters(out, d) {
  if (d < 2) return;
  const F = facade([131.62, mid(131) + 3.6], [0, -1]);
  write(out, 'INTREPID', (v, y) => F.P(v, 15.05 + y, 0), [1, 0, 0], { w: 0.62, h: 1.15, gap: 0.36, t: 0.24 });
}

// ---------------------------------------------------------------- island
const HOUSE = [[-9.6, 13.6], [-9.6, 8.4], [-6.9, 6.9], [-1.4, 6], [1.7, 6.3], [2.7, 7.9], [14.5, 8.1], [15.1, 6.5], [19.7, 7.9], [23.4, 9.1], [24.4, 10.2], [24.4, 11.3], [22.2, 12.7], [17.6, 14.2], [11.8, 14.8], [1.5, 14.8]];
const HOUSE_FEW = [[-9.6, 13.6], [-9.6, 8.4], [-1.4, 6], [14.5, 7.4], [23.4, 9.1], [24.4, 11.3], [17.6, 14.2], [1.5, 14.8]];
const BRIDGE = [[16, 15], [16, 7.2], [19.6, 6.5], [25.6, 7.1], [27.4, 7.7], [28.5, 8.9], [28.9, 10.6], [28.5, 12.5], [27, 13.8], [24, 14.6]];
const BRIDGE_FEW = [[16, 15], [16, 7], [25.6, 7.1], [28.9, 10.6], [26, 14.4]];
const STACK = [[-3.3, 10.2], [-2, 8.9], [0.2, 8.4], [6.6, 8.6], [8.3, 9.6], [8.3, 11.8], [6.6, 12.6], [-1.6, 12.2]];
const shrink = (ring, k, [x, z]) => ring.map((p) => [x + (p[0] - x) * k, z + (p[1] - z) * k]);
function island(out, d) {
  const house = d > 1 ? HOUSE : HOUSE_FEW,
    bridge = d > 1 ? BRIDGE : BRIDGE_FEW,
    at = (ring, y) => ring.map(([x, z]) => [x, y, z]);
  extrude(out, 'steel', house, DECK, 22.3, ISLAND, { top: false });
  extrude(out, 'steel', house.map(([x, z]) => [x, z > 11 ? z + 0.7 : z - 0.5]), 22.3, 22.7, ISLAND, { top: true, bottom: true });
  extrude(out, 'steel', shrink(house, 0.9, [8, 10.8]), 22.7, 26.9, ISLAND, { top: true });
  if (d > 2) {
    railing(out, [[-9.4, 14.2], [1.4, 15.4], [11.8, 15.4], [16, 15]], 22.7, 1, d, 1.8);
    railing(out, [[-9.4, 13.8], [-9.4, 8], [-6.9, 6.5], [-1.4, 5.6], [2.4, 6]], 22.7, 1, d, 1.8);
    railing(out, [[-7.6, 13.2], [-7.6, 8.7], [-5.3, 7.4], [-0.4, 6.6]], 26.9, 1, d, 1.8);
    railing(out, [[-7.4, 13.3], [2.2, 14.3], [11.4, 14.3], [16.6, 13.8], [20.6, 12.4]], 26.9, 1, d, 1.8);
    railing(out, [[17, 6.9], [25.6, 6.9], [28.4, 8.8], [29, 10.7], [28.4, 12.6], [26.8, 14], [17, 14.9]], 24.2, 1, d, 1.8);
  }
  // the two bridges, one over the other, leaning out over the deck
  const B = [22, 10.8];
  tube(out, 'steel', [at(shrink(bridge, 0.7, B), 19), at(shrink(bridge, 0.92, B), 20.4)], ISLAND_DARK, { b: false });
  tube(out, 'glass', [at(shrink(bridge, 0.92, B), 20.4), at(shrink(bridge, 0.96, B), 21.3)], GLASS, { a: false, b: false });
  tube(out, 'steel', [at(shrink(bridge, 0.98, B), 21.3), at(bridge, 23)], ISLAND, { a: true, b: true });
  tube(out, 'glass', [at(shrink(bridge, 0.94, B), 23), at(shrink(bridge, 0.96, B), 23.9)], GLASS, { a: false, b: false });
  extrude(out, 'steel', shrink(bridge, 1.03, B), 23.9, 24.2, ISLAND, { top: true, bottom: true });
  // stack: upright in front, sloping away behind
  const top = STACK.map(([x, z]) => [Math.max(x, -1.2) + 0.3, z]);
  tube(out, 'steel', [at(STACK, 26.9), at(STACK, 30.4), at(top, 33.2)], ISLAND, { a: false, b: false });
  face(out, 'steel', at(top, 33.1), [0, 1, 0], MAST);
  if (d < 1) {
    box(out, 'steel', 9.5, 10.5, 26.9, 45, 10, 11, MAST, false);
    box(out, 'steel', 9.6, 10.4, 43.6, 44.3, 5.6, 15.4, MAST);
    box(out, 'steel', 18.2, 21.2, 24.2, 30, 9.2, 12.2, ISLAND, false);
    return;
  }
  // gun director in front, plotting room to starboard, pale vent panels on the stack
  const n = pick(d, 6, 6, 8, 12);
  tube(out, 'steel', [circle(19.7, 24.2, 10.7, 1.7, n), circle(19.7, 27.2, 10.7, 1.5, n)], ISLAND, { a: false });
  box(out, 'steel', 18.2, 21.3, 27.2, 29.6, 9.2, 12.2, PALE);
  box(out, 'steel', 3.5, 8.6, 28.4, 31.2, 12.2, 14.4, ISLAND);
  if (d > 1) {
    box(out, 'steel', 21.3, 21.8, 27.9, 29, 9.8, 11.6, ISLAND_DARK);
    dish(out, [19.9, 30.7, 10.7], [1, 0.25, 0], 0.8, d, PALE);
    rod(out, 'steel', [19.8, 29.6, 10.7], [19.8, 30.6, 10.7], 0.35, ISLAND_DARK);
    for (const [x, w] of [[-0.6, 0.9], [2.4, 0.9]]) for (const [z, k] of [[8.36, -1], [12.62, 1]]) box(out, 'paint', x, x + w, 27.4, 32.2, Math.min(z, z + k * 0.1), Math.max(z, z + k * 0.1), TENT);
    // lockers and platforms on the outboard side
    for (const [x0, x1, y0, y1, z1] of [[-3, 0.6, 18.4, 20.8, 16.2], [1.6, 4.4, 18.8, 21.4, 16], [5.6, 12, 19.2, 21.4, 15.8], [-9, -6.6, 22.7, 24.6, 14.6]]) box(out, 'steel', x0, x1, y0, y1, 13.6, z1, ISLAND);
    box(out, 'steel', -9.4, -5.4, 26.9, 28.3, 9, 12.6, ISLAND);
    dish(out, [-6.6, 29.4, 10.8], [-1, 0.5, 0], 0.9, d, PALE);
    // doors and small windows
    for (const [x, y] of [[-6, 24.6], [-2, 24.6], [2, 24.6], [6, 24.6], [10, 24.6], [14, 24.6]]) box(out, 'glass', x, x + 1.1, y, y + 0.7, 14.3, 14.42, GLASS);
    for (const x of [-4, 5, 12]) box(out, 'steel', x, x + 0.9, DECK + 0.2, DECK + 2.2, x < 0 ? 5.9 : 7.6, x < 0 ? 6.4 : 8.05, ISLAND_DARK);
  }
  // radar platform reaching forward from the stack, with the big dish
  const deckOf = (y) => [[6, y, 8.4], [17, y, 7.9], [20.6, y, 8.6], [21.9, y, 10.4], [20.6, y, 12.2], [17, y, 12.9], [6, y, 12.4]];
  tube(out, 'steel', [deckOf(31.7), deckOf(32.2)], ISLAND_DARK);
  for (const z of [8.8, 12]) rod(out, 'steel', [8.2, 27.6, z], [17.5, 31.7, z], 0.4, ISLAND_DARK);
  if (d > 2) for (const z of [8.8, 12]) rod(out, 'steel', [12.6, 29.6, z], [12.6, 31.7, z], 0.25, ISLAND_DARK);
  railing(out, [[8.4, 12.3], [17, 12.8], [20.5, 12.1], [21.8, 10.4], [20.5, 8.7], [17, 8], [8.4, 8.5]], 32.2, 1.1, d, 1.8);
  tube(out, 'steel', [circle(18.6, 32.2, 10.4, 0.7, 6), circle(18.6, 34.6, 10.4, 0.6, 6)], ISLAND_DARK, { a: false });
  dish(out, [19.2, 36, 10.4], [1, 0.12, 0], 2.15, d, PALE);
  rod(out, 'steel', [18.8, 34.6, 10.4], [23.2, 35.9, 10.4], 0.35, PALE);
  box(out, 'steel', 23, 24.2, 35.4, 36.6, 9.8, 11, PALE);
  // pole mast
  const M = [10, 10.4];
  tube(out, 'steel', [circle(M[0], 26.9, M[1], 0.62, 6), circle(M[0], 36, M[1], 0.52, 6), circle(M[0], 45.4, M[1], 0.32, 6)], MAST, { a: false });
  rod(out, 'steel', [M[0], 45.4, M[1]], [M[0], 49.2, M[1]], 0.14, MAST);
  const arm = (a, b, w) => rod(out, 'steel', a, b, w, MAST, { caps: true });
  arm([M[0], 44, M[1] - 5.6], [M[0], 44, M[1] + 5.6], 0.3);
  arm([M[0] - 5.2, 42.4, M[1]], [M[0] + 5.4, 42.4, M[1]], 0.3);
  tube(out, 'steel', [circle(M[0], 41, M[1], 1, 8), circle(M[0], 41.4, M[1], 1.9, 8)], MAST);
  tube(out, 'steel', [circle(M[0] + 1, 37.4, M[1], 0.9, 8), circle(M[0] + 1, 37.9, M[1], 1.9, 8)], MAST);
  if (d > 1) {
    for (const k of [-1, 1]) {
      rod(out, 'paint', [M[0], 44, M[1] + k * 5.5], [M[0], 46.2, M[1] + k * 5.5], 0.26, WHITE, { caps: true });
      tube(out, 'steel', [circle(M[0], 44.1, M[1] + k * 2.1, 0.5, 6), circle(M[0], 45.7, M[1] + k * 2.1, 0.55, 6)], ISLAND_DARK);
      arm([M[0], 42.2, M[1] + k * 0.4], [M[0], 43.9, M[1] + k * 3.4], 0.14);
    }
    rod(out, 'paint', [M[0] + 5.3, 42.4, M[1]], [M[0] + 5.3, 44.4, M[1]], 0.24, WHITE, { caps: true });
    rod(out, 'paint', [M[0] - 5.1, 42.4, M[1]], [M[0] - 5.1, 44.2, M[1]], 0.24, WHITE, { caps: true });
    dish(out, [M[0] + 2.4, 39.4, M[1]], [1, 0.1, 0], 1.35, d, ISLAND_DARK);
    box(out, 'steel', M[0] - 2.9, M[0] - 0.4, 40, 41, M[1] - 0.8, M[1] + 0.8, ISLAND_DARK);
  }
  // the "bedspring" radar on its lattice arm behind the stack
  const [bx, bz] = [-3.2, 10.4];
  box(out, 'steel', bx - 1.2, bx + 1.2, 37, 37.4, bz - 1.2, bz + 1.2, MAST);
  for (const k of [-1, 1]) {
    arm([bx, 37, bz + k], [bx, 32.2, bz + k], 0.24);
    arm([bx + 0.4, 37, bz + k], [6.4, 33, bz + k], 0.3);
    arm([bx, 32.2, bz + k], [3, 33, bz + k], 0.24);
    arm([bx, 32.2, bz + k], [-0.6, 30.6, bz + k], 0.24);
    if (d > 1) arm([bx, 34.6, bz + k], [2, 33.4, bz + k], 0.16);
  }
  rod(out, 'steel', [bx, 37.4, bz], [bx, 39, bz], 0.4, MAST);
  const G = (u, y, w) => [bx - 0.5 + u * 0.5 + w * 0.87, y, bz - u * 0.87 + w * 0.5];
  if (d > 1) {
    for (let i = 0; i <= 3; i++) rod(out, 'steel', G(-2.6, 38.6 + i * 1.15, 0), G(2.6, 38.6 + i * 1.15, 0), 0.14, MAST);
    for (let i = 0; i <= 6; i++) rod(out, 'steel', G(-2.6 + i * 0.867, 38.6, 0), G(-2.6 + i * 0.867, 42.05, 0), 0.14, MAST);
  } else tube(out, 'steel', [[G(-2.6, 38.6, 0), G(2.6, 38.6, 0), G(2.6, 42, 0), G(-2.6, 42, 0)], [G(-2.6, 38.6, 0.3), G(2.6, 38.6, 0.3), G(2.6, 42, 0.3), G(-2.6, 42, 0.3)]], ISLAND_DARK);
  // radome behind the island
  const m = pick(d, 6, 8, 12, 18),
    R = [-12.9, 10.4];
  tube(out, 'steel', [circle(...[R[0], DECK, R[1]], 1.9, m), circle(R[0], 21.6, R[1], 1.9, m)], ISLAND, { a: false });
  const arcs = pick(d, 2, 4, 6, 8);
  tube(out, 'paint', Array.from({ length: arcs }, (_, i) => -0.7 + (i / (arcs - 1)) * 2.17).map((a) => circle(R[0], 23.3 + 2.25 * Math.sin(a), R[1], 2.25 * Math.cos(a) + 0.02, m)), PALE);
}
/** A shallow round reflector, seen from both sides. */
function dish(out, c, axis, r, d, color) {
  const l = Math.hypot(...axis),
    e = axis.map((v) => v / l),
    s = [-e[2], 0, e[0]],
    m = Math.hypot(...s),
    u = s.map((v) => v / m),
    v = cross(u, e),
    n = pick(d, 6, 8, 10, 18);
  const ring = (k, b) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    return c.map((x, j) => x + (u[j] * Math.cos(a) + v[j] * Math.sin(a)) * r * k + e[j] * b);
  });
  const [rim, hub, back] = [ring(1, r * 0.22), c, ring(0.3, -r * 0.14)];
  rim.forEach((p, i) => face(out, 'steel', [p, rim[(i + 1) % n], hub], e, color));
  tube(out, 'steel', [back, rim], color, { b: false });
}

// ---------------------------------------------------------------- tents
function tents(out, d) {
  const y0 = DECK;
  // the shuttle's pavilion: a pitched fabric roof over a tapering plan, its front bay cut back to starboard
  const EAVE = 25.6,
    RIDGE = 33;
  const P = (p, y) => [p[0], y, p[1]];
  const [a, b, c, e] = [[-129.8, 10.2], [-131.3, -12.2], [-76.9, -19.2], [-75, 10.2]],
    [r0, r1, r2] = [[-130.5, -1], [-76, -4.6], [-60.8, -5.4]];
  const [f, g] = [[-61.4, -19.4], [-60.6, 2.6]],
    k = [-75.4, 2.6],
    CUT = RIDGE - ((2.6 + 5) / 14.8) * (RIDGE - EAVE);
  const wall = (p, q, h0, h1, want, color = TENT) => face(out, 'paint', [P(p, y0), P(q, y0), P(q, h1), P(p, h0)], want, color);
  wall(a, e, EAVE, EAVE, [0, 0, 1]);
  wall(b, c, EAVE, EAVE, [0, 0, -1], TENT_SHADE);
  wall(c, f, EAVE, EAVE, [0, 0, -1], TENT_SHADE);
  face(out, 'paint', [P(b, y0), P(a, y0), P(a, EAVE), P(r0, RIDGE), P(b, EAVE)], [-1, 0, 0], TENT_SHADE);
  face(out, 'paint', [P(f, y0), P([-61, -5.4], y0), P(g, y0), P(g, CUT), P(r2, RIDGE), P(f, EAVE)], [1, 0, 0], TENT);
  face(out, 'paint', [P(e, y0), P(e, EAVE), P(k, CUT), P(k, y0)], [1, 0, 0], TENT_SHADE);
  wall(k, g, CUT, CUT, [0, 0, 1]);
  const roof = (points, color) => face(out, 'paint', points, [0, 1, 0], color);
  roof([P(k, CUT), P(g, CUT), P(r2, RIDGE), P(r1, RIDGE)], TENT);
  const bays = pick(d, 1, 1, 5, 10); // the main roof twists a little: one plane to a bay
  for (let i = 0; i < bays; i++)
    for (const [p, q, color] of [[a, e, TENT], [b, c, TENT_SHADE]]) {
      const [s, t] = [i / bays, (i + 1) / bays];
      roof([mix(P(p, EAVE), P(q, EAVE), s), mix(P(p, EAVE), P(q, EAVE), t), mix(P(r0, RIDGE), P(r1, RIDGE), t), mix(P(r0, RIDGE), P(r1, RIDGE), s)], color);
    }
  roof([P(c, EAVE), P(f, EAVE), P(r2, RIDGE), P(r1, RIDGE)], TENT_SHADE);
  if (d > 1) {
    // frames showing through the cloth
    for (let i = 1; i < bays; i++) {
      const t = i / bays,
        [s, q, w] = [mix(P(a, EAVE), P(e, EAVE), t), mix(P(r0, RIDGE), P(r1, RIDGE), t), mix(P(b, EAVE), P(c, EAVE), t)];
      for (const m of [s, w]) {
        const lift = (p, x) => [p[0] + x, p[1] + 0.07, p[2] + Math.sign(m[2] - q[2]) * 0.03];
        face(out, 'paint', [lift(m, -0.14), lift(m, 0.14), lift(q, 0.14), lift(q, -0.14)], [0, 1, 0], m === s ? TENT_SHADE : TENT);
        const o = Math.sign(m[2]) * 0.05;
      }
    }
  }
  // the walls are hung in strips, white and gray in turn
  if (d > 0) {
    const strips = pick(d, 0, 5, 14, 28);
    for (const [p, q, o] of [[a, e, 0.06], [b, c, -0.06]])
      for (let i = 0; i < strips; i++) {
        const [s, u] = [(i + 0.56) / strips, (i + 0.98) / strips].map((k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k + o]);
        face(out, 'paint', [P(s, y0 + 0.3), P(u, y0 + 0.3), P(u, EAVE - 0.3), P(s, EAVE - 0.3)], [0, 0, o], TENT_BAND);
      }
  }
  // its entrance hall
  const [x0, x1, z0, z1, h, t] = [-75.4, -60.4, 2.6, 10.6, 23.6, 24.9],
    zm = (z0 + z1) / 2;
  box(out, 'steel', x0, x1, y0, h, z0, z1, BEIGE, false);
  for (const [z, s] of [[z0, -1], [z1, 1]]) face(out, 'paint', [[x0, h, z], [x1, h, z], [x1, t, zm], [x0, t, zm]], [0, 1, s * 0.1], TENT_SHADE);
  for (const [x, s] of [[x0, -1], [x1, 1]]) face(out, 'steel', [[x, h, z0], [x, h, z1], [x, t, zm]], [s, 0, 0], BEIGE);
  if (d > 1) {
    for (const [u, w] of [[-72.6, 4], [-67.4, 4]]) for (let i = 0; i < 3; i++) box(out, 'glass', u + (i * w) / 3 + 0.08, u + ((i + 1) * w) / 3 - 0.08, 20, 22, z1, z1 + 0.08, GLASS);
    box(out, 'glass', x1, x1 + 0.08, y0, y0 + 2.6, 5, 8, GLASS, false);
  }
  // the second hall: a low white gable, as the aerial survey shows it
  const [u0, u1, v0, v1] = [-51.6, -20.2, -3.9, 12.9],
    [low, top, vm] = [y0 + 3.4, y0 + 6.6, (v0 + v1) / 2];
  for (const [z, s] of [[v0, -1], [v1, 1]]) {
    face(out, 'paint', [[u0, y0, z], [u1, y0, z], [u1, low, z], [u0, low, z]], [0, 0, s], TENT_SHADE);
    face(out, 'paint', [[u0 - 0.3, low - 0.1, z + s * 0.3], [u1 + 0.3, low - 0.1, z + s * 0.3], [u1 + 0.3, top, vm], [u0 - 0.3, top, vm]], [0, 1, s * 0.4], TENT);
  }
  for (const [x, s] of [[u0, -1], [u1, 1]]) face(out, 'paint', [[x, y0, v0], [x, y0, v1], [x, low, v1], [x, top - 0.05, vm], [x, low, v0]], [s, 0, 0], TENT_SHADE);
  if (d > 1) {
    for (let i = 1; i < 7; i++) {
      const x = u0 + ((u1 - u0) * i) / 7;
      for (const [z, s] of [[v0, -1], [v1, 1]]) face(out, 'paint', [[x - 0.12, low, z + s * 0.3], [x + 0.12, low, z + s * 0.3], [x + 0.12, top + 0.08, vm], [x - 0.12, top + 0.08, vm]], [0, 1, s * 0.4], TENT_BAND);
    }
    box(out, 'glass', u0 - 0.06, u0, y0, y0 + 2.6, vm - 1.6, vm + 1.6, GLASS, false);
  }
}

// ---------------------------------------------------------------- aircraft
/** Local frame of one aircraft: a metres behind the nose, y over the deck (or other ground), w to its right. */
function frameOf(nose, tail, ground = DECK) {
  const L = Math.hypot(nose[0] - tail[0], nose[1] - tail[1]),
    f = [(nose[0] - tail[0]) / L, (nose[1] - tail[1]) / L];
  return { L, P: (a, y, w) => [nose[0] - f[0] * a - f[1] * w, ground + y, nose[1] - f[1] * a + f[0] * w] };
}
/** A round or oval body along the aircraft: stations of [a, half-width, half-height, middle height]. */
function body(out, P, stations, color, d, { w = 0, sides = pick(d, 4, 4, 6, 9), slot = 'paint' } = {}) {
  tube(out, slot, stations.map(([a, rw, rh, y, dw = 0]) => Array.from({ length: sides }, (_, i) => {
    const t = ((i + 0.5) / sides) * 2 * Math.PI;
    return P(a, y + rh * Math.sin(t), w + dw + rw * Math.cos(t));
  })), color);
}
/** A thin plate with four corners [a, y, w], `t` thick across `up` ([0,1,0] in y, [0,0,1] in w). */
function plate(out, P, corners, t, up, color, d) {
  const at = (s) => corners.map(([a, y, w]) => P(a, y + up[0] * s * t, w + up[1] * s * t));
  const [lo, hi] = [at(-0.5), at(0.5)],
    n = sub(mean(hi), mean(lo));
  face(out, 'paint', hi, n, color);
  face(out, 'paint', lo, n.map((v) => -v), color);
  if (d > 1) corners.forEach((_, i) => {
    const k = (i + 1) % corners.length;
    face(out, 'paint', [lo[i], lo[k], hi[k], hi[i]], sub(mean([lo[i], lo[k]]), mean(lo)), color);
  });
}
const pair = (draw) => [-1, 1].forEach(draw);
function canopy(out, P, a, l, w, y, h, d) {
  if (d < 2) return;
  const [p, q, r, s] = [P(a, y, -w), P(a, y, w), P(a + l, y, w), P(a + l, y, -w)],
    [t, u] = [P(a + l * 0.35, y + h, 0), P(a + l * 0.75, y + h, 0)],
    c = P(a + l / 2, y - 0.4, 0);
  for (const f of [[p, q, t], [q, r, u, t], [r, s, u], [s, p, t, u]]) face(out, 'glass', f, sub(mean(f), c), GLASS);
}
function wheels(out, P, list, d) {
  if (d < 2) return;
  for (const [a, w, y] of list) {
    rod(out, 'paint', P(a, 0.3, w), P(a, y, w), 0.16, PALE);
    if (d > 2) body(out, P, [[a - 0.35, 0.14, 0.36, 0.38], [a + 0.35, 0.14, 0.36, 0.38]], TYRE, d, { w, sides: 4 });
  }
}
/** A single-seat jet: tapering body, swept wings, tailplane, one or two fins. */
function jet(out, d, { nose, tail, r = 0.75, y = 1.9, wing, half, plane, fin, twin = 0, color = GREY, finColor = color, tip = finColor, wingY = 0, up = 0, seat = 0.22, folded = 0, noseColor }) {
  const { L, P } = frameOf(nose, tail);
  if (d < 1) return;
  body(out, P, [[0, 0.06, 0.06, y - 0.1], [L * 0.1, r * 0.5, r * 0.55, y - 0.05], [L * 0.28, r * 0.95, r * 1.05, y], [L * 0.6, r * 1.1, r, y], [L * 0.88, r * 0.75, r * 0.75, y + 0.05]], color, d);
  if (d > 1) {
    body(out, P, [[L * 0.88, r * 0.62, r * 0.62, y + 0.05], [L * 0.94, r * 0.5, r * 0.5, y + 0.05]], TYRE, d);
    if (noseColor) body(out, P, [[-0.05, 0.05, 0.05, y - 0.1], [L * 0.06, r * 0.36, r * 0.4, y - 0.06]], noseColor, d);
  }
  const [r0, r1, t0, t1] = wing;
  pair((s) => {
    const inner = folded || half;
    const k = (inner - r) / (half - r),
      A = r0 + (t0 - r0) * k,
      B = r1 + (t1 - r1) * k;
    plate(out, P, [[L * r0, y + wingY, s * r * 0.8], [L * r1, y + wingY, s * r * 0.8], [L * B, y + wingY + up * k, s * inner], [L * A, y + wingY + up * k, s * inner]], 0.2, [1, 0], color, d);
    if (folded) plate(out, P, [[L * A, y + wingY + up * k, s * inner], [L * B, y + wingY + up * k, s * inner], [L * t1, y + wingY + (half - inner) * 0.95, s * (inner - 0.5)], [L * t0, y + wingY + (half - inner) * 0.95, s * (inner - 0.5)]], 0.16, [0, 1], color, d);
    if (plane) plate(out, P, [[L * plane[0], y + 0.15, s * r * 0.5], [L * plane[1], y + 0.15, s * r * 0.5], [L * plane[3], y + 0.15, s * plane[4]], [L * plane[2], y + 0.15, s * plane[4]]], 0.12, [1, 0], finColor, d);
  });
  const [f0, f1, g0, g1, h] = fin;
  (twin ? [-twin, twin] : [0]).forEach((w) => {
    const root = y + r * 0.6,
      m = 0.72;
    plate(out, P, [[L * f0, root, w], [L * f1, root, w], [L * (f1 + (g1 - f1) * m), root + (h - root) * m, w * 1.05], [L * (f0 + (g0 - f0) * m), root + (h - root) * m, w * 1.05]], 0.16, [0, 1], finColor, d);
    plate(out, P, [[L * (f0 + (g0 - f0) * m), root + (h - root) * m, w * 1.05], [L * (f1 + (g1 - f1) * m), root + (h - root) * m, w * 1.05], [L * g1, h, w * 1.08], [L * g0, h, w * 1.08]], 0.16, [0, 1], tip, d);
  });
  canopy(out, P, L * seat, L * 0.17, r * 0.55, y + r * 0.72, r * 0.85, d);
  wheels(out, P, [[L * 0.24, 0, y], [L * 0.6, -r * 1.5, y], [L * 0.6, r * 1.5, y]], d);
}
/** A helicopter: cabin, tail boom, fin, rotor with its blades laid along the body. */
function copter(out, d, { nose, tail, r = 1.05, color, boom = color, band, blades = 2, wheelsOn = false, y = 1.7 }) {
  const { L, P } = frameOf(nose, tail);
  if (d < 1) return;
  body(out, P, [[0, r * 0.3, r * 0.35, y - 0.25], [L * 0.07, r * 0.8, r * 0.8, y - 0.1], [L * 0.2, r, r * 1.1, y], [L * 0.42, r, r * 1.05, y + 0.05], [L * 0.52, r * 0.45, r * 0.5, y + 0.35]], color, d);
  body(out, P, [[L * 0.48, r * 0.42, r * 0.48, y + 0.35], [L * 0.96, 0.16, 0.2, y + 0.55]], boom, d, { sides: 4 });
  plate(out, P, [[L * 0.88, y + 0.5, 0], [L * 0.96, y + 0.5, 0], [L, y + 2.1, 0], [L * 0.95, y + 2.1, 0]], 0.16, [0, 1], boom, d);
  box4(out, P, L * 0.24, L * 0.46, -r * 0.5, r * 0.5, y + r * 0.9, y + r * 1.5, color, d);
  if (band && d > 1) body(out, P, [[L * 0.1, r * 0.9, r * 0.92, y - 0.05], [L * 0.2, r * 1.03, r * 1.13, y], [L * 0.25, r * 1.03, r * 1.12, y]], band, d);
  if (d > 1) {
    canopy(out, P, L * 0.03, L * 0.12, r * 0.72, y + r * 0.4, r * 0.55, d);
    rod(out, 'paint', P(L * 0.34, y + r * 1.4, 0), P(L * 0.34, y + r * 2, 0), 0.3, MAST);
  }
  const top = y + r * 2;
  for (const s of blades === 2 ? [-1, 1] : [1]) for (const w of blades === 2 ? [0] : [-0.9, 0, 0.9]) plate(out, P, [[L * 0.34, top, -0.22], [L * 0.34, top, 0.22], [L * (0.34 + s * (s > 0 ? 0.52 : 0.4)), top - 0.25, w + 0.22], [L * (0.34 + s * (s > 0 ? 0.52 : 0.4)), top - 0.25, w - 0.22]], 0.08, [1, 0], MAST, d);
  if (d < 2) return;
  if (wheelsOn) wheels(out, P, [[L * 0.24, -1.6, 1.2], [L * 0.24, 1.6, 1.2], [L * 0.6, 0, 1.6]], d);
  else pair((s) => {
    rod(out, 'paint', P(L * 0.08, 0.15, s * r * 1.15), P(L * 0.46, 0.15, s * r * 1.15), 0.12, color);
    for (const a of [0.16, 0.38]) rod(out, 'paint', P(L * a, 0.15, s * r * 1.15), P(L * a, y - r * 0.6, s * r * 0.5), 0.1, color);
  });
}
function box4(out, P, a0, a1, w0, w1, y0, y1, color, d, slot = 'paint') {
  const ring = (a) => [P(a, y0, w0), P(a, y0, w1), P(a, y1, w1), P(a, y1, w0)];
  tube(out, slot, [ring(a0), ring(a1)], color);
}
/** The Lockheed A-12: a flat, chined body blending into a delta wing, an engine and a canted fin in each half. */
function blackbird(out, d, nose, tail) {
  const { L, P } = frameOf(nose, tail),
    y = 2.1;
  if (d < 1) return face(out, 'paint', [P(0, 2.4, 0), P(L * 0.5, 2.4, -1.6), P(L * 0.95, 2.4, -7.8), P(L * 0.95, 2.4, 7.8), P(L * 0.5, 2.4, 1.6)], [0, 1, 0], BLACK);
  body(out, P, [[0, 0.05, 0.05, y], [L * 0.12, 0.62, 0.45, y + 0.02], [L * 0.3, 0.9, 0.75, y + 0.1], [L * 0.7, 0.85, 0.7, y + 0.1], [L * 0.98, 0.2, 0.3, y + 0.05]], BLACK, d);
  pair((s) => {
    plate(out, P, [[L * 0.06, y, s * 0.2], [L * 0.55, y, s * 0.5], [L * 0.55, y, s * 1.9], [L * 0.24, y, s * 1.15]], 0.1, [1, 0], BLACK, d); // chine
    plate(out, P, [[L * 0.46, y, s * 0.6], [L * 0.94, y, s * 0.6], [L * 0.94, y, s * 4], [L * 0.62, y, s * 3.6]], 0.2, [1, 0], BLACK, d);
    plate(out, P, [[L * 0.62, y, s * 3.6], [L * 0.94, y, s * 4], [L * 0.9, y - 0.05, s * 8.2], [L * 0.82, y - 0.05, s * 8.2]], 0.16, [1, 0], BLACK, d);
    body(out, P, [[L * 0.53, 0.08, 0.08, y], [L * 0.585, 0.5, 0.5, y]], BLACK, d, { w: s * 4.5 });
    body(out, P, [[L * 0.57, 0.72, 0.72, y], [L * 0.75, 0.92, 0.92, y], [L * 0.96, 0.7, 0.7, y]], BLACK, d, { w: s * 4.5 });
    plate(out, P, [[L * 0.76, y + 0.8, s * 4.5], [L * 0.92, y + 0.8, s * 4.5], [L * 0.94, y + 2.9, s * 3.9], [L * 0.85, y + 2.9, s * 3.9]], 0.18, [0, 1], BLACK, d);
  });
  canopy(out, P, L * 0.13, L * 0.07, 0.42, y + 0.45, 0.35, d);
  wheels(out, P, [[L * 0.3, 0, y], [L * 0.62, -2.6, y], [L * 0.62, 2.6, y]], d);
}
/** The Tomcat: flat body between two square engine trunks, wings swept right back, two fins. */
function tomcat(out, d, nose, tail) {
  const { L, P } = frameOf(nose, tail),
    y = 2.3;
  if (d < 1) return face(out, 'paint', [P(0, 2.6, 0), P(L * 0.45, 2.6, -1.8), P(L * 0.95, 2.6, -5.4), P(L * 0.95, 2.6, 5.4), P(L * 0.45, 2.6, 1.8)], [0, 1, 0], WHITE);
  body(out, P, [[0, 0.06, 0.06, y], [L * 0.12, 0.55, 0.6, y + 0.05], [L * 0.28, 0.75, 0.95, y + 0.15], [L * 0.55, 0.8, 0.6, y + 0.3], [L * 0.92, 0.7, 0.2, y + 0.3]], WHITE, d);
  pair((s) => {
    box4(out, P, L * 0.36, L * 0.9, s * 1.5 - 0.62, s * 1.5 + 0.62, y - 0.75, y + 0.45, WHITE, d);
    if (d > 1) body(out, P, [[L * 0.9, 0.55, 0.55, y - 0.15], [L * 0.98, 0.42, 0.42, y - 0.12]], TYRE, d, { w: s * 1.5 });
    plate(out, P, [[L * 0.36, y + 0.35, s * 2], [L * 0.78, y + 0.35, s * 2], [L * 0.9, y + 0.3, s * 5.6], [L * 0.84, y + 0.3, s * 5.7]], 0.2, [1, 0], PALE, d);
    plate(out, P, [[L * 0.82, y - 0.1, s * 2.1], [L * 0.96, y - 0.1, s * 2.1], [L * 1.0, y - 0.1, s * 4.8], [L * 0.95, y - 0.1, s * 4.8]], 0.14, [1, 0], PALE, d);
    plate(out, P, [[L * 0.74, y + 0.4, s * 1.7], [L * 0.94, y + 0.4, s * 1.7], [L * 0.965, y + 1.5, s * 1.8], [L * 0.82, y + 1.5, s * 1.8]], 0.16, [0, 1], WHITE, d);
    plate(out, P, [[L * 0.82, y + 1.5, s * 1.8], [L * 0.965, y + 1.5, s * 1.8], [L * 0.985, y + 2.4, s * 1.87], [L * 0.885, y + 2.4, s * 1.87]], 0.16, [0, 1], RED, d);
  });
  canopy(out, P, L * 0.17, L * 0.2, 0.5, y + 0.8, 0.6, d);
  wheels(out, P, [[L * 0.24, 0, y], [L * 0.62, -2.2, y], [L * 0.62, 2.2, y]], d);
}
/** The Tracer: stout body, two radial engines, folded wings, twin fins and the great teardrop radome. */
function tracer(out, d, nose, tail) {
  const { L, P } = frameOf(nose, tail),
    y = 1.9;
  if (d < 1) return tube(out, 'paint', [circle(...P(L * 0.42, 4.2, 0), 3.4, 6), circle(...P(L * 0.42, 5.2, 0), 3, 6)], WHITE);
  body(out, P, [[0, 0.5, 0.6, y], [L * 0.08, 0.95, 1.05, y], [L * 0.5, 1, 1.15, y + 0.05], [L * 0.98, 0.25, 0.4, y + 0.6]], WHITE, d);
  const n = pick(d, 6, 8, 12, 18);
  const lens = (k, h) => Array.from({ length: n }, (_, i) => {
    const t = (i / n) * 2 * Math.PI;
    return P(L * 0.42 + 4.6 * k * Math.cos(t), h, 3.1 * k * Math.sin(t));
  });
  tube(out, 'paint', [lens(0.55, 3.7), lens(0.95, 4.1), lens(1, 4.5), lens(0.9, 4.95), lens(0.45, 5.3)], WHITE);
  if (d > 1) for (const a of [0.24, 0.6]) box4(out, P, L * a, L * a + 0.5, -0.2, 0.2, y + 0.8, 4, WHITE, d);
  pair((s) => {
    body(out, P, [[L * 0.1, 0.5, 0.55, y + 0.3], [L * 0.16, 0.78, 0.8, y + 0.3], [L * 0.5, 0.45, 0.5, y + 0.2]], GREY, d, { w: s * 2.6 });
    plate(out, P, [[L * 0.22, y + 0.7, s * 0.8], [L * 0.44, y + 0.7, s * 0.8], [L * 0.42, y + 0.8, s * 4.1], [L * 0.24, y + 0.8, s * 4.1]], 0.3, [1, 0], WHITE, d);
    plate(out, P, [[L * 0.26, y + 0.7, s * 4.1], [L * 0.3, y + 2.6, s * 4], [L * 0.72, y + 2.4, s * 3.6], [L * 0.72, y + 0.9, s * 3.6]], 0.2, [0, 1], WHITE, d); // folded back
    plate(out, P, [[L * 0.84, y + 0.8, s * 0.2], [L * 0.98, y + 0.8, s * 0.2], [L * 0.98, y + 0.8, s * 3], [L * 0.88, y + 0.8, s * 3]], 0.16, [1, 0], WHITE, d);
    plate(out, P, [[L * 0.86, y + 0.2, s * 3], [L, y + 0.2, s * 3], [L * 1.0, y + 2.5, s * 3], [L * 0.9, y + 2.5, s * 3]], 0.16, [0, 1], WHITE, d);
    if (d > 1) for (const t of [0.4, 2.5, 4.6]) {
      const c = [L * 0.09, y + 0.3, s * 2.6],
        tip = [c[0] - 0.05, c[1] + 1.5 * Math.sin(t), c[2] + 1.5 * Math.cos(t)];
      rod(out, 'paint', P(...c), P(...tip), 0.16, MAST);
    }
  });
  canopy(out, P, L * 0.05, L * 0.1, 0.7, y + 0.75, 0.45, d);
  wheels(out, P, [[L * 0.08, 0, y], [L * 0.36, -2.6, y], [L * 0.36, 2.6, y]], d);
}
export function aircraft(out, d) {
  blackbird(out, d, [98.4, -11.9], [128, -11.7]);
  tomcat(out, d, [109.1, 4.6], [127.6, 9]);
  tracer(out, d, [67, 1.9], [73.6, 12]);
  // starboard bow: Intruder, Tiger, Cougar, Phantom, Skyhawk
  jet(out, d, { nose: [96, 1.8], tail: [110.2, 11.2], r: 1, y: 2.2, wing: [0.32, 0.56, 0.5, 0.62], half: 8, folded: 4, plane: [0.82, 0.94, 0.9, 0.98, 3], fin: [0.76, 0.94, 0.88, 0.98, 4.9], color: WHITE, finColor: PALE, tip: BLUE, seat: 0.12 });
  jet(out, d, { nose: [87.8, 1.2], tail: [98.6, 10.2], r: 0.7, y: 2, wing: [0.36, 0.62, 0.6, 0.74], half: 4.6, plane: [0.84, 0.96, 0.94, 1, 2.2], fin: [0.68, 0.92, 0.88, 0.99, 4], color: NAVY, tip: YELLOW, noseColor: YELLOW });
  jet(out, d, { nose: [80.8, 1.9], tail: [89.4, 13], r: 0.85, y: 1.9, wing: [0.32, 0.56, 0.6, 0.74], half: 5.2, plane: [0.86, 0.95, 0.94, 1, 2.6], fin: [0.72, 0.94, 0.92, 1, 3.7], color: BLACK });
  jet(out, d, { nose: [51.6, 1.6], tail: [64.2, 14.6], r: 1, y: 2.2, wing: [0.36, 0.74, 0.7, 0.8], half: 5.4, up: 0.3, wingY: -0.4, plane: [0.86, 0.97, 0.95, 1, 2.8], fin: [0.72, 0.95, 0.92, 1, 4.9], color: WHITE, tip: RED, seat: 0.16 });
  jet(out, d, { nose: [37.2, 3.2], tail: [45.8, 10.4], r: 0.7, y: 2.2, wing: [0.36, 0.68, 0.6, 0.7], half: 4.1, wingY: -0.4, plane: [0.84, 0.95, 0.92, 0.98, 1.7], fin: [0.72, 0.93, 0.88, 0.98, 4.5], color: PALE, tip: RED });
  // port side of the bow: Falcon, Kfir
  jet(out, d, { nose: [84.6, -10], tail: [98.3, -12.6], r: 0.75, y: 2, wing: [0.38, 0.72, 0.62, 0.73], half: 4.7, plane: [0.82, 0.95, 0.92, 0.99, 2.6], fin: [0.7, 0.93, 0.88, 0.98, 4.9], color: GREY, seat: 0.18 });
  jet(out, d, { nose: [70.4, -9.3], tail: [84, -11.9], r: 0.75, y: 2.2, wing: [0.36, 0.92, 0.86, 0.93], half: 4.1, wingY: -0.45, fin: [0.6, 0.94, 0.88, 0.99, 4.4], color: SAND, tip: GREEN });
  // helicopters and the Harrier across from the island
  copter(out, d, { nose: [50.1, -8.6], tail: [44.6, -19.6], r: 1.15, y: 2, color: WHITE, boom: WHITE, band: RED, blades: 3, wheelsOn: true });
  copter(out, d, { nose: [44.1, -9.1], tail: [39.2, -20.8], color: OLIVE, band: RED, boom: OLIVE });
  copter(out, d, { nose: [40, -8.4], tail: [34.9, -19], r: 0.75, color: OLIVE });
  copter(out, d, { nose: [35, -8.6], tail: [32.2, -18.4], color: GREEN });
  jet(out, d, { nose: [22.7, -8.1], tail: [27.4, -18.6], r: 0.95, y: 1.8, wing: [0.42, 0.68, 0.62, 0.74], half: 3.8, wingY: 0.5, up: -0.7, plane: [0.86, 0.96, 0.95, 1, 2.1], fin: [0.76, 0.94, 0.92, 1, 3.5], color: GREEN, seat: 0.12 });
  // angled deck: Etendard, Scimitar, MiG-17, MiG-21, Aermacchi
  jet(out, d, { nose: [-8.9, -17.2], tail: [0.9, -27.3], r: 0.75, y: 2, wing: [0.34, 0.6, 0.62, 0.74], half: 4.8, plane: [0.84, 0.94, 0.93, 0.99, 2.2], fin: [0.72, 0.93, 0.9, 0.99, 4.2], color: GREY });
  jet(out, d, { nose: [-18.2, -16.3], tail: [-8.4, -30.6], r: 1.05, y: 2.1, wing: [0.34, 0.64, 0.64, 0.78], half: 5.6, plane: [0.84, 0.95, 0.95, 1.01, 2.6], fin: [0.68, 0.92, 0.9, 1, 4.6], color: ISLAND_DARK, finColor: NAVY, tip: WHITE });
  jet(out, d, { nose: [-21.1, -15.2], tail: [-26.4, -25.4], r: 0.75, y: 1.8, wing: [0.28, 0.56, 0.66, 0.8], half: 4.8, plane: [0.86, 0.94, 0.95, 1, 1.6], fin: [0.64, 0.92, 0.9, 1, 3.8], color: BLUE });
  jet(out, d, { nose: [-36.6, -14.4], tail: [-31.4, -27.4], r: 0.65, y: 1.9, wing: [0.42, 0.76, 0.74, 0.77], half: 3.6, plane: [0.84, 0.93, 0.94, 1, 1.9], fin: [0.66, 0.92, 0.9, 0.99, 4.1], color: GREEN });
  jet(out, d, { nose: [-45.4, -15], tail: [-39.4, -23.6], r: 0.65, y: 1.6, wing: [0.38, 0.58, 0.44, 0.56], half: 5, wingY: -0.4, up: 0.4, plane: [0.84, 0.94, 0.88, 0.95, 2], fin: [0.76, 0.92, 0.9, 0.98, 3.9], color: NAVY, finColor: WHITE, seat: 0.18 });
}

// ---------------------------------------------------------------- the submarine Growler
const SUB = rgb('8b9397'),
  SAIL = rgb('838b90'),
  WEED = rgb('4b4a3e'),
  SUB_DECK = rgb('2f3134'),
  REGULUS = rgb('2e3540'),
  SHELTER = rgb('7d9391');
const STERN = 7.2; // her stern in x; u counts metres forward of it, 96.7 to the stem
const spine = (u) => -71.88 - 0.0147 * u; // her centre line in z, as the map lays her
/** Half-breadth at the water and crest of the pressure hull and ballast tanks, up to the hangars. */
const BEAM = [[0, 0.15], [4, 1], [10, 2], [18, 2.8], [28, 3.5], [40, 3.95], [70, 4]],
  CREST = [[0, 0.7], [5, 1.3], [10, 1.75], [20, 1.9], [45, 1.8], [70, 1.7]];
/** The casing over them: half-breadth at its foot and at the deck, height of the deck (it drops at the launcher). */
const FOOT = [[8.6, 1.3], [12, 1.9], [30, 2.5], [46, 2.8], [53, 2.95], [58, 3.6], [70, 3.75]],
  SIDE = [[8.6, 1], [12, 1.45], [30, 2], [46, 2.3], [53, 2.45], [58, 3.2], [70, 3.35]],
  WALK = [[8, 3.1], [53, 3.1], [56.5, 2.35], [70, 2.3]];
/** The bow over the two hangars: [u, half-breadth, half-breadth of the black deck, height, share of the breadth at the water]. */
const BOW = [[68.4, 4, 2.4, 6.05, 0.98], [74, 4.1, 2.4, 5.95, 0.98], [80, 4, 2.3, 5.75, 0.96], [85, 3.7, 2.1, 5.5, 0.92], [89, 3.15, 1.75, 5.3, 0.84], [92, 2.5, 1.35, 5.1, 0.74], [94.4, 1.65, 0.85, 4.85, 0.62], [95.9, 0.85, 0.42, 4.5, 0.5], [96.7, 0.15, 0.07, 3.7, 0.5]];
/** A ring across the submarine from half a section [w, y], foot to top; its edges count up the starboard side. */
const across = (u, half, rake = 0) => [...half.map(([w, y]) => [STERN + u + rake * y, y, spine(u) + w]), ...half.toReversed().map(([w, y]) => [STERN + u + rake * y, y, spine(u) - w])];
/** Colors of such rings: weed below the water line, a black top. */
const livery = (n, weed, top) => (i) => (i < 0 ? SUB : i === n - 1 ? top : i < weed || i >= 2 * n - 1 - weed ? WEED : SUB);
/** Half a ball with its flat side at c, bulging along `axis`. */
function dome(out, c, axis, r, color, d, { collar = 0, flat = OPEN } = {}) {
  const l = Math.hypot(...axis),
    e = axis.map((v) => v / l),
    u0 = cross(e, Math.abs(e[1]) > 0.7 ? [1, 0, 0] : [0, 1, 0]),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    v = cross(e, u),
    n = pick(d, 6, 6, 10, 16);
  const ring = (rr, h) => Array.from({ length: n }, (_, i) => {
    const t = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((x, k) => x + e[k] * h + rr * (u[k] * Math.cos(t) + v[k] * Math.sin(t)));
  });
  const steps = pick(d, [0, 45], [0, 45], [0, 30, 60], [0, 20, 40, 60, 78]).map((g) => (g * Math.PI) / 180);
  tube(out, 'steel', [...(collar ? [ring(r, 0)] : []), ...steps.map((g) => ring(r * Math.cos(g), collar + r * Math.sin(g)))], color, { a: false });
  face(out, 'steel', ring(r, 0), e.map((k) => -k), flat);
}
/** An upright slab of the outline [x, y], from z0 to z1. */
function slab(out, outline, z0, z1, color) {
  const area = outline.reduce((s, p, i) => {
      const q = outline[(i + 1) % outline.length];
      return s + p[0] * q[1] - q[0] * p[1];
    }, 0),
    at = (p, z) => [p[0], p[1], z];
  for (const [z, s] of [[z0, -1], [z1, 1]]) face(out, 'steel', outline.map((p) => at(p, z)), [0, 0, s], color);
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    face(out, 'steel', [at(p, z0), at(q, z0), at(q, z1), at(p, z1)], [Math.sign(area) * (q[1] - p[1]), Math.sign(area) * (p[0] - q[0]), 0], color);
  });
}
function growler(out, d) {
  // ballast tanks and pressure hull
  const fine = d > 1;
  const low = fine ? [[0.72, -2.5], [1, 0.15], [0.95, 0.55], [0.7, 0.86], [0.3, 1]] : [[0.72, -2.5], [1, 0.15], [0.7, 0.9]];
  const hullAt = (u) => across(u, low.map(([w, y]) => [w * table(BEAM, u), y < 0 || y === 0.15 ? y : y * table(CREST, u)]));
  tube(out, 'steel', pick(d, [0, 30, 70], [0, 12, 34, 70], [0, 5, 12, 22, 34, 70], [0, 2, 5, 8.5, 12, 17, 22, 28, 34, 40, 55, 70]).map(hullAt), livery(low.length, 1, SUB));
  // casing with its black deck, stepped down at the launcher
  const casing = (u, rake) => {
    const [f, s, h] = [FOOT, SIDE, WALK].map((t) => table(t, u));
    return across(u, fine ? [[f, 1], [s + 0.12, h - 0.32], [s, h]] : [[f, 1], [s, h]], rake);
  };
  tube(out, 'steel', [casing(8.6, 0.55), ...pick(d, [54, 70], [30, 53, 57, 70], [16, 30, 46, 53, 55, 57, 70], [12, 16, 22, 30, 38, 46, 50, 53, 54, 55, 56, 57, 60, 70]).map((u) => casing(u))], livery(fine ? 3 : 2, 0, SUB_DECK));
  // bow over the hangars
  const bowHalf = ([, w, t, h, k]) => (fine ? [[0.72 * k * w, -2.5], [k * w, 0.15], [w, 2.2], [0.97 * w, h - 1.9], [0.86 * w, h - 0.75], [t, h]] : [[0.72 * k * w, -2.5], [k * w, 0.15], [w, h - 1.6], [t, h]]);
  const bow = pick(d, [0, 3, 6, 8], [0, 3, 5, 7, 8], [0, 1, 3, 4, 5, 6, 7, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8]).map((i) => BOW[i]);
  tube(out, 'steel', bow.map((s) => across(s[0], bowHalf(s))), livery(fine ? 6 : 4, 1, SUB_DECK));
  // sail
  const plan = pick(d, [[60.3, 0.5], [55, 1.1], [49.4, 0.6]], [[60.4, 0.35], [58.6, 1], [52, 1.1], [49.4, 0.5]], [[60.45, 0.25], [59.6, 0.8], [57, 1.1], [52.5, 1.1], [49.4, 0.45]], [[60.5, 0.18], [60.25, 0.48], [59.6, 0.8], [58.5, 1.02], [57, 1.1], [52.5, 1.1], [50.6, 0.82], [49.4, 0.45]]);
  const zc = (x) => spine(x - STERN);
  const sail = (y, kx, kw) => [...plan.map(([x, w]) => [55.3 + (x - 55.3) * kx, y, zc(x) + w * kw]), ...plan.toReversed().map(([x, w]) => [55.3 + (x - 55.3) * kx, y, zc(x) - w * kw])];
  tube(out, 'steel', [sail(3, 1, 1), sail(13, 0.975, 0.88)], (i) => (i < 0 ? SUB_DECK : SAIL), { a: false });
  if (d < 1) return;
  // hangar doors: the port one closed, the starboard one swung up
  const x0 = STERN + 68.4,
    za = spine(68.4);
  dome(out, [73.5, 5.85, za + 2.2], [-0.2, 1, 0.12], 1.85, SUB, d, { collar: fine ? 0.25 : 0 });
  dome(out, [x0 + 0.05, 4, za - 1.75], [-1, 0, 0], 1.62, SUB, d, { collar: fine ? 0.5 : 0 });
  // Regulus missile nose up on its launcher
  const [nose, tail] = [[70, 8], [60.9, 4.32]],
    len = Math.hypot(nose[0] - tail[0], nose[1] - tail[1]),
    [fx, fy] = [(nose[0] - tail[0]) / len, (nose[1] - tail[1]) / len],
    M = (a, y, w) => [nose[0] - fx * a - fy * y, nose[1] - fy * a + fx * y, zc(65) + w];
  body(out, M, pick(d, [], [[0, 0.4, 0.4, 0], [3, 0.72, 0.72, 0], [len, 0.5, 0.5, 0]], [[0, 0.4, 0.4, 0], [1.4, 0.62, 0.62, 0], [3.4, 0.72, 0.72, 0], [7, 0.72, 0.72, 0], [len, 0.5, 0.5, 0]], [[0, 0.38, 0.38, 0], [0.7, 0.52, 0.52, 0], [1.7, 0.65, 0.65, 0], [3.4, 0.72, 0.72, 0], [7, 0.72, 0.72, 0], [8.6, 0.64, 0.64, 0], [len, 0.48, 0.48, 0]]), REGULUS, d, { sides: pick(d, 4, 5, 8, 12) });
  if (!fine) return;
  body(out, M, [[-0.03, 0.27, 0.27, 0], [0.1, 0.27, 0.27, 0]], TYRE, d, { sides: 8 });
  plate(out, M, [[8, 0.55, 0], [len - 0.1, 0.4, 0], [len + 0.75, 1.9, 0], [len - 0.1, 1.9, 0]], 0.12, [0, 1], REGULUS, d);
  pair((s) => {
    plate(out, M, [[3, -0.2, s * 0.6], [5.6, -0.2, s * 0.6], [5.9, -0.2, s * 1.5], [4.1, -0.2, s * 1.5]], 0.12, [1, 0], REGULUS, d);
    plate(out, M, [[4.1, -0.2, s * 1.5], [5.9, -0.2, s * 1.5], [6.4, 1.1, s * 1.4], [5.5, 1.1, s * 1.4]], 0.1, [0, 1], REGULUS, d);
  });
  box4(out, M, 1.6, len - 1.2, -0.42, 0.42, -1.32, -0.8, SAIL, d);
  tube(out, 'steel', [circle(64.9, 2.2, zc(64.9), 1.9, pick(d, 6, 6, 10, 18)), circle(64.9, 2.5, zc(64.9), 1.9, pick(d, 6, 6, 10, 18))], OPEN, { a: false });
  box(out, 'steel', 64, 65.8, 2.4, 4.35, zc(65) - 0.75, zc(65) + 0.75, SAIL, false);
  // the open hangar, and the bulwarks that run aft from the bow
  face(out, 'steel', Array.from({ length: pick(d, 6, 6, 10, 16) }, (_, i, t = ((i + 0.5) / pick(d, 6, 6, 10, 16)) * 2 * Math.PI) => [x0 - 0.04, 4 + 1.62 * Math.sin(t), za + 1.75 + 1.62 * Math.cos(t)]), [-1, 0, 0], OPEN);
  pair((s) => {
    const [a, b] = [spine(63) + s * 3.42, spine(63) + s * 3.56].sort((p, q) => p - q);
    slab(out, [[x0 + 0.1, 2], [x0 + 0.1, 5.3], [74.8, 4.4], [73.4, 3.8], [71.6, 3.55], [67.8, 3.45], [65.6, 2.3], [65.6, 2]], a, b, SUB);
  });
  // masts, and what stands out from the sail
  rod(out, 'steel', [55.7, 12.9, zc(55.7)], [55.7, 14.9, zc(55.7)], 0.55, SAIL, { caps: true });
  rod(out, 'steel', [55.9, 14.9, zc(55.9)], [55.9, 16.4, zc(55.9)], 0.2, MAST, { caps: true });
  rod(out, 'steel', [52.3, 12.9, zc(52.3)], [52.3, 14.3, zc(52.3)], 0.22, MAST);
  box(out, 'steel', 52, 52.6, 14.3, 14.75, zc(52.3) - 0.65, zc(52.3) + 0.65, MAST);
  rod(out, 'steel', [50.6, 12.9, zc(50.6)], [50.6, 13.5, zc(50.6)], 0.9, SAIL, { caps: true });
  rod(out, 'steel', [49.9, 10.4, zc(49.4)], [48.2, 10.7, zc(48.4)], 0.8, SAIL, { h: 0.6, caps: true });
  pair((s) => write(out, '577', s > 0 ? (v, y) => [53.2 + v, 4.7 + y, zc(54.4) + 1.12] : (v, y) => [55.7 - v, 4.7 + y, zc(54.4) - 1.12], [0, 0, s], { w: 0.62, h: 1, gap: 0.3, t: 0.17 }));
  // glass shelter over the way down, rails along the deck
  box(out, 'glass', 17.6, 21, 3.1, 5.7, zc(19.3) - 1.05, zc(19.3) + 1.05, SHELTER, false);
  pair((s) => railing(out, [22.6, 30, 38, 46, 53, 59.5].map((x) => [x, zc(x) + s * (table(SIDE, x - STERN) - 0.12)]), 3.1, 1.05, d, 2.6));
  // slot of the folded bow plane
  const skinAt = (u, y, s, lift = 0.05) => {
    const i = Math.min(BOW.length - 2, BOW.findIndex((b, k) => k + 1 < BOW.length && u < BOW[k + 1][0])),
      k = (u - BOW[i][0]) / (BOW[i + 1][0] - BOW[i][0]),
      half = bowHalf(BOW[i]).map((p, j) => mix(p, bowHalf(BOW[i + 1])[j], k)),
      j = half.findIndex((p) => p[1] > y);
    return [STERN + u, y, spine(u) + s * (mix(half[j - 1], half[j], (y - half[j - 1][1]) / (half[j][1] - half[j - 1][1]))[0] + lift)];
  };
  pair((s) => {
    for (const [y, t, a, b] of [[0.4, 2.2, 85.8, 85.35], [2.2, 3.2, 85.35, 85.1]]) face(out, 'steel', [skinAt(a, y, s), skinAt(a + 0.55, y, s), skinAt(b + 0.55, t, s), skinAt(b, t, s)], [0, 0, s], OPEN);
    write(out, 'NAVY', (v, y) => M(s > 0 ? 9.25 - v : 6.75 + v, y - 0.3, s * 0.74), [0, 0, s], { w: 0.5, h: 0.6, gap: 0.18, t: 0.12 });
  });
  if (d < 3) return;
  // flood slots along casing and bow, windows of the bridge, thin aerials
  pair((s) => {
    for (let u = 17; u < 51; u += 1.35) {
      const [f, w, h] = [FOOT, SIDE, WALK].map((t) => table(t, u)),
        at = (x, y) => [STERN + x, y, spine(x) + s * (f + ((w + 0.12 - f) * (y - 1)) / (h - 1.32) + 0.03)];
      face(out, 'steel', [at(u, 2.12), at(u + 0.32, 2.12), at(u + 0.32, 2.45), at(u, 2.45)], [0, 0.2, s], OPEN);
    }
    for (let u = 70; u < 84; u += 1.15) face(out, 'steel', [skinAt(u, 0.6, s), skinAt(u + 0.32, 0.6, s), skinAt(u + 0.32, 1.25, s), skinAt(u, 1.25, s)], [0, 0, s], OPEN);
    for (const x of [58.7, 59.25]) face(out, 'glass', [[x, 12.2], [x + 0.4, 12.2], [x + 0.4, 12.7], [x, 12.7]].map(([a, y]) => [a, y, zc(a) + s * (1.02 - (a - 58.5) * 0.2 - 0.04)]), [0, 0, s], GLASS);
  });
  rod(out, 'paint', [57.4, 12.9, zc(57.4) + 0.3], [57.4, 17.4, zc(57.4) + 0.3], 0.07, MAST);
  tube(out, 'paint', [circle(53.4, 12.9, zc(53.4), 0.32, 8), circle(53.4, 13.4, zc(53.4), 0.32, 8), circle(53.4, 13.65, zc(53.4), 0.14, 8)], WHITE, { a: false });
}

// ---------------------------------------------------------------- the Concorde at the end of the pier
const PIER = 1.15; // the pier's deck over the World's river, level with the avenue
function concorde(out, d) {
  const { L, P } = frameOf([-91.2, -57.6], [-152, -47.3], PIER),
    y = 5.3, // axis of the body
    fine = d > 1;
  const hullStations = [[0, 0.04, 0.04, y - 0.35], [2, 0.3, 0.28, y - 0.28], [5, 0.72, 0.72, y - 0.15], [7.6, 1.02, 1.1, y - 0.03], [9.6, 1.25, 1.45, y], [13, 1.44, 1.66, y], [46, 1.44, 1.66, y], [51, 1.2, 1.35, y + 0.2], [56, 0.72, 0.8, y + 0.5], [60, 0.25, 0.28, y + 0.72], [L, 0.04, 0.04, y + 0.8]];
  body(out, P, pick(d, [0, 5, 6, 10], [0, 3, 5, 6, 8, 10], [0, 2, 3, 5, 6, 7, 8, 10], hullStations.map((_, i) => i)).map((i) => hullStations[i]), WHITE, d, { sides: pick(d, 4, 6, 10, 14) });
  // ogival wing: stations across the span with leading and trailing edge, thin and drooping to the tip
  const span = [[1.2, 16.8, 48.1], [2.3, 21.5, 48], [4.1, 28.2, 47.9], [6.8, 34.4, 47.6], [8.6, 37.2, 47.4], [10.6, 40.3, 47.2], [12, 42.6, 47.1], [12.7, 45.2, 46.9]],
    lie = (w) => y - 1.1 - 0.5 * (w / 12.7) ** 2,
    wing = pick(d, [0, 3, 7], [0, 2, 4, 7], [0, 1, 2, 3, 5, 6, 7], span.map((_, i) => i)).map((i) => span[i]);
  pair((s) => {
    for (let i = 0; i + 1 < wing.length; i++) {
      const rib = ([w, a, b], up) => {
        const thick = fine ? 0.55 * (1 - w / 14) * up : 0;
        return [P(a, lie(w) - 0.12, s * w), P(a + (b - a) * 0.45, lie(w) + thick * 0.5, s * w), P(b, lie(w), s * w)];
      };
      for (const up of [1, -1]) {
        const [r0, r1] = [rib(wing[i], up), rib(wing[i + 1], up)];
        if (fine) for (const k of [0, 1]) face(out, 'paint', [r0[k], r0[k + 1], r1[k + 1], r1[k]], [0, up, 0], WHITE);
        else face(out, 'paint', [r0[0], r0[2], r1[2], r1[0]], [0, up, 0], WHITE);
      }
    }
    // engines in pairs under the wing, dark at both ends
    const ring = (a, y0, y1) => [P(a, y0, s * 3.7), P(a, y0, s * 6.5), P(a, y1, s * 6.5), P(a, y1, s * 3.7)];
    if (d > 0) tube(out, 'paint', [ring(36.6, y - 2.95, y - 1.35), ring(43, y - 3.15, y - 1.35), ring(49.6, y - 2.75, y - 1)], (i) => (i < 0 ? TYRE : PALE));
    if (fine) for (const a of [36.55, 49.65]) face(out, 'paint', [P(a, y - 3, s * 5), P(a, y - 3, s * 5.2), P(a, y - 1.2, s * 5.2), P(a, y - 1.2, s * 5)], sub(P(a, 0, 0), P(43, 0, 0)), PALE);
  });
  // fin with its dorsal fillet, red and blue bands across it
  plate(out, P, [[41, y + 1.4, 0], [46.3, y + 2.9, 0], [56.3, y + 2.9, 0], [56.6, y + 0.8, 0]], 0.3, [0, 1], WHITE, d);
  plate(out, P, [[46.3, y + 2.9, 0], [51, 12.2, 0], [55.4, 12.2, 0], [56.3, y + 2.9, 0]], 0.24, [0, 1], WHITE, d);
  if (!fine) return;
  const front = (h) => (h < 8.2 ? 46.3 - ((8.2 - h) * 5.3) / 1.5 : 46.3 + ((h - 8.2) * 4.7) / 4),
    back = (h) => 56.3 - ((h - 8.2) * 0.9) / 4;
  pair((s) => {
    for (const [h, t, color] of [[10.4, 0.85, RED], [9.4, 0.8, NAVY], [8.35, 0.9, RED]]) {
      const [f, b] = [h - 0.3, h + 0.15];
      face(out, 'paint', [P(front(f) + 0.25, f, s * 0.17), P(back(b) - 0.1, b, s * 0.17), P(back(b + t) - 0.1, b + t, s * 0.17), P(front(f + t) + 0.25, f + t, s * 0.17)], sub(P(50, 9, s), P(50, 9, 0)), color);
    }
    // the airline's ribbon by the forward door, and the cabin windows
    const side = (a, h) => P(a, y + h, s * (1.44 * Math.sqrt(1 - (h / 1.66) ** 2) + 0.05)),
      out2 = sub(P(20, 0, s), P(20, 0, 0));
    face(out, 'paint', [side(13, 0.5), side(15.6, 0.7), side(15.8, 1.05), side(13, 0.95)], out2, RED);
    for (const [h, t, a, b] of [[0.4, 0.05, 13, 13.3], [0.05, -0.35, 13.3, 13.65], [-0.35, -0.8, 13.65, 14.1]]) face(out, 'paint', [side(a, h), side(a + 0.5, h), side(b + 0.5, t), side(b, t)], out2, NAVY);
    // windscreen and side windows of the cockpit
    const skinOf = (a, g) => P(a, y - 0.01 + (1.15 + (a - 7.6) * 0.175) * Math.sin(g), s * (1.07 + (a - 7.6) * 0.115) * Math.cos(g));
    for (const [a, b, g0, g1, lean] of [[7.75, 8.75, 1.08, 1.5, 0.15], [7.95, 8.85, 0.66, 1.04, 0.3], [8.95, 9.55, 0.66, 1.0, 0.25]]) face(out, 'glass', [skinOf(a, g0), skinOf(b, g0), skinOf(b + lean, g1), skinOf(a + lean, g1)], sub(skinOf(a, (g0 + g1) / 2), P(a, y, 0)), GLASS);
    if (d > 2) for (let a = 17; a < 46; a += 0.95) if (Math.abs(a - 30.8) > 0.8) face(out, 'glass', [side(a, 0.32), side(a + 0.24, 0.32), side(a + 0.24, 0.5), side(a, 0.5)], out2, GLASS);
  });
  // undercarriage: twin nose wheels, a bogie of four under each wing
  const wheel = (a, w, r) => {
    const n = pick(d, 6, 6, 8, 14),
      ring = (v) => Array.from({ length: n }, (_, i, t = ((i + 0.5) / n) * 2 * Math.PI) => P(a + r * Math.cos(t), r - 0.15 + r * Math.sin(t), v));
    tube(out, 'paint', [ring(w - r * 0.32), ring(w + r * 0.32)], TYRE);
  };
  rod(out, 'paint', P(18.3, 0.3, 0), P(18, y - 1.4, 0), 0.3, PALE);
  for (const w of [-0.35, 0.35]) wheel(18.3, w, 0.42);
  pair((s) => {
    rod(out, 'paint', P(35.9, 0.5, s * 3.1), P(35.5, y - 1.2, s * 3.1), 0.4, PALE);
    for (const a of [35.1, 36.7]) for (const w of [-0.36, 0.36]) wheel(a, s * 3.1 + w, 0.6);
  });
}

// ---------------------------------------------------------------- Pier 86
const [ASPHALT, BAND, BRICK, BRICK_DARK, WALLS, PANEL, FIN, ROOFING, CANOPY, PLANT] = ['a8a39c', 'cfcac1', 'cfa693', 'b48b78', 'a59f93', 'dfe2e2', '2f6fa6', '6a6c6f', '94b8a6', '5d7346'].map(rgb);
/** The pier as mapped, from its north corner on land round its river end; the last 14 m slope to the esplanade. */
const PIER_EDGE = [[151.5, -65.2], [151.2, -19], [45.4, -18.6], [-28.4, -18.5], [-153.7, -19.8], [-153, -60.9], [-152, -63.9], [-148, -66], [-144.5, -66.6], [34.2, -63.9]];
const FAR = 137;
const slab2 = (out, x0, x1, z0, z1, y, color) => face(out, 'paving', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, 1, 0], color);
function pier(out, d) {
  const body2 = PIER_EDGE.map(([x, z]) => [Math.min(x, FAR), z]);
  extrude(out, 'paving', body2, -3, PIER, WALLS, { topColor: ASPHALT });
  face(out, 'paving', [[FAR, PIER, -65], [151.5, 0.55, -65.2], [151.2, 0.55, -19], [FAR, PIER, -19]], [0, 1, 0], ASPHALT);
  for (const [z, s] of [[-65.1, -1], [-19, 1]]) face(out, 'paving', [[FAR, -3, z], [151.4, -3, z], [151.4, 0.55, z], [FAR, PIER, z]], [0, 0, s], WALLS);
  // brick along the north side and round the river end
  const y = PIER + 0.06;
  face(out, 'paving', [[-144.4, y, -66.2], [100, y, -64.6], [100, y, -56], [-144.4, y, -56.4]], [0, 1, 0], BRICK);
  face(out, 'paving', [[-144.4, y, -66.2], [-144.4, y, -20.2], [-153.2, y, -20.2], [-152.6, y, -60.9], [-151.6, y, -63.7], [-147.8, y, -65.7]], [0, 1, 0], BRICK);
  if (d < 1) return;
  // paler strips laid along the pier, breaking joint
  const strips = pick(d, 0, 3, 8, 8),
    pitch = 33 / strips;
  for (let i = 0; i < strips; i++) {
    const z = -54.6 + pitch * i;
    for (let x = -142 + (i % 3) * 9; x < 132; x += pick(d, 31, 62, 31, 31)) slab2(out, x, Math.min(x + pick(d, 27, 56, 27, 27), 135), z, z + pitch * 0.42, y, BAND);
  }
  for (const x of [-60, 22, 78]) slab2(out, x, x + 2.6, -56, -20, y + 0.05, BRICK_DARK);
  // kerb and rail along the water
  const curb = [[136, -64.9], [34.2, -63.6], [-144.4, -66.2], [-147.8, -65.6], [-151.6, -63.6], [-152.6, -60.8], [-153.3, -20.2], [-140, -20.1]];
  if (d > 1) for (let i = 0; i + 1 < curb.length; i++) rod(out, 'paving', [curb[i][0], PIER + 0.15, curb[i][1]], [curb[i + 1][0], PIER + 0.15, curb[i + 1][1]], 0.45, WALLS, { h: 0.5 });
  if (d > 1) railing(out, curb, PIER + 0.3, 1.1, d, 3.2);
  // piles under the edge
  if (d > 1) for (let x = -148; x < 134; x += pick(d, 0, 0, 12, 6)) box(out, 'paving', x - 0.4, x + 0.4, -3, 0.7, -66.9 + (x + 148) * 0.0098, -65.6 + (x + 148) * 0.0098, WALLS, false);
  stairs(out, d);
  visitors(out, d);
  // the shed beside the second stair, the shelter by the submarine
  box(out, 'steel', -42, -31.2, PIER - 0.2, 7.4, -42.6, -32.2, HULL_SHADE, false);
  for (const [z, s] of [[-43.1, -1], [-31.7, 1]]) face(out, 'paint', [[-42.6, 7.3, z], [-30.6, 7.3, z], [-30.6, 9.2, -37.4], [-42.6, 9.2, -37.4]], [0, 1, s * 0.3], TENT);
  for (const [x, s] of [[-42.02, -1], [-31.18, 1]]) face(out, 'steel', [[x, 7.4, -42.6], [x, 7.4, -32.2], [x, 9.1, -37.4]], [s, 0, 0], HULL_SHADE);
  box(out, 'paint', 72.5, 96.8, PIER - 0.2, 4, -62, -54.5, TENT_SHADE, false);
  for (const [z, s] of [[-62.4, -1], [-54.1, 1]]) face(out, 'paint', [[72.1, 3.9, z], [97.2, 3.9, z], [97.2, 5.6, -58.25], [72.1, 5.6, -58.25]], [0, 1, s * 0.4], TENT);
  for (const [x, s] of [[72.48, -1], [96.82, 1]]) face(out, 'paint', [[x, 4, -62], [x, 4, -54.5], [x, 5.5, -58.25]], [s, 0, 0], TENT_SHADE);
  if (d > 1) for (let x = 74; x < 95; x += 4.2) for (const z of [-62.05, -54.45]) face(out, 'glass', [[x, 1.9, z], [x + 2.8, 1.9, z], [x + 2.8, 3.4, z], [x, 3.4, z]], [0, 0, z < -58 ? -1 : 1], GLASS);
  // sails over the way in from the avenue
  for (const z of [-55, -46, -37]) {
    const [x0, x1, z0, z1, h] = [138.6, 147, z - 4.3, z + 4.3, 4.2],
      tip = [142.8, 7.4, z];
    const corners = [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]];
    corners.forEach((c, i) => {
      face(out, 'paint', [c, corners[(i + 1) % 4], tip], [0, 1, 0], TENT);
      if (d > 1) rod(out, 'steel', [c[0], 0.3, c[2]], c, 0.18, MAST);
    });
  }
  if (d < 2) return;
  // tables with benches under the flagpoles, and the plants at the river end
  for (let i = 0; i < 12; i++) {
    const x = -96 + i * 15.6;
    for (const o of [-2.4, 1.6]) {
      box(out, 'paint', x + o, x + o + 2.2, PIER + 0.62, PIER + 0.76, -61.6 + (i % 2) * 1.6, -60.7 + (i % 2) * 1.6, TENT);
      if (d > 2) for (const w of [-0.75, 1.15]) box(out, 'paint', x + o, x + o + 2.2, PIER + 0.34, PIER + 0.44, -61.6 + (i % 2) * 1.6 + w, -61.2 + (i % 2) * 1.6 + w, TENT_SHADE);
      box(out, 'steel', x + o + 0.95, x + o + 1.25, PIER, PIER + 0.62, -61.3 + (i % 2) * 1.6, -61 + (i % 2) * 1.6, MAST, false);
    }
    if (i % 2 === 0) {
      rod(out, 'steel', [x - 5, PIER, -64], [x - 5, PIER + 10.5, -64], 0.16, PALE);
      face(out, 'paint', [[x - 5, PIER + 8.6, -64], [x - 2.6, PIER + 8.4, -63.7], [x - 2.6, PIER + 9.9, -63.7], [x - 5, PIER + 10.1, -64]], [0, 0, 1], i % 4 ? FIN : RED);
    }
  }
  for (const [x, z, r, h] of [[-142.6, -56.2, 2.6, 5], [-139.8, -38, 3.1, 5.4], [-136.6, -33, 2.4, 4.6], [-147, -26, 2.4, 4.4], [104, -57, 2.8, 5.6], [112, -60, 2.5, 5], [120, -57.5, 2.7, 5.4], [129, -60, 2.6, 5]]) {
    const n = pick(d, 0, 0, 5, 8);
    rod(out, 'steel', [x, PIER, z], [x, PIER + h * 0.45, z], 0.24, BRICK_DARK);
    tube(out, 'paving', [circle(x, PIER + h * 0.36, z, r * 0.55, n), circle(x, PIER + h * 0.58, z, r, n, 0), circle(x, PIER + h * 0.85, z, r * 0.74, n), circle(x, PIER + h, z, r * 0.25, n, 0)], PLANT);
  }
}

/** Four open steel stairs with roofs of pale green glass, each with its bridge to the hangar deck. */
function stairs(out, d) {
  for (const [x, z, size] of [[-80.3, -37.6, 8.6], [-23.4, -38.2, 8.6], [37.9, -36.8, 8.6], [62.5, -37.6, 10.4]]) {
    const [h, roof] = [size / 2, 12.4];
    for (const a of [-1, 1]) for (const b of d > 1 ? [-1, 1] : [a]) rod(out, 'steel', [x + a * (h - 1), PIER, z + b * (h - 1)], [x + a * (h - 1), roof, z + b * (h - 1)], 0.36, ISLAND_DARK);
    box(out, 'paint', x - h, x + h, roof, roof + 0.28, z - h, z + h, CANOPY);
    if (d > 1) for (const o of [-0.5, 0, 0.5]) for (const along of [0, 1]) box(out, 'steel', x + (along ? -h : o * size - 0.1), x + (along ? h : o * size + 0.1), roof - 0.3, roof, z + (along ? o * size - 0.1 : -h), z + (along ? o * size + 0.1 : h), ISLAND_DARK);
    if (d < 2) {
      box(out, 'steel', x - 1.3, x + 1.3, HANGAR - 0.35, HANGAR, z - h + 1, -13.6, HULL_SHADE);
      continue;
    }
    // landings and flights
    box(out, 'steel', x - h + 0.8, x + h - 0.8, HANGAR - 0.3, HANGAR, z - 1.2, z + h - 0.8, HULL_SHADE);
    box(out, 'steel', x + h - 2.6, x + h - 0.8, 4.4, 4.7, z - h + 0.8, z - 1.2, HULL_SHADE);
    const flight = (x0, y0, x1, y1, z0, z1) => {
      const q = [[x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0]];
      face(out, 'steel', q, [0, 1, 0], HULL_SHADE);
      face(out, 'steel', q.map(([a, b, c]) => [a, b - 0.35, c]), [0, -1, 0], HULL_SHADE);
      for (const c of [z0, z1]) face(out, 'steel', [[x0, y0 - 0.35, c], [x1, y1 - 0.35, c], [x1, y1 + 1, c], [x0, y0 + 1, c]], [0, 0, c === z0 ? -1 : 1], ISLAND);
    };
    flight(x - h + 0.9, PIER, x + h - 2.6, 4.7, z - h + 0.8, z - h + 2.4);
    flight(x + h - 2.6, 4.7, x - h + 1.2, HANGAR, z - 2.9, z - 1.3);
    // the bridge
    box(out, 'steel', x - 1.3, x + 1.3, HANGAR - 0.35, HANGAR, z + h - 0.8, -13.6, HULL_SHADE);
    for (const a of [-1.3, 1.3]) face(out, 'steel', [[x + a, HANGAR, z + h - 0.8], [x + a, HANGAR, -15], [x + a, HANGAR + 1.1, -15], [x + a, HANGAR + 1.1, z + h - 0.8]], [a, 0, 0], ISLAND);
    railing(out, [[x - h + 0.9, z - 1.1], [x - h + 0.9, z + h - 0.9], [x + h - 0.9, z + h - 0.9], [x + h - 0.9, z - 1.1]], HANGAR, 1.1, d, 2);
  }
}

/** The visitor building at the foot of the pier: white panels, a blue wall standing through it, dark roofs. */
function visitors(out, d) {
  const g = PIER - 0.2;
  box(out, 'paint', 85.9, 124.5, g, 11.6, -32.4, -20, PANEL, false);
  box(out, 'paint', 85.9, 124.5, g, 10.4, -44.8, -33.2, PANEL, false);
  box(out, 'glass', 124.5, 130.2, g, 9, -44.8, -30.3, GLASS, false);
  box(out, 'paint', 84.9, 128.4, g, 12.9, -33.3, -32.3, FIN, false);
  slab2(out, 86.4, 124, -31.9, -20.5, 11.66, ROOFING);
  slab2(out, 86.4, 124, -44.3, -33.8, 10.46, ROOFING);
  slab2(out, 125, 129.8, -44.4, -30.8, 9.06, FIN);
  if (d < 2) return;
  for (const [x, z, w, l, h] of [[92, -28, 5, 3, 2], [99, -24.5, 3, 2.6, 1.6], [104.5, -29, 6, 3, 1.8], [113, -25, 4, 3, 2.1], [118, -29.4, 2.6, 2.6, 1.4]]) box(out, 'steel', x, x + w, 11.6, 11.6 + h, z, z + l, PALE, false);
  const west = (z0, z1, y0, y1, color, slot = 'glass') => face(out, slot, [[85.82, y0, z0], [85.82, y0, z1], [85.82, y1, z1], [85.82, y1, z0]], [-1, 0, 0], color);
  west(-43.6, -34.4, g, 3.4, OPEN);
  west(-43.6, -34.4, 4.7, 6.9, GLASS);
  west(-43.6, -34.4, 8.3, 9.5, GLASS);
  west(-30.2, -23.4, 5.8, 8.8, GLASS);
  west(-27.6, -25, g, 3.4, OPEN);
  face(out, 'paint', [[86, 4.1, -44.4], [82.4, 3.7, -44.4], [82.4, 3.7, -33.6], [86, 4.1, -33.6]], [0, 1, 0], TENT);
  face(out, 'paint', [[86, 4, -44.4], [82.4, 3.6, -44.4], [82.4, 3.6, -33.6], [86, 4, -33.6]], [0, -1, 0], TENT_SHADE);
  const bays = pick(d, 0, 0, 5, 9);
  for (let i = 0; i < bays; i++) {
    const [x0, x1] = [87 + (36.6 * i) / bays, 87 + (36.6 * (i + 0.84)) / bays];
    for (const [y0, y1] of [[1.6, 4.4], [5, 7], [8.1, 9.5]]) face(out, 'glass', [[x0, y0, -44.88], [x1, y0, -44.88], [x1, y1, -44.88], [x0, y1, -44.88]], [0, 0, -1], GLASS);
  }
  // seams between the panels
  if (d > 2) for (let x = 89; x < 124; x += 4) face(out, 'paint', [[x - 0.05, g, -19.93], [x + 0.05, g, -19.93], [x + 0.05, 11.5, -19.93], [x - 0.05, 11.5, -19.93]], [0, 0, 1], TENT_BAND);
}

export const parts = { hull, camouflage, decks, fittings, letters, island, tents, aircraft, growler, pier, concorde };
/**
 * Undersides hang over the river, whose light is blue and dim; the World lights them as if over dry
 * ground, which turned the gray under the angled deck to mustard. Their paint makes up for it.
 */
const OVER_WATER = [0.7, 0.79, 1.12];
const overWater = (out) =>
  new Proxy(out, {
    get(to, name) {
      const method = to[name];
      if (typeof method !== 'function') return method;
      const color = { addTriangle: 5, addQuad: 5, addConvexPolygon: 5 }[name];
      if (color === undefined) return method.bind(to);
      return (...args) => {
        const down = Math.min(1, Math.max(0, (-args[3][1] - 0.15) / 0.45));
        if (down > 0) args[color] = args[color].map((v, i) => Math.min(1, v * (1 + down * (OVER_WATER[i] - 1))));
        return method.apply(to, args);
      };
    },
  });
const build = (d) => (out) => Object.values(parts).forEach((draw) => draw(overWater(out), d));
export const raw = { skyline: build(0), district: build(1), street: build(2), closeup: build(3) };
const OVER = ['paint', 'glass'];
export const buildSkyline = grown(raw.skyline, 1000, OVER);
export const buildDistrict = grown(raw.district, 4000, OVER);
export const buildStreet = grown(raw.street, 16000, OVER);
export const buildCloseup = grown(raw.closeup, 64000, OVER);
