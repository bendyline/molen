/**
 * Palazzo Pitti in Florence: the 205 m front of rough brown stone in three balustraded storeys (23, 23 and 13 bays
 * of giant arches), its low arcaded wings round the sloping square, Ammannati's court of banded columns behind it,
 * and the terrace of the Artichoke Fountain closing the court toward the Boboli Gardens.
 *
 * Frame (footprint.json): origin at the middle of the court, +Z runs out through the great door to the square,
 * -Z to the gardens. Y = 0 is the court and the top of the square; the fountain terrace stands a storey higher.
 * Plan: the mapped outline and its three courts. Heights: photographs scaled to the 7.5 m bay of the front.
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};
const STONE = rgb('cfb592'),
  BLOCK = rgb('c0a581'),
  LIGHT = rgb('dbc8a8'),
  FIELD = rgb('d6be9b'),
  JOINT = rgb('8a7558'),
  RAIL = rgb('b8ad97'),
  RAILDARK = rgb('776d5a');
const COURT = rgb('ccaf88'),
  BAND = rgb('ba9c76'),
  OCHRE = rgb('e8c9a0'),
  YELLOW = rgb('eed2a4'),
  TILE = rgb('a8745a'),
  RIDGE = rgb('8f5f49'),
  PAVE = rgb('b9ad98');
const GLASS = rgb('4c545a'),
  SHUTTER = rgb('84765c'),
  DEEP = rgb('453a2c'),
  FRAME = rgb('d9cbb0'),
  MARBLE = rgb('ded9cd'),
  WATER = rgb('7f9a97');

const BAY = 7.5;
const Z = { front: 49.6, back: 24.7, garden: -26 };
const X = { left: -87.5, right: 85.6, block: 48.75, l0: -100.8, r1: 101.2 };
/** Tops of the storeys' cornices on the front, and of the court's. */
const S = [12.2, 23.8, 35.6];
const Q = [11.2, 22.4, 33.4];
const TERRACE = 11;

const front = facade([0, Z.front], [1, 0]);

/** The rough stone courses as dark joints: long bed joints, and short upright ones staggered between them. */
function joints(out, F, a, b, y, Y, detail, seed = 0) {
  if (detail < 2) return;
  const h = detail > 2 ? 0.62 : 1.3,
    n = Math.round((Y - y) / h);
  for (const i of range(n)) {
    const v = y + ((Y - y) * i) / n;
    if (i) flat(out, 'stone', F, a, b, v - 0.045, v + 0.045, 0.045, JOINT);
    if (detail < 3) continue;
    const m = Math.floor((b - a) / 3.1);
    for (const k of range(m)) {
      const u = a + ((k + 0.5 + (((i * 7 + k * 5 + seed) % 11) / 11 - 0.5) * 0.8) * (b - a)) / m;
      flat(out, 'stone', F, u - 0.045, u + 0.045, v, v + (Y - y) / n, 0.05, JOINT);
    }
  }
}

/** The great radiating arch of wedge blocks over an opening. */
function voussoirs(out, F, u, spring, r, R, detail, d = 0.22) {
  if (detail < 2) return;
  const n = detail > 2 ? 13 : 5;
  const at = (rad, a) => [u - rad * Math.cos(a), spring + rad * Math.sin(a)];
  for (const i of range(n)) {
    const g = detail > 2 ? 0.07 : 0,
      a = ((i + g) * Math.PI) / n,
      b = ((i + 1 - g) * Math.PI) / n;
    const lift = d + (detail > 2 && i % 2 ? 0.05 : 0);
    const [p, q, s, t] = [at(r, a), at(R, a), at(R, b), at(r, b)];
    quad4(out, 'stone', F.P(...p, lift), F.P(...t, lift), F.P(...s, lift), F.P(...q, lift), BLOCK);
    if (detail < 3) continue;
    quad4(out, 'stone', F.P(...q, 0), F.P(...q, lift), F.P(...s, lift), F.P(...s, 0), BLOCK);
    quad4(out, 'stone', F.P(...p, 0), F.P(...p, lift), F.P(...q, lift), F.P(...q, 0), BLOCK);
    quad4(out, 'stone', F.P(...s, 0), F.P(...s, lift), F.P(...t, lift), F.P(...t, 0), BLOCK);
  }
}

