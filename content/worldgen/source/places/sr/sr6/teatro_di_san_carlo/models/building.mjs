/**
 * Teatro di San Carlo in Naples: Antonio Niccolini's front of 1810-12, a base of dark rough stone with five open
 * arches and reliefs of the Muses under a white loggia of fourteen Ionic columns, with the low gabled attic and the
 * group of Parthenope over it; the side to Piazza Trieste e Trento; and behind, the tall roofs over the
 * auditorium and the stage, with the brick-red blocks that tie the theatre to the Royal Palace.
 *
 * Frame (footprint.json): +Z runs out through the arches to Via San Carlo, +X lies toward Piazza Trieste e Trento,
 * Y = 0 is the pavement. Plan: the mapped outline. Heights: photographs scaled to the 14 m deep porch.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** A standing figure, h meters tall. */
function figure(out, [x, y, z], h, detail, { slot = 'trim', color } = {}) {
  const r = h * 0.15;
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h * 0.76, r, r], [y + h, r * 0.3, r * 0.3]], 4, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.5, r * 0.85, r * 0.85], [y + h * 0.76, r * 1.1, r * 1.1], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.9, r * 0.55, r * 0.55], [y + h, r * 0.2, r * 0.2]], 6, color);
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
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.93 },
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.86 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};
const STONE = rgb('88868b'),
  JOINT = rgb('55535a'),
  BLOCK = rgb('959398'),
  WALL = rgb('d3d7d5'),
  WHITE = rgb('eeeeea'),
  DARK = rgb('66656c'),
  RAIL = rgb('d8d2c0'),
  RAILDARK = rgb('77736a'),
  RELIEF = rgb('c9c69a'),
  REDARK = rgb('a19d72'),
  RELIGHT = rgb('dcdab4'),
  TERRA = rgb('c99a5e'),
  GOLD = rgb('b7ad74');
const RED = rgb('d98a66'),
  GREY = rgb('aaa191'),
  TILE = rgb('b86b53'),
  BROWN = rgb('9a7a60'),
  RIDGE = rgb('96543f'),
  PALE = rgb('e4e4dd'),
  GLASS = rgb('59646b'),
  SHUTTER = rgb('e6e4da'),
  DOOR = rgb('3b3b36'),
  SHADE = rgb('5c5a5c'),
  FLOOR = rgb('8b8782');

const X = { l: -21.2, r: 20.4, wing: -37.2 };
const Z = { front: 39.8, side: 25.8, stage: -14, palace: -25.4, back: -50.3 };
/** Balcony, main cornice, attic, upper eaves. */
const H = { belt: 6.3, balcony: 13.3, cornice: 22.2, attic: 24.5, upper: 31.2, stage: 36.4 };
const ARCH = { half: 1.85, spring: 6.3 };

const front = facade([0, Z.front], [1, 0]);
const west = wallFace([X.r, Z.front], [X.r, Z.palace]);
const east = wallFace([X.l, Z.side], [X.l, Z.front]);
/** The middle of the side toward the square, measured from the north corner. */
const MID = 33.9;

