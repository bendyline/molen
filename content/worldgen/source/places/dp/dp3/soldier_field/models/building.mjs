/**
 * Soldier Field in Chicago as it has stood since 2003: a steep steel and glass bowl (Wood + Zapata, Lohan Caprile Goettsch) set inside
 * the limestone stadium of 1924 (Holabird and Roche). Outside, the old curved wall with its promenade and the two Doric colonnades
 * between red-roofed temples; inside, the great western deck leaning out over its colonnade, the open north and south stands, the
 * glazed tower of suites along the east side with its white roof, and the sunken field.
 *
 * Frame (footprint.json): the field runs along Z, +X looks to the lake. Y = 0 is the ground round the stadium; the field lies 2.5 m
 * lower. Plans come from the map, every height from the 2017 airborne laser survey, the fronts from photographs.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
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
/** A string course: a molding with its underside up close, a strip of its color from the street. */
const course = (out, F, a, b, y, Y, d, detail, color, slot = 'trim') =>
  detail > 2 ? stud(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true }) : detail > 1 ? flat(out, slot, F, a, b, y, Y, 0.14, color) : null;
/** A prism standing on a wall, symmetric about `u`: `steps` is a list of [half width, y] from its foot to its top. */
function gablet2(out, slot, F, u, steps, d0, d1, color, { edge = color, back = true } = {}) {
  const P = F.P;
  for (let i = 0; i + 1 < steps.length; i++) {
    const [w, y] = steps[i],
      [W, Y] = steps[i + 1];
    if (Y - y > 1e-4) {
      face(out, slot, W < 1e-4 ? [P(u - w, y, d1), P(u + w, y, d1), P(u, Y, d1)] : w < 1e-4 ? [P(u, y, d1), P(u + W, Y, d1), P(u - W, Y, d1)] : [P(u - w, y, d1), P(u + w, y, d1), P(u + W, Y, d1), P(u - W, Y, d1)], out3(F), color);
      if (back) face(out, slot, W < 1e-4 ? [P(u - w, y, d0), P(u + w, y, d0), P(u, Y, d0)] : w < 1e-4 ? [P(u, y, d0), P(u + W, Y, d0), P(u - W, Y, d0)] : [P(u - w, y, d0), P(u + w, y, d0), P(u + W, Y, d0), P(u - W, Y, d0)], out3(F, -1), color);
    }
    if (Math.hypot(W - w, Y - y) < 1e-4) continue;
    quad4(out, slot, P(u + w, y, d1), P(u + w, y, d0), P(u + W, Y, d0), P(u + W, Y, d1), edge);
    quad4(out, slot, P(u - w, y, d0), P(u - w, y, d1), P(u - W, Y, d1), P(u - W, Y, d0), edge);
  }
  const [w, y] = steps.at(-1);
  if (w > 1e-4) quad4(out, slot, P(u - w, y, d1), P(u + w, y, d1), P(u + w, y, d0), P(u - w, y, d0), edge);
}
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });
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
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const LIME = rgb('c6bfb0'),
  LIME2 = rgb('d2ccbe'),
  SHADE = rgb('99917f'),
  DECK = rgb('a7afb5'),
  FLOOR = rgb('8b8f91'),
  PIT = rgb('5d6163');
const SEAT = rgb('39434f'),
  SEAT2 = rgb('2e3742'),
  AISLE = rgb('a5a59f'),
  EDGE = rgb('b9bab6'),
  UNDER = rgb('7b8083'),
  DEEP = rgb('30363a'),
  NAVY = rgb('24305a');
const WHITE = rgb('dfe2e2'),
  TILE = rgb('99503f'),
  LAMP = rgb('eef0ea');
const PANE = rgb('a1b6b9'),
  PANE2 = rgb('52686e'),
  DARK = rgb('283238');
const GRASS = rgb('4d7a35'),
  GRASS2 = rgb('5a8a3e'),
  LAWN = rgb('66793f'),
  LINE = rgb('eceae4'),
  POST = rgb('d8b63a');

const FIELD = -2.5;
const TOP = 13.7; // the promenade on the old wall, and the park deck north of the bowl

// ------------------------------------------------------------------------------------- the western deck

const WEST = [[-34, -124.8], [-46.6, -121.2], [-58.6, -116.1], [-69, -108.2], [-80.8, -93.5], [-88.8, -79.4], [-93.8, -65.9], [-97.1, -51.9], [-99.3, -39.6], [-100.9, -27.2], [-102.1, -15], [-102.4, -2.1], [-102.4, 9.7], [-101.8, 22.7], [-100, 42.9], [-96.4, 57.9], [-91.2, 71.8], [-83.5, 85.1], [-73.3, 97.7], [-62.4, 106.1], [-48.6, 113.2], [-36, 117.4]];
const CUT = [[1, 0, -48.4]];

/** Stations of the deck: outer edge, direction inward, height of its top. */
function westLine(n) {
  const line = curve(WEST, n),
    dir = normals(line, 1);
  return line.map((p, i) => ({ p, d: dir[i], top: 43.8 - 5.6 * Math.max(0, (Math.abs(p[1] + 2) - 35) / 85) ** 2 }));
}

