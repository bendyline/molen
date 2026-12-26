/**
 * Church of the Gesu, Rome (Vignola and Giacomo della Porta, 1568-84): the travertine front of two orders tied by
 * great scrolls, a broad gabled nave between rows of chapels, transepts of the same height, and an eight-sided
 * brick drum under a low leaden dome.
 *
 * Frame (footprint.json): origin under the dome, +Z runs down the nave to the front on Piazza del Gesu, +X is the
 * side of the Casa Professa. Y = 0 is the square. Plan: the mapped building and its parts. Heights: the front from a
 * square-on photograph scaled to its mapped width, roofs and dome from a long view from the Vittoriano; the
 * north side from a view across the square. Drawn as one half and its mirror image (`both`), apart from the sides. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
/** Draws a half and its mirror image across x = 0. */
function both(out, draw) {
  draw(placed(out));
  draw(placed(out, { flip: true }));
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
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const STONE = rgb('dfdacd'),
  PALE = rgb('eae6db'),
  SHADE = rgb('c3bcad'),
  JOINT = rgb('cbc5b7'),
  DARK = rgb('8b8475'),
  BRICK = rgb('d0ad8e'),
  PANEL = rgb('c49f80'),
  STRIP = rgb('dfc7a6'),
  TILE = rgb('c98f6b'),
  TILED = rgb('b57c5b'),
  LEAD = rgb('a9aba6'),
  LEADD = rgb('a19a98'),
  RIB = rgb('cfc8c4'),
  GLASS = rgb('49535a'),
  VOID = rgb('413b35'),
  DOOR = rgb('4a615a'),
  DOORD = rgb('394c47'),
  IRON = rgb('4b4a48'),
  RED = rgb('a8483c'),
  GOLD = rgb('d2ab4a');

const ZF = 45.8, // plane of the front
  FLOOR = 1.3,
  CAP = 15.65, // capitals of the lower order
  C1 = 18.7, // lower cornice
  UP0 = 23.6, // foot of the upper order
  CAP2 = 32.65,
  EAVE = 35, // upper cornice, nave eaves
  RIDGE = 40.4,
  X = 20.2, // half width over the chapels
  W = 12.9; // half width of the nave

/** A sloping cornice in front of a wall from [u, y] to [u, y] (its top edge), `t` deep, dentils under it. */
function rake(out, F, p, q, t, d0, d1, detail, color, { end = true, dentil = 0.7 } = {}) {
  const [a, b] = p[0] < q[0] ? [p, q] : [q, p];
  const lo = ([u, y]) => [u, y - t];
  face(out, 'trim', [F.P(...lo(a), d1), F.P(...lo(b), d1), F.P(...b, d1), F.P(...a, d1)], out3(F), color);
  face(out, 'trim', [F.P(...a, d1), F.P(...b, d1), F.P(...b, d0), F.P(...a, d0)], UP, color);
  if (detail < 2) return;
  face(out, 'trim', [F.P(...lo(a), d1), F.P(...lo(b), d1), F.P(...lo(b), d0), F.P(...lo(a), d0)], DOWN, color);
  if (end)
    for (const [e, s] of [[a, -1], [b, 1]])
      face(out, 'trim', [F.P(...lo(e), d0), F.P(...lo(e), d1), F.P(...e, d1), F.P(...e, d0)], out3({ normal: F.along }, s), color);
  if (detail < 3) return;
  const n = Math.round((b[0] - a[0]) / dentil);
  for (const i of range(n)) {
    const u = a[0] + ((b[0] - a[0]) * (i + 0.5)) / n,
      y = a[1] + ((b[1] - a[1]) * (i + 0.5)) / n - t;
    stud(out, 'trim', F, u - 0.15, u + 0.15, y - 0.3, y + 0.08, d0, d0 + (d1 - d0) * 0.55, color, { bottom: true, top: false });
  }
}
/** A straight entablature on a wall: architrave, frieze and a projecting cornice with dentils. */
function band(out, F, a, b, y, Y, d, detail, { d0 = 0, over = 0.7, color = STONE, h = 0.75, ends = true, line = 0.3 } = {}) {
  if (detail < 2) return stud(out, 'trim', F, a - over * 0.7, b + over * 0.7, detail ? Y - h : y, Y, d0, d + over, color, { bottom: true, ends });
  stud(out, 'trim', F, a, b, y, Y - h, d0, d, color, { bottom: true, top: false, ends });
  if (detail > 2) stud(out, 'trim', F, a - 0.06, b + 0.06, y + (Y - y) * line, y + (Y - y) * (line + 0.06), d0, d + 0.09, PALE, { bottom: true, ends });
  if (detail > 2) {
    const G = { ...F, length: b - a, P: (u, v, w) => F.P(a + u, v, w) };
    brackets(out, G, Y - h, 0.3, d, d + over * 0.5, 0.7, 0.3, color);
    stud(out, 'trim', F, a - over * 0.55, b + over * 0.55, Y - h, Y - h * 0.4, d0, d + over * 0.7, color, { bottom: true, top: false, ends });
  }
  stud(out, 'trim', F, a - over, b + over, detail > 2 ? Y - h * 0.4 : Y - h, Y, d0, d + over, PALE, { bottom: true, ends });
}

/** A pediment in front of a wall, centred on `u`: tympanum, raking cornices, and its little roof back to the wall. */
function gable(out, F, half, y, rise, d, D, detail, t, u = 0, field = null) {
  face(out, field ? 'brick' : 'stone', [F.P(u - half, y, d), F.P(u + half, y, d), F.P(u, y + rise, d)], out3(F), field ?? (detail < 2 ? SHADE : STONE));
  for (const s of [-1, 1]) {
    const e = u + s * half;
    rake(out, F, [e, y + t * 0.5], [u, y + rise], t, d, D, detail, detail > 1 ? PALE : STONE, { end: false });
    face(out, 'trim', [F.P(e, y + t * 0.5, d), F.P(u, y + rise, d), F.P(u, y + rise, 0), F.P(e, y + t * 0.5, 0)], UP, SHADE);
    face(out, 'trim', [F.P(e, y, 0), F.P(e, y, D), F.P(e, y + t * 0.5, D), F.P(e, y + t * 0.5, 0)], out3({ normal: F.along }, s), STONE);
  }
}

const eaves = (y, over = 0.65) => [[0, y - 0.95], [0.12, y - 0.85], [0.12, y - 0.5], [over * 0.7, y - 0.32], [over, y - 0.22], [over, y], [-0.6, y + 0.02]];
const plain = (y, over = 0.65) => [[0, y - 0.7], [over, y - 0.3], [over, y], [-0.6, y + 0.02]];
const far = (y, over = 0.65) => [[0, y - 0.7], [over, y], [-0.6, y + 0.02]];
const eave = (detail, y, over) => (detail ? pick(detail, far, far, plain, eaves)(y, over) : far(y, over).slice(0, 2));

const F0 = facade([0, ZF], [1, 0]),
  F1 = facade([0, ZF - 0.4], [1, 0]);

/** Letters of the founder's inscription as strokes in a unit box. */
const LETTERS = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]],
  L: [[0.1, 0, 0.1, 1], [0.1, 0.06, 0.8, 0.06]],
  E: [[0.1, 0, 0.1, 1], [0.1, 0.06, 0.8, 0.06], [0.1, 0.94, 0.8, 0.94], [0.1, 0.5, 0.65, 0.5]],
  X: [[0, 0, 0.95, 1], [0, 1, 0.95, 0]],
  N: [[0.05, 0, 0.05, 1], [0.05, 1, 0.95, 0], [0.95, 0, 0.95, 1]],
  D: [[0.1, 0, 0.1, 1], [0.1, 0.95, 0.65, 0.9], [0.65, 0.9, 0.95, 0.5], [0.95, 0.5, 0.65, 0.1], [0.65, 0.1, 0.1, 0.05]],
  R: [[0.1, 0, 0.1, 1], [0.1, 0.95, 0.75, 0.88], [0.75, 0.88, 0.75, 0.58], [0.75, 0.58, 0.1, 0.5], [0.4, 0.5, 0.9, 0]],
  C: [[0.95, 0.85, 0.5, 0.97], [0.5, 0.97, 0.08, 0.5], [0.08, 0.5, 0.5, 0.03], [0.5, 0.03, 0.95, 0.15]],
  I: [[0.5, 0, 0.5, 1]],
  S: [[0.85, 0.88, 0.2, 0.9], [0.2, 0.9, 0.2, 0.58], [0.2, 0.58, 0.82, 0.42], [0.82, 0.42, 0.8, 0.1], [0.8, 0.1, 0.12, 0.1]],
  F: [[0.1, 0, 0.1, 1], [0.1, 0.94, 0.8, 0.94], [0.1, 0.5, 0.65, 0.5]],
  V: [[0, 1, 0.5, 0], [0.5, 0, 1, 1]],
  M: [[0.05, 0, 0.1, 1], [0.1, 1, 0.5, 0.2], [0.5, 0.2, 0.9, 1], [0.9, 1, 0.95, 0]],
  '.': [[0.4, 0.45, 0.6, 0.55]],
};
function inscription(out, words, y, h, depth) {
  for (const [text, a, b] of words) {
    const step = (b - a) / text.length;
    for (const [i, c] of [...text].entries())
      for (const [x0, y0, x1, y1] of LETTERS[c]) {
        const w = step * 0.72,
          u = a + i * step;
        const [p, q] = [[u + x0 * w, y + y0 * h], [u + x1 * w, y + y1 * h]],
          l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          e = [(-(q[1] - p[1]) / l) * 0.055, ((q[0] - p[0]) / l) * 0.055],
          d = depth(u + w / 2) + 0.05;
        face(out, 'glass', [[p[0] - e[0], p[1] - e[1]], [q[0] - e[0], q[1] - e[1]], [q[0] + e[0], q[1] + e[1]], [p[0] + e[0], p[1] + e[1]]].map((v) => F0.P(...v, d)), [0, 0, 1], DARK);
      }
  }
}

