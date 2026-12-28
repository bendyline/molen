/**
 * St. John's Episcopal Church on Lafayette Square in Washington (Benjamin Henry Latrobe, 1815-1816; portico and steeple 1820-1822), the
 * "Church of the Presidents": a small stuccoed Greek cross in yellow and white, stretched west to a six-column Doric portico on 16th
 * Street, with a square tower carrying two octagonal belfries and a gilded cap, and a glazed lantern with a gilded dome over the crossing.
 *
 * Frame (footprint.json): +X east, +Z south, toward H Street. The long axis lies at z = AXIS. Roof plans and heights are read off the
 * 2014 airborne laser survey, orders, belfries and doors off photographs. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
/** A bar along Z with cross-section `points` [x, y], left to right over the top; ends at z0 and z1, open below. */
function ridge(out, slot, points, z0, z1, color, { endSlot = slot, endColor = color, front = true, back = true } = {}) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [[x, y], [X, Y]] = [points[i], points[i + 1]];
    quad4(out, slot, [x, y, z1], [X, Y, z1], [X, Y, z0], [x, y, z0], color);
  }
  if (front) face(out, endSlot, points.map(([x, y]) => [x, y, z1]), [0, 0, 1], endColor);
  if (back) face(out, endSlot, points.map(([x, y]) => [x, y, z0]), [0, 0, -1], endColor);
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });
export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.8 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.4 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const YELLOW = rgb('e3d09a'),
  YELLOW2 = rgb('d6c088');
const WHITE = rgb('e4e2da'),
  WHITE2 = rgb('c9c9c4'),
  STEP = rgb('7d5a50');
const SLATE = rgb('56575a'),
  LEAD = rgb('8f9696'),
  GOLD = rgb('c9a13f');
const GLASS = rgb('4d5a60'),
  DARK = rgb('30363a'),
  DOOR = rgb('2f3a35');

const AXIS = -4.7;
/** The crossing's middle. */
const [MX, MZ] = [1.75, -4.8];
const FLOOR = 0.5,
  EAVES = 8.2,
  RIDGE = 10.45;

/** A gabled wing's roof along X (or along Z with `turn`), with thin eaves; `y` is the wall head. */
function gable(out, a, b, half, y, Y, detail, { ends = [true, true] } = {}) {
  const o = 0.55,
    t = 0.3,
    k = (Y - y) / half;
  const y0 = y - k * o * 0.4;
  ridge(out, 'slate', [[-half - o, y0], [0, Y], [half + o, y0]], a, b, SLATE, { front: false, back: false });
  for (const s of [-1, 1]) {
    const x = s * (half + o);
    face(out, 'trim', [[x, y0 - t, a], [x, y0 - t, b], [x, y0, b], [x, y0, a]], [s, 0, 0], WHITE);
    if (detail > 0) face(out, 'trim', [[x, y0 - t, a], [x, y0 - t, b], [s * half, y0 - t, b], [s * half, y0 - t, a]], DOWN, WHITE2);
  }
}

/** The end wall of a gabled wing: a pediment of stucco under white raking cornices, on facade F centred at u = 0. */
function gableEnd(out, F, half, y, Y, detail, { base = true, color = YELLOW } = {}) {
  const w = half + 0.55,
    d = 0.5;
  const P = F.P;
  tri(out, 'stucco', P(-w, y, 0), P(w, y, 0), P(0, Y - 0.05, 0), color);
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    const k = (Y - y) / w;
    face(out, 'trim', [P(s * w, y, d), P(0, Y, d), P(0, Y - 0.42, d), P(s * (w - 0.42 / k), y, d)], out3(F), WHITE);
    face(out, 'slate', [P(s * w, y, d), P(0, Y, d), P(0, Y, -0.4), P(s * w, y, -0.4)], UP, SLATE);
    if (detail > 1) face(out, 'trim', [P(s * (w - 0.42 / k), y, 0), P(s * (w - 0.42 / k), y, d), P(0, Y - 0.42, d), P(0, Y - 0.42, 0)], DOWN, WHITE2);
  }
  if (base) stud(out, 'trim', F, -w, w, y - 0.3, y, 0, d, WHITE, { bottom: true });
  if (detail > 2) {
    const n = 14;
    for (const i of range(n)) flat(out, 'trim', F, -w + ((i + 0.3) * 2 * w) / n, -w + ((i + 0.7) * 2 * w) / n, y - 0.46, y - 0.3, 0.3, WHITE);
  }
}

