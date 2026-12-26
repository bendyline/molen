/**
 * Château d'Azay-le-Rideau: two wings of white tuffeau standing in the Indre, their steep slate roofs set over a
 * corbelled wall walk with red shutters. Four corner turrets hang from carved corbels and a stouter round tower
 * rises beside the bridge; stone dormers with curved gables break the eaves all round; the court front carries the
 * open grand staircase, four storeys of paired bays under a stepped gable, and the park front a triple dormer.
 *
 * Frame (footprint.json): +X runs along the long wing (south-southeast of east), +Z looks to the park water, so the
 * court opens toward -Z and +X. Y = 0 is the river; the court lies 2.2 m above it. Plan from the mapped outline and
 * the IGN orthophoto, heights from IGN LiDAR HD, storeys and carving read from photographs
 * (reference-observations.json). One recipe draws all four levels (0 skyline to 3 closeup).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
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
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
/** A flat pilaster with base and a flaring leafy capital. */
function pilaster(out, F, u, half, y, Y, d, detail, { color, tip = color, leaf = tip, slot = 'trim', cap: c = 1.1, base = 0.6, deep = 0 } = {}) {
  if (detail < 2) return stud(out, slot, F, u - half, u + half, y, Y, deep, d, color, { top: false });
  const P = F.P,
    y1 = Y - c,
    e = half * 0.28;
  stud(out, slot, F, u - half, u + half, y, y1, deep, d, color, { top: false });
  if (detail > 2 && base) stud(out, slot, F, u - half - 0.12, u + half + 0.12, y, y + base, deep, d + 0.12, color);
  quad4(out, slot, P(u - half, y1, d), P(u + half, y1, d), P(u + half + e, Y, d + e), P(u - half - e, Y, d + e), tip);
  quad4(out, slot, P(u - half, y1, deep), P(u - half, y1, d), P(u - half - e, Y, d + e), P(u - half - e, Y, deep), tip);
  quad4(out, slot, P(u + half, y1, d), P(u + half, y1, deep), P(u + half + e, Y, deep), P(u + half + e, Y, d + e), tip);
  if (detail < 3) return;
  stud(out, slot, F, u - half - 0.05, u + half + 0.05, y1 - 0.12, y1, deep, d + 0.07, tip, { bottom: true });
  for (const k of [-1, 0, 1]) {
    const v = u + k * half * 0.66,
      g = half * 0.24;
    pane(out, slot, F, [[v - g, y1 + 0.05], [v - g * 0.6, y1 + c * 0.55], [v + g * 0.6, y1 + c * 0.55], [v + g, y1 + 0.05]], d + 0.1 + e * 0.35, leaf);
  }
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
/** A carved panel: a field in a frame with a row of small figures. */
function relief(out, F, a, b, y, Y, detail, { color, dark, light = color, slot = 'trim', step = 0.75, frame = dark } = {}) {
  flat(out, slot, F, a, b, y, Y, detail < 2 ? 0.12 : 0.05, color);
  if (detail < 3) return;
  for (const [p, q, r, s] of [[a - 0.1, b + 0.1, y - 0.1, y], [a - 0.1, b + 0.1, Y, Y + 0.1], [a - 0.1, a, y, Y], [b, b + 0.1, y, Y]]) flat(out, slot, F, p, q, r, s, 0.1, frame);
  const h = Y - y,
    n = Math.max(1, Math.round((b - a) / (step * h * 0.62)));
  for (const i of range(n)) {
    const u = a + ((b - a) * (i + 0.5 + (((i * 5) % 7) / 7 - 0.5) * 0.35)) / n,
      w = h * 0.13,
      t = Y - h * (0.08 + ((i * 3) % 5) * 0.015);
    pane(out, slot, F, [[u - w * 1.35, y + h * 0.05], [u - w * 0.8, t - h * 0.3], [u - w * 0.5, t - h * 0.17], [u + w * 0.5, t - h * 0.17], [u + w * 0.8, t - h * 0.3], [u + w * 1.35, y + h * 0.05]], 0.12, i % 2 ? light : dark);
    pane(out, slot, F, ring(u, t - h * 0.09, h * 0.065, h * 0.08, 5), 0.13, light);
    if (i % 2) flat(out, slot, F, u + w * 0.7, u + w * 2, t - h * 0.33, t - h * 0.27, 0.11, light);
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
// ----------------------------------------------------------------------------------- materials and colors

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  paving: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  water: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.14 },
  timber: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const STONE = rgb('dcd6c8'),
  PALE = rgb('e6e0d0'),
  WARM = rgb('cfc5ae'),
  SHADE = rgb('a59a84'),
  BASE = rgb('b5ab98'),
  DARK = rgb('34312e');
const SLATE = rgb('626b75'),
  CONE = rgb('5b646e'),
  LEAD = rgb('7f8890'),
  GOLD = rgb('b08d3c');
const GLASS = rgb('474c50'),
  RED = rgb('9c3f2c'),
  GRAVEL = rgb('d8cfba'),
  WOOD = rgb('6d5f50'),
  WATER = rgb('4c5a48'),
  BRICK = rgb('8a5145');
const FOOT = -3,
  COURT = 2.2;
/** Levels: strings, window sills and heads, foot and floor of the corbelled walk, eaves. */
const L = { a: 4.1, b: 7.15, c: 8.8, d: 12, walk: 13, eave: 15.7, court: 15, ridge: 26.4 };

const PLAN = [[-2.3, -18.9], [-14.4, -15], [-14.4, 17.8], [28, 17.8], [28, 5.6], [-4.5, 5.6], [-4.5, -14.5], [-2.3, -14.8]];
const SOUTH = facade([0, 17.8], [1, 0]),
  WEST = facade([-14.4, 0], [0, 1]),
  EAST = facade([28, 0], [0, -1]),
  COURT_S = facade([0, 5.6], [-1, 0]),
  COURT_W = facade([-4.5, 0], [0, -1]),
  NORTH = wallFace([-2.3, -18.9], [-14.4, -15]);

// ---------------------------------------------------------------------------------------------- pieces

/** A cross window: red joinery, dark leaded lights, a stone cross and a molded frame. */
function croisee(out, F, u, low, w, h, detail, { d = 0, cross = true, frame = 0.2, posts = true } = {}) {
  const [a, b, y, Y] = [u - w / 2, u + w / 2, low, low + h];
  if (detail < 2) return flat(out, 'glass', F, a, b, y, Y, d + 0.12, GLASS);
  const bar = h * 0.6;
  if (detail < 3) {
    flat(out, 'glass', F, a, b, y, Y, d + 0.05, GLASS);
    if (cross) {
      flat(out, 'trim', F, u - 0.09, u + 0.09, y, Y, d + 0.12, PALE);
      flat(out, 'trim', F, a, b, y + bar - 0.09, y + bar + 0.09, d + 0.12, PALE);
    }
    return;
  }
  flat(out, 'timber', F, a, b, y, Y, d + 0.04, RED);
  const cells = cross ? [[a, u - 0.08], [u + 0.08, b]] : [[a, b]];
  for (const [p, q] of cells) for (const [r, s] of [[y, y + bar - 0.08], [y + bar + 0.08, Y]]) flat(out, 'glass', F, p + 0.11, q - 0.11, r + (r === y ? h * 0.12 : 0.1), s - 0.1, d + 0.1, GLASS);
  if (cross) flat(out, 'trim', F, u - 0.08, u + 0.08, y, Y, d + 0.16, PALE);
  flat(out, 'trim', F, a, b, y + bar - 0.08, y + bar + 0.08, d + 0.17, PALE);
  const line = (e) => [[a - e, y], [a - e, Y + e], [b + e, Y + e], [b + e, y]];
  reveal(out, 'trim', F, line(frame), line(0), d + 0.18, d + 0.18, PALE);
  reveal(out, 'trim', F, line(0), line(0), d + 0.18, d + 0.04, SHADE);
  reveal(out, 'trim', F, line(frame), line(frame), d, d + 0.18, PALE);
  stud(out, 'trim', F, a - frame - 0.1, b + frame + 0.1, y - 0.2, y, d, d + 0.3, PALE, { bottom: true });
  if (posts) for (const s of [-1, 1]) pilaster(out, F, u + s * (w / 2 + 0.42), 0.15, y - 0.05, Y + 0.3, d + 0.2, 3, { color: PALE, tip: WARM, cap: 0.42, base: 0.2, deep: d });
}

/** A gable outline as [height, half width] steps, drawn as a slab with closed edges. */
function scroll(out, F, u, steps, d, back, detail, color) {
  for (let i = 0; i + 1 < steps.length; i++) {
    const [[y, a], [Y, b]] = [steps[i], steps[i + 1]];
    face(out, 'trim', b > 0.01 ? [F.P(u - a, y, d), F.P(u + a, y, d), F.P(u + b, Y, d), F.P(u - b, Y, d)] : [F.P(u - a, y, d), F.P(u + a, y, d), F.P(u, Y, d)], out3(F), color);
    if (detail < 2) continue;
    for (const s of [-1, 1]) face(out, 'trim', [F.P(u + s * a, y, d), F.P(u + s * b, Y, d), F.P(u + s * b, Y, back), F.P(u + s * a, y, back)], [F.along[0] * s, 0.5, F.along[1] * s], color);
  }
}

/** A small baluster pinnacle. */
const spike = (out, F, u, d, y, h, detail) => {
  const at = F.P(u, 0, d).filter((_, j) => j !== 1);
  if (detail < 3) lathe(out, 'trim', at, [[y, 0.15, 0.15], [y + h * 0.6, 0.12, 0.12], [y + h, 0, 0]], 3, WARM);
  else lathe(out, 'trim', at, [[y, 0.17, 0.17], [y + h * 0.2, 0.17, 0.17], [y + h * 0.3, 0.08, 0.08], [y + h * 0.5, 0.16, 0.16], [y + h * 0.62, 0.07, 0.07], [y + h * 0.78, 0.12, 0.12], [y + h, 0, 0]], 5, WARM);
};

/** A stone dormer on the wall line: cross window between pilasters, entablature, curved gable with shell and spikes. */
function dormer(out, F, u, detail, { y = 12.95, w = 2.9, d = 0, deep = 3.4, sill = 13.9 } = {}) {
  const [a, b, Y, top] = [u - w / 2, u + w / 2, 17.75, 20.4];
  if (detail < 1) {
    stud(out, 'trim', F, a, b, y, Y, -2, d, PALE, { top: false });
    tri(out, 'trim', F.P(a, Y, d), F.P(b, Y, d), F.P(u, top, d), PALE);
    for (const s of [-1, 1]) face(out, 'slate', [F.P(u + (s * w) / 2, Y, d), F.P(u, top - 0.6, d), F.P(u, top - 0.6, -deep), F.P(u + (s * w) / 2, Y, -deep)], UP, SLATE);
    return flat(out, 'glass', F, u - 0.8, u + 0.8, 14, 16.9, d + 0.2, GLASS);
  }
  stud(out, 'trim', F, a, b, y, Y, -2.2, d, PALE, { top: false });
  croisee(out, F, u, sill, 1.6, 3, detail, { d, posts: false });
  for (const s of [-1, 1]) face(out, 'slate', [F.P(u + s * (w / 2 + 0.1), Y - 0.1, d - 0.3), F.P(u, 19.6, d - 0.3), F.P(u, 19.6, -deep), F.P(u + s * (w / 2 + 0.1), Y - 0.1, -deep)], UP, SLATE);
  if (detail < 2) {
    scroll(out, F, u, [[Y, w * 0.45], [Y + 1, w * 0.2], [top, w * 0.12]], d + 0.05, d - 0.3, detail, PALE);
    return tri(out, 'trim', F.P(u + w / 2, Y, d - 0.3), F.P(u - w / 2, Y, d - 0.3), F.P(u, 19.6, d - 0.3), PALE);
  }
  stud(out, 'trim', F, a - 0.15, b + 0.15, Y - 0.75, Y - 0.55, d, d + 0.2, PALE, { bottom: detail > 2 });
  stud(out, 'trim', F, a - 0.25, b + 0.25, Y - 0.12, Y + 0.12, -1.6, d + 0.32, PALE, { bottom: true });
  const g = Y + 0.12,
    e = d + 0.12;
  scroll(out, F, u, detail > 2 ? [[g, w * 0.44], [g + 0.35, w * 0.37], [g + 0.8, w * 0.25], [g + 1.3, w * 0.185], [g + 1.75, w * 0.17]] : [[g, w * 0.44], [g + 0.7, w * 0.26], [g + 1.75, w * 0.17]], e, d - 0.35, detail, PALE);
  face(out, 'trim', [F.P(u - w * 0.44, g, d - 0.35), F.P(u + w * 0.44, g, d - 0.35), F.P(u + w * 0.17, g + 1.75, d - 0.35), F.P(u - w * 0.17, g + 1.75, d - 0.35)], out3(F, -1), PALE);
  // The shell on top, then the spikes.
  stud(out, 'trim', F, u - w * 0.22, u + w * 0.22, g + 1.75, g + 1.9, d - 0.35, e + 0.1, WARM, { bottom: detail > 2 });
  const shell = [[u - w * 0.18, g + 1.9], ...bowed(w * 0.18, w * 0.15, detail > 2 ? 6 : 2).map(([q, v]) => [u + q, g + 1.92 + v]), [u + w * 0.18, g + 1.9]];
  pane(out, 'trim', F, shell, e + 0.05, WARM);
  reveal(out, 'trim', F, shell, shell, d - 0.3, e + 0.05, WARM);
  for (const s of [-1, 1]) spike(out, F, u + s * w * 0.47, d - 0.05, g, 1.35, detail);
  if (detail < 3) return;
  for (const [q, h] of [[-w * 0.19, 0.6], [0, 0.75], [w * 0.19, 0.6]]) spike(out, F, u + q, d - 0.05, g + (q ? 1.9 : 1.9 + w * 0.14), h, 2);
  for (const s of [-1, 1]) pane(out, 'trim', F, ring(u + s * w * 0.34, g + 0.72, 0.24, 0.24, 8), d + 0.02, WARM);
  // Carving: a shield and its frame on the gable, a frieze below the cornice, pilasters beside the window.
  pane(out, 'trim', F, ring(u, g + 0.55, 0.42, 0.42, 9), e + 0.06, WARM);
  pane(out, 'trim', F, ring(u, g + 0.55, 0.22, 0.26, 7), e + 0.1, SHADE);
  flat(out, 'trim', F, u - 0.2, u + 0.2, g + 1.1, g + 1.6, e + 0.05, WARM);
  for (const k of range(7)) pane(out, 'trim', F, ring(u + (k - 3) * w * 0.135, Y - 0.34, 0.13, 0.11, 6), d + 0.06, WARM);
  for (const s of [-1, 1]) pilaster(out, F, u + s * (w / 2 - 0.24), 0.17, sill - 0.3, Y - 0.75, d + 0.12, 3, { color: PALE, tip: WARM, cap: 0.5, base: 0.25, deep: d });
}

/** The corbelled walk's front on one wall: red shutters in pairs with loopholes between, except where dormers stand. */
function shutters(out, F, a, b, skip, detail, d = 0.6) {
  if (detail < 1) return;
  const step = detail > 1 ? 1.5 : 3,
    n = Math.max(1, Math.floor((b - a) / step));
  for (const i of range(n)) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    if (skip.some(([c, r]) => Math.abs(u - c) < r + 0.5)) continue;
    const w = detail > 1 ? 0.38 : 0.55;
    flat(out, 'timber', F, u - w, u + w, 13.85, 15.05, d + (detail > 2 ? 0.05 : 0.12), RED);
    if (detail < 3) continue;
    const line = (e) => [[u - w - e, 13.85 - e], [u - w - e, 15.05 + e], [u + w + e, 15.05 + e], [u + w + e, 13.85 - e], [u - w - e, 13.85 - e]];
    reveal(out, 'trim', F, line(0.13), line(0), d + 0.1, d + 0.1, PALE);
    if (i % 2) pane(out, 'glass', F, ring(u + (b - a) / n / 2, 14.4, 0.05, 0.34, 6), d + 0.03, DARK);
  }
}

/** A chimney of fluted stone with a patterned brick collar. */
function chimney(out, [x, z], rx, rz, y, Y, detail) {
  const n = pick(detail, 4, 5, 8, 12),
    m = (k, h) => [h, rx * k, rz * k];
  if (detail < 2) return lathe(out, 'trim', [x, z], [m(1, y), m(1, Y - 1), m(1.12, Y)], n, PALE, { rotation: Math.PI / n });
  lathe(out, 'trim', [x, z], [m(1, y), m(0.94, Y - 1.35), m(1.08, Y - 1.25), m(1.08, Y - 1.1)], n, PALE, { capTop: false });
  lathe(out, 'timber', [x, z], [m(0.98, Y - 1.1), m(0.98, Y - 0.45)], n, BRICK, { capTop: false });
  lathe(out, 'trim', [x, z], [m(1, Y - 0.45), m(1.18, Y - 0.3), m(1.18, Y - 0.12), m(1, Y)], n, WARM);
}

/** A lead finial. */
const epi = (out, at, y, Y, detail) => {
  if (detail < 1) return;
  const h = Y - y;
  if (detail < 3) return lathe(out, 'lead', at, [[y - 0.3, 0.3, 0.3], [y + h * 0.35, 0.12, 0.12], [Y, 0.05, 0.05]], 3, LEAD);
  lathe(out, 'lead', at, [[y - 0.4, 0.42, 0.42], [y + h * 0.12, 0.2, 0.2], [y + h * 0.24, 0.1, 0.1], [y + h * 0.3, 0.24, 0.24], [y + h * 0.36, 0.09, 0.09], [y + h * 0.5, 0.08, 0.08], [y + h * 0.55, 0.2, 0.2], [y + h * 0.6, 0.07, 0.07], [y + h * 0.74, 0.06, 0.06], [y + h * 0.78, 0.15, 0.15], [y + h * 0.82, 0.05, 0.05], [Y, 0.04, 0.04]], 6, LEAD);
};

/**
 * A round corner turret or tower. `axes` lists where its windows look (degrees, 0 = +Z, 90 = +X); `hang` is the
 * height its corbel starts at, or null where it stands on the ground.
 */
function turret(out, at, r, axes, detail, { hang = 1.9, tip = 21.2, top = 26 } = {}) {
  const n = pick(detail, 6, 8, 14, 28),
    R = (k, y) => [y, r + k, r + k];
  const foot = hang === null ? [[FOOT, r + 0.25, r + 0.25], [L.a, r + 0.06, r + 0.06]] : detail > 2 ? [[hang, 0.35, 0.35], [hang + 0.3, r * 0.42, r * 0.42], [hang + 0.36, r * 0.5, r * 0.5], [hang + 0.75, r * 0.58, r * 0.58], [hang + 0.82, r * 0.72, r * 0.72], [hang + 1.25, r * 0.78, r * 0.78], [hang + 1.32, r * 0.92, r * 0.92], [L.a - 0.45, r * 0.95, r * 0.95], [L.a - 0.35, r + 0.12, r + 0.12]] : [[hang, 0.35, 0.35], [L.a - 0.4, r, r]];
  if (detail < 1) {
    lathe(out, 'stone', at, hang === null ? [[FOOT, r + 0.1, r + 0.1], [L.walk - 0.6, r, r]] : [[hang + 0.6, 0.6, 0.6], [L.a, r, r], [L.walk - 0.6, r, r]], n, STONE, { capTop: false });
    lathe(out, 'trim', at, [R(0, L.walk - 0.6), R(0.55, L.walk), R(0.6, L.eave)], n, PALE, { capTop: false });
    lathe(out, 'slate', at, [R(0.8, L.eave), R(-0.15, 17), [tip + 1, 0, 0]], n, CONE, { capTop: false });
    return;
  }
  lathe(out, hang === null ? 'stone' : 'trim', at, foot, n, hang === null ? STONE : PALE, { capTop: false });
  lathe(out, 'stone', at, [R(detail > 1 ? 0.12 : 0, hang === null ? L.a : foot.at(-1)[0]), R(0, L.a + 0.2), R(0, 12.1)], n, STONE, { capTop: false });
  if (detail > 1)
    for (const y of [L.a, L.b, L.c]) lathe(out, 'trim', at, [R(0, y - 0.05), R(0.17, y + 0.03), R(0.17, y + 0.2), R(0, y + 0.28)], n, PALE, { capTop: false });
  lathe(out, 'trim', at, detail > 1 ? [R(0, 12.05), R(0.12, 12.12), R(0.12, 12.85), R(0.6, 12.95), R(0.6, 13.15), R(0.55, 13.2), R(0.55, 15.3), R(0.8, 15.42), R(0.8, 15.72)] : [R(0, 12.1), R(0.55, 12.9), R(0.6, 15.7)], n, PALE, { capTop: false });
  lathe(out, 'slate', at, detail > 2 ? [R(0.9, 15.65), R(0.45, 16), R(0.05, 16.5), [17.4, r * 0.86, r * 0.86], [tip - 2, r * 0.34, r * 0.34], [tip, 0.42, 0.42]] : [R(0.85, 15.65), R(0, 16.6), [tip, 0.42, 0.42]], n, CONE, { capTop: true });
  lathe(out, 'lead', at, [[tip - 0.3, 0.55, 0.55], [tip + 0.9, 0.22, 0.22]], detail > 1 ? 8 : 4, LEAD);
  epi(out, at, tip + 0.8, top, detail);
  const m = Math.round((2 * Math.PI * r) / 0.85);
  if (detail > 1)
    for (const i of range(detail > 2 ? m : 10)) {
      const F = tangent(at, r, (i * 360) / (detail > 2 ? m : 10));
      stud(out, 'trim', F, -0.17, 0.17, 12.2, 12.95, 0, detail > 2 ? 0.55 : 0.5, WARM, { bottom: true, top: false });
    }
  const q = Math.round((2 * Math.PI * (r + 0.6)) / (detail > 1 ? 1.55 : 3));
  for (const i of range(q)) {
    const a = (i * 360) / q;
    if (axes.some((t) => Math.abs(((a - t + 540) % 360) - 180) < 30)) continue;
    shutters(out, tangent(at, r + 0.55, a), -0.5, 0.5, [], detail, 0);
  }
  for (const t of axes) {
    const F = tangent(at, r - 0.04, t),
      G = tangent(at, r + 0.62, t);
    croisee(out, F, 0, L.c + 0.2, 0.95, 2.75, detail, { cross: false, d: detail > 1 ? 0.02 : 0.1 });
    if (hang === null) croisee(out, F, 0, L.a + 0.2, 0.95, 2.6, detail, { cross: false, d: detail > 1 ? 0.02 : 0.1 });
    else if (detail > 1) croisee(out, F, 0, 5.1, 0.7, 1.1, detail, { cross: false, d: 0.02, frame: 0.12, posts: false });
    // The tall window that breaks through the eaves, under its own shell.
    stud(out, 'trim', G, -0.95, 0.95, 13.05, 16.45, -1.3, 0.12, PALE, { top: detail < 2 });
    croisee(out, G, 0, 13.7, 0.95, 1.95, detail, { cross: false, d: 0.12, posts: false });
    if (detail < 2) continue;
    stud(out, 'trim', G, -1.1, 1.1, 16.1, 16.45, -1.3, 0.35, PALE, { bottom: true });
    const shell = [[-0.8, 16.45], ...bowed(0.8, 0.55, detail > 2 ? 6 : 2).map(([u, v]) => [u, 16.47 + v]), [0.8, 16.45]];
    pane(out, 'trim', G, shell, 0.22, WARM);
    reveal(out, 'trim', G, shell, shell, -0.4, 0.22, WARM);
    for (const s of [-1, 1]) spike(out, G, s * 0.95, 0.05, 16.45, 1.05, detail);
    if (detail > 2) spike(out, G, 0, 0, 17, 0.6, 2);
  }
}

// ---------------------------------------------------------------------------------------------- body

function walls(out, detail) {
  extrude(out, 'stone', PLAN, FOOT, 14.6, STONE, { top: false });
  const walk = PLAN.slice(0, 5);
  if (detail < 1) sweep(out, 'trim', walk, [[0, 12.4], [0.6, 13], [0.7, L.eave]], PALE, { closed: false });
  else if (detail < 2) sweep(out, 'trim', walk, [[0, 12.1], [0.6, 12.9], [0.6, L.eave]], PALE, { closed: false });
  else sweep(out, 'trim', walk, [[0, 12], [0.12, 12.08], [0.12, 12.85], [0.62, 12.95], [0.62, 13.15], [0.55, 13.2], [0.55, 15.3], [0.8, 15.4], [0.8, 15.72]], PALE, { closed: false });
  if (detail) for (const F of [COURT_S, COURT_W]) {
    const [a, b] = F === COURT_S ? [-27, 4.5] : [-5.6, 14.5];
    stud(out, 'trim', F, a, b, 14.6, L.court, 0, 0.35, PALE, { bottom: detail > 1, ends: false });
  }
  if (detail < 2) return;
  // Battered foot in the water, string courses, corbels.
  sweep(out, 'stone', PLAN.slice(0, 5), [[0.22, FOOT], [0.16, 1.7], [0, 1.95, PALE, 'trim']], BASE, { closed: false });
  for (const y of [L.a, L.b, L.c]) sweep(out, 'trim', PLAN, [[0, y - 0.05], [0.17, y + 0.03], [0.17, y + 0.2], [0, y + 0.28]], PALE);
  for (const [F, a, b] of [[SOUTH, -12.2, 25], [WEST, -13, 15.4], [EAST, -15.6, -6.8], [NORTH, 1.9, 10.6]]) {
    const n = Math.round((b - a) / (detail > 2 ? 0.86 : 2.2));
    for (const i of range(n)) {
      const u = a + ((b - a) * (i + 0.5)) / n;
      stud(out, 'trim', F, u - 0.17, u + 0.17, 12.2, 12.95, 0, detail > 2 ? 0.57 : 0.5, WARM, { bottom: true, top: false });
    }
  }
}

/** Window bays: [wall, centers, first floor?, second floor?]. */
function windows(out, detail) {
  const low = L.a + 0.2,
    high = L.c + 0.2;
  const bay = (F, u, floors = [1, 1], w = 1.6) => {
    if (floors[0]) croisee(out, F, u, low, w, 2.65, detail);
    if (floors[1]) croisee(out, F, u, high, w, 2.8, detail);
  };
  for (const u of [-8.9, -2.2, 13.6, 20.8]) bay(SOUTH, u);
  for (const [u, w] of [[4.15, 0.95], [6.2, 1.7], [8.25, 0.95]])
    for (const [y, h] of [[low, 2.65], [high, 2.8]]) {
      if (detail < 1 && w < 1) continue;
      croisee(out, SOUTH, u, y, w, h, detail, { cross: w > 1, posts: w > 1 });
    }
  for (const z of [-9.5, -4.1, 1.3, 6.7, 12.1]) bay(WEST, z, [z !== -4.1, 1]);
  bay(EAST, -11.2);
  for (const u of [4.9, 8.6]) bay(NORTH, u, [1, 1], 1);
  for (const x of [-1.2, 13.6, 19.8]) bay(COURT_S, -x);
  for (const z of [-11.4, -4.5, 2.3]) bay(COURT_W, -z, [z !== -4.5, 1]);
  if (detail < 1) return;
  // The west door over the water, and the court door under its carved panel.
  const doors = [[WEST, -4.1, 0.95, L.a + 0.1, 2.6], [COURT_W, 4.5, 0.85, COURT, 3.1]];
  for (const [F, u, half, y, h] of doors) {
    const line = arch(u, half, y, y + h - half, half, detail > 2 ? 6 : 2);
    pane(out, 'timber', F, line, detail > 1 ? 0.05 : 0.12, F === WEST ? DARK : WOOD);
    if (detail < 2) continue;
    const rim = arch(u, half + 0.4, y, y + h - half, half + 0.4, detail > 2 ? 6 : 2);
    reveal(out, 'trim', F, rim, line, 0.22, 0.22, PALE);
    reveal(out, 'trim', F, rim, rim, 0, 0.22, PALE);
    reveal(out, 'trim', F, line, line, 0.22, 0.05, SHADE);
    const g = y + h + 0.55;
    stud(out, 'trim', F, u - half - 0.65, u + half + 0.65, g, g + 0.22, 0, 0.42, PALE, { bottom: true });
    if (detail < 3) continue;
    if (F === WEST) tri(out, 'trim', F.P(u - half - 0.5, g + 0.22, 0.3), F.P(u + half + 0.5, g + 0.22, 0.3), F.P(u, g + 1.15, 0.3), PALE);
    else {
      relief(out, F, u - half - 0.4, u + half + 0.4, g + 0.3, g + 0.75, detail, { color: PALE, dark: WARM });
      scroll(out, F, u, [[g + 0.85, 1.35], [g + 1.3, 0.85], [g + 1.9, 0.5], [g + 2.2, 0.55], [g + 2.6, 0]], 0.2, 0, detail, PALE);
      pane(out, 'trim', F, ring(u, g + 1.4, 0.36, 0.4, 8), 0.25, WARM);
    }
  }
  if (detail < 2) return;
  // Cellar lights just above the water.
  for (const x of [-8.2, 13.2, 20.4]) pane(out, 'glass', SOUTH, ring(x, 2.75, 0.55, 0.24, detail > 2 ? 10 : 6), 0.05, DARK);
  for (const z of [-9.5, -4.1, -1.2, 3.4, 12.1]) pane(out, 'glass', WEST, arch(z, 0.42, 2.45, 2.65, 0.42, detail > 2 ? 4 : 2), 0.05, DARK);
  for (const x of [-12.1, 25.2]) for (const y of [5.1, 9.6]) flat(out, 'glass', SOUTH, x - 0.17, x + 0.17, y, y + 0.85, 0.05, DARK);
  if (detail < 3) return;
  // Shallow strips that carry the window bays down through the bands.
  for (const [F, list] of [[SOUTH, [-8.9, -2.2, 6.2, 13.6, 20.8]], [WEST, [-9.5, 1.3, 6.7, 12.1]], [COURT_S, [1.2, -13.6, -19.8]], [COURT_W, [11.4, -2.3]]])
    for (const u of list) for (const s of [-1, 1]) {
      const v = u + s * (u === 6.2 && F === SOUTH ? 2.95 : 1.22);
      for (const [y, Y] of [[2.3, L.a - 0.05], [L.b + 0.28, L.c - 0.05]]) stud(out, 'trim', F, v - 0.15, v + 0.15, y, Y, 0, 0.1, PALE, { top: false });
      if (F === SOUTH) pane(out, 'trim', F, ring(v, 3.3, 0.24, 0.24, 8), 0.13, WARM);
    }
  // The small door in the corner of the court, up its steps.
  flat(out, 'timber', COURT_W, -5, -4.05, 3.3, 5.6, 0.05, WOOD);
  stud(out, 'trim', COURT_W, -5.25, -3.8, 5.6, 5.95, 0, 0.3, PALE, { bottom: true });
  for (const i of range(4)) stud(out, 'trim', COURT_W, -5.55, -3.2 + i * 0.35, COURT - 0.2, 3.25 - i * 0.27, 0, 1.3 + i * 0.35, BASE);
}

function roofs(out, detail) {
  const [t, k] = [L.ridge, 17.3];
  const A = [-9.9, t, 11.2],
    B = [21.4, t, 11.2],
    C = [-9.9, t, -12.2];
  const e = L.eave,
    c = L.court;
  const S = [[-13.6, k, 16.7], [26.8, k, 16.7]],
    N = [[-13.6, k, -14], [-5.35, k, -16.6]];
  face(out, 'slate', [S[0], S[1], B, A], [0, 1, 1], SLATE);
  face(out, 'slate', [[-15.1, e, 18.5], [28.7, e, 18.5], S[1], S[0]], [0, 1, 1], SLATE);
  face(out, 'slate', [S[1], [26.8, k, 6.5], B], [1, 1, 0], SLATE);
  face(out, 'slate', [S[1], [28.7, e, 18.5], [28.7, e, 5.65], [26.8, k, 6.5]], [1, 1, 0], SLATE);
  face(out, 'slate', [[-4.2, c, 5.3], A, B, [28.4, c, 5.3]], [0, 1, -1], SLATE);
  face(out, 'slate', [S[0], A, C, N[0]], [-1, 1, 0], SLATE);
  face(out, 'slate', [[-15.1, e, 18.5], S[0], N[0], [-15.1, e, -15.5]], [-1, 1, 0], SLATE);
  face(out, 'slate', [N[0], N[1], C], [0, 1, -1], SLATE);
  face(out, 'slate', [N[0], [-15.1, e, -15.5], [-4.2, e, -19], N[1]], [0, 1, -1], SLATE);
  face(out, 'slate', [A, C, [-4.2, c, -17.7], [-4.2, c, 5.3]], [1, 1, 0], SLATE);
  chimney(out, [16.7, 10.8], 1, 1.45, 23, 29.2, detail);
  chimney(out, [3.5, 10.2], 0.72, 0.72, 23, 28.7, detail);
  chimney(out, [-10.4, 6.4], 1.35, 0.8, 23, 28, detail);
  if (detail) for (const z of [-7.1, -3.2]) chimney(out, [-10.8, z], 0.72, 0.72, 22.5, 29, detail);
  for (const [x, , z] of [A, B, C]) epi(out, [x, z], t, 31, detail);
  if (detail < 2) return;
  const cap2 = (a, b) => {
    const F = wallFace(a, b);
    for (const s of [-1, 1]) face(out, 'lead', [F.P(0, t - 0.25, s * 0.22), F.P(F.length, t - 0.25, s * 0.22), F.P(F.length, t + 0.18, s * 0.1), F.P(0, t + 0.18, s * 0.1)], out3(F, s), LEAD);
    face(out, 'lead', [F.P(0, t + 0.18, 0.1), F.P(F.length, t + 0.18, 0.1), F.P(F.length, t + 0.18, -0.1), F.P(0, t + 0.18, -0.1)], UP, LEAD);
  };
  cap2([-9.9, 11.2], [21.4, 11.2]);
  cap2([-9.9, -12.2], [-9.9, 11.2]);
}

function dormers(out, detail) {
  const o = { d: 0.7 },
    high = [[SOUTH, [-8.9, -2.2, 13.6, 20.8]], [WEST, [-9.5, -4.1, 1.3, 6.7, 12.1]], [EAST, [-11.2]], [NORTH, [5.3]]];
  for (const [F, list] of high) for (const u of list) dormer(out, F, u, detail, F === NORTH ? { ...o, w: 2.2 } : o);
  for (const x of [-1.2, 13.6, 19.8]) dormer(out, COURT_S, -x, detail, { d: 0.42, y: 13.2, deep: 2.6 });
  for (const z of [-11.4, -4.5, 2.3]) dormer(out, COURT_W, -z, detail, { d: 0.42, y: 13.2, deep: 2.6 });
  const near = (list, r = 1.45) => list.map((u) => [u, r]);
  shutters(out, SOUTH, -11.6, 24.4, near(high[0][1]), detail);
  shutters(out, WEST, -12.2, 14.9, near(high[1][1]), detail);
  shutters(out, EAST, -14.9, -7.4, near([-11.2]), detail);
  shutters(out, NORTH, 2.2, 10.2, near([5.3], 1.1), detail);
}

/** The triple dormer on the park front, set back on the roof behind the walk. */
function park(out, detail) {
  const F = facade([6.2, 17], [1, 0]),
    [y, Y] = [16, 20.6];
  stud(out, 'trim', F, -2.65, 2.65, y, Y, -2.6, 0, PALE, { top: false });
  for (const s of [-1, 1]) face(out, 'slate', [F.P(s * 2.7, Y - 0.1, -0.2), F.P(0, 23.2, -0.2), F.P(0, 23.2, -4.2), F.P(s * 2.7, Y - 0.1, -4.2)], UP, SLATE);
  for (const [u, w] of [[-1.75, 0.8], [0, 1.5], [1.75, 0.8]]) if (detail || !u) croisee(out, F, u, 17.4, detail ? w : 3.6, 2.35, detail, { cross: w > 1, posts: false });
  if (detail < 1) return tri(out, 'trim', F.P(-2.2, Y, 0.1), F.P(2.2, Y, 0.1), F.P(0, 25, 0.1), PALE);
  tri(out, 'trim', F.P(2.65, Y, -0.3), F.P(-2.65, Y, -0.3), F.P(0, 23.2, -0.3), PALE);
  const g = Y + 0.12;
  scroll(out, F, 0, detail > 2 ? [[g, 1.3], [g + 0.4, 1.12], [g + 0.9, 0.8], [g + 1.5, 0.55], [g + 2.5, 0.48]] : [[g, 1.3], [g + 1, 0.75], [g + 2.5, 0.48]], 0.15, -0.35, detail, PALE);
  if (detail < 2) return;
  face(out, 'trim', [F.P(-1.2, g, -0.35), F.P(1.2, g, -0.35), F.P(0.48, g + 2.5, -0.35), F.P(-0.48, g + 2.5, -0.35)], out3(F, -1), PALE);
  stud(out, 'trim', F, -2.85, 2.85, 16.95, 17.2, 0, 0.3, PALE, { bottom: true });
  stud(out, 'trim', F, -2.8, 2.8, 19.95, 20.15, 0, 0.2, PALE, { bottom: detail > 2 });
  stud(out, 'trim', F, -2.95, 2.95, Y - 0.12, g, -1.8, 0.35, PALE, { bottom: true });
  stud(out, 'trim', F, -0.65, 0.65, g + 2.5, g + 2.7, -0.35, 0.3, WARM, { bottom: detail > 2 });
  for (const u of [-2.6, -1.35, 1.35, 2.6]) spike(out, F, u, 0, g, 1.9, detail);
  for (const s of [-1, 1]) {
    const shell = [[s * 1.98 - 0.52, g], ...bowed(0.52, 0.45, detail > 2 ? 5 : 2).map(([q, v]) => [s * 1.98 + q, g + 0.02 + v]), [s * 1.98 + 0.52, g]];
    pane(out, 'trim', F, shell, 0.12, WARM);
    reveal(out, 'trim', F, shell, shell, -0.3, 0.12, WARM);
  }
  const shell = [[-0.5, g + 2.7], ...bowed(0.5, 0.45, detail > 2 ? 5 : 2).map(([q, v]) => [q, g + 2.72 + v]), [0.5, g + 2.7]];
  pane(out, 'trim', F, shell, 0.2, WARM);
  reveal(out, 'trim', F, shell, shell, -0.3, 0.2, WARM);
  for (const u of [-0.55, 0, 0.55]) spike(out, F, u, 0, g + (u ? 2.7 : 3.1), 0.9, detail > 2 ? 3 : 2);
  if (detail < 3) return;
  for (const u of [-2.4, -1.05, 1.05, 2.4]) pilaster(out, F, u, 0.17, 17.2, 19.95, 0.12, 3, { color: PALE, tip: WARM, cap: 0.5, base: 0.25 });
  for (const k of range(11)) pane(out, 'trim', F, ring((k - 5) * 0.48, 20.32, 0.14, 0.11, 6), 0.05, WARM);
  pane(out, 'trim', F, ring(0, g + 0.85, 0.5, 0.5, 10), 0.21, WARM);
  pane(out, 'trim', F, ring(0, g + 0.85, 0.28, 0.32, 8), 0.26, SHADE);
}

/** The grand staircase: a carved bay of paired arches, storey over storey, up to its gable. */
function staircase(out, detail) {
  const F = facade([6.2, 5.6], [-1, 0]),
    D = 0.4;
  if (detail < 1) {
    stud(out, 'trim', F, -3.1, 3.1, FOOT, 19.7, -2.4, D, PALE, { top: false });
    for (const [y, Y] of [[2.4, 4.7], [6.5, 9.2], [11.2, 13.8], [16.1, 18.9]]) flat(out, 'glass', F, -1.75, 1.75, y, Y, D + 0.2, DARK);
    tri(out, 'trim', F.P(-2.1, 19.7, D), F.P(2.1, 19.7, D), F.P(0, 24.2, D), PALE);
    for (const s of [-1, 1]) face(out, 'slate', [F.P(s * 3.1, 19.6, D - 0.2), F.P(0, 22.6, D - 0.2), F.P(0, 22.6, -4.2), F.P(s * 3.1, 19.6, -4.2)], UP, SLATE);
    return;
  }
  stud(out, 'trim', F, -3.1, 3.1, FOOT, 15.6, 0, D, PALE, { top: false });
  stud(out, 'trim', F, -3.1, 3.1, 15.6, 18.6, -2, D, PALE, { top: true });
  stud(out, 'trim', F, -2.3, 2.3, 18.6, 19.7, -2.4, D, PALE, { top: false });
  for (const s of [-1, 1]) face(out, 'slate', [F.P(s * 2.45, 19.6, D - 0.4), F.P(0, 22.4, D - 0.4), F.P(0, 22.4, -4.1), F.P(s * 2.45, 19.6, -4.1)], UP, SLATE);
  tri(out, 'trim', F.P(2.3, 19.7, D - 0.4), F.P(-2.3, 19.7, D - 0.4), F.P(0, 22.4, D - 0.4), PALE);
  const steps = detail > 2 ? 5 : detail > 1 ? 3 : 2;
  for (const [i, [low, top, half]] of [[2.3, 4.75, 0.66], [6.55, 9.25, 0.71], [11.2, 13.85, 0.71], [16.1, 18.9, 0.71]].entries())
    for (const u of [-1.04, 1.04]) {
      const rise = i === 3 || !i ? half : half * 0.8,
        line = arch(u, half, low, top - rise, rise, steps);
      pane(out, i || u < 0 ? 'glass' : 'timber', F, line, D + (detail > 1 ? 0.05 : 0.12), i || u < 0 ? DARK : WOOD);
      if (detail < 2) continue;
      const rim = arch(u, half + 0.18, low, top - rise, rise + 0.18, steps);
      reveal(out, 'trim', F, rim, line, D + 0.17, D + 0.17, PALE);
      if (detail < 3) continue;
      reveal(out, 'trim', F, rim, rim, D, D + 0.17, PALE);
      reveal(out, 'trim', F, line, line, D + 0.17, D + 0.05, SHADE);
      if (i) stud(out, 'trim', F, u - half, u + half, low - 0.15, low + 0.08, D, D + 0.24, PALE, { bottom: true });
    }
  const g = 19.82;
  scroll(out, F, 0, detail > 2 ? [[g, 2.05], [g + 0.35, 1.75], [g + 1, 1.45], [g + 1.02, 1.05], [g + 1.5, 0.8], [g + 2.2, 0.6], [g + 3, 0.55]] : [[g, 2.05], [g + 1, 1.35], [g + 1.8, 0.7], [g + 3, 0.55]], D + 0.1, D - 0.45, detail, PALE);
  if (detail < 2) return;
  face(out, 'trim', [F.P(-1.9, g, D - 0.45), F.P(1.9, g, D - 0.45), F.P(0.55, g + 3, D - 0.45), F.P(-0.55, g + 3, D - 0.45)], out3(F, -1), PALE);
  // Entablatures between the storeys.
  for (const [y, Y, e, w] of [[5.45, 5.75, 0.35, 3.1], [9.75, 9.95, 0.2, 3.1], [10.45, 10.7, 0.32, 3.2], [14.35, 14.5, 0.2, 3.1], [14.95, 15.2, 0.35, 3.25], [15.85, 16.02, 0.22, 3.1], [18.55, 18.75, 0.25, 3.1], [19.6, g, 0.35, 2.4]]) stud(out, 'trim', F, -w, w, y, Y, 0, D + e, PALE, { bottom: true });
  stud(out, 'trim', F, -0.72, 0.72, g + 3, g + 3.2, D - 0.45, D + 0.3, WARM, { bottom: true });
  const shell = [[-0.55, g + 3.2], ...bowed(0.55, 0.5, detail > 2 ? 6 : 2).map(([q, v]) => [q, g + 3.22 + v]), [0.55, g + 3.2]];
  pane(out, 'trim', F, shell, D + 0.15, WARM);
  reveal(out, 'trim', F, shell, shell, D - 0.4, D + 0.15, WARM);
  for (const [u, y, h] of [[-2.15, g, 1.5], [2.15, g, 1.5], [-1.5, g + 1, 1.3], [1.5, g + 1, 1.3], [-0.9, g + 1.9, 1.3], [0.9, g + 1.9, 1.3], [-0.62, g + 3.2, 0.9], [0.62, g + 3.2, 0.9], [0, g + 3.7, 0.95]]) spike(out, F, u, D - 0.1, y, h, detail);
  for (const s of [-1, 1]) {
    const c = s * 2.7,
      top = [[c - 0.42, 18.75], ...bowed(0.42, 0.4, detail > 2 ? 5 : 2).map(([q, v]) => [c + q, 18.77 + v]), [c + 0.42, 18.75]];
    pane(out, 'trim', F, top, D + 0.1, WARM);
    reveal(out, 'trim', F, top, top, D - 0.4, D + 0.1, WARM);
    spike(out, F, c + s * 0.4, D - 0.1, 18.75, 1.1, detail);
  }
  // Corner colonnettes and pilasters round the bays.
  for (const s of [-1, 1]) for (const [y, Y] of [[5.75, 9.75], [10.7, 14.35]]) lathe(out, 'trim', F.P(s * 2.95, 0, D + 0.05).filter((_, j) => j !== 1), [[y, 0.2, 0.2], [Y, 0.17, 0.17]], detail > 2 ? 8 : 4, PALE, { capTop: false });
  if (detail < 3) return;
  for (const [y, Y] of [[2.3, 5.45], [6.4, 9.75], [11, 14.35], [16.02, 18.55]]) for (const u of [-1.98, 0, 1.98]) pilaster(out, F, u, 0.17, y, Y, D + 0.22, 3, { color: PALE, tip: WARM, cap: 0.55, base: 0.3, deep: D });
  // Friezes, niches, the salamander and the ermine under the loggias, the armorial gable.
  for (const [a, b, y, Y] of [[-2.6, 2.6, 10, 10.4], [-2.6, 2.6, 14.55, 14.9], [-2.2, 2.2, 19.05, 19.45], [-1.7, -0.35, 5.85, 6.35], [0.35, 1.7, 5.85, 6.35], [-1.7, -0.35, 15.28, 15.8], [0.35, 1.7, 15.28, 15.8]]) {
    flat(out, 'trim', F, a, b, y, Y, D + 0.05, WARM);
    const n = Math.round((b - a) / 0.42);
    for (const i of range(n)) pane(out, 'trim', F, ring(a + ((b - a) * (i + 0.5)) / n, (y + Y) / 2, 0.15, (Y - y) * 0.34, 6), D + 0.09, i % 2 ? PALE : SHADE);
  }
  for (const s of [-1, 1]) for (const [y, Y] of [[6.9, 8.6], [16.4, 18.2]]) {
    pane(out, 'trim', F, arch(s * 2.5, 0.24, y, Y - 0.24, 0.24, 3), D + 0.05, SHADE);
    stud(out, 'trim', F, s * 2.5 - 0.32, s * 2.5 + 0.32, y - 0.25, y, D, D + 0.35, WARM, { bottom: true });
    stud(out, 'trim', F, s * 2.5 - 0.3, s * 2.5 + 0.3, Y + 0.1, Y + 0.45, D, D + 0.35, WARM, { bottom: true });
  }
  pane(out, 'trim', F, ring(0, g + 1.2, 0.55, 0.62, 10), D + 0.16, WARM);
  pane(out, 'trim', F, ring(0, g + 1.2, 0.32, 0.4, 8), D + 0.21, SHADE);
  for (const s of [-1, 1]) flat(out, 'trim', F, s * 1.2 - 0.26, s * 1.2 + 0.26, g + 0.25, g + 0.8, D + 0.14, WARM);
}

/** The court on its terrace, the footbridge, and the still arm of the river along the west front. */
function grounds(out, detail) {
  const T = [[52, -5.2], [34.5, -9.6], [28, -11.6], [12.2, -16.3], [12, -17.9], [5.8, -17.9], [1.6, -16.6], [-4.6, -14.4], [-4.6, 5.7], [28.1, 5.7], [28.1, 1.9], [37, 2.2], [37, 3.6], [52, 5]];
  extrude(out, 'stone', T, FOOT, COURT, BASE, { topSlot: 'paving', topColor: GRAVEL });
  cap(out, 'water', [[-13.9, 15.7], [-14.2, 17.3], [-17.4, 17.6], [-31, 17.2], [-50, 15.6], [-56.5, 12], [-60.5, 5.6], [-63.6, -3], [-63.6, -11.6], [-60, -18], [-51, -25.6], [-30, -29.4], [-15, -28], [-2, -21], [-1, -17], [-13.9, -15]], 0.06, WATER);
  const bridge = [6.2, 11.8, -40, -17.5];
  const [x0, x1, z0, z1] = bridge;
  block(out, 'timber', x0, z0, x1, z1, COURT - 0.55, COURT + 0.05, WOOD, { bottom: true });
  for (const z of pick(detail, [], [-33, -24], [-34, -29, -24], [-34.5, -31, -27.5, -24, -20.8])) block(out, 'timber', x0 + 0.3, z - 0.25, x1 - 0.3, z + 0.25, FOOT, COURT - 0.5, WOOD, { top: false });
  if (detail < 1) return;
  // Low walls along the court's edges.
  const curb = (path) => sweep(out, 'trim', path, [[0.05, COURT - 0.3], [0.05, COURT + 0.45], [-0.45, COURT + 0.45], [-0.45, COURT - 0.2]], BASE, { closed: false });
  curb([T[0], T[1], T[2], T[3], [12, -17.4]]);
  curb([[28.6, 2], T[11]]);
  curb([T[12], T[13]]);
  for (const x of [x0 + 0.1, x1 - 0.1]) {
    const F = facade([x, 0], [0, -1]);
    const n = detail > 1 ? 10 : 1,
      [a, b] = [-z1, -z0];
    const strip = (p, q, y, Y, w = 0.07) => block(out, 'timber', x - w, -q, x + w, -p, y, Y, WOOD, { bottom: true });
    strip(a, b, COURT + 0.95, COURT + 1.1, 0.09);
    if (detail < 2) {
      strip(a, b, COURT + 0.4, COURT + 0.55);
      continue;
    }
    for (const i of range(n + 1)) {
      const u = a + ((b - a) * i) / n;
      strip(u - 0.08, u + 0.08, COURT, COURT + 1.05, 0.08);
      if (i === n) continue;
      const v = u + (b - a) / n;
      strut(out, 'timber', F.P(u, COURT + 0.15, 0), F.P(v, COURT + 0.95, 0), 0.12, WOOD);
      if (detail > 2) strut(out, 'timber', F.P(u, COURT + 0.95, 0), F.P(v, COURT + 0.15, 0), 0.12, WOOD);
    }
  }
  if (detail < 2) return;
  for (const x of [x0 - 0.5, x1 + 0.5]) for (const z of [-17.6, -38.6]) {
    block(out, 'trim', x - 0.5, z - 0.5, x + 0.5, z + 0.5, FOOT, COURT + 1.3, BASE);
    block(out, 'trim', x - 0.62, z - 0.62, x + 0.62, z + 0.62, COURT + 1.3, COURT + 1.55, PALE, { bottom: true });
  }
}

function build(out, detail) {
  walls(out, detail);
  windows(out, detail);
  roofs(out, detail);
  dormers(out, detail);
  park(out, detail);
  staircase(out, detail);
  turret(out, [-14.6, 17.5], 2.35, [-45], detail, { hang: detail ? 1.9 : 1.9 });
  turret(out, [27, 17.6], 2.4, [45], detail);
  turret(out, [27.4, 4.6], 2.4, [140], detail, { hang: COURT });
  turret(out, [-13.9, -14.8], 2.1, [-135], detail);
  turret(out, [-0.9, -18], 3.1, detail ? [85, 172] : [85, 172], detail, { hang: null, tip: 23.2, top: 28 });
  grounds(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'water', 'stone', 'slate', 'lead', 'trim', 'glass', 'timber'] });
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
