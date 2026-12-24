/**
 * St James's Palace, London: Henry VIII's brick palace of 1531-36 round its courts, with the four-storey gatehouse that
 * closes St James's Street, the Chapel Royal with its great window beside it, the arcaded walk on Marlborough Road, Friary
 * Court open to the street, Ambassadors' Court with York House, Engine Court and Wren's state rooms on the garden.
 *
 * Frame (footprint.json): +Z looks north-west to Pall Mall and Cleveland Row, -X north-east to Marlborough Road, -Z to
 * the garden and The Mall. Y = 0 is the street. Plan: the mapped building with its courts. Heights: photographs scaled
 * to mapped widths. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.86 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.75 },
  lead: { slot: 'roof', graph: 'metal_painted', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32 },
};
const BRICK = rgb('8a7160'),
  RED = rgb('8c5f4d'),
  GATE = rgb('806050'),
  BROWN = rgb('7f6654'),
  COPE = rgb('9b8a78'),
  STONE = rgb('d9cfb9'),
  WORN = rgb('b9ab92'),
  SHADE = rgb('8d8270');
const LEAD = rgb('8f9595'),
  SLATE = rgb('727678'),
  TILE = rgb('8a5f4c'),
  WHITE = rgb('eceae2'),
  GLASS = rgb('3c454c'),
  BLACK = rgb('23272b'),
  DOOR = rgb('22303c'),
  POT = rgb('b0613f'),
  GOLD = rgb('c9a13b'),
  BLUE = rgb('32465e');

const FOOT = -1.4;
const H = { sill: 9.6, wall: 10.4, top: 11.3, walk: 4.7, low: 7.2 };
/** The palace round its courts, counterclockwise from above. The walk on Marlborough Road is a wing of its own. */
const OUTER = [
  [-44.2, -57.1], [-44.5, -46.7], [-9.7, -45.3], [-9.2, -43], [-2.4, -42.4], [-2.6, -20], [-30.5, -20.9], [-30.9, -18.9], [-42, -16.6],
  [-46, -16.6], [-46.4, 12.2], [-47, 12.3], [-46.7, 34], [-28, 33.7], [10.9, 32.4], [14.3, 30.5], [90.6, 28.3], [94.2, 25.7], [96.3, 22.2],
  [95.4, 0.3], [80.5, 0.2], [81.1, 14.4], [68.4, 14.9], [35.6, 14.7], [35.6, 18.6], [31.4, 18.4], [31.8, 23.1], [11.6, 23.1], [13, -4.2],
  [43, -2.8], [43.3, -5.5], [47.1, -5.3], [50.4, -5.3], [63, -7.1], [64, -10.7], [67, -10.9], [67.1, -6.7], [81.5, -7.1], [89.2, -23.3],
  [71.5, -23], [71.4, -25.6], [68.2, -25.5], [68.1, -29.9], [60.8, -29.7], [60.3, -52.2], [-26, -56.9],
];
const COLOUR = [[-7.6, 21.6], [-38.7, 20.3], [-38.7, -3.4], [-13.9, -2.1], [-13.3, -13.3], [-5.1, -13.1], [-5.6, 3.5], [-8.5, 3.6]];
const ENGINE = [[24.8, -17.6], [15.1, -17.9], [17, -42], [50.3, -40.8], [50.3, -24], [25.1, -25]];
/** Pitched roofs behind the parapets, chimney stacks [x, z, along x?, height over the parapet]. */
const ROOFS = [
  [-44.6, 22.8, -20, 32.2], [-8.4, 23.6, -1.6, 31], [-45, -15, -40.2, 21], [-38, -17.4, -4, -5.4], [-3.6, -13, 11.4, 31.4], [-1, -41, 13.6, -14.6],
  [13.4, 24.4, 30.4, 29.2], [34.6, 16, 88.6, 27.2], [82.4, 1.6, 94, 14.6], [14, -16.4, 47, -6.6], [51.6, -21.8, 80, -8.4], [51.4, -50.6, 59.4, -26],
  [-42.8, -55.6, -11, -48.2], [-9.6, -54, 50.4, -43.4],
];
const STACKS = [
  [-42.6, 24.6, 1, 3], [-30, 23.6, 1, 2.2], [-21.6, 27.8, 0, 2.8], [-41.2, 1.6, 0, 2.6], [-40.2, -11, 0, 4.8], [-24, -16.8, 1, 2.6], [-14, -7.8, 1, 2.4],
  [-1.6, 8.6, 0, 2.6], [5.4, -9.6, 1, 2.6], [22, 24.2, 1, 2.8], [44, 15.8, 1, 2.8], [58, 15.8, 1, 2.8], [73, 15.8, 1, 2.8], [87, 24.6, 1, 2.8], [92.6, 9, 0, 2.6],
  [28, -7.6, 1, 2.6], [58, -8.4, 1, 2.6], [74, -21.6, 1, 2.6], [2.2, -26, 0, 2.8], [12.6, -36, 0, 2.8], [2, -43.8, 1, 2.8], [22, -43.2, 1, 2.8], [42, -42.6, 1, 2.8],
  [57.6, -30.6, 1, 2.8], [-14, -54.6, 1, 3.4], [-32, -55, 1, 3.4], [-42.6, -51, 0, 2.6],
];

