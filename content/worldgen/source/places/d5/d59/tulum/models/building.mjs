/**
 * Tulum, Quintana Roo, Mexico: the walled Maya city on the cliff over the Caribbean (13th-15th century), as the ruins stand today.
 * El Castillo with its stair, wings and small temples, the Temple of the Descending God beside it, the Temple of the Frescoes, the House of
 * the Columns, the Halach Uinic (Great Palace) and the House of the Chultun on the western street, the Temple of the Wind on its rock, the
 * city wall with its five gates and two watchtowers, and the smaller ruins as plain stone masses on their mapped plans.
 *
 * Frame (footprint.json, heading -21 degrees): -Z runs along the western street (21 degrees east of north), +X to the sea.
 * Y = 0 is the lawn at the Temple of the Frescoes (7 m above the sea); the ground of the Castillo stands at Y = 3.
 * The precinct is read off a vertical aerial photograph; N, S, V and Z turn pixels of its enlargements into metres.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  pale: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
  // Thatch and the scrub on the cliff tops.
  thatch: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 1 },
};

const STONE = rgb('aba597'),
  LIGHT = rgb('bdb6a7'),
  STEP = rgb('b3ac9c'),
  RUBBLE = rgb('928c80'),
  WALL = rgb('c4bdae'),
  PIER = rgb('cdc6b7'),
  ROOF = rgb('a9a498'),
  LICHEN = rgb('78746a'),
  FLOOR = rgb('a29a89'),
  SHADE = rgb('3b372f'),
  INNER = rgb('8a8375'),
  ROCK = rgb('b9b1a0'),
  THATCH = rgb('7d5b3c'),
  GREEN = rgb('55603c'),
  DRY = rgb('636242');

// ------------------------------------------------------------------------------------ reading the plan

const N = (x, y) => [-19.55 + 0.02133 * x, -21.9 + 0.02133 * y];
const S = (x, y) => [-19.55 + 0.02259 * x, 5.11 + 0.02259 * y];
const V = (x, y) => [x / 12 - 86.75, y / 12 - 32.69];
const Z = (x, y) => [-86.75 + 0.032 * x, -32.69 + 0.032 * y];

/** A turned frame: `box(q, a, b, h)` is the local rectangle between two picture points whose edges stand `h` metres up. */
function frame(out, [cx, cz], y, turn) {
  const t = (turn * Math.PI) / 180;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  const at = (q, p, h = 0) => {
    const [x, z] = q(...p);
    const k = 1 - h / 112;
    const [dx, dz] = [-6.75 + (x + 6.75) * k - cx, 12.3 + (z - 12.3) * k - cz];
    return [dx * c - dz * s, dx * s + dz * c];
  };
  const box = (q, a, b, h) => [...at(q, a, h), ...at(q, b, h)];
  return { o: placed(out, { x: cx, y, z: cz, turn }), at, box };
}

// ------------------------------------------------------------------------------------ parts

/** A slightly darker stone. */
const dim = (c) => c.map((v) => v * 0.9);

/** The runs left between openings [from, to, head]. */
function between(a, b, holes) {
  const list = [];
  let at = a;
  for (const [u, v] of holes) {
    list.push([at, u]);
    at = v;
  }
  list.push([at, b]);
  return list.filter(([u, v]) => v - u > 0.05);
}

/** A wall over a rectangle, long in X or Z, with a broken top (`rag` = share of the height that varies) and openings. */
function run(o, detail, [x0, z0, x1, z1], y, h, { slot = 'stone', color = STONE, rag = 0, seed = 0, gaps = [], step = 1.5 } = {}) {
  const long = x1 - x0 > z1 - z0;
  const [a, b] = long ? [x0, x1] : [z0, z1];
  const put = (u, v, lo, hi, tint, more) => (long ? block(o, slot, u, z0, v, z1, lo, hi, tint, more) : block(o, slot, x0, u, x1, v, lo, hi, tint, more));
  let k = seed;
  for (const [u, v] of between(a, b, detail > 1 ? gaps : [])) {
    const n = rag && detail > 1 ? Math.max(1, Math.round((v - u) / (detail > 2 ? step : step * 2.6))) : 1;
    for (const i of range(n)) {
      const f = (i + 0.5) / n;
      const wave = rag ? 1 - rag * ((((k + i) * 37) % 11) / 10) : 1;
      put(u + ((v - u) * i) / n, u + ((v - u) * (i + 1)) / n, y, y + h * wave, rag && (k + i) % 4 === 1 && f ? dim(color) : color);
    }
    k += n + 3;
  }
  if (detail > 1) for (const [u, v, head] of gaps) if (head && head < h) put(u, v, y + head, y + h * (1 - rag * 0.5), color, { bottom: true });
}

/** A moulding round a rectangle. */
function band(o, detail, [x0, z0, x1, z1], y, h = 0.22, p = 0.18, color = LIGHT) {
  if (detail > 1) sweep(o, 'pale', outwardRing(rect(x0, z0, x1, z1)), [[-0.02, y], [p, y + 0.03], [p, y + h], [-0.02, y + h + 0.05]], color);
}

const floor = (o, [x0, z0, x1, z1], y, color = INNER) => quad4(o, 'stone', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);

/** Four walls without a roof. Openings are listed by side along x or z. */
function room(o, detail, [x0, z0, x1, z1], t, y, h, { n = [], s = [], e = [], w = [], rag = 0.12, color = STONE, seed = 0 } = {}) {
  if (detail < 1) return block(o, 'stone', x0, z0, x1, z1, y, y + h * 0.9, color, { topColor: INNER });
  const g = { rag, color };
  run(o, detail, [x0, z0, x1, z0 + t], y, h, { ...g, gaps: n, seed });
  run(o, detail, [x0, z1 - t, x1, z1], y, h, { ...g, gaps: s, seed: seed + 5 });
  run(o, detail, [x0, z0 + t, x0 + t, z1 - t], y, h, { ...g, gaps: w, seed: seed + 2 });
  run(o, detail, [x1 - t, z0 + t, x1, z1 - t], y, h, { ...g, gaps: e, seed: seed + 8 });
  floor(o, [x0 + t, z0 + t, x1 - t, z1 - t], y + 0.03);
}

const sideOf = (side, hx, hz) => ({ s: facade([0, hz], [1, 0]), e: facade([hx, 0], [0, -1]), n: facade([0, -hz], [-1, 0]), w: facade([-hx, 0], [0, 1]) })[side];

/**
 * A small east coast temple about the origin: walls that lean outwards, two mouldings with a frieze between them and a flaring crest,
 * a flat roof, and framed doors [side, centre, width, head].
 */
function casa(o, detail, { w, d, h, f = 0.25, doors = [], niche }) {
  const [hx, hz] = [w / 2, d / 2];
  const ringOf = outwardRing(rect(-hx, -hz, hx, hz));
  if (detail < 1) {
    sweep(o, 'pale', ringOf, [[0, -0.5], [f + 0.2, h]], WALL);
    return cap(o, 'pale', offset(ringOf, f + 0.2), h, ROOF);
  }
  const m = h * 0.56,
    M = h * 0.79;
  const profile = detail > 1
    ? [[0.22, -0.5], [0.22, 0.22, STONE, 'stone'], [0, 0.24, LIGHT], [f * 0.6, m, WALL], [f * 0.6 + 0.16, m + 0.03, INNER], [f * 0.6 + 0.16, m + 0.2, LIGHT], [f * 0.62, m + 0.24, LIGHT], [f * 0.85, M, WALL], [f * 0.85 + 0.2, M + 0.03, INNER], [f * 0.85 + 0.2, M + 0.18, LIGHT], [f + 0.3, h, PIER], [f + 0.02, h, ROOF], [f, h - 0.16, LICHEN]]
    : [[0, -0.5], [f * 0.6, m, WALL], [f * 0.85 + 0.15, M, LIGHT], [f + 0.25, h, PIER]];
  sweep(o, 'pale', ringOf, profile, WALL);
  const [end, top] = profile.at(-1);
  cap(o, 'pale', offset(ringOf, end), top, ROOF);
  for (const [side, u, width, head] of doors) {
    const F = sideOf(side, hx, hz);
    const lean = f * 0.6 * (head / m) + 0.12;
    flat(o, 'dark', F, u - width / 2, u + width / 2, 0, head, lean, SHADE);
    if (detail < 2) continue;
    for (const s of [-1, 1]) stud(o, 'pale', F, u + (s * width) / 2 - 0.14, u + (s * width) / 2 + 0.14, 0, head, -0.2, lean + 0.1, LIGHT);
    stud(o, 'pale', F, u - width / 2 - 0.3, u + width / 2 + 0.3, head, head + 0.26, -0.2, lean + 0.14, PIER, { bottom: true });
  }
  if (niche && detail > 1) {
    const F = sideOf(niche, hx, hz);
    for (const s of [-1, 1]) stud(o, 'pale', F, s * 0.62 - 0.12, s * 0.62 + 0.12, m + 0.2, M + 0.1, -0.1, f + 0.28, LIGHT, { bottom: true });
    flat(o, 'pale', F, -0.5, 0.5, m + 0.24, M, f * 0.85 + 0.13, INNER);
  }
}

