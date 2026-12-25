/**
 * Grand Coulee Dam on the Columbia River, Washington (Bureau of Reclamation, 1933-1942, third power plant 1974): the straight
 * gravity dam with its overflow spillway of eleven bays under an arched road bridge, a power plant on either side at its foot, and the
 * forebay dam that turns off at 64 degrees on the right bank, with six buried penstocks running down the rock to the third plant and
 * its folded concrete walls.
 *
 * Frame (footprint.json): the origin is on the crest road of the main dam. +Z runs downstream (north), +X along the dam to the left
 * (west) bank. Y = 0 is 290 m above sea level, a little under the river: `el(400.4)` is the road, `el(391.2)` the lake, `el(295.4)`
 * the river. The forebay dam and the third plant are drawn in a frame of their own (`forebay`): x = -u, u along the forebay dam from
 * the corner, z = n across it toward the river. Sizes and heights are read from the 2021 airborne laser survey; what it cannot see
 * (arches, gates, fins, window slots, folded plates) follows photographs. The upstream walls go down to the river bed's level, so they
 * meet the lake wherever the World draws it. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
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
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const el = (metres) => metres - 290;
const TAN = rgb('b5ac9c'),
  PALE = rgb('c0b8a9'),
  ROAD = rgb('a19d95'),
  WET = [rgb('787671'), rgb('7e7b75'), rgb('73716d'), rgb('7b7973'), rgb('767470')],
  NEW = [rgb('a29a8e'), rgb('a79f92'), rgb('9d958a'), rgb('a49c90')],
  JOINT = rgb('62605c'),
  JOINT2 = rgb('857d71'),
  STAIN = rgb('8f8d88');
const SPILL = [rgb('544b46'), rgb('584e48'), rgb('504743'), rgb('554b46')],
  STREAK = rgb('9b9893'),
  STREAK2 = rgb('6c6462'),
  HOLE = rgb('1f1d1e'),
  WHITE = rgb('a9a7a3');
const GATE = rgb('8b9aa5'),
  GATE2 = rgb('a7b4bc'),
  GATE3 = rgb('788791'),
  YELLOW = rgb('c69a35'),
  YELLOW2 = rgb('a98128'),
  STEEL = rgb('a9adaa'),
  UNIT = rgb('7c8480');
const HALL = rgb('b0aba0'),
  HALL2 = rgb('9d988d'),
  ROOF = rgb('bdb9b0'),
  ROOF2 = rgb('dedcd6'),
  PLATE = rgb('b9ae9f'),
  PLATE2 = rgb('c4b9a9'),
  PLATE3 = rgb('a1978a'),
  GLASS = rgb('2f3436'),
  BAR = rgb('5d6262'),
  SHADE = rgb('6e6962');

// ------------------------------------------------------------------------------------- the gravity section

const FALL = 1.2556;
/** Height of the main dam's downstream slope. */
const slope = (z) => 381 - FALL * (z - 11.5);
const FALL2 = 1.545;
/** The forebay dam's. */
const slope2 = (z) => 367.4 - FALL2 * (z - 21.5);
const at = (end, z) => (typeof end === 'function' ? end(z) : end);

/** A wall along X: its section [z, metres above the sea, colour?] from the upstream foot over the top to the downstream foot. */
function run(out, slot, x0, x1, section, color) {
  for (let i = 0; i + 1 < section.length; i++) {
    const [z, h] = section[i],
      [Z, H, tint = color] = section[i + 1];
    face(out, slot, [[at(x0, z), el(h), z], [at(x1, z), el(h), z], [at(x1, Z), el(H), Z], [at(x0, Z), el(H), Z]], [0, Z - z, h - H], tint);
  }
}

/** The road on the crest between two parapets, from the upstream water to the upper edge of the downstream slope. */
function crest(out, x0, x1, zu, zd, foot, low, detail, color) {
  const R = 400.4;
  if (!detail) return run(out, 'concrete', x0, x1, [[zu, foot], [zu, R], [zd, R, ROAD], [zd, low]], color);
  run(out, 'concrete', x0, x1, [[zu, foot], [zu, 399.2], [zu - 0.45, 399.6, SHADE], [zu - 0.45, 401.7, PALE], [zu + 0.1, 401.7, PALE], [zu + 0.1, R, PALE], [zd - 0.1, R, ROAD], [zd - 0.1, 401.7, PALE], [zd + 0.45, 401.7, PALE], [zd + 0.45, 399.6, PALE], [zd, 399.2, SHADE], [zd, low]], color);
}

/** A downstream slope in lifts and blocks of differing weathering, with the joints between the blocks. */
function weathered(out, x0, x1, h, z0, z1, block0, detail, tones, joint, o = {}) {
  const { stains = false, last = z1 } = o;
  const [a, b] = [Math.max(at(x0, z0), at(x0, z1)), Math.min(at(x1, z0), at(x1, z1))];
  const n = Math.max(1, Math.round((b - a) / pick(detail, 400, 60, 30, block0))),
    m = pick(detail, 1, 2, 3, 5);
  const X = (i) => (i === 0 ? x0 : i === n ? x1 : a + ((b - a) * i) / n);
  for (const i of range(n)) {
    for (const k of range(m)) {
      const [z, Z] = [z0 + ((z1 - z0) * k) / m, z0 + ((z1 - z0) * (k + 1)) / m];
      const tone = detail ? tones[(i * 7 + k * 3 + ((i * i) % 5)) % tones.length] : tones[0];
      run(out, 'concrete', X(i), X(i + 1), [[z, h(z)], [Z, h(Z)]], tone);
    }
    if (detail < 3) continue;
    if (i) strip(out, X(i) - 0.16, X(i) + 0.16, h, z0, last, 0.05, 'concrete', joint);
    if (stains && (i * 5) % 7 < 4) {
      const x = X(i) === x0 ? a : X(i),
        s = z0 + 14 + ((i * 11) % 23);
      strip(out, x + 3 + ((i * 3) % 5), x + 6.5 + ((i * 5) % 6), h, s, s + 7 + ((i * 7) % 9), 0.05, 'concrete', STAIN);
    }
  }
}

