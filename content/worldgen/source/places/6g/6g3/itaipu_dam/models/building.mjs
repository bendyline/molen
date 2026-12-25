/**
 * Itaipu Dam on the Paraná between Brazil and Paraguay (1975-1984), from the spillway in the west to the
 * end of the earth dam in the east: fourteen gates over three chutes, the buttress dam that curves from
 * them to the river, the hollow-gravity main dam with sixteen white penstocks and the flat diversion
 * structure with four more, the powerhouse at their foot with its two assembly halls, control building
 * and gantry cranes, a second run of buttresses and the long bank of dark basalt.
 *
 * Frame (footprint.json): the origin is on the upstream edge of the main dam, +X runs along it to the left
 * (Brazilian) bank and +Z downstream. Y = 0 is 100 m above sea level, so `el(225)` is the crest, `el(144)`
 * the deck of the powerhouse and `el(105)` the river. The plan is OpenStreetMap's; spacings and heights
 * between the published levels are read from an aerial photograph with a fitted camera. The spillway is
 * drawn in a frame of its own (`GATES`). Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** Draws through a rotation about Y (`turn` degrees, +Z toward +X) and a shift; `flip` mirrors x first. */
function placed(out, { x = 0, y = 0, z = 0, turn = 0, flip = false } = {}) {
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    k = flip ? -1 : 1;
  const n = (v) => [k * v[0] * c + v[2] * s, v[1], -k * v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  const q = (p) => (flip ? [m(p[0]), ...p.slice(1).reverse().map(m)] : p.map(m));
  const t = (uv) => (flip && Array.isArray(uv) ? [uv[0], ...uv.slice(1).reverse()] : uv);
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, q(p), n(v), t(uv), color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, q(p), n(v), t(uv), color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => {
        const w = r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
        return flip ? w.reverse() : w;
      };
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  rock: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.98 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const el = (metres) => metres - 100;
const CREST = el(225),
  BAND = el(213),
  HEAD = el(204),
  DECK = el(144),
  LAKE = el(217),
  SILL = el(200),
  FOOT = el(80);
const SLOPE = 0.55;
/** Width of the crest road and the line of its downstream edge on the straight part. */
const ROAD = 16,
  EDGE = 36,
  BAY = 17;

const FACE = rgb('958b7f'),
  TOP = rgb('b0a99f'),
  PAVING = rgb('a8a298'),
  RECESS = rgb('4b4640'),
  WET = rgb('7a7268'),
  PALE = rgb('b3aca1'),
  ROOF = rgb('aaa59c'),
  BROWN = rgb('7d5f52'),
  YARD = rgb('92796a'),
  PIPE = rgb('e9ebe8'),
  RUST = rgb('7d3b2c'),
  ORANGE = rgb('a8472c'),
  CABIN = rgb('c9c2b2'),
  VOID = rgb('2f2d2b'),
  CHUTE = rgb('6a6257'),
  POOL = rgb('3d5a5e'),
  BASALT = rgb('5c534b'),
  EARTH = rgb('7a735a'),
  ASPHALT = rgb('6f6a66');

/** The same number between 0 and 1 for the same pair, and a colour made that much lighter or darker. */
const hash = (i, j) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const shade = (c, k) => c.map((v) => Math.min(1, v * k));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// ------------------------------------------------------------------------------------ lines in plan

/** Points every `step` metres along a polyline, each with the normal to its right (downstream). */
function stations(line, step) {
  const lengths = [0];
  for (let i = 0; i + 1 < line.length; i++)
    lengths.push(lengths[i] + Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]));
  const n = Math.max(1, Math.round(lengths.at(-1) / step));
  const points = range(n + 1).map((k) => {
    const s = (lengths.at(-1) * k) / n;
    const i = Math.min(line.length - 2, Math.max(0, lengths.findIndex((l) => l > s) - 1));
    const j = lengths.findIndex((l) => l > s) < 0 ? line.length - 2 : i;
    return lerp(line[j], line[j + 1], (s - lengths[j]) / (lengths[j + 1] - lengths[j]));
  });
  return points.map((p, k) => {
    const a = points[Math.max(0, k - 1)],
      b = points[Math.min(n, k + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { p, n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], t: k / n };
  });
}
/** The point t of the way from station a to station b, at height y, d metres downstream of the line. */
const spot = (a, b, t, y, d) => {
  const p = lerp(a.p, b.p, t),
    n = lerp(a.n, b.n, t);
  return [p[0] + n[0] * d, y, p[1] + n[1] * d];
};

/** The upstream edge of the right wing, from the spillway to the main dam (OpenStreetMap). */
export const WING = [
  [-659.1, 861.2], [-699.6, 760.5], [-714.9, 706.5], [-727.8, 653.8], [-740.6, 575.4], [-743.2, 493.5], [-740.2, 441.2], [-738.1, 413.6],
  [-730.1, 365.1], [-715.1, 296.8], [-692.3, 226.2], [-672.3, 177.5], [-656.6, 145.3], [-645.7, 127.8], [-632.9, 110.1], [-619.5, 95.7],
  [-604.7, 81.9], [-570.9, 56.6], [-523.8, 34.5], [-481.4, 24.2], [-436.9, 20.7], [-399.5, 20],
];
/** Ground at the foot of the wing, from the spillway to the main dam, metres above sea level. */
const WING_FOOT = [190, 191, 190, 190, 188, 178, 176, 171, 169, 168, 166, 162, 155, 145, 142, 140];
const footOf = (t) => {
  const k = t * (WING_FOOT.length - 1),
    i = Math.min(WING_FOOT.length - 2, Math.floor(k));
  return el(WING_FOOT[i] + (WING_FOOT[i + 1] - WING_FOOT[i]) * (k - i) - 9);
};
/** The bank's upstream edge, from the concrete to its east end (OpenStreetMap). */
export const BANK = [
  [788, 20], [838.7, 19.5], [900, 14], [1070.7, 24.7], [1222.2, 59.3], [1340, 108], [1484.9, 168.2], [1570, 224], [1653.4, 281.5], [1770, 400], [2104.3, 745], [2651.1, 1342.6],
  [2798, 1578.7], [3375, 2643.9], [3626, 3092],
];
/** Ground at the bank's foot against the share of its length. */
const BANK_FOOT = [[0, 168], [0.12, 180], [0.22, 180], [0.34, 187], [0.42, 190], [0.5, 192], [0.6, 208], [0.72, 218], [1, 221]];

// ------------------------------------------------------------------------------------- the concrete

/** Lift lines and weather: blocks a little lighter and darker, darker toward the foot. */
const weather = (i, j, c = FACE) => shade(c, 0.88 + 0.22 * hash(i, 5 + j));

/** Upstream wall, crest road and the pale band under it for one bay; `wide` is how far the crest reaches upstream. */
function crest(out, a, b, i, detail, wide = ROAD) {
  const S = (t, y, d) => spot(a, b, t, y, d);
  face(out, 'concrete', [S(0, BAND, 0), S(1, BAND, 0), S(1, CREST, 0), S(0, CREST, 0)], [a.n[0], 0, a.n[1]], detail > 1 ? shade(TOP, 0.92 + 0.14 * hash(i, 2)) : TOP);
  face(out, 'concrete', [S(0, CREST, 0), S(1, CREST, 0), S(1, CREST, -wide), S(0, CREST, -wide)], UP, PAVING);
  face(out, 'concrete', [S(0, FOOT, -wide), S(1, FOOT, -wide), S(1, CREST, -wide), S(0, CREST, -wide)], [-a.n[0], 0, -a.n[1]], detail > 1 ? shade(TOP, 0.9 + 0.1 * hash(i, 9)) : TOP);
  if (detail > 1) {
    // The road's asphalt, the parapets and the kerb.
    face(out, 'rock', [S(0, CREST + 0.12, -3.2), S(1, CREST + 0.12, -3.2), S(1, CREST + 0.12, -12.4), S(0, CREST + 0.12, -12.4)], UP, ASPHALT);
    for (const [d, D] of [[-0.7, 0.35], [-wide - 0.35, -wide + 0.6]]) {
      const Y = CREST + 1.2;
      face(out, 'concrete', [S(0, Y, d), S(1, Y, d), S(1, Y, D), S(0, Y, D)], UP, TOP);
      face(out, 'concrete', [S(0, CREST - 1, D), S(1, CREST - 1, D), S(1, Y, D), S(0, Y, D)], [a.n[0], 0, a.n[1]], TOP);
      face(out, 'concrete', [S(0, CREST - 1, d), S(1, CREST - 1, d), S(1, Y, d), S(0, Y, d)], [-a.n[0], 0, -a.n[1]], TOP);
      if (detail > 2) {
        const e = d < -5 ? d : D;
        const w = d < -5 ? -wide : 0;
        face(out, 'concrete', [S(0, CREST - 1, e), S(1, CREST - 1, e), S(1, CREST - 1, w), S(0, CREST - 1, w)], DOWN, TOP);
      }
    }
    if (detail > 2 && i % 2 === 0) {
      // The small dark mouths of the galleries under the crest.
      const [p, q] = [0.46, 0.54];
      face(out, 'dark', [S(p, BAND + 2, 0.06), S(q, BAND + 2, 0.06), S(q, BAND + 5, 0.06), S(p, BAND + 5, 0.06)], [a.n[0], 0, a.n[1]], VOID);
    }
  }
}

/** Half a buttress at either end of a bay with the pointed recess between them, down to `root`. */
function bay(out, a, b, i, root, detail) {
  const S = (t, y, d) => spot(a, b, t, y, d);
  const way = [a.n[0], 0.5, a.n[1]];
  const d = (y) => (BAND - y) * SLOPE,
    deep = 12,
    back = (y) => d(y) - (deep * (BAND - y)) / (BAND - root);
  const h = 0.27;
  if (detail < 2) {
    // One dark sheet with the buttresses standing on it as pale strips.
    face(out, 'concrete', [S(0, root, d(root) - 1), S(1, root, d(root) - 1), S(1, BAND, 0), S(0, BAND, 0)], way, mix(RECESS, FACE, 0.25));
    face(out, 'concrete', [S(h * 0.5, root, d(root) + 0.6), S(1 - h, root, d(root) + 0.6), S(1 - h - 0.05, BAND, 0.5), S(h * 0.5 + 0.02, BAND, 0.5)], way, FACE);
    return;
  }
  const rows = detail > 2 ? 4 : 2;
  const levels = range(rows + 1).map((k) => HEAD + ((root - HEAD) * k) / rows);
  for (const [p, q, k] of [[0, h, 0], [1 - h, 1, 1]]) {
    const inner = k ? p : q;
    for (let r = 0; r < rows; r++) {
      const [Y, y] = [levels[r], levels[r + 1]];
      face(out, 'concrete', [S(p, y, d(y)), S(q, y, d(y)), S(q, Y, d(Y)), S(p, Y, d(Y))], way, weather(i + k, r));
    }
    const side = lerp(a.p, b.p, 0.5).map((v, axis) => v - lerp(a.p, b.p, inner)[axis]);
    face(out, 'concrete', [S(inner, HEAD, d(HEAD)), S(inner, HEAD, back(HEAD)), S(inner, root, back(root)), S(inner, root, d(root))], [side[0], 0, side[1]], shade(FACE, 0.72));
    // The shoulder over the recess and its sloping soffit.
    const outer = k ? 1 : 0;
    face(out, 'concrete', [S(outer, HEAD, d(HEAD)), S(inner, HEAD, d(HEAD)), S(0.5, BAND, 0), S(outer, BAND, 0)], way, weather(i + k, 9, TOP));
    face(out, 'concrete', [S(inner, HEAD, d(HEAD)), S(inner, HEAD, back(HEAD)), S(0.5, BAND, 0)], [side[0], -1, side[1]], shade(FACE, 0.6));
  }
  face(out, 'concrete', [S(h, HEAD, back(HEAD)), S(1 - h, HEAD, back(HEAD)), S(0.5, BAND, 0)], way, RECESS);
  face(out, 'concrete', [S(h, root, back(root)), S(1 - h, root, back(root)), S(1 - h, HEAD, back(HEAD)), S(h, HEAD, back(HEAD))], way, RECESS);
  if (detail > 2) face(out, 'concrete', [S(0, root, d(root)), S(h, root, d(root)), S(h, root, back(root)), S(0, root, back(root))], DOWN, RECESS);
}

/** Closes a run of bays at one end. */
function endWall(out, a, root, wide, way, color) {
  const S = (y, d) => spot(a, a, 0, y, d);
  face(out, 'concrete', [S(FOOT, -wide), S(CREST, -wide), S(CREST, 0), S(BAND, 0), S(root, (BAND - root) * SLOPE)], way, color);
}

const straight = (x) => ({ p: [x, EDGE], n: [0, 1] });
/** The crest reaches 20 m farther upstream over the intakes, where the gantry cranes run. */
const WIDE = 36;

/** Where the penstocks stand: sixteen in the main dam, four in the diversion structure. */
const UNITS = [...range(16).map((k) => -306 + 34 * k), ...range(4).map((k) => 312 + 34 * k)];
const FLAT = [280.5, 457];

function rightWing(out, detail) {
  const all = stations(WING, detail > 0 ? BAY : 70);
  // Push the line from the upstream to the downstream edge of the road.
  const line = all.map((s) => ({ ...s, p: [s.p[0] + s.n[0] * ROAD, s.p[1] + s.n[1] * ROAD] }));
  line[line.length - 1] = straight(-399.5);
  for (let i = 0; i + 1 < line.length; i++) {
    const root = Math.min(footOf(i / (line.length - 1)), footOf((i + 1) / (line.length - 1)));
    crest(out, line[i], line[i + 1], i, detail);
    if (detail > 0) bay(out, line[i], line[i + 1], i, root, detail);
    else simple(out, line[i], line[i + 1], root);
  }
  endWall(out, line[0], footOf(0), ROAD, [line[0].n[1], 0, -line[0].n[0]], FACE);
}
/** The sloping face as one sheet. */
const simple = (out, a, b, root) =>
  face(out, 'concrete', [spot(a, b, 0, root, (BAND - root) * SLOPE), spot(a, b, 1, root, (BAND - root) * SLOPE), spot(a, b, 1, BAND, 0), spot(a, b, 0, BAND, 0)], [a.n[0], 0.5, a.n[1]], mix(FACE, RECESS, 0.35));

function mainDam(out, detail) {
  const root = DECK - 4;
  const cells = [];
  for (let x = -399.5; x < FLAT[0] - 1; x += detail > 0 ? BAY : 85) cells.push([x, Math.min(FLAT[0], x + (detail > 0 ? BAY : 85))]);
  cells.forEach(([x, X], i) => {
    const wide = x > -396 ? WIDE : ROAD;
    crest(out, straight(x), straight(X), i + 100, detail, wide);
    if (detail > 0) bay(out, straight(x), straight(X), i + 100, root, detail);
    else simple(out, straight(x), straight(X), root);
  });
  // The step where the crest widens for the cranes, and where it narrows again.
  for (const [x, s] of [[detail > 0 ? -382.5 : -314.5, -1], [474, 1]]) face(out, 'concrete', [[x, FOOT, 0], [x, CREST, 0], [x, CREST, 20], [x, FOOT, 20]], [s, 0, 0], TOP);
  const [f, F] = FLAT;
  const cuts = detail > 1 ? [f, ...range(9).map((k) => f + ((F - f) * (k + 1)) / 10), F] : [f, F];
  const rows = pick(detail, 1, 1, 3, 6);
  for (let i = 0; i + 1 < cuts.length; i++) {
    crest(out, straight(cuts[i]), straight(cuts[i + 1]), i + 200, detail, WIDE);
    for (const r of range(rows)) {
      const Y = BAND + ((root - BAND) * r) / rows,
        y = BAND + ((root - BAND) * (r + 1)) / rows;
      const S = (x, h) => [x, h, EDGE + (BAND - h) * SLOPE];
      quad4(out, 'concrete', S(cuts[i], y), S(cuts[i + 1], y), S(cuts[i + 1], Y), S(cuts[i], Y), detail > 1 ? weather(i, r + 20) : FACE);
    }
  }
  crest(out, straight(F), straight(474), 220, detail, WIDE);
}

function leftWing(out, detail) {
  const n = detail > 0 ? 20 : 4;
  for (const i of range(n)) {
    const a = 457 + (340 * i) / n,
      b = 457 + (340 * (i + 1)) / n;
    const root = a < EAST ? DECK - 4 : el(148 + 24 * ((i + 0.5) / n));
    if (detail > 0 && b <= 474.5) {
      bay(out, straight(a), straight(b), i + 300, root, detail);
      continue;
    }
    crest(out, straight(Math.max(474, a)), straight(b), i + 300, detail);
    if (detail > 0) bay(out, straight(a), straight(b), i + 300, root, detail);
    else simple(out, straight(a), straight(b), root);
  }
  endWall(out, straight(797), el(171), ROAD, [1, 0, 0], FACE);
}

/** A penstock: its concrete casing on the face and the white steel pipe down to the powerhouse. */
function penstock(out, x, i, detail) {
  const z = (y) => EDGE + (BAND - y) * SLOPE;
  const flatFace = x > 300;
  const base = flatFace ? 4.5 : 13;
  const c = weather(i, 40, shade(FACE, 1.12));
  const spine = pick(detail, [], [[92, -1], [84, 6.5], [61, 7]], [[93, -1], [86, 5.5], [78, 7], [61, 7]], [[94, -1], [90, 3], [85, 5.8], [78, 7], [61, 7]]);
  const [w, W] = [4.6, 7.6];
  for (let k = 0; k + 1 < spine.length; k++) {
    const [[Y, D], [y, d]] = [spine[k], spine[k + 1]];
    const at = (dx, h, o) => [x + dx, h, z(h) + o];
    const tone = shade(c, 1.05 - 0.05 * k);
    face(out, 'concrete', [at(-w, y, d), at(w, y, d), at(w, Y, D), at(-w, Y, D)], [0, 0.5, 1], tone);
    if (detail < 2) continue;
    for (const s of [-1, 1]) {
      face(out, 'concrete', [at(s * w, y, d), at(s * w, Y, D), at(s * W, Y, Math.max(-base, D - 2.6)), at(s * W, y, Math.max(-base, d - 2.6))], [s, 0.4, 1], shade(tone, 0.9));
      face(out, 'concrete', [at(s * W, y, Math.max(-base, d - 2.6)), at(s * W, Y, Math.max(-base, D - 2.6)), at(s * W, Y, -base), at(s * W, y, -base)], [s, 0, 0], shade(tone, 0.8));
    }
  }
  if (detail > 1) {
    const y = 61;
    face(out, 'concrete', [[x - W, y, z(y) + 4.4], [x - w, y, z(y) + 7], [x + w, y, z(y) + 7], [x + W, y, z(y) + 4.4], [x + W, y, z(y) - base], [x - W, y, z(y) - base]], DOWN, shade(FACE, 0.6));
  }
  // The pipe.
  const sides = pick(detail, 4, 5, 8, 16),
    r = 5.2;
  const foot = [x, DECK - 1, 82],
    head = [x, 64, 68];
  const ringAt = (o) => range(sides + 1).map((k) => {
    const t = (k / sides) * Math.PI;
    return [o[0] - r * Math.cos(t), o[1] + r * 0.35 * Math.sin(t), o[2] + r * Math.sin(t)];
  });
  const [p, q] = [ringAt(foot), ringAt(head)];
  for (const k of range(sides)) face(out, 'steel', [p[k], p[k + 1], q[k + 1], q[k]], [-Math.cos(((k + 0.5) / sides) * Math.PI), 0.3, Math.sin(((k + 0.5) / sides) * Math.PI)], PIPE);
  if (detail > 2) {
    // A stiffening collar low on the pipe and the concrete ring it stands in.
    const collar = (t, g) => range(sides + 1).map((k) => {
      const o = lerp(foot, head, t),
        s = (k / sides) * Math.PI;
      return [o[0] - (r + g) * Math.cos(s), o[1] + (r + g) * 0.35 * Math.sin(s), o[2] + (r + g) * Math.sin(s)];
    });
    for (const [t, T, g, slot, color] of [[0.42, 0.47, 0.3, 'steel', shade(PIPE, 0.9)], [0.02, 0.1, 0.9, 'concrete', PALE]]) {
      const [e, f, E, G] = [collar(t, g), collar(T, g), collar(t, 0), collar(T, 0)];
      for (const k of range(sides)) {
        const s = ((k + 0.5) / sides) * Math.PI,
          way = [-Math.cos(s), 0.3, Math.sin(s)];
        face(out, slot, [e[k], e[k + 1], f[k + 1], f[k]], way, color);
        face(out, slot, [f[k], f[k + 1], G[k + 1], G[k]], UP, color);
        face(out, slot, [e[k], e[k + 1], E[k + 1], E[k]], DOWN, color);
      }
    }
  }
}

/** The dark maintenance galleries hung over some of the casings. */
function galleries(out, detail) {
  if (detail < 2) return;
  for (const [a, b] of [[-352, -297], [-204, -168], [-68, -34], [68, 102], [170, 204], [296, 330], [362, 396]]) {
    const z = EDGE + (BAND - 98) * SLOPE;
    fbox(out, 'concrete', facade([a, z], [1, 0]), 0, b - a, 96.4, 99.4, 0, 3.4, shade(FACE, 0.62), { bottom: true });
  }
}

// -------------------------------------------------------------------------------------- powerhouse

const FRONT = 200,
  EAST = 465,
  WEST = -402;
const HALL = [232, 264];

function gantry(out, [x, y, z], h, detail, { w = 9, d = 11, legs = ORANGE, cabin = CABIN, box = 0.42 } = {}) {
  const low = y + h * (1 - box);
  abox(out, 'steel', [x - w / 2 - 0.6, low, z - d / 2 - 0.6], [x + w / 2 + 0.6, y + h, z + d / 2 + 0.6], cabin);
  if (detail < 2) return abox(out, 'steel', [x - w * 0.36, y, z - d * 0.36], [x + w * 0.36, low, z + d * 0.36], legs, { bottom: false });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const [X, Z] = [x + sx * w * 0.42, z + sz * d * 0.42];
      block(out, 'steel', X - 0.8, Z - 0.8, X + 0.8, Z + 0.8, y, low, legs, { top: false });
    }
  if (detail > 2)
    for (const sz of [-1, 1]) fbox(out, 'steel', facade([x - w * 0.42, z + sz * d * 0.42], [1, 0]), 0, w * 0.84, y + h * 0.2, y + h * 0.2 + 0.9, -0.4, 0.4, legs, { bottom: true });
  for (const sx of [-1, 1]) fbox(out, 'steel', facade([x + sx * w * 0.42, z - d * 0.42], [0, 1]), 0, d * 0.84, y, y + 1.3, -1, 1, legs, { bottom: false });
}