/** A wall of stone set on edge beside a stair: the outline [d, y] between u0 and u1. */
function cheek(o, F, u0, u1, line, color = LIGHT) {
  const P = (u, [d, y]) => F.P(u, y, d);
  for (const [u, s] of [[u0, -1], [u1, 1]]) face(o, 'pale', line.map((q) => P(u, q)), [F.along[0] * s, 0, F.along[1] * s], STONE);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    face(o, 'pale', [P(u0, a), P(u1, a), P(u1, b), P(u0, b)], [F.normal[0] * (b[1] - a[1]), Math.max(0, a[0] - b[0]), F.normal[1] * (b[1] - a[1])], color);
  }
}

/** A flight on facade F between u = a and b from y to Y, its head at d = 0. */
function flight(o, detail, F, a, b, y, Y, go, rise = 0.3) {
  if (detail < 1) {
    face(o, 'pale', [F.P(a, y - 1, go), F.P(b, y - 1, go), F.P(b, Y, 0), F.P(a, Y, 0)], [F.normal[0], 1, F.normal[1]], STEP);
    for (const [u, s] of [[a, -1], [b, 1]]) face(o, 'pale', [F.P(u, y - 1, go), F.P(u, Y, 0), F.P(u, y - 1, 0)], [F.along[0] * s, 0, F.along[1] * s], STEP);
    return;
  }
  stairs(o, 'pale', F, a, b, y, Y, 0, go, detail > 2 ? Math.max(2, Math.round((Y - y) / rise)) : detail > 1 ? Math.max(2, Math.round((Y - y) / rise / 2)) : 3, STEP);
}

/** Round stone columns with their square cap slabs. */
function columns(o, detail, list, y, h, r = 0.28) {
  if (detail < 1) return;
  for (const [i, [x, z, k = 1]] of list.entries()) {
    const H = h * k;
    if (detail < 2) block(o, 'pale', x - r, z - r, x + r, z + r, y, y + H, PIER);
    else {
      lathe(o, 'pale', [x, z], [[r * 1.05, y - 0.1], [r, y + H]], detail > 2 ? 8 : 5, i % 2 ? PIER : LIGHT);
      if (k === 1) block(o, 'pale', x - r - 0.1, z - r - 0.1, x + r + 0.1, z + r + 0.1, y + H - 0.05, y + H + 0.16, LICHEN, { bottom: true });
      else cap(o, 'pale', range(6).map((j) => [x + r * Math.cos(j * 1.0472), z + r * Math.sin(j * 1.0472)]), y + H, LICHEN);
    }
  }
}

/** A stone base over a rectangle: a low foot, the wall, a moulding under the top. */
function base(o, detail, box, h, { foot = 0.3, high = 0.3, color = STONE, topColor = FLOOR, trim = true } = {}) {
  const ringOf = outwardRing(rect(...box));
  const profile = detail > 1 ? [[foot, -1.4], [foot, high, color], [0, high, LIGHT], [-0.08, h - 0.32, color], ...(trim ? [[0.1, h - 0.3, INNER], [0.1, h, LIGHT]] : [[-0.1, h, color]])] : [[foot, -1.4], [0, h, color]];
  sweep(o, 'stone', ringOf, profile, color);
  cap(o, 'stone', offset(ringOf, profile.at(-1)[0]), h, topColor);
}

// ------------------------------------------------------------------------------------ El Castillo and its precinct

const LOW = 2.9; // the lower storey of the wings
const HIGH = 7.6; // the floor of the temple on top

