/**
 * Château de Villandry: three wings of white tuffeau round a court open to the Loire plain, standing in their moat
 * beside a square 14th-century keep, among the terraced gardens Joachim Carvallo laid out again after 1906: nine
 * squares of box and vegetables beside the moat, the clipped ornamental garden under the keep, the hedged salons above.
 *
 * Frame (footprint.json): +Z looks south-southeast down the length of the gardens, the court opens toward -Z.
 * Y = 0 is the moat; the potager lies 0.9 m above it, the court and the ornamental garden 3.4 m, the esplanade
 * 11.6 m. Plan from the mapped outline and the IGN orthophoto, heights from IGN LiDAR HD, storeys, dormers and beds
 * read from photographs (reference-observations.json). One recipe draws all four levels (0 skyline to 3 closeup).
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
  paving: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  green: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  water: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.14 },
  joinery: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const STONE = rgb('ddd6c6'),
  WHITE = rgb('e6e1d5'),
  PALE = rgb('e4decf'),
  WARM = rgb('c2b8a2'),
  SHADE = rgb('a0957f'),
  OLD = rgb('beb39c'),
  RENDER = rgb('ddd0bd'),
  QUAY = rgb('a59a85'),
  WET = rgb('8a8271'),
  DARK = rgb('37352f');
const SLATE = rgb('5d6670'),
  CONE = rgb('6d7278'),
  TILE = rgb('a8674a'),
  GLASS = rgb('4d5a66'),
  FRAME = rgb('dcd9d0'),
  WOOD = rgb('83786a');
const GRAVEL = rgb('cdbb9c'),
  SETT = rgb('b7aa98'),
  WATER = rgb('56675a'),
  BOX = rgb('5f7347'),
  YEW = rgb('485a3c'),
  LAWN = rgb('828f5e'),
  VINE = rgb('6f8352'),
  SOIL = rgb('7a6a58'),
  LEAF = rgb('87985f'),
  DEEP = rgb('506247'),
  PLUM = rgb('5c4653'),
  RED = rgb('9c4f49'),
  PINK = rgb('b08891'),
  LAVENDER = rgb('817b93'),
  GOLD = rgb('bc9f5c'),
  EARTH = rgb('80604f');

// --------------------------------------------------------------------------------------------- levels and walls

const [FOOT, POT, FORE, ISLE, COURT, TERRACE, EAVE] = [-3, 0.9, 1.45, 1.65, 3.4, 11.6, 13.9];
const WEST = wallFace([-22.9, -28.1], [-23.35, 3.4]),
  WCOURT = wallFace([-11.23, -1.44], [-13.92, -28.7]),
  WNORTH = wallFace([-13.92, -28.7], [-22.9, -28.1]),
  ECOURT = wallFace([4.4, -32.65], [8.2, -6]),
  ENORTH = wallFace([13.1, -34], [4.4, -32.65]),
  EEAST = wallFace([19, 1.5], [15.1, -26]),
  MCOURT = wallFace([8.2, -6], [-11.23, -1.44]),
  GARDEN = wallFace([-14.2, 8.55], [14.2, 2.75]);
/** Distance along WEST for a plan z. */
const wz = (z) => z + 28.1;

// ---------------------------------------------------------------------------------------------- castle pieces

/** A stone cross window: white joinery, a cross, a molded frame, and thin pilasters beside it where asked. */
function croisee(out, F, u, low, w, h, detail, { d = 0, cross = true, posts = false, sill = true, round = false } = {}) {
  const [a, b, y, Y] = [u - w / 2, u + w / 2, low, low + h];
  if (detail < 2) return flat(out, 'glass', F, a, b, y, Y, d + 0.12, GLASS);
  const bar = h * 0.6;
  flat(out, 'glass', F, a, b, y, Y, d + 0.05, GLASS);
  const t = detail > 2 ? 0.075 : 0.09;
  if (cross) {
    flat(out, 'trim', F, u - t, u + t, y, Y, d + 0.15, PALE);
    flat(out, 'trim', F, a, b, y + bar - t, y + bar + t, d + 0.16, PALE);
  }
  if (detail < 3) return;
  const cells = cross ? [[a, u - t], [u + t, b]] : [[a, b]];
  for (const [p, q] of cells) {
    const m = (p + q) / 2;
    for (const [e, f] of [[p, p + 0.06], [q - 0.06, q], ...(q - p > 0.4 ? [[m - 0.03, m + 0.03]] : [])]) flat(out, 'joinery', F, e, f, y, Y, d + 0.1, FRAME);
    for (const v of [0.02, 0.21, 0.4, cross ? 0.8 : 0.6, 0.97]) flat(out, 'joinery', F, p + 0.06, q - 0.06, y + h * v - 0.03, y + h * v + 0.03, d + 0.09, FRAME);
  }
  const line = (e) => [[a - e, y], [a - e, Y + e], [b + e, Y + e], [b + e, y]];
  reveal(out, 'trim', F, line(0.16), line(0), d + 0.17, d + 0.17, PALE);
  reveal(out, 'trim', F, line(0), line(0), d + 0.17, d + 0.05, SHADE);
  reveal(out, 'trim', F, line(0.16), line(0.16), d, d + 0.17, PALE);
  if (sill) stud(out, 'trim', F, a - 0.3, b + 0.3, y - 0.18, y, d, d + 0.28, WARM, { bottom: true });
  if (posts) for (const s of [-1, 1]) pilaster(out, F, u + s * (w / 2 + 0.36), 0.14, y - 0.1, Y + 0.32, d + 0.18, 3, { color: PALE, tip: WARM, cap: 0.4, base: 0.2, deep: d });
}

/** A gable outline as [height, half width] steps, drawn as a slab with closed edges. */
function scroll(out, F, u, steps, d, back, detail, color) {
  for (let i = 0; i + 1 < steps.length; i++) {
    const [[y, a], [Y, b]] = [steps[i], steps[i + 1]];
    face(out, 'trim', [F.P(u - a, y, d), F.P(u + a, y, d), F.P(u + b, Y, d), F.P(u - b, Y, d)], out3(F), color);
    if (detail < 2) continue;
    face(out, 'trim', [F.P(u - a, y, back), F.P(u + a, y, back), F.P(u + b, Y, back), F.P(u - b, Y, back)], out3(F, -1), color);
    for (const s of [-1, 1]) face(out, 'trim', [F.P(u + s * a, y, d), F.P(u + s * b, Y, d), F.P(u + s * b, Y, back), F.P(u + s * a, y, back)], [F.along[0] * s, 0.5, F.along[1] * s], color);
  }
}

/** A small baluster pinnacle. */
const spike = (out, F, u, d, y, h, detail) => {
  const at = F.P(u, 0, d).filter((_, j) => j !== 1);
  if (detail < 3) lathe(out, 'trim', at, [[y, 0.15, 0.15], [y + h, 0, 0]], 3, WARM);
  else lathe(out, 'trim', at, [[y, 0.16, 0.16], [y + h * 0.3, 0.07, 0.07], [y + h * 0.5, 0.15, 0.15], [y + h * 0.66, 0.06, 0.06], [y + h * 0.8, 0.11, 0.11], [y + h, 0, 0]], 4, WARM);
};

/** A carved stone dormer on the wall line: cross window, entablature, curved gable with its shield and spikes. */
function dormer(out, F, u, detail, { w = 2.45, eave = EAVE, deep = 3.4 } = {}) {
  const d = 0.06,
    [a, b, Y, top] = [u - w / 2, u + w / 2, eave + 3.2, eave + 5.45];
  const cheeks = (y, h, e) => {
    for (const s of [-1, 1]) face(out, 'slate', [F.P(u + s * (w / 2 + e), y, d - 0.3), F.P(u, h, d - 0.3), F.P(u, h, -deep), F.P(u + s * (w / 2 + e), y, -deep)], UP, SLATE);
  };
  if (detail < 1) {
    return stud(out, 'trim', F, a + 0.2, b - 0.2, eave, Y + 0.7, -2.8, d, PALE);
  }
  stud(out, 'trim', F, a, b, eave - 0.1, Y, -2.4, d, PALE, { top: false });
  croisee(out, F, u, eave + 0.25, w * 0.62, 2.35, detail, { d, sill: false });
  cheeks(Y - 0.1, Y + 1.55, 0.08);
  if (detail < 2) {
    scroll(out, F, u, [[Y, w * 0.45], [Y + 0.9, w * 0.2], [top, w * 0.1]], d + 0.05, d - 0.3, detail, PALE);
    return tri(out, 'trim', F.P(b, Y, d - 0.3), F.P(a, Y, d - 0.3), F.P(u, Y + 1.55, d - 0.3), PALE);
  }
  stud(out, 'trim', F, a - 0.22, b + 0.22, Y - 0.16, Y + 0.1, -1.7, d + 0.3, PALE, { bottom: true });
  const g = Y + 0.1,
    e = d + 0.12;
  scroll(out, F, u, detail > 2 ? [[g, w * 0.44], [g + 0.3, w * 0.36], [g + 0.7, w * 0.25], [g + 1.15, w * 0.19], [g + 1.5, w * 0.17]] : [[g, w * 0.44], [g + 0.6, w * 0.26], [g + 1.5, w * 0.17]], e, d - 0.35, detail, PALE);
  stud(out, 'trim', F, u - w * 0.22, u + w * 0.22, g + 1.5, g + 1.66, d - 0.38, e + 0.1, WARM, { bottom: detail > 2 });
  for (const s of [-1, 1]) spike(out, F, u + s * w * 0.46, d - 0.08, g, 1.35, detail);
  spike(out, F, u, d - 0.05, g + 1.66, 0.85, detail);
  if (detail < 3) return;
  for (const s of [-1, 1]) {
    spike(out, F, u + s * w * 0.16, d - 0.05, g + 1.66, 0.6, 2);
    pane(out, 'trim', F, ring(u + s * w * 0.33, g + 0.62, 0.2, 0.2, 7), d + 0.02, WARM);
    pilaster(out, F, u + s * (w / 2 - 0.2), 0.15, eave + 0.05, Y - 0.2, d + 0.1, 3, { color: PALE, tip: WARM, cap: 0.42, base: 0.22, deep: d });
  }
  pane(out, 'trim', F, ring(u, g + 0.62, 0.4, 0.42, 9), e + 0.05, WARM);
  pane(out, 'trim', F, ring(u, g + 0.62, 0.2, 0.25, 7), e + 0.1, SHADE);
  stud(out, 'trim', F, a - 0.05, b + 0.05, Y - 0.62, Y - 0.5, d, d + 0.14, PALE, { bottom: true });
  // The tile ridge that runs back into the roof.
  stud(out, 'slate', F, u - 0.13, u + 0.13, Y + 1.45, Y + 1.72, -2.5, d - 0.32, TILE);
}