/** One bay of the upper storeys: a pale arched field with a cross window and a round light under the great arch. */
function bigWindow(out, F, u, floor, detail) {
  const spring = floor + 5.1,
    half = 1.62;
  if (detail < 2) {
    flat(out, 'trim', F, u - half, u + half, floor + 1.2, spring + 1.2, 0.12, LIGHT);
    flat(out, 'glass', F, u - 0.8, u + 0.8, floor + 1.4, floor + 5, 0.24, GLASS);
    return;
  }
  const n = detail > 2 ? 6 : 3;
  const o = arch(u, half, floor, spring, half, n);
  pane(out, 'trim', F, o, 0.04, FIELD);
  voussoirs(out, F, u, spring, half, 3.62, detail);
  if (detail > 2) {
    const e = arch(u, half + 0.22, floor, spring, half + 0.22, n);
    reveal(out, 'trim', F, e, o, 0.26, 0.26, BLOCK);
    reveal(out, 'trim', F, o, o, 0.26, 0.08, BLOCK);
  }
  const [w, y0, y1] = [0.98, floor + 0.2, floor + 4.6];
  flat(out, 'glass', F, u - w, u + w, y0, y1, 0.14, GLASS);
  flat(out, 'glass', F, u - w, u + w, y0, y0 + 1.7, 0.18, SHUTTER);
  oculus(out, F, u, floor + 5.65, 0.62, 0.62, 2, { rim: 0.12, color: FRAME, glass: GLASS, d: 0.16 });
  if (detail < 3) return;
  for (const s of [-1, 1]) stud(out, 'trim', F, u + s * (w + 0.09) - 0.09, u + s * (w + 0.09) + 0.09, y0, y1, 0.08, 0.26, FRAME, { top: false });
  stud(out, 'trim', F, u - w - 0.18, u + w + 0.18, y1, y1 + 0.2, 0.08, 0.28, FRAME, { bottom: true });
  flat(out, 'trim', F, u - 0.08, u + 0.08, y0 + 1.7, y1, 0.24, FRAME);
  for (const y of [y0 + 1.7, y0 + 3.2]) flat(out, 'trim', F, u - w, u + w, y - 0.07, y + 0.07, 0.25, FRAME);
}

/** One bay of the ground storey: a gabled window under a great arch, or a barred square light between. */
function groundBay(out, F, u, k, detail) {
  if (k === 0) return door(out, F, u, detail);
  if (k % 2) {
    win(out, F, u, 6.6, 1.9, 2.7, detail, { color: BLOCK, glass: GLASS, bar: SHUTTER, frame: 0.2, bars: [2, 3], sill: false });
    return;
  }
  const spring = 6.6,
    half = 1.65;
  if (detail < 2) return flat(out, 'glass', F, u - 0.9, u + 0.9, 2.8, 6, 0.12, GLASS);
  pane(out, 'stone', F, arch(u, half, 0.6, spring, half, detail > 2 ? 6 : 3), 0.09, STONE);
  voussoirs(out, F, u, spring, half, 3.45, detail);
  win(out, F, u, 2.7, 1.45, 3.1, detail, { color: LIGHT, glass: GLASS, bar: SHUTTER, frame: 0.36, bars: [3, 5], hood: 'gable', d: 0.12, depth: 0.25 });
  if (detail > 2) {
    stud(out, 'trim', F, u - 1.3, u + 1.3, 1.2, 1.5, 0, 0.45, LIGHT, { bottom: true });
    for (const s of [-1, 1]) stud(out, 'trim', F, u + s * 1 - 0.18, u + s * 1 + 0.18, 1.5, 2.5, 0, 0.35, LIGHT);
    stud(out, 'trim', F, u - 0.35, u + 0.35, 1.6, 2.3, 0, 0.35, LIGHT, { bottom: true });
  }
}
function door(out, F, u, detail) {
  const half = 1.85,
    spring = 6.4,
    n = pick(detail, 1, 2, 3, 7);
  const o = arch(u, half, 0, spring, half, n);
  if (detail < 2) return pane(out, 'glass', F, o, 0.15, DEEP);
  pane(out, 'glass', F, o, 0.07, DEEP);
  voussoirs(out, F, u, spring, half + 0.05, 3.75, detail, 0.3);
  // The lit arch of the court seen through the passage.
  pane(out, 'glass', F, arch(u, 0.95, 0.1, 3.1, 0.95, n), 0.12, rgb('b9ad8d'));
  if (detail > 2) for (const s of [-1, 1]) for (const i of range(7)) stud(out, 'stone', F, u + s * (half + 0.55) - 0.55, u + s * (half + 0.55) + 0.55, 0.1 + i * 0.9, 0.85 + i * 0.9, 0, 0.25, BLOCK, { bottom: true });
}

/** A storey's cornice with the balustrade standing on it. */
function ledge(out, path, y, detail, { rail = true } = {}) {
  const profile = pick(detail, [[0, y - 0.7], [0.7, y], [-0.5, y]], [[0, y - 0.7], [0.75, y], [-0.5, y]], [[0, y - 0.9], [0.35, y - 0.6], [0.8, y - 0.25], [0.8, y], [-0.5, y]], [[0, y - 1], [0.2, y - 0.95], [0.2, y - 0.7], [0.45, y - 0.5], [0.8, y - 0.35], [0.85, y], [-0.5, y]]);
  sweep(out, 'trim', path, profile, BLOCK, { closed: false });
  if (rail) balustrade(out, offset(path, 0.55, false), y, 1.2, detail, { color: RAIL, dark: RAILDARK, step: 0.62, every: 6, thick: 0.35 });
}

