/**
 * Estadio Azteca, Mexico City (Pedro Ramirez Vazquez and Rafael Mijares Alcerreca, 1966; renovated 2024-2026), as photographed after its
 * reopening in 2026: an oval bowl on fifty-two flaring concrete columns, ramps and galleries behind them, the red band round the roof
 * edge, the roof hung under radial steel trusses round an oval opening, two upper and lower tiers with the boxes between, and the
 * terraces of the eastern forecourt.
 *
 * Frame (footprint.json, heading -6.4 degrees): the pitch lies along Z, -Z north, +X the eastern entrance side. Y = 0 is the level of
 * the ring road at the feet of the columns (2250 m); the turf stands at 0.4 m. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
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
const UP = [0, 1, 0];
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
/** A strip of `w` meters lying at height `y` from [x, z] to [X, Z]. */
function strip(out, slot, [x, z], [X, Z], y, w, color) {
  const l = Math.hypot(X - x, Z - z),
    [a, b] = [(-(Z - z) / l) * (w / 2), ((X - x) / l) * (w / 2)];
  face(out, slot, [[x + a, y, z + b], [X + a, y, Z + b], [X - a, y, Z - b], [x - a, y, z - b]], UP, color);
}
/** A football pitch along X about the origin: mown bands, the markings of the laws of the game, goals. */
function pitch(out, length, width, y, detail, { grass, band, line, goal = line, slot = 'grass', lineSlot = slot, goalSlot = lineSlot, bands = 18 } = {}) {
  const [l, w] = [length / 2, width / 2];
  const n = detail < 1 ? 1 : bands;
  for (const i of range(n)) face(out, slot, [[-l + (length * i) / n, y, -w], [-l + (length * (i + 1)) / n, y, -w], [-l + (length * (i + 1)) / n, y, w], [-l + (length * i) / n, y, w]], UP, i % 2 ? grass : band);
  if (detail < 1) return;
  const t = pick(detail, 0, 0.5, 0.32, 0.24),
    Y = y + pick(detail, 0, 0.12, 0.08, 0.06);
  const seg = (a, b) => strip(out, lineSlot, a, b, Y, t, line);
  const arc = (cx, cz, r, a, b, steps) => {
    const at = (k) => a + ((b - a) * k) / steps;
    for (const k of range(steps)) face(out, lineSlot, [[r - t / 2, at(k)], [r + t / 2, at(k)], [r + t / 2, at(k + 1)], [r - t / 2, at(k + 1)]].map(([q, s]) => [cx + q * Math.cos(s), Y, cz + q * Math.sin(s)]), UP, line);
  };
  for (const s of [-1, 1]) {
    seg([-l, s * w], [l, s * w]);
    seg([s * l, -w], [s * l, w]);
    for (const [deep, half] of detail > 1 ? [[16.5, 20.16], [5.5, 9.16]] : [[16.5, 20.16]]) {
      for (const k of [-1, 1]) seg([s * l, k * half], [s * (l - deep), k * half]);
      seg([s * (l - deep), -half], [s * (l - deep), half]);
    }
    if (detail < 2) continue;
    const a = Math.acos(5.5 / 9.15);
    arc(s * (l - 11), 0, 9.15, s > 0 ? Math.PI - a : -a, s > 0 ? Math.PI + a : a, 6);
    for (const k of [-1, 1]) strut(out, goalSlot, [s * (l + 0.1), y, k * 3.75], [s * (l + 0.1), y + 2.5, k * 3.75], 0.2, goal);
    strut(out, goalSlot, [s * (l + 0.1), y + 2.5, -3.85], [s * (l + 0.1), y + 2.5, 3.85], 0.2, goal);
  }
  seg([0, -w], [0, w]);
  arc(0, 0, 9.15, 0, Math.PI * 2, pick(detail, 0, 12, 20, 32));
}
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  deck: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.8 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
};

const CONCRETE = rgb('b9b4a9'),
  COLUMN = rgb('c4bfb4'),
  BEAM = rgb('cbc7bd'),
  UNDER = rgb('8f8b83'),
  FLOOR = rgb('a29d93'),
  BLACK = rgb('3d3b38'),
  DEEP = rgb('4b4843');
