/**
 * Natural History Museum, Vienna (Semper and Hasenauer, 1871-91), twin of the Kunsthistorisches Museum across
 * Maria-Theresien-Platz: two courts between ranges of round-arched windows and engaged columns over a rusticated
 * base, a front with three doors between coupled columns, and behind its inscribed attic the eight-sided drum and
 * ribbed slate dome with the bronze Helios, among four open turrets.
 *
 * Frame (footprint.json): the origin lies under the dome, +Z runs out through the doors to the square, Y = 0 is the
 * pavement. Plan: the mapped outline and its parts. Heights: a frontal photograph scaled to the mapped widths.
 * The two halves mirror each other. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [a, ...points.slice(1).reverse()] : points; // a fan starts at a, so a bent outline stays whole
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
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  copper: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};
const STONE = rgb('ddd3bc'),
  BASE = rgb('d2c6ad'),
  JOINT = rgb('ab9f88'),
  TRIM = rgb('e6dcc6'),
  CARVED = rgb('c9bca2'),
  SHADE = rgb('a79b84'),
  COURT = rgb('dcd3c0'),
  SLATE = rgb('87868c'),
  RIB = rgb('b3c0b2'),
  SHEET = rgb('9fb3a6'),
  SKY = rgb('8fa3aa'),
  BRONZE = rgb('8fb3a4'),
  GLASS = rgb('66747e'),
  BAR = rgb('8c6b57'),
  DOOR = rgb('7a5443'),
  DARK = rgb('4a443e'),
  OCHRE = rgb('c79a56'),
  LETTER = rgb('a88c4e'),
  STEP = rgb('cfc8b8');

/** Basement, belt between the floors, foot and head of the columns, main cornice, balustrade. */
const H = { cellar: 2.5, belt: 12.6, floor: 13.9, foot: 16.5, head: 23.9, cornice: 26.4, rail: 27.9 };
const X = { side: 84.7, corner: 70.3, center: 14.7 },
  Z = { corner: 15, wing: 10.8, center: 14.6, back: -50.4, rear: -54.8 };
/** Column stands that step out of the side and rear walls: [from, to, columns]. */
const STANDS = { side: [[-32.4, -27.9, 2], [-24.8, -21.7, 1], [-18.6, -15.9, 1], [-12.4, -7.9, 2]], rear: [[-14.2, -9.2, 2], [9.2, 14.2, 2]] };
const OUT = 1.6;

/** The outline, counterclockwise from above; `stands` lets the column stands step out. */
function outline(stands) {
  const right = [[X.center, Z.center], [X.center, Z.wing], [X.corner, Z.wing], [X.corner, Z.corner], [X.side, Z.corner]];
  if (stands) for (const [a, b] of [...STANDS.side].reverse()) right.push([X.side, b], [X.side + OUT, b], [X.side + OUT, a], [X.side, a]);
  right.push([X.side, Z.rear], [X.corner, Z.rear], [X.corner, Z.back], [X.center, Z.back], [X.center, Z.rear]);
  if (stands) right.push([14.2, Z.rear], [14.2, Z.rear - OUT], [9.2, Z.rear - OUT], [9.2, Z.rear]);
  return [...right, ...right.map(([x, z]) => [-x, z]).reverse()];
}
const PLAIN = outline(false),
  STEPPED = outline(true);
const court = (s) => rect(...(s > 0 ? [14.7, -30.2, 64.7, -9.4] : [-64.7, -30.2, -14.7, -9.4]));

/** Every outer wall: its line, how many windows it has and where its columns stand. */
const WALLS = [
  { a: [X.center, Z.wing], b: [X.corner, Z.wing], bays: 9, columns: true },
  { a: [X.corner, Z.corner], b: [X.side, Z.corner], bays: 1, grand: true },
  { a: [X.side, Z.corner], b: [X.side, -7.9], bays: 3 },
  { a: [X.side, -12.4], b: [X.side, -15.9], bays: 1, tight: true },
  { a: [X.side, -18.6], b: [X.side, -21.7], bays: 1, tight: true },
  { a: [X.side, -24.8], b: [X.side, -27.9], bays: 1, tight: true },
  { a: [X.side, -32.4], b: [X.side, Z.rear], bays: 3 },
  { a: [X.side, Z.rear], b: [X.corner, Z.rear], bays: 1, grand: true },
  { a: [X.corner, Z.back], b: [X.center, Z.back], bays: 9, columns: true },
];

/** An engaged column on its pedestal, between the floors' belt and the entablature. */
function order(out, F, u, detail, { d = 0.12, r = 0.5, free = false } = {}) {
  if (!detail) return;
  if (detail < 2) return stud(out, 'trim', F, u - r, u + r, H.floor, H.head, 0, d + r, TRIM, { top: false });
  stud(out, 'trim', F, u - r * 1.35, u + r * 1.35, H.floor, H.foot, 0, d + r * 1.35, TRIM);
  const [x, , z] = F.P(u, 0, d),
    n = detail > 2 ? 8 : 5,
    y = H.foot;
  lathe(out, 'trim', [x, z], (detail > 2 ? [[y, r * 1.25, r * 1.25], [y + 0.25, r * 1.25, r * 1.25], [y + 0.4, r, r], [H.head - 0.6, r * 0.85, r * 0.85]] : [[y, r * 1.1, r * 1.1], [H.head - 0.6, r * 0.88, r * 0.88]]), n, STONE, { capTop: false });
  stud(out, 'trim', F, u - r * 1.25, u + r * 1.25, H.head - 0.62, H.head - 0.2, free ? d - r * 1.1 : 0, d + r * 1.1, TRIM, { bottom: detail > 2, top: detail < 3 });
  if (detail > 2) {
    stud(out, 'trim', F, u - r * 1.05, u + r * 1.05, H.head - 0.2, H.head, free ? d - r : 0, d + r, TRIM, { top: false });
    for (const s of [-1, 1]) pane(out, 'trim', F, ring(u + s * r * 0.95, H.head - 0.62, r * 0.42, r * 0.42, 6), d + r * 1.16, CARVED);
  }
  if (free && detail > 2) stud(out, 'stone', F, u - r * 0.9, u + r * 0.9, H.floor, H.head, 0, 0.14, STONE, { top: false });
}

