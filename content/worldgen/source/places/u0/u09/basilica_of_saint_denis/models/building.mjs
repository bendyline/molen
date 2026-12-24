/**
 * The basilica (cathedral) of Saint-Denis: Abbot Suger's west front and ringed east end of the 12th century round the
 * 13th-century nave, transept and choir, the burial church of the kings of France.
 *
 * Frame (footprint.json): origin on the axis just west of the crossing, +Z to the west front and its square, +X south to the
 * abbey school, -Z to the ring of seven chapels. Y = 0 is the square (32.6 m in the national LiDAR); the ground falls
 * 1.5 m round the east end. Plan: the mapped outline; eaves 28, ridges 40, tower 47.7 and 59: LiDAR. The north tower
 * was taken down in the 19th century; its rebuilding, under scaffolds now, is not drawn. Levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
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
/** A bar along Z with cross-section `points` [x, y], left to right over the top; ends at z0 and z1, open below. */
function ridge(out, slot, points, z0, z1, color, { endSlot = slot, endColor = color, front = true, back = true } = {}) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [[x, y], [X, Y]] = [points[i], points[i + 1]];
    quad4(out, slot, [x, y, z1], [X, Y, z1], [X, Y, z0], [x, y, z0], color);
  }
  if (front) face(out, endSlot, points.map(([x, y]) => [x, y, z1]), [0, 0, 1], endColor);
  if (back) face(out, endSlot, points.map(([x, y]) => [x, y, z0]), [0, 0, -1], endColor);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.05 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
};
const STONE = rgb('cfc5ae'),
  FRONT = rgb('ded4bd'),
  TRIM = rgb('dcd3be'),
  SHADE = rgb('a89f8a'),
  COPPER = rgb('8fb09d'),
  SLATE = rgb('565d68'),
  LEAD = rgb('9c9b95'),
  GLASS = rgb('4a4f55'),
  VOID = rgb('3a3936'),
  LOUVRE = rgb('57534c'),
  DOOR = rgb('6a4434'),
  BRONZE = rgb('59423b'),
  GOLD = rgb('c2a35c');
const mix = (a, b, k) => a.map((c, i) => c * (1 - k) + b[i] * k);
/** Walls of the coarsest level carry their windows in their tone. */
const wall = (detail, share = 0.22) => (detail ? STONE : mix(STONE, GLASS, share));
const flatRoof = { topSlot: 'trim', topColor: LEAD };

const toEast = (x, a, b) => wallFace([x, a], [x, b]);
const toWest = (x, a, b) => wallFace([x, b], [x, a]);
const toFront = (z, a, b) => wallFace([a, z], [b, z]);
const toBack = (z, a, b) => wallFace([b, z], [a, z]);

/** A solid between an upper and a lower line on a wall frame, from depth d0 to d1. */
function strip(out, slot, F, top, bottom, d0, d1, color, { under = true } = {}) {
  for (let i = 0; i + 1 < top.length; i++) {
    const at = (p, d) => F.P(p[0], p[1], d);
    for (const [d, k] of [[d1, 1], [d0, -1]]) face(out, slot, [at(bottom[i], d), at(bottom[i + 1], d), at(top[i + 1], d), at(top[i], d)], out3(F, k), color);
    face(out, slot, [at(top[i], d0), at(top[i + 1], d0), at(top[i + 1], d1), at(top[i], d1)], UP, color);
    if (under) face(out, slot, [at(bottom[i], d0), at(bottom[i + 1], d0), at(bottom[i + 1], d1), at(bottom[i], d1)], DOWN, color);
  }
}

/** Walls round a flat roof, with an inner side. */
function sweepWall(out, path, y, Y, color) {
  sweep(out, 'stone', path, [[0, y], [0, Y], [-0.6, Y], [-0.6, y]], color);
}

/** A pointed window: glass, stone surround, `lights` with little arches and a wheel in the head. */
function gothic(out, F, u, low, w, h, detail, { lights = 2, wheel = true, d = 0, glass = GLASS, color = TRIM, rise = 0.62, sill = true } = {}) {
  const half = w / 2,
    up = w * rise,
    spring = low + h - up;
  if (detail < 2) return pane(out, 'glass', F, arch(u, half, low, spring, up, 1), d + 0.08, glass);
  const n = detail > 2 ? 4 : 2,
    f = Math.min(0.34, w * 0.13),
    inner = arch(u, half, low, spring, up, n),
    outer = arch(u, half + f, low, spring, up + f * 1.3, n);
  pane(out, 'glass', F, inner, d + 0.05, glass);
  reveal(out, 'trim', F, outer, inner, d + 0.24, d + 0.24, color);
  if (detail > 2) {
    reveal(out, 'trim', F, outer, outer, d, d + 0.24, color);
    reveal(out, 'trim', F, inner, inner, d + 0.24, d + 0.05, SHADE);
    if (sill) stud(out, 'trim', F, u - half - f, u + half + f, low - 0.3, low, d, d + 0.4, color, { bottom: true });
  }
  const step = w / lights,
    r = wheel ? w * 0.24 : 0;
  for (let i = 1; i < lights; i++) {
    const x = u - half + step * i,
      t = Math.abs(x - u) / half;
    flat(out, 'trim', F, x - 0.09, x + 0.09, low, wheel ? spring - (detail > 2 ? 0 : r * 0.4) : spring + up * 0.85 * (1 - t * t), d + 0.13, color);
  }
  if (wheel) {
    const y = spring + up * 0.26;
    hoop(out, 'trim', F, u, y, r - 0.16, r - 0.16, 0.18, 0.15, detail > 2 ? 12 : 6, color, d);
    if (detail > 2) for (const i of range(6)) {
      const a = (i * Math.PI) / 3;
      hoop(out, 'trim', F, u + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, r * 0.2, r * 0.2, 0.09, 0.13, 6, color, d);
    }
  }
  if (detail > 2 && lights > 1) for (const i of range(lights)) {
    const x = u - half + step * (i + 0.5),
      a = arch(x, step / 2 - 0.06, spring - step * 0.5, spring - step * 0.5, step * 0.62, 2);
    reveal(out, 'trim', F, arch(x, step / 2 + 0.08, spring - step * 0.5, spring - step * 0.5, step * 0.8, 2), a, d + 0.12, d + 0.12, color);
  }
}