/** A stone chimney with a molded head. */
function chimney(out, x, z, hx, hz, y, Y, detail) {
  block(out, 'trim', x - hx, z - hz, x + hx, z + hz, y, Y - (detail > 1 ? 0.45 : 0), OLD);
  if (detail < 2) return;
  block(out, 'trim', x - hx - 0.12, z - hz - 0.12, x + hx + 0.12, z + hz + 0.12, Y - 0.45, Y - 0.12, OLD, { bottom: true });
  block(out, 'trim', x - hx + 0.05, z - hz + 0.05, x + hx - 0.05, z + hz - 0.05, Y - 0.12, Y, SHADE);
  if (detail > 2) block(out, 'trim', x - hx - 0.08, z - hz - 0.08, x + hx + 0.08, z + hz + 0.08, Y - 1.9, Y - 1.72, WARM, { bottom: true });
}

/** A lead finial. */
function finial(out, x, z, y, Y, detail) {
  const h = Y - y;
  if (detail < 1) return;
  if (detail < 3) return lathe(out, 'trim', [x, z], [[y - 0.3, 0.2, 0.2], [Y, 0, 0]], 3, SHADE);
  lathe(out, 'trim', [x, z], [[y - 0.3, 0.26, 0.26], [y + h * 0.15, 0.1, 0.1], [y + h * 0.3, 0.2, 0.2], [y + h * 0.42, 0.07, 0.07], [y + h * 0.6, 0.15, 0.15], [y + h * 0.72, 0.05, 0.05], [y + h * 0.84, 0.12, 0.12], [Y, 0, 0]], 5, SHADE);
}

/** A steep hipped roof over a four-sided pavilion, flared at the eaves: its short ridge runs from p to q. */
function hipped(out, plan, y, p, q, Y, detail) {
  const [r0, r1] = [offset(plan, 0.5), offset(plan, -0.9)],
    at = (r, i, h) => [r[i][0], h, r[i][1]];
  const [P, Q] = [[p[0], Y, p[1]], [q[0], Y, q[1]]];
  const e = y + 1.45;
  const mid = [plan.reduce((s, v) => s + v[0] / 4, 0), plan.reduce((s, v) => s + v[1] / 4, 0)];
  for (const i of range(4)) {
    const j = (i + 1) % 4,
      dir = [(plan[i][0] + plan[j][0]) / 2 - mid[0], 3, (plan[i][1] + plan[j][1]) / 2 - mid[1]];
    const tops = [[P, Q], [Q], [Q, P], [P]][i],
      base = detail ? r1 : r0,
      h = detail ? e : y;
    face(out, 'slate', [at(base, i, h), at(base, j, h), ...tops.slice().reverse()], dir, SLATE);
    if (detail) face(out, 'slate', [at(r0, i, y), at(r0, j, y), at(r1, j, e), at(r1, i, e)], dir, SLATE);
  }
  finial(out, p[0], p[1], Y, Y + 2, detail);
  finial(out, q[0], q[1], Y, Y + 1.8, detail);
}

/** One roof slope, flared at the eaves, from the wall line a→b (outside on the right) up to the ridge p→q. */
function slope(out, a, b, p, q, y, Y, detail) {
  const F = wallFace(a, b),
    dir = [F.normal[0], 1, F.normal[1]];
  const at = (u, h, d) => F.P(u, h, d);
  const [P, Q] = [[p[0], Y, p[1]], [q[0], Y, q[1]]],
    L = F.length;
  if (!detail) return face(out, 'slate', [at(0, y, 0.45), at(L, y, 0.45), Q, P], dir, SLATE);
  face(out, 'slate', [at(0, y, 0.45), at(L, y, 0.45), at(L, y + 1.1, -0.65), at(0, y + 1.1, -0.65)], dir, SLATE);
  // Two triangles: the ridge is not quite parallel to the wall.
  face(out, 'slate', [at(0, y + 1.1, -0.65), at(L, y + 1.1, -0.65), Q], dir, SLATE);
  face(out, 'slate', [at(0, y + 1.1, -0.65), Q, P], dir, SLATE);
}

/** String courses and the main cornice along one wall. */
function bands(out, F, a, b, detail, ys, eave = EAVE) {
  if (detail < 1) return;
  stud(out, 'trim', F, a, b, eave - 0.35, eave, 0, 0.38, PALE, { bottom: detail > 1 });
  if (detail < 2) return;
  for (const y of ys) stud(out, 'trim', F, a, b, y, y + 0.2, 0, 0.17, PALE, { bottom: true });
  if (detail > 2) stud(out, 'trim', F, a, b, eave - 1.25, eave - 1.08, 0, 0.14, PALE, { bottom: true });
}

/** The open arcade under a court front: arches with pilastered piers on pedestals, a vaulted walk behind. */
function arcade(out, F, arches, detail) {
  const [y, Y] = [COURT, 8.45];
  if (detail < 2) {
    for (const [u, half] of arches) pane(out, 'glass', F, detail ? arch(u, half, y, 7.75 - half, half, 3) : [[u - half, y], [u - half, 7.5], [u + half, 7.5], [u + half, y]], 0.12, DARK);
    return;
  }
  const edge = [0.02, ...arches.slice(1).map(([u, h], i) => (arches[i][0] + arches[i][1] + u - h) / 2), F.length - 0.02];
  arches.forEach(([u, half], i) => {
    const line = arch(u, half, y, 7.75 - half, half, detail > 2 ? 10 : 4);
    pierced(out, 'stone', F, edge[i], edge[i + 1], y, Y, line, 0, WHITE);
    reveal(out, 'stone', F, line, line, 0, -0.75, STONE);
    if (detail < 3) return;
    pierced(out, 'stone', F, edge[i], edge[i + 1], y, Y, line, -0.75, STONE, true);
    const over = arch(u, half + 0.2, 7.75 - half, 7.75 - half, half + 0.2, 10).slice(1, -1),
      under = arch(u, half, 7.75 - half, 7.75 - half, half, 10).slice(1, -1);
    reveal(out, 'trim', F, over, under, 0.12, 0.12, PALE);
    reveal(out, 'trim', F, over, over, 0, 0.12, PALE);
    reveal(out, 'trim', F, under, under, 0.12, 0, SHADE);
    stud(out, 'trim', F, u - 0.14, u + 0.14, 7.68, 8.1, 0, 0.24, WARM, { bottom: true });
  });
  // The piers: pedestal, pilaster, impost.
  const piers = arches.slice(1).map(([u, h], i) => [(arches[i][0] + arches[i][1] + u - h) / 2, (u - h - arches[i][0] - arches[i][1]) / 2]);
  for (const [u, half] of piers) {
    stud(out, 'trim', F, u - half - 0.12, u + half + 0.12, y, y + 1.05, -0.86, 0.26, OLD);
    if (detail > 2) stud(out, 'trim', F, u - half - 0.2, u + half + 0.2, y + 1.05, y + 1.2, -0.92, 0.34, WARM, { bottom: true });
    pilaster(out, F, u, 0.17, y + (detail > 2 ? 1.2 : 1.05), 8.3, 0.15, detail, { color: PALE, tip: WARM, cap: 0.5, base: 0.25 });
    if (detail > 2) for (const s of [-1, 1]) stud(out, 'trim', F, u + s * (half - 0.02) - 0.1, u + s * (half - 0.02) + 0.1, 6.45, 6.62, -0.8, 0.1, WARM, { bottom: true });
  }
}

// ---------------------------------------------------------------------------------------------- castle

const WEST_BAYS = [-24.4, -17.5, -13.3, -9.2, -3.8, 1.75].map(wz),
  WC_BAYS = [2.2, 6.8, 11.5, 16.1, 22.6],
  EC_BAYS = [4.1, 10.6, 15.2, 19.9, 24.5];
const W_ARCHES = [[2.2, 0.8], [4.5, 0.8], [6.8, 0.8], [9.15, 0.8], [11.5, 0.8], [13.8, 0.8], [16.1, 0.85], [19.35, 1.15], [22.6, 1.1], [25.6, 1.1]];
const E_ARCHES = [[1.6, 0.95], [4.1, 0.95], [7.35, 1.1], [10.6, 0.85], [12.9, 0.8], [15.2, 0.8], [17.55, 0.8], [19.9, 0.8], [22.2, 0.8], [24.5, 0.8]];

