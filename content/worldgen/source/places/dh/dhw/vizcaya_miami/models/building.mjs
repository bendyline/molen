/**
 * Vizcaya in Miami (1914-1922), James Deering's winter villa on Biscayne Bay: a white stucco block round a glazed court under
 * clay-tiled hipped roofs, two corner towers on the bay with the arched loggia and the curved gable between them, the bay terrace
 * on its red-paneled retaining wall, the quay with its landing, the stone barge moored in stone off it, and to the south the garden
 * stairs, the parterres, the lawn island between two clipped rows of live oaks and the casino on the mound.
 *
 * Frame (footprint.json): +X south-east toward the bay, +Z south-west down the garden's axis, the origin in the court; Y 0 is the
 * leveled ground of quay and garden, half a meter over the World's bay. Plan off the 2021-2023 public orthophotos and the mapped outlines,
 * heights scaled from photographs and the mapped height. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  spire,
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
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h, r * 0.5, r * 0.5]], 3, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.76, r, r], [y + h * 0.84, r * 0.45, r * 0.45], [y + h * 0.92, r * 0.55, r * 0.55], [y + h, r * 0.15, r * 0.15]], 5, color);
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A pierced parapet standing on a wall head, its face `d` out: dark piercings in the front from the street level up. */
function rail(out, F, a, b, y, Y, d, detail, color, dark, { thick = 0.3, slot = 'trim', step = 1.1 } = {}) {
  if (detail < 3) {
    flat(out, slot, F, a, b, y, Y, d, color);
    quad4(out, slot, F.P(b, y, d - thick), F.P(a, y, d - thick), F.P(a, Y, d - thick), F.P(b, Y, d - thick), color);
    quad4(out, slot, F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, d - thick), F.P(a, Y, d - thick), color);
    if (detail < 2) return;
  } else fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const n = Math.max(1, Math.round((b - a) / (detail > 2 ? step : step * 4))),
    s = (b - a) / n,
    h = Y - y;
  for (const i of range(n)) {
    const u = a + s * (i + 0.5);
    if (detail < 3) flat(out, slot, F, u - s * 0.38, u + s * 0.38, y + h * 0.25, Y - h * 0.22, d + 0.05, dark);
    else pane(out, slot, F, [[u - s * 0.36, y + h * 0.5], [u, Y - h * 0.14], [u + s * 0.36, y + h * 0.5], [u, y + h * 0.16]], d + 0.05, dark);
  }
}
/** A string course: a molding with its underside up close, a strip of its color from the street. */
const course = (out, F, a, b, y, Y, d, detail, color, slot = 'trim') =>
  detail > 2 ? stud(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true }) : detail > 1 ? flat(out, slot, F, a, b, y, Y, 0.14, color) : null;
/** Joint or glazing lines on a flat convex polygon (3D points): families of parallel strips at the given angles (radians from the
 * polygon's own level direction), `step` apart, lifted off the surface. */
function lattice(out, slot, pts, dir, { step = 3, angles = [0, Math.PI / 2], width = 0.14, color, lift = 0.05, phase = 0.5 }) {
  const sub = (a, b) => a.map((v, k) => v - b[k]),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unit = (a) => a.map((v) => v / Math.hypot(...a));
  let n = [0, 0, 0];
  for (let i = 1; i + 1 < pts.length; i++) n = n.map((v, k) => v + cross(sub(pts[i], pts[0]), sub(pts[i + 1], pts[0]))[k]);
  n = unit(n);
  if (dot(n, dir) < 0) n = n.map((v) => -v);
  const u = Math.hypot(n[0], n[2]) > 0.01 ? unit([n[2], 0, -n[0]]) : [1, 0, 0],
    v = cross(n, u),
    o = pts[0].map((c, k) => c + n[k] * lift);
  const P = pts.map((p) => [dot(sub(p, pts[0]), u), dot(sub(p, pts[0]), v)]);
  for (const a of angles) {
    const d = [Math.cos(a), Math.sin(a)],
      e = [-d[1], d[0]];
    const S = P.map((p) => p[0] * e[0] + p[1] * e[1]);
    const lo = Math.min(...S),
      hi = Math.max(...S),
      count = Math.max(1, Math.round((hi - lo) / step));
    for (let i = 0; i < count; i++) {
      const s = lo + ((hi - lo) * (i + phase)) / count;
      if (s < lo + width || s > hi - width) continue;
      const T = [];
      for (let j = 0; j < P.length; j++) {
        const [p, q] = [P[j], P[(j + 1) % P.length]],
          [m, w] = [S[j] - s, S[(j + 1) % P.length] - s];
        if (m > 0 !== w > 0) T.push(((p[0] * d[0] + p[1] * d[1]) * w - (q[0] * d[0] + q[1] * d[1]) * m) / (w - m));
      }
      if (T.length < 2) continue;
      T.sort((x, y) => x - y);
      const [t0, t1] = [T[0], T.at(-1)];
      if (t1 - t0 < width * 2) continue;
      const at = (t, r) => o.map((c, k) => c + u[k] * (d[0] * t + e[0] * (s + r)) + v[k] * (d[1] * t + e[1] * (s + r)));
      face(out, slot, [at(t0, -width / 2), at(t1, -width / 2), at(t1, width / 2), at(t0, width / 2)], n, color);
    }
  }
}
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  turf: { slot: 'foundation', graph: 'stucco', roughness: 1 },
};

const STUCCO = rgb('e6dccd'),
  WARM = rgb('d9cbb4');
const STONE = rgb('bdb4a3'),
  GREY = rgb('9f9789'),
  PAVE = rgb('cbc3b4'),
  SHADE = rgb('6f685c'),
  BARGE = rgb('c6bfb1'),
  WET = rgb('7f796c'),
  GAP = rgb('8f897c');
const CLAY = rgb('9a6a58'),
  RED = rgb('a96b5a');
const PANE = rgb('2f3b41'),
  BLUE = rgb('6f97a6'),
  SKY = rgb('6d8a90'),
  WATER = rgb('3a5250'),
  POOL = rgb('5fa9a6');
const LAWN = rgb('7e8563'),
  HEDGE = rgb('545f3f'),
  OAK = rgb('5b6343'),
  BARK = rgb('6e6354');

const FLOOR = 2.4,
  DECK = 2.2,
  PAVED = 0.3,
  EAVE = 15.3;

/** A flat-topped slab over a plan ring; its walls may have their own color. */
const slab = (out, slot, ring, y, Y, { color, wallColor = color, holes = [] }) =>
  extrude(out, slot, ring, y, Y, wallColor, { holes, topColor: color });

