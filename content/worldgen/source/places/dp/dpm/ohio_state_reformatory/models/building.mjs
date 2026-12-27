/**
 * Ohio State Reformatory in Mansfield, Ohio (Levi T. Scofield, 1886-1910), the castle-like prison of "The Shawshank
 * Redemption": in front an administration house with two gabled pavilions under steep slate roofs, porches on paired
 * columns and a round lantern tower between them; behind it a chamfered rotunda from which two long cell houses with tall
 * arched windows run east and west, each ending in a pavilion under a pyramid with a lantern, corbelled corner turrets and
 * a wing back to the north; two lower wings leave the rotunda at 45 degrees; a small gatehouse stands before the court.
 *
 * Frame (footprint.json): origin on the axis of the house where it meets the ridge of the cell houses, +X east along the
 * cell houses, +Z south to the front; Y = 0 is the pavement round the building, 373.0 m above sea level. Plan and heights
 * come from the State of Ohio's lidar survey of 2019, floors and windows from photographs. The two halves mirror each
 * other: `a` is the distance from the axis and `s` the side (1 east, -1 west). Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const STONE = rgb('b9b3a7'),
  BASE = rgb('98918a'),
  TAN = rgb('b8a686'),
  SOOT = rgb('6a6056'),
  CONCRETE = rgb('b9b4a8');
const SLATE = rgb('6d7371'),
  SHINGLE = rgb('776d6c'),
  COPPER = rgb('789889'),
  FLAT = rgb('c9c7c1');
const GLASS = rgb('444c54'),
  DEEP = rgb('323335'),
  SASH = rgb('7f9391'),
  BAR = rgb('a4aeb0'),
  DOOR = rgb('6d4030');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A wall with round-headed openings through it: its face, the soffits, and nothing behind. */
function arcade(out, slot, F, u0, u1, y0, y1, arches, d, depth, steps, color, inside = color) {
  let at = u0;
  for (const { u, half, spring } of arches) {
    flat(out, slot, F, at, u - half, y0, y1, d, color);
    const p = arch({ u, half, low: y0, spring, round: true }, steps);
    for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][0] - p[i][0] > 1e-6) quad4(out, slot, F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), color);
    reveal(out, slot, F, p, p, d, d - depth, inside);
    at = u + half;
  }
  flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

const EAVES = 14.6, // the cell houses
  HOUSE = 12.4; // the front house
const ROWS = [[2.7, 5.4], [7.3, 9.8]]; // its two main storeys
const FOOT = -1.6,
  YARD = -3.6; // the sunken yard behind the rotunda

/** Frames on the mirrored halves; u counts so that `at` gives it for a distance a from the axis or for a depth z. */
const front = (z) => ({ ...facade([0, z], [1, 0]), at: (s, a) => s * a });
const rear = (z) => ({ ...facade([0, z], [-1, 0]), at: (s, a) => -s * a });
const outer = (s, a) => ({ ...facade([s * a, 0], [0, -s]), at: (_, z) => -s * z });
const inner = (s, a) => ({ ...facade([s * a, 0], [0, s]), at: (_, z) => s * z });
const box = (out, slot, s, [a, b], [y, Y], [z, Z], color, bottom = false) => abox(out, slot, [s > 0 ? a : -b, y, z], [s > 0 ? b : -a, Y, Z], color, { bottom });
const mirror = (s, ring) => ring.map(([a, z]) => [s * a, z]);
const both = [-1, 1];
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

/** A polygon wound so that it faces the direction n. */
function face(out, slot, p, n, color) {
  const [a, b, c] = p,
    u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]),
    k = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const q = k[0] * n[0] + k[1] * n[1] + k[2] * n[2] < 0 ? p.slice().reverse() : p;
  if (q.length === 3) tri(out, slot, ...q, color);
  else if (q.length === 4) quad4(out, slot, ...q, color);
  else fan(out, slot, q, color);
}
const slope = (out, p, color = SLATE) => face(out, 'slate', p, [0, 1, 0], color);
/** An outline moved outwards by d. */
function grow(ring, d) {
  const r = outwardRing(ring),
    n = r.length;
  return r.map((p, i) => {
    const [A, B] = [wallFace(r[(i + n - 1) % n], p).normal, wallFace(p, r[(i + 1) % n]).normal],
      k = d / (1 + A[0] * B[0] + A[1] * B[1]);
    return [p[0] + (A[0] + B[0]) * k, p[1] + (A[1] + B[1]) * k];
  });
}
/** A band right round an outline. */
const belt = (out, ring, y, Y, d, color, slot = 'trim') => extrude(out, slot, grow(ring, d), y, Y, color, { bottom: true });
/** Runs a drawing on every wall of an outline, each with u = 0 at its left end. */
const around = (ring, draw) => outwardRing(ring).forEach((p, i, r) => { const F = wallFace(p, r[(i + 1) % r.length]); draw(F, F.length, i); });

