/**
 * Kapellbruecke (Chapel Bridge), Lucerne: the covered timber footbridge of the fourteenth century, 205 m long in
 * four straight runs and a turned porch across the Reuss (its middle rebuilt after the fire of 1993), and the
 * eight-sided stone Water Tower that stands in the river beside it.
 *
 * Frame (footprint.json): origin on the long northern run, +X along it to the Kapellplatz quay, +Z upstream to the
 * lake. Y = 0 is the river's surface. Plan: the mapped bridge and tower. Heights: photographs scaled to the
 * mapped widths, the tower's published 34.5 m. The bridge is lofted along `AXIS`; `at` gives a point of it.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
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
export const surfaces = {
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.92 },
  beam: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  detail: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const BOARD = rgb('a48a70'),
  BOARD2 = rgb('937a62'),
  BOARDS = ['a48a70', '9d836a', 'a98f76', '968068'].map(rgb),
  POST = rgb('a08468'),
  INNER = rgb('927a64'),
  DARK = rgb('4f4138'),
  DECK = rgb('a89078'),
  STONE = rgb('c9bfa8'),
  STONE2 = rgb('b9ae96'),
  JOINT = rgb('a79c86'),
  CONC = rgb('c6bda9'),
  TOWER = ['7f5a4a', '85604e', '7a5546', '825d50'].map(rgb),
  RIDGE = rgb('8a6350'),
  TILES = ['b0895a', 'b68e5a', 'aa835a', 'b18856', 'a8805a'].map(rgb),
  COPPER = rgb('7f9a8c'),
  IRON = rgb('4c4a48'),
  VOID = rgb('3a342f');

/** The bridge's middle line, south to north: [x, z, height of the deck]. */
export const AXIS = [[-103.2, -10.6, 4.2], [-92.3, -20, 4], [-38.5, -1.5, 2.75], [-18, -0.9, 2.7], [88.6, -0.95, 2.7]];
/** The turned porch at the northern end: its axis from the bridge to the quay. */
export const PORCH = [[90.4, -1.1], [92.1, -4.5]];
const DIR = AXIS.slice(1).map((p, i) => { const [a, b] = [p[0] - AXIS[i][0], p[1] - AXIS[i][1]], l = Math.hypot(a, b); return [a / l, b / l, l]; });
const RUN = [0];
for (const d of DIR) RUN.push(RUN[RUN.length - 1] + d[2]);
export const LENGTH = RUN[RUN.length - 1];
const side = ([tx, tz]) => [-tz, tx];
const MITRE = AXIS.map((_, i) => {
  const a = side(DIR[Math.max(0, i - 1)]),
    b = side(DIR[Math.min(DIR.length - 1, i)]),
    k = 1 + a[0] * b[0] + a[1] * b[1];
  return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
});
/** A point `s` meters along the bridge, `d` upstream of its middle line and `h` over the deck. */
export function at(s, d, h = 0) {
  let i = 0;
  while (i < DIR.length - 1 && s > RUN[i + 1]) i++;
  const f = (s - RUN[i]) / DIR[i][2],
    mix = (k) => AXIS[i][k] + (AXIS[i + 1][k] - AXIS[i][k]) * f,
    end = f < 0.0005 ? MITRE[i] : f > 0.9995 ? MITRE[i + 1] : side(DIR[i]);
  return [mix(0) + end[0] * d, mix(2) + h, mix(1) + end[1] * d];
}
const along = (s) => { let i = 0; while (i < DIR.length - 1 && s > RUN[i + 1]) i++; return DIR[i]; };