/** A crenellated parapet along a path: wall, moulded string, merlons with copings. */
function parapet(out, path, y, detail, { closed = false, color = BRICK, h = 0.85, m = 0.75, step = 1.95, thick = 0.4, string = true } = {}) {
  const inner = offset(path, -thick, closed);
  const n = closed ? path.length : path.length - 1;
  if (detail < 2) return sweep(out, 'brick', path, [[0, y], [0, y + h + m * 0.6], [-thick, y + h + m * 0.6], [-thick, y - 0.2]], color, { closed });
  if (string) sweep(out, 'trim', path, detail > 2 ? [[0, y - 0.18], [0.16, y - 0.1], [0.16, y + 0.05], [0, y + 0.14]] : [[0.1, y - 0.15], [0.1, y + 0.1]], WORN, { closed });
  sweep(out, 'brick', path, [[0, y], [0, y + h], [-thick, y + h], [-thick, y - 0.2]], color, { closed });
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length < 1.2) continue;
    const k = Math.max(1, Math.round(F.length / (detail > 2 ? step : step * 1.75))),
      w = F.length / k;
    for (const j of range(k)) {
      const [a, b] = [(j + 0.22) * w, (j + 0.78) * w];
      stud(out, 'brick', F, a, b, y + h, y + h + m, -thick, 0, color, { top: false });
      quad4(out, 'brick', F.P(b, y + h, -thick), F.P(a, y + h, -thick), F.P(a, y + h + m, -thick), F.P(b, y + h + m, -thick), color);
      if (detail > 2) stud(out, 'trim', F, a - 0.07, b + 0.07, y + h + m - 0.02, y + h + m + 0.13, -thick - 0.07, 0.07, COPE, { bottom: true });
      else quad4(out, 'trim', F.P(a, y + h + m, 0), F.P(b, y + h + m, 0), F.P(b, y + h + m, -thick), F.P(a, y + h + m, -thick), COPE);
    }
  }
  return inner;
}
/** A brick chimney stack with an oversailing head and its pots. */
function stack(out, [x, z, along, h], detail, base = H.wall - 1) {
  const [w, d] = along ? [1.25, 0.6] : [0.6, 1.25],
    top = H.top + h;
  block(out, 'brick', x - w, z - d, x + w, z + d, base, top, BROWN);
  if (detail < 2) return;
  for (const [y, e] of detail > 2 ? [[top - 0.75, 0.1], [top - 0.5, 0.2]] : [[top - 0.6, 0.16]]) block(out, 'brick', x - w - e, z - d - e, x + w + e, z + d + e, y, y + 0.25, BROWN, { bottom: true });
  if (detail > 2) {
    const n = 4;
    for (const k of range(n)) {
      const u = (-1 + (2 * (k + 0.5)) / n) * 1.05;
      lathe(out, 'trim', along ? [x + u, z] : [x, z + u], [[top, 0.17, 0.17], [top + 0.55, 0.13, 0.13], [top + 0.62, 0.17, 0.17]], 5, POT);
    }
  } else block(out, 'trim', x - w * 0.8, z - d * 0.35, x + w * 0.8, z + d * 0.35, top, top + 0.5, POT);
}
/** Rows of sashes along a wall. `rows`: [sill, height, width]; `skip`: [from, to] left blank. */
function sashes(out, p, q, detail, { rows, step = 4.2, from = 1.2, to, skip = [], stone = false } = {}) {
  const F = wallFace(p, q),
    end = to ?? F.length - 1.2,
    n = Math.max(1, Math.round((end - from) / step));
  for (const k of range(n)) {
    const u = from + ((k + 0.5) * (end - from)) / n;
    if (skip.some(([a, b]) => u > a && u < b)) continue;
    for (const [y, h, w = 1.15] of rows)
      win(out, F, u, y, w, h, detail, { color: stone ? STONE : WHITE, glass: GLASS, bar: WHITE, bars: h > 1.6 ? [2, 3] : [1, 1], frame: stone ? 0.26 : 0.14, depth: 0.12, shadow: SHADE, sill: true });
  }
}
const FULL = [[1, 1.3], [4.1, 2.1], [7.4, 1.7]];
const TWO = [[1.3, 2.1], [6.3, 2.1]];
const STATE = [[1, 2.4, 1.3], [5.2, 3.8, 1.35]];
/** A four-centered Tudor arch, as arch(): spring at `y`, the head rising `rise`. */
function tudor(u, half, low, y, rise, steps) {
  const head = range(steps * 2 + 1).map((i) => {
    const t = -1 + i / steps,
      a = Math.abs(t);
    return [half * t, rise * (a < 0.7 ? 1 - 0.42 * (a / 0.7) : 0.58 * Math.sqrt(Math.max(0, 1 - ((a - 0.7) / 0.3) * ((a - 0.7) / 0.3))))];
  });
  return [[u - half, low], ...head.map(([a, h]) => [u + a, y + h]), [u + half, low]];
}
/** An open walk: piers and Tudor arches on a stone foot, crenellated parapet. */
function walk(out, p, q, n, detail, { lead = 0, tail = 0 } = {}) {
  const F = wallFace(p, q),
    w = (F.length - lead - tail) / n,
    y = H.walk;
  const half = w / 2 - 0.62;
  for (const k of range(n)) {
    const u = lead + (k + 0.5) * w;
    if (detail < 2) {
      flat(out, 'glass', F, u - half, u + half, 0, 3.4, 0.12, BLACK);
      continue;
    }
    const A = tudor(u, half, FOOT, 2.3, 1.25, detail > 2 ? 5 : 2);
    pierced(out, 'brick', F, u - w / 2, u + w / 2, FOOT, y, A, 0, BRICK);
    pierced(out, 'brick', F, u - w / 2, u + w / 2, FOOT, y, A, -0.65, BRICK, true);
    reveal(out, 'brick', F, A, A, 0, -0.65, WORN);
    const O = tudor(u, half + 0.24, FOOT, 2.3, 1.5, detail > 2 ? 5 : 2);
    reveal(out, 'trim', F, O, A, 0.05, 0.05, STONE);
    if (detail > 2) reveal(out, 'trim', F, O, O, 0, 0.05, STONE);
  }
  if (detail < 2) return wallRun(out, 'brick', [p, q], FOOT, y, BRICK);
  if (lead) flat(out, 'brick', F, 0, lead, FOOT, y, 0, BRICK);
  if (tail) flat(out, 'brick', F, F.length - tail, F.length, FOOT, y, 0, BRICK);
  for (const k of range(n + 1)) {
    const u = lead + k * w,
      [a, b] = [Math.max(0, u - 0.7), Math.min(F.length, u + 0.7)];
    stud(out, 'trim', F, a, b, FOOT, 0.5, -0.72, 0.1, WORN);
  }
}
/** The palace's ranges: walls round the courts, lead flats, roofs, parapets, chimneys. */
function ranges(out, detail) {
  wallRun(out, 'brick', [...OUTER, OUTER[0]], FOOT, H.wall, BRICK);
  for (const c of [COLOUR, ENGINE]) wallRun(out, 'brick', [...c, c[0]], FOOT, H.wall, RED);
  cap(out, 'lead', OUTER, H.wall - 0.15, LEAD, { holes: [COLOUR, ENGINE] });
  ROOFS.forEach(([x0, z0, x1, z1], i) => {
    const half = Math.min(x1 - x0, z1 - z0) / 2;
    hipRoof(out, 'slate', x0, z0, x1, z1, H.wall - 0.1, H.wall + Math.min(2.9, half * 0.62), i % 5 === 3 ? TILE : SLATE, { over: 0, thick: 0 });
  });
  parapet(out, OUTER, H.wall, detail, { closed: true });
  for (const c of [COLOUR, ENGINE]) parapet(out, c, H.wall, detail, { closed: true, color: RED });
  STACKS.forEach((s, i) => (detail > 1 || i % 2 === 0) && stack(out, s, detail));
}
/** Windows of the outer fronts and the courts. */
function windows(out, detail) {
  const at = (i) => [OUTER[i], OUTER[(i + 1) % OUTER.length]];
  const S = (i, o) => sashes(out, ...at(i), detail, o);
  // Pall Mall and Cleveland Row.
  S(12, { rows: FULL, step: 3.1, from: 0.8, to: 18.4 });
  S(13, { rows: FULL, step: 3.3, from: 0.4, to: 8.2 });
  S(15, { rows: FULL, step: 3.6, skip: [[35, 40]] });
  S(18, { rows: FULL, step: 3.6 });
  // Marlborough Road north of the walk.
  S(11, { rows: FULL, step: 4.6, from: 5, to: 21 });
  S(9, { rows: [[6.6, 1.5, 1]], step: 5.6, from: 9 });
  // Friary Court.
  S(1, { rows: TWO, step: 4.4 });
  S(0, { rows: TWO, step: 4 });
  S(4, { rows: [[6, 3, 1.9]], step: 5.2, from: 2, to: 20.4 });
  S(5, { rows: TWO, step: 4.6 });
  // Garden front of the state rooms.
  S(44, { rows: STATE, step: 4 });
  S(45, { rows: STATE, step: 3.5 });
  // Ambassadors' Court and Stable Yard.
  for (const i of [22, 26, 27, 28, 32, 36]) S(i, { rows: FULL, step: 3.9 });
  S(19, { rows: FULL, step: 4 });
  S(37, { rows: TWO, step: 4 });
  for (const c of [COLOUR, ENGINE])
    c.forEach((p, i) => {
      const q = c[(i + 1) % c.length];
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 5) sashes(out, p, q, detail, { rows: FULL, step: 4.4 });
    });
  if (detail < 2) return;
  // White bay window beside the gatehouse and the two canted bays at the corner of Pall Mall.
  const F = wallFace(OUTER[13], OUTER[14]);
  bay(out, F, 6.4, 3.3, 7.3, 1.3, 0.9, WHITE, detail);
  bay(out, wallFace(OUTER[12], OUTER[13]), 2.6, 0, H.wall, 2.2, 0.7, null, detail);
  // Stone band over the ground floor, plinth.
  sweep(out, 'trim', OUTER, [[0.09, FOOT], [0.09, 0.4], [0, 0.5]], WORN);
  if (detail > 2) for (const [i, y] of [[12, 6.7], [13, 6.7], [11, 6.7], [15, 6.7], [18, 6.7], [44, 4.4], [45, 4.4]]) stud(out, 'brick', wallFace(...at(i)), 0, wallFace(...at(i)).length, y, y + 0.28, 0, 0.09, RED, { bottom: true });
}
/** A canted bay: three faces, in brick (color null) or white timber. */
function bay(out, F, u, y, Y, half, d, color, detail) {
  const P = (v, e) => {
    const p = F.P(v, 0, e);
    return [p[0], p[2]];
  };
  const path = [P(u - half - 0.5, 0), P(u - half + 0.2, d), P(u + half - 0.2, d), P(u + half + 0.5, 0)];
  const [slot, tint] = color ? ['trim', color] : ['brick', BRICK];
  wallRun(out, slot, path, color ? y : FOOT, Y, tint);
  if (color) {
    cap(out, 'lead', path, Y, LEAD);
    cap(out, slot, path, y, tint, { down: true });
    sweep(out, slot, path, [[0, Y - 0.4], [0.14, Y - 0.3], [0.14, Y], [0, Y]], tint, { closed: false });
  } else {
    parapet(out, path, Y, detail, { step: 1.6 });
    cap(out, 'lead', path, Y - 0.1, LEAD);
  }
  for (const i of range(3)) {
    const G = wallFace(path[i], path[i + 1]);
    for (const [v, h] of color ? [[y + 0.7, 2.4]] : [[4.1, 2.1], [7.4, 1.7]]) win(out, G, G.length / 2, v, G.length - (color ? 0.35 : 0.8), h, detail, { color: WHITE, glass: GLASS, bar: WHITE, bars: i === 1 ? [color ? 2 : 4, 3] : [1, 3], frame: 0.1, depth: 0.08, shadow: SHADE });
  }
}
/** The gatehouse: two octagonal turrets, clock, stacked windows, Tudor gate. */
function gatehouse(out, detail) {
  const [x0, x1, z0, z1] = [-19.2, -9.4, 22.6, 34.4],
    top = 17,
    r = 1.95,
    t = Math.PI / 8;
  extrude(out, 'brick', rect(x0 + 1, z0, x1 - 1, z1 - 0.6), FOOT, top, GATE, { topSlot: 'lead', topColor: LEAD });
  parapet(out, rect(x0 + 1, z0, x1 - 1, z1 - 0.6), top, detail, { closed: true, color: GATE, step: 1.7 });
  const towers = [[x0 + 1.5, z1 - 0.9], [x1 - 1.5, z1 - 0.9], [x0 + 1.3, z0 + 0.6], [x1 - 1.3, z0 + 0.6]];
  for (const [i, c] of towers.entries()) {
    const head = i < 2 ? 19.4 : 18.4,
      R = i < 2 ? r : 1.6;
    lathe(out, 'brick', c, [[FOOT, R, R], [head, R, R]], 8, GATE, { capTop: false, rotation: t });
    const path = range(8).map((k) => {
      const a = t - (k * Math.PI) / 4;
      return [c[0] + (R + 0.14) * Math.sin(a), c[1] + (R + 0.14) * Math.cos(a)];
    }).reverse();
    if (detail < 2) lathe(out, 'brick', c, [[head, R + 0.15, R + 0.15], [head + 1.3, R + 0.15, R + 0.15]], 8, GATE, { rotation: t });
    else {
      lathe(out, 'trim', c, [[head - 0.25, R, R], [head - 0.1, R + 0.14, R + 0.14], [head, R + 0.14, R + 0.14]], 8, WORN, { capTop: false, rotation: t });
      parapet(out, path, head, detail, { closed: true, color: GATE, h: 0.7, m: 0.75, step: 1.5, thick: 0.3, string: false });
      cap(out, 'lead', path, head + 0.1, LEAD);
    }
    if (i > 1 || detail < 1) continue;
    for (const [k, turn] of [[0, 0], [1, i ? 45 : -45]])
      for (const y of k ? [6.4, 12.4] : [2.9, 6.6, 9.8, 13, 16.6]) {
        const F = tangent(c, R * Math.cos(t), turn);
        if (detail < 2) { if (!k) flat(out, 'glass', F, -0.4, 0.4, y, y + 1.1, 0.12, GLASS); continue; }
        win(out, F, 0, y, 0.7, 1.15, detail, { color: STONE, glass: GLASS, bar: WHITE, bars: [1, 1], frame: 0.24, depth: 0.07, shadow: SHADE });
      }
    if (detail > 1) {
      // Weathered stone shafts at the foot of the turrets.
      for (const s of [-1, 1]) {
        const [x, z] = [c[0] + s * 1.5, c[1] + 1.55];
        block(out, 'trim', x - 0.24, z - 0.3, x + 0.24, z + 0.3, FOOT, 3.9, STONE);
        lathe(out, 'trim', [x, z], [[3.9, 0.36, 0.36], [4.15, 0.36, 0.36], [5.1, 0, 0]], 4, STONE, { rotation: Math.PI / 4 });
      }
    }
  }
  const F = facade([x0 + 1, z1 - 0.6], [1, 0]),
    m = (x1 - x0 - 2) / 2;
  if (detail < 2) flat(out, 'glass', F, m - 1.5, m + 1.5, 0, 3.6, 0.13, DOOR);
  else {
    const A = tudor(m, 1.65, 0, 2.7, 1.3, detail > 2 ? 6 : 2),
      O = tudor(m, 2.05, 0, 2.7, 1.75, detail > 2 ? 6 : 2);
    pane(out, 'trim', F, A, 0.04, DOOR);
    reveal(out, 'trim', F, O, A, 0.24, 0.24, STONE);
    if (detail > 2) {
      reveal(out, 'trim', F, O, O, 0, 0.24, STONE);
      reveal(out, 'trim', F, A, A, 0.24, 0.04, WORN);
      for (const k of range(7)) flat(out, 'trim', F, m - 1.5 + k * 0.5 - 0.04, m - 1.5 + k * 0.5 + 0.04, 0.1, 2.6, 0.08, k === 3 ? BLACK : rgb('31414f'));
      flat(out, 'trim', F, m - 1.6, m + 1.6, 1.4, 1.52, 0.1, rgb('31414f'));
    }
  }
  // Windows over the gate and the clock on its lozenge.
  for (const [y, w, h] of [[5.6, 2.5, 2.1], [10.2, 2, 1.25], [12.2, 1.9, 1.15]]) win(out, F, m, y, w, h, detail, { color: STONE, glass: GLASS, bar: WHITE, bars: [3, 1], frame: 0.32, depth: 0.12, shadow: SHADE });
  const D = (R, d, slot, color, n = 4, dy = 0) => pane(out, slot, F, ring(m, 15.6 + dy, R, R, n), d, color);
  D(1.55, 0.13, 'trim', GOLD);
  if (detail > 0) D(1.42, 0.16, 'trim', BLUE);
  D(0.98, 0.2, 'trim', WHITE, pick(detail, 6, 8, 12, 24));
  if (detail > 2) {
    D(0.62, 0.23, 'trim', rgb('d9d6cb'), 24);
    for (const k of range(12)) {
      const a = (k * Math.PI) / 6,
        q = (R, s) => [m + R * Math.sin(a) + s * 0.035 * Math.cos(a), 15.6 + R * Math.cos(a) - s * 0.035 * Math.sin(a)];
      pane(out, 'trim', F, [q(0.68, 1), q(0.68, -1), q(0.92, -1), q(0.92, 1)].reverse(), 0.24, BLACK);
    }
    for (const [a, l, w] of [[5.2, 0.55, 0.05], [0.9, 0.8, 0.035]]) {
      const q = (R, s) => [m + R * Math.sin(a) + s * w * Math.cos(a), 15.6 + R * Math.cos(a) - s * w * Math.sin(a)];
      pane(out, 'trim', F, [q(-0.12, 1), q(-0.12, -1), q(l, -1), q(l, 1)].reverse(), 0.27, BLACK);
    }
  }
  if (detail > 1) for (const y of [4.95, 9.2]) stud(out, 'trim', F, 0.9, 2 * m - 0.9, y, y + 0.22, 0, 0.12, WORN, { bottom: true });
  // Little doors beside the gate.
  if (detail > 1)
    for (const [a, b] of [[[-23.4, 33.55], [-19.2, 33.4]], [[-9.4, 33.1], [-5.4, 32.95]]]) {
      const G = wallFace(a, b);
      stud(out, 'brick', G, 0, G.length, FOOT, 3.5, 0, 0.55, GATE);
      const Q = tudor(G.length / 2, 0.75, 0, 1.6, 0.7, detail > 2 ? 4 : 2),
        R1 = tudor(G.length / 2, 1.05, 0, 1.6, 1.05, detail > 2 ? 4 : 2);
      pane(out, 'trim', G, Q, 0.58, DOOR);
      reveal(out, 'trim', G, R1, Q, 0.68, 0.68, STONE);
      if (detail > 2) reveal(out, 'trim', G, R1, R1, 0.55, 0.68, STONE);
    }
  // Bell turret with its vane behind the clock.
  const c = [-14.3, 28];
  lathe(out, 'trim', c, detail > 1 ? [[top, 1.05, 1.05], [18.2, 1.05, 1.05], [18.2, 0.8, 0.8], [20.2, 0.8, 0.8], [20.3, 1.1, 1.1], [20.5, 1.1, 1.1]] : [[top, 0.95, 0.95], [20.5, 0.95, 0.95]], 8, WHITE, { capTop: false });
  lathe(out, 'lead', c, [[20.5, 1.1, 1.1], [21.3, 0.8, 0.8], [21.9, 0.25, 0.25], [22.4, 0, 0]], 8, LEAD);
  if (detail > 1) {
    for (const k of range(4)) flat(out, 'glass', tangent(c, 0.8 * Math.cos(t), k * 90), -0.22, 0.22, 18.5, 19.9, 0.05, BLACK);
    beam(out, 'trim', [c[0], 22.2, c[1]], [c[0], 24.6, c[1]], 0.12, 0.12, GOLD);
    for (const d of [1, -1]) face(out, 'trim', [[c[0] - 0.9, 24, c[1]], [c[0] + 0.7, 24, c[1]], [c[0] + 0.7, 24.5, c[1]], [c[0] - 0.9, 24.35, c[1]]], [0, 0, d], GOLD);
  }
}
/** The Chapel Royal west of the gatehouse: its great window of many lights and a higher roof. */
function chapel(out, detail) {
  const F = wallFace([-4.2, 32.9], [7.4, 32.5]);
  hipRoof(out, 'lead', -3.6, -13, 11.4, 31.4, H.wall + 0.6, 13.6, LEAD, { over: 0, thick: 0.8 });
  if (detail < 2) return flat(out, 'glass', F, 3.2, 8.4, 2.6, 7.9, 0.12, GLASS);
  const [a, b, y, Y] = [3, 8.6, 2.4, 8.2];
  stud(out, 'trim', F, a - 0.35, b + 0.35, y - 0.4, y, 0, 0.3, STONE, { bottom: true });
  stud(out, 'trim', F, a - 0.35, b + 0.35, Y, Y + 0.35, 0, 0.26, STONE, { bottom: true });
  flat(out, 'glass', F, a, b, y, Y, 0.04, GLASS);
  const n = 6;
  for (const k of range(n + 1)) {
    const u = a + ((b - a) * k) / n,
      w = k % n ? 0.09 : 0.3;
    stud(out, 'trim', F, u - w, u + w, y, Y, 0, 0.2, k % n ? WORN : STONE, { top: false });
  }
  for (const v of [4.3, 6.2]) flat(out, 'trim', F, a, b, v - 0.09, v + 0.09, 0.17, WORN);
  if (detail > 2)
    for (const k of range(n)) for (const v of [4.21, 6.11, Y]) {
      const u = a + ((b - a) * (k + 0.5)) / n,
        h = (b - a) / n / 2 - 0.09;
      pane(out, 'trim', F, [[u - h, v], [u, v], [u - h, v - 0.4]].reverse(), 0.12, WORN);
      pane(out, 'trim', F, [[u, v], [u + h, v], [u + h, v - 0.4]].reverse(), 0.12, WORN);
    }
}
/** The walk on Marlborough Road, the turret at its end, the arcade across Friary Court. */
function walks(out, detail) {
  const [a, b, c] = [[-30.9, -18.9], [-49.3, -19.1], [-49.6, 11.7]];
  const y = H.walk;
  if (detail < 2) block(out, 'brick', -49.5, -19, -46, 11.8, FOOT, y, BRICK, { topSlot: 'lead', topColor: LEAD });
  walk(out, b, c, 7, detail, { lead: 0.6, tail: 0.4 });
  walk(out, c, [-46.3, 11.8], 1, detail);
  walk(out, a, b, 3, detail, { lead: 7.2, tail: 0.5 });
  cap(out, 'lead', [[-49.5, -19], [-49.5, 11.8], [-46.2, 11.8], [-46, -16.6], [-42, -16.6], [-31, -18.9]], y - (detail > 1 ? 0.05 : 0), LEAD);
  if (detail > 1) cap(out, 'trim', [[-49.5, -19], [-49.5, 11.8], [-46.2, 11.8], [-46, -16.6], [-42, -16.6], [-31, -18.9]], y - 0.35, WHITE, { down: true });
  parapet(out, [a, b, c, [-46.3, 11.8]], y, detail, { color: BRICK, h: 0.55, m: 0.55 });
  // Polygonal turret where the walk ends.
  const t = Math.PI / 8,
    q = [-46.2, 14.2];
  lathe(out, 'brick', q, [[FOOT, 2.5, 2.5], [H.wall + 0.6, 2.5, 2.5]], 8, RED, { capTop: false, rotation: t });
  lathe(out, 'trim', q, [[H.wall + 0.6, 2.5, 2.5], [H.wall + 0.8, 2.7, 2.7], [H.wall + 1, 2.7, 2.7]], 8, WORN, { capTop: false, rotation: t });
  const ringOf = range(8).map((k) => [q[0] + 2.7 * Math.sin(t + (k * Math.PI) / 4), q[1] + 2.7 * Math.cos(t + (k * Math.PI) / 4)]);
  parapet(out, ringOf, H.wall + 1, detail, { closed: true, color: RED, step: 1.9, string: false, thick: 0.35 });
  cap(out, 'lead', ringOf, H.wall + 1, LEAD);
  if (detail > 1) for (const [turn, v] of [[-90, 6.4], [-45, 6.4], [-90, 8.7], [-135, 2.4]]) win(out, tangent(q, 2.5 * Math.cos(t), turn), 0, v, 0.75, 1.2, detail, { color: STONE, glass: GLASS, bar: WHITE, bars: [1, 1], frame: 0.22, depth: 0.07, shadow: SHADE });
  // Arcade before the state rooms at the back of Friary Court.
  const [p0, p1] = [[-5.2, -42.7], [-5.3, -20]];
  if (detail < 2) block(out, 'brick', -5.3, -42.6, -2.4, -20, FOOT, y, BRICK, { topSlot: 'lead', topColor: LEAD });
  walk(out, p0, p1, 4, detail, { lead: 2, tail: 2 });
  cap(out, 'lead', [[-5.3, -42.7], [-5.3, -20], [-2.4, -20], [-2.4, -42.5]], y - 0.05, LEAD);
  parapet(out, [p0, p1], y, detail, { color: BRICK, h: 0.55, m: 0.55 });
  // Proclamation bay and projecting bays of the north range of the court.
  for (const x of [-26, -12]) {
    const r = [[x - 2.6, -20.4], [x - 2.6, -23.3], [x + 2.6, -23.2], [x + 2.6, -20.3]].reverse();
    wallRun(out, 'brick', r, FOOT, H.wall, RED);
    cap(out, 'lead', r, H.wall - 0.1, LEAD);
    parapet(out, r, H.wall, detail, { color: RED });
    if (detail > 0) sashes(out, r[1], r[2], detail, { rows: [[1.2, 2.2, 1.3], [5.4, 3.4, 1.4]], from: 0.6, to: 4.6, step: 4 });
  }
  if (detail < 2) return;
  // Iron rail between court and road.
  const R = facade([-41.2, -46.7], [0, 1]);
  stud(out, 'trim', R, 0.2, 27.6, 1, 1.07, -0.03, 0.03, BLACK, { bottom: true });
  stud(out, 'trim', R, 0.2, 27.6, 0.2, 0.26, -0.03, 0.03, BLACK, { bottom: true });
  if (detail > 2) for (const k of range(70)) for (const s of [1, -1]) flat(out, 'trim', facade([-41.2, s > 0 ? -46.5 + k * 0.39 : -46.44 + k * 0.39], [0, s]), 0, 0.06, FOOT, 1.2, 0, BLACK);
}
/** Later buildings in the courts and the low garden wing. */
function lesser(out, detail) {
  const small = [
    [[[44.8, -24.4], [25.1, -25], [25.5, -30.1], [31.8, -35.9], [39.6, -35.3], [44.8, -29.4]].reverse(), 6.4],
    [[[67.8, -0.2], [68.4, 14.9], [81.1, 14.3], [80.5, -0.4]], H.low],
    [[[-35.3, -61], [-35.4, -57], [-25.9, -56.8], [-25.9, -60.8]], 4.6],
    [[[-40.7, -63], [-40.7, -57], [-35.3, -57], [-35.3, -63]], 6.2],
    [[[-43.9, -72.5], [-44.2, -57.1], [-40.7, -57], [-40.4, -72.5]], 5],
  ];
  small.forEach(([plan, y], i) => {
    extrude(out, 'brick', plan, FOOT, y, i ? BROWN : BRICK, { topSlot: 'lead', topColor: LEAD });
    if (detail < 1) return;
    parapet(out, plan, y, Math.min(detail, i < 2 ? 3 : 1), { closed: true, color: BROWN, h: 0.45, m: 0.45, string: false });
    plan.forEach((p, k) => {
      const q = plan[(k + 1) % plan.length];
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 4) sashes(out, p, q, detail, { rows: y > 5.5 ? [[1, 1.7], [y - 2.4, 1.5]] : [[1.1, 1.9]], step: 3.6, from: 0.8, to: Math.hypot(q[0] - p[0], q[1] - p[1]) - 0.8 });
    });
  });
  hipRoof(out, 'slate', 27.4, -30, 43.4, -25.6, 6.4, 8, SLATE, { over: 0, thick: 0 });
  // Carriage way from Ambassadors' Court into Engine Court.
  const F = wallFace([47.1, -5.3], [50.4, -5.3]);
  if (detail > 0) {
    flat(out, 'glass', F, 0.4, 2.9, 0, 3.6, 0.12, BLACK);
    flat(out, 'glass', wallFace([50.3, -24.1], [47, -24.3]), 0.4, 2.9, 0, 3.6, 0.12, BLACK);
    flat(out, 'glass', wallFace([-16, -2.2], [-12.4, -2.2]), 0, 0.1, 0, 0.1, 0.1, BLACK);
  }
  // Gate from Colour Court to the great gatehouse.
  const G = facade([-9.8, 21.5], [-1, 0]);
  const A = tudor(4.5, 1.7, 0, 2.6, 1.2, detail > 2 ? 5 : 2);
  if (detail > 1) {
    pane(out, 'trim', G, A, 1.02 - 1, DOOR);
  }
}
function build(out, detail) {
  ranges(out, detail);
  windows(out, detail);
  gatehouse(out, detail);
  chapel(out, detail);
  walks(out, detail);
  lesser(out, detail);
}
/** From far off: the ranges round their courts, the gatehouse and the roofs. */
function skyline(out) {
  const plain = (r) => r.filter((p, i, l) => i === 0 || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 4);
  wallRun(out, 'brick', [...OUTER, OUTER[0]], FOOT, H.top, BRICK);
  for (const c of [COLOUR, ENGINE]) wallRun(out, 'brick', [...c, c[0]], FOOT, H.top, RED);
  cap(out, 'lead', OUTER, H.top, LEAD, { holes: [COLOUR, ENGINE] });
  for (const i of [0, 3, 4, 5, 7, 9, 13]) hipRoof(out, 'slate', ...ROOFS[i], H.top, H.top + 2.2, SLATE, { over: 0, thick: 0 });
  block(out, 'brick', -18.2, 22.6, -10.4, 33.8, H.top - 0.2, 18.4, GATE, { topSlot: 'lead', topColor: LEAD });
  for (const x of [-17.7, -10.9]) {
    lathe(out, 'brick', [x, 33.5], [[FOOT, 2, 2], [20.8, 2, 2]], 6, GATE);
    lathe(out, 'brick', [x, 23.2], [[H.top - 0.2, 1.6, 1.6], [19.6, 1.6, 1.6]], 5, GATE);
  }
  lathe(out, 'trim', [-14.3, 28], [[18.4, 1, 1], [20.6, 1, 1], [22.4, 0, 0]], 5, WHITE);
  const F = facade([-18.2, 33.8], [1, 0]);
  pane(out, 'trim', F, ring(3.9, 15.6, 1.5, 1.5, 4), 0.3, STONE);
  block(out, 'brick', -49.5, -19, -46, 11.8, FOOT, 5.8, BRICK, { topSlot: 'lead', topColor: LEAD });
  block(out, 'brick', -43.8, -72.5, -40.4, -57, FOOT, 5, BROWN);
  block(out, 'brick', 67.8, -0.2, 80.8, 14.6, FOOT, H.low, BROWN, { topSlot: 'lead', topColor: LEAD });
  for (const [i, ys] of [[12, [4.1, 7.4]], [15, [4.1, 7.4]], [44, [1.4, 5.6]], [1, [1.4, 6.3]], [9, [7]]]) {
    const G = wallFace(OUTER[i], OUTER[i + 1]);
    for (const y of ys) flat(out, 'glass', G, 1, G.length - 1, y, y + 1.6, 0.25, rgb('77665a'));
  }
  for (const i of [0, 4, 10, 12, 20, 22, 24]) stack(out, STACKS[i], 0, H.top - 0.1);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'trim', 'slate', 'lead', 'glass'] });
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