/** A sash window with a white lintel. */
function sash(out, F, u, y, w, h, detail) {
  if (detail < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.12, GLASS);
  win(out, F, u, y, w, h, detail, { frame: 0.12, color: WHITE, glass: GLASS, bar: WHITE, bars: [1, 1], slot: 'trim', depth: 0.1 });
  stud(out, 'trim', F, u - w / 2 - 0.25, u + w / 2 + 0.25, y + h + 0.1, y + h + 0.38, 0, 0.22, WHITE, { bottom: detail > 2 });
}

/** The walls of a box with a white string, cornice and flat roof. */
function wingBox(out, x0, z0, x1, z1, Y, detail) {
  sweep(out, 'stucco', rect(x0, z0, x1, z1), detail > 1 ? [[0, -1.3], [0, Y - 1.05], [0.07, Y - 1, WHITE, 'trim'], [0.07, Y - 0.72, WHITE, 'trim'], [0, Y - 0.7, WHITE, 'trim'], [0, Y - 0.3], [0.28, Y - 0.2, WHITE2, 'trim'], [0.3, Y, WHITE, 'trim'], [-0.35, Y + 0.02, WHITE, 'trim']] : [[0, -1.3], [0, Y - 0.3], [0.25, Y - 0.15, WHITE2, 'trim'], [0.25, Y, WHITE, 'trim'], [-0.3, Y + 0.02, WHITE, 'trim']], YELLOW);
  cap(out, 'slate', rect(x0 + 0.3, z0 + 0.3, x1 - 0.3, z1 - 0.3), Y + 0.01, LEAD);
}

/** One stage of an octagonal belfry: broad faces with louvred arches, narrow canted corners, a cornice. */
function belfry(out, at, y, Y, w, c, detail, { pediments = false } = {}) {
  const [x, z] = at,
    h = w / 2,
    r = h - c;
  const plan = (o) => {
    const [a, b] = [h + o, r + o * 0.41];
    return [[x - a, z - b], [x - a, z + b], [x - b, z + a], [x + b, z + a], [x + a, z + b], [x + a, z - b], [x + b, z - a], [x - b, z - a]];
  };
  const S = (d, q, col = WHITE) => [d, q, col];
  const p = detail > 1 ? [S(0.12, y), S(0.12, y + 0.35), S(0, y + 0.4), S(0, Y - 0.75), S(0.08, Y - 0.72), S(0.08, Y - 0.5), S(0.16, Y - 0.42), S(0.5, Y - 0.25, WHITE2), S(0.52, Y), S(-0.3, Y + 0.12, LEAD)] : [S(0, y), S(0, Y - 0.5), S(0.5, Y - 0.2, WHITE2), S(0.5, Y), S(-0.3, Y + 0.12, LEAD)];
  sweep(out, 'trim', plan(0), p, WHITE);
  cap(out, 'trim', plan(-0.28), Y + 0.11, LEAD);
  if (detail === 0) return;
  for (const F of sides(x, z, h)) {
    const half = r * 0.42,
      low = y + (Y - y) * 0.24,
      spring = y + (Y - y) * 0.62;
    if (detail === 1) flat(out, 'glass', F, -half, half, low, spring + half * 0.7, 0.12, DARK);
    else {
      const n = detail > 2 ? 5 : 2,
        hole = arch(0, half, low, spring, half, n),
        rim = arch(0, half + 0.18, low, spring, half + 0.18, n);
      pane(out, 'glass', F, hole, 0.05, DARK);
      reveal(out, 'trim', F, rim, hole, 0.14, 0.14, WHITE);
      if (detail > 2) {
        reveal(out, 'trim', F, rim, rim, 0, 0.14, WHITE2);
        reveal(out, 'trim', F, hole, hole, 0.14, 0.04, WHITE2);
        for (let q = low + 0.12; q < spring + half * 0.62; q += 0.24) {
          const g = q > spring ? Math.sqrt(Math.max(0, half * half - (q + 0.1 - spring) ** 2)) : half;
          flat(out, 'trim', F, -g, g, q, q + 0.1, 0.1, WHITE2);
        }
        stud(out, 'trim', F, -0.1, 0.1, spring + half - 0.05, spring + half + 0.34, 0, 0.24, WHITE);
        stud(out, 'trim', F, -half - 0.3, half + 0.3, low - 0.2, low, 0, 0.24, WHITE, { bottom: true });
      }
      for (const s of [-1, 1]) stud(out, 'trim', F, s * (r - 0.14) - 0.13, s * (r - 0.14) + 0.13, y + 0.4, Y - 0.72, 0, 0.1, WHITE, { top: false });
    }
    if (pediments) {
      const e = r + 0.42;
      tri(out, 'trim', F.P(-e, Y, 0.5), F.P(e, Y, 0.5), F.P(0, Y + 0.72, 0.5), detail > 1 ? WHITE2 : WHITE);
      for (const s of [-1, 1]) {
        face(out, 'trim', [F.P(s * e, Y, 0.5), F.P(0, Y + 0.72, 0.5), F.P(0, Y + 0.72, -0.5), F.P(s * e, Y, -0.5)], UP, LEAD);
        if (detail > 1) face(out, 'trim', [F.P(s * e, Y, 0.62), F.P(0, Y + 0.72, 0.62), F.P(0, Y + 0.52, 0.62), F.P(s * (e - 0.5), Y, 0.62)], out3(F), WHITE);
      }
    }
  }
  if (detail > 2)
    for (const k of [0, 1, 2, 3]) {
      const q = plan(0),
        F = wallFace(q[k * 2 + 1], q[(k * 2 + 2) % 8]);
      for (const [a, b] of [[0.2, 0.46], [0.5, 0.76]]) relief(out, F, 0.16, F.length - 0.16, y + (Y - y) * a, y + (Y - y) * b, 2, { color: WHITE2 });
    }
}

