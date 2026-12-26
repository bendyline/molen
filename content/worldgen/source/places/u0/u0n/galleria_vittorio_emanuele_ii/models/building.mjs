/**
 * Galleria Vittorio Emanuele II in Milan (Giuseppe Mengoni, 1865-77): the glass-roofed cross of shopping streets
 * with its iron and glass dome over the octagon, the triumphal arch and the arcaded wings on Piazza del Duomo, the
 * great arch over the vestibule on Piazza della Scala, and the four blocks with their courts that carry it.
 *
 * Frame (footprint.json): +Z runs south to Piazza del Duomo, +X east, Y = 0 is the pavement. Plan: the mapped
 * outlines, squared to one cross. Heights: photographs scaled to the mapped 33.6 m wide arch and 37 m dome.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup. The galleries are open to walk through from street level up;
 * further away their ends are closed.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  opening,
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
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.86 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
  // What is seen only from inside the galleries: outward() leaves it as drawn.
  lining: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const CREAM = rgb('e4dcc9'),
  STONE = rgb('dcd2bd'),
  PALE = rgb('efe9dc'),
  SHADOW = rgb('a99f8b'),
  PINK = rgb('e6c4a8'),
  BROWN = rgb('ad9a7c'),
  GOLD = rgb('c4a566'),
  STREET = rgb('dccfb2'),
  COURT = rgb('dcc794'),
  PATINA = rgb('6f8d7e'),
  METAL = rgb('86897a'),
  TILE = rgb('b9715a'),
  DECK = rgb('b3aba0'),
  PORPHYRY = rgb('d08a6a');
const GLASS = rgb('9db0ae'),
  PANE = rgb('d3dedd'),
  BAR = rgb('c4cdc8'),
  IRON = rgb('5d6764'),
  LEDGE = rgb('77695a'),
  WINDOW = rgb('4e575b'),
  DARK = rgb('3a3a38'),
  BLIND = rgb('2f9a80'),
  FLOOR = rgb('c9b99a'),
  BAND = rgb('8f8b86'),
  RUST = rgb('b57a5e'),
  WHITE = rgb('e9e6de');

/** Middle of the octagon, half width of the arms, and how far its sides lie from the middle. */
const C = [0.65, 3.25],
  h = 7.15,
  R = 18.55,
  D = 13.6;
/** Inner ends of the four arms, measured from the middle. */
const ARM = { south: 83.75, east: 49.5, north: 89.75, west: 50 };
/** Floor, spring and crown of the glass vaults, roof deck, top of the outer walls. */
const Y = { floor: 0.32, spring: 23.4, rise: 6.2, deck: 26.4, wall: 28, ring: 30.5 };
/** The octagon: twelve corners, west side first, as rect() runs. */
const OCTAGON = [[-h, -R], [-D, -D], [-R, -h], [-R, h], [-D, D], [-h, R], [h, R], [D, D], [R, h], [R, -h], [D, -D], [h, -R]].map(([x, z]) => [x + C[0], z + C[1]]);
/** Outer line of the blocks from the north-west corner, and what each side is. */
const OUTER = [
  [-51.8, -91.1, 'street'],
  [-51.8, C[1] - 9, 'portal'],
  [-51.8, C[1] + 9, 'street'],
  [-51.8, 81.2, 'plain'],
  [-63.6, 81.2, 'street'],
  [-63.6, 61.3, 'street'],
  [-107.5, 61.3, 'street'],
  [-107.5, 95, 'piazza'],
  [-31, 95, 'side'],
  [-31, 82, 'none'],
  [30.4, 82, 'side'],
  [30.4, 96.2, 'piazza'],
  [64.8, 96.2, 'street'],
  [64.8, 81.2, 'plain'],
  [52.6, 81.2, 'street'],
  [52.6, C[1] + 9, 'portal'],
  [52.6, C[1] - 9, 'street'],
  [52.6, -19.6, 'plain'],
  [38.8, -19.6, 'plain'],
  [38.8, -16.2, 'plain'],
  [25.9, -16.2, 'plain'],
  [20.6, -21.4, 'street'],
  [20.3, -66.2, 'plain'],
  [32.4, -55.1, 'plain'],
  [41.4, -66.6, 'street'],
  [6, -96.3, 'scala'],
  [-8.7, -108.9, 'plain'],
  [-10.3, -109.3, 'street'],
  [-27.3, -88, 'plain'],
  [-32.5, -82.3, 'street'],
  [-47.8, -94.9, 'plain'],
];
/** Depth of the porticoes on the square; the mapped walk runs 4 to 5 m behind their front. */
const PORTICO = 7.4;
/** The two streets that reach the square under the wings, as x ranges, and the height of those passages. */
const STREETS = [[-62.4, -53.4], [54.4, 63.4]],
  PASS = 6.2;
/** Where a front crosses one of these streets, along the front. */
const crossing = (F, x) => STREETS.map(([a, b]) => [a - x, b - x].map((d) => d * F.along[0]).sort((p, q) => p - q)).find(([a, b]) => a > 0 && b < F.length);
const COURTS = [
  [-37.8, 47.8, -20.4, 60.4],
  [-38.3, 24.4, -20.2, 36.7],
  [-93.7, 71.7, -77.1, 79.5],
  [-39.6, 71.9, -21.1, 80.6],
  [-38.2, -52.8, -19.8, -40.6],
  [-38, -75.7, -19.3, -65.4],
  [-38.4, -29.9, -20.4, -17.8],
  [21.1, 47.1, 36.8, 60.2],
  [22.1, 25, 38.9, 37.5],
  [22.1, 72.5, 31.8, 80.1],
];
/** Tiled roofs between the courts: x0, z0, x1, z1. */
const ROOFS = [
  [-51, 13, -40, 80.4], [-18.8, 24, -8.2, 80.5], [-39.5, 11.8, -19.2, 23], [-39.5, 38, -19.2, 46.6], [-39.5, 61.6, -19.2, 70.8],
  [-98, 81, -38.8, 93.6], [-106.4, 62.5, -65, 70.4], [-106.4, 71.5, -95, 80], [-75.8, 71.5, -64.8, 80],
  [9.5, 24, 20, 80.5], [38.6, 38.6, 51.6, 80], [40, 13, 51.6, 37.4], [21.2, 13, 39, 23.6], [21.2, 38.8, 37.6, 46], [21.2, 61.4, 37.6, 71.4], [33, 82.5, 57, 94.8],
  [-50.6, -80, -39.6, -7], [-18.6, -84, -7.8, -16.5], [-38.6, -16.6, -19.4, -5.4], [-38.6, -39.6, -19.4, -31], [-38.6, -64.4, -19.4, -53.8], [-28, -88.5, -19.4, -76.8],
  [8.8, -80, 19.4, -17], [21.6, -15.2, 51.6, -5.4],
];

const vault = (n, k = 1) => roundArch(h * k, n).map(([x, y]) => [x, Y.spring + (y * Y.rise) / h]);
/** The same number of points round an opening and round the end of the vault. */
const mouth = (half, low, spring, rise, n) => [[-half, low], ...roundArch(half, n).map(([x, y]) => [x, spring + (y * rise) / half]), [half, low]];

/** One side of a gallery: shop arches, pilasters, windows, iron balcony, figures and oval windows. */
function gallery(out, F, detail) {
  const n = Math.max(1, Math.round(F.length / 4.2)),
    w = F.length / n;
  flat(out, 'stucco', F, 0, F.length, -1.2, Y.deck, 0, CREAM);
  for (const [y, Z, d, c] of [[6, 6.6, 0.3, PALE], [12.9, 13.4, 0.85, STONE], [17.4, 17.7, 0.25, PALE], [21.7, 22.4, 0.35, STONE], [22.4, 23.4, 0.9, PALE]])
    stud(out, 'trim', F, 0, F.length, y, Z, 0, d, c, { bottom: true, ends: false });
  flat(out, 'trim', F, 0, F.length, 13.4, 14.3, 0.8, IRON);
  for (const i of range(n)) {
    const u = (i + 0.5) * w;
    const shop = arch(u, 1.5, Y.floor, 4, 1.5, 4);
    if (detail < 3) flat(out, 'glass', F, u - 1.45, u + 1.45, Y.floor, 5, 0.1, DARK);
    else {
      pane(out, 'glass', F, shop, 0.08, DARK);
      reveal(out, 'trim', F, arch(u, 1.78, Y.floor, 4, 1.78, 4), shop, 0.16, 0.16, STONE);
      flat(out, 'trim', F, u - 1.5, u + 1.5, 3.5, 4.1, 0.14, i % 3 ? WINDOW : GOLD);
      flat(out, 'glass', F, u - 1.2, u + 1.2, Y.floor + 0.4, 3.3, 0.12, i % 2 ? PORPHYRY : GOLD);
    }
    for (const [y, Z, half] of [[7.7, 11.6, 0.8], [14.6, 16.8, 0.75], [18.7, 20.6, 0.62]]) {
      if (detail > 2) flat(out, 'trim', F, u - half - 0.45, u + half + 0.45, y - 0.35, Z + 0.45, 0.06, PALE);
      flat(out, 'glass', F, u - half, u + half, y, Z, 0.14, WINDOW);
      if (detail > 2 && y < 18) flat(out, 'glass', F, u - 0.04, u + 0.04, y, Z, 0.19, PALE);
    }
    if (detail > 2) {
      stud(out, 'trim', F, u - 1.35, u + 1.35, 11.95, 12.25, 0, 0.45, STONE, { bottom: true });
      pane(out, 'trim', F, ring(u, 19.65, 1.5, 1.45, 8), 0.04, STONE);
    }
    const p = i * w;
    if (detail > 2) {
      pilaster(out, F, p + 0.42, 0.4, Y.floor, 12.9, 0.3, 2, { color: STONE, tip: BROWN, cap: 1.1 });
      stud(out, 'trim', F, p + 0.12, p + 0.72, 14.3, 19, 0, 0.3, STONE);
      pane(out, 'trim', F, [[p + 0.1, 19], [p + 0.05, 20.6], [p + 0.25, 21.7], [p + 0.6, 21.7], [p + 0.8, 20.6], [p + 0.74, 19]], 0.4, PALE);
    } else flat(out, 'trim', F, p, p + 0.8, Y.floor, 21.7, 0.12, STONE);
  }
}

