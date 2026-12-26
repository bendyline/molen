/**
 * Praça do Comércio, Lisbon (the Terreiro do Paço): the square the city rebuilt after the earthquake of 1755, open
 * to the Tagus. Three yellow ranges over one continuous arcade, each closed toward the river by a stone pavilion of
 * three storeys; the Rua Augusta Arch of 1873 with its columns, clock and the group of Glory crowning Genius and
 * Valor; the bronze King José I of 1775 on his pedestal in the middle; and the quay of the two columns.
 *
 * Frame (footprint.json): +Z is the way the arch looks (south-south-east, to the river), +X east-north-east. Y = 0 is
 * the pavement of the square, the origin the statue. Plan from OpenStreetMap, every pillar of the arcades included;
 * heights measured in photographs (reference-observations.json). One recipe draws all levels (0 skyline to 3 closeup).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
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
/** A bar along Z with cross-section `points` [x, y], left to right over the top; ends at z0 and z1, open below. */
function ridge(out, slot, points, z0, z1, color, { endSlot = slot, endColor = color, front = true, back = true } = {}) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [[x, y], [X, Y]] = [points[i], points[i + 1]];
    quad4(out, slot, [x, y, z1], [X, Y, z1], [X, Y, z0], [x, y, z0], color);
  }
  if (front) face(out, endSlot, points.map(([x, y]) => [x, y, z1]), [0, 0, 1], endColor);
  if (back) face(out, endSlot, points.map(([x, y]) => [x, y, z0]), [0, 0, -1], endColor);
}
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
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
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.6 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
};
const STONE = rgb('d3cbbb'),
  PALE = rgb('ded7c8'),
  LIGHT = rgb('e6e0d3'),
  SHADE = rgb('b3aa99'),
  JOINT = rgb('a39a88');
const YELLOW = rgb('dba636'),
  OCHRE = rgb('cbbb97'),
  LIME = rgb('dcd6c8');
const TILE = rgb('b65a3c'),
  TILE2 = rgb('a8543a'),
  BROWN = rgb('62483c'),
  RED = rgb('c2654a');
const DARK = rgb('35322e'),
  PANE = rgb('48525a'),
  WHITE = rgb('e4e4de'),
  IRON = rgb('2f312f'),
  BRONZE = rgb('5d7d70'),
  PAVE = rgb('c9c0ae'),
  WET = rgb('8d8471');

const FOOT = -1.2;
const [IMPOST, R, STRING, CORNICE, EAVE, PARAPET, RIDGE] = [4.9, 1.55, 7.4, 15, 16.2, 17.55, 23.3];
const minor = (detail) => (detail > 2 ? 2 : 1);

// --------------------------------------------------------------------------------------------------- the ranges

/** A plain window: glass, a stone surround from the street up, white bars at close range. */
function light(out, F, u, y, w, h, detail) {
  if (detail < 2) return flat(out, 'glass', F, u - w / 2 - 0.1, u + w / 2 + 0.1, y, y + h, 0.12, PANE);
  flat(out, 'trim', F, u - w / 2 - 0.3, u + w / 2 + 0.3, y - 0.2, y + h + 0.35, 0.07, PALE);
  flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.14, PANE);
  if (detail < 3) return;
  flat(out, 'glass', F, u - 0.05, u + 0.05, y, y + h, 0.2, WHITE);
  flat(out, 'glass', F, u - w / 2, u + w / 2, y + h * 0.62, y + h * 0.62 + 0.09, 0.21, WHITE);
}

/** An iron balcony: a stone slab and a low cage before the window. */
function balcony(out, F, u, half, y, detail, deep = 0.55) {
  if (detail < 2) return;
  if (detail < 3) return flat(out, 'bronze', F, u - half, u + half, y, y + 0.9, 0.24, IRON);
  stud(out, 'bronze', F, u - half, u + half, y, y + 0.95, 0, deep, IRON);
  for (const i of range(5)) {
    const v = u - half + ((i + 0.5) * half * 2) / 5;
    flat(out, 'bronze', F, v - 0.06, v + 0.06, y + 0.12, y + 0.83, deep + 0.05, SHADE);
  }
}

/** The two upper storeys over one arch: the tall window with its hood and balcony, the low one above it. */
function pairOf(out, F, u, detail) {
  if (detail < 2) {
    flat(out, 'glass', F, u - 0.9, u + 0.9, 7.8, 11.2, 0.12, PANE);
    flat(out, 'glass', F, u - 0.85, u + 0.85, 12.8, 14.4, 0.12, PANE);
    return;
  }
  if (detail < 3) {
    flat(out, 'trim', F, u - 1.15, u + 1.15, STRING, CORNICE - 0.1, 0.08, PALE);
    flat(out, 'glass', F, u - 0.78, u + 0.78, 7.8, 11.2, 0.16, PANE);
    flat(out, 'glass', F, u - 0.74, u + 0.74, 12.85, 14.45, 0.16, PANE);
    flat(out, 'trim', F, u - 1.4, u + 1.4, 11.85, 12.2, 0.3, PALE);
    return balcony(out, F, u, 1.3, 7.5, detail);
  }
  win(out, F, u, 7.7, 1.55, 3.5, 3, { color: PALE, glass: PANE, frame: 0.34, bar: WHITE, sill: false, bars: [1, 2] });
  flat(out, 'trim', F, u - 1.05, u + 1.05, 11.5, 12.7, 0.1, PALE);
  stud(out, 'trim', F, u - 1.42, u + 1.42, 11.9, 12.2, 0, 0.42, PALE, { bottom: true });
  win(out, F, u, 12.85, 1.48, 1.6, 3, { color: PALE, glass: PANE, frame: 0.32, bar: WHITE, sill: false, bars: [1, 0] });
  flat(out, 'bronze', F, u - 0.74, u + 0.74, 12.85, 13.4, 0.19, IRON);
  balcony(out, F, u, 1.32, 7.5, detail);
}

/** One front over the arcade, `n` arches between u = a and u = b; the wall itself runs from `from` to `to`. */
function arcaded(out, F, { from = 0, to = F.length, a, b, n, piers = [], ga = a, gb = b, extra = [] }, detail) {
  const s = (b - a) / n,
    P = F.P,
    deep = 6.4;
  flat(out, 'plaster', F, from, to, STRING, CORNICE, 0, YELLOW);
  if (detail < 3) flat(out, 'stone', F, from, to, FOOT, STRING, 0, detail ? STONE : SHADE);
  if (!detail) return;
  for (const [p, q] of piers) {
    stud(out, 'stone', F, p, q, FOOT, 15.45, 0, 0.3, STONE, { top: false });
    if (detail > 1) stud(out, 'trim', F, p - 0.12, q + 0.12, FOOT, 1.9, 0, 0.45, PALE);
    if (detail > 1) stud(out, 'trim', F, p - 0.1, q + 0.1, 13.9, 14.3, 0, 0.42, PALE, { bottom: true });
    if (detail > 2) for (const v of [p + 0.75, q - 0.75]) stud(out, 'trim', F, v - 0.6, v + 0.6, 1.9, 13.9, 0.3, 0.48, PALE, { top: false });
  }
  for (const u of extra) {
    pairOf(out, F, u, detail);
    pane(out, 'glass', F, arch(u, 0.85, 0, 3.6, 0.85, detail > 2 ? 4 : 1), 0.12, DARK);
    if (detail > 2) reveal(out, 'trim', F, arch(u, 1.15, 0, 3.6, 1.15, 4), arch(u, 0.85, 0, 3.6, 0.85, 4), 0.16, 0.16, PALE);
  }
  if (detail > 1) stud(out, 'trim', F, from, to, STRING - 0.25, STRING + 0.05, 0, detail > 2 ? 0.26 : 0.16, PALE, { bottom: detail > 2 });
  for (const i of range(n)) {
    const u = a + s * (i + 0.5);
    pairOf(out, F, u, detail);
    if (detail < 3) {
      pane(out, 'glass', F, arch(u, R, 0, IMPOST, R, detail > 1 ? 2 : 1), 0.12, DARK);
      continue;
    }
    const line = arch(u, R, 0.12, IMPOST, R, 4);
    pierced(out, 'stone', F, u - s / 2, u + s / 2, FOOT, STRING, line, 0, STONE);
    pierced(out, 'stone', F, u - s / 2, u + s / 2, FOOT, 6.75, line, -1.5, SHADE, true);
    reveal(out, 'stone', F, line, line, 0, -1.5, SHADE);
    reveal(out, 'trim', F, arch(u, R + 0.3, IMPOST, IMPOST, R + 0.3, 4), arch(u, R, IMPOST, IMPOST, R, 4), 0.06, 0.06, LIGHT);
    stud(out, 'trim', F, u + R, u + s - R, 4.6, 4.95, 0, 0.13, LIGHT, { bottom: true, ends: false });
    stud(out, 'trim', F, u + R, u + s - R, FOOT, 0.75, 0, 0.12, PALE, { ends: false });
    if (i % 2) pane(out, 'glass', F, arch(u, 0.95, 0.12, 2.9, 0.95, 2), 0.08 - deep, DARK);
    else flat(out, 'glass', F, u - 0.85, u + 0.85, 1.1, 4.2, 0.08 - deep, PANE);
  }
  if (detail < 3) return;
  // Wall beside the arches, then the gallery behind them: floor, ceiling, back wall and ends.
  if (a > from) flat(out, 'stone', F, from, a, FOOT, STRING, 0, STONE);
  if (b < to) flat(out, 'stone', F, b, to, FOOT, STRING, 0, STONE);
  face(out, 'paving', [P(ga, 0.12, 0), P(gb, 0.12, 0), P(gb, 0.12, -deep), P(ga, 0.12, -deep)], UP, PAVE);
  face(out, 'plaster', [P(ga, 6.75, -1.5), P(gb, 6.75, -1.5), P(gb, 6.75, -deep), P(ga, 6.75, -deep)], DOWN, LIME);
  flat(out, 'plaster', F, ga, gb, 0, 6.8, -deep, YELLOW);
  flat(out, 'stone', F, ga, gb, 0, 1, 0.06 - deep, PALE);
  const along = [F.along[0], 0, F.along[1]];
  face(out, 'plaster', [P(ga, 0, -1.5), P(ga, 0, -deep), P(ga, 6.8, -deep), P(ga, 6.8, -1.5)], along, LIME);
  face(out, 'plaster', [P(gb, 0, -1.5), P(gb, 0, -deep), P(gb, 6.8, -deep), P(gb, 6.8, -1.5)], along.map((v) => -v), LIME);
}

