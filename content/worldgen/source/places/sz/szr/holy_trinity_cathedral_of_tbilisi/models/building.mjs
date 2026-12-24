/**
 * The Holy Trinity Cathedral of Tbilisi (Sameba, 1995-2004, architect Archil Mindiashvili): a cross-domed
 * church of honey-yellow sandstone whose west front climbs in four gabled tiers with half gables beside
 * them, each with raised blind arches; open arcaded porches at the west corners, three-sided apses ending
 * the transept and the choir, gabled side porches, and a twelve-sided drum of tall windows under a gilded
 * tent roof with dark glass strips and a great cross.
 *
 * Frame (footprint.json): the dome is the origin, +Z is the west front and +X the south. The plan is the
 * mapped one, drawn symmetric; heights come from the mapped parts and a camera fit of two photographs
 * (reference-observations.json) set to the published 86.1 m to the top of the cross.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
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
/** A string course: a molding with its underside up close, a strip of its color from the street. */
const course = (out, F, a, b, y, Y, d, detail, color, slot = 'trim') =>
  detail > 2 ? stud(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true }) : detail > 1 ? flat(out, slot, F, a, b, y, Y, 0.14, color) : null;
/** A prism standing on a wall, symmetric about `u`: `steps` is a list of [half width, y] from its foot to its top. */
function gablet2(out, slot, F, u, steps, d0, d1, color, { edge = color, back = true } = {}) {
  const P = F.P;
  for (let i = 0; i + 1 < steps.length; i++) {
    const [w, y] = steps[i],
      [W, Y] = steps[i + 1];
    if (Y - y > 1e-4) {
      face(out, slot, W < 1e-4 ? [P(u - w, y, d1), P(u + w, y, d1), P(u, Y, d1)] : w < 1e-4 ? [P(u, y, d1), P(u + W, Y, d1), P(u - W, Y, d1)] : [P(u - w, y, d1), P(u + w, y, d1), P(u + W, Y, d1), P(u - W, Y, d1)], out3(F), color);
      if (back) face(out, slot, W < 1e-4 ? [P(u - w, y, d0), P(u + w, y, d0), P(u, Y, d0)] : w < 1e-4 ? [P(u, y, d0), P(u + W, Y, d0), P(u - W, Y, d0)] : [P(u - w, y, d0), P(u + w, y, d0), P(u + W, Y, d0), P(u - W, Y, d0)], out3(F, -1), color);
    }
    if (Math.hypot(W - w, Y - y) < 1e-4) continue;
    quad4(out, slot, P(u + w, y, d1), P(u + w, y, d0), P(u + W, Y, d0), P(u + W, Y, d1), edge);
    quad4(out, slot, P(u - w, y, d0), P(u - w, y, d1), P(u - W, Y, d1), P(u - W, Y, d0), edge);
  }
  const [w, y] = steps.at(-1);
  if (w > 1e-4) quad4(out, slot, P(u - w, y, d1), P(u + w, y, d1), P(u + w, y, d0), P(u - w, y, d0), edge);
}
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });
/** An Orthodox cross standing on a ball, its arms along x. */
function orthodox(out, slot, [x, z], y, h, detail, color, { slant = false } = {}) {
  const t = Math.max(0.07, h * 0.028);
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y - 0.3, t * 1.4, t * 1.4], [y + h, t, t]], 3, color);
    if (detail) abox(out, slot, [x - h * 0.24, y + h * 0.56, z - t], [x + h * 0.24, y + h * 0.56 + t * 2.4, z + t], color);
    return;
  }
  turned(out, slot, [x, z], [[y - 0.2, t], [y + h * 0.05, h * 0.07], [y + h * 0.12, h * 0.07], [y + h * 0.17, t]], detail === 3 ? 8 : 5, color, { capTop: true });
  abox(out, slot, [x - t, y + h * 0.12, z - t], [x + t, y + h, z + t], color);
  abox(out, slot, [x - h * 0.25, y + h * 0.58, z - t * 0.8], [x + h * 0.25, y + h * 0.58 + t * 2, z + t * 0.8], color);
  if (detail < 3) return;
  abox(out, slot, [x - h * 0.1, y + h * 0.78, z - t * 0.8], [x + h * 0.1, y + h * 0.78 + t * 2, z + t * 0.8], color);
  if (slant) beam(out, slot, [x - h * 0.13, y + h * 0.4, z], [x + h * 0.13, y + h * 0.31, z], t * 2, t * 1.6, color);
}
/** The walls of a regular tower of `n` sides: face i as a facade, u = 0 at its middle. */
const faces = ([x, z], r, n, turn = 0) =>
  range(n).map((i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    return { ...facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), half: r * Math.sin(Math.PI / n) };
  });

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.15 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const STONE = rgb('e6cc9e'),
  TRIM = rgb('d9ba88'),
  CARVE = rgb('bd9a68'),
  GREY = rgb('8f8c86'),
  DEEP = rgb('6b563a'),
  PAVE = rgb('b3aea4'),
  BANDS = rgb('9c968c'),
  RISER = rgb('7f7b75'),
  WALL = rgb('a19d96');
const ROOF = rgb('4d5456'),
  EDGE = rgb('383d3f');
const GOLD = rgb('ecb840'),
  GOLD2 = rgb('c98f28'),
  STRIP = rgb('3a3a36');
const GLASS = rgb('333a40');

const FOOT = -1.2;