/** One arm in its own frame: the middle at the origin, running out along +Z to `end`. `gate` is the opening at its end. */
function arm(out, end, gate, deep, detail) {
  const n = pick(detail, 4, 6, 8, 12),
    V = vault(n);
  if (detail < 2) for (const [a, b] of [[[-h, end], [-h, R]], [[h, R], [h, end]]]) flat(out, 'stucco', wallFace(a, b), 0, end - R, Y.spring - 0.1, Y.deck, 0, CREAM);
  ridge(out, 'glass', V, R - 0.4, end, GLASS, { endSlot: 'stucco', endColor: STREET, back: false });
  if (detail) pierced(out, 'stucco', facade([0, R + 0.45], [1, 0]), -h, h, Y.spring, 29.95, [[-h, Y.spring], ...V, [h, Y.spring]], 0, STREET);
  // The raised ventilator along the crown.
  const vent = [[-1.9, 30.7], [-1.9, 31.3], [0, 32.1], [1.9, 31.3], [1.9, 30.7]];
  ridge(out, 'trim', vent, R + 1, end - 1, METAL, {});
  if (detail) face(out, 'trim', [[-1.9, 30.7, R + 1], [1.9, 30.7, R + 1], [1.9, 30.7, end - 1], [-1.9, 30.7, end - 1]], DOWN, IRON);
  for (const s of [-1, 1]) face(out, 'trim', [[s * 1.2, 28.8, R], [s * 1.2, 30.75, R], [s * 1.2, 30.75, end - 1], [s * 1.2, 28.8, end - 1]], [s, 0, 0], IRON);
  if (detail > 1) {
    const step = detail > 2 ? 2.4 : 8;
    const m = Math.floor((end - R - 1) / step);
    const bow = vault(detail > 2 ? 12 : 6, 1.012).map(([x, y]) => [x, y + 0.04]);
    for (const i of range(m)) ridge(out, 'trim', bow, R + 0.6 + i * step, R + 0.72 + i * step + (detail > 2 ? 0 : 0.2), BAR, { front: false, back: false });
    if (detail > 2)
      for (const a of [0.42, 0.68, 0.94, 1.2])
        for (const s of [-1, 1]) {
          const at = (t) => [s * h * 1.01 * Math.cos(t), Y.spring + Y.rise * 1.01 * Math.sin(t)];
          const [p, q] = [at(a), at(a + 0.02)];
          face(out, 'trim', [[...p, R], [...q, R], [...q, end], [...p, end]], [s, 1, 0], BAR);
        }
  }
  const G = facade([0, end], [-1, 0]);
  const hole = mouth(gate.half, detail > 1 ? Y.floor : -1.2, gate.spring, gate.rise, n);
  if (detail < 2) return hole;
  // Inside: glass from below with its iron arches, the two fronts, the floor and the end wall.
  ridge(out, 'lining', V.slice().reverse().map(([x, y]) => [x * 0.996, y - 0.05]), R, end, PANE, { front: false, back: false });
  const bays = Math.round((end - R) / 4.2);
  const under = vault(detail > 2 ? 8 : 6, 0.965).reverse().map(([x, y]) => [x, y - 0.12]);
  for (const i of range(detail > 2 ? bays : Math.round(bays / 2))) {
    const z = R + ((i + 0.5) * (end - R)) / (detail > 2 ? bays : Math.round(bays / 2));
    ridge(out, 'lining', under, z - 0.12, z + 0.12, IRON, { front: false, back: false });
  }
  gallery(out, wallFace([-h, end], [-h, R]), detail);
  gallery(out, wallFace([h, R], [h, end]), detail);
  reveal(out, 'lining', G, mouth(h, Y.floor, Y.spring, Y.rise, n), hole, 0, 0, CREAM);
  if (detail > 2) reveal(out, 'trim', G, mouth(gate.half + 0.7, Y.floor, gate.spring, gate.rise + 0.7, n), hole, 0.15, 0.15, PALE);
  reveal(out, 'stucco', G, hole, hole, 0, -deep, STONE);
  const floor = (x0, x1, z0, z1, y, color) => face(out, 'trim', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], UP, color);
  floor(-h, h, R, end, Y.floor, FLOOR);
  floor(-gate.half, gate.half, end, end + deep, Y.floor, FLOOR);
  if (detail < 3) return hole;
  for (const s of [-1, 1]) {
    floor(s * 5.6 - 0.25, s * 5.6 + 0.25, R, end, 0.38, BAND);
    floor(s * 2.7 - 0.12, s * 2.7 + 0.12, R, end, 0.38, RUST);
  }
  for (const i of range(Math.round(bays / 2))) {
    const z = R + ((i + 0.5) * (end - R)) / Math.round(bays / 2);
    floor(-5.35, 5.35, z - 3.9, z - 3.55, 0.37, BAND);
    face(out, 'trim', [[0, 0.38, z - 2.4], [1.9, 0.38, z], [0, 0.38, z + 2.4], [-1.9, 0.38, z]], UP, i % 2 ? WHITE : RUST);
    face(out, 'trim', [[0, 0.43, z - 1.5], [1.1, 0.43, z], [0, 0.43, z + 1.5], [-1.1, 0.43, z]], UP, BAND);
  }
  return hole;
}

