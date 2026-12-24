/**
 * Valley of the Fallen (Valle de Cuelgamuros): the 150 m cross on the crag of La Nava with the seated evangelists
 * and the standing virtues round its foot, and, at the bottom of the crag, the front of the underground basilica:
 * the portal under the Pietà, the two curved arcades with their straight wings, the stairs, the great paved
 * esplanade with its lower courts, hedges and cypresses. The nave itself lies inside the rock and is not modelled.
 *
 * Frame (footprint.json): +X looks east down the axis of the basilica from the cross to the esplanade, +Z south.
 * Y = 0 is the paving of the esplanade (1262 m); the cross stands on a terrace 131 m higher. Plan from the PNOA
 * orthophoto, levels from the national 5 m terrain model, the heights of the cross as published, the rest read from
 * photographs (reference-observations.json). One recipe draws all levels (0 skyline to 3 closeup).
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
/** A standing figure, h meters tall. */
function figure(out, [x, y, z], h, detail, { slot = 'trim', color } = {}) {
  const r = h * 0.15;
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h, r * 0.5, r * 0.5]], 3, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.76, r, r], [y + h * 0.84, r * 0.45, r * 0.45], [y + h * 0.92, r * 0.55, r * 0.55], [y + h, r * 0.15, r * 0.15]], 5, color);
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
/** Draws the +Z half and its mirror image across z = `z`. */
function twice(out, draw, z = 0) {
  draw(placed(out, { z }), 1);
  draw(placed(out, { z, turn: 180, flip: true }), -1);
}
// ----------------------------------------------------------------------------------- materials and colors

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.94 },
  rubble: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.93 },
  figure: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
  roofing: { slot: 'roof', graph: 'stone_ashlar', roughness: 0.96 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  green: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const GRANITE = rgb('cfccc4'),
  PALE = rgb('dad7cf'),
  GREY = rgb('b5b2aa'),
  DIM = rgb('8f8d87'),
  CROSS = rgb('c9c5ba'),
  RUSTIC = rgb('b9b4a8'),
  STATUE = rgb('85837d'),
  STATUE2 = rgb('94918a'),
  LEAD = rgb('77756f'),
  CHRIST = rgb('b9b6af'),
  MARY = rgb('a3a099'),
  MANTLE = rgb('918e87');
const RUBBLE = rgb('b3a48d'),
  ROOF = rgb('c6bba8'),
  PAVE = rgb('d8d2c4'),
  TAN = rgb('c2b69f'),
  STEP = rgb('b7b1a5'),
  HEDGE = rgb('56693f'),
  CYPRESS = rgb('40532f'),
  DARK = rgb('3b3c3d'),
  BRONZE = rgb('57544a'),
  BRONZE2 = rgb('6b675a');

// ------------------------------------------------------------------------------------------------ small helpers

/** A tube between two plan-shaped rings of the same count: side faces from ring a at y0 to ring b at y1. */
function loft(out, slot, a, b, y0, y1, color) {
  for (const i of range(a.length)) {
    const j = (i + 1) % a.length;
    quad4(out, slot, [a[i][0], y0, a[i][1]], [a[j][0], y0, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]], color);
  }
}

/** A round limb from a to b, radii ra to rb, closed at both ends. */
function limb(out, slot, a, b, ra, rb, n, color, squash = 1) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.75 ? [0, 0, 1] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, r, i) => p.map((q, k) => q + u[k] * r * Math.cos((i * 2 * Math.PI) / n) + v[k] * r * squash * Math.sin((i * 2 * Math.PI) / n));
  // With enough sides the ends are rounded, so that limbs meet like joints.
  const go = (p, d2) => p.map((q, k) => q + t[k] * d2);
  const stations = n > 7 ? [[go(a, -0.55 * ra), 0.55 * ra], [a, ra], [b, rb], ...(rb > 0.3 ? [[go(b, 0.55 * rb), 0.55 * rb]] : [])] : [[a, ra], [b, rb]];
  const rings = stations.map(([p, q]) => range(n).map((i) => at(p, q, i)));
  for (const m2 of range(rings.length - 1)) {
    const tilt = (stations[m2][1] - stations[m2 + 1][1]) / Math.hypot(...stations[m2 + 1][0].map((q, k) => q - stations[m2][0][k]));
    for (const i of range(n)) {
      const j = (i + 1) % n;
      const c = Math.cos(((i + 0.5) * 2 * Math.PI) / n),
        s = Math.sin(((i + 0.5) * 2 * Math.PI) / n);
      face(out, slot, [rings[m2][i], rings[m2][j], rings[m2 + 1][j], rings[m2 + 1][i]], u.map((q, k) => q * c + v[k] * s + t[k] * tilt), color);
    }
  }
  face(out, slot, rings[0], t.map((q) => -q), color);
  if (stations.at(-1)[1] > 0.02) face(out, slot, rings.at(-1), t, color);
}

/** The plan of the cross and its buttresses: four ribs `r` out and `h` half wide, the corners between them filled to `c`. */
const plus = (r, h, c) => {
  const Q = c > h + 0.01 ? [[r, h], [c, h], [h, c], [h, r]] : [[r, h], [h, h], [h, r]];
  const turn = ([x, z], k) => (k === 0 ? [x, z] : k === 1 ? [-z, x] : k === 2 ? [-x, -z] : [z, -x]);
  return range(4).flatMap((k) => Q.map((p) => turn(p, k))).reverse();
};

function cypress(out, x, z, y, h, detail) {
  const n = pick(detail, 3, 4, 5, 8),
    r = h * 0.075;
  lathe(out, 'green', [x, z], detail > 1 ? [[y, r * 0.5, r * 0.5], [y + h * 0.12, r, r], [y + h * 0.5, r * 0.95, r * 0.95], [y + h * 0.8, r * 0.6, r * 0.6], [y + h, 0, 0]] : [[y, r, r], [y + h * 0.5, r, r], [y + h, 0, 0]], n, CYPRESS, { capTop: false });
}

// ------------------------------------------------------------------------------------------------------ the cross

const TOP = 131;

/** Four turns about the axis; the drawing faces outward along +X (0) or +Z+X (0.5). */
const around = (out, draw, half = 0) => range(4).forEach((k) => draw(placed(out, { turn: 90 * (k + half) }), k));