/** Closes the two ends of an open cornice, strip by strip; above `top` the strips reach half a meter back. */
function ends(out, path, profile, color, top = EAVE) {
  const m = path.length;
  const points = profile.flatMap(([d, y], i) => {
    const q = profile[i + 1];
    return q && y < top - 0.01 && q[1] > top + 0.01 ? [[d, y], [d + ((q[0] - d) * (top - y)) / (q[1] - y), top]] : [[d, y]];
  });
  for (const [a, b, k] of [[path[0], path[1], -1], [path[m - 2], path[m - 1], 1]]) {
    const F = wallFace(a, b),
      u = k < 0 ? 0 : F.length;
    for (const i of range(points.length - 1)) {
      const [[d, y], [e, Y]] = [points[i], points[i + 1]],
        back = Math.min(y, Y) >= top - 0.001 ? -0.5 : 0;
      if (Y - y < 0.01 || (d <= back + 0.01 && e <= back + 0.01)) continue;
      const tip = e < back ? y + ((Y - y) * (d - back)) / (d - e) : Y;
      const q = [[back, y], [d, y], [Math.max(e, back), tip], [back, tip]].filter((p, j, l) => Math.hypot(p[0] - l[(j + 3) % 4][0], p[1] - l[(j + 3) % 4][1]) > 0.01);
      face(out, 'trim', q.map(([v, h]) => F.P(u, h, v)), [F.along[0] * k, 0, F.along[1] * k], color);
    }
  }
}

/** The head of an arcaded front: cornice, and the parapet with a panel of balusters over each window. */
function attic(out, path, detail, F, bays, half = 1.12) {
  const profile = [
    [[0, CORNICE], [0, 17], [-0.5, 17], [-0.5, 15.9]],
    [[0, CORNICE], [0.6, 15.85], [0.05, 15.9], [0.05, PARAPET], [-0.5, PARAPET], [-0.5, 15.9]],
    [[0, CORNICE], [0.2, 15.35], [0.75, 15.55], [0.75, 15.85], [0.05, 15.95], [0.05, PARAPET], [-0.5, PARAPET], [-0.5, 15.9]],
    [[0, CORNICE], [0.2, CORNICE], [0.3, 15.35], [0.8, 15.55], [0.8, 15.85], [0.05, 15.95], [0.05, 17.25], [0.2, 17.3], [0.2, PARAPET], [-0.5, PARAPET], [-0.5, 15.9]],
  ][detail];
  sweep(out, 'trim', path, profile, PALE, { closed: false });
  ends(out, path, profile, PALE);
  if (detail < 2) return;
  for (const u of bays) {
    flat(out, 'trim', F, u - half, u + half, 16.3, 17.15, 0.1, detail > 2 ? JOINT : SHADE);
    if (detail < 3) continue;
    for (const k of range(5)) {
      const v = u - half + ((k + 0.5) * half * 2) / 5;
      pane(out, 'trim', F, [[v - 0.09, 16.3], [v - 0.15, 16.55], [v - 0.06, 17.15], [v + 0.06, 17.15], [v + 0.15, 16.55], [v + 0.09, 16.3]], 0.15, LIGHT);
    }
  }
}

/** A street front without arcade: stone ground floor with doors, the same two storeys in a plainer frame. */
function street(out, F, { from = 0, to = F.length, n, m = 1.2, color = YELLOW, ground = true, eave = true, corners = true }, detail) {
  if (!detail) flat(out, 'plaster', F, from, to, FOOT, CORNICE, 0, color);
  else {
    flat(out, 'plaster', F, from, to, STRING, CORNICE, 0, color);
    flat(out, 'stone', F, from, to, FOOT, STRING, 0, STONE);
  }
  if (eave) {
    const path = [F.P(from, 0, 0), F.P(to, 0, 0)].map((p) => [p[0], p[2]]);
    const profile = detail > 1 ? [[0, CORNICE], [0.25, 15.3], [0.55, 15.8], [0.55, 16], [-0.5, EAVE], [-0.5, 15.9]] : [[0, CORNICE], [0.4, 15.9], [-0.5, EAVE], [-0.5, 15.9]];
    sweep(out, 'trim', path, profile, PALE, { closed: false });
    ends(out, path, profile, PALE);
  }
  if (!detail || !n) return;
  if (detail > 1) stud(out, 'trim', F, from, to, STRING - 0.2, STRING + 0.05, 0, 0.14, PALE, { ends: false });
  if (detail > 1 && corners) for (const [p, q] of [[from, from + m * 0.7], [to - m * 0.7, to]]) stud(out, 'trim', F, p, q, FOOT, 15.25, 0, 0.16, PALE, { top: false });
  const s = (to - from - m * 2) / n;
  for (const i of range(n)) {
    const u = from + m + s * (i + 0.5);
    light(out, F, u, 7.9, 1.4, 3.2, detail);
    light(out, F, u, 12.7, 1.35, 1.5, detail);
    if (!ground) continue;
    if (detail < 2) flat(out, 'glass', F, u - 0.8, u + 0.8, 0.3, 4.2, 0.12, DARK);
    else {
      flat(out, 'trim', F, u - 1.1, u + 1.1, FOOT, 4.6, 0.07, PALE);
      pane(out, 'glass', F, arch(u, 0.8, 0.1, 3.4, 0.8, detail > 2 ? 3 : 1), 0.14, i % 3 === 1 ? PANE : DARK);
    }
  }
}

/** The scrolled finial on a corner of the parapet, with its eye. */
function scroll(out, [x, z], detail) {
  if (!detail) return;
  const w = 1.25;
  block(out, 'trim', x - w, z - w, x + w, z + w, 15.9, 18, PALE);
  if (detail < 2) return lathe(out, 'trim', [x, z], [[18, 1.5, 1.5], [19.6, 1.1, 1.1], [22.6, 0, 0]], 4, PALE, { rotation: Math.PI / 4, capTop: false });
  const k = 1.41;
  lathe(out, 'trim', [x, z], (detail > 2 ? [[18, 1.05], [18.35, 1.15], [18.9, 1], [19.5, 0.92], [19.95, 0.62], [20.2, 0.78], [20.4, 0.4], [21.1, 0.3], [21.35, 0.42], [21.6, 0.16], [22.1, 0.24], [22.8, 0]] : [[18, 1.1], [19.5, 0.9], [20.3, 0.6], [22.8, 0]]).map(([y, r]) => [y, r * k, r * k]), 4, PALE, { rotation: Math.PI / 4, capTop: false });
  if (detail > 2) for (const F of sides(x, z, 1.02)) oculus(out, F, 0, 19, 0.3, 0.34, 2, { rim: 0.16, color: LIGHT, glass: DARK, d: 0.14 });
}

/** Four slopes from the eaves of a rectangle up to an inner one, whose walls drop to a court or terrace. */
function ringRoof(out, [x0, z0, x1, z1, z2 = z1], [a0, b0, a1, b1], top, deck, color) {
  const e = 0.5,
    y = EAVE;
  const o = [[x0 + e, z0 + e], [x0 + e, z1 - e], [x1 - e, z2 - e], [x1 - e, z0 + e]],
    q = rect(a0, b0, a1, b1);
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'roof', [o[i][0], y, o[i][1]], [o[j][0], y, o[j][1]], [q[j][0], top, q[j][1]], [q[i][0], top, q[i][1]], color);
    face(out, 'plaster', [[q[i][0], deck, q[i][1]], [q[j][0], deck, q[j][1]], [q[j][0], top, q[j][1]], [q[i][0], top, q[i][1]]], [[1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, 0, 1]][i], LIME);
  }
  cap(out, 'paving', q, deck, LIME);
}

/** The west range with its long wing up the Rua do Arsenal (the ministries behind the square). */
function westRange(out, detail) {
  const F = wallFace([-95.1, 44], [-95, -88.4]);
  arcaded(out, F, { a: 1.6, b: 128.9, n: 28, piers: [[129, 132.2]] }, detail);
  attic(out, [[-95.1, 44], [-95, -88.4], [-98.6, -88.4]], detail, F, range(28).map((i) => 1.6 + (127.3 * (i + 0.5)) / 28));
  scroll(out, [-96.5, -86.9], detail);
  // North wing.
  const N1 = wallFace([-95, -88.4], [-199.1, -88.4]),
    N2 = wallFace([-199.1, -91.1], [-279, -91.1]);
  street(out, N1, { n: 22, m: 3.2, color: OCHRE }, detail);
  street(out, N2, { n: 16, m: 3, color: OCHRE }, detail);
  street(out, wallFace([-279, -91.1], [-279, -59.5]), { n: detail > 1 ? 6 : 0, color: OCHRE }, detail);
  // The carriage passage from the street to the old arsenal yard.
  for (const [G, u] of detail ? [[N2, 38.9], [wallFace([-279, -59.5], [-219.7, -59.5]), 41]] : []) {
    flat(out, 'trim', G, u - 2.7, u + 2.7, FOOT, 6.4, 0.18, PALE);
    pane(out, 'glass', G, arch(u, 2.1, 0, 3.6, 2.1, detail > 2 ? 5 : 2), 0.3, DARK);
  }
  mass(out, [[-199.1, -88.4], [-199.1, -91.1]], CORNICE + 1.2, OCHRE);
  mass(out, [[-279, -59.5], [-219.7, -59.5], [-219.7, -47.8], [-192.4, -47.8], [-192.4, -51.4], [-183.1, -51.4], [-183.1, -13.2], [-163.4, -13.2], [-163.5, -59.5], [-123, -59.5], [-123, -6.2], [-114.1, -6.2], [-114.1, 7.9], [-110.3, 7.9], [-110.3, 44]], EAVE, OCHRE);
  if (detail > 1) for (const [p, q, n, low = 1.4] of [[[-279, -59.5], [-219.7, -59.5], 13, 7.6], [[-219.7, -47.8], [-192.4, -47.8], 6], [[-163.5, -59.5], [-123, -59.5], 9], [[-123, -59.5], [-123, -24], 8], [[-163.4, -24], [-163.5, -59.5], 8]]) {
    const G = wallFace(p, q);
    for (const i of range(n)) for (const y of [1.4, 7.6, 12.4]) if (y >= low) light(out, G, (G.length * (i + 0.5)) / n, y, 1.3, y > 12 ? 1.6 : 2.9, 2);
  }
  // Roofs.
  const y = EAVE,
    Y = RIDGE,
    q = (color, ...p) => face(out, 'roof', p, UP, color);
  const [e, w, r] = [-95.5, -122.6, -109];
  q(TILE, [e, y, 44], [e, y, -87.9], [r, Y, -74], [r, Y, 33]);
  q(TILE, [e, y, 44], [r, Y, 33], [-110.3, 22.6, 33], [-110.3, y, 44]);
  q(TILE, [e, y, -87.9], [-199.1, y, -87.9], [-199.1, Y, -74], [r, Y, -74]);
  q(TILE2, [r, Y, -74], [-199.1, Y, -74], [-199.1, y, -59.9], [w, y, -59.9]);
  q(TILE2, [r, Y, -74], [w, y, -59.9], [w, y, -6.2], [r, Y, -6.2]);
  q(TILE2, [r, Y, -6.2], [-114.1, 20.65, -6.2], [-114.1, 20.65, 7.9], [r, Y, 7.9]);
  q(TILE2, [r, Y, 7.9], [-110.3, 22.6, 7.9], [-110.3, 22.6, 33], [r, Y, 33]);
  const back = (dir, ...p) => face(out, 'plaster', p, dir, LIME);
  cap(out, 'roof', [[-123, -59.9], [-123, -6.2], [-122.6, -6.2], [-122.6, -59.9]], y, PALE);
  back([0, 0, 1], [w, y, -6.2], [-114.1, y, -6.2], [-114.1, 20.65, -6.2]);
  back([-1, 0, 0], [-114.1, y, -6.2], [-114.1, y, 7.9], [-114.1, 20.65, 7.9], [-114.1, 20.65, -6.2]);
  back([0, 0, 1], [-114.1, y, 7.9], [-110.3, y, 7.9], [-110.3, 22.6, 7.9], [-114.1, 20.65, 7.9]);
  back([-1, 0, 0], [-110.3, y, 7.9], [-110.3, y, 44], [-110.3, 22.6, 33], [-110.3, 22.6, 7.9]);
  // The western part of the wing stands out three meters.
  const [n0, n1, m] = [-90.6, -60, -75.3];
  q(TILE, [-199.1, y, n0], [-278.5, y, n0], [-271, 24.2, m], [-199.1, 24.2, m]);
  q(TILE2, [-199.1, 24.2, m], [-271, 24.2, m], [-278.5, y, n1], [-199.1, y, n1]);
  q(TILE, [-278.5, y, n0], [-278.5, y, n1], [-271, 24.2, m]);
  back([1, 0, 0], [-199.1, y, n0], [-199.1, 24.2, m], [-199.1, y, n1]);
  cap(out, 'roof', [[-279, -60], [-279, -59.5], [-123, -59.5], [-123, -60]], y - 0.02, PALE);
  // Wing down the middle of the court, and the low stub beside it.
  q(TILE, [-183.1, y, -13.2], [-183.1, y, -60], [-173.3, 21.4, -70], [-173.3, 21.4, -13.2]);
  q(TILE2, [-173.3, 21.4, -13.2], [-173.3, 21.4, -70], [-163.4, y, -60], [-163.4, y, -13.2]);
  back([0, 0, 1], [-183.1, y, -13.2], [-163.4, y, -13.2], [-173.3, 21.4, -13.2]);
  q(TILE2, [-219.7, y, -59.6], [-183.1, y, -59.6], [-183.1, y, -51.4], [-192.4, y, -51.4], [-192.4, y, -47.8], [-219.7, y, -47.8]);
}