/** Round-headed window in a moulded arch. */
function roundWindow(out, F, u, low, w, h, detail, frame) {
  win(out, F, u, low, w, h, detail, { head: 'round', color: TRIM, glass: GLASS, frame, depth: 0.28, bars: [0, Math.max(2, Math.round(h / 1.6))], bar: SHADE });
}

/** A square stone pinnacle: shaft, gablets, crocketed spire. */
function pinnacle(out, [x, z], r, y, Y, detail, color = TRIM) {
  const m = y + (Y - y) * 0.38;
  if (detail < 2) return lathe(out, 'stone', [x, z], [[y, r * 1.3, r * 1.3], [Y, 0, 0]], 4, color);
  block(out, 'stone', x - r, z - r, x + r, z + r, y, m, color, { top: false });
  lathe(out, 'trim', [x, z], [[m, r * 1.7, r * 1.7], [m + 0.25, r * 1.55, r * 1.55], [m + 0.3, r * 1.05, r * 1.05], [Y - 0.5, r * 0.18, r * 0.18]], 4, color);
  lathe(out, 'trim', [x, z], [[Y - 0.75, 0.05, 0.05], [Y - 0.45, r * 0.42, r * 0.42], [Y - 0.2, r * 0.16, r * 0.16], [Y, r * 0.3, r * 0.3], [Y + 0.12, 0, 0]], detail > 2 ? 6 : 4, color);
}

/** Buttress pier with two flying arches; F runs outward from the axis. */
function buttress(out, F, detail, { in: a = 7.1, pier = 13.4, end = 16.6, base = -2, top = 24.4, wide = 0.55, spire = 28.6 }) {
  if (!detail) {
    strip(out, 'stone', F, [[a, 27.2], [end, top]], [[a, 24.6], [end, 13]], -wide, wide, STONE, { under: false });
    return;
  }
  const c = STONE;
  if (detail > 1) {
    stud(out, 'stone', F, pier, end, base, 12.8, -wide, wide, c, { top: false });
    stud(out, 'stone', F, pier, end - 0.55, 12.8, top - 1.2, -wide, wide, c, { top: false });
    strip(out, 'trim', F, [[pier - 0.12, top], [end - 1.1, top], [end + 0.1, top - 1.5]], [[pier - 0.12, top - 1.4], [end - 1.1, top - 1.4], [end + 0.1, top - 1.75]], -wide - 0.12, wide + 0.12, TRIM);
    strip(out, 'trim', F, [[end - 0.6, 13.5], [end + 0.12, 12.8]], [[end - 0.6, 12.5], [end + 0.12, 12.5]], -wide - 0.1, wide + 0.1, TRIM);
  } else stud(out, 'stone', F, pier, end, base, top, -wide, wide, c);
  const p = F.P(pier + 1, 0, 0);
  pinnacle(out, [p[0], p[2]], 0.5, top - 0.1, spire, detail);
  const n = pick(detail, 1, 1, 3, 6),
    L = pier - a,
    curve = (y, h) => range(n + 1).map((i) => [a + (L * i) / n, y + h * Math.sqrt(Math.max(0, 1 - (i / n) * (i / n)))]);
  for (const [y, Y] of [[24.2, 27.2], [17.6, 20.2]]) {
    if (detail < 2 && y < 20) continue;
    const line = range(n + 1).map((i) => [a + (L * i) / n, Y + ((y - Y) * i) / n]);
    strip(out, 'stone', F, line, curve(y - 2.6, 3.2), -0.32, 0.32, c);
    if (detail > 2) strip(out, 'trim', F, line.map(([u, v]) => [u, v + 0.16]), line, -0.42, 0.42, TRIM);
  }
}

/** Balustraded walk over an aisle, or a plain parapet farther off. */
function parapet(out, path, y, detail, h = 1.1) {
  if (detail < 2) return;
  sweep(out, 'trim', path, [[0, y - 0.7], [0.35, y - 0.35], [0.35, y], [0, y + 0.05]], TRIM, { closed: false });
  if (detail > 2) balustrade(out, path, y, h, 3, { color: TRIM, dark: SHADE, thick: 0.25, step: 1.05, every: 4 });
  else sweep(out, 'trim', path, [[0, y], [0, y + h], [-0.25, y + h], [-0.25, y]], TRIM, { closed: false });
}