/** One bay: basement light, arched window of the base, arched window and mezzanine light of the main floor. */
function bay(out, F, u, detail, { w = 2.5, grand = false, court: inner = false, plain = false } = {}) {
  const k = inner ? 1 : detail,
    o = { color: inner ? COURT : TRIM, glass: GLASS, bar: BAR, sill: false, slot: 'trim' };
  const g = grand ? 3 : w;
  if (!detail) {
    flat(out, 'glass', F, u - g / 2, u + g / 2, 14.7, 19, 0.12, GLASS);
    if (!inner) flat(out, 'glass', F, u - g / 2, u + g / 2, 6, 10.3, 0.12, GLASS);
    return;
  }
  if (!inner) win(out, placedWall(F, 0.35), u, 0.9, 1.9, 1.1, Math.min(k, 2), { ...o, color: CARVED, glass: DARK, frame: 0.2, depth: 0.12 });
  if (inner && detail > 2) for (const y of [5.6, 14.5]) stud(out, 'trim', F, u - 1.6, u + 1.6, y, y + 0.3, 0, 0.25, TRIM, { bottom: true });
  win(out, F, u, 5.9, g, 4.9, k, { ...o, head: 'round', color: inner ? COURT : CARVED, frame: inner ? 0.25 : 0.55, depth: 0.14, bars: [2, 2] });
  win(out, F, u, 14.8, g, 4.7, k, { ...o, head: 'round', frame: 0.32, depth: 0.2, bars: [2, 2] });
  if (!inner || detail > 1) win(out, F, u, 21.3, grand ? 2.2 : 1.9, 1.4, k, { ...o, frame: 0.3, bars: [2, 0], depth: 0.2 });
  if (detail < 2 || inner) return;
  // Balustraded sills, small columns carrying the arch, a keystone, the mezzanine's shelf and carving.
  for (const y of [5.1, 14]) stud(out, 'trim', F, u - g / 2 - 0.3, u + g / 2 + 0.3, y, y + 0.8, 0, 0.3, TRIM, { bottom: detail > 2, ends: detail > 2 });
  if (detail > 2) for (const y of [5.1, 14]) {
    flat(out, 'trim', F, u - g / 2, u + g / 2, y + 0.16, y + 0.62, 0.33, SHADE);
    for (const i of range(4)) flat(out, 'trim', F, u - g / 2 + ((i + 0.25) * g) / 4, u - g / 2 + ((i + 0.75) * g) / 4, y + 0.16, y + 0.62, 0.36, TRIM);
  }
  if (!plain && detail > 2) for (const s of [-1, 1]) {
    stud(out, 'trim', F, u + s * (g / 2 + 0.62) - 0.2, u + s * (g / 2 + 0.62) + 0.2, 14.8, 18.1, 0, 0.36, TRIM, { top: false });
    stud(out, 'trim', F, u + s * (g / 2 + 0.6) - 0.36, u + s * (g / 2 + 0.6) + 0.36, 18.1, 18.45, 0, 0.44, TRIM, { bottom: true });
    face(out, 'trim', [[g / 2 + 0.95, 18.6], [g / 2 + 0.95, 20.5], [0.5, 20.5], [g / 4 + 0.35, 19.9], [g / 2 + 0.42, 18.9]].map(([a, y]) => F.P(u + s * a, y, 0.13)), out3(F), CARVED);
  }
  if (detail > 2) stud(out, 'trim', F, u - 0.24, u + 0.24, 19.3, 20.2, 0, 0.4, TRIM, { bottom: true });
  if (!plain) stud(out, 'trim', F, u - g / 2 - 0.9, u + g / 2 + 0.9, 20.6, 20.85, 0, 0.26, TRIM, { bottom: detail > 2, ends: detail > 2 });
  if (detail > 2) {
    stud(out, 'trim', F, u - 1.45, u + 1.45, 23.1, 23.3, 0, 0.34, TRIM, { bottom: true });
    for (const s of [-1, 1]) flat(out, 'trim', F, u + s * 1.6 - 0.24, u + s * 1.6 + 0.24, 21, 22.9, 0.14, CARVED);
    if (!plain) wedges(out, F, u, 9.55, g / 2 + 0.55, g / 2 + 1.25, detail, { color: BASE, d: 0.1, n: 5, step: 0.12 });
  }
}

/** A wall with its windows, columns, stone courses. */
function wall(out, { a, b, bays, columns, grand, tight }, detail) {
  const F = wallFace(a, b),
    step = F.length / bays,
    at = range(bays).map((i) => (i + 0.5) * step);
  for (const u of at) bay(out, F, u, detail, { grand, w: tight ? 2 : 2.5, plain: tight });
  if (detail > 1 && !tight) courses(out, F, 0, F.length, H.cellar, H.belt - 0.6, detail, { color: JOINT, h: 1.1, w: 5, t: 0.1, d: 0.035, gaps: at.map((u) => [u, (grand ? 1.5 : 1.25) + 0.6, 5.1, 9.55]), seed: Math.round(a[0]) });
  if (columns) for (const i of range(bays + 1)) order(out, F, Math.min(Math.max(i * step, 0.7), F.length - 0.7), detail);
  else if (!grand && !tight) for (const i of range(bays - 1)) order(out, F, (i + 1) * step, detail);
  if (!grand) return;
  for (const u of [1.3, 4, F.length - 4, F.length - 1.3]) order(out, F, u, detail, { d: 0.35 });
  if (detail > 1) for (const u of [2.65, F.length - 2.65]) niche(out, F, u, 15.2, detail);
}

