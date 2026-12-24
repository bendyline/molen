/**
 * Lisbon Cathedral (Sé de Lisboa): the fortress-like front of the twelfth century with its two battlemented towers,
 * deep porch, corbelled balcony and twelve-petalled rose; the nave under one low tile roof; the crossing tower with
 * its pyramid roof and the sloping wall left of the lost Gothic choir; the white drum of the choir over the ring of
 * ambulatory chapels; the Gothic chapel of Bartolomeu Joanes and the north porch; the sacristy of 1649; and the
 * cloister behind, with its high street walls.
 *
 * Frame (footprint.json): +Z is the way the front looks (west), +X south, -Z the apse and the cloister. Y = 0 is the
 * paved platform before the porch; the street on the north climbs about seven meters to the apse and the one on the
 * south lies some five meters lower. Plan from OpenStreetMap building parts, heights measured in photographs
 * (reference-observations.json). One recipe draws all levels (0 skyline to 3 closeup).
 */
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
/** A bar along Z with cross-section `points` [x, y], left to right over the top; ends at z0 and z1, open below. */
function ridge(out, slot, points, z0, z1, color, { endSlot = slot, endColor = color, front = true, back = true } = {}) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [[x, y], [X, Y]] = [points[i], points[i + 1]];
    quad4(out, slot, [x, y, z1], [X, Y, z1], [X, Y, z0], [x, y, z0], color);
  }
  if (front) face(out, endSlot, points.map(([x, y]) => [x, y, z1]), [0, 0, 1], endColor);
  if (back) face(out, endSlot, points.map(([x, y]) => [x, y, z0]), [0, 0, -1], endColor);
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
/** A rose window: glass, a rim, spokes and an eye. */
function roseWin(out, F, u, y, r, d, detail, { color, glass, petals = 12, tint = glass } = {}) {
  const n = pick(detail, 8, 10, 20, petals * 3);
  pane(out, 'glass', F, ring(u, y, r, r, n), d + 0.06, glass);
  if (detail < 2) return;
  const loop = (r0, r1, k, m) => {
    const a = ring(u, y, r0, r0, m),
      b = ring(u, y, r1, r1, m);
    a.push(a[0]);
    b.push(b[0]);
    reveal(out, 'trim', F, b, a, d + k, d + k, color);
  };
  loop(r * 0.93, r * 1.07, 0.2, n);
  loop(r * 0.15, r * 0.24, 0.17, 12);
  const m = detail > 2 ? petals : petals / 2,
    w = Math.max(0.07, r * 0.022);
  for (const i of range(m)) {
    const a = (i / m) * 2 * Math.PI,
      [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (rad, k) => F.P(u + rad * c - k * s, y + rad * s + k * c, d + 0.15);
    quad4(out, 'trim', at(r * 0.2, -w), at(r * 0.96, -w), at(r * 0.96, w), at(r * 0.2, w), color);
    if (detail < 3) continue;
    const b = a + Math.PI / m,
      p = r * 0.8;
    const q = ring(u + p * Math.cos(b), y + p * Math.sin(b), r * 0.13, r * 0.13, 8),
      Q = ring(u + p * Math.cos(b), y + p * Math.sin(b), r * 0.13 + w * 1.6, r * 0.13 + w * 1.6, 8);
    q.push(q[0]);
    Q.push(Q[0]);
    reveal(out, 'trim', F, Q, q, d + 0.16, d + 0.16, color);
  }
}
/** A string course: a molding with its underside up close, a strip of its color from the street. */
const course = (out, F, a, b, y, Y, d, detail, color, slot = 'trim') =>
  detail > 2 ? stud(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true }) : detail > 1 ? flat(out, slot, F, a, b, y, Y, 0.14, color) : null;
// ----------------------------------------------------------------------------------- materials and colors

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.75 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
};
const STONE = rgb('cfc0a4'),
  WARM = rgb('c6ae88'),
  OCHRE = rgb('b9a27c'),
  SHADE = rgb('a08e72'),
  GRAY = rgb('b5aa97'),
  PALE = rgb('ddd3bf'),
  WHITE = rgb('ece8de'),
  LIME = rgb('d9d5cb');
const TILE = rgb('b07a5a'),
  TILE2 = rgb('9a7a62'),
  RED = rgb('b4664b'),
  DECK = rgb('8f6b5c');
const DARK = rgb('2b2927'),
  PANE = rgb('3d4349'),
  WOOD = rgb('2c2f3c'),
  BROWN = rgb('5b3f31'),
  CLARET = rgb('8a3b38'),
  IRON = rgb('35332f'),
  BRONZE = rgb('4c5a50'),
  PAVE = rgb('c6bda9'),
  STEP = rgb('b9ae99');

const NORTH = -1.5,
  SOUTH = -7.5;
const facesOf = (path) => path.map((p, i) => wallFace(p, path[(i + 1) % path.length]));
/** Smaller things are drawn one level simpler. */
const minor = (detail) => (detail > 2 ? 2 : 1);

/** A closed volume over a plan ring: walls and a flat top. */
function mass(out, slot, ring, y, Y, color, { top = true, topSlot = slot, topColor = color } = {}) {
  const r = outwardRing(ring);
  wallRun(out, slot, [...r, r[0]], y, Y, color);
  if (top) cap(out, topSlot, r, Y, topColor);
}

/** Battlements along one wall: square merlons with pyramid heads, set back from the wall face not at all. */
function merlons(out, F, a, b, y, tip, detail, { pitch = 1.12, w = 0.58, thick = 0.45, color = GRAY } = {}) {
  if (detail < 1) return;
  const n = Math.max(1, Math.round((b - a) / (detail > 1 ? pitch : pitch * 2))),
    s = (b - a) / n,
    P = F.P,
    half = detail > 1 ? w / 2 : s * 0.36;
  const Y = y + (tip - y) * 0.55;
  for (const i of range(n)) {
    const u = a + s * (i + 0.5);
    if (detail < 2) {
      for (const d of [0, -thick]) face(out, 'trim', [P(u - half, y, d), P(u + half, y, d), P(u, tip, d)], out3(F, d ? -1 : 1), color);
      continue;
    }
    const q = [[u - half, y], [u + half, y], [u + half, Y], [u, tip], [u - half, Y]];
    if (detail < 3) {
      face(out, 'trim', q.map(([v, h]) => P(v, h, 0)), out3(F), color);
      face(out, 'trim', q.map(([v, h]) => P(v, h, -thick)), out3(F, -1), color);
      continue;
    }
    const top = P(u, tip, -thick / 2);
    const c = [[u - half, 0], [u + half, 0], [u + half, -thick], [u - half, -thick]];
    for (const k of range(4)) {
      const [v, d] = c[k],
        [V, D] = c[(k + 1) % 4];
      quad4(out, 'trim', P(v, y, d), P(V, y, D), P(V, Y, D), P(v, Y, d), color);
      tri(out, 'trim', P(v, Y, d), P(V, Y, D), top, color);
    }
  }
}

