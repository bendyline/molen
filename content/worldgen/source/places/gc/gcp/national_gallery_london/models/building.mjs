/**
 * National Gallery, London: William Wilkins's front of 1832-38 along the north side of Trafalgar Square, 142 m of
 * Portland stone: a Corinthian portico of eight columns on a high platform under a ribbed dome, two smaller porticoes,
 * end pavilions with octagonal cupolas. Behind it E. M. Barry's glazed octagon and the top-lit galleries, to the north
 * the extension of 1975, to the west the Sainsbury Wing (Venturi, Scott Brown, 1991) with its bunched pilasters, joined
 * by a round bridge over Jubilee Walk.
 *
 * Frame (footprint.json): x = 0.4 is the axis of the portico, z = 0 the front of the wings, +Z looks south to the square,
 * Y = 0 is the north terrace. Plan: the mapped outline and building parts. Heights: photographs scaled to mapped widths.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.86 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const STONE = rgb('ddd6c7'),
  PALE = rgb('e8e2d5'),
  SHADE = rgb('b1a897'),
  DARK = rgb('6f695e'),
  NEW = rgb('e3dbca'),
  BRICK = rgb('b9ab8d'),
  CONCRETE = rgb('d2cdc0');
const LEAD = rgb('a5abad'),
  DOME = rgb('7d8080'),
  RIB = rgb('9a9c99'),
  SKY = rgb('b3c6c4'),
  FRAME = rgb('8b989a'),
  GLASS = rgb('39434b'),
  BLACK = rgb('252b31'),
  IRON = rgb('3a3f44');

/** Heads of the plinth, the order, the entablature and the balustrade. */
const Y = { plinth: 1.9, stage: 3, order: 12, cornice: 14.2, rail: 15.7, roof: 14.7, box: 18 };
/** The front from the west corner to the east one, the wall line behind the porticoes. */
const FRONT = [
  [-70.3, -19.4], [-70.3, -3.1], [-56, -3.1], [-56, 2], [-46.6, 2], [-46.6, 0], [-16.3, 0], [-16.3, 2.3],
  [16.8, 2.3], [16.8, -0.3], [47.4, -0.3], [47.4, 1.4], [56.6, 1.4], [56.6, -4.3], [71.4, -4.3], [71.4, -20.6],
];
const REAR = [[63.6, -20.6], [63.6, -62.3], [8, -64], [8, -73.5], [-16.5, -75.1], [-35, -77], [-35, -66.8], [-71.6, -66.8], [-71.6, -47], [-67.7, -47], [-67.7, -19.4]];
/** Top-lit galleries: plan of the glazed roof and the height of its ridge. */
const LANTERNS = [
  [-68, -17, -40, -5, 17.5], [-37, -17, -12, -5, 17.5], [12, -17, 38, -5, 17.5], [42, -18, 69, -7, 17.5],
  [-65, -42, -53, -22, 17.8], [-49, -35, -30, -23, 17.8], [-26, -35, -12, -23, 17.8], [30, -37, 61, -24, 17.8],
  [-68, -64, -56, -46, 17.8], [-51, -63, -33, -40, 18.2], [-28, -71, -10, -40, 18.2], [-6, -52, 13, -40, 17.8],
  [31, -51, 61, -41, 17.8], [16, -36, 28, -22, 17.8], [16, -62, 28, -55, 17.4], [32, -61, 61, -54, 17.4],
];
const OCTAGON = [22, -46];
const PORTICO = 0.4;
const TURRETS = [[-51.3, -3], [51.9, -3.2]];
/** Sainsbury Wing, counterclockwise from its west corner on Pall Mall East. */
const WING = [[-109.7, 18], [-91.4, 13.3], [-86.6, 8.6], [-82.5, 0.3], [-80.2, -2.6], [-78, -4.1], [-78.4, -50.4], [-119.9, -47.7], [-117.8, -9.1]];
const BRIDGE = [-73.1, -33.5];