/** A figure on its bracket under a medallion, between two columns. */
function niche(out, F, u, y, detail, h = 2.9) {
  pane(out, 'trim', F, arch(u, 0.72, y, y + h - 0.1, 0.72, detail > 2 ? 4 : 2), 0.07, SHADE);
  stud(out, 'trim', F, u - 0.55, u + 0.55, y - 0.5, y, 0, 0.7, TRIM, { bottom: true });
  figure(out, F.P(u, y, 0.36), h - 0.3, detail, { color: TRIM });
  if (detail < 3) return;
  stud(out, 'trim', F, u - 0.95, u + 0.95, y + 4.5, y + 4.7, 0, 0.3, TRIM, { bottom: true });
  hoop(out, 'trim', F, u, y + 6.3, 0.55, 0.65, 0.2, 0.2, 10, TRIM);
  pane(out, 'trim', F, ring(u, y + 6.3, 0.3, 0.42, 7), 0.16, CARVED);
}

const BELT = (d) => pick(d, null, [[0, H.belt - 0.4], [0.5, H.floor - 0.3], [0, H.floor]], [[0, H.belt - 0.5], [0.14, H.belt - 0.4], [0.14, H.floor - 0.6], [0.6, H.floor - 0.35], [0.6, H.floor - 0.08], [0, H.floor]], [[0, H.belt - 0.5], [0.16, H.belt - 0.45], [0.16, H.belt - 0.15], [0.08, H.belt - 0.1], [0.08, H.floor - 0.6], [0.5, H.floor - 0.42], [0.66, H.floor - 0.3], [0.66, H.floor - 0.06], [0, H.floor]]);
const CROWN = (d, t = 0) =>
  pick(d, [[0, H.head], [0.9, H.cornice], [-0.5, H.cornice]], [[0, H.head], [0.3, H.cornice - 0.9], [1, H.cornice], [-0.5, H.cornice]], [[0, H.head], [0.3, H.head + 0.06], [0.3, H.cornice - 0.9], [0.95, H.cornice - 0.5], [1.05, H.cornice], [-0.5, H.cornice]], [[0, H.head], [0.26, H.head + 0.05], [0.26, H.head + 0.4], [0.36, H.head + 0.46], [0.36, H.head + 0.7], [0.24, H.head + 0.78], [0.24, H.cornice - 0.95], [0.45, H.cornice - 0.85], [0.95, H.cornice - 0.5], [0.95, H.cornice - 0.24], [1.1, H.cornice - 0.06], [1.1, H.cornice], [-0.5, H.cornice]]).concat([[-0.5, H.cornice - 0.3]]).map(([e, y]) => [e, y + t]);

/** Belt, entablature and balustrade round the whole building, and the stands of the columns. */
function bands(out, detail) {
  const path = detail > 1 ? STEPPED : PLAIN;
  sweep(out, 'stone', path, detail > 1 ? [[0.35, -1.5], [0.35, H.cellar - 0.3], [0, H.cellar], [0, H.belt]] : [[0, -1.5], [0, detail ? H.belt : H.head]], BASE);
  if (detail) sweep(out, 'stone', PLAIN, [[0, H.floor - 0.4], [0, H.head + 0.2]], STONE);
  if (detail) sweep(out, 'trim', path, BELT(detail), TRIM);
  sweep(out, 'trim', path, CROWN(detail), TRIM);
  const rail = offset(path, -0.35);
  if (detail < 2) sweep(out, 'trim', rail, [[0, H.cornice], [0, H.rail], ...(detail ? [[-0.4, H.rail]] : [])], TRIM);
  else balustrade(out, rail, H.cornice, H.rail - H.cornice, detail, { closed: true, color: TRIM, dark: SHADE, step: 0.75, every: detail > 2 ? 7 : 14 });
  if (detail > 2) for (const i of range(path.length)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length > 1.2) brackets(out, F, H.cornice - 0.5, 0.36, 0.24, 0.85, 1.8, 0.5, TRIM);
  }
  if (!detail) return;
  const stand = (F, u0, u1, n) => {
    if (detail < 2) return stud(out, 'trim', F, u0, u1, -1.5, H.cornice, 0, OUT, STONE);
    for (const [y, dir] of [[H.floor, UP], [H.head, DOWN]]) face(out, 'trim', [F.P(u0, y, 0), F.P(u1, y, 0), F.P(u1, y, OUT), F.P(u0, y, OUT)], dir, TRIM);
    const m = (u0 + u1) / 2;
    for (const u of n > 1 ? [u0 + 1, u1 - 1] : [m]) {
      order(out, F, u, detail, { d: 0.95, free: true });
      figure(out, F.P(u, H.rail, 0.7), 2.7, detail, { color: TRIM });
    }
    if (n > 1) niche(out, F, m, 15.2, detail);
    for (const y of [1.2, 6.4]) flat(out, 'stone', placedWall(F, OUT), u0 + 0.5, u1 - 0.5, y, y + (y < 2 ? 1.2 : 5), 0.05 + (y < 2 ? 0.35 : 0), CARVED);
  };
  both(out, (o) => {
    const F = wallFace([X.side, Z.corner], [X.side, Z.rear]);
    for (const [a, b, n] of STANDS.side) stand2(o, F, Z.corner - b, Z.corner - a, n);
    const R = wallFace([X.center, Z.rear], [-X.center, Z.rear]);
    stand2(o, R, X.center - 14.2, X.center - 9.2, 2);
  });
  function stand2(o, F, u0, u1, n) {
    const keep = out;
    out = o;
    stand(F, u0, u1, n);
    out = keep;
  }
}
/** The same wall, moved out by d. */
const placedWall = (F, d) => ({ ...F, P: (u, y, e = 0) => F.P(u, y, e + d) });

