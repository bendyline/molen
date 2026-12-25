/**
 * Stadium Australia, Sydney Olympic Park (Bligh Voller Nield and Lobb Partnership, 1999; rebuilt smaller in 2003), as it stands today:
 * the round bowl under the saddle roof that hangs between two great steel arches and the curved truss round its edge, with the lower
 * roofs over both ends, the four ramp towers under their dishes, the louvred fronts and the ticket canopies on the long sides.
 *
 * Frame (footprint.json, heading -10 degrees): the field and the arches lie along Z, -Z towards the arena in the north, +X Olympic
 * Boulevard. Y = 0 is the paving round the stadium (17 m). Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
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
export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.6 },
  sheet: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.6 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.65 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
};

const STEEL = rgb('e2e3e0'),
  CHORD = rgb('ecece8'),
  SHEET = rgb('c9ccc4'),
  SEAM = rgb('bfc3bb'),
  CEIL = rgb('a9ada9'),
  PANEL = rgb('a4a9ab'),
  PANEL2 = rgb('b4b8b9'),
  INFILL = rgb('9da7a9'),
  LOUVRE = rgb('cdd0cf'),
  WHITE = rgb('e6e6e2'),
  BASE = rgb('74777a');
const CONCRETE = rgb('b0ada6'),
  PARAPET = rgb('b9bcbb'),
  FLOOR = rgb('98958e'),
  UNDER = rgb('918f8a'),
  RAKER = rgb('6d6d6b'),
  DISH = rgb('d3d2c4'),
  DISH2 = rgb('c5c4b6'),
  CANOPY = rgb('cfcbb2'),
  BLACK = rgb('2f3234'),
  GLASS = rgb('43515a');
const SEA = rgb('4f9297'),
  SEA_RISER = rgb('37686d'),
  BLUE = rgb('7b84a4'),
  BLUE_RISER = rgb('565d78'),
  AISLE = rgb('8f979b'),
  RAIL = rgb('a7abab'),
  BOX = rgb('3a4046');
const TURF = rgb('4c7735'),
  TURF2 = rgb('578440'),
  EDGE = rgb('5d7b45');

// ------------------------------------------------------------------------------------ the shape

const CX = 1.4,
  CZ = -10.8;
const lerp = (a, b, t) => a + (b - a) * t;
/** The top of the edge truss, `d` metres along the field from the middle: a parabola that flattens at the ends. */
const edgeTop = (d) => 22 + 3 * Math.log(1 + Math.exp((54 - 0.00213 * d * d - 22) / 3));
const edgeFoot = (d) => edgeTop(d) - 8.7;
/** The arches: top chord and bottom chords. */
const archTop = (d) => 53 - 0.00178 * d * d,
  archFoot = (d) => 37.5 - 0.00119 * d * d;
const ARCH = 63.8,
  INNER = 56.4,
  MOUTH = 108,
  RIM = 139.8,
  TIP = 143.8;

/** `n` points (a multiple of four) of a superellipse, even along each quarter, counter-clockwise from +X seen from above (+Z next). */
function oval(a, b, p, n) {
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
  return [...half, ...half.map(([x, z]) => [-x, -z])];
}
/** Stations round the bowl: the outward direction, the front row, the heights at that place and how much of a long side it is (0..1). */
function stations(n) {
  const front = oval(43, 76, 3.2, n);
  return range(n).map((i) => {
    const t = (i / n) * Math.PI * 2,
      [c, s] = [Math.cos(t), Math.sin(t)];
    const d = RIM * s,
      foot = edgeFoot(d);
    return { i, out: [c, s], d, front: front[i], top: edgeTop(d), foot, end: Math.max(0, Math.min(1, (Math.abs(d) - LAST) / 16)), side: Math.max(0, Math.min(1, (foot - 13.4) / 31.9)), wall: -7.5 - 8 * c * c, wallTop: Math.min(24.6, foot - 0.8) };
  });
}
const skin = (s, d, y) => [CX + s.out[0] * (RIM + d), y, CZ + s.out[1] * (RIM + d)];
/** Beyond this distance along the field the upper stands stop and one deep lower stand goes round the end. */
const LAST = 103;
const cut = (s, f, y) => [CX + lerp(s.front[0], s.out[0] * (RIM - 4.6), f), y, CZ + lerp(s.front[1], s.out[1] * (RIM - 4.6), f)];
/** Heights of the stands come in pairs: at the middle of a long side and at the middle of an end. */
const high = (s, y) => (Array.isArray(y) ? lerp(y[1], y[0], s.side) : y);
const bend = (s, y) => (Array.isArray(y) ? lerp(y[0], y[1], s.end) : y);
const onCut = (s, p) => cut(s, bend(s, p[0]), high(s, p[1])),
  onLow = (s, p) => cut(s, bend(s, p[0]), bend(s, p[1]));
/** The seats lie in drifting patches of sea green and grey blue. */
const patch = (k, sea, blue, shift = 0) => (s) => (Math.sin(s.d * 0.055 + (s.out[0] > 0 ? 2 : 0) + k * 0.45) + Math.sin(s.out[0] * 9 - k * 0.8 + s.d * 0.02) > shift ? sea : blue);
const onSkin = (s, p) => skin(s, typeof p[0] === 'function' ? p[0](s) : p[0], typeof p[1] === 'function' ? p[1](s) : p[1]);

