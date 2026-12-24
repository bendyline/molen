/**
 * Harrods, Brompton Road, London: the department store on its own block in Knightsbridge. The terracotta fronts of
 * C. W. Stephens (1894-1912) face Brompton Road, the north end of Hans Crescent and of Hans Road: shop windows under
 * green awnings, a storey of wide metal windows, flats with oriels above, a pediment and a ribbed dome in the middle,
 * a copper mansard at one corner and a lantern turret at the other. Louis Blanc's fronts of 1929-30 go round the rest
 * of the block: giant pilasters, bronze windows, a dark cornice and a set-back attic.
 *
 * Frame (footprint.json): +Z looks north-west over Brompton Road, +X south-west to Hans Road, -X to Hans Crescent, -Z
 * to Basil Street. Y = 0 is the pavement on Brompton Road; the ground falls 1.5 m towards the south corner. Plan: the
 * mapped outline; heights scaled from photographs. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** A stone vase or ball finial. */
const vase = (out, [x, z], y, h, detail, color, slot = 'trim') =>
  detail < 3
    ? lathe(out, slot, [x, z], [[y, h * 0.12, h * 0.12], [y + h * 0.5, h * 0.2, h * 0.2], [y + h, 0, 0]], 4, color)
    : lathe(out, slot, [x, z], [[y, h * 0.17, h * 0.17], [y + h * 0.18, h * 0.08, h * 0.08], [y + h * 0.5, h * 0.2, h * 0.2], [y + h * 0.66, h * 0.09, h * 0.09], [y + h * 0.82, h * 0.13, h * 0.13], [y + h, 0, 0]], 6, color);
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
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.84 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const TERRA = rgb('d09f69'),
  PALE = rgb('dcb07b'),
  SHADE = rgb('a97c50'),
  TILE = rgb('b9855a'),
  BUFF = rgb('d6b083'),
  RED = rgb('ad6650'),
  FLUTE = rgb('8a4c3b'),
  BRONZE = rgb('5f473d'),
  UMBER = rgb('46352f'),
  GRANITE = rgb('3a3b41'),
  BAND = rgb('5a5c63'),
  COPPER = rgb('86b39c'),
  VERDE = rgb('6d9883'),
  LEAD = rgb('8f9394'),
  SLATE = rgb('5d6166'),
  GLASS = rgb('56656b'),
  FROST = rgb('8fa0a3'),
  SHOP = rgb('6b5842'),
  FRAME = rgb('332c2b'),
  AWN = rgb('2f6442'),
  AWN2 = rgb('27553a'),
  GOLD = rgb('e2b65c'),
  WHITE = rgb('f0efe9'),
  BLUE = rgb('26365f'),
  CROSS = rgb('b03038');

const FOOT = -2.8;
const BASE = 9.9;
/** The terracotta run at the pavement: Hans Crescent, Brompton Road, Hans Road. */
const T = [[-70.1, -68.8], [-63.4, -2.2], [-60.6, 1.1], [66, 1.1], [69.4, -2.4], [62.5, -43.8]];
/** The later run: Hans Road, Basil Street, Hans Crescent. */
const G = [[62.5, -43.8], [56.5, -81.7], [53, -98.5], [47.2, -111.2], [41, -120.7], [37.7, -124], [11.2, -143.8], [9.2, -146.6], [6, -144.3], [-40.9, -126.8], [-69.4, -114.6], [-71.5, -112.5], [-73.2, -110.1], [-73.6, -106.1], [-70.1, -68.8]];
/** The upper walls of the terracotta part, a little back from the shops. */
const UP1 = [[-69.4, -68.8], [-63.5, -9], [-61, 0.4], [-28.3, 0.4], [-28.3, -12], [28.3, -12], [28.3, 0.4], [63, 0.4], [66.9, -9], [61.8, -43.8]];
/** Their attic: flush on Brompton Road, behind slates and dormers on the side streets. */
const UP2 = [[-66.6, -68.3], [-60.9, -9], [-58.4, 0.4], [-28.3, 0.4], [-28.3, -12], [28.3, -12], [28.3, 0.4], [60.4, 0.4], [64.1, -9], [59, -44.3]];
const LEFT = [[-64.6, -14.4], [-63.4, -2.2], [-60.6, 1.1], [-49.8, 1.1], [-49.8, -14.4]];
const RIGHT = [[49.8, -18.4], [49.8, 1.1], [66, 1.1], [68.6, -2.4], [65.9, -18.4]];
const DOME = [0, -7.3];
const TUR = [66.2, -1.9];
const FRONT = wallFace([-60.6, 1.1], [66, 1.1]);
const X0 = 60.6;

/** Letters as strokes on a wall, one under the other. */
const GLYPH = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.38, 0.78, 0.38]],
  D: [[0, 0, 0, 1], [0, 1, 0.6, 1], [0.6, 1, 1, 0.6], [1, 0.6, 1, 0.4], [1, 0.4, 0.6, 0], [0.6, 0, 0, 0]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]],
  O: [[0.5, 1, 0, 0.65], [0, 0.65, 0, 0.35], [0, 0.35, 0.5, 0], [0.5, 0, 1, 0.35], [1, 0.35, 1, 0.65], [1, 0.65, 0.5, 1]],
  R: [[0, 0, 0, 1], [0, 1, 0.9, 0.95], [0.9, 0.95, 0.9, 0.55], [0.9, 0.55, 0, 0.48], [0.4, 0.5, 1, 0]],
  S: [[0.95, 0.9, 0.4, 1], [0.4, 1, 0.05, 0.75], [0.05, 0.75, 0.95, 0.28], [0.95, 0.28, 0.6, 0], [0.6, 0, 0, 0.1]],
};
function sign(out, F, u, top, detail) {
  const [w, h, step] = [0.85, 1.05, 1.42];
  if (detail < 2) return;
  flat(out, 'trim', F, u - 0.75, u + 0.75, top - 9.9, top + 0.2, 0.1, UMBER);
  [...'HARRODS'].forEach((c, i) => {
    const y = top - 1.1 - i * step;
    if (detail < 3) return flat(out, 'trim', F, u - w / 2, u + w / 2, y, y + h, 0.2, GOLD);
    for (const [a, b, p, q] of GLYPH[c]) {
      const [x0, y0, x1, y1] = [u + (a - 0.5) * w, y + b * h, u + (p - 0.5) * w, y + q * h];
      const l = Math.hypot(x1 - x0, y1 - y0),
        n = [(-(y1 - y0) / l) * 0.09, ((x1 - x0) / l) * 0.09];
      face(out, 'trim', [F.P(x0 - n[0], y0 - n[1], 0.2), F.P(x1 - n[0], y1 - n[1], 0.2), F.P(x1 + n[0], y1 + n[1], 0.2), F.P(x0 + n[0], y0 + n[1], 0.2)], out3(F), GOLD);
    }
  });
}
/** The royal arms between their supporters. */
function arms(out, F, u, y, detail) {
  if (detail < 2) return;
  pane(out, 'trim', F, ring(u, y, 1.5, 1.4, pick(detail, 6, 6, 8, 14)), 0.12, VERDE);
  if (detail < 3) return;
  hoop(out, 'trim', F, u, y, 0.7, 0.8, 0.14, 0.3, 14, GOLD);
  flat(out, 'trim', F, u - 0.45, u + 0.45, y - 0.5, y + 0.5, 0.2, CROSS);
  pane(out, 'trim', F, [[u - 0.4, y + 1.1], [u - 0.5, y + 1.75], [u, y + 1.5], [u + 0.5, y + 1.75], [u + 0.4, y + 1.1]], 0.24, GOLD);
  for (const s of [-1, 1]) pane(out, 'trim', F, ring(u + s * 1.25, y + 0.1, 0.32, 0.95, 8), 0.26, s < 0 ? GOLD : WHITE);
}

