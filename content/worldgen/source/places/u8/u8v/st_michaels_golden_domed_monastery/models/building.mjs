/**
 * St Michael's Golden-Domed Monastery in Kyiv as rebuilt in 1997-2000: the blue and white cathedral with
 * seven gilded domes, its two west pylons with paired columns under baroque gables, the flying buttresses
 * ending in column piers with gilded spikes, and the rounded east end; the three-tier bell tower over the
 * gate with its clock and tall gilded helmet; the shingled refectory church of St John the Divine; the
 * yellow brothers' range behind the gate and the mural walls on the square.
 *
 * Frame (footprint.json): the main dome is the origin, +Z runs to the square (southwest), so the apses
 * face -Z. Plan is the mapped one; heights are scaled from the photographs in reference-observations.json
 * by the published 48.28 m of the bell tower and 39 m of the cathedral (without its 4.2 m cross).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  tower,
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
/** Draws a half and its mirror image across x = 0. */
function both(out, draw) {
  draw(placed(out));
  draw(placed(out, { flip: true }));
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
/** A standing figure, h meters tall. */
function figure(out, [x, y, z], h, detail, { slot = 'trim', color } = {}) {
  const r = h * 0.15;
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h, r * 0.5, r * 0.5]], 3, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.76, r, r], [y + h * 0.84, r * 0.45, r * 0.45], [y + h * 0.92, r * 0.55, r * 0.55], [y + h, r * 0.15, r * 0.15]], 5, color);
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A prism standing on a wall, symmetric about `u`: `steps` is a list of [half width, y] from its foot to its top. */
function gablet2(out, slot, F, u, steps, d0, d1, color, { edge = color, back = true } = {}) {
  const P = F.P;
  for (let i = 0; i + 1 < steps.length; i++) {
    const [w, y] = steps[i],
      [W, Y] = steps[i + 1];
    if (Y - y > 1e-4) {
      face(out, slot, W < 1e-4 ? [P(u - w, y, d1), P(u + w, y, d1), P(u, Y, d1)] : w < 1e-4 ? [P(u, y, d1), P(u + W, Y, d1), P(u - W, Y, d1)] : [P(u - w, y, d1), P(u + w, y, d1), P(u + W, Y, d1), P(u - W, Y, d1)], out3(F), color);
      if (back) face(out, slot, W < 1e-4 ? [P(u - w, y, d0), P(u + w, y, d0), P(u, Y, d0)] : w < 1e-4 ? [P(u, y, d0), P(u + W, Y, d0), P(u - W, Y, d0)] : [P(u - w, y, d0), P(u + w, y, d0), P(u + W, Y, d0), P(u - W, Y, d0)], out3(F, -1), color);
    }
    if (Math.hypot(W - w, Y - y) < 1e-4) continue;
    quad4(out, slot, P(u + w, y, d1), P(u + w, y, d0), P(u + W, Y, d0), P(u + W, Y, d1), edge);
    quad4(out, slot, P(u - w, y, d0), P(u - w, y, d1), P(u - W, Y, d1), P(u - W, Y, d0), edge);
  }
  const [w, y] = steps.at(-1);
  if (w > 1e-4) quad4(out, slot, P(u - w, y, d1), P(u + w, y, d1), P(u + w, y, d0), P(u - w, y, d0), edge);
}
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });
/** An Orthodox cross standing on a ball, its arms along x. */
function orthodox(out, slot, [x, z], y, h, detail, color, { slant = false } = {}) {
  const t = Math.max(0.07, h * 0.028);
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y - 0.3, t * 1.4, t * 1.4], [y + h, t, t]], 3, color);
    if (detail) abox(out, slot, [x - h * 0.24, y + h * 0.56, z - t], [x + h * 0.24, y + h * 0.56 + t * 2.4, z + t], color);
    return;
  }
  turned(out, slot, [x, z], [[y - 0.2, t], [y + h * 0.05, h * 0.07], [y + h * 0.12, h * 0.07], [y + h * 0.17, t]], detail === 3 ? 8 : 5, color, { capTop: true });
  abox(out, slot, [x - t, y + h * 0.12, z - t], [x + t, y + h, z + t], color);
  abox(out, slot, [x - h * 0.25, y + h * 0.58, z - t * 0.8], [x + h * 0.25, y + h * 0.58 + t * 2, z + t * 0.8], color);
  if (detail < 3) return;
  abox(out, slot, [x - h * 0.1, y + h * 0.78, z - t * 0.8], [x + h * 0.1, y + h * 0.78 + t * 2, z + t * 0.8], color);
  if (slant) beam(out, slot, [x - h * 0.13, y + h * 0.4, z], [x + h * 0.13, y + h * 0.31, z], t * 2, t * 1.6, color);
}
/** The walls of a regular tower of `n` sides: face i as a facade, u = 0 at its middle. */
const faces = ([x, z], r, n, turn = 0) =>
  range(n).map((i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    return { ...facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), half: r * Math.sin(Math.PI / n) };
  });

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.1 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const BLUE = rgb('85a5e0'),
  BASE = rgb('bccfe9'),
  WHITE = rgb('f2f1ec'),
  SHADE = rgb('cfd3da'),
  JOINT = rgb('b9cdf0');
const SKY = rgb('a3cfe6'),
  CREAM = rgb('ecdcab'),
  GREEN = rgb('2f6c4d'),
  BLACK = rgb('43464c'),
  SHINGLE = rgb('66625b'),
  STONE = rgb('9d9a94');
const GOLD = rgb('e6ae38'),
  GOLD2 = rgb('d39a2c');
const GLASS = rgb('39434f'),
  DARK = rgb('2b2f36'),
  ICON = rgb('b9793f'),
  RED = rgb('a5503f');

const DOME = [[0, 2.6], [0.6, 2.82], [1.2, 2.8], [1.9, 2.5], [2.45, 2.05], [2.5, 2.16], [2.62, 2.1], [3, 1.4], [3.35, 0.8], [3.6, 0.78], [4, 1.15], [4.5, 1.27], [5, 1.02], [5.7, 0.45], [6.7, 0.12]];
const MAIN = [[0, 3.8], [0.7, 4.08], [1.5, 4.12], [2.3, 3.92], [3.1, 3.4], [3.9, 2.65], [4.5, 2.05], [5.2, 1.62]];
const MAIN_TOP = [[7.3, 1.15], [7.32, 1.95], [7.6, 1.9], [7.9, 1.45], [8.4, 0.86], [8.65, 0.86], [9.1, 1.28], [9.7, 1.32], [10.3, 1.02], [11, 0.5], [12, 0.2], [13.1, 0.08]];
const sparse = (list, keep) => keep.map((i) => list.at(i));

/** A dome on its eight-sided drum: walls y0 to y1, then the gilded helmet and cross. */
function cupola(out, at, r, y0, y1, detail) {
  if (!detail) {
    turned(out, 'plaster', at, [[y0, r], [y1, r + 0.2]], 6, WHITE);
    turned(out, 'gold', at, [[y1, 2.85], [y1 + 1.6, 2.8], [y1 + 4, 0.95], [y1 + 6.8, 0]], 5, GOLD);
    return;
  }
  const n = 8,
    turn = Math.PI / 8;
  tower(out, 'plaster', at, r, n, y0, y1 - 0.2, detail ? BLUE : WHITE, { rotation: turn, top: false });
  turned(out, 'plaster', at, detail > 2 ? [[y1 - 0.75, r], [y1 - 0.55, r + 0.16], [y1 - 0.25, r + 0.2], [y1 - 0.05, r + 0.42], [y1 + 0.1, r + 0.42], [y1 + 0.35, r - 0.55]] : [[y1 - 0.6, r], [y1, r + 0.42], [y1 + 0.3, r - 0.6]], n, WHITE, { rotation: turn });
  const layers = (detail > 2 ? DOME : sparse(DOME, detail > 1 ? [0, 1, 2, 3, 5, 7, 8, 10, 11, 12, 13, 14] : [0, 1, 3, 4, 8, 11, 14])).map(([y, q]) => [y1 + 0.1 + y, q]);
  turned(out, 'gold', at, layers, pick(detail, 6, 8, 12, 24), GOLD, { rotation: Math.PI / 24 });
  orthodox(out, 'gold', at, y1 + 6.7, 2.2, detail, GOLD2);
  if (!detail) return;
  for (const F of faces(at, r, n, turn)) {
    const w = F.half;
    if (detail < 2) {
      flat(out, 'glass', F, -0.4, 0.4, y0 + 1, y1 - 1.2, 0.12, GLASS);
      continue;
    }
    for (const s of [-1, 1]) flat(out, 'plaster', F, s > 0 ? w - 0.36 : -w, s > 0 ? w : -w + 0.36, y0, y1 - 0.6, 0.1, WHITE);
    win(out, F, 0, y0 + 0.75, 0.72, y1 - y0 - 1.9, detail, { head: 'round', color: WHITE, glass: GLASS, frame: 0.2, slot: 'plaster', bars: [1, 3], sill: false });
    if (detail > 2) flat(out, 'gold', F, -0.3, 0.3, y1 - 0.92, y1 - 0.72, 0.18, GOLD);
  }
}

