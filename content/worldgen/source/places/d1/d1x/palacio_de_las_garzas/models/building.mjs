/**
 * The Palacio de las Garzas in Panama City's old town, the seat of Panama's president, rebuilt to its present shape in 1922: a white
 * neo-colonial house facing the bay, with three arches behind a portico that carries the coat of arms, an iron balcony round the first
 * floor, a loggia under a wide tiled eave, and two corner towers with small arcaded bays and scrolled crests.
 *
 * Frame (footprint.json, heading 175.4 degrees): +Z is the front, to the north, the Avenida Eloy Alfaro and the bay, +X the viewer's
 * right (west); Y = 0 is the pavement before the portico. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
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

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  white: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.85 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const WHITE = rgb('eceae5'),
  TRIM = rgb('f1efea'),
  AGED = rgb('d5d3cc'),
  JOINT = rgb('c3c1bb'),
  ROOFS = rgb('a4563f'),
  RIDGE = rgb('b9694f'),
  VENT = rgb('5b4238'),
  GREY = rgb('9b9790'),
  MARBLE = rgb('cfccc4'),
  FLOOR = rgb('a7a198'),
  SHELL = rgb('a68b66'),
  PLANK = rgb('dedcd6'),
  GLASS = rgb('7f8a8d'),
  PANE = rgb('4a5357'),
  SHADE = rgb('3a3936'),
  IRON = rgb('2b2c2d'),
  WOOD = rgb('8a5a35'),
  GLOBE = rgb('f7f3e6'),
  GOLD = rgb('c9a03a'),
  RED = rgb('b3262e'),
  BLUE = rgb('2f6d9b'),
  GREEN = rgb('2f6b45');

// ------------------------------------------------------------------------------------ parts

/** A turned solid round an upright axis: a profile of [radius, y, color?], `ribs` narrow strips of another colour. */
function turned(out, slot, x, z, profile, n, color, { ribs = 0, ribColor = AGED, rw = 0.18 } = {}) {
  const at = ribs ? range(ribs).flatMap((i) => [((i - rw / 2) / ribs) * 2 * Math.PI, ((i + rw / 2) / ribs) * 2 * Math.PI]) : range(n).map((i) => (i / n) * 2 * Math.PI);
  const P = (r, y, a) => [x + r * Math.sin(a), y, z + r * Math.cos(a)];
  for (let k = 0; k + 1 < profile.length; k++) {
    const [r, y] = profile[k],
      [R, Y, tint = color] = profile[k + 1];
    at.forEach((a, i) => {
      const b = at[(i + 1) % at.length] + (i + 1 === at.length ? 2 * Math.PI : 0),
        c = ribs && i % 2 === 0 ? ribColor : tint,
        m = (a + b) / 2;
      const [p, q, s, t] = [P(r, y, a), P(r, y, b), P(R, Y, b), P(R, Y, a)];
      const dir = [(Y - y) * Math.sin(m), r - R, (Y - y) * Math.cos(m)];
      if (r < 0.01) face(out, slot, [p, s, t], dir, c);
      else if (R < 0.01) face(out, slot, [p, q, s], dir, c);
      else quad4(out, slot, p, q, s, t, c);
    });
  }
}

/** A flat arched panel. */
function arched(out, slot, F, c, w, y, spring, n, d, color) {
  const pts = [[c - w / 2, y], [c + w / 2, y], ...range(n + 1).map((i) => [c + (w / 2) * Math.cos((i / n) * Math.PI), spring + (w / 2) * Math.sin((i / n) * Math.PI)])];
  fan(out, slot, pts.map(([u, v]) => F.P(u, v, d)), color);
}

/** A ribbon wound round a column. */
function twine(out, x, z, r, y, Y, turns, n, w, color, dir = 1) {
  const P = (t, v) => {
    const a = dir * t * turns * 2 * Math.PI;
    return [x + r * Math.sin(a), y + (Y - y) * t + v, z + r * Math.cos(a)];
  };
  for (const i of range(n)) {
    const [s, t] = [i / n, (i + 1) / n],
      m = P((s + t) / 2, 0);
    if (m[2] - z < -r * 0.55) continue; // the side against the wall
    face(out, 'white', [P(s, 0), P(t, 0), P(t, w), P(s, w)], [m[0] - x, 0, m[2] - z], color);
  }
}

/** A tiled roof over x0..x1, z0..z1 with its ridge along the longer side; `hips` says which ends slope (low end, high end). */
function tiled(out, detail, x0, z0, x1, z1, y, h, hips = [1, 1], over = 0.4) {
  const [a0, b0, a1, b1] = [x0 - over, z0 - over, x1 + over, z1 + over],
    along = x1 - x0 >= z1 - z0,
    half = (along ? b1 - b0 : a1 - a0) / 2,
    mid = along ? (b0 + b1) / 2 : (a0 + a1) / 2,
    P = (u, v, t) => (along ? [u, t, v] : [v, t, u]),
    [u0, u1, v0, v1] = along ? [a0, a1, b0, b1] : [b0, b1, a0, a1],
    [r0, r1] = [u0 + (hips[0] ? half : 0), u1 - (hips[1] ? half : 0)],
    N = (u, v) => (along ? [u, 1, v] : [v, 1, u]);
  face(out, 'roof', [P(u0, v0, y), P(u1, v0, y), P(r1, mid, y + h), P(r0, mid, y + h)], N(0, -1), ROOFS);
  face(out, 'roof', [P(u0, v1, y), P(u1, v1, y), P(r1, mid, y + h), P(r0, mid, y + h)], N(0, 1), ROOFS);
  for (const [hip, u, r, s] of [[hips[0], u0, r0, -1], [hips[1], u1, r1, 1]]) {
    const n = hip ? N(s, 0) : along ? [s, 0, 0] : [0, 0, s];
    face(out, hip ? 'roof' : 'white', [P(u, v0, y), P(u, v1, y), P(r, mid, y + h)], n, hip ? ROOFS : WHITE);
  }
  face(out, 'white', [P(u0, v0, y), P(u1, v0, y), P(u1, v1, y), P(u0, v1, y)], [0, -1, 0], AGED);
  if (detail < 2) return;
  // Ridge tiles as a low three-sided strip.
  const w = 0.16;
  for (const s of [-1, 1]) face(out, 'roof', [P(r0, mid + s * w, y + h - 0.05), P(r1, mid + s * w, y + h - 0.05), P(r1, mid, y + h + 0.12), P(r0, mid, y + h + 0.12)], N(0, s), RIDGE);
}

