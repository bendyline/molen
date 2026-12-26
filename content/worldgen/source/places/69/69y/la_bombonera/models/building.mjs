/**
 * Estadio Alberto J. Armando, La Bombonera (Viktor Sulcic, Jose Luis Delpini and Raul Bes, 1940; third tier 1953; the box
 * stand of 1996): three steep tiers stacked round three sides of the pitch, so close that the upper ones hang over the
 * lower, and on the fourth side, along the street Del Valle Iberlucea, only a thin stand of boxes between two towers with
 * lattice masts. Blue, with a yellow middle tier and a yellow belt round the open concrete frame outside.
 *
 * Frame (footprint.json): +X along the pitch to Brandsen street (south-south-east), -Z to the boxes, +Z to the railway. The model
 * is drawn about the middle of the pitch, three metres from the anchor; Y = 0 is the ground, the grass stands 0.35 m higher.
 * Plan and heights from four drone photographs whose cameras were fitted to the markings of the pitch.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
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
  paint: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const BLUE = rgb('2b4f86'),
  DEEP = rgb('24406e'),
  NAVY = rgb('142647'),
  SEAT = rgb('3f669c'),
  RISER = rgb('2e5085'),
  AISLE = rgb('5b7fb6'),
  DECK = rgb('5f80b0');
const GOLD = rgb('e8b30c'),
  AMBER = rgb('c99708'),
  OCHRE = rgb('f0bf24');
const WHITE = rgb('e4e6e4'),
  PALE = rgb('b9c1c9'),
  STEEL = rgb('9aa3ab'),
  BLACK = rgb('15181c'),
  PANE = rgb('252d38'),
  PANES = rgb('aab7c4');
const LAWN = rgb('557336'),
  MOWN = rgb('4b6930'),
  EDGE = rgb('5d7038'),
  CLAY = rgb('7a7258');

const Y0 = 0.35;
const RIM = 32.2;

// ------------------------------------------------------------------------------------ the horseshoe

/** From the boxes round the far side and back: front of the lower tier, rim of the outer wall, how far the wall below steps in. */
const LINE = [
  [-56.2, -35.4, -97.2, -42.8, 0.7],
  [-60.4, -20, -100, -20, 2.8],
  [-61, 0, -100.4, 0, 3.1],
  [-59.8, 16, -99.2, 22, 3.1],
  [-57.5, 29, -96.6, 41, 3],
  [-54.5, 35.8, -92.5, 58, 3],
  [-47.5, 38.7, -84.5, 70, 3.2],
  [-38, 40.2, -70, 78, 4],
  [-24, 41.6, -45, 82, 4.4],
  [-8, 42.4, -20, 83.5, 4.6],
  [10, 42.2, 8, 83.7, 4.6],
  [25, 41, 34, 82.4, 4.4],
  [38, 39.5, 59, 80, 4],
  [47.5, 37.8, 75, 76.8, 3.6],
  [54.5, 35.5, 86, 69, 3.2],
  [57.3, 26, 93.2, 55, 3],
  [59, 14, 96.2, 36, 3],
  [59.5, 0, 97.4, 10, 3.1],
  [59.3, -14, 97.2, -12, 2.8],
  [56, -35.4, 95.6, -42.5, 0.7],
];
/** `n + 1` stations at equal steps along the rim, with the way out at each. */
function stations(n) {
  const at = (t) => {
    const i = Math.min(LINE.length - 2, Math.floor(t)),
      f = t - i;
    const P = [LINE[Math.max(0, i - 1)], LINE[i], LINE[i + 1], LINE[Math.min(LINE.length - 1, i + 2)]];
    return P[1].map((b, k) => {
      const [a, c, d] = [P[0][k], P[2][k], P[3][k]];
      return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
    });
  };
  const fine = range((LINE.length - 1) * 12 + 1).map((k) => at(k / 12));
  const run = [0];
  for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + Math.hypot(fine[i][2] - fine[i - 1][2], fine[i][3] - fine[i - 1][3]));
  const list = range(n + 1).map((k) => {
    const want = (run.at(-1) * k) / n;
    let i = 1;
    while (i < run.length - 1 && run[i] < want) i++;
    const f = (want - run[i - 1]) / (run[i] - run[i - 1]);
    return at((i - 1 + f) / 12);
  });
  return list.map((p, k) => {
    const [a, b] = [list[Math.max(0, k - 1)], list[Math.min(n, k + 1)]];
    const [dx, dz] = [b[2] - a[2], b[3] - a[3]],
      l = Math.hypot(dx, dz);
    return { front: [p[0], p[1]], rim: [p[2], p[3]], step: p[4], out: [-dz / l, dx / l] };
  });
}
/** A point of the section: `f` from the pitch (0) to the rim (1). */
const cut = (s, f, y) => [s.front[0] + (s.rim[0] - s.front[0]) * f, y, s.front[1] + (s.rim[1] - s.front[1]) * f];
/** A point of the outer wall: `d` meters out from the rim plus `k` times the step of the wall below. */
const skin = (s, d, y, k = 0) => [s.rim[0] + s.out[0] * (d - k * s.step), y, s.rim[1] + s.out[1] * (d - k * s.step)];