function castillo({ o, box, at }, detail) {
  // The body of the pyramid, its broad stair with 24 steps, and the two lower wings.
  const main = box(S, [765, 80], [1455, 572], HIGH);
  const west = main[0];
  sweep(o, 'stone', outwardRing(rect(...main)), detail > 0 ? [[0.35, -1.4], [0.25, 0.8, STONE], [0.05, HIGH - 0.35, STONE], [0.05, HIGH, LIGHT]] : [[0.3, -1.4], [0, HIGH]], STONE);
  cap(o, 'stone', offset(outwardRing(rect(...main)), detail > 0 ? 0.05 : 0), HIGH, FLOOR);
  const F = facade([west, 0], [0, 1]);
  const foot = west - at(S, [490, 320])[0];
  const [, za] = at(S, [620, 128], 3.5),
    [, zb] = at(S, [600, 518], 3.5);
  flight(o, detail, F, za, zb, 0, HIGH - 0.4, foot, 0.31);
  if (detail > 0) for (const [u0, u1] of [[za - 1.15, za], [zb, zb + 1.15]]) cheek(o, F, u0, u1, [[-0.4, -1], [foot + 0.35, -1], [foot + 0.35, 0.5], [0.95, HIGH - 0.05], [0.95, HIGH + 0.95], [-0.4, HIGH + 0.95]]);
  const north = box(N, [690, 868], [1530, 1385], LOW),
    south = box(S, [586, 560], [1400, 1092], LOW);
  for (const b of [north, south]) base(o, detail, b, LOW, { foot: 0.5, high: 0.75 });
  // The rooms on the wings, their fronts broken down to the columns beside the stair.
  for (const [q, out0, a, wall, mid, cols, seed, flip] of [
    [N, [865, 905], [1478, 1385], [0, 215], [1228, 1290], [[897, 1200], [897, 1285]], 1, false],
    [S, [757, 560], [1335, 1008], [230, 448], [1102, 1160], [[787, 640], [787, 715]], 4, true],
  ]) {
    const b = box(q, out0, a, LOW + 3);
    if (detail < 1) {
      block(o, 'stone', ...b, LOW, LOW + 3, STONE, { topColor: INNER });
      continue;
    }
    const t = 1.05,
      g = { rag: 0.1, color: STONE };
    const [x0, z0, x1, z1] = b;
    run(o, detail, flip ? [x0, z1 - t, x1, z1] : [x0, z0, x1, z0 + t], LOW, 3.15, { ...g, seed });
    run(o, detail, [x1 - t, flip ? z0 : z0 + t, x1, flip ? z1 - t : z1], LOW, 3.15, { ...g, seed: seed + 3 });
    const [, w0] = at(q, [0, out0[1] + wall[0]], LOW),
      [, w1] = at(q, [0, out0[1] + wall[1]], LOW);
    run(o, detail, [x0, flip ? w0 : z0 + t, x0 + t * 0.9, flip ? z1 - t : w1], LOW, 3.1, { ...g, seed: seed + 6 });
    const [m0] = at(q, [mid[0], 1000], LOW + 2),
      [m1] = at(q, [mid[1], 1000], LOW + 2);
    run(o, detail, [m0, flip ? z0 : z0 + t, m1, flip ? z1 - t : z1], LOW, 2.9, { ...g, seed: seed + 9, gaps: [[(z0 + z1) / 2 - 0.6, (z0 + z1) / 2 + 0.6, 2]] });
    floor(o, [x0 + 0.2, z0 + 0.2, x1 - 0.2, z1 - 0.2], LOW + 0.03);
    columns(o, detail, cols.map((p) => at(q, p, LOW + 2)), LOW, 2.4, 0.3);
    band(o, detail, flip ? [x0, z0 + 3, x1, z1] : [x0, z0, x1, z1 - 3], LOW + 2.3, 0.24, 0.2);
  }
  // The temple: three openings with two serpent columns between them, a recessed panel over them, two mouldings and the crest.
  const [x0, z0, x1, z1] = box(S, [1088, 118], [1422, 556], HIGH + 3.2);
  const T = placed(o, { x: (x0 + x1) / 2, y: HIGH, z: (z0 + z1) / 2 });
  const [hx, hz, h] = [(x1 - x0) / 2, (z1 - z0) / 2, 3.6];
  const W = facade([-hx, 0], [0, 1]);
  const ringOf = outwardRing(rect(-hx, -hz, hx, hz));
  const open = 2.15,
    head = 2;
  if (detail < 2) {
    block(T, 'pale', -hx, -hz, hx, hz, -0.1, h, WALL, { topColor: ROOF });
    if (detail) {
      for (const u of [-1.55, 0, 1.55]) flat(T, 'dark', W, u - 0.52, u + 0.52, 0, head, 0.12, SHADE);
      sweep(T, 'pale', ringOf, [[0, 2.35], [0.2, 2.4], [0.2, 2.6], [0, 2.65]], LIGHT);
    }
  } else {
    stud(T, 'pale', W, -hz, -open, -0.1, h, -0.9, 0, WALL, { top: false });
    stud(T, 'pale', W, open, hz, -0.1, h, -0.9, 0, WALL, { top: false });
    stud(T, 'pale', W, -open, open, head, h, -0.9, 0, WALL, { bottom: true, top: false });
    for (const s of ['n', 'e', 's']) flat(T, 'pale', sideOf(s, hx, hz), s === 'e' ? -hz : -hx, s === 'e' ? hz : hx, -0.1, h, 0, WALL);
    // The first room behind the openings.
    flat(T, 'pale', W, -hz + 0.9, hz - 0.9, 0, head + 0.6, -2.9, INNER);
    flat(T, 'dark', W, -0.6, 0.6, 0, 1.9, -2.78, SHADE);
    quad4(T, 'pale', W.P(-hz + 0.9, 0.03, 0), W.P(hz - 0.9, 0.03, 0), W.P(hz - 0.9, 0.03, -2.9), W.P(-hz + 0.9, 0.03, -2.9), FLOOR);
    quad4(T, 'pale', W.P(-hz + 0.9, head + 0.3, -0.9), W.P(hz - 0.9, head + 0.3, -0.9), W.P(hz - 0.9, head + 0.3, -2.9), W.P(-hz + 0.9, head + 0.3, -2.9), INNER);
    for (const u of [-0.78, 0.78]) {
      const p = W.P(u, 0, -0.4);
      lathe(T, 'pale', [p[0], p[2]], [[0.36, 0], [0.34, 0.25], [0.27, 0.3], [0.27, head - 0.3], [0.36, head - 0.25], [0.36, head]], detail > 2 ? 8 : 6, PIER);
    }
    sweep(T, 'pale', ringOf, [[0, 2.42], [0.2, 2.46, INNER], [0.2, 2.66, LIGHT], [0.03, 2.7, LIGHT]], LIGHT);
    sweep(T, 'pale', ringOf, [[0, 3.06], [0.2, 3.1, INNER], [0.2, 3.28, LIGHT], [0.24, h, PIER], [-0.1, h, ROOF], [-0.12, h - 0.15, LICHEN]], LIGHT);
    cap(T, 'pale', offset(ringOf, -0.12), h - 0.15, ROOF);
    // The panel over the openings, the niche above the middle one and the corner masks.
    stud(T, 'pale', W, -open - 0.35, open + 0.35, head, head + 0.14, -0.1, 0.14, PIER, { bottom: true });
    for (const u of [-1.7, -0.55, 0.55, 1.7]) stud(T, 'pale', W, u - 0.3, u + 0.3, 2.68, 3.5, -0.1, 0.27, u * u < 1 ? PIER : LIGHT, { bottom: true });
    flat(T, 'dark', W, -0.24, 0.24, 2.72, 3.05, 0.13, SHADE);
    const E = sideOf('e', hx, hz);
    for (const u of [-2.4, 0, 2.4]) flat(T, 'dark', E, u - 0.22, u + 0.22, 1, 1.5, 0.12, SHADE);
  }
}

/** The small buildings that stand before the wings and on either side: rooms, terraces, shrines. */
function precinct(P, detail) {
  const { o, box, at } = P;
  if (detail < 1) {
    base(o, 0, box(S, [365, 585], [586, 940], 3), 3.1, { color: WALL, topColor: ROOF });
    base(o, 0, box(S, [302, 1560], [695, 1845], 3), 3.4, { color: WALL, topColor: ROOF });
    base(o, 0, box(N, [500, 470], [1070, 860], 1), 2.2, {});
    return;
  }
  // Before the northern wing a roofless shrine, before the southern one a shrine with its flat roof.
  base(o, detail, box(N, [420, 955], [686, 1272], 0.6), 0.55, { foot: 0.1, high: 0.2, trim: false });
  const nw = box(N, [470, 995], [680, 1265], 2.8);
  room(o, detail, nw, 0.65, 0.5, 2.3, { w: [[(nw[1] + nw[3]) / 2 - 0.5, (nw[1] + nw[3]) / 2 + 0.5, 1.7]], rag: 0.25 });
  base(o, detail, box(S, [365, 585], [586, 940], 0.6), 0.5, { foot: 0.1, high: 0.2, trim: false });
  {
    const [x0, z0, x1, z1] = box(S, [415, 625], [586, 900], 3);
    const h = 2.7;
    casa(placed(o, { x: (x0 + x1) / 2, y: 0.5, z: (z0 + z1) / 2 }), detail, { w: x1 - x0 - 0.5, d: z1 - z0 - 0.5, h, f: 0.06, doors: [['w', 0.2, 0.9, 1.6]] });
  }
  // Northern terrace with two roofless houses.
  base(o, detail, box(N, [500, 460], [822, 862], 1), 1, { foot: 0.15, high: 0.25 });
  const ne = box(N, [820, 468], [1072, 825], 3);
  room(o, detail, ne, 1.05, 0, 3.6, { w: [[at(N, [0, 625], 2)[1], at(N, [0, 672], 2)[1], 0]], seed: 3, rag: 0.16 });
  const small = box(N, [556, 268], [866, 462], 3);
  room(o, detail, small, 0.8, 0, 3.2, { s: [[at(N, [665, 0], 2)[0], at(N, [702, 0], 2)[0], 0]], seed: 7, rag: 0.2 });
  block(o, 'stone', at(N, [745, 0], 2)[0], small[1] + 0.8, at(N, [788, 0], 2)[0], small[3] - 0.8, 0, 2.8, STONE);
  // Southern terrace, its house, and the building that closes the row to the south.
  base(o, detail, box(S, [566, 1062], [738, 1560], 0.8), 0.8, { foot: 0.15, high: 0.25 });
  if (detail > 1) for (const [q, a, b, h] of [[S, [526, 1212], [566, 1310], 0.4], [N, [472, 603], [502, 668], 0.5], [N, [380, 1062], [420, 1150], 0.3]]) block(o, 'stone', ...box(q, a, b), -0.8, h, LIGHT);
  const sh = box(S, [690, 1112], [958, 1518], 3);
  room(o, detail, sh, 0.9, 0, 3, { w: [[at(S, [0, 1290], 2)[1], at(S, [0, 1340], 2)[1], 0]], seed: 5, rag: 0.15 });
  base(o, detail, box(S, [302, 1448], [692, 1560], 0.8), 0.8, { foot: 0.15, high: 0.25 });
  {
    const [x0, z0, x1, z1] = box(S, [302, 1560], [698, 1848], 3.4);
    casa(placed(o, { x: (x0 + x1) / 2, y: 0, z: (z0 + z1) / 2 }), detail, { w: x1 - x0 - 0.7, d: z1 - z0 - 0.7, h: 3.5, f: 0.08, doors: [['n', -1.6, 0.9, 2.4], ['n', 1.6, 0.9, 2.4]] });
  }
  // Altars and the little shrine on the lawn.
  {
    const [x0, z0, x1, z1] = box(N, [82, 1000], [232, 1160], 2.3);
    casa(placed(o, { x: (x0 + x1) / 2, y: -0.4, z: (z0 + z1) / 2 }), detail, { w: x1 - x0 - 0.4, d: z1 - z0 - 0.4, h: 2.6, f: 0.05, doors: [['w', 0, 0.7, 1.3]] });
  }
  for (const [a, b, h] of [[[130, 645], [240, 775], 0.3], [[142, 440], [228, 530], 0.4]]) block(o, 'stone', ...box(S, a, b), -1.4, h, STONE);
}

