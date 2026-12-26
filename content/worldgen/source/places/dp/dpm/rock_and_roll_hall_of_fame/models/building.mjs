/**
 * The Rock and Roll Hall of Fame on Cleveland's North Coast Harbor (I. M. Pei, 1995): a white tower standing in the water, two
 * nested glass tents leaning on it from the plaza, a round hall on a single column on one side, and the skewed box of the theater
 * flying out over the harbor on the other, all in white metal panels.
 *
 * Frame (footprint.json): the origin is the tower's axis, +X looks to the plaza and the city, -X out over the harbor, +Z to the
 * round hall. Y = 0 is about the lake's real level; the plaza stands at Y = 7.1. Plan and every height from the 2019 airborne laser
 * survey, the shape of the overhangs and the joints from photographs. One recipe draws four levels.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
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
/** The part of a convex polygon in space on the kept side of upright planes [nx, nz, c]: nx x + nz z <= c. */
function clip(points, planes) {
  let p = points;
  for (const [nx, nz, c] of planes) {
    const f = ([x, , z]) => nx * x + nz * z - c,
      q = [];
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length],
        u = f(a),
        v = f(b);
      if (u <= 0) q.push(a);
      if (u < -1e-6 !== v < -1e-6 && Math.abs(u - v) > 1e-6 && Math.abs(u) > 1e-6 && Math.abs(v) > 1e-6) q.push(a.map((w, k) => w + ((b[k] - w) * u) / (u - v)));
    });
    p = q;
    if (p.length < 3) return [];
  }
  return p.filter((a, i) => {
    const b = p[(i + 1) % p.length];
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.02;
  });
}
/** A skin between two lines in space with the same stations, looking the way `dir` (or its function of the station) points. */
function skin(out, slot, A, B, dir, color, { planes = null, closed = false } = {}) {
  const n = closed ? A.length : A.length - 1;
  for (const i of range(n)) {
    const j = (i + 1) % A.length,
      d = typeof dir === 'function' ? dir(i) : dir;
    let p = [A[i], A[j], B[j], B[i]].filter((a, k, all) => {
      const b = all[(k + 1) % 4];
      return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.02;
    });
    if (planes) p = clip(p, planes);
    if (p.length < 3) continue;
    const tint = typeof color === 'function' ? color(i) : color;
    if (p.length === 4) {
      // Two triangles, since the four corners are seldom in one plane.
      face(out, slot, [p[0], p[1], p[2]], d, tint);
      face(out, slot, [p[0], p[2], p[3]], d, tint);
    } else face(out, slot, p, d, tint);
  }
}
/** Joint or glazing lines on a flat convex polygon (3D points): families of parallel strips at the given angles (radians from the
 * polygon's own level direction), `step` apart, lifted off the surface. */
