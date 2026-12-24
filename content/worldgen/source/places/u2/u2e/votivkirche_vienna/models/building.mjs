/**
 * Votivkirche, Vienna (Heinrich von Ferstel, 1856-79): a French Gothic cathedral front with two open stone spires,
 * a nave between low aisles, a transept as high as the nave, and a choir ringed by an ambulatory with chapels.
 *
 * Frame (footprint.json): origin on the axis just in front of the crossing, +Z runs out through the main portal to
 * Rooseveltplatz, +X to the tower on the right of someone leaving. Plan: the mapped parts. Heights: a rectified
 * front view and a view of the transept scaled to the mapped plan and the published 99 m. The church is symmetrical
 * about x = 0 (`both`); each part is drawn once on the +X side. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  spire,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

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
/** A standing figure, h meters tall. */
function figure(out, [x, y, z], h, detail, { slot = 'trim', color } = {}) {
  const r = h * 0.15;
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h * 0.76, r, r], [y + h, r * 0.3, r * 0.3]], 4, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.5, r * 0.85, r * 0.85], [y + h * 0.76, r * 1.1, r * 1.1], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.9, r * 0.55, r * 0.55], [y + h, r * 0.2, r * 0.2]], 6, color);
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.7 },
  mark: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const STONE = rgb('efe8da'),
  PALE = rgb('f7f2e8'),
  SOFT = rgb('e2d8c6'),
  SHADE = rgb('c6bba8'),
  DARK = rgb('8d8374'),
  VOID = rgb('4a443c'),
  PAVE = rgb('cfc7b8');
const TILE = rgb('a2abae'),
  LOZENGE = rgb('5b646a'),
  LEAD = rgb('777d82'),
  IRON = rgb('596066'),
  GLASS = rgb('4c5660'),
  LIGHT = rgb('6d7880'),
  GOLD = rgb('e0b545'),
  DOOR = rgb('6c5447');

const HALF = 6.65, // the vessel's half width
  EAVE = 27.4,
  RIDGE = 40,
  SIDE = 15.1, // the aisles' outer wall
  LOW = 13.8, // top of the aisle and chapel walls, under their parapet
  AXIS = -3.4; // the transept's centre line
const TOWER = [10.1, 39.4],
  T0 = 5.45,
  T1 = 30.9, // top of the square storeys
  T2 = 42.3, // foot of the belfry
  T3 = 66.6, // the crown
  T4 = 69; // foot of the spire
const APSE = [0, -24.2];
const Q = Math.PI / 4;

// ------------------------------------------------------------------------------------------------ gothic parts

/** A square shaft under a needle spire, with gablets and a finial up close. */
function pinnacle(out, at, r, y, y1, Y, detail, { turn = 0, color = PALE, slot = 'trim' } = {}) {
  const rotation = Q - (turn * Math.PI) / 180,
    k = r * Math.SQRT2;
  const o = { capTop: false, rotation };
  if (y1 > y) lathe(out, slot, at, [[y, k, k], [y1, k, k]], 4, color, o);
  if (detail < 3) return lathe(out, slot, at, [[y1, k * 1.15, k * 1.15], [Y, 0, 0]], 4, color, o);
  const e = r * 1.18,
    t = Y - (Y - y1) * 0.1;
  lathe(out, slot, at, [[y1, e * Math.SQRT2, e * Math.SQRT2], [y1 + r * 0.25, k * 0.92, k * 0.92], [t, r * 0.16, r * 0.16]], 4, color, o);
  for (const s of range(4)) {
    const F = tangent(at, r * 1.2, turn + s * 90);
    tri(out, slot, F.P(-r * 1.1, y1, 0), F.P(r * 1.1, y1, 0), F.P(0, y1 + r * 2.6, -r * 0.1), color);
  }
  lathe(out, slot, at, [[t - r * 0.5, 0, 0], [t, r * 0.55, r * 0.55], [Y, 0, 0]], 4, color, o);
}

/** Leaf knobs along an edge from p to q. */
function crockets(out, p, q, n, s, color = PALE, slot = 'trim') {
  for (const i of range(n)) {
    const [x, y, z] = p.map((v, k) => v + ((q[k] - v) * (i + 0.6)) / n);
    lathe(out, slot, [x, z], [[y - s * 0.8, 0, 0], [y + s * 0.1, s * 0.62, s * 0.62], [y + s * 0.9, 0, 0]], 3, color);
  }
}

/** A pointed window: glass, stone frame, mullions and tracery rings. */
function lancet(out, F, u, half, low, spring, rise, detail, { lights = 2, d = 0, frame = 0.28, color = PALE, glass = GLASS, rail = 0 } = {}) {
  if (detail < 2) return pane(out, 'glass', F, [[u - half, low], [u - half, spring], [u, spring + rise], [u + half, spring], [u + half, low]], d + 0.12, glass);
  const n = detail > 2 ? 5 : 2;
  const inner = arch(u, half, low, spring, rise, n),
    outer = arch(u, half + frame, low, spring, rise + frame * 1.4, n);
  pane(out, 'glass', F, inner, d + 0.05, glass);
  reveal(out, 'trim', F, outer, inner, d + 0.2, d + 0.2, color);
  if (detail < 3) return;
  reveal(out, 'trim', F, outer, outer, d, d + 0.2, color);
  reveal(out, 'trim', F, inner, inner, d + 0.2, d + 0.05, SHADE);
  const w = (2 * half) / lights;
  for (const i of range(lights - 1)) flat(out, 'trim', F, u - half + w * (i + 1) - 0.07, u - half + w * (i + 1) + 0.07, low, spring + rise * 0.12, d + 0.12, color);
  if (rail) flat(out, 'trim', F, u - half, u + half, rail - 0.09, rail + 0.09, d + 0.13, color);
  const r = Math.min(half * 0.46, rise * 0.3),
    c = spring + rise * 0.42;
  hoop(out, 'trim', F, u, c, r * 0.78, r * 0.78, 0.14, d + 0.13, 10, color, d + 0.05);
  if (lights > 2) for (const s of [-1, 1]) hoop(out, 'trim', F, u + s * half * 0.5, spring + rise * 0.02, half * 0.3, half * 0.3, 0.11, d + 0.12, 8, color, d + 0.05);
}

/** A steep crocketed gable standing on a wall: feet at y, tip at Y. */
function gable(out, F, u, half, y, Y, d0, d, detail, { fill = STONE, eye = true, knobs = 5, inside = 0 } = {}) {
  const P = F.P,
    A = [u, Y];
  if (detail < 2) return tri(out, 'trim', P(u - half, y, d), P(u + half, y, d), P(...A, d), PALE);
  const w = Math.min(0.5, half * 0.24),
    k = (Y - y) / half;
  for (const s of [-1, 1]) {
    face(out, 'trim', [P(u + s * half, y, d0), P(u + s * half, y, d), P(...A, d), P(...A, d0)], [F.along[0] * s, 0.4, F.along[1] * s], PALE);
    face(out, 'trim', [P(u + s * half, y, d), P(...A, d), P(u, Y - w * k, d), P(u + s * (half - w), y, d)], out3(F), PALE);
    if (detail > 2) {
      crockets(out, P(u + s * half, y, (d + d0) / 2), P(...A, (d + d0) / 2), knobs, Math.max(0.2, half * 0.1));
      face(out, 'trim', [P(u + s * (half - w), y, d), P(u, Y - w * k, d), P(u, Y - w * k, d - 0.2), P(u + s * (half - w), y, d - 0.2)], [-F.along[0] * s, -0.4, -F.along[1] * s], SHADE);
    }
  }
  const e = d - (detail > 2 ? 0.2 : 0.02);
  // The field, open over an arch when `inside` gives its height.
  if (!inside) tri(out, 'trim', P(u - half + w, y, e), P(u + half - w, y, e), P(u, Y - w * k, e), fill);
  else for (const s of [-1, 1]) face(out, 'trim', [P(u + s * (half - w), y, e), P(u, Y - w * k, e), P(u, inside, e)], out3(F), fill);
  if (detail > 2 && eye) {
    const r = half * 0.2,
      c = inside ? inside + (Y - w * k - inside) * 0.32 : y + (Y - y) * 0.34;
    pane(out, 'trim', F, ring(u, c, r, r, 6), e + 0.03, DARK);
    hoop(out, 'trim', F, u, c, r, r, r * 0.35, e + 0.08, 6, PALE, e);
  }
  if (detail > 2) {
    const [x, , z] = P(u, 0, (d + d0) / 2),
      s = Math.max(0.22, half * 0.14);
    lathe(out, 'trim', [x, z], [[Y - s, s * 0.3, s * 0.3], [Y + s * 1.2, s * 0.35, s * 0.35], [Y + s * 1.9, s, s], [Y + s * 2.4, s * 0.3, s * 0.3], [Y + s * 3.6, 0, 0]], 4, PALE);
  }
}

/** A stepped buttress on a wall: `line` is its outer edge as [y, d], from the ground up. */
function buttress(out, F, u, half, line, detail, color = STONE, { foot = 0 } = {}) {
  const P = F.P;
  for (let i = 0; i + 1 < line.length; i++) {
    const [y, d] = line[i],
      [Y, D] = line[i + 1];
    const slope = d !== D;
    if (Math.abs(Y - y) < 0.01) continue;
    quad4(out, slope ? 'trim' : 'stone', P(u - half, y, d), P(u + half, y, d), P(u + half, Y, D), P(u - half, Y, D), slope ? PALE : color);
    for (const s of [-1, 1]) face(out, 'stone', [P(u + s * half, y, foot), P(u + s * half, y, d), P(u + s * half, Y, D), P(u + s * half, Y, foot)], [F.along[0] * s, 0, F.along[1] * s], color);
  }
  const [Y, D] = line.at(-1);
  if (D > foot + 0.01) quad4(out, 'trim', P(u - half, Y, D), P(u + half, Y, D), P(u + half, Y, foot), P(u - half, Y, foot), PALE);
}