/** A strip along the bridge between two lines [d, h], split at `cuts`; `dir` is [upstream, up]. */
function strip(out, slot, [d, h], [D, H], dir, color, cuts = RUN) {
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]],
      n = side(along((a + b) / 2));
    face(out, slot, [at(a, d, h), at(b, d, h), at(b, D, H), at(a, D, H)], [n[0] * dir[0], dir[1], n[1] * dir[0]], typeof color === 'function' ? color(i, (a + b) / 2) : color);
  }
}
/** A bar along the bridge, `w` thick across and from h to H. */
function bar(out, slot, d, w, h, H, color, { cuts = RUN, bottom = true } = {}) {
  for (const s of [-1, 1]) strip(out, slot, [d + (s * w) / 2, h], [d + (s * w) / 2, H], [s, 0], color, cuts);
  strip(out, slot, [d - w / 2, H], [d + w / 2, H], [0, 1], color, cuts);
  if (bottom) strip(out, slot, [d - w / 2, h], [d + w / 2, h], [0, -1], color, cuts);
  for (const [u, k] of [[cuts[0], -1], [cuts[cuts.length - 1], 1]]) {
    const t = along(u);
    face(out, slot, [[-1, h], [1, h], [1, H], [-1, H]].map(([a, b]) => at(u, d + (a * w) / 2, b)), [t[0] * k, 0, t[1] * k], typeof color === 'function' ? color(0) : color);
  }
}
/** An upright post standing square to the bridge. */
function post(out, slot, s, d, w, y, Y, color, { top = false, w2 = w } = {}) {
  const t = along(s),
    n = side(t),
    c = at(s, d);
  const q = (a, b, v, k) => [c[0] + (t[0] * a + n[0] * b) * k, v, c[2] + (t[1] * a + n[1] * b) * k];
  const C = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  for (let i = 0; i < 4; i++) {
    const [p, r] = [C[i], C[(i + 1) % 4]];
    face(out, slot, [q(...p, y, w2 / 2), q(...r, y, w2 / 2), q(...r, Y, w / 2), q(...p, Y, w / 2)], [t[0] * (p[0] + r[0]) + n[0] * (p[1] + r[1]), 0, t[1] * (p[0] + r[0]) + n[1] * (p[1] + r[1])], color);
  }
  if (top) face(out, slot, C.map((p) => q(...p, Y, w / 2)), UP, color);
}

const HALF = 2.05, // the boarded sides
  EAVE = 2.55, // the eaves
  RAIL = 1.12,
  SKIRT = -0.8,
  LOW = 2.32,
  TOP = 4.6;
const steps = (step, a = 0, b = LENGTH) => { const n = Math.round((b - a) / step); return range(n + 1).map((i) => a + ((b - a) * i) / n); };
/** Cuts at `step` that keep the bends of the bridge. */
const bent = (step) => RUN.slice(0, -1).flatMap((s, i) => steps(step, s, RUN[i + 1]).slice(0, -1)).concat(LENGTH);

function deck(out, detail) {
  strip(out, 'beam', [-HALF, 0], [HALF, 0], [0, 1], DECK, detail > 2 ? bent(3.4) : RUN);
  strip(out, 'beam', [-HALF, -0.35], [HALF, -0.35], [0, -1], DARK);
  for (const s of [-1, 1]) {
    strip(out, 'wood', [s * (HALF + 0.08), SKIRT], [s * (HALF + 0.08), RAIL], [s, 0], detail > 1 ? (i) => BOARDS[(i * 7 + (i >> 2)) % 4] : BOARD, detail > 1 ? bent(detail > 2 ? 0.85 : 6.8) : RUN);
    if (!detail) {
      strip(out, 'beam', [s * HALF, RAIL], [s * HALF, LOW], [s, 0], DARK);
      continue;
    }
    if (detail > 1) strip(out, 'wood', [s * (HALF - 0.04), 0], [s * (HALF - 0.04), RAIL], [-s, 0], BOARD2);
    strip(out, 'wood', [s * HALF, SKIRT], [s * HALF, -0.35], [-s, 0], DARK);
    if (detail > 1) bar(out, 'beam', s * (HALF + 0.04), 0.34, RAIL, RAIL + 0.12, POST);
    else {
      strip(out, 'beam', [s * (HALF - 0.05), RAIL], [s * (HALF + 0.08), RAIL], [0, 1], BOARD);
      strip(out, 'beam', [s * (HALF - 0.05), 0], [s * (HALF - 0.05), RAIL], [-s, 0], BOARD2);
    }
    if (detail > 2) bar(out, 'beam', s * (HALF + 0.12), 0.14, SKIRT + 0.1, SKIRT + 0.34, BOARD2);
  }
}