function facadeFront(out, detail) {
  const L = X.left,
    R = X.right,
    B = X.block;
  // Walls: the two-storey length and the third storey over its middle.
  wallRun(out, 'stone', [[L, Z.front], [R, Z.front]], -2, S[1], STONE);
  wallRun(out, 'stone', [[-B, Z.back + 2], [-B, Z.front], [B, Z.front], [B, Z.back + 2], [-B, Z.back + 2]], S[1] - 0.3, S[2], STONE);
  if (detail) cap(out, 'tile', rect(-B, Z.back + 2, B, Z.front), S[2] - 0.42, RIDGE);
  const spans = [[0, S[0] - 1, L, R, 1], [S[0], S[1] - 1, L, R, 4], [S[1], S[2] - 1, -B, B, 8]];
  for (const [y, Y, a, b, seed] of spans) joints(out, front, a, b, y, Y, detail, seed);
  if (detail > 1) stud(out, 'stone', front, L, R, -2, 0.75, 0, 0.55, BLOCK);
  for (const k of range(23)) {
    const i = k - 11;
    groundBay(out, front, i * BAY, i, detail);
    bigWindow(out, front, i * BAY, S[0], detail);
    if (Math.abs(i) < 7) bigWindow(out, front, i * BAY, S[1], detail);
  }
  ledge(out, [[L, Z.front], [R, Z.front]], S[0], detail);
  ledge(out, [[L, Z.front], [R, Z.front]], S[1], detail);
  ledge(out, [[-B, Z.back + 2], [-B, Z.front], [B, Z.front], [B, Z.back + 2]], S[2], detail);
  for (const s of [-1, 1]) {
    const G = s > 0 ? wallFace([B, Z.front], [B, Z.back]) : wallFace([-B, Z.back], [-B, Z.front]);
    joints(out, G, 0, G.length, S[1] + 1.2, S[2] - 1, detail, 3);
    for (const u of [0.3, 0.7]) bigWindow(out, G, G.length * u, S[1], Math.min(detail, 2));
  }
  if (detail > 1) for (const x of [-7.5, 0, 7]) beam(out, 'trim', [x, S[2], Z.front - 1.5], [x, S[2] + 9, Z.front - 1.5], 0.16, 0.16, RAILDARK);
}

/** The corner pavilions and the low arcades that hold the square between them. */
function arms(out, detail) {
  for (const s of [-1, 1]) {
    const inner = s < 0 ? X.left : X.right,
      outer = s < 0 ? X.l0 : X.r1;
    const [a, b] = [Math.min(inner, outer), Math.max(inner, outer)];
    const zp = 59,
      top = S[1] + 1.6;
    // Pavilion.
    block(out, 'stone', a, Z.back, b, zp, -3, top, STONE, { topSlot: 'tile', topColor: TILE });
    const ringOf = rect(a, Z.back, b, zp);
    sweep(out, 'trim', ringOf, [[0, top - 0.9], [0.8, top - 0.2], [0.8, top + 0.1], [-0.6, top + 0.15]], BLOCK);
    balustrade(out, ringOf, top, 1.1, Math.min(detail, 2), { closed: true, color: RAIL, dark: RAILDARK, every: 6, step: 0.62 });
    const I = s < 0 ? wallFace([inner, zp], [inner, Z.front]) : wallFace([inner, Z.front], [inner, zp]);
    const E = facade([a, zp], [1, 0]);
    for (const [F, u] of [[I, I.length / 2], [E, (b - a) / 2]]) {
      if (detail > 1) joints(out, F, 0, F === I ? I.length : b - a, S[0], S[1] - 1, detail, 2);
      bigWindow(out, F, u, S[0], detail);
      stud(out, 'trim', F, 0, F === I ? I.length : b - a, S[0] - 0.5, S[0], 0, 0.6, BLOCK, { bottom: detail > 1 });
    }
    // Arcade: seven open arches toward the square, five at its foot closed.
    const [p, q] = [inner, inner + s * 15.5];
    const [x0, x1] = [Math.min(p, q), Math.max(p, q)];
    const zend = 97.8,
      h = 11.4;
    const A = s < 0 ? wallFace([inner, zend], [inner, zp]) : wallFace([inner, zp], [inner, zend]);
    const n = 7,
      w = A.length / n;
    wallRun(out, 'stone', s < 0 ? [[x0, zp - 2], [x0, zend], [x1, zend]] : [[x0, zend], [x1, zend], [x1, zp - 2]], -5, h, STONE);
    flat(out, 'stone', A, 0, A.length, -5, 0.05, 0, BLOCK);
    for (const i of range(n)) {
      const u = (i + 0.5) * w;
      const o = arch(u, 1.95, 1, 6.2, 1.95, pick(detail, 1, 1, 3, 7));
      if (detail < 2) {
        flat(out, 'stone', A, i * w, (i + 1) * w, 0, h, 0, STONE);
        flat(out, 'glass', A, u - 1.8, u + 1.8, 1, 7.6, 0.12, DEEP);
        continue;
      }
      pierced(out, 'stone', A, i * w, (i + 1) * w, 0, h, o, 0, STONE);
      reveal(out, 'stone', A, o, o, 0, -1.1, BLOCK);
      flat(out, 'stone', A, u - w / 2, u + w / 2, 0.9, 1, -0.6, BLOCK);
      voussoirs(out, A, u, 6.2, 1.95, 3.1, detail, 0.2);
      if (detail > 2) balustrade(out, [[A.P(u - 1.9, 0, -0.2)[0], A.P(u - 1.9, 0, 0)[2]], [A.P(u + 1.9, 0, -0.2)[0], A.P(u + 1.9, 0, 0)[2]]], 1, 0.9, 2, { color: RAIL, dark: RAILDARK });
    }
    if (detail > 1) {
      // Back wall and floor behind the arches, so one looks into a dim loggia.
      flat(out, 'stucco', A, 0, A.length, 0.9, h - 0.6, -4.2, rgb('b8935a'));
      quad4(out, 'stucco', [Math.min(inner, inner + s * 4.2), 0.98, zend], [Math.max(inner, inner + s * 4.2), 0.98, zend], [Math.max(inner, inner + s * 4.2), 0.98, zp], [Math.min(inner, inner + s * 4.2), 0.98, zp], PAVE);
    }
    cap(out, 'trim', rect(x0, zp - 2, x1, zend), h + 0.02, PAVE);
    const run = s < 0 ? [[x0, zp - 0.5], [x0, zend], [x1, zend], [x1, zp]] : [[x0, zp], [x0, zend], [x1, zend], [x1, zp - 0.5]];
    ledge(out, run, h, detail);
    if (detail > 1) for (const F of [facade([x0, zend], [1, 0])]) joints(out, F, 0, x1 - x0, 0, h - 1, detail, 6);
  }
}