/** Nave, transept and choir: high walls, green roof, aisles, windows. */
function body(out, detail) {
  const w = wall(detail, 0.3),
    low = wall(detail, 0.15),
    slopes = [[-7.3, 28], [0, 40.2], [7.3, 28]],
    open = { front: false, back: false };
  // High vessel.
  block(out, 'stone', -7, -42, 7.2, 39.6, 12, 28, w, { top: false });
  ridge(out, 'copper', slopes, -42, 39.7, COPPER, open);
  ridge(placed(out, { x: 0, z: -15.2, turn: 90 }), 'copper', slopes, -20.9, 21.2, COPPER, open);
  block(out, 'stone', -21.1, -22.2, 21.4, -8.2, -3, 28, w, { top: false });
  block(out, 'stone', 21.2, -38.4, 23.6, -22, -4, 12.2, low, flatRoof);
  // Round head of the choir.
  const n = pick(detail, 8, 10, 14, 20);
  lathe(out, 'stone', [0.1, -41.6], [[12, 7, 7], [28, 7, 7]], n, w, { capTop: false });
  lathe(out, 'copper', [0.1, -41.8], [[28, 7.3, 7.3], [40.2, 0.05, 0.05]], n, COPPER);
  // Aisles.
  block(out, 'stone', -20.3, 5.4, -7, 39.4, -3, 13.2, low, flatRoof);
  block(out, 'stone', 7, 5.4, 14.6, 39.4, -3, 13.2, low, flatRoof);
  block(out, 'stone', -21, -35.6, 21.3, 5.4, -4, 13, low, flatRoof);
  block(out, 'stone', -14.2, -43, 13.6, -35.6, -4, 12.6, low, flatRoof);
  block(out, 'stone', 12.7, -42.9, 21.2, -35.6, -4, 14.6, low, { topSlot: 'slate', topColor: SLATE });
  if (!detail) return;
  if (detail > 1) for (const s of [-1, 1]) for (const [a, b] of [[-41.6, -22.4], [-8, 39.6]]) {
    const F = s < 0 ? toEast(-7, a, b) : toWest(7.2, a, b);
    stud(out, 'trim', F, 0, F.length, 26.9, 27.5, 0, 0.35, TRIM, { bottom: true, ends: false });
    stud(out, 'trim', F, 0, F.length, 27.5, 28.4, 0, 0.55, TRIM, { bottom: true, ends: false });
  }
  // Iron crest along the ridges.
  if (detail > 2) for (const [a, b] of [[[0, -42], [0, 39]], [[-19.6, -15.2], [20, -15.2]]]) {
    const F = wallFace(a, b),
      iron = mix(COPPER, SLATE, 0.5);
    stud(out, 'copper', F, 0, F.length, 40.1, 40.4, -0.08, 0.08, iron);
    for (const i of range(Math.floor(F.length / 1.5))) stud(out, 'copper', F, 0.4 + i * 1.5, 1.1 + i * 1.5, 40.4, 41.1, -0.05, 0.05, iron);
  }
  // Clerestory.
  const bays = [[1.7, 4], [7.6, 4.3], [13.4, 4.6], [19.5, 4.6], [25.6, 4.6], [31.7, 4.6], [37.1, 3.4], [-5, 4], [-25.2, 4], [-31.4, 4.4], [-37.7, 4.4]];
  for (const s of [-1, 1]) {
    const F = s < 0 ? facade([-7, 0], [0, 1]) : facade([7.2, 0], [0, -1]);
    for (const [z, width] of bays) gothic(out, F, s < 0 ? z : -z, 14.8, width, 11.6, detail, { lights: 4, rise: 0.75 });
  }
  for (const i of range(7)) gothic(out, tangent([0.1, -41.6], 7, 90 + 25.7 * (i + 0.5)), 0, 15, 2.3, 11, detail, { lights: 2, rise: 0.8 });
  // Aisle windows, plinths and parapets.
  const N = facade([-20.3, 0], [0, 1]),
    S = facade([14.6, 0], [0, -1]);
  for (const z of [8.6, 14, 19.6, 25.6, 31.6, 36.6]) gothic(out, N, z, 3.4, 3.7, 8, detail, { lights: 2, rise: 0.8 });
  for (const z of [7.4, 13.2, 19.2, 25.3, 31.4, 36.4]) gothic(out, S, -z, 3.4, 3.7, 8, detail, { lights: 2, rise: 0.8 });
  for (const [F, k] of [[facade([-21, 0], [0, 1]), 1], [facade([21.3, 0], [0, -1]), -1]]) for (const z of k > 0 ? [-32.4, -25.4, -5.2, 1.4] : [-5.2, 1.4]) gothic(out, F, k * z, 3.4, 3.4, 8, detail, { lights: 2, rise: 0.8 });
  gothic(out, toBack(-42.9, 12.7, 21.2), 4.2, 4, 2, 7, detail, { lights: 1, wheel: false });
  if (detail < 2) return;
  for (const p of [[[-20.3, 6.4], [-20.3, 39.4]], [[14.6, 39.4], [14.6, 6]], [[-21, -28], [-21, -22.6]], [[-21, -7.8], [-21, -2.6]], [[21.3, -2.6], [21.3, -7.8]], [[21.3, -22.6], [21.3, -28]]]) {
    parapet(out, p, 13.1, detail);
    sweep(out, 'trim', p, [[0, 2.3], [0.3, 2], [0.3, -3]].reverse(), TRIM, { closed: false });
  }
  for (const z of [11.3, 16.8, 22.6, 28.6, 34.2]) stud(out, 'stone', N, z - 0.45, z + 0.45, -3, 13.6, 0, 0.7, STONE);
}

