/**
 * Grand Ethiopian Renaissance Dam on the Blue Nile (Webuild, 2011-2025): the straight wall of
 * roller-compacted concrete, 1.8 km long, its stepped downstream face, the open spillway in the middle with
 * its dark, wetted chute, a power station on either side at the foot behind thirteen penstocks, and,
 * half a kilometre south beyond a hill, the gated spillway with its six bays and long concrete chute.
 *
 * Frame (footprint.json): the origin is on the upstream face at the middle of the mapped dam. +Z runs
 * downstream (west-north-west), +X along the dam to the left (south) bank. Y = 0 is 500 m above sea level,
 * the river bed: `el(655)` is the crest, `el(640)` the full lake and the sill of the open spillway.
 * The upstream face goes down to the old valley floor, so the wall meets the lake at whatever level the
 * World draws it. The gated spillway is drawn in a frame of its own (`GATES`): u along its gates, n
 * downstream. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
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
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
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
/** A bar along Z with cross-section `points` [x, y], left to right over the top; ends at z0 and z1, open below. */
function ridge(out, slot, points, z0, z1, color, { endSlot = slot, endColor = color, front = true, back = true } = {}) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [[x, y], [X, Y]] = [points[i], points[i + 1]];
    quad4(out, slot, [x, y, z1], [X, Y, z1], [X, Y, z0], [x, y, z0], color);
  }
  if (front) face(out, endSlot, points.map(([x, y]) => [x, y, z1]), [0, 0, 1], endColor);
  if (back) face(out, endSlot, points.map(([x, y]) => [x, y, z0]), [0, 0, -1], endColor);
}
/** A pierced parapet standing on a wall head, its face `d` out: dark piercings in the front from the street level up. */
function rail(out, F, a, b, y, Y, d, detail, color, dark, { thick = 0.3, slot = 'trim', step = 1.1 } = {}) {
  if (detail < 3) {
    flat(out, slot, F, a, b, y, Y, d, color);
    quad4(out, slot, F.P(b, y, d - thick), F.P(a, y, d - thick), F.P(a, Y, d - thick), F.P(b, Y, d - thick), color);
    quad4(out, slot, F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, d - thick), F.P(a, Y, d - thick), color);
    if (detail < 2) return;
  } else fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const n = Math.max(1, Math.round((b - a) / (detail > 2 ? step : step * 4))),
    s = (b - a) / n,
    h = Y - y;
  for (const i of range(n)) {
    const u = a + s * (i + 0.5);
    if (detail < 3) flat(out, slot, F, u - s * 0.38, u + s * 0.38, y + h * 0.25, Y - h * 0.22, d + 0.05, dark);
    else pane(out, slot, F, [[u - s * 0.36, y + h * 0.5], [u, Y - h * 0.14], [u + s * 0.36, y + h * 0.5], [u, y + h * 0.16]], d + 0.05, dark);
  }
}
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  face: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const el = (metres) => metres - 500;
const FACE = rgb('aca698'),
  WALL = rgb('b8b3a7'),
  DECK = rgb('c6c1b5'),
  WET = rgb('6b655c'),
  LAKE = rgb('8f8b80'),
  TOWER = rgb('d3d8db'),
  ROOF = rgb('e3e1da'),
  YARD = rgb('80848a'),
  PIPE = rgb('8b9196'),
  VOID = rgb('3a3b3a'),
  GATE = rgb('35435a'),
  CHUTE = rgb('c2b8a6'),
  STAIN = rgb('94897a'),
  GRAVEL = rgb('a8a194'),
  CRANE = rgb('dca125');

/** The same number between 0 and 1 for the same pair, and a colour made that much lighter or darker. */
const hash = (i, j) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const shade = (c, k) => c.map((v) => Math.min(1, v * k));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// ------------------------------------------------------------------------------------------- the dam

const UP = -8.5,
  EDGE = 2.5,
  CREST = el(655),
  BREAK = el(633),
  RUN = 0.86,
  END = 903,
  FOOT = el(492);
/** How far downstream the sloping face stands at a height. */
const slopeZ = (y) => EDGE + (BREAK - y) * RUN;
/** Height at which the downstream face runs into the hillside, along the dam (from the World's elevation). */
const HILL = [
  [-903, 632], [-851, 630], [-800, 618], [-748, 598], [-697, 582], [-645, 562], [-593, 547], [-542, 541], [-464, 535], [-387, 529], [-284, 525], [-206, 518],
  [-129, 513], [-26, 510], [77, 500], [181, 500], [232, 514], [310, 524], [387, 529], [439, 536], [490, 547], [542, 561], [593, 575], [645, 593], [697, 605], [800, 611], [851, 624], [903, 631],
];
function hill(x) {
  const i = Math.max(1, HILL.findIndex(([a]) => a >= x));
  const [a, p] = HILL[i - 1],
    [b, q] = HILL[i];
  return p + ((q - p) * (x - a)) / (b - a);
}
/** Lowest height each block of the wall is drawn to: well under the hillside. */
const rootOf = (a, b) => Math.max(FOOT, el(Math.min(hill(a), hill(b)) - 9));