/** The Corinthian entablature along a path: architrave, frieze, dentils, cornice. */
function entablature(out, path, detail, { closed = false, y = Y.order, Y1 = Y.cornice, ground = 'stone', color = PALE } = {}) {
  const h = Y1 - y;
  if (detail < 2) return sweep(out, 'trim', path, [[0.14, y + h * 0.62], [0.5, Y1], [-0.6, Y1]], color, { closed });
  sweep(out, 'trim', path, detail > 2
    ? [[0, y], [0.1, y], [0.1, y + h * 0.16], [0.16, y + h * 0.17], [0.16, y + h * 0.32], [0.26, y + h * 0.36], [0.06, y + h * 0.37], [0.06, y + h * 0.64], [0.3, y + h * 0.7], [0.3, y + h * 0.76], [0.78, y + h * 0.78], [0.78, y + h * 0.9], [0.95, Y1], [-0.6, Y1]]
    : [[0, y], [0.12, y], [0.12, y + h * 0.36], [0.06, y + h * 0.64], [0.75, y + h * 0.78], [0.9, Y1], [-0.6, Y1]], color, { closed });
  if (detail < 3) return;
  for (let i = 0; i + 1 < path.length; i++) {
    const F = wallFace(path[i], path[i + 1]);
    if (F.length > 1.5) brackets(out, F, y + h * 0.775, h * 0.09, 0.28, 0.66, 0.62, 0.3, color);
  }
}
/** The two storeys of the wings between u = a and b: windows below, blind frames above. */
function bays(out, F, list, detail) {
  for (const u of list) {
    win(out, F, u, 2.9, 1.4, 2.9, detail, { color: PALE, glass: GLASS, bar: PALE, bars: [2, 3], frame: 0.26, shadow: SHADE });
    if (detail < 2) flat(out, 'trim', F, u - 0.6, u + 0.6, 8.5, 10.7, 0.12, SHADE);
    else win(out, F, u, 8.5, 1.2, 2.2, detail, { color: PALE, glass: SHADE, glassSlot: 'trim', bars: [0, 0], frame: 0.24, shadow: SHADE });
  }
}
const pilasters = (out, F, list, detail) => {
  for (const u of list) pilaster(out, F, u, 0.5, Y.plinth, Y.order, 0.3, detail, { color: PALE, tip: PALE, leaf: SHADE, cap: 1.25, base: 0.6 });
};
/** A side portico: four columns on a podium under a stepped attic. */
function sidePortico(out, a, b, z, back, detail) {
  block(out, 'stone', a, back, b, z, -2, Y.plinth, STONE);
  for (const i of range(4)) column(out, [a + 0.8 + (i * (b - a - 1.6)) / 3, z - 0.75], 0.52, Y.plinth, Y.order, detail, { color: PALE, tip: PALE, cap: 1.25, sides: pick(detail, 4, 5, 8, 12) });
  const path = [[a, back], [a, z], [b, z], [b, back]];
  wallRun(out, 'trim', path, Y.order, Y.cornice, PALE);
  entablature(out, path, detail);
  face(out, 'trim', [[a, Y.order, back], [b, Y.order, back], [b, Y.order, z], [a, Y.order, z]], DOWN, SHADE);
  if (detail > 1) sweep(out, 'trim', path, [[-0.6, Y.cornice], [-0.6, Y.rail]], PALE, { closed: false });
  block(out, 'stone', a + 0.6, back - 4, b - 0.6, z - 0.6, Y.cornice, Y.rail, PALE);
  block(out, 'stone', a + 2.2, back - 3, b - 2.2, z - 1.4, Y.rail, 16.9, STONE);
  if (detail > 2) block(out, 'trim', a + 2, back - 3.2, b - 2, z - 1.2, 16.9, 17.1, PALE, { bottom: true });
  const F = facade([a, back], [1, 0]);
  for (const u of [0.32, 0.68]) flat(out, 'glass', F, (b - a) * u - 0.9, (b - a) * u + 0.9, Y.plinth, 5.8, 0.13, BLACK);
  if (detail > 1) for (const u of [0.32, 0.68]) win(out, F, (b - a) * u, 8, 1.2, 2.2, detail, { color: PALE, glass: SHADE, glassSlot: 'trim', bars: [0, 0], shadow: SHADE });
}
/** The octagonal cupola of an end pavilion with its pierced lights. */
function turret(out, [x, z], detail) {
  block(out, 'stone', x - 2.4, z - 2.4, x + 2.4, z + 2.4, Y.roof, 17, STONE);
  const t = Math.PI / 8;
  if (detail > 1) block(out, 'trim', x - 2.6, z - 2.6, x + 2.6, z + 2.6, 17, 17.3, PALE, { bottom: true });
  lathe(out, 'stone', [x, z], [[17, 1.75, 1.75], [21, 1.75, 1.75]], 8, STONE, { capTop: false, rotation: t });
  lathe(out, 'trim', [x, z], [[20.7, 1.76, 1.76], [21, 2.15, 2.15], [21.4, 2.15, 2.15], [21.4, 1.8, 1.8]], detail > 1 ? 8 : 6, PALE, { capTop: false, rotation: t });
  lathe(out, 'metal', [x, z], [[21.4, 1.8, 1.8], [22.3, 1.45, 1.45], [23, 0.7, 0.7], [23.3, 0.3, 0.3], [24.2, 0, 0]], 8, DOME, { rotation: t });
  if (detail < 2) return;
  for (const i of range(8)) {
    const F = tangent([x, z], 1.75 * Math.cos(t), i * 45);
    flat(out, 'trim', F, -0.36, 0.36, 17.9, 20.3, 0.05, DARK);
    if (detail < 3) continue;
    for (const k of range(5)) flat(out, 'trim', F, -0.36, 0.36, 18.2 + k * 0.45, 18.34 + k * 0.45, 0.09, PALE);
    for (const s of [-1, 1]) stud(out, 'trim', F, s * 0.62 - 0.12, s * 0.62 + 0.12, 17.3, 20.7, 0, 0.12, PALE, { top: false });
  }
}
/** The dome over the portico: drum with grilles, scaled lead shell with ribs, stone lantern. */
function dome(out, detail) {
  const c = [PORTICO, -0.2],
    n = pick(detail, 8, 12, 20, 32);
  block(out, 'stone', c[0] - 6.6, -7, c[0] + 6.6, 2.2, Y.roof, 16.2, STONE);
  lathe(out, 'stone', c, [[16.2, 4.75, 4.75], [20.6, 4.75, 4.75]], n, STONE, { capTop: false });
  lathe(out, 'trim', c, [[20.3, 4.76, 4.76], [20.6, 5.2, 5.2], [21, 5.2, 5.2], [21.1, 4.9, 4.9]], n, PALE, { capTop: false });
  const R = 4.85,
    H = 4.7,
    rows = pick(detail, 3, 4, 6, 12);
  const at = (i) => [21.05 + H * Math.sin((i / rows) * 1.36) / Math.sin(1.36), R * Math.cos((i / rows) * 1.36)];
  if (detail < 3) lathe(out, 'metal', c, range(rows + 1).map((i) => [at(i)[0], at(i)[1], at(i)[1]]), n, DOME);
  else
    for (const i of range(rows)) {
      // Lead scales: each course overhangs the one below it.
      const [y, r] = at(i),
        [Y1, r1] = at(i + 1);
      lathe(out, 'metal', c, [[y, r, r], [y, r + 0.1, r + 0.1], [Y1, r1, r1]], n, i % 2 ? DOME : rgb('888b8a'), { capTop: false });
    }
  if (detail > 1)
    for (const k of range(16)) {
      const a = (k * Math.PI) / 8 + Math.PI / 16,
        w = 0.17;
      const p = (i, s) => {
        const [y, r] = at(i),
          q = r + 0.2;
        return [c[0] + q * Math.sin(a) + s * w * Math.cos(a), y + 0.06, c[1] + q * Math.cos(a) - s * w * Math.sin(a)];
      };
      const m = pick(detail, 0, 0, 3, 6);
      for (const j of range(m)) {
        const [i0, i1] = [(j * rows) / m, ((j + 1) * rows) / m];
        face(out, 'metal', [p(i0, -1), p(i0, 1), p(i1, 1), p(i1, -1)], [Math.sin(a), 0.6, Math.cos(a)], RIB);
      }
    }
  if (detail > 1)
    for (const k of range(8)) {
      const F = tangent(c, 4.75 * Math.cos(Math.PI / n), k * 45);
      pane(out, 'trim', F, arch(0, 0.62, 17.4, 19.4, 0.62, detail > 2 ? 4 : 2), 0.06, DARK);
      if (detail < 3) continue;
      const O = arch(0, 0.85, 17.2, 19.4, 0.85, 4);
      reveal(out, 'trim', F, O, arch(0, 0.62, 17.4, 19.4, 0.62, 4), 0.14, 0.14, PALE);
      for (const j of range(5)) flat(out, 'trim', F, -0.6, 0.6, 17.65 + j * 0.42, 17.78 + j * 0.42, 0.1, PALE);
      for (const j of [-0.3, 0, 0.3]) flat(out, 'trim', F, j - 0.06, j + 0.06, 17.4, 19.8, 0.11, PALE);
    }
  const m = detail > 1 ? 8 : 6;
  lathe(out, 'trim', c, [[25.5, 1.3, 1.3], [26, 0.85, 0.85], [28, 0.8, 0.8], [28.1, 1.05, 1.05], [28.4, 1.05, 1.05], [28.9, 0.6, 0.6], [29.2, 0.16, 0.16], [30, 0, 0]], m, PALE);
  if (detail > 2) for (const k of range(8)) flat(out, 'trim', tangent(c, 0.8, k * 45 + 22.5), -0.16, 0.16, 26.3, 27.7, 0.07, DARK);
}
/** The great portico: platform, side flights, columns, entablature, pediment. */
function portico(out, detail) {
  const [a, b, z] = [-9.9, 10.7, 10.3];
  block(out, 'stone', a, 2.2, b, z, -2, Y.stage, STONE);
  if (detail > 1) {
    const F = facade([a, z], [1, 0]);
    stud(out, 'trim', F, -0.15, b - a + 0.15, Y.stage - 0.35, Y.stage, 0, 0.2, PALE, { bottom: true });
    stud(out, 'trim', F, -0.1, b - a + 0.1, -2, 0.6, 0, 0.14, STONE);
    courses(out, F, 0, b - a, 0.6, Y.stage - 0.35, detail, { color: SHADE, h: 0.6, w: 1.5 });
  }
  const n = pick(detail, 1, 3, 7, 18);
  stairs(out, 'trim', facade([b, 8.8], [0, -1]), 0, 3.6, 0, Y.stage, 0, 5.4, n, PALE);
  stairs(out, 'trim', facade([a, 5.2], [0, 1]), 0, 3.6, 0, Y.stage, 0, 5.4, n, PALE);
  for (const s of [0, 1]) {
    // Parapet walls in front of the flights.
    const x = s ? b : a - 5.4;
    block(out, 'stone', x, 8.8, x + 5.4, 9.4, -2, 1.7, STONE);
  }
  const step = (b - a - 1.7) / 7;
  for (const i of range(8)) column(out, [a + 0.85 + i * step, z - 0.85], 0.62, Y.stage, Y.order, detail, { color: PALE, tip: PALE, cap: 1.35, sides: pick(detail, 4, 6, 9, 16) });
  for (const x of [a + 0.85, b - 0.85]) column(out, [x, z - 3.8], 0.62, Y.stage, Y.order, detail, { color: PALE, tip: PALE, cap: 1.35, sides: pick(detail, 4, 5, 8, 14) });
  const path = [[a, 2.3], [a, z], [b, z], [b, 2.3]];
  wallRun(out, 'trim', path, Y.order, Y.cornice, PALE);
  entablature(out, path, detail);
  face(out, 'trim', [[a, Y.order, 2.3], [b, Y.order, 2.3], [b, Y.order, z], [a, Y.order, z]], DOWN, SHADE);
  pediment(out, facade([a, z], [1, 0]), (b - a) / 2, (b - a) / 2 + 0.75, Y.cornice, 2.1, 0.8, 9, detail, { stone: STONE, color: PALE, roof: LEAD, roofSlot: 'metal', t: 0.62, set: 0.6 });
  // Back wall of the loggia.
  const B = facade([a, 2.3], [1, 0]),
    mid = (b - a) / 2;
  for (const u of [mid - 5.6, mid, mid + 5.6]) {
    flat(out, 'glass', B, u - 1.25, u + 1.25, Y.stage, 7.4, 0.13, BLACK);
    if (detail > 2) win(out, B, u, Y.stage, 2.5, 4.4, 3, { color: PALE, glass: BLACK, bar: DARK, bars: [1, 2], hood: 'slab', sill: false, d: 0.1 });
    if (detail > 1) relief(out, B, u - 1.3, u + 1.3, 9, 10.8, detail, { color: STONE, dark: SHADE, light: PALE });
  }
  if (detail > 2) {
    for (const u of [mid - 8.6, mid - 2.9, mid + 2.9, mid + 8.6]) pilaster(out, B, u, 0.45, Y.stage, Y.order, 0.25, 3, { color: PALE, leaf: SHADE, cap: 1.25 });
    // Iron rails between the columns.
    for (const i of range(7)) {
      const F = facade([a, z - 0.85], [1, 0]),
        u0 = 0.85 + i * step + 0.8,
        u1 = 0.85 + (i + 1) * step - 0.8;
      stud(out, 'metal', F, u0, u1, 4.02, 4.1, -0.05, 0.05, IRON, { bottom: true });
      for (const k of range(5)) stud(out, 'metal', F, u0 + (k * (u1 - u0)) / 4 - 0.03, u0 + (k * (u1 - u0)) / 4 + 0.03, Y.stage, 4.02, -0.03, 0.03, IRON, { top: false });
    }
  }
}
/** Lead flats and the glazed roofs over the galleries. */
function roofs(out, detail) {
  cap(out, 'metal', [...FRONT, ...REAR], Y.roof, LEAD);
  LANTERNS.forEach(([x0, z0, x1, z1, top], i) => {
    if (detail < 2 && i > 11) return;
    block(out, 'metal', x0, z0, x1, z1, Y.roof, 15.4, LEAD, { top: false });
    hipRoof(out, 'glass', x0, z0, x1, z1, 15.4, top, SKY, { over: detail > 1 ? 0.25 : 0, thick: detail > 1 ? 0.15 : 0 });
    if (detail < 3) return;
    const long = x1 - x0 >= z1 - z0,
      half = (long ? z1 - z0 : x1 - x0) / 2 + 0.25,
      len = (long ? x1 - x0 : z1 - z0) - 2 * half;
    const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2],
      n = Math.max(1, Math.round(len / 2.4));
    for (const k of range(n + 1)) for (const s of [-1, 1]) {
      const v = -len / 2 + (len * k) / n,
        P = (e, r) => {
          const w = s * half * (1 - r),
            y = 15.4 + (top - 15.4) * r + 0.06;
          return long ? [mx + v + e, y, mz + w] : [mx + w, y, mz + v + e];
        };
      face(out, 'metal', [P(-0.07, 0), P(0.07, 0), P(0.07, 1), P(-0.07, 1)], UP, FRAME);
    }
    // Bar halfway up the slopes.
    for (const s of [-1, 1]) {
      const P = (v, r) => {
        const w = s * half * (1 - r),
          y = 15.4 + (top - 15.4) * r + 0.06;
        return long ? [mx + v, y, mz + w] : [mx + w, y, mz + v];
      };
      face(out, 'metal', [P(-len / 2, 0.47), P(len / 2, 0.47), P(len / 2, 0.52), P(-len / 2, 0.52)], UP, FRAME);
    }
  });
  // Barry's octagon.
  const t = Math.PI / 8;
  lathe(out, 'stone', OCTAGON, [[Y.roof, 7.6, 7.6], [17.2, 7.6, 7.6]], 8, STONE, { capTop: false, rotation: t });
  lathe(out, 'glass', OCTAGON, [[17.2, 7.9, 7.9], [22, 2.4, 2.4]], 8, SKY, { capTop: detail < 2, rotation: t });
  if (detail > 1) {
    lathe(out, 'trim', OCTAGON, [[16.8, 7.6, 7.6], [16.9, 8.1, 8.1], [17.3, 8.1, 8.1], [17.3, 7.6, 7.6]], 8, PALE, { capTop: false, rotation: t });
    lathe(out, 'metal', OCTAGON, [[22, 2.4, 2.4], [23.4, 2.4, 2.4], [23.5, 2.7, 2.7], [24.6, 0.4, 0.4], [25.3, 0, 0]], 8, LEAD, { rotation: t });
  }
  if (detail > 2)
    for (const k of range(24)) {
      const a = (k * Math.PI) / 12 + t,
        s = k % 3 ? 0.93 + 0.0 : 1,
        P = (r, y, e) => [OCTAGON[0] + r * Math.sin(a) + e * Math.cos(a), y, OCTAGON[1] + r * Math.cos(a) - e * Math.sin(a)];
      face(out, 'metal', [P(7.9 * s, 17.3, -0.08), P(7.9 * s, 17.3, 0.08), P(2.4 * s, 22.08, 0.08), P(2.4 * s, 22.08, -0.08)], [Math.sin(a), 1, Math.cos(a)], FRAME);
    }
  // Dome of the central hall behind the portico.
  lathe(out, 'metal', [-3.6, -20], [[Y.roof, 3.7, 3.7], [16.6, 3.7, 3.7], [18.4, 3, 3], [19.6, 1.6, 1.6], [20, 0, 0]], pick(detail, 6, 8, 12, 20), DOME);
}
/** The gallery's own walls. */
function body(out, detail) {
  wallRun(out, 'stone', FRONT, -2, Y.roof, STONE);
  wallRun(out, 'brick', [FRONT.at(-1), ...REAR, FRONT[0]], -2, Y.roof, BRICK);
  if (detail < 2) sweep(out, 'trim', FRONT, [[0, Y.cornice], [0, Y.rail], [-0.5, Y.rail], [-0.5, Y.roof]], PALE, { closed: false });
  const runs = [
    [[-70.3, -3.1], [-56, -3.1], [2.6, 5.6, 8.9, 12], [0.7, 4.1 - 0.0]],
    [[-56, 2], [-46.6, 2], [4.7], [0.8, 2.4, 7, 8.6]],
    [[-46.6, 0], [-37.7, 0], [2.4, 6.4], []],
    [[-25.2, 0], [-16.3, 0], [2.6, 6.4], []],
    [[-16.3, 2.3], [-9.9, 2.3], [2.7], [0.7, 5]],
    [[10.7, 2.3], [16.8, 2.3], [3.4], [1.2, 5.4]],
    [[16.8, -0.3], [26, -0.3], [2.6, 6.6], []],
    [[38.3, -0.3], [47.4, -0.3], [2.6, 6.6], []],
    [[47.4, 1.4], [56.6, 1.4], [4.6], [0.8, 2.4, 6.8, 8.4]],
    [[56.6, -4.3], [71.4, -4.3], [2.4, 5.6, 8.8, 12.4], [10.7, 14.1]],
    [[71.4, -4.3], [71.4, -20.6], [3, 8, 13], [0.7, 15.6]],
    [[-70.3, -19.4], [-70.3, -3.1], [3, 8, 13], [0.7, 15.6]],
  ];
  for (const [p, q, wins, pils] of runs) {
    const F = wallFace(p, q);
    bays(out, F, wins, detail);
    pilasters(out, F, pils, detail);
    if (detail < 2) continue;
    stud(out, 'trim', F, 0, F.length, -2, Y.plinth, 0, 0.16, PALE, { ends: detail > 2 });
    flat(out, 'trim', F, 0, F.length, 7.35, 7.6, 0.06, PALE);
    if (detail > 2) courses(out, F, 0, F.length, Y.plinth, 7.3, 2, { color: SHADE, h: 0.42, t: 0.07, gaps: wins.map((u) => [u, 0.98, 2.6, 6.1]) });
  }
  entablature(out, FRONT, detail);
  // Balustrade, broken by the great portico.
  const west = FRONT.slice(0, 8),
    east = FRONT.slice(8);
  if (detail > 1)
    for (const path of [[...west, [-9.6, 2.3]], [[10.4, 2.3], ...east]])
      balustrade(out, offset(path, -0.1, false), Y.cornice, Y.rail - Y.cornice, detail, { color: PALE, dark: DARK, thick: 0.45, step: 0.42, every: 7 });
  // West wing towards the Sainsbury Wing: windows over a plinth.
  const W = wallFace([-71.6, -66.8], [-71.6, -47]);
  wallRun(out, 'stone', [[-71.65, -66.8], [-71.65, -47], [-67.75, -46.95], [-67.75, -19.4]], -2, Y.roof, STONE);
  bays(out, W, [3, 7, 11, 15, 18.4], detail);
  bays(out, wallFace([-67.75, -47], [-67.75, -19.4]), [3, 21.6, 25.2], detail);
  if (detail > 1) sweep(out, 'trim', [[-71.65, -66.8], [-71.65, -47], [-67.75, -46.95], [-67.75, -19.4]], [[0, 13.4], [0.5, 13.8], [0.5, 14.2], [0, 14.2], [0, Y.rail], [-0.4, Y.rail], [-0.4, Y.roof]], PALE, { closed: false });
}
/** Extension of 1975 on Orange Street: a pale box over a recessed foot. */
function north(out, detail) {
  const [x0, z0, x1, z1] = [-79.4, -106.6, -35, -66.8];
  block(out, 'glass', x0 + 1.5, z0 + 1.5, x1 - 1, z1, -2, 7.5, BLACK, { top: false });
  extrude(out, 'stone', rect(x0, z0, x1, z1), 6.6, Y.box, CONCRETE, { topSlot: 'metal', topColor: LEAD, capBottom: true });
  const S = wallFace([x1, z0], [x0, z0]),
    V = wallFace([x0, z0], [x0, z1]);
  for (const F of [S, V]) {
    const n = Math.round(F.length / 3.7);
    if (detail > 0) flat(out, 'glass', F, 0.6, F.length - 0.6, 15.6, 16.6, 0.13, GLASS);
    if (detail > 1) for (const k of range(n + 1)) stud(out, 'trim', F, (k * (F.length - 0.5)) / n, (k * (F.length - 0.5)) / n + 0.5, 6.6, Y.box, 0, 0.35, CONCRETE, { bottom: true });
    for (const k of range(5)) block(out, 'stone', ...pier(F, 2 + (k * (F.length - 4.6)) / 4), -2, 6.7, CONCRETE, { top: false });
  }
  for (const x of [-72, -58, -44]) {
    block(out, 'metal', x - 5, -100, x + 5, -73, Y.box, 18.6, LEAD, { top: false });
    hipRoof(out, 'glass', x - 5, -100, x + 5, -73, 18.6, 20.6, SKY, { over: 0, thick: 0 });
  }
}
const pier = (F, u) => {
  const [p, q] = [F.P(u, 0, 0), F.P(u + 0.7, 0, -1.2)];
  return [Math.min(p[0], q[0]), Math.min(p[2], q[2]), Math.max(p[0], q[0]), Math.max(p[2], q[2])];
};
/** Sainsbury Wing: Wilkins's order bunched at the corner and thinning out to a blank wall. */
function sainsbury(out, detail) {
  const top = 16.4;
  extrude(out, 'brick', WING, -2.5, top - 0.5, BRICK, { topSlot: 'metal', topColor: LEAD });
  const path = WING.slice(0, 6);
  sweep(out, 'stone', path, [[0.15, -2.5], [0.15, top], [-0.6, top], [-0.6, top - 0.5]], NEW, { closed: false });
  const G = path.slice(0, -1).map((p, i) => wallFace(...offset([p, path[i + 1]], 0.15, false)));
  const hole = (F, a, b, y, Y1, d = 0.13) => flat(out, 'glass', F, a, b, y, Y1, d, BLACK);
  hole(G[0], 13.2, 18.6, -2, 5.6);
  hole(G[1], 1.9, G[1].length, -2, 5.6);
  hole(G[2], 0, 1.9, -2, 5.6);
  hole(G[2], 3.6, 5.6, -2, 5.6);
  hole(G[2], 7.2, 8, -2, 5.6);
  for (const u of [2.2, 4.4, 6.6, 8.8, 11]) {
    hole(G[0], u, u + 1.1, 8.4, 12);
    if (detail > 1) hole(G[0], u, u + 1.1, 2.4, 6.4);
  }
  const order = (F, u, w = 0.55) => pilaster(out, F, u, w, detail > 1 ? 3.4 : -2, 12.2, 0.38, detail, { color: NEW, tip: PALE, leaf: SHADE, cap: 1.25, base: 0.5 });
  const list = detail < 2 ? [[2, 2.8], [2, 6.4], [3, 1], [4, 0.9]] : [[2, 2.75], [2, 6.4], [2, 8.75], [3, 0.7], [3, 1.9], [3, 3], [4, 0.6], [4, 1.8]];
  for (const [i, u] of list) {
    order(G[i], u);
    if (detail > 1) stud(out, 'stone', G[i], u - 0.75, u + 0.75, -2, 3.4, 0, 0.5, NEW);
  }
  if (detail > 1) {
    const c = G[1].P(0.9, 0, 0.1);
    column(out, [c[0], c[2]], 0.6, 3.4, 12.2, detail, { color: NEW, tip: PALE, cap: 1.25 });
    const [p, q] = [c[0], c[2]];
    lathe(out, 'stone', [p, q], [[-2, 0.95, 0.95], [3.4, 0.95, 0.95]], detail > 2 ? 12 : 8, NEW);
    // Blind windows and the entablature that fades out to the west.
    for (const [F, u] of [[G[1], 4.2], [G[2], 0.9], [G[2], 4.6], [G[0], 15.6]]) win(out, F, u, 8.5, 1.2, 2.2, detail, { color: PALE, glass: SHADE, glassSlot: 'trim', bars: [0, 0], shadow: SHADE });
    sweep(out, 'trim', path, [[0.15, 12.9], [0.3, 13], [0.3, 13.5], [0.95, 13.7], [0.95, 14.1], [0.15, 14.2]], PALE, { closed: false });
    sweep(out, 'trim', path, [[0.15, top - 0.35], [0.4, top - 0.3], [0.4, top], [-0.6, top]], PALE, { closed: false });
    for (const F of G) courses(out, F, 0, F.length, 5.7, 12.8, detail > 2 ? 2 : 1, { color: SHADE, h: 0.7, t: 0.06 });
  } else sweep(out, 'trim', path, [[0.3, 13], [0.8, 14.1], [0.15, 14.2]], PALE, { closed: false });
  // Glass wall over Jubilee Walk.
  const E = wallFace([-78, -4.1], [-78.2, -28.2]);
  flat(out, 'glass', E, 0.3, E.length, 0, 14.4, 0.13, BLACK);
  if (detail > 1) {
    for (const k of range(9)) flat(out, 'metal', E, 0.3 + k * 2.9, 0.42 + k * 2.9, 0, 14.4, 0.2, IRON);
    for (const y of [3.6, 7.2, 10.8, 14.3]) flat(out, 'metal', E, 0.3, E.length, y, y + 0.14, 0.21, IRON);
  }
  // Glazed roofs over the main floor, plant block at the back.
  const N = [[-111.3, -48.4], [-111.3, -42], [-100, -43], [-97.4, -40.3], [-92.7, -41], [-89.7, -36], [-78.4, -36.2], [-78.4, -50.4]];
  extrude(out, 'brick', N, top - 0.5, 22.6, BRICK, { topSlot: 'metal', topColor: LEAD });
  hipRoof(out, 'glass', -116, -38, -106, 6, top + 0.2, 20.4, SKY, { over: 0, thick: 0.6 });
  hipRoof(out, 'glass', -104, -36, -94, 6, top + 0.2, 20.4, SKY, { over: 0, thick: 0.6 });
  if (detail > 0) for (const z of [-29, -21, -13, -5]) lathe(out, 'glass', [-86, z], [[top - 0.6, 4.6, 4.6], [18.8, 0, 0]], 4, SKY, { rotation: Math.PI / 4 });
  // Blank north wall with its stone panel on St Martin's Street.
  const B = wallFace([-78.4, -50.4], [-111.3, -48.4]);
  if (detail > 0) flat(out, 'stone', B, 9.4, 24, 0, 18.4, 0.14, NEW);
  if (detail > 1) for (const u of [4.6, 24.4]) flat(out, 'metal', B, u, u + 4.4, 12.6, 16.4, 0.14, LEAD);
}
/** The round bridge between the two buildings. */
function bridge(out, detail) {
  const n = pick(detail, 8, 12, 18, 28);
  lathe(out, 'stone', BRIDGE, [[5.8, 5.3, 5.3], [16.4, 5.3, 5.3]], n, NEW, { capTop: false, capBottom: true });
  lathe(out, 'metal', BRIDGE, [[16.4, 5.5, 5.5], [17, 4.6, 4.6], [18, 2.6, 2.6], [18.3, 0, 0]], n, LEAD);
  for (const x of [-77.4, -69]) block(out, 'stone', x - 0.9, -37.6, x + 0.9, -29.4, -2, 6, NEW);
  const F = tangent(BRIDGE, 5.3 * Math.cos(Math.PI / n), 0);
  flat(out, 'glass', F, -2, 2, 7, 12.6, 0.42, BLACK);
  if (detail < 2) return;
  stud(out, 'trim', F, -2.3, 2.3, 6.7, 7, -0.4, 0.62, PALE, { bottom: true });
  stud(out, 'trim', F, -2.3, 2.3, 12.6, 12.95, -0.4, 0.62, PALE, { bottom: true });
  for (const s of [-1, 1]) stud(out, 'trim', F, s * 2.15 - 0.15, s * 2.15 + 0.15, 7, 12.6, -0.6, 0.6, PALE);
  for (const u of [-1.05, 0, 1.05]) flat(out, 'trim', F, u - 0.09, u + 0.09, 7, 12.6, 0.5, PALE);
  for (const y of [8.4, 10]) flat(out, 'trim', F, -2, 2, y, y + 0.2, 0.5, PALE);
  lathe(out, 'trim', BRIDGE, [[13.4, 5.31, 5.31], [13.7, 5.8, 5.8], [14.2, 5.8, 5.8], [14.3, 5.31, 5.31]], n, PALE, { capTop: false });
}
function build(out, detail) {
  body(out, detail);
  roofs(out, detail);
  portico(out, detail);
  sidePortico(out, -37.7, -25.2, 3.4, 0, detail);
  sidePortico(out, 26, 38.3, 2.9, -0.3, detail);
  for (const c of TURRETS) turret(out, c, detail);
  dome(out, detail);
  north(out, detail);
  sainsbury(out, detail);
  bridge(out, detail);
}
/** From far off: the long front with its porticoes and dome, the glazed octagon, the two later wings. */
function skyline(out) {
  wallRun(out, 'stone', FRONT, -2, Y.rail, STONE);
  wallRun(out, 'brick', [FRONT.at(-1), ...REAR, FRONT[0]], -2, Y.rail, BRICK);
  cap(out, 'metal', [...FRONT, ...REAR], Y.rail, LEAD);
  for (const [x0, z0, x1, z1] of [[-68, -17, -12, -5], [12, -17, 69, -6], [-66, -63, -33, -22], [-28, -70, -10, -24], [30, -61, 61, -24]]) hipRoof(out, 'glass', x0, z0, x1, z1, Y.rail, 18, SKY, { over: 0, thick: 0 });
  lathe(out, 'glass', OCTAGON, [[Y.rail, 7.8, 7.8], [17.2, 7.8, 7.8], [22.4, 2.2, 2.2], [25, 0, 0]], 8, SKY);
  const c = [PORTICO, -0.2];
  lathe(out, 'stone', c, [[Y.rail, 4.8, 4.8], [21, 4.8, 4.8]], 10, STONE, { capTop: false });
  lathe(out, 'metal', c, [[21, 5.1, 5.1], [23.4, 4.3, 4.3], [25.6, 1.3, 1.3], [28.6, 0.9, 0.9], [30, 0, 0]], 10, DOME);
  for (const [a, b, z] of [[-9.9, 10.7, 10.3], [-37.7, -25.2, 3.4], [26, 38.3, 2.9]]) {
    block(out, 'stone', a, 0, b, z, -2, 3, STONE);
    block(out, 'trim', a, -0.4, b, z, Y.order, Y.cornice, PALE, { bottom: true });
    const n = b - a > 15 ? 8 : 4;
    for (const i of range(n)) flat(out, 'trim', facade([a, z], [1, 0]), 0.2 + (i * (b - a - 1.5)) / (n - 1), 1.3 + (i * (b - a - 1.5)) / (n - 1), 3, Y.order, -0.3, PALE);
    if (n < 8) block(out, 'stone', a + 1, -3, b - 1, z - 1, Y.cornice, 16.9, STONE);
  }
  pediment(out, facade([-9.9, 10.3], [1, 0]), 10.3, 10.6, Y.cornice, 2.1, 0.1, 9, 0, { stone: PALE, color: PALE, roof: LEAD, roofSlot: 'metal' });
  for (const [x, z] of TURRETS) lathe(out, 'stone', [x, z], [[Y.rail, 2.2, 2.2], [21.4, 2, 2], [23.2, 0.6, 0.6], [24.2, 0, 0]], 6, STONE);
  for (const [a, b, z, d] of [[-70, -57, -3.1, 3], [-46, -38, 0, 3.7], [-25, -17, 0, 4], [17.5, 26, -0.3, 4], [39, 47, -0.3, 4], [57, 71, -4.3, 3.4]]) flat(out, 'glass', facade([a, z], [1, 0]), 1, b - a - 1, 3, 5.6, 0.15, rgb('8d8b84'));
  extrude(out, 'stone', rect(-79.4, -106.6, -35, -66.8), -2, Y.box, CONCRETE, { topSlot: 'metal', topColor: LEAD });
  extrude(out, 'brick', WING, -2.5, 16.4, BRICK, { topSlot: 'metal', topColor: LEAD });
  sweep(out, 'stone', WING.slice(0, 6), [[0.2, -2.5], [0.2, 16.4], [-0.6, 16.4]], NEW, { closed: false });
  const G = wallFace([-86.6, 8.6], [-82.5, 0.3]);
  flat(out, 'glass', G, 0, 5.6, 0, 5.6, 0.35, BLACK);
  flat(out, 'glass', wallFace([-78, -4.1], [-78.2, -28.2]), 0.3, 24, 0, 14.4, 0.2, BLACK);
  block(out, 'brick', -111.3, -48.6, -78.4, -41, 15.9, 22.6, BRICK, { topSlot: 'metal', topColor: LEAD });
  for (const x of [-116, -104]) hipRoof(out, 'glass', x, -38, x + 10, 6, 16.4, 20.4, SKY, { over: 0, thick: 0 });
  lathe(out, 'stone', BRIDGE, [[5.8, 5.3, 5.3], [16.4, 5.3, 5.3], [18.3, 0, 0]], 8, NEW, { capBottom: true });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'brick', 'metal', 'trim', 'glass'] });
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