/** The Temple of the Descending God: a high platform with a western stair, and the temple with its walls leaning outwards. */
function descending({ o, box, at }, detail) {
  const y = -0.4,
    H = 2.7;
  const q = placed(o, { y });
  const plan = box(N, [182, 148], [530, 448], 2.8);
  base(q, detail, plan, H, { foot: 0.15, high: 0.3 });
  const F = facade([plan[0], 0], [0, 1]);
  const [a, b] = [at(N, [0, 285], 1)[1], at(N, [0, 372], 1)[1]];
  flight(q, detail, F, a, b, 0, H, 2.5);
  if (detail > 1) for (const [u, v] of [[a - 0.6, a], [b, b + 0.6]]) cheek(q, F, u, v, [[-0.2, -1], [2.8, -1], [2.8, 0.5], [0.3, H + 0.35], [-0.2, H + 0.35]]);
  if (detail > 0) base(q, detail, box(N, [98, 448], [525, 556], 1), 1.1, { foot: 0.1, high: 0.2, trim: false, color: RUBBLE });
  const [x0, z0, x1, z1] = box(N, [340, 92], [552, 390], 6);
  casa(placed(q, { x: (x0 + x1) / 2, y: H, z: (z0 + z1) / 2 }), detail, { w: x1 - x0 - 1.1, d: z1 - z0 - 1.1, h: 3.4, f: 0.3, doors: [['w', 0.1, 0.95, 1.6]], niche: 'w' });
}

/** The oratory (dance platform) on the lawn before the stair, and the walls that close the precinct. */
function lawn({ o, box }, detail) {
  const q = placed(o, { y: -1 });
  const p = box(V, [664, 474], [768, 581], 2.4);
  base(q, detail, p, 2.4, { foot: 0.12, high: 0.25, trim: false, color: LIGHT });
  if (detail < 1) return;
  const [cx, cz] = [(p[0] + p[2]) / 2, (p[1] + p[3]) / 2];
  flight(q, detail, facade([p[2], 0], [0, -1]), -cz - 1.8, -cz + 1.8, 0, 1.7, 2, 0.34);
  flight(q, detail, facade([p[0], 0], [0, 1]), cz - 1.7, cz + 1.7, 0, 1.3, 1, 0.43);
  const w = (a, b, h, rag = 0.3, seed = 0, color = STONE) => run(q, detail, box(V, a, b), -1.2, h + 1.2, { rag: rag * (h / (h + 1.2)), seed, color });
  // Northern line, western retaining wall with its gate, the ruined houses in the southern corner.
  w([580, 208], [735, 218], 0.9, 0.3, 1);
  w([735, 196], [745, 266], 0.8, 0.3, 2);
  w([738, 178], [838, 190], 1.5, 0.3, 3);
  w([745, 266], [830, 274], 0.8, 0.3, 4);
  w([568, 225], [586, 306], 1.3, 0.3, 5, RUBBLE);
  w([556, 326], [582, 556], 1.5, 0.35, 6);
  w([570, 586], [588, 672], 1.1, 0.35, 7);
  w([590, 663], [652, 672], 1, 0.3, 8);
  w([642, 672], [654, 742], 0.9, 0.4, 9);
  w([588, 684], [622, 742], 2.2, 0.35, 10, LIGHT);
  w([632, 756], [668, 856], 2.3, 0.35, 11, LIGHT);
  w([632, 858], [800, 886], 1.7, 0.4, 12);
  w([776, 768], [815, 858], 2.4, 0.3, 13, LIGHT);
  w([668, 750], [746, 762], 0.7, 0.3, 14);
  w([815, 876], [888, 892], 1.2, 0.2, 15);
  if (detail < 2) return;
  block(q, 'stone', ...box(V, [748, 226], [770, 246]), -1, 0.7, STONE);
  // The levelled plots with stone borders between the streets.
  for (const [x0, y0, x1, y1] of [[118, 738, 242, 893], [240, 780, 342, 906], [322, 912, 468, 1070]])
    for (const [a, b] of [[[x0, y0], [x1, y0 + 5]], [[x0, y1 - 5], [x1, y1]], [[x0, y0 + 5], [x0 + 5, y1 - 5]], [[x1 - 5, y0 + 5], [x1, y1 - 5]]]) block(q, 'stone', ...box(V, a, b), -3, x0 > 300 ? -1.4 : -1.65, LIGHT);
}

// ------------------------------------------------------------------------------------ the street

/** The Temple of the Frescoes: a lower storey with a gallery on three sides and a small temple on its roof. */
function frescoes(out, detail) {
  const o = placed(out, { x: -70.9, y: 0, z: 18.2, turn: -2.5 });
  const [hx, hz, h, t] = [4.3, 3.9, 3.6, 0.7];
  const ringOf = outwardRing(rect(-hx, -hz, hx, hz));
  const [W, X, Q, E] = ['w', 's', 'n', 'e'].map((s) => sideOf(s, hx, hz));
  if (detail < 2) {
    block(o, 'pale', -hx, -hz, hx, hz, -1.2, h, WALL, { topColor: ROOF });
    if (detail) {
      for (const i of range(5)) flat(o, 'dark', W, -2.95 + i * 1.22, -2.05 + i * 1.22, 0.2, 2.1, 0.12, SHADE);
      for (const i of range(4)) flat(o, 'dark', X, -3.4 + i * 1.3, -2.5 + i * 1.3, 0.2, 2.1, 0.12, SHADE);
    }
  } else {
    const wall = (F, l, holes) => {
      for (const [i, [a, b]] of between(-l, l, holes).entries()) stud(o, 'pale', F, a, b, -0.1, 2.15, -t, 0, i % 2 ? WALL : PIER, { top: false });
      flat(o, 'pale', F, -l, l, 2.15, h, 0, WALL);
      for (const [a, b] of holes) quad4(o, 'pale', F.P(a, 2.15, -t), F.P(b, 2.15, -t), F.P(b, 2.15, 0), F.P(a, 2.15, 0), INNER);
    };
    wall(W, hz, range(5).map((i) => [-2.98 + i * 1.22, -2.1 + i * 1.22]));
    wall(X, hx, range(4).map((i) => [-3.35 + i * 1.3, -2.45 + i * 1.3]));
    wall(Q, hx, range(3).map((i) => [-0.6 + i * 1.3, 0.3 + i * 1.3]));
    flat(o, 'pale', E, -hz, hz, -1, h, 0, STONE);
    // The gallery floor and the painted inner wall (painting left out).
    quad4(o, 'stone', [-hx, 0.12, hz], [hx, 0.12, hz], [hx, 0.12, -hz], [-hx, 0.12, -hz], FLOOR);
    block(o, 'pale', -hx + 2, -hz + 1.7, hx - 0.8, hz - 1.7, 0, 2.5, LIGHT, { top: false });
    flat(o, 'dark', facade([-hx + 2, 0], [0, 1]), -0.45, 0.45, 0.1, 1.8, 0.12, SHADE);
    quad4(o, 'pale', [-hx + 0.1, 2.5, hz - 0.1], [hx - 0.1, 2.5, hz - 0.1], [hx - 0.1, 2.5, -hz + 0.1], [-hx + 0.1, 2.5, -hz + 0.1], INNER);
    sweep(o, 'pale', ringOf, [[0, 2.3], [0.2, 2.34, INNER], [0.2, 2.54, LIGHT], [0.05, 2.58, LIGHT]], LIGHT);
    sweep(o, 'pale', ringOf, [[0, 2.98], [0.2, 3.02, INNER], [0.2, 3.2, LIGHT], [0.24, h, PIER], [-0.1, h, ROOF], [-0.12, h - 0.12, LICHEN]], LIGHT);
    cap(o, 'pale', offset(ringOf, -0.12), h - 0.12, ROOF);
    // Three niches of the frieze over the western front, the masks at its corners.
    for (const u of [-2.4, 0, 2.4]) {
      flat(o, 'dark', W, u - 0.32, u + 0.32, 2.66, 3.4, 0.14, INNER);
      for (const s of [-1, 1]) stud(o, 'pale', W, u + s * 0.45 - 0.1, u + s * 0.45 + 0.1, 2.6, 3.5, -0.1, 0.3, PIER, { bottom: true });
    }
    for (const s of [-1, 1]) stud(o, 'pale', W, s * (hz - 0.3) - 0.3, s * (hz - 0.3) + 0.3, 2.58, 3.02, -0.1, 0.18, LIGHT, { bottom: true });
    block(o, 'stone', -hx - 0.35, -hz - 0.35, hx + 0.35, hz + 0.35, -1.2, 0.1, STONE);
  }
  casa(placed(o, { x: -1.1, y: h - 0.12, z: 0 }), detail, { w: 3.7, d: 4.9, h: 3.3, f: 0.12, doors: [['w', 0, 0.85, 1.35]], niche: 'w' });
  if (detail < 1) return;
  block(o, 'stone', -2, hz + 0.3, 3.1, hz + 2.4, -1.2, 0.3, RUBBLE);
  if (detail < 2) return;
  for (const b of [[hx + 0.3, -hz + 0.5, hx + 5, -hz + 1.1], [hx + 4.4, -hz + 1.1, hx + 5, hz - 1.6], [hx + 0.3, hz - 1.6, hx + 5, hz - 1]]) run(o, detail, b, -1.2, 2, { rag: 0.12 });
}

