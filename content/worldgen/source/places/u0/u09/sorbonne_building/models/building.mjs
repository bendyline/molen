/**
 * The Sorbonne, Paris: Henri-Paul Nenot's university palace (begun in 1884), a block 250 metres long between four streets,
 * round Jacques Lemercier's domed chapel (1635-1642) and its court of honour. The show front stands on the Rue des Ecoles with
 * five arches between two pavilions; an observatory tower with a green dome rises over the Rue Saint-Jacques; behind
 * the front lies the pyramid roof of the great amphitheatre.
 *
 * Frame (footprint.json): origin near the middle of the site, +Z to the Rue des Ecoles, +X to the Rue de la Sorbonne and the
 * chapel's square, -X to the Rue Saint-Jacques, -Z uphill to the Rue Cujas. Y = 0 is the court of honour (46 m in the
 * national LiDAR). The streets climb 12 m from front to back, so walls run deep. Plan: the mapped outline; roof
 * edges, ridges, dome and tower heights: LiDAR. The chapel is drawn in a frame of its own, +Z along its axis to
 * the square. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** A bar along Z with cross-section `points` [x, y], left to right over the top; ends at z0 and z1, open below. */
function ridge(out, slot, points, z0, z1, color, { endSlot = slot, endColor = color, front = true, back = true } = {}) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [[x, y], [X, Y]] = [points[i], points[i + 1]];
    quad4(out, slot, [x, y, z1], [X, Y, z1], [X, Y, z0], [x, y, z0], color);
  }
  if (front) face(out, endSlot, points.map(([x, y]) => [x, y, z1]), [0, 0, 1], endColor);
  if (back) face(out, endSlot, points.map(([x, y]) => [x, y, z0]), [0, 0, -1], endColor);
}
/** A mansard: steep lower slopes over a wall line, then a low hipped top. */
function mansard(out, x0, z0, x1, z1, y, Y, top, { inset = 1.3, over = 0.3, color, topColor = color, slot = 'slate', topSlot = slot } = {}) {
  sweep(out, slot, rect(x0, z0, x1, z1), [[0, y - 0.25], [over, y - 0.15], [over, y], [-inset, Y]], color);
  hipRoof(out, topSlot, x0 + inset, z0 + inset, x1 - inset, z1 - inset, Y, top, topColor, { over: 0, thick: 0 });
}
/** A stone dormer with an upright window under a gable, a bowed head or an oval. */
function lucarne(out, F, u, y, detail, { half = 0.95, up = 2.2, head = 'bow', deep = 1.8, d = 0, stone, dark, roof, roofSlot = 'slate', slot = 'trim' } = {}) {
  if (!detail) return;
  const P = F.P,
    rise = head === 'gable' ? half * 0.75 : half * 0.55,
    n = detail > 2 ? 5 : 2;
  const line = head === 'gable' ? [[u - half, y], [u - half, y + up], [u, y + up + rise], [u + half, y + up], [u + half, y]] : arch(u, half, y, y + up, rise, n / 2 < 2 ? 1 : 3);
  pane(out, slot, F, line, d, stone);
  for (let i = 0; i + 1 < line.length; i++) {
    const side = i === 0 || i + 2 === line.length;
    quad4(out, side ? slot : roofSlot, P(...line[i], d - deep), P(...line[i], d), P(...line[i + 1], d), P(...line[i + 1], d - deep), side ? stone : roof);
  }
  if (head === 'oval') return oculus(out, facade([P(u, 0, d)[0], P(u, 0, d)[2]], F.along), 0, y + up * 0.55, half * 0.55, up * 0.38, detail, { color: stone, glass: dark });
  flat(out, 'glass', F, u - half * 0.55, u + half * 0.55, y + 0.25, y + up * 0.94, d + (detail < 2 ? 0.12 : 0.05), dark);
  if (detail > 2) flat(out, slot, F, u - 0.04, u + 0.04, y + 0.25, y + up * 0.94, d + 0.1, stone);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.1 },
  copper: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  ground: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const STONE = rgb('d6c7a4'),
  TRIM = rgb('e0d4b6'),
  SHADE = rgb('ab9a75'),
  SLATE = rgb('626a74'),
  DOME = rgb('535a63'),
  ZINC = rgb('a7adb1'),
  GLASS = rgb('525e68'),
  BAR = rgb('d9d3c3'),
  DOOR = rgb('2d3b3a'),
  GREEN = rgb('7fb09a'),
  COBBLE = rgb('8f8574'),
  YARD = rgb('b3a88f'),
  GOLD = rgb('c79f4a');

/** Walls toward -X, +X, +Z and -Z along a line between two coordinates. */
const toEast = (x, a, b) => wallFace([x, a], [x, b]);
const toWest = (x, a, b) => wallFace([x, b], [x, a]);
const toFront = (z, a, b) => wallFace([a, z], [b, z]);
const toBack = (z, a, b) => wallFace([b, z], [a, z]);
/** Walls of the coarsest level carry their windows in their tone. */
const wallTone = (detail) => (detail ? STONE : STONE.map((c, i) => c * 0.84 + GLASS[i] * 0.16));

/** A hipped roof, with an eaves board only near by. */
const hip = (out, detail, slot, x0, z0, x1, z1, y, Y, color) => hipRoof(out, slot, x0, z0, x1, z1, y, Y, color, detail > 1 ? { over: 0.25, thick: 0.3 } : { over: 0, thick: 0 });

/** A range with a steep slate roof: walls, cornice, lower slope to 3.9 m over the eaves, ridge. */
function range_(out, detail, [x0, z0, x1, z1], base, eaves, top) {
  block(out, 'stone', x0, z0, x1, z1, base, eaves, wallTone(detail), { top: false });
  if (detail > 1) mansard(out, x0, z0, x1, z1, eaves + 0.2, eaves + 3.9, top, { inset: 2, over: 0.25, color: SLATE });
  else if (detail) {
    sweep(out, 'slate', rect(x0, z0, x1, z1), [[0, eaves], [-2, eaves + 3.9]], SLATE);
    hip(out, detail, 'slate', x0 + 2, z0 + 2, x1 - 2, z1 - 2, eaves + 3.9, top, SLATE);
  } else {
    const inset = Math.min(x1 - x0, z1 - z0) * 0.32;
    sweep(out, 'slate', rect(x0, z0, x1, z1), [[0, eaves], [-inset, top - 0.8]], SLATE);
    face(out, 'slate', rect(x0 + inset, z0 + inset, x1 - inset, z1 - inset).map(([x, z]) => [x, top - 0.8, z]), UP, SLATE);
  }
  if (detail > 1) sweep(out, 'trim', rect(x0, z0, x1, z1), [[0, eaves - 0.9], [0.2, eaves - 0.8], [0.55, eaves - 0.25], [0.55, eaves + 0.05], [0, eaves + 0.15]], TRIM);
}