/** The front: three doors and windows between single columns, coupled columns either side, the inscribed attic. */
function front(out, detail) {
  const F = facade([0, Z.center], [1, 0]),
    top = 32.4;
  const step = [[-X.center, 9], [-X.center, 15.5], [-8.9, 15.5], [-8.9, 14.95], [8.9, 14.95], [8.9, 15.5], [X.center, 15.5], [X.center, 9]];
  // The attic over the whole square block that carries dome and turrets.
  block(out, 'stone', -14.5, -14.5, 14.5, 14.4, H.cornice - 0.2, 31.6, STONE, { topSlot: 'copper', topColor: SHEET });
  block(out, 'stone', -9.1, 12.6, 9.1, 15, H.cornice, top, STONE);
  if (!detail) {
    for (const x of [-6, 0, 6]) {
      flat(out, 'glass', F, x - 1.3, x + 1.3, 14.7, 19.4, 0.2, GLASS);
      flat(out, 'glass', F, x - 1.9, x + 1.9, 2.5, 10.8, 0.2, DOOR);
    }
    return;
  }
  // Column stands of the base, belt and entablature stepping round the coupled columns.
  both(out, (o) => {
    for (const [a, b, d, n] of [[8.9, X.center, 0.9, 2]]) {
      block(o, 'stone', a, Z.center - 0.1, b, Z.center + d, -1.5, H.belt, BASE, { topSlot: 'trim', topColor: TRIM });
      for (const u of [a + 1.1, b - 0.75]) {
        if (detail > 1) {
          lathe(o, 'stone', [u, Z.center + 0.95], range(detail > 2 ? 7 : 2).flatMap((i) => { const h = detail > 2 ? 1.36 : 4.7, y = 2.6 + i * h; return detail > 2 ? [[y, 0.62, 0.62], [y + 0.12, 0.72, 0.72], [y + h - 0.12, 0.72, 0.72]] : [[y, 0.7, 0.7]]; }).concat([[H.belt - 0.4, 0.62, 0.62]]), detail > 2 ? 8 : 5, BASE, { capTop: false });
        }
        order(o, F, u, detail, { d: 0.9, r: 0.55, free: true });
      }
      if (detail > 1) {
        const G = placedWall(F, d);
        niche(o, F, (a + b) / 2 + 0.15, 17, detail, 2.8);
        block(o, 'trim', 11.1, Z.center + d, 12.9, Z.center + d + 1.3, 2.4, 4.6, TRIM);
        figure(o, [12, 4.6, Z.center + d + 0.65], 3.6, detail, { color: TRIM });
        flat(o, 'trim', G, 11.1, 12.9, 8.9, 11.4, 0.08, CARVED);
      }
    }
    for (const u of [3.02]) {
      order(o, F, u, detail, { d: 0.45, r: 0.55 });
      if (detail > 1) stud(o, 'stone', F, u - 0.7, u + 0.7, 2.4, H.belt - 0.4, 0, 0.6, BASE);
    }
    order(o, F, 8.4, detail, { d: 0.05, r: 0.5 });
  });
  sweep(out, 'trim', step, BELT(detail), TRIM, { closed: false });
  sweep(out, 'trim', step, CROWN(detail, 0.35), TRIM, { closed: false });
  if (detail > 2) for (const i of range(step.length - 1)) {
    const G = wallFace(step[i], step[i + 1]);
    if (G.length > 1.2) brackets(out, G, H.cornice - 0.15, 0.36, 0.24, 0.85, 0.8, 0.3, TRIM);
  }
  face(out, 'trim', [[-X.center, 10.8], [X.center, 10.8], [X.center, 15.5], [-X.center, 15.5]].map(([x, z]) => [x, H.head + 0.36, z]), DOWN, SHADE);
  face(out, 'trim', [[-X.center, 10.4], [X.center, 10.4], [X.center, 15.6], [-X.center, 15.6]].map(([x, z]) => [x, H.cornice + 0.3, z]), UP, SHEET);
  for (const x of [-6, 0, 6]) {
    // Doors in deep arches.
    const o = arch(x, 1.9, 2.4, 9.1, 1.9, pick(detail, 1, 2, 3, 6));
    pane(out, 'glass', F, o, 0.05, DOOR);
    if (detail > 1) {
      const e = arch(x, 2.35, 2.4, 9.1, 2.35, pick(detail, 1, 2, 3, 6));
      reveal(out, 'trim', F, e, o, 0.35, 0.35, TRIM);
      reveal(out, 'trim', F, o, o, 0.35, 0.05, SHADE);
      reveal(out, 'trim', F, e, e, 0, 0.35, TRIM);
      stud(out, 'glass', F, x - 1.9, x + 1.9, 8.85, 9.15, 0.05, 0.25, DOOR, { bottom: true, ends: false });
    }
    if (detail > 2) {
      pane(out, 'glass', F, arch(x, 1.55, 9.3, 9.3, 1.45, 6).slice(1, -1), 0.1, GLASS);
      flat(out, 'glass', F, x - 0.05, x + 0.05, 2.4, 8.8, 0.12, DARK);
      for (const s of [-1, 1]) for (const [y, Y] of [[2.9, 4.4], [4.9, 6.2], [6.6, 8.3]]) flat(out, 'glass', F, x + s * 0.95 - 0.5, x + s * 0.95 + 0.5, y, Y, 0.1, DARK);
    }
    const G = placedWall(F, 0);
    win(out, G, x, 14.9, 2.6, 5, detail, { head: 'round', color: TRIM, glass: GLASS, bar: BAR, frame: 0.35, depth: 0.22, bars: [2, 2], sill: false });
    win(out, G, x, 22, 2.2, 1.35, detail, { color: TRIM, glass: GLASS, bar: BAR, frame: 0.3, bars: [2, 0], sill: false });
    if (detail > 1) for (const s of [-1, 1]) {
      stud(out, 'trim', F, x + s * 1.95 - 0.2, x + s * 1.95 + 0.2, 14.9, 18.2, 0, 0.36, TRIM);
      figure(out, F.P(x + s * 1.95, 18.5, 0.3), 1.9, detail, { color: TRIM });
      if (detail > 2) flat(out, 'trim', F, x + s * 1.75 - 0.35, x + s * 1.75 + 0.35, 20.9, 23.5, 0.12, CARVED);
    }
    if (detail > 1) stud(out, 'trim', F, x - 1.7, x + 1.7, 14.1, 14.9, 0, 0.3, TRIM);
  }
  // Inscription, angels with wreaths and coats of arms on the attic.
  if (detail < 2) return;
  const A = facade([0, 15], [1, 0]),
    B = facade([0, 14.4], [1, 0]);
  sweep(out, 'trim', [[-9.1, 12.6], [-9.1, 15], [9.1, 15], [9.1, 12.6]], [[0, top - 0.5], [0.3, top - 0.2], [0.3, top], [-0.4, top]], TRIM, { closed: false });
  stud(out, 'trim', A, -9.1, 9.1, 28.1, 28.4, 0, 0.12, TRIM, { ends: false });
  for (const [y, w, n] of [[30.75, 7.9, 40], [30.05, 3.9, 22], [29.35, 2.3, 11]]) {
    if (detail < 3) flat(out, 'trim', A, -w, w, y, y + 0.4, 0.04, CARVED);
    else for (const i of range(n)) if ((i * 7) % 11 !== 3) flat(out, 'glass', A, -w + ((i + 0.12) * 2 * w) / n, -w + ((i + 0.78) * 2 * w) / n, y, y + 0.42, 0.05, LETTER);
  }
  both(out, (o) => {
    for (const x of [9.75, 13.85]) {
      block(o, 'trim', x - 0.6, 14.3, x + 0.6, 15.6, H.cornice, 28.7, TRIM);
      figure(o, [x, 28.7, 15], 3.2, detail, { color: TRIM });
      if (detail > 2) for (const s of [-1, 1]) face(o, 'trim', [[x + s * 0.15, 30.9, 14.75], [x + s * 1.05, 31.8, 14.6], [x + s * 0.85, 30.4, 14.65], [x + s * 0.2, 29.7, 14.8]], [0, 0, 1], TRIM);
    }
    if (detail > 2) hoop(o, 'trim', B, 11.8, 30, 0.75, 1, 0.42, 0.35, 10, CARVED);
    pane(o, 'trim', B, ring(11.8, 30, 0.75, 1, detail > 2 ? 10 : 6), 0.3, TRIM);
    if (detail > 2) block(o, 'trim', 11.3, 14.4, 12.3, 14.9, 31.2, 31.9, TRIM);
  });
}