/** The House of the Columns: a long roofless hall on a platform, with its row of columns to the south and a ruined western end. */
function pillars(out, detail) {
  const P = frame(out, [-57.6, -5.6], 0.2, -5);
  const { o, box, at } = P;
  if (detail > 0) extrude(o, 'stone', [[540, 632], [640, 632], [640, 1030], [700, 1030], [700, 1172], [560, 1165], [430, 1120], [442, 840]].map((p) => at(Z, p)), -1.4, 0.8, RUBBLE, { top: true });
  base(o, detail, box(Z, [580, 640], [1238, 1072], 1), 1.1, { foot: 0.15, high: 0.2, trim: false });
  if (detail < 1) return block(o, 'stone', ...box(Z, [600, 640], [1190, 960], 4), 1, 4.4, STONE, { topColor: INNER });
  base(placed(o, { y: 1.1 }), detail, box(Z, [605, 650], [1215, 968], 1.4), 0.35, { foot: 0, high: 0.1, trim: false });
  const y = 1.45;
  const w = (a, b, h, seed, more = {}) => run(o, detail, box(Z, a, b, h), y, h, { rag: 0.16, seed, ...more });
  w([640, 632], [1140, 670], 3, 1);
  const inner = box(Z, [650, 714], [1100, 765], 3);
  run(o, detail, inner, y, 3.4, { rag: 0.12, seed: 4, color: LIGHT, gaps: [[(inner[0] + inner[2]) / 2 - 0.2, (inner[0] + inner[2]) / 2 + 1.3, 2]] });
  w([600, 640], [655, 900], 3.4, 7);
  w([600, 900], [762, 946], 3.2, 9, { color: LIGHT, rag: 0.05 });
  band(o, detail, box(Z, [600, 900], [762, 946], 3.2), y + 2.3);
  w([1100, 672], [1185, 960], 3.3, 11, { rag: 0.3 });
  w([735, 850], [762, 900], 2.6, 13);
  columns(o, detail, [812, 880, 950, 1022].map((x) => at(Z, [x, 930], 2)), y, 2.5);
  columns(o, detail, [[812, 850, 0.55], [890, 848, 0.8], [960, 850, 0.6], [1035, 850, 0.7]].map(([x, z, k]) => [...at(Z, [x, z], 2), k]), y, 2.4);
  columns(o, detail, [[505, 850], [505, 905], [505, 965], [548, 1010]].map(([x, z], i) => [...at(Z, [x, z], 2), i ? 1 : 0.8]), 0.8, 2.3, 0.24);
  if (detail < 2) return;
  for (const [a, b] of [[[695, 1022], [765, 1150]], [[872, 1040], [1002, 1100]]]) {
    const p = box(Z, a, b);
    flight(o, detail, facade([0, p[1] + 0.4], [1, 0]), p[0] + 0.4, p[2] - 0.4, 0, 1.1, p[3] - p[1] - 0.2, 0.37);
    for (const [u, v] of [[p[0] - 0.4, p[0] + 0.4], [p[2] - 0.4, p[2] + 0.4]]) block(o, 'stone', u, p[1], v, p[3] - 0.3, -1.2, 1.15, STONE);
  }
}

/** The Halach Uinic or Great Palace: a hall of columns on a broad platform, with a vaulted end room and a thatched shelter over its shrine. */
function halach(out, detail) {
  const o = placed(out, { x: -62, y: 0, z: -44.4, turn: -7.5 });
  base(o, detail, [-11.7, -7.7, 11.7, 7.6], 1.2, { foot: 0.15, high: 0.2, trim: false });
  const y = 1.55;
  if (detail < 1) return block(o, 'stone', -10.8, -6.8, 10.8, 1.8, 1, 4.8, STONE, { topColor: INNER });
  base(placed(o, { y: 1.2 }), detail, [-11, -7, 11, 3], 0.35, { foot: 0, high: 0.1, trim: false });
  const w = (b, h, seed, more = {}) => run(o, detail, b, y, h, { rag: 0.18, seed, ...more });
  w([-10.6, -6.8, 7.4, -5.8], 3.2, 1);
  w([-10.6, -3.4, 5.6, -2.4], 3.5, 4, { color: LIGHT, gaps: [[-7.2, -6.1, 2], [-1.2, 0, 2], [3, 4.1, 2]] });
  w([-10.6, -5.8, -9.6, 1.6], 2.7, 7, { rag: 0.4 });
  w([8.6, -6.8, 10.6, -5.2], 3.6, 9);
  w([4.6, -6.8, 6.2, -4.6], 3.4, 10);
  columns(o, detail, [[-7.4, 1.8], [-4.9, 1.8], [-2.4, 1.8], [0.4, 1.8]], y, 2.3);
  columns(o, detail, [[9.9, -3.9, 0.9], [9.9, -2.4]], y, 2.2);
  casa(placed(o, { x: 7.6, y, z: 0.2 }), detail, { w: 5, d: 4.6, h: 4, f: 0.05, doors: [['s', -0.2, 1.3, 2.1]] });
  // Thatched shelter behind the end room.
  const ring0 = outwardRing(rect(0.6, -6.2, 6.4, -1.4));
  sweep(o, 'thatch', ring0, [[-0.6, y + 2.9], [0.1, y + 2.9], [-2.2, y + 4.6]], THATCH);
  cap(o, 'thatch', offset(ring0, -2.2), y + 4.6, THATCH);
  if (detail < 2) return;
  const X = facade([-1.5, 7.6], [1, 0]);
  flight(o, detail, X, -2, 2, 0, 1.2, 1.3, 0.3);
  for (const s of [-1, 1]) stud(o, 'stone', X, s * 2.5 - 0.5, s * 2.5 + 0.5, -1.2, 1.25, -0.2, 1.5, STONE);
  block(o, 'stone', 3.5, 12.6, 6.6, 14.8, -1.2, 0.8, RUBBLE);
}