/** A tall window, cheaply: glass, a frame proud of the wall, a cross of bars. */
function sash(out, F, u, y, w, h, detail, { round = false, d = 0, color = GLASS } = {}) {
  const half = w / 2;
  if (round) return win(out, F, u, y, w, h, Math.min(detail, 2), { head: 'round', color: TRIM, glass: color, d, frame: 0.25 });
  flat(out, 'glass', F, u - half, u + half, y, y + h, d + 0.08, color);
  if (detail < 2) return;
  flat(out, 'trim', F, u - 0.08, u + 0.08, y, y + h, d + 0.14, BAR);
  flat(out, 'trim', F, u - half, u + half, y + h * 0.62, y + h * 0.62 + 0.14, d + 0.14, BAR);
  if (detail < 3) return;
  for (const s of [-1, 1]) flat(out, 'trim', F, u + s * (half + 0.12) - 0.13, u + s * (half + 0.12) + 0.13, y, y + h, d + 0.16, TRIM);
  stud(out, 'trim', F, u - half - 0.3, u + half + 0.3, y + h, y + h + 0.32, d, d + 0.26, TRIM, { bottom: true });
  stud(out, 'trim', F, u - half - 0.3, u + half + 0.3, y - 0.22, y, d, d + 0.24, TRIM, { bottom: true });
}

/** Rows of windows and dormers along a wall. `rows`: [low, height, width?, round?]. */
function front(out, F, detail, rows, { step = 3.5, dorm = 0, a = 0.6, b = F.length - 0.6, strings = [], every = 1 } = {}) {
  if (!detail) return;
  const n = Math.max(1, Math.round((b - a) / (detail < 2 ? step * 1.18 : step)));
  for (const i of range(n)) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    for (const [low, h, w = 1.75, round = false] of rows) sash(out, F, u, low, w, h, detail, { round });
    if (!dorm || i % every) continue;
    if (detail < 2) {
      flat(out, 'trim', F, u - 0.85, u + 0.85, dorm, dorm + 2.6, 0.03, TRIM.map((c, k) => c * 0.62 + GLASS[k] * 0.38));
    } else lucarne(out, F, u, dorm, detail, { stone: TRIM, dark: GLASS, roof: SLATE, half: 0.95, up: 2.1, deep: 2, d: 0.03, head: i % 3 === 1 ? 'gable' : 'bow' });
  }
  if (detail > 1) for (const y of strings) stud(out, 'trim', F, 0, F.length, y, y + 0.4, 0, 0.2, TRIM, { bottom: true, ends: false });
}

const stack = (out, detail, x, z, y, Y, along = true) => {
  const [w, d] = along ? [0.55, 1.5] : [1.5, 0.55];
  block(out, 'stone', x - w, z - d, x + w, z + d, y, Y, STONE);
  if (detail > 1) block(out, 'trim', x - w - 0.15, z - d - 0.15, x + w + 0.15, z + d + 0.15, Y - 0.7, Y - 0.3, TRIM, { bottom: true });
};

/** The street ranges, south to north. */
function ranges(out, detail) {
  // Rue Saint-Jacques.
  range_(out, detail, [-44.6, -123, -34.2, -64], -4, 17, 21.6);
  front(out, toEast(-44.6, -121, -64), detail, [[2.4, 2.6], [7.4, 3.4], [12.6, 3.2]], { dorm: 17.2, strings: [6.4] });
  range_(out, detail, [-45, -64, -32.4, -20.4], -4, 23.6, 30.4);
  front(out, toEast(-45, -64, -20.4), detail, [[4.4, 3.8], [11, 4.2], [17.6, 3.8]], { dorm: 23.8, strings: [9.4] });
  range_(out, detail, [-43.4, -20.8, -32.4, -13], -4, 18.4, 23);
  front(out, toEast(-43.4, -20.4, -13.4), detail, [[3.4, 3.4], [9, 4], [14.4, 3]], {});
  range_(out, detail, [-45.3, -13.4, -32.8, 50.5], -8, 20.6, 28.4);
  front(out, toEast(-45.3, -13.4, 50.5), detail, [[2.6, 3.6], [8.6, 4.2], [14.8, 3.6]], { dorm: 20.8, strings: [7.2] });
  range_(out, detail, [-45.4, 50.5, -34, 111], -8, 19.4, 27.6);
  front(out, toEast(-45.4, 50.5, 111), detail, [[-3, 2.4], [1.6, 3.6], [7.4, 4.2], [13.6, 3.6]], { dorm: 19.6, strings: [6.2] });
  // Rue Victor-Cousin and Rue de la Sorbonne.
  range_(out, detail, [31, -108, 41.9, -64], -4, 17, 21.6);
  front(out, toWest(41.9, -106, -64), detail, [[2.6, 2.6], [7.2, 3.4], [12.4, 3.2]], { dorm: 17.2, strings: [6.2] });
  range_(out, detail, [30, -64, 41.6, -48.6], -4, 19.6, 25.4);
  front(out, toWest(41.6, -64, -48.6), detail, [[4, 3.6], [9.6, 4], [15, 3.2]], { dorm: 19.8, strings: [8.4] });
  range_(out, detail, [30.2, -13, 39.5, 53], -8, 16.4, 28);
  block(out, 'stone', 30.2, -19, 39.8, -13, -8, 13, wallTone(detail), { topSlot: 'zinc', topColor: ZINC });
  front(out, toWest(39.5, -13, 53), detail, [[1.8, 3.4], [6.8, 4], [12, 3.2]], { dorm: 16.6, strings: [5.8] });
  range_(out, detail, [27.6, 53, 38.2, 111], -8, 19.4, 27.4);
  front(out, toWest(38.2, 53, 111), detail, [[-2.6, 2.4], [1.6, 3.6], [7.4, 4.2], [13.6, 3.6]], { dorm: 19.6, strings: [6.2] });
  // Rue Cujas runs at a slant.
  const turned = placed(out, { x: -41, z: -125.6, turn: -10.55 });
  range_(turned, detail, [-3.2, 0.2, 84.4, 11.4], -4, 20.8, 26.2);
  front(turned, toBack(0.2, 1, 83), detail, [[5.4, 3], [10.4, 3.4], [15.6, 3.4]], { dorm: 21, strings: [9.2] });
  if (!detail) return;
  for (const [x, zs, y, Y] of [[-39.4, [-112, -97, -81], 20, 24], [-38.6, [-56, -43, -30], 27, 33], [-39, [-6, 6, 30, 43], 25, 31], [-39.6, [58, 72, 86, 100], 24, 30.4], [36.4, [-98, -84, -70], 20, 24], [35, [-6, 10, 24, 40], 24, 30.6], [33, [66, 80, 94, 106], 24, 30]])
    for (const z of zs) stack(out, detail, x, z, y, Y, false);
}