/** The main dome: a round drum of twelve windows under a frieze of roundels, helmet, lantern and bulb. */
function mainDome(out, detail) {
  const at = [0, 0],
    n = pick(detail, 6, 12, 24, 24),
    r = 4.75,
    y0 = 16.1,
    y1 = 27.4;
  turned(out, 'plaster', at, [[y0, r], [y1 - 1.5, r]], n, BLUE);
  turned(out, 'plaster', at, detail > 1 ? [[y1 - 1.5, r], [y1 - 1.4, r + 0.14], [y1 - 0.4, r + 0.18], [y1 - 0.2, r + 0.5], [y1, r + 0.5], [y1 + 0.4, 3.1]] : [[y1 - 1.5, r], [y1, r + 0.5], [y1 + 0.5, 2.9]], n, WHITE);
  if (detail > 1) turned(out, 'plaster', at, [[20.3, r + 0.02], [20.3, r + 0.3], [20.6, r + 0.3], [20.75, r]], n, WHITE);
  const k = pick(detail, 6, 10, 16, 32);
  const up = (list) => list.map(([y, q]) => [y1 + 0.2 + y, q]);
  turned(out, 'gold', at, up(detail > 1 ? MAIN : sparse(MAIN, [0, 2, 4, 7])), k, GOLD, { capTop: true });
  turned(out, 'gold', at, up(detail ? [[5.2, 1.62], [5.45, 1.2], [7.3, 1.12]] : [[5.2, 1.4], [7.4, 1.2]]), pick(detail, 4, 6, 10, 16), detail > 1 ? WHITE : GOLD, { capTop: true });
  turned(out, 'gold', at, up(detail > 1 ? MAIN_TOP : sparse(MAIN_TOP, detail ? [1, 4, 7, 9, 11] : [1, 4, 7, 11])), pick(detail, 4, 6, 12, 20), GOLD);
  orthodox(out, 'gold', at, y1 + 13.2, 3.1, detail, GOLD2);
  if (!detail) return;
  if (detail > 2)
    for (const F of faces(at, 1.22, 8)) stud(out, 'gold', F, -0.12, 0.12, y1 + 5.65, y1 + 7.5, 0, 0.12, GOLD, { top: false });
  for (const [i, F] of faces(at, r, 12, detail > 1 ? 0 : Math.PI / 12).entries()) {
    if (detail < 2) {
      if (i % 2) flat(out, 'glass', F, -0.5, 0.5, 21, 23.8, 0.3, GLASS);
      continue;
    }
    win(out, { ...F, P: (u, y, d) => F.P(u, y, d + 0.14) }, 0, 21, 0.9, 2.9, detail, { head: 'round', color: WHITE, glass: GLASS, frame: 0.24, slot: 'plaster', bars: [1, 4] });
    const G = F.P;
    for (const u of [-0.62, 0.62]) pane(out, 'plaster', { P: (a, y, d) => G(a, y, d) }, ring(u, y1 - 0.9, 0.24, 0.24, 6), 0.42, i % 2 ? RED : GLASS);
    if (detail > 2) quad4(out, 'gold', F.P(-0.35, 24.3, 0.2), F.P(0.35, 24.3, 0.2), F.P(0.2, 25, 0.2), F.P(-0.2, 25, 0.2), GOLD);
  }
}

/** A white column with a gilded capital against a wall. */
function shaft(out, F, u, r, y0, y1, d, detail) {
  const [x, , z] = F.P(u, 0, d);
  if (detail < 2) {
    flat(out, 'plaster', F, u - r, u + r, y0, y1 - 0.8, d, WHITE);
    return flat(out, 'gold', F, u - r * 1.2, u + r * 1.2, y1 - 0.8, y1, d, GOLD);
  }
  const n = detail > 2 ? 10 : 5;
  turned(out, 'plaster', [x, z], detail > 2 ? [[y0, r * 1.35], [y0 + 0.35, r * 1.35], [y0 + 0.5, r * 1.05], [y1 - 0.85, r * 0.86]] : [[y0, r * 1.15], [y1 - 0.85, r * 0.86]], n, WHITE);
  turned(out, 'gold', [x, z], detail > 2 ? [[y1 - 0.9, r * 0.92], [y1 - 0.45, r * 1.1], [y1, r * 1.42]] : [[y1 - 0.9, r * 0.92], [y1, r * 1.42]], n, GOLD, { capTop: detail > 2 });
}

/** A baroque gable in tiers, with panels, little gilded capitals and sunbursts. */
function crest(out, F, u, w, y, h, d, detail, { icon = true } = {}) {
  const T = [[1, 0], [1, 0.05], [0.97, 0.22], [0.8, 0.3], [0.66, 0.36], [0.62, 0.52], [0.62, 0.6], [0.44, 0.66], [0.36, 0.76], [0.36, 0.88], [0.2, 0.93], [0.06, 1]];
  const list = detail > 1 ? T : detail ? sparse(T, [0, 2, 4, 6, 9, 11]) : sparse(T, [0, 4, 11]);
  gablet2(out, 'plaster', F, u, list.map(([a, b]) => [a * w, y + b * h]), d - 0.7, d, WHITE, { edge: detail > 1 ? BLACK : WHITE });
  if (detail < 2) return;
  const slab = (a, b, c, e, col, s = 'plaster', p = 0.08) => flat(out, s, F, u + a * w, u + b * w, y + c * h, y + e * h, d + p, col);
  for (const s of [-1, 1]) {
    slab(s * 0.8 - 0.12, s * 0.8 + 0.12, 0.05, 0.2, BLUE);
    slab(s * 0.47 - 0.07, s * 0.47 + 0.07, 0.07, 0.5, BLUE);
    slab(s * 0.3 - 0.045, s * 0.3 + 0.045, 0.36, 0.44, GOLD, 'gold', 0.14);
    slab(s * 0.58 - 0.045, s * 0.58 + 0.045, 0.36, 0.44, GOLD, 'gold', 0.14);
    if (detail > 2) slab(s * 0.24 - 0.04, s * 0.24 + 0.04, 0.7, 0.84, RED);
  }
  if (icon) pane(out, 'plaster', F, arch(u, w * 0.17, y + h * 0.12, y + h * 0.36, w * 0.17, 3), d + 0.1, ICON);
  slab(-0.14, 0.14, 0.68, 0.84, GOLD, 'gold', 0.12);
  if (detail < 3) return;
  for (const [a, b] of [[-0.88, 0.32], [0.88, 0.32], [-0.5, 0.68], [0.5, 0.68], [0, 1.06]]) {
    const [x, Y, z] = F.P(u + a * w, y + b * h, d - 0.35);
    turned(out, 'gold', [x, z], [[Y - 0.35, 0.09], [Y, 0.24], [Y + 0.3, 0.12], [Y + 0.7, 0.03]], 5, GOLD);
  }
}

