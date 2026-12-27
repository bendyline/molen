/**
 * Aloha Tower, Honolulu Harbor (Arthur Reynolds, 1926): the cream-colored lighthouse and lookout, 184 ft to the top of its
 * roof and 40 ft more of signal mast, for four decades the tallest building in Hawaii. A cross-shaped base with an arched
 * portal lettered ALOHA in each arm; a square shaft with one tall slot of windows a side; a 12 ft clock dial on each face
 * under a balcony that says ALOHA again; a lookout between four corner turrets with rounded heads; an eight-sided copper
 * roof with a pointed dormer a side and a green crown.
 *
 * Frame (footprint.json): +X the front to the town (east-north-east), -X the pier; the passage runs through along X. All
 * four sides are alike: each is drawn in a frame of its own whose depth `d` is the distance from the tower's axis.
 * Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#2c353b', roughness: 0.25 },
};

import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const CREAM = rgb('e4dcc6'),
  SOFFIT = rgb('b9b19c'),
  SPANDREL = rgb('c9ba86'),
  TEAL = rgb('3f7f78'),
  TEAL_PALE = rgb('6fa79f'),
  COPPER = rgb('8a8f7c'),
  DIAL = rgb('ccd0c8'),
  INK = rgb('33393a'),
  WHITE = rgb('e6e8e8'),
  FLOOR = rgb('a9a294'),
  DARK = rgb('2c3133'),
  PALE = CREAM,
  GLASS = rgb('3a454c'),
  SASH = TEAL,
  SHADE = DARK,
  GILT = INK;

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

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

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

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

const pick = (d, ...values) => values[d];
const minus = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (points) => [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / points.length);

/** A convex polygon turned so that it faces `want`; a slightly bent one keeps a normal for each of its triangles. */
function face(out, slot, points, want, color) {
  let n = [0, 0, 0];
  for (let i = 1; i + 1 < points.length; i++) n = n.map((v, k) => v + cross(minus(points[i], points[0]), minus(points[i + 1], points[0]))[k]);
  const p = dot(n, want) < 0 ? points.toReversed() : points;
  for (let i = 1; i + 1 < p.length; i++) if (Math.hypot(...cross(minus(p[i], p[0]), minus(p[i + 1], p[0]))) > 1e-4) tri(out, slot, p[0], p[i], p[i + 1], color);
}

/** Rings of equal length joined into a convex tube whose faces look away from its axis. A function gives each side its color (-1 = the ends). */
function tube(out, slot, rings, color, { a = true, b = true } = {}) {
  const tint = typeof color === 'function' ? color : () => color;
  for (let j = 0; j + 1 < rings.length; j++) {
    const c = mean([...rings[j], ...rings[j + 1]]),
      axis = minus(mean(rings[j + 1]), mean(rings[j])),
      l = dot(axis, axis) || 1;
    rings[j].forEach((_, i) => {
      const k = (i + 1) % rings[j].length,
        q = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      const w = minus(mean(q), c),
        t = dot(w, axis) / l;
      face(out, slot, q, w.map((v, m) => v - axis[m] * t), tint(i));
    });
  }
  const along = minus(mean(rings.at(-1)), mean(rings[0]));
  if (a) face(out, slot, rings[0], along.map((v) => -v), tint(-1));
  if (b) face(out, slot, rings.at(-1), along, tint(-1));
}

/** A straight bar of square section between two points; its ends stay open unless asked for. */
function rod(out, slot, p, q, w, color, { h = w, caps = false } = {}) {
  const axis = minus(q, p),
    l = Math.hypot(...axis),
    e = axis.map((v) => v / l);
  let u = Math.abs(e[1]) > 0.95 ? [1, 0, 0] : cross(e, [0, 1, 0]);
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = cross(u, e);
  const ring = (c) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => c.map((x, i) => x + (u[i] * s * w) / 2 + (v[i] * t * h) / 2));
  tube(out, slot, [ring(p), ring(q)], color, { a: caps, b: caps });
}