/** The octagon under the dome, with its painted lunettes, and the dome itself. */
function dome(out, detail) {
  const n = pick(detail, 12, 16, 20, 48);
  // Iron drum with its lattice.
  const drum = offset(OCTAGON, 0.5);
  sweep(out, 'trim', drum, [[0, Y.deck - 0.4], [0, Y.ring - 0.7], [0.5, Y.ring - 0.5], [0.5, Y.ring]], METAL);
  cap(out, 'trim', offset(OCTAGON, 1), Y.ring, LEDGE, { holes: detail > 1 ? [range(24).map((i) => [C[0] + 17.6 * Math.cos((i * Math.PI) / 12), C[1] + 17.6 * Math.sin((i * Math.PI) / 12)])] : [] });
  if (detail > 1)
    for (const i of range(12)) {
      const F = wallFace(drum[i], drum[(i + 1) % 12]);
      for (const k of range(Math.round(F.length / 2.7))) {
        const u = ((k + 0.5) * F.length) / Math.round(F.length / 2.7);
        if (detail > 2) hoop(out, 'trim', F, u, 28.6, 0.95, 0.8, 0.14, 0.08, 8, BAR, 0.08);
        else flat(out, 'trim', F, u - 0.5, u + 0.5, 27.6, 29.4, 0.1, IRON);
      }
    }
  const tiers = [
    [[18.5, 30.5], [17.4, 33.4], [15.5, 36.2]],
    [[15.1, 36.3], [13.3, 38.2], [10.9, 39.8]],
    [[10.6, 39.9], [8.2, 41.1], [5.5, 42]],
  ];
  const turn = (slot, profile, sides, color, o = {}) => lathe(out, slot, C, profile.map(([r, y]) => [y, r, r]), sides, color, { capTop: false, ...o });
  tiers.forEach((tier, i) => {
    turn('glass', tier, n, GLASS);
    const [r, y] = tier.at(-1);
    turn('trim', [[r, y], [r + 0.55, y - 0.1], [r + 0.55, y + 0.12], [i < 2 ? tiers[i + 1][0][0] : 5, y + 0.12]], n, LEDGE);
  });
  turn('trim', [[5.1, 42], [5.1, 44.4]], pick(detail, 6, 8, 16, 24), detail > 1 ? DARK : IRON);
  turn('trim', [[5.7, 42.1], [5.7, 42.9]], pick(detail, 6, 8, 16, 24), METAL);
  turn('trim', [[5.1, 44.1], [6.7, 44.1], [6.7, 44.35]], pick(detail, 6, 8, 16, 32), IRON);
  turn('glass', [[6.7, 44.35], [3.4, 45.6], [0.4, 46.9]], pick(detail, 6, 8, 16, 32), GLASS, { capTop: true });
  turn('trim', [[0.35, 46.8], [0.2, 48], [0.08, 53]], pick(detail, 3, 4, 5, 6), IRON, { capTop: true });
  if (detail < 2) return;
  // Glazing bars and the sixteen ribs.
  const bars = detail > 2 ? 96 : 16;
  const line = (profile, a, half, lift, color) => {
    for (let k = 0; k + 1 < profile.length; k++) {
      const at = ([r, y], s) => [C[0] + (r + lift) * Math.cos(a) - s * half * Math.sin(a), y + lift * 0.6, C[1] + (r + lift) * Math.sin(a) + s * half * Math.cos(a)];
      face(out, 'trim', [at(profile[k], -1), at(profile[k], 1), at(profile[k + 1], 1), at(profile[k + 1], -1)], [Math.cos(a), 0.6, Math.sin(a)], color);
    }
  };
  for (const i of range(bars)) {
    const a = ((i + 0.5) * 2 * Math.PI) / bars,
      rib = i % (bars / 16) === 0;
    tiers.forEach((tier, k) => {
      if (rib || k < 2 || i % 2) line(tier, a, rib ? 0.16 : 0.05, rib ? 0.14 : 0.08, rib ? IRON : BAR);
    });
    if (rib) line([[6.7, 44.35], [0.5, 46.85]], a, 0.08, 0.1, IRON);
    if (rib && detail > 2) beam(out, 'trim', [C[0] + 5.6 * Math.cos(a), 42.2, C[1] + 5.6 * Math.sin(a)], [C[0] + 6.4 * Math.cos(a), 44.15, C[1] + 6.4 * Math.sin(a)], 0.14, 0.14, IRON);
  }
  if (detail > 2)
    for (const tier of tiers)
      for (const [k, t] of [[0, 0.5], [1, 0], [1, 0.5]]) {
        const [[r, y], [r1, y1]] = [tier[k], tier[k + 1]];
        const at = (s) => [r + (r1 - r) * s + 0.09, y + (y1 - y) * s + 0.05];
        turn('trim', [at(t), at(t + 0.025)], n, BAR);
      }
  // From below: pale glass, dark ribs and rings, the soffit round them, the walls of the octagon.
  tiers.forEach((tier, i) => {
    const low = tier.map(([r, y], k) => [r - 0.15, i + k ? y - 0.1 : 30.2]);
    turn('lining', low.slice().reverse(), n, PANE);
    if (i < 2) turn('lining', [[tiers[i + 1][0][0] - 0.15, tiers[i + 1][0][1] - 0.1], low.at(-1)], n, IRON);
  });
  turn('lining', [[0.01, 41.95], [5.6, 41.88]], 16, IRON);
  for (const i of range(16)) {
    const a = ((i + 0.5) * 2 * Math.PI) / 16;
    for (const tier of tiers)
      for (let k = 0; k + 1 < tier.length; k++) {
        const at = ([r, y], s) => [C[0] + (r - 0.4) * Math.cos(a) - s * 0.16 * Math.sin(a), y - 0.25, C[1] + (r - 0.4) * Math.sin(a) + s * 0.16 * Math.cos(a)];
        face(out, 'lining', [at(tier[k], -1), at(tier[k], 1), at(tier[k + 1], 1), at(tier[k + 1], -1)], [-Math.cos(a), -0.6, -Math.sin(a)], IRON);
      }
  }
  cap(out, 'lining', OCTAGON, 30.3, PALE, { down: true, holes: [range(24).map((i) => [C[0] + 17.9 * Math.cos((i * Math.PI) / 12), C[1] + 17.9 * Math.sin((i * Math.PI) / 12)])] });
  for (const i of range(12)) {
    const F = wallFace(OCTAGON[(i + 1) % 12], OCTAGON[i]);
    if ([2, 5, 8, 11].includes(i)) {
      const c = F.length / 2;
      const V = vault(pick(detail, 4, 6, 8, 12)).map(([x, y]) => [x + c, y]);
      pierced(out, 'lining', F, 0, F.length, Y.spring, 30.3, [[c - h, Y.spring], ...V, [c + h, Y.spring]], 0, PALE);
      continue;
    }
    gallery(out, F, detail);
    flat(out, 'lining', F, 0, F.length, Y.deck, 30.3, 0, PALE);
    const west = i % 3 === 0;
    pane(out, 'lining', F, west ? [[0, 23.5], [0.6, 26.4], [3.6, 28.9], [F.length, 29.8], [F.length, 23.5]].map(([u, y]) => [u, y]) : [[0, 23.5], [0, 29.8], [F.length - 3.6, 28.9], [F.length - 0.6, 26.4], [F.length, 23.5]], 0.1, rgb('a9b0a4'));
  }
  // The floor and its rings of mosaic.
  cap(out, 'trim', OCTAGON, Y.floor, FLOOR);
  if (detail < 3) return;
  const disc = (r0, r1, y, color, m = 32) => {
    for (const i of range(m)) {
      const p = (r, k) => [C[0] + r * Math.cos((k * 2 * Math.PI) / m), y, C[1] + r * Math.sin((k * 2 * Math.PI) / m)];
      face(out, 'trim', r0 ? [p(r0, i), p(r1, i), p(r1, i + 1), p(r0, i + 1)] : [[C[0], y, C[1]], p(r1, i), p(r1, i + 1)], UP, color);
    }
  };
  disc(0, 2.2, 0.4, RUST, 16);
  disc(2.2, 3, 0.4, WHITE);
  disc(5.6, 6.2, 0.38, BAND);
  disc(9.2, 9.6, 0.38, RUST);
  disc(14.4, 15, 0.38, BAND);
  for (const k of range(4)) {
    const a = Math.PI / 4 + (k * Math.PI) / 2,
      [x, z] = [C[0] + 11.9 * Math.cos(a), C[1] + 11.9 * Math.sin(a)];
    const spot = (r, y, color) => fan(out, 'trim', range(12).map((i) => [x + r * Math.sin((i * Math.PI) / 6), y, z + r * Math.cos((i * Math.PI) / 6)]), color);
    spot(2, 0.38, WHITE);
    spot(1.4, 0.43, PATINA);
  }
}

/** The heavy cornice of the outer fronts: brackets, a broad slab and its green metal edge. */
function eaves(out, F, y, d, detail) {
  stud(out, 'trim', F, 0, F.length, y - 1.7, y - 1.3, 0, 0.35, PALE, { bottom: true });
  if (detail > 1) brackets(out, F, y - 0.7, 0.6, 0, d * 0.8, detail > 2 ? 1.1 : 3.6, detail > 2 ? 0.45 : 0.8, STONE);
  stud(out, 'trim', F, -d, F.length + d, y - 0.7, y - 0.15, 0, d, STONE, { bottom: true });
  stud(out, 'trim', F, -d, F.length + d, y - 0.15, y + 0.05, 0, d + 0.12, PATINA, { bottom: true });
}

/** The arcaded wings on the square: end pavilions with twin windows and `n` bays of pink stone between. */
function piazza(out, F, detail, x) {
  const L = F.length,
    e = 7.6,
    n = Math.round((L - 2 * e) / 4.35),
    w = (L - 2 * e) / n,
    P = F.P;
  const top = Y.wall;
  if (detail < 2) flat(out, 'stucco', F, 0, L, -1.2, 9, 0, SHADOW);
  flat(out, 'stucco', F, e, L - e, 9, top, 0, PINK);
  for (const a of [0, L - e]) flat(out, 'stone', F, a, a + e, 9, top, 0, CREAM);
  const bays = [e / 2, ...range(n).map((i) => e + (i + 0.5) * w), L - e / 2];
  const edges = [0, ...range(n + 1).map((i) => e + i * w), L];
  bays.forEach((u, i) => {
    const end = i === 0 || i === bays.length - 1;
    const half = end ? 1.75 : 1.68;
    const hole = arch(u, half, 0, 5.4, half, pick(detail, 1, 2, 3, 6));
    const blind = !(end || i % 5 === 3);
    if (detail < 2) pane(out, 'glass', F, hole, 0.12, blind ? BLIND : DARK);
    else {
      pierced(out, 'stone', F, edges[i], edges[i + 1], 0, 9, hole, 0, CREAM);
      reveal(out, 'stone', F, hole, hole, 0, -0.9, STONE);
      if (detail > 2) reveal(out, 'trim', F, arch(u, half + 0.35, 5.4, 5.4, half + 0.35, 6), arch(u, half, 5.4, 5.4, half, 6), 0.1, 0.1, PALE);
      if (blind) pane(out, 'trim', F, arch(u, half - 0.02, 3.2, 5.4, half, pick(detail, 1, 2, 3, 6)), -0.5, BLIND);
    }
    if (end) {
      win(out, F, u, 11.2, 2.7, 5, detail, { head: 'round', color: PALE, glass: WINDOW, bar: SHADOW, frame: 0.5, bars: [1, 1], sill: false });
      for (const s of [-1, 1]) {
        win(out, F, u + s * 1.05, 18.6, 1.5, 3.9, detail, { head: 'round', color: PALE, glass: WINDOW, bar: SHADOW, frame: 0.25, bars: [1, 1], sill: false });
        oculus(out, F, u + s * 1.05, 24.4, 0.62, 0.62, detail > 2 ? 3 : 1, { color: PALE, glass: WINDOW });
        if (detail > 1) pilaster(out, F, u + s * 3.35, 0.36, 10.6, 25.6, 0.22, 2, { color: PALE, tip: STONE });
      }
      if (detail > 1) stud(out, 'trim', F, u - 3.8, u + 3.8, 17.4, 17.8, 0, 0.35, PALE, { bottom: true });
      return;
    }
    win(out, F, u, 11, 1.5, 4, detail, { head: 'round', hood: 'gable', color: BROWN, glass: WINDOW, bar: SHADOW, frame: 0.42, bars: [1, 1], sill: false });
    win(out, F, u, 18, 1.5, 3, detail, { hood: 'slab', color: BROWN, glass: WINDOW, bar: SHADOW, frame: 0.38, bars: [1, 1], sill: false });
    if (detail > 1) {
      stud(out, 'trim', F, u - 1.35, u + 1.35, 16.9, 17.8, 0, 0.7, BROWN, { bottom: true });
      flat(out, 'glass', F, u - 0.55, u + 0.55, 23.7, 25.2, 0.16, WINDOW);
      if (detail > 2) {
        flat(out, 'trim', F, u - 0.8, u + 0.8, 23.4, 25.5, 0.13, PALE);
        hoop(out, 'trim', F, u + w / 2, 24.45, 0.45, 0.45, 0.35, 0.22, 10, BROWN, 0.12);
      }
    }
  });
  if (detail > 1) {
    // Behind the arches: the back wall with its shops, floor and ceiling of the portico.
    const p = (u, y, d) => P(u, y, d);
    const [g0, g1] = crossing(F, x);
    flat(out, 'stucco', F, 0, g0, 0, 9, -PORTICO, STREET);
    flat(out, 'stucco', F, g1, L, 0, 9, -PORTICO, STREET);
    flat(out, 'stucco', F, g0, g1, PASS, 9, -PORTICO, STREET);
    for (const u of bays) if (u + 1.7 < g0 || u - 1.7 > g1) flat(out, 'glass', F, u - 1.5, u + 1.5, 0.35, 4.6, 0.1 - PORTICO, DARK);
    face(out, 'trim', [p(0, Y.floor, -PORTICO), p(L, Y.floor, -PORTICO), p(L, Y.floor, 0), p(0, Y.floor, 0)], UP, FLOOR);
    face(out, 'stucco', [p(0, 8.2, -PORTICO), p(L, 8.2, -PORTICO), p(L, 8.2, 0), p(0, 8.2, 0)], DOWN, CREAM);
    // Closed at the far end; at the near end the walk goes on into the link, past the step between the two fronts.
    for (const u of [0, L]) {
      const deep = (u === 0) === x < 0 ? PORTICO : x < 0 ? 0.7 : 1.5;
      face(out, 'stucco', [p(u, 0, -deep), p(u, 0, 0), p(u, 8.2, 0), p(u, 8.2, -deep)], [(u ? -1 : 1) * F.along[0], 0, (u ? -1 : 1) * F.along[1]], STREET);
    }
    // The street passage behind it, from the portico to the wing's back.
    const w0 = PORTICO,
      w1 = F.P(0, 0, 0)[2] - 81.2;
    for (const [u, k] of [[g0, 1], [g1, -1]]) face(out, 'stucco', [p(u, 0, -w1), p(u, 0, -w0), p(u, PASS, -w0), p(u, PASS, -w1)], [k * F.along[0], 0, k * F.along[1]], STREET);
    face(out, 'stucco', [p(g0, PASS, -w1), p(g1, PASS, -w1), p(g1, PASS, -w0), p(g0, PASS, -w0)], DOWN, CREAM);
    face(out, 'trim', [p(g0, Y.floor, -w1), p(g1, Y.floor, -w1), p(g1, Y.floor, -w0), p(g0, Y.floor, -w0)], UP, FLOOR);
    flat(out, 'stone', F, 0, L, -1.2, Y.floor, 0.02, SHADOW);
    for (const u of edges.slice(1, -1)) column(out, [p(u, 0, 0.12)[0], p(u, 0, 0.12)[2]], 0.46, 0, 5.4, 2, { color: PALE, tip: STONE, cap: 0.95, sides: detail > 2 ? 8 : 5 });
    flat(out, 'trim', F, e, L - e, 23, 25.8, 0.08, STONE);
    const rail = [p(e - 0.2, 0, 1.1), p(L - e + 0.2, 0, 1.1)].map((q) => [q[0], q[2]]);
    stud(out, 'trim', F, e - 0.2, L - e + 0.2, 9, 9.6, 0, 1.1, STONE, { bottom: true });
    if (detail > 2) brackets(out, F, 9, 0.7, 0, 0.9, 1.45, 0.4, STONE);
    balustrade(out, rail, 9.6, 1.1, detail, { color: PALE, dark: SHADOW, thick: 0.25 });
    for (const a of [e / 2, L - e / 2]) {
      stud(out, 'trim', F, a - 1.9, a + 1.9, 9, 9.6, 0, 1.1, STONE, { bottom: true });
      stud(out, 'trim', F, a - 1.9, a + 1.9, 9.6, 10.7, 0, 1.1, PALE);
    }
  } else stud(out, 'trim', F, 0, L, 9, 10.6, 0, 1, PALE, { bottom: true });
  eaves(out, F, top, 1.7, detail);
  attic(out, F, detail, [[0, e, 32.3, 6], [e, L - e, 31.2, 0.8], [L - e, L, 32.3, 6]]);
}

