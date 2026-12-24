/**
 * The Petit Trianon at Versailles: Ange-Jacques Gabriel's square house of 1762-68 for Louis XV, later Marie-Antoinette's.
 * Four different fronts of five bays: four Corinthian columns to the French garden, pilasters to the court and to the
 * lawn, plain walls to the flower garden. The house stands on a drop: three stories to the court, two above a
 * terrace with double stairs to the gardens; the terrace runs on in curved arms.
 *
 * Frame (footprint.json): origin in the house, +Z to the entrance court (south), +X to the flower garden (east), -X to the
 * French garden. Y = 0 is the court, 120.5 m in the national LiDAR; the gardens lie 2.7 m higher, the terrace 4.3 m.
 * Plan: the mapped outline and the orthophoto; heights: LiDAR, details scaled from photographs. Levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};
const STONE = rgb('d5b98a'),
  TRIM = rgb('dcc499'),
  SHADE = rgb('ad9264'),
  PALE = rgb('d3ccbc'),
  WORN = rgb('bcb29d'),
  GAPS = rgb('a0967f'),
  JOINT = rgb('b3aa98'),
  PAVE = rgb('cbc3b2'),
  ZINC = rgb('9b9ea2'),
  GLASS = rgb('5a666c'),
  FRAME = rgb('e6e0cf'),
  DARK = rgb('3b3c3d');
const mix = (a, b, k) => a.map((c, i) => c * (1 - k) + b[i] * k);

const [X0, X1, Z0, Z1] = [-13.2, 10.1, -5.6, 17.7],
  [CX, CZ] = [-1.55, 6.05];
const GARDEN = 2.7,
  TERRACE = 4.3,
  CORNICE = 14.1;
const west = facade([X0, CZ], [0, 1]),
  north = facade([CX, Z0], [-1, 0]),
  south = facade([CX, Z1], [1, 0]),
  east = facade([X1, CZ], [0, -1]);

/** The entablature's line: forward over the columns and the pilasters. */
const crown = [[X0, Z0], [X0, CZ - 6], [X0 - 0.95, CZ - 6], [X0 - 0.95, CZ + 6], [X0, CZ + 6], [X0, Z1], [CX - 6.5, Z1], [CX - 6.5, Z1 + 0.5], [CX + 6.5, Z1 + 0.5], [CX + 6.5, Z1], [X1, Z1], [X1, Z0], [CX + 6.5, Z0], [CX + 6.5, Z0 - 0.5], [CX - 6.5, Z0 - 0.5], [CX - 6.5, Z0]];

/** A solid between an upper and a lower line on a wall frame, from depth d0 to d1. */
function strip(out, slot, F, top, bottom, d0, d1, color) {
  const at = (p, d) => F.P(p[0], p[1], d);
  for (let i = 0; i + 1 < top.length; i++) {
    for (const [d, k] of [[d1, 1], [d0, -1]]) face(out, slot, [at(bottom[i], d), at(bottom[i + 1], d), at(top[i + 1], d), at(top[i], d)], out3(F, k), color);
    face(out, slot, [at(top[i], d0), at(top[i + 1], d0), at(top[i + 1], d1), at(top[i], d1)], UP, color);
  }
  for (const [i, s] of [[0, -1], [top.length - 1, 1]]) face(out, slot, [at(bottom[i], d0), at(bottom[i], d1), at(top[i], d1), at(top[i], d0)], [F.along[0] * s, 0, F.along[1] * s], color);
}