/** A strip running down a slope, `up` metres proud of it. */
function strip(out, a, b, h, z0, z1, up, slot, color) {
  run(out, slot, a, b, [[z0, h(z0) + up * 1.7], [z1, h(z1) + up * 1.7]], color);
}

// ------------------------------------------------------------------------------------- spillway

const S0 = -172.4,
  BAY = 45.73,
  S1 = S0 + BAY * 11;
/** The clear width of a bay, `m` metres inside the pier lines; the outer bays end at the training walls. */
const clear = (i, m) => [S0 + BAY * i + (i ? m : 0.9), S0 + BAY * (i + 1) - (i < 10 ? m : 0.9)];
const front = [[7.6, 399.2], [8.5, 393], [9.8, 387], [12, 380.2]];

function spillway(out, detail) {
  const chute = (z) => slope(z) - 0.3;
  run(out, 'concrete', S0, S1, [[-4.6, 292], [-4.6, 382.4], [1, 382.4]], TAN);
  run(out, 'concrete', S0, S1, [[9, 382.9], [11, chute(11)]], SPILL[0]);
  const m = pick(detail, 1, 1, 3, 4);
  for (const i of range(detail ? 11 : 1)) {
    const [a, b] = detail ? [S0 + BAY * i, S0 + BAY * (i + 1)] : [S0, S1];
    for (const k of range(m)) {
      const [z, Z] = [11 + (77 * k) / m, 11 + (77 * (k + 1)) / m];
      const cut = detail > 2 ? [0, 0.3, 0.55, 0.8, 1] : [0, 1];
      cut.slice(1).forEach((c, j) => run(out, 'concrete', a + (b - a) * cut[j], a + (b - a) * c, [[z, chute(z)], [Z, chute(Z)]], SPILL[(i * 3 + j * 5 + (k >> 1)) % 4]));
    }
  }
  // What the piers leave on the face: a pale band under each edge.
  for (const i of range(10)) {
    const x = S0 + BAY * (i + 1);
    if (detail < 2) strip(out, x - 1.7, x + 1.7, chute, 12, 84, 0.25, 'concrete', STREAK2);
    else {
      strip(out, x - 2.6, x - 1.3, chute, 12, 84, 0.1, 'concrete', STREAK);
      strip(out, x + 1.3, x + 2.6, chute, 12, 84, 0.1, 'concrete', STREAK);
    }
  }
  // Outlet works: two tiers of ten pairs.
  for (const i of range(10)) {
    const x = -154.7 + 30.48 * (i < 5 ? i : i + 1);
    for (const [z, Z] of [[41.5, 48.5], [66, 76]]) {
      if (detail < 1) continue;
      if (detail < 2) {
        strip(out, x - 3.6, x + 3.6, chute, z, Z, 0.3, 'dark', HOLE);
        continue;
      }
      for (const s of [-1, 1]) {
        strip(out, x + s * 2.7 - 1.3, x + s * 2.7 + 1.3, chute, z, Z, 0.15, 'dark', HOLE);
        if (detail > 2) {
          strip(out, x + s * 2.7 - 1.7, x + s * 2.7 + 1.7, chute, z - 1.2, z, 0.35, 'concrete', SPILL[1]);
          strip(out, x + s * 2.7 - 0.9, x + s * 2.7 + 0.9, chute, Z, Math.min(84, Z + 9), 0.12, 'concrete', WHITE);
        }
      }
    }
  }
  gates(out, detail);
  piers(out, detail);
  bridge(out, detail);
}

/** The drum gates, raised: curved skins between the piers. */
function gates(out, detail) {
  const skinLine = pick(detail, [[1, 382.4], [2, 394.3], [9.9, 382.3]], [[1, 382.4], [1, 394.3], [2.5, 394.3], [7, 390.4], [9.9, 382.3]], [[1, 382.4], [1, 394.3], [2.5, 394.3, GATE2], [5.5, 392.5, GATE2], [7.8, 389], [9.9, 382.3]], [[1, 382.4], [1, 394.3], [2.5, 394.3, GATE2], [5.5, 392.5, GATE2], [7.5, 389.5], [8.8, 386], [9.9, 382.3, GATE3]]);
  if (!detail) return run(out, 'steel', S0, S1, skinLine, GATE);
  for (const i of range(11)) {
    const [a, b] = clear(i, 2);
    run(out, 'steel', a, b, skinLine, GATE);
    if (detail < 3) continue;
    const n = 14;
    for (const k of range(n + 1)) {
      const x = a + 0.6 + ((b - a - 1.2) * k) / n;
      run(out, 'steel', x - 0.2, x + 0.2, [[2.65, 394.4], [5.65, 392.62], [7.65, 389.62]], GATE);
    }
  }
}