function lattice(out, slot, pts, dir, { step = 3, angles = [0, Math.PI / 2], width = 0.14, color, lift = 0.05, phase = 0.5 }) {
  const sub = (a, b) => a.map((v, k) => v - b[k]),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unit = (a) => a.map((v) => v / Math.hypot(...a));
  let n = [0, 0, 0];
  for (let i = 1; i + 1 < pts.length; i++) n = n.map((v, k) => v + cross(sub(pts[i], pts[0]), sub(pts[i + 1], pts[0]))[k]);
  n = unit(n);
  if (dot(n, dir) < 0) n = n.map((v) => -v);
  const u = Math.hypot(n[0], n[2]) > 0.01 ? unit([n[2], 0, -n[0]]) : [1, 0, 0],
    v = cross(n, u),
    o = pts[0].map((c, k) => c + n[k] * lift);
  const P = pts.map((p) => [dot(sub(p, pts[0]), u), dot(sub(p, pts[0]), v)]);
  for (const a of angles) {
    const d = [Math.cos(a), Math.sin(a)],
      e = [-d[1], d[0]];
    const S = P.map((p) => p[0] * e[0] + p[1] * e[1]);
    const lo = Math.min(...S),
      hi = Math.max(...S),
      count = Math.max(1, Math.round((hi - lo) / step));
    for (let i = 0; i < count; i++) {
      const s = lo + ((hi - lo) * (i + phase)) / count;
      if (s < lo + width || s > hi - width) continue;
      const T = [];
      for (let j = 0; j < P.length; j++) {
        const [p, q] = [P[j], P[(j + 1) % P.length]],
          [m, w] = [S[j] - s, S[(j + 1) % P.length] - s];
        if (m > 0 !== w > 0) T.push(((p[0] * d[0] + p[1] * d[1]) * w - (q[0] * d[0] + q[1] * d[1]) * m) / (w - m));
      }
      if (T.length < 2) continue;
      T.sort((x, y) => x - y);
      const [t0, t1] = [T[0], T.at(-1)];
      if (t1 - t0 < width * 2) continue;
      const at = (t, r) => o.map((c, k) => c + u[k] * (d[0] * t + e[0] * (s + r)) + v[k] * (d[1] * t + e[1] * (s + r)));
      face(out, slot, [at(t0, -width / 2), at(t1, -width / 2), at(t1, width / 2), at(t0, width / 2)], n, color);
    }
  }
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.5 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const PANEL = rgb('dfe2e4'),
  JOINT = rgb('a9b0b5'),
  SOFFIT = rgb('b4babd'),
  ROOF = rgb('c3c5c4');
const PANE = rgb('4d6170'),
  PANE2 = rgb('425665'),
  FRAME = rgb('303941'),
  FRAME2 = rgb('6f8290'),
  DARK = rgb('262d33');
const CONCRETE = rgb('b9b1a3'),
  FLOOR = rgb('a49d92');

const DECK = 7.1,
  DEEP = -5;
const D45 = [Math.PI / 4, -Math.PI / 4];

/** A white wall with its joints. */
function panel(out, pts, dir, detail, { angles, color = PANEL, step = 3 } = {}) {
  face(out, 'metal', pts, dir, color);
  if (detail > 1) lattice(out, 'metal', pts, dir, { step: detail > 2 ? step : step * 2, angles, width: detail > 2 ? 0.14 : 0.2, color: JOINT, lift: 0.05 });
}

/** A glazed face with rafters, bars and a dark frame. */
function glaze(out, pts, dir, detail, { step = 2.9 } = {}) {
  face(out, 'glass', pts, dir, PANE);
  if (detail < 2) return;
  lattice(out, 'metal', pts, dir, { step: detail > 2 ? step : step * 2, width: detail > 2 ? 0.2 : 0.28, color: FRAME, lift: 0.08 });
  if (detail > 2) {
    lattice(out, 'metal', pts, dir, { step: step * 3, width: 0.34, color: FRAME, lift: 0.1, phase: 1 });
    lattice(out, 'metal', pts, dir, { step: step * 2.4, angles: D45, width: 0.2, color: FRAME2, lift: 0.06 });
  }
}

function tower(out, detail) {
  const [x0, x1, z0, z1, T, IN] = [-10.4, 9.6, -10.2, 9.8, 50.5, 43.1];
  const c = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
  c.forEach((p, i) => {
    const q = c[(i + 1) % 4],
      dir = [[-1, 0, 0], [0, 0, 1], [1, 0, 0], [0, 0, -1]][i];
    panel(out, [[p[0], DEEP, p[1]], [q[0], DEEP, q[1]], [q[0], T, q[1]], [p[0], T, p[1]]], dir, detail);
  });
  const R = rect(x0, z0, x1, z1),
    H = rect(-6.5, -6, 5.6, 5.2);
  cap(out, 'metal', R, T, PANEL, { holes: detail ? [H] : [] });
  if (detail) {
    skin(out, 'metal', [...H, H[0]].map(([x, z]) => [x, T, z]), [...H, H[0]].map(([x, z]) => [x, IN, z]), (i) => [[0, 0, -1], [-1, 0, 0], [0, 0, 1], [1, 0, 0]].map((d) => d)[i] && [-(H[i][0] + H[(i + 1) % 4][0] + 0.9), 0, -(H[i][1] + H[(i + 1) % 4][1] + 0.8)], SOFFIT);
    cap(out, 'metal', H, IN, ROOF);
  }
  if (detail < 1) return;
  const W = facade([x0, 0], [0, 1]),
    N = facade([0, z0], [-1, 0]),
    S = facade([0, z1], [1, 0]);
  const e = detail > 1 ? 0.12 : 0.18;
  // Louvred openings near the top, the stair's tall window and the slot beside the theater.
  flat(out, 'glass', N, -8.2, -3.6, 43.8, 47.9, e, DARK);
  flat(out, 'glass', S, -8.8, -4.2, 43.8, 47.9, e, DARK);
  flat(out, 'glass', W, 5.9, 8.7, 23.6, 33.2, e, PANE2);
  flat(out, 'glass', W, -4.6, -2.8, 11.4, 29.2, e, DARK);
  if (detail > 2) {
    for (const y of [26, 28.4, 30.8]) flat(out, 'metal', W, 5.9, 8.7, y - 0.08, y + 0.08, 0.17, FRAME);
    flat(out, 'metal', W, 7.2, 7.4, 23.6, 33.2, 0.17, FRAME);
    for (const F of [N, S]) for (const i of range(5)) flat(out, 'metal', F, F === N ? -8.2 : -8.8, F === N ? -3.6 : -4.2, 44.3 + i * 0.75, 44.55 + i * 0.75, 0.17, FRAME);
  }
}

/** The theater: a leaning skewed box whose roof climbs outward. */
function theater(out, detail) {
  const top = (x, z) => 25.9 + 0.069 * x - 0.314 * z,
    LOW = 17.6;
  // Corners seen from above: north-west, north tip, and the two that sink into the tower.
  const T = [[-18.4, -23.4], [-1.6, -37], [9.6, -10.9], [-10.4, -4.6]].map(([x, z]) => [x, top(x, z), z]);
  const B = [[-20.6, -23], [-4, -36.6], [7.6, -10.5], [-10.4, -4.6]].map(([x, z]) => [x, LOW, z]);
  const O = { angles: D45, step: 2.6 };
  panel(out, [B[0], B[1], T[1], T[0]], [-0.6, 0, -0.8], detail, O);
  panel(out, [B[1], B[2], T[2], T[1]], [0.9, 0, -0.4], detail, O);
  panel(out, [B[3], B[0], T[0], T[3]], [-0.9, 0, 0.4], detail, O);
  face(out, 'metal', T, UP, ROOF);
  face(out, 'metal', B, DOWN, SOFFIT);
  if (detail > 1) for (const [a, b] of [[T[0], T[1]], [T[1], T[2]], [T[3], T[0]]]) beam(out, 'metal', [a[0], a[1] + 0.1, a[2]], [b[0], b[1] + 0.1, b[2]], 0.5, 0.4, PANEL);
  // The wall under it, from the slot to the tower's corner.
  if (detail) panel(out, [[-10.7, 11.5, -4.6], [-10.7, LOW + 0.2, -4.6], [-10.7, LOW + 0.2, -10.2], [-10.7, 11.5, -10.2]], [-1, 0, 0], detail > 2 ? 3 : 1, O);
}

/** The white terrace that crosses the tower's north face and runs along the glass. */
function terrace(out, detail) {
  const P = [[-10.4, -9.8], [-10.4, -11.4], [20.2, -27.6], [24.6, -24.2], [9.8, -9.8]];
  const [y, Y] = [10.2, 16.1];
  if (detail < 1) return extrude(out, 'metal', P, y, Y, PANEL, { bottom: true });
  const lip = 1.1;
  for (const [i, dir] of [[1, [-0.45, 0, -0.9]], [2, [0.6, 0, -0.75]]]) {
    const [p, q] = [P[i], P[i + 1]];
    panel(out, [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], Y + lip, q[1]], [p[0], Y + lip, p[1]]], dir, detail);
    face(out, 'metal', [[p[0], Y, p[1] + 0.4], [q[0], Y, q[1] + 0.4], [q[0], Y + lip, q[1] + 0.4], [p[0], Y + lip, p[1] + 0.4]], dir.map((v) => -v), PANEL);
    face(out, 'metal', [[p[0], Y + lip, p[1]], [q[0], Y + lip, q[1]], [q[0], Y + lip, q[1] + 0.4], [p[0], Y + lip, p[1] + 0.4]], UP, PANEL);
  }
  face(out, 'metal', [[-10.4, y, -9.8], [-10.4, y, -11.4], [-10.4, Y + lip, -11.4], [-10.4, Y + lip, -9.8]], [-1, 0, 0], PANEL);
  cap(out, 'metal', P, Y, ROOF);
  cap(out, 'metal', P, y, SOFFIT, { down: true });
  // The strip window between the terrace and the wall below.
  if (detail > 1) flat(out, 'glass', facade([0, -10.2], [-1, 0]), -9.4, 9.6, 8.6, 9.8, 0.1, DARK);
}