/** What stands inside the ring: the cross ranges, lecture halls and laboratories. */
function inner(out, detail) {
  const flatTop = { topSlot: 'zinc', topColor: ZINC };
  const plain = (r, base, y, o = flatTop) => block(out, 'stone', r[0], r[1], r[2], r[3], base, y, wallTone(detail), o);
  // The long cross range with its low glazed roof.
  plain([-34.4, -75.6, 31.2, -64.2], -4, 23.6, { top: false });
  hip(out, detail, 'zinc', -34.4, -75.6, 31.2, -64.2, 23.6, 25.4, ZINC);
  for (const [x0, z0, x1, z1, y, Y] of [[-23.2, -110, -11.6, -75.6, 16.6, 21], [9.2, -106, 19.8, -75.6, 16.6, 21]]) {
    plain([x0, z0, x1, z1], -4, y, { top: false });
    hip(out, detail, 'slate', x0, z0, x1, z1, y, Y, SLATE);
  }
  // Round lecture hall behind the Rue Cujas.
  lathe(out, 'stone', [-1.6, -106.4], [[-4, 9.6, 9.6], [17, 9.6, 9.6]], pick(detail, 6, 8, 14, 20), wallTone(detail), { capTop: false });
  lathe(out, 'zinc', [-1.6, -106.4], [[17, 9.9, 9.9], [19, 6, 6], [22, 5.4, 5.4], [23, 0, 0]], pick(detail, 6, 8, 14, 20), ZINC);
  // Behind the chapel.
  plain([-33, -29.6, -12, -19.6], -4, 26);
  plain([-32.4, -20, -10, -14.6], -8, 15.8);
  plain([-32.4, -49, -11.6, -42.6], -4, 17.6);
  plain([-32.4, -64.2, -29, -21], -4, 10);
  plain([-12, -49.8, 30, -42.4], -4, 12);
  plain([-22, -64.2, 18, -49.8], -4, 8.6);
  // Between the Rue Saint-Jacques and the court.
  for (const [z0, z1] of [[-4.6, 5.4], [26.8, 36.2]]) {
    plain([-33, z0, -9.4, z1], -8, 24.4, { top: false });
    hip(out, detail, 'zinc', -33, z0, -9.4, z1, 24.4, 25.9, ZINC);
  }
  plain([-33, 5.4, -9.4, 26.8], -8, 12.6);
  plain([-33, 36.2, -9.4, 44], -8, 12.2);
  range_(out, detail, [-9.4, -18.4, 2, 53], -8, 15.2, 25);
  // North of the court.
  range_(out, detail, [-14, 53, 30, 65.6], -8, 15.4, 24.2);
  plain([-34.2, 53.4, -13.8, 63.8], -8, 22.8);
  if (detail > 2) {
    for (const [F, n] of [[toWest(-9.4, 5.4, 5.5), 0], [toBack(-4.6, -32, -10), 1], [toFront(5.4, -32, -10), 1], [toBack(26.8, -32, -10), 1], [toFront(36.2, -32, -10), 1]]) if (n) front(out, F, detail, [[14, 3], [19, 3.4]], { step: 4 });
    for (const F of [toBack(-75.6, -10, 8), toBack(-75.6, 21, 30), toFront(-64.2, -28, 29)]) front(out, F, detail, [[10, 3.4], [16.6, 4]], { step: 4 });
    for (const F of [toWest(-11.6, -96, -76), toEast(9.2, -96, -76), toWest(19.8, -103, -76)]) front(out, F, detail, [[6, 3], [11.4, 3]], { step: 4 });
    front(out, toEast(-9.4, -18, -5), detail, [[2, 3], [7, 3], [11.4, 2.6]], { step: 4 });
  }
  // Yards: paving a little over the map's ground.
  if (detail) for (const [x0, z0, x1, z1, y] of [[-34.4, -112, -23, -75.4, 4], [-12, -98, 9.4, -75.4, 4.4], [19.6, -106, 31.2, -75.4, 4.9], [17.8, -64.4, 30.2, -49.6, 3.5], [-33, -20, -9.2, -4.4, 1.5], [-34.2, 43.8, -9.2, 53.6, 0.2], [-34.2, 65, -25.8, 101, -0.8], [17.8, 65, 27.8, 103, -2]])
    face(out, 'ground', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], UP, YARD);
}