function piers(out, detail) {
  const line = detail > 2 ? front : detail > 1 ? [front[0], front[2], front[3]] : [front[0], front[3]];
  const W = 2.3,
    back = detail ? -4.6 : -5.4;
  for (const i of range(10)) {
    const x = S0 + BAY * (i + 1);
    for (let k = 0; k + 1 < line.length; k++) {
      const [z, h] = line[k],
        [Z, H] = line[k + 1];
      face(out, 'concrete', [[x - W, el(H), Z], [x + W, el(H), Z], [x + W, el(h), z], [x - W, el(h), z]], [0, 0.2, 1], TAN);
      for (const s of [-1, 1]) face(out, 'concrete', [[x + s * W, el(H), back], [x + s * W, el(H), Z], [x + s * W, el(h), z], [x + s * W, el(h), back]], [s, 0, 0], HALL2);
    }
    const nose = pick(detail, [[-W, -5.4], [W, -5.4]], [[-W, -4.6], [0, -7], [W, -4.6]], [[-W, -4.6], [-1.4, -6.5], [1.4, -6.5], [W, -4.6]], [[-W, -4.6], [-1.9, -5.9], [-0.8, -6.8], [0.8, -6.8], [1.9, -5.9], [W, -4.6]]);
    for (let k = 0; k + 1 < nose.length; k++) {
      const [[a, z], [b, Z]] = [nose[k], nose[k + 1]];
      face(out, 'concrete', [[x + a, el(372), z], [x + b, el(372), Z], [x + b, el(399.2), Z], [x + a, el(399.2), z]], [a + b, 0, -1], TAN);
    }
    if (detail) face(out, 'concrete', [[-W, -4.2], ...nose, [W, -4.2]].map(([a, z]) => [x + a, el(399.2), z]), UP, PALE);
  }
}

/** The road over the spillway on open-spandrel arches. */
function bridge(out, detail) {
  const [z0, z1] = [-4.4, 7.6];
  run(out, 'concrete', S0, S1, detail ? [[z0, 399.1], [z0, 401.6], [z0 + 0.35, 401.6], [z0 + 0.35, 400.4], [z1 - 0.35, 400.4, ROAD], [z1 - 0.35, 401.6], [z1, 401.6], [z1, 399.1]] : [[z0, 399], [z0, 400.4], [z1, 400.4, ROAD], [z1, 399]], PALE);
  face(out, 'concrete', [[S0, el(399.1), z0], [S1, el(399.1), z0], [S1, el(399.1), z1], [S0, el(399.1), z1]], DOWN, SHADE);
  if (!detail) return;
  const n = pick(detail, 0, 4, 6, 10),
    [spring, rise, thick] = [394.6, 3.5, 0.95];
  for (const i of range(11)) {
    const [a, b] = clear(i, 2.2);
    const low = (s) => spring + rise * (1 - (2 * s - 1) * (2 * s - 1));
    for (const [z, Z] of [[-4.2, -2.9], [6.1, 7.4]]) {
      for (const k of range(n)) {
        const [s, t] = [k / n, (k + 1) / n],
          [x, X] = [a + (b - a) * s, a + (b - a) * t];
        for (const [q, d] of [[z, -1], [Z, 1]]) face(out, 'concrete', [[x, el(low(s)), q], [X, el(low(t)), q], [X, el(low(t) + thick), q], [x, el(low(s) + thick), q]], [0, 0, d], TAN);
        face(out, 'concrete', [[x, el(low(s)), z], [X, el(low(t)), z], [X, el(low(t)), Z], [x, el(low(s)), Z]], DOWN, SHADE);
        if (detail > 1) face(out, 'concrete', [[x, el(low(s) + thick), z], [X, el(low(t) + thick), z], [X, el(low(t) + thick), Z], [x, el(low(s) + thick), Z]], UP, TAN);
      }
      const posts = pick(detail, 0, 0, 7, 12);
      for (const k of range(posts)) {
        const s = (k + 0.5) / posts,
          x = a + (b - a) * s,
          y = low(s) + thick - 0.1;
        if (y > 398.5) continue;
        const w = detail > 2 ? 0.3 : 0.4;
        for (const [q, d] of [[z + 0.2, -1], [Z - 0.2, 1]]) face(out, 'concrete', [[x - w, el(y), q], [x + w, el(y), q], [x + w, el(399.1), q], [x - w, el(399.1), q]], [0, 0, d], TAN);
        if (detail > 2) for (const e of [-1, 1]) face(out, 'concrete', [[x + e * w, el(y), z + 0.2], [x + e * w, el(y), Z - 0.2], [x + e * w, el(399.1), Z - 0.2], [x + e * w, el(399.1), z + 0.2]], [e, 0, 0], HALL2);
      }
    }
  }
}

/** The wall that keeps the falling water off a power plant. */
function training(out, x0, x1, detail) {
  const all = [[-4.75, 400.4, 370], [8.2, 400.4, 370], [8.2, 394.3, 370], [16, 394.3, 368], [64.4, 329.1, 308], [81, 329.1, 289], [88.5, 329.1, 286]];
  face(out, 'concrete', [[x0, el(370), -4.75], [x1, el(370), -4.75], [x1, el(400.4), -4.75], [x0, el(400.4), -4.75]], [0, 0, -1], TAN);
  for (let i = 0; i + 1 < all.length; i++) {
    const [z, h, l] = all[i],
      [Z, H, L] = all[i + 1];
    if (Z - z > 0.01) for (const [x, d] of [[x0, -1], [x1, 1]]) face(out, 'concrete', [[x, el(l), z], [x, el(L), Z], [x, el(H), Z], [x, el(h), z]], [d, 0, 0], TAN);
    if (i !== 1 || detail) face(out, 'concrete', [[x0, el(h), z], [x1, el(h), z], [x1, el(H), Z], [x0, el(H), Z]], [0, Z - z, h - H], PALE);
  }
}

// ------------------------------------------------------------------------------------- on the crest

function tower(out, x, detail) {
  block(out, 'concrete', x - 4.7, 5.7, x + 4.7, 14.6, el(371), el(411), TAN, { topColor: PALE });
  if (detail > 1) sweep(out, 'concrete', rect(x - 4.7, 5.7, x + 4.7, 14.6), [[0.02, el(410.4)], [0.3, el(410.4)], [0.3, el(411.9)], [-0.1, el(411.9)], [-0.1, el(411)]], PALE);
  if (detail < 3) return;
  for (const F of sides(x, 10.15, 4.7, 4.45)) for (const u of [-2.2, 0, 2.2]) flat(out, 'dark', F, u - 0.35, u + 0.35, el(404.2), el(408.2), 0.05, GLASS);
  const B = facade([x + 4.7, 5.7], [-1, 0]);
  flat(out, 'dark', B, 3.7, 5.7, el(400.4), el(402.8), 0.06, GLASS);
}