/** Rough corner stones up one arris of a block: long and short by turns. */
function quoins(out, x, z, sx, sz, y, Y, L) {
  if (L < 1) return;
  const e = 0.12;
  if (L < 3) {
    block(out, 'trim', Math.min(x + sx * e, x - sx * 0.8), Math.min(z + sz * e, z - sz * 0.8), Math.max(x + sx * e, x - sx * 0.8), Math.max(z + sz * e, z - sz * 0.8), y, Y, STONE, { top: false });
    return;
  }
  const n = Math.round((Y - y) / 0.62);
  for (const i of range(n)) {
    const a = i % 2 ? 1.05 : 0.6,
      b = i % 2 ? 0.6 : 1.05,
      lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 0.9)) / n;
    block(out, 'trim', Math.min(x + sx * e, x - sx * a), Math.min(z + sz * e, z - sz * b), Math.max(x + sx * e, x - sx * a), Math.max(z + sz * e, z - sz * b), lo, hi, i % 3 ? STONE : GREY, { bottom: true });
  }
}

/** A stucco block under a hipped clay roof with bracketed eaves. */
function wing(out, x0, z0, x1, z1, Y, R, L, { corners = [], y = -1.2, over = 1.1, base = true } = {}) {
  block(out, 'wall', x0, z0, x1, z1, y, Y, STUCCO, { top: false });
  hipRoof(out, 'roof', x0, z0, x1, z1, Y + 0.1, R, CLAY, { over, thick: 0.3 });
  if (L > 1) {
    const path = rect(x0, z0, x1, z1);
    sweep(out, 'trim', path, [[0.02, Y - 0.75], [0.16, Y - 0.7], [0.16, Y - 0.2], [0.5, Y - 0.2]], STONE);
    if (base) sweep(out, 'trim', path, [[0.15, y], [0.15, FLOOR + 0.5], [0, FLOOR + 0.6]], STONE);
    if (L > 2) for (const i of range(4)) brackets(out, wallFace(path[i], path[(i + 1) % 4]), Y - 0.2, 0.3, 0.16, 0.85, 0.95, 0.2, WARM);
  }
  for (const [x, z] of corners) quoins(out, x > 0 ? x1 : x0, z > 0 ? z1 : z0, x, z, y, Y - 0.7, L);
}

/** Plain framed window; the small ones under the eaves have no hood. */
const pic = (out, F, u, low, w, h, L, o = {}) => win(out, F, u, low, w, h, L, { color: STONE, glass: PANE, frame: 0.2, bars: [1, 1], bar: GREY, ...o });

/** A chimney with its little tiled hat. */
function chimney(out, x, z, y, Y, L) {
  if (!L) return;
  block(out, 'wall', x - 0.55, z - 0.45, x + 0.55, z + 0.45, y, Y, STUCCO);
  if (L < 2) return;
  block(out, 'trim', x - 0.75, z - 0.65, x + 0.75, z + 0.65, Y - 0.05, Y + 0.18, STONE, { bottom: true });
  hipRoof(out, 'roof', x - 0.5, z - 0.4, x + 0.5, z + 0.4, Y + 0.55, Y + 0.95, CLAY, { over: 0.15, thick: 0.1 });
  if (L > 2) block(out, 'wall', x - 0.4, z - 0.3, x + 0.4, z + 0.3, Y + 0.18, Y + 0.5, SHADE, { top: false });
}