function powerhouse(out, detail) {
  // Deck between the dam and the machine hall, the machine hall's ribbed roof, the road along the river.
  const top = (x, X, z, Z, y, color, slot = 'concrete') => quad4(out, slot, [x, y, Z], [X, y, Z], [X, y, z], [x, y, z], color);
  top(WEST, EAST, 66, 120, DECK, YARD);
  top(WEST, EAST, 168, FRONT, DECK, PALE);
  const low = el(88);
  // Ends and the solid parts of the river front.
  for (const [x, s] of [[WEST, -1], [EAST, 1]]) face(out, 'concrete', [[x, low, 60], [x, DECK, 60], [x, DECK, FRONT], [x, low, FRONT]], [s, 0, 0], WET);
  const wallAt = (a, b, y, Y, z, c) => quad4(out, 'concrete', [a, y, z], [b, y, z], [b, Y, z], [a, Y, z], c);
  if (detail < 1) wallAt(WEST, EAST, low, DECK, FRONT, WET);
  else {
    const solid = [[WEST, -323], [221, 295], [431, EAST]];
    for (const [a, b] of solid) wallAt(a, b, low, DECK, FRONT, WET);
    for (const [a, b] of [[-323, 221], [295, 431]]) {
      wallAt(a, b, el(137), DECK, FRONT, shade(TOP, 0.92));
      if (detail < 2) {
        wallAt(a, b, low, el(137), FRONT, WET);
        continue;
      }
      // The draft tube outlets: two to a unit between a broad and a narrow pier.
      const depth = 9;
      wallAt(a, b, low, el(137), FRONT - depth, VOID);
      face(out, 'concrete', [[a, el(137), FRONT], [b, el(137), FRONT], [b, el(137), FRONT - depth], [a, el(137), FRONT - depth]], DOWN, shade(WET, 0.6));
    }
    for (const x of UNITS)
      if (detail < 2)
        for (const s of [-1, 1]) quad4(out, 'dark', [x + s * 7.8 - 5.2, low, FRONT + 0.2], [x + s * 7.8 + 5.2, low, FRONT + 0.2], [x + s * 7.8 + 5.2, el(136), FRONT + 0.2], [x + s * 7.8 - 5.2, el(136), FRONT + 0.2], VOID);
      else
        for (const [a, b, k] of [[x - 17, x - 13.2, 0], [x - 2.4, x + 2.4, 1], [x + 13.2, x + 17, 2]]) {
          const c = shade(WET, 0.92 + 0.2 * hash(x, k));
          const F = FRONT + (k === 1 ? 0 : 0.6);
          wallAt(a, b, low, el(137), F, c);
          for (const [X, s] of [[a, -1], [b, 1]])
            if (!(k === 0 && s < 0 && x !== -306 && x !== 312) && !(k === 2 && s > 0 && x !== 204 && x !== 414)) face(out, 'concrete', [[X, low, F], [X, el(137), F], [X, el(137), FRONT - 9], [X, low, FRONT - 9]], [s, 0, 0], shade(c, 0.75));
          if (k !== 1) face(out, 'concrete', [[a, el(137), F], [b, el(137), F], [b, el(137), FRONT], [a, el(137), FRONT]], UP, c);
          // Stop-log slot: the upper third of each opening is closed.
          if (detail > 2 && k === 1)
            for (const s of [-1, 1]) wallAt(Math.min(x + s * 2.4, x + s * 13.2), Math.max(x + s * 2.4, x + s * 13.2), el(130.5), el(137), FRONT - 4, shade(WET, 0.8));
        }
  }
  // Machine hall roof: panels between ribs, grey and brown.
  const Y = DECK + 2.6;
  const roofs = [[WEST, HALL[0]], [HALL[1], EAST]];
  for (const [a, b] of roofs) {
    wallAt(a, b, DECK - 1, Y, 168, TOP);
    quad4(out, 'concrete', [b, DECK - 1, 120], [a, DECK - 1, 120], [a, Y, 120], [b, Y, 120], TOP);
    for (const [x, s] of [[a, -1], [b, 1]]) face(out, 'concrete', [[x, DECK - 1, 120], [x, Y, 120], [x, Y, 168], [x, DECK - 1, 168]], [s, 0, 0], TOP);
    const n = detail < 1 ? 1 : Math.max(1, Math.round((b - a) / 34));
    for (const k of range(n)) {
      const [p, q] = [a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n];
      const brown = (p + q) / 2 > 60 && (p + q) / 2 < 225;
      const color = brown && detail > 0 ? BROWN : ROOF;
      if (detail < 2) top(p, q, 120, 168, Y, color);
      else {
        // Four long skylight strips across each unit, one slot between units.
        const m = detail > 2 ? 6 : 3;
        for (const j of range(m)) top(p, q, 120 + 8 * (j * (6 / m)), 120 + 8 * ((j + 1) * (6 / m)), Y, shade(color, j % 2 ? 0.86 : 1.06));
        fbox(out, 'concrete', facade([p, 168], [0, -1]), 0, 48, DECK, Y + 0.5, -0.6, 0.6, PALE);
      }
    }
  }
  if (detail > 1) {
    fbox(out, 'concrete', facade([-323, FRONT], [1, 0]), 0, 544, DECK - 0.6, DECK + 1.2, -0.7, 0.4, TOP, { bottom: true });
    fbox(out, 'concrete', facade([295, FRONT], [1, 0]), 0, EAST - 295, DECK - 0.6, DECK + 1.2, -0.7, 0.4, TOP, { bottom: true });
    for (const z of [178, 190]) for (const [a, b] of [[WEST, HALL[0]], [HALL[1], EAST]]) top(a, b, z - 0.5, z + 0.5, DECK + 0.12, BROWN, 'steel');
  }
  // The assembly hall in the middle, on its own base in the river.
  const [h, H] = HALL;
  block(out, 'concrete', h, 84, H, 199.5, DECK - 2, el(166), PALE, { topColor: ROOF });
  block(out, 'concrete', h - 11, 196, H + 4, 214, low, el(138), WET, { topColor: PALE });
  if (detail > 1) {
    fbox(out, 'concrete', facade([h - 0.7, 200.2], [1, 0]), 0, H - h + 1.4, el(165.4), el(167), -117, 0, TOP, { bottom: true });
    for (const j of range(detail > 2 ? 7 : 4)) {
      const m = detail > 2 ? 7 : 4;
      const u = h + ((H - h) * (j + 0.5)) / m;
      top(u - 1.4, u + 1.4, 86, 198, el(167) + 0.12, BROWN);
    }
    for (const [x, s] of [[H, 1], [h, -1]]) face(out, 'dark', [[x + 0.1 * s, DECK, 172], [x + 0.1 * s, DECK, 182], [x + 0.1 * s, el(153), 182], [x + 0.1 * s, el(153), 172]], [s, 0, 0], VOID);
    face(out, 'dark', [[H + 0.1, DECK, 90], [H + 0.1, DECK, 100], [H + 0.1, el(155), 100], [H + 0.1, el(155), 90]], [1, 0, 0], VOID);
  }
  // The control building: bands of sun-breakers over a terrace on the machine hall's roof.
  block(out, 'concrete', -46, 92, 52, 123, DECK, el(168), PALE);
  block(out, 'concrete', -34, 123, 40, 146, DECK + 1, el(150), PALE, { topColor: BROWN });
  if (detail > 0) {
    const floors = 6;
    for (const F of [{ F: facade([-46, 123], [1, 0]), l: 98, y0: 1 }, { F: facade([52, 123], [0, -1]), l: 31, y0: 0 }, { F: facade([52, 92], [-1, 0]), l: 98, y0: 0 }, { F: facade([-46, 92], [0, 1]), l: 31, y0: 0 }])
      for (const k of range(floors)) {
        const y = DECK + 0.8 + k * 3.8;
        if (k < 1 && F.y0) continue;
        flat(out, 'dark', F.F, 1, F.l - 1, y + 0.7, y + 2.9, 0.12, VOID);
        if (detail > 1) fbox(out, 'concrete', F.F, 0, F.l, y + 2.9, y + 4.1, 0, 1.4, TOP, { bottom: true });
        if (detail > 2) for (const j of range(Math.round(F.l / 9.8) + 1)) fbox(out, 'concrete', F.F, Math.min(F.l - 0.7, (j * F.l) / Math.round(F.l / 9.8)), Math.min(F.l, (j * F.l) / Math.round(F.l / 9.8) + 0.7), y - 0.9, y + 2.9, 0, 1.2, TOP);
      }
    if (detail > 1) for (const [x, X] of [[-20, -6], [14, 26]]) block(out, 'concrete', x, 100, X, 112, el(168), el(171.5), PALE);
  }
  // The right bank's assembly hall.
  block(out, 'concrete', -470.4, 102.6, -437.9, 239.4, DECK - 6, el(163.5), PALE, { topColor: ROOF });
  if (detail > 1) {
    fbox(out, 'concrete', facade([-471, 240], [1, 0]), 0, 33.7, el(163), el(164.6), -138, 0, TOP, { bottom: true });
    for (const j of range(5)) top(-468 + j * 6.2, -465 + j * 6.2, 104, 238, el(164.6) + 0.12, BROWN);
    face(out, 'dark', [[-437.8, DECK, 170], [-437.8, DECK, 182], [-437.8, el(153), 182], [-437.8, el(153), 170]], [1, 0, 0], VOID);
    for (const j of range(8)) flat(out, 'dark', facade([-437.9, 239.4], [0, -1]), 4 + j * 5.6, 6.6 + j * 5.6, DECK + 2, DECK + 9, 0.12, VOID);
  }
  if (detail > 0) for (const x of [-262, 188, 440]) gantry(out, [x, DECK, 184], 18, detail, { w: 11, d: 11, box: 0.52 });
  // Transformers and lift towers on the deck.
  if (detail > 1)
    UNITS.forEach((x, i) => {
      if (x > -60 && x < 60) return;
      block(out, 'steel', x + 12.5, 88, x + 21.5, 95, DECK, DECK + 5.5, shade(CABIN, 0.8));
      if (detail > 2) {
        for (const k of range(3)) block(out, 'steel', x + 13.6 + k * 3, 90.6, x + 14.6 + k * 3, 91.6, DECK + 5.5, DECK + 9.5, PIPE);
        for (const k of range(3)) block(out, 'steel', x + 12.6 + k * 3.6, 104, x + 13.3 + k * 3.6, 104.7, DECK, DECK + 7, CABIN);
        block(out, 'steel', x + 11.4, 103.4, x + 21.6, 105.2, DECK + 7, DECK + 7.7, CABIN, { bottom: true });
      }
      if (i % 5 === 2) block(out, 'concrete', x - 4, 108, x + 2, 115, DECK, DECK + 9, PALE);
      if (i % 4 === 1) block(out, 'concrete', x + 10, 163, x + 16, 169, DECK, DECK + 7, PALE);
    });
}

