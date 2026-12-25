/**
 * The Los Angeles Memorial Coliseum (John and Donald Parkinson, 1923, enlarged 1931; new tower and seats 2019): one great oval bowl,
 * half sunk in the ground, with the peristyle, a triumphal arch and the Olympic torch across its open east end and the steel
 * and glass tower of suites on its south side.
 *
 * Frame (footprint.json): the origin lies on the field, +X looks east to the peristyle, +Z south. Y = 0 is the ground round the
 * stadium; the field lies 12.8 m lower. The whole bowl is one curve, the wall round the field, pushed out along its normals with
 * one profile, both measured on the 2023 airborne laser survey; the north half is mirrored for the south. Parts of the openings,
 * the tower's floors and all colors are read from photographs. One recipe draws four levels.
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
/** A smooth curve (Catmull-Rom) through plan points, as `n` + 1 stations evenly spaced along it. */
function curve(points, n, closed = false) {
  const m = points.length,
    at = (i) => (closed ? points[((i % m) + m) % m] : points[Math.min(m - 1, Math.max(0, i))]);
  const fine = [];
  const spans = closed ? m : m - 1;
  for (const i of range(spans)) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (const k of range(8)) {
      const t = k / 8;
      fine.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
    }
  }
  fine.push(at(spans));
  const run = [0];
  for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const total = run.at(-1),
    out = [];
  let j = 0;
  for (const i of range(n + 1)) {
    const want = (total * i) / n;
    while (j < fine.length - 2 && run[j + 1] < want) j++;
    const t = Math.min(1, (want - run[j]) / Math.max(1e-9, run[j + 1] - run[j]));
    out.push([fine[j][0] + (fine[j + 1][0] - fine[j][0]) * t, fine[j][1] + (fine[j + 1][1] - fine[j][1]) * t]);
  }
  return closed ? out.slice(0, -1) : out;
}
/** Unit normals at the stations of a curve, on its left seen from above with +X right and +Z down (`side` -1 for the right). */
const normals = (line, side = 1, closed = false) =>
  line.map((p, i) => {
    const n = line.length,
      a = closed ? line[(i + n - 1) % n] : line[Math.max(0, i - 1)],
      b = closed ? line[(i + 1) % n] : line[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(side * (b[1] - a[1])) / l, (-side * (b[0] - a[0])) / l];
  });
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
/**
 * A raked stand: `at(i, s)` gives the point in space of station i at `s` meters behind the front. With `rows` it is stepped,
 * without it one slope. `aisles` lists stations that carry a stair.
 */
