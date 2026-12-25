/**
 * Teatro Colon, the opera house of Buenos Aires (Tamburini, Meano and Dormal, 1889-1908): the long block of warm stone
 * between Libertad and the Avenida 9 de Julio, three storeys under a deep cornice and a panelled attic, the great gabled
 * hall of the auditorium and stage rising out of its terraces, the west front with its paired columns, porch and glass
 * awning over a flight of steps, and the second awning on the avenue.
 *
 * Frame (footprint.json): +X runs along the house to the avenue (east), +Z to Tucuman street (south); the house is drawn about
 * its own axis, z = -0.9. Y = 0 is the pavement on the avenue, the terrace on Libertad lies 1.6 m higher. Plan from
 * OpenStreetMap, heights and the rhythm of the bays from two drone photographs with fitted cameras.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  tile: { slot: 'foundation', graph: 'tile_flat', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('c9b59a'),
  LIGHT = rgb('d3c2a9'),
  SHADE = rgb('a89373'),
  CARVED = rgb('b7a27f'),
  DEEP = rgb('8d7a5e'),
  PLINTH = rgb('74736f'),
  PLASTER = rgb('cdbca3'),
  STEP = rgb('8f8a82');
const GLASS = rgb('34423f'),
  DARK = rgb('262b2a'),
  WHITE = rgb('e3dfd3'),
  LATTICE = rgb('8c93a0');
const ROOF = rgb('8f9190'),
  LEAD = rgb('83837f'),
  TEAL = rgb('6b918c'),
  IRON = rgb('2e3a37'),
  MAROON = rgb('6d4a46');
const TERRACE = rgb('b57d61'),
  OLD = rgb('98654d'),
  PALE = rgb('d3b398');

const AXIS = -0.9;
/** The main block and the narrower west block. */
const [W, E] = [-5.6, 72.4],
  H = 29.2,
  MID = 33.4;
const V = -36.5,
  VH = 23.7;
/** String course, cornice, attic top, terrace floor; the attic of the west block is higher. */
const S0 = 8,
  S1 = 8.6,
  C0 = 16.6,
  C1 = 18.15,
  A1 = 23.2,
  FLOOR = 22.3,
  VA = 24.3;
const LAND = 1.6;

// ------------------------------------------------------------------------------------------ openings

/** A tall light with a white frame, transom and leaves. */
function light(out, F, u, low, width, height, detail, { head = 'flat', d = 0, hood = 'none', leaves = 1, glass = GLASS } = {}) {
  const half = width / 2;
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, low + height - (head === 'round' ? half * 0.35 : 0), d + 0.12, glass);
  win(out, F, u, low, width, height, detail, { head, frame: 0.2, color: LIGHT, glass, bar: WHITE, bars: [0, 0], hood, slot: 'stone', sill: false, d, shadow: SHADE });
  const t = detail > 2 ? 0.1 : 0.13;
  const top = head === 'round' ? low + height - half : low + height;
  if (detail > 2) for (const s of [-1, 1]) flat(out, 'glass', F, u + s * (half - t / 2) - t / 2, u + s * (half - t / 2) + t / 2, low, top, d + 0.09, WHITE);
  flat(out, 'glass', F, u - t / 2, u + t / 2, low, top + (head === 'round' ? half * 0.9 : 0), d + 0.1, WHITE);
  flat(out, 'glass', F, u - half, u + half, low + height * 0.72, low + height * 0.72 + t * 1.4, d + 0.1, WHITE);
  if (detail < 3) return;
  if (leaves > 1) for (const s of [-1, 1]) flat(out, 'glass', F, u + s * half * 0.5 - 0.05, u + s * half * 0.5 + 0.05, low, low + height * 0.72, d + 0.095, WHITE);
  if (head === 'round') flat(out, 'glass', F, u - half * 0.94, u + half * 0.94, top - 0.06, top + 0.08, d + 0.105, WHITE);
}
/** A door with white leaves over a dark ground. */
function door(out, F, u, low, width, height, detail, d = 0) {
  light(out, F, u, low, width, height, detail, { d, leaves: 2, glass: DARK });
  if (detail > 1) flat(out, 'glass', F, u - width / 2, u + width / 2, low, low + height * 0.22, d + 0.11, WHITE);
}
/** Small mezzanine lights, `n` in a row. */
function mezzanine(out, F, u, n, detail, d = 0) {
  if (detail < 1) return;
  if (detail < 2) return flat(out, 'glass', F, u - n * 0.55, u + n * 0.55, 6, 7.3, d + 0.12, GLASS);
  for (const k of range(n)) light(out, F, u + (k - (n - 1) / 2) * 1.25, 6, 0.85, 1.3, Math.min(detail, 2), { d });
}
function balcony(out, F, a, b, y, deep, detail) {
  if (detail < 2) return stud(out, 'stone', F, a, b, y, y + 1.4, 0, deep, SHADE, { bottom: true });
  fbox(out, 'stone', F, a - 0.15, b + 0.15, y, y + 0.35, 0, deep + 0.15, LIGHT, { bottom: true });
  const P = (u, d) => {
    const p = F.P(u, 0, d);
    return [p[0], p[2]];
  };
  balustrade(out, [P(a, 0), P(a, deep), P(b, deep), P(b, 0)], y + 0.35, 1.05, detail, { color: LIGHT, dark: DEEP, thick: 0.25, slot: 'stone', step: 0.5 });
  if (detail > 2) for (const u of [a + 0.4, (a + b) / 2, b - 0.4]) stud(out, 'stone', F, u - 0.2, u + 0.2, y - 0.8, y, 0, deep * 0.7, SHADE, { bottom: true, top: false });
}
/** The scrolled shield that crowns a pier of the attic. */
function shield(out, F, u, y, detail) {
  if (detail < 2) return;
  const line = [[u - 1, y], [u - 0.85, y + 1.1], [u - 0.4, y + 2], [u + 0.4, y + 2], [u + 0.85, y + 1.1], [u + 1, y]];
  pane(out, 'stone', F, line, 0.45, CARVED);
  reveal(out, 'stone', F, line, line, -0.35, 0.45, SHADE);
  face(out, 'stone', line.map(([a, h]) => F.P(a, h, -0.35)), out3(F, -1), CARVED);
  if (detail > 2) pane(out, 'stone', F, ring(u, y + 0.95, 0.5, 0.6, 8), 0.6, LIGHT);
}