function monument(root, detail) {
  const out = placed(root, { x: -152, y: TOP, z: -1.5 });
  // The terrace on the crag: rubble walls, a lower walk to the south and east with its round lookout.
  const lower = detail ? [[-20, -21.5], [-20, 28.5], [24.5, 28.5], [24.5, 8], ...range(5).map((k) => [24.5 + 8 * Math.sin((Math.PI * (k + 1)) / 6), 8 * Math.cos((Math.PI * (k + 1)) / 6)]), [24.5, -8], [24.5, -21.5]] : rect(-20, -21.5, 24.5, 28.5);
  extrude(out, 'rubble', lower, -34, -4.5, RUBBLE, { topSlot: 'paving', topColor: PAVE });
  const upper = [[-20, -15], [-20, 16], [-15, 21], [15, 21], [20, 16], [20, -15], [14, -21.5], [-14, -21.5]];
  extrude(out, 'rubble', detail ? upper : rect(-19, -20, 19, 20), -5, 0.3, RUBBLE, { topSlot: 'paving', topColor: PAVE });
  if (detail > 1) for (const [ring4, y] of [[lower, -4.5], [upper, 0.3]]) {
    sweep(out, 'trim', ring4, [[0, y - 0.35], [0.25, y - 0.3], [0.25, y + 0.9], [-0.35, y + 0.9], [-0.35, y]], PALE);
  }
  // First body: four battered buttresses and the walls behind the evangelists.
  const core = (r) => [[r, -r * 0.48], [r * 0.48, -r], [-r * 0.48, -r], [-r, -r * 0.48], [-r, r * 0.48], [-r * 0.48, r], [r * 0.48, r], [r, r * 0.48]];
  if (!detail) {
    loft(out, 'rubble', rect(-12, -12, 12, 12), rect(-8.2, -8.2, 8.2, 8.2), 0.3, 25, RUSTIC);
    cap(out, 'trim', rect(-8.2, -8.2, 8.2, 8.2), 25, PALE);
    loft(out, 'stone', rect(-6, -6, 6, 6), rect(-5, -5, 5, 5), 25, 42, CROSS);
    loft(out, 'stone', rect(-4.6, -4.6, 4.6, 4.6), rect(-4, -4, 4, 4), 42, 150, CROSS);
    cap(out, 'trim', rect(-4, -4, 4, 4), 150, PALE);
    for (const s of [-1, 1]) block(out, 'stone', -3.9, s > 0 ? 4 : -23.2, 3.9, s > 0 ? 23.2 : -4, 124.3, 131.8, CROSS, { bottom: true });
    around(out, (o) => {
      lathe(o, 'figure', [14, 0], [[0.3, 4.6, 5.4], [12, 3.4, 3.6], [18.5, 0.8, 0.8]], 4, STATUE);
      lathe(o, 'figure', [6.6, 0], [[25, 2.2, 2.6], [41.5, 0.6, 0.7]], 4, STATUE2, { capTop: false });
    }, 0.5);
    return;
  }
  extrude(out, 'stone', core(10.4), 0.3, 21.4, RUSTIC, { topSlot: 'trim', topColor: PALE });
  extrude(out, 'stone', core(8.7), 21.4, 24.6, RUSTIC, { topSlot: 'trim', topColor: PALE });
  if (detail > 1) sweep(out, 'trim', core(10.4), [[0, 20.2], [0.45, 20.6], [0.45, 21.4], [-0.3, 21.5]], PALE);
  around(out, (o) => {
    const bottom = [[6, 6.1], [13.4, 6.1], [13.4, -6.1], [6, -6.1]],
      top = [[5, 4.3], [9.6, 4.3], [9.6, -4.3], [5, -4.3]];
    loft(o, 'rubble', bottom, top, 0.3, 24.2, RUSTIC);
    const F = wallFace([9.6, 4.3], [9.6, -4.3]);
    extrude(o, 'trim', rect(5, -4.6, 9.95, 4.6), 24.2, 25.1, PALE, { bottom: true });
    // Rough blocks left standing proud of the battered face.
    if (detail > 2) for (const i of range(9)) for (const j of range(3)) {
      const t = (i + 0.4) / 9.5,
        half = 6.1 - 1.8 * t,
        x = 13.4 - 3.8 * t,
        u = (((i * 7 + j * 11) % 9) / 9 + j) * ((2 * half - 1.6) / 3) - half + 0.4;
      block(o, 'rubble', x - 0.9, u, x + 0.12, u + 1.3, 0.3 + 23.9 * t, 0.3 + 23.9 * t + 0.95, j % 2 ? GREY : PALE, { bottom: true });
    }
    // Second body: narrower ribs beside the virtues.
    loft(o, 'stone', [[3, 2.35], [7.4, 2.35], [7.4, -2.35], [3, -2.35]], [[3, 2.1], [6.3, 2.1], [6.3, -2.1], [3, -2.1]], 25.1, 41.4, CROSS);
    extrude(o, 'trim', rect(3, -2.3, 6.55, 2.3), 41.4, 42.2, PALE, { bottom: true });
    return F;
  });
  extrude(out, 'stone', core(5.4), 24.6, 42, CROSS, { topSlot: 'trim', topColor: PALE });
  // The shaft, the arms with their channelled sides, the head.
  const rib = detail > 1 ? 1.4 : 1.7,
    fill = detail > 1 ? 2.6 : 0;
  const S = (r) => plus(r, rib, fill);
  const levels = detail > 2 ? [42, 62, 83, 104, 124.3, 131.8, 150] : [42, 124.3, 150];
  const R = (y) => 4.9 - (0.95 * (y - 42)) / 108;
  for (const i of range(levels.length - 1)) loft(out, 'stone', S(R(levels[i])), S(R(levels[i + 1])), levels[i], levels[i + 1], CROSS);
  cap(out, 'trim', S(R(150)), 150, PALE);
  const A = plus(3.85, 1.3, fill && 2.35).map(([a, b]) => [a, b]);
  for (const s of [-1, 1]) {
    for (const i of range(A.length)) {
      const j = (i + 1) % A.length;
      const [p, q] = [A[i], A[j]];
      const dir = [q[1] - p[1], 0, 0];
      dir[1] = p[0] - q[0];
      const z0 = 1.4 * s,
        z1 = 23.2 * s;
      const N = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const nrm = [q[1] - p[1], -(q[0] - p[0])];
      const k = nrm[0] * N[0] + nrm[1] * N[1] >= 0 || Math.abs(nrm[0] * N[0] + nrm[1] * N[1]) < 1e-6 ? 1 : -1;
      face(out, 'stone', [[p[0], 128 + p[1], z0], [q[0], 128 + q[1], z0], [q[0], 128 + q[1], z1], [p[0], 128 + p[1], z1]], [nrm[0] * k, nrm[1] * k, 0], CROSS);
    }
    const end = (pts) => face(out, 'trim', pts.map(([a, b]) => [a, 128 + b, 23.2 * s]), [0, 0, s], PALE);
    const c = fill ? 2.35 : 1.3;
    end([[-3.85, -1.3], [3.85, -1.3], [3.85, 1.3], [-3.85, 1.3]]);
    end([[-1.3, 1.3], [1.3, 1.3], [1.3, 3.85], [-1.3, 3.85]]);
    end([[-1.3, -1.3], [1.3, -1.3], [1.3, -3.85], [-1.3, -3.85]]);
    if (fill) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) end([[1.3 * a, 1.3 * b], [c * a, 1.3 * b], [1.3 * a, c * b]]);
    if (detail > 2) limb(out, 'trim', [0, 128, 23.1 * s], [0, 128, 23.9 * s], 1.1, 0.5, 8, CROSS);
  }
  around(out, (o, k) => evangelist(o, k, detail), 0.5);
  around(out, (o, k) => virtue(o, k, detail), 0.5);
}