/** Rough stone base: a wall run with round arches cut through or drawn in, belt and roundels. */
function base(out, F, a, b, arches, detail, { proud = 0, seed = 0 } = {}) {
  const top = H.balcony - 0.5,
    n = pick(detail, 1, 1, 3, 8);
  const open = arches.filter((o) => o.open);
  let u = a;
  for (const { at } of open) {
    const [l, r] = [at - 3.2, at + 3.2];
    if (l > u) flat(out, 'stone', F, u, l, -1.2, top, 0, STONE);
    const o = arch(at, ARCH.half, 0, ARCH.spring, ARCH.half, n);
    pierced(out, 'stone', F, Math.max(u, l), r, 0, top, o, 0, STONE);
    flat(out, 'stone', F, Math.max(u, l), r, -1.2, 0, 0, STONE);
    reveal(out, 'stone', F, o, o, 0, -1.6, DARK);
    pierced(out, 'stucco', F, Math.max(u, l), r, 0, 8.7, o, -1.6, PALE, true);
    u = r;
  }
  if (b > u) flat(out, 'stone', F, u, b, -1.2, top, 0, STONE);
  const gaps = arches.map(({ at }) => [at, ARCH.half + 0.1, 0, ARCH.spring]);
  courses(out, F, a, b, 1.4, top, detail, { color: JOINT, h: 0.66, w: 2.1, gaps, seed, t: 0.1 });
  if (detail > 1) stud(out, 'stone', F, a, open.length ? open[0].at - ARCH.half : b, -1.2, 1.3, 0, 0.14, DARK);
  if (detail > 1 && open.length) stud(out, 'stone', F, open.at(-1).at + ARCH.half, b, -1.2, 1.3, 0, 0.14, DARK);
  let from = a;
  for (const { at } of [...arches, { at: b + ARCH.half }]) {
    if (at - ARCH.half > from && detail) stud(out, 'trim', F, from, at - ARCH.half, H.belt - 0.25, H.belt + 0.15, 0, 0.2, DARK, { bottom: detail > 2 });
    from = at + ARCH.half;
  }
  for (const { at, open: through, kind = 'door' } of arches) {
    wedges(out, F, at, ARCH.spring, ARCH.half + 0.02, ARCH.half + 1.25, detail, { color: BLOCK, d: 0.12, n: detail > 2 ? 11 : 5, step: 0.16 });
    if (through) continue;
    const o = arch(at, ARCH.half, 0, ARCH.spring, ARCH.half, n);
    if (detail < 2) {
      pane(out, 'glass', F, o, 0.12, kind === 'door' ? PALE : STONE);
      flat(out, 'glass', F, at - 0.9, at + 0.9, 0, 4.4, 0.2, DOOR);
      continue;
    }
    pane(out, 'trim', F, o, 0.04, kind === 'door' ? PALE : DARK);
    if (kind === 'door') win(out, F, at, 0, 1.7, 4.3, detail, { color: GREY, glass: DOOR, bar: DARK, frame: 0.45, bars: [1, 3], hood: 'gable', sill: false, d: 0.05 });
    else {
      win(out, F, at, 0, 1.9, 4.2, detail, { color: kind === 'blind' ? DARK : GREY, glass: kind === 'blind' ? DARK : DOOR, bar: DARK, frame: 0.3, bars: [1, 2], sill: false, d: 0.05 });
      pane(out, 'glass', F, arch(at, 1.45, ARCH.spring - 0.05, ARCH.spring, 1.45, detail > 2 ? 6 : 3).slice(1, -1), 0.1, GLASS);
      if (detail > 2) for (const k of range(5)) {
        const t = ((k + 1) * Math.PI) / 6;
        const [c, s] = [Math.cos(t), Math.sin(t)];
        face(out, 'trim', [[-0.04, 0], [0.04, 0], [0.04, 1.42], [-0.04, 1.42]].map(([p, q]) => F.P(at + q * c + p * s, ARCH.spring + q * s - p * c, 0.14)), out3(F), WHITE);
      }
      stud(out, 'trim', F, at - ARCH.half, at + ARCH.half, ARCH.spring - 0.35, ARCH.spring - 0.05, 0.05, 0.25, DARK, { bottom: detail > 2 });
    }
  }
  return proud;
}
/** An oval opening with a mask in it. */
function roundel(out, F, u, detail) {
  if (detail < 2) return flat(out, 'glass', F, u - 0.6, u + 0.6, 9.6, 11.3, 0.12, DOOR);
  flat(out, 'trim', F, u - 0.85, u + 0.85, 9.2, 11.6, 0.05, DARK);
  oculus(out, F, u, 10.4, 0.55, 0.85, Math.min(detail, 2), { rim: 0.16, color: STONE, glass: DOOR, d: 0.16 });
  if (detail > 2) {
    pane(out, 'trim', F, ring(u, 10.5, 0.3, 0.42, 7), 0.2, STONE);
    for (const s of [-1, 1]) face(out, 'trim', [F.P(u + s * 0.1, 10.1, 0.2), F.P(u + s * 0.42, 9.7, 0.2), F.P(u + s * 0.5, 10.7, 0.2), F.P(u + s * 0.25, 10.8, 0.2)], out3(F), STONE);
  }
}
/** Balcony slab on brackets, with its pale balustrade. */
function balcony(out, path, detail, reach = 1) {
  const y = H.balcony;
  sweep(out, 'trim', path, detail > 1 ? [[0, y - 0.6], [0.25, y - 0.5], [0.25, y - 0.3], [reach + 0.1, y - 0.25], [reach + 0.1, y], [-0.2, y]] : [[0, y - 0.6], [reach, y - 0.2], [reach, y], [-0.2, y]], RAIL, { closed: false });
  balustrade(out, offset(path, reach - 0.1, false), y, 1.15, detail, { color: RAIL, dark: RAILDARK, step: 0.5, every: 6, thick: 0.3 });
  if (detail > 2) for (const i of range(path.length - 1)) {
    const F = wallFace(path[i], path[i + 1]);
    if (F.length > 1.5) brackets(out, F, y - 0.28, 0.55, 0, reach - 0.1, 1.35, 0.4, DARK);
  }
}
/** The dark main cornice with its row of brackets. */
function cornice(out, path, y, detail, { closed = false, band = true } = {}) {
  sweep(out, 'trim', path, pick(detail, [[0, y - 0.8], [0.7, y], [-0.4, y]], [[0, y - 0.8], [0.8, y - 0.3], [0.8, y], [-0.4, y]], [[0, y - 0.9], [0.2, y - 0.8], [0.85, y - 0.4], [0.85, y], [-0.4, y]], [[0, y - 1], [0.15, y - 0.95], [0.15, y - 0.55], [0.8, y - 0.5], [0.8, y - 0.2], [0.95, y - 0.1], [0.95, y], [-0.4, y]]), DARK, { closed });
  for (const i of range(closed ? path.length : path.length - 1)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (band && detail > 1) stud(out, 'trim', F, 0, F.length, y - 1.95, y - 1.65, 0, 0.12, DARK);
    if (detail > 2 && F.length > 2) brackets(out, F, y - 0.52, 0.28, 0.1, 0.65, 0.75, 0.34, DARK);
  }
}
/** A window with a dark frame, a carved panel over it and a small gable. */
function aedicule(out, F, u, y, detail) {
  if (detail < 2) return flat(out, 'glass', F, u - 0.8, u + 0.8, y, y + 5, 0.12, DARK);
  win(out, F, u, y + 0.1, 1.45, 3.7, detail, { color: DARK, glass: SHUTTER, bar: GLASS, frame: 0.3, bars: [1, 2], sill: false });
  flat(out, 'trim', F, u - 1, u + 1, y + 4.15, y + 4.75, 0.16, GOLD);
  stud(out, 'trim', F, u - 1.3, u + 1.3, y + 4.8, y + 5, 0, 0.4, DARK, { bottom: true });
  tri(out, 'trim', F.P(u - 1.35, y + 5, 0.4), F.P(u + 1.35, y + 5, 0.4), F.P(u, y + 5.75, 0.4), DARK);
  if (detail > 2) for (const s of [-1, 1]) {
    face(out, 'trim', [F.P(u + s * 1.35, y + 5, 0), F.P(u + s * 1.35, y + 5, 0.4), F.P(u, y + 5.75, 0.4), F.P(u, y + 5.75, 0)], UP, DARK);
    stud(out, 'trim', F, u + s * 1.12 - 0.16, u + s * 1.12 + 0.16, y + 3.9, y + 4.8, 0, 0.3, DARK);
  }
}
/** Small barred window of the attic. */
const vent = (out, F, u, y, detail) => win(out, F, u, y, 1.3, 0.8, Math.min(detail, 2), { color: DARK, glass: DOOR, frame: 0.22 });

