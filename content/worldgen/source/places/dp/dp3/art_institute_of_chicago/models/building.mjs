/**
 * The Art Institute of Chicago in Grant Park: the limestone museum on Michigan Avenue (Shepley, Rutan and Coolidge, 1893) with its
 * pedimented centre, blind arcades, broad steps and two bronze lions; the plain Ferguson and Morton wings at its sides; Gunsaulus Hall
 * carried on girders over the railway; the McKinlock court, the windowless Rice building, the Rubloff building's slanting glass and the
 * school on Columbus Drive; and the Modern Wing (Renzo Piano, 2009) under its thin white canopy. The tracks stay open below.
 *
 * Frame (footprint.json): -X looks to Michigan Avenue, +X to Columbus Drive, -Z north to Monroe Street. Y = 0 is the avenue's sidewalk.
 * Plans come from the map, roof heights from the 2017 airborne laser survey, storeys and bays from photographs.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, beamPath, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const BUFF = rgb('c1b6a0'),
  PALE = rgb('cfc5b0'),
  JOINT = rgb('a79b84'),
  SHADE = rgb('958a76'),
  DEEP = rgb('6d665a');
const GREY = rgb('b9b3a4'),
  SCHOOL = rgb('c9c3b7'),
  FIN = rgb('c6b9a3'),
  STEP = rgb('b8ad98'),
  GIRDER = rgb('8a877f');
const SEAM = rgb('a3abae'),
  FLAT = rgb('9d9c97'),
  WHITE = rgb('e2e5e5'),
  WHITE2 = rgb('ced3d4'),
  SKY = rgb('8fa3ad');
const GLASS = rgb('4a5a63'),
  DARK = rgb('2f373c'),
  CLEAR = rgb('7f949c'),
  GREEN = rgb('5c6e40'),
  BRONZE = rgb('5d8c7a');
const FOOT = -5; // foundations reach the railway's level

const Q = (y, x0, z0, x1, z1) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];

/** A plain wing: walls to the railway's level, a parapet or cornice, a flat roof. */
function box(out, x0, z0, x1, z1, Y, color, detail, { lip = 0.7, proud = 0.35, roof = FLAT, foot = FOOT, high = 1.1 } = {}) {
  const r = rect(x0, z0, x1, z1);
  if (detail < 1) return extrude(out, 'stone', r, foot, Y, color, { topSlot: 'roof', topColor: roof });
  if (detail < 2) {
    sweep(out, 'stone', r, [[0, foot], [0, Y], [-0.5, Y], [-0.5, Y - lip]], color);
  } else sweep(out, 'stone', r, [[0, foot], [0, Y - high], [proud, Y - high + 0.15], [proud, Y], [-0.45, Y], [-0.45, Y - lip]], color);
  face(out, 'roof', Q(Y - lip, x0 + 0.45, z0 + 0.45, x1 - 0.45, z1 - 0.45), UP, roof);
}

// ------------------------------------------------------------------------------------- the building of 1893

const W = { x0: -23.2, x1: 31.3, z0: -61, z1: 37.2 };
const EAVE = 19;
const PZ = -11.35; // the axis of the pavilion

/** One storey of rustication with windows, one of blind arches with roundels, frieze and cornice: `n` bays between a and b. */
function wing(out, F, a, b, n, detail) {
  const s = (b - a) / n;
  if (detail === 0) return flat(out, 'stone', F, a + 1.4, b - 1.4, 9.4, 15.2, 0.12, SHADE);
  const half = 1.42;
  for (const i of range(n)) {
    const u = a + s * (i + 0.5);
    if (detail < 2) {
      flat(out, 'glass', F, u - 0.95, u + 0.95, 3.6, 7, 0.12, DARK);
      pane(out, 'stone', F, arch(u, half, 9.4, 13.8, half, 1), 0.12, JOINT);
      continue;
    }
    const hole = arch(u, half, 9.4, 13.8, half, detail > 2 ? 5 : 3);
    // The arcade stands before the wall, so its niches are real hollows.
    pierced(out, 'stone', F, u - s / 2, u + s / 2, 9, 16.4, hole, 0.45, BUFF);
    reveal(out, 'stone', F, hole, hole, 0.45, 0.02, SHADE);
    flat(out, 'stone', F, u - half, u + half, 9, 15.5, 0.04, PALE);
    face(out, 'stone', [F.P(u - half, 9.4, 0.04), F.P(u + half, 9.4, 0.04), F.P(u + half, 9.4, 0.45), F.P(u - half, 9.4, 0.45)], UP, PALE);
    win(out, F, u, 3.6, 1.9, 3.4, detail, { color: PALE, frame: 0.3, glass: DARK, bar: DEEP, bars: [1, 0], depth: 0.14, slot: 'stone' });
    if (detail < 3) continue;
    const at = (r) => arch(u, r, 13.8, 13.8, r, 6).slice(1, -1);
    reveal(out, 'stone', F, at(half + 0.55), at(half + 0.12), 0.6, 0.6, PALE);
    reveal(out, 'stone', F, at(half + 0.55), at(half + 0.55), 0.45, 0.6, JOINT);
    for (const k of [-1, 1]) stud(out, 'stone', F, u + k * (s / 2) - (k > 0 ? s / 2 - half : 0), u + k * (s / 2) + (k < 0 ? s / 2 - half : 0), 13.4, 13.8, 0.45, 0.62, PALE, { bottom: true, ends: false });
    if (i) {
      hoop(out, 'stone', F, a + s * i, 15.35, 0.42, 0.42, 0.16, 0.6, 10, PALE, 0.45);
      pane(out, 'stone', F, ring(a + s * i, 15.35, 0.42, 0.42, 10), 0.5, SHADE);
    }
  }
  if (detail < 2) return;
  for (const [y, Y, d] of [[8.4, 9, 0.7], [16.4, 16.75, 0.62]]) stud(out, 'stone', F, a, b, y, Y, 0, d, PALE, { bottom: true });
  flat(out, 'stone', F, a, b, 16.75, 17.8, 0.45, BUFF);
  if (detail > 2) for (const y of [1.4, 2.5, 7.6]) flat(out, 'stone', F, a, b, y - 0.05, y + 0.05, 0.03, JOINT);
}