/** Edges of the blocks from a to b, about `w` wide. */
const blocks = (a, b, w) => {
  const n = Math.max(1, Math.round((b - a) / w));
  return range(n + 1).map((i) => a + ((b - a) * i) / n);
};
const quadZ = (out, slot, a, b, y, z, Y, Z, color) => quad4(out, slot, [a, y, z], [b, y, z], [b, Y, Z], [a, Y, Z], color);

/** The sloping face from `top` down to each block's root: steps up close, a few bands farther off. */
function downstream(out, slot, xs, top, tint, detail) {
  const step = pick(detail, 90, 34, 7, 3.5);
  const rows = Math.ceil((top - FOOT) / step);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const root = rootOf(a, b);
    for (let j = 0; j < rows; j++) {
      const Y = top - j * step,
        y = Math.max(root, Y - step);
      if (Y <= root + 0.01) break;
      const c = tint(i, j, (Y + y) / 2);
      if (detail < 2) quadZ(out, slot, a, b, y, slopeZ(y), Y, slopeZ(Y), c);
      else {
        quadZ(out, slot, a, b, y, slopeZ(Y), Y, slopeZ(Y), c);
        quad4(out, slot, [a, y, slopeZ(y)], [b, y, slopeZ(y)], [b, y, slopeZ(Y)], [a, y, slopeZ(Y)], shade(c, 1.07));
      }
    }
  }
}
/** Closes the wall underneath, and between neighbouring blocks of different depth. */
function underside(out, xs) {
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const root = rootOf(a, b);
    quad4(out, 'face', [a, FOOT, UP], [b, FOOT, UP], [b, root, slopeZ(root)], [a, root, slopeZ(root)], WALL);
    if (i + 2 < xs.length) {
      const next = rootOf(b, xs[i + 2]);
      if (Math.abs(next - root) > 0.05) face(out, 'face', [[b, FOOT, UP], [b, root, slopeZ(root)], [b, next, slopeZ(next)]], [root < next ? 1 : -1, 0, 0], WALL);
    }
  }
}
/** The crest road, the upright walls under it on both sides and the parapets, between two points. */
function crest(out, a, b, detail) {
  const xs = blocks(a, b, pick(detail, 2000, 220, 52, 26));
  for (let i = 0; i + 1 < xs.length; i++) {
    const [p, q] = [xs[i], xs[i + 1]];
    const k = detail < 2 ? 1 : 0.93 + 0.14 * hash(p, 3);
    quadZ(out, 'concrete', p, q, BREAK, EDGE, CREST, EDGE, shade(WALL, k));
    quad4(out, 'concrete', [p, CREST, EDGE], [q, CREST, EDGE], [q, CREST, UP], [p, CREST, UP], DECK);
    const bands = pick(detail, [FOOT, CREST], [FOOT, el(640), CREST], [FOOT, el(590), el(640), CREST], [FOOT, el(560), el(600), el(640), CREST]);
    for (let j = 0; j + 1 < bands.length; j++) {
      const c = bands[j] < el(640) && detail > 0 ? shade(LAKE, 0.94 + 0.12 * hash(p, j)) : detail > 0 ? shade(WALL, k) : LAKE;
      quad4(out, 'concrete', [q, bands[j], UP], [p, bands[j], UP], [p, bands[j + 1], UP], [q, bands[j + 1], UP], c);
    }
  }
  if (detail < 2) return;
  const F = facade([a, EDGE], [1, 0]),
    B = facade([b, UP], [-1, 0]);
  fbox(out, 'concrete', F, 0, b - a, CREST - 1.2, CREST + 1.1, -0.5, 0.35, DECK, { bottom: true });
  fbox(out, 'concrete', B, 0, b - a, CREST - 1.2, CREST + 1.4, -0.5, 0.35, DECK, { bottom: true });
}

const SILL = [-70, 155],
  RACE = [-100, 170];
/** Weathered concrete, block by block and lift by lift. */
const weathered = (i, j) => shade(FACE, (0.86 + 0.24 * hash(i, 7 + Math.floor(j / 3))) * (0.95 + 0.1 * hash(i * 3 + 1, j)));