/** A flying buttress in the plane u of a wall frame: arch near the wall, raking top, column pier and spike. */
function flying(out, F, u, reach, y0, y1, detail) {
  const P = F.P;
  if (!detail) {
    for (const s of [-1, 1]) face(out, 'plaster', [P(u + s, -1.2, 0), P(u + s, -1.2, reach), P(u + s, y0 + 3, reach), P(u + s, y1, 0)], out3(facade([0, 0], [-F.normal[0] * s, -F.normal[1] * s])), BLUE);
    flat(out, 'plaster', F, u - 1, u + 1, -1.2, y0 + 3, reach, WHITE);
    return face(out, 'roof', [P(u - 1, y1, 0), P(u + 1, y1, 0), P(u + 1, y0 + 3, reach), P(u - 1, y0 + 3, reach)], UP, BLACK);
  }
  const
    h = 1.2,
    a = 0.6,
    b = Math.min(5.2, reach - 1.9),
    spring = 2.2,
    rise = 2.6;
  const top = (d) => y1 + ((y0 - y1) * d) / reach;
  const curve = detail ? arch((a + b) / 2, (b - a) / 2, -1.2, spring, rise, pick(detail, 1, 1, 2, 5)) : null;
  for (const s of [-1, 1]) {
    const dir = out3(facade([0, 0], [-F.normal[0] * s, -F.normal[1] * s]));
    const put = (q) => face(out, 'plaster', q.map(([d, y]) => P(u + s * h, y, d)), dir, BLUE);
    if (!curve) {
      put([[-0.2, -1.2], [reach, -1.2], [reach, y0], [-0.2, top(-0.2)]]);
      continue;
    }
    const inner = curve.slice(1, -1);
    put([[-0.2, -1.2], [a, -1.2], [a, top(a)], [-0.2, top(-0.2)]]);
    put([[b, -1.2], [reach, -1.2], [reach, y0], [b, top(b)]]);
    for (let i = 0; i + 1 < inner.length; i++) put([inner[i], inner[i + 1], [inner[i + 1][0], top(inner[i + 1][0])], [inner[i][0], top(inner[i][0])]]);
  }
  if (curve)
    for (let i = 0; i + 1 < curve.length; i++) {
      const [d, y] = curve[i],
        [D, Y] = curve[i + 1];
      const n = [(Y - y) * F.normal[0], -(D - d), (Y - y) * F.normal[1]];
      face(out, 'plaster', [P(u - h, y, d), P(u + h, y, d), P(u + h, Y, D), P(u - h, Y, D)], [n[0], n[1] || -0.01, n[2]], i ? BLUE : BASE);
    }
  // Coping, then the pier's end with its pair of columns.
  const o = detail > 1 ? 0.2 : 0;
  face(out, 'roof', [P(u - h - o, top(-0.2) + 0.12, -0.2), P(u + h + o, top(-0.2) + 0.12, -0.2), P(u + h + o, y0 + 0.12, reach), P(u - h - o, y0 + 0.12, reach)], UP, BLACK);
  if (o)
    for (const s of [-1, 1]) face(out, 'plaster', [P(u + s * (h + o), top(-0.2) + 0.12, -0.2), P(u + s * (h + o), y0 + 0.12, reach), P(u + s * h, y0 - 0.35, reach), P(u + s * h, top(-0.2) - 0.35, -0.2)], out3(facade([0, 0], [-F.normal[0] * s, -F.normal[1] * s])), WHITE);
  flat(out, 'plaster', F, u - h, u + h, -1.2, y0 + 0.4, reach, BLUE);
  if (detail) for (const s of [-1, 1]) shaft(out, F, u + s * 0.68, 0.42, detail > 1 ? 1.1 : -1.2, y0 - 0.1, reach + (detail > 1 ? 0.32 : 0.12), detail);
  if (detail > 1) {
    stud(out, 'plaster', F, u - 1.45, u + 1.45, -1.2, 0.9, reach - 0.3, reach + 0.95, STONE);
    stud(out, 'plaster', F, u - 1.35, u + 1.35, 0.9, 1.15, reach - 0.3, reach + 0.85, WHITE);
    stud(out, 'plaster', F, u - 1.4, u + 1.4, y0 - 0.1, y0 + 0.5, reach - 1.6, reach + 0.85, WHITE, { bottom: true });
  }
  // The little roofed pinnacle.
  const [x, , z] = P(u, 0, reach - 0.75);
  if (detail < 2) return turned(out, 'gold', [x, z], [[y0 - 0.2, 1.6], [y0 + 3.7, 0]], 4, GOLD, { rotation: Math.PI / 4 });
  turned(out, 'plaster', [x, z], [[y0 + 0.3, 1.35], [y0 + 0.9, 1.35]], 4, WHITE, { rotation: Math.PI / 4 });
  turned(out, 'roof', [x, z], [[y0 + 0.9, 1.5], [y0 + 2.1, 0.95], [y0 + 2.2, 1.1]], 4, BLACK, { rotation: Math.PI / 4 });
  turned(out, 'gold', [x, z], [[y0 + 2.2, 1.12], [y0 + 3.6, 0.1], [y0 + 4.2, 0.03]], 4, GOLD, { rotation: Math.PI / 4 });
  if (detail > 2) {
    const G = { ...F, P: (a, y, d) => P(u + a, y, reach + d) };
    gablet2(out, 'plaster', G, 0, [[1.1, y0 + 0.5], [1, y0 + 1.3], [0.4, y0 + 1.9], [0, y0 + 2.4]], -0.4, 0.3, WHITE, { back: false });
    pane(out, 'gold', G, ring(0, y0 + 1.15, 0.38, 0.45, 8), 0.36, GOLD);
  }
}

/** One of the two west pylons with its four columns and gable. */
function pylon(out, detail) {
  const [x0, x1, z0, z1, H] = [3.35, 9.95, 14, 20.6, 12.9];
  const F = facade([x0, z1], [1, 0]),
    L = x1 - x0;
  block(out, 'plaster', x0, z0, x1, z1, -1.2, H, BLUE, { topSlot: 'roof', topColor: BLACK });
  if (detail < 2) {
    if (!detail) return tri(out, 'plaster', F.P(0, H, -0.1), F.P(L, H, -0.1), F.P(L / 2, H + 5, -0.1), WHITE);
    if (detail) {
      for (const u of [0.45, 1.75, L - 1.75, L - 0.45]) shaft(out, F, u, 0.42, 0.9, 9.4, 0.3, 1);
      flat(out, 'glass', F, L / 2 - 0.45, L / 2 + 0.45, 2, 4.4, 0.12, GLASS);
      flat(out, 'glass', F, L / 2 - 0.4, L / 2 + 0.4, 10.2, 12, 0.12, GLASS);
    }
    sweep(out, 'plaster', rect(x0, z0, x1, z1), [[0, H - 0.8], [0.45, H], [-0.3, H + 0.15]], WHITE);
    return crest(out, F, L / 2, L * 0.46, H, 5.2, -0.1, detail);
  }
  const path = rect(x0, z0, x1, z1);
  sweep(out, 'plaster', path, [[0.35, -1.2], [0.35, 0.8], [0.02, 1]], STONE);
  sweep(out, 'plaster', path, [[0, 9.5], [0.28, 9.6], [0.28, 9.95], [0.06, 10]], WHITE);
  sweep(out, 'plaster', path, [[0, H - 0.9], [0.2, H - 0.85], [0.25, H - 0.3], [0.62, H - 0.1], [0.62, H + 0.08], [-0.2, H + 0.2]], WHITE);
  for (const u of [0.5, 1.75, L - 1.75, L - 0.5]) {
    stud(out, 'plaster', F, u - 0.58, u + 0.58, 0.8, 1.7, 0, 0.95, WHITE);
    shaft(out, F, u, 0.4, 1.7, 9.6, 0.45, detail);
    stud(out, 'plaster', F, u - 0.42, u + 0.42, 10, H - 0.9, 0, 0.3, WHITE, { top: false });
  }
  // Rusticated blocks between and beside the columns.
  const rows = detail > 2 ? 11 : 6;
  for (const i of range(rows)) {
    const y = 1.7 + (7.7 * i) / rows;
    flat(out, 'plaster', F, 2.25, L - 2.25, y, y + 0.09, 0.05, JOINT);
    if (detail > 2) for (const s of [0.5, 1.5]) flat(out, 'plaster', F, 2.25 + s + (i % 2) * 0.55 - 0.03, 2.25 + s + (i % 2) * 0.55 + 0.03, y, y + 7.7 / rows, 0.05, JOINT);
  }
  win(out, F, L / 2, 1.9, 1, 2, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.2 });
  win(out, F, L / 2, 5.6, 0.62, 1.1, detail, { color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.18, bars: [1, 1] });
  win(out, F, L / 2, 10.3, 0.8, 1.6, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.2, sill: false });
  const S = facade([x1, z1], [0, -1]),
    N = facade([x0, z0], [0, 1]);
  for (const G of [S, N]) {
    win(out, G, 3.2, 2.2, 0.9, 1.9, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.2 });
    win(out, G, 3.2, 10.3, 0.8, 1.5, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.2, sill: false });
  }
  brackets(out, { ...F, length: L }, H - 0.32, 0.35, 0.2, 0.5, detail > 2 ? 0.55 : 1.1, 0.2, detail > 2 ? GOLD : WHITE, 'plaster');
  crest(out, F, L / 2, L * 0.47, H + 0.1, 5.4, -0.05, detail);
}