/** A half-dome of canvas over a shop window. */
function awning(out, F, u, half, detail, Y = 4.7) {
  const [y, deep, h] = [2.75, 1.75, Y - 2.75];
  const m = pick(detail, 2, 2, 4, 8),
    n = pick(detail, 1, 1, 2, 3);
  if (detail < 2) return face(out, 'metal', [F.P(u - half, y, deep), F.P(u + half, y, deep), F.P(u + half, Y, 0.1), F.P(u - half, Y, 0.1)], UP, AWN);
  const at = (i, k) => {
    const a = (Math.PI * i) / m,
      t = (Math.PI / 2) * (k / n);
    const c = Math.cos(t);
    return F.P(u - half * Math.sign(Math.cos(a)) * Math.sqrt(Math.abs(Math.cos(a))) * (0.75 + 0.25 * c), y + 0.25 + (h - 0.25) * Math.sin(t), 0.05 + deep * Math.sqrt(Math.sin(a)) * c);
  };
  for (const i of range(m)) {
    const tint = i % 2 ? AWN : AWN2;
    for (const k of range(n)) {
      const q = [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)];
      if (k === n - 1) tri(out, 'metal', q[0], q[1], F.P(u + (i + 0.5 - m / 2) * 0.01, Y, 0.05), tint);
      else quad4(out, 'metal', ...q, tint);
    }
    const [a, b] = [at(i, 0), at(i + 1, 0)];
    quad4(out, 'metal', [a[0], y, a[2]], [b[0], y, b[2]], b, a, detail > 2 && i % 2 ? AWN2 : AWN);
  }
  if (detail > 2) flat(out, 'trim', F, u - 0.75, u + 0.75, y + 0.36, y + 0.62, 0.08 + deep, GOLD);
}
/** Shop windows and the storey of wide metal windows over them; `list` holds [u, half width]. */
function arcade(out, F, list, detail) {
  const [low, spring, rise] = [5.6, 7.75, 1.05];
  list.forEach(([u, half], i) => {
    const a = i ? (list[i - 1][0] + list[i - 1][1] + u - half) / 2 : 0,
      b = i + 1 < list.length ? (list[i + 1][0] - list[i + 1][1] + u + half) / 2 : F.length;
    if (detail < 3) {
      flat(out, 'glass', F, u - half, u + half, 0.6, 3.9, 0.12, SHOP);
      pane(out, 'glass', F, detail < 2 ? [[u - half, low], [u - half, 8.4], [u + half, 8.4], [u + half, low]] : arch(u, half, low, spring, rise, 2), 0.12, FROST);
      if (detail > 1) {
        for (const s of [-1, 1]) flat(out, 'trim', F, u + (s * half) / 3 - 0.09, u + (s * half) / 3 + 0.09, low, 8.6, 0.2, FRAME);
        awning(out, F, u, half + 0.15, detail);
      }
      return;
    }
    const hole = arch(u, half, low, spring, rise, 4),
      sash = arch(u, half - 0.16, low + 0.16, spring, rise - 0.12, 4);
    pierced(out, 'stone', F, a, b, low, 9.25, hole, 0, TERRA);
    reveal(out, 'trim', F, hole, hole, 0, -0.4, SHADE);
    reveal(out, 'trim', F, arch(u, half + 0.22, low, spring, rise + 0.22, 4).slice(1, -1), hole.slice(1, -1), 0.1, 0.1, PALE);
    reveal(out, 'trim', F, hole, sash, -0.24, -0.24, FRAME);
    const m = half > 1.6 ? 3 : 1;
    for (const k of range(m)) {
      const v = m > 1 ? u + half * [-0.48, 0, 0.48][k] : u;
      if (m > 1 && k === 1) flat(out, 'trim', F, v - 0.05, v + 0.05, low, spring, -0.24, FRAME);
      else flat(out, 'trim', F, v - 0.1, v + 0.1, low, spring, -0.2, FRAME);
    }
    flat(out, 'trim', F, u - half + 0.1, u + half - 0.1, spring - 0.12, spring + 0.06, -0.18, FRAME);
    // Fan tracery in the head.
    const n = half > 1.6 ? 7 : 5;
    for (const k of range(n)) {
      const t = (Math.PI * (k + 1)) / (n + 1),
        [c, s] = [-Math.cos(t), Math.sin(t)];
      const tip = [u + c * half * 0.88, spring + s * (rise - 0.15)],
        g = 0.06;
      face(out, 'trim', [F.P(u + c * 0.25 - g, spring, -0.22), F.P(u + c * 0.25 + g, spring, -0.22), F.P(tip[0] + g, tip[1], -0.22), F.P(tip[0] - g, tip[1], -0.22)], out3(F), FRAME);
    }
    const pier = (at) => {
      stud(out, 'trim', F, at - 0.16, at + 0.16, low, 8.9, 0, 0.16, PALE, { bottom: false });
      stud(out, 'trim', F, at - 0.28, at + 0.28, 8.9, 9.25, 0, 0.3, PALE, { bottom: true });
    };
    if (i) pier(a);
    flat(out, 'glass', F, u - half, u + half, 0.7, 3.95, 0.06, SHOP);
    for (const s of [-1, 1]) stud(out, 'trim', F, u + s * (half + 0.12) - 0.12, u + s * (half + 0.12) + 0.12, 0, 4.7, 0, 0.2, UMBER, { top: false });
    awning(out, F, u, half + 0.2, detail);
  });
}
/** A window of three lights with a cornice under it. */
function lights(out, F, u, y, detail, { w = 3.3, h = 2.45, d = 0, two = false } = {}) {
  const half = w / 2;
  if (detail < 2) return flat(out, 'glass', F, u - half + 0.2, u + half - 0.2, y, y + h, d + 0.12, GLASS);
  const parts = two ? [[-0.5, -0.05], [0.05, 0.5]] : [[-0.5, -0.31], [-0.24, 0.24], [0.31, 0.5]];
  if (detail < 3) {
    flat(out, 'trim', F, u - half - 0.2, u + half + 0.2, y - 0.4, y + h + 0.3, d + 0.12, PALE);
    for (const [a, b] of parts) flat(out, 'glass', F, u + a * w, u + b * w, y, y + h, d + 0.24, GLASS);
    return;
  }
  const P = parts.map(([a, b]) => [u + a * w, u + b * w]);
  stud(out, 'trim', F, u - half - 0.22, u + half + 0.22, y + h, y + h + 0.32, d, d + 0.3, PALE, { bottom: true });
  stud(out, 'trim', F, u - half - 0.4, u + half + 0.4, y + h + 0.32, y + h + 0.5, d, d + 0.45, PALE, { bottom: true });
  stud(out, 'trim', F, u - half - 0.4, u + half + 0.4, y - 0.3, y, d, d + 0.5, PALE, { bottom: true });
  for (const s of [-1, 1]) stud(out, 'trim', F, u + s * (half - 0.1) - 0.16, u + s * (half - 0.1) + 0.16, y - 0.75, y - 0.3, d, d + 0.3, SHADE, { bottom: true, top: false });
  let e = u - half - 0.22;
  for (const [a, b] of [...P, [u + half + 0.22]]) {
    stud(out, 'trim', F, e, a, y, y + h, d, d + 0.2, PALE, { top: false });
    if (b === undefined) break;
    flat(out, 'glass', F, a, b, y, y + h, d + 0.05, GLASS);
    flat(out, 'trim', F, a, b, y + h * 0.5 - 0.06, y + h * 0.5 + 0.06, d + 0.12, FRAME);
    e = b;
  }
}
/** A canted oriel with its own foot and head. */
function oriel(out, F, u, y, detail, d = 0) {
  if (detail < 2) return lights(out, F, u, y, detail, { d });
  const plan = [F.P(u - 1.75, 0, d), F.P(u - 1.05, 0, d + 0.75), F.P(u + 1.05, 0, d + 0.75), F.P(u + 1.75, 0, d)].map((p) => [p[0], p[2]]);
  const h = 2.45;
  sweep(out, 'trim', plan, detail < 3 ? [[-0.5, y - 0.8], [0.1, y - 0.3], [0, y + h + 0.3, TERRA], [0.12, y + h + 0.5], [-0.4, y + h + 0.6]] : [[-0.55, y - 1], [-0.1, y - 0.5], [0.22, y - 0.38], [0.22, y - 0.12], [0, y - 0.1], [0, y + h + 0.25, TERRA], [0.24, y + h + 0.35], [0.24, y + h + 0.5], [-0.45, y + h + 0.66]], PALE, { closed: false });
  for (const i of range(3)) {
    const Q = wallFace(plan[i], plan[i + 1]),
      m = i === 1 ? 0.18 : 0.14;
    const cut = i === 1 && detail > 2 ? [[m, Q.length / 2 - 0.12], [Q.length / 2 + 0.12, Q.length - m]] : [[m, Q.length - m]];
    for (const [a, b] of cut) {
      flat(out, 'glass', Q, a, b, y, y + h, 0.06, GLASS);
      if (detail > 2) flat(out, 'trim', Q, a, b, y + h / 2 - 0.06, y + h / 2 + 0.06, 0.12, FRAME);
    }
  }
}
/** Three round-headed lights side by side. */
function triplet(out, F, u, y, h, detail, { d = 0, w = 0.85, gap = 1.15 } = {}) {
  if (detail < 2) return flat(out, 'glass', F, u - gap - w / 2, u + gap + w / 2, y, y + h - 0.2, d + 0.12, GLASS);
  for (const k of [-1, 0, 1]) {
    const line = (e) => arch(u + k * gap, w / 2 + e, y, y + h - w / 2, w / 2 + e, detail > 2 ? 3 : 2);
    pane(out, 'glass', F, line(0), d + 0.06, GLASS);
    reveal(out, 'trim', F, line(0.14), line(0), d + 0.18, d + 0.18, PALE);
    if (detail < 3) continue;
    reveal(out, 'trim', F, line(0), line(0), d + 0.18, d + 0.06, SHADE);
    flat(out, 'trim', F, u + k * gap - w / 2, u + k * gap + w / 2, y + h * 0.45, y + h * 0.45 + 0.1, d + 0.12, FRAME);
  }
  if (detail > 2) stud(out, 'trim', F, u - gap - w / 2 - 0.25, u + gap + w / 2 + 0.25, y - 0.22, y, d, d + 0.28, PALE, { bottom: true });
}
/** A stone dormer with a curved hood, standing on the wall in front of a mansard. */
function dormer(out, F, u, y, detail, { deep = 2.4, w = 2.3, h = 3.1 } = {}) {
  const half = w / 2;
  stud(out, 'trim', F, u - half, u + half, y, y + h, -deep, -0.12, TERRA);
  if (detail < 2) return flat(out, 'glass', F, u - 0.65, u + 0.65, y + 0.9, y + 2.5, 0.05, GLASS);
  win(out, F, u, y + 0.75, 1.3, 1.75, detail, { frame: 0.18, color: PALE, glass: GLASS, bar: FRAME, bars: [0, 1], d: -0.12, shadow: SHADE });
  const hood = [[u - half - 0.2, y + h - 0.1], ...bowed(half + 0.2, 0.85, detail > 2 ? 8 : 4).map(([a, b]) => [u + a, y + h + 0.15 + b]), [u + half + 0.2, y + h - 0.1]];
  pane(out, 'trim', F, hood, 0.2, PALE);
  reveal(out, 'trim', F, hood, hood, -deep * 0.8, 0.2, SHADE);
  if (detail < 3) return;
  hoop(out, 'trim', F, u, y + h + 0.42, 0.24, 0.24, 0.1, 0.32, 8, SHADE, 0.2);
  for (const s of [-1, 1]) {
    stud(out, 'trim', F, u + s * (half - 0.14) - 0.16, u + s * (half - 0.14) + 0.16, y + 0.3, y + h - 0.1, -0.12, 0.1, PALE, { bottom: true });
    pane(out, 'trim', F, s > 0 ? [[u + half, y], [u + half, y + 1.7], [u + half + 0.5, y + 0.9], [u + half + 0.8, y]] : [[u - half - 0.8, y], [u - half - 0.5, y + 0.9], [u - half, y + 1.7], [u - half, y]], -0.3, SHADE);
  }
  const v = F.P(u, 0, -0.3);
  vase(out, [v[0], v[2]], y + h + 0.95, 0.9, detail, PALE);
}
/** Posts with urns along a parapet. */
function posts(out, F, list, y, h, detail, d = -0.3) {
  if (detail < 2) return;
  for (const u of list) {
    const p = F.P(u, 0, d);
    block(out, 'trim', p[0] - 0.4, p[2] - 0.4, p[0] + 0.4, p[2] + 0.4, y, y + h, PALE);
    vase(out, [p[0], p[2]], y + h, 1.1, detail, PALE);
  }
}
const FLOORS = [10.75, 14.55, 18.2];
const CORNICE = [[0, 20.95], [0.18, 21.05], [0.18, 21.5, SHADE], [0.6, 21.7], [0.6, 21.95], [0, 22.1]];
const CORNICE2 = [[0, 20.95], [0.5, 21.6], [0.5, 21.95], [0, 22.1]];
const TOP = [[0, 24.5], [0.2, 24.6], [0.2, 24.8, SHADE], [0.55, 25], [0.55, 25.25], [-0.5, 25.35]];
const moulding = (detail) => pick(detail, null, null, CORNICE2, CORNICE);
const topping = (detail) => pick(detail, null, [[0, 24.7], [0.4, 25.2], [-0.5, 25.3]], [[0, 24.5], [0.5, 25], [0.5, 25.25], [-0.5, 25.35]], TOP);