const box = (out, slot, x0, x1, y0, y1, z0, z1, color, bottom = true) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });

/** Posts and rails along a line of [x, y, z] points. */
function railing(out, slot, path, h, d, { pitch = 2, rails = 2, w = 0.07, color } = {}) {
  if (d < 2) return;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[2] - a[2]),
      n = Math.max(1, Math.round(l / (d > 2 ? pitch : pitch * 2)));
    const at = (k, up) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + up, a[2] + (b[2] - a[2]) * k];
    for (let r = 1; r <= (d > 2 ? rails : 1); r++) rod(out, slot, at(0, (h * r) / (d > 2 ? rails : 1)), at(1, (h * r) / (d > 2 ? rails : 1)), w, color);
    for (let k = 0; k <= n; k++) if (k < n || i === path.length - 2) rod(out, slot, at(k / n, 0), at(k / n, h), w, color);
  }
}

/** Letters as strokes on a grid 4 wide and 6 high. */
const GLYPHS = {
  A: ['0,0 0,4 2,6 4,4 4,0', '0,2.6 4,2.6'], B: ['0,0 0,6 3,6 4,5 4,4 3,3.1 0,3.1', '3,3.1 4,2.2 4,1 3,0 0,0'], C: ['4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5'],
  D: ['0,0 0,6 2.6,6 4,4.6 4,1.4 2.6,0 0,0'], E: ['4,0 0,0 0,6 4,6', '0,3.1 3.2,3.1'], F: ['0,0 0,6 4,6', '0,3.1 3.2,3.1'], G: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.8 2.4,2.8'], H: ['0,0 0,6', '4,0 4,6', '0,3.1 4,3.1'],
  I: ['2,0 2,6'], L: ['0,6 0,0 4,0'], M: ['0,0 0,6 2,3 4,6 4,0'], N: ['0,0 0,6 4,0 4,6'], O: ['1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0'], R: ['0,0 0,6 3,6 4,5 4,4 3,3.1 0,3.1', '2,3.1 4,0'],
  S: ['0,1 1,0 3,0 4,1 4,2.2 3,3.1 1,3.1 0,4 0,5 1,6 3,6 4,5'], T: ['2,0 2,6', '0,6 4,6'], U: ['0,6 0,1 1,0 3,0 4,1 4,6'], V: ['0,6 2,0 4,6'], Y: ['0,6 2,3 4,6', '2,3 2,0'], Z: ['0,6 4,6 0,0 4,0'],
  4: ['3,0 3,6 0,1.6 4,1.6'],
  3: ['0,5 1,6 3,6 4,5 4,4 3,3.1 1.4,3.1', '3,3.1 4,2.2 4,1 3,0 1,0 0,1'], 6: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.4 3,3.3 0,3.3'], 9: ['0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,3.7 1,2.8 4,2.8'],
};
/** A line of lettering h high whose middle stands at u on a wall. */
function letters(out, slot, F, text, u, y, h, d, color, { wide = 0.62, weight = 0.15, gap = 0.3 } = {}) {
  const w = h * wide,
    step = w + h * gap;
  let at = u - (text.length * step - h * gap) / 2;
  for (const c of text) {
    for (const line of GLYPHS[c] ?? []) {
      const p = line.split(' ').map((q) => q.split(',').map(Number)).map(([a, b]) => [at + (a / 4) * w, y + (b / 6) * h]);
      for (let i = 0; i + 1 < p.length; i++) strip(out, slot, F, p[i], p[i + 1], d, h * weight, color);
    }
    at += step;
  }
}

const ARM = 6.1, // half the width of each arm of the base
  REACH = 8.3, // and how far it stands out from the axis
  BASE = 11.6,
  SHAFT = 4.88,
  SLOT = 2.2;
