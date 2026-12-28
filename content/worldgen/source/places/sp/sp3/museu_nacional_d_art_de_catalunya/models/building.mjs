/**
 * The Palau Nacional on Montjuic, home of the Museu Nacional d'Art de Catalunya: the palace of the 1929 exhibition,
 * with its long front of pilastered wings between domed corner pavilions, the columned loggia between two gabled
 * pavilions, the great ribbed dome on its windowed drum, four belfry towers, and behind them the oval hall under a
 * zinc roof with the south block on the Avinguda de l'Estadi.
 *
 * Frame (footprint.json): the origin is the axis of the great dome, +Z points down the hill to Placa d'Espanya
 * (north-northwest, the main front), +X is to the right of someone facing the front. Y = 0 is the square before the
 * doors (77 m); the ground rises four meters to the south block and falls to the garden trenches before the wings.
 * Plan from OpenStreetMap, heights from the PNOA building model and photographs scaled on the front
 * (reference-observations.json). One recipe draws all levels (0 skyline to 3 closeup).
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
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
};
const STONE = rgb('c8ad86'),
  LIGHT = rgb('d6bd97'),
  PALE = rgb('ddc8a6'),
  BASE = rgb('bb9f79'),
  SHADE = rgb('a0855f'),
  DOME = rgb('bfa985'),
  RIB = rgb('cdb892'),
  YELLOW = rgb('d9b568'),
  WHITE = rgb('e6dfcf');
const ZINC = rgb('8b939b'),
  ZINC2 = rgb('7d858e'),
  SLATE = rgb('747e8b'),
  TILE = rgb('b9775a'),
  RED = rgb('97483a');
const PANE = rgb('3f4852'),
  SKY = rgb('6f8697'),
  DARK = rgb('2e2c2a'),
  IRON = rgb('45443f'),
  PAVE = rgb('cfc7b6'),
  STEP = rgb('bfb6a3');

const LOW = -7;
const [EAVE, HALL] = [19.8, 21.6];
const O = { over: 0, thick: 0 };

/** An entablature with its parapet along a plan path; `y` is the top of the cornice. */
function crown(out, path, y, detail, { closed = false, deep = 0.75, high = 2.3, rail = 0.6, color = LIGHT } = {}) {
  const P =
    detail > 2
      ? [[0, y - high], [0.14, y - high], [0.14, y - high * 0.62], [0.2, y - high * 0.6], [0.2, y - high * 0.42], [deep * 0.75, y - high * 0.24], [deep, y - high * 0.14], [deep, y], [0.05, y + 0.06], [0.05, y + rail], [-0.45, y + rail], [-0.45, y - 0.1]]
      : detail > 1
        ? [[0, y - high], [0.15, y - high * 0.5], [deep, y - high * 0.15], [deep, y], [-0.5, y + 0.25]]
        : [[0, y - high * 0.5], [deep, y], [-0.5, y + 0.25]];
  sweep(out, 'trim', path, P, color, { closed });
}

/** A ball or obelisk finial on its die. */
function finial(out, [x, z], y, h, r, detail, color = LIGHT) {
  if (detail < 3) return lathe(out, 'trim', [x, z], [[y, r, r], [y + h, 0, 0]], 4, color, { capTop: false, rotation: Math.PI / 4 });
  block(out, 'trim', x - r, z - r, x + r, z + r, y, y + h * 0.28, color);
  lathe(out, 'trim', [x, z], [[y + h * 0.28, r * 0.45, r * 0.45], [y + h * 0.44, r * 0.8, r * 0.8], [y + h * 0.6, r * 0.42, r * 0.42], [y + h, 0, 0]], 6, color, { capTop: false });
}

/** A slim round column in a ring: shaft, base and bell without an abacus. */
function post(out, at, r, y, Y, detail, color = LIGHT) {
  if (detail < 2) return;
  lathe(out, 'trim', at, detail > 2 ? [[y, r * 1.08, r * 1.08], [Y - r * 2.2, r * 0.9, r * 0.9], [Y, r * 1.35, r * 1.35]] : [[y, r, r], [Y, r, r]], detail > 2 ? 6 : 3, color, { capTop: false });
}

/** Small windows are plain panes until the closest level. */
const minor = (detail) => (detail > 2 ? 3 : Math.min(detail, 1));

const polar = ([x, z], r, deg) => [x + r * Math.sin((deg * Math.PI) / 180), z + r * Math.cos((deg * Math.PI) / 180)];

/** The spire of balls on lanterns. */
function mast(out, at, y, Y, r, detail) {
  const h = Y - y;
  if (detail < 2) return lathe(out, 'trim', at, [[y, r, r], [Y, 0, 0]], detail ? 4 : 3, RIB, { capTop: false });
  lathe(out, 'trim', at, detail > 2 ? [[y, r * 1.2, r * 1.2], [y + h * 0.1, r * 0.5, r * 0.5], [y + h * 0.2, r * 1.2, r * 1.2], [y + h * 0.3, r * 0.4, r * 0.4], [y + h * 0.42, r * 0.9, r * 0.9], [y + h * 0.52, r * 0.25, r * 0.25], [y + h * 0.6, r * 0.75, r * 0.75], [y + h * 0.68, r * 0.12, r * 0.12], [Y, r * 0.08, r * 0.08]] : [[y, r, r], [y + h * 0.65, r * 0.4, r * 0.4], [Y, 0, 0]], detail > 2 ? 8 : 4, RIB, { capTop: detail > 2 });
}

/** A stretch of the palace's order: pilasters, framed panels, the base with its courses and slits. */
function order(out, F, a, b, n, detail, { y0 = 8.3, y1 = 17.4, slits = 0, top = y1, base = 1, d = 0, ends = true } = {}) {
  if (detail < 2) return;
  const w = (b - a) / n;
  for (const i of range(n + 1)) if (ends || (i && i < n)) pilaster(out, F, Math.min(b - 0.55, Math.max(a + 0.55, a + w * i)), 0.5, y0, y1, d + 0.4, detail, { color: STONE, tip: LIGHT, cap: 0.9, base: 0.5 });
  if (detail > 2) for (const i of range(n)) {
    const u = a + w * (i + 0.5),
      e = w / 2 - 1.1;
    if (e < 0.6) continue;
    for (const [p, q, lo, hi] of [[u - e, u + e, y0 + 1, y0 + 1.12], [u - e, u + e, top - 3.12, top - 3], [u - e, u - e + 0.12, y0 + 1.12, top - 3.12], [u + e - 0.12, u + e, y0 + 1.12, top - 3.12]]) flat(out, 'trim', F, p, q, lo, hi, d + 0.06, SHADE);
    relief(out, F, u - e * 0.75, u + e * 0.75, top - 2.5, top - 0.9, detail, { color: LIGHT, dark: SHADE, light: PALE, frame: SHADE, step: 1.5 });
  }
  for (const i of range(slits)) {
    const u = a + ((b - a) * (i + 0.5)) / slits;
    for (const s of [-1, 0, 1]) flat(out, 'glass', F, u + s * 1.15 - 0.35, u + s * 1.15 + 0.35, 2.8, 5.6, d + 0.12, PANE);
  }
  void base;
}

/** Walls with the darker rusticated base below the string course. */
function twoTone(out, path, low, y, Y, detail) {
  if (detail < 2) return wallRun(out, 'stone', path, low, Y, STONE);
  wallRun(out, 'stone', path, low, y, BASE);
  wallRun(out, 'stone', path, y, Y, STONE);
}

/** String course and rustic joints of the base storey along a path. */
function plinth(out, path, detail, { y = 7.3, low = LOW, joints = 5 } = {}) {
  sweep(out, 'trim', path, detail > 2 ? [[0.35, y - 0.35], [0.55, y - 0.2], [0.55, y + 0.35], [0, y + 0.6]] : [[0.3, y - 0.2], [0.3, y + 0.5]], LIGHT, { closed: false });
  if (detail < 3) return;
  for (const i of range(path.length - 1)) {
    const F = wallFace(path[i], path[i + 1]);
    if (F.length > 1.5) for (const k of range(joints)) flat(out, 'trim', F, 0, F.length, y - 1.35 - k * 1.2, y - 1.27 - k * 1.2, 0.05, SHADE);
  }
  void low;
}