/** One of the two towers on the bay: four storeys, the top row of small windows under the eaves. */
function bayTower(out, z0, z1, s, L) {
  const x0 = 9.8,
    x1 = 22.3,
    T = 19.3;
  wing(out, x0, z0, x1, z1, T, 22, L, { corners: [[1, 1], [1, -1], [-1, s]], over: 1 });
  if (!L) return;
  const [S, E, N] = sides((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2);
  const side = s > 0 ? S : N;
  for (const u of [-2.9, 0, 2.9]) pic(out, E, u, 16.1, u ? 1.35 : 1, u ? 1.7 : 1.3, L);
  pic(out, E, 0, 9.7, 1.8, 3.5, L, { hood: 'slab', bars: [1, 2] });
  pic(out, E, 0, FLOOR + 0.4, 2, 3.5, L, { hood: 'gable', bars: [1, 2] });
  if (L > 1) {
    stud(out, 'trim', E, -1.7, 1.7, 9.1, 9.35, 0, 0.95, STONE, { bottom: true });
    const p = [E.P(-1.7, 0, 0.05), E.P(-1.7, 0, 0.95), E.P(1.7, 0, 0.95), E.P(1.7, 0, 0.05)].map((q) => [q[0], q[2]]);
    balustrade(out, p, 9.35, 0.95, L, { color: STONE, dark: SHADE, thick: 0.15, step: 0.3, every: 5 });
  }
  for (const u of [-3.4, 0, 3.4]) pic(out, side, u, 16.1, u ? 1.35 : 1, u ? 1.7 : 1.3, L);
  for (const u of [-3.1, 3.1]) {
    pic(out, side, u, 9.9, 1.5, 2.9, L, { hood: 'slab' });
    pic(out, side, u, FLOOR + 1, 1.5, 2.6, L, { hood: 'gable' });
  }
  chimney(out, 12.6, s > 0 ? z0 + 2 : z1 - 2, 19, 22.6, L);
}

/** The bay front between the towers: three arches, the balcony loggia, the attic and its curved gable. */
function bayFront(out, L) {
  const x = 19.5,
    z0 = -12.8,
    z1 = 9.6,
    m = -1.6,
    H = 11.6;
  const F = facade([x, m], [0, -1]);
  block(out, 'wall', 10, z0, x, z1, -1.2, H, STUCCO, { topSlot: 'roof', topColor: CLAY });
  hipRoof(out, 'roof', 11.5, z0, 17.6, z1, 12.6, 14.6, CLAY, { over: 0.2, thick: 0.9 });
  // Attic parapet with its vases, and the gable's curved outline.
  stud(out, 'wall', F, -11.2, 11.2, H, H + 1.5, -0.5, 0, STUCCO);
  face(out, 'wall', [F.P(-11.2, H, -0.5), F.P(11.2, H, -0.5), F.P(11.2, H + 1.5, -0.5), F.P(-11.2, H + 1.5, -0.5)], [-1, 0, 0], STUCCO);
  const half = L > 1 ? [[4.6, H + 1.5], [4.5, H + 2.2], [4, H + 2.4], [3.7, H + 2.9], [3.7, H + 3.7], [2.9, H + 4.5], [1.5, H + 5.1], [0, H + 5.3]] : [[4.6, H + 1.5], [3.7, H + 3.7], [0, H + 5.3]];
  const crown = [...half.map(([u, y]) => [-u, y]), ...half.slice(0, -1).reverse()];
  for (const [d, dir] of [[0.05, 1], [-0.6, -1]]) face(out, 'wall', crown.map(([u, y]) => F.P(u, y, d)), [dir, 0, 0], STUCCO);
  for (const i of range(crown.length - 1)) {
    const [a, b] = [crown[i], crown[i + 1]],
      o = L > 1 ? 0.3 : 0;
    const n = [0, 1, 0];
    if (Math.abs(a[0] - b[0]) < 0.01) face(out, 'trim', [F.P(a[0], a[1], 0.05), F.P(b[0], b[1], 0.05), F.P(b[0], b[1], -0.6), F.P(a[0], a[1], -0.6)], [0, 0, a[0] > 0 ? -1 : 1], STONE);
    else face(out, 'trim', [F.P(a[0], a[1], 0.05 + o), F.P(b[0], b[1], 0.05 + o), F.P(b[0], b[1], -0.6), F.P(a[0], a[1], -0.6)], n, STONE);
    if (o) face(out, 'trim', [F.P(a[0], a[1], 0.05 + o), F.P(b[0], b[1], 0.05 + o), F.P(b[0], b[1] - 0.3, 0.05 + o), F.P(a[0], a[1] - 0.3, 0.05 + o)], [1, 0, 0], STONE);
  }
  const arches = [-3.55, 0, 3.55];
  if (L < 2) {
    for (const u of arches) flat(out, 'glass', F, u - 1.35, u + 1.35, FLOOR + 0.2, FLOOR + 4.7, 0.1, BLUE);
    if (L) for (const u of [-8.6, -5.4, 5.4, 8.6]) flat(out, 'glass', F, u - 0.75, u + 0.75, 8.3, 10.6, 0.1, PANE);
    if (L) flat(out, 'glass', F, -1.1, 1.1, 8, 11.2, 0.12, PANE);
    return;
  }
  course(out, F, -11.2, 11.2, H - 0.35, H, 0.3, L, STONE);
  course(out, F, -11.2, 11.2, H + 1.3, H + 1.55, 0.2, L, STONE);
  course(out, F, -11.2, 11.2, 7.1, 7.4, 0.16, L, STONE);
  for (const u of arches) {
    win(out, F, u, FLOOR + 0.05, 2.7, 4.6, L, { head: 'round', color: STONE, glass: BLUE, frame: 0.38, bars: [2, 2], bar: STONE, sill: false, depth: 0.3 });
    if (L > 2) stud(out, 'trim', F, u - 0.22, u + 0.22, FLOOR + 4.6, FLOOR + 5.3, 0.25, 0.42, STONE, { bottom: true });
  }
  for (const u of [-1.95, -1.6, 1.6, 1.95]) column(out, [x + 0.45, m - u], 0.16, FLOOR - 0.2, FLOOR + 3.1, L, { color: STONE, sides: L > 2 ? 8 : 5 });
  // The loggia over the middle arch and its balcony.
  win(out, F, 0, 7.75, 1.9, 3.3, L, { head: 'round', color: STONE, glass: PANE, frame: 0.3, bars: [0, 0], sill: false, depth: 0.35 });
  for (const s of [-1, 1]) {
    column(out, [x + 0.7, m - s * 1.45], 0.2, 7.75, 10.3, L, { color: STONE, sides: L > 2 ? 10 : 5 });
    stud(out, 'trim', F, s * 1.45 - 0.35, s * 1.45 + 0.35, 10.3, 10.75, 0, 1, STONE, { bottom: true });
  }
  pane(out, 'trim', F, bowed(1.9, 1, 6).map(([u, y]) => [u, 10.75 + y]), 0.55, STONE);
  pane(out, 'glass', F, [[-1.1, 10.4], [-0.95, 10.75], [0, 11.1], [0.95, 10.75], [1.1, 10.4]], 0.6, SHADE);
  stud(out, 'trim', F, -2.4, 2.4, 7.4, 7.7, 0, 1.4, STONE, { bottom: true });
  const p = [F.P(-2.4, 0, 0.05), F.P(-2.4, 0, 1.4), F.P(2.4, 0, 1.4), F.P(2.4, 0, 0.05)].map((q) => [q[0], q[2]]);
  balustrade(out, p, 7.7, 0.95, L, { color: STONE, dark: SHADE, thick: 0.2, step: 0.36, every: 6 });
  for (const u of [-8.7, -5.4, 5.4, 8.7]) pic(out, F, u, 8.3, 1.4, 2.3, L, { hood: 'bow' });
  for (const u of [-9, 9]) pic(out, F, u, FLOOR + 0.3, 1.4, 2.6, L, { hood: 'gable' });
  // Gable ornament: two oval windows, a cartouche between them, vases, the weathervane.
  for (const s of [-1, 1]) hoop(out, 'trim', F, s * 2.4, H + 2.6, 0.42, 0.6, 0.2, 0.2, L > 2 ? 12 : 8, STONE, 0.05);
  for (const s of [-1, 1]) pane(out, 'glass', F, ring(s * 2.4, H + 2.6, 0.42, 0.6, L > 2 ? 12 : 8), 0.12, PANE);
  stud(out, 'trim', F, -0.9, 0.9, H + 1.9, H + 3.6, 0.05, 0.25, STONE, { bottom: true });
  pane(out, 'trim', F, bowed(1.9, 0.7, 6).map(([u, y]) => [u, H + 3.9 + y]), 0.2, STONE);
  for (const u of [-10.7, -7.6, 7.6, 10.7, -4.6, 4.6]) vase(out, [x - 0.25, m - u], H + 1.55, 1.3, L, STONE);
  lathe(out, 'trim', [x - 0.3, m], [[H + 5.2, 0.35, 0.35], [H + 6, 0.12, 0.12], [H + 6.2, 0.05, 0.05], [H + 8.8, 0.03, 0.03]], 5, SHADE);
  if (L > 2) {
    stud(out, 'trim', facade([x - 0.3, m], [0, -1]), -0.7, 0.7, H + 7.4, H + 7.5, -0.04, 0.04, SHADE, { bottom: true });
    face(out, 'trim', [[x - 0.26, H + 7.7, m + 0.1], [x - 0.26, H + 8.5, m + 0.75], [x - 0.26, H + 8.6, m - 0.2]], [1, 0, 0], SHADE);
    face(out, 'trim', [[x - 0.34, H + 7.7, m + 0.1], [x - 0.34, H + 8.5, m + 0.75], [x - 0.34, H + 8.6, m - 0.2]], [-1, 0, 0], SHADE);
  }
}

/** The glazed roof over the court: a shallow pyramid on a grid. */
function court(out, L) {
  const [x0, z0, x1, z1] = [-9, -9.6, 10, 5.9],
    y = 13.4,
    Y = 16.4;
  const c = [(x0 + x1) / 2, Y, (z0 + z1) / 2];
  const q = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
  const d = [[0, 1, 0.3], [0.3, 1, 0], [0, 1, -0.3], [-0.3, 1, 0]];
  for (const i of range(4)) {
    const t = [q[i], q[(i + 1) % 4], c];
    face(out, 'glass', t, d[i], SKY);
    if (L > 1) lattice(out, 'trim', t, d[i], { step: L > 2 ? 1.35 : 2.7, width: L > 2 ? 0.14 : 0.24, color: PAVE, lift: 0.06 });
  }
}

/** The entrance front on the land side: three wide arches between two wings, the court's glass behind. */
function west(out, L) {
  const m = -1.3,
    F = facade([-11, m], [0, 1]);
  block(out, 'wall', -11, -8.2, -8.6, 5.7, -1.2, 10.9, STUCCO, { top: false });
  face(out, 'roof', [[-11, 10.9, -8.2], [-11, 10.9, 5.7], [-8.6, 12.6, 5.7], [-8.6, 12.6, -8.2]], [-0.5, 1, 0], CLAY);
  face(out, 'wall', [[-8.6, 10.9, -8.2], [-8.6, 10.9, 5.7], [-8.6, 13.5, 5.7], [-8.6, 13.5, -8.2]], [-1, 0, 0], STUCCO);
  const G = facade([-17.5, 0], [0, 1]);
  if (L) {
    for (const u of [-3.7, 0, 3.7]) {
      if (L < 2) flat(out, 'glass', F, u - 1.4, u + 1.4, FLOOR + 0.3, FLOOR + 5.2, 0.1, BLUE);
      else {
        win(out, F, u, FLOOR, 2.8, 5.4, L, { head: 'round', color: STONE, glass: rgb('33577c'), frame: 0.4, bars: [0, 0], sill: false, depth: 0.35 });
        flat(out, 'glass', F, u - 0.75, u + 0.75, FLOOR, FLOOR + 2.7, 0.09, PANE);
        course(out, F, u - 1.4, u + 1.4, FLOOR + 3.8, FLOOR + 4, 0.14, L, STONE);
      }
    }
    if (L > 1) for (const s of [-1, 1]) for (const k of [1.55, 2.15]) column(out, [-11.45, m + s * k], 0.2, FLOOR, FLOOR + 3.9, L, { color: STONE, sides: L > 2 ? 8 : 5 });
    if (L > 1) course(out, F, -6.9, 7, 10.4, 10.9, 0.35, L, STONE);
    for (const [a, b] of [[-26, -8.2], [5.7, 23.5]]) {
      const c = (a + b) / 2;
      for (const u of [-5.6, 0, 5.6]) {
        pic(out, G, c + u, FLOOR + 1, 1.3, 2.3, L, { hood: 'slab' });
        pic(out, G, c + u, 7.6, 1.2, 1.8, L);
        pic(out, G, c + u, 11.6, 1.2, 1.5, L);
      }
    }
  }
  // Steps up from the drive.
  if (L > 1) stairs(out, 'trim', F, -6.8, 6.9, 0, FLOOR, 3.4, 8, L > 2 ? 14 : 7, PAVE);
  else face(out, 'trim', [F.P(-6.8, 0, 8), F.P(6.9, 0, 8), F.P(6.9, FLOOR, 3.4), F.P(-6.8, FLOOR, 3.4)], UP, PAVE);
  block(out, 'trim', -14.4, -8.2, -11, 5.7, -1.2, FLOOR, PAVE);
}

/** The garden front: the triple door, the loggia of five openings over it, rows of small windows. */
function south(out, L) {
  if (!L) return;
  const m = 2.3,
    F = facade([m, 21], [1, 0]);
  if (L < 2) {
    flat(out, 'glass', F, -3.5, 3.5, FLOOR + 0.1, FLOOR + 4.6, 0.1, PANE);
    flat(out, 'glass', F, -4, 4, 11.4, 14, 0.1, SHADE);
  } else {
    for (const u of [-2.45, 0, 2.45]) win(out, F, u, FLOOR, 2.05, 4.6, L, { head: 'round', color: STONE, glass: PANE, frame: 0.2, bars: [1, 2], bar: STONE, sill: false, depth: 0.25 });
    stud(out, 'trim', F, -4.1, -3.7, FLOOR, FLOOR + 5.2, 0, 0.3, STONE);
    stud(out, 'trim', F, 3.7, 4.1, FLOOR, FLOOR + 5.2, 0, 0.3, STONE);
    course(out, F, -4.2, 4.2, FLOOR + 5.2, FLOOR + 5.6, 0.4, L, STONE);
    flat(out, 'glass', F, -4.3, 4.3, 11.3, 14.1, 0.06, PANE);
    for (const i of range(6)) stud(out, 'trim', F, -4.3 + i * 1.72 - 0.14, -4.3 + i * 1.72 + 0.14, 11.3, 14.1, 0, 0.28, STONE);
    stud(out, 'trim', F, -4.5, 4.5, 11, 11.3, 0, 0.45, STONE, { bottom: true });
    const p = [F.P(-4.4, 0, 0.35), F.P(4.4, 0, 0.35)].map((q) => [q[0], q[2]]);
    balustrade(out, p, 11.3, 0.9, L, { color: STONE, dark: SHADE, thick: 0.15, step: 0.32, every: 5 });
  }
  for (const u of [-7.2, 5.9]) {
    pic(out, F, u, FLOOR + 1, 1.2, 2, L);
    pic(out, F, u, 7.7, 1.2, 1.6, L);
    pic(out, F, u, 11.8, 1.2, 1.6, L);
  }
  const W = facade([-12.2, 23.5], [1, 0]);
  for (const u of [-3, 3]) pic(out, W, u, 11.8, 1.2, 1.6, L);
  pic(out, W, 3.4, 9.2, 1.2, 1.5, L);
  // The north front, on the pool side.
  const N = facade([1.5, -24.5], [-1, 0]);
  for (const u of [-6.2, -2.1, 2.1, 6.2]) {
    pic(out, N, u, 7.6, 1.2, 1.9, L);
    pic(out, N, u, 11.7, 1.2, 1.5, L);
    win(out, N, u, FLOOR, 2, 3.8, L, { head: 'round', color: STONE, glass: PANE, frame: 0.25, bars: [1, 1], bar: STONE });
  }
  const M = facade([-12.2, -26], [-1, 0]);
  for (const u of [-3, 3]) for (const y of [3.6, 7.7, 11.7]) pic(out, M, u, y, 1.2, 1.7, L);
}

/** A retaining wall: grey stone piers and copings round red stucco panels, a balustrade on it. */
function terraceWall(out, path, y, Y, L, { rail = true, step = 5.2 } = {}) {
  sweep(out, 'trim', path, [[0, y - 1.2], [0, Y]], L ? GREY : STONE, { closed: false });
  if (L) for (const i of range(path.length - 1)) {
    const F = wallFace(path[i], path[i + 1]);
    if (F.length < 3) continue;
    const n = Math.round(F.length / step);
    for (const k of range(n)) flat(out, 'wall', F, (F.length * k) / n + 0.55, (F.length * (k + 1)) / n - 0.55, y + 0.25, Y - 0.3, 0.06, RED);
  }
  if (rail) balustrade(out, offset(path, 0.1, false), Y, 1, L, { color: STONE, dark: SHADE, thick: 0.45, step: 0.55, every: 7 });
}

/** An urn on its pedestal. */
function urn(out, x, z, y, L, k = 1) {
  if (L < 2) return;
  block(out, 'trim', x - 0.5 * k, z - 0.5 * k, x + 0.5 * k, z + 0.5 * k, y, y + 1.5 * k, STONE);
  vase(out, [x, z], y + 1.5 * k, 1.5 * k, L, STONE);
}

/** Terraces, quay and landing on the bay side, the swimming pool to the north. */
function terraces(out, L) {
  cap(out, 'trim', [[22, -30.5], [22, 21], [-7, 21], [-7, 29.5], [35, 29.5], [35, -30.5]], DECK, PAVE);
  if (L > 1) for (const i of range(9)) block(out, 'trim', 22.3, -27.5 + i * 6.2, 34.4, -27.1 + i * 6.2, DECK, DECK + 0.05, STUCCO);
  terraceWall(out, [[35, 29.5], [35, 4.5]], PAVED, DECK, L);
  terraceWall(out, [[35, -11.8], [35, -30.5], [22, -30.5]], PAVED, DECK, L);
  terraceWall(out, [[8.6, 29.5], [35, 29.5]], PAVED, DECK, L);
  terraceWall(out, [[-7, 23.5], [-7, 29.5], [-4, 29.5]], PAVED, DECK, L);
  const E = facade([35, -3.6], [0, -1]);
  if (L > 1) stairs(out, 'trim', E, -8, 8, PAVED, DECK, 0, 4.2, L > 2 ? 11 : 5, PAVE);
  else face(out, 'trim', [E.P(-8, PAVED, 4.2), E.P(8, PAVED, 4.2), E.P(8, DECK, 0), E.P(-8, DECK, 0)], UP, PAVE);
  for (const [x, z] of [[35.2, 29.7], [35.2, 4.7], [35.2, -12], [35.2, -30.7]]) urn(out, x, z, PAVED + 0.6, L, 1.35);
  // The quay, its edge following the sea wall.
  const quay = [[35, -38], [35, 40], [51.6, 40], [50.4, 28], [50.4, -37], [51.4, -44], [44, -44], [40, -42]];
  slab(out, 'trim', quay, -3.4, PAVED, { color: PAVE, wallColor: WET });
  if (L > 1) {
    const edge = [[52, 40], [50.6, 28], [50.6, -37], [51.6, -44]];
    sweep(out, 'trim', edge, [[0.25, -3.4], [0.25, PAVED + 0.12], [-0.8, PAVED + 0.12], [-0.8, PAVED]], GREY, { closed: false });
    for (const z of [-34, -26, -18, 14, 22, 30]) lathe(out, 'trim', [49.4, z], [[PAVED, 0.36, 0.36], [PAVED + 0.95, 0.32, 0.32], [PAVED + 1.15, 0.1, 0.1]], 8, STONE);
    // The landing steps cut into the quay.
    block(out, 'trim', 50.4, -9.5, 54, 2.3, -3.4, -0.75, GREY);
    block(out, 'trim', 50.4, -8.3, 52.3, 1.1, -0.75, -0.2, STONE);
    // Mooring poles, striped blue and gold like Venice's.
    for (const [x, z] of [[54.5, -12], [55.4, -11], [54.5, 5.2], [55.4, 6.2], [52.4, 24], [52.4, -28]]) lathe(out, 'trim', [x, z], [[-3.4, 0.2, 0.2], [3, 0.2, 0.2], [3.4, 0, 0]], 6, BARGE);
  }
  for (const [z0, z1] of [[-37, -18.5], [12.5, 30]]) {
    block(out, 'turf', 40.4, z0, 44, z1, PAVED - 0.1, PAVED + 0.12, LAWN);
    if (L) block(out, 'turf', 36.2, z0 + 3, 38.4, z1, PAVED - 0.1, PAVED + 0.9, HEDGE);
  }
  if (L) block(out, 'turf', 36.2, 5.2, 38.4, 12.5, PAVED - 0.1, PAVED + 0.7, HEDGE);
  // The pool, half under the house, and the court beside it.
  block(out, 'trim', -4.5, -38.5, 24, -24.5, -1.2, PAVED, PAVE);
  if (L) {
    block(out, 'glass', 13, -36.8, 21.8, -24, PAVED, PAVED + 0.06, POOL);
    if (L > 1) sweep(out, 'trim', [[12.6, -24.6], [12.6, -37.2], [22, -37.2], [22, -30.5]].reverse(), [[0.2, PAVED], [0.2, PAVED + 0.5], [-0.35, PAVED + 0.5], [-0.35, PAVED]], STONE, { closed: false });
  }
}

/** The one-storey range with its walled roof terrace west of the garden stairs. */
function westRange(out, L) {
  block(out, 'wall', -17, 23.4, -10.2, 34, -1.2, 8, STUCCO, { topSlot: 'trim', topColor: PAVE });
  block(out, 'wall', -20.4, 33.2, -11, 47.6, -1.2, 5.2, WARM, { topSlot: 'trim', topColor: PAVE });
  if (!L) return;
  balustrade(out, [[-17, 23.6], [-17, 34], [-10.2, 34], [-10.2, 23.6]], 8, 1, L, { color: STONE, dark: SHADE, thick: 0.35, step: 0.5, every: 7 });
  balustrade(out, [[-20.4, 33.3], [-20.4, 47.6], [-11, 47.6], [-11, 34.1]], 5.2, 1, L, { color: STONE, dark: SHADE, thick: 0.35, step: 0.5, every: 7 });
  const S = facade([-15.7, 47.6], [1, 0]),
    E = facade([-11, 41], [0, -1]);
  for (const [F, u, w] of [[S, 0, 2.6], [E, 1.5, 2.2]]) win(out, F, u, PAVED, w, 3.6, L, { head: 'round', color: STONE, glass: SHADE, frame: 0.4, bars: [0, 0], sill: false });
  if (L < 2) return;
  for (const [F, us] of [[S, [-4.3, -2.3, 2.3, 4.3]], [E, [-6, -0.8, 4.2, 6]]]) for (const u of us) stud(out, 'trim', F, u - 0.32, u + 0.32, 0, 5.2, 0, 0.18, STONE);
  for (const F of [S, E]) course(out, F, F === S ? -4.7 : -6.6, F === S ? 4.7 : 6.8, 4.75, 5.2, 0.28, L, STONE);
  const G = facade([-10.2, 28.7], [0, -1]);
  for (const u of [-3, 0.5]) pic(out, G, u, 5.4, 1.1, 1.5, L);
  for (const [x, z] of [[-20.2, 47.4], [-11.2, 47.4], [-15.7, 47.4]]) vase(out, [x, z], 6.2, 1.3, L, STONE);
}

/** Stairs from the south terrace to the garden, planted banks beside them, the sunken secret garden to the east. */
function gardenStairs(out, L) {
  const F = facade([2.3, 29.5], [1, 0]);
  if (L > 1) {
    stairs(out, 'trim', F, -5.6, 5.6, PAVED, DECK - 0.1, 0, 10.5, L > 2 ? 12 : 6, PAVE);
    for (const s of [-1, 1]) block(out, 'trim', 2.3 + s * 5.9 - 0.35, 29.5, 2.3 + s * 5.9 + 0.35, 40, -1.2, 2.5, STONE);
  } else face(out, 'trim', [F.P(-5.6, PAVED, 10.5), F.P(5.6, PAVED, 10.5), F.P(5.6, DECK, 0), F.P(-5.6, DECK, 0)], UP, PAVE);
  if (L) for (const [x0, x1] of [[-8.6, -4.2], [8.8, 13]]) {
    block(out, 'turf', x0, 30.6, x1, 34.5, 0, 1.9, HEDGE);
    block(out, 'turf', x0, 35, x1, 39.4, 0, 1.2, HEDGE);
  }
  // Secret garden: four walls with niches, a stair range on the garden side.
  const g = [15, 38.8, 38, 52];
  const W = 3.4;
  for (const [a, b, c, d] of [[g[0], g[1], g[2], g[1] + 0.8], [g[0], g[3] - 0.8, g[2], g[3]], [g[0], g[1] + 0.8, g[0] + 4.6, g[3] - 0.8], [g[2] - 0.8, g[1] + 0.8, g[2], g[3] - 0.8]]) block(out, 'wall', a, b, c, d, -1.2, W, WARM, { topSlot: 'trim', topColor: STONE });
  if (L) {
    block(out, 'trim', g[0] + 4.6, g[1] + 0.8, g[2] - 0.8, g[3] - 0.8, -1.2, PAVED, PAVE);
    block(out, 'turf', 23.5, 42.5, 33.5, 48.5, PAVED, PAVED + 0.12, LAWN);
    block(out, 'turf', 26.5, 44.3, 30.5, 46.7, PAVED + 0.1, PAVED + 0.8, HEDGE);
    block(out, 'turf', 16, 32, 35, 34, -0.3, 1.3, HEDGE);
    block(out, 'turf', 16, 35.6, 35, 37.6, -0.3, 1, HEDGE);
  }
  if (L > 1) {
    const S = facade([26.5, g[3]], [1, 0]);
    for (const i of range(6)) stud(out, 'trim', S, -11.2 + i * 4.48 - 0.35, -11.2 + i * 4.48 + 0.35, -0.5, W, 0, 0.2, STONE);
    course(out, S, -11.5, 11.5, W - 0.35, W, 0.3, L, STONE);
    for (const i of range(5)) win(out, S, -8.96 + i * 4.48, PAVED + 0.3, 1.6, 2.2, L, { head: 'round', color: STONE, glass: SHADE, frame: 0.25, bars: [0, 0], sill: false });
    for (const i of range(6)) vase(out, [15.3 + i * 4.48, g[3] - 0.4], W, 1.1, L, STONE);
  }
}

/** A closed hedge band along a ring of plan points. */
function hedgeRing(out, pts, w, h, y = PAVED) {
  const o = outwardRing(pts),
    i = offset(o, -w);
  slab(out, 'turf', o, y - 0.05, y + h, { color: HEDGE, holes: [i] });
}
const oval = (x, z, a, b, n) => range(n).map((i) => {
  const t = ((i + 0.5) / n) * 2 * Math.PI;
  return [x + a * Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), 0.75), z + b * Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), 0.75)];
});