/** The court of honour: arcade and fronts, corner pavilions, paving, steps up to the chapel. */
function court(out, detail) {
  face(out, 'ground', [[1.9, 0, -20], [30.4, 0, -20], [30.4, 0, 53.2], [1.9, 0, 53.2]], UP, COBBLE);
  for (const [x, z, h] of [[-4, 57.6, 5.4], [32.6, 57.6, 5.6]]) {
    if (detail) block(out, 'stone', x - h, z - h + 0.2, x + h, z + h, 15, 21, STONE, { top: false });
    hip(out, detail, 'slate', x - h, z - h + 0.2, x + h, z + h, detail ? 21 : 17, 30.4, SLATE);
    if (detail > 1) lathe(out, 'slate', [x, z + 0.1], [[30, 0.16, 0.16], [33, 0.03, 0.03]], 4, DOME);
  }
  if (!detail) return;
  const N = toBack(53, 2, 30.2);
  const rows = [[0.7, 4.2, 1.8, true], [6.8, 3.6, 1.6], [11.4, 2.8, 1.6]];
  front(out, toEast(30.2, 6, 52), detail, rows, { dorm: 15.4, strings: [5.8, 10.6] });
  front(out, toWest(2, 6, 52), detail, rows, { dorm: 15.4, strings: [5.8, 10.6] });
  front(out, toEast(30.2, -18, 5), detail, rows.slice(1), { dorm: 15.4, strings: [5.8, 10.6] });
  front(out, toWest(2, -18, 5), detail, rows.slice(1), { dorm: 15.4, strings: [5.8, 10.6] });
  for (const i of range(7)) {
    const u = 14.1 + (i - 3) * 3.62;
    sash(out, N, u, 0.05, 2.5, 4.9, detail, { round: true, color: rgb('3d3a36') });
    for (const [y, h] of [[7.2, 2.7], [11.6, 2.6]]) sash(out, N, u, y, 1.5, h, detail);
    if (detail > 1) stud(out, 'trim', N, u - 2.05, u - 1.55, 0, 5.9, 0, 0.3, TRIM, { top: false });
  }
  if (detail > 1) {
    stud(out, 'trim', N, 0, 28.2, 5.9, 6.6, 0, 0.45, TRIM, { bottom: true, ends: false });
    // The stone gable with its gilt relief over the arcade, and a dormer on each side.
    lucarne(out, N, 14.1, 15.5, detail, { stone: TRIM, dark: GOLD, roof: SLATE, half: 2.1, up: 4.6, deep: 4 });
    for (const u of [6.8, 21.4]) lucarne(out, N, u, 15.5, detail, { stone: TRIM, dark: GLASS, roof: SLATE, half: 1.2, up: 2.6, deep: 2.6 });
  } else flat(out, 'trim', N, 12, 16.2, 15.5, 21.5, 0.05, TRIM);
  // Terrace before the chapel.
  const T = toFront(-6, 2, 30.2);
  block(out, 'trim', 2, -20, 30.2, -6, -1, 1.2, TRIM, { topSlot: 'ground', topColor: COBBLE });
  stairs(out, 'trim', T, 5.2, 23, 0, 1.2, 0, 3, pick(detail, 1, 2, 4, 6), TRIM);
  if (detail > 1) for (const [a, b] of [[2, 7], [25.4, 30.2]]) balustrade(out, [[a, -6.1], [b, -6.1]], 1.2, 1, 2, { color: TRIM, dark: SHADE });
  // Seated statues of Hugo and Pasteur by the steps.
  if (detail > 1) for (const x of [6.2, 26]) {
    block(out, 'trim', x - 1, -4.6, x + 1, -2.4, -0.5, 1.7, TRIM);
    lathe(out, 'trim', [x, -3.5], [[1.7, 0.95, 0.95], [2.6, 0.8, 0.8], [3.5, 0.55, 0.55], [4.1, 0.25, 0.25], [4.3, 0, 0]], detail > 2 ? 8 : 5, SHADE);
  }
}

/** The great amphitheatre and the glazed gallery behind the front. */
function amphitheatre(out, detail) {
  block(out, 'stone', -26, 65.6, 18, 100.4, -8, 12.4, wallTone(detail), { top: false });
  const [a, b] = [[[-26, 65.6], [-26, 100.4], [18, 100.4], [18, 65.6]], [[-9.6, 74], [-9.6, 86.4], [5.6, 86.4], [5.6, 74]]];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    face(out, 'zinc', [[a[i][0], 12.4, a[i][1]], [a[j][0], 12.4, a[j][1]], [b[j][0], 19.6, b[j][1]], [b[i][0], 19.6, b[i][1]]], UP, ZINC.map((c) => c * 1.12));
  }
  block(out, 'glass', -9.6, 74, 5.6, 86.4, 19.4, 22.6, GLASS, { top: false });
  hip(out, detail, 'glass', -9.6, 74, 5.6, 86.4, 22.6, 25.8, rgb('6d7b85'));
  block(out, 'stone', -34, 100.4, 27.6, 111.4, -8, 16, wallTone(detail), { top: false });
  hip(out, detail, 'zinc', -34, 100.4, 27.6, 111.4, 16, 18.8, rgb('8d979d'));
}

/** The observatory tower and its small neighbor. */
function observatory(out, detail) {
  const [x, z] = [-41.6, 15.4],
    n = pick(detail, 6, 8, 12, 20);
  block(out, 'stone', x - 3.3, z - 3.3, x + 3.3, z + 3.3, 18, 36.2, STONE, { top: false });
  if (detail) sweep(out, 'trim', rect(x - 3.3, z - 3.3, x + 3.3, z + 3.3), [[0, 34.4], [0.9, 36.2], [0.9, 36.8], [0.3, 36.9], [0.3, 41], [1, 41.8], [1, 42.2]], TRIM);
  else block(out, 'stone', x - 3.8, z - 3.8, x + 3.8, z + 3.8, 36.2, 42, STONE);
  if (detail) face(out, 'zinc', rect(x - 4.3, z - 4.3, x + 4.3, z + 4.3).map(([a, b]) => [a, 42.2, b]), UP, ZINC);
  lathe(out, 'copper', [x, z], [[42, 3.3, 3.3], [43.4, 3.3, 3.3], [44.9, 2.75, 2.75], [46.1, 1.6, 1.6], [46.6, 0, 0]], n, GREEN);
  block(out, 'stone', -38.4, 13.2, -32.2, 18.8, 20, 31.4, STONE, { topSlot: 'zinc', topColor: ZINC });
  lathe(out, 'copper', [-35.3, 16], [[31.4, 2.7, 2.7], [32.6, 2.7, 2.7], [34.2, 2.1, 2.1], [35.2, 1.1, 1.1], [35.5, 0, 0]], n, GREEN);
  if (detail < 2) return;
  for (const F of [toEast(x - 3.6, z - 3, z + 3), toWest(x + 3.6, z - 3, z + 3), toFront(z + 3.6, x - 3, x + 3), toBack(z - 3.6, x - 3, x + 3)]) {
    for (const u of [1.3, 3, 4.7]) sash(out, F, u, 37.6, 0.95, 2.7, 2, { round: true });
    if (detail > 2) balustrade(out, [F.P(-1, 0, 0.65), F.P(7, 0, 0.65)].map((p) => [p[0], p[2]]), 42.2, 0.95, 2, { color: TRIM, dark: SHADE, thick: 0.25 });
  }
  const O = toEast(x - 3.3, z - 3, z + 3);
  oculus(out, O, 3, 29.6, 1.2, 1.2, detail, { color: TRIM, glass: rgb('e6e2d4'), rim: 0.35 });
  for (const y of [23.4]) sash(out, O, 3, y, 0.9, 2.4, detail);
}