const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]].map((along, i) => ({ F: facade([0, 0], along), through: i % 2 === 0 }));
const circle = (y, r, n, turn = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(turn + (i / n) * 6.28318), y, r * Math.sin(turn + (i / n) * 6.28318)]);

function base(out, d) {
  const cross = (e) => [[-REACH - e, -ARM - e], [-ARM - e, -ARM - e], [-ARM - e, -REACH - e], [ARM + e, -REACH - e], [ARM + e, -ARM - e], [REACH + e, -ARM - e], [REACH + e, ARM + e], [ARM + e, ARM + e], [ARM + e, REACH + e], [-ARM - e, REACH + e], [-ARM - e, ARM + e], [-REACH - e, ARM + e]];
  if (d < 1) return extrude(out, 'stucco', cross(0.05), -1.5, BASE, CREAM, { top: true, bottom: false });
  const lower = (s, y0, y1) => extrude(out, 'stucco', [[-REACH - 0.15, 2.17], [REACH + 0.15, 2.17], [REACH + 0.15, ARM + 0.15], [ARM + 0.15, ARM + 0.15], [ARM + 0.15, REACH + 0.15], [-ARM - 0.15, REACH + 0.15], [-ARM - 0.15, ARM + 0.15], [-REACH - 0.15, ARM + 0.15]][s > 0 ? 'slice' : 'toReversed']().map(([x, z]) => [x, s * z]), y0, y1, CREAM, { top: false, bottom: false });
  // the passage stays open between the two halves of the ground floor
  for (const s of [1, -1]) lower(s, -1.5, 3.7);
  box(out, 'trim', -REACH - 0.6, REACH + 0.6, -1.5, 0.06, -2.17, 2.17, FLOOR, false);
  extrude(out, 'stucco', cross(0.15), 3.7, 4.7, CREAM, { top: true, bottom: true });
  extrude(out, 'stucco', cross(0), 4.7, BASE, CREAM, { top: true, bottom: false });
  if (d > 1) extrude(out, 'stucco', cross(0.22), BASE - 0.55, BASE - 0.05, CREAM, { top: true, bottom: true });
  for (const { F, through } of SIDES) {
    portal(out, F, through, d);
    if (d < 2) continue;
    // narrow lights in the flanks of the arms
    for (const s of [1, -1]) {
      const G = s > 0 ? { P: (u, y, e) => F.P(ARM + e, y, 7.2 - u) } : { P: (u, y, e) => F.P(-ARM - e, y, 7.2 + u) };
      const o = arch({ u: 0, half: 0.36, low: 6.6, spring: 9.2, round: true }, d > 2 ? 5 : 3);
      pane(out, 'glass', G, o, 0.06, GLASS);
      if (d > 2) band(out, 'stucco', G, o, arch({ u: 0, half: 0.56, low: 6.6, spring: 9.2, round: true }, 5), 0.12, CREAM);
      course(out, G, -0.6, 0.6, 6.35, 6.6, 0.2, CREAM, 'stucco');
    }
  }
}
/** One arm's front: passage or doors, lattice, name, lunette, all between pilasters that carry an arch. */
function portal(out, F, through, d) {
  const D = REACH;
  if (!through) flat(out, 'trim', F, -2.17, 2.17, 0, 3.7, D + 0.2, DARK);
  flat(out, d > 1 ? 'glass' : 'trim', F, -2.17, 2.17, 3.9, 5, D + 0.2, d > 1 ? GLASS : TEAL);
  const steps = pick(d, 0, 4, 7, 12),
    inner = arch({ u: 0, half: 2.17, low: 6.75, spring: 7.15, round: true }, steps),
    outer = arch({ u: 0, half: 3.45, low: 6.75, spring: 7.15, round: true }, steps);
  pane(out, 'glass', F, inner, D + 0.06, GLASS);
  if (d < 2) return;
  for (const s of [1, -1]) {
    const [a, b] = s > 0 ? [2.17, 3.5] : [-3.5, -2.17];
    fbox(out, 'stucco', F, a, b, -0.4, 6.6, D - 0.1, D + 0.5, CREAM, {});
    fbox(out, 'stucco', F, a - 0.2, b + 0.2, 6.55, 6.85, D - 0.1, D + 0.72, CREAM, { bottom: true });
    fbox(out, 'stucco', F, a - 0.08, b + 0.08, 6.85, 7.15, D - 0.1, D + 0.6, CREAM, {});
    // small ground-floor windows under a peaked hood
    const u = s * 4.75;
    flat(out, 'glass', F, u - 0.55, u + 0.55, 1.05, 3, D + 0.2, GLASS);
    fbox(out, 'stucco', F, u - 0.7, u + 0.7, 0.85, 1.05, D, D + 0.36, CREAM, { bottom: true });
    fbox(out, 'stucco', F, u - 0.8, u + 0.8, 3, 3.5, D, D + 0.34, CREAM, { bottom: true });
    gable(out, F, u, 0.8, 3.5, 0.35, D + 0.34, CREAM, 'stucco', D + 0.1);
    if (d > 2) for (let i = 1; i < 5; i++) flat(out, 'trim', F, u - 0.55, u + 0.55, 1.05 + i * 0.39 - 0.04, 1.05 + i * 0.39 + 0.04, D + 0.24, TEAL);
  }
  band(out, 'stucco', F, inner, outer, D + 0.5, CREAM);
  reveal(out, 'stucco', F, outer, outer, D, D + 0.5, CREAM);
  reveal(out, 'stucco', F, inner, inner, D + 0.5, D, CREAM);
  // name and beams
  fbox(out, 'stucco', F, -2.17, 2.17, 5, 6.75, D - 0.1, D + 0.24, CREAM, { bottom: true });
  fbox(out, 'stucco', F, -2.17, 2.17, 3.62, 3.92, D - 0.1, D + 0.4, CREAM, { bottom: true });
  fbox(out, 'stucco', F, -2.17, 2.17, 6.6, 6.78, D - 0.1, D + 0.4, CREAM, { bottom: true });
  letters(out, 'trim', F, 'ALOHA', 0, 5.4, 0.85, D + 0.3, TEAL, { wide: 0.62, weight: 0.17, gap: 0.27 });
  const bar = (a, b, w = 0.09) => strip(out, 'trim', F, a, b, D + 0.14, w, TEAL);
  for (let i = -3; i <= 3; i++) bar([i * 0.62, 6.78], [i * 0.62, 7.15 + Math.sqrt(4.7 - (i * 0.62) ** 2)], i % 2 ? 0.07 : 0.11);
  for (const y of [7.6, 8.35]) bar([-Math.sqrt(4.7 - (y - 7.15) ** 2), y], [Math.sqrt(4.7 - (y - 7.15) ** 2), y]);
  const grid = (a, b, w = 0.07) => strip(out, 'trim', F, a, b, D + 0.26, w, TEAL_PALE);
  for (const y of [3.98, 4.9]) grid([-2.17, y], [2.17, y], 0.12);
  for (let i = -3; i <= 3; i++) grid([i * 0.72, 3.95], [i * 0.72, 4.95], i % 2 ? 0.06 : 0.1);
  if (d > 2) for (let i = -3; i < 3; i++) for (const k of [0, 1]) grid([(i + k) * 0.72, 3.98], [(i + 1 - k) * 0.72, 4.9], 0.05);
  if (d > 2) {
    for (const s of [1, -1]) for (const k of [0, 1]) bar([s * 1.24 * k, 6.78], [s * 1.24 * (1 - k), 8.35], 0.05);
    if (through) for (const s of [1, -1]) box(out, 'trim', ...sort2(F.P(s * 2.1, 0, D - 0.6)[0], F.P(s * 1.95, 0, D - 0.4)[0]), 0.06, 3.6, ...sort2(F.P(s * 2.1, 0, D - 0.6)[2], F.P(s * 1.95, 0, D - 0.4)[2]), TEAL, false);
  }
  // balcony over the arch
  fbox(out, 'stucco', F, -3.7, 3.7, BASE - 0.15, BASE + 0.3, D - 0.6, D + 0.95, CREAM, { bottom: true });
  for (const u of [-3, 0, 3]) for (const e of [-0.3, 0.3]) fbox(out, 'stucco', F, u + e - 0.16, u + e + 0.16, BASE - 0.75, BASE - 0.1, D, D + 0.7, CREAM, { bottom: true });
  const rail = [[-3.5, 0.75], [3.5, 0.75]].map(([u, e]) => F.P(u, BASE + 0.3, D + e));
  railing(out, 'trim', rail, 1.05, d, { pitch: 0.6, rails: 2, w: 0.08, color: TEAL_PALE });
}
const sort2 = (a, b) => (a < b ? [a, b] : [b, a]);