/** One half of the front's lower order: pedestals, paired pilasters, side door, saint, steps' cheek. */
function lower(out, detail) {
  const F = F0;
  const o = { color: STONE, tip: PALE, leaf: SHADE, cap: 1.6, base: 0.55 };
  flat(out, 'stone', F, 3, X, -1.2, C1 - 0.6, 0, STONE);
  if (detail > 1) courses(out, F, 3, X, 4.5, CAP, detail, { color: JOINT, h: 1.1, w: 2.8, t: 0.045, seed: 2, gaps: [[8, 1.9, 4.4, 5.6], [8, 1.7, 8.7, 14]] });
  for (const [u, d] of [[5.7, 0.7], [10.45, 0.55], [12.7, 0.55], [17.25, 0.35], [19.25, 0.35]]) {
    if (!detail) continue;
    const half = detail ? 0.82 : 1.2;
    pilaster(out, F, u, half, detail ? 4.3 : FLOOR, CAP, d, detail, o);
    if (!detail) continue;
    stud(out, 'trim', F, u - 1.06, u + 1.06, detail > 1 ? 0 : -1.2, 4, 0, d + 0.25, STONE, { top: false });
    stud(out, 'trim', F, u - (detail > 1 ? 1.16 : 1.06), u + (detail > 1 ? 1.16 : 1.06), 4, 4.3, 0, d + 0.38, PALE, { bottom: detail > 1 });
  }
  // The great columns beside the door, on their own pedestals.
  if (detail) column(out, [3.55, ZF + 0.75], 0.66, 4.3, CAP, detail, { color: STONE, tip: PALE, cap: 1.6, sides: pick(detail, 4, 6, 10, 18) });
  if (detail < 1) return;
  stud(out, 'trim', F, 2.55, 4.55, 0, 4, 0, 1.65, STONE, { top: false });
  stud(out, 'trim', F, 2.45, 4.65, 4, 4.3, 0, 1.78, PALE, { bottom: detail > 1 });
  if (detail > 1) stud(out, 'trim', F, 4.6, X, FLOOR - 0.35, FLOOR, 0, 0.3, STONE);
  // Side door under its little pediment.
  const u = 7.98;
  flat(out, 'lead', F, u - 0.95, u + 0.95, FLOOR, 5.2, 0.07, DOOR);
  if (detail > 1) {
    for (const s of [-1, 1]) stud(out, 'trim', F, u + s * 1.18 - 0.24, u + s * 1.18 + 0.24, FLOOR, 5.7, 0, 0.3, PALE);
    stud(out, 'trim', F, u - 0.95, u + 0.95, 5.2, 5.7, 0, 0.3, PALE, { bottom: true });
    stud(out, 'trim', F, u - 1.45, u + 1.45, 5.7, 6.15, 0, 0.42, STONE, { bottom: true, top: false });
    stud(out, 'trim', F, u - 1.7, u + 1.7, 6.15, 6.35, 0, 0.7, PALE, { bottom: true });
    gable(out, F, 1.7, 6.35, 0.85, 0.3, 0.7, 2, 0.22, u);
    if (detail > 2) panels(out, F, u - 0.95, u + 0.95, FLOOR, 5.2, 2, 4, 0.1);
    // A saint in a square niche with a bowed hood.
    flat(out, 'stone', F, u - 0.82, u + 0.82, 9.5, 13, 0.05, DARK);
    for (const s of [-1, 1]) stud(out, 'trim', F, u + s * 1.1 - 0.28, u + s * 1.1 + 0.28, 9.5, 14.1, 0, 0.32, PALE);
    stud(out, 'trim', F, u - 0.82, u + 0.82, 13, 14.1, 0, 0.32, PALE, { bottom: true });
    stud(out, 'trim', F, u - 1.6, u + 1.6, 8.85, 9.5, 0, 0.45, STONE, { bottom: true });
    stud(out, 'trim', F, u - 1.7, u + 1.7, 14.1, 14.5, 0, 0.6, PALE, { bottom: true });
    const hood = bowed(1.7, 0.85, detail > 2 ? 8 : 4).map(([a, y]) => [u + a, 14.5 + y]);
    pane(out, 'trim', F, hood, 0.35, STONE);
    reveal(out, 'trim', F, hood, hood.map(([a, y]) => [u + (a - u) * 0.86, 14.5 + (y - 14.5) * 0.76]), 0.6, 0.6, PALE);
    reveal(out, 'trim', F, hood, hood, 0, 0.6, PALE);
    figure(out, [F.P(u, 0, 0.3)[0], 9.5, F.P(u, 0, 0.35)[2]], 3, detail, { color: PALE });
    stud(out, 'trim', F, 3, X, 8.5, 8.72, 0, 0.1, SHADE, { bottom: detail > 2 });
  } else {
    flat(out, 'stone', F, u - 0.85, u + 0.85, 9.5, 13, 0.12, DARK);
    stud(out, 'trim', F, u - 1.6, u + 1.6, 5.8, 6.4, 0, 0.6, PALE, { bottom: true });
    stud(out, 'trim', F, u - 1.6, u + 1.6, 14.1, 14.9, 0, 0.5, PALE, { bottom: true });
  }
  if (detail > 2) for (const y of [9.4, 12.9]) win(out, F, 18.3, y, 0.35, 0.85, 3, { color: STONE, glass: VOID, frame: 0.12, bars: [0, 0], sill: false });
}
/** Rows of raised panels on a door. */
function panels(out, F, a, b, y, Y, n, m, d) {
  const w = (b - a) / n,
    h = (Y - y) / m;
  for (const i of range(n)) for (const j of range(m)) flat(out, 'lead', F, a + i * w + 0.12, a + (i + 1) * w - 0.12, y + j * h + 0.12, y + (j + 1) * h - 0.12, d, DOORD);
}