const RED = rgb('c0202b'),
  REDDER = rgb('b71f2a'),
  SALMON = rgb('cf9f8a'),
  STEEL = rgb('d3d3d0'),
  SHEET = rgb('b7b2a6'),
  SEAM = rgb('afaa9e'),
  CEIL = rgb('7b7a78');
const SEAT = rgb('565b63'),
  RISER = rgb('43474e'),
  AISLE = rgb('8f9092'),
  LOW_SEAT = rgb('a42a32'),
  LOW_RISER = rgb('7f2027'),
  BOX = rgb('2f3238'),
  RAIL = rgb('9a9c9d'),
  GLASS = rgb('39424b'),
  WHITE = rgb('e4e4e0');
const TURF = rgb('4f7a35'),
  TURF2 = rgb('5a8640'),
  EDGE = rgb('5f7d45');

// ------------------------------------------------------------------------------------ the oval

/** `n` points (a multiple of four) of a superellipse, even along each quarter, counter-clockwise from +X seen from above (+Z next). */
function oval(a, b, p, n, [cx, cz] = [0, 0]) {
  const m = 240;
  const fine = range(m + 1).map((i) => {
    const t = (i / m) * (Math.PI / 2),
      [c, s] = [Math.cos(t), Math.sin(t)];
    const k = Math.pow(Math.pow(c / a, p) + Math.pow(s / b, p), -1 / p);
    return [k * c, k * s];
  });
  const run = [0];
  for (let i = 1; i <= m; i++) run.push(run[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const q = n / 4;
  const quarter = range(q).map((k) => {
    const want = (run[m] * k) / q;
    let i = 1;
    while (i < m && run[i] < want) i++;
    const f = (want - run[i - 1]) / (run[i] - run[i - 1]);
    return [fine[i - 1][0] + (fine[i][0] - fine[i - 1][0]) * f, fine[i - 1][1] + (fine[i][1] - fine[i - 1][1]) * f];
  });
  const back = [[0, b], ...quarter.slice(1).reverse()];
  const half = [...quarter, ...back.map(([x, z]) => [-x, z])];
  return [...half, ...half.map(([x, z]) => [-x, -z])].map(([x, z]) => [x + cx, z + cz]);
}
/** Stations round the stadium: front row, roof edge, roof opening and the way out. */
function stations(n) {
  const rim = oval(114, 131.3, 3, n, [1.3, -1.1]),
    front = oval(41, 60.5, 5, n),
    mouth = oval(63.2, 104.7, 2.67, n, [0.7, -0.6]);
  return rim.map((r, i) => {
    const [a, b] = [rim[(i + n - 1) % n], rim[(i + 1) % n]];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]],
      l = Math.hypot(dx, dz);
    return { rim: r, front: front[i], mouth: mouth[i], out: [dz / l, -dx / l], i };
  });
}
/** A point of the stands: `f` from the front row (0) to the last (1), which lies 2 m inside the roof edge. */
const cut = (s, f, y) => {
  const [x, z] = [s.rim[0] - s.out[0] * 2, s.rim[1] - s.out[1] * 2];
  return [s.front[0] + (x - s.front[0]) * f, y, s.front[1] + (z - s.front[1]) * f];
};
const skin = (s, d, y) => [s.rim[0] + s.out[0] * d, y, s.rim[1] + s.out[1] * d];
const span = (s, f, y) => [s.mouth[0] + (s.rim[0] - s.mouth[0]) * f, y, s.mouth[1] + (s.rim[1] - s.mouth[1]) * f];
const onCut = (s, p) => cut(s, p[0], p[1]);
const onSkin = (s, p) => skin(s, p[0], p[1]);
const onSpan = (s, p) => span(s, p[0], p[1]);