/** An evangelist seated before the corner of the first body, 18 m high, with his creature. Outward is +X. */
function evangelist(o, k, detail) {
  const n = pick(detail, 4, 4, 6, 10);
  const G = 1.14;
  const L = (a, b, ra, rb, color = STATUE, m = n, q = 1) => limb(o, 'figure', a, b, ra * G, rb * G, m, color, q);
  const s = k % 2 ? 1 : -1;
  if (detail > 1) extrude(o, 'trim', [[9.5, -7], [9.5, 7], [19, 6], [22.3, 2.5], [22.3, -2.5], [19, -6]].reverse(), 0.2, 1.9, GREY, {});
  const y = detail > 1 ? 1.9 : 0.3;
  // Drapery over the seat, thighs, shins, the leaning trunk, head and beard.
  L([12.2, y, 0], [12, 10.5, 0], 4.6, 2.6, LEAD);
  L([12.2, 8.6, 0], [13.9, 15.4, -0.5 * s], 2.7, 2.15);
  L([14, 15, -0.5 * s], [14.7, 18.9, -0.7 * s], 1, 1.15);
  if (detail < 2) return L([14.5, y, 3 * s], [15.5, 7, 2 * s], 3, 1.6, STATUE2);
  L([14.7, 17, -0.7 * s], [14.9, 19.2, -0.8 * s], 1.35, 0.85, STATUE2);
  for (const d of [-1, 1]) {
    L([12.4, 8.6, 1.3 * d], [16.4, 9.2, 2.3 * d], 1.75, 1.3, STATUE);
    L([16.4, 9.4, 2.3 * d], [17.2, y, 2.1 * d], 1.35, 0.95, d > 0 ? STATUE2 : STATUE);
    L([13.6, 14.6, 2.1 * d - 0.4 * s], [14.5, 11, 3.6 * d], 1.05, 0.8);
    L([14.5, 11.2, 3.6 * d], [16.8, 9.9, 2.2 * d + s], 0.8, 0.55, STATUE2);
  }
  // The cloak flying back over one shoulder.
  L([12.4, 15.2, -1.6 * s], [10.8, 9, -4.9 * s], 1.6, 2.2, LEAD, n, 0.6);
  L([10.8, 9.2, -4.9 * s], [11.6, y, -5.4 * s], 2, 1.5, LEAD, n, 0.6);
  if (k === 0) {
    // John's eagle: folded wings, lifted head.
    L([18.6, y, 3.6], [18.2, 7.6, 3], 1.7, 1.5, STATUE2);
    L([18.2, 7.4, 3], [19, 10.6, 3.2], 1.1, 0.75);
    L([19, 10.3, 3.2], [20.2, 10, 3.4], 0.5, 0.15, LEAD, 5);
    for (const d of [-1, 1]) L([18.2, 8, 3 + 1.4 * d], [17.4, 2.2, 3.6 + 2.2 * d], 1.1, 0.5, LEAD, 5, 0.4);
    return;
  }
  if (k === 1) {
    // Matthew's winged child.
    L([18.4, y, -3.2], [18.2, 6.4, -3], 1.4, 1, STATUE2);
    L([18.2, 6.2, -3], [18.5, 8.6, -3], 0.8, 0.85);
    for (const d of [-1, 1]) L([17.7, 5.8, -3 + 0.8 * d], [16.2, 9.6, -3 + 2.6 * d], 0.8, 0.3, LEAD, 5, 0.35);
    return;
  }
  // Mark's lion and Luke's ox: a body lying across the feet, a heavy head turned out.
  const q = k === 2 ? -1 : 1;
  L([17.2, 3.9, -4.6 * q], [18.4, 4.4, 2.4 * q], 2.1, 1.9, STATUE2);
  L([18.4, 4.6, 2.2 * q], [19.6, 6, 4.8 * q], 1.9, 1.5, LEAD);
  L([19.6, 6, 4.6 * q], [20.6, 5.3, 6.4 * q], 1.25, 0.8, STATUE);
  for (const [a, b] of [[17.4, -4.2], [18.8, 1.6], [19.4, 3.4]]) L([a, 3.6, b * q], [a + 0.5, y, b * q], 0.75, 0.5, STATUE, 5);
  if (k === 3 && detail > 2) for (const d of [-1, 1]) L([19.4, 7.1, 4.8 + 0.5 * d], [19.2, 8.4, 5 + 1.6 * d], 0.3, 0.08, PALE, 5);
}

/** A cardinal virtue standing against the second body, 16 m high. Outward is +X. */
function virtue(o, k, detail) {
  const n = pick(detail, 4, 4, 6, 10);
  const L = (a, b, ra, rb, color = STATUE2, m = n, q = 1) => limb(o, 'figure', a, b, ra, rb, m, color, q);
  L([6.9, 24.6, 0], [6.5, 33.5, 0], 2.35, 1.75);
  L([6.5, 33.2, 0], [6.7, 37.8, 0], 1.6, 1.75, STATUE);
  L([6.7, 37.4, 0], [6.9, 40.8, 0.1], 0.75, 0.95, STATUE2);
  if (detail < 2) return;
  const s = k % 2 ? 1 : -1;
  L([6.6, 37.2, 1.6 * s], [7.6, 34.6, 2.5 * s], 0.72, 0.55, STATUE);
  L([7.6, 34.8, 2.5 * s], [8.6, 33.4, 0.9 * s], 0.55, 0.4, STATUE);
  L([6.6, 37.2, -1.6 * s], [7, 38.6, -2.9 * s], 0.72, 0.55, STATUE);
  L([7, 38.4, -2.9 * s], [7.2, 41.6, -2.4 * s], 0.52, 0.4, STATUE);
  // What each one holds: a sword and tablet, a snake, a club, a jug.
  if (k % 2 === 0) {
    L([7.4, 39.6, -2.4 * s], [7.4, 45.2, -2.4 * s], 0.32, 0.16, LEAD, 5);
    L([7.4, 42.4, -3.5 * s], [7.4, 42.4, -1.3 * s], 0.2, 0.2, LEAD, 5);
    L([8.5, 30.8, 1.2 * s], [8.2, 36.4, 1.6 * s], 1.1, 1.1, LEAD, 4, 0.3);
  } else {
    L([7.2, 41, -2.4 * s], [7.2, 43, -2 * s], 0.75, 0.55, LEAD, 6);
    L([8.4, 25, 1.2 * s], [8.4, 33.6, 1 * s], 0.5, 0.7, LEAD, 5);
  }
  L([6.2, 36.6, 0.8 * s], [6, 25, 2.4 * s], 1, 1.3, LEAD, n, 0.6);
}