/** A clipped row of live oaks: trunks under one long bumpy crown. */
function oakRow(out, x, z0, z1, half, L) {
  const n = pick(L, 1, 7, 14, 28),
    m = pick(L, 5, 6, 8, 10);
  const at = (i) => {
    const z = z0 + ((z1 - z0) * i) / n,
      e = L ? 1 + 0.07 * Math.sin(i * 2.4 * (28 / n) * 0.37 + x) : 1,
      end = L && (i === 0 || i === n) ? 0.72 : 1;
    return range(m).map((k) => {
      const t = ((k + (m % 2 ? 0.25 : 0.5)) / m) * 2 * Math.PI,
        r = e * end * (L > 1 ? 1 + 0.06 * Math.sin(k * 5.1 + i * 1.9) : 1);
      return [x + half * r * Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), 0.7), 6.7 + 4.1 * r * Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), 0.7), z];
    });
  };
  const S = range(n + 1).map(at);
  for (const i of range(n))
    for (const k of range(m)) {
      const [a, b, c, d] = [S[i][k], S[i][(k + 1) % m], S[i + 1][(k + 1) % m], S[i + 1][k]];
      const u = [(a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - 6.7, 0];
      face(out, 'turf', [a, b, c], u, OAK);
      face(out, 'turf', [a, c, d], u, OAK);
    }
  face(out, 'turf', S[0], [0, 0, -1], OAK);
  face(out, 'turf', S[n], [0, 0, 1], OAK);
  if (L > 1) for (const i of range(9)) for (const s of [-1, 1]) lathe(out, 'trim', [x + s * half * 0.45, z0 + 2.5 + ((z1 - z0 - 5) * i) / 8], [[PAVED, 0.24, 0.24], [3.4, 0.17, 0.17]], L > 2 ? 6 : 4, BARK, { capTop: false });
}

