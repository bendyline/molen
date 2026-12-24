/**
 * Granada Cathedral with its neighbors on one block: the five-aisled nave and transepts under hipped tile roofs, the
 * round Capilla Mayor (drum, stepped buttresses, green and white glazed roof with two lanterns, clock turret), the
 * ambulatory with its ring of chapels, Alonso Cano's triumphal-arch front of 1667, the unfinished bell tower, the
 * Puerta del Perdón; and, built against its south side, the church of the Sagrario, the Royal Chapel with its Gothic
 * crests, and the merchants' Lonja.
 *
 * Frame (footprint.json): +X runs along the axis from the front to the apse (northeast), +Z to the right of it
 * (southeast). Y = 0 is the square before the front (682 m); the streets rise about five meters to the apse. Plan
 * from OpenStreetMap building parts and the PNOA orthophoto, heights from OpenStreetMap tags checked against
 * photographs (reference-observations.json). One recipe draws all levels (0 skyline to 3 closeup).
 */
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
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h, r * 0.5, r * 0.5]], 3, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.76, r, r], [y + h * 0.84, r * 0.45, r * 0.45], [y + h * 0.92, r * 0.55, r * 0.55], [y + h, r * 0.15, r * 0.15]], 5, color);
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
/** A stepped buttress on a wall: stages of [top, depth], each closed by a sloped weathering. */
function butt(out, slot, F, u, half, all, color, { base = -1.2, fall = 1.3, cap: capColor = color, detail = 3 } = {}) {
  const P = F.P,
    a = u - half,
    b = u + half;
  if (detail < 2) return stud(out, slot, F, a, b, base, all.at(-1)[0], 0, all[Math.floor(all.length / 2)][1], color);
  const stages = detail > 2 ? all : [[all.at(-1)[0], all[Math.floor(all.length / 2)][1]]];
  let y = base;
  stages.forEach(([Y, d], i) => {
    const e = stages[i + 1]?.[1] ?? 0,
      t = Y + (d - e) * fall;
    quad4(out, slot, P(a, y, d), P(b, y, d), P(b, Y, d), P(a, Y, d), color);
    quad4(out, slot, P(a, Y, d), P(b, Y, d), P(b, t, e), P(a, t, e), capColor);
    const side = [[0, y], [d, y], [d, Y], ...(e > 0.01 ? [[e, t]] : []), [0, t]];
    fan(out, slot, side.map(([q, h]) => P(a, h, q)), color);
    fan(out, slot, side.reverse().map(([q, h]) => P(b, h, q)), color);
    y = t;
  });
}
/** A square pinnacle: shaft, gablet collar, tapering needle. */
function pinn(out, at, r, y0, y1, top, detail, color, { slot = 'trim', sides: n = 4 } = {}) {
  const q = r * 1.41;
  const L = detail < 2 ? (r < 0.6 ? [[y0, q, q], [top, 0, 0]] : [[y0, q, q], [y1, q, q], [top, 0, 0]]) : detail < 3 ? [[y0, q, q], [y1, q * 1.1, q * 1.1], [top, 0, 0]] : [[y0, q, q], [y1, q, q], [y1 + r * 0.5, q * 1.3, q * 1.3], [y1 + r * 1.1, q * 0.85, q * 0.85], [top, 0, 0]];
  lathe(out, slot, at, L, n, color, { rotation: Math.PI / n });
}
/** A pointed window: glass, a moulded frame, mullions, an eye in the head. `top` is its apex. */
function lancet(out, F, u, low, half, top, detail, o = {}) {
  const { d = 0, depth = 0.2, frame = 0.28, rise = half * 1.35, lights = 2, color, shadow = color, glass, eye = true, sill = true, slot = 'trim', glassSlot = 'glass', bars = 0 } = o;
  const spring = top - rise;
  if (detail < 2) return pane(out, glassSlot, F, arch(u, half, low, spring, rise, 1), d + 0.12, glass);
  const small = half < 0.9,
    steps = detail > 2 ? (small ? 2 : 3) : small ? 1 : 2;
  const inner = arch(u, half, low, spring, rise, steps),
    outer = arch(u, half + frame, low, spring, rise + frame * 1.2, steps);
  pane(out, glassSlot, F, inner, d + 0.05, glass);
  if (small && detail < 3) return;
  reveal(out, slot, F, outer, inner, d + depth, d + depth, color);
  if (detail > 2 && !small) {
    reveal(out, slot, F, outer, outer, d, d + depth, color);
    reveal(out, slot, F, inner, inner, d + depth, d + 0.05, shadow);
  }
  const w = detail > 2 ? 0.07 : 0.1;
  const parts = detail > 2 ? lights : Math.min(2, lights);
  for (let i = 1; i < parts; i++) {
    const x = u - half + (2 * half * i) / parts;
    flat(out, slot, F, x - w, x + w, low, spring + (lights === 2 && !eye ? rise * 0.9 : rise * 0.15), d + 0.12, color);
  }
  if (detail > 2) for (const i of range(bars)) flat(out, slot, F, u - half, u + half, low + ((spring - low) * (i + 1)) / (bars + 1) - w, low + ((spring - low) * (i + 1)) / (bars + 1) + w, d + 0.13, color);
  if (detail < 3) return;
  if (eye) {
    const r = half * 0.4,
      y = spring + rise * 0.36,
      a = ring(u, y, r, r, 8),
      b = ring(u, y, r + 0.12, r + 0.12, 8);
    a.push(a[0]);
    b.push(b[0]);
    reveal(out, slot, F, b, a, d + 0.13, d + 0.13, color);
    const g = half / lights;
    for (const i of range(lights)) {
      const c = u - half + g * (2 * i + 1);
      reveal(out, slot, F, arch(c, g, spring - g * 0.5, spring - g * 0.5, g * 1.3, 2).slice(1, -1), arch(c, g * 0.72, spring - g * 0.5, spring - g * 0.5, g * 1.02, 2).slice(1, -1), d + 0.12, d + 0.12, color);
    }
  }
  if (sill && !small) stud(out, slot, F, u - half - frame, u + half + frame, low - 0.25, low, d, d + depth + 0.1, color, { bottom: true });
}
/** A steep gable on a wall face: a field with raking bars, both sides closed, `t` thick. */
function gablet(out, F, u, half, y, Y, d, detail, { color, field = color, slot = 'trim', t = 0.25, w = 0.22 }) {
  const P = F.P,
    q = [[u - half, y], [u + half, y], [u, Y]];
  tri(out, slot, ...q.map(([a, h]) => P(a, h, d)), field);
  tri(out, slot, ...[q[1], q[0], q[2]].map(([a, h]) => P(a, h, d - t)), color);
  quad4(out, slot, P(u - half, y, d - t), P(u - half, y, d), P(u, Y, d), P(u, Y, d - t), color);
  quad4(out, slot, P(u + half, y, d), P(u + half, y, d - t), P(u, Y, d - t), P(u, Y, d), color);
  if (detail < 2) return;
  const k = (w * Math.hypot(half, Y - y)) / (Y - y),
    k2 = (w * Math.hypot(half, Y - y)) / half;
  for (const s of [-1, 1]) face(out, slot, [P(u + s * half, y, d + 0.1), P(u, Y, d + 0.1), P(u, Y - k2, d + 0.1), P(u + s * (half - k), y, d + 0.1)], out3(F), color);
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
// ----------------------------------------------------------------------------------- materials and colors

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  glaze: { slot: 'roof', graph: 'tile_glazed', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.75 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
};
const GOLD = rgb('d2b98f'),
  SAND = rgb('c8b08a'),
  WARM = rgb('dcc7a0'),
  SHADE = rgb('a8926f'),
  WEATHER = rgb('b3a386'),
  CREAM = rgb('e3dac5'),
  CREAM2 = rgb('d3c8b0'),
  LACE = rgb('b0a48b');
const TILE = rgb('ad8660'),
  TILE2 = rgb('9b7855'),
  GREEN = rgb('87998a'),
  GREEN2 = rgb('9fad9c'),
  BAND = rgb('dfe2dc'),
  DOME = rgb('8b8476');
const PANE = rgb('3c4146'),
  DARK = rgb('2f2c29'),
  NICHE = rgb('9a8564'),
  WOOD = rgb('5f4230'),
  WOOD2 = rgb('74533c'),
  IRON = rgb('3a3936'),
  PAVE = rgb('c4b9a4'),
  STEP = rgb('b4a994');

const FOOT = -1.5;
const [EAVE, RIDGE, AISLE, CHAPEL] = [37.5, 43.4, 27.5, 18.4];
const HEAD = [25.4, 0.2];

/** Wall, cornice and a face-by-face list of facades for a closed plan ring (counterclockwise from above). */
const facesOf = (path) => path.map((p, i) => wallFace(p, path[(i + 1) % path.length]));

function cornice(out, path, y, h, d, detail, color, closed = true) {
  sweep(out, 'trim', path, detail > 2 ? [[0, y - h], [0.18 * d, y - h * 0.97], [0.18 * d, y - h * 0.5], [0.55 * d, y - h * 0.42], [d, y - h * 0.2], [d, y], [-0.4, y + 0.06]] : detail > 1 ? [[0.1 * d, y - h], [d, y - h * 0.3], [d, y], [-0.3, y]] : [[0, y - h], [d, y]], color, { closed });
}

/** A baluster-shaped finial on a square die. */
function finial(out, [x, z], y, h, r, detail, color = WARM) {
  if (detail < 3) return lathe(out, 'trim', [x, z], detail < 2 ? [[y, r, r], [y + h, 0, 0]] : [[y, r, r], [y + h * 0.35, r * 0.9, r * 0.9], [y + h, 0, 0]], 4, color, { capTop: false, rotation: Math.PI / 4 });
  block(out, 'trim', x - r, z - r, x + r, z + r, y, y + h * 0.3, color);
  lathe(out, 'trim', [x, z], [[y + h * 0.3, r * 0.5, r * 0.5], [y + h * 0.42, r * 0.85, r * 0.85], [y + h * 0.55, r * 0.4, r * 0.4], [y + h * 0.62, r * 0.5, r * 0.5], [y + h, 0, 0]], 6, color, { capTop: false });
}

/** Smaller lights and blind arches are plain panes until the closeup. */
const minor = (detail) => (detail > 2 ? 3 : 1);

/** An iron cross. */
function cross(out, [x, z], y, h, along = 'z') {
  const t = h * 0.025;
  block(out, 'door', x - t, z - t, x + t, z + t, y, y + h, IRON);
  const w = h * 0.24;
  if (along === 'z') block(out, 'door', x - t, z - w, x + t, z + w, y + h * 0.68, y + h * 0.68 + 2 * t, IRON, { bottom: true });
  else block(out, 'door', x - w, z - t, x + w, z + t, y + h * 0.68, y + h * 0.68 + 2 * t, IRON, { bottom: true });
}

// --------------------------------------------------------------------------------- nave, aisles and transepts

function nave(out, detail) {
  const [Z0, Z1] = [-8.1, 9];
  // Walls of the high cross above the aisle roofs; the ends of the transept go down to the street.
  const high = [[-57, Z0], [-57, Z1], [-36.1, Z1], [-36.1, 19.6], [-23, 19.6], [-23, Z1], [-2, Z1], [-2, 30.6], [14.2, 30.6], [14.2, -37.6], [-2, -37.6], [-2, Z0], [-23, Z0], [-23, -19.5], [-36.1, -19.5], [-36.1, Z0]];
  if (detail < 2) {
    block(out, 'stone', -57, Z0, -2, Z1, 24, EAVE, GOLD, { top: false });
    block(out, 'stone', -2, -37.6, 14.2, 30.6, FOOT, EAVE, GOLD, { top: false });
    if (detail) block(out, 'stone', -36.1, -19.5, -23, 19.6, 24, EAVE - 0.01, GOLD, { top: false });
  } else {
    wallRun(out, 'stone', [...high, high[0]], AISLE - 1.5, EAVE, GOLD);
    wallRun(out, 'stone', [[14.2, -24], [14.2, -37.6], [-2, -37.6], [-2, -27]], FOOT, AISLE - 1.5, GOLD);
    wallRun(out, 'stone', [[-2, 27], [-2, 30.6], [14.2, 30.6], [14.2, 27]], 12, AISLE - 1.5, GOLD);
    cornice(out, high, EAVE + 0.1, 1.9, 0.9, detail, WARM);
  }
  const over = detail > 1 ? 0.35 : 0;
  const O = { over, thick: 0 };
  hipRoof(out, 'roof', -57, Z0, 14.6, Z1, EAVE + 0.1, RIDGE, TILE, O);
  hipRoof(out, 'roof', -2, -37.6, 14.2, 30.6, EAVE + 0.1, RIDGE - 0.1, TILE2, O);
  hipRoof(out, 'roof', -36.1, -19.5, -23, 19.6, EAVE + 0.1, RIDGE - 1.4, TILE, O);
  // Windows of the high walls: one or three round-headed lights in each bay.
  if (detail) for (const F of facesOf(high)) {
    if (F.length < 9 || (F.length > 55 && detail < 2)) continue;
    const n = F.length > 25 ? 0 : F.length > 18 ? 2 : 1;
    for (const i of range(n)) {
      const u = (F.length * (i + 0.5)) / n;
      win(out, F, u, 31.2, 2.4, 4.2, detail, { head: 'round', color: WARM, glass: PANE, hood: 'none', bars: [1, 2] });
      if (detail > 1) for (const s of [-1, 1]) win(out, F, u + s * 3, 31.2, 1.5, 3, minor(detail), { head: 'round', color: WARM, glass: NICHE, bars: [0, 0] });
    }
    if (detail > 1 && F.length < 25) for (const k of range(n + 1)) {
      const u = 0.6 + ((F.length - 1.2) * k) / n;
      stud(out, 'stone', F, u - 0.55, u + 0.55, AISLE, EAVE - 1.9, 0, 0.8, SAND, { top: false });
      const at = F.P(u, 0, 0.35);
      finial(out, [at[0], at[2]], EAVE + 0.05, 3, 0.42, detail);
    }
  }
  if (detail > 1) for (const [x, z] of [[-1.4, 30], [6, 30.1], [13.6, 30], [13.7, -14], [13.7, 14], [13.7, 22]]) finial(out, [x, z], EAVE + 0.05, 3.4, 0.5, detail);
  // Triple windows of the south transept over the chapel roofs.
  if (detail > 1) {
    const S = wallFace([-2, 30.6], [14.2, 30.6]);
    win(out, S, 8.1, 30.8, 2.4, 4.4, detail, { head: 'round', color: WARM, glass: PANE });
    for (const s of [-1, 1]) win(out, S, 8.1 + s * 3.1, 30.8, 1.5, 3.2, minor(detail), { head: 'round', color: WARM, glass: NICHE, bars: [0, 0] });
    for (const u of [1, 15.2]) stud(out, 'stone', S, u - 1, u + 1, 19, EAVE - 1.9, 0, 1.1, SAND, { top: false });
  }
  aisles(out, detail);
}

function aisles(out, detail) {
  const O = { over: 0, thick: 0 };
  const A = AISLE;
  // North and south outer walls with their windows over the chapels.
  const north = wallFace([-2, -29.3], [-57, -29.3]),
    south = wallFace([-57, 30.6], [-2, 30.6]);
  for (const [F, lo] of [[north, FOOT], [south, 14]]) {
    flat(out, 'stone', F, 0, F.length, detail ? lo : FOOT, A, 0, SAND);
    if (!detail) continue;
    cornice(out, [F.P(0, 0, 0), F.P(F.length, 0, 0)].map((p) => [p[0], p[2]]), A + 0.4, 1.4, 0.7, detail, WARM, false);
    for (const i of range(5)) {
      const u = (F.length * (i + 0.5)) / 5;
      win(out, F, u, CHAPEL + 3.2, 2, 3.4, detail, { head: 'round', color: WARM, glass: PANE });
      if (detail > 1) for (const s of [-1, 1]) win(out, F, u + s * 2.5, CHAPEL + 3.2, 1.2, 2.5, minor(detail), { head: 'round', color: WARM, glass: PANE, bars: [0, 1] });
    }
    if (detail > 1) for (const i of range(6)) {
      const u = Math.min(F.length - 0.8, Math.max(0.8, (F.length * i) / 5));
      stud(out, 'stone', F, u - 0.7, u + 0.7, CHAPEL - 2, A - 1, 0, 1.5, SAND, { top: false });
      stud(out, 'trim', F, u - 0.85, u + 0.85, A - 1, A + 0.5, 0, 1.7, WARM, { bottom: true });
      const at = F.P(u, 0, 0.8);
      finial(out, [at[0], at[2]], A + 0.5, 3.6, 0.55, detail);
    }
  }
  const roofs = detail
    ? [[-57, -29.3, -2, -19.5], [-57, 19.6, -2, 30.6], [-57, -19.5, -36.1, -8.1], [-23, -19.5, -2, -8.1], [-57, 9, -36.1, 19.6], [-23, 9, -2, 19.6]]
    : [[-57, -29.3, -2, -8.1], [-57, 9, -2, 30.6]];
  for (const [i, [a, b, c, d]] of roofs.entries()) hipRoof(out, 'roof', a, b, c, d, A, A + (detail ? 3.4 : 4.4), i % 2 ? TILE : TILE2, O);
  // West ends beside the front.
  for (const [z0, z1] of [[-29.4, -18], [18, 29]]) {
    // Only the sides that show: the front wall and the return above the aisle roof.
    wallRun(out, 'stone', z0 < 0 ? [[-57, z0], [-60.4, z0], [-60.4, z1]] : [[-60.4, z0], [-60.4, z1], [-57, z1]], FOOT, A + 0.4, SAND);
    cap(out, 'trim', rect(-60.4, z0, -57, z1), A + 0.4, WEATHER);
    if (!detail) continue;
    flat(out, 'stone', wallFace([-57, z1], [-57, z0]), 0, z1 - z0, A - 0.2, A + 0.4, 0, SAND);
    const F = wallFace([-60.4, z0], [-60.4, z1]);
    cornice(out, [[-57, z1], [-60.4, z1], [-60.4, z0], [-57, z0]].reverse(), A + 0.5, 1.6, 0.8, detail, WARM, false);
    const u = F.length / 2 + (z0 < 0 ? -0.8 : 0.8);
    oculus(out, F, u, 11.5, 1.4, 1.4, detail, { color: WARM, glass: PANE, rim: 0.5 });
    oculus(out, F, u, 21.5, 1.4, 1.4, detail, { color: WARM, glass: PANE, rim: 0.5 });
    if (detail > 1) flat(out, 'trim', F, 0, F.length, 18, 19, 0.12, WARM);
  }
  // North chapels, with the pier buttresses and their finials.
  const [cx0, cx1, cz] = [-46, -2, -37.6];
  block(out, 'stone', cx0, cz, cx1, -29.3, FOOT, CHAPEL - 1, GOLD, { top: false });
  face(out, 'roof', [[cx0, CHAPEL - 1, cz - 0.3], [cx1, CHAPEL - 1, cz - 0.3], [cx1, CHAPEL + 1.4, -29.3], [cx0, CHAPEL + 1.4, -29.3]], [0, 1, -0.3], TILE2);
  const N = wallFace([cx1, cz], [cx0, cz]);
  if (detail) {
    face(out, 'stone', [[cx0, CHAPEL - 1, cz], [cx0, CHAPEL + 1.4, -29.3], [cx0, CHAPEL - 1, -29.3]], [-1, 0, 0], GOLD);
    cornice(out, [[cx1, cz], [cx0, cz], [cx0, -29.3]], CHAPEL - 0.7, 1.3, 0.8, detail, WARM, false);
    for (const i of range(4)) {
      const u = (44 * (i + 0.5)) / 4;
      if (i !== 2) win(out, N, u, 11, 1.8, 3, detail, { head: 'round', color: WARM, glass: PANE });
      if (detail > 1 && i) {
        const e = (44 * i) / 4;
        stud(out, 'stone', N, e - 0.8, e + 0.8, FOOT, CHAPEL - 2, 0, 0.7, SAND, { top: false });
        block(out, 'stone', cx1 - e - 0.8, -36.4, cx1 - e + 0.8, -29.3, CHAPEL - 1.2, CHAPEL + 2.6, SAND, { topSlot: 'trim', topColor: WEATHER });
        finial(out, [cx1 - e, -35.6], CHAPEL + 2.6, 3.6, 0.6, detail);
      }
    }
    jeronimo(out, N, 27.5, detail);
  }
  perdon(out, detail);
  // South chapels behind the Sagrario and the Royal Chapel.
  wallRun(out, 'stone', [[-57.4, 30.6], [-44.5, 30.6], [-44.5, 34.8], [14.4, 34.8]], detail ? 14 : FOOT, CHAPEL, SAND);
  face(out, 'stone', [[-44.5, CHAPEL, 34.8], [-44.5, CHAPEL + 1.8, 30.6], [-44.5, CHAPEL, 30.6]], [-1, 0, 0], SAND);
  face(out, 'roof', [[-44.5, CHAPEL, 34.8], [14.4, CHAPEL, 34.8], [14.4, CHAPEL + 1.8, 30.6], [-44.5, CHAPEL + 1.8, 30.6]], [0, 1, 0.4], TILE);
}

/** The door of St Jerome in the north flank: an arch between columns, a relief above. */
function jeronimo(out, F, u, detail) {
  if (detail < 2) return pane(out, 'door', F, arch(u, 1.5, 1.6, 5, 1.5, 1), 0.12, WOOD);
  const y = 2;
  flat(out, 'trim', F, u - 4.2, u + 4.2, y, 15.5, 0.12, WARM);
  pane(out, 'door', F, arch(u, 1.5, y, 5, 1.5, 5), 0.18, WOOD);
  reveal(out, 'trim', F, arch(u, 2.1, y, 5, 2.1, 5), arch(u, 1.5, y, 5, 1.5, 5), 0.45, 0.45, GOLD);
  for (const s of [-1, 1]) {
    pilaster(out, F, u + s * 3.2, 0.4, y, 8.2, 0.7, detail, { color: GOLD, tip: WARM });
    pilaster(out, F, u + s * 2.6, 0.32, 9.6, 13.4, 0.55, detail, { color: GOLD, tip: WARM });
  }
  stud(out, 'trim', F, u - 4, u + 4, 8.2, 9.4, 0, 0.95, WARM, { bottom: true });
  relief(out, F, u - 1.9, u + 1.9, 9.9, 13, detail, { color: GOLD, dark: NICHE, light: WARM });
  pediment(out, F, u, 3.4, 13.5, 1.5, 0.85, 0, detail, { stone: GOLD, color: WARM, roof: WARM, roofSlot: 'trim' });
}

/** Siloe's Puerta del Perdon on the north transept: two buttresses, four storeys between them. */
function perdon(out, detail) {
  const F = wallFace([14.2, -37.6], [-2, -37.6]);
  const y = 2;
  const c = 8.1;
  for (const u of [1.3, 14.9]) {
    if (detail < 2) stud(out, 'stone', F, u - 1.3, u + 1.3, FOOT, EAVE, 0, 1.8, GOLD);
    else {
      stud(out, 'stone', F, u - 1.3, u + 1.3, FOOT, 13.2, 0, 2.1, GOLD, { top: false });
      stud(out, 'trim', F, u - 1.6, u + 1.6, 13.2, 15, 0, 2.6, WARM, { bottom: true });
      stud(out, 'stone', F, u - 1.2, u + 1.2, 15, 24.4, 0, 1.8, GOLD, { top: false });
      stud(out, 'trim', F, u - 1.4, u + 1.4, 24.4, 25.6, 0, 2.2, WARM, { bottom: true });
      stud(out, 'stone', F, u - 1.05, u + 1.05, 25.6, EAVE, 0, 1.4, GOLD, { top: false });
      stud(out, 'trim', F, u - 1.25, u + 1.25, EAVE, EAVE + 1.2, -0.6, 1.7, WARM, { bottom: true });
      relief(out, { ...F, P: (a, b, d) => F.P(a, b, d + 2.1) }, u - 0.95, u + 0.95, 7.6, 11.8, detail, { color: WARM, dark: GOLD, light: WARM });
    }
    const at = F.P(u, 0, 0.5);
    finial(out, [at[0], at[2]], EAVE + (detail > 1 ? 1.2 : 0), 4.2, 0.8, detail);
  }
  if (!detail) return;
  if (detail < 2) return pane(out, 'door', F, arch(c, 2, y, y + 5.2, 2, 2), 0.12, DARK);
  const n = detail > 2 ? 9 : 4;
  pane(out, 'door', F, arch(c, 2, y, y + 5, 2, n), 0.08, WOOD);
  for (const [r, R, d, col] of [[2, 2.55, 0.35, WARM], [2.55, 3.05, 0.6, GOLD]]) {
    reveal(out, 'trim', F, arch(c, R, y, y + 5, R, n), arch(c, r, y, y + 5, r, n), d, d, col);
    reveal(out, 'trim', F, arch(c, r, y, y + 5, r, n), arch(c, r, y, y + 5, r, n), d, 0.05, SHADE);
  }
  for (const s of [-1, 1]) {
    for (const [u, d] of [[3.6, 0.8], [5.2, 0.55]]) {
      const at = F.P(c + s * u, 0, d);
      stud(out, 'trim', F, c + s * u - 0.55, c + s * u + 0.55, y, y + 1.9, 0, d + 0.55, WARM);
      column(out, [at[0], at[2]], 0.38, y + 1.9, 12.2, detail, { sides: detail > 2 ? 10 : 6, color: GOLD, tip: WARM });
    }
    for (const h of [4.4, 8.4]) win(out, F, c + s * 4.4, h, 0.8, 2.6, minor(detail), { head: 'round', color: WARM, glass: NICHE, glassSlot: 'trim', bars: [0, 0], sill: false });
    relief(out, F, c + s * 2.4 - 0.7, c + s * 2.4 + 0.7, 9.6, 11.8, detail, { color: GOLD, dark: NICHE, light: WARM });
    const up = F.P(c + s * 3.6, 0, 0.6);
    column(out, [up[0], up[2]], 0.32, 15.2, 22, detail, { sides: detail > 2 ? 10 : 6, color: GOLD, tip: WARM });
    win(out, F, c + s * 4.8, 16.4, 0.8, 3.6, minor(detail), { head: 'round', color: WARM, glass: NICHE, glassSlot: 'trim', bars: [0, 0], sill: false });
    win(out, F, c + s * 2.9, 25.2, 1.5, 3, minor(detail), { head: 'round', color: WARM, glass: NICHE, glassSlot: 'trim', bars: [0, 0] });
    win(out, F, c + s * 2.9, 31.6, 1.5, 2.5, minor(detail), { head: 'round', color: WARM, glass: NICHE, glassSlot: 'trim', bars: [0, 0] });
  }
  stud(out, 'trim', F, c - 5.6, c + 5.6, 12.2, 14.4, 0, 1.1, GOLD, { bottom: true });
  stud(out, 'trim', F, c - 5.7, c + 5.7, 14.4, 15, 0, 1.4, WARM, { bottom: true });
  win(out, F, c, 16.4, 2.8, 4.6, detail, { head: 'round', color: WARM, glass: WARM, glassSlot: 'trim', bars: [0, 0], hood: 'none' });
  stud(out, 'trim', F, c - 5.6, c + 5.6, 22, 23.4, 0, 1, WARM, { bottom: true });
  win(out, F, c, 25.2, 2, 3.8, detail, { head: 'round', color: WARM, glass: NICHE, glassSlot: 'trim', bars: [0, 0], hood: 'gable' });
  win(out, F, c, 31.6, 1.8, 3, detail, { head: 'round', color: WARM, glass: PANE });
  for (const Y of [30.6, 24]) flat(out, 'trim', F, 2.6, 13.6, Y, Y + 0.45, 0.2, WARM);
}

// ----------------------------------------------------------------------------- drum, ambulatory and chapels

const around = (r, deg) => [HEAD[0] + r * Math.cos((deg * Math.PI) / 180), HEAD[1] + r * Math.sin((deg * Math.PI) / 180)];

function apse(out, detail) {
  const n = pick(detail, 5, 8, 12, 12);
  const [a0, a1] = [90, -90];
  const at = (r) => range(n + 1).map((i) => around(r, a0 + ((a1 - a0) * i) / n));
  // The ring of chapels.
  const [R, r] = [36.8, 29];
  const outer = [[14.2, HEAD[1] + R + 0.6 - 2.8], ...at(R), [14.2, HEAD[1] - R - 0.8]];
  const chapelY = 20.6;
  wallRun(out, 'stone', detail > 1 ? outer : [outer[0], ...at(R), outer.at(-1)], detail ? FOOT : FOOT, chapelY, GOLD);
  const mid = [[14.2, HEAD[1] + r], ...at(r), [14.2, HEAD[1] - r]];
  for (const i of range(mid.length - 1)) {
    const [p, q, s, t] = [outer[i], outer[i + 1], mid[i + 1], mid[i]];
    quad4(out, 'roof', [p[0], chapelY - (detail > 1 ? 0.5 : 0), p[1]], [q[0], chapelY - (detail > 1 ? 0.5 : 0), q[1]], [s[0], chapelY + 1.6, s[1]], [t[0], chapelY + 1.6, t[1]], TILE2);
  }
  if (detail) cornice(out, outer, chapelY + 0.3, 1.5, 0.9, detail, WARM, false);
  if (detail > 1) for (const i of range(outer.length - 1)) {
    const F = wallFace(outer[i], outer[i + 1]);
    if (i % 2 === 0 && F.length > 5) {
      const u = F.length / 2;
      hoop(out, 'trim', F, u, 12, 1.1, 1.1, 0.55, 0.16, detail > 2 ? 16 : 8, WARM);
      pane(out, 'glass', F, ring(u, 12, 1.1, 1.1, detail > 2 ? 16 : 8), 0.05, PANE);
    } else if (F.length > 5) win(out, F, F.length / 2, 14.8, 0.8, 1.2, detail, { color: WARM, glass: DARK, bars: [0, 0], frame: 0.12 });
    flat(out, 'trim', F, 0, F.length, 7.4, 7.8, 0.12, WARM);
  }
  // The ambulatory: its wall between the buttresses, the ring roof.
  const eave = 28.4;
  wallRun(out, 'stone', mid, chapelY - 1, eave, SAND);
  if (detail) cornice(out, mid, eave + 0.3, 1.2, 0.7, detail, WARM, false);
  const [top, inner] = [[[14.2, HEAD[1] + 23], ...at(23), [14.2, HEAD[1] - 23]], [[14.2, HEAD[1] + 17], ...at(17), [14.2, HEAD[1] - 17]]];
  for (const i of range(mid.length - 1)) {
    const Q = (A, B, ya, yb, c) => quad4(out, 'roof', [A[i][0], ya, A[i][1]], [A[i + 1][0], ya, A[i + 1][1]], [B[i + 1][0], yb, B[i + 1][1]], [B[i][0], yb, B[i][1]], c);
    Q(mid, top, eave + 0.15, 32.4, i % 2 ? TILE2 : TILE);
    if (detail) {
      Q(top, inner, 32.4, 29.6, TILE2);
      quad4(out, 'stone', [inner[i][0], 26.5, inner[i][1]], [inner[i][0], 29.6, inner[i][1]], [inner[i + 1][0], 29.6, inner[i + 1][1]], [inner[i + 1][0], 26.5, inner[i + 1][1]], SHADE);
    } else Q(top, inner, 32.4, 31, TILE2);
  }
  if (detail) cap(out, 'paving', inner, 26.6, WEATHER);
  if (detail < 1) return;
  const posts = [90, 75, 60, 45, 30, 15, 0, -15, -30, -45, -60, -75, -90];
  if (detail > 1) for (const a of posts) {
    const F = tangent(HEAD, r - 0.1, 90 - a);
    stud(out, 'stone', F, -0.95, 0.95, chapelY - 0.5, 26.6, 0, 3.6, GOLD, { top: false });
    stud(out, 'trim', F, -1.1, 1.1, 26.6, 27.2, 0, 3.8, WARM, { bottom: true });
    stud(out, 'stone', F, -0.8, 0.8, 27.2, eave + 0.4, 0, 1.8, GOLD);
    finial(out, around(r + 2.6, a), 27.2, 3.6, 0.7, detail);
    finial(out, around(r + 0.6, a), eave + 0.4, 2.6, 0.5, detail);
  }
  for (const i of range(mid.length - 1)) {
    const F = wallFace(mid[i], mid[i + 1]);
    if (F.length < 5) continue;
    for (const s of detail > 1 ? [-1, 1] : [0]) win(out, F, F.length / 2 + s * 1.15, chapelY + 2.2, 1.7, 3.4, minor(detail), { head: 'round', color: WARM, glass: PANE, frame: 0.2, bars: [1, 2] });
  }
}

function drum(out, detail) {
  const r = 11.3,
    n = pick(detail, 8, 10, 20, 40);
  const base = detail ? 25 : 28;
  const y1 = 46.4;
  const rot = Math.PI / 10;
  lathe(out, 'stone', HEAD, [[base, r, r], [y1, r, r]], n, GOLD, { capTop: false, rotation: rot });
  if (detail) lathe(out, 'trim', HEAD, detail > 1 ? [[y1 - 1.6, r + 0.05, r + 0.05], [y1 - 1.5, r + 0.3, r + 0.3], [y1 - 0.6, r + 0.4, r + 0.4], [y1 - 0.2, r + 0.95, r + 0.95], [y1 + 0.1, r + 0.95, r + 0.95]] : [[y1 - 1.4, r + 0.1, r + 0.1], [y1 + 0.1, r + 0.7, r + 0.7]], n, WARM, { capTop: false, rotation: rot });
  // Glazed roofs in three steps over a ten-sided plan, drums banded in white and blue.
  const m = pick(detail, 8, 10, 10, 10);
  const cone = (ya, ra, yb, rb, c) => lathe(out, 'glaze', HEAD, [[ya, ra, ra], [yb, rb, rb]], m, c, { capTop: false, rotation: rot });
  const lift = detail ? 0.1 : 0;
  if (detail) lathe(out, 'glaze', HEAD, [[y1 + 0.1, r + 0.95, r + 0.95], [y1 + lift + 0.05, 4, 4]], m, GREEN, { capTop: false, rotation: rot });
  cone(y1 + lift, r + 1, 51.9, 4.7, GREEN);
  if (!detail) cone(51.9, 5, 58.8, 0.01, GREEN);
  else {
    lathe(out, 'trim', HEAD, [[51.8, 4.6, 4.6], [53.7, 4.6, 4.6]], m, BAND, { capTop: false, rotation: rot });
    lathe(out, 'glaze', HEAD, [[53.5, 4.6, 4.6], [53.5, 5.5, 5.5], [55.8, 2.1, 2.1]], m, GREEN, { capTop: false, rotation: rot });
    lathe(out, 'trim', HEAD, [[55.7, 2, 2], [56.8, 2, 2]], m, BAND, { capTop: false, rotation: rot });
    lathe(out, 'glaze', HEAD, [[56.7, 2, 2], [56.7, 2.7, 2.7], [58.8, 0.12, 0.12]], m, GREEN2, { capTop: true, rotation: rot });
    if (detail > 2) for (const y of [52.2, 52.7, 53.2]) lathe(out, 'glaze', HEAD, [[y, 4.65, 4.65], [y + 0.2, 4.65, 4.65]], m, rgb('5d7f92'), { capTop: false, rotation: rot });
  }
  if (detail > 1) cross(out, HEAD, 58.7, 5.4);
  if (detail > 2) for (const k of range(10)) {
    // Ridge tiles.
    const a = 18 + k * 36;
    const p = around(r + 1, a),
      q = around(4.7, a);
    strut(out, 'glaze', [p[0], y1 + 0.15, p[1]], [q[0], 52, q[1]], 0.28, BAND);
  }
  // Two tiers of windows and the great stepped buttresses.
  for (const k of range(10)) {
    const a = k * 36;
    const F = tangent(HEAD, r * Math.cos(Math.PI / n), 90 - a);
    if (detail && k !== 5) {
      win(out, F, 0, 38.8, 3.4, 4.6, detail, { head: 'round', color: WARM, glass: DARK, frame: 0.35, bars: [2, 3] });
      if (detail > 1) for (const s of [-1, 1]) win(out, tangent(HEAD, r * Math.cos(Math.PI / n), 90 - a - s * 7), 0, 32.2, 1.7, 3.6, minor(detail), { head: 'round', color: WARM, glass: DARK, bars: [1, 2] });
      if (detail > 1) flat(out, 'trim', F, -2.6, 2.6, 36.8, 37.2, 0.16, WARM);
    }
    if (k === 6 || (!detail && k % 2)) continue;
    const b = tangent(HEAD, r - 0.4, 90 - a - 18);
    if (detail < 2) stud(out, 'stone', b, -1.5, 1.5, 24.5, 43.5, 0, 4, GOLD);
    else {
      butt(out, 'stone', b, 0, 1.5, [[34.6, 5.4], [38.2, 4.4], [43.4, 3]], GOLD, { base: 25.5, cap: WEATHER, detail, fall: 1 });
      stud(out, 'trim', b, -1.75, 1.75, 34, 34.7, 0, 5.7, WARM, { bottom: true });
      if (detail > 2) stud(out, 'trim', b, -1.65, 1.65, 43.1, 43.7, 0, 3.3, WARM, { bottom: true });
      stud(out, 'stone', b, -0.85, 0.85, 43.6, 46.6, 0, 2.4, GOLD);
      const at = b.P(0, 0, 1.6);
      finial(out, [at[0], at[2]], 46.5, 3.2, 0.62, detail);
    }
  }
  clock(out, detail);
}

/** The clock turret on the north shoulder of the drum. */
function clock(out, detail) {
  const [x, z] = [16.2, -10.3];
  const h = 2.35;
  block(out, 'stone', x - h, z - h, x + h, z + h, detail ? 26 : 38, 51.8, rgb('b98f6c'), { top: !detail });
  if (!detail) return lathe(out, 'trim', [x, z], [[51.8, 2.4, 2.4], [59.2, 2.4, 2.4], [62.4, 0, 0]], 4, rgb('b08765'), { rotation: Math.PI / 4 });
  sweep(out, 'trim', rect(x - h, z - h, x + h, z + h), [[0, 51.2], [0.35, 51.6], [0.35, 52], [-0.5, 52]], WARM);
  cap(out, 'trim', rect(x - h, z - h, x + h, z + h), 51.98, WEATHER);
  const q = 1.7;
  const [lo, spring, Y] = [52, 56.2, 59];
  for (const F of sides(x, z, q)) {
    if (detail < 2) {
      flat(out, 'stone', F, -q, q, lo, Y, 0, rgb('b08765'));
      pane(out, 'glass', F, arch(0, 0.9, lo + 1, spring, 0.9, 2), 0.12, DARK);
      continue;
    }
    const hole = arch(0, 0.85, lo + 0.9, spring, 0.85, 5);
    flat(out, 'stone', F, -q, q, lo, lo + 0.9, 0, rgb('b08765'));
    pierced(out, 'stone', F, -q, q, lo + 0.9, Y, hole, 0, rgb('b08765'));
    reveal(out, 'stone', F, hole, hole, 0, -0.45, SHADE);
    pierced(out, 'stone', F, -q + 0.45, q - 0.45, lo + 0.9, Y, hole, -0.45, SHADE, true);
    for (const s of [-1, 1]) pilaster(out, F, s * 1.35, 0.26, lo, Y - 0.1, 0.18, detail, { color: rgb('bd9672'), cap: 0.6 });
  }
  if (detail > 1) {
    cap(out, 'trim', rect(x - q, z - q, x + q, z + q), lo + 0.85, WEATHER);
    lathe(out, 'door', [x, z], [[54.6, 0.55, 0.55], [55, 0.45, 0.45], [55.7, 0.28, 0.28], [55.9, 0, 0]], 8, rgb('4d4a3c'), { capTop: false });
    balustrade(out, [[x - h - 0.1, z - h - 0.1], [x - h - 0.1, z + h + 0.1], [x + h + 0.1, z + h + 0.1], [x + h + 0.1, z - h - 0.1]], 52, 0.9, 1, { closed: true, color: IRON, slot: 'door', thick: 0.12 });
  }
  sweep(out, 'trim', rect(x - q, z - q, x + q, z + q), [[0, Y - 0.1], [0.45, Y + 0.25], [0.45, Y + 0.5], [-0.3, Y + 0.5]], WARM);
  lathe(out, 'glaze', [x, z], [[Y + 0.45, 3, 3], [Y + 1.3, 1.6, 1.6], [Y + 3.6, 0.15, 0.15]], 4, rgb('8f8a78'), { rotation: Math.PI / 4, capTop: true });
  if (detail > 1) cross(out, [x, z], Y + 3.5, 3.2);
  const N = sides(x, z, h);
  for (const F of [N[1], N[2]]) {
    pane(out, 'trim', F, ring(0, 49.6, 0.95, 0.95, detail > 2 ? 16 : 8), 0.12, rgb('f0ece0'));
    if (detail > 2) {
      hoop(out, 'trim', F, 0, 49.6, 0.95, 0.95, 0.16, 0.2, 16, SHADE);
      flat(out, 'door', F, -0.05, 0.05, 49.6, 50.3, 0.18, IRON);
      flat(out, 'door', F, 0, 0.5, 49.55, 49.65, 0.18, IRON);
    }
  }
}

// -------------------------------------------------------------------------------------------------- the front

function front(out, detail) {
  const [Z0, Z1] = [-19.3, 20],
    X = -60.2;
  const F = wallFace([X, Z0], [X, Z1]),
    c = F.length / 2;
  const [sideY, midY] = [32.3, 37.6];
  const y = 1.4;
  // The wall behind the arches.
  for (const [a, b, Y] of [[0, c - 9, sideY], [c - 9, c + 9, midY], [c + 9, 2 * c, sideY]]) block(out, 'stone', X, Z0 + a, -57, Z0 + b, FOOT, Y, GOLD, { topSlot: 'trim', topColor: WEATHER });
  if (!detail) {
    for (const [a, b, Y] of [[-19.6, -16.7, 31], [-9, -6.1, 35], [6.1, 9, 35], [16.7, 19.6, 31]]) stud(out, 'stone', F, c + a, c + b, FOOT, Y, 0, 3.4, WARM);
    for (const [a, b, lo, Y] of [[-16.7, -9, 28.5, sideY], [-6.1, 6.1, 33, midY], [9, 16.7, 28.5, sideY]]) stud(out, 'stone', F, c + a, c + b, lo, Y, 0, 3, WARM, { bottom: true });
    return;
  }
  const n = pick(detail, 1, 2, 5, 12);
  const mid = (u) => c + u;
  // Piers: a tall lower order, a set-back upper one.
  const PIERS = [[-19.6, -16.7, 30.6], [-9, -6.1, 34.8], [6.1, 9, 34.8], [16.7, 19.6, 30.6]];
  for (const [a, b, Y] of PIERS) {
    stud(out, 'stone', F, mid(a), mid(b), detail > 1 ? y - 1 : FOOT, 19.4, 0, 3.5, GOLD, { top: false });
    stud(out, 'stone', F, mid(a) + 0.15, mid(b) - 0.15, 19.4, Y - 0.6, 0, 3, GOLD, { top: false });
    if (detail > 1) {
      stud(out, 'trim', F, mid(a) - 0.25, mid(b) + 0.25, y - 0.4, 4.4, 0, 3.75, WARM);
      flat(out, 'trim', F, mid(a) + 0.5, mid(b) - 0.5, 5.4, 14, 3.6, WARM);
      flat(out, 'trim', F, mid(a) + 0.65, mid(b) - 0.65, 20.4, 27.6, 3.1, WARM);
      // Medallions and masks.
      hoop(out, 'trim', F, mid((a + b) / 2), 15.8, 0.62, 1, 0.25, 3.78, detail > 2 ? 14 : 8, WARM, 3.5);
      relief(out, { ...F, P: (p, q, d) => F.P(p, q, d + 3.5) }, mid((a + b) / 2) - 0.45, mid((a + b) / 2) + 0.45, 15.1, 16.5, detail, { color: GOLD, dark: SHADE, light: WARM, frame: GOLD, step: 0.8 });
      relief(out, { ...F, P: (p, q, d) => F.P(p, q, d + 3) }, mid((a + b) / 2) - 0.65, mid((a + b) / 2) + 0.65, 28.3, 29.8, detail, { color: WARM, dark: SHADE, light: GOLD, frame: WARM, step: 0.9 });
      figure(out, F.P(mid((a + b) / 2), 19.75, 3.75), 3.1, detail, { color: rgb('e4d9c0') });
    }
  }
  // Entablatures following the piers.
  const run = (d0, d1, only) => {
    const p = [];
    for (const [a, b] of only) p.push([mid(a), d0], [mid(a), d1], [mid(b), d1], [mid(b), d0]);
    return p.map(([u, d]) => {
      const q = F.P(u, 0, d);
      return [q[0], q[2]];
    });
  };
  if (detail > 1) sweep(out, 'trim', run(0, 3.5, PIERS), detail > 2 ? [[0, 17.4], [0.15, 17.5], [0.15, 18.3], [0.5, 18.5], [0.95, 18.9], [0.95, 19.4], [0, 19.6]] : [[0.1, 17.6], [0.9, 19], [0.9, 19.5], [0, 19.6]], WARM, { closed: false });
  else for (const [a, b] of [[-19.6, 19.6]]) stud(out, 'trim', F, mid(a), mid(b), 18.2, 19.5, 0, 0.8, WARM, { bottom: true });
  if (detail > 1) flat(out, 'trim', F, 0, 2 * c, 17.4, 17.6, 0.05, WARM);
  for (const [a, b, Y] of PIERS) {
    const q = run(0, 3, [[a + 0.15, b - 0.15]]);
    sweep(out, 'trim', q, detail > 1 ? [[0, Y - 0.6], [0.2, Y - 0.5], [0.7, Y - 0.1], [0.7, Y + 0.25], [-0.2, Y + 0.3]] : [[0, Y - 0.6], [0.6, Y + 0.3]], WARM, { closed: false });
    const Yt = Y > 32 ? midY + 0.9 : sideY + 0.9;
    stud(out, 'trim', F, mid(a) + 0.35, mid(b) - 0.35, Y + 0.2, Yt, -0.5, 2.8, rgb('ddd3bd'));
    const at = F.P(mid((a + b) / 2), 0, 1.4);
    finial(out, [at[0], at[2]], Yt, Y > 32 ? 4.8 : 4.4, 0.75, detail, rgb('ddd3bd'));
    if (detail > 1) for (const s of [-1, 1]) {
      const g = F.P(mid((a + b) / 2) + s * 1, 0, 2.3);
      lathe(out, 'trim', [g[0], g[2]], [[Yt, 0.25, 0.25], [Yt + 0.4, 0.32, 0.32], [Yt + 0.9, 0, 0]], detail > 2 ? 6 : 4, rgb('ddd3bd'), { capTop: false });
    }
  }
  // The three arches: vaults over deep recesses, archivolts, parapets.
  for (const [u, half, spring, top] of [[-12.85, 3.85, 26.5, sideY], [0, 6.1, 29.7, midY], [12.85, 3.85, 26.5, sideY]]) {
    const hole = arch(mid(u), half, spring, spring, half, n);
    pierced(out, 'stone', F, mid(u) - half - (u ? 0.15 : 0.15), mid(u) + half + 0.15, spring, top, hole, 2.6, GOLD);
    reveal(out, 'stone', F, hole, hole, 2.6, 0, detail > 1 ? SHADE : NICHE);
    if (detail > 1) {
      // Archivolts as arcs that start where they clear the piers.
      const m = detail > 2 ? 20 : 10;
      const from = (R) => Math.acos((half + 0.12) / R);
      const arc = (R, t0) =>
        range(m + 1).map((i) => {
          const t = t0 + ((Math.PI - 2 * t0) * i) / m;
          return [mid(u) - R * Math.cos(t), spring + R * Math.sin(t)];
        });
      const t0 = from(half + 0.9);
      const [near, wide, rim] = [arc(half, t0), arc(half + 0.9, t0), arc(half + 1.2, from(half + 1.2))];
      reveal(out, 'trim', F, wide, near, 2.8, 2.8, WARM);
      for (const [i, s] of [[0, -1], [m, 1]]) pane(out, 'trim', F, [[mid(u) + s * half, spring], near[i], wide[i]], 2.8, WARM);
      reveal(out, 'trim', F, rim, wide, 3.2, 3.2, rgb('ddd3bd'));
      reveal(out, 'trim', F, wide, wide, 3.2, 2.8, SHADE);
      stud(out, 'trim', F, mid(u) - half, mid(u) + half, u ? 24.4 : 27.6, u ? 25.1 : 28.4, 0, 1, WARM, { bottom: true });
      for (const s of [-1, 1]) stud(out, 'trim', F, mid(u) + s * (half - 0.35) - 0.35, mid(u) + s * (half - 0.35) + 0.35, spring - 0.6, spring, 0, 2.6, WARM, { bottom: true });
    }
    face(out, 'trim', [F.P(mid(u) - half, top, 0), F.P(mid(u) + half, top, 0), F.P(mid(u) + half, top, 2.6), F.P(mid(u) - half, top, 2.6)], UP, WEATHER);
    if (u && detail > 1) {
      const at = F.P(mid(u), 0, 1.4);
      finial(out, [at[0], at[2]], top, 4.6, 0.6, detail, rgb('ddd3bd'));
    }
  }
  bays(out, F, mid, detail);
  const at = F.P(c, 0, 1.4);
  if (detail > 1) {
    stud(out, 'trim', F, c - 0.8, c + 0.8, midY, midY + 1.8, 0.6, 2.2, rgb('ddd3bd'));
    block(out, 'trim', at[0] - 0.8, at[2] - 0.8, at[0] + 0.8, at[2] + 0.8, midY, midY + 0.5, rgb('ddd3bd'));
    cross(out, [at[0], at[2]], midY + 1.8, 4.6);
  }
}

/** Doors, reliefs, round windows and pilasters between the piers. */
function bays(out, F, mid, detail) {
  const y = 1.4;
  const n = detail > 2 ? 10 : 4;
  for (const u of [-12.85, 0, 12.85]) {
    const [half, spring] = u ? [1.55, 6] : [1.95, 7.3];
    const door = arch(mid(u), half, y, spring, half, detail < 2 ? 2 : n);
    pane(out, 'door', F, door, detail < 2 ? 0.12 : 0.06, u > 0 ? DARK : WOOD);
    if (detail < 2) {
      pane(out, 'glass', F, ring(mid(u), u ? 21 : 21.6, u ? 1.3 : 2, u ? 1.3 : 2, 6), 0.12, PANE);
      if (u) pane(out, 'glass', F, ring(mid(u), 13.4, 1.1, 1.1, 6), 0.12, PANE);
      else pane(out, 'trim', F, ring(mid(u), 13.2, 1.9, 1.9, 6), 0.12, SHADE);
      continue;
    }
    for (const [r, R, d] of u ? [[0, 0.4, 0.3]] : [[0, 0.5, 0.35], [0.5, 1.2, 0.6]]) {
      reveal(out, 'trim', F, arch(mid(u), half + R, y, spring, half + R, n), arch(mid(u), half + r, y, spring, half + r, n), d, d, d > 0.5 ? GOLD : WARM);
      if (detail > 2) reveal(out, 'trim', F, arch(mid(u), half + r, y, spring, half + r, n), arch(mid(u), half + r, y, spring, half + r, n), d, 0.06, SHADE);
    }
    if (detail > 2) {
      flat(out, 'door', F, mid(u) - 0.05, mid(u) + 0.05, y, spring + half * 0.9, 0.12, DARK);
      for (const i of range(5)) flat(out, 'door', F, mid(u) - half * 0.95, mid(u) + half * 0.95, y + 0.9 * (i + 1), y + 0.9 * (i + 1) + 0.07, 0.1, WOOD2);
    }
    const k = detail > 2 ? 24 : 12;
    if (u) {
      relief(out, F, mid(u) - 1.25, mid(u) + 1.25, 7.9 + 0.4, 11.7, detail, { color: GOLD, dark: NICHE, light: WARM });
      for (const Y of [13.4, 20.9]) {
        pane(out, 'glass', F, ring(mid(u), Y, 1.15, 1.15, k), 0.05, PANE);
        hoop(out, 'trim', F, mid(u), Y, 1.15, 1.15, 0.4, 0.3, k, WARM);
        if (detail > 2) for (const s of [-0.4, 0.4]) {
          flat(out, 'glass', F, mid(u) + s - 0.04, mid(u) + s + 0.04, Y - 1.05, Y + 1.05, 0.1, SHADE);
          flat(out, 'glass', F, mid(u) - 1.05, mid(u) + 1.05, Y + s - 0.04, Y + s + 0.04, 0.11, SHADE);
        }
      }
      relief(out, F, mid(u) - 1.2, mid(u) + 1.2, 15.2, 17, detail, { color: WARM, dark: NICHE, light: WARM, step: 0.9 });
      relief(out, F, mid(u) - 0.7, mid(u) + 0.7, 22.9, 24.2, detail, { color: WARM, dark: NICHE, light: WARM, step: 0.9 });
      // The wreath over the window in the vault.
      hoop(out, 'trim', F, mid(u), 27.8, 0.85, 0.85, 0.4, 0.3, k, WARM);
      pane(out, 'trim', F, [[mid(u) - 2.2, 25.2], [mid(u) - 0.3, 26.5], [mid(u) + 0.3, 26.5], [mid(u) + 2.2, 25.2]], 0.25, WARM);
      for (const s of [-1, 1]) {
        pilaster(out, F, mid(u) + s * 2.5, 0.42, y, 17.4, 0.45, detail, { color: GOLD, tip: WARM });
        pilaster(out, F, mid(u) + s * 2.3, 0.36, 19.6, 24.4, 0.35, detail, { color: GOLD, tip: WARM, cap: 0.7 });
      }
    } else {
      hoop(out, 'trim', F, mid(u), 13.4, 1.75, 1.75, 0.5, 0.4, k, WARM);
      relief(out, F, mid(u) - 1.2, mid(u) + 1.2, 12.3, 14.6, detail, { color: GOLD, dark: NICHE, light: WARM, frame: GOLD });
      relief(out, F, mid(u) - 2.2, mid(u) + 2.2, 16, 17.3, detail, { color: WARM, dark: NICHE, light: GOLD, frame: WARM, step: 1.1 });
      // The star window.
      pane(out, 'glass', F, ring(mid(u), 21.9, 1.9, 1.9, k), 0.05, rgb('8c7f69'));
      hoop(out, 'trim', F, mid(u), 21.9, 1.9, 1.9, 0.35, 0.3, k, WARM);
      for (const i of range(detail > 2 ? 16 : 8)) {
        const m = detail > 2 ? 16 : 8,
          t = (i * 2 * Math.PI) / m,
          w = Math.PI / m;
        const P = (r, a) => [mid(u) + r * Math.cos(a), 21.9 + r * Math.sin(a)];
        pane(out, 'trim', F, [P(1.9, t - w), P(1.05, t), P(1.9, t + w)], 0.12, WARM);
      }
      relief(out, F, mid(u) - 1, mid(u) + 1, 24.6, 26, detail, { color: WARM, dark: NICHE, light: GOLD, frame: WARM, step: 1 });
      // The jar of lilies in the vault between two rings.
      for (const s of [-1, 1]) hoop(out, 'trim', F, mid(u) + s * 2.6, 31.4, 0.7, 0.7, 0.35, 0.3, k, GOLD);
      lathe(out, 'trim', (() => { const p = F.P(mid(u), 0, 0.7); return [p[0], p[2]]; })(), [[28.4, 0.5, 0.5], [29.4, 0.45, 0.45], [30, 0.8, 0.8], [30.9, 0.35, 0.35], [31.6, 0.75, 0.75], [32.8, 0.1, 0.1]], detail > 2 ? 8 : 5, WARM, { capTop: false });
      for (const s of [-1, 1]) {
        pilaster(out, F, mid(u) + s * 3.9, 0.55, y, 17.4, 0.5, detail, { color: GOLD, tip: WARM });
        pilaster(out, F, mid(u) + s * 3.6, 0.45, 19.6, 27.6, 0.4, detail, { color: GOLD, tip: WARM });
        const p = F.P(mid(u) + s * 5.2, 0, 0.8);
        figure(out, [p[0], 5.2, p[2]], 2.5, detail, { color: rgb('e4d9c0') });
        stud(out, 'trim', F, mid(u) + s * 5.2 - 0.5, mid(u) + s * 5.2 + 0.5, 4.5, 5.2, 0, 1.3, WARM, { bottom: true });
      }
    }
  }
}

/** The platform and steps before the front. */
function steps(out, detail) {
  block(out, 'paving', -68.9, -19.6, -60, 20.4, FOOT, 1.4, PAVE);
  const F = wallFace([-68.9, -17], [-68.9, 4]);
  if (detail > 1) stairs(out, 'paving', F, 0, 21, -0.1, 1.4, 0, 3.2, detail > 2 ? 8 : 4, STEP);
  else face(out, 'paving', [[-68.9, 1.4, -17], [-68.9, 1.4, 4], [-72.1, -0.1, 4], [-72.1, -0.1, -17]], UP, STEP);
}

// -------------------------------------------------------------------------------------------------- the tower

function tower(out, detail) {
  const [x0, z0, x1, z1] = [-62.9, -45.4, -46.5, -29.4];
  const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const TOPB = 40.2;
  block(out, 'stone', x0, z0, x1, z1, FOOT, TOPB, SAND, { topSlot: 'trim', topColor: WEATHER });
  const ch = 2.6;
  const oct = (e = 0) => [[x0 + 0.5 - e, z0 + ch], [x0 + 0.5 - e, z1 - ch], [x0 + ch, z1 - 0.5 + e], [x1 - ch, z1 - 0.5 + e], [x1 - 0.5 + e, z1 - ch], [x1 - 0.5 + e, z0 + ch], [x1 - ch, z0 + 0.5 - e], [x0 + ch, z0 + 0.5 - e]];
  const Y = 57.4;
  const S = sides(x, z, (x1 - x0) / 2, (z1 - z0) / 2);
  if (!detail) {
    block(out, 'stone', x0 + 0.6, z0 + 0.6, x1 - 0.6, z1 - 0.6, TOPB, Y, GOLD, { top: false });
    block(out, 'trim', x0, z0, x1, z1, Y - 1.4, Y + 0.2, WARM, { bottom: true, topColor: WEATHER });
    for (const F of S) flat(out, 'glass', F, -2, 2, 44, 52, -0.4, DARK);
    return;
  }
  // Corner piers of the three lower storeys and their cornices.
  for (const F of S) {
    const h = F === S[0] || F === S[2] ? (x1 - x0) / 2 : (z1 - z0) / 2;
    for (const s of [-1, 1]) stud(out, 'stone', F, s * (h - 1.6) - 1.6, s * (h - 1.6) + 1.6, FOOT, TOPB - 2, 0, 0.9, GOLD, { top: false });
    for (const [a, b, d] of [[13, 14.2, 1.3], [26.4, 27.6, 1.3], [38.2, TOPB, 1.7]]) stud(out, 'trim', F, -h - d + 0.02, h + d - 0.02, a, b, 0, d, WARM, { bottom: true });
    if (detail < 2) {
      pane(out, 'glass', F, arch(0, 1.6, 44.5, 51, 1.6, 2), -0.3, DARK);
      continue;
    }
    const n = detail > 2 ? 10 : 4;
    for (const [lo, sp, r] of [[2.4, 8.4, 3.2], [15.6, 21.8, 3.4], [28.6, 33.6, 3.2]]) {
      reveal(out, 'trim', F, arch(0, r + 0.5, lo, sp, r + 0.5, n), arch(0, r, lo, sp, r, n), 0.25, 0.25, WARM);
      if (detail > 2) reveal(out, 'trim', F, arch(0, r + 0.5, lo, sp, r + 0.5, n), arch(0, r + 0.5, lo, sp, r + 0.5, n), 0, 0.25, WARM);
      win(out, F, 0, sp - 3.6, 1.1, 1.7, minor(detail), { color: WARM, glass: DARK, bars: [0, 0] });
      win(out, F, 0, sp - 0.2, 1, 1.4, detail, { color: WARM, glass: DARK, bars: [0, 0], hood: 'gable' });
      for (const s of [-1, 1]) pilaster(out, F, s * 4.2, 0.4, lo - 1.3, sp + 4.2, 0.4, detail, { color: GOLD, tip: WARM });
    }
  }
  // The belfry: cut corners with columns, a great arch in each face holding three bell openings.
  const P = oct();
  const faces = facesOf(P);
  const n = detail > 2 ? 12 : 5;
  for (const [i, F] of faces.entries()) {
    const c = F.length / 2;
    if (F.length < 6) {
      flat(out, 'stone', F, 0, F.length, TOPB, Y, 0, GOLD);
      if (detail > 1) win(out, F, c, 45.5, 0.9, 3, minor(detail), { head: 'round', color: WARM, glass: NICHE, glassSlot: 'trim', bars: [0, 0] });
      continue;
    }
    if (detail < 2) {
      flat(out, 'stone', F, 0, F.length, TOPB, Y, 0, GOLD);
      pane(out, 'glass', F, arch(c, 0.9, 44.5, 50, 0.9, 2), 0.12, DARK);
      for (const s of [-1, 1]) pane(out, 'glass', F, arch(c + s * 2.1, 0.55, 45.2, 48.6, 0.55, 1), 0.12, DARK);
      continue;
    }
    const [r, lo, sp] = [3.5, 43.2, 49.6];
    const hole = arch(c, r, lo, sp, r, n);
    flat(out, 'stone', F, 0, F.length, TOPB, lo, 0, GOLD);
    pierced(out, 'stone', F, 0, F.length, lo, Y, hole, 0, GOLD);
    reveal(out, 'stone', F, hole, hole, 0, -1, SHADE);
    reveal(out, 'trim', F, arch(c, r + 0.6, lo, sp, r + 0.6, n), hole, 0.2, 0.2, WARM);
    face(out, 'trim', [F.P(c - r, lo, 0), F.P(c + r, lo, 0), F.P(c + r, lo, -1), F.P(c - r, lo, -1)], UP, WEATHER);
    pane(out, 'stone', F, hole, -1, SAND);
    const G = { ...F, P: (a, b, d) => F.P(a, b, d - 1) };
    win(out, G, c, 44.4, 1.7, 6, detail, { head: 'round', color: WARM, glass: DARK, bars: [0, 0], frame: 0.35 });
    for (const s of [-1, 1]) win(out, G, c + s * 2.2, 44.8, 1.1, 4, detail, { head: 'round', color: WARM, glass: DARK, bars: [0, 0], frame: 0.25 });
    oculus(out, G, c, 51.7, 0.55, 0.55, detail, { color: WARM, glass: DARK });
    if (detail > 2) {
      const at = F.P(c, 0, -0.75);
      lathe(out, 'door', [at[0], at[2]], [[45.6, 0.6, 0.6], [46.1, 0.48, 0.48], [47.1, 0.3, 0.3], [47.3, 0, 0]], 8, rgb('55503f'), { capTop: false });
    }
    for (const s of [-1, 1]) {
      const at = F.P(c + s * (c - 0.35), 0, 0.35);
      block(out, 'trim', at[0] - 0.75, at[2] - 0.75, at[0] + 0.75, at[2] + 0.75, TOPB - 0.05, 43, WARM);
      column(out, [at[0], at[2]], 0.48, 43, 54, detail, { sides: detail > 2 ? 10 : 6, color: GOLD, tip: WARM });
    }
    void i;
  }
  const ringY = detail > 2 ? [[0, 53.9], [0.9, 53.95], [0.9, 55.3], [1.1, 55.6], [1.6, 56.4], [1.6, 57], [0.6, Y + 0.2], [-0.3, Y + 0.2]] : [[0, 54], [1, 54.6], [1.5, 56.6], [1.5, Y], [-0.3, Y + 0.2]];
  sweep(out, 'trim', P, ringY, WARM);
  if (detail > 1) sweep(out, 'trim', P, [[0, TOPB], [0.5, TOPB], [0.5, 42.6], [0, 42.8]], WARM);
  cap(out, 'trim', P, Y + 0.05, WEATHER);
  // The low tiled hut on top.
  block(out, 'stone', x - 4.5, z - 5.5, x + 4.5, z + 5.5, Y, Y + 0.9, SAND, { top: false });
  hipRoof(out, 'roof', x - 4.5, z - 5.5, x + 4.5, z + 5.5, Y + 0.9, Y + 2.1, TILE2, { over: 0.2, thick: 0 });
  if (detail > 1) {
    block(out, 'stone', x1 - 4, z0 + 1.2, x1 - 1.6, z0 + 3.6, Y, Y + 1.6, SAND);
    hipRoof(out, 'roof', x1 - 4, z0 + 1.2, x1 - 1.6, z0 + 3.6, Y + 1.6, Y + 2.6, TILE, { over: 0.25, thick: 0.1 });
  }
}

/** A round corner turret with its little dome, lantern and finial. */
function turret(out, [x, z], r, y0, y1, detail, color = GOLD) {
  const n = pick(detail, 5, 6, 8, 16);
  lathe(out, 'stone', [x, z], [[y0, r, r], [y1, r, r]], n, color, { capTop: false });
  const L = (s, k, c) => lathe(out, s, [x, z], k, n, c, { capTop: false });
  if (detail > 1) L('trim', [[y1 - 0.9, r + 0.02, r + 0.02], [y1 - 0.3, r + 0.5, r + 0.5], [y1, r + 0.5, r + 0.5], [y1 + 0.05, r * 0.9, r * 0.9]], WARM);
  const h = r * 1.25;
  L('roof', detail > 1 ? [[y1, r, r], [y1 + h * 0.45, r * 0.93, r * 0.93], [y1 + h * 0.8, r * 0.68, r * 0.68], [y1 + h, r * 0.3, r * 0.3]] : [[y1, r * 1.05, r * 1.05], [y1 + h, r * 0.3, r * 0.3]], DOME);
  lathe(out, 'trim', [x, z], detail > 1 ? [[y1 + h * 0.95, r * 0.3, r * 0.3], [y1 + h * 1.35, r * 0.26, r * 0.26], [y1 + h * 1.4, r * 0.38, r * 0.38], [y1 + h * 1.6, r * 0.2, r * 0.2], [y1 + h * 1.9, r * 0.22, r * 0.22], [y1 + h * 2.4, 0, 0]] : [[y1 + h, r * 0.3, r * 0.3], [y1 + h * 2.3, 0, 0]], pick(detail, 3, 4, 6, 8), WARM, { capTop: false });
  if (detail > 1) for (const k of range(4)) win(out, tangent([x, z], r * Math.cos(Math.PI / n), 45 + 90 * k), 0, y1 - 3.6, r * 0.5, 2, minor(detail), { head: 'round', color: WARM, glass: NICHE, glassSlot: 'trim', bars: [0, 0], frame: 0.15 });
}

// ----------------------------------------------------------------------------------------------- the Sagrario

function sagrario(out, detail) {
  const [x0, x1, z0, z1] = [-57.6, -22, 35, 70.4];
  const [LOW, HIGH] = [17.6, 24.4];
  const c = [-38.6, 51.8];
  block(out, 'stone', x0, z0, x1, z1, FOOT, LOW, GOLD, { topSlot: 'trim', topColor: WEATHER });
  const arms = [[x0 + 0.3, c[1] - 6.1, x1 - 0.3, c[1] + 6.1], [c[0] - 6.1, z0 + 0.3, c[0] + 6.1, z1 - 0.3]];
  // The crossing arms stand higher under hipped tiles; the corners carry little roofs of their own.
  const O = { over: 0.2, thick: 0 };
  for (const [i, [a, b, e, d]] of arms.entries()) {
    block(out, 'stone', a, b, e, d, LOW, HIGH - i * 0.02, GOLD, { top: false });
    hipRoof(out, 'roof', a, b, e, d, HIGH + 0.05 - i * 0.02, HIGH + 3 - i * 0.02, i ? TILE : TILE2, O);
    if (detail) cornice(out, rect(a, b, e, d), HIGH + 0.2 - i * 0.02, 1.1, 0.6, detail, WARM);
  }
  if (detail) {
    for (const [a, b, e, d] of [[x0 + 1, z0 + 0.8, c[0] - 6.8, c[1] - 6.8], [c[0] + 6.8, z0 + 0.8, x1 - 1, c[1] - 6.8], [x0 + 5, c[1] + 6.8, c[0] - 6.8, z1 - 1], [c[0] + 6.8, c[1] + 6.8, x1 - 1, z1 - 1]]) hipRoof(out, 'roof', a, b, e, d, LOW + 0.3, LOW + 3, TILE, { over: 0, thick: detail > 1 ? 0.3 : 0 });
    cornice(out, rect(x0, z0, x1, z1), LOW + 0.2, 1.7, 1.1, detail, WARM);
  }
  // The dome over the crossing: ten green sides on a low drum.
  const rot = Math.PI / 10,
    m = detail ? 10 : 6;
  lathe(out, 'stone', c, [[HIGH - 0.5, 6.3, 6.3], [27.4, 6.3, 6.3]], m, GOLD, { capTop: false, rotation: rot });
  lathe(out, 'glaze', c, detail ? [[27.2, 6.3, 6.3], [27.3, 6.9, 6.9], [30.7, 1.9, 1.9]] : [[27.3, 6.8, 6.8], [32.8, 0, 0]], m, GREEN, { capTop: false, rotation: rot });
  if (!detail) return;
  lathe(out, 'trim', c, [[30.6, 1.7, 1.7], [31.5, 1.7, 1.7]], m, BAND, { capTop: false, rotation: rot });
  lathe(out, 'glaze', c, [[31.4, 1.7, 1.7], [31.4, 2.2, 2.2], [33, 0, 0]], m, GREEN2, { capTop: false, rotation: rot });
  if (detail > 1) for (const k of range(5)) win(out, tangent(c, 6.3 * Math.cos(Math.PI / 10), 90 - k * 72), 0, 25.2, 1.1, 1.6, minor(detail), { head: 'round', color: WARM, glass: DARK, bars: [1, 1], frame: 0.18 });
  // Small round turrets on the corners of the arms.
  if (detail > 1) for (const s of [-1, 1]) {
    for (const x of [x0 + 0.8, x1 - 0.8]) turretlet(out, [x, c[1] + s * 5.7], HIGH, detail);
    for (const z of [z0 + 0.8, z1 - 0.8]) turretlet(out, [c[0] + s * 5.7, z], HIGH, detail);
  }
  // West front on the street and the plainer south one.
  const W = wallFace([x0, z0], [x0, z1]);
  doorway(out, W, c[1] - z0, detail);
  if (detail > 1) for (const u of [2.2, 5.2, 8.2, c[1] - z0 + 7.6, c[1] - z0 + 10.6]) pilaster(out, W, u, 0.75, 1, LOW - 1.5, 0.35, detail, { color: GOLD, tip: WARM });
  const Wh = wallFace([x0 + 0.3, c[1] - 6.1], [x0 + 0.3, c[1] + 6.1]);
  win(out, Wh, 6.1, LOW + 0.8, 1.5, 2.2, detail, { head: 'round', color: WARM, glass: PANE });
  const S = wallFace([x0, z1], [x1, z1]);
  for (const u of [8, 19, 30]) win(out, S, u, 11, 1.8, 2.8, detail, { head: 'round', color: WARM, glass: PANE });
  if (detail > 1) for (const u of [13, 25, 34.6]) stud(out, 'stone', S, u - 0.8, u + 0.8, FOOT, LOW - 1.6, 0, 0.35, SAND, { top: false });
  // The domed corner turret toward the street.
  turret(out, [x0 + 3.2, z1 - 3.2], 3, LOW - 0.5, 24, detail);
}

const turretlet = (out, at, y, detail) => {
  lathe(out, 'stone', at, [[y - 0.8, 0.85, 0.85], [y + 1.2, 0.85, 0.85]], detail > 2 ? 10 : 5, GOLD, { capTop: false });
  lathe(out, 'roof', at, detail > 2 ? [[y + 1.2, 1, 1], [y + 1.9, 0.75, 0.75], [y + 2.3, 0.15, 0.15], [y + 3, 0.1, 0.1]] : [[y + 1.2, 1, 1], [y + 2.6, 0, 0]], detail > 2 ? 10 : 5, DOME, { capTop: false });
};

/** The marble front of the Sagrario: door between paired columns, a niche storey above. */
function doorway(out, F, u, detail) {
  const G = rgb('b5b0a4'),
    G2 = rgb('a29d91');
  if (detail < 2) return pane(out, 'door', F, arch(u, 2, 0.6, 5.2, 2, 2), 0.12, WOOD);
  const y = 0.6;
  const n = detail > 2 ? 9 : 4;
  flat(out, 'trim', F, u - 4.8, u + 4.8, y, 9.6, 0.15, G2);
  flat(out, 'trim', F, u - 4.2, u + 4.2, 9.6, 15, 0.15, G2);
  pane(out, 'door', F, arch(u, 2, y, 5.2, 2, n), 0.22, WOOD);
  reveal(out, 'trim', F, arch(u, 2.6, y, 5.2, 2.6, n), arch(u, 2, y, 5.2, 2, n), 0.5, 0.5, G);
  if (detail > 2) {
    flat(out, 'door', F, u - 0.05, u + 0.05, y, 7, 0.28, DARK);
    for (const i of range(5)) flat(out, 'door', F, u - 1.9, u + 1.9, y + 0.85 * (i + 1), y + 0.85 * (i + 1) + 0.08, 0.27, WOOD2);
  }
  for (const s of [-1, 1]) {
    stud(out, 'trim', F, u + s * 3.9 - 1.1, u + s * 3.9 + 1.1, y - 0.5, y + 2.2, 0, 1.4, G);
    for (const e of [-0.55, 0.55]) {
      const at = F.P(u + s * 3.9 + e, 0, 0.85);
      column(out, [at[0], at[2]], 0.33, y + 2.2, 8.4, detail, { sides: detail > 2 ? 10 : 6, color: G2, tip: G });
      const up = F.P(u + s * 3.5 + e * 0.9, 0, 0.75);
      column(out, [up[0], up[2]], 0.26, 10, 13.6, detail, { sides: detail > 2 ? 10 : 6, color: G2, tip: G });
    }
    stud(out, 'trim', F, u + s * 3.5 - 1, u + s * 3.5 + 1, 13.6, 14.4, 0, 1.2, G, { bottom: true });
    win(out, F, u + s * 1.7, 10.6, 0.8, 1.6, detail, { head: 'round', color: G, glass: rgb('8c877b'), glassSlot: 'trim', bars: [0, 0], d: 0.15 });
    pediment(out, F, u + s * 3.5, 1.1, 14.4, 0.7, 1.25, 0, detail, { stone: G2, color: G, roof: G, roofSlot: 'trim' });
  }
  stud(out, 'trim', F, u - 5.1, u + 5.1, 8.4, 9.7, 0, 1.4, G, { bottom: true });
  win(out, F, u, 10.4, 1.5, 3, detail, { head: 'round', color: G, glass: rgb('8c877b'), glassSlot: 'trim', bars: [0, 0], d: 0.15, hood: 'bow' });
  const at = F.P(u, 0, 0.6);
  figure(out, [at[0], 10.4, at[2]], 1.9, detail, { color: rgb('eeeae0') });
}

// ------------------------------------------------------------------------- the Royal Chapel, sacristy and Lonja

/** A Gothic crest: a pierced parapet with small pinnacles. */
function crest(out, path, y, h, detail, closed = true) {
  if (detail < 2) return sweep(out, 'trim', path, [[0, y - 0.8], [0.3, y - 0.4], [0.3, y + h]], CREAM, { closed });
  sweep(out, 'trim', path, [[0, y - 0.7], [0.35, y - 0.4], [0.35, y], [0.12, y + 0.05], [0.12, y + h * 0.75], [-0.18, y + h * 0.75], [-0.18, y]], CREAM, { closed });
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length < 1.5) continue;
    const step = detail > 2 ? 1.1 : 3.6;
    const m = Math.max(1, Math.round(F.length / step));
    for (const k of range(m)) {
      const u = (F.length * (k + 0.5)) / m,
        w = F.length / m;
      pane(out, 'trim', F, detail > 2 ? ring(u, y + h * 0.4, w * 0.32, h * 0.26, 6) : [[u - w * 0.38, y + h * 0.15], [u - w * 0.38, y + h * 0.62], [u + w * 0.38, y + h * 0.62], [u + w * 0.38, y + h * 0.15]], 0.17, LACE);
      if (detail > 2) tri(out, 'trim', F.P(u - w * 0.42, y + h * 0.75, 0.1), F.P(u + w * 0.42, y + h * 0.75, 0.1), F.P(u, y + h * 1.12, -0.03), CREAM);
    }
    const p = Math.max(1, Math.round(F.length / (detail > 2 ? 5 : 9)));
    for (const k of range(p)) {
      const at = F.P((F.length * (k + 0.5)) / p, 0, 0);
      pinn(out, [at[0], at[2]], 0.17, y, y + h * 1.05, y + h * 1.9, detail, CREAM);
    }
  }
}