function porch(out, detail) {
  const arches = [-14, -7, 0, 7, 14].map((at) => ({ at, open: true }));
  const F = facade([X.l, Z.front], [1, 0]);
  const c = (X.l + X.r) / 2 - X.l;
  base(out, F, 0, X.r - X.l, arches.map((o) => ({ ...o, at: o.at + c })), detail);
  if (detail) {
    // The vaulted porch behind the arches.
    const [z, x0, x1] = [Z.front - 9, X.l + 0.4, X.r - 0.4];
    const B = facade([0, z], [1, 0]);
    flat(out, 'stucco', B, X.l, X.r, 0, 8.6, 0, PALE);
    face(out, 'trim', [[x0, 0.3, z], [x1, 0.3, z], [x1, 0.3, Z.front - 0.3], [x0, 0.3, Z.front - 0.3]], UP, FLOOR);
    flat(out, 'trim', F, 0.4, X.r - X.l - 0.4, -1, 0.3, -0.3, FLOOR);
    face(out, 'stucco', [[X.l, 8.6, z], [X.r, 8.6, z], [X.r, 8.6, Z.front], [X.l, 8.6, Z.front]], DOWN, PALE);
    for (const k of range(5)) win(out, B, (k - 2) * 7 + (X.l + X.r) / 2, 0, 2.2, 4.6, detail, { color: DARK, glass: DOOR, bar: DARK, frame: 0.4, bars: [1, 3], sill: false, hood: 'slab' });
    flat(out, 'trim', B, x0, x1, 5.9, 6.3, 0.1, DARK);
  }
  for (const [u, half] of [[-17.6, 2.35], [-10.6, 1.35], [0, 3.9], [10.6, 1.35], [17.6, 2.35]]) relief(out, F, u + c - half, u + c + half, 9.3, 11.4, detail, { color: RELIEF, dark: REDARK, light: RELIGHT, frame: DARK });
  for (const u of [-14, -7.2, 7.2, 14]) roundel(out, F, u + c, detail);
  if (detail > 1) for (const u of [-10.5, -3.5, 3.5, 10.5]) relief(out, F, u + c - 0.75, u + c + 0.75, 4.75, 5.45, Math.min(detail, 2), { color: TERRA, dark: GOLD });
  if (detail > 1) for (const u of [-18.4, 18.4]) relief(out, F, u + c - 2, u + c + 2, 4.7, 5.4, detail, { color: TERRA, dark: rgb('8f6a3e'), light: rgb('dcb27a'), frame: DARK });
}