// --------------------------------------------------------------------------------------- the front of the basilica

const T = 3;
const HOLE = { half: 2.4, spring: T + 7, head: T + 13.7 };

function portalFront(out, detail) {
  const X = 66.3,
    W = 21;
  const F = wallFace([X, W], [X, -W]);
  const back = [[53.7, -W], [53.7, W]];
  const Y = T + 15.4;
  if (detail < 2) {
    extrude(out, 'stone', rect(53.7, -W, X, W), -3, Y, GRANITE, { top: false });
    pane(out, 'door', F, arch(W, 5.6, T, T + 6.8, 5.6, detail ? 3 : 2), 0.12, GREY);
    pane(out, 'door', F, arch(W, 2.65, T + 0.1, T + 6.6, 2.65, detail ? 3 : 1), 0.24, BRONZE);
  } else {
    // The wall in three depths: the deep arch, the ring of long voussoirs, the bronze doors.
    wallRun(out, 'stone', [[X, -W], ...back, [X, W]], -3, Y, GRANITE);
    const steps = detail > 2 ? 9 : 5;
    const [A, B, C] = [arch(W, 5.9, T, T + 6.8, 5.9, steps), arch(W, 4.85, T, T + 6.4, 4.85, steps), arch(W, 2.65, T, T + 6.6, 2.65, steps)];
    flat(out, 'stone', F, 0, 13.6, T, Y, 0, GRANITE);
    flat(out, 'stone', F, 2 * W - 13.6, 2 * W, T, Y, 0, GRANITE);
    pierced(out, 'stone', F, 13.6, 2 * W - 13.6, T, Y, A, -0.5, PALE);
    for (const [u, d] of [[13.6, 1], [2 * W - 13.6, -1]]) face(out, 'stone', [F.P(u, T, 0), F.P(u, T, -0.5), F.P(u, Y, -0.5), F.P(u, Y, 0)], [F.along[0] * d, 0, F.along[1] * d], GREY);
    reveal(out, 'trim', F, A, A, -0.5, -1.5, GREY);
    reveal(out, 'trim', F, A, B, -1.5, -1.5, GRANITE);
    reveal(out, 'trim', F, B, B, -1.5, -1.8, GREY);
    reveal(out, 'trim', F, B, C, -1.8, -1.8, PALE);
    if (detail > 2) wedges(out, placed2(F, -1.8), W, T + 6.5, 2.9, 4.6, detail, { color: GRANITE, slot: 'trim', d: 0.14, n: 13, step: 0.06 });
    if (detail > 2) for (const s of [-1, 1]) for (const i of range(5)) stud(out, 'trim', F, s > 0 ? W + 2.95 : W - 4.6, s > 0 ? W + 4.6 : W - 2.95, T + 0.15 + i * 1.28, T + 1.32 + i * 1.28, -1.8, -1.66, GRANITE);
    reveal(out, 'trim', F, C, C, -1.8, -2.6, DIM);
    pane(out, 'door', F, C, -2.6, BRONZE);
    if (detail > 2) {
      for (const s of [0, 1]) for (const i of range(4)) for (const j of [0, 1]) stud(out, 'door', F, W - 2.45 + s * 2.5 + j * 1.2, W - 1.35 + s * 2.5 + j * 1.2, T + 0.35 + i * 1.5, T + 1.65 + i * 1.5, -2.6, -2.5, BRONZE2);
for (const [r, Q] of [[2.4, 2.1], [1.5, 1.25]]) reveal(out, 'door', F, arch(W, r, T + 6.7, T + 6.7, r, 9), arch(W, Q, T + 6.7, T + 6.7, Q, 9), -2.5, -2.5, BRONZE2);
    }
    flat(out, 'door', F, W - 2.65, W + 2.65, T + 6.4, T + 6.65, -2.45, BRONZE2);
  }
  // The broad piers and the entablature that breaks forward over them.
  if (detail) for (const u of [5.2, 2 * W - 12.8]) {
    stud(out, 'stone', F, u, u + 7.6, detail > 1 ? T : -3, Y, 0, 0.6, GRANITE, { top: false });
    if (detail > 1) stud(out, 'trim', F, u - 0.2, u + 7.8, T, T + 0.9, 0, 0.8, PALE);
  }
  const path = detail > 1
    ? [[53.7, W], [X, W], [X, W - 5.2], [X + 0.6, W - 5.2], [X + 0.6, W - 12.8], [X, W - 12.8], [X, 12.8 - W], [X + 0.6, 12.8 - W], [X + 0.6, 5.2 - W], [X, 5.2 - W], [X, -W], [53.7, -W]]
    : [[53.7, W], [X, W], [X, -W], [53.7, -W]];
  sweep(out, 'trim', path, detail > 1 ? [[0, Y], [0.1, Y + 0.05], [0.1, Y + 1.3], [0.35, Y + 1.5], [1.05, Y + 1.9], [1.05, Y + 2.5], [0.4, Y + 2.7], [0.4, Y + 3.5], [-0.3, Y + 3.5]] : detail ? [[0, Y], [0, Y + 1.4], [1, Y + 1.9], [1, Y + 2.7], [0.3, Y + 3.5]] : [[0, Y], [0.7, Y + 3.5]], PALE, { closed: false });
  if (detail < 2) face(out, 'trim', [[53.7, Y, -W], [53.7, Y, W], [53.7, Y + 3.5, W + 0.5], [53.7, Y + 3.5, -W - 0.5]], [-1, 0, 0], GREY);
  else flat(out, 'trim', wallFace(...back), 0, 2 * W, Y, Y + 3.5, 0, GREY);
  const R = Y + 3.5;
  cap(out, 'roofing', rect(53.7, -W - 0.3, X + 0.3, W + 0.3), R - (detail ? 0.05 : 0), ROOF);
  // The attic behind the Pietà.
  const at = (y) => rect(56.5 + (y - R) * 0.06, -13.6 + (y - R) * 0.04, 64.6 - (y - R) * 0.08, 13.6 - (y - R) * 0.04);
  loft(out, 'stone', at(R), at(R + 5.3), R - 0.06, R + 5.3, GRANITE);
  extrude(out, 'trim', rect(57, -12.8, 63.6, 12.8), R + 5.2, R + 6.4, PALE, { topSlot: 'roofing', topColor: ROOF });
  if (detail) {
    cap(out, 'trim', at(R + 5.3), R + 5.3, PALE);
    if (detail > 1) sweep(out, 'trim', at(R + 5.3), [[0, R + 4.7], [0.2, R + 4.8], [0.2, R + 5.3], [-0.1, R + 5.33]], PALE);
    for (const s of [-1, 1]) block(out, 'stone', 58, s > 0 ? 12.9 : -17.2, 65.6, s > 0 ? 17.2 : -12.9, R - 0.06, R + 1.4, PALE);
  }
  pieta(out, R, detail);
}