/** A sash window between stone lintel and sill. */
function sash(out, F, u, half, [y, Y], detail, { lintel = true, d = 0.05, slot = 'trim' } = {}) {
  flat(out, 'glass', F, u - half, u + half, y, Y, d, GLASS);
  if (detail < 2) return;
  if (lintel) (detail > 2 ? fbox(out, slot, F, u - half - 0.22, u + half + 0.22, Y, Y + 0.38, 0, 0.14, TAN, { bottom: true }) : flat(out, slot, F, u - half - 0.22, u + half + 0.22, Y, Y + 0.38, 0.1, TAN));
  if (detail < 3) return;
  fbox(out, slot, F, u - half - 0.14, u + half + 0.14, y - 0.2, y, 0, 0.2, TAN, { bottom: true });
  for (const k of [-1, 1]) flat(out, 'glass', F, u + k * half - 0.05 - (k > 0 ? 0.05 : -0.05), u + k * half + 0.05 - (k > 0 ? 0.05 : -0.05), y, Y, d + 0.04, SASH);
  for (const h of Y - y > 2 ? [y + 0.06, y + (Y - y) * 0.4, y + (Y - y) * 0.74, Y - 0.06] : [(y + Y) / 2]) flat(out, 'glass', F, u - half, u + half, h - 0.06, h + 0.06, d + 0.06, SASH);
}
/** A round-headed window: glass, the ring of its arch, sill, glazing bars and the dark floor band across the tall ones. */
function round(out, F, u, half, low, top, detail, { across = 0, down = 0, middle, ring = 0.36, color = TAN, glass = GLASS } = {}) {
  const spring = top - half,
    steps = [1, 1, 2, 4][detail],
    line = (h) => arch({ u, half: h, low, spring, round: true }, steps);
  pane(out, 'glass', F, line(half), 0.05, glass);
  if (detail < 2) return;
  const head = (h) => arch({ u, half: h, low: spring, spring, round: true }, steps),
    [p, q] = [head(half), head(half + ring)];
  band(out, 'trim', F, p, q, 0.16, color);
  if (detail < 3) return;
  reveal(out, 'trim', F, q, q, 0, 0.16, color);
  reveal(out, 'trim', F, p, p, 0.16, 0.04, color);
  fbox(out, 'trim', F, u - half - 0.18, u + half + 0.18, low - 0.24, low, 0, 0.22, color, { bottom: true });
  for (let i = 1; i <= across; i++) {
    const x = -half + (2 * half * i) / (across + 1);
    flat(out, 'glass', F, u + x - 0.045, u + x + 0.045, low, spring + Math.sqrt(half * half - x * x) * 0.98, 0.09, BAR);
  }
  for (let i = 1; i <= down; i++) { const y = low + ((spring - low) * i) / down; flat(out, 'glass', F, u - half, u + half, y - 0.045, y + 0.045, 0.1, BAR); }
  if (middle) flat(out, 'glass', F, u - half, u + half, middle - 0.28, middle + 0.28, 0.12, DEEP);
}
/** A wall that rises into a gable, with its own roof running back into the one behind. */
function gabled(out, F, u, h, y0, eave, peak, back, detail, { rakes = true } = {}) {
  const P = (x, y, d) => F.P(u + x, y, d),
    k = (peak - eave) / h,
    [e, w] = [eave - 0.25 * k, h + 0.25];
  fbox(out, 'stone', F, u - h, u + h, y0, eave, -back, 0, STONE, { bottom: true });
  tri(out, 'stone', P(-h, eave, 0), P(h, eave, 0), P(0, peak, 0), STONE);
  const up = [0, 1, 0];
  face(out, 'slate', [P(-w, e, 0.12), P(0, peak, 0.12), P(0, peak, -back), P(-w, e, -back)], up, SLATE);
  face(out, 'slate', [P(w, e, 0.12), P(0, peak, 0.12), P(0, peak, -back), P(w, e, -back)], up, SLATE);
  if (detail < 2 || !rakes) return;
  for (const s of both) rake(out, 'trim', F, [u + s * w, e - 0.2], [u, peak - 0.2], 0.3, -0.05, 0.24, COPPER);
}
/** Little teeth along the top of a wall. */
function teeth(out, F, a, b, y, Y, d0, d1, detail, color = TAN, step = 0.95) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((b - a) / (detail > 2 ? step : step * 2)));
  for (let i = 0; i < n; i++) { const u = a + ((b - a) * (i + 0.5)) / n, w = ((b - a) / n) * 0.29; fbox(out, 'trim', F, u - w, u + w, y, Y, d0, d1, color); }
}
/** Blocks under a cornice, seen from nearby only. */
function corbels(out, F, a, b, y, Y, d, detail, color = TAN, step = 0.8) {
  if (detail < 3) return;
  const n = Math.max(1, Math.round((b - a) / step));
  for (let i = 0; i < n; i++) { const u = a + ((b - a) * (i + 0.5)) / n; fbox(out, 'trim', F, u - 0.15, u + 0.15, y, Y, 0, d, color, { bottom: true }); }
}
/** A gutter from a to b (along the wall's own u) that stops at the dormers standing in the eaves. */
function gutter(out, F, [a, b], y, Y, stops = []) {
  let u = a;
  for (const [c, h] of [...stops].sort((p, q) => p[0] - q[0]).concat([[b, 0]])) { if (c - h > u + 0.05) course(out, F, u, c - h, y, Y, 0.42, COPPER); u = c + h; }
}
function pillar(out, x, z, y, Y, detail, r = 0.24) {
  if (detail < 2) return abox(out, 'trim', [x - r * 0.8, y, z - r * 0.8], [x + r * 0.8, Y, z + r * 0.8], TAN, { bottom: false });
  if (detail < 3) return lathe(out, 'trim', [x, z], [[y, r * 1.1, r * 1.1], [Y - 0.35, r * 0.9, r * 0.9], [Y, r * 1.6, r * 1.6]], 5, TAN, { capTop: false });
  lathe(out, 'trim', [x, z], [[y, r * 1.55, r * 1.55], [y + 0.18, r * 1.55, r * 1.55], [y + 0.3, r * 1.02, r * 1.02], [Y - 0.55, r * 0.86, r * 0.86], [Y - 0.5, r * 1.1, r * 1.1], [Y - 0.42, r * 0.9, r * 0.9], [Y - 0.15, r * 1.6, r * 1.6]], 8, TAN, { capTop: false });
  abox(out, 'trim', [x - r * 1.6, Y - 0.15, z - r * 1.6], [x + r * 1.6, Y, z + r * 1.6], TAN);
}
/** The pierced parapet of a porch floor. */
function rail(out, F, a, b, y, detail, d = 0) {
  if (detail < 1) return;
  fbox(out, 'trim', F, a, b, y, y + 0.85, d - 0.24, d, TAN);
  if (detail < 3) return;
  fbox(out, 'trim', F, a, b, y + 0.74, y + 0.9, d - 0.32, d + 0.08, TAN, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / 0.7)),
    w = (b - a) / n;
  for (let i = 0; i < n; i++) { const u = a + w * (i + 0.5); pane(out, 'glass', F, [[u - w * 0.33, y + 0.16], [u - w * 0.16, y + 0.5], [u, y + 0.66], [u + w * 0.16, y + 0.5], [u + w * 0.33, y + 0.16]], d + 0.05, DEEP); }
}

/** A corner turret: a pier, a corbelled ledge, the drum with its small windows, and a dark parapet on more corbels. */
function turret(out, [x, z], turn, detail, { r = 1.8, top = 16.4, upper } = {}) {
  const n = [4, 6, 8, 12][detail],
    a = (turn * Math.PI) / 180,
    o = { rotation: a - Math.PI / n },
    L = (slot, layers, color, cap = false) => lathe(out, slot, [x, z], layers.map(([y, q]) => [y, q, q]), n, color, { ...o, capTop: cap });
  if (detail < 2) L('stone', [[FOOT, r], [13, r], [14.2, r + 0.6]], STONE);
  else {
    L('stone', [[FOOT, r + 0.35], [1.2, r + 0.35], [1.4, r + 0.05], [5.6, r + 0.05]], STONE);
    L('trim', [[5.6, r + 0.05], [6.3, r + 0.5], [6.6, r + 0.5], [7.4, r]], TAN);
    L('stone', [[7.4, r], [13, r]], STONE);
    L('trim', [[13, r], [13.4, r + 0.2], [14, r + 0.55], [14.2, r + 0.6]], TAN);
  }
  L('trim', [[14.2, r + 0.6], [14.35, r + 0.48], [top, r + 0.48]], SOOT, true);
  if (upper) L('stone', [[top - 0.1, r - 0.25], [upper, r - 0.2]], STONE, true);
  if (detail < 2) return;
  const G = (k) => { const t = a + (k * 2 * Math.PI) / n, q = r * Math.cos(Math.PI / n); return facade([x + q * Math.cos(t), z + q * Math.sin(t)], [Math.sin(t), -Math.cos(t)]); };
  flat(out, 'glass', G(0), -0.2, 0.2, 2.8, 4.7, 0.12, DEEP);
  for (const k of detail > 2 ? [-2, 0, 2] : [-1, 1]) round(out, G(k), 0, 0.27, 9 + (k + 2) * 0.3, 10.7 + (k + 2) * 0.3, Math.min(detail, 2), { ring: 0.14, glass: DEEP });
  if (detail < 3) return;
  for (let k = 0; k < n; k++) for (const u of [-0.24, 0.24]) fbox(out, 'trim', G(k + 0.5), u * 1.0 - 0.1 - 0.0, u + 0.1, 13.35, 13.95, -0.1, 0.52, TAN, { bottom: true });
}

