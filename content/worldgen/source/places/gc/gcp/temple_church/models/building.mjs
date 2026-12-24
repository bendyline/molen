/**
 * Temple Church, London: the church of the Knights Templar between the Inner and the Middle Temple. The Round of 1185
 * is a ring aisle with round-headed windows, radial buttresses and a corbel table under a blind parapet, and a drum
 * with six windows and a crenellated crown; the chancel of 1240 is a hall of three equal naves under three parallel
 * slate roofs, with lancets in threes between stepped buttresses. On the north stand the stair turret with its spire
 * and the flint-faced vestry block, on the west the vaulted porch, on the south the small porch used today.
 *
 * Frame (footprint.json): the origin is the center of the Round, +Z looks south over Church Court, +X runs along the
 * chancel to its east front. Y = 0 is the paving of Church Court. Plan: the mapped building parts and the plan of 1845;
 * heights from the mapped parts and photographs. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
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
const DOWN = [0, -1, 0];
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
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Walls along an open run of plan points (outside on the side wallFace looks). */
function wallRun(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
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
/** A wall panel u0..u1, y0..y1 with one arched hole in it, seen from the front or from behind. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color, back = false) {
  const dir = out3(F, back ? -1 : 1);
  const put = (...q) => face(out, slot, q.map(([u, y]) => F.P(u, y, d)), dir, color);
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) put([u0, y0], [left, y0], [left, y1], [u0, y1]);
  if (right < u1 - 0.01) put([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) put([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-4) put([a, y], [b, Y], [b, y1], [a, y1]);
  }
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
/**
 * A window on a wall. `head`: flat, round, bow (segmental). `hood`: none, gable, bow, slab. Glass sits just
 * proud of the wall; from the street level up it gets a frame, a sill, bars.
 */
function win(out, F, u, low, width, height, detail, o = {}) {
  const { head = 'flat', frame = 0.24, color, glass, bar = color, bars = [1, 2], hood = 'none', slot = 'trim', sill = true, d = 0, depth = 0.16, glassSlot = 'glass', shadow = color } = o;
  const half = width / 2,
    rise = head === 'round' ? half : head === 'bow' ? half * 0.35 : 0;
  const spring = low + height - rise;
  if (detail < 2) return flat(out, glassSlot, F, u - half, u + half, low, low + height - rise * 0.4, d + 0.12, glass);
  const n = detail > 2 ? 5 : 2;
  const line = (e) =>
    head === 'flat'
      ? [[u - half - e, low], [u - half - e, spring + e], [u + half + e, spring + e], [u + half + e, low]]
      : arch(u, half + e, low, spring, head === 'round' ? half + e : rise + e, n);
  const inner = line(0),
    outer = line(frame);
  pane(out, glassSlot, F, inner, d + 0.05, glass);
  if (frame > 0) {
    reveal(out, slot, F, outer, inner, d + depth, d + depth, color);
    if (detail > 2) {
      reveal(out, slot, F, outer, outer, d, d + depth, color);
      reveal(out, slot, F, inner, inner, d + depth, d + 0.05, shadow);
    }
  }
  const w = half + frame + 0.12,
    top = low + height + frame;
  if (hood === 'slab') stud(out, slot, F, u - w - 0.1, u + w + 0.1, top + 0.15, top + 0.4, d, d + depth + 0.25, color, { bottom: detail > 2 });
  if (hood === 'gable') {
    const h = w * 0.42;
    stud(out, slot, F, u - w - 0.15, u + w + 0.15, top + 0.1, top + 0.3, d, d + depth + 0.25, color, { bottom: detail > 2, top: false });
    tri(out, slot, F.P(u - w - 0.15, top + 0.3, d + depth + 0.25), F.P(u + w + 0.15, top + 0.3, d + depth + 0.25), F.P(u, top + 0.3 + h, d + depth + 0.25), color);
    if (detail > 2)
      for (const s of [-1, 1])
        face(out, slot, [F.P(u + s * (w + 0.15), top + 0.3, d), F.P(u + s * (w + 0.15), top + 0.3, d + depth + 0.25), F.P(u, top + 0.3 + h, d + depth + 0.25), F.P(u, top + 0.3 + h, d)], UP, color);
  }
  if (hood === 'bow') {
    const b = [[u - w - 0.15, top + 0.1], ...bowed(w + 0.15, w * 0.4, detail > 2 ? 6 : 3).map(([a, y]) => [u + a, top + 0.3 + y]), [u + w + 0.15, top + 0.1]];
    pane(out, slot, F, b, d + depth + 0.2, color);
    if (detail > 2) reveal(out, slot, F, b, b, d, d + depth + 0.2, color);
  }
  if (detail < 3) return;
  if (sill) stud(out, slot, F, u - half - frame - 0.1, u + half + frame + 0.1, low - 0.24, low, d, d + depth + 0.12, color, { bottom: true });
  const [v, h] = bars;
  for (const i of range(v)) {
    const x = u - half + (width * (i + 1)) / (v + 1);
    flat(out, glassSlot, F, x - 0.05, x + 0.05, low, spring + (rise ? rise * 0.8 * (1 - Math.abs(x - u) / half) : 0), d + 0.1, bar);
  }
  for (const i of range(h)) {
    const y = low + ((spring - low) * (i + 1)) / (rise ? h : h + 1);
    flat(out, glassSlot, F, u - half, u + half, y - 0.05, y + 0.05, d + 0.11, bar);
  }
}
/** A hipped roof over a rectangle, closed below its eaves; `gables` leaves the short ends upright. */
function hipRoof(out, slot, x0, z0, x1, z1, y, Y, color, { over = 0.5, thick = 0.25, gables = false, endSlot = slot, endColor = color } = {}) {
  const [a, b, c, e] = [x0 - over, z0 - over, x1 + over, z1 + over];
  const long = c - a >= e - b,
    half = (long ? e - b : c - a) / 2,
    inset = gables ? 0 : half;
  const [mx, mz] = [(a + c) / 2, (b + e) / 2];
  const R = long ? [[a + inset, Y, mz], [c - inset, Y, mz]] : [[mx, Y, b + inset], [mx, Y, e - inset]];
  const [p, q, r, s] = [[a, y, b], [a, y, e], [c, y, e], [c, y, b]];
  if (thick > 0) sweep(out, slot, rect(a, b, c, e), [[0, y - thick], [0, y]], color);
  if (over > 0) quad4(out, slot, [a, y - thick, b], [c, y - thick, b], [c, y - thick, e], [a, y - thick, e], color);
  const put = (pts, dir, end = false) => face(out, end && gables ? endSlot : slot, pts, dir, end && gables ? endColor : color);
  const same = Math.hypot(R[0][0] - R[1][0], R[0][2] - R[1][2]) < 0.05;
  if (long) {
    put(same ? [q, r, R[0]] : [q, r, R[1], R[0]], [0, 1, 1]);
    put(same ? [p, s, R[0]] : [p, s, R[1], R[0]], [0, 1, -1]);
    put([p, q, R[0]], [-1, 0.2, 0], true);
    put([r, s, R[1]], [1, 0.2, 0], true);
  } else {
    put(same ? [p, q, R[0]] : [p, q, R[1], R[0]], [-1, 1, 0]);
    put(same ? [r, s, R[0]] : [s, r, R[1], R[0]], [1, 1, 0]);
    put([p, s, R[0]], [0, 0.2, -1], true);
    put([q, r, R[1]], [0, 0.2, 1], true);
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const STONE = rgb('dcc59c'),
  PALE = rgb('e4d2ad'),
  TRIM = rgb('d8bf93'),
  SHADE = rgb('a98f66'),
  JOINT = rgb('bfa67c'),
  WORN = rgb('7f776a'),
  FLINT = rgb('b9b1a2'),
  QUOIN = rgb('dedad0'),
  WHITE = rgb('cfcabd');
const SLATE = rgb('8f8c84'),
  SLATE2 = rgb('817f79'),
  LEAD = rgb('8a8e90'),
  GLASS = rgb('3c454d'),
  LEADING = rgb('6a7076'),
  BLACK = rgb('24262a'),
  IRON = rgb('34363a'),
  OAK = rgb('9a6637'),
  NOTICE = rgb('e9e6de'),
  GOLD = rgb('d8b35e');

const FOOT = -1.7;
const C = [0, 0];
/** The ring aisle and the drum. */
const R = { ring: 10.35, drum: 5.65, sill: 3.3, corbel: 8.35, top: 10.9, deck: 10.3, roof: 13.1, drumCorbel: 17.2, drumTop: 18.2, merlon: 19 };
/** The chancel. */
const E = { x0: 8.9, x1: 37.6, n: -10.35, s: 10.7, sill: 3.7, corbel: 11, eaves: 12, ridge: 16.7 };
const SPANS = [[3.95, 10.7, 16.6], [-3.9, 3.95, 17], [-10.35, -3.9, 16.4]];
const SOUTH = wallFace([E.x0, E.s], [E.x1, E.s]);
const NORTH = wallFace([E.x1, E.n], [E.x0, E.n]);
const EAST = wallFace([E.x1, E.s], [E.x1, E.n]);
const PIERS = [9.4, 15.2, 20.7, 25.9, 31.1, 37];
const BAYS = [12.3, 17.95, 23.3, 28.5, 34];
const TURRET = [7.7, -9.7];
const VESTRY = [14.5, -16.3, 26.1, -10.3];

/** A stepped buttress: `profile` lists [height, depth]; sloping pieces are weathered stone. */
function buttress(out, F, u, w, profile, detail, { color = STONE, base = 0 } = {}) {
  const [a, b] = [u - w / 2, u + w / 2],
    lip = color === STONE ? SHADE : rgb('99948a');
  for (let i = 0; i + 1 < profile.length; i++) {
    const [y, d] = profile[i],
      [Y, e] = profile[i + 1];
    const slope = Math.abs(d - e) > 0.05;
    const slot = slope ? 'trim' : 'stone',
      tint = slope ? (e < 0.01 || d - e > 0.25 ? WORN : color === STONE ? TRIM : color) : color;
    quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, e), F.P(a, Y, e), tint);
    const side = (v) => [F.P(v, y, base), F.P(v, y, d), F.P(v, Y, e), ...(Math.abs(e - base) > 0.01 ? [F.P(v, Y, base)] : [])];
    face(out, 'stone', side(a), F.P(-1, 0, 0).map((q, i) => q - F.P(0, 0, 0)[i]), color);
    face(out, 'stone', side(b), F.P(1, 0, 0).map((q, i) => q - F.P(0, 0, 0)[i]), color);
    if (detail < 3 || d - e < 0.25) continue;
    // The slabs of a weathering, one overlapping the next.
    const n = Math.max(2, Math.round((Y - y) / 0.3));
    for (const k of range(n)) {
      const [y0, y1] = [y + ((Y - y) * k) / n, y + ((Y - y) * (k + 1)) / n],
        [d0, d1] = [d + ((e - d) * k) / n + 0.09, d + ((e - d) * (k + 1)) / n + 0.06];
      quad4(out, 'trim', F.P(a - 0.05, y0 - 0.05, d0), F.P(b + 0.05, y0 - 0.05, d0), F.P(b + 0.05, y0 + 0.05, d0), F.P(a - 0.05, y0 + 0.05, d0), lip);
      quad4(out, 'trim', F.P(a - 0.05, y0 + 0.05, d0), F.P(b + 0.05, y0 + 0.05, d0), F.P(b + 0.05, y1, d1), F.P(a - 0.05, y1, d1), k % 2 ? WORN : rgb('8d8576'));
      quad4(out, 'trim', F.P(a - 0.05, y0 - 0.05, d0), F.P(b + 0.05, y0 - 0.05, d0), F.P(b + 0.05, y0 - 0.05, d0 - 0.12), F.P(a - 0.05, y0 - 0.05, d0 - 0.12), lip);
    }
  }
}
const CHANCEL = (detail) =>
  detail < 2
    ? [[FOOT, 1.6], [6.3, 1.4], [9.9, 1], [10.9, 0]]
    : [[FOOT, 1.95], [0.95, 1.95], [1.2, 1.72], [3.1, 1.72], [3.65, 1.42], [6.1, 1.42], [6.75, 1.05], [9.7, 1.05], [10.8, 0]];

/** One pointed light: recessed close up, with a roll and shafts round it. */
function lancet(out, F, u, half, sill, spring, rise, detail, { y0, y1, a, b, wall = STONE, d = 0, louvres = false, pale = PALE, shade = SHADE } = {}) {
  const n = pick(detail, 2, 2, 3, 6);
  if (detail < 3) {
    const e = detail < 2 ? 0.12 : 0.05;
    pane(out, 'glass', F, arch(u, half, sill, spring, rise, detail < 2 ? 1 : n), d + e, louvres ? BLACK : GLASS);
    if (detail > 1) {
      reveal(out, 'trim', F, arch(u, half + 0.28, sill, spring, rise + 0.36, n), arch(u, half, sill, spring, rise, n), d + 0.14, d + 0.14, pale);
      reveal(out, 'trim', F, arch(u, half + 0.28, sill, spring, rise + 0.36, n), arch(u, half + 0.28, sill, spring, rise + 0.36, n), d, d + 0.14, shade);
    }
    return;
  }
  const hole = arch(u, half + 0.12, sill, spring, rise + 0.16, n),
    light = arch(u, half, sill + 0.1, spring, rise, n);
  if (y1) pierced(out, 'stone', F, a, b, y0, y1, hole, d, wall);
  const deep = y1 ? 0.42 : 0;
  if (y1) {
    reveal(out, 'trim', F, hole, light, d, d - deep, shade);
    face(out, 'trim', [F.P(u - half - 0.12, sill, d), F.P(u + half + 0.12, sill, d), F.P(u + half, sill + 0.1, d - deep), F.P(u - half, sill + 0.1, d - deep)], UP, pale);
  }
  pane(out, 'glass', F, light, d - deep + (y1 ? 0 : 0.05), louvres ? BLACK : GLASS);
  const g = d - deep + (y1 ? 0.05 : 0.1),
    top = spring + rise;
  if (louvres) for (const k of range(5)) stud(out, 'trim', F, u - half, u + half, sill + 0.2 + k * ((spring - sill) / 4.6), sill + 0.36 + k * ((spring - sill) / 4.6), g - 0.05, g + 0.1, WORN, { bottom: true });
  else {
    const rows = Math.round((spring - sill) / 0.55);
    for (const k of range(rows)) flat(out, 'trim', F, u - half, u + half, sill + 0.5 + k * 0.55, sill + 0.55 + k * 0.55, g, LEADING);
    for (const v of half > 0.42 ? [-half / 3, half / 3] : [0]) flat(out, 'trim', F, u + v - 0.03, u + v + 0.03, sill + 0.1, top - rise * (v ? 0.38 : 0.12), g + 0.01, LEADING);
  }
  // Hood mold on slim shafts.
  const o = arch(u, half + 0.42, spring - 0.05, spring, rise + 0.52, n),
    i = arch(u, half + 0.18, spring - 0.05, spring, rise + 0.22, n);
  reveal(out, 'trim', F, o.slice(1, -1), i.slice(1, -1), d + 0.16, d + 0.16, pale);
  reveal(out, 'trim', F, o.slice(1, -1), o.slice(1, -1), d, d + 0.16, shade);
  reveal(out, 'trim', F, i.slice(1, -1), i.slice(1, -1), d + 0.16, d, shade);
  for (const s of [-1, 1]) {
    const v = u + s * (half + 0.27);
    stud(out, 'trim', F, v - 0.07, v + 0.07, sill, spring - 0.2, d, d + 0.14, pale, { top: false });
    stud(out, 'trim', F, v - 0.13, v + 0.13, spring - 0.25, spring, d, d + 0.2, pale, { bottom: true });
    stud(out, 'trim', F, v - 0.12, v + 0.12, sill, sill + 0.2, d, d + 0.19, pale);
  }
}
/** Three lights together, the middle one taller, in a wall panel from a to b. */
function triplet(out, F, u, a, b, y0, y1, detail, { sill = E.sill, wall = STONE, up = 0 } = {}) {
  const s = 1.42,
    m = 0.71;
  lancet(out, F, u, 0.5, sill, 8.35 + up, 1.25, detail, { y0, y1, a: u - m, b: u + m, wall });
  lancet(out, F, u - s, 0.38, sill, 7.2 + up, 1, detail, { y0, y1, a, b: u - m, wall });
  lancet(out, F, u + s, 0.38, sill, 7.2 + up, 1, detail, { y0, y1, a: u + m, b, wall });
}
/** A round-headed window of the Round with its shafts. */
function norman(out, F, sill, half, spring, detail, small = false) {
  if (detail < 2) return pane(out, 'glass', F, arch(0, half + 0.08, sill, spring, half + 0.08, 1), 0.14, GLASS);
  const n = detail > 2 ? 6 : 3;
  const at = (e, low = sill) => arch(0, half + e, low, spring, half + e, n);
  pane(out, 'glass', F, at(0), 0.06, GLASS);
  const w = small ? 0.3 : 0.34;
  reveal(out, 'trim', F, at(w), at(0.1), 0.17, 0.17, PALE);
  reveal(out, 'trim', F, at(w), at(w), -0.15, 0.17, SHADE);
  reveal(out, 'trim', F, at(0.1), at(0), 0.17, 0.06, SHADE);
  stud(out, 'trim', F, -half - w - 0.1, half + w + 0.1, sill - 0.2, sill, -0.15, 0.24, PALE, { bottom: true });
  if (detail < 3) return;
  const rows = Math.round((spring - sill) / 0.5);
  for (const k of range(rows)) flat(out, 'trim', F, -half, half, sill + 0.4 + k * 0.5, sill + 0.45 + k * 0.5, 0.11, LEADING);
  for (const v of small ? [0] : [-half / 3, half / 3]) flat(out, 'trim', F, v - 0.03, v + 0.03, sill, spring + half * 0.9, 0.12, LEADING);
  if (small) return;
  for (const s of [-1, 1]) {
    const v = s * (half + w + 0.16);
    stud(out, 'trim', F, v - 0.08, v + 0.08, sill, spring - 0.2, -0.15, 0.2, PALE, { top: false });
    stud(out, 'trim', F, v - 0.15, v + 0.15, spring - 0.22, spring + 0.05, -0.15, 0.27, PALE, { bottom: true });
  }
  const o = at(w + 0.3, spring).slice(1, -1),
    i = at(w + 0.12, spring).slice(1, -1);
  reveal(out, 'trim', F, o, i, 0.22, 0.22, PALE);
  reveal(out, 'trim', F, o, o, -0.1, 0.22, SHADE);
}
/** Corbels under a course along a wall. */
function corbels(out, F, a, b, y, detail, { d = 0.24, step = 0.56, h = 0.26 } = {}) {
  if (detail < 3) return;
  const n = Math.round((b - a) / step);
  for (const k of range(n)) {
    const u = a + ((b - a) * (k + 0.5)) / n;
    const [p, q] = [u - 0.13, u + 0.13];
    quad4(out, 'trim', F.P(p, y, 0.08), F.P(q, y, 0.08), F.P(q, y + h, d), F.P(p, y + h, d), SHADE);
    quad4(out, 'trim', F.P(p, y, 0), F.P(p, y, 0.08), F.P(p, y + h, d), F.P(p, y + h, 0), TRIM);
    quad4(out, 'trim', F.P(q, y, 0.08), F.P(q, y, 0), F.P(q, y + h, 0), F.P(q, y + h, d), TRIM);
  }
}
/** A cast-iron rainwater pipe with its hopper. */
function pipe(out, F, u, y, Y, detail, d = 0.2) {
  if (detail < 2) return;
  stud(out, 'trim', F, u - 0.06, u + 0.06, y, Y - 0.5, d - 0.13, d, IRON, { top: false });
  stud(out, 'trim', F, u - 0.17, u + 0.17, Y - 0.5, Y, d - 0.2, d + 0.12, IRON, { bottom: true });
  if (detail > 2) for (const k of range(4)) stud(out, 'trim', F, u - 0.13, u + 0.13, y + 1.2 + k * 1.6, y + 1.32 + k * 1.6, d - 0.13, d + 0.05, IRON, { bottom: true });
}

/** The ring aisle: wall, windows, buttresses, blind parapet, lean-to roof. */
function ring(out, detail) {
  const n = pick(detail, 12, 24, 48, 48),
    t = Math.PI / n,
    r = R.ring;
  const flatAt = (deg, e = 0) => tangent(C, r * Math.cos(t) + e, deg);
  lathe(out, 'stone', C, [[FOOT, r, r], [R.corbel + (detail > 2 ? 0.27 : 0), r, r]], n, STONE, { capTop: false, rotation: t });
  if (detail < 2) lathe(out, 'stone', C, [[R.corbel, r, r], [R.corbel + 0.2, r + 0.3, r + 0.3], [R.top, r + 0.3, r + 0.3], [R.top, r - 0.3, r - 0.3]], n, PALE, { capTop: false, rotation: t });
  else {
    lathe(out, 'trim', C, [[FOOT, r + 0.16, r + 0.16], [0.5, r + 0.16, r + 0.16], [0.65, r, r]], n, TRIM, { capTop: false, rotation: t });
    lathe(out, 'trim', C, [[R.sill - 0.22, r, r], [R.sill - 0.18, r + 0.12, r + 0.12], [R.sill, r, r]], n, PALE, { capTop: false, rotation: t });
    lathe(out, 'trim', C, [[R.corbel + (detail > 2 ? 0.26 : 0), r, r], [R.corbel + 0.26, r + 0.3, r + 0.3], [R.corbel + 0.42, r + 0.36, r + 0.36], [R.corbel + 0.52, r + 0.26, r + 0.26]], n, TRIM, { capTop: false, rotation: t });
    lathe(out, 'stone', C, [[R.corbel + 0.5, r + 0.26, r + 0.26], [R.top - 0.24, r + 0.26, r + 0.26]], n, PALE, { capTop: false, rotation: t });
    lathe(out, 'trim', C, [[R.top - 0.24, r + 0.26, r + 0.26], [R.top - 0.2, r + 0.42, r + 0.42], [R.top - 0.04, r + 0.42, r + 0.42], [R.top + 0.06, r + 0.1, r + 0.1], [R.top + 0.02, r - 0.35, r - 0.35], [R.deck, r - 0.35, r - 0.35]], n, WORN, { capTop: false, rotation: t });
  }
  lathe(out, 'roof', C, [[R.deck, r - 0.3, r - 0.3], [R.roof, R.drum, R.drum]], n, LEAD, { capTop: false, rotation: t });
  const windows = [30, 0, -30, -60, -120, -150, 180, 150],
    piers = [15, -15, -45, -72, -108, -135, -165, 165];
  for (const a of windows) norman(out, flatAt(a), R.sill, 0.55, 6.75, detail);
  for (const a of piers) {
    const F = flatAt(a),
      porch = Math.abs(a + 90) < 20;
    if (detail < 2 && porch) continue;
    buttress(out, F, 0, 1.08, detail < 2 ? [[FOOT, 1.6], [4.4, 1.3], [7.6, 0]] : [[FOOT, 1.85], [3.35, 1.75], [4.45, 1.12], [6.35, 1.02], [7.5, 0]], detail, { base: -0.1 });
    if (detail > 1) stud(out, 'stone', F, -0.5, 0.5, 7.4, R.corbel + 0.3, -0.1, 0.18, STONE, { top: false });
    if (detail > 1 && !porch) pipe(out, flatAt(a + 7.5), 0, FOOT, R.corbel + 0.1, detail, 0.24);
  }
  if (detail > 2)
    for (const k of range(108)) {
      const deg = (k * 360) / 108,
        s = Math.sin((deg * Math.PI) / 180) * r;
      if (s < E.x0 + 0.1) corbels(out, tangent(C, r - 0.02, deg), -0.28, 0.28, R.corbel, 3, { d: 0.32 });
    }
  // Courses of the masonry on the open sides.
  if (detail > 2)
    for (const y of [1.2, 1.75, 2.3, 9.4, 9.9, 10.35]) {
      const q = y > 9 ? r + 0.26 : r;
      lathe(out, 'trim', C, [[y, q + 0.02, q + 0.02], [y + 0.04, q + 0.02, q + 0.02]], n, JOINT, { capTop: false, rotation: t });
    }
}
/** The drum: windows between pilaster strips, corbel table, crenellated crown, low roof, weathervane. */
function drum(out, detail) {
  const n = pick(detail, 12, 24, 36, 72),
    t = Math.PI / n,
    r = R.drum;
  const flatAt = (deg, e = 0) => tangent(C, r * Math.cos(t) + e, deg);
  lathe(out, 'stone', C, [[R.roof - 0.9, r, r], [detail < 2 ? R.drumTop : R.drumCorbel + (detail > 2 ? 0.23 : 0), r, r]], n, STONE, { capTop: false, rotation: t });
  if (detail > 1) {
    lathe(out, 'trim', C, [[R.drumCorbel + (detail > 2 ? 0.22 : 0), r, r], [R.drumCorbel + 0.22, r + 0.26, r + 0.26], [R.drumCorbel + 0.36, r + 0.3, r + 0.3], [R.drumCorbel + 0.42, r + 0.2, r + 0.2]], n, TRIM, { capTop: false, rotation: t });
    lathe(out, 'stone', C, [[R.drumCorbel + 0.4, r + 0.2, r + 0.2], [R.drumTop, r + 0.2, r + 0.2]], n, PALE, { capTop: false, rotation: t });
    lathe(out, 'trim', C, [[R.roof - 0.2, r, r], [R.roof - 0.1, r + 0.22, r + 0.22], [R.roof + 0.1, r + 0.2, r + 0.2], [R.roof + 0.3, r, r]], n, WORN, { capTop: false, rotation: t });
  }
  const e = detail > 1 ? 0.2 : 0,
    m = 18;
  // Crown: the top of the wall, then the merlons as arcs.
  lathe(out, 'trim', C, [[R.drumTop, r + e, r + e], [R.drumTop + 0.01, r - 0.3, r - 0.3], [R.drumTop - 0.8, r - 0.3, r - 0.3]], n, WORN, { capTop: false, rotation: t });
  if (detail < 2) lathe(out, 'stone', C, [[R.drumTop - 0.01, r, r], [R.merlon - 0.3, r, r], [R.merlon - 0.3, r - 0.3, r - 0.3], [R.drumTop - 0.8, r - 0.3, r - 0.3]], n, PALE, { capTop: false, rotation: t });
  else
    for (const k of range(m)) {
      const parts = detail > 2 ? 2 : 1,
        half = (Math.PI / m) * 0.62,
        mid = (k * 2 * Math.PI) / m;
      const p = (q, y, i) => {
        const a = mid - half + (2 * half * i) / parts;
        return [q * Math.sin(a), y, q * Math.cos(a)];
      };
      const [q, i] = [r + e, r - 0.3],
        [y, Y] = [R.drumTop, R.merlon];
      for (const j of range(parts)) {
        quad4(out, 'stone', p(q, y, j), p(q, y, j + 1), p(q, Y, j + 1), p(q, Y, j), PALE);
        quad4(out, 'stone', p(i, y, j + 1), p(i, y, j), p(i, Y, j), p(i, Y, j + 1), SHADE);
        quad4(out, 'trim', p(q + 0.05, Y, j), p(q + 0.05, Y, j + 1), p(i - 0.05, Y + 0.1, j + 1), p(i - 0.05, Y + 0.1, j), WORN);
        quad4(out, 'trim', p(q + 0.05, Y - 0.08, j), p(q + 0.05, Y - 0.08, j + 1), p(q + 0.05, Y, j + 1), p(q + 0.05, Y, j), WORN);
      }
      quad4(out, 'stone', p(i, y, 0), p(q, y, 0), p(q, Y, 0), p(i, Y, 0), TRIM);
      quad4(out, 'stone', p(q, y, parts), p(i, y, parts), p(i, Y, parts), p(q, Y, parts), TRIM);
    }
  lathe(out, 'roof', C, [[R.drumTop - 0.8, r - 0.3, r - 0.3], [R.drumTop + 0.35, 0, 0]], Math.min(n, 24), LEAD);
  for (const k of range(6)) {
    norman(out, flatAt(30 + k * 60), 13.75, 0.42, 15.35, detail, true);
    if (detail < 2) continue;
    const F = flatAt(k * 60);
    stud(out, 'stone', F, -0.3, 0.3, R.roof - 0.4, 15.9, -0.1, 0.24, STONE, { top: false });
    quad4(out, 'trim', F.P(-0.3, 15.9, 0.24), F.P(0.3, 15.9, 0.24), F.P(0.3, 16.3, 0), F.P(-0.3, 16.3, 0), WORN);
    stud(out, 'stone', F, -0.18, 0.18, 16.1, R.drumCorbel + 0.2, -0.1, 0.12, STONE, { top: false });
  }
  if (detail > 2) for (const k of range(60)) corbels(out, tangent(C, r - 0.01, k * 6), -0.28, 0.28, R.drumCorbel, 3, { d: 0.27, h: 0.22 });
  if (detail < 2) return;
  const y = R.drumTop + 0.3;
  lathe(out, 'trim', C, [[y, 0.12, 0.12], [y + 1.7, 0.05, 0.05], [y + 1.75, 0.1, 0.1], [y + 1.9, 0, 0]], detail > 2 ? 6 : 4, IRON);
  for (const s of [-1, 1]) {
    const F = facade([0, 0.02 * s], [s, 0]);
    pane(out, 'trim', F, [[-0.7 * s - 0.1, y + 1.2], [-0.7 * s - 0.1, y + 1.55], [-0.7 * s + 0.75, y + 1.42], [-0.7 * s + 0.75, y + 1.32]].sort((p, q) => p[0] - q[0] || p[1] - q[1]).map((p, i, l) => l[[0, 1, 3, 2][i]]), 0.03, GOLD);
  }
}

/** The south and north walls of the chancel: lancets between buttresses, corbel table, eaves course. */
function chancelWalls(out, detail) {
  const len = SOUTH.length;
  const bounds = [0, ...PIERS.slice(1, 5).map((x) => x - E.x0), len];
  if (detail < 3) {
    quad4(out, 'stone', SOUTH.P(0, FOOT), SOUTH.P(len, FOOT), SOUTH.P(len, E.eaves), SOUTH.P(0, E.eaves), STONE);
    quad4(out, 'stone', NORTH.P(0, FOOT), NORTH.P(len, FOOT), NORTH.P(len, E.eaves), NORTH.P(0, E.eaves), STONE);
  } else {
    flat(out, 'stone', SOUTH, 0, len, FOOT, E.sill + 0.02, 0, STONE);
    flat(out, 'stone', SOUTH, 0, len, 10.18, E.eaves, 0, STONE);
    flat(out, 'stone', NORTH, 0, len, FOOT, E.sill + 0.02, 0, STONE);
    flat(out, 'stone', NORTH, 0, len, 10.18, E.eaves, 0, STONE);
  }
  BAYS.forEach((x, i) => {
    triplet(out, SOUTH, x - E.x0, bounds[i], bounds[i + 1], E.sill, 10.2, detail);
    const u = E.x1 - x,
      [a, b] = [len - bounds[i + 1], len - bounds[i]];
    // The vestry block hides two bays.
    if (i === 1 || i === 2) {
      if (detail > 2) flat(out, 'stone', NORTH, a, b, E.sill, 10.2, 0, STONE);
      return;
    }
    triplet(out, NORTH, u, a, b, E.sill, 10.2, detail);
  });
  for (const x of PIERS) {
    buttress(out, SOUTH, x - E.x0 + (x > 36 ? 0.08 : 0), 1.05, CHANCEL(detail), detail);
    if (x > 30) buttress(out, NORTH, E.x1 - x - (x > 36 ? 0.08 : 0), 1.05, CHANCEL(detail), detail);
  }
  for (const F of [SOUTH, NORTH]) {
    if (detail < 2) {
      stud(out, 'trim', F, 0, len, E.corbel + 0.2, E.eaves, 0, 0.25, PALE, { bottom: true });
      continue;
    }
    // Plinth, sill course, corbel table, eaves.
    quad4(out, 'trim', F.P(0, FOOT, 0.22), F.P(len, FOOT, 0.22), F.P(len, 0.95, 0.22), F.P(0, 0.95, 0.22), STONE);
    quad4(out, 'trim', F.P(0, 0.95, 0.22), F.P(len, 0.95, 0.22), F.P(len, 1.2, 0), F.P(0, 1.2, 0), PALE);
    quad4(out, 'trim', F.P(0, E.sill - 0.62, 0.16), F.P(len, E.sill - 0.62, 0.16), F.P(len, E.sill - 0.08, 0), F.P(0, E.sill - 0.08, 0), PALE);
    quad4(out, 'trim', F.P(0, E.sill - 0.72, 0), F.P(len, E.sill - 0.72, 0), F.P(len, E.sill - 0.62, 0.16), F.P(0, E.sill - 0.62, 0.16), SHADE);
    stud(out, 'stone', F, 0, len, E.corbel + 0.26, E.eaves - 0.12, 0, 0.26, PALE, { bottom: true, top: false });
    stud(out, 'trim', F, -0.05, len + 0.05, E.eaves - 0.12, E.eaves + 0.03, 0, 0.36, WORN, { bottom: true });
    corbels(out, F, 0.3, len - 0.3, E.corbel, detail, { step: 0.6 });
    if (detail > 2) {
      for (const y of [1.75, 2.35]) flat(out, 'trim', F, 0, len, y, y + 0.04, 0.02, JOINT);
      flat(out, 'trim', F, 0, len, 10.62, 10.66, 0.02, JOINT);
    }
  }
  if (detail > 1) for (const [x, F] of [[31.9, NORTH], [30.2, SOUTH]]) pipe(out, F, F === NORTH ? E.x1 - x : x - E.x0, FOOT, E.corbel - 0.1, detail, 0.3);
}
/** The gables of the three naves, east and west, with their copings. */
function gables(out, detail) {
  for (const s of [1, -1]) {
    const F = s > 0 ? EAST : wallFace([E.x0, E.n], [E.x0, E.s]);
    const len = F.length,
      at = (z) => (s > 0 ? E.s - z : z - E.n);
    if (s > 0) {
      if (detail < 3) quad4(out, 'stone', F.P(0, FOOT), F.P(len, FOOT), F.P(len, E.eaves), F.P(0, E.eaves), STONE);
      else {
        flat(out, 'stone', F, 0, len, FOOT, 4.42, 0, STONE);
        flat(out, 'stone', F, 0, len, 10.88, E.eaves, 0, STONE);
      }
    } else quad4(out, 'stone', F.P(0, 7), F.P(len, 7), F.P(len, E.eaves), F.P(0, E.eaves), STONE);
    for (const [z0, z1, top] of SPANS) {
      const [a, b] = [Math.min(at(z0), at(z1)), Math.max(at(z0), at(z1))],
        u = (a + b) / 2,
        half = (b - a) / 2,
        up = 0.45,
        // The outer feet reach out as far as the eaves.
        foot = (e) => half + (e < 0 ? a < 0.01 : b > len - 0.01) * 0.3;
      face(out, 'stone', [F.P(u - foot(-1), E.eaves), F.P(u + foot(1), E.eaves), F.P(u, top + up)], out3(F), STONE);
      // Coping: top, inner face and the kneelers.
      const k = 0.55;
      for (const e of [-1, 1]) {
        const p = (v, y, d) => F.P(u + e * (v && foot(e)), y, d);
        const [o, c] = detail > 1 ? [0.12, 0.1] : [0, 0];
        face(out, 'trim', [p(half, E.eaves + c, o), p(0, top + up + c, o), p(0, top + up + c, -k), p(half, E.eaves + c, -k)], UP, WORN);
        face(out, 'stone', [p(half, E.eaves + c, -k), p(0, top + up + c, -k), p(0, top - 0.5, -k), p(half, E.eaves - 0.5, -k)], out3(F, -1), SHADE);
        if (detail > 1) {
          face(out, 'trim', [p(half, E.eaves + c - 0.24, o), p(half, E.eaves + c, o), p(0, top + up + c, o), p(0, top + up + c - 0.28, o)], out3(F), PALE);
          face(out, 'trim', [p(half, E.eaves + c - 0.24, 0), p(half, E.eaves + c - 0.24, o), p(0, top + up + c - 0.28, o), p(0, top + up + c - 0.28, 0)], DOWN, SHADE);
        }
      }
      if (detail > 1) {
        const c = F.P(u, 0, -0.2);
        block(out, 'trim', c[0] - 0.3, c[2] - 0.18, c[0] + 0.3, c[2] + 0.18, top + up - 0.1, top + up + 0.45, WORN);
      }
      lancet(out, F, u, 0.34, 13, 14, 0.75, Math.min(detail, 3), { louvres: true });
      if (s > 0) triplet(out, F, u, a, b, 4.4, 10.9, detail, { sill: 4.4, up: 0.55 });
    }
    if (detail > 1 && s > 0) {
      stud(out, 'trim', F, 0, len, E.eaves - 0.42, E.eaves - 0.24, 0, 0.16, WORN, { bottom: true, ends: false });
      quad4(out, 'trim', F.P(0, FOOT, 0.22), F.P(len, FOOT, 0.22), F.P(len, 0.95, 0.22), F.P(0, 0.95, 0.22), STONE);
      quad4(out, 'trim', F.P(0, 0.95, 0.22), F.P(len, 0.95, 0.22), F.P(len, 1.2, 0), F.P(0, 1.2, 0), PALE);
      quad4(out, 'trim', F.P(0, 3.6, 0.16), F.P(len, 3.6, 0.16), F.P(len, 4.2, 0), F.P(0, 4.2, 0), PALE);
      quad4(out, 'trim', F.P(0, 3.5, 0), F.P(len, 3.5, 0), F.P(len, 3.6, 0.16), F.P(0, 3.6, 0.16), SHADE);
    }
    if (s > 0) for (const z of [E.s - 0.42, 3.95, -3.9, E.n + 0.42]) buttress(out, F, at(z), 1.05, CHANCEL(detail), detail);
    else {
      // West buttress beside the Round.
      buttress(out, F, at(E.s - 0.42), 1.05, CHANCEL(detail).map(([y, d]) => [y, d * 1.15]), detail);
      quad4(out, 'stone', F.P(at(5.2), FOOT, 0), F.P(len, FOOT, 0), F.P(len, 7, 0), F.P(at(5.2), 7, 0), STONE);
      quad4(out, 'stone', F.P(0, FOOT, 0), F.P(at(-5.2), FOOT, 0), F.P(at(-5.2), 7, 0), F.P(0, 7, 0), STONE);
    }
  }
}
/** The three slate roofs, laid in courses close up. */
function roofs(out, detail) {
  const [x0, x1] = [E.x0 + 0.5, E.x1 - 0.5];
  for (const [z0, z1, top] of SPANS) {
    const mid = (z0 + z1) / 2;
    for (const s of [-1, 1]) {
      const edge = s > 0 ? z1 : z0,
        outer = Math.abs(edge) > 9,
        z = edge + (outer ? s * 0.3 : 0),
        y = E.eaves - (outer ? 0.02 : 0.1);
      const rows = pick(detail, 1, 1, 5, 11);
      const P = (t) => [y + (top - y) * t, z + (mid - z) * t];
      for (const k of range(rows)) {
        const [a, b] = [P(k / rows), P((k + 1) / rows)],
          lip = detail > 1 ? 0.07 : 0;
        const c = Math.hypot(top - y, mid - z),
          ny = (Math.abs(mid - z) / c) * lip,
          nz = ((s * (top - y)) / c) * lip;
        face(out, 'roof', [[x0, a[0] + ny, a[1] + nz], [x1, a[0] + ny, a[1] + nz], [x1, b[0], b[1]], [x0, b[0], b[1]]], [0, 1, s], k % 2 ? SLATE : SLATE2);
        if (lip) face(out, 'roof', [[x0, a[0], a[1]], [x1, a[0], a[1]], [x1, a[0] + ny, a[1] + nz], [x0, a[0] + ny, a[1] + nz]], [0, -0.2, s], rgb('706d66'));
      }
    }
    if (detail > 1) block(out, 'trim', x0, mid - 0.14, x1, mid + 0.14, top - 0.12, top + 0.14, WORN);
  }
}
/** The stair turret between the Round and the chancel, with its open belfry stage and spire. */
function turret(out, detail) {
  const t = Math.PI / 8,
    n = 8;
  const L = (slot, rows, color) => lathe(out, slot, TURRET, rows, n, color, { capTop: false, rotation: t });
  L('stone', [[FOOT, 2.15, 2.15], [3.3, 2.15, 2.15], [3.7, 1.95, 1.95], [14, 1.95, 1.95]], WHITE);
  L('trim', [[13.9, 1.95, 1.95], [14.1, 2.15, 2.15], [14.3, 2.15, 2.15], [15.1, 1.2, 1.2]], WORN);
  L('stone', [[14.9, 1.22, 1.22], [18.4, 1.15, 1.15]], WHITE);
  L('trim', [[18.3, 1.15, 1.15], [18.5, 1.4, 1.4], [18.7, 1.4, 1.4]], QUOIN);
  lathe(out, 'trim', TURRET, [[18.7, 1.35, 1.35], [23, 0.14, 0.14], [23.2, 0.24, 0.24], [23.6, 0, 0]], n, QUOIN, { rotation: t });
  if (detail < 1) return;
  for (const k of range(8)) {
    const F = tangent(TURRET, 1.17 * Math.cos(t), k * 45);
    if (detail < 2) {
      if (k % 2) flat(out, 'glass', F, -0.24, 0.24, 15.8, 17.8, 0.14, BLACK);
      continue;
    }
    pane(out, 'glass', F, arch(0, 0.24, 15.7, 17.3, 0.42, 3), 0.07, BLACK);
    reveal(out, 'trim', F, arch(0, 0.36, 15.7, 17.3, 0.6, 3), arch(0, 0.24, 15.7, 17.3, 0.42, 3), 0.13, 0.13, QUOIN);
    if (detail > 2) {
      for (const j of range(4)) flat(out, 'trim', F, -0.24, 0.24, 15.85 + j * 0.4, 15.99 + j * 0.4, 0.1, WHITE);
      // Little gables at the foot of the spire.
      const G = tangent(TURRET, 1.36 * Math.cos(t), k * 45);
      face(out, 'trim', [G.P(-0.5, 18.68, 0), G.P(0.5, 18.68, 0), G.P(0, 19.7, 0)], out3(G), QUOIN);
      for (const s of [-1, 1]) face(out, 'trim', [G.P(s * 0.5, 18.68, 0), G.P(0, 19.7, 0), G.P(0, 19.7, -0.4)], [G.normal[0] + s * G.normal[1], 1, G.normal[1] - s * G.normal[0]], WHITE);
      flat(out, 'glass', G, -0.13, 0.13, 18.85, 19.2, 0.05, BLACK);
    }
  }
  if (detail < 2) return;
  const N = tangent(TURRET, 1.95 * Math.cos(t), 180);
  for (const [F, y] of [[N, 4.4], [N, 9.2], [tangent(TURRET, 1.95 * Math.cos(t), 225), 7]]) lancet(out, F, 0, 0.14, y, y + 1.2, 0.3, 2, { louvres: true, pale: QUOIN, shade: WHITE });
}
/** The vestry and muniment block: flint faces in white quoins, a flat roof behind a stepped parapet. */
function vestry(out, detail) {
  const [x0, z0, x1, z1] = VESTRY,
    top = 13.9;
  const P = [[x1, z1], [x1, z0], [x0, z0], [x0, z1]];
  wallRun(out, 'stone', P, FOOT, top, FLINT);
  cap(out, 'roof', rect(x0, z0, x1, z1), top - 0.4, LEAD);
  if (detail < 2) sweep(out, 'trim', P, [[0, top - 0.3], [0, top], [-0.4, top], [-0.4, top - 0.4]], QUOIN, { closed: false });
  const faces = [wallFace(P[0], P[1]), wallFace(P[1], P[2]), wallFace(P[2], P[3])];
  faces.forEach((F, i) => {
    const len = F.length;
    for (const [a, b] of [[0, 1.1], [len - 1.1, len]]) {
      if (detail > 0) stud(out, 'trim', F, a, b, FOOT, 14.8, 0, 0.14, QUOIN);
      if (detail > 0) face(out, 'trim', [F.P(a, top - 0.4, -0.5), F.P(b, top - 0.4, -0.5), F.P(b, 14.8, -0.5), F.P(a, 14.8, -0.5)], out3(F, -1), QUOIN);
      if (detail > 0) face(out, 'trim', [F.P(a, 14.8, 0), F.P(b, 14.8, 0), F.P(b, 14.8, -0.5), F.P(a, 14.8, -0.5)], UP, WORN);
    }
    if (detail < 1) return;
    const joints = i === 1 ? [len / 2] : [];
    for (const u of [0.55, len - 0.55, ...joints]) buttress(out, F, u, u === len / 2 ? 0.9 : 0.8, detail < 2 ? [[FOOT, 0.9], [5, 0.7], [9.6, 0]] : [[FOOT, 1.05], [0.9, 1.05], [1.1, 0.9], [5, 0.9], [5.5, 0.65], [9.2, 0.65], [10, 0]], detail, { color: QUOIN });
    if (detail < 2) return;
    stud(out, 'trim', F, 0, len, FOOT, 0.9, 0, 0.2, QUOIN);
    for (const y of [10.6, 12.4]) stud(out, 'trim', F, 0, len, y, y + 0.18, 0, 0.2, QUOIN, { bottom: true });
    stud(out, 'trim', F, 0, len, top - 0.1, top + 0.08, -0.45, 0.2, WORN, { bottom: true });
    face(out, 'trim', [F.P(0, top - 0.4, -0.45), F.P(len, top - 0.4, -0.45), F.P(len, top + 0.08, -0.45), F.P(0, top + 0.08, -0.45)], out3(F, -1), QUOIN);
    for (const u of i === 1 ? [len * 0.27, len * 0.73] : [len / 2]) {
      flat(out, 'trim', F, u - 0.42, u + 0.42, 6, 8.2, 0.05, QUOIN);
      flat(out, 'glass', F, u - 0.12, u + 0.12, 6.25, 7.95, 0.1, BLACK);
      if (detail > 2) win(out, F, u, 1.4, 1.1, 1.2, 3, { color: QUOIN, glass: GLASS, bar: WHITE, bars: [2, 1], frame: 0.2 });
    }
    if (detail > 2) {
      // Knapped flint: scattered lighter stones.
      for (const k of range(70)) {
        const u = 1.3 + (((k * 47) % 97) / 97) * (len - 2.6),
          y = 1.2 + (((k * 31) % 89) / 89) * 12;
        if (joints.some((j) => Math.abs(u - j) < 0.7) || (y > 5.8 && y < 8.4) || (y > 1.2 && y < 3.2)) continue;
        flat(out, 'trim', F, u - 0.16, u + 0.16, y, y + 0.14, 0.03, k % 3 ? rgb('a49c8d') : rgb('ccc5b6'));
      }
    }
  });
}
/** The low porch on Church Court: a stepped front with a pointed door, slits, notice boards and a lantern. */
function southPorch(out, detail) {
  const z = E.s,
    zf = 13.75;
  // Plan: the door stands in a front whose flanks turn back.
  const P = [[9.4, z], [9.4, 12.9], [10.4, zf], [13.75, zf], [14.7, 12.9], [14.7, z]];
  wallRun(out, 'stone', P, FOOT, 3.35, STONE);
  cap(out, 'trim', [...P], 3.35, WORN);
  const F = wallFace(P[2], P[3]),
    u = F.length / 2;
  block(out, 'stone', 10.4, zf - 0.5, 13.75, zf + 0.02, 3.3, 3.9, STONE, { topSlot: 'trim', topColor: WORN });
  block(out, 'stone', 10.95, zf - 0.5, 13.2, zf + 0.03, 3.9, 4.3, STONE, { topSlot: 'trim', topColor: WORN });
  if (detail < 2) {
    if (detail) pane(out, 'glass', F, arch(u, 0.85, 0, 1.75, 0.95, 1), 0.13, BLACK);
    return;
  }
  const n = detail > 2 ? 6 : 3;
  const door = arch(u, 0.82, 0, 1.7, 0.95, n),
    out1 = arch(u, 1.12, 0, 1.7, 1.28, n);
  pane(out, 'glass', F, door, 0.06, BLACK);
  reveal(out, 'trim', F, out1, door, 0.2, 0.2, PALE);
  reveal(out, 'trim', F, out1, out1, 0, 0.2, SHADE);
  reveal(out, 'trim', F, door, door, 0.2, 0.06, SHADE);
  const leaf = arch(u, 0.82, 0, 1.7, 0.95, n).filter(([v]) => v <= u + 0.01);
  pane(out, 'trim', F, [...leaf, [u, 0]], 0.09, OAK);
  sweep(out, 'trim', P, [[0.2, FOOT], [0.2, 0.55], [0, 0.75]], TRIM, { closed: false });
  for (const [a, b, y] of [[-0.08, F.length + 0.08, 3.85], [0.47, 2.88, 4.26]]) stud(out, 'trim', F, a, b, y, y + 0.14, -0.6, 0.14, WORN, { bottom: true });
  sweep(out, 'trim', P, [[0, 3.22], [0.14, 3.26], [0.14, 3.4], [-0.4, 3.52]], WORN, { closed: false });
  for (const s of [-1, 1]) flat(out, 'glass', F, u + s * 1.42 - 0.1, u + s * 1.42 + 0.1, 1.3, 2.2, 0.05, BLACK);
  // Lantern on its bracket, notices on the flanks.
  if (detail > 2) {
    beam(out, 'trim', F.P(u, 3.35, 0), F.P(u, 3.5, 0.75), 0.07, 0.07, IRON);
    const c = F.P(u, 0, 0.8);
    lathe(out, 'glass', [c[0], c[2]], [[3.1, 0.12, 0.12], [3.55, 0.21, 0.21]], 6, NOTICE, { capTop: false });
    lathe(out, 'trim', [c[0], c[2]], [[3.55, 0.25, 0.25], [3.75, 0.1, 0.1], [3.9, 0, 0]], 6, IRON);
  }
  for (const [p, q] of [[P[1], P[2]], [P[3], P[4]]]) {
    const G = wallFace(p, q),
      v = G.length / 2;
    stud(out, 'trim', G, v - 0.3, v + 0.3, 1.25, 2.15, 0, 0.12, IRON, { bottom: true });
    flat(out, 'trim', G, v - 0.22, v + 0.22, 1.33, 2.07, 0.15, NOTICE);
  }
  const W = wallFace(P[0], P[1]);
  for (const v of [0.75, 1.45]) flat(out, 'glass', W, v - 0.24, v + 0.24, 1, 2, 0.05, GLASS);
}
/** The west porch: one vaulted bay open on three sides under gables. */
function westPorch(out, detail) {
  const [x0, x1, z] = [-15.7, -9.4, 3.1],
    wall = 3.4,
    peak = 5.2;
  const sides = [[wallFace([x0, -z], [x0, z]), 2 * z], [wallFace([x0, z], [x1, z]), 5.6], [wallFace([x1, -z], [x0, -z]), 6.3]];
  sides.forEach(([F, len], i) => {
    const u = i === 1 ? 3 : i === 2 ? 3.3 : len / 2,
      half = 1.75,
      n = pick(detail, 1, 2, 3, 7);
    const hole = arch(u, half, 0, 1.75, 1.95, n);
    const L = F.length;
    if (detail < 2) {
      flat(out, 'stone', F, 0, L, FOOT, wall, 0, TRIM);
      if (detail) pane(out, 'glass', F, hole, 0.13, BLACK);
      face(out, 'stone', [F.P(u - 2.8, wall), F.P(u + 2.8, wall), F.P(u, peak)], out3(F), TRIM);
      return;
    }
    flat(out, 'stone', F, 0, L, FOOT, 0, 0, TRIM);
    // Front skin with the arch, the gable above, the inner skin.
    const top = 3.72;
    pierced(out, 'stone', F, 0, L, 0, top, hole, 0, TRIM);
    pierced(out, 'stone', F, 0.6, L - (i ? 0 : 0.6), 0, top, hole, -0.6, SHADE, true);
    reveal(out, 'trim', F, hole, hole, 0, -0.6, TRIM);
    const rim = arch(u, half + 0.3, 0, 1.75, 2.25, n);
    reveal(out, 'trim', F, rim, hole, 0.14, 0.14, PALE);
    reveal(out, 'trim', F, rim, rim, 0, 0.14, SHADE);
    reveal(out, 'trim', F, hole, hole, 0.14, 0, SHADE);
    face(out, 'stone', [F.P(u - 2.9, top), F.P(u + 2.9, top), F.P(u, peak)], out3(F), TRIM);
    for (const s of [-1, 1]) {
      const p = (v, y, d) => F.P(u + s * v, y, d);
      face(out, 'trim', [p(3, top - 0.12, 0.22), p(0, peak + 0.12, 0.22), p(0, peak + 0.12, -0.3), p(3, top - 0.12, -0.3)], UP, WORN);
      face(out, 'trim', [p(3, top - 0.34, 0.22), p(3, top - 0.12, 0.22), p(0, peak + 0.12, 0.22), p(0, peak - 0.14, 0.22)], out3(F), PALE);
      face(out, 'trim', [p(3, top - 0.34, 0), p(3, top - 0.34, 0.22), p(0, peak - 0.14, 0.22), p(0, peak - 0.14, 0)], DOWN, SHADE);
      if (detail > 2) {
        for (const v of [half + 0.12]) stud(out, 'trim', F, u + s * v - 0.09, u + s * v + 0.09, 0, 1.6, 0.14, 0.26, PALE, { top: true });
        stud(out, 'trim', F, u + s * (half + 0.12) - 0.16, u + s * (half + 0.12) + 0.16, 1.55, 1.78, 0.1, 0.32, PALE, { bottom: true });
      }
    }
  });
  const mx = x0 + 3;
  if (detail > 1) {
    // Corner buttresses set diagonally, paving, ceiling.
    for (const [cx, cz, t] of [[x0, z, -45], [x0, -z, -135]]) buttress(out, tangent([cx, cz], 0, t), 0, 0.7, [[FOOT, 0.8], [1.3, 0.8], [1.7, 0.6], [2.8, 0.6], [3.4, 0.05]], detail, { base: -0.3 });
    face(out, 'trim', [[x0, 0.02, -z], [x1, 0.02, -z], [x1, 0.02, z], [x0, 0.02, z]], UP, rgb('b7ab94'));
    face(out, 'trim', [[x0 + 0.5, 3.71, -z + 0.5], [x1, 3.71, -z + 0.5], [x1, 3.71, z - 0.5], [x0 + 0.5, 3.71, z - 0.5]], DOWN, SHADE);
    // The Norman doorway in the west wall of the Round.
    const D = facade([-10.38, -1.6], [0, 1]);
    pane(out, 'trim', D, arch(1.6, 1, 0, 1.9, 1, detail > 2 ? 6 : 3), 0.09, OAK);
    for (const k of range(detail > 2 ? 4 : 2)) {
      const e = 1.05 + k * 0.2;
      reveal(out, 'trim', D, arch(1.6, e + 0.14, 0, 1.9, e + 0.14, detail > 2 ? 6 : 3), arch(1.6, e, 0, 1.9, e, detail > 2 ? 6 : 3), 0.14 + k * 0.06, 0.14 + k * 0.06, k % 2 ? PALE : TRIM);
    }
  }
  // Crossing roofs.
  const y = detail > 1 ? 3.72 : wall;
  for (const s of [-1, 1]) face(out, 'roof', [[x0, y, s * 2.9], [x1 + 0.8, y, s * 2.9], [x1 + 0.8, peak, 0], [x0, peak, 0]], [0, 1, s], LEAD);
  for (const s of [-1, 1]) face(out, 'roof', [[mx + s * 2.9, y, -z], [mx + s * 2.9, y, z], [mx, peak, z], [mx, peak, -z]], [s, 1, 0], LEAD);
}
/** Stone benches between the buttresses on the south, the kerb round the church. */
function benches(out, detail) {
  if (detail < 3) return;
  for (const x of [17.95, 23.3, 28.5, 34]) {
    block(out, 'trim', x - 0.85, 11.1, x + 0.85, 11.6, 0.42, 0.55, PALE, { bottom: true });
    for (const s of [-1, 1]) block(out, 'trim', x + s * 0.6 - 0.1, 11.2, x + s * 0.6 + 0.1, 11.5, -0.4, 0.42, TRIM, { top: false });
  }
}

function build(out, detail) {
  ring(out, detail);
  drum(out, detail);
  chancelWalls(out, detail);
  gables(out, detail);
  roofs(out, detail);
  turret(out, detail);
  vestry(out, detail);
  southPorch(out, detail);
  westPorch(out, detail);
  benches(out, detail);
}
/** From far off: the Round with its crowned drum, the three gabled roofs, turret, vestry. */
function skyline(out) {
  lathe(out, 'stone', C, [[FOOT, 10.4, 10.4], [R.top, 10.6, 10.6]], 16, STONE, { capTop: false });
  lathe(out, 'roof', C, [[R.top, 10.6, 10.6], [R.roof, 5.65, 5.65]], 16, LEAD, { capTop: false });
  lathe(out, 'stone', C, [[R.roof - 0.4, 5.65, 5.65], [18.8, 5.8, 5.8]], 12, STONE, { capTop: false });
  lathe(out, 'roof', C, [[18.8, 5.8, 5.8], [18.8, 0, 0]], 12, LEAD);
  for (const k of range(6)) flat(out, 'glass', tangent(C, 5.68, 30 + k * 60), -0.5, 0.5, 13.8, 15.8, 0.16, GLASS);
  for (const a of [30, 0, -30, -60, -120, -150, 180]) flat(out, 'glass', tangent(C, 10.44, a), -0.6, 0.6, R.sill, 7.2, 0.16, GLASS);
  wallRun(out, 'stone', [[E.x0, 5.2], [E.x0, E.s], [E.x1, E.s], [E.x1, E.n], [E.x0, E.n], [E.x0, -5.2]], FOOT, E.eaves, STONE);
  quad4(out, 'stone', [E.x0, 9, -5.2], [E.x0, 9, 5.2], [E.x0, E.eaves, 5.2], [E.x0, E.eaves, -5.2], STONE);
  for (const [z0, z1, top] of SPANS) {
    const m = (z0 + z1) / 2;
    face(out, 'roof', [[E.x0, E.eaves, z1], [E.x1, E.eaves, z1], [E.x1, top, m], [E.x0, top, m]], [0, 1, 1], SLATE);
    face(out, 'roof', [[E.x0, E.eaves, z0], [E.x1, E.eaves, z0], [E.x1, top, m], [E.x0, top, m]], [0, 1, -1], SLATE);
    for (const [x, s] of [[E.x0, -1], [E.x1, 1]]) face(out, 'stone', [[x, E.eaves, z0], [x, E.eaves, z1], [x, top, m]], [s, 0, 0], STONE);
    flat(out, 'glass', EAST, E.s - m - 1.5, E.s - m + 1.5, 4.6, 9.4, 0.16, GLASS);
  }
  for (const x of BAYS) flat(out, 'glass', SOUTH, x - E.x0 - 1.6, x - E.x0 + 1.6, E.sill, 8.8, 0.16, GLASS);
  for (const x of PIERS) stud(out, 'stone', SOUTH, x - E.x0 - 0.52, x - E.x0 + 0.52, FOOT, 10.4, 0, 1.3, PALE);
  lathe(out, 'stone', TURRET, [[FOOT, 2.1, 2.1], [14.4, 2.1, 2.1], [15, 1.2, 1.2], [18.6, 1.25, 1.25], [23.6, 0, 0]], 8, WHITE);
  block(out, 'stone', VESTRY[0], VESTRY[1], VESTRY[2], VESTRY[3], FOOT, 14.2, FLINT, { topSlot: 'roof', topColor: LEAD });
  block(out, 'stone', 9.4, E.s, 14.7, 13.7, FOOT, 3.8, STONE);
  block(out, 'stone', -15.7, -3.1, -9.4, 3.1, FOOT, 3.4, TRIM, { top: false });
  hipRoof(out, 'roof', -15.7, -3.1, -9.4, 3.1, 3.4, 5.2, LEAD, { over: 0, thick: 0, gables: true, endSlot: 'stone', endColor: TRIM });
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'trim', 'glass'] });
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
