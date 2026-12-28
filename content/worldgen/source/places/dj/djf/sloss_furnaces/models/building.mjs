/**
 * Sloss Furnaces in Birmingham, Alabama (furnaces of 1927 and 1928 on a site smelting since 1882, cold since 1971, a National Historic
 * Landmark since 1981): two blast furnaces with their skip hoists, downcomers and dust catchers, twelve domed hot blast stoves, ten
 * iron stacks, the brick engine and power houses, rows of boilers, gas washers and mains, two long cast sheds, the stock trestle
 * and the silver SLOSS water tank.
 *
 * Frame (footprint.json): origin in the yard in front of the blowing engine house, +X along the works to the north-east (furnace No. 1),
 * +Z to the south-east (stock trestle and railway), Y above the yard, 189.08 m over the sea. Plan and heights come off the airborne laser
 * survey, members and stages off the measured drawings of HAER AL-3 (1976), colors off open photographs. One recipe draws four
 * levels: 0 skyline, 1 district, 2 street, 3 closeup. Iron, brick, sheet, concrete and glass are its five materials.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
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
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A pierced parapet standing on a wall head, its face `d` out: dark piercings in the front from the street level up. */
function rail(out, F, a, b, y, Y, d, detail, color, dark, { thick = 0.3, slot = 'trim', step = 1.1 } = {}) {
  if (detail < 3) {
    flat(out, slot, F, a, b, y, Y, d, color);
    quad4(out, slot, F.P(b, y, d - thick), F.P(a, y, d - thick), F.P(a, Y, d - thick), F.P(b, Y, d - thick), color);
    quad4(out, slot, F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, d - thick), F.P(a, Y, d - thick), color);
    if (detail < 2) return;
  } else fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const n = Math.max(1, Math.round((b - a) / (detail > 2 ? step : step * 4))),
    s = (b - a) / n,
    h = Y - y;
  for (const i of range(n)) {
    const u = a + s * (i + 0.5);
    if (detail < 3) flat(out, slot, F, u - s * 0.38, u + s * 0.38, y + h * 0.25, Y - h * 0.22, d + 0.05, dark);
    else pane(out, slot, F, [[u - s * 0.36, y + h * 0.5], [u, Y - h * 0.14], [u + s * 0.36, y + h * 0.5], [u, y + h * 0.16]], d + 0.05, dark);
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
export const surfaces = {
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.82, metallic: 0.05 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  sheet: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.8, metallic: 0.05 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const STOVE = { west: [rgb('ad7a64'), rgb('b78a6b')], east: [rgb('956659'), rgb('a87767')] };
const PIPE = rgb('9d6b5e'),
  MAIN = rgb('936257'),
  IRON = rgb('705a52'),
  BLACK = rgb('45403d'),
  GAP = rgb('2e2c2b'),
  YELLOW = rgb('c0a25a'),
  GREEN = rgb('4a8f7a');
const STACK = rgb('7b6e59'),
  STACK2 = rgb('74674f'),
  SOOT = rgb('46413d');
const SILVER = rgb('c3c7c6'),
  LETTER = rgb('4a4038');
const BRICK = rgb('866356'),
  BRICK2 = rgb('7a5b4f'),
  BAND = rgb('937163'),
  CASING = rgb('74635a'),
  STONE = rgb('b0a698');
const GRAY = rgb('a3a8a8'),
  PALE = rgb('cbc4b6'),
  PATCH = rgb('a87c67'),
  PATCH2 = rgb('b08c77'),
  UNDER = rgb('6d6963');
const CONCRETE = rgb('a59d90'),
  FLOOR = rgb('9a9184'),
  PIER = rgb('8f877a');
const PANE = rgb('55616a'),
  BAR = rgb('8b8d88');

/** Stoves: x, z, radius, top of the dome. */
const WEST = [[-39.6, -25.4, 3.25, 26.3], [-27, -25.6, 3.3, 25.4], [-39.9, -10.9, 2.8, 26.5], [-39.9, -4.2, 2.95, 26.4], [-39.7, 2.5, 3.05, 26.7], [-40.1, 10.8, 2.95, 26.8]];
const EAST = [[26.6, -23.9, 3.2, 26.4], [14.5, -25.2, 3.3, 25.8], [26, -10.3, 2.95, 26.6], [25.7, -2.7, 2.95, 26.4], [25.7, 3.7, 2.95, 26.6], [25.6, 12.6, 2.95, 26.7]];
/** Stacks: x, z, radius, top, where the black paint starts. */
const STACKS = [
  [-30.6, 6.9, 1.1, 34.8, 23],
  [-21.9, 7.4, 1.1, 33.4, 24],
  [-12.4, 7.3, 1.1, 33.4, 26],
  [-3.4, 7.2, 1.1, 35.4, 28],
  [5.7, 6.8, 1.1, 33.7, 25],
  [15, 7.4, 1.1, 35.2, 20],
  [-15.9, 30.1, 1.25, 44.7, 37],
  [2.7, 30.1, 1.25, 44.7, 42],
  [-35.8, -18, 1.6, 50.8, 20],
  [21.9, -18, 1.6, 50.8, 20],
];
const FLOORS = 4.4,
  EAVE = 11,
  RIDGE = 16.2;

/** A pipe along points in space: every joint is cut on the plane between its two runs, so all faces are flat. */
function tube(out, slot, pts, r, n, color, { caps = false } = {}) {
  const sub = (a, b) => a.map((v, i) => v - b[i]),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    unit = (a) => a.map((v) => v / Math.hypot(...a)),
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const t = pts.slice(1).map((p, i) => unit(sub(p, pts[i])));
  const u = unit(cross(t[0], Math.abs(t[0][1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])),
    v = cross(t[0], u);
  let last = range(n).map((i) => {
    const a = ((i + 0.5) * 2 * Math.PI) / n;
    return pts[0].map((c, k) => c + r * (u[k] * Math.cos(a) + v[k] * Math.sin(a)));
  });
  const end = (R, dir) => face(out, slot, R, dir, color);
  if (caps) end(last, t[0].map((c) => -c));
  for (let i = 1; i < pts.length; i++) {
    const d = t[i - 1],
      cut = i < t.length ? unit(d.map((c, k) => c + t[i][k])) : d;
    const next = last.map((p) => {
      const s = dot(sub(pts[i], p), cut) / dot(d, cut);
      return p.map((c, k) => c + d[k] * s);
    });
    const mid = pts[i].map((c, k) => (c + pts[i - 1][k]) / 2);
    for (const k of range(n)) {
      const j = (k + 1) % n,
        q = [last[k], last[j], next[j], next[k]];
      face(out, slot, q, sub([0, 1, 2].map((c) => (q[0][c] + q[1][c] + q[2][c] + q[3][c]) / 4), mid), color);
    }
    last = next;
  }
  if (caps) end(last, t.at(-1));
}

/** Handrails along points: posts, a top rail and (close up) a middle one. */
function handrail(out, pts, L, { h = 1.1, step = 2.2, color = YELLOW, closed = false } = {}) {
  if (L < 2) return;
  const w = L > 2 ? 0.07 : 0.11,
    all = closed ? [...pts, pts[0]] : pts;
  const up = (p, d) => [p[0], p[1] + d, p[2]];
  for (let i = 0; i + 1 < all.length; i++) {
    const [a, b] = [all[i], all[i + 1]],
      m = L > 2 ? Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / step)) : 1;
    strut(out, 'iron', up(a, h), up(b, h), w, color);
    if (L > 2) strut(out, 'iron', up(a, h / 2), up(b, h / 2), w, color);
    if (L < 3 && closed) continue;
    for (const k of range(m + (closed || i + 2 < all.length ? 0 : 1))) {
      const p = a.map((c, q) => c + ((b[q] - c) * k) / m);
      strut(out, 'iron', p, up(p, h), w, color);
    }
  }
}
const circle = ([x, z], r, y, n, a0 = 0) => range(n).map((i) => [x + r * Math.cos(a0 + (i / n) * 2 * Math.PI), y, z + r * Math.sin(a0 + (i / n) * 2 * Math.PI)]);

/** A round walkway with its rail and brackets. */
function gallery(out, at, r0, r1, y, L, { n = pick(L, 6, 6, 7, 14), color = IRON, props = 0, rail = true } = {}) {
  if (L < 2) return;
  lathe(out, 'iron', at, [[y - 0.12, r0, r0], [y - 0.12, r1, r1], [y, r1, r1], [y, r0, r0]], n, color, { capTop: false });
  if (rail) handrail(out, circle(at, r1 - 0.06, y, n), L, { closed: true, step: 9 });
  if (L > 2 && props) for (const p of circle(at, 1, y, props, 0.2)) {
    const d = [p[0] - at[0], p[2] - at[1]];
    strut(out, 'iron', [at[0] + d[0] * r0, y - 1.1, at[1] + d[1] * r0], [at[0] + d[0] * (r1 - 0.1), y - 0.12, at[1] + d[1] * (r1 - 0.1)], 0.12, color);
  }
}

/** A ladder of two yellow stiles and rungs, standing off a wall that looks along `turn` degrees. */
function ladder(out, [x, z], turn, y, Y, L) {
  if (L < 2) return;
  const a = (turn * Math.PI) / 180,
    s = [Math.cos(a) * 0.22, -Math.sin(a) * 0.22];
  if (L < 3) return strut(out, 'iron', [x, y, z], [x, Y, z], 0.3, YELLOW);
  for (const k of [-1, 1]) strut(out, 'iron', [x + s[0] * k, y, z + s[1] * k], [x + s[0] * k, Y, z + s[1] * k], 0.08, YELLOW);
  const F = facade([x, z], [Math.cos(a), -Math.sin(a)]);
  for (const i of range(Math.floor((Y - y) / 0.9))) flat(out, 'iron', F, -0.22, 0.22, y + 0.4 + i * 0.9, y + 0.47 + i * 0.9, 0, YELLOW);
}

function stove(out, [x, z, r, top], [body, dome], L, side) {
  const n = pick(L, 5, 8, 10, 20),
    s = top - r * 0.98,
    m = pick(L, 1, 2, 2, 4);
  const lid = L < 1 ? [[top, 0, 0]] : range(m).map((i) => {
    const a = ((i + 1) * 78 * Math.PI) / 180 / m;
    return [s + r * 0.98 * Math.sin(a), r * Math.cos(a), r * Math.cos(a)];
  });
  const y = L < 1 ? s + r * 0.4 : s;
  lathe(out, 'iron', [x, z], [[-1.2, r, r], [y, r, r]], n, body, { capTop: false });
  lathe(out, 'iron', [x, z], [[y, r, r], ...lid], n, dome);
  gallery(out, [x, z], r, r + 1.05, s - 0.5, L, { props: 10 });
  if (L < 2) return;
  if (L > 2) handrail(out, circle([x, z], 0.95, top - 0.1, 8), L, { closed: true, step: 9, h: 1 });
  ladder(out, [x + side * (r + 0.2) * 0.8, z + (r + 0.2) * 0.62], side * 52, 0.3, s + 0.6, L);
  if (L < 3) return;
  for (const y of [5, 9.6, 14.2, 18.8]) lathe(out, 'iron', [x, z], [[y - 0.12, r + 0.05, r + 0.05], [y + 0.12, r + 0.05, r + 0.05]], n, dome, { capTop: false });
}

function stack(out, [x, z, r, top, soot], L) {
  const n = pick(L, 4, 6, 9, 16),
    tall = z > 20,
    foot = tall ? 1.35 : 1;
  const low = tall ? [[-1.2, r * foot, r * foot], [5, r, r]] : [[-1.2, r, r]];
  if (L < 1) return lathe(out, 'iron', [x, z], [[-1.2, r, r], [top, r, r]], n, SOOT);
  lathe(out, 'iron', [x, z], [...low, [soot, r, r]], n, z < -10 ? SOOT : STACK, { capTop: false });
  lathe(out, 'iron', [x, z], [[soot, r, r], [top, r, r]], n, z < -10 ? BLACK : SOOT, { capTop: L < 3 });
  if (L < 3) return;
  lathe(out, 'iron', [x, z], [[top, r, r], [top, r - 0.12, r - 0.12], [top - 1.4, r - 0.12, r - 0.12]], n, BLACK, { capTop: false });
  lathe(out, 'iron', [x, z], [[top - 1.4, r - 0.12, r - 0.12]], n, GAP);
  for (let y = 7; y < top - 1; y += 2.44) lathe(out, 'iron', [x, z], [[y, r + 0.035, r + 0.035], [y + 0.16, r + 0.035, r + 0.035]], 10, y > soot || z < -10 ? BLACK : STACK2, { capTop: false });
  ladder(out, [x + r + 0.18, z], 90, tall ? 5.5 : 9, top + 0.4, L);
}

/** The bins, bells and furnace of one line; +Z is the hoist's side and +X the stoves'. */
function furnace(out, L, { shell, hoist, dust, dustColor }) {
  const at = [0, 0],
    n = pick(L, 5, 8, 12, 20);
  lathe(out, 'concrete', at, [[-1.2, 8.7, 8.7], [FLOORS, 8.7, 8.7]], pick(L, 5, 8, 10, 16), CONCRETE);
  lathe(out, 'iron', at, L < 2 ? [[FLOORS, 4.2, 4.2], [28, 3.7, 3.7]] : [[FLOORS, 3.7, 3.7], [8.2, 3.7, 3.7], [10.5, 4.45, 4.45], [17.5, 4.25, 4.25], [28, 3.6, 3.6]], n, shell, { capTop: false });
  const skirt = pick(L, 5, 8, 12, 20);
  lathe(out, 'sheet', at, [[10.6, 9.5, 9.5], [13.4, 4.9, 4.9]], skirt, GRAY, { capTop: false });
  if (L > 0) lathe(out, 'sheet', at, [[13.3, 4.4, 4.4], [10.5, 9.45, 9.45], [10.6, 9.5, 9.5]], skirt, UNDER, { capTop: false });
  // The hearth under the skirt roof: bustle pipe, posts, the ring girder.
  if (L > 1) {
    tube(out, 'iron', [...circle(at, 5.4, 7.9, pick(L, 6, 6, 6, 14)), circle(at, 5.4, 7.9, 14)[0]], 0.72, pick(L, 4, 4, 5, 8), MAIN);
    for (const p of circle(at, 8.6, FLOORS, 10, 0.3)) strut(out, 'iron', p, [p[0], 11, p[2]], 0.24, IRON);
    tube(out, 'iron', [...circle(at, 5.05, 13.9, pick(L, 6, 6, 6, 14), 0.4), circle(at, 5.05, 13.9, 14, 0.4)[0]], 0.16, 4, GREEN);
  }
  // The stack's eight posts, its walkways, the charging floor.
  if (L > 1) for (const i of range(8)) {
    const [a, b] = [circle(at, 5, FLOORS, 8, 0.39)[i], circle(at, 4.3, 27.6, 8, 0.39)[i]];
    strut(out, 'iron', a, b, 0.34, IRON);
    if (L > 2) strut(out, 'iron', circle(at, 4.45, 25, 8, 0.39)[i], circle(at, 6.1, 28.2, 8, 0.39)[i], 0.22, IRON);
  }
  for (const [y, r] of [[14.3, 5.4], [17.2, 5.25], [20.1, 5.15], [23, 5.05]]) gallery(out, at, 4, r, y, L, { props: 8 });
  const oct = (r, y) => circle(at, r, y, 8, Math.PI / 8);
  lathe(out, 'iron', at, L < 1 ? [[27.4, 6.4, 6.4], [28.5, 6.4, 6.4]] : [[28.15, 0.5, 0.5], [28.15, 6.6, 6.6], [28.5, 6.6, 6.6]], L ? 8 : 5, IRON, { rotation: Math.PI / 8 });
  handrail(out, oct(6.5, 28.5), L, { closed: true, step: 1.9 });
  if (L > 0) lathe(out, 'iron', at, [[28.5, 3, 3], [31.2, 1.25, 1.25], [33, 1.15, 1.15], [34.6, 0.8, 0.8]], pick(L, 5, 5, 8, 12), IRON);
  // The hoist's head: floor, sheave wheels, frame.
  const TOP = 38.2;
  block(out, 'iron', -2.65, -5.4, 2.65, 4.9, TOP - 0.45, TOP, IRON, { bottom: true });
  if (L > 0) for (const x of [-2.3, 2.3]) {
    strut(out, 'iron', [x, 28.5, -3.4], [x, TOP - 0.4, -3.4], 0.32, IRON);
    strut(out, 'iron', [x, 28.5, -3.4], [x, TOP - 0.4, 1.5], 0.24, IRON);
    strut(out, 'iron', [x, 31, 4.6], [x, TOP - 0.4, 3.4], 0.28, IRON);
  }
  handrail(out, rect(-2.55, -5.3, 2.55, 4.8).map(([x, z]) => [x, TOP, z]), L, { closed: true, step: 1.8 });
  if (L > 1) {
    for (const x of [-1.1, 1.1]) {
      for (const z of [-1.2, 3.4]) strut(out, 'iron', [x, TOP, z], [x, TOP + 4, z], 0.24, IRON);
      strut(out, 'iron', [x, TOP + 4, -1.6], [x, TOP + 4, 3.8], 0.24, IRON);
      strut(out, 'iron', [x, TOP + 0.2, -3], [x, TOP + 3.9, 0.6], 0.18, IRON);
      const m = pick(L, 6, 6, 6, 14),
        w = range(m).map((i) => [x, TOP + 0.35 + 1.85 * Math.sin((i / m) * 2 * Math.PI), -3 + 1.85 * Math.cos((i / m) * 2 * Math.PI)]);
      for (const i of range(m)) strut(out, 'iron', w[i], w[(i + 1) % m], 0.2, BLACK);
      if (L > 2) for (const i of range(7)) strut(out, 'iron', w[i], w[i + 7], 0.09, BLACK);
    }
    for (const z of [-1.2, 3.4]) strut(out, 'iron', [-1.3, TOP + 4, z], [1.3, TOP + 4, z], 0.22, IRON);
    block(out, 'iron', -0.6, 0.4, 0.6, 1.9, TOP, TOP + 1.7, BLACK);
  }
  // The inclined skip hoist, dropping into its pit beside the trestle.
  const line = (z, up = 0) => [0, 38.4 - 1.525 * z + up, z],
    [head, foot] = [0, 25.9];
  const shift = (p, x) => [x, p[1], p[2]];
  if (L < 2) beam(out, 'iron', line(head), line(foot), 4.7, 1.5, hoist);
  else {
    for (const x of [-2.15, 2.15]) beam(out, 'iron', shift(line(head), x), shift(line(foot), x), 0.34, 1.55, hoist);
    beam(out, 'iron', line(head, -0.75), line(foot, -0.75), 4, 0.16, hoist);
    for (const x of [-1.5, -0.45, 0.45, 1.5]) strut(out, 'iron', shift(line(head, 0.1), x), shift(line(foot, 0.1), x), 0.14, BLACK);
    beam(out, 'iron', [-1, 14.1, 16.3], [-1, 16.3, 14.86], 1.25, 1.7, BLACK);
    beam(out, 'iron', [1, 11.4, 18.05], [1, 13.6, 16.6], 1.25, 1.7, BLACK);
    handrail(out, [shift(line(2.2, 1), 2.75), shift(line(foot - 3, 1), 2.75)], L, { step: 1.7 });
    beam(out, 'iron', shift(line(2.2, 0.9), 2.6), shift(line(foot - 3, 0.9), 2.6), 0.6, 0.08, IRON);
    if (L > 2) for (const i of range(10)) beam(out, 'iron', [-2.3, ...line(3 + i * 2.2, -1.75).slice(1)], [2.3, ...line(3 + i * 2.2, -1.75).slice(1)], 0.24, 0.5, IRON);
  }
  // Bleeder stack, off-take, downcomer and dust catcher.
  const [dx, dz] = dust;
  const k = pick(L, 4, 5, 6, 14);
  if (L > 0) lathe(out, 'iron', [3.9, -0.3], [[28.5, 0.45, 0.45], [41.4, 0.45, 0.45], [41.8, 0.25, 0.25]], pick(L, 4, 4, 6, 10), shell);
  gallery(out, [3.9, -0.3], 0.45, 1.15, 40.2, L, { n: pick(L, 5, 5, 5, 8) });
  const fall = L < 2 ? [[2.6, 26.8, 0], [4.9, 25.6, 0.6], [7.6, 14.6, 8.4], [dx - 0.8, 9, dz - 1.4]] : [[2.6, 27.1, 0], [4.5, 26.8, 0.1], [5.3, 25.2, 0.7], [7.3, 16.4, 7.6], [7.7, 14.4, 8.7], [7.9, 11.2, 9], [dx - 0.6, 9, dz - 1.6]];
  tube(out, 'iron', fall, 1.05, k, PIPE);
  const body = pick(L, 5, 8, 12, 18);
  const dome = pick(L, [[17, 0.8]], [[16.2, 2], [17, 0.4]], [[16.1, 2.1], [17, 0.5]], [[15.4, 2.55], [16.5, 1.55], [17, 0.4]]);
  lathe(out, 'iron', [dx, dz], [...(L > 1 ? [[3.6, 0.5, 0.5], [7, 2.95, 2.95]] : [[-1.2, 2.95, 2.95]]), [13.9, 2.95, 2.95], ...dome.map(([y, r]) => [y, r, r])], body, dustColor, { capBottom: L > 1 });
  if (L > 1) for (const p of circle([dx, dz], 2.85, -1.2, 4, Math.PI / 4)) strut(out, 'iron', p, [p[0], 7.4, p[2]], 0.3, IRON);
  gallery(out, [dx, dz], 0.4, 1.5, 17.05, L, { n: pick(L, 6, 6, 6, 10) });
  if (L < 2) return;
  // Stairs up to the casting floor, the brick control house, the pipes to the stoves.
  for (const s of [-1, 1]) {
    const [a, b] = [[s * 1.6, FLOORS, -9.4], [s * 6.6, 0, -9.4]];
    for (const z of [-8.9, -10.1]) beam(out, 'iron', [a[0], a[1] - 0.2, z], [b[0], b[1] - 0.2, z], 0.12, 0.35, IRON);
    if (L > 2) for (const i of range(16)) {
      const u = a[0] + ((b[0] - a[0]) * (i + 0.5)) / 16,
        y = FLOORS - (FLOORS * (i + 0.5)) / 16;
      block(out, 'iron', u - 0.16, -10.05, u + 0.16, -8.95, y - 0.06, y, IRON, { bottom: true });
    }
    else beam(out, 'iron', [a[0], a[1] - 0.15, -9.5], [b[0], b[1] - 0.15, -9.5], 1.2, 0.1, IRON);
    for (const z of [-8.9, -10.1]) handrail(out, [[a[0], a[1], z], [b[0], b[1], z]], L, { step: 1.6 });
  }
  block(out, 'iron', -1.7, -10.2, 1.7, -7.6, FLOORS - 0.25, FLOORS, IRON, { bottom: true });
  handrail(out, [[-1.6, FLOORS, -10.1], [1.6, FLOORS, -10.1]], L);
  house(out, L, 9.4, -3.6, 13, 3.3, 5, { rows: [[1, 2.5], [3.2, 4.6]], step: 2.2, w: 1, color: BRICK2 });
  tube(out, 'iron', [[5.3, 7.9, 0.6], [14, 7.3, 0.6], [23.2, 6.3, 0.6]], 0.85, k, MAIN);
  tube(out, 'iron', [[4.9, 13.8, -1.2], [8.4, 13.6, -1.4], [8.9, 13, -1.4], [8.9, 10, -1.4], [9.4, 9.2, -1.4], [22.6, 8.4, -1.4]], 0.2, pick(L, 3, 3, 4, 6), GREEN);
}

/** A flat-roofed brick house with rows of steel sash; `rows` are window heights, `step` the bays. */
function house(out, L, x0, z0, x1, z1, top, { rows = [], step = 5, w = 3, color = BRICK, roof = PALE, bands = false } = {}) {
  block(out, 'brick', x0, z0, x1, z1, -1.2, top, color, { topSlot: 'sheet', topColor: roof });
  if (L < 1) return;
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  sides(cx, cz, (x1 - x0) / 2, (z1 - z0) / 2).forEach((F, i) => {
    const len = i % 2 ? z1 - z0 : x1 - x0,
      m = Math.max(1, Math.round(len / step)),
      wide = Math.min(w, (len / m) * 0.8);
    if (L > 1) stud(out, 'concrete', F, -len / 2 - 0.12, len / 2 + 0.12, top - 0.05, top + 0.25, -0.35, 0.15, STONE, { bottom: true });
    if (bands) for (const u of range(m + 1).map((j) => -len / 2 + (len * j) / m)) if (L > 1) stud(out, 'brick', F, Math.max(-len / 2, u - 0.45), Math.min(len / 2, u + 0.45), -1.2, top - 0.4, 0, 0.18, BAND, { top: false });
    for (const [a, b] of rows)
      for (const j of range(m)) {
        const u = -len / 2 + (len * (j + 0.5)) / m;
        if (L < 2) flat(out, 'glass', F, u - wide / 2, u + wide / 2, a, b, 0.08, PANE);
        else win(out, F, u, a, wide, b - a, L, { frame: 0.1, color: STONE, bar: BAR, glass: PANE, slot: 'concrete', bars: wide > 2 ? [5, 3] : [1, 1], depth: 0.1 });
      }
  });
}

/** Roofed on the slope, open between its posts: a cast shed from the furnace (x 0) outward. */
function shed(out, L, length, sheathed, fall, roofs) {
  const [E, W] = [9.7, 8.9],
    deep = 0.18,
    slope = (RIDGE - EAVE) / E;
  const floor = (x) => FLOORS - (fall * x) / length;
  // Casting floor on its concrete walls.
  const f = [floor(0), floor(length)];
  for (const s of [-1, 1]) face(out, 'concrete', [[0, -1.2, s * W], [length, -1.2, s * W], [length, f[1], s * W], [0, f[0], s * W]], [0, 0, s], CONCRETE);
  face(out, 'concrete', [[length, -1.2, -W], [length, -1.2, W], [length, f[1], W], [length, f[1], -W]], [1, 0, 0], CONCRETE);
  face(out, 'concrete', [[0, f[0], -W], [0, f[0], W], [length, f[1], W], [length, f[1], -W]], UP, FLOOR);
  const cut = L < 1 ? 0 : 2.1,
    m = pick(L, 1, 3, Math.round(length / 9), Math.round(length / 4.57));
  const at = (d) => RIDGE - Math.abs(d) * slope,
    x0 = 5.7;
  for (const s of [-1, 1]) {
    for (const i of range(m)) {
      const [a, b] = [x0 + ((length - x0) * i) / m, x0 + ((length - x0) * (i + 1)) / m];
      const rows = L > 1 ? [E, 6, cut] : [E, cut];
      for (let r = 0; r + 1 < rows.length; r++)
        face(out, 'sheet', [[a, at(rows[r]), s * rows[r]], [b, at(rows[r]), s * rows[r]], [b, at(rows[r + 1]), s * rows[r + 1]], [a, at(rows[r + 1]), s * rows[r + 1]]], [0, 1, s * 0.5], roofs((a + b) / 2, s, r));
    }
    if (L > 0) {
      face(out, 'sheet', [[x0, at(E) - deep, s * E], [length, at(E) - deep, s * E], [length, RIDGE - deep, 0], [x0, RIDGE - deep, 0]], [0, -1, 0], UNDER);
      face(out, 'sheet', [[x0, at(E) - deep, s * E], [length, at(E) - deep, s * E], [length, at(E), s * E], [x0, at(E), s * E]], [0, 0, s], GRAY);
      face(out, 'sheet', [[length, at(E) - deep, s * E], [length, at(E), s * E], [length, RIDGE, 0], [length, RIDGE - deep, 0]], [1, 0, 0], GRAY);
    }
  }
  const low = L < 1 ? FLOORS : EAVE - 0.6;
  const gable = (x, d) => face(out, 'sheet', [[x, low, -E + 0.1], [x, low, E - 0.1], [x, EAVE, E - 0.1], [x, RIDGE - 0.05, 0], [x, EAVE, -E + 0.1]], [d, 0, 0], d < 0 ? GRAY : UNDER);
  gable(x0 + 0.02, -1);
  if (L > 0) gable(x0 + 0.1, 1);
  if (L < 1) {
    for (const s of [-1, 1]) face(out, 'sheet', [[x0, f[0], s * W], [length, f[1], s * W], [length, EAVE, s * W], [x0, EAVE, s * W]], [0, 0, s], UNDER);
    return face(out, 'sheet', [[length, f[1], -W], [length, f[1], W], [length, EAVE, W], [length, RIDGE, 0], [length, EAVE, -W]], [1, 0, 0], UNDER);
  }
  // The open ridge monitor.
  const [y0, y1, y2, r] = [at(2.1), 16.2, 17.3, 2.7];
  const mon = [x0 + 0.4, length - 0.3];
  for (const s of [-1, 1]) {
    face(out, 'sheet', [[mon[0], y1, s * r], [mon[1], y1, s * r], [mon[1], y2, 0], [mon[0], y2, 0]], [0, 1, s * 0.4], roofs(60, s, 0));
    face(out, 'sheet', [[mon[0], y1 - 0.12, s * r], [mon[1], y1 - 0.12, s * r], [mon[1], y2 - 0.12, 0], [mon[0], y2 - 0.12, 0]], DOWN, UNDER);
    face(out, 'sheet', [[mon[0], y1 - 0.12, s * r], [mon[1], y1 - 0.12, s * r], [mon[1], y1, s * r], [mon[0], y1, s * r]], [0, 0, s], GRAY);
    if (L < 2) face(out, 'iron', [[mon[0], y0, s * 2], [mon[1], y0, s * 2], [mon[1], y1, s * 2.2], [mon[0], y1, s * 2.2]], [0, 0, s], GAP);
  }
  // Posts, the lattice under the eaves, the crane rail, corrugated walls near the furnace.
  const bays = Math.round(length / 4.57),
    every = pick(L, 5, 5, 2, 1);
  for (const s of [-1, 1]) {
    const z = s * (W - 0.35),
      dir = [0, 0, s];
    for (let i = 0; i <= bays; i += every) {
      const x = 0.3 + ((length - 0.6) * i) / bays;
      if (L < 3) strut(out, 'iron', [x, floor(x) - 0.4, z], [x, at(W - 0.35) - 0.2, z], 0.4, IRON);
      else {
        const F = facade([x, z], [s, 0]);
        fbox(out, 'iron', F, -0.16, 0.16, floor(x) - 0.3, at(W - 0.35) - 0.15, -0.16, 0.16, IRON);
        strut(out, 'iron', [x, y0 - 0.1, s * 2], [x, y1 - 0.05, s * 2], 0.2, IRON);
        if (i < bays) {
          const g = (length - 0.6) / bays;
          for (const k of [0, 0.5]) {
            strut(out, 'iron', [x + g * k, 10.15, z], [x + g * (k + 0.25), 10.95, z], 0.09, IRON);
            strut(out, 'iron', [x + g * (k + 0.25), 10.95, z], [x + g * (k + 0.5), 10.15, z], 0.09, IRON);
          }
        }
      }
    }
    for (const [y, h, d] of L > 2 ? [[10.95, 0.16, 0.1], [10.1, 0.14, 0.1], [8.7, 0.7, 0.35]] : [[10.1, 0.7, 0.2]]) beam(out, 'iron', [0.2, y - h / 2, z + (h > 0.5 ? -s * 0.35 : 0)], [length - 0.2, y - h / 2, z + (h > 0.5 ? -s * 0.35 : 0)], d, h, IRON);
    const [lo, hi, q] = [6.4, 9.95, s * (W + 0.02)];
    const p = pick(L, 1, 1, 3, 8),
      t = pick(L, 0.3, 0.3, 0.12, 0.06);
    for (const i of range(p)) {
      const [a, b] = [(sheathed * i) / p, (sheathed * (i + 1)) / p],
        tone = i % 3 === 1 ? rgb('979b99') : GRAY;
      face(out, 'sheet', [[a, lo, q], [b, lo, q], [b, hi, q], [a, hi, q]], dir, tone);
      face(out, 'sheet', [[a, lo, q - s * t], [b, lo, q - s * t], [b, hi, q - s * t], [a, hi, q - s * t]], [0, 0, -s], UNDER);
    }
  }
  if (L < 3) return;
  for (let i = 0; i <= bays; i++) {
    const x = 0.3 + ((length - 0.6) * i) / bays;
    strut(out, 'iron', [x, EAVE - 0.05, -W + 0.4], [x, EAVE - 0.05, W - 0.4], 0.16, IRON);
    strut(out, 'iron', [x, EAVE, 0], [x, RIDGE - 0.25, 0], 0.13, IRON);
    for (const s of [-1, 1]) strut(out, 'iron', [x, EAVE, 0], [x, at(4.6) - 0.2, s * 4.6], 0.12, IRON);
  }
}

/** The blowing engine house of 1902 with its monitor, lower east bay and north wing. */
function engineHouse(out, L) {
  const [x0, x1, x2, zn, zs, mid] = [-29.8, 13.2, 21.6, -18.9, -1.9, -10.4];
  block(out, 'brick', x0, zn, x1, zs, -1.2, 15, BRICK, { top: false });
  gableRoof(out, 'sheet', [x0, mid], [x1, mid], zs - zn, 15, 19.2, PALE, { overhang: 0.9, endSlot: 'brick', endColor: BRICK });
  const half = 5.65;
  block(out, 'brick', x1 - 0.1, zn + 0.02, x2, -7.6, -1.2, 14.9, BRICK, { top: false });
  gableRoof(out, 'sheet', [x1 + 0.2, -13.25], [x2, -13.25], half * 2, 14.9, 17.2, PALE, { overhang: 0.5, endSlot: 'brick', endColor: BRICK, ends: [false, true] });
  block(out, 'brick', 0.8, -30.5, 10.8, zn + 0.3, -1.2, 14.1, BRICK2, { top: false });
  gableRoof(out, 'sheet', [5.8, zn + 1.6], [5.8, -30.5], 10, 14.1, 16.4, PALE, { overhang: 0.5, endSlot: 'brick', endColor: BRICK2, ends: [false, true] });
  // Monitor: sash under a low roof.
  const [a, b, r] = [-27, 10.6, 2.55];
  for (const s of [-1, 1]) {
    const F = facade([s > 0 ? a : b, mid + s * r], [s, 0]);
    flat(out, 'glass', F, 0, b - a, 17.8, 19.4, 0, L > 1 ? PANE : GAP);
    if (L > 1) for (const i of range(L > 2 ? 17 : 9)) stud(out, 'iron', F, ((b - a) * i) / (L > 2 ? 16 : 8) - (i ? 0.16 : 0), ((b - a) * i) / (L > 2 ? 16 : 8) + (i < (L > 2 ? 16 : 8) ? 0.16 : 0), 17.7, 19.4, 0, 0.08, BLACK, { top: false });
  }
  gableRoof(out, 'sheet', [a, mid], [b, mid], r * 2, 19.4, 20.25, PALE, { overhang: 0.5, endSlot: 'sheet', endColor: GRAY });
  for (const [x, s] of [[a, -1], [b, 1]]) flat(out, 'sheet', facade([x, mid - s * -r], [0, -s]), 0, r * 2, 17.6, 19.4, 0, GRAY);
  if (L < 1) return;
  // Bays: pilasters under a corbelled band, tall segmental windows in two rows.
  const wall = (F, len, bays, top, rows, band = true) => {
    const g = len / bays;
    if (L > 1) {
      for (const i of range(bays + 1)) stud(out, 'brick', F, Math.max(0, i * g - 0.45), Math.min(len, i * g + 0.45), -1.2, top - 1.6, 0, 0.24, BAND, { top: false });
      if (band) stud(out, 'brick', F, 0, len, top - 1.6, top - 0.1, 0, 0.24, BAND, { bottom: true });
      if (L > 2 && band) for (const i of range(Math.round(len / 0.75))) stud(out, 'brick', F, i * 0.75 + 0.2, i * 0.75 + 0.5, top - 2, top - 1.6, 0, 0.2, BAND, { bottom: true, top: false });
    }
    for (const i of range(bays))
      for (const [y, h] of rows) win(out, F, (i + 0.5) * g, y, 1.75, h, L, { head: 'bow', frame: 0.22, color: BAND, bar: BAR, glass: PANE, slot: 'brick', bars: [2, 4], depth: 0.14 });
  };
  const up = [8.3, 3.6],
    down = [1, 4];
  wall(facade([x0, zs], [1, 0]), x1 - x0, 9, 14.9, L > 1 ? [up, down] : [up]);
  wall(facade([0.6, zn], [-1, 0]), 0.6 - x0, 6, 14.9, L > 1 ? [up, down] : [up]);
  wall(facade([x0, zn], [0, 1]), zs - zn, 3, 14.9, [up, down], false);
  wall(facade([x2, -7.6], [0, -1]), 11.3, 2, 14.8, [up, down], false);
  wall(facade([10.8, -30.5], [-1, 0]), 10, 2, 14, [up, down], false);
  if (L < 3) return;
  oculus(out, facade([x0, mid], [0, 1]), 0, 16.6, 0.8, 0.8, L, { color: BAND, glass: PANE, slot: 'brick', d: 0.15 });
}

/** Boilers in their brick casings, in two rows, and the steam pipes over them. */
function boilers(out, L) {
  for (const [a, b] of L < 1 ? [[-32.3, 19.8]] : [[-32.3, -16], [-13.3, 1.9], [5.5, 19.8]]) {
    block(out, 'brick', a, 9.1, b, 14.1, -1.2, 8.2, CASING, { topSlot: 'concrete', topColor: FLOOR });
    if (L < 2) continue;
    const F = facade([a, 14.1], [1, 0]),
      n = 6,
      g = (b - a) / n;
    for (const i of range(n + 1)) stud(out, 'iron', F, Math.max(0, i * g - 0.12), Math.min(b - a, i * g + 0.12), -1.2, 8.1, 0, 0.2, IRON, { top: false });
    for (const y of [2.6, 5.4, 7.6]) stud(out, 'iron', F, 0, b - a, y, y + 0.22, 0, 0.14, IRON);
    for (const i of range(n)) flat(out, 'iron', F, (i + 0.2) * g, (i + 0.8) * g, 0.5, 1.9, 0.1, GAP);
    if (L > 2) for (const i of range(n)) flat(out, 'iron', F, (i + 0.28) * g, (i + 0.72) * g, 3.2, 4.6, 0.06, BLACK);
    for (const x of [a + 2.4, b - 2.4]) tube(out, 'iron', [[x, 8.1, 11.6], [x, 9.4, 11.6]], 0.55, pick(L, 4, 4, 6, 10), PIPE, { caps: true });
  }
  if (L > 0) tube(out, 'iron', [[-33.5, 3.6, 16.1], [23, 3.6, 16.1]], 0.8, pick(L, 4, 4, 8, 14), PIPE, { caps: true });
  if (L > 1) {
    tube(out, 'iron', [[-36.8, 9.5, 11.6], [21, 9.5, 11.6]], 0.28, pick(L, 3, 3, 5, 8), PIPE, { caps: true });
    for (const x of [-28, -20, -8, 0, 9, 17]) tube(out, 'iron', [[x, 4.2, 16.1], [x, 6.4, 16.1], [x, 7, 15.4], [x, 7, 14]], 0.32, pick(L, 3, 3, 5, 8), PIPE);
    if (L > 2) for (const x of [-30, -22, -14, -6, 3, 12, 20]) for (const z of [15.4, 16.8]) strut(out, 'iron', [x, -0.4, z], [x, 3.1, 16.1], 0.18, IRON);
  }
  // Four later boilers by the trestle under pale curved lids.
  for (const [a, b] of L < 1 ? [[-23.6, 10.4]] : [[-23.6, -18.2], [-13.6, -8.4], [-5.6, -0.4], [5.2, 10.4]]) {
    block(out, 'brick', a, 23.6, b, 31.6, -1.2, 6.6, CASING, { topSlot: 'concrete', topColor: FLOOR });
    if (L < 1) continue;
    const n = pick(L, 2, 2, 4, 8),
      arc = range(n + 1).map((i) => [29.6 - 1.9 * Math.cos((i / n) * Math.PI), 6.6 + 1.6 * Math.sin((i / n) * Math.PI)]);
    for (const i of range(n)) face(out, 'iron', [[a - 0.1, arc[i][1], arc[i][0]], [b + 0.1, arc[i][1], arc[i][0]], [b + 0.1, arc[i + 1][1], arc[i + 1][0]], [a - 0.1, arc[i + 1][1], arc[i + 1][0]]], [0, 1, i < n / 2 ? -0.6 : 0.6], PALE);
    for (const [x, d] of [[a - 0.1, -1], [b + 0.1, 1]]) face(out, 'iron', arc.map(([z, y]) => [x, y, z]), [d, 0, 0], PALE);
    if (L < 2) continue;
    const F = facade([a, 31.6], [1, 0]);
    for (const u of [0, (b - a) / 2 - 0.12, b - a - 0.24]) stud(out, 'iron', F, u, u + 0.24, -1.2, 6.5, 0, 0.18, IRON);
    for (const u of [(b - a) * 0.12, (b - a) * 0.58]) flat(out, 'iron', F, u, u + (b - a) * 0.3, 3.6, 5.8, 0.06, GAP);
    tube(out, 'iron', [[(a + b) / 2, 8, 26.4], [(a + b) / 2, 9.6, 26.4], [(a + b) / 2, 10, 25.8], [(a + b) / 2, 9.4, 22.4], [(a + b) / 2, 4.2, 22]], 0.24, pick(L, 3, 3, 5, 8), PIPE);
  }
  if (L > 1) tube(out, 'iron', [[-24, 4.2, 22], [11, 4.2, 22]], 0.4, pick(L, 3, 3, 6, 10), PIPE, { caps: true });
}

/** Gas mains, stubs to the stoves, washers. */
function gasWorks(out, L) {
  const k = pick(L, 4, 5, 6, 14);
  for (const [gas, blast, side, z0, z1, group] of [[-46.2, -44.4, 1, -28.5, 15, WEST], [33.4, 31.6, -1, -27, 14, EAST]]) {
    if (L < 1) break;
    tube(out, 'iron', L < 2 ? [[gas, 5.4, z0], [gas, 5.4, z1]] : [[gas + side * 3, 5.4, z0 - 0.6], [gas + side * 0.8, 5.4, z0 - 0.4], [gas, 5.4, z0 + 0.6], [gas, 5.4, z1 - 1], [gas, 6.2, z1 + 0.6], [gas, 9, z1 + 1]], 0.88, k, PIPE, { caps: L > 1 });
    if (L < 2) continue;
    tube(out, 'iron', [[blast, 3.3, z0 + 3], [blast, 3.3, 7.6], [blast, 6.3, 7.6]], 0.8, k, MAIN, { caps: true });
    for (const z of range(7).map((i) => z0 + 2.5 + i * 6.4)) for (const s of [-1.1, 1.1]) strut(out, 'iron', [gas + s, -1.2, z], [gas + s, 5.2, z], 0.2, IRON);
    if (L > 2) for (const [x, z, r] of group) {
      if (Math.abs(x - gas) > 12) continue;
      tube(out, 'iron', [[gas, 4.6, z - 1.2], [gas, 1.9, z - 1.2], [gas + side * 0.9, 1.1, z - 1.2], [x - side * (r - 0.6), 1.1, z - 1.2]], 0.42, pick(L, 3, 3, 6, 10), PIPE);
      tube(out, 'iron', [[blast, 3.3, z + 0.8], [x - side * (r - 0.4), 3.3, z + 0.8]], 0.55, pick(L, 3, 3, 6, 10), MAIN);
      block(out, 'iron', Math.min(gas, gas + side * 1.6), z + 1.6, Math.max(gas, gas + side * 1.6), z + 2.5, -0.6, 1.6, BLACK);
    }
  }
  // East: from the dust catcher down, round and along the main to the inclined horizontal washer.
  const east = [[50.6, 12.3, 20.6], [47.2, 12.3, 20.9], [46.1, 11.2, 21], [46.1, 6.2, 21.2], [45.2, 4.7, 21.8], [44.1, 4.8, 22.6], [43.5, 6.2, 23.2], [43.2, 9.3, 23.5], [41.8, 10.6, 23.6], [23, 9.8, 23.6]];
  tube(out, 'iron', L < 2 ? [east[1], east[4], east[8], east[9]] : east, 1.05, k, PIPE, { caps: L > 1 });
  beam(out, 'iron', [12, 7.7, 20.8], [41.6, 8.9, 20.8], 3, 2.2, MAIN);
  if (L > 1) {
    for (const i of range(9)) {
      const x = 13.5 + i * 3.4,
        y = 6.7 + i * 0.13;
      for (const z of [19.4, 22.2]) strut(out, 'iron', [x, -0.8, z], [x, y, z], 0.24, IRON);
      if (L > 2 && i < 8) strut(out, 'iron', [x, i % 2 ? 0.2 : y - 0.3, 22.2], [x + 3.4, i % 2 ? y - 0.2 : 0.2, 22.2], 0.12, IRON);
      if (L > 2) strut(out, 'iron', [x + 1.7, y + 2.2, 23.6], [x + 1.7, y + 1.9, 21.8], 0.7, PIPE);
    }
    handrail(out, [[12, 8.8, 22.1], [41.6, 10, 22.1]], L, { step: 3.4, color: IRON });
  }
  // West: across to the tall washer, on to the stoves, and its inclined trough.
  const west = [[-59.4, 12.6, 21.2], [-50.6, 12.6, 20.3], [-48.6, 12.6, 21], [-48.2, 12.6, 23]];
  tube(out, 'iron', L < 2 ? [west[0], west[1], west[3]] : west, 1, k, PIPE);
  lathe(out, 'iron', [-48.9, 25.2], L < 2 ? [[-1.2, 1.7, 1.7], [15.6, 1.7, 1.7]] : [[-1.2, 1.5, 1.5], [14.6, 1.5, 1.5], [15.5, 0.7, 0.7], [16.8, 0.7, 0.7]], pick(L, 4, 6, 8, 14), PIPE);
  for (const y of [8, 10.3, 12.6, 14.9]) gallery(out, [-48.9, 25.2], y > 14.8 ? 0.7 : 1.5, 2.5, y, L, { n: pick(L, 6, 6, 6, 10) });
  beam(out, 'iron', [-45, 7.9, 21.6], [-20, 6.1, 21.6], 2.6, 1.9, MAIN);
  if (L < 1) return;
  tube(out, 'iron', [[-47.5, 13, 23.4], [-44.4, 13.2, 20], [-42, 13, 17.4], [-41.4, 11.8, 16.6], [-41.4, 5.6, 16.4]], 0.85, k, PIPE);
  if (L < 2) return;
  for (const i of range(7)) for (const z of [20.4, 22.8]) strut(out, 'iron', [-43.5 + i * 3.8, -0.8, z], [-43.5 + i * 3.8, 6.9 - i * 0.27, z], 0.22, IRON);
  ladder(out, [-48.9, 26.9], 0, 0.3, 15, L);
  // Exhaust and cold blast pipes behind the engine house.
  tube(out, 'iron', [[-9.4, 6.6, -33], [-7.4, 6.8, -27.6], [-6.4, 7.6, -23], [-6.4, 7.6, -18.8]], 0.85, k, PIPE, { caps: true });
  tube(out, 'iron', [[-5, 6.4, -33], [-7, 6.8, -27.8]], 0.85, k, PIPE, { caps: true });
  tube(out, 'iron', [[-28, 5, -32.5], [-19, 5, -32], [-11.5, 5, -25.5], [-11.5, 5, -18.8]], 0.45, pick(L, 3, 3, 6, 10), PIPE);
  for (const [x, z] of [[-7.4, -27.6], [-11.5, -23], [-19, -32]]) strut(out, 'iron', [x, -0.8, z], [x, 6, z], 0.24, IRON);
}

const LETTERS = {
  S: [[0, 0, 1, 0.18], [0.76, 0.1, 1, 0.55], [0, 0.42, 1, 0.6], [0, 0.5, 0.24, 0.92], [0, 0.82, 1, 1]],
  L: [[0, 0, 0.26, 1], [0, 0, 1, 0.18]],
  O: [[0, 0, 0.26, 1], [0.74, 0, 1, 1], [0, 0, 1, 0.18], [0, 0.82, 1, 1]],
};
/** The silver tank on four legs with its name painted round it. */
function waterTank(out, L) {
  const at = [41.4, -15.1],
    r = 4.65,
    n = pick(L, 5, 10, 14, 28);
  const bowl = pick(L, [], [[22.2, 1.2], [23.6, 3.6]], [[22, 0.7], [22.8, 2.8], [24, 4.2]], [[21.9, 0.7], [22.2, 1.8], [22.9, 3.1], [23.9, 4.1], [24.8, 4.55]]);
  const lid = pick(L, [[33, 1.6]], [[32.4, 3], [33, 0.4]], [[32.2, 3.6], [33, 0.6]], [[31.9, 4.2], [32.5, 3], [32.9, 1.6], [33, 0.4]]);
  lathe(out, 'iron', at, [...bowl, [25.6, r], [31.3, r], ...lid].map(([y, q]) => [y, q, q]), n, SILVER, { capBottom: true });
  if (L > 0) lathe(out, 'iron', at, [[-1.2, 0.6, 0.6], [22.3, 0.6, 0.6]], pick(L, 3, 4, 6, 12), SILVER, { capTop: false });
  const leg = (i, y) => {
    const a = Math.PI / 4 + (i * Math.PI) / 2,
      q = 4.75 + ((25.5 - y) * 1.55) / 26.7;
    return [at[0] + q * Math.cos(a), y, at[1] + q * Math.sin(a)];
  };
  for (const i of range(4)) {
    tube(out, 'iron', [leg(i, -1.2), leg(i, 26)], 0.3, pick(L, 3, 3, 6, 10), SILVER);
    if (L < 2) continue;
    const j = (i + 1) % 4;
    strut(out, 'iron', leg(i, 11.5), leg(j, 11.5), 0.26, SILVER);
    if (L > 2) for (const [y, Y] of [[0.4, 11.5], [11.5, 24]]) for (const [p, q] of [[i, j], [j, i]]) strut(out, 'iron', leg(p, y), leg(q, Y), 0.06, STACK);
    strut(out, 'iron', leg(i, 11.5), [at[0], 11.5, at[1]], 0.16, SILVER);
  }
  gallery(out, at, r - 0.05, r + 0.75, 25.6, L, { color: SILVER, n: pick(L, 8, 8, 12, 24), rail: false });
  if (L > 1) handrail(out, circle(at, r + 0.7, 25.6, L > 2 ? 24 : 10), L, { closed: true, step: 9, color: SILVER });
  if (L < 2) return;
  ladder(out, [at[0] + 5.6 * Math.sin(0.85), at[1] + 5.6 * Math.cos(0.85)], 48.7, 0.5, 31.8, L);
  for (const turn of [-12, 108, 228])
    [...'SLOSS'].forEach((c, i) => {
      const s0 = (i - 2.5) * 1.32 + 0.15;
      for (const [a, b, A, B] of LETTERS[c]) {
        const m = A - a > 0.5 ? 2 : 1;
        for (const q of range(m)) {
          const p = (u, v) => {
            const w = (turn * Math.PI) / 180 + (s0 + u * 1.02) / r;
            return [at[0] + (r + 0.04) * Math.sin(w), 27.4 + v * 2, at[1] + (r + 0.04) * Math.cos(w)];
          };
          const [u, U] = [a + ((A - a) * q) / m, a + ((A - a) * (q + 1)) / m];
          quad4(out, 'iron', p(u, b), p(U, b), p(U, B), p(u, B), LETTER);
        }
      }
    });
}

/** A lattice light tower on the trestle. */
function lightTower(out, L, x, z, y, Y) {
  if (L < 1) return;
  if (L < 2) return strut(out, 'iron', [x, y, z], [x, Y, z], 0.9, IRON);
  const c = (i, h) => {
    const q = 0.95 - (0.65 * (h - y)) / (Y - y);
    return [x + (i % 3 ? q : -q), h, z + (i > 1 ? q : -q)];
  };
  for (const i of range(4)) {
    strut(out, 'iron', c(i, y), c(i, Y), 0.13, IRON);
    if (L > 2) for (const s of range(6)) strut(out, 'iron', c(i, y + ((Y - y) * s) / 6), c((i + 1) % 4, y + ((Y - y) * (s + 1)) / 6), 0.08, IRON);
  }
  block(out, 'iron', x - 1, z - 1, x + 1, z + 1, Y, Y + 0.1, IRON, { bottom: true });
  handrail(out, rect(x - 0.95, z - 0.95, x + 0.95, z + 0.95).map(([a, b]) => [a, Y + 0.1, b]), L, { closed: true, step: 9 });
}

/** The stock trestle: concrete walls between bins, rails and girders over them. */
function trestle(out, L) {
  const [x0, x1, z0, z1, top] = [-119, 103, 33.4, 44.8, 4.2];
  if (L < 1) return block(out, 'concrete', x0, z0, x1, z1, -1.5, top, PIER, { topSlot: 'iron', topColor: BLACK });
  for (const [a, b] of [[z0, z0 + 1.7], [36.3, 37.6], [41, 42.3], [z1 - 1.5, z1]]) block(out, 'iron', x0, a, x1, b, top - 0.95, top, BLACK, { bottom: true });
  const n = pick(L, 0, 14, 34, 34);
  for (const i of range(n + 1)) {
    const x = x0 + 0.7 + ((x1 - x0 - 1.4) * i) / n;
    block(out, 'concrete', x - 0.3, z0 + 0.1, x + 0.3, z1 - 0.1, -1.5, top - 0.9, PIER);
    if (L > 1 && i < n) block(out, 'iron', x + 3, z0 + 0.2, x + 3.3, z1 - 0.2, top - 0.5, top - 0.1, IRON, { bottom: true });
  }
  if (L < 2) return;
  for (const z of [36.6, 37.3, 41.3, 42]) strut(out, 'iron', [x0, top + 0.08, z], [x1, top + 0.08, z], 0.16, IRON);
  handrail(out, [[x0, top, z1 - 0.1], [x1, top, z1 - 0.1]], L, { step: 4.4, color: IRON });
  handrail(out, [[x0, top, z0 + 0.1], [x1, top, z0 + 0.1]], L, { step: 4.4, color: IRON });
}

/** The slag conveyor north of cast shed No. 1: hopper tower, inclined belt, slatted cooling tower. */
function slagWorks(out, L) {
  if (L < 1) return;
  block(out, 'iron', 57, -36.2, 61.4, -31.4, 6.8, 10.2, IRON, { bottom: true });
  if (L < 2) block(out, 'iron', 57.4, -35.8, 61, -31.8, -1.2, 6.8, BLACK, { top: false });
  else {
    for (const x of [57.2, 61.2]) for (const z of [-36, -31.6]) strut(out, 'iron', [x, -1.2, z], [x, 12.9, z], 0.3, IRON);
    for (const y of [3, 12.8]) {
      for (const x of [57.2, 61.2]) strut(out, 'iron', [x, y, -36], [x, y, -31.6], 0.2, IRON);
      for (const z of [-36, -31.6]) strut(out, 'iron', [57.2, y, z], [61.2, y, z], 0.2, IRON);
    }
    lathe(out, 'iron', [59.2, -33.8], [[4.8, 0.7, 0.7], [6.8, 2.4, 2.4]], 4, BLACK, { capTop: false, capBottom: true, rotation: Math.PI / 4 });
    handrail(out, rect(57.2, -36, 61.2, -31.6).map(([x, z]) => [x, 10.2, z]), L, { closed: true });
  }
  beam(out, 'iron', [59.6, 9.6, -31.6], [60.6, -0.8, -17.6], 1.5, 0.8, MAIN);
  block(out, 'iron', 60.3, -15.2, 62.7, -12.8, -1.2, 17, IRON);
  if (L > 2) for (const y of range(11)) for (const F of sides(61.5, -14, 1.2)) stud(out, 'iron', F, -1.25, 1.25, 4.4 + y * 1.2, 4.6 + y * 1.2, 0, 0.12, BLACK, { bottom: true });
}

const rusty = (x, s, r) => {
  const k = Math.abs(Math.sin(Math.floor(x / 14) * 2.7 + s * 1.3 + r * 0.9));
  return x < 34 ? (k > 0.7 ? PATCH2 : PALE) : k > 0.75 ? rgb('b9a08d') : k > 0.35 ? PATCH2 : PATCH;
};
const pale = (x, s, r) => (Math.abs(Math.sin(x * 2.1 + s + r * 3)) > 0.8 ? rgb('bfb9ad') : PALE);

function build(out, L) {
  for (const s of WEST) stove(out, s, STOVE.west, L, -1);
  for (const s of EAST) stove(out, s, STOVE.east, L, 1);
  for (const s of STACKS) stack(out, s, L);
  furnace(placed(out, { x: -69.2, z: 7 }), L, { shell: rgb('7b5c53'), hoist: rgb('a89c92'), dust: [7.8, 14.8], dustColor: rgb('8c745c') });
  furnace(placed(out, { x: 62.9, z: 7, flip: true }), L, { shell: rgb('81594f'), hoist: rgb('905f55'), dust: [9.6, 13.5], dustColor: rgb('865a50') });
  shed(placed(out, { x: -69.2, z: 7.2, turn: 2.52, flip: true }), L, 124, 50, 2.3, rusty);
  shed(placed(out, { x: 64, z: 7 }), L, 97.6, 46, 0.7, pale);
  engineHouse(out, L);
  house(out, L, -36, -50.6, -19.3, -33.7, 12.6, { rows: [[1, 3.9], [5.4, 7.8], [8.9, 10.5]], step: 5.5, w: 3.4, bands: true });
  house(out, L, 1.9, -43, 20.6, -30.3, 6.4, { rows: [[1.6, 4.4]], step: 3.7, w: 1.8, color: BRICK2 });
  house(out, L, -14.4, -45, -2.1, -33.4, 5.1, { rows: [[1.4, 3.6]], step: 4, w: 1.6, color: BRICK2, roof: GRAY });
  boilers(out, L);
  gasWorks(out, L);
  lathe(out, 'iron', [-27.1, 2.3], [[-1.2, 2.75, 2.75], [22.6, 2.75, 2.75]], pick(L, 6, 8, 12, 20), STOVE.west[0]);
  waterTank(out, L);
  trestle(out, L);
  slagWorks(out, L);
  for (const x of [-79, 72]) lightTower(out, L, x, 38.9, 4.2, 13.6);
  if (L > 1) for (const [x, z] of [[-31.5, -42], [-27.6, -42], [-23.7, -42]]) lathe(out, 'iron', [x, z], [[12.6, 0.6, 0.6], [13.6, 0.6, 0.6], [13.7, 0.9, 0.9], [14.1, 0.9, 0.9]], 8, GRAY);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['iron', 'brick', 'sheet', 'concrete', 'glass'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