/** Bare walls along an open run of plan points. */
const mass = (out, path, Y, color) => wallRun(out, 'plaster', path, FOOT, Y, color);

/** The east range and the block behind it, as far as the old customs house. */
function eastRange(out, detail) {
  const a = [97.3, -90.1],
    b = [98.8, 41.6];
  const F = wallFace(a, b);
  const s = 126.9 / 28;
  arcaded(out, F, { a: 3.9, b: 130.8, n: 28, piers: [[0.2, 3.7]] }, detail);
  attic(out, [[101, -90.1], a, b], detail, F, range(28).map((i) => 3.9 + s * (i + 0.5)));
  scroll(out, [98.9, -88.5], detail);
  street(out, wallFace([142.6, -90.4], a), { n: 10, m: 3 }, detail);
  mass(out, [b, [112.2, 41.6], [112.2, 36.8], [124.1, 36.8], [124.1, 27.6], [143.8, 27.6], [143.8, -26.4], [142.6, -26.4], [142.6, -90.4]], CORNICE, OCHRE);
  const y = EAVE,
    Y = RIDGE,
    D = CORNICE,
    q = (color, ...p) => face(out, 'roof', p, UP, color),
    back = (dir, ...p) => face(out, 'plaster', p, dir, LIME);
  const [r0, r1, v] = [111, 112.2, 119];
  q(TILE, [97.8, y, -89.6], [99.3, y, 41.6], [r1, Y, 32], [r0, Y, -76]);
  q(TILE, [99.3, y, 41.6], [r1, y, 41.6], [r1, Y, 32]);
  q(TILE2, [r0, Y, -76], [r1, Y, 32], [v, 19.4, 32], [v, 19.4, -68]);
  back([1, 0, 0], [r1, D, 32], [r1, D, 41.6], [r1, y, 41.6], [r1, Y, 32]);
  back([0, 0, 1], [r1, D, 32], [v, D, 32], [v, 19.4, 32], [r1, Y, 32]);
  back([1, 0, 0], [v, D, -68], [v, D, 32], [v, 19.4, 32], [v, 19.4, -68]);
  back([0, 0, 1], [r1, D, 41.6], [98.8, D, 41.6], [98.8, y, 41.6], [r1, y, 41.6]);
  // North wing along the Rua da Alfândega.
  q(TILE, [97.8, y, -89.6], [r0, Y, -76], [142.6, Y, -76], [142.6, y, -89.9]);
  q(TILE2, [r0, Y, -76], [v, 19.4, -68], [142.6, 19.4, -68], [142.6, Y, -76]);
  back([1, 0, 0], [142.6, D, -90.4], [142.6, D, -68], [142.6, 19.4, -68], [142.6, Y, -76], [142.6, y, -89.9]);
  back([0, 0, 1], [v, D, -68], [142.6, D, -68], [142.6, 19.4, -68], [v, 19.4, -68]);
  // Roofs of the inner building round its light wells.
  const wells = detail > 1 ? [rect(117.8, -67, 123, -60), rect(119.3, -35.5, 129.4, -24), rect(119.3, -6, 129.4, 1)] : [];
  cap(out, 'roof', [[111, -76], [111.6, 41.6], [112.2, 41.6], [112.2, 36.8], [124.1, 36.8], [124.1, 27.6], [143.8, 27.6], [143.8, -26.4], [142.6, -26.4], [142.6, -76]], D, TILE2, { holes: wells });
  for (const w of wells) {
    const [[x0, z0], , [x1, z1]] = w;
    for (const [p, u, dir] of [[[x0, z0], [x0, z1], [1, 0, 0]], [[x1, z0], [x1, z1], [-1, 0, 0]], [[x0, z0], [x1, z0], [0, 0, 1]], [[x0, z1], [x1, z1], [0, 0, -1]]]) back(dir, [p[0], 3, p[1]], [u[0], 3, u[1]], [u[0], D, u[1]], [p[0], D, p[1]]);
    cap(out, 'paving', w, 3, PAVE);
  }
  const O = { over: 0, thick: 0 };
  hipRoof(out, 'roof', 130, -66, 142.6, 27, D - 0.05, 20.6, TILE, O);
  if (detail) {
    hipRoof(out, 'roof', 119.2, -58, 130, -36.5, D - 0.05, 19, RED, O);
    hipRoof(out, 'roof', 119.2, -23, 130, -7, D - 0.05, 18.8, TILE, O);
    hipRoof(out, 'roof', 119.2, 2, 130, 27, D - 0.05, 19.2, TILE2, O);
  }
}

/** The four blocks along the north side of the square. */
function northSide(out, detail) {
  const bays = (a, b, n) => range(n).map((i) => a + ((b - a) * (i + 0.5)) / n);
  // West of the arch.
  const F1 = wallFace([-64.9, -102.1], [-9.5, -102.1]);
  arcaded(out, F1, { to: 46.8, a: 3.6, b: 46.8, n: 10, gb: 55.2, piers: [[0.2, 3.4]] }, detail);
  attic(out, [[-64.9, -105.6], [-64.9, -102.1], [-18.1, -102.1]], detail, F1, bays(3.6, 46.8, 10));
  scroll(out, [-63.3, -103.6], detail);
  street(out, wallFace([-64.9, -131.4], [-64.9, -102.1]), { n: 6, m: 2.4 }, detail);
  street(out, wallFace([-9.5, -114.1], [-9.5, -133.6]), { n: 4 }, detail);
  mass(out, [[-9.5, -133.6], [-19.6, -133.6], [-19.6, -128.5], [-54.4, -128.5], [-54.4, -131.4], [-64.9, -131.4]], EAVE, LIME);
  const [y, Y] = [EAVE, 22];
  const q = (...p) => face(out, 'roof', p, UP, BROWN),
    back = (dir, ...p) => face(out, 'plaster', p, dir, LIME);
  q([-64.4, y, -131.4], [-64.4, y, -102.6], [-54.4, Y, -113], [-54.4, Y, -131.4]);
  q([-64.4, y, -102.6], [-10, y, -102.6], [-19.6, Y, -113], [-54.4, Y, -113]);
  q([-10, y, -102.6], [-10, y, -133.6], [-19.6, Y, -133.6], [-19.6, Y, -113]);
  back([0, 0, -1], [-64.4, y, -131.4], [-54.4, y, -131.4], [-54.4, Y, -131.4]);
  back([0, 0, -1], [-10, y, -133.6], [-19.6, y, -133.6], [-19.6, Y, -133.6]);
  back([1, 0, 0], [-54.4, y, -131.4], [-54.4, y, -113], [-54.4, Y, -113], [-54.4, Y, -131.4]);
  back([-1, 0, 0], [-19.6, y, -133.6], [-19.6, y, -113], [-19.6, Y, -113], [-19.6, Y, -133.6]);
  back([0, 0, -1], [-54.4, y, -113], [-19.6, y, -113], [-19.6, Y, -113], [-54.4, Y, -113]);
  back([0, 0, -1], [-54.4, y, -128.5], [-19.6, y, -128.5], [-19.6, 16.8, -128.5], [-54.4, 16.8, -128.5]);
  cap(out, 'paving', rect(-54.4, -128.5, -19.6, -113), 16.8, LIME);
  if (detail) block(out, 'plaster', -50, -127.5, -24, -121, 16.8, 19.6, LIME);
  // East of it.
  const F2 = wallFace([10.8, -102.1], [66, -102.8]);
  arcaded(out, F2, { from: 7, a: 7, b: 52, n: 10, ga: 0.2, piers: [[52.1, 55]] }, detail);
  attic(out, [[17.8, -102.2], [66, -102.8], [66, -106.4]], detail, F2, bays(7, 52, 10));
  scroll(out, [64.3, -104.3], detail);
  street(out, wallFace([66, -102.8], [66, -133.2]), { n: 6, m: 2.4 }, detail);
  street(out, wallFace([10.7, -133.2], [10.7, -114.1]), { n: 4 }, detail);
  mass(out, [[66, -133.2], [10.7, -133.2]], EAVE, LIME);
  ringRoof(out, [10.7, -133.7, 66, -102.1, -102.8], [22.2, -128.7, 48, -115.5], 22, 13.5, TILE);
  // The corner toward the Rua do Ouro.
  const F3 = wallFace([-119.2, -101.7], [-79, -101.7]);
  arcaded(out, F3, { a: 23.3, b: 37, n: 3, piers: [[20.6, 23.2], [37.1, 40]], extra: [2.6, 7.1, 11.6, 16.1] }, detail);
  attic(out, [[-119.2, -101.7], [-79, -101.7], [-79, -105.2]], detail, F3, [2.6, 7.1, 11.6, 16.1, ...bays(23.3, 37, 3)]);
  for (const x of [-97.4, -80.5]) scroll(out, [x, -103.2], detail);
  street(out, wallFace([-79, -101.7], [-79, -145.5]), { n: 9, m: 2.4 }, detail);
  street(out, wallFace([-79, -145.5], [-119.2, -145.5]), { n: 8 }, detail);
  street(out, wallFace([-119.2, -145.5], [-119.2, -101.7]), { n: 9, m: 1.6 }, detail);
  ringRoof(out, [-119.2, -145.5, -79, -101.7], [-109, -134, -90.4, -118], 21.6, 9, TILE);
  // The corner toward the Rua da Prata, with the old café under its arches.
  const F4 = wallFace([80.8, -102.9], [104.4, -102.9]);
  arcaded(out, F4, { a: 3.6, b: 17, n: 3, piers: [[0.2, 3.5], [17.1, 19.4]], extra: [21.5] }, detail);
  attic(out, [[80.8, -106.4], [80.8, -102.9], [104.4, -102.9]], detail, F4, [...bays(3.6, 17, 3), 21.5]);
  for (const x of [82.4, 99.2]) scroll(out, [x, -104.4], detail);
  street(out, wallFace([80.8, -124.4], [80.8, -102.9]), { n: 4, m: 2.4 }, detail);
  mass(out, [[104.4, -102.9], [104.4, -112.5], [102.7, -112.5], [102.7, -120.6], [96.2, -120.6], [96.2, -124.4], [80.8, -124.4]], EAVE, LIME);
  hipRoof(out, 'roof', 81.3, -120.6, 102.7, -103.4, EAVE, 22, TILE, { over: 0, thick: 0 });
  cap(out, 'roof', [[81.3, -124.4], [81.3, -120.6], [96.2, -120.6], [96.2, -124.4]], EAVE, TILE2);
  cap(out, 'roof', [[102.7, -112.5], [102.7, -103.4], [104.4, -103.4], [104.4, -112.5]], EAVE, TILE2);
}