function wings(out, detail) {
  const W = [[-22.9, -28.1], [-23.35, 3.4], [-10.9, 2], [-11.23, -1.44], [-13.92, -28.7]],
    E = [[4.4, -32.65], [8.2, -6], [9, -0.5], [19, 1.5], [15.1, -26], [14.2, -26], [13.1, -34]],
    M = [[-14.5, -0.66], [-14.2, 8.55], [14.2, 2.75], [17.5, -1.5], [15, -7], [8.2, -6]];
  if (detail < 2) for (const p of [W, E]) extrude(out, 'stone', p, FOOT, EAVE, WHITE);
  else {
    extrude(out, 'stone', [[-22.9, -28.1], [-23.35, 3.4], [-14, 3], [-14.41, -1.13], [-17.1, -28.49]], FOOT, 8.6, WHITE);
    extrude(out, 'stone', W, 8.45, EAVE, WHITE, { bottom: true });
    extrude(out, 'stone', [[7.55, -33.14], [11.35, -6.3], [11.5, -0.5], [19, 1.5], [15.1, -26], [14.2, -26], [13.1, -34]], FOOT, 8.6, WHITE);
    extrude(out, 'stone', E, 8.45, EAVE, WHITE, { bottom: true });
    // The ends of the arcaded walks.
    for (const [F, a, b] of [[WNORTH, 0, 3.4], [ENORTH, F_END - 3.4, F_END]]) {
      stud(out, 'stone', F, a, b, FOOT, 8.45, -0.7, 0, WHITE, { top: false });
      flat(out, 'stone', F, a, b, COURT, 8.45, -0.7, STONE);
      face(out, 'stone', [F.P(a, COURT, -0.7), F.P(b, COURT, -0.7), F.P(b, 8.45, -0.7), F.P(a, 8.45, -0.7)], out3(F, -1), STONE);
    }
  }
  extrude(out, 'stone', M, 0, EAVE, WHITE);
  stud(out, 'stone', GARDEN, 0, GARDEN.length, EAVE, 15.6, -1.4, 0, WHITE, { top: false });
  stud(out, 'stone', EEAST, 1.5, EEAST.length, EAVE, 15.9, -1.4, 0, WHITE, { top: false });
  arcade(out, WCOURT, W_ARCHES, detail);
  arcade(out, ECOURT, E_ARCHES, detail);
}
const F_END = ENORTH.length;

function fronts(out, detail) {
  const posts = detail > 2;
  // Moat front of the west wing: a base in the water, two storeys, dormers.
  if (detail > 1) stud(out, 'stone', WEST, 0, WEST.length - 0.2, FOOT, 1.5, 0, 0.14, WET);
  bands(out, WEST, 0, WEST.length - 0.2, detail, [COURT, COURT + 0.95, 8.3, 8.95]);
  for (const u of WEST_BAYS) {
    croisee(out, WEST, u, 4.75, 1.7, 2.65, detail, { posts });
    croisee(out, WEST, u, 9.45, 1.7, 2.55, detail, { posts });
    dormer(out, WEST, u, detail, u > 28 ? { w: 1.9 } : {});
  }
  // Both ends toward the forecourt.
  for (const [F, u] of [[WNORTH, 4.5], [ENORTH, 4.4]]) {
    bands(out, F, 0, F.length, detail, [COURT + 0.95, 8.3, 8.95]);
    croisee(out, F, u, 4.75, 1.7, 2.65, detail, { posts });
    croisee(out, F, u, 9.45, 1.7, 2.55, detail, { posts });
    dormer(out, F, u, detail);
    if (posts) for (const v of [0.25, F.length - 0.25]) for (const [y, Y] of [[COURT + 1.15, 8.3], [9.15, 12.6]]) pilaster(out, F, v, 0.16, y, Y, 0.1, 3, { color: PALE, tip: WARM, cap: 0.45, base: 0.22 });
  }
  // The court.
  if (detail) for (const [F, bays, n] of [[WCOURT, WC_BAYS, 0], [ECOURT, EC_BAYS, 1], [MCOURT, [4.3, 9.9, 15.4], 2]]) {
    bands(out, F, 0, F.length, detail, [8.3, 8.95]);
    for (const u of bays) {
      croisee(out, F, u, 9.45, 1.65, 2.55, detail, { posts });
      dormer(out, F, u, detail);
    }
    if (n < 2) continue;
    if (detail > 1) stud(out, 'trim', F, 0, F.length, COURT, COURT + 0.95, 0, 0.16, OLD);
    croisee(out, F, 4.3, 4.75, 1.65, 2.75, detail, { posts });
    croisee(out, F, 15.4, 4.75, 1.65, 2.75, detail, { posts });
    croisee(out, F, 9.9, COURT + 0.1, 2, 4.1, detail, { posts, sill: false });
  }
  if (detail < 1) {
    for (const y of [12.6, 8.7, 4.3]) flat(out, 'glass', GARDEN, 3, 27, y + 0.4, y + 2.1, 0.12, rgb('9a9c98'));
    return;
  }
  // The plain garden front: three rows and a glazed door.
  stud(out, 'trim', GARDEN, 0, GARDEN.length, 15.4, 15.62, 0, 0.3, SHADE, { bottom: detail > 1 });
  for (const u of [3.8, 10, 14.7, 20.5, 26]) for (const y of [4.3, 8.7, 12.65]) if (u !== 14.7 || y > 5) croisee(out, GARDEN, u, y, 1.35, 2.35, detail);
  croisee(out, GARDEN, 14.7, COURT + 0.05, 1.3, 2.5, detail, { sill: false, cross: false });
  if (detail > 1) for (const y of [4.4, 8.8, 12.75]) croisee(out, GARDEN, 1.35, y, 0.5, 1.6, detail, { cross: false, sill: false });
  // The low front on the esplanade.
  stud(out, 'trim', EEAST, 1.5, EEAST.length, 15.65, 15.92, 0, 0.28, SHADE, { bottom: detail > 1 });
  for (const u of [8, 13, 18, 23.5]) croisee(out, EEAST, u, 12.5, 1.2, 2, detail);
}

function roofs(out, detail) {
  const ridgeW = [[-18.45, -22.6], [-17.2, 3.4]],
    ridgeE = [[10.4, -27.5], [14.9, -2.4]],
    ridgeM = [[-14, 3.2], [15.4, -2.5]];
  const [YW, YE, YM] = [20.8, 19.3, 19.9];
  slope(out, [-22.98, -19.4], [-23.35, 3.4], ridgeW[0], ridgeW[1], EAVE, YW, detail);
  slope(out, [-11, 1.2], [-13, -19.6], ridgeW[1], ridgeW[0], EAVE, YW, detail);
  slope(out, [5.6, -24.2], [8.9, -1], ridgeE[0], ridgeE[1], EAVE, YE, detail);
  slope(out, [19, 1.5], [15.1, -26], ridgeE[1], ridgeE[0], 15.9, YE, detail);
  slope(out, [-14.2, 8.55], [14.2, 2.75], ridgeM[0], ridgeM[1], 15.6, YM, detail);
  slope(out, [9.6, -6.4], [-12, -1.26], ridgeM[1], ridgeM[0], EAVE, YM, detail);
  hipped(out, [[-22.9, -28.1], [-23.05, -19], [-13, -19.4], [-13.92, -28.7]], EAVE, [-18.35, -25], [-18.2, -23.1], 23.6, detail);
  hipped(out, [[4.4, -32.65], [5.7, -23.9], [14.4, -25.3], [13.1, -34]], EAVE, [9.3, -30], [9.6, -28.2], 22.9, detail);
  for (const [x, z, Y] of [[-19.7, -18.4, 23.7], [-19.6, -13.2, 23.9], [-18.7, -6.4, 23.6]]) chimney(out, x, z, 0.55, 0.95, 17.5, Y, detail);
  chimney(out, 13.4, -24.4, 0.95, 0.5, 14, 24.2, detail);
  if (detail) chimney(out, 11.4, 0.2, 0.5, 0.9, 17, 23, detail);
  if (detail < 2) return;
  // Tile ridges, and small lucarnes on the court slopes.
  for (const [[a, b], Y] of [[ridgeW, YW], [ridgeE, YE], [ridgeM, YM]]) {
    const F = wallFace(a, b);
    stud(out, 'slate', F, 0, F.length, Y - 0.12, Y + 0.16, -0.16, 0.16, TILE, { ends: false });
    quad4(out, 'slate', F.P(F.length, Y - 0.12, -0.16), F.P(0, Y - 0.12, -0.16), F.P(0, Y + 0.16, -0.16), F.P(F.length, Y + 0.16, -0.16), TILE);
  }
  for (const [F, list] of [[MCOURT, [7.1, 12.6]], [ECOURT, [13, 17.6]]]) for (const u of list) {
    const y = 16.35;
    stud(out, 'trim', F, u - 0.42, u + 0.42, y, y + 1.15, -4, -1.7, FRAME, { top: false });
    flat(out, 'glass', F, u - 0.27, u + 0.27, y + 0.3, y + 1, -1.64, GLASS);
    const top = bowed(0.52, 0.3, detail > 2 ? 4 : 2).map(([v, h]) => [u + v, y + 1.12 + h]);
    for (let i = 0; i + 1 < top.length; i++) face(out, 'slate', [F.P(...top[i], -1.55), F.P(...top[i + 1], -1.55), F.P(...top[i + 1], -4), F.P(...top[i], -4)], UP, SLATE);
    pane(out, 'trim', F, [[u - 0.42, y + 1.1], ...top, [u + 0.42, y + 1.1]], -1.6, FRAME);
  }
}

const KEEP = (n) => [[-24.3, 2.9], [-24.6, 8.35], [-26.6, 8.4], [-26.4, 14.25], [-20.75, 14.1], [-20.75, 12.6], ...range(n + 1).map((i) => {
  const a = ((-12 + (i * 97) / n) * Math.PI) / 180;
  return [-18.4 + 4.55 * Math.sin(a), 8.6 + 4.55 * Math.cos(a)];
}), [-13.8, 7.2], [-13.7, 2.6]];