/** Flying buttresses of nave and choir. */
function flyers(out, detail) {
  for (const z of [10.1, 16.2, 22.4, 28.6, 34.6, 39]) {
    buttress(out, facade([0, z], [-1, 0]), detail, { pier: 12.6, end: 16.4, base: 12.8 });
    buttress(out, facade([0, z], [1, 0]), detail, { pier: 13.2, end: 16.6 });
  }
  buttress(out, facade([0, -40.8], [-1, 0]), detail, { pier: 11.4, end: 14.6, top: 23.6, spire: 27 });
  buttress(out, facade([0, -40.8], [1, 0]), detail, { pier: 12.6, end: 15, top: 23.6, spire: 27 });
  if (detail) for (const z of [-34.6, -28.2, -1.8, 4]) for (const s of [-1, 1]) strip(out, 'stone', facade([0, z], [s, 0]), [[7, 27.2], [12.5, 24.8]], [[7, 24.2], [12.5, 21.8]], -0.4, 0.4, STONE);
  // Round the choir head.
  for (const i of range(6)) {
    const a = ((i + 0.5) * 30 * Math.PI) / 180;
    buttress(out, facade([0.1, -41.6], [Math.cos(a), -Math.sin(a)]), detail, { pier: 11.2, end: 14.9, base: 11.8, top: 22.4, wide: 0.45, spire: 25.4 });
  }
}

/** The four unfinished towers beside the transept, open at the top. */
function corners(out, detail) {
  for (const s of [-1, 1]) for (const z of [-31.6, 1.4]) {
    const [a, b] = s < 0 ? [-21, -12.3] : [12.5, 21.3];
    block(out, 'stone', a, z - 4, b, z + 4, 12.6, 25, wall(detail), { top: false });
    hipRoof(out, 'slate', a, z - 4, b, z + 4, 25, 27, SLATE, { over: detail > 1 ? 0.3 : 0, thick: detail > 1 ? 0.5 : 0 });
    if (!detail) continue;
    const sides = [s < 0 ? toEast(a, z - 4, z + 4) : toWest(b, z - 4, z + 4), toBack(z - 4, a, b), toFront(z + 4, a, b)];
    for (const F of sides) {
      const c = F.length / 2;
      for (const u of [-1.35, 1.35]) gothic(out, F, c + u, 14.6, 1.5, 8.6, detail, { lights: 1, wheel: false, glass: VOID, rise: 0.9 });
      if (detail > 1) stud(out, 'trim', F, 0, F.length, 23.9, 24.9, 0, 0.3, TRIM, { bottom: true });
    }
    // Buttresses at the outer corners, a stair turret on one of them.
    for (const e of [-1, 1]) {
      const x = s < 0 ? a : b,
        v = z + e * 3.6;
      block(out, 'stone', Math.min(x, x + s * 1.3), v - 0.6, Math.max(x, x + s * 1.3), v + 0.6, -3, 21.5, STONE, { top: false });
      strip(out, 'trim', facade([x, v], [s, 0]), [[0, 23.4], [1.4, 21.5]], [[0, 21.2], [1.4, 21.2]], -0.7, 0.7, TRIM);
    }
    const t = [s < 0 ? a + 0.6 : b - 0.6, z + (z < 0 ? -3.4 : 3.4)],
      m = pick(detail, 4, 4, 6, 8);
    lathe(out, 'stone', t, [[24, 1.3, 1.3], [26.4, 1.3, 1.3]], m, STONE, { capTop: false });
    lathe(out, 'slate', t, [[26.3, 1.55, 1.55], [28.2, 0.6, 0.6], [29.4, 0.05, 0.05]], m, SLATE);
  }
}

/** Raking copings of a gable with crockets, and a statue on the tip. */
function raking(out, F, c, half, y, Y, detail) {
  for (const s of [-1, 1]) {
    strip(out, 'trim', F, [[c + s * half, y + 0.6], [c, Y + 0.7]], [[c + s * half, y - 0.1], [c, Y - 0.1]], -0.4, 0.45, TRIM);
    if (detail > 2) for (const i of range(8)) {
      const t = (i + 0.6) / 8.6,
        p = F.P(c + s * half * (1 - t), y + 0.5 + (Y - y + 0.1) * t, 0);
      lathe(out, 'trim', [p[0], p[2]], [[p[1], 0.12, 0.12], [p[1] + 0.35, 0.3, 0.3], [p[1] + 0.6, 0, 0]], 4, TRIM);
    }
  }
  figure(out, F.P(c, Y + 0.5, 0), 2.1, detail, { color: TRIM });
}

