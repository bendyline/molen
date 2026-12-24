/**
 * Admiralty Arch, London: Aston Webb's triumphal gate and offices of 1910-12 between The Mall and Trafalgar Square. Two
 * concave quadrant fronts of Portland stone stand back to back, joined by three great arches with a tall attic and its Latin
 * inscription; giant columns and pilasters, an attic storey over the cornice, balustrades, end pavilions with pediments.
 *
 * Frame (footprint.json): +Z looks south-west down The Mall, -Z to Trafalgar Square, +X to Horse Guards. Y = 0 is the
 * roadway in the arches. Both fronts are arcs of circles fitted to the mapped plan. Heights: mapped building parts (17 and
 * 20 m) and photographs scaled to the plan. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  tower,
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
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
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
/** A round column with base and leafy capital under a square abacus. */
function column(out, [x, z], r, y, Y, detail, { sides, cap: c = r * 2.2, base = r * 0.9, color, tip = color, slot = 'trim', capTop = false } = {}) {
  const n = sides ?? pick(detail, 4, 5, 8, 14);
  if (detail < 2) return lathe(out, slot, [x, z], [[y, r, r], [Y, r, r]], n, color, { capTop });
  if (detail < 3) {
    lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [Y - c, r * 0.88, r * 0.88]], n, color, { capTop: false });
    return lathe(out, slot, [x, z], [[Y - c, r * 0.9, r * 0.9], [Y, r * 1.4, r * 1.4]], n, tip, { capTop });
  }
  lathe(out, slot, [x, z], [[y, r * 1.38, r * 1.38], [y + base * 0.45, r * 1.38, r * 1.38], [y + base * 0.6, r * 1.15, r * 1.15], [y + base * 0.85, r * 1.2, r * 1.2], [y + base, r, r], [y + (Y - y) * 0.4, r, r], [Y - c, r * 0.86, r * 0.86]], n, color, { capTop: false });
  lathe(out, slot, [x, z], [[Y - c, r * 0.98, r * 0.98], [Y - c * 0.92, r * 0.9, r * 0.9], [Y - c * 0.55, r * 1.15, r * 1.15], [Y - c * 0.5, r * 0.98, r * 0.98], [Y - c * 0.14, r * 1.36, r * 1.36]], n, tip, { capTop: false });
  const h = r * 1.3;
  block(out, slot, x - h, z - h, x + h, z + h, Y - c * 0.14, Y, tip, { bottom: true, top: capTop });
}
/** A balustrade along a path: rails and piers round dark gaps with balusters in them. */
function balustrade(out, path, y, h, detail, { closed = false, color, dark, thick = 0.4, slot = 'trim', step = 0.45, every = 9 } = {}) {
  sweep(out, slot, path, [[0, y], [0, y + h], [-thick, y + h], [-thick, y]], color, { closed });
  if (detail < 2) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length < 0.9) continue;
    const bays = Math.max(1, Math.round(F.length / (step * every + 0.5)));
    for (const b of range(bays)) {
      const a0 = (F.length * b) / bays + 0.25,
        a1 = (F.length * (b + 1)) / bays - 0.25;
      if (a1 - a0 < 0.4) continue;
      flat(out, slot, F, a0, a1, y + h * 0.2, y + h * 0.8, 0.05, dark);
      if (detail < 3) continue;
      const m = Math.max(1, Math.round((a1 - a0) / step));
      for (const k of range(m)) {
        const u = a0 + ((a1 - a0) * (k + 0.5)) / m;
        pane(out, slot, F, [[u - step * 0.18, y + h * 0.2], [u - step * 0.3, y + h * 0.42], [u - step * 0.14, y + h * 0.8], [u + step * 0.14, y + h * 0.8], [u + step * 0.3, y + h * 0.42], [u + step * 0.18, y + h * 0.2]], 0.1, color);
      }
    }
  }
}
/** Brackets under a cornice, along one wall. */
function brackets(out, F, y, h, d0, d1, step, width, color, slot = 'trim') {
  const n = Math.max(1, Math.round(F.length / step));
  for (const k of range(n)) {
    const u = ((k + 0.5) * F.length) / n;
    stud(out, slot, F, u - width / 2, u + width / 2, y - h, y, d0, d1, color, { bottom: true, top: false });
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
/** A pediment on a wall line: tympanum, raking cornice, and a gable roof running back `deep` meters. */
function pediment(out, F, u, half, y, rise, d, deep, detail, { stone, color, roof, roofSlot = 'roof', slot = 'trim', wallSlot = 'stone', t = rise * 0.2, set = 0.45 }) {
  const P = F.P,
    slope = rise / half;
  const [L, R, A] = [[u - half, y], [u + half, y], [u, y + rise]];
  for (const s of [-1, 1])
    face(out, roofSlot, [P(u + s * half, y, d), P(...A, d), P(...A, -deep), P(u + s * half, y, -deep)], UP, roof);
  if (detail < 2) return tri(out, wallSlot, P(...L, d), P(...R, d), P(...A, d), detail ? color : stone);
  tri(out, wallSlot, P(...L, d - set), P(...R, d - set), P(...A, d - set), stone);
  for (const s of [-1, 1]) {
    face(out, slot, [P(u + s * half, y, d), P(...A, d), P(u, y + rise - t, d), P(u + s * (half - t / slope), y, d)], out3(F), color);
    face(out, slot, [P(u + s * (half - t / slope), y, d - set), P(u + s * (half - t / slope), y, d), P(u, y + rise - t, d), P(u, y + rise - t, d - set)], DOWN, color);
  }
  face(out, slot, [P(...L, d - set), P(...L, d), P(...R, d), P(...R, d - set)], UP, color);
}
/**
 * Stone courses as dark joints on a wall: long bed joints and staggered upright ones. `gaps` are openings
 * [u, half, low, spring] (round heads) the lines stop at.
 */
function courses(out, F, a, b, y, Y, detail, { slot = 'stone', color, h = 0.6, w = 1.9, t = 0.09, d = 0.03, gaps = [], seed = 0 } = {}) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((Y - y) / (detail > 2 ? h : h * 2.4)));
  const runs = (v) => {
    let free = [[a, b]];
    for (const [u, half, low, spring] of gaps) {
      if (v < low || v > spring + half) continue;
      const e = (v < spring ? half : Math.sqrt(half * half - (v - spring) * (v - spring))) + 0.02;
      free = free.flatMap(([p, q]) => [[p, Math.min(q, u - e)], [Math.max(p, u + e), q]]).filter(([p, q]) => q - p > 0.15);
    }
    return free;
  };
  for (const i of range(n)) {
    const v = y + ((Y - y) * i) / n,
      top = v + (Y - y) / n;
    if (i) for (const [p, q] of runs(v)) flat(out, slot, F, p, q, v - t / 2, v + t / 2, d, color);
    if (detail < 3) continue;
    const m = Math.floor((b - a) / w);
    for (const k of range(m)) {
      const u = a + ((k + 0.5 + (((i * 7 + k * 5 + seed) % 11) / 11 - 0.5) * 0.8) * (b - a)) / m;
      const clear = (at) => runs(at).some(([p, q]) => u > p + 0.1 && u < q - 0.1);
      if (clear(v + 0.02) && clear(top - 0.02)) flat(out, slot, F, u - t / 2, u + t / 2, v, top, d, color);
    }
  }
}
/** A ring of wedge blocks standing `d` proud round an arch of radius r, out to R. */
function wedges(out, F, u, spring, r, R, detail, { color, slot = 'stone', d = 0.22, n = pick(detail, 3, 3, 5, 13), step = 0.05 } = {}) {
  if (detail < 2) return;
  const at = (rad, a) => [u - rad * Math.cos(a), spring + rad * Math.sin(a)];
  for (const i of range(n)) {
    const g = detail > 2 ? 0.07 : 0,
      a = ((i + g) * Math.PI) / n,
      b = ((i + 1 - g) * Math.PI) / n,
      e = d + (detail > 2 && i % 2 ? step : 0);
    const [p, q, s, t] = [at(r, a), at(R, a), at(R, b), at(r, b)];
    quad4(out, slot, F.P(...p, e), F.P(...t, e), F.P(...s, e), F.P(...q, e), color);
    if (detail < 3) continue;
    quad4(out, slot, F.P(...q, 0), F.P(...q, e), F.P(...s, e), F.P(...s, 0), color);
    quad4(out, slot, F.P(...p, 0), F.P(...p, e), F.P(...q, e), F.P(...q, 0), color);
    quad4(out, slot, F.P(...s, 0), F.P(...s, e), F.P(...t, e), F.P(...t, 0), color);
  }
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.84 },
  lead: { slot: 'roof', graph: 'metal_painted', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32 },
};
const STONE = rgb('ddd8cb'),
  TRIM = rgb('e3ded1'),
  WORN = rgb('c4beb0'),
  SOOT = rgb('9c978b'),
  JOINT = rgb('a8a296'),
  VAULT = rgb('8f8a7f'),
  LETTER = rgb('4c4a45');