/** A pedimented window under a lunette, the motif of all the pavilions. */
function serlian(out, F, u, y, detail, { half = 1.9, w = 1.7, h = 3.6, lift = 1.1, lights = 1, d = 0 } = {}) {
  const top = y + h + lift;
  if (detail < 2) {
    flat(out, 'glass', F, u - (w * lights) / 2, u + (w * lights) / 2, y, y + h, d + 0.12, PANE);
    return pane(out, 'glass', F, arch(u, half, top, top + 0.05, half, 2), d + 0.12, PANE);
  }
  const n = detail > 2 ? 10 : 4;
  const G = arch(u, half, top, top + 0.05, half, n),
    H = arch(u, half + 0.5, top, top + 0.05, half + 0.5, n);
  pane(out, 'glass', F, G, d + 0.05, PANE);
  reveal(out, 'trim', F, H, G, d + 0.25, d + 0.25, LIGHT);
  if (detail > 2) {
    reveal(out, 'trim', F, H, H, d, d + 0.25, LIGHT);
    reveal(out, 'trim', F, G, G, d + 0.25, d + 0.05, SHADE);
  }
  for (const s of [-1, 1]) flat(out, 'trim', F, u + s * half * 0.36 - 0.13, u + s * half * 0.36 + 0.13, top, top + half * 0.92, d + 0.2, LIGHT);
  for (const i of range(lights)) win(out, F, u + (i - (lights - 1) / 2) * (w + 0.55), y, w, h, lights > 1 ? minor(detail) : detail, { color: LIGHT, glass: PANE, bars: [2, 3], frame: 0.28, d });
  const e = (lights * (w + 0.55)) / 2 + 0.25;
  stud(out, 'trim', F, u - e, u + e, y + h + 0.3, y + h + 0.6, d, d + 0.5, LIGHT, { bottom: true });
  tri(out, 'trim', F.P(u - e, y + h + 0.6, d + 0.5), F.P(u + e, y + h + 0.6, d + 0.5), F.P(u, y + h + 0.6 + e * 0.45, d + 0.5), LIGHT);
  for (const s of [-1, 1]) face(out, 'trim', [F.P(u + s * e, y + h + 0.6, d), F.P(u + s * e, y + h + 0.6, d + 0.5), F.P(u, y + h + 0.6 + e * 0.45, d + 0.5), F.P(u, y + h + 0.6 + e * 0.45, d)], UP, LIGHT);
  if (detail < 3) return;
  stud(out, 'trim', F, u - e, u + e, y - 0.95, y - 0.1, d, d + 0.55, LIGHT, { bottom: true });
  for (const i of range(Math.round(e * 4))) flat(out, 'trim', F, u - e + 0.15 + i * 0.5, u - e + 0.35 + i * 0.5, y - 0.8, y - 0.25, d + 0.62, SHADE);
}

// ----------------------------------------------------------------------------------------- the front wings

/** The wing to the right of someone facing the palace; `both` mirrors it. */
function wing(out, detail) {
  const path = [[21.4, 23.8], [64.8, 23.8], [64.8, 30.2], [79.2, 30.2], [79.2, 25], [78.1, 25], [78.1, 9.5], [84.2, 9.5], [84.2, -9.4], [78.1, -9.4], [78.1, -24.6], [79.1, -24.6], [79.1, -29.7], [64.6, -29.7], [64.6, -23.2], [49.4, -23.2]];
  if (detail < 1) {
    block(out, 'stone', 17.6, -23.2, 78.2, 23.8, LOW, 20.2, STONE, { topSlot: 'zinc', topColor: ZINC });
    for (const s of [-1, 1]) block(out, 'stone', 64.8, s > 0 ? 23.8 : -29.7, 79.2, s > 0 ? 30.2 : -23.2, LOW, 20.2, STONE, { topSlot: 'zinc', topColor: ZINC });
    block(out, 'stone', 78.2, -9.4, 84.2, 9.5, LOW, 20.2, STONE, { topSlot: 'roof', topColor: TILE });
    for (const [z, s] of [[30.2, 1], [-29.7, -1]]) {
      const F = facade([72, z], [s, 0]);
      tri(out, 'trim', F.P(-7.6, 20.2, 0.02), F.P(7.6, 20.2, 0.02), F.P(0, 22.8, 0.02), LIGHT);
    }
    hipRoof(out, 'zinc', 64.8, -29.7, 79.2, 30.2, 20.2, 22.8, ZINC2, { ...O, gables: true });
    return cornerDome(out, detail);
  }
  twoTone(out, path, LOW, 7.3, EAVE - 0.5, detail);
  crown(out, path, EAVE, detail);
  plinth(out, path, detail);
  // Roofs round the raised court.
  const Y = EAVE + 0.2;
  hipRoof(out, 'zinc', 17.6, 7, 65, 23.4, Y, Y + 3, ZINC, O);
  hipRoof(out, 'zinc', 17.6, -22.8, 65, -2.2, Y, Y + 2.5, ZINC2, O);
  hipRoof(out, 'zinc', 17.6, -2.2, 28.7, 7, Y, Y + 1.3, ZINC, O);
  hipRoof(out, 'roof', 58.7, -2.2, 66, 7, Y, Y + 1.6, TILE, O);
  hipRoof(out, 'zinc', 64.9, -29.2, 78.9, 29.7, Y, Y + 2.7, ZINC2, { ...O, gables: true });
  cap(out, 'roof', rect(77.8, -9.1, 83.9, 9.2), Y + 0.1, TILE);
  const court = [[28.7, -2.2], [58.7, -2.2], [58.7, 7], [28.7, 7]];
  cap(out, 'paving', rect(28.7, -2.2, 58.7, 7), 14.6, PAVE);
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) {
    // These four look into the court.
    const F = wallFace(court[a], court[b]);
    flat(out, 'stone', F, 0, F.length, 14.6, Y, 0, YELLOW);
    if (detail > 1) stud(out, 'trim', F, 0, F.length, Y - 1, Y + 0.05, 0, 0.7, WHITE, { bottom: true });
    if (detail > 2 && F.length > 20) for (const i of range(5)) win(out, F, (F.length * (i + 0.5)) / 5, 14.8, 2.4, 3, detail, { color: WHITE, glass: PANE, bars: [2, 1], sill: false });
  }
  // The wall on the light well beside the dome.
  flat(out, 'stone', wallFace([17.6, -12.2], [17.6, 12.6]), 0, 24.8, 11, Y, 0, YELLOW);
  const F = path.slice(0, -1).map((p, i) => wallFace(p, path[i + 1]));
  order(out, F[0], 0, F[0].length, 8, detail, { slits: 4 });
  order(out, F[5], 0, F[5].length, 3, detail, { slits: 2 });
  order(out, F[9], 0, F[9].length, 3, detail, { slits: 2 });
  order(out, F[14], 0, F[14].length, 3, detail, { slits: 1 });
  order(out, F[7], 0.4, F[7].length - 0.4, 5, detail, { slits: 3 });
  // Pedimented ends of the pavilions.
  for (const G of [F[2], F[12]]) {
    const u = G.length / 2;
    serlian(out, G, u, 9.4, detail);
    if (detail > 1) {
      for (const s of [-1, 1]) for (const e of [6.4, 4.6]) pilaster(out, G, u + s * e, 0.52, 8.3, 17.4, 0.45, detail, { color: STONE, tip: LIGHT, cap: 0.9, base: 0.5 });
      for (const s of [-1, 0, 1]) win(out, G, u + s * 2.2, 2.4, 0.8, 3.6, minor(detail), { color: BASE, glass: PANE, frame: 0.14, bars: [0, 3], sill: false });
    }
    pediment(out, G, u, 7.8, EAVE + 0.05, 2.9, 0.75, 1.5, detail, { stone: STONE, color: LIGHT, roof: ZINC2, roofSlot: 'zinc' });
    if (detail > 2) relief(out, { ...G, P: (a, b, d) => G.P(a, b, d + 0.3) }, u - 1.6, u + 1.6, EAVE + 0.6, EAVE + 1.9, detail, { color: LIGHT, dark: SHADE, light: PALE, frame: STONE });
  }
  // Carved knobs on the outer bay.
  for (const z of [-8, 8.1]) {
    if (detail > 1) block(out, 'trim', 81.2, z - 1.1, 83.6, z + 1.1, Y, Y + 1.5, LIGHT);
    finial(out, [82.4, z], Y + (detail > 1 ? 1.5 : 0), 2.6, 0.8, detail);
  }
  cornerDome(out, detail);
}