/** A tall window of the main floor with its flat hood on consoles, and the small square one above. */
function bay(out, F, u, detail, { d = 0, balcony = false } = {}) {
  const w = 1.55,
    low = balcony ? 5.1 : 4.4;
  win(out, F, u, low, w, 8.9 - low, detail, { color: TRIM, glass: GLASS, bar: FRAME, bars: [1, 3], frame: 0.3, depth: 0.14, d, sill: false, shadow: FRAME });
  win(out, F, u, 10.7, 1.5, 1.45, detail, { color: TRIM, glass: GLASS, bar: FRAME, bars: [1, 1], frame: 0.24, depth: 0.12, d, shadow: FRAME });
  if (detail < 2) return;
  stud(out, 'trim', F, u - 1.45, u + 1.45, 9.75, 10.02, d, d + 0.5, mix(TRIM, WORN, 0.5), { bottom: true });
  if (balcony) stud(out, 'trim', F, u - 1.35, u + 1.35, 4.85, 5.1, d, d + 0.38, TRIM, { bottom: true });
  if (detail < 3) return;
  stud(out, 'trim', F, u - 1.25, u + 1.25, 9.56, 9.75, d, d + 0.3, TRIM, { bottom: true, top: false });
  for (const s of [-1, 1]) {
    stud(out, 'trim', F, u + s * 1.18 - 0.11, u + s * 1.18 + 0.11, 8.85, 9.56, d, d + 0.24, SHADE, { bottom: true, top: false });
    if (balcony) stud(out, 'trim', F, u + s * 1.1 - 0.13, u + s * 1.1 + 0.13, 4.4, 4.85, d, d + 0.28, SHADE, { bottom: true, top: false });
  }
}

/** Channelled masonry of the ground floor: wide low joints. */
const channels = (out, F, a, b, detail, gaps, d = 0.02, color = SHADE) => {
  if (detail < 3) return;
  for (const y of [0.95, 1.9, 2.85]) {
    let free = [[a, b]];
    for (const [u, half, top] of gaps) if (y < top) free = free.flatMap(([p, q]) => [[p, Math.min(q, u - half)], [Math.max(p, u + half), q]]).filter(([p, q]) => q - p > 0.1);
    for (const [p, q] of free) flat(out, 'stone', F, p, q, y - 0.045, y + 0.045, d, color);
  }
};