/** The two bronze lions: standing, heads out to the avenue. */
function lion(out, x, z, side, detail) {
  if (detail < 2) return block(out, 'stone', x - 1.6, z - 0.5, x + 1.2, z + 0.5, 1.9, 4.2, BRONZE);
  const n = detail > 2 ? 8 : 5,
    g = BRONZE;
  const O = placed(out, { x, z, y: 1.9 });
  beamPath(O, 'stone', [[1.35, 1.75, 0], [0.5, 1.72, 0], [-0.5, 1.8, 0], [-1.05, 2.1, 0]], 0.85, 1, g);
  for (const [px, k] of [[1.1, 1], [-0.75, 1], [1.35, -1], [-1.05, -1]]) beam(O, 'stone', [px, 0, k * 0.27], [px + 0.02, 1.6, k * 0.24], 0.3, 0.34, g);
  sphere(O, 'stone', [-1.05, 2.35, 0], [0.62, 0.78, 0.6], g, n, detail > 2 ? 6 : 4);
  sphere(O, 'stone', [-1.5, 2.72, side * 0.12], [0.42, 0.4, 0.34], g, n, detail > 2 ? 5 : 3);
  if (detail > 2) {
    beam(O, 'stone', [-1.75, 2.62, side * 0.14], [-2.02, 2.58, side * 0.16], 0.36, 0.34, g);
    beamPath(O, 'stone', [[1.6, 2, 0], [2, 1.7, 0], [2.1, 0.9, 0]], 0.13, 0.13, g);
  }
}

