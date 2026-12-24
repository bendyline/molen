/**
 * Tate Britain, Millbank, London: Sidney R. J. Smith's gallery of 1897 in Portland stone, facing the Thames: a
 * Corinthian portico over a broad flight of steps with Britannia, a lion and a unicorn on its pediment, a tall block
 * with a glass dome behind it, low blank wings and corner pavilions over a rusticated basement. Behind stand the
 * glazed Duveen galleries of 1937 with their octagon and the extension of 1979; to the north-east James Stirling's
 * Clore Gallery of 1987, a stone grid filled with ochre render and red brick, with green windows.
 *
 * Frame (footprint.json): x = 0.25 is the axis of the portico, z = 0 the front of its podium, +Z looks south-east over
 * Millbank to the river, -X to Atterbury Street, -Z to John Islip Street. Y = 0 is the garden in front of the podium.
 * Plan: the mapped outline; heights scaled from photographs. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.84 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const STONE = rgb('dbd5c8'),
  PALE = rgb('e6e1d5'),
  SHADE = rgb('b3ab9d'),
  RUSTIC = rgb('c2bbad'),
  DARK = rgb('77716a'),
  FLOOR = rgb('bdb8ae'),
  CONCRETE = rgb('cfcabd'),
  BEIGE = rgb('cbb48c');
const LEAD = rgb('9aa0a3'),
  LEADDARK = rgb('7f868a'),
  FRAME = rgb('dfe2e0'),
  GLAZE = rgb('9fb4b6'),
  SKY = rgb('b4c6c5'),
  WHITE = rgb('eef0ee'),
  PANE = rgb('5e6d74'),
  GLASS = rgb('39434b'),
  BLACK = rgb('23282d'),
  FROST = rgb('a9bcc2'),
  BRONZE = rgb('3b443f'),
  IVY = rgb('5a7341');
const OCHRE = rgb('cda55a'),
  BRICK = rgb('a85c43'),
  GREEN = rgb('4fa35a'),
  RED = rgb('a63a36'),
  BLUE = rgb('26365f'),
  CROSS = rgb('b03038');

const FOOT = -2.4;
const AXIS = 0.25;
/** Heads of the basement, the order, the great entablature, its parapet; the low wings; the corner pavilions. */
const Y = { base: 3.3, order: 16.3, cornice: 18.4, rail: 20.3, deck: 19.2, wing: 10.9, wrail: 12, wdeck: 11, pav: 12.3, pcor: 14, prail: 16 };
/** Outer wall of the low galleries, counterclockwise from the north-west corner. */
const HULL = [[-39.9, -131.5], [-39.9, -15.2], [42.3, -15.2], [42.3, -131.5], [11.8, -131.5], [11.8, -136.3], [-9.3, -136.3], [-9.3, -131.5]];
/** The tall block: the vestibule and the wider part under the dome. */
const TALL = [[-16.3, -38], [-16.3, -14], [-12.7, -14], [-12.7, -5], [13.2, -5], [13.2, -14], [16.8, -14], [16.8, -38]];
const DOME = [AXIS, -26];
const OCTAGON = [AXIS, -83.5];
const PORCH = { a: -9.75, b: 10.25, z: -0.75, back: -5 };

/** A cornice along a path, with dentils close up. */
function cornice(out, path, y, top, detail, { closed = false, out3d = 0.85, step = 0.62, back = 0.6 } = {}) {
  const h = top - y;
  if (detail < 2) return sweep(out, 'trim', path, [[0.13, y + h * 0.6], [out3d * 0.7, top], [-back, top]], PALE, { closed });
  sweep(out, 'trim', path, detail > 2
    ? [[0, y], [0.1, y], [0.1, y + h * 0.3], [0.2, y + h * 0.35], [0.06, y + h * 0.36], [0.06, y + h * 0.62], [0.3, y + h * 0.7], [0.3, y + h * 0.76], [out3d * 0.85, y + h * 0.78], [out3d * 0.85, y + h * 0.9], [out3d, top], [-back, top]]
    : [[0, y], [0.13, y], [0.13, y + h * 0.36], [0.06, y + h * 0.6], [out3d * 0.85, y + h * 0.78], [out3d, top], [-back, top]], PALE, { closed });
  if (detail < 3 || !step) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length > 1.5) brackets(out, F, y + h * 0.775, h * 0.09, 0.28, out3d * 0.72, step, step * 0.48, PALE);
  }
}
/** The rusticated basement along a wall, with its string course; `lights` holds [u, half width, square head]. */
function basement(out, F, a, b, detail, lights = [], { glass = BLACK } = {}) {
  if (detail < 2) {
    for (const [u, half] of lights) if (detail) flat(out, 'glass', F, u - half, u + half, 0.7, 2.3, 0.13, glass);
    return;
  }
  stud(out, 'stone', F, a, b, FOOT, Y.base - 0.35, 0, 0.28, RUSTIC, { top: false });
  stud(out, 'trim', F, a, b, Y.base - 0.35, Y.base + 0.12, 0, 0.42, PALE, { bottom: true });
  stud(out, 'trim', F, a, b, FOOT, 0.45, 0.2, 0.4, RUSTIC, { ends: false });
  const gaps = lights.map(([u, half, flatHead]) => [u, half + 0.3, 0.2, flatHead ? 2.7 : 1.6]);
  courses(out, F, a, b, 0.45, Y.base - 0.35, detail, { slot: 'trim', color: DARK, h: 0.48, w: 1.35, t: 0.08, d: 0.33, gaps });
  for (const [u, half, flatHead] of lights) {
    if (flatHead) win(out, F, u, 0.6, half * 2, 2, detail, { color: PALE, glass, bar: FRAME, bars: [3, 1], frame: 0.2, d: 0.28, sill: false, shadow: SHADE });
    else {
      win(out, F, u, 0.6, half * 2, 1.4 + (half > 1.2 ? half * 0.3 : 0), detail, { head: 'round', color: PALE, glass, bar: FRAME, bars: [1, 2], frame: 0.25, d: 0.28, sill: false, shadow: SHADE });
      if (detail > 2) wedges(out, F, u, half > 1.2 ? 2 + half * 0.3 - half : 2 - half, half + 0.3, half + 0.8, 3, { color: PALE, slot: 'trim', d: 0.4, n: 7 });
    }
  }
}
/** An arched window between slim columns over a balustrade, or a blind niche. */
function serliana(out, F, u, low, w, h, detail, { d = 0, blind = false } = {}) {
  win(out, F, u, low, w, h, detail, { head: 'round', color: PALE, glass: blind ? SHADE : PANE, glassSlot: blind ? 'trim' : 'glass', bar: FRAME, bars: blind ? [0, 0] : [2, 4], frame: 0.32, d, sill: false, shadow: SHADE });
  if (detail < 3) return;
  const s = w / 2 + 0.55;
  for (const k of [-1, 1]) {
    stud(out, 'trim', F, u + k * s - 0.15, u + k * s + 0.15, low, low + h - w / 2, d, d + 0.3, PALE, { top: false });
    stud(out, 'trim', F, u + k * s - 0.24, u + k * s + 0.24, low + h - w / 2, low + h - w / 2 + 0.25, d, d + 0.4, PALE, { bottom: true });
  }
  stud(out, 'trim', F, u - s - 0.3, u + s + 0.3, low - 0.85, low - 0.7, d, d + 0.35, PALE, { bottom: true });
  stud(out, 'trim', F, u - s - 0.3, u + s + 0.3, low - 0.14, low, d, d + 0.35, PALE, { bottom: true });
  for (const k of range(6)) flat(out, 'trim', F, u - w * 0.45 + k * w * 0.18 - 0.06, u - w * 0.45 + k * w * 0.18 + 0.06, low - 0.7, low - 0.14, d + 0.2, PALE);
}
/** A parapet of balusters between broad piers. */
const parapet = (out, path, y, h, detail, closed = false) =>
  balustrade(out, offset(path, -0.08, closed), y, h, detail, { closed, color: PALE, dark: SHADE, thick: 0.55, step: 0.5, every: 7 });