/** A raised blind arch on legs: moulded in two steps up close, a flat strip from the street. */
function band(out, F, u, low, spring, r, w, detail, { d = 0.28, field = null, color = TRIM } = {}) {
  if (detail < 1 || (detail < 2 && r < 2.6)) return;
  const n = pick(detail, 1, 2, 4, r > 2.6 ? 9 : 6),
    line = (e) => arch(u, r + e, low, spring, r + e, n);
  if (field) pane(out, 'stone', F, line(0), 0.03, field);
  if (detail < 3) return reveal(out, 'stone', F, line(w), line(0), detail < 2 ? 0.16 : d, detail < 2 ? 0.16 : d, color);
  const [a, b, c] = [line(w), line(w * 0.45), line(0)];
  reveal(out, 'stone', F, a, a, 0, d, color);
  reveal(out, 'stone', F, a, b, d, d, color);
  reveal(out, 'stone', F, b, b, d, d * 0.45, CARVE);
  reveal(out, 'stone', F, b, c, d * 0.45, d * 0.45, STONE);
  reveal(out, 'stone', F, c, c, d * 0.45, 0, CARVE);
  for (const s of [-1, 1]) stud(out, 'stone', F, u + s * (r + w / 2) - w * 0.75, u + s * (r + w / 2) + w * 0.75, spring - 0.45, spring - 0.05, 0, d + 0.12, color, { bottom: true });
  if (low > 0) for (const s of [-1, 1]) face(out, 'stone', [F.P(u + s * r, low, 0), F.P(u + s * (r + w), low, 0), F.P(u + s * (r + w), low, d), F.P(u + s * r, low, d)], DOWN, CARVE);
}

/** Half-octagon shafts side by side on a wall, on grey bases. */
function shafts(out, F, list, r, y, Y, detail, { base = false } = {}) {
  if (detail < 2) return;
  if (detail < 3) {
    const a = Math.min(...list) - r,
      b = Math.max(...list) + r;
    stud(out, 'stone', F, a, b, y, Y, 0, r * 0.7, TRIM, { top: false });
    if (base) stud(out, 'stone', F, a - 0.2, b + 0.2, y, 1.5, 0, r + 0.2, GREY);
    return;
  }
  for (const u of list) {
    const p = [[u - r, 0], [u - r * 0.55, r * 0.8], [u + r * 0.55, r * 0.8], [u + r, 0]];
    for (const i of range(3)) quad4(out, 'stone', F.P(p[i][0], y, p[i][1]), F.P(p[i + 1][0], y, p[i + 1][1]), F.P(p[i + 1][0], Y, p[i + 1][1]), F.P(p[i][0], Y, p[i][1]), i === 1 ? STONE : TRIM);
    stud(out, 'stone', F, u - r * 1.08, u + r * 1.08, Y - 0.5, Y, 0, r * 1.15, CARVE, { bottom: true });
    if (base) {
      stud(out, 'stone', F, u - r * 1.25, u + r * 1.25, y, 0.9, 0, r * 1.7, GREY);
      stud(out, 'stone', F, u - r * 1.05, u + r * 1.05, 0.9, 1.7, 0, r * 1.2, GREY);
    }
  }
}

/** The carved band under a sloping (or level) roof edge, from (a, ya) to (b, yb). */
function frieze(out, F, a, ya, b, yb, detail, { t = 0.85, d = 0.3 } = {}) {
  if (detail < 2) return;
  const P = F.P;
  quad4(out, 'stone', P(a, ya - t, d), P(b, yb - t, d), P(b, yb, d), P(a, ya, d), TRIM);
  if (detail < 3) return;
  face(out, 'stone', [P(a, ya - t, 0), P(b, yb - t, 0), P(b, yb - t, d), P(a, ya - t, d)], DOWN, CARVE);
  const n = Math.max(1, Math.round((b - a) / 0.95));
  for (const i of range(n)) {
    const u = a + ((b - a) * (i + 0.5)) / n,
      y = ya + ((yb - ya) * (i + 0.5)) / n - t * 0.55,
      s = (yb - ya) / (b - a);
    pane(out, 'stone', F, [[u - 0.36, y - 0.36 * s], [u, y + 0.24], [u + 0.36, y + 0.36 * s], [u, y - 0.24]], d + 0.05, CARVE);
  }
}

/** One roof plane on a gable line of facade F, from its high edge (a, ya) to its eave (b, yb), `back` meters deep. */
function slope(out, F, a, ya, b, yb, back, detail, { over = 0.5, front = 0.5 } = {}) {
  const s = (yb - ya) / Math.abs(b - a),
    k = Math.sign(b - a);
  const o = detail ? over : 0,
    f = detail ? front : 0,
    B = b + k * o,
    Y = yb + s * o,
    h = 0.3,
    P = F.P,
    side = [F.along[0] * k, 0, F.along[1] * k];
  face(out, 'roof', [P(a, ya, f), P(B, Y, f), P(B, Y, -back), P(a, ya, -back)], UP, ROOF);
  if (!detail) return;
  face(out, 'roof', [P(a, ya, f), P(B, Y, f), P(B, Y - h, f), P(a, ya - h, f)], out3(F), EDGE);
  face(out, 'roof', [P(B, Y, f), P(B, Y, -back), P(B, Y - h, -back), P(B, Y - h, f)], side, EDGE);
  if (detail < 2) return;
  face(out, 'roof', [P(a, ya - h, f), P(B, Y - h, f), P(B, Y - h, 0), P(a, ya - h, 0)], DOWN, EDGE);
  face(out, 'roof', [P(b, Y - h, 0), P(B, Y - h, 0), P(B, Y - h, -back), P(b, Y - h, -back)], DOWN, EDGE);
}

/** A round-headed window with a flat stone frame. */
const light = (out, F, u, low, w, h, detail, o = {}) =>
  (detail > 1 || o.big) && win(out, F, u, low, w, h, detail, { head: 'round', frame: 0.22, color: TRIM, shadow: CARVE, glass: GLASS, slot: 'stone', sill: false, bars: [1, Math.max(1, Math.round(h / 1.3))], bar: EDGE, ...o });

/** A carved roundel. */
function roundel(out, F, u, y, r, detail) {
  if (detail < 2) return;
  const n = detail > 2 ? 12 : 8;
  pane(out, 'stone', F, ring(u, y, r, r, n), 0.1, CARVE);
  if (detail > 2) {
    hoop(out, 'stone', F, u, y, r * 0.8, r * 0.8, r * 0.3, 0.24, n, TRIM);
    pane(out, 'stone', F, ring(u, y, r * 0.35, r * 0.35, 6), 0.2, STONE);
  }
}