function wall(out, detail) {
  const w = pick(detail, 400, 200, 52, 26);
  const plain = detail < 2 ? () => FACE : weathered;
  for (const [a, b] of [
    [-END, RACE[0]],
    [RACE[1], END],
  ]) {
    const xs = blocks(a, b, w);
    downstream(out, 'face', xs, BREAK, plain, detail);
    underside(out, xs);
  }
  crest(out, -END, SILL[0], detail);
  crest(out, SILL[1], END, detail);
  // The two ends, buried in the hills.
  for (const s of [-1, 1]) {
    const F = facade([s * END, 0], [0, -s]);
    const u = (z) => -s * z;
    const root = rootOf(s * END, s * END);
    face(out, 'face', [F.P(u(UP), FOOT, 0), F.P(u(UP), CREST, 0), F.P(u(EDGE), CREST, 0), F.P(u(EDGE), BREAK, 0), F.P(u(slopeZ(root)), root, 0)], [s, 0, 0], WALL);
  }
}

/** The open spillway: a rounded sill 15 m under the crest and the long dark chute between two low walls. */
function openSpillway(out, detail) {
  const xs = blocks(RACE[0], RACE[1], pick(detail, 300, 90, 30, 15));
  const wet = (i, j, y) => {
    const t = Math.min(1, Math.max(0, (el(620) - y) / 110));
    const base = mix(shade(WET, 1.1), shade(WET, 0.86), t);
    if (detail < 2) return base;
    return shade(base, (0.84 + 0.32 * hash(Math.floor(i / (detail > 2 ? 2 : 1)), 21)) * (0.94 + 0.12 * hash(i, j)));
  };
  const [a, b] = SILL;
  const low = el(626);
  downstream(out, 'face', xs.filter((x) => detail < 1 || x >= RACE[0]), detail < 2 ? low : low, wet, detail);
  underside(out, xs);
  // Rounded crest.
  const nose = pick(
    detail,
    [[UP, el(636)], [-3, el(640)], [slopeZ(low), low]],
    [[UP, el(636)], [-3, el(640)], [slopeZ(low), low]],
    [[UP, el(636)], [-5.5, el(639.4)], [-2, el(640)], [3, el(637.4)], [slopeZ(low), low]],
    [[UP, el(636)], [-6.8, el(638.6)], [-4.4, el(639.8)], [-2, el(640)], [1, el(639)], [4.4, el(635.4)], [slopeZ(low), low]],
  );
  for (let i = 0; i + 1 < nose.length; i++) {
    const [z, y] = nose[i],
      [Z, Y] = nose[i + 1];
    quad4(out, 'concrete', [a, Y, Z], [b, Y, Z], [b, y, z], [a, y, z], mix(WALL, WET, (i + 1) / nose.length));
  }
  quad4(out, 'concrete', [b, FOOT, UP], [a, FOOT, UP], [a, el(636), UP], [b, el(636), UP], LAKE);
  // The ends of the crest beside it, and the strips of upright wall between them and the chute's edge.
  for (const [x, s] of [
    [a, 1],
    [b, -1],
  ]) {
    const F = facade([x, 0], [0, -s]);
    const u = (z) => -s * z;
    face(out, 'concrete', [F.P(u(UP), el(630), 0), F.P(u(UP), CREST, 0), F.P(u(EDGE), CREST, 0), F.P(u(EDGE), el(630), 0)], [s, 0, 0], WALL);
    if (detail > 1) fbox(out, 'concrete', F, Math.min(u(UP), u(EDGE)), Math.max(u(UP), u(EDGE)), CREST - 1.2, CREST + 1.1, -0.6, 0, DECK);
  }
  // Training walls.
  if (detail > 0) {
    const h = 4.5;
    for (const [x, X] of [
      [RACE[0], RACE[0] + 3.2],
      [RACE[1] - 3.2, RACE[1]],
    ]) {
      const [z0, y0, z1, y1] = [EDGE, BREAK + 1, slopeZ(FOOT), FOOT];
      const top = [z0 + 2.5, y0 + h],
        toe = [z1 + 5, y1 + h * 0.9];
      quad4(out, 'concrete', [x, toe[1], toe[0]], [X, toe[1], toe[0]], [X, top[1], top[0]], [x, top[1], top[0]], shade(WALL, 0.92));
      face(out, 'concrete', [[x, y0, z0], [x, y1, z1], [x, toe[1], toe[0]], [x, top[1], top[0]]], [-1, 0, 0], shade(FACE, 0.9));
      face(out, 'concrete', [[X, y0, z0], [X, y1, z1], [X, toe[1], toe[0]], [X, top[1], top[0]]], [1, 0, 0], shade(FACE, 0.9));
      quad4(out, 'concrete', [x, y1, z1], [X, y1, z1], [X, toe[1], toe[0]], [x, toe[1], toe[0]], shade(FACE, 0.9));
      quad4(out, 'concrete', [x, y0, z0], [X, y0, z0], [X, top[1], top[0]].map((v) => v), [x, top[1], top[0]], WALL);
      quad4(out, 'concrete', [X, y0, z0], [x, y0, z0], [x, top[1], top[0]], [X, top[1], top[0]], WALL);
    }
  }
  // Low round-nosed piers along the sill.
  if (detail > 1)
    for (const i of range(5)) {
      const x = a + ((b - a) * (i + 1)) / 6;
      const ring = [[x - 1.5, -6.6], [x - 1.5, 3.5], [x + 1.5, 3.5], [x + 1.5, -6.6], ...(detail > 2 ? [[x + 0.9, -7.9], [x, -8.4], [x - 0.9, -7.9]] : [[x, -8.4]])];
      extrude(out, 'concrete', ring, el(633), el(646), WALL, 'concrete', DECK);
    }
}