function royal(out, detail) {
  const Y = 21.6;
  const main = [[-13.8, 34.8], [-13.8, 48.3], [13.5, 48.3], [13.5, 53.2], [26.4, 53.2], [26.4, 48.3], [32.6, 48.3], [37.8, 45.2], [37.8, 38.2], [33, 34.8]];
  if (detail < 2) {
    extrude(out, 'stone', main, FOOT, Y, CREAM2, { topSlot: 'roof', topColor: TILE2 });
    if (detail) crest(out, main, Y, 1.7, detail);
  } else {
    wallRun(out, 'stone', [...main, main[0]], FOOT, Y, CREAM2);
    crest(out, main, Y, 1.7, detail);
    cap(out, 'trim', main, Y - 0.1, LACE);
  }
  hipRoof(out, 'roof', -13, 35.4, 36.4, 47.7, Y + 0.1, Y + 4.4, TILE, { over: 0, thick: 0 });
  hipRoof(out, 'roof', 14.1, 41, 25.8, 52.6, Y + 0.15, Y + 4, TILE2, { over: 0, thick: 0 });
  // South chapels with their own lower crest, on the forecourt.
  const low = [[-6.6, 48.3], [-6.6, 54], [13.4, 54]];
  const L = 13.8;
  block(out, 'stone', -6.6, 48.3, 13.5, 54, FOOT, L, CREAM2, { topSlot: 'roof', topColor: rgb('b98a6a') });
  if (detail) crest(out, low, L, 1.7, detail, false);
  const S = wallFace([-6.6, 54], [13.5, 54]);
  // The sacristy, now the museum.
  block(out, 'stone', 13.5, 53.2, 37, 69, FOOT, 16.4, CREAM2, { topSlot: 'trim', topColor: LACE });
  if (detail) crest(out, [[13.5, 53.2], [13.5, 69], [37, 69], [37, 48.6]], 16.4, 1.5, detail, false);
  hipRoof(out, 'roof', 14.2, 54, 36.4, 67, 16.5, 20, TILE, { over: 0, thick: 0 });
  // Plain houses closing the block toward the apse.
  block(out, 'stone', 38.6, 50.5, 49, 68.8, FOOT, 14.2, rgb('d8c6a2'), { top: false });
  hipRoof(out, 'roof', 38.6, 50.5, 49, 68.8, 14.2, 16.8, TILE2, { over: 0.4, thick: detail > 1 ? 0.2 : 0 });
  lonja(out, detail);
  if (!detail) return;
  // Buttresses with crocketed pinnacles.
  const pier = (x, z, r, top, y1) => {
    block(out, 'stone', x - r, z - r, x + r, z + r, FOOT, y1, CREAM2, { top: detail < 2 });
    if (detail > 2) for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pinn(out, [x + dx * r * 0.72, z + dz * r * 0.72], r * 0.2, y1, y1 + 1.2, y1 + 2.6, detail, CREAM);
    pinn(out, [x, z], r * 0.55, y1, y1 + 2.2, top, detail, CREAM);
  };
  for (const [x, z] of [[14.1, 69.3], [25.4, 69.3], [36.6, 69.3]]) pier(x, z, 1.2, 24.6, 17.6);
  for (const [x, z] of [[-13.6, 48.6], [2.6, 48.6], [13.6, 53.1], [26.4, 53.1], [37.6, 45.4], [37.6, 38], [33, 35]]) pier(x, z, 0.75, 28.4, Y + 0.6);
  if (detail < 2) {
    for (const u of [4.5, 14]) lancet(out, S, u, 7, 0.9, 11, detail, { glass: PANE });
    return;
  }
  const H = wallFace([-13.8, 48.3], [13.5, 48.3]);
  for (const u of [11, 22]) lancet(out, H, u, 15.6, 1.1, 19.6, detail, { color: CREAM, glass: PANE, lights: 2 });
  lancet(out, S, 15.6, 6.4, 1.25, 11.4, detail, { color: CREAM, glass: PANE, lights: 2, bars: 5, eye: false });
  gablet(out, S, 15.6, 1.9, L + 0.1, L + 3.4, 0.45, detail, { color: CREAM, field: CREAM2 });
  relief(out, { ...S, P: (a, b, d) => S.P(a, b, d + 0.45) }, 15, 16.2, L + 0.7, L + 1.9, detail, { color: CREAM, dark: LACE, light: CREAM });
  // The Plateresque door under its tiled hood.
  const u = 4.6,
    y = 1.6;
  flat(out, 'trim', S, u - 2.7, u + 2.7, y, 6.6, 0.15, rgb('c9c2b2'));
  pane(out, 'door', S, arch(u, 1.15, y, 4, 1.15, detail > 2 ? 7 : 3), 0.2, WOOD);
  reveal(out, 'trim', S, arch(u, 1.55, y, 4, 1.55, detail > 2 ? 7 : 3), arch(u, 1.15, y, 4, 1.15, detail > 2 ? 7 : 3), 0.4, 0.4, CREAM);
  for (const s of [-1, 1]) pilaster(out, S, u + s * 2.1, 0.4, y, 6, 0.55, detail, { color: CREAM2, tip: CREAM });
  stud(out, 'trim', S, u - 2.8, u + 2.8, 6, 6.7, 0, 0.8, CREAM, { bottom: true });
  flat(out, 'stone', S, u - 2.6, u + 2.6, 6.7, 10.4, 0.12, rgb('b98f62'));
  for (const s of [-1, 0, 1]) win(out, S, u + s * 1.1, 7, 0.75, s ? 1.5 : 2, detail, { head: 'round', color: CREAM, glass: LACE, glassSlot: 'trim', bars: [0, 0], d: 0.12 });
  pediment(out, S, u, 3, 10.1, 1.5, 1.6, 0, detail, { stone: rgb('b98f62'), color: WOOD, roof: TILE2, slot: 'door' });
  // Windows of the sacristy.
  const M = wallFace([13.5, 69], [37, 69]);
  for (const v of [6.4, 17.4]) lancet(out, M, v, 6, 0.9, 9.6, detail, { color: CREAM, glass: PANE, lights: 1, eye: false });
  const Q = wallFace([13.5, 53.2], [13.5, 69]);
  lancet(out, Q, 9, 6, 0.8, 9.2, detail, { color: CREAM, glass: PANE, lights: 1, eye: false });
}