/** The white loggia, the attic with its low gable, and the statues. */
function loggia(out, detail) {
  const F = facade([0, Z.front], [1, 0]);
  const [y, c] = [H.balcony, -0.4],
    open = 16.6,
    head = H.cornice - 2;
  const [L, R] = [X.l, X.r];
  for (const [a, b] of [[L, c - open], [c + open, R]]) {
    flat(out, 'stucco', F, a, b, y, head, 0, WALL);
    if (detail > 1) for (const [k, w] of [[0, 1.5], [1, 1.7], [2, 1.35]]) {
      flat(out, 'trim', F, (a + b) / 2 - w, (a + b) / 2 + w, y + 5.1 - k * 0.85, y + 5.6 - k * 0.85, 0.05, WHITE);
      if (detail > 2) flat(out, 'trim', F, (a + b) / 2 - 0.5, (a + b) / 2 + 0.5, y + 5.68 - k * 0.85, y + 5.88 - k * 0.85, 0.05, GOLD);
    }
  }
  if (detail) {
    const back = -2.6;
    flat(out, 'stucco', F, c - open, c + open, y, head, back, WHITE);
    face(out, 'stucco', [F.P(c - open, head, 0), F.P(c + open, head, 0), F.P(c + open, head, back), F.P(c - open, head, back)], DOWN, DARK);
    face(out, 'trim', [F.P(c - open, y + 0.02, 0), F.P(c + open, y + 0.02, 0), F.P(c + open, y + 0.02, back), F.P(c - open, y + 0.02, back)], UP, FLOOR);
    for (const s of [-1, 1]) face(out, 'stucco', [F.P(c + s * open, y, 0), F.P(c + s * open, head, 0), F.P(c + s * open, head, back), F.P(c + s * open, y, back)], [-s, 0, 0], DARK);
    for (const i of range(15)) win(out, F, c + (i - 7) * 2.28, y + 0.1, 1.35, 5.2, detail, { color: WHITE, glass: i % 3 ? rgb('c9cbc6') : GLASS, bar: WHITE, frame: 0.14, bars: [1, 2], sill: false, d: back });
    for (const i of range(14)) column(out, [c + (i - 6.5) * 2.28, Z.front - 0.55], 0.42, y, head, detail, { color: WHITE, tip: detail > 1 ? RELIEF : WHITE, cap: 0.65, sides: pick(detail, 4, 4, 7, 12) });
  } else for (const i of range(7)) flat(out, 'glass', F, c + (i - 3) * 4.56 - 1.3, c + (i - 3) * 4.56 + 1.3, y + 0.8, head, 0.12, GLASS);
  flat(out, 'stucco', F, L, R, head, H.cornice, 0, WHITE);
  if (detail > 2) for (const i of range(14)) {
    const u = c + (i - 6.5) * 2.28;
    hoop(out, 'trim', F, u, head + 0.85, 0.12, 0.12, 0.09, 0.08, 6, REDARK, 0.02);
    pane(out, 'trim', F, [[u + 0.2, head + 0.85], [u + 1.14, head + 0.45], [u + 2.08, head + 0.85], [u + 2.08, head + 0.72], [u + 1.14, head + 0.28], [u + 0.2, head + 0.72]].reverse(), 0.05, REDARK);
  }
  // Attic: a long low gable with raised ends and a stepped block for the statues.
  const top = [[L, H.attic + 0.3], [L + 3, H.attic + 0.3], [L + 3, H.attic], [c, 26.6], [R - 3, H.attic], [R - 3, H.attic + 0.3], [R, H.attic + 0.3]];
  const low = H.cornice;
  for (let i = 0; i + 1 < top.length; i++) {
    const [[a, ya], [b, yb]] = [top[i], top[i + 1]];
    if (b - a < 0.05) continue;
    quad4(out, 'stucco', F.P(a, low, -0.2), F.P(b, low, -0.2), F.P(b, yb, -0.2), F.P(a, ya, -0.2), WALL);
    quad4(out, 'trim', F.P(a, ya, 0), F.P(b, yb, 0), F.P(b, yb, -1), F.P(a, ya, -1), DARK);
    if (detail > 1) quad4(out, 'trim', F.P(a, ya - 0.22, 0), F.P(b, yb - 0.22, 0), F.P(b, yb, 0), F.P(a, ya, 0), DARK);
  }
  if (detail > 1) {
    flat(out, 'trim', F, c - 3.6, c + 3.6, 23, 25.2, -0.12, WHITE);
    for (const [yy, w] of [[24.35, 2.7], [23.5, 2]]) for (const i of range(detail > 2 ? 9 : 1)) {
      const n = detail > 2 ? 9 : 1;
      const [a, b] = [c - w + (2 * w * (i + 0.15)) / n, c - w + (2 * w * (i + 0.8)) / n];
      if (detail < 3 || i !== 4) flat(out, 'trim', F, a, b, yy, yy + 0.4, -0.08, STONE);
    }
    for (const s of [-1, 1]) for (const [u, h] of [[6.6, 1.5], [18.6, 1.1]]) {
      const at = c + s * u;
      // A flying figure with raised wings, holding a wreath outward.
      const draw = (points, d = -0.06) => face(out, 'trim', points.map(([x, y]) => F.P(at + s * x * h, 23 + y * h, d)), out3(F), GOLD);
      draw([[-1.1, 0], [-0.9, 0.22], [0.1, 0.62], [0.35, 0.5], [0.1, 0.3]]);
      draw([[-0.1, 0.5], [-0.75, 1.05], [-0.35, 1.15], [0.15, 0.62]], -0.05);
      draw([[0.05, 0.55], [0.2, 1.2], [0.5, 1.05], [0.3, 0.55]], -0.05);
      draw([[0.3, 0.5], [0.85, 0.62], [0.85, 0.52], [0.3, 0.38]]);
      if (detail > 2) {
        hoop(out, 'trim', F, at + s * 1.05 * h, 23 + 0.58 * h, 0.16 * h, 0.2 * h, 0.08 * h, -0.05, 8, GOLD, -0.18);
        pane(out, 'trim', F, ring(at + s * 0.42 * h, 23 + 0.72 * h, 0.1 * h, 0.12 * h, 6), -0.04, GOLD);
      }
    }
    for (const i of range(8)) if (i !== 3 && i !== 4) flat(out, 'glass', F, c + (i - 3.5) * 3.9 - 0.65, c + (i - 3.5) * 3.9 + 0.65, 22.35, 22.85, -0.1, SHADE);
  }
  const z = Z.front - 1.5;
  block(out, 'trim', c - 3.6, z - 1.2, c + 3.6, z + 1.2, 25, 27, WHITE);
  block(out, 'trim', c - 2.6, z - 1, c + 2.6, z + 1, 27, 27.6, WHITE);
  if (detail < 2) return lathe(out, 'trim', [c, z], [[27.6, 2, 0.8], [29.3, 1.6, 0.7], [31.4, 0.3, 0.3]], 4, WHITE);
  block(out, 'trim', c - 0.7, z - 0.6, c + 0.7, z + 0.6, 27.6, 28.7, WHITE);
  figure(out, [c, 28.7, z], 3.1, detail, { color: WHITE });
  for (const s of [-1, 1]) {
    beam(out, 'trim', [c + s * 0.3, 30.9, z], [c + s * 1.35, 31.3 - s * 0.35, z + 0.3], 0.18, 0.18, WHITE);
    if (detail > 2) hoop(out, 'trim', F, c + s * 1.5, 31.4 - s * 0.35, 0.16, 0.16, 0.1, z - Z.front + 0.3, 8, WHITE, z - Z.front + 0.2);
    lathe(out, 'trim', [c + s * 1.35, z], [[27.6, 0.45, 0.45], [28.5, 0.35, 0.35], [29, 0.5, 0.5], [29.6, 0.25, 0.25]], detail > 2 ? 8 : 4, WHITE);
    figure(out, [c + s * 2.5, 27.6, z + 0.2], 2.4, detail, { color: WHITE });
  }
}