/** Solid parapet pieces on top of a front: from, to, height, depth. */
function attic(out, F, detail, parts) {
  const P = F.P;
  for (const [a, b, top, deep] of parts) {
    const d = -0.15;
    stud(out, 'stone', F, a, b, Y.deck, top, -deep, d, CREAM);
    face(out, 'stone', [P(a, Y.deck, -deep), P(b, Y.deck, -deep), P(b, top, -deep), P(a, top, -deep)], out3(F, -1), CREAM);
    if (detail > 1) {
      stud(out, 'trim', F, a - 0.15, b + 0.15, top - 0.4, top, d, d + 0.2, PALE, { bottom: true });
      const n = Math.max(1, Math.round((b - a) / 4.35));
      for (const i of range(n)) {
        const u = a + ((i + 0.5) * (b - a)) / n;
        if (detail > 2) hoop(out, 'trim', F, u, (Y.wall + top) / 2, 0.22, 0.22, 0.2, d + 0.12, 8, SHADOW, d);
        else flat(out, 'trim', F, u - 0.35, u + 0.35, 29.2, 30, d + 0.12, SHADOW);
      }
    }
  }
}

/** An ordinary side front: shop arches below, four rows of windows over them. */
function street(out, F, detail, shops = true, gate = undefined) {
  const n = Math.max(1, Math.round(F.length / 4.4)),
    w = F.length / n;
  if (gate && detail > 1) {
    flat(out, 'stone', F, 0, gate[0], -1.2, 7, 0, STONE);
    flat(out, 'stone', F, gate[1], F.length, -1.2, 7, 0, STONE);
    flat(out, 'stone', F, ...gate, -1.2, Y.floor, 0, STONE);
    flat(out, 'stone', F, ...gate, PASS, 7, 0, STONE);
  } else {
    flat(out, 'stone', F, 0, F.length, -1.2, 7, 0, STONE);
    if (gate) flat(out, 'glass', F, ...gate, 0, PASS, 0.12, DARK);
  }
  flat(out, 'stucco', F, 0, F.length, 7, Y.wall, 0, STREET);
  stud(out, 'trim', F, 0, F.length, 27.2, Y.wall, 0, 0.9, STONE, { bottom: true });
  if (detail < 2) {
    for (const [y, Z] of [[1, 5], [9, 12], [14.4, 17], [19.4, 21.8]]) {
      const m = Math.max(1, Math.round(n / 2));
      if (F.length > 14) for (const i of range(m)) flat(out, 'glass', F, ((i + 0.22) * F.length) / m, ((i + 0.78) * F.length) / m, y, Z, 0.12, WINDOW);
    }
    return;
  }
  for (const [y, Z, d] of [[6.8, 7.3, 0.3], [13.2, 13.5, 0.2], [23, 23.4, 0.25]]) stud(out, 'trim', F, 0, F.length, y, Z, 0, d, PALE, { bottom: true });
  for (const i of range(n)) {
    const u = (i + 0.5) * w;
    if (shops) {
      const hole = arch(u, 1.45, 0, 4, 1.45, detail > 2 ? 4 : 2);
      pane(out, 'glass', F, hole, 0.06, DARK);
    } else if (!gate) flat(out, 'glass', F, u - 0.9, u + 0.9, 1.6, 4.4, 0.12, DARK);
    for (const [y, Z, half] of [[8.8, 12, 0.72], [14.5, 17.3, 0.7], [19.2, 21.6, 0.65], [24.2, 25.8, 0.6]].slice(0, detail > 2 ? 4 : 3)) {
      if (detail > 2) flat(out, 'trim', F, u - half - 0.28, u + half + 0.28, y - 0.3, Z + 0.28, 0.06, PALE);
      flat(out, 'glass', F, u - half, u + half, y, Z, 0.12, WINDOW);
      if (detail > 2 && y < 10) stud(out, 'trim', F, u - half - 0.45, u + half + 0.45, Z + 0.28, Z + 0.55, 0, 0.4, PALE, { bottom: true });
    }
  }
}

/** Side gate of a cross arm: a tall arch between pilasters, in the arm's own frame. */
function portal(out, z, hole, detail) {
  const F = facade([0, z], [1, 0]);
  if (detail < 2) {
    flat(out, 'stone', F, -9, 9, -1.2, Y.wall, 0, CREAM);
    pane(out, 'glass', F, hole, 0.15, DARK);
  } else pierced(out, 'stone', F, -9, 9, -1.2, Y.wall, [[hole[0][0], Y.floor], ...hole.slice(1, -1), [hole.at(-1)[0], Y.floor]], 0, CREAM);
  stud(out, 'trim', F, -9, 9, 27.2, Y.wall, 0, 0.9, STONE, { bottom: true });
  for (const s of [-1, 1]) {
    if (detail) pilaster(out, F, s * 7.7, 0.7, 0, 23, 0.35, Math.min(detail, 2), { color: PALE, tip: STONE });
    if (detail > 1) stud(out, 'trim', F, s * 7.7 - 1.1, s * 7.7 + 1.1, -1.2, 1.6, 0, 0.6, STONE);
  }
  stud(out, 'trim', F, -9, 9, 23, 24, 0, 0.6, PALE, { bottom: true });
  if (detail < 2) return;
  const g = hole.at(-1)[0];
  const ringOut = mouth(g + 0.75, Y.floor, 13.2, g + 0.75, hole.length - 3);
  reveal(out, 'trim', F, ringOut, hole, 0.2, 0.2, PALE);
  reveal(out, 'trim', F, ringOut, ringOut, 0, 0.2, PALE);
  for (const s of [-1, 1]) oculus(out, F, s * 5.6, 20.4, 0.8, 0.8, detail > 2 ? 3 : 1, { color: PALE, glass: SHADOW });
  for (const k of range(5)) flat(out, 'glass', F, k * 3 - 6.7, k * 3 - 5.3, 24.7, 26.4, 0.1, WINDOW);
}