// --------------------------------------------------------------------------------------------- bays

/** A plain bay: door, three small lights, a gabled window, a small one, an oval in the attic. */
function bay(out, F, u, detail) {
  if (detail < 1) return;
  door(out, F, u, 0.5, 2.5, 4.4, detail);
  mezzanine(out, F, u, 3, detail);
  light(out, F, u, 10, 1.65, 2.85, detail, { hood: 'gable' });
  light(out, F, u, 14.75, 1.3, 1.25, Math.min(detail, 2));
  oculus(out, F, u, 20.35, 0.6, 0.72, detail, { rim: 0.2, color: LIGHT, glass: DARK, slot: 'stone' });
  if (detail > 2) for (const [a, b, y, Y] of [[-1.7, 1.7, 19.05, 19.17], [-1.7, 1.7, 21.55, 21.67], [-1.7, -1.58, 19.17, 21.55], [1.58, 1.7, 19.17, 21.55]]) flat(out, 'stone', F, u + a, u + b, y, Y, 0.06, SHADE);
}
/** The bay beside a corner. */
function corner(out, F, u, detail, { balconied = true } = {}) {
  if (detail < 1) return;
  door(out, F, u, 0.5, 2, 4.4, detail);
  mezzanine(out, F, u, 2, detail);
  light(out, F, u, balconied ? 9.2 : 10, 1.65, balconied ? 3.65 : 2.85, detail, { hood: 'bow' });
  oculus(out, F, u, 15.4, 0.5, 0.55, detail, { rim: 0.22, color: LIGHT, glass: DARK, slot: 'stone' });
  for (const k of [-1, 0, 1]) if (detail > 1 || k === 0) light(out, F, u + k * 1.35, 19.4, detail > 1 ? 0.95 : 3.6, 1.75, Math.min(detail, 2));
  if (balconied) balcony(out, F, u - 2.1, u + 2.1, 7.95, 1.1, detail);
}
/** Flat pilasters from the string course to the cornice, and the strips that carry on through the attic. */
function piers(out, F, list, detail, half = 0.45) {
  if (detail < 2) return;
  for (const u of list) {
    pilaster(out, F, u, half, S1, C0, 0.24, detail, { color: LIGHT, tip: CARVED, slot: 'stone', cap: 0.9, base: 0.5 });
    stud(out, 'stone', F, u - half, u + half, 18.7, 22, 0, 0.18, LIGHT, { top: false });
    stud(out, 'stone', F, u - half - 0.1, u + half + 0.1, 0, S0, 0, 0.16, STONE, { top: false });
    stud(out, 'stone', F, u - half - 0.1, u + half + 0.1, 0, 1.3, 0, 0.42, PLINTH);
  }
}
/** Relief strips either side of a pavilion's middle. */
function strips(out, F, list, detail) {
  if (detail < 2) return;
  for (const u of list) {
    relief(out, F, u - 0.6, u + 0.6, 10.2, 15.4, 2, { color: CARVED, dark: SHADE, slot: 'stone' });
    if (detail > 2) for (const y of [11, 12.6, 14.2]) pane(out, 'stone', F, ring(u, y, 0.42, 0.62, 8), 0.14, SHADE);
    if (detail > 2) pane(out, 'stone', F, ring(u, 20.3, 0.5, 0.8, 8), 0.12, CARVED);
    shield(out, F, u, 22.9, detail);
  }
}
/** The middle of the avenue front, behind the awning. */
function centre(out, F, detail) {
  if (detail > 0) {
    for (const u of [-3.7, 0, 3.7]) {
      light(out, F, u, 9.3, 2, 6.1, detail, { head: 'round', leaves: 2 });
      door(out, F, u, 0.5, 2.2, 3.4, detail);
    }
    relief(out, F, -5.2, 5.2, 19.2, 21.3, detail, { color: CARVED, dark: SHADE, light: LIGHT, slot: 'stone', step: 1 });
  }
  if (detail > 1) for (const u of [-1.85, 1.85]) pilaster(out, F, u, 0.35, 9.3, C0, 0.3, detail, { color: LIGHT, tip: CARVED, slot: 'stone', cap: 0.9 });
  balcony(out, F, -5.8, 5.8, 7.95, 1.4, detail);
  strips(out, F, [-7.1, 7.1], detail);
  awning(out, F, 7.3, 0, detail);
}
/** A pavilion on a long side: one arched light between two narrow ones. */
function pavilion(out, F, u, detail) {
  if (detail > 0) {
    light(out, F, u, 9.3, 2, 6.1, detail, { head: 'round', leaves: 2 });
    for (const s of [-1, 1]) {
      light(out, F, u + s * 3.4, 10, 1.5, 3.2, detail);
      if (detail > 1) oculus(out, F, u + s * 3.4, 15.2, 0.48, 0.55, detail, { rim: 0.2, color: LIGHT, glass: DARK, slot: 'stone' });
      door(out, F, u + s * 3.4, 0.5, 1.8, 4.4, detail);
      mezzanine(out, F, u + s * 3.4, 2, detail);
    }
    door(out, F, u, 0.5, 2.5, 4.4, detail);
    mezzanine(out, F, u, 3, detail);
    relief(out, F, u - 4.6, u + 4.6, 19.2, 21.3, detail, { color: CARVED, dark: SHADE, light: LIGHT, slot: 'stone', step: 1 });
  }
  if (detail > 1) for (const s of [-1, 1]) pilaster(out, F, u + s * 1.75, 0.35, 9.3, C0, 0.3, detail, { color: LIGHT, tip: CARVED, slot: 'stone', cap: 0.9 });
  balcony(out, F, u - 2.4, u + 2.4, 7.95, 1.2, detail);
  strips(out, F, [u - 6.1, u + 6.1], detail);
}
/** An iron and glass awning: a quarter barrel off the wall and a flat skirt, on slender posts. */
function awning(out, F, half, y, detail) {
  const n = pick(detail, 1, 2, 4, 6);
  const line = [...range(n + 1).map((i) => {
    const a = (i / n) * (Math.PI / 2);
    return [0.2 + 3.6 * Math.sin(a), y + 3.7 + 2.5 * Math.cos(a)];
  }), [6, y + 3.1]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [[d, h], [D, Y]] = [line[i], line[i + 1]];
    const q = [F.P(-half, Y, D), F.P(half, Y, D), F.P(half, h, d), F.P(-half, h, d)];
    quad4(out, 'metal', ...q, TEAL);
    quad4(out, 'metal', ...q.slice().reverse().map((p) => [p[0], p[1] - 0.12, p[2]]), IRON);
  }
  if (detail > 0) for (const s of [-1, 1]) face(out, 'metal', [...line.map(([d, h]) => F.P(s * half, h - (d > 5.9 ? 0.3 : 0), d)), F.P(s * half, y + 3.2, 0.2)], [F.along[0] * s, 0, F.along[1] * s], IRON);
  fbox(out, 'metal', F, -half, half, y + 2.75, y + 3.15, 5.85, 6.05, IRON, { bottom: true });
  if (detail < 2) return;
  for (const u of range(detail > 2 ? 11 : 5).map((k, _, all) => -half + (2 * half * k) / (all.length - 1)))
    for (let i = 0; i + 1 < line.length; i++) {
      const [[d, h], [D, Y]] = [line[i], line[i + 1]];
      const a = Math.max(-half, u - 0.07),
        b = Math.min(half, u + 0.07);
      quad4(out, 'metal', F.P(a, Y + 0.06, D), F.P(b, Y + 0.06, D), F.P(b, h + 0.06, d), F.P(a, h + 0.06, d), IRON);
    }
  for (const s of [-1, 1]) for (const d of [3.6, 5.8]) stud(out, 'metal', F, s * (half - 0.2) - 0.12, s * (half - 0.2) + 0.12, y - 0.1, y + 3, d - 0.12, d + 0.12, IRON, { top: false });
}