function cornerDome(out, detail) {
  const C = [71.9, 0];
  const n = pick(detail, 6, 8, 12, 32);
  if (!detail) {
    lathe(out, 'stone', C, [[20.2, 5.6, 5.6], [31, 5.6, 5.6]], n, STONE, { capTop: false });
    lathe(out, 'trim', C, [[31, 5.6, 5.6], [36, 3.4, 3.4], [38, 0.9, 0.9], [45.6, 0, 0]], n, DOME, { capTop: false });
    return;
  }
  block(out, 'stone', C[0] - 6.6, -6.6, C[0] + 6.6, 6.6, 20, 23.6, STONE, { topSlot: 'trim', topColor: LIGHT });
  if (detail > 1) sweep(out, 'trim', rect(C[0] - 6.6, -6.6, C[0] + 6.6, 6.6), [[0, 22.8], [0.4, 23.2], [0.4, 23.7], [-0.4, 23.75]], LIGHT);
  const at = [C[0], C[1]];
  lathe(out, 'stone', at, [[23.6, 5.5, 5.5], [30.2, 5.5, 5.5]], n, STONE, { capTop: false });
  lathe(out, 'trim', at, detail > 2 ? [[29, 5.55, 5.55], [29.6, 5.7, 5.7], [30, 6.3, 6.3], [30.5, 6.3, 6.3], [30.6, 5.4, 5.4], [31.7, 5.4, 5.4], [32, 5.6, 5.6], [32.2, 4.9, 4.9]] : [[29.4, 5.55, 5.55], [30.4, 6.3, 6.3], [32.2, 4.9, 4.9]], n, LIGHT, { capTop: false });
  const D = detail > 2 ? [[32.1, 4.95, 4.95], [33.6, 4.8, 4.8], [35.2, 4.1, 4.1], [36.6, 2.9, 2.9], [37.6, 1.5, 1.5]] : [[32.1, 4.95, 4.95], [35.2, 4.1, 4.1], [37.6, 1.4, 1.4]];
  lathe(out, 'trim', at, D, n, DOME, { capTop: false });
  for (const k of range(8)) {
    if (detail < 2) continue;
    const a = k * 45;
    const F = tangent(at, 5.5 * Math.cos(Math.PI / n), a);
    win(out, F, 0, 25, 1.5, 3.6, minor(detail), { color: LIGHT, glass: PANE, bars: [1, 3], hood: 'slab' });
    for (const s of [-1, 1]) post(out, polar(at, 5.55, a + 22.5 + s * 6.5), 0.36, 24, 29.1, detail);
    pane(out, 'glass', tangent(at, 5.4 * Math.cos(Math.PI / n), a), ring(0, 31.15, 0.42, 0.42, detail > 2 ? 8 : 4), 0.12, DARK);
    if (detail > 2) {
      hoop(out, 'trim', tangent(at, 5.4 * Math.cos(Math.PI / n), a), 0, 31.15, 0.42, 0.42, 0.2, 0.22, 8, PALE);
      for (const i of range(D.length - 1)) {
        const [p, q] = [polar(at, D[i][1] + 0.03, a + 22.5), polar(at, D[i + 1][1] + 0.03, a + 22.5)];
        strut(out, 'trim', [p[0], D[i][0], p[1]], [q[0], D[i + 1][0], q[1]], 0.32, RIB);
      }
    }
  }
  lantern(out, at, 37.4, 1.1, 41.8, 45.9, detail);
}

/** The lantern of a dome: ring, open columns round a dark core, cap and mast. */
function lantern(out, at, y, r, Y, top, detail) {
  const h = Y - y;
  if (detail < 2) return lathe(out, 'trim', at, [[y, r * 1.2, r * 1.2], [y + h * 0.7, r, r], [Y, r * 0.3, r * 0.3], [top, 0, 0]], detail ? 6 : 4, RIB, { capTop: false });
  const n = detail > 2 ? 12 : 6;
  lathe(out, 'trim', at, [[y, r * 1.55, r * 1.55], [y + h * 0.12, r * 1.35, r * 1.35], [y + h * 0.16, r * 0.8, r * 0.8]], n, RIB, { capTop: false });
  lathe(out, 'glass', at, [[y + h * 0.15, r * 0.72, r * 0.72], [y + h * 0.62, r * 0.72, r * 0.72]], 8, DARK, { capTop: false });
  for (const k of range(8)) if (detail > 2 || k % 2) post(out, polar(at, r * 1.05, k * 45 + 22.5), r * 0.16, y + h * 0.14, y + h * 0.6, detail);
  lathe(out, 'trim', at, detail > 2 ? [[y + h * 0.58, r * 0.7, r * 0.7], [y + h * 0.58, r * 1.3, r * 1.3], [y + h * 0.64, r * 1.45, r * 1.45], [y + h * 0.66, r * 1.1, r * 1.1], [y + h * 0.76, r * 1.05, r * 1.05], [y + h * 0.9, r * 0.75, r * 0.75], [Y, r * 0.3, r * 0.3]] : [[y + h * 0.58, r * 0.7, r * 0.7], [y + h * 0.6, r * 1.4, r * 1.4], [y + h * 0.7, r, r], [Y, r * 0.3, r * 0.3]], n, RIB, { capTop: false });
  if (detail > 2) for (const k of range(8)) finial(out, polar(at, r * 1.4, k * 45 + 22.5), y + h * 0.1, h * 0.28, r * 0.14, 2, RIB);
  mast(out, at, Y - 0.05, top, r * 0.32, detail);
}

// ------------------------------------------------------------------------ the middle: loggia, gabled pavilions