/** The formal garden: paved ground, mown strips, hedge parterres, the lawn island in its water, the oak rows. */
function garden(out, L) {
  const X = 2.3;
  slab(out, 'trim', [[-28, 40], [-28, 76], [-26, 84], [-35, 110], [-35, 121.5], [-20, 121.5], [-20, 126], [24.6, 126], [24.6, 121.5], [32, 121.5], [32, 76], [32, 52], [15, 52], [15, 40]], -1.2, PAVED, { color: PAVE });
  oakRow(out, -7.7, 74.5, 125, 5.1, L);
  oakRow(out, 12.2, 74.5, 125, 5.1, L);
  // Water round the island, and the island's lawn.
  block(out, 'glass', X - 4.2, 77, X + 4.2, 123.5, PAVED, PAVED + 0.06, WATER);
  slab(out, 'turf', [[X - 3, 77.6], [X - 3, 108], [X - 1.8, 110.5], [X + 1.8, 110.5], [X + 3, 108], [X + 3, 77.6]], PAVED, PAVED + 0.55, { color: LAWN });
  if (!L) return;
  if (L > 1) {
    const rim = [[X - 4.2, 77], [X - 4.2, 123.5], [X + 4.2, 123.5], [X + 4.2, 77]];
    sweep(out, 'trim', rim, [[0.45, PAVED], [0.45, PAVED + 0.6], [0, PAVED + 0.6], [0, PAVED]], STONE);
    for (const s of [-1, 1]) for (const z of [82, 88, 94, 100]) lathe(out, 'turf', [X + s * 1.9, z], [[PAVED + 0.5, 0.5, 0.5], [PAVED + 2.2, 0.75, 0.75], [PAVED + 3.4, 0.65, 0.65], [PAVED + 3.9, 0, 0]], L > 2 ? 8 : 5, HEDGE);
    for (const s of [-1, 1]) for (const z of [84, 91, 98, 105]) spire(out, 'trim', [X + s * 4.5, z], 0.36, 4, PAVED + 0.6, 3, STONE, { rotation: Math.PI / 4 });
  }
  // Strips and rounds of grass across the front.
  for (const [a, b] of [[-23, -14.5], [-1.5, 6], [19.5, 30]]) block(out, 'turf', a, 54.6, b, 57.4, PAVED - 0.05, PAVED + 0.12, LAWN);
  for (const x of [-10.8, 15.4]) slab(out, 'turf', outwardRing(oval(x, 59.6, 3.2, 3.2, L > 1 ? 16 : 8)), PAVED - 0.05, PAVED + 0.12, { color: LAWN });
  // Hedge parterres: rings within rings.
  const n = pick(L, 0, 6, 10, 18),
    beds = [[-19.6, 66.8, 5, 5.2], [2.3, 66.4, 7.6, 5], [24.2, 66.8, 6.2, 5.4], [-20.2, 91, 3.8, 8], [-24.6, 109.5, 5.6, 8.2], [24.6, 87.5, 5.6, 8.8], [24.6, 108, 6, 9.2]];
  for (const [x, z, a, b] of beds) {
    hedgeRing(out, oval(x, z, a, b, n), 0.8, 0.75);
    if (L > 1) hedgeRing(out, oval(x, z, a - 1.8, b - 1.8, n), 0.75, 0.75);
    if (L > 1 && Math.min(a, b) > 4.5) hedgeRing(out, oval(x, z, a - 3.5, b - 3.5, n), 0.7, 0.75);
    if (L > 1) slab(out, 'turf', outwardRing(oval(x, z, a - 0.4, b - 0.4, n)), PAVED - 0.05, PAVED + 0.08, { color: LAWN });
  }
}