/** The facade F moved back `d` meters, for helpers that draw from its plane. */
const placed2 = (F, d) => facade([F.P(0, 0, d)[0], F.P(0, 0, d)[2]], F.along);

function pieta(out, y, detail) {
  const n = pick(detail, 4, 4, 6, 10);
  const o = placed(out, { x: 65.4, y, z: 0 });
  const L = (a, b, ra, rb, color = MARY, m = n, q = 1) => limb(o, 'figure', a, b, ra, rb, m, color, q);
  block(o, 'trim', -1.6, -5.6, 1.3, 5.6, -0.1, 0.45, PALE);
  // The Virgin bending over the dead Christ, who lies along the ledge with his head to the south.
  L([-0.2, 0.4, 1.2], [-0.1, 3.2, 0.5], 1.7, 1.2, MANTLE);
  L([-0.1, 3, 0.6], [0.4, 4.7, 1.4], 1.1, 0.7);
  if (!detail) return L([0.2, 0.9, 3.8], [0.3, 0.8, -4.8], 0.8, 0.45, CHRIST);
  L([0.4, 4.4, 1.3], [0.7, 5.3, 1.9], 0.6, 0.5, CHRIST);
  L([0.3, 2, 2.8], [0.3, 1.1, -0.6], 0.75, 0.7, CHRIST);
  L([0.3, 2, 2.6], [0.4, 2.8, 3.7], 0.42, 0.5, CHRIST);
  if (detail < 2) return L([0.3, 1.1, -0.4], [0.3, 0.8, -5], 0.7, 0.35, CHRIST);
  for (const d of [-1, 1]) {
    L([0.3 + 0.4 * d, 1.2, -0.4], [0.3 + 0.4 * d, 1.7 - 0.3 * d, -2.7], 0.5, 0.4, CHRIST);
    L([0.3 + 0.4 * d, 1.7 - 0.3 * d, -2.6], [0.3 + 0.4 * d, 0.7, -5.1], 0.4, 0.24, CHRIST);
  }
  L([0.7, 2, 2.6], [1.1, 0.7, 4.4], 0.34, 0.2, CHRIST);
  L([0.1, 3.8, 0.4], [0.9, 2.2, 0.1], 0.5, 0.35);
  L([-0.6, 4.2, 0.9], [-0.9, 0.6, -1.8], 0.9, 1.5, MANTLE, n, 0.6);
}

/** One bay of the arcades: an arch between flat piers under the long entablature. */
function bay(out, F, detail, { u0 = 0, u1 = F.length, deep = 9.8 } = {}) {
  const mid = (u0 + u1) / 2,
    [y0, y1] = [T, T + 10.9];
  const steps = detail > 2 ? 8 : 4;
  if (detail < 2) {
    flat(out, 'stone', F, u0, u1, -3, y1, 0, GRANITE);
    pane(out, 'door', F, arch(mid, HOLE.half, T, HOLE.spring, HOLE.half, detail ? 2 : 1), 0.12, DARK);
    return;
  }
  const hole = arch(mid, HOLE.half, T, HOLE.spring, HOLE.half, steps);
  flat(out, 'stone', F, u0, u1, T - 0.6, T, 0, GRANITE);
  pierced(out, 'stone', F, u0, u1, y0, y1, hole, 0, GRANITE);
  reveal(out, 'stone', F, hole, hole, 0, -1.6, GREY);
  pierced(out, 'stone', F, u0, u1, y0, y1, hole, -1.6, GREY, true);
  // The archivolt on its imposts, the wall behind with its shallow niche.
  const wide = arch(mid, HOLE.half + 0.55, T, HOLE.spring, HOLE.half + 0.55, steps);
  reveal(out, 'trim', F, wide, hole, 0.12, 0.12, PALE);
  reveal(out, 'trim', F, wide, wide, 0, 0.12, PALE);
  if (detail > 2) for (const s of [-1, 1]) stud(out, 'trim', F, mid + s * (HOLE.half + 0.3) - 0.45, mid + s * (HOLE.half + 0.3) + 0.45, HOLE.spring - 0.35, HOLE.spring, 0, 0.24, PALE, { bottom: true });
  flat(out, 'door', F, u0 - 1, u1 + 1, y0, y1, 1.5 - deep, DIM);
  if (detail > 2) pane(out, 'door', F, arch(mid, 2.2, T + 0.3, HOLE.spring - 0.4, 2.2, 5), 1.62 - deep, rgb('72716c'));
}

/** The entablature over a run of the arcade. */
function crown(out, path, detail, { closed = false } = {}) {
  const y = T + 10.9;
  sweep(out, 'trim', path, detail > 1 ? [[0.45, y - 0.02], [0.5, y + 1.5], [0.75, y + 1.7], [1.2, y + 2], [1.2, y + 2.5], [0.7, y + 2.8], [-0.5, y + 2.8]] : detail ? [[0.45, y], [0.45, y + 1.6], [1.1, y + 2], [1.1, y + 2.8]] : [[0.1, y], [0.9, y + 2.8]], PALE, { closed });
  if (detail > 1) sweep(out, 'trim', path, [[0, y], [0.45, y - 0.02]], GREY, { closed });
}

const C = [111, -9],
  ARC = (r, a) => [C[0] - r * Math.cos((a * Math.PI) / 180), C[1] - r * Math.sin((a * Math.PI) / 180)];
const [A0, A1, BAYS] = [7.4, 87.4, 5];