function rake(out, slot, at, n, deep, rows, color, { planes = null, closed = false, alt = color, aisles = [], aisle, aisleSlot = slot, wide = 0.6, riser = alt, from = 0 } = {}) {
  const line = (s, y = s) => range(closed ? n : n + 1).map((i) => [at(i, s)[0], at(i, y)[1], at(i, s)[2]]);
  const step = (deep - from) / Math.max(1, rows);
  if (!rows) skin(out, slot, line(from), line(deep), UP, color, { planes, closed });
  for (const k of range(rows)) {
    const s = from + step * k,
      S = s + step;
    skin(out, slot, line(s, s), line(S, s), UP, k % 2 ? alt : color, { planes, closed });
    const toward = (i) => {
      const a = at(i, s),
        b = at(i, S);
      return [a[0] - b[0], 0, a[2] - b[2]];
    };
    if (k < rows - 1 || closed) skin(out, slot, line(S, s), line(S, S), toward, riser, { planes, closed });
  }
  for (const i of aisles) {
    const a = at(i, from),
      b = at(i, deep),
      q = at(Math.min(n, i + 1), from),
      p = at(Math.max(0, i - 1), from);
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]),
      w = [((q[0] - p[0]) / l) * wide, ((q[2] - p[2]) / l) * wide],
      up = rows ? 0.1 : 0.12;
    let f = [[a[0] - w[0], a[1] + up, a[2] - w[1]], [a[0] + w[0], a[1] + up, a[2] + w[1]], [b[0] + w[0], b[1] + up, b[2] + w[1]], [b[0] - w[0], b[1] + up, b[2] - w[1]]];
    if (planes) f = clip(f, planes);
    if (f.length > 2) face(out, aisleSlot, f, UP, aisle);
  }
}
/** An American football field lying in a rectangle round [x, z], long along Z: grass in mown bands, lines, end zones, posts. */
function gridiron(out, slot, x, z, y, detail, { grass, grass2 = grass, line, end = null, posts = null, postSlot = slot, turn = 0, hash = 2.82 } = {}) {
  const O = placed(out, { x, y, z, turn });
  const [W, L, E] = [24.38, 45.72, 54.86];
  const lay = (a, b, c, d, h, color) => face(O, slot, [[a, h, b], [c, h, b], [c, h, d], [a, h, d]], UP, color);
  const n = pick(detail, 0, 5, 20, 20);
  for (const i of range(n)) if (i % 2) lay(-W, -L + (i * 2 * L) / n, W, -L + ((i + 1) * 2 * L) / n, 0.04, grass2);
  if (end) for (const s of [-1, 1]) lay(-W, Math.min(s * L, s * E), W, Math.max(s * L, s * E), detail > 1 ? 0.05 : 0.08, end);
  if (detail < 1) return;
  const w = pick(detail, 0, 0.5, 0.3, 0.16);
  for (const s of [-1, 1]) {
    lay(s * W - w, -E - w, s * W + w, E + w, 0.1, line);
    lay(-W, s * E - w, W, s * E + w, 0.1, line);
  }
  if (detail > 1) for (const i of range(21)) lay(-W, -L + (i * 2 * L) / 20 - w * 0.7, W, -L + (i * 2 * L) / 20 + w * 0.7, 0.1, line);
  if (detail > 2) for (const i of range(20)) for (const k of [1, 2, 3, 4]) for (const u of [-hash, hash, -W + 1, W - 1]) lay(u - 0.35, -L + i * 4.572 + k * 0.9144 - 0.05, u + 0.35, -L + i * 4.572 + k * 0.9144 + 0.05, 0.1, line);
  if (posts && detail > 1) for (const s of [-1, 1]) {
    const q = s * (E + 0.9),
      r = detail > 2 ? 0.12 : 0.16;
    beam(O, postSlot, [0, -0.5, s * (E + 2.6)], [0, 2.6, s * (E + 2.4)], r * 2.4, r * 2.4, posts);
    beam(O, postSlot, [0, 2.55, s * (E + 2.5)], [0, 3.05, q], r * 2, r * 2, posts);
    beam(O, postSlot, [-2.82, 3.05, q], [2.82, 3.05, q], r * 2, r * 2, posts);
    for (const u of [-2.82, 2.82]) beam(O, postSlot, [u, 3.05, q], [u, 13.7, q], r * 1.7, r * 1.7, posts);
  }
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  grass: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.98 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const SEAT = rgb('97333f'),
  SEAT2 = rgb('883039'),
  RISER = rgb('8d5a5a'),
  STAIR = rgb('c6cacb'),
  BENCH = rgb('c3c4c1');
const PLASTER = rgb('e6dfd0'),
  PLASTER2 = rgb('d3cab8'),
  CONCRETE = rgb('b3ab9d'),
  CONCRETE2 = rgb('9d9587'),
  PAVE = rgb('c3b7a3'),
  ROOF = rgb('b5a88f');
const RED = rgb('9d2230'),
  GOLD = rgb('d9a92e'),
  DARK = rgb('23252a'),
  SHADE = rgb('3b3a3a'),
  PANE = rgb('3d4a55');
const GRASS = rgb('5b7f3d'),
  GRASS2 = rgb('527637'),
  BANK = rgb('6f7d49'),
  TRACK = rgb('87503f'),
  LINE = rgb('eef0ec'),
  POST = rgb('e3c53a'),
  PAD = rgb('b8b1a4');
const PANEL = rgb('dcdedd'),
  PANEL2 = rgb('b9bdbf'),
  BLACK = rgb('2c2e32'),
  BRONZE = rgb('4e5f52');

const AXIS = -1.2,
  LOW = -12.8,
  DEEP = 74;
/** The wall round the field, north half from the west end to the east end, measured from the axis of the bowl. */
const HALF = [[-76.6, 0], [-76.3, -5], [-75.6, -10], [-74.2, -14.6], [-72.2, -18.6], [-69.4, -22.3], [-66, -25.5], [-62.6, -28.2], [-58.4, -30.6], [-54, -32.3], [-48.9, -33.8], [-43.4, -34.9], [-37.4, -35.9], [-31.2, -36.8], [-25.4, -37.6], [-19.8, -38.3], [-14.2, -38.8], [-8.7, -39.2], [-3.4, -39.6], [2.1, -39.8], [13.4, -40], [26, -39.8], [40.2, -39.1], [48.2, -38.4], [57, -37.5], [66.4, -36.2], [75.4, -34.1], [83.6, -31.3], [91, -27.6], [95.8, -23.9], [99.8, -19], [102.8, -13.1], [104.5, -6.7], [105.1, 0]];
/** Equal steps along the wall. */
const even = (line, n) => {
  const s = [0];
  for (let i = 0; i < line.length; i++) {
    const [a, b] = [line[i], line[(i + 1) % line.length]];
    s.push(s[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  let k = 0;
  return range(n).map((i) => {
    const d = (s[line.length] * i) / n;
    while (s[k + 1] < d) k++;
    const [a, b] = [line[k], line[(k + 1) % line.length]],
      t = (d - s[k]) / (s[k + 1] - s[k]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
};
const WALL = even(curve([...HALF, ...HALF.slice(1, -1).reverse().map(([x, z]) => [x, -z])], 1200, true), 1200),
  OUT = normals(WALL, 1, true).map((n, i, all) => (all[0][0] < 0 ? n : [-n[0], -n[1]]));
/** Where the high stands stop at the peristyle. */
const END = WALL.findIndex(([x, z]) => z < 0 && x > 99.8);
const PROFILE = [[0, 0.2], [0.8, 1.2], [7.4, 2.4], [14.8, 4.5], [22.2, 7.2], [29.6, 10.2], [37, 13.4], [44.4, 17], [51.8, 20.9], [59.2, 25.3], [66.6, 29.9], [74, 34.8], [90, 45]];
const high = (d) => {
  const k = Math.max(1, PROFILE.findIndex(([q]) => q >= d));
  const [a, b] = [PROFILE[k - 1], PROFILE[k]];
  return LOW + a[1] + ((b[1] - a[1]) * (d - a[0])) / (b[0] - a[0]);
};
/** Stations a to b of the wall in n steps; `at(i, d)` is d meters behind it on the stands. */
const sector = (a, b, n) => {
  const pick2 = range(n + 1).map((i) => Math.round(a + ((b - a) * i) / n));
  return (i, d, lift = 0) => {
    const k = pick2[Math.min(n, Math.max(0, i))];
    return [WALL[k][0] + OUT[k][0] * d, high(d) + lift, WALL[k][1] + OUT[k][1] * d];
  };
};
/** The cut at the peristyle: outside of either line is open. */
const CUTS = [[0.664, 0.748, 52.2 + 0.748 * 1.2], [0.953, 0.301, 118.9 + 0.301 * 1.2]];

/** One half of the bowl; `south` leaves room for the players' ramp. */
function stands(out, detail, south) {
  const n = pick(detail, 14, 24, 36, 72),
    at = sector(0, END, n),
    o = { planes: CUTS };
  const line = (d, lift = 0) => range(n + 1).map((i) => at(i, d, lift));
  const level = (d, y) => line(d).map(([x, , z]) => [x, y, z]);
  const outside = (i) => {
    const [a, b] = [at(i, 0), at(i, 10)],
      [c, e] = [at(i + 1, 0), at(i + 1, 10)];
    return [b[0] - a[0] + e[0] - c[0], 0, b[2] - a[2] + e[2] - c[2]];
  };
  const inside = (i) => outside(i).map((v) => -v);
  const major = range(n + 1).filter((i) => i % (n / 12) === 0 && i > 0 && i < n),
    minor = range(n + 1).filter((i) => i % (n / 24) === 0 && i > 0 && i < n);
  const look = { ...o, alt: SEAT2, riser: detail > 1 ? RISER : SEAT2, aisle: STAIR, aisleSlot: 'stone', wide: detail > 2 ? 0.62 : 0.85 };
  if (!detail) {
    for (const [a, b] of [[0.8, 29.6], [29.6, 51.8], [51.8, 74]]) skin(out, 'metal', line(a), line(b), UP, SEAT, o);
    skin(out, 'stone', level(74, 22), level(71.5, LOW - 0.4), outside, CONCRETE2, o);
    return;
  }
  // The players' ramp takes the front of the south-west corner.
  const ramp = south && detail > 1 ? [n * (2 / 24), n * (4.5 / 24)].map(Math.round) : [0, 0];
  const grassFrom = range(n + 1).findIndex((i) => at(i, 0)[0] > 67.5);
  /** A raked tier with the riser that closes its last row. */
  const tier = (from2, deep, rows, a, b, aisles) => {
    rake(out, 'metal', (i, d) => at(a + i, d), b - a, deep, rows, SEAT, { ...look, aisles, from: from2 });
    if (!rows) return;
    const last = high(deep - (deep - from2) / rows);
    const edge = (y) => range(b - a + 1).map((i) => [at(a + i, deep)[0], y, at(a + i, deep)[2]]);
    skin(out, 'metal', edge(last), edge(high(deep) + 0.05), (i) => inside(a + i), SEAT2, o);
  };
  const parts = [];
  const rows = pick(detail, 0, 0, 7, 18);
  parts.push([0, ramp[0], 0.8], [ramp[0], ramp[1], 21], [ramp[1], grassFrom, 0.8], [grassFrom, n, detail > 1 ? 9.4 : 0.8]);
  for (const [a, b, from] of parts) {
    if (b <= a) continue;
    const aisles = detail > 1 ? minor.filter((i) => i >= a && i < b && !(i === a && a)).map((i) => i - a) : [];
    tier(from, 35.2, rows && Math.max(1, Math.round((rows * (35.2 - from)) / 34.4)), a, b, aisles);
  }
  skin(out, 'grass', range(n - grassFrom + 1).map((i) => at(grassFrom + i, 0.6)), range(n - grassFrom + 1).map((i) => at(grassFrom + i, 9.6, detail > 1 ? 0 : 1.2)), UP, BANK, o);
  if (detail > 1) {
    for (const i of [grassFrom, ...minor.filter((k) => k > grassFrom)]) {
      const w = 0.7,
        [a, b] = [at(i, 0.4, 0.2), at(i, 9.6, 0.2)],
        t = [OUT[0][0] * 0, 0];
      const q = at(Math.min(n, i + 1), 5),
        p = at(i - 1, 5),
        l = Math.hypot(q[0] - p[0], q[2] - p[2]);
      t[0] = ((q[0] - p[0]) / l) * w;
      t[1] = ((q[2] - p[2]) / l) * w;
      face(out, 'stone', [[a[0] - t[0], a[1], a[2] - t[1]], [a[0] + t[0], a[1], a[2] + t[1]], [b[0] + t[0], b[1], b[2] + t[1]], [b[0] - t[0], b[1], b[2] - t[1]]], UP, STAIR);
    }
  }
  tier(37.4, 54.6, pick(detail, 0, 0, 4, 10), 0, n, detail > 1 ? major : []);
  tier(56, 72.6, pick(detail, 0, 0, 4, 10), 0, n, detail > 1 ? major : []);
  // The two aisles that run right round, and the walk behind the last row.
  for (const [a, b] of [[35.2, 37.4], [54.6, 56], [72.6, 74]]) skin(out, 'stone', level(a, 0).map((p, i) => [p[0], high(a) + 0.05, p[2]]), range(n + 1).map((i) => [at(i, b)[0], high(a) + 0.05, at(i, b)[2]]), UP, detail > 1 ? STAIR : BENCH, o);
  for (const [a, b] of [[35.2, 37.4], [54.6, 56], [72.6, 74]]) if (b < 74) skin(out, 'metal', level(b, high(a) + 0.05), level(b, high(b)), inside, SEAT2, o);
  // Mouths of the tunnels on the two aisles.
  if (detail > 1) {
    for (const i of major) {
      for (const [a, b] of [[38, 41.6], [56.6, 60]]) {
        const p = at(i, a),
          q = at(i, b),
          l = Math.hypot(q[0] - p[0], q[2] - p[2]);
        const t = [-(q[2] - p[2]) / l, (q[0] - p[0]) / l];
        const k = (v, w, y) => [v[0] + t[0] * w, y, v[2] + t[1] * w];
        const pts = (w, up) => [k(p, -w, p[1] + up), k(p, w, p[1] + up), k(q, w, q[1] + up), k(q, -w, q[1] + up)];
        const planes = CUTS;
        const f = clip(pts(1.9, 0.45), planes);
        if (f.length < 4) continue;
        face(out, 'metal', pts(1.9, 0.45), UP, RED);
        face(out, 'glass', pts(1.25, 0.6), UP, DARK);
      }
    }
  }
  // Rim: a red band over the brackets, the wall set back below it, standing on a green bank.
  const TOP = high(74) + 1;
  const planes = o;
  skin(out, 'metal', level(73.7, TOP), level(74.1, TOP), UP, RED, planes);
  if (detail > 1) skin(out, 'metal', level(73.7, high(72.6)), level(73.7, TOP), inside, RED, planes);
  skin(out, 'metal', level(74.1, TOP - 2.5), level(74.1, TOP), outside, RED, planes);
  skin(out, 'metal', level(74.12, TOP - 3.1), level(74.12, TOP - 2.45), outside, GOLD, planes);
  skin(out, 'stone', level(70.6, TOP - 3.3), level(74.1, TOP - 3.1), DOWN, SHADE, planes);
  skin(out, 'stone', level(70.6, LOW - 0.4), level(70.6, TOP - 3.2), outside, CONCRETE, planes);
  skin(out, 'grass', level(70.4, 2.8), level(78.4, -0.45), UP, BANK, planes);
  if (detail < 2) {
    skin(out, 'glass', level(70.75, 8.5), level(70.75, 14), outside, SHADE, planes);
    return;
  }
  const bays = detail > 2 ? 1 : 2;
  for (const i of range(n)) for (const j of range(bays)) {
    const [a, b] = [at(i, 70.6), at(i + 1, 70.6)];
    const p = (u) => [a[0] + ((b[0] - a[0]) * (j + u)) / bays, a[2] + ((b[2] - a[2]) * (j + u)) / bays];
    if (CUTS.some(([x, z, c]) => x * p(1)[0] + z * p(1)[1] > c - 1 || x * p(0)[0] + z * p(0)[1] > c - 1)) continue;
    const l = Math.hypot(p(1)[0] - p(0)[0], p(1)[1] - p(0)[1]),
      e = [(p(1)[0] - p(0)[0]) / l, (p(1)[1] - p(0)[1]) / l],
      d = outside(i),
      dl = Math.hypot(d[0], d[2]),
      N = [d[0] / dl, d[2] / dl];
    const q = (u, y, k) => [p(u)[0] + N[0] * k, y, p(u)[1] + N[1] * k];
    const quad = (slot, u, U, y, Y, k, color) => face(out, slot, [q(u, y, k), q(U, y, k), q(U, Y, k), q(u, Y, k)], [N[0], 0, N[1]], color);
    for (const [u, U] of [[0.16, 0.84]]) {
      quad('glass', u, U, 8.6, 13.8, 0.08, DARK);
      quad('glass', u, U, 6.5, 7.6, 0.08, SHADE);
      if (detail > 2) quad('glass', u, U, 15, 17, 0.08, SHADE);
    }
    // The bracket at the bay's edge.
    const w = 0.35 / l;
    for (const s of [-1, 1]) face(out, 'stone', [q(s * w, 14.2, 0), q(s * w, TOP - 3.2, 0), q(s * w, TOP - 3.1, 3.3), q(s * w, TOP - 3.9, 3.3)], [e[0] * s, 0, e[1] * s], CONCRETE2);
    face(out, 'stone', [q(-w, 14.2, 0), q(w, 14.2, 0), q(w, TOP - 3.9, 3.3), q(-w, TOP - 3.9, 3.3)], [N[0], -0.8, N[1]], CONCRETE2);
    face(out, 'stone', [q(-w, TOP - 3.9, 3.3), q(w, TOP - 3.9, 3.3), q(w, TOP - 3.05, 3.3), q(-w, TOP - 3.05, 3.3)], [N[0], 0, N[1]], CONCRETE2);
  }
}

/** Height of the stands at a plan point (from the axis). */
const standAt = (x, z) => {
  let m = 1e9;
  for (let i = 0; i < WALL.length; i += 4) m = Math.min(m, (WALL[i][0] - x) ** 2 + (WALL[i][1] - z) ** 2);
  return high(Math.min(74, Math.sqrt(m)));
};

/** White walls closing the ends of the high stands, the pavilion in front and the board above. */
function ends(out, detail) {
  const run = (a, b, n) => range(n + 1).map((i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  const meet = [144.9, -59.0];
  const n = pick(detail, 2, 3, 5, 8);
  for (const [a, b] of [[[127.4, -42.2], meet], [meet, [149.6, -74.6]]]) {
    const pts = run(a, b, n),
      d = [-(b[1] - a[1]), 0, b[0] - a[0]],
      l = Math.hypot(d[0], d[2]),
      N = [d[0] / l, d[2] / l];
    for (const i of range(n)) {
      const [p, q] = [pts[i], pts[i + 1]];
      const y = (v) => standAt(...v) + 1.1;
      const f = (v, h, k) => [v[0] + N[0] * k, h, v[1] + N[1] * k];
      face(out, 'stone', [f(p, LOW - 0.4, 0.5), f(q, LOW - 0.4, 0.5), f(q, y(q), 0.5), f(p, y(p), 0.5)], [N[0], 0, N[1]], PLASTER);
      if (!detail) continue;
      face(out, 'stone', [f(p, y(p), 0.5), f(q, y(q), 0.5), f(q, y(q), 0), f(p, y(p), 0)], UP, PLASTER);
      face(out, 'stone', [f(p, y(p) - 2.4, 0), f(q, y(q) - 2.4, 0), f(q, y(q), 0), f(p, y(p), 0)], [-N[0], 0, -N[1]], PLASTER2);
    }
  }
  // Video board on posts over the last rows.
  const T = placed(out, { x: 128, y: 0, z: -87.8, turn: -33.2 });
  block(T, 'metal', -15.6, -1.1, 15.6, 1.1, 20.6, 29.1, PANEL, { bottom: detail > 0 });
  if (detail > 0) flat(T, 'glass', facade([0, 1.1], [1, 0]), -14.9, 14.9, 21.2, 28.5, 0.1, DARK);
  if (detail > 1) for (const x of [-12, -4, 4, 12]) block(T, 'metal', x - 0.45, -0.8, x + 0.45, 0.8, 15, 20.8, PANEL2, { top: false });
}

/** Lower seats at the peristyle, white benches behind a grass slope, and the great stair in the middle. */
function eastEnd(out, detail) {
  const n = pick(detail, 4, 6, 10, 18),
    at = sector(END, 600, n);
  const line = (d, lift = 0) => range(n + 1).map((i) => at(i, d, lift));
  skin(out, 'grass', line(0.6), line(11.4), UP, BANK);
  rake(out, 'stone', at, n, 34.4, pick(detail, 0, 3, 6, 14), BENCH, { from: 11.4, alt: rgb('b4b6b4'), riser: rgb('a2a29d') });
  const lip = (d, y) => range(n + 1).map((i) => [at(i, d)[0], y, at(i, d)[2]]);
  const dir = (k) => (i) => {
    const [a, b] = [at(i, 0), at(i, 10)];
    return [k * (b[0] - a[0]), 0, k * (b[2] - a[2])];
  };
  skin(out, 'stone', lip(34.4, high(34.4) - pick(detail, 0.6, 3.6, 1.8, 0.8)), lip(34.4, 1), dir(-1), PLASTER2);
  if (detail) {
    skin(out, 'stone', lip(34.4, 1), lip(34.9, 1), UP, PLASTER);
    skin(out, 'stone', lip(34.9, 0), lip(34.9, 1), dir(1), PLASTER);
  }
  if (detail < 1) return;
  const stair = (i, w, color, lift) => {
    const a = at(i, 0.4),
      b = at(i, 34.6),
      l = Math.hypot(b[0] - a[0], b[2] - a[2]),
      t = [(-(b[2] - a[2]) / l) * w, ((b[0] - a[0]) / l) * w];
    const cut = [0.4, 7.4, 14.8, 22.2, 29.6, 34.6];
    for (let k = 0; k + 1 < cut.length; k++) {
      const [p, q] = [at(i, cut[k]), at(i, cut[k + 1])];
      const side = (v, s) => [v[0] + t[0] * s, v[1] + lift, v[2] + t[1] * s];
      face(out, 'stone', [side(p, -1), side(p, 1), side(q, 1), side(q, -1)], UP, color);
      if (detail > 1) for (const s of [-1, 1]) face(out, 'stone', [side(p, s), side(q, s), [side(q, s)[0], q[1] - 0.9, side(q, s)[2]], [side(p, s)[0], p[1] - 0.9, side(p, s)[2]]], [t[0] * s, 0, t[1] * s], PLASTER2);
    }
  };
  stair(0, 1.3, LINE, 0.35);
  stair(Math.round(n / 2), 1.3, LINE, 0.35);
  stair(n, 2.6, SEAT, 0.45);
}

function field(out, detail) {
  const step = pick(detail, 60, 40, 20, 10);
  const oval = (list) => [...list, ...list.slice(1, -1).reverse().map(([x, z]) => [x, -z])].map(([x, z]) => [x, z + AXIS]);
  const wall = range(1200 / step).map((i) => [WALL[i * step][0], WALL[i * step][1] + AXIS]);
  cap(out, 'stone', wall, LOW, TRACK);
  const m = wall.length;
  skin(out, 'stone', wall.map(([x, z]) => [x, LOW - 0.2, z]), wall.map(([x, z]) => [x, LOW + 1.35, z]), (i) => [-OUT[Math.min(1199, Math.round((i + 0.5) * step))][0], 0, -OUT[Math.min(1199, Math.round((i + 0.5) * step))][1]], PLASTER2, { closed: true });
  if (detail) {
    const lip = range(m).map((i) => [wall[i][0] + OUT[i * step][0] * 1.2, LOW + 1.35, wall[i][1] + OUT[i * step][1] * 1.2]);
    skin(out, 'stone', wall.map(([x, z]) => [x, LOW + 1.35, z]), lip, UP, PLASTER2, { closed: true });
  }
  const G = oval([[-73.6, 0], [-72.4, -8], [-68.4, -17], [-61, -25], [-50, -30.6], [-40, -32.4], [54, -32.4], [66, -31], [78, -28], [89, -22.6], [97, -15], [101.4, -7], [102.4, 0]]);
  cap(out, 'grass', G, LOW + 0.08, GRASS);
  if (!detail) return;
  gridiron(out, 'grass', -5, -1.7, LOW + 0.1, detail, { grass: GRASS, grass2: GRASS2, line: LINE, end: null, posts: POST, postSlot: 'metal', turn: 90 });
  // The slab for the stage at the east end.
  face(out, 'stone', [[64, LOW + 0.2, -25.6], [88.7, LOW + 0.2, -25.6], [88.7, LOW + 0.2, 22.8], [64, LOW + 0.2, 22.8]], UP, PAD);
  // Players' ramp in the south-west corner and the small gatehouse in the west.
  if (detail > 1) {
    const n = pick(detail, 0, 0, 36, 72),
      at = sector(0, END, n),
      s = (p) => [p[0], AXIS - p[2]];
    const [a, b] = [n * (2 / 24), n * (4.5 / 24)].map(Math.round);
    const [p, q, Q, P] = [at(a, 0), at(b, 0), at(b, 21), at(a, 21)].map(s);
    face(out, 'stone', [p, q, Q, P].map(([x, z]) => [x, LOW + 0.12, z]), UP, PAD);
    const wallTo = (u, v, y0, y1) => {
      const mid = [(p[0] + Q[0]) / 2, (p[1] + Q[1]) / 2];
      const d = [mid[0] - (u[0] + v[0]) / 2, 0, mid[1] - (u[1] + v[1]) / 2],
        l = Math.hypot(v[0] - u[0], v[1] - u[1]);
      let f = [(v[1] - u[1]) / l, 0, -(v[0] - u[0]) / l];
      if (f[0] * d[0] + f[2] * d[2] < 0) f = f.map((w) => -w);
      const o = [f[0] * -0.5, f[2] * -0.5];
      face(out, 'metal', [[u[0], LOW, u[1]], [v[0], LOW, v[1]], [v[0], y1, v[1]], [u[0], y0, u[1]]], f, rgb('5e2028'));
      face(out, 'metal', [[u[0], y0, u[1]], [v[0], y1, v[1]], [v[0] + o[0], y1, v[1] + o[1]], [u[0] + o[0], y0, u[1] + o[1]]], UP, GOLD);
    };
    wallTo(p, P, LOW + 1.6, high(21) + 1);
    wallTo(q, Q, LOW + 1.6, high(21) + 1);
    wallTo(P, Q, high(21) + 1, high(21) + 1);
    block(out, 'stone', -84, -5.6, -77.4, 3.2, LOW, LOW + 3.4, PLASTER);
    flat(out, 'glass', facade([-77.4, -1.2], [0, -1]), -2.4, 2.4, LOW + 0.2, LOW + 2.7, 0.08, DARK);
  }
}

const RC = [75.5, -1.9],
  RO = 84,
  RI = 76.2;
/** The peristyle: fourteen arches on a curve and the triumphal arch with the torch in the middle. */
function peristyle(out, detail) {
  // Floor from the seats out through the arches.
  const n = pick(detail, 4, 6, 10, 18),
    at = sector(END, 600, n);
  const inner = range(n + 1).map((i) => at(i, 34.6)).map(([x, , z]) => [x, z]);
  const ring = [...inner.map(([x, z]) => [x, z + AXIS]), ...inner.slice(0, -1).reverse().map(([x, z]) => [x, AXIS - z])];
  const arc = range(9).map((i) => {
    const a = ((37 - (74 * i) / 8) * Math.PI) / 180;
    return [RC[0] + 91.5 * Math.cos(a), RC[1] + 91.5 * Math.sin(a)];
  });
  extrude(out, 'stone', [...ring, ...arc], LOW - 0.4, 0, PAVE, { topColor: PAVE });
  const P = (r, deg) => [RC[0] + r * Math.cos((deg * Math.PI) / 180), RC[1] + r * Math.sin((deg * Math.PI) / 180)];
  const [A0, A1] = [5.6, 31.4],
    H = 12.9,
    k = 7,
    step = (A1 - A0) / k;
  for (const s of [-1, 1]) {
    if (detail < 1) {
      extrude(out, 'stone', [P(RO, s * A0), P(RO, s * 18), P(RO, s * A1), P(RI, s * A1), P(RI, s * 18), P(RI, s * A0)], -0.5, H, PLASTER);
      continue;
    }
    for (const i of range(k)) {
      const [a, b] = [s * (A0 + step * i), s * (A0 + step * (i + 1))];
      const quad = (r, turn) => {
        const [p, q] = turn > 0 ? [P(r, Math.max(a, b)), P(r, Math.min(a, b))] : [P(r, Math.min(a, b)), P(r, Math.max(a, b))];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        return [facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]), l / 2];
      };
      const [F, u] = quad(RO, 1),
        [G, v] = quad(RI, -1);
      const steps = pick(detail, 0, 2, 4, 8),
        hole = arch(0, 1.95, 0, 6.2, 1.95, steps);
      if (detail < 2) {
        flat(out, 'stone', F, -u, u, -0.5, H, 0, PLASTER);
        flat(out, 'stone', G, -v, v, -0.5, H, 0, PLASTER);
        pane(out, 'glass', F, hole, 0.12, SHADE);
        pane(out, 'glass', G, hole, 0.12, SHADE);
        continue;
      }
      pierced(out, 'stone', F, -u, u, 0, H, hole, 0, PLASTER);
      pierced(out, 'stone', G, -v, v, 0, H, hole, 0, PLASTER);
      // The vault between the two walls.
      const across = hole.map(([w, y]) => [-w, y]);
      reveal(out, 'stone', F, hole, hole, 0, -0.9, PLASTER2);
      for (let j = 0; j + 1 < hole.length; j++) {
        const [p, q] = [hole[j], hole[j + 1]],
          [e, f] = [across[j], across[j + 1]];
        const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        const n0 = F.P(0, 4, 0),
          n1 = F.P(mid[0], mid[1], 0);
        face(out, 'stone', [F.P(...p, 0), F.P(...q, 0), G.P(...f, 0)], n0.map((w, c) => w - n1[c]), PLASTER2);
        face(out, 'stone', [F.P(...p, 0), G.P(...f, 0), G.P(...e, 0)], n0.map((w, c) => w - n1[c]), PLASTER2);
      }
      if (detail > 2) {
        // Rims of the arches, bronze plaques on the piers, a string course.
        reveal(out, 'stone', F, arch(0, 2.2, 0, 6.2, 2.2, steps), hole, 0.07, 0.07, PLASTER2);
        reveal(out, 'stone', G, arch(0, 2.2, 0, 6.2, 2.2, steps), hole, 0.07, 0.07, PLASTER2);
        flat(out, 'metal', F, u - 0.45, u + 0.0, 1.5, 3, 0.12, BRONZE);
        flat(out, 'metal', F, -u, -u + 0.45, 1.5, 3, 0.12, BRONZE);
        stud(out, 'stone', F, -u, u, 11.7, 12, 0, 0.18, PLASTER2, { bottom: true });
        stud(out, 'stone', G, -v, v, 9.6, 9.9, 0, 0.18, PLASTER2, { bottom: true });
      }
    }
    const seg = pick(detail, 0, 7, 7, 7);
    const line = (r, y) => range(seg + 1).map((i) => [P(r, s * (A0 + ((A1 - A0) * i) / seg))[0], y, P(r, s * (A0 + ((A1 - A0) * i) / seg))[1]]);
    if (detail < 2) skin(out, 'stone', line(RI, H), line(RO, H), UP, ROOF);
    else {
      skin(out, 'stone', line(RI + 0.7, 10.5), line(RO - 0.7, 10.5), UP, ROOF);
      for (const [r, q] of [[RI, RI + 0.7], [RO - 0.7, RO]]) skin(out, 'stone', line(r, H), line(q, H), UP, PLASTER);
      const radial = (sign) => (i) => {
        const a = ((A0 + ((A1 - A0) * (i + 0.5)) / seg) * s * Math.PI) / 180;
        return [sign * Math.cos(a), 0, sign * Math.sin(a)];
      };
      skin(out, 'stone', line(RI + 0.7, 10.5), line(RI + 0.7, H), radial(1), PLASTER2);
      skin(out, 'stone', line(RO - 0.7, 10.5), line(RO - 0.7, H), radial(-1), PLASTER2);
      // Flag poles on the outer wall.
      if (detail > 2) for (const i of range(5)) {
        const [x, z] = P(RO + 0.25, s * (A0 + step * (i + 1)));
        lathe(out, 'metal', [x, z], [[7.6, 0.11, 0.11], [19, 0.07, 0.07]], 4, SHADE);
      }
    }
  }
  gate(out, detail);
  // Corner pavilions with a clock to the field.
  for (const [Q, s] of [[[[133.5, -51.3], [139.4, -56], [144.2, -49.6], [138.1, -44.8]], -1], [[[134, 48.4], [139.7, 52.6], [144.3, 46.6], [138.4, 42.3]], 1]]) {
    extrude(out, 'stone', Q, -0.5, 14.2, PLASTER, { topColor: ROOF });
    if (detail < 2) continue;
    const [p, q] = s < 0 ? [Q[0], Q[3]] : [Q[3], Q[0]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let F = facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
    if (out3(F, 1)[0] > 0) F = facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [-(q[0] - p[0]) / l, -(q[1] - p[1]) / l]);
    hoop(out, 'metal', F, 0, 10.4, 1.25, 1.25, 0.16, 0.1, detail > 2 ? 16 : 8, BRONZE);
    if (detail > 2) {
      for (const i of range(12)) {
        const a = (i * Math.PI) / 6;
        flat(out, 'metal', F, 1.05 * Math.sin(a) - 0.08, 1.05 * Math.sin(a) + 0.08, 10.4 + 1.05 * Math.cos(a) - 0.08, 10.4 + 1.05 * Math.cos(a) + 0.08, 0.08, BRONZE);
      }
      flat(out, 'metal', F, -0.05, 0.05, 10.4, 11.3, 0.09, BRONZE);
      flat(out, 'metal', F, 0, 0.65, 10.35, 10.45, 0.09, BRONZE);
    }
    const S = facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], F.along);
    flat(out, 'glass', S, -1, 1, 0.1, 2.6, 0.1, DARK);
  }
  // Low buildings outside, right and left of the plaza.
  for (const [ring2, F, u0, u1, h] of [
    [[[144, -50], [157.9, -60.2], [151.2, -70.4], [146, -67], [141, -57.5]], null, 0, 0, 7.3],
    [[[142.5, 48], [149.5, 49.3], [161.6, 58.4], [153.2, 66], [142.5, 57]], null, 0, 0, 7.2],
  ]) {
    extrude(out, 'stone', ring2, -0.5, h, PLASTER, { topColor: ROOF });
    if (detail < 2) continue;
    const pair = ring2[1][1] < 0 ? [ring2[1], ring2[0]] : [ring2[2], ring2[1]];
    const [p, q] = pair,
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let W = facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]);
    if (out3(W, 1)[0] < 0) W = facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [-(q[0] - p[0]) / l, -(q[1] - p[1]) / l]);
    for (const i of range(5)) flat(out, 'glass', W, -l / 2 + 1.4 + (i * (l - 2)) / 5, -l / 2 + 1.4 + (i * (l - 2)) / 5 + (l - 2) / 5 - 0.6, 1.2, 4, 0.08, DARK);
  }
}

function gate(out, detail) {
  const [x0, x1, z0, z1] = [150, 160.4, -9.6, 5.8],
    T = 21.4;
  const F = facade([x1, RC[1]], [0, -1]),
    G = facade([x0, RC[1]], [0, 1]);
  const steps = pick(detail, 0, 2, 5, 10),
    hole = arch(0, 3.4, 0, 11, 3.4, Math.max(1, steps));
  if (detail < 2) {
    block(out, 'stone', x0, z0, x1, z1, -0.5, T + 0.6, PLASTER);
    if (detail) {
      pane(out, 'glass', F, hole, 0.12, SHADE);
      pane(out, 'glass', G, hole, 0.12, SHADE);
    }
  } else {
    for (const W of [F, G]) pierced(out, 'stone', W, -7.7, 7.7, 0, T, hole, 0, PLASTER);
    reveal(out, 'stone', F, hole, hole, 0, x0 - x1, PLASTER2);
    for (const [W] of [[facade([x0, z1], [1, 0])], [facade([x1, z0], [-1, 0])]]) flat(out, 'stone', W, 0, x1 - x0, 0, T, 0, PLASTER);
    face(out, 'stone', [[x0, T, z0], [x1, T, z0], [x1, T, z1], [x0, T, z1]], UP, ROOF);
    // Stepped crown on both faces.
    for (const W of [F, G]) {
      stud(out, 'stone', W, -7.7, 7.7, T, T + 0.55, -0.9, 0.0, PLASTER);
      stud(out, 'stone', W, -5.2, 5.2, T + 0.5, T + 1.5, -0.9, 0.0, PLASTER);
      if (detail > 2) {
        reveal(out, 'stone', W, arch(0, 3.9, 0, 11, 3.9, steps), hole, 0.12, 0.12, PLASTER2);
        reveal(out, 'stone', W, arch(0, 3.9, 0, 11, 3.9, steps), arch(0, 3.9, 0, 11, 3.9, steps), 0, 0.12, PLASTER2);
        for (const s of [-1, 1]) flat(out, 'metal', W, s * 5.5 - 0.75, s * 5.5 + 0.75, 2.2, 4.4, 0.1, BRONZE);
      }
      // Curved shoulders down to the arcade.
      const e = detail > 2 ? 7 : 3;
      for (const s of [-1, 1]) {
        const c = range(e + 1).map((i) => {
          const a = (i / e) * (Math.PI / 2);
          return [s * (7.6 + 5.2 * (1 - Math.cos(a))), 12.8 + 4.9 * (1 - Math.sin(a))];
        });
        for (let i = 0; i < e; i++) {
          const [p, q] = [c[i], c[i + 1]];
          const d0 = -0.35 - (Math.abs(p[0]) - 7.6) * 0.11,
            d1 = -0.35 - (Math.abs(q[0]) - 7.6) * 0.11;
          face(out, 'stone', [W.P(p[0], 12.6, d0), W.P(q[0], 12.6, d1), W.P(q[0], q[1], d1), W.P(p[0], p[1], d0)], out3(W, 1), PLASTER);
          face(out, 'stone', [W.P(p[0], 12.6, d0 - 0.7), W.P(q[0], 12.6, d1 - 0.7), W.P(q[0], q[1], d1 - 0.7), W.P(p[0], p[1], d0 - 0.7)], out3(W, -1), PLASTER2);
          face(out, 'stone', [W.P(...p, d0), W.P(...q, d1), W.P(...q, d1 - 0.7), W.P(...p, d0 - 0.7)], [W.along[0] * s, 1, W.along[1] * s], PLASTER);
        }
      }
    }
    for (const z of [-8, 4.2]) {
      block(out, 'stone', x1 - 0.1, z - 1, x1 + 3, z + 1, 0, 2.4, PLASTER);
      block(out, 'stone', x0 - 2.6, z - 1, x0 + 0.1, z + 1, 0, 2.4, PLASTER);
    }
  }
  // The torch: a stepped foot, a fluted shaft and a bronze bowl.
  const c = [155.2, RC[1]],
    n = pick(detail, 4, 6, 8, 16);
  block(out, 'stone', 152.2, -4.6, 158.2, 0.8, T - 0.2, 24.6, PLASTER);
  if (detail) block(out, 'stone', 153.1, -3.9, 157.3, 0.1, 24.5, 25.7, PLASTER);
  lathe(out, 'stone', c, [[24.5, 1.75, 1.75], [32.4, 1.15, 1.15]], n, PLASTER, { capTop: false });
  lathe(out, 'metal', c, detail > 1 ? [[32.4, 1.32, 1.32], [32.9, 1.32, 1.32], [33.1, 1.05, 1.05], [34.2, 1.15, 1.15], [35.1, 1.6, 1.6]] : [[32.4, 1.2, 1.2], [35.1, 1.55, 1.55]], n, BRONZE, { capTop: detail < 2 });
  if (detail > 1) {
    lathe(out, 'metal', c, [[34.6, 1.35, 1.35], [34.62, 0.01, 0.01]], n, DARK, { capTop: false });
    if (detail > 2) for (const i of range(8)) {
      const a = (i * Math.PI) / 4 + Math.PI / 16;
      strut(out, 'stone', [c[0] + 1.62 * Math.cos(a), 26, c[1] + 1.62 * Math.sin(a)], [c[0] + 1.17 * Math.cos(a), 32.3, c[1] + 1.17 * Math.sin(a)], 0.24, PLASTER2);
    }
  }
}

/** The tower of 2019 on the south side: two dark suite levels, a deck of loges, then press floors under a flat canopy. */
function tower(out, detail) {
  const m = pick(detail, 4, 6, 10, 20);
  const A = curve([[-50, 69.8], [-25, 72.7], [0, 74.5], [20, 75], [38, 74.3]], m),
    B = curve([[-75.5, 76.4], [-62, 79.2], [-32, 83.7], [-10, 86.8], [10, 87.6], [33, 86.3], [50, 84.8], [66.4, 84.1]], m),
    D = curve([[-79.4, 88.6], [-58, 94.4], [-22, 98.9], [13, 100.1], [40, 98.9], [67, 96.8]], m),
    R = curve([[-80.5, 95.4], [-60, 101.8], [-34, 106.4], [3, 107.4], [30, 107.2], [67.4, 104.4]], m);
  const poly = (a, b) => [...a, ...b.slice().reverse()];
  const shift = (l, d) => l.map(([x, z]) => [x, z + d]);
  if (detail < 1) {
    extrude(out, 'metal', poly([[-62, 77.6], ...A, [56, 85]], [B[0], B.at(-1)]), -1, 9, PANEL2);
    extrude(out, 'metal', poly(B, D), 0, 31.4, PANEL);
    extrude(out, 'metal', poly(shift(D, -0.5), R), 0, 23.4, PANEL);
    return;
  }
  // Two dark levels under the loges.
  const front = [[-67.5, 77.4], ...A, [59, 84.6]];
  const back = [[-70, 82], [-40, 88], [10, 91], [62, 88]];
  extrude(out, 'glass', poly(offsetZ(front, 2.6), back), -2.5, 6.8, DARK, { top: false });
  for (const [y, Y, d] of [[0.5, 1.7, 0], [3.6, 4.7, 0]]) extrude(out, 'metal', poly(offsetZ(front, d), back), y, Y, BLACK, { bottom: detail > 1 });
  extrude(out, 'metal', poly(offsetZ(front, -0.4), back), 6.5, 8.2, PANEL, { bottom: true, topColor: PANEL2 });
  // Loges: a parapet, tables on the first step, rows of red seats up to the suites.
  const mid = (t, y) => range(m + 1).map((i) => {
    const s = [-61 + ((B[i][0] + 75.5) / 141.9) * 111, 0];
    void s;
    const a = A[i],
      bx = -58 + (107 * i) / m;
    const b = [bx, lineAt(B, bx)];
    return [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
  });
  const r = pick(detail, 0, 2, 5, 10);
  rake(out, 'metal', (i, s) => mid(0.24 + s * 0.8, 9 + 7.6 * s)[i], m, 1, r, SEAT, { alt: SEAT2, riser: RISER, aisles: detail > 1 ? range(m).filter((i) => i % 2 === 1) : [], aisle: PANEL, aisleSlot: 'metal', wide: 0.6 });
  skin(out, 'metal', mid(0.24, 8.2), mid(0.24, 10), [0, 0, -1], PANEL);
  if (detail > 1) {
    skin(out, 'metal', mid(0.01, 8.2), mid(0.01, 9.2), [0, 0, -1], PANEL);
    skin(out, 'metal', mid(0.04, 8.2), mid(0.04, 9.2), [0, 0, 1], PANEL2);
    skin(out, 'metal', mid(0.01, 9.2), mid(0.04, 9.2), UP, PANEL);
  }
  // Cheeks of the loges.
  for (const [i, k] of [[0, -1], [m, 1]]) {
    const [p, q] = [mid(0.24, 0)[i], mid(1.04, 0)[i]];
    face(out, 'metal', [[p[0], 8, p[2]], [q[0], 8, q[2]], [q[0], 17.4, q[2]], [p[0], 10.2, p[2]]], [k, 0, 0], PANEL);
  }
  // The press floors: open suites, two grey bands with glass between, the roof terrace and its canopy.
  extrude(out, 'metal', poly(B, D), 6, 16.6, PANEL, { topColor: PANEL2 });
  extrude(out, 'glass', poly(shift(B, 2.6), D), 16.4, 20.2, PANE, { top: false });
  extrude(out, 'metal', poly(shift(B, -0.9), D), 19.9, 21.3, PANEL2, { bottom: true });
  extrude(out, 'glass', poly(shift(B, -0.3), D), 21.1, 23.8, PANE, { top: false });
  extrude(out, 'metal', poly(shift(B, -0.9), D), 23.6, 25.6, PANEL2, { bottom: true, topColor: PANEL2 });
  extrude(out, 'glass', poly(shift(B, 4.4), D), 25.4, 30.6, rgb('7f868b'), { top: false });
  extrude(out, 'metal', poly(shift(B, 0.4), D), 30.4, 31.4, PANEL, { bottom: true, topColor: rgb('c9cccd') });
  extrude(out, 'metal', poly(shift(D, -0.5), R), 6, 23.4, PANEL, { topColor: rgb('c9c6bd') });
  // White blocks at both ends, plant rooms on the roof, lifts at the back.
  extrude(out, 'metal', [[-80.4, 95], [-76.1, 76], [-70.6, 77.2], [-74.4, 96.8]], 6, 25.9, PANEL);
  extrude(out, 'metal', [[60.4, 83.6], [67.1, 83.2], [67.9, 104.6], [61.2, 105]], 6, 26, PANEL);
  if (detail < 2) return;
  extrude(out, 'metal', [[-73.8, 82.8], [-47.5, 87.8], [-22, 91], [-22, 98.2], [-48, 95.4], [-74, 89.6]], 31.2, 33, PANEL);
  extrude(out, 'metal', [[14, 93.2], [40, 92], [61.4, 90.2], [61.4, 96.4], [40, 98.4], [14, 99.8]], 31.2, 33, PANEL);
  block(out, 'metal', 0.2, 111.4, 4.4, 116.6, -0.5, 29.4, PANEL);
  block(out, 'metal', 4.3, 111.4, 8.3, 117, -0.5, 33.6, PLASTER);
  block(out, 'metal', 3.6, 99, 8, 111.6, 22.5, 26.6, PANEL, { bottom: true });
  flat(out, 'glass', facade([6.3, 117], [1, 0]), -0.9, 0.9, 27, 31.4, 0.1, SHADE);
  // Lamp racks on the canopy's edge.
  const c = detail > 2 ? 9 : 4;
  for (const [a, b] of [[-61, -33], [20, 49]]) for (const i of range(c)) {
    const [u, v] = [a + ((b - a) * i) / c, a + ((b - a) * (i + 1)) / c - 0.3];
    const [p, q] = [lineAt(B, u), lineAt(B, v)];
    const f = (x, z, y, k) => [x, y, z + k];
    face(out, 'metal', [f(u, p, 31.3, 0.2), f(v, q, 31.3, 0.2), f(v, q, 33.4, 0.2), f(u, p, 33.4, 0.2)], [0, 0, -1], BLACK);
    face(out, 'metal', [f(u, p, 31.3, 0.8), f(v, q, 31.3, 0.8), f(v, q, 33.4, 0.8), f(u, p, 33.4, 0.8)], [0, 0, 1], BLACK);
    face(out, 'metal', [f(u, p, 33.4, 0.2), f(v, q, 33.4, 0.2), f(v, q, 33.4, 0.8), f(u, p, 33.4, 0.8)], UP, BLACK);
    if (detail > 2) for (const y of [31.8, 32.6]) face(out, 'glass', [f(u + 0.2, p, y, 0.12), f(v - 0.2, q, y, 0.12), f(v - 0.2, q, y + 0.5, 0.12), f(u + 0.2, p, y + 0.5, 0.12)], [0, 0, -1], LINE);
  }
  if (detail < 3) return;
  // Posts between the suites and mullions of the press glass.
  for (const i of range(28)) {
    const x = -70 + (131 * (i + 0.5)) / 28,
      z = lineAt(B, x);
    block(out, 'metal', x - 0.16, z + 1.6, x + 0.16, z + 2.7, 16.5, 20, PANEL, { top: false });
    block(out, 'metal', x - 0.1, z - 0.55, x + 0.1, z - 0.25, 21.2, 23.7, PANEL2, { top: false });
    if (i % 2) block(out, 'metal', x - 0.14, z + 1.2, x + 0.14, z + 1.5, 25.5, 30.5, PANEL2, { top: false });
  }
  for (const i of range(9)) {
    const [p, q] = [mid(0.05, 0)[2 * i + 2], mid(0.6, 0)[2 * i + 2]];
    if (i % 2) strut(out, 'metal', [p[0], 9.4, p[2]], [q[0], 13, q[2]], 0.4, PANEL);
  }
}
const offsetZ = (l, d) => l.map(([x, z]) => [x, z + d]);
/** z of an open plan line at x. */
const lineAt = (l, x) => {
  const k = Math.max(1, Math.min(l.length - 1, l.findIndex(([q]) => q >= x) === -1 ? l.length - 1 : l.findIndex(([q]) => q >= x)));
  const [a, b] = [l[k - 1], l[k]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};

/** The big board behind the west end and the two lighting masts in the north. */
function boards(out, detail) {
  block(out, 'metal', -157.4, -27.8, -153.4, 25.6, 24.6, 37.2, BLACK, { bottom: true });
  if (detail) {
    flat(out, 'glass', facade([-153.4, -1.1], [0, -1]), -26, 26, 25.4, 36.4, 0.15, PANE);
    for (const z of range(pick(detail, 0, 3, 5, 7)).map((i, _, l) => -25.6 + (49 * i) / (l.length - 1))) {
      block(out, 'metal', -157.2, z - 0.55, -156, z + 0.55, -0.6, 24.8, PANEL2, { top: false });
      if (detail > 1) strut(out, 'metal', [-156.6, 13, z], [-153.8, 24.8, z], 0.6, PANEL2);
    }
  }
  if (detail < 1) return;
  for (const [x, z] of [[29, -120], [-35, -116.5]]) {
    lathe(out, 'metal', [x, z], [[-0.6, 0.6, 0.6], [46, 0.32, 0.32]], detail > 2 ? 8 : 4, PANEL2);
    block(out, 'metal', x - 2.6, z + 0.3, x + 2.6, z + 1, 39.4, 46.6, BLACK, { bottom: true });
    if (detail > 1) for (const i of range(detail > 2 ? 6 : 3)) flat(out, 'glass', facade([x, z + 1], [1, 0]), -2.3, 2.3, 39.8 + (i * 6.6) / (detail > 2 ? 6 : 3), 40.4 + (i * 6.6) / (detail > 2 ? 6 : 3), 0.1, LINE);
  }
}

function build(out, detail) {
  const north = placed(out, { z: AXIS }),
    south = placed(out, { z: AXIS, turn: 180, flip: true });
  for (const [t, s] of [[north, false], [south, true]]) {
    stands(t, detail, s);
    ends(t, detail);
    eastEnd(t, detail);
  }
  field(out, detail);
  peristyle(out, detail);
  tower(out, detail);
  boards(out, detail);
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