// ------------------------------------------------------------------------------------------- the river pavilions

/** A trophy of arms on a corner of the balustrade: a cuirass among shields and standards. */
function trophy(out, [x, z], y, detail) {
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y, 1, 1], [y + 2.2, 0.8, 0.8], [y + 3.5, 0, 0]], 4, PALE, { capTop: false });
  block(out, 'trim', x - 0.95, z - 0.95, x + 0.95, z + 0.95, y, y + 0.35, PALE);
  lathe(out, 'trim', [x, z], [[y + 0.35, 0.75, 0.75], [y + 1.1, 0.5, 0.5], [y + 1.9, 0.78, 0.78], [y + 2.5, 0.6, 0.6], [y + 2.7, 0.22, 0.22], [y + 3, 0.34, 0.34], [y + 3.5, 0, 0]], detail > 2 ? 7 : 4, LIGHT, { capTop: false });
  if (detail < 3) return;
  for (const i of range(4)) {
    const a = ((i + 0.5) * Math.PI) / 2,
      [c, s] = [Math.cos(a), Math.sin(a)];
    lathe(out, 'trim', [x + c * 0.75, z + s * 0.75], [[y + 0.35, 0.3, 0.3], [y + 1, 0.42, 0.42], [y + 1.7, 0.1, 0.1]], 5, PALE, { capTop: false });
    strut(out, 'trim', [x + c * 0.5, y + 0.8, z + s * 0.5], [x + c * 1.15, y + 3.1, z + s * 1.15], 0.24, PALE);
  }
}

/** One pavilion. `low[i](u)` is the height below which face i (south, east, north, west) stands against a neighbor. */
function pavilion(out, cx, cz, hx, hz, detail, { low, door }) {
  const S = sides(cx, cz, hx, hz),
    ringOf = rect(cx - hx, cz - hz, cx + hx, cz + hz);
  const TOP = 24.1;
  if (!detail) return block(out, 'stone', cx - hx, cz - hz, cx + hx, cz + hz, FOOT, 26.4, STONE);
  for (const [i, F] of S.entries()) {
    const h = i % 2 ? hz : hx,
      s = (h * 2 - 3.8) / 5;
    flat(out, 'stone', F, -h, h, FOOT, TOP, 0, STONE);
    if (detail > 1) for (const y of detail > 2 ? [1.95, 2.6, 3.25, 3.9, 4.55, 5.2, 5.85, 6.5] : [2.4, 4.4, 6.4]) if (low[i](-h) < 3 || low[i](h) < 3) flat(out, 'stone', F, -h, h, y - 0.05, y + 0.05, 0.03, JOINT);
    for (const k of range(5)) {
      const u = (k - 2) * s,
        free = low[i](u),
        mid = k === 2;
      if (detail < 2) {
        if (free < 2 && !(mid && door[i])) flat(out, 'glass', F, u - 0.9, u + 0.9, 2.7, 5.5, 0.12, PANE);
        if (free < 8) flat(out, 'glass', F, u - 0.9, u + 0.9, 8.2, 12.2, 0.12, PANE);
        flat(out, 'glass', F, u - 0.9, u + 0.9, 17.2, 20.4, 0.12, PANE);
        if (mid && door[i]) flat(out, 'glass', F, u - 1.3, u + 1.3, 0, 5.4, 0.12, DARK);
        continue;
      }
      const o = { color: PALE, glass: PANE, frame: 0.36, bar: WHITE, sill: false },
        hood = mid || k % 2 === 0 ? 'gable' : 'bow';
      if (free < 2 && !(mid && door[i])) win(out, F, u, 2.7, 1.6, 2.8, detail, { ...o, bars: [1, 1] });
      if (free < 8) {
        win(out, F, u, 7.9, 1.6, 4.2, detail, { ...o, hood, bars: [1, 2] });
        if (!(mid && door[i])) balcony(out, F, u, 1.35, 7.75, detail);
      }
      win(out, F, u, 17.1, 1.6, 3.3, detail, { ...o, hood: hood === 'gable' ? 'bow' : 'gable', bars: [1, 2] });
      flat(out, 'bronze', F, u - 0.8, u + 0.8, 17.1, 17.95, 0.22, IRON);
    }
    if (detail > 1) for (const u of [-h + 0.55, -h + 1.9, -1.5 * s, -0.5 * s, 0.5 * s, 1.5 * s, h - 1.9, h - 0.55]) for (const [y, Y] of [[7.7, 15.78], [16.6, 23.8]]) {
      if (low[i](u) > 12 && y < 12) continue;
      if (detail < 3) {
        flat(out, 'trim', F, u - 0.42, u + 0.42, y, Y, 0.08, LIGHT);
        continue;
      }
      stud(out, 'trim', F, u - 0.42, u + 0.42, y, Y, 0, 0.2, LIGHT, { top: false });
      stud(out, 'trim', F, u - 0.52, u + 0.52, Y - 0.95, Y - 0.28, 0, 0.32, PALE, { bottom: true });
      flat(out, 'trim', F, u - 0.52, u + 0.52, y, y + 0.5, 0.27, PALE);
    }
    if (door[i] && detail > 1) {
      flat(out, 'trim', F, -2.2, 2.2, FOOT, 6.4, 0.07, PALE);
      flat(out, 'glass', F, -1.25, 1.25, 0, 5.3, 0.16, DARK);
      stud(out, 'trim', F, -2.4, 2.4, 6.4, 7.6, 0, 1.7, PALE, { bottom: true });
      for (const u of [-1.95, 1.95]) {
        const p = F.P(u, 0, 1.15);
        block(out, 'trim', p[0] - 0.5, p[2] - 0.5, p[0] + 0.5, p[2] + 0.5, FOOT, 1.3, PALE);
        column(out, [p[0], p[2]], 0.36, 1.3, 6.4, detail, { color: LIGHT, sides: detail > 2 ? 10 : 5 });
      }
      const q = [[-2.3, 0], [-2.3, 1.55], [2.3, 1.55], [2.3, 0]].map(([u, d]) => F.P(u, 0, d)).map((p) => [p[0], p[2]]);
      balustrade(out, q, 7.6, 1.1, detail, { color: LIGHT, dark: JOINT, thick: 0.25, step: 0.36 });
    }
  }
  const band = (P) => sweep(out, 'trim', ringOf, P, PALE);
  if (detail > 1) {
    band([[0, FOOT], [0.3, FOOT], [0.3, 1.2], [0, 1.4]]);
    band([[0, 6.9], [0.22, 6.95], [0.22, 7.2], [0.1, 7.3], [0.1, 7.6], [0, 7.75]]);
  }
  band(detail > 1 ? [[0, 15.6], [0.25, 15.75], [0.65, 16], [0.65, 16.3], [0, 16.55]] : [[0, 15.7], [0.6, 16.2], [0, 16.5]]);
  band(detail > 1 ? [[0, 23.6], [0.25, 23.9], [0.35, 24.3], [0.85, 24.6], [0.85, 25], [0, 25.15]] : [[0, TOP], [0.7, 24.9], [0, 25.1]]);
  balustrade(out, ringOf, 25.1, 1.6, detail, { closed: true, color: PALE, dark: JOINT, thick: 0.5, step: 0.5, every: 7 });
  hipRoof(out, 'roof', cx - hx + 0.5, cz - hz + 0.5, cx + hx - 0.5, cz + hz - 0.5, 25.2, 26.9, cx < 0 ? rgb('8d5a50') : TILE, { over: 0, thick: 0 });
  for (const [x, z] of ringOf) trophy(out, [x + Math.sign(cx - x) * 0.75, z + Math.sign(cz - z) * 0.75], 26.7, detail);
}

// ------------------------------------------------------------------------------------------- the Rua Augusta Arch

const AX = 0.7;
const [SPRING, HALF] = [16.5, 4.35];