/** Joins the section points of neighbouring stations all round; each colour is for the face ending there. */
function hoops(out, S, profile, place, slot, keep = () => true) {
  const n = S.length;
  for (let i = 0; i < n; i++) {
    const [s, e] = [S[i], S[(i + 1) % n]];
    if (!keep(s, e)) continue;
    for (let j = 1; j < profile.length; j++) {
      const [p, q] = [profile[j - 1], profile[j]];
      if (!q[2]) continue;
      const P = [place(e, p), place(s, p), place(s, q), place(e, q)];
      if (Math.hypot(...P[1].map((v, k) => v - P[2][k])) < 0.03 && Math.hypot(...P[0].map((v, k) => v - P[3][k])) < 0.03) continue;
      quad4(out, q[3] || slot, ...P, typeof q[2] === 'function' ? q[2](s, e) : q[2]);
    }
  }
}
/** The rows of one tier as steps, or as a plain slope from afar. */
function rows([f0, y0, f1, y1], n, shift) {
  const mix = (a, b, t) => (Array.isArray(a) || Array.isArray(b) ? [0, 1].map((i) => lerp(Array.isArray(a) ? a[i] : a, Array.isArray(b) ? b[i] : b, t)) : lerp(a, b, t));
  const m = n < 2 ? 1 + n * 2 : n;
  const list = [[f0, y0]];
  for (const k of range(m)) {
    const row = Math.round((k * 12) / m),
      y = n < 2 ? mix(y0, y1, (k + 1) / m) : mix(y0, y1, k / (m - 1));
    if (k && n > 1) list.push([mix(f0, f1, k / m), y, patch(row, SEA_RISER, BLUE_RISER, shift)]);
    list.push([mix(f0, f1, (k + 1) / m), y, patch(row, SEA, BLUE, shift)]);
  }
  return list;
}

// ------------------------------------------------------------------------------------ the bowl

// Each tier: [from, height there, to, height there], `from` and `to` as parts of the way from the front row to the back wall; pairs are
// for the long side and the end.
const LOW = [0.01, 1.5, [0.36, 0.63], [10.6, 13.4]],
  MID = [0.385, [14, 11.8], 0.575, [21.6, 14.6]],
  HIGH = [0.6, [24.6, 16], 0.985, [42.6, 20]];