const TALL = [12, 18.2, 24.4, 30.6, 36.8, 43.6, 50.3, 57.1, 63.05, 69, 74.95, 80.9],
  LAST = [89.4, 94.7, 100];
const CELL = [[8.6, 9.25], [104.2, 9.25], [104.2, -9.7], [103.25, -9.7], [103.25, -40], [85.9, -40], [85.9, -9.6], [8.6, -9.6]];
/** One cell house with the pavilion at its end and the wing that turns back from it. */
function cells(out, s, detail) {
  const ring = mirror(s, CELL),
    tall = (F, u) => round(out, F, u, 1.05, 2.3, 11.8, detail, { across: 3, down: 8, middle: 6.7, ring: 0.5 });
  extrude(out, 'stone', ring, FOOT, EAVES, STONE);
  if (detail > 1) belt(out, ring, FOOT, 1.25, 0.24, BASE, 'stone');
  if (detail) around(ring, (F, l, i) => { course(out, F, -0.4, l + 0.4, EAVES - 0.35, EAVES + 0.16, 0.5, COPPER); if (detail > 2 && l > 5) course(out, F, 0, l, 9.85, 10.15, 0.12, TAN); });
  // Roofs: the long one, the one that turns back, and the pyramid over their corner.
  const at = (a, y, z) => [s * a, y, z],
    Y = 20.35,
    e = EAVES + 0.12;
  for (const z of [9.75, -10.1]) slope(out, [at(8.6, e, z), at(95, e, z), at(95, Y, -0.17), at(8.6, Y, -0.17)]);
  for (const a of [85.4, 103.75]) slope(out, [at(a, e, 0), at(a, e, -40.5), at(94.6, Y, -31.4), at(94.6, Y, 0)]);
  slope(out, [at(85.4, e, -40.5), at(103.75, e, -40.5), at(94.6, Y, -31.4)]);
  const m = s * 94.7;
  hip(out, 'slate', [m - 9.9, -10.2, m + 9.9, 9.8], e, [m - 2.8, -3, m + 2.8, 2.6], 24.3, SLATE);
  box(out, 'slate', s, [92.1, 97.3], [24.2, 25.4], [-2.8, 2.4], detail > 1 ? BASE : SLATE);
  hip(out, 'slate', [m - 3, -3.2, m + 3, 2.8], 25.4, [m, -0.2, m, -0.2], 27.3, SLATE);
  if (detail > 1) { hip(out, 'slate', [m - 2.6, -2.8, m + 2.6, 2.4], 25.38, [m - 3, -3.2, m + 3, 2.8], 25.4, SLATE, { top: false }); }
  // Turrets at the pavilion's corners and along the wall, the tower over the inner corner.
  const g = (t) => (s > 0 ? t : 180 - t);
  if (!detail) for (const [a, z] of [[104.2, 9.5], [85, 9.2], [103, -39.6]]) box(out, 'stone', s, [a - 1.6, a + 1.6], [FOOT, 16.3], [z - 1.6, z + 1.6], STONE);
  else {
    turret(out, [s * 104.1, 9.4], g(45), detail);
    turret(out, [s * 85, 9.1], g(90), detail);
    turret(out, [s * 104.1, -9.8], g(0), detail);
    turret(out, [s * 102.9, -39.6], g(-45), detail, { r: 1.7, upper: 18.9 });
    for (const a of [40.2, 53.7]) turret(out, [s * a, 9.7], g(90), detail, { r: 1.5, top: 15.9 });
  }
  box(out, 'stone', s, [82.4, 87.5], [FOOT, 19.3], [-42.2, -37.2], STONE);
  if (detail > 1) {
    const T = mirror(s, [[82.4, -42.2], [87.5, -42.2], [87.5, -37.2], [82.4, -37.2]]);
    belt(out, T, 14.4, 14.8, 0.2, TAN);
    belt(out, T, 18.7, 19.5, 0.25, SOOT);
    around(T, (F, l) => { for (const u of [l / 2 - 1, l / 2 + 1]) round(out, F, u, 0.5, 15.6, 18, detail, { ring: 0.2, glass: DEEP }); for (const y of [3.4, 8.2, 12]) flat(out, 'glass', F, l / 2 - 0.2, l / 2 + 0.2, y, y + 1.5, 0.07, DEEP); });
  }
  const S = front(9.25),
    N = rear(-9.6),
    E = outer(s, 104.2);
  if (!detail) { for (const z of [S, N]) for (const [a, b] of [[12, 37], [43, 51], [57, 82]]) { const [p, q] = [z.at(s, a), z.at(s, b)]; flat(out, 'glass', z, Math.min(p, q), Math.max(p, q), 3.5, 11, 0.12, rgb('7a7a78')); } return; }
  for (const a of TALL.concat(LAST)) tall(S, S.at(s, a));
  for (const a of TALL) tall(N, N.at(s, a));
  for (const z of [1.6, -1.6]) tall(E, E.at(s, z));
  const small = (F, us) => { for (const u of us) for (const [y, h] of [[3.6, 6.7], [8.2, 11.6]]) round(out, F, u, 0.6, y, h, detail, { across: 1, down: 3, ring: 0.3 }); };
  const B = spread(-14.8, -35, 5);
  small(outer(s, 103.25), B.map((z) => -s * z));
  small(inner(s, 85.9), B.slice(0, 5).map((z) => s * z));
  small(rear(-40), [92, 97].map((a) => -s * a));
  if (detail < 2) return;
  // Corbels under the eaves round the pavilion and between the two turrets of the wall.
  for (const [F, a, b] of [[S, 87.4, 101.8], [S, 42.2, 51.7]]) { const [p, q] = [F.at(s, a), F.at(s, b)]; course(out, F, Math.min(p, q), Math.max(p, q), 13.7, 14.3, 0.3, TAN); corbels(out, F, Math.min(p, q), Math.max(p, q), 13, 13.7, 0.36, detail, TAN, 0.9); }
  course(out, E, -7.4, 7.4, 13.7, 14.3, 0.3, TAN);
  corbels(out, E, -7.2, 7.2, 13, 13.7, 0.36, detail, TAN, 0.9);
}