/** The show front on the Rue des Ecoles. */
function schools(out, detail) {
  const F = facade([-4.3, 123.35], [0.99912, 0.0419]);
  const wall = wallTone(detail);
  const at = (u, d) => { const p = F.P(u, 0, d); return [p[0], p[2]]; };
  extrude(out, 'stone', [at(-24.4, 0), at(24.4, 0), [20.1, 111], [-28.8, 111]], -8, 24.2, wall, { topSlot: 'slate', topColor: SLATE });
  mansard(out, -28.6, 111.2, 20, 122.4, 24.4, 28.6, 33.6, { inset: 2.2, over: 0.1, color: SLATE });
  // Side wings.
  range_(out, detail, [-46, 110.4, -28.6, 121.4], -8, 20.4, 28.2);
  range_(out, detail, [20, 110.4, 38, 124.4], -8, 20.4, 28.2);
  const rows = [[-3, 2.6], [2, 3.6], [8, 4.2], [14.6, 3.6]];
  front(out, toFront(121.4, -46, -29), detail, rows, { dorm: 20.6, strings: [6.6] });
  front(out, toFront(124.4, 20.6, 38), detail, rows, { dorm: 20.6, strings: [6.6] });
  front(out, toEast(-46, 111, 121.4), detail, rows, { dorm: 20.6 });
  front(out, toWest(38, 111, 124.4), detail, rows, { dorm: 20.6 });
  for (const s of [-1, 1]) stud(out, 'stone', F, s > 0 ? 12.6 : -24.4, s > 0 ? 24.4 : -12.6, -8, 24.2, 0, 1, wall, { topSlot: 'trim' });
  if (!detail) return;
  const cross = (u, y, w, h, d) => {
    flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, d + 0.12, GLASS);
    if (detail < 2) return;
    for (const v of [-w / 2 - 0.15, 0, w / 2 + 0.15]) stud(out, 'trim', F, u + v - 0.17, u + v + 0.17, y, y + h, d, d + 0.35, TRIM, { top: false });
    stud(out, 'trim', F, u - w / 2, u + w / 2, y + h * 0.58, y + h * 0.58 + 0.5, d, d + 0.3, TRIM, { bottom: true, ends: false });
    stud(out, 'trim', F, u - w / 2 - 0.5, u + w / 2 + 0.5, y + h, y + h + 0.45, d, d + 0.5, TRIM, { bottom: true });
  };
  for (const i of range(5)) {
    const u = (i - 2) * 5.25;
    sash(out, F, u, -4.5, 3.5, 7.9, detail, { round: true, color: DOOR });
    if (detail > 1) wedges(out, F, u, 1.65, 1.85, 2.5, detail, { color: TRIM, slot: 'trim', d: 0.2, n: detail > 2 ? 9 : 5 });
    cross(u, 7.2, 2.7, 8.4, 0);
    for (const v of [-0.85, 0.85]) sash(out, F, u + v, 18.6, 1.15, 2.4, Math.min(detail, 2));
  }
  for (const i of range(6)) {
    const u = (i - 2.5) * 5.25;
    if (detail < 2) { stud(out, 'trim', F, u - 0.7, u + 0.7, 6.2, 17, 0, 0.9, TRIM, { top: false }); continue; }
    stud(out, 'trim', F, u - 0.95, u + 0.95, -4.7, 5, 0, 0.7, STONE, { top: false });
    stud(out, 'trim', F, u - 0.9, u + 0.9, 5.9, 6.9, 0, 1.35, TRIM);
    const p = at(u, 0.65);
    column(out, p, 0.62, 6.9, 16.6, detail, { color: TRIM, sides: detail > 2 ? 14 : 8 });
    stud(out, 'trim', F, u - 0.95, u + 0.95, 16.6, 17.8, 0, 1.45, TRIM, { bottom: true });
    figure(out, F.P(u, 17.8, 0.75), 3.3, detail, { color: TRIM });
  }
  for (const s of [-1, 1]) {
    const c = s * 18.4;
    flat(out, 'glass', F, c - 1.7, c + 1.7, -4.6, 1.6, 1.12, DOOR);
    cross(c, 7.2, 3.8, 8.6, 1);
    for (const v of [-0.95, 0.95]) sash(out, F, c + v, 18.6, 1.3, 2.4, Math.min(detail, 2), { d: 1 });
    // Bowed pediment with its relief.
    const bow = [[c - 5.6, 24.4], ...bowed(5.6, 3.6, detail > 2 ? 10 : 4).map(([a, y]) => [c + a, 25 + y]), [c + 5.6, 24.4]];
    const field = bowed(4.5, 2.7, detail > 2 ? 10 : 4).map(([a, y]) => [c + a, 25 + y]);
    pane(out, 'trim', F, bow, 1.5, TRIM);
    reveal(out, 'trim', F, bow, bow, -1.5, 1.5, TRIM);
    pane(out, 'trim', F, bow.slice().reverse(), -1.5, TRIM);
    if (detail < 2) continue;
    pane(out, 'trim', F, field, 1.56, SHADE);
    if (detail > 2) for (const [a, h] of [[-2.9, 1.3], [-1.6, 1.9], [0, 2.4], [1.6, 1.9], [2.9, 1.3]]) figure(out, F.P(c + a, 25.05, 1.75), h, 2, { color: TRIM });
    stud(out, 'trim', F, c - 2.5, c + 2.5, 1.9, 2.8, 1, 1.5, TRIM, { bottom: true });
    face(out, 'trim', [F.P(c - 2.7, 2.8, 1.55), F.P(c + 2.7, 2.8, 1.55), F.P(c, 4.4, 1.55)], out3(F), TRIM);
    for (const v of [-2.15, 2.15]) stud(out, 'trim', F, c + v - 0.35, c + v + 0.35, -4.8, 1.9, 1, 1.35, TRIM, { top: false });
    for (const v of [-3.6, 3.6]) {
      stud(out, 'trim', F, c + v - 0.85, c + v + 0.85, 5.9, 6.9, 1, 2.1, TRIM);
      column(out, at(c + v, 1.45), 0.6, 6.9, 16.6, detail, { color: TRIM, sides: detail > 2 ? 14 : 8 });
      stud(out, 'trim', F, c + v - 0.9, c + v + 0.9, 16.6, 17.8, 1, 2.2, TRIM, { bottom: true });
      figure(out, F.P(c + v, 17.8, 1.6), 3.1, detail, { color: TRIM });
    }
    // Banded corners.
    for (const v of [-5.3, 5.3]) for (const j of range(detail > 2 ? 13 : 0)) stud(out, 'trim', F, c + v - 0.65, c + v + 0.65, 6.6 + j * 1.3, 7.6 + j * 1.3, 1, 1.16, TRIM, { bottom: true });
  }
  if (detail > 1) for (const [a, b, d] of [[-24.4, -12.6, 1], [-12.6, 12.6, 0], [12.6, 24.4, 1]]) {
    stud(out, 'trim', F, a, b, 5, 5.9, d, d + 0.55, TRIM, { bottom: true });
    stud(out, 'trim', F, a, b, 22, 22.9, d, d + 0.35, TRIM, { bottom: true });
    stud(out, 'trim', F, a, b, 22.9, 24.3, d - 0.4, d + 1, TRIM, { bottom: true });
    if (detail > 2) for (const k of range(Math.round((b - a) / 1.3))) stud(out, 'trim', F, a + 0.4 + k * 1.3, a + 0.85 + k * 1.3, 22.35, 22.9, d + 0.3, d + 0.85, TRIM, { bottom: true, top: false });
  } else flat(out, 'trim', F, -24.4, 24.4, 23, 24.2, 1.1, TRIM);
  if (detail > 1) for (const i of range(8)) lucarne(out, F, (i - 3.5) * 3.3, 25, detail, { stone: rgb('6d757c'), dark: rgb('33393e'), roof: SLATE, head: 'oval', half: 0.8, up: 1.7, deep: 1.6, d: -1.4 });
  for (const x of [-26, 17.4]) stack(out, detail, x, 115.4, 28, 36.2, false);
}