/** A person cut in stone: robe, shoulders and head; `arms` are hand positions relative to the feet. */
function statue(out, [x, y, z], h, detail, { arms = [], n = 7, color = LIGHT } = {}) {
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y, h * 0.17, h * 0.15], [y + h * 0.8, h * 0.15, h * 0.1], [y + h, 0, 0]], 4, color, { capTop: false });
  const L = [[0, 0.18, 0.16], [0.42, 0.13, 0.11], [0.6, 0.12, 0.1], [0.78, 0.17, 0.11], [0.84, 0.06, 0.06], [0.88, 0.075, 0.08], [0.95, 0.07, 0.08], [1, 0.02, 0.02]];
  lathe(out, 'trim', [x, z], (detail > 2 ? L : [L[0], L[3], L[4], L[7]]).map(([t, a, b]) => [y + h * t, h * a, h * b]), detail > 2 ? n : 4, color, { capTop: false });
  if (detail > 2) for (const [dx, dy, dz] of arms) strut(out, 'trim', [x + Math.sign(dx) * h * 0.14, y + h * 0.76, z], [x + dx, y + dy, z + dz], h * 0.09, color);
}

/** A seated person: the lap forward to +Z, the legs down to the side. */
function seated(out, [x, y, z], h, detail, lean) {
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y, h * 0.4, h * 0.3], [y + h * 0.5, h * 0.22, h * 0.2], [y + h, 0, 0]], 4, LIGHT, { capTop: false });
  lathe(out, 'trim', [x, z], [[y, 0.36, 0.3], [y + h * 0.4, 0.26, 0.24], [y + h * 0.55, 0.2, 0.17], [y + h * 0.76, 0.26, 0.16], [y + h * 0.82, 0.08, 0.08], [y + h * 0.88, 0.11, 0.12], [y + h * 0.95, 0.1, 0.12], [y + h, 0.02, 0.02]].map(([t, a, b], i) => [t, a * h * (i ? 0.9 : 1), b * h]), detail > 2 ? 7 : 4, LIGHT, { capTop: false });
  if (detail < 3) return;
  for (const k of [0, 1]) {
    const knee = [x + lean * (0.35 + k * 0.12) * h, y + h * (0.42 - k * 0.06), z + h * 0.32];
    strut(out, 'trim', [x, y + h * 0.34, z + 0.2], knee, h * 0.2, LIGHT);
    strut(out, 'trim', knee, [x + lean * (0.5 + k * 0.22) * h, y, z + h * (0.4 - k * 0.1)], h * 0.15, LIGHT);
  }
  strut(out, 'trim', [x + lean * h * 0.2, y + h * 0.7, z], [x + lean * h * 0.42, y + h * 0.45, z + 0.3], h * 0.09, LIGHT);
}

/** Leafy ornament as a fan of tapering strokes on a wall. */
const stroke = (out, F, [u, y], [v, Y], w, d, color) => {
  const l = Math.hypot(v - u, Y - y),
    [p, q] = [(-(Y - y) / l) * w, ((v - u) / l) * w];
  face(out, 'trim', [F.P(u + p * 0.5, y + q * 0.5, d), F.P((u + v) / 2 + p, (y + Y) / 2 + q, d), F.P(v, Y, d), F.P((u + v) / 2 - p, (y + Y) / 2 - q, d), F.P(u - p * 0.5, y - q * 0.5, d)], out3(F), color);
};

/** The carving over an arch: a round shield or clock between cornucopias and hanging garlands. */
function carving(out, F, detail, clock) {
  const y = 24.1;
  if (detail < 2) return pane(out, 'trim', F, ring(0, y, 2.1, 2.1, 8), 0.12, SHADE);
  const n = detail > 2 ? 18 : 8;
  pane(out, 'trim', F, ring(0, y, 1.7, 1.7, n), 0.1, clock ? LIGHT : SHADE);
  hoop(out, 'trim', F, 0, y, 1.7, 1.7, 0.55, 0.35, n, LIGHT);
  if (clock) {
    if (detail > 2) for (const i of range(12)) {
      const a = (i * Math.PI) / 6;
      stroke(out, F, [1.2 * Math.cos(a), y + 1.2 * Math.sin(a)], [1.62 * Math.cos(a), y + 1.62 * Math.sin(a)], 0.09, 0.16, DARK);
    }
    for (const [v, w] of [[1.35, -0.45], [-1.3, 0.2]]) stroke(out, F, [0, y], [v, y + w], 0.1, 0.2, DARK);
  } else {
    pane(out, 'trim', F, [[-0.85, y + 0.6], [0.85, y + 0.6], [0.75, y - 0.7], [0, y - 1.25], [-0.75, y - 0.7]].reverse(), 0.3, LIGHT);
    pane(out, 'trim', F, [[-0.45, y + 0.35], [0.45, y + 0.35], [0.4, y - 0.4], [0, y - 0.75], [-0.4, y - 0.4]].reverse(), 0.38, SHADE);
    pane(out, 'trim', F, [[-0.7, y + 0.75], [0.7, y + 0.75], [0.95, y + 1.5], [0, y + 1.85], [-0.95, y + 1.5]].reverse(), 0.45, LIGHT);
  }
  for (const [v, h] of [[-0.8, 2.5], [-0.42, 2.85], [0, 3], [0.42, 2.85], [0.8, 2.5]].slice(detail > 2 ? 0 : 2, detail > 2 ? 5 : 3)) stroke(out, F, [v * 0.4, y + 1.9], [v, y + h], 0.17, 0.4, LIGHT);
  for (const s of [-1, 1]) {
    const S = (a, b, w, c = LIGHT, d = 0.22) => stroke(out, F, [a[0] * s, a[1]], [b[0] * s, b[1]], w, d, c);
    S([2.5, 21.9], [2.9, 26.6], 0.4);
    if (detail < 3) {
      S([2.6, 23.4], [5, 26.4], 0.4);
      S([4.6, 25], [4.7, 21.4], 0.3);
      continue;
    }
    for (const [a, b, w] of [[[2.6, 23.2], [5.1, 26.7], 0.3], [[2.7, 23.6], [4.9, 26], 0.26], [[2.9, 23.2], [4.9, 25.3], 0.24], [[2.6, 24.4], [3.9, 26.8], 0.3], [[1, 21.9], [4.8, 21.2], 0.26], [[2, 21.5], [4.9, 20.4], 0.24], [[3.6, 20.4], [5.1, 19.2], 0.22], [[1, 22.2], [2.8, 22.7], 0.24]]) S(a, b, w);
    for (const i of range(6)) S([4.62, 25.1 - i * 0.62], [4.62, 24.35 - i * 0.62], 0.24, i % 2 ? PALE : LIGHT, 0.3);
    for (const i of range(5)) {
      const a = Math.PI * (1.05 + i * 0.2),
        b = Math.PI * (1.28 + i * 0.2);
      S([3.7 + 0.8 * Math.cos(a), 24 + 0.95 * Math.sin(a)], [3.7 + 0.8 * Math.cos(b), 24 + 0.95 * Math.sin(b)], 0.2, i % 2 ? PALE : LIGHT, 0.34);
    }
  }
}

/** A row of dark letters, or what reads as one. */
function letters(out, F, a, b, y, h, d, word) {
  const n = word.length,
    s = (b - a) / n;
  for (const [i, c] of [...word].entries()) {
    if (c === ' ') continue;
    const u = a + s * i + s * 0.16,
      w = s * 0.68;
    flat(out, 'bronze', F, u, u + w * 0.28, y, y + h, d, DARK);
    if (!'IT'.includes(c)) flat(out, 'bronze', F, u + w * 0.62, u + w * 0.9, y, y + h * ('PF'.includes(c) ? 0.99 : 1), d, DARK);
    if (!'IVN'.includes(c)) flat(out, 'bronze', F, u + w * 0.28, u + w * 0.62, y + h * 0.78, y + h, d + 0.004, DARK);
  }
}