/** A half column of the court with its rough bands. */
function banded(out, F, u, r, y, Y, detail, { n = 5, color = COURT, band = BAND } = {}) {
  if (detail < 2) return stud(out, 'trim', F, u - r, u + r, y, Y, 0, r * 0.8, color, { top: false });
  const angles = detail > 2 ? [0, 45, 90, 135, 180] : [0, 60, 120, 180];
  const pts = (R) => angles.map((a) => [u - R * Math.cos((a * Math.PI) / 180), R * Math.sin((a * Math.PI) / 180)]);
  const tube = (R, lo, hi, tint, caps) => {
    const p = pts(R);
    for (let i = 0; i + 1 < p.length; i++) quad4(out, 'trim', F.P(p[i][0], lo, p[i][1]), F.P(p[i + 1][0], lo, p[i + 1][1]), F.P(p[i + 1][0], hi, p[i + 1][1]), F.P(p[i][0], hi, p[i][1]), tint);
    if (!caps) return;
    face(out, 'trim', p.map(([a, d]) => F.P(a, hi, d)), UP, tint);
    if (caps > 1) face(out, 'trim', p.map(([a, d]) => F.P(a, lo, d)), DOWN, tint);
  };
  tube(r, y, Y - 0.8, color, 0);
  for (const i of range(n)) {
    const s = (Y - 1.4 - y) / n;
    tube(r + 0.16, y + s * i + 0.1, y + s * i + s * 0.62, band, detail > 2 ? 2 : 0);
  }
  tube(r + 0.22, Y - 0.85, Y, color, detail > 2 ? 2 : 0);
}

/** One storey-bay of the court: a dark arch below, shuttered windows with arched or gabled heads above. */
function courtBay(out, F, u, w, storey, k, detail) {
  const base = storey ? Q[storey - 1] : 0;
  const half = Math.min(1.75, w * 0.27);
  if (detail < 2) return flat(out, 'glass', F, u - half * 0.7, u + half * 0.7, base + 1.2, base + 6.6, 0.12, storey ? SHUTTER : DEEP);
  const n = detail > 2 ? 5 : 2,
    spring = base + (storey ? 5.9 : 5.6);
  const o = arch(u, half, base + 0.1, spring, half, n),
    e = arch(u, half + 0.5, base + 0.1, spring, half + 0.5, n);
  pane(out, storey ? 'trim' : 'glass', F, o, 0.06, storey ? LIGHT : DEEP);
  reveal(out, 'trim', F, e, o, 0.22, 0.22, BAND);
  if (detail > 2) {
    reveal(out, 'trim', F, e, e, 0, 0.22, BAND);
    reveal(out, 'trim', F, o, o, 0.22, 0.06, BAND);
    voussoirs(out, F, u, spring, half + 0.5, half + 1.3, 2, 0.14);
  }
  if (!storey) return;
  if (k % 2) win(out, F, u, base + 1, 1.5, 3.6, detail, { color: LIGHT, glass: SHUTTER, bar: DEEP, frame: 0.26, bars: [1, 0], hood: storey === 1 ? 'gable' : 'bow', d: 0.06 });
  else {
    flat(out, 'glass', F, u - half * 0.72, u + half * 0.72, base + 0.5, spring - 0.3, 0.13, SHUTTER);
    if (detail > 2) {
      flat(out, 'glass', F, u - 0.05, u + 0.05, base + 0.5, spring - 0.3, 0.18, DEEP);
      stud(out, 'trim', F, u - half, u + half, spring - 0.3, spring, 0.06, 0.24, LIGHT, { bottom: true });
      pane(out, 'glass', F, arch(u, half * 0.7, spring + 0.1, spring + 0.1, half * 0.7, 3).slice(1, -1), 0.12, GLASS);
    }
  }
}