/** The low wings that leave the rotunda at 45 degrees, down to the yard behind it. */
function diagonal(out, s, detail) {
  const [near, far] = s > 0 ? [[12.7, -20.65], [36.9, -44.9]] : [[-14.1, -20.9], [-38.3, -44.9]],
    F = wallFace(near, far),
    l = F.length,
    [H, e, Y] = [6, 10.2, 13.3];
  fbox(out, 'stone', F, 0, l, YARD, e, -H, H, STONE);
  const w = H + 0.35,
    P = (u, y, d) => F.P(u, y, d);
  for (const d of [-w, w]) slope(out, [P(-0.3, e, d), P(l + 0.3, e, d), P(l - 6, Y, 0), P(5, Y, 0)]);
  slope(out, [P(-0.3, e, -w), P(-0.3, e, w), P(5, Y, 0)]);
  slope(out, [P(l + 0.3, e, -w), P(l + 0.3, e, w), P(l - 6, Y, 0)]);
  // The neck to the rotunda.
  fbox(out, 'stone', F, -11, 0.2, YARD, e, -3.4, 3.4, STONE);
  for (const d of [-3.7, 3.7]) slope(out, [P(-11, e, d), P(1.5, e, d), P(1.5, 11.9, 0), P(-11, 11.9, 0)]);
  if (s < 0) fbox(out, 'stone', F, 14.4, 15.8, 12, 17, -1.6, -0.2, BASE);
  if (!detail) return;
  const back = facade(P(0, 0, -H).filter((_, i) => i !== 1), F.along.map((v) => -v)),
    faces = [[facade(P(0, 0, H).filter((_, i) => i !== 1), F.along), 1], [back, -1]];
  for (const [G, k] of faces) {
    const [p, q] = k > 0 ? [0, l] : [-l, 0];
    course(out, G, p - 0.3, q + 0.3, e - 0.3, e + 0.08, 0.42, COPPER);
    if (detail > 1) fbox(out, 'stone', G, p, q, YARD, 1, 0, 0.2, BASE);
    for (let i = 0; i < 8; i++) for (const [y, h] of [[2, 4.6], [6, 8.7]]) round(out, G, k * (2.6 + i * 4.1), 0.62, y, h, detail, { across: 1, down: 3, ring: 0.28 });
  }
  const E = facade(P(l, 0, 0).filter((_, i) => i !== 1), F.normal.map((v) => -v));
  course(out, E, -w, w, e - 0.3, e + 0.08, 0.42, COPPER);
  if (detail > 1) fbox(out, 'stone', E, -H - 0.2, H + 0.2, YARD, 1, 0, 0.2, BASE);
  for (const u of [-3, 0, 3]) for (const [y, h] of [[2, 4.6], [6, 8.7]]) round(out, E, u, 0.62, y, h, detail, { across: 1, down: 3, ring: 0.28 });
}

const HUB = [[9.3, 8.9], [5.3, 13.2], [-5.3, 13.2], [-9.3, 8.9], [-9.3, -11.3], [-4.6, -16], [4.6, -16], [9.3, -11.3]];
function rotunda(out, detail) {
  extrude(out, 'stone', HUB, YARD, 26.6, STONE, { topColor: FLAT });
  const block = [[9, 7.5], [9, 8.8], [5.2, 12.9], [-5.2, 12.9], [-9, 8.8], [-9, 7.5]];
  extrude(out, 'trim', block, 26.5, 28.8, CONCRETE, { topSlot: 'slate', topColor: FLAT });
  if (!detail) return;
  if (detail > 1) for (const [y, Y, d] of [[5.2, 5.6, 0.18], [12.7, 13.1, 0.18], [19.2, 19.7, 0.2], [25.4, 25.8, 0.16]]) belt(out, HUB, y, Y, d, TAN);
  belt(out, HUB, 26.4, 26.9, 0.3, CONCRETE);
  around(HUB, (F, l) => {
    const [nx, nz] = F.normal,
      c = l / 2,
      big = (u, y, Y, h = 1) => round(out, F, u, h, y, Y, detail, { across: 2, down: 5, ring: 0.42 });
    if (Math.abs(nx) > 0.9) { for (const u of [-6.2, 0, 6.2]) big(c + u, 20.6, 24.4); return; }
    if (Math.abs(nx) < 0.1) { for (const u of nz > 0 ? [-3.2, 3.2] : [-2.8, 0, 2.8]) big(c + u, 20.8, 24.2, 0.75); if (nz < 0) for (const u of [-2.6, 2.6]) { big(c + u, 14.2, 18.4, 0.9); big(c + u, 6.4, 11.4, 0.9); round(out, F, c + u, 0.9, -1, 3.4, detail, { ring: 0.4, glass: DEEP }); } return; }
    big(c, 20.4, 24.4, 1.25);
    big(c, 14, 18.6, 1.25);
    if (nz > 0) { big(c, 6.4, 11.8, 1.25); round(out, F, c, 1.25, 0, 4.4, detail, { ring: 0.45, glass: DEEP }); }
  });
  if (detail > 2) around(block, (F, l) => { if (F.normal[1] > -0.5) for (const u of l > 6 ? [2, l - 2] : l > 3 ? [l / 2] : []) flat(out, 'glass', F, u - 0.35, u + 0.35, 27.3, 28.1, 0.06, DEEP); });
}

const NAVE = [[9.4, 34], [9.4, 15.6], [6.6, 12.9], [-6.6, 12.9], [-9.4, 15.6], [-9.4, 34]];
/** The house between the rotunda and the tower, and the cross wing behind the porch. */
function house(out, detail) {
  extrude(out, 'stone', NAVE, FOOT, HOUSE, STONE);
  abox(out, 'stone', [-13.95, FOOT, 31.7], [13.95, HOUSE, 41.3], STONE, { bottom: false });
  hip(out, 'slate', [-9.42, 13.3, 9.42, 41.32], HOUSE + 0.1, [0, 20.3, 0, 33.6], 21.4, SLATE);
  hip(out, 'slate', [-13.97, 31.68, 13.97, 41.32], HOUSE + 0.1, [-10.3, 36.5, 10.3, 36.5], 16.6, SLATE);
  if (!detail) return;
  const S = front(41.3),
    N = rear(31.7);
  gutter(out, S, [-14.3, 14.3], HOUSE - 0.3, HOUSE + 0.14, both.map((s) => [s * 8.2, 1.15]));
  if (detail > 1) course(out, S, -13.95, 13.95, 10.2, 10.5, 0.14, TAN);
  for (const s of both) {
    const E = outer(s, 9.4),
      X = outer(s, 13.95);
    const span = (F, a, b) => [F.at(s, a), F.at(s, b)].sort((p, q) => p - q);
    gutter(out, E, span(E, 15.6, 31.7), HOUSE - 0.3, HOUSE + 0.14, [20.2, 27.6].map((z) => [E.at(s, z), 0.95]));
    gutter(out, N, span(N, 9.4, 14.37), HOUSE - 0.3, HOUSE + 0.14, [[N.at(s, 11.8), 1.15]]);
    course(out, X, ...span(X, 31.3, 38.4), HOUSE - 0.3, HOUSE + 0.14, 0.42, COPPER);
    if (detail > 1) { fbox(out, 'stone', E, ...span(E, 15.6, 31.7), FOOT, 1.5, 0, 0.18, BASE); fbox(out, 'stone', X, ...span(X, 31.7, 38.4), FOOT, 1.5, 0, 0.18, BASE); course(out, E, ...span(E, 15.6, 31.7), 6.1, 6.4, 0.14, TAN); course(out, X, ...span(X, 31.7, 38.4), 6.1, 6.4, 0.14, TAN); }
    for (const z of [17.8, 20.4, 23.8, 25.6, 29.4]) { sash(out, E, E.at(s, z), 0.5, ROWS[1], detail); if (z < 29) sash(out, E, E.at(s, z), 0.5, ROWS[0], detail); }
    round(out, E, E.at(s, 29.3), 0.95, 1.4, 5.2, detail, { ring: 0.4, glass: DOOR });
    for (const z of [20.2, 27.6]) { gabled(out, { ...E, P: (u, y, d = 0) => E.P(u, y, d + 0.06) }, E.at(s, z), 0.95, HOUSE - 1.6, 13, 14.2, 3.4, detail); sash(out, { ...E, P: (u, y, d = 0) => E.P(u, y, d + 0.06) }, E.at(s, z), 0.48, [11.2, 12.8], detail, { lintel: false }); }
    for (const z of [33.8, 36.6]) for (const r of ROWS) sash(out, X, X.at(s, z), 0.6, r, detail);
    for (const r of ROWS) sash(out, N, N.at(s, 11.7), 0.6, r, detail);
    // Dormers on the north and south sides of the cross wing.
    for (const [F, a] of [[N, 11.8], [S, 8.2]]) { const G = { ...F, P: (u, y, d = 0) => F.P(u, y, d + 0.06) }; gabled(out, G, F.at(s, a), 1.15, HOUSE - 1.7, 13.2, 14.6, 3.6, detail); sash(out, G, F.at(s, a), 0.6, [11.1, 13], detail, { lintel: false }); }
    for (const a of [6, 7.6, 9.8]) sash(out, S, S.at(s, a), 0.55, ROWS[1], detail);
    for (const a of [5.8, 8.4]) sash(out, S, S.at(s, a), 0.7, ROWS[0], detail);
  }
}