/** A tracery parapet along a path (outside as in `sweep`), its openings drawn as triangles. */
function parapet(out, path, y, h, detail, { closed = false, thick = 0.35, step = 0.95, lip = 0.16 } = {}) {
  const foot = lip ? [[0, y - 0.45], [lip, y - 0.2], [lip, y]] : [];
  sweep(out, 'trim', path, [...foot, [0, y], [0, y + h], [-thick, y + h], [-thick, y - 0.3]], PALE, { closed });
  if (detail < 3) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    const m = Math.round((F.length - 0.3) / step);
    if (m < 1) continue;
    const w = (F.length - 0.3) / m;
    for (const k of range(m)) {
      const a = 0.15 + w * k + 0.07,
        b = 0.15 + w * (k + 1) - 0.07,
        [p, q] = k % 2 ? [y + h * 0.86, y + h * 0.2] : [y + h * 0.16, y + h * 0.82];
      face(out, 'trim', [F.P(a, p, 0.03), F.P(b, p, 0.03), F.P((a + b) / 2, q, 0.03)], out3(F), DARK);
    }
  }
}

/** A stone string running round a path. */
const string = (out, path, y, h, d, detail, color = PALE, closed = false) =>
  detail < 2 ? undefined : sweep(out, 'trim', path, detail < 3 ? [[0, y], [d, y + h], [0, y + h + 0.05]] : [[0, y], [d, y + h * 0.4], [d, y + h * 0.8], [0, y + h + 0.05]], color, { closed });

/** A slanted plane as a wall frame: u along `a`→`b`, y up the slope toward `up` (all 3D points), d along its normal. */
function slope(a, b, up) {
  const sub = (p, q) => p.map((v, i) => v - q[i]),
    unit = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
  const U = unit(sub(b, a)),
    w = sub(up, a),
    t = w[0] * U[0] + w[1] * U[1] + w[2] * U[2],
    V = unit(w.map((c, i) => c - U[i] * t));
  const N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
  return { P: (u, y, d = 0) => a.map((v, i) => v + U[i] * u + V[i] * y + N[i] * d), normal: [N[0], N[2]], along: [U[0], U[2]] };
}

/** The glazed tile roofs' dark lozenges on a slope, kept inside left(y)..right(y). */
function lozenges(out, S, left, right, high, detail, { w = 3.1, rows = 4 } = {}) {
  if (detail < 1) return;
  const h = (high - 1.2) / rows;
  for (const [a, b] of [[0.25, 0.75], [high - 0.75, high - 0.25]]) {
    if (detail > 1) flat(out, 'mark', S, Math.max(left(a), left(b)), Math.min(right(a), right(b)), a, b, 0.05, LOZENGE);
  }
  for (const j of range(rows))
    for (const i of range(Math.ceil((right(0) - left(0)) / w) + 1)) {
      const u = left(0) + (i + 0.5) * w,
        y = 0.6 + (j + 0.5) * h;
      if (u - w * 0.42 < Math.max(left(y - h / 2), left(y + h / 2)) || u + w * 0.42 > Math.min(right(y - h / 2), right(y + h / 2))) continue;
      const dia = (k) => [[u - w * 0.5 * k, y], [u, y + h * 0.5 * k], [u + w * 0.5 * k, y], [u, y - h * 0.5 * k]];
      if (detail < 2) {
        if ((i + j) % 2 === 0) pane(out, 'mark', S, dia(0.7), 0.1, LOZENGE);
        continue;
      }
      const [A, B] = [dia(0.95), dia(0.68)];
      reveal(out, 'mark', S, [...A, A[0]], [...B, B[0]], 0.05, 0.05, LOZENGE);
      if (detail > 2) pane(out, 'mark', S, dia(0.3), 0.05, LOZENGE);
    }
}

/** The gilt iron cresting on a ridge. */
function cresting(out, a, b, y, detail) {
  if (detail < 2) return;
  const F = wallFace(a, b);
  for (const [G, L] of [[F, F.length], [wallFace(b, a), F.length]]) {
    flat(out, 'mark', G, 0, L, y - 0.1, y + 0.3, 0.14, IRON);
    if (detail < 3) continue;
    const n = Math.round(L / 0.95);
    for (const i of range(n)) {
      const u = ((i + 0.5) * L) / n;
      tri(out, 'mark', G.P(u - 0.3, y + 0.3, 0.02), G.P(u + 0.3, y + 0.3, 0.02), G.P(u, y + 1.15, 0.02), IRON);
    }
  }
}

/** An arched strut from a pier at `a` (plan point) down onto... up to the wall at `b`: soffit curved, back straight. */
function flyer(out, a, b, y, Y, detail, w = 0.45) {
  const F = wallFace(a, b),
    L = F.length,
    n = detail > 2 ? 5 : 3;
  const under = range(n + 1).map((i) => [(L * i) / n, y - 1.6 + (Y - y) * Math.sin((i / n) * (Math.PI / 2))]);
  const over = range(n + 1).map((i) => [(L * i) / n, y + ((Y - y) * i) / n + 0.35]);
  for (const s of [-1, 1])
    for (const i of range(n)) face(out, 'trim', [F.P(...under[i], s * w), F.P(...under[i + 1], s * w), F.P(...over[i + 1], s * w), F.P(...over[i], s * w)], out3(F, s), STONE);
  for (const i of range(n)) face(out, 'trim', [F.P(...under[i], -w), F.P(...under[i], w), F.P(...under[i + 1], w), F.P(...under[i + 1], -w)], DOWN, SHADE);
  face(out, 'trim', [F.P(...over[0], -w), F.P(...over[0], w), F.P(...over[n], w), F.P(...over[n], -w)], UP, LEAD);
}

// ------------------------------------------------------------------------------------------------ the west towers

/** A portal of stepped arches; orders are [half, rise, depth] from the outside in. */
function portal(out, F, u, orders, low, spring, detail) {
  const n = detail > 2 ? 6 : 3;
  const lines = orders.map(([half, rise]) => arch(u, half, low, spring, rise, n));
  for (let i = 0; i + 1 < orders.length; i++) {
    reveal(out, 'trim', F, lines[i], lines[i], orders[i][2], orders[i + 1][2], i % 2 ? SHADE : SOFT);
    reveal(out, 'trim', F, lines[i], lines[i + 1], orders[i + 1][2], orders[i + 1][2], i % 2 ? PALE : SOFT);
  }
  return lines.at(-1);
}

/** Doors and carved field behind a portal's last arch. */
function doorway(out, F, u, line, half, low, lintel, top, d, detail, doors) {
  pane(out, 'trim', F, line, d, SOFT);
  const w = half / doors;
  for (const i of range(doors)) {
    const c = u - half + w * (2 * i + 1);
    flat(out, 'mark', F, c - w * 0.84, c + w * 0.84, low, lintel, d + 0.05, DOOR);
    if (detail > 2) for (const v of [0.36, 0.7]) flat(out, 'mark', F, c - w * 0.84, c + w * 0.84, low + (lintel - low) * v - 0.05, low + (lintel - low) * v + 0.05, d + 0.08, VOID);
  }
  if (detail < 3) return;
  relief(out, F, u - half * 0.88, u + half * 0.88, lintel + 0.25, lintel + 0.25 + (top - lintel) * 0.24, detail, { color: SOFT, dark: SHADE, light: PALE });
  relief(out, F, u - half * 0.7, u + half * 0.7, lintel + 0.35 + (top - lintel) * 0.3, lintel + (top - lintel) * 0.56, detail, { color: SOFT, dark: SHADE, light: PALE });
}

/** The gallery of kings: an arcade of statues between two buttresses. */
function kings(out, F, a, b, y, Y, d, detail, n) {
  flat(out, 'trim', F, a, b, y, Y, d, detail > 1 ? SHADE : STONE);
  if (detail < 2) return;
  const w = (b - a) / n;
  for (const i of range(n)) {
    const u = a + w * (i + 0.5);
    if (detail < 3) { flat(out, 'trim', F, u - w * 0.28, u + w * 0.28, y + 0.3, Y - 1, d + 0.1, PALE); continue; }
    pierced(out, 'trim', F, u - w / 2, u + w / 2, y, Y, arch(u, w * 0.38, y + 0.35, Y - 1.7, w * 0.62, 2), d + 0.35, PALE);
    const [x, , z] = F.P(u, 0, d + 0.22);
    figure(out, [x, y + 0.35, z], (Y - y) * 0.6, 2, { color: PALE });
  }
  flat(out, 'trim', F, a, b, y - 0.01, y + 0.35, d + 0.36, PALE);
}

const square = (h) => rect(TOWER[0] - h, TOWER[1] - h, TOWER[0] + h, TOWER[1] + h);
/** The clock storey's plan: a square with its corners cut. */
const cut = (h, c) => [[-h, -h + c], [-h, h - c], [-h + c, h], [h - c, h], [h, h - c], [h, -h + c], [h - c, -h], [-h + c, -h]].map(([x, z]) => [TOWER[0] + x, TOWER[1] + z]);