/** The two intake gantries and the lamp standards along the crest. */
function onTheCrest(out, detail) {
  gantry(out, [-372, CREST, 9], 29, detail, { w: 13, d: 14, legs: shade(CABIN, 0.85), box: 0.34 });
  gantry(out, [441, CREST, 9], 29, detail, { w: 13, d: 14, box: 0.34 });
  if (detail < 2) return;
  for (let x = -323; x < 430; x += 34) {
    block(out, 'steel', x - 0.35, 17.65, x + 0.35, 18.35, CREST, CREST + 14, PIPE);
    block(out, 'steel', x - 1, 17, x + 1, 19, CREST + 14, CREST + 15, PIPE, { bottom: true });
  }
  block(out, 'steel', 454, 6, 463, 14, CREST, CREST + 7, ORANGE);
}

// ---------------------------------------------------------------------------------------- spillway

/** The spillway's frame: x along its gates from the west abutment, z downstream. */
export const GATES = { x: -963.3, z: 1052.1, turn: 30.82 };
export const LENGTH = 342.7;
const PITCH = LENGTH / 14;
/** The chute's floor: distance from the lake, height. */
const FLOOR = [[14, SILL], [22, el(198)], [36, el(191.5)], [52, el(187.5)], [120, el(181.5)], [230, el(168)], [330, el(153)]];
/** The three chutes: from gate, to gate, where they end and at what height. */
const CHUTES = [[0, 4, 487, el(128)], [4, 8, 459, el(130)], [8, 14, 429, el(133)]];
const floorOf = ([, , end, low]) => [...FLOOR, [end - 44, low + 2], [end - 28, low], [end - 12, low + 2.2], [end, low + 7]];