// ---------------------------------------------------------------------------------------- main block

const MOULD = (detail, base) =>
  detail < 1
    ? [[0, base], [0, C0 + 0.8], [1.1, C1, SHADE], [0, C1 + 0.3, LEAD], [0, A1, STONE]]
    : detail < 2
      ? [[0, base], [0, S0], [0.35, S0 + 0.1, LIGHT], [0.35, S1, LIGHT], [0, S1 + 0.1], [0, C0], [1.15, C1 - 0.5, SHADE], [1.15, C1, LIGHT], [0, C1 + 0.3, LEAD], [0, A1]]
      : [
          [0.26, base], [0.26, 1.3, PLINTH], [0, 1.42, PLINTH], [0, S0], [0.2, S0 + 0.12, SHADE], [0.36, S0 + 0.3, LIGHT], [0.36, S1, LIGHT], [0, S1 + 0.12], [0, C0],
          [0.16, C0 + 0.08, LIGHT], [0.16, C0 + 0.5, LIGHT], [0.1, C0 + 0.55, CARVED], [0.1, C0 + 0.95, CARVED], [0.5, C1 - 0.42, SHADE], [1.15, C1 - 0.38, DEEP], [1.15, C1, LIGHT], [0, C1 + 0.36, LEAD],
          [0, 21.95], [0.3, 22.15, SHADE], [0.3, 22.4, LIGHT], [0, 22.48, LIGHT], [0, A1],
        ];

function mainBlock(out, detail) {
  const c = 1.1,
    p = 0.45;
  const long = [17.6, 32].map((k) => k);
  const south = [[W + c, H], ...(detail < 1 ? [] : [[MID - long[1], H], [MID - long[1], H + p], [MID - long[0], H + p], [MID - long[0], H], [MID + long[0], H], [MID + long[0], H + p], [MID + long[1], H + p], [MID + long[1], H]]), [E - c, H]];
  const east = [[E, H - c], ...(detail < 1 ? [] : [[E, 8.7], [E + p, 8.7], [E + p, -8.7], [E, -8.7]]), [E, -H + c]];
  const north = south.map(([x, z]) => [2 * MID - x, -z]);
  const plan = [[W, -H + c], [W, H - c], ...south, ...east, ...north];
  sweep(out, 'stone', plan, MOULD(detail, -1.2), STONE);
  // The parapet's back and the terrace behind it.
  const [m, n] = [0.5, c + 0.3];
  const inner = [[W + m, -H + n], [W + m, H - n], [W + n, H - m], [E - n, H - m], [E - m, H - n], [E - m, -H + n], [E - n, -H + m], [W + n, -H + m]];
  cap(out, 'stone', plan, A1, LIGHT, { holes: [inner] });
  wallRun(out, 'stone', [...inner.slice().reverse(), inner.at(-1)], FLOOR, A1, SHADE);
  cap(out, 'tile', inner, FLOOR, TERRACE);
  const [FS, FE, FN, FW] = sides(MID, 0, (E - W) / 2, H);
  for (const F of [FS, FN]) {
    for (const k of range(7)) bay(out, F, (k - 3) * 4.45, detail);
    for (const s of [-1, 1]) {
      pavilion(out, shift(F, p), s * 24.8, detail);
      corner(out, F, s * 35.4, detail, { balconied: false });
    }
    piers(out, F, range(8).map((k) => (k - 3.5) * 4.45), detail);
    if (detail > 0) balcony(out, F, -6.4, 6.4, 7.95, 0.9, detail);
    if (detail > 2) for (const k of range(6)) vase(out, planOf(F, (k - 2.5) * 4.45, -0.3), A1, 0.9, detail, CARVED, 'stone');
  }
  for (const s of [-1, 1]) {
    for (const u of [10.95, 15.35, 19.75]) bay(out, FE, s * u, detail);
    corner(out, FE, s * 25.2, detail);
  }
  piers(out, FE, [-22.2, -17.55, -13.15, 13.15, 17.55, 22.2], detail);
  centre(out, shift(FE, p), detail);
  if (detail > 0) for (const s of [-1, 1]) corner(out, FW, s * 25.9, detail, { balconied: false });
}
const shift = (F, d) => ({ ...F, P: (u, y, e) => F.P(u, y, e + d) });
const planOf = (F, u, d) => {
  const p = F.P(u, 0, d);
  return [p[0], p[2]];
};