function middle(out, detail) {
  both(out, (o) => gabled(o, detail));
  const F = facade([0, 28.9], [1, 0]);
  const y = 8.1;
  if (detail < 2) {
    block(out, 'stone', -11.4, 12, 11.4, 28.9, -2, EAVE - 0.4, STONE, { topSlot: 'roof', topColor: TILE });
    if (detail) {
      for (const [u, h] of [[-7.7, 1.75], [0, 2.3], [7.7, 1.75]]) {
        pane(out, 'glass', F, arch(u, h, 8.6, u ? 13 : 12.9, h, 2), 0.12, SKY);
        flat(out, 'door', F, u - 2.1, u + 2.1, 0, 5.2, 0.12, DARK);
      }
      stud(out, 'trim', F, -11.4, 11.4, 7.2, 8.2, 0, 1.4, LIGHT, { bottom: true });
      stud(out, 'trim', F, -11.4, 11.4, 17, EAVE, 0, 0.8, LIGHT, { bottom: true });
    }
    return;
  }
  // Ground storey with its three wide doorways.
  flat(out, 'stone', F, -11.4, 11.4, -2, y, 0, BASE);
  for (const u of [-7.7, 0, 7.7]) {
    flat(out, 'door', F, u - 2.1, u + 2.1, 0, 5.2, 0.05, DARK);
    for (const [a, b, c, d] of [[u - 2.6, u - 2.1, 0, 5.7], [u + 2.1, u + 2.6, 0, 5.7], [u - 2.1, u + 2.1, 5.2, 5.7]]) stud(out, 'trim', F, a, b, c, d, 0, 0.3, LIGHT, { bottom: c > 1 });
    if (detail > 2) for (const s of [-0.7, 0.7]) flat(out, 'glass', F, u + s - 0.5, u + s + 0.5, 0.1, 3.4, 0.1, PANE);
  }
  for (const u of [-10.7, -4.9, -2.9, 2.9, 4.9, 10.7]) stud(out, 'trim', F, u - 0.55, u + 0.55, 0, 7.2, 0, 0.35, STONE);
  // Balcony.
  stud(out, 'trim', F, -11.4, 11.4, 7.1, y, 0, 1.6, LIGHT, { bottom: true });
  if (detail > 2) brackets(out, F, 6.4, 0.7, 0, 1.2, 1.3, 0.35, LIGHT);
  balustrade(out, [[-11.4, 30.4], [11.4, 30.4]], y, 1, detail, { color: LIGHT, dark: SHADE });
  for (const u of [-3.9, 3.9]) {
    stud(out, 'trim', F, u - 0.75, u + 0.75, y, y + 1.5, 0.3, 1.9, LIGHT);
    figure(out, F.P(u, y + 1.5, 1.1), 2.6, detail, { color: WHITE });
  }
  // The loggia: columns before three glazed arches.
  const G = facade([0, 26.4], [1, 0]);
  cap(out, 'paving', rect(-11.4, 26.4, 11.4, 28.9), y - 0.02, PAVE);
  const n = detail > 2 ? 10 : 4;
  for (const [a, b, u, h, sp] of [[-11.4, -4.4, -7.7, 1.8, 13], [-4.4, 4.4, 0, 2.35, 13], [4.4, 11.4, 7.7, 1.8, 13]]) {
    const hole = arch(u, h, y, sp, h, n);
    pierced(out, 'stone', G, a, b, y, 17, hole, 0, STONE);
    reveal(out, 'trim', G, hole, hole, 0, -0.9, SHADE);
    pane(out, 'glass', G, hole, -0.9, SKY);
    reveal(out, 'trim', G, arch(u, h + 0.5, y, sp, h + 0.5, n), hole, 0.2, 0.2, LIGHT);
    if (detail > 2) {
      flat(out, 'glass', G, u - h, u + h, y + 1.1, y + 1.2, -0.8, IRON);
      for (const s of [-1, 1]) flat(out, 'glass', G, u + s * h * 0.35 - 0.05, u + s * h * 0.35 + 0.05, y, sp + h * 0.9, -0.8, IRON);
      stud(out, 'trim', G, u - 0.35, u + 0.35, sp + h, sp + h + 1, 0, 0.5, LIGHT, { bottom: true });
    }
  }
  for (const u of [-10.7, -5.1, -2.95, 2.95, 5.1, 10.7]) {
    const p = F.P(u, 0, -0.75);
    column(out, [p[0], p[2]], 0.5, y, 17, detail, { sides: detail > 2 ? 10 : 6, color: STONE, tip: LIGHT });
  }
  // Entablature and terrace.
  face(out, 'trim', [[-11.4, 17, 26.4], [11.4, 17, 26.4], [11.4, 17, 28.9], [-11.4, 17, 28.9]], DOWN, SHADE);
  flat(out, 'trim', F, -11.4, 11.4, 17, EAVE - 0.3, 0, LIGHT);
  sweep(out, 'trim', [[-11.4, 28.9], [11.4, 28.9]], detail > 2 ? [[0.1, 18.1], [0.15, 18.5], [0.6, 18.8], [0.85, 19.1], [0.85, 19.5], [0, 19.6]] : [[0.1, 18.2], [0.85, 19.1], [0.85, 19.5], [0, 19.6]], LIGHT, { closed: false });
  if (detail > 2) wedgesRow(out, F, -11, 11, 18.15, 0.6);
  balustrade(out, [[-11.4, 28.9], [11.4, 28.9]], 19.5, 1.1, detail, { color: LIGHT, dark: SHADE });
  for (const u of [-4, 4]) {
    pane(out, 'trim', F, [[u - 1.3, 19.5], [u - 1.3, 20.8], [u - 0.6, 21.5], [u + 0.6, 21.5], [u + 1.3, 20.8], [u + 1.3, 19.5]], 0.15, LIGHT);
    if (detail > 2) hoop(out, 'trim', F, u, 20.4, 0.45, 0.45, 0.18, 0.3, 10, SHADE, 0.15);
  }
  cap(out, 'roof', rect(-11.4, 12, 11.4, 28.6), 19.5, TILE);
  lathe(out, 'glass', [-0.3, 21.6], [[19.5, 3, 3], [20.4, 2.6, 2.6], [21, 1.4, 1.4], [21.2, 0.1, 0.1]], detail > 2 ? 16 : 8, SKY, { capTop: false });
}

/** Dentils under a cornice. */
function wedgesRow(out, F, a, b, y, step) {
  const n = Math.round((b - a) / step);
  for (const i of range(n)) flat(out, 'trim', F, a + i * step + step * 0.25, a + i * step + step * 0.75, y, y + 0.3, 0.2, SHADE);
}

/** One of the two gabled pavilions beside the loggia. */
function gabled(out, detail) {
  const [x0, x1, z0, z1] = [11.3, 21.5, 12.4, 32.2];
  const top = 18.9;
  if (detail < 2) {
    block(out, 'stone', x0, z0, x1, z1, LOW, top + 0.7, STONE, { topSlot: 'trim', topColor: LIGHT });
    block(out, 'stone', x0 + 1.1, z0, x1 - 1.1, z1 - 1.1, top + 0.7, 23.6, STONE, { top: false });
  } else {
    const p = [[x0, 25.4], [x0, z1], [x1, z1], [x1, 23.8]];
    wallRun(out, 'stone', p, LOW, 7.3, BASE);
    wallRun(out, 'stone', p, 7.3, top, STONE);
    crown(out, [[x0, 28], [x0, z1], [x1, z1], [x1, z0]], top + 0.7, detail, { rail: 0.3, deep: 0.85 });
    plinth(out, p, detail);
    cap(out, 'trim', rect(x0, z0, x1, z1), top + 0.75, LIGHT);
    flat(out, 'stone', wallFace([x1, z0], [x0, z0]), 0, x1 - x0, 10.5, top + 0.7, 0, STONE);
    wallRun(out, 'stone', [[x0 + 1.1, z0], [x0 + 1.1, z1 - 1.1], [x1 - 1.1, z1 - 1.1], [x1 - 1.1, z0], [x0 + 1.1, z0]], top + 0.7, 23.6, STONE);
    sweep(out, 'trim', rect(x0 + 1.1, z0, x1 - 1.1, z1 - 1.1), detail > 2 ? [[0, 22.7], [0.1, 22.8], [0.1, 23.2], [0.6, 23.5], [0.6, 23.8], [-0.2, 23.85]] : [[0, 22.8], [0.6, 23.5], [0.6, 23.8]], LIGHT);
  }
  hipRoof(out, 'zinc', x0 + 0.7, z0 - 0.3, x1 - 0.7, z1 - 0.7, 23.7, 25.7, SLATE, { ...O, gables: true, endSlot: 'stone', endColor: STONE });
  const F = facade([(x0 + x1) / 2, z1], [1, 0]);
  if (!detail) return;
  serlian(out, F, 0, 9.3, detail);
  if (detail < 2) return;
  for (const s of [-1, 1]) for (const e of [4.4, 3]) pilaster(out, F, s * e, 0.45, 8.3, 16.6, 0.45, detail, { color: STONE, tip: LIGHT, cap: 0.9, base: 0.5 });
  for (const s of [-0.75, 0.75]) win(out, F, s, 4.3, 0.95, 1.9, minor(detail), { color: BASE, glass: PANE, frame: 0.18, bars: [1, 2] });
  const G = facade([(x0 + x1) / 2, z1 - 1.1], [1, 0]);
  win(out, G, 0, 20, 1.3, 2.4, minor(detail), { head: 'round', color: LIGHT, glass: PANE, bars: [2, 3] });
  for (const s of [-1, 1]) pilaster(out, G, s * 3.2, 0.5, top + 0.8, 22.7, 0.25, detail, { color: STONE, tip: LIGHT, cap: 0.6, base: 0 });
  pediment(out, G, 0, 4.7, 23.75, 1.9, 0.6, 0.6, detail, { stone: STONE, color: LIGHT, roof: SLATE, roofSlot: 'zinc' });
  for (const [x, z] of [[x0 + 0.4, z1 - 0.5], [x1 - 0.4, z1 - 0.5], [x1 - 0.4, 26], [x1 - 0.4, 21], [x1 - 0.4, 16]]) finial(out, [x, z], top + 0.9, 2.6, 0.42, detail);
  const E = facade([x1 - 1.1, 22], [0, -1]);
  for (const u of [-5.5, 0, 5.5]) win(out, E, u, 20.2, 1.6, 2.2, minor(detail), { head: 'round', color: LIGHT, glass: PANE, bars: [2, 3] });
  order(out, facade([x1, 32.2], [0, -1]), 0, 8.4, 2, detail, {});
}