/** The casino on the garden mound: a stone pavilion open through the middle, with statues on its balustrade. */
function casino(out, L) {
  const y = 4.4,
    [x0, z0, x1, z1] = [-4.9, 177.1, 9.6, 183.1],
    X = (x0 + x1) / 2,
    Y = y + 6.6;
  block(out, 'trim', x0 - 1.6, z0 - 3.2, x1 + 1.6, z1 + 3.2, -1.2, y, PAVE);
  if (L < 2) {
    block(out, 'wall', x0, z0, x1, z1, y, Y + (L ? 0 : 1.2), WARM, { topSlot: 'trim', topColor: PAVE });
    for (const s of [1, -1]) {
      const F = facade([X, s > 0 ? z1 : z0], [s, 0]);
      for (const u of [-2.6, 0, 2.6]) flat(out, 'glass', F, u - 0.85, u + 0.85, y + 0.3, y + 4, 0.1, SHADE);
    }
  } else {
    for (const [a, b] of [[x0, X - 3.7], [X + 3.7, x1]]) block(out, 'wall', a, z0, b, z1, y, Y, WARM, { top: false });
    cap(out, 'trim', rect(x0, z0, x1, z1), Y, PAVE);
    cap(out, 'wall', rect(X - 3.7, z0, X + 3.7, z1), y + 4.6, SHADE, { down: true });
    cap(out, 'trim', rect(X - 3.7, z0, X + 3.7, z1), y + 0.35, PAVE);
    for (const s of [1, -1]) {
      const F = facade([X, s > 0 ? z1 : z0], [s, 0]);
      for (const u of [-2.45, 0, 2.45]) pierced(out, 'wall', F, u - 1.25, u + 1.25, y, Y, arch(u, 0.85, y, y + 3.5, 0.45, L > 2 ? 6 : 3), 0, WARM);
      for (const u of [-3.7, -1.25, 1.25, 3.7]) {
        stud(out, 'trim', F, u - 0.36, u + 0.36, y, y + 5, 0, 0.22, STONE);
        if (L > 2) for (const i of range(6)) stud(out, 'trim', F, u - 0.4, u + 0.4, y + 0.3 + i * 0.8, y + 0.68 + i * 0.8, 0.2, 0.34, GREY, { bottom: true });
      }
      for (const u of [-2.45, 0, 2.45]) {
        flat(out, 'glass', F, u - 0.75, u + 0.75, y + 4.35, y + 5.4, 0.07, SHADE);
        if (L > 2) pane(out, 'trim', F, [[u - 0.75, y + 4.35], [u - 0.5, y + 5.1], [u, y + 5.35], [u + 0.5, y + 5.1], [u + 0.75, y + 4.35], [u, y + 4.7]].slice(0, 5), 0.12, STONE);
      }
      for (const u of [-5.6, 5.6]) pic(out, F, u, y + 0.6, 1.1, 2.7, L, { hood: 'slab', bars: [1, 3], bar: STONE });
    }
    sweep(out, 'trim', rect(x0, z0, x1, z1), [[0, Y - 0.75], [0.12, Y - 0.7], [0.12, Y - 0.3], [0.55, Y - 0.15], [0.55, Y], [0, Y]], STONE);
    balustrade(out, rect(x0, z0, x1, z1), Y, 1.15, L, { closed: true, color: STONE, dark: SHADE, thick: 0.4, step: 0.45, every: 6 });
    for (const [x, z] of [[X, z0 + 0.2], [X - 3.6, z0 + 0.2], [X + 3.6, z0 + 0.2]]) figure(out, [x, Y + 1.15, z], 1.7, L, { color: STONE });
    for (const [x, z] of [[x0 + 0.2, z0 + 0.2], [x1 - 0.2, z0 + 0.2], [x0 + 0.2, z1 - 0.2], [x1 - 0.2, z1 - 0.2]]) vase(out, [x, z], Y + 1.15, 1.2, L, STONE);
    const N = facade([X, z0 - 3.2], [-1, 0]);
    stairs(out, 'trim', N, -3, 3, 3.4, y, 0, 2.2, 5, PAVE);
  }
}