// --------------------------------------------------------------------------------- the power stations

const FLOOR = el(522);

/** A yellow portal crane standing on a deck. */
function portal(out, x, z, y, w, d, h, detail) {
  if (detail < 2) return;
  const t = detail > 2 ? 0.9 : 1.3;
  for (const [a, b] of [
    [x - w / 2, z - d / 2],
    [x + w / 2, z - d / 2],
    [x - w / 2, z + d / 2],
    [x + w / 2, z + d / 2],
  ])
    block(out, 'steel', a - t / 2, b - t / 2, a + t / 2, b + t / 2, y - 0.2, y + h, CRANE, { top: false });
  for (const s of [-1, 1]) block(out, 'steel', x - w / 2 - 1.5, z + (s * d) / 2 - t * 0.7, x + w / 2 + 1.5, z + (s * d) / 2 + t * 0.7, y + h, y + h + 1.8, CRANE, { bottom: true });
  block(out, 'steel', x - 2.2, z - d / 2 - 0.6, x + 2.2, z + d / 2 + 0.6, y + h + 1.8, y + h + 4.2, shade(CRANE, 0.9), { bottom: true });
}

/** One power station: tailrace deck, machine hall, transformer yard and the penstocks behind it. */
function station(out, detail, { deck: [a, b], hall: [p, q], units, annex, crane }) {
  // Deck and its river front.
  const [Z0, Z1, HB, HF] = [90, 214, 152, 184];
  block(out, 'concrete', a, Z0, b, Z1, FOOT, FLOOR, WALL, { topColor: DECK });
  const front = facade([a, Z1], [1, 0]);
  if (detail > 0) {
    const n = pick(detail, 0, Math.round((b - a) / 52), Math.round((b - a) / 26), Math.round((b - a) / 13));
    const s = (b - a) / n,
      half = detail > 2 ? 1.3 : detail > 1 ? 2.6 : 5;
    for (const i of range(n + 1)) {
      const u = Math.min(b - a - half, Math.max(half, i * s));
      if (detail < 2) flat(out, 'concrete', front, u - half, u + half, el(500), FLOOR, 0.5, DECK);
      else stud(out, 'concrete', front, u - half, u + half, el(499), FLOOR - 0.6, 0, 1.5, DECK);
    }
    if (detail > 1)
      for (const x of units) for (const d of detail > 2 ? [-5, 5] : [0]) flat(out, 'dark', front, x - a + d - (detail > 2 ? 3.4 : 7), x - a + d + (detail > 2 ? 3.4 : 7), el(503), el(515), 0.12, VOID);
  }
  if (detail > 2) rail(out, front, 0.5, b - a - 0.5, FLOOR, FLOOR + 1.1, -0.4, 2, DECK, YARD, { thick: 0.25, slot: 'steel' });
  // Transformer yard between the hall and the dam, and the valve gallery the pipes run into.
  block(out, 'concrete', p + 4, 124, q - 4, HB, FLOOR - 1, el(531), WALL, { topSlot: 'roof', topColor: YARD });
  block(out, 'concrete', Math.max(a + 2, Math.min(...units) - 22), 96, Math.min(b - 2, Math.max(...units) + 22), 124, FLOOR - 1, el(536), shade(WALL, 1.04), { topColor: DECK });
  if (detail > 1)
    for (const x of units) {
      block(out, 'steel', x - 4.5, 133, x + 4.5, 143, el(531) - 0.1, el(531) + 5, shade(YARD, 0.8));
      if (detail > 2) {
        block(out, 'concrete', x + 11.6, 127, x + 12.6, 150, el(531) - 0.1, el(531) + 7, WALL);
        for (const d of [-3, 0, 3]) block(out, 'steel', x + d - 0.4, 136, x + d + 0.4, 137, el(531) + 4.9, el(531) + 7.6, YARD);
      }
    }
  // Machine hall: pale sheet walls on a concrete base under a low white roof.
  const base = el(528),
    eave = el(546),
    ridge = el(549);
  const mid = (HB + HF) / 2;
  block(out, 'concrete', p, HB, q, HF, FLOOR - 1, base, DECK, { top: false });
  const front2 = facade([p, HF], [1, 0]),
    back = facade([q, HB], [-1, 0]);
  const bays = pick(detail, 1, Math.round((q - p) / 60), Math.round((q - p) / 13), Math.round((q - p) / 6.5));
  const s = (q - p) / bays;
  for (const F of [front2, back]) {
    flat(out, 'steel', F, 0, q - p, base, eave, 0, TOWER);
    if (detail > 1)
      for (const i of range(bays + 1)) {
        const u = Math.min(q - p - 0.35, Math.max(0.35, i * s));
        const h = detail > 2 ? 0.35 : 0.6;
        if (detail > 2) stud(out, 'steel', F, u - h, u + h, base, eave, 0, 0.4, shade(TOWER, 0.88), { top: false });
        else flat(out, 'steel', F, u - h, u + h, base, eave, 0.14, shade(TOWER, 0.88));
      }
    if (detail > 1) flat(out, 'dark', F, 2, q - p - 2, eave - 3.6, eave - 1.6, detail > 2 ? 0.45 : 0.2, rgb('7d8b96'));
  }
  for (const [x, k] of [
    [p, -1],
    [q, 1],
  ]) {
    const G = facade([x, mid], [0, -k]);
    const w = (HF - HB) / 2;
    face(out, 'steel', [G.P(-w, base, 0), G.P(w, base, 0), G.P(w, eave, 0), G.P(0, ridge, 0), G.P(-w, eave, 0)], [k, 0, 0], TOWER);
    if (detail > 1) flat(out, 'dark', G, -5, 5, base - 5.8, base + 8, 0.15, VOID);
  }
  const over = detail > 1 ? 1 : 0;
  for (const k of [-1, 1]) {
    const e = mid + (k * (HF - HB)) / 2 + k * over;
    face(out, 'roof', [[p - over, eave, e], [q + over, eave, e], [q + over, ridge + 0.2, mid], [p - over, ridge + 0.2, mid]], [0, 1, 0], ROOF);
    if (over) face(out, 'roof', [[p - over, eave - 0.5, e], [q + over, eave - 0.5, e], [q + over, eave, e], [p - over, eave, e]], [0, 0, k], ROOF);
  }
  if (over)
    for (const [x, k] of [
      [p - over, -1],
      [q + over, 1],
    ])
      for (const j of [-1, 1]) {
        const e = mid + j * ((HF - HB) / 2 + over);
        face(out, 'roof', [[x, eave - 0.5, e], [x, eave, e], [x, ridge + 0.2, mid], [x, ridge - 0.3, mid]], [k, 0, 0], ROOF);
        face(out, 'roof', [[x, eave - 0.5, e], [x - k, eave - 0.5, e], [x - k, ridge - 0.3, mid], [x, ridge - 0.3, mid]], [0, -1, 0], ROOF);
      }
  if (annex) block(out, 'concrete', annex[0], 156, annex[1], 210, FLOOR - 1, el(540), TOWER, { topSlot: 'roof', topColor: ROOF });
  // Penstocks: a concrete casing where each leaves the face, then the bare pipe.
  const n = pick(detail, 0, 4, 8, 16);
  const at = (y, lift) => [slopeZ(y) + lift * 0.76, y + lift * 0.65];
  for (const x of units) {
    if (detail === 0) break;
    const casing = [el(592), el(574)];
    const w = 5.6;
    const [t0, t1] = [at(casing[0], 0), at(casing[0], 9)],
      [f0, f1] = [at(casing[1], -4), at(casing[1], 9)];
    face(out, 'concrete', [[x - w, t1[1], t1[0]], [x + w, t1[1], t1[0]], [x + w, f1[1], f1[0]], [x - w, f1[1], f1[0]]], [0, 0.7, 0.7], DECK);
    face(out, 'concrete', [[x - w, f0[1], f0[0]], [x + w, f0[1], f0[0]], [x + w, f1[1], f1[0]], [x - w, f1[1], f1[0]]], [0, -0.7, 0.7], shade(WALL, 0.85));
    face(out, 'concrete', [[x - w, t0[1] - 5, t0[0]], [x + w, t0[1] - 5, t0[0]], [x + w, t1[1], t1[0]], [x - w, t1[1], t1[0]]], [0, 0.7, -0.7], WALL);
    for (const k of [-1, 1]) face(out, 'concrete', [[x + k * w, t0[1] - 5, t0[0]], [x + k * w, t1[1], t1[0]], [x + k * w, f1[1], f1[0]], [x + k * w, f0[1], f0[0]]], [k, 0, 0], shade(WALL, 0.92));
    // Pipe: rings square to its run.
    const r = 3.9;
    const run = detail > 1 ? [[...at(el(575), 4.6)], [...at(el(545), 4.6)], [104, el(533)], [112, el(531)]] : [[...at(el(575), 4.6)], [106, el(531)]];
    const rings = run.map(([z, y], i) => {
      const [zA, yA] = run[Math.max(0, i - 1)],
        [zB, yB] = run[Math.min(run.length - 1, i + 1)];
      const l = Math.hypot(zB - zA, yB - yA);
      const [nz, ny] = [-(yB - yA) / l, (zB - zA) / l];
      return range(n).map((k) => {
        const t = ((k + 0.5) / n) * Math.PI * 2;
        return [x + r * Math.cos(t), y + r * Math.sin(t) * ny, z + r * Math.sin(t) * nz];
      });
    });
    for (let i = 0; i + 1 < rings.length; i++)
      for (const k of range(n)) {
        const m = (k + 1) % n;
        const t = ((k + 1) / n) * Math.PI * 2;
        quad4(out, 'steel', rings[i][k], rings[i][m], rings[i + 1][m], rings[i + 1][k], shade(PIPE, 0.94 + 0.16 * Math.max(0, Math.sin(t))));
      }
  }
  portal(out, crane, 200, FLOOR, 16, 9, 13, detail);
}