/** The side toward Piazza Trieste e Trento, and the short east side of the porch block. */
function sides(out, detail) {
  const F = west,
    end = Z.front - Z.stage;
  base(out, F, 0, end, [{ at: 4, open: detail > 1 }, { at: 10.4 }, { at: MID - 17, kind: 'fan' }, { at: MID - 7, kind: 'blindfan' }, { at: MID, kind: 'fan' }, { at: MID + 7, kind: 'blindfan' }, { at: MID + 17, kind: 'fan' }], detail, { seed: 3 });
  for (const u of [4, 10.4, MID - 17, MID - 7, MID + 7, MID + 17]) roundel(out, F, u, detail);
  for (const [u, half] of [[MID - 11.2, 1.3], [MID, 4.2], [MID + 11.2, 1.3]]) relief(out, F, u - half, u + half, 9.4, 11.3, detail, { color: RELIEF, dark: REDARK, light: RELIGHT, frame: DARK });
  flat(out, 'stucco', F, 0, end, H.balcony - 0.5, H.cornice, 0, WALL);
  for (const u of [4, MID - 17, MID + 17]) aedicule(out, F, u, H.balcony, detail);
  const head = H.cornice - 2;
  // A triple window between columns near the corner.
  for (const k of [-1, 0, 1]) win(out, F, 10.4 + k * 2, H.balcony + 0.1, 1.2, 5.3, detail, { color: WHITE, glass: SHUTTER, bar: GLASS, frame: 0.12, bars: [1, 2], sill: false });
  for (const k of range(4)) if (detail) column(out, F.P(10.4 + (k - 1.5) * 2.05, 0, 0.4).filter((_, i) => i !== 1), 0.36, H.balcony, head, detail, { color: WHITE, tip: detail > 1 ? GOLD : WHITE, cap: 0.6, sides: pick(detail, 4, 4, 6, 10) });
  // The columned middle: three great arched windows between niches.
  const G = wallFace(F.P(MID - 13.3, 0, 0.7).filter((_, i) => i !== 1), F.P(MID + 13.3, 0, 0.7).filter((_, i) => i !== 1));
  const g = (u) => u - MID + 13.3;
  if (detail) {
    stud(out, 'stucco', F, MID - 13.3, MID + 13.3, H.balcony, H.cornice, 0, 0.7, WALL, { top: false });
    for (const u of [-6.6, 0, 6.6]) {
      if (detail < 2) flat(out, 'glass', G, g(MID + u) - 1.4, g(MID + u) + 1.4, H.balcony + 0.2, 19.2, 0.12, GLASS);
      else win(out, G, g(MID + u), H.balcony + 0.1, 3, 6.2, detail, { head: 'round', color: DARK, glass: rgb('c4c9c8'), bar: WHITE, frame: 0.36, bars: [4, 5], sill: false });
    }
    for (const u of [-10.4, 10.4]) {
      if (detail < 2) continue;
      pane(out, 'trim', G, arch(g(MID + u), 0.72, H.balcony + 0.1, 18, 0.72, detail > 2 ? 5 : 2), 0.04, rgb('a9aead'));
      if (detail > 2) stud(out, 'trim', G, g(MID + u) - 1, g(MID + u) + 1, 17.4, 17.65, 0, 0.16, DARK, { bottom: true });
    }
    for (const u of [-12.25, -8.65, -4.45, -2.1, 2.1, 4.45, 8.65, 12.25]) column(out, G.P(g(MID + u), 0, 0.42).filter((_, i) => i !== 1), 0.4, H.balcony, head, detail, { color: WHITE, tip: detail > 1 ? GOLD : WHITE, cap: 0.62, sides: pick(detail, 4, 4, 6, 12) });
  }
  if (detail > 1) flat(out, 'trim', G, 0, 26.6, head + 0.3, head + 0.9, 0.13, WHITE);
  // East side of the porch block: one open arch, one door.
  base(out, east, 0, Z.front - Z.side, [{ at: 3.7 }, { at: 10.1, open: detail > 1 }], detail, { seed: 5 });
  for (const u of [3.7, 10.1]) roundel(out, east, u, detail);
  flat(out, 'stucco', east, 0, east.length, H.balcony - 0.5, H.cornice, 0, WALL);
  for (const u of [3.7, 10.1]) aedicule(out, east, u, H.balcony, detail);
  for (const [E, list] of [[east, [3.7, 10.1]], [west, [4, 10.4]]]) {
    flat(out, 'stucco', E, 0, 14, H.cornice, H.attic + 0.3, -0.2, WALL);
    if (detail > 1) for (const u of list) vent(out, E, u, H.cornice + 0.5, detail);
    stud(out, 'trim', E, 0, 14, H.attic + 0.05, H.attic + 0.3, -0.2, 0, DARK, { bottom: detail > 2 });
  }
}

/** Low terrace and set-back storey in the corner toward the palace garden. */
function corner(out, detail) {
  const F = facade([X.wing, Z.side], [1, 0]);
  const at = [2.9, 7.9, 12.9];
  base(out, F, 0, X.l - X.wing, at.map((u) => ({ at: u })), detail, { seed: 1 });
  for (const u of [0.95, ...at.slice(1)]) if (u > 1) roundel(out, F, u, detail);
  const S = wallFace([X.wing, 14], [X.wing, Z.side]);
  base(out, S, 0, S.length, [{ at: 6, kind: 'fan' }], detail, { seed: 2 });
  cap(out, 'trim', rect(X.wing, 13, X.l + 0.5, Z.side), H.balcony - 0.02, FLOOR);
  balcony(out, [[X.wing, 14], [X.wing, Z.side], [X.l - 1, Z.side]], detail, 0.4);
  // The end wall of the first floor, over the terrace.
  const T = wallFace([X.l, 14], [X.l, Z.side]);
  flat(out, 'stucco', T, 0, T.length, H.balcony - 0.5, H.cornice, 0, WALL);
  aedicule(out, T, 9.5, H.balcony, detail);
  const [x0, z1] = [-29.6, 21];
  wallRun(out, 'stucco', [[x0, 12], [x0, z1], [X.l, z1]], H.balcony - 0.5, H.attic + 0.3, WALL);
  cap(out, 'trim', rect(x0, 12, X.l + 1, z1), H.attic + 0.3, FLOOR);
  const G = facade([x0, z1], [1, 0]);
  aedicule(out, G, 4.4, H.balcony, detail);
  if (detail > 1) vent(out, G, 4.4, H.cornice + 0.5, detail);
  cornice(out, [[x0, 12], [x0, z1], [X.l - 0.2, z1]], H.cornice, Math.min(detail, 2));
  cornice(out, [[X.l, z1 + 0.2], [X.l, Z.side - 0.2]], H.cornice, Math.min(detail, 2));
}