// ---------------------------------------------------------------------------------------- west block

/** An arched light of the state rooms with a door below, the wall between them carved. */
function stateBay(out, F, u, detail, { d = 0, low = LAND + 0.2, doorway = true, panel = 2.1, sill = 9.2 } = {}) {
  if (detail < 1) return;
  light(out, F, u, sill, 2.2, 15.7 - sill, detail, { head: 'round', leaves: 2, d });
  if (detail > 1) wedges(out, shift(F, d), u, 14.6, 1.25, 1.65, detail, { color: LIGHT, slot: 'stone', d: 0.1, n: detail > 2 ? 9 : 5, step: 0 });
  if (doorway) door(out, F, u, low, 2.4, 5.3, detail, d);
  relief(out, F, u - panel, u + panel, 20.3, 22.4, detail, { color: CARVED, dark: SHADE, light: LIGHT, slot: 'stone', step: 1 });
}
function westBlock(out, detail) {
  const p = 0.6;
  const side = detail < 1 ? [[V, VH]] : [[V, VH], [-26, VH], [-26, VH - p]];
  const front = detail < 1 ? [[V, -VH]] : [[V, -VH], [V, -14.2], [V + p, -14.2], [V + p, 14.2], [V, 14.2]];
  const path = [[W + 0.01, -(side.at(-1)[1])], ...side.slice(detail < 1 ? 1 : 1).reverse().map(([x, z]) => [x, -z]), ...front, ...side, [W + 0.01, side.at(-1)[1]]];
  const profile =
    detail < 1
      ? [[0, 0], [0, C0 + 0.8], [1.1, C1, SHADE], [0, C1 + 0.3, LEAD], [0, VA, STONE]]
      : detail < 2
        ? [[0, 0], [0, S0], [0.35, S0 + 0.1, LIGHT], [0.35, S1, LIGHT], [0, S1 + 0.1], [0, C0], [1.15, C1 - 0.5, SHADE], [1.15, C1, LIGHT], [0, C1 + 0.3, LEAD], [0, VA]]
        : [
            [0.2, 0], [0.2, LAND + 0.7, SHADE], [0, LAND + 0.8, SHADE], [0, S0], [0.2, S0 + 0.12, SHADE], [0.36, S0 + 0.3, LIGHT], [0.36, S1, LIGHT], [0, S1 + 0.12], [0, C0],
            [0.16, C0 + 0.08, LIGHT], [0.16, C0 + 0.5, LIGHT], [0.1, C0 + 0.55, CARVED], [0.1, C0 + 0.95, CARVED], [0.5, C1 - 0.42, SHADE], [1.15, C1 - 0.38, DEEP], [1.15, C1, LIGHT], [0, C1 + 0.36, LEAD],
            [0, 19.5], [0.16, 19.55, LIGHT], [0.16, 19.8, LIGHT], [0, 19.85], [0, 23.05], [0.35, 23.3, SHADE], [0.35, 23.6, LIGHT], [0, 23.7, LIGHT], [0, VA],
          ];
  sweep(out, 'stone', path, profile, STONE, { closed: false });
  const wall = side.at(-1)[1] - 0.5;
  const inner = [[V + 1.1, -wall], [V + 1.1, wall], [W, wall], [W, -wall]];
  const rim = path.map(([x, z]) => [x, z]);
  cap(out, 'stone', rim, VA, LIGHT, { holes: [inner.map(([x, z]) => [x === W ? W - 0.6 : x, z])] });
  wallRun(out, 'stone', [[W - 0.6, wall], [V + 1.1, wall], [V + 1.1, -wall], [W - 0.6, -wall], [W - 0.6, wall]], 23, VA, SHADE);
  cap(out, 'tile', [[V + 1.1, -wall], [V + 1.1, wall], [W - 0.6, wall], [W - 0.6, -wall]], 23.1, PALE);
  wallRun(out, 'stone', [[W, -wall - 0.5], [W, -5], [W, 5], [W, wall + 0.5]].reverse(), FLOOR, VA, STONE);

  const F = facade([V, 0], [0, 1]);
  const R = shift(F, -p);
  for (const u of [-4.35, 0, 4.35]) stateBay(out, R, u, detail, { low: LAND + 0.1, panel: 1.75 });
  for (const s of [-1, 1]) {
    stateBay(out, R, s * 10.7, detail, { panel: 0 });
    if (detail > 1) hoop(out, 'stone', R, s * 10.7, 21.4, 0.75, 0.75, 0.2, 0.14, 10, CARVED);
    stateBay(out, F, s * 18.6, detail, { panel: 1.75 });
    porch(out, F, s * 18.6, detail);
  }
  portico(out, R, detail);
  // The long sides: a single bay by the main block, three between columns, one at the corner.
  for (const [G, k] of [[facade([0, VH - p], [1, 0]), 1], [facade([0, -VH + p], [-1, 0]), -1]]) {
    stateBay(out, G, k * -8.7, detail, { panel: 1.5 });
    for (const x of [-14.2, -18.5, -22.8]) stateBay(out, G, k * x, detail, { panel: 1.6 });
    stateBay(out, shift(G, p), k * -31.2, detail, { panel: 1.8 });
    if (detail < 1) continue;
    const [a, b] = [k * -25.6, k * -6.2].sort((m, n) => m - n);
    balcony(out, G, a, b, 7.95, 1.1, detail);
    balcony(out, shift(G, p), k * -31.2 - 2.2, k * -31.2 + 2.2, 7.95, 1.1, detail);
    if (detail < 2) continue;
    for (const x of [-12, -16.35, -20.65, -25]) {
      const at = planOf(G, k * x, 0.45);
      column(out, at, 0.4, 9.4, C0, detail, { color: LIGHT, tip: CARVED, slot: 'stone', sides: detail > 2 ? 10 : 6 });
      column(out, at, 0.45, LAND, S0, detail, { color: LIGHT, tip: CARVED, slot: 'stone', sides: detail > 2 ? 10 : 6 });
    }
    for (const x of [-27, -35.4]) pilaster(out, shift(G, p), k * x, 0.6, S1, C0, 0.24, detail, { color: LIGHT, tip: CARVED, slot: 'stone', cap: 0.9 });
  }
  // Urns on the attic.
  if (detail > 1)
    for (const s of [-1, 1]) {
      for (const z of [8.2, 14.9, 22.6]) vase(out, [V + 0.7, s * z], VA, 1.7, detail, CARVED, 'stone');
      for (const x of [-27, -12.4]) vase(out, [x, s * (VH - 0.5)], VA, 1.7, detail, CARVED, 'stone');
      block(out, 'stone', V, s * 18.6 - 2.2, V + 1.1, s * 18.6 + 2.2, VA, VA + 0.7, LIGHT);
    }
}
/** The end bays of the front: paired columns on two storeys under a pediment. */
function porch(out, F, u, detail) {
  const deep = 1.75;
  if (detail < 1) return;
  fbox(out, 'stone', F, u - 4.2, u + 4.2, C0, C1 - 0.5, 0, deep, detail > 1 ? CARVED : STONE, { bottom: true });
  fbox(out, 'stone', F, u - 4.8, u + 4.8, C1 - 0.5, C1 - 0.05, 0, deep + 0.7, LIGHT, { bottom: true });
  pediment(out, F, u, 4.8, C1 - 0.05, 1.75, deep + 0.7, 0, detail, { stone: STONE, color: LIGHT, roof: LEAD, roofSlot: 'metal', slot: 'stone', set: 0.5 });
  fbox(out, 'stone', F, u - 4.2, u + 4.2, S0 - 0.6, S1, 0, deep, LIGHT, { bottom: true });
  for (const s of [-1, 1])
    for (const e of detail > 1 ? [2.35, 3.55] : [3]) {
      const at = planOf(F, u + s * e, deep - 0.55);
      column(out, at, 0.42, 9.4, C0, detail, { color: LIGHT, tip: CARVED, slot: 'stone', sides: pick(detail, 4, 4, 6, 12) });
      column(out, at, 0.5, LAND, S0 - 0.6, detail, { color: LIGHT, tip: CARVED, slot: 'stone', sides: pick(detail, 4, 4, 6, 12) });
    }
  for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * 2.95 - 1.15, u + s * 2.95 + 1.15, S1, 9.42, 0, deep, STONE);
  balcony(out, shift(F, deep - 0.3), u - 1.75, u + 1.75, 7.95, 0.8, detail);
}
/** The five-bay middle: columns on the balcony, the porch and its awning below. */
function portico(out, F, detail) {
  const deep = 1.9;
  if (detail > 0) {
    fbox(out, 'stone', F, -8, 8, C0, C1 - 0.5, 0, deep, detail > 1 ? CARVED : STONE, { bottom: true });
    fbox(out, 'stone', F, -8.6, 8.6, C1 - 0.5, C1, 0, deep + 0.7, LIGHT, { bottom: true });
    face(out, 'metal', [F.P(-8.6, C1, deep + 0.7), F.P(8.6, C1, deep + 0.7), F.P(8, C1 + 0.75, 0), F.P(-8, C1 + 0.75, 0)], UP, LEAD);
    for (const s of [-1, 1]) face(out, 'metal', [F.P(s * 8.6, C1, deep + 0.7), F.P(s * 8.6, C1, 0), F.P(s * 8, C1 + 0.75, 0)], [0, 0.5, s], LEAD);
    for (const u of detail > 1 ? [-7.55, -6.55, -2.17, 2.17, 6.55, 7.55] : [-7, -2.17, 2.17, 7]) column(out, planOf(F, u, deep - 0.55), 0.42, 9.4, C0, detail, { color: LIGHT, tip: CARVED, slot: 'stone', sides: pick(detail, 4, 4, 6, 12) });
  }
  // The porch: a deep slab on piers with the balcony on top.
  fbox(out, 'stone', F, -8, 8, S0 - 1.4, S1 + 0.2, 0, 3.6, STONE, { bottom: true });
  if (detail > 0) balcony(out, shift(F, 2.6), -7.7, 7.7, S0 + 0.2, 1.1, detail);
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s * 7.2 - 0.7, s * 7.2 + 0.7, LAND, S0 - 1.4, 2.2, 3.5, STONE);
    if (detail > 1) fbox(out, 'stone', F, s * 2.4 - 0.5, s * 2.4 + 0.5, LAND, S0 - 1.4, 2.4, 3.4, STONE);
  }
  awning(out, shift(F, 3.4), 7.4, LAND - 0.4, detail);
}

