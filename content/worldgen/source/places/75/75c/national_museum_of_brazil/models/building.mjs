/**
 * National Museum of Brazil in the Paco de Sao Cristovao, Rio de Janeiro: the imperial palace in the Quinta da Boa Vista, burned out on
 * 2 September 2018 and being restored in stages. The entrance block stands as finished in 2022: cream and yellow plaster over a granite
 * foot, two projecting wings, the middle under a pediment, iron balconies on two floors, a balustrade with statues. The tiled roofs and
 * the ranges round the two courts behind follow drone photographs taken in January 2018, before the fire, which the rebuilding repeats.
 *
 * Frame (footprint.json, heading 101.7 degrees): +Z the entrance front and its garden (east), +X north. Y = 0 is the forecourt.
 * Plan from OpenStreetMap, made symmetrical; heights from a camera fitted to an aerial photograph.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const YELLOW = rgb('e3cd84'),
  CREAM = rgb('eadfb0'),
  SHADE = rgb('cdb878'),
  PALE = rgb('d9c6a2'),
  GRANITE = rgb('9b9892'),
  DARKER = rgb('83817c'),
  PAVE = rgb('b3afa6');
const GLASS = rgb('3a4450'),
  WHITE = rgb('eeeeea'),
  SHUTTER = rgb('dcdedb'),
  DOOR = rgb('24342f'),
  IRON = rgb('2b2d2f'),
  DEEP = rgb('4a4234');
const TILE = rgb('b2664b'),
  RIDGE = rgb('c07a5e'),
  GUTTER = rgb('9d8f7d'),
  GREEN = rgb('5e7a43'),
  PINK = rgb('e0b8a4'),
  URN = rgb('c8674f'),
  MARBLE = rgb('e9e7e0');

/** First balcony, second balcony, cornice, top of the balustrade; eaves of the ranges behind. */
const B1 = 4.6,
  F1 = 10.5,
  B2 = 12,
  F2 = 16.9,
  C = 18.2,
  T = 19.7,
  R = 19.3;
/** Wings, middle and fronts of the entrance block; its flanks behind the wings. */
const [WI, WO] = [22.5, 37],
  MID = 7.85;
const [ZW, ZF, ZM, ZR, ZB] = [18.7, 9.4, 11.8, -1.5, -24.5];
const [XL, XR] = [-23.7, 26.3];
const FRONT = [[-WO, ZR], [-WO, ZW], [-WI, ZW], [-WI, ZF], [-MID, ZF], [-MID, ZM], [MID, ZM], [MID, ZF], [WI, ZF], [WI, ZW], [WO, ZW], [WO, ZR]];
const BLOCK = [[XL, ZB], [XL, ZR], ...FRONT, [XR, ZR], [XR, ZB]];
const REAR = [[-31.8, ZB], [34, ZB], [34, -55], [22.4, -55], [22.4, -86.8], [-22.6, -86.8], [-22.6, -55.4], [-31.8, -55.4]];
const COURT = [-7.6, -22.5, 6.8, -4],
  GARDEN = [-13.5, -54, 15.7, -34];

// ------------------------------------------------------------------------------------------- openings