function roof(out, detail) {
  const cuts = detail > 2 ? bent(6.8) : detail > 1 ? bent(13.6) : RUN,
    rows = pick(detail, 1, 1, 2, 5),
    e = 0.02;
  for (const s of [-1, 1]) {
    for (const r of range(rows)) {
      const [a, b] = [r / rows, (r + 1) / rows].map((f) => [s * (EAVE - (EAVE - 0.05) * f), LOW - 0.12 + (TOP - LOW + 0.12) * f]);
      const lift = detail > 2 ? 0.05 : 0;
      strip(out, 'tile', [a[0] + s * lift, a[1] + e], [b[0], b[1] + e + lift], [s * 0.9, 1], (i) => TILES[(i * 7 + r * 3 + (s > 0 ? 2 : 0)) % 5], cuts);
      if (detail > 2 && r) strip(out, 'tile', [a[0] + s * lift, a[1] + e], [a[0] + s * lift, a[1] + e + 0.09], [s, 0], RIDGE);
    }
    // The boarding under the tiles, and the eaves' edge.
    strip(out, 'beam', [s * EAVE, LOW - 0.2], [s * 0.05, TOP - 0.12], [-s * 0.9, -1], detail > 1 ? INNER : DARK);
    if (detail > 1) strip(out, 'beam', [s * (EAVE + 0.03), LOW - 0.2], [s * (EAVE + 0.03), LOW - 0.09], [s, 0], INNER);
  }
  if (detail) for (const [u, k] of [[0, -1], [LENGTH, 1]]) {
    const t = along(u);
    for (const f of [0, 0.1]) face(out, 'wood', [at(u, -EAVE, LOW - 0.12), at(u, EAVE, LOW - 0.12), at(u, 0, TOP)].map((p) => [p[0] - t[0] * k * (0.05 + f), p[1], p[2] - t[1] * k * (0.05 + f)]), [t[0] * k * (f ? -1 : 1), 0, t[1] * k * (f ? -1 : 1)], BOARD2);
  }
  if (detail > 1) bar(out, 'tile', 0, 0.3, TOP - 0.08, TOP + 0.08, RIDGE, { bottom: false });
  if (detail < 2) return;
  // Posts, plates, tie beams with their painted panels, rafters.
  for (const s of [-1, 1]) bar(out, 'beam', s * (HALF - 0.05), 0.24, LOW - 0.26, LOW - 0.02, POST);
  const bays = steps(detail > 2 ? 3.4 : 6.8);
  for (const [i, u] of bays.entries()) {
    const v = Math.min(Math.max(u, 0.15), LENGTH - 0.15);
    for (const s of [-1, 1]) post(out, 'beam', v, s * (HALF - 0.06), detail > 2 ? 0.26 : 0.34, AXIS[0][2] * 0 + at(v, 0)[1] + RAIL, at(v, 0)[1] + LOW - 0.2, POST);
    if (detail < 3) continue;
    const [a, b] = [at(v, -HALF, LOW - 0.16), at(v, HALF, LOW - 0.16)];
    beam(out, 'beam', a, b, 0.2, 0.24, INNER);
    if (i % 2 && i > 2 && i < bays.length - 3) {
      const t = along(v),
        P = (d, h, k) => { const p = at(v, d, h); return [p[0] + t[0] * k, p[1], p[2] + t[1] * k]; };
      for (const k of [-0.04, 0.04]) face(out, 'detail', [P(-0.9, LOW - 0.06, k), P(0.9, LOW - 0.06, k), P(0, LOW + 0.88, k)], [t[0] * k, 0, t[1] * k], ['96705a', '857d64', 'a3865f', '7a7263'].map(rgb)[(i >> 1) % 4]);
    }
    for (const s of [-1, 1]) beam(out, 'beam', at(v, s * (HALF - 0.1), 0.1), at(v, s * (HALF - 0.1), RAIL), 0.14, 0.14, POST);
  }
  if (detail > 2) for (const u of steps(1.13).slice(1, -1)) for (const s of [-1, 1]) {
    const [a, b] = [at(u, s * (EAVE - 0.05), LOW - 0.24), at(u, s * 1.5, LOW + 0.72)];
    beam(out, 'beam', a, b, 0.1, 0.12, INNER);
  }
}