/** The steeple: square stuccoed base, two belfries, gilded cap, ball and arrow vane. */
function steeple(out, detail) {
  const at = [-14.3, AXIS],
    sq = (r) => rect(at[0] - r, at[1] - r, at[0] + r, at[1] + r);
  sweep(out, 'stucco', sq(2.15), detail > 1 ? [[0.12, 8.5], [0.12, 11.3], [0.3, 11.35, WHITE, 'trim'], [0.3, 11.6, WHITE, 'trim'], [0, 11.65, WHITE, 'trim'], [0, 13.75], [0.4, 13.9, WHITE2, 'trim'], [0.45, 14.3, WHITE, 'trim'], [-0.4, 14.35, LEAD, 'trim']] : [[0, 8.5], [0, 13.8], [0.45, 13.95, WHITE2, 'trim'], [0.45, 14.3, WHITE, 'trim'], [-0.4, 14.35, LEAD, 'trim']], YELLOW);
  cap(out, 'trim', sq(1.76), 14.33, LEAD);
  if (detail > 1) for (const F of sides(...at, 2.15)) {
    flat(out, 'stucco', F, -1.25, 1.25, 11.95, 13.45, 0.06, YELLOW2);
    if (detail > 2) for (const [a, b, c, e] of [[-1.35, 1.35, 13.4, 13.5], [-1.35, -1.25, 11.95, 13.4], [1.25, 1.35, 11.95, 13.4]]) flat(out, 'stucco', F, a, b, c, e, 0.07, rgb('a8935f'));
  }
  belfry(out, at, 14.3, 19.1, 3.95, 0.6, detail, { pediments: true });
  belfry(out, at, 19.15, 23.2, 3.05, 0.5, detail);
  const n = pick(detail, 5, 8, 12, 24);
  turned(out, 'gold', at, detail > 1 ? [[23.25, 1.1], [23.5, 1.08], [23.52, 0.92], [23.85, 0.88], [24.15, 0.72], [24.35, 0.48], [24.45, 0.12]] : [[23.25, 1.05], [23.8, 0.92], [24.45, 0.12]], n, GOLD);
  if (detail === 0) return;
  turned(out, 'gold', at, [[24.44, 0.12], [24.7, 0.1], [24.8, 0.24], [25, 0.3], [25.2, 0.22], [25.3, 0.04]], pick(detail, 4, 4, 6, 10), GOLD);
  lathe(out, 'gold', at, [[25.28, 0.04, 0.04], [26.3, 0.03, 0.03]], 4, GOLD, { capTop: true });
  if (detail > 1) {
    beam(out, 'gold', [at[0] - 0.8, 25.85, at[1] + 0.35], [at[0] + 0.8, 25.95, at[1] - 0.35], 0.07, 0.07, GOLD);
    for (const s of [1, -1]) face(out, 'gold', [[at[0] + 0.3, 25.98, at[1] - 0.13], [at[0] + 0.95, 26.02, at[1] - 0.42], [at[0] + 0.75, 26.2, at[1] - 0.33], [at[0] + 0.2, 26.12, at[1] - 0.09]], [0.4 * s, 0, 0.92 * s], GOLD);
  }
}