function stands(out, S, detail) {
  const upper = (s, e) => Math.max(Math.abs(s.d), Math.abs(e.d)) < LAST,
    lower = (s, e) => !upper(s, e);
  hoops(out, S, [[0, -0.8], [0, 1.5, RAIL], [0.01, 1.5, RAIL], ...rows(LOW, pick(detail, 0, 1, 6, 14), 0)], onLow, 'paint');
  if (detail < 1) {
    // From afar one slope up to the back wall, which closes the bowl all round.
    hoops(out, S, [[0.36, 10.6], [0.985, [42.6, 20], (s) => (s.i % 3 ? BLUE : SEA)], [1.02, [45, 21], CONCRETE]], onCut, 'paint', upper);
    hoops(out, S, [[[0.36, 0.63], [10.6, 13.4]], [1.02, [20, 20], BOX]], onLow, 'paint', lower);
    return;
  }
  hoops(out, S, detail > 1 ? [[0.36, 10.6], [0.36, [12.8, 10.6], GLASS, 'dark'], [0.355, [12.8, 10.6], RAIL], [0.355, [14.8, 12.6], WHITE], [0.385, [14.8, 12.6], RAIL], [0.385, [14, 11.8], RAIL]] : [[0.36, 10.6], [0.385, [14, 11.8], BOX]], onCut, 'paint', upper);
  hoops(out, S, rows(MID, pick(detail, 0, 1, 4, 8), -0.7), onCut, 'paint', upper);
  hoops(out, S, detail > 1 ? [[0.575, [21.6, 14.6]], [0.575, [23.4, 15], GLASS, 'dark'], [0.57, [23.4, 15], RAIL], [0.57, [25.4, 16.8], WHITE], [0.6, [25.4, 16.8], RAIL], [0.6, [24.6, 16], RAIL]] : [[0.575, [21.6, 14.6]], [0.6, [24.6, 16], BOX]], onCut, 'paint', upper);
  hoops(out, S, rows(HIGH, pick(detail, 0, 1, 7, 14), 0.5), onCut, 'paint', upper);
  hoops(out, S, [[0.985, [42.6, 20]], [0.985, [44, 21], RAIL], [1.02, [44, 21], CONCRETE]], onCut, 'paint', upper);
  // Behind the deep stand of each end: the gangway and the dark wall under the open truss.
  hoops(out, S, [[[0.36, 0.63], [10.6, 13.4]], [[0.36, 0.63], [11.6, 14.4], RAIL], [[0.44, 0.68], [11.6, 14.4], AISLE], [[0.44, 0.68], [14, 16.6], BOX], [1.02, [14, 13.2], FLOOR]], onLow, 'paint', lower);
  // The ends of the upper stands.
  const N = S.length;
  for (let i = 0; i < N; i++) {
    const [s, e] = [S[i], S[(i + 1) % N]];
    if (upper(s, e) === upper(S[(i + N - 1) % N], s)) continue;
    const away = [0, 0, Math.sign(s.d)];
    const P = (f, y) => cut(s, f, high(s, y));
    face(out, 'panel', [P(0.36, 8), P(0.6, 8), P(0.6, [25.4, 16.8]), P(0.36, [14.8, 12.6])], away, PANEL2);
    face(out, 'panel', [P(0.6, 8), P(1.02, 8), P(1.02, [44, 21]), P(0.6, [25.4, 16.8])], away, PANEL2);
  }
  // The long screen over the southern end (2022) and the two older ones in the northern corners, dark.
  const T = Math.PI / 2,
    n = pick(detail, 1, 2, 6, 10);
  const scr = (t, y, back = 0) => [CX + Math.cos(t) * (113 + back), y, CZ + Math.sin(t) * (113 + back)];
  for (const k of range(n)) {
    const [a, b] = [T - 0.53 + (1.06 * k) / n, T - 0.53 + (1.06 * (k + 1)) / n];
    face(out, 'dark', [scr(a, 12.6), scr(b, 12.6), scr(b, 21.4), scr(a, 21.4)], [0, 0, -1], BLACK);
    if (detail > 0) face(out, 'panel', [scr(a, 12.6, 1), scr(b, 12.6, 1), scr(b, 21.4, 1), scr(a, 21.4, 1)], [0, 0, 1], RAKER);
  }
  if (detail > 0)
    for (const k of [-1, 1]) {
      const c = [CX + k * 74, CZ - 100],
        l = Math.hypot(k * 74, 100),
        w = [(k * 74) / l, -100 / l];
      const at = (u, y, back = 0) => [c[0] - w[1] * u + w[0] * back, y, c[1] + w[0] * u + w[1] * back];
      face(out, 'dark', [at(-11.5, 14), at(11.5, 14), at(11.5, 23), at(-11.5, 23)], [-w[0], 0, -w[1]], BLACK);
      face(out, 'panel', [at(-11.5, 14, 1), at(11.5, 14, 1), at(11.5, 23, 1), at(-11.5, 23, 1)], [w[0], 0, w[1]], RAKER);
    }
  if (detail < 2) return;
  for (let i = 0; i < N; i += detail > 2 ? 2 : 1) {
    const [s, e] = [S[i], S[(i + 1) % N]];
    const side = (f, y, k) => {
      const [p, q] = [cut(s, f, y), cut(e, f, y)];
      const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
      return [p[0] + ((q[0] - p[0]) / l) * k, y, p[2] + ((q[2] - p[2]) / l) * k];
    };
    const lift = detail > 2 ? 0.7 : 1.2;
    for (const T of upper(s, s) ? [LOW, MID, HIGH] : [LOW]) {
      const h = T === LOW ? bend : high;
      const [f0, f1, y, Y] = [bend(s, T[0]), bend(s, T[2]), h(s, T[1]) + lift, h(s, T[3]) + lift];
      face(out, 'paint', [side(f0, y, -0.6), side(f0, y, 0.6), side(f1, Y, 0.6), side(f1, Y, -0.6)], UP, AISLE);
      // Doorways of the lower and the upper tier.
      if (detail < 3 || i % 4 || T === MID) continue;
      const u = T === LOW ? 0.66 : 0.3,
        at = lerp(f0, f1, u),
        floor = lerp(y, Y, u) - 0.2,
        roofY = floor + 2.3,
        deep = 0.045;
      face(out, 'dark', [side(at, floor, 1.3), side(at, floor, 4), side(at, roofY, 4), side(at, roofY, 1.3)], [-s.out[0], 0, -s.out[1]], BLACK);
      face(out, 'paint', [side(at, roofY, 1.1), side(at, roofY, 4.2), side(at + deep, roofY + 0.1, 4.2), side(at + deep, roofY + 0.1, 1.1)], UP, RAIL);
      for (const k of [1.15, 4.15]) face(out, 'paint', [side(at, floor - 0.6, k), side(at, roofY, k), side(at + deep, roofY + 0.1, k), side(at + deep, floor - 0.6, k)], [(k < 2 ? 1 : -1) * s.out[1], 0, (k < 2 ? -1 : 1) * s.out[0]], RAIL);
    }
  }
}

/** Rugby league field along Z about the middle: mown bands, the lines every ten metres, in-goals of eight metres, the posts. */
function field(out, S, detail) {
  cap(out, 'grass', outwardRing(S.map((s) => [cut(s, 0.004, 0)[0], cut(s, 0.004, 0)[2]])), 0.3, EDGE);
  const o = placed(out, { x: CX, z: CZ });
  const n = pick(detail, 1, 6, 12, 24);
  for (const i of range(n)) face(o, 'grass', [[-34, 0.44, -58 + (116 * i) / n], [34, 0.44, -58 + (116 * i) / n], [34, 0.44, -58 + (116 * (i + 1)) / n], [-34, 0.44, -58 + (116 * (i + 1)) / n]], UP, i % 2 ? TURF : TURF2);
  if (detail < 1) return;
  const t = pick(detail, 0, 0.6, 0.34, 0.24),
    y = 0.44 + pick(detail, 0, 0.14, 0.09, 0.06);
  const line = (x0, z0, x1, z1) => {
    const [p, q] = x0 === x1 ? [t / 2, 0] : [0, t / 2];
    face(o, 'paint', [[x0 - p, y, z0 - q], [x1 + p, y, z0 - q], [x1 + p, y, z1 + q], [x0 - p, y, z1 + q]], UP, WHITE);
  };
  for (const s of [-1, 1]) {
    line(s * 34, -58, s * 34, 58);
    line(-34, s * 58, 34, s * 58);
  }
  for (const z of range(11).map((k) => k * 10 - 50)) if (detail > 1 || z % 50 === 0) line(-34, z, 34, z);
  if (detail < 2) return;
  if (detail > 2) for (const x of [-24, -14, 14, 24]) for (const z of range(11).map((k) => k * 10 - 50)) face(o, 'paint', [[x - 0.12, y + 0.02, z - 1.5], [x + 0.12, y + 0.02, z - 1.5], [x + 0.12, y + 0.02, z + 1.5], [x - 0.12, y + 0.02, z + 1.5]], UP, WHITE);
  for (const z of [-50, 50]) {
    for (const x of [-2.75, 2.75]) strut(o, 'paint', [x, 0.3, z], [x, 16, z], 0.3, CHORD);
    strut(o, 'paint', [-2.75, 3.4, z], [2.75, 3.4, z], 0.26, CHORD);
  }
  // The players' benches, and the boards round the field left blank.
  for (const z of [-16, 16]) block(o, 'paint', -40.4, z - 5, -38.4, z + 5, 0.3, 2.3, BOX, { topColor: RAIL });
  for (const x of [-37, 37]) block(o, 'paint', x - 0.15, -46, x + 0.15, 46, 0.3, 1.3, BOX, { topColor: RAIL });
}