/** Brick-red palace walls with grey pilasters between two rows of framed windows. */
function palaceWall(out, F, y, Y, detail, { from = 0, to = F.length, bay = 5.2 } = {}) {
  flat(out, 'stucco', F, from, to, y, Y, 0, RED);
  const n = Math.max(1, Math.round((to - from) / bay)),
    w = (to - from) / n;
  const mid = 21.6;
  if (detail) {
    stud(out, 'trim', F, from, to, mid - 0.9, mid, 0, 0.45, GREY, { bottom: detail > 1 });
    stud(out, 'trim', F, from, to, Y - 1.2, Y, 0, 0.65, GREY, { bottom: detail > 1 });
    for (const i of range(n + 1)) {
      const u = Math.min(Math.max(from + i * w, from + 0.5), to - 0.5);
      stud(out, 'trim', F, u - 0.5, u + 0.5, y, Y - 1.2, 0, 0.25, GREY, { top: false });
    }
  }
  for (const i of range(n)) {
    const u = from + (i + 0.5) * w;
    win(out, F, u, 23, 1.5, 3.4, detail, { color: GREY, glass: detail > 1 ? SHUTTER : GLASS, bar: GLASS, frame: 0.32, bars: [1, 3], hood: 'bow' });
    win(out, F, u, H.balcony + 0.5, 1.5, 3.2, detail, { color: GREY, glass: detail > 1 ? SHUTTER : GLASS, bar: GLASS, frame: 0.32, bars: [1, 3], hood: 'gable' });
    if (detail > 1) flat(out, 'glass', F, u - 0.6, u + 0.6, 19.2, 20.1, 0.1, GLASS);
  }
}

/** Auditorium and stage: tall plain walls, stepped gables and red roofs with long skylights. */
function halls(out, detail) {
  const [l, r] = [X.l + 0.15, X.r - 0.9];
  const A = wallFace([r, Z.side], [r, Z.stage]);
  const y0 = H.cornice - 0.4;
  flat(out, 'stucco', A, 0, A.length, y0, H.upper + 0.22, 0, WALL);
  // The end of the slot between this wall and the palace bays.
  face(out, 'stucco', [[r - 0.3, y0, Z.stage], [X.r, y0, Z.stage], [X.r, H.upper, Z.stage], [r - 0.3, H.upper, Z.stage]], [0, 0, 1], WALL);
  flat(out, 'stucco', wallFace([l, Z.stage], [l, Z.side]), 0, A.length, y0, H.upper + 0.22, 0, WALL);
  for (const u of [-15.2, -5.9, 0, 5.9, 15.2]) {
    const at = u + MID - 14;
    if (detail < 2) flat(out, 'glass', A, at - 0.7, at + 0.7, 25, 28, 0.1, DARK);
    else {
      win(out, A, at, 24.6, 1.4, 3.6, detail, { head: 'round', color: DARK, glass: SHUTTER, bar: GLASS, frame: 0.24, bars: [2, 3], sill: false });
      stud(out, 'trim', A, at - 1.2, at + 1.2, 29, 29.2, 0, 0.35, DARK, { bottom: true });
      tri(out, 'trim', A.P(at - 1.25, 29.2, 0.35), A.P(at + 1.25, 29.2, 0.35), A.P(at, 29.8, 0.35), DARK);
      vent(out, A, at, H.cornice + 0.55, detail);
    }
  }
  if (detail > 1) {
    stud(out, 'trim', A, 0, A.length, 23.95, 24.15, 0, 0.9, DARK, { bottom: true });
    if (detail > 2) {
      stud(out, 'trim', A, 0, A.length, 25.1, 25.16, 0.8, 0.86, JOINT, { bottom: true });
      for (const i of range(80)) flat(out, 'trim', A, i * 0.5 + 0.1, i * 0.5 + 0.14, 24.15, 25.1, 0.83, JOINT);
    }
  }
  cap(out, 'trim', rect(r - 0.1, Z.stage, X.r, Z.side), H.cornice, DARK);
  cornice(out, [[r, Z.side], [r, Z.stage]], H.upper, detail);
  const gable = [[l, H.upper + 1], [-11.8, H.upper + 1.2], [-6.4, 37], [-5.4, 37], [-5.4, 37.6], [4.6, 37.6], [4.6, 37], [5.6, 37], [10.8, H.upper + 1.2], [r, H.upper + 1]];
  const wall = (points, z, y, t = 0.6) => {
    for (let i = 0; i + 1 < points.length; i++) {
      const [[a, ya], [b, yb]] = [points[i], points[i + 1]];
      if (b - a < 0.01) continue;
      face(out, 'stucco', [[a, y, z], [b, y, z], [b, yb, z], [a, ya, z]], [0, 0, 1], WALL);
      if (!detail) continue;
      face(out, 'stucco', [[a, y, z - t], [b, y, z - t], [b, yb, z - t], [a, ya, z - t]], [0, 0, -1], WALL);
      face(out, 'trim', [[a, ya, z + 0.1], [b, yb, z + 0.1], [b, yb, z - t], [a, ya, z - t]], UP, detail > 1 ? DARK : WALL);
    }
  };
  wall(gable, Z.side, y0);
  if (detail > 1) win(out, facade([0, Z.side], [1, 0]), -0.4, 33.2, 1.9, 2.2, detail, { color: WALL, glass: GLASS, bar: DARK, frame: 0.15, bars: [3, 3] });
  ridge(out, 'tile', [[l, H.upper + 0.2], [-4, 37.2], [3.2, 37.2], [r, H.upper + 0.2]], Z.stage, Z.side - 0.7, TILE, { endSlot: 'stucco', endColor: WALL, back: false });
  // Skylight along the ridge, and the lower one on the side toward the square.
  const strip = (x0, x1, y, Y, z0, z1) => {
    block(out, 'stucco', x0, z0, x1, z1, y, Y, WALL, { top: false });
    block(out, 'tile', x0 - 0.4, z0 - 0.4, x1 + 0.4, z1 + 0.4, Y, Y + 0.35, TILE, { bottom: detail > 1 });
    if (detail > 1) for (const [P, Q] of [[[x1, z1], [x1, z0]], [[x0, z0], [x0, z1]]]) {
      const F = wallFace(P, Q),
        n = Math.round(F.length / 2.4);
      for (const i of range(n)) flat(out, 'glass', F, ((i + 0.2) * F.length) / n, ((i + 0.8) * F.length) / n, Y - 1, Y - 0.25, 0.08, GLASS);
    }
  };
  strip(-3.2, 2.4, 36.6, 38.9, -8, 20);
  strip(12.6, 15.2, 32.5, 35.3, -4, 21);
  // Stage house.
  const [a, b] = [-17, X.r - 0.3];
  const T = [[a, H.stage], [a + 3, H.stage + 1.4], [-7.6, 43], [9.6, 43], [b - 3, H.stage + 1.4], [b, H.stage]];
  const y1 = H.upper - 2;
  for (const [P, Q] of [[[b, Z.stage], [b, Z.back]], [[a, Z.back], [a, Z.stage]]]) {
    const F = wallFace(P, Q);
    flat(out, 'stucco', F, 0, F.length, y1, H.stage, 0, WALL);
    if (detail > 1) for (const i of range(7)) flat(out, 'glass', F, 2 + i * 4.8, 4.4 + i * 4.8, H.stage - 3.4, H.stage - 1.6, 0.08, GLASS);
    if (detail) stud(out, 'trim', F, 0, F.length, H.stage - 0.6, H.stage, 0, 0.5, DARK, { bottom: detail > 1 });
  }
  wall(T, Z.stage, y1);
  const roof = [[a, H.stage], [-7.6, 43.1], [1, 43.9], [9.6, 43.1], [b, H.stage]];
  face(out, 'stucco', [[a, -1.5, Z.back], [b, -1.5, Z.back], ...roof.slice().reverse().map(([x, y]) => [x, y, Z.back])], [0, 0, -1], WALL);
  ridge(out, 'tile', roof, Z.back, Z.stage - 0.6, TILE, { endSlot: 'stucco', endColor: WALL, back: false });
  for (const x of [-6, 1, 8]) strip(x - 2.6, x + 2.6, 42.8, 45.2, -40, -20);
  if (detail > 1) for (const s of [-1, 1]) beam(out, 'trim', [s * 8.6, 43.3, Z.back], [s * 8.6, 43.3, Z.stage], 0.3, 0.3, RIDGE);
}

