/**
 * Château de Chantilly: a triangle of pale stone wings standing in its lake. Three round towers with fish-scale
 * domes, stone lanterns and tall needles; the steep-roofed logis; the painting gallery with its glass ridge; the
 * court's domed porch; the open arcades either side of the triumphal gate; the chapel with its slender flèche over
 * a round apse; the older Petit Château with its long row of dormers; the parterre garden; and the raised Terrasse
 * du Connétable with the constable on his horse, the grand stairs and the bridge to the gate.
 *
 * Frame (footprint.json): heading 0, so +X is east and +Z south; Y = 0 is the lake. The wings follow the mapped
 * plan, each drawn in its own turned frame; heights: IGN LiDAR HD, storeys read from photographs
 * (reference-observations.json). One recipe draws all four levels (0 skyline to 3 closeup).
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
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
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
/** A steep gable on a wall face: a field with raking bars, both sides closed, `t` thick. */
function gablet(out, F, u, half, y, Y, d, detail, { color, field = color, slot = 'trim', t = 0.25, w = 0.22 }) {
  const P = F.P,
    q = [[u - half, y], [u + half, y], [u, Y]];
  tri(out, slot, ...q.map(([a, h]) => P(a, h, d)), field);
  tri(out, slot, ...[q[1], q[0], q[2]].map(([a, h]) => P(a, h, d - t)), color);
  quad4(out, slot, P(u - half, y, d - t), P(u - half, y, d), P(u, Y, d), P(u, Y, d - t), color);
  quad4(out, slot, P(u + half, y, d), P(u + half, y, d - t), P(u, Y, d - t), P(u, Y, d), color);
  if (detail < 2) return;
  const k = (w * Math.hypot(half, Y - y)) / (Y - y),
    k2 = (w * Math.hypot(half, Y - y)) / half;
  for (const s of [-1, 1]) face(out, slot, [P(u + s * half, y, d + 0.1), P(u, Y, d + 0.1), P(u, Y - k2, d + 0.1), P(u + s * (half - k), y, d + 0.1)], out3(F), color);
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
// ----------------------------------------------------------------------------------- materials and colors

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  paving: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  green: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const STONE = rgb('cdc3aa'),
  PALE = rgb('dbd3bd'),
  WARM = rgb('c4b797'),
  SHADE = rgb('958a72'),
  DARK = rgb('3b3a36'),
  BASE = rgb('aaa28d');
const SLATE = rgb('6b6d6c'),
  BLUE = rgb('535b66'),
  DOME = rgb('74736c'),
  LEAD = rgb('8f979c');
const GLASS = rgb('4b545c'),
  SKY = rgb('9fb8c4'),
  GRAVEL = rgb('d6cdb8'),
  LAWN = rgb('6d7d4b'),
  BOX = rgb('45562f'),
  BRONZE = rgb('3f4a40'),
  DOOR = rgb('5b4433');

const FOOT = -3; // walls go this far below the lake
const COURT = 6.9;

// ------------------------------------------------------------------------------------------- small parts

/** A stone dormer standing on a wall head: a window between piers under a curved or pointed head. */
function dormer(out, F, u, w, y, h, back, detail, { hood = 'bow', color = PALE, d = 0.1 } = {}) {
  const a = u - w / 2,
    b = u + w / 2,
    Y = y + h;
  stud(out, 'trim', F, a, b, y, Y, -back, d, color, { top: detail < 1 });
  if (detail < 1) return;
  flat(out, 'glass', F, u - w * 0.3, u + w * 0.3, y + h * 0.1, Y - h * 0.1, d + (detail < 2 ? 0.12 : 0.05), GLASS);
  const r = w * 0.34,
    e = 0.2;
  if (hood === 'bow' && detail > 1) {
    const top = [[a - e, Y], ...bowed(w / 2 + e, r, detail > 2 ? 6 : 3).map(([q, v]) => [u + q, Y + 0.25 + v]), [b + e, Y]];
    pane(out, 'trim', F, top, d + 0.2, color);
    reveal(out, 'trim', F, top, top, -back, d + 0.2, color);
  } else {
    const L = [a - e, Y],
      R = [b + e, Y],
      A = [u, Y + r + 0.2];
    tri(out, 'trim', F.P(...L, d + 0.2), F.P(...R, d + 0.2), F.P(...A, d + 0.2), color);
    face(out, 'trim', [F.P(...L, d + 0.2), F.P(...A, d + 0.2), F.P(...A, -back), F.P(...L, -back)], UP, SLATE);
    face(out, 'trim', [F.P(...R, d + 0.2), F.P(...A, d + 0.2), F.P(...A, -back), F.P(...R, -back)], UP, SLATE);
  }
  if (detail < 3) return;
  stud(out, 'trim', F, a - 0.15, b + 0.15, y - 0.15, y + 0.15, d, d + 0.3, color, { bottom: true });
  flat(out, 'glass', F, u - 0.05, u + 0.05, y + h * 0.1, Y - h * 0.1, d + 0.1, color);
  flat(out, 'glass', F, u - w * 0.3, u + w * 0.3, y + h * 0.58, y + h * 0.58 + 0.1, d + 0.11, color);
  flat(out, 'trim', F, u - w * 0.22, u + w * 0.22, Y + 0.3, Y + 0.45 + r * 0.45, d + 0.26, WARM);
}

/** A chimney stack with a panelled face and a heavy cap. */
function chimney(out, x, z, hx, hz, y, Y, detail, color = PALE) {
  block(out, 'trim', x - hx, z - hz, x + hx, z + hz, y, Y, color);
  if (detail < 2) return;
  block(out, 'trim', x - hx - 0.2, z - hz - 0.2, x + hx + 0.2, z + hz + 0.2, Y - 0.9, Y - 0.4, color, { bottom: detail > 2 });
  if (detail > 2) for (const G of sides(x, z, hx, hz)) flat(out, 'trim', G, -0.45, 0.45, Y - 3.4, Y - 1.3, 0.06, SHADE);
}

/** A stone lantern on a dome: a ring of piers round dark openings, a cap and a needle. */
function lantern(out, at, y, r, h, tip, detail, { color = LEAD, slot = 'lead' } = {}) {
  const n = pick(detail, 4, 5, 6, 8);
  if (detail < 2) {
    lathe(out, slot, at, [[y - 0.6, r, r], [y + h, r * 0.9, r * 0.9], [tip, 0, 0]], n, color, { capTop: false });
    return;
  }
  lathe(out, slot, at, [[y - 0.8, r * 1.35, r * 1.35], [y, r * 1.2, r * 1.2], [y + h * 0.12, r * 1.2, r * 1.2]], n, color);
  lathe(out, 'glass', at, [[y + h * 0.1, r * 0.72, r * 0.72], [y + h * 0.72, r * 0.72, r * 0.72]], n, DARK, { capTop: false });
  if (detail > 2)
    for (const i of range(n)) {
      const a = ((i + 0.5) / n) * 2 * Math.PI;
      lathe(out, slot, [at[0] + r * 0.98 * Math.cos(a), at[1] + r * 0.98 * Math.sin(a)], [[y + h * 0.1, r * 0.17, r * 0.17], [y + h * 0.74, r * 0.14, r * 0.14]], 4, color, { capTop: false });
    }
  else for (const i of range(3)) lathe(out, slot, [at[0] + r * 0.9 * Math.cos(i * 2.09), at[1] + r * 0.9 * Math.sin(i * 2.09)], [[y + h * 0.1, r * 0.22, r * 0.22], [y + h * 0.74, r * 0.2, r * 0.2]], 3, color, { capTop: false });
  lathe(out, slot, at, [[y + h * 0.7, r * 0.6, r * 0.6], [y + h * 0.72, r * 1.3, r * 1.3], [y + h * 0.8, r * 1.3, r * 1.3], [y + h * 0.86, r * 0.95, r * 0.95], [y + h, r * 0.55, r * 0.55], [y + h * 1.1, r * 0.12, r * 0.12]], n, color, { capTop: false });
  if (tip > y + h * 1.3) lathe(out, slot, at, [[y + h * 1.05, 0.09, 0.09], [tip, 0.05, 0.05]], 3, DARK);
}

/** Rounded roof rings between two heights: an upright quarter ellipse closing to `r1`. */
const bulge = (r0, r1, y0, y1, n) =>
  range(n + 1).map((i) => {
    const a = ((i / n) * Math.PI) / 2,
      r = r1 + (r0 - r1) * Math.cos(a) ** 0.85;
    return [y0 + (y1 - y0) * Math.sin(a), r, r];
  });

/** One of the three round corner towers; `turns` lists where its windows look (degrees, 0 = south, 90 = east). */
function roundTower(out, at, turns, detail) {
  const n = pick(detail, 6, 8, 16, 28),
    ringOf = (r, m = n) => range(m).map((i) => [at[0] + r * Math.cos((i / m) * 2 * Math.PI), at[1] - r * Math.sin((i / m) * 2 * Math.PI)]);
  if (detail < 1) {
    lathe(out, 'stone', at, [[FOOT, 5.2, 5.2], [18.9, 4.6, 4.6]], 6, STONE, { capTop: false });
    lathe(out, 'slate', at, [[18.9, 4.6, 4.6], [22.8, 3.7, 3.7], [25.6, 0.8, 0.8]], 6, DOME, { capTop: false });
    lathe(out, 'lead', at, [[25.3, 0.9, 0.9], [28.8, 0.8, 0.8], [30.4, 0, 0]], 3, LEAD, { capTop: false });
    return flat(out, 'glass', tangent(at, 4.6, Math.round(turns[0] / 60) * 60 + 0.01), -0.9, 0.9, 10.4, 15.8, 0.2, GLASS);
  }
  if (detail < 2) {
    lathe(out, 'stone', at, [[FOOT, 5.2, 5.2], [6.6, 4.5, 4.5], [17.6, 4.4, 4.4]], n, STONE, { capTop: false });
    lathe(out, 'trim', at, [[17.6, 4.4, 4.4], [18, 5.05, 5.05], [19, 5.05, 5.05], [19.02, 4.3, 4.3], [21.2, 4.2, 4.2]], n, PALE, { capTop: false });
  } else {
    const rust = detail > 2 ? range(7).flatMap((i) => [[0.9 + i * 0.8, 5.05 - i * 0.075, 5.05 - i * 0.075], [1.5 + i * 0.8, 5 - i * 0.075, 5 - i * 0.075], [1.55 + i * 0.8, 4.86 - i * 0.075, 4.86 - i * 0.075], [1.68 + i * 0.8, 4.86 - i * 0.075, 4.86 - i * 0.075]]) : [[0.9, 5.05, 5.05], [6.4, 4.5, 4.5]];
    lathe(out, 'stone', at, [[FOOT, 5.4, 5.4], [0.6, 5.3, 5.3], ...rust], n, BASE, { capTop: false });
    lathe(out, 'trim', at, [[6.4, 4.5, 4.5], [6.7, 4.68, 4.68], [7.1, 4.68, 4.68], [7.2, 4.4, 4.4]], n, PALE, { capTop: false });
    lathe(out, 'stone', at, [[7.2, 4.4, 4.4], [16.9, 4.35, 4.35]], n, STONE, { capTop: false });
    lathe(out, 'trim', at, [[16.9, 4.35, 4.35], [17.1, 4.55, 4.55], [17.5, 4.6, 4.6], [17.8, 5.05, 5.05], [18.05, 5.1, 5.1], [18.05, 4.2, 4.2]], n, PALE, { capTop: false });
    balustrade(out, ringOf(5, detail > 2 ? 16 : 12), 18.05, 1.1, detail, { closed: true, color: PALE, dark: SHADE, thick: 0.35, every: 5 });
    lathe(out, 'stone', at, [[18.05, 4.2, 4.2], [20.9, 4.15, 4.15]], n, STONE, { capTop: false });
    lathe(out, 'trim', at, [[20.9, 4.15, 4.15], [21, 4.45, 4.45], [21.3, 4.45, 4.45]], n, PALE, { capTop: true });
  }
  lathe(out, 'slate', at, bulge(4.25, 1, 21.2, 25.6, pick(detail, 2, 3, 4, 7)), n, DOME, { capTop: detail < 2 });
  lantern(out, at, 25.6, 0.85, 3.6, detail < 1 ? 30 : 34.4, detail);
  for (const t of turns) {
    const F = tangent(at, 4.33, t),
      B = tangent(at, 4.75, t);
    if (detail < 1) {
      flat(out, 'glass', F, -0.85, 0.85, 10.6, 15.6, 0.2, GLASS);
      continue;
    }
    win(out, F, 0, 10.4, 1.7, 5.2, detail, { color: PALE, glass: GLASS, hood: 'bow', d: 0.06, bars: [1, 2] });
    if (detail > 1) win(out, B, 0, 2.7, 1.5, 3.1, detail, { color: PALE, glass: DARK, head: 'round', d: -0.02, bars: [2, 1], sill: false });
    if (detail > 1) stud(out, 'trim', F, -1.7, 1.7, 9.1, 10.3, 0, 0.95, PALE, { bottom: true });
    if (detail > 2) {
      flat(out, 'trim', F, -1.45, 1.45, 9.45, 10.05, 1, SHADE);
      for (const u of [-1.2, 0, 1.2]) flat(out, 'trim', F, u - 0.1, u + 0.1, 9.45, 10.05, 1.05, PALE);
      for (const u of [-1.25, 1.25]) stud(out, 'trim', F, u - 0.22, u + 0.22, 7.9, 9.1, -0.1, 0.7, PALE, { bottom: true });
    }
    const T = tangent(at, 4.2, t);
    dormer(out, T, 0, 2, 18.1, 3.3, 1.2, detail, { d: 0.35 });
  }
  if (detail > 2)
    for (const i of range(turns.length)) {
      const a = turns[i],
        b = turns[i + 1] ?? 400;
      if (b - a > 80 || b > 380) continue;
      const F = tangent(at, 4.33, (a + b) / 2);
      flat(out, 'trim', F, -0.75, 0.75, 11, 14.6, 0.05, PALE);
    }
}

// ---------------------------------------------------------------------------------------- Grand Château

/** The steep-roofed logis between garden and court. Local +X runs southeast, +Z looks to the garden. */
function logis(root, detail) {
  const out = placed(root, { x: -38, z: -5.7, turn: -60.3 });
  const [L, H] = [24, 5.2];
  block(out, 'stone', -L, -H, L, H, FOOT, 15.8, STONE, { top: false });
  block(out, 'trim', -L - 0.45, -H - 0.45, L + 0.45, H + 0.45, 15.2, 15.9, PALE, { bottom: detail > 1 });
  hipRoof(out, 'slate', -L, -H, L, H, 15.9, 25.2, SLATE, { over: 0.1, thick: 0 });
  const [W, E, C, N] = sides(0, 0, L, H);
  const west = [-21, -15.6, -10.2, -4.8];
  for (const u of west) {
    win(out, W, u, 8.6, 1.8, 5.4, detail, { color: PALE, glass: GLASS, hood: detail > 1 ? 'slab' : 'none', bars: [1, 2] });
    win(out, W, u, 2.4, 1.6, 3.6, detail, { color: PALE, glass: DARK, head: 'round', bars: [2, 1] });
    if (detail) dormer(out, W, u, 2, 15.9, 2.5, 2.2, detail);
    if (detail > 2) {
      stud(out, 'trim', W, u - 1.5, u + 1.5, 7.3, 8.3, 0, 0.7, PALE, { bottom: true });
      flat(out, 'trim', W, u - 1.3, u + 1.3, 7.55, 8.1, 0.75, SHADE);
      oculus(out, W, u + 2.7, 12, 0.6, 0.8, detail, { color: PALE, glass: SHADE });
      flat(out, 'trim', W, u + 2.2, u + 3.2, 2.2, 5.4, 0.08, SHADE);
      figure(out, W.P(u + 2.7, 2.2, 0.4), 2.2, detail, { color: PALE });
    }
  }
  if (detail > 1) for (const [a, b] of [[-L, -L + 1.2], [-L + 5.2, -L + 5.8]]) for (const i of range(detail > 2 ? 9 : 0)) stud(out, 'trim', W, a, b, 1.4 + i * 0.8, 2 + i * 0.8, 0, 0.12, PALE);
  if (detail > 1) for (const G of [W, N, C]) stud(out, 'trim', G, G === N ? -H - 0.15 : -L - 0.15, G === N ? H + 0.15 : L + 0.15, 6.6, 7, 0, 0.18, PALE, { bottom: true });
  // Garden end and court side.
  win(out, N, 0, 8.6, 3, 5.6, detail, { color: PALE, glass: GLASS, hood: 'bow', bars: [2, 2] });
  win(out, N, 0, 2.4, 1.8, 3.8, detail, { color: PALE, glass: DARK, head: 'round', bars: [2, 1] });
  if (detail) dormer(out, N, 0, 2.6, 15.9, 2.7, 2.2, detail);
  for (const u of [-19.5, -14.5, -9.5, 2.2, 7.4]) {
    if (detail > 1 || u === -14.5 || u === 2.2) win(out, C, u, 9, 1.8, 4.9, detail, { color: PALE, glass: GLASS, hood: 'slab', bars: [1, 2] });
    if (detail) dormer(out, C, u, 2, 15.9, 2.4, 2.2, detail);
  }
  if (detail) win(out, E, -1.6, 9.6, 1.6, 4, detail, { color: PALE, glass: GLASS, bars: [1, 2] });
  if (detail) dormer(out, E, 0, 2.4, 15.9, 2.6, 2.2, detail, { hood: 'gable' });
  chimney(out, -20.6, 1.4, 1.1, 0.9, 16, 27, detail);
  if (detail) chimney(out, 12, -2.4, 1.1, 0.8, 18, 26.6, detail);
  if (detail > 2) {
    for (const x of [-18.8, 18.8]) lathe(out, 'lead', [x, 0], [[25, 0.35, 0.35], [26.4, 0.12, 0.12], [27.2, 0.3, 0.3], [28, 0.06, 0.06], [32.5, 0.04, 0.04]], 4, LEAD);
    flat(out, 'lead', facade([0, 0.14], [1, 0]), -18.8, 18.8, 24.9, 25.45, 0, LEAD);
    flat(out, 'lead', facade([0, -0.14], [-1, 0]), -18.8, 18.8, 24.9, 25.45, 0, LEAD);
    quad4(out, 'lead', [-18.8, 25.45, 0.14], [18.8, 25.45, 0.14], [18.8, 25.45, -0.14], [-18.8, 25.45, -0.14], LEAD);
  }
  if (!detail) return;
  // The clock turret where the Petit Château begins.
  const T = [-0.4, 5.7],
    n = pick(detail, 5, 6, 10, 16);
  lathe(out, 'stone', T, [[FOOT, 1.55, 1.55], [15.6, 1.5, 1.5]], n, STONE, { capTop: false });
  lathe(out, 'trim', T, [[15.6, 1.5, 1.5], [15.9, 1.85, 1.85], [16.3, 1.85, 1.85], [16.4, 1.6, 1.6], [19.4, 1.6, 1.6], [19.5, 1.9, 1.9], [19.8, 1.9, 1.9]], n, PALE, { capTop: false });
  lathe(out, 'slate', T, [...bulge(1.75, 0.35, 19.8, 21.5, detail > 1 ? 4 : 2), [22, 0.4, 0.4], [23.3, 0, 0]], n, DOME, { capTop: false });
  if (detail > 2) oculus(out, tangent(T, 1.6, 0), 0, 17.9, 0.62, 0.62, detail, { color: PALE, glass: BLUE, rim: 0.2 });
}

/** The painting gallery with a glass ridge, and the lower range before it on the court. Local +Z looks to the court. */
function gallery(root, detail) {
  const out = placed(root, { x: -30.9, z: -33.3, turn: 37.6 });
  block(out, 'stone', -14.4, -4.9, 13.4, 4.9, 6, 17.4, STONE, { top: false });
  const line = [[-14.6, -5.1], [-14.6, 5.1], [13.6, 5.1], [13.6, -5.1]];
  if (!detail) {
    sweep(out, 'lead', line, [[0, 17.4], [-2.6, 20.2]], LEAD);
    cap(out, 'glass', offset(line, -2.6), 20.2, SKY);
    return block(out, 'stone', -14.2, 4.9, 6.6, 9.7, 6, 14.7, STONE, { topSlot: 'lead', topColor: LEAD });
  }
  block(out, 'trim', -14.6, -5.2, 13.6, 5.2, 16.9, 17.5, PALE, { bottom: detail > 1 });
  sweep(out, 'lead', line, [[0, 17.5], [-2.6, 20, LEAD], [-2.6, 20.3, LEAD, 'lead']], LEAD);
  const G = [[-12, -2.5], [-12, 2.5], [11, 2.5], [11, -2.5]];
  sweep(out, 'glass', G, [[0, 20.3], [-2.4, 21]], SKY);
  cap(out, 'glass', offset(G, -2.4), 21, SKY);
  if (detail > 2) for (const i of range(12)) for (const s of [-1, 1]) face(out, 'lead', [[-10.9 + i * 1.9, 20.34, s * 2.5], [-10.75 + i * 1.9, 20.34, s * 2.5], [-10.75 + i * 1.9, 21.04, s * 0.1], [-10.9 + i * 1.9, 21.04, s * 0.1]], UP, LEAD);
  // The court range.
  block(out, 'stone', -14.2, 4.9, 6.6, 9.7, 6, 14.7, STONE, { top: false });
  block(out, 'lead', -14.4, 4.9, 7, 10.1, 14.2, 15, LEAD, { bottom: detail > 1 });
  const F = facade([0, 9.7], [1, 0]);
  if (detail) for (const u of [-10.5, -5.5, -0.5, 4.2]) {
    win(out, F, u, 9.6, 1.6, 2.8, detail, { color: PALE, glass: GLASS, hood: 'gable', bars: [1, 1] });
    if (detail > 2) oculus(out, F, u, 7.8, 0.75, 0.42, detail, { color: PALE, glass: DARK, rim: 0.18 });
  }
  if (detail > 2) for (const u of [-13, -8, -3, 2, 6.2]) pilaster(out, F, u, 0.35, 8.8, 14.1, 0.2, detail, { color: PALE, base: 0.3, cap: 0.6 });
  if (detail > 1) stud(out, 'trim', F, -14.2, 6.6, 8.5, 8.8, 0, 0.15, PALE, { bottom: true });
}

/** The low wing between the west and north towers, and the octagonal Tribune with its glass crown. */
function tribune(out, detail) {
  const P = [[-53.4, -47.2], [-52, -26.5], [-42, -22], [-22, -36], [-19.5, -44]];
  extrude(out, 'stone', P, FOOT, 14.2, STONE, { topSlot: 'lead', topColor: LEAD });
  // Lake front: battered base with arched windows, a glazed gallery above.
  const F = wallFace([-19.5, -44.02], [-53.4, -47.22]);
  const L = F.length,
    n = 9;
  if (detail) quad4(out, 'stone', F.P(0, FOOT, 1.6), F.P(L, FOOT, 1.6), F.P(L, 4.4, 0.05), F.P(0, 4.4, 0.05), BASE);
  flat(out, 'glass', F, 4, L - 4.4, 9.6, 12.8, 0.14, GLASS);
  if (detail) stud(out, 'trim', F, 3, L - 3, 13.4, 14.6, 0, 0.35, PALE, { bottom: true });
  if (detail) stud(out, 'trim', F, 3.4, L - 3.6, 8.4, 9.2, 0, 0.6, PALE, { bottom: true });
  if (detail > 1)
    for (const i of range(n)) {
      const u = 5 + ((L - 10.4) * (i + 0.5)) / n;
      win(out, F, u, 4.7, 1.2, 2.6, detail, { color: PALE, glass: DARK, head: 'round', bars: [1, 1], d: 0.02 });
      const w = (L - 10.4) / n;
      stud(out, 'trim', F, u - w / 2 - 0.16, u - w / 2 + 0.16, 9.2, 13.4, 0, 0.3, PALE);
      if (detail < 3) continue;
      stud(out, 'trim', F, u - w / 2 - 0.35, u - w / 2 + 0.35, FOOT, 5.4, 0, 1.3, BASE);
      for (const k of [-0.25, 0, 0.25]) flat(out, 'trim', F, u + k * w - 0.05, u + k * w + 0.05, 9.6, 12.8, 0.2, PALE);
      flat(out, 'trim', F, u - w / 2, u + w / 2, 11.8, 11.92, 0.21, PALE);
      for (const k of [-0.3, 0.3]) stud(out, 'trim', F, u + k * w - 0.13, u + k * w + 0.13, 7.6, 8.4, 0, 0.45, PALE, { bottom: true });
      vase(out, F.P(u, 14.6, 0.05).filter((_, j) => j !== 1), 14.6, 1.4, detail, PALE);
    }
  // Garden front with its columns and steps.
  const W = wallFace([-53.4, -47.2], [-52, -26.5]);
  if (detail) {
    stud(out, 'trim', W, 3.4, W.length, 13.2, 14.5, 0, 0.4, PALE, { bottom: true });
    for (const u of [8, 12, 16]) win(out, W, u, 8.2, 1.6, 4.2, detail, { color: PALE, glass: GLASS, bars: [1, 2] });
    for (const u of [5.8, 8.6, 12, 15.4, 18.4]) win(out, W, u, 2.4, u === 12 ? 1.8 : 1.2, u === 12 ? 3.6 : 2.4, detail, { color: PALE, glass: DARK, head: 'round', bars: [1, 1], sill: false });
  }
  if (detail > 1) {
    stud(out, 'trim', W, 6, 18, 6.8, 8, 0, 1.2, PALE, { bottom: true });
    flat(out, 'trim', W, 6.4, 17.6, 7.1, 7.8, 1.26, SHADE);
    for (const u of [6.4, 10, 14, 17.6]) lathe(out, 'trim', W.P(u, 0, 0.75).filter((_, j) => j !== 1), [[8, 0.36, 0.36], [13.2, 0.3, 0.3]], detail > 2 ? 8 : 4, PALE, { capTop: false });
    stairs(out, 'trim', W, 9.6, 14.4, 1, 2.2, 0, 3.4, detail > 2 ? 6 : 2, PALE);
  }
  // The Tribune.
  const T = [-46.2, -36],
    k = Math.PI / 8;
  if (!detail) {
    lathe(out, 'stone', T, [[14, 5.9, 5.9], [17.8, 6, 6]], 6, STONE, { capTop: false });
    lathe(out, 'slate', T, [[17.8, 6, 6], [22.3, 3.7, 3.7]], 6, SLATE, { capTop: false });
    return lathe(out, 'glass', T, [[22.3, 3.7, 3.7], [23.6, 0, 0]], 6, SKY, { capTop: false });
  }
  lathe(out, 'stone', T, [[FOOT, 5.9, 5.9], [17.2, 5.9, 5.9]], 8, STONE, { capTop: false, rotation: k });
  lathe(out, 'trim', T, [[17.2, 5.9, 5.9], [17.3, 6.3, 6.3], [17.9, 6.3, 6.3]], 8, PALE, { capTop: false, rotation: k });
  lathe(out, 'slate', T, [[17.9, 6.1, 6.1], [20.4, 5.2, 5.2], [22.2, 3.7, 3.7]], 8, SLATE, { capTop: false, rotation: k });
  lathe(out, 'glass', T, [[22.2, 3.7, 3.7], [22.6, 3.6, 3.6], [23.6, 0, 0]], 8, SKY, { capTop: false, rotation: k });
  if (detail > 1)
    for (const i of range(8)) {
      const F8 = tangent(T, 5.9 * Math.cos(k), i * 45);
      oculus(out, F8, 0, 16, 0.75, 0.75, detail, { color: PALE, glass: GLASS });
      if (detail > 2) for (const u of [-2.1, 2.1]) stud(out, 'trim', F8, u - 0.25, u + 0.25, 14.2, 17.2, 0, 0.15, PALE);
    }
}

/** The northeast wing on the moat between two towers, its corner pavilion and the court range. Local -Z is the moat. */
function northeast(root, detail) {
  const out = placed(root, { x: -0.5, z: -34.8, turn: -21.7 });
  const X = 18.4;
  block(out, 'stone', -X, 0, 6, 8.2, FOOT, 17.2, STONE, { top: false });
  block(out, 'stone', 5.6, 0, X, 14, FOOT, 17.2, STONE, { top: false });
  const edge = [[-X, -0.45], [-X, 8.6], [5.15, 8.6], [5.15, 14.45], [X + 0.45, 14.45], [X + 0.45, -0.45]];
  if (detail) extrude(out, 'trim', edge, 16.7, 17.6, PALE, { bottom: detail > 1 });
  if (detail) {
    balustrade(out, [[X + 0.4, -0.4], [-X, -0.4]], 17.6, 1.05, detail, { color: PALE, dark: SHADE, thick: 0.35, every: 6 });
    balustrade(out, [[5.2, 14.4], [X + 0.4, 14.4], [X + 0.4, 4]], 17.6, 1.05, detail, { color: PALE, dark: SHADE, thick: 0.35, every: 6 });
  }
  // Steep roof with a flat lead top.
  const R = [[-X, 0.7], [-X, 7.9], [6, 7.9], [6, 0.7]];
  const lip = (i) => (detail > 1 ? [[-i, 0, LEAD, 'lead']] : []);
  const top = detail > 1 ? 0.2 : 0;
  sweep(out, 'slate', R, [[0, detail ? 17.6 : 17.2], [-2.4, 24.6], ...lip(2.6).map(([d, , c, s]) => [d, 24.6, c, s])], SLATE);
  cap(out, 'lead', offset(R, -2.4 - top), 24.6, LEAD);
  const Q = [[6, 0.7], [6, 13.6], [X - 0.6, 13.6], [X - 0.6, 0.7]];
  sweep(out, 'slate', Q, [[0, detail ? 17.6 : 17.2], [-3.4, 25.8], ...lip(3.6).map(([d, , c, s]) => [d, 25.8, c, s])], SLATE);
  cap(out, 'lead', offset(Q, -3.4 - top), 25.8, LEAD);
  const N = facade([0, 0], [-1, 0]); // u runs from east to west: u = -x
  const bays = [-10.4, -5.6, -0.8, 4, 8.8, 13.4];
  for (const [i, u] of bays.entries()) {
    win(out, N, u, 9.3, 1.9, 5.6, detail, { color: PALE, glass: GLASS, hood: 'slab', bars: [1, 2] });
    if (detail) win(out, N, u, 3.6, 1.7, 3.6, detail, { color: PALE, glass: DARK, head: 'round', bars: [2, 1] });
    if (detail) dormer(out, N, u, 2.2, 17.6, 3.2, 2.4, detail, { hood: 'gable', d: -0.6 });
    if (detail > 2) {
      wedges(out, N, u, 6.35, 0.95, 1.45, detail, { color: PALE, slot: 'trim', n: 7 });
      if (i < 5) oculus(out, N, u + 2.4, 15.6, 0.45, 0.45, detail, { color: PALE, glass: SHADE });
    }
  }
  if (detail) stud(out, 'trim', N, -12.2, 15.2, 8.1, 8.5, 0, 1.15, PALE, { bottom: true });
  if (detail > 1) {
    flat(out, 'trim', N, -12.2, 15.2, 8.5, 9.4, 1.1, DARK);
    face(out, 'trim', [N.P(-12.2, 8.5, 1.05), N.P(15.2, 8.5, 1.05), N.P(15.2, 9.4, 1.05), N.P(-12.2, 9.4, 1.05)], out3(N, -1), DARK);
    for (const u of range(detail > 2 ? 14 : 0)) stud(out, 'trim', N, -11.9 + u * 2.06 - 0.15, -11.9 + u * 2.06 + 0.15, 7.2, 8.1, 0, 0.8, PALE, { bottom: true });
    stud(out, 'trim', N, -X, X, 8.2, 8.45, 0, 0.16, PALE, { bottom: true });
    if (detail > 2) quad4(out, 'stone', N.P(-X, FOOT, 0.9), N.P(X, FOOT, 0.9), N.P(X, 3, 0.05), N.P(-X, 3, 0.05), BASE);
  }
  for (const [x, z] of [[-12.6, 4.2], [4.6, 4.2], [-3, 4.2]].slice(0, detail ? 3 : 1)) chimney(out, x, z, 1.3, 0.8, 21, 27.2, detail);
  if (detail) for (const x of [-13, -7, -1]) dormer(out, facade([0, 8.2], [1, 0]), x, 1.9, 17.6, 2.6, 2.4, detail, { hood: 'gable', d: -0.3 });
  // East face of the pavilion and its court end.
  const E = facade([X, 7], [0, -1]),
    S = facade([12, 14], [1, 0]);
  for (const [F, us] of [[E, [-3.4, 1.4]], [S, [-3, 2.4]]])
    for (const u of us) {
      win(out, F, u, 9.6, 1.7, 5, detail, { color: PALE, glass: GLASS, hood: detail > 2 ? 'slab' : 'none', bars: [1, 2] });
      if (detail > 1 && F === E) win(out, F, u, 4.6, 1.4, 1.6, detail, { color: PALE, glass: DARK, bars: [2, 0] });
    }
  if (detail) dormer(out, E, -2.6, 2.2, 17.6, 3, 2.6, detail, { d: -0.6 });
  if (detail) dormer(out, S, -0.4, 2.2, 17.6, 3, 2.6, detail, { d: -0.6 });
  // Court range with its lead roof.
  block(out, 'stone', -13.4, 8.2, 5.7, 12.9, 6, 14.6, STONE, { top: false });
  block(out, 'lead', -13.8, 8.2, 5.7, 13.3, 14.1, 15, LEAD, { bottom: detail > 1 });
  const F = facade([0, 12.9], [1, 0]);
  if (detail) for (const u of [-10, -5.2, -0.6, 3.6]) win(out, F, u, 9.4, 1.5, 3.2, detail, { color: PALE, glass: GLASS, hood: 'gable', bars: [1, 1] });
  if (detail > 2) for (const u of [-12.4, -7.6, -2.9, 1.6, 5.3]) pilaster(out, F, u, 0.35, 8.8, 14, 0.2, detail, { color: PALE, base: 0.3, cap: 0.6 });
}

/** The domed octagonal porch in the court. */
function porch(out, detail) {
  const at = [-27, -4.2],
    k = Math.PI / 8,
    a8 = 5.3 * Math.cos(k);
  if (!detail) {
    lathe(out, 'stone', at, [[6, 5.3, 5.3], [16, 5.3, 5.3]], 6, STONE, { capTop: false });
    lathe(out, 'slate', at, [[16, 5.3, 5.3], [20.4, 3.6, 3.6], [22.2, 0.7, 0.7]], 6, DOME, { capTop: false });
    return lathe(out, 'lead', at, [[22, 0.8, 0.8], [26, 0, 0]], 3, LEAD, { capTop: false });
  }
  lathe(out, 'stone', at, [[6, 5.3, 5.3], [13.4, 5.3, 5.3]], 8, STONE, { capTop: false, rotation: k });
  lathe(out, 'trim', at, detail < 2 ? [[13.4, 5.3, 5.3], [14.5, 5.9, 5.9], [15.4, 5.9, 5.9], [15.4, 4.9, 4.9]] : [[13.4, 5.3, 5.3], [13.5, 5.5, 5.5], [14.3, 5.5, 5.5], [14.5, 6, 6], [14.9, 6, 6], [14.9, 4.9, 4.9]], 8, PALE, { capTop: false, rotation: k });
  if (detail > 1) balustrade(out, range(8).map((i) => [at[0] + 5.8 * Math.cos(k - (i * Math.PI) / 4), at[1] + 5.8 * Math.sin(k - (i * Math.PI) / 4)]), 14.9, 0.95, detail, { closed: true, color: PALE, dark: SHADE, thick: 0.3 });
  lathe(out, 'stone', at, [[14.9, 4.9, 4.9], [16.6, 4.9, 4.9]], 8, STONE, { capTop: false, rotation: k });
  lathe(out, 'slate', at, bulge(4.95, 0.9, 16.6, 22.2, pick(detail, 2, 3, 4, 7)), pick(detail, 8, 8, 16, 24), DOME, { capTop: detail < 2, rotation: k });
  if (detail > 1) lathe(out, 'trim', at, [[16.5, 4.9, 4.9], [16.6, 5.15, 5.15], [16.8, 4.6, 4.6]], pick(detail, 8, 8, 16, 24), PALE, { capTop: false, rotation: k });
  lantern(out, at, 22.2, 0.75, 3, 27, detail);
  for (const t of [30, 75, 120, 165, 345].slice(0, detail ? 5 : 3)) {
    const F = tangent(at, a8, Math.round(t / 45) * 45);
    const hole = arch(0, 1.25, 7.2, 11, 1.25, detail > 2 ? 5 : 2);
    if (detail < 2) {
      pane(out, 'glass', F, hole, 0.12, DARK);
      continue;
    }
    pane(out, 'glass', F, hole, 0.05, DARK);
    reveal(out, 'trim', F, arch(0, 1.55, 7.2, 11, 1.55, detail > 2 ? 5 : 2), hole, 0.2, 0.2, PALE);
    for (const u of [-1.85, 1.85]) lathe(out, 'trim', F.P(u, 0, 0.25).filter((_, j) => j !== 1), [[COURT, 0.38, 0.38], [13.4, 0.32, 0.32]], detail > 2 ? 8 : 4, PALE, { capTop: false });
    if (detail > 2) oculus(out, tangent(at, 4.5, Math.round(t / 45) * 45), 0, 17.9, 0.6, 0.6, detail, { color: PALE, glass: GLASS, d: 0.45 });
  }
}

/** An open gallery of round arches over a moat wall, from a to b along its outer face, `deep` meters wide. */
function arcade(out, a, b, n, deep, detail, floor = 9.2) {
  const F = wallFace(a, b),
    L = F.length;
  const B = facade(F.P(L, 0, -deep).filter((_, j) => j !== 1), [-F.along[0], -F.along[1]]);
  const w = L / n,
    r = w * 0.31,
    spring = 12;
  const steps = detail > 2 ? 5 : 2;
  if (detail < 1) {
    fbox(out, 'stone', F, 0, L, FOOT, 14.7, -deep, 0, STONE);
    for (const G of [F, B]) flat(out, 'glass', G, 1.6, L - 1.6, floor + 0.6, 13, 0.12, SHADE);
    return;
  }
  if (detail < 2) {
    fbox(out, 'stone', F, 0, L, FOOT, 14.7, -deep, 0, STONE);
    for (const G of [F, B]) for (const i of range(n)) pane(out, 'glass', G, arch(w * (i + 0.5), r, floor + 0.4, spring, r, 1), 0.12, DARK);
    return;
  }
  stud(out, 'stone', F, 0, L, FOOT, floor, 0, 0, STONE, { ends: false, top: false });
  stud(out, 'stone', B, 0, L, 6, floor, 0, 0, STONE, { ends: false, top: false });
  quad4(out, 'paving', F.P(0, floor, 0), F.P(L, floor, 0), F.P(L, floor, -deep), F.P(0, floor, -deep), GRAVEL);
  for (const G of [F, B]) {
    for (const i of range(n)) {
      const u = w * (i + 0.5),
        hole = arch(u, r, floor, spring, r, steps);
      pierced(out, 'stone', G, u - w / 2, u + w / 2, floor, 14.2, hole, 0, STONE);
      pierced(out, 'stone', G, u - w / 2, u + w / 2, floor, 14.2, hole, -0.8, STONE, true);
      reveal(out, 'stone', G, hole, hole, 0, -0.8, SHADE);
      if (G === F || detail > 2) {
        stud(out, 'trim', G, u - r, u + r, floor, floor + 0.95, -0.5, -0.2, PALE);
        face(out, 'trim', [G.P(u - r, floor, -0.5), G.P(u + r, floor, -0.5), G.P(u + r, floor + 0.95, -0.5), G.P(u - r, floor + 0.95, -0.5)], out3(G, -1), PALE);
      }
      if (detail < 3) continue;
      flat(out, 'trim', G, u - r * 0.95, u + r * 0.95, floor + 0.2, floor + 0.75, -0.15, SHADE);
      reveal(out, 'trim', G, arch(u, r + 0.28, spring, spring, r + 0.28, steps), arch(u, r, spring, spring, r, steps), 0.12, 0.12, PALE);
      stud(out, 'trim', G, u - 0.18, u + 0.18, spring + r - 0.05, 13.8, 0, 0.3, PALE);
      if (G === F && i % 1 === 0) win(out, F, u, 4.4, 1.3, 1.1, detail, { color: PALE, glass: DARK, bars: [3, 0], sill: false, frame: 0.18 });
      if (G === B) oculus(out, B, u, 7.9, 0.75, 0.42, detail, { color: PALE, glass: DARK, rim: 0.18 });
    }
    for (const i of range(n + 1)) {
      const u = Math.min(L - 0.45, Math.max(0.45, w * i));
      stud(out, 'trim', G, u - 0.4, u + 0.4, floor, 13.8, 0, 0.22, PALE, { top: false });
      if (detail > 2 && i && i < n) {
        const q = G.P(u, 0, -0.1).filter((_, j) => j !== 1);
        lathe(out, 'trim', q, [[15.75, 0.35, 0.35], [16, 0.25, 0.25], [16.6, 0.62, 0.62], [16.85, 0.62, 0.62]], 6, PALE);
      }
    }
    stud(out, 'trim', G, 0, L, 13.8, 14.7, 0, 0.4, PALE, { bottom: true, top: false });
    stud(out, 'trim', G, 0, L, 8.7, 9.15, 0, 0.25, PALE, { bottom: true });
  }
  quad4(out, 'lead', F.P(0, 14.7, 0.4), F.P(L, 14.7, 0.4), F.P(L, 14.7, -deep - 0.4), F.P(0, 14.7, -deep - 0.4), LEAD);
  if (detail > 2) quad4(out, 'stone', F.P(L, 14.2, 0), F.P(0, 14.2, 0), F.P(0, 14.2, -deep), F.P(L, 14.2, -deep), SHADE);
  for (const G of [F, B]) balustrade(out, [G.P(0.1, 0, 0.3), G.P(L - 0.1, 0, 0.3)].map((p) => [p[0], p[2]]), 14.7, 1.05, detail, { color: PALE, dark: SHADE, thick: 0.3, every: 7 });
}

/** The triumphal gate between the arcades: an arch below, an open arch above under a square dome. Local +X looks to the terrace. */
function gate(root, detail) {
  const out = placed(root, { x: -0.3, z: 6.4, turn: -21.3 });
  const [a, b] = [3.5, 5.5];
  const [S, E, N, W] = sides(0, 0, a, b);
  if (detail < 1) {
    block(out, 'stone', -a, -b, a, b, FOOT, 15.4, STONE);
    block(out, 'stone', -a + 0.3, -3.1, a - 0.3, 3.1, 15.4, 20, STONE, { top: false });
    flat(out, 'glass', E, -1.9, 1.9, 7.4, 13, 0.12, DARK);
    return lathe(out, 'slate', [0, 0], [[20, 4.4, 4.4], [22.4, 3.4, 3.4], [23.8, 1, 1], [26.6, 0, 0]], 4, DOME, { capTop: false, rotation: Math.PI / 4 });
  }
  if (detail < 2) {
    block(out, 'stone', -a, -b, a, b, FOOT, 15.4, STONE);
    block(out, 'stone', -a + 0.3, -3.1, a - 0.3, 3.1, 15.4, 20, STONE);
    for (const F of [E, W]) {
      pane(out, 'glass', F, arch(0, 2, 7.2, 11.7, 2, 2), 0.12, DARK);
      pane(out, 'glass', F, arch(0, 1.9, 16.2, 17.3, 1.9, 2), -0.18, DARK);
    }
  } else {
    // Two piers and a vault between them.
    for (const [z0, z1] of [[-b, -2], [2, b]]) block(out, 'stone', -a, z0, a, z1, FOOT, 15.4, STONE, { top: false });
    for (const [F, k] of [[E, 1], [W, 1]]) {
      const hole = arch(0, 2, 7.2, 11.7, 2, detail > 2 ? 6 : 3);
      pierced(out, 'stone', F, -2, 2, 7.2, 15.4, hole, 0, STONE);
      reveal(out, 'stone', F, hole, hole, 0, -a * k, WARM);
      if (detail > 2) reveal(out, 'trim', F, arch(0, 2.35, 7.2, 11.7, 2.35, 6), hole, 0.15, 0.15, PALE);
      quad4(out, 'paving', F.P(-2, 7.2, 0), F.P(2, 7.2, 0), F.P(2, 7.2, -a), F.P(-2, 7.2, -a), GRAVEL);
      for (const s of [-1, 1]) {
        for (const u of [2.75, 4.7]) {
          const p = F.P(s * u, 0, 0.35).filter((_, j) => j !== 1);
          lathe(out, 'trim', p, detail > 2 ? [[7.2, 0.6, 0.6], [8.1, 0.6, 0.6], [8.2, 0.42, 0.42], ...range(5).flatMap((i) => [[8.9 + i, 0.42, 0.42], [8.92 + i, 0.5, 0.5], [9.4 + i, 0.5, 0.5], [9.42 + i, 0.4, 0.4]]), [13.9, 0.4, 0.4], [14.2, 0.6, 0.6]] : [[7.2, 0.5, 0.5], [14.2, 0.42, 0.42]], detail > 2 ? 10 : 5, PALE, { capTop: false });
        }
        if (detail > 2) {
          pane(out, 'glass', F, arch(s * 3.7, 0.42, 10.4, 12, 0.42, 3), 0.06, SHADE);
          flat(out, 'stone', F, s * 3.7 - 0.5, s * 3.7 + 0.5, 7.2, 9.6, 0.06, F === W ? DOOR : WARM);
        }
      }
      const up = arch(0, 1.95, 16.4, 17.2, 1.95, detail > 2 ? 6 : 3);
      pierced(out, 'stone', F, -3.1, 3.1, 15.4, 19.6, up, -0.3, STONE);
      reveal(out, 'stone', F, up, up, -0.3, -a, WARM);
      quad4(out, 'stone', F.P(-1.95, 16.4, -0.3), F.P(1.95, 16.4, -0.3), F.P(1.95, 16.4, -a), F.P(-1.95, 16.4, -a), SHADE);
      if (detail > 2) {
        for (const s of [-1, 1]) {
          stud(out, 'trim', F, s * 2.7 - 0.35, s * 2.7 + 0.35, 15.8, 19.6, -0.3, 0, PALE);
          // A lion on each shoulder.
          const [x, , z] = F.P(s * 4.4, 0, -0.9);
          lathe(out, 'trim', [x, z], [[15.9, 0.75, 0.75], [16.7, 0.7, 0.7], [17.4, 0.5, 0.5], [17.8, 0.55, 0.55], [18.2, 0.2, 0.2]], 6, SHADE);
        }
        flat(out, 'trim', F, -1.9, 1.9, 15.9, 16.4, -0.2, SHADE);
      }
      pediment(out, F, 0, 3.6, 19.8, 1.7, 0.1, 3.4, detail, { stone: STONE, color: PALE, roof: SLATE, roofSlot: 'slate', set: 0.3 });
    }
    for (const F of [S, N]) flat(out, 'stone', F, -a + 0.3, a - 0.3, 15.4, 19.6, -2.4, STONE);
    block(out, 'trim', -a - 0.35, -b - 0.2, a + 0.35, b + 0.2, 14.5, 15.45, PALE, { bottom: true });
    block(out, 'trim', -a - 0.1, -3.5, a + 0.1, 3.5, 19.3, 19.8, PALE, { bottom: true });
  }
  const D = [[-a + 0.4, -3], [-a + 0.4, 3], [a - 0.4, 3], [a - 0.4, -3]];
  sweep(out, 'slate', D, bulge(0, -2.2, 19.8, 23.6, pick(detail, 1, 2, 3, 5)).map(([y, d]) => [d, y]), DOME);
  cap(out, 'slate', offset(D, -2.2), 23.6, DOME);
  if (detail < 2) return lathe(out, 'trim', [0, 0], [[23.4, 0.8, 0.8], [25.2, 0.7, 0.7], [27, 0, 0]], 4, PALE);
  block(out, 'trim', -0.8, -0.8, 0.8, 0.8, 23.4, 25.3, PALE);
  for (const F of sides(0, 0, 0.8)) for (const u of [-0.35, 0.35]) flat(out, 'glass', F, u - 0.22, u + 0.22, 24, 25, 0.05, DARK);
  lathe(out, 'trim', [0, 0], [[25.3, 1.35, 1.35], [25.6, 1.35, 1.35], [26.3, 0.4, 0.4], [27.2, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
}

/** The chapel: tall traceried windows, a panelled parapet with corner turrets, a steep roof and the open flèche; its round apse behind. */
function chapel(root, detail) {
  const out = placed(root, { x: -13.3, z: 36.5, turn: 4.8 });
  const [a, b] = [3.6, 6.4];
  block(out, 'stone', -a, -b, a, b, FOOT, 19.6, STONE, { top: false });
  block(out, 'trim', -a - 0.4, -b - 0.4, a + 0.4, b + 0.4, 19, 19.7, PALE, { bottom: detail > 1 });
  const S = sides(0, 0, a, b);
  for (const [i, F] of S.entries()) {
    const w = i % 2 ? b : a;
    if (detail) rail(out, F, -w - 0.3, w + 0.3, 19.7, 20.8, 0.3, detail, PALE, SHADE);
    if (i % 2) lancet(out, F, 0.6, 10, 1.3, 17.4, detail, { color: PALE, glass: GLASS, lights: 2, bars: 2 });
  }
  hipRoof(out, 'slate', -a, -b, a, b, 19.7, 28.3, SLATE, { over: 0, thick: 0 });
  if (!detail) {
    lathe(out, 'lead', [0, 0.4], [[26.8, 1.1, 1.1], [32.6, 0.9, 0.9], [40, 0, 0]], 4, SLATE, { capTop: false });
    lathe(out, 'stone', [0.4, 10.6], [[FOOT, 5, 5], [15.3, 4.9, 4.9]], 6, STONE, { capTop: false });
    return lathe(out, 'slate', [0.4, 10.6], [[15.3, 4.9, 4.9], [18.2, 3.2, 3.2], [22, 0, 0]], 6, DOME, { capTop: false });
  }
  // The court end carries a gable with a rose.
  const N = S[2];
  if (detail) {
    gablet(out, N, 0, 1.9, 19.7, 25.6, 0.2, detail, { color: PALE, field: STONE, t: 1.6 });
    roseWin(out, N, 0, 16, 1.5, 0, detail, { color: PALE, glass: GLASS, petals: 8 });
    if (detail > 1) figure(out, N.P(0, 25.4, -0.6), 2.6, detail, { slot: 'lead', color: BRONZE });
  }
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const q = [s * (a + 0.1), t * (b + 0.1)];
      if (detail < 2) pinn(out, q, 0.55, 19, 22.4, 25, detail, PALE);
      else {
        lathe(out, 'trim', q, [[17.8, 0.35, 0.35], [19, 0.85, 0.85], [23, 0.8, 0.8], [23.1, 1.05, 1.05], [23.4, 1.05, 1.05]], detail > 2 ? 8 : 5, PALE);
        lathe(out, 'slate', q, [[23.4, 0.9, 0.9], [24, 0.75, 0.75], [24.5, 0.3, 0.3], [25.2, 0.35, 0.35], [26, 0, 0]], detail > 2 ? 8 : 5, DOME, { capTop: false });
      }
    }
  // Flèche.
  const f = [0, 0.4];
  if (detail < 2) lathe(out, 'lead', f, [[27, 1, 1], [32.6, 0.9, 0.9], [40, 0, 0]], 5, SLATE);
  else {
    lathe(out, 'lead', f, [[26.8, 1.25, 1.25], [29, 0.95, 0.95], [29.2, 1.1, 1.1], [29.5, 1.1, 1.1]], 8, SLATE);
    lathe(out, 'glass', f, [[29.4, 0.45, 0.45], [32.4, 0.45, 0.45]], 6, DARK, { capTop: false });
    for (const i of range(detail > 2 ? 8 : 4)) {
      const t = (i / (detail > 2 ? 8 : 4)) * 2 * Math.PI;
      lathe(out, 'lead', [f[0] + 0.8 * Math.cos(t), f[1] + 0.8 * Math.sin(t)], [[29.4, 0.13, 0.13], [32.4, 0.11, 0.11], ...(detail > 2 ? [[33.6, 0, 0]] : [])], 3, SLATE, { capTop: false });
    }
    lathe(out, 'lead', f, [[32.3, 0.4, 0.4], [32.4, 1.05, 1.05], [32.8, 1.05, 1.05], [33, 0.7, 0.7], [39.2, 0.08, 0.08], [41.4, 0.05, 0.05]], 8, SLATE);
    fbox(out, 'lead', facade([f[0], f[1]], [1, 0]), -0.5, 0.5, 40.4, 40.55, -0.06, 0.06, SLATE);
  }
  // Apse.
  const T = [0.4, 10.6],
    n = pick(detail, 8, 8, 16, 24);
  lathe(out, 'stone', T, detail < 2 ? [[FOOT, 5, 5], [14.4, 4.7, 4.7]] : [[FOOT, 5.1, 5.1], [2.4, 5, 5], [2.6, 4.75, 4.75], [14.4, 4.7, 4.7]], n, STONE, { capTop: false });
  lathe(out, 'trim', T, [[14.4, 4.7, 4.7], [14.6, 5.1, 5.1], [15.3, 5.2, 5.2], [15.3, 4.3, 4.3]], n, PALE, { capTop: false });
  lathe(out, 'slate', T, bulge(4.45, 0.8, 15.3, 19.4, pick(detail, 2, 3, 4, 6)), n, DOME, { capTop: detail < 2 });
  lathe(out, 'trim', T, [[19.3, 0.9, 0.9], [20, 0.6, 0.6], [21.2, 0.7, 0.7], [22.6, 0, 0]], detail > 1 ? 8 : 4, PALE, { capTop: false });
  if (detail > 1) {
    lathe(out, 'trim', T, [[8.4, 4.72, 4.72], [8.5, 4.95, 4.95], [8.9, 4.95, 4.95], [9, 4.7, 4.7]], n, PALE, { capTop: false });
    for (const t of [-80, -40, 0, 40, 80]) {
      const F = tangent(T, 4.72, t);
      stud(out, 'trim', F, -0.35, 0.35, 2.6, 14.4, -0.15, 0.25, PALE);
      if (detail > 2) lathe(out, 'trim', F.P(0, 0, 0.2).filter((_, j) => j !== 1), [[15.3, 0.3, 0.3], [16.4, 0.3, 0.3], [17.4, 0, 0]], 4, PALE);
      if (t < 80) lancet(out, tangent(T, 4.7, t + 20), 0, 10.2, 0.55, 13.6, detail, { color: PALE, glass: GLASS, eye: false, lights: 1, sill: false, frame: 0.2 });
    }
  }
  if (detail < 2) return;
  // The stair turret beside the arcade.
  const Q = [4.6, -3];
  lathe(out, 'stone', Q, [[FOOT, 2.5, 2.5], [12.4, 2.4, 2.4]], 8, STONE, { capTop: false });
  lathe(out, 'trim', Q, [[12.4, 2.4, 2.4], [12.6, 2.75, 2.75], [13.1, 2.75, 2.75]], 8, PALE, { capTop: false });
  lathe(out, 'slate', Q, [...bulge(2.55, 0.3, 13.1, 15.2, detail > 1 ? 4 : 2), [16.6, 0, 0]], 8, DOME, { capTop: false });
  if (detail > 1) for (const t of [70, 115]) win(out, tangent(Q, 2.3, t), 0, 10, 0.8, 1.7, detail, { color: PALE, glass: GLASS, head: 'round', bars: [0, 0] });
}

/** The glazed gallery from the logis to the chapel, with the arcaded terrace below it on the west. */
function westGallery(out, detail) {
  extrude(out, 'stone', [[-28.6, 15.6], [-19.4, 33.6], [-15.6, 30], [-22, 13]], FOOT, 14.2, STONE, { topSlot: 'lead', topColor: LEAD });
  if (detail) extrude(out, 'trim', [[-28.9, 15.4], [-19.5, 34], [-15.2, 30.2], [-21.8, 12.8]], 13.9, 14.7, PALE, { bottom: detail > 1, topSlot: 'lead', topColor: LEAD });
  const A = [-32, 18.2],
    B = [-18, 46];
  extrude(out, 'stone', [A, B, [-16.6, 40], [-27, 15]], FOOT, 8.9, STONE, { topSlot: 'paving', topColor: GRAVEL });
  const F = wallFace(A, B),
    n = 9;
  const L = F.length,
    s = (L - 3) / n;
  if (!detail) return flat(out, 'glass', F, 2, L - 3, 4.2, 7.2, 0.12, DARK);
  stud(out, 'trim', F, 0, L - 1.6, 8.2, 8.9, 0, 0.35, PALE, { bottom: true });
  balustrade(out, [A, B].map((p, i) => (i ? F.P(L - 1.6, 0, 0.3) : F.P(0, 0, 0.3))).map((p) => [p[0], p[2]]), 8.9, 0.95, detail, { color: PALE, dark: SHADE, thick: 0.3 });
  for (const i of range(n)) {
    const u = 0.8 + s * (i + 0.5);
    win(out, F, u, 3.6, 1.5, 3.4, detail, { color: PALE, glass: DARK, head: 'round', bars: [1, 1], sill: false });
    if (detail > 2) {
      const p = F.P(u + s / 2, 0, 0.15).filter((_, j) => j !== 1);
      lathe(out, 'trim', p, [[9.85, 0.12, 0.12], [10.2, 0.4, 0.4], [10.6, 0.4, 0.4], [10.7, 0.25, 0.25], [11, 0.34, 0.34]], 6, SHADE);
    }
  }
  const G = wallFace([-28.62, 15.6], [-19.42, 33.6]);
  for (const i of range(7)) win(out, G, 2 + i * 2.6, 10, 1.1, 3, detail, { color: PALE, glass: GLASS, head: 'round', bars: [1, 1], sill: false });
  const C = wallFace([-15.58, 30], [-21.98, 13]);
  if (detail > 1) for (const i of range(5)) win(out, C, 2.6 + i * 3.2, 9.8, 1.3, 3, detail, { color: PALE, glass: GLASS, bars: [1, 1], sill: false });
}

// ---------------------------------------------------------------------------------------- Petit Château

function petit(root, detail) {
  // North wing, on the garden. Local -Z looks to the garden, +Z to the court.
  let out = placed(root, { x: -50.8, z: 11.45, turn: 26.7 });
  const roof = (ring4, y, inset, Y, color = BLUE) => {
    sweep(out, 'slate', ring4, [[0, y], [-inset, Y], ...(detail > 1 ? [[-inset - 0.2, Y, LEAD, 'lead']] : [])], color);
    cap(out, 'lead', offset(ring4, -inset - (detail > 1 ? 0.2 : 0)), Y, LEAD);
  };
  block(out, 'stone', -24.6, -7.5, 15, 0.9, FOOT, 10.9, STONE, { top: false });
  block(out, 'stone', -15.2, 0.8, 15, 7.5, FOOT, 10.9, STONE, { top: false });
  extrude(out, 'trim', [[-25, -7.9], [-25, 1.3], [-15.6, 1.3], [-15.6, 7.9], [15, 7.9], [15, -7.9]], detail ? 10.4 : 10.8, 11.1, PALE, { bottom: detail > 1 });
  roof([[-24.8, -7.7], [-24.8, 1.1], [-14, 1.1], [-14, -7.7]], 11.1, 4, 16.4);
  roof([[-15.4, -7.7], [-15.4, 7.7], [16.5, 7.7], [16.5, -7.7]], 11.1, 4.6, 17.7);
  const N = facade([0, -7.5], [-1, 0]);
  for (const i of range(9)) {
    const u = -12.6 + i * 3.35;
    win(out, N, u, 1.9, 1.5, 3.4, detail, { color: PALE, glass: DARK, head: 'round', bars: [2, 1], sill: false });
    if (detail) dormer(out, N, u, 2, 7.6, 4.9, 2.4, detail, { d: 0.25 });
    if (detail > 2) {
      pilaster(out, N, u + 1.67, 0.3, 1.2, 10.3, 0.18, detail, { color: PALE, base: 0.4, cap: 0.7 });
      figure(out, N.P(u + 1.67, 1.9, 0.6), 1.3, detail, { color: PALE });
    }
  }
  for (const u of [18.4, 22.4]) {
    win(out, N, u, 1.9, 1.5, 3.4, detail, { color: PALE, glass: DARK, head: 'round', bars: [2, 1], sill: false });
    if (detail) dormer(out, N, u, 2, 7.6, 4.9, 2.4, detail, { d: 0.25 });
  }
  if (detail > 1) stairs(out, 'trim', N, -14.6, 15.4, 1, 1.75, 0, 2, detail > 2 ? 4 : 2, PALE);
  const S = facade([0, 7.5], [1, 0]);
  if (detail)
    for (const i of range(6)) {
      const u = -12.8 + i * 4;
      win(out, S, u, 2.8, 1.8, 3.4, detail, { color: PALE, glass: DARK, head: 'round', bars: [2, 1], sill: false });
      dormer(out, S, u, 2, 7.6, 4.9, 2.4, detail, { d: 0.25, hood: 'gable' });
    }
  const E = facade([-24.6, -3.3], [0, 1]);
  if (detail) for (const y of [3, 7.2]) win(out, E, 0, y, 1.6, 2.7, detail, { color: PALE, glass: GLASS, bars: [1, 1] });
  chimney(out, -16.4, -2.6, 1.2, 0.8, 13, 20.6, detail);
  if (detail) chimney(out, -4, 1.5, 1.4, 0.7, 17, 20.4, detail);
  if (detail) chimney(out, 6, -1, 1, 0.7, 17, 19.8, detail);
  if (detail) {
    lantern(out, [13, 4.6], 18.4, 0.8, 3.2, 23.4, detail, { color: LEAD });
    lathe(out, 'slate', [13, 4.6], [[11, 2.2, 2.2], [16.6, 2.1, 2.1], [18.4, 0.8, 0.8]], detail > 1 ? 8 : 5, BLUE, { capTop: false });
  }

  // West wing on the lake. Local +X runs southeast, +Z looks to the lake.
  out = placed(root, { x: -57.4, z: 37.2, turn: -60.5 });
  block(out, 'stone', -19.3, -4.4, 19.3, 4.4, FOOT, 8.2, STONE, { top: false });
  block(out, 'trim', -19.3, -4.7, 19.3, 4.7, 7.7, 8.4, PALE, { bottom: detail > 1 });
  const M = [[-4.6, 8.4], [0, 14], [4.6, 8.4]].map(([z, y]) => [z, y]);
  quad4(out, 'slate', [-19.8, M[2][1], 4.6], [19.8, M[2][1], 4.6], [19.8, 14, 0], [-19.8, 14, 0], BLUE);
  quad4(out, 'slate', [19.8, 8.4, -4.6], [-19.8, 8.4, -4.6], [-19.8, 14, 0], [19.8, 14, 0], BLUE);
  const W = facade([0, 4.4], [1, 0]),
    C = facade([0, -4.4], [-1, 0]);
  for (const i of range(7)) {
    const u = -15 + i * 5;
    if (detail) {
      dormer(out, W, u, 1.8, 7.4, 3, 2.4, detail, { d: 0.25 });
      if (detail > 1) dormer(out, C, u, 1.8, 7.4, 3, 2.4, detail, { d: 0.25 });
      win(out, W, u, 3.4, 1, 1.8, detail, { color: PALE, glass: DARK, bars: [1, 1] });
      if (detail > 1) win(out, C, u, 3.2, 1.4, 2.6, detail, { color: PALE, glass: DARK, bars: [1, 1], sill: false });
    } else if (i % 2) flat(out, 'glass', W, u - 1, u + 1, 5, 7.6, 0.13, GLASS);
    if (detail && i % 2) chimney(out, u + 1.6, -1.6, 0.6, 0.8, 11, 16.6, detail);
  }
  if (detail > 1) stud(out, 'trim', W, -18.8, 13, 1.7, 2.1, 0, 1.3, SHADE, { bottom: true });
  if (detail > 2) for (const i of range(16)) stud(out, 'trim', W, -18.4 + i * 2.05, -18 + i * 2.05, 0.8, 1.7, 0, 1, PALE, { bottom: true });

  // South pavilion with its great arched entrance. Local +Z is the front.
  out = placed(root, { x: -39.9, z: 54.8, turn: 28.8 });
  const [a, b] = [13.3, 4.3];
  block(out, 'stone', -a, -b, a, b, FOOT, 10.2, STONE, { top: false });
  block(out, 'trim', -a - 0.4, -b - 0.4, a + 0.4, b + 0.4, 9.6, 10.4, PALE, { bottom: detail > 1 });
  hipRoof(out, 'slate', -a, -b, a, b, 10.4, 18.3, BLUE, { over: 0.2, thick: 0 });
  const [F, E2, B, W2] = sides(0, 0, a, b);
  fbox(out, 'stone', F, -5, 5, FOOT, 12.6, -2, 0.9, STONE);
  if (detail < 2) pane(out, 'trim', F, [[-4.6, 12.6], [-3.4, 13.6], [0, 14.6], [3.4, 13.6], [4.6, 12.6]], 0.9, PALE);
  else {
    pediment(out, F, 0, 5.4, 12.6, 1.9, 1.1, 2.6, detail, { stone: STONE, color: PALE, roof: SLATE, roofSlot: 'slate', set: 0.3 });
    const big = arch(0, 2.6, 8.8, 9.6, 2.6, detail > 2 ? 7 : 3);
    pane(out, 'trim', F, big, 0.96, WARM);
    reveal(out, 'trim', F, arch(0, 3, 8.8, 9.6, 3, detail > 2 ? 7 : 3), big, 1.1, 1.1, PALE);
    for (const s of [-1, 1]) for (const u of [2.9, 4.2]) lathe(out, 'trim', F.P(s * u, 0, 1.35).filter((_, j) => j !== 1), [[2.4, 0.42, 0.42], [2.8, 0.3, 0.3], [8, 0.27, 0.27], [8.4, 0.44, 0.44]], detail > 2 ? 8 : 4, PALE, { capTop: false });
    for (const s of [-1, 1]) {
      stud(out, 'trim', F, s * 3.55 - 1.2, s * 3.55 + 1.2, 8.4, 9.2, 0.9, 1.9, PALE, { bottom: true });
      stud(out, 'trim', F, s * 3.55 - 1.2, s * 3.55 + 1.2, FOOT, 2.4, 0.9, 1.9, PALE);
    }
  }
  if (detail) {
    win(out, F, 0, 2.2, 2, 4, detail, { color: PALE, glass: DOOR, head: 'round', d: 0.9, bars: [1, 0], sill: false });
    win(out, F, 0, 7.4, 1.6, 3.4, detail, { color: PALE, glass: GLASS, d: 1, bars: [1, 2] });
    for (const s of [-1, 1]) {
      win(out, F, s * 8.2, 3.4, 1.6, 2.6, detail, { color: PALE, glass: GLASS, bars: [1, 1] });
      win(out, F, s * 8.2, 7.2, 1.6, 2.4, detail, { color: PALE, glass: GLASS, bars: [1, 1] });
      dormer(out, F, s * 8.2, 2.1, 10.4, 1.6, 2.2, detail, { hood: 'gable' });
      if (detail > 2) for (const u of [6.2, 10.4, 12.7]) pilaster(out, F, s * u, 0.4, 1.4, 9.5, 0.16, detail, { color: PALE, base: 0.5, cap: 0.8 });
    }
    for (const G of [E2, W2]) for (const y of [3.4, 7.2]) win(out, G, 0, y, 1.6, 2.4, detail, { color: PALE, glass: GLASS, bars: [1, 1] });
    for (const u of [-8, 0, 8]) for (const y of [3.4, 7.2]) win(out, B, u, y, 1.5, 2.4, detail, { color: PALE, glass: GLASS, bars: [1, 1] });
    for (const x of [-9, 5]) chimney(out, x, -1.6, 0.9, 0.7, 14, 20.4, detail);
  } else for (const u of [-8.2, 0, 8.2]) flat(out, 'glass', F, u - 0.9, u + 0.9, 3, 9, u ? 0.12 : 1.05, GLASS);
}

// ------------------------------------------------------------------------------------ courts and gardens

function grounds(out, detail) {
  cap(out, 'paving', [[-37, -17], [-24, -27], [-17.6, -28], [8, -17], [1, 2], [-4, 11], [-11, 31], [-18, 31], [-26, 13], [-30, 3], [-34, -10]], COURT, GRAVEL);
  if (detail) extrude(out, 'stone', [[-21.6, 13.4], [-16.8, 30.6], [-9.6, 30.6], [-3.4, 11.4], [-12.6, 10.6], [-12.8, 13]], COURT - 0.5, 9, STONE, { topSlot: 'paving', topColor: GRAVEL });
  // The Petit Château's own court.
  extrude(out, 'stone', [[-64, 19], [-46, 54], [-29, 45.5], [-24, 48], [-20.4, 44], [-32, 18], [-36, 12]], FOOT, 2.1, STONE, { topSlot: 'paving', topColor: GRAVEL });
  // The parterre in the lake.
  const G = [[-50, -44], [-69, -50.6], [-83.4, -45], [-94, -35.4], [-95, -26], [-77, 10.6], [-74, 16.4], [-38, -2], [-50, -26]];
  extrude(out, 'stone', G, FOOT, 1, BASE, { topSlot: 'paving', topColor: GRAVEL });
  if (!detail) return;
  const bed = (x, z, a, b, turn) => {
    const o = placed(out, { x, z, turn });
    const q = Math.min(a, b) * 0.4;
    const r = detail > 1 ? [[-a + q, -b], [-a, -b + q], [-a, b - q], [-a + q, b], [a - q, b], [a, b - q], [a, -b + q], [a - q, -b]] : rect(-a, -b, a, b);
    extrude(o, 'green', r, 1, 1.45, BOX);
    if (detail < 2) return;
    cap(o, 'green', offset(r, -0.7), 1.57, detail > 2 ? GRAVEL : LAWN);
    if (detail < 3) return;
    cap(o, 'green', offset(r, -1.2), 1.72, LAWN);
    lathe(o, 'green', [0, 0], [[1.6, 0.9, 0.9], [3.2, 0.5, 0.5], [3.9, 0, 0]], 6, BOX);
  };
  for (const b of [[-70, -38.5, 5.4, 3.2, 8], [-84.2, -31, 5.2, 3.4, 33], [-65.2, -26, 5, 4.6, 62], [-78.4, -19, 5.6, 4.6, 62], [-58.6, -12.6, 5, 4.6, 26], [-72.6, -5.6, 5.4, 4.6, 26]]) bed(...b);
}

/** A wall standing round a level top, with a low parapet along `rails` runs. */
function parapet(out, path, y, detail, { h = 1, thick = 0.5 } = {}) {
  sweep(out, 'trim', path, [[0, y - 0.35], [0.12, y - 0.35], [0.12, y + h], [-thick, y + h], [-thick, y]], PALE, { closed: false });
}

/** The constable on his horse. */
function rider(root, x, z, y, turn, detail) {
  const o = placed(root, { x, z, y, turn });
  if (!detail) {
    block(o, 'trim', -1.1, -2.3, 1.1, 2.3, 0, 4.9, PALE);
    return lathe(o, 'lead', [0, 0], [[5, 0.5, 1.3], [7.6, 0.6, 1.6], [10.5, 0, 0]], 4, BRONZE, { capTop: false });
  }
  block(o, 'trim', -1.5, -2.8, 1.5, 2.8, 0, 0.9, PALE);
  block(o, 'trim', -1.05, -2.2, 1.05, 2.2, 0.9, 4.8, PALE);
  if (detail > 1) block(o, 'trim', -1.3, -2.5, 1.3, 2.5, 4.4, 4.9, PALE, { bottom: true });
  const body = (r, z0, z1, y0, y1, n) => {
    const A = range(n).map((i) => [r * Math.cos((i / n) * 2 * Math.PI), r * 1.15 * Math.sin((i / n) * 2 * Math.PI)]);
    for (const i of range(n)) {
      const [p, q] = [A[i], A[(i + 1) % n]];
      face(o, 'lead', [[p[0], y0 + p[1], z0], [q[0], y0 + q[1], z0], [q[0], y1 + q[1], z1], [p[0], y1 + p[1], z1]], [p[0] + q[0], p[1] + q[1], 0], BRONZE);
    }
    face(o, 'lead', A.map((p) => [p[0], y0 + p[1], z0]), [0, 0, -1], BRONZE);
    face(o, 'lead', A.map((p) => [p[0], y1 + p[1], z1]), [0, 0, 1], BRONZE);
  };
  const n = detail > 2 ? 8 : 5;
  body(0.62, -1.4, 1.3, 7, 7.1, n);
  body(0.34, 1.1, 2, 7.4, 8.7, n);
  body(0.24, 1.7, 2.7, 8.8, 8.3, n);
  lathe(o, 'lead', [0, 0], [[7.2, 0.5, 0.6], [8.6, 0.42, 0.36], [9.4, 0.5, 0.38], [9.6, 0.18, 0.18], [10.2, 0.24, 0.26], [10.5, 0, 0]], n, BRONZE);
  if (detail < 2) return;
  for (const [a, b, h] of [[-0.35, -1.1, 0], [0.35, -1.3, 0], [-0.35, 1, 0], [0.35, 1.2, 0.8]]) lathe(o, 'lead', [a, b], [[4.9 + h, 0.14, 0.14], [6.9, 0.26, 0.26]], 5, BRONZE);
  body(0.12, -1.9, -1.35, 6, 7.2, 4);
  if (detail > 2) for (const s of [-1, 1]) strut(o, 'lead', [s * 0.45, 9.2, 0.1], [s * 0.4, 8.5, 0.9], 0.14, BRONZE);
}

function terrace(out, detail) {
  const Y = 8;
  // Plan of the raised terrace, with the notch of the grand stairs.
  const top = [[42.5, -30], [29.5, 9.5], [22.5, 20], [-1.5, 67.5], [14.5, 74.5], [47.5, 74.5], [50, 87.5], [68.5, 95], [79, 50], [84, 45.5], [95, 46], [95, 36], [87, 31], [98.5, -6.5], [81, -13.2], [76, -1.6], [56.6, -9.2], [61.2, -22.8]];
  extrude(out, 'stone', top, FOOT - 1.5, Y, STONE, { topSlot: 'paving', topColor: GRAVEL });
  rider(out, 54.5, 25.5, Y, -110, detail);
  if (!detail) {
    const slope = (a, b, h, k) => {
      quad4(out, 'paving', [a[0], h, a[1]], [b[0], h, b[1]], [b[2], k, b[3]], [a[2], k, a[3]], GRAVEL);
      face(out, 'stone', [[a[0], FOOT, a[1]], [a[2], FOOT, a[3]], [a[2], k, a[3]], [a[0], h, a[1]]], [a[0] - b[0], 0, a[1] - b[1]], STONE);
      face(out, 'stone', [[b[0], FOOT, b[1]], [b[2], FOOT, b[3]], [b[2], k, b[3]], [b[0], h, b[1]]], [b[0] - a[0], 0, b[1] - a[1]], STONE);
      face(out, 'stone', [[a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], h, b[1]], [a[0], h, a[1]]], [a[0] - a[2], 0, a[1] - a[3]], STONE);
    };
    slope([10, 128, 14.5, 74.5], [32, 128, 47.5, 74.5], 0.6, Y);
    slope([84.4, -23, 76, -1.6], [65, -30.6, 56.6, -9.2], -2, Y);
    const G = wallFace([28.4, 11.6], [3.6, 6.6]);
    return fbox(out, 'stone', G, -1, G.length, FOOT, 7.6, -3.6, 3.6, STONE);
  }
  if (detail) {
    parapet(out, [top[0], top[1]], Y, detail);
    parapet(out, [top[2], top[3], top[4]], Y, detail);
    parapet(out, top.slice(5, 11), Y, detail);
    parapet(out, top.slice(11, 15), Y, detail);
    parapet(out, [top[17], top[0]], Y, detail);
  }
  if (detail > 1) {
    const F = wallFace(top[3], top[4]);
    for (const u of [4.4, 12.6]) win(out, F, u, 0.4, 3.6, 5.2, detail, { color: PALE, glass: DARK, head: 'round', bars: [0, 0], sill: false });
    for (const [a, b] of [[0, 1], [2, 3], [6, 7], [7, 8], [12, 13]]) {
      const G = wallFace(top[a], top[b]);
      if (detail > 2) for (const y of [2.4, 4.8]) stud(out, 'trim', G, 0.2, G.length - 0.2, y, y + 0.3, 0, 0.12, PALE, { bottom: true });
    }
  }
  // Ramp down to the south between two curved walls.
  const L = [[14.5, 74.5], [12, 84], [11, 95], [12, 105], [10, 128]],
    R = [[47.5, 74.5], [46.4, 84], [44, 95], [38, 105], [32, 128]],
    H = [Y, 6.4, 4.8, 3.2, 0.6];
  for (const i of range(4)) {
    quad4(out, 'paving', [L[i + 1][0], H[i + 1], L[i + 1][1]], [R[i + 1][0], H[i + 1], R[i + 1][1]], [R[i][0], H[i], R[i][1]], [L[i][0], H[i], L[i][1]], GRAVEL);
    for (const [P, dir] of [[L, -1], [R, 1]]) {
      const [p, q, h, k] = [P[i], P[i + 1], H[i] + 0.9, H[i + 1] + (i === 3 ? 0.3 : 0.9)];
      const w = 0.5 * dir;
      face(out, 'stone', [[p[0] + w, FOOT, p[1]], [q[0] + w, FOOT, q[1]], [q[0] + w, k, q[1]], [p[0] + w, h, p[1]]], [dir, 0, 0], STONE);
      face(out, 'trim', [[p[0], H[i], p[1]], [q[0], H[i + 1], q[1]], [q[0], k, q[1]], [p[0], h, p[1]]], [-dir, 0, 0], PALE);
      face(out, 'trim', [[p[0], h, p[1]], [q[0], k, q[1]], [q[0] + w, k, q[1]], [p[0] + w, h, p[1]]], UP, PALE);
    }
  }
  face(out, 'stone', [[L[4][0] - 0.5, FOOT, 128], [R[4][0] + 0.5, FOOT, 128], [R[4][0] + 0.5, 0.6, 128], [L[4][0] - 0.5, 0.6, 128]], [0, 0, 1], STONE);
  // The grand stairs down to the water parterre.
  const o = placed(out, { x: 66.3, z: -5.4, turn: 158.6 }),
    F = facade([0, 0], [1, 0]);
  const steps = pick(detail, 2, 2, 8, 16);
  stairs(o, 'trim', F, -10.4, 10.4, 5.6, Y, 0, 4.4, Math.ceil(steps * 0.35), PALE);
  quad4(o, 'paving', [-10.4, 5.6, 8.6], [10.4, 5.6, 8.6], [10.4, 5.6, 4.4], [-10.4, 5.6, 4.4], GRAVEL);
  for (const s of [-1, 1]) face(o, 'stone', [[s * 10.4, FOOT, 4.4], [s * 10.4, 5.6, 4.4], [s * 10.4, 5.6, 8.6], [s * 10.4, FOOT, 8.6]], [s, 0, 0], STONE);
  stairs(o, 'trim', F, -10.4, 10.4, -2, 5.6, 8.6, 23, steps, PALE);
  // The bridge from the terrace to the gate, and the round bastions beside it.
  const G = wallFace([28.4, 11.6], [3.6, 6.6]),
    l = G.length;
  fbox(out, 'stone', G, -1, l, FOOT, 7.55, -3.6, 3.6, STONE);
  quad4(out, 'paving', G.P(-1.4, 7.62, 3), G.P(l, 7.62, 3), G.P(l, 7.62, -3), G.P(-1.4, 7.62, -3), GRAVEL);
  if (detail) for (const s of [-1, 1]) {
    const K = s > 0 ? facade(G.P(0, 0, 3.6).filter((_, j) => j !== 1), G.along) : facade(G.P(l, 0, -3.6).filter((_, j) => j !== 1), [-G.along[0], -G.along[1]]);
    fbox(out, 'trim', K, 0, l - 6, 7.5, 8.55, -0.5, 0.1, PALE);
    pane(out, 'glass', K, arch(s > 0 ? l * 0.6 : l * 0.4, 2.4, -1, 2.6, 2.4, detail > 2 ? 6 : 2), 0.12, DARK);
  }
  for (const at of [[6.6, 0.6], [1.7, 15]]) {
    const n = pick(detail, 6, 8, 12, 20);
    lathe(out, 'stone', at, [[FOOT, 3.6, 3.6], [5.6, 3.1, 3.1]], n, BASE, { capTop: false });
    lathe(out, 'trim', at, [[5.6, 3.1, 3.1], [6.2, 3.5, 3.5], [8.7, 3.5, 3.5], [8.7, 3, 3], [8, 3, 3]], n, PALE, { capTop: true });
    if (detail > 2) lathe(out, 'trim', at, [[7.9, 1.3, 1.3], [10, 1.2, 1.2], [10.2, 1.5, 1.5], [10.5, 1.5, 1.5], [11.2, 0.4, 0.4]], 10, PALE);
  }
  // The footbridges.
  if (detail > 1) {
    const A = wallFace([-83, -44], [-100, -86]);
    fbox(out, 'trim', A, 0, A.length, 0.55, 0.95, -1.1, 1.1, PALE, { bottom: detail > 1 });
    for (const i of range(detail > 1 ? 9 : 3)) fbox(out, 'stone', A, 4 + (i * (A.length - 8)) / (detail > 1 ? 8 : 2) - 0.35, 4 + (i * (A.length - 8)) / (detail > 1 ? 8 : 2) + 0.35, FOOT, 0.55, -0.9, 0.9, BASE);
    const B = wallFace([-24.4, 44.4], [-11.4, 68.6]);
    fbox(out, 'stone', B, 0, B.length, FOOT, 2.05, -1.9, 1.9, STONE);
    quad4(out, 'paving', B.P(0, 2.12, 1.7), B.P(B.length, 2.12, 1.7), B.P(B.length, 2.12, -1.7), B.P(0, 2.12, -1.7), GRAVEL);
    if (detail > 1) for (const s of [-1, 1]) fbox(out, 'trim', B, 0, B.length, 2, 2.9, s * 1.8 - 0.12, s * 1.8 + 0.12, PALE);
  }
}

function build(out, detail) {
  logis(out, detail);
  gallery(out, detail);
  tribune(out, detail);
  northeast(out, detail);
  porch(out, detail);
  arcade(out, [4.6, 2.4], [11.8, -15.4], 5, 4.7, detail);
  arcade(out, [-7, 32], [0.7, 12.2], 5, 4.6, detail);
  gate(out, detail);
  chapel(out, detail);
  westGallery(out, detail);
  roundTower(out, [-56.7, -47.2], detail ? [-90, -135, 180, 0] : [-90, 180], detail);
  roundTower(out, [-19, -42.3], detail ? [140, 180, -160] : [180], detail);
  roundTower(out, [16.2, -27.6], detail ? [45, 100, 150] : [100], detail);
  petit(out, detail);
  grounds(out, detail);
  terrace(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'green', 'stone', 'slate', 'lead', 'trim', 'glass'] });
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