/** The House of the Chultun: two ruined blocks either side of the cistern under its thatched shelter. */
function chultun(out, detail) {
  const o = placed(out, { x: -93.6, y: 0, z: 18.9, turn: -2.5 });
  base(o, detail, [-6.8, -11, 6.8, 11], 1, { foot: 0.15, high: 0.2, trim: false });
  room(o, detail, [-5.4, -9.8, 5, -3], 0.9, 1, 3, { e: [[-7, -5.8, 2]], rag: 0.35, seed: 2, color: LIGHT });
  room(o, detail, [-5.6, 2.6, 5.4, 9.8], 0.9, 1, 2.8, { e: [[5.6, 6.8, 0]], rag: 0.4, seed: 6 });
  if (detail < 1) return;
  run(o, detail, [-5.4, -3, -4.5, 2.6], 1, 2.2, { rag: 0.4, seed: 3 });
  block(o, 'stone', -1.3, -1.8, 1.3, 1, 1, 2.6, INNER);
  sweep(o, 'thatch', range(8).map((i) => [2.4 * Math.cos((i * Math.PI) / 4), -0.4 + 2.4 * Math.sin((i * Math.PI) / 4)]).reverse(), [[-0.6, 2.6], [0, 2.6], [-0.9, 3.6], [-2.1, 4]], THATCH);
  if (detail > 1) flight(o, detail, facade([6.8, 0], [0, -1]), -1.6, 1.6, 0, 1, 1.5, 0.33);
}

// ------------------------------------------------------------------------------------ the north, the south and the sea

/** The Temple of the Wind on a round base, high on its rock over the cove. */
function wind(out, detail) {
  const o = placed(out, { x: 28.6, y: 1, z: -106.2, turn: -12 });
  const n = pick(detail, 8, 10, 14, 20);
  const round = (r) => range(n).map((i) => [r * Math.cos((-2 * Math.PI * i) / n), r * Math.sin((-2 * Math.PI * i) / n)]);
  sweep(o, 'stone', round(4.3), detail > 1 ? [[0.2, -2], [0, 1, RUBBLE], [0.15, 1.05, STONE], [0.1, 1.3, LIGHT]] : [[0.2, -2], [0.1, 1.3, STONE]], STONE);
  cap(o, 'stone', offset(round(4.3), 0.1), 1.3, FLOOR);
  casa(placed(o, { x: 0.3, y: 1.3, z: 0 }), detail, { w: 4.4, d: 3.9, h: 3, f: 0.1, doors: [['s', 0, 1, 1.75], ['e', 0, 0.6, 1.2]] });
}

/** The cliffs as ledges of broken rock: stations along the edge [x, z, seaward normal, ground behind, top of the edge]. */
const CLIFFS = {
  castillo: [
    [-16.0, -43.0, 0.12, -0.99, 0.5, -0.8], [-11.4, -42.4, 0.12, -0.99, 0.2, -1.3], [-6.8, -41.9, 0.13, -0.99, -0.1, -1.5], [-2.2, -41.3, 0.13, -0.99, -0.2, -1.4],
    [2.3, -40.7, 0.13, -0.99, -0.1, -1.3], [6.9, -40.0, 0.14, -0.99, 0.2, -1.0], [11.5, -39.4, 0.16, -0.99, 0.6, -0.7], [16.0, -38.6, 0.17, -0.99, 0.7, -0.5],
    [20.6, -37.8, 0.34, -0.94, -0.1, -1.3], [25.1, -36.9, 0.51, -0.86, -1.1, -2.3], [28.1, -33.4, 0.72, -0.69, -1.1, -2.3], [31.1, -29.8, 0.87, -0.49, -1.3, -2.5],
    [32.5, -25.5, 0.92, -0.39, -1.0, -2.2], [34.0, -21.1, 0.97, -0.24, -0.8, -2.0], [35.1, -16.6, 0.98, -0.18, -0.6, -1.8], [35.5, -12.0, 0.99, -0.12, -0.1, -1.3],
    [35.9, -7.4, 1.0, -0.07, 0.3, -0.9], [36.3, -2.8, 1.0, -0.04, 0.8, -0.4], [36.4, 1.8, 1.0, -0.02, 1.2, -0.0], [36.3, 6.4, 1.0, 0.01, 1.6, 0.4],
    [36.2, 11.0, 1.0, 0.07, 1.9, 0.7], [36.0, 15.7, 0.99, 0.13, 2.0, 0.8], [35.2, 20.2, 0.98, 0.19, 1.5, 0.3], [34.0, 24.6, 0.97, 0.24, 1.1, -0.2],
    [32.8, 29.1, 0.96, 0.26, 0.9, -0.4], [31.6, 33.6, 0.96, 0.27, 1.0, -0.2], [30.3, 38.0, 0.97, 0.26, 1.6, 0.4], [29.0, 42.5, 0.98, 0.21, 2.7, 1.5],
    [27.9, 46.9, 0.99, 0.16, 3.4, 2.3], [27.7, 51.5, 0.99, 0.11, 3.8, 3.1], [27.4, 56.2, 1.0, 0.01, 4.1, 3.8], [27.1, 60.8, 1.0, -0.07, 4.2, 4.2],
    [27.8, 65.3, 0.99, -0.14, 4.4, 4.5], [28.9, 69.8, 1.0, -0.08, 4.5, 4.5], [29.9, 74.2, 1.0, 0.05, 4.6, 4.4], [28.5, 78.6, 0.99, 0.17, 4.6, 4.2],
    [27.0, 83.0, 0.97, 0.24, 4.5, 4.0], [25.9, 87.5, 0.98, 0.18, 4.1, 3.7], [25.6, 92.1, 0.99, 0.1, 3.7, 3.3], [25.2, 96.7, 1.0, 0.02, 3.3, 2.9],
    [25.1, 101.3, 1.0, -0.02, 3.0, 2.6], [25.5, 105.9, 0.99, -0.13, 2.7, 2.2], [25.9, 110.5, 0.96, -0.27, 2.3, 1.9], [27.6, 114.7, 0.93, -0.37, 1.9, 1.4],
    [30.0, 118.6, 0.9, -0.43, 1.3, 0.8], [32.2, 122.7, 0.91, -0.42, 0.9, 0.3], [33.8, 127.0, 0.93, -0.38, 0.5, -0.2], [35.3, 131.4, 0.96, -0.27, 0.4, -0.4],
    [36.9, 135.7, 0.98, -0.21, 0.3, -0.3], [37.3, 140.3, 0.99, -0.14, 0.3, -0.3], [37.6, 144.9, 1.0, -0.06, 0.4, -0.2], [37.8, 149.5, 1.0, -0.05, 0.4, -0.1],
    [38.1, 154.2, 1.0, -0.04, 0.3, -0.1], [38.2, 158.8, 1.0, -0.03, 0.3, -0.0], [38.3, 163.4, 1.0, -0.04, 0.2, -0.0], [38.4, 168.0, 1.0, -0.06, 0.3, 0.2],
    [38.8, 172.6, 1.0, -0.08, 0.7, 0.5], [39.3, 177.2, 0.99, -0.1, 1.1, 0.8], [39.8, 181.8, 0.99, -0.11, 1.4, 1.1], [40.4, 186.4, 0.99, -0.11, 1.7, 1.3],
    [40.9, 191.0, 0.99, -0.1, 1.8, 1.4], [41.3, 195.6, 1.0, -0.1, 1.9, 1.6], [41.7, 200.2, 1.0, -0.09, 2.1, 1.7], [42.2, 204.8, 1.0, -0.09, 2.2, 1.8],
    [42.6, 209.4, 1.0, -0.09, 2.5, 2.0], [43.0, 214.0, 1.0, -0.09, 2.6, 2.1],
  ],
  wind: [
    [12.0, -90.0, -0.1, 1.0, -1.1, -0.8], [16.6, -89.5, -0.02, 1.0, -1.9, -2.9], [21.2, -89.1, 0.03, 1.0, -0.5, -2.0], [25.8, -89.7, 0.14, 0.99, -0.0, -0.5],
    [30.3, -90.5, 0.3, 0.96, 0.3, -0.1], [34.6, -92.0, 0.44, 0.9, 0.9, 0.5], [38.5, -94.4, 0.65, 0.76, 1.0, 0.5], [41.7, -97.5, 0.83, 0.56, -0.1, -0.5],
    [43.5, -101.8, 0.96, 0.29, -0.9, -1.3], [44.2, -106.2, 1.0, 0.02, -1.1, -1.6], [43.5, -110.7, 0.96, -0.28, -0.8, -1.2], [42.1, -114.9, 0.87, -0.49, -0.1, -0.6],
    [38.8, -118.2, 0.7, -0.72, 1.0, 0.6], [35.5, -121.5, 0.49, -0.87, 0.3, -0.1], [31.2, -122.7, 0.31, -0.95, -0.1, -0.6], [26.6, -123.5, 0.08, -1.0, -0.5, -0.9],
    [22.1, -123.7, -0.04, -1.0, -0.6, -2.1], [17.5, -122.8, -0.11, -0.99, -1.3, -3.2], [13, -122, -0.18, -0.98, -1.7, -1.4],
  ],
};
function crag(out, detail, all, seed) {
  const every = pick(detail, 6, 3, 1, 1);
  const list = all.filter((_, i) => i % every === 0 || i === all.length - 1);
  const jig = (k, j) => (((k * 43 + j * 29 + seed * 11) % 19) / 18) * 2 - 1;
  const rough = detail > 1 ? 1 : 0.4;
  const rows = list.map(([x, z, nx, nz, low, top], k) => {
    const at = (d, y) => [x + nx * d, y, z + nz * d];
    const j = (i, a) => jig(k, i) * a * rough;
    const deep = top + 6.6;
    const line = [at(-7, low), at(-1.8 + j(1, 0.9), (low + top) / 2 + 0.35 + j(2, 0.25)), at(j(3, 1.1), top + j(4, 0.5)), at(1.3 + j(5, 0.8), top - deep * 0.3 + j(6, 0.6)), at(1.9 + j(7, 0.9), top - deep * 0.62 + j(8, 0.6)), at(3.3 + j(9, 0.8), -6.8)];
    return detail > 1 ? line : [line[0], line[2], line[5]];
  });
  const n = rows[0].length;
  for (let k = 0; k + 1 < rows.length; k++)
    for (const i of range(n - 1)) {
      const [a, b, c, d] = [rows[k][i], rows[k + 1][i], rows[k + 1][i + 1], rows[k][i + 1]];
      const [, , nx, nz] = list[k];
      const up = detail > 1 ? i < 1 : i === 0;
      const dir = up ? UP : [nx, i === 1 && detail > 1 ? 2 : 0.4, nz];
      const slot = up ? 'thatch' : 'stone';
      const tint = (q) => (up ? ((k + q) % 3 ? GREEN : DRY) : [ROCK, STONE, RUBBLE, ROCK, LICHEN, LIGHT][(k * 5 + i * 3 + q) % 6]);
      const [p, q] = (k + i) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      face(out, slot, p, dir, tint(0));
      face(out, slot, q, dir, tint(1));
    }
}
/** Smaller ruins as plain masses on their mapped plans: x0, z0, x1, z1, ground, height, stair side. */
const PLATFORMS = [
  [-68.8, -140.3, -56, -130.5, 0, 1.2, 'w'],
  [-67.4, -117, -60.6, -107.7, 0, 0.8, 'e'],
  [-67.5, -104.6, -60.7, -95.2, 0, 0.8, 'e'],
  [-85.8, -142.6, -78.3, -133.2, 0, 0.9, 'e'],
  [-82.3, -164, -75.2, -152.1, 0, 0.8, 'e'],
  [-96, 122.8, -88.5, 132.2, 1, 1, 'e'],
  [-60.8, 16.8, -55.9, 22.2, 0, 0.9, 'w'],
  [-91, -28, -84, -19, 0, 0.5],
  [-90, -36, -85, -31, 0, 0.6],
];