function towerFoot(out, detail) {
  sweep(out, 'stone', square(T0), [[0.25, -1.2], [0.25, 1.1], [0, 1.3], [0, T1]], STONE);
  if (detail > 1) for (const [y, h] of [[16.3, 0.35], [23.6, 0.25]]) string(out, square(T0), y, h, 0.25, detail, PALE, true);
  // Front (+Z), outer side (+X), and the inner and rear faces above the church's roofs.
  const [front, side] = [tangent(TOWER, T0, 0), tangent(TOWER, T0, 90)];
  for (const [F, reach] of [[front, 2.5], [side, 2.6]])
    for (const s of [-1, 1]) {
      const line = detail < 2
        ? [[-1.2, reach], [15.5, reach], [30, 1.3], [34, 1.1]]
        : [[-1.2, reach + 0.2], [1.1, reach + 0.2], [1.3, reach], [10.2, reach], [10.9, reach - 0.35], [16.4, reach - 0.35], [17.4, reach - 0.8], [25.4, reach - 0.8], [26.5, reach - 1.2], [T1 + 0.6, reach - 1.2]];
      buttress(out, F, s * 3.85, 0.98, line, detail);
      const at = (d) => { const [x, , z] = F.P(s * 3.85, 0, d); return [x, z]; };
      if (detail > 1) {
        pinnacle(out, at(0.72), 0.62, T1 + 0.6, 34.4, 39.4, detail);
        if (detail > 2) {
          pinnacle(out, at(reach - 0.42), 0.38, 16.4, 18.4, 21.6, detail);
          for (const y of [10.2, 16.4, 25.4]) flat(out, 'trim', F, s * 3.85 - 1.06, s * 3.85 + 1.06, y - 0.4, y, (y < 11 ? reach : y < 17 ? reach - 0.35 : reach - 0.8) + 0.08, PALE);
        }
      }
    }
  for (const turn of [180, 270])
    for (const s of [-1, 1]) {
      const F = tangent(TOWER, T0, turn);
      buttress(out, F, s * 3.85, 0.98, [[turn === 270 ? EAVE - 2 : 16, 1.1], [T1 - 0.6, 1.1], [T1 + 0.6, 0.6]], detail);
      const [x, , z] = F.P(s * 3.85, 0, 0.3);
      if (detail > 1) pinnacle(out, [x, z], 0.5, T1, 34, 38, detail);
    }
  // The great traceried windows with their gables.
  for (const F of [front, side]) {
    lancet(out, F, 0, 1.85, 18.5, 24.4, 3.9, detail, { lights: 4, frame: 0.42 });
    gable(out, F, 0, 2.7, 25.6, 33.4, 0, 0.7, detail, { inside: detail > 1 ? 28.9 : 0, knobs: 7 });
  }
  // Ground storey: a portal in front, a window on the side; the statue gallery above the portal.
  const P0 = 1.65;
  if (detail < 2) {
    flat(out, 'mark', front, -1.4, 1.4, 0.6, 5.5, 0.12, DOOR);
    lancet(out, side, 0, 1.6, 4.4, 9.6, 3, detail);
  } else {
    pierced(out, 'stone', front, -2.87, 2.87, -1.2, 10.4, arch(0, 2.1, 0.6, 4.3, 3.7, detail > 2 ? 6 : 3), P0, STONE);
    const last = portal(out, front, 0, detail > 2 ? [[2.1, 3.7, P0], [1.85, 3.3, 1.15], [1.6, 2.9, 0.65], [1.35, 2.5, 0.12]] : [[2.1, 3.7, P0], [1.35, 2.5, 0.12]], 0.6, 4.3, detail);
    doorway(out, front, 0, last, 1.15, 0.6, 4, 6.6, 0.12, detail, 1);
    face(out, 'trim', [front.P(-2.1, 0.6, 0), front.P(2.1, 0.6, 0), front.P(2.1, 0.6, P0), front.P(-2.1, 0.6, P0)], UP, PAVE);
    gable(out, front, 0, 2.6, 5.2, 11, P0, P0 + 0.45, detail, { inside: 8.6, knobs: 6 });
    flat(out, 'trim', front, -2.87, 2.87, 9.9, 10.4, P0 + 0.12, PALE);
    kings(out, front, -2.87, 2.87, 10.4, 15.2, P0 - 0.5, detail, 6);
    face(out, 'trim', [front.P(-2.87, 10.4, P0 - 0.5), front.P(2.87, 10.4, P0 - 0.5), front.P(2.87, 10.4, P0 + 0.12), front.P(-2.87, 10.4, P0 + 0.12)], UP, SHADE);
    const run = (d) => [front.P(-2.87, 0, d), front.P(2.87, 0, d)].map(([x, , z]) => [x, z]);
    parapet(out, run(P0 - 0.05), 15.2, 1.1, detail, { thick: 0.35 });
    face(out, 'trim', [front.P(-2.87, 15.2, 0), front.P(2.87, 15.2, 0), front.P(2.87, 15.2, P0 - 0.4), front.P(-2.87, 15.2, P0 - 0.4)], UP, PAVE);
    lancet(out, side, 0, 1.6, 4.4, 9.6, 3, detail, { lights: 3, frame: 0.36 });
  }
  // Corbel table and gallery at the top of the square.
  sweep(out, 'trim', square(T0), [[0, T1 - 0.9], [0.3, T1 - 0.25], [0.3, T1 + 0.05], ...(detail < 2 ? [] : [[0.3, T1 + 1.2], [0, T1 + 1.2]]), [-1.2, T1 + 0.05]], PALE);
}

function clockStorey(out, detail) {
  const plan = cut(4.7, 2.3);
  sweep(out, 'stone', plan, [[0, T1 - 0.5], [0, T2]], STONE);
  sweep(out, 'trim', plan, detail > 1 ? [[0, T2 - 0.6], [0.3, T2 - 0.1], [0.3, T2 + 0.15], [-1.2, T2 + 0.3]] : [[0, T2 - 0.1], [-1.2, T2 + 0.3]], PALE);
  for (const k of range(4)) {
    const F = tangent(TOWER, 4.7, k * 90);
    if (detail < 2) flat(out, 'trim', F, -1.2, 1.2, 37.8, 40.2, 0.15, SHADE);
    else {
      const n = detail > 2 ? 20 : 8;
      pane(out, 'trim', F, ring(0, 39, 1.35, 1.35, n), 0.06, PALE);
      hoop(out, 'mark', F, 0, 39, 1.05, 1.05, 0.12, 0.1, n, VOID, 0.06);
      hoop(out, 'trim', F, 0, 39, 1.35, 1.35, 0.2, 0.18, n, SHADE);
      if (detail > 2) {
        for (const h of range(12)) {
          const a = (h * Math.PI) / 6,
            [s, c] = [Math.sin(a), Math.cos(a)];
          face(out, 'mark', [[0.72, -0.06], [0.98, -0.06], [0.98, 0.06], [0.72, 0.06]].map(([r, w]) => F.P(r * s + w * c, 39 + r * c - w * s, 0.12)), out3(F), VOID);
        }
        for (const [a, l, w] of [[5.3, 0.6, 0.08], [2.1, 0.9, 0.06]]) {
          const [s, c] = [Math.sin(a), Math.cos(a)];
          face(out, 'mark', [[-0.15, -w], [l, -w], [l, w], [-0.15, w]].map(([r, v]) => F.P(r * s + v * c, 39 + r * c - v * s, 0.15)), out3(F), VOID);
        }
      }
      for (const s of [-1, 1]) lancet(out, F, s * 0.62, 0.36, 33, 34.8, 0.8, 2, { frame: 0.16 });
    }
  }
}