function westDeck(out, detail) {
  const n = pick(detail, 7, 14, 26, 44),
    S = westLine(n);
  const deep = 46.6,
    k = 0.7;
  // Seats count from the front, so s = 0 is the front edge.
  const seat = (i, s) => {
    const { p, d, top } = S[i],
      q = deep - s;
    const y = top - k * q + (s > 11.5 ? 0 : -1.6);
    return [p[0] + d[0] * q, y, p[1] + d[1] * q];
  };
  const at = (i, q, drop) => {
    const { p, d, top } = S[i];
    return [p[0] + d[0] * q, top - k * q - drop, p[1] + d[1] * q];
  };
  const line = (q, drop) => range(n + 1).map((i) => at(i, q, drop));
  const inward = (i) => [S[i].d[0], 0, S[i].d[1]],
    outside = (i) => [-S[i].d[0], 0, -S[i].d[1]];
  const o = { planes: CUT };
  const aisles = detail > 1 ? range(n + 1).filter((i) => i % (detail > 2 ? 2 : 3) === 1) : [];
  if (!detail) rake(out, 'metal', seat, n, 12.4, 0, SEAT, o);
  else rake(out, 'metal', seat, n, 10.6, pick(detail, 0, 0, 3, 7), SEAT, { ...o, alt: SEAT2, riser: SEAT2, aisles, aisle: AISLE, aisleSlot: 'stone', wide: detail > 2 ? 0.55 : 0.8 });
  rake(out, 'metal', (i, s) => seat(i, s + 12.4), n, deep - 12.4 - 1.4, pick(detail, 0, 0, 6, 16), SEAT, { ...o, alt: SEAT2, riser: SEAT2, aisles, aisle: AISLE, aisleSlot: 'stone', wide: detail > 2 ? 0.55 : 0.8 });
  // The cross aisle between the two tiers.
  if (detail) skin(out, 'stone', range(n + 1).map((i) => seat(i, 10.6)), range(n + 1).map((i) => [seat(i, 12.4)[0], seat(i, 10.6)[1], seat(i, 12.4)[2]]), UP, AISLE, o);
  if (detail) skin(out, 'stone', range(n + 1).map((i) => [seat(i, 12.4)[0], seat(i, 10.6)[1], seat(i, 12.4)[2]]), range(n + 1).map((i) => seat(i, 12.4)), inward, EDGE, o);
  // Front fascia, rim, underside parallel to the seats, and the wall the deck leans out from.
  skin(out, 'metal', line(deep, 1.6), line(deep, 4.4), inward, detail > 1 ? NAVY : EDGE, o);
  const rim = line(0, -1).map(([x, y, z]) => [x, y, z]);
  if (detail) skin(out, 'metal', line(1.4, 0.98), line(1.4, -2), inward, EDGE, o);
  skin(out, 'metal', line(1.4, detail ? -2 : 0.98), rim, UP, WHITE, o);
  skin(out, 'metal', rim, line(0, 3.2), outside, WHITE, o);
  skin(out, 'metal', line(0, 3.2), line(16, 3.2), DOWN, UNDER, o);
  skin(out, 'metal', line(16, 3.2), line(deep, 4.4), DOWN, DEEP, o);
  const foot = range(n + 1).map((i) => {
    const q = at(i, 17.5, 0);
    return [q[0], TOP - 0.3, q[2]];
  });
  skin(out, 'glass', line(15, 3.1), foot, outside, detail > 1 ? (i) => (i % 2 ? PANE2 : DARK) : PANE2, o);
  // Cut faces at both ends.
  const steps = pick(detail, 2, 3, 6, 10);
  for (const i of range(n)) for (const j of range(steps)) {
    const q = (j * deep) / steps,
      Q = ((j + 1) * deep) / steps;
    const ends = [];
    const box = [at(i, q, 0), at(i + 1, q, 0), at(i + 1, Q, 0), at(i, Q, 0)];
    box.forEach((a, m) => {
      const b = box[(m + 1) % 4],
        u = a[0] + 48.4,
        v = b[0] + 48.4;
      if (u > 0 !== v > 0) ends.push([-48.4, a[1] + ((b[1] - a[1]) * u) / (u - v), a[2] + ((b[2] - a[2]) * u) / (u - v)]);
    });
    if (ends.length !== 2) continue;
    const [a, b] = ends;
    face(out, 'stone', [a, b, [b[0], b[1] - 4.2, b[2]], [a[0], a[1] - 4.2, a[2]]], [1, 0, 0], EDGE);
    if (detail > 1) face(out, 'stone', [a, b, [b[0] - 1.1, b[1], b[2]], [a[0] - 1.1, a[1], a[2]]].map(([x, y, z]) => [x, y + 0.9, z]), UP, EDGE);
    if (detail > 1) face(out, 'stone', [[a[0], a[1], a[2]], [b[0], b[1], b[2]], [b[0], b[1] + 0.9, b[2]], [a[0], a[1] + 0.9, a[2]]], [1, 0, 0], EDGE);
  }
  if (detail < 2) return;
  // Raking struts under the overhang, and the light frame leaning in over the back rows.
  for (const i of range(n + 1)) {
    if (S[i].p[0] > -56 || (detail < 3 && i % 2)) continue;
    const a = at(i, 15.4, 0),
      b = at(i, 4.5, 3.3);
    strut(out, 'metal', [a[0], TOP, a[2]], b, detail > 2 ? 0.8 : 1, EDGE);
  }
  const a = line(0.6, -1.4),
    b = line(5.4, -8);
  for (const i of range(n)) {
    if (S[i].p[0] > -57 || S[i + 1].p[0] > -57) continue;
    strut(out, 'metal', b[i], b[i + 1], 0.45, WHITE);
    strut(out, 'metal', a[i], b[i], 0.35, WHITE);
    if (detail > 2) {
      strut(out, 'metal', a[i], b[i + 1], 0.22, WHITE);
      const c = at(i, 6, -7.2),
        e = at(i + 1, 6, -7.2);
      skin(out, 'metal', [b[i], b[i + 1]], [c, e], inward(i), LAMP);
      skin(out, 'metal', [[b[i][0], b[i][1] + 0.05, b[i][2]], [b[i + 1][0], b[i + 1][1] + 0.05, b[i + 1][2]]], [c, e].map(([x, y, z]) => [x, y + 0.05, z]), outside(i), UNDER);
    }
  }
}

// ------------------------------------------------------------------------------------- the glass building on the east

const EAST = [[8.4, -128.4], [33.4, -120.8], [45, -114.4], [55.3, -106.5], [62.7, -97.7], [68.9, -85.4], [74.7, -64.6], [78.6, -44], [81, -24], [82.2, -4], [82.4, 7.8], [80.3, 29.2], [75.8, 54.1], [69.7, 75.7], [64.1, 91.1], [53.9, 105.5], [39.1, 115.5], [23.6, 120], [6.2, 120.4], [-15.7, 117.7], [-36.4, 111], [-45.6, 107]];
const NORTH_CUT = [-0.976, -0.217, -0.976 * 46.2 - 0.217 * -71],
  SOUTH_CUT = [-0.972, 0.235, -0.972 * 46.3 + 0.235 * 63.7];