/** A transept end: portal, glazed arcade, rose, gable between spired turrets. */
function roseFront(out, F, detail) {
  const c = 7;
  face(out, 'stone', [F.P(c - 6.9, 28, 0), F.P(c + 6.9, 28, 0), F.P(c, 40.8, 0)], out3(F), detail ? STONE : wall(0, 0.1));
  for (const s of [-1, 1]) {
    const p = F.P(c + s * 7, 0, 0.7);
    const [a, b] = [c + s * 7 - 1.1, c + s * 7 + 1.1];
    stud(out, 'stone', F, a, b, -3, 28.4, -0.4, 2.4, STONE);
    face(out, 'stone', [F.P(a, 12, -0.4), F.P(b, 12, -0.4), F.P(b, 28.4, -0.4), F.P(a, 28.4, -0.4)], out3(F, -1), STONE);
    lathe(out, 'stone', [p[0], p[2]], [[28.4, 1.25, 1.25], [34.2, 1.25, 1.25], ...(detail ? [[34.4, 1.55, 1.55], [35, 1.2, 1.2]] : []), [43, 0.12, 0.12]], pick(detail, 4, 4, 8, 8), TRIM);
    if (detail > 1) {
      lathe(out, 'trim', [p[0], p[2]], [[42.6, 0.05, 0.05], [43, 0.4, 0.4], [43.4, 0.12, 0.12], [43.9, 0.28, 0.28], [44, 0, 0]], detail > 2 ? 6 : 4, TRIM);
      for (const [y, d] of [[13.4, 0.35], [21.5, 0.3]]) stud(out, 'trim', F, c + s * 7 - 1.25, c + s * 7 + 1.25, y, y + 0.6, -0.4, 2.4 + d, TRIM, { bottom: true });
      if (detail > 2) for (const i of range(4)) pinnacle(out, [p[0] + Math.cos((i + 0.5) * Math.PI / 2) * 1.35, p[2] + Math.sin((i + 0.5) * Math.PI / 2) * 1.35], 0.16, 34.6, 36.6, 2);
    }
  }
  const R = 5.35,
    y = 20.4,
    n = pick(detail, 6, 8, 16, 24);
  pane(out, 'glass', F, ring(c, y, R, R, n), 0.08, GLASS);
  if (!detail) return;
  // Portal, glazed arcade under the rose, roundel in the gable.
  const line = (h, e) => arch(c, h, 0, 4.7, h * 1.12 + e, pick(detail, 1, 1, 3, 6));
  pane(out, 'trim', F, line(1.9, 0.1), 0.06, SHADE);
  flat(out, 'glass', F, c - 1.7, c + 1.7, 0.2, 4.6, 0.12, BRONZE);
  flat(out, 'glass', F, c - 5.6, c + 5.6, 10.8, 13.6, 0.08, GLASS);
  pane(out, 'trim', F, ring(c, 31.8, 2.4, 2.4, pick(detail, 6, 6, 10, 16)), 0.08, SHADE);
  if (detail < 2) return;
  hoop(out, 'trim', F, c, y, R, R, 0.35, 0.35, n, TRIM);
  hoop(out, 'trim', F, c, y, 0.75, 0.75, 0.25, 0.25, detail > 2 ? 12 : 8, TRIM);
  hoop(out, 'trim', F, c, y, 3, 3, 0.16, 0.2, n, TRIM);
  for (const i of range(12)) {
    const a = (i * Math.PI) / 6,
      spoke = (a, r, R, w) => {
        const [ca, sa] = [Math.cos(a), Math.sin(a)],
          q = (r, w) => F.P(c + ca * r - sa * w, y + sa * r + ca * w, 0.2);
        face(out, 'trim', [q(r, -w), q(R, -w), q(R, w), q(r, w)], out3(F), TRIM);
      };
    spoke(a, 0.9, R, 0.09);
    if (detail < 3) continue;
    const b = a + Math.PI / 12;
    hoop(out, 'trim', F, c + Math.cos(b) * 4.35, y + Math.sin(b) * 4.35, 0.62, 0.62, 0.14, 0.2, 8, TRIM);
    spoke(b, 3.1, 3.7, 0.07);
  }
  // Pierced corners of the rose's square.
  if (detail > 2) for (const u of [-1, 1]) for (const v of [-1, 1]) oculus(out, F, c + u * 4.65, y + v * 4.65, 0.75, 0.75, 2, { color: TRIM, glass: GLASS, rim: 0.18 });
  const k = detail > 2 ? 9 : 5;
  for (const i of range(k + 1)) flat(out, 'trim', F, c - 5.65 + (11.1 * i) / k, c - 5.45 + (11.1 * i) / k, 10.8, 13.6, 0.18, TRIM);
  for (const [a, b, d] of [[10.2, 10.8, 0.45], [13.6, 14.3, 0.45], [26.9, 27.6, 0.4], [27.6, 28.2, 0.6]]) stud(out, 'trim', F, c - 5.9, c + 5.9, a, b, 0, d, TRIM, { bottom: true, ends: false });
  // Portal rings and jamb figures.
  for (const [h, e, d] of [[2.3, 0.2, 0.3], [2.9, 0.4, 0.5], [3.5, 0.5, 0.7]]) reveal(out, 'trim', F, line(h, e), line(h - 0.42, e - 0.1), d, d - 0.22, TRIM);
  reveal(out, 'trim', F, line(3.5, 0.5), line(3.5, 0.5), 0, 0.7, TRIM);
  stud(out, 'trim', F, c - 0.2, c + 0.2, 0.2, 4.6, 0, 0.3, TRIM);
  if (detail > 2) {
    for (const s of [-1, 1]) for (const i of range(3)) figure(out, F.P(c + s * (2.15 + i * 0.5), 1.6, 0.55 + i * 0.1), 2.3, 3, { color: TRIM });
    flat(out, 'trim', F, c - 1.8, c + 1.8, 4.6, 5.3, 0.16, TRIM);
    for (const i of range(7)) {
      const a = (i * Math.PI) / 3,
        r = i ? 1.45 : 0;
      hoop(out, 'trim', F, c + Math.cos(a) * r, 31.8 + Math.sin(a) * r, 0.52, 0.52, 0.12, 0.2, 8, TRIM);
    }
  }
  hoop(out, 'trim', F, c, 31.8, 2.4, 2.4, 0.2, 0.25, detail > 2 ? 16 : 10, TRIM);
  oculus(out, F, c, 36.2, 0.8, 0.8, 2, { color: TRIM, glass: SHADE, rim: 0.2, glassSlot: 'trim' });
  raking(out, F, c, 6.9, 28, 40.7, detail);
}