/** The lantern tower: a bow over the porch, a round drum that is flat behind, a ring of blind arches and the open storey. */
function lantern(out, detail) {
  const n = [3, 5, 8, 12][detail],
    plan = (r, b = 34.7) => [[-r, b], [r, b], ...Array.from({ length: n + 1 }, (_, i) => { const t = (i * Math.PI) / n; return [r * Math.cos(t), 39.7 + r * Math.sin(t)]; })];
  // Between two plans of the same shape.
  const rise = (slot, layers) => {
    for (let j = 1; j < layers.length; j++) {
      const [A, B] = [plan(layers[j - 1][1], layers[j - 1][3]), plan(layers[j][1], layers[j][3])];
      for (let i = 0; i < A.length; i++) {
        const k = (i + 1) % A.length,
          c = [(A[i][0] + A[k][0]) / 2, (A[i][1] + A[k][1]) / 2 - 38];
        face(out, slot, [[A[i][0], layers[j - 1][0], A[i][1]], [A[k][0], layers[j - 1][0], A[k][1]], [B[k][0], layers[j][0], B[k][1]], [B[i][0], layers[j][0], B[i][1]]], [c[0], 0, c[1]], layers[j - 1][2]);
      }
    }
  };
  if (detail < 2) rise('stone', [[FOOT, 3.9, STONE], [13, 3.9, STONE], [14.2, 3.5, STONE], [17.4, 3.6, SOOT], [23.5, 3.9, SOOT]]);
  else {
    rise('stone', [[FOOT, 3.95, STONE], [11.9, 3.95, STONE]]);
    rise('trim', [[11.9, 3.95, TAN], [12.1, 4.15, TAN], [12.6, 4.35, COPPER], [12.85, 4.35, SLATE], [13.3, 4, SLATE], [13.95, 3.6, TAN], [14.3, 3.6, TAN]]);
    rise('stone', [[14.3, 3.55, STONE], [17.2, 3.55, STONE]]);
    rise('trim', [[17.2, 3.55, SOOT], [17.7, 3.95, SOOT], [19.4, 4, SOOT], [19.6, 4.2, SOOT], [19.8, 4.2, SOOT], [19.9, 3.55, SOOT], [22, 3.55, SOOT], [22.2, 3.7, SOOT], [22.8, 3.75, SOOT], [23.2, 4.15, SOOT], [23.5, 4.2, SOOT]]);
  }
  rise('trim', [[23.5, 4.2, COPPER], [23.55, 4.4, COPPER], [23.95, 4.4, COPPER]].map((l) => [...l, 34.5]));
  // Roof: a half cone in front, two slopes and a steep end behind.
  const E = plan(4.4, 34.5).map(([x, z]) => [x, 23.95, z]),
    [p, q] = [[0, 29.1, 35.2], [0, 29.1, 39.9]];
  slope(out, [E[0], E[1], p]);
  slope(out, [E[1], E[2], q, p]);
  slope(out, [E.at(-1), E[0], p, q]);
  for (let i = 2; i + 1 < E.length; i++) slope(out, [E[i], E[i + 1], q]);
  if (detail < 2) { if (detail) for (const s of both) for (const [t, w] of [[0.18, 0.8], [0.42, 0.7]]) { const a = t * Math.PI, F = facade([s * 3.72 * Math.cos(a), 39.7 + 3.72 * Math.sin(a)], [Math.sin(a), -s * Math.cos(a)].map((v) => v * s)); flat(out, 'glass', F, -w, w, 20, 22, 0.35, DEEP); } return; }
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) * Math.PI) / n,
      at = (r) => facade([r * Math.cos(t), 39.7 + r * Math.sin(t)], [Math.sin(t), -Math.cos(t)]),
      c = Math.cos(Math.PI / n / 2);
    if (i % (detail > 2 ? 2 : 1) === 0 || detail < 3) flat(out, 'glass', at(3.55 * c), -0.42, 0.42, 20, 21.95, 0.05, DEEP);
    if (detail > 2) { round(out, at(3.98 * c), 0, 0.36, 17.9, 19.2, 2, { ring: 0.12, color: BASE, glass: DEEP }); if (i % 2) lathe(out, 'trim', [3.62 * Math.cos(t), 39.7 + 3.62 * Math.sin(t)], [[19.9, 0.26, 0.26], [22, 0.22, 0.22]], 6, BASE, { capTop: false }); corbels(out, at(3.75 * c), -0.4, 0.4, 22.5, 23.1, 0.4, 3, BASE, 0.5); corbels(out, at(3.95 * c), -0.45, 0.45, 12.15, 12.55, 0.4, 3, TAN, 0.5); }
  }
  for (const s of both) for (const z of [35.8, 37.4, 39]) flat(out, 'glass', outer(s, 3.55), -s * z - 0.5, -s * z + 0.5, 20, 21.95, 0.05, DEEP);
  for (const u of [-2, 0, 2]) flat(out, 'glass', rear(34.7), u - 0.6, u + 0.6, 20, 21.95, 0.06, DEEP);
  for (const t of [0.22, 0.5, 0.78]) { const a = t * Math.PI, F = facade([3.95 * Math.cos(a), 39.7 + 3.95 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]); sash(out, F, 0, 0.6, ROWS[1], detail); }
}