/** The front on Piazza della Scala with its great arch and the half-domed vestibule behind it. */
function scala(out, F, detail) {
  const L = F.length,
    m = L / 2,
    half = 5.7,
    spring = 17.3,
    n = pick(detail, 4, 6, 8, 12);
  const hole = arch(m, half, 0, spring, half, n / 2);
  if (detail < 2) {
    flat(out, 'stone', F, 0, L, -1.2, Y.wall, 0, CREAM);
    pane(out, 'glass', F, hole, 0.15, rgb('6d5f50'));
  } else pierced(out, 'stone', F, 0, L, 0, Y.wall, hole, 0, CREAM);
  if (detail > 1) {
    flat(out, 'stone', F, 0, m - half, -1.2, 0, 0, STONE);
    flat(out, 'stone', F, m + half, L, -1.2, 0, 0, STONE);
  }
  eaves(out, F, Y.wall, 1.4, detail);
  attic(out, F, detail, [[0, L, 30.4, 0.8]]);
  for (const s of [-1, 1]) {
    const u = m + s * 7.7;
    if (detail < 2) {
      flat(out, 'glass', F, u - 1, u + 1, 1, 5.6, 0.12, DARK);
      flat(out, 'glass', F, u - 0.9, u + 0.9, 18.6, 23.4, 0.12, GLASS);
      continue;
    }
    win(out, F, u, 0.3, 2.1, 5.6, detail, { head: 'round', color: PALE, glass: DARK, frame: 0.35, bars: [0, 1], sill: false });
    win(out, F, u, 8.2, 1.5, 3.6, detail, { hood: 'slab', color: PALE, glass: WINDOW, bar: SHADOW, frame: 0.3, bars: [1, 1] });
    win(out, F, u, 18.4, 1.9, 5, detail, { head: 'round', color: PALE, glass: GLASS, bar: PATINA, frame: 0.45, bars: [2, 4], sill: false });
    for (const v of [-1.62, 1.62]) {
      stud(out, 'trim', F, u + v - 0.42, u + v + 0.42, -1.2, 1.9, 0, 0.75, STONE);
      if (detail > 1) pilaster(out, F, u + v, 0.36, 1.9, 13.4, 0.35, 2, { color: PALE, tip: SHADOW, cap: 1.4 });
      pilaster(out, F, u + v, 0.32, 17.4, 24, 0.25, 2, { color: PALE, tip: STONE, cap: 0.7 });
    }
    stud(out, 'trim', F, u - 2.1, u + 2.1, 13.4, 15.9, 0, 0.6, CREAM, { bottom: true });
    if (detail > 2) flat(out, 'trim', F, u - 1.6, u + 1.6, 14.2, 15.2, 0.66, PORPHYRY);
    stud(out, 'trim', F, u - 2.15, u + 2.15, 15.9, 16.9, 0, 1.3, STONE, { bottom: true });
    const [x, , z] = F.P(m + s * (half + 0.1), 0, 0.55);
    column(out, [x, z], 0.5, 1.9, 13.4, 2, { color: SHADOW, tip: rgb('8b8272'), cap: 1.5, sides: detail > 2 ? 12 : 7 });
    stud(out, 'trim', F, m + s * (half + 0.1) - 0.7, m + s * (half + 0.1) + 0.7, -1.2, 1.9, 0, 1.2, STONE);
    if (detail > 2) oculus(out, F, m + s * 4.9, 22.6, 0.45, 0.45, detail, { color: PALE, glass: SHADOW });
  }
  if (detail < 2) return;
  const bow = arch(m, half, spring, spring, half, n / 2),
    wide = arch(m, half + 0.8, spring, spring, half + 0.8, n / 2);
  reveal(out, 'trim', F, wide, bow, 0.25, 0.25, PALE);
  reveal(out, 'trim', F, wide, wide, 0, 0.25, PALE);
  // The vestibule: warm walls, the arch into the gallery, a ribbed half dome.
  const [J1, J2] = [m - half, m + half].map((u) => [F.P(u, 0, 0)[0], F.P(u, 0, 0)[2]]);
  const back = C[1] - ARM.north - 0.8;
  const plan = [J1, [7.6, -93.6], [6.9, back], [-5.6, back], [-9.6, -98.2], J2];
  const mid = [-0.6, -96.6],
    WARM = rgb('d9b98f');
  for (const i of range(5)) {
    const [a, b] = [plan[i], plan[i + 1]];
    const G = wallFace(a, b);
    // The middle of the arch into the gallery; band and cornice stop at its frame.
    const c = G.length / 2 + (0.65 - (plan[2][0] + plan[3][0]) / 2) * G.along[0];
    const beside = (half) => (i === 2 ? [[0, c - half], [c + half, G.length]] : [[0, G.length]]);
    if (i === 2) {
      const gate = mouth(4.7, 0, 12.2, 4.7, 8).map(([u, y]) => [u + c, y]);
      pierced(out, 'stucco', G, 0, G.length, 0, spring, gate, 0, WARM);
      reveal(out, 'trim', G, mouth(5.2, 0, 12.2, 5.2, 8).map(([u, y]) => [u + c, y]), gate, 0.12, 0.12, PALE);
    } else {
      flat(out, 'stucco', G, 0, G.length, -1.2, spring, 0, WARM);
      const u = G.length / 2;
      if (i === 1 || i === 3) pane(out, 'glass', G, arch(u, Math.min(2.6, G.length * 0.36), Y.floor, 8, Math.min(2.6, G.length * 0.36), 4), 0.08, rgb('6b5846'));
    }
    for (const [u, v] of beside(4.85)) flat(out, 'lining', G, u, v, 14.2, 15.6, 0.1, PORPHYRY);
    for (const [u, v] of beside(3.55)) stud(out, 'lining', G, u, v, 16, spring, 0, 0.6, PALE, { bottom: true });
  }
  const top = [mid[0], 24.2, mid[1]];
  const rim = [...plan.map(([x, z]) => [x, spring, z]), ...hole.slice(1, -1).reverse().map(([u, y]) => F.P(u, y, 0)).slice(0)];
  for (const i of range(rim.length)) {
    const [a, b] = [rim[i], rim[(i + 1) % rim.length]];
    if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.02) face(out, 'lining', [a, b, top], DOWN, i % 2 ? WARM : rgb('cfa67e'));
  }
  cap(out, 'trim', [...plan], Y.floor, FLOOR);
  flat(out, 'trim', F, m - half, m + half, -1.2, Y.floor, 0, STONE);
}