/** The open belfry: eight piers, sixteen tall openings in two tiers, gables and corner pinnacles. */
function belfry(out, detail) {
  const r = 4.15,
    t = 0.7,
    w = r * Math.tan(Math.PI / 8),
    v = (r - t) * Math.tan(Math.PI / 8);
  const o = { capTop: false, rotation: Math.PI / 8 };
  const R = (a) => a / Math.cos(Math.PI / 8);
  if (detail < 2) {
    lathe(out, 'stone', TOWER, [[T2, R(r), R(r)], [T3, R(r), R(r)]], 8, STONE, o);
    for (const k of range(8)) {
      const F = tangent(TOWER, r, k * 45);
      if (k % 2) buttress(out, F, 0, 0.75, [[T1, 2], [50, 1.7], [59, 0.02]], detail, STONE);
      else pane(out, 'glass', F, [[-1.15, 43.2], [-1.15, 58.5], [0, 61], [1.15, 58.5], [1.15, 43.2]], 0.1, VOID);
      if (!(k % 2)) gable(out, F, 0, 1.6, 60.5, 67.5, 0, 0.35, detail);
    }
  } else {
    lathe(out, 'trim', TOWER, [[T2 + 0.9, R(r - t) + 0.1, R(r - t) + 0.1], [T2 + 0.92, 0, 0]], 8, SHADE, o);
    for (const k of range(8)) {
      const F = tangent(TOWER, r, k * 45),
        n = detail > 2 ? 3 : 2;
      for (const s of [-1, 1]) {
        const hole = arch(s * 0.78, 0.54, 43.2, 58.6, 1.7, n);
        const [a, b] = s < 0 ? [-w, 0] : [0, w],
          [p, q] = s < 0 ? [-v, 0] : [0, v];
        pierced(out, 'stone', F, a, b, T2, T3, hole, 0, STONE);
        pierced(out, 'stone', F, p, q, T2, T3, hole, -t, SHADE, true);
        reveal(out, 'trim', F, hole, hole, 0, -t, SOFT);
        face(out, 'trim', [F.P(s * 0.78 - 0.54, 43.2, 0), F.P(s * 0.78 + 0.54, 43.2, 0), F.P(s * 0.78 + 0.54, 43.2, -t), F.P(s * 0.78 - 0.54, 43.2, -t)], UP, SOFT);
        flat(out, 'trim', F, s * 0.78 - 0.54, s * 0.78 + 0.54, 50.2, 51, -0.15, PALE);
        flat(out, 'trim', F, s * 0.78 - 0.54, s * 0.78 + 0.54, 50.2, 51, -0.5, PALE);
        if (detail > 2) {
          face(out, 'trim', [F.P(s * 0.78 - 0.54, 51, -0.15), F.P(s * 0.78 + 0.54, 51, -0.15), F.P(s * 0.78 + 0.54, 51, -0.5), F.P(s * 0.78 - 0.54, 51, -0.5)], UP, PALE);
          for (const y of [50.2, 58.4]) tri(out, 'trim', F.P(s * 0.78 - 0.54, y, -0.14), F.P(s * 0.78 - 0.54, y - 1.1, -0.14), F.P(s * 0.78 - 0.1, y, -0.14), PALE);
          for (const y of [50.2, 58.4]) tri(out, 'trim', F.P(s * 0.78 + 0.54, y - 1.1, -0.14), F.P(s * 0.78 + 0.54, y, -0.14), F.P(s * 0.78 + 0.1, y, -0.14), PALE);
        }
      }
      if (detail > 2) stud(out, 'trim', F, -0.13, 0.13, T2 + 0.3, 60, 0, 0.18, PALE, { top: false });
      gable(out, F, 0, 1.62, 60.4, 67.6, 0, 0.45, detail, { knobs: 4, eye: detail > 2 });
      // Corner shafts, and the four taller piers standing off the diagonal sides.
      const c = tangent(TOWER, R(r) - 0.1, k * 45 + 22.5).P(0, 0, 0);
      pinnacle(out, [c[0], c[2]], 0.4, T2, 64.5, 70.4, detail, { turn: k * 45 + 22.5 });
      if (k % 2) {
        const at = (d) => { const p = F.P(0, 0, d); return [p[0], p[2]]; };
        pinnacle(out, at(1.35), 0.78, T1, 45.5, 49.4, detail > 2 ? 3 : 2, { turn: 45 });
        pinnacle(out, at(1.2), 0.5, 45.5, 54.4, 60.2, detail, { turn: 45 });
        stud(out, 'trim', F, -0.28, 0.28, 45, 46.2, 0, 1, PALE, { bottom: true });
        stud(out, 'trim', F, -0.22, 0.22, 52.4, 53.4, 0, 1, PALE, { bottom: true });
        if (detail > 2) for (const g of [-1, 1]) {
          const p = F.P(g * 0.95, 0, 1.5);
          pinnacle(out, [p[0], p[2]], 0.32, 36, 41.6, 45.2, 3, { turn: 45 });
        }
      }
    }
  }
  const crown = range(8).map((k) => {
    const a = ((k * 45 + 22.5) * Math.PI) / 180;
    return [TOWER[0] + R(r) * Math.sin(a), TOWER[1] + R(r) * Math.cos(a)];
  }).reverse();
  sweep(out, 'trim', outwardRing(crown), detail > 1 ? [[0, T3 - 0.5], [0.35, T3], [0.35, T4 - 0.6], [0.05, T4 - 0.6], [0.05, T3 + 0.2], [-0.75, T3 + 0.2]] : [[0, T3 - 0.2], [0.25, T4 - 0.6], [-1, T4 - 0.6]], PALE);
  if (detail > 2) for (const k of range(8)) {
    const F = tangent(TOWER, r + 0.35, k * 45);
    for (const i of range(4)) pane(out, 'trim', F, ring(-1.35 + i * 0.9, T3 + 1.1, 0.28, 0.5, 4), 0.03, DARK);
  }
}

/** The pierced stone spire: eight faces, each a ladder of open panels. */
function spireOf(out, detail) {
  const base = 3.55,
    tip = 0.62,
    top = 92.4;
  const c = Math.cos(Math.PI / 8),
    o = { capTop: false, rotation: Math.PI / 8 };
  if (detail < 2) {
    lathe(out, 'trim', TOWER, [[T3, base / c, base / c], [top, tip / c, tip / c]], 8, detail ? PALE : STONE, o);
    if (detail) for (const k of range(8)) for (const [y, h] of [[70.5, 3.6], [76, 3], [81, 2.4]]) {
      const F = tangent(TOWER, 0, k * 45),
        q = (Y, s) => { const a = base + ((tip - base) * (Y - T3)) / (top - T3); return F.P(s * a * 0.2, Y, a + 0.1); };
      quad4(out, 'glass', q(y, -1), q(y, 1), q(y + h, 1), q(y + h, -1), DARK);
    }
  } else {
    const rows = detail > 2 ? 11 : 6;
    // Panel heights shrink toward the tip.
    const ys = range(rows + 1).map((i) => { const f = i / rows; return T4 - 0.4 + (top - T4 + 0.4) * (f * 1.32 - f * f * 0.32); });
    const at = (y) => base + ((tip - base) * (y - T3)) / (top - T3);
    lathe(out, 'trim', TOWER, [[T3, base / c, base / c], [T4 - 0.4, at(T4 - 0.4) / c, at(T4 - 0.4) / c]], 8, PALE, o);
    lathe(out, 'trim', TOWER, [[T3 + 0.1, base / c, base / c], [T3 + 0.12, 0, 0]], 8, SHADE, o);
    for (const k of range(8)) {
      const F = tangent(TOWER, 0, k * 45);
      const put = (y, u, d = 0) => F.P(u, y, at(y) - d);
      for (const i of range(rows)) {
        const [y, Y] = [ys[i], ys[i + 1]],
          W = (h) => at(h) * Math.tan(Math.PI / 8);
        const pair = detail > 2 && i < 5;
        const cells = pair ? [[-1, 0], [0, 1]] : [[-1, 1]];
        for (const [a, b] of cells)
          for (const inner of detail > 2 ? [0, 1] : [0]) {
            // An open lozenge-headed panel: its frame is drawn as a ring of four strips.
            const m = 0.24,
              e = (Y - y) * 0.2,
              d = inner * 0.22;
            const out4 = [[y, a * W(y)], [y, b * W(y)], [Y, b * W(Y)], [Y, a * W(Y)]];
            const mid = (a + b) / 2;
            const hole = [[y + e, a, 1], [y + e, b, 1], [Y - e * 1.8, b, 1], [Y - e, mid, 0], [Y - e * 1.8, a, 1]].map(([h, s, edge]) => [h, s * W(h) + (edge ? (s === a ? 1 : -1) * (m + 0.07 * W(h)) : 0)]);
            const G = (p) => put(p[0], p[1], d);
            const dir = out3(F, inner ? -1 : 1),
              tint = inner ? SHADE : PALE;
            face(out, 'trim', [G(out4[0]), G(out4[1]), G(hole[1]), G(hole[0])], dir, tint);
            face(out, 'trim', [G(out4[1]), G(out4[2]), G(hole[2]), G(hole[1])], dir, tint);
            face(out, 'trim', [G(out4[2]), G(hole[3]), G(hole[2])], dir, tint);
            face(out, 'trim', [G(out4[3]), G(out4[2]), G(hole[3])], dir, tint);
            face(out, 'trim', [G(out4[0]), G(hole[0]), G(hole[4]), G(out4[3])], dir, tint);
            face(out, 'trim', [G(out4[3]), G(hole[4]), G(hole[3])], dir, tint);
          }
      }
      if (detail > 2) {
        const a = ((k * 45 + 22.5) * Math.PI) / 180,
          e = (y) => [TOWER[0] + (at(y) / c + 0.08) * Math.sin(a), y, TOWER[1] + (at(y) / c + 0.08) * Math.cos(a)];
        crockets(out, e(T4 - 0.4), e(top - 0.6), 13, 0.3);
      }
    }
  }
  if (detail < 1) return lathe(out, 'trim', TOWER, [[top, 0.7, 0.7], [97, 0.8, 0.8], [99, 0, 0]], 4, PALE, { capTop: false });
  const s = detail > 2 ? 8 : 4;
  lathe(out, 'trim', TOWER, [[top - 0.1, 0.95, 0.95], [top + 0.5, 0.95, 0.95], [top + 0.7, 0.42, 0.42], [94, 0.4, 0.4], [94.5, 1.15, 1.15], [95.2, 0.5, 0.5], [96, 0.45, 0.45], [96.5, 0.85, 0.85], [97.2, 0.35, 0.35], [97.6, 0.3, 0.3]], s, PALE, { capTop: false });
  lathe(out, 'mark', TOWER, [[97.5, 0.3, 0.3], [98.1, 0.42, 0.42], [99, 0, 0]], s, GOLD, { capTop: false });
}

// ------------------------------------------------------------------------------------------------ the west front