const LEAD = rgb('8b9094'),
  GLASS = rgb('4a5359'),
  DARK = rgb('2b2d2f'),
  IRON = rgb('24282a'),
  GOLD = rgb('c39a3c'),
  WHITE = rgb('e9e8e3');

const FOOT = -3.4;
const H = { plinth: 1.6, entab: 10.7, cornice: 12.75, string: 15.1, roof: 15.35, rail: 16.8, attic: 20.6 };
/** The two concave fronts as arcs: The Mall and Trafalgar Square. */
const MALL = (x) => [x, 30.2 - Math.sqrt(25.1 * 25.1 - x * x)];
const SQUARE = (x) => [x, -30.1 + Math.sqrt(25.9 * 25.9 - (x + 4.4) * (x + 4.4))];
const around = ([cx, cz], r, a, b, n) =>
  range(n + 1).map((i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [cx + r * Math.sin(t), cz + r * Math.cos(t)];
  });
// Joints between bays, left to right as each front is seen from outside.
const southWest = around([0, 30.2], 25.1, 180 + 77.2, 180 + 37.6, 6); // up to x = -15.3
const southEast = around([0, 30.2], 25.1, 180 - 37.6, 180 - 77.2, 6);
const MIDDLE = [-10.75, -3.72, 3.72, 10.75].map(MALL);
const southBays = [...southWest, ...MIDDLE, ...southEast];
const northEast = around([-4.4, -30.1], 25.9, 80.8, 45.9, 6);
const northWest = around([-4.4, -30.1], 25.9, -25.1, -61.7, 6);
const NORTH = [10.2, 3.6, -3.7, -10.5].map(SQUARE);
const northBays = [...northEast, ...NORTH, ...northWest];
/** Whole plan, counterclockwise from above. */
const WEST = [[-28.7, -17.9], [-47.5, 3.1], [-30.6, 21.5], [-30.3, 24.2]];
const EAST = [[30.8, 24.7], [48.2, -19.1], [46.4, -23.9], [26.9, -30.9]];
const PLAN = [...WEST, ...southBays, ...EAST, ...northBays];
/** The two halves between the arches. */
const LEFT = [...northBays.slice(10), ...WEST, ...southBays.slice(0, 8)];
const RIGHT = [...southBays.slice(10), ...EAST, ...northBays.slice(0, 8)];
const WELLS = [
  [[21.6, 1.9], [22.2, 4.2], [24.2, 5], [26.4, 4.3], [27.4, 3.2], [28, 1.2]],
  [[26.9, -13.4], [31.8, -11.6], [33.6, -12], [34, -13.8], [33.4, -15.9], [31.4, -17.2], [29.2, -17.2], [27.8, -16.2]],
];
const ENTABLATURE = [[0.12, H.entab], [0.12, 11.3], [0.22, 11.35], [0.22, 11.45], [0.1, 11.5], [0.1, 12.05], [0.45, 12.2], [0.9, 12.3], [0.9, 12.55], [1, 12.68], [0, 12.8]];
const TOPS = [[0, 19.4], [0.18, 19.5], [0.18, 19.65], [0.6, 19.85], [0.6, 20.1], [0.1, 20.2], [0.1, 20.6]];