// ------------------------------------------------------------------------------------ the roof

/** Half the width of the sheets' outer edge `d` metres along the field. */
const reach = (d, r = RIM - 4) => Math.sqrt(Math.max(0, r * r - d * d));

function roof(out, S, detail) {
  const o = placed(out, { x: CX, z: CZ });
  const last = 121,
    n = pick(detail, 4, 8, 18, 36),
    m = pick(detail, 1, 1, 2, 4);
  // One side: straight lines from the arch out to the edge truss.
  for (const k of [-1, 1])
    for (const i of range(n)) {
      const [a, b] = [-last + (2 * last * i) / n, -last + (2 * last * (i + 1)) / n];
      const P = (d, u, h = 0) => [k * lerp(INNER, reach(d), u), lerp(archFoot(d) - 0.6, edgeTop(d) - 0.5, u) + h, d];
      for (const j of range(m)) {
        const [u, v] = [j / m, (j + 1) / m];
        face(o, 'sheet', [P(a, u), P(a, v), P(b, v), P(b, u)], [0, 1, 0], (i + j) % 2 && detail > 1 ? SEAM : SHEET);
      }
      face(o, 'sheet', [P(a, 0, -0.5), P(a, 1, -0.5), P(b, 1, -0.5), P(b, 0, -0.5)], [0, -1, 0], CEIL);
    }
  // The ends: level strips between the arches, from the opening out to the edge.
  const w = pick(detail, 2, 4, 8, 16);
  for (const k of [-1, 1])
    for (const i of range(w)) {
      const [a, b] = [-INNER + (2 * INNER * i) / w, -INNER + (2 * INNER * (i + 1)) / w];
      const inner = archFoot(MOUTH) - 0.6;
      const P = (x, u, h = 0) => [x, lerp(inner, edgeTop(reach(x)) - 0.5, u) + h, k * lerp(MOUTH, reach(x), u)];
      const q = detail > 1 ? 2 : 1;
      for (const j of range(q)) face(o, 'sheet', [P(a, j / q), P(b, j / q), P(b, (j + 1) / q), P(a, (j + 1) / q)], [0, 1, 0], (i + j) % 2 && detail > 1 ? SEAM : SHEET);
      face(o, 'sheet', [P(a, 0, -0.5), P(b, 0, -0.5), P(b, 1, -0.5), P(a, 1, -0.5)], [0, -1, 0], CEIL);
    }
  // The rim of the opening.
  const lip = (points, dir) => {
    for (const i of range(points.length - 1)) {
      const [p, q] = [points[i], points[i + 1]];
      face(o, 'paint', [[p[0], p[1] - 0.7, p[2]], [q[0], q[1] - 0.7, q[2]], [q[0], q[1] + 0.5, q[2]], [p[0], p[1] + 0.5, p[2]]], dir, STEEL);
      if (detail > 1) face(o, 'paint', [[p[0] - dir[0] * 0.3, p[1] - 0.4, p[2] - dir[2] * 0.3], [q[0] - dir[0] * 0.3, q[1] - 0.4, q[2] - dir[2] * 0.3], [q[0] - dir[0] * 0.3, q[1] + 0.5, q[2] - dir[2] * 0.3], [p[0] - dir[0] * 0.3, p[1] + 0.5, p[2] - dir[2] * 0.3]], dir.map((v) => -v), STEEL);
    }
  };
  const c = pick(detail, 2, 4, 10, 18);
  for (const k of [-1, 1]) {
    lip(range(c + 1).map((i) => [k * (INNER - 0.1), archFoot(lerp(-MOUTH, MOUTH, i / c)) - 0.6, lerp(-MOUTH, MOUTH, i / c)]), [-k, 0, 0]);
    lip([[-INNER, archFoot(MOUTH) - 0.6, k * (MOUTH - 0.1)], [INNER, archFoot(MOUTH) - 0.6, k * (MOUTH - 0.1)]], [0, 0, -k]);
  }
  // Purlins across the sheets, square to the arches.
  if (detail > 2)
    for (const k of [-1, 1])
      for (const i of range(19)) {
        const d = -MOUTH + 12 * i;
        strut(o, 'paint', [k * (ARCH + 7), lerp(archFoot(d) - 0.6, edgeTop(d) - 0.5, (ARCH + 7 - INNER) / (reach(d) - INNER)) + 0.2, d], [k * reach(d), edgeTop(d) - 0.3, d], 0.34, STEEL);
      }
}