/** Two pairs of low outlets beside the open spillway, where the map draws four culverts through the dam. */
function outlets(out, detail) {
  if (detail < 1) return;
  const [a, b] = [182, 245];
  block(out, 'concrete', a, 40, b, 112, FOOT, el(553), shade(WALL, 0.93), { topColor: DECK });
  const F = facade([a, 112], [1, 0]);
  if (detail < 2) return;
  for (const x of [190.5, 204.5, 220.5, 236]) {
    flat(out, 'dark', F, x - a - 3, x - a + 3, el(538), el(546), 0.12, VOID);
    if (detail > 2) for (const k of [-1, 1]) stud(out, 'concrete', F, x - a + k * 4.6 - 1, x - a + k * 4.6 + 1, el(530), el(551), 0, 5, WALL);
  }
}

// ------------------------------------------------------------------------------- the gated spillway

const GATES = { x: 1234.5, z: 375.5, turn: -40.83 };
/** Floor of the approach, the sill, the chute and its lip: [n, height]. */
const RACE2 = [
  [-40, 617], [-35, 622.6], [-30, 624.9], [-20, 623.4], [-6, 617.5], [24, 612], [70, 607.9], [120, 602.4], [185, 593.6], [250, 583.2], [251, 581.6], [320, 569.4], [395, 556], [401, 555.7],
];
const WALLTOP = [[5, 645], [32, 638], [80, 622], [130, 612], [250, 594], [401, 567]];
const along = (path, n) => {
  const i = Math.max(1, path.findIndex(([a]) => a >= n));
  const [a, p] = path[i - 1],
    [b, q] = path[i];
  return p + ((q - p) * (n - a)) / (b - a);
};
/** Half the chute's width. */
const halfAt = (n) => (n <= 24 ? 52 : 52 - ((n - 24) / 377) * 6);