/** A gantry crane: a portal of four legs, a platform and a house. `long` is its size across the dam. */
function gantry(out, x, z, y, Y, wide, long, detail) {
  const [a, b, h] = [wide / 2, long / 2, (Y - y) * 0.52];
  if (detail < 2) {
    block(out, 'steel', x - a, z - b, x - a * 0.7, z + b, y, y + h, YELLOW);
    block(out, 'steel', x + a * 0.7, z - b, x + a, z + b, y, y + h, YELLOW);
    return block(out, 'steel', x - a * 0.8, z - b * 0.6, x + a * 0.8, z + b * 0.6, y + h * 0.8, Y, YELLOW, { bottom: true });
  }
  const t = 0.45;
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) {
      const [px, pz] = [x + s * (a - t), z + e * (b - t)];
      block(out, 'steel', px - t, pz - t, px + t, pz + t, y, y + h, YELLOW, { top: false });
      const [qx, qz] = [x + s * a * 0.55, z + e * b * 0.4];
      block(out, 'steel', qx - t * 0.8, qz - t * 0.8, qx + t * 0.8, qz + t * 0.8, y + h, Y - 2.4, YELLOW, { top: false });
    }
    block(out, 'steel', x + s * (a - t) - 0.7, z - b, x + s * (a - t) + 0.7, z + b, y + 0.1, y + 1.3, YELLOW2);
    if (detail > 2) for (const e of [-1, 1]) {
      strut(out, 'steel', [x + s * (a - t), y + 1.3, z - e * (b - t)], [x + s * (a - t), y + h, z], 0.4, YELLOW);
      strut(out, 'steel', [x + s * a * 0.55, y + h + 0.8, z - e * b * 0.4], [x + s * a * 0.55, Y - 2.4, z + e * b * 0.4], 0.35, YELLOW);
    }
  }
  block(out, 'steel', x - a, z - b, x + a, z + b, y + h - 0.6, y + h + 0.5, YELLOW2, { bottom: true });
  block(out, 'steel', x - a * 0.7, z - b * 0.55, x + a * 0.7, z + b * 0.55, Y - 2.6, Y, YELLOW, { bottom: true });
  if (detail > 2) block(out, 'steel', x - a * 0.95, z + b * 0.2, x - a * 0.35, z + b * 0.75, y + h - 3, y + h - 0.6, YELLOW2, { bottom: true });
}

/** The rounded trash rack in front of an intake. */
function intake(out, x, detail) {
  const n = pick(detail, 2, 3, 5, 8),
    r = 6.3,
    p = range(n + 1).map((i) => [x - r * Math.cos((i / n) * Math.PI), -4.6 - 8.2 * Math.sin((i / n) * Math.PI)]);
  for (const i of range(n)) {
    const [[a, z], [b, Z]] = [p[i], p[i + 1]],
      d = [(a + b) / 2 - x, 0, (z + Z) / 2 + 4.6];
    face(out, 'concrete', [[a, el(330), z], [b, el(330), Z], [b, el(394), Z], [a, el(394), z]], d, i % 2 ? TAN : HALL2);
    if (detail < 3) continue;
    const l = Math.hypot(...d),
      o = d.map((v) => (v / l) * 0.06),
      q = (t, h) => [a + (b - a) * t + o[0], el(h), z + (Z - z) * t + o[2]];
    face(out, 'dark', [q(0.24, 378), q(0.76, 378), q(0.76, 392.6), q(0.24, 392.6)], d, HOLE);
  }
  if (detail) face(out, 'concrete', p.map(([a, z]) => [a, el(394), z]), UP, PALE);
  if (detail > 1) face(out, 'concrete', p.map(([a, z]) => [a, el(330), z]), DOWN, SHADE);
}

// ------------------------------------------------------------------------------------- the two older power plants