/** One of the two gabled pavilions in front. */
function pavilion(out, s, detail) {
  const at = (a, y, z) => [s * a, y, z],
    e = HOUSE + 0.2;
  const body = [[10.95, 38.35], [28.3, 38.35], [28.3, 57.5], [10.95, 57.5]];
  extrude(out, 'stone', mirror(s, body), FOOT, HOUSE, STONE);
  const n = [6, 8, 10, 16][detail],
    bays = [[10.6, 3.05], [29, 3.2]];
  for (const [a, r] of bays) lathe(out, 'stone', [s * a, 47.45], [[FOOT, r, r], [HOUSE, r, r]], n, STONE);
  // Roofs: the steep wedge from bay to bay with rounded ends, and a pyramid's side to the north and to the south.
  const [p, q] = [at(10.9, 22.2, 47.45), at(28.9, 22.2, 47.45)],
    k = 3.45;
  for (const z of [47.45 - k, 47.45 + k]) slope(out, [at(10.9, e, z), at(28.9, e, z), q, p]);
  const m = Math.max(2, n / 2);
  for (const [tip, a, d] of [[p, 10.9, -1], [q, 28.9, 1]]) for (let i = 0; i < m; i++) { const w = (j) => { const t = -Math.PI / 2 + (Math.PI * j) / m; return at(a + d * k * Math.cos(t), e, 47.45 + k * Math.sin(t)); }; slope(out, [w(i), w(i + 1), tip]); }
  const top = at(19.7, 21.9, 47.45);
  for (const z of [38.33, 57.52]) {
    slope(out, [at(10.93, e, z), at(28.32, e, z), top]);
    for (const a of [10.93, 28.32]) slope(out, [at(a, e, z), at(a, e, 47.45), top]);
  }
  const S = front(57.5),
    O = outer(s, 28.3),
    I = inner(s, 10.95),
    N = rear(38.35);
  const span = (F, a, b) => [F.at(s, a), F.at(s, b)].sort((u, v) => u - v);
  // Gables: the large and the small one in front, one on the outer side.
  const [F1, F2, F3] = [front(60.35), front(58.7), outer(s, 28.75)];
  box(out, 'stone', s, [11.4, 17.6], [FOOT, 10], [57.3, 59], STONE);
  gabled(out, F1, F1.at(s, 14.5), 3.1, 9.9, 12.3, 15.4, 8, detail);
  box(out, 'stone', s, [23.1, 27.7], [FOOT, 10], [57.3, 58.45], STONE);
  gabled(out, F2, F2.at(s, 25.4), 2.3, 9.9, 12.3, 14.8, 6, detail);
  gabled(out, F3, F3.at(s, 55), 2.2, detail ? 9.9 : FOOT, 12.3, 14.7, 5, detail);
  const bow = [[11.8, 58.9], [11.8, 59.2], [12.9, 60.35], [16.1, 60.35], [17.2, 59.2], [17.2, 58.9]];
  extrude(out, 'stone', mirror(s, bow), FOOT, 9.95, STONE, { top: false });
  turretSmall(out, s, detail);
  if (!detail) return;
  box(out, 'stone', s, [28, 28.55], [FOOT, 9.95], [52.8, 57.2], STONE);
  for (const [F, a, b, stops] of [[N, 14, 28.6], [O, 38.4, 44.4], [O, 50.4, 52.8], [I, 50.4, 59.2], [S, 17.6, 23.1, [[S.at(s, 20.35), 1.75]]]]) gutter(out, F, span(F, a, b), HOUSE - 0.35, HOUSE + 0.24, stops);
  for (const [a, r] of bays) {
    lathe(out, 'trim', [s * a, 47.45], [[HOUSE - 0.35, r, r], [HOUSE - 0.3, r + 0.42, r + 0.42], [HOUSE + 0.24, r + 0.42, r + 0.42]], n, COPPER, { capTop: false });
    if (detail < 2) continue;
    lathe(out, 'stone', [s * a, 47.45], [[FOOT, r + 0.2, r + 0.2], [1.5, r + 0.2, r + 0.2], [1.6, r, r]], n, BASE, { capTop: false });
    for (const y of [6.05, 10.1]) lathe(out, 'trim', [s * a, 47.45], [[y, r, r], [y + 0.05, r + 0.15, r + 0.15], [y + 0.4, r + 0.15, r + 0.15], [y + 0.45, r, r]], n, TAN, { capTop: false });
  }
  // Plinth and bands on the straight walls.
  if (detail > 1) for (const [F, a, b] of [[N, 14, 28.3], [O, 38.4, 44.6], [O, 50.2, 57.5], [I, 50.2, 59], [S, 17.6, 28.3]]) { fbox(out, 'stone', F, ...span(F, a, b), FOOT, 1.5, 0, F === O ? 0.34 : 0.2, BASE); if (F !== S) course(out, F, ...span(F, a, b), 6.05, 6.5, F === O && a > 50 ? 0.36 : 0.15, TAN); }
  for (const r of ROWS) {
    for (const a of [15.6, 18.6, 21.6, 24.4]) sash(out, N, N.at(s, a), 0.5, r, detail);
    for (const z of [40.9, 43.1]) sash(out, O, O.at(s, z), 0.55, r, detail);
    for (const z of [54.1, 55.9]) sash(out, outer(s, 28.55), O.at(s, z), 0.58, r, detail);
    for (const z of [52.6, 56]) sash(out, I, I.at(s, z), r[0] > 5 ? 0.5 : 0.75, r, detail);
    for (const [a, q2, f] of [[10.6, 3.05, Math.PI], [29, 3.2, 0]]) for (const t of [-0.95, 0, 0.95]) { const w = f + (f ? -t : t), c = q2 * Math.cos(Math.PI / n), D = [Math.cos(w), Math.sin(w)]; sash(out, facade([s * (a + c * D[0]), 47.45 + c * D[1]], [D[1], -s * D[0]].map((v) => v * s)), 0, 0.55, r, detail, { d: 0.1 }); }
    for (const a of [24.4, 26.4]) sash(out, front(58.45), s * a, 0.55, r, detail);
    // The bow under the large gable.
    around(mirror(s, bow), (F, l) => { if (F.normal[1] < 0.3) return; const wide = Math.abs(F.normal[0]) < 0.1; if (l > 0.6) sash(out, F, l / 2, wide ? 0.75 : 0.42, r, detail); });
  }
  if (detail > 1) for (const [y, Y, d] of [[FOOT, 1.55, 0.2], [5.9, 6.15, 0.12], [6.15, 6.6, 0.42], [9.55, 9.95, 0.12]]) belt(out, mirror(s, bow), y, Y, d, y < 0 ? BASE : TAN, y < 0 ? 'stone' : 'trim');
  if (detail > 2) around(mirror(s, bow), (F, l) => { if (F.normal[1] > 0.3) corbels(out, F, 0, l, 5.75, 6.2, 0.38, detail, TAN, 0.5); });
  // Upper windows in the gables.
  for (const [F, a, w, y, Y, h] of [[F1, 14.5, 1.1, 10.8, 12.9, 0.38], [F2, 25.4, 0.95, 10.8, 12.6, 0.33], [F3, 55, 0.95, 10.8, 12.6, 0.33]]) {
    for (const i of [-1, 0, 1]) sash(out, F, F.at(s, a) + i * w, h, [y, Y], detail, { lintel: false });
    if (detail < 2) continue;
    course(out, F, F.at(s, a) - 3 * w, F.at(s, a) + 3 * w, y - 0.36, y - 0.05, 0.16, TAN);
    flat(out, 'trim', F, F.at(s, a) - w - h - 0.25, F.at(s, a) + w + h + 0.25, Y, Y + 0.34, 0.08, TAN);
    if (F === F1) flat(out, 'glass', F, F.at(s, a) - 0.17, F.at(s, a) + 0.17, 13.5, 14.5, 0.06, DEEP);
    else pane(out, 'glass', F, Array.from({ length: 9 }, (_, i) => { const t = Math.PI - (i * 2 * Math.PI) / 9; return [F.at(s, a) + 0.3 * Math.cos(t), 13.45 + 0.3 * Math.sin(t)]; }), 0.06, DEEP);
  }
  if (detail > 2) {
    for (const a of [11.75, 17.25]) for (const [y, w, d] of [[9.6, 0.35, 0.95], [9.25, 0.26, 0.6], [8.9, 0.18, 0.3]]) box(out, 'trim', s, [a - w, a + w], [y, y + 0.35], [58.9, 59 + d], TAN, true);
    corbels(out, F2, F2.at(s, 25.4) - 2.2, F2.at(s, 25.4) + 2.2, 9.7, 10.2, 0.2, detail, TAN, 0.7);
  }
  // Between the gables: the recessed balcony under a flat arch, its battlements, and the dormer above.
  const mid = S.at(s, 20.35),
    low = (h) => arch({ u: mid, half: h, low: 6.4, spring: 8.3, rise: h * 0.55 }, detail > 2 ? 5 : 2);
  pane(out, 'glass', S, low(2.2), 0.06, DEEP);
  if (detail > 1) { band(out, 'trim', S, low(2.2), low(2.62), 0.2, TAN); if (detail > 2) { reveal(out, 'trim', S, low(2.2), low(2.2), 0.2, 0.05, TAN); reveal(out, 'trim', S, low(2.62), low(2.62), 0, 0.2, TAN); sash(out, S, mid, 0.8, [6.6, 8.6], detail, { lintel: false, d: 0.09 }); } }
  box(out, 'trim', s, [17.6, 23.1], [10.2, 10.9], [57.4, 58.35], SOOT, true);
  teeth(out, front(58.35), mid - 2.7, mid + 2.7, 10.9, 11.25, -0.35, 0, detail, SOOT, 0.8);
  corbels(out, S, mid - 2.7, mid + 2.7, 9.7, 10.2, 0.7, detail, SOOT, 0.7);
  const D = front(57.62);
  gabled(out, D, mid, 1.75, 10.8, 13, 15, 5, detail);
  if (detail > 1) { for (const u of [-0.6, 0.6]) sash(out, D, mid + u, 0.42, [11, 12.3], detail, { lintel: false }); pane(out, 'glass', D, arch({ u: mid, half: 0.62, low: 12.7, spring: 13.2, rise: 0.95 }, 3), 0.06, GLASS); band(out, 'trim', D, arch({ u: mid, half: 0.62, low: 12.7, spring: 13.2, rise: 0.95 }, 3), arch({ u: mid, half: 0.85, low: 12.7, spring: 13.2, rise: 1.25 }, 3), 0.12, TAN); }
  // The small gable on each round bay, looking away from the front.
  for (const [a, r, dir] of [[29, 3.2, 1], [10.6, 3.05, -1]]) {
    const t = -0.95,
      D2 = [dir * Math.cos(t), Math.sin(t)],
      F = facade([s * (a + (r + 0.15) * D2[0]), 47.45 + (r + 0.15) * D2[1]], [D2[1], -s * D2[0]].map((v) => v * s));
    gabled(out, F, 0, 1, 10.6, 13.7, 15, 3.2, detail);
    sash(out, F, 0, 0.45, [11.3, 13.1], detail, { lintel: false });
  }
}
/** The turret at a pavilion's back corner. */
function turretSmall(out, s, detail) {
  const n = [4, 6, 8, 12][detail],
    c = [s * 27.8, 38.5],
    L = (slot, l, color, cap = false) => lathe(out, slot, c, l.map(([y, r]) => [y, r, r]), n, color, { capTop: cap, rotation: Math.PI / 4 - Math.PI / n });
  if (detail < 2) { L('stone', [[FOOT, 1.55], [11.6, 1.55], [12.6, 2]], STONE); return L('trim', [[12.6, 2], [14.1, 1.95]], SOOT, true); }
  L('stone', [[FOOT, 1.75], [1.5, 1.75], [1.6, 1.55], [6, 1.55]], STONE);
  L('trim', [[6, 1.55], [6.1, 1.72], [6.45, 1.72], [6.55, 1.55]], TAN);
  L('stone', [[6.55, 1.55], [11.2, 1.55]], STONE);
  L('trim', [[11.2, 1.55], [11.6, 1.75], [12.4, 2.05], [12.7, 2.05]], TAN);
  L('trim', [[12.7, 2.05], [12.8, 1.95], [14.1, 1.95]], SOOT, true);
  for (const r of ROWS) { const t = -Math.PI / 4, q = 1.5, F = facade([c[0] + s * q * Math.cos(t), c[1] + q * Math.sin(t)], [Math.sin(t), -s * Math.cos(t)].map((v) => v * s)); sash(out, F, 0, 0.26, r, detail, { d: 0.08 }); }
}