function outlying(out, detail) {
  // The House of the Northwest: one long wall with its door and cornice still stands.
  {
    const o = placed(out, { x: -63.1, y: 0, z: -152.6, turn: -3 });
    base(o, detail, [-5.6, -7.8, 5.6, 7.8], 0.6, { foot: 0.1, high: 0.15, trim: false });
    if (detail < 1) block(o, 'stone', -4.8, -7, 4.6, 7, 0.5, 4, STONE, { topColor: INNER });
    else {
      run(o, detail, [-4.8, -7, -3.8, 7], 0.6, 3.5, { rag: 0.08, seed: 2, color: LIGHT, gaps: [[-5.8, -4.6, 2.1]] });
      run(o, detail, [-3.8, -7, 4.6, -6], 0.6, 3, { rag: 0.35, seed: 5 });
      run(o, detail, [-3.8, 6, 4.6, 7], 0.6, 3, { rag: 0.35, seed: 8 });
      run(o, detail, [0, -6, 0.9, 6], 0.6, 2.4, { rag: 0.4, seed: 9, gaps: [[-1, 1, 0]] });
      band(o, detail, [-4.8, -7, -3.8, 7], 3);
      columns(o, detail, [[4, -3.6], [4, -1.2, 0.7], [4, 1.2], [4, 3.6, 0.6]], 0.6, 2.2);
    }
  }
  // The House of the Cenote over its cave by the northern wall.
  {
    const o = placed(out, { x: -1.5, y: -0.3, z: -175.2 });
    base(o, detail, [-5.7, -5.3, 5.7, 5.3], 0.7, { foot: 0.1, high: 0.15, trim: false, color: RUBBLE });
    casa(placed(o, { x: -0.6, y: 0.7, z: -0.8 }), detail, { w: 8.6, d: 6.6, h: 3.1, f: 0.06, doors: [['s', -1.4, 1, 1.9], ['s', 0, 1, 1.9], ['s', 1.4, 1, 1.9]] });
  }
  if (detail < 1) return;
  for (const [i, [x0, z0, x1, z1, y, h, side]] of PLATFORMS.entries()) {
    const o = placed(out, { x: (x0 + x1) / 2, y, z: (z0 + z1) / 2, turn: -2 });
    const [hx, hz] = [(x1 - x0) / 2, (z1 - z0) / 2];
    base(o, detail, [-hx, -hz, hx, hz], h, { foot: 0.1, high: 0.15, trim: false, color: i % 2 ? STONE : LIGHT });
    if (side && detail > 1) flight(o, detail, sideOf(side, hx, hz), -1.3, 1.3, 0, h, h * 1.1, 0.3);
  }
  // Ruins in the wood to the south: broken walls on low platforms.
  const heap = (b, y, h, seed) => {
    const o = placed(out, { y });
    base(o, detail, [b[0] - 0.5, b[1] - 0.5, b[2] + 0.5, b[3] + 0.5], 0.7, { foot: 0.1, high: 0.15, trim: false, color: RUBBLE });
    room(o, detail, b, 0.9, 0.7, h, { rag: 0.4, seed, w: [[(b[1] + b[3]) / 2 - 0.6, (b[1] + b[3]) / 2 + 0.6, 0]] });
  };
  heap([-40.4, 95.2, -36, 122.6], 1, 2, 1);
  heap([-47, 95.2, -41.4, 103.6], 1, 1.8, 3);
  heap([-46.2, 116, -41.4, 122.8], 1, 1.8, 5);
  heap([-9, 151.1, 1.6, 155.6], 5.4, 2.4, 2);
  heap([-1.4, 156.6, 2.6, 169.6], 5.4, 2.2, 4);
  {
    const o = placed(out, { x: 21.8, y: 2.1, z: 170.3, turn: 14 });
    base(o, detail, [-2.6, -2.9, 2.6, 2.9], 0.7, { foot: 0.1, high: 0.15, trim: false });
    casa(placed(o, { y: 0.7 }), detail, { w: 3.2, d: 3.6, h: 2.6, f: 0.08, doors: [['w', 0, 0.8, 1.5]] });
  }
  if (detail < 2) return;
  // Low walls along the streets.
  const w = (a, b, h, seed) => run(out, detail, [...Z(...a), ...Z(...b)], -1.2, h + 1.2, { rag: 0.15, seed, color: seed % 2 ? STONE : LIGHT });
  w([20, 760], [190, 785], 0.8, 1);
  w([185, 570], [225, 760], 0.8, 2);
  w([22, 620], [62, 755], 0.7, 3);
  w([215, 435], [245, 570], 0.6, 4);
  w([240, 425], [300, 450], 0.6, 5);
  w([285, 185], [330, 425], 0.7, 6);
  w([72, 430], [180, 455], 0.6, 7);
  w([62, 455], [90, 555], 0.6, 8);
  w([700, 280], [1010, 305], 0.7, 9);
  w([1010, 318], [1135, 340], 0.7, 10);
  w([720, 205], [840, 215], 0.4, 11);
  w([575, 230], [720, 262], 0.8, 12);
  w([575, 100], [602, 230], 0.8, 13);
  w([632, 110], [658, 230], 0.7, 14);
  block(out, 'stone', ...Z(910, 1350), ...Z(950, 1388), -1.2, 0.6, STONE);
}