/** The vestibule and the block under the dome. */
function tall(out, detail) {
  wallRun(out, 'stone', TALL, FOOT, Y.cornice, STONE);
  wallRun(out, 'stone', [TALL.at(-1), TALL[0]], Y.wdeck - 0.6, Y.cornice, STONE);
  cap(out, 'metal', TALL, Y.deck, LEAD);
  cornice(out, TALL, Y.order, Y.cornice, detail, { closed: true });
  parapet(out, TALL, Y.cornice, Y.rail - Y.cornice, detail, true);
  if (detail < 2) sweep(out, 'trim', TALL, [[0, 11], [0.35, 11.5], [0, 11.6]], PALE);
  else {
    sweep(out, 'trim', TALL.slice(0, 4), [[0, 10.7], [0.12, 10.7], [0.12, 11], [0.45, 11.3], [0.45, 11.55], [0, 11.6]], PALE, { closed: false });
    sweep(out, 'trim', TALL.slice(4), [[0, 10.7], [0.12, 10.7], [0.12, 11], [0.45, 11.3], [0.45, 11.55], [0, 11.6]], PALE, { closed: false });
  }
  if (detail > 0)
    for (const [x, z] of TALL) {
      const [p, q] = [x + (x < AXIS ? 0.3 : -0.3), z + (z < -30 ? 0.3 : -0.3)];
      block(out, 'trim', p - 0.55, q - 0.55, p + 0.55, q + 0.55, Y.cornice, Y.rail + 0.45, PALE);
    }
  // Side walls of the vestibule, over the terraces, and of the wider block.
  const west = wallFace([-12.7, -14], [-12.7, -5]),
    east = wallFace([13.2, -5], [13.2, -14]);
  for (const [F, u] of [[west, 5.2], [east, 3.8]]) {
    win(out, F, u, Y.base + 0.9, 2.3, 5, detail, { head: 'round', color: PALE, glass: GLASS, bar: FRAME, bars: [3, 5], frame: 0.45, shadow: SHADE, sill: false });
    serliana(out, F, u, 12.4, 1.3, 3.2, detail);
    if (detail < 2) continue;
    for (const v of [u - 3.4, u - 2.3, u + 2.3, u + 3.4]) {
      stud(out, 'trim', F, v - 0.38, v + 0.38, Y.base, 10.7, 0, 0.2, PALE, { top: false });
      stud(out, 'trim', F, v - 0.32, v + 0.32, 11.6, Y.order, 0, 0.16, PALE, { top: false });
      if (detail > 2) figure(out, F.P(v, 11.55, 0.35), 1.5, 2, { color: SHADE });
    }
  }
  const W = wallFace([-16.3, -38], [-16.3, -14]),
    E = wallFace([16.8, -14], [16.8, -38]);
  for (const [F, u] of [[W, 21.4], [W, 12], [W, 3.4], [E, 2.6], [E, 12], [E, 20.6]]) {
    if (u > 10 && u < 15) {
      if (detail > 1) relief(out, F, u - 2.6, u + 2.6, 12.4, 15, 2, { color: PALE, dark: SHADE });
      continue;
    }
    serliana(out, F, u, 12.4, 1.3, 3.2, detail);
    if (detail > 1) for (const v of [u - 1.7, u + 1.7]) stud(out, 'trim', F, v - 0.3, v + 0.3, 11.6, Y.order, 0, 0.16, PALE, { top: false });
  }
  // Tall slits in the returns.
  if (detail > 0) for (const [p, q] of [[[-16.3, -14], [-12.7, -14]], [[13.2, -14], [16.8, -14]]]) win(out, wallFace(p, q), 1.8, Y.base + 0.8, 0.9, 5, detail, { head: 'round', color: STONE, glass: BLACK, bars: [0, 0], frame: 0.12, sill: false, depth: 0.08 });
  if (detail > 1) {
    basement(out, west, 0, 9, detail, []);
    basement(out, east, 0, 9, detail, []);
    basement(out, wallFace([-16.3, -14], [-12.7, -14]), 0, 3.6, detail, []);
    basement(out, wallFace([13.2, -14], [16.8, -14]), 0, 3.6, detail, []);
  }
  skylight(out, detail);
}
/** The flat rooflight behind the portico, the round lights at the corners of the dome, flagstaff. */
function skylight(out, detail) {
  block(out, 'glass', -5.8, -12.6, 6.3, -5.9, Y.deck, 20.1, WHITE);
  if (detail > 2) {
    for (const k of range(9)) block(out, 'metal', -5.85 + k * 1.51, -12.65, -5.75 + k * 1.51, -5.85, 20, 20.18, LEAD);
    for (const z of [-10.4, -8.2]) block(out, 'metal', -5.85, z, 6.35, z + 0.1, 20, 20.19, LEAD);
  }
  if (detail > 1)
    for (const s of [-1, 1]) for (const [x, z] of [[8.6, -17], [10.8, -19.4], [8.6, -35], [10.8, -32.6]]) lathe(out, 'metal', [AXIS + s * x, z], [[Y.deck, 0.95, 0.95], [20, 0.95, 0.95], [20.35, 0.5, 0.5], [20.45, 0, 0]], detail > 2 ? 12 : 6, LEADDARK);
  const c = [-4.6, -14.6];
  lathe(out, 'trim', c, [[Y.deck, 0.17, 0.17], [34, 0.09, 0.09]], pick(detail, 3, 3, 4, 8), WHITE);
  const [w, h, y] = [3.4, 1.8, 31.9];
  for (const s of [1, -1]) {
    const F = s > 0 ? facade([c[0] + 0.1, c[1]], [1, 0]) : facade([c[0] + w + 0.1, c[1]], [-1, 0]);
    flat(out, 'trim', F, 0, w, y, y + h, 0.02, BLUE);
    if (detail < 2) continue;
    for (const [p, q, r, t] of [[0, y, w, y + h], [0, y + h, w, y]]) {
      const l = Math.hypot(r - p, t - q),
        m = [(-(t - q) / l) * 0.16, ((r - p) / l) * 0.16],
        v = (e) => Math.min(y + h, Math.max(y, e));
      face(out, 'trim', [F.P(p - m[0], v(q - m[1]), 0.05), F.P(r - m[0], v(t - m[1]), 0.05), F.P(r + m[0], v(t + m[1]), 0.05), F.P(p + m[0], v(q + m[1]), 0.05)], [0, 0, s], WHITE);
    }
    for (const [g, d, tint] of [[0.32, 0.08, WHITE], [0.19, 0.11, CROSS]]) {
      flat(out, 'trim', F, w / 2 - g, w / 2 + g, y, y + h, d, tint);
      flat(out, 'trim', F, 0, w, y + h / 2 - g, y + h / 2 + g, d, tint);
    }
  }
}
/** The glass dome with its white ribs and the railed lantern. */
function dome(out, detail) {
  const n = pick(detail, 8, 12, 24, 32),
    R = 6.9;
  lathe(out, 'trim', DOME, [[Y.deck, R + 0.6, R + 0.6], [20.9, R + 0.6, R + 0.6], [21.2, R + 0.2, R + 0.2]], n, PALE, { capTop: false });
  const rows = pick(detail, 3, 3, 5, 7),
    end = 1.18;
  const at = (i) => {
    const t = (i / rows) * end;
    return [21.2 + 6.5 * Math.sin(t), R * Math.cos(t)];
  };
  lathe(out, 'glass', DOME, range(rows + 1).map((i) => [at(i)[0], at(i)[1], at(i)[1]]), n, GLAZE, { capTop: false });
  const [top, r] = at(rows);
  const m = pick(detail, 6, 8, 12, 16);
  lathe(out, 'metal', DOME, [[top - 0.1, r + 0.15, r + 0.15], [top + 0.35, r + 0.15, r + 0.15], [top + 0.35, 1.7, 1.7], [29, 1.6, 1.6], [29, 2, 2], [29.35, 1.8, 1.8], [30.3, 0.4, 0.4], [30.4, 0, 0]], m, LEAD);
  if (detail < 2) return;
  // Ribs down the glass.
  const count = detail > 2 ? 32 : 24;
  for (const k of range(count)) {
    const a = ((k + 0.5) * 2 * Math.PI) / count,
      w = detail > 2 ? 0.085 : 0.11;
    const p = (i, s) => {
      const [y, q] = at(i);
      return [DOME[0] + (q + 0.1) * Math.sin(a) + s * w * Math.cos(a), y + 0.05, DOME[1] + (q + 0.1) * Math.cos(a) - s * w * Math.sin(a)];
    };
    for (const i of range(rows)) face(out, 'trim', [p(i, -1), p(i, 1), p(i + 1, 1), p(i + 1, -1)], [Math.sin(a), 0.6, Math.cos(a)], FRAME);
  }
  if (detail < 3) return;
  for (const i of [2, 4]) {
    const [y, q] = at(i);
    lathe(out, 'trim', DOME, [[y - 0.06, q + 0.14, q + 0.14], [y + 0.06, q + 0.08, q + 0.08]], n, FRAME, { capTop: false });
  }
  for (const k of range(8)) flat(out, 'glass', tangent(DOME, 1.62 * Math.cos(Math.PI / 16), k * 45), -0.24, 0.24, top + 0.5, 28.8, 0.07, BLACK);
  // The gallery rail round the lantern.
  lathe(out, 'metal', DOME, [[top + 1.25, r + 0.12, r + 0.12], [top + 1.35, r + 0.12, r + 0.12]], 16, LEADDARK, { capTop: false });
  for (const k of range(16)) {
    const F = tangent(DOME, r + 0.05, k * 22.5);
    stud(out, 'metal', F, -0.05, 0.05, top + 0.35, top + 1.3, -0.05, 0.05, LEADDARK, { top: false });
  }
}