/** White joinery over dark glass: a pair of tall leaves with a transom. */
function joinery(out, F, u, low, width, height, detail, d, round = false) {
  if (detail < 2) return;
  const half = width / 2,
    t = detail > 2 ? 0.09 : 0.13,
    top = low + height - (round ? half : 0);
  flat(out, 'glass', F, u - t, u + t, low, low + height * (round ? 0.8 : 1), d, WHITE);
  flat(out, 'glass', F, u - half, u + half, low, low + height * 0.2, d + 0.01, WHITE);
  flat(out, 'glass', F, u - half, u + half, top - (round ? 0.05 : height * 0.2), top - (round ? -0.1 : height * 0.2 - t * 1.4), d + 0.01, WHITE);
  if (detail > 2) for (const s of [-1, 1]) flat(out, 'glass', F, u + s * (half - t) - t, u + s * (half - t) + t, low, top, d + 0.005, WHITE);
}
function light(out, F, u, low, width, height, detail, o = {}) {
  const { glass = GLASS, joined = true, head = 'flat', hood = 'none' } = o;
  if (detail < 2) return flat(out, 'glass', F, u - width / 2, u + width / 2, low, low + height, 0.12, glass);
  win(out, F, u, low, width, height, detail, { head, hood: 'none', frame: 0.26, color: GRANITE, glass, bars: [0, 0], slot: 'granite', sill: false, depth: 0.14, shadow: DARKER });
  if (joined) joinery(out, F, u, low, width, height, detail, 0.08, head === 'round');
  const w = width / 2 + 0.62,
    top = low + height + 0.42;
  if (hood === 'none') return;
  stud(out, 'trim', F, u - w, u + w, top, top + 0.2, 0, 0.42, CREAM, { bottom: detail > 2 });
  if (detail > 2) for (const s of [-1, 1]) stud(out, 'trim', F, u + s * (w - 0.18) - 0.14, u + s * (w - 0.18) + 0.14, top - 0.55, top, 0, 0.26, CREAM, { bottom: true, top: false });
  if (hood === 'slab') return;
  const line = hood === 'gable' ? [[u - w, top + 0.2], [u, top + 0.72], [u + w, top + 0.2]] : [[u - w, top + 0.2], [u - w * 0.6, top + 0.55], [u, top + 0.72], [u + w * 0.6, top + 0.55], [u + w, top + 0.2]];
  pane(out, 'trim', F, line, 0.3, CREAM);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad4(out, 'trim', F.P(...a, 0.42), F.P(...b, 0.42), F.P(...b, 0), F.P(...a, 0), CREAM);
    if (detail > 2) quad4(out, 'trim', F.P(a[0], a[1] - 0.14, 0.42), F.P(b[0], b[1] - 0.14, 0.42), F.P(...b, 0.42), F.P(...a, 0.42), CREAM);
  }
}
/** The blind arch over a window of the main floor. */
function lunette(out, F, u, detail) {
  if (detail < 2) return;
  const n = detail > 2 ? 5 : 3,
    y = 8.85;
  const inner = arch(u, 1.12, y, y + 0.06, 1.12, n),
    outer = arch(u, 1.42, y, y + 0.06, 1.42, n);
  reveal(out, 'trim', F, outer, inner, 0.16, 0.16, CREAM);
  pane(out, 'stone', F, inner, 0.05, SHADE);
  if (detail < 3) return;
  reveal(out, 'trim', F, outer, outer, 0, 0.16, CREAM);
  stud(out, 'trim', F, u - 1.5, u + 1.5, y - 0.22, y, 0, 0.24, CREAM, { bottom: true });
  pane(out, 'trim', F, ring(u, y + 0.55, 0.3, 0.32, 6), 0.12, CREAM);
}

// ------------------------------------------------------------------------------------------- balconies

/** An iron railing along a run of plan points. */
function rail(out, path, y, detail, h = 1.05) {
  for (let i = 0; i + 1 < path.length; i++) {
    const F = wallFace(path[i], path[i + 1]),
      L = F.length;
    if (L < 0.2) continue;
    if (detail < 2) {
      flat(out, 'glass', F, 0, L, y + 0.75, y + h, 0, IRON);
      continue;
    }
    stud(out, 'glass', F, 0, L, y + h - 0.1, y + h, -0.06, 0.03, IRON, { bottom: true });
    flat(out, 'glass', F, 0, L, y + 0.08, y + (detail > 2 ? 0.16 : 0.2), 0, IRON);
    const step = detail > 2 ? 0.3 : 0.6,
      w = detail > 2 ? 0.035 : 0.06,
      n = Math.max(1, Math.round(L / step));
    for (const k of range(n)) flat(out, 'glass', F, ((k + 0.5) * L) / n - w, ((k + 0.5) * L) / n + w, y + 0.08, y + h - 0.05, 0, IRON);
    if (detail > 2 && L > 1.2) flat(out, 'glass', F, 0, L, y + 0.7, y + 0.75, 0.005, IRON);
  }
}
const plan = (F, u, d) => {
  const p = F.P(u, 0, d);
  return [p[0], p[2]];
};
/** One window's balcony. */
function balcony(out, F, u, half, y, detail, deep = 0.75) {
  if (detail < 1) return;
  stud(out, 'granite', F, u - half, u + half, y - 0.2, y, 0, deep, GRANITE, { bottom: true });
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, y + 0.7, y + 1, deep, IRON);
  const e = deep - 0.06;
  rail(out, [plan(F, u - half + 0.05, 0), plan(F, u - half + 0.05, e), plan(F, u + half - 0.05, e), plan(F, u + half - 0.05, 0)], y, detail);
}
/** A balcony running along a whole stretch of the front. */
function gallery(out, path, y, detail, deep = 0.95) {
  sweep(out, 'trim', path, [[0, y - 0.24], [deep, y - 0.24], [deep, y], [0, y]], CREAM, { closed: false });
  rail(out, offset(path, deep - 0.08, false), y, detail);
}