/** Steps up to the doors between low walls, and the ramps for carriages with their balustrades. */
function steps(out, detail) {
  const F = facade([0, Z.center], [1, 0]);
  if (!detail) return block(out, 'stone', -9.6, Z.center, 9.6, 19, -1.5, 1.6, STEP);
  block(out, 'stone', -14.75, Z.center, 14.75, 17.4, -1.5, 2.4, STEP);
  stairs(out, 'stone', F, -10, 10, 0, 2.4, 2.8, 7.6, pick(detail, 1, 3, 7, 14), STEP);
  both(out, (o) => {
    const [z0, z1] = [17.4, 21.6];
    face(o, 'stone', [[10, 2.4, z0], [14.75, 2.4, z0], [14.75, 2.4, z1], [10, 2.4, z1]], UP, STEP);
    face(o, 'stone', [[14.75, 2.4, 16.2], [30, 0.02, 16.2], [30, 0.02, z1], [14.75, 2.4, z1]], UP, STEP);
    for (const [z, k] of [[z1, 1], [16.2, -1]]) face(o, 'stone', [[k > 0 ? 10 : 14.75, 2.4, z], [k > 0 ? 10 : 14.75, -1.2, z], [30, -1.2, z], [30, 0.02, z], [14.75, 2.4, z]].filter((_, i) => k > 0 || i !== 4), [0, 0, k], BASE);
    face(o, 'stone', [[10, -1.2, z0], [10, 2.4, z0], [10, 2.4, z1], [10, -1.2, z1]], [-1, 0, 0], BASE);
    face(o, 'stone', [[30, -1.2, 16.2], [30, 0.02, 16.2], [30, 0.02, z1], [30, -1.2, z1]], [1, 0, 0], BASE);
    for (const [z, Y] of [[z1, 1]]) {
      const top = (x) => (x < 14.75 ? 2.4 : 2.4 - ((x - 14.75) * 2.38) / 15.25) + Y;
      for (const [a, b] of [[10, 14.75], [14.75, 30]]) {
        for (const [d, k] of [[z, 1], [z - 0.35, -1]]) face(o, 'trim', [[a, top(a) - Y, d], [b, top(b) - Y, d], [b, top(b), d], [a, top(a), d]], [0, 0, k], TRIM);
        face(o, 'trim', [[a, top(a), z], [b, top(b), z], [b, top(b), z - 0.35], [a, top(a), z - 0.35]], UP, TRIM);
        if (detail > 2) for (const i of range(Math.round((b - a) / 0.5))) {
          const x = a + 0.3 + i * 0.5;
          if (x + 0.24 < b) face(o, 'trim', [[x, top(x) - 0.78, z + 0.03], [x + 0.22, top(x) - 0.8, z + 0.03], [x + 0.22, top(x) - 0.2, z + 0.03], [x, top(x) - 0.18, z + 0.03]], [0, 0, 1], SHADE);
        }
      }
      block(o, 'trim', 9.8, z - 0.6, 10.7, z + 0.2, -1.2, 3.7, TRIM);
      block(o, 'trim', 29.7, z - 0.6, 30.5, z + 0.2, -1.2, 1.4, TRIM);
    }
  });
}