/** A wall panel with open arches in it, dark behind; `list` holds [u, spring, r]. */
function openings(out, F, a, b, y, Y, list, detail, deep = 2.4) {
  if (detail < 2) {
    flat(out, 'stone', F, a, b, y, Y, 0, STONE);
    if (detail) for (const [u, spring, r] of list) pane(out, 'stone', F, arch(u, r, 0.3, spring, r, 2), 0.12, DEEP);
    return;
  }
  let from = a;
  list.forEach(([u, spring, r], i) => {
    const to = i + 1 < list.length ? (u + r + list[i + 1][0] - list[i + 1][2]) / 2 : b,
      n = detail > 2 ? 6 : 3;
    const hole = arch(u, r, 0.3, spring, r, n);
    pierced(out, 'stone', F, from, to, y, Y, hole, 0, STONE);
    reveal(out, 'stone', F, hole, hole, 0, -deep, CARVE);
    quad4(out, 'stone', F.P(u - r, 0.3, 0), F.P(u + r, 0.3, 0), F.P(u + r, 0.3, -deep), F.P(u - r, 0.3, -deep), GREY);
    pane(out, 'stone', F, hole, -deep, DEEP);
    band(out, F, u, 0.3, spring, r + 0.03, 0.55, detail);
    from = to;
  });
}

/** The west front's tiers, south half (+X); `both` mirrors it. */
function westHalf(out, detail) {
  const at = (z) => facade([0, z], [1, 0]),
    side = (x, z) => facade([x, z], [0, -1]);
  const wall = (F, pts, dir = out3(F)) => face(out, 'stone', pts.map(([u, y, d = 0]) => F.P(u, y, d)), dir, STONE);

  // 1: the porch block, its gable (half) and flank
  const A = at(42.3),
    B = at(41.3),
    As = side(6.7, 42.3),
    Bs = side(11.6, 41.3);
  slope(out, A, 0, 18, 6.7, 13.6, 8.9, detail);
  flat(out, 'stone', As, 0, 8.8, detail ? 12 : FOOT, 13.6, 0, STONE);
  if (detail) flat(out, 'stone', As, 0, 1, FOOT, 12, 0, STONE);
  wall(B, [[6.7, FOOT], [11.6, FOOT], [11.6, 9.6], [6.7, 12.6]]);
  slope(out, B, 6.7, 12.6, 11.6, 9.6, 7.9, detail);
  flat(out, 'stone', Bs, 0, 7.8, FOOT, 9.6, 0, STONE);
  frieze(out, A, 0.02, 17.7, 6.7, 13.3, detail);
  frieze(out, B, 6.7, 12.3, 11.6, 9.3, detail);
  frieze(out, Bs, 0, 9.4, 7.8, 9.4, detail, { t: 0.6 });
  frieze(out, As, 0.3, 13.4, 8.8, 13.4, detail, { t: 0.6 });
  shafts(out, A, [5.4, 6.2], 0.36, FOOT, 11.6, detail, { base: true });
  shafts(out, B, [10.4, 11.15], 0.34, FOOT, 7, detail, { base: true });
  shafts(out, Bs, [0.45, 1.2], 0.34, FOOT, 7, detail, { base: true });
  band(out, A, 4.1, 5.6, 9.9, 0.8, 0.36, detail);
  light(out, A, 4.1, 9.1, 0.5, 1.1, detail);
  band(out, B, 8.8, 1.5, 6.9, 1.35, 0.55, detail);
  light(out, B, 8.8, 2.9, 0.8, 4.4, detail);
  for (const u of [3, 5.9]) {
    band(out, Bs, u, 1.5, 6, 1, 0.4, detail);
    light(out, Bs, u, 2.6, 0.7, 3.6, detail);
  }

  // 2: the second gable (half) and the long half gable beside it
  const C = at(33.5),
    Cs = side(7.85, 33.5),
    D = side(17, 33.5);
  slope(out, C, 0, 30, 7.85, 25.1, 7.1, detail);
  flat(out, 'stone', Cs, 0, 7, 20, 25.1, 0, STONE);
  wall(C, [[7.85, FOOT], [17, FOOT], [17, 15], [7.85, 20.5]]);
  slope(out, C, 7.85, 20.5, 17, 15, 56.6, detail);
  flat(out, 'stone', D, 0, 3.1, FOOT, 15, 0, STONE);
  flat(out, 'stone', D, 3.1, 56.6, 7, 15, 0, STONE);
  frieze(out, C, 0.02, 29.7, 7.85, 24.8, detail);
  frieze(out, C, 7.85, 20.2, 17, 14.7, detail);
  frieze(out, Cs, 0, 24.9, 7, 24.9, detail, { t: 0.6 });
  shafts(out, C, [15.8, 16.55], 0.36, FOOT, 11, detail, { base: true });
  shafts(out, D, [0.45, 1.2], 0.36, FOOT, 11, detail, { base: true });
  shafts(out, C, [7.45], 0.3, 18, 23.4, detail);
  band(out, C, 9.2, 12, 13.8, 1.55, 0.55, detail);
  light(out, C, 9.2, 12, 0.7, 2.1, detail);
  band(out, C, 13.7, 1.5, 10.7, 1.55, 0.6, detail);
  light(out, C, 13.7, 7.4, 0.8, 3.7, detail);
  light(out, C, 13.7, 2.4, 0.7, 2.6, detail);
  roundel(out, C, 1e-3 + 15.9, 12.4, 0.45, detail);

  // 3: the wide body's half gable
  const G = at(26.5),
    Gs = side(16.85, 26.5);
  wall(G, [[7.85, 20.5], [16.85, 15.1], [16.85, 23.1], [7.85, 28.6]]);
  slope(out, G, 7.85, 28.6, 16.85, 23.1, 49.6, detail);
  flat(out, 'stone', Gs, 0, 49.6, 14.8, 23.1, 0, STONE);
  frieze(out, G, 7.85, 28.3, 16.85, 22.8, detail);
  frieze(out, Gs, 0, 22.9, 19, 22.9, detail, { t: 0.6 });
  frieze(out, Gs, 34, 22.9, 49.6, 22.9, detail, { t: 0.6 });
  shafts(out, G, [16.4], 0.32, 15.4, 21.4, detail);
  band(out, G, 11.3, 19.4, 20.4, 2.55, 0.65, detail);
  roundel(out, G, 11.3, 20.7, 0.75, detail);
  for (const u of [4.6, 12.2, 38, 45]) {
    band(out, Gs, u, 15.6, 18.6, 2.45, 0.6, detail);
    for (const i of range(4)) light(out, Gs, u - 1.5 + i, 15.9, 0.45, 2.7, detail, { frame: 0.14, bars: [0, 1] });
  }

  // 4: the nave: its gable (half) and side wall
  const H = at(26.5),
    Hs = side(7.85, 26.5);
  slope(out, H, 0, 42.7, 7.85, 37.6, 49.6, detail);
  flat(out, 'stone', Hs, 0, 49.6, 28, 37.6, 0, STONE);
  frieze(out, H, 0.02, 42.4, 7.85, 37.3, detail);
  frieze(out, Hs, 0, 37.4, 14.6, 37.4, detail, { t: 0.6 });
  shafts(out, H, [7.45], 0.32, 30, 35.6, detail);
  shafts(out, Hs, [0.4], 0.32, 29, 35.6, detail);
  for (const u of [4.2, 10.6]) {
    band(out, Hs, u, 29.4, 32.2, 2.3, 0.6, detail);
    for (const s of [-1, 1]) light(out, Hs, u + s * 0.75, 30, 0.6, 2.4, detail, { frame: 0.16 });
    if (detail > 1) roundel(out, Hs, u, 33.4, 0.42, detail);
  }

  // the open porch at the corner
  const W = facade([17, 30.4], [1, 0]),
    S = side(22.7, 30.4);
  openings(out, W, 0, 5.7, FOOT, 6, [[2.75, 2.5, 1.95]], detail, 1.7);
  wall(W, [[0, 6], [5.7, 6], [5.7, 10.4], [0, 13.4]]);
  slope(out, W, 0, 13.4, 5.7, 10.4, 18.4, detail);
  openings(out, S, 0, 18.4, FOOT, 6, [[4.4, 2.7, 1.9], [9.5, 2.7, 1.9], [14.6, 2.7, 1.9]], detail, 2);
  flat(out, 'stone', S, 0, 18.4, 6, 10.4, 0, STONE);
  frieze(out, W, 0, 13.1, 5.7, 10.1, detail);
  frieze(out, S, 0, 10.2, 18.4, 10.2, detail, { t: 0.6 });
  shafts(out, W, [5.35], 0.34, FOOT, 7.6, detail, { base: true });
  shafts(out, S, [0.4, 1.15, 17.9], 0.34, FOOT, 7.6, detail, { base: true });
  if (detail > 1) {
    for (const i of range(3)) light(out, W, 1.6 + i * 1.15, 6.8, 0.5, 1.2, detail, { bars: [0, 1] });
    for (const i of range(detail > 2 ? 9 : 0)) band(out, S, 2.8 + i * 1.65, 7.2, 8.5, 0.52, 0.22, 2, { d: 0.18, field: CARVE });
  }
}