/** One power plant; x = 0 is its end at the spillway, x grows toward the bank. */
function station(out, detail, control) {
  const [P, L, B, Y] = [34.5, 205.5, 112.5, el(329.1)];
  const F = facade([0, B], [1, 0]);
  const [deck, yard, low] = [el(303.5), el(309.3), el(286)];
  // Hall and the plain block at the spillway's end.
  flat(out, 'concrete', F, P, L, deck, Y, 0, HALL);
  flat(out, 'concrete', F, 0, P, low, Y, 5.5, HALL);
  face(out, 'concrete', [[P, deck, B], [P, deck, B + 5.5], [P, Y, B + 5.5], [P, Y, B]], [1, 0, 0], HALL2);
  face(out, 'concrete', [[0, low, 88], [0, low, B + 5.5], [0, Y, B + 5.5], [0, Y, 88]], [-1, 0, 0], HALL);
  face(out, 'concrete', [[L, low, 88], [L, low, B], [L, Y, B], [L, Y, 88]], [1, 0, 0], HALL);
  face(out, 'concrete', [[0, el(317), 88], [L, el(317), 88], [L, Y, 88], [0, Y, 88]], [0, 0, -1], HALL2);
  const roof = [[0, 88], [0, B + 5.5], [P, B + 5.5], [P, B], [L, B], [L, 88]];
  cap(out, 'roof', roof, Y - (detail > 1 ? 0.3 : 0), ROOF);
  if (detail > 1) sweep(out, 'concrete', roof, [[0, Y - 0.7], [0.3, Y - 0.6], [0.3, Y + 0.35], [-0.35, Y + 0.35], [-0.35, Y - 0.3]], PALE);
  // Rear aisle, transformer deck, draft tube deck.
  run(out, 'concrete', 0, L, [[67.3, 309.3], [81, 309.3, ROAD], [81, 317.5], [88, 317.5, ROOF]], HALL2);
  for (const [x, d] of [[0, -1], [L, 1]]) {
    face(out, 'concrete', [[x, low, 81], [x, low, 88], [x, el(317.5), 88], [x, el(317.5), 81]], [d, 0, 0], HALL2);
    face(out, 'concrete', [[x, low, 67.3], [x, low, 81], [x, yard, 81], [x, yard, 67.3]], [d, 0, 0], HALL2);
  }
  face(out, 'concrete', [[0, low, 67.3], [L, low, 67.3], [L, low, B + 5.5], [0, low, B + 5.5]], DOWN, SHADE);
  const E = L - 4;
  run(out, 'concrete', P, E, [[B, 303.5], [B + 6, 303.5, ROAD], [B + 6, 302.1, PALE], [B + 0.3, 302.1, SHADE]], PALE);
  flat(out, 'dark', F, P, E, low, el(302.1), 0.3, HOLE);
  face(out, 'concrete', [[E, el(302.1), B], [E, el(302.1), B + 6], [E, deck, B + 6], [E, deck, B]], [1, 0, 0], PALE);
  flat(out, 'concrete', F, E, L, low, deck, 0, HALL2);
  block(out, 'concrete', 0, B + 5.4, 43, B + 8.6, low, el(298.4), HALL2, { topColor: PALE });
  const n = pick(detail, 0, 9, 18, 18);
  for (const i of range(n)) {
    const x = P + ((E - P) * (i + 0.5)) / n,
      w = detail > 1 ? 0.95 : 1.4;
    face(out, 'concrete', [[x - w, el(290), B + 0.6], [x + w, el(290), B + 0.6], [x + w, el(302.1), B + 5.4], [x - w, el(302.1), B + 5.4]], [0, -0.3, 1], HALL);
    if (detail > 1) for (const s of [-1, 1]) face(out, 'concrete', [[x + s * w, el(290), B + 0.3], [x + s * w, el(290), B + 0.6], [x + s * w, el(302.1), B + 5.4], [x + s * w, el(302.1), B + 0.3]], [s, 0, 0], SHADE);
  }
  // Ten tall slots of louvred windows over a ledge.
  if (detail) for (const i of range(10)) {
    const u = P + 8.55 + 17.1 * i;
    flat(out, 'dark', F, u - 1.6, u + 1.6, el(313.9), el(325.8), detail > 1 ? 0.06 : 0.2, GLASS);
    if (detail < 3) continue;
    flat(out, 'steel', F, u - 0.12, u + 0.12, el(313.9), el(325.8), 0.11, BAR);
    for (const k of range(5)) flat(out, 'steel', F, u - 1.6, u + 1.6, el(315.9 + k * 2) - 0.1, el(315.9 + k * 2) + 0.1, 0.12, BAR);
    if (i) flat(out, 'concrete', F, u - 8.7, u - 8.4, deck, Y - 0.7, 0.05, HALL2);
  }
  if (detail > 1) stud(out, 'concrete', F, P, L, el(311.5), el(312.6), 0, 0.6, PALE, { bottom: true });
  // Transformers behind the hall and the frames that carry the lines off.
  if (detail > 1) for (const i of range(9)) {
    const u = P + 12 + 18.3 * i;
    block(out, 'steel', u - 3.6, 72, u + 3.6, 76.5, yard, yard + 4.4, UNIT);
    if (detail < 3) continue;
    for (const e of [-6.5, 6.5]) {
      beam(out, 'steel', [u + e, yard, 77.6], [u + e, el(321), 77.6], 0.5, 0.5, STEEL);
      beam(out, 'steel', [u + e, el(321), 77.6], [u + e, el(321.6), 58.2], 0.5, 0.6, STEEL);
    }
    beam(out, 'steel', [u - 6.5, el(321), 77.6], [u + 6.5, el(321), 77.6], 0.5, 0.6, STEEL);
  }
  // The block at the bank's end.
  const [a, b, top] = control;
  block(out, 'concrete', a, 66, b, 97, el(300), el(top), TAN, { topSlot: 'roof', topColor: ROOF });
  if (detail > 1) sweep(out, 'concrete', rect(a, 66, b, 97), [[0, el(top) - 0.6], [0.3, el(top) - 0.5], [0.3, el(top) + 0.4], [-0.3, el(top) + 0.4], [-0.3, el(top)]], PALE);
  if (detail > 2) {
    const G = facade([a, 97], [1, 0]);
    for (const k of [0, 1, 2]) for (const i of range(4)) flat(out, 'dark', G, 2.2 + i * ((b - a - 4) / 4), 2.2 + i * ((b - a - 4) / 4) + 2.4, el(314 + k * 6), el(316.6 + k * 6), 0.05, GLASS);
  }
}

// ------------------------------------------------------------------------------------- the third power plant, x = -u, z = n

const [U0, U1] = [87.5, 424.5],
  FINS = [140, 176, 212, 248, 284.5, 320.5];