/** A lying beast on its plinth at the end of the pediment; `s` is the way it faces. */
function beast(out, x, z, s, detail, unicorn) {
  const y = 20.6;
  block(out, 'trim', x - 1.05, z - 2.6, x + 1.05, z, Y.cornice - 0.2, y, PALE);
  if (detail < 1) return;
  const n = pick(detail, 4, 4, 6, 9);
  lathe(out, 'trim', [x - s * 0.35, z - 1.2], [[y, 0.72, 0.95], [y + 0.7, 0.72, 0.9], [y + 1.15, 0.35, 0.5]], n, SHADE);
  lathe(out, 'trim', [x + s * 0.45, z - 0.95], [[y, 0.5, 0.6], [y + 0.9, unicorn ? 0.4 : 0.6, unicorn ? 0.45 : 0.65], [y + 1.35, unicorn ? 0.42 : 0.62, 0.55], [y + 1.85, 0.2, 0.2]], n, SHADE);
  if (detail > 2 && unicorn) lathe(out, 'trim', [x + s * 0.6, z - 0.8], [[y + 1.8, 0.09, 0.09], [y + 2.8, 0, 0]], 5, PALE);
}
/** Britannia with her trident on a stepped pedestal. */
function britannia(out, detail) {
  const [x, z, y] = [AXIS, PORCH.z - 1.1, 21.9];
  block(out, 'trim', x - 1.5, z - 1.2, x + 1.5, z + 0.9, y - 1.4, y + 0.8, PALE);
  block(out, 'trim', x - 1.05, z - 0.9, x + 1.05, z + 0.75, y + 0.8, y + 2, PALE);
  const n = pick(detail, 4, 5, 7, 12),
    t = y + 2;
  lathe(out, 'trim', [x, z], detail < 2 ? [[t, 0.85, 0.8], [t + 2.4, 0.5, 0.45], [t + 3.7, 0.2, 0.2]] : [[t, 0.9, 0.8], [t + 1.5, 0.62, 0.58], [t + 2.3, 0.62, 0.45], [t + 2.75, 0.5, 0.34], [t + 2.9, 0.18, 0.18], [t + 3.15, 0.27, 0.27], [t + 3.45, 0.26, 0.3], [t + 3.8, 0.05, 0.3]], n, SHADE);
  if (detail < 2) return;
  const tx = x + 0.95;
  beam(out, 'trim', [tx, t, z + 0.3], [tx, t + 3.9, z + 0.3], 0.1, 0.1, BRONZE);
  beam(out, 'trim', [tx - 0.3, t + 3.9, z + 0.3], [tx + 0.3, t + 3.9, z + 0.3], 0.1, 0.1, BRONZE);
  for (const k of [-0.28, 0, 0.28]) beam(out, 'trim', [tx + k, t + 3.9, z + 0.3], [tx + k, t + 4.7, z + 0.3], 0.08, 0.08, BRONZE);
  if (detail > 2) {
    beam(out, 'trim', [x + 0.4, t + 2.5, z + 0.1], [tx, t + 2.2, z + 0.35], 0.2, 0.2, SHADE);
    lathe(out, 'trim', [x - 0.85, z + 0.25], [[t, 0.3, 0.16], [t + 0.7, 0.55, 0.16], [t + 1.4, 0.3, 0.16]], 8, PALE);
  }
}
/** The portico: columns on pedestals, entablature, pediment, the doors behind. */
function portico(out, detail) {
  const { a, b, z, back } = PORCH;
  const F = facade([a, z], [1, 0]),
    mid = (b - a) / 2;
  const xs = [-8.6, -6.95, -2.95, 2.95, 6.95, 8.6],
    r = 0.66,
    cz = z - 0.95,
    top = 5.3;
  if (detail > 0) for (const [p, q] of [[-9.55, -6], [-3.9, -2], [2, 3.9], [6, 9.55]]) {
    block(out, 'trim', AXIS + p, cz - 0.95, AXIS + q, z + 0.08, Y.base, top, PALE);
    if (detail > 2) for (const [y, h, e] of [[Y.base, 0.3, 0.12], [top - 0.25, 0.25, 0.1]]) block(out, 'trim', AXIS + p - e, cz - 0.95 - e, AXIS + q + e, z + 0.08 + e, y, y + h, PALE, { bottom: true });
  }
  for (const x of xs) column(out, [AXIS + x, cz], r, detail ? top : Y.base, Y.order, detail, { color: PALE, tip: PALE, cap: 1.5, sides: pick(detail, 4, 6, 10, 20) });
  const path = [[a, back], [a, z], [b, z], [b, back]];
  wallRun(out, 'trim', path, Y.order, Y.cornice, PALE);
  cornice(out, path, Y.order, Y.cornice, detail);
  face(out, 'trim', [[a, Y.order, back], [b, Y.order, back], [b, Y.order, z], [a, Y.order, z]], DOWN, SHADE);
  pediment(out, F, mid, mid + 0.7, Y.cornice, 3.3, 0.8, 5.4, detail, { stone: STONE, color: PALE, roof: LEAD, roofSlot: 'metal', t: 0.6, set: 0.65 });
  if (detail > 2) {
    // Dentils up the slopes.
    const run = mid + 0.7;
    for (const s of [-1, 1]) for (const k of range(15)) {
      const e = 1.2 + k * 0.62,
        y = Y.cornice + (3.3 * (run - e)) / run - 0.95;
      if (y < Y.cornice + 0.1) continue;
      stud(out, 'trim', F, mid + s * e - 0.15, mid + s * e + 0.15, y, y + 0.28, 0.15, 0.5, PALE, { bottom: true, top: false });
    }
  }
  beast(out, a + 0.75, z + 0.35, -1, detail, false);
  beast(out, b - 0.75, z + 0.35, 1, detail, true);
  britannia(out, detail);
  // The wall behind the columns: three doors, a carved band, three windows.
  const B = facade([a, back], [1, 0]);
  for (const u of [mid - 5, mid, mid + 5]) {
    if (detail < 2) {
      flat(out, 'glass', B, u - 1.25, u + 1.25, Y.base, 7.6, 0.13, BLACK);
      flat(out, 'glass', B, u - 0.9, u + 0.9, 11.4, 14.6, 0.13, PANE);
      continue;
    }
    win(out, B, u, Y.base, 2.5, 5.1, detail, { head: 'round', color: PALE, glass: BLACK, bar: DARK, bars: [1, 1], frame: 0.4, sill: false, shadow: SHADE });
    stud(out, 'trim', B, u - 1.25, u + 1.25, 6.9, 7.15, 0.05, 0.3, PALE, { bottom: true });
    if (detail > 2) wedges(out, B, u, 7.15, 1.65, 2.15, 3, { color: SHADE, slot: 'trim', d: 0.24, n: 9 });
    serliana(out, B, u, 11.5, 1.5, 3.6, detail);
  }
  if (detail > 1) {
    stud(out, 'trim', B, 0.2, b - a - 0.2, 10.1, 10.5, 0, 0.4, PALE, { bottom: true });
    for (const u of [mid - 8.6, mid - 2.5, mid + 2.5, mid + 8.6]) pilaster(out, B, u, 0.42, Y.base, Y.order, 0.24, detail, { color: PALE, leaf: SHADE, cap: 1.5, base: 0.7 });
    for (const u of [mid - 6.8, mid - 3.2, mid + 3.2, mid + 6.8]) relief(out, B, u - 0.5, u + 0.5, 8.6, 9.9, 2, { color: SHADE, dark: SHADE });
  }
}
/** The podium with its two round terraces, bronze groups on them, the flights of steps between piers. */
function podium(out, detail) {
  const [x0, x1, z] = [-12.7, 13.1, -0.1];
  const n = pick(detail, 4, 6, 10, 18);
  const bow = (cx, cz, s) => range(n + 1).map((i) => {
    const t = (Math.PI * i) / n;
    return s < 0 ? [cx - 3 * Math.sin(t), cz - 3 * Math.cos(t)] : [cx + 3 * Math.sin(t), cz + 3 * Math.cos(t)];
  });
  const left = bow(x0, -4.2, -1),
    right = bow(x1, -4.2, 1);
  const [sa, sb] = [AXIS - 8.1, AXIS + 8.1];
  const west = [...left, [x0, z], [sa, z]],
    east = [[sb, z], [x1, z], ...right];
  const ring = [[x0, -7.2], ...left.slice(1), [x0, z], [x1, z], ...right, [x1, -7.2]].filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 0.01);
  cap(out, 'trim', ring, Y.base, FLOOR);
  for (const path of [west, east]) {
    wallRun(out, 'stone', path, FOOT, Y.base, RUSTIC);
    if (detail < 2) {
      if (detail) sweep(out, 'trim', path, [[0, Y.base - 0.2], [0, Y.base + 1], [-0.4, Y.base + 1], [-0.4, Y.base]], PALE, { closed: false });
      continue;
    }
    sweep(out, 'trim', path, [[0, FOOT], [0.18, FOOT], [0.18, 0.45], [0, 0.5]], RUSTIC, { closed: false });
    sweep(out, 'trim', path, [[0, Y.base - 0.4], [0.32, Y.base - 0.25], [0.32, Y.base], [0, Y.base + 0.02]], PALE, { closed: false });
    if (detail > 2) for (const y of [0.95, 1.45, 1.95, 2.45]) sweep(out, 'trim', path, [[0.05, y], [0.05, y + 0.08]], DARK, { closed: false });
    balustrade(out, offset(path, -0.05, false), Y.base, 1.05, detail, { color: PALE, dark: SHADE, thick: 0.4, step: 0.36, every: 6 });
  }
  if (detail > 1) for (const [p, q] of [[x0, z], [x1, z], [x0, -7.2], [x1, -7.2]]) block(out, 'trim', p - 0.45, q - 0.45, p + 0.45, q + 0.45, Y.base, Y.base + 1.45, PALE);
  // Doors under the terraces.
  if (detail > 1) for (const [c, t] of [[[x0, -4.2], -45], [[x1, -4.2], 45]]) win(out, tangent(c, 3 * Math.cos(Math.PI / n / 2), t), 0, 0.2, 1, 1.9, detail, { head: 'round', color: PALE, glass: BLACK, bars: [0, 0], frame: 0.25, d: 0.05, sill: false });
  // Bronze groups.
  if (detail > 0) for (const [p, s] of [[x0 - 0.7, -1], [x1 + 0.7, 1]]) {
    block(out, 'trim', p - 0.9, -5.1, p + 0.9, -3.3, Y.base, Y.base + 0.8, SHADE);
    const y = Y.base + 0.8,
      m = pick(detail, 4, 4, 5, 8);
    lathe(out, 'trim', [p, -4.2], [[y, 0.8, 0.8], [y + 0.9, 0.7, 0.55], [y + 1.7, 0.35, 0.35], [y + 2.6, 0.1, 0.1]], m, BRONZE);
    if (detail > 1) for (const [dx, dz, h] of [[-0.35, 0.3, 2.9], [0.4, -0.2, 2.2]]) figure(out, [p + dx * s, y, -4.2 + dz], h, detail, { color: BRONZE });
  }
  // Steps: two flights with a landing.
  const F = facade([sa, 0], [1, 0]),
    w = sb - sa;
  const [m1, m2] = [pick(detail, 1, 2, 5, 10), pick(detail, 1, 2, 5, 11)];
  stairs(out, 'trim', F, 0, w, 1.6, Y.base, -0.1, 5.4, m1, FLOOR);
  flat3(out, sa, sb, 5.4, 8.2, 1.6, FLOOR);
  stairs(out, 'trim', F, 0, w, 0, 1.6, 8.2, 14.6, m2, FLOOR);
  for (const s of [-1, 1]) {
    const x = AXIS + s * 9.3,
      [p, q] = [x - 1.2, x + 1.2];
    block(out, 'stone', p, -0.1, q, 5.8, FOOT, Y.base, RUSTIC);
    block(out, 'stone', p, 5.8, q, 11, FOOT, 2, RUSTIC);
    block(out, 'trim', p - 0.25, 11, q + 0.25, 14.9, FOOT, 2.3, PALE);
    if (detail < 2) {
      if (detail) for (const [z0, z1, y] of [[-0.1, 5.8, Y.base], [5.8, 11, 2]]) block(out, 'trim', p + 0.6, z0, q - 0.6, z1, y, y + 1, PALE);
      continue;
    }
    block(out, 'trim', p - 0.4, 10.85, q + 0.4, 15.05, 2.3, 2.6, PALE, { bottom: true });
    block(out, 'trim', p + 0.1, 11.4, q - 0.1, 14.5, 2.6, 2.9, PALE);
    for (const [z0, z1, y] of [[-0.1, 5.5, Y.base], [5.8, 10.8, 2]]) {
      block(out, 'trim', p, z1 - 0.7, q, z1 + 0.25, y, y + 1.3, PALE);
      const e = [x + 0.25, x - 0.25];
      balustrade(out, [[e[1], z0], [e[1], z1 - 0.7]], y, 1, detail, { color: PALE, dark: SHADE, thick: 0.25, step: 0.36, every: 6 });
      balustrade(out, [[e[0], z1 - 0.7], [e[0], z0]], y, 1, detail, { color: PALE, dark: SHADE, thick: 0.25, step: 0.36, every: 6 });
    }
  }
}
const flat3 = (out, x0, x1, z0, z1, y, color) => face(out, 'trim', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], UP, color);