/** The raised terrace round the west block, its steps to Libertad and its lamps. */
function terrace(out, detail) {
  const [x0, z] = [-43.6, 28.8];
  block(out, 'stone', x0, -z, W + 0.5, z, -0.6, LAND, STEP);
  if (detail < 1) return;
  const F = facade([x0, 0], [0, 1]);
  stairs(out, 'stone', F, -23.5, 23.5, 0.3, LAND, 0, 2, detail > 2 ? 6 : 3, STEP);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const line = s > 0 ? [[x0 + 0.2, 23.6], [x0 + 0.2, z - 0.2], [W + 0.6, z - 0.2]] : [[W + 0.6, -z + 0.2], [x0 + 0.2, -z + 0.2], [x0 + 0.2, -23.6]];
    sweep(out, 'metal', line, [[0, LAND], [0, LAND + 0.95], [-0.12, LAND + 0.95], [-0.12, LAND]], IRON, { closed: false });
    for (const u of [23.4, 16.2]) {
      block(out, 'stone', x0 - 1.7, s * u - 0.7, x0 + 0.1, s * u + 0.7, 0, LAND + 1.1, SHADE);
      lathe(out, 'metal', [x0 - 0.8, s * u], [[LAND + 1.1, 0.35, 0.35], [LAND + 1.7, 0.12, 0.12], [LAND + 4.3, 0.1, 0.1]], 5, IRON);
      for (const [a, h] of [[-0.8, 4], [0, 4.6], [0.8, 4]]) lathe(out, 'glass', [x0 - 0.8, s * u + a], [[LAND + h, 0.1, 0.1], [LAND + h + 0.25, 0.28, 0.28], [LAND + h + 0.55, 0.1, 0.1]], 5, WHITE);
      if (detail > 2) fbox(out, 'metal', facade([x0 - 0.8, s * u - 0.9], [0, 1]), 0, 1.8, LAND + 3.9, LAND + 4.02, -0.06, 0.06, IRON, { bottom: true });
    }
  }
}