// ------------------------------------------------------------------------------------------------ walls

/**
 * One stretch of the front: `bays` along it, `piers` between them. `doors` lists the bays with a door, `own` gives each window of the
 * main floor its own balcony.
 */
function stretch(out, F, bays, piers, detail, { doors = [], own = false, hood = 'gable', low = CREAM } = {}) {
  if (detail < 1) return;
  bays.forEach((u, i) => {
    if (doors.includes(i)) {
      light(out, F, u, 0.55, 1.55, 3.35, detail, { glass: DOOR, joined: false });
      if (detail > 2) for (const s of [-1, 1]) for (const [y, Y] of [[0.8, 1.7], [1.95, 3.6]]) flat(out, 'glass', F, u + s * 0.38 - 0.24, u + s * 0.38 + 0.24, y, Y, 0.1, IRON);
    } else light(out, F, u, 1.95, 1.2, 1.95, detail, { glass: SHUTTER, joined: false });
    light(out, F, u, B1 + 0.1, 1.4, 3.4, detail);
    lunette(out, F, u, detail);
    if (own) balcony(out, F, u, 1.25, B1, detail);
    light(out, F, u, B2 + 0.08, 1.3, 2.75, detail, { hood });
  });
  if (detail < 2) return;
  for (const u of piers) {
    stud(out, low === GRANITE ? 'granite' : 'trim', F, u - 0.55, u + 0.55, 1.5, B1 - 0.25, 0, 0.16, low, { top: false });
    pilaster(out, F, u, 0.42, B1, F1, 0.2, detail, { color: CREAM, cap: 0.55, base: 0.35 });
    pilaster(out, F, u, 0.38, B2, F2, 0.2, detail, { color: CREAM, cap: 0.55, base: 0.35 });
  }
}
/** The middle: three doors in granite, three tall arched windows, three windows under bowed hoods, paired pilasters. */
function middle(out, detail) {
  const F = facade([-MID, ZM], [1, 0]);
  const bays = [3.2, 7.85, 12.5];
  if (detail < 1) return;
  for (const u of bays) {
    if (detail < 2) flat(out, 'glass', F, u - 1.05, u + 1.05, 0.3, 4, 0.35, DOOR);
    else {
      pane(out, 'glass', F, [[u - 1.05, 0.25], [u - 1.05, 4], [u + 1.05, 4], [u + 1.05, 0.25]], 0.06, IRON);
      for (const s of [-1, 1]) flat(out, 'glass', F, u + s * 0.86 - 0.19, u + s * 0.86 + 0.19, 0.25, 4, 0.12, DOOR);
    }
    light(out, F, u, B1 + 0.1, 1.75, 4.9, detail, { head: 'round' });
    balcony(out, F, u, 1.6, B1, detail, 0.9);
    light(out, F, u, B2 + 0.08, 1.45, 2.9, detail, { hood: 'bow' });
    if (detail > 1) balcony(out, F, u, 1.25, B2, detail, 0.95);
  }
  // Granite round the doors, in courses up close.
  const L = MID * 2;
  const solid = [[0, 2.15], [4.25, 6.8], [8.9, 11.45], [13.55, L]];
  for (const [a, b] of solid) stud(out, 'granite', F, a, b, 0, B1 - 0.2, 0, 0.4, GRANITE, { top: false });
  stud(out, 'granite', F, 0, L, 4, B1 - 0.2, 0, 0.4, GRANITE, { bottom: true });
  for (const s of [-1, 1]) {
    const G = s < 0 ? facade([-MID, ZF], [0, 1]) : facade([MID, ZM], [0, -1]);
    stud(out, 'granite', G, -0.3, ZM - ZF + 0.3, 0, B1 - 0.2, 0, 0.2, GRANITE, { top: false });
  }
  if (detail > 2) for (const [a, b] of solid) for (const k of range(7)) flat(out, 'granite', F, a, b, 0.9 + k * 0.48, 0.95 + k * 0.48, 0.42, DARKER);
  if (detail < 2) return;
  for (const u of [0.55, 1.6, 5.5, 10.2, L - 1.6, L - 0.55]) {
    pilaster(out, F, u, 0.38, B1, F1, 0.24, detail, { color: CREAM, cap: 0.6, base: 0.4 });
    pilaster(out, F, u, 0.34, B2, F2, 0.24, detail, { color: CREAM, cap: 0.6, base: 0.4 });
  }
}
/** Plain windows in three floors along a side or rear wall. */
function plain(out, F, n, floors, detail, glass = GLASS) {
  if (detail < 1) return;
  for (const k of range(n)) {
    const u = ((k + 0.5) * F.length) / n;
    for (const [low, h] of floors) {
      if (detail < 2) flat(out, 'glass', F, u - 0.6, u + 0.6, low, low + h, 0.12, glass);
      else {
        win(out, F, u, low, 1.2, h, Math.min(detail, 2), { frame: 0.24, color: GRANITE, glass, bars: [0, 0], slot: 'granite', sill: false, depth: 0.12, shadow: DARKER });
        if (detail > 2) joinery(out, F, u, low, 1.2, h, 2, 0.08);
      }
    }
  }
}
const FLOORS = [[2, 1.9], [6, 2.7], [12.6, 2.6]];