/** A window of the side walls: tall, framed by little white columns under a broken pediment. */
function grand(out, F, u, y, w, h, detail) {
  if (detail < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.12, GLASS);
  win(out, F, u, y, w, h, detail, { color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.16, bars: [1, 4] });
  for (const s of [-1, 1]) stud(out, 'plaster', F, u + s * (w / 2 + 0.38) - 0.13, u + s * (w / 2 + 0.38) + 0.13, y - 0.1, y + h + 0.5, 0, 0.26, WHITE);
  gablet2(out, 'plaster', F, u, [[w / 2 + 0.7, y + h + 0.45], [w / 2 + 0.7, y + h + 0.65], [0.3, y + h + 1.35], [0.12, y + h + 1.6]], 0, 0.3, WHITE, { back: false });
  if (detail > 2) flat(out, 'gold', F, u - 0.28, u + 0.28, y + h + 0.62, y + h + 0.98, 0.36, GOLD);
}

/** The east end, one apse: a rounded wall with cornice and a black dome of a roof. */
function apse(out, [x, z], r, H, top, detail, { from = 175, to = 365, k = 1 } = {}) {
  const n = pick(detail, 3, 5, 10, 20);
  const at = (i, q) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [x + q * Math.cos(a), z + q * Math.sin(a) * k];
  };
  const band = (y, q, Y, Q, slot, color) => {
    for (const i of range(n)) {
      const [a, b] = [at(i, q), at(i + 1, q)],
        [c, d] = [at(i + 1, Q), at(i, Q)];
      if (Q < 0.01) tri(out, slot, [b[0], y, b[1]], [a[0], y, a[1]], [x, Y, z], color);
      else quad4(out, slot, [b[0], y, b[1]], [a[0], y, a[1]], [d[0], Y, d[1]], [c[0], Y, c[1]], color);
    }
  };
  if (detail > 1) {
    band(-1.2, r + 0.06, 2.3, r + 0.06, 'plaster', BASE);
    band(2.3, r + 0.06, 2.32, r, 'plaster', BASE);
    band(2.32, r, H - 0.9, r, 'plaster', BLUE);
    band(H - 0.9, r, H - 0.85, r + 0.14, 'plaster', WHITE);
    band(H - 0.85, r + 0.14, H - 0.25, r + 0.18, 'plaster', WHITE);
    band(H - 0.25, r + 0.18, H - 0.1, r + 0.48, 'plaster', WHITE);
    band(H - 0.1, r + 0.48, H + 0.08, r + 0.48, 'roof', BLACK);
  } else {
    band(-1.2, r, H - 0.6, r, 'plaster', BLUE);
    band(H - 0.6, r, H + 0.05, r + 0.4, 'plaster', WHITE);
  }
  const e = r + (detail > 1 ? 0.48 : 0.4),
    y = H + (detail > 1 ? 0.08 : 0.05);
  if (detail) {
    band(y, e, y + (top - y) * 0.62, e * 0.66, 'roof', BLACK);
    band(y + (top - y) * 0.62, e * 0.66, top, 0, 'roof', BLACK);
  } else band(y, e, top, 0, 'roof', BLACK);
  // Closed toward the church, where the roof stands over its neighbours.
  const [a, b] = [at(0, e), at(n, e)];
  face(out, 'plaster', [[a[0], -1.2, a[1]], [b[0], -1.2, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], [0, 0, 1], BLUE);
  face(out, 'roof', [[a[0], y, a[1]], [b[0], y, b[1]], [x, top, z]], [0, 0, 1], BLACK);
  return (deg, off = 0) => {
    const a = (deg * Math.PI) / 180;
    return facade([x + (r * Math.cos(Math.PI / n / 2) + off) * Math.cos(a), z + (r * Math.cos(Math.PI / n / 2) + off) * Math.sin(a) * k], [Math.sin(a), -Math.cos(a)]);
  };
}