/** Joins the section points of neighbouring stations: [[f, y, color, slot], ...], each color for the face that ends there. */
function ringOf(out, S, profile, place, slot) {
  for (let i = 0; i + 1 < S.length; i++)
    for (let j = 1; j < profile.length; j++) {
      const [p, q] = [profile[j - 1], profile[j]];
      if (!q[2]) continue;
      quad4(out, q[3] || slot, place(S[i + 1], p), place(S[i], p), place(S[i], q), place(S[i + 1], q), q[2]);
    }
}
const onCut = (s, p) => cut(s, p[0], p[1]);
const onSkin = (s, p) => skin(s, p[0], p[1], p[4] ?? 0);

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
const LOW = [0.005, 1.1, 0.335, 7.6],
  MIDDLE = [0.335, 8.2, 0.6, 18.4],
  HIGH = [0.57, 19.9, 0.86, 30.4];

function tiers(out, S, detail) {
  const n = pick(detail, 1, 1, 5, 17),
    m = pick(detail, 1, 1, 6, 20),
    h = pick(detail, 1, 1, 6, 22);
  const low = [[0, -0.3], [0, 1.1, DEEP], ...rows(...LOW, n, SEAT, RISER)];
  ringOf(out, S, low, onCut, 'seats');
  ringOf(out, S, [[0.335, 7.5], [0.32, 7.5, NAVY], [0.32, 8.9, OCHRE], [0.335, 8.9, OCHRE], [0.335, 8.2, AMBER], ...rows(...MIDDLE, m, GOLD, AMBER), [0.6, 19.2, NAVY], [0.555, 19.2, NAVY], [0.555, 20.8, BLUE], [0.57, 20.8, AISLE], [0.57, 19.9, DEEP], ...rows(...HIGH, h, SEAT, RISER)], onCut, 'seats');
  // The gangway behind the last row and the rim's own parapet.
  ringOf(out, S, [[0.86, 30.4], [0.86, 31.2, DEEP], [0.875, 31.2, AISLE], [0.875, 30.5, DEEP], [0.985, 30.5, DECK], [0.985, RIM, DEEP], [1, RIM, DECK]], onCut, 'paint');
  if (detail < 2) return;
  for (let i = 1; i + 1 < S.length; i++) {
    const s = S[i],
      e = S[i + 1];
    const lie = (f0, y0, f1, y1, w, color) => {
      const lift = detail > 2 ? 0.62 : 0.9;
      const side = (f, y, k) => {
        const p = cut(s, f, y + lift),
          q = cut(e, f, y + lift);
        const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
        return [p[0] + ((q[0] - p[0]) / l) * w * k, y + lift, p[2] + ((q[2] - p[2]) / l) * w * k];
      };
      face(out, 'seats', [side(f0, y0, -0.5), side(f0, y0, 0.5), side(f1, y1, 0.5), side(f1, y1, -0.5)], UP, color);
      return side;
    };
    if (i % 2 === 0) lie(...LOW, detail > 2 ? 0.8 : 1.2, AISLE);
    if (i % 3 === 0) lie(...MIDDLE, detail > 2 ? 0.8 : 1.2, AMBER);
    if (i % 3 === 1) lie(...HIGH, detail > 2 ? 0.8 : 1.2, AISLE);
    // Doorways in the upper tier.
    if (i % 3 === 1) {
      const [f0, f1] = [0.7, 0.745],
        y = HIGH[1] + ((HIGH[3] - HIGH[1]) * (f0 - HIGH[0])) / (HIGH[2] - HIGH[0]);
      const side = (f, v, k) => {
        const p = cut(s, f, v),
          q = cut(e, f, v),
          l = Math.hypot(q[0] - p[0], q[2] - p[2]);
        return [p[0] + ((q[0] - p[0]) / l) * k, v, p[2] + ((q[2] - p[2]) / l) * k];
      };
      const [a, b] = [0.6, 3];
      const top = y + 2.3;
      face(out, 'seats', [side(f0, y - 0.4, a), side(f0, y - 0.4, b), side(f0, top, b), side(f0, top, a)], [-s.out[0], 0, -s.out[1]], NAVY);
      face(out, 'seats', [side(f0, top, a), side(f0, top, b), side(f1 + 0.02, top + 0.3, b), side(f1 + 0.02, top + 0.3, a)], UP, BLUE);
      for (const k of [a, b]) face(out, 'seats', [side(f0, y - 0.4, k), side(f0, top, k), side(f1 + 0.02, top + 0.3, k)], [(k === a ? -1 : 1) * -s.out[1], 0, (k === a ? -1 : 1) * s.out[0]], WHITE);
    }
  }
  // The fence at the pitch.
  const line = S.map((s) => cut(s, 0.012, 0));
  if (detail > 2)
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      strut(out, 'metal', [a[0], 1, a[2]], [a[0], 3.7, a[2]], 0.22, DEEP);
      strut(out, 'metal', [a[0], 3.6, a[2]], [b[0], 3.6, b[2]], 0.2, DEEP);
    }
}