/** One of the two arches: a three-chord truss that runs down to paired feet outside the bowl. */
function arch(out, k, detail) {
  const o = placed(out, { x: CX + k * ARCH, z: CZ });
  const n = pick(detail, 6, 8, 16, 24);
  const T = (i) => { const d = -TIP + (2 * TIP * i) / n; return [0, archTop(d), d]; };
  const B = (i, s) => { const d = -TIP + (2 * TIP * i) / n; const end = i <= 0 || i >= n; const w = end ? 0 : 7.2 * Math.min(1, (TIP - Math.abs(d)) / 30 + 0.35); return [s * w, end ? archTop(d) : Math.min(archFoot(d), archTop(d) - 1.5), d]; };
  for (const i of range(n)) {
    strut(o, 'paint', T(i), T(i + 1), pick(detail, 3.4, 2.4, 1.8, 1.5), CHORD);
    if (detail < 1) continue;
    for (const s of [-1, 1]) strut(o, 'paint', B(i, s), B(i + 1, s), pick(detail, 0, 1.4, 1.1, 0.9), CHORD);
    if (detail < 1) continue;
    // The top chord stands over the middle of each bay of the bottom chords.
    const mid = T(i + 0.5);
    for (const s of [-1, 1]) {
      const thin = pick(detail, 0, 0.8, 0.55, 0.42);
      if (i > 0) strut(o, 'paint', B(i, s), mid, thin, STEEL);
      if (i < n - 1) strut(o, 'paint', mid, B(i + 1, s), thin, STEEL);
    }
    if (detail > 1 && i > 0) strut(o, 'paint', B(i, -1), B(i, 1), 0.4, STEEL);
  }
  for (const e of [-1, 1]) {
    const tip = [0, archTop(TIP), e * TIP];
    for (const s of [-1, 1]) strut(o, 'paint', tip, [s * 4.2, -1, e * 158.5], pick(detail, 2, 1.8, 1.6, 1.4), CHORD);
    block(o, 'panel', -6.4, e * 158 - 3, 6.4, e * 158 + 3, -1.6, 0.9, CONCRETE);
  }
}

/** The curved truss round the edge of the roof with the sheeting behind it. */
function edge(out, S, detail) {
  const N = S.length;
  const long = (s, e) => detail < 1 || Math.max(Math.abs(s.d), Math.abs(e.d)) < 118;
  hoops(out, S, [[-4.4, (s) => s.foot - 0.4], [-4.2, (s) => s.top - 0.7, INFILL]], onSkin, 'panel', long);
  hoops(out, S, [[-4.6, (s) => s.top - 1], [-4.8, (s) => s.foot - 0.4, CEIL]], onSkin, 'sheet', long);
  // The gutter over the joint of the sheets and that wall.
  if (detail > 0) hoops(out, S, [[-3.9, (s) => s.top - 1], [-3.9, (s) => s.top - 0.28, STEEL], [-6.2, (s) => s.top - 0.28, STEEL]], onSkin, 'paint');
  const band = pick(detail, 1.6, 1.3, 0, 0);
  if (band) {
    // From afar the chords are plain bands, the bracing one zigzag.
    hoops(out, S, [[0, (s) => s.top - band], [0, (s) => s.top, CHORD], [-4.2, (s) => s.top - 0.4, STEEL]], onSkin, 'paint');
    hoops(out, S, [[-4.4, (s) => s.foot - 0.2], [-1.6, (s) => s.foot - 0.2, UNDER], [-1.6, (s) => s.foot + band, CHORD], [-4.3, (s) => s.foot + band, STEEL]], onSkin, 'paint');
    if (detail) for (let i = 0; i < N; i++) strut(out, 'paint', i % 2 ? onSkin(S[i], [0, S[i].top - 0.6]) : onSkin(S[i], [-1.6, S[i].foot + 0.4]), i % 2 ? onSkin(S[(i + 1) % N], [-1.6, S[(i + 1) % N].foot + 0.4]) : onSkin(S[(i + 1) % N], [0, S[(i + 1) % N].top - 0.6]), 0.8, STEEL);
    return;
  }
  for (let i = 0; i < N; i++) {
    const [s, e] = [S[i], S[(i + 1) % N]];
    const [T, U, B, C] = [skin(s, 0, s.top), skin(e, 0, e.top), skin(s, -1.8, s.foot), skin(e, -1.8, e.foot)];
    strut(out, 'paint', T, U, 0.85, CHORD);
    strut(out, 'paint', B, C, 0.75, CHORD);
    strut(out, 'paint', B, T, 0.42, STEEL);
    strut(out, 'paint', B, U, 0.36, STEEL);
    if (detail > 2) strut(out, 'paint', T, C, 0.36, STEEL);
    strut(out, 'paint', T, skin(s, -4.2, s.top - 0.5), 0.36, STEEL);
    if (detail > 2) strut(out, 'paint', B, skin(s, -4.4, s.foot + 0.2), 0.36, STEEL);
  }
}

// ------------------------------------------------------------------------------------ the outside