/** The pedimented centre with its steps. */
function pavilion(out, detail) {
  const X = -27.6,
    half = 14.35,
    F = facade([X, PZ], [0, 1]);
  const [z0, z1] = [PZ - half, PZ + half];
  const roofTop = 24.7;
  // The cross gable behind the pediment, open in the middle for the staircase's skylight.
  const slope = [[z0, EAVE], [PZ, roofTop], [z1, EAVE]];
  for (const [a, b] of [[X, -2], [18.5, 39.5]]) {
    face(out, 'roof', [[a, EAVE, z0], [b, EAVE, z0], [b, roofTop, PZ], [a, roofTop, PZ]], UP, SEAM);
    face(out, 'roof', [[a, EAVE, z1], [b, EAVE, z1], [b, roofTop, PZ], [a, roofTop, PZ]], UP, SEAM);
  }
  for (const [x, d] of [[-2, 1], [18.5, -1]]) face(out, 'stone', slope.map(([z, y]) => [x, y, z]), [d, 0, 0], GREY);
  block(out, 'stone', -2.2, z0 + 1.8, 18.7, z1 - 1.8, 11, 20.4, GREY, { topSlot: 'glass', topColor: SKY });
  extrude(out, 'stone', rect(30, z0, 39.5, z1), FOOT, EAVE, GREY, { top: false });
  face(out, 'stone', slope.map(([z, y]) => [39.5, y, z]), [1, 0, 0], GREY);
  if (detail > 0) for (const s of [-1, 1]) {
    // Solar panels and glass on the slopes.
    const P = (x, t) => [x, EAVE + (roofTop - EAVE) * t + 0.15, PZ + s * half * (1 - t)];
    face(out, 'glass', [P(-19, 0.3), P(-6, 0.3), P(-6, 0.86), P(-19, 0.86)], UP, s > 0 ? DARK : CLEAR);
    face(out, 'glass', [P(22, 0.3), P(35, 0.3), P(35, 0.86), P(22, 0.86)], UP, CLEAR);
  }

  // Walls: the returns, then the front with its loggia and doors.
  for (const z of [z0, z1]) face(out, 'stone', [[X, FOOT, z], [-20, FOOT, z], [-20, EAVE, z], [X, EAVE, z]], [0, 0, z < PZ ? -1 : 1], BUFF);
  const arches = [-5.25, 0, 5.25],
    lower = [-11.05, -5.25, 0, 5.25, 11.05];
  const n = pick(detail, 1, 1, 4, 7);
  if (detail < 1) {
    flat(out, 'stone', F, -half, half, FOOT, EAVE, 0, BUFF);
    for (const u of arches) flat(out, 'glass', F, u - 1.8, u + 1.8, 9.6, 15.6, 0.15, DARK);
  } else {
    flat(out, 'stone', F, -half, -7.9, 8.8, EAVE, 0, BUFF);
    flat(out, 'stone', F, 7.9, half, 8.8, EAVE, 0, BUFF);
    flat(out, 'stone', F, -7.9, 7.9, 17, EAVE, 0, BUFF);
    for (const u of arches) {
      const h = arch(u, 1.78, 9.2, 14.3, 1.78, n);
      pierced(out, 'stone', F, u - 2.635, u + 2.635, 8.8, 17, h, -0.1, BUFF);
      reveal(out, 'stone', F, h, h, -0.1, -2.2, SHADE);
      pane(out, 'glass', F, h, -2.2, DARK);
      face(out, 'stone', [F.P(u - 1.78, 9.2, -2.2), F.P(u + 1.78, 9.2, -2.2), F.P(u + 1.78, 9.2, -0.1), F.P(u - 1.78, 9.2, -0.1)], UP, SHADE);
      if (detail < 2) continue;
      stud(out, 'stone', F, u - 1.78, u + 1.78, 9.2, 10.15, -0.5, -0.2, PALE, { ends: false });
      if (detail < 3) continue;
      for (const i of range(9)) flat(out, 'stone', F, u - 1.6 + i * 0.4 - 0.08, u - 1.6 + i * 0.4 + 0.08, 9.35, 10, -0.15, SHADE);
      const at = (r) => arch(u, r, 14.3, 14.3, r, 7).slice(1, -1);
      reveal(out, 'stone', F, at(2.3), at(1.84), 0.08, 0.08, PALE);
      stud(out, 'stone', F, u - 0.3, u + 0.3, 16, 16.95, -0.1, 0.3, PALE, { bottom: true });
      for (const s of [-1, 1]) {
        stud(out, 'stone', F, u + s * 2.15 - 0.42, u + s * 2.15 + 0.42, 14, 14.35, -0.1, 0.15, PALE, { bottom: true });
        // Winged figures in the spandrels.
        pane(out, 'stone', F, [[u + s * 2.3 - 0.35, 15.2], [u + s * 2.3 - 0.2, 16.5], [u + s * 2.3 + 0.2, 16.5], [u + s * 2.3 + 0.35, 15.2]], 0.05, SHADE);
      }
    }
    // Ground storey, a little proud.
    for (const u of lower) {
      const blind = Math.abs(u) > 8,
        a = u === lower[0] ? -14.8 : (u + lower[lower.indexOf(u) - 1]) / 2,
        b = u === lower[4] ? 14.8 : (u + lower[lower.indexOf(u) + 1]) / 2,
        low = blind ? 3.4 : 2.3,
        h = arch(u, 1.4, low, 5.9, 1.4, n);
      pierced(out, 'stone', F, a, b, FOOT, 8.6, h, 0.45, BUFF);
      reveal(out, 'stone', F, h, h, 0.45, blind ? 0.1 : -0.5, SHADE);
      pane(out, blind ? 'stone' : 'glass', F, h, blind ? 0.1 : -0.5, blind ? PALE : DARK);
      if (detail < 3) continue;
      if (!blind) {
        flat(out, 'glass', F, u - 1.4, u + 1.4, 5, 5.2, -0.42, DEEP);
        flat(out, 'glass', F, u - 0.06, u + 0.06, 2.3, 7.2, -0.42, DEEP);
      }
      wedges(out, F, u, 5.9, 1.55, 2.5, detail, { color: PALE, slot: 'stone', d: 0.5, n: 9, step: 0 });
    }
    for (const z of [z0 - 0.45, z1 + 0.45]) face(out, 'stone', [[X - 0.45, FOOT, z], [-20, FOOT, z], [-20, 8.6, z], [X - 0.45, 8.6, z]], [0, 0, z < PZ ? -1 : 1], BUFF);
    const path = [[-20, z0], [X, z0], [X, z1], [-20, z1]];
    sweep(out, 'stone', path, detail > 1 ? [[0.45, 8.5], [0.75, 8.6], [0.75, 8.95], [0, 9.05]] : [[0.45, 8.6], [0, 9]], PALE, { closed: false });
    sweep(out, 'stone', path, detail > 1 ? [[0.02, 16.95], [0.2, 17], [0.2, 17.4], [0.06, 17.45], [0.06, 18.15], [0.35, 18.3], [1, 18.7], [1.05, 19.3], [0, 19.4]] : [[0.02, 18.1], [0.9, 18.6], [0.95, 19.3], [0, 19.35]], PALE, { closed: false });
  }

  // Pediment: a parapet gable a little higher than the roof.
  const top = 25.9,
    k = (top - 19.3) / 15.4;
  if (detail < 2) gablet2(out, 'stone', F, 0, [[15.3, 19.3], [0, top]], -1.2, detail ? 0.9 : 0.3, detail ? PALE : BUFF);
  else {
    tri(out, 'stone', F.P(-14, 19.35, 0.05), F.P(14, 19.35, 0.05), F.P(0, 19.35 + 14 * k, 0.05), PALE);
    for (const s of [-1, 1]) {
      const at = (u, dy, d) => F.P(s * u, 19.3 + (15.4 - u) * k + dy, d);
      const bar = [[0, 1.05], [0, -1.2], [-0.45, -1.2]];
      face(out, 'stone', [at(15.4, 0, 1.05), at(0, 0, 1.05), at(0, -1.25, 1.05), at(12.5, -1.25, 1.05)], out3(F), PALE);
      face(out, 'stone', [at(15.4, 0, 1.05), at(0, 0, 1.05), at(0, 0, -1.2), at(15.4, 0, -1.2)], UP, GREY);
      face(out, 'stone', [at(12.5, -1.25, 1.05), at(0, -1.25, 1.05), at(0, -1.25, 0.05), at(12.5, -1.25, 0.05)], DOWN, SHADE);
      face(out, 'stone', [at(15.4, 0, -1.2), at(0, 0, -1.2), at(0, -1.6, -1.2), at(15.4, -0.6, -1.2)], out3(F, -1), GREY);
      if (detail > 2) for (const i of range(13)) {
        const u = 0.9 + i * 0.93;
        face(out, 'stone', [at(u, -1.25, 0.6), at(u + 0.42, -1.25, 0.6), at(u + 0.42, -1.6, 0.6), at(u, -1.6, 0.6)], out3(F), JOINT);
      }
    }
  }
  // Palmettes on the pediment's three corners.
  if (detail > 0) {
    const leaf = [[1.5, 0], [1.25, 0.4], [0.7, 0.8], [0.62, 1.2], [0.6, 1.55], [0.25, 2], [0, 2.05]];
    gablet2(out, 'stone', F, 0, (detail > 1 ? leaf : [leaf[0], leaf[3], leaf[6]]).map(([u, y]) => [u, y + 25.55]), 0.1, 0.8, PALE);
    if (detail > 1) for (const s of [-1, 1]) gablet2(out, 'stone', F, s * 14.55, [[0.6, 19.3], [0.55, 20.2], [0.35, 20.9], [0, 21.2]], -0.3, 0.6, PALE);
  }
  if (detail > 1) {
    for (const u of [-7.9, -2.635, 2.635, 7.9]) column(out, F.P(u, 0, 0.3).filter((_, i) => i !== 1), 0.44, 9, 17.05, detail, { color: PALE, tip: BUFF, slot: 'stone', sides: detail > 2 ? 12 : 6 });
    for (const s of [-1, 1]) relief(out, F, s * 11.4 - 2, s * 11.4 + 2, 14.85, 16.65, detail, { color: BUFF, dark: SHADE, light: PALE, slot: 'stone', step: 0.9 });
    for (const s of [-1, 1]) flat(out, 'stone', F, s * 11.1 - 3.2, s * 11.1 + 3.2, 14, 14.3, 0.12, PALE);
  }
  if (detail > 2) {
    for (const u of [-13.85, -8.15, -2.63, 2.63, 8.15, 13.85]) hoop(out, 'stone', F, u, 7.7, 0.26, 0.34, 0.16, 0.62, 8, PALE, 0.45);
    // Modillions under the cornice; the frieze's names stay a plain band.
    for (const i of range(26)) stud(out, 'stone', F, -13.95 + i * 1.116 - 0.22, -13.95 + i * 1.116 + 0.22, 18.32, 18.62, 0.3, 0.85, JOINT, { bottom: true, top: false });
    for (const y of [3.3, 4.3, 5.3]) for (const u of [-14, -8.15, -2.63, 2.63, 8.15, 14]) flat(out, 'stone', F, u - 0.75, u + 0.75, y - 0.05, y + 0.05, 0.5, JOINT);
  }

  // The steps, their planters and the lions.
  const m = pick(detail, 1, 1, 3, 6);
  const L = -36.6;
  if (detail === 0) return face(out, 'stone', [[L, 0, PZ - 20], [L, 0, PZ + 20], [X, 2.3, PZ + 17], [X, 2.3, PZ - 17]], UP, STEP);
  const G = facade([-30.6, PZ], [0, 1]);
  stairs(out, 'stone', G, -17, 17, 1.15, 2.3, 0, 2.7, m, STEP);
  face(out, 'stone', Q(2.3, -30.6, PZ - 17, X, PZ + 17), UP, STEP);
  stairs(out, 'stone', G, -22.4, 22.4, 0, 1.15, 3.1, 6, m, STEP);
  face(out, 'stone', Q(1.15, -33.7, PZ - 22.4, -30.6, PZ + 22.4), UP, STEP);
  for (const s of [-1, 1]) {
    face(out, 'stone', [[-30.6, -1, PZ + s * 17], [X, -1, PZ + s * 17], [X, 2.3, PZ + s * 17], [-30.6, 2.3, PZ + s * 17]], [0, 0, s], STEP);
    // The lawn terraces beside them.
    const z = [PZ + s * 17, s < 0 ? -60.6 : 36.8].sort((a, b) => a - b);
    block(out, 'stone', -30.6, z[0], W.x0, z[1], -2, 1.15, STEP, { top: false });
    face(out, 'stone', Q(1.15, -30.6, z[0], W.x0, z[1]), UP, GREEN);
    if (detail > 1) block(out, 'stone', -30.2, z[0] + 6 * (s > 0), -28.6, z[1] - 6 * (s < 0), 1.1, 2, GREEN);
    for (const u of [9, 15]) {
      const z = PZ + s * u;
      block(out, 'stone', -34.3, z - 0.95, -32.2, z + 0.95, 0, 3.5, PALE);
      if (detail > 1) {
        turned(out, 'stone', [-33.25, z], [[3.5, 0.45], [3.8, 0.4], [4, 0.95], [4.5, 1.4], [4.6, 1.25]], detail > 2 ? 12 : 7, PALE);
        turned(out, 'stone', [-33.25, z], [[4.5, 1.2], [5.3, 1.35], [5.9, 0.6], [6, 0]], detail > 2 ? 9 : 6, GREEN);
      }
    }
    block(out, 'stone', -36.7, PZ + s * 24 - 1.25, -32.6, PZ + s * 24 + 1.25, -1, 1.9, PALE);
    lion(out, -34.6, PZ + s * 24, s, detail);
  }
}