// ----------------------------------------------------------------------------------------------- the great dome

function dome(out, detail) {
  const C = [0, 0];
  const n = pick(detail, 8, 12, 16, 48);
  const [B, G] = [12.2, 10.2];
  if (detail < 2) block(out, 'stone', -B, -B, B, B, 8, 30.2, STONE, { topSlot: 'roof', topColor: TILE });
  else {
    wallRun(out, 'stone', [...rect(-B, -B, B, B), [-B, -B]], 8, 29.6, STONE);
    sweep(out, 'trim', rect(-B, -B, B, B), detail > 2 ? [[0, 28], [0.15, 28.1], [0.15, 29], [0.7, 29.5], [0.7, 30.1], [-0.3, 30.2]] : [[0, 28.2], [0.7, 29.6], [0.7, 30.1], [-0.3, 30.2]], LIGHT);
    cap(out, 'roof', rect(-B, -B, B, B), 30.15, TILE);
  }
  for (const [k, F] of sides(0, 0, B).entries()) {
    if (!detail) {
      if (k % 2 === 0) pane(out, 'glass', F, arch(0, 4.9, 23, 23.9, 4.9, 2), 0.12, PANE);
      continue;
    }
    // A gable on each side over a great lunette; its roof runs back to the drum.
    const d = 0.95,
      apex = 33.3;
    stud(out, 'stone', F, -G, G, 19.5, 29.9, 0, d, STONE, { top: false });
    pane(out, 'stone', F, [[-G, 29.9], [G, 29.9], [0, apex]], d, STONE);
    for (const s of [-1, 1]) {
      face(out, 'roof', [F.P(s * (G + 0.4), 29.95, d), F.P(0, apex + 0.1, d), F.P(0, apex + 0.1, -4.5), F.P(s * (G + 0.4), 29.95, -4.5)], UP, TILE);
      if (detail > 1) face(out, 'trim', [F.P(s * (G + 0.5), 29.9, d + 0.5), F.P(0, apex + 0.3, d + 0.5), F.P(0, apex - 0.4, d + 0.5), F.P(s * (G + 0.5), 29.2, d + 0.5)], [F.normal[0], 0, F.normal[2] ?? F.normal[1]], LIGHT);
      if (detail > 1) face(out, 'trim', [F.P(s * (G + 0.5), 29.95, d + 0.5), F.P(0, apex + 0.35, d + 0.5), F.P(0, apex + 0.35, d - 0.2), F.P(s * (G + 0.5), 29.95, d - 0.2)], UP, PALE);
      if (detail > 2) face(out, 'trim', [F.P(s * (G + 0.5), 29.2, d + 0.5), F.P(0, apex - 0.4, d + 0.5), F.P(0, apex - 0.4, d), F.P(s * (G + 0.5), 29.2, d)], DOWN, SHADE);
    }
    const m = detail > 2 ? 18 : detail > 1 ? 8 : 4;
    const arcs = (r) => arch(0, r, 20.6, 23.6, r, m);
    pane(out, 'glass', F, arcs(4.7), d + (detail > 1 ? 0.05 : 0.12), PANE);
    if (detail < 2) continue;
    reveal(out, 'trim', F, arcs(5.6), arcs(4.7), d + 0.3, d + 0.3, LIGHT);
    if (detail > 2) reveal(out, 'trim', F, arcs(4.7), arcs(4.7), d + 0.3, d + 0.05, SHADE);
    reveal(out, 'trim', F, arcs(6.3), arcs(5.6), d + 0.15, d + 0.15, STONE);
    if (detail > 2) {
      for (const i of range(23)) {
        const a = (Math.PI * (i + 0.5)) / 23;
        const P = (r, e) => [r * Math.cos(a + e), 23.6 + r * Math.sin(a + e)];
        pane(out, 'trim', F, [P(5.75, -0.03), P(6.15, -0.028), P(6.15, 0.028), P(5.75, 0.03)], d + 0.3, SHADE);
      }
      // The latticed glazing.
      for (const i of range(9)) {
        const u = (i - 4) * 1.05;
        flat(out, 'glass', F, u - 0.06, u + 0.06, 20.6, 23.6 + Math.sqrt(4.7 ** 2 - u * u) - 0.1, d + 0.12, WHITE);
      }
      for (const y of [21.6, 22.6, 23.6, 24.6, 25.6, 26.6, 27.4]) {
        const w = y <= 23.6 ? 4.65 : Math.sqrt(4.7 ** 2 - (y - 23.6) ** 2) - 0.1;
        flat(out, 'glass', F, -w, w, y - 0.05, y + 0.05, d + 0.13, WHITE);
      }
    }
    for (const s of [-1, 1]) for (const e of [7.4, 9.3]) pilaster(out, F, s * e, 0.5, 20.2, 28, d + 0.3, detail, { color: STONE, tip: LIGHT, cap: 0.9, base: 0.4 });
    finial(out, [F.P(0, 0, d)[0], F.P(0, 0, d)[2]], apex, 1.4, 0.5, detail);
  }
  // Winged figures on the corners and the gable of the front.
  if (detail > 1) for (const [x, z, y] of [[-11.4, 11.2, 30.2], [11.4, 11.2, 30.2], [-11.4, -11.2, 30.2], [11.4, -11.2, 30.2], [0, 12.6, 34.5]]) {
    block(out, 'trim', x - 0.5, z - 0.5, x + 0.5, z + 0.5, y, y + 1.2, LIGHT);
    figure(out, [x, y + 1.2, z], 3.4, detail, { color: WHITE });
    for (const s of [-1, 1]) {
      const W = [[x + s * 0.2, y + 3.4, z - 0.3], [x + s * 1.3, y + 5.9, z - 0.6], [x + s * 1.2, y + 3.8, z - 0.6], [x + s * 0.5, y + 2.6, z - 0.3]];
      face(out, 'trim', W, [0, 0, 1], WHITE);
      face(out, 'trim', W.map((p) => [p[0], p[1], p[2] - 0.12]), [0, 0, -1], WHITE);
    }
  }
  // Drum.
  const L = (s, k, c, m = n) => lathe(out, s, C, k, m, c, { capTop: false });
  L('stone', detail > 1 ? [[30, 10, 10], [36.6, 10, 10], [37, 9.5, 9.5], [43, 9.5, 9.5]] : [[30, 9.7, 9.7], [43, 9.7, 9.7]], STONE);
  L('trim', detail > 2 ? [[42.5, 9.55, 9.55], [42.6, 9.9, 9.9], [43.3, 9.95, 9.95], [43.5, 10.4, 10.4], [44.1, 10.7, 10.7], [44.5, 10.7, 10.7], [44.6, 9.4, 9.4], [46.6, 9.4, 9.4], [46.9, 9.8, 9.8], [47.2, 9.7, 9.7], [47.3, 8.7, 8.7]] : detail ? [[42.6, 9.8, 9.8], [44.2, 10.7, 10.7], [44.6, 9.4, 9.4], [47.2, 9.4, 9.4], [47.3, 8.6, 8.6]] : [[42.6, 9.7, 9.7], [44.4, 10.6, 10.6], [47, 8.8, 8.8]], LIGHT);
  if (detail > 1) L('trim', [[36.4, 10.05, 10.05], [36.7, 10.25, 10.25], [37.1, 10.2, 10.2], [37.2, 9.6, 9.6]], LIGHT);
  // The ribbed shell.
  const D = detail > 2 ? [[47.1, 8.75, 8.75], [49.4, 8.6, 8.6], [51.6, 7.9, 7.9], [53.8, 6.6, 6.6], [55.7, 5, 5], [57.2, 3.2, 3.2], [58, 2, 2]] : detail ? [[47.1, 8.75, 8.75], [51.2, 8.1, 8.1], [55, 5.6, 5.6], [58, 1.9, 1.9]] : [[47, 8.8, 8.8], [52.6, 7.2, 7.2], [57.6, 1.8, 1.8]];
  L('trim', D, DOME);
  const g = Math.cos(Math.PI / n);
  for (const k of range(8)) {
    const a = k * 45;
    if (!detail) continue;
    if (detail < 2) {
      flat(out, 'glass', tangent(C, 9.7 * g, a), -1.9, 1.9, 37.8, 42.2, 0.12, PANE);
      continue;
    }
    for (const j of [-1, 0, 1]) win(out, tangent(C, 9.5 * g, a + j * 8.4), 0, 37.7, 0.95, 4.6, minor(detail), { color: LIGHT, glass: PANE, frame: 0.1, bars: [1, 5], sill: false });
    for (const j of detail > 2 ? [-12.4, -4.2, 4.2, 12.4, 17, 28] : [-12.4, -4.2, 4.2, 12.4]) post(out, polar(C, 9.8, a + j), 0.34, 37.2, 42.6, detail);
    const T = tangent(C, 9.5 * g, a + 22.5);
    relief(out, T, -0.6, 0.6, 40.4, 41.8, detail, { color: LIGHT, dark: SHADE, light: PALE });
    // Attic: small pediments over the windows, vases between, round dormers in the shell.
    const A = tangent(C, 9.4 * g, a);
    stud(out, 'trim', A, -1.7, 1.7, 46.4, 47.1, 0, 0.8, LIGHT, { bottom: true });
    tri(out, 'trim', A.P(-1.7, 47.1, 0.8), A.P(1.7, 47.1, 0.8), A.P(0, 48.1, 0.8), LIGHT);
    for (const s of [-1, 1]) face(out, 'trim', [A.P(s * 1.7, 47.1, 0.8), A.P(0, 48.1, 0.8), A.P(0, 48.1, -0.6), A.P(s * 1.7, 47.1, -0.6)], UP, PALE);
    if (detail > 2) for (const s of [-0.9, 0.9]) stud(out, 'trim', A, s - 0.2, s + 0.2, 44.8, 46.4, 0, 0.45, PALE);
    for (const j of [16.5, 28.5]) finial(out, polar(C, 9.35, a + j), 47, 3.2, 0.48, detail);
    for (const [y, r, e, t] of [[51, 8.1, 0.45, a], [55.2, 5.45, 0.3, a + 22.5]]) {
      const Q = tangent(C, r * g, t);
      pane(out, 'glass', Q, ring(0, y, e, e, detail > 2 ? 8 : 4), detail > 2 ? 0.5 : 0.12, DARK);
      if (detail > 2) hoop(out, 'trim', Q, 0, y, e, e, 0.22, 0.6, detail > 2 ? 8 : 4, LIGHT, -0.7);
      if (detail > 2) for (const s of [-1, 1]) face(out, 'trim', [Q.P(s * e * 2, y + e * 0.9, 0.6), Q.P(0, y + e * 2.2, 0.6), Q.P(0, y + e * 2.2, -1.2), Q.P(s * e * 2, y + e * 0.9, -0.8)], UP, PALE);
    }
    // Paired ribs.
    for (const j of detail > 2 ? [16.5, 28.5] : [22.5]) for (const i of range(D.length - 1)) {
      const [p, q] = [polar(C, D[i][1] + 0.05, a + j), polar(C, D[i + 1][1] + 0.05, a + j)];
      strut(out, 'trim', [p[0], D[i][0], p[1]], [q[0], D[i + 1][0], q[1]], detail > 2 ? 0.5 : 0.8, RIB);
    }
  }
  lantern(out, C, 57.7, 1.75, 67, 73, detail);
}

