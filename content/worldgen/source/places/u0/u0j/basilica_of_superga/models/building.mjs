/**
 * Basilica of Superga above Turin (Filippo Juvarra, 1717-31): a domed rotunda behind a deep temple portico, two
 * low wings carrying bell towers, and the monastery round its court behind.
 *
 * Frame (footprint.json): origin under the lantern, +Z runs out through the portico toward Turin, +X to the
 * bell tower on the visitor's right. Y = 0 is the square; the church floor stands FLOOR above it on a balustraded
 * terrace. Plan: the mapped parts. Heights: a long-lens side view scaled to the mapped plan and the published
 * 75 m. The front is symmetrical about x = 0 (`both`). Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  gableRoof,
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
export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  stone: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.05 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const OCHRE = rgb('e2b679'),
  DEEPOCHRE = rgb('cf9f62'),
  STONE = rgb('dcd7cb'),
  PALE = rgb('e6e2d8'),
  SHADE = rgb('b4ada0'),
  DARK = rgb('77726a'),
  LEAF = rgb('c2bbac');
const LEAD = rgb('7c6c6a'),
  RIB = rgb('8c7d7a'),
  GREY = rgb('7f8389'),
  COPING = rgb('9a9b9a'),
  TILE = rgb('a06a57'),
  BRICK = rgb('bf9f80'),
  BRICKTRIM = rgb('c9b092');
const GLASS = rgb('4a545c'),
  WHITE = rgb('e9e8e2'),
  DOOR = rgb('46544e'),
  VOID = rgb('4b4034'),
  IRON = rgb('4a4742'),
  PAVE = rgb('c0b8a9');

const FLOOR = 3.8,
  CAP = 17.4, // top of the great order's capitals
  C0 = 21.4, // top of the main cornice
  RAIL = 25.1; // top of the balustrade
const R = 16; // the rotunda's wall
const D = { foot: 28.4, base: 29.8, cap: 38.4, top: 41, attic: 44.4, dome: 58.6 };
const TOWER = [24.7, -9.4];

/** The wings' and rotunda's joint outline on the +X side, from the portico round to the monastery. */
const WING = { x0: 14, x1: 33, z0: -17, z1: -2.2 };
const cornice = [[0, CAP], [0.25, CAP + 0.05], [0.12, CAP + 1.5], [0.25, C0 - 1.35], [0.95, C0 - 0.55], [1.05, C0], [-0.4, C0 + 0.05]];
const slim = [cornice[0], [0.95, C0 - 0.4], [0.95, C0], cornice[6]];
const flush = [[0, CAP], [0.9, C0], [-0.4, C0 + 0.05]];

/** Plan points on the circle of the rotunda from `a` to `b` degrees (0 = front, growing toward +X). */
const arcOf = (r, a, b, n) => range(n + 1).map((i) => {
  const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
  return [r * Math.sin(t), r * Math.cos(t)];
});

/** The rotunda below its balustrade: one half, from the axis of the door to the wing. */
function rotunda(out, detail) {
  const n = pick(detail, 5, 7, 15, 30);
  const wall = arcOf(R, 0, 147, n); // on past the wing as far as the choir
  wallRun(out, 'stucco', wall, -1.2, CAP, OCHRE); // down to the ground, for the light wells beside the choir
  sweep(out, 'trim', arcOf(R, 25, 147, detail > 2 ? 24 : detail > 1 ? 12 : 6), pick(detail, flush, flush, slim, cornice), STONE, { closed: false });
  const P = (t) => tangent([0, 0], R, t);
  for (const t of [32, 61, 73, 100]) pilaster(out, P(t), 0, 0.85, FLOOR, CAP, 0.45, detail, { color: STONE, tip: PALE, leaf: LEAF, cap: 1.7, base: 0.8, deep: -0.05 });
  for (const t of [46.5, 87]) {
    const F = P(t);
    win(out, F, 0, 12.9, 2.3, 3, detail, { color: detail > 2 ? DEEPOCHRE : OCHRE, bar: IRON, glass: GLASS, frame: 0.5, slot: 'stucco', bars: [1, 2] });
    if (detail < 2) continue;
    niche(out, F, 0, 1, 5.6, 9.1, detail);
    stud(out, 'stucco', F, -3.1, 3.1, 11.1, 11.35, -0.4, 0.25, DEEPOCHRE, { bottom: true });
    stud(out, 'stucco', F, -3.1, 3.1, 11.9, 12.15, -0.4, 0.2, DEEPOCHRE, { bottom: true });
  }
  if (detail > 1) for (const y of [6, 13]) niche(out, P(67), 0, 0.9, y, y + 2.7, detail);
  if (detail > 1) stud(out, 'trim', P(67), -1, 1, FLOOR, FLOOR + 0.6, -0.1, 0.16, STONE);
  // Under the portico: the door and the window over it are drawn once, in `portico`.
  const rail = arcOf(R + 0.35, 28, 118, detail > 1 ? 9 : 5);
  balustrade(out, rail, C0, RAIL - C0 - 0.6, detail, { color: STONE, dark: DARK, step: 0.55, every: 7 });
}
/** A blind arched niche in the stucco. */
function niche(out, F, u, half, low, spring, detail) {
  const n = detail > 2 ? 5 : 2;
  const a = arch(u, half + 0.3, low, spring, half + 0.3, n),
    b = arch(u, half, low, spring, half, n);
  pane(out, 'stucco', F, b, 0.05, DEEPOCHRE);
  reveal(out, 'stucco', F, a, b, 0.18, 0.18, OCHRE);
  if (detail > 2) reveal(out, 'stucco', F, a, a, -0.02, 0.18, OCHRE);
  if (detail > 2) stud(out, 'stucco', F, u - half - 0.5, u + half + 0.5, low - 0.3, low, -0.02, 0.3, DEEPOCHRE, { bottom: true });
}