const faces = (joints) => range(joints.length - 1).map((i) => wallFace(joints[i], joints[i + 1]));
/** The three vaulted ways and the wall bays they open in. */
const ARCHES = [[7, 9], [8, 8], [9, 7]]; // facet numbers on The Mall and on Trafalgar Square
const HALF = 2.72,
  SPRING = 6.45;
function ways(out, detail) {
  const [S, N] = [faces(southBays), faces(northBays)];
  const steps = pick(detail, 1, 2, 4, 8);
  for (const [s, n] of ARCHES) {
    const [F, G] = [S[s], N[n]],
      hole = (E) => arch(E.length / 2, HALF, FOOT, SPRING, HALF, steps);
    for (const E of [F, G]) {
      pierced(out, 'stone', E, 0, E.length, FOOT, H.entab, hole(E), 0, STONE);
      if (detail > 1) {
        const o = arch(E.length / 2, HALF + 0.25, FOOT, SPRING, HALF + 0.25, steps);
        if (detail > 2) wedges(out, E, E.length / 2, SPRING, HALF, HALF + 1.15, detail, { color: TRIM, slot: 'trim', n: 15, d: 0.12, step: 0.1 });
        else reveal(out, 'trim', E, arch(E.length / 2, HALF + 1, FOOT, SPRING, HALF + 1, steps), hole(E), 0.12, 0.12, TRIM);
        for (const k of [-1, 1])
          for (const i of range(detail > 2 ? 9 : 4)) {
            const w = detail > 2 ? 0.7 : 1.58;
            const a = E.length / 2 + k * HALF,
              b = E.length / 2 + k * (HALF + 0.42);
            stud(out, 'stone', E, Math.min(a, b), Math.max(a, b), 0.05 + i * w, i * w + w * 0.84, 0, 0.12, WORN, { bottom: detail > 2 });
          }
        // Keystone with its mask or crown.
        const u = E.length / 2;
        stud(out, 'trim', E, u - 0.42, u + 0.42, SPRING + HALF - 0.1, H.entab, 0, 0.5, TRIM, { bottom: true });
        if (detail > 2) lathe(out, 'trim', [E.P(u, 0, 0.5)[0], E.P(u, 0, 0.5)[2]], [[9.35, 0.12, 0.12], [9.6, 0.34, 0.34], [10.1, 0.36, 0.36], [10.5, 0.1, 0.1]], 6, WORN);
      }
    }
    const [A, B] = [hole(F).map(([u, y]) => F.P(u, y, 0)), hole(G).map(([u, y]) => G.P(u, y, 0)).reverse()];
    const c = [(F.P(F.length / 2, 0, 0)[0] + G.P(G.length / 2, 0, 0)[0]) / 2, 5, 0];
    range(A.length - 1).forEach((i) => {
      const m = [(A[i][0] + A[i + 1][0] + B[i][0] + B[i + 1][0]) / 4, (A[i][1] + A[i + 1][1]) / 2];
      face(out, 'stone', [A[i], A[i + 1], B[i + 1], B[i]], [c[0] - m[0], m[1] > SPRING ? -1 : 0, 0], i === 0 || i === A.length - 2 ? SOOT : VAULT);
    });
  }
  if (detail < 2) return;
  // The iron gates of the middle arch, shut, with the royal arms.
  const F = S[8],
    u = F.length / 2,
    d = -1.6,
    top = (v) => SPRING + Math.sqrt(Math.max(0.01, HALF * HALF - v * v)) - 0.15;
  const n = detail > 2 ? 26 : 12,
    w = detail > 2 ? 0.045 : 0.07;
  for (const k of range(n + 1)) {
    const v = -2.6 + (5.2 * k) / n;
    for (const E of [F, null]) {
      const Y = k % 2 ? top(v) : 5.9;
      if (E) flat(out, 'trim', E, u + v - w, u + v + w, 0.12, Y, d, IRON);
      else face(out, 'trim', [F.P(u + v - w, 0.12, d), F.P(u + v + w, 0.12, d), F.P(u + v + w, Y, d), F.P(u + v - w, Y, d)], [0, 0, -1], IRON);
    }
  }
  for (const y of [0.3, 1.9, 5.6, 6.3]) stud(out, 'trim', F, u - 2.6, u + 2.6, y, y + 0.14, d - 0.05, d + 0.05, IRON, { bottom: true });
  for (const s of [-1, 1]) for (const e of [0.12, 2.45]) stud(out, 'trim', F, u + s * e - 0.09, u + s * e + 0.09, 0, 6.6, d - 0.08, d + 0.08, IRON);
  for (const [r, y, h, c] of [[0.75, 7.5, 0.95, IRON], [0.5, 7.5, 0.62, GOLD]]) pane(out, 'trim', F, ring(u, y, r, h, detail > 2 ? 12 : 6), d + (c === GOLD ? 0.16 : 0.1), c);
}
/** Walls, entablature, attic storey and roofs all round. */
function body(out, detail) {
  for (const half of [LEFT, RIGHT]) wallRun(out, 'stone', half, FOOT, H.entab, STONE);
  wallRun(out, 'stone', [...PLAN, PLAN[0]], H.entab, H.roof, STONE);
  sweep(out, 'trim', PLAN, detail > 2 ? ENTABLATURE : detail > 1 ? [[0.12, H.entab], [0.12, 12.1], [0.95, 12.35], [0.95, 12.68], [0, 12.8]] : [[0.1, H.entab], [0.9, 12.4], [0.9, 12.7], [0, 12.8]], TRIM);
  cap(out, 'lead', PLAN, H.roof, LEAD, { holes: WELLS });
  for (const w of WELLS) {
    const r = [...w].reverse();
    wallRun(out, 'stone', [...w, w[0]].reverse(), 5, H.roof, WHITE);
    cap(out, 'lead', r, 5, LEAD);
  }
  if (detail > 1) {
    for (const half of [LEFT, RIGHT]) sweep(out, 'trim', half, [[0.28, FOOT], [0.28, H.plinth - 0.15], [0.12, H.plinth], [0, H.plinth + 0.05]], WORN, { closed: false });
    sweep(out, 'trim', PLAN, detail > 2 ? [[0, 14.9], [0.18, 15], [0.35, 15.15], [0.35, 15.3], [0, 15.4]] : [[0, 14.9], [0.35, 15.1], [0.35, 15.3], [0, 15.4]], TRIM);
  }
  // Plain parapets on the outer sides, balustrades on the two fronts.
  const lip = [[0, H.roof], [0, H.rail - 0.25], [0.12, H.rail - 0.2], [0.12, H.rail], [-0.45, H.rail], [-0.45, H.roof - 0.1]];
  for (const p of [WEST, EAST]) sweep(out, 'stone', p, detail > 1 ? lip : [lip[0], [0, H.rail], [-0.45, H.rail], lip[5]], TRIM, { closed: false });
  for (const p of [southBays.slice(0, 7), southBays.slice(7, 11), southBays.slice(11), northBays.slice(0, 7), northBays.slice(7, 11), northBays.slice(11)])
    balustrade(out, p, H.roof, H.rail - H.roof, detail, { color: TRIM, dark: SOOT, thick: 0.45, step: 0.42, every: 5 });
}
/** Columns stand at the bays of the arches, pilasters between the windows of the wings. */
function orders(out, detail) {
  if (detail < 1) return;
  for (const [joints, c] of [[southBays, [0, 30.2]], [northBays, [-4.4, -30.1]]]) {
    joints.forEach((p, i) => {
      const l = Math.hypot(c[0] - p[0], c[1] - p[1]),
        n = [(c[0] - p[0]) / l, (c[1] - p[1]) / l],
        t = [-n[1], n[0]];
      if (i > 5 && i < 12) {
        const q = [p[0] + n[0] * 0.42, p[1] + n[1] * 0.42];
        column(out, q, 0.52, 1.75, H.entab, detail, { color: TRIM, tip: STONE, cap: 1.15 });
        const at = (a, b) => [q[0] + t[0] * a + n[0] * b, q[1] + t[1] * a + n[1] * b];
        if (detail > 1) extrude(out, 'trim', [at(-0.75, -0.6), at(-0.75, 0.75), at(0.75, 0.75), at(0.75, -0.6)], FOOT, 1.75, WORN, { topSlot: 'trim' });
      } else if (i > 0 && i < joints.length - 1) {
        const F = facade([p[0], p[1]], i < 6 ? [t[0] * (t[0] * (joints[i + 1][0] - p[0]) + t[1] * (joints[i + 1][1] - p[1]) > 0 ? 1 : -1), t[1] * (t[0] * (joints[i + 1][0] - p[0]) + t[1] * (joints[i + 1][1] - p[1]) > 0 ? 1 : -1)] : [t[0] * (t[0] * (p[0] - joints[i - 1][0]) + t[1] * (p[1] - joints[i - 1][1]) > 0 ? 1 : -1), t[1] * (t[0] * (p[0] - joints[i - 1][0]) + t[1] * (p[1] - joints[i - 1][1]) > 0 ? 1 : -1)]);
        pilaster(out, F, 0, 0.42, H.plinth, H.entab, 0.34, detail, { color: TRIM, cap: 1.1, base: 0.55, deep: -0.1 });
      }
    });
  }
}
/** The entablature steps forward over the columns of the middle. */
function forward(out, detail) {
  if (detail < 1) return;
  for (const joints of [southBays, northBays]) {
    const p = joints.slice(6, 12),
      band = (d, y, Y, color) => extrude(out, 'trim', [...offset(p, d, false), ...[...p].reverse()], y, Y, color, { capBottom: true, topSlot: 'trim' });
    band(0.98, H.entab, 11.4, TRIM);
    band(0.92, 11.4, 12.2, TRIM);
    band(1.45, 12.2, 12.7, TRIM);
    if (detail > 2) for (const F of faces(offset(p, 0.92, false))) brackets(out, F, 12.2, 0.2, 0, 0.4, 0.62, 0.3, TRIM);
  }
}
/** Windows of the two fronts. The wing west of the arches has two tall floors, the one east of them three. */
function openings(out, detail) {
  const o = { color: TRIM, glass: GLASS, bar: WHITE, shadow: SOOT, frame: 0.2, depth: 0.14 };
  const attic = (F, us) => us.forEach((u) => win(out, F, u, 12.95, 1.3, 1.6, detail, { ...o, bars: [1, 1], sill: false }));
  for (const [joints, west] of [[southBays, 1], [northBays, 0]])
    faces(joints).forEach((F, i) => {
      const m = F.length / 2;
      if (i > 6 && i < 10) {
        if (detail) attic(F, [m - 2.35, m, m + 2.35]);
        if (detail > 1) for (const y of detail > 2 ? [13.2, 13.65, 14.1, 14.55] : [13.7]) for (const u of [0.35, m - 1.17, m + 1.17, 2 * m - 0.35]) flat(out, 'stone', F, u - 0.25, u + 0.25, y, y + 0.08, 0.05, JOINT);
        return;
      }
      if (detail || i % 2) attic(F, [m]);
      if (i === 6 || i === 10) {
        win(out, F, m, 8.2, 1.35, 1.6, detail, { ...o, bars: [1, 1] });
        win(out, F, m, 4.9, 1.35, 2.15, detail, { ...o, bars: [1, 2], head: 'bow', hood: detail > 2 ? 'bow' : 'none' });
        if (detail < 2) return flat(out, 'glass', F, m - 1, m + 1, 0, 2.6, 0.12, DARK);
        const A = arch(m, 1.12, 0, 1.75, 1.12, detail > 2 ? 5 : 2),
          O = arch(m, 1.72, 0, 1.75, 1.72, detail > 2 ? 5 : 2);
        pane(out, 'glass', F, A, 0.05 + 0.24, DARK);
        reveal(out, 'trim', F, O, A, 0.4, 0.4, TRIM);
        reveal(out, 'trim', F, O, O, 0, 0.4, TRIM);
        if (detail > 2) {
          wedges(out, F, m, 1.75, 1.15, 1.72, detail, { color: WORN, slot: 'trim', n: 9, d: 0.46, step: 0.04 });
          courses(out, F, 0.55, F.length - 0.55, 3.6, 10.5, detail, { slot: 'stone', color: JOINT, h: 0.62, w: 9, gaps: [[m, 0.95, 4.6, 7.3], [m, 0.95, 8, 9.9]] });
        }
        return;
      }
      const tall = west ? i < 6 : i > 10;
      for (const [y, h, w, head] of tall ? [[2, 3.3, 1.35, 'bow'], [6.6, 3.2, 1.35, 'flat']] : [[2.1, 2.1, 1.25, 'flat'], [5.2, 2.2, 1.25, 'bow'], [8.3, 1.5, 1.25, 'flat']])
        win(out, F, m, y, w, h, detail, { ...o, head, bars: [1, Math.round(h / 0.75)], hood: detail > 2 && head === 'bow' ? 'bow' : 'none' });
    });
  // Outer sides: regular rows.
  for (const [p, q, from, to] of [[WEST[0], WEST[1], 1.5, 27], [WEST[1], WEST[2], 1.5, 23.5], [EAST[0], EAST[1], 1.5, 45.6], [EAST[2], EAST[3], 1.5, 19.2]]) {
    const F = wallFace(p, q),
      n = Math.round((to - from) / 3.3);
    for (const k of range(n)) {
      const u = from + ((k + 0.5) * (to - from)) / n;
      if (detail < 2 && k % 2) continue;
      for (const [y, h] of detail < 2 ? [[2.3, 7.4], [13, 1.6]] : [[2.3, 2], [5.3, 2.2], [8.4, 1.5], [12.95, 1.6]]) win(out, F, u, y, 1.25, h, detail, { ...o, bars: [1, 2] });
    }
  }
}
/** Seven-stroke Roman capitals, as line segments in a unit square, for the inscription. */
const GLYPH = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.38, 0.78, 0.38]],
  C: [[1, 0.85, 0.5, 1], [0.5, 1, 0, 0.65], [0, 0.65, 0, 0.35], [0, 0.35, 0.5, 0], [0.5, 0, 1, 0.15]],
  D: [[0, 0, 0, 1], [0, 1, 0.6, 1], [0.6, 1, 1, 0.6], [1, 0.6, 1, 0.4], [1, 0.4, 0.6, 0], [0.6, 0, 0, 0]],
  E: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.52, 0.7, 0.52], [0, 0, 0.9, 0]],
  G: [[1, 0.85, 0.5, 1], [0.5, 1, 0, 0.65], [0, 0.65, 0, 0.35], [0, 0.35, 0.5, 0], [0.5, 0, 1, 0.1], [1, 0.1, 1, 0.45]],
  I: [[0.5, 0, 0.5, 1]],
  M: [[0, 0, 0.1, 1], [0.1, 1, 0.5, 0.2], [0.5, 0.2, 0.9, 1], [0.9, 1, 1, 0]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
  O: [[0.5, 1, 0, 0.65], [0, 0.65, 0, 0.35], [0, 0.35, 0.5, 0], [0.5, 0, 1, 0.35], [1, 0.35, 1, 0.65], [1, 0.65, 0.5, 1]],
  P: [[0, 0, 0, 1], [0, 1, 0.9, 0.95], [0.9, 0.95, 0.9, 0.5], [0.9, 0.5, 0, 0.45]],
  R: [[0, 0, 0, 1], [0, 1, 0.9, 0.95], [0.9, 0.95, 0.9, 0.55], [0.9, 0.55, 0, 0.48], [0.4, 0.5, 1, 0]],
  S: [[0.95, 0.9, 0.4, 1], [0.4, 1, 0.05, 0.75], [0.05, 0.75, 0.95, 0.28], [0.95, 0.28, 0.6, 0], [0.6, 0, 0, 0.1]],
  T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]],
  V: [[0, 1, 0.5, 0], [0.5, 0, 1, 1]],
  W: [[0, 1, 0.25, 0], [0.25, 0, 0.5, 0.9], [0.5, 0.9, 0.75, 0], [0.75, 0, 1, 1]],
  X: [[0, 0, 1, 1], [0, 1, 1, 0]],
  ':': [[0.4, 0.2, 0.6, 0.2], [0.4, 0.7, 0.6, 0.7]],
};
const WIDTH = { I: 0.3, ':': 0.35, M: 1.1, W: 1.15, E: 0.62, S: 0.62, ' ': 0.4 };
/** One line of capitals centered along a run of wall faces. */
function inscribe(out, F, text, y, h, detail) {
  const total = F.reduce((s, f) => s + f.length, 0);
  const adv = [...text].map((c) => (WIDTH[c] ?? 0.8) * h * 0.86 + 0.22 * h);
  let s = (total - adv.reduce((a, b) => a + b, 0)) / 2;
  const spot = (at, v) => {
    let r = at;
    for (const [i, f] of F.entries()) {
      if (r <= f.length || i === F.length - 1) return f.P(r, v, 0.07);
      r -= f.length;
    }
  };
  if (detail < 3) {
    let r = 0;
    for (const f of F) {
      const [a, b] = [Math.max(0, s - r), Math.min(f.length, total - s - r)];
      if (b > a) flat(out, 'trim', f, a, b, y + h * 0.3, y + h * 0.7, 0.06, SOOT);
      r += f.length;
    }
    return;
  }
  [...text].forEach((c, i) => {
    const w = (WIDTH[c] ?? 0.8) * h * 0.86;
    for (const [x0, y0, x1, y1] of GLYPH[c] ?? []) {
      const [a, b] = [[s + x0 * w, y + y0 * h], [s + x1 * w, y + y1 * h]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        [nx, ny] = [(-(b[1] - a[1]) / l) * 0.045, ((b[0] - a[0]) / l) * 0.045];
      const q = [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]].map(([u, v]) => spot(u, v));
      const g = F[0].P(0, 0, 1),
        k = F[0].P(0, 0, 0);
      face(out, 'trim', q, [g[0] - k[0], 0, g[2] - k[2]], LETTER);
    }
    s += adv[i];
  });
}
/** The tall attic over the arches with its pylons, the higher blocks beside it, flagstaff. */
function crown(out, detail) {
  const n = pick(detail, 1, 3, 6, 8);
  const front = around([0, 30.2], 26.6, 180 + 25, 180 - 25, n),
    back = around([-4.4, -30.1], 27.4, 32.8, -13.2, n);
  const mass = [...front, ...back];
  wallRun(out, 'stone', [...mass, mass[0]], H.roof, 19.5, STONE);
  sweep(out, 'trim', mass, detail > 1 ? TOPS : [[0, 19.4], [0.6, 19.9], [0.1, 20.6]], detail > 1 ? TRIM : WORN);
  cap(out, 'lead', mass, 20.5, LEAD);
  if (detail > 1)
    for (const p of [front, back]) {
      const F = faces(p);
      inscribe(out, F, ':ANNO:DECIMO:EDWARDI:SEPTIMI:REGIS:', 18.15, 0.6, detail);
      inscribe(out, F, ':VICTORIAE:REGINAE:CIVES:GRATISSIMI:MDCCCCX:', 17.2, 0.6, detail);
    }
  // Four pylons with oval cartouches.
  for (const [joints, k] of [[southBays, 6], [southBays, 10], [northBays, 6], [northBays, 10]]) {
    const F = wallFace(joints[k], joints[k + 1]),
      L = F.length,
      at = (u, d) => [F.P(u, 0, d)[0], F.P(u, 0, d)[2]];
    const r = [at(-0.15, -3.4), at(-0.15, 0.15), at(L + 0.15, 0.15), at(L + 0.15, -3.4)];
    wallRun(out, 'stone', [...r, r[0]], H.roof, 19.5, STONE);
    sweep(out, 'trim', r, detail > 1 ? TOPS : [[0, 19.4], [0.6, 19.9], [0.1, 20.6]], TRIM);
    const s = offset(r, -0.45, true);
    extrude(out, 'trim', s, 20.5, 21.25, WORN, { topSlot: 'lead', topColor: WORN });
    cap(out, 'lead', r, 20.55, WORN);
    if (detail < 2) continue;
    const m = L / 2;
    pane(out, 'trim', F, ring(m, 17.4, 0.92, 1.35, detail > 2 ? 16 : 8), 0.36, WORN);
    if (detail > 2) {
      reveal(out, 'trim', F, ring(m, 17.4, 0.92, 1.35, 16), ring(m, 17.4, 0.92, 1.35, 16), 0.15, 0.36, WORN);
      pane(out, 'trim', F, ring(m, 17.4, 0.68, 1.05, 16), 0.42, TRIM);
      pane(out, 'trim', F, ring(m, 17.5, 0.4, 0.55, 8), 0.5, WORN);
      courses(out, F, 0, L, 15.6, 19.3, detail, { slot: 'stone', color: JOINT, d: 0.2, h: 0.62, w: 9, gaps: [[m, 1, 15, 18.4]] });
      for (const e of [0.25, L - 0.25]) stud(out, 'trim', F, e - 0.45, e + 0.45, 15.5, 19.4, 0.15, 0.3, TRIM, { top: false });
    }
  }
  const [W, E] = [
    [[-15.2, -7.2], [-16.5, -3], [-15.5, 1], [-20, 4.5], [-17.5, 9], [-15, 10.4], [-11, 7.6], [-11, -4.7]],
    [[11, 7.8], [15.1, 10.4], [19, 6], [18.5, 2], [27.5, 0.6], [31.5, -10.8], [26.5, -12.6], [22.5, -11.3], [20.7, -6.8], [14.2, -11.4], [10.3, -8.6]],
  ];
  for (const r of [W, E]) {
    extrude(out, 'stone', r, H.roof, 19.3, STONE, { topSlot: 'lead', topColor: LEAD });
    if (detail > 1) sweep(out, 'trim', r, [[0, 18.9], [0.2, 19.05], [0.2, 19.35], [-0.3, 19.35]], TRIM);
  }
  // Chimneys and low roofs of the wings.
  for (const [x, z, a, b] of [[-26.5, 13.5, 0.8, 1.4], [-33, 5, 1.5, 0.8], [-27, -10, 0.9, 1.4], [27.4, 13, 0.8, 1.5], [37.6, -2, 0.8, 1.8], [24.4, -22, 0.8, 1.4], [38, -20, 1.6, 0.8]]) {
    block(out, 'trim', x - a, z - b, x + a, z + b, H.roof, 18.2, TRIM);
    if (detail > 1) block(out, 'trim', x - a - 0.15, z - b - 0.15, x + a + 0.15, z + b + 0.15, 17.6, 17.9, WORN, { bottom: true });
  }
  if (detail > 0) for (const [x0, z0, x1, z1] of [[-39, -3.5, -22.5, 4], [-31, 7.5, -24.6, 17.5], [27.4, 7, 32, 16.6], [35.4, -17.8, 41, -5], [24.6, -26, 40, -19.4]]) hipRoof(out, 'lead', x0, z0, x1, z1, H.roof, 17.2, LEAD, { over: 0, thick: 0 });
  lathe(out, 'trim', [0, 0.4], detail > 1 ? [[20.4, 0.5, 0.5], [21, 0.5, 0.5], [21, 0.2, 0.2], [27.5, 0.16, 0.16], [33.6, 0.09, 0.09]] : [[20.4, 0.22, 0.22], [33.6, 0.12, 0.12]], pick(detail, 3, 3, 5, 8), WHITE);
  if (detail > 2) {
    lathe(out, 'trim', [0, 0.4], [[33.5, 0.05, 0.05], [33.65, 0.2, 0.2], [33.85, 0, 0]], 6, GOLD);
    for (const [x, z] of [[-4, -2], [4, -2.6], [-4, 3], [4, 3]]) beam(out, 'trim', [0, 26.4, 0.4], [x, 20.5, z], 0.06, 0.06, WORN);
  }
}
/** End pavilions: niche with a seated figure, pediment, upper block. */
function pavilion(out, p, q, detail, { upper = true, niche = true, deep = 5.6 } = {}) {
  const F = wallFace(p, q),
    L = F.length,
    m = L / 2;
  pediment(out, F, m, m + 0.75, H.cornice, 1.75, 1, 0.1, detail, { stone: STONE, color: TRIM, roof: WORN, roofSlot: 'trim', set: 0.8, t: 0.4 });
  if (upper) {
    const at = (u, d) => [F.P(u, 0, d)[0], F.P(u, 0, d)[2]],
      r = [at(0, -deep), at(0, 0.1), at(L, 0.1), at(L, -deep)];
    wallRun(out, 'stone', [...r, r[0]], H.roof - 0.4, 19, STONE);
    sweep(out, 'trim', r, detail > 1 ? [[0, 15.3], [0.35, 15.55], [0.6, 15.6], [0.6, 15.85], [0, 16]] : [[0, 15.3], [0.6, 15.6], [0.6, 15.85], [0, 16]], TRIM);
    sweep(out, 'trim', r, [[0, 18.3], [0.3, 18.5], [0.3, 18.75], [0, 18.85], [0, 19.1]], TRIM);
    const s = offset(r, -0.5, true);
    extrude(out, 'trim', s, 19, 19.7, WORN, { topSlot: 'lead', topColor: WORN });
    cap(out, 'lead', r, 19.05, WORN);
    if (detail > 1) {
      pane(out, 'trim', F, ring(m, 17.1, 0.7, 0.8, detail > 2 ? 12 : 6), 0.28, WORN);
      for (const e of [0.6, L - 0.6]) stud(out, 'trim', F, e - 0.5, e + 0.5, 16.1, 18.2, 0.1, 0.35, TRIM);
    }
  }
  if (detail < 2) return niche ? flat(out, 'glass', F, m - 0.95, m + 0.95, 3, 10, 0.12, SOOT) : undefined;
  if (detail > 2) courses(out, F, 0, L, 1.8, 10.5, detail, { slot: 'stone', color: JOINT, h: 0.6, w: 2.4, t: 0.12, gaps: niche ? [[m, 1.25, 0, 11]] : [[m, 0.95, 2, 10]] });
  if (!niche) {
    for (const [y, h] of [[2.3, 2], [5.3, 2.2], [8.4, 1.5]]) win(out, F, m, y, 1.3, h, detail, { color: TRIM, glass: GLASS, bar: WHITE, shadow: SOOT, frame: 0.22, depth: 0.16, bars: [1, 2], hood: detail > 2 && y > 5 && y < 6 ? 'gable' : 'none' });
    return;
  }
  flat(out, 'trim', F, m - 0.95, m + 0.95, 2.2, 10.1, 0.05, WORN);
  for (const s of [-1, 1]) stud(out, 'trim', F, m + s * 1.12 - 0.17, m + s * 1.12 + 0.17, 1.7, 10.4, 0, 0.22, TRIM);
  stud(out, 'trim', F, m - 1.3, m + 1.3, 10.1, 10.45, 0, 0.35, TRIM, { bottom: true });
  // Crowned cartouche.
  pane(out, 'trim', F, ring(m, 8.4, 0.75, 1.15, detail > 2 ? 12 : 6), 0.3, TRIM);
  if (detail > 2) {
    reveal(out, 'trim', F, ring(m, 8.4, 0.75, 1.15, 12), ring(m, 8.4, 0.75, 1.15, 12), 0.05, 0.3, TRIM);
    pane(out, 'trim', F, ring(m, 8.3, 0.45, 0.75, 10), 0.38, WORN);
  }
  // Seated figure on a segmental bracket: Navigation or Gunnery.
  const c = F.P(m, 0, 0.75),
    e = [c[0], c[2]];
  const at = (u, d) => [F.P(m + u, 0, d)[0], F.P(m + u, 0, d)[2]];
  extrude(out, 'trim', [at(-1.15, 0), at(-1.15, 1.35), at(1.15, 1.35), at(1.15, 0)], FOOT, 2.3, TRIM, { topSlot: 'trim' });
  extrude(out, 'trim', [at(-0.75, 0), at(-0.75, 1.15), at(0.75, 1.15), at(0.75, 0)], 2.3, 3.6, WORN, { topSlot: 'trim' });
  lathe(out, 'trim', e, [[3.4, 0.62, 0.62], [4.1, 0.5, 0.5], [4.9, 0.55, 0.55], [5.25, 0.2, 0.2], [5.4, 0.27, 0.27], [5.8, 0.24, 0.24], [5.95, 0, 0]], detail > 2 ? 9 : 5, TRIM);
  if (detail > 2)
    for (const s of [-1, 1]) {
      const [a, b, k] = [F.P(m + s * 0.5, 4.8, 0.75), F.P(m + s * 0.72, 4, 1.15), F.P(m + s * 0.35, 2.35, 1.25)];
      beam(out, 'trim', a, b, 0.24, 0.24, TRIM);
      beam(out, 'trim', F.P(m + s * 0.3, 3.7, 0.6), F.P(m + s * 0.38, 3.65, 1.25), 0.42, 0.42, TRIM);
      beam(out, 'trim', F.P(m + s * 0.38, 3.65, 1.2), k, 0.36, 0.36, TRIM);
    }
}
/** Low balustrades before the areas, the bow on the garden side, dentils. */
function details(out, detail) {
  if (detail > 0) {
    const bow = [[38.2, 6.3], [38.8, 6.2], [39.7, 5.9], [40.5, 5.3], [41.2, 4.1], [41.4, 2.6], [41.1, 1.6], [40.4, 0.6], [37.8, 1.6]];
    extrude(out, 'stone', bow, FOOT, 7, STONE, { topSlot: 'lead', topColor: LEAD });
  }
  if (detail < 2) return;
  for (const p of [southBays.slice(0, 7), southBays.slice(11)]) {
    const q = offset(p, 1.15, false);
    balustrade(out, q, 0.35, 0.95, detail, { color: TRIM, dark: SOOT, thick: 0.35, step: 0.42, every: 5 });
    sweep(out, 'trim', q, [[0.1, FOOT], [0.1, 0.35], [-0.5, 0.35]], WORN, { closed: false });
    cap(out, 'trim', [...offset(p, 0.75, false), ...[...p].reverse()], 0.2, SOOT);
  }
  if (detail < 3) return;
  for (const joints of [southBays, northBays]) for (const F of faces(joints)) brackets(out, F, 12.3, 0.2, 0.1, 0.72, 0.62, 0.3, TRIM);
}
function build(out, detail) {
  ways(out, detail);
  body(out, detail);
  orders(out, detail);
  forward(out, detail);
  openings(out, detail);
  crown(out, detail);
  pavilion(out, [-30.3, 24.2], southBays[0], detail);
  pavilion(out, southBays[southBays.length - 1], [30.8, 24.7], detail);
  pavilion(out, [26.9, -30.9], northBays[0], detail, { niche: false, upper: false });
  details(out, detail);
}
/** From far off: the two quadrants, the arches, the attic. */
function skyline(out) {
  const thin = (p) => p.filter((_, i) => i % 3 === 0 || i === p.length - 1);
  const S = [...southBays.slice(0, 7).filter((_, i) => i % 3 === 0), ...MIDDLE, ...southBays.slice(11).filter((_, i) => i % 3 === 0)],
    N = [...northBays.slice(0, 7).filter((_, i) => i % 3 === 0), ...NORTH, ...northBays.slice(11).filter((_, i) => i % 3 === 0)];
  const plan = [...WEST, ...S, ...EAST, ...N];
  const [Lh, Rh] = [[...N.slice(6), ...WEST, ...S.slice(0, 4)], [...S.slice(6), ...EAST, ...N.slice(0, 4)]];
  ways(out, 0);
  for (const h of [Lh, Rh]) wallRun(out, 'stone', h, FOOT, H.entab, STONE);
  sweep(out, 'trim', plan, [[0, H.entab], [0.7, 12.5], [0, 12.9]], TRIM);
  wallRun(out, 'stone', [...plan, plan[0]], 12.9, H.rail, STONE);
  cap(out, 'lead', plan, H.rail - 0.3, LEAD);
  const tower = [...around([0, 30.2], 25.3, 180 + 37, 180 - 37, 3), ...around([-4.4, -30.1], 26.1, 45, -25, 3)];
  extrude(out, 'stone', tower, H.rail - 0.4, 20.7, STONE, { topSlot: 'lead', topColor: LEAD });
  extrude(out, 'stone', [[18, 3], [27.5, 0.6], [31.5, -10.8], [22.5, -11.3], [17, -6]], H.rail - 0.4, 19.3, STONE, { topSlot: 'lead', topColor: LEAD });
  for (const r of [[-30.3, 18.8, -24.4, 24.2], [24.6, 19, 30.8, 24.7]]) block(out, 'stone', r[0], r[1], r[2], r[3], H.rail - 0.4, 19.6, STONE);
  lathe(out, 'trim', [0, 0.4], [[20.6, 0.25, 0.25], [33.6, 0.12, 0.12]], 3, WHITE);
  for (const [joints] of [[S], [N]])
    faces(joints).forEach((F, i) => {
      if (F.length < 8 && i > 1 && i < 7) return flat(out, 'glass', F, 0.6, F.length - 0.6, 13.2, 14.6, 0.2, SOOT);
      for (const [y, Y] of [[2.6, 5], [6.6, 9.6], [13.2, 14.6]]) flat(out, 'glass', F, 0.7, F.length - 0.7, y, Y, 0.2, SOOT);
    });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'trim', 'lead', 'glass'] });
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