/** The middle of the lower order: the door, the shield of the Name of Jesus, the entablature and its double pediment. */
function middle(out, detail) {
  const F = F0;
  const hole = [[-1.42, FLOOR], [-1.42, 7.3], [1.42, 7.3], [1.42, FLOOR]];
  if (detail < 2) {
    flat(out, 'stone', F, -3, 3, -1.2, C1 - 0.6, 0, STONE);
    flat(out, 'lead', F, -1.42, 1.42, FLOOR, 7.3, 0.12, DOORD);
    if (detail) flat(out, 'trim', F, -1.6, 1.6, 10.8, 15.2, 0.14, SHADE);
  } else {
    pierced(out, 'stone', F, -3, 3, FLOOR - 0.3, C1 - 0.6, hole, 0, STONE);
    reveal(out, 'trim', F, hole, hole, 0, -0.7, SHADE);
    pane(out, 'lead', F, hole, -0.7, DOOR);
    face(out, 'trim', [F.P(-1.42, FLOOR, 0), F.P(1.42, FLOOR, 0), F.P(1.42, FLOOR, -0.7), F.P(-1.42, FLOOR, -0.7)], UP, SHADE);
    for (const s of [-1, 1]) {
      stud(out, 'trim', F, s * 1.75 - 0.33, s * 1.75 + 0.33, FLOOR, 8, 0, 0.35, PALE);
      stud(out, 'trim', F, s * 2.3 - 0.22, s * 2.3 + 0.22, 6.4, 8.4, 0, 0.6, STONE, { bottom: true });
    }
    stud(out, 'trim', F, -1.42, 1.42, 7.3, 8, 0, 0.35, PALE, { bottom: true });
    stud(out, 'trim', F, -2.7, 2.7, 8.4, 9.1, 0, 0.75, STONE, { bottom: true, top: false });
    stud(out, 'trim', F, -3, 3, 9.1, 9.35, 0, 1, PALE, { bottom: true });
    const hood = bowed(3, 1.3, detail > 2 ? 12 : 6).map(([a, y]) => [a, 9.35 + y]);
    pane(out, 'trim', F, hood, 0.6, STONE);
    reveal(out, 'trim', F, hood, hood.map(([a, y]) => [a * 0.88, 9.35 + (y - 9.35) * 0.76]), 1, 1, PALE);
    reveal(out, 'trim', F, hood, hood, 0, 1, PALE);
    // The plaque and its oval shield.
    flat(out, 'trim', F, -2.35, 2.35, 10.9, 15.3, 0.09, STONE);
    const n = detail > 2 ? 24 : 12;
    pane(out, 'trim', F, ring(0, 12.95, 1.75, 2.35, n), 0.32, SHADE);
    reveal(out, 'trim', F, [...ring(0, 12.95, 1.75, 2.35, n), ring(0, 12.95, 1.75, 2.35, n)[0]], [...ring(0, 12.95, 1.75, 2.35, n), ring(0, 12.95, 1.75, 2.35, n)[0]], 0, 0.32, SHADE);
    pane(out, 'trim', F, ring(0, 12.95, 1.3, 1.85, n), 0.45, PALE);
    if (detail > 2) {
      panels(out, F, -1.42, 1.42, FLOOR, 7.3, 4, 6, -0.64);
      const ink = [[-0.72, 12.4, -0.72, 13.4], [-0.3, 12.4, -0.3, 13.4], [0.18, 12.4, 0.18, 13.4], [-0.3, 12.95, 0.18, 12.95], [-0.06, 12.95, -0.06, 14], [-0.25, 13.75, 0.13, 13.75], [0.78, 13.3, 0.45, 13.3], [0.45, 13.3, 0.45, 12.95], [0.45, 12.95, 0.78, 12.8], [0.78, 12.8, 0.78, 12.45], [0.78, 12.45, 0.45, 12.45]];
      for (const [a, y, b, Y] of ink) beam(out, 'glass', F.P(a, y, 0.5), F.P(b, Y, 0.5), 0.1, 0.06, DARK);
      for (const [s, c] of [[-1, RED], [1, GOLD]]) {
        pane(out, 'trim', F, ring(s * 1.95, 9.15, 0.62, 0.8, 16), 1.12, VOID);
        pane(out, 'trim', F, ring(s * 1.95, 9.15, 0.45, 0.6, 16), 1.17, c);
      }
      for (const [x, y, r] of [[0, 15.15, 0.42], [-0.75, 14.9, 0.38], [0.75, 14.9, 0.38], [0, 10.75, 0.4], [-1.5, 11.4, 0.4], [1.5, 11.4, 0.4], [-1.8, 12.6, 0.35], [1.8, 12.6, 0.35]]) sphere(out, 'trim', F.P(x, y, 0.3), [r, r, 0.35], STONE, 8, 5);
    }
  }
  // The entablature runs across and breaks forward over the pilasters and the middle.
  band(out, F, -X, X, CAP, C1, 0.4, detail, { over: 1.05, h: 1.15, line: 0.06 });
  if (detail) {
    for (const s of [-1, 1]) band(out, F, s > 0 ? 9.3 : -13.9, s > 0 ? 13.9 : -9.3, CAP, C1, 0.7, detail, { over: 1.05, h: 1.15, line: 0.06 });
    band(out, F, -6.8, 6.8, CAP, C1, 0.95, detail, { over: 1.05, h: 1.15, line: 0.06 });
    band(out, F, -4.4, 4.4, CAP, C1, 1.4, detail, { over: 0.8, h: 1.15, line: 0.06 });
  }
  if (detail > 2) {
    const depth = (u) => (Math.abs(u) < 4.4 ? 1.4 : Math.abs(u) < 6.8 ? 0.95 : Math.abs(u) > 9.3 && Math.abs(u) < 13.9 ? 0.7 : 0.4);
    inscription(out, [['ALEXAN', -19.6, -16.2], ['DER', -16, -14.3], ['CAR', -12.9, -10.4], ['DINA', -9.1, -7], ['LIS', -6.5, -4.7], ['FARNESI', -3.3, 1.6], ['VS', 1.9, 3.3], ['S.R.E', 4.6, 6.6], ['VICE', 7.1, 9.1], ['CAN', 10.4, 12.7], ['FEC.', 14.2, 16], ['MDLXXV', 16.2, 19.6]], 16.15, 0.86, depth);
  }
  const n = pick(detail, 2, 6, 10, 20);
  const big = bowed(7.5, 3.2, n).map(([a, y]) => [a, C1 + y]),
    low = bowed(7.5, 3.2, n).map(([a, y]) => [a * 0.88, C1 + Math.max(0, y * 0.98 - 0.72 * (1 - Math.abs(a) / 9))]);
  pane(out, 'stone', F, big, detail ? 0.95 : 1.95, detail < 2 ? SHADE : STONE);
  reveal(out, 'trim', F, big, big, 0, 1.95, PALE);
  if (detail) reveal(out, 'trim', F, big, low, 1.95, 1.95, PALE);
  if (detail > 1) reveal(out, 'trim', F, low, low, 1.95, 0.95, SHADE);
  if (detail) gable(out, F, 5.05, C1, 2.3, 1.4, 2.2, detail, 0.5);
}