function palace(out, detail) {
  // West: the bays next to the palace, under the stage house.
  const W = wallFace([X.r, Z.stage], [X.r, Z.palace]);
  flat(out, 'stone', W, 0, W.length, -1.2, H.balcony, 0, STONE);
  courses(out, W, 0, W.length, 0, H.balcony - 0.8, detail, { color: JOINT, h: 0.66, w: 2.1 });
  palaceWall(out, W, H.balcony, H.upper, detail);
  cap(out, 'trim', rect(X.r - 1.5, Z.palace, X.r, Z.stage + 0.1), H.upper, GREY);
  face(out, 'stucco', [[X.r - 0.3, H.balcony, Z.palace], [X.r, H.balcony, Z.palace], [X.r, H.upper, Z.palace], [X.r - 0.3, H.upper, Z.palace]], [0, 0, -1], RED);
  if (detail) for (const u of [2.9, 8.5]) win(out, W, u, 0, 2.4, 6, detail, { head: 'round', color: DARK, glass: DOOR, bar: DARK, frame: 0.3, sill: false });
  flat(out, 'stucco', wallFace([X.r - 0.3, Z.palace], [X.r - 0.3, Z.back]), 0, Z.palace - Z.back, -1.2, H.stage - 6, 0, WALL);
  // East: the block over the palace garden.
  const [x0, x1, z1, top] = [X.wing, -17, 14, 29.6];
  for (const [P, Q] of [[[x0, Z.back], [x0, z1]], [[x0, z1], [X.l + 1.2, z1]]]) {
    const F = wallFace(P, Q);
    flat(out, 'stone', F, 0, F.length, -1.5, H.balcony, 0, STONE);
    if (F.length > 30) {
      courses(out, F, 0, F.length, 0, H.balcony - 0.8, Math.min(detail, 2), { color: JOINT, h: 0.66 });
      for (const i of range(12)) win(out, F, (i + 0.5) * (F.length / 12), 1, 1.8, 4.6, Math.min(detail, 2), { head: 'round', color: DARK, glass: DOOR, frame: 0.3 });
    }
    palaceWall(out, F, H.balcony, top, detail);
  }
  face(out, 'stucco', [[x0, -1.5, Z.back], [x1, -1.5, Z.back], [x1, top, Z.back], [x0, top, Z.back]], [0, 0, -1], RED);
  hipRoof(out, 'tile', x0, Z.back, -16.8, z1, top, top + 3.6, BROWN, { over: detail ? 0.8 : 0, thick: detail ? 0.3 : 0 });
}