/** The roof between balustrade and drum: a flat walk, then two steps up to the drum's foot. */
function steps(out, detail) {
  const n = pick(detail, 12, 16, 32, 48);
  const l = [[C0, R + 0.2, R + 0.2], [C0 + 0.3, R - 0.7, R - 0.7], [C0 + 3, R - 0.8, R - 0.8], [C0 + 3.3, R - 1.3, R - 1.3], [D.foot - 0.4, R - 1.6, R - 1.6], [D.foot, R - 1.7, R - 1.7]];
  // The walk is lead; the drum's foot over it is the same pale stone as the pedestals.
  lathe(out, 'lead', [0, 0], l.slice(0, 2), n, COPING, { capTop: true });
  lathe(out, 'trim', [0, 0], detail > 1 ? l.slice(1) : [l[1], l[2], l[5]], n, STONE, { capTop: true });
}

/** The drum: eight arched windows between eight pairs of columns, and the attic with its oval lights. */
function drum(out, detail) {
  const [r, rc, n] = [12.7, 14.1, pick(detail, 8, 16, 32, 48)];
  const o = { rotation: Math.PI / 2 + Math.PI / n, capTop: false };
  lathe(out, 'stucco', [0, 0], [[D.foot - 0.2, r, r], [D.cap + 0.1, r, r]], n, OCHRE, o);
  const lines = detail > 1 ? [[D.cap, r + 0.05, r + 0.05], [D.cap + 1.3, r + 0.2, r + 0.2], [D.top - 0.4, r + 0.8, r + 0.8], [D.top, r + 0.9, r + 0.9], [D.top + 0.1, r - 0.1, r - 0.1]] : [[D.cap, r, r], [D.top, r + 0.9, r + 0.9], [D.top + 0.1, r - 0.1, r - 0.1]];
  lathe(out, 'trim', [0, 0], lines, n, STONE, o);
  lathe(out, 'stucco', [0, 0], [[D.top, r - 0.2, r - 0.2], [D.attic - 0.4, r - 0.2, r - 0.2]], n, OCHRE, o);
  lathe(out, 'trim', [0, 0], [[D.attic - 0.5, r - 0.2, r - 0.2], [D.attic - 0.1, r + 0.35, r + 0.35], [D.attic + 0.05, r - 0.3, r - 0.3]], n, SHADE, o);
  for (const k of range(8)) {
    const F = tangent([0, 0], r, k * 45);
    win(out, F, 0, D.base + 0.2, 2.9, 7.2, detail, { head: 'round', color: DEEPOCHRE, glass: GLASS, bar: WHITE, frame: 0.55, slot: 'stucco', bars: [2, 4], d: 0.02 });
    const A = tangent([0, 0], r - 0.2, k * 45);
    oculus(out, A, 0, D.top + 1.75, 1.3, 1, detail, { rim: 0.35, color: OCHRE, glass: GLASS, slot: 'stucco' });
    // A pair of columns on one pedestal, carrying a forward break of the cornice and an attic pier.
    const G = tangent([0, 0], rc, k * 45 + 22.5);
    const w = 2.15;
    stud(out, 'trim', G, -w, w, D.foot - 0.6, D.base, -2, 0.75, STONE);
    for (const s of [-1, 1]) column(out, [G.P(s * 1.35, 0, 0)[0], G.P(s * 1.35, 0, 0)[2]], 0.55, D.base, D.cap, detail, { color: STONE, tip: PALE, cap: 1.2, sides: pick(detail, 4, 4, 6, 12) });
    if (detail > 1) stud(out, 'stucco', G, -0.75, 0.75, D.base, D.cap, -1.6, -1.1, DEEPOCHRE, { top: false });
    stud(out, 'trim', G, -w, w, D.cap, D.top - 0.65, -2, 0.62, STONE, { bottom: true, top: false });
    stud(out, 'trim', G, -w - 0.35, w + 0.35, D.top - 0.65, D.top + 0.05, -2, 1.05, STONE, { bottom: true });
    stud(out, 'stucco', G, -w + 0.2, w - 0.2, D.top + 0.05, D.attic - 0.5, -2.4, -0.75, OCHRE, { top: false });
    if (detail > 1) stud(out, 'trim', G, -w, w, D.attic - 0.5, D.attic, -2.4, -0.5, SHADE, { bottom: true });
    else stud(out, 'trim', G, -w, w, D.attic - 0.5, D.attic, -2.4, -0.55, SHADE);
    if (detail > 2) for (const s of [-1, 1]) flat(out, 'stucco', G, s * 1.05 - 0.55, s * 1.05 + 0.55, D.top + 0.6, D.attic - 0.9, -0.68, DEEPOCHRE);
  }
}