function house(out, detail) {
  const wall = detail ? STONE : mix(STONE, GLASS, 0.12);
  block(out, 'stone', X0, Z0, X1, Z1, -1.4, detail ? CORNICE : 15.2, wall, { topSlot: 'zinc', topColor: ZINC });
  // Low hipped zinc roof behind the balustrade, with its skylight.
  hipRoof(out, 'zinc', X0 + 0.7, Z0 + 0.7, X1 - 0.7, Z1 - 0.7, detail ? 14.5 : 15, detail ? 15.35 : 15.5, ZINC, { over: 0, thick: detail ? 0.5 : 0 });
  if (detail) {
    block(out, 'zinc', -5, 3.4, -0.2, 6.6, 14.9, 15.55, ZINC, { top: false });
    hipRoof(out, 'glass', -5, 3.4, -0.2, 6.6, 15.55, 15.95, mix(GLASS, ZINC, 0.6), { over: 0.1, thick: 0.1 });
  }
  if (!detail) sweep(out, 'trim', rect(X0, Z0, X1, Z1), [[0, 13.4], [0.7, 13.7], [0.7, CORNICE], [0, CORNICE]], TRIM);
  else {
    const steps = detail > 1 ? [[0, 12.6], [0.1, 12.6], [0.1, 12.95], [0.04, 12.98], [0.04, 13.4], [0.2, 13.48], [0.2, 13.62], [0.72, 13.72], [0.8, 14.06], [0, CORNICE]] : [[0, 12.7], [0.12, 12.8], [0.12, 13.45], [0.75, 13.7], [0.75, 14.05], [0, CORNICE]];
    sweep(out, 'trim', crown, steps, TRIM);
    // The soffit and frieze over the columns.
    quad4(out, 'trim', [X0, 12.6, CZ - 6], [X0 - 0.95, 12.6, CZ - 6], [X0 - 0.95, 12.6, CZ + 6], [X0, 12.6, CZ + 6], TRIM);
    if (detail > 2) for (const [i, p] of crown.entries()) {
      const F = wallFace(p, crown[(i + 1) % crown.length]);
      if (F.length > 2) brackets(out, F, 13.7, 0.14, 0.2, 0.62, 1.05, 0.42, SHADE);
    }
    parapet(out, crown, CORNICE, 1.2, detail, WORN);
  }
  // Projecting centers of the court and lawn fronts.
  for (const F of [north, south]) if (detail) stud(out, 'stone', F, -6.5, 6.5, -1.3, 12.7, 0, 0.5, STONE, { top: false });
  if (detail > 1) sweep(out, 'trim', [[X0, Z1], [CX - 6.5, Z1], [CX - 6.5, Z1 + 0.5], [CX + 6.5, Z1 + 0.5], [CX + 6.5, Z1], [X1, Z1], [X1, Z0]], [[0, 3.95], [0.12, 4], [0.12, 4.3], [0, 4.36]], TRIM, { closed: false });

  for (const u of [-8.4, -3.4, 0, 3.4, 8.4]) bay(out, west, u, detail);
  for (const F of [north, south]) for (const u of [-8.75, -4, 0, 4, 8.75]) bay(out, F, u, detail, { d: detail && Math.abs(u) < 6 ? 0.5 : 0, balcony: F === south });
  for (const u of [-8.6, -4.3, 0, 4.3, 8.6]) bay(out, east, u, detail, { balcony: true });
  if (detail) {
    for (const u of [-5.2, -1.75, 1.75, 5.2]) {
      const p = west.P(u, 0, 0.5);
      column(out, [p[0], p[2]], 0.42, TERRACE, 12.6, detail, { color: TRIM, tip: SHADE, sides: pick(detail, 4, 6, 10, 18), cap: 1.05 });
      if (detail > 2) for (const k of range(9)) {
        // Fluting: a few dark channels.
        const a = Math.PI + ((k - 4) * Math.PI) / 9,
          [r, t] = [0.422, 0.035],
          c = Math.cos(a),
          s = Math.sin(a);
        face(out, 'trim', [[4.95, r], [11.4, 0.372]].flatMap(([y, q], i) => (i ? [1, -1] : [-1, 1]).map((e) => [p[0] + c * q - s * t * e, y, p[2] + s * q + c * t * e])), [c, 0, s], SHADE);
      }
    }
    for (const F of [north, south]) for (const u of [-6, -2, 2, 6]) {
      pilaster(out, F, u, 0.4, 4.36, 12.6, 0.62, detail, { color: TRIM, tip: SHADE, deep: 0.5, cap: 1.05, base: 0.45 });
      if (detail > 2) for (const k of [-1.5, -0.5, 0.5, 1.5]) flat(out, 'trim', F, u + k * 0.18 - 0.035, u + k * 0.18 + 0.035, 5, 11.4, 0.63, SHADE);
    }
  }
  // Ground floor to the court and to the flower garden.
  const door = (F, u, d, low, paint = FRAME) => {
    win(out, F, u, low, 1.5, 3.35 - low, detail, { color: TRIM, glass: GLASS, bar: FRAME, bars: [1, 3], frame: 0.2, depth: 0.08, d, sill: false, shadow: FRAME });
    if (detail > 1 && low < 0.5) flat(out, 'glass', F, u - 0.75, u + 0.75, low, low + 0.95, d + 0.12, paint);
    if (detail > 2) stud(out, 'trim', F, u - 0.32, u + 0.32, 3.4, 3.95, d, d + 0.2, TRIM, { bottom: true, top: false });
  };
  for (const u of [-8.6, -4.3, 0, 4.3, 8.6]) door(east, u, 0, 0.12);
  for (const u of [-8.75, -4, 0, 4, 8.75]) door(south, u, detail && Math.abs(u) < 6 ? 0.5 : 0, u ? 0.95 : 0.12, DARK);
  channels(out, east, -11.65, 11.65, detail, [-8.6, -4.3, 0, 4.3, 8.6].map((u) => [u, 1, 3.6]));
  channels(out, south, -11.65, -6.5, detail, [[-8.75, 1, 3.6]]);
  channels(out, south, 6.5, 11.65, detail, [[8.75, 1, 3.6]]);
  channels(out, south, -6.5, 6.5, detail, [-4, 0, 4].map((u) => [u, 1, 3.6]), 0.52);
  if (detail > 1) stairs(out, 'trim', south, -1.4, 1.4, 0, 0.12, 0.5, 1.1, 1, PALE);
}

