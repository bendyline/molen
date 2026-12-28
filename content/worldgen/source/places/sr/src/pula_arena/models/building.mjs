/**
 * Pula Arena (Istria, Croatia): the Roman amphitheatre of the first century as its ruin stands, a complete elliptical
 * ring of limestone 132.45 by 105.10 m and up to 32.45 m high, cut through by two arcades and a storey of square
 * windows, with four projecting stair towers. Of the inside there remain the arena, relaid stone benches and a grass
 * slope on the hill side and the stumps of the substructures on the sea side.
 *
 * Frame (footprint.json): the middle of the ellipse is the origin, −Z runs along its long axis to the north
 * (14.5 degrees east of true north) and +X points up the hill, to the east. Y = 0 is the paving inside the lower arcade.
 * Bays are numbered 0–71 from the middle of the west (sea) side by way of the north; `Q(i, d)` is the point of the
 * ring at bay i, d metres in from the outer face. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  quad4,
  rgb,
  tower,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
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
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  dressed: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};
const A = 66.225,
  B = 52.55,
  BAYS = 72,
  THICK = 1.95;
const STONE = [rgb('cbbfa4'), rgb('c3b698'), rgb('d3c8af'), rgb('bbb098'), rgb('c8bca3')],
  GREY = [rgb('b9b1a0'), rgb('afa797'), rgb('c0b8a6'), rgb('a8a192')],
  WHITE = [rgb('e3dfd3'), rgb('dcd7c9'), rgb('e8e4da')],
  STAIN = [rgb('b5a07e'), rgb('ab9674'), rgb('bba888')],
  TRIM = rgb('c2b8a2'),
  RUBBLE = rgb('b3a78d'),
  RUBBLE_TOP = rgb('9c9484'),
  BENCH = rgb('b9b2a2'),
  BENCH_2 = rgb('aca594'),
  GRAVEL = rgb('d8d1c0'),
  PAVE = rgb('cbc1ab'),
  GRASS = rgb('8c855c'),
  GRASS_2 = rgb('858052'),
  GRASS_3 = rgb('93895e'),
  EARTH = rgb('9c8462'),
  SHADE = rgb('6d6656'),
  DEEP = rgb('34302a'),
  DOOR = rgb('4b392e');
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (t) => Math.max(0, Math.min(1, t));
const wrap72 = (i) => ((i % BAYS) + BAYS) % BAYS;
/** A bay number between −36 and 36, 0 the middle of the west side. */
const side = (i) => (wrap72(i + 36) % BAYS) - 36;
const hash = (a, b = 0, c = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const along = (points, x) => {
  if (x <= points[0][0]) return points[0][1];
  for (let k = 1; k < points.length; k++) {
    const [a, y] = points[k - 1],
      [b, Y] = points[k];
    if (x <= b) return lerp(y, Y, (x - a) / (b - a));
  }
  return points.at(-1)[1];
};
/** The angle of the ellipse at each bay: the bays are equal in arc length. */
const ANGLE = (() => {
  const n = 2880,
    sum = [0];
  for (let k = 0; k < n; k++) {
    const u = ((k + 0.5) / n) * Math.PI * 2;
    sum.push(sum[k] + Math.sqrt((B * Math.sin(u)) ** 2 + (A * Math.cos(u)) ** 2));
  }
  return (i) => {
    const s = (wrap72(i) / BAYS) * sum[n];
    let lo = 0,
      hi = n;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (sum[m] <= s) lo = m;
      else hi = m;
    }
    return ((lo + (s - sum[lo]) / (sum[hi] - sum[lo])) / n) * Math.PI * 2;
  };
})();
export function Q(i, d) {
  const u = ANGLE(i),
    x = -B * Math.cos(u),
    z = -A * Math.sin(u),
    nx = x / (B * B),
    nz = z / (A * A),
    l = Math.sqrt(nx * nx + nz * nz);
  return [x - (nx / l) * d, z - (nz / l) * d];
}
/** A point of the inside: f = 0 on the edge of the arena, 1 at the inner face of the ring. */
function inside(i, f) {
  const u = ANGLE(i),
    [x, z] = Q(i, THICK);
  return [lerp(-20.83 * Math.cos(u), x, f), lerp(-33.98 * Math.sin(u), z, f)];
}
/** Ground outside the ring by bay, over the paving inside: the street on the sea side, the road on the hill side. */
export const GROUND = [
  [-36, 7.8],
  [-28, 7.7],
  [-26, 7.6],
  [-24, 7.2],
  [-22, 6],
  [-20, 4],
  [-18, 1.5],
  [-16, 0],
  [-14, -0.4],
  [-12, -0.9],
  [-10, -2],
  [-8, -4.6],
  [-6.5, -5.8],
  [-4, -5.6],
  [0, -4.9],
  [4, -4.2],
  [7.5, -3.3],
  [10, -1.5],
  [13, -0.3],
  [16, 0.9],
  [18, 3.8],
  [20, 7],
  [22, 7.6],
  [28, 7.7],
  [36, 7.8],
];
export const ground = (i) => along(GROUND, side(i));
// At the ends of the ellipse the exterior street climbs while the inner paving
// remains at zero. Carry both faces of the podium below the lower surface.
function ringFoot(i, halfWidth) {
  const street = Math.min(ground(i - halfWidth), ground(i + halfWidth));
  const end = Math.abs(Math.abs(side(i)) - 18) <= 2 + halfWidth;
  return (end ? Math.min(0, street) : street) - 2.4;
}
/** Stair towers by their first bay; `ragged` is the front of the attic seen from outside, from the higher bay to the lower. */
const TOWERS = [
  {
    bay: 7,
    tone: WHITE,
    low: WHITE,
    ragged: [
      [0, 0.32, 24.2],
      [0.32, 0.62, 23.4, 2],
      [0.62, 0.8, 22],
      [0.8, 1, 20.6],
    ],
    returns: [24.2, 20.6],
  },
  { bay: 28, tone: GREY, low: GREY, ragged: [[0, 1, 18.9]], returns: [18.9, 18.9] },
  { bay: 43, tone: GREY, low: GREY, ragged: [[0, 1, 19.1]], returns: [19.1, 19.1] },
  {
    bay: 64,
    tone: STONE,
    low: STAIN,
    ragged: [
      [0, 0.23, 20.9],
      [0.23, 0.34, 22.9],
      [0.34, 0.74, 23.7, 3],
      [0.74, 0.83, 25.5],
      [0.83, 1, 24.6],
    ],
    returns: [20.4, 24.6],
  },
];
const towerAt = (i) => TOWERS.find((t) => i === t.bay || i === t.bay + 1);
/** Tops of the window storey that are not whole: [height] without a cornice; whole bays reach 24.8 m with theirs. */
const BROKEN = {
  7: 24.2, 8: 22.9, 9: 19.2, 25: 24, 26: 24, 27: 23.3, 28: 24.4, 29: 24.4, 30: 23.4,
  37: 24, 38: 23.8, 39: 24, 40: 24, 41: 23.9, 42: 23.2, 43: 24, 44: 21.4, 45: 18.6, 46: 23.9,
  64: 23.9, 65: 23.6, 66: 22.8, 67: 24,
};
/** Gutter stones left standing on the cornice, in bays. */
const STONES = [
  [-2.8, -2.1], [-1.7, -1.2], [-0.8, 1.8], [2.25, 2.75], [3.1, 5.9], [10.6, 13.4], [14.2, 14.8], [15.6, 18.9], [19.6, 21.2],
  [31.6, 33.1], [34, 34.6], [47.6, 48.1], [49.2, 51.7], [52.6, 53.2], [54.3, 58.8], [59.6, 62.4],
];
const tint = (set, i, k) => set[Math.floor(hash(i, k) * set.length) % set.length];
function tone(i, k) {
  const s = side(i),
    b = wrap72(i);
  if (b >= 6 && b <= 9 && k > 0) return tint(WHITE, i, k);
  return tint(s > 10 || s < -30 ? GREY : STONE, i, k);
}