/** The supports: battered masonry piers by the tower, timber trestles over the rest. */
function supports(out, detail) {
  const list = steps(pick(detail, 13.4, 6.7, 6.7, 6.7), 3.5, LENGTH - 3);
  for (const u of list) {
    const y = at(u, 0)[1],
      pier = u > 18 && u < 96,
      top = y - 0.36;
    if (!detail) { post(out, pier ? 'stone' : 'wood', u, 0, 2.6, -3, top, pier ? CONC : BOARD2); continue; }
    if (detail > 1) beam(out, 'beam', at(u, -HALF - 0.3, -0.55), at(u, HALF + 0.3, -0.55), 0.36, 0.38, POST);
    for (const s of [-1, 1]) {
      if (pier) post(out, 'stone', u, s * 1.45, detail > 1 ? 0.75 : 1, -3, top - (detail > 1 ? 0.36 : 0), CONC, { w2: detail > 1 ? 1.25 : 1 });
      else if (detail === 1) post(out, 'wood', u, s * 1.35, 0.9, -3, top, BOARD2);
      else {
        for (const d of [1.05, 1.9]) {
          const [a, b] = [at(u, s * d, 0), at(u, s * (d + 0.25), 0)];
          beam(out, 'beam', [b[0], -3, b[2]], [a[0], top - 0.3, a[2]], 0.32, 0.32, BOARD2);
        }
        if (detail > 2) for (const [p, q] of [[1.05, 2.05], [2.05, 1.05]]) {
          const [a, b] = [at(u, s * p, 0), at(u, s * q, 0)];
          beam(out, 'beam', [a[0], 0.1, a[2]], [b[0], top - 0.4, b[2]], 0.18, 0.2, BOARD2);
        }
      }
    }
    // Braces from the support up under the sides.
    if (detail > 2) for (const s of [-1, 1]) for (const k of [-1, 1]) {
      const v = Math.min(Math.max(u + k * 1.5, 0.2), LENGTH - 0.2);
      beam(out, 'beam', at(u + k * 0.1, s * (HALF - 0.1), -1.35), at(v, s * (HALF - 0.1), -0.55), 0.18, 0.2, BOARD2);
    }
  }
}