/** The north half of the exedra: the curved arcade, the block with the arms, the straight wing. Mirrored for the south. */
function exedra(out, detail) {
  const n = detail ? BAYS : 3,
    angle = (k) => A0 + ((A1 - A0) * k) / n;
  const front = range(n + 1).map((k) => ARC(34, angle(k))),
    rear = range(n + 1).map((k) => ARC(43.8, angle(k)));
  const yTop = T + 13.7;
  for (const k of range(n)) {
    const F = wallFace(front[k], front[k + 1]);
    bay(out, F, detail);
    quad4(out, 'stone', [rear[k][0], -3, rear[k][1]], [rear[k][0], yTop, rear[k][1]], [rear[k + 1][0], yTop, rear[k + 1][1]], [rear[k + 1][0], -3, rear[k + 1][1]], GREY);
    const r = 34 / Math.cos(((A1 - A0) / n / 2) * (Math.PI / 180));
    if (detail > 1) for (const [G, a, b] of [[F, 0, 1.05], [F, F.length - 1.05, F.length]]) {
      stud(out, 'stone', G, a, b, T, T + 10.9, 0, 0.45, GRANITE, { top: false });
      if (detail > 2) stud(out, 'trim', G, a, b, T, T + 1, 0, 0.62, PALE);
    }
    face(out, 'roofing', [[front[k][0], yTop - 0.08, front[k][1]], [front[k + 1][0], yTop - 0.08, front[k + 1][1]], [rear[k + 1][0], yTop - 0.08, rear[k + 1][1]], [rear[k][0], yTop - 0.08, rear[k][1]]], UP, ROOF);
    void r;
  }
  // The end wall toward the portal, with its own small arch.
  const zs = front[0][1];
  const E = wallFace([66.6, zs], [front[0][0], zs]);
  if (detail < 2) flat(out, 'stone', E, 0, E.length, -3, T + 10.9, 0, GRANITE);
  else {
    const hole = arch(4.4, 1.5, T, T + 6, 1.5, 4);
    flat(out, 'stone', E, 0, E.length, T - 0.6, T, 0, GRANITE);
    pierced(out, 'stone', E, 0, E.length, T, T + 10.9, hole, 0, GRANITE);
    reveal(out, 'stone', E, hole, hole, 0, -1.4, GREY);
    pane(out, 'door', E, hole, -1.4, DIM);
    stud(out, 'stone', E, E.length - 2.6, E.length, T, T + 10.9, 0, 0.45, GRANITE, { top: false });
  }
  if (detail) {
    face(out, 'roofing', [[66.6, yTop - 0.08, zs], [front[0][0], yTop - 0.08, zs], [rear[0][0], yTop - 0.08, rear[0][1]], [66.6, yTop - 0.08, rear[0][1]]], UP, ROOF);
  }
  crown(out, [[66.6, zs], ...front], detail);
  if (detail > 1) {
    // Floor and ceiling of the walk.
    for (const k of range(n)) {
      const Q = (y) => [front[k], front[k + 1], rear[k + 1], rear[k]].map(([x, z]) => [x, y, z]);
      face(out, 'door', Q(T + 10.6), DOWN, DIM);
    }
  }
  // The block that ends the curve and carries the coat of arms.
  const [bx, bz, bX, bZ] = [104.5, -52.6, 115.6, -43];
  const by = T + 14.3;
  if (detail < 2) block(out, 'stone', bx, bz, bX, bZ, -3, by, GRANITE, { topSlot: 'roofing', topColor: ROOF });
  else {
    const lo = rect(bx, bz - 0.4, bX + 0.4, bZ + 0.4);
    loft(out, 'stone', lo, rect(bx, bz, bX, bZ), -3, by - 2.6, GRANITE);
    sweep(out, 'trim', rect(bx, bz, bX, bZ), [[0, by - 2.6], [0.1, by - 2.55], [0.1, by - 1.3], [0.9, by - 0.9], [0.9, by - 0.3], [0.4, by], [-0.4, by]], PALE);
    cap(out, 'roofing', rect(bx, bz, bX, bZ), by - 0.05, ROOF);
    sweep(out, 'trim', [[bX + 0.3, bZ + 0.3], [bX + 0.3, bz - 0.3]], [[0.1, T], [0.35, T], [0.35, T + 0.9], [0.05, T + 1.1]], PALE, { closed: false });
  }
  arms(out, wallFace([bX + 0.16, bZ], [bX + 0.16, bz]), detail);
  // The straight wing.
  const [wx, wz, wX, wZ] = [96, -98, 111.8, bz];
  const G = wallFace([wX, wZ], [wX, wz]);
  const m = detail ? 5 : 1,
    w = G.length / 5;
  if (detail < 2) block(out, 'stone', wx, wz, wX, wZ, -3, T + 10.9, GRANITE);
  else {
    for (const [a, b] of [[[wX, wz], [wx, wz]], [[wx, wz], [wx, wZ]]]) flat(out, 'stone', wallFace(a, b), 0, Math.hypot(a[0] - b[0], a[1] - b[1]), -3, T + 10.9, 0, GREY);
    face(out, 'door', [[wx, T + 10.6, wz], [wX, T + 10.6, wz], [wX, T + 10.6, wZ], [wx, T + 10.6, wZ]], DOWN, DIM);
  }
  if (detail) for (const i of range(m)) {
    if (detail < 2) pane(out, 'door', G, arch(w * (i + 0.5), HOLE.half, T, HOLE.spring, HOLE.half, 2), 0.12, DARK);
    else {
      bay(out, G, detail, { u0: w * i, u1: w * (i + 1), deep: 11 });
      for (const [a, b] of [[w * i, w * i + 1.05], [w * (i + 1) - 1.05, w * (i + 1)]]) stud(out, 'stone', G, a, b, T, T + 10.9, 0, 0.45, GRANITE, { top: false });
    }
  } else flat(out, 'door', G, 3, G.length - 3, T, T + 8.6, 0.12, DARK);
  crown(out, [[wx, wZ], [wX, wZ], [wX, wz], [wx, wz]].slice(1), detail);
  wallRun(out, 'trim', [[wx, wz], [wx, wZ]], T + 10.9, yTop, GREY);
  cap(out, 'roofing', rect(wx, wz, wX, wZ), yTop - 0.08, ROOF);
}

/** The carved arms: a crowned shield between two columns on the eagle's spread wings, all plain shapes. */
function arms(out, F, detail) {
  const u = F.length / 2;
  if (detail < 2) return detail ? flat(out, 'trim', F, u - 2.8, u + 2.8, T + 3.3, T + 10, 0.2, GREY) : undefined;
  const put = (pts, d, color) => {
    pane(out, 'trim', F, pts, d, color);
    if (detail > 2) reveal(out, 'trim', F, [...pts, pts[0]], [...pts, pts[0]], 0, d, GREY);
  };
  for (const s of [-1, 1]) {
    const wing = [[u + s * 0.6, T + 4.6], [u + s * 0.7, T + 8.8], [u + s * 2.2, T + 9.9], [u + s * 2.9, T + 8.6], [u + s * 2.7, T + 5.2], [u + s * 1.7, T + 3.4]];
    put(s < 0 ? wing : wing.reverse(), 0.3, PALE);
    stud(out, 'trim', F, u + s * 2.45 - 0.22, u + s * 2.45 + 0.22, T + 3.3, T + 7.6, 0.3, 0.55, GREY, { bottom: true });
  }
  put([[u - 1.3, T + 5.2], [u - 1.4, T + 8], [u + 1.4, T + 8], [u + 1.3, T + 5.2], [u, T + 3.6]], 0.5, GREY);
  for (const [a, b, y, Y] of [[-1.05, -0.1, 6.7, 7.8], [0.1, 1.05, 6.7, 7.8], [-1.05, -0.1, 5.4, 6.5], [0.1, 1.05, 5.4, 6.5]]) flat(out, 'trim', F, u + a, u + b, T + y, T + Y, 0.6, PALE);
  stud(out, 'trim', F, u - 0.95, u + 0.95, T + 8.05, T + 8.7, 0, 0.6, PALE, { bottom: true });
  put([[u - 0.55, T + 8.8], [u - 0.7, T + 9.8], [u - 0.2, T + 10.5], [u + 0.35, T + 10.3], [u + 0.55, T + 8.8]], 0.55, STATUE2);
}