/** Everything of the cathedral that stands to one side of its axis (drawn for +x and mirrored). */
function half(out, detail) {
  // Transept arm with its low black dome under the drum.
  block(out, 'plaster', 9.9, -5.2, 20.6, 5.1, -1.2, 13.2, BLUE, { topSlot: 'roof', topColor: BLACK });
  if (detail) sweep(out, 'plaster', rect(9.9, -5.2, 20.6, 5.1), detail > 1 ? [[0, 12.3], [0.18, 12.35], [0.22, 13], [0.55, 13.15], [0.55, 13.35], [-0.6, 13.5]] : [[0, 12.4], [0.5, 13.2], [-0.4, 13.4]], WHITE);
  block(out, 'plaster', 9.8, -4.75, 14.9, 4.65, 13, 15, WHITE, { topSlot: 'roof', topColor: BLACK });
  turned(out, 'plaster', [14.9, 0], detail > 1 ? [[13, 4.6], [14.9, 4.6], [15.1, 4.95], [15.3, 4.95]] : [[13, 4.7], [15.3, 4.95]], pick(detail, 6, 10, 16, 24), WHITE);
  turned(out, 'roof', [14.9, 0], detail > 1 ? [[15.3, 4.95], [16.2, 4.55], [17.1, 3.8], [17.8, 2.7]] : detail ? [[15.3, 4.95], [16.6, 4.3], [17.8, 2.5]] : [[15.3, 4.95], [17.8, 2.5]], pick(detail, 6, 10, 16, 24), BLACK);
  cupola(out, [14.9, 0.1], 3, 17.2, 21.6, detail);
  // Side aisle to the west: its front rises toward the nave.
  const A = facade([9.9, 14.2], [1, 0]),
    P = A.P,
    [ha, hb, w] = [17.2, 12.7, 10.5];
  quad4(out, 'plaster', P(0, -1.2, 0), P(w, -1.2, 0), P(w, hb, 0), P(0, ha, 0), BLUE);
  quad4(out, 'plaster', [20.4, -1.2, 14.2], [20.4, -1.2, 5], [20.4, hb, 5], [20.4, hb, 14.2], BLUE);
  quad4(out, 'roof', [9.8, ha, 14.2], [20.4, hb, 14.2], [20.4, hb, 5], [9.8, ha, 5], BLACK);
  quad4(out, 'plaster', [20.4, 12, 5], [9.8, 12, 5], [9.8, ha, 5], [20.4, hb, 5], BLUE);
  quad4(out, 'plaster', [9.8, 15.5, 5], [9.8, 15.5, 14.2], [9.8, ha, 14.2], [9.8, ha, 5], WHITE);
  if (detail) {
    const t = detail > 1 ? 0.4 : 0.3;
    face(out, 'plaster', [P(-0.1, ha - 0.75, t), P(w + 0.4, hb - 0.9, t), P(w + 0.4, hb + 0.1, t), P(-0.1, ha + 0.25, t)], out3(A), WHITE);
    face(out, 'roof', [P(-0.1, ha + 0.25, t), P(w + 0.4, hb + 0.1, t), P(w + 0.4, hb + 0.1, -0.5), P(-0.1, ha + 0.25, -0.5)], UP, BLACK);
    face(out, 'plaster', [P(-0.1, ha - 0.75, t), P(w + 0.4, hb - 0.9, t), P(w + 0.4, hb - 0.9, 0), P(-0.1, ha - 0.75, 0)], DOWN, WHITE);
    const R = facade([20.4, 14.2], [0, -1]);
    stud(out, 'plaster', R, -0.4, 9.2, hb - 0.9, hb + 0.1, 0, 0.4, WHITE, { bottom: true });
  }
  if (detail > 1) {
    fbox(out, 'plaster', A, 0, w, -1.2, 2.2, 0, 0.08, BASE);
    fbox(out, 'plaster', A, 0, w, 9.7, 10.1, 0, 0.3, WHITE, { bottom: true });
    if (detail > 2) quad4(out, 'plaster', A.P(3.4, 12.6, 0.06), A.P(4.3, 11.8, 0.06), A.P(5.2, 12.6, 0.06), A.P(4.3, 13.4, 0.06), WHITE);
    if (detail > 2) quad4(out, 'glass', A.P(3.7, 12.6, 0.12), A.P(4.3, 12.05, 0.12), A.P(4.9, 12.6, 0.12), A.P(4.3, 13.15, 0.12), GLASS);
    // The side door under its icon.
    pane(out, 'glass', A, arch(4.3, 0.75, 0.2, 2.6, 0.75, detail), 0.12, DARK);
    for (const s of [-1, 1]) stud(out, 'plaster', A, 4.3 + s * 1.15 - 0.2, 4.3 + s * 1.15 + 0.2, 0, 3.9, 0, 0.4, WHITE);
    gablet2(out, 'plaster', A, 4.3, [[1.6, 3.9], [1.6, 4.2], [0.8, 4.5], [0.7, 5.6], [0.25, 6.1]], 0, 0.4, WHITE, { back: false });
    pane(out, 'gold', A, arch(4.3, 0.42, 4.4, 5, 0.42, 2), 0.46, GOLD);
  }
  for (const u of detail ? [2.6, 6.1] : []) grand(out, A, u, 6.3, 1.25, 2.6, detail);
  const E = facade([20.6, 5.1], [0, -1]);
  if (detail) grand(out, E, 5.2, 6.3, 1.25, 2.6, detail);
  // Buttresses: four to the side, one to the front.
  const side = facade([20.4, 0], [0, -1]);
  for (const z of [-3.9, 3.95, 8.55, 13]) if (detail || z !== 8.55) flying(out, side, -z, 6.9, 8.8, 11, detail);
  flying(out, facade([0, 14.2], [1, 0]), 19.15, 6.6, 8.8, 11, detail);
  // The two eastern apses of this side.
  const big = apse(out, [15, -10], 6, 11.6, 14.6, detail, { from: 180, to: 375 });
  quad4(out, 'plaster', [20.75, -1.2, -5], [20.75, -1.2, -9], [20.75, 11.2, -9], [20.75, 11.2, -5], BLUE);
  quad4(out, 'plaster', [9.1, -1.2, -10], [9.1, -1.2, -13.6], [9.1, 11.5, -13.6], [9.1, 11.5, -10], BLUE);
  block(out, 'roof', 9.9, -10, 20.7, -5, 11.2, 11.9, BLACK);
  for (const a of detail ? (detail > 1 ? [237, 270, 303, 336] : [250, 290, 330]) : []) grand(out, big(a, detail > 1 ? 0.02 : 0.1), 0, 5.7, 1.05, 2.3, detail);
  const small = apse(out, [7.05, -14.4], 3.1, 14.2, 15.9, detail, { from: 165, to: 370 });
  if (detail) win(out, small(278, 0.03), 0, 3.3, 0.8, 2.5, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.3 });
  cupola(out, [6.75, -10.5], 3.05, 16.1, 21, detail);
  cupola(out, [6.7, 10.7], 3, 16.1, 21.9, detail);
}

function cathedral(out, detail) {
  // Nave block with its white cornice, low black roof and the gable of the west front.
  const [x, z0, z1, H] = [10.15, -14, 14.2, 16.4];
  block(out, 'plaster', -x, z0, x, z1, -1.2, H, BLUE, { topSlot: 'roof', topColor: BLACK });
  if (detail) sweep(out, 'plaster', rect(-x, z0, x, z1), detail > 1 ? [[0, H - 1.1], [0.2, H - 1.05], [0.24, H - 0.4], [0.6, H - 0.15], [0.6, H + 0.1], [-0.6, H + 0.3]] : [[0, H - 1], [0.5, H], [-0.5, H + 0.2]], WHITE);
  const F = facade([0, z1], [1, 0]);
  fbox(out, 'plaster', F, -5.6, 5.6, H - 0.2, 18.4, -1.6, 0, WHITE);
  if (detail) hipRoof(out, 'roof', -4.6, 4, 4.6, 13.8, H + 0.1, 20.4, BLACK, { over: 0, thick: 0, gables: true });
  crest(out, F, 0, 5.3, 18.3, 5, 0.05, detail);
  if (detail > 1) sweep(out, 'plaster', [[-5.6, 12.6], [-5.6, 14.2], [5.6, 14.2], [5.6, 12.6]], [[0, 17.7], [0.4, 18.2], [0.4, 18.45], [-0.2, 18.5]], WHITE, { closed: false });
  if (detail > 1) brackets(out, { ...facade([-5.6, 14.2], [1, 0]), length: 11.2 }, 18.1, 0.4, 0, 0.3, detail > 2 ? 0.7 : 1.4, 0.24, detail > 2 ? GOLD : SHADE, 'plaster');
  // Saint Michael in gilded copper on the crest, a plain winged figure.
  if (detail) {
    figure(out, F.P(0, 23.3, -0.3), 2.2, detail, { slot: 'gold', color: GOLD });
    if (detail > 1) for (const s of [-1, 1]) face(out, 'gold', [F.P(s * 0.1, 24.3, -0.4), F.P(s * 1.05, 25.6, -0.5), F.P(s * 0.8, 24.2, -0.45)], out3(F), GOLD2);
  }
  mainDome(out, detail);
  both(out, (o) => {
    half(o, detail);
    pylon(o, detail);
  });
  const mid = apse(out, [0, -14.1], 5.75, 15.7, 17.5, detail);
  if (!detail) return;
  for (const [a, y] of [[250, 3.3], [290, 3.3]]) win(out, mid(a, 0.03), 0, y, 0.95, 2.7, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.32 });
  const I = mid(270, 0.03);
  if (detail > 1) {
    pane(out, 'plaster', I, arch(0, 0.82, 10, 12, 0.82, 3), 0.08, WHITE);
    pane(out, 'plaster', I, arch(0, 0.5, 10.3, 11.9, 0.5, 3), 0.14, ICON);
  }
  // West windows and the porch between the pylons.
  for (const [u, y, h, w] of [[-1.75, 8.2, 3.4, 1.05], [0, 8.6, 3.9, 1.1], [1.75, 8.2, 3.4, 1.05], [0, 13.6, 2.2, 1]]) win(out, F, u, y, w, h, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.22, bars: [1, 5] });
  block(out, 'plaster', -2.2, 14, 2.2, 18.6, -1.2, 4.6, SKY, { top: false });
  hipRoof(out, 'roof', -2.2, 14.2, 2.2, 18.6, 4.9, 6.3, GREEN, { over: 0.5, thick: detail ? 0.4 : 0 });
  const D = facade([0, 18.6], [1, 0]);
  if (detail < 2) return flat(out, 'glass', D, -0.7, 0.7, -0.2, 3, 0.12, DARK);
  pane(out, 'glass', D, arch(0, 0.85, 0.2, 2.5, 0.85, detail), 0.08, DARK);
  for (const u of [-1.9, -1.35, 1.35, 1.9]) shaft(out, D, u, 0.17, 0.4, 4.5, 0.3, detail);
  turned(out, 'gold', [0, 16.4], [[6.2, 0.35], [6.6, 0.5], [7, 0.15], [7.2, 0.35], [7.6, 0.35], [7.9, 0.03]], 8, GOLD);
}