/** One wall of the court: three orders of banded columns over its bays. */
function courtWall(out, F, widths, detail) {
  const total = widths.reduce((a, b) => a + b, 0);
  const scale = F.length / total;
  let u = 0;
  const edges = [0];
  for (const w of widths) {
    u += w * scale;
    edges.push(u);
  }
  flat(out, 'stone', F, 0, F.length, -1, Q[2], 0, COURT);
  for (const s of range(3)) {
    const [y, Y] = [s ? Q[s - 1] : 0, Q[s]];
    widths.forEach((w, k) => courtBay(out, F, (edges[k] + edges[k + 1]) / 2, w * scale, s, k, detail));
    for (const [i, e] of edges.entries()) {
      const at = Math.min(Math.max(e, 0.7), F.length - 0.7);
      if (detail || (i > 0 && i < edges.length - 1)) banded(out, F, at, 0.55, y + 0.05, Y - 1.6, detail, { n: detail > 2 ? 5 : 3 });
    }
    const last = s === 2;
    stud(out, 'trim', F, 0, F.length, Y - 1.6, Y - 0.5, 0, 0.35, COURT, { bottom: detail > 1, top: false });
    stud(out, 'trim', F, 0, F.length, Y - 0.5, Y, 0, last ? 0.6 : 1, BAND, { bottom: detail > 1 });
    if (!last && detail > 1) stud(out, 'glass', F, 0.9, F.length - 0.9, Y + 0.95, Y + 1.05, 0.85, 0.93, DEEP, { bottom: true });
    if (!last && detail > 2) for (const i of range(Math.floor(F.length / 0.7))) flat(out, 'glass', F, 0.9 + i * 0.7, 0.95 + i * 0.7, Y, Y + 0.95, 0.9, DEEP);
  }
}

const COURTBOX = { x0: -17.9, x1: 17.8, z0: -26, z1: 24.7 };
/** The court's three sides, its wings with their garden ends, and the ranges behind the front. */
function wings(out, detail) {
  const c = COURTBOX;
  courtWall(out, wallFace([c.x1, c.z1], [c.x0, c.z1]), [6.35, 6.8, 9.4, 6.8, 6.35], detail);
  courtWall(out, wallFace([c.x0, c.z1], [c.x0, c.z0]), range(7).map(() => 1), detail);
  courtWall(out, wallFace([c.x1, c.z0], [c.x1, c.z1]), range(7).map(() => 1), detail);
  if (detail) cap(out, 'trim', rect(c.x0, c.z0, c.x1, c.z1), 0.05, PAVE);
  const ends = [[-40.6, c.x0], [c.x1, 39]];
  for (const [a, b] of ends) {
    const F = facade([b, Z.garden], [-1, 0]),
      w = b - a;
    flat(out, 'stucco', F, 0, w, -1.5, Q[2], 0, OCHRE);
    const n = 5;
    for (const i of range(n + 1)) for (const [y, Y] of [[TERRACE - 1.5, Q[1] - 1.6], [Q[1], Q[2] - 1.9]]) {
      if (i === 0 || i === n) {
        const u = i ? w - 0.9 : 0.9;
        stud(out, 'trim', F, u - 0.9, u + 0.9, y, Y, 0, 0.4, COURT, { top: false });
        if (detail > 2) for (const k of range(9)) stud(out, 'trim', F, u - 1, u + 1, y + 0.2 + (k * (Y - y)) / 9, y + 0.8 + (k * (Y - y)) / 9, 0, 0.6, BAND, { bottom: true });
      } else banded(out, F, 0.9 + (i * (w - 1.8)) / n, 0.5, y, Y, detail, { n: 6 });
    }
    for (const i of range(n)) {
      const u = 0.9 + ((i + 0.5) * (w - 1.8)) / n;
      const o = { color: BAND, glass: SHUTTER, bar: DEEP, frame: 0.16, bars: [1, 0] };
      win(out, F, u, Q[1] + 0.5, 1.45, 2.9, detail, o);
      win(out, F, u, Q[1] + 6.4, 1.45, 1.8, detail, o);
      if (i % 2 === 0) win(out, F, u, TERRACE + 0.6, 1.4, 2.9, detail, o);
      if (detail > 1) for (const s of [-1, 1]) flat(out, 'trim', F, u + s * 0.9 - 0.5, u + s * 0.9 + 0.5, Q[2] - 1.9, Q[2] - 1.2, 0.2, COURT);
    }
    for (const [y, d] of [[Q[1], 1], [Q[2], 0.6]]) stud(out, 'trim', F, 0, w, y - 1.2, y, 0, d, COURT, { bottom: detail > 1 });
    if (detail > 1) stud(out, 'glass', F, 0.2, w - 0.2, Q[1] + 0.95, Q[1] + 1.05, 0.85, 0.93, DEEP, { bottom: true });
    if (detail > 2) for (const i of range(Math.floor(w / 0.7))) flat(out, 'glass', F, 0.2 + i * 0.7, 0.25 + i * 0.7, Q[1], Q[1] + 0.95, 0.9, DEEP);
    // Outer side of the wing.
    const G = a < 0 ? wallFace([a, Z.garden], [a, Z.back]) : wallFace([b, Z.back], [b, Z.garden]);
    flat(out, 'stucco', G, 0, G.length, -1.5, Q[2], 0, OCHRE);
    plain(out, G, [[TERRACE + 1.2, 2.9], [Q[1] + 0.8, 2.9], [Q[1] + 6.4, 1.7]], 5.6, detail);
    stud(out, 'trim', G, 0, G.length, Q[1] - 0.4, Q[1], 0, 0.25, COURT, { bottom: detail > 1 });
    // The wing's floor, so nobody looks up into it through the ground.
    face(out, 'stucco', [[a, -1.4, Z.garden], [b, -1.4, Z.garden], [b, -1.4, 34], [a, -1.4, 34]], DOWN, OCHRE);
  }
}
/** Rows of plain shuttered windows. */
function plain(out, F, rows, step, detail, { from = 0, to = F.length, w = 1.35 } = {}) {
  const n = Math.max(1, Math.round((to - from) / (detail < 2 ? step * 2 : step)));
  for (const k of range(n)) for (const [y, h] of rows) {
    const u = from + ((k + 0.5) * (to - from)) / n;
    if (detail > 2) win(out, F, u, y, w, h, 2, { color: COURT, glass: SHUTTER, frame: 0.18 });
    else flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.12, SHUTTER);
  }
}