/** One half of the upper order with the scroll that eases it onto the lower. */
function upper(out, detail) {
  const F = F0,
    G = F1,
    o = { color: STONE, tip: PALE, leaf: SHADE, cap: 1.35, base: 0.45 };
  // The plain zone between the orders.
  stud(out, 'stone', F, 0, 19.8, C1 - 0.3, UP0 - 0.3, -1.6, -0.02, STONE, { top: false });
  if (detail) stud(out, 'trim', F, 0, 20, 21.75, 22.2, 0, detail > 1 ? 0.3 : 0.2, PALE, { bottom: true });
  stud(out, 'trim', F, 0, 19.9, UP0 - 0.32, UP0, -1.65, 0.1, PALE, { bottom: detail > 1 });
  if (detail > 1) for (const [a, b] of [[9.6, 13.2], [2.95, 6.3]]) {
    stud(out, 'stone', F, a, b, C1, 21.75, 0, 0.18, STONE, { top: false });
    stud(out, 'trim', F, a, b, 22.2, UP0, 0, 0.14, STONE);
  }
  flat(out, 'stone', G, 0, W, UP0, EAVE - 0.8, 0, STONE);
  if (detail > 1) courses(out, G, 2.9, W, UP0 + 0.6, CAP2, detail, { color: JOINT, h: 1.1, w: 2.8, t: 0.045, seed: 4, gaps: [[7.95, 1.4, 24.2, 29]] });
  for (const u of [3.65, 5.45, 10.5, 12.25]) {
    if (!detail) continue;
    pilaster(out, G, u, detail ? 0.56 : 0.8, UP0, CAP2, 0.32, detail, o);
  }
  // Round-headed niche with a small pediment.
  const v = 7.95;
  if (detail > 1) {
    const a = arch(v, 0.68, 24.5, 27.6, 0.68, detail > 2 ? 5 : 3),
      b = arch(v, 0.95, 24.5, 27.6, 0.95, detail > 2 ? 5 : 3);
    pane(out, 'stone', G, a, 0.05, DARK);
    reveal(out, 'trim', G, b, a, 0.24, 0.24, PALE);
    if (detail > 2) reveal(out, 'trim', G, b, b, 0, 0.24, PALE);
    if (detail > 2) reveal(out, 'trim', G, a, a, 0.24, 0.05, SHADE);
    stud(out, 'trim', G, v - 1.15, v + 1.15, 24.05, 24.5, 0, 0.35, STONE, { bottom: true });
    stud(out, 'trim', G, v - 1.4, v + 1.4, 28.8, 29.15, 0, 0.5, PALE, { bottom: true });
    gable(out, G, 1.5, 29.15, 0.8, 0.25, 0.5, 2, 0.2, v);
    stud(out, 'trim', G, v - 0.95, v + 0.95, 30.5, 31.5, 0, 0.12, STONE);
    stud(out, 'trim', G, v - 1.1, v + 1.1, 31.6, 31.8, 0, 0.3, PALE, { bottom: true });
  } else if (detail) flat(out, 'stone', G, v - 0.7, v + 0.7, 24.5, 28.2, 0.12, DARK);
  // The scroll.
  const curve = detail > 1 ? [[W - 0.1, 30.7], [13.4, 30.2], [14, 29.2], [14.9, 28.2], [16.2, 27.4], [17.6, 26.85], [18.7, 26.4]] : [[W - 0.1, 30.7], [14, 29.2], [16.2, 27.4], [18.7, 26.4]];
  const [d0, d1] = [-1.5, 0.05];
  for (let i = 0; i + 1 < curve.length; i++) {
    const [[a, y], [b, Y]] = [curve[i], curve[i + 1]];
    for (const [d, s] of [[d1, 1], [d0, -1]]) face(out, 'stone', [G.P(a, UP0, d), G.P(b, UP0, d), G.P(b, Y, d), G.P(a, y, d)], out3(G, s), STONE);
    face(out, 'trim', [G.P(a, y, d0), G.P(a, y, d1), G.P(b, Y, d1), G.P(b, Y, d0)], [0.3, 1, 0], PALE);
    if (detail < 2) continue;
    face(out, 'trim', [G.P(a, y - 0.75, d1 + 0.22), G.P(b, Y - 0.6, d1 + 0.22), G.P(b, Y + 0.12, d1 + 0.22), G.P(a, y + 0.12, d1 + 0.22)], out3(G), PALE);
    face(out, 'trim', [G.P(a, y + 0.12, d1 + 0.22), G.P(b, Y + 0.12, d1 + 0.22), G.P(b, Y + 0.12, d1 - 0.1), G.P(a, y + 0.12, d1 - 0.1)], [0.3, 1, 0], PALE);
    if (detail > 2) face(out, 'trim', [G.P(a, y - 0.75, d1 + 0.22), G.P(b, Y - 0.6, d1 + 0.22), G.P(b, Y - 0.6, d1), G.P(a, y - 0.75, d1)], [-0.3, -1, 0], SHADE);
  }
  for (const [u, y, r] of [[18.15, 25.08, 1.5], [13.75, 31.55, 0.85]]) {
    const n = pick(detail, 5, 8, 12, 24),
      e = ring(u, y, r, r, n);
    pane(out, 'trim', G, e, d1 + 0.3, STONE);
    if (detail) face(out, 'trim', e.map(([a, b]) => G.P(a, b, d0)), out3(G, -1), STONE);
    reveal(out, 'trim', G, [...e, e[0]], [...e, e[0]], d0, d1 + 0.3, PALE);
    if (detail < 2) continue;
    hoop(out, 'trim', G, u, y, r * 0.78, r * 0.78, r * 0.22, d1 + 0.42, n, PALE, d1 + 0.3);
    pane(out, 'trim', G, ring(u, y, r * 0.42, r * 0.42, detail > 2 ? 12 : 6), d1 + 0.42, PALE);
    pane(out, 'trim', G, ring(u, y, r * 0.2, r * 0.2, detail > 2 ? 8 : 5), d1 + 0.5, SHADE);
  }
  // Behind the scroll the front is a wall 1.6 m thick.
  wallRun(out, 'brick', [[19.8, ZF - 1.6], [W, ZF - 1.6]], C1 - 1, UP0 - 0.3, BRICK);
  face(out, 'trim', [[W, UP0, ZF - 1.65], [19.9, UP0, ZF - 1.65], [19.9, UP0, ZF + 0.1], [W, UP0, ZF + 0.1]], UP, PALE);
}