function front(out, detail) {
  const Z = 45.2,
    W = 5.4;
  const F = facade([0, Z], [1, 0]),
    wall = facade([0, 43.5], [1, 0]);
  if (detail < 2) {
    flat(out, 'stone', F, -W, W, -1.2, 15.4, 0, STONE);
    quad4(out, 'trim', F.P(-W, 15.4, 0), F.P(W, 15.4, 0), F.P(W, 15.4, -1.7), F.P(-W, 15.4, -1.7), PAVE);
    flat(out, 'stone', wall, -W, W, 15.2, 36.5, 0, STONE);
    quad4(out, 'trim', wall.P(-W, 36.5, 0), wall.P(W, 36.5, 0), wall.P(W, 36.5, -1), wall.P(-W, 36.5, -1), PAVE);
    pane(out, 'trim', F, [[-4.3, 0.6], [-4.3, 7], [0, 13.6], [4.3, 7], [4.3, 0.6]], 0.12, SHADE);
    flat(out, 'mark', F, -2, 2, 0.6, 4.4, 0.25, DOOR);
    gable(out, F, 0, 5, 9.5, 20.4, 0, 0.4, detail);
    pane(out, 'glass', wall, ring(0, 22.2, 4, 4, 8), 0.15, GLASS);
    return gable(out, wall, 0, 5.2, 34, 45, -1.2, 0.3, detail);
  }
  // The splayed main portal.
  const n = detail > 2 ? 6 : 3;
  pierced(out, 'stone', F, -W, W, -1.2, 15.2, arch(0, 4.35, 0.6, 7, 6.6, n), 0, STONE);
  const orders = detail > 2
    ? [[4.35, 6.6, 0], [4, 6.15, -0.4], [3.7, 5.75, -0.8], [3.4, 5.35, -1.2], [3.1, 4.95, -1.6], [2.8, 4.55, -2.1]]
    : [[4.35, 6.6, 0], [3.6, 5.6, -1], [2.8, 4.55, -2.1]];
  const last = portal(out, F, 0, orders, 0.6, 7, detail);
  doorway(out, F, 0, last, 2.45, 0.6, 4.3, 11.4, -2.1, detail, 2);
  face(out, 'trim', [F.P(-4.35, 0.6, -2.1), F.P(4.35, 0.6, -2.1), F.P(4.35, 0.6, 0), F.P(-4.35, 0.6, 0)], UP, PAVE);
  if (detail > 2) {
    for (const s of [-1, 1]) for (const [u, d] of [[4.15, -0.2], [3.85, -0.6], [3.55, -1], [3.25, -1.4]]) {
      const p = F.P(s * u, 0, d);
      figure(out, [p[0], 2.9, p[2]], 2, 2, { color: PALE });
    }
    flat(out, 'trim', F, -0.18, 0.18, 0.6, 4.3, -2.0, PALE);
  }
  gable(out, F, 0, 5.15, 9.6, 20.4, 0, 0.5, detail, { inside: 14.5, knobs: 11 });
  parapet(out, [F.P(-W, 0, 0), F.P(W, 0, 0)].map(([x, , z]) => [x, z]), 15.2, 1.1, detail);
  face(out, 'trim', [F.P(-W, 15.2, 0), F.P(W, 15.2, 0), F.P(W, 15.2, -1.8), F.P(-W, 15.2, -1.8)], UP, PAVE);
  // The rose in its square field.
  flat(out, 'stone', wall, -W, W, 14.8, 28, 0, STONE);
  const R0 = 3.95,
    c = 22.1,
    m = detail > 2 ? 28 : 12;
  pane(out, 'glass', wall, ring(0, c, R0, R0, m), 0.04, LIGHT);
  hoop(out, 'trim', wall, 0, c, R0, R0, 0.55, 0.45, m, PALE);
  if (detail > 2) {
    const edge = ring(0, c, R0, R0, m);
    edge.push(edge[0]);
    reveal(out, 'trim', wall, edge, edge, 0.45, 0.04, SHADE);
    hoop(out, 'trim', wall, 0, c, 0.55, 0.55, 0.2, 0.2, 12, PALE, 0.04);
    for (const i of range(12)) {
      const a = (i * Math.PI) / 6,
        [s, k] = [Math.sin(a), Math.cos(a)];
      face(out, 'trim', [[0.7, -0.08], [2.7, -0.08], [2.7, 0.08], [0.7, 0.08]].map(([r, w]) => wall.P(r * s + w * k, c + r * k - w * s, 0.18)), out3(wall), PALE);
      const b = a + Math.PI / 12;
      hoop(out, 'trim', wall, 3.05 * Math.sin(b), c + 3.05 * Math.cos(b), 0.56, 0.56, 0.17, 0.2, 8, PALE, 0.04);
      hoop(out, 'trim', wall, 1.75 * Math.sin(b), c + 1.75 * Math.cos(b), 0.24, 0.24, 0.1, 0.18, 6, PALE, 0.04);
    }
    for (const s of [-1, 1]) for (const y of [17.9, 26.3]) {
      pane(out, 'trim', wall, ring(s * 4.3, y, 0.62, 0.62, 8), 0.05, SHADE);
      hoop(out, 'trim', wall, s * 4.3, y, 0.62, 0.62, 0.14, 0.14, 8, PALE);
    }
  } else for (const i of range(4)) {
    const [s, k] = [Math.sin((i * Math.PI) / 4), Math.cos((i * Math.PI) / 4)];
    face(out, 'trim', [[-3.9, -0.12], [3.9, -0.12], [3.9, 0.12], [-3.9, 0.12]].map(([r, w]) => wall.P(r * s + w * k, c + r * k - w * s, 0.18)), out3(wall), PALE);
  }
  const run = (d) => [wall.P(-W, 0, d), wall.P(W, 0, d)].map(([x, , z]) => [x, z]);
  sweep(out, 'trim', run(0), [[0, 27.4], [0.5, 27.8], [0.5, 28.2], [-0.05, 28.3]], PALE, { closed: false });
  // Three gabled screens, an open gallery, and the main gable.
  flat(out, 'stone', wall, -W, W, 28, 36.4, 0, SOFT);
  for (const i of [-1, 0, 1]) {
    lancet(out, wall, i * 3.45, 1.35, 28.8, 31, 2.5, detail, { lights: 3, frame: 0.24 });
    gable(out, wall, i * 3.45, 1.72, 31.4, 36.6, 0, 0.45, detail, { inside: 33.9, knobs: 5 });
    if (detail > 2) for (const s of [-1.72, 1.72]) if (i === 0 || s * i > 0) {
      const p = wall.P(i * 3.45 + s, 0, 0.3);
      pinnacle(out, [p[0], p[2]], 0.2, 28.4, 34.4, 37, 3);
    }
  }
  parapet(out, run(0.05), 36.6, 1.3, detail, { thick: 1.2 });
  face(out, 'trim', [wall.P(-W, 36.6, -1.1), wall.P(W, 36.6, -1.1), wall.P(W, 36.6, 0), wall.P(-W, 36.6, 0)], UP, PAVE);
  gable(out, wall, 0, 5.1, 34.2, 44.6, -1.2, 0.62, detail, { knobs: 10, eye: false });
  if (detail > 2) {
    for (const u of [-1.35, -0.45, 0.45, 1.35]) lancet(out, wall, u, 0.32, 36.2, 38.2, 0.7, 2, { d: 0.42, frame: 0.12, glass: DARK });
    pane(out, 'trim', wall, ring(0, 40.6, 0.8, 0.8, 8), 0.5, SHADE);
    hoop(out, 'trim', wall, 0, 40.6, 0.8, 0.8, 0.18, 0.6, 8, PALE, 0.42);
  }
}
/** The wall behind the front's gable, closing the nave roof. */
const frontBack = (out) => face(out, 'stone', [[-5.4, 27, 42.3], [5.4, 27, 42.3], [5.4, 36.6, 42.3], [0, 44.6, 42.3], [-5.4, 36.6, 42.3]], [0, 0, -1], SHADE);

// ------------------------------------------------------------------------------------------------ nave, aisles, transept

const BAYS = [3.1, 9.6, 15.5, 21.4, 27.3, 33.9];
const CHOIR = [-9.9, -17, -24.2];

/** One clerestory bay: a gabled window over the aisle roof. */
function clerestory(out, F, u, half, detail) {
  if (detail < 1) return;
  lancet(out, F, u, half, 19, 23.2, 2.9, detail, { lights: 3, frame: 0.3 });
  if (detail > 1) gable(out, F, u, half + 0.62, 24.2, 30.4, 0, 0.4, detail, { inside: 26.6, knobs: 5, eye: detail > 2 });
}