const DOME = (t) => [D.attic + (D.dome - D.attic) * Math.sin(t), 13 * Math.pow(Math.cos(t), 0.88)];
const DEND = 1.24;
function dome(out, detail) {
  const [n, m] = pick(detail, [16, 4], [16, 5], [32, 8], [64, 14]);
  const at = (i) => DOME((DEND * i) / m);
  lathe(out, 'lead', [0, 0], range(m + 1).map((i) => [at(i)[0], at(i)[1], at(i)[1]]), n, LEAD, { capTop: false, rotation: Math.PI / 2 });
  // Paired ribs over the paired columns.
  const steps = pick(detail, 0, 3, 6, 12);
  if (detail) for (const k of range(8)) for (const s of detail > 1 ? [-1, 1] : [0]) {
    const w = detail > 1 ? 0.42 : 1.3;
    for (const i of range(steps)) {
      const [y, r] = DOME((DEND * i) / steps),
        [Y, q] = DOME((DEND * (i + 1)) / steps);
      const at2 = (rad, e, lift) => {
        const a = (((k * 45 + 22.5) + s * 4.6) * Math.PI) / 180,
          x = rad + lift;
        return [x * Math.sin(a) + e * Math.cos(a), 0, x * Math.cos(a) - e * Math.sin(a)];
      };
      const p = (rad, h, e, lift) => { const v = at2(rad, e, lift); return [v[0], h + lift * 0.3, v[2]]; };
      const e = w * (1 - i / steps / 2.4), g = w * (1 - (i + 1) / steps / 2.4), l = 0.22;
      quad4(out, 'lead', p(r, y, -e, l), p(r, y, e, l), p(q, Y, g, l), p(q, Y, -g, l), RIB);
      if (detail < 3) continue;
      quad4(out, 'lead', p(r, y, -e, -0.1), p(r, y, -e, l), p(q, Y, -g, l), p(q, Y, -g, -0.1), RIB);
      quad4(out, 'lead', p(r, y, e, l), p(r, y, e, -0.1), p(q, Y, g, -0.1), p(q, Y, g, l), RIB);
    }
  }
  // Two tiers of dormers over the windows.
  for (const k of range(8)) for (const [y, r, w, h] of detail > 1 ? [[49.4, 11.95, 0.95, 1.7], [55.2, 7.9, 0.6, 1]] : [[49.4, 11.95, 1, 1.8]]) {
    const F = tangent([0, 0], r, k * 45);
    if (detail < 2) { flat(out, 'trim', F, -w, w, y, y + h, 0.5, PALE); continue; }
    stud(out, 'trim', F, -w - 0.3, w + 0.3, y - 0.3, y + h, -1.4, 0.45, PALE, { bottom: true });
    stud(out, 'trim', F, -w - 0.5, w + 0.5, y + h, y + h + 0.25, -1.6, 0.6, PALE, { bottom: true });
    flat(out, 'glass', F, -w * 0.55, w * 0.55, y + 0.15, y + h - 0.3, 0.52, GLASS);
  }
}

function lantern(out, detail) {
  const n = pick(detail, 6, 8, 16, 24),
    o = { capTop: false };
  const y = 57.6;
  lathe(out, 'trim', [0, 0], [[y - 0.3, 5, 5], [y + 0.3, 5, 5], [y + 0.6, 4.4, 4.4], [y + 0.7, 2.6, 2.6]], n, STONE, o);
  lathe(out, 'trim', [0, 0], [[y + 0.5, 2.45, 2.45], [65.2, 2.45, 2.45]], detail > 1 ? 16 : 8, STONE, { ...o, rotation: Math.PI / 16 });
  lathe(out, 'trim', [0, 0], [[65, 2.45, 2.45], [65.5, 3.5, 3.5], [65.9, 3.5, 3.5], [66, 2.2, 2.2]], n, STONE, o);
  lathe(out, 'trim', [0, 0], [[65.9, 2.3, 2.3], [67.6, 2.1, 2.1], [67.9, 2.5, 2.5], [68.1, 2.4, 2.4], [68.2, 1.7, 1.7]], n, SHADE, o);
  lathe(out, 'lead', [0, 0], [[68.1, 1.9, 1.9], [68.9, 1.5, 1.5], [70, 0.7, 0.7], [70.8, 0.35, 0.35]], n, LEAD, o);
  lathe(out, 'lead', [0, 0], [[70.7, 0.3, 0.3], [71.2, 0.75, 0.75], [71.8, 0.75, 0.75], [72.3, 0.1, 0.1]], detail > 1 ? 10 : 5, rgb('a57a4b'));
  cross(out, 72.2, 75, detail);
  for (const k of range(8)) {
    const F = tangent([0, 0], 2.42, k * 45);
    win(out, F, 0, y + 1.2, 1.15, 5.4, detail, { head: 'round', color: STONE, glass: GLASS, frame: 0.12, bar: IRON, bars: [1, 5], sill: false });
    if (detail < 2) continue;
    const G = tangent([0, 0], 2.4, k * 45 + 22.5);
    stud(out, 'trim', G, -0.32, 0.32, y + 0.6, 65.4, 0, 0.8, STONE, { top: false });
    vase(out, [G.P(0, 0, 0.55)[0], G.P(0, 0, 0.55)[2]], 65.9, 1.9, detail, SHADE);
  }
}
function cross(out, y, Y, detail, at = [0, 0]) {
  const w = detail > 1 ? 0.16 : 0.3;
  beam(out, 'lead', [at[0], y, at[1]], [at[0], Y, at[1]], w, w, IRON);
  beam(out, 'lead', [at[0] - (Y - y) * 0.3, y + (Y - y) * 0.66, at[1]], [at[0] + (Y - y) * 0.3, y + (Y - y) * 0.66, at[1]], w, w, IRON);
  if (detail > 2) for (const [a, b] of [[-0.3, 0.66], [0.3, 0.66], [0, 1]]) sphere(out, 'lead', [at[0] + a * (Y - y), y + b * (Y - y), at[1]], [0.2, 0.2, 0.2], IRON, 6, 4);
}