/** The bell tower in its own axes: three tiers over the gate, the clock and the gilded helmet. */
function bellTower(out, detail) {
  const A = [9.15, 5.95, 11.2],
    B = [5.65, 23.6],
    C = [4.7, 29.6];
  const gate = { half: 1.75, low: -1.2, spring: 2.5, rise: 1.75 };
  const steps = pick(detail, 1, 2, 3, 5);
  const hole = arch(0, gate.half, gate.low, gate.spring, gate.rise, steps);
  const front = facade([0, 6.35], [1, 0]),
    back = facade([0, -6.35], [-1, 0]);
  // Lowest tier: wings and the deeper middle with the gateway through it.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-A[0], -5.4] : [5.4, A[0]];
    block(out, 'plaster', a, -A[1], b, A[1], -1.2, A[2], SKY, { topSlot: 'roof', topColor: GREEN });
  }
  for (const F of [front, back]) {
    if (detail) pierced(out, 'plaster', F, -5.7, 5.7, -1.2, A[2], hole, 0, SKY);
    else flat(out, 'plaster', F, -5.7, 5.7, -1.2, A[2], 0, SKY);
  }
  if (detail) reveal(out, 'plaster', front, hole, hole, 0, -12.7, SHADE);
  else flat(out, 'glass', front, -1.75, 1.75, -1, 3.8, 0.12, DARK);
  for (const s of [-1, 1]) quad4(out, 'plaster', ...(s < 0 ? [[-5.7, -1.2, -6.35], [-5.7, -1.2, 6.35], [-5.7, A[2], 6.35], [-5.7, A[2], -6.35]] : [[5.7, -1.2, 6.35], [5.7, -1.2, -6.35], [5.7, A[2], -6.35], [5.7, A[2], 6.35]]), SKY);
  quad4(out, 'roof', [-5.7, A[2], 6.35], [5.7, A[2], 6.35], [5.7, A[2], -6.35], [-5.7, A[2], -6.35], GREEN);
  const plan = [[-A[0], -A[1]], [-A[0], A[1]], [-5.75, A[1]], [-5.75, 6.35], [5.75, 6.35], [5.75, A[1]], [A[0], A[1]], [A[0], -A[1]], [5.75, -A[1]], [5.75, -6.35], [-5.75, -6.35], [-5.75, -A[1]]];
  const crown = (y) => (detail > 1 ? [[0, y - 0.9], [0.2, y - 0.85], [0.22, y - 0.35], [0.6, y - 0.12], [0.6, y + 0.1], [-0.1, y + 0.25]] : [[0, y - 0.6], [0.45, y], [-0.2, y + 0.2]]);
  if (detail) sweep(out, 'plaster', plan, crown(A[2]), WHITE);
  // Green skirts climbing to the second tier.
  if (detail) for (const s of [-1, 1]) {
    const [a, b] = [s * (A[0] + 0.3), s * B[0]];
    const t = 13.1, y = A[2] + 0.2, k = A[1] + 0.3;
    face(out, 'roof', [[a, y, k], [a, y, -k], [b, t, -k + 1.5], [b, t, k - 1.5]], [s, 1, 0], GREEN);
    face(out, 'roof', [[a, y, k], [b, y, k], [b, t, k - 1.5]], [0, 1, 1], GREEN);
    face(out, 'roof', [[a, y, -k], [b, y, -k], [b, t, -k + 1.5]], [0, 1, -1], GREEN);
  }
  block(out, 'plaster', -B[0], -B[0], B[0], B[0], A[2], B[1], SKY, { topSlot: 'roof', topColor: GREEN });
  sweep(out, 'plaster', rect(-B[0], -B[0], B[0], B[0]), crown(B[1]), WHITE);
  block(out, 'plaster', -C[0], -C[0], C[0], C[0], B[1], C[1], SKY, { topSlot: 'roof', topColor: GREEN });
  sweep(out, 'plaster', rect(-C[0], -C[0], C[0], C[0]), crown(C[1]), WHITE);
  if (detail) turned(out, 'roof', [0, 0], [[B[1] + 0.2, B[0] * 1.45], [B[1] + 0.9, C[0] * 1.42]], 4, GREEN, { rotation: Math.PI / 4 });
  // Helmet, white lantern, two bulbs.
  const n = pick(detail, 6, 8, 16, 32);
  const H = [[0, 4.1], [0.8, 4.4], [1.9, 4.5], [3, 4.25], [3.9, 3.6], [4.7, 2.7], [5.4, 2], [6, 1.65]].map(([y, r]) => [y + C[1] + 0.1, r]);
  turned(out, 'gold', [0, 0], detail > 1 ? H : sparse(H, [0, 2, 4, 7]), n, GOLD, { rotation: Math.PI / 8, capTop: true });
  turned(out, 'gold', [0, 0], detail ? [[35.7, 1.65], [35.75, 1.4], [37.2, 1.35]] : [[35.7, 1.65], [37.2, 1.5]], pick(detail, 4, 6, 8, 16), WHITE, { capTop: true });
  const T = [[37.2, 1.35], [37.22, 1.95], [37.5, 1.9], [38, 1.55], [38.5, 1.72], [39.3, 1.72], [40, 1.4], [40.6, 0.88], [41, 0.82], [41.5, 1.02], [42.1, 0.98], [42.8, 0.55], [43.8, 0.22], [45.4, 0.08]];
  turned(out, 'gold', [0, 0], detail > 1 ? T : sparse(T, detail ? [1, 3, 5, 7, 9, 11, 13] : [1, 5, 7, 13]), pick(detail, 4, 6, 12, 20), GOLD);
  orthodox(out, 'gold', [0, 0], 45.4, 2.9, detail, GOLD2);
  if (!detail) return;
  for (const [i, F] of sides(0, 0, B[0]).entries()) {
    // Second tier: the bell opening in its white frame, pilasters, small panels.
    if (detail < 2) {
      flat(out, 'glass', F, -0.9, 0.9, 15.6, 19.8, 0.12, DARK);
      for (const u of [-4.9, -2.6, 2.6, 4.9]) flat(out, 'plaster', F, u - 0.5, u + 0.5, A[2], B[1] - 0.6, 0.12, WHITE);
    } else {
      const o = arch(0, 0.9, 15.4, 18.9, 0.9, steps);
      pane(out, 'glass', F, o, 0.06, DARK);
      reveal(out, 'plaster', F, arch(0, 1.35, 15.4, 18.9, 1.35, steps), o, 0.3, 0.3, WHITE);
      reveal(out, 'plaster', F, arch(0, 1.35, 15.4, 18.9, 1.35, steps), arch(0, 1.35, 15.4, 18.9, 1.35, steps), 0, 0.3, WHITE);
      stud(out, 'plaster', F, -1.7, 1.7, 14.9, 15.4, 0, 0.45, WHITE, { bottom: true });
      gablet2(out, 'plaster', F, 0, [[1.7, 20.5], [1.7, 20.85], [0.25, 21.9], [0.25, 22.1]], 0, 0.4, WHITE, { back: false });
      for (const s of [-1, 1]) {
        pilaster(out, F, s * 5.05, 0.5, A[2] + 0.4, B[1] - 0.9, 0.24, detail, { color: WHITE, slot: 'plaster', cap: 0.6 });
        pilaster(out, F, s * 2.55, 0.42, A[2] + 0.4, B[1] - 0.9, 0.24, detail, { color: WHITE, slot: 'plaster', cap: 0.6 });
        flat(out, 'plaster', F, s * 3.8 - 0.32, s * 3.8 + 0.32, 15.6, 17.8, 0.1, WHITE);
        flat(out, 'plaster', F, s * 3.8 - 0.65, s * 3.8 + 0.65, 16.6, 17.2, 0.11, WHITE);
        win(out, F, s * 3.8, 19.2, 0.6, 1.1, detail, { color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.18, bars: [1, 2], sill: false });
      }
      stud(out, 'plaster', F, -5.55, 5.55, 14.3, 14.6, 0, 0.3, WHITE, { bottom: true });
      if (detail > 2) for (const k of [0, 1, 2]) flat(out, 'plaster', F, -0.85, 0.85, 15.55 + k * 0.35, 15.65 + k * 0.35, 0.16, RED);
    }
    const G = sides(0, 0, C[0])[i];
    pane(out, 'plaster', G, ring(0, 26.8, 1.35, 1.35, detail > 2 ? 24 : 10), 0.14, WHITE);
    if (detail > 1) {
      hoop(out, 'gold', G, 0, 26.8, 0.95, 0.95, 0.1, 0.2, detail > 2 ? 24 : 10, GOLD, 0.14);
      for (const k of range(12)) {
        const a = (k / 12) * 2 * Math.PI;
        const [u, y] = [1.18 * Math.sin(a), 26.8 + 1.18 * Math.cos(a)];
        flat(out, 'glass', G, u - 0.07, u + 0.07, y - 0.12, y + 0.12, 0.22, DARK);
      }
      quad4(out, 'gold', G.P(-0.05, 26.75, 0.25), G.P(0.05, 26.75, 0.25), G.P(0.05, 27.6, 0.25), G.P(-0.05, 27.6, 0.25), GOLD);
      quad4(out, 'gold', G.P(-0.65, 26.75, 0.25), G.P(0, 26.75, 0.25), G.P(0, 26.86, 0.25), G.P(-0.65, 26.86, 0.25), GOLD);
      for (const s of [-1, 1]) for (const u of [4.25, 2.3]) stud(out, 'plaster', G, s * u - 0.38, s * u + 0.38, B[1] + 0.9, C[1] - 0.9, 0, 0.2, WHITE, { top: false });
    } else for (const s of [-1, 1]) flat(out, 'plaster', G, s * 4.1 - 0.5, s * 4.1 + 0.5, B[1], C[1] - 0.5, 0.12, WHITE);
  }
  // The gate's white rusticated front and the icons over it.
  for (const F of [front, back]) {
    if (detail < 2) {
      flat(out, 'plaster', F, -3.6, 3.6, 4.4, 8.4, 0.12, WHITE);
      for (const s of [-1, 1]) flat(out, 'plaster', F, s * 2.7 - 0.9, s * 2.7 + 0.9, -1.2, 4.4, 0.12, WHITE);
      continue;
    }
    pierced(out, 'plaster', F, -3.6, 3.6, -1.2, 8.3, hole, 0.3, WHITE);
    reveal(out, 'plaster', F, hole, hole, 0.3, 0, WHITE);
    stud(out, 'plaster', F, -3.8, 3.8, 8.3, 8.7, 0, 0.5, WHITE, { bottom: true });
    for (const s of [-1, 1]) quad4(out, 'plaster', ...(s < 0 ? [F.P(-3.6, -1.2, 0), F.P(-3.6, -1.2, 0.3), F.P(-3.6, 8.3, 0.3), F.P(-3.6, 8.3, 0)] : [F.P(3.6, -1.2, 0.3), F.P(3.6, -1.2, 0), F.P(3.6, 8.3, 0), F.P(3.6, 8.3, 0.3)]), WHITE);
    for (const y of detail > 2 ? [0.9, 1.7, 2.5, 3.3, 4.9, 5.7, 6.5, 7.3] : [1.4, 2.8, 5.4, 6.8])
      for (const s of [-1, 1]) flat(out, 'plaster', F, y > 4.6 ? (s < 0 ? -3.5 : 0) : s < 0 ? -3.5 : 1.95, y > 4.6 ? (s < 0 ? 0 : 3.5) : s < 0 ? -1.95 : 3.5, y, y + 0.07, 0.35, SHADE);
    for (const u of [-2.1, 0, 2.1]) {
      pane(out, 'plaster', F, arch(u, u ? 0.55 : 0.75, 8.9, u ? 9.6 : 9.7, u ? 0.55 : 0.75, detail), 0.12, WHITE);
      pane(out, 'gold', F, arch(u, u ? 0.36 : 0.5, 9, u ? 9.6 : 9.7, u ? 0.36 : 0.5, detail), 0.18, u ? GOLD2 : GOLD);
    }
    for (const s of [-1, 1]) for (const u of [4.35, 5.2]) pilaster(out, F, s * u, 0.34, 0.9, A[2] - 0.9, 0.25, detail, { color: WHITE, slot: 'plaster', cap: 0.5 });
    for (const s of [-1, 1]) stud(out, 'plaster', F, s * 4.78 - 0.95, s * 4.78 + 0.95, -1.2, 0.9, 0, 0.5, STONE);
  }
  for (const s of [-1, 1]) {
    const W = s > 0 ? facade([A[0], 0], [0, -1]) : facade([-A[0], 0], [0, 1]);
    const Q = facade([s * 7.45, A[1]], [1, 0]),
      R = facade([s * 7.45, -A[1]], [-1, 0]);
    for (const [G, w] of [[W, 5.5], [Q, 1.5], [R, 1.5]]) {
      for (const k of [-1, 1]) flat(out, 'plaster', G, k * w - 0.34, k * w + 0.34, -1.2, A[2] - 0.5, 0.12, WHITE);
      for (const y of [1.6, 5]) win(out, G, 0, y, 0.9, 1.5, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.2 });
    }
    if (detail > 1) for (const k of [-2.7, 2.7]) win(out, W, k, 5, 0.9, 1.5, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.2 });
  }
}