/** The keep: a square body with a battered corner tower and a round flank, crowned by corbels and battlements. */
function keep(out, detail) {
  const n = pick(detail, 3, 4, 7, 10),
    D = KEEP(n);
  extrude(out, 'stone', D, FOOT, 19.4, detail > 1 ? OLD : RENDER, { top: false });
  if (detail > 0) sweep(out, 'stone', [[-24.6, 8.35], [-26.6, 8.4], [-26.4, 14.25], [-20.75, 14.1], [-20.75, 12.9]], [[0.75, FOOT], [0.55, 3.5], [0, 9]], OLD, { closed: false });
  // The rendered round flank and the strip beside it.
  if (detail > 1) wallRun(out, 'stone', offset(D, 0.06).slice(6), COURT, 19.4, RENDER);
  const top = detail ? 21.35 : 22;
  sweep(out, 'trim', D, detail > 1 ? [[0, 19.25], [0.62, 19.4], [0.62, 19.95], [0.7, 20], [0.7, 20.15], [0.62, 20.2], [0.62, top], [0.1, top]] : [[0, 19], [0.65, 19.6], [0.65, top], [0.1, top]], OLD);
  const inner = offset(D, 0.1);
  if (detail) sweep(out, 'trim', inner.slice().reverse(), [[0, 20.9], [0, top]], OLD);
  cap(out, 'paving', inner, detail ? 20.9 : top - 0.02, SETT);
  if (detail < 1) return stairTurret(out, detail);
  // Battlements and corbels on every wall long enough to carry them.
  const R = offset(D, 0.62);
  R.forEach((a, i) => {
    const b = R[(i + 1) % R.length],
      F = wallFace(a, b),
      L = F.length;
    if (L < 0.7) return;
    const m = L < 2 ? 1 : Math.max(1, Math.round(L / (detail > 1 ? 1.95 : 2.8)));
    if (L >= 2 || i % 2 === 0)
      for (const k of range(m)) {
        const u = L < 2 ? L / 2 : (L * (k + 0.5)) / m,
          h = L < 2 ? Math.min(0.62, L / 2) : 0.6;
        const o = { bottom: false };
        stud(out, 'trim', F, u - h, u + h, top, 22.15, -0.5, 0, OLD, { ...o, top: detail < 2 });
        quad4(out, 'trim', F.P(u + h, top, -0.5), F.P(u - h, top, -0.5), F.P(u - h, 22.15, -0.5), F.P(u + h, 22.15, -0.5), OLD);
        if (detail > 1) stud(out, 'trim', F, u - h - 0.07, u + h + 0.07, 22.15, 22.4, -0.6, 0.1, SHADE, { bottom: detail > 2 });
        if (detail > 2) quad4(out, 'trim', F.P(u + h + 0.07, 22.15, -0.6), F.P(u - h - 0.07, 22.15, -0.6), F.P(u - h - 0.07, 22.4, -0.6), F.P(u + h + 0.07, 22.4, -0.6), SHADE);
      }
    if (detail < 2) return;
    const c = Math.max(1, Math.round(L / (detail > 2 ? 0.78 : 1.4)));
    for (const k of range(c)) {
      const u = (L * (k + 0.5)) / c;
      if (detail > 2) {
        stud(out, 'trim', F, u - 0.15, u + 0.15, 18.75, 19.1, -0.62, -0.32, WARM, { bottom: true });
        stud(out, 'trim', F, u - 0.16, u + 0.16, 19.1, 19.45, -0.62, -0.06, WARM, { bottom: true, top: false });
      } else stud(out, 'trim', F, u - 0.2, u + 0.2, 18.85, 19.5, -0.62, -0.08, WARM, { bottom: true, top: false });
    }
  });
  // Lights: two stacks on the moat side, one on the round flank, one by the main roof.
  const west = wallFace([-24.3, 2.9], [-24.6, 8.35]),
    south = tangent([-18.4, 8.6], 4.62, -16),
    turretW = wallFace([-26.6, 8.4], [-26.4, 14.25]),
    turretS = wallFace([-26.4, 14.25], [-20.75, 14.1]),
    strip = wallFace([-13.85, 8.4], [-13.75, 6.6]);
  for (const y of [4.4, 9, 13.4, 17]) croisee(out, west, 4.7, y, 0.65, 1.45, detail, { cross: false, sill: false, d: 0 });
  croisee(out, west, 2, 9.2, 1.1, 1.9, detail, { cross: false });
  for (const [y, h] of [[COURT + 0.1, 2.7], [8.1, 2], [12.4, 2], [16.6, 1.9]]) croisee(out, south, 0, y, 0.85, h, detail, { cross: false, sill: y > 4, d: 0.02 });
  for (const y of [7, 11.6, 16.3]) {
    flat(out, 'glass', turretW, 2.85, 3.05, y, y + 1.05, 0.14, DARK);
    flat(out, 'glass', turretS, 4.6, 4.8, y + 1.2, y + 2.2, 0.14, DARK);
    if (detail > 2) flat(out, 'glass', strip, 0.7, 0.95, y - 1, y + 0.4, 0.14, DARK);
  }
  stairTurret(out, detail);
}

function stairTurret(out, detail) {
  const at = [-15.5, 4.5],
    n = pick(detail, 6, 8, 14, 24),
    r = 1.7;
  lathe(out, 'stone', at, [[13, r, r], [24.2, r, r]], n, STONE, { capTop: false });
  if (detail > 1) for (const y of [21.2, 23.95]) lathe(out, 'trim', at, [[y, r, r], [y + 0.08, r + 0.16, r + 0.16], [y + 0.28, r + 0.16, r + 0.16], [y + 0.36, r, r]], n, PALE, { capTop: false });
  lathe(out, 'slate', at, [[24.2, r + 0.32, r + 0.32], [25.2, r * 0.76, r * 0.76], [28.6, 0.06, 0.06]], n, CONE, { capTop: false });
  finial(out, at[0], at[1], 28.6, 30.6, Math.min(detail, 2));
  if (detail < 2) return;
  const F = tangent(at, r + 0.02, 140);
  croisee(out, F, 0, 21.75, 1.15, 1.75, detail, { d: 0.06, posts: detail > 2 });
  stud(out, 'trim', F, -0.95, 0.95, 24, 24.3, -0.8, 0.3, PALE, { bottom: true });
  scroll(out, F, 0, [[24.3, 0.6], [25, 0.32], [25.6, 0.28]], 0.18, -0.1, detail, PALE);
}

/** The eight-sided Louis XV pavilion where the main wing meets the esplanade. */
function pavilion(out, detail) {
  const at = [16.7, 1.8],
    n = detail ? 8 : 5,
    rot = Math.PI / 8,
    y = detail ? TERRACE : COURT;
  lathe(out, 'trim', at, [[COURT, 2.75, 2.75], [15.9, 2.75, 2.75]], n, WHITE, { rotation: rot, capTop: false });
  if (detail > 1) lathe(out, 'trim', at, [[15.5, 2.75, 2.75], [15.65, 3.05, 3.05], [15.95, 3.15, 3.15], [16, 2.8, 2.8]], n, PALE, { rotation: rot, capTop: false });
  lathe(out, 'slate', at, detail > 1 ? [[15.97, 3.12, 3.12], [17.4, 2.75, 2.75], [18.7, 2.1, 2.1], [19.6, 1.2, 1.2], [20, 0.35, 0.35], [20.7, 0.05, 0.05]] : [[15.9, 3.1, 3.1], [20, 0.3, 0.3]], n, SLATE, { rotation: rot });
  if (!detail) return;
  for (const t of [0, 45, 90, 135]) {
    const F = tangent(at, 2.56, t);
    const line = arch(0, 0.62, y + 0.15, y + 2.6, 0.45, detail > 1 ? 6 : 2);
    pane(out, 'glass', F, line, detail > 1 ? 0.05 : 0.12, GLASS);
    if (detail < 2) continue;
    if (t % 90 === 0) {
      stud(out, 'trim', F, -0.8, 0.8, 16, 18, -1.2, -0.05, PALE);
      oculus(out, F, 0, 17.1, 0.4, 0.5, detail, { color: WARM, glass: GLASS, rim: 0.14, d: 0.06 });
      scroll(out, F, 0, [[18, 0.85], [18.35, 0.5], [18.6, 0.3]], 0.02, -0.4, detail, PALE);
    }
    if (detail < 3) continue;
    const rim = arch(0, 0.8, y + 0.15, y + 2.6, 0.62, 6);
    reveal(out, 'trim', F, rim, line, 0.12, 0.12, PALE);
    reveal(out, 'trim', F, rim, rim, 0, 0.12, PALE);
    for (const v of [-0.2, 0.2]) flat(out, 'joinery', F, v - 0.03, v + 0.03, y + 0.15, y + 2.9, 0.1, FRAME);
    for (const v of [0.8, 1.45, 2.1, 2.6]) flat(out, 'joinery', F, -0.6, 0.6, y + v - 0.03, y + v + 0.03, 0.09, FRAME);
  }
}

// ---------------------------------------------------------------------------------------------- grounds

/** A plan ring as solid ground: rubble quay sides and a colored floor. */
const ground = (out, ring, y, color, side = QUAY, low = -1.2) => extrude(out, 'paving', ring, low, y, side, { topSlot: 'green', topColor: color });

/** A straight hedge, wall or path of width w. */
function strip(out, slot, a, b, w, y, Y, color, bottom = false) {
  const F = wallFace(a, b);
  if (Y - y < 0.2) return face(out, slot, [F.P(0, Y, w / 2), F.P(F.length, Y, w / 2), F.P(F.length, Y, -w / 2), F.P(0, Y, -w / 2)], UP, color);
  stud(out, slot, F, 0, F.length, y, Y, -w / 2, w / 2, color, { bottom });
  quad4(out, slot, F.P(F.length, y, -w / 2), F.P(0, y, -w / 2), F.P(0, Y, -w / 2), F.P(F.length, Y, -w / 2), color);
}