/** Joins the section points of neighbouring stations all round; each colour (or function of the station) is for the face ending there. */
function hoops(out, S, profile, place, slot, keep = () => true) {
  const n = S.length;
  for (let i = 0; i < n; i++) {
    const [s, e] = [S[i], S[(i + 1) % n]];
    if (!keep(s, e)) continue;
    for (let j = 1; j < profile.length; j++) {
      const [p, q] = [profile[j - 1], profile[j]];
      if (!q[2]) continue;
      quad4(out, q[3] || slot, place(e, p), place(s, p), place(s, q), place(e, q), typeof q[2] === 'function' ? q[2](s, e) : q[2]);
    }
  }
}
/** The rows of one tier as steps, or as a plain slope from afar. */
function rows(f0, y0, f1, y1, n, tread, riser) {
  if (n < 2) return [[f0, y0], [f1, y1, tread]];
  const list = [[f0, y0]];
  for (const k of range(n)) {
    const [f, y] = [f0 + ((f1 - f0) * k) / n, y0 + ((y1 - y0) * k) / (n - 1)];
    if (k) list.push([f, y, riser]);
    list.push([f0 + ((f1 - f0) * (k + 1)) / n, y, tread]);
  }
  return list;
}

const LOW = [0.01, 1.5, 0.275, 9.8],
  MID = [0.3, 18, 0.55, 27.2],
  HIGH = [0.575, 28.6, 0.975, 43];

function stands(out, S, detail) {
  const west = (s, e) => s.rim[0] < -60 && Math.abs(s.rim[1] + e.rim[1]) < 130;
  const low = (color, other) => (s, e) => (s.rim[0] < -60 && Math.abs(s.rim[1] + e.rim[1]) < 105 ? (Math.floor((s.rim[1] + 200) / 14) % 2 ? other : RAIL) : color);
  const n = pick(detail, 1, 1, 5, 11);
  hoops(out, S, [[0, -0.6], [0, 1.5, RAIL], ...rows(...LOW, n, low(LOW_SEAT, BOX), low(LOW_RISER, DEEP))], onCut, 'paint');
  // The boxes: three glazed storeys behind their balconies.
  hoops(out, S, detail > 1
    ? [[0.275, 9.8], [0.275, 10.4, BOX], [0.262, 10.4, RAIL], [0.262, 11.5, RAIL], [0.275, 11.5, DEEP], [0.275, 13.2, GLASS, 'dark'], [0.265, 13.2, RAIL], [0.265, 14.4, RAIL], [0.278, 14.4, DEEP], [0.278, 16, GLASS, 'dark'], [0.27, 16, RAIL], [0.27, 18.9, BOX], [0.3, 18.9, RAIL], [0.3, 18, RAIL]]
    : [[0.275, 9.8], [0.28, 18, BOX], [0.3, 18, RAIL]], onCut, 'paint');
  hoops(out, S, rows(...MID, pick(detail, 1, 1, 5, 10), SEAT, RISER), onCut, 'paint');
  // The gangway, with the pale rows of the boxes above it on the western side.
  const pale = (color) => (s, e) => (west(s, e) ? RAIL : color);
  hoops(out, S, [[0.55, 27.2], [0.55, 28.6, pale(AISLE)], [0.575, 28.6, AISLE]], onCut, 'paint');
  const [f0, y0, f1, y1] = HIGH;
  const split = [f0 + (f1 - f0) * 0.24, y0 + (y1 - y0) * 0.24];
  hoops(out, S, rows(f0, y0, ...split, pick(detail, 1, 1, 2, 4), pale(SEAT), pale(RISER)), onCut, 'paint');
  hoops(out, S, rows(...split, f1, y1, pick(detail, 1, 1, 6, 12), SEAT, RISER), onCut, 'paint');
  hoops(out, S, [[f1, y1], [f1, 43.9, RAIL], [1, 43.9, CONCRETE, 'concrete']], onCut, 'paint');
  if (detail < 2) return;
  // Aisles and the doorways of the upper tier.
  const N = S.length;
  for (let i = 0; i < N; i++) {
    const [s, e] = [S[i], S[(i + 1) % N]];
    const side = (f, y, k) => {
      const [p, q] = [cut(s, f, y), cut(e, f, y)];
      const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
      return [p[0] + ((q[0] - p[0]) / l) * k, y, p[2] + ((q[2] - p[2]) / l) * k];
    };
    const lift = detail > 2 ? 0.75 : 1;
    const lie = ([a, y, b, Y], w) => face(out, 'paint', [side(a, y + lift, -w / 2), side(a, y + lift, w / 2), side(b, Y + lift, w / 2), side(b, Y + lift, -w / 2)], UP, AISLE);
    const every = detail > 2 ? 2 : 1;
    if (i % every) continue;
    lie(LOW, 1.1);
    lie(MID, 1.1);
    lie([f0, y0, f1, y1], 1.1);
    if (detail > 2 && i % 4 === 0) {
      const y = 33.4,
        f = f0 + ((f1 - f0) * (y - y0)) / (y1 - y0);
      face(out, 'dark', [side(f, y, 1.4), side(f, y, 3.8), side(f, y + 2.3, 3.8), side(f, y + 2.3, 1.4)], [-s.out[0], 0, -s.out[1]], BLACK);
      face(out, 'paint', [side(f, y + 2.3, 1.2), side(f, y + 2.3, 4), side(f + 0.04, y + 2.7, 4), side(f + 0.04, y + 2.7, 1.2)], UP, RAIL);
      for (const k of [1.3, 3.9]) face(out, 'paint', [side(f, y, k), side(f, y + 2.3, k), side(f + 0.04, y + 2.7, k)], [(k < 2 ? 1 : -1) * s.out[1], 0, (k < 2 ? -1 : 1) * s.out[0]], RAIL);
    }
  }
}