const ROWS = 7,
  STEP = 3.42,
  FIRST = 12.7;
function shaft(out, d) {
  // corner blocks at its foot
  for (const a of [1, -1]) for (const b of [1, -1]) {
    const part = (lo, hi, y0, y1) => box(out, 'stucco', ...sort2(a * lo, a * hi), y0, y1, ...sort2(b * lo, b * hi), CREAM, y0 > BASE + 1);
    part(2.45, 6, BASE - 0.1, d ? 14.6 : 15.1);
    if (d) part(2.3, 6.22, 14.6, 15.1);
    if (d > 1) part(2.38, 6.1, 13.9, 14.12);
  }
  const half = (y) => SHAFT - (0.18 * (y - BASE)) / 30;
  if (d < 2) {
    tube(out, 'stucco', [BASE - 0.1, 41.3].map((y) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [x * half(y), y, z * half(y)])), CREAM, { a: false });
    for (const { F } of SIDES) {
      if (!d) { flat(out, 'glass', F, -SLOT, SLOT, BASE + 0.4, 36, SHAFT + 0.12, GLASS); continue; }
      const q = (y0, y1, color, slot, e) => quad4(out, slot, F.P(-SLOT, y0, half(y0) + e), F.P(SLOT, y0, half(y0) + e), F.P(SLOT, y1, half(y1) + e), F.P(-SLOT, y1, half(y1) + e), color);
      for (let i = 0; i < ROWS; i++) {
        q(FIRST + i * STEP, FIRST + i * STEP + 1.75, GLASS, 'glass', 0.1);
        q(FIRST + i * STEP + 1.75, FIRST + (i + 1) * STEP, SPANDREL, 'stucco', 0.1);
      }
    }
  } else {
    // four piers and the walls set back between them
    for (const a of [1, -1]) for (const b of [1, -1]) {
      const at = (y) => { const h = half(y); return [[SLOT, SLOT], [h, SLOT], [h, h], [SLOT, h]].map(([x, z]) => [a * x, y, b * z]); };
      tube(out, 'stucco', [at(BASE - 0.1), at(41.3)], CREAM, { a: false, b: false });
    }
    for (const { F } of SIDES) {
      const back = (y) => half(y) - 0.5;
      const q = (u0, u1, y0, y1, color, slot, e) => quad4(out, slot, F.P(u0, y0, back(y0) + e), F.P(u1, y0, back(y0) + e), F.P(u1, y1, back(y1) + e), F.P(u0, y1, back(y1) + e), color);
      q(-SLOT, SLOT, BASE - 0.1, 36.2, SPANDREL, 'stucco', 0);
      for (let i = 0; i < ROWS; i++) {
        const y = FIRST + i * STEP;
        for (const c of [-1.5, 0, 1.5]) {
          q(c - 0.55, c + 0.55, y, y + 1.75, GLASS, 'glass', 0.08);
          if (d < 3) continue;
          for (const t of [0.58, 1.16]) q(c - 0.55, c + 0.55, y + t - 0.035, y + t + 0.035, WHITE, 'trim', 0.13);
          q(c - 0.62, c + 0.62, y - 0.16, y - 0.02, CREAM, 'stucco', 0.14);
          strip(out, 'stucco', { P: (u, h, e) => F.P(u, h, back(h) + e) }, [c - 0.5, y + 2.05], [c, y + 2.95], 0.06, 0.09, CREAM);
          strip(out, 'stucco', { P: (u, h, e) => F.P(u, h, back(h) + e) }, [c + 0.5, y + 2.05], [c, y + 2.95], 0.06, 0.09, CREAM);
        }
      }
      for (const c of [-0.75, 0.75]) {
        const P = (u, y, e) => F.P(u, y, back(y) + e);
        quad4(out, 'stucco', P(c - 0.18, BASE, 0.36), P(c + 0.18, BASE, 0.36), P(c + 0.18, 36.2, 0.36), P(c - 0.18, 36.2, 0.36), CREAM);
        for (const s of [1, -1]) face(out, 'stucco', [P(c + s * 0.18, BASE, 0), P(c + s * 0.18, BASE, 0.36), P(c + s * 0.18, 36.2, 0.36), P(c + s * 0.18, 36.2, 0)], minus(F.P(s, 0, 0), F.P(0, 0, 0)), CREAM);
      }
      // the clock's panel
      quad4(out, 'stucco', F.P(-SLOT, 36, half(36) - 0.12), F.P(SLOT, 36, half(36) - 0.12), F.P(SLOT, 41.3, half(41) - 0.12), F.P(-SLOT, 41.3, half(41) - 0.12), CREAM);
      face(out, 'stucco', [F.P(-SLOT, 36, half(36) - 0.12), F.P(SLOT, 36, half(36) - 0.12), F.P(SLOT, 36, half(36) - 0.6), F.P(-SLOT, 36, half(36) - 0.6)], [0, -1, 0], SOFFIT);
      fbox(out, 'stucco', F, -SLOT, SLOT, 35.7, 36, half(36) - 0.5, half(36) + 0.05, CREAM, { bottom: true });
    }
  }
  for (const { F } of SIDES) clock(out, F, half(38.4) + (d < 2 ? 0.1 : 0.02), d);
}
function clock(out, F, e, d) {
  if (!d) return;
  const n = pick(d, 0, 10, 20, 32),
    y = 38.4,
    r = 1.83;
  const disc = (rad, at) => Array.from({ length: n }, (_, i) => F.P(rad * Math.cos((i / n) * 6.28318), y + rad * Math.sin((i / n) * 6.28318), at));
  fan(out, 'trim', disc(r, e), DIAL);
  if (d < 2) return;
  ring(out, F, 0, y, r, e + 0.06, n, 0.16, INK);
  ring(out, F, 0, y, r * 0.62, e + 0.06, n, 0.07, INK);
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * 6.28318;
    strip(out, 'trim', F, [r * 0.68 * Math.sin(q), y + r * 0.68 * Math.cos(q)], [r * 0.9 * Math.sin(q), y + r * 0.9 * Math.cos(q)], e + 0.06, 0.17, INK);
  }
  for (const [q, l, w] of [[0.3, 0.5, 0.17], [1.55, 0.82, 0.11]]) strip(out, 'trim', F, [-0.2 * Math.sin(q), y - 0.2 * Math.cos(q)], [r * l * Math.sin(q), y + r * l * Math.cos(q)], e + 0.11, w, INK);
}