function vessel(out, detail) {
  // Walls stand above the aisles only: nave, choir, then the parapet.
  const runs = [[[HALF, 33.95], [HALF, 3.1]], [[HALF, -9.9], [HALF, APSE[1]], ...range(3).map((i) => { const a = ((54 - 36 * i) * Math.PI) / 180; return [HALF * Math.sin(a), APSE[1] - HALF * Math.cos(a)]; }).slice(0, 2), [0, APSE[1] - HALF * Math.cos((18 * Math.PI) / 180)]]];
  for (const run of runs) {
    wallRun(out, 'stone', run, 13, EAVE, STONE);
    if (detail > 1) parapet(out, run, EAVE, 1.1, detail, { thick: 0.3 });
    else sweep(out, 'trim', run, [[0, EAVE], [0.1, EAVE + 0.9], [-0.4, EAVE + 0.9]], PALE, { closed: false });
  }
  const F = facade([HALF, 0], [0, -1]);
  const piers = [];
  for (const list of [BAYS, CHOIR]) for (let i = 0; i + 1 < list.length; i++) {
    clerestory(out, F, -(list[i] + list[i + 1]) / 2, 1.75, detail);
    piers.push(list[i]);
  }
  if (detail > 1) for (const z of piers.filter((z) => z !== 3.1 && z !== -9.9)) pinnacle(out, [HALF + 0.3, z], 0.34, 24, 29, 32.4, detail);
  // Roof halves with their pattern; the choir's ends in the apse's half pyramid.
  const roof = (z0, z1) => {
    const S = slope([HALF + 0.05, EAVE + 0.3, z1], [HALF + 0.05, EAVE + 0.3, z0], [0, RIDGE, z1]);
    const h = Math.hypot(HALF, RIDGE - EAVE - 0.3);
    quad4(out, 'tile', S.P(0, -0.2), S.P(z1 - z0, -0.2), S.P(z1 - z0, h), S.P(0, h), TILE);
    return [S, h, z1 - z0];
  };
  const nave = roof(AXIS, 42.5),
    choir = roof(APSE[1], AXIS);
  // The pattern stops at the transept's valleys and behind the towers.
  lozenges(out, nave[0], () => 0.4, (y) => 42.5 - AXIS - 6.6 * (1 - y / nave[1]), nave[1], detail);
  lozenges(out, choir[0], (y) => 6.6 * (1 - y / choir[1]), () => choir[2], choir[1], detail);
}
function apse(out, detail) {
  const at = (deg, r = HALF) => [APSE[0] + r * Math.sin((deg * Math.PI) / 180), APSE[1] - r * Math.cos((deg * Math.PI) / 180)];
  for (const k of [-2, -1, 0, 1, 2]) {
    const [a, b] = [at(k * 36 + 18, HALF + 0.05), at(k * 36 - 18, HALF + 0.05)];
    const S = slope([a[0], EAVE + 0.3, a[1]], [b[0], EAVE + 0.3, b[1]], [APSE[0], RIDGE, APSE[1]]);
    tri(out, 'tile', [a[0], EAVE + 0.1, a[1]], [b[0], EAVE + 0.1, b[1]], [APSE[0], RIDGE, APSE[1]], TILE);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      h = Math.hypot(HALF * Math.cos(Math.PI / 10), RIDGE - EAVE - 0.3);
    if (detail > 1) for (const j of range(5)) {
      const y = 1.7 + j * 2.35,
        g = Math.min(1.5, (L / 2) * (1 - (y + 0.6) / h));
      const dia = (q) => [[L / 2 - g * q, y], [L / 2, y + 1.15 * q], [L / 2 + g * q, y], [L / 2, y - 1.15 * q]];
      const [A, B] = [dia(0.95), dia(0.62)];
      reveal(out, 'mark', S, [...A, A[0]], [...B, B[0]], 0.05, 0.05, LOZENGE);
      if (detail > 2) pane(out, 'mark', S, dia(0.25), 0.05, LOZENGE);
    }
    clerestory(out, tangent(APSE, HALF * Math.cos(Math.PI / 10), 180 - k * 36), 0, 1.15, detail);
  }
  if (detail > 1) for (const deg of [-54, -18, 18, 54]) {
    const p = at(deg, HALF + 0.3);
    pinnacle(out, p, 0.34, 24, 29, 32.4, detail, { turn: 180 - deg });
  }
  if (detail > 1) {
    lathe(out, 'mark', APSE, [[RIDGE - 0.4, 0.4, 0.4], [RIDGE + 1.2, 0.18, 0.18], [RIDGE + 1.5, 0.35, 0.35], [RIDGE + 1.9, 0.08, 0.08], [RIDGE + 4.4, 0.05, 0.05]], detail > 2 ? 6 : 4, GOLD);
    block(out, 'mark', -0.8, APSE[1] - 0.06, 0.8, APSE[1] + 0.06, RIDGE + 3.2, RIDGE + 3.4, GOLD, { bottom: true });
  }
}

/** The aisles outside the nave, with their buttresses and struts. */
function aisle(out, detail) {
  const run = [[SIDE, 33.95], [SIDE, 3.1]];
  wallRun(out, 'stone', run, -1.2, LOW, STONE);
  if (detail > 1) {
    sweep(out, 'trim', run, [[0.35, -1.2], [0.35, 1], [0, 1.3]], SOFT, { closed: false });
    parapet(out, run, LOW, 1.2, detail);
  } else sweep(out, 'trim', run, [[0, LOW], [0.15, LOW + 1.2], [-0.4, LOW + 1.2]], PALE, { closed: false });
  quad4(out, 'tile', [SIDE - 0.2, LOW + 0.1, 33.95], [SIDE - 0.2, LOW + 0.1, 3.1], [HALF, 18.2, 3.1], [HALF, 18.2, 33.95], LEAD);
  const F = facade([SIDE, 0], [0, -1]);
  for (const i of [1, 2, 3, 4]) {
    if (detail) lancet(out, F, -(BAYS[i] + BAYS[i + 1]) / 2 - (i === 1 ? 0.3 : 0), 1.45, 3.6, 8.2, 3, detail, { lights: 3, frame: 0.34 });
    const z = BAYS[i];
    if (i > 1 && detail) buttress(out, F, -z, 0.85, detail > 1 ? [[-1.2, 1.2], [1.1, 1.2], [1.3, 1.05], [8.4, 1.05], [9.2, 0.7], [LOW + 1.6, 0.7]] : [[-1.2, 1.1], [LOW + 1.6, 0.8]], detail, STONE, { foot: detail > 1 ? -0.9 : 0 });
    if (detail < 1) continue;
    pinnacle(out, [SIDE - 0.1, z], 0.62, LOW, 21, 26.4, detail);
    if (detail > 1) flyer(out, [SIDE - 0.6, z], [HALF, z], 19.6, 24.6, detail);
    if (detail > 2 && i > 1) gable(out, F, -z, 0.85, 12.6, 15.8, 0.7, 0.8, 2);
  }
}

/** A steep little roof over the chapels in the transept's corners. */
function corner(out, sign, detail) {
  // Plan on the +Z side; the choir side is a little deeper.
  const [near, far] = sign > 0 ? [3.1, 10.25] : [-9.9, -16.7];
  const ringOf = [[SIDE - 0.4, near], [SIDE - 0.4, far], [21, far], [23.4, far - sign * 1.9], [23.9, far - sign * 3], [23.9, near]];
  const plan = sign > 0 ? ringOf : ringOf.slice().reverse();
  const open = sign > 0 ? plan.slice(1) : plan.slice(0, -1);
  wallRun(out, 'stone', open, -1.2, LOW, STONE);
  if (detail > 1) {
    sweep(out, 'trim', open, [[0.3, -1.2], [0.3, 1], [0, 1.3]], SOFT, { closed: false });
    parapet(out, open, LOW, 1.2, detail);
  } else sweep(out, 'trim', open, [[0, LOW], [0.15, LOW + 1.1], [-0.4, LOW + 1.1]], PALE, { closed: false });
  const tip = [18.8, 21, near];
  for (let i = 0; i + 1 < plan.length; i++) {
    const [a, b] = [plan[i], plan[i + 1]];
    face(out, 'tile', [[a[0], LOW + 0.1, a[1]], [b[0], LOW + 0.1, b[1]], tip], [(a[0] + b[0]) / 2 - tip[0], 3, (a[1] + b[1]) / 2 - tip[2]], LEAD);
  }
  if (detail < 1) return;
  const long = wallFace(...(sign > 0 ? [open[0], open[1]] : [open[3], open[4]]));
  lancet(out, long, long.length / 2 + (sign > 0 ? 0.6 : -0.6), 1.35, 3.6, 8.6, 2.9, detail, { lights: 3, frame: 0.34 });
  const flank = wallFace(...(sign > 0 ? [open[3], open[4]] : [open[0], open[1]]));
  lancet(out, flank, flank.length / 2, 1.05, 3.6, 8.6, 2.5, detail, { lights: 2, frame: 0.3 });
  if (detail > 1) for (const [x, z] of [[21.6, far - sign * 0.3], [23.6, far - sign * 2.4]]) pinnacle(out, [x, z], 0.55, -1.2, 15.6, 20.4, detail, { turn: 25 });
}