/** Fluted pilaster of the corner pavilions. */
function strip(out, F, u, detail, y = BASE, Y = 20.95, half = 0.5) {
  if (detail < 2) return;
  pilaster(out, F, u, half, y, Y, 0.25, detail, { color: TERRA, tip: PALE, leaf: SHADE, cap: 0.9, base: detail > 2 ? 1.8 : 0 });
  if (detail > 2) for (const k of [-1, 0, 1]) flat(out, 'trim', F, u + k * 0.27 - 0.06, u + k * 0.27 + 0.06, y + 1.95, Y - 1, 0.3, SHADE);
}
/** A run between pavilions: oriels, an attic with triple windows, a parapet with raised blocks. */
function wing(out, F, bays, detail, { dormers = false } = {}) {
  for (const u of bays) {
    lights(out, F, u, FLOORS[0], detail, { w: 3 });
    oriel(out, F, u, FLOORS[1], detail);
    oriel(out, F, u, FLOORS[2], detail);
    if (!dormers) lights(out, F, u, 22.35, detail, { w: 2.9, h: 1.85, d: 0 });
  }
  const line = [F.P(0, 0, 0), F.P(F.length, 0, 0)].map((p) => [p[0], p[2]]);
  if (detail > 1) sweep(out, 'trim', line, moulding(detail), PALE, { closed: false });
  if (!dormers) {
    sweep(out, 'trim', line, topping(detail), PALE, { closed: false });
    if (detail < 2) return;
    balustrade(out, offset(line, -0.15, false), 25.3, 0.95, detail, { color: PALE, dark: SHADE, step: 0.6 });
    for (const [i, u] of bays.entries()) {
      stud(out, 'trim', F, u - 0.75, u + 0.75, 25.3, 26.6, -0.75, 0.05, PALE);
      if (detail > 2) pane(out, 'trim', F, ring(u, 26.6, 0.62, 0.5, 8), 0.02, i % 2 ? PALE : SHADE);
    }
    return;
  }
  // Slates behind a low parapet, with stone dormers.
  face(out, 'metal', [F.P(0, 22.05, -0.8), F.P(F.length, 22.05, -0.8), F.P(F.length, 25.6, -2.7), F.P(0, 25.6, -2.7)], UP, SLATE);
  face(out, 'metal', [F.P(0, 25.6, -2.7), F.P(F.length, 25.6, -2.7), F.P(F.length, 24.7, -6), F.P(0, 24.7, -6)], UP, LEAD);
  if (detail > 1) balustrade(out, offset(line, -0.1, false), 22.05, 0.9, detail, { color: PALE, dark: SHADE, step: 0.6 });
  for (const u of bays) dormer(out, F, u, 22, detail, { w: 2.6, h: 2.9 });
}
/** Two flanking runs of a corner pavilion's upper storeys. */
function flank(out, F, bays, strips, detail, { narrow = [], hood = bays } = {}) {
  for (const u of bays) {
    for (const y of FLOORS) lights(out, F, u, y, detail);
    triplet(out, F, u, 22.35, 1.95, detail);
  }
  for (const u of narrow) {
    for (const [i, y] of FLOORS.entries()) win(out, F, u, y, 1.25, 2.4, detail, { head: i === 1 ? 'round' : 'flat', frame: 0.2, color: PALE, glass: GLASS, bar: FRAME, bars: [0, 1], shadow: SHADE });
    win(out, F, u, 22.4, 1.2, 1.9, detail, { frame: 0.18, color: PALE, glass: GLASS, bar: FRAME, bars: [0, 1], shadow: SHADE });
  }
  for (const u of strips) {
    strip(out, F, u, detail);
    if (detail > 2) stud(out, 'trim', F, u - 0.42, u + 0.42, 22.1, 24.5, 0, 0.16, TERRA, { top: false });
  }
  for (const u of hood) dormer(out, F, u, 25.35, detail);
}
/** A pavilion's body, cornices, balustrade and copper roof. */
function pavilion(out, ringed, detail, { roof = true } = {}) {
  extrude(out, 'stone', ringed, detail > 2 ? BASE - 0.1 : 9.3, 25, TERRA, { topSlot: 'metal', topColor: LEAD });
  if (detail > 1) sweep(out, 'trim', ringed, moulding(detail), PALE);
  sweep(out, 'trim', ringed, topping(detail), PALE);
  if (detail > 1) balustrade(out, offset(ringed, -0.15), 25.3, 1.15, detail, { closed: true, color: PALE, dark: SHADE, step: 0.6 });
  if (!roof) return;
  sweep(out, 'metal', offset(ringed, -1.5), detail < 2 ? [[0, 25.2], [-1.7, 30]] : [[0, 25.2], [-0.45, 27.2, VERDE], [-1.1, 29], [-1.7, 30]], COPPER);
  const top = offset(ringed, -3.2);
  cap(out, 'metal', top, 30, LEAD);
  balustrade(out, offset(top, 0.25), 29.95, 1.25, detail, { closed: true, color: PALE, dark: SHADE, step: 0.6 });
  if (detail > 1)
    for (const p of offset(top, 0.1)) {
      block(out, 'trim', p[0] - 0.55, p[1] - 0.55, p[0] + 0.55, p[1] + 0.55, 29.95, 32.1, PALE, { bottom: false });
      vase(out, p, 32.1, 1.4, detail, PALE);
    }
}
/** The middle of the front: giant pilasters, an arched storey, the pediment. */
function centre(out, detail) {
  const [L, R, B] = [-28.5, 28.5, -17.5];
  const F = wallFace([L, 1.1], [R, 1.1]),
    m = (R - L) / 2;
  extrude(out, 'stone', [[L, B], [L, 1.1], [R, 1.1], [R, B]], detail > 2 ? BASE - 0.1 : 9.3, detail > 2 ? 22 : 27.7, TERRA, { topSlot: 'metal', topColor: LEAD });
  const side = [-24.3, -18.2, -12.1],
    cells = [...side, -6, 0, 6, ...side.map((v) => -v).reverse()];
  const edges = [-27.35, -21.25, -15.15, -9, -3, 3, 9, 15.15, 21.25, 27.35];
  if (detail > 2) {
    // The arched storey: a wall with nine arches before its back wall.
    for (const [a, b] of [[[L, B], [L, 1.1]], [[R, 1.1], [R, B]], [[R, B], [L, B]]]) wallRun(out, 'stone', [a, b], 22, 27.7, TERRA);
    for (const [a, b] of [[L, -27.35], [27.35, R]]) flat(out, 'stone', F, a + m, b + m, 22, 27.7, 0, TERRA);
    flat(out, 'stone', F, 0, 2 * m, 22, 27.7, -2.4, SHADE);
    for (const [i, x] of cells.entries()) {
      const mid = Math.abs(x) < 7,
        u = x + m;
      const half = mid ? 2.25 : 2.1,
        hole = arch(u, half, 22, 24.9, half, 6),
        back = mid ? -2.4 : -0.45;
      pierced(out, 'stone', F, edges[i] + m, edges[i + 1] + m, 22, 27.7, hole, 0, TERRA);
      reveal(out, 'trim', F, hole, hole, 0, back, SHADE);
      reveal(out, 'trim', F, arch(u, half + 0.3, 22, 24.9, half + 0.3, 6), hole, 0.15, 0.15, PALE);
      reveal(out, 'trim', F, arch(u, half + 0.3, 22, 24.9, half + 0.3, 6), arch(u, half + 0.3, 22, 24.9, half + 0.3, 6), 0, 0.15, PALE);
      stud(out, 'trim', F, u - 0.25, u + 0.25, 26.9, 27.75, 0, 0.4, PALE, { bottom: true });
      if (!mid) pane(out, 'stone', F, hole, back, TERRA);
      triplet(out, F, u, 22.5, 2.2, detail, { d: back, gap: 1.12, w: 0.8 });
      const g = [[u - 1.7, 24.95], [u - 0.9, 25.3], [u, 26.5], [u + 0.9, 25.3], [u + 1.7, 24.95]];
      pane(out, 'trim', F, g, back + 0.14, PALE);
      pane(out, 'trim', F, ring(u, 25.5, 0.35, 0.42, 8), back + 0.24, SHADE);
      if (mid) quad4(out, 'stone', F.P(u - half, 22.02, back), F.P(u - half, 22.02, 0), F.P(u + half, 22.02, 0), F.P(u + half, 22.02, back), SHADE);
    }
  } else
    for (const x of cells) {
      const u = x + m;
      if (detail < 2) flat(out, 'glass', F, u - 1.5, u + 1.5, 22.5, 26, 0.12, Math.abs(x) < 7 ? UMBER : GLASS);
      else {
        const h = arch(u, 2.1, 22.1, 24.8, 2.1, 3);
        reveal(out, 'trim', F, arch(u, 2.45, 22.1, 24.8, 2.45, 3), h, 0.2, 0.2, PALE);
        pane(out, 'stone', F, h, 0.08, SHADE);
        flat(out, 'glass', F, u - 1.35, u + 1.35, 22.5, 24.8, 0.2, GLASS);
      }
    }
  for (const x of cells) {
    const mid = Math.abs(x) < 7;
    for (const [i, y] of FLOORS.entries())
      if (mid && i) oriel(out, F, x + m, y, detail);
      else lights(out, F, x + m, y, detail, { w: mid ? 2.9 : 2.2, two: !mid });
    if (detail > 2 && !mid)
      for (const y of FLOORS.slice(1)) {
        stud(out, 'trim', F, x + m - 1.5, x + m + 1.5, y - 0.35, y + 0.1, 0.1, 0.8, PALE, { bottom: true });
        pane(out, 'trim', F, ring(x + m, y - 0.12, 0.9, 0.3, 10), 0.9, SHADE);
      }
  }
  for (const x of edges) {
    strip(out, F, x + m, detail, BASE, 20.95, 0.62);
    if (detail > 1) pilaster(out, F, x + m, 0.5, 22.1, 27.6, 0.3, detail, { color: TERRA, tip: PALE, leaf: SHADE, cap: 0.8, base: 0.4 });
    if (detail > 2 && Math.abs(x) < 10) {
      // Paired columns stand before the piers of the middle arches.
      for (const s of [-1, 1]) {
        const p = F.P(x + m + s * 0.42, 0, 0.55);
        column(out, [p[0], p[2]], 0.3, 14.6, 20.95, detail, { sides: 8, color: PALE, tip: SHADE });
      }
      stud(out, 'trim', F, x + m - 0.95, x + m + 0.95, 14, 14.6, 0, 1.05, PALE, { bottom: true });
    }
  }
  const box = [[L, B], [L, 1.1], [R, 1.1], [R, B]];
  if (detail > 1) sweep(out, 'trim', box, moulding(detail), PALE);
  sweep(out, 'trim', box, detail < 2 ? [[0, 27.4], [0.6, 28.2], [-0.5, 28.4]] : detail < 3 ? [[0, 27.5], [0.7, 28], [0.7, 28.3], [-0.5, 28.4]] : [[0, 27.5], [0.25, 27.6], [0.25, 27.85, SHADE], [0.8, 28.05], [0.8, 28.3], [-0.5, 28.4]], PALE);
  if (detail > 2) {
    brackets(out, F, 28.05, 0.45, 0.2, 0.7, 1.05, 0.3, PALE);
    cap(out, 'metal', box, 28.35, LEAD);
  }
  if (detail > 1) {
    balustrade(out, [[L + 0.1, B], [L + 0.1, 1], [-9.8, 1]], 28.35, 1.2, detail, { color: PALE, dark: SHADE, step: 0.6 });
    balustrade(out, [[9.8, 1], [R - 0.1, 1], [R - 0.1, B]], 28.35, 1.2, detail, { color: PALE, dark: SHADE, step: 0.6 });
    posts(out, F, [0.5, 7.2, 13.3, 2 * m - 13.3, 2 * m - 7.2, 2 * m - 0.5], 28.35, 1.6, detail, -0.4);
  }
  pediment(out, F, m, 9.4, 28.35, 5.6, 0.7, 5.5, detail, { stone: SHADE, color: PALE, roof: LEAD, roofSlot: 'metal', t: 0.85, set: 0.6 });
  if (detail > 2)
    for (const [x, h] of [[-6, 1.5], [-4.6, 2], [-3.2, 2.7], [-1.7, 3.3], [0, 3.9], [1.7, 3.3], [3.2, 2.7], [4.6, 2], [6, 1.5]]) figure(out, [x, 28.45, 1.15], h, detail, { color: x % 2 ? TERRA : PALE });
  for (const s of [-1, 1]) {
    const x = s * 10.6;
    block(out, 'trim', x - 0.95, -2, x + 0.95, 0.9, 28.2, 32.2, TERRA);
    if (detail < 2) continue;
    block(out, 'trim', x - 1.15, -2.2, x + 1.15, 1.1, 32.2, 32.6, PALE, { bottom: true });
    lathe(out, 'trim', [x, -0.5], [[32.6, 0.55, 0.55], [33.2, 0.36, 0.36], [35.4, 0.14, 0.14], [35.8, 0, 0]], pick(detail, 4, 4, 4, 8), TILE);
    if (detail > 2) win(out, wallFace([x - 0.95, 0.9], [x + 0.95, 0.9]), 0.95, 29.3, 0.8, 1.9, 3, { head: 'round', frame: 0.18, color: PALE, glass: SHADE, glassSlot: 'trim', bars: [0, 0] });
  }
}
/** The dome over the middle: octagonal drum, eight dormers, ribs, round windows, lantern. */
function dome(out, detail) {
  const [x, z] = DOME;
  const n = pick(detail, 8, 8, 16, 32),
    turn = Math.PI / 8;
  lathe(out, 'stone', DOME, detail < 2 ? [[27.5, 7.8, 7.8], [36.4, 7.8, 7.8]] : [[28.3, 7.8, 7.8], [35, 7.8, 7.8], [35.3, 8.2, 8.2], [35.9, 8.2, 8.2], [36.4, 7.6, 7.6]], 8, TERRA, { capTop: true, rotation: turn });
  const shell = [[36.4, 6.7], [38.7, 6.75], [40.9, 6.4], [43, 5.7], [45, 4.65], [46.7, 3.4], [48.2, 1.95]];
  const own = detail < 2 ? [shell[0], shell[2], shell[4], shell[6]] : shell;
  for (let i = 0; i + 1 < own.length; i++) lathe(out, 'metal', DOME, [[own[i][0], own[i][1], own[i][1]], [own[i + 1][0], own[i + 1][1], own[i + 1][1]]], n, i % 2 ? TERRA : TILE, { capTop: false, rotation: turn });
  if (detail < 2) return lathe(out, 'trim', DOME, [[48.2, 1.75, 1.75], [52.4, 1.6, 1.6], [54.8, 0, 0]], 6, TERRA);
  for (const k of range(8)) {
    const a = turn + (k * Math.PI) / 4,
      [s, c] = [Math.sin(a), Math.cos(a)];
    if (detail > 2) {
      for (let i = 0; i + 1 < shell.length; i++) {
        const [y, r] = shell[i],
          [Y, R] = shell[i + 1];
        const w = 0.34 - i * 0.03,
          e = 0.2;
        const at = (rad, up, v) => [x + s * rad + c * v, up, z + c * rad - s * v];
        quad4(out, 'trim', at(r + e, y, -w), at(r + e, y, w), at(R + e, Y, w), at(R + e, Y, -w), PALE);
        quad4(out, 'trim', at(r - 0.1, y, -w), at(r + e, y, -w), at(R + e, Y, -w), at(R - 0.1, Y, -w), SHADE);
        quad4(out, 'trim', at(r + e, y, w), at(r - 0.1, y, w), at(R - 0.1, Y, w), at(R + e, Y, w), SHADE);
      }
    }
    const deg = k * 45;
    const F = tangent(DOME, 7.05, deg);
    stud(out, 'trim', F, -1.45, 1.45, 36, 39.9, -1.6, 0, TERRA);
    win(out, F, 0, 36.9, 1.7, 2.1, detail, { frame: 0.2, color: PALE, glass: GLASS, bar: WHITE, bars: [1, 1], shadow: SHADE });
    const hood = [[-1.7, 39.8], ...bowed(1.7, 1, detail > 2 ? 8 : 4).map(([u, v]) => [u, 40 + v]), [1.7, 39.8]];
    pane(out, 'trim', F, hood, 0.25, PALE);
    reveal(out, 'trim', F, hood, hood, -1.6, 0.25, SHADE);
    const O = tangent(DOME, 5.75, deg);
    const eye = ring(0, 44, detail > 2 ? 0.75 : 0.7, 0.75, detail > 2 ? 12 : 6),
      lip = [...eye, eye[0]];
    reveal(out, 'trim', O, lip, lip, -1.3, 0, PALE);
    pane(out, 'glass', O, eye, -0.05, GLASS);
    if (detail < 3) continue;
    hoop(out, 'trim', F, 0, 40.4, 0.3, 0.3, 0.12, 0.36, 8, SHADE, 0.25);
    const D = tangent(DOME, 7.2, deg);
    relief(out, D, -2.1, 2.1, 30.4, 33.6, 2, { color: SHADE });
    for (const e of [-1, 1]) stud(out, 'trim', D, e * 2.55 - 0.3, e * 2.55 + 0.3, 28.4, 35, 0, 0.3, PALE, { top: false });
  }
  // Niches on buttresses at the four corners.
  for (const [k, deg] of [45, 135, 225, 315].entries()) {
    const F = tangent(DOME, 9.3, deg);
    stud(out, 'trim', F, -1.35, 1.35, 28.3, 34.6, -2.4, 0, TERRA);
    stud(out, 'trim', F, -1.6, 1.6, 34.6, 35.1, -2.4, 0.25, PALE, { bottom: true });
    if (detail > 2) win(out, F, 0, 30.2, 1.3, 3.4, 3, { head: 'round', frame: 0.24, color: PALE, glass: SHADE, glassSlot: 'trim', bars: [0, 0] });
    const p = F.P(0, 0, -1.1);
    vase(out, [p[0], p[2]], 35.1, 1.7, detail, k % 2 ? PALE : TILE);
  }
  const m = pick(detail, 6, 6, 8, 16);
  lathe(out, 'trim', DOME, [[48, 2.1, 2.1], [48.5, 2.25, 2.25], [48.9, 1.8, 1.8]], m, PALE, { capTop: true });
  if (detail < 3) lathe(out, 'trim', DOME, [[48.9, 1.35, 1.35], [51.7, 1.35, 1.35]], m, UMBER, { capTop: false });
  else {
    for (const k of range(8)) {
      const F = tangent(DOME, 1.5, k * 45);
      const h = arch(0, 0.36, 48.9, 50.9, 0.36, 3);
      pierced(out, 'trim', F, -0.62, 0.62, 48.9, 51.7, h, 0, TERRA);
      pierced(out, 'trim', F, -0.5, 0.5, 48.9, 51.7, h, -0.3, SHADE, true);
      reveal(out, 'trim', F, h, h, 0, -0.3, SHADE);
    }
  }
  lathe(out, 'trim', DOME, [[51.6, 1.6, 1.6], [51.8, 1.95, 1.95], [52.1, 1.95, 1.95], [52.4, 1.6, 1.6], [53.2, 1.35, 1.35], [53.9, 0.8, 0.8], [54.2, 0.3, 0.3], [54.5, 0.22, 0.22], [55, 0, 0]], m, TILE, { capBottom: true });
}
/** The lantern turret at the corner of Hans Road. */
function turret(out, detail) {
  const turn = Math.PI / 8,
    n = 8;
  const at = (rows, tint, slot = 'stone', o = {}) => lathe(out, slot, TUR, rows.map(([y, r]) => [y, r, r]), n, tint, { rotation: turn, capTop: false, ...o });
  if (detail < 2) {
    at([[9.5, 3.4], [30.6, 3.4], [33.8, 2]], TERRA);
    return at([[33.8, 1.5], [38.8, 1.5], [41.6, 0.4], [43.6, 0]], TILE, 'trim');
  }
  at([[detail > 2 ? 9.8 : 9.3, 3.4], [21, 3.4]], TERRA);
  at([[21, 3.4], [21.2, 3.7], [21.7, 4], [21.95, 4], [22.1, 3.4]], PALE, 'trim');
  at([[22.1, 3.4], [24.6, 3.4]], TERRA);
  at([[24.6, 3.4], [25, 3.95], [25.25, 3.95], [25.4, 3.3]], PALE, 'trim');
  at([[25.4, 3.3], [30, 3.3]], TERRA);
  at([[30, 3.3], [30.5, 3.9], [30.8, 3.9], [31, 3.1]], PALE, 'trim');
  at([[31, 3.1], [32.2, 2.95], [33.3, 2.4], [34, 1.8]], TILE, 'metal', { capTop: true });
  for (const deg of [-45, 0, 45, 90, 135]) {
    const F = tangent(TUR, 3.4 * Math.cos(turn), deg),
      H = tangent(TUR, 3.3 * Math.cos(turn), deg);
    if (deg !== 45 && deg !== 135 && deg !== -45) {
      for (const y of [...FLOORS, 22.2]) win(out, F, 0, y, 1.35, y > 22 ? 2 : 2.4, detail, { frame: 0.2, color: PALE, glass: GLASS, bar: FRAME, bars: [0, 1], shadow: SHADE });
    }
    win(out, H, 0, 26.3, 1.4, 2.1, detail, { frame: 0.2, color: PALE, glass: GLASS, bar: FRAME, bars: [1, 1], hood: detail > 2 ? 'bow' : 'none', shadow: SHADE });
  }
  const D = tangent(TUR, 3.4 * Math.cos(turn), 45);
  sign(out, D, 0, 20.6, detail);
  arms(out, D, 0, 23.4, detail);
  for (const k of range(8)) {
    const a = turn + (k * Math.PI) / 4;
    const p = (r) => [TUR[0] + r * Math.sin(a), TUR[1] + r * Math.cos(a)];
    vase(out, p(3.35), 30.95, 1.5, detail, PALE);
    if (detail > 2) {
      lathe(out, 'trim', p(1.4), [[34.2, 0.3, 0.3], [34.6, 0.22, 0.22], [37.5, 0.2, 0.2], [37.9, 0.34, 0.34]], 6, PALE, { capTop: false });
      vase(out, p(1.55), 38.7, 1.1, 2, PALE);
    }
  }
  at([[33.9, 1.9], [34.2, 1.9]], PALE, 'trim', { capTop: true });
  at([[34.2, detail > 2 ? 0.75 : 1.35], [37.9, detail > 2 ? 0.75 : 1.35]], UMBER, 'trim');
  at([[37.9, 1.75], [38.2, 2], [38.6, 2], [38.8, 1.4], [40.2, 1.2], [41.2, 0.65], [41.7, 0.25], [42.6, 0.2], [43.6, 0]], TILE, 'trim', { capBottom: true });
}
/** Blanc's fronts: granite shops, giant pilasters round bronze windows, a dark cornice, an attic set back. */
function giant(out, detail) {
  const core = offset(G, -0.5, false);
  wallRun(out, 'stone', G, FOOT, 5.5, GRANITE);
  wallRun(out, 'trim', core, 5.5, 22.4, BRONZE);
  sweep(out, 'trim', G, detail < 3 ? [[0, 5.5], [0.25, 5.6], [-0.55, 6.1]] : [[0, 5.5], [0.25, 5.6], [0.25, 5.95], [0.05, 6.05], [-0.55, 6.1]], detail < 3 ? UMBER : BRONZE, { closed: false });
  sweep(out, 'trim', G, pick(detail, null, [[0, 22.2], [0.2, 23.4], [1.5, 24.2], [-0.6, 24.5]], [[-0.55, 22.2], [0.1, 22.3], [0.1, 23.4], [1.5, 23.8], [1.5, 24.2], [-0.6, 24.5]], [[-0.55, 22.2], [0.1, 22.25], [0.1, 22.75], [0.25, 22.85], [0.25, 23.4], [0.6, 23.55], [1.45, 23.75], [1.6, 24.2], [-0.6, 24.5]]), UMBER, { closed: false });
  let count = 0;
  for (let i = 0; i + 1 < G.length; i++) {
    const F = wallFace(core[i], core[i + 1]),
      S = wallFace(G[i], G[i + 1]);
    const bays = Math.max(1, Math.round(F.length / 5.3)),
      w = F.length / bays;
    const late = i > 12;
    for (const b of range(bays)) {
      const u = (b + 0.5) * w,
        pier = Math.min(0.85, w * 0.18),
        half = w / 2 - pier;
      if (half < 0.4) continue;
      const slim = late && b % 3 !== 1;
      const h2 = slim ? half * 0.75 : half;
      for (const k of range(4)) {
        const y = 6.2 + k * 4.05;
        flat(out, 'glass', F, u - h2, u + h2, y, y + 2.95, 0.12, FROST);
        if (detail < 2) continue;
        const bars = detail > 2 ? (half > 1.3 ? [-0.55, 0.55] : [0]) : half > 1.3 ? [0] : [];
        for (const v of bars) flat(out, 'trim', F, u + v * h2 - 0.11, u + v * h2 + 0.11, y, y + 2.95, 0.24, BRONZE);
        if (detail < 3) continue;
        for (const v of [0.34, 0.67]) flat(out, 'trim', F, u - h2, u + h2, y + 2.95 * v - 0.05, y + 2.95 * v + 0.05, 0.2, BRONZE);
        if (k < 3) {
          flat(out, 'trim', F, u - h2 * 0.92, u + h2 * 0.92, y + 3.15, y + 3.85, 0.08, UMBER);
          flat(out, 'trim', F, u - h2 - 0.05, u + h2 + 0.05, y + 3.9, y + 4.05, 0.2, UMBER);
        }
      }
      if (S.length > 6) {
        const v = ((b + 0.5) * S.length) / bays;
        flat(out, 'glass', S, v - half - 0.3, v + half + 0.3, 0.7, 3.9, detail < 3 ? 0.12 : 0.06, SHOP);
        if (detail > 1) awning(out, S, v, half + 0.45, detail);
      }
    }
    for (const b of range(bays + (i + 2 === G.length ? 1 : 0))) {
      if (bays === 1 && F.length < 3.4 && i % 2) continue;
      const u = Math.min(F.length - 0.75, Math.max(0.75, b * w)),
        red = late ? true : count % 3 === 1;
      count++;
      if (detail < 2) {
        flat(out, 'stone', F, u - 0.8, u + 0.8, 6, 22.3, 0.35, red ? RED : BUFF);
        continue;
      }
      pilaster(out, F, u, 0.82, 6.05, 22.25, 0.55, detail, { color: red ? RED : BUFF, tip: BRONZE, leaf: UMBER, slot: 'trim', cap: 1.5, base: 1 });
      if (detail < 3) continue;
      if (red) for (const k of range(5)) flat(out, 'trim', F, u + (k - 2) * 0.29 - 0.05, u + (k - 2) * 0.29 + 0.05, 7.2, 20.5, 0.6, FLUTE);
      for (const s of [-1, 1]) stud(out, 'trim', F, u + s * 0.4 - 0.16, u + s * 0.4 + 0.16, 22.85, 23.6, 0.6, 1.6, BRONZE, { bottom: true, top: false });
    }
  }
  // Roof and attic.
  cap(out, 'metal', offset(G, -0.3, false), 24.45, LEAD);
  const attic = [...offset(G, -4.2, false).slice(0, -1), [-65.6, -66], [58.4, -48]];
  extrude(out, 'stone', attic.filter((_, i) => i !== 7), 24.3, 28.2, BUFF, { topSlot: 'metal', topColor: LEAD });
  if (detail > 1) {
    const path = offset(G, -4.2, false);
    for (let i = 0; i + 1 < path.length; i++) {
      const F = wallFace(path[i], path[i + 1]);
      const m = Math.floor(F.length / 6);
      for (const b of range(m)) {
        const u = ((b + 0.5) * F.length) / m;
        flat(out, 'glass', F, u - 1.2, u + 1.2, 25.3, 26.7, 0.1, GLASS);
        if (detail > 2) for (const s of [-1, 1]) flat(out, 'trim', F, u + s * 0.45 - 0.08, u + s * 0.45 + 0.08, 25.3, 26.7, 0.18, BRONZE);
      }
    }
  }
}
/** Things on the great flat roof. */
function rooftop(out, detail) {
  block(out, 'metal', -52, -82, -38, -68, 28, 34, SLATE, { topColor: LEAD });
  block(out, 'stone', -60.5, -57, -47, -45, 24.6, 29.6, BUFF, { topSlot: 'metal', topColor: LEAD });
  for (const [x0, z0, x1, z1] of [[-22, -60, 22, -46], [-28, -92, 30, -76], [-24, -120, 14, -106]]) {
    const y = z0 < -65 ? 28 : 24.6;
    if (detail < 2) block(out, 'metal', x0, z0, x1, z1, y, y + 2.4, LEAD, { topColor: SLATE });
    else {
      block(out, 'metal', x0, z0, x1, z1, y, y + 1.2, LEAD, { top: false });
      hipRoof(out, 'glass', x0, z0, x1, z1, y + 1.2, y + 3.6, FROST, { over: 0.2, thick: 0.15 });
    }
  }
}
/** The staff on the corner roof with the Union flag, and the slanting staffs over the shops. */
function flags(out, detail) {
  const c = [-56.4, -6.2];
  lathe(out, 'trim', c, [[29.8, 0.24, 0.24], [48, 0.12, 0.12]], pick(detail, 3, 3, 5, 8), WHITE);
  const [w, h, y] = [4.6, 2.5, 45.1];
  for (const s of [1, -1]) {
    const F = s > 0 ? facade([c[0] - w - 0.1, c[1]], [1, 0]) : facade([c[0] - 0.1, c[1]], [-1, 0]);
    flat(out, 'trim', F, 0, w, y, y + h, 0.02, BLUE);
    if (detail < 2) continue;
    if (detail > 2)
      for (const [a, b, p, q] of [[0, y, w, y + h], [0, y + h, w, y]]) {
        const l = Math.hypot(p - a, q - b),
          n = [(-(q - b) / l) * 0.2, ((p - a) / l) * 0.2],
          v = (t) => Math.min(y + h, Math.max(y, t));
        face(out, 'trim', [F.P(a - n[0], v(b - n[1]), 0.05), F.P(p - n[0], v(q - n[1]), 0.05), F.P(p + n[0], v(q + n[1]), 0.05), F.P(a + n[0], v(b + n[1]), 0.05)], [0, 0, s], WHITE);
      }
    for (const [g, d, tint] of [[0.42, 0.08, WHITE], [0.25, 0.11, CROSS]]) {
      flat(out, 'trim', F, w / 2 - g, w / 2 + g, y, y + h, d, tint);
      flat(out, 'trim', F, 0, w, y + h / 2 - g, y + h / 2 + g, d, tint);
    }
  }
  if (detail < 3) return;
  for (const x of [-46.5, -40, -33.6, -27.3, -21.2, -15.1, -9, 9, 15.1, 21.2, 27.3, 33.6, 40, 46.5]) beam(out, 'trim', [x, 10.1, 1.2], [x, 14, 5.2], 0.2, 0.2, WHITE);
}
/** The body behind the terracotta fronts up to the first cornice. */
function podium(out, detail) {
  wallRun(out, 'stone', T, FOOT, 5.6, GRANITE);
  if (detail > 2) {
    wallRun(out, 'glass', offset(T, -0.4, false), 5.5, 9.3, FROST);
    sweep(out, 'trim', T, [[0, 4.75], [0.22, 4.8], [0.22, 5.3], [0.35, 5.4], [0.35, 5.6], [-0.45, 5.62]], UMBER, { closed: false });
  } else wallRun(out, 'stone', T, 5.6, 9.3, TERRA);
  sweep(out, 'trim', T, detail < 2 ? [[0, 9.2], [0.5, 9.6], [-1.2, 9.95]] : detail < 3 ? [[0, 9.2], [0.55, 9.6], [0.55, 9.85], [-1.4, 9.95]] : [[0, 9.2], [0.2, 9.25], [0.2, 9.45, SHADE], [0.6, 9.6], [0.6, 9.85], [-1.4, 9.95]], PALE, { closed: false });
  const f = FRONT.length;
  const wide = 2.2,
    slim = 1.15;
  const half = [[2.7, wide], [7.9, wide], [12.6, slim], [15.4, slim], [19.6, wide], [24.6, wide], [28.4, slim], [31, slim], [36.3, wide], [42.4, wide], [48.5, wide], [54.6, wide]];
  // The two halves mirror about the dome, x = 0.
  arcade(out, FRONT, [...half, [60.6, wide], ...half.map(([u, h]) => [2 * X0 - u, h]).reverse(), [f - 2.7, wide]], detail);
  const A = wallFace(T[0], T[1]),
    C = wallFace(T[4], T[5]);
  const row = (F, n) => range(n).map((i) => [((i + 0.5) * F.length) / n, F.length / n / 2 - 0.42]);
  arcade(out, A, row(A, 13), detail);
  arcade(out, C, row(C, 8), detail);
  for (const F of [wallFace(T[1], T[2]), wallFace(T[3], T[4])]) arcade(out, F, [[F.length / 2, 1.7]], detail);
}
function build(out, detail) {
  podium(out, detail);
  giant(out, detail);
  extrude(out, 'stone', UP1, detail > 2 ? 9.8 : 9.3, 22.1, TERRA, { topSlot: 'metal', topColor: LEAD });
  extrude(out, 'stone', UP2, 22, 24.75, TERRA, { topSlot: 'metal', topColor: LEAD });
  // Where the two builds meet.
  block(out, 'trim', -69.6, -71, -63, -68, 21.8, 24.6, UMBER);
  block(out, 'trim', 56, -46.4, 61.9, -43.2, 21.8, 24.6, UMBER);
  // Corner of Hans Crescent.
  pavilion(out, LEFT, detail);
  const LF = wallFace(LEFT[2], LEFT[3]),
    LS = wallFace(LEFT[0], LEFT[1]),
    LC = wallFace(LEFT[1], LEFT[2]);
  flank(out, LF, [2.75, 8.05], [0.55, 5.4, 10.25], detail);
  flank(out, LS, [3.4, 9.2], [0.55, 6.3, 11.75], detail);
  sign(out, LC, LC.length / 2, 20.6, detail);
  arms(out, LC, LC.length / 2, 23.4, detail);
  // Corner of Hans Road.
  pavilion(out, RIGHT, detail);
  const RF = wallFace(RIGHT[1], RIGHT[2]),
    RS = wallFace(RIGHT[3], RIGHT[4]);
  flank(out, RF, [2.9, 11.4], [0.55, 5.5, 8.8], detail, { narrow: [7.15] });
  flank(out, RS, [4.2, 12.9], [6.8, 10.2, 15.6], detail, { narrow: [8.5], hood: [5, 12.9] });
  turret(out, detail);
  // Wings on Brompton Road.
  const W1 = wallFace([-49.8, 0.4], [-28.5, 0.4]),
    W2 = wallFace([28.5, 0.4], [49.8, 0.4]);
  wing(out, W1, [2.8, 8, 13.2, 18.4], detail);
  wing(out, W2, [2.9, 8.1, 13.3, 18.5], detail);
  centre(out, detail);
  dome(out, detail);
  // Hans Crescent: a run of oriels under dormers on either side of a middle pavilion.
  const H = wallFace(UP1[0], UP1[1]),
    at = (u) => [H.P(u, 0, 0)[0], H.P(u, 0, 0)[2]];
  const H1 = wallFace(at(0), at(17)),
    H2 = wallFace(at(28), at(H.length - 5.2));
  wing(out, H1, [2.8, 8.5, 14.2], detail, { dormers: true });
  wing(out, H2, [2.9, 8.6, 14.3, 20, 25.2].filter((u) => u < H2.length - 1.5), detail, { dormers: true });
  const p = (u, d) => [H.P(u, 0, d)[0], H.P(u, 0, d)[2]];
  const MID = [p(17, -9), p(17, 0.7), p(28, 0.7), p(28, -9)];
  pavilion(out, MID, detail, { roof: false });
  const M = wallFace(MID[1], MID[2]);
  flank(out, M, [2.9, 8.1], [0.55, 5.5, 10.45], detail);
  // Hans Road beyond its pavilion.
  const Q = wallFace(UP1[8], UP1[9]),
    q = (u) => [Q.P(u, 0, 0)[0], Q.P(u, 0, 0)[2]];
  const R1 = wallFace(q(9.6), q(Q.length));
  wing(out, R1, [2.9, 8.4, 13.9, 19.4, 23.8].filter((u) => u < R1.length - 1.5), detail, { dormers: true });
  rooftop(out, detail);
  flags(out, detail);
}
/** From far off: the block, its corner roofs, the dome and turret. */
function skyline(out) {
  extrude(out, 'stone', T, FOOT, 9.5, GRANITE, { topSlot: 'metal', topColor: LEAD });
  extrude(out, 'stone', UP1, 9.5, 25, TERRA, { topSlot: 'metal', topColor: LEAD });
  const g = G.filter((_, i) => i !== 7);
  extrude(out, 'stone', g, FOOT, 24.4, BUFF, { topSlot: 'metal', topColor: LEAD });
  wallRun(out, 'trim', offset(g, 0.2, false), 22.2, 24.4, UMBER);
  wallRun(out, 'trim', offset(g, 0.2, false), FOOT, 5.5, GRANITE);
  extrude(out, 'stone', [...offset(g, -4.2, false).slice(0, -1), [-65.6, -66], [58.4, -48]], 24.3, 28.2, BUFF, { topSlot: 'metal', topColor: LEAD });
  for (const r of [LEFT, RIGHT]) {
    extrude(out, 'stone', r, 9.5, 26, TERRA);
    sweep(out, 'metal', offset(r, -0.8), [[0, 26], [-2.4, 31]], COPPER);
    cap(out, 'metal', offset(r, -3.2), 31, LEAD);
  }
  block(out, 'stone', -28.5, -17.5, 28.5, 1.1, 9.5, 29, TERRA, { topSlot: 'metal', topColor: LEAD });
  pediment(out, wallFace([-28.5, 1.1], [28.5, 1.1]), 28.5, 9.4, 28.9, 5.2, 0.5, 5.5, 0, { stone: SHADE, color: PALE, roof: LEAD, roofSlot: 'metal' });
  const F = wallFace([-60.6, 0.4], [66, 0.4]);
  for (const y of FLOORS) for (const [a, b] of [[12, 31], [90.4, 109]]) flat(out, 'glass', F, a, b, y, y + 1.4, 0.4, GLASS);
  flat(out, 'glass', FRONT, 1, FRONT.length - 1, 5.8, 8.4, 0.3, GLASS);
  dome(out, 0);
  turret(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'metal', 'trim', 'glass'] });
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