function eastLine(n) {
  const line = curve(EAST, n),
    dir = normals(line, -1);
  let run = 0;
  const L = line.map((p, i) => (run += i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0));
  return line.map((p, i) => {
    const a = L[i],
      b = run - L[i];
    const wide = Math.min(16.8, 7.4 + a * 0.2, 7 + b * 0.22);
    const lift = Math.max(0, 1 - a / 62) ** 2 * 13 + Math.max(0, 1 - b / 66) ** 2 * 11;
    const top = 41.2 - 2.4 * Math.max(0, (90 - a) / 90) - 7.2 * Math.max(0, (150 - b) / 150) ** 1;
    return { p, d: dir[i], wide, base: 13.2 + lift, top, club: a > 24 && b > 82 };
  });
}

function eastTower(out, detail) {
  const n = pick(detail, 9, 18, 30, 52),
    S = eastLine(n);
  const at = (i, q, y) => {
    const { p, d } = S[i];
    return [p[0] + d[0] * q, y, p[1] + d[1] * q];
  };
  const line = (q, y) => S.map((s, i) => at(i, typeof q === 'function' ? q(s) : q, y(s)));
  const outside = (i) => [-S[i].d[0], 0.15, -S[i].d[1]],
    inward = (i) => [S[i].d[0], 0, S[i].d[1]];
  // The curved glass front: floors of pale glass with darker strips between.
  const shape = (f) => 0.6 + 7.4 * Math.max(0, (0.62 - f) / 0.62) ** 1.9 + 2.2 * Math.max(0, (f - 0.72) / 0.28) ** 2;
  const y = (s, f) => s.base + (s.top - s.base) * f;
  const floors = pick(detail, 2, 4, 6, 6);
  let last = line(shape(0), (s) => y(s, 0));
  for (const k of range(floors)) for (const [f, dark] of detail > 1 ? [[0.62, 0], [1, 1]] : [[1, k % 2]]) {
    const g = (k + f) / floors,
      next = line(shape(g), (s) => y(s, g));
    skin(out, 'glass', last, next, outside, dark ? PANE2 : detail > 2 ? (i) => (i % 2 ? PANE : rgb('abc0c2')) : PANE);
    last = next;
  }
  // White roof, underside, and the suites' glass toward the field.
  const lip = detail > 1 ? 0.7 : 0;
  if (lip) {
    skin(out, 'metal', last, line(shape(1), (s) => s.top + lip), outside, WHITE);
    last = line(shape(1), (s) => s.top + lip);
    skin(out, 'metal', last, line(shape(1) + 0.7, (s) => s.top + lip), UP, WHITE);
    skin(out, 'metal', line(shape(1) + 0.7, (s) => s.top + lip), line(shape(1) + 0.7, (s) => s.top), inward, WHITE);
    last = line(shape(1) + 0.7, (s) => s.top);
  }
  const wide = (s) => s.wide;
  skin(out, 'metal', last, line(wide, (s) => s.top), UP, WHITE);
  const foot = (s) => (s.club ? 14 : s.base);
  const levels = pick(detail, 1, 1, 4, 4);
  for (const k of range(levels)) {
    const f = (s, t) => s.top + (foot(s) - s.top) * t;
    const a = line(wide, (s) => f(s, k / levels)),
      m = line(wide, (s) => f(s, (k + (levels > 1 ? 0.3 : 0)) / levels)),
      b = line(wide, (s) => f(s, (k + 1) / levels));
    if (levels > 1) skin(out, 'metal', a, m, inward, WHITE);
    skin(out, 'glass', m, b, inward, PANE2);
  }
  skin(out, 'metal', line(shape(0), (s) => s.base), line(wide, foot), DOWN, UNDER);
  // Its two pointed ends.
  for (const i of [0, n]) {
    const s = S[i],
      e = i ? -1 : 1,
      j = i ? n - 1 : 1;
    const steps = detail > 1 ? range(7).map((k) => k / 6) : [0, 0.5, 1];
    const out2 = [s.p[0] - S[j].p[0], 0, s.p[1] - S[j].p[1]];
    const poly = [...steps.map((f) => at(i, shape(f), y(s, f))), at(i, s.wide, s.top), at(i, s.wide, s.base)];
    const c = [0, 1, 2].map((k) => poly.reduce((t, q) => t + q[k], 0) / poly.length);
    poly.forEach((a, k) => face(out, 'glass', [a, poly[(k + 1) % poly.length], c], out2, e > 0 ? PANE : PANE));
  }

  // Club seats: an upper and a lower deck in front of the suites.
  const planes = [NORTH_CUT, SOUTH_CUT];
  const tier = (q0, y0, q1, y1, rows, thick) => {
    const seat = (i, s) => at(i, q1 - s, y1 + ((y0 - y1) * s) / (q1 - q0));
    const aisles = detail > 1 ? range(n + 1).filter((i) => S[i].club && i % (detail > 2 ? 2 : 3) === 0) : [];
    rake(out, 'metal', seat, n, q1 - q0, rows, SEAT, { planes, alt: SEAT2, riser: SEAT2, aisles, aisle: AISLE, aisleSlot: 'stone', wide: 0.6 });
    const front = line(q1, () => y1);
    skin(out, 'metal', front, line(q1, () => y1 - thick), inward, detail > 1 ? WHITE : EDGE, { planes });
    skin(out, 'metal', line(q1, () => y1 - thick), line(q0, () => y1 - thick - 0.4), DOWN, DEEP, { planes });
  };
  tier(16.8, 18.9, 25.2, 15.2, pick(detail, 0, 0, 3, 6), 1.8);
  tier(25.4, 8.2, 35, 5.4, pick(detail, 0, 0, 3, 6), 1.8);
  if (detail) skin(out, 'glass', line(25.6, () => 8), line(25.6, () => 13.2), inward, DARK, { planes });
  if (detail < 2) return;
  // The light frame along the roof's inner edge.
  for (const i of range(n)) {
    if (!S[i].club || !S[i + 1].club || S[i].p[1] < -80) continue;
    const a = at(i, 15, S[i].top),
      A = at(i + 1, 15, S[i + 1].top),
      b = at(i, 17.6, S[i].top + 4.6),
      B = at(i + 1, 17.6, S[i + 1].top + 4.6);
    strut(out, 'metal', b, B, 0.45, WHITE);
    strut(out, 'metal', a, b, 0.35, WHITE);
    if (detail < 3) continue;
    strut(out, 'metal', a, B, 0.22, WHITE);
    skin(out, 'metal', [b, B], [at(i, 17.8, S[i].top + 3.7), at(i + 1, 17.8, S[i + 1].top + 3.7)], inward(i), LAMP);
  }
  // Slanting columns under the south end, over the open concourse.
  for (const i of range(n + 1)) {
    const s = S[i];
    if (s.p[1] < 84 || (detail < 3 && i % 2)) continue;
    const a = at(i, 4.5, 0),
      b = at(i, 9.5, Math.min(s.base, 24) + 0.2),
      c = at(i, 14, 0);
    strut(out, 'metal', a, b, 0.75, WHITE);
    if (detail > 2) strut(out, 'metal', c, b, 0.6, WHITE);
  }
  if (detail > 2) for (const i of range(n + 1)) if (i % 5 === 2 && i > 3 && i < n - 3) {
    const [x, , z] = at(i, S[i].wide * 0.45, 0);
    block(out, 'metal', x - 1.1, z - 1.1, x + 1.1, z + 1.1, S[i].top - 0.1, S[i].top + 1.4, EDGE);
  }
}