function thirdPlant(out, detail) {
  const [head, top] = [el(334), el(335.2)];
  // Folded concrete plates: ridges and valleys run zigzag between the roof and the ground.
  const walls = [[165, 162, 1], [125.2, 128.5, -1]];
  for (const [zf, zh, s] of walls) {
    const foot = el(s > 0 ? 309.3 : 306);
    const [zv, zm, mid] = [zf - s * 1.7, zf - s * 0.55, el(326.4)];
    if (!detail) {
      face(out, 'concrete', [[-U1, foot, zf], [-U0, foot, zf], [-U0, head, zh], [-U1, head, zh]], [0, 0.1, s], PLATE);
      continue;
    }
    const n = 19,
      p = (U1 - U0) / n,
      X = (k) => -U1 + p * k;
    const put = (q, d, c) => face(out, 'concrete', q, [d[0], d[1], s], c);
    for (const i of range(n)) {
      const x = X(i),
        // Tops at 0, .4, 1 of a bay, feet at .04-.96 and round the bay line.
        T = [[x, head, zh], [x + p * 0.4, head, zh], [x + p, head, zh]],
        A = [x + p * 0.2, mid, zm],
        C = [x + p * 0.7, mid, zm],
        a = [x - p * 0.24, foot, zf],
        b = [x + p * 0.64, foot, zf],
        c = [x + p * 0.76, foot, zf];
      const v = (q) => [q[0], q[1], zv];
      // The wedge that stands on a wide foot.
      const [l, r] = [i ? a : [x, foot, zf], b];
      put([T[0], T[1], A], [0, 1], PLATE2);
      put([l, r, A], [0, 0.1], PLATE);
      put([T[0], v(l), A], [-1, 0], PLATE3);
      put([T[1], v(r), A], [1, 0], PLATE2);
      put([v(l), l, A], [-1, 0], PLATE3);
      put([v(r), r, A], [1, 0], PLATE2);
      // The wedge that hangs from a wide head.
      put([T[1], T[2], C], [0, 1], PLATE2);
      put([v(b), v(c), C], [0, 0.1], PLATE3);
      put([T[1], v(b), C], [-1, 0], PLATE3);
      put([T[2], v(c), C], [1, 0], PLATE2);
      if (i < n - 1) continue;
      // Half a wedge at the south end.
      const [e, m] = [[x + p, foot, zf], [x + p, mid, zm]];
      put([c, e, m], [0, 0.1], PLATE);
      put([v(c), c, m], [-1, 0], PLATE3);
      put([T[2], v(c), m], [-1, 0], PLATE3);
    }
  }
  run(out, 'concrete', -U1, -U0, [[180.9, 286], [163, 286], [163, 306], [125.2, 306]], SHADE);
  if (detail) {
    run(out, 'concrete', -U1, -U0, [[128.2, 334], [128.2, 335.2], [128.8, 335.2], [128.8, 334.8], [161.7, 334.8, ROOF2], [161.7, 335.2], [162.3, 335.2], [162.3, 334]], PLATE2);
  } else face(out, 'roof', [[-U1, head, 128.5], [-U0, head, 128.5], [-U0, head, 162], [-U1, head, 162]], UP, ROOF2);
  for (const [x, d] of [[-U1, -1], [-U0, 1]]) {
    const q = (k, z, h) => [x + d * k, h, z];
    face(out, 'concrete', [q(0, 125.2, el(306)), q(0, 165, el(306)), q(0, 165, el(309.3)), q(0, 162.3, top), q(0, 128.2, top)], [d, 0, 0], PLATE);
    face(out, 'dark', [q(0.15, 128.2, el(310)), q(0.15, 162, el(310)), q(0.15, 160.2, el(332.8)), q(0.15, 130, el(332.8))], [d, 0, 0], GLASS);
    if (detail < 2) continue;
    for (const h of [316, 322.4, 324.2]) face(out, 'steel', [q(0.25, 129, el(h)), q(0.25, 161.2, el(h)), q(0.25, 161.2, el(h) + 0.4), q(0.25, 129, el(h) + 0.4)], [d, 0, 0], BAR);
    face(out, 'concrete', [q(0.3, 141, el(310)), q(0.3, 147.6, el(310)), q(0.3, 149, el(320)), q(0.3, 139.6, el(320))], [d, 0, 0], HALL2);
  }
  if (detail > 2) for (const i of range(19)) lathe(out, 'steel', [-U1 + 8.9 + 17.74 * i, 157.6], [[el(334.7), 1.5, 1.5], [el(335.9), 1.4, 1.4]], 8, STEEL);
  // Visitors' balcony and its bridge to the lift.
  if (detail) {
    const [a, b] = [-202, -163];
    run(out, 'concrete', a, b, [[163, 330.4], [177, 330.4, ROAD], [177, 328.9, PALE], [170.5, 327.2, SHADE], [163, 327.2, SHADE]], PALE);
    for (const [x, d] of [[a, -1], [b, 1]]) face(out, 'concrete', [[x, el(330.4), 162.6], [x, el(330.4), 177], [x, el(328.9), 177], [x, el(327.2), 170.5], [x, el(327.2), 163]], [d, 0, 0], PALE);
    if (detail > 1) {
      for (const x of [-192, -174]) block(out, 'concrete', x - 2.2, 164.5, x + 2.2, 169, el(330.4), el(333.4), TAN, { topSlot: 'roof', topColor: ROOF2 });
      run(out, 'concrete', a, b, [[176.6, 330.4], [176.6, 331.5], [177, 331.5], [177, 330.4]], PALE);
    }
  }
  quay(out, detail);
  for (const u of FINS) penstock(out, u, detail);
  lift(out, detail);
}

/** River deck, quay walls and the dark tailrace openings under them. */
function quay(out, detail) {
  const [top, low, e] = [el(309.35), el(286), 180.9];
  const [a, b] = [-441, -85.2];
  face(out, 'concrete', [[a, top, 163], [b, top, 163], [b, top, e], [a, top, e]], UP, ROAD);
  face(out, 'concrete', [[a, low, e], [b, low, e], [b, top, e], [a, top, e]], [0, 0, 1], HALL);
  face(out, 'concrete', [[a, low, 163], [a, low, e], [a, top, e], [a, top, 163]], [-1, 0, 0], HALL2);
  if (!detail) return;
  run(out, 'concrete', a, b, [[e - 0.5, 309.35], [e - 0.5, 310.1], [e, 310.1], [e, 309.35]], PALE);
  const F = facade([-412, e], [1, 0]),
    n = 18,
    w = 300 / n;
  if (detail < 2) flat(out, 'dark', F, 0, 300, low, el(297), 0.25, HOLE);
  else for (const i of range(n)) flat(out, 'dark', F, i * w + 0.9, (i + 1) * w - 0.9, low, el(297), 0.08, HOLE);
  if (detail < 3) return;
  for (const i of range(21)) flat(out, 'concrete', F, i * 17.74 - 29.5, i * 17.74 - 29.2, el(297), el(309.3), 0.05, HALL2);
  flat(out, 'concrete', F, -29, 326.5, el(303.2), el(303.5), 0.05, HALL2);
}