/** A bed: a clipped hedge round a planted or bare middle. */
function bed(out, plan, y, fill, detail, { h = 0.45, w = 0.34, hedge = BOX, low = false } = {}) {
  const r = outwardRing(plan);
  if (detail < 2) return cap(out, 'green', r, y + 0.14, fill);
  const inner = offset(r, -w);
  if (detail < 3) {
    if (low) cap(out, 'green', r, y + 0.16, hedge);
    if (low) return cap(out, 'green', offset(r, -w - 0.05), y + 0.24, fill);
    extrude(out, 'green', r, y, y + h, hedge);
    return cap(out, 'green', offset(r, -w - 0.08), y + h + 0.07, fill);
  }
  extrude(out, 'green', r, y, y + h, hedge, { top: false });
  cap(out, 'green', r, y + h, hedge, { holes: [inner] });
  sweep(out, 'green', inner.slice().reverse(), [[0, y + 0.1], [0, y + h]], hedge);
  cap(out, 'green', inner, y + 0.2, fill);
}

/** The four mirror images of a quarter plan of [across, along] points about a middle. */
const quarters = ([x, z], plan) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([s, t]) => plan.map(([p, q]) => [x + p * s, z + q * t]));
const box4 = (p, q, P, Q) => [[p, q], [P, q], [P, Q], [p, Q]];

/** A round-headed tree or shrub on a stem. */
function tree(out, x, z, y, stem, r, h, detail, color = LEAF, n = pick(detail, 4, 4, 4, 7)) {
  if (detail > 1 && stem > 0.4) lathe(out, 'joinery', [x, z], [[y, 0.1, 0.1], [y + stem + 0.2, 0.08, 0.08]], 3, WOOD);
  const a = y + stem;
  if (detail < 2) return lathe(out, 'green', [x, z], [[a, r, r], [a + h, r * 0.45, r * 0.45]], 4, color);
  lathe(out, 'green', [x, z], detail > 2 ? [[a, r * 0.55, r * 0.55], [a + h * 0.3, r, r], [a + h * 0.68, r * 0.88, r * 0.88], [a + h, r * 0.2, r * 0.2]] : [[a, r * 0.7, r * 0.7], [a + h * 0.45, r, r], [a + h, r * 0.3, r * 0.3]], n, color, { capBottom: true });
}

// Quarter plans of the nine squares, west to east and north to south, traced from the orthophoto.
const POTAGER = [
  { at: [-131.2, -19.3], beds: [[box4(0.7, 0.7, 4.2, 4.4), LEAF], [box4(4.8, 0.7, 10.6, 2.9), DEEP], [box4(0.7, 5.3, 2.8, 10.8), DEEP], [box4(7.4, 8.2, 10.6, 10.8), SOIL], [[[3.4, 10.8], [6.6, 10.8], [6.6, 7.4], [10.6, 7.4], [10.6, 3.7], [5, 3.7], [5, 5.3], [3.4, 5.3]], PLUM]] },
  { at: [-94.3, -19.3], beds: [[[[4.6, 10.9], [12.2, 10.9], [12.2, 4.9], [7.9, 4.9], [7.9, 7.7], [4.6, 7.7]], DEEP], [box4(0.7, 7.9, 3.7, 10.9), LEAF], [box4(7.9, 0.7, 12.2, 3.9), SOIL], [[[0.7, 6.9], [7, 6.9], [7, 0.7], [5, 0.7], [5, 4.9], [0.7, 4.9]], SOIL], [box4(0.7, 0.7, 3.9, 3.9), SOIL]] },
  { at: [-56.8, -20.4], beds: [[box4(0.7, 4.5, 3.6, 11.8), SOIL], [box4(0.7, 0.7, 3.6, 3.7), SOIL], [box4(4.5, 0.7, 11.8, 3.7), DEEP], [box4(4.5, 5, 7.5, 8), PLUM], [[[4.5, 11.8], [11.8, 11.8], [11.8, 4.5], [8.4, 4.5], [8.4, 8.9], [4.5, 8.9]], LEAF]] },
  { at: [-130.8, 14.5], beds: [[box4(8.7, 8.8, 11.6, 11.6), SOIL], [box4(8.7, 6.4, 11.6, 8), RED], [box4(8.7, 2.6, 11.6, 5.6), SOIL], [box4(8.7, 0.7, 11.6, 1.8), RED], [box4(6.5, 0.7, 7.8, 11.6), DEEP], [box4(2.4, 2.4, 5.6, 5.6), LEAF], [box4(0.7, 0.7, 5.6, 1.7), DEEP], [box4(0.7, 2.4, 1.6, 5.6), DEEP], [box4(0.7, 6.4, 2.8, 8.4), RED], [box4(3.6, 6.4, 5.6, 8.4), PLUM], [box4(0.7, 9.3, 2.8, 11.6), PLUM], [box4(3.6, 9.3, 5.6, 11.6), RED]] },
  { at: [-93.7, 14], beds: [[[[0.7, 0.7], [5.8, 0.7], [5.8, 3.6], [4, 5.4], [0.7, 5.4]], SOIL], [[[6.8, 0.7], [12.4, 0.7], [12.4, 5.4], [8.6, 5.4], [6.8, 3.6]], SOIL], [[[0.7, 6.5], [4, 6.5], [5.8, 8.3], [5.8, 11.8], [0.7, 11.8]], PLUM], [[[8.6, 6.5], [12.4, 6.5], [12.4, 11.8], [6.8, 11.8], [6.8, 8.3]], DEEP], [[[5.6, 4.4], [7, 4.4], [7, 5.3], [7.9, 5.3], [7.9, 6.6], [7, 6.6], [7, 7.5], [5.6, 7.5], [5.6, 6.6], [4.7, 6.6], [4.7, 5.3], [5.6, 5.3]], LEAF]] },
  { at: [-56.1, 13.7], beds: [[box4(0.5, 1.9, 1.6, 12), DEEP], [box4(1.9, 0.5, 11.6, 1.6), DEEP], [box4(2.6, 2.6, 5.6, 5.6), SOIL], [box4(8.6, 8.6, 11.6, 11.6), PLUM], [box4(8.6, 2.6, 11.6, 5.6), SOIL], [box4(2.6, 8.6, 5.6, 11.6), RED], [[[6.5, 2.6], [7.7, 2.6], [7.7, 6.5], [11.6, 6.5], [11.6, 7.7], [7.7, 7.7], [7.7, 11.6], [6.5, 11.6], [6.5, 7.7], [2.6, 7.7], [2.6, 6.5], [6.5, 6.5]], LEAF]] },
  { at: [-130.3, 48.6], beds: [...range(5).flatMap((k) => [[box4(1.5 + 2.1 * k, 1.5 + 2.1 * k, 2.9 + 2.1 * k, 2.9 + 2.1 * k), k % 2 ? LEAF : RED], [box4(3.6 + 2.1 * k, 0.7 + 2.1 * k, k === 4 ? 13 : 11.9, 1.9 + 2.1 * k), DEEP], [box4(0.7 + 2.1 * k, 3.6 + 2.1 * k, 1.9 + 2.1 * k, k === 4 ? 13 : 11.7), DEEP]]).filter(([b]) => b[1][0] - b[0][0] > 1 && b[2][1] - b[1][1] > 1 && b[2][0] < 12.6 && b[2][1] < 12.6)] },
  { at: [-93.2, 48.2], beds: [[box4(0.7, 0.7, 11.6, 1.9), DEEP], [box4(0.7, 2.7, 1.9, 11.4), DEEP], [[[2.8, 2.8], [10, 2.8], [10, 9.8], [4.4, 9.8], [4.4, 5], [7.8, 5], [7.8, 7.6], [6.6, 7.6], [6.6, 6.2], [5.5, 6.2], [5.5, 8.7], [8.9, 8.7], [8.9, 3.9], [2.8, 3.9]], LEAF], [box4(10.9, 2.8, 12, 11.4), DEEP], [box4(2.8, 10.6, 10, 11.5), DEEP]] },
  { at: [-55.7, 47.9], beds: [[box4(0.5, 1.9, 1.6, 9.8), DEEP], [box4(1.9, 0.5, 10, 1.6), DEEP], [box4(2.4, 2.8, 5.4, 5.8), SOIL], [[[2.4, 6.6], [6.3, 6.6], [6.3, 2.8], [10, 2.8], [10, 4.2], [7.6, 4.2], [7.6, 7.9], [2.4, 7.9]], LEAF], [box4(8.4, 5.1, 11.6, 7.9), PLUM], [box4(4.6, 8.7, 7.6, 11.4), SOIL], [box4(8.4, 8.7, 11.6, 11.4), PLUM], [box4(2.4, 8.7, 3.8, 11.4), LEAF]] },
];