/** A pierced parapet: solid piers and, between them, balusters before a darker ground. */
function parapet(out, path, y, h, detail, color, { closed = true, thick = 0.4 } = {}) {
  balustrade(out, path, y, h, detail, { closed, color, dark: GAPS, thick, step: 1, every: 3.4 });
  if (detail > 2) sweep(out, 'trim', path, [[0, y + h - 0.16], [0.09, y + h - 0.14], [0.09, y + h], [0, y + h + 0.01]], color, { closed });
}

const NW = [[-27.2, -11.55], [-18, -11.7], [-16.2, -11], [-14.7, -9.8], [-13.9, -8.05]],
  SW = [[X0, Z1], [X0, 21.4], [-13.8, 23.2], [-15, 24.5], [-16.8, 25.1], [-18.7, 25.3], [-27.2, 25.3]],
  STAIR = 6,
  GAP = 2.65;
/** The terrace to the gardens: its walls and floor, the double stairs in the middle of the west and north sides, the arms. */
function terrace(out, detail) {
  const [w0, w1] = [CZ - STAIR, CZ + STAIR],
    [n0, n1] = [CX - 6.6, CX + 6.6];
  const inner = [[-17, 20.6], [-17.2, 21.6], [-18.1, 22.4], [-27.2, 22.5]],
    inner2 = [[-27.2, -8.4], [-18.5, -8.4], [-17.4, -7.9], [-17, -7]];
  extrude(out, 'stone', [[X0 + 0.2, Z1 - 0.2], ...SW, ...inner.slice().reverse(), [-17, w1], [-14.9, w1], [-14.9, w0], [-17, w0], ...inner2.slice().reverse(), ...NW, [n0, -8.05], [n0, -6.7], [n1, -6.7], [n1, -8.05], [X1, -8.05], [X1, Z0 + 0.2], [X0 + 0.2, Z0 + 0.2]], -1.4, TERRACE, PALE, { topSlot: 'stone', topColor: PAVE });
  // Double stairs: flights falling toward a landing in the middle.
  for (const [F, half, d0, d1, gap, d2] of [[facade([-17, CZ], [0, 1]), STAIR, -2.1, 0, GAP, 0.55], [facade([CX, -8.05], [-1, 0]), 6.6, -1.35, 0, 3.6, 0.9]]) {
    fbox(out, 'stone', F, -gap, gap, -1.4, 3, d0, d1, PALE);
    if (detail > 1) fbox(out, 'stone', F, -gap - 0.3, gap + 0.3, -0.4, 2.85, d1, d2, PAVE);
    const n = pick(detail, 0, 2, 5, 9);
    for (const s of [-1, 1]) {
      if (detail) for (const i of range(n)) {
        const [a, b] = [half - ((half - gap) * i) / n, half - ((half - gap) * (i + 1)) / n],
          y = TERRACE - ((TERRACE - 3) * (i + 1)) / (n + 1);
        const [p, q] = [Math.min(s * a, s * b), Math.max(s * a, s * b)];
        flat(out, 'stone', F, p, q, -1.4, y, d1, PALE);
        quad4(out, 'stone', F.P(p, y, d1), F.P(q, y, d1), F.P(q, y, d0), F.P(p, y, d0), PAVE);
        face(out, 'stone', [F.P(s * b, y - 0.75, d0), F.P(s * b, y - 0.75, d1), F.P(s * b, y, d1), F.P(s * b, y, d0)], [-F.along[0] * s, 0, -F.along[1] * s], PALE);
      }
      else strip(out, 'stone', F, s > 0 ? [[gap, 3], [half, TERRACE]] : [[-half, TERRACE], [-gap, 3]], s > 0 ? [[gap, 1], [half, 1]] : [[-half, 1], [-gap, 1]], d0, d1, PALE);
      if (detail) {
        // Sloping parapet with an end block.
        const hi = [half, TERRACE + 0.85],
          lo = [gap + 0.15, 3.9],
          pts = s > 0 ? [lo, hi] : [[-hi[0], hi[1]], [-lo[0], lo[1]]];
        strip(out, 'trim', F, pts, pts.map(([u, y]) => [u, y - 1.05]), -0.38, 0.04, PALE);
        if (detail > 1) {
          fbox(out, 'trim', F, s * (gap + 0.05) - 0.3, s * (gap + 0.05) + 0.3, 2.6, 3.75, -0.42, 0.1, PALE);
          // Its panel of balusters.
          const at = (k) => [s * (gap + 0.5 + (half - gap - 0.8) * k), 3.9 + (TERRACE + 0.85 - 3.9) * ((0.35 + (half - gap - 0.8) * k) / (half - gap - 0.15))],
            [A, B] = [at(0), at(1)];
          face(out, 'trim', [F.P(A[0], A[1] - 0.8, 0.07), F.P(B[0], B[1] - 0.8, 0.07), F.P(B[0], B[1] - 0.22, 0.07), F.P(A[0], A[1] - 0.22, 0.07)], out3(F), GAPS);
          if (detail > 2) for (const k of range(3)) {
            const [u, y] = at((k + 0.5) / 3);
            flat(out, 'trim', F, u - 0.16, u + 0.16, y - 0.84, y - 0.2, 0.1, PALE);
          }
        }
      }
    }
  }
  if (!detail) return;
  const rail = (path, thick = 0.38) => parapet(out, path, TERRACE, 0.85, detail, PALE, { closed: false, thick });
  rail([...inner2.slice(1), [-17, w0]]);
  rail([[-17, w1], ...inner.slice(0, 3)]);
  rail([[-14.9, w0], [-14.9, w1]]);
  rail([[X1, -8.05], [n1, -8.05]]);
  rail([[n0, -8.05], [-13.7, -8.05]]);
  rail([[n1, -6.7], [n0, -6.7]], 0.62);
  // Solid parapets of the arms and round the court.
  const solid = (path) => sweep(out, 'trim', path, [[0, TERRACE - 0.25], [0.08, TERRACE - 0.2], [0.08, TERRACE], [0, TERRACE + 0.05], [0, TERRACE + 0.8], [0.06, TERRACE + 0.8], [0.06, TERRACE + 0.95], [-0.44, TERRACE + 0.95], [-0.44, TERRACE]].slice(detail > 1 ? 0 : 3), PALE, { closed: false });
  solid(SW);
  solid(NW.slice().reverse());
  solid([[-18.5, -8.4], [-27.2, -8.4]].reverse().map(([x, z]) => [x, z]));
  solid([[-27.2, 22.5], [-18.1, 22.4]].reverse().map(([x, z]) => [x, z]));
  // Stairs at the far ends of the arms.
  for (const [a, b] of [[-11.55, -8.4], [22.5, 25.3]]) {
    const F = facade([-27.2, a], [0, 1]);
    stairs(out, 'stone', F, 0, b - a, GARDEN, TERRACE, 0, 3.4, pick(detail, 1, 2, 5, 9), PAVE);
    for (const [z, along] of [[a, [1, 0]], [b, [1, 0]]]) {
      const S = facade([-27.2, z], along);
      strip(out, 'trim', S, [[-3.7, GARDEN + 0.95], [0, TERRACE + 0.95]], [[-3.7, GARDEN - 1.2], [0, GARDEN - 1.2]], z === a ? -0.02 : -0.42, z === a ? 0.42 : 0.02, PALE);
    }
  }
  if (detail < 2) return;
  // Round windows and the barred ones between the flights.
  const W = facade([-17, CZ], [0, 1]),
    N = facade([CX, -8.05], [-1, 0]);
  for (const s of [-1, 1]) {
    oculus(out, W, s * 9.4, 3.55, 0.42, 0.42, detail, { color: PALE, glass: DARK, rim: 0.14, d: 0.06 });
    oculus(out, N, s * 9.4, 3.55, 0.42, 0.42, detail, { color: PALE, glass: DARK, rim: 0.14, d: 0.06 });
  }
  flat(out, 'glass', facade([-14.9, CZ], [0, 1]), -0.7, 0.7, 3.15, 4.05, 0.03, DARK);
  for (const u of [-1.9, 1.9]) flat(out, 'glass', facade([CX, -6.7], [-1, 0]), u - 0.6, u + 0.6, 3.15, 4.05, 0.03, DARK);
}