// ------------------------------------------------------------------------------------- field, lower bowl, end stands

const RIM = [[-41.4, -48], [-36.5, -61.5], [-24, -66.2], [0, -66.8], [24, -66.2], [35, -61.5], [39.4, -48], [40, -2], [39.4, 44], [35, 57.5], [24, 61.8], [0, 62.4], [-24, 61.8], [-36.5, 57.5], [-41.4, 44], [-42, -2]];

function bowl(out, detail) {
  const P = detail > 1 ? RIM : detail ? RIM.filter((_, i) => ![2, 4, 10, 12].includes(i)) : RIM.filter((_, i) => i % 2 === 0);
  const R = P.slice().reverse(); // counterclockwise, as `offset` wants it
  face(out, 'stone', Q(FIELD, -44, -70, 43, 66), UP, GRASS);
  const O = placed(out, { y: FIELD });
  if (detail) gridiron(O, 'stone', -1, -2, 0.02, detail, { grass: GRASS, grass2: GRASS2, line: LINE, end: null, posts: POST, postSlot: 'metal' });
  const up = (d, y) => offset(R, d).map(([x, z]) => [x, y, z]);
  const n = R.length;
  const toward = (i) => [-(R[i][0] + R[(i + 1) % n][0]), 0, -(R[i][1] + R[(i + 1) % n][1]) - 4];
  skin(out, 'metal', up(0, FIELD - 0.2), up(0, -0.2), toward, NAVY, { closed: true });
  if (detail) skin(out, 'metal', up(0, -0.2), up(0.3, -0.2), UP, EDGE, { closed: true });
  // Aisles sit at the ring's own stations; more of them on a finer ring would cost more than they show.
  const rows = pick(detail, 0, 0, 3, 6),
    m = pick(detail, 0, 0, 24, 60);
  const ringAt = (i, s) => {
    const q = offset(R, 0.3 + s)[i];
    return [q[0], -0.5 + 0.24 * s, q[1]];
  };
  rake(out, 'metal', ringAt, n, 14, rows, SEAT, { closed: true, alt: SEAT2, riser: SEAT2 });
  if (m) {
    const inner = curve(R, m, true),
      dir = normals(inner, -1, true);
    for (const i of range(m)) {
      const [p, d] = [inner[i], dir[i]],
        t = [-d[1] * 0.55, d[0] * 0.55];
      // `normals` may point either way round; stairs go outward from the field's middle.
      const s = p[0] * d[0] + (p[1] + 2) * d[1] > 0 ? 1 : -1;
      const q = (r, y, k) => [p[0] + s * d[0] * r + k * t[0], y, p[1] + s * d[1] * r + k * t[1]];
      face(out, 'stone', [q(0.6, -0.24, -1), q(0.6, -0.24, 1), q(13.6, 2.95, 1), q(13.6, 2.95, -1)], UP, AISLE);
    }
  }
  // The concourse behind the lower seats, dark under the decks.
  skin(out, 'stone', up(14.3, 2.9), up(22, 2.9), UP, PIT, { closed: true });
  const planesW = [[1, 0, -40]],
    planesE = [[-1, 0, -38]];
  if (detail) for (const planes of [planesW, planesE]) skin(out, 'stone', up(21.8, 2.9), up(21.8, 11), toward, DEEP, { closed: true, planes });
}

const Q = (y, x0, z0, x1, z1) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];