/** The nine squares of the decorative kitchen garden. */
function potager(out, detail) {
  if (detail < 1) return POTAGER.forEach(({ at: [x, z], beds }, i) => {
    cap(out, 'green', rect(x - 15.6, z - 14.6, x + 15.6, z + 14.6), POT + 0.2, [BOX, DEEP][i % 2]);
    cap(out, 'green', rect(x - 11.6, z - 10.8, x + 11.6, z + 10.8), POT + 0.45, beds[0][1] === DEEP ? LEAF : beds[0][1]);
  });
  POTAGER.forEach(({ at, beds }, i) => {
    for (const [plan, fill] of beds) for (const p of quarters(at, plan)) bed(out, p, POT, fill, detail, { low: detail < 3 });
    // The flower border, open in the middle of each side.
    const flowers = [PINK, RED, LAVENDER][i % 3];
    for (const [a, b, c, d] of [[1.2, 13.4, 15.6, 15.2], [13.8, 1.2, 15.8, 12.6]]) for (const p of quarters(at, box4(a, b, c, d))) bed(out, p, POT, flowers, detail, { h: 0.5 });
    const [x, z] = at;
    if (detail < 2) {
      block(out, 'trim', x - 0.6, z - 0.6, x + 0.6, z + 0.6, POT, POT + 1.8, OLD);
      return quarters(at, [[12.6, 11.9]]).forEach(([[a, b]]) => tree(out, a, b, POT + 0.4, 0.3, 1.5, 3, 1, VINE));
    }
    block(out, 'trim', x - 0.75, z - 0.75, x + 0.75, z + 0.75, POT, POT + 0.4, OLD);
    block(out, 'trim', x - 0.4, z - 0.4, x + 0.4, z + 0.4, POT + 0.4, POT + 1.7, OLD);
    vase(out, [x, z], POT + 1.7, 1, detail, OLD);
    // A pear tree in each corner, standard roses between.
    quarters(at, [[12.6, 12]]).forEach(([[a, b]]) => tree(out, a, b, POT + 0.4, 0.9, 1.35, 2.5, detail, VINE));
    if (detail > 2) for (const [p, q] of [[4.2, 12.6], [12.9, 4], [12.9, 8]]) quarters(at, [[p, q]]).forEach(([[a, b]]) => tree(out, a, b, POT, 1.15, 0.42, 0.7, 2, [LEAF, RED][i % 2], 4));
  });
  if (detail < 2) return;
  // The four round basins where the paths cross, each among four arbors.
  for (const x of [-112.5, -75.2]) for (const z of [-2.8, 30.6]) {
    lathe(out, 'trim', [x, z], [[POT, 1.7, 1.7], [POT + 0.32, 1.7, 1.7]], detail > 2 ? 16 : 8, PALE);
    lathe(out, 'water', [x, z], [[POT + 0.32, 1.25, 1.25], [POT + 0.4, 1.25, 1.25]], detail > 2 ? 16 : 8, WATER);
    lathe(out, 'trim', [x, z], [[POT + 0.4, 0.3, 0.3], [POT + 1.1, 0.12, 0.12]], 5, OLD);
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      const [a, b] = [x + s * 3.2, z + t * 3.2];
      lathe(out, 'joinery', [a, b], detail > 2 ? [[POT, 1.3, 1.3], [POT + 1.7, 1.35, 1.35], [POT + 2.5, 1.05, 1.05], [POT + 3, 0.45, 0.45], [POT + 3.1, 0, 0]] : [[POT, 1.3, 1.3], [POT + 1.9, 1.3, 1.3], [POT + 3, 0.3, 0.3]], detail > 2 ? 10 : 6, WOOD);
      if (detail < 3) continue;
      for (const k of range(5)) {
        const G = tangent([a, b], 1.29, k * 72);
        flat(out, 'green', G, -0.33, 0.33, POT + 0.3, POT + 1.6, 0.08, VINE);
      }
    }
  }
}