function walls(out, detail) {
  const [cx0, cz0, cx1, cz1] = COURT,
    [gx0, gz0, gx1, gz1] = GARDEN;
  extrude(out, 'stone', outwardRing(BLOCK), -1.6, C - 0.3, YELLOW, { holes: [rect(cx0, cz0, cx1, cz1)], top: true, topSlot: 'trim', topColor: GUTTER });
  extrude(out, 'stone', outwardRing(REAR), -1.6, R, PALE, { holes: [rect(gx0, gz0, gx1, gz1)], top: true, topSlot: 'trim', topColor: GUTTER });
  for (const [x0, z0, x1, z1, y, color] of [[...COURT, 0.4, PAVE], [...GARDEN, 0.5, GREEN]]) quad4(out, 'granite', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  if (detail < 1) return;
  const run = { closed: false };
  // Foot, frieze and cornice round the entrance block.
  sweep(out, 'granite', BLOCK, detail > 1 ? [[0.3, -1.6], [0.3, 0.75], [0.14, 0.9], [0.14, 1.45], [0, 1.5]] : [[0.25, -1.6], [0.25, 1.3], [0, 1.3]], GRANITE, run);
  sweep(out, 'trim', FRONT, detail > 1 ? [[0, F1], [0.28, F1], [0.28, F1 + 0.3], [0.16, F1 + 0.35, SHADE], [0.16, B2 - 0.3, SHADE], [0.5, B2 - 0.24]] : [[0, F1], [0.3, F1], [0.3, B2 - 0.24]], CREAM, run);
  sweep(out, 'trim', BLOCK, detail > 1 ? [[0, F2], [0.24, F2], [0.24, F2 + 0.4], [0.45, F2 + 0.55], [0.45, C - 0.55], [0.85, C - 0.3], [0.85, C], [-0.6, C]] : [[0, F2], [0.8, C - 0.3], [0.8, C], [-0.6, C]], CREAM, run);
  sweep(out, 'trim', outwardRing(REAR), [[0, R - 0.5], [0.45, R - 0.2], [0.45, R + 0.1], [-0.4, R + 0.1]], PALE);

  const second = [[-WO, ZR], [-WO, ZW], [-WI, ZW], [-WI, ZF], [-MID, ZF]];
  const flip = (path) => path.map(([x, z]) => [-x, z]).reverse();
  for (const path of [second, flip(second)]) gallery(out, path, B2, detail);
  const first = [[-WO, ZR], [-WO, ZW], [-WI, ZW]];
  for (const path of [first, flip(first)]) gallery(out, path, B1, detail);
  if (detail > 2) {
    // Medallions of the frieze.
    for (let i = 0; i + 1 < FRONT.length; i++) {
      const F = wallFace(FRONT[i], FRONT[i + 1]);
      if (F.length < 4) continue;
      const n = Math.round(F.length / 1.15);
      for (const k of range(n)) pane(out, 'trim', F, ring(((k + 0.5) * F.length) / n, (F1 + B2) / 2 + 0.05, 0.3, 0.3, 6), 0.24, CREAM);
      for (const y of [C - 0.75]) for (const j of range(Math.round(F.length / 0.55))) stud(out, 'trim', F, j * 0.55 + 0.15, j * 0.55 + 0.4, y, y + 0.22, 0.4, 0.62, CREAM, { bottom: true, top: false });
    }
  }
  // Wings.
  const W = WO - WI;
  for (const x of [-WO, WI]) stretch(out, facade([x, ZW], [1, 0]), [2.75, W / 2, W - 2.75], [0.6, 5, W - 5, W - 0.6], detail, { doors: [1] });
  const D = ZW - ZF;
  stretch(out, facade([-WI, ZW], [0, -1]), [2.7, 6.6], [0.6, 4.65, D - 0.6], detail, { own: true, low: GRANITE });
  stretch(out, facade([WI, ZF], [0, 1]), [D - 6.6, D - 2.7], [0.6, D - 4.65, D - 0.6], detail, { own: true, low: GRANITE });
  const S = ZW - ZR;
  const long = [2.7, 7.6, 12.6, S - 2.7],
    marks = [0.6, 5.15, 10.1, 15.05, S - 0.6];
  stretch(out, facade([-WO, ZR], [0, 1]), long, marks, detail);
  stretch(out, facade([WO, ZW], [0, -1]), long, marks, detail);
  // The recessed fronts and the middle.
  const Q = WI - MID;
  for (const x of [-WI, MID]) stretch(out, facade([x, ZF], [1, 0]), [2.6, Q / 2, Q - 2.6], [0.45, 4.95, Q - 4.95, Q - 0.45], detail, { doors: [1], own: true, hood: 'slab', low: GRANITE });
  middle(out, detail);
  // Backs of the wings, flanks, the ranges behind and the two courts.
  plain(out, wallFace([-23.7, ZR], [-WO, ZR]), 2, FLOORS, detail);
  plain(out, wallFace([WO, ZR], [XR, ZR]), 2, FLOORS, detail);
  plain(out, wallFace([XL, ZB], [XL, ZR]), 5, FLOORS, detail);
  plain(out, wallFace([XR, ZR], [XR, ZB]), 5, FLOORS, detail);
  const back = outwardRing(REAR);
  back.forEach((p, i) => {
    const F = wallFace(p, back[(i + 1) % back.length]);
    if (F.length > 6 && F.length < 60) plain(out, F, Math.round(F.length / 4.6), [[2.4, 2.4], [8.2, 3], [13.8, 2.8]], detail);
  });
  for (const [[x0, z0, x1, z1], floors] of [[COURT, FLOORS], [GARDEN, [[8.2, 3], [13.8, 2.8]]]])
    for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) {
      const F = wallFace(a, b);
      flat(out, 'stone', F, 0, F.length, 0.4, C - 0.3, 0.05, PINK);
      plain(out, F, Math.round(F.length / 4.6), floors, Math.min(detail, 2));
    }
}

