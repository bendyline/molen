/**
 * National Cathedral of Romania (People's Salvation Cathedral), Bucharest: begun 2010, consecrated 2018, its outside
 * finished in 2025. A five-domed Orthodox church in Romanian Revival dress: a central dome 133 m to the top of its
 * cross over a colonnaded drum, a bell tower over the west porch, six octagonal turrets on square towers, two side
 * apses and an altar apse with a ring of columns, all under gilded roofs. It stands on a paved terrace; to the west
 * lie the stairs, the plaza, two long porticos with domed pavilions, two curved porticos and the two gate towers.
 *
 * Frame (footprint.json): the middle of the central dome is the origin, +X runs east along the axis to the altar
 * apse, +Z south. Y = 0 is the plaza; the church floor is FLOOR above it, and the church is drawn in heights over that
 * floor, as the architects' section gives them. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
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
/** A balustrade along a path: rails and piers round dark gaps with balusters in them. */
function balustrade(out, path, y, h, detail, { closed = false, color, dark, thick = 0.4, slot = 'trim', step = 0.45, every = 9 } = {}) {
  sweep(out, slot, path, [[0, y], [0, y + h], [-thick, y + h], [-thick, y]], color, { closed });
  if (detail < 2) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length < 0.9) continue;
    const bays = Math.max(1, Math.round(F.length / (step * every + 0.5)));
    for (const b of range(bays)) {
      const a0 = (F.length * b) / bays + 0.25,
        a1 = (F.length * (b + 1)) / bays - 0.25;
      if (a1 - a0 < 0.4) continue;
      flat(out, slot, F, a0, a1, y + h * 0.2, y + h * 0.8, 0.05, dark);
      if (detail < 3) continue;
      const m = Math.max(1, Math.round((a1 - a0) / step));
      for (const k of range(m)) {
        const u = a0 + ((a1 - a0) * (k + 0.5)) / m;
        pane(out, slot, F, [[u - step * 0.18, y + h * 0.2], [u - step * 0.3, y + h * 0.42], [u - step * 0.14, y + h * 0.8], [u + step * 0.14, y + h * 0.8], [u + step * 0.3, y + h * 0.42], [u + step * 0.18, y + h * 0.2]], 0.1, color);
      }
    }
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** Draws the +Z half and its mirror image across z = `z`. */
function twice(out, draw, z = 0) {
  draw(placed(out, { z }), 1);
  draw(placed(out, { z, turn: 180, flip: true }), -1);
}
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  gold: { slot: 'roof', graph: 'metal_painted', roughness: 0.38, metallic: 0.4 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const STONE = rgb('ebe5d3'),
  TRIM = rgb('d9cec2'),
  SHADE = rgb('beb3a6'),
  PLINTH = rgb('dfd7ca'),
  GOLD = rgb('cda650'),
  GOLD_2 = rgb('ab8636'),
  GLASS = rgb('33424d'),
  DARK = rgb('57504a'),
  DOOR = rgb('3d2b1e'),
  LOUVRE = rgb('b79c45'),
  PAVE = rgb('dcd8d0'),
  PAVE_2 = rgb('acadac'),
  STEP = rgb('cdb9aa'),
  PLAZA = rgb('a5a4a1'),
  INNER = rgb('91887b');
const FLOOR = 6.05,
  TERRACE = -2,
  FOOT = -3.2;

// ---------------------------------------------------------------------------------------- the plan of the church

/** The altar apse: middle, wall radius, ring of columns. */
const EAST = [30, 0];
const polar = ([x, z], r, a) => [x + r * Math.cos((a * Math.PI) / 180), z + r * Math.sin((a * Math.PI) / 180)];
/** The three towers of the south side: [x0, x1, middle of the turret]. */
const TOWERS = [[-64.1, -50.1, -57.1], [-25.4, -12.4, -18.9], [12.4, 25.5, 19]];
const TZ = 21.4;

/**
 * The outer wall of the south half, west to east. `h` is the half-width of the west block (it steps in high up),
 * `c` the bevel of the towers' corners.
 */
function half(h, c, detail) {
  const t = ([x0, x1], a, b) => (c ? [[x0, a], [x0, 27.7 - c], [x0 + c, 27.7], [x1 - c, 27.7], [x1, 27.7 - c], [x1, b]] : [[x0, a], [x0, 27.7], [x1, 27.7], [x1, b]]);
  const apse = detail ? [[-8.1, 23.4], [-8.1, 27.6], [-6.3, 31.6], [-2.5, 33.8], [2.5, 33.8], [6.3, 31.6], [8.1, 27.6], [8.1, 23.4]] : [[-8.1, 23.4], [-6.4, 31.5], [6.4, 31.5], [8.1, 23.4]];
  const east = (detail > 1 ? [85.5, 66.5, 47.5, 28.5, 9.5] : detail ? [80, 40, 12] : [75, 30]).map((a) => polar(EAST, detail > 1 ? 15.61 : 15.9, a));
  return [
    [-72.2, 0], [-72.2, h], [-63.3, h], [-63.3, 15.2],
    ...t(TOWERS[0], 15.2, 19.6), ...t(TOWERS[1], 19.6, 23.4), ...apse, ...t(TOWERS[2], 23.4, east[0][1]),
    ...east, [east.at(-1)[0], 0],
  ];
}

// ---------------------------------------------------------------------------------------------- parts used twice

/** An arched light: glass in a splayed frame that closes against the wall all round. */
function light(out, F, u, low, w, h, detail, { frame = 0.3, d = 0, glass = GLASS, depth = 0.17, bars = 2, n = 3 } = {}) {
  const r = w / 2,
    s = low + h - r;
  if (detail < 2) return flat(out, 'glass', F, u - r, u + r, low, low + h - r * 0.4, d + 0.12, glass);
  if (detail < 3) {
    if (frame) pane(out, 'trim', F, arch(u, r + frame, low, s, r + frame, 2), d + 0.12, TRIM);
    return pane(out, 'glass', F, arch(u, r, low, s, r, 2), d + 0.2, glass);
  }
  const i = arch(u, r, low, s, r, n);
  pane(out, 'glass', F, i, d + 0.04, glass);
  if (frame) {
    const o = arch(u, r + frame, low, s, r + frame, n);
    reveal(out, 'trim', F, o, i, d + depth, d + 0.04, TRIM);
    reveal(out, 'trim', F, o, o, d, d + depth, TRIM);
  }
  for (const k of range(bars)) {
    const y = low + ((s - low) * (k + 1)) / bars;
    flat(out, 'glass', F, u - r, u + r, y - 0.05, y + 0.05, d + 0.08, SHADE);
  }
}

/** One framed window with a carved panel under it; `low` is the foot of the glass. */
function framed(out, F, u, low, detail, { w = 1.5, h = 3.6, d = 0, frame = 0.62 } = {}) {
  light(out, F, u, low, w, h, detail, { frame, d, n: low > 30 ? 2 : 3 });
  if (detail < 2) return;
  const a = w / 2 + frame;
  if (detail < 3) return flat(out, 'trim', F, u - a, u + a, low - 1.3, low, d + 0.12, TRIM);
  stud(out, 'trim', F, u - a, u + a, low - 1.35, low, d, d + 0.16, TRIM, { bottom: true });
  flat(out, 'trim', F, u - w * 0.42, u + w * 0.42, low - 0.95, low - 0.45, d + 0.22, SHADE);
}

/** The tall frame of the middle storeys: two windows and a rosette between them under one arch. */
function tall(out, F, u, detail) {
  if (detail < 2) {
    for (const y of [18.6, 27.6]) flat(out, 'glass', F, u - 0.75, u + 0.75, y, y + 3.5, 0.12, GLASS);
    return;
  }
  const n = detail > 2 ? 3 : 2,
    o = arch(u, 1.5, 15.7, 31.8, 1.5, n);
  if (detail < 3) {
    pane(out, 'trim', F, o, 0.12, TRIM);
    for (const y of [18.6, 27.6]) flat(out, 'glass', F, u - 0.75, u + 0.75, y, y + 3.4, 0.2, GLASS);
    return pane(out, 'trim', F, ring(u, 25.1, 0.8, 0.8, 5), 0.2, SHADE);
  }
  const i = arch(u, 1, 16.1, 31.5, 1, n),
    P = F.P;
  reveal(out, 'trim', F, o, i, 0.17, 0.03, TRIM);
  reveal(out, 'trim', F, o, o, 0, 0.17, TRIM);
  quad4(out, 'trim', P(u - 1.5, 15.7, 0.17), P(u + 1.5, 15.7, 0.17), P(u + 1, 16.1, 0.03), P(u - 1, 16.1, 0.03), TRIM);
  quad4(out, 'trim', P(u - 1.5, 15.7, 0), P(u + 1.5, 15.7, 0), P(u + 1.5, 15.7, 0.17), P(u - 1.5, 15.7, 0.17), TRIM);
  for (const y of [18.6, 27.6]) {
    light(out, F, u, y, 1.5, 3.7, detail, { frame: 0, n: 2 });
    flat(out, 'trim', F, u - 0.98, u + 0.98, y - 1, y - 0.12, 0.1, TRIM);
    flat(out, 'trim', F, u - 0.7, u + 0.7, y - 0.78, y - 0.34, 0.15, SHADE);
  }
  pane(out, 'trim', F, ring(u, 25.1, 0.86, 0.86, 10), 0.1, SHADE);
  pane(out, 'trim', F, ring(u, 25.1, 0.6, 0.6, 8), 0.16, TRIM);
}

/** A slim round column with a flaring capital. */
function shaft(out, at, r, y, Y, detail, sides = 8) {
  if (detail < 2) return lathe(out, 'trim', at, [[y, r, r], [Y, r, r]], 4, TRIM, { capTop: false });
  if (detail < 3) return lathe(out, 'trim', at, [[y, r * 1.1, r * 1.1], [Y - r * 2, r * 0.9, r * 0.9], [Y, r * 1.4, r * 1.4]], 4, TRIM);
  const c = r * 2.1;
  if (sides < 8) return lathe(out, 'trim', at, [[y, r * 1.15, r * 1.15], [Y - c, r * 0.9, r * 0.9], [Y - c * 0.2, r * 1.42, r * 1.42], [Y, r * 1.42, r * 1.42]], sides, TRIM);
  lathe(out, 'trim', at, [[y, r * 1.35, r * 1.35], [y + r * 0.55, r * 1.28, r * 1.28], [y + r * 0.75, r, r], [Y - c, r * 0.88, r * 0.88], [Y - c * 0.2, r * 1.42, r * 1.42], [Y, r * 1.42, r * 1.42]], sides, TRIM);
}

/** One bay of an arcade: the wall over the capitals with its arch, soffit and moulded edge. */
function bay(out, F, a, b, wide, spring, top, thick, detail, { color = STONE, edge = 0.42, n = 3, ring: moulded = true, lap = 0, back = true } = {}) {
  const u = (a + b) / 2,
    low = spring - 0.25,
    P = F.P,
    o = arch(u, wide, low, spring, wide, n);
  if (detail < 3) return pane(out, 'trim', F, o, 0.06, INNER);
  pierced(out, 'stone', F, a, b, low, top, o, 0, color);
  if (back) pierced(out, 'stone', F, a - lap, b + lap, low, top, o, -thick, color, true);
  reveal(out, 'stone', F, o, o, moulded ? 0.15 : 0, -thick, TRIM);
  if (moulded) reveal(out, 'trim', F, arch(u, wide + edge, low, spring, wide + edge, n), o, 0, 0.15, TRIM);
  // The undersides of the wall on each side of the opening, over the capitals.
  for (const [p, q, i, j] of [[a, u - wide, lap, 0], [u + wide, b, 0, lap]]) quad4(out, 'stone', P(p - i, low, -thick), P(q + j, low, -thick), P(q, low, 0), P(p, low, 0), TRIM);
}

/** A gilded cross with budded ends; its arms run north and south. */
function cross(out, [x, z], y, h, detail) {
  const t = h * 0.032 + 0.05,
    a = h * 0.2,
    m = y + h * 0.7;
  if (detail < 2) {
    const e = t * 1.4;
    face(out, 'gold', [[x, y, z - e], [x, y, z + e], [x, y + h, z + e], [x, y + h, z - e]], [-1, 0, 0], GOLD_2);
    return face(out, 'gold', [[x - 0.05, m - e, z - a], [x - 0.05, m - e, z + a], [x - 0.05, m + e, z + a], [x - 0.05, m + e, z - a]], [-1, 0, 0], GOLD_2);
  }
  block(out, 'gold', x - t, z - t, x + t, z + t, y, y + h, GOLD_2);
  block(out, 'gold', x - t, z - a, x + t, z + a, m - t, m + t, GOLD_2, { bottom: true });
  if (detail < 3 || h < 5) return;
  for (const [dy, dz] of [[y + h, 0], [m, -a], [m, a]]) lathe(out, 'gold', [x, z + dz], [[dy - t * 2, 0, 0], [dy, t * 2.1, t * 2.1], [dy + t * 2, 0, 0]], 4, GOLD);
}

/** Rings of one plan (points round the middle) scaled by [height, scale], to a point where the last scale is 0. */
function hood(out, slot, [x, z], plan, layers, color, top = false) {
  const n = plan.length;
  const at = ([y, s], i) => [x + plan[i % n][0] * s, y, z + plan[i % n][1] * s];
  for (let j = 0; j + 1 < layers.length; j++)
    for (const i of range(n)) {
      const [a, b] = [at(layers[j], i), at(layers[j], i + 1)];
      if (layers[j + 1][1]) quad4(out, slot, a, b, at(layers[j + 1], i + 1), at(layers[j + 1], i), color);
      else tri(out, slot, a, b, [x, layers[j + 1][0], z], color);
    }
  if (top) fan(out, slot, range(n).map((i) => at(layers.at(-1), i)), color);
}
/** Raised ribs up such a dome, at every `every`-th plan point. */
function ribs(out, [x, z], plan, layers, wide, every = 1) {
  const n = plan.length,
    sink = wide * Math.tan(Math.PI / n) + 0.02,
    up = 0.17;
  plan.forEach(([px, pz], i) => {
    if (i % every) return;
    const l = Math.hypot(px, pz),
      [nx, nz] = [px / l, pz / l];
    const p = ([y, s], k) => {
      const e = k * wide * (0.35 + 0.65 * s),
        d = k ? -sink : up;
      return [x + px * s + nx * d - nz * e, y + d * 0.4, z + pz * s + nz * d + nx * e];
    };
    for (let j = 0; j + 1 < layers.length; j++) {
      const [A, B] = [layers[j], layers[j + 1]];
      quad4(out, 'gold', p(A, 1), p(A, 0), p(B, 0), p(B, 1), GOLD_2);
      quad4(out, 'gold', p(A, 0), p(A, -1), p(B, -1), p(B, 0), GOLD_2);
    }
    face(out, 'gold', [p(layers[0], -1), p(layers[0], 0), p(layers[0], 1)], DOWN, GOLD_2);
  });
}
/** A standing seam up a roof along `path`: two faces meeting in a crest, so it closes on the roof under it. */
function seam(out, path, wide = 0.17, up = 0.14) {
  const [P, Q] = [path[0], path.at(-1)],
    l = Math.hypot(Q[0] - P[0], Q[2] - P[2]),
    h = [(Q[0] - P[0]) / l, (Q[2] - P[2]) / l],
    s = [-h[1], 0, h[0]];
  const lean = path.slice(1).map((q, i) => {
    const [x, y] = [Math.hypot(q[0] - path[i][0], q[2] - path[i][2]) * Math.sign((q[0] - path[i][0]) * h[0] + (q[2] - path[i][2]) * h[1]), q[1] - path[i][1]],
      L = Math.hypot(x, y);
    return [-y / L, x / L];
  });
  const at = (i, k) => {
    const [a, b] = [lean[Math.max(0, i - 1)], lean[Math.min(lean.length - 1, i)]],
      n = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      d = k ? -0.03 : up;
    return [path[i][0] + s[0] * k * wide + h[0] * n[0] * d, path[i][1] + n[1] * d, path[i][2] + s[2] * k * wide + h[1] * n[0] * d];
  };
  for (const i of range(path.length - 1))
    for (const k of [-1, 1]) face(out, 'gold', [at(i, k), at(i, 0), at(i + 1, 0), at(i + 1, k)], [h[0] * lean[i][0] + s[0] * k, lean[i][1], h[1] * lean[i][0] + s[2] * k], GOLD_2);
  const e = path.length - 1;
  face(out, 'gold', [at(0, -1), at(0, 0), at(0, 1)], [-h[0], -0.5, -h[1]], GOLD_2);
  face(out, 'gold', [at(e, -1), at(e, 0), at(e, 1)], [h[0], 0.5, h[1]], GOLD_2);
}
/** A regular plan with flat sides facing the axes, counterclockwise from above. */
const regular = (n, apothem) => range(n).map((i) => polar([0, 0], apothem / Math.cos(Math.PI / n), -((i + 0.5) * 360) / n));
/** Discs set low on the faces of a dome. */
function studs(out, [x, z], plan, y, s, r) {
  plan.forEach((a, i) => {
    const b = plan[(i + 1) % plan.length];
    const F = wallFace([x + a[0] * s, z + a[1] * s], [x + b[0] * s, z + b[1] * s]);
    const rim = ring(F.length / 2, y, r, r, 8).map(([u, v]) => F.P(u, v, 0.02));
    for (const k of range(8)) face(out, 'gold', [rim[k], rim[(k + 1) % 8], F.P(F.length / 2, y, 0.24)], out3(F), GOLD_2);
  });
}

/** Dome profile as [share of the height, share of the radius]. */
const EGG = [[0, 1], [0.24, 1], [0.45, 0.925], [0.63, 0.785], [0.79, 0.585], [0.92, 0.34], [1, 0.1]];
const profile = (y, h, detail) => (detail > 2 ? EGG : detail > 1 ? [EGG[0], [0.32, 0.98], [0.66, 0.75], EGG[6]] : [EGG[0], [0.45, 0.92], [1.05, 0]]).map(([a, s]) => [y + h * a, s]);

// ------------------------------------------------------------------------------------------------ the six turrets

function turret(out, x, detail) {
  const at = [x, TZ],
    P = (a, n = 8) => regular(n, a);
  const dome = profile(62.6, 7, detail);
  if (detail === 0) {
    hood(out, 'stone', at, P(4.9, 4), [[45, 1], [62.6, 1.02]], STONE);
    return hood(out, 'gold', at, P(5, 4), dome, GOLD);
  }
  if (detail === 1) {
    hood(out, 'stone', at, P(5), [[45, 1], [61.4, 0.94]], STONE);
    hood(out, 'trim', at, P(4.7), [[61.4, 1], [62.6, 1.16], [62.65, 1.03]], TRIM);
    for (const k of range(8)) flat(out, 'glass', tangent(at, 4.78, k * 45), -0.6, 0.6, 53.2, 59, 0.15, GLASS);
    return hood(out, 'gold', at, P(4.85), dome, GOLD);
  }
  const w = 4.65 * Math.tan(Math.PI / 8);
  if (detail === 2) {
    hood(out, 'stone', at, P(5.2), [[45, 1], [52.2, 1], [52.6, 0.894], [61.2, 0.894]], STONE);
    for (const k of range(8)) {
      const F = tangent(at, 4.65, k * 45);
      bay(out, F, -w, w, 1.36, 58.2, 61.4, 0.9, detail, { lap: -0.373, back: false });
      flat(out, 'trim', F, -1.36, 1.36, 52.9, 57.95, 0.06, INNER);
      flat(out, 'glass', F, -0.43, 0.43, 53.7, 58.6, 0.14, GLASS);
    }
  } else {
    hood(out, 'stone', at, P(5.2), [[45, 1], [50.7, 1], [51, 0.95], [52.7, 0.97], [52.7, 0.7]], STONE);
    hood(out, 'stone', at, P(3.75), [[52.7, 1], [61.4, 1]], STONE);
    for (const k of range(8)) {
      bay(out, tangent(at, 4.65, k * 45), -w, w, 1.36, 58.2, 61.4, 0.9, detail, { lap: -0.373, back: false });
      light(out, tangent(at, 3.75, k * 45), 0, 53.7, 0.85, 5.2, detail, { frame: 0.18, bars: 3, n: 2 });
      shaft(out, polar(at, 4.62, k * 45 + 22.5), 0.38, 52.7, 58, detail, 6);
    }
  }
  hood(out, 'trim', at, P(1), detail > 2 ? [[61.2, 4.65], [61.7, 4.95], [62.2, 5.6], [62.6, 5.65], [62.7, 4.6]] : [[61.2, 4.65], [62.2, 5.65], [62.7, 4.9]], TRIM);
  hood(out, 'gold', at, P(4.95), dome, GOLD);
  ribs(out, at, P(4.95), dome.slice(detail > 2 ? 1 : 0), detail > 2 ? 0.2 : 0.26);
  if (detail > 2) {
    hood(out, 'gold', at, P(5.08), [[62.65, 0.95], [62.75, 1], [63.4, 0.975]], GOLD_2);
    studs(out, at, P(4.95), 65, 0.975, 0.55);
    lathe(out, 'gold', at, [[69.5, 0.6, 0.6], [69.9, 0.62, 0.62], [70, 0.25, 0.25], [70.3, 0.4, 0.4], [70.7, 0, 0]], 6, GOLD_2);
  }
  cross(out, at, 69.6, 3.4, detail);
}

// --------------------------------------------------------------------------------------- the central block and dome

function dome(out, detail) {
  const O = [0, 0],
    n = detail ? 16 : 8,
    P = (a, m = n) => regular(m, a);
  // The square block and its roof.
  block(out, 'stone', -15.5, -15.5, 15.5, 15.5, 45, 63.8, STONE, { top: false });
  const sq = rect(-15.5, -15.5, 15.5, 15.5);
  if (detail) sweep(out, 'trim', sq, detail > 2 ? [[0, 62.4], [0.3, 62.6], [0.3, 63.3], [1.2, 64.1], [1.6, 64.2], [1.6, 65]] : [[0, 62.8], [1.6, 64.1], [1.6, 65]], TRIM);
  sweep(out, 'gold', sq, detail ? [[1.6, 65], [detail > 1 ? -2 : -5.5, detail > 1 ? 66.8 : 67.6]] : [[0, 63.8], [1.4, 64.6], [-5.5, 67.6]], GOLD);
  if (detail > 1) cap(out, 'gold', rect(-13.5, -13.5, 13.5, 13.5), 66.8, GOLD);
  if (detail)
    for (const F of sides(0, 0, 15.5)) {
      for (const k of [-1, 0, 1]) framed(out, F, k * 5.4, 57.2, detail, { w: 1.6, h: 3.4, frame: 0.7 });
      if (detail > 2) for (const k of range(9)) seam(out, [F.P(-14 + k * 3.5, 65.02, 1.55), F.P(-14 + k * 3.5, 66.8, -1.95)], 0.13, 0.12);
    }
  // The ring of shields, the colonnade round the drum, the attic.
  if (detail < 2) {
    hood(out, 'stone', O, P(14.6), detail ? [[65.4, 1], [72.2, 0.98], [72.4, 0.9], [86.5, 0.9], [90, 0.95]] : [[65.2, 1], [72.2, 0.98], [90, 0.92]], STONE);
    hood(out, 'trim', O, P(14.6), detail ? [[90, 0.95], [91.4, 1.01], [91.8, 0.856]] : [[90, 0.92], [91.4, 1], [91.8, 0.855]], TRIM);
    hood(out, 'stone', O, P(12.5), [[91.8, 1], [96.4, 1]], STONE);
    if (detail) hood(out, 'trim', O, P(12.5), [[96.3, 1], [97.3, 1.07], [97.4, 1]], TRIM);
    if (detail)
      for (const k of range(16)) {
        flat(out, 'glass', tangent(O, 13.14, k * 22.5), -0.95, 0.95, 73, 85.4, 0.15, GLASS);
        if (k % 2) flat(out, 'glass', tangent(O, 12.5, k * 22.5), -0.5, 0.5, 92.8, 95, 0.15, GLASS);
      }
  } else {
    const w = 13.6 * Math.tan(Math.PI / 16);
    if (detail > 2) {
      hood(out, 'stone', O, P(1), [[66, 14.8], [66.9, 14.8], [67.1, 14.45], [70.9, 14.45]], STONE);
      hood(out, 'trim', O, P(1), [[70.9, 14.45], [71.2, 14.8], [71.8, 14.8], [72, 14.3], [72, 10.4]], TRIM);
      hood(out, 'stone', O, P(10.9), [[72, 1], [86.9, 1]], STONE);
    } else {
      hood(out, 'stone', O, P(1), [[66, 14.5], [70.9, 14.5]], STONE);
      hood(out, 'trim', O, P(1), [[70.9, 14.5], [71.6, 14.9], [72, 13.6]], TRIM);
      hood(out, 'stone', O, P(13.6), [[72, 1], [89.3, 1]], STONE);
    }
    for (const k of range(16)) {
      const a = k * 22.5,
        F = tangent(O, 13.6, a),
        S = tangent(O, detail > 2 ? 14.45 : 14.5, a);
      bay(out, F, -w, w, 2, 84.1, 90, 2.72, detail, { edge: 0.5, n: 4, lap: -0.541, back: false });
      pane(out, 'trim', S, ring(0, 69, detail > 2 ? 1 : 1.2, detail > 2 ? 1 : 1.2, detail > 2 ? 10 : 5), detail > 2 ? 0.2 : 0.08, TRIM);
      if (detail > 2) {
        light(out, tangent(O, 10.9, a), 0, 73.4, 1.35, 11.45, detail, { frame: 0.28, bars: 6 });
        shaft(out, polar(O, 13.25, a + 11.25), 0.62, 72, 84, detail);
        const [r0, r1] = [1.0, 1.3].map((r) => [...ring(0, 69, r, r, 10), ring(0, 69, r, r, 10)[0]]);
        reveal(out, 'trim', S, r1, r0, 0, 0.2, SHADE);
        for (const s of [-1, 1]) face(out, 'trim', [[-0.62, -0.75 * s], [-0.45, -0.85 * s], [0.62, 0.75 * s], [0.45, 0.85 * s]].map(([u, y]) => S.P(u, 69 + y, 0.26)), out3(S), SHADE);
        for (const s of [-1, 1]) stud(out, 'trim', S, s * 2.84 - 0.3, s * 2.84 + 0.3, 66.95, 71.1, 0, 0.18, STONE, { top: false });
        light(out, tangent(O, 12.55, a), 0, 92.9, 0.95, 2.1, detail, { frame: 0.28 });
        flat(out, 'trim', tangent(O, 12.55, a), -0.75, 0.75, 92.3, 92.8, 0.12, TRIM);
      } else {
        flat(out, 'trim', F, -2, 2, 72.4, 83.85, 0.06, INNER);
        flat(out, 'glass', F, -0.68, 0.68, 73.4, 84.6, 0.14, GLASS);
        light(out, tangent(O, 12.55, a), 0, 92.9, 0.95, 2.1, detail, { frame: 0.28 });
      }
    }
    hood(out, 'trim', O, P(1), detail > 2 ? [[89.3, 13.6], [89.6, 13.9], [90.3, 14], [90.8, 14.7], [91.4, 14.8]] : [[89.3, 13.6], [90.7, 14.7], [91.4, 14.8]], TRIM);
    hood(out, 'gold', O, P(1), [[91.4, 14.8], [92.1, 12.5]], GOLD);
    hood(out, 'stone', O, P(12.55), [[91.9, 1], [96.2, 1]], STONE);
    hood(out, 'trim', O, P(1), detail > 2 ? [[96, 12.55], [96.8, 13.3], [97.4, 13.35], [97.5, 12.4]] : [[96, 12.55], [97.2, 13.35], [97.5, 12.4]], TRIM);
  }
  // The gilded dome, its lantern and the great cross.
  const R = P(12.75, detail > 2 ? 32 : n);
  const L = [[97.4, 1], [100, 1], [102.4, 0.975], [104.6, 0.92], [106.8, 0.83], [108.8, 0.715], [110.6, 0.575], [112, 0.42], [113, 0.29]];
  const S = detail > 2 ? L : detail > 1 ? [L[0], L[2], L[4], L[6], L[8]] : detail ? [L[0], L[2], L[5], L[8]] : [[96.4, 0.98], L[3], L[8]];
  hood(out, 'gold', O, R, S, GOLD);
  if (detail < 2) {
    hood(out, 'gold', O, P(1, detail ? 8 : 4), detail ? [[113, 3.7], [114.7, 3.7], [115, 2.3], [118, 2.7], [120.6, 0]] : [[113, 3.4], [118, 2.4], [120.6, 0]], GOLD_2);
    return cross(out, O, 120, 7.25, detail);
  }
  const corner = regular(16, 12.75);
  ribs(out, O, corner, S.slice(detail > 2 ? 1 : 0), detail > 2 ? 0.34 : 0.4);
  hood(out, 'gold', O, P(12.95), detail > 2 ? [[97.45, 0.97], [97.5, 1], [98.1, 1], [98.2, 0.99], [99.3, 0.99], [99.4, 1], [99.9, 1], [100, 0.98]] : [[97.5, 1], [99.9, 0.995]], GOLD_2);
  if (detail > 2) studs(out, O, corner, 101.7, 0.985, 0.75);
  hood(out, 'gold', O, P(1), detail > 2 ? [[112.8, 3.55], [113.1, 3.75], [114.3, 3.75], [114.7, 3.95], [114.75, 1.5]] : [[112.8, 3.7], [114.7, 3.8], [114.75, 1.5]], GOLD_2);
  hood(out, 'glass', O, P(1, 8), [[114.7, 1.7], [117.3, 1.7]], DARK);
  if (detail > 2) for (const k of range(8)) lathe(out, 'gold', polar(O, 2.15, k * 45 + 22.5), [[114.7, 0.22, 0.22], [117.3, 0.22, 0.22]], 4, GOLD, { capTop: false });
  hood(out, 'gold', O, P(1, detail > 2 ? 16 : 8), detail > 2 ? [[117.2, 1.7], [117.3, 2.75], [117.7, 2.75], [117.9, 2.45], [118.9, 2.25], [119.6, 1.6], [120.1, 0.8], [120.6, 0.35]] : [[117.2, 1.7], [117.3, 2.75], [118.9, 2.3], [120.6, 0.35]], GOLD);
  if (detail > 2) balustrade(out, P(3.75, 8).map(([x, z]) => [x, z]), 114.7, 0.9, 1, { closed: true, color: GOLD_2, thick: 0.12, slot: 'gold' });
  cross(out, O, 120, 7.25, detail);
}

// ------------------------------------------------------------------------------------------------- the bell tower

function bells(out, detail) {
  const at = [-62.5, 0];
  block(out, 'stone', -71, -8.5, -54, 8.5, 45, 59.6, STONE, { top: false });
  const base = rect(-71, -8.5, -54, 8.5);
  if (detail > 1) {
    sweep(out, 'stone', base, [[0.75, 45.5], [0.75, 48.5]], STONE);
    sweep(out, 'gold', base, [[0.75, 48.5], [0.95, 48.6], [0.95, 48.8], [0, 49.7]].slice(detail > 2 ? 0 : 1), GOLD);
  }
  const f = sides(-62.5, 0, 8.5);
  if (detail)
    for (const F of [f[0], f[2], f[3]])
      for (const k of [-1, 0, 1]) {
        const u = k * 3;
        if (detail < 2) {
          flat(out, 'glass', F, u - 0.6, u + 0.6, 51.2, 56.4, 0.12, GLASS);
          continue;
        }
        light(out, F, u, 50.7, 1.44, 6, detail, { frame: 0.55, bars: 0 });
        flat(out, 'trim', F, u - 0.72, u + 0.72, 52.6, 54.6, detail > 2 ? 0.1 : 0.27, TRIM);
        if (detail < 3) continue;
        stud(out, 'trim', F, u - 1.3, u + 1.3, 50, 50.7, 0, 0.18, TRIM, { bottom: true });
        pane(out, 'trim', F, ring(u, 53.6, 0.6, 0.6, 10), 0.18, SHADE);
      }
  // The belfry: three arches on each main face, one on each bevel.
  const b = 3.67,
    plan = (a) => {
      const k = a / 8.1;
      return [[1.5 * b, 8.1], [8.1, 1.5 * b], [8.1, b / 2], [8.1, -b / 2], [8.1, -1.5 * b], [1.5 * b, -8.1], [b / 2, -8.1], [-b / 2, -8.1], [-1.5 * b, -8.1], [-8.1, -1.5 * b], [-8.1, -b / 2], [-8.1, b / 2], [-8.1, 1.5 * b], [-1.5 * b, 8.1], [-b / 2, 8.1], [b / 2, 8.1]].map(([x, z]) => [x * k, z * k]);
    };
  const eight = (a) => plan(a).filter((_, i) => [0, 1, 4, 5, 8, 9, 12, 13].includes(i));
  const egg = profile(69.8, 11, detail);
  if (detail < 2) {
    const p = detail ? eight : (a) => regular(4, a * 0.95);
    hood(out, 'stone', at, p(8.1), [[59.6, 1.05], [68.6, 1]], STONE);
    if (detail) hood(out, 'trim', at, p(8.1), [[68.5, 1], [69.6, 1.11], [69.8, 1]], TRIM);
    if (detail) for (const k of range(4)) for (const u of [-3, 0, 3]) flat(out, 'glass', tangent(at, 8.1, k * 90), u - 0.8, u + 0.8, 60.8, 66.8, 0.2, LOUVRE);
    hood(out, 'gold', at, p(8.15), detail ? egg : [[68.6, 1.02], ...egg.slice(1)], GOLD);
    return cross(out, [-62.5, 0], 80.4, 5.2, detail);
  }
  fan(out, 'stone', [[-54, 59.6, 8.5], [-54, 59.6, -8.5], [-71, 59.6, -8.5], [-71, 59.6, 8.5]], STONE);
  if (detail > 2) {
    hood(out, 'stone', at, eight(8.6), [[59.6, 1], [60.4, 1], [60.5, 0.95]], TRIM);
    hood(out, 'stone', at, eight(6.9), [[60.4, 1], [68.4, 1]], STONE);
  } else hood(out, 'stone', at, eight(8.6), [[59.6, 1], [60.4, 1], [60.5, 0.942], [68.4, 0.942]], STONE);
  const ringOut = plan(8.1);
  for (const i of range(16)) {
    const p = ringOut[i],
      q = ringOut[(i + 1) % 16],
      F = wallFace([at[0] + p[0], p[1]], [at[0] + q[0], q[1]]),
      m = F.length / 2;
    bay(out, F, 0, F.length, 1.32, 66, 68.6, 1.45, detail, { back: false });
    if (detail < 3) {
      flat(out, 'trim', F, m - 1.32, m + 1.32, 60.7, 65.75, 0.06, INNER);
      flat(out, 'glass', F, m - 0.48, m + 0.48, 61.2, 66.5, 0.14, LOUVRE);
      continue;
    }
    light(out, { ...F, P: (u, y, d) => F.P(u, y, d - 1.2) }, m, 61.2, 0.95, 5.6, detail, { frame: 0.22, glass: LOUVRE, bars: 0, n: 2 });
    shaft(out, [at[0] + p[0] * 0.955, p[1] * 0.955], 0.42, 60.4, 65.8, detail);
  }
  hood(out, 'trim', at, eight(1), detail > 2 ? [[68.3, 8.1], [68.6, 8.35], [69, 8.4], [69.4, 9], [69.8, 9.1], [69.9, 7.8]] : [[68.3, 8.1], [69.5, 9.1], [69.9, 7.8]], TRIM);
  hood(out, 'gold', at, plan(8.25), egg, GOLD);
  ribs(out, at, plan(8.25), egg.slice(detail > 2 ? 1 : 0), 0.26, detail > 2 ? 1 : 2);
  if (detail > 2) {
    hood(out, 'gold', at, eight(8.4), [[69.85, 0.95], [69.9, 1], [70.9, 1], [71.1, 0.97]], GOLD_2);
    studs(out, at, plan(8.25), 73.2, 0.985, 0.55);
    lathe(out, 'gold', at, [[80.7, 1, 1], [81.2, 1, 1], [81.4, 0.4, 0.4], [81.8, 0.6, 0.6], [82.3, 0, 0]], 8, GOLD_2);
  }
  cross(out, at, 80.6, 5.4, detail);
}

// -------------------------------------------------------------------------------- lunettes, half-domes, arch walls

/** A round gable with an eye in it, rising through the cornice; `back` is how far its roof runs in. */
function lunette(out, F, u, y, r, eye, back, detail) {
  const n = detail > 2 ? 7 : detail > 1 ? 3 : 2,
    A = (q) => arch(u, q, 43.2, y, q, n);
  if (detail < 2) {
    pane(out, 'stone', F, A(r - 1.2), 0.5, STONE);
    reveal(out, 'trim', F, A(r), A(r - 1.2), 1.7, 0.5, TRIM);
    reveal(out, 'gold', F, A(r), A(r), -back, 1.7, GOLD);
    quad4(out, 'trim', F.P(u - r, 43.2, 0), F.P(u + r, 43.2, 0), F.P(u + r, 43.2, 1.7), F.P(u - r, 43.2, 1.7), TRIM);
    return pane(out, 'glass', F, ring(u, y, eye, eye, 6), 0.65, GLASS);
  }
  pane(out, 'stone', F, A(r - 2), 0.1, STONE);
  const steps = detail > 2 ? [[r - 2, 0.1, 0.4], [r - 1.5, 0.4, 0.8], [r - 1, 0.8, 1.35], [r - 0.45, 1.35, 1.7]] : [[r - 2, 0.1, 0.8], [r - 0.9, 0.8, 1.7]];
  if (detail < 3) for (const [q, w, d, e] of [[r - 2, r - 0.9, 0.1, 0.9], [r - 0.9, r, 0.9, 1.7]]) reveal(out, 'trim', F, A(w), A(q), e, d, TRIM);
  else
    steps.forEach(([q, d, e], i) => {
      const w = steps[i + 1]?.[0] ?? r;
      reveal(out, 'trim', F, A(q), A(q), e, d, TRIM);
      reveal(out, 'trim', F, A(w), A(q), e, e, TRIM);
    });
  reveal(out, 'gold', F, A(r), A(r), -back, 1.7, GOLD);
  stud(out, 'trim', F, u - r, u + r, 42.8, 43.2, 0, 1.7, TRIM, { bottom: true });
  const m = detail > 2 ? 14 : 8;
  pane(out, 'glass', F, ring(u, y, eye, eye, m), detail > 2 ? 0.16 : 0.24, GLASS);
  if (detail < 3) return;
  hoop(out, 'trim', F, u, y, eye, eye, 0.28, 0.3, m, TRIM, 0.1);
  flat(out, 'trim', F, u - 0.06, u + 0.06, y - eye, y + eye, 0.22, SHADE);
  flat(out, 'trim', F, u - eye, u + eye, y - 0.06, y + 0.06, 0.23, SHADE);
}

/** A half-dome looking +Z with a barrel running back `deep` meters, on a low white drum. */
function shell(out, r, y, h, deep, detail) {
  const n = pick(detail, 2, 4, 5, 8);
  const rows = (detail > 2 ? [[0, 1], [0.1, 0.99], [0.32, 0.93], [0.54, 0.81], [0.74, 0.62], [0.9, 0.38], [1, 0.14]] : detail > 1 ? [[0, 1], [0.32, 0.93], [0.74, 0.62], [1, 0.14]] : detail ? [[0, 1], [0.62, 0.74], [1, 0.14]] : [[0, 1], [0.85, 0.5]]).map(([a, s]) => [y + h * a, a ? r * s : r + 0.1]);
  const at = (q, i) => [q * Math.sin(((i / n) * 2 - 1) * (Math.PI / 2)), q * Math.cos(((i / n) * 2 - 1) * (Math.PI / 2))];
  const wall = range(n + 1).map((i) => at(r + 0.1, i));
  const run = [[-r - 0.1, -deep], ...wall, [r + 0.1, -deep]];
  if (detail) wallRun(out, 'stone', run, 45.5, y, STONE);
  else wallRun(out, 'gold', run, 45.5, y, GOLD);
  for (let j = 0; j + 1 < rows.length; j++) {
    const [[Y, a], [Z, b]] = [rows[j], rows[j + 1]];
    for (const i of range(n)) {
      const [p, q, s, t] = [at(a, i), at(a, i + 1), at(b, i + 1), at(b, i)];
      quad4(out, 'gold', [p[0], Y, p[1]], [q[0], Y, q[1]], [s[0], Z, s[1]], [t[0], Z, t[1]], GOLD);
    }
    for (const s of [-1, 1]) face(out, 'gold', [[s * a, Y, 0], [s * a, Y, -deep], [s * b, Z, -deep], [s * b, Z, 0]], [s, 1, 0], GOLD);
  }
  if (detail > 1) {
    for (const i of range(n + 1)) if (detail > 2 || i % 2) seam(out, rows.map(([H, q]) => { const p = at(q, i); return [p[0], H, p[1]]; }), detail > 2 ? 0.17 : 0.24);
    if (deep > 5 && detail > 2) for (const s of [-1, 1]) seam(out, rows.map(([H, q]) => [s * q, H, -deep / 2]));
  }
  const top = rows.at(-1);
  face(out, 'gold', [[-top[1], top[0], -deep], [top[1], top[0], -deep], [top[1], top[0], 0], [-top[1], top[0], 0]], UP, GOLD);
  fan(out, 'gold', range(n + 1).map((i) => { const p = at(top[1], i); return [p[0], top[0], p[1]]; }), GOLD);
  if (detail < 2) return;
  lathe(out, 'gold', [0, 0], [[top[0], 0.8, 0.8], [top[0] + 0.9, 0.6, 0.6], [top[0] + 1.1, 0.2, 0.2], [top[0] + 1.4, 0.35, 0.35], [top[0] + 1.8, 0, 0]], detail > 2 ? 8 : 5, GOLD_2);
}

/** The white arch that carries the roof between two turrets: a wall across the axis with a round back. */
function arched(out, x0, x1, detail) {
  const n = pick(detail, 2, 4, 6, 12),
    R = 29,
    y0 = 28.6;
  const top = range(n + 1).map((i) => {
    const z = -16.4 + (32.8 * i) / n;
    return [z, y0 + Math.sqrt(R * R - z * z)];
  });
  for (const [x, d] of [[x0, -1], [x1, 1]]) for (const i of range(n)) face(out, 'stone', [[x, 45.5, top[i][0]], [x, 45.5, top[i + 1][0]], [x, top[i + 1][1], top[i + 1][0]], [x, top[i][1], top[i][0]]], [d, 0, 0], STONE);
  for (const i of range(n)) face(out, 'trim', [[x0, top[i][1], top[i][0]], [x1, top[i][1], top[i][0]], [x1, top[i + 1][1], top[i + 1][0]], [x0, top[i + 1][1], top[i + 1][0]]], UP, TRIM);
}

// ---------------------------------------------------------------------------------------------- walls and porches

/** Arcade, blind frieze and gilded lean-to of a porch along F: `n` bays over a length `L`. */
function porch(out, F, L, n, deep, detail, { ends = [1, 1], frieze = true, gap = 0, roof = true, lap = 0 } = {}) {
  const w = L / n,
    P = F.P;
  if (detail < 3) {
    flat(out, 'stone', F, 0, L, detail > 1 ? FOOT : 0, 14.2, 0, STONE);
    if (detail < 2) for (const i of range(n)) flat(out, 'glass', F, i * w + 0.6, (i + 1) * w - 0.6, 0.3, 7.6, 0.12, INNER);
    else {
      for (const i of range(n)) {
        bay(out, F, i * w, (i + 1) * w, w / 2 - 0.47, 6.35, 14, 1.2, detail);
        flat(out, 'trim', F, i * w + 0.47, (i + 1) * w - 0.47, 0.1, 6.1, 0.06, INNER);
      }
      flat(out, 'trim', F, 0, L, 10.2, 10.9, 0.14, TRIM);
      if (frieze) flat(out, 'trim', F, 0, L, 11.4, 12.9, 0.08, TRIM);
    }
    if (roof) quad4(out, 'gold', P(-0.4, 14.2, 0.6), P(L + 0.4, 14.2, 0.6), P(L + 0.4, 17, -deep), P(-0.4, 17, -deep), GOLD);
    return;
  }
  for (const i of range(n)) bay(out, F, i * w, (i + 1) * w, w / 2 - 0.47, 6.35, 10, 1.2, detail, { lap });
  for (const i of range(n + 1)) if ((i || ends[0]) && (i < n || ends[1])) shaft(out, F.P(i * w, 0, -0.6).filter((_, k) => k !== 1), 0.56, 0, 6.12, detail);
  flat(out, 'stone', F, 0, L, 10, 14.1, 0, STONE);
  stud(out, 'trim', F, 0, L, 10.2, 10.9, 0, 0.32, TRIM, { ends: false, bottom: true });
  stud(out, 'trim', F, 0, L, 13.6, 14.1, 0, 0.45, TRIM, { ends: false, bottom: true });
  if (frieze) {
    const m = Math.round(L / 1.76);
    for (const i of range(m)) {
      const u = ((i + 0.5) * L) / m;
      if (Math.abs(u - L / 2) >= gap) pane(out, 'trim', F, arch(u, 0.56, 11.3, 12.6, 0.56, 2), 0.06, TRIM);
    }
  }
  quad4(out, 'stone', P(L, 10, -1.2), P(0, 10, -1.2), P(0, 10, -deep), P(L, 10, -deep), TRIM);
}

/** Every wall of the south half from the foot to the cornice, with its windows. */
function walls(out, detail) {
  const low = half(11.1, detail === 2 ? 1.4 : 0, detail),
    cut = detail > 1 ? 1.4 : 0;
  if (detail === 0) {
    wallRun(out, 'stone', half(10, 0, 0), FOOT, 45.8, STONE);
    return;
  }
  if (detail < 3) wallRun(out, 'stone', low, FOOT, 31, STONE);
  else {
    wallRun(out, 'stone', low, FOOT, 13, STONE);
    wallRun(out, 'stone', half(11.1, cut, 3), 13, 31, STONE);
    // Where the square foot of a tower turns into bevelled corners.
    for (const [x0, x1] of TOWERS)
      for (const [x, s] of [[x0, 1], [x1, -1]]) {
        const p = [x, 13, 27.7],
          a = [x, 13, 27.7 - cut],
          b = [x + s * cut, 13, 27.7],
          A = [a[0], 14.6, a[2]],
          B = [b[0], 14.6, b[2]];
        face(out, 'stone', [a, p, A], [-s, 0, 0], STONE);
        face(out, 'stone', [p, b, B], [0, 0, 1], STONE);
        face(out, 'stone', [p, B, A], [-s, 1, 1], STONE);
      }
  }
  const up = half(9.1, cut, detail);
  wallRun(out, 'stone', up, 31, 45.8, STONE);
  // The west block steps in under the band.
  for (const [q, r, Q, T] of [[[-72.2, 11.1], [-63.3, 11.1], [-72.2, 9.1], [-63.3, 9.1]]]) face(out, 'gold', [[q[0], 31, q[1]], [r[0], 31, r[1]], [T[0], 33.4, T[1]], [Q[0], 33.4, Q[1]]], [0, 1, 1], GOLD);
  face(out, 'stone', [[-72.2, 31, 11.1], [-72.2, 33.4, 9.1], [-72.2, 31, 9.1]], [-1, 0, 0], STONE);
  if (detail > 1) {
    const foot = half(11.1, cut && detail === 2 ? 1.4 : 0, detail);
    sweep(out, 'trim', foot, detail > 2 ? [[0.45, FOOT], [0.45, 1.5], [0, 1.9]] : [[0.4, FOOT], [0.4, 1.7], [0, 1.8]], PLINTH, { closed: false });
    sweep(out, 'trim', foot, detail > 2 ? [[0, 10.1], [0.34, 10.4], [0.34, 10.9], [0, 11.3]] : [[0, 10.1], [0.3, 10.7], [0, 11.2]], TRIM, { closed: false });
    sweep(out, 'trim', up, detail > 2 ? [[0, 34.2], [0.5, 34.7], [0.5, 35.2], [0, 35.7]] : [[0, 34.2], [0.5, 35], [0, 35.7]], TRIM, { closed: false });
  } else sweep(out, 'trim', half(9.1, 0, 1), [[0, 34.2], [0.5, 35], [0, 35.7]], TRIM, { closed: false });
  // The cornice breaks for the lunettes over the west front and the nave.
  const k = up.findIndex(([x, z]) => x === -50.1 && z === 19.6);
  const shape = detail > 2 ? [[0, 43.2], [0.4, 43.4], [0.4, 44.1], [1.5, 45], [1.7, 45.1], [1.7, 45.8]] : detail > 1 ? [[0, 43.3], [0.4, 44], [1.7, 45.1], [1.7, 45.8]] : [[0, 43.8], [1.7, 45.8]];
  sweep(out, 'trim', [[-72.2, 6.2], ...up.slice(1, k + 1), [-44.45, 19.6]], shape, TRIM, { closed: false });
  sweep(out, 'trim', [[-31.05, 19.6], ...up.slice(k + 1)], shape, TRIM, { closed: false });

  const S = facade([0, 27.7], [1, 0]);
  for (const [x0, x1, x] of TOWERS) {
    framed(out, S, x, 3.8, detail);
    tall(out, S, x, detail);
    framed(out, S, x, 36.8, detail);
    const W = x0 < -60 ? facade([x0, 0], [0, 1]) : x0 > 0 ? facade([x1, 0], [0, -1]) : null;
    if (!W) continue;
    const u = x0 < -60 ? TZ : -TZ;
    framed(out, W, u, 3.8, detail);
    tall(out, W, u, detail);
    framed(out, W, u, 36.8, detail);
  }
  const N = facade([-37.75, 19.6], [1, 0]);
  for (const i of range(6)) {
    const u = (i - 2.5) * 4.4;
    if (detail > 1 || i % 2) tall(out, N, u, detail);
    framed(out, N, u, 36.8, detail, { frame: 0.55 });
  }
  lunette(out, N, 0, 45.6, 6.7, 2.5, 7, detail);
  const apse = [[-8.1, 27.6], [-6.3, 31.6], [-2.5, 33.8], [2.5, 33.8], [6.3, 31.6], [8.1, 27.6]];
  for (const i of range(5)) {
    if (detail < 2 && i % 2) continue;
    const F = wallFace(apse[i], apse[i + 1]);
    framed(out, F, F.length / 2, 3.8, detail);
    tall(out, F, F.length / 2, detail);
    framed(out, F, F.length / 2, 36.8, detail);
  }
  for (const a of [76, 57, 38, 19]) {
    if (detail < 2 && (a === 57 || a === 19)) continue;
    const F = tangent(EAST, 15.4, 90 - a);
    tall(out, F, 0, detail);
    framed(out, F, 0, 36.8, detail);
    if (detail > 2) light(out, F, 0, 3.6, 1.3, 3.2, 3, { frame: 0.3 });
  }
  for (const x of [-10.25, 10.25]) {
    const F = facade([x, 23.4], [1, 0]);
    flat(out, 'glass', F, -1.2, 1.2, 0, 5, 0.12, DOOR);
    if (detail > 2) for (const s of [-1, 1]) stud(out, 'trim', F, s * 1.35 - 0.2, s * 1.35 + 0.2, 0, 5.4, 0, 0.2, TRIM);
  }
}

/** The south porch and the ring of columns round the altar apse (south half). */
function sidePorches(out, detail) {
  const F = facade([-50.1, 23.8], [1, 0]);
  const slab = (pts, color = PAVE) => face(out, 'paving', pts.map(([x, z]) => [x, 0, z]), UP, color);
  if (detail === 0) {
    block(out, 'stone', -50.1, 19, -25.4, 23.8, FOOT, 14.2, STONE, { top: false });
    face(out, 'gold', [[-50.1, 14.2, 23.8], [-25.4, 14.2, 23.8], [-25.4, 17, 19.6], [-50.1, 17, 19.6]], UP, GOLD);
    const r = [90, 50, 15].map((a) => polar(EAST, 20.2, a)),
      R = [90, 50, 15].map((a) => polar(EAST, 15, a));
    const [p, q] = [[...r, [r.at(-1)[0], 0]], [...R, [R.at(-1)[0], 0]]];
    wallRun(out, 'stone', [[25.5, 20], ...p.slice(1)], FOOT, 14.2, STONE);
    for (const i of range(3)) face(out, 'gold', [[p[i][0], 14.2, p[i][1]], [p[i + 1][0], 14.2, p[i + 1][1]], [q[i + 1][0], 17, q[i + 1][1]], [q[i][0], 17, q[i][1]]], UP, GOLD);
    return;
  }
  porch(out, F, 24.7, 6, 4.2, detail, { ends: [0, 0], roof: false });
  slab([[-50.1, 24.6], [-25.4, 24.6], [-25.4, 19.6], [-50.1, 19.6]]);
  const ez = detail > 1 ? 24.5 : 23.8;
  face(out, 'gold', [[-50.1, 14.1, ez], [-25.4, 14.1, ez], [-25.4, 17.2, 19.6], [-50.1, 17.2, 19.6]], UP, GOLD);
  if (detail > 1) {
    face(out, 'gold', [[-50.1, 13.95, 24.5], [-25.4, 13.95, 24.5], [-25.4, 14.1, 24.5], [-50.1, 14.1, 24.5]], [0, 0, 1], GOLD_2);
    if (detail > 2) for (const i of range(7)) seam(out, [[-49.9 + i * 4.05, 14.1, 24.5], [-49.9 + i * 4.05, 17.2, 19.6]]);
    const W = facade([-37.75, 19.6], [1, 0]);
    for (const i of range(6)) {
      const u = (i - 2.5) * 4.117,
        door = i > 0 && i < 5;
      if (!door && detail < 3) continue;
      const o = arch(u, 1.05, 0, 5, 1.05, detail > 2 ? 4 : 2);
      pane(out, door ? 'glass' : 'trim', W, o, 0.08, door ? DOOR : TRIM);
      if (detail > 2 && door) reveal(out, 'trim', W, arch(u, 1.5, 0, 5, 1.5, 4), o, 0.16, 0.16, TRIM);
    }
    stairs(out, 'paving', facade([-37.75, 24.6], [1, 0]), -12.35, 12.35, TERRACE, 0, 0, 4.4, detail > 2 ? 12 : 4, STEP);
    for (const x of [-10.25, 10.25]) {
      slab([[x - 2.15, 27.7], [x + 2.15, 27.7], [x + 2.15, 23.4], [x - 2.15, 23.4]]);
      stairs(out, 'paving', facade([x, 27.7], [1, 0]), -2.15, 2.15, TERRACE, 0, 0, 3.6, detail > 2 ? 12 : 4, STEP);
    }
  }
  // The ring round the altar apse.
  const angles = detail > 1 ? [79.3, 67.1, 54.9, 42.7, 30.5, 18.3, 6.1] : [79.3, 54.9, 30.5, 6.1];
  const at = (r) => [[29.4, r * 0.995], ...angles.map((a) => polar(EAST, r, a)), polar(EAST, r, -angles.at(-1))];
  const [o, eave, top] = [at(19.55), at(detail > 1 ? 20.3 : 19.55), at(15.45)];
  for (const i of range(o.length - 1)) {
    const G = wallFace(o[i], o[i + 1]),
      last = i === o.length - 2;
    if (!last) porch(out, G, G.length, 1, 4, detail, { ends: [0, 1], roof: false, lap: -0.128 });
    if (last && detail > 1) {
      // The bay on the axis belongs to both halves: draw its southern half only.
      const h = G.length / 2,
        a = arch(h, h - 0.47, 6.1, 6.35, h - 0.47, detail > 2 ? 5 : 3),
        m = (a.length - 1) / 2,
        b = a.slice(0, m + 1);
      for (let j = 1; j < b.length - 0; j++) if (b[j][0] - b[j - 1][0] > 1e-4) face(out, 'stone', [G.P(b[j - 1][0], b[j - 1][1], 0), G.P(b[j][0], b[j][1], 0), G.P(b[j][0], 14, 0), G.P(b[j - 1][0], 14, 0)], out3(G), STONE);
      flat(out, 'stone', G, 0, 0.47, 6.1, 14, 0, STONE);
      reveal(out, 'stone', G, b, b, 0, -1.2, TRIM);
      flat(out, 'trim', G, 0, h, 10.2, 10.9, 0.2, TRIM);
      face(out, 'stone', [G.P(0, 9.6, 0), G.P(h, 9.6, 0), G.P(h, 9.6, -4), G.P(0, 9.6, -4)], DOWN, TRIM);
    } else if (last) porch(out, { ...G }, G.length / 2, 1, 4, 1, { roof: false });
    const mid = (l, k) => (last ? [l[k][0], 0] : l[k + 1]);
    const [e0, e1, t0, t1, o0, o1] = [eave[i], mid(eave, i), top[i], mid(top, i), o[i], mid(o, i)];
    face(out, 'gold', [[e0[0], 14.1, e0[1]], [e1[0], 14.1, e1[1]], [t1[0], 17.2, t1[1]], [t0[0], 17.2, t0[1]]], UP, GOLD);
    if (detail > 1) {
      face(out, 'gold', [[e0[0], 14.1, e0[1]], [e1[0], 14.1, e1[1]], [o1[0], 13.7, o1[1]], [o0[0], 13.7, o0[1]]], DOWN, GOLD_2);
      if (detail > 2) seam(out, [[e0[0], 14.1, e0[1]], [t0[0], 17.2, t0[1]]]);
      face(out, 'paving', [[e0[0], 0, e0[1]], [e1[0], 0, e1[1]], [t1[0], 0, t1[1]], [t0[0], 0, t0[1]]], UP, PAVE);
      quad4(out, 'trim', [e0[0], FOOT, e0[1]], [e1[0], FOOT, e1[1]], [e1[0], 0, e1[1]], [e0[0], 0, e0[1]], PLINTH);
    } else quad4(out, 'trim', [e0[0], FOOT, e0[1]], [e1[0], FOOT, e1[1]], [e1[0], 0, e1[1]], [e0[0], 0, e0[1]], PLINTH);
  }
  wallRun(out, 'stone', [[25.5, 20.2], [29.4, 20.2]], FOOT, 14.1, STONE);
  face(out, 'gold', [[25.5, 14.1, 20.3], [29.4, 14.1, 20.2], [29.4, 17.2, 15.4], [25.5, 17.2, 15.4]], UP, GOLD);
}

/** The west porch with the great window over it (both halves). */
function west(out, detail) {
  const F = facade([-76.4, -15.45], [0, 1]),
    W = facade([-72.2, 0], [0, 1]);
  const roof = (s) => {
    const [X, Z] = detail > 1 ? [-77, 16.05] : [-76.4, 15.45];
    face(out, 'gold', [[X, 14.1, 0], [X, 14.1, s * Z], [-72.2, 17.2, s * 11.1], [-72.2, 17.2, 0]], [-1, 1, 0], GOLD);
    face(out, 'gold', [[X, 14.1, s * Z], [-63.3, 14.1, s * Z], [-63.3, 17.2, s * 11.1], [-72.2, 17.2, s * 11.1]], [0, 1, s], GOLD);
  };
  roof(1);
  roof(-1);
  if (detail === 0) {
    block(out, 'stone', -76.4, -15.45, -64, 15.45, FOOT, 14.1, STONE, { top: false });
    flat(out, 'glass', W, -2.7, 2.7, 17, 30, 0.2, GLASS);
    return;
  }
  porch(out, F, 30.9, 7, 4.2, detail, { roof: false, gap: 2.7 });
  twice(out, (o) => porch(o, facade([-76.4, 15.45], [1, 0]), 13.1, 3, 4.3, detail, { ends: [0, 0], roof: false }));
  if (detail > 1) {
    sweep(out, 'gold', rect(-77, -16.05, -62, 16.05).slice(0), [[0, 13.95], [0, 14.1]], GOLD_2);
    if (detail > 2) for (const z of [-14.8, -10.6, -6.3, 6.3, 10.6, 14.8]) seam(out, [[-77, 14.1, z], [-72.25, 17.17, z * (Math.abs(z) > 11 ? 0.72 : 1)]]);
    face(out, 'paving', [[-77.2, 0, -16.4], [-77.2, 0, 16.4], [-63.3, 0, 16.4], [-63.3, 0, -16.4]], UP, PAVE);
    for (const k of [-1, 0, 1]) {
      const o = arch(k * 4.41, 1.05, 0, 5, 1.05, detail > 2 ? 5 : 2);
      pane(out, 'glass', W, o, 0.08, DOOR);
      if (detail > 2) reveal(out, 'trim', W, arch(k * 4.41, 1.6, 0, 5, 1.6, 5), o, 0.16, 0.16, TRIM);
    }
    // Plain gilded fields where the porch carries mosaic icons.
    for (const s of [-1, 1]) {
      pane(out, 'trim', W, arch(s * 9, 1.15, 1.5, 4.6, 1.15, detail > 2 ? 5 : 2), 0.08, TRIM);
      pane(out, 'gold', W, arch(s * 9, 0.85, 1.8, 4.5, 0.85, detail > 2 ? 5 : 2), 0.16, LOUVRE);
    }
  }
  // The raised middle of the porch and the balcony under the window.
  const M = facade([-76.4, 0], [0, 1]);
  stud(out, 'trim', M, -2.6, 2.6, 11.3, 15, -4, 0.35, TRIM, { bottom: detail > 2 });
  flat(out, 'gold', M, -2, 2, 12, 14.3, 0.5, LOUVRE);
  if (detail > 1) {
    sweep(out, 'trim', [[-72.2, -2.6], [-76.75, -2.6], [-76.75, 2.6], [-72.2, 2.6]], [[0, 14.8], [0.9, 15.5], [0.9, 15.9]], TRIM, { closed: false });
    balustrade(out, [[-72.2, -3.4], [-77.5, -3.4], [-77.5, 3.4], [-72.2, 3.4]], 15.9, 1.1, detail, { color: TRIM, dark: SHADE, thick: 0.3, step: 0.9, every: 4 });
    face(out, 'trim', [[-77.5, 15.9, -3.4], [-77.5, 15.9, 3.4], [-72.2, 15.9, 3.4], [-72.2, 15.9, -3.4]], UP, TRIM);
  }
  // The great window in its stepped arch.
  const n = detail > 2 ? 9 : detail > 1 ? 5 : 3,
    A = (r) => arch(0, r, 15.9, 28.2, r, n);
  pane(out, 'glass', W, A(2.75), 0.08, GLASS);
  if (detail < 2) {
    reveal(out, 'trim', W, A(4), A(2.75), 0.5, 0.5, TRIM);
    reveal(out, 'gold', W, arch(0, 6.4, 26.8, 28.2, 6.4, n), arch(0, 5, 26.8, 28.2, 5, n), 1.2, 1.2, TRIM);
    reveal(out, 'gold', W, arch(0, 6.4, 26.8, 28.2, 6.4, n), arch(0, 6.4, 26.8, 28.2, 6.4, n), 0, 1.2, GOLD);
  } else {
    let d = 0.08;
    for (const [r, q, e] of [[2.75, 3.4, 0.35], [3.4, 4, 0.6], [4, 4.6, 0.85]]) {
      reveal(out, 'trim', W, A(r), A(r), e, d, TRIM);
      reveal(out, 'trim', W, A(q), A(r), e, e, TRIM);
      d = e;
    }
    const H = (r) => arch(0, r, 26.9, 28.2, r, n);
    reveal(out, 'trim', W, H(4.6), H(4.6), 1.3, 0.85, TRIM);
    reveal(out, 'trim', W, H(5.5), H(4.6), 1.3, 1.3, TRIM);
    reveal(out, 'trim', W, H(5.5), H(5.5), 1.75, 1.3, TRIM);
    reveal(out, 'trim', W, H(6.3), H(5.5), 1.75, 1.75, TRIM);
    reveal(out, 'gold', W, H(6.45), H(6.3), 1.75, 1.75, GOLD);
    reveal(out, 'gold', W, H(6.45), H(6.45), 0, 1.75, GOLD);
    for (const s of [-1, 1]) {
      stud(out, 'trim', W, s > 0 ? 4.6 : -6.6, s > 0 ? 6.6 : -4.6, 26.2, 26.95, 0, 1.75, TRIM, { bottom: true });
      stud(out, 'stone', W, s > 0 ? 4.6 : -8.2, s > 0 ? 8.2 : -4.6, 14.5, 26.2, 0, 0.85, STONE);
    }
    for (const i of range(4)) flat(out, 'glass', W, -1.65 + i * 1.1 - 0.05, -1.65 + i * 1.1 + 0.05, 16, 30 - Math.abs(i - 1.5) * 0.7, 0.16, SHADE);
    if (detail > 2) for (const i of range(8)) flat(out, 'glass', W, -2.75, 2.75, 17.4 + i * 1.55, 17.5 + i * 1.55, 0.17, SHADE);
  }
  for (const k of [-2, -1, 0, 1, 2]) framed(out, W, k * 2.8, 36.8, detail, { frame: 0.6 });
  lunette(out, W, 0, 45.4, 6.2, 2.2, 1.3, detail);
}

/** Roofs over the nave, round the turrets and against the central block. */
function roofs(out, detail) {
  const ringS = detail ? offset(half(9.1, detail > 1 ? 1.4 : 0, detail), 1.7, false) : half(10, 0, 0);
  const all = [...ringS, ...ringS.slice(1, -1).reverse().map(([x, z]) => [x, -z])];
  cap(out, detail ? 'gold' : 'trim', all, 45.8, detail ? GOLD : TRIM);
  // The nave: a barrel over a strip of glazing over a lean-to.
  const n = pick(detail, 2, 4, 6, 10),
    R = 23.6,
    y0 = 56.1 - R;
  const bow = range(n + 1).map((i) => {
    const z = 15.6 - (31.2 * i) / n;
    return [z, y0 + Math.sqrt(R * R - z * z)];
  });
  const [a, b] = [-54, -15.4];
  for (const i of range(n)) face(out, 'gold', [[a, bow[i][1], bow[i][0]], [b, bow[i][1], bow[i][0]], [b, bow[i + 1][1], bow[i + 1][0]], [a, bow[i + 1][1], bow[i + 1][0]]], UP, GOLD);
  // Its ribs: ridges over the barrel, closed on it.
  if (detail > 1)
    for (const k of range(9)) {
      const x = -52 + k * 4.4;
      if (x > b || (detail < 3 && k % 2)) continue;
      for (const i of range(n))
        for (const s of [-1, 1]) {
          const [[z, y], [Z, Y]] = [bow[i], bow[i + 1]],
            e = detail > 2 ? 0.17 : 0.26;
          face(out, 'gold', [[x + s * e, y - 0.02, z], [x, y + 0.15, z], [x, Y + 0.15, Z], [x + s * e, Y - 0.02, Z]], [s, 1, 0], GOLD_2);
        }
    }
  twice(out, (o) => {
    flat(o, detail ? 'glass' : 'gold', facade([a, 15.1], [1, 0]), 0, b - a, 47.4, bow[0][1], 0, detail ? SHADE : GOLD);
    if (detail) {
      face(o, 'gold', [[a, bow[0][1], 15.6], [b, bow[0][1], 15.6], [b, bow[0][1] - 0.3, 15.1], [a, bow[0][1] - 0.3, 15.1]], DOWN, GOLD_2);
      face(o, 'gold', [[-50, 45.7, 21], [-25.4, 45.7, 21], [-25.4, 47.6, 15.1], [-50, 47.6, 15.1]], UP, GOLD);
    }
    // The gilded slopes on each side of the side apse.
    face(o, 'gold', [[-13, 45.7, 24.6], [13, 45.7, 24.6], [13, 50, 15.4], [-13, 50, 15.4]], UP, GOLD);
    if (detail)
      for (const [x0, x1, x] of TOWERS) {
        const [p, q] = [rect(x0 - 1.6, 14.2, x1 + 1.6, 29.3), rect(x - 4.4, TZ - 4.4, x + 4.4, TZ + 4.4)];
        for (const i of range(4)) face(o, 'gold', [[p[i][0], 45.7, p[i][1]], [p[(i + 1) % 4][0], 45.7, p[(i + 1) % 4][1]], [q[(i + 1) % 4][0], 47.9, q[(i + 1) % 4][1]], [q[i][0], 47.9, q[i][1]]], UP, GOLD);
        if (detail < 3) continue;
        for (const i of range(4)) seam(o, [[p[i][0], 45.7, p[i][1]], [q[i][0], 47.9, q[i][1]]]);
      }
    shell(placed(o, { z: 23.7 }), 7.8, 47.6, 7.9, 8.4, detail);
  });
  shell(placed(out, { x: 30, turn: 90 }), 14.6, 47.6, 8, 5.8, detail);
  arched(out, 22.9, 24.4, detail);
  arched(out, -55.4, -53.9, detail);
  if (detail) {
    twice(out, (o) => {
      const F = facade([-55.4, 0], [0, 1]);
      framed(o, F, 12.3, 48.6, detail, { w: 1.6, h: 3.4 });
    });
    // The barrel behind the eastern arch, up to the central block.
    const m = pick(detail, 2, 4, 5, 8);
    const z = (i) => -15.4 + (30.8 * i) / m,
      y = (i) => 28 + Math.sqrt(29 * 29 - z(i) * z(i));
    for (const i of range(m)) face(out, 'gold', [[15.4, y(i), z(i)], [23, y(i), z(i)], [23, y(i + 1), z(i + 1)], [15.4, y(i + 1), z(i + 1)]], UP, GOLD);
  }
}

// ---------------------------------------------------------------------------------------- terrace, plaza, porticos

/**
 * The edge of the terrace, south half, west to east: the wing beside the stairs runs out to a pavilion of the portico
 * (whose near face is `e` from the axis), then the terrace follows the church round its rounded corners.
 */
const wing = (e, detail) => [[-101.4, 18], ...(detail > 1 ? [[-104.6, 18.6], [-107.2, 20.6], [-108.7, 23.6]] : [[-106.6, 20]]), [-109, 26.5], [-109, e], [-101, e], [-101, 36.5], [-92.2, 36.5]];
const EDGE = [[-91, 39], [-88, 42], [-83, 44.6], [-77.5, 45.4], [8.4, 45.4], [8.4, 40], [48, 39.8], [52.5, 38.4], [55, 35.4], [56, 31], [56, 0]];

function terrace(out, detail) {
  const y = TERRACE,
    [L1, L2] = [-5.15, -3.575],
    rest = detail > 1 ? EDGE : [[-88, 42], [-77.5, 45.4], [8.4, 45.4], [8.4, 40], [52.5, 38.4], [56, 31], [56, 0]];
  const side = (s) => [...wing(s > 0 ? 43.3 : 41.1, detail), ...rest];
  const loop = [[-98, 0], [-98, 18], ...side(1), ...side(-1).slice(0, -1).reverse().map(([x, z]) => [x, -z]), [-98, -18]];
  cap(out, 'paving', loop, y, PAVE);
  const parapet = detail > 1 ? 0.45 : 0,
    last = wing(0, detail).length - 4;
  twice(out, (o, s) => {
    const path = side(s);
    wallRun(o, 'trim', path, -9, y + parapet, STONE);
    // The cheek wall of the upper flight.
    const F = facade([-98, 18], [-1, 0]);
    flat(o, 'trim', F, 0, 3.4, -9, y + parapet, 0, STONE);
    if (detail < 2) return;
    const rail = [[0, y + 0.45], [-0.5, y + 0.45], [-0.5, y]];
    sweep(o, 'trim', path.slice(0, last + 1), rail, TRIM, { closed: false });
    sweep(o, 'trim', path.slice(last + 1), rail, TRIM, { closed: false });
    stud(o, 'trim', F, 0, 3.4, y, y + 0.45, -0.5, 0, TRIM, { ends: false });
    flat(o, 'glass', wallFace(path[last - 1], path[last]), 9.2, 12.8, -FLOOR, -FLOOR + 2.7, 0.12, DOOR);
  });
  // Three flights up from the plaza; one slope from afar.
  if (detail === 0) {
    face(out, 'paving', [[-119.6, -FLOOR, -20], [-119.6, -FLOOR, 20], [-98, y, 20], [-98, y, -20]], [-1, 1, 0], STEP);
    return twice(out, (o) => face(o, 'trim', [[-119.6, -FLOOR, 20], [-98, y, 20], [-98, -9, 20], [-119.6, -9, 20]], [0, 0, 1], STONE));
  }
  const n = detail > 2 ? 8 : detail > 1 ? 3 : 1;
  const steps = (w, lo, hi) => [[w, lo], ...range(n).flatMap((k) => (n === 1 ? [[0, hi]] : [[w - (w * k) / n, lo + ((hi - lo) * (k + 1)) / n], [w - (w * (k + 1)) / n, lo + ((hi - lo) * (k + 1)) / n]]))];
  const floor = (h, points, color = PAVE) => face(out, 'paving', points.map(([x, z]) => [x, h, z]), UP, color);
  floor(L1, [[-117.5, -34], [-117.5, 34], [-109, 34], [-109, -34]]);
  floor(L2, [[-110.5, -20.5], [-110.5, 20.5], [-101.4, 20.5], [-101.4, -20.5]]);
  twice(out, (o) => {
    sweep(o, 'paving', [[-117.5, 0], [-117.5, 34]], steps(2.1, -FLOOR, L1), STEP, { closed: false });
    face(o, 'trim', [[-119.6, -9, 34], [-119.6, -FLOOR, 34], [-117.5, L1, 34], [-109, L1, 34], [-109, -9, 34]], [0, 0, 1], STONE);
    // The middle flight turns round its end to meet the wing.
    sweep(o, 'paving', [[-110.5, 0], [-110.5, 19], ...(detail > 1 ? [[-110.06, 20.06]] : []), [-109, 20.5]], steps(3.4, L1, L2), STEP, { closed: false });
    face(o, 'trim', [[-109, L1, 20.5], [-109, L1, 26.5], [-109, L2, 26.5], [-109, L2, 20.5]], [-1, 0, 0], STONE);
    face(o, 'paving', [[-109, L2, 20.5], [-109, L2, 26.5], [-106.5, L2, 20.5]], UP, PAVE);
    sweep(o, 'paving', [[-98, 0], [-98, 18]], steps(3.4, L2, y), STEP, { closed: false });
  });
  // The rounded steps round the west porch: two flights of six.
  const path = (x, z, r) => [[x, 0], [x, z - r], ...(detail > 1 ? [[x + r * 0.29, z - r * 0.29]] : []), [x + r, z], [-64.2, z]];
  twice(out, (o) => {
    const flights = detail ? [[path(-84.9, 24.2, 7), -2, -1], [path(-81.1, 20, 6), -1, 0]] : [[path(-83.4, 22, 6), -2, 0]];
    for (const [p, lo, hi] of flights) {
      const m = detail > 2 ? 6 : detail > 1 ? 2 : 1,
        w = 2.1;
      const prof = [[w, lo]];
      for (const k of range(m)) prof.push([w - (w * k) / m, lo + ((hi - lo) * (k + 1)) / m], [w - (w * (k + 1)) / m, lo + ((hi - lo) * (k + 1)) / m]);
      sweep(o, 'paving', p, prof, STEP, { closed: false });
      face(o, 'paving', [...p.map(([x, z]) => [x, hi, z]), [-64.2, hi, 0]], UP, PAVE);
    }
  });
  if (detail < 2) return;
  // Grey bands in the white paving.
  const strip = (x0, z0, x1, z1, h = y) => face(out, 'paving', [[x0, h + 0.08, z0], [x0, h + 0.08, z1], [x1, h + 0.08, z1], [x1, h + 0.08, z0]], UP, PAVE_2);
  for (const s of [-1, 1]) {
    for (const z of detail > 2 ? [32.4, 37.4, 42.6] : [32.4, 42.6]) strip(-79, s * z - 0.3, z > 39 ? 8 : 48, s * z + 0.3);
    for (const x of range(detail > 2 ? 12 : 6).map((i) => -78 + i * (detail > 2 ? 7.8 : 15.6))) strip(x - 0.3, s > 0 ? 31.6 : -45, x + 0.3, s > 0 ? 45 : -31.6);
    for (const x of [-96, -90]) strip(x - 0.3, s > 0 ? 0 : -31.6, x + 0.3, s > 0 ? 31.6 : 0);
    strip(-108.6, s * 32 - 0.3, -79, s * 32 + 0.3);
    for (const x of [30, 38, 46]) strip(x - 0.3, s > 0 ? 24 : -39.5, x + 0.3, s > 0 ? 39.5 : -24);
  }
}

/** A square pavilion with an arch on every side, two cornices and a gilded eight-sided dome. */
function pavilion(out, [x, z], detail) {
  const at = [x, z],
    P = (a) => regular(detail ? 8 : 4, a);
  const egg = profile(18.4, 7.4, detail).map(([y, s]) => [y, s && Math.max(s, 0.12)]);
  const q = rect(x - 5.6, z - 5.6, x + 5.6, z + 5.6);
  if (detail === 0) {
    sweep(out, 'stone', q, [[0, -1], [0, 17.8]], STONE);
    return hood(out, 'gold', at, regular(4, 5.6), [[17.8, 1], [22.6, 0.75], [26, 0]], GOLD);
  }
  if (detail === 1) {
    sweep(out, 'stone', q, [[0, -1], [0, 17.2]], STONE);
    sweep(out, 'trim', q, [[0, 12.7], [0.6, 13.6], [0, 14.2]], TRIM);
    for (const F of sides(x, z, 5.6)) flat(out, 'glass', F, -2.8, 2.8, 0, 9.6, 0.12, INNER);
    sweep(out, 'gold', q, [[0, 17.2], [0.8, 18], [-1.4, 18.7]], GOLD);
    return hood(out, 'gold', at, P(5), egg, GOLD);
  }
  for (const F of sides(x, z, 5.6)) {
    const n = detail > 2 ? 4 : 2,
      o = arch(0, 3, -0.6, 7.2, 3, n);
    pierced(out, 'stone', F, -5.6, 5.6, -0.6, 13, o, 0, STONE);
    pierced(out, 'stone', F, -4.2, 4.2, -0.6, 12, o, -1.4, STONE, true);
    reveal(out, 'stone', F, o, o, detail > 2 ? 0.16 : 0, -1.4, TRIM);
    if (detail < 3) continue;
    reveal(out, 'trim', F, arch(0, 3.7, 7, 7.2, 3.7, n), arch(0, 3, 7, 7.2, 3, n), 0, 0.16, TRIM);
    for (const s of [-1, 1]) stud(out, 'trim', F, s * 4.3 - 1.45, s * 4.3 + 1.45, -0.6, 1.4, 0, 0.35, TRIM);
  }
  face(out, 'trim', [[x - 4.2, 12, z - 4.2], [x + 4.2, 12, z - 4.2], [x + 4.2, 12, z + 4.2], [x - 4.2, 12, z + 4.2]], DOWN, TRIM);
  sweep(out, 'trim', q, detail > 2 ? [[0, 12.7], [0.35, 13], [0.6, 13.5], [0.6, 14], [-0.15, 14.2]] : [[0, 12.8], [0.6, 13.6], [0, 14.2]], TRIM);
  sweep(out, 'stone', q, detail > 2 ? [[-0.15, 14.2], [-0.15, 17]] : [[0, 14.2], [0, 17]], STONE);
  sweep(out, 'trim', q, detail > 2 ? [[-0.15, 16.8], [0.3, 17.1], [0.8, 17.7], [0.8, 18.1]] : [[0, 17], [0.8, 18.1]], TRIM);
  sweep(out, 'gold', q, [[0.8, 18.1], [-1.4, 18.7]], GOLD);
  hood(out, 'gold', at, P(5), egg, GOLD);
  ribs(out, at, P(5), egg.slice(detail > 2 ? 1 : 0), 0.2);
  if (detail > 2) studs(out, at, P(5), 20.9, 0.985, 0.55);
  lathe(out, 'gold', at, [[25.7, 0.65, 0.65], [26.1, 0.3, 0.3], [26.4, 0.45, 0.45], [26.8, 0, 0]], detail > 2 ? 6 : 4, GOLD_2);
  cross(out, at, 25.8, 3.1, detail);
}

/** A long portico: two pavilions and the arcaded gallery between them (south one; the north mirrors it). */
function portico(out, detail) {
  const [x0, x1, z0, z1] = [-168.8, -112.8, 47.2, 59.2],
    mid = (z0 + z1) / 2,
    n = detail > 1 ? 14 : 7,
    w = (x1 - x0) / n,
    e = detail > 1 ? 0.7 : 0;
  pavilion(out, [-174.8, 47.8], detail);
  pavilion(out, [-106.8, 47.8], detail);
  const [a, b] = [x0 - 2, x1 + 2];
  for (const s of [-1, 1]) face(out, 'gold', [[a, 10.6, mid + s * (6 + e)], [b, 10.6, mid + s * (6 + e)], [b, 15.4, mid], [a, 15.4, mid]], [0, 1, s], GOLD);
  // The low hipped bays behind the pavilions.
  for (const x of [-174.8, -106.8]) {
    const s = x < -140 ? -1 : 1,
      E = x + s * 4.3,
      q = x - s * 6.1;
    if (detail === 0) {
      face(out, 'stone', [[E, -1, 60.4], [q, -1, 60.4], [q, 10.6, 60.4], [E, 10.6, 60.4]], [0, 0, 1], STONE);
      face(out, 'stone', [[E, -1, 60.4], [E, -1, 53.4], [E, 10.6, 53.4], [E, 10.6, 60.4]], [s, 0, 0], STONE);
    } else block(out, 'stone', Math.min(E, q), 53.4, Math.max(E, q), 60.4, -1, 10.6, STONE, { top: false });
    face(out, 'gold', [[E + s * e, 10.6, 60.4 + e], [x - s * 6, 10.6, 60.4 + e], [x - s * 6, 15.4, mid], [x - s * 0.8, 15.4, mid]], [0, 1, 1], GOLD);
    face(out, 'gold', [[E + s * e, 10.6, 60.4 + e], [E + s * e, 10.6, 53], [x - s * 0.8, 15.4, mid]], [s, 1, 0], GOLD);
    if (detail > 1) {
      const F = facade([E, 57], [0, -s]);
      for (const y of [1.6, 6.2]) flat(out, 'glass', F, -2.1, 2.1, y, y + 3, 0.12, DARK);
      const B = facade([x - s * 0.9, 60.4], [1, 0]);
      for (const y of [1.6, 6.2]) flat(out, 'glass', B, -3.4, 3.4, y, y + 3, 0.12, DARK);
    }
  }
  const N = facade([x1, z0], [-1, 0]),
    S = facade([x0, z1], [1, 0]),
    L = x1 - x0;
  for (const F of [N, S]) {
    if (detail < 3) {
      flat(out, 'stone', F, 0, L, -1, 10.6, 0, STONE);
      if (detail) for (const i of range(n)) arcade(out, F, i * w, (i + 1) * w, detail);
      continue;
    }
    flat(out, 'trim', F, 0, L, -1, 1.5, 0.3, STONE);
    face(out, 'trim', [F.P(0, 1.5, 0.3), F.P(L, 1.5, 0.3), F.P(L, 1.5, -1), F.P(0, 1.5, -1)], UP, TRIM);
    for (const i of range(n)) {
      arcade(out, F, i * w, (i + 1) * w, detail, F === N);
      if (i && F === N) shaft(out, F.P(i * w, 0, -0.45).filter((_, k) => k !== 1), 0.36, 1.5, 6.78, detail, 6);
      else if (i) {
        const [px, , pz] = F.P(i * w, 0, -0.45);
        block(out, 'stone', px - 0.42, pz - 0.45, px + 0.42, pz + 0.45, 1.5, 6.8, STONE, { top: false });
      }
    }
    stud(out, 'trim', F, 0, L, 10.1, 10.6, -0.3, 0.55, TRIM, { ends: false, bottom: true });
  }
  if (detail < 2) return;
  if (detail > 2) {
    face(out, 'paving', [[x0, 1.45, z0], [x1, 1.45, z0], [x1, 1.45, z1], [x0, 1.45, z1]], UP, PAVE_2);
    face(out, 'trim', [[x0, 9.9, z0], [x1, 9.9, z0], [x1, 9.9, z1], [x0, 9.9, z1]], DOWN, TRIM);
  }
  for (const i of range(n + 1)) for (const s of detail > 2 || i % 2 ? [-1, 1] : []) seam(out, [[x0 + i * w, 10.6, mid + s * 6.7], [x0 + i * w, 15.4, mid + s * 0.05]], detail > 2 ? 0.17 : 0.24);
}

/** One bay of a portico's gallery between `a` and `b`; open up close, painted dark from farther off. */
function arcade(out, F, a, b, detail, front = true, lap = 0) {
  if (detail < 2) return flat(out, 'glass', F, a + 1, b - 1, 1.9, 8.6, 0.12, INNER);
  const wide = (b - a) / 2 - 0.42;
  bay(out, F, a, b, wide, 7, 10.2, 0.9, detail, { edge: 0.3, ring: front, lap, n: front ? 3 : 2 });
  if (detail < 3) flat(out, 'trim', F, a + 0.42, b - 0.42, 1.5, 6.75, 0.06, INNER);
}

/** A curved portico round the head of the plaza, with the gate tower at its western end (south one). */
const HEAD = [-198, 0];
function curved(out, detail) {
  const n = pick(detail, 3, 5, 9, 9),
    A = (i) => 158.5 - (43 * i) / n,
    at = (r, i) => polar(HEAD, r, A(i));
  const box = [-223.4, -212.4, 45, 56],
    eave = detail > 1 ? 0.7 : 0;
  const [bx0, bx1, bz0, bz1] = box,
    bm = (bz0 + bz1) / 2;
  // Curved gallery: inner face toward the plaza, outer face behind.
  for (const i of range(n)) {
    const [a, b, c, d] = [at(45, i), at(45, i + 1), at(54, i + 1), at(54, i)];
    for (const [k, F] of [wallFace(b, a), wallFace(d, c)].entries()) {
      const L = F.length;
      if (detail < 3) {
        flat(out, 'stone', F, 0, L, -1, 10.6, 0, STONE);
        if (detail > 1) arcade(out, F, 0, L, 2);
        else if (detail) for (const k of [0, 1]) flat(out, 'glass', F, (L * k) / 2 + 0.6, (L * (k + 1)) / 2 - 0.6, 1.9, 8.4, 0.12, INNER);
        continue;
      }
      flat(out, 'trim', F, 0, L, -1, 1.5, 0.2, STONE);
      face(out, 'trim', [F.P(0, 1.5, 0.2), F.P(L, 1.5, 0.2), F.P(L, 1.5, -1), F.P(0, 1.5, -1)], UP, TRIM);
      arcade(out, F, 0, L, detail, !k, k ? -0.0376 : 0.0376);
      if (k) {
        const [px, , pz] = F.P(0, 0, -0.45);
        block(out, 'stone', px - 0.42, pz - 0.42, px + 0.42, pz + 0.42, 1.5, 6.8, STONE, { top: false });
      } else shaft(out, F.P(0, 0, -0.45).filter((_, j) => j !== 1), 0.36, 1.5, 6.78, detail, 6);
      stud(out, 'trim', F, 0, L, 10.1, 10.6, 0, 0.3, TRIM, { ends: false, bottom: true });
    }
    if (detail > 2) {
      face(out, 'paving', [a, b, c, d].map(([x, z]) => [x, 1.45, z]), UP, PAVE_2);
      face(out, 'trim', [a, b, c, d].map(([x, z]) => [x, 9.9, z]), DOWN, TRIM);
    }
    for (const p of [45 - eave, 54 + eave]) {
      const [e0, e1, r0, r1] = [at(p, i), at(p, i + 1), at(49.5, i), at(49.5, i + 1)];
      face(out, 'gold', [[e0[0], 10.6, e0[1]], [e1[0], 10.6, e1[1]], [r1[0], 15, r1[1]], [r0[0], 15, r0[1]]], UP, GOLD);
      if (detail > 2 || (detail > 1 && i % 2)) seam(out, [[e0[0], 10.6, e0[1]], [r0[0], 15, r0[1]]], detail > 2 ? 0.17 : 0.24);
    }
  }
  // The square end toward the long portico.
  const B = [facade([bx1, bz0], [-1, 0]), facade([bx1, bz1], [0, -1]), facade([bx0, bz1], [1, 0])];
  if (detail < 3) block(out, 'stone', bx0, bz0, bx1, bz1, -1, 10.6, STONE, { top: false });
  if (detail > 1)
    for (const F of B) {
      for (const i of range(3)) {
        arcade(out, F, (i * 11) / 3, ((i + 1) * 11) / 3, detail, F === B[0]);
        if (detail > 2) shaft(out, F.P((i * 11) / 3 + (i ? 0 : 0.45), 0, -0.45).filter((_, k) => k !== 1), 0.36, 1.5, 6.78, detail, 6);
      }
      if (detail < 3) continue;
      flat(out, 'trim', F, 0, 11, -1, 1.5, 0.2, STONE);
      stud(out, 'trim', F, 0, 11, 10.1, 10.6, 0, 0.3, TRIM, { ends: false, bottom: true });
    }
  if (detail > 2) {
    face(out, 'paving', [[bx0, 1.5, bz0], [bx1, 1.5, bz0], [bx1, 1.5, bz1], [bx0, 1.5, bz1]], UP, PAVE_2);
    face(out, 'trim', [[bx0, 9.9, bz0], [bx1, 9.9, bz0], [bx1, 9.9, bz1], [bx0, 9.9, bz1]], DOWN, TRIM);
  }
  const [p, q, r, s] = [[bx0 - 2, 10.6, bz0 - eave], [bx1 + eave, 10.6, bz0 - eave], [bx1 + eave, 10.6, bz1 + eave], [bx0 - 2, 10.6, bz1 + eave]],
    [k, l] = [[bx0 - 2, 15, bm], [bx1 - 4.4, 15, bm]];
  face(out, 'gold', [p, q, l, k], [0, 1, -1], GOLD);
  face(out, 'gold', [s, r, l, k], [0, 1, 1], GOLD);
  face(out, 'gold', [q, r, l], [1, 1, 0], GOLD);
    // The gables where the roofs stop short of each other.
    face(out, 'stone', [p, s, k], [-1, 0, 0], STONE);
    for (const [i, d] of [[0, -1], [n, 1]]) {
      const [u, v, w] = [at(45 - eave, i), at(54 + eave, i), at(49.5, i)],
        o = [d * (at(44.3, 1)[0] - at(44.3, 0)[0]), 0, d * (at(44.3, 1)[1] - at(44.3, 0)[1])];
      face(out, 'stone', [[u[0], 10.6, u[1]], [v[0], 10.6, v[1]], [w[0], 15, w[1]]], o, STONE);
    }
  gate(out, [-254.2, 16], detail);
  // The low link between tower and gallery.
  block(out, 'stone', -253.4, 19.2, -240.5, 24, -1, 9.6, STONE, { top: false });
  hipRoof(out, 'gold', -253.4, 19.2, -239.5, 24, 9.6, 12.4, GOLD, { over: detail > 1 ? 0.4 : 0, thick: 0 });
}

/** A gate tower: tall glazed arch, a round light, three small windows under the gilded dome. */
function gate(out, [x, z], detail) {
  const at = [x, z],
    P = (a) => regular(detail ? 8 : 4, a);
  const egg = profile(20.6, 6.2, detail).map(([y, s]) => [y, s && Math.max(s, 0.12)]);
  const q = rect(x - 3.6, z - 3.6, x + 3.6, z + 3.6);
  if (detail === 0) {
    sweep(out, 'stone', q, [[0, -1], [0, 19.6]], STONE);
    return hood(out, 'gold', at, regular(4, 3.6), [[19.6, 1.1], [24, 0.8], [27, 0]], GOLD);
  }
  sweep(out, 'stone', q, [[0, -1], [0, 16], [-0.3, 16], [-0.3, 20]], STONE);
  sweep(out, 'gold', q, detail > 2 ? [[-0.3, 19.2], [0.6, 19.9], [0.6, 20.2], [0.7, 20.25], [0.7, 20.5], [-0.9, 21]] : [[-0.3, 19.2], [0.7, 20.2], [-0.9, 21]], GOLD);
  hood(out, 'gold', at, P(3.95), egg, GOLD);
  for (const F of sides(x, z, 3.6)) {
    if (detail < 2) {
      flat(out, 'glass', F, -1.1, 1.1, 2.5, 13.4, 0.12, GLASS);
      continue;
    }
    const A = (r) => arch(0, r, 11.6, 12.6, r, 4),
      T = { ...F, P: (u, y, d) => F.P(u, y, d - 0.3) };
    if (detail < 3) {
      pane(out, 'trim', F, arch(0, 2.9, 11.6, 12.6, 2.9, 2), 0.12, TRIM);
      pane(out, 'trim', F, arch(0, 2.2, 11.6, 12.6, 2.2, 2), 0.2, STONE);
      flat(out, 'glass', F, -1.1, 1.1, 2.5, 11.4, 0.12, GLASS);
      pane(out, 'glass', F, ring(0, 13, 1, 1, 6), 0.28, GLASS);
      for (const u of [-1.3, 0, 1.3]) flat(out, 'glass', T, u - 0.3, u + 0.3, 17, 18.6, 0.12, GLASS);
      continue;
    }
    flat(out, 'glass', F, -1.1, 1.1, 2.5, 11.4, 0.08, GLASS);
    for (const y of [4.6, 6.8, 9]) flat(out, 'trim', F, -1.1, 1.1, y, y + 0.3, 0.14, TRIM);
    reveal(out, 'trim', F, A(2.9), A(2.2), 0.4, 0.4, TRIM);
    reveal(out, 'trim', F, A(2.9), A(2.9), 0, 0.4, TRIM);
    reveal(out, 'trim', F, A(2.2), A(2.2), 0.4, 0, TRIM);
    pane(out, 'glass', F, ring(0, 13, 1, 1, 12), 0.1, GLASS);
    for (const u of [-1.3, 0, 1.3]) light(out, T, u, 17, 0.6, 1.8, detail, { frame: 0.14, bars: 0, n: 2 });
  }
  if (detail > 2) ribs(out, at, P(3.95), egg.slice(1), 0.18);
  if (detail > 1) cross(out, at, 26.6, 3, detail);
}

/** The plaza between the porticos, with its approach between the gate towers. */
function plaza(out, detail) {
  const arc = (detail > 1 ? [118, 126, 134, 142, 150, 158] : [118, 138, 158]).map((a) => polar(HEAD, 45, a));
  const south = [[-262, 12], [-246, 12], ...arc.reverse(), [-212.4, 45], [-181, 45], [-181, 49.4], [-108, 49.4]];
  cap(out, 'paving', [...south, ...south.slice().reverse().map(([x, z]) => [x, -z])], 0.12, PLAZA);
}

function build(out, detail) {
  const up = placed(out, { y: FLOOR });
  twice(up, (o) => {
    walls(o, detail);
    sidePorches(o, detail);
    for (const [, , x] of TOWERS) turret(o, x, detail);
  });
  west(up, detail);
  roofs(up, detail);
  dome(up, detail);
  bells(up, detail);
  terrace(up, detail);
  plaza(out, detail);
  // The porticos stand a meter south of the church's axis.
  twice(out, (o, s) => {
    const p = placed(o, { z: s * 1.1 });
    portico(p, detail);
    curved(p, detail);
  });
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['glass', 'trim'] });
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