/** The blocks along one side: around the apse and the gabled side porch (drawn on +X, mirrored). */
function sideHalf(out, detail) {
  const side = (x, z) => facade([x, z], [0, -1]);
  const wall = (F, pts, color = STONE) => face(out, 'stone', pts.map(([u, y, d = 0]) => F.P(u, y, d)), out3(F), color);
  const W = facade([17, 12.2], [1, 0]),
    S = side(26.4, 12.2),
    E = facade([26.4, -12.6], [-1, 0]);
  wall(W, [[0, FOOT], [9.4, FOOT], [9.4, 7.8], [0, 13.1]]);
  wall(E, [[0, FOOT], [9.4, FOOT], [9.4, 13.1], [0, 7.8]]);
  slope(out, W, 0, 13.1, 9.4, 7.8, 24.8, detail);
  flat(out, 'stone', S, 0, 24.8, FOOT, 7.8, 0, STONE);
  frieze(out, W, 0, 12.8, 9.4, 7.5, detail);
  frieze(out, S, 0, 7.6, 5.4, 7.6, detail, { t: 0.55 });
  frieze(out, S, 19.4, 7.6, 24.8, 7.6, detail, { t: 0.55 });
  shafts(out, W, [8.95], 0.34, FOOT, 5.8, detail, { base: true });
  shafts(out, S, [0.45, 24.3], 0.34, FOOT, 5.8, detail, { base: true });
  band(out, W, 7, 1.5, 4, 1.25, 0.45, detail);
  roundel(out, W, 7, 3.9, 0.6, detail);
  for (const u of [2.9, 21.9]) {
    band(out, S, u, 1.5, 4, 1.3, 0.45, detail);
    light(out, S, u, 2, 0.7, 2.6, detail);
  }

  // the wing beside the choir
  const V = facade([23.7, -19.8], [-1, 0]),
    T = side(23.7, -12.6);
  wall(V, [[0, FOOT], [6.7, FOOT], [6.7, 13.4], [0, 9.9]]);
  slope(out, V, 6.7, 13.4, 0, 9.9, 7.2, detail);
  flat(out, 'stone', T, 0, 7.2, FOOT, 9.9, 0, STONE);
  frieze(out, V, 0, 9.6, 6.7, 13.1, detail);
  frieze(out, T, 0, 9.7, 7.2, 9.7, detail, { t: 0.55 });
  shafts(out, V, [0.45], 0.34, FOOT, 7.8, detail, { base: true });
  band(out, V, 3.4, 1.5, 6.4, 1.4, 0.5, detail);
  light(out, V, 3.4, 2.6, 0.8, 4, detail);
  band(out, T, 3.6, 1.5, 6, 1.4, 0.5, detail);
  light(out, T, 3.6, 2.6, 0.8, 3.8, detail);

  // the gabled side porch and its lower entrance
  for (const [x0, x1, hw, ridgeY, eave, r, spring] of [[26.4, 30.4, 6.7, 14.5, 10.5, 1.9, 2.8], [30.4, 32.2, 3.6, 8.4, 6.2, 1.5, 2.6]]) {
    const F = facade([x1, 0], [0, -1]);
    const last = x1 > 31;
    if (last) openings(out, F, -hw, hw, FOOT, eave, [[0, spring, r]], detail);
    else flat(out, 'stone', F, -hw, hw, FOOT, eave, 0, STONE);
    face(out, 'stone', [F.P(-hw, eave, 0), F.P(hw, eave, 0), F.P(0, ridgeY, 0)], out3(F), STONE);
    for (const k of [-1, 1]) {
      slope(out, F, 0, ridgeY, k * hw, eave, x1 - x0 + (last ? 0 : 1.2), detail);
      const Q = k > 0 ? facade([x1, -hw], [-1, 0]) : facade([x0, hw], [1, 0]);
      flat(out, 'stone', Q, 0, x1 - x0, FOOT, eave, 0, STONE);
      frieze(out, F, k < 0 ? -hw : 0.02, k < 0 ? eave - 0.3 : ridgeY - 0.3, k < 0 ? 0 : hw, k < 0 ? ridgeY - 0.3 : eave - 0.3, detail);
      if (last) continue;
      frieze(out, Q, 0, eave - 0.2, x1 - x0, eave - 0.2, detail, { t: 0.55 });
      band(out, Q, 2, 1.5, 6, 1, 0.4, detail);
      shafts(out, F, k < 0 ? [-6.3, -5.55] : [5.55, 6.3], 0.34, FOOT, 8.4, detail, { base: true });
      band(out, F, k * 4.55, 1.5, 6, 0.45, 0.3, detail);
    }
    if (!last) {
      band(out, F, 0, 9.2, 10.4, 1.6, 0.5, detail);
      for (const i of [-1, 0, 1]) light(out, F, i * 0.95, 9.3, 0.5, i ? 1.4 : 1.8, detail, { bars: [0, 1] });
    }
  }

  // small blocks in the angles between the nave and the transept
  for (const s of [1, -1]) {
    const z = (d) => s * d;
    const F = s > 0 ? facade([7.85, 12], [1, 0]) : facade([12.4, -12], [-1, 0]);
    flat(out, 'stone', F, 0, 4.55, 27, 38.9, 0, STONE);
    const K = s > 0 ? facade([12.4, 12], [0, -1]) : facade([12.4, -7.4], [0, -1]);
    flat(out, 'stone', K, 0, 4.6, 24, 38.9, 0, STONE);
    face(out, 'roof', [[7.85, 41.8, z(12.4)], [8.6, 41.8, z(8)], [12.9, 38.7, z(7.4)], [12.9, 38.7, z(12.5)]], [1, 1, 0], ROOF);
    face(out, 'stone', [[7.85, 38.9, z(12)], [12.4, 38.9, z(12)], [7.85, 41.6, z(12)]], [0, 0, s], STONE);
    light(out, F, 2.4, 32.5, 1, 5, detail);
    light(out, K, 2.3, 32.5, 1, 5, detail);
    if (detail) {
      face(out, 'roof', [[12.9, 38.7, z(7.4)], [12.9, 38.7, z(12.5)], [12.9, 38.4, z(12.5)], [12.9, 38.4, z(7.4)]], [1, 0, 0], EDGE);
      face(out, 'roof', [[7.85, 41.8, z(12.4)], [12.9, 38.7, z(12.4)], [12.9, 38.4, z(12.4)], [7.85, 41.5, z(12.4)]], [0, 0, s], EDGE);
    }
    // the lower lean-to against the transept wall
    const L = s > 0 ? facade([9, 10.8], [1, 0]) : facade([16.4, -10.8], [-1, 0]);
    flat(out, 'stone', L, 0, 7.4, 22.5, 28.1, 0, STONE);
    face(out, 'stone', [[16.4, 22.5, z(10.8)], [16.4, 28.1, z(10.8)], [16.4, 30.2, z(7.4)], [16.4, 22.5, z(7.4)]], [1, 0, 0], STONE);
    face(out, 'roof', [[9, 28, z(11.2)], [16.8, 28, z(11.2)], [16.8, 30.3, z(7.4)], [9, 30.3, z(7.4)]], [0, 1, 0], ROOF);
    if (detail > 1) face(out, 'roof', [[9, 28, z(11.2)], [16.8, 28, z(11.2)], [16.8, 27.7, z(11.2)], [9, 27.7, z(11.2)]], [0, 0, s], EDGE);
  }
}