const FRONT = 50;
function outside(out, S, detail) {
  const N = S.length;
  const front = (s, e) => Math.abs(s.d + e.d) / 2 < FRONT && s.side > 0.4;
  const mid = (s, e) => Math.abs(s.d + e.d) / 2 < 96;
  const tint = (s) => (detail > 1 && s.i % 6 < 2 ? PANEL2 : PANEL);
  // The metal walls, dark at their foot, and the glazed concourse set back under the louvres.
  hoops(out, S, [[(s) => s.wall, -1.4], [(s) => s.wall, 1.6, BASE], [(s) => s.wall, (s) => s.wallTop, tint]], onSkin, 'panel', (s, e) => detail < 2 || !front(s, e));
  if (detail > 1) hoops(out, S, [[(s) => s.wall - 1.5, -1.4], [(s) => s.wall - 1.5, 4.4, BASE, 'panel'], [(s) => s.wall, 4.4, FLOOR, 'panel'], [(s) => s.wall, 5.2, WHITE, 'panel'], [(s) => s.wall - 1.5, 5.2, FLOOR, 'panel'], [(s) => s.wall - 1.5, 12.6, GLASS], [(s) => s.wall, 12.6, UNDER, 'panel'], [(s) => s.wall, 24.6, PANEL, 'panel']], onSkin, 'dark', front);
  // The underside of the upper stand, leaning out over the walls up to the edge truss.
  hoops(out, S, [[(s) => s.wall - 0.2, (s) => s.wallTop], [(s) => lerp(s.wall, -4.6, s.side), (s) => s.wallTop, FLOOR], [-4.5, (s) => s.foot - 0.4, UNDER]].slice(detail > 1 ? 1 : 0).map((p, i) => (detail > 1 && !i ? [(s) => s.wall - 0.2 + s.side, (s) => s.wallTop] : p)), onSkin, 'panel');
  if (detail < 1) return;
  // The louvred box on each long side.
  const box = [[(s) => s.wall - 0.1, 12.8], [(s) => s.wall + 4.6, 12.8, UNDER], [(s) => s.wall + 4.6, 24.8, detail > 1 ? RAKER : LOUVRE], [(s) => s.wall - 0.1, 24.8, FLOOR]];
  hoops(out, S, box, onSkin, 'panel', front);
  for (const k of [-1, 1]) {
    const list = S.filter((s, i) => Math.sign(s.out[0]) === k && (front(s, S[(i + 1) % N]) || front(S[(i + N - 1) % N], s)));
    list.sort((a, b) => a.d - b.d);
    for (const [s, dir] of [[list[0], -1], [list.at(-1), 1]]) {
      const P = (d, y) => skin(s, d, y);
      face(out, 'panel', [P(s.wall - 0.1, 12.8), P(s.wall + 4.6, 12.8), P(s.wall + 4.6, 24.8), P(s.wall - 0.1, 24.8)], [-k * s.out[1] * dir * Math.sign(s.d || 1), 0, dir], LOUVRE);
    }
    if (detail > 1) {
      // Tall blades turned half open, one behind the other along the front.
      const t0 = Math.asin(list[0].d / RIM),
        t1 = Math.asin(list.at(-1).d / RIM),
        n = detail > 2 ? 40 : 20;
      const at = (t, d, y) => { const c = k * Math.cos(t), s = Math.sin(t), wall = -7.5 - 8 * c * c; return [CX + c * (RIM + wall + d), y, CZ + s * (RIM + wall + d)]; };
      const step = (t1 - t0) / n;
      for (const i of range(n)) {
        const [a, b] = [t0 + step * (i + 0.1), t0 + step * (i + 0.72)];
        const P = [at(a, 4.75, 12.4), at(b, 6.3, 12.4), at(b, 6.3, 25.4), at(a, 4.75, 25.4)];
        const nx = [P[1][2] - P[0][2], 0, -(P[1][0] - P[0][0])];
        face(out, 'panel', P, nx[0] * k > 0 ? nx : nx.map((v) => -v), LOUVRE);
        face(out, 'panel', P.map((p, q) => (q === 0 || q === 3 ? at(a, 4.65, p[1]) : at(b + step * 0.03, 6.15, p[1]))), nx[0] * k > 0 ? nx.map((v) => -v) : nx, PANEL2);
      }
      // Round columns under the box.
      for (const i of range(9)) post(placed(out, { x: at(lerp(t0, t1, (i + 0.5) / 9), 3, 0)[0], z: at(lerp(t0, t1, (i + 0.5) / 9), 3, 0)[2] }), detail > 2 ? 10 : 6);
    }
    // The ticket canopy: a long curved roof on slender posts.
    const near = S.filter((s, i) => Math.sign(s.out[0]) === k && Math.abs(s.d) < 57);
    near.sort((a, b) => a.d - b.d);
    for (const i of range(near.length - 1)) {
      const [s, e] = [near[i], near[i + 1]];
      const q = (p0, p1, dir, slot, color) => face(out, slot, [skin(s, ...p0), skin(e, ...p0), skin(e, ...p1), skin(s, ...p1)], dir, color);
      q([-5, 4.6], [8, 5.4], UP, 'sheet', CANOPY);
      q([-5, 4.4], [8, 5.2], [0, -1, 0], 'sheet', DISH2);
      q([8, 5.15], [8, 5.45], [s.out[0], 0, s.out[1]], 'sheet', WHITE);
      q([-5, 4.35], [-5, 4.65], [-s.out[0], 0, -s.out[1]], 'sheet', WHITE);
      if (detail > 1) strut(out, 'paint', skin(s, 5.5, 0), skin(s, 5.5, 5.1), 0.3, STEEL);
    }
    for (const [s, dir] of [[near[0], -1], [near.at(-1), 1]]) face(out, 'sheet', [skin(s, -5, 4.35), skin(s, 8, 5.15), skin(s, 8, 5.45), skin(s, -5, 4.65)], [0, 0, dir], WHITE);
  }
  if (detail < 2) return;
  // A row of windows under the foot of the upper stand, and the struts that carry the roof edge.
  const ends = (s, e) => mid(s, e) && !front(s, e) && Math.min(s.wallTop, e.wallTop) > 20;
  hoops(out, S, [[(s) => s.wall, 20.4], [(s) => s.wall + 1.5, 20.4, UNDER], [(s) => s.wall + 1.5, 21, WHITE], [(s) => s.wall + 1.45, 23.2, GLASS, 'dark'], [(s) => s.wall + 1.5, 24.4, WHITE], [(s) => s.wall, 24.6, FLOOR]], onSkin, 'panel', ends);
  const every = detail > 2 ? 2 : 1;
  for (let i = 0; i < N; i += every) {
    const s = S[i];
    if (s.foot < 27.5) continue;
    const base = skin(s, s.wall + 1.2, 24.6);
    for (const j of detail > 2 ? [-1, 1] : [1]) {
      const e = S[(i + j + N) % N];
      strut(out, 'paint', base, skin(e, -2, e.foot), 0.62, STEEL);
    }
    if (detail > 2) strut(out, 'paint', base, skin(s, lerp(s.wall, -4.5, 0.55), lerp(24.6, s.foot, 0.5)), 0.5, STEEL);
    if (detail > 2) {
      // The beams under the seats.
      const P = (d, y, w) => { const p = skin(s, d, y); return [p[0] - s.out[1] * w, y, p[2] + s.out[0] * w]; };
      const [a, b] = [[s.wall + s.side + 0.1, 24.4], [-4.4, s.foot - 0.6]];
      for (const w of [-1, 1]) face(out, 'panel', [P(...a, w * 0.35), P(...b, w * 0.35), P(b[0] - 0.4, b[1] + 0.9, w * 0.35), P(a[0] - 0.8, a[1] + 1, w * 0.35)], [-s.out[1] * w, 0, s.out[0] * w], CONCRETE);
      face(out, 'panel', [P(a[0] + 0.35, a[1] - 0.3, -0.35), P(a[0] + 0.35, a[1] - 0.3, 0.35), P(b[0] + 0.35, b[1] - 0.3, 0.35), P(b[0] + 0.35, b[1] - 0.3, -0.35)], [s.out[0], -0.6, s.out[1]], CONCRETE);
    }
  }
  function post(o, n) {
    const ring = range(n).map((i) => [0.75 * Math.cos((i * 2 * Math.PI) / n), 0.75 * Math.sin((i * 2 * Math.PI) / n)]);
    sweep(o, 'panel', outwardRing(ring), [[0, -1], [0, 12.9, CONCRETE]], CONCRETE);
  }
}