/** One wing: three bays of the great order, its balustrade, and the bell tower. */
function wing(out, detail) {
  const { x0, x1, z0, z1 } = WING;
  const path = [[x0 + 1, z1], [x1, z1], [x1, z0]];
  wallRun(out, 'stucco', [[x0, z1], [x1, z1], [x1, z0]], FLOOR - 0.3, CAP, OCHRE);
  wallRun(out, 'stucco', [[15.4, z0], [x0 - 2, z0], [x0 - 2, -10.4]], -1.2, C0, OCHRE); // the side toward the light well
  sweep(out, 'trim', path, pick(detail, flush, flush, slim, cornice), STONE, { closed: false });
  const F = wallFace([x0, z1], [x1, z1]),
    S = wallFace([x1, z1], [x1, z0]);
  const o = { color: STONE, tip: PALE, leaf: LEAF, cap: 1.7, base: 0.8 };
  for (const [u, w] of [[7.2, 0.8], [13.6, 0.8], [18.1, 0.85]]) pilaster(out, F, u, w, FLOOR, CAP, 0.4, detail, o);
  for (const u of [0.9, 9, 11.6, 14]) pilaster(out, S, u, 0.8, FLOOR, CAP, 0.4, detail, o);
  const w = { color: PALE, bar: WHITE, glass: GLASS, frame: 0.14, bars: [1, 3], hood: 'bow' };
  for (const [u, kind] of [[4.5, 1], [10.4, 0], [15.85, 1]]) {
    win(out, F, u, 12.7, 1.5, 3.2, detail, w);
    if (kind) {
      if (detail > 1) oculus(out, F, u, 9.4, 0.72, 0.72, detail, { rim: 0.35, color: OCHRE, glass: GLASS, slot: 'stucco' });
      win(out, F, u, FLOOR + 0.5, 1.3, 2.9, detail, { ...w, hood: 'none', bar: IRON });
    } else win(out, F, u, 6.1, 1.5, 3.7, detail, { ...w, head: 'round', color: OCHRE, slot: 'stucco', frame: 0.35, hood: 'none', bar: IRON, bars: [1, 5] });
  }
  for (const u of [5]) {
    win(out, S, u, 12.7, 1.5, 3.2, detail, w);
    win(out, S, u, 6.1, 1.5, 3.7, detail, { ...w, head: 'round', color: OCHRE, slot: 'stucco', frame: 0.35, hood: 'none', bar: IRON, bars: [1, 5] });
  }
  if (detail > 1) for (const [G, a, b] of [[F, 2.3, 18], [S, 1.7, 8.2]]) stud(out, 'stucco', G, a, b, 11.1, 11.4, 0, 0.18, DEEPOCHRE, { bottom: detail > 2 });
  // Roof walk and its rail.
  cap(out, 'lead', [[x0 - 2, z0], [x0 - 2, z1 + 0.3], [x1 + 0.3, z1 + 0.3], [x1 + 0.3, z0]], C0 + 0.02, COPING);
  const h = RAIL - C0 - 0.6;
  const rail = { color: STONE, dark: DARK, step: 0.55, every: 7 };
  balustrade(out, [[TOWER[0] + 4.4, z1 + 0.2], [x1 + 0.2, z1 + 0.2], [x1 + 0.2, z0]], C0, h, detail, rail);
  balustrade(out, [[x0 + 1.4, z1 + 0.2], [TOWER[0] - 4.4, z1 + 0.2]], C0, h, detail, rail);
  wallRun(out, 'stone', [[x1 - 0.2, z0], [x0 - 2, z0]], C0 - 0.4, C0 + 0.02, BRICK);
}