/** The crossing block with its low roof, the glazed lantern and gilded dome with a cross. */
function crossing(out, detail) {
  const [a, b] = [5.75, 5.8];
  const r = (o) => rect(MX - a - o, MZ - b - o, MX + a + o, MZ + b + o);
  sweep(out, 'stucco', r(0), detail > 1 ? [[0, 6.5], [0, 10.35], [0.08, 10.4, WHITE, 'trim'], [0.08, 10.6, WHITE, 'trim'], [0.45, 10.75, WHITE2, 'trim'], [0.5, 11, WHITE, 'trim'], [-0.1, 11.1, SLATE, 'slate']] : [[0, 6.5], [0, 10.6], [0.45, 10.75, WHITE2, 'trim'], [0.45, 11, WHITE, 'trim'], [-0.1, 11.1, SLATE, 'slate']], YELLOW);
  hipRoof(out, 'slate', MX - a, MZ - b, MX + a, MZ + b, 11.08, 12.5, SLATE, { over: 0.1, thick: 0 });
  const at = [MX + 0.35, MZ],
    n = pick(detail, 6, 8, 8, 24);
  if (detail < 2) turned(out, 'trim', at, [[11.6, 1.5], [14.3, 1.5], [14.4, 1.75], [14.75, 1.75]], n, WHITE);
  else {
    turned(out, 'trim', at, [[11.6, 1.85], [12.25, 1.85], [12.3, 1.6], [12.55, 1.55]], n, WHITE);
    turned(out, 'glass', at, [[12.55, 1.42], [14.15, 1.42]], n, GLASS);
    turned(out, 'trim', at, [[14.05, 1.43], [14.1, 1.58], [14.35, 1.58], [14.45, 1.8], [14.75, 1.82], [14.78, 1.6]], n, WHITE);
    for (const i of range(8)) {
      const F = tangent(at, 1.4, i * 45 + 22.5);
      stud(out, 'trim', F, -0.17, 0.17, 12.5, 14.1, -0.1, 0.16, WHITE, { top: false });
      if (detail > 2) {
        const G = tangent(at, 1.42, i * 45);
        flat(out, 'trim', G, -0.04, 0.04, 12.55, 14.1, 0.05, WHITE2);
        flat(out, 'trim', G, -0.45, 0.45, 13.3, 13.37, 0.05, WHITE2);
      }
    }
  }
  turned(out, 'gold', at, detail > 1 ? [[14.74, 1.72], [15.0, 1.68], [15.3, 1.45], [15.55, 1.05], [15.7, 0.55], [15.75, 0.14]] : [[14.74, 1.7], [15.35, 1.3], [15.75, 0.14]], n, GOLD);
  if (detail === 0) return;
  turned(out, 'gold', at, [[15.74, 0.16], [16, 0.12], [16.1, 0.26], [16.3, 0.26], [16.42, 0.1], [16.5, 0.07]], pick(detail, 4, 4, 5, 10), GOLD);
  beam(out, 'gold', [at[0], 16.45, at[1]], [at[0], 17.75, at[1]], 0.13, 0.13, GOLD);
  beam(out, 'gold', [at[0], 17.3, at[1] - 0.4], [at[0], 17.3, at[1] + 0.4], 0.13, 0.13, GOLD);
}