/** The direction a facade looks. */
const normal = (F) => {
  const [a, b] = [F.P(0, 0, 0), F.P(0, 0, 1)];
  return [b[0] - a[0], 0, b[2] - a[2]];
};
/** The wall over an arched opening: both sides and the soffit. */
function arcade(out, slot, F, c, w, spring, top, n, t, color) {
  const at = range(n + 1).map((i) => [c - (w / 2) * Math.cos((i / n) * Math.PI), spring + (w / 2) * Math.sin((i / n) * Math.PI)]),
    N = normal(F),
    B = N.map((v) => -v);
  for (const i of range(n)) {
    const [p, q] = [at[i], at[i + 1]];
    face(out, slot, [F.P(p[0], p[1], 0), F.P(q[0], q[1], 0), F.P(q[0], top, 0), F.P(p[0], top, 0)], N, color);
    face(out, slot, [F.P(p[0], p[1], -t), F.P(q[0], q[1], -t), F.P(q[0], top, -t), F.P(p[0], top, -t)], B, color);
    quad4(out, slot, F.P(p[0], p[1], -t), F.P(q[0], q[1], -t), F.P(q[0], q[1], 0), F.P(p[0], p[1], 0), color);
  }
}
/** A flat ring of moulding round an arch. */
function halo(out, slot, F, c, r, R, spring, n, d, color) {
  for (const i of range(n)) {
    const [a, b] = [(i / n) * Math.PI, ((i + 1) / n) * Math.PI],
      Q = (k, t) => F.P(c + k * Math.cos(t), spring + k * Math.sin(t), d);
    quad4(out, slot, Q(r, a), Q(R, a), Q(R, b), Q(r, b), color);
  }
}
/** A scrolled bracket under a balcony, `p` deep, between y and Y. */
function bracket(out, F, u, w, y, Y, p, color = WHITE) {
  const side = [[0, y], [0.18 * p, y], [0.55 * p, y + (Y - y) * 0.45], [p, y + (Y - y) * 0.6], [p, Y], [0, Y]];
  const N = [F.P(1, 0, 0), F.P(0, 0, 0)];
  const along = [N[0][0] - N[1][0], 0, N[0][2] - N[1][2]];
  for (const s of [-1, 1]) face(out, 'wall', side.map(([d, v]) => F.P(u + (s * w) / 2, v, d)), along.map((v) => v * s), color);
  for (const i of range(4)) {
    const [a, b] = [side[i], side[i + 1]];
    quad4(out, 'wall', F.P(u - w / 2, a[1], a[0]), F.P(u + w / 2, a[1], a[0]), F.P(u + w / 2, b[1], b[0]), F.P(u - w / 2, b[1], b[0]), color);
  }
}
/** An iron railing along an open path, seen from both sides. */
function railing(out, detail, path, y, h) {
  path.slice(1).forEach((q, i) => {
    const p = path[i],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      F = facade(p, [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
    const bar = (a, b, v, V) => {
      flat(out, 'dark', F, a, b, v, V, 0.015, IRON);
      quad4(out, 'dark', F.P(b, v, -0.015), F.P(a, v, -0.015), F.P(a, V, -0.015), F.P(b, V, -0.015), IRON);
    };
    for (const v of detail > 2 ? [0.06, 0.2, h - 0.2, h - 0.05] : [0.06, h - 0.06]) bar(0, l, y + v, y + v + 0.045);
    const n = Math.max(1, Math.round(l / (detail > 2 ? 0.17 : 0.7)));
    for (const k of range(n)) bar((l * (k + 0.5)) / n - 0.015, (l * (k + 0.5)) / n + 0.015, y + 0.06, y + h - 0.02);
    // Panels of scrollwork, drawn as rings between the bars.
    if (detail > 2 && l > 2) for (const k of range(Math.round(l / 2.6))) {
      const c = (l * (k + 0.5)) / Math.round(l / 2.6);
      for (const [cu, cv] of [[-0.17, 0.42], [0.17, 0.42], [-0.17, 0.72], [0.17, 0.72]]) for (const j of range(6)) {
        const Q = (r, t, d) => F.P(c + cu + r * Math.cos(t), y + cv + r * Math.sin(t), d),
          [a, b] = [(j / 6) * 2 * Math.PI, ((j + 1) / 6) * 2 * Math.PI];
        quad4(out, 'dark', Q(0.11, a, 0.02), Q(0.16, a, 0.02), Q(0.16, b, 0.02), Q(0.11, b, 0.02), IRON);
        quad4(out, 'dark', Q(0.16, a, -0.02), Q(0.11, a, -0.02), Q(0.11, b, -0.02), Q(0.16, b, -0.02), IRON);
      }
    }
  });
}
/** A tall white double door with panes, between slim pilasters under a frieze. */
function french(out, detail, F, u, w, y, Y, { frieze = 0.6 } = {}) {
  if (detail < 1) return;
  flat(out, 'dark', F, u - w / 2, u + w / 2, y, Y, 0.05, GLASS);
  if (detail < 2) return;
  const e = w / 2 + 0.38;
  for (const s of [-1, 1]) stud(out, 'white', F, s < 0 ? u - e : u + w / 2 + 0.06, s < 0 ? u - w / 2 - 0.06 : u + e, y, Y + 0.05, 0, 0.14, TRIM);
  stud(out, 'white', F, u - e, u + e, Y + 0.05, Y + frieze, 0, 0.18, AGED, { bottom: true });
  const T = Y - 0.65;
  for (const v of [u - w / 2 + 0.05, u, u + w / 2 - 0.05]) flat(out, 'white', F, v - 0.05, v + 0.05, y, Y, 0.075, TRIM);
  flat(out, 'white', F, u - w / 2, u + w / 2, T - 0.08, T + 0.08, 0.08, TRIM);
  flat(out, 'white', F, u - w / 2, u + w / 2, y, y + 0.55, 0.07, TRIM);
  if (detail < 3) return;
  for (const s of [-1, 1]) flat(out, 'white', F, u + (s * w) / 4 - 0.025, u + (s * w) / 4 + 0.025, y + 0.55, T, 0.07, TRIM);
  for (const k of range(4)) flat(out, 'white', F, u - w / 2, u + w / 2, y + 0.55 + ((T - y - 0.55) * (k + 1)) / 5 - 0.02, y + 0.55 + ((T - y - 0.55) * (k + 1)) / 5 + 0.02, 0.07, TRIM);
  for (const s of [-1, 1]) stud(out, 'white', F, s < 0 ? u - e - 0.05 : u + w / 2, s < 0 ? u - w / 2 : u + e + 0.05, Y - 0.15, Y + 0.05, 0, 0.22, TRIM, { bottom: true });
  for (const k of range(9)) flat(out, 'white', F, u - e + 0.12 + k * 0.265, u - e + 0.24 + k * 0.265, Y + 0.18, Y + frieze - 0.15, 0.2, TRIM);
}
/** A barred window on the ground floor with a flat hood and a sill that ends in a drop. */
function barred(out, detail, F, u, w, y, Y) {
  if (detail < 1) return;
  flat(out, 'dark', F, u - w / 2, u + w / 2, y, Y, 0.05, SHADE);
  if (detail < 2) return;
  stud(out, 'white', F, u - w / 2 - 0.2, u + w / 2 + 0.2, Y + 0.1, Y + 0.28, 0, 0.2, TRIM, { bottom: true });
  stud(out, 'white', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.22, y, 0, 0.25, TRIM, { bottom: true });
  if (detail < 3) return;
  face(out, 'white', [F.P(u - 0.6, y - 0.22, 0.12), F.P(u - 0.3, y - 0.45, 0.12), F.P(u, y - 0.72, 0.12), F.P(u + 0.3, y - 0.45, 0.12), F.P(u + 0.6, y - 0.22, 0.12)], normal(F), AGED);
  for (const k of range(7)) flat(out, 'dark', F, u - w / 2 + ((k + 0.5) * w) / 7 - 0.02, u - w / 2 + ((k + 0.5) * w) / 7 + 0.02, y, Y, 0.1, IRON);
  for (const k of range(4)) flat(out, 'dark', F, u - w / 2, u + w / 2, y + ((k + 0.5) * (Y - y)) / 4 - 0.02, y + ((k + 0.5) * (Y - y)) / 4 + 0.02, 0.09, IRON);
}

// ------------------------------------------------------------------------------------ the palace

const [W, BACK, FRONT] = [13.38, -21.76, 21.75],
  T0 = 7.2, // the inner side of the towers
  T1 = 15.5, // their back
  DECK = 5.8,
  UP = 11,
  EAVE = 13.7;

/** An arcaded bay on a tower wall: brackets, a panelled parapet, twisted columns, arches and a cornice with finials. */
function bay(out, detail, x, z, turn, wood) {
  const L = placed(out, { x, z, turn }),
    F = facade([0, 0], [1, 0]),
    p = 1.35,
    w = 2.05;
  const n = pick(detail, 0, 0, 4, 10);
  if (detail < 1) {
    block(L, 'wall', -w, 0, w, p, 10.4, 12, WHITE, { bottom: true });
    block(L, 'wall', -w - 0.1, 0, w + 0.1, p + 0.1, 14.6, 15.6, WHITE, { bottom: true });
    for (const s of [-1, 1]) block(L, 'wall', s * 1.9 - 0.15, p - 0.3, s * 1.9 + 0.15, p, 12, 14.6, WHITE, { top: false });
    return;
  }
  arched(L, wood ? 'roof' : 'dark', F, 0, 1.4, UP, 13.2, pick(detail, 0, 4, 6, 12), 0.05, wood ? WOOD : GLASS);
  if (detail > 2) {
    for (const u of [-0.35, 0, 0.35]) flat(L, wood ? 'roof' : 'white', F, u - 0.03, u + 0.03, UP, 13.75, 0.07, wood ? VENT : TRIM);
    for (const k of range(5)) flat(L, wood ? 'roof' : 'white', F, -0.7, 0.7, 11.4 + k * 0.45, 11.44 + k * 0.45, 0.07, wood ? VENT : TRIM);
    halo(L, 'white', F, 0, 0.7, 0.9, 13.2, 10, 0.08, TRIM);
  }
  if (detail > 1) for (const k of range(5)) bracket(L, F, -1.7 + k * 0.85, 0.24, 10.12, 10.78, 1.25);
  else block(L, 'wall', -1.8, 0, 1.8, 0.9, 10.2, 10.8, AGED, { bottom: true });
  block(L, 'wall', -w - 0.1, 0, w + 0.1, p + 0.1, 10.78, UP, WHITE, { bottom: true });
  // The parapet, its coping and raised pattern.
  const t = 0.16,
    G = facade([0, p], [1, 0]);
  block(L, 'wall', -w, p - t, w, p, UP, 12, WHITE);
  for (const s of [-1, 1]) block(L, 'wall', s < 0 ? -w : w - t, 0, s < 0 ? -w + t : w, p - t, UP, 12, WHITE);
  if (detail > 1) {
    sweep(L, 'white', [[-w, 0], [-w, p], [w, p], [w, 0]], [[0, 11.9], [0.08, 11.95], [0.08, 12.06], [-t, 12.08]], TRIM, { closed: false });
    for (const u of [-1.9, 0, 1.9]) stud(L, 'wall', G, u - 0.17, u + 0.17, UP, 11.9, 0, 0.06, WHITE);
    if (detail > 2) for (const s of [-1, 1]) for (const [a, b, y, Y] of [[-0.65, 0.65, 11.2, 11.26], [-0.65, 0.65, 11.68, 11.74], [-0.3, 0.3, 11.44, 11.5], [-0.65, -0.59, 11.2, 11.74], [0.59, 0.65, 11.2, 11.74], [-0.03, 0.03, 11.2, 11.74]]) stud(L, 'white', G, s * 0.95 + a, s * 0.95 + b, y, Y, 0, 0.04, AGED);
  }
  // Columns, then arches: two in front, one at either side.
  const m = pick(detail, 0, 4, 6, 10),
    spring = 13.95;
  for (const [u, d] of [[-1.88, p - 0.17], [0, p - 0.17], [1.88, p - 0.17], [-1.88, 0.13], [1.88, 0.13]]) {
    if (detail < 2 && d < 0.5) continue;
    turned(L, 'white', u, d, detail > 2 ? [[0.17, 12.05], [0.17, 12.2], [0.12, 12.26], [0.11, 13.6], [0.15, 13.66], [0.14, 13.74], [0.21, 13.95]] : [[0.13, 12.05], [0.12, 13.7], [0.19, 13.95]], m, TRIM);
    if (detail > 2) for (const f of [0, 0.5]) twine(L, u, d, 0.125, 12.3, 13.55, 3 + f, 18, 0.09, AGED, f ? -1 : 1);
  }
  const top = 14.95;
  if (detail > 1) {
    for (const s of [-1, 1]) {
      arcade(L, 'wall', G, s * 0.94, 1.62, spring, top, n, 0.3, WHITE);
      arcade(L, 'wall', facade([s * w, 0.65], [0, -s]), 0, 0.86, spring, top, n, 0.3, WHITE);
      block(L, 'wall', s < 0 ? -w : 1.75, p - 0.3, s < 0 ? -1.75 : w, p, spring, top, WHITE, { top: false, bottom: true });
      block(L, 'wall', s < 0 ? -w : 1.75, 0, s < 0 ? -1.75 : w, 0.22, spring, top, WHITE, { top: false, bottom: true });
      if (detail > 2) halo(L, 'white', G, s * 0.94, 0.81, 0.9, spring, 10, 0.03, AGED);
    }
    block(L, 'wall', -0.13, p - 0.3, 0.13, p, spring, top, WHITE, { top: false, bottom: true });
  }
  block(L, 'wall', -w, 0, w, p, detail > 1 ? top : 14.3, 15.3, WHITE, { top: false, bottom: true });
  sweep(L, 'white', [[-w, 0], [-w, p], [w, p], [w, 0]], pick(detail, [], [[0, 15.2], [0.25, 15.4], [0.25, 15.6]], [[0, 15.2], [0.1, 15.25], [0.25, 15.42], [0.25, 15.6]], [[0, 15.18], [0.08, 15.2], [0.08, 15.28], [0.2, 15.38], [0.28, 15.44], [0.28, 15.6]]), TRIM, { closed: false });
  const c = detail > 2 ? 0.28 : 0.25;
  face(L, 'white', [[-w - c, 15.6, 0], [w + c, 15.6, 0], [w + c, 15.6, p + c], [-w - c, 15.6, p + c]], [0, 1, 0], AGED);
  if (detail > 1) for (const [u, d] of [[-1.95, p - 0.05], [0, p - 0.05], [1.95, p - 0.05], [-1.95, 0.25], [1.95, 0.25]]) {
    if (d > 0.5) block(L, 'white', u - 0.2, d - 0.18, u + 0.2, d + 0.42, 15.2, 15.66, TRIM, { bottom: true });
    turned(L, 'white', u, d + 0.05, detail > 2 ? [[0.17, 15.66], [0.17, 15.8], [0.09, 15.88], [0.17, 16.05], [0.15, 16.2], [0.05, 16.45], [0.07, 16.52], [0, 16.8]] : [[0.17, 15.66], [0.15, 16.2], [0, 16.8]], detail > 2 ? 8 : 4, TRIM);
  }
}

const CREST = [[2.5, 16.35], [2.05, 16.42], [1.75, 16.85], [1.35, 17.05], [1.08, 17.6], [0.8, 18.05], [0.45, 18.28], [0.15, 18.18], [0, 18.1]];
/** A tower: rusticated walls, corner piers, a scrolled crest on every side round a small hipped roof. */
function tower(out, detail, s) {
  const [a, b] = s < 0 ? [-W, -T0] : [T0, W],
    c = (a + b) / 2,
    m = (T1 + FRONT) / 2;
  block(out, 'wall', a, T1, b, FRONT, -1.5, 15.75, WHITE, { topSlot: 'roof', topColor: GREY });
  const base = rect(a + 0.35, T1 + 0.35, b - 0.35, FRONT - 0.35);
  if (detail > 0) base.forEach((p, i) => {
    const q = base[(i + 1) % 4];
    face(out, 'roof', [[p[0], 15.9, p[1]], [q[0], 15.9, q[1]], [c, 17.6, m]], [(p[0] + q[0]) / 2 - c, 3, (p[1] + q[1]) / 2 - m], GREY);
  });
  const cr = pick(detail, CREST.filter((_, i) => [0, 4, 8].includes(i)), CREST.filter((_, i) => i % 2 === 0), CREST, CREST),
    line = [...cr.map(([u, v]) => [-u, v]), ...cr.slice(0, -1).reverse()],
    t = 0.34;
  const inner = facade([s * T0, m], [0, s]);
  const faces = [facade([c, FRONT], [1, 0]), facade([s * W, m], [0, -s]), inner, facade([c, T1], [-1, 0])];
  faces.forEach((F, k) => {
    const N = normal(F);
    line.slice(1).forEach((q, i) => {
      const p = line[i];
      face(out, 'wall', [F.P(p[0], 15.7, 0), F.P(q[0], 15.7, 0), F.P(q[0], q[1], 0), F.P(p[0], p[1], 0)], N, WHITE);
      face(out, 'wall', [F.P(p[0], 15.7, -t), F.P(q[0], 15.7, -t), F.P(q[0], q[1], -t), F.P(p[0], p[1], -t)], N.map((v) => -v), WHITE);
      quad4(out, 'white', F.P(p[0], p[1], 0.05), F.P(q[0], q[1], 0.05), F.P(q[0], q[1], -t - 0.05), F.P(p[0], p[1], -t - 0.05), AGED);
      if (detail > 2) face(out, 'white', [F.P(p[0], p[1] - 0.16, 0.05), F.P(q[0], q[1] - 0.16, 0.05), F.P(q[0], q[1], 0.05), F.P(p[0], p[1], 0.05)], N, TRIM);
    });
    if (detail > 1) {
      // The four-lobed opening and the two volutes at the top.
      for (const [u, v] of [[0.17, 0], [-0.17, 0], [0, 0.17], [0, -0.17]]) fan(out, 'dark', range(detail > 2 ? 10 : 6).map((i, _, l) => F.P(u + 0.19 * Math.cos((i / l.length) * 2 * Math.PI), 16.85 + v + 0.19 * Math.sin((i / l.length) * 2 * Math.PI), 0.05)), SHADE);
      if (detail > 2) for (const h of [-1, 1]) for (const j of range(10)) {
        const Q = (r, e) => F.P(h * 0.42 + r * Math.cos(e), 17.88 + r * Math.sin(e), 0.08),
          [e, f] = [(j / 10) * 2 * Math.PI, ((j + 1) / 10) * 2 * Math.PI];
        quad4(out, 'white', Q(0.13, e), Q(0.27, e), Q(0.27, f), Q(0.13, f), AGED);
      }
    }
    if (detail < 1 || k > 1) return;
    french(out, detail, F, 0, 1.7, DECK, 9.5);
    barred(out, detail, F, 0, 1.45, 1.75, 3.95);
    if (detail > 2) for (const r of range(16)) {
      const y = 0.55 + r * 0.6;
      if (Math.abs(y - DECK) < 0.45) continue;
      const gap = y < DECK ? (y > 1.4 && y < 4.4 ? 1 : 0) : y > 6 && y < 10.2 ? 1.3 : 0;
      for (const [u, v] of gap ? [[-3.05, -gap], [gap, 3.05]] : [[-3.05, 3.05]]) flat(out, 'wall', F, u, v, y, y + 0.035, 0.012, JOINT);
    }
    if (detail > 1) stud(out, 'white', F, -3.09, 3.09, 10.35, 10.5, 0, 0.1, TRIM, { bottom: true });
  });
  // Corner piers of the parapet.
  for (const x of [a + 0.36, b - 0.36]) for (const z of [T1 + 0.36, FRONT - 0.36]) {
    block(out, 'wall', x - 0.36, z - 0.36, x + 0.36, z + 0.36, 15.7, 16.75, WHITE, { topColor: AGED });
    if (detail > 1) block(out, 'white', x - 0.45, z - 0.45, x + 0.45, z + 0.45, 16.75, 16.92, TRIM, { bottom: true });
  }
  bay(out, detail, s * 10.3, FRONT, 0, false);
  bay(out, detail, s * W, m, s * 90, s > 0);
}

/** The ground floor between the towers: three arches, the porch behind them, steps and iron gates. */
function porch(out, detail) {
  const F = facade([0, 21.35], [1, 0]),
    top = 5.5,
    spring = 3.35,
    r = 1.85,
    C = 4.5;
  const n = pick(detail, 2, 4, 8, 16);
  for (const c of [-C, 0, C]) arcade(out, 'wall', F, c, 2 * r, spring, top, n, 0.6, WHITE);
  for (const [a, b] of [[-T0, -C - r], [-C + r, -r], [r, C - r], [C + r, T0]]) {
    block(out, 'wall', a, 20.75, b, 21.35, -1.5, top, WHITE, { top: false });
    if (detail < 2) continue;
    const [p, q] = [Math.max(a, -C - r - 0.45), Math.min(b, C + r + 0.45)];
    for (const [y, Y, d] of [[3.1, 3.22, 0.08], [3.22, 3.36, 0.15], [-0.5, 0.9, 0.08]]) block(out, 'white', p - d, 20.75 - d, q + d, 21.35 + d, y, Y, TRIM, { bottom: y > 0 });
  }
  if (detail > 1) for (const c of [-C, 0, C]) halo(out, 'white', F, c, r, r + 0.32, spring, n, 0.05, TRIM);
  // Porch: floor, back wall, plain ceiling, the way into the courtyard.
  cap(out, 'wall', rect(-T0, 17.7, T0, 20.8), 0.75, FLOOR);
  for (const s of [-1, 1]) block(out, 'wall', s < 0 ? -C - r : r, 20.8, s < 0 ? -r : C + r, 21.25, -1.5, 0.75, MARBLE);
  for (const k of range(detail > 1 ? 4 : 1)) block(out, 'wall', -r, 20.8, r, detail > 1 ? 22.05 - k * 0.3 : 21.3, -1, detail > 1 ? 0.19 * (k + 1) - 0.01 : 0.74, MARBLE);
  cap(out, 'wall', rect(-T0, 17.7, T0, 20.8), 5.35, AGED, { down: true });
  const B = facade([0, 17.8], [1, 0]);
  if (detail > 0) arched(out, 'dark', B, 0, 2.2, 0.76, 3, pick(detail, 0, 4, 8, 14), 0.05, SHADE);
  if (detail < 2) return;
  halo(out, 'roof', B, 0, 1.1, 1.42, 3, n, 0.08, SHELL);
  for (const s of [-1, 1]) {
    turned(out, 'roof', s * 1.26, 17.95, [[0.2, 0.75], [0.16, 0.95], [0.15, 2.7], [0.24, 3]], detail > 2 ? 10 : 6, SHELL);
    arched(out, 'dark', B, s * C, 1.5, 0.76, 2.9, 8, 0.05, SHADE);
  }
  // Gates with pointed bars.
  if (detail > 2) for (const c of [-C, 0, C]) {
    const G = facade([c, 20.95], [1, 0]);
    for (const k of range(17)) {
      const u = -1.75 + (k * 3.5) / 16,
        Y = 3.3 + 0.9 * Math.sqrt(Math.max(0, 1 - Math.pow(u / 1.8, 2)));
      if (c === 0 && Math.abs(u) < 0.9) continue; // the way in stands open
      flat(out, 'dark', G, u - 0.018, u + 0.018, 0.75, Y, 0.012, IRON);
      quad4(out, 'dark', G.P(u + 0.018, 0.75, -0.012), G.P(u - 0.018, 0.75, -0.012), G.P(u - 0.018, Y, -0.012), G.P(u + 0.018, Y, -0.012), IRON);
    }
    for (const y of [1, 2.2, 3.1]) for (const [a, b] of c === 0 ? [[-1.8, -0.9], [0.9, 1.8]] : [[-1.8, 1.8]]) {
      flat(out, 'dark', G, a, b, y, y + 0.05, 0.02, IRON);
      quad4(out, 'dark', G.P(b, y, -0.02), G.P(a, y, -0.02), G.P(a, y + 0.05, -0.02), G.P(b, y + 0.05, -0.02), IRON);
    }
  }
}

/** The portico over the pavement, with the coat of arms, two lamps and the railing of its roof. */
function portico(out, detail) {
  const z = 25.6,
    x = 2.4;
  for (const s of [-1, 1]) {
    block(out, 'wall', s * x - 0.4, z - 0.4, s * x + 0.4, z + 0.4, -1.5, 4.75, WHITE, { top: false });
    if (detail < 2) continue;
    for (const [y, Y, d] of [[-0.5, 0.28, 0.24], [0.28, 0.95, 0.1], [4.25, 4.42, 0.08], [4.42, 4.6, 0.16], [4.6, 4.75, 0.24]]) block(out, 'white', s * x - 0.4 - d, z - 0.4 - d, s * x + 0.4 + d, z + 0.4 + d, y, Y, TRIM, { bottom: y > 1 });
    if (detail > 2) for (const F of [facade([s * x, z + 0.4], [1, 0]), facade([s * x + 0.4, z], [0, -1]), facade([s * x - 0.4, z], [0, 1])]) for (const u of [-0.26, 0.26]) stud(out, 'white', F, u - 0.02, u + 0.02, 1.15, 4, 0, 0.03, AGED);
  }
  // The deck and its deep beams.
  const [w, e] = [x + 0.5, z + 0.5];
  block(out, 'wall', -w, 21.3, w, e, 5.25, DECK, WHITE, { bottom: true });
  for (const s of [-1, 1]) block(out, 'wall', s < 0 ? -w : w - 0.85, 21.3, s < 0 ? -w + 0.85 : w, e, 4.75, 5.3, WHITE, { bottom: true, top: false });
  block(out, 'wall', -w + 0.85, e - 0.85, w - 0.85, e, 4.75, 5.3, WHITE, { bottom: true, top: false });
  if (detail > 0) sweep(out, 'white', [[-w, 21.4], [-w, e], [w, e], [w, 21.4]], detail > 1 ? [[0, 5.45], [0.08, 5.48], [0.08, 5.58], [0.25, 5.7], [0.28, 5.88], [-0.1, 5.9]] : [[0, 5.5], [0.25, 5.7], [0.25, 5.88], [-0.1, 5.9]], TRIM, { closed: false });
  const F = facade([0, e], [1, 0]),
    d = 0.3;
  const arch = pick(detail, [[1.7, 5.85], [0.7, 6.6], [0, 6.75]], [[1.7, 5.85], [1.1, 6.2], [0.6, 6.65], [0, 6.75]], [[1.75, 5.85], [1.35, 5.95], [1.2, 6.25], [0.9, 6.5], [0.5, 6.7], [0, 6.78]], [[1.75, 5.85], [1.4, 5.92], [1.25, 6.12], [1.15, 6.3], [0.9, 6.5], [0.6, 6.66], [0.3, 6.75], [0, 6.78]]);
  const line = [...arch.map(([u, v]) => [-u, v]), ...arch.slice(0, -1).reverse()];
  line.slice(1).forEach((q, i) => {
    const p = line[i];
    face(out, 'wall', [F.P(p[0], 5.4, 0.02), F.P(q[0], 5.4, 0.02), F.P(q[0], q[1], 0.02), F.P(p[0], p[1], 0.02)], [0, 0, 1], WHITE);
    face(out, 'wall', [F.P(p[0], 5.8, -d), F.P(q[0], 5.8, -d), F.P(q[0], q[1], -d), F.P(p[0], p[1], -d)], [0, 0, -1], WHITE);
    quad4(out, 'white', F.P(p[0], p[1], 0.28), F.P(q[0], q[1], 0.28), F.P(q[0], q[1], -d), F.P(p[0], p[1], -d), TRIM);
    if (detail > 1) {
      face(out, 'white', [F.P(p[0], p[1] - 0.18, 0.28), F.P(q[0], q[1] - 0.18, 0.28), F.P(q[0], q[1], 0.28), F.P(p[0], p[1], 0.28)], [0, 0, 1], TRIM);
      quad4(out, 'white', F.P(p[0], p[1] - 0.18, 0.02), F.P(q[0], q[1] - 0.18, 0.02), F.P(q[0], q[1] - 0.18, 0.28), F.P(p[0], p[1] - 0.18, 0.28), AGED);
    }
  });
  if (detail < 1) return;
  // The coat of arms: drapes and palms, the shield in its fields, the eagle and an arc of stars.
  const A = (u, v, k) => F.P(u, 5.72 + v, 0.3 + k);
  const patch = (pts, k, slot, color) => face(out, slot, pts.map(([u, v]) => A(u, v, k)), [0, 0, 1], color);
  if (detail > 1) for (const s of [-1, 1]) {
    patch([[0, -0.5], [s * 0.85, -0.42], [s * 0.95, -0.25], [s * 0.4, -0.2]], 0, 'white', GREEN);
    patch([[0, -0.5], [s * 0.45, -0.35], [s * 0.5, 0.25], [s * 0.3, 0.1]], 0.02, 'white', RED);
    patch([[s * 0.5, 0.25], [s * 0.45, -0.35], [s * 0.58, -0.25], [s * 0.62, 0.15]], 0.02, 'white', BLUE);
  }
  patch([[-0.32, -0.2], [0, -0.42], [0.32, -0.2], [0.32, 0.4], [-0.32, 0.4]], 0.05, 'white', GOLD);
  if (detail > 1) {
    patch([[-0.27, 0.17], [0, 0.17], [0, 0.36], [-0.27, 0.36]], 0.07, 'white', TRIM);
    patch([[0, 0.17], [0.27, 0.17], [0.27, 0.36], [0, 0.36]], 0.07, 'white', RED);
    patch([[-0.27, -0.02], [0.27, -0.02], [0.27, 0.15], [-0.27, 0.15]], 0.07, 'white', BLUE);
    patch([[-0.27, -0.17], [0, -0.36], [0, -0.04], [-0.27, -0.04]], 0.07, 'white', BLUE);
    patch([[0, -0.36], [0.27, -0.17], [0.27, -0.04], [0, -0.04]], 0.07, 'white', TRIM);
    patch([[-0.42, 0.58], [0, 0.42], [0.42, 0.58], [0.1, 0.62], [0, 0.7], [-0.1, 0.62]], 0.06, 'dark', IRON);
    if (detail > 2) for (const i of range(9)) {
      const a = Math.PI * (0.15 + (0.7 * i) / 8);
      patch([[-0.04, 0], [0, -0.04], [0.04, 0], [0, 0.04]].map(([u, v]) => [u + 0.6 * Math.cos(a), 0.3 + v + 0.52 * Math.sin(a)]), 0.05, 'white', GOLD);
    }
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    block(out, 'wall', s * x - 0.32, z - 0.05, s * x + 0.32, z + 0.55, 5.85, 6.95, WHITE);
    block(out, 'white', s * x - 0.4, z - 0.13, s * x + 0.4, z + 0.63, 6.95, 7.08, TRIM, { bottom: true });
    railing(out, detail, [[s * (w - 0.1), 23.1], [s * (w - 0.1), z]], DECK + 0.05, 1.05);
    const q = detail > 2 ? 8 : 5;
    turned(out, 'dark', s * x, z + 0.25, [[0.16, 7.08], [0.16, 7.3], [0.07, 7.45], [0.06, 8.7], [0.13, 8.8], [0.13, 8.9]], q, IRON);
    turned(out, 'white', s * x, z + 0.25, [[0.1, 8.88], [0.26, 9.05], [0.29, 9.2], [0.2, 9.42], [0.06, 9.48]], q, GLOBE);
    turned(out, 'dark', s * x, z + 0.25, [[0.1, 9.46], [0.1, 9.55], [0, 9.7]], q, IRON);
  }
  railing(out, detail, [[-x + 0.32, z + 0.3], [x - 0.32, z + 0.3]], DECK + 0.05, 1.15);
  // The lantern under the deck.
  block(out, 'dark', -0.015, 23.6, 0.015, 23.63, 4.4, 5.25, IRON, { top: false });
  turned(out, 'dark', 0, 23.6, [[0, 3.7], [0.3, 4], [0.36, 4.2], [0.05, 4.45]], 6, IRON);
}

/** The iron balcony round the first floor, rounded at the corners. */
function balcony(out, detail) {
  const p = 1.35,
    r = 2.6,
    n = pick(detail, 1, 2, 4, 8);
  const arc = (s) => range(n + 1).map((i) => {
    const a = (i / n) * (Math.PI / 2);
    return [s * (W + p - r + r * Math.cos(a)), FRONT + p - r + r * Math.sin(a)];
  });
  const outer = [[W + p, BACK + 0.4], ...arc(1), ...arc(-1).reverse(), [-W - p, BACK + 0.4]];
  const inner = outer.map(([x, z]) => [Math.max(-W + 0.2, Math.min(W - 0.2, x)), Math.min(z, FRONT - 0.5)]);
  outer.slice(1).forEach((q, i) => {
    const o = outer[i],
      [a, b] = [inner[i], inner[i + 1]];
    const flatRing = (y, dir, color) => face(out, 'wall', Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01 ? [[o[0], y, o[1]], [q[0], y, q[1]], [a[0], y, a[1]]] : [[o[0], y, o[1]], [q[0], y, q[1]], [b[0], y, b[1]], [a[0], y, a[1]]], [0, dir, 0], color);
    flatRing(DECK, 1, FLOOR);
    flatRing(5.45, -1, WHITE);
  });
  const path = outer.slice().reverse();
  sweep(out, 'white', path, detail > 1 ? [[0, 5.45], [0.05, 5.5], [0.05, 5.6], [0.14, 5.68], [0.14, 5.8], [0, 5.82]] : [[0, 5.45], [0.08, 5.81]], TRIM, { closed: false });
  if (detail < 1) return;
  if (detail > 1) {
    const L = facade([0, FRONT], [1, 0]);
    for (const s of [-1, 1]) {
      for (const u of [4.1, 6.3, 8.4, 10.3, 12.2]) bracket(out, u < T0 ? facade([0, 21.35], [1, 0]) : L, s * u, 0.34, 4.85, 5.46, 1.15);
      const S = facade([s * W, 0], [0, -s]);
      for (const k of range(18)) bracket(out, S, -s * (20.4 - k * 2.4), 0.34, 4.85, 5.46, 1.15);
    }
  }
  // The railing stops at the portico.
  const inset = outer.map(([x, z]) => [x > W ? x - 0.1 : x < -W ? x + 0.1 : x, z > FRONT ? z - 0.1 : z]);
  const half = Math.floor(inset.length / 2);
  railing(out, detail, [[-2.9, FRONT + p - 0.1], ...inset.slice(half).filter(([x]) => x < -2.9)], DECK, 1.05);
  railing(out, detail, [...inset.slice(0, half).filter(([x]) => x > 2.9), [2.9, FRONT + p - 0.1]].map((q) => q), DECK, 1.05);
}

/** The middle of the front above the arches: doors, the stone balcony, the loggia. */
function middle(out, detail) {
  block(out, 'wall', -T0, 17.7, T0, 21.35, 5.4, UP, WHITE, { bottom: true, topColor: FLOOR });
  block(out, 'wall', -T0, 17.7, T0, 19.8, UP - 0.1, 14.7, WHITE, { top: false });
  const F = facade([0, 21.35], [1, 0]);
  for (const u of [-4.3, 0, 4.3]) french(out, detail, F, u, 1.7, DECK, 9.4, { frieze: 0.55 });
  if (detail > 1) for (const u of [-6.6, -2.15, 2.15, 6.6]) stud(out, 'white', F, u - 0.28, u + 0.28, DECK, 9.95, 0, 0.1, TRIM);
  const G = facade([0, 19.8], [1, 0]);
  if (detail > 0) {
    flat(out, 'dark', G, -6.6, 6.6, 12.2, 13.75, 0.04, PANE);
    if (detail > 1) for (const k of range(detail > 2 ? 23 : 12)) {
      const u = -6.6 + (k * 13.2) / (detail > 2 ? 22 : 11);
      flat(out, 'white', G, u - 0.05, u + 0.05, 12.2, 13.75, 0.06, TRIM);
    }
    if (detail > 1) flat(out, 'white', G, -6.6, 6.6, 13.15, 13.23, 0.07, TRIM);
  }
  // The stone balcony.
  const [z0, z1, w] = [21.3, 22.95, 7];
  block(out, 'wall', -w, z0, w, z1, 10.75, UP, WHITE, { bottom: true });
  const R = facade([0, z1], [1, 0]);
  const ped = [-6.8, -5.55, -4.3, -3.05, -1.25, 1.25, 3.05, 4.3, 5.55, 6.8];
  if (detail > 1) {
    sweep(out, 'white', [[-w, z0], [-w, z1], [w, z1], [w, z0]], [[0, 10.72], [0.1, 10.78], [0.1, 10.86], [0.2, 10.94], [0.2, 11.04], [-0.3, 11.05]], TRIM, { closed: false });
    for (const u of ped) {
      bracket(out, F, u, 0.3, 10, 10.76, 1.4);
      block(out, 'wall', u - 0.2, z1 - 0.32, u + 0.2, z1 + 0.04, UP, 12, WHITE);
      block(out, 'white', u - 0.26, z1 - 0.38, u + 0.26, z1 + 0.1, 12, 12.1, TRIM, { bottom: true });
    }
    const rail = (P, a, b) => {
      stud(out, 'white', P, a, b, 11.85, 12, -0.24, 0, TRIM, { bottom: true });
      stud(out, 'white', P, a, b, UP, 11.15, -0.24, 0, TRIM);
      quad4(out, 'white', P.P(b, 11.85, -0.24), P.P(a, 11.85, -0.24), P.P(a, 12, -0.24), P.P(b, 12, -0.24), TRIM);
      const n = Math.max(2, Math.round((b - a) / (detail > 2 ? 0.24 : 0.4)));
      for (const k of range(n)) {
        const q = P.P(a + ((b - a) * (k + 0.5)) / n, 0, -0.12);
        turned(out, 'white', q[0], q[2], detail > 2 ? [[0.06, 11.15], [0.09, 11.3], [0.08, 11.42], [0.04, 11.6], [0.07, 11.72], [0.07, 11.85]] : [[0.07, 11.15], [0.05, 11.85]], detail > 2 ? 6 : 4, TRIM);
      }
    };
    ped.slice(1).forEach((u, i) => rail(R, ped[i] + 0.2, u - 0.2));
    for (const s of [-1, 1]) rail(facade([s * (w - 0.02), z1 - 0.3], [0, -s]), s > 0 ? 0 : -1.2, s > 0 ? 1.2 : 0);
  } else {
    block(out, 'wall', -w, z1 - 0.25, w, z1, UP, 12, WHITE);
    if (detail > 0) for (const s of [-1, 1]) block(out, 'wall', s < 0 ? -w : w - 0.25, z0, s < 0 ? -w + 0.25 : w, z1 - 0.25, UP, 12, WHITE);
  }
  if (detail > 1) for (const u of [-6.6, -2.2, 2.2, 6.6]) {
    const [x, z] = [u, 20.05];
    turned(out, 'dark', x, z, [[0.03, 13.7], [0.16, 13.85], [0.16, 14.15], [0, 14.3]], 5, IRON);
  }
}

/** The long house behind the front: side walls, eaves on brackets, the tiled roofs and the raised vent over the courtyard. */
function house(out, detail) {
  const [X, E, k] = [W - 0.15, W + 0.75, 0.235];
  block(out, 'wall', -X, BACK, X, 17.8, -1.5, EAVE - 0.1, WHITE, { top: false });
  const zf = 23.5,
    yf = 14.1,
    top = EAVE + k * E,
    rf = zf - (top - yf) / k, // the front end of the ridge
    rb = BACK - 0.5 + E,
    hip = (x) => rf + Math.abs(x), // where the front plane meets the side planes
    H = (x) => EAVE + k * (E - Math.abs(x)),
    V = (z) => yf + k * (zf - z);
  const zt = hip(T0);
  // The front plane between the towers, two side planes, the back.
  for (const s of [-1, 1]) {
    face(out, 'roof', [[0, V(zf), zf], [s * T0, V(zf), zf], [s * T0, V(zt), zt], [0, top, rf]], [0, 1, 0.3], ROOFS);
    face(out, 'roof', [[s * E, EAVE, T1], [s * E, EAVE, BACK - 0.5], [0, top, rb], [0, top, T1 < rf ? T1 : rf]], [s * 0.3, 1, 0], ROOFS);
    if (rf < T1) {
      face(out, 'roof', [[s * E, EAVE, T1], [0, top, rf], [s * (T1 - rf), H(T1 - rf), T1]], [s * 0.3, 1, 0], ROOFS);
      if (T1 - rf < T0) face(out, 'roof', [[s * (T1 - rf), H(T1 - rf), T1], [s * T0, H(T0), zt], [s * T0, H(T0), T1]], [s * 0.3, 1, 0], ROOFS);
    }
    // Eaves at the sides.
    face(out, 'white', [[s * X, EAVE - 0.18, T1], [s * E, EAVE - 0.18, T1], [s * E, EAVE - 0.18, BACK - 0.5], [s * X, EAVE - 0.18, BACK - 0.5]], [0, -1, 0], AGED);
    face(out, 'white', [[s * E, EAVE - 0.18, T1], [s * E, EAVE - 0.18, BACK - 0.5], [s * E, EAVE, BACK - 0.5], [s * E, EAVE, T1]], [s, 0, 0], TRIM);
  }
  face(out, 'roof', [[-E, EAVE, BACK - 0.5], [E, EAVE, BACK - 0.5], [0, top, rb]], [0, 1, -0.3], ROOFS);
  face(out, 'white', [[-E, EAVE - 0.18, BACK - 0.5], [E, EAVE - 0.18, BACK - 0.5], [E, EAVE, BACK - 0.5], [-E, EAVE, BACK - 0.5]], [0, 0, -1], TRIM);
  face(out, 'white', [[-E, EAVE - 0.18, BACK - 0.5], [E, EAVE - 0.18, BACK - 0.5], [E, EAVE - 0.18, BACK], [-E, EAVE - 0.18, BACK]], [0, -1, 0], AGED);
  // The wide front eave: fascia and plank ceiling.
  face(out, 'white', [[-T0, yf - 0.28, zf], [T0, yf - 0.28, zf], [T0, yf, zf], [-T0, yf, zf]], [0, 0, 1], TRIM);
  face(out, 'white', [[-T0, yf - 0.28, zf], [T0, yf - 0.28, zf], [T0, 14.55, 19.75], [-T0, 14.55, 19.75]], [0, -1, 0], PLANK);
  if (detail > 1) {
    const course = (P, n) => range(n).forEach((i) => P((i + 0.5) / n));
    // Rows of tiles as slim raised ribs down the slopes.
    const rib = (a, b, w, dir) => {
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]),
        [ux, uz] = [(b[2] - a[2]) / l, -(b[0] - a[0]) / l];
      const [p, q] = [[a[0], a[1] + 0.07, a[2]], [b[0], b[1] + 0.07, b[2]]];
      for (const h of [-1, 1]) face(out, 'roof', [[a[0] + h * ux * w, a[1], a[2] + h * uz * w], [b[0] + h * ux * w, b[1], b[2] + h * uz * w], q, p], [h * ux + dir[0], 1, h * uz + dir[2]], RIDGE);
    };
    if (detail > 2) {
      course((t) => {
        const x = -T0 + 2 * T0 * t,
          z = hip(x);
        rib([x, V(zf), zf], [x, V(z), z], 0.1, [0, 0, 0]);
      }, 36);
      course((t) => {
        const x = E * (2 * t - 1) * 0.98;
        rib([x, EAVE, BACK - 0.5], [x, H(x), rb - Math.abs(x)], 0.1, [0, 0, 0]);
      }, 60);
      for (const s of [-1, 1]) course((t) => {
        const z = BACK - 0.4 + (T1 - BACK + 0.3) * t,
          x = z > rf ? z - rf : z < rb ? rb - z : 0;
        if (x < E - 1) rib([s * E, EAVE, z], [s * x, H(x), z], 0.1, [0, 0, 0]);
      }, 84);
    }
    for (const s of [-1, 1]) {
      const S = facade([s * X, 0], [0, -s]);
      for (const i of range(detail > 2 ? 18 : 9)) {
        const z = 14.6 - (i * 35.4) / (detail > 2 ? 17 : 8);
        bracket(out, S, -s * z, 0.24, 13, 13.53, 0.75);
      }
    }
  }
  if (detail > 0) {
    // The vent.
    block(out, 'roof', -3.6, -6.5, 3.6, 4.5, 15.5, 17.7, VENT, { top: false });
    tiled(out, detail, -3.6, -6.5, 3.6, 4.5, 17.7, 1.1, [1, 1], 0.7);
    for (const s of [-1, 1]) {
      const S = facade([s * X, 0], [0, -s]);
      range(7).forEach((i) => {
        const u = -s * (12.2 - i * 5);
        french(out, detail, S, u, 1.6, DECK, 9.2);
        if (detail > 1) {
          // A broken pediment over the door.
          face(out, 'white', [S.P(u - 1.3, 9.85, 0.3), S.P(u + 1.3, 9.85, 0.3), S.P(u + 0.5, 10.35, 0.3), S.P(u, 10.55, 0.3), S.P(u - 0.5, 10.35, 0.3)], [s, 0, 0], TRIM);
          stud(out, 'white', S, u - 1.35, u + 1.35, 9.75, 9.87, 0, 0.32, TRIM, { bottom: true });
          for (const h of [-1, 1]) face(out, 'white', [S.P(u + h * 1.3, 9.87, 0.3), S.P(u + h * 0.5, 10.35, 0.3), S.P(u + h * 0.5, 10.35, 0), S.P(u + h * 1.3, 9.87, 0)], [0, 1, 0], AGED);
          for (const h of [-1, 1]) face(out, 'white', [S.P(u + h * 0.5, 10.35, 0.3), S.P(u, 10.55, 0.3), S.P(u, 10.55, 0), S.P(u + h * 0.5, 10.35, 0)], [0, 1, 0], AGED);
        }
        if (i % 2 === 0) {
          const m = pick(detail, 0, 6, 12, 20);
          fan(out, 'dark', range(m).map((j) => S.P(u + 0.75 * Math.cos((j / m) * 2 * Math.PI), 12 + 0.75 * Math.sin((j / m) * 2 * Math.PI), 0.06)), PANE);
          if (detail > 1) for (const j of range(m)) {
            const Q = (r, t, d) => S.P(u + r * Math.cos(t), 12 + r * Math.sin(t), d),
              [a, b] = [(j / m) * 2 * Math.PI, ((j + 1) / m) * 2 * Math.PI];
            quad4(out, 'white', Q(0.75, a, 0.1), Q(1.02, a, 0.1), Q(1.02, b, 0.1), Q(0.75, b, 0.1), AGED);
          }
          arched(out, 'dark', S, u, 1.9, 0.6, 2.9, pick(detail, 0, 4, 8, 12), 0.05, SHADE);
          if (detail > 1) halo(out, 'white', S, u, 0.95, 1.2, 2.9, pick(detail, 0, 0, 8, 12), 0.08, TRIM);
          if (detail > 2) for (const g of range(7)) flat(out, 'dark', S, u - 0.8 + g * 0.267 - 0.02, u - 0.8 + g * 0.267 + 0.02, 0.6, 3.4, 0.08, IRON);
        } else barred(out, detail, S, u, 1.35, 1.75, 3.7);
      });
      if (detail > 1) stud(out, 'white', S, -s * (s > 0 ? T1 : BACK), -s * (s > 0 ? BACK : T1), 12.75, 12.9, 0, 0.1, TRIM, { bottom: true });
    }
  }
}

function build(out, detail) {
  house(out, detail);
  middle(out, detail);
  porch(out, detail);
  balcony(out, detail);
  portico(out, detail);
  for (const s of [-1, 1]) tower(out, detail, s);
}
const skyline = (out) => build(out, 0);

const OVER = ['wall', 'white', 'roof', 'dark'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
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