/** The two courts and the roofs of the ranges: green sheet with strips of glass. */
function ranges(out, detail) {
  for (const s of [-1, 1]) {
    const hole = court(s).slice().reverse();
    sweep(out, 'stone', hole, [[0, -1], [0, H.cornice]], COURT);
    if (detail) sweep(out, 'trim', hole, [[0, H.cornice - 1], [0.5, H.cornice - 0.5], [0.5, H.cornice], [-0.2, H.cornice]], TRIM);
    if (detail) for (const i of range(4)) {
      const F = wallFace(hole[i], hole[(i + 1) % 4]),
        n = Math.round(F.length / 5.6);
      for (const k of range(n)) bay(out, F, ((k + 0.5) * F.length) / n, detail, { court: true });
      if (detail > 1) stud(out, 'trim', F, 0, F.length, H.belt, H.belt + 0.6, 0, 0.25, TRIM, { ends: false });
    }
    cap(out, 'stone', court(s), 0.15, STEP);
  }
  cap(out, 'copper', detail > 1 ? STEPPED : PLAIN, H.cornice - 0.05, SHEET, { holes: [court(-1), court(1)] });
  const o = { over: 0, thick: 0 },
    [y, Y] = [H.cornice - 0.1, 29.2];
  const lit = (x0, z0, x1, z1) => {
    hipRoof(out, 'copper', x0, z0, x1, z1, y, Y, SHEET, o);
    if (detail < 2) return;
    const long = x1 - x0 > z1 - z0,
      half = (long ? z1 - z0 : x1 - x0) / 2,
      m = long ? (z0 + z1) / 2 : (x0 + x1) / 2,
      [a, b] = long ? [x0 + half + 1, x1 - half - 1] : [z0 + half + 1, z1 - half - 1],
      rise = (Y - y) / half,
      n = Math.max(1, Math.round((b - a) / (detail > 2 ? 2 : 9)));
    if (b - a < 3) return;
    for (const s of [-1, 1]) for (const i of range(n)) {
      const [u, v] = [a + ((b - a) * i) / n + 0.08, a + ((b - a) * (i + 1)) / n - 0.08],
        p = (w, d) => (long ? [w, Y - d * rise + 0.06, m + s * d] : [m + s * d, Y - d * rise + 0.06, w]);
      face(out, 'glass', [p(u, 0.8), p(v, 0.8), p(v, 4.6), p(u, 4.6)], UP, SKY);
    }
  };
  for (const s of [-1, 1]) {
    for (const [z0, z1] of [[-8.6, 9.6], [-49, -31]]) lit(...(s > 0 ? [14.6, z0, 83, z1] : [-83, z0, -14.6, z1]));
    lit(...(s > 0 ? [65.6, -40, 83, 0] : [-83, -40, -65.6, 0]));
  }
  lit(-13, -53, 13, -14);
}

const ROT = Math.PI / 8,
  K = Math.cos(Math.PI / 8);
/** Rings of an octagon given by [height, distance of its faces]. */
const octagon = (out, slot, rows, color, o = {}) => lathe(out, slot, o.at ?? [0, 0], rows.map(([y, a]) => [y, a / K, a / K]), 8, color, { capTop: false, rotation: ROT, ...o });
/** The dome's outline as [height, distance of its faces]. */
const DOME = [[45.4, 8.7], [47.2, 8.45], [49, 7.75], [50.7, 6.5], [52.2, 4.85], [53.3, 3.2], [54, 1.95]];