/** A porch: its floor, columns in pairs, the roof with corbels and battlements. `ring` runs round the outside; `open` tells walls that touch the house. */
function porch(out, ring, columns, open, detail) {
  extrude(out, 'stone', ring, FOOT, 1.6, BASE, { topColor: CONCRETE });
  extrude(out, 'trim', grow(ring, 0.12), detail > 1 ? 5.45 : 5.2, 6.35, TAN, { bottom: true });
  if (detail > 1) belt(out, ring, 5.95, 6.35, 0.4, TAN);
  for (const [x, z] of columns) pillar(out, x, z, 1.6, detail > 1 ? 5.45 : 5.2, detail);
  around(ring, (F, l) => {
    if (!open(F)) return;
    teeth(out, F, -0.3, l + 0.3, 6.35, 6.68, 0, 0.38, detail);
    corbels(out, F, 0, l, 5.62, 5.95, 0.34, detail, TAN, 0.6);
  });
}
function porches(out, detail) {
  if (!detail) {
    for (const s of both) { box(out, 'trim', s, [17.6, 28.4], [FOOT, 6.4], [57.5, 61.4], TAN); box(out, 'trim', s, [9.1, 10.95], [FOOT, 6.4], [50.4, 59.4], TAN); }
    return abox(out, 'trim', [-10.9, FOOT, 41.3], [10.9, 6.4, 44.4], TAN, { bottom: false });
  }
  const pairs = (list, d) => list.flatMap(([x, z, dx, dz]) => (d ? [[x - dx, z - dz], [x + dx, z + dz]] : [[x, z]]));
  for (const s of both) {
    // Before the front door, wider where the steps come up.
    const P = mirror(s, [[17.65, 57.5], [28.4, 57.5], [28.4, 61.4], [22.6, 61.4], [22.6, 62.3], [17.65, 62.3]]),
      twin = detail > 1;
    porch(out, P, pairs([[28, 61.05, 0, 0], [28, 58.6, 0, 0], [25.4, 61.05, 0.34, 0], [22.3, 61.6, 0, 0.36], [18, 61.6, 0, 0.36]], twin).map(([x, z]) => [s * x, z]), (F) => F.normal[1] > 0.5 || s * F.normal[0] > 0.5, detail);
    around(P, (F, l) => { if (F.normal[1] > 0.5 && l > 5.2) rail(out, F, 0, l, 1.6, detail, -0.05); if (s * F.normal[0] > 0.5 && l > 2) rail(out, F, 0, l, 1.6, detail, -0.05); });
    const G = front(62.3),
      c = s * 20.1;
    flight(out, 'trim', G, c - 1.7, c + 1.7, 0, 1.6, 0, 2.7, [1, 2, 5, 9][detail], rgb('93877c'), -0.6);
    for (const u of [-2, 2]) { box(out, 'trim', 1, [c + u - 0.22, c + u + 0.22], [-0.6, 1.1], [62.3, 65], TAN); if (detail > 1) { box(out, 'trim', 1, [c + u - 0.32, c + u + 0.32], [-0.6, 1.5], [64.7, 65.3], TAN); face(out, 'trim', [[c + u - 0.22, 1.1, 64.8], [c + u + 0.22, 1.1, 64.8], [c + u + 0.22, 2.5, 62.3], [c + u - 0.22, 2.5, 62.3]], [0, 1, 0], TAN); for (const k of both) face(out, 'trim', [[c + u + k * 0.22, 1.1, 64.8], [c + u + k * 0.22, 1.1, 62.3], [c + u + k * 0.22, 2.5, 62.3]], [k, 0, 0], TAN); } }
    flat(out, 'glass', front(57.5), s * 20.35 - 0.95, s * 20.35 + 0.95, 1.6, 4.7, 0.08, DOOR);
    // Along the court.
    porch(out, mirror(s, [[9.05, 50.5], [10.95, 50.5], [10.95, 60.2], [9.05, 60.2]]), pairs([[9.35, 50.8, 0, 0], [9.35, 53.9, 0, 0.34], [9.35, 57, 0, 0.34], [9.35, 59.9, 0, 0]], twin).map(([x, z]) => [s * x, z]).filter((v, i, L) => L.findIndex((w) => Math.hypot(w[0] - v[0], w[1] - v[1]) < 0.1) === i), (F) => F.normal[1] > 0.5 || s * F.normal[0] < -0.5, detail);
    rail(out, inner(s, 9.05), s > 0 ? 50.5 : -60.2, s > 0 ? 60.2 : -50.5, 1.6, detail, -0.05);
    // The terrace round the bow.
    const T = mirror(s, [[9.05, 60.1], [9.05, 61], [11, 61], [12.3, 62], [16.7, 62], [17.7, 61.2], [17.7, 58.9], [9.05, 58.9]]);
    extrude(out, 'stone', T, FOOT, 1.6, BASE, { topColor: CONCRETE });
    around(T, (F, l) => { if (F.normal[1] > 0.5) rail(out, F, 0, l, 1.6, detail, -0.05); });
  }
  // The bowed arcade before the tower.
  const C = [[10.9, 41.3], [10.9, 43.8], [5, 43.8], [2.8, 46], [-2.8, 46], [-5, 43.8], [-10.9, 43.8], [-10.9, 41.3]];
  porch(out, C, both.flatMap((s) => (detail > 1 ? [[10.4, 43.4], [8.3, 43.4], [7.7, 43.4], [5.4, 43.4], [4.8, 43.4], [2.9, 45.3], [2.3, 45.6]] : [[8, 43.4], [5, 43.4], [2.6, 45.5]]).map(([x, z]) => [s * x, z])), (F) => F.normal[1] > 0.3, detail);
  around(C, (F, l) => { if (F.normal[1] > 0.3 && l > 3 && l !== 5.6) { if (l < 5.8 && l > 5.5) { rail(out, F, 0, 1.5, 1.6, detail, -0.05); rail(out, F, l - 1.5, l, 1.6, detail, -0.05); } else rail(out, F, 0, l, 1.6, detail, -0.05); } });
  flight(out, 'trim', front(46), -1.25, 1.25, 0, 1.6, 0, 2.1, [1, 2, 5, 8][detail], rgb('93877c'), -0.6);
  flat(out, 'glass', front(43.66), -0.9, 0.9, 1.6, 4.6, 0.06, DOOR);
}