/** A corner pavilion on the garden front: paired pilasters, a great niche, a small pediment, a balustrade. */
function pavilion(out, x0, x1, z1, outer, detail) {
  const z0 = -28.3;
  const P = rect(x0, z0, x1, z1);
  wallRun(out, 'stone', [...P, P[0]], FOOT, Y.pcor, STONE);
  cap(out, 'metal', P, Y.pcor + 0.5, LEAD);
  cornice(out, P, Y.pav, Y.pcor, detail, { closed: true, step: 0.7 });
  parapet(out, P, Y.pcor, Y.prail - Y.pcor, detail, true);
  if (detail > 0) for (const [x, z] of P) {
    const [p, q] = [x + (x === x0 ? 0.9 : -0.9), z + (z === z0 ? 0.9 : -0.9)];
    block(out, 'trim', p - 1.1, q - 1.1, p + 1.1, q + 1.1, Y.pcor, Y.prail + 1.2, PALE);
    if (detail > 2) block(out, 'trim', p - 1.25, q - 1.25, p + 1.25, q + 1.25, Y.prail + 0.75, Y.prail + 1, PALE, { bottom: true });
  }
  const front = wallFace(P[1], P[2]),
    side = outer < 0 ? wallFace(P[0], P[1]) : wallFace(P[2], P[3]);
  for (const F of [front, side]) {
    const u = F.length / 2;
    basement(out, F, 0, F.length, detail, [[u, 0.75]]);
    if (detail > 1) stud(out, 'trim', F, u - 5, u + 5, Y.base, 4.6, 0, 0.35, PALE);
    for (const s of [-1, 1]) for (const v of [2.75, 4.2]) pilaster(out, F, u + s * v, 0.48, detail > 1 ? 4.6 : Y.base, Y.pav, detail > 1 ? 0.4 : 0.3, detail, { color: PALE, leaf: SHADE, cap: 1.1, base: 0.5 });
    win(out, F, u, 5.2, 2.9, 6.2, detail, { head: 'round', color: PALE, glass: SHADE, glassSlot: 'trim', bars: [0, 0], frame: 0.4, sill: false, shadow: SHADE });
    if (detail > 2) {
      serliana(out, F, u, 6, 1.1, 3.4, 3, { blind: true, d: 0.05 });
      wedges(out, F, u, 9.95, 1.85, 2.25, 3, { color: PALE, slot: 'trim', d: 0.3, n: 9 });
    }
    if (detail > 0) pediment(out, F, u, 5.2, Y.pcor, 1.9, 0.95, 0.4, detail, { stone: STONE, color: PALE, roof: LEAD, roofSlot: 'metal', t: 0.42, set: 0.5 });
  }
  // Round glazed light on the roof.
  const c = [(x0 + x1) / 2, (z0 + z1) / 2],
    n = pick(detail, 6, 8, 12, 16);
  lathe(out, 'trim', c, [[Y.pcor + 0.5, 4, 4], [15.8, 4, 4], [16, 4.2, 4.2]], n, PALE, { capTop: false });
  lathe(out, 'glass', c, [[16, 4.2, 4.2], [17.2, 2.4, 2.4], [17.7, 0.9, 0.9]], n, SKY, { capTop: false });
  lathe(out, 'metal', c, [[17.6, 1, 1], [18, 1, 1], [18.3, 0, 0]], Math.min(n, 8), LEAD);
  if (detail > 2) for (const k of range(16)) {
    const a = ((k + 0.5) * Math.PI) / 8,
      p = (r, y, e) => [c[0] + r * Math.sin(a) + e * Math.cos(a), y + 0.07, c[1] + r * Math.cos(a) - e * Math.sin(a)];
    face(out, 'metal', [p(4.2, 16, -0.07), p(4.2, 16, 0.07), p(2.4, 17.2, 0.07), p(2.4, 17.2, -0.07)], [Math.sin(a), 1, Math.cos(a)], FRAME);
  }
}
/** The low walls of 1897-1906 and 1979 round the galleries. */
function hull(out, detail) {
  wallRun(out, 'stone', [HULL[0], HULL[1], HULL[2], [42.3, -75]], FOOT, Y.wdeck, STONE);
  wallRun(out, 'stone', [[-24.6, -131.5], HULL[0]], FOOT, Y.wdeck, STONE);
  wallRun(out, 'stone', [HULL.at(-1), [-24.6, -131.5]], FOOT, Y.wdeck, STONE);
  cap(out, 'metal', HULL, Y.wdeck - 0.6, LEAD);
  const west = [[-39.9, -116], [-39.9, -28.3]],
    front1 = [[-27.2, -15.2], [-16.3, -15.2]],
    front2 = [[16.8, -15.2], [30.2, -15.2]],
    rear = [[-9.3, -131.5], [-24.6, -131.5]],
    east = [[42.3, -49], [42.3, -75]];
  for (const path of [west, front1, front2, rear, east]) {
    const F = wallFace(...path),
      len = F.length;
    cornice(out, path, 9.6, Y.wing, detail, { out3d: 0.55, step: path === west ? 1.2 : 0.8, back: 0.1 });
    sweep(out, 'trim', path, [[-0.05, Y.wing], [-0.05, Y.wrail], [-0.6, Y.wrail], [-0.6, Y.wdeck - 0.6]], PALE, { closed: false });
    if (detail > 1) for (const y of [4.7, 8.7]) stud(out, 'trim', F, 0, len, y, y + 0.22, 0, 0.1, PALE, { bottom: true, ends: false });
    if (detail > 2) courses(out, F, 0.1, len - 0.1, 4.95, 8.7, 2, { color: SHADE, h: 0.5, t: 0.06 });
    if (path === west) {
      const lights = range(17).map((i) => 3 + i * 5.1).filter((u) => u < 21 || u > 38).map((u) => [u, 1.15, true]);
      basement(out, F, 0, len, detail, lights, { glass: FROST });
      // Rainwater pipes.
      if (detail > 1) for (const u of [5.6, 20, 41, 56, 71, 84]) {
        stud(out, 'metal', F, u - 0.08, u + 0.08, FOOT, 8.4, 0, 0.55, BLACK, { top: false });
        stud(out, 'metal', F, u - 0.3, u + 0.3, 8.4, 9, 0, 0.6, BLACK, { bottom: true });
      }
    } else basement(out, F, 0, len, detail, path === rear ? [] : range(3).map((i) => [2.2 + i * 3.5, 0.55]));
  }
  // Pedimented niches in the front wings.
  for (const [F, u] of [[wallFace(...front1), 7.2], [wallFace(...front2), 4.2]]) {
    if (detail < 1) continue;
    block2(out, F, u - 2.6, u + 2.6, Y.wing, 13, -1.4, 0.15);
    pediment(out, F, u, 2.5, Y.wing, 1.1, 0.6, 0, detail, { stone: STONE, color: PALE, roof: LEAD, roofSlot: 'metal', t: 0.28, set: 0.35 });
    win(out, F, u, 4.9, 1.5, 4, detail, { head: 'round', color: PALE, glass: SHADE, glassSlot: 'trim', bars: [0, 0], frame: 0.3, sill: false, shadow: SHADE });
    if (detail > 1) for (const s of [-1, 1]) pilaster(out, F, u + s * 1.7, 0.3, 4.9, 9.6, 0.25, detail, { color: PALE, leaf: SHADE, cap: 0.7, base: 0.3 });
  }
}
const block2 = (out, F, a, b, y, Y1, d0, d1) => {
  stud(out, 'trim', F, a, b, y, Y1, d0, d1, PALE);
  face(out, 'trim', [F.P(a, y, d0), F.P(b, y, d0), F.P(b, Y1, d0), F.P(a, Y1, d0)], out3(F, -1), PALE);
};
/** The arched bay in the middle of Atterbury Street. */
function middleBay(out, detail) {
  const F = wallFace([-39.9, -95.4], [-39.9, -80.6]),
    u = F.length / 2,
    d = 0.8,
    top = 12.8;
  stud(out, 'stone', F, 0, F.length, FOOT, top - 1.3, 0, d, STONE, { top: false });
  const G = facade([F.P(0, 0, d)[0], F.P(0, 0, d)[2]], [0, 1]);
  const path = [[-39.9, -95.4], [-39.9 - d, -95.4], [-39.9 - d, -80.6], [-39.9, -80.6]];
  wallRun(out, 'trim', path, top - 1.3, top, PALE);
  cornice(out, path, top - 1.3, top, detail, { out3d: 0.6, step: 0.7, back: 0 });
  face(out, 'metal', [F.P(0, top, d), F.P(F.length, top, d), F.P(F.length, top, -4), F.P(0, top, -4)], UP, LEAD);
  face(out, 'stone', [F.P(0, Y.wdeck - 0.6, -4), F.P(F.length, Y.wdeck - 0.6, -4), F.P(F.length, top, -4), F.P(0, top, -4)], out3(F, -1), STONE);
  for (const [v, s] of [[0, -1], [F.length, 1]]) quad4(out, 'stone', ...[F.P(v, Y.wdeck - 0.6, s < 0 ? -4 : 0), F.P(v, Y.wdeck - 0.6, s < 0 ? 0 : -4), F.P(v, top, s < 0 ? 0 : -4), F.P(v, top, s < 0 ? -4 : 0)], STONE);
  // Segmental gable.
  const m = pick(detail, 3, 4, 8, 14),
    head = bowed(4.6, 2.1, m);
  const line = head.map(([p, q]) => [u + p, top + q]);
  pane(out, 'trim', G, [[u - 4.6, top], ...line, [u + 4.6, top]].filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 0.01), detail > 1 ? 0.1 : 0.4, detail > 1 ? SHADE : PALE);
  for (const i of range(m)) quad4(out, 'metal', G.P(...line[i], 0.55), G.P(...line[i + 1], 0.55), G.P(...line[i + 1], -3.5), G.P(...line[i], -3.5), LEAD);
  if (detail > 1) {
    const low = bowed(4, 1.6, m).map(([p, q]) => [u + p, top + 0.05 + q]);
    reveal(out, 'trim', G, line, low, 0.55, 0.55, PALE);
    reveal(out, 'trim', G, low, low, 0.55, 0.1, PALE);
  }
  pane(out, 'trim', facade([-39.9 + 2.7, -80.6], [0, -1]), [[u - 4.6, top], ...line, [u + 4.6, top]].filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 0.01), 0, PALE);
  win(out, G, u, 4.9, 3, 5.9, detail, { head: 'round', color: PALE, glass: SHADE, glassSlot: 'trim', bars: [0, 0], frame: 0.42, sill: false, shadow: SHADE });
  for (const v of [-4.2, -2.7, 2.7, 4.2]) pilaster(out, G, u + v, 0.42, detail > 1 ? 4.4 : Y.base, top - 1.3, 0.3, detail, { color: PALE, leaf: SHADE, cap: 0.9, base: 0.4 });
  basement(out, G, 0, F.length, detail, [[u, 1.5]]);
  // The lower entrance with its ramp to the garden, glass balustrade on the kerb.
  if (detail < 2) return;
  const x = -43.4;
  for (const [z0, z1] of [[-101, -79]]) {
    stud(out, 'glass', wallFace([x, z0], [x, z1]), 0, z1 - z0, 0, 1.15, -0.1, 0.05, FROST);
    face(out, 'glass', [[x + 0.1, 0, z0], [x + 0.1, 0, z1], [x + 0.1, 1.15, z1], [x + 0.1, 1.15, z0]], [1, 0, 0], FROST);
    if (detail > 2) for (const k of range(9)) block(out, 'metal', x - 0.09, z0 + k * 2.72, x + 0.14, z0 + k * 2.72 + 0.1, 0, 1.25, LEAD);
  }
}
/** The corner pavilion on John Islip Street: Ionic columns in recesses under a stepped attic. */
function rearPavilion(out, detail) {
  const [x0, z0, x1, z1] = [-40.3, -131.9, -24.6, -116];
  const P = rect(x0, z0, x1, z1);
  wallRun(out, 'stone', [P[3], ...P], FOOT, 12.9, STONE);
  wallRun(out, 'stone', [P[2], P[3]], Y.wdeck - 0.6, 12.9, STONE);
  cornice(out, P, 11.3, 12.9, detail, { closed: true, step: 0.7, back: 1 });
  cap(out, 'metal', P, 12.9, LEAD);
  block(out, 'stone', x0 + 1.4, z0 + 1.4, x1 - 1.4, z1 - 1.4, 12.9, 14, PALE);
  if (detail > 0) block(out, 'trim', x0 + 2.6, z0 + 2.6, x1 - 2.6, z1 - 2.6, 14, 14.6, PALE);
  for (const F of [wallFace(P[0], P[1]), wallFace(P[3], P[0])]) {
    const u = F.length / 2;
    basement(out, F, 0, F.length, detail, [[u, 1.75]], { glass: FROST });
    const l = detail > 1 ? Y.base + 0.12 : Y.base;
    flat(out, 'trim', F, u - 2.9, u + 2.9, l, 10.9, 0.04, SHADE);
    if (detail > 0) for (const s of [-1, 1]) {
      stud(out, 'trim', F, u + s * 3.55 - 0.6, u + s * 3.55 + 0.6, l, 11.3, 0, 0.55, PALE, { top: false });
      stud(out, 'trim', F, u + s * 6.2 - 0.9, u + s * 6.2 + 0.9, l, 11.3, 0, 0.3, PALE, { top: false });
      const c = F.P(u + s * 2.4, 0, 0.28);
      column(out, [c[0], c[2]], 0.42, l, 10.9, detail, { color: PALE, tip: PALE, cap: 0.7, sides: pick(detail, 4, 5, 8, 14) });
    }
    if (detail > 1) {
      stud(out, 'trim', F, u - 3, u + 3, 10.9, 11.3, 0, 0.55, PALE, { bottom: true });
      reveal(out, 'trim', F, [[u - 1.5, l + 0.6], [u - 1.5, 10], [u + 1.5, 10], [u + 1.5, l + 0.6]], [[u - 1.3, l + 0.6], [u - 1.3, 9.8], [u + 1.3, 9.8], [u + 1.3, l + 0.6]], 0.12, 0.12, PALE);
      stud(out, 'trim', F, u - 1.4, u + 1.4, 8.2, 8.5, 0.04, 0.2, PALE, { bottom: true });
    }
  }
}
/** The extension of 1979 with its white rooflights, the rear block with its strips of dark glass, the green wall. */
function extension(out, detail) {
  const [x0, z0, x1, z1] = [14, -131.5, 42.3, -75],
    top = 13.4;
  wallRun(out, 'stone', [[x1, z1], [x1, z0], [11.8, z0]], FOOT, top, CONCRETE);
  wallRun(out, 'stone', [[x0, z0], [x0, z1], [x1, z1]], Y.wdeck - 0.6, top, CONCRETE);
  cap(out, 'metal', rect(x0, z0, x1, z1), top, LEAD);
  const E = wallFace([x1, z1], [x1, z0]),
    N = wallFace([x1, z0], [11.8, z0]);
  stud(out, 'trim', E, 0.2, E.length - 0.2, detail > 1 ? 0.3 : FOOT, 9.4, 0, 0.35, IVY, { bottom: detail > 1 });
  if (detail > 2) for (const k of range(28)) {
    const u = 1.4 + k * 1.95,
      y = 0.8 + ((k * 7) % 5) * 1.5;
    stud(out, 'trim', E, u - 0.8, u + 0.8, y, y + 1.6 + (k % 3) * 0.4, 0.35, 0.5 + (k % 4) * 0.06, rgb(k % 2 ? '66854a' : '527036'), { bottom: true });
  }
  if (detail > 0) for (const F of [N]) for (const k of range(6)) flat(out, 'trim', F, 3 + k * 4.6, 3.12 + k * 4.6, 0, top, 0.05, SHADE);
  // The grid of white rooflights.
  const [a, b, c, e] = [x0 + 1, z0 + 1.5, x1 - 1, z1 - 1];
  block(out, 'glass', a, b, c, e, top, 14.3, WHITE);
  if (detail > 1) {
    const [nx, nz] = [4, 8];
    for (const i of range(nx + 1)) block(out, 'metal', a + ((c - a) * i) / nx - 0.22, b - 0.1, a + ((c - a) * i) / nx + 0.22, e + 0.1, top, 14.55, LEAD);
    for (const i of range(nz + 1)) block(out, 'metal', a - 0.1, b + ((e - b) * i) / nz - 0.22, c + 0.1, b + ((e - b) * i) / nz + 0.22, top, 14.6, LEAD);
    if (detail > 2) for (const i of range(nx)) for (const j of range(nz)) if ((i * 3 + j) % 4 === 1) flat3b(out, a + ((c - a) * (i + 0.15)) / nx, a + ((c - a) * (i + 0.85)) / nx, b + ((e - b) * (j + 0.15)) / nz, b + ((e - b) * (j + 0.85)) / nz, 14.36, LEADDARK);
  }
  // Rear block.
  const R = [[-9.3, -131.5], [11.8, -131.5], [11.8, -136.3], [-9.3, -136.3]];
  wallRun(out, 'stone', R.slice(1).concat([R[0]]), FOOT, 13.6, CONCRETE);
  wallRun(out, 'stone', [[-9.3, -131.5], [-9.3, -124], [11.8, -124], [11.8, -131.5]], Y.wdeck - 0.6, 13.6, CONCRETE);
  const S = wallFace(R[2], R[3]),
    V = wallFace(R[3], R[0]);
  // Lead slopes round a plant room.
  extrude(out, 'metal', rect(-9.3, -136.3, 11.8, -124), 13.6, 13.7, LEADDARK, {});
  hipRoof(out, 'metal', -9.3, -136.3, 11.8, -124, 13.7, 16, LEADDARK, { over: 0.3, thick: detail > 1 ? 0.25 : 0 });
  block(out, 'metal', -3, -133, 5.6, -127, 14.4, 17, FRAME);
  for (const [F, u] of [[S, 1.6], [S, 9.6], [S, 17.6], [V, 2.4]]) {
    flat(out, 'glass', F, u - 1.1, u + 1.1, 0.2, 13, 0.13, BLACK);
    if (detail < 2) continue;
    for (const v of [-1.1, 0, 1.1]) flat(out, 'metal', F, u + v - 0.07, u + v + 0.07, 0.2, 13, 0.2, LEADDARK);
    for (const [y, h] of [[3.4, 0.7], [6.8, 0.7], [10, 0.7]]) flat(out, 'metal', F, u - 1.1, u + 1.1, y, y + h, 0.19, rgb('3a4046'));
  }
}
const flat3b = (out, x0, x1, z0, z1, y, color) => face(out, 'metal', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], UP, color);