/** The closed ends of the horseshoe beside the boxes. */
function ends(out, S) {
  for (const [s, way] of [[S[0], -1], [S.at(-1), -1]]) {
    const P = (f, y) => cut(s, f, y);
    const poly = (list, color, slot = 'paint') => face(out, slot, list.map(([f, y]) => P(f, y)), [0, 0, way], color);
    poly([[0, -1.2], [0, 1.1], [0.335, 7.6], [0.335, -1.2]], BLUE);
    poly([[0.335, -1.2], [0.335, 11], [0.985, 11], [0.985, -1.2]], BLUE);
    poly([[0.32, 7.5], [0.32, 8.9], [0.335, 8.9], [0.355, 11], [0.335, 11], [0.335, 7.5]], GOLD);
    poly([[0.355, 11], [0.6, 20.6], [0.62, 21.8], [1, 21.8], [1, 11]], GOLD);
    poly([[0.555, 19.2], [0.555, 20.8], [0.57, 20.8], [0.61, 21.8], [0.64, 21.8], [0.6, 19.2]], BLUE);
    poly([[0.6, 21.8], [0.86, 31.3], [0.875, 31.3], [1, 31.3], [1, 21.8]], BLUE);
    poly([[0.985, 31.3], [0.985, RIM], [1, RIM], [1, 31.3]], BLUE);
  }
}

// ------------------------------------------------------------------------------------ the outer frame