function spillway(out, detail) {
  const s = placed(out, GATES);
  const low = el(92);
  const F = facade([0, 0], [1, 0]);
  // Lake side and crest road.
  quad4(s, 'concrete', [LENGTH, low, 0], [0, low, 0], [0, SILL, 0], [LENGTH, SILL, 0], TOP);
  quad4(s, 'concrete', [0, SILL, 14], [LENGTH, SILL, 14], [LENGTH, SILL, 0], [0, SILL, 0], WET);
  fbox(s, 'concrete', F, 0, LENGTH, el(221.4), CREST, 0, 14, TOP, { bottom: true });
  if (detail > 1) {
    quad4(s, 'rock', [0, CREST + 0.12, 12], [LENGTH, CREST + 0.12, 12], [LENGTH, CREST + 0.12, 3], [0, CREST + 0.12, 3], ASPHALT);
    for (const d of [0, 13.4]) fbox(s, 'concrete', F, 0, LENGTH, CREST, CREST + 1.2, d, d + 0.6, TOP);
  }
  // Piers, with the sloping heads that carry the gates' bearings, and the red gates between them.
  for (const k of range(15)) {
    const long = k === 0 || k === 4 || k === 8 || k === 14;
    const x = k * PITCH,
      w = 2.4;
    const [a, b] = [k === 0 ? 0 : x - w, k === 14 ? LENGTH : x + w];
    const outline = detail < 1 ? [[0, low], [0, el(221.4)], [14, el(221.4)], [34, el(204)], [34, low]] : [[0, low], [0, el(221.4)], [14, el(221.4)], [16, el(220.5)], [27, el(208.5)], [34, el(206.5)], [34, long ? low : el(180)], [18, low]];
    if (detail < 1 && k % 2 && !long) continue;
    for (const [X, way] of [[a, -1], [b, 1]]) face(s, 'concrete', outline.map(([z, y]) => [X, y, z]), [way, 0, 0], shade(FACE, 0.95 + 0.1 * hash(k, 3)));
    for (let i = 1; i + 2 < outline.length; i++) {
      const [[z, y], [Z, Y]] = [outline[i], outline[i + 1]];
      face(s, 'concrete', [[a, y, z], [b, y, z], [b, Y, Z], [a, Y, Z]], [0, y > Y ? 0.6 : 0, 1], i === outline.length - 3 ? PALE : TOP);
    }
    if (detail > 1 && !(k === 0 || k === 14)) block(s, 'concrete', a - 0.7, 27.5, b + 0.7, 33, el(205), el(210), PALE, { bottom: true });
    if (k === 14) continue;
    const [p, q] = [k === 0 ? 0.2 : x + w, x + PITCH - w];
    const arc = pick(detail, [[17, SILL - 1], [17, el(221.4)]], [[17.5, SILL - 1], [13, el(221.4)]], [[19, SILL - 1], [15.2, el(210)], [15.4, el(221.4)]], [[20, SILL - 1], [16.6, el(205)], [15, el(210.5)], [14.8, el(216)], [15.6, el(221.4)]]);
    for (let i = 0; i + 1 < arc.length; i++) {
      const [[z, y], [Z, Y]] = [arc[i], arc[i + 1]];
      face(s, 'steel', [[p, y, z], [q, y, z], [q, Y, Z], [p, Y, Z]], [0, 0, 1], shade(RUST, 0.92 + 0.08 * (i % 2)));
      if (detail > 2) {
        fbox(s, 'steel', facade([p, Math.max(z, Z)], [1, 0]), 0, q - p, Y - 0.35, Y + 0.35, -1.2, 0.7, shade(RUST, 0.8), { bottom: true });
        for (const j of range(4)) {
          const u = p + ((q - p) * (j + 0.5)) / 4;
          face(s, 'steel', [[u - 0.3, y, z + 0.5], [u + 0.3, y, z + 0.5], [u + 0.3, Y, Z + 0.5], [u - 0.3, Y, Z + 0.5]], [0, 0, 1], shade(RUST, 0.75));
        }
      }
    }
    if (detail > 1)
      for (const e of [p + 1.6, q - 1.6]) {
        beam(s, 'steel', [e, el(203), 18], [e, el(207.6), 29], 1, 1.2, ORANGE);
        if (detail > 2) beam(s, 'steel', [e, el(212), 16], [e, el(207.6), 29], 1, 1.2, ORANGE);
      }
  }
  // Chutes with a trough at the end where the water stands, and the walls between them.
  CHUTES.forEach((chute, c) => {
    const [g, G, end, bottom] = chute;
    const profile = detail < 1 ? [[14, SILL], [52, el(187.5)], [230, el(168)], [end - 28, bottom], [end, bottom + 7]] : floorOf(chute);
    const [x, X] = [g * PITCH, G * PITCH];
    const strips = pick(detail, 1, 1, (G - g) * 1, (G - g) * 2);
    for (let i = 0; i + 1 < profile.length; i++) {
      const [[z, y], [Z, Y]] = [profile[i], profile[i + 1]];
      for (const j of range(strips)) {
        const [a, b] = [x + ((X - x) * j) / strips, x + ((X - x) * (j + 1)) / strips];
        face(s, 'concrete', [[a, Y, Z], [b, Y, Z], [b, y, z], [a, y, z]], [0, 1, 0.1], detail > 1 ? shade(CHUTE, 0.86 + 0.3 * hash(c * 20 + j, Math.floor(i / 3))) : CHUTE);
      }
    }
    quad4(s, 'concrete', [x, low, end], [X, low, end], [X, bottom + 7, end], [x, bottom + 7, end], WET);
    if (detail > 0) {
      // The pool left in the trough.
      const w = bottom + 3.2,
        [z, Z] = [end - 47, end - 8.6];
      quad4(s, 'dark', [x + 1.5, w, Z], [X - 1.5, w, Z], [X - 1.5, w, z], [x + 1.5, w, z], POOL);
    }
  });
  const wallProfile = (floor, end) => {
    const top = floor.filter(([z]) => z > 30).map(([z, y], i, all) => [z, y + (i > all.length - 4 ? 8.5 : z < 60 ? 13 : 10.5)]);
    top[top.length - 1] = [end, floor.at(-1)[1] + 3];
    return [[33, el(206.5)], ...top.slice(1), [end, low], [33, low]];
  };
  [[0, 0, 0], [4, 0, 1], [8, 1, 1], [14, 2, 2]].forEach(([k, c, near]) => {
    const longest = CHUTES[c][2] >= CHUTES[near][2] ? c : near;
    const outline = wallProfile(floorOf(CHUTES[longest]), CHUTES[longest][2]);
    const x = k * PITCH;
    const [a, b] = k === 0 ? [-1.5, 1.7] : k === 14 ? [LENGTH - 1.7, LENGTH + 1.5] : [x - 1.7, x + 1.7];
    // The side faces, cut into strips because the outline is not convex.
    const tops = outline.slice(0, -2);
    for (let i = 0; i + 1 < tops.length; i++) {
      const [[z, y], [Z, Y]] = [tops[i], tops[i + 1]];
      for (const [X, way] of [[a, -1], [b, 1]]) face(s, 'concrete', [[X, low, z], [X, low, Z], [X, Y, Z], [X, y, z]], [way, 0, 0], shade(FACE, 1.06));
      face(s, 'concrete', [[a, y, z], [b, y, z], [b, Y, Z], [a, Y, Z]], UP, PALE);
    }
    const [end, y] = tops.at(-1);
    quad4(s, 'concrete', [a, low, end], [b, low, end], [b, y, end], [a, y, end], PALE);
    if (detail > 1 && k > 0 && k < 14)
      for (const z of [190, 262, 334, 372]) {
        const i = tops.findIndex(([q]) => q > z);
        const [p, q] = [tops[i - 1], tops[i]];
        const h = p[1] + ((q[1] - p[1]) * (z - p[0])) / (q[0] - p[0]);
        block(s, 'concrete', a - 0.4, z - 2, b + 0.4, z + 2, h - 1, h + 4, PALE);
      }
  });
  // The twin shafts at the joint with the buttress dam, and the crane that sets the stop logs.
  for (const [z, Z] of [[8, 13], [16, 21]]) block(s, 'concrete', LENGTH + 1, z, LENGTH + 9, Z, low + 60, el(246), PALE);
  block(s, 'concrete', LENGTH, 0, LENGTH + 18, 26, low + 50, CREST, TOP);
  gantry(s, [LENGTH - 52, CREST, 7], 15, detail, { w: 12, d: 8, box: 0.5 });
}