/** A bell tower: the clock's block, the belfry with its corner columns, an attic and a leaden bulb. */
function bellTower(out, detail) {
  const [x, z] = TOWER,
    t = placed(out, { x, z });
  const faces = [0, 90, 180, 270];
  const Q = (half, k) => rect(-half, -half, half, half).map(([a, b]) => [a * k, b * k]);
  // Clock block.
  block(t, 'stucco', -4.4, -4.4, 4.4, 4.4, C0 - 0.2, 26.4, OCHRE, { topSlot: 'lead', topColor: COPING });
  if (detail > 1) sweep(t, 'trim', Q(4.4, 1), [[0, 25.7], [0.3, 25.9], [0.3, 26.4], [-0.6, 26.5]], STONE);
  block(t, 'trim', -3.9, -3.9, 3.9, 3.9, 26.4, D.foot + 0.4, STONE);
  for (const a of detail > 1 ? faces : [0, 90, 270]) {
    const F = tangent([0, 0], 4.4, a);
    if (detail < 2) { flat(t, 'trim', F, -1.3, 1.3, 22.6, 25.2, 0.2, PALE); continue; }
    const n = detail > 2 ? 20 : 10;
    // The round-headed gable over the dial.
    const head = arch(0, 2.5, C0 + 0.4, 24.4, 2.5, detail > 2 ? 8 : 4);
    pane(t, 'stucco', F, head, 0.45, OCHRE);
    reveal(t, 'stucco', F, head, head, -1.4, 0.45, DEEPOCHRE);
    const rim = arch(0, 2.8, 24.3, 24.4, 2.8, detail > 2 ? 8 : 4);
    reveal(t, 'trim', F, rim, arch(0, 2.35, 24.3, 24.4, 2.35, detail > 2 ? 8 : 4), 0.75, 0.75, STONE);
    reveal(t, 'trim', F, rim, rim, -1.4, 0.75, STONE);
    pane(t, 'trim', F, ring(0, 24.2, 1.45, 1.45, n), 0.52, WHITE);
    hoop(t, 'stucco', F, 0, 24.2, 1.45, 1.45, 0.45, 0.7, n, DEEPOCHRE, 0.45);
    if (detail < 3) continue;
    for (const h of range(12)) {
      const g = (h * Math.PI) / 6;
      flat(t, 'glass', F, 1.18 * Math.cos(g) - 0.07, 1.18 * Math.cos(g) + 0.07, 24.2 + 1.18 * Math.sin(g) - 0.14, 24.2 + 1.18 * Math.sin(g) + 0.14, 0.58, IRON);
    }
    beam(t, 'glass', F.P(0, 24.2, 0.6), F.P(-0.35, 25, 0.6), 0.1, 0.06, IRON);
    beam(t, 'glass', F.P(0, 24.2, 0.6), F.P(0.55, 23.4, 0.6), 0.1, 0.06, IRON);
  }
  // Belfry: a square with arched openings, open through.
  const [y0, y1, half] = [D.foot + 0.4, 38.4, 2.75];
  const hole = arch(0, 1.15, y0 + 1.1, 34.6, 1.15, pick(detail, 1, 1, 3, 6));
  for (const a of faces) {
    const F = tangent([0, 0], half, a);
    if (detail < 2) {
      flat(t, 'stucco', F, -half, half, y0, y1, 0, OCHRE);
      flat(t, 'glass', F, -1.15, 1.15, y0 + 1.1, 35.6, 0.12, VOID);
      continue;
    }
    pierced(t, 'stucco', F, -half, half, y0, y1, hole, 0, OCHRE);
    pierced(t, 'stucco', F, -half + 0.7, half - 0.7, y0, y1, hole, -0.7, DEEPOCHRE, true);
    reveal(t, 'stucco', F, hole, hole, 0, -0.7, DEEPOCHRE);
    const o = arch(0, 1.5, y0 + 1.1, 34.6, 1.5, detail > 2 ? 6 : 3);
    reveal(t, 'trim', F, o, hole, 0.18, 0.18, STONE);
    if (detail > 2) reveal(t, 'trim', F, o, o, 0, 0.18, STONE);
    stud(t, 'trim', F, -0.35, 0.35, 35.6, 36.8, 0, 0.35, STONE, { bottom: true });
    flat(t, 'trim', F, -1.15, 1.15, y0 + 1.1, y0 + 2, -0.2, SHADE);
  }
  if (detail > 1) {
    block(t, 'stucco', -half + 0.3, -half + 0.3, half - 0.3, half - 0.3, y0 + 0.9, y0 + 1.1, DEEPOCHRE);
    lathe(t, 'lead', [0, 0], [[31.4, 1.15, 1.15], [31.9, 0.95, 0.95], [33, 0.7, 0.7], [33.6, 0.3, 0.3]], detail > 2 ? 12 : 6, IRON, { capBottom: true });
    beam(t, 'lead', [-half + 0.5, 33.7, 0], [half - 0.5, 33.7, 0], 0.25, 0.25, IRON);
    cap(t, 'stucco', rect(-half, -half, half, half), 37.6, DEEPOCHRE, { down: true });
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const e = 3.2;
    if (detail > 1) block(t, 'trim', sx * e - 0.75, sz * e - 0.75, sx * e + 0.75, sz * e + 0.75, D.foot - 0.6, y0 + 0.7, STONE);
    column(t, [sx * e, sz * e], 0.52, y0 + 0.5, y1, detail, { color: STONE, tip: PALE, cap: 1.15, sides: pick(detail, 4, 4, 6, 12) });
    // The entablature breaks forward over each column.
    block(t, 'trim', sx * e - 0.7, sz * e - 0.7, sx * e + 0.7, sz * e + 0.7, y1, 40.2, STONE, { bottom: true, top: false });
    block(t, 'trim', sx * e - 1, sz * e - 1, sx * e + 1, sz * e + 1, 40.2, 41, STONE, { bottom: true });
    if (detail > 1) vase(t, [sx * (e + 0.15), sz * (e + 0.15)], 41, 2.6, detail, SHADE);
  }
  sweep(t, 'trim', Q(half, 1), detail > 1 ? [[0, y1 - 0.2], [0.15, y1], [0.15, 40], [0.7, 40.4], [0.7, 41], [-0.8, 41.05]] : [[0, y1 - 0.2], [0.7, 41], [-0.8, 41.05]], STONE);
  // Attic with oval lights, its own small vases, and the bulb.
  const oct = range(8).map((i) => { const a = Math.PI / 8 - (i * Math.PI) / 4; return [2.75 * Math.cos(a), 2.75 * Math.sin(a)]; });
  sweep(t, 'stucco', oct, [[0, 40.9], [0, 45]], OCHRE);
  sweep(t, 'trim', oct, [[0, 44.6], [0.4, 45], [0.4, 45.3], [-1.4, 45.4]], STONE);
  for (const a of faces) {
    if (detail > 1) oculus(t, tangent([0, 0], 2.54, a), 0, 43, 0.75, 0.55, detail, { rim: 0.25, color: STONE, glass: VOID });
    const p = tangent([0, 0], 2.6, a + 45).P(0, 0, 0);
    if (detail > 1) vase(t, [p[0], p[2]], 45.3, 1.7, detail, SHADE);
  }
  const bulb = [[45.3, 1.9, 1.9], [46.2, 1.5, 1.5], [46.6, 2.1, 2.1], [47.4, 2.55, 2.55], [48.4, 2.35, 2.35], [49.3, 1.5, 1.5], [50.6, 0.95, 0.95], [52.6, 0.8, 0.8], [53.2, 1.15, 1.15], [53.5, 1.1, 1.1], [54.8, 0.35, 0.35]];
  lathe(t, 'lead', [0, 0], detail > 1 ? bulb : [bulb[0], bulb[3], bulb[5], bulb[7], bulb[10]], pick(detail, 5, 6, 10, 18), GREY, { capTop: false });
  lathe(t, 'lead', [0, 0], [[54.7, 0.3, 0.3], [55.2, 0.62, 0.62], [55.8, 0.62, 0.62], [56.3, 0.08, 0.08]], detail > 1 ? 8 : 4, rgb('a57a4b'));
  cross(t, 56.2, 58.8, detail);
}