/** Two small round-headed lights with a colonnette between them. */
function twin(out, F, u, lo, Y, detail, { half = 0.42, gap = 0.16, color = PALE } = {}) {
  if (detail < 2) return detail ? flat(out, 'glass', F, u - half * 2 - gap, u + half * 2 + gap, lo, Y - 0.2, 0.12, DARK) : null;
  for (const s of [-1, 1]) win(out, F, u + s * (half + gap), lo, half * 2, Y - lo, minor(detail), { head: 'round', color, glass: DARK, frame: detail > 2 ? 0.12 : 0, sill: false });
  if (detail > 2) {
    const p = F.P(u, 0, 0.12);
    column(out, [p[0], p[2]], 0.1, lo, Y - half, 2, { sides: 6, color, cap: 0.3 });
    stud(out, 'trim', F, u - half * 2 - gap - 0.25, u + half * 2 + gap + 0.25, lo - 0.3, lo, 0, 0.18, color, { bottom: true });
  }
}

/** Odd blocks in the masonry: scattered lighter and darker ashlars. */
function odd(out, F, a, b, y, Y, detail, seed, tones) {
  if (detail < 3) return;
  const n = Math.round(((b - a) * (Y - y)) / 3.2);
  let r = seed * 7919 + 13;
  const next = () => {
    r = (r * 48271) % 2147483647;
    return r / 2147483647;
  };
  for (const i of range(n)) {
    const w = 0.5 + next() * 0.7,
      u = a + next() * (b - a - w),
      v = y + Math.floor((next() * (Y - y - 0.5)) / 0.5) * 0.5;
    if (b - a < w + 0.1) continue;
    flat(out, 'stone', F, u, u + w, v, v + 0.48, 0.04 + (i % 3) * 0.004, tones[i % tones.length]);
  }
}

const ODD = ['b3a180', 'ddd3bf', 'bdb09a', 'bfa67e', 'aa9a7e'].map(rgb);
const slit = (out, F, u, y, h, detail) => (detail > 1 ? flat(out, 'glass', F, u - 0.13, u + 0.13, y, y + h, 0.05, DARK) : null);

/** An arch stepping back into the wall in square orders with colonnettes, from half-width `r[0]` to the last; dark behind. */
function orders(out, F, u, lo, spring, radii, depth, back, detail, { color, shade, columns = true, dark = DARK, slot = 'glass' }) {
  const n = detail > 2 ? 6 : 3;
  const line = (r) => arch(u, r, lo, spring, r, n);
  const m = radii.length - 1;
  for (const k of range(m)) {
    const d0 = (-depth * k) / m,
      d1 = (-depth * (k + 1)) / m;
    reveal(out, 'trim', F, line(radii[k]), line(radii[k]), d0, d1, shade);
    reveal(out, 'trim', F, line(radii[k]), line(radii[k + 1]), d1, d1, k % 2 ? shade : color);
    if (detail > 2 && columns) for (const s of [-1, 1]) {
      const p = F.P(u + s * (radii[k] - 0.13), 0, d1 + 0.13);
      column(out, [p[0], p[2]], 0.09, lo, spring, 2, { sides: 5, color: PALE, cap: 0.35 });
    }
  }
  const last = line(radii[m]);
  reveal(out, 'trim', F, last, last, -depth, -back, SHADE);
  pane(out, slot, F, last, -back, dark);
  face(out, 'trim', [F.P(u - radii[0], lo, 0), F.P(u + radii[0], lo, 0), F.P(u + radii[0], lo, -back), F.P(u - radii[0], lo, -back)], UP, shade);
}

// -------------------------------------------------------------------------------------------------- the towers

const [WALK, TOP, TIP] = [33.1, 34.15, 35.3];
const TOWER = [[4.3, 19.8], [4.3, 30.1], [5.8, 30.1], [5.8, 28.7], [11, 28.7], [11, 30.1], [12.8, 30.1], [12.8, 28.7], [14.3, 28.7], [14.3, 27], [12.8, 27], [12.8, 22.4], [14.3, 22.4], [14.3, 19.8]];

function belfry(out, F, a, b, u, half, tone, detail) {
  const [lo, spring, y0, y1] = [24, 28 + (2.3 - half) * 0.5, 23.2, 31.2];
  if (detail < 2) {
    pane(out, 'trim', F, arch(u, half, lo, spring, half, 2), 0.12, SHADE);
    return pane(out, 'glass', F, arch(u, 0.95, lo, spring, 0.95, 2), 0.26, DARK);
  }
  const n = detail > 2 ? 6 : 3;
  const hole = arch(u, half, lo, spring, half, n);
  pierced(out, 'stone', F, a, b, y0, y1, hole, 0, tone);
  orders(out, F, u, lo, spring, detail > 2 ? [half, half * 0.8, half * 0.6, 0.85] : [half, half * 0.7, 0.85], 1, 2.2, detail, { color: STONE, shade: SHADE });
  if (detail < 3) return;
  reveal(out, 'trim', F, arch(u, half + 0.3, spring - 0.3, spring, half + 0.3, n), arch(u, half, spring - 0.3, spring, half, n), 0.14, 0.14, PALE);
  reveal(out, 'trim', F, arch(u, half + 0.3, spring - 0.3, spring, half + 0.3, n), arch(u, half + 0.3, spring - 0.3, spring, half + 0.3, n), 0, 0.14, PALE);
  stud(out, 'trim', F, u - half - 0.2, u + half + 0.2, lo - 0.3, lo, 0, 0.2, PALE, { bottom: true });
  const p = F.P(u, 0, -1.55);
  lathe(out, 'door', [p[0], p[2]], [[24.7, 0.55, 0.55], [25, 0.42, 0.42], [25.7, 0.3, 0.3], [25.9, 0, 0]], 8, BRONZE, { capTop: false });
  flat(out, 'door', F, u - 0.32, u + 0.32, 25.9, 26.9, -1.6, BROWN);
}