/** The main building round its two courts. */
function michigan(out, detail) {
  const { x0, x1, z0, z1 } = W;
  const O = rect(x0, z0, x1, z1);
  const cornice = detail > 1 ? [[0.45, 17.75], [0.7, 17.9], [1.25, 18.35], [1.3, EAVE], [0.2, EAVE + 0.1]] : detail ? [[0.02, 17.6], [0.9, 18.3], [0.95, EAVE], [0, EAVE + 0.05]] : [];
  extrude(out, 'stone', O, FOOT, EAVE, BUFF, { top: false });
  if (detail) sweep(out, 'stone', O, cornice, PALE);
  // The hipped roofs: one ring with its ridge halfway between street and courts.
  const R = [O, offset(O, -7.8), offset(O, -14.3)],
    H = [EAVE, 21.7, 19.6];
  for (const k of [0, 1]) for (const i of range(4)) {
    const j = (i + 1) % 4;
    face(out, 'roof', [[R[k][i], H[k]], [R[k][j], H[k]], [R[k + 1][j], H[k + 1]], [R[k + 1][i], H[k + 1]]].map(([p, y]) => [p[0], y, p[1]]), UP, SEAM);
  }
  const [cx0, cx1] = [x0 + 14.3, x1 - 14.3];
  // North court: a low lantern in a well. South court: a glass roof over it all.
  const [a, b] = [z0 + 14.3, PZ - 12.6];
  for (const [p, q, d] of [[[cx0, a], [cx1, a], [0, 0, 1]], [[cx0, b], [cx1, b], [0, 0, -1]], [[cx0, a], [cx0, b], [1, 0, 0]], [[cx1, a], [cx1, b], [-1, 0, 0]]])
    face(out, 'stone', [[p[0], 11.9, p[1]], [q[0], 11.9, q[1]], [q[0], 19.65, q[1]], [p[0], 19.65, p[1]]], d, GREY);
  face(out, 'roof', Q(11.9, cx0, a, cx1, b), UP, FLAT);
  if (detail) hipRoof(out, 'glass', cx0 + 5, a + 5, cx1 - 5, b - 3, 12.8, 14.4, SKY, { over: 0, thick: 1.2 });
  block(out, 'stone', cx0 + 0.6, PZ + 13, cx1 + 1.6, z1 - 15.5, 17, 21.9, GREY, { topSlot: 'glass', topColor: SKY });
  if (detail > 1) for (const i of range(5)) block(out, 'roof', cx0 + 1.2, PZ + 15 + i * 3.6, cx1 + 1, PZ + 15.3 + i * 3.6, 21.85, 22.05, WHITE2);
  // Skylights along the ridges.
  if (detail > 1) for (const z of [z0 + 5.6, z1 - 5.6]) for (const x of [-9, 4, 17]) {
    const s = z < 0 ? 1 : -1,
      y = (t) => EAVE + 2.7 * t + 0.12;
    face(out, 'glass', [[x - 4, y(0.4), z0 + 3.1], [x + 4, y(0.4), z0 + 3.1], [x + 4, y(0.9), z0 + 7], [x - 4, y(0.9), z0 + 7]].map(([p, q, r]) => [p, q, s > 0 ? r : z0 + z1 - r]), UP, SKY);
  }

  const west = facade([x0, 0], [0, 1]);
  wing(out, west, z0 + 0.6, PZ - 14.4, 7, detail);
  wing(out, west, PZ + 14.4, z1 - 0.6, 7, detail);
  wing(out, facade([0, z1], [1, 0]), x0 + 0.6, x1 - 0.8, 11, detail);
  wing(out, facade([0, z0], [-1, 0]), -x1 + 1.6, -x0 - 0.6, 11, detail);
  if (detail > 1) for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1]]) {
    // Corner piers closing the arcades' relief.
    const [sx, sz] = [x < 0 ? -1 : 1, z < 0 ? -1 : 1];
    const c = [x + sx * 0.45, x - sx * 0.62].sort((p, q) => p - q),
      e = [z + sz * 0.45, z - sz * 0.62].sort((p, q) => p - q);
    block(out, 'stone', c[0], e[0], c[1], e[1], 8.9, 17.8, BUFF, { top: false });
  }
  if (detail > 2) for (const [F, p, q] of [[west, z0, PZ - 15.6], [west, PZ + 15.6, z1], [facade([0, z1], [1, 0]), x0, x1], [facade([0, z0], [-1, 0]), -x1, -x0]])
    for (const i of range(Math.round((q - p) / 1.35))) {
      const u = p + ((q - p) * (i + 0.5)) / Math.round((q - p) / 1.35);
      stud(out, 'stone', F, u - 0.24, u + 0.24, 17.95, 18.3, 0.5, 1.1, JOINT, { bottom: true, top: false });
    }
}

