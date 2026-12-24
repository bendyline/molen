/**
 * Il Redentore on the Giudecca, Venice (Andrea Palladio, 1577-92): a white temple front of interlocking
 * pediments on a high stair, a brick nave between sloping buttresses, and a leaden dome between two round
 * bell turrets, with the friars' choir behind.
 *
 * Frame (footprint.json): origin under the dome, +Z runs down the nave and out of the door to the canal.
 * Y = 0 is the pavement; the floor stands FLOOR above it. Plan: the mapped outline and Bertotti Scamozzi's
 * measured plan. Heights: his two sections and a square-on photograph across the canal. The church is drawn
 * as one half and its mirror image (`both`). Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** Brackets under a cornice, along one wall. */
function brackets(out, F, y, h, d0, d1, step, width, color, slot = 'trim') {
  const n = Math.max(1, Math.round(F.length / step));
  for (const k of range(n)) {
    const u = ((k + 0.5) * F.length) / n;
    stud(out, slot, F, u - width / 2, u + width / 2, y - h, y, d0, d1, color, { bottom: true, top: false });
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
/**
 * Stone courses as dark joints on a wall: long bed joints and staggered upright ones. `gaps` are openings
 * [u, half, low, spring] (round heads) the lines stop at.
 */
function courses(out, F, a, b, y, Y, detail, { slot = 'stone', color, h = 0.6, w = 1.9, t = 0.09, d = 0.03, gaps = [], seed = 0 } = {}) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((Y - y) / (detail > 2 ? h : h * 2.4)));
  const runs = (v) => {
    let free = [[a, b]];
    for (const [u, half, low, spring] of gaps) {
      if (v < low || v > spring + half) continue;
      const e = (v < spring ? half : Math.sqrt(half * half - (v - spring) * (v - spring))) + 0.02;
      free = free.flatMap(([p, q]) => [[p, Math.min(q, u - e)], [Math.max(p, u + e), q]]).filter(([p, q]) => q - p > 0.15);
    }
    return free;
  };
  for (const i of range(n)) {
    const v = y + ((Y - y) * i) / n,
      top = v + (Y - y) / n;
    if (i) for (const [p, q] of runs(v)) flat(out, slot, F, p, q, v - t / 2, v + t / 2, d, color);
    if (detail < 3) continue;
    const m = Math.floor((b - a) / w);
    for (const k of range(m)) {
      const u = a + ((k + 0.5 + (((i * 7 + k * 5 + seed) % 11) / 11 - 0.5) * 0.8) * (b - a)) / m;
      const clear = (at) => runs(at).some(([p, q]) => u > p + 0.1 && u < q - 0.1);
      if (clear(v + 0.02) && clear(top - 0.02)) flat(out, slot, F, u - t / 2, u + t / 2, v, top, d, color);
    }
  }
}
export const surfaces = {
  plaster: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.88 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.66, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const STONE = rgb('dedcd3'),
  PALE = rgb('e9e7df'),
  SHADE = rgb('c0bdb4'),
  JOINT = rgb('c9c6bc'),
  DARK = rgb('827f78'),
  BRICK = rgb('c49883'),
  BRICKD = rgb('b48a76'),
  LEAD = rgb('a3adb5'),
  LEADD = rgb('8b959e'),
  TURRET = rgb('c3b5a1'),
  GLASS = rgb('4b555c'),
  VOID = rgb('3f3a36'),
  DOOR = rgb('4f6860'),
  DOORD = rgb('3d524c'),
  WOOD = rgb('6f4f3c'),
  IRON = rgb('4b4a48');

const ZF = 43.3, // plane of the front
  FLOOR = 2.7,
  SMALL = 12.2, // capitals of the lesser order
  EAVE = 14.1, // cornice over the chapels
  GREAT = 16.1, // capitals of the great order
  BED = 18.8, // foot of the great pediment
  TOP = 23.7, // cornice of nave, choir and attic
  RIDGE = 27.7,
  DRUM = 29.7;

/** A sloping cornice in front of a wall from [u, y] to [u, y] (its top edge), `t` deep, dentils under it. */
function rake(out, F, p, q, t, d0, d1, detail, color, { end = true, dentil = 0.7 } = {}) {
  const [a, b] = p[0] < q[0] ? [p, q] : [q, p];
  const lo = ([u, y]) => [u, y - t];
  face(out, 'trim', [F.P(...lo(a), d1), F.P(...lo(b), d1), F.P(...b, d1), F.P(...a, d1)], out3(F), color);
  face(out, 'trim', [F.P(...a, d1), F.P(...b, d1), F.P(...b, d0), F.P(...a, d0)], UP, color);
  if (detail < 2) return;
  face(out, 'trim', [F.P(...lo(a), d1), F.P(...lo(b), d1), F.P(...lo(b), d0), F.P(...lo(a), d0)], DOWN, color);
  if (end)
    for (const [e, s] of [[a, -1], [b, 1]])
      face(out, 'trim', [F.P(...lo(e), d0), F.P(...lo(e), d1), F.P(...e, d1), F.P(...e, d0)], out3({ normal: F.along }, s), color);
  if (detail < 3) return;
  const n = Math.round((b[0] - a[0]) / dentil);
  for (const i of range(n)) {
    const u = a[0] + ((b[0] - a[0]) * (i + 0.5)) / n,
      y = a[1] + ((b[1] - a[1]) * (i + 0.5)) / n - t;
    stud(out, 'trim', F, u - 0.15, u + 0.15, y - 0.3, y + 0.08, d0, d0 + (d1 - d0) * 0.55, color, { bottom: true, top: false });
  }
}
/** A straight entablature on a wall: architrave, frieze and a projecting cornice with dentils. */
function band(out, F, a, b, y, Y, d, detail, { d0 = 0, over = 0.7, color = STONE, h = 0.75, ends = true } = {}) {
  if (detail < 2) return stud(out, 'trim', F, a - over * 0.7, b + over * 0.7, detail ? Y - h : y, Y, d0, d + over, color, { bottom: true, ends });
  stud(out, 'trim', F, a, b, y, Y - h, d0, d, color, { bottom: true, top: false, ends });
  if (detail > 2) stud(out, 'trim', F, a - 0.06, b + 0.06, y + (Y - y) * 0.3, y + (Y - y) * 0.36, d0, d + 0.09, PALE, { bottom: true, ends });
  if (detail > 2) {
    const G = { ...F, length: b - a, P: (u, v, w) => F.P(a + u, v, w) };
    brackets(out, G, Y - h, 0.3, d, d + over * 0.5, 0.7, 0.3, color);
    stud(out, 'trim', F, a - over * 0.55, b + over * 0.55, Y - h, Y - h * 0.4, d0, d + over * 0.7, color, { bottom: true, top: false, ends });
  }
  stud(out, 'trim', F, a - over, b + over, detail > 2 ? Y - h * 0.4 : Y - h, Y, d0, d + over, PALE, { bottom: true, ends });
}

/** Half-round thermal window with its two mullions. */
function thermal(out, F, u, half, low, detail) {
  const n = pick(detail, 4, 4, 8, 14);
  const line = (r, y) => roundArch(r, n).map(([a, b]) => [u + a, y + b]);
  if (detail < 2) return pane(out, 'glass', F, line(half, low), 0.12, GLASS);
  const outer = line(half + 0.4, low);
  pane(out, 'glass', F, line(half, low), 0.05, GLASS);
  reveal(out, 'trim', F, outer, line(half, low), 0.18, 0.18, PALE);
  if (detail > 2) reveal(out, 'trim', F, outer, outer, 0, 0.18, STONE);
  stud(out, 'trim', F, u - half - 0.5, u + half + 0.5, low - 0.35, low, 0, 0.3, STONE, { bottom: true });
  for (const s of [-1, 1]) stud(out, 'trim', F, u + s * half * 0.36 - 0.17, u + s * half * 0.36 + 0.17, low, low + half * 0.92, 0, 0.16, PALE, { top: false });
}
const facadeF = facade([0, ZF], [1, 0]);

/** The front on its axis: the great pediment over two half columns, the attic, and the door in its own little temple. */
function centre(out, detail) {
  const F = facadeF,
    n = pick(detail, 1, 2, 4, 8);
  const hole = arch(0, 2.15, FLOOR, 9.4, 2.15, n);
  if (detail < 2) {
    flat(out, 'stone', F, -9.8, 9.8, -1.2, TOP - 0.5, 0, STONE);
    pane(out, 'glass', F, hole, 0.14, DOORD);
  } else {
    pierced(out, 'stone', F, -9.8, 9.8, FLOOR - 0.3, BED, hole, 0, STONE);
    flat(out, 'stone', F, -9.8, 9.8, BED, TOP - 0.5, 0, STONE);
    reveal(out, 'trim', F, hole, hole, 0, -0.9, SHADE);
    pane(out, 'lead', F, hole, -0.9, DOOR);
    face(out, 'trim', [F.P(-2.15, FLOOR, 0), F.P(2.15, FLOOR, 0), F.P(2.15, FLOOR, -0.9), F.P(-2.15, FLOOR, -0.9)], UP, SHADE);
    const frame = arch(0, 2.5, FLOOR, 9.4, 2.5, n);
    reveal(out, 'trim', F, frame, hole, 0.2, 0.2, PALE);
    if (detail > 2) reveal(out, 'trim', F, frame, frame, 0, 0.2, STONE);
    stud(out, 'trim', F, -0.3, 0.3, 11.3, 12.15, 0, 0.4, PALE, { bottom: true });
    courses(out, F, -9.8, 9.8, FLOOR, GREAT, detail, { color: JOINT, h: 1.05, w: 2.6, t: 0.05, gaps: [[0, 2.5, FLOOR, 9.4], [-6.9, 1.6, 4.9, 8.6], [6.9, 1.6, 4.9, 8.6]] });
    if (detail > 2) door(out, F);
  }
  if (detail > 1) stud(out, 'trim', F, -9.8, 9.8, FLOOR, FLOOR + 0.35, 0, 0.12, STONE);
  // The lesser order round the door, and its pediment.
  if (detail) both(out, (o) => {
    column(o, [3, ZF + 0.35], 0.45, FLOOR, SMALL, detail, { color: STONE, tip: PALE, cap: 1.05, sides: pick(detail, 4, 4, 8, 14) });
    if (detail > 1) stud(o, 'trim', F, 2.55, 3.45, SMALL - 0.05, SMALL, 0, 0.8, STONE);
  });
  band(out, F, -3.55, 3.55, SMALL, EAVE - 0.1, 0.8, detail, { over: 0.45, h: 0.6 });
  if (detail) gable(out, F, 4, EAVE - 0.1, 1.95, 0.8, 1.25, detail, 0.35);
  // The great order.
  both(out, (o) => {
    column(o, [4.75, ZF + 0.3], 0.68, FLOOR, GREAT, detail, { color: STONE, tip: PALE, cap: 1.75, sides: pick(detail, 4, 5, 10, 18) });
    pilaster(o, F, 9.1, 0.68, FLOOR, GREAT, 0.55, detail, { color: STONE, tip: PALE, leaf: SHADE, cap: 1.75, base: 0.7 });
    niche(o, F, 6.95, detail);
  });
  band(out, F, -9.85, 9.85, GREAT, BED, 1, detail, { over: 0.85, h: 0.95 });
  gable(out, F, 10.7, BED, TOP - BED + 0.1, 1, 1.85, detail, 0.75);
  // The attic behind the pediment, its cornice and the statues.
  sweep(out, 'trim', [[-9.8, ZF - 1.5], [-9.8, ZF], [9.8, ZF], [9.8, ZF - 1.5]], detail > 1 ? [[0, 22.6], [0.15, 22.7], [0.4, 23.1], [0.8, 23.3], [0.85, TOP], [-1.2, TOP + 0.05]] : [[0, 22.7], [0.8, TOP], [-1.2, TOP + 0.05]], STONE, { closed: false });
  if (detail > 2) for (const s of [-1, 1]) brackets(out, { ...F, length: 9, P: (u, v, d) => F.P(s > 0 ? 0.8 + u : -9.8 + u, v, d) }, 23.1, 0.3, 0.1, 0.42, 0.7, 0.3, STONE);
  statue(out, 0, TOP - 0.2, ZF + 0.5, 1.1, 3.5, detail);
  if (detail > 0) {
    beam(out, 'lead', [0.55, TOP + 1.3, ZF + 0.6], [0.95, TOP + 5.4, ZF + 0.6], 0.16, 0.16, IRON);
    beam(out, 'lead', [0.1, TOP + 4.5, ZF + 0.6], [1.7, TOP + 4.35, ZF + 0.6], 0.16, 0.16, IRON);
  }
  if (detail) both(out, (o) => {
    statue(o, 9.4, TOP, ZF - 0.1, 0.85, 2.8, detail);
    if (detail > 1) for (const s of [-1, 1]) face(o, 'trim', [[9.4 + s * 0.15, TOP + 1.5, ZF - 0.35], [9.4 + s * 0.8, TOP + 2.2, ZF - 0.5], [9.4 + s * 0.75, TOP + 3.6, ZF - 0.5], [9.4 + s * 0.3, TOP + 3.3, ZF - 0.4]], [0, 0, 1], PALE);
  });
}
/** A pediment in front of a wall: tympanum, raking cornices, and its little roof back to the wall. */
function gable(out, F, half, y, rise, d, D, detail, t) {
  face(out, 'stone', [F.P(-half, y, d), F.P(half, y, d), F.P(0, y + rise, d)], out3(F), detail < 2 ? SHADE : STONE);
  for (const s of [-1, 1]) {
    rake(out, F, [s * half, y + t * 0.5], [0, y + rise], t, d, D, detail, detail > 1 ? PALE : STONE, { end: false });
    face(out, 'lead', [F.P(s * half, y + t * 0.5, d), F.P(0, y + rise, d), F.P(0, y + rise, 0), F.P(s * half, y + t * 0.5, 0)], UP, LEADD);
    face(out, 'trim', [F.P(s * half, y, 0), F.P(s * half, y, D), F.P(s * half, y + t * 0.5, D), F.P(s * half, y + t * 0.5, 0)], out3({ normal: F.along }, s), STONE);
  }
}
function statue(out, x, y, z, foot, h, detail) {
  block(out, 'trim', x - 0.6, z - 0.6, x + 0.6, z + 0.6, y - 0.1, y + foot, PALE);
  if (detail > 2) block(out, 'trim', x - 0.75, z - 0.75, x + 0.75, z + 0.75, y + foot - 0.2, y + foot, PALE, { bottom: true });
  figure(out, [x, y + foot, z], h, detail, { color: PALE });
}
/** A saint in an arched niche between the great columns, under a curved hood on two colonnettes. */
function niche(out, F, u, detail) {
  if (!detail) return;
  const [half, low, spring] = [0.78, 5.5, 7.9];
  if (detail < 2) return flat(out, 'stone', F, u - half, u + half, low, spring + half, 0.12, DARK);
  const n = detail > 2 ? 5 : 3;
  const a = arch(u, half, low, spring, half, n);
  pane(out, 'stone', F, a, 0.05, DARK);
  reveal(out, 'trim', F, arch(u, half + 0.22, low, spring, half + 0.22, n), a, 0.3, 0.3, STONE);
  if (detail > 2) reveal(out, 'trim', F, arch(u, half + 0.22, low, spring, half + 0.22, n), arch(u, half + 0.22, low, spring, half + 0.22, n), 0, 0.3, STONE);
  stud(out, 'trim', F, u - 1.5, u + 1.5, low - 0.45, low, 0, 0.42, STONE, { bottom: true });
  for (const s of [-1, 1]) pilaster(out, F, u + s * 1.22, 0.17, low, 8.9, 0.34, detail, { color: STONE, tip: PALE, leaf: SHADE, cap: 0.4, base: 0.2 });
  stud(out, 'trim', F, u - 1.45, u + 1.45, 8.9, 9.4, 0, 0.45, STONE, { bottom: true, top: false });
  stud(out, 'trim', F, u - 1.65, u + 1.65, 9.4, 9.6, 0, 0.62, PALE, { bottom: true });
  const hood = bowed(1.65, 0.6, detail > 2 ? 8 : 4).map(([v, y]) => [u + v, 9.6 + y]);
  pane(out, 'trim', F, hood, 0.55, PALE);
  reveal(out, 'trim', F, hood, hood, 0, 0.55, PALE);
  const p = F.P(u, 0, 0.18);
  figure(out, [p[0], low, p[2]], 2.5, detail, { color: PALE });
}
/** Bronze leaves: a studded frame, three pairs of panels, the lunette's rays and the glazed inner door. */
function door(out, F) {
  const d = -0.78;
  flat(out, 'lead', F, -2.15, 2.15, 9.1, 9.5, d, DOORD);
  for (const i of range(7)) {
    const t = ((i + 0.5) * Math.PI) / 7,
      at = (r, e) => [Math.cos(t + e) * r, 9.5 + Math.sin(t + e) * r];
    face(out, 'lead', [[0.7, -0.1], [1.8, -0.1], [1.8, 0.1], [0.7, 0.1]].map(([r, e]) => F.P(...at(r, e), d)), out3(F), DOORD);
  }
  flat(out, 'lead', F, -0.08, 0.08, FLOOR, 9.1, d + 0.03, DOORD);
  for (const s of [-1, 1])
    for (const [y, Y] of [[5.9, 6.5], [6.7, 8.8]]) {
      const [a, b] = s > 0 ? [0.35, 1.85] : [-1.85, -0.35];
      flat(out, 'lead', F, a, b, y, Y, d, DOORD);
      flat(out, 'lead', F, a + 0.18, b - 0.18, y + 0.18, Y - 0.18, d + 0.06, DOOR);
    }
  flat(out, 'glass', F, -1.1, 1.1, FLOOR, 5.7, d + 0.08, WOOD);
  for (const s of [-1, 1]) flat(out, 'glass', F, s > 0 ? 0.15 : -0.95, s > 0 ? 0.95 : -0.15, FLOOR + 0.5, 5.4, d + 0.13, GLASS);
}

/** One outer bay of the front: the lesser order, its half pediment, and the second half pediment above. */
function wing(out, detail) {
  const F = facade([0, ZF - 0.3], [1, 0]),
    G = facade([0, ZF - 0.9], [1, 0]);
  flat(out, 'stone', F, 9.8, 14.5, -1.2, EAVE - 0.3, 0, STONE);
  if (detail > 1) {
    courses(out, F, 9.9, 14.5, FLOOR, SMALL, detail, { color: JOINT, h: 1.05, w: 2.4, t: 0.05, seed: 3 });
    courses(out, F, 10.2, 14.5, 0, FLOOR - 0.3, detail, { color: SHADE, h: 0.55, w: 1.3, t: 0.07, seed: 5 });
    stud(out, 'trim', F, 9.8, 14.62, FLOOR - 0.3, FLOOR, 0, 0.14, STONE, { bottom: true });
  }
  const o = { color: STONE, tip: PALE, leaf: SHADE, cap: 1.05, base: 0.5 };
  pilaster(out, F, 13.75, 0.6, FLOOR, SMALL, 0.28, detail, o);
  if (detail > 1) pilaster(out, F, 10.35, 0.4, FLOOR, SMALL, 0.2, detail, o);
  // The return of the stone along the side, one pilaster wide.
  const S = facade([14.5, ZF - 0.3], [0, -1]);
  flat(out, 'stone', S, 0, 2.1, -1.2, EAVE - 0.4, 0.06, STONE);
  pilaster(out, S, 0.75, 0.6, FLOOR, SMALL, 0.28, detail, o);
  band(out, F, 9.8, 14.55, SMALL, EAVE, 0.35, detail, { over: 0.6, h: 0.65 });
  face(out, 'stone', [F.P(9.8, EAVE, 0.3), F.P(15.1, EAVE, 0.3), F.P(9.8, EAVE + 2.1, 0.3)], out3(F), detail > 1 ? STONE : SHADE);
  rake(out, F, [9.8, EAVE + 2.4], [15.25, EAVE + 0.25], 0.42, 0.3, 0.95, detail, detail > 1 ? PALE : STONE);
  face(out, 'lead', [F.P(9.8, EAVE + 2.38, 0.3), F.P(15.25, EAVE + 0.23, 0.3), F.P(15.25, EAVE + 0.23, -0.6), F.P(9.8, EAVE + 2.38, -0.6)], UP, LEADD);
  wallRun(out, 'stone', [[9.8, ZF], [9.8, ZF - 0.32]], -1.2, TOP - 0.5, STONE);
  // The upper wall, a buttress faced in stone.
  buttress(out, ZF - 3.4, ZF - 0.9, detail, STONE, STONE);
  if (detail) {
    pilaster(out, G, 13.85, 0.5, EAVE + 0.4, 19.2, 0.18, Math.min(detail, 2), { color: STONE, tip: PALE, cap: 0.3 });
    rake(out, G, [9.8, 22.1], [14.95, 20.05], 0.55, 0, 0.6, detail, detail > 1 ? PALE : STONE, { dentil: 0.8 });
    statue(out, 13.95, EAVE + 0.4, ZF - 0.05, 0.95, 2.6, detail);
  }
}
/** A buttress over the chapels' roof, its back sloping from the nave wall down to the outer wall. */
function buttress(out, z0, z1, detail, color, capColor) {
  const [x0, x1, y, lo, hi] = [9.8, 14.4, EAVE - 0.4, 19.6, 21.7],
    slot = color === STONE ? 'stone' : 'plaster';
  for (const [z, s] of [[z0, -1], [z1, 1]]) face(out, slot, [[x0, y, z], [x1, y, z], [x1, lo, z], [x0, hi, z]], [0, 0, s], color);
  face(out, slot, [[x1, y, z0], [x1, y, z1], [x1, lo, z1], [x1, lo, z0]], [1, 0, 0], color);
  const e = detail > 1 ? 0.22 : 0,
    X = x1 + e * 1.6,
    drop = (e * 1.6 * (hi - lo)) / (x1 - x0),
    t = detail > 1 ? 0.3 : 0.05;
  const top = [[x0, hi + t], [X, lo - drop + t]];
  const at = ([x, Y], z, low = 0) => [x, Y - low, z];
  face(out, 'trim', [at(top[0], z0 - e), at(top[1], z0 - e), at(top[1], z1 + e), at(top[0], z1 + e)], UP, capColor);
  if (detail < 2) return;
  face(out, 'trim', [at(top[0], z0 - e, t), at(top[1], z0 - e, t), at(top[1], z1 + e, t), at(top[0], z1 + e, t)], DOWN, capColor);
  for (const [z, s] of [[z0 - e, -1], [z1 + e, 1]]) face(out, 'trim', [at(top[0], z, t), at(top[1], z, t), at(top[1], z), at(top[0], z)], [0, 0, s], capColor);
  face(out, 'trim', [at(top[1], z0 - e, t), at(top[1], z1 + e, t), at(top[1], z1 + e), at(top[1], z0 - e)], [1, 0, 0], capColor);
}

const eaves = (y, over = 0.65) => [[0, y - 0.95], [0.12, y - 0.85], [0.12, y - 0.5], [over * 0.7, y - 0.32], [over, y - 0.22], [over, y], [-0.6, y + 0.02]];
const plain = (y, over = 0.65) => [[0, y - 0.7], [over, y - 0.3], [over, y], [-0.6, y + 0.02]];
const far = (y, over = 0.65) => [[0, y - 0.7], [over, y], [-0.6, y + 0.02]];
const eave = (detail, y, over) => pick(detail, far, far, plain, eaves)(y, over);
const BAYS = [34.6, 24.05, 14];

/** One side of the nave: the chapels' wall and roof, the lights above them, the buttresses between. */
function side(out, detail) {
  const [x, X, z0, z1] = [9.8, 14.5, 6.4, ZF - 0.3];
  const S = facade([X, z1], [0, -1]), // u grows away from the canal
    U = facade([x, z1], [0, -1]),
    L = z1 - z0;
  flat(out, 'plaster', S, 0, L, -1.2, EAVE - 0.6, 0, BRICK);
  wallRun(out, 'plaster', [[X, z0], [x, z0]], -1.2, EAVE, BRICK);
  face(out, 'plaster', [[X, EAVE, z0], [x, EAVE, z0], [x, EAVE + 1.6, z0]], [0, 0, -1], BRICK);
  if (detail > 1) {
    stud(out, 'trim', S, 2.1, L, FLOOR - 0.3, FLOOR, 0, 0.14, STONE, { bottom: true });
    flat(out, 'plaster', S, 2.1, L, -1.2, FLOOR - 0.3, 0.06, BRICKD);
  }
  sweep(out, 'trim', [[X, z1], [X, z0], [x, z0]], eave(detail, EAVE), STONE, { closed: false });
  if (detail > 2) brackets(out, { ...S, length: L - 1 }, EAVE - 0.4, 0.28, 0.1, 0.42, 0.85, 0.32, STONE);
  face(out, 'lead', [[X + 0.65, EAVE + 0.02, z0 - 0.3], [X + 0.65, EAVE + 0.02, z1], [x, EAVE + 1.7, z1], [x, EAVE + 1.7, z0 - 0.3]], UP, LEAD);
  flat(out, 'plaster', U, 0, L + 0.1, EAVE + 1, TOP - 0.5, 0, BRICK);
  sweep(out, 'trim', [[x, z1 - 1.1], [x, z0]], eave(detail, TOP), STONE, { closed: false });
  if (detail > 2) brackets(out, { ...U, length: L - 1.2, P: (u, v, d) => U.P(u + 1.2, v, d) }, TOP - 0.4, 0.28, 0.1, 0.42, 0.85, 0.32, STONE);
  for (const z of BAYS) {
    thermal(out, S, z1 - z, 2.3, 10, detail);
    thermal(out, U, z1 - z, 2.6, 17.6, detail);
    if (detail > 1) for (const s of [-1, 1]) stud(out, 'plaster', S, z1 - z + s * 3.9 - 0.55, z1 - z + s * 3.9 + 0.55, FLOOR, EAVE - 0.9, 0, 0.22, BRICKD, { top: false });
  }
  for (const z of [29.3, 19.05, 9]) buttress(out, z - 1.45, z + 1.45, detail, BRICK, LEAD);
}

/** Under the dome: the crossing, the side apses, the round turrets and the low rooms beside the choir. */
function east(out, detail) {
  const n = pick(detail, 8, 14, 24, 48),
    A = [8.2, -0.2],
    r = 6.9;
  wallRun(out, 'plaster', [[10.3, 6.4], [10.3, -9], [5.5, -9]], -1.2, TOP - 0.5, BRICK);
  wallRun(out, 'plaster', [[9.8, 6.4], [10.3, 6.4]], EAVE, TOP - 0.5, BRICK);
  sweep(out, 'trim', [[9, 6.4], [10.3, 6.4], [10.3, -9], [5.5, -9]], eave(detail, TOP), STONE, { closed: false });
  lathe(out, 'plaster', A, [[-1.2, r, r], [TOP - 0.6, r, r]], n, BRICK, { capTop: false });
  lathe(out, 'trim', A, eave(detail, TOP).slice(0, detail ? 9 : 2).map(([d, y]) => [y, r + d, r + d]), n, STONE, { capTop: false });
  lathe(out, 'lead', A, [[TOP, r + 0.65, r + 0.65], [TOP + 3.6, 0, 0]], n, LEAD, { capTop: false });
  if (detail > 2) for (const i of range(24)) {
    const F = tangent(A, r, 5 + i * 7.4);
    stud(out, 'trim', F, -0.17, 0.17, TOP - 0.68, TOP - 0.4, 0.1, 0.42, STONE, { bottom: true, top: false });
  }
  if (detail) for (const t of [40, 90, 140]) win(out, tangent(A, r, t), 0, 8.6, 1.5, 2.4, detail, { color: STONE, glass: GLASS, frame: 0.3, bar: IRON });
  turret(placed(out, { x: 9.9, z: -7.6 }), detail);
  // The sacristy beside the choir: the chapels' height, a lean-to roof.
  const ring = rect(5.5, -17.9, 14.2, -9);
  sweep(out, 'plaster', ring, [[0, -1.2], [0, detail ? EAVE - 0.5 : EAVE]], BRICK);
  if (detail) sweep(out, 'trim', ring, eave(Math.min(detail, 2), EAVE), STONE);
  const [a, b, e] = [detail ? 14.85 : 14.2, EAVE + 0.02, detail ? 0.5 : 0];
  face(out, 'lead', [[a, b, -17.9 - e], [a, b, -9 + e], [5.8, b + 1.8, -9 + e], [5.8, b + 1.8, -17.9 - e]], UP, LEAD);
  for (const [z, s] of [[-17.9 - e, -1], [-9 + e, 1]]) face(out, 'plaster', [[a, b, z], [5.8, b, z], [5.8, b + 1.8, z]], [0, 0, s], BRICK);
  const S = facade([14.2, -9], [0, -1]);
  if (detail) for (const u of [2.4, 6.4]) for (const y of [4, 9]) win(out, S, u, y, 1.1, 2, detail, { color: STONE, glass: GLASS, frame: 0.22, bar: IRON });
  // The choir's side.
  const C = facade([6, -9], [0, -1]);
  if (detail) for (const u of [4.5, 12.6]) win(out, C, u, 17.4, 1.2, 2.6, detail, { color: STONE, glass: GLASS, frame: 0.24, bar: IRON });
  if (detail) win(out, C, 12.6, 7, 1.2, 2.8, detail, { head: 'round', color: STONE, glass: GLASS, frame: 0.24, bar: IRON });
}
/** A round bell turret: a brick shaft, six arches between two cornices, and a leaden spike. */
function turret(out, detail) {
  const n = pick(detail, 5, 8, 18, 36),
    o = { capTop: false },
    [r, y0, y1] = [1.72, 29.5, 33];
  lathe(out, 'plaster', [0, 0], [[detail ? -1.2 : 14, r, r], [detail ? 28.5 : y0, r, r]], n, BRICK, { capTop: !detail });
  const ledge = (y, a, over) => (detail > 1 ? [[y - 0.9, a, a], [y - 0.7, a + 0.1, a + 0.1], [y - 0.3, a + over * 0.7, a + over * 0.7], [y - 0.2, a + over, a + over], [y, a + over, a + over], [y + 0.02, 0.6, 0.6]] : [[y - 0.8, a, a], [y, a + over, a + over], [y + 0.02, 0.6, 0.6]].slice(0, detail ? 3 : 2));
  if (detail) lathe(out, 'trim', [0, 0], ledge(y0, r, 0.45), n, STONE, o);
  const b = 1.6;
  if (detail < 2) {
    lathe(out, 'trim', [0, 0], [[y0, b, b], [y1, b, b]], n, TURRET, o);
    if (detail) for (const t of [0, 60, 120, 180, 240, 300]) flat(out, 'glass', tangent([0, 0], b * 0.96, t), -0.4, 0.4, 30.2, 32.2, 0.16, VOID);
  } else {
    lathe(out, 'glass', [0, 0], [[y0, 0.95, 0.95], [y1 - 0.2, 0.95, 0.95]], 12, VOID, o);
    const m = detail > 2 ? 4 : 2,
      half = b * Math.tan(Math.PI / 6);
    for (const i of range(6)) {
      const F = tangent([0, 0], b, i * 60);
      const h = arch(0, 0.45, 30.1, 31.7, 0.45, m);
      pierced(out, 'trim', F, -half, half, y0, y1, h, 0, TURRET);
      reveal(out, 'trim', F, h, h, 0, -0.75, SHADE);
      flat(out, 'trim', F, -0.45, 0.45, 30.1, 30.13, -0.4, SHADE);
      face(out, 'trim', [F.P(-0.45, 30.1, 0), F.P(0.45, 30.1, 0), F.P(0.45, 30.1, -0.75), F.P(-0.45, 30.1, -0.75)], UP, SHADE);
      if (detail > 2) {
        const w = arch(0, 0.62, 31.6, 31.7, 0.62, m);
        reveal(out, 'trim', F, w, arch(0, 0.45, 31.6, 31.7, 0.45, m), 0.08, 0.08, STONE);
        stud(out, 'trim', F, half - 0.22, half + 0.05, y0, y1 - 0.7, -0.1, 0.1, STONE, { top: false });
      }
    }
  }
  lathe(out, 'trim', [0, 0], ledge(33.8, b, 0.45), n, STONE, o);
  lathe(out, 'lead', [0, 0], detail ? [[33.8, 1.75, 1.75], [34.3, 1.6, 1.6], [40.4, 0.16, 0.16]] : [[33.8, 2.05, 2.05], [40.8, 0, 0]], pick(detail, 5, 8, 12, 16), LEADD, o);
  if (detail > 2) for (const i of range(16)) {
    const t = ((i + 0.5) * Math.PI) / 8 + Math.PI / 16;
    beam(out, 'lead', [Math.sin(t) * 1.6, 34.3, Math.cos(t) * 1.6], [Math.sin(t) * 0.16, 40.4, Math.cos(t) * 0.16], 0.1, 0.1, LEAD);
  }
  if (detail) lathe(out, 'lead', [0, 0], [[40.3, 0.14, 0.14], [40.7, 0.36, 0.36], [41.1, 0.1, 0.1]], detail > 1 ? 8 : 4, LEADD);
  if (detail) cross(out, 41, 43.1, detail);
  if (detail > 1) for (const [t, y] of [[200, 8], [200, 15], [170, 24.6], [20, 25.2]]) win(out, tangent([0, 0], r, t), 0, y, 0.5, 1.1, detail, { color: STONE, glass: GLASS, frame: 0.14, bars: [0, 0], sill: false });
}
function cross(out, y, Y, detail) {
  const w = detail > 1 ? 0.12 : 0.24,
    h = Y - y;
  beam(out, 'lead', [0, y - 0.1, 0], [0, Y, 0], w, w, IRON);
  if (detail) beam(out, 'lead', [-h * 0.28, y + h * 0.66, 0], [h * 0.28, y + h * 0.66, 0], w, w, IRON);
}

/** The friars' choir behind the altar, with its bowed end. */
function choir(out, detail) {
  const R = 7.83,
    m = pick(detail, 2, 4, 8, 14),
    e = Math.asin(6 / R);
  const bow = range(m + 1).map((i) => {
    const t = e - (2 * e * i) / m;
    return [R * Math.sin(t), -28.4 + R - R * Math.cos(t)];
  });
  const ring = [[-6, -8.5], [6, -8.5], ...bow];
  sweep(out, 'plaster', ring, [[0, -1.2], [0, TOP - 0.5]], BRICK);
  sweep(out, 'trim', ring, eave(detail, TOP), STONE);
  const eaveRing = offset(ring, 0.65),
    back = eaveRing.slice(2),
    top = [0, 26.9, -22];
  const at = ([x, z]) => [x, TOP, z];
  const [l, r] = [eaveRing[0], eaveRing[1]];
  face(out, 'lead', [at(r), at(back[0]), top, [0, 26.9, -6]], [1, 1, 0], LEAD);
  face(out, 'lead', [at(l), at(back.at(-1)), top, [0, 26.9, -6]], [-1, 1, 0], LEAD);
  for (const i of range(m)) face(out, 'lead', [at(back[i]), at(back[i + 1]), top], [0, 1, -1], LEAD);
  const F = facade([0, -28.4], [-1, 0]);
  if (detail) for (const y of [7, 17]) win(out, F, 0, y, 1.2, 2.8, detail, { head: 'round', color: STONE, glass: GLASS, frame: 0.24, bar: IRON, d: 0 });
}

/** The nave's leaden roof: hipped behind the front, run on under the drum. */
function roof(out, detail) {
  const [e, z1, z0, h] = [10.45, ZF - 0.9, -9.4, 31.8];
  for (const s of [-1, 1]) {
    face(out, 'lead', [[s * e, TOP, z1], [s * e, TOP, z0], [0, RIDGE, z0], [0, RIDGE, h]], [s, 2, 0], LEAD);
    face(out, 'trim', [[s * e, TOP, z0], [0, TOP, z0], [0, RIDGE, z0]], [0, 0, -1], SHADE);
    // The crossing's eaves stand a little further out.
    face(out, 'lead', [[s * 10.95, TOP, 7.05], [s * 10.95, TOP, -9.65], [s * 9.4, TOP + 0.4, -9.65], [s * 9.4, TOP + 0.4, 7.05]], [s, 2, 0], LEAD);
  }
  face(out, 'lead', [[-e, TOP, z1], [e, TOP, z1], [0, RIDGE, h]], [0, 1, 1], LEAD);
  if (detail > 2) {
    for (const s of [-1, 1]) {
      for (const i of range(26)) {
        const z = 34 - i * 1.05;
        if (Math.abs(z) < 7) continue;
        beam(out, 'lead', [s * e, TOP + 0.02, z], [s * 0.1, RIDGE, Math.min(z, h)], 0.08, 0.1, LEADD);
      }
      beam(out, 'lead', [s * e, TOP + 0.02, z1], [0, RIDGE, h], 0.16, 0.14, LEADD);
    }
    beam(out, 'lead', [0, RIDGE, h], [0, RIDGE, 8], 0.2, 0.16, LEADD);
  }
}

const DOME = (t) => [DRUM + 0.4 + 9.05 * Math.sin(t), 8.25 * Math.pow(Math.cos(t), 0.92)];
/** The drum with its four windows on the diagonals, the ribbed dome, the lantern with its scrolls, the Redeemer. */
function dome(out, detail) {
  const n = pick(detail, 10, 20, 40, 72),
    o = { capTop: false },
    r = 8.15;
  lathe(out, 'plaster', [0, 0], [[TOP - 0.5, r, r], [DRUM - 0.9, r, r]], n, BRICK, o);
  lathe(out, 'trim', [0, 0], (detail > 1 ? [[0, -1.1], [0.15, -1], [0.15, -0.6], [0.6, -0.4], [0.75, -0.3], [0.75, 0], [0.2, 0.25], [0.1, 0.5]] : [[0, -0.9], [0.75, 0], [0.1, 0.5]]).map(([d, y]) => [DRUM + y, r + d, r + d]), n, STONE, o);
  if (detail > 2) for (const i of range(60)) stud(out, 'trim', tangent([0, 0], r, i * 6), -0.17, 0.17, DRUM - 0.78, DRUM - 0.5, 0.1, 0.45, STONE, { bottom: true, top: false });
  for (const t of [45, 135, 225, 315]) win(out, tangent([0, 0], r * (detail < 2 ? 0.985 : 0.998), t), 0, 25.5, 1.25, 2.7, detail, { color: PALE, glass: GLASS, frame: 0.36, bar: IRON, bars: [1, 3] });
  const m = pick(detail, 3, 5, 8, 14),
    end = 1.25;
  lathe(out, 'lead', [0, 0], range(m + 1).map((i) => { const [y, q] = DOME((end * i) / m); return [y, q, q]; }), n, LEAD, o);
  if (detail > 1) {
    const k = detail > 2 ? 36 : 18,
      steps = detail > 2 ? 9 : 5;
    for (const i of range(k)) {
      const t = (i * 2 * Math.PI) / k,
        dir = ([y, q], e, l) => [Math.sin(t) * (q + l) + Math.cos(t) * e, y + l * 0.3, Math.cos(t) * (q + l) - Math.sin(t) * e];
      for (const j of range(steps)) {
        const [p, q] = [DOME((end * j) / steps), DOME((end * (j + 1)) / steps)],
          [a, b] = [0.09 * (1 - j / steps / 2), 0.09 * (1 - (j + 1) / steps / 2)];
        quad4(out, 'lead', dir(p, -a, 0.1), dir(p, a, 0.1), dir(q, b, 0.1), dir(q, -b, 0.1), LEADD);
        if (detail < 3) continue;
        quad4(out, 'lead', dir(p, -a, -0.06), dir(p, -a, 0.1), dir(q, -b, 0.1), dir(q, -b, -0.06), LEADD);
        quad4(out, 'lead', dir(p, a, 0.1), dir(p, a, -0.06), dir(q, b, -0.06), dir(q, b, 0.1), LEADD);
      }
    }
  }
  // The lantern.
  const y = 38.6,
    s = pick(detail, 5, 8, 16, 24);
  lathe(out, 'lead', [0, 0], [[y - 0.2, 2.9, 2.9], [y + 0.25, 2.8, 2.8], [y + 0.45, 2.4, 2.4], [y + 0.5, 1.2, 1.2]], s, LEADD, o);
  lathe(out, 'trim', [0, 0], [[y + 0.4, 1.25, 1.25], [42.3, 1.25, 1.25]], detail > 1 ? 16 : 8, SHADE, { ...o, rotation: Math.PI / 16 });
  lathe(out, 'trim', [0, 0], detail > 1 ? [[42.1, 1.25, 1.25], [42.3, 1.6, 1.6], [42.7, 1.75, 1.75], [42.95, 1.75, 1.75], [43, 1.3, 1.3]] : [[42.1, 1.25, 1.25], [42.95, 1.75, 1.75], [43, 1.3, 1.3]], s, STONE, o);
  for (const k of range(8)) {
    const F = tangent([0, 0], 1.25, k * 45);
    if (detail) flat(out, 'glass', F, -0.28, 0.28, y + 0.9, 41.9, detail > 1 ? 0.05 : 0.12, VOID);
    if (detail < 2) continue;
    const G = tangent([0, 0], 1.25, k * 45 + 22.5);
    const P = [[1.35, y + 0.4], [1.3, y + 0.9], [0.75, y + 1.6], [0.5, y + 2.5], [0.42, y + 3.5]];
    for (const i of range(P.length - 1)) {
      const [[d, a], [D, b]] = [P[i], P[i + 1]];
      quad4(out, 'trim', G.P(-0.16, a, d), G.P(0.16, a, d), G.P(0.16, b, D), G.P(-0.16, b, D), STONE);
      quad4(out, 'trim', G.P(-0.16, a, -0.1), G.P(-0.16, a, d), G.P(-0.16, b, D), G.P(-0.16, b, -0.1), SHADE);
      quad4(out, 'trim', G.P(0.16, a, d), G.P(0.16, a, -0.1), G.P(0.16, b, -0.1), G.P(0.16, b, D), SHADE);
    }
  }
  const c = range(5).map((i) => { const t = (i * Math.PI) / 8.6; return [42.95 + 1.6 * Math.sin(t), 1.5 * Math.cos(t), 1.5 * Math.cos(t)]; });
  lathe(out, 'lead', [0, 0], detail > 1 ? c : [c[0], c[2], c[4]], s, LEAD, { capTop: true });
  lathe(out, 'lead', [0, 0], [[44.5, 0.3, 0.3], [44.9, 0.45, 0.45], [45.2, 0.35, 0.35]], detail > 1 ? 8 : 4, LEADD);
  figure(out, [0, 45.2, 0], 3.2, detail, { color: SHADE });
  if (detail > 1) {
    beam(out, 'lead', [0, 47.2, 0.1], [-0.75, 48.3, 0.2], 0.2, 0.2, SHADE);
    beam(out, 'lead', [0.45, 45.2, 0.1], [0.5, 49.9, 0.1], 0.09, 0.09, IRON);
    face(out, 'lead', [[0.5, 48.7, 0.1], [1.3, 48.6, 0.1], [1.3, 49.2, 0.1], [0.5, 49.3, 0.1]], [0, 0, 1], IRON);
  }
}

/** The landing before the door and the broad flight down to the pavement, with their balustrades. */
function stair(out, detail) {
  const [x, w, z, Z] = [10.25, 7.75, 48.4, 54.8];
  block(out, 'trim', -x, ZF - 0.4, x, z, -1.2, FLOOR, STONE);
  const F = facade([0, z], [1, 0]);
  if (detail < 2) {
    face(out, 'trim', [[-w, FLOOR, z], [w, FLOOR, z], [w, -0.2, Z], [-w, -0.2, Z]], [0, 1, 1], SHADE);
    for (const s of [-1, 1]) face(out, 'trim', [[s * w, FLOOR, z], [s * w, -1.2, z], [s * w, -1.2, Z], [s * w, -0.2, Z]], [s, 0, 0], STONE);
  } else stairs(out, 'trim', F, -w, w, 0, FLOOR, 0, Z - z, detail > 2 ? 17 : 9, detail > 2 ? STONE : SHADE);
  both(out, (o) => {
    const h = 1.15;
    if (detail < 2) {
      block(o, 'trim', x - 0.4, ZF, x, z, FLOOR - 0.3, FLOOR + h, STONE);
      return;
    }
    const opt = { color: STONE, dark: DARK, thick: 0.42, step: 0.42, every: 9 };
    balustrade(o, [[w + 0.45, z], [x, z], [x, ZF + 0.3]], FLOOR, h, detail, opt);
    stud(o, 'trim', facade([x, ZF], [0, -1]), ZF - z, 0, FLOOR - 0.25, FLOOR + 0.02, 0, 0.12, PALE, { bottom: true });
    stud(o, 'trim', F, w + 0.45, x + 0.12, FLOOR - 0.25, FLOOR + 0.02, 0, 0.12, PALE, { bottom: true });
    // The sloping parapet beside the flight and its end post.
    const [a, b] = [w, w + 0.45];
    const y = (v) => FLOOR + ((v - z) / (Z - z)) * -FLOOR;
    for (const [p, dir, P] of [[a, -1, w], [b, 1, w + 0.45]]) {
      face(o, 'trim', [[p, -1.2, z], [p, -1.2, Z], [p, y(Z) + h, Z], [p, FLOOR + h, z]], [dir, 0, 0], STONE);
      const m = detail > 2 ? 13 : 0;
      face(o, 'trim', [[P + dir * 0.05, y(z + 0.5) + h * 0.25, z + 0.5], [P + dir * 0.05, y(Z - 0.6) + h * 0.25, Z - 0.6], [P + dir * 0.05, y(Z - 0.6) + h * 0.8, Z - 0.6], [P + dir * 0.05, y(z + 0.5) + h * 0.8, z + 0.5]], [dir, 0, 0], DARK);
      for (const i of range(m)) {
        const v = z + 0.8 + (i * (Z - z - 1.7)) / (m - 1);
        face(o, 'trim', [[P + dir * 0.1, y(v) + h * 0.25, v - 0.13], [P + dir * 0.1, y(v) + h * 0.25, v + 0.13], [P + dir * 0.1, y(v) + h * 0.8, v + 0.1], [P + dir * 0.1, y(v) + h * 0.8, v - 0.1]], [dir, 0, 0], STONE);
      }
    }
    face(o, 'trim', [[a, FLOOR + h, z], [b, FLOOR + h, z], [b, y(Z) + h, Z], [a, y(Z) + h, Z]], UP, PALE);
    block(o, 'trim', a - 0.1, Z - 0.5, b + 0.12, Z + 0.15, -1.2, h + 0.35, PALE);
    block(o, 'trim', a - 0.1, z - 0.45, b + 0.12, z + 0.15, FLOOR - 0.3, FLOOR + h + 0.2, PALE);
  });
}

/** The low room that fills the corner beside the western apse. */
function annex(out, detail) {
  const ring = rect(10.5, -6.9, 18, 7.3);
  sweep(out, 'plaster', ring, [[0, -1.2], [0, detail ? 7.4 : 7.8]], BRICKD);
  if (detail) sweep(out, 'trim', ring, pick(detail, far, far, plain, plain)(7.8, 0.4), STONE);
  face(out, 'lead', [[18.4, 7.8, -7.3], [18.4, 7.8, 7.7], [10.5, 9.6, 7.7], [10.5, 9.6, -7.3]], UP, LEAD);
  for (const [z, s] of [[-7.3, -1], [7.7, 1]]) face(out, 'plaster', [[18.4, 7.8, z], [10.5, 7.8, z], [10.5, 9.6, z]], [0, 0, s], BRICKD);
  const S = facade([18, 7.3], [0, -1]);
  for (const u of [3.4, 7.1, 10.8]) win(out, S, u, 3, 1.1, 1.9, detail, { color: STONE, glass: GLASS, frame: 0.2, bar: IRON });
}

function build(out, detail) {
  centre(out, detail);
  both(out, (half) => {
    wing(half, detail);
    side(half, detail);
    east(half, detail);
  });
  choir(out, detail);
  roof(out, detail);
  dome(out, detail);
  stair(out, detail);
  annex(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'stone', 'lead', 'trim', 'glass'] });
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