/** The temple portico, its door and its flat roof behind the pediment. */
function portico(out, detail) {
  const [zf, zb] = [30.4, 13.4],
    hw = 7.6;
  const cols = [[-6.75, zf], [-3.05, zf], [3.05, zf], [6.75, zf], [-6.75, 26.7], [6.75, 26.7], [-6.75, 20.6], [6.75, 20.6]];
  for (const c of cols) {
    column(out, c, 0.86, FLOOR, CAP, detail, { color: STONE, tip: PALE, cap: 1.8, sides: pick(detail, 5, 6, 9, 18) });
    if (detail > 2) block(out, 'trim', c[0] - 1.18, c[1] - 1.18, c[0] + 1.18, c[1] + 1.18, FLOOR, FLOOR + 0.28, PALE);
  }
  for (const s of [-1, 1]) block(out, 'trim', s * 6.75 - 0.85, zb, s * 6.75 + 0.85, 17.1, FLOOR - 0.2, CAP, STONE);
  // Entablature: a beam round three sides, its soffit panelled between.
  const path = [[-hw, zb], [-hw, zf + 0.85], [hw, zf + 0.85], [hw, zb]];
  sweep(out, 'trim', path, pick(detail, flush, flush, slim, cornice), STONE, { closed: false });
  sweep(out, 'trim', [[hw, zb], [hw, zf + 0.85], [-hw, zf + 0.85], [-hw, zb]].map(([x, z], i) => [x * 0.77, i === 1 || i === 2 ? zf - 0.85 : z]), [[0, CAP], [0, CAP + 0.9]], STONE, { closed: false });
  const lip = (x0, z0, x1, z1) => quad4(out, 'trim', [x0, CAP, z0], [x1, CAP, z0], [x1, CAP, z1], [x0, CAP, z1], SHADE);
  lip(-hw, zb, -hw * 0.77, zf + 0.85);
  lip(hw * 0.77, zb, hw, zf + 0.85);
  lip(-hw * 0.77, zf - 0.85, hw * 0.77, zf + 0.85);
  quad4(out, 'trim', [-hw * 0.77, CAP + 0.9, 12], [hw * 0.77, CAP + 0.9, 12], [hw * 0.77, CAP + 0.9, zf - 0.85], [-hw * 0.77, CAP + 0.9, zf - 0.85], PALE);
  cap(out, 'lead', [[-hw - 0.5, 12], [-hw - 0.5, zf + 0.4], [hw + 0.5, zf + 0.4], [hw + 0.5, 12]], C0 + 0.04, COPING);
  // Pediment with the royal arms.
  const F = facade([0, zf + 0.85], [1, 0]);
  pediment(out, F, 0, hw + 1, C0, 3.8, 0.95, 3.4, detail, { stone: SHADE, color: STONE, roof: COPING, roofSlot: 'lead', wallSlot: 'trim', t: 0.95, set: 0.8 });
  if (detail) for (const s of [-1, 1]) face(out, 'trim', [[s * (hw + 1), C0, zf - 2.5], [0, C0 + 3.8, zf - 2.5], [0, C0, zf - 2.5]], [0, 0, -1], SHADE);
  if (detail > 1) {
    pane(out, 'trim', F, ring(0, C0 + 1.5, 0.85, 1.2, detail > 2 ? 14 : 8), 0.45, PALE);
    hoop(out, 'trim', F, 0, C0 + 1.5, 0.85, 1.2, 0.22, 0.6, detail > 2 ? 14 : 8, LEAF, 0.1);
    pane(out, 'trim', F, [[-0.6, C0 + 2.75], [-0.75, C0 + 3.5], [0, C0 + 3.3], [0.75, C0 + 3.5], [0.6, C0 + 2.75]], 1.02, PALE);
    if (detail > 2) for (const G of [F, wallFace([hw, zf + 0.85], [hw, zb]), wallFace([-hw, zb], [-hw, zf + 0.85])]) {
      const g = G === F ? { ...F, P: (u, y, d) => F.P(u - hw, y, d), length: 2 * hw } : G;
      brackets(out, g, C0 - 0.55, 0.42, 0.2, 0.85, 1.25, 0.42, PALE);
      brackets(out, g, C0 - 1.1, 0.3, 0.1, 0.42, 0.5, 0.26, PALE);
    }
  }
  const h = RAIL - C0 - 0.6;
  const o = { color: STONE, dark: DARK, step: 0.55, every: 7 };
  balustrade(out, [[hw + 0.2, zf - 2.2], [hw + 0.2, zb + 0.6]], C0, h, detail, o);
  balustrade(out, [[-hw - 0.2, zb + 0.6], [-hw - 0.2, zf - 2.2]], C0, h, detail, o);
  // The door under its pediment, and the window over it.
  const W = facade([0, 15.95], [1, 0]);
  win(out, W, 0, FLOOR + 0.1, 3.1, 6.1, detail, { color: STONE, glass: DOOR, bar: IRON, frame: 0.75, hood: 'gable', sill: false, bars: [1, 5], d: 0.05, depth: 0.4 });
  win(out, W, 0, 13, 2.6, 3.2, detail, { color: DEEPOCHRE, slot: 'stucco', glass: GLASS, bar: IRON, frame: 0.5 });
  if (detail > 1) for (const s of [-1, 1]) {
    const G = tangent([0, 0], R, s * 14.5);
    niche(out, G, 0, 0.75, 6, 9, detail);
    pilaster(out, tangent([0, 0], R, s * 9.6), 0, 0.55, FLOOR, CAP, 0.4, detail, { color: STONE, tip: PALE, leaf: LEAF, cap: 1.7 });
  }
}

