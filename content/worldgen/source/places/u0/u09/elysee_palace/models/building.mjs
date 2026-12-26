/**
 * The Elysee Palace, Paris: the hotel d'Evreux (Armand-Claude Mollet, 1718-22) as enlarged under Napoleon III. Between
 * court and garden the main building with its pedimented porch, columned garden balcony and slate mansard; the court
 * of honour between low balustraded wings that curve to the great arched gate on the Rue du Faubourg
 * Saint-Honore; the ballroom of 1889 and the east wing on either side of the garden parterre.
 *
 * Frame (footprint.json): the origin lies in the main building, +Z runs to the garden, the court axis is x = 2.5, the
 * street gate stands at z = -70. Plan: the mapped outline and courts. Heights: two photographs scaled to the mapped
 * widths of the garden and court fronts. Government mapping blurs the roofs, so those of the outer ranges are plain
 * guesses. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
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
/** A mansard: steep lower slopes over a wall line, then a low hipped top. */
function mansard(out, x0, z0, x1, z1, y, Y, top, { inset = 1.3, over = 0.3, color, topColor = color, slot = 'slate', topSlot = slot } = {}) {
  sweep(out, slot, rect(x0, z0, x1, z1), [[0, y - 0.25], [over, y - 0.15], [over, y], [-inset, Y]], color);
  hipRoof(out, topSlot, x0 + inset, z0 + inset, x1 - inset, z1 - inset, Y, top, topColor, { over: 0, thick: 0 });
}
/** A stone dormer with an upright window under a gable, a bowed head or an oval. */
function lucarne(out, F, u, y, detail, { half = 0.95, up = 2.2, head = 'bow', deep = 1.8, d = 0, stone, dark, roof, roofSlot = 'slate', slot = 'trim' } = {}) {
  if (!detail) return;
  const P = F.P,
    rise = head === 'gable' ? half * 0.75 : half * 0.55,
    n = detail > 2 ? 5 : 2;
  const line = head === 'gable' ? [[u - half, y], [u - half, y + up], [u, y + up + rise], [u + half, y + up], [u + half, y]] : arch(u, half, y, y + up, rise, n / 2 < 2 ? 1 : 3);
  pane(out, slot, F, line, d, stone);
  for (let i = 0; i + 1 < line.length; i++) {
    const side = i === 0 || i + 2 === line.length;
    quad4(out, side ? slot : roofSlot, P(...line[i], d - deep), P(...line[i], d), P(...line[i + 1], d), P(...line[i + 1], d - deep), side ? stone : roof);
  }
  if (head === 'oval') return oculus(out, facade([P(u, 0, d)[0], P(u, 0, d)[2]], F.along), 0, y + up * 0.55, half * 0.55, up * 0.38, detail, { color: stone, glass: dark });
  flat(out, 'glass', F, u - half * 0.55, u + half * 0.55, y + 0.25, y + up * 0.94, d + (detail < 2 ? 0.12 : 0.05), dark);
  if (detail > 2) flat(out, slot, F, u - 0.04, u + 0.04, y + 0.25, y + up * 0.94, d + 0.1, stone);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const STONE = rgb('d6c5a0'),
  TRIM = rgb('e0d2b2'),
  SHADE = rgb('b9a47a'),
  SLATE = rgb('59616b'),
  ZINC = rgb('a9adb0'),
  GLASS = rgb('56636c'),
  BAR = rgb('e6e2d8'),
  IRON = rgb('2c2f33'),
  GOLD = rgb('b8923e'),
  GRAVEL = rgb('cdb894'),
  DARK = rgb('4a4239');

const EAVES = 13.4;
const wins = (o) => ({ color: TRIM, glass: GLASS, bar: BAR, frame: 0.22, ...o });
const dorm = { stone: TRIM, dark: GLASS, roof: SLATE };
const rail = (out, path, y, detail, o = {}) => balustrade(out, path, y, 1.1, detail, { color: TRIM, dark: SHADE, thick: 0.4, step: 0.5, ...o });
const string = (out, F, a, b, y, detail, d = 0.18, h = 0.3) => detail > 1 && stud(out, 'trim', F, a, b, y, y + h, 0, d, TRIM, { bottom: true, ends: detail > 2 });
const chimney = (out, x, z, y, Y, detail, w = 1.1, d = 0.45) => {
  block(out, 'trim', x - w, z - d, x + w, z + d, y, Y, TRIM);
  if (detail > 1) block(out, 'trim', x - w - 0.1, z - d - 0.1, x + w + 0.1, z + d + 0.1, Y - 0.5, Y - 0.25, SHADE, { bottom: true });
};

/** An iron balcony before a tall window. */
const ironRail = (out, F, u, y, half, detail, d = 0.35) => {
  if (detail < 2) return;
  if (detail < 3) return flat(out, 'paint', F, u - half, u + half, y, y + 0.9, d, IRON);
  stud(out, 'trim', F, u - half - 0.1, u + half + 0.1, y - 0.16, y, 0, d + 0.06, TRIM, { bottom: true });
  for (const h of [0.08, 0.84]) flat(out, 'paint', F, u - half, u + half, y + h, y + h + 0.07, d, IRON);
  const n = Math.max(3, Math.round(half * 5));
  for (const i of range(n)) flat(out, 'paint', F, u - half + ((i + 0.5) * 2 * half) / n - 0.04, u - half + ((i + 0.5) * 2 * half) / n + 0.04, y + 0.08, y + 0.9, d, IRON);
};

/** The main building between court and garden, with the two pavilions that hold the court. */
function corps(out, detail) {
  const [x0, x1, z0, z1] = [-22.5, 21.5, -14.7, 3.5];
  block(out, 'stone', x0, z0, x1, z1, -1.2, EAVES, STONE, { topSlot: 'slate', topColor: SLATE });
  mansard(out, x0, z0, x1, z1, EAVES + 0.35, 17.2, 18.9, { inset: 1.5, color: SLATE, topColor: SLATE });
  for (const [a, b] of [[-25.4, -14.4], [19.4, 30.4]]) {
    block(out, 'stone', a, -22.6, b, -9.5, -1.2, EAVES, STONE, { topSlot: 'slate', topColor: SLATE });
    mansard(out, a, -22.6, b, -9.5, EAVES + 0.35, 17.2, 18.6, { inset: 1.5, color: SLATE });
  }
  for (const [x, z] of [[-12.6, -2], [-5.6, -2], [4.8, -2], [12, -2], [-1.6, -9.4], [6.8, -9.4]]) chimney(out, x, z, 16.8, 21.4, detail);
  const G = facade([-0.5, z1], [1, 0]),
    K = facade([2.5, z0], [-1, 0]);
  if (detail) {
    sweep(out, 'trim', rect(x0, z0, x1, z1), [[0, 12.5], [0.2, 12.7], [0.2, 13], [0.6, 13.3], [0.6, 13.6], [0, 13.7]], TRIM);
    for (const [a, b] of [[-25.4, -14.4], [19.4, 30.4]]) sweep(out, 'trim', rect(a, -22.6, b, -9.5), [[0, 12.5], [0.2, 12.7], [0.2, 13], [0.6, 13.3], [0.6, 13.6], [0, 13.7]], TRIM);
  }
  // Garden front: end pavilions a hand forward, two bays, three bays behind columns, two bays.
  string(out, G, -22, 22, 6, detail);
  if (detail > 1) for (const s of [-1, 1]) {
    stud(out, 'stone', G, s < 0 ? -22 : 13.4, s < 0 ? -13.4 : 22, -0.8, 12.5, 0, 0.25, STONE, { top: false });
    for (const u of [13.4, 22]) for (const j of range(detail > 2 ? 18 : 0)) stud(out, 'trim', G, s * u - 0.45 + (s * u > 0 ? -0.1 : 0.1), s * u + 0.45 + (s * u > 0 ? -0.1 : 0.1), 0.3 + j * 0.68, 0.84 + j * 0.68, 0.2, 0.33, TRIM, { bottom: true });
  }
  for (const a of [7.8, 11.3, 15.9, 19.5]) for (const s of [-1, 1]) {
    const u = s * a,
      d = a > 13 && detail > 1 ? 0.25 : 0;
    win(out, G, u, 0.5, 1.65, 4.6, detail, wins({ head: 'round', d, bars: [1, 3], sill: false }));
    win(out, G, u, 6.8, 1.6, 4.4, detail, wins({ head: 'round', d, bars: [1, 3] }));
    ironRail(out, G, u, 6.75, 0.85, detail, d + 0.3);
    if (a > 13) lucarne(out, G, u, 13.75, detail, { ...dorm, d: d + 0.05, half: 1, up: 2.3 });
    else lucarne(out, G, u, 13.75, detail, { ...dorm, head: 'oval', d: 0.05, half: 1.05, up: 1.9 });
  }
  for (const u of [-3.1, 0, 3.1]) {
    win(out, G, u, 0.5, 1.85, 4.7, detail, wins({ head: 'round', d: detail > 1 ? 0.3 : 0, bars: [1, 3], sill: false }));
    win(out, G, u, 6.9, 1.8, 4.3, detail, wins({ d: detail > 1 ? 0.3 : 0, bars: [1, 3], sill: false }));
    lucarne(out, G, u, 13.85, detail, { ...dorm, d: 0.55, half: 1.15, up: 2.3, head: 'gable', deep: 2.6 });
  }
  if (detail > 1) {
    stud(out, 'stone', G, -4.9, 4.9, -0.8, 12.4, 0, 0.3, STONE, { top: false });
    stud(out, 'trim', G, -5.3, 5.3, 6.2, 6.6, 0, 1.5, TRIM, { bottom: true });
    stud(out, 'trim', G, -5, 5, 11.7, 12.6, 0, 1.15, TRIM, { bottom: true });
    for (const u of [-4.55, -1.55, 1.55, 4.55]) {
      const p = G.P(u, 0, 0.85);
      column(out, [p[0], p[2]], 0.3, 6.6, 11.7, detail, { color: TRIM, sides: detail > 2 ? 12 : 6 });
      if (detail > 2) stud(out, 'trim', G, u - 0.25, u + 0.25, 5, 6.2, 0.3, 1.2, TRIM, { bottom: true });
    }
    ironRail(out, G, 0, 6.62, 5.1, detail, 1.42);
  }
  // The ends that stand clear of the wings.
  for (const F of [facade([x1, -4.6], [0, -1]), facade([x0, -4.6], [0, 1])]) {
    string(out, F, -8, 8, 6, detail);
    for (const u of [-5.4, -1.8, 1.8]) {
      if (F.along[1] < 0) win(out, F, u, 0.5, 1.5, 4.6, detail, wins({ head: 'round', bars: [1, 3], sill: false }));
      win(out, F, F.along[1] < 0 ? u : -u, 6.8, 1.5, 4.4, detail, wins({ head: 'round', bars: [1, 3] }));
      lucarne(out, F, F.along[1] < 0 ? u : -u, 13.75, detail, { ...dorm, d: 0.05, half: 1, up: 2 });
    }
  }
  // Court front: four bays, the porch, four bays.
  string(out, K, -17, 17, 6.1, detail);
  for (const a of [6, 9.1, 12.3, 15.4]) for (const s of [-1, 1]) {
    win(out, K, s * a, 1, 1.6, 4.3, detail, wins({ head: 'bow', bars: [1, 3] }));
    win(out, K, s * a, 6.8, 1.6, 4.6, detail, wins({ bars: [1, 3] }));
    ironRail(out, K, s * a, 6.75, 0.85, detail, 0.3);
    lucarne(out, K, s * a, 13.75, detail, { ...dorm, d: 0.05, half: 1, up: 2 });
  }
  stud(out, 'stone', K, -4.2, 4.2, -1.2, EAVES, 0, 1.2, STONE, { top: true });
  const P1 = facade([2.5, z0 - 1.2], [-1, 0]);
  if (detail) stud(out, 'trim', P1, -4.6, 4.6, 12.6, 13.6, -0.5, 0.45, TRIM, { bottom: true });
  pediment(out, P1, 0, 4.7, 13.6, 2.9, 0.45, 5, detail, { stone: STONE, color: TRIM, roof: SLATE, roofSlot: 'slate' });
  // The square roof behind the pediment, with the flag.
  mansard(out, -2, z0 - 0.2, 7, z0 + 7.4, 15.4, 18.6, 20.4, { inset: 1.4, over: 0, color: SLATE });
  if (detail) {
    lathe(out, 'paint', [2.5, z0 + 3.6], [[20, 0.09, 0.09], [28, 0.05, 0.05]], 4, BAR);
    [rgb('24408e'), rgb('f2f1ee'), rgb('d0333c')].forEach((c, i) => flat(out, 'paint', facade([2.6, z0 + 3.6], [1, 0]), i, i + 1, 25.6, 27.7, 0, c));
    win(out, P1, 0, 7, 1.7, 4.8, detail, wins({ head: 'round', bars: [1, 3], frame: 0.3 }));
    ironRail(out, P1, 0, 6.9, 0.95, detail, 0.35);
    if (detail > 1) {
      for (const s of [-1, 1]) {
        flat(out, 'trim', P1, s * 2.5 - 0.75, s * 2.5 + 0.75, 7.2, 11.6, 0.06, TRIM);
        figure(out, P1.P(s * 2.5, 7.9, 0.22), 3, detail, { color: SHADE });
        for (const u of [1.45, 3.7]) stud(out, 'trim', P1, s * u - 0.28, s * u + 0.28, 6.6, 12.6, 0, 0.16, TRIM, { top: false });
      }
      oculus(out, P1, 0, 14.7, 0.5, 0.5, detail, { color: TRIM, glass: SHADE });
    }
    stud(out, 'trim', P1, -4.6, 4.6, 5.3, 6.4, 0, 2.9, TRIM, { bottom: true });
    flat(out, 'glass', P1, -3.6, 3.6, 0.6, 5.2, 0.12, rgb('2b3036'));
    for (const u of [-3.9, -1.45, 1.45, 3.9]) {
      const p = P1.P(u, 0, 2.2);
      column(out, [p[0], p[2]], 0.38, 0.55, 5.3, detail, { color: TRIM, cap: 0.4, sides: pick(detail, 4, 4, 8, 14) });
    }
    stairs(out, 'trim', P1, -5.6, 5.6, 0, 0.55, 3, 4.5, detail > 2 ? 4 : 2, TRIM);
    fbox(out, 'trim', P1, -5.6, 5.6, -1.2, 0.55, 0, 3, TRIM);
  }
  // The pavilions: two bays toward the gate, one toward the court.
  for (const [a, b, s] of [[-25.4, -14.4, -1], [19.4, 30.4, 1]]) {
    const F = facade([(a + b) / 2, -22.6], [-1, 0]),
      Q = s < 0 ? facade([b, -18.4], [0, -1]) : facade([a, -18.4], [0, 1]);
    for (const [H, us] of [[F, [-2.7, 2.7]], [Q, [0]]]) for (const u of us) {
      win(out, H, u, 1, 1.7, 4.4, detail, wins({ head: 'round', bars: [1, 3] }));
      win(out, H, u, 7, 1.7, 4.6, detail, wins({ head: 'round', bars: [1, 3] }));
      ironRail(out, H, u, 6.95, 0.95, detail, 0.3);
      lucarne(out, H, u, 13.75, detail, { ...dorm, d: 0.05, half: 1, up: 2.1 });
    }
    string(out, F, -5.5, 5.5, 6.1, detail);
    string(out, Q, -4.2, 4.2, 6.1, detail);
    if (detail > 2) for (const e of [-1, 1]) for (const j of range(18)) stud(out, 'trim', F, e * 5.05 - 0.45, e * 5.05 + 0.45, 0.3 + j * 0.68, 0.84 + j * 0.68, 0, 0.12, TRIM, { bottom: true });
  }
}

const WING = 7.8;
/** The low wings of the court of honour, the curved ends and the street range, with the arched gate. */
function court(out, detail) {
  const flatTop = { topSlot: 'zinc', topColor: ZINC };
  block(out, 'stone', -23, -56.4, -14.4, -22, -1.2, WING, STONE, flatTop);
  block(out, 'stone', 19.4, -56.2, 28.6, -22, -1.2, WING, STONE, flatTop);
  const west = [[-49.4, -83.5], [-47, -85.5], [-13.3, -76.8], [-12.4, -74.5], [-0.1, -71.4], [-1.8, -64.7], [-5, -64.7], [-7.8, -64], [-10.3, -61.5], [-11.4, -59], [-11.4, -56.3], [-14.6, -56.2], [-22.6, -56], [-22.6, -68], [-49.3, -68]],
    east = [[5.7, -69.9], [18, -66.8], [20, -68.4], [53, -59.7], [52.9, -55.5], [19.6, -55.9], [16.6, -55.9], [16.6, -59], [14.7, -62.6], [11.5, -64.4], [4.4, -64.6]];
  for (const r of [west, east]) extrude(out, 'stone', r, -1.2, WING, STONE, { ...flatTop });
  if (detail) {
    abox(out, 'trim', [-14.6, -1.2, -64.9], [19.6, 0.3, -14], GRAVEL);
    const run = [[-14.4, -22.6], [-14.4, -56.2], [-11.4, -56.3], [-11.4, -59], [-10.3, -61.5], [-7.8, -64], [-5, -64.7], [-1.9, -64.7]],
      back = [[4.5, -64.6], [11.5, -64.4], [14.7, -62.6], [16.6, -59], [16.6, -55.9], [19.4, -55.9], [19.4, -22.6]],
      left = [[1.3, -71.05], [-12.4, -74.5], [-13.3, -76.8], [-47, -85.5], [-49.4, -83.5], [-49.3, -68]],
      right = [[53, -55.5], [53, -59.7], [20, -68.4], [18, -66.8], [5.7, -69.9]];
    for (const p of [run, back, left, right]) {
      sweep(out, 'trim', p, [[0, WING - 0.9], [0.16, WING - 0.75], [0.16, WING - 0.4], [0.45, WING - 0.15], [0.45, WING], [0, WING + 0.02]], TRIM, { closed: false });
      rail(out, p, WING, detail);
    }
    // Court side of the wings: tall arched bays.
    for (const [F, L] of [[facade([-14.4, -23], [0, -1]), 32.5], [facade([19.4, -55.5], [0, 1]), 32.5]]) for (const i of range(6)) {
      const u = 2.7 + (i * (L - 5.4)) / 5;
      if (detail > 1) {
        const p = arch(u, 1.35, 0.35, 5.2, 1.35, detail > 2 ? 4 : 2);
        reveal(out, 'trim', F, arch(u, 1.65, 0.35, 5.2, 1.65, detail > 2 ? 4 : 2), p, 0.2, 0.2, TRIM);
        pane(out, 'stone', F, p, 0.04, SHADE);
      }
      win(out, F, u, 0.7, 1.6, 3.2, detail, wins({ d: 0.04, frame: 0.1, bars: [1, 2] }));
      win(out, F, u, 4.4, 1.6, 1.7, detail, wins({ d: 0.04, frame: 0.1, head: 'bow', bars: [1, 1], sill: false }));
    }
    const plain = (F, us, low = 0.8, o = {}) => { for (const u of us) { win(out, F, u, low, 1.25, 2.7, detail, wins({ bars: [1, 2], ...o })); win(out, F, u, 4.9, 1.2, 1.7, detail, wins({ bars: [1, 1], ...o })); } };
    plain(wallFace([-5, -64.7], [-1.9, -64.7]), [1.4]);
    plain(wallFace([-10.3, -61.5], [-7.8, -64]), [1.75]);
    plain(wallFace([11.5, -64.4], [14.7, -62.6]), [1.8]);
    plain(wallFace([4.5, -64.6], [11.5, -64.4]), [2, 5]);
    // Street fronts.
    const A = wallFace([-13.3, -76.8], [-47, -85.5]),
      B = wallFace([53, -59.7], [20, -68.4]);
    for (const F of [A, B]) {
      plain(F, range(9).map((i) => 2.2 + i * 3.75), 0.9);
      string(out, F, 0.2, F.length - 0.2, 4.15, detail);
    }
    const [A2, B2] = [wallFace([-0.1, -71.4], [-12.4, -74.5]), wallFace([18, -66.8], [5.7, -69.9])];
    plain(A2, [6, 9.6], 0.9);
    plain(B2, [2.9, 6.5], 0.9);
  }
  gate(out, detail);
}

/** The arched carriage gate on the street, its crown a half-round gable. */
function gate(out, detail) {
  const F = facade([2.8, -70.65], [-0.969, -0.2455]),
    R = facade(F.P(0, 0, -7.4).filter((_, i) => i !== 1), [0.969, 0.2455]);
  const n = pick(detail, 2, 2, 5, 9),
    hole = arch(0, 1.95, -0.2, 5.3, 1.95, n),
    [w, top] = [4.5, 8.2];
  const crown = [[-w, top], ...bowed(4.2, 3.1, detail > 1 ? 10 : 4).map(([a, y]) => [a, top + 0.4 + y]), [w, top]];
  for (const [H, d] of [[F, 0.9], [R, 0]]) {
    pierced(out, 'stone', H, -w, w, -1.2, top, hole, d, STONE);
    fan(out, 'stone', crown.slice().reverse().map(([u, y]) => H.P(u, y, d)), STONE);
    if (detail > 1) {
      const wide = arch(0, 2.5, -0.2, 5.3, 2.5, n);
      reveal(out, 'trim', H, wide, hole, d + 0.12, d + 0.12, TRIM);
      for (let i = 1; i + 2 < crown.length; i++) beam(out, 'trim', H.P(crown[i][0], crown[i][1] - 0.2, d + 0.2), H.P(crown[i + 1][0], crown[i + 1][1] - 0.2, d + 0.2), 0.5, 0.55, TRIM);
      for (const s of [-1, 1]) {
        for (const u of H === F ? [2.95, 3.95] : [3.4]) { const p = H.P(s * u, 0, d + 0.5); column(out, [p[0], p[2]], 0.34, 0.5, 6.6, detail, { color: TRIM, sides: detail > 2 ? 12 : 6, cap: 0.8 }); }
        stud(out, 'trim', H, s * 3.45 - 1.05, s * 3.45 + 1.05, -1.2, 0.5, d - 0.2, d + 1, TRIM);
        stud(out, 'trim', H, s * 3.45 - 1.1, s * 3.45 + 1.1, 6.6, 7.7, d - 0.2, d + 1.05, TRIM, { bottom: true });
      }
    }
  }
  // Ends, crown and the passage under the arch.
  const q = (u, y, back) => (back ? R.P(-u, y, 0) : F.P(u, y, 0.9));
  for (const s of [-1, 1]) face(out, 'stone', [q(s * w, -1.2), q(s * w, -1.2, 1), q(s * w, top, 1), q(s * w, top)], [F.along[0] * s, 0, F.along[1] * s], STONE);
  for (let i = 0; i + 1 < crown.length; i++) face(out, 'zinc', [q(...crown[i]), q(...crown[i + 1]), q(...crown[i + 1], 1), q(...crown[i], 1)], [0, 1, 0], ZINC);
  for (let i = 0; i + 1 < hole.length; i++) {
    const mid = [-(hole[i][0] + hole[i + 1][0]) / 2, 3 - (hole[i][1] + hole[i + 1][1]) / 2];
    face(out, 'stone', [q(...hole[i]), q(...hole[i + 1]), q(...hole[i + 1], 1), q(...hole[i], 1)], [F.along[0] * mid[0], mid[1] * (i && i + 2 < hole.length ? 1 : 0), F.along[1] * mid[0]], SHADE);
  }
  if (!detail) return;
  // The iron gate, gilded at the top.
  if (detail < 2) return flat(out, 'paint', F, -1.95, 1.95, 0, 2, -0.4, IRON);
  stud(out, 'paint', F, -1.95, 1.95, 0, 1.6, -0.5, -0.4, IRON);
  flat(out, 'paint', facade(F.P(0, 0, -0.5).filter((_, i) => i !== 1), [0.969, 0.2455]), -1.95, 1.95, 0, 1.6, 0.02, IRON);
  for (const i of range(detail > 2 ? 15 : 7)) {
    const k = detail > 2 ? 15 : 7,
      u = -1.95 + ((i + 0.5) * 3.9) / k;
    fbox(out, 'paint', F, u - 0.045, u + 0.045, 1.6, 4.6 + 1.1 * (1 - Math.abs(u) / 1.95), -0.5, -0.42, IRON);
  }
  for (const y of [2.6, 4.4]) fbox(out, 'paint', F, -1.95, 1.95, y, y + 0.12, -0.52, -0.4, y > 4 ? GOLD : IRON, { bottom: true });
  // Arms over the crown, trophies on the piers.
  const c = F.P(0, 0, 0.7);
  lathe(out, 'trim', [c[0], c[2]], [[11.2, 0.9, 0.5], [12.2, 1.05, 0.55], [12.7, 0.5, 0.4], [13.1, 0.55, 0.4], [13.5, 0, 0]], detail > 2 ? 10 : 6, TRIM);
  for (const s of [-1, 1]) {
    const p = F.P(s * 3.9, 0, 0.9);
    vase(out, [p[0], p[2]], 7.7, 3, detail, TRIM);
  }
}

/** The service ranges round the two side courts, plain under low zinc roofs. */
function ranges(out, detail) {
  const range2 = (x0, z0, x1, z1, y = 9.8, top = 12.4) => {
    block(out, 'stone', x0, z0, x1, z1, -1.2, y, STONE, { topSlot: 'zinc', topColor: ZINC });
    hipRoof(out, 'zinc', x0, z0, x1, z1, y + 0.1, top, ZINC, { over: 0.25, thick: 0.2 });
  };
  range2(-49, -70, -38, -7.4);
  range2(-39, -36, -22, -26, 9.6, 12);
  range2(-27.4, -27, -20, -8, 9.4, 11.6);
  range2(43.8, -57, 52.8, -26, 9.8, 12.4);
  if (!detail) return;
  const rows = [
    [facade([-49, -68], [0, 1]), 60, 14],
    [facade([-38, -37], [0, -1]), 30, 7],
    [facade([52.8, -28], [0, -1]), 28, 7],
    [facade([43.8, -55], [0, 1]), 27, 6],
    [facade([-22.8, -36], [-1, 0]), 15, 4],
  ];
  if (detail > 1) for (const [F, L, n] of rows) for (const i of range(n)) for (const [y, h] of [[1, 2.9], [5.7, 2.5]]) win(out, F, ((i + 0.5) * L) / n, y, 1.3, h, detail, wins({ bars: [1, 2] }));
}

/** East wing round the parterre: arched windows below, small ones between carved panels above, a balustrade. */
function eastWing(out, detail) {
  const y = 9.7;
  const plan = [[21, -27.6], [21, -12.4], [46.5, -12.2], [46.2, 6.9], [57, 7], [57, -1.8], [55.5, -1.9], [55.8, -18.3], [57.3, -18.4], [57.3, -27.2]];
  extrude(out, 'stone', plan, -1.2, y, STONE, { topSlot: 'zinc', topColor: ZINC });
  const p = [[21.5, -12.4], [46.5, -12.2], [46.2, 6.9], [57, 7], [57, -1.8]];
  if (!detail) return;
  sweep(out, 'trim', p, [[0, y - 0.8], [0.2, y - 0.6], [0.2, y - 0.4], [0.5, y - 0.15], [0.5, y], [0, y + 0.02]], TRIM, { closed: false });
  rail(out, p, y, detail);
  for (const [F, L, n] of [[wallFace(p[0], p[1]), 25, 6], [wallFace(p[1], p[2]), 19.1, 4], [wallFace(p[2], p[3]), 10.8, 2]]) {
    string(out, F, 0, L, 5.9, detail);
    for (const i of range(n)) {
      const u = ((i + 0.5) * L) / n;
      win(out, F, u, 0.5, 1.8, 4.7, detail, wins({ head: 'round', bars: [1, 3], sill: false }));
      win(out, F, u, 6.7, 1.4, 1.9, detail, wins({ bars: [1, 1] }));
      ironRail(out, F, u, 6.6, 0.75, detail, 0.25);
      if (detail > 1 && i) flat(out, 'trim', F, u - L / n / 2 - 0.55, u - L / n / 2 + 0.55, 6.8, 8.5, 0.06, SHADE);
    }
  }
  for (const [x, z] of [[27, -20], [36, -20], [51.5, -9]]) chimney(out, x, z, y, 12.2, detail, 0.8, 0.45);
}

/** The ballroom of 1889 west of the garden, and the winter garden's glass roof behind it. */
function ballroom(out, detail) {
  const y = 7.6,
    [x0, x1, z0, z1] = [-44.6, -22.7, 1, 35.6];
  block(out, 'stone', x0, z0, x1, z1, -1.2, y, STONE, { topSlot: 'zinc', topColor: ZINC });
  block(out, 'stone', x0 + 2.6, z0 + 3, x1 - 2.6, z1 - 3, y - 0.2, 10.6, STONE, { top: false });
  hipRoof(out, 'zinc', x0 + 2.6, z0 + 3, x1 - 2.6, z1 - 3, 10.8, 12.2, ZINC, { over: 0.3, thick: 0.25 });
  block(out, 'stone', x0, -10, x1 + 0.6, z0 + 0.5, -1.2, y, STONE, { topSlot: 'zinc', topColor: ZINC });
  hipRoof(out, 'glass', x0 + 3, -8.6, x1 - 1.6, z0 - 0.6, y + 0.9, 12, rgb('8fa1a8'), { over: 0, thick: 1 });
  if (!detail) return;
  const p = [[x0, -7], [x0, z1], [x1, z1], [x1, 3.7]];
  sweep(out, 'trim', p, [[0, y - 0.8], [0.2, y - 0.6], [0.2, y - 0.4], [0.5, y - 0.15], [0.5, y], [0, y + 0.02]], TRIM, { closed: false });
  rail(out, p, y, detail);
  for (const [F, L, n] of [[wallFace(p[2], p[3]), 31.9, 7], [wallFace(p[1], p[2]), 21.9, 5], [wallFace(p[0], p[1]), 42.6, 9]]) for (const i of range(n)) {
    const u = ((i + 0.5) * L) / n;
    win(out, F, u, 0.5, 2, 5, detail, wins({ head: 'round', bars: [1, 3], sill: false, frame: 0.3 }));
    if (detail > 1) stud(out, 'trim', F, u - L / n / 2 - 0.35, u - L / n / 2 + 0.35, 0, y - 0.8, 0, 0.18, TRIM, { top: false });
  }
  if (detail > 1) {
    const [a, b, c, e] = [x0 + 3, -8.6, x1 - 1.6, z0 - 0.6];
    for (const i of range(7)) {
      const x = a + 4.5 + ((c - a - 9) * i) / 6;
      for (const s of [-1, 1]) beam(out, 'paint', [x, y + 1, s < 0 ? b : e], [x, 12.02, (b + e) / 2], 0.12, 0.12, ZINC);
    }
  }
}

function build(out, detail) {
  corps(out, detail);
  court(out, detail);
  ranges(out, detail);
  eastWing(out, detail);
  ballroom(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'zinc', 'slate', 'trim', 'paint', 'glass'] });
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