function frame(out, S, detail) {
  if (detail < 1) return ringOf(out, S, [[0, -1.2, 0, 0, 1], [0, 11, BLUE, 0, 1], [0, 19.4, NAVY], [0, 21.8, GOLD], [0, RIM, BLUE]], onSkin, 'paint');
  // Behind everything: the wall below, a low yellow wall, the dark of the open storeys.
  ringOf(out, S, [[0, -1.2, 0, 0, 1], [0, 11, BLUE, 0, 1], [0.12, 11, GOLD, 0, 1], [0.12, 13.4, GOLD, 0, 1], [-0.1, 13.4, GOLD, 0, 1], [-1.3, 19.7, NAVY], [-1.3, 30, NAVY]], onSkin, 'paint');
  // The belts, each with its soffit and ledge.
  for (const [y, Y, d, color, edge] of [[19.5, 21.8, 0, GOLD, OCHRE], [25, 27.3, -0.25, BLUE, DECK], [29.6, RIM, 0, BLUE, DECK]]) ringOf(out, S, [[-1.3, y], [d, y, DEEP], [d, Y, color], ...(Y < RIM ? [[-1.3, Y, edge]] : [])], onSkin, 'paint');
  if (detail > 1) ringOf(out, S, [[-0.7, 21.8], [-0.7, 23, DEEP], [-1.3, 23, DEEP]], onSkin, 'paint');
  const w = 0.45;
  for (let i = 0; i < S.length; i++) {
    const s = S[i];
    const F = { P: (u, y, d, k = 0) => skinAt(s, u, y, d, k), normal: s.out };
    // The column: straight above, bending in through the yellow zone, straight down to the pavement.
    const line = detail > 2 ? [[1, -1.2], [1, 11], [0.86, 12.6], [0.5, 15.4], [0.16, 18], [0, 19.6], [0, 21.8], [0, RIM - 0.2]] : [[1, -1.2], [1, 11], [0.35, 16.6], [0, 19.6], [0, 21.8], [0, RIM - 0.2]];
    for (let j = 0; j + 1 < line.length; j++) {
      const [[k, y], [K, Y]] = [line[j], line[j + 1]];
      const color = Y <= 11 ? DEEP : Y <= 21.8 ? OCHRE : BLUE;
      quad4(out, 'paint', F.P(-w, y, 0.4, k), F.P(w, y, 0.4, k), F.P(w, Y, 0.4, K), F.P(-w, Y, 0.4, K), color);
      const deep = Y <= 11 ? 0 : -1.25;
      for (const e of [-1, 1]) face(out, 'paint', [F.P(e * w, y, 0.4, k), F.P(e * w, Y, 0.4, K), F.P(e * w, Y, Y <= 11 ? 0 : Y <= 19.6 ? 0.1 : deep, K), F.P(e * w, y, Y <= 11 ? 0 : y < 19.6 ? 0.1 : deep, k)], [-s.out[1] * e, 0, s.out[0] * e], color);
    }
    quad4(out, 'paint', F.P(-w, RIM - 0.2, 0.4), F.P(w, RIM - 0.2, 0.4), F.P(w, RIM - 0.2, 0), F.P(-w, RIM - 0.2, 0), DECK);
    if (i + 1 === S.length || detail < 2) continue;
    storey(out, s, S[i + 1], i / (S.length - 1), detail);
  }
}
const skinAt = (s, u, y, d, k) => {
  const p = skin(s, d, y, k);
  return [p[0] - s.out[1] * u * -1, y, p[2] + s.out[0] * u * -1];
};
/** What fills one bay: windows below, stairs and raking beams in the open storeys. */
function storey(out, s, e, t, detail) {
  const P = (u, y, d, k) => {
    const [a, b] = [skin(s, d, y, k), skin(e, d, y, k)];
    return [b[0] + (a[0] - b[0]) * u, y, b[2] + (a[2] - b[2]) * u];
  };
  const put = (slot, a, b, y, Y, d, k, color) => face(out, slot, [P(a, y, d, k), P(b, y, d, k), P(b, Y, d, k), P(a, Y, d, k)], [s.out[0], 0, s.out[1]], color);
  const round = (t > 0.06 && t < 0.3) || (t > 0.68 && t < 0.8);
  const flank = t > 0.86 || t < 0.06;
  put('glass', 0.12, 0.88, 9.1, 10.2, 0.12, 1, PANES);
  if (!flank) put('glass', 0.14, 0.86, 6.7, 7.5, 0.12, 1, PANES);
  put('paint', 0.18, 0.82, 0, 3.4, 0.12, 1, NAVY);
  if (!flank) put('glass', 0.14, 0.86, 11.9, 12.8, 0.25, 1, PANE);
  if (detail > 2) {
    for (const u of [0.3, 0.5, 0.7]) put('paint', u - 0.02, u + 0.02, 9.1, 10.2, 0.2, 1, DEEP);
    for (const u of [0.31, 0.5, 0.69]) put('paint', u - 0.02, u + 0.02, 11.9, 12.8, 0.3, 1, GOLD);
    for (const u of [0.2, 0.35, 0.5, 0.65, 0.8]) put('paint', u - 0.012, u + 0.012, 23, 25, -0.75, 0, STEEL);
  }
  // Raking beams under the stairs, at the ends and round the corners.
  const rake = (y0, y1, h, a, b, k0, k1, d, color) => {
    const [p, q] = [P(a, y0, d, k0), P(b, y1, d, k1)],
      [r, v] = [P(b, y1 + h, d, k1 - 0.1), P(a, y0 + h, d, k0 - 0.1)];
    face(out, 'paint', [p, q, r, v], [s.out[0], 0, s.out[1]], color);
    if (detail > 2) face(out, 'paint', [v, r, [r[0] - s.out[0] * 0.8, r[1], r[2] - s.out[1] * 0.8], [v[0] - s.out[0] * 0.8, v[1], v[2] - s.out[1] * 0.8]], UP, color === GOLD ? OCHRE : BLUE);
  };
  const turn = Math.floor(t * 50) % 2 ? 1 : 0;
  if (round || flank) {
    rake(13.4, 17.2, 1.5, turn ? 0.06 : 0.94, turn ? 0.94 : 0.06, 0.75, 0.25, 0, GOLD);
    if (detail > 2) rake(16.6, 18.6, 0.9, turn ? 0.94 : 0.06, turn ? 0.06 : 0.94, 0.35, 0.1, -0.1, GOLD);
  }
  if (flank && turn) rake(27.3, 28.8, 0.8, 0.06, 0.94, 0, 0, -0.5, BLUE);
}