/** The stone barge off the quay: raised ends with pairs of obelisks, a low waist, carved prows. */
function barge(out, L) {
  const cx = 80,
    cz = -3.4;
  const hull = (s) => {
    const F = (x, z) => [cx + x, cz + s * z];
    const n = L > 1 ? [[-5, 9.5], [-5, 19], [-4.1, 22.6], [-2.2, 24.8], [2.2, 24.8], [4.1, 22.6], [5, 19], [5, 9.5]] : [[-5, 9.5], [-5, 20], [-2.2, 24.8], [2.2, 24.8], [5, 20], [5, 9.5]];
    const r = outwardRing(n.map(([x, z]) => F(x, z)));
    slab(out, 'trim', r, -3.6, 2.3, { color: BARGE });
    if (L) balustrade(out, L > 1 ? offset(r, -0.05) : r, 2.3, 1.1, L, { closed: true, color: BARGE, dark: GAP, thick: 0.4, step: 0.5, every: 6 });
    if (L > 1) {
      sweep(out, 'trim', r, [[0.05, 1.85], [0.3, 1.95], [0.3, 2.3], [0, 2.3]], PAVE);
      sweep(out, 'trim', r, [[0.1, -3.6], [0.1, -0.35], [0, -0.25]], WET);
    }
    for (const x of [-4.4, 4.4]) {
      const [px, pz] = F(x, 10.3);
      block(out, 'trim', px - 0.7, pz - 0.7, px + 0.7, pz + 0.7, 0, 4.3, BARGE);
      spire(out, 'trim', [px, pz], 0.55, 4, 4.3, 6, PAVE, { rotation: Math.PI / 4 });
      if (L > 1) {
        const [gx, gz] = F(x * 0.55, 23.4);
        figure(out, [gx, 3.4, gz], 1.7, L, { color: BARGE });
        for (const q of [14.5, 19]) vase(out, F(x + Math.sign(x) * 0.4, q), 3.4, 1.1, L, BARGE);
      }
    }
    if (L > 1) {
      // The carved prow under the end.
      const [px, pz] = F(0, 25);
      lathe(out, 'trim', [px, pz], [[-3.6, 2.6, 1.6], [-0.4, 2.4, 1.7], [1, 1.5, 1.1], [2.1, 0.5, 0.4]], L > 2 ? 9 : 6, BARGE, { capTop: true });
      // Steps from the waist to the raised end.
      const W = facade(F(0, 9.5), [-s, 0]);
      stairs(out, 'trim', W, -2, 2, 0.95, 2.3, 0, 2.6, L > 2 ? 9 : 5, STONE);
    }
  };
  hull(1);
  hull(-1);
  block(out, 'trim', cx - 4.2, cz - 9.5, cx + 4.2, cz + 9.5, -3.6, 0.95, BARGE);
  if (L > 1) for (const s of [-1, 1]) {
    const F = facade([cx + s * 4.2, cz], [0, -s]);
    for (const [a, b] of [[-9.4, -2], [2, 9.4]]) stud(out, 'trim', F, a, b, 0.95, 1.6, -0.5, 0, BARGE);
    face(out, 'trim', [F.P(-9.4, 0.95, -0.5), F.P(-2, 0.95, -0.5), F.P(-2, 1.6, -0.5), F.P(-9.4, 1.6, -0.5)], [-s, 0, 0], BARGE);
    face(out, 'trim', [F.P(9.4, 0.95, -0.5), F.P(2, 0.95, -0.5), F.P(2, 1.6, -0.5), F.P(9.4, 1.6, -0.5)], [-s, 0, 0], BARGE);
    flat(out, 'trim', F, -9.5, 9.5, -3.6, -0.35, 0.06, WET);
    for (const i of range(4)) for (const k of [-1, 1]) block(out, 'trim', cx + s * 4.2 - 0.45, cz + k * (3 + i * 1.9) - 0.4, cx + s * 4.2 + 0.05, cz + k * (3 + i * 1.9) + 0.4, 1.55, 2.1, STONE);
  }
}