/** The triumphal arch on Piazza del Duomo, drawn round x = 0. */
function triumph(out, detail) {
  const [B, W, mid] = [87, 16.8, 96.8];
  const open = { half: 6.2, spring: 19.5, rise: 6.4 };
  const n = pick(detail, 4, 6, 8, 12);
  const F = facade([0, mid], [1, 0]);
  const hole = mouth(open.half, detail > 1 ? Y.floor : -1.2, open.spring, open.rise, n);
  // Middle bay.
  pierced(out, 'stone', F, -7.5, 7.5, -1.2, 36, hole, 0, CREAM);
  const G = facade([0, B], [-1, 0]);
  if (detail < 2) {
    reveal(out, 'stone', F, hole, hole, 0, B - mid, STONE);
    pane(out, 'glass', F, hole, B - mid + 0.2, rgb('8c806c'));
    if (detail) face(out, 'trim', [[-6.2, 0, B], [6.2, 0, B], [6.2, 0, mid], [-6.2, 0, mid]], UP, FLOOR);
  } else {
    reveal(out, 'stone', F, hole.slice(1, -1), hole.slice(1, -1), 0, B - mid, STONE);
    face(out, 'trim', [[-6.2, Y.floor, B], [6.2, Y.floor, B], [6.2, Y.floor, mid], [-6.2, Y.floor, mid]], UP, FLOOR);
    flat(out, 'trim', F, -6.2, 6.2, -1.2, Y.floor, 0, STONE);
    for (const s of [-1, 1]) {
      const K = s < 0 ? wallFace([-6.2, mid], [-6.2, B]) : wallFace([6.2, B], [6.2, mid]);
      flat(out, 'trim', K, 0, K.length, 14.7, 19.2, 0.12, CREAM);
      if (detail > 2) relief(out, placedFace(K, 0.14), 0.4, K.length - 0.4, 16.2, 17.4, detail, { color: STONE, dark: SHADOW, light: PALE, step: 0.9 });
      stud(out, 'trim', K, 0, K.length, 18.6, 19.3, 0, 0.7, PALE, { bottom: true });
      const side = arch(K.length / 2, 2.2, Y.floor, 8, 2.2, 4);
      pierced(out, 'stone', K, 0, K.length, Y.floor, open.spring, side, 0, STONE);
      reveal(out, 'stone', K, side, side, 0, -0.6, STONE);
      for (const u of [1, K.length - 1]) stud(out, 'trim', K, u - 0.6, u + 0.6, Y.floor, 14.7, 0, 0.25, PALE);
    }
    // Coffers of its vault.
    if (detail > 2)
      for (const i of range(9))
        for (const k of range(5)) {
          const at = (t) => [6.12 * Math.cos(t), open.spring + 6.32 * Math.sin(t)];
          const a = 0.34 + (i * (Math.PI - 0.68)) / 9,
            [p, q] = [at(a + 0.05), at(a + 0.25)],
            z = B + 0.5 + k * 1.9;
          face(out, 'trim', [[...p, z], [...q, z], [...q, z + 1.5], [...p, z + 1.5]], [-Math.cos(a + 0.1), -Math.sin(a + 0.1), 0], rgb('b98f62'));
        }
    const wide = mouth(open.half + 1, open.spring, open.spring, open.rise + 1, n),
      bow = mouth(open.half, open.spring, open.spring, open.rise, n);
    reveal(out, 'trim', F, wide, bow, 0.3, 0.3, PALE);
    reveal(out, 'trim', F, wide, wide, 0, 0.3, PALE);
    for (const s of [-1, 1]) relief(out, F, s * 6.4 - 0.9, s * 6.4 + 0.9, 28, 30.4, detail, { color: STONE, dark: SHADOW, light: PALE, step: 0.6 });
    relief(out, F, -7.2, 7.2, 30.8, 32.6, detail, { color: STONE, dark: SHADOW, light: PALE });
    flat(out, 'trim', F, -7.2, 7.2, 33.4, 34.9, 0.12, PALE);
    // A VITTORIO EMANUELE II. I MILANESI, as strokes too small to read.
    if (detail > 2) for (const [a, k] of [[-5.6, 1], [-4.6, 8], [0, 8], [3.9, 2], [4.9, 1]].map(([a, k]) => [a, k])) for (const i of range(k)) flat(out, 'trim', F, a + i * 0.5, a + i * 0.5 + 0.28, 33.8, 34.45, 0.18, WINDOW);
  }
  // Back over the roofs.
  if (detail > 1) pierced(out, 'stone', G, -W, W, 23.4, 37.4, mouth(h, 23.4, 23.4, Y.rise, n), -0.06, CREAM);
  else quad4(out, 'stone', [W, 10, B], [-W, 10, B], [-W, 37.4, B], [W, 37.4, B], CREAM);
  both(out, (o) => pier(o, detail, { B, W, mid }));
  // Cornice, green metal roof edge, attic.
  const line = [[-W, B], [-W, 98.3], [-7.4, 98.3], [-7.4, mid], [7.4, mid], [7.4, 98.3], [W, 98.3], [W, B]];
  if (detail > 2)
    for (const i of range(7)) {
      const E = wallFace(line[i], line[i + 1]);
      if (E.length > 2) brackets(out, E, 36.1, 0.7, 0, 1.2, 1.05, 0.5, GOLD);
    }
  sweep(out, 'trim', line, [[0, 35.2], [0.45, 35.6], [0.5, 36.1], [1.9, 36.1], [1.9, 36.6], [2.05, 36.6, PATINA], [2.05, 36.8, PATINA], [-0.5, 37.6, METAL]], STONE);
  const top = [[-W + 0.4, B + 0.4], [-W + 0.4, 97.9], [-7.8, 97.9], [-7.8, mid - 0.4], [7.8, mid - 0.4], [7.8, 97.9], [W - 0.4, 97.9], [W - 0.4, B + 0.4]];
  sweep(out, 'stone', top, detail ? [[0, 37.2], [0, 39.9], [-0.7, 39.9], [-0.7, 38.2]] : [[0, 37.2], [0, 39.9]], CREAM);
  if (detail > 1) sweep(out, 'trim', top, [[0, 39.4], [0.25, 39.5], [0.25, 39.95], [0, 39.95]], PALE);
  cap(out, 'trim', detail ? offset(top, -0.7) : top, detail ? 38.2 : 39.9, DECK);
  if (detail > 1) block(out, 'glass', -2.4, 90.5, 2.2, 94, 38.2, 41, GLASS);
}

/** One flank of the arch: two storeys of columns round a small arch and a twin window. */
function pier(out, detail, { B, W, mid }) {
  const [x0, x1, z] = [7.4, W - 0.5, 97.4];
  const F = facade([0, z], [1, 0]),
    S = wallFace([x1, z], [x1, B]),
    I = wallFace([x0, mid], [x0, z]);
  const c = 12.1;
  if (detail < 2) {
    for (const [K, a, b] of [[F, x0, x1], [S, 0, S.length], [I, 0, I.length]]) flat(out, 'stone', K, a, b, -1.2, 36, 0, CREAM);
    pane(out, 'glass', F, arch(c, 2.4, 0, 8.6, 2.4, detail + 1), 0.12, DARK);
    pane(out, 'glass', F, arch(c, 2, 21.4, 26.4, 2, detail + 1), 0.12, WINDOW);
    if (detail) pane(out, 'glass', S, arch(S.length / 2, 2, 21.4, 26.4, 2, 2), 0.12, WINDOW);
    for (const y of [14.7, 19.2]) if (detail || y < 15) block(out, 'trim', x0 - 0.2, B, W, 98.6, y, y + (y < 15 ? 4.5 : 1.4), y < 15 ? CREAM : PALE, { bottom: true });
    if (detail) for (const x of [8.3, 15.9]) for (const [y, Z] of [[-1.2, 14.7], [20.6, 35.4]]) column(out, [x, 97.9], 0.6, y, Z, 1, { color: PALE });
    return;
  }
  const gate = arch(c, 2.43, Y.floor, 8.7, 2.43, detail > 2 ? 6 : 3);
  pierced(out, 'stone', F, x0, x1, -1.2, 14.7, gate, 0, CREAM);
  // The room inside the pier, where the walk along the square crosses the way in from the front.
  const room = { x0: 6.8, x1: x1 - 0.6, z0: 89.5, z1: 94.3, top: 11.7 },
    door = arch(z - 91.9, 2.2, Y.floor, 5.8, 2.2, 4);
  reveal(out, 'stone', F, gate, gate, 0, room.z1 - z, STONE);
  face(out, 'trim', [[c - 2.43, Y.floor, room.z1], [c + 2.43, Y.floor, room.z1], [c + 2.43, Y.floor, z], [c - 2.43, Y.floor, z]], UP, FLOOR);
  face(out, 'trim', [[6.2, Y.floor, room.z0], [x1 + 0.2, Y.floor, room.z0], [x1 + 0.2, Y.floor, room.z1], [6.2, Y.floor, room.z1]], UP, FLOOR);
  face(out, 'stucco', [[room.x0, room.top, room.z0], [room.x1, room.top, room.z0], [room.x1, room.top, room.z1], [room.x0, room.top, room.z1]], DOWN, CREAM);
  pierced(out, 'stucco', F, room.x0, room.x1, Y.floor, room.top, gate, room.z1 - z, STREET, true);
  flat(out, 'stucco', facade([room.x0, room.z0], [1, 0]), 0, room.x1 - room.x0, Y.floor, room.top, 0, STREET);
  const inner = wallFace([room.x0, room.z1], [room.x0, room.z0]),
    outer = wallFace([room.x1, room.z0], [room.x1, room.z1]);
  pierced(out, 'stucco', inner, 0, inner.length, Y.floor, room.top, arch(room.z1 - 91.9, 2.2, Y.floor, 8, 2.2, 4), 0, STREET);
  pierced(out, 'stucco', outer, 0, outer.length, Y.floor, room.top, arch(91.9 - room.z0, 2.2, Y.floor, 5.8, 2.2, 4), 0, STREET);
  flat(out, 'stone', F, x0, x1, 14.7, 36, 0, CREAM);
  flat(out, 'stone', I, 0, I.length, -1.2, 36, 0, CREAM);
  pierced(out, 'stone', S, 0, S.length, -1.2, 14.7, door, 0, CREAM);
  flat(out, 'stone', S, 0, S.length, 14.7, 36, 0, CREAM);
  reveal(out, 'stone', S, door, door, 0, -0.6, STONE);
  if (detail > 2) {
    reveal(out, 'trim', F, arch(c, 2.95, 8.7, 8.7, 2.95, 6), arch(c, 2.43, 8.7, 8.7, 2.43, 6), 0.2, 0.2, PALE);
    relief(out, F, c - 2.6, c + 2.6, 12.4, 14, detail, { color: STONE, dark: SHADOW, light: PALE });
  }
  // Lower entablature, wrapped round the pier and back along the passage, with the balustrade on it.
  const wrap = [[W - 0.1, B], [W - 0.1, 98.5], [x0 - 0.1, 98.5], [x0 - 0.1, mid]].reverse();
  sweep(out, 'trim', wrap, [[-0.9, 14.7], [0, 14.7], [0, 15.9], [0.12, 15.9], [0.12, 17.6], [0.5, 18], [0.9, 18.4], [0.9, 19.2], [-1.5, 19.2]], CREAM, { closed: false });
  face(out, 'trim', [[x0 - 0.1, 14.7, mid], [x0 - 1, 18.4, mid], [x0 - 1, 19.2, mid], [x0 + 1, 19.2, mid], [x0 + 1, 14.7, mid]], [0, 0, -1], CREAM);
  if (detail > 2)
    for (const i of range(2)) {
      const E = wallFace(wrap[i + 1], wrap[i + 2]);
      brackets(out, E, 18.1, 0.5, 0.1, 0.6, 0.8, 0.35, STONE);
      relief(out, placedFace(E, 0.14), 0.4, E.length - 0.4, 16.2, 17.2, detail, { color: STONE, dark: SHADOW, light: PALE, step: 0.8 });
    }
  balustrade(out, [[9.2, 98.4], [15, 98.4]], 19.2, 1.4, detail, { color: PALE, dark: SHADOW, thick: 0.4 });
  balustrade(out, [[W - 0.1, 96.4], [W - 0.1, B + 1.4]], 19.2, 1.4, detail, { color: PALE, dark: SHADOW, thick: 0.4 });
  for (const x of [8.3, 15.9]) {
    block(out, 'trim', x - 0.95, 97.2, x + 0.95, 98.6, -1.2, 2.9, STONE);
    column(out, [x, 97.9], 0.62, 2.9, 14.7, detail, { color: PALE, tip: STONE, cap: 1.5, sides: detail > 2 ? 12 : 6 });
    block(out, 'trim', x - 0.9, 97.2, x + 0.9, 98.5, 19.2, 21, PALE);
    column(out, [x, 97.9], 0.56, 21, 31.3, detail, { color: PALE, tip: STONE, cap: 1.4, sides: detail > 2 ? 12 : 6 });
  }
  // Twin windows under one arch with a wheel over them, in front and on the flank.
  for (const [K, u] of [[F, c], [S, S.length / 2]]) {
    const steps = detail > 2 ? 6 : 3;
    reveal(out, 'trim', K, arch(u, 2.75, 21, 26.6, 2.75, steps), arch(u, 2.35, 21, 26.6, 2.35, steps), 0.35, 0.35, PALE);
    if (detail > 2) reveal(out, 'trim', K, arch(u, 2.75, 21, 26.6, 2.75, steps), arch(u, 2.75, 21, 26.6, 2.75, steps), 0, 0.35, PALE);
    for (const s of [-1, 1]) {
      win(out, K, u + s * 1.12, 21.2, 1.5, 5.3, detail, { head: 'round', color: PALE, glass: WINDOW, bar: SHADOW, frame: 0.3, bars: [1, 2], sill: false });
      if (detail > 2) stud(out, 'trim', K, u + s * 2.05 - 0.14, u + s * 2.05 + 0.14, 21, 25.7, 0, 0.5, STONE);
    }
    oculus(out, K, u, 27.7, 0.62, 0.62, detail, { color: PALE, glass: SHADOW, rim: 0.3 });
    if (detail > 2) relief(out, K, u - 3.1, u + 3.1, 29.7, 30.8, detail, { color: STONE, dark: SHADOW, light: PALE, step: 0.7 });
  }
  // Upper entablature over the columns.
  const upper = [[W - 0.1, B], [W - 0.1, 98.4], [x0, 98.4], [x0, mid]].reverse();
  sweep(out, 'trim', upper, [[-1.1, 31.3], [0, 31.3], [0, 32.6], [0.12, 32.6], [0.12, 35.3]], CREAM, { closed: false });
  if (detail > 2)
    for (const i of range(2)) {
      const E = wallFace(upper[i + 1], upper[i + 2]);
      relief(out, placedFace(E, 0.14), 0.3, E.length - 0.3, 33, 34.6, detail, { color: STONE, dark: SHADOW, light: PALE, step: 0.6 });
    }
}
/** The same wall line, moved `d` meters out. */
const placedFace = (F, d) => ({ ...F, P: (u, y, e = 0) => F.P(u, y, e + d) });