function archway(root, detail) {
  const o = placed(root, { x: AX });
  const F = facade([0, -100], [1, 0]),
    B = facade([0, -114.2], [-1, 0]);
  if (!detail) {
    for (const s of [-1, 1]) block(o, 'stone', s < 0 ? -10.2 : HALF, -114.2, s < 0 ? -HALF : 10.2, -98.4, FOOT, 19, STONE);
    for (const G of [F, B]) pierced(o, 'stone', G, -10.2, 10.2, 19, 28.6, arch(0, HALF, 19, 19, 2, 1), 0, STONE);
    reveal(o, 'stone', F, arch(0, HALF, 19, 19, 2, 1), arch(0, HALF, 19, 19, 2, 1), 0, -14.2, SHADE);
    for (const x of [-10.2, 10.2]) face(o, 'stone', [[x, 19, -114.2], [x, 19, -100], [x, 28.6, -100], [x, 28.6, -114.2]], [x, 0, 0], STONE);
    block(o, 'stone', -10.4, -114.4, 10.4, -99.8, 28.6, 31, PALE, { bottom: true });
    return lathe(o, 'trim', [0, -102.4], [[31, 4.6, 1.4], [34.6, 2.4, 1.1], [39.4, 0, 0]], 4, LIGHT, { capTop: false });
  }
  both(o, (h) => {
    const base = [[HALF, -114.2], [HALF, -99.9], [4.9, -99.9], [4.9, -97.8], [8.6, -97.8], [8.6, -100.2], [10.9, -100.2], [10.9, -102.6], [10.2, -102.6], [10.2, -114.2]];
    const all = (path) => [...path, path[0]];
    wallRun(h, 'stone', all(base), FOOT, 2.45, PALE);
    cap(h, 'stone', base, 2.45, PALE);
    if (detail > 1) sweep(h, 'trim', base, [[0, 2.05], [0.14, 2.15], [0.14, 2.4], [0, 2.5]], LIGHT);
    const core = [[HALF, -114.2], [HALF, -99.9], [8.5, -99.9], [8.5, -102.2], [10.2, -102.2], [10.2, -114.2]];
    wallRun(h, 'stone', all(core), 2.45, 13.6, STONE);
    // The side arch of the galleries, seen from the passage.
    const G = wallFace([HALF, -114.2], [HALF, -99.9]);
    pane(h, 'glass', G, arch(7.5, 1.85, 0, 4.9, 1.85, detail > 2 ? 5 : 2), 0.12, DARK);
    if (detail > 2) {
      reveal(h, 'trim', G, arch(7.5, 2.2, 0, 4.9, 2.2, 5), arch(7.5, 1.85, 0, 4.9, 1.85, 5), 0.18, 0.18, LIGHT);
      stud(h, 'trim', G, 0, G.length, 7.5, 7.85, 0, 0.2, PALE, { bottom: true });
      for (const [p, q] of [[0.3, 4.4], [10.6, 14]]) flat(h, 'trim', G, p, q, 2.6, 12.4, 0.12, PALE);
    }
    for (const [x, z] of [[5.85, -98.75], [7.65, -98.75], [9.85, -101.3]]) column(h, [x, z], 0.62, 2.45, 13.6, detail, { color: LIGHT, sides: detail > 2 ? 11 : detail > 1 ? 6 : 4, cap: 1.35 });
    if (detail > 1) for (const [H, u] of [[wallFace([10.2, -114.2], [HALF, -114.2]), [1.1, 4.4]]]) for (const v of u) pilaster(h, H, v, 0.7, 2.45, 13.6, 0.25, detail, { color: PALE, tip: LIGHT, cap: 1.2, base: 0.5 });
    cap(h, 'stone', base, 13.6, SHADE, { down: true });
    sweep(h, 'trim', base, [
      [],
      [[0, 13.6], [0.8, 16.1], [0, SPRING]],
      [[0, 13.6], [0.08, 15], [0.8, 15.7], [0.8, 16.2], [0, SPRING]],
      [[0, 13.6], [0, 14.2], [0.1, 14.25], [0.1, 15], [0.35, 15.25], [0.8, 15.6], [0.85, 16.15], [0, SPRING]],
    ][detail], PALE);
    cap(h, 'stone', base, SPRING, PALE);
    // The dies above the columns with their statues.
    for (const [x0, z0, x1, z1, y] of [[4.95, -100, 8.5, -98, 19.4], [8.9, -101.5, 10.75, -100.4, 19.2]]) {
      block(h, 'stone', x0, z0, x1, z1, SPRING, y, STONE);
      if (detail < 2) continue;
      block(h, 'trim', x0 - 0.2, z0, x1 + 0.2, z1 + 0.2, y - 0.4, y, LIGHT, { bottom: true });
      const D = facade([0, z1], [1, 0]);
      if (detail > 2) flat(h, 'trim', D, x0 + 0.45, x1 - 0.45, SPRING + 0.7, y - 0.8, 0.06, PALE);
    }
    block(h, 'trim', 5.7, -100, 7.8, -98.3, 19.4, 20.6, PALE);
    block(h, 'trim', 9, -101.5, 10.5, -100.5, 19.2, 20.5, PALE);
    statue(h, [6.75, 20.6, -99.1], 4.3, detail, { arms: [[-0.75, 2.2, 0.5], [0.8, 2.3, 0.2]] });
    statue(h, [9.75, 20.5, -101], 4, detail, { arms: [[-0.6, 2.4, 0.4], [0.6, 2.1, 0.3]] });
    // Upper body: returns beside the front, panels between its corners.
    face(h, 'stone', [[8.7, SPRING, -101.5], [8.7, SPRING, -100], [8.7, 28, -100], [8.7, 28, -101.5]], [1, 0, 0], STONE);
    face(h, 'stone', [[8.7, SPRING, -101.5], [10.2, SPRING, -101.5], [10.2, 28, -101.5], [8.7, 28, -101.5]], [0, 0, 1], STONE);
    face(h, 'stone', [[10.2, SPRING, -114.2], [10.2, SPRING, -101.5], [10.2, 28, -101.5], [10.2, 28, -114.2]], [1, 0, 0], STONE);
    if (detail > 1) for (const H of [F, B]) {
      const s = H === F ? 1 : -1,
        [p, q] = [5.3 * s, 8.5 * s].sort((a, b) => a - b);
      stud(h, 'trim', H, p, q, SPRING, 27.6, 0, 0.22, PALE, { top: false });
      flat(h, 'stone', H, p + 0.75, q - 0.75, 20.8, 26.2, 0.27, SHADE);
      if (H === B) stud(h, 'trim', H, p - 0.2, q + 0.2, SPRING, 19.3, 0.22, 0.7, PALE);
    }
    if (detail > 1) {
      const E = facade([10.2, -107.8], [0, -1]);
      for (const u of [-2, 2]) flat(h, 'glass', E, u - 0.35, u + 0.35, 21, 24.6, 0.12, PANE);
    }
  });
  // Barrel, fronts, archivolts.
  const line = arch(0, HALF, SPRING, SPRING, HALF, detail > 2 ? 8 : detail > 1 ? 4 : 2);
  pierced(o, 'stone', F, -8.7, 8.7, SPRING, 28, line, 0, STONE);
  pierced(o, 'stone', B, -10.2, 10.2, SPRING, 28, line, 0, STONE);
  reveal(o, 'stone', F, line, line, 0, -14.2, SHADE);
  if (detail > 2) for (const d of [-2, -5.2, -9, -12.2]) reveal(o, 'trim', F, arch(0, HALF - 0.15, SPRING, SPRING, HALF - 0.15, 8), arch(0, HALF - 0.15, SPRING, SPRING, HALF - 0.15, 8), d, d - 0.8, PALE);
  if (detail > 1) for (const H of [F, B]) {
    const out0 = arch(0, HALF + 0.95, SPRING, SPRING, HALF + 0.95, detail > 2 ? 8 : 4);
    reveal(o, 'trim', H, out0, line, 0.3, 0.3, LIGHT);
    reveal(o, 'trim', H, out0, out0, 0, 0.3, PALE);
    reveal(o, 'trim', H, line, line, 0.3, 0, PALE);
    stud(o, 'trim', H, -0.45, 0.45, SPRING + HALF - 0.5, SPRING + HALF + 1.6, 0, 0.75, LIGHT, { bottom: true });
  }
  carving(o, F, detail, false);
  carving(o, B, detail, true);
  // Cornice, attic and the group.
  const body = [[10.2, -114.2], [-10.2, -114.2], [-10.2, -101.5], [-8.7, -101.5], [-8.7, -100], [8.7, -100], [8.7, -101.5], [10.2, -101.5]];
  sweep(o, 'trim', body, [
    [],
    [[0, 27], [1, 28.5], [-0.3, 28.8], [-0.3, 31], [-0.8, 31], [-0.8, 30]],
    [[0, 27], [0.3, 27.8], [1, 28.2], [1, 28.7], [-0.3, 28.85], [-0.3, 31], [-0.8, 31], [-0.8, 30]],
    [[0, 26.9], [0.2, 26.95], [0.35, 27.8], [1.05, 28.15], [1.1, 28.65], [-0.3, 28.85], [-0.3, 30.6], [-0.1, 30.65], [-0.1, 31], [-0.8, 31], [-0.8, 30]],
  ][detail], PALE);
  cap(o, 'paving', offset(body, -0.8), 30, PAVE);
  const Z = [-103.8, -101.2];
  block(o, 'trim', -4.7, Z[0], 4.7, Z[1], 30, 32, LIGHT);
  block(o, 'trim', -2, Z[0] - 0.2, 2, Z[1] + 0.15, 32, 33.2, LIGHT, { bottom: true });
  if (detail > 2) {
    const D = facade([0, -100.3], [1, 0]),
      E = facade([0, Z[1]], [1, 0]);
    letters(o, D, -4.6, 4.6, 29.3, 0.62, 0.06, 'VT SIT OMNIBVS DOCVMENTO P P D');
    letters(o, E, -1.75, 1.75, 32.35, 0.6, 0.21, 'VIRTVTIBVS');
    letters(o, E, -1.4, 1.4, 31.2, 0.6, 0.06, 'MAIORVM');
    for (const [s, e] of [[-8.4, -5.3], [5.3, 8.4]]) stud(o, 'trim', D, s, e, 28.9, 30.5, 0, 0.25, PALE);
  }
  statue(o, [0, 33.2, -102.4], 6.3, detail, { arms: [[-2.7, 4.1, 0.5], [2.7, 4.1, 0.5]], n: 9 });
  if (detail > 2) for (const s of [-1, 1]) hoop(o, 'bronze', facade([s * 3, -101.9], [1, 0]), 0, 37.2, 0.3, 0.2, 0.2, 0.05, 8, BRONZE);
  if (detail > 2) block(o, 'trim', -1, -104, 1, -103, 33.2, 35.6, PALE);
  for (const s of [-1, 1]) seated(o, [s * 2.9, 32, -102.4], 4, detail, s);
  if (detail < 2) return;
  // Wings of Genius on the east, standards and the lion of Valor on the west.
  const wing = (p) => {
    face(o, 'trim', p, [0, 0, -1], PALE);
    face(o, 'trim', p.map(([x, y, z]) => [x, y, z + 0.18]), [0, 0, 1], PALE);
  };
  for (const k of [-1, 1]) wing([[2.9 + k * 0.2, 34.6, -103.2], [2.9 + k * 1.3, 35.9, -103.5], [2.9 + k * 1.5, 34.4, -103.6], [2.9 + k * 0.9, 32.6, -103.5]]);
  for (const x of [-4.3, -3.4, -2]) wing([[x, 32, -103.4], [x + 0.75, 32.4, -103.4], [x - 0.05, 36, -103.4]]);
  lathe(o, 'trim', [-4.6, -101.9], [[32, 0.6, 0.5], [32.7, 0.65, 0.6], [33.3, 0.5, 0.5], [33.6, 0, 0]], detail > 2 ? 6 : 4, LIGHT, { capTop: false });
}