/** A penstock's concrete casing down the rock. */
function penstock(out, u, detail) {
  const all = [[26, 357.5], [34.5, 355], [41, 354.1], [50, 350.5], [61, 346], [76, 332.1], [90, 319], [97, 308.5]];
  const line = pick(detail, [all[0], all[4], all[7]], [all[0], all[2], all[4], all[7]], all.filter((_, i) => i !== 1 && i !== 3), all);
  const cut = pick(detail, [[-6.4, -9], [-5, -0.5], [5, -0.5], [6.4, -9]], [[-6.8, -9], [-6.8, -2.8], [-3, 0], [3, 0], [6.8, -2.8], [6.8, -9]], [[-6.8, -9], [-6.8, -2.8], [-3, 0], [3, 0], [6.8, -2.8], [6.8, -9]], [[-6.8, -9], [-6.8, -2.8], [-5, -1.3], [-3, 0], [3, 0], [5, -1.3], [6.8, -2.8], [6.8, -9]]);
  const row = ([z, h]) => cut.map(([x, y]) => [-u + x, el(h) + y, z]);
  for (let i = 0; i + 1 < line.length; i++)
    skin(out, 'concrete', row(line[i]), row(line[i + 1]), (k) => [cut[k][0] + cut[k + 1][0], 4, 0], (k) => (cut[k][0] + cut[k + 1][0] > 0.1 ? NEW[1] : Math.abs(cut[k][0] + cut[k + 1][0]) < 0.1 ? PLATE : PLATE3));
}

/** The incline lift from the crest to the plant. */
function lift(out, detail) {
  block(out, 'concrete', -186, 7.4, -165, 17, el(396.6), el(404), PLATE, { bottom: true, topSlot: 'roof', topColor: ROOF });
  const [a, b] = [-178, -174],
    y = (n) => 378.3 - 1.01 * (n - 34.5);
  const [p, q] = [[15, y(15)], [80, y(80)]];
  const d = 3.4;
  face(out, 'concrete', [[a, el(p[1]), p[0]], [b, el(p[1]), p[0]], [b, el(q[1]), q[0]], [a, el(q[1]), q[0]]], UP, PLATE2);
  for (const [x, s] of [[a, -1], [b, 1]]) face(out, 'concrete', [[x, el(p[1]), p[0]], [x, el(q[1]), q[0]], [x, el(q[1] - d), q[0]], [x, el(p[1] - d), p[0]]], [s, 0, 0], PLATE);
  face(out, 'concrete', [[a, el(p[1] - d), p[0]], [b, el(p[1] - d), p[0]], [b, el(q[1] - d), q[0]], [a, el(q[1] - d), q[0]]], DOWN, SHADE);
  block(out, 'concrete', -199, 72, -172, 88, el(316), el(335.3), PLATE, { topSlot: 'roof', topColor: ROOF });
  if (!detail) return;
  block(out, 'concrete', -187.5, 87.5, -182.5, 129, el(327.6), el(331), PLATE, { bottom: true, topSlot: 'roof', topColor: ROOF });
  if (detail < 2) return;
  const F = facade([-199, 88], [1, 0]),
    G = facade([-186, 17], [1, 0]);
  flat(out, 'dark', F, 0.8, 10.6, el(331.2), el(334.4), 0.06, GLASS);
  flat(out, 'dark', G, 1, 20, el(400), el(403), 0.06, GLASS);
  for (const [x, s] of [[-187.5, -1], [-182.5, 1]]) face(out, 'dark', [[x + s * 0.06, el(328.9), 89], [x + s * 0.06, el(328.9), 124.6], [x + s * 0.06, el(330.3), 124.6], [x + s * 0.06, el(330.3), 89]], [s, 0, 0], GLASS);
  if (detail < 3) return;
  for (const x of [a + 0.7, b - 0.7]) strut(out, 'steel', [x, el(p[1]) + 0.2, p[0]], [x, el(q[1]) + 0.2, q[0]], 0.3, BAR);
}

// ------------------------------------------------------------------------------------- the whole

const O = [-489.1, 0];

/** The forebay dam: x = -u, z = n. */
function forebay(out, detail) {
  const [end, start] = [-352, -16.4];
  const body = (z) => (z > 9.75 ? 0.4888 * z : start);
  crest(out, end, start, -8, 9.7, 300, 385.9, detail, PLATE);
  run(out, 'concrete', end, body, [[9.7, 385.9], [21.5, slope2(21.5), NEW[1]]], NEW[1]);
  weathered(out, end, body, slope2, 21.5, 46, 18.15, detail, NEW, JOINT2);
  const D = [-1, 0, 0];
  run(out, 'concrete', end, body(46), [[46, 329.5], [46, 300]], SHADE);
  face(out, 'concrete', [[end, el(300), -8], [start, el(300), -8], [body(46), el(300), 46], [end, el(300), 46]], DOWN, SHADE);
  face(out, 'concrete', [[end, el(300), -8], [end, el(300), 9.7], [end, el(400.4), 9.7], [end, el(400.4), -8]], D, PLATE);
  face(out, 'concrete', [[end, el(300), 9.7], [end, el(300), 46], [end, el(329.5), 46], [end, el(367.4), 21.5], [end, el(385.9), 9.7]], D, NEW[0]);
  if (detail > 2) {
    const F = facade([end, 9.7], [1, 0]),
      n = 18;
    for (const i of range(n)) if (i) flat(out, 'concrete', F, i * 18.15 + 9, i * 18.15 + 9.3, el(386), el(399.2), 0.05, JOINT2);
    const B = facade([start, -8], [-1, 0]);
    for (const u of FINS) for (const s of [-4.2, 4.2]) flat(out, 'dark', B, u + start + s - 1.6, u + start + s + 1.6, el(340), el(398.4), 0.06, HOLE);
  }
  if (detail) gantry(out, -294, -1, el(400.4), el(418), 11, 13.5, detail);
  if (detail > 1) gantry(out, -196, 172.6, el(309.35), el(325.6), 9, 9, detail);
  thirdPlant(out, detail);
}