/** The canopy over the pavement along the railway, and the lift tower on the corner. */
function foot(out, S, detail) {
  if (detail < 1) return;
  const part = S.slice(Math.round(S.length * 0.24), Math.round(S.length * 0.8));
  if (detail > 1) ringOf(out, part, [[0, 4.4, 0, 0, 1], [1.5, 4.4, PALE, 0, 1], [1.5, 4.65, PALE, 0, 1], [0, 4.65, PALE, 0, 1]], onSkin, 'paint');
  const s = S[Math.round((S.length - 1) * 0.27)];
  const o = placed(out, { x: s.rim[0] + s.out[0] * 0.2, z: s.rim[1] + s.out[1] * 0.2, turn: Math.atan2(s.out[0], s.out[1]) });
  block(o, 'paint', -3.7, -5, 3.7, 3.6, -1.2, 27.8, BLUE, { topColor: DECK });
  block(o, 'paint', -5.1, 0.2, 5.1, 4.8, 9.3, 20.8, DEEP, { bottom: true, topColor: DECK });
  if (detail < 2) return;
  block(o, 'paint', -6, 0, 6, 7.4, 4, 4.6, SEAT, { bottom: true });
  const F = facade([0, 3.6], [1, 0]);
  flat(o, 'glass', F, -1.2, 1.2, 21.6, 24.6, 0.12, PANE);
  flat(o, 'glass', F, -2.4, 2.4, 0, 3.6, 0.12, PANE);
}

// ------------------------------------------------------------------------------------ racks and board