/** The outside under the band: columns, galleries and ramps, the concrete underside of the upper tier. */
function outside(out, S, detail) {
  if (detail < 2) {
    hoops(out, S, [[-10, -1.2], [-10, 3.4, BEAM], [-13, 3.4, CONCRETE], [-13, 15, DEEP], [-9, 15, UNDER], [-9, 21.4, UNDER], [-14, 21.4, FLOOR], [-14, 31.6, DEEP], [-1.5, 41.4, CONCRETE], [-1.5, 43.9, SALMON]].slice(detail ? 0 : 5), onSkin, 'concrete');
    if (detail < 1) hoops(out, S, [[-10, -1.2], [-9, 21.4, UNDER]], onSkin, 'concrete');
    if (detail)
      for (const s of S) {
        const at = (d, y, k) => { const p = skin(s, d, y); return [p[0] - s.out[1] * k, y, p[2] + s.out[0] * k]; };
        for (const [a, b] of [[[-7.6, -1], [-7.4, 32]], [[-7.4, 32], [-0.6, 43.6]]]) face(out, 'concrete', [at(...a, -1.1), at(...a, 1.1), at(...b, 1.1), at(...b, -1.1)], [s.out[0], 0, s.out[1]], COLUMN);
      }
    return;
  }
  hoops(out, S, [[-9.8, -1.2], [-9.8, 3.4, BEAM], [-12, 3.4, CONCRETE], [-12, 0.2, DEEP], [-19, 0.2, BLACK], [-19, 31.4, DEEP]], onSkin, 'concrete');
  for (const [y, h, color] of [[5.6, 0.9, BEAM], [9.2, 0.9, BEAM], [17.4, 1, BEAM], [26.2, 1, BEAM]]) hoops(out, S, [[-19, y - h / 2], [-8.8, y - h / 2, UNDER], [-8.8, y + h / 2, color], [y < 6 ? -10 : -19, y + h / 2, FLOOR]].slice(y < 6 ? 1 : 0), onSkin, 'concrete');
  hoops(out, S, [[-8.9, 19.3], [-8.9, 21.5, BLACK], [-9.3, 21.5, DEEP], [-9.3, 19.3, DEEP]], onSkin, 'dark');
  // The white wall of the upper concourse with its dark doors, the sloping underside with a ring beam, the painted rim.
  hoops(out, S, [[-16.5, 26.7], [-16.5, 32.6, STEEL]], onSkin, 'paint');
  hoops(out, S, [[-19, 31.2], [-10.8, 36, CONCRETE], [-10.8, 35.5, UNDER], [-9.6, 35.5, UNDER], [-9.6, 36.9, BEAM], [-1.6, 41.4, CONCRETE], [-1.6, 43.9, SALMON, 'paint']], onSkin, 'concrete');
  const N = S.length,
    every = N > 60 ? 2 : 1;
  for (let i = 0; i < N; i++) {
    const s = S[i],
      e = S[(i + 1) % N];
    const at = (d, y, k) => { const p = skin(s, d, y); return [p[0] - s.out[1] * k, y, p[2] + s.out[0] * k]; };
    const outDir = [s.out[0], 0, s.out[1]];
    if (i % every === 0) {
      // A column: straight for three quarters of its height, then flaring out to the rim.
      const A = detail > 2 ? [[-7.6, -1.2], [-7.5, 27], [-6.7, 34], [-4.6, 38.4], [-0.9, 42.2], [-0.5, 43.9]] : [[-7.6, -1.2], [-7.2, 31], [-4.6, 38.4], [-0.6, 43.9]],
        B = detail > 2 ? [[-10, -1.2], [-9.8, 27], [-9.4, 34], [-8.6, 38.2], [-6.4, 41], [-5, 43]] : [[-10, -1.2], [-9.7, 31], [-8.6, 38.2], [-5, 43]];
      const w = 0.72;
      for (let k = 0; k + 1 < A.length; k++) {
        face(out, 'concrete', [at(...A[k], -w), at(...A[k], w), at(...A[k + 1], w), at(...A[k + 1], -w)], outDir, COLUMN);
        face(out, 'concrete', [at(...B[k], -w), at(...B[k], w), at(...B[k + 1], w), at(...B[k + 1], -w)], outDir.map((v) => -v), CONCRETE);
        for (const q of [-1, 1]) face(out, 'concrete', [at(...A[k], q * w), at(...A[k + 1], q * w), at(...B[k + 1], q * w), at(...B[k], q * w)], [-s.out[1] * q, 0, s.out[0] * q], CONCRETE);
      }
      // Struts that carry the band.
      if (detail > 2) for (const q of [-2.6, 2.6]) strut(out, 'paint', at(-1, 42.6, 0), at(-0.7, 45.6, q), 0.34, STEEL);
    }
    if (detail < 3) continue;
    // Doors of the concourse, seen under the slope.
    if (i % 2) face(out, 'dark', [at(-16.3, 26.8, -1.2), at(-16.3, 26.8, 1.2), at(-16.3, 29.4, 1.2), at(-16.3, 29.4, -1.2)], outDir, BLACK);
    // Ramps climbing between the galleries, eight flights round the ring.
    const turn = i % (N / 8),
      run = N / 8 - 3;
    if (turn < run) {
      const ramp = (y0, y1) => {
        const [y, Y] = [y0 + ((y1 - y0) * turn) / run, y0 + ((y1 - y0) * (turn + 1)) / run];
        const P = (st, d, v) => skin(st, d, v);
        quad4(out, 'concrete', P(e, -10.3, y + (Y - y) - 0.4), P(s, -10.3, y - 0.4), P(s, -10.3, y + 0.9), P(e, -10.3, Y + 0.9), BEAM);
        quad4(out, 'concrete', P(e, -10.3, Y + 0.9), P(s, -10.3, y + 0.9), P(s, -14.5, y + 0.9), P(e, -14.5, Y + 0.9), FLOOR);
        quad4(out, 'concrete', P(e, -14.5, Y - 0.4), P(s, -14.5, y - 0.4), P(s, -10.3, y - 0.4), P(e, -10.3, Y - 0.4), UNDER);
      };
      ramp(9.4, 17);
      ramp(17.8, 25.8);
    }
  }
  if (detail > 2) hoops(out, S, [[-9.2, 14.2], [-9.2, 14.7, STEEL, 'paint'], [-9.2, 17, GLASS]], onSkin, 'dark', (s, e) => s.rim[0] > 100 && Math.abs(s.rim[1] + e.rim[1]) < 66);
}