/** The great window over the door, the upper entablature, the pediment with its arms, the cross. */
function crown(out, detail) {
  const G = F1;
  if (detail < 2) win(out, G, 0, 24, 3, 5.2, detail, { glass: GLASS });
  else {
    win(out, G, 0, 23.9, 2.95, 5.3, detail, { head: 'bow', color: PALE, glass: GLASS, frame: 0.42, depth: 0.35, bars: [5, 7], bar: IRON, sill: false });
    for (const s of [-1, 1]) {
      const [x, , z] = G.P(s * 2.35, 0, 0.55);
      column(out, [x, z], 0.3, 23.7, 30, detail, { color: STONE, tip: PALE, cap: 0.7, sides: detail > 2 ? 12 : 6 });
      stud(out, 'trim', G, s * 2.35 - 0.5, s * 2.35 + 0.5, 22.2, 23.7, 0, 1.05, STONE);
      stud(out, 'trim', G, s * 2.35 - 0.45, s * 2.35 + 0.45, 30, 31.1, 0, 0.95, STONE, { bottom: true, top: false });
    }
    stud(out, 'trim', G, -1.9, 1.9, 30.1, 31.1, 0, 0.35, STONE, { bottom: true, top: false });
    stud(out, 'trim', G, -3.15, 3.15, 31.1, 31.35, 0, 1.25, PALE, { bottom: true });
    gable(out, G, 3.15, 31.35, 1.3, 0.7, 1.25, 2, 0.3);
    stud(out, 'trim', G, -1.85, 1.85, 23.45, 23.7, 0.55, 1, STONE, { bottom: true });
    flat(out, 'trim', G, -1.85, 1.85, 22.2, 23.7, 0.5, DARK);
    for (const i of range(detail > 2 ? 9 : 0)) vase(out, [G.P(-1.6 + i * 0.4, 0, 0.75)[0], G.P(0, 0, 0.75)[2]], 22.3, 1.3, 3, PALE);
  }
  band(out, G, -W, W, CAP2, EAVE, 0.35, detail, { over: 0.95, h: 1 });
  if (detail) for (const s of [-1, 1]) for (const [a, b] of [[3, 6.1], [9.85, W + 0.05]]) band(out, G, s > 0 ? a : -b, s > 0 ? b : -a, CAP2, EAVE, 0.6, detail, { over: 0.95, h: 1 });
  gable(out, G, 13.9, EAVE, 6.3, 0.35, 1.55, detail, 1.1);
  if (detail > 1) {
    const n = detail > 2 ? 20 : 10;
    stud(out, 'trim', G, -0.9, 0.9, 35.2, 36.1, 0.35, 0.5, STONE);
    flat(out, 'glass', G, -0.72, 0.72, 35.3, 36, 0.55, VOID);
    pane(out, 'trim', G, ring(0, 38.2, 1.15, 2, n), 0.75, SHADE);
    reveal(out, 'trim', G, [...ring(0, 38.2, 1.15, 2, n), ring(0, 38.2, 1.15, 2, n)[0]], [...ring(0, 38.2, 1.15, 2, n), ring(0, 38.2, 1.15, 2, n)[0]], 0.35, 0.75, SHADE);
    pane(out, 'trim', G, ring(0, 38, 0.72, 1.1, n), 0.9, PALE);
    if (detail > 2) for (const [x, y, r] of [[0, 39.8, 0.42], [0, 36.6, 0.45], [-0.8, 37, 0.35], [0.8, 37, 0.35], [-1.1, 38.2, 0.3], [1.1, 38.2, 0.3]]) sphere(out, 'trim', G.P(x, y, 0.75), [r, r, 0.35], STONE, 8, 5);
  }
  const z = ZF + 0.1;
  block(out, 'trim', -0.95, z - 0.95, 0.95, z + 0.95, 40.6, 42.5, STONE);
  if (detail > 1) block(out, 'trim', -1.1, z - 1.1, 1.1, z + 1.1, 42.1, 42.5, PALE, { bottom: true });
  lathe(out, 'trim', [0, z], [[42.5, 0.6, 0.6], [43, 0.35, 0.35], [43.4, 0.45, 0.45], [43.6, 0.2, 0.2]].slice(0, detail > 1 ? 4 : 2), detail > 1 ? 10 : 4, PALE);
  cross(placed(out, { z }), 43, 47.4, detail);
}
function cross(out, y, Y, detail) {
  const w = detail > 1 ? 0.18 : 0.32,
    h = Y - y;
  beam(out, 'lead', [0, y - 0.1, 0], [0, Y, 0], w, w, IRON);
  if (detail) beam(out, 'lead', [-h * 0.27, y + h * 0.7, 0], [h * 0.27, y + h * 0.7, 0], w, w, IRON);
}

/** The street side in the north, as photographed: arched chapel windows between pilasters, small windows
 * under the cornice, and brick buttress walls that stand on the outer wall and climb to the nave. */
function streetSide(out, detail, S, N, z1, L) {
  const middles = [40.9, 32.3, 23.5, 14.8],
    piers = [36.4, 27.8, 19.1];
  for (const z of middles) {
    const u = z1 - z;
    win(out, N, u, 29.3, 1.9, 3.1, detail, { head: 'bow', color: detail > 1 ? PANEL : STONE, glass: GLASS, frame: 0.3, bar: IRON, slot: 'brick' });
    if (!detail) continue;
    win(out, S, u, 8.4, 3, 2.6, detail, { head: 'round', color: STRIP, glass: GLASS, frame: 0.35, bar: IRON, bars: [2, 2], slot: 'brick' });
    win(out, S, u, 14.15, 1, 1.5, detail, { color: STONE, glass: GLASS, frame: 0.25, bar: IRON, bars: [1, 1] });
    if (detail > 1) stud(out, 'trim', S, u - 3.3, u + 3.3, 12.2, 12.45, 0, 0.3, SHADE, { bottom: true });
  }
  if (detail) stud(out, 'trim', S, 2.4, L, 13.65, 13.95, 0, 0.25, STONE, { bottom: true });
  for (const z of piers) {
    const u = z1 - z;
    if (detail > 1) stud(out, 'brick', S, u - 0.65, u + 0.65, -1.2, 13.7, 0, 0.2, STRIP, { top: false });
    if (!detail) continue;
    // Wall, sloping stone cap and two thin ledges.
    const [x, foot, low, high, half] = [X - 0.6, C1 - 0.1, 25.2, 28.4, 0.55];
    for (const s of [-1, 1]) face(out, 'brick', [[W, foot, z + s * half], [x, foot, z + s * half], [x, low, z + s * half], [W, high, z + s * half]], [0, 0, s], BRICK);
    face(out, 'brick', [[x, foot, z - half], [x, foot, z + half], [x, low, z + half], [x, low, z - half]], [1, 0, 0], BRICK);
    if (detail < 2) face(out, 'trim', [[x, low, z - half], [x, low, z + half], [W, high, z + half], [W, high, z - half]], UP, STONE);
    else {
      const at = (a, e, w) => [a ? W : x + 0.2, (a ? high : low - 0.1) + e, z + w * 0.75];
      face(out, 'trim', [at(0, 0.3, -1), at(0, 0.3, 1), at(1, 0.3, 1), at(1, 0.3, -1)], UP, STONE);
      face(out, 'trim', [at(0, 0, -1), at(0, 0, 1), at(1, 0, 1), at(1, 0, -1)], DOWN, SHADE);
      face(out, 'trim', [at(0, 0, -1), at(0, 0, 1), at(0, 0.3, 1), at(0, 0.3, -1)], [1, 0, 0], STONE);
      for (const s of [-1, 1]) face(out, 'trim', [at(0, 0, s), at(0, 0.3, s), at(1, 0.3, s), at(1, 0, s)], [0, 0, s], STONE);
      const E = facade([x, z + half], [0, -1]);
      for (const y of [20.9, 23]) stud(out, 'trim', E, -0.12, 2 * half + 0.12, y, y + 0.2, -2.6, 0.12, STONE, { bottom: true });
    }
  }
}