function gated(target, detail) {
  const out = placed(target, GATES);
  // Bays: the floor from the approach to the lip, in lengthwise strips stained by the water.
  const stops = pick(
    detail,
    [-30, 24, 250, 401],
    [-30, 24, 120, 250, 401],
    RACE2.map(([n]) => n).filter((n) => ![-35, 70, 401].includes(n)).concat(401),
    RACE2.map(([n]) => n),
  );
  const strips = pick(detail, 1, 1, 7, 21);
  for (let i = 0; i + 1 < stops.length; i++) {
    const [n, m] = [stops[i], stops[i + 1]];
    const [y, Y] = [el(along(RACE2, n)), el(along(RACE2, m))];
    const [h, H] = [halfAt(n), halfAt(m)];
    for (const j of range(strips)) {
      const [s, t] = [-1 + (2 * j) / strips, -1 + (2 * (j + 1)) / strips];
      const c = strips === 1 ? mix(CHUTE, STAIN, 0.38) : hash(j, 5) > 0.62 ? shade(STAIN, 0.95 + 0.1 * hash(j, 6)) : shade(CHUTE, 0.92 + 0.14 * hash(j, 6));
      quad4(out, 'concrete', [H * s, Y, m], [H * t, Y, m], [h * t, y, n], [h * s, y, n], m - n < 2 ? VOID : n < 0 ? WALL : c);
    }
  }
  quad4(out, 'concrete', [-52, el(605), stops[0]], [-52, el(along(RACE2, stops[0])), stops[0]], [52, el(along(RACE2, stops[0])), stops[0]], [52, el(605), stops[0]], WALL);
  // The lip, dropping to the rock above the pool.
  const L = halfAt(401);
  quad4(out, 'concrete', [-L - 4, el(538), 401], [L + 4, el(538), 401], [L + 4, el(555.7), 401], [-L - 4, el(555.7), 401], WALL);
  // Side walls, and the strip of broken stone behind each.
  const walls = pick(detail, [5, 80, 401], [5, 80, 250, 401], WALLTOP.map(([n]) => n), [5, 32, 56, 80, 105, 130, 170, 210, 250, 300, 350, 401]);
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < walls.length; i++) {
      const [n, m] = [walls[i], walls[i + 1]];
      const [y, Y] = [el(along(WALLTOP, n)), el(along(WALLTOP, m))];
      const [f, g] = [el(along(RACE2, n)) - 2.5, el(along(RACE2, m)) - 2.5];
      const [h, H] = [halfAt(n), halfAt(m)];
      const k = detail > 1 ? 0.92 + 0.12 * hash(i, s + 9) : 0.98;
      face(out, 'concrete', [[s * h, f, n], [s * H, g, m], [s * H, Y, m], [s * h, y, n]], [-s, 0, 0], shade(WALL, k));
      face(out, 'concrete', [[s * h, y, n], [s * H, Y, m], [s * (H + 2.4), Y, m], [s * (h + 2.4), y, n]], [0, 1, 0], DECK);
      const [d, e] = [14, 14];
      if (detail > 1) face(out, 'concrete', [[s * (h + 2.4), y, n], [s * (H + 2.4), Y, m], [s * (H + 2.4), Y - 1.4, m], [s * (h + 2.4), y - 1.4, n]], [s, 0, 0], WALL);
      const drop = detail > 1 ? 1.4 : 0;
      face(out, 'face', [[s * (h + 2.4), y - drop, n], [s * (H + 2.4), Y - drop, m], [s * (H + e), Y - 1.8, m], [s * (h + d), y - 1.8, n]], [0, 1, 0], GRAVEL);
      face(out, 'face', [[s * (h + d), y - 1.8, n], [s * (H + e), Y - 1.8, m], [s * (H + e), Y - 28, m], [s * (h + d), y - 28, n]], [s, 0, 0], GRAVEL);
    }
  for (const s of [-1, 1]) {
    const Y = el(567);
    face(out, 'concrete', [[s * L, el(538), 401], [s * (L + 14), el(538), 401], [s * (L + 14), Y - 1.8, 401], [s * (L + 2.4), Y, 401], [s * L, Y, 401]], [0, 0, 1], shade(WALL, 0.94));
  }
  // Rounded platforms at both ends of the gates.
  const west = [[-52, 27], [-52, -30], [-57, -38], [-66, -43], [-80, -45], [-94, -41], [-103, -31], [-107, -16], [-107, 27]];
  const east = [[52, 27], [108, 27], [109, -18], [105, -34], [95, -43], [80, -46], [66, -43], [56, -36], [52, -30]];
  for (const ring of [west, east]) {
    const plan = detail > 0 ? ring : ring.filter((_, i) => i % 2 === 0 || i === ring.length - 1);
    extrude(out, 'concrete', outwardRing(plan), el(612), el(645.4), WALL, 'concrete', shade(DECK, 0.95));
  }
  // Piers.
  const top = el(645.4),
    tail = [10, 26];
  const piers = [-45, -27, -9, 9, 27, 45].map((u) => u).slice(0, 5).map((u) => u + 9);
  for (const u of piers) {
    const w = 2;
    const ring = [[u - w, -36.5], [u - w, tail[0]], [u + w, tail[0]], [u + w, -36.5], ...(detail > 2 ? [[u + 1.7, -38], [u + 1, -39.2], [u, -39.7], [u - 1, -39.2], [u - 1.7, -38]] : detail > 1 ? [[u + 1.4, -38.6], [u, -39.7], [u - 1.4, -38.6]] : [])];
    extrude(out, 'concrete', outwardRing(ring), el(610), top, WALL, 'concrete', DECK);
    // The sloping tail of each pier.
    const y = el(625);
    for (const k of [-1, 1]) face(out, 'concrete', [[u + k * w, el(608), tail[0]], [u + k * w, el(608), tail[1]], [u + k * w, y, tail[1]], [u + k * w, top, tail[0]]], [k, 0, 0], shade(WALL, 0.94));
    face(out, 'concrete', [[u - w, top, tail[0]], [u + w, top, tail[0]], [u + w, y, tail[1]], [u - w, y, tail[1]]], [0, 0.7, 0.7], DECK);
    face(out, 'concrete', [[u - w, el(608), tail[1]], [u + w, el(608), tail[1]], [u + w, y, tail[1]], [u - w, y, tail[1]]], [0, 0, 1], shade(WALL, 0.94));
    if (detail > 1) block(out, 'steel', u - 1.9, 3.6, u + 1.9, 9.6, top - 0.1, top + 3.4, TOWER, { topSlot: 'roof', topColor: ROOF });
  }
  // Radial gates between them.
  const m = pick(detail, 1, 2, 4, 8);
  for (const i of range(6)) {
    const u = -52 + 7 + i * 18;
    const [cy, cn, r] = [el(631), -14, 18.5];
    const pts = range(m + 1).map((k) => {
      const t = -0.345 + ((0.345 + 0.6) * k) / m;
      return [cn - r * Math.cos(t), cy + r * Math.sin(t)];
    });
    for (const k of range(m)) {
      const [[n0, y0], [n1, y1]] = [pts[k], pts[k + 1]];
      face(out, 'steel', [[u - 7, y0, n0], [u + 7, y0, n0], [u + 7, y1, n1], [u - 7, y1, n1]], [0, 0, -1], GATE);
      face(out, 'steel', [[u - 7, y0, n0 + 0.7], [u + 7, y0, n0 + 0.7], [u + 7, y1, n1 + 0.7], [u - 7, y1, n1 + 0.7]], [0, 0, 1], shade(GATE, 1.2));
    }
    const [n9, y9] = pts[m];
    face(out, 'steel', [[u - 7, y9, n9], [u + 7, y9, n9], [u + 7, y9, n9 + 0.7], [u - 7, y9, n9 + 0.7]], [0, 1, 0], GATE);
    if (detail > 2)
      for (const k of [-1, 1])
        for (const j of [2, 6]) strut(out, 'steel', [u + k * 6.2, pts[j][1], pts[j][0] + 0.6], [u + k * 6.6, cy, cn], 0.9, GATE);
  }
  // Service road over the bays, the crane rail beside it and the walkway along the pier tails.
  const deck = (n0, n1, y0, y1, color) => fbox(out, 'concrete', facade([-53, n1], [1, 0]), 0, 106, y0, y1, n0 - n1, 0, color, { bottom: true });
  deck(-6.5, 3, top - 1.5, top - 0.35, DECK);
  if (detail > 0) deck(-13.5, -10.5, top - 1.8, top + 0.25, shade(DECK, 0.94));
  if (detail > 1) {
    deck(11.2, 12.6, top - 1, top + 0.2, YARD);
    for (const n of [-6.5, 3]) deck(n - 0.2, n + 0.2, top - 0.4, top + 0.75, DECK);
  }
  // The yellow gate crane, parked on the south platform.
  if (detail > 1) {
    const t = detail > 2 ? 0.8 : 1.1;
    for (const u of [58, 66]) for (const n of [-12, -4]) block(out, 'steel', u - t / 2, n - t / 2, u + t / 2, n + t / 2, top - 0.2, top + 10, CRANE, { top: false });
    for (const u of [58, 66]) block(out, 'steel', u - 0.9, -13.4, u + 0.9, -2.6, top + 10, top + 12, CRANE, { bottom: true });
    block(out, 'steel', 57, -10.5, 67, -5.5, top + 12, top + 14.4, CRANE, { bottom: true });
  }
}

function build(out, detail) {
  wall(out, detail);
  openSpillway(out, detail);
  station(out, detail, { deck: [-576, -103], hall: [-538, -160], units: [-388, -361.5, -335, -309, -283, -197, -170], annex: [-573, -545], crane: -300 });
  station(out, detail, { deck: [248, 506], hall: [256, 494], units: [310, 336, 362, 389, 414.5, 441], annex: null, crane: 420 });
  outlets(out, detail);
  gated(out, detail);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['steel', 'dark'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