/** The ring of seven round chapels, two storeys of windows. */
function chevet(out, detail) {
  const C = [0, -42.6],
    k = pick(detail, 1, 2, 4, 4),
    turn = (i) => (i * 25.7 * Math.PI) / 180,
    at = (a, r, c = C) => [c[0] + Math.sin(a) * r, c[1] - Math.cos(a) * r];
  const plan = [[-14, -40]],
    faces = [];
  for (const i of range(7)) {
    const a = turn(i - 3),
      arc = range(k + 1).map((j) => at(a + turn((j / k - 0.5) * 5), 3.45, at(a, 10.5)));
    if (!detail) { plan.push(at(a, 13.9)); continue; }
    for (let j = 0; j + 1 < arc.length; j++) faces.push([arc[j], arc[j + 1], j]);
    plan.push(...arc);
  }
  plan.push([13.8, -40]);
  extrude(out, 'stone', plan.slice().reverse(), -4, 12.4, wall(detail, 0.2), flatRoof);
  if (!detail) return;
  for (const [a, b, j] of faces) {
    const F = wallFace(b, a),
      c = F.length / 2;
    if (detail < 2) { pane(out, 'glass', F, arch(c, 0.8, 4.6, 9.2, 0.8, 1), 0.08, GLASS); continue; }
    if (j !== 1 && j !== 2) continue;
    win(out, F, c, 4.6, 1.15, 5.4, detail, { head: 'round', color: TRIM, glass: GLASS, frame: 0.18, bars: [0, 3], bar: SHADE });
    win(out, F, c, -0.7, 1.05, 2.7, Math.min(detail, 2), { head: 'round', color: TRIM, glass: VOID, frame: 0.2 });
  }
  if (detail < 2) return;
  const line = plan.slice(1, -1).reverse().filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1.2);
  sweep(out, 'trim', line, [[0, 2.9], [0.22, 3], [0.22, 3.3], [0, 3.4]], TRIM, { closed: false });
  parapet(out, line, 12.4, 2, 1);
  // Shafts between the windows, fins between the chapels.
  for (const i of range(7)) lathe(out, 'trim', at(turn(i - 3), 13.95), [[-3, 0.3, 0.3], [11.7, 0.3, 0.3]], detail > 2 ? 6 : 4, TRIM);
  for (const i of range(6)) {
    const a = turn(i - 2.5);
    stud(out, 'stone', facade(C, [Math.sin(a), -Math.cos(a)]), 10, 13.9, -4, 11.8, -0.4, 0.4, STONE);
  }
}

/** Round-arched doorway with stepped rings. */
function portal(out, F, u, half, spring, door, detail, color) {
  const n = pick(detail, 2, 2, 4, 7),
    line = (h) => arch(u, h, 0.9, spring, h, n);
  if (detail < 2) {
    pane(out, 'trim', F, line(half - 0.3), 0.06, mix(TRIM, SHADE, 0.6));
    flat(out, 'glass', F, u - door / 2, u + door / 2, 0.9, spring - 0.1, 0.12, color);
    return;
  }
  pane(out, 'trim', F, line(half - 1.2), 0.05, mix(TRIM, SHADE, 0.75));
  flat(out, 'glass', F, u - door / 2, u + door / 2, 0.9, spring - 0.15, 0.1, color);
  stud(out, 'trim', F, u - half + 1.2, u + half - 1.2, spring - 0.15, spring + 0.25, 0, 0.2, TRIM, { bottom: true });
  const rings = detail > 2 ? 3 : 2,
    w = 1.2 / rings;
  for (const i of range(rings)) {
    const h = half - 1.2 + w * (i + 1),
      d = 0.15 + ((i + 1) * 0.45) / rings;
    reveal(out, 'trim', F, line(h), line(h - w * 0.62), d, d, TRIM);
    reveal(out, 'trim', F, line(h - w * 0.62), line(h - w), d, d - 0.14, SHADE);
  }
  reveal(out, 'trim', F, line(half), line(half), 0, 0.6, TRIM);
  if (detail < 3) return;
  for (const i of range(5)) figure(out, F.P(u + (i - 2) * (half - 1.3) * 0.38, spring + 0.25, 0.14), i === 2 ? 1.5 : 1, 2, { color: TRIM });
  flat(out, 'glass', F, u - 0.04, u + 0.04, 0.9, spring - 0.15, 0.13, rgb('33241d'));
}