/** The two glass tents. */
function tents(out, detail) {
  // Slopes: front Y = 50.6 - 1.015x, behind Y = 46.7 - 0.99x.
  const f = (x) => 50.6 - 1.015 * x,
    g = (x) => 46.7 - 0.99 * x;
  const A = [9.7, f(9.7), 9.4],
    A2 = [9.7, f(9.7), 7.6],
    X = (50.6 - DECK) / 1.015; // where the front slope meets the plaza
  const L = [X, DECK, 9.4 + (X - 9.7) * 1.005],
    R = [X, DECK, 7.6 - (X - 9.7) * 0.955];
  const X2 = (46.7 - DECK) / 0.99;
  const B = [9.7, g(9.7), 7.6],
    C = [9.7, g(9.7), -10.6];
  const M = [X2, DECK, 7.6 - (X2 - 9.7) * 0.955],
    N = [X2, DECK, -10.6 - (X2 - 9.7) * 0.955];
  glaze(out, [A, A2, R, L], [1, 1, 0], detail);
  glaze(out, [B, C, N, M], [1, 1, 0], detail);
  // The step between them.
  face(out, 'glass', [A2, B, M, R], [0.7, 0, -0.7], DARK);
  // Side walls down to the deck.
  glaze(out, [A, L, [9.7, DECK, 9.4]], [-0.7, 0, 0.7], detail);
  glaze(out, [C, N, [9.7, DECK, -10.6]], [-0.7, 0, -0.7], detail);
  if (detail > 0) {
    const w = detail > 1 ? 0.75 : 1;
    const E = [[A, L], [A2, R], [C, N], ...(detail > 1 ? [[B, C], [A, A2]] : [])];
    for (const [a, b] of E) beam(out, 'metal', a, b, w, w, FRAME);
  }
  // The entrance: a low glass block with a flat white canopy.
  const e = detail > 0 ? 1 : 0;
  extrude(out, 'glass', [[39.4, -4.4], [45.2, -7.6], [45.2, 26.6], [39.4, 23]].reverse(), DECK - 0.3, 10.8, PANE2, { top: false });
  extrude(out, 'metal', [[39, -4.6], [46, -8.3], [46, 27.3], [39, 23.6]].reverse(), 10.8, 11.7, e ? PANEL : PANEL, { bottom: true });
  if (detail > 1) for (const i of range(detail > 2 ? 12 : 6)) {
    const z = -7 + (33 * (i + 0.5)) / (detail > 2 ? 12 : 6);
    flat(out, 'metal', facade([45.2, 0], [0, -1]), -z - 0.12, -z + 0.12, DECK, 10.8, 0.08, FRAME);
  }
}