/** The chapel, +Z toward the square, its dome over the crossing at Z = 17. */
function chapel(target, detail) {
  const out = placed(target, { x: 0, z: -31, turn: 90 });
  const wall = wallTone(detail),
    C = [0, 17],
    n = pick(detail, 8, 10, 16, 24);
  // Aisles, nave and choir, transept.
  block(out, 'stone', -11.7, 3, 11.7, 40.4, -4, 12.8, wall, { topSlot: 'zinc', topColor: ZINC });
  block(out, 'stone', -6.8, -4, 6.8, 40.8, -4, 21, wall, { top: false });
  const vault = pick(detail, [[-7, 21], [0, 26.8], [7, 21]], [[-7, 21], [-4.2, 24.6], [0, 26.6], [4.2, 24.6], [7, 21]], [[-7, 21], [-5.2, 23.7], [-2.7, 25.9], [0, 26.6], [2.7, 25.9], [5.2, 23.7], [7, 21]], [[-7, 21], [-5.2, 23.7], [-2.7, 25.9], [0, 26.6], [2.7, 25.9], [5.2, 23.7], [7, 21]]);
  ridge(out, 'slate', vault, -4, 40.6, SLATE);
  lathe(out, 'stone', [0, -4], [[-4, 6.8, 6.8], [21, 6.8, 6.8]], n, wall, { capTop: false });
  lathe(out, 'slate', [0, -4], [[21, 7, 7], [23.7, 5.2, 5.2], [25.9, 2.7, 2.7], [26.6, 0, 0]], n, SLATE);
  block(out, 'stone', -13.6, 9.8, 13.6, 24.2, -4, 21.2, wall, { top: false });
  hip(out, detail, 'slate', -13.6, 9.8, 13.6, 24.2, 21.2, 26.2, SLATE);
  // Drum, dome and lantern.
  block(out, 'stone', -8.4, 8.6, 8.4, 25.4, 20, 25, wall, { topSlot: 'zinc', topColor: ZINC });
  lathe(out, 'stone', C, [[25, 7.7, 7.7], [32.6, 7.7, 7.7]], n, wall, { capTop: false });
  lathe(out, 'trim', C, detail ? [[32.4, 7.7, 7.7], [32.8, 8.7, 8.7], [33.4, 8.7, 8.7], [33.6, 8.1, 8.1], [34.8, 8.1, 8.1]] : [[32.6, 8.3, 8.3], [34.8, 8.1, 8.1]], n, TRIM);
  const curve = [[34.8, 7.9], [36.6, 7.5], [38.4, 6.6], [40, 5.3], [41.3, 3.7], [42, 2.4]];
  lathe(out, 'slate', C, (detail > 1 ? curve : curve.filter((_, i) => i % 2 === 0 || i === 5)).map(([y, r]) => [y, r, r]), n, DOME);
  const m = pick(detail, 4, 6, 8, 8);
  if (detail) lathe(out, 'trim', C, [[42, 2.4, 2.4], [42.2, 2.5, 2.5], [42.8, 1.5, 1.5]], m, TRIM);
  lathe(out, 'stone', C, detail ? [[42.8, 1.15, 1.15], [46.2, 1.15, 1.15], [46.4, 1.6, 1.6], [47, 1.2, 1.2], [48, 0.75, 0.75], [49.8, 0.35, 0.35], [50, 0.1, 0.1]] : [[42.8, 1.2, 1.2], [46.8, 1.2, 1.2], [52.9, 0.05, 0.05]], m, detail > 1 ? SHADE : STONE);
  if (detail) lathe(out, 'copper', C, [[49.9, 0.1, 0.1], [50.4, 0.42, 0.42], [50.9, 0.1, 0.1], [52.9, 0.08, 0.08]], pick(detail, 3, 4, 6, 8), GREEN);
  if (!detail) return facadeWest(out, detail);
  if (detail > 1) {
    block(out, 'copper', -0.75, 16.92, 0.75, 17.08, 52, 52.2, GREEN, { bottom: true });
    for (const i of range(8)) {
      const T = tangent(C, 7.7, i * 45),
        a = ((i * 45 + 22.5) * Math.PI) / 180;
      win(out, T, 0, 26.6, 2.1, 4.8, detail, { head: 'round', color: TRIM, glass: GLASS, frame: 0.3, bars: [1, 2], bar: SHADE, d: 0.05 });
      for (const v of [-2.45, 2.45]) stud(out, 'trim', T, v - 0.35, v + 0.35, 25, 32.5, -0.6, 0.12, TRIM, { top: false });
      // A stone rib and a small opening on the dome.
      const ribs = curve.map(([y, r]) => [y, r + 0.12]);
      for (let j = 0; j + 1 < ribs.length; j++) {
        const [y, r] = ribs[j],
          [Y, R] = ribs[j + 1],
          q = (e, s) => { const b = a + (s * 0.42) / e; return [Math.sin(b) * e, 17 + Math.cos(b) * e]; };
        const [A, B, c, D] = [q(r, -1), q(r, 1), q(R, 1), q(R, -1)];
        face(out, 'trim', [[A[0], y, A[1]], [B[0], y, B[1]], [c[0], Y, c[1]], [D[0], Y, D[1]]], [Math.sin(a), 0.5, Math.cos(a)], TRIM.map((v) => v * 0.9));
      }
      if (detail > 2) {
        const L = tangent(C, 7.35, i * 45);
        lucarne(out, L, 0, 36.4, 2, { stone: rgb('8d8f8c'), dark: rgb('2f3338'), roof: DOME, half: 0.45, up: 0.8, deep: 0.9 });
        const t = [Math.sin(a) * 8.2, 17 + Math.cos(a) * 8.2];
        vase(out, t, 34.6, 1.9, 2, TRIM);
      }
      // The open lantern: dark gaps between its posts.
      flat(out, 'glass', tangent(C, 1.15, i * 45), -0.25, 0.25, 43.2, 45.8, -0.02, rgb('3a3a38'));
    }
    lathe(out, 'trim', C, [[42.2, 2.6, 2.6], [43.1, 2.6, 2.6], [43.1, 2.45, 2.45], [42.2, 2.45, 2.45]], 12, SHADE, { capTop: false });
  }
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const p = [a * 7, 17 + b * 7];
    lathe(out, 'stone', p, [[21, 1.35, 1.35], [29.4, 1.35, 1.35], [29.6, 1.7, 1.7], [30, 1.5, 1.5], [31, 0.8, 0.8], [32.6, 0, 0]], pick(detail, 4, 5, 8, 10), STONE);
  }
  if (detail > 1) for (const [A, B] of [[-11.7, 1], [11.7, -1]]) {
    // Aisle parapet with vases, and the nave windows behind it.
    const edge = A < 0 ? [[A, 3], [A, 9.8]] : [[A, 9.8], [A, 3]],
      edge2 = A < 0 ? [[A, 24.2], [A, 40.4]] : [[A, 40.4], [A, 24.2]];
    for (const e of [edge, edge2]) balustrade(out, e, 12.8, 1.1, 2, { color: TRIM, dark: SHADE, thick: 0.4 });
    const G = B > 0 ? facade([-6.8, 0], [0, 1]) : facade([6.8, 0], [0, -1]);
    for (const z of [6, 27.6, 32, 36.4]) win(out, G, B * z, 14.6, 1.9, 4.6, detail, { head: 'round', color: TRIM, glass: GLASS, frame: 0.3, bars: [1, 2], bar: SHADE });
    for (const z of [29.8, 34.2, 38.6]) {
      stud(out, 'trim', G, B * z - 0.4, B * z + 0.4, 12.8, 20.6, 0, 0.5, TRIM);
      if (detail > 2) figure(out, [A * 0.97, 13.9, z], 2, 2, { color: TRIM });
    }
    stud(out, 'trim', G, Math.min(B * 24.2, B * 40.6), Math.max(B * 24.2, B * 40.6), 20.2, 21.2, 0, 0.6, TRIM, { bottom: true });
  }
  // The north arm: lunette, clock and portico toward the court of honour.
  for (const s of [-1, 1]) {
    const G = s < 0 ? facade([-13.6, 17], [0, 1]) : facade([13.6, 17], [0, -1]);
    if (detail > 1) stud(out, 'trim', G, -7.4, 7.4, 20.2, 21.3, 0, 0.6, TRIM, { bottom: true });
    if (s < 0) {
      pane(out, 'glass', G, arch(0, 3.6, 14.4, 14.6, 3.6, detail > 2 ? 7 : 3), 0.1, GLASS);
      if (detail > 1) {
        hoop(out, 'trim', G, 0, 22.4, 0.85, 0.85, 0.4, 0.5, 12, TRIM, -1.5);
        pane(out, 'glass', G, ring(0, 22.4, 0.85, 0.85, 12), 0.3, rgb('e8e4d6'));
        for (const u of [-6.2, -4.6, 4.6, 6.2]) figure(out, G.P(u, 14.2, 0.6), 3.2, detail, { color: TRIM });
      }
    }
  }
  const P = facade([-19.2, 17], [0, 1]);
  stairs(out, 'trim', P, -8.4, 8.4, 1.2, 2.8, 0.7, 4, detail > 2 ? 6 : 2, TRIM);
  block(out, 'trim', -19.9, 8.6, -13.6, 25.4, -1, 2.8, TRIM);
  for (const u of [-6.6, -4.7, -1.85, 1.85, 4.7, 6.6]) {
    const p = P.P(u, 0, -0.1);
    column(out, [p[0], p[2]], 0.55, 2.8, 11.6, detail, { color: TRIM, sides: pick(detail, 4, 5, 8, 14) });
  }
  stud(out, 'trim', P, -7.5, 7.5, 11.6, 13.2, -5.6, 0.6, TRIM, { bottom: true });
  pediment(out, P, 0, 7.7, 13.2, 3.2, 0.7, 5.6, detail, { stone: STONE, color: TRIM, roof: ZINC, roofSlot: 'zinc' });
  const D = facade([-13.6, 17], [0, 1]);
  flat(out, 'glass', D, -1.5, 1.5, 2.8, 8.6, 0.12, DOOR);
  facadeWest(out, detail);
}