// -------------------------------------------------------------------------------------------- bank

/** The rockfill and earth dam: a road on dark basalt, its foot buried in the ground. */
function bank(out, detail) {
  const line = stations(BANK, pick(detail, 520, 240, 90, 45));
  const foot = (t) => {
    const i = Math.max(1, BANK_FOOT.findIndex(([s]) => s >= t));
    const [[s, y], [S, Y]] = [BANK_FOOT[i - 1], BANK_FOOT[i]];
    return y + ((Y - y) * (t - s)) / (S - s);
  };
  const fall = 1.4;
  const crestD = 13;
  const rows = pick(detail, 1, 1, 3, 5);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const S = (t, y, d) => spot(a, b, t, y, d);
    const n = [a.n[0], 1, a.n[1]];
    const tone = (j) => mix(shade(BASALT, detail > 1 ? 0.85 + 0.3 * hash(i, j) : 1), EARTH, Math.min(0.75, Math.max(0, a.t - 0.42) * 2.6));
    const [g, G] = [Math.min(el(219), el(foot(a.t) - 9)), Math.min(el(219), el(foot(b.t) - 9))];
    face(out, 'rock', [S(0, CREST, 0), S(1, CREST, 0), S(1, CREST, crestD), S(0, CREST, crestD)], UP, detail > 1 ? ASPHALT : mix(ASPHALT, BASALT, 0.4));
    face(out, 'rock', [S(0, el(196), -52), S(1, el(196), -52), S(1, CREST, 0), S(0, CREST, 0)], [-a.n[0], 1, -a.n[1]], tone(0));
    for (const r of range(rows)) {
      const [y, Y, h, H] = [r + 1, r].flatMap((k) => [CREST + ((g - CREST) * k) / rows, CREST + ((G - CREST) * k) / rows]);
      const D = (v) => crestD + (CREST - v) * fall;
      face(out, 'rock', [S(0, y, D(y)), S(1, Y, D(Y)), S(1, H, D(H)), S(0, h, D(h))], n, tone(r + 1));
    }
    if (detail > 1) for (const [d, D] of [[0.2, 1.1], [crestD - 1.1, crestD - 0.2]]) {
      const Y = CREST + 1;
      face(out, 'concrete', [S(0, Y, d), S(1, Y, d), S(1, Y, D), S(0, Y, D)], UP, TOP);
      face(out, 'concrete', [S(0, CREST - 0.5, D), S(1, CREST - 0.5, D), S(1, Y, D), S(0, Y, D)], [a.n[0], 0, a.n[1]], TOP);
      face(out, 'concrete', [S(0, CREST - 0.5, d), S(1, CREST - 0.5, d), S(1, Y, d), S(0, Y, d)], [-a.n[0], 0, -a.n[1]], TOP);
    }
  }
  // Both ends.
  for (const [a, s, t] of [[line[0], -1, 0], [line.at(-1), 1, 1]]) {
    const S = (y, d) => spot(a, a, 0, y, d);
    const g = Math.min(el(219), el(foot(t) - 9));
    face(out, 'rock', [S(el(196), -52), S(CREST, 0), S(CREST, crestD), S(g, crestD + (CREST - g) * fall)], [s * a.n[1], 0, -s * a.n[0]], BASALT);
  }
  if (detail < 2) return;
  // The service road that comes down the slope.
  const ramp = [[905, 24], [990, 60], [1090, 92], [1190, 116], [1290, 150], [1380, 192], [1450, 236]];
  const Dline = stations(BANK, 20);
  const lay = ([x, z]) => {
    const near = Dline.reduce((m, q) => (Math.hypot(q.p[0] - x, q.p[1] - z) < Math.hypot(m.p[0] - x, m.p[1] - z) ? q : m));
    const d = (x - near.p[0]) * near.n[0] + (z - near.p[1]) * near.n[1];
    return CREST - Math.max(0, d - crestD) / fall;
  };
  for (let i = 0; i + 1 < ramp.length; i++) {
    const [[x, z], [X, Z]] = [ramp[i], ramp[i + 1]];
    const l = Math.hypot(X - x, Z - z),
      n = [-(Z - z) / l, (X - x) / l];
    const [y, Y] = [lay([x, z]), lay([X, Z])];
    const w = 4.5;
    // Level across, cut into the bank on one side and carried on the other.
    const q = (px, pz, py, k) => [px + n[0] * w * k, py + 2.2, pz + n[1] * w * k];
    face(out, 'rock', [q(x, z, y, -1), q(X, Z, Y, -1), q(X, Z, Y, 1), q(x, z, y, 1)], UP, shade(EARTH, 1.15));
    face(out, 'rock', [q(x, z, y, 1), q(X, Z, Y, 1), [X + n[0] * (w + 4), Y - 5, Z + n[1] * (w + 4)], [x + n[0] * (w + 4), y - 5, z + n[1] * (w + 4)]], [n[0], 0.5, n[1]], BASALT);
  }
}

// ------------------------------------------------------------------------------------------- levels

function whole(out, detail) {
  rightWing(out, detail);
  mainDam(out, detail);
  leftWing(out, detail);
  UNITS.forEach((x, i) => penstock(out, x, i, detail));
  galleries(out, detail);
  powerhouse(out, detail);
  onTheCrest(out, detail);
  spillway(out, detail);
  bank(out, detail);
}
export const raw = {
  skyline: (out) => whole(out, 0),
  district: (out) => whole(out, 1),
  street: (out) => whole(out, 2),
  closeup: (out) => whole(out, 3),
};
const over = ['rock', 'concrete', 'steel', 'dark'];
const level = (build, maxTriangles) => layered(outward(build, { maxTriangles }), { over });
export const buildSkyline = level(raw.skyline, 1000);
export const buildDistrict = level(raw.district, 4000);
export const buildStreet = level(raw.street, 16000);
export const buildCloseup = level(raw.closeup, 64000);