/** The kiosks between the towers and the ends, on their mapped plans. */
const KIOSKS = [
  [[-104, 89.5], [-113.6, 98.3], [-103.6, 108.8], [-88.6, 120.5], [-75.7, 127.6], [-69.4, 116.6], [-80.7, 109.6], [-94.2, 99.8]],
  [[74.6, 118], [79.9, 128.5], [94.5, 119.7], [110.2, 108.2], [119.6, 99.6], [110.3, 90.2], [102, 98.7], [85.6, 110.9]],
  [[75.7, -142.2], [81.7, -152.8], [92.6, -146.6], [103.2, -138.6], [115.8, -126.9], [118.9, -123.5], [111.1, -115.2], [101.5, -125], [85.1, -137.4]],
  [[-112.7, -124.6], [-104.6, -114.3], [-94.4, -125.9], [-78.9, -137.9], [-68.9, -143.6], [-73.9, -153.5], [-84, -147.9], [-103.4, -133.5]],
];
function kiosks(out, detail) {
  for (const plan of KIOSKS) {
    const path = outwardRing(plan);
    if (detail > 1) sweep(out, 'panel', offset(path, -2.2), [[0, -1.2], [0, 4.6, PANEL2]], PANEL2);
    extrude(out, 'sheet', path, detail > 1 ? 4.5 : -1, 5, CANOPY, { top: true, bottom: detail > 1 });
  }
}