/** The refectory church in its own axes: a long white hall under a shingled mansard, apse and wooden dome to -Z. */
function refectory(out, detail) {
  const [hx, hz, H] = [7.5, 15.6, 5.4];
  block(out, 'plaster', -hx, -hz, hx, hz, -1.2, H, WHITE, { top: false });
  const roofs = [[hx + 0.7, hz + 0.7, H - 0.1], [hx - 2.6, hz - 2.6, 9.1], [hx - 2.3, hz - 2.3, 9.3], [0.05, hz - 6.8, 11.6]];
  const corners = ([a, b, y]) => [[-a, y, b], [a, y, b], [a, y, -b], [-a, y, -b]];
  for (const i of detail ? [0, 1, 2] : [0, 2]) {
    const p = corners(roofs[i]),
      q = corners(roofs[i + 1]);
    for (const k of range(4)) quad4(out, 'roof', p[k], p[(k + 1) % 4], q[(k + 1) % 4], q[k], SHINGLE);
  }
  if (!detail) for (const k of range(4)) {
    const p = corners(roofs[1]), q = corners(roofs[2]);
    quad4(out, 'roof', p[k], p[(k + 1) % 4], q[(k + 1) % 4], q[k], SHINGLE);
  }
  const under = corners(roofs[0]);
  quad4(out, 'roof', under[3], under[2], under[1], under[0], SHINGLE);
  // Apse and the drum over it.
  const E = [[-4.2, -15.4], [4.2, -15.4], [4.2, -22.8], [2.2, -24.9], [-2.2, -24.9], [-4.2, -22.8]];
  extrude(out, 'plaster', E, -1.2, 5, WHITE, { top: false });
  const e = offset(outwardRing(E), 0.5);
  for (const i of range(6)) tri(out, 'roof', [e[i][0], 4.95, e[i][1]], [e[(i + 1) % 6][0], 4.95, e[(i + 1) % 6][1]], [0, 8, -19.6], SHINGLE);
  cap(out, 'roof', e, 4.93, SHINGLE, { down: true });
  const at = [0, -18.6];
  tower(out, 'plaster', at, 2.7, 8, 4, 9.7, WHITE, { rotation: Math.PI / 8, top: false });
  const W = [[9.6, 3.1], [9.75, 3.1], [10.3, 2.4], [11.2, 2.75], [12.1, 2.7], [13, 2.1], [13.9, 1.2], [14.2, 1.55], [14.35, 1.05], [15.8, 1], [15.85, 1.5], [16.3, 1.05], [17, 1.25], [17.7, 1.2], [18.4, 0.7], [19.4, 0.2], [20.3, 0.07]];
  turned(out, 'roof', at, detail > 1 ? W : sparse(W, detail ? [0, 2, 3, 6, 9, 12, 16] : [0, 3, 6, 12, 16]), pick(detail, 4, 6, 8, 16), SHINGLE, { rotation: Math.PI / 8 });
  orthodox(out, 'roof', at, 20.3, 1.9, detail, DARK);
  if (!detail) return;
  if (detail > 1) for (const F of faces(at, 2.7, 8, Math.PI / 8)) win(out, F, 0, 7, 0.6, 1.7, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.16, sill: false });
  const long = [facade([-hx, 0], [0, 1]), facade([hx, 0], [0, -1])];
  for (const [k, F] of long.entries()) {
    const s = k ? -1 : 1;
    if (detail > 1) {
      stud(out, 'plaster', F, -hz - 0.1, hz + 0.1, -1.2, 0.5, 0, 0.16, STONE);
      stud(out, 'plaster', F, -hz - 0.15, hz + 0.15, 4.6, 5.25, 0, 0.3, WHITE, { bottom: true, top: false });
    }
    for (const u of [-13.4, -10.6, -7.9, -5.2, 5, 7.7, 10.4, 13.2]) win(out, F, s * u, 1.5, 0.95, 1.8, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.26, bars: [1, 3] });
    if (detail > 1) for (const u of [-14.8, -9.2, -3.8, 3.8, 9.1, 14.8]) stud(out, 'plaster', F, s * u - 0.3, s * u + 0.3, 0.5, 4.6, 0, 0.2, WHITE, { top: false });
    pane(out, 'glass', F, arch(0, 0.85, -0.2, 2, 0.85, pick(detail, 1, 1, 3, 5)), 0.12, DARK);
    if (detail > 1) reveal(out, 'plaster', F, arch(0, 1.25, -0.2, 2, 1.25, 3), arch(0, 0.85, -0.2, 2, 0.85, 3), 0.26, 0.26, WHITE);
    if (detail > 1) for (const u of [-8.5, 0, 8.5]) {
      const G = (y, d, a) => F.P(u + a, y, -d);
      face(out, 'glass', [G(6.7, 0.45, -0.5), G(6.7, 0.45, 0.5), G(7.35, 0.55, 0.5), G(7.35, 0.55, -0.5)], out3(F), DARK);
      face(out, 'roof', [G(7.35, 0.4, -0.75), G(7.35, 0.4, 0.75), G(8, 1.8, 0.75), G(8, 1.8, -0.75)], UP, SHINGLE);
      for (const q of [-0.6, 0.6]) face(out, 'roof', [G(6.6, 0.45, q), G(7.38, 0.45, q), G(7.95, 1.8, q)], [q * F.along[0], 0, q * F.along[1]], SHINGLE);
    }
  }
  const S = facade([0, hz], [1, 0]);
  for (const u of [-4.8, -1.6, 1.6, 4.8]) win(out, S, u, 1.5, 0.95, 1.8, detail, { head: 'round', color: WHITE, glass: u < -4 || u > 4 ? WHITE : GLASS, slot: 'plaster', frame: 0.26 });
}