/** A glazed hipped or gabled roof on a kerb, with its bars. */
function glazed(out, x0, z0, x1, z1, y, top, detail, { gables = false, kerb = 0.8, tint = SKY, bars = 2.6 } = {}) {
  block(out, 'metal', x0, z0, x1, z1, Y.wdeck - 0.6, y, LEAD, { top: false });
  hipRoof(out, 'glass', x0, z0, x1, z1, y, top, tint, { over: detail > 1 ? 0.2 : 0, thick: detail > 1 ? 0.12 : 0, gables, endSlot: 'metal', endColor: LEAD });
  if (detail < 3) return;
  const long = x1 - x0 >= z1 - z0,
    half = (long ? z1 - z0 : x1 - x0) / 2 + 0.2,
    len = (long ? x1 - x0 : z1 - z0) + 0.4 - (gables ? 0 : 2 * half);
  const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2],
    n = Math.max(1, Math.round(len / bars));
  const at = (v, s, r, e = 0) => {
    const w = s * half * (1 - r),
      h = y + (top - y) * r + 0.06;
    return long ? [mx + v + e, h, mz + w] : [mx + w, h, mz + v + e];
  };
  for (const s of [-1, 1]) {
    for (const k of range(n + 1)) {
      const v = -len / 2 + (len * k) / n;
      face(out, 'metal', [at(v, s, 0, -0.08), at(v, s, 0, 0.08), at(v, s, 1, 0.08), at(v, s, 1, -0.08)], UP, FRAME);
    }
    face(out, 'metal', [at(-len / 2, s, 0.47), at(len / 2, s, 0.47), at(len / 2, s, 0.52), at(-len / 2, s, 0.52)], UP, FRAME);
  }
}
/** Roofs of the galleries behind the front. */
function roofs(out, detail) {
  // Duveen galleries: two halls either side of the octagon, clerestories under their glass.
  for (const [z0, z1, y, top] of [[-76, -39.5, 14.4, 17.6], [-123.5, -91, 13.6, 16.4]]) {
    block(out, 'stone', -8.6, z0, 9.1, z1, Y.wdeck - 0.6, y, STONE, { top: false });
    hall(out, -8.6, z0, 9.1, z1, y, top, detail);
    if (detail > 1) for (const F of [wallFace([-8.6, z0], [-8.6, z1]), wallFace([9.1, z1], [9.1, z0])]) {
      const n = Math.round(F.length / 2.6);
      for (const k of range(n)) flat(out, 'glass', F, (k + 0.28) * (F.length / n), (k + 0.72) * (F.length / n), 12.3, 13.4, 0.05, GLASS);
      stud(out, 'trim', F, 0, F.length, y - 0.5, y - 0.1, 0, 0.25, PALE, { bottom: true });
    }
  }
  const t = Math.PI / 8,
    m = detail > 1 ? 8 : 8;
  lathe(out, 'stone', OCTAGON, [[Y.wdeck - 0.6, 8.6, 8.6], [15, 8.6, 8.6]], m, STONE, { capTop: false, rotation: t });
  lathe(out, 'trim', OCTAGON, [[14.6, 8.62, 8.62], [14.9, 9, 9], [15.2, 9, 9], [15.2, 8.6, 8.6]], m, PALE, { capTop: false, rotation: t });
  lathe(out, 'metal', OCTAGON, [[15.2, 8.6, 8.6], [17.4, 7, 7], [19, 4.6, 4.6], [19.7, 3, 3]], m, rgb('b0ada4'), { capTop: false, rotation: t });
  lathe(out, 'metal', OCTAGON, [[19.6, 2.7, 2.7], [21, 2.7, 2.7], [21, 3.2, 3.2], [21.9, 1.6, 1.6], [22.1, 0, 0]], m, LEADDARK, { rotation: t });
  if (detail > 1) for (const k of range(8)) {
    const F = tangent(OCTAGON, 2.7 * Math.cos(t), k * 45);
    flat(out, 'glass', F, -0.8, 0.8, 19.9, 20.8, 0.05, BLACK);
    if (k % 2 === 0) pane(out, 'glass', tangent(OCTAGON, 8.6 * Math.cos(t), k * 45), arch(0, 1.7, 12, 12.4, 1.7, detail > 2 ? 5 : 3), 0.06, GLASS);
  }
  // Galleries towards Atterbury Street.
  const west = [[-37.4, -58, -24, -33], [-22, -58, -11, -41], [-37.4, -78, -24, -61], [-22, -76, -11, -61], [-36.6, -114, -24, -98], [-22, -96, -11, -79], [-22, -129, -11, -99], [-36.6, -95, -24, -81]];
  west.forEach(([x0, z0, x1, z1], i) => {
    if (detail < 2 && i % 2 && i > 4) return;
    glazed(out, x0, z0, x1, z1, 11.7, 13.9, detail, { bars: 3.2 });
  });
  // Galleries on the north: a pair of gables, a long light, small pyramids, the light behind the front wing.
  for (const [z0, z1] of [[-61, -50.6], [-73.6, -62.4]]) glazed(out, 14.5, z0, 33, z1, 11.8, 15.2, detail, { gables: true, tint: GLAZE });
  glazed(out, 35.6, -68, 41, -48, 11.6, 13.1, detail, { tint: GLAZE });
  for (const z of [-71.4, -44.4]) lathe(out, 'glass', [38.2, z], [[Y.wdeck - 0.6, 4, 4], [11.7, 4, 4], [13.7, 0.5, 0.5], [14, 0, 0]], 4, WHITE, { rotation: Math.PI / 4 });
  glazed(out, 19, -47, 33, -31, 11.6, 13.4, detail, { gables: true, tint: GLAZE });
  for (const [x0, x1] of [[-26.6, -17.4], [18, 29.6]]) glazed(out, x0, -26, x1, -17, 12.2, 13.9, detail, { gables: true, tint: GLAZE, bars: 1.6 });
}
/** A long hall roofed in glass with a flatter upper slope. */
function hall(out, x0, z0, x1, z1, y, top, detail) {
  const P = rect(x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3);
  const inner = offset(P, -4.6),
    mid = y + (top - y) * 0.72;
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'glass', [P[i][0], y, P[i][1]], [P[j][0], y, P[j][1]], [inner[j][0], mid, inner[j][1]], [inner[i][0], mid, inner[i][1]], GLAZE);
  }
  if (detail > 1) sweep(out, 'metal', P, [[-0.3, y - 0.1], [0.1, y - 0.1], [0.1, y + 0.1], [-0.2, y + 0.12]], FRAME);
  const [a, b, c, e] = [inner[0][0], inner[0][1], inner[2][0], inner[2][1]];
  hipRoof(out, 'metal', a, b, c, e, mid, top, rgb('a9b6b5'), { over: detail > 1 ? 0.15 : 0, thick: detail > 1 ? 0.12 : 0 });
  if (detail < 2) return;
  const n = Math.round((z1 - z0) / (detail > 2 ? 2.2 : 4.4));
  for (const k of range(n + 1)) for (const s of [0, 1]) {
    const f = k / n,
      zz = P[0][1] + 4.6 + (P[1][1] - P[0][1] - 9.2) * f;
    const [p, q] = s ? [P[2][0], c] : [P[0][0], a];
    face(out, 'metal', [[p, y + 0.07, zz - 0.09], [p, y + 0.07, zz + 0.09], [q, mid + 0.07, zz + 0.09], [q, mid + 0.07, zz - 0.09]], UP, FRAME);
  }
}