function roofs(out, detail) {
  const o = { over: 0, thick: 0 };
  const hip = (x0, z0, x1, z1, y, Y) => {
    hipRoof(out, 'tile', x0, z0, x1, z1, y, Y, TILE, o);
    if (detail < 3) return;
    // Mortared ridge tiles, pale from above.
    const long = x1 - x0 >= z1 - z0,
      half = (long ? z1 - z0 : x1 - x0) / 2,
      [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2];
    const [a, b] = long ? [[x0 + half, Y, mz], [x1 - half, Y, mz]] : [[mx, Y, z0 + half], [mx, Y, z1 - half]];
    strut(out, 'trim', a, b, 0.34, RIDGE);
    for (const [p, q] of [[[x0, y, z0], a], [[x1, y, z1], b], [[x0, y, z1], long ? a : b], [[x1, y, z0], long ? b : a]]) strut(out, 'trim', p, q, 0.3, RIDGE);
  };
  // Wings, the front range and the pediment's gable behind the balustrade.
  for (const s of [-1, 1]) hip(s < 0 ? -WO + 1 : WI + 1, ZR + 1, s < 0 ? -WI - 1 : WO - 1, ZW - 1, C - 0.1, 22.4);
  hip(-WI + 0.5, 0.5, WI + 0.4, ZF - 0.8, C - 0.1, 20.9);
  // Ranges beside the first court, the cross range.
  hip(-19.8, -25, -8, 0.6, C, 22.2);
  hip(-23.4, -25, -20, 0.6, C, 20.1);
  hip(7.2, -25, 17, 0.6, C, 21.9);
  hip(17, -25, 26, 0.6, C, 21.7);
  hip(-23.4, -33.6, 26, -23, R - 0.1, 22.4);
  // Ranges round the garden court and the block behind it.
  hip(-31.4, -55, -22.6, -24.9, R, 22.4);
  hip(-22.6, -57, -14, -28, R, 22.3);
  hip(16.2, -57, 24.8, -28, R, 22.3);
  hip(24.8, -54.6, 33.6, -24.9, R, 22.4);
  hip(-22.2, -64, 22, -54.5, R, 22.8);
  hip(-13, -86.4, 14, -64, R, 24.6);
  hip(-22.2, -86.4, -13, -64, R, 22.2);
  hip(14, -86.4, 22, -64, R, 22);
}