// ------------------------------------------------------------------------------------- the great hall

const HX = [0.9, 65.3],
  HZ = 19.2,
  EAVE = 31.2,
  OVER = 1.25;
const RIDGE = 40.4,
  PITCH = 0.436;
const roofAt = (z) => RIDGE - PITCH * Math.abs(z);

function gableEnd(out, F, detail) {
  const [o, i, apex, inner] = [HZ + OVER, HZ - 0.9, 39.6, 37.5];
  const P = F.P;
  face(out, 'stone', [P(-HZ, EAVE - 0.1, 0), P(HZ, EAVE - 0.1, 0), P(0, inner + 1, 0)], out3(F), STONE);
  for (const s of [-1, 1]) {
    // The raking cornice, the wall over it with its coping, and the wall's back.
    face(out, 'stone', [P(s * o, EAVE, OVER), P(0, apex, OVER), P(0, inner, OVER), P(s * i, EAVE, OVER)], out3(F), LIGHT);
    face(out, 'stone', [P(s * i, EAVE, 0), P(s * i, EAVE, OVER), P(0, inner, OVER), P(0, inner, 0)], [0, -1, 0], DEEP);
    face(out, 'stone', [P(s * o, EAVE, OVER), P(0, apex, OVER), P(0, apex, 0.3), P(s * o, EAVE, 0.3)], [0, 1, 0], LEAD);
    face(out, 'stone', [P(s * o, EAVE, 0.3), P(0, apex, 0.3), P(0, apex + 1.4, 0.3), P(s * (HZ - 0.4), 33.3, 0.3)], out3(F), SHADE);
    face(out, 'stone', [P(s * (HZ - 0.4), 33.3, 0.3), P(0, apex + 1.4, 0.3), P(0, apex + 1.4, -0.9), P(s * (HZ - 0.4), 33.3, -0.9)], [0, 1, 0], SHADE);
    face(out, 'stone', [P(s * (HZ - 0.4), 31, -0.9), P(0, 39, -0.9), P(0, apex + 1.4, -0.9), P(s * (HZ - 0.4), 33.3, -0.9)], out3(F, -1), SHADE);
    // The chimney-like pier over the corner.
    const q = s * (HZ - 1.4);
    if (detail > 0) {
      fbox(out, 'stone', F, q - 1.35, q + 1.35, EAVE - 0.2, 34, -2.4, 0.42, STONE);
      fbox(out, 'stone', F, q - 1.15, q + 1.15, 34, 36.1, -2.2, 0.2, STONE);
      if (detail > 2) for (const y of [34.5, 35, 35.5]) fbox(out, 'stone', F, q - 1.25, q + 1.25, y, y + 0.2, -2.3, 0.3, SHADE, { bottom: true });
    }
    if (detail > 2)
      for (const k of range(15)) {
        const t = (k + 0.7) / 15.4,
          h = EAVE + (inner - EAVE) * t;
        fbox(out, 'stone', F, s * i * (1 - t) - 0.22, s * i * (1 - t) + 0.22, h - 0.12, h + 0.28, 0, OVER - 0.25, LIGHT, { bottom: true });
      }
  }
  fbox(out, 'stone', F, -1.4, 1.4, 39.4, 41.5, -2.3, 0.45, STONE);
  fbox(out, 'stone', F, -1.15, 1.15, 41.5, 43.7, -2.1, 0.25, STONE);
  if (detail > 1) fbox(out, 'stone', F, -1.25, 1.25, 43.1, 43.4, -2.2, 0.35, SHADE, { bottom: true });
  // The lunette with its lattice.
  if (detail < 1) return;
  const half = 3.1;
  pane(out, 'glass', F, arch(0, half, 32.7, 32.9, half, pick(detail, 1, 2, 4, 7)), 0.12, LATTICE);
  if (detail > 1) {
    const [a, b] = [arch(0, half, 32.7, 32.9, half, 6), arch(0, half + 0.45, 32.7, 32.9, half + 0.45, 6)];
    reveal(out, 'stone', F, b, a, 0.3, 0.3, LIGHT);
    reveal(out, 'stone', F, b, b, 0, 0.3, LIGHT);
    for (const u of [-1.1, 1.1]) stud(out, 'stone', F, u - 0.22, u + 0.22, 32.7, 35.7, 0, 0.3, LIGHT);
    fbox(out, 'stone', F, -4, 4, 32.1, 32.7, 0, 0.45, LIGHT, { bottom: true });
  }
}
function hall(out, detail) {
  const [x0, x1] = HX;
  const plan = rect(x0, -HZ, x1, HZ);
  sweep(out, 'stone', plan, detail < 2 ? [[0, 21], [0, 29.6], [OVER, 30.6, SHADE], [OVER, EAVE, LIGHT], [0, EAVE + 0.15, LEAD]] : [[0.2, 21], [0.2, 25.6], [0.3, 25.7, LIGHT], [0.3, 26, LIGHT], [0, 26.1], [0, 29.6], [0.25, 29.8, LIGHT], [0.35, 30.4, SHADE], [OVER, 30.45, DEEP], [OVER, EAVE, LIGHT], [0, EAVE + 0.15, LEAD]], STONE);
  // Parapets along the sides.
  for (const [F, l] of [[facade([(x0 + x1) / 2, HZ], [1, 0]), 1], [facade([(x0 + x1) / 2, -HZ], [-1, 0]), -1]]) {
    const half = (x1 - x0) / 2;
    if (detail > 0) fbox(out, 'stone', F, -half + 2, half - 2, EAVE - 0.1, 33.3, -0.6, 0.1, STONE);
    else flat(out, 'stone', F, -half, half, EAVE, 33.3, 0.1, STONE);
    if (detail > 2) for (const k of range(30)) vase(out, planOf(F, (k - 14.5) * 2, -0.25), 33.3, 0.95, 2, CARVED, 'stone');
    if (detail < 1) continue;
    for (const k of range(15)) {
      const u = (k - 7) * 4.3;
      light(out, F, u, 27.1, 1.3, 2.2, Math.min(detail, 2), { glass: LATTICE });
      if (detail < 2) continue;
      for (const e of [-1.05, 1.05]) stud(out, 'stone', F, u + e - 0.18, u + e + 0.18, 26.6, 29.6, 0, 0.16, LIGHT, { top: false });
      if (detail > 2 && k < 14) for (const e of [1.72, 2.58]) flat(out, 'stone', F, u + e - 0.3, u + e + 0.3, 27.1, 29.2, 0.05, SHADE);
    }
    if (detail > 2) brackets(out, F.length ? F : { ...F, P: (u, y, d) => F.P(u - half, y, d), length: 2 * half }, 30.95, 0.4, 0.3, OVER - 0.2, 1.35, 0.45, LIGHT, 'stone');
  }
  const [, FE, , FW] = sides((x0 + x1) / 2, 0, (x1 - x0) / 2, HZ);
  for (const [F, lit] of [[FE, [-6.6, -2.2, 0, 2.2, 6.6]], [FW, [-8.25, -4.95, -1.65, 1.65, 4.95, 8.25]]]) {
    gableEnd(out, F, detail);
    if (detail < 1) continue;
    for (const u of lit) light(out, F, u, 27.1, 1.3, 2.2, Math.min(detail, 2), { glass: LATTICE });
    if (detail > 1) for (const k of range(14)) stud(out, 'stone', F, (k - 6.5) * 2.2 - 0.18, (k - 6.5) * 2.2 + 0.18, 26.6, 29.6, 0, 0.16, LIGHT, { top: false });
    if (detail > 2) brackets(out, { ...F, P: (u, y, d) => F.P(u - HZ, y, d), length: 2 * HZ }, 30.95, 0.4, 0.3, OVER - 0.2, 1.35, 0.45, LIGHT, 'stone');
  }
  // The roof, the wall across it, and the raised lights over auditorium and stage.
  for (const s of [-1, 1]) {
    face(out, 'metal', [[x0 + 0.8, roofAt(HZ), s * HZ], [x1 - 0.8, roofAt(HZ), s * HZ], [x1 - 0.8, RIDGE, 0], [x0 + 0.8, RIDGE, 0]], [0, 1, s], ROOF);
    const w = 0.55,
      x = 39.4;
    for (const [X, way] of [[x - w, -1], [x + w, 1]]) face(out, 'stone', [[X, roofAt(HZ - 0.5) - 0.3, s * (HZ - 0.5)], [X, RIDGE - 0.3, 0], [X, RIDGE + 1.1, 0], [X, roofAt(HZ - 0.5) + 1.1, s * (HZ - 0.5)]], [way, 0, 0], SHADE);
    face(out, 'stone', [[x - w, roofAt(HZ - 0.5) + 1.1, s * (HZ - 0.5)], [x + w, roofAt(HZ - 0.5) + 1.1, s * (HZ - 0.5)], [x + w, RIDGE + 1.1, 0], [x - w, RIDGE + 1.1, 0]], [0, 1, s], SHADE);
    face(out, 'stone', [[x - w, roofAt(HZ - 0.5) - 0.3, s * (HZ - 0.5)], [x + w, roofAt(HZ - 0.5) - 0.3, s * (HZ - 0.5)], [x + w, roofAt(HZ - 0.5) + 1.1, s * (HZ - 0.5)], [x - w, roofAt(HZ - 0.5) + 1.1, s * (HZ - 0.5)]], [0, 0, s], SHADE);
    if (detail < 1) continue;
    for (const [a, b, wide] of [[9, 38.8, 8.6], [40, 59.5, 7.2]]) {
      const y = roofAt(wide) + 1.15,
        top = RIDGE + 0.75;
      face(out, 'metal', [[a, y, s * wide], [b, y, s * wide], [b, top, 0], [a, top, 0]], [0, 1, s], ROOF);
      face(out, 'metal', [[a, roofAt(wide) - 0.1, s * (wide - 0.4)], [b, roofAt(wide) - 0.1, s * (wide - 0.4)], [b, y, s * (wide - 0.4)], [a, y, s * (wide - 0.4)]], [0, 0, s], IRON);
      face(out, 'metal', [[a, y, s * wide], [b, y, s * wide], [b, y, s * (wide - 0.4)], [a, y, s * (wide - 0.4)]], DOWN, IRON);
      for (const [X, way] of [[a, -1], [b, 1]]) face(out, 'metal', [[X, roofAt(wide) - 0.1, s * wide], [X, y, s * wide], [X, top, 0], [X, RIDGE - 0.1, 0]], [way, 0, 0], LEAD);
    }
  }
  if (detail > 1) fbox(out, 'metal', facade([3.5, 0.08], [1, 0]), 0, 58.5, RIDGE - 0.2, RIDGE + 1.35, -0.16, 0, LEAD);
}