/** The roof: grey ceiling, sheet deck under radial trusses, the red band outside, the rim with its lamps round the opening. */
function roof(out, S, detail) {
  const MOUTH = [52.3, 54.2],
    EDGE_Y = 48.8;
  hoops(out, S, [[0.985, 45.6], [0, MOUTH[0], CEIL]], onSpan, 'deck');
  hoops(out, S, [[0, MOUTH[0]], [0, MOUTH[1], STEEL, 'paint'], [0.02, MOUTH[1], STEEL, 'paint'], [0.02, 53.6, STEEL, 'paint']], onSpan, 'paint');
  const [a, b] = [53.6, EDGE_Y];
  const strips = pick(detail, 1, 1, 3, 7);
  const deck = range(strips + 1).map((k) => [0.02 + (0.965 * k) / strips, a + ((b - a) * k) / strips, k % 2 ? SHEET : SEAM]);
  if (strips < 2) deck[1][2] = SHEET;
  // The sheets run from the opening outward: listed from the edge in, so that they face up.
  hoops(out, S, deck.map((p, k) => [deck[strips - k][0], deck[strips - k][1], k ? deck[strips - k + 1][2] : undefined]).reverse().map((p) => p), (s, p) => onSpan(s, p), 'deck', () => false);
  for (let k = 0; k < strips; k++) hoops(out, S, [[deck[k][0], deck[k][1]], [deck[k + 1][0], deck[k + 1][1], deck[k + 1][2]]], (s, p) => onSpan(s, p), 'deck');
  const red = (s, e) => (detail > 2 && s.i % 2 ? REDDER : RED);
  hoops(out, S, detail ? [[-1.5, 45.6], [-0.35, 43.8, REDDER], [0, 43.8, REDDER], [0.55, 51.6, red], [0.1, 51.6, STEEL], [-0.4, EDGE_Y - 0.2, REDDER]] : [[-1.5, 44], [0.3, 51.6, RED], [-1, EDGE_Y, REDDER]], onSkin, 'paint');
  if (detail < 2) return;
  const N = S.length,
    every = N > 60 ? 2 : 1;
  const deckY = (f) => a + ((b - a) * (f - 0.02)) / 0.965;
  for (let i = 0; i < N; i += every) {
    const s = S[i];
    const top = (f) => 54.4 + (51.4 - 54.4) * f;
    const P = (f, y) => span(s, f, y);
    const w = 0.2,
      side = [-s.out[1] * w, 0, s.out[0] * w];
    const off = (p, k) => p.map((v, j) => v + side[j] * k);
    if (detail < 3) {
      // A truss from afar: a thin fin with light and dark faces.
      face(out, 'paint', [P(0.02, deckY(0.02)), P(0.97, deckY(0.97)), P(0.97, top(0.97)), P(0.02, top(0.02))].map((p) => off(p, 1)), side, STEEL);
      face(out, 'paint', [P(0.02, deckY(0.02)), P(0.97, deckY(0.97)), P(0.97, top(0.97)), P(0.02, top(0.02))].map((p) => off(p, -1)), side.map((v) => -v), RAIL);
      face(out, 'paint', [off(P(0.02, top(0.02)), 1), off(P(0.97, top(0.97)), 1), off(P(0.97, top(0.97)), -1), off(P(0.02, top(0.02)), -1)], UP, STEEL);
      continue;
    }
    strut(out, 'paint', P(0.01, top(0.01)), P(0.985, top(0.985)), 0.5, STEEL);
    const long = Math.hypot(s.rim[0] - s.mouth[0], s.rim[1] - s.mouth[1]);
    const m = Math.max(4, Math.round(long / 7));
    for (const k of range(m)) {
      const [f, g, h] = [0.04 + (0.94 * k) / m, 0.04 + (0.94 * (k + 0.5)) / m, 0.04 + (0.94 * (k + 1)) / m];
      strut(out, 'paint', P(f, deckY(f)), P(g, top(g)), 0.3, STEEL);
      strut(out, 'paint', P(g, top(g)), P(h, deckY(h)), 0.3, STEEL);
    }
  }
  if (detail > 2)
    // Purlins on the sheets and the lamps round the opening.
    for (let i = 0; i < N; i++) {
      const [s, e] = [S[i], S[(i + 1) % N]];
      for (const k of range(6)) {
        const f = 0.02 + (0.965 * (k + 1)) / 7;
        strut(out, 'paint', span(s, f, deckY(f) + 0.18), span(e, f, deckY(f) + 0.18), 0.36, RAIL);
      }
      const p = span(s, 0.004, 0),
        d = [-s.out[0], -s.out[1]];
      const F = facade([p[0], p[2]], [d[1], -d[0]]);
      const G = F.normal[0] * d[0] + F.normal[1] * d[1] > 0 ? F : facade([p[0], p[2]], [-d[1], d[0]]);
      stud(out, 'paint', G, -0.7, 0.7, 54.1, 55, -0.5, 0.2, WHITE, { bottom: true });
    }
  // The two screens under the roof edge above the ends.
  for (const z of [-1, 1]) {
    const F = facade([0, z * 103.5], [-z, 0]);
    stud(out, 'dark', F, -9.5, 9.5, 44.2, 51.6, -1, 0, BLACK, { bottom: true });
    flat(out, 'dark', F, -9, 9, 44.7, 51.1, 0.12, GLASS);
  }
}