function rack(out, x, y, z, turn, long, detail) {
  if (detail < 1) return;
  const o = placed(out, { x, y, z, turn });
  // Lamps look down to the pitch (-Z here); struts go back to the rim.
  const h = 2.4;
  const box = (slot, d0, d1, y0, y1, a, b, color) => fbox(o, slot, facade([0, 0], [1, 0]), a, b, y0, y1, d0, d1, color, { bottom: true });
  if (detail < 2) return box('metal', -0.5, 0.3, 0, h, -long / 2, long / 2, STEEL);
  for (const y of [0, h / 2, h]) box('metal', -0.35 + y * 0.12, -0.05 + y * 0.12, y, y + 0.25, -long / 2, long / 2, STEEL);
  const n = Math.round(long / (detail > 2 ? 1.6 : 2.6));
  for (const k of range(n)) for (const y of [0.3, 1.5]) box('glass', -0.75 + y * 0.12, -0.3 + y * 0.12, y, y + 0.8, -long / 2 + ((k + 0.2) * long) / n, -long / 2 + ((k + 0.8) * long) / n, WHITE);
  const m = Math.max(2, Math.round(long / 7));
  for (const k of range(m + 1)) {
    const u = -long / 2 + (long * k) / m;
    strut(o, 'metal', [u, 0.4, 0], [u, -5.6, 3.6], 0.35, STEEL);
    if (detail > 2) strut(o, 'metal', [u, h, 0.2], [u, -3.8, 5.2], 0.3, STEEL);
  }
}
function board(out, detail) {
  const [x, z0, z1] = [-96.6, -9.4, 10.6];
  block(out, 'paint', x - 1.6, z0, x + 1.2, z1, 34, 44, BLUE, { bottom: true });
  block(out, 'paint', x - 2.4, z0 + 1.2, x + 0.6, z0 + 5, 22, 34, DEEP);
  block(out, 'paint', x - 2.4, z1 - 5, x + 0.6, z1 - 1.2, 22, 34, DEEP);
  if (detail < 1) return;
  for (const [F, a, b] of [[facade([x + 1.2, 0], [0, -1]), -z1 + 0.6, -z0 - 0.6], [facade([x - 1.6, 0], [0, 1]), z0 + 6, z1 - 6]]) flat(out, 'glass', F, a, b, 37.4, 43.5, 0.15, BLACK);
}

// --------------------------------------------------------------------------------------- the boxes