/** The transept: roof, side walls, and its show front on +X. */
function transept(out, detail) {
  const w = 6.55,
    X = 27.9;
  for (const s of [1, -1]) {
    const z = AXIS + s * w;
    const run = s > 0 ? [[HALF, z], [X, z]] : [[X, z], [HALF, z]];
    wallRun(out, 'stone', run, 13, EAVE, STONE);
    wallRun(out, 'stone', s > 0 ? [[23.9, z], [X, z]] : [[X, z], [23.9, z]], -1.2, 13, STONE);
    if (detail > 1) parapet(out, run, EAVE, 1.1, detail, { thick: 0.3 });
    const F = facade([0, z], [s, 0]);
    if (detail) for (const x of [11.4, 18.2]) clerestory(out, F, s * x, 1.6, detail);
    if (detail > 1) {
      for (const x of [14.8, 21.8]) pinnacle(out, [x, z + s * 0.3], 0.34, 21, 29, 32.4, detail);
      lancet(out, F, s * 25.8, 0.55, 18, 22.5, 1.2, detail, { lights: 1, frame: 0.2 });
    }
    const S = s > 0 ? slope([0, EAVE + 0.3, z + 0.05], [X, EAVE + 0.3, z + 0.05], [0, RIDGE, AXIS]) : slope([X, EAVE + 0.3, z - 0.05], [0, EAVE + 0.3, z - 0.05], [X, RIDGE, AXIS]);
    const h = Math.hypot(w, RIDGE - EAVE - 0.3);
    quad4(out, 'tile', S.P(0, -0.2), S.P(X, -0.2), S.P(X, h), S.P(0, h), TILE);
    if (s > 0) lozenges(out, S, (y) => 6.7 * (1 - y / h), () => X - 0.3, h, detail);
    else lozenges(out, S, () => 0.3, (y) => X - 6.7 * (1 - y / h), h, detail);
  }
  const F = facade([X, AXIS], [0, -1]);
  const P = F.P;
  if (detail < 2) {
    flat(out, 'stone', F, -w, w, -1.2, 28, 0, STONE);
    stud(out, 'stone', F, -5, 5, -1.2, 10, 0, 0.9, STONE);
    for (const u of detail ? [-3.2, 0, 3.2] : []) pane(out, 'trim', F, [[u - 1.2, 0], [u - 1.2, 4], [u, 6.3], [u + 1.2, 4], [u + 1.2, 0]], 1, DARK);
    lancet(out, F, 0, 3.5, 10.6, 19.3, 5.7, detail);
    gable(out, F, 0, 6.5, 27.9, 42, 0, 0.05, detail);
    tri(out, 'stone', P(6.5, 27.9, 0), P(-6.5, 27.9, 0), P(0, 42, 0), STONE);
    for (const s of [-1, 1]) lathe(out, 'stone', [X + 0.1, AXIS + s * 5.75], [[-1.2, 1.15, 1.15], [31, 1.15, 1.15], [38.6, 0, 0]], detail ? 6 : 4, STONE);
    return;
  }
  flat(out, 'stone', F, -w, w, 9, 28, 0, STONE);
  // The porch: three pointed openings before a shaded wall.
  const back = -0.9,
    D = 0.9;
  for (const i of [-1, 0, 1]) {
    const hole = arch(i * 3.2, 1.2, 0.3, 4, 2.4, detail > 2 ? 5 : 3);
    pierced(out, 'stone', F, i * 3.2 - 1.6 - (i < 0 ? 0.3 : 0), i * 3.2 + 1.6 + (i > 0 ? 0.3 : 0), -1.2, 9, hole, D, STONE);
    reveal(out, 'trim', F, hole, hole, D, back, SOFT);
    pane(out, 'trim', F, hole, back, SHADE);
    face(out, 'trim', [P(i * 3.2 - 1.2, 0.3, back), P(i * 3.2 + 1.2, 0.3, back), P(i * 3.2 + 1.2, 0.3, D), P(i * 3.2 - 1.2, 0.3, D)], UP, PAVE);
    if (!i) flat(out, 'mark', F, -0.85, 0.85, 0.3, 3.5, back + 0.06, DOOR);
    else lancet(out, F, i * 3.2, 0.5, 1.6, 3.6, 1.1, 2, { d: back, frame: 0.12 });
    if (detail > 2) {
      const o = arch(i * 3.2, 1.45, 2.6, 4, 2.9, 5);
      reveal(out, 'trim', F, o, arch(i * 3.2, 1.2, 2.6, 4, 2.4, 5), D + 0.15, D + 0.15, PALE);
      reveal(out, 'trim', F, o, o, D, D + 0.15, PALE);
      gable(out, F, i * 3.2, 1.35, 5.6, 8.6, D, D + 0.2, 3, { inside: 7.2, knobs: 3 });
    }
  }
  for (const s of [-1, 1]) face(out, 'stone', [P(s * 5.1, -1.2, 0), P(s * 5.1, -1.2, D), P(s * 5.1, 9, D), P(s * 5.1, 9, 0)], [0, 0, -s], STONE);
  const run = [P(-5.1, 0, D), P(5.1, 0, D)].map(([x, , z]) => [x, z]);
  parapet(out, run, 9, 1.1, detail);
  face(out, 'trim', [P(-5.1, 9, 0), P(5.1, 9, 0), P(5.1, 9, D), P(-5.1, 9, D)], UP, PAVE);
  // The great window under its gable, the gallery, and the traceried main gable.
  lancet(out, F, 0, 3.5, 10.6, 19.3, 5.7, detail, { lights: 6, frame: 0.6, rail: 13.6 });
  if (detail > 2) {
    hoop(out, 'trim', F, 0, 21.9, 0.5, 0.5, 0.14, 0.14, 8, PALE, 0.05);
    for (const u of [-2.35, 0, 2.35]) hoop(out, 'trim', F, u, 18.3, 0.42, 0.42, 0.12, 0.14, 8, PALE, 0.05);
  }
  gable(out, F, 0, 4.55, 20.4, 32, 0, 0.75, detail, { inside: 26, knobs: 11 });
  sweep(out, 'trim', [[X, AXIS + w], [X, AXIS - w]], [[0, 26.2], [0.35, 26.6], [0.35, 26.95], [-0.5, 27]], PALE, { closed: false });
  parapet(out, [[X + 0.15, AXIS + 4.7], [X + 0.15, AXIS - 4.7]], 27.1, 1.1, detail, { lip: 0 });
  gable(out, F, 0, 6.5, 27.4, 42, -0.9, 0.35, detail, { knobs: 13, eye: false, fill: SOFT });
  face(out, 'stone', [P(6.5, 27.2, -0.9), P(-6.5, 27.2, -0.9), P(0, 42, -0.9)], out3(F, -1), SHADE);
  const rows = [[-3.4, 28.6, 31.6], [-1.75, 28.6, 35.4], [0, 32.6, 38.8], [1.75, 28.6, 35.4], [3.4, 28.6, 31.6]];
  if (detail > 2) for (const [u, y, Y] of rows) {
    lancet(out, F, u, 0.55, y, Y - 1.1, 1.1, 3, { d: 0.16, frame: 0.16, lights: 2, glass: SHADE });
    for (const s of [-1, 1]) stud(out, 'trim', F, u + s * 0.86 - 0.08, u + s * 0.86 + 0.08, y, Y + 0.4, 0.15, 0.5, PALE);
  } else for (const [u, y, Y] of rows) flat(out, 'trim', F, u - 0.5, u + 0.5, y, Y, 0.36, SHADE);
  // Open stair turrets at the corners.
  for (const s of [-1, 1]) {
    const at = [X + 0.1, AXIS + s * 5.75],
      n = detail > 2 ? 8 : 6;
    lathe(out, 'stone', at, [[-1.2, 1.45, 1.45], [1, 1.45, 1.45], [1.3, 1.25, 1.25], [10, 1.25, 1.25], [10.4, 1.12, 1.12], [30.6, 1.12, 1.12]], n, STONE, { capTop: false, rotation: Math.PI / n });
    lathe(out, 'trim', at, [[30.6, 1.12, 1.12], [31, 1.45, 1.45], [31.6, 1.45, 1.45], [31.9, 0.95, 0.95], [37.4, 0.16, 0.16], [37.7, 0.5, 0.5], [38.6, 0, 0]], n, PALE, { capTop: false, rotation: Math.PI / n });
    for (const k of range(n)) {
      const G = tangent(at, 1.12 * Math.cos(Math.PI / n), (k * 360) / n);
      if (G.normal[0] < -0.3) continue;
      for (const [y, Y] of [[11.2, 14.4], [15.2, 18.4], [19.2, 22.4], [23.2, 26], [27, 30]]) {
        if (detail > 2) pane(out, 'glass', G, arch(0, 0.24, y, Y - 0.5, 0.5, 1), 0.04, DARK);
        else flat(out, 'glass', G, -0.26, 0.26, y, Y, 0.05, DARK);
      }
      if (detail > 2) gable(out, tangent(at, 1.36, (k * 360) / n), 0, 0.5, 31.2, 33.4, -0.2, 0.05, 2);
    }
    if (detail > 2) for (const y of [14.7, 18.7, 22.7, 26.4]) lathe(out, 'trim', at, [[y - 0.12, 1.12, 1.12], [y, 1.3, 1.3], [y + 0.2, 1.3, 1.3], [y + 0.32, 1.12, 1.12]], n, PALE, { capTop: false, rotation: Math.PI / n });
  }
}

// ------------------------------------------------------------------------------------------------ choir and flèche