// -------------------------------------------------------------------------------------- terraces, stairs, esplanade

function terraces(out, detail) {
  const arc = range(7).map((k) => ARC(42, 8 + (k * 56) / 6));
  const north = [[66, -12], ...arc, [97, -52], [97, -97], [112, -97], [112, -122], [124, -122], [124, -26], [119, -26]];
  const south = north.map(([x, z]) => [x, -z]).reverse();
  cap(out, 'paving', [...north, ...south], T, PAVE);
  if (detail > 1) cap(out, 'paving', rect(63.6, -7, 66.1, 7), T, PAVE);
  // The great stairs, wider toward the esplanade, between low battered walls.
  const n = pick(detail, 1, 3, 7, 18);
  if (!detail) face(out, 'paving', [[119, T, -26], [119, T, 26], [126.9, 0, 32], [126.9, 0, -32]], UP, STEP);
  else for (const k of range(n)) {
    const [x0, x1] = [119 + (7.4 * k) / n, 119 + (7.4 * (k + 1)) / n];
    const half = 26 + (6.4 * (k + 0.5)) / n;
    const y = T - (T * (k + 1)) / n + (k === n - 1 ? 0.12 : 0);
    face(out, 'paving', [[x0, y, -half], [x0, y, half], [x1, y, half], [x1, y, -half]], UP, STEP);
    face(out, 'paving', [[x0, y, -half], [x0, y, half], [x0, y + T / n, half], [x0, y + T / n, -half]], [1, 0, 0], GREY);
  }
  const mirrored = (draw) => twice(out, draw);
  mirrored((o) => {
    wallRun(o, 'rubble', [[119, -26], [124, -26], [124, -122], [112, -122], [112, -97]].reverse(), -1.5, T, RUBBLE);
    if (detail) {
      // Side wall of the stairs, its pier, the hedge on the ledge, the rubble parapet of the terrace.
      const [a, b] = [[118.6, -26], [127.4, -32.6]];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        nx = (b[1] - a[1]) / L,
        nz = -(b[0] - a[0]) / L;
      const side = (d) => [[a[0] + nx * d, a[1] + nz * d], [b[0] + nx * d, b[1] + nz * d]];
      const [p, q] = [side(0), side(1.3)];
      const [ya, yb] = [T + 0.7, 0.8];
      face(o, 'trim', [[p[0][0], ya, p[0][1]], [p[1][0], yb, p[1][1]], [q[1][0], yb, q[1][1]], [q[0][0], ya, q[0][1]]], [0.3, 1, 0], PALE);
      for (const [e, d] of [[p, -1], [q, 1]]) face(o, 'stone', [[e[0][0], -3, e[0][1]], [e[1][0], -3, e[1][1]], [e[1][0], yb, e[1][1]], [e[0][0], ya, e[0][1]]], [nx * d, 0, nz * d], GRANITE);
      face(o, 'stone', [[p[1][0], -3, p[1][1]], [q[1][0], -3, q[1][1]], [q[1][0], yb, q[1][1]], [p[1][0], yb, p[1][1]]], [1, 0, -0.4], GRANITE);
      block(o, 'stone', 118, -28.6, 120.4, -25.8, T - 0.1, T + 1.2, PALE);
    }
    block(o, 'green', 123.9, -51, 127.8, -33, -3, 1.7, HEDGE);
    block(o, 'green', 123.9, -121.8, 127.8, -51.6, -5, -0.4, HEDGE);
    if (detail) block(o, 'rubble', 123.2, -122, 124.1, -28.6, T - 0.1, T + 0.9, RUBBLE);
    if (detail > 1) for (const k of range(7)) block(o, 'stone', 123.9, -121.9 + k * 11.3, 127.9, -121.1 + k * 11.3, -5, 0.3, PALE);
    if (detail > 1) block(o, 'stone', 127.7, -122, 128.3, -33, -5, -1.35, GRANITE);
  });
  esplanade(out, detail);
}