function build(out, L) {
  // House: four wings round the court, the bay towers.
  wing(out, -17.5, -26, -6.8, -8.2, EAVE, 18.1, L, { corners: [[-1, -1], [-1, 1], [1, -1]] });
  wing(out, -17.5, 5.7, -6.8, 23.5, EAVE, 18.1, L, { corners: [[-1, -1], [-1, 1], [1, 1]] });
  wing(out, -6.9, -24.5, 9.9, -9.4, EAVE, 18, L, { over: 1 });
  wing(out, -6.9, 5.8, 9.9, 21, EAVE, 18, L, { over: 1 });
  bayTower(out, -24, -12.8, -1, L);
  bayTower(out, 9.6, 20.8, 1, L);
  bayFront(out, L);
  court(out, L);
  west(out, L);
  south(out, L);
  for (const [x, z] of [[-13.5, 20.6], [-2.5, 18.5], [2.2, 10.4], [-13, -21], [-1.5, -20.5], [5.5, -14]]) chimney(out, x, z, 15.5, 18.6, L);
  terraces(out, L);
  westRange(out, L);
  gardenStairs(out, L);
  garden(out, L);
  casino(out, L);
  barge(out, L);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: ['turf'] }), { over: ['turf', 'wall', 'roof', 'glass', 'trim'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