/** The two-storey ranges behind the ends of the front, with their light wells. */
function ranges(out, detail) {
  const top = S[1] - 0.6;
  const parts = [
    { ring: [[-X.block, Z.front - 0.6], [-100.8, Z.front - 0.6], [-100.8, 24.4], [-56, 24.2], [-56, -8.8], [-40.6, -8.8], [-40.6, 24.6]], hole: rect(-50.2, 17.6, -40.7, 28.6) },
    { ring: [[X.block, Z.front - 0.6], [101, Z.front - 0.6], [101, 6.7], [51.6, 5], [51.6, -6.3], [39, -8.5], [39, 24.6]], hole: rect(43.6, 16.8, 53, 32.2) },
  ];
  for (const { ring: r, hole } of parts) {
    const o = outwardRing(r);
    for (const i of range(o.length)) {
      const [a, b] = [o[i], o[(i + 1) % o.length]];
      if (a[1] > 40 && b[1] > 40) continue;
      if (Math.abs(a[0]) < 50 && Math.abs(b[0]) < 50 && a[1] > 20 && b[1] > 20) continue;
      const F = wallFace(a, b);
      flat(out, 'stucco', F, 0, F.length, -2.5, top, 0, YELLOW);
      if (F.length > 9 && detail) plain(out, F, [[2.2, 2.4], [7.6, 2.4], [13.4, 2.8], [18.6, 1.9]], 5.4, detail);
      if (detail > 1) stud(out, 'trim', F, 0, F.length, top - 0.35, top, 0, 0.55, COURT, { bottom: true });
    }
    const h = outwardRing(hole).reverse();
    wallRun(out, 'stucco', [...h, h[0]], 0, top, YELLOW);
    if (detail) quad4(out, 'trim', [hole[1][0], 0.02, hole[1][1]], [hole[2][0], 0.02, hole[2][1]], [hole[3][0], 0.02, hole[3][1]], [hole[0][0], 0.02, hole[0][1]], PAVE);
  }
}