/** The chapel's front on the square: two orders, volutes, pediment, clock. */
function facadeWest(out, detail) {
  const wall = wallTone(detail),
    F = facade([0, 41.9], [1, 0]),
    Q = facade([0, 40.4], [1, 0]);
  block(out, 'stone', -6.5, 40, 6.5, 41.9, -2, 13.2, wall);
  block(out, 'stone', -7.4, 38.6, 7.4, 41.4, 13, 24.4, wall, { top: false });
  const U = facade([0, 41.4], [1, 0]);
  pediment(out, U, 0, 8.3, 24.4, 3.4, 0.7, 3, detail, { stone: STONE, color: TRIM, roof: SLATE, roofSlot: 'slate' });
  if (!detail) return;
  flat(out, 'glass', F, -1.25, 1.25, 2.4, 7.4, 0.12, DOOR);
  for (const s of [-1, 1]) {
    win(out, Q, s * 9.1, 5.4, 2, 4.9, detail, { head: 'round', color: TRIM, glass: GLASS, frame: 0.35, bars: [2, 4], bar: SHADE });
    // Volute between the two storeys.
    const v = [[s * 7.4, 13.2], [s * 11.4, 13.2], [s * 11.2, 14.2], [s * 9.6, 14.8], [s * 8.4, 16.4], [s * 7.9, 19], [s * 7.4, 20.6]];
    if (detail > 1) for (const [d, dir] of [[0.6, 1], [-0.4, -1]]) for (let i = 1; i + 1 < v.length; i++) face(out, 'trim', [Q.P(...v[0], d), Q.P(...v[i], d), Q.P(...v[i + 1], d)], out3(Q, dir), TRIM);
  }
  pane(out, 'glass', U, arch(0, 1.5, 19.8, 20.4, 1.5, 4), 0.12, GLASS);
  if (detail < 2) {
    flat(out, 'trim', F, -6.5, 6.5, 11.8, 13.2, 0.3, TRIM);
    return;
  }
  stud(out, 'trim', F, -7.2, 7.2, 11.6, 12.4, 0, 0.9, TRIM, { bottom: true });
  stud(out, 'trim', F, -7.4, 7.4, 12.4, 13.3, 0, 1.3, TRIM, { bottom: true });
  for (const s of [-1, 1]) stud(out, 'trim', Q, s > 0 ? 6.5 : -11.9, s > 0 ? 11.9 : -6.5, 12, 13.2, 0, 0.7, TRIM, { bottom: true });
  for (const u of [-5.9, -4.7, -2.3, 2.3, 4.7, 5.9]) {
    const p = F.P(u, 0, 0.35);
    column(out, [p[0], p[2]], 0.48, 2.4, 11.6, detail, { color: TRIM, sides: detail > 2 ? 14 : 8 });
  }
  stud(out, 'trim', F, -7, 7, -2, 2.4, 0, 1.1, TRIM);
  stairs(out, 'trim', F, -3, 3, 1.4, 2.4, 1.1, 2.6, detail > 2 ? 4 : 2, TRIM);
  for (const u of [-6.7, -5.4, -2.3, 2.3, 5.4, 6.7]) pilaster(out, U, u, 0.42, 14.4, 22.9, 0.25, detail, { color: TRIM });
  stud(out, 'trim', U, -7.7, 7.7, 22.9, 23.6, 0, 0.45, TRIM, { bottom: true });
  stud(out, 'trim', U, -8.2, 8.2, 23.6, 24.5, 0, 0.8, TRIM, { bottom: true });
  // Doorway gable, niches with figures, the clock in its garland.
  stud(out, 'trim', F, -1.9, 1.9, 7.7, 8.2, 0, 0.5, TRIM, { bottom: true });
  face(out, 'trim', [F.P(-1.9, 8.2, 0.5), F.P(1.9, 8.2, 0.5), F.P(0, 9.2, 0.5)], out3(F), TRIM);
  for (const [H, y, us] of [[F, 5.4, [-3.5, 3.5]], [U, 15.8, [-3.85, 3.85]]]) for (const u of us) {
    pane(out, 'trim', H, arch(u, 0.65, y, y + 2.6, 0.65, 3), 0.06, SHADE);
    figure(out, H.P(u, y + 0.1, 0.35), 2.5, detail, { color: TRIM });
  }
  hoop(out, 'trim', U, 0, 17.6, 0.75, 0.75, 0.5, 0.35, detail > 2 ? 16 : 8, TRIM);
  pane(out, 'glass', U, ring(0, 17.6, 0.75, 0.75, detail > 2 ? 16 : 8), 0.12, rgb('e8e4d6'));
  if (detail > 2) for (const s of [-1, 1]) {
    balustrade(out, s > 0 ? [[8.6, 40.7], [11.6, 40.7]] : [[-11.6, 40.7], [-8.6, 40.7]], 13.2, 1, 2, { color: TRIM, dark: SHADE });
    for (const x of [9, 10]) vase(out, [s * x, 40.5], 14.2, 1.7, 3, TRIM);
    figure(out, [s * 11.3, 13.4, 40.9], 2.6, 3, { color: TRIM });
  }
}

function build(out, detail) {
  ranges(out, detail);
  inner(out, detail);
  court(out, detail);
  amphitheatre(out, detail);
  observatory(out, detail);
  schools(out, detail);
  chapel(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['ground', 'stone', 'zinc', 'slate', 'trim', 'copper', 'glass'] });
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