// -------------------------------------------------------------------------------------------------- the towers

function tower(out, x, z, y0, detail) {
  const C = [x, z];
  const h = 5.7;
  const oct = (s, k, c, m = 8) => lathe(out, s, C, k, m, c, { capTop: false, rotation: m === 8 ? Math.PI / 8 : Math.PI / 4 });
  if (!detail) {
    block(out, 'stone', x - h, z - h, x + h, z + h, y0, 34.8, STONE, { topSlot: 'trim', topColor: LIGHT });
    oct('stone', [[34.8, 6, 6], [42, 5.6, 5.6], [48.6, 3, 3]], STONE, 4);
    oct('trim', [[48.6, 2.6, 2.6], [57, 1.9, 1.9], [62.6, 0, 0]], LIGHT, 4);
    return;
  }
  block(out, 'stone', x - h, z - h, x + h, z + h, y0, 34, STONE, { top: false });
  crown(out, rect(x - h, z - h, x + h, z + h), 35.2, detail, { closed: true, deep: 1, high: 2.4, rail: detail > 1 ? 0.1 : 0.4 });
  cap(out, 'trim', rect(x - h, z - h, x + h, z + h), 35.2, PALE);
  const S = sides(x, z, h);
  for (const F of S) {
    for (const u of [-3.1, 0, 3.1]) {
      if (detail < 2) flat(out, 'glass', F, u - 0.5, u + 0.5, 29.6, 30.9, 0.12, DARK);
      else win(out, F, u, 29.6, 1, 1.3, minor(detail), { color: LIGHT, glass: DARK, frame: 0.2, bars: [0, 0] });
    }
    if (detail > 1) for (const u of [-5.1, -1.6, 1.6, 5.1]) pilaster(out, F, u, 0.42, y0 + 0.4, 32.8, 0.35, detail - 1, { color: STONE, tip: LIGHT, cap: 1.3, base: 0.5 });
  }
  if (detail > 1) {
    balustrade(out, rect(x - 6.3, z - 6.3, x + 6.3, z + 6.3), 35.2, 1, detail, { closed: true, color: LIGHT, dark: SHADE, step: 0.6 });
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) finial(out, [x + a * 6.05, z + b * 6.05], 36.1, 3.2, 0.5, detail);
  }
  // Belfry with its arches and corner turrets.
  const q = 4.1;
  block(out, 'stone', x - q, z - q, x + q, z + q, 35, 41.6, STONE, { top: false });
  for (const F of sides(x, z, q)) {
    if (detail < 2) {
      pane(out, 'glass', F, arch(0, 0.95, 36, 38.8, 0.95, 2), 0.12, DARK);
      continue;
    }
    stud(out, 'trim', F, -2, 2, 35.2, 41.6, 0, 0.5, STONE, { top: false });
    const k = detail > 2 ? 8 : 3;
    pane(out, 'glass', F, arch(0, 0.95, 35.9, 38.9, 0.95, k), 0.55, DARK);
    reveal(out, 'trim', F, arch(0, 1.3, 35.9, 38.9, 1.3, k), arch(0, 0.95, 35.9, 38.9, 0.95, k), 0.75, 0.75, LIGHT);
    for (const s of [-1, 1]) {
      if (detail > 2) pilaster(out, F, s * 1.7, 0.24, 35.4, 40.6, 0.75, 2, { color: LIGHT, tip: PALE, cap: 0.6, base: 0.3 });
      win(out, F, s * 2.8, 36.4, 0.7, 1.9, minor(detail), { color: LIGHT, glass: DARK, frame: 0.15, bars: [0, 0] });
    }
    stud(out, 'trim', F, -2.2, 2.2, 40.6, 41.6, 0, 1, LIGHT, { bottom: true });
    pane(out, 'trim', F, [[-1.4, 41.6], [1.4, 41.6], [1, 43], [0, 43.7], [-1, 43]], 0.8, LIGHT);
    face(out, 'trim', [F.P(-1, 43, 0.8), F.P(0, 43.7, 0.8), F.P(1, 43, 0.8), F.P(0.6, 43.2, -0.4), F.P(-0.6, 43.2, -0.4)], [0, 1, -0.3], PALE);
  }
  crown(out, rect(x - q, z - q, x + q, z + q), 42.2, detail, { closed: true, deep: 0.6, high: 1.2, rail: 0.15 });
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const at = [x + a * 4.35, z + b * 4.35];
    lathe(out, 'stone', at, detail > 2 ? [[35, 1.25, 1.25], [41.2, 1.15, 1.15]] : [[35, 1.2, 1.2], [42.4, 1.2, 1.2]], 4, STONE, { capTop: detail < 3 });
    if (detail > 2) lathe(out, 'trim', at, [[40.8, 1.2, 1.2], [41.4, 1.6, 1.6], [41.9, 1.6, 1.6], [42, 0.9, 0.9]], 4, LIGHT, { capTop: true });
    finial(out, at, 42, 5.2, 0.62, detail);
  }
  // The sloped cap and the two lanterns.
  oct('trim', detail > 2 ? [[42.2, 4.5, 4.5], [43.4, 4.3, 4.3], [45.4, 3.3, 3.3], [48.3, 2.6, 2.6], [48.7, 2.9, 2.9], [49.1, 2.9, 2.9], [49.1, 2, 2]] : [[42.2, 4.4, 4.4], [45.4, 3.3, 3.3], [49, 2.4, 2.4]], DOME);
  oct('stone', [[49, 2.1, 2.1], [52.7, 1.85, 1.85]], STONE);
  oct('trim', detail > 2 ? [[52.3, 1.9, 1.9], [52.8, 2.3, 2.3], [53.2, 2.3, 2.3], [53.25, 1.3, 1.3]] : [[52.6, 2.2, 2.2], [53.2, 1.4, 1.4]], LIGHT);
  if (detail > 1) for (const k of range(8)) {
    if (k % 2 === 0) win(out, tangent(C, 1.88, k * 45), 0, 49.6, 0.62, 1.9, minor(detail), { head: 'round', color: LIGHT, glass: DARK, frame: 0.12, bars: [0, 0], sill: false });
    if (detail > 2) finial(out, polar(C, 2.35, k * 45 + 22.5), 49.1, 2.4, 0.24, 2);
    if (detail > 2) finial(out, polar(C, 2.05, k * 45 + 22.5), 53.2, 1.4, 0.16, 2);
    if (detail > 2 || k % 2) post(out, polar(C, 1.12, k * 45 + 22.5), 0.17, 53.2, 56.6, detail);
  }
  if (detail > 1) {
    lathe(out, 'glass', C, [[53.2, 0.62, 0.62], [56.7, 0.62, 0.62]], 8, DARK, { capTop: false });
    lathe(out, 'trim', C, detail > 2 ? [[56.4, 0.6, 0.6], [56.4, 1.35, 1.35], [57, 1.7, 1.7], [57.3, 1.7, 1.7], [57.4, 1.3, 1.3], [58.5, 1.15, 1.15], [59.3, 0.7, 0.7], [59.7, 0.25, 0.25]] : [[56.4, 0.6, 0.6], [56.4, 1.6, 1.6], [57.4, 1.6, 1.6], [58.5, 1.1, 1.1], [59.7, 0.25, 0.25]], detail > 2 ? 12 : 6, RIB, { capTop: false });
  } else oct('trim', [[53.2, 1.2, 1.2], [56.8, 1.2, 1.2], [57.2, 1.7, 1.7], [59.6, 0.3, 0.3]], RIB, 4);
  mast(out, C, 59.6, 63, 0.28, detail);
}