/** The open stands behind the end zones. */
function ends(out, detail) {
  const n = pick(detail, 2, 4, 8, 14);
  const stand = (front, back, y0, y1, rows, sign) => {
    const A = curve(front, n),
      B = curve(back, n);
    const deep = Math.abs(B[Math.floor(n / 2)][1] - A[Math.floor(n / 2)][1]);
    const at = (i, s) => {
      const t = s / deep;
      return [A[i][0] + (B[i][0] - A[i][0]) * t, y0 + (y1(i / n) - y0) * t, A[i][1] + (B[i][1] - A[i][1]) * t];
    };
    const aisles = detail > 1 ? range(n + 1).filter((i) => i > 0 && i < n && (detail < 3 || i % 2 === 1)) : [];
    rake(out, 'metal', at, n, deep, rows, SEAT, { alt: SEAT2, riser: SEAT2, aisles, aisle: AISLE, aisleSlot: 'stone', wide: 0.6 });
    skin(out, 'metal', range(n + 1).map((i) => at(i, 0)), range(n + 1).map((i) => [at(i, 0)[0], 2.4, at(i, 0)[2]]), [0, 0, sign], detail > 1 ? DARK : DEEP);
    if (detail > 1) for (const f of [0.36]) {
      const a = range(n + 1).map((i) => at(i, deep * f)),
        b = range(n + 1).map((i) => at(i, deep * (f + 0.035)));
      skin(out, 'stone', a.map(([x, y, z]) => [x, y + 0.14, z]), b.map(([x, y, z]) => [x, y + 0.14, z]), UP, AISLE);
    }
    return { at, deep };
  };
  // North: rising to a concrete edge above a planted bank.
  const N = stand([[-50, -80], [-22, -82.4], [22, -81.4], [48, -76]], [[-43.8, -134.4], [-6.5, -132.7], [33.5, -125.3], [55, -117.6]], 5.8, (t) => 26 - 4 * Math.max(0, t - 0.4), pick(detail, 0, 0, 7, 18), 1);
  const back = range(n + 1).map((i) => N.at(i, N.deep));
  const low = (y, o) => back.map(([x, , z], i) => [x + (x - back[i][0]) + (i / n) * o * 0.35, y, z - o]);
  const lift = back.map(([x, y, z]) => [x, y + 0.9, z]);
  skin(out, 'stone', back, lift, [0, 0, 1], EDGE);
  skin(out, 'stone', lift, low(0, 0.8).map((p, i) => [p[0], lift[i][1], p[2]]), UP, EDGE);
  skin(out, 'stone', low(0, 0.8).map((p, i) => [p[0], lift[i][1], p[2]]), low(17, 2.6), [0, 0, -1], LIME);
  if (detail) {
    skin(out, 'stone', low(17, 2.6), low(17, 5.6), UP, DECK);
    skin(out, 'stone', low(17, 5.6), low(TOP + 0.05, 14), [0, 1, -0.3], LAWN);
  } else skin(out, 'stone', low(17, 2.6), low(TOP, 10), UP, LAWN);
  if (detail) face(out, 'stone', [[-70, 5.6, -88], [-42, 5.6, -80], [-42, 5.6, -136], [-62, 5.6, -122]], UP, FLOOR);
  const w = [N.at(0, 0), N.at(0, N.deep)];
  face(out, 'stone', [w[0], w[1], [w[1][0], TOP - 0.4, w[1][2]], [w[0][0], 2, w[0][2]]], [-1, 0, 0], LIME);
  // The bank's western end.
  const e = [low(17, 2.6)[0], low(17, 5.6)[0], low(TOP, 14)[0], low(TOP - 0.3, 2.6)[0]];
  face(out, 'stone', e, [-1, 0, 0], LIME);
  const e2 = [low(17, 2.6)[n], low(17, 5.6)[n], low(TOP, 14)[n], low(TOP - 0.3, 2.6)[n]];
  face(out, 'stone', e2, [1, 0, 0], LIME);
  // South: up under the glass building.
  const T = stand([[45, 74], [20, 80.4], [-22, 81.4], [-51, 78]], [[47, 100], [20, 107], [-14, 107.4], [-47.6, 108.4]], 5.9, () => 15.7, pick(detail, 0, 0, 4, 9), -1);
  const b2 = range(n + 1).map((i) => T.at(i, T.deep));
  skin(out, 'stone', b2, b2.map(([x, y, z]) => [x, y + 1, z]), [0, 0, -1], EDGE);
  const back2 = (y) => b2.map(([x, , z]) => [x, y, z + 1]);
  skin(out, 'stone', b2.map(([x, y, z]) => [x, y + 1, z]), b2.map(([x, y, z]) => [x, y + 1, z + 1]), UP, EDGE);
  skin(out, 'stone', b2.map(([x, y, z]) => [x, y + 1, z + 1]), back2(11.5), [0, 0, 1], UNDER);
  skin(out, 'stone', back2(11.5), back2(0), [0, 0, 1], DEEP);

  // The two boards, plain and dark, hung on the ends of the building.
  for (const [a, b, y, Y, lean] of [[[7.5, -121.4], [38.5, -101.2], 26.5, 39.4, 1.6], [[-6, 101.6], [-45, 98.6], 26, 36.6, 0.6]]) {
    const F = wallFace(...(a[1] < 0 ? [a, b] : [b, a]).slice());
    const s = F.normal[1] * a[1] > 0 ? -1 : 1; // toward the field
    const p = (u, h, d) => F.P(u, h, d * s);
    const L = F.length;
    face(out, 'metal', [p(0, y, 1.6), p(L, y, 1.6), p(L, Y, 1.6 + lean), p(0, Y, 1.6 + lean)], out3(F, s), DARK);
    face(out, 'metal', [p(0, y, 0), p(L, y, 0), p(L, Y, lean), p(0, Y, lean)], out3(F, -s), EDGE);
    face(out, 'metal', [p(0, Y, lean), p(L, Y, lean), p(L, Y, 1.6 + lean), p(0, Y, 1.6 + lean)], UP, WHITE);
    face(out, 'metal', [p(0, y, 0), p(L, y, 0), p(L, y, 1.6), p(0, y, 1.6)], DOWN, WHITE);
    for (const [u, k] of [[0, -1], [L, 1]]) face(out, 'metal', [p(u, y, 0), p(u, y, 1.6), p(u, Y, 1.6 + lean), p(u, Y, lean)], [F.along[0] * k, 0, F.along[1] * k], WHITE);
    if (detail > 2) face(out, 'metal', [p(1, y + 1, 1.8), p(L - 1, y + 1, 1.8), p(L - 1, Y - 1.4, 1.75 + lean), p(1, Y - 1.4, 1.75 + lean)], out3(F, s), rgb('1b2024'));
  }
}

// ------------------------------------------------------------------------------------- the stadium of 1924

const RING = [[-100.4, 52], [-99.9, 61], [-97.9, 74.5], [-93.7, 90], [-87.6, 103.6], [-81.6, 112.9], [-71.2, 125.5], [-60.3, 134.6], [-47.5, 142.7], [-35, 148.1], [-18.8, 152.4], [-3, 153.6], [13.8, 152.4], [32.9, 147.4], [43.5, 142], [55.3, 134.6], [63.4, 127.4], [71.6, 118.4], [79, 109.4], [85, 98.3], [90.5, 84.4], [93.6, 70], [95.3, 61.4], [95.7, 52]];
const PITEDGE = [[63, 101], [53, 114.6], [39, 127], [22, 135], [4, 138.4], [-15, 138.4], [-33, 134], [-49, 126.6], [-63, 116], [-73.4, 103.4], [-79.6, 91.6]];