/** The lower stretch between the arch and a wing: arcade with a terrace, arched windows set back behind it. */
function link(out, x0, x1, front, inner, detail) {
  const n = 3,
    w = (x1 - x0) / n;
  const F = facade([x0, front], [1, 0]),
    U = facade([x0, 87], [1, 0]),
    L = x1 - x0;
  const [a, b] = inner > 0 ? [Math.min(C[0] + h, x0), x1] : [x0, Math.max(C[0] - h, x1)];
  flat(out, 'stone', U, 0, L, 9.4, 24.6, 0, CREAM);
  cap(out, 'trim', rect(a, 81.9, b, 87), 24, DECK);
  // The outer side of the gallery's wall where it rises over this terrace, up to the foot of the glass.
  const side = inner > 0 ? 1 : -1,
    e = C[0] + side * h,
    foot = e - side * 0.95;
  face(out, 'stone', [[e, 23.9, 81.9], [e, 23.9, 87], [e, Y.deck, 87], [e, Y.deck, 81.9]], [side, 0, 0], CREAM);
  face(out, 'trim', [[e, Y.deck, 81.9], [foot, Y.deck, 81.9], [foot, Y.deck, 87], [e, Y.deck, 87]], UP, DECK);
  stud(out, 'trim', U, 0, L, 23, 24.8, -0.5, 0.35, PALE, { bottom: true });
  face(out, 'trim', [[x0, 24, 86.5], [x1, 24, 86.5], [x1, 24.8, 86.5], [x0, 24.8, 86.5]], [0, 0, -1], PALE);
  cap(out, 'trim', rect(x0, 86.9, x1, front), 9.6, DECK);
  stud(out, 'trim', F, 0, L, 8.8, 9.7, -0.6, 0.4, PALE, { bottom: true });
  if (detail < 2) {
    flat(out, 'stone', F, 0, L, -1.2, 9.6, 0, CREAM);
    for (const i of range(n)) {
      pane(out, 'glass', F, arch((i + 0.5) * w, w * 0.36, 0, 5.4, w * 0.36, 1 + detail), 0.12, BLIND);
      if (detail) for (const [y, Z] of [[11, 15.6], [17.8, 21.4]]) flat(out, 'glass', U, (i + 0.2) * w, (i + 0.8) * w, y, Z, 0.12, WINDOW);
    }
    return stud(out, 'trim', F, 0, L, 9.6, 10.8, -0.4, 0, PALE);
  }
  balustrade(out, [[x0, front], [x1, front]], 9.7, 1.1, detail, { color: PALE, dark: SHADOW, thick: 0.35 });
  const half = w / 2 - 0.55,
    deep = PORTICO - 0.4;
  for (const i of range(n)) {
    const u = (i + 0.5) * w,
      hole = arch(u, half, 0, 5.3, half, detail > 2 ? 6 : 3);
    pierced(out, 'stone', F, i * w, (i + 1) * w, 0, 9.6, hole, 0, CREAM);
    reveal(out, 'stone', F, hole, hole, 0, -0.9, STONE);
    pane(out, 'trim', F, arch(u, half - 0.02, 3, 5.3, half, detail > 2 ? 6 : 3), -0.5, inner < 0 ? BLIND : WHITE);
    if (i) column(out, [x0 + i * w, front + 0.1], 0.45, 0, 5.3, 2, { color: PALE, tip: STONE, cap: 0.95, sides: detail > 2 ? 8 : 5 });
    flat(out, 'glass', F, u - 1.5, u + 1.5, 0.35, 4.6, 0.1 - deep, DARK);
    win(out, U, u, 10.4, 2.6, 5.4, detail, { head: 'round', color: PALE, glass: WINDOW, bar: SHADOW, frame: 0.4, bars: [1, 1], sill: false });
    for (const s of [-1, 1]) win(out, U, u + s * w * 0.24, 17.8, 1.5, 4, detail, { head: 'round', color: PALE, glass: WINDOW, bar: SHADOW, frame: 0.24, bars: [1, 1], sill: false });
  }
  flat(out, 'stone', F, 0, L, -1.2, Y.floor, 0.02, SHADOW);
  flat(out, 'stucco', F, 0, L, 0, 9.4, -deep, STREET);
  face(out, 'trim', [[x0, Y.floor, front - deep], [x1, Y.floor, front - deep], [x1, Y.floor, front], [x0, Y.floor, front]], UP, FLOOR);
  face(out, 'stucco', [[x0, 8.6, front - deep], [x1, 8.6, front - deep], [x1, 8.6, front], [x0, 8.6, front]], DOWN, CREAM);
  stud(out, 'trim', U, 0, L, 16.6, 17, 0, 0.3, PALE, { bottom: true });
}