function tower(out, detail, north) {
  const base = north ? NORTH : SOUTH;
  const [low, high] = north ? [rgb('c1ab89'), rgb('cbb896')] : [STONE, STONE];
  if (!detail) {
    block(out, 'stone', 4.3, 19.8, 13.4, 29.4, base, 34.7, WARM, { topColor: SHADE });
    for (const F of sides(8.85, 24.6, 4.55, 4.8)) flat(out, 'glass', F, -0.9, 0.9, 24, 28.6, 0.15, DARK);
    return;
  }
  const ring = detail > 1 ? TOWER : [[4.3, 19.8], [4.3, 30.1], [5.8, 30.1], [5.8, 28.7], [11, 28.7], [11, 30.1], [12.8, 30.1], [14.3, 28.7], [14.3, 19.8]];
  const faces = facesOf(ring);
  const bays = detail > 1 ? { 0: [4.6, 2.2], 3: [2.6, 2.2], 10: [2.3, 1.9], 13: [5, 2.2] } : { 0: [4.6, 2.2], 3: [2.6, 2.2], 7: [4.3, 1.9], 8: [5, 2.2] };
  const cut = 21.6;
  faces.forEach((F, i) => {
    const L = F.length,
      bay = detail > 1 && bays[i];
    if (low === high && !bay) flat(out, 'stone', F, 0, L, base, TOP, 0, high);
    else {
      flat(out, 'stone', F, 0, L, base, cut, 0, low);
      if (!bay) flat(out, 'stone', F, 0, L, cut, TOP, 0, high);
      else {
        flat(out, 'stone', F, 0, L, cut, 23.2, 0, high);
        flat(out, 'stone', F, 0, L, 31.2, TOP, 0, high);
      }
    }
    if (!bay || i === 13) odd(out, F, 0, L, i > 10 || i === 0 ? 20 : 0.2, bay ? 23.2 : TOP, detail, i + (north ? 20 : 1), ODD);
    else odd(out, F, 0, L, i ? 0.2 : 21, 23.2, detail, i + (north ? 20 : 1), ODD);
    if (bays[i]) belfry(out, F, 0, L, ...bays[i], high, detail);
    merlons(out, F, 0, L, TOP, TIP, detail);
  });
  if (detail > 1) sweep(out, 'trim', ring, [[0, TOP], [-0.45, TOP], [-0.45, WALK]], GRAY);
  cap(out, 'stone', ring, detail > 1 ? WALK : TOP, SHADE);
  if (north && detail > 1) sweep(out, 'trim', ring, detail > 2 ? [[0, cut - 0.3], [0.28, cut], [0, cut + 0.35]] : [[0, cut - 0.3], [0.25, cut + 0.1], [0, cut + 0.3]], SHADE);
  if (detail < 2) return;
  // Buttress feet, slits and paired lights.
  const [front, side] = [faces[3], faces[10]];
  twin(out, front, 2.6, 13.1, 15.6, detail);
  twin(out, side, 2.3, 13.1, 15.6, detail);
  for (const [u, y] of [[1.2, 9.6], [4.4, 5.4], [0.7, 5]]) slit(out, front, u, y, 1.9, detail);
  for (const [u, y] of [[1.2, 7.4], [3.4, 12.6]]) slit(out, side, u, y, 1.7, detail);
  for (const y of [18.5, 13.5]) slit(out, faces[0], 5, y, 1.6, detail);
  if (north) return;
  // The clock dial cut in the south tower, white with iron hands.
  const n = detail > 2 ? 24 : 12;
  pane(out, 'trim', front, ring12(2.6, 21.6, 1.5, n), 0.06, WHITE);
  if (detail < 3) return;
  for (const k of range(12)) {
    const a = (k * Math.PI) / 6,
      [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (r, w) => front.P(2.6 + r * c - w * s, 21.6 + r * s + w * c, 0.1);
    quad4(out, 'door', at(1.05, -0.04), at(1.4, -0.04), at(1.4, 0.04), at(1.05, 0.04), SHADE);
  }
  for (const [a, r] of [[0.1, 1.1], [2.9, 0.75]]) {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (q, w) => front.P(2.6 + q * c - w * s, 21.6 + q * s + w * c, 0.14);
    quad4(out, 'door', at(0, -0.06), at(r, -0.06), at(r, 0.06), at(0, 0.06), IRON);
  }
}
const ring12 = (u, y, r, n) => ring(u, y, r, r, n);

// ------------------------------------------------------------------------------------ the wall between the towers

function front(out, detail) {
  const F = wallFace([-4.3, 28.7], [4.3, 28.7]);
  const L = F.length,
    m = L / 2;
  const [crest, roof] = [21.8, 20.8];
  if (!detail) {
    flat(out, 'stone', F, 0, L, NORTH, 22.3, 0, WARM);
    quad4(out, 'stone', F.P(0, 22.3, 0), F.P(L, 22.3, 0), F.P(L, 22.3, -9), F.P(0, 22.3, -9), SHADE);
    quad4(out, 'stone', F.P(L, 20, -9), F.P(0, 20, -9), F.P(0, 22.3, -9), F.P(L, 22.3, -9), SHADE);
    pane(out, 'door', F, arch(m, 3.6, 0, 6.4, 3.6, 2), 0.15, SHADE);
    return pane(out, 'glass', F, ring(m, 15.8, 2.4, 2.4, 8), 0.15, PANE);
  }
  quad4(out, 'stone', F.P(0, roof, 0), F.P(L, roof, 0), F.P(L, roof, -9), F.P(0, roof, -9), SHADE);
  if (detail < 2) {
    flat(out, 'stone', F, 0, L, NORTH, crest, 0, STONE);
    flat(out, 'stone', F, 0, L, crest, crest + 0.01, -0.5, STONE);
    quad4(out, 'stone', F.P(0, crest, 0), F.P(L, crest, 0), F.P(L, crest, -0.5), F.P(0, crest, -0.5), GRAY);
    quad4(out, 'stone', F.P(L, roof, -0.5), F.P(0, roof, -0.5), F.P(0, crest, -0.5), F.P(L, crest, -0.5), GRAY);
    merlons(out, F, 0, L, crest, 22.9, detail);
    pane(out, 'trim', F, arch(m, 3.6, 0, 6.4, 3.6, 3), 0.12, SHADE);
    pane(out, 'door', F, arch(m, 1.6, 0, 4.4, 1.6, 2), 0.26, WOOD);
    pane(out, 'trim', F, arch(m, 3.5, 11.7, 16.3, 3.5, 3), 0.12, SHADE);
    pane(out, 'glass', F, ring(m, 15.6, 2.3, 2.3, 10), 0.26, PANE);
    stud(out, 'trim', F, 0, L, 10.7, 11.6, 0, 0.8, STONE, { bottom: true });
    return;
  }
  const n = detail > 2 ? 9 : 4;
  // The porch: a deep barrel vault with the round-arched doorway stepping back at its end.
  const hole = arch(m, 3.65, 0, 6.4, 3.65, n);
  flat(out, 'stone', F, 0, L, NORTH, 0, 0, STONE);
  pierced(out, 'stone', F, 0, L, 0, 10.4, hole, 0, STONE);
  reveal(out, 'stone', F, hole, hole, 0, -5.6, WARM);
  const G = facade(F.P(m, 0, -5.6).filter((_, i) => i !== 1), F.along);
  const outer = arch(0, 2.95, 0, 4.35, 2.95, n);
  reveal(out, 'stone', G, arch(0, 3.65, 0, 6.4, 3.65, n), outer, 0, 0, WARM);
  orders(out, G, 0, 0, 4.35, detail > 2 ? [2.95, 2.6, 2.3, 2, 1.7, 1.45] : [2.95, 2.2, 1.45], 1.5, 1.75, detail, { color: PALE, shade: STONE, dark: WOOD, slot: 'door' });
  face(out, 'paving', [F.P(m - 3.65, 0, 0), F.P(m + 3.65, 0, 0), F.P(m + 3.65, 0, -5.6), F.P(m - 3.65, 0, -5.6)], UP, PAVE);
  if (detail > 2) {
    reveal(out, 'trim', F, arch(m, 4.05, 6.2, 6.4, 4.05, n), arch(m, 3.65, 6.2, 6.4, 3.65, n), 0.12, 0.12, PALE);
    reveal(out, 'trim', F, arch(m, 4.05, 6.2, 6.4, 4.05, n), arch(m, 4.05, 6.2, 6.4, 4.05, n), 0, 0.12, PALE);
    for (const s of [-1, 1]) {
      const p = F.P(m + s * 3.9, 0, 0.12);
      column(out, [p[0], p[2]], 0.2, 0, 6.3, 3, { sides: 8, color: PALE });
      const q = F.P(m + s * 3.6, 0, 0.05);
      column(out, [q[0], q[2]], 0.15, 11.7, 16.3, 2, { sides: 6, color: PALE, cap: 0.5 });
    }
    flat(out, 'door', G, -0.04, 0.04, 0, 5.6, -1.6, IRON);
  }
  // Corbelled balcony.
  flat(out, 'stone', F, 0, L, 10.4, 11.7, 0, STONE);
  stud(out, 'trim', F, 0, L, 11.25, 11.8, 0, 0.95, PALE, { bottom: true, ends: false });
  brackets(out, F, 11.25, 0.85, 0, detail > 2 ? 0.75 : 0.6, detail > 2 ? 0.62 : 1.2, 0.32, STONE);
  // The rose in its arched recess.
  const nook = arch(m, 3.5, 11.7, 16.3, 3.5, n);
  pierced(out, 'stone', F, 0, L, 11.7, crest, nook, 0, STONE);
  reveal(out, 'trim', F, nook, nook, 0, -1.1, WARM);
  pane(out, 'stone', F, nook, -1.1, STONE);
  face(out, 'trim', [F.P(m - 3.5, 11.7, 0), F.P(m + 3.5, 11.7, 0), F.P(m + 3.5, 11.7, -1.1), F.P(m - 3.5, 11.7, -1.1)], UP, GRAY);
  rose(out, F, m, 15.75, 3.05, -1.1, detail);
  if (detail > 2) {
    reveal(out, 'trim', F, arch(m, 3.85, 16.1, 16.3, 3.85, n), arch(m, 3.5, 16.1, 16.3, 3.5, n), 0.12, 0.12, PALE);
    reveal(out, 'trim', F, arch(m, 3.85, 16.1, 16.3, 3.85, n), arch(m, 3.85, 16.1, 16.3, 3.85, n), 0, 0.12, PALE);
  }
  quad4(out, 'stone', F.P(0, crest, 0), F.P(L, crest, 0), F.P(L, crest, -0.5), F.P(0, crest, -0.5), GRAY);
  quad4(out, 'stone', F.P(L, roof, -0.5), F.P(0, roof, -0.5), F.P(0, crest, -0.5), F.P(L, crest, -0.5), GRAY);
  merlons(out, F, 0, L, crest, 22.9, detail, { pitch: 1.07 });
}

/** Twelve glass petals cut in a stone disc, a hub, small lights at the rim. */
function rose(out, F, u, y, r, d, detail) {
  const n = detail > 2 ? 24 : 12;
  pane(out, 'trim', F, ring(u, y, r, r, n), d + 0.08, PALE);
  if (detail > 2) {
    hoop(out, 'trim', F, u, y, r * 0.8, r * 0.8, r * 0.08, d + 0.3, n, STONE, d);
    hoop(out, 'trim', F, u, y, r, r, 0.22, d + 0.42, n, WARM, d);
  }
  const R = r * 0.76;
  for (const k of range(12)) {
    const a = (k * Math.PI) / 6;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (q, w) => [u + q * c - w * s, y + q * s + w * c];
    const w = R * 0.215;
    const shape = detail > 2 ? [at(R * 0.3, -0.06), at(R * 0.78, -w), at(R * 0.92, -w * 0.72), at(R, 0), at(R * 0.92, w * 0.72), at(R * 0.78, w), at(R * 0.3, 0.06)] : [at(R * 0.3, -0.05), at(R * 0.88, -w), at(R * 0.88, w), at(R * 0.3, 0.05)];
    face(out, 'glass', shape.map(([p, q]) => F.P(p, q, d + 0.16)), out3(F), PANE);
    if (detail < 3) continue;
    const b = a + Math.PI / 12;
    pane(out, 'glass', F, ring(u + R * 0.97 * Math.cos(b), y + R * 0.97 * Math.sin(b), 0.14, 0.14, 5), d + 0.16, PANE);
  }
  pane(out, 'glass', F, ring(u, y, R * 0.16, R * 0.16, 8), d + 0.16, PANE);
}

/** The platform before the porch with its steps down to the falling street. */
function steps(out, detail) {
  const n = pick(detail, 1, 2, 4, 9),
    rise = 1.62;
  for (const k of range(n)) {
    const t = k * (9 / n) * 0.42,
      y = (-rise * k) / n;
    const at = [[-13.4, 28.7], [-13.4, 31.4 + t], [16.4 + t * 0.4, 31.4 + t], [18.6 + t, 29.2 + t * 0.4], [18.6 + t, 19.8]];
    wallRun(out, 'paving', at, -4, y, k % 2 ? STEP : PAVE);
    cap(out, 'paving', at, y, k % 2 ? PAVE : STEP);
  }
  // The raised garden between the south tower and the sacristy.
  const yard = [[13, 10.9], [13, 19.8], [21, 19.8], [21.6, 10.9]];
  mass(out, 'paving', yard, SOUTH, 0.02, STEP);
}

// ---------------------------------------------------------------------------------------- nave, crossing, transept

function nave(out, detail) {
  const [N, S, Z0, Z1] = [-11.9, 13, -10.2, 19.8];
  const [en, es, top] = [19.3, 16.9, 21.7];
  const south = wallFace([S, Z1], [S, Z0]),
    north = wallFace([N, Z0], [N, Z1]);
  flat(out, 'stone', north, 0, north.length, NORTH, en, 0, WARM);
  flat(out, 'stone', south, 0, south.length, SOUTH, 17.5, 0, GRAY);
  // One low roof over nave and aisles, behind battlements on the south.
  const over = detail > 1 ? 0.35 : 0;
  quad4(out, 'roof', [N - over, en - over * 0.2, Z1], [0.25, top, Z1], [0.25, top, Z0], [N - over, en - over * 0.2, Z0], TILE);
  if (over) quad4(out, 'roof', [N - over, en - over * 0.2, Z0], [N, en - over * 0.2, Z0], [N, en - over * 0.2, Z1], [N - over, en - over * 0.2, Z1], TILE);
  quad4(out, 'roof', [0.25, top, Z1], [S - 0.5, es, Z1], [S - 0.5, es, Z0], [0.25, top, Z0], TILE);
  face(out, 'stone', [[N, 14, Z1], [S, 14, Z1], [S, es, Z1], [0.25, top, Z1], [N, en, Z1]], [0, 0, 1], WARM);
  quad4(out, 'stone', [S, 17.5, Z1], [S, 17.5, Z0], [S - 0.5, 17.5, Z0], [S - 0.5, 17.5, Z1], GRAY);
  quad4(out, 'stone', [S - 0.5, es - 0.4, Z0], [S - 0.5, es - 0.4, Z1], [S - 0.5, 17.5, Z1], [S - 0.5, 17.5, Z0], GRAY);
  if (!detail) return;
  odd(out, south, 0, 9, -1, 16.8, detail, 41, ODD);
  merlons(out, south, 0, 9.4, 17.5, 18.6, detail, { pitch: 1.15 });
  for (const u of [2.4, 7.2]) {
    twin(out, south, u, 11.2, 13.8, detail);
    twin(out, south, u, 6.2, 8.8, detail);
  }
  if (detail > 1) {
    butt(out, 'stone', south, 4.7, 0.9, [[13.6, 0.7]], STONE, { base: -1, detail });
    course(out, south, 0, 9, 9.7, 9.95, 0.16, detail, STONE);
    for (const z of [-6, 1, 8]) win(out, north, z - Z0, 16.2, 0.7, 1.7, minor(detail), { head: 'round', color: STONE, glass: DARK, frame: 0.1, sill: false });
  }
}

function crossing(out, detail) {
  const [x0, x1, z0, z1] = [-5.9, 6.4, -21.8, -10.2];
  const [eave, apex] = [28.5, 32];
  const walls = [wallFace([x0, z0], [x0, z1]), wallFace([x0, z1], [x1, z1]), wallFace([x1, z1], [x1, z0])];
  for (const F of walls) flat(out, 'stone', F, 0, F.length, 17, eave, 0, OCHRE);
  hipRoof(out, 'roof', x0, z0, x1, z1, eave, apex, TILE2, { over: detail > 1 ? 0.45 : 0, thick: detail > 1 ? 0.18 : 0 });
  // The wall of the lost choir: it runs out over the transepts and slopes down on both sides.
  const T = 1.5,
    Z = z0 - 0.02;
  const [wx, foot, low] = [6.7, 23.4, 12.5];
  const shape = [[-wx - 6.4, 12.5], [-wx - 6.4, foot], [x0, eave], [x1, eave], [wx + 6.4, foot], [wx + 6.4, low]];
  face(out, 'stone', shape.map(([x, y]) => [x, y, Z]), [0, 0, -1], PALE);
  for (const s of [-1, 1]) {
    const a = s < 0 ? x0 : x1,
      b = s * (wx + 6.4);
    face(out, 'stone', [[a, 17, Z + T], [b, 17, Z + T], [b, foot, Z + T], [a, eave, Z + T]], [0, 0, 1], STONE);
    face(out, 'stone', [[a, eave, Z], [b, foot, Z], [b, foot, Z + T], [a, eave, Z + T]], UP, GRAY);
    face(out, 'stone', [[b, 12.5, Z], [b, foot, Z], [b, foot, Z + T], [b, 12.5, Z + T]], [s, 0, 0], STONE);
  }
  if (!detail) return;
  const E = wallFace([x1, Z], [x0, Z]),
    m = E.length / 2;
  win(out, E, m, 23.2, 1.1, 2.6, detail, { head: 'round', color: PALE, glass: PANE, frame: 0.35, bars: [1, 3] });
  if (detail > 1) {
    course(out, E, -3, E.length + 3, 22.4, 22.75, 0.2, detail, STONE);
    // Springers and wall arches of the vault that fell in 1755.
    for (const s of [-1, 1]) stud(out, 'trim', E, m + s * 1.9 - 0.4, m + s * 1.9 + 0.4, 23.6, 25.3, 0, 0.35, STONE, { bottom: true });
    if (detail > 2) for (const c of [-3.9, 0, 3.9]) {
      const [half, rise, sp] = [c ? 1.9 : 1.8, 2.5, 25.3];
      reveal(out, 'trim', E, arch(m + c, half + 0.2, sp, sp, rise + 0.25, 4).slice(1, -1), arch(m + c, half, sp, sp, rise, 4).slice(1, -1), 0.06, 0.06, SHADE);
    }
    for (const [F, us] of [[walls[0], [3.2, 8.6]], [walls[1], [2.4, 6.15, 9.9]], [walls[2], [3.4, 8.6]]])
      for (const [i, u] of us.entries()) win(out, F, u, 23.6, i % 2 ? 0.6 : 0.9, 2.2, minor(detail), { color: STONE, glass: DARK, frame: detail > 2 ? 0.14 : 0, sill: false });
  }
}

/** One arm of the transept, drawn for the south side; `z` mirrors nothing, so both arms share one shape. */
function transept(out, detail, south) {
  const s = south ? 1 : -1,
    base = south ? SOUTH : NORTH;
  const inner = south ? 6.4 : -5.9,
    x = s * 19;
  const [z0, z1] = [-21.8, -10.2];
  const [eave, top, m] = [19.2, 20.9, -16];
  const F = south ? wallFace([x, z1], [x, z0]) : wallFace([x, z0], [x, z1]);
  const L = F.length;
  const roofTone = south ? TILE : RED;
  odd(out, F, 0.2, L - 0.2, base + 3, 18.4, detail, south ? 51 : 52, ODD);
  flat(out, 'stone', F, 0, L, base, eave, 0, south ? GRAY : WARM);
  tri(out, 'stone', F.P(0, eave, 0), F.P(L, eave, 0), F.P(L / 2, top, 0), STONE);
  for (const [z, dir] of [[z0, -1], [z1, 1]]) {
    face(out, 'stone', [[inner, base, z], [x, base, z], [x, eave, z], [inner, eave, z]], [0, 0, dir], STONE);
    face(out, 'roof', [[inner, eave, z], [x, eave, z], [x, top, m], [inner, top, m]], UP, roofTone);
  }
  // Corner buttresses under small sloped roofs.
  for (const [a, b] of [[0, 3.6], [L - 2.6, L]]) {
    const d = 1.5;
    stud(out, 'stone', F, a, b, base, 18.6, 0, d, south ? STONE : WARM, { top: false });
    quad4(out, detail > 1 ? 'roof' : 'stone', F.P(a, 18.6, d), F.P(b, 18.6, d), F.P(b, 19.15, 0), F.P(a, 19.15, 0), detail > 1 ? roofTone : SHADE);
    for (const [u, k] of [[a, -1], [b, 1]]) face(out, 'stone', [F.P(u, 18.6, 0), F.P(u, 18.6, d), F.P(u, 19.15, 0)], [F.along[0] * k, 0, F.along[1] * k], STONE);
  }
  if (!detail) return;
  const u = (3.6 + L - 2.6) / 2;
  const y = 15.6;
  if (detail < 2) return pane(out, 'glass', F, ring(u, y, 1.9, 1.9, 10), 0.14, PANE);
  const n = detail > 2 ? 24 : 12;
  hoop(out, 'trim', F, u, y, 2, 2, 0.6, 0.3, n, STONE);
  if (detail > 2) hoop(out, 'trim', F, u, y, 1.85, 1.85, 0.3, 0.16, n, PALE);
  roseWin(out, F, u, y, 1.9, 0, detail, { color: PALE, glass: PANE, petals: south ? 8 : 10 });
  if (south) {
    twin(out, F, u, 5.4, 8.6, detail, { half: 0.55 });
    reveal(out, 'trim', F, arch(u, 1.75, 5.4, 8.2, 1.75, 4), arch(u, 1.45, 5.4, 8.2, 1.45, 4), 0.2, 0.2, PALE);
  } else {
    win(out, F, u, 8.4, 1, 3, detail, { head: 'round', color: STONE, glass: DARK, frame: 0.3, bars: [0, 0] });
    slit(out, F, L - 1.4, 11.5, 1.6, detail);
  }
}

// ----------------------------------------------------------------------------------------------- the north side

function northSide(out, detail) {
  // Side chapels with pinnacled buttresses.
  const A = wallFace([-19.2, -10.2], [-19.2, 6]);
  block(out, 'stone', -19.2, -10.2, -11.9, 6, NORTH, 12.4, GRAY, { topSlot: 'roof', topColor: DECK });
  // North porch.
  const P = wallFace([-18.8, 6], [-18.8, 11.4]);
  if (detail) {
    block(out, 'stone', -18.8, 6, -11.9, 11.4, detail > 1 ? 10 : NORTH, 10.4, STONE, { topSlot: 'roof', topColor: DECK });
    if (detail > 1) {
      const n = detail > 2 ? 5 : 2;
      const hole = arch(2.6, 1.85, 1.3, 6.2, 2.7, n);
      flat(out, 'stone', P, 0, P.length, NORTH, 1.3, 0, STONE);
      pierced(out, 'stone', P, 0, P.length, 1.3, 10, hole, 0, STONE);
      const inner = arch(2.6, 1.5, 1.3, 6.2, 2.3, n);
      reveal(out, 'trim', P, hole, inner, 0, -0.7, PALE);
      reveal(out, 'trim', P, inner, inner, -0.7, -3.6, SHADE);
      pane(out, 'stone', P, inner, -3.6, SHADE);
      pane(out, 'door', P, arch(2.6, 0.8, 1.3, 3.6, 0.8, n), -3.5, BROWN);
      face(out, 'paving', [P.P(0.7, 1.3, 0), P.P(4.5, 1.3, 0), P.P(4.5, 1.3, -3.6), P.P(0.7, 1.3, -3.6)], UP, PAVE);
      if (detail > 2) {
        reveal(out, 'trim', P, arch(2.6, 1.85, 5.6, 6.2, 2.7, n), arch(2.6, 1.5, 5.6, 6.2, 2.3, n), 0.1, 0.1, PALE);
        for (const i of range(11)) flat(out, 'door', P, 1.1 + i * 0.29, 1.16 + i * 0.29, 1.35, 3.2, -0.72, IRON);
        for (const y of [1.45, 2.3, 3.15]) flat(out, 'door', P, 1.1, 4.1, y, y + 0.07, -0.7, IRON);
      }
      course(out, P, 0, P.length, 9.9, 10.25, 0.25, detail, PALE);
    } else pane(out, 'glass', P, arch(2.6, 1.8, 1.4, 6.2, 2.6, 1), 0.12, DARK);
  }
  // The chapel of Bartolomeu Joanes.
  const ring0 = [[-18.8, 11.4], [-18.8, 21.2], [-11.9, 21.2], [-11.9, 9.1], [-16.5, 9.1]];
  const r = outwardRing(ring0);
  const top = 13.7;
  wallRun(out, 'stone', [...r, r[0]], NORTH, top, STONE);
  cap(out, 'roof', r, detail > 1 ? top - 0.8 : top, DECK);
  if (!detail) return;
  if (detail > 1) sweep(out, 'trim', r, [[0, top], [-0.45, top], [-0.45, top - 0.9]], GRAY);
  const W = wallFace([-18.8, 21.2], [-11.9, 21.2]),
    N = wallFace([-18.8, 11.4], [-18.8, 21.2]),
    C = wallFace([-16.5, 9.1], [-18.8, 11.4]);
  for (const F of [W, N, C]) merlons(out, F, 0, F.length, top, 15, detail, { pitch: 1.16 });
  if (detail > 1) for (const F of [W, N, C]) {
    odd(out, F, 0.1, F.length - 0.1, 0, 12.3, detail, 60 + Math.round(F.length), ODD);
    course(out, F, 0, F.length, 12.55, 12.8, 0.28, detail, PALE);
    if (detail > 2) brackets(out, F, 12.55, 0.35, 0, 0.2, 0.55, 0.22, STONE);
  }
  if (detail > 1) hoop(out, 'trim', W, 2.75, 8.4, 1.75, 1.75, 0.5, 0.25, detail > 2 ? 24 : 12, PALE);
  roseWin(out, W, 2.75, 8.4, 1.75, 0, detail, { color: PALE, glass: PANE, petals: 12 });
  for (const [u, half] of [[2.4, 1], [6.6, 1.25]]) {
    lancet(out, N, u, 5.2, half, 11.9, detail, { color: PALE, glass: PANE, lights: half > 1.1 ? 3 : 2, frame: 0.4, depth: 0.3, bars: 3 });
    if (detail > 1) flat(out, 'glass', N, u - half, u + half, 1.8, 4.6, 0.06, BROWN);
  }
  if (detail > 1) for (const u of [0.35, 4.35, 9.4]) stud(out, 'stone', N, u - 0.3, u + 0.3, NORTH, 11.2, 0, 0.4, STONE);
  for (const u of [0.6, 4.4, 8.9, 13.6]) {
    if (detail > 1) stud(out, 'stone', A, u - 0.5, u + 0.5, NORTH, 13, 0, 0.6, STONE);
    const p = A.P(u, 0, 0.1);
    pinn(out, [p[0], p[2]], 0.45, 12.4, 14, 16, detail, PALE);
  }
  if (detail > 1) for (const u of [2.5, 6.65, 11.2]) lancet(out, A, u, 6.6, 0.75, 11.2, detail, { color: PALE, glass: PANE, frame: 0.3 });
}

// --------------------------------------------------------------------------------------------------- the sacristy

function sacristy(out, detail) {
  const [x0, x1, z0, z1] = [13, 22.4, -10.2, 10.9];
  const eave = 18.6;
  block(out, 'plaster', x0, z0, x1, z1, SOUTH, eave, WHITE, { top: false });
  hipRoof(out, 'roof', x0, z0, x1, z1, eave, 22, TILE, { over: detail > 1 ? 0.55 : 0, thick: detail > 1 ? 0.15 : 0 });
  if (!detail) return;
  const S = wallFace([x1, z1], [x1, z0]),
    W = wallFace([x0, z1], [x1, z1]);
  for (const [F, n, first] of [[S, 4, 0], [W, 1, 0]]) {
    const L = F.length,
      s = L / n;
    // Stone frame: lower storey, string course, pilasters, entablature.
    flat(out, 'trim', F, 0, L, SOUTH, 10.6, 0.1, PALE);
    if (detail > 1) {
      stud(out, 'trim', F, -0.2, L + 0.2, 10.5, 11, 0, 0.35, PALE, { bottom: detail > 2 });
      stud(out, 'trim', F, -0.2, L + 0.2, 17.4, 18.2, 0, 0.25, PALE, { bottom: detail > 2 });
      if (detail > 2) stud(out, 'trim', F, -0.35, L + 0.35, 18.2, 18.6, 0, 0.45, PALE, { bottom: true, top: false });
    }
    for (const i of range(n + 1)) {
      const u = Math.min(L - 0.65, Math.max(0.65, i * s));
      if (detail > 1) stud(out, 'trim', F, u - 0.65, u + 0.65, 11, 17.4, 0, 0.22, STONE, { top: false });
      else flat(out, 'trim', F, u - 0.65, u + 0.65, 10.6, eave, 0.12, STONE);
    }
    const at = F === W ? [3, 6.4] : range(n).map((i) => s * (i + 0.5));
    for (const u of at) {
      win(out, F, u, 11.9, 1.5, 3, detail, { color: PALE, glass: PANE, bar: WHITE, bars: [2, 3], hood: 'slab', frame: 0.3, sill: false, d: 0.02 });
      if (detail > 1) balustrade(out, [F.P(u - 1.05, 0, 0.1), F.P(u - 1.05, 0, 0.65), F.P(u + 1.05, 0, 0.65), F.P(u + 1.05, 0, 0.1)].map((p) => [p[0], p[2]]), 11.7, 0.95, 1, { color: IRON, slot: 'door', thick: 0.08 });
      if (detail > 1) stud(out, 'trim', F, u - 1.15, u + 1.15, 11.45, 11.7, 0, 0.75, PALE, { bottom: true });
      if (F === S && detail > 1) for (const y of [4.6, -1.6]) win(out, F, u, y, 1.2, 1.9, minor(detail), { color: PALE, glass: DARK, frame: detail > 2 ? 0.2 : 0, d: 0.1, sill: false });
    }
    if (F === W) {
      pane(out, 'glass', F, ring(L / 2, 8.1, 0.95, 1.2, detail > 1 ? 16 : 8), 0.18, DARK);
      if (detail > 1) hoop(out, 'trim', F, L / 2, 8.1, 0.95, 1.2, 0.3, 0.3, 16, PALE);
      if (detail > 1) for (const y of [2.6]) win(out, F, L / 2, y, 1.6, 2.6, minor(detail), { color: PALE, glass: BROWN, frame: 0.25, d: 0.1, sill: false });
    }
  }
}

// ----------------------------------------------------------------------------------- the choir and its chapels

const CHAPELS = [[-19.4, -21.8], [-19.6, -28.2], [-20.9, -32.9], [-16.3, -35], [-17.8, -37], [-16.9, -40.1], [-15, -42], [-15.1, -45.4], [-13.4, -47], [-10.7, -47.5], [-9.5, -50.5], [-6.8, -51.6], [-3.6, -51], [-1.2, -52.7], [1.6, -52.9], [3.4, -51.2], [6.9, -51.4], [9.7, -50.5], [10.7, -47.8], [13.4, -46.9], [15.5, -45], [15.4, -41.7], [17.6, -40], [18, -37], [16.7, -35.2], [18, -33.9], [19.4, -30.5], [18.3, -21.8]];
const PLAIN = [[-19.4, -21.8], [-20.9, -32.9], [-16.8, -40], [-10.5, -49.5], [0.2, -52.8], [10.6, -49.4], [17.4, -40], [19.4, -30.5], [18.3, -21.8]];

function choir(out, detail) {
  const deck = 14.2;
  const r = outwardRing(detail > 1 ? CHAPELS : PLAIN);
  const open = [...r, r[0]];
  wallRun(out, 'stone', open, SOUTH, deck + (detail > 1 ? 0.7 : 0), STONE);
  cap(out, 'roof', r, deck, DECK);
  if (detail > 1) {
    sweep(out, 'trim', r, [[0, deck + 0.7], [-0.5, deck + 0.7], [-0.5, deck - 0.1]], PALE);
    sweep(out, 'trim', r, detail > 2 ? [[0, deck - 0.75], [0.35, deck - 0.4], [0.35, deck - 0.1], [0, deck]] : [[0, deck - 0.6], [0.3, deck - 0.25], [0, deck]], PALE);
  }
  if (detail) for (const F of facesOf(r)) {
    if (F.length < 2.3 || F.length > 20 || F.normal[1] > 0.5) continue;
    const half = Math.min(1.25, F.length * 0.34);
    if (detail < 2) {
      for (const u of F.length > 8 ? [F.length * 0.28, F.length * 0.72] : [F.length / 2]) lancet(out, F, u, 5, 1.2, 12.6, 1, { color: PALE, glass: PANE });
      continue;
    }
    lancet(out, F, F.length / 2, 5.2, half, 12.6, detail, { color: PALE, glass: PANE, frame: 0.3, lights: half > 1 ? 3 : 2, eye: half > 0.95 });
  }
  // The drum: white plaster, great barred windows, a brown tile roof.
  const C = [0.2, -34.6],
    R = 7.5;
  const m = detail ? 5 : 3;
  const arc = range(m + 1).map((k) => [C[0] + R * Math.cos((k * Math.PI) / m), C[1] - R * Math.sin((k * Math.PI) / m)]);
  const plan = [[C[0] + R, -21.8], ...arc, [C[0] - R, -21.8]].reverse();
  const [lo, eave, top] = [deck, 19, 22.7];
  const line = outwardRing(plan);
  const walls = [];
  for (const F of facesOf(line)) {
    if (F.normal[1] > 0.9) continue;
    flat(out, 'plaster', F, 0, F.length, lo - 0.2, eave, 0, WHITE);
    walls.push(F);
  }
  const over = detail > 1 ? 0.5 : 0;
  const edge = offset(line, over, true);
  const apex = [C[0], top, C[1]],
    back = [C[0], top, -21.8];
  for (const [i, p] of edge.entries()) {
    const q = edge[(i + 1) % edge.length];
    const mid = [(p[0] + q[0]) / 2 - C[0], (p[1] + q[1]) / 2 - C[1]];
    if (p[1] > -23 && q[1] > -23) continue;
    const [a, b] = [[p[0], eave, p[1]], [q[0], eave, q[1]]];
    const straight = Math.abs(p[0] - q[0]) < 0.6 && Math.abs(p[1] - q[1]) > 8;
    if (straight) face(out, 'roof', p[1] > q[1] ? [a, b, apex, back] : [a, b, back, apex], [mid[0], 9, 0], TILE2);
    else face(out, 'roof', [a, b, apex], [mid[0], 9, mid[1]], TILE2);
    if (over) {
      const [s, t] = [line[i], line[(i + 1) % line.length]];
      face(out, 'plaster', [a, b, [t[0], eave - 0.1, t[1]], [s[0], eave - 0.1, s[1]]], DOWN, LIME);
    }
  }
  if (!detail) return;
  for (const F of walls) {
    const long = F.length > 9;
    const at = long ? range(3).map((i) => (F.length * (i + 0.5)) / 3) : Math.abs(F.normal[0]) > 0.45 && Math.abs(F.normal[1]) > 0.7 ? [] : [F.length / 2];
    for (const u of at) win(out, F, u, 14.9, 2.2, 3.4, detail, { color: PALE, glass: DARK, frame: 0.32, bar: SHADE, bars: [4, 5], sill: false });
    if (detail > 2) flat(out, 'trim', F, 0, F.length, 18.6, 18.95, 0.08, PALE);
  }
  // A lean-to house between the north transept and the chapels.
  const pts = [[-19.2, 11], [-19.2, 17.8], [-15.5, 19], [-9.4, 16.9], [-9.4, 13]];
  ridge(out, 'plaster', pts, -28.6, -21.8, WHITE, { back: true, front: false });
  if (detail > 1) flat(out, 'glass', wallFace([-9.4, -28.6], [-19.2, -28.6]), 6.6, 8.4, 14.9, 16.4, 0.06, DARK);
}

// -------------------------------------------------------------------------------------------------- the cloister

/** A hipped roof over any four-sided plan, its ridge along the first side. */
function hipQuad(out, corners, y, Y, inset, color, slot = 'roof') {
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const [k, l, o, w] = corners;
  const [a, b, c, e] = far(k, l) + far(o, w) < far(l, o) + far(w, k) ? [l, o, w, k] : corners;
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const [m, n] = [mix(a, e, 0.5), mix(b, c, 0.5)];
  const L = Math.hypot(n[0] - m[0], n[1] - m[1]);
  const [p, q] = [mix(m, n, Math.min(0.45, inset / L)), mix(n, m, Math.min(0.45, inset / L))];
  const up = ([x, z], h) => [x, h, z];
  face(out, slot, [up(a, y), up(b, y), up(q, Y), up(p, Y)], UP, color);
  face(out, slot, [up(c, y), up(e, y), up(p, Y), up(q, Y)], UP, color);
  face(out, slot, [up(b, y), up(c, y), up(q, Y)], UP, color);
  face(out, slot, [up(e, y), up(a, y), up(p, Y)], UP, color);
}

function house(out, ring, base, eave, top, detail, color, roof = TILE, inset = 4) {
  mass(out, 'plaster', ring, base, eave, color, { top: false });
  if (detail > 1) {
    const r = outwardRing(ring);
    const O = offset(ring, ring === r ? 0.4 : 0.4, true);
    hipQuad(out, O, eave, top, inset, roof);
    sweep(out, 'trim', r, [[0, eave - 0.45], [0.4, eave - 0.05], [0.4, eave]], PALE);
  } else hipQuad(out, ring, eave, top, inset, roof);
}

const GARTH = 1.6;
function cloister(out, detail) {
  const base = -7;
  // Range on the north street: a taller house by the gate, then a long two-storey wing.
  const P1 = [[-20.1, -56.6], [-10.2, -54.6], [-6.2, -73.4], [-15.4, -73.2]].reverse();
  const P2 = [[-15.4, -73.2], [-6.2, -73.4], [-4.6, -80], [2.6, -91.2], [-6.6, -92.7]].reverse();
  const a = outwardRing(P1);
  const at = (k) => a[k % 4];
  const i0 = a.findIndex((p) => p[0] < -20);
  const turn = range(4).map((k) => at(i0 + k));
  house(out, turn, 2, 21, 23.6, detail, WHITE, TILE, 5);
  // East range behind the garth and its wing toward the street.
  const Q = [[-15.4, -73.2], [-6.6, -92.7], [4, -91], [-3, -73.6]];
  house(out, Q, 2, 18, 20.4, detail, rgb('d9c9a0'), TILE, 4);
  const E = [[-6, -92.6], [35.4, -85.9], [34.2, -78.8], [-4.2, -85]];
  house(out, E, base, 12.6, 15, detail, LIME, TILE2, 4);
  // Galleries round the garth and the chapels against the high south wall.
  const terrace = 9.4;
  const gallery = [[-5.1, -78.4], [27.8, -73], [24.5, -64], [16.7, -45.3], [15.4, -41.7], [18, -33.9], [19.4, -30.5], [21.4, -37.5], [26, -47.8], [28.1, -52], [33.4, -62.2], [36.8, -73.2], [39.4, -76.7], [37.9, -85.4], [34.6, -82.6], [-4.6, -89], [-9, -76]];
  const g = outwardRing(gallery);
  wallRun(out, 'stone', [...g, g[0]], base, terrace, STONE);
  cap(out, 'paving', g, terrace - (detail > 1 ? 0.5 : 0), GRAY);
  if (detail > 1) sweep(out, 'trim', g, [[0, terrace], [-0.45, terrace], [-0.45, terrace - 0.6]], GRAY);
  if (!detail) {
    cap(out, 'paving', [[-10.2, -54.6], [-5.1, -78.4], [27.8, -73], [16.7, -45.3], [0, -44]], GARTH, PAVE);
    return mass(out, 'stone', [[-20.9, -32.9], [-21.5, -48], [-20.1, -56.6], [-10.2, -54.6], [-12, -40]], 2, 12.6, WARM);
  }
  // Garth.
  cap(out, 'paving', [[-10.4, -54], [-5.1, -78.4], [27.8, -73], [16.7, -45.3], [0, -44], [-11, -46]], GARTH, PAVE);
  const arcades = [[wallFace([-10.4, -54.5], [-5.6, -77.6]), 6], [wallFace([-5.1, -78.4], [27.8, -73]), 8], [wallFace([24.5, -64], [16.7, -45.3]), 5]];
  // The north gallery's front stands before the street house.
  const nf = arcades[0][0];
  stud(out, 'stone', nf, 0, nf.length + 0.6, base, terrace, -3, 0.35, STONE, { ends: true });
  for (const [k, [F, n]] of arcades.entries()) {
    const s = F.length / n,
      d = k ? 0 : 0.35;
    for (const i of range(n)) {
      const u = s * (i + 0.5);
      if (detail < 2) lancet(out, F, u, GARTH, s * 0.33, 7.6, 1, { glass: DARK, d });
      else {
        lancet(out, F, u, GARTH + 0.6, s * 0.34, 7.8, detail, { color: PALE, glass: DARK, frame: 0.3, lights: 3, d });
        stud(out, 'stone', F, s * i - 0.4, s * i + 0.4, GARTH - 1, 7.4, d, d + 0.9, STONE);
      }
    }
  }
  // High wall on the south street with shallow buttresses.
  const south = [[21.4, -37.5], [26, -47.8], [28.1, -52], [33.4, -62.2], [36.8, -73.2]].reverse();
  if (detail > 1) for (const k of range(4)) {
    const F = wallFace(south[k + 1], south[k]);
    const G = F.normal[0] > 0 ? F : wallFace(south[k], south[k + 1]);
    odd(out, G, 1.6, G.length, -6, 8.8, detail, 80 + k, ODD);
    butt(out, 'stone', G, 0.8, 0.7, [[8.2, 0.7]], STONE, { base, detail });
    for (const u of [G.length * 0.55]) if (G.length > 6) lancet(out, G, u, 3.2, 0.5, 6.2, detail, { color: PALE, glass: DARK, frame: 0.2, eye: false });
  }
  // The blind wall on the north street with its gate.
  const wall = [[-20.9, -32.9], [-21.5, -48], [-20.2, -56.5]];
  const back = offset(wall, 0.9, false).map((p, i) => [wall[i][0] + 0.9, wall[i][1]]);
  mass(out, 'stone', [...wall, ...back.reverse()], 2, 13.4, WARM);
  mass(out, 'paving', [[-20.5, -32.9], [-21, -48], [-19.8, -56.5], [-10.2, -54.6], [-9.6, -48], [-13, -44]], 0, 6.6, GRAY);
  const W = wallFace([-20.2, -56.5], [-21.5, -48]);
  odd(out, wallFace([-21.5, -48], [-20.9, -32.9]), 0.2, 14.9, 4, 13.2, detail, 71, ODD);
  if (detail > 1) {
    const u = 4.4;
    flat(out, 'door', W, u - 1.1, u + 1.1, 6, 11, 0.08, CLARET);
    for (const s of [-1, 1]) stud(out, 'trim', W, u + s * 1.8 - 0.35, u + s * 1.8 + 0.35, 5, 12.2, 0, 0.35, PALE);
    stud(out, 'trim', W, u - 2.6, u + 2.6, 12.2, 13.7, -0.9, 0.5, PALE, { bottom: true });
    stud(out, 'trim', W, u - 1.45, u + 1.45, 11, 11.4, 0, 0.3, PALE, { bottom: true });
  }
  // Windows of the houses on the north street and of the east range.
  const H1 = wallFace([-15.4, -73.2], [-20.1, -56.6]),
    H2 = wallFace([-6.6, -92.7], [-15.4, -73.2]),
    H3 = wallFace([35.4, -85.9], [-6, -92.6]);
  for (const [F, n, rows] of [[H1, 6, [9.6, 13.4, 17.4]], [H2, 7, [11, 14.9]], [H3, 11, [2.4, 8.4]]]) for (const y of rows) for (const i of range(n)) {
    const u = (F.length * (i + 0.5)) / n;
    if (detail < 2) flat(out, 'glass', F, u - 0.55, u + 0.55, y, y + 2.2, 0.12, PANE);
    else win(out, F, u, y, 1.1, 2.2, minor(detail), { color: PALE, glass: PANE, frame: detail > 2 ? 0.2 : 0, sill: false });
  }
}

// ------------------------------------------------------------------------------------------------------ the levels

function build(out, detail) {
  const axis = placed(out, { x: 0.3 });
  tower(axis, detail, false);
  tower(placed(axis, { flip: true }), detail, true);
  front(axis, detail);
  steps(out, detail);
  nave(out, detail);
  crossing(out, detail);
  transept(out, detail, true);
  transept(out, detail, false);
  northSide(out, detail);
  sacristy(out, detail);
  choir(out, detail);
  cloister(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'stone', 'plaster', 'roof', 'trim', 'glass', 'door'] });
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