function roofs(out, detail) {
  const o = { over: detail ? 1.1 : 0, thick: detail ? 0.3 : 0 };
  const e = Q[2] + 0.35;
  const c = COURTBOX;
  // The front block's roof lies behind its balustrade; the wings' run back from it over deep eaves.
  hipRoof(out, 'tile', -X.block + 1.5, Z.back, X.block - 1.5, Z.front - 2, S[2] - 0.4, S[2] + 2.4, TILE, { over: 0.2, thick: 0.6 });
  hipRoof(out, 'tile', -40.6, c.z0, c.x0, 34, e, e + 3.6, TILE, o);
  hipRoof(out, 'tile', c.x1, c.z0, 39, 34, e, e + 3.6, TILE, o);
  if (detail) face(out, 'tile', [[c.x0 - 1, e, c.z1 - 1.1], [c.x1 + 1, e, c.z1 - 1.1], [c.x1 + 1, S[2] + 0.4, c.z1 + 3], [c.x0 - 1, S[2] + 0.4, c.z1 + 3]], UP, TILE);
  if (detail > 1) face(out, 'tile', [[c.x0 - 1, e - 0.3, c.z1 - 1.1], [c.x1 + 1, e - 0.3, c.z1 - 1.1], [c.x1 + 1, e, c.z1 - 1.1], [c.x0 - 1, e, c.z1 - 1.1]], [0, 0, -1], RIDGE);
  const y = S[1] - 0.6;
  // Low ranges: single slopes and hips round the light wells.
  const low = [[-100.8, 24.4, -50.2, 49.2], [53.2, 24.4, 101, 49.2], [54, 6.4, 101, 27], [-56, -8.8, -40.4, 17.6], [38.8, -8, 51.6, 16.8]];
  for (const [i, r] of low.entries()) hipRoof(out, 'tile', ...r, y + (i > 1 ? 0.02 * i : 0), y + 2.2 + i * 0.05, TILE, { over: 0.3, thick: detail ? 0.3 : 0 });
  // Between those roofs: beside the two light wells and along the slanting garden wall.
  block(out, 'tile', -56.2, 17.2, -50.05, 24.8, y - 0.2, y + 0.45, TILE, { bottom: true });
  block(out, 'tile', 51.45, 4.8, 54.6, 17.1, y - 0.2, y + 0.45, TILE, { bottom: true });
  block(out, 'tile', 52.85, 16.9, 54.6, 25, y - 0.15, y + 0.4, TILE, { bottom: true });
  cap(out, 'tile', [[54, 4.8], [54, 7.4], [100.9, 7.4], [100.9, 6.45]], y + 0.1, TILE);
  if (detail) {
    cap(out, 'tile', rect(-50.3, 28.5, -40, 49), y + 0.5, TILE);
    cap(out, 'tile', rect(39, 32, 54, 49), y + 0.5, TILE);
  }
  if (detail < 2) return;
  // Chimneys and dormers on the wings.
  for (const s of [-1, 1]) for (const k of range(6)) {
    const x = s * (s < 0 ? 25.5 : 24.5),
      z = -20 + k * 8.5;
    block(out, 'stucco', x - 0.8, z - 0.7, x + 0.8, z + 0.7, e + 0.8, e + 4.2 + (k % 2) * 0.7, LIGHT, { top: false });
    block(out, 'tile', x - 1, z - 0.9, x + 1, z + 0.9, e + 4.2 + (k % 2) * 0.7, e + 4.45 + (k % 2) * 0.7, TILE, { bottom: true });
    if (k % 2) flat(out, 'glass', s < 0 ? facade([x + 0.8, z], [0, -1]) : facade([x - 0.8, z], [0, 1]), -0.5, 0.5, e + 3, e + 4.4, 0.06, GLASS);
  }
  for (const x of [-36, -12, 14, 37]) block(out, 'stucco', x - 0.6, 33, x + 0.6, 34.2, S[2], S[2] + 4, LIGHT);
}

/** The terrace over the grotto, with its balustrade and the Artichoke Fountain. */
function terrace(out, detail) {
  const [x0, x1, z0, z1] = [-17.9, 15.9, -41, -25.2];
  const y = TERRACE;
  block(out, 'stucco', x0, z0, x1, z1, -1.5, y, YELLOW, { topSlot: 'trim', topColor: PAVE });
  quad4(out, 'stucco', [x1, 0, z1 - 0.8], [17.9, 0, z1 - 0.8], [17.9, y, z1 - 0.8], [x1, y, z1 - 0.8], YELLOW);
  if (detail) {
    const F = facade([0, z1], [1, 0]);
    for (const [u, h] of [[-11, 1.6], [0, 2.3], [11, 1.6]]) {
      const o = arch(u, h, 0.05, 5.6, h, pick(detail, 1, 1, 3, 6));
      if (detail < 2) { flat(out, 'glass', F, u - h, u + h, 0, 7.4, 0.12, DEEP); continue; }
      pane(out, 'glass', F, o, 0.06, DEEP);
      const e = arch(u, h + 0.5, 0.05, 5.6, h + 0.5, detail > 2 ? 6 : 3);
      reveal(out, 'trim', F, e, o, 0.2, 0.2, BAND);
      if (detail > 2) reveal(out, 'trim', F, e, e, 0, 0.2, BAND);
    }
    if (detail > 1) for (const u of [-16.5, -6.5, 6.5, 15]) banded(out, F, u, 0.5, 0.05, 9.6, detail, { n: 5 });
    stud(out, 'trim', F, x0, x1, y - 1.2, y, 0, 0.5, COURT, { bottom: detail > 1 });
    balustrade(out, [[x1 - 0.2, z1], [x1 - 0.2, z0], [x0 + 0.2, z0], [x0 + 0.2, z1]], y, 1.1, detail, { color: LIGHT, dark: JOINT, step: 0.55, every: 7 });
    const c = [-0.6, -33.2];
    const n = 8,
      r = { rotation: Math.PI / 8 };
    lathe(out, 'trim', c, [[y, 6.6, 5.4], [y + 0.25, 6.6, 5.4], [y + 0.26, 5.9, 4.8], [y + 0.5, 5.9, 4.8]], n, RAIL, r);
    lathe(out, 'trim', c, [[y + 0.5, 5, 4], [y + 1.75, 5, 4], [y + 1.8, 5.2, 4.2], [y + 2, 5.2, 4.2]], n, LIGHT, { ...r, capTop: false });
    lathe(out, 'trim', c, [[y + 2, 5.2, 4.2], [y + 2, 4.7, 3.7], [y + 1.7, 4.7, 3.7]], n, LIGHT, { ...r, capTop: false });
    cap(out, 'glass', range(n).map((i) => { const a = Math.PI / 8 - (i * Math.PI) / 4; return [c[0] + 4.7 * Math.cos(a), c[1] + 3.7 * Math.sin(a)]; }), y + 1.72, WATER);
    lathe(out, 'trim', c, [[y + 1.6, 0.9, 0.9], [y + 2.6, 0.75, 0.75], [y + 3.6, 0.45, 0.45], [y + 4.1, 0.5, 0.5], [y + 4.3, 2, 2], [y + 4.45, 2, 2], [y + 4.46, 0.35, 0.35], [y + 5.9, 0.3, 0.3], [y + 6, 1.05, 1.05], [y + 6.15, 1.05, 1.05], [y + 6.2, 0.3, 0.3], [y + 7, 0, 0]], pick(detail, 5, 6, 10, 18), MARBLE);
    if (detail > 1) for (const k of range(8)) {
      const a = ((k + 0.5) * Math.PI) / 4;
      figure(out, [c[0] + 4.85 * Math.cos(a), y + 2, c[1] + 3.85 * Math.sin(a)], 1.25, detail, { color: MARBLE });
    }
    if (detail > 1) for (const k of range(4)) {
      const a = (k * Math.PI) / 2 + 0.4;
      figure(out, [c[0] + 0.95 * Math.cos(a), y + 1.75, c[1] + 0.95 * Math.sin(a)], 1.9, detail, { color: MARBLE });
    }
  }
}