/** The round hall on its column, the drum on top and the bridge from the tower. */
function hall(out, detail) {
  const n = pick(detail, 10, 14, 24, 40);
  const [cx, cz, r, y, Y] = [7.6, 38.3, 13.4, 15.2, 21.6];
  const circle = (R, x = cx, z = cz) => range(n).map((i) => [x + R * Math.cos((2 * Math.PI * i) / n), z - R * Math.sin((2 * Math.PI * i) / n)]);
  const O = circle(r),
    I = circle(r - 2.2);
  extrude(out, 'metal', O, y, Y, PANEL, { top: true, bottom: true, topColor: ROOF });
  extrude(out, 'metal', I, 13.9, y + 0.1, SOFFIT, { top: false, bottom: true });
  // The drum, its top cut on a slope.
  const D = circle(9.6, 9, 37.6),
    top = (z) => 25.9 + 0.21 * (z - 28);
  skin(out, 'metal', D.map(([x, z]) => [x, Y - 0.1, z]), D.map(([x, z]) => [x, top(z), z]), (i) => [D[i][0] - 9, 0, D[i][1] - 37.6], PANEL, { closed: true });
  const lip = detail > 1 ? 0.8 : 0;
  if (lip) {
    const E = circle(9.2, 9, 37.6);
    skin(out, 'metal', D.map(([x, z]) => [x, top(z), z]), E.map(([x, z]) => [x, top(z), z]), UP, PANEL, { closed: true });
    skin(out, 'metal', E.map(([x, z]) => [x, top(z), z]), E.map(([x, z]) => [x, top(z) - lip, z]), (i) => [9 - E[i][0], 0, 37.6 - E[i][1]], SOFFIT, { closed: true });
    face(out, 'metal', E.map(([x, z]) => [x, top(z) - lip, z]), UP, ROOF);
  } else face(out, 'metal', D.map(([x, z]) => [x, top(z), z]), UP, ROOF);
  if (detail > 1) {
    // Joints: level lines round both rings, and upright ones between the facets.
    for (const [ring2, a, levels] of [[circle(r + 0.05), Y, [17.3, 19.4]], [circle(9.65, 9, 37.6), 0, [23.6]]]) for (const h of levels) sweep(out, 'metal', ring2, [[0, h - 0.07], [0, h + 0.07]], JOINT);
    for (const i of range(n)) {
      if (i % (detail > 2 ? 2 : 3)) continue;
      const [x, z] = O[i],
        q = [x - cx, z - cz].map((v) => v / r);
      const t = [-q[1] * 0.08, q[0] * 0.08],
        p = (a, h, R, o) => [o[0] + q[0] * R + a * t[0], h, o[1] + q[1] * R + a * t[1]];
      face(out, 'metal', [p(-1, y, r + 0.06, [cx, cz]), p(1, y, r + 0.06, [cx, cz]), p(1, Y, r + 0.06, [cx, cz]), p(-1, Y, r + 0.06, [cx, cz])], [q[0], 0, q[1]], JOINT);
      const zz = 37.6 + q[1] * 9.6;
      face(out, 'metal', [p(-1, Y, 9.66, [9, 37.6]), p(1, Y, 9.66, [9, 37.6]), p(1, top(zz) - 0.05, 9.66, [9, 37.6]), p(-1, top(zz) - 0.05, 9.66, [9, 37.6])], [q[0], 0, q[1]], JOINT);
    }
  }
  lathe(out, 'stone', [cx, cz], [[DEEP, 1.4, 1.4], [14.1, 1.4, 1.4]], pick(detail, 6, 8, 12, 18), CONCRETE, { capTop: false });
  // The bridge, sloping a little from the tower, and the low roof beside the glass.
  const W = [[-4.4, 9.5], [-1.4, 17], [-0.8, 24], [-3.6, 31.5]],
    E = [[3.2, 9.5], [7.4, 16.5], [13.5, 17.5], [20.6, 30.5]];
  const yT = [23.9, 22.9, 22, 21.65],
    yB = [17.8, 16.9, 15.8, 15.2];
  const P = (L, H) => L.map(([x, z], i) => [x, H[i], z]);
  const o = (s) => (i) => [s, 0, i > 1 ? 0.4 * s : 0.1];
  for (const i of range(3)) {
    panel(out, [P(W, yB)[i], P(W, yB)[i + 1], P(W, yT)[i + 1], P(W, yT)[i]], [-1, 0, 0.1], detail, { step: 2.4 });
    panel(out, [P(E, yB)[i], P(E, yB)[i + 1], P(E, yT)[i + 1], P(E, yT)[i]], [1, 0, -0.6], detail, { step: 2.4 });
  }
  skin(out, 'metal', P(W, yT), P(E, yT), UP, ROOF);
  skin(out, 'metal', P(W, yB), P(E, yB), DOWN, SOFFIT);
  void o;
}