/** A flat stretch of the ring: `at(u, d)` runs across one bay, u from 0 to 1, d inward from the outer face. */
const bay = (i, w = 1) => {
  const a = i - w / 2,
    b = i + w / 2;
  return (u, d) => {
    const p = Q(a, d),
      q = Q(b, d);
    return [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
  };
};
const v3 = ([x, z], y) => [x, y, z];
/** A stretch of wall between two depths with one opening cut through it (or a blind one with a back). */
function panel(out, slot, at, { y, Y, d0, d1, hole, color, back = color, top = true, bottom = false, inner = true }) {
  const p = (u, h, d) => v3(at(u, d), h);
  const [ox, oz] = at(0.5, d0),
    [ix, iz] = at(0.5, d1),
    o = [ox - ix, 0, oz - iz],
    n = [-o[0], 0, -o[2]],
    [ax, az] = at(0, d0),
    [bx, bz] = at(1, d0),
    t = [bx - ax, 0, bz - az],
    r = [-t[0], 0, -t[2]];
  const skins = [[d0, o, color]];
  if (inner) skins.push([d1, n, color]);
  let path = [];
  if (hole) {
    const { a, b, spring, rise = 0, steps = 0 } = hole,
      c = (a + b) / 2,
      w = (b - a) / 2;
    path = steps
      ? Array.from({ length: steps + 1 }, (_, k) => [c - w * Math.cos((Math.PI * k) / steps), spring + rise * Math.sin((Math.PI * k) / steps)])
      : [[a, spring], [b, spring]];
  }
  for (const [d, dir, tone] of skins) {
    const q = (u, v, h, H) => face(out, slot, [p(u, h, d), p(v, h, d), p(v, H, d), p(u, H, d)], dir, tone);
    if (!hole) {
      q(0, 1, y, Y);
      continue;
    }
    q(0, hole.a, y, Y);
    q(hole.b, 1, y, Y);
    if (hole.sill > y) q(hole.a, hole.b, y, hole.sill);
    for (let k = 0; k + 1 < path.length; k++) {
      const [u, h] = path[k],
        [v, H] = path[k + 1];
      face(out, slot, [p(u, h, d), p(v, H, d), p(v, Y, d), p(u, Y, d)], dir, tone);
    }
  }
  if (hole) {
    const e = hole.recess ? d0 + hole.recess : d1,
      jamb = hole.jamb ?? back;
    face(out, slot, [p(hole.a, hole.sill, d0), p(hole.a, hole.sill, e), p(hole.a, hole.spring, e), p(hole.a, hole.spring, d0)], t, jamb);
    face(out, slot, [p(hole.b, hole.sill, d0), p(hole.b, hole.sill, e), p(hole.b, hole.spring, e), p(hole.b, hole.spring, d0)], r, jamb);
    face(out, slot, [p(hole.a, hole.sill, d0), p(hole.b, hole.sill, d0), p(hole.b, hole.sill, e), p(hole.a, hole.sill, e)], UP, jamb);
    for (let k = 0; k + 1 < path.length; k++) {
      const [u, h] = path[k],
        [v, H] = path[k + 1],
        m = (u + v) / 2 - (hole.a + hole.b) / 2;
      face(out, slot, [p(u, h, d0), p(v, H, d0), p(v, H, e), p(u, h, e)], [-t[0] * m * 4, -1, -t[2] * m * 4], jamb);
    }
    if (hole.recess) {
      face(out, slot, [p(hole.a, hole.sill, e), p(hole.b, hole.sill, e), p(hole.b, hole.spring, e), p(hole.a, hole.spring, e)], o, back);
      if (hole.steps) face(out, 'dark', path.map(([u, h]) => p(u, h, e)), o, DEEP);
    }
  }
  if (top) face(out, slot, [p(0, Y, d0), p(1, Y, d0), p(1, Y, d1), p(0, Y, d1)], UP, color);
  if (bottom) face(out, slot, [p(0, y, d0), p(1, y, d0), p(1, y, d1), p(0, y, d1)], DOWN, color);
}
/** A stone of the ring between two bays, two depths and two heights; the faces that touch nothing. */
function stone(out, slot, i0, i1, d0, d1, y, Y, color, { bottom = true, back = true, ends = true, top = true } = {}) {
  const [a, b, c, e] = [Q(i0, d0), Q(i1, d0), Q(i1, d1), Q(i0, d1)],
    o = [a[0] - e[0], 0, a[1] - e[1]],
    t = [b[0] - a[0], 0, b[1] - a[1]];
  const wall = (p, q, dir) => face(out, slot, [v3(p, y), v3(q, y), v3(q, Y), v3(p, Y)], dir, color);
  wall(a, b, o);
  if (back) wall(c, e, [-o[0], 0, -o[2]]);
  if (ends) {
    wall(b, c, t);
    wall(e, a, [-t[0], 0, -t[2]]);
  }
  if (top) face(out, slot, [a, b, c, e].map((p) => v3(p, Y)), UP, color);
  if (bottom) face(out, slot, [a, b, c, e].map((p) => v3(p, y)), DOWN, color);
}
/** A moulding that runs along the ring from half-bay to half-bay: profile [d, y] from bottom to top. */
function moulding(out, i0, i1, profile, color) {
  for (let i = i0; i < i1 - 1e-6; i++) {
    const p = Q(i, 0),
      q = Q(i, 1),
      o = [p[0] - q[0], p[1] - q[1]];
    for (let k = 0; k + 1 < profile.length; k++) {
      const [d, y] = profile[k],
        [e, Y] = profile[k + 1];
      const up = d === e ? 0 : (e - d) / Math.max(1e-6, Y - y);
      face(out, 'dressed', [v3(Q(i, d), y), v3(Q(i + 1, d), y), v3(Q(i + 1, e), Y), v3(Q(i, e), Y)], [o[0], up, o[1]], color);
    }
  }
}
function mouldingEnd(out, i, sign, profile, color) {
  const p = Q(i, 0),
    q = Q(i + 0.02 * sign, 0),
    dir = [q[0] - p[0], 0, q[1] - p[1]];
  const back = Math.max(...profile.map(([d]) => d));
  for (let k = 0; k + 1 < profile.length; k++) {
    const [d, y] = profile[k],
      [e, Y] = profile[k + 1];
    if (Y > y) face(out, 'dressed', [v3(Q(i, d), y), v3(Q(i, back), y), v3(Q(i, back), Y), v3(Q(i, e), Y)].filter((v, n, all) => n === 0 || Math.abs(v[0] - all[n - 1][0]) + Math.abs(v[1] - all[n - 1][1]) + Math.abs(v[2] - all[n - 1][2]) > 1e-6), dir, color);
  }
}
/** The ring of voussoirs round an arch, proud of the wall. */
function voussoirs(out, at, hole, width, d, color) {
  const [ax, az] = at(0, 0),
    [bx, bz] = at(1, 0),
    len = Math.sqrt((bx - ax) ** 2 + (bz - az) ** 2),
    c = (hole.a + hole.b) / 2,
    w = (hole.b - hole.a) / 2,
    n = hole.steps,
    [ox, oz] = at(0.5, 0),
    [ix, iz] = at(0.5, 1),
    o = [ox - ix, 0, oz - iz];
  const pt = (k, more) => {
    const g = (Math.PI * k) / n;
    return [c - (w + more / len) * Math.cos(g), hole.spring + (hole.rise + more) * Math.sin(g), -Math.cos(g), Math.sin(g)];
  };
  for (let k = 0; k < n; k++) {
    const [a, b, e, f] = [pt(k, 0), pt(k + 1, 0), pt(k + 1, width), pt(k, width)],
      p = ([u, y], q) => v3(at(u, q), y),
      m = [(e[2] + f[2]) / 2, (e[3] + f[3]) / 2],
      dir = [(m[0] * (bx - ax)) / len, m[1], (m[0] * (bz - az)) / len];
    face(out, 'dressed', [p(a, -d), p(b, -d), p(e, -d), p(f, -d)], o, color);
    face(out, 'dressed', [p(f, -d), p(e, -d), p(e, 0), p(f, 0)], dir, color);
    face(out, 'dressed', [p(a, -d), p(b, -d), p(b, 0), p(a, 0)], dir.map((v) => -v), color);
  }
}

const LOWER = { a: 0.205, b: 0.795, sill: 1, spring: 4.4, rise: 1.53 },
  UPPER = { a: 0.165, b: 0.835, sill: 8.6, spring: 13.6, rise: 1.72 },
  GATE = { a: 0.115, b: 0.885, sill: 0, spring: 4.3, rise: 2 };
const CORNICE_1 = [[0, 7.4], [-0.12, 7.45], [-0.12, 7.75], [-0.42, 7.95], [-0.42, 8.25], [0.1, 8.4]],
  CORNICE_2 = [[0.1, 17], [-0.15, 17.1], [-0.2, 17.5], [-0.65, 17.75], [-0.65, 18], [0.4, 18.2]],
  CORNICE_3 = [[0.35, 23.7], [0.2, 23.8], [-0.2, 24.2], [-0.2, 24.6], [0.35, 24.8]];

function ring(out, detail) {
  const steps = pick(detail, 0, 0, 5, 12);
  for (let i = 0; i < BAYS; i++) {
    const s = side(i),
      tower = towerAt(i),
      at = bay(i),
      foot = ringFoot(i, 0.5),
      open = Math.abs(s) <= 18,
      axis = Math.abs(s) === 18;
    if (detail === 1) {
      const c = tone(i, 1),
        c2 = tone(i, 2),
        [ox, oz] = at(0.5, 0),
        [ix, iz] = at(0.5, 1),
        o = [ox - ix, 0, oz - iz],
        q = (a, b, y, Y, d, dir, slot, color) => face(out, slot, [v3(at(a, d), y), v3(at(b, d), y), v3(at(b, d), Y), v3(at(a, d), Y)], dir, color),
        n = o.map((v) => -v);
      if (!tower) q(0, 1, foot, 8.6, 0, o, 'stone', c);
      q(0, 1, open || tower ? foot : 6.5, 8.6, THICK, n, 'stone', c);
      face(out, 'stone', [v3(at(0, tower ? OUT : 0), foot), v3(at(1, tower ? OUT : 0), foot), v3(at(1, THICK), open || tower ? foot : 6.5), v3(at(0, THICK), open || tower ? foot : 6.5)], DOWN, c);
      if (open) {
        if (!tower) q(0.2, 0.8, 1, 5.7, -0.12, o, 'dark', SHADE);
        q(0.2, 0.8, 0.9, 5.7, THICK + 0.12, n, 'dark', SHADE);
      }
      const H = BROKEN[i] ?? 24.9;
      if (tower) {
        q(0, 1, 8.6, H, THICK, n, 'stone', c2);
        q(0, 1, 18, H, 0, o, 'stone', c2);
        face(out, 'stone', [v3(at(0, 0), H), v3(at(1, 0), H), v3(at(1, THICK), H), v3(at(0, THICK), H)], UP, c2);
        continue;
      }
      panel(out, 'stone', at, { y: 8.6, Y: H, d0: 0, d1: THICK, color: c2, hole: { a: 0.165, b: 0.835, sill: 8.6, spring: 14.9 } });
      if (H > 22.5) {
        q(0.3, 0.7, 19.2, 21.9, -0.12, o, 'dark', SHADE);
        q(0.3, 0.7, 19.2, 21.9, THICK + 0.12, n, 'dark', SHADE);
      }
      continue;
    }
    // Podium and lower arcade.
    const c1 = tone(i, 1);
    if (open)
      panel(out, 'stone', at, {
        y: foot, Y: 8.4, d0: 0, d1: THICK, color: c1, top: false, bottom: true,
        hole: { ...(axis ? GATE : { ...LOWER, sill: s >= -8 && s <= 8 ? 1 : 0 }), steps, jamb: tint(STONE, i, 5) },
      });
    else {
      panel(out, 'stone', at, { y: foot, Y: 8.4, d0: 0, d1: THICK, color: c1, top: false, bottom: true });
    }
    // Upper arcade; behind the towers a wall with lunettes and small windows.
    const c2 = tone(i, 2);
    panel(out, 'stone', at, { y: 8.4, Y: 18.2, d0: 0, d1: THICK, color: c2, top: false, hole: tower ? undefined : { ...UPPER, steps, jamb: tint(STONE, i, 6) } });
    if (tower) {
      const [ox, oz] = at(0.5, THICK),
        [px, pz] = at(0.5, THICK + 1),
        n = [px - ox, 0, pz - oz],
        q = (a, b, y, Y) => face(out, 'dark', [v3(at(a, THICK + 0.08), y), v3(at(b, THICK + 0.08), y), v3(at(b, THICK + 0.08), Y), v3(at(a, THICK + 0.08), Y)], n, DEEP);
      q(0.08, 0.3, 9.6, 11.8);
      q(0.52, 0.8, 9.8, 11.9);
      const m = pick(detail, 0, 0, 5, 10);
      face(out, 'dark', Array.from({ length: m + 1 }, (_, k) => v3(at(0.5 - 0.33 * Math.cos((Math.PI * k) / m), THICK + 0.08), 13.6 + 1.6 * Math.sin((Math.PI * k) / m))), n, DEEP);
    }
    // Window storey, set back, as far as it stands.
    const H = BROKEN[i] ?? 24.8,
      c3 = tone(i, 3),
      set = { d0: 0.35, d1: 1.6, color: c3 };
    if (tower) panel(out, 'stone', at, { ...set, y: 18.2, Y: H, hole: H > 21 ? { a: i === tower.bay ? 0.5 : 0.3, b: i === tower.bay ? 0.68 : 0.48, sill: 19.6, spring: 21 } : undefined });
    else if (H < 22) panel(out, 'stone', at, { ...set, y: 18.2, Y: H });
    else if (detail === 3 && BROKEN[i] && H < 23.6) {
      const cut = (u, v) => (w, d) => at(lerp(u, v, w), d);
      panel(out, 'stone', at, { ...set, y: 18.2, Y: 19.2, hole: undefined });
      panel(out, 'stone', cut(0, 0.3), { ...set, y: 19.2, Y: H + 0.6 });
      panel(out, 'stone', cut(0.7, 1), { ...set, y: 19.2, Y: H - 0.8 });
      panel(out, 'stone', cut(0.3, 0.7), { ...set, y: 21.9, Y: H, bottom: true });
      for (const [e, dir] of [[0.3, 1], [0.7, -1]]) {
        const p = at(e, 0.35),
          q = at(e, 1.6),
          g = at(e + 0.1 * dir, 0.35);
        face(out, 'stone', [v3(p, 19.2), v3(q, 19.2), v3(q, H + 0.6), v3(p, H + 0.6)].map((v, k) => (k > 1 ? [v[0], dir > 0 ? H + 0.6 : H - 0.8, v[2]] : v)), [g[0] - p[0], 0, g[1] - p[1]], c3);
      }
    } else panel(out, 'stone', at, { ...set, y: 18.2, Y: H, hole: { a: 0.3, b: 0.7, sill: 19.2, spring: 21.9 } });
    // The ledge at the foot of the window storey, inside.
    face(out, 'stone', [v3(at(0, 1.6), 18.2), v3(at(1, 1.6), 18.2), v3(at(1, THICK), 18.2), v3(at(0, THICK), 18.2)], UP, c2);
    if (detail === 3 && !tower) {
      if (open) voussoirs(out, at, { ...(axis ? GATE : LOWER), steps }, 0.55, 0.1, tint(STONE, i, 7));
      voussoirs(out, at, { ...UPPER, steps }, 0.55, 0.1, tint(s > 10 || s < -30 ? GREY : STONE, i, 8));
    }
  }
  if (detail < 2) return;
  // Pilasters between the bays, their capitals and the imposts of the arches.
  for (let k = 0; k < BAYS; k++) {
    const j = k + 0.5,
      a = towerAt(k),
      b = towerAt(wrap72(k + 1));
    if (a && b) continue;
    const s = side(j),
      low = Math.abs(s) < 19,
      edge = a || b,
      color = tone(k, 4);
    const w = 0.085,
      foot = low ? Math.max(-2, ground(j) - 0.8) : 0;
    if (!edge) {
      if (low) stone(out, 'dressed', j - w, j + w, -0.22, 0, foot, 7.4, color, { back: false, bottom: false, top: false });
      stone(out, 'dressed', j - w, j + w, -0.22, 0, low ? 8.35 : ground(j) - 0.8, 17.05, color, { back: false, bottom: false, top: false });
      const [n0, n1] = [BROKEN[k] ?? 24.8, BROKEN[wrap72(k + 1)] ?? 24.8],
        top = Math.min(n0, n1, 23.75);
      if (top > 19) stone(out, 'dressed', j - 0.06, j + 0.06, 0.15, 0.35, 18.15, top, color, { back: false, bottom: false, top: top < 23.7 });
    }
    if (detail < 3) continue;
    if (!edge) {
      if (low) stone(out, 'dressed', j - w - 0.03, j + w + 0.03, -0.32, 0, 6.95, 7.4, color, { back: false, top: false });
      stone(out, 'dressed', j - w - 0.03, j + w + 0.03, -0.32, 0, 16.5, 17.02, color, { back: false, top: false });
    }
    if (low && !edge && Math.abs(Math.abs(s) - 18) > 0.6) stone(out, 'dressed', j - 0.235, j + 0.235, -0.12, THICK + 0.1, 4.02, 4.4, color);
    if (!edge) stone(out, 'dressed', j - 0.195, j + 0.195, -0.12, THICK + 0.1, 13.2, 13.6, color);
  }
  // Cornices.
  const simple = (p) => (detail === 3 ? p : [p[0], p[3], p.at(-2), p.at(-1)]);
  for (const t of TOWERS.map((v, k) => [v.bay + 1.5, TOWERS[(k + 1) % 4].bay - 0.5 + (k === 3 ? BAYS : 0)])) {
    moulding(out, t[0], t[1], simple(CORNICE_1), TRIM);
    moulding(out, t[0], t[1], simple(CORNICE_2), TRIM);
  }
  for (let i = 0; i < BAYS; i++) {
    if (BROKEN[i]) continue;
    moulding(out, i - 0.5, i + 0.5, simple(CORNICE_3), TRIM);
    if (BROKEN[wrap72(i - 1)]) mouldingEnd(out, i - 0.5, -1, simple(CORNICE_3), TRIM);
    if (BROKEN[wrap72(i + 1)]) mouldingEnd(out, i + 0.5, 1, simple(CORNICE_3), TRIM);
  }
  if (detail === 2) return;
  for (const [a, b] of STONES) {
    const n = Math.max(1, Math.round(b - a));
    for (let k = 0; k < n; k++) stone(out, 'dressed', lerp(a, b, k / n), lerp(a, b, (k + 1) / n), 0.05, 1.05, 25.25, 25.7, tint(STONE, k, a), { ends: true });
    for (let k = 0; k <= n; k++) {
      const c = lerp(a + 0.12, b - 0.12, k / n);
      stone(out, 'dressed', c - 0.09, c + 0.09, 0.2, 0.9, 24.75, 25.3, tint(STONE, k, 3), { bottom: false, top: false });
    }
  }
  // Doors in the podium under the sea side.
  for (const i of [-1, 0, 1]) {
    const g = ground(i) - 0.2,
      at = bay(i),
      o = Q(i, -1),
      p = Q(i, 0);
    face(out, 'dark', [v3(at(0.3, -0.08), g), v3(at(0.7, -0.08), g), v3(at(0.7, -0.08), g + 3.1), v3(at(0.3, -0.08), g + 3.1)], [o[0] - p[0], 0, o[1] - p[1]], DOOR);
  }
}

/** One stair tower: a hollow lower storey with two arches, blind arches over it and what is left of its attic. */
const OUT = -2.7;
function towers(out, detail) {
  const steps = pick(detail, 0, 0, 5, 12);
  for (const t of TOWERS) {
    const lo = t.bay - 0.5,
      hi = t.bay + 1.5,
      foot = Math.min(ground(lo), ground(hi)) - 2.4,
      buried = ground(t.bay) > 5,
      base = buried ? 8.6 : 1,
      c1 = tint(t.low, t.bay, 1),
      c2 = tint(t.tone, t.bay, 2),
      mid = t.bay + 0.5;
    const o = (i) => {
      const p = Q(i, 0),
        q = Q(i, 1);
      return [p[0] - q[0], 0, p[1] - q[1]];
    };
    const tangent = (i, sign) => {
      const p = Q(i - 0.1 * sign, 0),
        q = Q(i + 0.1 * sign, 0);
      return [q[0] - p[0], 0, q[1] - p[1]];
    };
    const cheek = (i, sign, y, Y, d0, d1, color, slot = 'stone', more = 0) => {
      const move = tangent(i, sign),
        l = Math.sqrt(move[0] ** 2 + move[2] ** 2),
        shift = ([x, z]) => [x + (move[0] / l) * more, z + (move[2] / l) * more];
      face(out, slot, [v3(shift(Q(i, d0)), y), v3(shift(Q(i, d1)), y), v3(shift(Q(i, d1)), Y), v3(shift(Q(i, d0)), Y)], move, color);
    };
    const deck = (y, dir, d0, d1, color) => {
      for (const i of [t.bay, t.bay + 1]) {
        const at = bay(i);
        face(out, 'stone', [v3(at(0, d0), y), v3(at(1, d0), y), v3(at(1, d1), y), v3(at(0, d1), y)], dir, color);
      }
    };
    const top = 18.2;
    if (detail < 2) {
      for (const i of [t.bay, t.bay + 1]) {
        const at = bay(i),
          q = (a, b, y, Y, d, slot, color) => face(out, slot, [v3(at(a, d), y), v3(at(b, d), y), v3(at(b, d), Y), v3(at(a, d), Y)], o(i), color);
        q(0, 1, foot, top, OUT, 'stone', c2);
        q(0.2, 0.8, base, buried ? 14.6 : 5.6, OUT - 0.15, 'dark', SHADE);
      }
      cheek(lo, -1, foot, top, OUT, 0.4, c2);
      cheek(hi, 1, foot, top, OUT, 0.4, c2);
      deck(top, UP, OUT, 0.4, c2);
      if (detail === 1)
        for (const [a, b, h] of t.ragged) if (h > 20.5) stone(out, 'stone', lerp(hi, lo, b), lerp(hi, lo, a), OUT + 0.1, OUT + 1, top, h, c2, { bottom: false });
      continue;
    }
    // On the hill side the road runs at the level of the upper arcade: the two open arches are there.
    const arched = buried ? { y: foot, Y: top } : { y: foot, Y: 8.4 },
      hole = buried ? { a: 0.17, b: 0.83, sill: 8.4, spring: 12.6, rise: 1.75 } : { a: 0.21, b: 0.79, sill: 1, spring: 4.3, rise: 1.5 },
      ceil = buried ? 16.4 : 7.2;
    for (const i of [t.bay, t.bay + 1]) {
      const at = bay(i);
      panel(out, 'stone', at, { ...arched, d0: OUT, d1: OUT + 1, color: tint(buried ? t.tone : t.low, i, 3), top: false, bottom: true, hole: { ...hole, steps } });
      if (!buried) {
        panel(out, 'stone', at, { y: 8.4, Y: top, d0: OUT, d1: OUT + 1, inner: false, color: tint(t.tone, i, 4), top: false, hole: { a: 0.2, b: 0.8, sill: 10.2, spring: 13.7, rise: 1.6, steps, recess: 0.4 } });
        if (detail === 3)
          for (let k = 1; k < 7; k++) {
            const u = lerp(0.2, 0.8, k / 7),
              h = 13.7 + 1.6 * Math.sqrt(Math.max(0, 1 - ((k / 7 - 0.5) * 2) ** 2)),
              j = i - 0.5 + u;
            stone(out, 'dressed', j - 0.016, j + 0.016, OUT + 0.22, OUT + 0.38, 13.7, h, TRIM, { bottom: false, top: false, back: false });
          }
      }
      if (detail === 3) voussoirs(out, (u, d) => at(u, OUT + d), { ...hole, steps }, 0.5, 0.1, tint(t.low, i, 6));
    }
    deck(base - 0.2, UP, OUT + 1, 0, PAVE);
    deck(ceil, DOWN, OUT + 1, 0, c1);
    deck(top, UP, OUT, 0.4, c2);
    for (const [i, sign] of [[lo, -1], [hi, 1]]) {
      cheek(i, sign, foot, 8.4, OUT, 0, c1);
      cheek(i, sign, 8.4, top, OUT, 0.4, c2);
      cheek(i - sign * 0.16, -sign, base - 0.2, ceil, OUT + 1, 0, c1);
      cheek(i, sign, buried ? 9.4 : 2, buried ? 12 : 4.4, OUT + 1.2, OUT + 1.95, DEEP, 'dark', 0.08);
      if (!buried) cheek(i, sign, 13.4, 14.9, OUT + 1.1, OUT + 1.9, DEEP, 'dark', 0.08);
    }
    // Cornices run round the three free sides.
    const path = [Q(hi, 0.4), Q(hi, OUT), Q(mid, OUT), Q(lo, OUT), Q(lo, 0.4)].reverse();
    const profiles = [[[0, 17], [0.25, 17.1], [0.3, 17.5], [0.6, 17.75], [0.6, 18], [-0.05, 18.22]]];
    if (!buried) profiles.push([[0, 7.4], [0.12, 7.45], [0.12, 7.75], [0.45, 7.95], [0.45, 8.25], [-0.05, 8.42]]);
    for (const p of profiles) sweep(out, 'dressed', path, detail === 3 ? p : [p[0], p[3], p[4], p[5]], TRIM, { closed: false });
    // The attic: ragged front with lattice windows, and its two returns.
    for (const [a, b, h, lights] of t.ragged) {
      const i0 = lerp(hi, lo, b),
        i1 = lerp(hi, lo, a);
      stone(out, 'stone', i0, i1, OUT + 0.15, OUT + 1, top, h, tint(t.tone, i0, 5), { bottom: false });
      for (let k = 0; k < (lights ?? 0); k++) {
        const c = lerp(i0, i1, (k + 0.5) / lights);
        for (const [d, out1] of [[OUT + 0.07, 1], [OUT + 1.08, -1]]) {
          const n = o(c).map((v) => v * out1);
          face(out, 'dark', [v3(Q(c - 0.08, d), 20.6), v3(Q(c + 0.08, d), 20.6), v3(Q(c + 0.08, d), 22.8), v3(Q(c - 0.08, d), 22.8)], n, DEEP);
        }
        if (detail === 3) for (let m = 1; m < 5; m++) stone(out, 'dressed', c - 0.08, c + 0.08, OUT + 0.02, OUT + 0.07, 20.6 + m * 0.44 - 0.06, 20.6 + m * 0.44 + 0.06, TRIM, { back: false, ends: false });
      }
    }
    for (const [i, sign, h] of [[hi, 1, t.returns[0]], [lo, -1, t.returns[1]]]) stone(out, 'stone', Math.min(i, i - sign * 0.17), Math.max(i, i - sign * 0.17), OUT + 1, 0.35, top, h, tint(t.tone, i, 6), { bottom: false, back: false });
  }
}

/** Two rows of points joined by quads, for each stretch between consecutive bays. */
function strip(out, slot, bays, f, y, g, Y, color, dir) {
  for (let k = 0; k + 1 < bays.length; k++) {
    const pts = [v3(inside(bays[k], f), y), v3(inside(bays[k + 1], f), y), v3(inside(bays[k + 1], g), Y), v3(inside(bays[k], g), Y)];
    const m = (bays[k] + bays[k + 1]) / 2,
      a = inside(m, 0),
      b = inside(m, 1);
    face(out, slot, pts, dir ?? [a[0] - b[0], 0, a[1] - b[1]], typeof color === 'function' ? color(k) : color);
  }
}
const spread = (a, b, step) => {
  const n = Math.max(1, Math.round((b - a) / step));
  return Array.from({ length: n + 1 }, (_, k) => lerp(a, b, k / n));
};
const EAST = [20, 52],
  WEST = [-20, 20];
/** Heights of the hill side from the arena to the ring: the podium, the relaid benches, a walk, its wall, the grass. */
function profile(rows) {
  const p = [[0, -0.6, 0, 0.4, RUBBLE], [0, 0.4, 0.05, 0.4, PAVE]];
  let [f, y] = [0.05, 0.4];
  for (let k = 0; k < rows; k++) {
    const g = 0.05 + (0.46 * (k + 1)) / rows,
      Y = 0.4 + (6.6 * (k + 1)) / rows;
    p.push([f, y, f, Y, BENCH_2], [f, Y, g, Y, BENCH]);
    [f, y] = [g, Y];
  }
  return p;
}
const AISLES = [26, 31, 36, 41, 46];
/** What stands of the vaults that carried the seats on the sea side: [bays, height at the back, height at the front]. */
const STUMPS = [
  [-17.1, -16.3, 1.6, 2.4], [-15, -14.4, 3.4, 2.4], [-13.9, -13.2, 3.4, 2.8], [-12.3, -11.6, 3.2, 2.2], [-10.9, -10.2, 3.6, 2.6], [-9.4, -8.9, 1.4, 1],
  [-8.2, -7.6, 1.6, 1.2], [-5.7, -5.1, 3.8, 3], [-4.6, -2.9, 4.2, 3.4], [-2, -1.5, 3.4, 1.8], [-0.9, -0.6, 1.4, 1], [0.5, 0.8, 1.2, 0.9], [1.3, 2, 2.2, 1.6],
  [2.6, 3.2, 2.2, 1.8], [3.9, 5.2, 4, 2.6], [6.4, 6.9, 2, 1.4], [8, 8.35, 1.2, 0.8], [9.2, 9.5, 1, 0.8], [10.3, 10.6, 1, 0.8], [11.5, 11.8, 0.9, 0.7], [12.7, 13, 0.9, 0.7], [14.2, 15.6, 1.6, 1.9],
];
function interior(out, detail) {
  const step = pick(detail, 4, 2, 2, 1),
    east = spread(...EAST, step),
    west = spread(...WEST, step),
    all = spread(0, 72, pick(detail, 6, 3, 2, 1));
  // The arena.
  face(out, 'ground', all.slice(0, -1).map((i) => v3(inside(i, 0), -0.6)), UP, GRAVEL);
  // The hill side.
  const rows = pick(detail, 1, 2, 8, 17);
  const segments = detail === 0 ? [[0, -0.6, 0.05, 0.4, BENCH], [0.05, 0.4, 0.51, 7, BENCH]] : profile(rows);
  segments.push([0.51, 7, 0.575, 7, PAVE]);
  if (detail > 1) segments.push([0.575, 7, 0.575, 7.7, RUBBLE], [0.575, 7.7, 0.605, 7.7, RUBBLE_TOP], [0.605, 7.7, 0.605, 7.45, RUBBLE]);
  const grass = detail > 1 ? 0.605 : 0.575;
  segments.push([grass, 7.45, 0.8, 8, GRASS], [0.8, 8, 1.01, 8.3, GRASS_2]);
  for (const [f, y, g, Y, color] of segments) {
    const green = color === GRASS || color === GRASS_2;
    if (f === g) strip(out, 'stone', east, f, y, g, Y, color);
    else strip(out, green ? 'ground' : 'stone', east, f, y, g, Y, green && detail > 1 ? (k) => (hash(k, f) > 0.8 ? GRASS_3 : hash(k, f) > 0.4 ? GRASS : GRASS_2) : color, UP);
  }
  // Its two ends, over the ways in along the long axis.
  for (const [i, sign] of [[EAST[0], -1], [EAST[1], 1]]) {
    const p = inside(i, 0.5),
      q = inside(i + sign * 0.2, 0.5),
      dir = [q[0] - p[0], 0, q[1] - p[1]];
    for (const [f, y, g, Y] of segments)
      if (g > f) face(out, 'stone', [v3(inside(i, f), -0.7), v3(inside(i, g), -0.7), v3(inside(i, g), Y), v3(inside(i, f), y)], dir, RUBBLE);
  }
  if (detail === 3)
    for (const i of AISLES) {
      const w = 0.12;
      for (let k = 0; k < rows; k++) {
        const f = 0.05 + (0.46 * k) / rows,
          y = 0.4 + (6.6 * k) / rows;
        mound(out, [i - w, i + w], f - 0.0135, f, y - 0.05, y + 0.2, y + 0.2, BENCH, BENCH);
      }
      for (const e of [-0.3, 0.3]) mound(out, [i + e - 0.06, i + e + 0.06], 0.605, 0.93, 7.2, 8.5, 8.7, RUBBLE, RUBBLE_TOP);
    }
  // The sea side: paving behind the arcade, a ring walk, earth strips and low ring walls.
  strip(out, 'ground', west, 0, -0.6, 0.17, -0.1, detail > 1 ? EARTH : PAVE, UP);
  strip(out, 'ground', west, 0.17, -0.1, 1.01, 0, PAVE, UP);
  if (detail === 0) {
    for (const [a, b, h] of [[-14, -10, 2], [-5.6, -1.6, 3], [1.3, 5.2, 2.4]]) mound(out, [a, b], 0.38, 0.74, -0.2, h, h, RUBBLE_TOP, RUBBLE_TOP);
    return;
  }
  const gaps = (a, b) => [[-19, -18.6], [-17.2, -0.6], [0.6, 17.2], [18.6, 19]].flatMap(([p, q]) => (q - p > 1 ? [spread(Math.max(a, p), Math.min(b, q), step)] : []));
  for (const run of gaps(-19, 19))
    for (let k = 0; k + 1 < run.length; k++) {
      if (detail > 1) mound(out, [run[k], run[k + 1]], 0, 0.03, -0.7, 0.2, 0.3, RUBBLE, RUBBLE_TOP, { ends: k === 0 || k === run.length - 2 });
      const h = 1.1 + 0.7 * hash(Math.round(run[k]), 4);
      mound(out, [run[k], run[k + 1]], 0.17, 0.24, -0.2, h, h + 0.15, RUBBLE, RUBBLE_TOP);
    }
  const f0 = 0.38,
    f1 = 0.74;
  for (const [a, b, back, front] of STUMPS) {
    if (detail < 2 && b - a < 0.55) continue;
    const n = detail === 3 ? 5 : detail === 2 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const h = (q) => lerp(front, back, q / n) + (detail === 3 && q > 0 && q < n ? (hash(a, q) - 0.5) * 0.7 : 0);
      mound(out, [a, b], lerp(f0, f1, k / n), lerp(f0, f1, (k + 1) / n), -0.2, h(k), h(k + 1), tint([RUBBLE, STONE[1], STONE[3]], a, 1), RUBBLE_TOP, { front: k === 0, back: k === n - 1 });
    }
  }
}
/** A stump of masonry between two bays and two rings of the inside, its top sloping from h (inner) to H (outer). */
function mound(out, [i, j], f, g, y, h, H, color, topColor, { ends = true, front = true, back = true } = {}) {
  const [a, b, c, e] = [inside(i, f), inside(j, f), inside(j, g), inside(i, g)],
    o = [e[0] - a[0], 0, e[1] - a[1]],
    t = [b[0] - a[0], 0, b[1] - a[1]];
  const wall = (p, q, hp, hq, dir) => face(out, 'stone', [v3(p, y), v3(q, y), v3(q, hq), v3(p, hp)], dir, color);
  if (front) wall(a, b, h, h, o.map((v) => -v));
  if (back) wall(e, c, H, H, o);
  if (ends) {
    wall(b, c, h, H, t);
    wall(a, e, h, H, t.map((v) => -v));
  }
  face(out, 'stone', [v3(a, h), v3(b, h), v3(c, H), v3(e, H)], UP, topColor);
}