/** One wall of the Clore Gallery: stone bands in a square grid, ochre or red panels between. */
function grid(out, F, a, b, y0, y1, detail, colour, { pitch = 2.9 } = {}) {
  const n = Math.max(1, Math.round((b - a) / pitch)),
    m = Math.max(1, Math.round((y1 - y0) / pitch)),
    [w, h] = [(b - a) / n, (y1 - y0) / m];
  if (detail < 2) {
    for (const i of range(n)) flat(out, 'trim', F, a + i * w + (detail ? 0.18 : 0), a + (i + 1) * w - (detail ? 0.18 : 0), y0 + 0.2, y1 - 0.2, 0.13, colour(i / n, 0));
    return;
  }
  for (const i of range(n)) for (const j of range(m)) flat(out, 'trim', F, a + i * w + 0.16, a + (i + 1) * w - 0.16, y0 + j * h + 0.16, y0 + (j + 1) * h - 0.16, 0.06, colour((i + 0.5) / n, j));
}
/** The Clore Gallery round its court. */
function clore(out, detail) {
  const low = 7.7,
    top = 12.2;
  const outer = [[42.3, -49.1], [98.2, -49.1], [98.2, -4], [72.1, -4], [72.1, -28.2], [44.2, -28.2]];
  // Street and back walls in plain brick, court walls in stone.
  wallRun(out, 'stone', [outer[1], outer[0]].map((p) => p), FOOT, low, BEIGE);
  wallRun(out, 'stone', [outer[2], outer[1]], FOOT, top - 2.4, BEIGE);
  wallRun(out, 'stone', [[78.6, -4], outer[2]], FOOT, top - 2.4, BEIGE);
  wallRun(out, 'stone', [outer[3], [78.6, -4]], FOOT, low, PALE);
  wallRun(out, 'stone', [outer[4], outer[3]], FOOT, low, PALE);
  wallRun(out, 'stone', [outer[5], outer[4]], FOOT, low, PALE);
  cap(out, 'metal', [[42.3, -49.1], [72.1, -49.1], [72.1, -28.2], [42.3, -28.2]], low - 0.4, LEAD);
  // The taller part on the court.
  const U = [[73, -21.5], [73, -4], [86, -4], [86, -21.5]];
  wallRun(out, 'stone', [[72.1, -21.5], [72.1, -4], [78.6, -4]], low, top, PALE);
  wallRun(out, 'stone', [[78.6, -4], [86, -4], [86, -21.5], [72.1, -21.5]], low - 0.4, top, BEIGE);
  cap(out, 'metal', [[72.1, -21.5], [72.1, -4], [86, -4], [86, -21.5]], top - 0.3, LEAD);
  cap(out, 'metal', [[72.1, -49.1], [98.2, -49.1], [98.2, -4], [86, -4], [86, -21.5], [72.1, -21.5]], top - 2.6, rgb('b9bbb8'));
  wallRun(out, 'stone', [[72.1, -28.2], [72.1, -21.5]], low, top - 2.4, PALE);
  wallRun(out, 'stone', [[72.1, -49.1], [72.1, -28.2]], low - 0.4, top - 2.4, BEIGE);
  wallRun(out, 'stone', [outer[1], [72.1, -49.1]], low, top - 2.4, BEIGE);
  const W = wallFace([72.1, -28.2], [72.1, -4]),
    S = wallFace([72.1, -4], [78.6, -4]),
    N = wallFace([44.2, -28.2], [72.1, -28.2]);
  const tint = () => OCHRE,
    warm = (f) => (f > 0.45 ? BRICK : OCHRE);
  grid(out, N, 0.2, 27.7, 0.8, low - 0.7, detail, tint);
  grid(out, W, 8.4, 24, 0.5, low - 0.6, detail, warm);
  grid(out, W, 7, 24, low + 1.4, top - 0.4, detail, warm);
  grid(out, S, 0.2, 6.3, 0.5, low - 0.6, detail, () => BRICK);
  grid(out, S, 0.2, 6.3, low + 1.4, top - 0.4, detail, () => BRICK);
  if (detail > 0) {
    // The pointed entrance and the round light over it.
    pane(out, 'glass', W, [[1.2, 0], [1.2, 1.2], [4.2, 4.9], [7.2, 1.2], [7.2, 0]], 0.13, rgb('2b5f3b'));
    // The corner window and the strip of small lights.
    flat(out, 'glass', W, 18.4, 24.2, 0.8, 5, 0.16, GLASS);
    flat(out, 'glass', S, 0, 5, 0.8, 5, 0.16, GLASS);
  }
  const strips = [[W, 7.4, 24.2], [S, 0, 6.4]];
  for (const [F, a, b] of strips) {
    if (detail < 2) {
      if (detail) flat(out, 'glass', F, a, b, low + 0.1, low + 1, 0.13, GREEN);
      continue;
    }
    const n = Math.round((b - a) / 1.9);
    for (const k of range(n)) {
      const u = a + ((b - a) * (k + 0.5)) / n;
      stud(out, 'trim', F, u - 0.62, u + 0.62, low + 0.05, low + 1.05, 0, 0.16, GREEN, { bottom: true });
      flat(out, 'glass', F, u - 0.48, u + 0.48, low + 0.2, low + 0.9, 0.2, GLASS);
    }
  }
  if (detail > 1) {
    for (const s of [-1, 1]) {
      const p = (u, y, d) => W.P(4.2 + s * u, y, d);
      face(out, 'trim', [p(3.4, 1.1, 0.2), p(3, 1.1, 0.2), p(0, 4.8, 0.2), p(0, 5.3, 0.2)], out3(W), PALE);
    }
    for (const u of [2.7, 4.2, 5.7]) flat(out, 'trim', W, u - 0.07, u + 0.07, 0, u === 4.2 ? 4.8 : 3, 0.2, GREEN);
    for (const y of [1.2, 2.4]) flat(out, 'trim', W, y < 2 ? 1.3 : 2.3, y < 2 ? 7.1 : 6.1, y, y + 0.12, 0.21, GREEN);
    pane(out, 'glass', W, arch(4.2, 0.55, 6, 6.05, 0.55, detail > 2 ? 5 : 3), 0.06, GLASS);
    for (const [F, a, b] of [[W, 18.4, 24.4], [S, -0.2, 5]]) {
      for (const k of range(5)) stud(out, 'trim', F, a + ((b - a - 0.16) * k) / 4, a + ((b - a - 0.16) * k) / 4 + 0.16, 0.7, 5.1, 0, 0.3, GREEN, { bottom: true });
      for (const y of [0.7, 2.1, 3.5, 4.9]) stud(out, 'trim', F, a, b, y, y + 0.16, 0, 0.32, GREEN, { bottom: true });
    }
    // Copings, square windows in the wing, the red pergola before it.
    for (const [path, y] of [[[outer[5], outer[4]], low], [[[72.1, -28.2], [72.1, -21.5]], top - 2.4], [[[72.1, -21.5], [72.1, -4], [86, -4], [86, -21.5]], top]]) sweep(out, 'trim', path, [[0, y - 0.35], [0.18, y - 0.3], [0.18, y + 0.05], [-0.4, y + 0.05], [-0.4, y - 0.4]], PALE, { closed: false });
    for (const u of [4.3, 15.4]) win(out, N, u, 3.4, 1.7, 2.4, detail, { color: GREEN, glass: GLASS, bars: [2, 2], frame: 0.2, d: 0.06, sill: false });
    const z = -25.8;
    for (const k of range(9)) block(out, 'trim', 47 + k * 2.6, z - 0.12, 47.24 + k * 2.6, z + 0.12, -0.6, 2.7, RED, { top: false });
    for (const [q, y] of [[z, 2.7], [-28.1, 2.7]]) block(out, 'trim', 46.6, q - 0.15, 68.6, q + 0.15, y, y + 0.28, RED, { bottom: true });
    for (const k of range(detail > 2 ? 17 : 9)) block(out, 'trim', 47 + (k * 20.9) / (detail > 2 ? 16 : 8), -28.1, 47.2 + (k * 20.9) / (detail > 2 ? 16 : 8), z + 0.7, 2.98, 3.2, RED, { bottom: true });
  }
  // Three long vaults of rooflights, roofs over the rooms on the east.
  for (const z of [-45.2, -39, -32.8]) vault(out, 47, 71.4, z, 2, low - 0.4, 2.7, detail);
  block(out, 'metal', 43.4, -48, 46, -29.6, low - 0.4, 9.4, LEAD);
  hipRoof(out, 'metal', 86.6, -46.6, 97, -37, top - 1.6, 13.4, LEADDARK, { over: 0, thick: 0 });
  block(out, 'metal', 86.6, -46.6, 97, -37, top - 2.6, top - 1.6, LEADDARK, { top: false });
  if (detail > 0) for (const [x0, z0, x1, z1, h, tint2] of [[88, -14, 93, -8, 1.6, WHITE], [76, -45, 84, -31, 1.4, LEAD], [88, -32, 95, -26, 1.2, WHITE], [88, -23, 91, -17, 1.8, FRAME]]) block(out, 'metal', x0, z0, x1, z1, top - 2.6, top - 2.6 + h, tint2);
}
/** A rooflight vaulted along x: lead haunches, glass on the crown. */
function vault(out, x0, x1, z, half, y, h, detail) {
  const n = pick(detail, 2, 3, 5, 8);
  const at = (i) => {
    const a = (Math.PI * i) / n;
    return [z + half * Math.cos(a), y + 0.8 + (h - 0.8) * Math.sin(a)];
  };
  for (const s of [1, -1]) face(out, 'metal', [[x0, y, z + s * half], [x1, y, z + s * half], [x1, y + 0.8, z + s * half], [x0, y + 0.8, z + s * half]], [0, 0, s], LEADDARK);
  for (const i of range(n)) {
    const [p, q] = [at(i), at(i + 1)];
    face(out, 'metal', [[x0, p[1], p[0]], [x1, p[1], p[0]], [x1, q[1], q[0]], [x0, q[1], q[0]]], [0, 1, (p[0] + q[0]) / 2 - z], i % 2 ? LEAD : LEADDARK);
  }
  const end = range(n + 1).map(at);
  for (const [x, s] of [[x0, -1], [x1, 1]]) face(out, 'metal', [[x, y, z + half], ...end.map(([a, b]) => [x, b, a]), [x, y, z - half]], [s, 0, 0], LEAD);
  if (detail > 2) for (const k of range(9)) {
    const x = x0 + ((x1 - x0) * (k + 0.5)) / 9;
    for (const i of range(n)) {
      const [p, q] = [at(i), at(i + 1)];
      face(out, 'metal', [[x - 0.08, p[1] + 0.06, p[0]], [x + 0.08, p[1] + 0.06, p[0]], [x + 0.08, q[1] + 0.06, q[0]], [x - 0.08, q[1] + 0.06, q[0]]], [0, 1, (p[0] + q[0]) / 2 - z], FRAME);
    }
  }
}