function boxes(out, detail) {
  const L = 48.4,
    B = -45.2;
  const F = facade([0, B], [1, 0]);
  const G = facade([0, B], [-1, 0]);
  // Body: its street side, the dark front of the galleries, the pale roof.
  quad4(out, 'paint', G.P(-L, -1.2, 0), G.P(L, -1.2, 0), G.P(L, 21, 0), G.P(-L, 21, 0), BLUE);
  const d = (z) => z - B;
  quad4(out, 'glass', F.P(-L, 7.4, d(-41)), F.P(L, 7.4, d(-41)), F.P(L, 21.4, d(-41)), F.P(-L, 21.4, d(-41)), PANE);
  face(out, 'metal', [[-L, 22, -39.6], [L, 22, -39.6], [L, 21.4, B - 0.3], [-L, 21.4, B - 0.3]], UP, WHITE);
  flat(out, 'metal', F, -L, L, 21.2, 22, d(-39.6), PALE);
  face(out, 'metal', [[-L, 21.2, -39.6], [L, 21.2, -39.6], [L, 21.2, -41], [-L, 21.2, -41]], DOWN, STEEL);
  flat(out, 'metal', G, -L, L, 20.8, 21.4, 0.3, PALE);
  // The seats in front between two blue fascias.
  face(out, 'paint', [[-L, 1, -35.7], [L, 1, -35.7], [L, 2.7, -37], [-L, 2.7, -37]], [0, 1, 1], SEAT);
  flat(out, 'paint', F, -L, L, -0.3, 1, d(-35.7), NAVY);
  if (detail < 2) face(out, 'seats', [[-L, 2.7, -37], [L, 2.7, -37], [L, 4.6, -40.4], [-L, 4.6, -40.4]], UP, SEAT);
  else for (const k of range(5)) {
    const [y, z] = [2.3 + k * 0.5, -37 - k * 0.7];
    face(out, 'seats', [[-L, y, z], [L, y, z], [L, y, z - 0.7], [-L, y, z - 0.7]], UP, SEAT);
    flat(out, 'seats', F, -L, L, y - 0.5, y, d(z), RISER);
  }
  flat(out, 'paint', F, -L, L, 4.2, 6.2, d(-40.4), NAVY);
  face(out, 'paint', [[-L, 6, -38.8], [L, 6, -38.8], [L, 8.1, -40.1], [-L, 8.1, -40.1]], [0, 1, 1], SEAT);
  face(out, 'paint', [[-L, 6, -38.8], [L, 6, -38.8], [L, 6, -40.4], [-L, 6, -40.4]], DOWN, NAVY);
  face(out, 'paint', [[-L, 8.1, -40.1], [L, 8.1, -40.1], [L, 8.1, -41], [-L, 8.1, -41]], UP, DEEP);
  if (detail > 0)
    for (const y of [10.6, 14.2, 17.8]) {
      fbox(out, 'paint', F, -L, L, y, y + 0.45, d(-41), d(-40.1), DEEP, { bottom: true });
      if (detail > 1) fbox(out, 'metal', F, -L, L, y + 1.25, y + 1.4, d(-40.3), d(-40.15), STEEL, { bottom: true });
    }
  if (detail > 1) {
    const n = detail > 2 ? 28 : 14;
    for (const k of range(n + 1)) stud(out, 'paint', F, -L + (2 * L * k) / n - 0.14, -L + (2 * L * k) / n + 0.14, 8.1, 21.2, d(-41), d(-40.2), DEEP, { top: false });
    for (const k of range(16)) {
      const u = -L + ((k + 0.5) * 2 * L) / 16;
      for (const y of [3.2, 8, 12, 16]) flat(out, 'glass', G, u - 1.8, u + 1.8, y, y + 1.3, 0.12, PANES);
      stud(out, 'paint', G, u + 2.7, u + 3.2, -1.2, 20.8, 0, 0.3, DEEP, { top: false });
    }
    for (const x of [-24, 0, 24]) block(out, 'metal', x - 1.2, -40.8, x + 1.2, -39.3, 21.6, 24.6, STEEL);
  }
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [L, 58.7] : [-58.7, -L];
    block(out, 'paint', a, B - 0.4, b, -37.8, -1.2, 25, BLUE, { topColor: DECK });
    block(out, 'glass', a + 0.3, -38, b - 0.2, -36.4, 20.2, 25.3, BLACK, { bottom: true, topSlot: 'paint', topColor: DECK });
    if (detail > 0)
      for (const y of [4.6, 7.2, 9.8, 12.4, 15, 17.6]) {
        block(out, 'paint', a + 0.2, -38, b - 0.1, -36.4, y, y + 0.35, SEAT, { bottom: true });
        if (detail > 1) for (const h of [0.7, 1.1]) block(out, 'metal', a + 0.2, -36.6, b - 0.1, -36.42, y + h, y + h + 0.16, SEAT, { bottom: true });
        flat(out, 'glass', facade([0, -37.8], [1, 0]), a + 1.2, b - 1.2, y + 0.4, y + 2.2, 0.1, PANE);
      }
    if (detail > 1) {
      const E = facade([s * 58.7, 0], [0, -s]);
      for (const y of [4, 8, 12, 16, 20]) flat(out, 'paint', E, s > 0 ? 38.6 : -44.8, s > 0 ? 44.8 : -38.6, y, y + 0.5, 0.12, SEAT);
    }
    mast(out, s * 57.4, -40.6, detail);
    // The yellow stair between the tower and the end of the stands.
    const [p, q] = s > 0 ? [58.7, 68] : [-68, -58.7];
    block(out, 'paint', p, -44.4, q, -38.2, -1.2, 6.9, BLUE, { topColor: DECK });
    block(out, 'paint', s > 0 ? 62.6 : -69, -43.8, s > 0 ? 69 : -62.6, -38.6, 6.9, 10.6, GOLD, { topColor: OCHRE });
  }
}
/** A lattice mast with its pointed cap. */
function mast(out, x, z, detail) {
  const r = 1.05,
    top = 43.4;
  if (detail < 2) return turnedMast(out, x, z);
  const foot = 8;
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * r, z + b * r]);
  for (const [a, b] of C) strut(out, 'metal', [a, foot, b], [a, top, b], 0.34, WHITE);
  const n = detail > 2 ? 14 : 7;
  for (const k of range(n))
    for (const i of range(4)) {
      const [p, q] = [C[(i + (k % 2)) % 4], C[(i + 1 - (k % 2) + 4) % 4]];
      const [y, Y] = [25 + ((top - 25) * k) / n, 25 + ((top - 25) * (k + 1)) / n];
      const [A, B] = i % 2 ? [q, p] : [p, q];
      strut(out, 'metal', [A[0], y, A[1]], [B[0], Y, B[1]], 0.24, WHITE);
    }
  lathe(out, 'metal', [x, z], [[top - 0.2, 1.5, 1.5], [50.6, 0.12, 0.12]], 4, PALE);
}
const turnedMast = (out, x, z) => lathe(out, 'metal', [x, z], [[24, 0.9, 0.9], [43.4, 0.9, 0.9], [50.6, 0.1, 0.1]], 3, PALE);