/** The curved walls that close the court and the flower garden, channelled, with round windows and small doors. */
function screens(out, detail) {
  const quarter = (cx, cz, r, a0, a1, n) => range(n + 1).map((i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
  const n = pick(detail, 3, 4, 8, 14);
  const walls = [[...quarter(16.3, 18.6, 6.2, 180, 90, n).reverse(), [10.1, 17.65]], quarter(16.3, -6.5, 6.2, 270, 180, n).reverse()];
  for (const [k, p] of walls.entries()) {
    const profile = [[0, -1.4], [0, 4.2], [0.1, 4.25], [0.1, 4.45], [0, 4.5], [0, 5.1], [0.1, 5.12], [0.1, 5.3], [-0.75, 5.3], [-0.75, -1.4]];
    sweep(out, 'stone', p, detail > 1 ? profile : [[0, -1.4], [0, 5.3], [-0.75, 5.3], [-0.75, -1.4]], PALE, { closed: false });
    // Ends: the pier.
    for (const e of [p[0], p.at(-1)].filter((q) => q[0] > 14)) block(out, 'trim', e[0] - 0.2, e[1] - 0.75, e[0] + 1.1, e[1] + 0.75, -1.4, 5.75, PALE);
    if (detail < 2) continue;
    const F0 = (t) => {
      const i = Math.min(n - 1, Math.floor(t * n));
      const F = wallFace(p[i], p[i + 1]);
      return [F, F.length / 2];
    };
    for (const t of [0.22, 0.62]) {
      const [F, u] = F0(1 - t);
      oculus(out, F, u, 3.1, 0.42, 0.42, detail, { color: PALE, glass: DARK, rim: 0.12, d: 0.08 });
      if (t < 0.5) flat(out, 'glass', F, u - 0.42, u + 0.42, 0.05, 2, 0.05, FRAME);
      if (k) continue;
      // The round windows go through to the court.
      const m = F.P(u, 0, -0.75);
      const B = facade([m[0], m[2]], [-F.along[0], -F.along[1]]);
      oculus(out, B, 0, 3.1, 0.42, 0.42, detail, { color: PALE, glass: DARK, rim: 0.12, d: 0.08 });
    }
  }
  if (detail > 1) for (const t of [0, 3]) {
    // The same round windows on the terrace wall over the court.
    const F = wallFace(SW[t], SW[t + 1]);
    oculus(out, F, F.length / 2, 2.9, 0.45, 0.45, detail, { color: PALE, glass: DARK, rim: 0.12, d: 0.08 });
    if (!t) flat(out, 'glass', F, F.length / 2 - 0.45, F.length / 2 + 0.45, 0.05, 1.95, 0.05, FRAME);
  }
  if (detail > 2) for (const p of [...walls, SW]) for (let i = 0; i + 1 < p.length; i++) for (const y of [0.95, 1.9, 2.85, 3.75]) {
    const F = wallFace(p[i], p[i + 1]);
    flat(out, 'stone', F, 0, F.length, y - 0.045, y + 0.045, 0.02, JOINT);
  }
}

function build(out, detail) {
  house(out, detail);
  terrace(out, detail);
  screens(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'zinc', 'trim', 'glass'] });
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