/** An arm ending in a three-sided apse, drawn toward +Z: half width, straight walls z0..z1, tip at z2. */
function apse(out, detail, { hw, z0, z1, z2, tip, low, eave, top, arm = null }) {
  const pts = [[-hw, z1], [-tip, z2], [tip, z2], [hw, z1]];
  if (arm) {
    for (const s of [-1, 1]) {
      const F = s > 0 ? facade([hw, z1], [0, -1]) : facade([-hw, z0], [0, 1]);
      flat(out, 'stone', F, 0, z1 - z0, 12, arm[0], 0, STONE);
      const G = facade([0, z1], [1, 0]);
      slope(out, G, 0, arm[1], s * hw, arm[0], z1 - z0, detail, { front: 0.1 });
      frieze(out, F, 0, arm[0] - 0.2, z1 - z0, arm[0] - 0.2, detail, { t: 0.55 });
      shafts(out, F, [s > 0 ? 0.6 : z1 - z0 - 0.6], 0.45, 14, arm[0] - 0.8, detail);
    }
    face(out, 'stone', [[-hw, eave - 0.6, z1], [hw, eave - 0.6, z1], [hw, arm[0], z1], [0, arm[1], z1], [-hw, arm[0], z1]], [0, 0, 1], STONE);
  }
  const over = detail ? offset(pts, 0.55, false) : pts,
    crown = [0, top, z1 + 0.05];
  for (const i of range(3)) {
    const [a, b] = [pts[i], pts[i + 1]],
      F = wallFace(a, b),
      m = F.length / 2;
    flat(out, 'stone', F, 0, F.length, low, eave, 0, STONE);
    const [p, q] = [over[i], over[i + 1]];
    face(out, 'roof', [[p[0], eave - 0.1, p[1]], [q[0], eave - 0.1, q[1]], crown], UP, ROOF);
    if (detail) {
      quad4(out, 'roof', [p[0], eave - 0.45, p[1]], [q[0], eave - 0.45, q[1]], [q[0], eave - 0.1, q[1]], [p[0], eave - 0.1, p[1]], EDGE);
      face(out, 'roof', [[p[0], eave - 0.45, p[1]], [q[0], eave - 0.45, q[1]], [b[0], eave - 0.45, b[1]], [a[0], eave - 0.45, a[1]]], DOWN, EDGE);
    }
    frieze(out, F, 0, eave - 0.4, F.length, eave - 0.4, detail, { t: 0.7 });
    if (detail > 1) for (const k of range(detail > 2 ? 7 : 0)) stud(out, 'stone', F, m - 2.1 + k * 0.7 - 0.2, m - 2.1 + k * 0.7 + 0.2, eave - 3, eave - 2.3, 0, 0.2, CARVE, { bottom: true });
    if (detail > 1) course(out, F, 0, F.length, eave - 3.3, eave - 3.05, 0.2, detail, TRIM, 'stone');
    band(out, F, m, low + 2, 28, Math.min(1.55, m - 1.4), 0.6, Math.max(detail, detail ? 2 : 0) === 2 && detail < 2 ? 1 : detail, { d: 0.4 });
    if (detail === 1) reveal(out, 'stone', F, arch(m, 2, low + 2, 28, 2, 1), arch(m, 1.4, low + 2, 28, 1.4, 1), 0.2, 0.2, CARVE);
    if (detail > 1) for (const s of [-1, 0, 1]) light(out, F, m + s * 0.85, 14.6, 0.5, s ? 5.2 : 6.2, detail, { frame: 0.14, bars: [0, 4] });
    shafts(out, F, [0.32, 0.95], 0.3, low, eave - 3.3, detail);
    shafts(out, F, [F.length - 0.95, F.length - 0.32], 0.3, low, eave - 3.3, detail);
  }
}