/** The west block with its four buttresses, three portals and the clock rose. */
function west(out, detail) {
  const w = detail ? FRONT : mix(FRONT, GLASS, 0.14),
    walls = rect(-14.9, 43.8, 14.8, 54.5),
    F = facade([0, 54.3], [1, 0]),
    c4 = [-13.35, -4.9, 5.1, 13.15];
  block(out, 'stone', -14.7, 39.4, 14.6, 54.3, -3, 24.6, w, flatRoof);
  sweepWall(out, walls, 24.6, detail > 1 ? 26.2 : 27, w);
  if (!detail) {
    for (const u of c4) stud(out, 'stone', F, u - 1.1, u + 1.1, -3, 26.6, -0.6, 1.7, w);
    return;
  }
  if (detail > 1) for (const i of range(4)) {
    const G = wallFace(walls[i], walls[(i + 1) % 4]),
      m = Math.round(G.length / 2.95);
    for (const j of range(m)) stud(out, 'stone', G, (j + 0.18) * (G.length / m), (j + 0.82) * (G.length / m), 26.2, 27.2, -0.6, 0, FRONT);
    stud(out, 'trim', G, 0, G.length, 24.1, 24.6, 0, 0.3, TRIM, { bottom: true });
  }
  const n = pick(detail, 4, 6, 8, 12);
  for (const u of c4) {
    stud(out, 'stone', F, u - 1.25, u + 1.25, -3, 17.8, 0, 2, FRONT);
    stud(out, 'stone', F, u - 1, u + 1, 17.8, 24.4, 0, 1.3, FRONT);
    lathe(out, 'stone', [u, 54.6], [[24.2, 1.45, 1.45], [27.6, 1.45, 1.45]], n, FRONT);
    if (detail < 2) continue;
    stud(out, 'trim', F, u - 1.4, u + 1.4, 17.7, 18.4, 0, 2.15, TRIM, { bottom: true });
    stud(out, 'trim', F, u - 1.15, u + 1.15, 24, 24.6, 0, 1.5, TRIM, { bottom: true });
    pane(out, 'trim', F, arch(u, 0.42, 18.8, 23, 0.42, 3), 1.36, SHADE);
  }
  // Drums at the corners of the block.
  for (const x of [-15.5, 15.4]) for (const z of [45, 53]) {
    block(out, 'stone', x - 0.95, z - 0.95, x + 0.95, z + 0.95, -3, detail > 1 ? 24.4 : 27, FRONT);
    if (detail > 1) lathe(out, 'stone', [x, z], [[23.9, 1.25, 1.25], [24.4, 1.4, 1.4], [26.9, 1.4, 1.4]], n, FRONT);
  }
  // Middle bay: door, great window, clock rose.
  portal(out, F, 0, 3.7, 5.4, 3.2, detail, DOOR);
  roundWindow(out, F, 0, 10.4, 2.4, 5.6, detail, 0.75);
  const m = pick(detail, 8, 8, 12, 24);
  pane(out, 'glass', F, ring(0, 21, 1.85, 1.85, m), 0.1, GLASS);
  hoop(out, 'trim', F, 0, 21, 1.85, 1.85, 0.42, detail > 1 ? 0.3 : 0.12, m, GOLD);
  if (detail > 1) {
    hoop(out, 'trim', F, 0, 21, 2.3, 2.3, 0.5, 0.42, m, TRIM);
    hoop(out, 'trim', F, 0, 21, 0.35, 0.35, 0.2, 0.24, 8, TRIM);
    for (const i of range(12)) {
      const a = (i * Math.PI) / 6,
        q = (r, v) => F.P(Math.cos(a) * r - Math.sin(a) * v, 21 + Math.sin(a) * r + Math.cos(a) * v, 0.17);
      if (detail > 2 || i % 2 === 0) face(out, 'trim', [q(0.5, -0.05), q(1.8, -0.05), q(1.8, 0.05), q(0.5, 0.05)], out3(F), TRIM);
    }
    for (const [y, Y] of [[9.7, 10.2], [17.5, 18]]) stud(out, 'trim', F, -3.6, 3.8, y, Y, 0, 0.45, TRIM, { bottom: true, ends: false });
    for (const u of [-3, 3.1]) pane(out, 'trim', F, arch(u, 0.72, 10.4, 14.8, 0.95, 3), 0.06, mix(FRONT, SHADE, 0.35));
  }
  // Side bays.
  for (const c of [-9.15, 9.05]) {
    portal(out, F, c, 2.8, 4.9, 2.2, detail, c < 0 ? rgb('8a5f36') : BRONZE);
    roundWindow(out, F, c, 8.5, 1.25, 2.8, detail, 0.4);
    for (const u of [-1.47, 1.47]) roundWindow(out, F, c + u, 14.6, 1.1, 5.9, detail, 0.35);
    if (detail < 2) continue;
    for (const u of [-1.75, 1.75]) pane(out, 'trim', F, arch(c + u, 0.8, 8.7, 11, 0.8, 3), 0.06, mix(FRONT, SHADE, 0.35));
    stud(out, 'trim', F, c - 2.85, c + 2.85, 13.2, 14.1, 0, 0.2, TRIM, { bottom: true, ends: false });
    for (const i of range(4)) {
      const u = c + (i - 1.5) * 1.4;
      pane(out, 'trim', F, arch(u, 0.55, 21.7, 23.4, 0.55, 3), 0.06, mix(FRONT, SHADE, 0.5));
      figure(out, F.P(u, 21.8, 0.22), 1.9, detail, { color: TRIM });
    }
  }
  for (const G of [toWest(14.6, 45.8, 52), toEast(-14.7, 45.8, 52)]) {
    roundWindow(out, G, 3.1, 14.8, 1.4, 5.4, detail, 0.4);
    roundWindow(out, G, 3.1, 6.6, 1.3, 3, detail, 0.4);
  }
  // Landing and steps before the doors.
  block(out, 'trim', -15.6, 54, 15.6, 58.4, -1.5, 0.95, TRIM);
  stairs(out, 'trim', F, -15.6, 15.6, 0, 0.95, 4.1, 5.7, pick(detail, 1, 1, 3, 5), TRIM);
}

/** The gable of the nave over the west block. */
function gable(out, detail) {
  const F = facade([0.1, 39.7], [1, 0]);
  block(out, 'stone', -7.2, 38.9, 7.4, 39.7, 24, 28.2, STONE);
  face(out, 'stone', [F.P(-7.1, 28, 0), F.P(7.1, 28, 0), F.P(0, 40.9, 0)], [0, 0, 1], STONE);
  if (!detail) return;
  const n = pick(detail, 1, 2, 3, 5),
    inner = arch(0, 3.3, 24.7, 27.4, 3.3, n);
  pane(out, 'glass', F, inner, 0.08, GLASS);
  if (detail < 2) return;
  reveal(out, 'trim', F, arch(0, 3.8, 24.7, 27.4, 3.8, n), inner, 0.3, 0.3, TRIM);
  for (const i of range(5)) {
    const a = ((i + 1) * Math.PI) / 6,
      q = (r, v) => F.P(Math.cos(a) * r - Math.sin(a) * v, 27 + Math.sin(a) * r + Math.cos(a) * v, 0.16);
    face(out, 'trim', [q(0.9, -0.08), q(3.5, -0.08), q(3.5, 0.08), q(0.9, 0.08)], [0, 0, 1], TRIM);
  }
  oculus(out, F, 0, 34, 0.85, 0.85, 2, { color: TRIM, glass: SHADE, rim: 0.25 });
  raking(out, F, 0, 7.2, 28, 40.9, detail);
}