/** The terrace with its balustrades, cheek walls and the great stair. */
function terrace(out, detail) {
  const [zs, w] = [33.6, 10.4];
  const F = facade([0, zs], [1, 0]);
  const side = arcOf(20.3, 58, 92, detail > 1 ? 6 : 3);
  const half = [[36, -15], [36, 1.4], [side.at(-1)[0], side.at(-1)[1] + 2], ...side.slice().reverse().slice(1), [w, 14.6], [w, zs]];
  const plan = [...half.map(([x, z]) => [-x, z]), ...half.slice().reverse()];
  const deck = outwardRing(plan);
  for (const i of range(deck.length)) {
    const [a, b] = [deck[i], deck[(i + 1) % deck.length]];
    wallRun(out, 'trim', [a, b], -1.2, FLOOR, PAVE);
  }
  cap(out, 'trim', plan, FLOOR, PAVE);
  // Wide steps between two pedestalled cheeks.
  const n = pick(detail, 1, 6, 12, 22);
  stairs(out, 'trim', F, -w + 1.6, w - 1.6, 0, FLOOR, 0, 7.2, n, detail > 1 ? STONE : PAVE);
  both(out, (o) => {
    block(o, 'trim', w - 1.7, zs - 0.6, w + 0.1, zs + 7.4, -1.2, FLOOR * 0.62, STONE);
    block(o, 'trim', w - 1.9, zs - 1.7, w + 0.35, zs + 0.7, -1.2, FLOOR + 1.35, STONE);
    if (detail > 1) block(o, 'trim', w - 2.05, zs - 1.85, w + 0.5, zs + 0.85, FLOOR + 1.35, FLOOR + 1.6, STONE, { bottom: true });
    if (detail > 1) block(o, 'trim', w - 1.95, zs + 5.4, w + 0.3, zs + 7.7, -1.2, FLOOR * 0.62 + 0.5, STONE);
    if (!detail) return;
    const run = [half[0], half[1], ...half.slice(2, -2), half.at(-2), [w, zs - 1.8]].reverse();
    balustrade(o, run, FLOOR, 1.15, detail, { color: STONE, dark: DARK, step: 0.5, every: 8, thick: 0.35 });
  });
}

/** The monastery: five storeys of brick round a square court, under tiled roofs with stout chimneys. */
function monastery(out, detail) {
  const [e, top] = [21, 24.7];
  const M = { x0: -34.4, x1: 31.6, z0: -98.6, z1: -17 },
    c = { x0: -16.7, x1: 14.9, z0: -85, z1: -45 };
  // Plan: two long wings, joined before and behind the court; light wells beside the choir.
  const outer = [[M.x0, M.z1], [M.x0, M.z0], [-15.7, M.z0], [-15.7, -108], [13.7, -108], [13.7, -99.4], [M.x1, -99.4], [M.x1, M.z1], [15.4, M.z1], [15.4, -34.4], [-16.9, -34.4], [-16.9, M.z1]];
  const court = rect(c.x0, c.z0, c.x1, c.z1);
  wallRun(out, 'stone', [...outwardRing(outer), outwardRing(outer)[0]], -1.2, e, BRICK);
  const inside = outwardRing(court).reverse();
  wallRun(out, 'stone', [...inside, inside[0]], -1.2, e, BRICK);
  // The choir between church and court.
  block(out, 'stone', -7.4, -45, 8.3, -13, -1.2, e, BRICK, { top: false });
  hipRoof(out, 'tile', -7.4, -40, 8.3, -12, e, top - 0.6, TILE, { over: 0.4, gables: true, endSlot: 'stone', endColor: BRICK });
  const roofs = [[M.x0, -98.6, c.x0, M.z1], [c.x1, -99.4, M.x1, M.z1], [M.x0 + 8, -45, M.x1 - 8, -34.4], [M.x0 + 8, -99, M.x1 - 8, -85], [-15.7, -108, 13.7, -92]];
  for (const r of roofs) hipRoof(out, 'tile', ...r, e + 0.05, r[3] - r[1] > 40 ? top : top - 0.45, TILE, { over: detail ? 0.55 : 0, thick: detail ? 0.35 : 0 });
  if (!detail) return;
  // Windows: five rows, the third the tall cells with their aprons, the top one small and square.
  const rows = detail > 1 ? [[1.2, 1.3, 1.7], [5, 1.3, 2], [8.9, 1.35, 2.3], [13.2, 1.3, 2], [17.4, 1.1, 1.1]] : [[4.9, 1.5, 2.1], [8.9, 1.5, 2.2], [13.2, 1.5, 2], [17.3, 1.3, 1.2]];
  const walls = [[M.x0, M.z1 - 1, M.x0, M.z0], [M.x1, -99.4, M.x1, M.z1 - 1], [M.x0, M.z0, -15.7, M.z0], [-15.7, -108, 13.7, -108], [13.7, -99.4, M.x1, -99.4]];
  const inner = [[c.x0, c.z0, c.x0, c.z1], [c.x0, c.z1, c.x1, c.z1], [c.x1, c.z1, c.x1, c.z0], [c.x1, c.z0, c.x0, c.z0]];
  for (const [list, near] of [[walls, true], [inner, false]]) for (const [xa, za, xb, zb] of list) {
    const F = wallFace([xb, zb], [xa, za]);
    const n = Math.round(F.length / (detail > 1 ? 4.2 : 9));
    for (const k of range(n)) for (const [i, [y, w, h]] of rows.entries()) {
      const u = ((k + 0.5) * F.length) / n;
      const d = detail > 2 && near ? 3 : detail > 1 && near ? 2 : 1;
      if (d === 2) flat(out, 'stone', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.2, y + h + 0.2, 0.07, BRICKTRIM);
      if (d < 3) flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.12, GLASS);
      else win(out, F, u, y, w, h, d, { color: BRICKTRIM, glass: GLASS, frame: 0.18, bar: WHITE, bars: i === rows.length - 1 ? [1, 0] : [1, 1], slot: 'stone', depth: 0.12 });
    }
    if (detail > 1) for (const y of [4.2, 12.4, 16.4]) stud(out, 'stone', F, 0, F.length, y, y + 0.3, 0, 0.14, BRICKTRIM, { bottom: detail > 2 });
    if (detail > 1) stud(out, 'stone', F, 0, F.length, e - 0.7, e - 0.2, 0, 0.4, BRICKTRIM, { bottom: true });
  }
  // Chimneys along both slopes.
  const h = detail > 1 ? 5.6 : 11;
  both(placed(out, { x: -1.4 }), (o) => {
    for (const k of range(Math.floor(72 / h))) for (const s of detail > 1 ? [-1, 1] : [1]) {
      const [x, z] = [24.6 + s * 5.4, -24 - k * h - (s > 0 ? 0 : 2.4)];
      block(o, 'stone', x - 0.55, z - 0.9, x + 0.55, z + 0.9, 21.6, 25.3, BRICK, { top: detail < 2 });
      if (detail > 1) block(o, 'stone', x - 0.75, z - 1.1, x + 0.75, z + 1.1, 25.3, 25.7, BRICKTRIM, { bottom: true });
    }
  });
}

