/**
 * 10 Downing Street, London, with Nos. 11 and 12 beside it: the prime minister's terrace of blackened brick, two storeys and
 * an attic over the ground floor, with its white sashes, stone strings, the black door under its fanlight and lamp, the
 * stuccoed ground floor of No. 11, red-brick No. 12 across the end of the street, and the larger house behind that looks
 * over the garden to Horse Guards Parade.
 *
 * Frame (footprint.json): north up, +Z looks south to Downing Street, +X to Whitehall. Y = 0 is the pavement at the door.
 * Plan: the mapped houses with their light court. Heights: photographs scaled to the mapped width of the terrace.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const BLACK = rgb('4e5056'),
  INK = rgb('45474d'),
  RED = rgb('94604f'),
  RUST = rgb('85604f'),
  ARCH = rgb('a8604c'),
  SOOT = rgb('55504d');
const STONE = rgb('ddd8cc'),
  STUCCO = rgb('ebe7db'),
  WHITE = rgb('f0eee8'),
  WORN = rgb('b7b1a4'),
  SHADE = rgb('9d998f');
const SLATE = rgb('63686e'),
  TILE = rgb('6d4d43'),
  LEAD = rgb('8f9598'),
  GLASS = rgb('4b555c'),
  IRON = rgb('1f2226'),
  DOOR = rgb('17191c'),
  BRASS = rgb('c4a052'),
  POT = rgb('b5653f'),
  LIT = rgb('f3e6bd');

const FOOT = -2.4;
const MAIN = rect(1.75, -14.6, 23.4, 0.25); // No. 10 on the street
const TEN = 12.9;
const ELEVEN = [[-11.7, -14.9], [-11.7, -2.6], [-8.2, -2.6], [-8.2, 0.12], [1.75, 0.12], [1.75, -14.9]];
const TWELVE = [[-31.2, -15.1], [-31.2, 3.5], [-11.9, 3.4], [-11.7, -2.6], [-11.7, -14.9]];
const REAR = [[-1.4, -37.9], [-0.2, -24.8], [31, -24.8], [31, -29.8], [30.3, -29.8], [28.6, -38.9], [27.5, -39.9]];
const COURT = [12.7, -24.8, 21.7, -14.6];

/** A parapet with its coping round a ring at height y; walls stand inside it. */
function parapet(out, ring0, y, h, detail, { color = BLACK, cope = STONE, closed = true } = {}) {
  const t = 0.35;
  sweep(out, 'brick', ring0, [[0, y], [0, y + h]], color, { closed });
  sweep(out, 'brick', ring0, [[-t, y + h], [-t, y - 0.1]], color, { closed });
  sweep(out, 'trim', ring0, detail > 1 ? [[0, y + h - 0.16], [0.09, y + h - 0.16], [0.09, y + h], [-t - 0.04, y + h], [-t - 0.04, y + h - 0.1]] : [[0, y + h], [-t, y + h]], cope, { closed });
}
function house(out, plan, eaves, top, detail, o = {}) {
  extrude(out, 'brick', plan, FOOT, eaves, o.color ?? BLACK, { topSlot: 'slate', topColor: LEAD });
  parapet(out, plan, eaves, top - eaves, detail, o);
}
/** One sash in white, with a flat arch of brick over it where the wall shows one. */
function sash(out, F, u, y, w, h, detail, { arch: tint, bars = [2, 3], sill = true, slot } = {}) {
  win(out, F, u, y, w, h, detail, { color: WHITE, glass: GLASS, bar: WHITE, bars, frame: 0.1, depth: 0.08, shadow: SHADE, sill, slot });
  if (detail > 2 && tint) pane(out, 'brick', F, [[u - w / 2 - 0.05, y + h + 0.12], [u - w / 2 - 0.22, y + h + 0.42], [u + w / 2 + 0.22, y + h + 0.42], [u + w / 2 + 0.05, y + h + 0.12]], 0.06, tint);
}
function rows(out, F, us, list, detail, o) {
  for (const u of us) for (const [y, h, w = 1.1] of list) sash(out, F, u, y, w, h, detail, o);
}
const spread = (a, b, n) => range(n).map((i) => a + ((b - a) * (i + 0.5)) / n);
/** A dormer looking along `dir` (0 south, 90 east, 180 north, 270 west) from its window's foot. */
function dormer(out, x, y, z, dir, detail, { w = 1.25, h = 1.35, deep = 2.4 } = {}) {
  const o = placed(out, { x, y, z, turn: dir });
  if (detail < 1) return;
  block(o, 'trim', -w / 2 - 0.12, -deep, w / 2 + 0.12, 0, -0.5, h + 0.12, WHITE, { topSlot: 'slate', topColor: LEAD });
  if (detail > 1) block(o, 'trim', -w / 2 - 0.25, -deep, w / 2 + 0.25, 0.14, h + 0.12, h + 0.26, WHITE, { bottom: true, topSlot: 'slate', topColor: LEAD });
  win(o, facade([-w / 2, 0], [1, 0]), w / 2, 0.1, w - 0.3, h - 0.2, detail, { color: WHITE, glass: GLASS, bar: WHITE, bars: [1, 1], frame: 0.08, depth: 0.06, sill: false });
}
function chimney(out, x0, z0, x1, z1, y, Y, color, detail, pots = 6) {
  block(out, 'brick', x0, z0, x1, z1, y, Y, color);
  if (detail < 2) return;
  block(out, 'brick', x0 - 0.12, z0 - 0.12, x1 + 0.12, z1 + 0.12, Y - 0.55, Y - 0.25, color, { bottom: true });
  const along = x1 - x0 > z1 - z0;
  if (detail < 3) return block(out, 'trim', x0 + 0.25, z0 + 0.25, x1 - 0.25, z1 - 0.25, Y, Y + 0.6, POT);
  for (const k of range(pots)) {
    const t = (k + 0.5) / pots,
      c = along ? [x0 + (x1 - x0) * t, (z0 + z1) / 2] : [(x0 + x1) / 2, z0 + (z1 - z0) * t];
    lathe(out, 'trim', c, [[Y, 0.2, 0.2], [Y + 0.65, 0.15, 0.15], [Y + 0.75, 0.2, 0.2]], 6, POT);
  }
}
/** The front on Downing Street, from No. 11's stucco to the end of No. 10. */
function street(out, detail) {
  const F = facade([0, 0.25], [1, 0]);
  const five = spread(1.9, 16.1, 5),
    two = [18.1, 21.6];
  if (detail > 1) block(out, 'brick', 16.1, -0.5, 23.4, 0.37, FOOT, TEN, BLACK, { top: false });
  const G = facade([0, detail > 1 ? 0.37 : 0.25], [1, 0]);
  rows(out, F, [five[0], five[2], five[4]], [[1.35, 2.25]], detail);
  rows(out, F, five, [[5.95, 2.4, 1.15], [9.75, 1.85]], detail);
  rows(out, G, two, [[1.35, 2.5, 1.45], [5.95, 2.7, 1.45], [9.75, 2, 1.25]], detail);
  if (detail > 0) {
    for (const [y, Y] of [[4.75, 5.1], [5.6, 5.8]]) {
      stud(out, 'trim', F, 1.85, 16.1, y, Y, 0, 0.12, STONE, { bottom: detail > 1 });
      stud(out, 'trim', G, 16.1, 23.4, y, Y, 0, 0.12, STONE, { bottom: detail > 1 });
    }
    stud(out, 'trim', F, 1.85, 16.1, 11.95, 12.15, 0, detail > 1 ? 0.26 : 0.14, STONE, { bottom: true });
  }
  // No. 11: stucco below, black brick with white strings above.
  const S = facade([-8.2, 0.12], [1, 0]);
  const four = spread(0.5, 9.5, 4);
  if (detail > 0) {
    stud(out, 'trim', S, 0, 9.8, FOOT, 4.35, 0, 0.12, STUCCO);
    stud(out, 'trim', S, -0.05, 9.85, 4.35, 4.7, 0, 0.26, STUCCO, { bottom: true });
    stud(out, 'trim', S, 0, 9.8, 8.65, 8.95, 0, 0.12, STONE, { bottom: detail > 1 });
    if (detail > 1) for (const u of [0.35, 3.55, 6.4, 9.45]) stud(out, 'trim', S, u - 0.22, u + 0.22, 0, 4.35, 0.12, 0.24, STUCCO, { top: false });
  }
  rows(out, S, four, [[5.45, 2.35, 1.05], [9.65, 1.8, 1.05]], detail);
  const S2 = facade([-8.2, 0.24], [1, 0]);
  rows(out, S2, [1.85, 7.9], [[1.4, 2.2, 1]], detail);
  if (detail < 2) {
    for (const [f, u] of [[S2, 4.9], [F, five[1]], [F, five[3]]]) flat(out, 'glass', f, u - 0.75, u + 0.75, 0, 3.7, 0.13, u === five[3] ? DOOR : INK);
    return;
  }
  // Rainwater pipes between the houses.
  for (const x of [1.75, 16.1]) stud(out, 'trim', F, x - 0.07, x + 0.07, 0, 12, 0, 0.26, IRON, { top: false });
  doorway(out, S2, 4.9, detail, { kind: 'plain' });
  doorway(out, F, five[1], detail, { kind: 'eleven' });
  doorway(out, F, five[3], detail, { kind: 'ten' });
  railings(out, five, detail);
}
/** A black door in a stone case with consoles and hood; No. 10's has the fanlight, number, lion and lamp. */
function doorway(out, F, u, detail, { kind }) {
  const ten = kind === 'ten',
    half = 0.56,
    leaf = 2.35,
    stone = kind === 'plain' ? STUCCO : STONE;
  stud(out, 'trim', F, u - 0.95, u + 0.95, FOOT, 0.16, 0, 1.75, WORN);
  stud(out, 'trim', F, u - 0.85, u + 0.85, 0.16, 0.32, 0, 0.7, STONE);
  for (const s of [-1, 1]) {
    stud(out, 'trim', F, u + s * 0.8 - 0.2, u + s * 0.8 + 0.2, 0.3, 3.55, 0, 0.24, stone);
    stud(out, 'trim', F, u + s * 0.8 - 0.17, u + s * 0.8 + 0.17, 3, 3.72, 0.24, 0.52, stone, { bottom: true });
  }
  stud(out, 'trim', F, u - 1.02, u + 1.02, 3.55, 3.8, 0, 0.3, stone, { bottom: true });
  stud(out, 'trim', F, u - 1.22, u + 1.22, 3.8, 4.02, 0, 0.72, stone, { bottom: true });
  flat(out, 'glass', F, u - half - 0.05, u + half + 0.05, 0.32, 0.32 + leaf, 0.08, DOOR);
  stud(out, 'trim', F, u - half - 0.05, u + half + 0.05, 0.32 + leaf, 0.4 + leaf, 0, 0.16, stone, { bottom: true });
  const A = arch(u, half, 0.4 + leaf, 2.8, half, detail > 2 ? 6 : 3);
  if (ten) {
    pane(out, 'glass', F, A, 0.07, LIT);
    pierced(out, 'trim', F, u - 0.62, u + 0.62, 0.4 + leaf, 3.56, A, 0.16, stone);
  } else flat(out, 'glass', F, u - half, u + half, 0.4 + leaf, 3.5, 0.07, LIT);
  if (detail < 3) return;
  if (ten) for (const k of range(5)) {
    const a = ((k + 1) * Math.PI) / 6,
      [c, s] = [Math.cos(a), Math.sin(a)];
    pane(out, 'trim', F, [[u - 0.14 * c - 0.02 * s, 2.8 + 0.14 * s - 0.02 * c], [u - 0.54 * c - 0.02 * s, 2.8 + 0.54 * s - 0.02 * c], [u - 0.54 * c + 0.02 * s, 2.8 + 0.54 * s + 0.02 * c], [u - 0.14 * c + 0.02 * s, 2.8 + 0.14 * s + 0.02 * c]], 0.12, WHITE);
  }
  else for (const k of [-1, 1]) pane(out, 'trim', F, k > 0 ? [[u - 0.55, 2.77], [u + 0.48, 3.49], [u + 0.55, 3.49], [u - 0.48, 2.77]] : [[u - 0.55, 3.49], [u - 0.48, 3.49], [u + 0.55, 2.77], [u + 0.48, 2.77]], 0.12 + (k > 0 ? 0.03 : 0), WHITE);
  // Six raised panels, brass, number.
  for (const s of [-1, 1]) for (const [y, Y] of [[0.5, 1.05], [1.2, 1.7], [1.95, 2.5]]) stud(out, 'trim', F, u + s * 0.27 - 0.19, u + s * 0.27 + 0.19, y, Y, 0.08, 0.13, DOOR, { bottom: true });
  stud(out, 'trim', F, u - 0.17, u + 0.17, 1.28, 1.38, 0.08, 0.17, BRASS, { bottom: true });
  if (ten) {
    pane(out, 'trim', F, ring(u, 1.68, 0.1, 0.13, 8), 0.17, BRASS);
    flat(out, 'trim', F, u - 0.13, u - 0.08, 2.05, 2.29, 0.16, WHITE);
    reveal(out, 'trim', F, [...ring(u + 0.07, 2.17, 0.09, 0.12, 8), [u - 0.02, 2.17]], [...ring(u + 0.07, 2.17, 0.045, 0.075, 8), [u + 0.025, 2.17]], 0.16, 0.16, WHITE);
  }
}
/** Area railings on their stone curb, with standards and the lamp arch before No. 10. */
function railings(out, five, detail) {
  const z = 1.75,
    gaps = [[-3.3, 0.95], [five[1], 0.95], [five[3], 0.95]];
  const runs = [];
  let a = -8.2;
  for (const [c, h] of gaps) {
    runs.push([a, c - h]);
    a = c + h;
  }
  runs.push([a, 23.3]);
  const F = facade([0, z], [1, 0]);
  for (const [p, q] of runs) {
    stud(out, 'trim', F, p, q, FOOT, 0.22, -0.16, 0.16, WORN);
    for (const y of [0.38, 1.42]) stud(out, 'trim', F, p, q, y, y + 0.07, -0.035, 0.035, IRON, { bottom: true });
    const n = Math.max(1, Math.round((q - p) / (detail > 2 ? 0.17 : 0.4))),
      w = detail > 2 ? 0.022 : 0.04;
    for (const k of range(n + 1)) {
      const u = p + ((q - p) * k) / n;
      for (const E of [F, null]) {
        const o = [[u - w, 0.22], [u - w, 1.55], [u, 1.72], [u + w, 1.55], [u + w, 0.22]];
        if (E) pane(out, 'trim', E, o, 0, IRON);
        else fan(out, 'trim', o.map(([v, y]) => F.P(v, y, 0)), IRON);
      }
    }
  }
  // Returns to the wall beside each door, and standards.
  for (const [c, h] of gaps) for (const s of [-1, 1]) {
    const x = c + s * h;
    for (const y of [0.6, 1.42]) block(out, 'trim', x - 0.035, 0.5, x + 0.035, z, y, y + 0.07, IRON, { bottom: true });
    if (detail > 2) for (const k of range(7)) block(out, 'trim', x - 0.025, 0.62 + k * 0.17, x + 0.025, 0.66 + k * 0.17, 0.16, 1.6, IRON);
    block(out, 'trim', x - 0.05, z - 0.05, x + 0.05, z + 0.05, 0.16, c === five[3] ? 3 : 1.85, IRON);
  }
  // Wrought arch and lantern.
  const c = five[3],
    pts = range(9).map((i) => {
      const t = Math.PI - (i * Math.PI) / 8;
      return [c + 0.95 * Math.cos(t), 3 + 0.95 * Math.sin(t), z];
    });
  for (let i = 0; i < 8; i++) beam(out, 'trim', pts[i], pts[i + 1], 0.07, 0.07, IRON);
  lathe(out, 'glass', [c, z], [[3.05, 0.12, 0.12], [3.5, 0.24, 0.24]], 4, LIT, { rotation: Math.PI / 4, capBottom: true });
  lathe(out, 'trim', [c, z], [[3.5, 0.29, 0.29], [3.68, 0.12, 0.12], [3.78, 0.1, 0.1], [3.98, 0.04, 0.04]], 4, IRON, { rotation: Math.PI / 4, capBottom: true });
  lathe(out, 'trim', [c, z], [[3.98, 0.1, 0.1], [4.12, 0.14, 0.14], [4.2, 0, 0]], 6, BRASS);
}
/** No. 12: red brick, three storeys with flat arches, a brown string, hipped slates. */
function twelve(out, detail) {
  house(out, TWELVE, 10.6, 11.4, detail, { color: RED, cope: WORN });
  hipRoof(out, 'slate', -30.4, -14.3, -12.5, 2.7, 10.6, 15.2, SLATE, { over: 0, thick: 0 });
  chimney(out, -22.6, -6.6, -20, -5.4, 13, 17.2, RUST, detail, 5);
  chimney(out, -30.6, -9, -29.6, -6, 10.6, 15.2, RED, detail, 5);
  if (detail < 1) return;
  const o = { arch: ARCH };
  const E = wallFace(TWELVE[2], TWELVE[3]),
    S = wallFace(TWELVE[1], TWELVE[2]),
    W = wallFace(TWELVE[0], TWELVE[1]),
    N = wallFace(TWELVE[4], TWELVE[0]);
  const list = [[1.2, 1.9], [4.7, 1.9], [8, 1.7]];
  rows(out, E, [4.4], list, detail, o);
  rows(out, E, [1.6], list.slice(1), detail, o);
  for (const [G, n] of [[S, 6], [W, 5], [N, 6]]) rows(out, G, spread(0.6, G.length - 0.6, n), list, detail, o);
  for (const [x, z, dir] of [[-26, 1.3, 0], [-21.5, 1.3, 0], [-17, 1.3, 0], [-13.9, -3.6, 90], [-13.9, -8.4, 90], [-29, -4, 270], [-29, -10.6, 270], [-17, -12.9, 180], [-21.5, -12.9, 180], [-26, -12.9, 180]]) dormer(out, x, 11.3, z, dir, detail);
  if (detail < 2) return flat(out, 'glass', E, 1.1, 2.1, 0, 2.7, 0.13, DOOR);
  for (const G of [E, S, W]) stud(out, 'trim', G, 0, G.length, 3.75, 4.05, 0, 0.13, SOOT, { bottom: true });
  // Round-headed door.
  const A = arch(1.6, 0.52, 0.1, 2.15, 0.52, detail > 2 ? 5 : 2),
    B = arch(1.6, 0.72, 0.1, 2.15, 0.72, detail > 2 ? 5 : 2);
  pane(out, 'glass', E, A, 0.06, DOOR);
  reveal(out, 'trim', E, B, A, 0.12, 0.12, WHITE);
  if (detail > 2) wedges(out, E, 1.6, 2.15, 0.72, 0.98, detail, { color: ARCH, slot: 'brick', n: 11, d: 0.07, step: 0 });
}
/** The larger house at the back, the links beside the light court. */
function rear(out, detail) {
  const [x0, z0, x1, z1] = COURT;
  house(out, rect(-1.5, z0 - 0.4, x0, z1), 10.4, 11.2, detail, { color: RUST });
  house(out, rect(x1, z0 - 0.4, 32.4, z1), 9.6, 10.4, detail, { color: BLACK });
  extrude(out, 'brick', REAR, FOOT, 10.4, RUST, { topSlot: 'slate', topColor: LEAD });
  sweep(out, 'trim', REAR, detail > 1 ? [[0, 10], [0.2, 10.1], [0.45, 10.35], [0.45, 10.55], [0, 10.65]] : [[0, 10], [0.45, 10.4], [0, 10.6]], WHITE);
  hipRoof(out, 'slate', -1.1, -38.6, 29.2, -25, 10.5, 16, TILE, { over: 0, thick: 0 });
  chimney(out, 4.4, -32.2, 7, -31, 13, 18, RUST, detail, 5);
  chimney(out, 20.4, -32.2, 24, -31, 13, 18.2, RUST, detail, 7);
  chimney(out, -0.6, -24.4, 0.8, -21.6, 10.4, 14, RUST, detail, 5);
  chimney(out, 29.2, -27.6, 30.4, -24.9, 9, 15.4, SOOT, detail, 5);
  if (detail < 1) return;
  const N = wallFace(REAR[6], REAR[0]),
    W = wallFace(REAR[0], REAR[1]),
    E = wallFace(REAR[4], REAR[5]);
  const list = [[-0.4, 2.2], [3.6, 2.5, 1.2], [7.5, 1.7]];
  const o = { arch: ARCH };
  rows(out, N, spread(0.8, N.length - 0.8, 8), list, detail, o);
  rows(out, W, spread(0.6, W.length - 0.4, 4), list, detail, o);
  rows(out, E, spread(0.8, E.length - 0.6, 3), list, detail, o);
  for (const k of range(6)) {
    const t = (k + 0.7) / 6.4;
    dormer(out, -1.4 + 28.9 * t, 11, -36.9, 180, detail, { deep: 2.8 });
  }
  // Garden fronts of Nos. 10 and 11 beside it.
  const G = facade([-1.5, -14.9], [-1, 0]);
  rows(out, G, spread(0.4, 10, 4), [[0.2, 2.2], [4.2, 2.5, 1.15], [8.2, 2, 1.1]], detail);
  if (detail > 1) stud(out, 'trim', G, 0, 10.2, 3.2, 3.4, 0, 0.1, INK, { bottom: true });
  const L = facade([-1.5, -24.2], [0, 1]);
  rows(out, L, [2.2, 5], [[3.8, 2.3], [7.6, 1.8]], detail, o);
  // White garden porch.
  block(out, 'trim', -3.4, -19.4, -1.45, -15, FOOT, 6.4, WHITE, { topSlot: 'slate', topColor: LEAD });
  if (detail > 1) for (const k of range(3)) flat(out, 'glass', facade([-3.4, -19.4], [0, 1]), 0.35 + k * 1.35, 1.35 + k * 1.35, 3.4, 5.8, 0.06, GLASS);
  // Light court.
  const C = [facade([x0, z1], [0, -1]), facade([x1, z1], [-1, 0]), facade([x1, z0 - 0.4], [0, 1]), facade([x0, z0 - 0.4], [1, 0])];
  C.forEach((f, i) => rows(out, facade([f.P(0, 0, 0)[0], f.P(0, 0, 0)[2]], i === 0 ? [0, -1] : i === 1 ? [-1, 0] : i === 2 ? [0, 1] : [1, 0]), spread(1, i % 2 ? 8 : 9, 3), [[1, 2], [4.8, 2], [7.7, 1.4]], detail));
}
/** The east end: a low rounded building, red brick with a white bay over it, darker walls behind. */
function east(out, detail) {
  const steps = pick(detail, 3, 3, 6, 10);
  const bow = range(steps + 1).map((i) => {
    const t = Math.PI - (i * Math.PI) / steps;
    return [25.85 + 2.45 * Math.cos(t), 0.45 + 2.4 * Math.sin(t)];
  });
  const low = [...bow, [31, 0.45], [31, -14.6], [23.4, -14.6]].reverse();
  const plan = [...low].reverse();
  extrude(out, 'brick', plan, FOOT, 4.55, INK, { topSlot: 'slate', topColor: LEAD });
  sweep(out, 'trim', [...bow, [31, 0.45]], detail > 1 ? [[0, 4.3], [0.3, 4.45], [0.3, 4.7], [-0.25, 4.7], [-0.25, 4.5]] : [[0, 4.3], [0.28, 4.7], [-0.2, 4.7]], WORN, { closed: false });
  block(out, 'brick', 23.4, -14.6, 31, -1.6, 4.5, 8.9, RUST, { topSlot: 'slate', topColor: LEAD });
  block(out, 'brick', 23.4, -14.6, 31, -5.2, 8.8, 12.3, INK, { topSlot: 'slate', topColor: LEAD });
  if (detail < 1) return;
  sash(out, facade([24.6, 2.6], [Math.cos(0.32), -Math.sin(0.32)]), 1.5, 1.2, 0.9, 2.6, Math.min(detail, 2), { bars: [1, 3] });
  sash(out, facade([28.3, 0.45], [1, 0]), 1.35, 1.2, 1, 2.2, detail);
  // White canted bay.
  const F = facade([23.4, -1.6], [1, 0]);
  const path = [[25.2, -1.6], [25.8, -0.6], [28.4, -0.6], [29, -1.6]];
  wallRun(out, 'trim', path, 4.6, 8, WHITE);
  cap(out, 'slate', path, 8, LEAD);
  for (const i of range(3)) {
    const G = wallFace(path[i], path[i + 1]);
    sash(out, G, G.length / 2, 5.4, G.length - 0.4, 2, detail, { bars: i === 1 ? [3, 3] : [1, 3], sill: false });
  }
  sash(out, F, 6.6, 5.4, 0.9, 1.9, detail);
  const B = facade([23.4, -5.2], [1, 0]);
  rows(out, B, [1.4, 4, 6.4], [[9.6, 1.7, 1]], detail);
  const R = facade([31, -1.8], [0, -1]);
  rows(out, R, [1.8, 5.4, 9], [[1.2, 2], [5.3, 2]], detail);
  if (detail > 1) {
    stud(out, 'trim', F, 0, 7.6, 8.75, 8.95, 0, 0.12, STONE, { bottom: true });
    for (const y of [9.4, 9.85]) stud(out, 'trim', facade([23.4, -1.8], [1, 0]), 0, 7.5, y, y + 0.06, -0.03, 0.03, IRON, { bottom: true });
    for (const k of range(8)) block(out, 'trim', 23.45 + k * 1.06, -1.83, 23.51 + k * 1.06, -1.77, 8.9, 9.9, IRON);
  }
}
/** Roofs of the terrace with their dormers, the great stack, flagstaff with the Union flag. */
function crown(out, detail) {
  hipRoof(out, 'slate', -11.2, -14, 22.9, -0.6, 12.2, 15.3, SLATE, { over: 0, thick: 0 });
  chimney(out, 2.4, -7.2, 3.8, -2.4, 12.3, 17.3, INK, detail, 8);
  chimney(out, 21.8, -9.6, 23, -6, 12.3, 16, INK, detail, 6);
  chimney(out, -11.2, -9.6, -10.1, -6.6, 12.2, 15.8, INK, detail, 5);
  for (const x of [-6.6, -3.6, -0.6, 6.4, 9.6, 12.8, 16]) dormer(out, x, 12.75, -1.5, 0, detail);
  for (const x of [-9.6, -7, -4.4, -1.8]) dormer(out, x, 12.75, -13.2, 180, detail);
  const c = [5.4, -7.3];
  lathe(out, 'trim', c, [[14.6, 0.14, 0.14], [21.6, 0.08, 0.08]], pick(detail, 3, 3, 5, 8), WHITE);
  if (detail < 1) return;
  // The flag, west of the staff.
  const [w, h, y] = [3, 1.6, 19.7];
  const BLUE = rgb('26365f'),
    CROSS = rgb('b03038');
  for (const s of [1, -1]) {
    const F = s > 0 ? facade([c[0] - w - 0.05, c[1]], [1, 0]) : facade([c[0] - 0.05, c[1]], [-1, 0]);
    flat(out, 'trim', F, 0, w, y, y + h, 0.02, BLUE);
    if (detail < 2) continue;
    for (const [a, b, p, q] of [[0, y, w, y + h], [0, y + h, w, y]]) {
      const l = Math.hypot(p - a, q - b),
        n = [(-(q - b) / l) * 0.14, ((p - a) / l) * 0.14];
      face(out, 'trim', [F.P(a - n[0], Math.min(y + h, Math.max(y, b - n[1])), 0.05), F.P(p - n[0], Math.min(y + h, Math.max(y, q - n[1])), 0.05), F.P(p + n[0], Math.min(y + h, Math.max(y, q + n[1])), 0.05), F.P(a + n[0], Math.min(y + h, Math.max(y, b + n[1])), 0.05)], [0, 0, s], WHITE);
    }
    flat(out, 'trim', F, w / 2 - 0.27, w / 2 + 0.27, y, y + h, 0.08, WHITE);
    flat(out, 'trim', F, 0, w, y + h / 2 - 0.27, y + h / 2 + 0.27, 0.08, WHITE);
    flat(out, 'trim', F, w / 2 - 0.16, w / 2 + 0.16, y, y + h, 0.11, CROSS);
    flat(out, 'trim', F, 0, w, y + h / 2 - 0.16, y + h / 2 + 0.16, 0.11, CROSS);
  }
}
function build(out, detail) {
  house(out, MAIN, 12.1, TEN, detail);
  house(out, ELEVEN, 12.1, 12.75, detail);
  street(out, detail);
  twelve(out, detail);
  rear(out, detail);
  east(out, detail);
  crown(out, detail);
}
/** From far off: the houses, their roofs and stacks. */
function skyline(out) {
  extrude(out, 'brick', MAIN, FOOT, TEN, BLACK, { topSlot: 'slate', topColor: LEAD });
  extrude(out, 'brick', ELEVEN, FOOT, 12.75, BLACK, { topSlot: 'slate', topColor: LEAD });
  extrude(out, 'brick', TWELVE, FOOT, 11, RED, { topSlot: 'slate', topColor: LEAD });
  extrude(out, 'brick', REAR, FOOT, 10.6, RUST, { topSlot: 'slate', topColor: LEAD });
  block(out, 'brick', -1.5, -25.2, 12.7, -14.6, FOOT, 11, RUST, { topSlot: 'slate', topColor: LEAD });
  block(out, 'brick', 21.7, -25.2, 32.4, -14.6, FOOT, 10.2, BLACK, { topSlot: 'slate', topColor: LEAD });
  block(out, 'brick', 23.4, -14.6, 31, 0.45, FOOT, 8.6, INK, { topSlot: 'slate', topColor: LEAD });
  hipRoof(out, 'slate', -11.2, -14, 22.9, -0.6, 12.7, 15.3, SLATE, { over: 0, thick: 0 });
  hipRoof(out, 'slate', -30.4, -14.3, -12.5, 2.7, 11, 15.2, SLATE, { over: 0, thick: 0 });
  hipRoof(out, 'slate', -1.1, -38.6, 29.2, -25, 10.6, 16, TILE, { over: 0, thick: 0 });
  for (const s of [[2.4, -7.2, 3.8, -2.4, 12.3, 18], [-22.6, -6.6, -20, -5.4, 13, 17.6], [4.4, -32.2, 7, -31, 13, 18.4], [20.4, -32.2, 24, -31, 13, 18.6]]) chimney(out, ...s, SOOT, 0);
  const F = facade([0, 0.25], [1, 0]);
  for (const x of spread(-8, 23.2, 8)) for (const [y, h] of [[1.4, 2.4], [5.8, 2.4], [9.7, 1.9]]) flat(out, 'glass', F, x - 0.8, x + 0.8, y, y + h, 0.2, SHADE);
  const N = wallFace(REAR[6], REAR[0]);
  for (const u of spread(0, N.length, 5)) for (const [y, h] of [[3.4, 2.4], [7.4, 1.8]]) flat(out, 'glass', N, u - 0.8, u + 0.8, y, y + h, 0.2, SHADE);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'trim', 'slate', 'glass'] });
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