/** The south tower: two belfry storeys, balustrade, slate roof and bell cage. */
function southTower(out, detail) {
  const [x0, z0, x1, z1] = [4.5, 44.3, 14, 54.3],
    [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2],
    w = detail ? FRONT : mix(FRONT, VOID, 0.2);
  block(out, 'stone', x0, z0, x1, z1, 24, 46.8, w, flatRoof);
  lathe(out, 'stone', [x0 + 0.2, z0 + 0.4], [[24, 1.35, 1.35], [43.4, 1.35, 1.35]], pick(detail, 5, 6, 10, 14), w);
  const at = (h, y) => rect(x - h, z - h, x + h, z + h).map(([a, b]) => [a, y, b]),
    [A, B] = [at(4.4, 46.8), at(1.05, 53.4)];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    face(out, 'slate', [A[i], A[j], B[j], B[i]], [A[i][0] + A[j][0] - 2 * x, 3, A[i][2] + A[j][2] - 2 * z], SLATE);
  }
  if (detail < 2) block(out, 'slate', x - 0.95, z - 0.95, x + 0.95, z + 0.95, 53.4, 55.6, SLATE);
  else {
    block(out, 'slate', x - 1.15, z - 1.15, x + 1.15, z + 1.15, 53.3, 53.7, SLATE, { bottom: true });
    for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) block(out, 'slate', x + a - 0.14, z + b - 0.14, x + a + 0.14, z + b + 0.14, 53.7, 55.7, SLATE, { top: false });
    lathe(out, 'slate', [x, z], [[54.1, 0.55, 0.55], [54.9, 0.35, 0.35], [55.2, 0, 0]], 6, rgb('4d5a4f'));
    block(out, 'slate', x - 1.05, z - 1.05, x + 1.05, z + 1.05, 55.7, 55.95, SLATE, { bottom: true });
  }
  lathe(out, 'slate', [x, z], [[detail < 2 ? 55.6 : 55.9, 1.3, 1.3], [57.2, 0.12, 0.12], [59.2, 0.04, 0.04]], 4, SLATE);
  if (!detail) return;
  for (const [i, F] of [toFront(z1, x0, x1), toBack(z0, x0, x1), toWest(x1, z0, z1), toEast(x0, z0, z1)].entries()) {
    const c = F.length / 2,
      low = i ? 28.6 : 27.4;
    for (const [u, y, a, h] of [[-1.4, low, 1.45, 34.4 - low], [1.4, low, 1.45, 34.4 - low], [-1.85, 36.8, 1.25, 7], [0, 36.8, 1.25, 7], [1.85, 36.8, 1.25, 7]]) {
      if (detail < 2) { flat(out, 'glass', F, c + u - a / 2, c + u + a / 2, y, y + h, 0.1, LOUVRE); continue; }
      win(out, F, c + u, y, a, h, detail, { head: 'round', color: TRIM, glass: VOID, frame: 0.22, depth: 0.25, bars: [0, 0], sill: false });
      if (detail > 2) for (const k of range(4)) flat(out, 'glass', F, c + u - a / 2, c + u + a / 2, y + 0.5 + (k * (h - 1.2)) / 4, y + 1.2 + (k * (h - 1.2)) / 4, 0.14, LOUVRE);
    }
    if (detail > 1) for (const [y, Y, d] of [[35.2, 35.8, 0.35], [44.9, 45.5, 0.3]]) stud(out, 'trim', F, 0, F.length, y, Y, 0, d, TRIM, { bottom: true });
  }
  if (detail < 2) return;
  const R = rect(x0 - 0.35, z0 - 0.35, x1 + 0.35, z1 + 0.35);
  sweep(out, 'trim', R, [[-0.35, 45.9], [0.15, 46.4], [0.15, 46.85], [-0.35, 46.85]], TRIM);
  if (detail > 2) balustrade(out, R, 46.8, 1, 3, { closed: true, color: TRIM, dark: SHADE, thick: 0.25, step: 1.05, every: 4 });
  else sweep(out, 'trim', R, [[0, 46.8], [0, 47.8], [-0.25, 47.8], [-0.25, 46.8]], TRIM);
  for (const p of rect(x0, z0, x1, z1)) lathe(out, 'stone', p, [[27, 0.62, 0.62], [46.2, 0.62, 0.62], [46.4, 0.95, 0.95], [48, 0.95, 0.95]], detail > 2 ? 10 : 6, FRONT);
  // Stump of the north tower: a low walled square.
  sweepWall(out, rect(-14.3, 44.6, -3.9, 54.2), 24.6, 25.9, FRONT);
}

function build(out, detail) {
  body(out, detail);
  flyers(out, detail);
  corners(out, detail);
  roseFront(out, facade([-21.1, -22.2], [0, 1]), detail);
  roseFront(out, facade([21.4, -8.2], [0, -1]), detail);
  chevet(out, detail);
  west(out, detail);
  gable(out, detail);
  southTower(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'copper', 'slate', 'trim', 'glass'] });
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