// ------------------------------------------------------------------------------------- wings, bridge, east side

/** Rows of small windows. */
function holes(out, F, a, b, step, rows, w, h, detail, color = DARK) {
  const n = Math.round((b - a) / step);
  if (detail < 2) return rows.forEach((y) => flat(out, 'glass', F, a, b, y + 0.2, y + h - 0.2, 0.12, detail ? DEEP : DEEP));
  for (const y of rows) for (const i of range(n)) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.07, color);
    if (detail > 2) stud(out, 'stone', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y - 0.2, y, 0, 0.18, PALE, { bottom: true });
  }
}

function wings(out, detail) {
  box(out, 30.8, -124.9, 48.2, -60, 16.4, GREY, detail); // Ferguson
  box(out, 31.2, -61, 48.2, -45.2, 22.1, GREY, detail);
  box(out, 31.2, 3.2, 48.2, 46, 15.1, GREY, detail, { proud: 0.1 });
  box(out, 30, 45.5, 48.4, 100.4, 16.9, GREY, detail); // Morton
  block(out, 'stone', 39, -45.6, 47.4, 4, FOOT, detail ? 2.6 : 8, GREY, { topSlot: 'roof', topColor: FLAT });
  block(out, 'stone', 39.2, -21.4, 47.4, 4, 2, 14.9, GREY, { topSlot: 'roof', topColor: FLAT });
  const w = facade([30.8, 0], [0, 1]),
    e = facade([48.2, 0], [0, -1]),
    n = facade([0, -124.9], [-1, 0]);
  if (detail === 0) return;
  holes(out, w, -123, -63, 3.4, [4.6, 8.6, 12.4], 1, 1.7, detail);
  holes(out, e, 47, 123, 3.4, [0.6, 4.6, 8.6, 12.4], 1, 1.7, detail);
  flat(out, 'glass', n, -45.8, -33.4, 11.6, 13.8, 0.12, DARK);
  flat(out, 'stone', n, -45.5, -37.2, 1.5, 6.4, 0.12, DEEP);
  if (detail > 1) {
    for (const [a, b, y, Y] of [[-46.2, -36.6, 6.4, 7], [-46.2, -45.5, 1.5, 6.4], [-37.2, -36.6, 1.5, 6.4]]) stud(out, 'stone', n, a, b, y, Y, 0, 0.4, PALE, { bottom: true });
    for (const i of range(7)) flat(out, 'glass', n, -45.8 + (i * 12.4) / 6 - 0.1, -45.8 + (i * 12.4) / 6 + 0.1, 11.6, 13.8, 0.2, SHADE);
    // Morton's blank limestone, marked off by shallow strips.
    for (const [F, a, b, k] of [[facade([30, 0], [0, 1]), 47, 100, 9], [facade([48.4, 0], [0, -1]), -100, -47, 9], [facade([0, 100.4], [1, 0]), 30.4, 48, 3]])
      for (const i of range(k + 1)) stud(out, 'stone', F, a + ((b - a) * i) / k - 0.35, a + ((b - a) * i) / k + 0.35, FOOT, 15.7, 0, 0.18, PALE, { top: false });
  }
}

/** Gunsaulus Hall: a long gallery on girders over the railway. */
function bridge(out, detail) {
  const [x0, x1, z0, z1] = [47, 126.4, -21.4, -3.3],
    mid = (z0 + z1) / 2,
    LOW = 3.1;
  if (detail === 0) block(out, 'stone', x0, z0, x1, z1, LOW, 13.9, GREY, { bottom: true, top: false });
  else {
    block(out, 'stone', x0, z0, x1, z1, LOW + 1.5, 13.9, GREY, { top: false });
    block(out, 'stone', x0, z0 - 0.15, 109.4, z1 + 0.15, LOW, LOW + 1.5, GIRDER, { bottom: true });
  }
  for (const s of [-1, 1]) face(out, 'roof', [[x0, 13.9, mid + s * 9.45], [x1, 13.9, mid + s * 9.45], [x1, 17.3, mid], [x0, 17.3, mid]], UP, SEAM);
  for (const [x, d] of [[x0, -1], [x1, 1]]) face(out, 'stone', [[x, 13.9, mid - 9.45], [x, 13.9, mid + 9.45], [x, 17.3, mid]], [d, 0, 0], GREY);
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    face(out, 'roof', [[x0, 13.9, mid + s * 9.45], [x1, 13.9, mid + s * 9.45], [x1, 13.45, mid + s * 9.45], [x0, 13.45, mid + s * 9.45]], [0, 0, s], SEAM);
    face(out, 'roof', [[x0, 13.45, mid + s * 9.45], [x1, 13.45, mid + s * 9.45], [x1, 13.45, mid + s * 9], [x0, 13.45, mid + s * 9]], DOWN, SHADE);
  }
  for (const x of [58.5, 72, 86, 99]) for (const z of detail > 1 ? [z0 + 1.6, mid, z1 - 1.6] : [mid])
    block(out, 'stone', x - 0.5, z - (detail > 1 ? 0.6 : 8), x + 0.5, z + (detail > 1 ? 0.6 : 8), FOOT, LOW + 0.05, GIRDER, { top: false });
  if (detail < 2) return;
  for (const F of [facade([0, z1], [1, 0]), facade([0, z0], [-1, 0])]) {
    const s = F.along[0];
    const [a, b] = s > 0 ? [x0, 109] : [-109, -x0];
    stud(out, 'stone', F, a, b, 9.2, 9.6, 0, 0.25, PALE, { bottom: true });
    for (const i of range(15)) flat(out, 'stone', F, a + 0.8 + (i * (b - a)) / 15, a + ((i + 1) * (b - a)) / 15 - 0.8, 5.4, 8.6, 0.07, i % 2 ? JOINT : BUFF);
  }
  for (const x of [62, 92]) block(out, 'roof', x - 1.6, mid - 1.4, x + 1.6, mid + 1.4, 16, 18.3, WHITE2);
}