/** The brothers' range: one yellow storey under a green gable roof. */
function brothers(out, detail) {
  const [hx, hz, H] = [25.6, 4.1, 3.9];
  block(out, 'plaster', -hx, -hz, hx, hz, -1.2, H, CREAM, { top: false });
  hipRoof(out, 'roof', -hx, -hz, hx, hz, H, 6.3, GREEN, { over: 0.5, thick: detail ? 0.3 : 0, gables: true, endSlot: 'plaster', endColor: CREAM });
  if (!detail) return;
  for (const [k, F] of [facade([0, hz], [1, 0]), facade([0, -hz], [-1, 0])].entries())
    for (const i of range(pick(detail, 0, 7, 9, 14))) {
      const n = pick(detail, 0, 7, 9, 14),
        u = -hx + (2 * hx * (i + 0.5)) / n;
      const door = i % 5 === 2 && detail > 1;
      win(out, F, u, door ? 0 : 1, 0.95, door ? 2.6 : 1.7, detail, { head: 'round', color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.18, bars: [1, 2] });
      if (door && detail > 2 && !k) stud(out, 'roof', F, u - 0.9, u + 0.9, 3, 3.2, 0, 1, GREEN, { bottom: true });
    }
}

/** The mural walls on the square: white frames, muted painted panels, a green cap. */
const PAINT = ['8fa3b0', 'c9a878', '9c8f86', 'b7bfae', 'a98570', 'd0c08f'].map(rgb);
function murals(out, detail) {
  const run = (path, painted) => {
    for (let i = 0; i + 1 < path.length; i++) {
      const F = wallFace(path[i], path[i + 1]),
        L = F.length;
      fbox(out, 'plaster', F, -0.2, L + 0.2, -3, 3.5, -0.7, 0, WHITE);
      const P = F.P;
      const g = 0.45;
      face(out, 'roof', [P(-0.4, 3.5, g), P(L + 0.4, 3.5, g), P(L + 0.4, 4.2, -0.35), P(-0.4, 4.2, -0.35)], [F.normal[0], 1, F.normal[1]], GREEN);
      face(out, 'roof', [P(-0.4, 3.5, -0.7 - g), P(L + 0.4, 3.5, -0.7 - g), P(L + 0.4, 4.2, -0.35), P(-0.4, 4.2, -0.35)], [-F.normal[0], 1, -F.normal[1]], GREEN);
      if (detail > 1) face(out, 'plaster', [P(-0.4, 3.48, -0.7 - g), P(L + 0.4, 3.48, -0.7 - g), P(L + 0.4, 3.48, g), P(-0.4, 3.48, g)], DOWN, WHITE);
      if (!detail) continue;
      const n = Math.max(1, Math.round(L / (painted[i] ? 6 : 5)));
      for (const k of range(n)) {
        const a = (L * k) / n + 0.35,
          b = (L * (k + 1)) / n - 0.35;
        flat(out, 'plaster', F, a, b, 0.6, 3.1, detail > 1 ? 0.05 : 0.12, painted[i] ? PAINT[k % 6] : SKY);
        if (detail < 3 || !painted[i]) continue;
        // Standing figures only as tall soft shapes: the paintings themselves are not copied.
        const m = Math.floor((b - a) / 0.9);
        for (const q of range(m)) flat(out, 'plaster', F, a + 0.25 + q * 0.9, a + 0.75 + q * 0.9, 0.8, 2.3 + (q % 3) * 0.2, 0.1, PAINT[(k + q + 2) % 6]);
      }
    }
  };
  run([[-21.4, 75.2], [-0.9, 66.7], [51.2, 41.9]], [1, 0]);
  run([[-29.4, 60.4], [-21.4, 75.2]], [1]);
  run([[-54.1, 71.1], [-46.9, 61.4]], [1]);
  run([[-67.9, 68.9], [-54.1, 71.1]], [1]);
}

function build(out, detail) {
  cathedral(out, detail);
  bellTower(placed(out, { x: -37.95, z: 54.6, turn: 4.5 }), detail);
  refectory(placed(out, { x: 47.3, z: 11.75, turn: 3.3 }), detail);
  brothers(placed(out, { x: -3.5, z: 48.6, turn: 7.96 }), detail);
  if (detail) murals(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['roof', 'plaster', 'glass', 'gold'] });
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