function build(out, detail) {
  const gate = { half: 5.1, spring: 13.2, rise: 5.1 };
  const arms = [
    [0, ARM.south, { half: 6.2, spring: 19.5, rise: 6.4 }, 0.1],
    [90, ARM.east, gate, 52.6 - C[0] - ARM.east],
    [180, ARM.north, { half: 4.7, spring: 12.2, rise: 4.7 }, 0.8],
    [270, ARM.west, gate, 51.8 + C[0] - ARM.west],
  ];
  for (const [turn, end, opening, deep] of arms) {
    const o = placed(out, { x: C[0], z: C[1], turn });
    const hole = arm(o, end, opening, deep, detail);
    if (turn % 180) portal(o, end + deep, hole, detail);
  }
  dome(out, detail);
  OUTER.forEach(([x, z, kind], i) => {
    const [X, Z] = OUTER[(i + 1) % OUTER.length];
    const F = wallFace([x, z], [X, Z]);
    if (kind === 'street') street(out, F, detail);
    if (kind === 'plain') street(out, F, Math.min(detail, F.length > 9 ? 3 : 1), false, z === 81.2 ? crossing(F, x) : undefined);
    if (kind === 'piazza') piazza(out, F, detail, x);
    if (kind === 'scala') scala(out, F, detail);
    if (kind === 'none')
      for (const [a, b] of [[x, C[0] - h], [C[0] + h, X]]) {
        const K = facade([a, z], [1, 0]);
        flat(out, 'stucco', K, 0, b - a, 23.4, Y.wall, 0, STREET);
        flat(out, 'trim', wallFace([b, z - 0.5], [a, z - 0.5]), 0, b - a, Y.deck, Y.wall, 0, STONE);
        face(out, 'trim', [[a, Y.wall, z - 0.5], [b, Y.wall, z - 0.5], [b, Y.wall, z], [a, Y.wall, z]], UP, STONE);
      }
    if (kind === 'side') {
      const [a, b] = x < 0 ? [0, PORTICO] : [F.length - PORTICO, F.length];
      for (const [y, top] of [[8.2, Y.deck], [Y.deck, Y.wall]]) flat(out, 'stone', F, 0, F.length, y, top, 0, CREAM);
      if (detail < 2) flat(out, 'stone', F, a, b, -1.2, 8.2, 0, CREAM);
      else {
        const [p, q] = x < 0 ? [0, 0.7] : [F.length - 1.5, F.length];
        flat(out, 'stone', F, p, q, -1.2, 8.2, 0, CREAM);
        flat(out, 'stone', F, a ? a : q, a ? p : b, -1.2, Y.floor, 0, CREAM);
      }
      flat(out, 'stone', F, a ? 0 : b, a || F.length, -1.2, 8.2, 0, CREAM);
      eaves(out, F, Y.wall, 1.7, detail);
      const u = x < 0 ? 3.8 : F.length - 3.8;
      if (detail)
        for (const s of [-1, 1]) {
          win(out, F, u + s * 1.05, 18.6, 1.5, 3.9, detail, { head: 'round', color: PALE, glass: WINDOW, bar: SHADOW, frame: 0.25, bars: [1, 1], sill: false });
          oculus(out, F, u + s * 1.05, 24.4, 0.62, 0.62, detail > 2 ? 3 : 1, { color: PALE, glass: WINDOW });
        }
      if (detail) win(out, F, u, 11.2, 2.7, 5, detail, { head: 'round', color: PALE, glass: WINDOW, bar: SHADOW, frame: 0.5, bars: [1, 1], sill: false });
    }
  });
  // Roof deck, courts, tiled ranges.
  const hall = [[C[0] + h, 82], ...OCTAGON.slice(6, 9), [C[0] + ARM.east, C[1] + h], [C[0] + ARM.east, C[1] - h], ...OCTAGON.slice(9, 12), [C[0] + h, C[1] - ARM.north], [C[0] - h, C[1] - ARM.north], ...OCTAGON.slice(0, 3), [C[0] - ARM.west, C[1] - h], [C[0] - ARM.west, C[1] + h], ...OCTAGON.slice(3, 6), [C[0] - h, 82]];
  const line = OUTER.map(([x, z]) => [x, z]);
  const at = line.findIndex(([x, z]) => x === -31 && z === 82);
  const plan = [...line.slice(0, at + 1), ...hall.slice().reverse(), ...line.slice(at + 1)];
  cap(out, 'trim', plan, Y.deck, DECK, { holes: COURTS.map((c) => rect(...c)) });
  const rim = offset(line, -0.5);
  for (const i of range(line.length)) {
    if (['none', 'piazza', 'scala'].includes(OUTER[i][2])) continue;
    const j = (i + 1) % line.length;
    face(out, 'trim', [[line[i][0], Y.wall, line[i][1]], [line[j][0], Y.wall, line[j][1]], [rim[j][0], Y.wall, rim[j][1]], [rim[i][0], Y.wall, rim[i][1]]], UP, STONE);
    const F = wallFace(rim[j], rim[i]);
    flat(out, 'trim', F, 0, F.length, Y.deck, Y.wall, 0, STONE);
  }
  for (const [x0, z0, x1, z1] of COURTS) {
    const r = rect(x0, z0, x1, z1);
    for (const i of range(4)) {
      const F = wallFace(r[(i + 1) % 4], r[i]);
      flat(out, 'stucco', F, 0, F.length, detail ? 0 : 10, Y.deck, 0, COURT);
      if (detail < 2) continue;
      const n = Math.round(F.length / 3.4);
      for (const k of range(n)) for (const y of detail > 2 ? [4, 8.6, 13.4, 18, 22.4] : [18]) flat(out, 'glass', F, ((k + 0.5) * F.length) / n - 0.65, ((k + 0.5) * F.length) / n + 0.65, y, y + 2.3, 0.1, WINDOW);
    }
    cap(out, 'trim', r, detail ? 0.3 : 10, BAND);
  }
  for (const [x0, z0, x1, z1] of ROOFS) hipRoof(out, 'tile', x0, z0, x1, z1, Y.deck, Y.deck + Math.min(3.3, Math.min(x1 - x0, z1 - z0) * 0.28), TILE, { over: 0, thick: 0 });
  if (detail > 1)
    for (const [x, z, a, b, top] of [[-45, 26, 5, 4, 30], [-13, 52, 4, 5, 30.6], [46, 52, 5, 6, 30.4], [15, 34, 3.4, 5, 30.6], [-45, -40, 5, 5, 30.4], [-13, -60, 4, 4, 30.8], [14, -44, 4, 6, 30.6], [-80, 87, 5, 3, 31]])
      block(out, 'stucco', x - a / 2, z - b / 2, x + a / 2, z + b / 2, Y.deck, top, COURT, { topSlot: 'trim', topColor: DECK });
  for (const [a, b, c, d] of [[C[0] - 16.8, 82, C[0] + 16.8, 98.4], [-31, 82, C[0] - 16.8, 94.3], [C[0] + 16.8, 82, 30.4, 94.7]]) face(out, 'trim', [[a, -1.2, b], [c, -1.2, b], [c, -1.2, d], [a, -1.2, d]], DOWN, DARK);
  link(out, -31, C[0] - 16.2, 94.3, -1, detail);
  link(out, C[0] + 16.2, 30.4, 94.7, 1, detail);
  triumph(placed(out, { x: C[0] }), detail);
  cap(out, 'trim', [...plan.slice(0, at + 1), ...plan.slice(at + 1)], -1.2, DARK, { down: true, holes: COURTS.map((c) => rect(...c)) });
}

function skyline(out) {
  const line = OUTER.map(([x, z]) => [x, z]);
  sweep(out, 'stucco', line, [[0, -1.2], [0, 8, STONE], [0, Y.wall, STREET]], STREET);
  cap(out, 'trim', line, Y.wall, DECK);
  for (const [x0, z0, x1, z1] of ROOFS) hipRoof(out, 'tile', x0, z0, x1, z1, Y.wall, Y.wall + 2.2, TILE, { over: 0, thick: 0 });
  const V = [[-h, 27.9], [-4.6, 30.2], [0, 32], [4.6, 30.2], [h, 27.9]];
  for (const [turn, end] of [[0, 83.75], [90, ARM.east], [180, ARM.north], [270, ARM.west]]) {
    const o = placed(out, { x: C[0], z: C[1], turn });
    ridge(o, 'glass', V, R - 0.5, end, GLASS, { endSlot: 'stucco', endColor: STREET, back: false });
    if (turn % 180) pane(o, 'glass', facade([0, end + 2.6], [1, 0]), mouth(5.1, 0, 13.2, 5.1, 4), 0.2, DARK);
  }
  const lay = (slot, profile, n, color, o) => lathe(out, slot, C, profile.map(([r, y]) => [y, r, r]), n, color, o);
  lay('glass', [[19.3, 27.9], [18.5, 30.5], [15.4, 36.3], [10.8, 39.9], [5.3, 42.2]], 12, GLASS);
  lay('trim', [[5, 42], [5, 44.3]], 6, IRON);
  lay('glass', [[5, 44.1], [6.7, 44.3], [0, 47]], 8, GLASS);
  lay('trim', [[0.25, 46.6], [0.1, 53]], 3, IRON);
  OUTER.forEach(([x, z, kind], i) => {
    const F = wallFace([x, z], OUTER[(i + 1) % OUTER.length]);
    if (kind === 'piazza') {
      for (const [y, Z, c] of [[0.5, 7, BLIND], [11, 15.4, WINDOW], [18, 21.4, WINDOW]]) for (const k of range(F.length > 50 ? 7 : 3)) flat(out, 'glass', F, ((k + 0.2) * F.length) / (F.length > 50 ? 7 : 3), ((k + 0.8) * F.length) / (F.length > 50 ? 7 : 3), y, Z, 0.3, c);
      stud(out, 'stone', F, 0, F.length, Y.wall - 0.1, 31.4, -2, 0.6, CREAM, { bottom: true });
      face(out, 'stone', [F.P(0, Y.wall, -2), F.P(F.length, Y.wall, -2), F.P(F.length, 31.4, -2), F.P(0, 31.4, -2)], out3(F, -1), CREAM);
    }
    if (kind === 'street' && F.length > 30) for (const [y, Z] of [[1, 5.5], [9, 12.4], [15, 18], [20.4, 23]]) flat(out, 'glass', F, 2, F.length - 2, y, Z, 0.3, rgb('8b877b'));
    if (kind === 'scala') pane(out, 'glass', F, arch(F.length / 2, 5.7, 0, 17.3, 5.7, 2), 0.3, DARK);
  });
  for (const [x0, x1, z] of [[-31, C[0] - 16.8, 94.3], [C[0] + 16.8, 30.4, 94.7]]) {
    block(out, 'stone', x0, 86.9, x1, z, -1.2, 10.4, CREAM);
    block(out, 'stone', x0, 81.9, x1, 87, -1.2, 24.6, CREAM);
    flat(out, 'glass', facade([x0, z], [1, 0]), 1, x1 - x0 - 1, 0.5, 7, 0.3, BLIND);
  }
  const o = placed(out, { x: C[0] });
  const W = 16.8,
    F = facade([0, 98.3], [1, 0]);
  block(o, 'stone', -W, 81.9, W, 98.3, -1.2, 39.9, CREAM);
  pane(o, 'glass', F, mouth(6.2, 0, 19.5, 6.4, 6), 0.3, rgb('6d6353'));
  sweep(o, 'trim', rect(-W, 81.9, W, 98.3), [[0, 35.4], [1.9, 36.2], [1.9, 36.8, PATINA], [0, 37.4, METAL]], STONE);
  sweep(o, 'trim', rect(-W, 81.9, W, 98.3), [[0, 14.7], [0.6, 18.4], [0.6, 19.2], [0, 19.2]], PALE);
  flat(o, 'stone', F, -5.9, 5.9, 14, 19.5, 0.9, rgb('6d6353'));
  for (const s of [-1, 1]) for (const [y, Z] of [[0, 11], [21.4, 28]]) flat(o, 'glass', F, s * 11.9 - 2, s * 11.9 + 2, y, Z, 0.3, WINDOW);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles, ground: ['lining'] }), { over: ['stucco', 'stone', 'tile', 'trim', 'lining', 'glass'] });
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