function build(out, detail) {
  porch(out, detail);
  loggia(out, detail);
  sides(out, detail);
  corner(out, detail);
  halls(out, detail);
  palace(out, detail);
  const run = [[X.l, Z.side], [X.l, Z.front], [X.r, Z.front], [X.r, Z.stage]];
  balcony(out, run, detail, 1.1);
  cornice(out, run, H.cornice, detail);
  // Roof of the front block.
  cap(out, 'tile', rect(X.l + 0.2, Z.side - 1, X.r - 0.2, Z.front - 0.2), H.attic - 0.3, TILE);
  // Floor under the whole house.
  cap(out, 'trim', [[X.wing, Z.back], [X.wing, Z.side], [X.l, Z.side], [X.l, Z.front], [X.r, Z.front], [X.r, Z.back]], -1.2, DARK, { down: true });
  // Closes the inside half way up, so nothing is seen through a seam of the roofs.
  if (detail > 2) for (const y of [20.4, 29.4]) cap(out, 'trim', rect(X.wing + 0.1, Z.back + 0.1, -17, 13.9), y, DARK, { down: true });
  if (detail > 2) for (const y of [9.4, 12.4]) cap(out, 'trim', [[X.wing + 0.1, Z.back + 0.1], [X.wing + 0.1, Z.side - 0.1], [X.l + 0.1, Z.side - 0.1], [X.l + 0.1, Z.front - 1.7], [X.r - 0.1, Z.front - 1.7], [X.r - 0.1, Z.back + 0.1]], y, DARK, { down: true });
  if (detail > 1) for (const [x, z, w, d] of [[-13, 32, 5, 3], [10, 31, 7, 4]]) block(out, 'stucco', x - w / 2, z - d / 2, x + w / 2, z + d / 2, H.attic - 0.3, H.attic + 2.2, WALL, { topSlot: 'tile', topColor: TILE });
}

function skyline(out) {
  const { l, r } = X;
  block(out, 'stone', l, Z.side, r, Z.front, -1.2, H.balcony, STONE, { top: false });
  block(out, 'stucco', l, Z.side, r, Z.front, H.balcony, H.attic, WALL, { topSlot: 'tile', topColor: TILE });
  for (const F of [front]) {
    for (const k of range(5)) flat(out, 'glass', F, (k - 2) * 7 - 2.2, (k - 2) * 7 + 1.4, 0, 7.6, 0.15, DOOR);
    for (const k of range(7)) flat(out, 'glass', F, (k - 3) * 4.56 - 1.5, (k - 3) * 4.56 + 0.7, 14.4, 20, 0.15, GLASS);
  }
  tri(out, 'stucco', front.P(l, H.attic, 0), front.P(r, H.attic, 0), front.P(-0.4, 27, 0), WALL);
  tri(out, 'stucco', front.P(r, H.attic, -0.4), front.P(l, H.attic, -0.4), front.P(-0.4, 27, -0.4), WALL);
  lathe(out, 'trim', [-0.4, Z.front - 1.6], [[25, 2.4, 1], [28, 2, 0.8], [31.6, 0.3, 0.3]], 4, WHITE);
  for (const [a, b, y, Y, c] of [[-1.2, H.balcony, 0, 0, STONE], [H.balcony, H.cornice, 0, 0, WALL]]) flat(out, y === Y && c === STONE ? 'stone' : 'stucco', west, 14, 53.8, a, b, 0, c);
  sweep(out, 'trim', [[l, Z.side], [l, Z.front], [r, Z.front], [r, Z.stage]], [[0, H.balcony - 0.6], [1, H.balcony], [1, H.balcony + 1.1], [0, H.balcony + 1.1]], RAIL, { closed: false });
  sweep(out, 'trim', [[l, Z.side], [l, Z.front], [r, Z.front], [r, Z.stage]], [[0, H.cornice - 1], [0.9, H.cornice - 0.2], [0, H.cornice]], DARK, { closed: false });
  for (const u of [4, 10.4, MID - 17, MID - 6.6, MID, MID + 6.6, MID + 17]) {
    flat(out, 'glass', west, u - 1.3, u + 1.3, 14.4, 19, 0.15, GLASS);
    flat(out, 'glass', west, u - 1.2, u + 1.2, 0, 7.4, 0.15, DOOR);
  }
  halls(out, 0);
  block(out, 'stone', X.wing, Z.stage, l, Z.side, -1.2, H.balcony, STONE);
  block(out, 'stucco', -29.6, 12, l, 21, H.balcony, H.attic, WALL);
  block(out, 'stone', X.wing, Z.back, -17, 14, -1.2, H.balcony, STONE, { top: false });
  const E = wallFace([X.wing, Z.back], [X.wing, 14]);
  block(out, 'stucco', X.wing, Z.back, -17, 14, H.balcony, 29.6, RED, { top: false });
  for (const i of range(10)) for (const y of [14.4, 23]) flat(out, 'glass', E, 2.4 + i * 6.4, 4 + i * 6.4, y, y + 4, 0.15, GLASS);
  hipRoof(out, 'tile', X.wing, Z.back, -17, 14, 29.6, 33.2, BROWN, { over: 0, thick: 0 });
  const W = wallFace([X.r, Z.stage], [X.r, Z.palace]);
  flat(out, 'stone', W, 0, W.length, -1.2, H.balcony, 0, STONE);
  flat(out, 'stucco', W, 0, W.length, H.balcony, H.upper, 0, RED);
  flat(out, 'stucco', wallFace([X.r - 0.3, Z.palace], [X.r - 0.3, Z.back]), 0, Z.palace - Z.back, -1.2, H.upper, 0, WALL);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'stucco', 'tile', 'trim', 'glass'] });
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