/** The stone bays that join the arch to the ranges, with the Tagus and the Douro lying on their attics. */
function shoulders(root, detail) {
  if (!detail) {
    block(root, 'stone', -17.6, -104, -9, -101.9, 14, 19, PALE);
    return block(root, 'stone', 10.4, -104.4, 17.8, -102, 14, 19, PALE);
  }
  const o = placed(root, { x: AX });
  for (const [flip, end, c, z] of [[true, 18.8, 14.3, -102.1], [false, 17.1, 13.4, -102.1]]) {
    const h = placed(o, { flip });
    const F = facade([0, z], [1, 0]),
      from = 10.2;
    const line = arch(c, 1.65, 0.12, IMPOST, 1.65, 4);
    if (detail > 2) {
      pierced(h, 'stone', F, from, end, FOOT, STRING, line, 0, STONE);
      pierced(h, 'stone', F, from, end, FOOT, 6.75, line, -1.5, SHADE, true);
      reveal(h, 'stone', F, line, line, 0, -1.5, SHADE);
      reveal(h, 'trim', F, arch(c, 2, IMPOST, IMPOST, 2, 4), arch(c, 1.65, IMPOST, IMPOST, 1.65, 4), 0.06, 0.06, LIGHT);
    } else {
      flat(h, 'stone', F, from, end, FOOT, STRING, 0, STONE);
      pane(h, 'glass', F, arch(c, 1.65, 0, IMPOST, 1.65, detail > 1 ? 2 : 1), 0.12, DARK);
    }
    flat(h, 'stone', F, from, end, STRING, 13.6, 0, STONE);
    if (detail > 1) {
      stud(h, 'trim', F, from, end, STRING - 0.25, STRING + 0.05, 0, 0.2, PALE, { bottom: true });
      win(h, F, c, 7.7, 1.7, 3.7, detail, { color: LIGHT, glass: PANE, frame: 0.4, bar: WHITE, sill: false, hood: 'slab', bars: [1, 2] });
      balcony(h, F, c, 1.4, 7.5, detail);
      pilaster(h, F, end - 0.9, 0.7, FOOT, 13.6, 0.3, detail, { color: PALE, tip: LIGHT, cap: 1.1, base: 3 });
    } else flat(h, 'glass', F, c - 0.95, c + 0.95, 7.8, 11.4, 0.12, PANE);
    const path = [[from, z], [end, z]];
    const profile = detail > 1 ? [[0, 13.6], [0.2, 13.7], [0.2, 14.9], [0.75, 15.5], [0.75, 16.1], [0, 16.25]] : [[0, 13.6], [0.7, 15.9], [0, 16.2]];
    sweep(h, 'trim', path, profile, PALE, { closed: false });
    ends(h, path, profile, PALE, 99);
    face(h, 'stone', [[end, FOOT, z - 0.6], [end, FOOT, z], [end, 16.2, z], [end, 16.2, z - 0.6]], [1, 0, 0], STONE);
    // Attic with its scroll and the river lying on it.
    block(h, 'stone', 10.2, z - 2.4, end, z + 0.05, 16, 19, STONE);
    if (detail > 1) block(h, 'trim', 10.3, z - 2.5, end + 0.2, z + 0.3, 18.6, 19, LIGHT, { bottom: true });
    if (detail > 2) flat(h, 'trim', F, 11.2, end - 0.9, 16.9, 18.3, 0.11, PALE);
    const curve = detail > 1 ? [[10.3, 19], [10.5, 20.7], [11.4, 21.2], [12.3, 20.9], [13.4, 20], [14.6, 19.6], [15.4, 20], [16.1, 19.7], [16.3, 19]] : [[10.3, 19], [11, 21], [16.2, 19]];
    ridge(h, 'trim', curve, z - 1.7, z - 0.2, PALE);
    if (detail < 2) {
      lathe(h, 'trim', [11.7, z - 0.9], [[20.6, 0.8, 0.6], [23.6, 0, 0]], 4, LIGHT, { capTop: false });
      continue;
    }
    lathe(h, 'trim', [11.7, z - 0.9], [[20.5, 0.75, 0.6], [21.4, 0.6, 0.5], [22.5, 0.75, 0.48], [22.8, 0.25, 0.25], [23, 0.34, 0.36], [23.5, 0.3, 0.34], [23.8, 0.05, 0.05]], detail > 2 ? 7 : 4, LIGHT, { capTop: false });
    for (const k of [0, 1]) {
      strut(h, 'trim', [11.9, 21.5, z - 0.8 + k * 0.4], [13.6, 21.4 - k * 0.5, z - 0.6 + k * 0.4], 0.75, LIGHT);
      if (detail > 2) strut(h, 'trim', [13.5, 21.4 - k * 0.5, z - 0.6 + k * 0.4], [15 + k * 0.4, 20.2, z - 0.6 + k * 0.3], 0.55, LIGHT);
    }
    if (detail > 2) hoop(h, 'trim', facade([0, z - 0.2], [1, 0]), 11.4, 20.1, 0.35, 0.35, 0.3, 0.1, 8, LIGHT);
  }
}

// ------------------------------------------------------------------------------------------------ King José I

/** A soft body between two points: an oval tube with ends, in one bronze. */
function limb(out, slot, a, b, ra, rb, n, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, r, i) => p.map((q, k) => q + r * (u[k] * Math.cos((i * 2 * Math.PI) / n) + w[k] * Math.sin((i * 2 * Math.PI) / n)));
  const mid = (i) => u.map((v, k) => v * Math.cos(((i + 0.5) * 2 * Math.PI) / n) + w[k] * Math.sin(((i + 0.5) * 2 * Math.PI) / n));
  for (const i of range(n)) face(out, slot, [at(a, ra, i), at(a, ra, i + 1), at(b, rb, i + 1), at(b, rb, i)], mid(i), color);
  face(out, slot, range(n).map((i) => at(a, ra, i)), t.map((v) => -v), color);
  face(out, slot, range(n).map((i) => at(b, rb, i)), t, color);
}

/** Horse and rider, 6.9 m from hoof to plume, stepping to +Z. */
function horseman(out, y, detail) {
  const n = detail > 2 ? 9 : 5,
    legs = detail > 2 ? 6 : 4,
    L = (a, b, p, q, k = n) => limb(out, 'bronze', [a[0], y + a[1], a[2]], [b[0], y + b[1], b[2]], p, q, k, BRONZE);
  if (detail > 2) {
    L([0, 2.75, -2.05], [0, 2.85, -1.45], 0.5, 0.82);
    L([0, 2.85, -1.45], [0, 2.65, 0], 0.82, 0.74);
    L([0, 2.65, 0], [0, 2.85, 1.2], 0.74, 0.8);
    L([0, 2.85, 1.2], [0, 3, 1.75], 0.8, 0.42);
  } else L([0, 2.75, -1.9], [0, 2.85, 1.6], 0.78, 0.74);
  L([0, 3, 1.15], [0, 4.9, 1.95], 0.62, 0.33);
  L([0, 5.05, 1.7], [0, 4.25, 2.75], 0.34, 0.18);
  L([0, 3.1, -0.2], [0, 4.75, -0.1], 0.52, 0.62);
  L([0, 4.75, -0.1], [0, 5.2, -0.05], 0.6, 0.2);
  L([0, 5.1, -0.05], [0, 5.75, 0], 0.27, 0.3);
  L([0, 5.7, 0], [0, 6.05, 0], 0.4, 0.26);
  L([0, 6, 0], [0, 6.5, -0.2], 0.18, 0.4, 5);
  L([0, 6.5, -0.2], [0, 6.9, -0.45], 0.4, 0.14, 5);
  for (const [x, z, foot, k] of [[-0.42, -1.5, -1.9, 0], [0.42, -1.4, -1.1, 0], [-0.4, 1.1, 1.2, 0], [0.4, 1.2, 1.9, 1.1]]) {
    const knee = [x, 1.3 + k * 0.6, (z + foot) / 2 + k * 0.5 + (z < 0 ? -0.15 : 0.1)];
    L([x, 2.7, z], knee, 0.46, 0.21, legs);
    L(knee, [x, k + 0.25, foot], 0.2, 0.13, legs - 1);
    if (detail > 2) L([x, k + 0.3, foot], [x, k, foot + 0.1], 0.14, 0.24, 5);
  }
  L([0, 3.1, -2.1], [0, 2.6, -2.6], 0.2, 0.3, 5);
  L([0, 2.6, -2.6], [0, 0.5, -2.65], 0.3, 0.12, 5);
  if (detail < 3) return;
  for (const s of [-1, 1]) {
    L([s * 0.45, 3.4, -0.1], [s * 0.95, 2.6, 0.55], 0.34, 0.26, 6);
    L([s * 0.95, 2.6, 0.55], [s * 0.95, 1.5, 0.3], 0.22, 0.15, 5);
    L([s * 0.95, 1.5, 0.2], [s * 0.98, 1.4, 0.75], 0.16, 0.1, 5);
    L([s * 0.6, 4.7, -0.1], [s * 0.85, 3.8, 0.2], 0.24, 0.18, 5);
    L([s * 0.85, 3.8, 0.2], [s * 0.6, 3.75, 0.95], 0.17, 0.13, 5);
  }
  L([-0.6, 3.7, 0.95], [-0.65, 5, 1.35], 0.07, 0.07, 3);
  for (const d of [-1, 1]) face(out, 'bronze', [[-0.6, y + 4.9, -0.55], [0.6, y + 4.9, -0.55], [0.95, y + 3.4, -1.3], [0.9, y + 2.4, -2.1], [-0.9, y + 2.4, -2.1], [-0.95, y + 3.4, -1.3]].map(([a, b, c]) => [a, b, c - 0.03 * d]), [0, -0.4 * d, d], BRONZE);
}