/** Ambulatory and chapels: the ring round the choir, half of it on +X. */
function ambulatory(out, detail) {
  const at = (deg, r) => [r * Math.sin((deg * Math.PI) / 180), APSE[1] - r * Math.cos((deg * Math.PI) / 180)];
  const step = 180 / 7;
  const bay = [];
  for (const k of range(4)) {
    const mid = 90 - step * (k + 0.5);
    bay.push(at(mid + step / 2, 15.9));
    if (detail > 0) bay.push(at(mid + 7.2, 17.1));
    if (k === 3) bay.push([0, APSE[1] - 17.1 * Math.cos((7.2 * Math.PI) / 180)]);
    else if (detail > 0) bay.push(at(mid - 7.2, 17.1));
  }
  const run = [[21, -16.6], [21, -23.6], [16.4, -23.6], ...bay];
  wallRun(out, 'stone', run, -1.2, LOW, STONE);
  if (detail > 1) {
    sweep(out, 'trim', run, [[0.3, -1.2], [0.3, 1], [0, 1.3]], SOFT, { closed: false });
    parapet(out, run, LOW, 1.2, detail);
  } else sweep(out, 'trim', run, [[0, LOW], [0.15, LOW + 1.1], [-0.4, LOW + 1.1]], PALE, { closed: false });
  // Low roofs up to the choir's wall: a fan of slopes over the same corners.
  const inner = (p) => {
    if (p[1] > APSE[1]) return [HALF, 17.6, p[1]];
    const a = Math.atan2(p[0], APSE[1] - p[1]);
    return [HALF * 0.96 * Math.sin(a), 17.6, APSE[1] - HALF * 0.96 * Math.cos(a)];
  };
  for (let i = 0; i + 1 < run.length; i++) {
    const [a, b] = [run[i], run[i + 1]];
    if (i === 1) {
      // The side chapel's end gable, where the ring's roof starts lower.
      face(out, 'trim', [[a[0], LOW, a[1]], [b[0], LOW, b[1]], inner(b)], [0, 0, -1], SOFT);
      continue;
    }
    const [p, q] = [inner(a), inner(b)];
    for (const t of [[[a[0], LOW, a[1]], [b[0], LOW, b[1]], q], [[a[0], LOW, a[1]], q, p]]) face(out, 'tile', t, UP, LEAD);
  }
  // The same slope runs on under the corner chapel's own roof as far as the transept.
  quad4(out, 'tile', [21, LOW, -9.9], [21, LOW, -16.6], [HALF, 17.6, -16.6], [HALF, 17.6, -9.9], LEAD);
  if (detail < 1) return;
  const F = facade([21, 0], [0, -1]);
  lancet(out, F, 20.1, 1.3, 3.6, 8.6, 2.9, detail, { lights: 3, frame: 0.34 });
  for (const k of range(4)) {
    const mid = 90 - step * (k + 0.5);
    const G = tangent(APSE, 17.1 * Math.cos((7.2 * Math.PI) / 180), 180 - mid);
    if (k < 3 || detail > 1) (k < 3 ? (o, f) => f(o) : (o, f) => f(o))(out, (o) => k < 3 && lancet(o, G, 0, 1.1, 3.6, 8.6, 2.6, detail, { lights: 2, frame: 0.32 }));
    if (detail < 2) continue;
    // Piers between the chapels, and the small pinnacles on the chapels' corners.
    const p = at(mid + step / 2, 16.6);
    const turn = 180 - (mid + step / 2);
    pinnacle(out, p, 0.8, -1.2, 12, 14, 2, { turn, color: STONE, slot: 'stone' });
    if (detail > 2) for (const s of [-1, 1]) pinnacle(out, at(mid + s * 7.2, 17.1), 0.36, LOW - 3, 16.4, 19.4, 3, { turn: 180 - mid });
  }
  // The mapped struts: from the tall piers in the ring over its roof to the choir's wall.
  if (detail < 2) return;
  for (const [deg, foot, wall] of [[step / 2, 16.5, at(18, HALF)], [step * 1.5, 16.5, at(54, HALF)], [step * 2.5, 16.3, [HALF, -25]], [90, 16.6, [HALF, -23.4]], [0, 0, [HALF, -17]]]) {
    const pier = foot ? at(deg, foot) : [16.4, -17];
    pinnacle(out, pier, 0.66, LOW - 1.8, 21.6, 27.6, detail, { turn: foot ? 180 - deg : 0 });
    flyer(out, pier, wall, 18.9, 24.8, detail);
  }
}

function fleche(out, detail) {
  const at = [0, AXIS],
    n = detail > 2 ? 8 : detail ? 6 : 4;
  if (detail < 2) return lathe(out, 'tile', at, [[38, 1.7, 1.7], [47, 1.5, 1.5], [49, 1.1, 1.1], [69.5, 0, 0]], n, IRON, { capTop: false });
  const o = { capTop: false, rotation: Math.PI / n };
  lathe(out, 'tile', at, [[37, 1.9, 1.9], [42.4, 1.75, 1.75], [42.8, 1.95, 1.95], [43.2, 1.45, 1.45], [49, 1.4, 1.4], [49.5, 1.8, 1.8], [50, 1.2, 1.2], [58, 0.64, 0.64], [65, 0.16, 0.16]], n, IRON, o);
  lathe(out, 'mark', at, [[64.8, 0.18, 0.18], [65.1, 0.4, 0.4], [65.5, 0.12, 0.12], [67, 0.08, 0.08], [67.2, 0.28, 0.28], [67.5, 0.06, 0.06], [70, 0.04, 0.04]], detail > 2 ? 6 : 4, GOLD);
  for (const k of range(n)) {
    const F = tangent(at, 1.42 * Math.cos(Math.PI / n), (k * 360) / n);
    lancet(out, F, 0, 0.34, 43.6, 47.2, 1, Math.min(detail, 2), { frame: 0.1, color: LEAD, glass: VOID });
    if (detail < 3) continue;
    gable(out, F, 0, 0.55, 48, 51.4, 0, 0.2, 2);
    const p = tangent(at, 2, ((k + 0.5) * 360) / n).P(0, 0, 0);
    pinnacle(out, [p[0], p[2]], 0.16, 40.5, 48.4, 51.8, 2, { color: IRON, slot: 'tile' });
  }
  if (detail > 2) for (const k of range(4)) {
    const a = ((k * 90 + 45) * Math.PI) / 180;
    crockets(out, [Math.sin(a) * 1.15, 50.4, AXIS + Math.cos(a) * 1.15], [Math.sin(a) * 0.2, 64.6, AXIS + Math.cos(a) * 0.2], 10, 0.2, IRON, 'tile');
  }
}

/** The platform before the doors with its steps. */
function platform(out, detail) {
  const F = facade([0, 48.6], [1, 0]);
  if (detail < 2) return block(out, 'trim', -17.6, 44, 17.6, 48.6, -1.2, 0.5, PAVE);
  flat(out, 'trim', F, -17.6, 17.6, -1.2, 0.6, 0, PAVE);
  quad4(out, 'trim', [-17.6, 0.6, 48.6], [17.6, 0.6, 48.6], [17.6, 0.6, 43], [-17.6, 0.6, 43], PAVE);
  for (const s of [-1, 1]) face(out, 'trim', [[s * 17.6, -1.2, 43], [s * 17.6, -1.2, 48.6], [s * 17.6, 0.6, 48.6], [s * 17.6, 0.6, 43]], [s, 0, 0], PAVE);
  stairs(out, 'trim', F, -13, 13, 0, 0.6, 0, 1.5, detail > 2 ? 4 : 2, PAVE);
}

function skyline(out) {
  both(out, (o) => {
    const [x, z] = TOWER;
    lathe(o, 'stone', TOWER, [[-1.2, 8.6, 8.6], [T1, 7.7, 7.7], [T1 + 0.5, 6.6, 6.6], [T2, 6.2, 6.2]], 4, STONE, { capTop: true, rotation: Q });
    lathe(o, 'stone', TOWER, [[T2, 4.9, 4.9], [T3, 4.5, 4.5], [T4, 3.9, 3.9], [92.4, 0.68, 0.68]], 8, STONE, { capTop: false, rotation: Math.PI / 8 });
    lathe(o, 'trim', TOWER, [[92.4, 0.7, 0.7], [96.5, 0.9, 0.9], [99, 0, 0]], 4, PALE, { capTop: false });
    for (const k of [0, 1, 2, 3]) {
      const F = tangent(TOWER, 4.42, k * 90);
      flat(o, 'glass', F, -1.1, 1.1, 43.2, 60, 0.15, VOID);
      if (k < 2) flat(o, 'glass', tangent([x, z], 5.75, k * 90), -1.7, 1.7, 18.5, 27, 0.35, GLASS);
      const p = tangent(TOWER, 5.5, k * 90 + 45).P(0, 0, 0);
      lathe(o, 'stone', [p[0], p[2]], [[T1, 0.9, 0.9], [50, 0.7, 0.7], [60, 0, 0]], 4, STONE, { capTop: false });
    }
    vessel(o, 0);
    aisle(o, 0);
    corner(o, 1, 0);
    corner(o, -1, 0);
    transept(o, 0);
    ambulatory(o, 0);
  });
  front(out, 0);
  apse(out, 0);
  fleche(out, 0);
}

function build(out, detail) {
  both(out, (o) => {
    towerFoot(o, detail);
    clockStorey(o, detail);
    belfry(o, detail);
    spireOf(o, detail);
    vessel(o, detail);
    aisle(o, detail);
    corner(o, 1, detail);
    corner(o, -1, detail);
    transept(o, detail);
    ambulatory(o, detail);
  });
  front(out, detail);
  if (detail > 1) {
    frontBack(out);
    cresting(out, [0, APSE[1]], [0, AXIS - 1.6], RIDGE, detail);
    cresting(out, [0, AXIS + 1.6], [0, 42.3], RIDGE, detail);
    cresting(out, [-27, AXIS], [-1.6, AXIS], RIDGE, detail);
    cresting(out, [1.6, AXIS], [27, AXIS], RIDGE, detail);
    lancet(out, tangent(APSE, 17.1 * Math.cos((7.2 * Math.PI) / 180), 180), 0, 1.1, 3.6, 8.6, 2.6, detail, { lights: 2, frame: 0.32 });
  }
  apse(out, detail);
  fleche(out, detail);
  platform(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'tile', 'trim', 'mark', 'glass'] });
const half = (f) => (out, detail) => both(out, (o) => f(o, detail));
export const parts = {
  towerFoot: half(towerFoot), clockStorey: half(clockStorey), belfry: half(belfry), spire: half(spireOf), vessel: half(vessel),
  aisle: half(aisle), corners: half((o, d) => { corner(o, 1, d); corner(o, -1, d); }), transept: half(transept), ambulatory: half(ambulatory), front, apse, fleche, platform,
};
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