/** The eight-sided drum with its arched windows, the slate dome with ribs and lights, lantern and Helios. */
function dome(out, detail) {
  const c = [0, 0],
    A = 8.85;
  octagon(out, 'stone', [[31.5, A + 0.35], [34.3, A + 0.35], ...(detail > 1 ? [[34.3, A]] : [])], STONE);
  octagon(out, 'stone', [[34.3, detail > 1 ? A : A + 0.35], [42.4, A]], STONE);
  octagon(out, 'trim', pick(detail, [[42.2, A], [43.7, A + 0.8], [43.7, A - 0.2]], [[42.2, A], [43.3, A + 0.8], [43.7, A + 0.8], [43.7, A - 0.2]], [[42.2, A], [42.5, A + 0.3], [43, A + 0.35], [43.4, A + 0.9], [43.7, A + 0.95], [43.7, A - 0.15]], [[42, A], [42.2, A + 0.25], [42.6, A + 0.25], [42.7, A + 0.4], [43.1, A + 0.45], [43.4, A + 0.9], [43.6, A + 1], [43.7, A + 1], [43.7, A - 0.15]]), TRIM);
  octagon(out, 'stone', [[43.7, A - 0.15], [45.4, A - 0.15]], STONE);
  if (detail) octagon(out, 'trim', [[45.1, A - 0.15], [45.35, A + 0.15], [45.5, A + 0.15], [45.5, 8.5]], TRIM);
  const rows = detail > 2 ? DOME : [DOME[0], DOME[2], DOME[4], DOME[6]];
  octagon(out, 'slate', rows, SLATE);
  for (const i of range(8)) {
    const F = tangent(c, A, i * 45),
      w = A * Math.tan(Math.PI / 8);
    if (!detail) { flat(out, 'glass', F, -1.35, 1.35, 35.7, 40.2, 0.15, GLASS); continue; }
    win(out, F, 0, 35.6, 2.7, 5, detail, { head: 'round', color: TRIM, glass: GLASS, bar: DARK, frame: 0.3, depth: 0.2, bars: [2, 2], sill: false });
    for (const s of [-1, 1]) stud(out, 'trim', F, s > 0 ? w - 0.75 : -w - 0.122, s > 0 ? w + 0.122 : -w + 0.75, 34.3, 42.1, 0, 0.3, TRIM, { top: false });
    if (detail < 2) continue;
    stud(out, 'trim', F, -1.7, 1.7, 34.7, 35.6, 0, 0.35, TRIM, { bottom: true });
    for (const s of [-1, 1]) {
      stud(out, 'trim', F, s * 1.95 - 0.2, s * 1.95 + 0.2, 34.9, 39.1, 0, 0.32, TRIM);
      if (detail < 3) continue;
      hoop(out, 'trim', F, s * 2.6, 37.2, 0.2, 0.3, 0.12, 0.14, 7, CARVED);
      for (const y of [35.6, 38.1]) flat(out, 'trim', F, s * 2.6 - 0.26, s * 2.6 + 0.26, y, y + 0.9, 0.1, CARVED);
      face(out, 'trim', [[1.3, 40.7], [1.75, 39.4], [2.8, 39.4], [2.8, 41.7], [0.5, 41.7]].map(([a, y]) => F.P(s * a, y, 0.14)), out3(F), CARVED);
    }
    const G = tangent(c, A - 0.15, i * 45);
    if (detail > 2) for (const j of range(4)) {
      const u = -2.4 + j * 1.6;
      pane(out, 'trim', G, [[u - 0.7, 44.9], ...bowed(0.7, 0.5, 4).map(([a, y]) => [u + a, 44.9 - y]), [u + 0.7, 44.9]].slice(1, -1).reverse(), 0.12, CARVED);
    }
    // The light in the middle of each slope.
    const D = tangent(c, 7.9, i * 45);
    stud(out, 'copper', D, -0.85, 0.85, 48.6, 50.4, -2.2, 0.25, RIB, { bottom: true });
    flat(out, 'glass', D, -0.42, 0.42, 48.95, 50.15, 0.3, DARK);
    if (detail > 2) {
      stud(out, 'copper', D, -1.1, 1.1, 48.4, 48.65, -1, 0.4, RIB, { bottom: true });
      face(out, 'copper', [D.P(-1.1, 50.4, 0.35), D.P(1.1, 50.4, 0.35), D.P(0, 51.1, 0.35)], out3(D), RIB);
      for (const s of [-1, 1]) face(out, 'copper', [D.P(s * 1.1, 50.4, 0.35), D.P(0, 51.1, 0.35), D.P(0, 51.1, -3), D.P(s * 1.1, 50.4, -2)], UP, RIB);
    }
  }
  // Ribs over the corners.
  if (detail) for (const i of range(8)) {
    const a = ROT + (i * Math.PI) / 4,
      p = ([y, r]) => [((r + 0.06) / K) * Math.cos(a), y + 0.05, ((r + 0.06) / K) * Math.sin(a)];
    const line = detail > 2 ? DOME : [DOME[0], DOME[2], DOME[4], DOME[6]];
    for (const j of range(line.length - 1)) {
      const [q, t] = [p(line[j]), p(line[j + 1])];
      if (detail > 1) beam(out, 'copper', q, t, 0.62, 0.3, RIB);
      else for (const s of [-1, 1]) face(out, 'copper', [q, t, ...[t, q].map(([x, y, z]) => [x * 1.005 - s * 0.42 * Math.sin(a), y, z * 1.005 + s * 0.42 * Math.cos(a)])], UP, RIB);
    }
    if (detail > 2) vase(out, [(9.05 / K) * Math.cos(a), (9.05 / K) * Math.sin(a)], 45.5, 1.3, detail, TRIM);
  }
  // Lantern.
  if (!detail) octagon(out, 'copper', [[54, 1.95], [57, 1.7], [58.7, 0.3], [62, 0.1]], RIB);
  else {
    octagon(out, 'copper', [[53.7, 2.35], [54, 2.35], [54.3, 2.05], [54.3, 1.5]], RIB);
    octagon(out, 'glass', [[54.2, 1.5], [56.6, 1.5]], DARK);
    octagon(out, 'copper', [[56.5, 1.5], [56.6, 2.05], [56.9, 2.05], [57.1, 1.75], [57.8, 1.3], [58.2, 0.6], [58.7, 0.5]], RIB, { capTop: true });
    for (const i of range(8)) {
      const a = ROT + (i * Math.PI) / 4,
        [x, z] = [1.72 * Math.cos(a), 1.72 * Math.sin(a)];
      beam(out, 'copper', [x, 54.3, z], [x, 56.6, z], 0.36, 0.36, RIB);
    }
    figure(out, [0, 58.7, 0], 2.7, detail, { slot: 'copper', color: BRONZE });
    if (detail > 1) {
      beam(out, 'copper', [-0.25, 60.8, 0], [-0.62, 62, 0.15], 0.17, 0.17, BRONZE);
      beam(out, 'copper', [0.25, 60.7, 0], [0.6, 59.8, 0.2], 0.17, 0.17, BRONZE);
      lathe(out, 'copper', [-0.62, 0.15], [[61.9, 0.08, 0.08], [62.2, 0.16, 0.16], [62.6, 0, 0]], 5, OCHRE);
    }
  }
}