/** The whole ring in twenty-four stretches with its openings as shade, for the far distance. */
function farRing(out) {
  for (let k = 0; k < 24; k++) {
    const i = k * 3 + 1,
      at = bay(i, 3),
      s = side(i),
      open = Math.abs(s) <= 17,
      foot = ringFoot(i, 1.5),
      H = Math.max(...[0, 1, 2].map((n) => BROKEN[k * 3 + n] ?? 24.9)),
      c = s > 10 || s < -30 ? GREY[0] : i === 7 ? WHITE[1] : STONE[0];
    const [ox, oz] = at(0.5, 0),
      [ix, iz] = at(0.5, 1),
      o = [ox - ix, 0, oz - iz],
      n = o.map((v) => -v);
    const q = (a, b, y, Y, d, dir, slot, color) => face(out, slot, [v3(at(a, d), y), v3(at(b, d), y), v3(at(b, d), Y), v3(at(a, d), Y)], dir, color);
    q(0, 1, foot, H, 0, o, 'stone', c);
    q(0, 1, foot, H, THICK, n, 'stone', c);
    face(out, 'stone', [v3(at(0, 0), foot), v3(at(1, 0), foot), v3(at(1, THICK), foot), v3(at(0, THICK), foot)], DOWN, c);
    face(out, 'stone', [v3(at(0, 0), H), v3(at(1, 0), H), v3(at(1, THICK), H), v3(at(0, THICK), H)], UP, c);
    for (const [d, dir] of [[-0.25, o], [THICK + 0.25, n]]) {
      q(0.07, 0.43, 9.2, 14.6, d, dir, 'dark', SHADE);
      q(0.57, 0.93, 9.2, 14.6, d, dir, 'dark', SHADE);
      if (open) q(0.1, 0.9, 1.6, 5, d, dir, 'dark', SHADE);
    }
  }
}
function build(out, detail) {
  if (detail) ring(out, detail);
  else farRing(out);
  towers(out, detail);
  interior(out, detail);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, bowl: true }), { over: ['dark', 'dressed'] });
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