/** The east end's flat walls beside the main apse, one half. */
function eastHalf(out, detail) {
  const F = facade([0, 23.1], [1, 0]);
  const wall = (pts) => face(out, 'stone', pts.map(([u, y]) => F.P(u, y, 0)), out3(F), STONE);
  wall([[7.6, FOOT], [17, FOOT], [17, 15], [7.6, 20.65]]);
  wall([[7.6, 20.6], [16.85, 15.1], [16.85, 23.1], [7.6, 28.75]]);
  face(out, 'stone', [F.P(0, 34, 0), F.P(7.85, 34, 0), F.P(7.85, 37.6, 0), F.P(0, 42.7, 0)], out3(F), STONE);
  frieze(out, F, 7.85, 20.2, 17, 14.7, detail);
  frieze(out, F, 7.85, 28.3, 16.85, 22.8, detail);
  frieze(out, F, 0.02, 42.4, 7.85, 37.3, detail);
  band(out, F, 12.2, 1.5, 9.5, 1.9, 0.6, detail);
  light(out, F, 12.2, 3.5, 1, 6.6, detail);
  band(out, F, 11.6, 16.8, 19.6, 2.1, 0.6, detail);
  light(out, F, 11.6, 17.2, 0.9, 3.4, detail);
  shafts(out, F, [15.8, 16.55], 0.36, FOOT, 11, detail, { base: true });
}

/** The west middle: gable fronts drawn whole, their windows, and the arched porch. */
function westMiddle(out, detail) {
  const A = facade([0, 42.3], [1, 0]),
    C = facade([0, 33.5], [1, 0]),
    G = facade([0, 26.5], [1, 0]);
  const gable = (F, hw, foot, eave, top) => face(out, 'stone', [[-hw, foot], [hw, foot], [hw, eave], [0, top], [-hw, eave]].map(([u, y]) => F.P(u, y, 0)), out3(F), STONE);
  gable(A, 6.7, FOOT, 13.6, 18);
  gable(C, 7.85, 12.4, 25.1, 30);
  gable(G, 7.85, 24.8, 37.6, 42.7);
  band(out, A, 0, 8.4, 11.4, 1.85, 0.7, detail);
  if (detail > 1) {
    for (const s of [-1, 0, 1]) light(out, A, s * 1.15, 8.7, 0.6, s ? 2.3 : 2.8, detail);
    relief(out, A, -0.75, 0.75, 11.9, 12.9, detail, { color: TRIM, dark: CARVE, light: STONE, slot: 'stone', frame: CARVE });
    roundel(out, A, 0, 7.5, 0.55, detail);
  }
  band(out, C, 0, 19.3, 20.4, 4.1, 0.75, detail);
  roundel(out, C, 0, 23.4, 0.6, detail);
  if (detail > 1) {
    for (const s of [-1, 1]) light(out, C, s * 1.7, 18.5, 1, 3.2, detail, { frame: 0.35 });
    flat(out, 'stone', C, -0.22, 0.22, 18.6, 22.7, 0.14, TRIM);
  } else if (detail) for (const s of [-1, 1]) flat(out, 'glass', C, s * 1.7 - 0.5, s * 1.7 + 0.5, 18.5, 21.5, 0.12, GLASS);
  band(out, G, 0, 31.8, 33, 4, 0.75, detail);
  if (detail > 1) for (const s of [-1, 0, 1]) light(out, G, s * 1.9, 30.5, 0.9, s ? 2.1 : 2.6, detail, { frame: 0.3 });

  // the arched porch: a wide arch between two small ones
  const P = facade([0, 45], [1, 0]);
  if (!detail) return block(out, 'stone', -5.6, 42.3, 5.6, 44.9, FOOT, 4.6, STONE);
  const n = pick(detail, 2, 3, 5, 9);
  for (const [u, r, R, spring] of [[-4.05, 1.25, 1.75, 2.8], [4.05, 1.25, 1.75, 2.8], [0, 2.2, 2.95, 3.3]]) {
    const inner = arch(u, r, 0.3, spring, r, n),
      outer = arch(u, R, 0.3, spring, R, n);
    reveal(out, 'stone', P, outer, inner, 0, 0, TRIM);
    reveal(out, 'stone', P, outer, outer, -2.7, 0, STONE);
    if (detail > 1) reveal(out, 'stone', P, inner, inner, 0, -2.7, CARVE);
    pane(out, 'stone', P, inner, -2.6, DEEP);
    if (detail > 2) {
      const a = arch(u, r + 0.18, spring, spring, r + 0.18, n).slice(1, -1),
        b = arch(u, R - 0.16, spring, spring, R - 0.16, n).slice(1, -1);
      reveal(out, 'stone', P, b, b, 0, 0.12, CARVE);
      reveal(out, 'stone', P, b, a, 0.12, 0.12, TRIM);
      for (const s of [-1, 1]) stud(out, 'stone', P, u + (s * (r + R)) / 2 - 0.42, u + (s * (r + R)) / 2 + 0.42, spring - 0.5, spring, -0.4, 0.2, CARVE, { bottom: true });
      for (const s of [-1, 1]) stud(out, 'stone', P, u + (s * (r + R)) / 2 - 0.45, u + (s * (r + R)) / 2 + 0.45, FOOT, 1.4, -0.4, 0.24, GREY);
    }
  }
  if (detail > 1) for (const u of [-0.75, 0.75]) flat(out, 'glass', P, u - 0.7, u + 0.7, 0.3, 3, -2.5, rgb('4a3423'));
  stairs(out, 'stone', P, -6.6, 6.6, 0, 0.3, 0, 1.6, detail > 2 ? 2 : 1, GREY);
  quad4(out, 'stone', P.P(-6.6, 0.3, 0), P.P(6.6, 0.3, 0), P.P(6.6, 0.3, -2.7), P.P(-6.6, 0.3, -2.7), GREY);
}