/** The corner where both dams meet: road, outer walls and the chamfered inner wall. */
function corner(out, detail) {
  const R = 400.4;
  const [far, near] = [[-503.5, 11.2], [-487.6, 19]];
  cap(out, 'concrete', [[-466.5, -4.6], [-505.5, -4.6], far, near, [-466.5, 8.2]], el(R), ROAD);
  const wall = (p, q, y, Y, dir, color, slot = 'concrete') => face(out, slot, [[p[0], el(y), p[1]], [q[0], el(y), q[1]], [q[0], el(Y), q[1]], [p[0], el(Y), p[1]]], dir, color);
  const top = detail ? 401.7 : R;
  wall([-466.5, -4.6], [-505.5, -4.6], 292, top, [0, 0, -1], TAN);
  wall([-505.5, -4.6], far, 292, top, [-1, 0, 0], TAN);
  const [a, b, v] = [[-466.5, 8.2], near, [-479.4, 14.8]];
  const lower = [[a[0], el(385), a[1]], [v[0], el(372), v[1]], [b[0], el(385), b[1]]];
  face(out, 'concrete', [...lower, [b[0], el(top), b[1]], [a[0], el(top), a[1]]], [1, 0, 1], TAN);
  if (!detail) return;
  // Parapets seen from the road.
  wall([-466.5, -4.2], [-505.1, -4.2], R, top, [0, 0, 1], PALE);
  wall([-505.1, -4.2], [-503.1, 11.4], R, top, [1, 0, 0], PALE);
  wall([-466.7, 7.8], [-487.8, 18.6], R, top, [-1, 0, -1], PALE);
  const flatTop = (p, q, P, Q) => face(out, 'concrete', [p, q, Q, P].map(([x, z]) => [x, el(top), z]), UP, PALE);
  flatTop([-466.5, -4.6], [-505.5, -4.6], [-466.5, -4.2], [-505.1, -4.2]);
  flatTop([-505.5, -4.6], far, [-505.1, -4.2], [-503.1, 11.4]);
  flatTop([-466.5, 8.2], near, [-466.7, 7.8], [-487.8, 18.6]);
}

function build(out, detail) {
  const [W0, W1, E0, E1] = [S1, 684, -466.5, S0];
  const inner = (z) => (z > 8.25 ? -489.1 - 0.4888 * z : E0);
  crest(out, E0, E1, -4.6, 8.2, 292, 385, detail, TAN);
  crest(out, W0, W1, -4.6, 8.2, 292, 385, detail, TAN);
  for (const [a, b] of [[inner, E1], [W0, W1]]) {
    run(out, 'concrete', a, b, [[8.2, 385], [11.5, 381]], WET[1]);
    weathered(out, a, b, slope, 11.5, 84, 15.24, detail, WET, JOINT, { stains: true });
    run(out, 'concrete', a, b, [[84, 290], [88, 285]], WET[1]);
  }
  face(out, 'concrete', [[W1, el(360), -4.6], [W1, el(360), 8.2], [W1, el(400.4), 8.2], [W1, el(400.4), -4.6]], [1, 0, 0], TAN);
  face(out, 'concrete', [[W1, el(290), 8.2], [W1, el(290), 84], [W1, el(381), 11.5], [W1, el(385), 8.2]], [1, 0, 0], WET[1]);
  // Undersides, deep in the ground.
  for (const [a, b] of [[inner, S0], [S0, S1], [S1, W1]]) face(out, 'concrete', [[at(a, -4.6), -5, -4.6], [b, -5, -4.6], [b, -5, 88], [at(a, 88), -5, 88]], DOWN, SHADE);
  corner(out, detail);
  spillway(out, detail);
  training(out, -174.5, -171.3, detail);
  training(out, 329.6, 334, detail);
  for (const x of [-389.7, -176.5, 336, 551]) tower(out, x, detail);
  if (detail) for (const x of [-326.5, 515.8]) gantry(out, x, -1.2, el(400.4), el(420.8), 10.6, 13.2, detail);
  if (detail) for (const x of [-344.7, -325.4, -305.3, -285.3, -266, -246.4, -226.7, -207, -187, 349, 369, 388.9, 409, 428.7, 448.4, 468.2, 487.7, 507.2]) intake(out, x, detail);
  station(placed(out, { x: -170.5, flip: true }), detail, [206, 224.5, 334.5]);
  station(placed(out, { x: 331 }), detail, [205.5, 231, 334.6]);
  // The yard's quay between the right power plant and the third.
  const [top, low] = [el(309.35), el(286)];
  const edge = [[-371, 113], [-371, 118.5], [-364, 139], [-364, 156]];
  cap(out, 'concrete', [...edge, [-381, 150.5], [-392, 139], [-392, 113]], top, ROAD);
  for (let i = 0; i + 1 < edge.length; i++) face(out, 'concrete', [[edge[i][0], low, edge[i][1]], [edge[i + 1][0], low, edge[i + 1][1]], [edge[i + 1][0], top, edge[i + 1][1]], [edge[i][0], top, edge[i][1]]], [1, 0, 0], HALL);
  forebay(placed(out, { x: O[0], z: O[1], turn: 63.95 }), detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['dark'] });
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