/** The storeys on the terraces at the hall's foot. */
function upperStoreys(out, detail) {
  const y = FLOOR - 0.1;
  for (const s of [-1, 1]) {
    // Beside the hall: a low tier, and a higher one along the auditorium.
    const z = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    const [p, q] = z(HZ - 0.1, 22.6);
    block(out, 'stone', 49, p, 65.4, q, y, 25.4, PLASTER, { topSlot: 'tile', topColor: OLD });
    block(out, 'stone', 1.5, p, 49, q, y, 28.1, PLASTER, { topSlot: 'tile', topColor: OLD });
    if (detail < 1) continue;
    const F = s > 0 ? facade([1.5, 22.6], [1, 0]) : facade([65.4, -22.6], [-1, 0]);
    const at = (x) => (s > 0 ? x - 1.5 : 65.4 - x);
    if (detail > 1) {
      const [a, b] = [at(1.5), at(49)].sort((m, n) => m - n);
      stud(out, 'stone', F, a, b, 25.4, 25.8, 0, 0.2, SHADE, { bottom: true });
      stud(out, 'stone', F, a, b, 27.6, 28.1, 0, 0.3, SHADE, { bottom: true });
      for (const x of [9, 11.6, 14.2, 16.8, 19.4, 55, 58, 62]) light(out, F, at(x), y + 0.2, 1.1, 2.4, 2, {});
    }
    // Stair heads and skylights on the terrace.
    const [c, e] = z(25, 28.2);
    block(out, 'stone', 60.5, c, 64.5, e, y, 25, PLASTER, { topSlot: 'tile', topColor: PALE });
    const [g, h] = z(23.2, 27);
    block(out, 'stone', 4, g, 11, h, y, 25.2, PLASTER, { topSlot: 'tile', topColor: PALE });
    if (detail > 1) for (const x of [17, 52]) {
      const [m, n] = z(24, 27.4);
      hipRoof(out, 'glass', x, m, x + 5, n, y + 0.8, y + 1.7, LATTICE, { over: 0.1, thick: 0.9, gables: true });
    }
  }
  // Toward the avenue: a long low storey under a lead roof.
  const [a, b] = [68.9, 22];
  sweep(out, 'stone', [[65.2, -b], [65.2, b], [a, b], [a, -b]], [[0, y], [0, 25.1], ...(detail > 1 ? [] : [])], PLASTER);
  const e = 0.85,
    Y = 25.15;
  const [A, B] = [a + e, b + e];
  quad4(out, 'metal', [a - 0.05, Y, -B], [A, Y, -B], [A, Y, B], [a - 0.05, Y, B], SHADE);
  for (const s of [-1, 1]) face(out, 'metal', [[65.2, Y, s * (b - 0.05)], [a, Y, s * (b - 0.05)], [a, Y, s * B], [65.2, Y, s * B]], DOWN, SHADE);
  sweep(out, 'metal', [[65.2, B], [A, B], [A, -B], [65.2, -B]], [[0, Y], [0, Y + 0.25]], WHITE, { closed: false });
  const top = 26.9;
  face(out, 'metal', [[A, Y + 0.25, B], [A, Y + 0.25, -B], [65.3, top, -B + 3], [65.3, top, B - 3]], [1, 1, 0], LEAD);
  for (const s of [-1, 1]) face(out, 'metal', [[A, Y + 0.25, s * B], [65.3, Y + 0.25, s * B], [65.3, top, s * (B - 3)]], [0, 1, s], LEAD);
  if (detail > 1) {
    const F = facade([a, 0], [0, -1]);
    for (const [u, w] of [[-13, 1], [-9.5, 0.9], [-5, 1], [-1.6, 1], [1.8, 1], [4.2, 1], [9.4, 1], [11.2, 0.9]]) light(out, F, u, 23.2, w, 1.4, 2, {});
  }
  // Toward Libertad: a block behind the attic, the glazed lantern of the foyer and two small roofs.
  block(out, 'stone', -4, -11, 1, 11, y, 27.5, PLASTER, { topSlot: 'tile', topColor: OLD });
  if (detail < 1) return;
  block(out, 'glass', -14.6, -4, -7.4, 4, 23, 26.2, detail > 1 ? DARK : LATTICE, { top: false });
  hipRoof(out, 'metal', -14.6, -4, -7.4, 4, 26.3, 27.7, MAROON, { over: 0.6, thick: 0.3 });
  if (detail > 1)
    for (const F of sides(-11, 0, 3.6, 4)) {
      const half = Math.abs(F.along[0]) > 0.5 ? 3.6 : 4;
      flat(out, 'glass', F, -half, half, 25.3, 26.1, 0.1, WHITE);
      flat(out, 'glass', F, -half, half, 23, 23.5, 0.1, WHITE);
      for (const k of range(7)) flat(out, 'glass', F, -half + ((2 * half - 0.3) * k) / 6, -half + ((2 * half - 0.3) * k) / 6 + 0.3, 23, 26.1, 0.12, WHITE);
    }
  for (const s of [-1, 1]) hipRoof(out, 'metal', -16, s * 14 - 2.6, -10, s * 14 + 2.6, 23.7, 25.2, MAROON, { over: 0.3, thick: 0.7 });
}

function whole(out, detail) {
  const s = placed(out, { z: AXIS });
  terrace(s, detail);
  mainBlock(s, detail);
  westBlock(s, detail);
  upperStoreys(s, detail);
  hall(s, detail);
}
export const raw = {
  skyline: (out) => whole(out, 0),
  district: (out) => whole(out, 1),
  street: (out) => whole(out, 2),
  closeup: (out) => whole(out, 3),
};
const over = ['tile', 'stone', 'metal', 'glass'];
const level = (build, maxTriangles) => layered(outward(build, { maxTriangles }), { over });
export const buildSkyline = level(raw.skyline, 1000);
export const buildDistrict = level(raw.district, 4000);
export const buildStreet = level(raw.street, 16000);
export const buildCloseup = level(raw.closeup, 64000);