/** The dome: pedestal with gablets, twelve-sided drum, cornice, gilded tent roof and cross. */
function dome(out, detail) {
  const at = [0, 0],
    n = pick(detail, 6, 12, 12, 12),
    turn = Math.PI / n,
    r = 9.6;
  const eight = range(8).map((i) => {
    const a = ((i + 0.5) / 8) * 2 * Math.PI;
    return [11.6 * Math.cos(a), 11.6 * Math.sin(a)];
  });
  if (detail) {
    const plan = outwardRing(eight);
    sweep(out, 'stone', plan, [[0, 36], [0, 43.4]], STONE);
    sweep(out, 'roof', plan, [[0.25, 43.2], [0.25, 43.5], [-2.2, 44.9]], ROOF);
    for (const i of range(4)) {
      const F = tangent(at, 10.72, 45 + i * 90);
      gablet2(out, 'stone', F, 0, [[2.5, 41], [2.5, 44.3], [0, 46.1]], -2.4, 0.45, STONE, { edge: EDGE, back: false });
      band(out, { ...F, P: (u, y, d) => F.P(u, y, d + 0.45) }, 0, 41.6, 43.2, 1.35, 0.4, detail);
    }
  }
  tower(out, 'stone', at, r, n, detail ? 43 : 36, 65, STONE, { rotation: turn, top: false });
  const cornice = pick(detail, null, [[60.6, 9.65], [65.4, 10.9]], [[60.4, 9.62], [60.8, 9.95], [62.2, 10], [62.5, 10.3], [64.2, 10.4], [65.4, 10.95]], [[60.2, 9.62], [60.4, 9.85], [60.8, 9.95], [62.1, 9.95], [62.2, 10.2], [62.5, 10.3], [64, 10.35], [64.2, 10.55], [64.8, 10.7], [65.4, 10.95]]);
  if (cornice) turned(out, 'stone', at, cornice, n, TRIM, { rotation: turn });
  if (detail) turned(out, 'roof', at, [[45, 10.1], [45.35, 10.1], [45.8, 9.6]], n, GREY, { rotation: turn });
  for (const [i, F] of faces(at, r, n, turn).entries()) {
    if (detail < 2) {
      flat(out, 'glass', F, -0.75, 0.75, 46.4, 57.8, 0.12, GLASS);
      continue;
    }
    win(out, F, 0, 46.4, 1.45, 11.6, detail, { head: 'round', frame: 0.3, color: TRIM, shadow: CARVE, glass: GLASS, slot: 'stone', sill: false, bars: [1, 7], bar: EDGE });
    band(out, F, 0, 45.8, 57.2, 1.15, 0.35, detail, { d: 0.42 });
    for (const s of [-1, 1]) {
      shafts(out, F, [s * 1.92], 0.2, 45.8, 57.6, detail);
      band(out, F, s * 2.42, 45.8, 57.6, 0.02, 0.3, 2, { d: 0.3, color: detail > 2 ? CARVE : TRIM });
    }
    if (detail < 3) continue;
    const H = faces(at, 9.95, n, turn)[i],
      K = faces(at, 10.33, n, turn)[i];
    for (const k of range(8)) {
      const u = -H.half + (2 * H.half * (k + 0.5)) / 8;
      pane(out, 'stone', H, [[u - 0.26, 60.95], [u - 0.26, 61.6], [u, 61.95], [u + 0.26, 61.6], [u + 0.26, 60.95]], 0.06, CARVE);
      pane(out, 'stone', K, [[u - 0.3, 63.2], [u, 63.7], [u + 0.3, 63.2], [u, 62.7]], 0.07, CARVE);
    }
  }
  // the tent roof: each face folds up at the middle of its eave
  const R = 11.05,
    top = 78.9;
  if (!detail) turned(out, 'gold', at, [[65, 10.6], [top, 0.3]], 8, GOLD);
  else
    for (const i of range(12)) {
      const p = (k, q, y) => [q * Math.cos(turn + (k * Math.PI) / 6), y, q * Math.sin(turn + (k * Math.PI) / 6)];
      const [a, b] = [p(i, R, 65.2), p(i + 1, R, 65.2)],
        [A, B] = [p(i, 0.55, top), p(i + 1, 0.55, top)];
      const mid = (q, w, t, up) => q.map((v, j) => v + (w[j] - v) * t + (j === 1 ? up : 0));
      const m = mid(a, b, 0.5, 1.1),
        M = mid(A, B, 0.5, 0);
      const dir = [m[0], 8, m[2]];
      face(out, 'gold', [a, m, M, A], dir, GOLD);
      face(out, 'gold', [m, b, B, M], dir, GOLD);
      face(out, 'gold', [a, b, m], [m[0], 0, m[2]], GOLD2);
      const on = (s, t, h) => {
        const lo = mid(a, b, 0.5 + s, 1.1 * (1 - Math.abs(s) * 2)),
          hi = mid(A, B, 0.5 + s, 0);
        const v = lo.map((q, j) => q + (hi[j] - q) * t),
          k = 1 + h / 11;
        return [v[0] * k, v[1] + h, v[2] * k];
      };
      for (const s of detail > 1 ? [-1, 1] : [-1, 1]) face(out, detail > 1 ? 'glass' : 'glass', [on(0, 0.05, 0.08), on(s * 0.17, 0.05, 0.08), on(s * 0.17, 0.66, 0.08), on(0, 0.66, 0.08)], dir, STRIP);
      if (detail > 2) {
        strut(out, 'gold', on(-0.5, 0.01, 0.05), on(-0.5, 0.98, 0.05), 0.28, GOLD2);
        for (const s of [-1, 1]) strut(out, 'gold', on(s * 0.17, 0.05, 0.1), on(s * 0.17, 0.66, 0.1), 0.16, GOLD);
        strut(out, 'gold', on(0, 0.05, 0.1), on(0, 0.66, 0.1), 0.12, GOLD);
      }
    }
  orthodox(out, 'gold', at, top - 0.2, 7.4, detail, GOLD);
  if (detail > 2) {
    const y = top - 0.2 + 7.4 * 0.58 + 0.2;
    for (const [q, h] of [[-1.85, y], [1.85, y], [0, top + 7.05]]) turned(out, 'gold', [q, 0], [[h - 0.38, 0], [h, 0.38], [h + 0.38, 0]], 6, GOLD2);
  }
}