function build(out, detail) {
  hull(out, detail);
  middleBay(out, detail);
  tall(out, detail);
  dome(out, detail);
  portico(out, detail);
  podium(out, detail);
  pavilion(out, -41.2, -27.2, -14.2, -1, detail);
  pavilion(out, 30.2, 44.2, -14.9, 1, detail);
  rearPavilion(out, detail);
  extension(out, detail);
  roofs(out, detail);
  clore(out, detail);
}
/** From far off: the low spread of galleries, the tall block with portico and dome, the corner pavilions, the Clore. */
function skyline(out) {
  wallRun(out, 'stone', [[-9.3, -131.5], ...HULL.slice(0, 3), [42.3, -75]], FOOT, Y.wing, STONE);
  cap(out, 'metal', HULL, Y.wing, LEAD);
  wallRun(out, 'stone', [...TALL, TALL[0]], FOOT, Y.rail, STONE);
  cap(out, 'metal', TALL, Y.rail, LEAD);
  sweep(out, 'trim', TALL, [[0, 17], [0.7, Y.cornice], [0, Y.cornice]], PALE);
  lathe(out, 'glass', DOME, [[Y.rail, 7.4, 7.4], [22.5, 6.6, 6.6], [25.6, 4.6, 4.6], [27.4, 2.4, 2.4], [30, 0, 0]], 10, GLAZE);
  const { a, b, z, back } = PORCH;
  block(out, 'trim', a, back, b, z, Y.order, Y.cornice, PALE, { bottom: true });
  for (const x of [-8.6, -6.95, -2.95, 2.95, 6.95, 8.6]) block(out, 'trim', AXIS + x - 0.6, z - 1.5, AXIS + x + 0.6, z - 0.3, Y.base, Y.order, PALE, { top: false });
  pediment(out, facade([a, z], [1, 0]), 10, 10.4, Y.cornice, 3.3, 0.2, 5, 0, { stone: PALE, color: PALE, roof: LEAD, roofSlot: 'metal' });
  block(out, 'trim', AXIS - 1.1, z - 2.2, AXIS + 1.1, z - 0.3, 20, 23.6, PALE);
  lathe(out, 'trim', [AXIS, z - 1.2], [[23.6, 0.8, 0.8], [27.6, 0.2, 0.2]], 4, SHADE);
  block(out, 'stone', -15.4, -7.2, 15.9, -0.1, FOOT, Y.base, RUSTIC, { topSlot: 'trim', topColor: FLOOR });
  stairs(out, 'trim', facade([AXIS - 8.1, 0], [1, 0]), 0, 16.2, 0, Y.base, -0.1, 14.6, 2, FLOOR);
  for (const s of [-1, 1]) block(out, 'stone', AXIS + s * 9.3 - 1.2, -0.1, AXIS + s * 9.3 + 1.2, 14.9, FOOT, 3, RUSTIC);
  for (const [x0, x1, zf] of [[-41.2, -27.2, -14.2], [30.2, 44.2, -14.9]]) {
    block(out, 'stone', x0, -28.3, x1, zf, FOOT, Y.prail, STONE);
    lathe(out, 'glass', [(x0 + x1) / 2, -21.4], [[Y.prail, 4.2, 4.2], [18.2, 0, 0]], 6, SKY);
    flat(out, 'trim', facade([x0, zf], [1, 0]), 5.4, 8.6, 5, 10.6, 0.3, SHADE);
  }
  block(out, 'stone', -40.3, -131.9, -24.6, -116, FOOT, 13.6, STONE);
  block(out, 'stone', -40.7, -95.4, -36, -80.6, FOOT, 13.4, STONE);
  block(out, 'stone', 14, -131.5, 42.3, -75, FOOT, 14, CONCRETE, { topSlot: 'glass', topColor: WHITE });
  stud(out, 'trim', wallFace([42.3, -75], [42.3, -131.5]), 0, 56.5, FOOT, 9.4, 0, 0.35, IVY);
  block(out, 'stone', -9.3, -136.4, 11.8, -124, FOOT, 14.6, CONCRETE, { topSlot: 'metal', topColor: LEADDARK });
  for (const [z0, z1] of [[-76, -39], [-123.5, -91]]) {
    block(out, 'stone', -8.6, z0, 9.1, z1, Y.wing, 14, STONE, { top: false });
    hipRoof(out, 'glass', -8.6, z0, 9.1, z1, 14, 17.2, GLAZE, { over: 0, thick: 0 });
  }
  lathe(out, 'metal', OCTAGON, [[Y.wing, 8.6, 8.6], [15.2, 8.6, 8.6], [19.6, 3, 3], [22, 1.6, 1.6]], 8, LEAD, { rotation: Math.PI / 8 });
  for (const [x0, z0, x1, z1] of [[-37, -78, -11, -33], [-37, -114, -11, -80], [14.5, -73.6, 40, -33]]) hipRoof(out, 'glass', x0, z0, x1, z1, Y.wing, 14, SKY, { over: 0, thick: 0 });
  block(out, 'stone', 42.2, -49.1, 72.1, -28.2, FOOT, 7.7, PALE, { topSlot: 'metal', topColor: LEAD });
  block(out, 'stone', 72.1, -49.1, 98.2, -4, FOOT, 9.8, BEIGE, { topSlot: 'metal', topColor: LEAD });
  block(out, 'stone', 72, -21.5, 86, -3.9, FOOT, 12.2, OCHRE, { topSlot: 'metal', topColor: LEAD });
  for (const zz of [-45.2, -39, -32.8]) block(out, 'metal', 47, zz - 1.8, 71.4, zz + 1.8, 7.7, 9.6, LEADDARK);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'metal', 'trim', 'glass'] });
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