function skyline(out) {
  const B = X.block;
  facadeFar(out);
  for (const s of [-1, 1]) {
    const inner = s < 0 ? X.left : X.right,
      outer = s < 0 ? X.l0 : X.r1;
    block(out, 'stone', Math.min(inner, outer), Z.back, Math.max(inner, outer), 59, -3, S[1] + 2.4, STONE, { topSlot: 'tile', topColor: TILE });
    block(out, 'stone', Math.min(inner, inner + s * 15.5), 58, Math.max(inner, inner + s * 15.5), 97.8, -5, 12.4, STONE);
    const A = s < 0 ? wallFace([inner, 97.8], [inner, 59]) : wallFace([inner, 59], [inner, 97.8]);
    for (const i of range(7)) flat(out, 'glass', A, (i + 0.5) * A.length / 7 - 1.8, (i + 0.5) * A.length / 7 + 1.8, 1, 7.8, 0.15, DEEP);
  }
  const c = COURTBOX;
  for (const [a, b] of [[-40.6, c.x0], [c.x1, 39]]) {
    block(out, 'stone', a, c.z0, b, 30, -1.5, Q[2] + 0.35, COURT, { top: false });
    const F = facade([b, c.z0], [-1, 0]);
    for (const y of [12.5, 23]) for (const i of range(5)) flat(out, 'glass', F, 2 + i * 4, 3.7 + i * 4, y, y + 6.5, 0.15, SHUTTER);
  }
  flat(out, 'stone', wallFace([c.x1, c.z1], [c.x0, c.z1]), 0, 35.7, -1, S[2], 0, COURT);
  for (const s of range(3)) for (const [F, n] of [[wallFace([c.x1, c.z1], [c.x0, c.z1]), 5], [wallFace([c.x0, c.z1], [c.x0, c.z0]), 7], [wallFace([c.x1, c.z0], [c.x1, c.z1]), 7]]) {
    const w = F.length / n;
    for (const i of range(n)) flat(out, 'glass', F, (i + 0.5) * w - 1.1, (i + 0.5) * w + 1.1, (s ? Q[s - 1] : 0) + 1, (s ? Q[s - 1] : 0) + 7, 0.15, s ? SHUTTER : DEEP);
  }
  ranges(out, 0);
  roofs(out, 0);
  terrace(out, 0);
}
function facadeFar(out) {
  const B = X.block;
  block(out, 'stone', X.left, Z.back + 8, X.right, Z.front, -2, S[1] + 1, STONE, { topSlot: 'tile', topColor: TILE });
  block(out, 'stone', -B, Z.back, B, Z.front, S[1], S[2] + 1, STONE, { bottom: true, topSlot: 'tile', topColor: TILE });
  for (const [y, w] of [[S[0], X.left], [S[1], X.left]]) flat(out, 'trim', front, w, X.right, y - 0.8, y + 0.8, 0.3, RAIL);
  flat(out, 'trim', front, -B, B, S[2] - 0.4, S[2] + 1, 0.3, RAIL);
  for (const k of range(23)) {
    const x = (k - 11) * BAY;
    flat(out, 'trim', front, x - 1.7, x + 1.7, S[0] + 1.2, S[0] + 6.6, 0.15, GLASS);
    if (Math.abs(k - 11) < 7) flat(out, 'trim', front, x - 1.7, x + 1.7, S[1] + 1.2, S[1] + 6.6, 0.15, GLASS);
    if (k % 2) flat(out, 'glass', front, x - 1.4, x + 1.4, k === 11 ? 0 : 2.5, 7.8, 0.15, k === 11 ? DEEP : GLASS);
  }
}

function build(out, detail) {
  facadeFront(out, detail);
  arms(out, detail);
  wings(out, detail);
  ranges(out, detail);
  roofs(out, detail);
  terrace(out, detail);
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