/** The paved court on its terrace, the balustrades round it and the great stairs on the west. */
function court(out, detail) {
  const plan = [[-16.9, 84.7], [13.9, 84.7], [23.3, 84.7], [23.3, 52], [52, 52], [52, -30.4], [-39, -30.4], [-39, 52], [-25.5, 52], [-25.5, 84.7]];
  const ringPlan = outwardRing(plan.map(([x, z]) => [x, z]));
  cap(out, 'stone', ringPlan, 0, PAVE);
  sweep(out, 'stone', ringPlan, [[0, -7], [0, 0]], WALL);
  const n = pick(detail, 1, 1, 16, 48),
    drop = -7,
    [zA, zB] = [84.7, 99.2];
  const F = facade([0, zA], [1, 0]);
  if (detail < 2) face(out, 'stone', [[-16.9, 0, zA], [13.9, 0, zA], [13.9, drop, zB], [-16.9, drop, zB]], UP, PAVE);
  else
    for (const i of range(n)) {
      const y = (drop * (i + 1)) / n,
        z0 = ((zB - zA) * i) / n,
        z1 = ((zB - zA) * (i + 1)) / n;
      quad4(out, 'stone', F.P(-16.9, y, z1), F.P(13.9, y, z1), F.P(13.9, y, z0), F.P(-16.9, y, z0), PAVE);
      flat(out, 'stone', F, -16.9, 13.9, y, y - drop / n, z0, RISER);
    }
  for (const [a, b] of [[-18.1, -16.9], [13.9, 15.1]]) {
    block(out, 'stone', a, zA, b, zB - 3, -9, 0.15, WALL);
    if (detail > 1) block(out, 'stone', a - 0.15, zB - 3.4, b + 0.15, zB - 1.4, -9, 0.9, WALL);
  }
  if (!detail) return;
  for (const path of [[[-39, -30.4], [-39, 52], [-25.5, 52], [-25.5, 84.7], [-16.9, 84.7]], [[13.9, 84.7], [23.3, 84.7], [23.3, 52], [52, 52], [52, 6]], [[52, -6], [52, -30.4]]])
    balustrade(out, path.map(([x, z]) => [x, z]), 0, 1.15, detail, { color: WALL, dark: RISER, thick: 0.4, slot: 'stone', step: 0.8, every: 7 });
  if (detail < 2) return;
  for (const [x0, z0, x1, z1] of [[-3.5, 47.2, 3.5, 84.2], [-38, 47.4, -3.5, 50.4], [3.5, 47.4, 51, 50.4], [-38, -30, -35, 47.4], [44, -30, 47, 47.4]])
    quad4(out, 'stone', [x0, 0.06, z1], [x1, 0.06, z1], [x1, 0.06, z0], [x0, 0.06, z0], BANDS);
}

function build(out, detail) {
  court(out, detail);
  both(out, (o) => {
    westHalf(o, detail);
    sideHalf(o, detail);
    eastHalf(placed(o, { turn: 180 }), detail);
  });
  westMiddle(out, detail);
  for (const turn of [90, -90]) apse(placed(out, { turn }), detail, { hw: 7.4, z0: 7.8, z1: 19.2, z2: 24.2, tip: 3.3, low: 7.6, eave: 35.5, top: 40, arm: [36.6, 40.6] });
  apse(placed(out, { turn: 180 }), detail, { hw: 7.75, z0: 23.1, z1: 23.1, z2: 26.7, tip: 4.15, low: FOOT, eave: 35.5, top: 41 });
  dome(out, detail);
}

const wrap = (draw, max) => layered(outward(draw, { maxTriangles: max }), { over: ['roof', 'stone', 'glass', 'gold'] });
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