/** Pediment, balustrade, statues. */
function crown(out, detail) {
  const F = facade([-MID, ZM], [1, 0]);
  pediment(out, F, MID, MID + 0.8, C, 3, 0.8, 9, detail, { stone: YELLOW, color: CREAM, roof: TILE, roofSlot: 'tile', wallSlot: 'stone', set: 0.6 });
  if (detail > 2) reveal(out, 'trim', F, [[MID - 4.6, C + 0.35], [MID, C + 1.85], [MID + 4.6, C + 0.35]], [[MID - 3.9, C + 0.5], [MID, C + 1.65], [MID + 3.9, C + 0.5]], 0.28, 0.28, CREAM);
  const path = [[XL, ZR], [-WO, ZR], [-WO, ZW], [-WI, ZW], [-WI, ZF], [-MID - 0.7, ZF]];
  for (const p of [path, path.map(([x, z]) => [-x, z]).reverse()]) balustrade(out, p, C, T - C, detail, { color: CREAM, dark: DEEP, thick: 0.45, step: 0.42, every: 8 });
  if (detail < 2) return;
  const at = [];
  const W = WO - WI,
    S = ZW - ZR,
    Q = WI - MID;
  for (const s of [-1, 1]) {
    for (const u of [0.35, 5, W - 5, W - 0.35]) at.push([s * (WI + u), ZW - 0.25, T]);
    for (const u of [6.6, 13.4]) at.push([s * (WO - 0.25), ZR + u * (S / 20.2), T]);
    at.push([s * (WI + 0.25), ZF + 0.5, T], [s * (WI - 5), ZF - 0.25, T], [s * (MID + 5), ZF - 0.25, T], [s * (MID + 0.4), ZM + 0.1, C + 0.9], [s * (MID - 1.2), ZM + 0.1, C + 1.25]);
  }
  for (const [x, z, y] of at) {
    if (y < T) block(out, 'trim', x - 0.35, z - 0.35, x + 0.35, z + 0.35, C, y, CREAM);
    else block(out, 'trim', x - 0.32, z - 0.32, x + 0.32, z + 0.32, y, y + 0.25, CREAM);
    figure(out, [x, y < T ? y : y + 0.25, z], 1.75, detail, { slot: 'trim', color: MARBLE });
  }
}