// ------------------------------------------------------------------------------------------ the oval hall behind

/** A flat-sided oval: straight for `s` either side of the axis, elliptical ends. */
function oval(s, a, b, n, straight) {
  const z = -49.8;
  const out = [];
  for (const i of range(n + 1)) {
    const t = -Math.PI / 2 - (Math.PI * i) / n;
    out.push([-s + a * Math.cos(t), z + b * Math.sin(t)]);
  }
  for (const i of range(straight - 1)) out.push([-s + (2 * s * (i + 1)) / straight, z + b]);
  for (const i of range(n + 1)) {
    const t = Math.PI / 2 - (Math.PI * i) / n;
    out.push([s + a * Math.cos(t), z + b * Math.sin(t)]);
  }
  for (const i of range(straight - 1)) out.push([s - (2 * s * (i + 1)) / straight, z - b]);
  return out;
}

function hall(out, detail) {
  const [n, m] = pick(detail, [4, 1], [6, 2], [10, 4], [10, 4]);
  const A = oval(18.5, 25.8, 29.9, n, m),
    B = oval(15.9, 6, 7.7, n, m);
  const [y, eave, foot, lip] = [HALL - 0.8, 28.2, 34.6, 36.2];
  // The oval wall with its lunettes.
  if (detail < 2) wallRun(out, 'stone', [...A, A[0]], y - 1, eave, STONE);
  else wallRun(out, 'stone', [...A, A[0]], y, eave - 0.6, STONE);
  if (detail) crown(out, A, eave, detail, { closed: true, deep: 0.8, high: 1.7, rail: 0.35 });
  const lift = detail ? 0.2 : 0;
  for (const i of range(A.length)) {
    const j = (i + 1) % A.length;
    if (Math.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1]) < 0.01) continue;
    const P = (r, k, h) => [r[k][0], h, r[k][1]];
    quad4(out, 'zinc', P(A, i, eave + lift), P(A, j, eave + lift), P(B, j, foot), P(B, i, foot), i % 2 ? ZINC : ZINC2);
    if (detail > 1) strut(out, 'roof', [A[i][0], eave + lift + 0.05, A[i][1]], [B[i][0], foot + 0.05, B[i][1]], 0.35, TILE);
    if (detail < 2) continue;
    const F = wallFace(A[i], A[j]),
      u = F.length / 2;
    if (F.length < 6) continue;
    const k = detail > 2 ? 8 : 3;
    const g = arch(u, 2.3, 22.6, 22.7, 2.3, k);
    pane(out, 'glass', F, g, 0.05, PANE);
    if (detail > 2) {
      reveal(out, 'trim', F, arch(u, 2.75, 22.6, 22.7, 2.75, k), g, 0.2, 0.2, LIGHT);
      for (const s of [-0.75, 0.75]) flat(out, 'trim', F, u + s - 0.14, u + s + 0.14, 22.6, 24.7, 0.16, LIGHT);
      stud(out, 'trim', F, -0.45, 0.45, y, eave - 1.7, 0, 0.35, LIGHT, { top: false });
    }
  }
  // The raised lantern in the middle of the roof.
  wallRun(out, 'trim', [...B, B[0]], foot - 0.6, lip, LIGHT);
  if (detail > 1) crown(out, B, lip, detail > 2 ? 2 : 1, { closed: true, deep: 0.5, high: 0.8, rail: 0.5 });
  if (detail > 1) for (const [i, p] of B.entries()) if (detail > 2) finial(out, p, lip + 0.4, 1.5, 0.3, 2);
  for (const i of range(B.length)) {
    const j = (i + 1) % B.length;
    const r = (p) => [Math.max(-14, Math.min(14, p[0])), 38.6, -49.8];
    const [a, b, c, d] = [[B[i][0], lip, B[i][1]], [B[j][0], lip, B[j][1]], r(B[j]), r(B[i])];
    if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.01) continue;
    face(out, 'zinc', Math.hypot(c[0] - d[0]) < 0.05 ? [a, b, c] : [a, b, c, d], [0, 1, 0], ZINC);
  }
  hallBase(out, detail);
}