function skyline(out) {
  terraceFar(out);
  both(out, (o) => {
    const { x0, x1, z0, z1 } = WING;
    block(o, 'stucco', x0 - 4, z0, x1, z1, -1.2, CAP, OCHRE, { top: false });
    block(o, 'trim', x0 - 4, z0 - 0.1, x1 + 0.6, z1 + 0.6, CAP, C0, STONE, { bottom: true });
    const [x, z] = TOWER;
    block(o, 'stucco', x - 4.4, z - 4.4, x + 4.4, z + 4.4, C0, 28, OCHRE);
    block(o, 'stucco', x - 3, z - 3, x + 3, z + 3, 28, 39, OCHRE, { top: false });
    block(o, 'trim', x - 4, z - 4, x + 4, z + 4, 38.6, 41, STONE, { bottom: true });
    for (const a of [0, 90, 270]) flat(o, 'glass', tangent(TOWER, 3, a), -1.2, 1.2, 30, 36, 0.15, VOID);
    block(o, 'stucco', x - 2.5, z - 2.5, x + 2.5, z + 2.5, 41, 45.2, OCHRE);
    lathe(o, 'lead', TOWER, [[45.2, 1.9, 1.9], [47.6, 2.6, 2.6], [50, 0.95, 0.95], [58, 0, 0]], 5, GREY, { capTop: false });
    for (const u of [5, 10.4, 15.8]) flat(o, 'glass', facade([x0, z1], [1, 0]), u - 0.9, u + 0.9, 7, 16, 0.15, GLASS);
  });
  lathe(out, 'stucco', [0, 0], [[-1.2, R, R], [CAP, R, R]], 16, OCHRE, { capTop: false });
  lathe(out, 'trim', [0, 0], [[CAP, R, R], [C0, R + 0.9, R + 0.9], [RAIL, R - 0.4, R - 0.4], [D.foot + 0.7, 12.9, 12.9]], 16, STONE, { capTop: false });
  // The portico as eight posts.
  for (const [x, z] of [[-6.75, 30.4], [-3.05, 30.4], [3.05, 30.4], [6.75, 30.4]]) lathe(out, 'trim', [x, z], [[FLOOR, 0.9, 0.9], [CAP + 0.1, 0.9, 0.9]], 4, STONE, { capTop: false, rotation: Math.PI / 4 });
  block(out, 'trim', -8.2, 12, 8.2, 32, CAP, C0, STONE, { bottom: true, topSlot: 'lead', topColor: COPING });
  gableRoof(out, 'lead', [0, 27], [0, 32], 16.4, C0, C0 + 3.8, COPING, { overhang: 0, endSlot: 'trim', endColor: SHADE });
  both(out, (o) => block(o, 'trim', 7, 13, 7.8, 28, C0, RAIL - 0.6, STONE));
  // Drum, dome, lantern.
  const o = { capTop: false, rotation: Math.PI / 16 };
  lathe(out, 'stucco', [0, 0], [[D.foot, 13, 13], [D.cap, 13, 13]], 16, OCHRE, o);
  lathe(out, 'trim', [0, 0], [[D.cap, 13, 13], [D.top, 14.8, 14.8], [D.top + 0.2, 12.7, 12.7]], 16, STONE, o);
  lathe(out, 'stucco', [0, 0], [[D.top, 12.7, 12.7], [D.attic, 12.9, 12.9]], 16, OCHRE, o);
  for (const k of range(8)) {
    flat(out, 'glass', tangent([0, 0], 12.9, k * 45), -1.4, 1.4, 30.5, 37, 0.4, GLASS);
    flat(out, 'trim', tangent([0, 0], 12.9, k * 45 + 22.5), -2, 2, D.foot, D.cap, 0.6, STONE);
  }
  lathe(out, 'lead', [0, 0], range(5).map((i) => { const [y, r] = DOME((DEND * i) / 4); return [y, r, r]; }), 16, LEAD, o);
  lathe(out, 'trim', [0, 0], [[57.4, 5, 5], [58.4, 2.6, 2.6], [65, 2.6, 2.6], [65.8, 3.3, 3.3], [68.2, 1.8, 1.8]], 6, STONE, { capTop: false });
  lathe(out, 'lead', [0, 0], [[68.2, 1.8, 1.8], [70.6, 0.4, 0.4], [75, 0, 0]], 5, LEAD, { capTop: false });
  monastery(out, 0);
}
function terraceFar(out) {
  block(out, 'trim', -10.4, 10, 10.4, 34, -1.2, FLOOR, PAVE);
  lathe(out, 'trim', [0, 0], [[-1.2, 20.3, 20.3], [FLOOR + 0.8, 20.3, 20.3]], 12, PAVE);
  block(out, 'trim', -36, -15, 36, 1.4, -1.2, FLOOR + 0.6, PAVE);
  face(out, 'trim', [[-8.8, 0, 41], [8.8, 0, 41], [8.8, FLOOR, 34], [-8.8, FLOOR, 34]], UP, STONE);
}

function build(out, detail) {
  terrace(out, detail);
  both(out, (half) => {
    rotunda(half, detail);
    wing(half, detail);
    bellTower(half, detail);
  });
  steps(out, detail);
  portico(out, detail);
  drum(out, detail);
  dome(out, detail);
  lantern(out, detail);
  monastery(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'stucco', 'tile', 'lead', 'trim', 'glass'] });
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