/** The portico on 16th Street. */
function portico(out, detail) {
  const F = facade([-18.75, AXIS], [0, 1]),
    back = 2.9;
  // Steps, floor, the wall behind with its door and fanlight.
  for (const [i, y] of (detail > 1 ? [0.17, 0.34, FLOOR] : [FLOOR]).entries()) stud(out, 'stucco', F, -6.1 + i * 0.05, 6.1 - i * 0.05, -1.3, y, -back, 1.15 - i * 0.36, STEP);
  flat(out, 'stucco', F, -5.5, 5.5, FLOOR, 7.2, -back, YELLOW);
  const n = detail > 2 ? 8 : 3;
  if (detail) {
    flat(out, 'glass', F, -0.95, 0.95, FLOOR, 3.9, -back + 0.12, DOOR);
    pane(out, 'glass', F, arch(0, 1.5, 4.95, 5, 1.5, n), -back + 0.12, DARK);
  }
  if (detail > 1) {
    flat(out, 'trim', F, -5.5, 5.5, 4.78, 4.95, -back + 0.1, WHITE);
    stud(out, 'trim', F, -1.35, 1.35, 3.95, 4.35, -back, -back + 0.25, WHITE);
    for (const s of [-1, 1]) flat(out, 'trim', F, s * 1.12 - 0.17, s * 1.12 + 0.17, FLOOR, 3.95, -back + 0.13, WHITE);
  }
  if (detail > 2) {
    for (const i of range(7)) {
      const a = (Math.PI * (i + 1)) / 8,
        c = [Math.cos(a), Math.sin(a)];
      face(out, 'trim', [[0.25, -0.02], [1.45, -0.03], [1.45, 0.03], [0.25, 0.02]].map(([r, t]) => F.P(r * c[0] - t * c[1], 5 + r * c[1] + t * c[0], -back + 0.18)), out3(F), WHITE);
    }
    for (const r of [0.3, 0.78, 1.16]) reveal(out, 'trim', F, arch(0, r + 0.05, 5, 5, r + 0.05, n), arch(0, r, 5, 5, r, n), -back + 0.17, -back + 0.17, WHITE);
    lathe(out, 'gold', [-19.2, AXIS], [[3.5, 0.12, 0.12], [3.95, 0.2, 0.2], [4.05, 0.05, 0.05], [7.1, 0.02, 0.02]], 5, DARK, {});
  }
  for (const s of [-1, 1]) {
    // Antae and the returns of the portico.
    const G = facade([-18.75, AXIS + s * 5.5], [1, 0]);
    const H = s > 0 ? G : facade([-18.75, AXIS - 5.5], [-1, 0]);
    const u = (x) => (s > 0 ? x : -x);
    const [a, b] = [u(2.35), u(3)].sort((p, q) => p - q);
    flat(out, 'stucco', H, a, b, FLOOR, 7.1, 0, YELLOW);
    if (detail > 1) face(out, 'stucco', [[-16.4, FLOOR, AXIS + s * 5.5], [-16.4, 7.1, AXIS + s * 5.5], [-16.4, 7.1, AXIS + s * 5], [-16.4, FLOOR, AXIS + s * 5]], [-1, 0, 0], YELLOW);
  }
  // Columns and entablature on three sides.
  for (const i of range(6)) {
    const at = [-18.4, AXIS - 5.25 + i * 2.1];
    if (detail < 2) lathe(out, 'trim', at, [[FLOOR, 0.4, 0.4], [7.1, 0.34, 0.34]], detail ? 5 : 3, WHITE, { capTop: false });
    else {
      lathe(out, 'trim', at, detail > 2 ? [[FLOOR, 0.52, 0.52], [FLOOR + 0.12, 0.52, 0.52], [FLOOR + 0.16, 0.4, 0.4], [2.8, 0.395, 0.395], [6.6, 0.325, 0.325], [6.62, 0.37, 0.37], [6.68, 0.33, 0.33], [6.78, 0.34, 0.34], [6.9, 0.45, 0.45]] : [[FLOOR, 0.45, 0.45], [6.7, 0.33, 0.33], [6.9, 0.44, 0.44]], detail > 2 ? 18 : 8, WHITE, { capTop: false });
      block(out, 'trim', at[0] - 0.47, at[1] - 0.47, at[0] + 0.47, at[1] + 0.47, 6.88, 7.1, WHITE, { bottom: detail > 2, top: false });
    }
  }
  const path = [[-15.85, AXIS - 5.65], [-18.85, AXIS - 5.65], [-18.85, AXIS + 5.65], [-15.85, AXIS + 5.65]];
  const p = detail > 1 ? [[-0.8, 7.1, WHITE], [0, 7.1, WHITE], [0, 7.35, WHITE], [0.06, 7.37, WHITE], [0.06, 7.45, WHITE], [0, 7.47, YELLOW, 'stucco'], [0, EAVES - 0.25, YELLOW, 'stucco']] : [[-0.8, 7.1, WHITE], [0, 7.1, WHITE], [0, 7.45, WHITE], [0, EAVES - 0.25, YELLOW, 'stucco']];
  sweep(out, 'trim', path, detail ? p : p.slice(1), WHITE, { closed: false });
  if (detail) sweep(out, 'trim', [[-18.05, AXIS - 4.85], [-18.05, AXIS + 4.85]].reverse(), [[0, 7.1], [0, 7.6]], WHITE2, { closed: false });
  if (detail) face(out, 'trim', [[-18.1, 7.6, AXIS - 5.4], [-15.85, 7.6, AXIS - 5.4], [-15.85, 7.6, AXIS + 5.4], [-18.1, 7.6, AXIS + 5.4]], DOWN, WHITE2);
}