/** Points of an arc in plan, degrees from +X toward +Z. */
const arcTo = (x, z, r, a, b, n) => range(n + 1).map((i) => {
  const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
  return [x + r * Math.cos(t), z + r * Math.sin(t)];
});
const turned = (plan, [x, z], a) => {
  const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  return plan.map(([p, q]) => [x + p * c - q * s, z + p * s + q * c]);
};
const heart = (r, n) => range(n).map((i) => {
  const t = ((i + 0.5) / n) * 2 * Math.PI;
  return [(r * 16 * Math.sin(t) ** 3) / 16, (-r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 15];
});
/** A leaf between two arcs: length L, bulging `a` on one side and `b` on the other. */
const leaf = (L, a, b, n) => [...range(n).map((i) => [(i / n - 0.5) * L, a * 4 * (i / n) * (1 - i / n)]), ...range(n).map((i) => [(0.5 - i / n) * L, b * 4 * (i / n) * (1 - i / n)])];

/** The ornamental garden: four squares of love, the row of crosses, the diagonal salon. */
function ornament(out, detail) {
  const y = COURT,
    o = placed(out, { x: -5.2, z: 41, turn: 4.6 });
  const hedge = { h: 0.95, w: 0.6, hedge: YEW },
    m = pick(detail, 4, 3, 3, 8);
  const small = { h: 0.95, w: 0.5, hedge: YEW };
  if (detail < 1) {
    for (const [a, b, c, d] of [[-21, -19, -1.6, -1.7], [1.6, -19, 16, -1.7], [-21, 1.7, -1.6, 18], [1.6, 1.7, 17, 18], [-21, 22, 18, 38], [-21, 40, 22, 75]]) cap(o, 'green', rect(a, b, c, d), y + 0.25, YEW);
    return;
  }
  const squares = [[-21, -19, -1.6, -1.7], [1.6, -19, 15.6, -1.7], [-21, 1.7, -1.6, 18.2], [1.6, 1.7, 16.6, 18.2]];
  squares.forEach(([x0, z0, x1, z1], k) => {
    const c = [(x0 + x1) / 2, (z0 + z1) / 2],
      [hx, hz] = [(x1 - x0) / 2, (z1 - z0) / 2],
      q = 2.3,
      s = detail > 2 ? 4 : 1;
    const frame = [...arcTo(x1, z0, q, 180, 90, s), ...arcTo(x1, z1, q, 270, 180, s), ...arcTo(x0, z1, q, 360, 270, s), ...arcTo(x0, z0, q, 90, 0, s)];
    // The outer hedge is a ring round gravel; the figures stand inside it.
    if (detail > 1) bed(o, frame, y, GRAVEL, 3, { ...hedge, w: 0.75 });
    else cap(o, 'green', outwardRing(frame), y + 0.14, YEW);
    const put = (plan, fill, opt = small) => bed(o, plan, y + (detail > 1 ? 0.2 : 0.12), fill, detail, opt);
    if (k === 0) for (const i of range(8)) {
      const a = i * 45;
      put(turned(leaf(5.6, 1.7, -0.5, m), turned([[0, -4.4]], c, a)[0], a + 24), [RED, PINK, GOLD, LAVENDER][i % 4]);
    }
    if (k === 1) {
      for (const [s, t, a] of [[-1, -1, 45], [1, -1, 135], [1, 1, 225], [-1, 1, 315]]) {
        const p = [c[0] + s * (hx - 3.7), c[1] + t * (hz - 3.9)];
        put(turned([...arcTo(0, 0, 3.4, -52, 52, m), [-0.6, 0.6], [-0.6, -0.6]], turned([[-1.6, 0]], p, a)[0], a), [RED, GOLD][(s + t) / 2 === 0 ? 0 : 1]);
      }
      for (const a of [0, 90, 180, 270]) put(turned(leaf(4.4, 0.95, 0.1, m), turned([[0, -2]], c, a)[0], a), PINK);
    }
    if (k === 2) {
      for (const [s, t, a] of [[-1, -1, 135], [1, -1, 225], [1, 1, 315], [-1, 1, 45]]) put(turned(heart(2.9, detail > 2 ? 18 : 8), [c[0] + s * 4.1, c[1] + t * 3.6], a), [RED, PINK][(s + t) / 2 === 0 ? 0 : 1]);
      for (const a of [0, 90, 180, 270]) put(turned(leaf(5, 0.7, -0.7, m), turned([[6.4, 0]], c, a)[0], a), GOLD);
    }
    if (k === 3) for (const i of range(6)) put(turned(leaf(8.4 - (i % 3) * 1.4, 0.95, -0.55, m), [c[0] + (i < 3 ? -3.4 : 3.4) + (i % 3) * 0.4, c[1] - 5 + (i % 3) * 5], i < 3 ? 32 : 148), [RED, RED, GOLD][i % 3]);
  });
  // Eight small squares crossed corner to corner.
  for (const [x0, x1] of [[-21, -12.6], [-11.2, -1.6], [1.6, 10.6], [12, 18.6]]) for (const [z0, z1] of [[22.2, 28.6], [32, 38.2]]) {
    bed(o, rect(x0, z0, x1, z1), y, detail > 1 ? SOIL : YEW, detail > 1 ? 3 : 1, { ...hedge, w: 0.65 });
    if (detail < 2) continue;
    strip(o, 'green', [x0 + 0.9, z0 + 0.9], [x1 - 0.9, z1 - 0.9], 0.6, y + 0.2, y + 0.85, YEW);
    strip(o, 'green', [x0 + 0.9, z1 - 0.9], [x1 - 0.9, z0 + 0.9], 0.6, y + 0.2, y + 0.8, YEW);
  }
  // The diagonal salon: gravel paths one way, double hedges the other, crosses between them.
  cap(o, 'green', [[-21.5, 40.2], [-24, 74.5], [18.5, 74.5], [21.5, 40.2]], y + 0.1, detail > 1 ? EARTH : DEEP);
  const D = [[[-20.8, 41.2], [11.4, 73.4]], [[1.6, 41.2], [18.2, 57.8]], [[-22.2, 62], [-11, 73.2]]],
    X = [[[0, 41.2], [-21.8, 63]], [[11.6, 52.4], [-9, 73.4]], [[18, 66.5], [12, 72.8]]];
  for (const [a, b] of D) {
    strip(o, 'green', a, b, 1.4, y, y + 0.17, GRAVEL);
    if (detail < 2) continue;
    const F = wallFace(a, b);
    for (const s of [-1, 1]) strip(o, 'green', [F.P(0.5, 0, s * 1.35)[0], F.P(0.5, 0, s * 1.35)[2]], [F.P(F.length - 1, 0, s * 1.35)[0], F.P(F.length - 1, 0, s * 1.35)[2]], 0.6, y, y + 0.9, YEW);
  }
  for (const [a, b] of X) {
    const F = wallFace(a, b);
    for (const s of detail > 1 ? [-1, 1] : [0]) strip(o, 'green', [F.P(1.4, 0, s * 0.9)[0], F.P(1.4, 0, s * 0.9)[2]], [F.P(F.length - 1.2, 0, s * 0.9)[0], F.P(F.length - 1.2, 0, s * 0.9)[2]], detail > 1 ? 0.75 : 2, y, y + 0.85, YEW);
  }
  if (detail < 2) return;
  for (const [x, z, r] of [[-5.4, 57.2, 4.4], [12.8, 63.4, 3.6], [-10.6, 65.6, 2.6], [-14.2, 46.6, 2.4], [3.2, 69.4, 2.2]])
    for (const a of [45, 135, 225, 315]) bed(o, turned(heart(r * 0.52, detail > 2 ? 14 : 6), turned([[0, -r * 0.62]], [x, z], a)[0], a), y + 0.1, LAWN, detail, { ...small, h: 0.75, w: 0.4 });
  // Fountains and clipped yews.
  for (const z of [0, 20]) {
    lathe(o, 'trim', [0, z], [[y, 1.25, 1.25], [y + 0.35, 1.25, 1.25]], detail > 2 ? 12 : 8, PALE);
    lathe(o, 'water', [0, z], [[y + 0.35, 0.95, 0.95], [y + 0.42, 0.95, 0.95]], detail > 2 ? 12 : 8, WATER);
  }
  const yews = [[-1.9, -19.4], [1.9, -19.4], [-1.9, -10.5], [1.9, -10.5], [-1.9, 10], [1.9, 10], [-21, -10], [-21, 10], [15, -10], [16, 10], [-12, 22], [-2, 22], [2, 22], [11, 22], [-12, 38.4], [11, 38.4], [-6.2, 55], [9.2, 55.6], [-6.8, 60], [3, 65]];
  for (const [x, z] of yews) {
    if (detail < 3) tree(o, x, z, y + 0.6, 0, 0.55, 1.9, 2, YEW, 4);
    else lathe(o, 'green', [x, z], [[y + 0.7, 0.62, 0.62], [y + 1, 0.62, 0.62], [y + 1.05, 0.25, 0.25], [y + 1.2, 0.25, 0.25], [y + 1.25, 0.58, 0.58], [y + 1.45, 0.58, 0.58], [y + 1.5, 0.22, 0.22], [y + 1.65, 0.22, 0.22], [y + 1.7, 0.56, 0.56], [y + 2.25, 0.5, 0.5], [y + 2.7, 0.15, 0.15]], 8, YEW);
  }
  // Orange trees in white tubs before the garden front.
  for (const [x, z] of [[-13, -25.6], [-8, -25.4], [-3, -25.4], [2, -25.4], [7, -25.3], [-7, -30.6], [-1.5, -30.4], [4, -30.2]]) {
    block(o, 'joinery', x - 0.6, z - 0.6, x + 0.6, z + 0.6, y, y + 1.15, FRAME);
    tree(o, x, z, y + 1.1, 0.55, 0.95, 1.5, detail, DEEP);
  }
}

/** The salons south of the potager: tall clipped hedges with lavender triangles round square fountains. */
function salons(out, detail) {
  const y = COURT;
  for (const x of [-131, -93.4, -56]) {
    const c = [x, 97.4];
    if (detail < 1) {
      cap(out, 'green', rect(x - 17.3, 80.4, x + 17.3, 114.4), y + 0.25, YEW);
      continue;
    }
    for (const plan of quarters(c, [[4.4, 1], [17.2, 1], [17.2, 16.8], [1, 16.8], [1, 4.4], [4.4, 4.4]])) {
      const r = outwardRing(plan);
      if (detail < 2) {
        cap(out, 'green', r, y + 0.5, YEW);
        continue;
      }
      extrude(out, 'green', r, y, y + 1.05, YEW);
    }
    for (const tri3 of [[[7.6, 2.4], [15.9, 2.4], [15.9, 8.4]], [[2.4, 7.8], [2.4, 15.6], [10.4, 15.6]], [[6.2, 5.2], [14.6, 11.6], [14.6, 15.4], [12.6, 15.4]]]) for (const p of quarters(c, tri3)) cap(out, 'green', outwardRing(p), y + (detail > 1 ? 1.12 : 0.62), LAVENDER);
    block(out, 'trim', x - 2.1, 95.3, x + 2.1, 99.5, y, y + 0.55, PALE);
    if (detail > 1) block(out, 'water', x - 1.6, 95.8, x + 1.6, 99, y + 0.55, y + 0.64, WATER);
    // The strip of lighter beds along the wall, with a pair of clipped limes in each.
    for (const s of [-1, 1]) {
      bed(out, rect(x + s * 9.2 - 8, 72.6, x + s * 9.2 + 8, 78.4), y, LAWN, detail);
      if (detail > 1) for (const t of [-3.6, 3.6]) tree(out, x + s * 9.2 + t, 75.5, y + 0.4, 0.2, 1.7, 2.2, detail, LEAF);
    }
  }
}

function terraces(out, detail) {
  const dark = SHADE;
  // Water: the moat, the canal, the arm behind the forecourt.
  const pool = (x0, z0, x1, z1, y) => face(out, 'water', [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], UP, WATER);
  pool(-116.5, -91.2, 14, -81.4, 0.04);
  pool(-37.5, -81.4, 14, -31, 0.04);
  pool(-37.5, -31, -22, 71, 0.04);
  extrude(out, 'water', rect(-35, 72, -27, 119.4), -1, 1.3, WATER);
  // The potager and its paths, the salons above it, the ornamental garden, the court.
  ground(out, rect(-151, -36.4, -35.7, 70), POT, GRAVEL);
  ground(out, rect(-151, 69.7, -34.4, 118.8), COURT, GRAVEL);
  ground(out, [[-28, 14], [-28, 71.9], [-27.6, 118.8], [29.2, 118.8], [15.6, 5], [-12, 2], [-24, 11]], COURT, GRAVEL);
  ground(out, [[-14.6, -31], [-13, 1], [12, 0], [4.6, -33]], COURT, SETT, WET);
  ground(out, rect(-34.8, 69, -27.4, 73), COURT, GRAVEL);
  // Forecourt: two gravel parterres in the west, the island, the eastern strip by the offices.
  ground(out, [[-77.8, -82], [-77.8, -36], [-36.6, -36], [-36.6, -78], [-39, -82]], FORE, SETT);
  ground(out, [[-31.6, -78], [-31.8, -50.6], [-26, -49], [-22, -45], [-20.5, -42.6], [7, -43.8], [7.6, -78], [4, -81.6], [-28, -81.4]], ISLE, SETT);
  ground(out, [[11.5, -82], [11.8, -64], [14, -60], [16, -51], [14.6, -42], [13, -34], [26.6, -36], [26.6, -82]], ISLE, GRAVEL);
  ground(out, rect(-116.5, -93.6, 14, -90.6), 1, LAWN);
  ground(out, rect(-119, -93.6, -116, -82), 1, LAWN);
  const plots = [rect(-73.6, -80, -39.4, -66.8), rect(-73, -58.4, -39.4, -39.6), [[-29.8, -77], [-29.6, -67], [-14.4, -67], [-15, -79.6], [-27.4, -79.4]], [[-9.6, -79.6], [-9, -67], [5.8, -67], [5.8, -77.4], [3.2, -79.8]], [[-29.6, -61.6], [-29.8, -52.4], [-24.6, -50.6], [-20.6, -46.6], [-19.2, -44.6], [-12, -44.9], [-13.6, -61.6]], [[-8.4, -61.6], [-6.8, -45.2], [5.2, -45.8], [5.8, -61.6]]];
  if (detail) plots.forEach((p, i) => cap(out, 'green', p, (i < 2 ? FORE : ISLE) + 0.14, GRAVEL));
  // Bridges: west and east causeways, and the timber deck up to the court.
  const deck = (x0, z0, x1, z1, y, Y, color, slot = 'paving') => {
    face(out, slot, [[x0, Y, z1], [x1, Y, z1], [x1, y, z0], [x0, y, z0]], UP, color);
    for (const [x, s] of [[x0, -1], [x1, 1]]) face(out, slot, [[x, y - 0.55, z0], [x, Y - 0.55, z1], [x, Y, z1], [x, y, z0]], [s, 0, 0], color);
  };
  for (const [a, b, z0, z1] of [[-37, -31, -66, -60.2], [7, 12.4, -66, -61.6]]) {
    if (!detail) face(out, 'paving', [[a, ISLE, z0], [b, ISLE, z0], [b, ISLE, z1], [a, ISLE, z1]], UP, SETT);
    if (!detail) continue;
    block(out, 'paving', a, z0, b, z1, 0.6, ISLE, QUAY, { topColor: SETT, bottom: detail > 1 });
    if (detail > 1) for (const [F, u] of [[facade([(a + b) / 2, z1], [1, 0]), 0], [facade([(a + b) / 2, z0], [-1, 0]), 0]]) pane(out, 'glass', F, arch(u, 1.9, 0.02, 0.1, 1, 5), 0.06, DARK);
  }
  deck(-9.2, -44.2, -5.6, -30.8, ISLE, COURT + 0.02, WOOD, 'joinery');
  // The esplanade above the garden, its wall, and the higher terrace behind.
  const T = [[14.6, -26.2], [19, 1.5], [15.6, 5], [29, 118.8], [40, 118.4], [33, 45], [33, 32], [36.4, 30], [36, 8], [30, -36.2], [14.4, -34.4]];
  ground(out, T, TERRACE, SETT, OLD, -1.2);
  const high = [[28, -36.6], [29.61, -24.6], [34, 8], [34.4, 30], [29, 32], [29.4, 45], [38.2, 118.8], [44, 118.8], [44, -24.6], [44, -36.6]];
  const tops = [8.5, 19.4, 19.2, 19, 19, 18.4, 12.6, 12.6, 19.8, 9.5];
  high.forEach((a, i) => {
    const j = (i + 1) % high.length,
      b = high[j];
    face(out, 'paving', [[a[0], -1, a[1]], [b[0], -1, b[1]], [b[0], tops[j], b[1]], [a[0], tops[i], a[1]]], out3(wallFace(a, b)), QUAY);
  });
  const lid = (...k) => face(out, 'green', k.map((i) => [high[i][0], tops[i], high[i][1]]), UP, LAWN);
  for (const k of [[0, 1, 8], [0, 8, 9], [1, 2, 8], [2, 3, 8], [3, 4, 8], [4, 5, 8], [5, 6, 7], [5, 7, 8]]) lid(...k);
  const o = { color: PALE, dark, thick: 0.35, step: 0.75, every: 6 };
  const rail0 = (...k) => (detail ? balustrade(out, ...k) : null);
  rail0([[15.7, 6], [28.6, 115.5]], TERRACE, 1, Math.min(detail, 3), o);
  rail0([[27.6, -36.7], [15, -34.6]], TERRACE + 0.02, 1, detail, o);
  // The wall beside the east wing: blind arches, and the vault that leads under the esplanade.
  const NW = wallFace([28, -36.6], [14.4, -34.4]);
  if (detail) {
    pane(out, 'glass', NW, arch(10.8, 1.4, ISLE, 4.6, 1.4, detail > 1 ? 8 : 2), 0.1, DARK);
    for (const u of detail > 1 ? [4.6, 7.9, 11.2] : []) pane(out, 'trim', NW, arch(u, 0.85, 7.6, 9.9, 0.85, detail > 2 ? 8 : 4), 0.07, WARM);
    if (detail > 1) for (const y of [7, 11.2]) stud(out, 'trim', NW, 0, NW.length, y, y + 0.3, 0, 0.25, PALE, { bottom: true });
  }
  lathe(out, 'trim', [28.4, -37], [[-1, 1.5, 1.5], [21, 1.5, 1.5]], pick(detail, 4, 6, 12, 20), OLD);
  if (detail > 1) for (const y of [7, 13.2, 20.2]) lathe(out, 'trim', [28.4, -37], [[y, 1.5, 1.5], [y + 0.1, 1.72, 1.72], [y + 0.4, 1.72, 1.72], [y + 0.5, 1.5, 1.5]], detail > 2 ? 20 : 12, PALE, { capTop: false });
  // The garden face of the esplanade wall: arches near the castle, then a portal in the bare rubble.
  const EW = wallFace([29, 118.8], [15.6, 5]);
  if (detail) {
    const end = EW.length;
    for (const k of range(5)) {
      const u = end - 9 - k * 4.4,
        line = arch(u, 1.15, COURT, 6.4, 1.15, detail > 2 ? 8 : 3);
      pane(out, 'glass', EW, line, 0.1, DARK);
      if (detail < 2) continue;
      const rim = arch(u, 1.5, COURT, 6.4, 1.5, detail > 2 ? 8 : 3);
      reveal(out, 'trim', EW, rim, line, 0.22, 0.22, PALE);
      reveal(out, 'trim', EW, rim, rim, 0, 0.22, PALE);
      if (detail > 2) reveal(out, 'trim', EW, line, line, 0.22, 0.1, SHADE);
      if (detail > 2) oculus(out, EW, u - 2.2, 8.9, 0.42, 0.42, 3, { color: PALE, glass: SHADE, rim: 0.16, d: 0.14 });
    }
    const p = 52;
    pane(out, 'glass', EW, arch(p, 1.25, COURT, 7.6, 1.25, detail > 2 ? 8 : 3), 0.32, DARK);
    if (detail > 1) {
      for (const s of [-1, 1]) stud(out, 'trim', EW, p + s * 1.95 - 0.6, p + s * 1.95 + 0.6, COURT, 9.6, 0, 0.42, PALE, { top: false });
      const line = arch(p, 1.35, 7.4, 7.6, 1.35, detail > 2 ? 8 : 4);
      pierced(out, 'trim', EW, p - 1.35, p + 1.35, 7.4, 9.6, line, 0.42, PALE);
      stud(out, 'trim', EW, p - 2.8, p + 2.8, 9.6, 10.6, 0, 0.6, PALE, { bottom: true });
      stud(out, 'trim', EW, 0, end - 28, TERRACE - 0.4, TERRACE - 0.1, 0, 0.25, PALE, { bottom: true });
      stud(out, 'trim', EW, end - 28.6, end, 8.1, 8.35, 0, 0.2, PALE, { bottom: true });
      stud(out, 'trim', EW, end - 28.6, end, TERRACE - 0.5, TERRACE - 0.1, 0, 0.35, PALE, { bottom: true });
    }
  }
  // Pleached limes on the high terrace.
  for (const [a, b, y] of [[[36.4, -22], [36.8, 28], 19.4], [[33, 48], [39.6, 112], 15.6]]) strip(out, 'green', a, b, 2, y + 1.2, y + 4, VINE, true);
  strip(out, 'green', [23, 45], [31.4, 114], 1.7, TERRACE + 1.2, TERRACE + 4.2, VINE, true);
  if (detail > 2) for (const k of range(16)) lathe(out, 'joinery', [23.2 + k * 0.54, 47 + k * 4.4], [[TERRACE, 0.16, 0.16], [TERRACE + 1.3, 0.14, 0.14]], 4, WOOD);
  // The bank and limes that close the south end, and the walk along the west side.
  for (const [a, b] of [[-151, -35], [-27.6, 30]]) {
    ground(out, rect(a, 118.8, b, 122.6), 7.3, LAWN, DEEP);
    strip(out, 'green', [a + 1, 120.8], [b - 1, 120.8], 2.2, 8.6, 12, VINE, true);
    if (detail > 2) for (const k of range(Math.round((b - a) / 6))) lathe(out, 'joinery', [a + 3 + k * 6, 120.8], [[7.3, 0.16, 0.16], [8.8, 0.14, 0.14]], 4, WOOD);
  }
  ground(out, rect(-154.4, -30, -151, 118.8), 3.3, GRAVEL);
  strip(out, 'green', [-153.4, -29], [-153.4, 117.8], 1.4, 3.3, 5.6, DEEP);
  rail0([[-151, 117], [-151, -29.5]], 3.32, 0.95, Math.min(detail, 2), o);
  // The wall between the potager and the salons, open at two stairs.
  for (const [a, b] of [[-150.6, -114.6], [-110.4, -77.6], [-72.8, -37.2]]) rail0([[a, 70], [b, 70]], COURT, 0.95, detail, { ...o, step: 0.9 });
  for (const x of [-112.5, -75.2]) {
    if (detail > 1) stairs(out, 'paving', facade([x, 70], [-1, 0]), -2, 2, POT, COURT, 0, 3.6, detail > 2 ? 12 : 5, OLD);
    else face(out, 'paving', [[x - 2, POT + 0.1, 66.4], [x + 2, POT + 0.1, 66.4], [x + 2, COURT, 70], [x - 2, COURT, 70]], UP, OLD);
  }
  // Vines on trellis along the canal, and the garden's balustrade.
  for (const [a, b] of [[16, 68.4], [74.6, 116]]) {
    block(out, 'green', -27, a, -23.9, b, COURT + 2, COURT + 2.45, VINE, { bottom: true });
    if (detail > 1) for (const k of range(Math.floor((b - a) / 4) + 1)) for (const x of [-26.7, -24.2]) block(out, 'joinery', x - 0.09, a + 0.3 + k * 4 - 0.09, x + 0.09, a + 0.3 + k * 4 + 0.09, COURT, COURT + 2.05, WOOD, { top: false });
  }
  rail0([[-27.95, 15], [-27.95, 68.6]], COURT + 0.02, 0.95, detail, { ...o, step: 0.9 });
  if (detail < 1) return;
  // Parapets round the court's north side and the ledge at the west wing's corner.
  const wall = (a, b, y = COURT, h = 1.05) => {
    const F = wallFace(a, b);
    stud(out, 'trim', F, 0, F.length, y - 0.4, y + h, -0.45, 0.02, WET);
    quad4(out, 'trim', F.P(F.length, y, -0.45), F.P(0, y, -0.45), F.P(0, y + h, -0.45), F.P(F.length, y + h, -0.45), WET);
    if (detail > 1) stud(out, 'trim', F, -0.05, F.length + 0.05, y + h, y + h + 0.2, -0.55, 0.14, WARM, { bottom: true });
  };
  wall([4.6, -33], [-5.4, -32.05]);
  wall([-9.4, -31.55], [-14.4, -31.05]);
  extrude(out, 'paving', [[-25.2, -29.8], [-25.2, -17.4], [-22.9, -17.4], [-22.9, -28.1], [-14.6, -28.6], [-14.6, -31]], detail > 1 ? 2.3 : FOOT, COURT, WET, { bottom: detail > 1 });
  wall([-14.6, -30.9], [-25.15, -29.75]);
  wall([-25.18, -29.7], [-25.18, -17.45]);
  if (detail < 2) return;
  for (const z of [-28.8, -25, -21.2, -18]) stud(out, 'paving', facade([-22.9, z], [0, 1]), -0.35, 0.35, 0.9, 2.3, 0, 1.9, WET, { bottom: true });
  // The great urn in the court.
  block(out, 'trim', -2.6, -20.8, -1.2, -19.4, COURT, COURT + 0.9, OLD);
  vase(out, [-1.9, -20.1], COURT + 0.9, 1.7, detail, OLD);
  // Low trellis round the forecourt plots, white rails on the deck.
  for (const x of [-9.2, -5.6]) for (const k of range(5)) {
    const [z, y] = [-43.8 + k * 3.1, ISLE + 0.03 + k * 0.41];
    block(out, 'joinery', x - 0.07, z - 0.07, x + 0.07, z + 0.07, y - 0.1, y + 1.05, WOOD);
    if (k < 4) strut(out, 'joinery', [x, y + 1, z], [x, y + 1.41, z + 3.1], 0.09, WOOD);
  }
}

function build(out, detail) {
  terraces(out, detail);
  potager(out, detail);
  ornament(out, detail);
  salons(out, detail);
  wings(out, detail);
  fronts(out, detail);
  roofs(out, detail);
  keep(out, detail);
  pavilion(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'green', 'water', 'stone', 'slate', 'trim', 'glass', 'joinery'] });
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
