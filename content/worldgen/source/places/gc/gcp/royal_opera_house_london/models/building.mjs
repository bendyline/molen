/**
 * Royal Opera House, Covent Garden, London: E. M. Barry's theatre of 1858 with its Corinthian portico on Bow Street, the
 * iron and glass Floral Hall beside it (moved up a storey in 1999, now the Paul Hamlyn Hall), the tall fly tower, and
 * the building by Dixon Jones BDP (1999) round the corner of the Piazza: a Tuscan arcade, two storeys of windows, an
 * open loggia under a copper roof, and hipped roofs behind. Over Floral Street the twisting Bridge of Aspiration (2003).
 *
 * Frame (footprint.json): +Z looks north-east over Bow Street, +X north-west to Floral Street, -Z to James Street, the
 * Piazza lies on -X -Z. Y = 0 is the pavement at the portico; the ground falls 1.5 m to the south. Plan and most heights:
 * the mapped outline and building parts; details scaled from photographs. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** A flat ring standing d proud of the wall, with its outer edge. */
function hoop(out, slot, F, u, y, r, h, w, d, n, color, base = 0) {
  const a = ring(u, y, r, h, n),
    b = ring(u, y, r + w, h + w, n);
  a.push(a[0]);
  b.push(b[0]);
  reveal(out, slot, F, b, a, d, d, color);
  reveal(out, slot, F, b, b, base, d, color);
}
/** A round or oval window: glass and rim. */
function oculus(out, F, u, y, r, h, detail, { rim = 0.25, color, glass, d = 0.18, slot = 'trim' }) {
  const n = pick(detail, 6, 6, 10, 20);
  pane(out, 'glass', F, ring(u, y, r, h, n), detail < 2 ? 0.12 : 0.06, glass);
  if (detail > 1) hoop(out, slot, F, u, y, r, h, rim, d, n, color);
  if (detail > 2) {
    flat(out, slot, F, u - 0.05, u + 0.05, y - h * 0.98, y + h * 0.98, 0.1, color);
    flat(out, slot, F, u - r * 0.98, u + r * 0.98, y - 0.05, y + 0.05, 0.11, color);
  }
}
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
/** A standing figure, h meters tall. */
function figure(out, [x, y, z], h, detail, { slot = 'trim', color } = {}) {
  const r = h * 0.15;
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h * 0.76, r, r], [y + h, r * 0.3, r * 0.3]], 4, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.5, r * 0.85, r * 0.85], [y + h * 0.76, r * 1.1, r * 1.1], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.9, r * 0.55, r * 0.55], [y + h, r * 0.2, r * 0.2]], 6, color);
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
export const surfaces = {
  stucco: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.84 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const CREAM = rgb('ece5d6'),
  PALE = rgb('f4eee1'),
  SHADE = rgb('c3b8a4'),
  DEEP = rgb('8d8372'),
  STONE = rgb('e2dac8'),
  JOINT = rgb('b9ae9a'),
  OCHRE = rgb('dcc391'),
  FLY = rgb('e6decb');
const LEAD = rgb('9da2a3'),
  SLATE = rgb('6f6a64'),
  RIB = rgb('565350'),
  COPPER = rgb('8aa680'),
  DARK = rgb('3b4043'),
  IRON = rgb('e4e8e6'),
  PANE = rgb('9dbab9'),
  PANE2 = rgb('7f9c9e'),
  GLASS = rgb('3c474d'),
  BLACK = rgb('24282b'),
  SASH = rgb('8b8a72'),
  OAK = rgb('a07a45'),
  FROST = rgb('c9d6d4'),
  RED = rgb('b3202c'),
  LEAF = rgb('b5aa95');

const FOOT = -2.8;
/** Bow Street line of the theatre, a little turned against the rest. */
const BOW = wallFace([10.9, 33.5], [48.4, 31.8]);
const W = BOW.length;
const at = (u, d) => {
  const p = BOW.P(u, 0, d);
  return [p[0], p[2]];
};
/** The portico between u = P0 and P1, D meters deep. */
const P0 = 5.7,
  P1 = W - 5.7,
  D = 5.4;
const REAR = [[48.2, -4], [10, -4.2]];
const BODY = [REAR[1], at(0, 0), at(W, 0), REAR[0]];
const PLAN = [REAR[1], at(0, 0), at(P0, 0), at(P0, D), at(P1, D), at(P1, 0), at(W, 0), REAR[0]];
const Y = { podium: 6, order: 18, cornice: 21, attic: 23.8, ridge: 25.4, fly: 42 };

/** The entablature round the theatre: architrave, frieze, dentils, cornice. */
function entablature(out, path, detail) {
  const y = Y.order,
    h = Y.cornice - y;
  if (detail < 2) return sweep(out, 'trim', path, [[0.05, y], [0.05, y + h * 0.6], [0.75, y + h * 0.8], [0.8, Y.cornice], [-0.9, Y.cornice]], PALE, { closed: false });
  sweep(out, 'trim', path, detail > 2
    ? [[0.02, y], [0.06, y], [0.06, y + h * 0.13], [0.12, y + h * 0.14], [0.12, y + h * 0.28], [0.24, y + h * 0.33], [0.06, y + h * 0.35], [0.06, y + h * 0.6], [0.28, y + h * 0.66], [0.28, y + h * 0.73], [0.74, y + h * 0.75], [0.74, y + h * 0.87], [0.95, Y.cornice], [-0.9, Y.cornice]]
    : [[0.02, y], [0.12, y + h * 0.3], [0.06, y + h * 0.35], [0.06, y + h * 0.6], [0.72, y + h * 0.75], [0.9, Y.cornice], [-0.9, Y.cornice]], PALE, { closed: false });
  if (detail > 2)
    for (let i = 0; i + 1 < path.length; i++) {
      const F = wallFace(path[i], path[i + 1]);
      if (F.length > 1.5) brackets(out, F, y + h * 0.745, h * 0.075, 0.26, 0.64, 0.7, 0.34, PALE);
    }
}
/** Podium under the portico and the side bays: banded stone, doors, a moulded string. */
function podium(out, detail) {
  const path = offset(PLAN, 0.3, false);
  wallRun(out, 'stucco', path, FOOT, Y.podium - 0.9, CREAM);
  sweep(out, 'trim', path, detail > 1 ? [[0, Y.podium - 0.9], [0.12, Y.podium - 0.85], [0.12, Y.podium - 0.45], [0.42, Y.podium - 0.25], [0.42, Y.podium], [-0.35, Y.podium]] : [[0.3, Y.podium - 0.9], [0.3, Y.podium], [-0.35, Y.podium]], PALE, { closed: false });
  if (detail > 1) sweep(out, 'trim', path, [[0.14, FOOT], [0.14, 0.7], [0, 0.78]], PALE, { closed: false });
  cap(out, 'stucco', [at(P0, -2), at(P0, D + 0.1), at(P1, D + 0.1), at(P1, -2)], Y.podium, SHADE);
  const F = wallFace(path[3], path[4]),
    n = 5,
    step = (F.length - 2.4) / n;
  const doors = range(n).map((i) => 1.2 + (i + 0.5) * step);
  for (const u of doors) {
    if (detail < 2) flat(out, 'glass', F, u - 1.05, u + 1.05, 0, 3.9, 0.26, BLACK);
    else {
      win(out, F, u, 0, 2, 3.8, detail, { color: PALE, glass: BLACK, bar: DARK, bars: [1, 1], frame: 0.28, sill: false, shadow: SHADE });
      if (detail > 2) {
        stud(out, 'trim', F, u - 1.6, u + 1.6, 4.35, 4.6, 0, 0.35, PALE, { bottom: true });
        flat(out, 'metal', F, u - 0.85, u + 0.85, 2.9, 3.05, 0.13, DARK);
      }
    }
  }
  if (detail > 2)
    for (const i of range(n + 1)) {
      const u = 1.2 + i * step,
        s = i === 0 ? 0.55 : i === n ? -0.55 : 0;
      stud(out, 'metal', F, u + s - 0.45, u + s + 0.45, 1.5, 3.1, 0, 0.16, DARK, { bottom: true });
      flat(out, 'trim', F, u + s - 0.36, u + s + 0.36, 1.6, 3, 0.2, i % 3 ? RED : PALE);
    }
  // Side bays and the end walls of the portico.
  for (const [a, b, list] of [[1, 2, [3]], [5, 6, [3]], [2, 3, [2.9]], [4, 5, [2.9]]]) {
    const G = wallFace(path[a], path[b]);
    for (const u of list) {
      if (detail < 2) flat(out, 'glass', G, u - 0.9, u + 0.9, 0, 3.7, 0.26, BLACK);
      else win(out, G, u, 0, 1.7, 3.7, detail, { color: PALE, glass: BLACK, bar: DARK, bars: [1, 1], frame: 0.26, sill: false, shadow: SHADE });
    }
    courses(out, G, 0, G.length, 0.8, Y.podium - 0.95, detail, { slot: 'stucco', color: SHADE, h: 0.62, w: 1.6, t: 0.08, gaps: list.map((u) => [u, 1.15, 0, 3.4]) });
  }
  courses(out, F, 0, F.length, 0.8, Y.podium - 0.95, detail, { slot: 'stucco', color: SHADE, h: 0.62, w: 1.6, t: 0.08, gaps: doors.map((u) => [u, 1.3, 0, 3.4]) });
  // Long wall on Floral Street.
  const S = wallFace(path[6], path[7]);
  const gates = [5, 12.4, 19.8, 27.4];
  for (const u of gates) {
    if (detail < 2) flat(out, 'glass', S, u - 1, u + 1, 0.4, 3.8, 0.26, BLACK);
    else win(out, S, u, 0.4, 1.9, 3.3, detail, { color: PALE, glass: DARK, bar: BLACK, bars: [1, 1], frame: 0.24, sill: false, shadow: SHADE });
  }
  courses(out, S, 0, S.length, 0.8, Y.podium - 0.95, detail, { slot: 'stucco', color: SHADE, h: 0.62, w: 1.8, t: 0.08, gaps: gates.map((u) => [u, 1.22, 0, 3]) });
}
/** A corner bay: giant pilaster strips, niche with a statue, relief panel, carved frieze. */
function sideBay(out, u, s, detail) {
  if (detail < 1) return;
  const F = BOW;
  if (detail < 2) {
    flat(out, 'trim', F, u - 0.8, u + 0.8, 7.6, 11.8, 0.13, SHADE);
    return flat(out, 'trim', F, u - 1.4, u + 1.4, 13.3, 15.2, 0.13, SHADE);
  }
  stud(out, 'trim', F, u - 2.75, u + 2.75, Y.podium, 7.1, 0, 0.14, PALE);
  const n = detail > 2 ? 5 : 2;
  const inner = arch(u, 0.82, 7.7, 11, 0.82, n),
    outer = arch(u, 1.12, 7.5, 11, 1.12, n);
  pane(out, 'trim', F, inner, 0.05, DEEP);
  reveal(out, 'trim', F, outer, inner, 0.16, 0.16, PALE);
  if (detail > 2) {
    reveal(out, 'trim', F, outer, outer, 0, 0.16, PALE);
    reveal(out, 'trim', F, inner, inner, 0.16, 0.05, SHADE);
  }
  stud(out, 'trim', F, u - 0.55, u + 0.55, 7.7, 8.15, 0.05, 0.6, PALE, { bottom: true });
  figure(out, F.P(u, 8.15, 0.4), 3, detail, { color: PALE });
  // Frame of the big panel, the relief above the niche, the carved frieze.
  for (const [a, b, y, Y1, d] of [[-1.75, -1.6, 7.3, 15.7, 0.1], [1.6, 1.75, 7.3, 15.7, 0.1], [-1.75, 1.75, 15.55, 15.7, 0.1], [-1.75, 1.75, 12.6, 12.85, 0.14]]) stud(out, 'trim', F, u + a, u + b, y, Y1, 0, d, PALE, { bottom: detail > 2 });
  relief(out, F, u - 1.4, u + 1.4, 13.2, 15.2, detail, { color: CREAM, dark: SHADE, light: PALE });
  relief(out, F, u - 1.75, u + 1.75, 16.1, 17.5, detail, { color: CREAM, dark: SHADE, light: PALE });
  for (const k of [-2.45, 2.45]) stud(out, 'trim', F, u + k - 0.35, u + k + 0.35, 7.1, Y.order, 0, 0.18, CREAM, { top: false });
}
/** Two rows of leaves and corner scrolls round a Corinthian capital. */
function acanthus(out, c, r, y, h) {
  for (const [row, n] of [[0, 8], [1, 8]])
    for (const k of range(n)) {
      const F = tangent(c, r + row * 0.04, ((k + row / 2) * 360) / n),
        a = y + row * h * 0.3,
        b = a + h * 0.38;
      const [p, q, s, t, tip] = [F.P(-0.2, a, 0.06), F.P(0.2, a, 0.06), F.P(0.17, b, 0.16), F.P(-0.17, b, 0.16), F.P(0, b - 0.06, 0.32)];
      quad4(out, 'trim', p, q, s, t, LEAF);
      face(out, 'trim', [t, s, tip], [F.normal[0], 0.4, F.normal[1]], PALE);
    }
  for (const k of range(4)) {
    const F = tangent(c, r, 45 + k * 90);
    stud(out, 'trim', F, -0.13, 0.13, y + h * 0.72, y + h, 0, 0.5, PALE, { bottom: true });
  }
}
/** The portico: six Corinthian columns, balustrade, the glazed loggia behind, pediment. */
function portico(out, detail) {
  const F = BOW,
    mid = (P0 + P1) / 2,
    half = (P1 - P0) / 2,
    sides = pick(detail, 4, 6, 10, 18);
  const us = range(6).map((i) => P0 + 1.05 + (i * (P1 - P0 - 2.1)) / 5);
  for (const u of us) {
    const [x, z] = at(u, D - 1.05);
    if (detail > 1) {
      stud(out, 'trim', F, u - 0.95, u + 0.95, Y.podium, 7.15, D - 2, D - 0.1, PALE);
      quad4(out, 'trim', F.P(u + 0.95, Y.podium, D - 2), F.P(u - 0.95, Y.podium, D - 2), F.P(u - 0.95, 7.15, D - 2), F.P(u + 0.95, 7.15, D - 2), PALE);
    }
    column(out, [x, z], 0.74, detail > 1 ? 7.15 : Y.podium, Y.order, detail, { color: PALE, tip: PALE, cap: 1.75, sides });
    if (detail > 2) acanthus(out, [x, z], 0.66, Y.order - 1.75, 1.5);
  }
  for (const u of [P0 + 0.75, P1 - 0.75]) pilaster(out, F, u, 0.6, detail > 1 ? 7.15 : Y.podium, Y.order, 0.35, detail, { color: PALE, tip: PALE, leaf: LEAF, cap: 1.75, base: 0.6 });
  // Ceiling with coffers.
  face(out, 'trim', [F.P(P0, Y.order, 0), F.P(P1, Y.order, 0), F.P(P1, Y.order, D), F.P(P0, Y.order, D)], DOWN, CREAM);
  if (detail > 2)
    for (const i of range(5)) {
      const u = (us[i] + us[i + 1]) / 2;
      face(out, 'trim', [F.P(u - 1.5, Y.order - 0.06, 0.9), F.P(u + 1.5, Y.order - 0.06, 0.9), F.P(u + 1.5, Y.order - 0.06, D - 2), F.P(u - 1.5, Y.order - 0.06, D - 2)], DOWN, SHADE);
      face(out, 'trim', [F.P(u - 0.6, Y.order - 0.12, 1.5), F.P(u + 0.6, Y.order - 0.12, 1.5), F.P(u + 0.6, Y.order - 0.12, D - 2.6), F.P(u - 0.6, Y.order - 0.12, D - 2.6)], DOWN, PALE);
    }
  // Balustrades between the pedestals and at the ends.
  if (detail > 1) {
    for (const i of range(5)) balustrade(out, [at(us[i] + 0.95, D - 0.25), at(us[i + 1] - 0.95, D - 0.25)], Y.podium, 1.15, detail, { color: PALE, dark: DEEP, thick: 0.45, step: 0.42, every: 9 });
    balustrade(out, [at(P0 + 0.1, 0.2), at(P0 + 0.1, D - 2)], Y.podium, 1.15, detail, { color: PALE, dark: DEEP, thick: 0.45, step: 0.42, every: 9 });
    balustrade(out, [at(P1 - 0.1, D - 2), at(P1 - 0.1, 0.2)], Y.podium, 1.15, detail, { color: PALE, dark: DEEP, thick: 0.45, step: 0.42, every: 9 });
  } else stud(out, 'trim', F, P0 + 0.3, P1 - 0.3, Y.podium, 7.1, D - 0.6, D - 0.3, PALE);
  // Iron and glass front of the Crush Room, with round heads at its ends.
  const [a, b, d] = [P0 + 2, P1 - 2, 2.3];
  if (detail < 2) stud(out, 'glass', F, a, b, Y.podium, 12, 0, d, GLASS);
  else {
    stud(out, 'glass', F, a, b, Y.podium, 11, 0, d, GLASS, { top: false });
    face(out, 'metal', [F.P(a, 11, d), F.P(b, 11, d), F.P(b, 12.5, 0), F.P(a, 12.5, 0)], UP, DARK);
    for (const [u, dir] of [[a, -1], [b, 1]]) face(out, 'glass', [F.P(u, 11, 0), F.P(u, 11, d), F.P(u, 12.5, 0)], [dir * F.along[0], 0, dir * F.along[1]], GLASS);
    stud(out, 'metal', F, a - 0.1, b + 0.1, 10.8, 11.1, d - 0.1, d + 0.25, DARK, { bottom: true });
    for (const i of range(5)) {
      const c = a + ((i + 0.5) * (b - a)) / 5,
        w = (b - a) / 10 - 0.35;
      if (detail < 3) { flat(out, 'glass', F, c - w, c + w, 7.4, 10.5, d + 0.05, PANE2); continue; }
      const O = arch(c, w, 6.9, 9, 1.4, 4),
        I = arch(c, w - 0.18, 6.9, 9, 1.25, 4);
      reveal(out, 'metal', F, O, I, d + 0.14, d + 0.14, DARK);
      pane(out, 'glass', F, I, d + 0.05, PANE2);
      for (const k of [-0.6, -0.2, 0.2, 0.6]) flat(out, 'metal', F, c + k * w - 0.04, c + k * w + 0.04, 6.9, 9.9, d + 0.09, IRON);
      for (const y of [7.6, 8.3, 9]) flat(out, 'metal', F, c - w + 0.18, c + w - 0.18, y - 0.04, y + 0.04, d + 0.1, IRON);
      stud(out, 'metal', F, c - w - 0.45, c - w - 0.2, Y.podium, 10.8, d, d + 0.18, DARK);
    }
    if (detail > 2) for (const i of range(26)) face(out, 'metal', [F.P(a + 0.4 + i * ((b - a - 0.8) / 25), 11.05, d), F.P(a + 0.5 + i * ((b - a - 0.8) / 25), 11.05, d), F.P(a + 0.5 + i * ((b - a - 0.8) / 25), 12.55, 0), F.P(a + 0.4 + i * ((b - a - 0.8) / 25), 12.55, 0)], UP, LEAD);
  }
  // Reliefs and round lights above it.
  for (const i of range(5)) {
    const c = a + ((i + 0.5) * (b - a)) / 5,
      w = (b - a) / 10 - 0.3;
    if (detail > 1) relief(out, F, c - w, c + w, 13, 14.7, detail, { color: CREAM, dark: SHADE, light: PALE });
    oculus(out, F, c, 16.2, 0.55, 0.55, detail, { rim: 0.22, color: PALE, glass: BLACK, d: 0.16 });
  }
  if (detail > 1) stud(out, 'trim', F, P0 + 1.4, P1 - 1.4, 15, 15.2, 0, 0.18, PALE, { bottom: detail > 2 });
  pediment(out, F, mid, half + 0.95, Y.cornice, Y.ridge - Y.cornice, D + 0.95, 9, detail, { stone: CREAM, color: PALE, roof: LEAD, roofSlot: 'metal', t: 0.75, set: 0.7, wallSlot: 'stucco' });
  // Red banners on slanting poles.
  if (detail > 1)
    for (const u of [us[1], us[4]]) {
      const [p, q] = [F.P(u, 6.6, D + 0.1), F.P(u, 8.8, D + 3.4)];
      beam(out, 'metal', p, q, 0.1, 0.1, PALE);
      const [s, t] = [F.P(u, 7.6, D + 1.7), F.P(u, 8.65, D + 3.2)];
      for (const dir of [-1, 1]) face(out, 'trim', [s, t, [t[0], t[1] - 2.9, t[2]], [s[0], s[1] - 2.9, s[2]]], [F.along[0] * dir, 0, F.along[1] * dir], RED);
    }
}
/** The theatre behind the portico: walls, attic, roof. */
function theatre(out, detail) {
  wallRun(out, 'stucco', BODY, Y.podium, Y.order, CREAM);
  wallRun(out, 'stucco', PLAN, Y.order, Y.cornice, PALE);
  podium(out, detail);
  entablature(out, PLAN, detail);
  sideBay(out, 2.85, -1, detail);
  sideBay(out, W - 2.85, 1, detail);
  portico(out, detail);
  const attic = offset(BODY, -1, false);
  wallRun(out, 'stucco', attic, Y.cornice, Y.attic, CREAM);
  if (detail > 1) sweep(out, 'trim', attic, [[0, Y.attic - 0.5], [0.22, Y.attic - 0.35], [0.22, Y.attic], [-0.5, Y.attic]], PALE, { closed: false });
  cap(out, 'metal', attic, Y.attic - (detail > 1 ? 0.05 : 0), LEAD);
  // Groups of figures at the corners of the attic.
  if (detail > 0)
    for (const u of [1.7, W - 1.7]) {
      const c = at(u, -1.9);
      if (detail > 1) block(out, 'trim', c[0] - 0.9, c[1] - 0.9, c[0] + 0.9, c[1] + 0.9, Y.attic - 0.05, Y.attic + 0.7, PALE);
      for (const [k, h] of detail > 1 ? [[-0.45, 1.7], [0.45, 2.1]] : [[0, 2.6]]) figure(out, [c[0] + k, Y.attic + (detail > 1 ? 0.7 : 0), c[1]], h, detail, { color: SHADE });
    }
  // Blind windows on Floral Street.
  const S = wallFace(at(W, 0), REAR[0]);
  if (detail > 1) {
    stud(out, 'trim', S, 0, S.length, Y.podium, 7.1, 0, 0.14, PALE);
    for (const u of [0.55, 6.4, 19.4, 32.6, 35]) stud(out, 'trim', S, u - 0.4, u + 0.4, 7.1, Y.order, 0, 0.16, CREAM, { top: false });
  }
  for (const c of [9.4, 16.4, 22.6, 29.6])
    for (const u of [c - 1, c + 1])
      for (const y of [7.8, 13]) {
        if (detail < 2) flat(out, 'trim', S, u - 0.7, u + 0.7, y, y + 4, 0.12, SHADE);
        else win(out, S, u, y, 1.2, 4, detail, { color: PALE, glass: SHADE, glassSlot: 'trim', bar: PALE, bars: [0, 3], frame: 0.2, shadow: SHADE, sill: false });
      }
}
/** The fly tower: a panelled cream box with a cornice, corner groups on the parapet. */
function flyTower(out, detail) {
  const R = rect(10, -30.9, 48.3, -4.1);
  wallRun(out, 'stucco', [[48.3, -3.9], [48.3, -31.2]], FOOT, 18, CREAM);
  if (detail > 0) {
    const G = wallFace([48.3, -3.9], [48.3, -31.2]);
    for (const u of [4, 11, 16, 23]) flat(out, 'glass', G, u - 1.4, u + 1.4, 0, 4, 0.13, DARK);
    if (detail > 1) {
      stud(out, 'trim', G, 0, G.length, 4.4, 4.9, 0, 0.2, PALE, { bottom: true });
      stud(out, 'trim', G, 0, G.length, 17.4, 18, 0, 0.3, PALE, { bottom: true });
      for (const u of [3.4, 8.5, 13.6, 18.7, 23.8]) for (const y of [6.4, 12]) win(out, G, u, y, 1.7, 3.8, detail, { color: PALE, glass: SHADE, glassSlot: 'trim', bar: PALE, bars: [1, 3], frame: 0.22, shadow: SHADE });
    }
  }
  extrude(out, 'stucco', R, 18, Y.fly, FLY, { topSlot: 'metal', topColor: LEAD });
  sweep(out, 'trim', R, [[0, 38.8], [0.2, 39], [0.2, 39.4], [0.7, 39.9], [0.7, 40.4], [0, 40.5]], PALE);
  if (detail < 1) return;
  sweep(out, 'trim', R, [[0, Y.fly], [0.15, Y.fly], [0.15, 43], [-0.4, 43], [-0.4, Y.fly]], PALE);
  const sides = R.map((p, i) => wallFace(p, R[(i + 1) % 4]));
  for (const F of sides) {
    const n = F.length > 30 ? 6 : 4;
    if (detail > 1) {
      for (const k of range(n + 1)) stud(out, 'trim', F, (k * (F.length - 1.2)) / n, (k * (F.length - 1.2)) / n + 1.2, 24.2, 38.8, 0, 0.18, PALE, { top: false });
      stud(out, 'trim', F, 0, F.length, 28, 28.5, 0, 0.26, PALE, { bottom: detail > 2 });
    }
    if (detail > 2)
      for (const k of range(n)) {
        const [a, b] = [(k * (F.length - 1.2)) / n + 1.75, ((k + 1) * (F.length - 1.2)) / n - 0.55];
        for (const [u0, u1, y0, y1] of [[a, a + 0.16, 29.3, 38], [b - 0.16, b, 29.3, 38], [a, b, 29.3, 29.46], [a, b, 37.84, 38]]) stud(out, 'trim', F, u0, u1, y0, y1, 0, 0.1, PALE, { bottom: true });
      }
  }
  for (const [x, z] of offset(R, -1.1))
    for (const [a, b, h] of detail > 1 ? [[-0.55, 0.3, 2.3], [0.55, -0.3, 2.3]] : [[0, 0, 2.4]]) {
      if (detail > 1) block(out, 'trim', x + a - 0.4, z + b - 0.4, x + a + 0.4, z + b + 0.4, Y.fly, 43.5, PALE);
      figure(out, [x + a, detail > 1 ? 43.5 : 43, z + b], h, detail, { color: SHADE });
    }
  if (detail > 1) for (const x of [18, 29, 40]) block(out, 'metal', x - 2, -21, x + 2, -14, Y.fly, 42.9, LEAD);
}
/** The Floral Hall: cast-iron arcades with a glass barrel roof, on the dark podium of 1999. */
function floralHall(out, detail) {
  const [x0, x1, z0, z1] = [-12.4, 10.85, 6.3, 32.8],
    [mx, r, spring] = [-0.72, 8.2, 14];
  block(out, 'metal', x0, z1 - 0.2, 10.8, 38.1, FOOT, 5, DARK);
  block(out, 'glass', x0, z0, x1, z1, 4.8, spring, PANE2, { topSlot: 'metal', topColor: LEAD });
  const F = facade([x0, z1], [1, 0]),
    n = pick(detail, 6, 8, 14, 24);
  const L = x1 - x0,
    c = mx - x0;
  const Q = facade([x0, 38.1], [1, 0]);
  if (detail > 1) {
    for (const u of [2.2, 5.8, 9.4, 13, 16.6]) {
      flat(out, 'metal', Q, u - 1.25, u + 1.25, 0.9, 3.7, 0.06, BLACK);
      if (detail > 2) flat(out, 'trim', Q, u - 1, u + 1, 1.1, 3.5, 0.12, u > 8 && u < 14 ? RED : LEAD);
    }
    stud(out, 'metal', Q, 0, 23.2, 4.75, 5.02, 0, 0.14, LEAD, { bottom: true });
    stud(out, 'metal', Q, 18.6, 23.2, 0, 3.6, 0, 0.12, BLACK);
  }
  // Barrel: glass skin and its glazed gables.
  const A = roundArch(r, n);
  for (let i = 0; i + 1 < A.length; i++) {
    const [p, q] = [A[i], A[i + 1]];
    quad4(out, 'glass', [mx + p[0], spring + p[1], z1], [mx + q[0], spring + q[1], z1], [mx + q[0], spring + q[1], z0], [mx + p[0], spring + p[1], z0], i % 2 && detail > 1 ? PANE : PANE2);
  }
  pane(out, 'glass', F, A.map(([u, y]) => [c + u, spring + y]), 0.02, PANE);
  const K = facade([mx + r, z0], [-1, 0]);
  pane(out, 'glass', K, A.map(([u, y]) => [r + u, spring + y]), 0.02, PANE2);
  // Front: outer and inner iron arches with radial bars.
  const band = (R0, R1, d, m, color = IRON) => {
    const [o, i] = [roundArch(R1, m), roundArch(R0, m)].map((l) => l.map(([u, y]) => [c + u, spring + y]));
    reveal(out, 'trim', F, o, i, d, d, color);
    if (detail > 2) {
      reveal(out, 'trim', F, o, o, 0, d, color);
      reveal(out, 'trim', F, i, i, d, 0.02, color);
    }
  };
  band(r - 0.9, r + 0.12, 0.3, n);
  if (detail > 0) band(3.4, 4.2, 0.28, Math.max(4, n / 2));
  const spokes = pick(detail, 0, 5, 11, 15);
  for (const k of range(spokes)) {
    const a = (Math.PI * (k + 1)) / (spokes + 1),
      w = k % 2 && detail > 1 ? 0.05 : 0.1;
    const p = (R, s) => [c - R * Math.cos(a) + s * w * Math.sin(a), spring + R * Math.sin(a) + s * w * Math.cos(a)];
    pane(out, 'trim', F, [p(4.2, -1), p(r - 0.9, -1), p(r - 0.9, 1), p(4.2, 1)], 0.16, IRON);
    if (detail > 2) pane(out, 'trim', F, [p(0.6, -0.8), p(3.4, -0.8), p(3.4, 0.8), p(0.6, 0.8)], 0.16, IRON);
  }
  if (detail > 2) {
    band(5.55, 5.65, 0.17, n);
    // Pierced rings in the big arch.
    for (const k of range(34)) {
      const a = (Math.PI * (k + 0.5)) / 34;
      pane(out, 'glass', F, ring(c - (r - 0.4) * Math.cos(a), spring + (r - 0.4) * Math.sin(a), 0.17, 0.17, 5), 0.33, PANE2);
    }
  }
  // Ribs over the barrel and the cresting.
  const ribs = pick(detail, 0, 0, 7, 14);
  for (const k of range(ribs + 1)) {
    if (!ribs) break;
    const z = z0 + ((z1 - z0 - 0.2) * k) / ribs,
      m = detail > 2 ? 14 : 8,
      a = roundArch(r + 0.1, m);
    for (let i = 0; i < m; i++) {
      const [p, q] = [a[i], a[i + 1]];
      quad4(out, 'trim', [mx + p[0], spring + p[1], z + 0.16], [mx + q[0], spring + q[1], z + 0.16], [mx + q[0], spring + q[1], z], [mx + p[0], spring + p[1], z], IRON);
    }
  }
  if (detail > 1) for (const t of [0.35, 0.8, 1.2, Math.PI / 2, 1.94, 2.34, 2.79]) {
    const p = (s) => [mx - (r + 0.08) * Math.cos(t + s), spring + (r + 0.08) * Math.sin(t + s)];
    const [a, b] = [p(-0.008), p(0.008)];
    quad4(out, 'trim', [a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0], [a[0], a[1], z0], IRON);
  }
  // Arcade of six arches, clustered piers, pierced frieze.
  const arches = [1.95, 5.05, 9.75, 13.45, 18.15, 21.3];
  for (const u of arches) {
    if (detail < 2) { if (detail) flat(out, 'glass', F, u - 1.3, u + 1.3, 5.6, 11.8, 0.1, GLASS); continue; }
    const m = detail > 2 ? 6 : 3,
      O = arch(u, 1.5, 5, 10.7, 1.5, m),
      I = arch(u, 1.25, 5, 10.7, 1.25, m);
    pane(out, 'glass', F, I, 0.06, GLASS);
    reveal(out, 'trim', F, O, I, 0.2, 0.2, IRON);
    if (detail < 3) continue;
    reveal(out, 'trim', F, O, O, 0, 0.2, IRON);
    for (const k of [-0.75, -0.25, 0.25, 0.75]) flat(out, 'trim', F, u + k * 1.0 - 0.035, u + k * 1.0 + 0.035, 5, 11.4, 0.12, IRON);
    for (const y of [6.6, 7.95, 8.15, 9.4]) flat(out, 'trim', F, u - 1.25, u + 1.25, y - 0.04, y + 0.04, 0.13, IRON);
  }
  if (detail > 1) {
    for (const u of [0.15, 3.5, 7.0, 11.6, 16.2, 19.72, L - 0.15]) stud(out, 'trim', F, u - 0.2, u + 0.2, 5, 12.5, 0, 0.3, IRON, { top: false });
    stud(out, 'trim', F, -0.15, L + 0.05, 12.4, 12.7, 0, 0.42, IRON, { bottom: true });
    stud(out, 'trim', F, -0.05, L, 12.7, 13.6, 0, 0.22, IRON, { top: false });
    stud(out, 'trim', F, -0.2, L + 0.05, 13.6, 13.95, 0, 0.5, IRON, { bottom: true });
    if (detail > 2) {
      for (const k of range(30)) pane(out, 'glass', F, ring(0.5 + k * ((L - 1) / 29), 13.15, 0.24, 0.24, 6), 0.27, PANE2);
      for (const u of [1.0, 2.9, 4.1, 6, 8.7, 10.8, 12.4, 14.5, 17.1, 19.2, 20.3, 22.3]) pane(out, 'glass', F, ring(u, 11.95, 0.2, 0.2, 5), 0.06, GLASS);
    }
  } else sweep(out, 'trim', [[x0, z0], [x0, z1], [x1, z1]], [[0.1, 12.3], [0.35, 13.9], [0, 14]], IRON, { closed: false });
  // Dark glass stair on the Russell Street side.
  block(out, 'glass', -16.6, z0, x0, z1 + 0.6, FOOT, 18, rgb('4c6a62'), { topSlot: 'metal', topColor: LEAD });
  if (detail > 1) {
    const G = facade([-16.6, z1 + 0.6], [1, 0]);
    for (const y of [0, 3, 6, 9, 12, 15, 17.8]) flat(out, 'metal', G, 0, 4.2, y, y + 0.16, 0.06, DARK);
    for (const u of [0, 1.35, 2.7, 4.06]) flat(out, 'metal', G, u, u + 0.12, FOOT, 18, 0.07, DARK);
  }
}
/** Window bays of the new building along a wall: `rows` of [y, height]. */
function grid(out, F, rows, detail, { step = 4.55, w = 1.7, from = 0, to = F.length, color = SASH } = {}) {
  const n = Math.max(1, Math.round((to - from) / step));
  for (const [y, h] of rows)
    for (const k of range(n)) {
      const u = from + ((k + 0.5) * (to - from)) / n;
      if (detail < 2) flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.12, GLASS);
      else win(out, F, u, y, w, h, detail, { color: STONE, glass: GLASS, bar: color, bars: [1, 1], frame: 0.2, shadow: SHADE });
    }
}
/** One wing of the Piazza front from a to b: arcade, slots, two storeys, loggia, copper roof. Its ground lies at -1.2. */
function arcade(out, a, b, detail, { deep = 6, ends = [true, true], join = [0, 0] } = {}) {
  const F = wallFace(a, b),
    L = F.length,
    n = Math.round((L - 1.6) / 4.55),
    G0 = -1.2;
  const foot = 4.2,
    top = 16;
  // Where the wings meet, everything behind the front runs on into the corner.
  const l = (d, e = 0) => -e - d * join[0],
    r = (d, e = 0) => L + e + d * join[1];
  // Front wall over the columns, its soffit and the shops behind.
  flat(out, 'stone', F, 0, L, foot, top, 0, STONE);
  face(out, 'trim', [F.P(0, foot, 0), F.P(L, foot, 0), F.P(r(4.4), foot, -4.4), F.P(l(4.4), foot, -4.4)], DOWN, PALE);
  flat(out, 'glass', F, l(4.4), r(4.4), FOOT, foot, -4.4, BLACK);
  face(out, 'stone', [F.P(0, G0 + 0.32, 0.5), F.P(L, G0 + 0.32, 0.5), F.P(r(4.4), G0 + 0.32, -4.4), F.P(l(4.4), G0 + 0.32, -4.4)], UP, SHADE);
  flat(out, 'stone', F, 0, L, FOOT, G0 + 0.32, 0.5, SHADE);
  const spots = range(n + 1).map((k) => 0.8 + (k * (L - 1.6)) / n);
  for (const [k, u] of spots.entries()) {
    const p = F.P(u, 0, -0.55);
    if (detail < 2) {
      stud(out, 'stone', F, u - 0.4, u + 0.4, G0, foot, -0.9, -0.1, STONE, { top: false });
      continue;
    }
    if ((k === 0 && ends[0]) || (k === n && ends[1])) {
      stud(out, 'stone', F, u - 0.8, u + 0.8, G0, foot, -1.4, 0.02, STONE, { top: false });
      continue;
    }
    const s = pick(detail, 4, 4, 8, 12);
    lathe(out, 'stone', [p[0], p[2]], detail > 2 ? [[G0 + 0.32, 0.62, 0.62], [G0 + 0.6, 0.62, 0.62], [G0 + 0.75, 0.48, 0.48], [3.4, 0.42, 0.42], [3.5, 0.5, 0.5], [3.8, 0.62, 0.62], [foot, 0.62, 0.62]] : [[G0, 0.5, 0.5], [foot, 0.44, 0.44]], s, STONE, { capTop: false });
  }
  // Shop fronts.
  if (detail > 1)
    for (let k = 0; k < n; k++) {
      const [u0, u1] = [spots[k] + 0.75, spots[k + 1] - 0.75];
      stud(out, 'metal', F, u0, u1, G0 + 0.32, 3.1, -4.4, -4, DARK);
      flat(out, 'glass', F, u0 + 0.2, u1 - 0.2, G0 + 0.8, 2.5, -3.94, rgb('a9a48f'));
      if (detail > 2) flat(out, 'metal', F, (u0 + u1) / 2 - 0.06, (u0 + u1) / 2 + 0.06, G0 + 0.8, 2.5, -3.88, DARK);
    }
  // Slots of the mezzanine, strings, windows.
  for (let k = 0; k < n; k++) {
    const u = (spots[k] + spots[k + 1]) / 2;
    if (detail > 0) flat(out, 'glass', F, u - 1.05, u + 1.05, 5.2, 6.3, detail > 1 ? 0.03 : 0.12, BLACK);
    if (detail > 2) for (const [p, q, y, Y1] of [[-1.2, -1.05, 5.05, 6.45], [1.05, 1.2, 5.05, 6.45], [-1.2, 1.2, 6.3, 6.45], [-1.2, 1.2, 5.05, 5.2]]) stud(out, 'stone', F, u + p, u + q, y, Y1, 0, 0.12, STONE, { bottom: true });
    for (const [y, h] of [[7.6, 2], [11.2, 2.7]]) {
      if (detail < 2) flat(out, 'glass', F, u - 0.9, u + 0.9, y, y + h, 0.12, GLASS);
      else win(out, F, u, y, 1.6, h, detail, { color: STONE, glass: GLASS, bar: SASH, bars: [1, 1], frame: 0.16, depth: 0.1, shadow: SHADE });
    }
  }
  if (detail > 1) {
    stud(out, 'stone', F, 0, L, 4.55, 4.75, 0, 0.12, STONE, { bottom: true });
    stud(out, 'stone', F, 0, L, 6.85, 7.05, 0, 0.12, STONE, { bottom: true });
    stud(out, 'stone', F, 0, L, 14.8, 15.1, 0, 0.3, PALE, { bottom: true });
    if (detail > 2) courses(out, F, 0, L, 7.1, 14.7, 3, { color: JOINT, h: 0.76, w: 2.4, t: 0.05, gaps: range(n).flatMap((k) => [[(spots[k] + spots[k + 1]) / 2, 1.05, 7.3, 8.8], [(spots[k] + spots[k + 1]) / 2, 1.05, 10.9, 13.2]]) });
  }
  // Loggia: parapet, square piers, dark depth, copper roof.
  const y = 19;
  flat(out, 'glass', F, l(4.2), r(4.2), top, y + 0.3, -4.2, BLACK);
  face(out, 'stone', [F.P(0, top, 0), F.P(L, top, 0), F.P(r(4.2), top, -4.2), F.P(l(4.2), top, -4.2)], UP, SHADE);
  if (detail > 1) {
    for (const u of spots) {
      block3(out, F, u - 0.36, u + 0.36, top, y, -0.75, -0.02, STONE);
    }
    if (detail > 2) {
      stud(out, 'metal', F, 0.8, L - 0.8, top + 1, top + 1.08, -0.3, -0.22, DARK, { bottom: true });
      flat(out, 'metal', F, 0.8, L - 0.8, top + 0.1, top + 0.95, -0.26, rgb('7d8a86'));
      for (let k = 0; k < n; k++) flat(out, 'stone', F, spots[k] + 1, spots[k + 1] - 1, top + 0.2, 18.2, -4.1, k % 2 ? OCHRE : GLASS);
    }
  } else for (const u of spots) stud(out, 'stone', F, u - 0.4, u + 0.4, top, y, -0.7, -0.1, STONE, { top: false });
  face(out, 'metal', [F.P(l(-0.7, 0.2), y + 0.3, 0.7), F.P(r(-0.7, 0.2), y + 0.3, 0.7), F.P(r(deep, 0.2), 20.6, -deep), F.P(l(deep, 0.2), 20.6, -deep)], UP, COPPER);
  face(out, 'trim', [F.P(l(-0.7, 0.2), y, 0.7), F.P(r(-0.7, 0.2), y, 0.7), F.P(r(4.2, 0.2), y, -4.2), F.P(l(4.2, 0.2), y, -4.2)], DOWN, OAK);
  flat(out, 'metal', F, l(-0.7, 0.2), r(-0.7, 0.2), y, y + 0.3, 0.7, COPPER);
  for (const [u, s, j] of [[-0.2, -1, join[0]], [L + 0.2, 1, join[1]]]) if (!j) face(out, 'metal', [F.P(u, y, 0.7), F.P(u, y + 0.3, 0.7), F.P(u, 20.6, -deep), F.P(u, y, -deep)], [F.along[0] * s, 0, F.along[1] * s], COPPER);
  if (detail > 2) for (const k of range(Math.round(L / 1.2))) {
    const u = (k + 0.5) * 1.2;
    face(out, 'metal', [F.P(u - 0.05, y + 0.36, 0.7), F.P(u + 0.05, y + 0.36, 0.7), F.P(u + 0.05, 20.66, -deep), F.P(u - 0.05, 20.66, -deep)], UP, rgb('759269'));
  }
}
/** A pier standing free on a wall line: all four faces. */
function block3(out, F, a, b, y, Y1, d0, d1, color) {
  stud(out, 'stone', F, a, b, y, Y1, d0, d1, color, { top: false });
  quad4(out, 'stone', F.P(b, y, d0), F.P(a, y, d0), F.P(a, Y1, d0), F.P(b, Y1, d0), color);
}
/** A hipped roof cut off flat, with standing seams. */
function mansard(out, x0, z0, x1, z1, y, Y1, inset, detail, { lantern = false } = {}) {
  const lo = rect(x0, z0, x1, z1),
    hi = rect(x0 + inset, z0 + inset, x1 - inset, z1 - inset);
  sweep(out, 'metal', lo, [[0.35, y - 0.3], [0.35, y], [0, y]], SLATE);
  for (const i of range(4)) {
    const j = (i + 1) % 4,
      P = (p, h) => [p[0], h, p[1]];
    quad4(out, 'metal', P(lo[i], y), P(lo[j], y), P(hi[j], Y1), P(hi[i], Y1), SLATE);
    if (detail < 3) continue;
    const F = wallFace(lo[i], lo[j]),
      m = Math.round(F.length / 1.3);
    for (const k of range(m)) {
      const u = ((k + 0.5) * F.length) / m,
        t = Math.min(1, Math.min(u, F.length - u) / inset);
      const at3 = (e, r) => F.P(u + e, y + (Y1 - y) * r + 0.07, -inset * r);
      face(out, 'metal', [at3(-0.05, 0), at3(0.05, 0), at3(0.05, t), at3(-0.05, t)], [F.normal[0], 1, F.normal[1]], RIB);
    }
  }
  cap(out, 'metal', hi, Y1, LEAD);
  if (lantern && detail > 0) block(out, 'metal', x0 + inset + 0.6, z0 + inset + 0.6, x1 - inset - 0.6, z1 - inset - 0.6, Y1, Y1 + 0.7, RIB, { topColor: LEAD });
}
/** The buildings of 1999 round the theatre. */
function extension(out, detail) {
  const [a, b, c] = [[-59.6, -19.1], [-21.9, -16], [-16, -75.5]];
  arcade(out, c, b, detail, { ends: [true, false], join: [0, 1] });
  arcade(out, b, a, detail, { ends: [false, true], join: [1, 0] });
  // James Street end of the arcade: great arch and the royal arms.
  const E = wallFace([-9.3, -74.9], c);
  const L = E.length;
  const H = arch(L / 2, 2.1, -1.2, 2.3, 2.1, detail > 2 ? 7 : 3);
  if (detail > 1) {
    pierced(out, 'stone', E, 0, L, -1.2, 16, H, 0, STONE);
    reveal(out, 'stone', E, H, H, 0, -0.9, STONE);
    const O = arch(L / 2, 2.45, -1.2, 2.3, 2.45, detail > 2 ? 7 : 3);
    reveal(out, 'stone', E, O, H, 0.12, 0.12, PALE);
    reveal(out, 'stone', E, O, O, 0, 0.12, PALE);
    flat(out, 'stone', E, 0, L, FOOT, -0.88, 0.02, SHADE);
    relief(out, E, L / 2 - 1.7, L / 2 + 1.7, 9, 12.2, detail, { color: STONE, dark: JOINT, light: PALE });
    stud(out, 'stone', E, 0, L, 5.6, 5.85, 0, 0.18, PALE, { bottom: true });
    stud(out, 'stone', E, 0, L, 14.8, 15.1, 0, 0.3, PALE, { bottom: true });
    for (const u of [0.36, L - 0.36]) block3(out, E, u - 0.36, u + 0.36, 16, 19, -0.75, -0.02, STONE);
  } else {
    flat(out, 'stone', E, 0, L, FOOT, 16, 0, STONE);
    if (detail) flat(out, 'glass', E, L / 2 - 2, L / 2 + 2, -1.2, 3.8, 0.12, BLACK);
  }
  // Russell Street end, the wall to the corner of Bow Street, and Bow Street itself.
  const corner = [-65, 38.3];
  const R1 = [-60.1, -12.7],
    N0 = [-54.8, 39.4],
    N1 = [-48.1, 40],
    N2 = [-40.1, 40.3],
    N3 = [-16.7, 40.3];
  const RW = wallFace(R1, corner),
    RE = wallFace(a, R1);
  wallRun(out, 'stone', [a, R1], FOOT, 19, STONE);
  wallRun(out, 'stone', [R1, corner, N0, N1], FOOT, 20.8, STONE);
  grid(out, RE, [[7.6, 2], [11.2, 2.7]], detail, { step: 5 });
  grid(out, RW, [[4.7, 2.2], [8.6, 2.4], [12.4, 2.4], [16.2, 2.4]], detail);
  const NB = wallFace(corner, N0),
    NC = wallFace(N0, N1),
    ND = wallFace(N2, N3);
  grid(out, NB, [[4.7, 2.2], [8.6, 2.4], [12.4, 2.4], [16.2, 2.4]], detail, { step: 4.4 });
  grid(out, NC, [[8.6, 2.4], [12.4, 2.4], [16.2, 2.4]], detail, { step: 6 });
  wallRun(out, 'stone', [N1, [-48.1, 35.9], [-40.1, 35.9], N2], FOOT, 20.8, STONE);
  block(out, 'metal', -48.1, 35.9, -40.1, 39.1, 5, 8.2, DARK, { bottom: true });
  wallRun(out, 'stone', [N2, N3, [-16.6, 33]], FOOT, 20.2, STONE);
  if (detail > 1) sweep(out, 'trim', [N2, N3], [[0, 19.6], [0.3, 19.7], [0.3, 20.2], [-0.5, 20.2]], PALE, { closed: false });
  for (const [k, u] of [2.4, 7, 11.7, 16.4, 21].entries()) {
    if (detail < 1) break;
    if (detail < 2) { flat(out, 'glass', ND, u - 0.6, u + 0.6, 6, 17.6, 0.12, GLASS); continue; }
    for (const [y, h] of [[0.3, 3.2], [6, 3.6], [10.8, 3], [15, 2.6]]) win(out, ND, u, y, k % 2 ? 1.2 : 1.8, h, detail, { color: STONE, glass: GLASS, bar: DARK, bars: [1, 0], frame: 0.12, depth: 0.1, shadow: SHADE, sill: y > 1 });
  }
  for (const [F, m] of [[RW, 11], [NB, 2]])
    for (const k of range(m)) {
      if (detail < 1) break;
      const u = ((k + 0.5) * F.length) / m;
      flat(out, 'glass', F, u - 1.7, u + 1.7, -1, 3.2, 0.13, BLACK);
      if (detail < 2) continue;
      stud(out, 'metal', F, u - 1.8, u + 1.8, 2.5, 3.2, 0, 0.22, DARK, { bottom: true });
      if (detail > 2) for (const e of [-1.75, 0, 1.75]) stud(out, 'metal', F, u + e - 0.07, u + e + 0.07, -1, 2.5, 0, 0.2, DARK, { top: false });
    }
  if (detail > 1) {
    const path = [a, R1, corner, N0, N1];
    sweep(out, 'trim', path.slice(1), [[0, 3.7], [0.18, 3.75], [0.18, 4], [0, 4.05]], PALE, { closed: false });
    sweep(out, 'trim', path.slice(1), [[0, 19.6], [0.35, 19.75], [0.35, 20.1], [0, 20.2]], PALE, { closed: false });
    sweep(out, 'trim', path.slice(1), [[0, 20.8], [-0.4, 20.8], [-0.4, 20]], PALE, { closed: false });
    if (detail > 2) courses(out, RW, 0, RW.length, 4.1, 19.5, 2, { color: JOINT, h: 0.8, t: 0.05, gaps: range(11).flatMap((k) => [4.7, 8.6, 12.4, 16.2].map((y) => [((k + 0.5) * RW.length) / 11, 1.12, y - 0.3, y + 1.6])) });
  }
  cap(out, 'metal', [[-60, -13.3], corner, N0, N1, [-48.1, 35.9], [-40.1, 35.9], N2, N3, [-16.6, 33], [-16.6, -10.3]], 20, LEAD);
  // Set-back storey and the great hipped roof over the Russell Street side.
  block(out, 'stone', -55.9, -6.6, -16.6, 35.6, 20, 26, OCHRE, { top: false });
  mansard(out, -55.9, -6.6, -16.6, 35.6, 26, 29.8, 11.2, detail);
  const hall = rect(-55.9, -6.6, -16.6, 35.6).map((p, i, l) => wallFace(p, l[(i + 1) % 4]));
  if (detail > 0) for (const F of hall) flat(out, 'glass', F, 1.2, F.length - 1.2, 21.6, 24.4, 0.13, GLASS);
  if (detail > 1) for (const F of hall) for (const k of range(Math.round(F.length / 2.3))) flat(out, 'metal', F, 1.2 + k * 2.3 - 0.06, 1.2 + k * 2.3 + 0.06, 21.6, 24.4, 0.18, DARK);
  if (detail > 0) block(out, 'stone', -58.1, 21.3, -54.6, 27.8, 20, 28.4, STONE, { topSlot: 'metal', topColor: LEAD });
  // Loggia storey behind the James Street side, with three hipped roofs.
  block(out, 'stucco', -14.8, -56, 10.4, 5, 16, 27.7, OCHRE, { topSlot: 'metal', topColor: LEAD });
  for (const [z0, z1] of [[-14.9, 0.6], [-31.2, -15.3], [-47.6, -31.6]]) mansard(out, -9, z0, 9.9, z1, 27.7, 31.7, 4.2, detail, { lantern: true });
  const V = wallFace([-14.8, -56], [-14.8, 5]);
  if (detail > 0) flat(out, 'glass', V, 1, V.length - 1, 22, 25, 0.13, GLASS);
  if (detail > 1) {
    for (const k of range(27)) flat(out, 'metal', V, 1 + k * 2.27 - 0.06, 1 + k * 2.27 + 0.06, 22, 25, 0.18, DARK);
    stud(out, 'metal', V, 0, V.length, 25.2, 25.5, 0, 1.5, LEAD, { bottom: true });
  }
  // Louvred plant tower.
  block(out, 'stucco', -6.6, -54.7, 7.4, -47.1, 27, 33.7, FLY, { topSlot: 'metal', topColor: LEAD });
  block(out, 'metal', -6, -54.2, 6.8, -47.6, 33.7, 36.2, LEAD);
  if (detail > 1) for (const F of rect(-6, -54.2, 6.8, -47.6).map((p, i, l) => wallFace(p, l[(i + 1) % 4]))) for (const k of range(detail > 2 ? 9 : 4)) flat(out, 'metal', F, 0.2, F.length - 0.2, 33.9 + (k * 2.2) / (detail > 2 ? 9 : 4), 34.02 + (k * 2.2) / (detail > 2 ? 9 : 4), 0.07, RIB);
  // James Street and the stage building on Floral Street.
  const J = [[-9.3, -74.9], [6.6, -73.1], [14.4, -72.4], [48.9, -69.2], [48.3, -30]].reverse();
  const S0 = wallFace(J[1], J[2]),
    S1 = wallFace(J[2], J[4]),
    S2 = wallFace(J[0], J[1]);
  wallRun(out, 'stone', [J[2], J[4]], FOOT, 20.8, STONE);
  block(out, 'stucco', -9.9, -69, 9.4, -55, 20, 27.4, OCHRE, { topSlot: 'metal', topColor: LEAD });
  cap(out, 'metal', [J[2], J[4], [-15.8, -56], [14.4, -56]].reverse(), 20.4, LEAD);
  grid(out, S1, [[4.7, 2.3], [8.6, 2.3], [12.4, 2.3], [16.2, 2.3]], detail, { step: 4.4, to: S1.length - 0.6 });
  wallRun(out, 'stucco', [J[0], J[1], J[2]], FOOT, 27.8, CREAM);
  cap(out, 'metal', [[14.4, -72.4], [10, -30], [48.3, -30], [48.9, -69.2]], 27.2, LEAD);
  flat(out, 'stucco', wallFace([14.4, -72.4], [10.2, -30]), 0, 42.5, 20, 27.8, 0, CREAM);
  if (detail > 1) sweep(out, 'trim', [J[0], J[1], J[2]], [[0, 26.6], [0.5, 27], [0.5, 27.5], [0, 27.6], [0, 27.8], [-0.4, 27.8], [-0.4, 27]], PALE, { closed: false });
  if (detail > 1) sweep(out, 'trim', [J[0], J[1], J[2]], [[0, 4.4], [0.2, 4.5], [0.2, 4.9], [0, 5]], PALE, { closed: false });
  grid(out, S0, [[6, 2.6], [10, 2.6], [14, 2.6], [18, 2.6], [22, 2.6]], detail, { step: 4.4, w: 1.6, color: IRON });
  grid(out, S2, [[6, 2.6], [10, 2.6], [14, 2.6], [18, 2.6], [22, 2.6]], detail, { step: 5, w: 1.6, color: IRON });
  for (const [F, m] of [[S0, 7], [S1, 5], [S2, 7]])
    for (const k of range(m)) {
      if (detail < 1) break;
      const u = ((k + 0.5) * F.length) / m;
      flat(out, 'glass', F, u - 1.5, u + 1.5, 0, 3.6, 0.13, k % 3 === 1 ? DARK : BLACK);
      if (detail > 2) stud(out, 'trim', F, u - 1.7, u + 1.7, 3.6, 3.85, 0, 0.2, PALE, { bottom: true });
    }
  // Drum roof of the rehearsal studio.
  const T = 28;
  for (const i of range(pick(detail, 2, 4, 8, 12))) {
    const m = pick(detail, 2, 4, 8, 12),
      q = (k) => {
        const t = -1 + (2 * k) / m;
        return [T + t * 14, 27.4 + 3.4 * Math.sqrt(1 - t * t * 0.92) - 0.9];
      };
    const [p, r] = [q(i), q(i + 1)];
    quad4(out, 'metal', [p[0], p[1], -36], [r[0], r[1], -36], [r[0], r[1], -66], [p[0], p[1], -66], LEAD);
  }
  for (const [z, d] of [[-36, 1], [-66, -1]]) {
    const m = pick(detail, 2, 4, 8, 12),
      pts = range(m + 1).map((k) => { const t = -1 + (2 * k) / m; return [T + t * 14, 27.4 + 3.4 * Math.sqrt(1 - t * t * 0.92) - 0.9, z]; });
    face(out, 'stucco', [[T - 14, 27, z], ...pts, [T + 14, 27, z]], [0, 0, d], CREAM);
  }
}
/** The Bridge of Aspiration: 23 square portals, each turned a little further, with glass between. */
function bridge(out, detail) {
  if (detail < 1) return;
  const [p, q] = [[48.4, -37.3], [56.1, -33]],
    y = 15.6,
    n = pick(detail, 0, 4, 12, 23),
    s = 1.55;
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    dir = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
    side = [-dir[1], dir[0]];
  const corner = (t, k, e, r = s) => {
    const a = Math.PI / 4 + (k * Math.PI) / 2 + (t * Math.PI) / 2,
      [u, v] = [Math.cos(a) * r * Math.SQRT2, Math.sin(a) * r * Math.SQRT2];
    const w = t * l + e;
    return [p[0] + dir[0] * w + side[0] * u, y + v, p[1] + dir[1] * w + side[1] * u];
  };
  const quad = (pts, slot, color) => {
    const m = [0, 1, 2].map((i) => pts.reduce((acc, v) => acc + v[i], 0) / 4),
      t = (m[0] - p[0]) * dir[0] + (m[2] - p[1]) * dir[1];
    face(out, slot, pts, [m[0] - p[0] - dir[0] * t, m[1] - y, m[2] - p[1] - dir[1] * t], color);
  };
  for (const i of range(n)) {
    const [t0, t1] = [i / n, (i + 1) / n];
    for (const k of range(4)) {
      quad([corner(t0, k, 0), corner(t0, k + 1, 0), corner(t1, k + 1, 0), corner(t1, k, 0)], 'glass', k % 2 ? PANE2 : FROST);
      if (detail < 2) continue;
      const w = detail > 2 ? 0.13 : 0.2;
      quad([corner(t0, k, 0, s + 0.14), corner(t0, k + 1, 0, s + 0.14), corner(t0, k + 1, w, s + 0.14), corner(t0, k, w, s + 0.14)], 'metal', IRON);
      if (detail > 2) for (const [e, d] of [[0, -1], [w, 1]]) face(out, 'trim', [corner(t0, k, e, s - 0.02), corner(t0, k + 1, e, s - 0.02), corner(t0, k + 1, e, s + 0.14), corner(t0, k, e, s + 0.14)], [dir[0] * d, 0, dir[1] * d], d > 0 ? OAK : IRON);
    }
  }
}
function build(out, detail) {
  theatre(out, detail);
  flyTower(out, detail);
  floralHall(out, detail);
  extension(out, detail);
  bridge(out, detail);
}
/** From far off: portico block, fly tower, glass barrel, the long wings with their roofs. */
function skyline(out) {
  extrude(out, 'stucco', BODY, FOOT, Y.attic, CREAM, { topSlot: 'metal', topColor: LEAD });
  wallRun(out, 'stucco', PLAN.slice(1, 7), FOOT, Y.podium, CREAM);
  cap(out, 'stucco', PLAN.slice(2, 6), Y.podium, SHADE);
  sweep(out, 'trim', PLAN.slice(1, 7), [[0, Y.order], [0.6, Y.cornice], [-0.5, Y.cornice]], PALE, { closed: false });
  face(out, 'trim', PLAN.slice(2, 6).map(([x, z]) => [x, Y.order, z]), DOWN, CREAM);
  for (const i of range(6)) flat(out, 'trim', BOW, P0 + 0.4 + i * 4.8, P0 + 1.8 + i * 4.8, Y.podium, Y.order, D - 0.3, PALE);
  flat(out, 'glass', BOW, P0 + 2, P1 - 2, Y.podium, 12, 0.3, GLASS);
  pediment(out, BOW, (P0 + P1) / 2, (P1 - P0) / 2 + 0.6, Y.cornice, Y.ridge - Y.cornice, D + 0.6, 6, 0, { stone: PALE, color: PALE, roof: LEAD, roofSlot: 'metal' });
  flyTower(out, 0);
  const [mx, r] = [-0.72, 8.2];
  block(out, 'metal', -12.4, 32, 10.8, 38.1, FOOT, 5, DARK);
  block(out, 'glass', -16.6, 6.3, 10.85, 32.8, FOOT, 14, PANE2, { topSlot: 'metal', topColor: LEAD });
  const A = roundArch(r, 6);
  for (let i = 0; i < 6; i++) quad4(out, 'glass', [mx + A[i][0], 14 + A[i][1], 32.8], [mx + A[i + 1][0], 14 + A[i + 1][1], 32.8], [mx + A[i + 1][0], 14 + A[i + 1][1], 6.3], [mx + A[i][0], 14 + A[i][1], 6.3], PANE);
  pane(out, 'glass', facade([mx, 32.8], [1, 0]), A.map(([u, y]) => [u, 14 + y]), 0, IRON);
  const [a, b, c] = [[-59.6, -19.1], [-21.9, -16], [-16, -75.5]];
  const RING = [c, b, a, [-60.1, -12.7], [-65, 38.3], [-48.1, 40], [-16.7, 40.3], [-16.6, -2], [14.4, -2], [14.4, -72.4]];
  extrude(out, 'stone', RING, FOOT, 20.4, STONE, { topSlot: 'metal', topColor: COPPER });
  for (const [p, q] of [[c, b], [b, a]]) {
    const F = wallFace(p, q);
    for (const [y, h] of [[-1, 5.2], [16, 3]]) flat(out, 'glass', F, 0.8, F.length - 0.8, y, y + h, 0.3, BLACK);
    flat(out, 'glass', F, 1.6, F.length - 1.6, 8, 13.6, 0.3, rgb('b1aba0'));
  }
  block(out, 'stone', -55.9, -6.6, -16.6, 35.6, 20, 26, OCHRE, { top: false });
  mansard(out, -55.9, -6.6, -16.6, 35.6, 26, 29.8, 11.2, 0);
  block(out, 'stucco', -14.8, -56, 10.4, 5, 16, 27.7, OCHRE, { topSlot: 'metal', topColor: LEAD });
  for (const [z0, z1] of [[-14.9, 0.6], [-31.2, -15.3], [-47.6, -31.6]]) mansard(out, -9, z0, 9.9, z1, 27.7, 31.7, 4.2, 0);
  block(out, 'stucco', -6.6, -54.7, 7.4, -47.1, 27, 36, FLY, { topSlot: 'metal', topColor: LEAD });
  extrude(out, 'stucco', [[14.4, -72.4], [10, -30], [48.3, -30], [48.9, -69.2]], FOOT, 28.6, CREAM, { topSlot: 'metal', topColor: LEAD });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stucco', 'stone', 'metal', 'trim', 'glass'] });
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