/** The concrete deck under the glass, open below toward the harbor. */
function deck(out, detail) {
  const P = [[9, 9], [43.2, 43.6], [44.4, 43.6], [44.4, -43.6], [41, -43.6], [9, -12.6]];
  cap(out, 'stone', P, DECK, FLOOR);
  const band = 5.2;
  const ring2 = P.slice(0, 6);
  if (detail < 1) return sweep(out, 'stone', ring2, [[0, DEEP], [0, DECK]], CONCRETE);
  sweep(out, 'stone', ring2, [[0.5, band], [0.5, DECK + 0.35], [0, DECK + 0.35], [-0.1, DECK]], CONCRETE);
  cap(out, 'stone', offset(ring2, 0.5), band, CONCRETE, { down: true });
  sweep(out, 'stone', offset(ring2, -1.6), [[0, DEEP], [0, band + 0.1]], detail > 1 ? rgb('6d675f') : rgb('8d867a'));
  if (detail < 2) return;
  for (const [a, b] of [[P[4], P[5]], [P[0], P[1]]]) for (const i of range(5)) {
    const t = (i + 0.4) / 5.2;
    const x = a[0] + (b[0] - a[0]) * t,
      z = a[1] + (b[1] - a[1]) * t;
    lathe(out, 'stone', [x, z], [[DEEP, 0.55, 0.55], [band + 0.05, 0.55, 0.55]], detail > 2 ? 10 : 6, CONCRETE, { capTop: false });
  }
}

function build(out, detail) {
  deck(out, detail);
  tents(out, detail);
  tower(out, detail);
  theater(out, detail);
  terrace(out, detail);
  hall(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