/** One side: the chapels with their leaning roof, the nave over them, the transept's gabled front. */
function side(out, detail, street) {
  const [z0, z1] = [11.4, ZF - 0.02];
  const S = facade([X, z1], [0, -1]),
    N = facade([W, z1], [0, -1]),
    L = z1 - z0;
  // The front's stone returns along the side.
  flat(out, 'brick', S, 0, L, -1.2, C1 - 0.6, 0, BRICK);
  if (detail) stud(out, 'stone', S, 0, 2.4, -1.2, C1 - 0.6, 0, 0.08, STONE, { top: false });
  sweep(out, 'trim', [[X, z1 + 0.02], [X, z0]], eave(detail, C1, 1.1), STONE, { closed: false });
  face(out, 'tile', [[X + 1.1, C1 + 0.02, z1 - 1.6], [X + 1.1, C1 + 0.02, z0 - 0.02], [W, C1 + 3.6, z0 - 0.02], [W, C1 + 3.6, z1 - 1.6]], UP, TILE);
  face(out, 'trim', [[X + 1.1, C1 + 0.02, z1 + 0.6], [X + 1.1, C1 + 0.02, z1 - 1.6], [W, C1 + 0.02, z1 - 1.6], [W, C1 + 0.02, z1 + 0.6]], UP, PALE);
  flat(out, 'brick', N, 0.3, L, C1 + 2, EAVE - 0.6, 0, BRICK);
  sweep(out, 'trim', [[W, z1 - 0.45], [W, z0]], eave(detail, EAVE, 0.8), STONE, { closed: false });
  if (detail > 2) {
    brackets(out, { ...S, length: L - 1, P: (u, v, d) => S.P(u + 1, v, d) }, C1 - 0.42, 0.26, 0.1, 0.6, 0.95, 0.36, STONE);
    brackets(out, { ...N, length: L - 2, P: (u, v, d) => N.P(u + 2, v, d) }, EAVE - 0.42, 0.26, 0.1, 0.5, 0.95, 0.36, STONE);
  }
  if (street) streetSide(out, detail, S, N, z1, L);
  for (const z of street ? [] : [17.2, 26, 34.8]) {
    win(out, N, z1 - z, 29.3, 1.9, 3.1, detail, { head: 'bow', color: detail > 1 ? PANEL : STONE, glass: GLASS, frame: 0.3, bar: IRON, slot: 'brick' });
    if (detail) win(out, S, z1 - z, 11.2, 2, 2.9, detail, { color: STONE, glass: GLASS, frame: 0.35, bar: IRON, hood: 'slab' });
    if (detail) win(out, S, z1 - z, 4.2, 1.3, 1.9, detail, { color: STONE, glass: GLASS, frame: 0.25, bar: IRON });
  }
  // Scrolled buttresses on the chapels' roof, on the side of the Casa Professa.
  for (const z of detail && !street ? [21.6, 30.4, 39.4] : []) {
    const pts = detail > 1 ? [[W, 20.5], [15.9, 20.5], [15.7, 22.6], [14.9, 24], [14.3, 26.2], [14.1, 28.2], [W, 29]] : [[W, 20.5], [15.9, 20.5], [14.5, 25], [W, 29]];
    for (const s of [-1, 1]) face(out, 'brick', pts.map(([x, y]) => [x, y, z + s * 0.6]), [0, 0, s], BRICK);
    for (let i = 1; i + 1 < pts.length; i++) face(out, 'trim', [[pts[i][0], pts[i][1], z - 0.6], [pts[i][0], pts[i][1], z + 0.6], [pts[i + 1][0], pts[i + 1][1], z + 0.6], [pts[i + 1][0], pts[i + 1][1], z - 0.6]], [1, 0.3, 0], SHADE);
  }
  if (detail > 1 && !street) for (const z of [12.6, 21.6, 30.4, 39.2]) stud(out, 'brick', S, z1 - z - 0.6, z1 - z + 0.6, -1.2, C1 - 0.9, 0, 0.2, PANEL, { top: false });
  // The transept, as high as the nave and flush with the chapels.
  const Tz = 11.45,
    T = facade([X + 0.05, Tz], [0, -1]);
  flat(out, 'brick', T, 0, 2 * Tz, -1.2, EAVE - 0.6, 0, BRICK);
  wallRun(out, 'brick', [[W, Tz], [X + 0.05, Tz]], C1, EAVE - 0.6, BRICK);
  wallRun(out, 'brick', [[X + 0.05, -Tz], [W, -Tz]], 13, EAVE - 0.6, BRICK);
  if (street) win(out, facade([W, Tz], [1, 0]), 3, 29.9, 1.5, 2.1, detail, { head: 'bow', color: PANEL, glass: VOID, frame: 0.2, bar: IRON, slot: 'brick' });
  sweep(out, 'trim', [[W, Tz], [X + 0.05, Tz], [X + 0.05, -Tz], [W, -Tz]], eave(detail, EAVE, 0.8), STONE, { closed: false });
  if (detail > 2) brackets(out, { ...T, length: 2 * Tz }, EAVE - 0.42, 0.26, 0.1, 0.5, 0.95, 0.36, STONE);
  const M = facade([X + 0.05, 0], [0, -1]);
  gable(out, M, Tz + 0.8, EAVE, RIDGE - EAVE + 0.2, 0, 0.8, Math.min(detail, 2), 0.6, 0, BRICK);
  if (detail) {
    oculus(out, M, 0, 37.2, 0.9, 1.1, detail, { rim: 0.3, color: SHADE, glass: VOID });
    stud(out, 'trim', M, -Tz, Tz, C1 - 0.5, C1, 0, 0.4, STONE, { bottom: true });
    stud(out, 'brick', M, -5.2, 5.2, 24.6, 32, 0, 0.12, PANEL);
    if (detail > 1) for (const s of [-1, 1]) stud(out, 'brick', M, s * 9.9 - 1.1, s * 9.9 + 1.1, C1, EAVE - 1, 0, 0.18, PANEL, { top: false });
    if (detail > 1) win(out, M, 0, 26, 2.4, 4.6, detail, { head: 'bow', color: STONE, glass: GLASS, frame: 0.35, bar: IRON, d: 0.12 });
    for (const s of [-1, 1]) win(out, M, s * 5, 9.5, 1.7, 3, detail, { color: STONE, glass: GLASS, frame: 0.3, bar: IRON, hood: 'slab' });
  }
  for (const s of [-1, 1]) face(out, 'tile', [[X + 0.85, EAVE + 0.02, s * (Tz + 0.8)], [0, EAVE + 0.02, s * (Tz + 0.8)], [0, RIDGE, 0], [X + 0.85, RIDGE, 0]], UP, TILE);
}