// ------------------------------------------------------------------------------------ the city wall

/** The wall as it lies: a broad bank of rough stone, its crest and sides uneven, with stations [x, z, ground] and gates between the runs. */
function bank(out, detail, line, seed, { w = 6.6, h = 3.1 } = {}) {
  const step = pick(detail, 60, 24, 11, 5.5);
  const pts = [];
  let total = 0;
  const long = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  const full = long.reduce((a, b) => a + b, 0);
  const n = Math.max(1, Math.round(full / step));
  for (const k of range(n + 1)) {
    let s = (full * k) / n,
      i = 0;
    while (i < long.length - 1 && s > long[i]) s -= long[i++];
    const f = Math.min(1, s / long[i]);
    pts.push([0, 1, 2].map((j) => line[i][j] + (line[i + 1][j] - line[i][j]) * f));
  }
  total = pts.length;
  const [d0, d1] = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]];
  const across = Math.abs(d0) > Math.abs(d1) ? [0, 1] : [1, 0];
  const jig = (k, j) => (((k * 41 + j * 23 + seed * 7) % 17) / 16) * 2 - 1;
  const cut = pts.map(([x, z, y], k) => {
    const edge = k === 0 || k === total - 1 ? 0 : 1;
    const H = h * (1 + (detail > 1 ? 0.24 : 0.08) * jig(k, 0) * edge);
    const at = (d, Y) => [x + across[0] * d, y + Y, z + across[1] * d];
    return [at(-w / 2 - 0.5, -1.4), at(-w / 2 + 0.35 * jig(k, 1), H * 0.82), at(-w * 0.18, H * (1 + 0.1 * jig(k, 2))), at(w * 0.24, H * (0.97 + 0.1 * jig(k, 3))), at(w / 2 + 0.35 * jig(k, 4), H * 0.78), at(w / 2 + 0.5, -1.4)];
  });
  const tint = [STONE, LIGHT, ROCK, LIGHT, STONE];
  for (let k = 0; k + 1 < total; k++)
    for (const j of range(5)) {
      const [a, b, c, d] = [cut[k][j], cut[k + 1][j], cut[k + 1][j + 1], cut[k][j + 1]];
      const s = j < 2 ? -1 : j > 2 ? 1 : 0;
      const dir = [across[0] * s, j === 0 || j === 4 ? 0.2 : 1.6, across[1] * s];
      const color = (k * 5 + j * 3 + seed) % 7 === 0 ? RUBBLE : tint[j];
      face(out, 'stone', [a, b, c], dir, color);
      face(out, 'stone', [a, c, d], dir, color);
    }
  for (const [k, l] of [[0, 1], [total - 1, total - 2]]) face(out, 'stone', cut[k], [pts[k][0] - pts[l][0], 0, pts[k][1] - pts[l][1]], STONE);
  if (detail > 2) for (let k = 1; k + 1 < total; k++) {
    // Single stones on the crest.
    const [x, z, y] = pts[k];
    const d = jig(k, 5) * w * 0.28;
    block(out, 'stone', x + across[0] * d - 0.55, z + across[1] * d - 0.45, x + across[0] * d + 0.55, z + across[1] * d + 0.45, y + h * 0.75, y + h * (1.12 + 0.1 * jig(k, 6)), k % 2 ? LIGHT : RUBBLE);
  }
}
/** A narrow gate through the wall, roofed with slabs. */
function gate(out, detail, [x, z, y], alongX) {
  if (detail < 1) return;
  const [a, b] = alongX ? [0.95, 3.1] : [3.1, 0.95];
  block(out, 'stone', x - a, z - b, x + a, z + b, y + 2.1, y + 3, LIGHT, { bottom: true });
}
const WALLS = [
  [[-133.4, -181, 0.5], [-133.8, -164, 0], [-135.2, -128, 0.6], [-136.3, -100, 0.4], [-138, -60, 0.4], [-139.8, -8, -0.4], [-141.5, 45.2, -1]],
  [[-141.4, 46.8, -1], [-141, 62, -0.8], [-139.8, 92, 0.5], [-138, 140, 1], [-136.3, 180, 1.2], [-135, 214, 2.4]],
  [[-129, -184.4, 0.5], [-100, -185.8, 0.1], [-74.7, -186.6, 0]],
  [[-73.3, -186.7, 0], [-40, -187.6, -0.2], [8.8, -188.7, -0.6]],
  [[10.2, -188.7, -0.6], [14, -189, -1.6], [20, -189.2, -3.2], [27, -189.4, -4]],
  [[-125.6, 222.8, 3.2], [-108, 222.8, 4.7], [-87.9, 222.8, 6.6]],
  [[-86.5, 222.8, 6.8], [-60, 222.7, 8.2], [-41.2, 222.6, 8.8]],
  [[-39.8, 222.5, 8.9], [-20, 222.4, 8.7], [-6, 222.3, 7.8], [12, 222.1, 5.2], [33, 221.8, 3]],
];
const GATES = [[-141.45, 46, -1, false], [-74, -186.6, 0, true], [9.5, -188.7, -0.6, true], [-87.2, 222.8, 6.7, true], [-40.5, 222.6, 8.85, true]];

/** The watchtowers on the corners of the wall: a stepped base and a small temple. */
function tower(out, detail, x, y, z, [w, d], doors) {
  const o = placed(out, { x, y, z });
  base(o, detail, [-w / 2, -d / 2, w / 2, d / 2], 1.9, { foot: 0.2, high: 0.4, trim: false, color: RUBBLE });
  if (detail > 0) base(placed(o, { y: 1.9 }), detail, [-w / 2 + 0.7, -d / 2 + 0.6, w / 2 - 0.7, d / 2 - 0.6], 0.9, { foot: 0, high: 0.2, trim: false });
  casa(placed(o, { y: 2.8 }), detail, { w: 4, d: 3.6, h: 2.8, f: 0.06, doors });
}

function city(out, detail) {
  for (const [i, line] of WALLS.entries()) bank(out, detail, line, i);
  for (const [x, z, y, along] of GATES) gate(out, detail, [x, z, y], along);
  tower(out, detail, -131.4, 0.4, -182.6, [6.4, 6.4], [['e', 0, 0.8, 1.6], ['s', 0, 0.8, 1.6]]);
  tower(out, detail, -130.4, 2.8, 219.2, [9.6, 7.8], [['e', 0, 0.8, 1.6], ['n', 0, 0.8, 1.6]]);
}

function whole(out, detail) {
  const P = frame(out, [0, 14], 3, -2.2);
  castillo(P, detail);
  precinct(P, detail);
  descending(P, detail);
  lawn(P, detail);
  frescoes(out, detail);
  pillars(out, detail);
  halach(out, detail);
  chultun(out, detail);
  wind(out, detail);
  outlying(out, detail);
  city(out, detail);
  crag(out, detail, CLIFFS.castillo, 1);
  crag(out, detail, CLIFFS.wind, 2);
}
export const raw = {
  skyline: (out) => whole(out, 0),
  district: (out) => whole(out, 1),
  street: (out) => whole(out, 2),
  closeup: (out) => whole(out, 3),
};
const over = ['dark', 'thatch', 'pale', 'stone'];
const level = (build, maxTriangles) => layered(outward(build, { maxTriangles }), { over });
export const buildSkyline = level(raw.skyline, 1000);
export const buildDistrict = level(raw.district, 4000);
export const buildStreet = level(raw.street, 16000);
export const buildCloseup = level(raw.closeup, 64000);