function build(out, detail) {
  // Long arm to the west and its portico.
  const W = facade([-18.85, AXIS], [0, 1]);
  for (const s of [-1, 1]) {
    const z = AXIS + s * 5.5,
      F = s > 0 ? facade([-15.85, z], [1, 0]) : facade([-4, z], [-1, 0]);
    const u = (x) => (s > 0 ? x + 15.85 : -4 - x);
    flat(out, 'stucco', F, 0, 11.85, -1.3, EAVES - 0.2, 0, YELLOW);
    if (detail > 1) flat(out, 'trim', F, 0, 11.85, 7.35, 7.5, 0.1, WHITE);
    for (const x of [-14.2, -12]) if (detail > 1) sash(out, F, u(x), 6, 0.9, 0.9, detail);
    for (const x of [-9, -6.4]) sash(out, F, u(x), 3, 1.2, 2.9, detail);
  }
  portico(out, detail);
  const along = placed(out, { z: AXIS, turn: 90 });
  gable(along, -18.85, -3.9, 5.5, EAVES, RIDGE, detail);
  gableEnd(out, W, 5.5, EAVES - 0.1, RIDGE, detail);
  // Short arms, north and south, with a tall round-headed window between two flat ones.
  for (const s of [-1, 1]) {
    const z = s > 0 ? 4.35 : -13.75,
      F = facade([MX, z], [s, 0]);
    flat(out, 'stucco', F, -5.5, 5.5, -1.3, EAVES, 0, YELLOW);
    gableEnd(out, F, 5.5, EAVES - 0.1, 10.55, detail, {});
    const over = placed(out, { x: MX });
    gable(over, s > 0 ? 0.5 : z, s > 0 ? z : -10, 5.5, EAVES, 10.55, detail);
    for (const e of [-1, 1]) {
      const G = e > 0 ? facade([MX + 5.5, z], [0, -1]) : facade([MX - 5.5, z], [0, 1]);
      const [a, b] = [e * s * -0, e * s * 4].sort((p, q) => p - q);
      flat(out, 'stucco', G, a, b, -1.3, EAVES - 0.2, 0, YELLOW);
    }
    if (detail < 2) {
      flat(out, 'glass', F, -0.9, 0.9, 2.6, 6.5, 0.12, GLASS);
      for (const e of [-1, 1]) flat(out, 'glass', F, e * 3.2 - 0.6, e * 3.2 + 0.6, 2.6, 5.4, 0.12, GLASS);
    } else {
      win(out, F, 0, 2.6, 1.9, 4.1, detail, { head: 'round', frame: 0.18, color: WHITE, glass: GLASS, bar: WHITE, bars: [2, 3], slot: 'trim', depth: 0.14 });
      for (const e of [-1, 1]) sash(out, F, e * 3.2, 2.6, 1.2, 2.8, detail);
      flat(out, 'trim', F, -5.5, -1.25, 5.95, 6.1, 0.1, WHITE);
      flat(out, 'trim', F, 1.25, 5.5, 5.95, 6.1, 0.1, WHITE);
    }
  }
  // The chancel to the east, with its Palladian window, and the low rooms round it.
  const E = facade([15.2, AXIS], [0, -1]);
  flat(out, 'stucco', E, -5.5, 5.5, -1.3, EAVES, 0, YELLOW);
  gableEnd(out, E, 5.5, EAVES - 0.1, 10.5, detail);
  gable(along, 7, 15.2, 5.5, EAVES, 10.5, detail);
  for (const s of [-1, 1]) {
    const F = s > 0 ? facade([7, AXIS + 5.5], [1, 0]) : facade([15.2, AXIS - 5.5], [-1, 0]);
    flat(out, 'stucco', F, 0, 8.2, -1.3, EAVES - 0.2, 0, YELLOW);
  }
  if (detail < 2) flat(out, 'glass', E, -2, 2, 4, 6.8, 0.12, GLASS);
  else {
    win(out, E, 0, 3.4, 1.7, 3.6, detail, { head: 'round', frame: 0.18, color: WHITE, glass: GLASS, bar: WHITE, bars: [2, 3], slot: 'trim', depth: 0.14 });
    for (const e of [-1, 1]) sash(out, E, e * 1.95, 3.4, 0.7, 2.4, detail);
  }
  wingBox(out, 7.2, 0.7, 15, 4.4, 4.7, detail);
  wingBox(out, 7.2, -15, 15, -10.2, 8.1, detail);
  for (const x of [9.2, 12.8]) sash(out, facade([0, 4.4], [1, 0]), x, 1.1, 1.1, 2.1, detail);
  for (const x of [9.2, 12.8]) for (const y of [1.3, 4.7]) sash(out, facade([0, -15], [-1, 0]), -x, y, 1.1, 1.9, detail);
  if (detail > 1) {
    // The low bow on H Street.
    const n = detail > 2 ? 10 : 5,
      pts = range(n + 1).map((i) => [11.2 - 4 * Math.cos((i / n) * Math.PI), 4.35 + 2.3 * Math.sin((i / n) * Math.PI)]);
    sweep(out, 'stucco', pts, [[0, -1.3], [0, 1.9], [0.15, 1.95, WHITE2, 'trim'], [0.15, 2.2, WHITE, 'trim'], [-0.15, 2.22, WHITE, 'trim']], YELLOW, { closed: false });
    face(out, 'slate', pts.map(([x, z]) => [x, 2.2, z]), UP, LEAD);
  }
  // Vestry wings beside the portico, each with a door to the street.
  for (const s of [-1, 1]) {
    const [z0, z1] = s > 0 ? [0.8, 4.7] : [-14.1, -10.2];
    wingBox(out, -15.6, z0, -10.8, z1, 5.6, detail);
    const F = facade([-15.6, (z0 + z1) / 2 + (s > 0 ? 0.1 : -0.1)], [0, 1]);
    if (detail < 2) flat(out, 'glass', F, -0.65, 0.65, 0.3, 2.9, 0.12, DOOR);
    else {
      flat(out, 'glass', F, -0.65, 0.65, 0.3, 2.9, 0.08, DOOR);
      stud(out, 'trim', F, -1, 1, 2.9, 3.25, 0, 0.16, WHITE, { bottom: true });
      for (const e of [-1, 1]) flat(out, 'trim', F, e * 0.75 - 0.1, e * 0.75 + 0.1, 0.3, 2.9, 0.1, WHITE);
      stud(out, 'stucco', F, -1.2, 1.2, -1.3, 0.3, 0, 0.7, STEP);
      if (detail > 2) {
        for (const e of [-1, 1]) for (const [a, b] of [[0.5, 1.5], [1.65, 2.3]]) flat(out, 'glass', F, e * 0.32 - 0.22, e * 0.32 + 0.22, a, b, 0.12, rgb('3d4a44'));
        const [lx, , lz] = F.P(0, 0, 0.35);
        lathe(out, 'gold', [lx, lz], [[3.75, 0.08, 0.08], [4.15, 0.2, 0.2], [4.3, 0.04, 0.04]], 5, DARK, { capBottom: true });
      }
    }
    const G = s > 0 ? facade([-13.2, z1], [1, 0]) : facade([-13.2, z0], [-1, 0]);
    sash(out, G, 0, 1, 0.7, 2.6, detail);
  }
  crossing(out, detail);
  steeple(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['trim', 'stucco', 'slate', 'gold', 'glass'] });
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