/** The gatehouse in front of the court, open through its arch and under its roof. */
function gate(out, detail) {
  const [w, z, Z] = [2.35, 61.1, 64.3];
  if (detail < 2) { abox(out, 'stone', [-w, -0.6, z], [w, 6.7, Z], STONE, { bottom: false }); if (detail) for (const F of [front(Z), rear(z)]) { round(out, F, 0, 0.72, 0, 3.1, 1, { glass: DEEP }); flat(out, 'glass', F, -1.4, 1.4, 5.1, 6.1, 0.05, DEEP); } }
  else {
    for (const s of both) abox(out, 'stone', [s > 0 ? 0.72 : -w, -0.6, z], [s > 0 ? w : -0.72, 3.4, Z], STONE, { bottom: false });
    for (const [F, k] of [[front(Z), 1], [rear(z), 1]]) {
      arcade(out, 'stone', F, -0.72, 0.72, 2.38, 3.4, [{ u: 0, half: 0.72, spring: 2.38 }], 0, 1.6 * k, detail > 2 ? 5 : 3, STONE, BASE);
      const L = (h) => arch({ u: 0, half: h, low: 0, spring: 2.38, round: true }, detail > 2 ? 5 : 3);
      band(out, 'trim', F, L(0.72), L(1.05), 0.12, TAN);
      if (detail > 2) { reveal(out, 'trim', F, L(1.05), L(1.05), 0, 0.12, TAN); reveal(out, 'trim', F, L(0.72), L(0.72), 0.12, 0, TAN); }
    }
    abox(out, 'stone', [-w, 3.4, z], [w, 4.95, Z], STONE, { bottom: false });
    abox(out, 'stone', [-w, 6.25, z], [w, 6.7, Z], STONE);
    for (const x of [-w, 1.45]) for (const q of [z, Z - 0.9]) abox(out, 'stone', [x, 4.95, q], [x + 0.9, 6.25, q + 0.9], STONE, { bottom: false });
    for (const q of [z + 0.2, Z - 0.2]) for (const x of [-0.85, -0.28, 0.28, 0.85]) lathe(out, 'trim', [x, q], [[4.95, 0.11, 0.11], [5.9, 0.09, 0.09], [6.25, 0.24, 0.24]], detail > 2 ? 6 : 4, TAN, { capTop: false });
    if (detail > 2) for (const F of [front(Z), rear(z)]) { fbox(out, 'trim', F, -1.6, 1.6, 4.8, 4.97, 0, 0.12, TAN, { bottom: true }); fbox(out, 'trim', F, -1.45, 1.45, 6.2, 6.4, 0, 0.08, TAN, { bottom: true }); for (const u of [-1.55, 1.55]) fbox(out, 'trim', F, u - 0.11, u + 0.11, 2.6, 3.2, 0, 0.32, SOOT, { bottom: true }); }
  }
  hip(out, 'slate', [-w - 0.3, z - 0.3, w + 0.3, Z + 0.3], 6.68, [-0.8, (z + Z) / 2, 0.8, (z + Z) / 2], 8.1, SHINGLE);
  if (detail > 1) abox(out, 'trim', [-w - 0.3, 6.6, z - 0.3], [w + 0.3, 6.72, Z + 0.3], COPPER);
}

function build(out, detail) {
  for (const s of both) {
    cells(out, s, detail);
    diagonal(out, s, detail);
    pavilion(out, s, detail);
  }
  rotunda(out, detail);
  house(out, detail);
  lantern(out, detail);
  porches(out, detail);
  gate(out, detail);
  // Louvred box on the ridge of the eastern cell house.
  if (detail) { const F = front(1.3); fbox(out, 'stone', F, 17.6, 20.6, 19.4, 20.9, -2.9, 0, SOOT); slope(out, [[17.3, 20.85, 1.6], [20.9, 20.85, 1.6], [20.9, 21.7, -0.15], [17.3, 21.7, -0.15]]); slope(out, [[17.3, 20.85, -1.9], [20.9, 20.85, -1.9], [20.9, 21.7, -0.15], [17.3, 21.7, -0.15]]); }
}
const skyline = (out) => build(out, 0);

const OVER = ['trim', 'glass'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