function esplanade(out, detail) {
  const lift = detail > 1 ? 0.06 : 0.12;
  cap(out, 'paving', rect(126.4, -51.4, 207, 51.4), 0.02, PAVE);
  const panel = (x0, z0, x1, z1, y) => cap(out, 'paving', rect(x0, z0, x1, z1), y + lift, TAN);
  if (detail) for (const s of [-1, 1]) for (const [x0, x1] of [[139, 158.5], [176, 196]]) panel(x0, s > 0 ? 11 : -43, x1, s > 0 ? 43 : -11, 0.02);
  // Two flights of ten steps down to the road.
  const flight = (x0, x1, y0, y1, half) => {
    const n = pick(detail, 1, 1, 4, 10);
    if (detail < 2) return face(out, 'paving', [[x0, y0, -half], [x0, y0, half], [x1, y1, half], [x1, y1, -half]], UP, STEP);
    for (const k of range(n)) {
      const [a, b, y] = [x0 + ((x1 - x0) * k) / n, x0 + ((x1 - x0) * (k + 1)) / n, y0 + ((y1 - y0) * (k + 1)) / n];
      face(out, 'paving', [[a, y, -half], [a, y, half], [b, y, half], [b, y, -half]], UP, STEP);
      face(out, 'paving', [[a, y, -half], [a, y, half], [a, y - (y1 - y0) / n, half], [a, y - (y1 - y0) / n, -half]], [1, 0, 0], GREY);
    }
  };
  flight(207, 211.2, 0.02, -1.6, 47);
  face(out, 'paving', [[211.2, -1.6, -47], [211.2, -1.6, 47], [214, -1.6, 47], [214, -1.6, -47]], UP, PAVE);
  flight(214, 218.6, -1.6, -3.2, 47);
  if (detail) face(out, 'paving', [[218.6, -7, -47], [218.6, -7, 47], [218.6, -3.2, 47], [218.6, -3.2, -47]], [1, 0, 0], GREY);
  for (const s of [-1, 1]) {
    const Z = (a, b) => [Math.min(a * s, b * s), Math.max(a * s, b * s)];
    const box = (slot, x0, x1, a, b, y, Y, color, o) => {
      const [z0, z1] = Z(a, b);
      block(out, slot, x0, z0, x1, z1, y, Y, color, o);
    };
    const E = s < 0 ? -9 : -10;
    box('stone', 206.4, 218.6, 47, 51.4, -8, detail ? 0.9 : 0.4, GRANITE, { topSlot: 'paving', topColor: PALE });
    // The lower court, two meters down, with its hedge strip and the stairs between.
    cap(out, 'paving', rect(127.9, Z(51.3, 122.4)[0], 213, Z(51.3, 122.4)[1]), -2, PAVE);
    const wall = (slot, x0, x1, z, y, Y, color) => face(out, slot, [[x0, y, z * s], [x1, y, z * s], [x1, Y, z * s], [x0, Y, z * s]], [0, 0, s], color);
    wall('stone', 127.9, 138, 122.4, -9, -2, GRANITE);
    wall('stone', 201, 213, 122.4, -9, -2, GRANITE);
    if (detail) for (const [x0, x1] of [[131, 157], [179.5, 208]]) for (const [a, b] of [[62, 86], [97, 119]]) panel(x0, Z(a, b)[0], x1, Z(a, b)[1], -2);
    for (const [x0, x1] of [[128, 157.5], [178, 213]]) {
      if (detail) box('stone', x0, x1, 50.7, 51.5, -3, 1, PALE);
      box('green', x0, x1 - 0.4, 51.5, 57, -3, -0.7, HEDGE);
      if (detail) box('stone', x0, x1, 57, 57.6, -3, -1.1, PALE);
      if (detail) box('stone', x0, x1, 121.7, 122.5, -9, -1, PALE);
    }
    if (detail) box('stone', 212.3, 213.1, 57, 122.5, -9, -1, PALE);
    box('green', 213, 220.5, 53, 121, -9, detail ? -0.6 : -1.4, CYPRESS);
    const down = (x0, x1, a, b, y0, y1, k) => {
      if (detail < 2) return face(out, 'paving', [[x0, y0, a * s], [x1, y0, a * s], [x1, y1, b * s], [x0, y1, b * s]], UP, STEP);
      for (const i of range(k)) {
        const [p, q, y] = [a + ((b - a) * i) / k, a + ((b - a) * (i + 1)) / k, y0 + ((y1 - y0) * (i + 1)) / k + (i === k - 1 ? 0.1 : 0)];
        face(out, 'paving', [[x0, y, p * s], [x1, y, p * s], [x1, y, q * s], [x0, y, q * s]], UP, STEP);
        face(out, 'paving', [[x0, y, p * s], [x1, y, p * s], [x1, y0 + ((y1 - y0) * i) / k, p * s], [x0, y0 + ((y1 - y0) * i) / k, p * s]], [0, 0, s], GREY);
      }
    };
    down(157.5, 178, 51.4, 56.6, 0.02, -2, detail > 2 ? 12 : 4);
    if (detail) for (const x of [157.1, 178]) box('stone', x, x + 0.6, 51, 57.6, -3, 0.7, PALE);
    // The landing and the stairs down to the car park beyond.
    const mid = (E - 2) / 2;
    cap(out, 'paving', rect(138, Z(122.4, 134.6)[0], 201, Z(122.4, 134.6)[1]), mid, PAVE);
    if (detail) for (const [a, b] of [[138, 157.5], [178, 201]]) wall('rubble', a, b, 134.6, E + 1.1, mid, RUBBLE);
    else wall('rubble', 138, 201, 134.6, E - 2, mid, RUBBLE);
    for (const [x, d] of [[138, -1], [201, 1]]) face(out, 'rubble', [[x, E - 2, 122.4 * s], [x, E - 2, 134.6 * s], [x, mid, 134.6 * s], [x, mid, 122.4 * s]], [d, 0, 0], RUBBLE);
    down(157.5, 178, 122.4, 129, -2, mid, detail > 2 ? 20 : 5);
    down(158, 177.5, 134.6, 141, mid, E, detail > 2 ? 20 : 5);
    if (detail) {
      for (const x of [156.6, 178]) box('stone', x, x + 0.9, 122.4, 129.4, mid - 0.1, -1, PALE);
      for (const x of [157, 177.6]) box('stone', x, x + 0.9, 134.4, 141.2, E - 3, mid + 0.9, PALE);
      for (const [x0, x1] of [[138, 157], [178.5, 201]]) {
        box('stone', x0, x1, 133.9, 134.7, mid - 0.1, mid + 0.9, PALE);
        box('green', x0, x1, 134.7, 138, E - 3, E + 1.2, HEDGE);
      }
    }
    // Cypresses.
    cypress(out, 125.9, s * 35, 1.4, 11.5, detail);
    cypress(out, 125.9, s * 49.6, 1.4, 11, detail);
    if (detail) {
      const rows = [...[132, 136.5, 141, 146.5, 151].map((x) => [x, 53.8]), ...[181.5, 187, 192.5, 199, 204.5].map((x) => [x, 53.8]), ...[143, 149, 184, 191].map((x) => [x, 136.2])];
      for (const [i, [x, z]] of rows.entries()) if (detail > 1 || i % 2 === 0) cypress(out, x, s * z, z > 100 ? E + 1 : -1, 6.2 + ((i * 5) % 4) * 0.7, detail);
    }
  }
}

/** The walled service yard behind the north wing. */
function yard(out, detail) {
  const R = [[63.5, -98.5], [63.5, -70.5], [95.9, -70.5], [95.9, -98.5]],
    H = [[65, -97], [65, -72], [95, -72], [95, -97]];
  if (!detail) return block(out, 'stone', 63.5, -98.5, 95.9, -70.5, 0, 10.5, GREY, { topSlot: 'paving', topColor: PAVE });
  extrude(out, 'stone', R, 0, 14, GREY, { holes: [H], topSlot: 'trim', topColor: PALE });
  cap(out, 'paving', H, 9.2, PAVE);
  if (detail > 1) block(out, 'stone', 65, -97, 69, -84, 9.2, 12.2, GRANITE);
}

// ------------------------------------------------------------------------------------------------------ the levels

function build(out, detail) {
  monument(out, detail);
  portalFront(out, detail);
  twice(out, (o) => exedra(o, detail));
  terraces(out, detail);
  yard(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'green', 'rubble', 'stone', 'roofing', 'trim', 'figure', 'door'] });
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