/** The nave's roof, the choir with its gable, the apse under a half dome, the low rooms round it, the bell cote. */
function back(out, detail) {
  const ze = -20.7;
  for (const s of [-1, 1]) {
    face(out, 'tile', [[s * (W + 0.8), EAVE + 0.02, ZF - 1.2], [s * (W + 0.8), EAVE + 0.02, ze - 0.7], [0, RIDGE, ze - 0.7], [0, RIDGE, ZF - 1.2]], UP, TILE);
    if (detail > 1) beam(out, 'tile', [s * (W + 0.75), EAVE + 0.1, ze - 0.6], [0, RIDGE + 0.05, ze - 0.6], 0.3, 0.3, TILED);
  }
  if (detail > 1) {
    beam(out, 'tile', [0, RIDGE + 0.02, 12], [0, RIDGE + 0.02, ZF - 1.4], 0.4, 0.25, TILED);
    for (const s of [-1, 1]) beam(out, 'tile', [s * 12, RIDGE + 0.02, 0], [s * (X + 0.5), RIDGE + 0.02, 0], 0.4, 0.25, TILED);
  }
  // Back of the front's gable.
  face(out, 'stone', [[-13.9, EAVE, ZF - 1.2], [13.9, EAVE, ZF - 1.2], [0, 41.4, ZF - 1.2]], [0, 0, -1], STONE);
  both(out, (o) => {
    wallRun(o, 'brick', [[W, -11.45], [W, ze]], 13, EAVE - 0.6, BRICK);
    wallRun(o, 'brick', [[W, ze], [0, ze]], 13, EAVE - 0.6, BRICK);
    sweep(o, 'trim', [[W, -11.45], [W, ze], [0, ze]], eave(detail, EAVE, 0.8), STONE, { closed: false });
    if (detail) win(o, facade([W, -11.45], [0, -1]), 5, 29.3, 1.9, 3.1, detail, { head: 'bow', color: PANEL, glass: GLASS, frame: 0.3, bar: IRON, slot: 'brick' });
  });
  const B = facade([0, ze], [-1, 0]);
  gable(out, B, W + 0.8, EAVE, RIDGE - EAVE, 0, 0.75, Math.min(detail, 2), 0.6, 0, BRICK);
  if (detail) win(out, B, 0, 35.8, 1, 2.4, detail, { head: 'round', color: PANEL, glass: VOID, frame: 0.3, bars: [0, 0], slot: 'brick', sill: false });
  const n = pick(detail, 8, 14, 24, 44),
    [r, h] = [9.7, 28.2],
    o = { capTop: false };
  lathe(out, 'brick', [0, ze], [[-1.2, r, r], [h - 0.6, r, r]], n, BRICK, o);
  lathe(out, 'trim', [0, ze], eave(detail, h, 0.7).map(([d, y]) => [y, r + d, r + d]), n, STONE, o);
  const m = pick(detail, 2, 3, 5, 9);
  lathe(out, 'lead', [0, ze], range(m + 1).map((i) => { const t = (i * Math.PI) / 2 / m; return [h + 5.4 * Math.sin(t), (r + 0.5) * Math.cos(t) + 0.02, (r + 0.5) * Math.cos(t) + 0.02]; }), n, LEAD, o);
  if (detail > 1) for (const i of range(9)) {
    const t = ((100 + i * 20) * Math.PI) / 180;
    for (const j of range(m)) {
      const p = (k) => { const e = (k * Math.PI) / 2 / m; return [Math.sin(t) * (r + 0.5) * Math.cos(e), h + 5.45 * Math.sin(e), ze + Math.cos(t) * (r + 0.5) * Math.cos(e)]; };
      beam(out, 'lead', p(j), p(j + 1), 0.14, 0.14, LEADD);
    }
    if (i % 2 && i !== 3 && i !== 5) continue;
    if (i === 4) win(out, tangent([0, ze], r, 180), 0, 19.5, 1.9, 3.8, detail, { head: 'bow', color: STONE, glass: GLASS, frame: 0.3, bar: IRON });
  }
  // The rooms round the apse.
  const ring0 = rect(-X, -33.8, X, -11.4);
  sweep(out, 'brick', ring0, [[0, -1.2], [0, detail ? 13.6 : 14.2]], BRICK);
  if (detail) sweep(out, 'trim', ring0, pick(detail, far, far, plain, plain)(14.2, 0.6), STONE);
  sweep(out, 'tile', ring0, detail ? [[0.6, 14.22], [-6.5, 17.2], [-6.6, 17.2]] : [[0, 14.2], [-6.5, 17.2]], TILE);
  cap(out, 'tile', offset(ring0, -6.5), 17.2, TILED);
  for (const [F, us] of [[wallFace([X, -11.4], [X, -33.8]), [4, 9, 14, 19]], [wallFace([X, -33.8], [-X, -33.8]), [5, 11, 17, 23.4, 29.4, 35.4]], [wallFace([-X, -33.8], [-X, -11.4]), [4, 9, 14, 19]]])
    for (const u of detail ? us : []) for (const y of [3, 8.6]) win(out, F, u, y, 1.2, 2.2, detail, { color: STONE, glass: GLASS, frame: 0.25, bar: IRON, hood: y > 5 ? 'slab' : 'none' });
  // The bell cote on the north side.
  const t = placed(out, { x: -15.6, z: -14 });
  block(t, 'brick', -2.6, -2.6, 2.6, 2.6, 14, 43, BRICK, { top: false });
  if (detail > 1) sweep(t, 'trim', rect(-2.6, -2.6, 2.6, 2.6), [[0, 39.8], [0.2, 39.9], [0.2, 40.2], [0, 40.3]], STONE);
  for (const a of [0, 90, 180, 270]) for (const u of detail ? [-1.15, 1.15] : []) win(t, tangent([0, 0], 2.6, a), u, 40.6, 1.1, 1.9, detail, { head: 'round', color: PANEL, glass: VOID, frame: 0.2, bars: [0, 0], slot: 'brick', sill: false });
  hipRoof(t, 'tile', -2.6, -2.6, 2.6, 2.6, 43, 44.4, TILE, { over: detail ? 0.5 : 0, thick: detail ? 0.25 : 0 });
}