/** McKinlock court, Rice, Rubloff and the school. */
function east(out, detail) {
  // Ring round the garden: a flat outer band and glass slopes down to it.
  const [x0, x1, z0, z1] = [125.4, 190, -34.8, 10.4];
  const C = rect(136.4, -25.6, 173.6, 1.8);
  const inner = offset(C, 4.6);
  extrude(out, 'stone', rect(x0, z0, x1, z1), FOOT, 10.6, BUFF, { holes: [inner], topSlot: 'roof', topColor: FLAT });
  for (const i of range(4)) {
    const j = (i + 1) % 4,
      [a, b, c, e] = [inner[i], inner[j], C[j], C[i]];
    face(out, 'roof', [[a[0], 10.6, a[1]], [b[0], 10.6, b[1]], [c[0], 8, c[1]], [e[0], 8, e[1]]], UP, SEAM);
    const F = wallFace(C[j], C[i]);
    flat(out, 'stone', F, 0, F.length, FOOT, 8, 0, BUFF);
    if (detail) for (const k of range(detail > 1 ? Math.round(F.length / 4.6) : 1)) {
      const n = Math.round(F.length / 4.6),
        s = F.length / n;
      if (detail < 2) flat(out, 'glass', F, 1.5, F.length - 1.5, -2.6, 4.4, 0.14, DEEP);
      else {
        const u = s * (k + 0.5);
        pane(out, 'glass', F, arch(u, 1.4, -2.6, 1.4, 1.4, detail > 2 ? 4 : 2), 0.06, DARK);
        flat(out, 'glass', F, u - 0.9, u + 0.9, 4, 6.4, 0.06, DARK);
        if (detail > 2) {
          const h = arch(u, 1.4, -2.6, 1.4, 1.4, 4),
            H = arch(u, 1.75, -2.6, 1.4, 1.75, 4);
          reveal(out, 'stone', F, H, h, 0.2, 0.2, PALE);
          reveal(out, 'stone', F, H, H, 0, 0.2, PALE);
        }
      }
    }
  }
  face(out, 'stone', Q(-2.6, 136.4, -25.6, 173.6, 1.8), UP, detail > 1 ? STEP : GREEN);
  if (detail > 1) {
    for (const [a, b] of [[138.6, 149], [161, 171.4]]) for (const [c, e] of [[-23.4, -15], [-8.8, -0.4]]) block(out, 'stone', a, c, b, e, -2.7, -2.2, GREEN);
    turned(out, 'stone', [155, -11.9], [[-2.7, 4.6], [-2, 4.6], [-1.95, 4.2], [-2.2, 4.1]], detail > 2 ? 20 : 10, PALE);
    turned(out, 'glass', [155, -11.9], [[-2.25, 4.2], [-2.2, 0]], detail > 2 ? 20 : 10, GLASS);
  }

  // The low blocks between the court and the Modern Wing.
  block(out, 'stone', 108, -3.7, 126.3, 10.9, FOOT, 14.2, GREY, { topSlot: 'roof', topColor: FLAT });
  // Rice: blank limestone.
  box(out, 109.2, 10.5, 150.2, 111.2, 13.7, BUFF, detail, { high: 1.6 });
  box(out, 149.8, 46.8, 157.2, 105.3, 11, BUFF, detail, { proud: 0.1 });
  if (detail > 1) {
    const S = facade([0, 111.2], [1, 0]),
      w = facade([109.2, 0], [0, 1]);
    for (const [F, a, b, n] of [[S, 109.4, 150, 5], [w, 11, 111, 12]]) for (const i of range(n + 1)) stud(out, 'stone', F, a + ((b - a) * i) / n - 0.45, a + ((b - a) * i) / n + 0.45, FOOT, 12.1, 0, 0.2, PALE, { top: false });
    for (const i of range(5)) flat(out, 'glass', S, 118.6 + i * 1.3, 119.4 + i * 1.3, 2.6, 7.6, 0.07, DARK);
    for (const z of [27, 48]) block(out, 'glass', 114, z - 3, 144, z + 3, 12.9, 14.4, SKY);
  }

  // Rubloff: plateaus north and south, a low middle, and slanting glass between them on Columbus Drive.
  const N = [[184, -66], [195, -66], [212, -48.8], [212, -36.5], [207.9, -36.4], [184, -36.4]];
  extrude(out, 'stone', N, FOOT, 18.3, BUFF, { topSlot: 'roof', topColor: FLAT });
  block(out, 'stone', 189, -36.4, 218.7, 10.4, FOOT, 0.4, BUFF);
  const mid = [[187, -25.2], [218.6, -25.2], [218.7, -0.6], [187, -0.6]];
  extrude(out, 'glass', mid, 0.3, 10.9, CLEAR, { topSlot: 'roof', topColor: FLAT });
  for (const [s, zT, zL] of [[-1, -36.4, -25.2], [1, 10.4, -0.6]]) {
    // Wedge: slanting glass roof and the diagonal glass wall under it.
    const T = [[188, 18.3, zT], [207.9, 18.3, zT]],
      L = [[188, 10.9, zL], [218.6, 10.9, zL]];
    face(out, 'glass', [T[0], T[1], L[1], L[0]], UP, CLEAR);
    face(out, 'glass', [[207.9, 0.3, zT], [218.6, 0.3, zL], [218.6, 10.9, zL], [207.9, 18.3, zT]], [1, 0, s], GLASS);
    face(out, 'stone', [[188, FOOT, zT], [188, FOOT, zL], [188, 10.9, zL], [188, 18.3, zT]], [-1, 0, 0], GREY);
    if (detail < 2) continue;
    const d = [218.6 - 207.9, zL - zT],
      l = Math.hypot(...d),
      nx = [Math.abs(d[1]) / l, (s * Math.abs(d[0])) / l];
    const at = (t, y, e = 0.1) => [207.9 + d[0] * t + nx[0] * e, y, zT + d[1] * t + nx[1] * e];
    const head = (t) => 18.3 - 7.4 * t;
    for (const i of range(detail > 2 ? 9 : 5)) {
      const t = i / (detail > 2 ? 8 : 4),
        a = Math.max(0, t - 0.006),
        b = Math.min(1, t + 0.006);
      face(out, 'glass', [at(a, 0.3), at(b, 0.3), at(b, head(b)), at(a, head(a))], [1, 0, s], WHITE2);
    }
    for (const y of detail > 2 ? [3.8, 7.3, 10.8, 14.3] : [7.3]) {
      const e = Math.min(1, (18.3 - y) / 7.4);
      face(out, 'glass', [at(0, y - 0.08, 0.12), at(e, y - 0.08, 0.12), at(e, y + 0.08, 0.12), at(0, y + 0.08, 0.12)], [1, 0, s], WHITE2);
    }
    for (const i of range(6)) {
      const t = (i + 0.5) / 6,
        x = (k) => 190 + (207.9 + 10.7 * k - 191) * t;
      const P = (k, dx) => [x(k) + dx, 18.3 - 7.4 * k + 0.1, zT + (zL - zT) * k];
      face(out, 'glass', [P(0.02, -0.12), P(0.02, 0.12), P(0.98, 0.12), P(0.98, -0.12)], UP, WHITE2);
    }
  }
  if (detail > 1) {
    const F = facade([218.65, -12.9], [0, -1]);
    for (const i of range(7)) stud(out, 'stone', F, -12.3 + i * 4.1 - 0.35, -12.3 + i * 4.1 + 0.35, FOOT, 10.9, 0, 0.5, BUFF);
    stud(out, 'stone', F, -12.3, 12.3, 9.9, 11.3, 0, 0.35, BUFF, { bottom: true });
    stud(out, 'stone', F, -12.3, 12.3, 5, 5.8, 0, 0.3, BUFF, { bottom: true });
    block(out, 'roof', 193, -20, 212, -5, 10.85, 12, WHITE2);
  }
  // North face of the low block: terrace roof sloping up from the garden.
  block(out, 'stone', 148.4, -66, 184.1, -34.3, FOOT, 14.4, BUFF, { topSlot: 'roof', topColor: FLAT });
  face(out, 'roof', [[148.4, 11, -72.2], [195, 11, -72.2], [195, 14.4, -65.9], [148.4, 14.4, -65.9]], UP, SEAM);
  face(out, 'glass', [[148.4, FOOT, -72.2], [195, FOOT, -72.2], [195, 11, -72.2], [148.4, 11, -72.2]], [0, 0, -1], GLASS);
  for (const [x, d] of [[148.4, -1], [195, 1]]) face(out, 'stone', [[x, FOOT, -72.2], [x, 11, -72.2], [x, 14.4, -65.9], [x, FOOT, -65.9]], [d, 0, 0], BUFF);

  // The school: a saw-toothed front on Columbus Drive with a slanting glazed edge.
  const S = [[183.4, 10.3], [212.4, 10.3], [212.4, 23.7], [208.3, 27.8], [212.4, 27.9], [212.4, 52.9], [208.3, 56.8], [212.4, 56.9], [212.4, 81.8], [208.2, 86], [212.4, 86.1], [212.4, 98.7], [201.4, 98.7], [190.1, 87], [183.4, 87]];
  const plain = [[183.4, 10.3], [212.4, 10.3], [212.4, 98.7], [201.4, 98.7], [190.1, 87], [183.4, 87]];
  const P = outwardRing(detail > 1 ? S : plain);
  const top = [[183.4, 10.3], [208.2, 10.3], [208.2, 98.7], [201.4, 98.7], [190.1, 87], [183.4, 87]];
  extrude(out, 'stone', P, FOOT, 14.8, SCHOOL, { topSlot: 'roof', topColor: FLAT });
  extrude(out, 'stone', top, 14.7, 18.4, SCHOOL, { topSlot: 'roof', topColor: FLAT });
  face(out, 'glass', [[212.4, 14.8, 10.3], [212.4, 14.8, 98.7], [208.25, 18.4, 98.7], [208.25, 18.4, 10.3]], [1, 1, 0], CLEAR);
  for (const [z, d] of [[10.3, -1], [98.7, 1]]) face(out, 'stone', [[212.4, 14.8, z], [208.2, 14.8, z], [208.2, 18.4, z]], [0, 0, d], SCHOOL);
  if (detail) {
    const E = facade([212.4, 54.5], [0, -1]);
    for (const [a, b] of detail > 1 ? [[-44, -31.8], [-27, -2.6], [2, 26.4], [31, 44]] : [[-44, 44]]) {
      flat(out, 'glass', E, a, b, 6.2, 8.6, 0.12, DARK);
      flat(out, 'glass', E, a, b, 1.6, 4, 0.12, DARK);
      if (detail > 1) for (const y of [5.1, 10.6]) flat(out, 'stone', E, a, b, y - 0.07, y + 0.07, 0.05, SHADE);
      if (detail > 2) for (const i of range(Math.round((b - a) / 3))) for (const y of [1.6, 6.2]) flat(out, 'glass', E, a + i * 3 - 0.08, a + i * 3 + 0.08, y, y + 2.4, 0.18, SHADE);
    }
    const T = facade([0, 98.7], [1, 0]);
    flat(out, 'glass', T, 202, 211, 0.6, 3.6, 0.12, DARK);
    flat(out, 'glass', T, 202, 211, 6.2, 8.6, 0.12, DARK);
  }
  if (detail > 1) for (const i of range(23)) {
    const z = 10.5 + i * 4,
      a = [212.45, 14.9, z],
      b = [208.35, 18.5, z];
    face(out, 'glass', [[a[0], a[1], z - 0.12], [a[0], a[1], z + 0.12], [b[0], b[1], z + 0.12], [b[0], b[1], z - 0.12]], [1, 1, 0], WHITE2);
  }
  // Its rear parts round the sunken yard.
  block(out, 'stone', 156.5, 46.6, 183.6, 62, FOOT, 14.5, SCHOOL, { topSlot: 'roof', topColor: FLAT });
  block(out, 'stone', 160.6, 61.5, 184, 86.4, FOOT, 6.7, SCHOOL, { topSlot: 'roof', topColor: FLAT });
  block(out, 'stone', 149.6, 10.2, 166.1, 39.5, FOOT, 5.8, SCHOOL, { topSlot: 'roof', topColor: FLAT });
  block(out, 'stone', 166, 39.4, 183.6, 47, FOOT, 5, SCHOOL, { topSlot: 'roof', topColor: FLAT });
  if (detail > 1) for (const F of [facade([170, 46.6], [-1, 0]), facade([172, 62], [1, 0])]) flat(out, 'glass', F, -10.5, 10.5, 8.2, 11.4, 0.07, DARK);
}