/** The pavement along the front, steps at the doors, and the balustrade with its urns over the garden. */
function forecourt(out, detail) {
  if (detail < 1) return;
  sweep(out, 'granite', FRONT, [[2.6, -1.2], [2.6, 0.32], [0, 0.32]], PAVE, { closed: false });
  const Z = 30.2,
    X = 22.5;
  if (detail > 1) for (const x of [-WO + 7.25, WO - 7.25]) stairs(out, 'granite', facade([x, ZW], [1, 0]), -1.6, 1.6, 0.3, 0.6, 0.6, 1.4, 1, PAVE);
  for (const s of [-1, 1])
    for (const [x0, z0, x1, z1] of [[s > 0 ? 3 : -X, Z - 0.16, s > 0 ? X : -3, Z + 0.16], [s * X - 0.16, Z, s * X + 0.16, Z + 6]]) {
      if (detail < 2) {
        block(out, 'trim', x0, z0, x1, z1, -1.6, 1.05, PINK);
        continue;
      }
      block(out, 'trim', x0 - 0.06, z0 - 0.06, x1 + 0.06, z1 + 0.06, -1.6, 0.22, PINK);
      block(out, 'trim', x0 - 0.04, z0 - 0.04, x1 + 0.04, z1 + 0.04, 0.86, 1.05, PINK, { bottom: true });
      const long = x1 - x0 > z1 - z0,
        L = long ? x1 - x0 : z1 - z0,
        n = Math.round(L / (detail > 2 ? 0.42 : 0.8));
      for (const k of range(n)) {
        const t = ((k + 0.5) * L) / n;
        lathe(out, 'trim', long ? [x0 + t, (z0 + z1) / 2] : [(x0 + x1) / 2, z0 + t], detail > 2 ? [[0.22, 0.06, 0.06], [0.42, 0.13, 0.13], [0.86, 0.06, 0.06]] : [[0.22, 0.13, 0.13], [0.86, 0.1, 0.1]], 4, PINK);
      }
    }
  for (const s of [-1, 1]) {
    if (detail > 1)
      for (const x of [3, 9.5, 16, X]) {
        block(out, 'trim', s * x - 0.45, Z - 0.35, s * x + 0.45, Z + 0.5, -1.4, 1.35, PINK);
        lathe(out, 'trim', [s * x, Z + 0.08], [[1.35, 0.3, 0.3], [1.6, 0.18, 0.18], [1.9, 0.5, 0.5], [2.4, 0.42, 0.42], [2.6, 0.62, 0.62]], detail > 2 ? 10 : 5, URN);
      }
  }
}

function whole(out, detail) {
  walls(out, detail);
  roofs(out, detail);
  crown(out, detail);
  forecourt(out, detail);
}
export const raw = {
  skyline: (out) => whole(out, 0),
  district: (out) => whole(out, 1),
  street: (out) => whole(out, 2),
  closeup: (out) => whole(out, 3),
};
const over = ['glass', 'trim', 'granite', 'stone', 'tile'];
const level = (build, maxTriangles) => layered(outward(build, { maxTriangles }), { over });
export const buildSkyline = level(raw.skyline, 1000);
export const buildDistrict = level(raw.district, 4000);
export const buildStreet = level(raw.street, 16000);
export const buildCloseup = level(raw.closeup, 64000);