// ------------------------------------------------------------------------------------ the ground round it

/** How high the ground outside the ring road stands (0 in the east, 6.6 m elsewhere); the site grade uses the same rule. */
const bank = (s) => {
  const t = Math.max(0, Math.min(1, (0.72 - s.out[0]) / 0.5));
  return 6.6 * t * t * (3 - 2 * t);
};
function around(out, S, detail) {
  // Retaining wall and the paved edge behind it.
  hoops(out, S, [[12.6, -1.2], [12.6, 1, CONCRETE], [13.2, 1, BEAM], [13.2, 1, null], [21, 1, FLOOR], [21, -2, CONCRETE]], (s, p) => skin(s, p[0], p[1] === 1 ? bank(s) + 0.4 : p[1] < -1.5 ? bank(s) - 1.6 : p[1]), 'concrete', (s, e) => bank(s) > 1 && bank(e) > 1);
  if (detail > 1) hoops(out, S, [[12.6, 0], [12.6, 1, CONCRETE], [12.95, 1, BEAM], [12.95, 0, CONCRETE]], (s, p) => skin(s, p[0], bank(s) + 0.4 + p[1]), 'concrete', (s, e) => bank(s) > 1 && bank(e) > 1);
  const terrace = (ringOf, y) => {
    extrude(out, 'concrete', outwardRing(ringOf), -1.2, y, CONCRETE, { top: true, topColor: FLOOR });
    if (detail > 1) sweep(out, 'concrete', outwardRing(ringOf), [[0, y], [0, y + 1.05, CONCRETE], [-0.35, y + 1.05, BEAM], [-0.35, y, CONCRETE]], CONCRETE);
  };
  terrace([[62, 146], [78, 144], [98, 126], [122, 99], [128.5, 84], [120.5, 72], [110.5, 87], [92.5, 111], [70, 128]], 6.6);
  terrace([[121, 56], [128, 56], [129, 18], [129, -10], [127, -50], [120.6, -50], [121.6, -10], [121.6, 18]], 6.2);
  terrace([[120, -62], [128, -75], [125, -100], [110, -120], [76, -150], [66, -141], [92, -117], [107, -98], [114.5, -76]], 6.4);
  // Bridges from the terraces to the first gallery.
  const bridge = (p, q, w, y, Y) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      [nx, nz] = [(-(q[1] - p[1]) / l) * w, ((q[0] - p[0]) / l) * w];
    const A = (k, v) => [p[0] + nx * k, v, p[1] + nz * k],
      B = (k, v) => [q[0] + nx * k, v, q[1] + nz * k];
    face(out, 'concrete', [A(-1, y), A(1, y), B(1, Y), B(-1, Y)], UP, FLOOR);
    face(out, 'concrete', [A(-1, y - 1), A(1, y - 1), B(1, Y - 1), B(-1, Y - 1)], [0, -1, 0], UNDER);
    for (const k of [-1, 1]) {
      face(out, 'concrete', [A(k, y - 1), A(k, y + 1), B(k, Y + 1), B(k, Y - 1)], [nx * k, 0, nz * k], CONCRETE);
      if (detail > 1) face(out, 'concrete', [A(k * 0.95, y), A(k * 0.95, y + 1), B(k * 0.95, Y + 1), B(k * 0.95, Y)], [-nx * k, 0, -nz * k], CONCRETE);
    }
  };
  bridge([122.5, -5], [104, -5], 7, 6.3, 9.6);
  bridge([79, 128], [62, 109], 7, 6.7, 9.6);
  bridge([102, -115], [84, -94], 6, 6.5, 9.6);
  if (detail < 1) return;
  // Stairs down to the forecourt, and the pavilion beside the bridge.
  const n = pick(detail, 1, 3, 8, 18);
  stairs(out, 'concrete', facade([124.5, 56], [1, 0]), -3.2, 3.2, 0, 6.2, 0, 11, n, BEAM);
  stairs(out, 'concrete', facade([124, -50], [-1, 0]), -3.2, 3.2, 0, 6.2, 0, 11, n, BEAM);
  stairs(out, 'concrete', facade([125, 78], [0.6, -0.8]), -3.4, 3.4, 0, 6.6, 0.5, 11, n, BEAM);
  block(out, 'concrete', 129.2, -16, 139.5, -5, -0.6, 5.4, BEAM, { topColor: FLOOR });
  if (detail > 1) block(out, 'concrete', 130.4, -14.8, 138.3, -6.2, 5.3, 6, CONCRETE, { topColor: STEEL });
}