const DOME = (t) => [50 + 8.7 * Math.sin(t), 10.1 * Math.pow(Math.cos(t), 0.88)];
/** The eight-sided drum, its attic with eight gabled dormers, the leaden dome and the lantern. */
function dome(out, detail) {
  const o = { capTop: false, rotation: Math.PI / 8 },
    k = 1 / Math.cos(Math.PI / 8),
    R = 11.3 * k, // corner radius of a side standing 11.3 m off the axis
    R2 = 10.5 * k;
  lathe(out, 'brick', [0, 0], [[EAVE - 0.6, R, R], [46.2, R, R]], 8, BRICK, o);
  lathe(out, 'trim', [0, 0], (detail > 1 ? [[46.1, 0], [46.25, 0.15], [46.6, 0.15], [46.85, 0.7], [47.2, 0.9], [47.25, -1.2]] : [[46.2, 0], [47.2, 0.9], [47.25, -1.2]]).map(([y, d]) => [y, R + d, R + d]), 8, STONE, o);
  lathe(out, 'brick', [0, 0], detail ? [[47.2, R2, R2], [49.6, R2, R2]] : [[47, R2, R2], [49.8, R2, R2], [50.2, 8.5, 8.5]], 8, BRICK, o);
  if (detail) lathe(out, 'trim', [0, 0], [[49.5, R2, R2], [49.75, R2 + 0.2, R2 + 0.2], [50.05, 9.6, 9.6]], 8, STONE, o);
  for (const i of range(8)) {
    const F = tangent([0, 0], 11.3, i * 45),
      A = tangent([0, 0], 10.5, i * 45),
      half = 11.3 * Math.tan(Math.PI / 8);
    if (detail) for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [half - 1.35, half - 0.02] : [-half + 0.02, -half + 1.35];
      stud(out, 'brick', F, a, b, EAVE - 0.5, 46, 0, detail > 1 ? 0.18 : 0.14, detail > 1 ? PANEL : BRICK, { top: false });
    }
    if (detail > 2) brackets(out, { ...F, length: 2 * half, P: (u, v, d) => F.P(u - half, v, d) }, 46.8, 0.3, 0.12, 0.55, 0.85, 0.32, STONE);
    if (i % 2) {
      win(out, F, 0, 39.2, 2.1, 4.5, detail, { color: PALE, glass: GLASS, frame: 0.42, bar: IRON, bars: [2, 5], hood: 'bow', depth: 0.25 });
    } else if (detail > 1) {
      stud(out, 'brick', F, -3, 3, 40.7, 45.4, 0, 0.1, PANEL);
    }
    // Dormers.
    if (!detail) {
      flat(out, 'glass', A, -1.1, 1.1, 47.7, 49.8, 0.2, GLASS);
      continue;
    }
    stud(out, 'trim', A, -1.45, 1.45, 47.2, 50.7, -2.6, 0.25, STONE);
    flat(out, 'glass', A, -0.82, 0.82, 48, 50, detail > 1 ? 0.3 : 0.37, GLASS);
    if (detail > 1) {
      for (const s of [-1, 1]) stud(out, 'trim', A, s * 1.05 - 0.22, s * 1.05 + 0.22, 47.8, 50.2, 0.2, 0.45, PALE, { bottom: true });
      stud(out, 'trim', A, -1.27, 1.27, 50, 50.3, 0.2, 0.47, PALE, { bottom: true });
      if (detail > 2) for (const [a, b, y, Y] of [[-0.05, 0.05, 48, 50], [-0.5, -0.42, 48, 50], [0.42, 0.5, 48, 50], [-0.82, 0.82, 48.62, 48.7], [-0.82, 0.82, 49.3, 49.38]]) flat(out, 'glass', A, a, b, y, Y, 0.35, IRON);
      for (const s of [-1, 1]) for (const u of [2.1, 2.9]) stud(out, 'brick', A, s * u - 0.28, s * u + 0.28, 47.25, 49.5, 0, 0.18, PANEL, { top: false });
    }
    const [w, y, Y, d] = [1.75, 50.7, 51.55, 0.65];
    face(out, 'trim', [A.P(-w, y, d), A.P(w, y, d), A.P(0, Y, d)], out3(A), PALE);
    for (const s of [-1, 1]) face(out, 'lead', [A.P(s * w, y, d), A.P(0, Y, d), A.P(0, Y, -4), A.P(s * w, y, -4)], [A.along[0] * s, 1.5, A.along[1] * s], LEADD);
    if (detail > 1) face(out, 'trim', [A.P(-w, y, d), A.P(w, y, d), A.P(w, y, -1), A.P(-w, y, -1)], DOWN, STONE);
  }
  const n = pick(detail, 12, 16, 32, 64),
    m = pick(detail, 3, 5, 8, 14),
    end = 1.32,
    p = { capTop: false };
  lathe(out, 'lead', [0, 0], range(m + 1).map((i) => { const [y, q] = DOME((end * i) / m); return [y - (i ? 0 : detail ? 0.2 : 0.6), q, q]; }), n, LEAD, p);
  // Broad ribs over the corners, thin seams between.
  const steps = pick(detail, 0, 4, 7, 12);
  for (const i of range(detail > 2 ? 40 : 8)) {
    const wide = detail < 3 || i % 5 === 0;
    const t = ((detail > 2 ? i * 9 : i * 45) + 22.5) * (Math.PI / 180),
      w = wide ? 0.95 : 0.08,
      lift = wide ? 0.18 : 0.09;
    const at = ([y, q], e, l) => [Math.sin(t) * (q + l) + Math.cos(t) * e, y + l * 0.4, Math.cos(t) * (q + l) - Math.sin(t) * e];
    for (const j of range(steps)) {
      const [a, b] = [DOME((end * j) / steps), DOME((end * (j + 1)) / steps)],
        [e, g] = [w * (1 - (0.7 * j) / steps), w * (1 - (0.7 * (j + 1)) / steps)];
      quad4(out, 'lead', at(a, -e, lift), at(a, e, lift), at(b, g, lift), at(b, -g, lift), wide ? RIB : LEADD);
      if (detail < 2) continue;
      quad4(out, 'lead', at(a, -e, -0.12), at(a, -e, lift), at(b, -g, lift), at(b, -g, -0.12), LEADD);
      quad4(out, 'lead', at(a, e, lift), at(a, e, -0.12), at(b, g, -0.12), at(b, g, lift), LEADD);
    }
  }
  // The lantern.
  const y = 58.1,
    s = pick(detail, 6, 8, 16, 24);
  lathe(out, 'trim', [0, 0], [[y - 0.4, 3.35, 3.35], [y + 0.4, 3.25, 3.25], [y + 0.6, 2.4, 2.4], [y + 0.65, 1.2, 1.2]], s, STONE, p);
  lathe(out, 'trim', [0, 0], [[y + 0.4, 1.7, 1.7], [62, 1.7, 1.7]], detail ? 8 : 6, STONE, { ...p, rotation: detail ? Math.PI / 8 : 0 });
  lathe(out, 'trim', [0, 0], detail > 1 ? [[61.7, 1.75, 1.75], [62.2, 2.15, 2.15], [62.5, 2.3, 2.3], [62.7, 2.3, 2.3], [62.75, 1.6, 1.6]] : [[61.7, 1.75, 1.75], [62.7, 2.3, 2.3], [62.75, 1.6, 1.6]], s, PALE, p);
  for (const i of detail ? range(8) : []) {
    const F = tangent([0, 0], 1.7 * Math.cos(Math.PI / 8), i * 45);
    win(out, F, 0, y + 0.8, 0.72, 2.6, Math.min(detail, 2), { head: 'round', color: PALE, glass: VOID, frame: 0.1, bars: [0, 0] });
    if (detail < 2) continue;
    const G = tangent([0, 0], 1.7, i * 45 + 22.5);
    for (const [d, a, D, b] of [[0.75, y + 0.45, 0.6, y + 1.5], [0.6, y + 1.5, 0.35, 61.8]]) {
      quad4(out, 'trim', G.P(-0.17, a, d), G.P(0.17, a, d), G.P(0.17, b, D), G.P(-0.17, b, D), PALE);
      quad4(out, 'trim', G.P(-0.17, a, -0.1), G.P(-0.17, a, d), G.P(-0.17, b, D), G.P(-0.17, b, -0.1), STONE);
      quad4(out, 'trim', G.P(0.17, a, d), G.P(0.17, a, -0.1), G.P(0.17, b, -0.1), G.P(0.17, b, D), STONE);
    }
  }
  const c = range(5).map((i) => { const t = (i * Math.PI) / 8.6; return [62.7 + 2 * Math.sin(t), 1.85 * Math.cos(t), 1.85 * Math.cos(t)]; });
  lathe(out, 'lead', [0, 0], detail > 1 ? c : [c[0], c[2], c[4]], s, LEAD, { capTop: true });
  if (detail) lathe(out, 'lead', [0, 0], [[64.6, 0.15, 0.15], [65, 0.48, 0.48], [65.45, 0.48, 0.48], [65.8, 0.12, 0.12]], detail > 1 ? 10 : 5, IRON);
  cross(out, detail ? 65.7 : 64.6, 67.8, detail);
}

/** The broad steps along the front. */
function steps(out, detail) {
  const w = 17.6,
    F = facade([0, ZF + 1.9], [1, 0]);
  block(out, 'trim', -w, ZF - 0.4, w, ZF + 1.9, -1.2, FLOOR, STONE);
  if (detail === 1) block(out, 'trim', -w, ZF + 1.8, w, ZF + 3.2, -1.2, FLOOR * 0.5, SHADE);
  if (detail > 1) stairs(out, 'trim', F, -w, w, 0, FLOOR, 0, 2.6, detail > 2 ? 8 : 4, STONE);
  if (detail > 2) for (const s of [-1, 1]) {
    beam(out, 'lead', [s * 15.6, FLOOR + 0.9, ZF + 1.8], [s * 15.6, 1, ZF + 4.3], 0.07, 0.07, IRON);
    for (const [z, y] of [[1.8, FLOOR], [4.3, 0.05]]) beam(out, 'lead', [s * 15.6, y - 0.1, ZF + z], [s * 15.6, y + 0.95, ZF + z], 0.07, 0.07, IRON);
  }
}

function build(out, detail) {
  steps(out, detail);
  middle(out, detail);
  both(out, (half) => {
    lower(half, detail);
    upper(half, detail);
  });
  side(placed(out), detail, false);
  side(placed(out, { flip: true }), detail, true);
  crown(out, detail);
  back(out, detail);
  dome(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'stone', 'tile', 'lead', 'trim', 'glass'] });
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