/** The merchants' exchange: two storeys of arches on the forecourt. */
function lonja(out, detail) {
  const [x0, z0, x1, z1] = [-21.7, 50, -6.9, 70.8];
  const Y = 12.4,
    tone = rgb('c5a878');
  block(out, 'stone', x0, z0, x1, z1, FOOT, Y, tone, { top: false });
  hipRoof(out, 'roof', -14, z0, x1, z1, Y, Y + 2.2, TILE2, { over: 0.4, thick: detail > 1 ? 0.2 : 0 });
  hipRoof(out, 'roof', x0, z0, -14, z1, Y - 0.05, Y + 2, TILE, { over: 0.3, thick: detail > 1 ? 0.2 : 0 });
  if (!detail) return;
  const E = wallFace([x1, z1], [x1, 54]),
    S = wallFace([x0, z1], [x1, z1]);
  for (const [F, at] of [[E, [2.6, 6.4, 10.2, 14]], [S, [11.8]]]) {
    for (const [i, u] of at.entries()) {
      const k = detail > 2 ? 8 : 3;
      pane(out, 'glass', F, arch(u, 1.4, 1.4, 4.6, 1.4, detail < 2 ? 1 : k), 0.08, i || F === S ? rgb('8a7a5e') : WOOD);
      pane(out, 'glass', F, arch(u, 1.4, 8.2, 9.4, 1.4, detail < 2 ? 1 : k), 0.08, rgb('5b3f38'));
      if (detail < 2) continue;
      for (const [lo, sp] of [[1.4, 4.6], [8.2, 9.4]]) {
        reveal(out, 'trim', F, arch(u, 1.8, lo, sp, 1.8, k), arch(u, 1.4, lo, sp, 1.4, k), 0.25, 0.25, tone);
        reveal(out, 'trim', F, arch(u, 1.4, lo, sp, 1.4, k), arch(u, 1.4, lo, sp, 1.4, k), 0.25, 0.08, SHADE);
      }
      flat(out, 'glass', F, u - 0.8, u + 0.8, 1.5, 3.6, 0.14, PANE);
      relief(out, F, u - 1.4, u + 1.4, 4, 4.5, detail, { color: tone, dark: SHADE, light: WARM, step: 1 });
      flat(out, 'trim', F, u - 1.7, u + 1.7, 7.6, 8.5, 0.2, tone);
      if (detail > 2) for (const j of range(4)) flat(out, 'trim', F, u - 1.45 + j * 0.78, u - 0.9 + j * 0.78, 7.8, 8.3, 0.26, SHADE);
      for (const s of [-1, 1]) {
        const p = F.P(u + s * 1.9, 0, 0.18);
        column(out, [p[0], p[2]], 0.17, 1.4, 4.6, detail, { sides: detail > 2 ? 8 : 5, color: WARM });
        column(out, [p[0], p[2]], 0.15, 8.5, 9.6, detail, { sides: detail > 2 ? 8 : 5, color: WARM });
      }
    }
    if (detail > 1) stud(out, 'trim', F, 0, F.length, 7.1, 7.5, 0, 0.3, WARM, { bottom: true });
  }
}

// ------------------------------------------------------------------------------------------------------ the levels

function build(out, detail) {
  nave(out, detail);
  apse(out, detail);
  drum(out, detail);
  front(out, detail);
  steps(out, detail);
  tower(out, detail);
  turret(out, [-60.6, 32], 3, FOOT, 26, detail);
  sagrario(out, detail);
  royal(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'stone', 'roof', 'glaze', 'trim', 'glass', 'door'] });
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