/** The lookout: balcony, four corner turrets with rounded heads, open bays between them. */
function lookout(out, d) {
  const H = 4.7;
  if (d > 1) {
    box(out, 'stucco', -5.05, 5.05, 40.9, 41.35, -5.05, 5.05, CREAM);
    box(out, 'stucco', -5.35, 5.35, 41.35, 41.75, -5.35, 5.35, CREAM);
  } else box(out, 'stucco', -5.3, 5.3, 41, 41.7, -5.3, 5.3, CREAM);
  // the room behind and the walls over the open bays
  box(out, 'trim', -3.2, 3.2, 41.7, 45, -3.2, 3.2, DARK, false);
  box(out, 'stucco', -4.45, 4.45, 44.7, 46.4, -4.45, 4.45, CREAM);
  if (d > 1) box(out, 'stucco', -4.75, 4.75, 45.75, 46.05, -4.75, 4.75, CREAM);
  for (const a of [1, -1]) for (const b of [1, -1]) {
    const w = 1.35,
      c = H - w;
    box(out, 'stucco', ...sort2(a * (c - w), a * H), 41.7, 47.55, ...sort2(b * (c - w), b * H), CREAM, false);
    const n = pick(d, 2, 4, 8, 12);
    // two barrels that cross
    const bow = Array.from({ length: n + 1 }, (_, i) => [w * Math.cos((i / n) * Math.PI), 47.55 + w * Math.sin((i / n) * Math.PI)]);
    if (d) for (const t of [0, 1]) {
      const at = ([p, y], q) => (t ? [a * c + p, y, b * c + q] : [a * c + q, y, b * c + p]);
      tube(out, 'stucco', [-w, w].map((q) => bow.map((p) => at(p, q))), CREAM);
    } else tube(out, 'stucco', [[47.55, w], [48.5, w * 0.7]].map(([y, r]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [a * c + x * r, y, b * c + z * r])), CREAM, { a: false });
  }
  for (const { F } of SIDES) {
    // balcony with the name
    fbox(out, 'stucco', F, -2.75, 2.75, 41.3, 42.75, 4.6, 5.75, CREAM, { bottom: true });
    if (d < 2) continue;
    fbox(out, 'stucco', F, -2.85, 2.85, 41.2, 41.45, 4.6, 5.9, CREAM, { bottom: true });
    letters(out, 'trim', F, 'ALOHA', 0, 41.65, 0.85, 5.82, TEAL, { wide: 0.75, weight: 0.17, gap: 0.28 });
    railing(out, 'trim', [F.P(-2.7, 42.75, 5.65), F.P(2.7, 42.75, 5.65)], 0.45, d, { pitch: 0.5, rails: 1, w: 0.07, color: TEAL_PALE });
    for (const u of [-2.45, 2.45]) {
      fbox(out, 'stucco', F, u - 0.24, u + 0.24, 40.5, 41.25, 4.5, 5.6, CREAM, { bottom: true });
      fbox(out, 'stucco', F, u - 0.24, u + 0.24, 39.7, 40.55, 4.5, 5.15, CREAM, { bottom: true });
    }
    // the hood over the open bay and the slits of the turrets
    fbox(out, 'stucco', F, -1.95, 1.95, 44.45, 44.8, 4.3, 4.95, CREAM, { bottom: true });
    gable(out, F, 0, 1.95, 44.8, 0.4, 4.85, CREAM, 'stucco', 4.3);
    for (const s of [1, -1]) {
      const o = arch({ u: s * (H - 1.35), half: 0.3, low: 42.6, spring: 46.8, round: true }, d > 2 ? 5 : 3);
      pane(out, 'glass', F, o, H + 0.06, GLASS);
      if (d > 2) band(out, 'stucco', F, o, arch({ u: s * (H - 1.35), half: 0.5, low: 42.6, spring: 46.8, round: true }, 5), H + 0.12, CREAM);
      fbox(out, 'stucco', F, s * (H - 1.35) - 0.55, s * (H - 1.35) + 0.55, 42.3, 42.55, H, H + 0.22, CREAM, { bottom: true });
    }
  }
}
function crown(out, d) {
  const n = 8,
    turn = Math.PI / 8;
  const k = 1 / Math.cos(Math.PI / 8);
  const line = pick(d, [[46.3, 4], [50.5, 3.2], [54.9, 1.15]], [[46.3, 4.1], [49, 3.75], [51.5, 2.75], [54.9, 1.15]], [[46.3, 4.1], [48, 3.95], [49.6, 3.55], [51.2, 2.9], [52.8, 2.1], [54, 1.5], [54.9, 1.15]], [[46.3, 4.1], [48, 3.95], [49.6, 3.55], [51.2, 2.9], [52.8, 2.1], [54, 1.5], [54.9, 1.15]]);
  tube(out, 'copper', line.map(([y, r]) => circle(y, r * k, n, turn)), COPPER, { a: false });
  if (d > 1) for (let i = 0; i < 8; i++) for (let j = 0; j + 1 < line.length; j++) rod(out, 'copper', circle(line[j][0], line[j][1] * k, n, turn)[i], circle(line[j + 1][0], line[j + 1][1] * k, n, turn)[i], 0.16, COPPER);
  // a pointed dormer with one slit on each side
  if (d) for (const { F } of SIDES) {
    const at = (y) => 4.6 - 0.2 * (y - 46.3);
    const side = [[-1.3, 46.3], [-0.85, 48.4], [-0.8, 50.9], [0, 51.7], [0.8, 50.9], [0.85, 48.4], [1.3, 46.3]];
    face(out, 'stucco', side.map(([u, y]) => F.P(u, y, at(y))), minus(F.P(0, 0.2, 1), F.P(0, 0, 0)), CREAM);
    for (let i = 0; i + 1 < side.length; i++) {
      const [p, q] = [side[i], side[i + 1]];
      face(out, 'stucco', [F.P(...p, at(p[1])), F.P(...q, at(q[1])), F.P(...q, 0.8), F.P(...p, 0.8)], minus(F.P((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 49, 0), F.P(0, 0, 0)), CREAM);
    }
    const G = { P: (u, y, e) => F.P(u, y, at(y) + e) };
    if (d > 1) {
      pane(out, 'glass', G, arch({ u: 0, half: 0.24, low: 47.2, spring: 50.5, round: true }, d > 2 ? 5 : 3), 0.07, GLASS);
      if (d > 2) for (let i = 1; i < 7; i++) flat(out, 'trim', G, -0.24, 0.24, 47.2 + i * 0.5 - 0.03, 47.2 + i * 0.5 + 0.03, 0.12, WHITE);
    }
  }
  // the green crown and the signal mast
  const m = pick(d, 6, 8, 12, 18);
  tube(out, 'trim', [circle(54.7, 1.2, m), circle(55.15, 1.25, m), circle(55.3, 1.55, m), circle(55.5, 1.55, m)], TEAL);
  if (d > 1) {
    const top = circle(55.5, 1.45, m);
    railing(out, 'trim', [...top, top[0]], 0.9, d, { pitch: 0.7, rails: 2, w: 0.08, color: TEAL });
  }
  rod(out, 'trim', [0, 55.4, 0], [0, 61, 0], pick(d, 0.4, 0.34, 0.26, 0.24), WHITE);
  rod(out, 'trim', [0, 61, 0], [0, 68, 0], pick(d, 0.3, 0.26, 0.17, 0.16), WHITE, { caps: true });
  rod(out, 'trim', [0, 63.6, -5.8], [0, 63.6, 5.8], pick(d, 0.3, 0.24, 0.13, 0.12), WHITE, { caps: true });
  if (d < 2) return;
  for (const s of [1, -1]) {
    rod(out, 'trim', [0, 64.3, 0], [0, 63.7, s * 5], 0.09, WHITE);
    rod(out, 'trim', [0, 60.6, 0], [0, 63.6, s * 2.6], 0.09, WHITE);
  }
  box(out, 'trim', -0.35, 0.35, 66.3, 66.45, -0.35, 0.35, WHITE);
}

function build(out, d) {
  base(out, d);
  shaft(out, d);
  lookout(out, d);
  crown(out, d);
}
const skyline = (out) => build(out, 0);
const OVER = undefined;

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