// ------------------------------------------------------------------------------------- the Modern Wing

/** A curtain wall behind white mullions. */
function curtain(out, F, a, b, y, Y, detail, step = 1.55) {
  flat(out, 'glass', F, a, b, y, Y, 0.06, CLEAR);
  flat(out, 'glass', F, a, b, FOOT, y, 0.06, DARK);
  if (detail < 1) return;
  if (detail < 2) return flat(out, 'glass', F, a, b, y - 0.25, y + 0.25, 0.16, WHITE);
  const n = Math.round((b - a) / (detail > 2 ? step : step * 3));
  stud(out, 'roof', F, a, b, y - 0.2, y + 0.2, 0, 0.6, WHITE, { bottom: true });
  for (const i of range(n + 1)) {
    const u = a + ((b - a) * i) / n;
    if (detail > 2) stud(out, 'roof', F, u - 0.07, u + 0.07, y, Y, 0.06, 0.5, WHITE, { top: false });
    else flat(out, 'roof', F, u - 0.16, u + 0.16, y, Y, 0.2, WHITE);
  }
  for (const t of [0.5]) flat(out, 'roof', F, a, b, y + (Y - y) * t - 0.12, y + (Y - y) * t + 0.12, 0.14, WHITE);
}

function modern(out, detail) {
  // West pavilion: galleries behind limestone, a glass front on Monroe Street, a glazed roof.
  const west = [[101.2, -122.6], [109.5, -122.6], [109.5, -124.4], [124.4, -124.4], [125.5, -124.4], [125.5, -21.3], [105.8, -21.3], [105.8, -41.3], [102.3, -41.3], [102.3, -51.3], [109.5, -51.3], [109.5, -91], [105, -91], [105, -102.2], [101.2, -102.2]];
  extrude(out, 'stone', west, FOOT, 19.3, FIN, { topSlot: 'roof', topColor: WHITE2 });
  block(out, 'stone', 109.5, -132, 124.4, -124.2, FOOT, 15.2, FIN, { topSlot: 'roof', topColor: WHITE2 });
  curtain(out, facade([117, -132], [-1, 0]), -6.3, 6.3, 6.6, 14.2, detail);
  block(out, 'glass', 111, -121, 124, -26, 19.2, 20.1, SKY, { topColor: WHITE2 });
  if (detail > 1) for (const i of range(16)) block(out, 'roof', 111.3, -119.6 + i * 6, 123.7, -119 + i * 6, 20.05, 20.4, WHITE);
  // Griffin Court, a glazed street between the two.
  block(out, 'glass', 125.3, -127.2, 133.4, -34.3, FOOT, 14.6, GLASS, { topSlot: 'glass', topColor: SKY });
  if (detail > 1) {
    for (const i of range(16)) block(out, 'roof', 125.4, -126 + i * 6, 133.3, -125.6 + i * 6, 14.55, 15.2, WHITE);
    block(out, 'roof', 123.6, -137.5, 134.4, -127, 7, 7.3, WHITE, { bottom: true });
    for (const x of [124.4, 133.6]) block(out, 'roof', x - 0.12, -137.1, x + 0.12, -136.86, FOOT, 7.05, WHITE, { top: false });
  }
  block(out, 'stone', 133.2, -72.4, 148.6, -34.3, FOOT, 14.2, FIN, { topSlot: 'roof', topColor: FLAT });

  // East pavilion.
  const [x0, x1, z0, z1] = [133.2, 200.9, -128, -90.6];
  extrude(out, 'stone', [[x0, z0], [146.8, z0], [146.8, -131.4], [195.2, -131.4], [195.2, -123.4], [x1, -123.4], [x1, -96.6], [195, -96.6], [195, z1], [x0, z1]], FOOT, 20.8, FIN, { topSlot: 'glass', topColor: SKY });
  const nF = facade([171, -131.4], [-1, 0]),
    sF = facade([166, z1], [1, 0]);
  curtain(out, nF, -23.2, 23.2, 7.2, 20.8, detail);
  curtain(out, sF, -28.4, 28, 7.2, 20.8, detail);
  curtain(out, facade([140, z0], [-1, 0]), -5.6, 5.6, 7.2, 20.8, detail);
  // The canopy: thin blades on slim columns.
  const K = rect(136.9, -139.7, 201.7, -74.4);
  if (detail === 0) block(out, 'roof', 136.9, -139.7, 201.7, -74.4, 24.2, 24.9, WHITE, { bottom: true });
  else {
    extrude(out, 'roof', K, 24.45, 24.9, WHITE, { bottom: true });
    const n = detail > 1 ? 13 : 6;
    for (const i of range(n)) {
      const x = 137.6 + ((201 - 137.6) * (i + 0.5)) / n,
        w = 63.4 / n / 4;
      face(out, 'roof', Q(detail > 1 ? 24.98 : 25.05, x - w, -139.1, x + w, -75), UP, WHITE2);
      if (detail > 1) face(out, 'roof', Q(24.38, x - w, -139.1, x + w, -75), DOWN, WHITE2);
    }
    for (const z of [-134.5, -126, -96, -86, -76.4]) if (detail > 1) block(out, 'roof', 137.4, z - 0.2, 201.2, z + 0.2, 23.6, 24.46, WHITE, { bottom: true, top: false });
  }
  const posts = pick(detail, 0, 4, 7, 7);
  for (const i of range(posts)) for (const z of [-134.5, -76.4]) {
    const x = 139.6 + (i * 59.4) / Math.max(1, posts - 1);
    if (detail < 2) block(out, 'roof', x - 0.3, z - 0.3, x + 0.3, z + 0.3, FOOT, 24.5, WHITE, { top: false });
    else turned(out, 'roof', [x, z], [[FOOT, 0.2], [23.7, 0.17]], detail > 2 ? 8 : 5, WHITE);
  }
  // The garden under its south edge.
  if (detail) {
    face(out, 'stone', Q(2.5, 137, -90.6, 201, -72.2), UP, detail > 1 ? STEP : GREEN);
    if (detail > 1) for (const x of [142, 158, 174]) block(out, 'stone', x, -86.5, x + 11, -79, 2.4, 3, GREEN);
    block(out, 'stone', 200.6, -90.6, 201.4, -72, FOOT, 4.4, FIN);
  }
}

function build(out, detail) {
  michigan(out, detail);
  pavilion(out, detail);
  wings(out, detail);
  bridge(out, detail);
  east(out, detail);
  modern(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['glass', 'roof'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