function field(out, detail) {
  const y = 0;
  const S = stations(pick(detail, 8, 12, 25, 50));
  const ring = [...S.map((s) => cut(s, 0.004, 0)).map(([x, , z]) => [x, z]), [58, -36.2], [48.6, -36.2], [-48.6, -36.2], [-58, -36.2]];
  cap(out, 'grass', ring, y - 0.06, detail > 0 ? EDGE : LAWN);
  pitch(out, 105, 67.6, y + 0.02, detail, { grass: LAWN, band: MOWN, line: WHITE, slot: 'grass', goalSlot: 'metal', bands: 18 });
  if (detail > 1) block(out, 'metal', -3, 36.2, 3, 37.6, 0, 1.9, SEAT);
}

function whole(out, detail) {
  const s = placed(out, { x: -3, y: Y0 });
  const S = stations(pick(detail, 14, 25, 50, 50));
  tiers(s, S, detail);
  ends(s, S);
  frame(s, S, detail);
  foot(s, S, detail);
  boxes(s, detail);
  board(s, detail);
  field(s, detail);
  for (const [x, y, z, turn, long] of [[-28, 35.6, 78.6, 0, 24.5], [29, 35.6, 78.4, 0, 24.5], [86.6, 34.8, 45, 1.15, 13], [-89.4, 34.8, 45, -1.15, 13], [89.4, 35.4, -34.6, 1.57, 12], [-91.4, 35.4, -34.6, -1.57, 12]]) rack(s, x, y, z, turn, long, detail);
  block(s, 'metal', -15.2, 78.6, 13, 83.4, RIM - 0.4, 36, PALE, { bottom: detail > 1 });
  if (detail > 1) flat(s, 'glass', facade([0, 78.6], [-1, 0]), -12.4, 14.6, RIM + 0.6, 35.2, 0.12, PANE);
}
export const raw = {
  skyline: (out) => whole(out, 0),
  district: (out) => whole(out, 1),
  street: (out) => whole(out, 2),
  closeup: (out) => whole(out, 3),
};
const over = ['metal', 'paint', 'seats', 'glass', 'grass'];
const level = (build, maxTriangles) => layered(outward(build, { maxTriangles, bowl: true }), { over });
export const buildSkyline = level(raw.skyline, 1000);
export const buildDistrict = level(raw.district, 4000);
export const buildStreet = level(raw.street, 16000);
export const buildCloseup = level(raw.closeup, 64000);