function hallBase(out, detail) {
  const half = [[49.6, -23.2], [49.6, -43.2], [53.9, -43.2], [53.9, -60.8], [49.6, -60.8], [49.6, -92.8], [37.2, -92.8], [37.2, -92], [16.4, -92], [16.4, -102], [17.4, -102], [17.4, -114.6], [5.2, -114.6], [5.2, -113.8]];
  const path = [...half, ...half.map(([x, z]) => [-x, z]).reverse()];
  const Y = HALL;
  if (!detail) {
    block(out, 'stone', -49.6, -92.4, 49.6, -23.2, -3, Y, STONE, { topSlot: 'roof', topColor: TILE });
    block(out, 'stone', -53.9, -60.8, 53.9, -43.2, -3, Y - 0.02, STONE, { topSlot: 'roof', topColor: TILE });
    block(out, 'stone', -17.4, -114.6, 17.4, -92.4, -1, Y, STONE, { topSlot: 'roof', topColor: TILE });
    return block(out, 'stone', -8.3, -94, 8.3, -79, Y, 25.6, STONE, { topSlot: 'trim', topColor: DOME });
  }
  twoTone(out, path, -3, 8.6, Y - 0.5, detail);
  crown(out, path, Y, detail, { closed: true, rail: 0.7 });
  flat(out, 'stone', wallFace([-49.6, -23.2], [49.6, -23.2]), 0, 99.2, 19, Y - 0.5, 0, STONE);
  plinth(out, path, detail, { y: 8.6, joints: 4 });
  extrude(out, 'roof', [...path].reverse(), Y - 0.25, Y - 0.2, TILE, { bottom: false });
  // Roof lights and the small domed hall over the south stairs.
  if (detail > 1) for (const s of [-1, 1]) for (const x of [20, 26, 32]) {
    block(out, 'zinc', s * x - 0.8, -87.5, s * x + 0.8, -83.5, Y - 0.3, Y + 0.6, ZINC2, { topSlot: 'glass', topColor: SKY });
  }
  block(out, 'stone', -8.3, -94, 8.3, -79, Y - 0.3, 25.2, STONE, { topSlot: 'trim', topColor: LIGHT });
  if (detail > 1) sweep(out, 'trim', rect(-8.3, -94, 8.3, -79), [[0, 24.3], [0.5, 24.9], [0.5, 25.3], [-0.3, 25.35]], LIGHT);
  lathe(out, 'trim', [-0.3, -87.5], detail > 2 ? [[25.2, 5.6, 5.6], [26, 5.6, 5.6], [26.1, 5.1, 5.1], [27, 4.3, 4.3], [27.7, 2.6, 2.6], [28, 0.1, 0.1]] : [[25.2, 5.4, 5.4], [26.4, 4.8, 4.8], [28, 0.1, 0.1]], pick(detail, 6, 8, 16, 28), DOME, { capTop: false });
  const S = wallFace([8.3, -94], [-8.3, -94]);
  const k = detail > 2 ? 12 : detail > 1 ? 5 : 2;
  pane(out, 'glass', S, arch(8.3, 2.6, 21.9, 22, 2.6, k), detail > 1 ? 0.05 : 0.12, PANE);
  if (detail > 1) reveal(out, 'trim', S, arch(8.3, 3.2, 21.9, 22, 3.2, k), arch(8.3, 2.6, 21.9, 22, 2.6, k), 0.25, 0.25, LIGHT);
  // Red pyramids on the corners of the south block.
  for (const s of [-1, 1]) {
    hipRoof(out, 'roof', s * 11.2 - 5.4, -114, s * 11.2 + 5.4, -102.6, Y + (detail > 1 ? 0.6 : -0.25), Y + 2.8, RED, { over: 0, thick: detail > 1 ? 0.7 : 0 });
    if (detail > 1) for (const [a, b] of [[-5.4, -114], [5.4, -114], [5.4, -102.6], [-5.4, -102.6]]) finial(out, [s * 11.2 + a, b], Y + 0.4, 2.6, 0.5, detail);
  }
  both(out, (o) => flank(o, half, detail));
}

/** Windows and pilasters of the right half of the hall block. */
function flank(out, half, detail) {
  const F = half.slice(0, -1).map((p, i) => wallFace(p, half[i + 1]));
  const two = (G, a, b, n, w = 1.4) => {
    for (const i of range(n)) {
      const u = a + ((b - a) * (i + 0.5)) / n;
      for (const [y, h] of [[9.9, 2.4], [14, 3.2]]) win(out, G, u, y, w, h, minor(detail), { color: LIGHT, glass: PANE, frame: 0.22, bars: [1, 2] });
    }
    if (detail > 1) for (const i of range(n + 1)) pilaster(out, G, Math.min(b - 0.5, Math.max(a + 0.5, a + ((b - a) * i) / n)), 0.45, 9.3, Y1, 0.35, detail, { color: STONE, tip: LIGHT, cap: 0.9, base: 0.5 });
    if (detail > 1) for (const i of range(n)) {
      const u = a + ((b - a) * (i + 0.5)) / n;
      for (const s of [-0.5, 0.5]) flat(out, 'glass', G, u + s * 1.5 - 0.45, u + s * 1.5 + 0.45, 5, 7, 0.12, PANE);
    }
  };
  const Y1 = HALL - 2.3;
  two(F[0], 0, F[0].length, 3);
  two(F[4], 0, F[4].length - 12, 3);
  two(F[4], F[4].length - 12, F[4].length, 3, 1.1);
  two(F[5], 0, F[5].length, 3, 1.1);
  two(F[7], 0, F[7].length, 4);
  // The bay with the great lunette on the flank.
  const B = F[2],
    u = B.length / 2;
  serlian(out, B, u, 10.4, detail, { half: 4.1, w: 1.5, h: 3.4, lift: 1.4, lights: 4 });
  if (detail > 1) {
    for (const s of [-1, 1]) for (const e of [8, 5.7]) pilaster(out, B, u + s * e, 0.5, 9.3, Y1, 0.45, detail, { color: STONE, tip: LIGHT, cap: 0.9, base: 0.5 });
    for (const s of [-1, 0, 1]) win(out, B, u + s * 2.7, 2.2, 1.9, 5, minor(detail), { color: LIGHT, glass: PANE, frame: 0.3, bars: [1, 3], sill: false });
    for (const v of [1.2, B.length - 1.2]) {
      const p = B.P(v, 0, -0.8);
      finial(out, [p[0], p[2]], HALL + 0.5, 2.6, 0.6, detail);
    }
  }
  // South block: three round-headed windows in each corner, a loggia between them.
  const G = F[11];
  for (const s of [-1, 0, 1]) win(out, G, G.length / 2 + s * 3, 9.6, 1.7, 4.4, minor(detail), { head: 'round', color: LIGHT, glass: PANE, bars: [1, 3] });
  if (detail > 1) {
    relief(out, G, 2, G.length - 2, 16, 18, detail, { color: LIGHT, dark: SHADE, light: PALE, step: 1.6 });
    for (const v of [0.8, G.length - 0.8]) pilaster(out, G, v, 0.55, 9.3, Y1, 0.4, detail, { color: STONE, tip: LIGHT });
  }
  const M = wallFace([5.2, -113.8], [-5.2, -113.8]);
  for (const v of [1.4, 3.9]) win(out, M, v, 9.6, 1.6, 4.4, minor(detail), { head: 'round', color: LIGHT, glass: PANE, bars: [1, 3] });
  for (const E of [F[8], F[10]]) if (detail > 1) for (const i of range(3)) win(out, E, (E.length * (i + 0.5)) / 3, 10.4, 1.3, 3.4, minor(detail), { color: LIGHT, glass: PANE });
}

// ---------------------------------------------------------------------------------------- the link and the square

function link(out, detail) {
  // Between the dome and the hall, with the light wells left and right.
  block(out, 'stone', -17.6, -23.2, 17.6, -12.2, 10, 20, STONE, { topSlot: 'roof', topColor: TILE });
  if (detail > 1) block(out, 'zinc', -7, -20.5, 7, -14.5, 19.9, 20.7, ZINC2, { topSlot: 'glass', topColor: SKY });
  if (detail) for (const s of [-1, 1]) cap(out, 'paving', s > 0 ? rect(12.2, -12.2, 17.6, 12.4) : rect(-17.6, -12.2, -12.2, 12.4), 11.02, SHADE);
}

/** The square before the doors with the first flight of steps down to the promenade. */
function square(out, detail) {
  const x = 21.5;
  block(out, 'paving', -x, 28, x, 46, -3.6, 0.02, PAVE);
  const F = facade([0, 46], [1, 0]);
  if (detail > 1) stairs(out, 'paving', F, -x + 3, x - 3, -3.86, 0, 0, 5.4, detail > 2 ? 14 : 6, STEP);
  else face(out, 'paving', [[-x + 3, 0, 46], [x - 3, 0, 46], [x - 3, -4.34, 51.4], [-x + 3, -4.34, 51.4]], [0, 1, 0.5], STEP);
  if (detail > 1) for (const s of [-1, 1]) block(out, 'trim', s > 0 ? x - 3 : -x, 45.4, s > 0 ? x : -x + 3, 51.6, -4.65, 0.9, LIGHT, { bottom: true });
}

// ------------------------------------------------------------------------------------------------------ the levels

function build(out, detail) {
  both(out, (o) => wing(o, detail));
  middle(out, detail);
  dome(out, detail);
  link(out, detail);
  hall(out, detail);
  for (const s of [-1, 1]) {
    tower(out, s * 43.2, -16.7, 19.6, detail);
    tower(out, s * 43.8, -86, HALL - 0.4, detail);
  }
  square(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'stone', 'zinc', 'roof', 'trim', 'glass', 'door'] });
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