function king(root, detail) {
  const o = placed(root, { x: 0.95 });
  if (!detail) {
    lathe(o, 'stone', [0, 0], [[FOOT, 6.6, 5.8], [4, 6.4, 5.6], [5, 2.3, 3.1], [12.9, 2, 2.9]], 6, LIGHT);
    return lathe(o, 'bronze', [0, 0], [[12.9, 0.6, 1.5], [16.2, 0.8, 1.9], [19.9, 0, 0]], 4, BRONZE, { capTop: false });
  }
  lathe(o, 'paving', [0, 0], [[FOOT, 8.9, 8.5], [0.3, 8.9, 8.5]], detail > 2 ? 26 : 12, PAVE);
  // The raised enclosure with a bastion at each corner.
  const quarter = [[5.5, 0], [5.3, 1.5], [4.7, 2.6], [6.9, 3.85], [6.1, 5.1], [4.3, 6.2], [2.8, 4.25], [1.2, 4.7]];
  const m = (p, s, t) => p.map(([x, z]) => [x * s, z * t]);
  const plan = outwardRing([...quarter, ...m(quarter, -1, 1).slice(1).reverse(), ...m(quarter, -1, -1), ...m(quarter, 1, -1).slice(1).reverse()].filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.05));
  wallRun(o, 'stone', [...plan, plan[0]], 0.1, 1.8, PALE);
  cap(o, 'stone', plan, 1.8, PALE);
  if (detail > 1) for (const [F, a] of [[facade([0, 4.5], [1, 0]), 2.7], [facade([0, -4.5], [-1, 0]), 2.7]]) stairs(o, 'paving', F, -a, a, 0.3, 1.75, 0, 2, detail > 2 ? 7 : 3, LIGHT);
  const posts = [[6.5, 3.8], [4.3, 5.7], [4.6, 2.9], [3.1, 4]];
  both(o, (h) => {
    for (const t of [-1, 1]) for (const [x, z] of detail > 1 ? posts : posts.slice(0, 2)) {
      block(h, 'trim', x - 0.36, z * t - 0.36, x + 0.36, z * t + 0.36, 1.8, 4.3, LIGHT);
      if (detail > 2) block(h, 'trim', x - 0.46, z * t - 0.46, x + 0.46, z * t + 0.46, 4.1, 4.35, LIGHT, { bottom: true });
      if (detail > 1) vase(h, [x, z * t], 4.35, 1.1, detail, LIGHT);
    }
  });
  if (detail > 1) {
    // The iron railing between the posts.
    const [p, q, r, s] = posts;
    const runs = [];
    for (const t of [-1, 1]) for (const k of [-1, 1]) for (const [a, b] of [[p, q], [p, r], [q, s]]) runs.push([[a[0] * k, a[1] * t], [b[0] * k, b[1] * t]]);
    for (const t of [-1, 1]) runs.push([[-s[0], s[1] * t], [s[0], s[1] * t]], [[r[0] * t, -r[1]], [r[0] * t, r[1]]]);
    for (const [a, b] of runs) {
      const F = wallFace(a, b);
      for (const [y, w] of [[2.05, 0.05], [3.75, 0.07]]) fbox(o, 'bronze', F, 0.3, F.length - 0.3, y - w, y + w, -0.05, 0.05, IRON);
      const n = Math.max(2, Math.round(F.length / (detail > 2 ? 0.34 : 0.9)));
      for (const i of range(n - 1)) {
        const u = 0.3 + ((F.length - 0.6) * (i + 1)) / n;
        for (const d of [1, -1]) face(o, 'bronze', [F.P(u - 0.045, 2.05, 0), F.P(u + 0.045, 2.05, 0), F.P(u + 0.045, 3.75, 0), F.P(u - 0.045, 3.75, 0)], out3(F, d), IRON);
      }
    }
  }
  // Pedestal: a base that carries the groups, an oval drum under a cornice.
  const n = detail > 2 ? 16 : 8;
  block(o, 'stone', -4.1, -2.3, 4.1, 2.3, 1.8, 4.7, PALE);
  lathe(o, 'stone', [0, 0], detail > 2 ? [[1.8, 2.55, 3.6], [4.9, 2.55, 3.6], [5.2, 2.3, 3.3], [5.8, 2.3, 3.3], [6.2, 1.75, 2.8]] : [[1.8, 2.5, 3.5], [5.4, 2.4, 3.4], [6, 1.75, 2.8]], n, LIGHT, { capTop: false });
  lathe(o, 'stone', [0, 0], [[5.8, 1.75, 2.8], [11.6, 1.75, 2.8]], n, LIGHT, { capTop: false });
  lathe(o, 'trim', [0, 0], detail > 1 ? [[11.5, 1.75, 2.8], [11.75, 1.95, 3], [12.05, 2.25, 3.3], [12.4, 2.25, 3.3], [12.6, 1.95, 3], [13.05, 1.6, 2.6]] : [[11.6, 1.75, 2.8], [12.3, 2.4, 3.3], [13.05, 1.8, 2.7]], n, LIGHT);
  horseman(placed(o, { z: 0 }), 13.05, detail);
  if (detail > 1) {
    const F = facade([0, 2.8], [1, 0]);
    pane(o, 'bronze', F, ring(0, 7.9, 0.55, 0.75, detail > 2 ? 10 : 6), 0.12, BRONZE);
    if (detail > 2) {
      hoop(o, 'trim', F, 0, 7.9, 0.55, 0.75, 0.16, 0.2, 10, PALE, -0.3);
      lathe(o, 'trim', [0, 2.55], [[8.7, 0.2, 0.3], [9.4, 0.62, 0.45], [10.6, 0.95, 0.5], [11.3, 0.7, 0.45], [11.55, 0.2, 0.3]], 9, PALE);
    }
  }
  // Triumph with his horse on the west, Fame with her elephant on the east.
  for (const s of [-1, 1]) {
    const S = (a, b, p, q, k = detail > 2 ? 7 : 4) => limb(o, 'trim', [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], p, q, k, LIGHT);
    if (detail < 2) {
      lathe(o, 'trim', [s * 3.2, 0], [[4.7, 0.9, 1.7], [7, 0.8, 1.4], [8.4, 0, 0]], 5, LIGHT, { capTop: false });
      continue;
    }
    if (s > 0) {
      S([3.3, 6.5, -1.6], [3.3, 6.7, 0.1], 0.95, 0.95);
      S([3.3, 7.1, 0], [3.4, 7.4, 1], 0.65, 0.5);
      if (detail > 2) S([3.5, 7.2, 1.3], [3.9, 5.4, 1.7], 0.28, 0.14, 5);
      for (const [x, z] of [[2.8, -1.3], [3.8, -1.3], [2.8, -0.1], [3.8, -0.1]]) S([x, 6.2, z], [x, 4.7, z], 0.34, 0.32, 5);
    } else {
      S([3.3, 6, -1.6], [3.3, 7, -0.1], 0.75, 0.72);
      S([3.3, 7.1, -0.2], [3.4, 8.3, 0.5], 0.5, 0.3);
      if (detail > 2) S([3.4, 8.4, 0.4], [3.5, 7.8, 1.1], 0.27, 0.16, 5);
      for (const [x, z, y] of [[2.95, -1.5, 4.7], [3.7, -1.5, 4.7], [3, 0.1, 5], [3.7, 0.4, 5.6]]) S([x, 6.3, z], [x, y, z + 0.2], 0.28, 0.17, 5);
    }
    statue(o, [s * 2.9, 4.7, 1.4], 3.7, detail, { arms: [[0.7 * s, 2.7, 0.5]], n: 6 });
    if (detail > 2) lathe(o, 'trim', [s * 3.7, 1.9], [[4.7, 0.5, 0.4], [5.3, 0.35, 0.3], [5.8, 0.1, 0.1]], 5, PALE, { capTop: false });
  }
}

// ---------------------------------------------------------------------------------------------- Cais das Colunas

/** The quay before the square: a landing with low walls, and the ramp of steps going down into the river. */
function quay(out, detail) {
  const [Y, DEEP, DROP] = [-0.6, -8, 3.9];
  const W = [[-21.9, 84.2], [-22, 92], [-20.4, 97.6], [-15.6, 104.4], [-12, 108.6], [-9.2, 113.4], [-7, 118.3], [-5.5, 123], [-4.6, 128.3], [-4.5, 133]],
    E = [[24.4, 84.2], [24, 91], [22.4, 97.4], [18.4, 104.1], [15, 108.2], [12.2, 111.9], [10, 116.3], [8.5, 121], [7.6, 127.4], [7.8, 132.9]];
  const top = 5;
  const landing = [...W.slice(0, top), ...E.slice(0, top).reverse()];
  cap(out, 'paving', landing, Y, PAVE);
  const wallsOf = (P, side) => {
    const run = side < 0 ? P : P.slice().reverse();
    for (const i of range(run.length - 1)) {
      const [a, b] = [run[i], run[i + 1]];
      const h = ([, z]) => (z < 108.7 ? Y : Y - ((z - 108.4) / 24.5) * DROP);
      face(out, 'stone', [[a[0], DEEP, a[1]], [b[0], DEEP, b[1]], [b[0], h(b), b[1]], [a[0], h(a), a[1]]], [side, 0, 0.3], SHADE);
    }
  };
  wallsOf(W, -1);
  wallsOf(E, 1);
  if (detail < 2) {
    for (const i of range(5)) {
      const [a, b, c, d] = [W[4 + i], E[4 + i], E[5 + i], W[5 + i]];
      const h = ([, z]) => (z < 108.7 ? Y : Y - ((z - 108.4) / 24.5) * DROP);
      face(out, 'paving', [[a[0], h(a), a[1]], [b[0], h(b), b[1]], [c[0], h(c), c[1]], [d[0], h(d), d[1]]], UP, i > 2 ? WET : PAVE);
    }
  } else {
    const at = (P, z) => {
      const i = Math.max(1, P.findIndex((p) => p[1] >= z - 1e-6) === -1 ? P.length - 1 : P.findIndex((p) => p[1] >= z - 1e-6));
      const [a, b] = [P[i - 1], P[i]];
      return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
    };
    const n = detail > 2 ? 20 : 8;
    for (const i of range(n)) {
      const z = 108.4 + (24.5 * i) / n,
        q = 108.4 + (24.5 * (i + 1)) / n,
        y = Y - (DROP * i) / n,
        lower = Y - (DROP * (i + 1)) / n;
      const c = i > n * 0.62 ? WET : i % 2 ? PAVE : STONE;
      face(out, 'paving', [[at(W, z), y, z], [at(E, z), y, z], [at(E, q), y, q], [at(W, q), y, q]], UP, c);
      face(out, 'paving', [[at(W, q), lower, q], [at(E, q), lower, q], [at(E, q), y, q], [at(W, q), y, q]], [0, 0, 1], c);
    }
  }
  face(out, 'stone', [[-4.5, DEEP, 132.9], [7.8, DEEP, 132.9], [7.8, Y - DROP, 132.9], [-4.5, Y - DROP, 132.9]], [0, 0, 1], WET);
  // Steps down from the riverside road.
  if (detail) stairs(out, 'paving', facade([1.2, 84.2], [1, 0]), -23, 23, Y, 0.05, 0, 1.6, detail > 1 ? 4 : 1, LIGHT);
  if (detail > 1) for (const [P, side] of [[W.slice(0, 5), -1], [E.slice(0, 5), 1]]) {
    const run = side < 0 ? P : P.slice().reverse();
    sweep(out, 'trim', run, [[0, Y - 0.4], [0.1, Y - 0.3], [0.1, Y + 0.95], [-0.55, Y + 0.95], [-0.55, Y]], LIGHT, { closed: false });
    for (const p of [P[1], P[4]]) {
      block(out, 'trim', p[0] - 0.6 - side * 0.2, p[1] - 0.6, p[0] + 0.6 - side * 0.2, p[1] + 0.6, Y - 0.4, Y + 1.5, LIGHT, { bottom: true });
      vase(out, [p[0] - side * 0.2, p[1]], Y + 1.5, 0.9, detail, LIGHT);
    }
  }
  for (const x of [-3.8, 7.1]) {
    if (!detail) lathe(out, 'trim', [x, 131.8], [[DEEP, 0.75, 0.75], [1.4, 0.6, 0.6]], 4, LIGHT);
    else {
      lathe(out, 'trim', [x, 131.8], [[DEEP, 0.72, 0.72], [-3.6, 0.7, 0.7], [0.2, 0.58, 0.58], [0.25, 0.72, 0.72], [0.5, 0.72, 0.72]], detail > 2 ? 10 : 5, LIGHT);
      lathe(out, 'trim', [x, 131.8], [[0.5, 0.3, 0.3], [0.75, 0.5, 0.5], [1.15, 0.56, 0.56], [1.55, 0.4, 0.4], [1.75, 0, 0]], detail > 2 ? 8 : 4, LIGHT, { capTop: false });
    }
  }
}

// ------------------------------------------------------------------------------------------------------ the levels

function build(out, detail) {
  westRange(out, detail);
  eastRange(out, detail);
  northSide(out, detail);
  const never = () => 0;
  pavilion(out, -98.75, 55.7, 11.5, 11.7, detail, { door: [1, 1, 0, 0], low: [never, never, (u) => (u > 3.2 ? 17 : 0), (u) => (u < 8 ? 17 : 0)] });
  pavilion(out, 102.8, 53.8, 11.9, 12.1, detail, { door: [1, 0, 0, 1], low: [never, (u) => (u > -8 ? 17 : 0), (u) => (u < 4.5 ? 17 : 0), never] });
  archway(out, detail);
  shoulders(out, detail);
  king(out, detail);
  quay(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'plaster', 'stone', 'roof', 'trim', 'bronze', 'glass'] });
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