function whole(out, detail) {
  const S = stations(pick(detail, 16, 28, 52, 104));
  stands(out, S, detail);
  outside(out, S, detail);
  roof(out, S, detail);
  if (detail > 0) around(out, S, detail);
  const field = outwardRing(S.map((s) => cut(s, 0.004, 0)).map((p) => [p[0], p[2]]));
  cap(out, 'grass', field, 0.3, EDGE);
  pitch(placed(out, { turn: 90 }), 105, 68, 0.42, detail, { grass: TURF, band: TURF2, line: WHITE, slot: 'grass', lineSlot: 'paint', bands: detail > 1 ? 20 : 10 });
  if (detail < 2) return;
  // Benches on the western side and the boards round the turf, left blank.
  for (const z of [-14, 14]) block(out, 'paint', -40, z - 6, -38, z + 6, 0.3, 2.4, BOX, { topColor: RAIL });
  for (const [x0, z0, x1, z1] of [[-38, -57.4, 38, -57.1], [-38, 57.1, 38, 57.4], [37.6, -56, 37.9, 56]]) block(out, 'paint', x0, z0, x1, z1, 0.3, 1.3, RAIL);
}
export const raw = {
  skyline: (out) => whole(out, 0),
  district: (out) => whole(out, 1),
  street: (out) => whole(out, 2),
  closeup: (out) => whole(out, 3),
};
const over = ['dark', 'paint', 'deck', 'concrete', 'grass'];
/**
 * Hands `out` on with the risers of the stands facing the pitch: the top rows under the roof see so little sky (over the far edge of the
 * opening) that the mending of the faces turned a few of them round.
 */
function toPitch(out) {
  const turn = (method) => (slot, ref, points, normal, uv, color, ...more) => {
    const [x, z] = [0, 2].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
    const away = (color === RISER || color === LOW_RISER) && normal[0] * x + normal[2] * z > 0;
    if (!away) return out[method](slot, ref, points, normal, uv, color, ...more);
    return out[method](slot, ref, [...points].reverse(), normal.map((v) => -v), Array.isArray(uv) ? [...uv].reverse() : uv, color, ...more);
  };
  return Object.assign(Object.create(out), { addQuad: turn('addQuad'), addTriangle: turn('addTriangle'), addConvexPolygon: turn('addConvexPolygon') });
}
const level = (build, maxTriangles) => layered((out) => outward(build, { maxTriangles, bowl: true })(toPitch(out)), { over });
export const buildSkyline = level(raw.skyline, 1000);
export const buildDistrict = level(raw.district, 4000);
export const buildStreet = level(raw.street, 16000);
export const buildCloseup = level(raw.closeup, 64000);