/** A ramp tower: the spiral behind its parapets, the drum and the dish over it, and the bridges to the bowl. */
function tower(out, [x, z], detail) {
  const o = placed(out, { x, z });
  const n = pick(detail, 6, 8, 16, 24);
  const P = (r, t, y) => [r * Math.cos(t), y, r * Math.sin(t)];
  const drum = (r, y, Y, color, slot = 'panel', inside = false) => {
    for (const i of range(n)) {
      const [a, b] = [(i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n];
      quad4(o, slot, ...(inside ? [P(r, a, y), P(r, b, y), P(r, b, Y), P(r, a, Y)] : [P(r, b, y), P(r, a, y), P(r, a, Y), P(r, b, Y)]), typeof color === 'function' ? color(i) : color);
    }
  };
  const plate = (r0, y0, r1, y1, color, up = true, slot = 'sheet') => {
    for (const i of range(n)) {
      const [a, b] = [(i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n];
      const q = r0 < 0.1 ? [P(0, 0, y0), P(r1, b, y1), P(r1, a, y1)] : [P(r0, a, y0), P(r0, b, y0), P(r1, b, y1), P(r1, a, y1)];
      face(o, slot, q, [0, up ? 1 : -1, 0], typeof color === 'function' ? color(i) : color);
    }
  };
  if (detail < 1) {
    drum(17.4, -1.2, 24.6, PARAPET);
    plate(0, 24.6, 17.4, 24.6, FLOOR, true, 'panel');
    drum(7.2, 24.6, 37.6, PANEL2);
    plate(0, 37.6, 7.2, 37.6, FLOOR, true, 'panel');
    plate(7.2, 29.4, 18.4, 31, DISH);
    return;
  }
  drum(17.3, -1.2, 5, (i) => (detail > 1 && i % 2 ? PANEL2 : PARAPET));
  drum(9.6, 0, 25, detail > 1 ? RAKER : BLACK, 'dark');
  if (detail < 2) {
    plate(9.6, 5, 17.3, 5, FLOOR, true, 'panel');
    for (const y of [9.4, 16.2, 23.2]) {
      drum(17.5, y - 0.5, y + 1.6, PARAPET);
      plate(9.6, y - 0.1, 17.5, y - 0.1, FLOOR, true, 'panel');
      plate(9.6, y - 0.5, 17.5, y - 0.5, UNDER, false, 'panel');
    }
  } else {
    // The spiral: five turns from the paving to the top concourse.
    const turns = 4.78,
      m = Math.round(n * turns),
      rise = 23.3 / m;
    for (const i of range(m)) {
      const [a, b] = [(i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n],
        [y, Y] = [i * rise, (i + 1) * rise];
      quad4(o, 'panel', P(17.5, b, Y - 0.5), P(17.5, a, y - 0.5), P(17.5, a, y + 1.5), P(17.5, b, Y + 1.5), i % 2 && detail > 2 ? PANEL2 : PARAPET);
      quad4(o, 'panel', P(17.2, a, y), P(17.2, b, Y), P(17.2, b, Y + 1.5), P(17.2, a, y + 1.5), PARAPET);
      face(o, 'panel', [P(17.2, a, y + 1.5), P(17.5, a, y + 1.5), P(17.5, b, Y + 1.5), P(17.2, b, Y + 1.5)], UP, WHITE);
      face(o, 'panel', [P(9.6, a, y), P(17.3, a, y), P(17.3, b, Y), P(9.6, b, Y)], UP, FLOOR);
      if (y > 3) face(o, 'panel', [P(9.6, a, y - 0.5), P(17.5, a, y - 0.5), P(17.5, b, Y - 0.5), P(9.6, b, Y - 0.5)], [0, -1, 0], UNDER);
    }
    for (const i of range(detail > 2 ? 12 : 8)) {
      const t = (i * 2 * Math.PI) / (detail > 2 ? 12 : 8) + 0.13;
      strut(o, 'panel', P(16.4, t, 4), P(16.4, t, 19 + (((t / (2 * Math.PI)) * n) % n) * rise - 0.6), 0.62, CONCRETE);
    }
  }
  // The drum with the dish round it.
  if (detail > 1) {
    drum(8.4, 24.6, 27.6, CONCRETE);
    plate(7.2, 27.6, 8.4, 27.6, FLOOR, true, 'panel');
  }
  drum(7.2, detail > 1 ? 27.6 : 24.8, 37.8, PANEL2);
  if (detail > 1) {
    drum(6.9, 33, 37.8, UNDER, 'panel', true);
    plate(6.9, 37.8, 7.2, 37.8, WHITE, true, 'panel');
  }
  plate(0, detail > 1 ? 33 : 37.6, detail > 1 ? 6.9 : 7.2, detail > 1 ? 33 : 37.6, FLOOR, true, 'panel');
  plate(0, 24.9, 9.6, 24.9, FLOOR, true, 'panel');
  plate(7.2, 29.3, 18.4, 31.2, (i) => (i % 2 ? DISH : DISH2));
  plate(7.2, 29, 18.4, 30.9, (i) => (i % 2 ? DISH2 : DISH), false);
  if (detail > 1) drum(18.4, 30.9, 31.2, WHITE, 'sheet');
  if (detail > 2) for (const i of range(12)) strut(o, 'paint', P(7.2, (i * Math.PI) / 6, 36.6), P(15, (i * Math.PI) / 6, 30.7), 0.24, STEEL);
  // Bridges to the bowl.
  const l = Math.hypot(x - CX, z - CZ),
    dir = [(CX - x) / l, (CZ - z) / l];
  const b = placed(out, { x, z, turn: (Math.atan2(dir[0], dir[1]) * 180) / Math.PI });
  const far = l - (RIM - 7.5 - 8 * Math.pow((x - CX) / l, 2)) + 0.5;
  for (const y of [9.2, 14, 18.8]) block(b, 'panel', -3, 16, 3, far, y - 0.6, y + 1.4, PARAPET, { bottom: true, topColor: FLOOR });
}
const TOWERS = [[135.5, 75.4], [135.7, -101], [-128.2, 77], [-128.2, -97]];

function whole(out, detail) {
  const S = stations(pick(detail, 16, 32, 48, 96));
  stands(out, S, detail);
  field(out, S, detail);
  outside(out, S, detail);
  edge(out, S, detail);
  roof(out, S, detail);
  for (const k of [-1, 1]) arch(out, k, detail);
  for (const t of TOWERS) tower(out, t, detail);
  if (detail > 0) kiosks(out, detail);
}
export const raw = {
  skyline: (out) => whole(out, 0),
  district: (out) => whole(out, 1),
  street: (out) => whole(out, 2),
  closeup: (out) => whole(out, 3),
};
const over = ['dark', 'paint', 'sheet', 'panel', 'grass'];
/** Hands `out` on with the risers of the stands facing the field: under the roof the mending of the faces turned a few of them round. */
function toPitch(out) {
  const risers = [SEA_RISER, BLUE_RISER];
  const turn = (method) => (slot, ref, points, normal, uv, color, ...more) => {
    const [x, z] = [0, 2].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
    const away = risers.includes(color) && normal[0] * (x - CX) + normal[2] * (z - CZ) > 0;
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