function oldStadium(out, detail) {
  const ring2 = detail > 1 ? RING : RING.filter((_, i) => i % 2 === 0 || i === RING.length - 1);
  const D = [[-100.2, -191], ...ring2, [95.8, -191]];
  const west = westLine(16).filter(({ p }) => p[0] < -50 && p[1] < 88).map(({ p, d }) => [p[0] + d[0] * 18, p[1] + d[1] * 18]);
  const east = eastLine(16).filter(({ p }) => p[0] > 40 && p[1] > -112 && p[1] < 92).map(({ p, d }) => [p[0] + d[0] * 7, p[1] + d[1] * 7]);
  const pit = detail ? PITEDGE : PITEDGE.filter((_, i) => i % 2 === 0);
  const H = [[-46, -135.6], [-6.5, -133.6], [33.5, -126.4], [46, -121.4], ...east, ...pit, ...west.reverse()];
  // The wall is left out where the colonnades' own walls stand in front of it.
  const walls = [[[-100.4, 46], ...ring2, [95.75, 46]], [[95.8, -50], [95.8, -191], [-100.2, -191], [-100.2, -50]]];
  for (const w of walls) sweep(out, 'stone', w, detail > 1 ? [[0, -1.6], [0, 13.2], [0.35, 13.4], [0.35, 14], [0, 14.1], [0, 14.8], [-0.7, 14.8], [-0.7, TOP]] : [[0, -1.6], [0, 14.7], [-0.8, 14.7], [-0.8, TOP]], LIME, { closed: false });
  cap(out, 'stone', offset(D, -0.6), TOP, DECK, { holes: [H] });
  // Lawns on the deck, and the round bed by the bank.
  face(out, 'stone', Q(TOP + 0.14, -90, -188, -50, -146), UP, LAWN);
  face(out, 'stone', [[-30, TOP + 0.14, -188], [86, TOP + 0.14, -188], [86, TOP + 0.14, -152], [-22, TOP + 0.14, -152]], UP, LAWN);
  // The open concourse south of the glass building, below the promenade.
  const pit3 = (y, o = 0) => pit.map(([x, z]) => {
    const l = Math.hypot(x + 2, z - 20);
    return [x - ((x + 2) / l) * o, y, z - ((z - 20) / l) * o];
  });
  const inn = (i) => [-(pit[i][0] + 2), 0, 20 - pit[i][1]];
  const steps = pick(detail, 0, 0, 2, 5);
  for (const k of range(steps)) {
    skin(out, 'stone', pit3(TOP - (k * 3.4) / steps, (k * 4.4) / steps), pit3(TOP - (k * 3.4) / steps, ((k + 1) * 4.4) / steps), UP, k % 2 ? FLOOR : DECK);
    skin(out, 'stone', pit3(TOP - (k * 3.4) / steps, ((k + 1) * 4.4) / steps), pit3(TOP - ((k + 1) * 3.4) / steps, ((k + 1) * 4.4) / steps), inn, FLOOR);
  }
  skin(out, 'stone', pit3(steps ? TOP - 3.4 : TOP, steps ? 4.4 : 0), pit3(0, steps ? 4.4 : 0), inn, PIT);
  for (const [a, b] of [[0, 12], [12, 26]]) skin(out, 'stone', pit3(0.38, a), pit3(0.38, b), UP, FLOOR);
  // The concourse floor under the stands.
  const R = RIM.slice().reverse();
  const floor = (d) => offset(R, d).map(([x, z]) => [x, 0.33, z]);
  for (const [a, b] of detail > 1 ? [[13, 23], [23, 33], [33, 45]] : [[13, 45]]) skin(out, 'stone', floor(a), floor(b), UP, FLOOR, { closed: true });

  // The long outer stairs that come down from the promenade beside each colonnade.
  for (const pts of [[[95.8, 49], ...RING.slice(18, 23).reverse()], [[-100.4, 49], ...RING.slice(1, 5)]]) {
    const L = [0];
    for (const i of range(pts.length - 1)) L.push(L[i] + Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]));
    const len = 47,
      n = pick(detail, 1, 3, 8, 16);
    const spot = (t, o) => {
      const s = t * len;
      let i = 0;
      while (i < pts.length - 2 && L[i + 1] < s) i++;
      const f = (s - L[i]) / (L[i + 1] - L[i]),
        [a, b] = [pts[i], pts[i + 1]];
      const u = [(b[0] - a[0]) / (L[i + 1] - L[i]), (b[1] - a[1]) / (L[i + 1] - L[i])],
        k = pts[0][0] > 0 ? 1 : -1;
      return [a[0] + (b[0] - a[0]) * f + k * u[1] * o, a[1] + (b[1] - a[1]) * f - k * u[0] * o];
    };
    const v = (t, o, y) => {
      const [x, z] = spot(t, o);
      return [x, y, z];
    };
    const h = (t) => Math.max(0, TOP - 0.2 - (TOP - 0.2) * Math.max(0, (t - 0.12) / 0.88));
    const s = pts[0][0] > 0 ? 1 : -1;
    for (const i of range(n)) {
      const [a, b] = [i / n, (i + 1) / n],
        y = detail > 1 ? (h(a) + h(b)) / 2 : h(a),
        Y = detail > 1 ? y : h(b);
      face(out, 'stone', [v(a, -0.3, y), v(a, 4.8, y), v(b, 4.8, Y), v(b, -0.3, Y)], UP, DECK);
      face(out, 'stone', [v(a, 4.8, -1.6), v(b, 4.8, -1.6), v(b, 4.8, Y + 0.9), v(a, 4.8, y + 0.9)], [s, 0, 0.1], LIME);
      face(out, 'stone', [v(a, 4.4, y), v(b, 4.4, Y), v(b, 4.4, Y + 0.9), v(a, 4.4, y + 0.9)], [-s, 0, -0.1], LIME);
      face(out, 'stone', [v(a, 4.4, y + 0.9), v(b, 4.4, Y + 0.9), v(b, 4.8, Y + 0.9), v(a, 4.8, y + 0.9)], UP, LIME2);
      face(out, 'stone', [v(b, -0.3, -1.6), v(b, 4.8, -1.6), v(b, 4.8, Y + (i === n - 1 ? 0.9 : 0)), v(b, -0.3, Y)], [0, 0, 1], LIME);
    }
  }
  block(out, 'stone', -105.4, -80, -99.8, -54, -1.6, 1.2, LIME, { topColor: DECK });
  block(out, 'stone', 95.4, -80, 101, -53, -1.6, 1.2, LIME, { topColor: DECK });

  if (detail < 1) return;
  // Pylons on the curved wall, and the south entrance with its block and medals.
  for (const [i, t] of [[4, 0.1], [7, 0.1], [15, 0.05], [19, 0.05]]) {
    const F = wallFace(RING[i], RING[(i + 1) % RING.length]),
      u = F.length * t;
    fbox(out, 'stone', F, u - 1.8, u + 1.8, -1.6, 17, -3, 1.5, LIME2);
    if (detail > 1) {
      fbox(out, 'stone', F, u - 2.1, u + 2.1, 15.8, 16.4, -3.3, 1.8, LIME2, { bottom: true });
      const [x, , z] = F.P(u, 0, -0.75);
      turned(out, 'stone', [x, z], [[17, 0.5], [17.4, 0.5], [18, 1.3], [18.2, 1.2]], detail > 2 ? 10 : 6, SHADE, { capTop: true });
    }
  }
  block(out, 'stone', -19.4, 150, 14.2, 158.6, -1.6, 4.9, LIME2, { topColor: LIME2 });
  const S = facade([-2.6, 158.6], [1, 0]),
    U = facade([-2.6, 153.45], [1, 0]);
  if (detail > 1) {
    stud(out, 'stone', U, -13, -10.4, 4.8, 16.2, -2, 0.9, LIME2);
    stud(out, 'stone', U, 10.4, 13, 4.8, 16.2, -2, 0.9, LIME2);
    stud(out, 'stone', U, -10.4, 10.4, 4.8, 15.4, -2, 0.35, LIME2);
    for (const i of [0, 1, 3, 5, 6]) pane(out, 'metal', U, ring(-6.6 + i * 2.2, 8.6, 0.85, 0.85, detail > 2 ? 14 : 8), 0.42, DEEP);
    for (const i of [2, 4]) flat(out, 'glass', U, -6.6 + i * 2.2 - 0.7, -6.6 + i * 2.2 + 0.7, 7, 10.2, 0.42, DARK);
    for (const u of [-13, -8.6, -4.4, 0, 4.4, 8.6, 13]) flat(out, 'metal', S, u - (u ? 0.6 : 2.4), u + (u ? 0.6 : 2.4), u ? 1.4 : 0, u ? 3 : 3.6, 0.07, DARK);
    course(out, S, -16.8, 16.8, 4.2, 4.6, 0.3, detail, LIME2, 'stone');
  }
  // Windows in the old walls: tall ones above, small ones below.
  const wallsF = range(ring2.length - 1).map((i) => wallFace(ring2[i], ring2[i + 1]));
  const straight = [facade([95.8, 0], [0, -1]), facade([-100.2, 0], [0, 1])];
  for (const F of wallsF) {
    const n = Math.max(1, Math.round(F.length / 6.6));
    if (Math.abs(F.P(F.length / 2, 0, 0)[0] + 2.6) < 18) continue;
    if (detail < 2) {
      flat(out, 'glass', F, F.length * 0.1, F.length * 0.9, 8, 10, 0.12, SHADE);
      continue;
    }
    for (const i of range(n)) {
      const u = (F.length * (i + 0.5)) / n;
      flat(out, 'glass', F, u - 0.75, u + 0.75, 7.2, 10.4, 0.06, DARK);
      flat(out, 'glass', F, u - 0.55, u + 0.55, 2.2, 3.8, 0.06, DARK);
      if (detail > 2) stud(out, 'stone', F, u - 0.95, u + 0.95, 6.9, 7.2, 0, 0.25, LIME2, { bottom: true });
    }
    course(out, F, 0, F.length, 5.4, 5.9, 0.35, detail, LIME2, 'stone');
  }
  for (const [F, s] of [[straight[0], 1], [straight[1], -1]]) {
    // u runs north on the east wall and south on the west one.
    const [a, b] = s > 0 ? [58, 188] : [-188, -58];
    if (detail < 2) {
      flat(out, 'glass', F, a, b, 8, 9.6, 0.12, SHADE);
      continue;
    }
    const n = 13;
    for (const i of range(n)) {
      const u = a + ((b - a) * (i + 0.5)) / n;
      for (const y of [6.6, 9.4]) for (const v of detail > 2 ? [-2.2, 0, 2.2] : [0]) flat(out, 'glass', F, u + v - (detail > 2 ? 0.7 : 2.6), u + v + (detail > 2 ? 0.7 : 2.6), y, y + 1.1, 0.06, DARK);
    }
    course(out, F, a - 2, b + 2, 4.6, 5.2, 0.4, detail, LIME2, 'stone');
    flat(out, 'glass', F, a + 14, b - 30, 0.4, 3.8, 0.08, DARK);
  }
}