/** Garlands of petunias and geraniums hanging along the rails: a jittered net bulging from the boards. */
function flowers(out, detail) {
  if (detail < 2) return;
  const [a, b] = [RUN[1] + 14, LENGTH - 2.5],
    bays = Math.round((b - a) / 6.8),
    cols = detail > 2 ? 13 : 3,
    rows = detail > 2 ? 4 : 2,
    TINTS = ['c67a90', 'dba6b8', 'e6dfd8', 'bd6a76', 'cf8a9f', '919e78', 'dfb6c4', '838f6a'].map(rgb),
    hash = (i, j, k) => { const v = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  for (const s of [-1, 1]) for (const bay of range(bays)) {
    const from = a + ((b - a) * bay) / bays + 0.25,
      long = (b - a) / bays - 0.5,
      id = bay * 20 + (s > 0 ? 7000 : 0);
    const net = range(cols + 1).map((i) => {
      const end = i === 0 || i === cols,
        low = -0.45 - 0.35 * hash(id + i, 1, 1);
      return range(rows + 1).map((r) => {
        const f = r / rows,
          edge = end || r === 0 || r === rows;
        return at(
          from + (long * (i + (end ? 0 : (hash(id + i, r, 2) - 0.5) * 0.6))) / cols,
          s * (HALF + (edge ? 0.09 : 0.28 + 0.2 * hash(id + i, r, 3))),
          RAIL - 0.04 + (low - RAIL) * f + (edge ? 0 : (hash(id + i, r, 4) - 0.5) * 0.25),
        );
      });
    });
    const n = side(along(from + long / 2));
    for (const i of range(cols)) for (const r of range(rows)) {
      const [p, q, u, v] = [net[i][r], net[i + 1][r], net[i + 1][r + 1], net[i][r + 1]];
      for (const [j, t] of (hash(id + i, r, 5) > 0.5 ? [[p, q, u], [p, u, v]] : [[p, q, v], [q, u, v]]).entries()) face(out, 'detail', t, [n[0] * s, 0.05, n[1] * s], TINTS[Math.floor(hash(id + i, r, 6 + j) * 8)]);
    }
  }
}

/** The hipped porch on the northern quay, turned a little toward the chapel. */
function porch(out, detail) {
  const [[x0, z0], [x1, z1]] = PORCH,
    turn = (Math.atan2(x1 - x0, z1 - z0) * 180) / Math.PI,
    o = placed(out, { x: (x0 + x1) / 2, y: AXIS[4][2], z: (z0 + z1) / 2, turn }),
    [w, l] = [2.35, 2.1];
  block(o, 'stone', -w, -l, w, l, -3.5, 0, CONC, { topColor: DECK });
  if (detail) {
    for (const s of [-1, 1]) for (const z of [-l + 0.15, l - 0.15]) block(o, 'beam', s * (w - 0.15) - 0.17, z - 0.17, s * (w - 0.15) + 0.17, z + 0.17, 0, 2.5, POST, { top: false });
    // Boarded sides; the front toward the quay and the way onto the bridge stay open.
    block(o, 'wood', -w, -l + 0.2, -w + 0.12, l, 0, 1.12, BOARD);
  }
  // The wedge of floor between the bridge's end and the porch, railed toward the lake.
  const y = AXIS[4][2],
    W = [[88.45, 1.2], [91.6, 0.95], [92.35, 0.15], [88.3, -1.9]];
  face(out, 'beam', W.map(([a, b]) => [a, y - 0.01, b]), UP, DECK);
  for (const [a, b] of [[W[0], W[1]], [W[1], W[2]]]) for (const [q, Y, slot, d, k] of [[-3.5, y, 'stone', 0, 1], [y, y + 1.12, 'wood', 0, 1], [y, y + 1.12, 'wood', 0.1, -1]]) {
    const n = [a[1] - b[1], b[0] - a[0]],
      m = Math.hypot(...n),
      P = ([u, v], h) => [u - (n[0] / m) * d, h, v - (n[1] / m) * d];
    if (detail || slot === 'stone') face(out, slot, [P(a, q), P(b, q), P(b, Y), P(a, Y)], [n[0] * k, 0, n[1] * k], slot === 'stone' ? CONC : BOARD);
  }
  hipRoof(o, 'tile', -w, -l, w, l, 2.45, 5.1, TILES[2], { over: 0.55, thick: detail > 1 ? 0.18 : 0 });
}

const [TX, TZ, TR] = [-45.3, 9.25, 6.75],
  GR = 7.75, // the watch storey, which the map outlines
  ROT = (33.7 * Math.PI) / 180;
/** The Water Tower: rubble shaft, oak watch storey on brackets, steep eight-sided roof with an iron basket. */
function tower(out, detail) {
  const o = { capTop: false, rotation: ROT },
    c = [TX, TZ],
    R = (y, r) => [y, r, r];
  lathe(out, 'stone', c, [R(-3, TR + 0.3), R(0.6, TR + 0.15), R(18.4, TR - 0.05)].filter((_, i) => detail || i !== 1), 8, STONE, o);
  // The watch storey.
  lathe(out, 'beam', c, detail > 1 ? [R(18, TR - 0.03), R(18.9, GR + 0.1), R(19.2, GR + 0.15), R(19.2, GR)] : [R(18, TR - 0.03), R(19, GR + 0.1)], 8, detail > 1 ? INNER : BOARD2, o);
  lathe(out, 'wood', c, [R(detail > 1 ? 19.2 : 19, detail > 1 ? GR : GR + 0.1), R(21.7, detail > 1 ? GR : GR + 0.1)], 8, BOARD, o);
  // The roof, with a softer pitch at its eaves.
  const eaves = GR + 0.85,
    roofAt = (f) => R(21.35 + 11.1 * f, eaves - (eaves - 0.7) * (f + 0.025 * Math.sin(Math.PI * f)));
  lathe(out, 'beam', c, [R(21.75, GR - 0.1), R(21.3, eaves - 0.03)], 8, DARK, o);
  const rows = pick(detail, 1, 2, 4, 14);
  for (const i of range(rows)) {
    const [a, b] = [roofAt(i / rows), roofAt((i + 1) / rows)],
      e = detail > 2 ? 0.07 : 0;
    lathe(out, 'tile', c, e ? [R(a[0], a[1] - (i ? 0.02 : 0.1)), R(a[0], a[1] + e), R(b[0] + 0.02, b[1])] : [a, b], 8, detail > 2 ? TOWER[(i * 5) % 4] : TOWER[0], o);
  }
  lathe(out, 'detail', c, detail > 1 ? [R(32.3, 0.95), R(32.45, 0.95), R(32.9, 0.55), R(33.1, 0.6)] : [R(32.4, 0.72), R(33.4, 0.5)], 8, COPPER, { ...o, capTop: true });
  const at8 = (r, y, i) => { const a = ROT + (i * Math.PI) / 4; return [TX + r * Math.cos(a), y, TZ + r * Math.sin(a)]; };
  if (detail > 1) for (const i of range(8)) {
    // Hips, corner posts, and the iron basket.
    for (const j of range(3)) { const [a, b] = [roofAt(j / 3), roofAt((j + 1) / 3)]; beam(out, 'tile', at8(a[1], a[0] + 0.05, i), at8(b[1], b[0] + 0.05, i), 0.28, 0.16, RIDGE); }
    beam(out, 'beam', at8(GR + 0.05, 19.1, i), at8(GR + 0.05, 21.6, i), 0.28, 0.28, INNER);
    beam(out, 'detail', at8(0.5, 33, i), at8(0.72, 34.5, i), 0.07, 0.07, IRON);
    if (detail > 2) for (const y of [33.6, 34.2]) beam(out, 'detail', at8(0.66, y, i), at8(0.66, y, i + 1), 0.05, 0.05, IRON);
  }
  // Faces: slits, boards, brackets, blocks.
  const k = Math.cos(Math.PI / 8);
  for (const i of range(8)) {
    const a = 90 - (33.7 + 22.5 + i * 45),
      F = tangent(c, (TR - 0.02) * k, a),
      G = tangent(c, GR * k, a),
      w = TR * Math.sin(Math.PI / 8);
    if (!detail) continue;
    for (const [u, y] of i % 2 ? [[0, 15.6]] : [[-1.25, 15.6], [1.25, 15.6], [0, 8.2]]) {
      if (detail < 2) { flat(out, 'detail', F, u - 0.3, u + 0.3, y, y + 1.9, 0.07, VOID); continue; }
      win(out, F, u, y, 0.62, 1.9, detail, { color: STONE2, glass: VOID, frame: 0.16, bars: detail > 2 ? [1, 0] : [0, 0], slot: 'stone', bar: STONE2, d: 0.08, sill: false });
    }
    if (detail < 2) continue;
    const g = GR * Math.sin(Math.PI / 8);
    stud(out, 'beam', G, -g, g, 21.05, 21.25, 0, 0.1, INNER, { bottom: true, ends: false });
    if (detail > 2) {
      for (const j of range(15)) { const u = -g + ((j + 0.5) * 2 * g) / 15; stud(out, 'wood', G, u - 0.15, u + 0.15, 19.2, 21.05, 0, 0.05, BOARDS[(j * 3 + i) % 4], { top: false }); }
      for (const j of range(5)) { const u = -w + 0.5 + (j * (2 * w - 1)) / 4; beam(out, 'beam', F.P(u, 17.5, 0.05), G.P(u, 18.9, 0.05), 0.2, 0.22, INNER); }
      // Rubble: larger blocks standing a little proud of the wall, in courses.
      for (const r of range(26)) for (const j of range(3)) {
        const h = (r * 17 + j * 29 + i * 11) % 23,
          y = 0.7 + r * 0.55,
          s = 0.28 + (h % 5) * 0.08,
          u = -w + 0.6 + ((j + 0.15 + (0.7 * h) / 23) * (2 * w - 1.2)) / 3;
        if ((h * 3 + r) % 4 === 0 || (y > 7.6 && y < 10.6 && Math.abs(u) < 1)) continue;
        stud(out, 'stone', F, u - s, u + s, y, y + 0.36, -0.2, 0.05 + (0.2 * (18.4 - y)) / 17.8, [STONE2, JOINT, STONE][h % 3], { bottom: true });
      }
    }
  }
  if (detail > 1) {
    // The hatch near the top of the roof, toward the lake.
    stud(out, 'detail', tangent(c, 1.75, 90 - (33.7 + 22.5 + 45)), -0.45, 0.45, 30.4, 31.7, -1.3, 0.2, COPPER, { bottom: true });
  }
  // The landing between the bridge and the tower's door, under a lean-to roof.
  const [p, q, z] = [RUN[2] - 15.5, RUN[2] - 2.5, HALF + 4.1];
  if (detail) {
    strip(out, 'beam', [HALF, 0], [z, 0], [0, 1], DECK, [p, q]);
    strip(out, 'beam', [HALF, -0.35], [z, -0.35], [0, -1], DARK, [p, q]);
    const [o0, o1, i0, i1] = [[z + 0.1, LOW - 0.38], [z + 0.1, LOW - 0.28], [EAVE - 0.35, LOW + 0.02], [EAVE - 0.35, LOW + 0.12]],
      [u, v] = [p - 0.2, q + 0.2];
    strip(out, 'tile', o1, i1, [0.2, 1], TILES[0], [u, v]);
    strip(out, 'tile', o0, i0, [-0.2, -1], DARK, [u, v]);
    strip(out, 'tile', o0, o1, [1, 0], INNER, [u, v]);
    strip(out, 'tile', i0, i1, [-1, 0], INNER, [u, v]);
    for (const [w, k] of [[u, -1], [v, 1]]) { const t = along(w); face(out, 'tile', [o0, o1, i1, i0].map((d) => at(w, ...d)), [t[0] * k, 0, t[1] * k], INNER); }
    for (const [v, s] of [[p, -1], [q, 1]]) {
      const t = along(v);
      face(out, 'wood', [at(v, HALF, SKIRT), at(v, z, SKIRT), at(v, z, LOW - 0.3), at(v, HALF, LOW)], [t[0] * s, 0, t[1] * s], BOARD);
      face(out, 'wood', [at(v - s * 0.12, HALF, SKIRT), at(v - s * 0.12, z, SKIRT), at(v - s * 0.12, z, LOW - 0.3), at(v - s * 0.12, HALF, LOW)], [-t[0] * s, 0, -t[1] * s], BOARD2);
    }
  }
}

function build(out, detail) {
  deck(out, detail);
  roof(out, detail);
  supports(out, detail);
  flowers(out, detail);
  porch(out, detail);
  tower(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'wood', 'beam', 'tile', 'glass', 'detail'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const parts = { deck, roof, supports, flowers, porch, tower };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