/** One of the four open turrets round the dome, with a seated figure inside. */
function turret(out, detail) {
  const [w, y0, y1, y2] = [2.6, 34, 39.2, 41];
  block(out, 'stone', -w - 0.15, -w - 0.15, w + 0.15, w + 0.15, 31, y0, STONE);
  if (detail < 2) {
    for (const turn of [0, 90, 180, 270]) flat(placed(out, { turn }), 'glass', facade([0, w], [1, 0]), -1.2, 1.2, y0 + 0.2, 38.2, 0.1, DARK);
    sweep(out, 'stone', rect(-w, -w, w, w), [[0, y0], [0, y2]], STONE);
    if (detail) sweep(out, 'trim', rect(-w, -w, w, w), [[0, y1], [0.45, y1 + 0.5], [0, y1 + 0.55]], TRIM);
    return lathe(out, 'slate', [0, 0], [[y2, w * 1.35, w * 1.35], [42.6, w * 0.95, w * 0.95], [43.3, 0, 0]], 4, SLATE, { rotation: Math.PI / 4 });
  }
  const F = facade([0, w], [1, 0]),
    n = pick(detail, 1, 1, 2, 6),
    hole = arch(0, 1.25, y0 + 0.2, 37, 1.25, n);
  for (const turn of [0, 90, 180, 270]) {
    const o = placed(out, { turn });
    pierced(o, 'stone', F, -w, w, y0, y1, hole, 0, STONE);
    pierced(o, 'stone', F, -w + 0.65, w - 0.65, y0, y1, hole, -0.65, OCHRE, true);
    reveal(o, 'trim', F, hole, hole, 0, -0.65, TRIM);
    flat(o, 'trim', F, -1.25, 1.25, y0 + 0.2, y0 + 0.2, 0, TRIM);
    face(o, 'trim', [F.P(-1.25, y0 + 0.2, 0), F.P(1.25, y0 + 0.2, 0), F.P(1.25, y0 + 0.2, -0.65), F.P(-1.25, y0 + 0.2, -0.65)], UP, TRIM);
    // Curved gable over the cornice.
    const b = [[-w - 0.3, y1 + 0.55], ...bowed(w + 0.3, 1.15, pick(detail, 2, 2, 4, 8)).slice(1, -1).map(([a, y]) => [a, y1 + 0.55 + y]), [w + 0.3, y1 + 0.55]];
    pane(o, 'trim', F, b, 0.3, TRIM);
    for (const i of range(b.length - 1)) face(o, 'copper', [F.P(...b[i], 0.3), F.P(...b[i + 1], 0.3), F.P(...b[i + 1], -1), F.P(...b[i], -1)], UP, RIB);
    if (detail < 2) continue;
    for (const s of [-1, 1]) {
      stud(o, 'trim', F, s > 0 ? w - 0.72 : -w - 0.12, s > 0 ? w + 0.12 : -w + 0.72, y0, y1, 0, 0.14, TRIM, { top: false });
      if (detail > 2) stud(o, 'trim', F, s > 0 ? 1.25 : -1.9, s > 0 ? 1.9 : -1.25, 36.8, 37.05, 0, 0.2, TRIM, { bottom: true });
    }
    if (detail > 2) {
      reveal(o, 'trim', F, arch(0, 1.55, 37, 37, 1.55, n).slice(1, -1), arch(0, 1.27, 37, 37, 1.27, n).slice(1, -1), 0.12, 0.12, CARVED);
      const g = b.map(([a, y]) => [a * 0.82, y1 + 0.75 + (y - y1 - 0.55) * 0.72]);
      pane(o, 'trim', F, g, 0.34, CARVED);
    }
  }
  sweep(out, 'trim', rect(-w, -w, w, w), detail > 2 ? [[0, y1 - 0.1], [0.14, y1], [0.14, y1 + 0.2], [0.42, y1 + 0.35], [0.42, y1 + 0.55], [-0.6, y1 + 0.55]] : [[0, y1 - 0.1], [0.42, y1 + 0.35], [0.42, y1 + 0.55], [-0.6, y1 + 0.55]], TRIM);
  face(out, 'trim', [[-1.95, y1 - 0.02, -1.95], [1.95, y1 - 0.02, -1.95], [1.95, y1 - 0.02, 1.95], [-1.95, y1 - 0.02, 1.95]], DOWN, OCHRE);
  block(out, 'stone', -w + 0.1, -w + 0.1, w - 0.1, w - 0.1, y1 + 0.5, y2, STONE);
  const rows = detail > 2 ? [[y2, w + 0.1], [41.6, w * 0.93], [42.3, w * 0.72], [42.8, w * 0.42], [43, 0.15]] : [[y2, w + 0.1], [42.3, w * 0.72], [43, 0.15]];
  lathe(out, 'slate', [0, 0], rows.map(([y, a]) => [y, a * Math.SQRT2, a * Math.SQRT2]), 4, SLATE, { rotation: Math.PI / 4, capTop: false });
  if (detail > 1) {
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (const j of range(rows.length - 1)) beam(out, 'copper', [a * rows[j][1], rows[j][0] + 0.03, b * rows[j][1]], [a * rows[j + 1][1], rows[j + 1][0] + 0.03, b * rows[j + 1][1]], 0.28, 0.16, RIB);
    block(out, 'trim', -0.9, -0.9, 0.9, 0.9, y0, 34.9, TRIM);
    figure(out, [0, 34.9, 0], 2.2, detail, { color: TRIM });
  }
  vase(out, [0, 0], 42.9, 1.4, detail, RIB, 'copper');
}

function build(out, detail) {
  bands(out, detail);
  for (const w of WALLS) both(out, (o) => wall(o, w, detail));
  const rear = wallFace([9.2, Z.rear], [-9.2, Z.rear]);
  for (const i of range(3)) bay(out, rear, 3.07 + i * 6.13, detail);
  if (detail > 1) both(out, (o) => { for (const [x, z, k] of [[71.6, 14.3, 1], [74.3, 14.3, 1], [80.7, 14.3, 1], [83.4, 14.3, 1], [71.7, -54.1, 1], [74.4, -54.1, 1], [80.7, -54.1, 1], [83.4, -54.1, 1]]) figure(o, [x, H.rail, z * k], 2.7, detail, { color: TRIM }); });
  front(out, detail);
  steps(out, detail);
  ranges(out, detail);
  dome(out, detail);
  for (const [x, z] of [[-11.65, 11.65], [11.65, 11.65], [-11.65, -11.7], [11.65, -11.7]]) turret(placed(out, { x, z }), detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'trim', 'slate', 'copper', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const parts = { bands, walls: (o, d) => WALLS.forEach((w) => both(o, (p) => wall(p, w, d))), front, steps, ranges, dome, turret };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