/** One Doric colonnade between two temples, on its high wall; drawn for the lake side. */
function colonnade(out, detail) {
  const [x0, x1] = [83.7, 101.4],
    M = { x0: 86.9, x1: 98.6, z0: -38, z1: 31 };
  const FLOORY = 14.3,
    ARCH = 25,
    ROOF = 28.2;
  const temples = [[-53.9, -37.6], [30.6, 49.8]];
  // The wall below, with its projecting ground storey.
  block(out, 'stone', M.x0, M.z0, M.x1, M.z1, -1.6, FLOORY, LIME, { topColor: TILE });
  block(out, 'stone', 97, M.z0, 101.4, M.z1, -1.6, 4.3, LIME2);
  for (const [a, b] of temples) block(out, 'stone', x0, a, x1, b, -1.6, FLOORY, LIME, { topColor: TILE });
  const col = (x, z) => {
    if (detail < 2) return block(out, 'stone', x - 0.62, z - 0.62, x + 0.62, z + 0.62, FLOORY, ARCH, LIME2, { top: false });
    lathe(out, 'stone', [x, z], [[FLOORY, 0.8, 0.8], [ARCH - 1, 0.66, 0.66]], detail > 2 ? 10 : 6, LIME2, { capTop: false });
    if (detail > 2) lathe(out, 'stone', [x, z], [[ARCH - 1, 0.68, 0.68], [ARCH - 0.55, 0.98, 0.98]], 10, LIME2, { capTop: false });
    block(out, 'stone', x - 1, z - 1, x + 1, z + 1, ARCH - 0.55, ARCH + 0.05, LIME2, { bottom: detail > 2, top: false });
  };
  // Long halls: architrave, frieze and cornice round a flat dark roof.
  const beamRing = (r, holes, top, color = LIME2) => {
    sweep(out, 'stone', r, detail > 1 ? [[0, ARCH], [0, ARCH + 1.1], [0.15, ARCH + 1.15], [0.05, ARCH + 2.2], [0.7, ARCH + 2.5], [0.8, ROOF], [0, ROOF + 0.05]] : [[0, ARCH], [0, ROOF]], color);
    cap(out, 'stone', r, ARCH, SHADE, { down: true });
    if (top) cap(out, 'stone', r, ROOF, rgb('6d6c69'));
  };
  const hall = rect(M.x0, M.z0 + 0.2, M.x1, M.z1 - 0.2);
  beamRing(hall, null, true);
  const n = pick(detail, 0, 10, 21, 21);
  for (const i of range(n)) {
    const z = M.z0 + 0.9 + ((M.z1 - M.z0 - 1.8) * (i + 1)) / (n + 1);
    col(M.x1 - 1.1, z);
    col(M.x0 + 1.1, z);
  }
  if (detail === 0) {
    flat(out, 'stone', facade([M.x1 - 0.3, 0], [0, -1]), -30, 37, FLOORY, ARCH, 0, SHADE);
    flat(out, 'stone', facade([M.x0 + 0.3, 0], [0, 1]), -37, 30, FLOORY, ARCH, 0, SHADE);
  }
  for (const [a, b] of temples) {
    const r = rect(x0 + 0.5, a + 0.4, x1 - 0.5, b - 0.4),
      mz = (a + b) / 2;
    beamRing(r, null, false);
    const [p, q, s, t] = [x0 - 0.3, x1 + 0.3, a - 0.4, b + 0.4],
      RIDGE = 30.9;
    face(out, 'metal', [[p, ROOF, s], [q, ROOF, s], [q, RIDGE, mz], [p, RIDGE, mz]], UP, TILE);
    face(out, 'metal', [[p, ROOF, t], [q, ROOF, t], [q, RIDGE, mz], [p, RIDGE, mz]], UP, TILE);
    for (const [x, k] of [[p + 0.4, -1], [q - 0.4, 1]]) face(out, 'stone', [[x, ROOF, s + 0.4], [x, ROOF, t - 0.4], [x, RIDGE - 0.15, mz]], [k, 0, 0], LIME2);
    if (detail > 0) for (const [x, k] of [[p, -1], [q, 1]]) for (const z of [s, t]) face(out, 'stone', [[x, ROOF, z], [x, RIDGE, mz], [x, RIDGE + 0.55, mz], [x, ROOF + 0.55, z]], [k, 0, 0], LIME2);
    if (detail > 1) for (const [x, y, z] of [[q - 0.3, RIDGE + 0.4, mz], [p + 0.3, RIDGE + 0.4, mz]]) gablet2(out, 'stone', facade([x, z], [0, -1]), 0, [[0.7, y], [0.55, y + 0.8], [0, y + 1.6]], -0.25, 0.25, LIME2);
    // Columns in pairs at the corners.
    const [u0, u1, v0, v1] = [x0 + 1.7, x1 - 1.7, a + 1.6, b - 1.6];
    if (detail > 0) {
      for (const x of [u0, u1]) for (const z of [v0, v1, ...(detail > 1 ? [v0 + 3, v1 - 3] : [])]) col(x, z);
      if (detail > 1) for (const x of [u0 + 3, u1 - 3]) for (const z of [v0, v1]) col(x, z);
    } else for (const x of [u0, u1]) for (const z of [v0, v1]) block(out, 'stone', x - 1.6, z - 1.6, x + 1.6, z + 1.6, FLOORY, ARCH, LIME2, { top: false });
  }
  if (detail < 2) return;
  const E = facade([M.x1, -3.5], [0, -1]),
    G = facade([101.4, -3.5], [0, -1]);
  for (const i of range(5)) {
    const u = (i - 2) * 12.6;
    for (const v of [-3, 0, 3]) {
      flat(out, 'glass', E, u + v - 0.75, u + v + 0.75, 7.4, 10.2, 0.06, DARK);
      if (detail > 2) stud(out, 'stone', E, u + v - 0.95, u + v + 0.95, 7.1, 7.4, 0, 0.25, LIME2, { bottom: true });
    }
    flat(out, 'glass', G, u - 0.8, u + 0.8, 0, 2.6, 0.06, PANE2);
    if (detail > 2) for (const v of [-4.6, -2.9, 2.9, 4.6]) flat(out, 'glass', G, u + v - 0.45, u + v + 0.45, 1.5, 2.5, 0.06, DARK);
  }
  course(out, E, -34, 34, 12.6, 13.2, 0.4, detail, LIME2, 'stone');
  for (const [a, b] of temples) {
    const F = facade([x1, (a + b) / 2], [0, -1]),
      h = (b - a) / 2;
    flat(out, 'glass', F, -0.9, 0.9, 7, 10.2, 0.06, DARK);
    flat(out, 'glass', F, -1.4, 1.4, 0, 3, 0.06, PANE2);
    course(out, F, -h, h, 12.6, 13.2, 0.4, detail, LIME2, 'stone');
    course(out, F, -h, h, 4.3, 4.8, 0.3, detail, LIME2, 'stone');
  }
}

function build(out, detail) {
  oldStadium(out, detail);
  bowl(out, detail);
  ends(out, detail);
  westDeck(out, detail);
  eastTower(out, detail);
  colonnade(out, detail);
  colonnade(placed(out, { x: -4.6, z: -0.6, flip: true }), detail);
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
