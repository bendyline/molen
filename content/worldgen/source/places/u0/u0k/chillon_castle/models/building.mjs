/**
 * Chillon Castle (Château de Chillon), Veytaux, on a rock in Lake Geneva: the keep, the long lake front of the
 * great halls with its stepped gables, three horseshoe towers and the clock tower towards the road, the covered
 * walks between them, the south wall with its machicolations and corner turret, and the roofed bridge over the moat.
 *
 * Frame (footprint.json): the middle of the castle at the origin, +Z out over the lake (west), -Z to the road,
 * +X along the shore to the south. Y = 0 is the lake (372 m); the castle stands on its own rock below that.
 * Plan and every roof's height from the federal LiDAR surface model (swissSURFACE3D), since the mapped outlines
 * follow roofs that lean in the aerial photograph; windows, balconies and corbels from photographs.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  rock: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.97 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const PALE = rgb('e6decb'),
  STONE = rgb('dfd7c2'),
  WARM = rgb('cfc3a8'),
  AGED = rgb('a79c84'),
  LIME = rgb('ece8dd'),
  LIME_OLD = rgb('f1ede3'), // the south wall's limewash
  FOOT = rgb('dcd4bf'),
  ROCK = rgb('8a8576'),
  ROCK_DARK = rgb('6d6a5f'),
  COURT = rgb('a8a192'),
  LAWN = rgb('7f9457'),
  HEDGE = rgb('4f6b3c'),
  TILE = rgb('6b5f52'),
  TILE_RED = rgb('7c5f4e'),
  TILE_NEW = rgb('a98e67'),
  TILE_TAN = rgb('a0855f'),
  BRIDGE_TILE = rgb('a4684a'),
  RED = rgb('b5573a'),
  TIMBER = rgb('6a5442'),
  TIMBER_DARK = rgb('4b3d33'),
  GLASS = rgb('3a4148'),
  DARK = rgb('2f2c28'),
  OCHRE = rgb('a5785a'),
  FLAG = rgb('c8322d'),
  WHITE = rgb('f0ece2'),
  LEAD = rgb('6f7a80');

const OVER = ['stone', 'trim', 'roof', 'wood', 'glass', 'rock'];
const FLOOR = -3; // the walls go down into the rock

// The lake wall from the north-west corner round to the south-east turret: [x, z].
const L1 = [-39.5, 19.2],
  L2 = [-12.3, 29.1],
  G1 = [-4.7, 28.8],
  G2 = [4.6, 28.1],
  L4 = [31, 23.6],
  L5 = [35.6, 22.2],
  K1 = [40.6, 19.9],
  K2 = [45.2, 16.6],
  K3 = [55, -3.8];
const KEEP = [[-9.7, -1.9], [-7.4, 9.8], [2.3, 8.0], [-0.1, -3.7]];

// ------------------------------------------------------------------------------ helpers

const pick = (detail, ...values) => values[detail];
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((v, i) => v - b[i]);
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
/** A polygon turned to look along dir. */
function facing(out, slot, points, dir, color) {
  const n = cross(less(points[1], points[0]), less(points[2], points[0]));
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}
/** An arched opening's outline: foot, head, foot. */
function arch(u, half, low, spring, steps, rise = 1) {
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y * rise]), [u + half, low]];
}
/** A wall panel u0..u1, y0..y1 with an arched hole. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1),
    [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-3) quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
/** The inside faces of a hole between two depths. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** A flat band between two outlines, b outside a, with its outer edge. */
function band(out, slot, F, a, b, d, color, back) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), color);
    if (back !== undefined)
      quad4(out, slot, F.P(...b[i], back), F.P(...b[i], d), F.P(...b[i + 1], d), F.P(...b[i + 1], back), color);
  }
}
const pane = (out, slot, F, hole, d, color) => fan(out, slot, hole.map(([u, y]) => F.P(u, y, d)).reverse(), color);

/** A stone figure of height h: robe, shoulders, head and arms. */
function figure(out, slot, x, y, z, h, color, { n = 8, arm = 1, turn = 0, lift = 0.1, wide = 1 } = {}) {
  const r = h * 0.15 * wide;
  if (n < 7) {
    lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.72, r, r * 0.8], [y + h * 0.86, r * 0.4, r * 0.4], [y + h, r * 0.3, r * 0.3]], Math.min(n, 5), color, { rotation: turn });
    return;
  }
  lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.1], [y + h * 0.3, r * 0.95, r * 0.85], [y + h * 0.52, r * 0.74, r * 0.66], [y + h * 0.7, r * 1.02, r * 0.72], [y + h * 0.82, r * 0.7, r * 0.5], [y + h * 0.87, r * 0.3, r * 0.3]], n, color, { rotation: turn });
  sphere(out, slot, [x, y + h * 0.93, z], [h * 0.064, h * 0.075, h * 0.064], color, 6, 4);
  if (!arm) return;
  const c = Math.cos(turn),
    s = Math.sin(turn);
  beam(out, slot, [x + c * r * 0.6, y + h * 0.74, z + s * r * 0.6], [x + c * r * 2, y + h * (0.74 + lift), z + s * r * 2], r * 0.4, r * 0.4, color);
  beam(out, slot, [x - c * r * 0.6, y + h * 0.75, z - s * r * 0.6], [x - c * r * 1.5, y + h * 0.5, z - s * r * 1.5 + r * 0.4], r * 0.4, r * 0.4, color);
}

/** A closed block from eight corners: the four below, then the four above in the same order. */
function brick(out, slot, p, color, bottom = false) {
  const mid = [0, 1, 2].map((i) => p.reduce((t, q) => t + q[i], 0) / 8);
  for (const f of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], ...(bottom ? [[0, 1, 2, 3]] : [])]) {
    const q = f.map((i) => p[i]);
    facing(out, slot, q, [0, 1, 2].map((i) => q.reduce((t, c) => t + c[i], 0) / 4 - mid[i]), color);
  }
}
/** A limb swept along points [x, y, half breadth across z, half depth] in the plane z = side. */
function limb(out, slot, path, n, color, side = 0) {
  const rings = path.map(([x, y, w, d], i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return Array.from({ length: n }, (_, j) => {
      const q = ((j + 0.5) / n) * Math.PI * 2,
        c = Math.cos(q) * d;
      return [x - t[1] * c, y + t[0] * c, side + Math.sin(q) * w];
    });
  });
  const mid = (r) => [0, 1, 2].map((i) => r.reduce((t, p) => t + p[i], 0) / n);
  for (let i = 0; i + 1 < rings.length; i++) {
    const [A, B] = [rings[i], rings[i + 1]],
      m = mid([...A, ...B].slice(0, 2 * n)).map((v) => v / 2);
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n,
        q = [A[j], A[k], B[k], B[j]],
        dir = [0, 1, 2].map((v) => (q[0][v] + q[1][v] + q[2][v] + q[3][v]) / 4 - m[v]);
      facing(out, slot, [q[0], q[1], q[2]], dir, color);
      facing(out, slot, [q[0], q[2], q[3]], dir, color);
    }
  }
  for (const [r, o] of [[rings[0], rings[1]], [rings.at(-1), rings.at(-2)]]) facing(out, slot, r, less(mid(r), mid(o)), color);
}
/** A horse of life size, 1.6 m at the withers, walking along +x; `raised` lifts one foreleg. */
function horse(out, slot, n, color, { raised = 1, rider = false, mane = true } = {}) {
  limb(out, slot, [[-0.8, 1.12, 0.2, 0.26], [-0.55, 1.2, 0.32, 0.36], [-0.1, 1.14, 0.31, 0.34], [0.35, 1.16, 0.3, 0.37], [0.68, 1.26, 0.2, 0.3]], n, color);
  limb(out, slot, [[0.45, 1.25, 0.18, 0.32], [0.82, 1.65, 0.13, 0.23], [0.98, 1.98, 0.1, 0.16]], n, color);
  limb(out, slot, [[0.88, 2.05, 0.1, 0.12], [1.12, 1.96, 0.105, 0.14], [1.48, 1.66, 0.06, 0.08]], n, color);
  const m = Math.max(3, n - 2);
  for (const s of [-1, 1]) {
    limb(out, slot, [[-0.6, 1.15, 0.13, 0.22], [-0.55 - s * 0.05, 0.74, 0.09, 0.12], [-0.76 - s * 0.08, 0.5, 0.055, 0.07], [-0.7 - s * 0.1, 0.08, 0.05, 0.06], [-0.62 - s * 0.1, 0, 0.08, 0.09]], m, color, s * 0.18);
    if (raised && s > 0) limb(out, slot, [[0.5, 1.05, 0.12, 0.17], [0.86, 0.88, 0.07, 0.09], [0.84, 0.5, 0.05, 0.055], [0.72, 0.4, 0.07, 0.07]], m, color, s * 0.17);
    else limb(out, slot, [[0.48, 1.05, 0.12, 0.17], [0.52, 0.56, 0.065, 0.075], [0.5, 0.1, 0.045, 0.05], [0.55, 0, 0.07, 0.08]], m, color, s * 0.17);
    facing(out, slot, [[0.86, 2.12, s * 0.07], [0.96, 2.12, s * 0.03], [0.94, 2.3, s * 0.07]], [0.3, 0, s], color);
  }
  limb(out, slot, [[-0.82, 1.32, 0.05, 0.06], [-1.06, 1.02, 0.09, 0.1], [-1.08, 0.42, 0.05, 0.05]], m, color);
  if (mane) limb(out, slot, [[0.28, 1.56, 0.04, 0.09], [0.62, 1.88, 0.05, 0.12], [0.8, 2.2, 0.04, 0.08]], 4, color);
  if (!rider) return;
  limb(out, slot, [[-0.06, 1.42, 0.24, 0.22], [-0.02, 1.7, 0.19, 0.15], [0, 2, 0.26, 0.17], [0.02, 2.14, 0.09, 0.09]], n, color);
  sphere(out, slot, [0.04, 2.27, 0], [0.12, 0.15, 0.11], color, Math.max(5, n), 4);
  for (const s of [-1, 1]) {
    limb(out, slot, [[0.02, 1.48, 0.1, 0.13], [0.32, 1.2, 0.08, 0.1], [0.16, 0.75, 0.06, 0.07], [0.34, 0.66, 0.05, 0.05]], m, color, s * 0.36);
    limb(out, slot, s > 0 ? [[0, 1.98, 0.08, 0.09], [0.1, 1.7, 0.07, 0.07], [0.42, 1.78, 0.05, 0.05]] : [[0, 1.98, 0.08, 0.09], [0.08, 1.68, 0.07, 0.07], [0.4, 1.6, 0.05, 0.05]], m, color, s * 0.31);
  }
}
/**
 * A moulding along a plan path [[x, z], ...]: profile points [out, up] from the wall's foot outward and over,
 * level(i) the height under it at each path point; sg says which side of the path is outside.
 */
function sweep(out, slot, path, profile, level, sg, color, from = 0) {
  const nrm = (i) => {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(-sg * (b[1] - a[1])) / l, (sg * (b[0] - a[0])) / l];
  };
  const at = path.map((_, i) => {
    const a = nrm(Math.max(0, i - 1)),
      b = nrm(Math.min(path.length - 2, i)),
      k = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
  });
  const P = (i, [d, y]) => [path[i][0] + at[i][0] * d, level(i) + y, path[i][1] + at[i][1] * d];
  for (let i = from; i + 1 < path.length; i++) {
    const n = nrm(i);
    for (let j = 0; j + 1 < profile.length; j++) {
      const [a, b] = [profile[j], profile[j + 1]],
        dir = [n[0] * (b[1] - a[1]), a[0] - b[0], n[1] * (b[1] - a[1])];
      facing(out, slot, [P(i, a), P(i + 1, a), P(i + 1, b), P(i, b)], dir, color);
    }
  }
}
/** A polygon in space turned to dir; bent ones go in as triangles. */
function sheet(out, slot, p, dir, color) {
  const n = unit(cross(less(p[1], p[0]), less(p[2], p[0])));
  const bent = p.length > 3 && p.slice(3).some((q) => Math.abs(less(q, p[0]).reduce((t, v, i) => t + v * n[i], 0)) > 1e-3);
  if (!bent) return facing(out, slot, p, dir, color);
  for (let i = 1; i + 1 < p.length; i++) facing(out, slot, [p[0], p[i], p[i + 1]], dir, color);
}
/** Weathering: single stones or runs of tiles in other tones, laid just over a flat face. Closeup only. */
let fine = false;
const dice = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const shade = (c, k) => c.map((v, i) => (i < 3 ? v * k : v));
let seed = 0;
function grain(out, slot, poly, dir, color, tones, each, [wide, high], from = 0.2) {
  if (!fine) return;
  let n = unit(cross(less(poly[1], poly[0]), less(poly[2], poly[0])));
  if (n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0) n = n.map((v) => -v);
  const across = Math.abs(n[1]) > 0.999 ? [1, 0, 0] : unit(cross([0, 1, 0], n)),
    up = cross(n, across),
    flatOf = (p) => [across, up].map((a) => less(p, poly[0]).reduce((s, v, i) => s + v * a[i], 0)),
    q = poly.map(flatOf),
    turn = Math.sign(q.reduce((s, a, i) => s + a[0] * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * a[1], 0)),
    inside = ([x, y]) => q.every((a, i) => {
      const b = q[(i + 1) % q.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return l < 1e-6 || (turn * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]))) / l > 0.06;
    }),
    [x0, x1] = [0, 1].map((k) => Math[k ? 'max' : 'min'](...q.map((a) => a[0]))),
    [y0, y1] = [0, 1].map((k) => Math[k ? 'max' : 'min'](...q.map((a) => a[1]))),
    count = Math.round(((x1 - x0) * (y1 - y0)) / each);
  for (let i = 0; i < count; i++) {
    const s = seed + i,
      w = wide * (0.6 + dice(s) * 0.8),
      row = Math.floor((y0 + dice(s + 0.3) * (y1 - y0)) / high),
      x = x0 + dice(s + 0.6) * (x1 - x0),
      c = [[x, row * high + 0.02], [x + w, row * high + 0.02], [x + w, row * high + high - 0.02], [x, row * high + high - 0.02]],
      at = c.map(([a, b]) => poly[0].map((v, k) => v + across[k] * a + up[k] * b + n[k] * 0.035));
    if (!c.every(inside) || at[0][1] < from) continue;
    facing(out, slot, at, n, shade(color, tones(at[0][1], dice(s + 0.9))));
  }
  seed += count;
}
/** Tones of a wall: rough and dark near the water, faint higher up. */
const WALL = (y, v) => (y < 7 ? 0.74 + v * 0.24 : 0.87 + v * 0.2);
const TILES = (_y, v) => 0.78 + v * 0.42;
const UP = [0, 1, 0];
const P3 = ([x, z, y]) => [x, y, z];
/** Roof faces, each a list of [x, z, y]. */
const roof = (out, color, ...faces) =>
  faces.forEach((f) => {
    const p = f.map(P3);
    sheet(out, 'roof', p, UP, color);
    for (let i = 1; i + 1 < p.length; i++) grain(out, 'roof', [p[0], p[i], p[i + 1]], UP, color, TILES, 3.2, [1.7, 0.42]);
  });
/** Walls round a plan of [x, z, height], down to y0. */
function mass(out, ring, color, y0 = FLOOR, slot = 'stone', skip = []) {
  const area = ring.reduce((t, a, i) => t + a[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * a[1], 0),
    s = area > 0 ? 1 : -1;
  ring.forEach((a, i) => {
    if (skip.includes(i)) return;
    const b = ring[(i + 1) % ring.length];
    const face = [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]]],
      dir = [s * (b[1] - a[1]), 0, -s * (b[0] - a[0])];
    facing(out, slot, face, dir, color);
    if (slot === 'stone') grain(out, slot, face, dir, color, WALL, 2.6, [0.75, 0.36]);
  });
}
/** A building with one pitch: outer edge at one height, inner edge at another, along two lines. */
function lean(out, outer, inner, yo, yi, wall, tile, y0 = FLOOR) {
  const O = outer.map((p, i) => [...p, Array.isArray(yo) ? yo[i] : yo]),
    I = inner.map((p, i) => [...p, Array.isArray(yi) ? yi[i] : yi]);
  mass(out, [...O, ...I.slice().reverse()], wall, y0);
  for (let i = 0; i + 1 < O.length; i++) roof(out, tile, [O[i], O[i + 1], I[i + 1], I[i]]);
}
const wallOf = (a, b) => ({ ...facade(a, [b[0] - a[0], b[1] - a[1]]), length: Math.hypot(b[0] - a[0], b[1] - a[1]) });

/** Windows: slit, plain, cross, twin (two arched lights), tracery (a tall arched one), door. */
function win(out, detail, F, u, y, w, h, kind = 'plain', frame = PALE) {
  if (detail < 1) return;
  const f = 0.16,
    flatPane = (a, b, c, e, d = 0.07, color = GLASS) => flat(out, 'glass', F, a, b, c, e, d, color);
  if (detail < 2 || kind === 'slit') {
    if (detail > 1 || kind !== 'slit') flatPane(u - w / 2, u + w / 2, y, y + h, detail < 2 ? 0.12 : 0.07, kind === 'slit' ? DARK : GLASS);
    return;
  }
  const surround = () => {
    for (const [a, b, c, e] of [[-w / 2 - f, w / 2 + f, y - 0.2, y], [-w / 2 - f, w / 2 + f, y + h, y + h + 0.2], [-w / 2 - f, -w / 2, y, y + h], [w / 2, w / 2 + f, y, y + h]])
      if (detail > 2) fbox(out, 'trim', F, u + a, u + b, c, e, -0.02, 0.14, frame, { bottom: true });
      else flat(out, 'trim', F, u + a, u + b, c, e, 0.12, frame);
  };
  if (kind === 'plain' || kind === 'cross' || kind === 'door') {
    flatPane(u - w / 2, u + w / 2, y, y + h, 0.07, kind === 'door' ? DARK : GLASS);
    surround();
    if (kind === 'cross' && detail > 2) {
      fbox(out, 'trim', F, u - 0.06, u + 0.06, y, y + h, 0.02, 0.13, frame);
      fbox(out, 'trim', F, u - w / 2, u + w / 2, y + h * 0.62, y + h * 0.62 + 0.12, 0.02, 0.13, frame, { bottom: true });
    }
    return;
  }
  const n = detail > 2 ? 8 : 4,
    lights = kind === 'twin' ? [-w / 4, w / 4] : [0],
    r = (kind === 'twin' ? w / 4 : w / 2) - 0.07;
  if (detail > 2) {
    const o = arch(u, w / 2 + 0.05, y, y + h - w / 2, 8),
      O = arch(u, w / 2 + 0.3, y, y + h - w / 2, 8);
    band(out, 'trim', F, o, O, 0.1, frame, -0.02);
    pane(out, 'trim', F, o, 0.04, frame);
  } else flat(out, 'trim', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y - 0.1, y + h, 0.05, frame);
  for (const l of lights) pane(out, 'glass', F, arch(u + l, r, y + 0.05, y + h - w / 2 - 0.05 + (kind === 'twin' ? 0.1 : 0), n, kind === 'twin' ? 1.25 : 1), 0.1, GLASS);
  if (detail > 2) {
    if (kind === 'tracery') for (const m of [-w / 6, w / 6]) fbox(out, 'trim', F, u + m - 0.045, u + m + 0.045, y, y + h - w * 0.42, 0.04, 0.16, frame);
    fbox(out, 'trim', F, u - w / 2 - 0.3, u + w / 2 + 0.3, y - 0.18, y, -0.02, 0.2, frame, { bottom: true });
  }
}

/** Machicolations: a parapet carried forward on corbels and small arches between a and b. */
function crown(out, detail, a, b, y, Y, color, { reach = 0.55, ends = true, pitch = 1.15 } = {}) {
  const F = wallOf(a, b),
    l = F.length,
    x = ends ? reach : 0;
  if (detail < 1) return;
  const low = y + (detail > 1 ? 0.55 : 0);
  if (detail < 3) fbox(out, 'stone', F, -x, l + x, low, Y, -0.1, reach, color, { bottom: true });
  else fbox(out, 'stone', F, -x, l + x, low + 0.06, Y, -0.1, reach, color, { bottom: true });
  if (detail < 2) return;
  const n = Math.max(2, Math.round(l / pitch)),
    s = l / n;
  for (let i = 0; i <= n; i++) {
    const u = i * s,
      w = 0.17,
      Q = (du, h, d) => F.P(u + du, h, d);
    if (detail > 2) {
      brick(out, 'trim', [Q(-w, y - 0.75, -0.05), Q(w, y - 0.75, -0.05), Q(w, y - 0.55, 0.12), Q(-w, y - 0.55, 0.12), Q(-w, low + 0.02, -0.05), Q(w, low + 0.02, -0.05), Q(w, low + 0.02, reach), Q(-w, low + 0.02, reach)], WARM, true);
      if (i < n) {
        // The little arch from corbel to corbel, flush with the parapet.
        const hole = arch(u + s / 2, s / 2 - w, low - 0.45, low - 0.45, 6);
        pierced(out, 'stone', F, [u + w, u + s - w], [low - 0.45, low + 0.08], hole, reach, color);
        reveal(out, 'stone', F, hole.slice(1, -1), hole.slice(1, -1), reach, 0, WARM);
        flat(out, 'glass', F, u + w, u + s - w, y - 0.5, low, 0.05, rgb('8d8069'));
      }
    } else brick(out, 'trim', [Q(-w, y - 0.6, -0.05), Q(w, y - 0.6, -0.05), Q(w, y - 0.5, 0.1), Q(-w, y - 0.5, 0.1), Q(-w, low + 0.02, -0.05), Q(w, low + 0.02, -0.05), Q(w, low + 0.02, reach), Q(-w, low + 0.02, reach)], AGED, true);
  }
}

/** A horseshoe tower: drum, corbelled crown with small shuttered windows, tiled cone and finial. */
function drum(out, detail, x, z, r, crownAt, eave, apex, { tile = TILE_TAN, windows = [], from = Math.PI, to = Math.PI * 2 } = {}) {
  const n = pick(detail, 8, 12, 18, 28),
    R = r + 0.55,
    turn = Math.PI / n;
  const base = [[FLOOR, r + 0.5, r + 0.5], [3, r + 0.12, r + 0.12], [crownAt, r, r]];
  lathe(out, 'stone', [x, z], detail ? base : [[FLOOR, r + 0.2, r + 0.2], [eave, r + 0.3, r + 0.3]], n, STONE, { capTop: false, rotation: turn });
  if (detail) {
    const low = crownAt + (detail > 1 ? 0.5 : 0);
    lathe(out, 'stone', [x, z], [[low, r - 0.1, r - 0.1], [low, R, R], [eave, R, R]], n, PALE, { capTop: false, rotation: turn });
    if (detail > 1) lathe(out, 'trim', [x, z], [[eave - 0.9, R + 0.01, R + 0.01], [eave - 0.85, R + 0.12, R + 0.12], [eave - 0.7, R + 0.12, R + 0.12], [eave - 0.65, R + 0.01, R + 0.01]], n, WARM, { capTop: false, rotation: turn });
  }
  lathe(out, 'roof', [x, z], [[eave - (detail ? 0.15 : 0), R + 0.45, R + 0.45], [eave + (apex - eave) * 0.2, R * 0.86, R * 0.86], [apex, 0, 0]].slice(detail ? 0 : 1).map((q, i) => (detail || i ? q : [eave, R + 0.3, R + 0.3])), n, tile, { capBottom: true, rotation: turn });
  if (!detail) return;
  beam(out, 'wood', [x, apex - 0.3, z], [x, apex + 2.1, z], 0.14, 0.14, LEAD);
  if (detail > 2) sphere(out, 'wood', [x, apex + 0.9, z], [0.17, 0.17, 0.17], LEAD, 6, 4);
  const at = (a, R2 = r) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return facade([x + c * R2, z + s * R2], [-s, c].map((v) => -v));
  };
  if (detail > 2)
    for (let i = 0; i < 150; i++) {
      const y = 1 + Math.floor((dice(i + x) * (crownAt - 2.4)) / 0.36) * 0.36,
        facet = Math.floor(dice(i + z + 0.4) * n),
        flank = (h) => (r + (h > 3 ? (0.12 * (crownAt - h)) / (crownAt - 3) : 0.12 + (0.38 * (3 - h)) / (3 - FLOOR))) * Math.cos(Math.PI / n) + 0.045,
        F = at((facet / n) * Math.PI * 2, 0),
        half = r * Math.tan(Math.PI / n) * 0.9;
      quad4(out, 'stone', F.P(-half, y, flank(y)), F.P(half, y, flank(y)), F.P(half, y + 0.33, flank(y + 0.33)), F.P(-half, y + 0.33, flank(y + 0.33)), shade(STONE, WALL(y, dice(i + 0.2))));
    }
  if (detail > 1) {
    const k = Math.round((2 * Math.PI * r) / 1.15);
    for (let i = 0; i < k; i++) {
      const a = (i / k) * Math.PI * 2;
      if (a < from - 0.3 || a > to + 0.3) continue;
      const F = at(a),
        Q = (u, h, d) => F.P(u, h, d),
        w = 0.17;
      brick(out, 'trim', [Q(-w, crownAt - 0.75, -0.1), Q(w, crownAt - 0.75, -0.1), Q(w, crownAt - 0.55, 0.12), Q(-w, crownAt - 0.55, 0.12), Q(-w, crownAt + 0.52, -0.1), Q(w, crownAt + 0.52, -0.1), Q(w, crownAt + 0.52, 0.55), Q(-w, crownAt + 0.52, 0.55)], detail > 2 ? WARM : AGED, true);
      if (detail > 2) {
        const G = at(a + Math.PI / k),
          half = r * Math.tan(Math.PI / k) - 0.1,
          hole = arch(0, half * 0.86, crownAt + 0.02, crownAt + 0.02, 6, 0.95);
        pierced(out, 'stone', G, [-half, half], [crownAt + 0.02, crownAt + 0.56], hole, 0.5, PALE);
      }
    }
  }
  for (const [a, y, w, h, kind] of windows) {
    const F = at(a);
    win(out, detail, { ...F, P: (u, q, d = 0) => F.P(u, q, d + (y > crownAt ? 0.55 : 0.03)) }, 0, y, w, h, kind);
  }
  // Red shutters with the white cross under the eaves.
  if (detail > 1)
    for (let i = 0; i < 5; i++) {
      const F = at(from + ((i + 0.5) / 5) * (to - from));
      flat(out, 'wood', F, -0.33, 0.33, eave - 0.62 - 0.28, eave - 0.2, 0.7, FLAG);
      if (detail > 2) {
        flat(out, 'trim', F, -0.07, 0.07, eave - 0.84, eave - 0.26, 0.76, WHITE);
        flat(out, 'trim', F, -0.25, 0.25, eave - 0.62, eave - 0.47, 0.78, WHITE);
      }
    }
}

/** A chimney: shaft, open lantern and little stone cap. */
function chimney(out, detail, x, z, y, Y, w = 0.55, slim = false) {
  if (detail < 1) return;
  box(out, 'trim', [x - w, y, z - w], [x + w, Y, z + w], PALE);
  if (detail < 2) return;
  box(out, 'trim', [x - w - 0.12, Y, z - w - 0.12], [x + w + 0.12, Y + 0.16, z + w + 0.12], WARM, true);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(out, 'trim', [x + a * w * 0.75 - 0.1, Y + 0.14, z + b * w * 0.75 - 0.1], [x + a * w * 0.75 + 0.1, Y + 0.7, z + b * w * 0.75 + 0.1], PALE);
  lathe(out, 'trim', [x, z], [[Y + 0.68, w * 1.5, w * 1.5], [Y + (slim ? 1.9 : 1.25), 0, 0]], 4, slim ? WARM : AGED, { capBottom: true, rotation: Math.PI / 4 });
}

/** A gable wall rising in steps above a roof: a, top, b are [x, z, y] along the wall. */
function stepped(out, detail, a, top, b, w = 0.42) {
  const F = wallOf(a, b),
    L = F.length,
    m = Math.hypot(top[0] - a[0], top[1] - a[1]);
  const line = (u) => (u < m ? a[2] + ((top[2] - a[2]) * u) / m : top[2] + ((b[2] - top[2]) * (u - m)) / (L - m));
  if (detail < 2) {
    if (!detail) return;
    for (const [p, q] of [[a, top], [top, b]]) {
      const [u, v] = [p, q].map((r) => Math.hypot(r[0] - a[0], r[1] - a[1])),
        E = (k, d, up) => F.P(k, line(k) + up, d);
      brick(out, 'trim', [E(u, -w, -1), E(v, -w, -1), E(v, w, -1), E(u, w, -1), E(u, -w, 0.75), E(v, -w, 0.75), E(v, w, 0.75), E(u, w, 0.75)], PALE);
    }
    return;
  }
  const n = Math.round(L / 1.25);
  for (let i = 0; i < n; i++) {
    const [u, v] = [(i * L) / n, ((i + 1) * L) / n],
      y = Math.max(line(u), line(v)) + 0.45;
    fbox(out, 'trim', F, u, v, Math.min(line(u), line(v)) - 0.8, y, -w, w, PALE);
    fbox(out, 'trim', F, u - 0.06, v + 0.06, y - 0.02, y + 0.14, -w - 0.08, w + 0.08, WARM, { bottom: true });
  }
}

function keep(out, detail) {
  const eave = 35.9,
    ring = KEEP.map((p) => [...p, eave]),
    apex = [-3.75, 3.05, 41.6];
  mass(out, ring, STONE);
  const c = [-3.75, 3.05],
    wide = KEEP.map(([x, z]) => [c[0] + (x - c[0]) * 1.11, c[1] + (z - c[1]) * 1.11, eave - 0.25]);
  wide.forEach((p, i) => roof(out, TILE, [p, wide[(i + 1) % 4], apex]));
  sheet(out, 'wood', wide.map(P3), [0, -1, 0], TIMBER_DARK);
  if (!detail) {
    beam(out, 'wood', [-3.6, 41, 3.1], [-3.6, 50.6, 3.1], 0.22, 0.22, WHITE);
    return;
  }
  beam(out, 'wood', [-3.6, 41, 3.1], [-3.6, 50.8, 3.1], 0.2, 0.2, WHITE);
  for (const s of [-1, 1]) {
    beam(out, 'wood', [-3.75 + s * 0.6, 40.8, 3.05], [-3.75 + s * 0.6, 43.6, 3.05], 0.12, 0.12, LEAD);
    if (detail > 2) sphere(out, 'wood', [-3.75 + s * 0.6, 42.4, 3.05], [0.15, 0.2, 0.15], LEAD, 6, 4);
  }
  brick(out, 'wood', [[-3.5, 47.9, 3.08], [-1.5, 47.7, 3.5], [-1.5, 47.7, 3.56], [-3.5, 47.9, 3.14], [-3.5, 50.4, 3.08], [-1.5, 50.2, 3.5], [-1.5, 50.2, 3.56], [-3.5, 50.4, 3.14]], FLAG, true);
  KEEP.forEach((a, i) => {
    const F = wallOf(a, KEEP[(i + 1) % 4]),
      l = F.length;
    // Order the wall so that it looks out.
    const out2 = (F.P(l / 2, 0, 1)[0] - c[0]) * F.normal[0] + (F.P(l / 2, 0, 1)[2] - c[1]) * F.normal[1] > 0;
    const G = out2 ? F : wallOf(KEEP[(i + 1) % 4], a);
    for (const u of [0.24, 0.52, 0.8]) win(out, detail, G, l * u, eave - 1.75, 0.55, 0.95);
    win(out, detail, G, l * 0.2, 29.2, 0.3, 0.7, 'slit');
    win(out, detail, G, l * 0.72, 29.4, 0.3, 0.7, 'slit');
    win(out, detail, G, l * (i % 2 ? 0.35 : 0.6), 25.2, 0.9, 1.6, i === 1 ? 'twin' : 'plain');
    if (detail > 2) quoins(out, G, 0, l, 14, eave - 0.6);
  });
}

/** Dressed stones up the two edges of a wall. */
function quoins(out, F, a, b, y, Y, color = WARM) {
  for (let i = 0, h = y; h < Y - 0.5; i++, h += 0.62) {
    const w = i % 2 ? 0.75 : 0.45;
    flat(out, 'trim', F, a + 0.02, a + w, h, h + 0.56, 0.05, color);
    flat(out, 'trim', F, b - w, b - 0.02, h, h + 0.56, 0.05, color);
  }
}

/** A roofed timber balcony on struts. */
function balcony(out, detail, F, a, b, y, Y, tile = TILE, reach = 1.25) {
  if (detail < 1) return;
  if (detail < 2) {
    fbox(out, 'wood', F, a, b, y, Y - 0.2, -0.1, reach, TIMBER_DARK, { bottom: true });
    return;
  }
  const q = (u, h, d) => F.P(u, h, d);
  brick(out, 'roof', [q(a - 0.25, Y - 0.12, -0.05), q(b + 0.25, Y - 0.12, -0.05), q(b + 0.25, Y - 0.85, reach + 0.35), q(a - 0.25, Y - 0.85, reach + 0.35), q(a - 0.25, Y + 0.1, -0.05), q(b + 0.25, Y + 0.1, -0.05), q(b + 0.25, Y - 0.68, reach + 0.35), q(a - 0.25, Y - 0.68, reach + 0.35)], tile, true);
  fbox(out, 'wood', F, a, b, y, y + 0.22, -0.1, reach, TIMBER, { bottom: true });
  fbox(out, 'wood', F, a, b, y + 1.05, y + 1.2, reach - 0.14, reach, TIMBER, { bottom: true });
  const n = Math.max(2, Math.round((b - a) / 1.5));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.08 + ((b - a - 0.16) * i) / n;
    fbox(out, 'wood', F, u - 0.08, u + 0.08, y + 0.1, Y - 0.72, reach - 0.16, reach, TIMBER);
    beam(out, 'wood', q(u, y - 1.1, 0), q(u, y + 0.08, reach - 0.2), 0.15, 0.15, TIMBER_DARK);
  }
  const m = detail > 2 ? Math.round((b - a) / 0.3) : 0;
  for (let i = 0; i < m; i++) flat(out, 'wood', F, a + 0.1 + i * 0.3, a + 0.25 + i * 0.3, y + 0.2, y + 1.07, reach - 0.05, i % 2 ? TIMBER : TIMBER_DARK);
  if (m) flat(out, 'glass', F, a + 0.1, b - 0.1, y + 0.2, Y - 0.6, 0.07, rgb('57503f'));
}

/** The great halls along the lake, from the north-west corner to the south wall. */
function lakeRange(out, detail) {
  const y1 = 21.7,
    y2 = 21.2,
    y3 = 20.1;
  const r1 = [-35, 14.8, 28.3],
    r2 = [-13.2, 22.7, 28],
    r3 = [-5.2, 22.8, 27.5];
  // Aula nova and the Bernese chambers.
  const court = [[-29, 9.6, 18.6], [-17, 13.2, 18.6], [-17, 15.9, 21], [-5.8, 17, 21]];
  mass(out, [[...L1, y1], [...L2, y1], [...G1, y1], ...court.slice().reverse(), [-41.4, 12.4, 21.3]], PALE);
  roof(out, TILE, [[...L1, y1], [...L2, y1], r2, r1], [[...L2, y1], [...G1, y1], r3, r2], [[...L1, y1], r1, [-41.4, 12.4, 21.3]], [r1, court[0], [-41.4, 12.4, 21.3]]);
  roof(out, TILE, [r1, r2, court[1], court[0]], [r2, r3, court[3], court[2]], [r2, court[2], court[1]]);
  sheet(out, 'stone', [[...G1, y1], r3, court[3]].map(P3), [1, 0, 0], PALE);
  // The chapel's neighbour between two stepped gables.
  const m1 = [-4.7, 22.6, 26.9],
    m2 = [4.3, 21.6, 26.7];
  mass(out, [[...G1, y2], [...G2, y2], [3.5, 14.2, 20], [-5.6, 15.4, 20]], PALE);
  roof(out, TILE_RED, [[...G1, y2], [...G2, y2], m2, m1], [[3.5, 14.2, 20], [-5.6, 15.4, 20], m1, m2]);
  sheet(out, 'stone', [[-5.6, 15.4, 20], m1, [...G1, y2]].map(P3), [-1, 0, 0], PALE);
  // The great hall of the count.
  const h1 = [4.3, 20.9, 26.9],
    h2 = [29.4, 16.3, 27.2];
  mass(out, [[...G2, y3], [...L4, y3 - 0.3], [26.6, 9.3, 18.4], [3.4, 13.5, 19.4]], PALE);
  roof(out, TILE, [[...G2, y3], [...L4, y3 - 0.3], h2, h1], [[26.6, 9.3, 18.4], [3.4, 13.5, 19.4], h1, h2]);
  sheet(out, 'stone', [[3.4, 13.5, 19.4], h1, [...G2, y3]].map(P3), [-1, 0, 0], PALE);
  sheet(out, 'stone', [[26.6, 9.3, 18.4], h2, [...L4, y3 - 0.3]].map(P3), [1, 0, 0], PALE);
  if (detail > 1) {
    // Red lichen and new tiles over the hall.
    const S = (u, v, up = 0.07) => [0, 1, 2].map((i) => [[...G2, y3], [...L4, y3 - 0.3], h2, h1].map((p) => p[i])).map(([a, b, c, d]) => (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v).map((c, i) => (i === 2 ? c + up : c));
    const rust = rgb('80594a');
    for (let i = 0; i < (detail > 2 ? 90 : 16); i++) {
      const u = 0.05 + 0.5 * Math.pow(dice(i + 0.1), 1.2),
        v = 0.08 + 0.8 * dice(i + 0.5),
        k = detail > 2 ? 1 : 2.2;
      sheet(out, 'roof', [S(u, v), S(u + 0.045 * k, v), S(u + 0.045 * k, v + 0.05 * k), S(u, v + 0.05 * k)].map(P3), UP, shade(rust, 0.85 + 0.35 * dice(i + 0.8)));
    }
  }
  // The castellan's corner house with its new tiles.
  const a1 = [30.4, 15.6, 27],
    e1 = [37, 12.2, 24.3],
    b = [31.6, 4.2, 18.6],
    a = [23.4, 8.6, 17.3],
    c = [38.8, 15.6, 20.8],
    f = [26.6, 9.3, 18];
  mass(out, [[...L4, 19.6], [...L5, 19.6], [...K1, 18.8], c, e1, b, a, f], PALE);
  roof(out, TILE_NEW, [a1, [...L4, 19.6], [...L5, 19.6]], [a1, [...L5, 19.6], [...K1, 18.8]], [a1, [...K1, 18.8], c], [a1, c, e1], [a1, e1, b], [a1, b, a], [a1, a, f], [a1, [29.5, 16.3, 26.9], [...L4, 19.6]], [a1, f, [29.5, 16.3, 26.9]]);
  // Stepped gables.
  stepped(out, detail, [-5.7, 16.2, 21], [-4.9, 22.8, 27.4], [G1[0], G1[1] - 0.05, 21.6]);
  stepped(out, detail, [3.45, 13.9, 19.8], [4.35, 21.1, 26.9], [G2[0], G2[1] - 0.05, 20.9]);
  stepped(out, detail, [26.7, 9.6, 18.3], [29.6, 16.2, 27.2], [L4[0], L4[1] - 0.05, 19.9]);
  if (!detail) return;
  // Eaves.
  const A = wallOf(L1, L2),
    B = wallOf(L2, G1),
    C = wallOf(G1, G2),
    D = wallOf(G2, L4),
    E = wallOf(L4, L5),
    E2 = wallOf(L5, K1);
  for (const [F, y] of [[A, y1], [B, y1], [C, y2], [D, y3 - 0.1]])
    if (detail > 1) fbox(out, 'wood', F, 0, F.length, y - 0.25, y + 0.05, -0.1, 0.32, TIMBER_DARK, { bottom: true });
  const w = (F, u, y, wide, h, kind) => win(out, detail, F, u, y, wide, h, kind);
  for (const u of [12, 21.9]) w(A, u, 16.6, 1.5, 2.5, 'cross');
  for (const u of [10.6, 15.3, 19.9, 24.8]) w(A, u, 11.3, 1.5, 2.9, 'twin');
  w(A, 3.2, 17, 1.2, 1.7, 'twin');
  w(A, 3.9, 11.6, 1.1, 1.6, 'twin');
  w(B, 3.6, 17.2, 1.7, 2.5, 'twin');
  w(C, 3.3, 17.7, 1.4, 1.9, 'twin');
  w(C, 5.4, 11.1, 1.2, 1.9, 'twin');
  for (const u of [7.6, 13.2, 19.5]) w(D, u, 16.7, 1.45, 2.3, 'cross');
  w(D, 23.2, 16.9, 1.2, 1.7, 'twin');
  w(D, 2.7, 14.9, 1.3, 2.6, 'tracery');
  for (const u of [3, 8.2, 12.1]) w(D, u, 10.8, 1.4, 2.7, 'tracery');
  for (const u of [16.2, 20.5]) w(D, u, 10.7, 1.55, 3.5, 'tracery');
  w(C, 4.4, 1.6, 1.3, 2.4, 'door');
  w(D, 17.7, 3, 0.85, 1.9, 'door');
  for (const [F, u, y] of [[A, 9, 7.6], [A, 14, 7.2], [A, 18.5, 7.4], [A, 23, 6.9], [B, 2, 6.8], [B, 5.8, 6.6], [C, 2, 8.6], [C, 5, 6.7], [D, 5, 4.8], [D, 10, 5.6], [D, 13.8, 5.6], [D, 17.6, 5.6], [D, 21.8, 5.6]]) w(F, u, y, 0.22, 1.3, 'slit');
  for (const [F, u, y, k] of [[E, 1.6, 16.6, 'plain'], [E, 3.8, 16.9, 'plain'], [E, 1.7, 13.9, 'plain'], [E, 4, 14.2, 'plain'], [E2, 1.5, 12, 'plain']]) {
    w(F, u, y, 0.8, 1.2, k);
    if (detail > 1 && y < 15) for (const s of [-1, 1]) flat(out, 'wood', F, u + s * 0.78 - 0.28, u + s * 0.78 + 0.28, y - 0.05, y + 1.25, 0.18, s > 0 ? rgb('5f8f78') : rgb('dfe3d6'));
  }
  // The halls' plainer fronts to the courts, with typical windows and doors.
  const [Q1, Q2, Q3, Q4] = [[[-17, 13.2], [-29, 9.6]], [[-5.8, 17], [-17, 15.9]], [[3.5, 14.2], [-5.6, 15.4]], [[26.6, 9.3], [3.4, 13.5]]].map(([p, q]) => wallOf(p, q));
  for (const u of [2.4, 5.6, 8.8]) w(Q1, u, 14.8, 1.1, 1.8, 'twin');
  w(Q1, 7.2, 11.45, 1.1, 2.2, 'door');
  for (const u of [2.2, 5.4, 8.6]) w(Q2, u, 17.2, 1.1, 1.9, 'cross');
  for (const u of [3.8, 7]) w(Q2, u, 13.4, 0.9, 1.5, 'twin');
  for (const u of [2.4, 6.4]) w(Q3, u, 16.4, 1.1, 1.8, 'twin');
  w(Q3, 4.4, 11.45, 1.2, 2.3, 'door');
  for (const u of [2.6, 7, 11.4, 15.8, 20.2]) w(Q4, u, 14.7, 1.2, 2, 'cross');
  for (const u of [4.8, 13.6, 18]) w(Q4, u, 11.3, 0.8, 1.3, 'plain');
  w(Q4, 9.2, 8.6, 1.3, 2.4, 'door');
  balcony(out, detail, B, 0.2, 6.6, 10.6, 14.7);
  balcony(out, detail, C, 0.1, 3.7, 10.4, 14.3);
  balcony(out, detail, D, 3.7, 6.4, 14.9, 18.9);
  // The castellan's loggia, tiled and boarded.
  if (detail > 1) {
    const q = (u, h, d) => E.P(u, h, d);
    brick(out, 'roof', [q(-0.8, 13.4, -0.4), q(5.6, 13.4, -0.4), q(5.6, 11.2, 2.1), q(-0.8, 11.2, 2.1), q(-0.8, 13.7, -0.4), q(5.6, 13.7, -0.4), q(5.6, 11.45, 2.1), q(-0.8, 11.45, 2.1)], TILE_NEW, true);
    fbox(out, 'wood', E, -0.3, 5.1, 9, 10.2, -0.4, 1.7, rgb('8a4f35'), { bottom: true });
    fbox(out, 'glass', E, -0.25, 5.05, 10.15, 11.35, -0.4, 1.6, GLASS);
    for (let i = 0; i <= 6; i++) fbox(out, 'wood', E, -0.3 + i * 0.88, -0.18 + i * 0.88, 10.15, 11.6, 1.5, 1.7, TIMBER);
    for (const u of [0.3, 2.4, 4.5]) beam(out, 'wood', q(u, 7, 0), q(u, 9.05, 1.4), 0.18, 0.18, TIMBER_DARK);
  } else fbox(out, 'wood', E, -0.5, 5.2, 9, 13, -0.4, 1.7, rgb('9b7350'), { bottom: true });
  // A privy on corbels and its shafts, and the old roof lines on the wall.
  fbox(out, 'trim', C, 6.6, 8.6, 16.2, 19.8, -0.1, 0.8, PALE, { bottom: true });
  fbox(out, 'trim', D, 0.1, 1.2, 9.2, 15.4, -0.1, 0.6, STONE, { bottom: true });
  if (detail > 1) {
    w({ ...C, P: (u, y, d = 0) => C.P(u, y, d + 0.8) }, 7.6, 17, 0.7, 1.4, 'plain');
    for (const [a0, b0, y] of [[5, 21, 11.1], [6.5, 24, 10.6], [8.5, 26, 10.2]]) beam(out, 'wood', A.P(a0, y, 0.12), A.P(b0, y - 0.9, 0.12), 0.34, 0.26, TIMBER_DARK);
  }
  // Chimneys.
  chimney(out, detail, -36.4, 17.4, 23, 27.6, 0.45, true);
  chimney(out, detail, -21, 14.6, 20.5, 25.3, 0.6);
  chimney(out, detail, -4.9, 23.6, 27, 29.6, 0.5, true);
  chimney(out, detail, 4.4, 20.4, 26.5, 28.8, 0.5);
  chimney(out, detail, 29.2, 15.4, 26.5, 29.4, 0.6);
  chimney(out, detail, 15.2, 13.4, 19.5, 23, 0.5);
  chimney(out, detail, 19, 12.4, 19.5, 23.2, 0.5);
  chimney(out, detail, 36, 13, 23, 26.6, 0.6);
}

/** The south wall with its walk, the terraces behind it and the corner turret. */
function southWall(out, detail) {
  const y = 16.7,
    W = [wallOf(K1, K2), wallOf(K2, K3)];
  const back = [[39.6, 17.6], [43.1, 15.1], [52.2, -3.6]];
  mass(out, [[...K1, y], [...K2, y], [...K3, y], [52.2, -3.6, 18.5], [43.1, 15.1, 18.5], [39.6, 17.6, 18.5]], LIME_OLD);
  const inset = detail ? 0.55 : 0;
  const E = [W[0].P(0, 0, inset), W[1].P(0, 0, inset), W[1].P(W[1].length, 0, inset)].map((p) => [p[0], p[2], y]);
  roof(out, TILE_NEW, [E[0], E[1], [...back[1], 18.5], [...back[0], 18.5]], [E[1], E[2], [...back[2], 18.5], [...back[1], 18.5]]);
  crown(out, detail, K1, K2, 14.6, y, LIME_OLD, { ends: false });
  crown(out, detail, K2, K3, 14.6, y, LIME_OLD, { ends: false });
  // From the turret back to the clock tower.
  const K4 = [46.2, -7.6];
  mass(out, [[...K3, y], [...K4, y], [46.6, -5.2, 18.2], [52.6, -3, 18.2]], STONE);
  const N = wallOf(K3, K4),
    n0 = N.P(0, 0, inset),
    n1 = N.P(N.length, 0, inset);
  roof(out, TILE_NEW, [[n0[0], n0[2], y], [n1[0], n1[2], y], [46.6, -5.2, 18.2], [52.6, -3, 18.2]]);
  crown(out, detail, K3, K4, 14.6, y, STONE, { ends: false });
  // Low roofs of the stables and the ticket office round the first court.
  const low = [[46.4, -5.4], [43.4, -4], [42.6, 0.4], [38.8, 4.4], [36.4, 7], [37, 12.4], [39.6, 17.6]],
    high = [[52, -3.4], [50.4, 0], [48.6, 3.8], [46.6, 7.8], [45, 11.2], [43.6, 14], [43.2, 15]];
  mass(out, [...low.map((p) => [...p, 12.2]), ...high.slice().reverse().map((p) => [...p, 15.2])], PALE, 4, 'stone', [7, 8, 9, 10, 11, 12]);
  for (let i = 0; i + 1 < low.length; i++) roof(out, TILE_NEW, [[...low[i], 12.2], [...low[i + 1], 12.2], [...high[i + 1], 15.2], [...high[i], 15.2]]);
  if (!detail) return;
  const F = W[1];
  // Loopholes in the parapet, the few openings, the painted remains of an old sundial, the buttress.
  if (detail > 1) for (let i = 0; i < 11; i++) win(out, detail, { ...F, P: (u, h, d = 0) => F.P(u, h, d + 0.55) }, 1 + i * 2.05, 15.7, 0.3, 0.42, 'slit');
  win(out, detail, F, 10.6, 3.2, 1.2, 2.3, 'tracery');
  win(out, detail, F, 15.8, 3.2, 1.2, 2.3, 'tracery');
  for (const [u, h] of [[7, 8], [7, 5.6], [13.4, 8.6], [13.9, 6.8]]) win(out, detail, F, u, h, 0.8, 0.85);
  if (detail > 1) {
    const g = arch(13, 3.3, 9.4, 9.4, 8, 0.5).slice(1, -1),
      G = arch(13, 3.9, 9.4, 9.4, 8, 0.62).slice(1, -1);
    const h = arch(13, 2.7, 9.4, 9.4, 8, 0.4).slice(1, -1);
    for (const [i, j] of [[0, 3], [4, 6], [7, 9]]) band(out, 'trim', F, g.slice(i, j), G.slice(i, j), 0.06, rgb('c49a7c'));
    for (const [i, j] of [[1, 4], [5, 8]]) band(out, 'trim', F, h.slice(i, j), g.slice(i, j), 0.06, rgb('cbb287'));
  }
  brick(out, 'stone', [F.P(3.2, FLOOR, 0), F.P(6.2, FLOOR, 0), F.P(6.2, FLOOR, 2.3), F.P(3.2, FLOOR, 2.3), F.P(3.4, 9, -0.1), F.P(6, 9, -0.1), F.P(6, 8.4, 0.4), F.P(3.4, 8.4, 0.4)], AGED);
  const T = [54.7, -3.9],
    n = pick(detail, 6, 8, 10, 16);
  lathe(out, 'trim', T, [[13.2, 0.3, 0.3], [14.9, 1.35, 1.35], [19.6, 1.35, 1.35]], n, LIME_OLD, { capTop: false });
  lathe(out, 'roof', T, [[19.45, 1.75, 1.75], [20.6, 1.1, 1.1], [23.6, 0, 0]], n, RED, { capBottom: true });
  beam(out, 'wood', [T[0], 23.3, T[1]], [T[0], 25.4, T[1]], 0.12, 0.12, LEAD);
  if (detail > 2) for (const a of [0.2, 1.4, -1.1]) win(out, detail, facade([T[0] + Math.cos(a) * 1.33, T[1] + Math.sin(a) * 1.33], [Math.sin(a), -Math.cos(a)]), 0, 17.6, 0.3, 0.6, 'slit');
}

/** The clock tower and the gate beside it. */
function clockTower(out, detail) {
  const q = [[36.2, -17], [45.7, -16], [45.9, -5.4], [34.9, -6.6]],
    eave = 21.6,
    apex = [40.7, -11.2, 29.3],
    crownAt = 18.5;
  const mid = [40.7, -11.2],
    grow = (k, y) => q.map(([x, z]) => [mid[0] + (x - mid[0]) * k, mid[1] + (z - mid[1]) * k, y]);
  mass(out, grow(1, eave), STONE, FLOOR, 'stone', detail ? [2] : []);
  // The two faces to the court are limewashed.
  if (detail) for (const [a, b] of [[2, 3], [3, 0]]) {
    const F = wallOf(q[b], q[a]),
      f = (F.P(1, 0, 1)[0] - mid[0]) * F.normal[0] + (F.P(1, 0, 1)[2] - mid[1]) * F.normal[1] > 0 ? F : wallOf(q[a], q[b]);
    if (a === 2) {
      flat(out, 'stone', f, 0, f.length, FLOOR, 6.4, 0, STONE);
      flat(out, 'stone', f, 0, f.length, 6.4, eave, 0, LIME);
      if (detail > 1) quoins(out, { ...f, P: (u, y, d = 0) => f.P(u, y, d + 0.05) }, 0, f.length, 6.6, eave - 0.2);
      for (const [u, y, w, h] of [[3.4, 17.8, 0.8, 1.2], [2.6, 14.2, 1, 1.4], [6.4, 14, 1, 1.4], [8.6, 13.6, 0.7, 1], [6.6, 10, 0.9, 1.3]]) win(out, detail, { ...f, P: (a2, b2, d = 0) => f.P(a2, b2, d + 0.06) }, u, y, w, h);
    } else flat(out, 'trim', f, f.length * 0.4, f.length - 0.05, 12, eave - 0.05, 0.06, LIME);
  }
  const E = grow(detail ? 1.13 : 1.06, eave - 0.1);
  E.forEach((p, i) => roof(out, TILE_NEW, [p, E[(i + 1) % 4], apex]));
  sheet(out, 'wood', E.map(P3), [0, -1, 0], TIMBER_DARK);
  if (!detail) return;
  crown(out, detail, q[1], q[0], crownAt, eave, STONE);
  crown(out, detail, q[2], q[1], crownAt, eave, STONE, { ends: false });
  beam(out, 'wood', [apex[0], 29, apex[1]], [apex[0], 31.9, apex[1]], 0.14, 0.14, LEAD);
  chimney(out, detail, 44, -7.4, 21.5, 26, 0.5);
  // Battered foot on the moat.
  const foot = [q[2], q[1], q[0]].map(([x, z]) => [x, z]);
  sweep(out, 'stone', foot, [[1.6, FLOOR], [1.1, 0], [0, 7.5]], () => 0, -1, AGED);
  const F = wallOf(q[1], q[0]);
  // The clock: painted field, dial, hands.
  const u = F.length / 2 + 0.1;
  flat(out, 'wood', F, u - 2, u + 2, 13.9, 17.4, 0.08, OCHRE);
  flat(out, 'wood', F, u - 1.95, u + 1.95, 13.3, 13.9, 0.1, rgb('8f6a4c'));
  if (detail > 1) {
    const n = detail > 2 ? 24 : 12,
      c = (r) => Array.from({ length: n + 1 }, (_, i) => [u - r * Math.cos((i / n) * Math.PI * 2), 15.7 + r * Math.sin((i / n) * Math.PI * 2)]);
    pane(out, 'wood', F, c(1.45).slice(0, -1), 0.13, rgb('74604f'));
    band(out, 'wood', F, c(1.05), c(1.4), 0.17, rgb('c9a25e'), 0.1);
    if (detail > 2) {
      band(out, 'wood', F, c(0.42), c(0.55), 0.18, rgb('d8b063'), 0.1);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        facing(out, 'wood', [[1.1, -0.05], [1.36, -0.05], [1.36, 0.05], [1.1, 0.05]].map(([r, t]) => F.P(u + r * Math.cos(a) - t * Math.sin(a), 15.7 + r * Math.sin(a) + t * Math.cos(a), 0.22)), [F.normal[0], 0, F.normal[1]], DARK);
      }
      beam(out, 'wood', F.P(u, 15.7, 0.26), F.P(u + 0.55, 16.5, 0.26), 0.1, 0.06, rgb('e2bd6c'));
      beam(out, 'wood', F.P(u, 15.7, 0.26), F.P(u - 0.7, 15.5, 0.26), 0.1, 0.06, rgb('e2bd6c'));
      for (const s of [-1, 1]) flat(out, 'wood', F, u + s * 1.85 - 0.18, u + s * 1.85 + 0.18, 13.9, 17.4, 0.14, rgb('96604a'));
    }
  }
  win(out, detail, F, u + 0.4, 9.2, 0.9, 1.5, 'cross');
  win(out, detail, F, u + 1, 4.6, 0.9, 0.5);
  if (detail > 1) for (const k of [0.17, 0.5, 0.83]) win(out, detail, { ...F, P: (a, b, d = 0) => F.P(a, b, d + 0.55) }, F.length * k, 20.2, 0.45, 0.7, 'slit');
  if (detail > 2) quoins(out, F, 0, F.length, 8, 17.6);
  const G = wallOf(q[2], q[1]);
  win(out, detail, G, 5.2, 11.5, 0.9, 1.3);
  win(out, detail, G, 5.6, 6.4, 0.7, 0.9);
}

function gate(out, detail) {
  // Between the third round tower and the clock tower: the wall with the cross over the bridge door.
  const a = [28.8, -18.9],
    b = [36.6, -18.2];
  mass(out, [[...a, 18.9], [...b, 18.9], [36, -9.6, 16.4], [27.6, -10.2, 16.4]], STONE);
  const F = wallOf(b, a),
    o = detail ? 0.55 : 0,
    [e0, e1] = [F.P(F.length, 0, o), F.P(0, 0, o)].map((p) => [p[0], p[2], 18.9]);
  roof(out, TILE, [e0, e1, [36.4, -15.9, 21.2], [28.4, -16.4, 21.2]], [[28.4, -16.4, 21.2], [36.4, -15.9, 21.2], [36, -9.6, 16.4], [27.6, -10.2, 16.4]]);
  mass(out, [[27.5, -10.6, 13], [35.2, -10, 13], [35, -8, 12.4], [27.3, -8.6, 12.4]], PALE, 4);
  roof(out, TILE, [[27.5, -10.6, 14], [35.2, -10, 14], [35, -8, 12.4], [27.3, -8.6, 12.4]]);
  crown(out, detail, b, a, 16.4, 18.9, STONE, { ends: false });
  if (!detail) return;
  const u = 4.6;
  // The red shield with the white cross of Savoy, the window, the door onto the bridge.
  flat(out, 'wood', F, u - 0.85, u + 0.85, 12.6, 14.3, 0.08, FLAG);
  flat(out, 'trim', F, u - 0.19, u + 0.19, 12.6, 14.3, 0.14, WHITE);
  flat(out, 'trim', F, u - 0.85, u + 0.85, 13.27, 13.63, 0.16, WHITE);
  win(out, detail, F, u, 10.7, 0.9, 1.3, 'cross');
  pane(out, 'glass', F, arch(u, 1.25, 6.2, 7.8, detail > 1 ? 8 : 4), 0.08, DARK);
  if (detail > 1) band(out, 'trim', F, arch(u, 1.25, 6.2, 7.8, 8), arch(u, 1.65, 6.2, 7.8, 8), 0.2, PALE, 0);
  if (detail > 2) for (const k of [0.2, 0.5, 0.8]) win(out, detail, { ...F, P: (c, d, e = 0) => F.P(c, d, e + 0.55) }, F.length * k, 17.6, 0.45, 0.65, 'slit');
}

/** Curtain walls and the covered walks on them, the court buildings between. */
function walks(out, detail) {
  // Outer curtain on the moat, from the first tower to the third.
  const outer = [[-26, -12.7], [-14.4, -16.1], [-1, -17.2], [21.5, -17]],
    inner = [[-26.6, -9.4], [-13.6, -12.6], [-1, -13.6], [21.5, -13.4]];
  lean(out, outer, inner, 17.5, 15.9, STONE, TILE_RED);
  // Inner curtain: from the north block to the keep, and from the keep to the corner house.
  lean(out, [[-27.5, -1.9], [-20, -4.9], [-12.4, -7.3], [-10.6, -7.8]], [[-26.6, 1.6], [-19, -1.2], [-11.4, -3.6], [-9.6, -4]], 23.3, 21.5, STONE, TILE);
  lean(out, [[-26.6, 1.6], [-19, -1.2], [-9.4, -4.2]], [[-28.8, 6.6], [-18, 3], [-9.4, -0.2]], 18.6, 16.7, PALE, TILE);
  lean(out, [[-1.6, -8.9], [4, -7.8], [12, -6.8], [18, -5.4], [22.6, -3.6], [27.2, 1], [32, 5]], [[-1.4, -4.6], [5, -3.6], [12, -2.9], [18.6, -1.3], [21.4, 0.4], [24, 3.4], [28.4, 8]], [23.2, 23.2, 23.1, 23, 22.8, 21.6, 20.2], [21.4, 21.4, 21.4, 21.3, 21, 20, 19], STONE, TILE);
  // The block against the keep.
  const g = [[-11, -7.8], [-2.8, -8.9], [-1.9, -3.4], [-10, -1.9]];
  mass(out, [[...g[0], 24.6], [...g[1], 24.2], [...g[2], 24.2], [...g[3], 24.6]], STONE);
  roof(out, TILE, [[...g[0], 24.6], [-6.8, -8.4, 26.6], [-6, -2.6, 26.6], [...g[3], 24.6]], [[...g[1], 24.2], [-6.8, -8.4, 26.6], [-6, -2.6, 26.6], [...g[2], 24.2]]);
  sheet(out, 'stone', [[...g[0], 24.6], [-6.8, -8.4, 26.6], [...g[1], 24.2]].map(P3), [0, 0, -1], STONE);
  mass(out, [[0.4, -5, 19], [3.2, -5.2, 19], [3.6, -1, 19], [1, -0.8, 19]], PALE, 8);
  roof(out, TILE, [[0.4, -5, 19], [3.2, -5.2, 19], [3.6, -1, 19], [1, -0.8, 19]]);
  // Between the first and the second court: a long house, and the tan roofs beside it.
  const e = [[21.4, -15.4, 21.6], [27.4, -14.4, 19.8], [26.2, 0.6, 19.8], [21.3, -3.6, 21.6]];
  mass(out, e, PALE);
  roof(out, TILE, [e[0], [22.9, -15.2, 22.7], [22.7, -2.6, 22.7], e[3]], [[22.9, -15.2, 22.7], e[1], e[2], [22.7, -2.6, 22.7]]);
  sheet(out, 'stone', [e[0], [22.9, -15.2, 22.7], e[1]].map(P3), [0, 0, -1], PALE);
  sheet(out, 'stone', [e[3], [22.7, -2.6, 22.7], e[2]].map(P3), [0, 0, 1], PALE);
  const t = [[13, -13.9, 14.6], [21.6, -13.9, 19.4], [21.6, -4.2, 19.4], [13, -6.2, 14.6]];
  mass(out, t, PALE, 7);
  roof(out, TILE_NEW, t);
  mass(out, [[5, -11.2, 13.6], [12.6, -10.8, 13.6], [12.6, -6.6, 15.2], [5, -7.4, 15.2]], PALE, 7);
  roof(out, TILE_NEW, [[5, -11.2, 13.6], [12.6, -10.8, 13.6], [12.6, -6.6, 15.2], [5, -7.4, 15.2]]);
  if (!detail) return;
  const O = outer.slice(0, 3).map((a, i) => wallOf(outer[i + 1], a));
  O.forEach((F, i) => {
    const n = Math.round(F.length / 3.1);
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * 3.1;
      if (i > 0 && F.P(u, 0)[0] > -6.6 && F.P(u, 0)[0] < 2.8) continue;
      win(out, detail, F, u, 14.6, 0.5, 0.95, 'plain');
      if (k % 2) win(out, detail, F, u + 0.6, 11.4, 0.7, 1, 'plain');
      else win(out, detail, F, u, 8.2, 0.25, 1.1, 'slit');
    }
    if (detail > 1) fbox(out, 'wood', F, 0, F.length, 17.3, 17.6, -0.1, 0.35, TIMBER_DARK, { bottom: true });
  });
  // The inner curtain's loopholes, seen over the outer one, and the open timber side to the courts.
  for (const [a, b, y] of [[[-20, -4.9], [-27.5, -1.9], 20.4], [[-12.4, -7.3], [-20, -4.9], 20.4], [[12, -6.8], [4, -7.8], 20.4], [[18, -5.4], [12, -6.8], 20.2]]) {
    const F = wallOf(a, b);
    for (let u = 1.3; u < F.length - 0.5; u += 2.7) win(out, detail, F, u, y, 0.4, 0.9, 'plain');
    if (detail > 1) fbox(out, 'wood', F, 0, F.length, y + 2.55, y + 2.95, -0.1, 0.3, TIMBER_DARK, { bottom: true });
  }
  for (const [a, b, y] of [[[5, -3.6], [12, -2.9], 21.4], [[12, -2.9], [18.6, -1.3], 21.3], [[-19, -1.2], [-11.4, -3.6], 21.5], [[-26.6, 1.6], [-19, -1.2], 21.5]]) {
    const F = wallOf(a, b),
      n = Math.round(F.length / 1.9);
    flat(out, 'glass', F, 0, F.length, y - 1.7, y - 0.15, 0.07, DARK);
    if (detail > 1) {
      fbox(out, 'wood', F, 0, F.length, y - 0.25, y - 0.02, -0.05, 0.25, TIMBER, { bottom: true });
      fbox(out, 'wood', F, 0, F.length, y - 1.85, y - 1.65, -0.05, 0.2, TIMBER, { bottom: true });
      for (let i = 0; i <= n; i++) fbox(out, 'wood', F, (F.length * i) / n - 0.09, (F.length * i) / n + 0.09, y - 1.7, y - 0.2, 0, 0.2, TIMBER);
    }
  }
}

/** The north end: round corner tower, the ducal tower, the block with stepped parapets. */
function northEnd(out, detail) {
  const n = pick(detail, 8, 12, 16, 24),
    c = [-49, 1.4],
    r = 5.1;
  lathe(out, 'stone', c, [[FLOOR, r + 0.6, r + 0.6], [4, r + 0.1, r + 0.1], [17.1, r, r]].slice(detail ? 0 : 1).map((q, i) => (detail || i ? q : [FLOOR, r + 0.2, r + 0.2])), n, STONE, { capTop: false });
  lathe(out, 'roof', c, [[17, r + 0.35, r + 0.35], [19.9, 0, 0]], n, TILE, { capBottom: true });
  // Ducal tower: the steep pyramid.
  const e = [[-42.6, 3.4, 23.7], [-31, 0.9, 23], [-28.8, 10.6, 23], [-41.2, 13.2, 23]],
    top = [-36.3, 7.8, 30.4];
  mass(out, e, PALE);
  e.forEach((p, i) => roof(out, i % 2 ? TILE : TILE_RED, [p, e[(i + 1) % 4], top]));
  // West block: a roof falling to the lake between two stepped parapets.
  const a = [-54, 5.4, 17.4],
    b = [-45.4, 17.4, 17.8],
    w = [[-39.4, 19.1, 18.6], [-41, 13, 22.4], [-42.6, 4.4, 22.8]];
  mass(out, [a, b, ...w], PALE);
  roof(out, TILE, [a, b, w[1], w[2]], [b, w[0], w[1]]);
  stepped(out, detail, [-53.4, 6.4, 17.6], [-42.6, 3.8, 26], [-42.2, 3.7, 26], 0.4);
  stepped(out, detail, [-49.4, 12, 18], [-41.6, 9.6, 24.6], [-41.2, 9.5, 24.6], 0.4);
  // North block with its ridge towards the moat, and the wall from it to the corner tower.
  const q = [[-37.2, -8.4, 19.8], [-28, -10.6, 19.8], [-27, 1.8, 19.8], [-36.6, 3, 19.8]],
    g = [-32.8, -9.6, 22.6],
    h = [-31.8, 2.4, 22.6];
  mass(out, q, PALE);
  roof(out, TILE_RED, [q[0], g, h, q[3]], [q[1], g, h, q[2]]);
  sheet(out, 'stone', [q[0], g, q[1]].map(P3), [0, 0, -1], PALE);
  sheet(out, 'stone', [q[2], h, q[3]].map(P3), [0, 0, 1], PALE);
  lean(out, [[-49, -3.6], [-37, -8.3]], [[-47.8, -0.6], [-36.8, -5.2]], 18.2, 16.6, STONE, TILE);
  if (!detail) return;
  const A = wallOf([a[0], a[1]], [b[0], b[1]]),
    B = wallOf([b[0], b[1]], [w[0][0], w[0][1]]);
  // Two rows of mullioned windows over the lake.
  for (const y of [13.6, 10])
    for (let i = 0; i < 5; i++) win(out, detail, A, 6 + i * 1.35, y, 0.95, y > 12 ? 1.6 : 2.2, 'cross');
  win(out, detail, B, 2.4, 13.6, 0.8, 1.2);
  for (const [F, u, y] of [[A, 4, 6], [A, 9, 6.4], [B, 3.4, 7]]) win(out, detail, F, u, y, 0.22, 1.2, 'slit');
  if (detail > 1) {
    fbox(out, 'wood', A, 0, A.length, 17.1, 17.4, -0.1, 0.3, TIMBER_DARK, { bottom: true });
    for (let i = 0; i < 6; i++) {
      const t = 2.4 + i * 0.52;
      win(out, detail, facade([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r], [Math.sin(t), -Math.cos(t)]), 0, 14.4, 0.4, 0.9, 'slit');
    }
  }
  // Corner turret with a red cone.
  const T = [-51.8, -2.6],
    m = pick(detail, 6, 6, 10, 14);
  lathe(out, 'trim', T, [[12.6, 0.3, 0.3], [14.2, 1.05, 1.05], [20.4, 1.05, 1.05]], m, PALE, { capTop: false });
  lathe(out, 'roof', T, [[20.3, 1.35, 1.35], [23.6, 0, 0]], m, RED, { capBottom: true });
  beam(out, 'wood', [T[0], 23.3, T[1]], [T[0], 25, T[1]], 0.12, 0.12, LEAD);
  chimney(out, detail, -43.4, 5.4, 22.5, 27, 0.75);
  chimney(out, detail, -39, 5.2, 25, 29, 0.6);
  beam(out, 'wood', [top[0], 30.1, top[1]], [top[0], 32.4, top[1]], 0.12, 0.12, LEAD);
}

/** The courts' floors. */
function courts(out, detail) {
  const floor = (p, color, slot = 'rock') => sheet(out, slot, p.map(P3), UP, color);
  floor([[-46.6, -3, 13.9], [-36, -6, 13.9], [-36, 4, 13.9], [-47, 6, 13.9]], COURT);
  floor([[-28, -11, 12.4], [-13.5, -14, 12.4], [-12.5, -6, 12.4], [-27.5, 0, 12.4]], COURT);
  floor([[-13.5, -14, 12.4], [-8, -14.5, 10.4], [-7, -6, 10.4], [-12.5, -6, 12.4]], COURT);
  floor([[-8, -14.5, 10.4], [14, -14.4, 9.2], [14, -3.6, 9.2], [-7, -3.6, 10.4]], COURT);
  floor([[-31.6, 1.2, 11.4], [-26.9, 0.2, 11.4], [-9, -3, 11.4], [-7, 18, 11.4], [-30, 12, 11.4]], COURT);
  floor([[-9, 4, 11.4], [0, 4, 11.4], [5, 17, 11.4], [-7, 18, 11.4]], COURT);
  // Garden on its terrace, the ramp beside it.
  const garden = [[0.8, -5], [18.6, -2.4], [23, 1.6], [21, 4.6], [5, 7.2], [1.9, 7.2]];
  mass(out, garden.map((p) => [...p, 11.5]), STONE, 5);
  floor(garden.map((p) => [...p, 11.5]), detail ? LAWN : COURT);
  floor([[1, 6, 10.4], [5, 6, 10.2], [21.5, 2.2, 7.7], [27.5, 1.8, 6.8], [28, 11, 6.8], [22, 12, 7.6], [2, 15.5, 10.4]], COURT);
  floor([[25.5, -11, 6.5], [45, -11, 6.5], [45.6, -7, 6.5], [50, -4, 6.5], [47, 10, 6.5], [30, 13, 6.5], [25.5, 2, 6.5]], COURT);
  floor([[26.5, -11, 6.5], [26.5, -13.4, 6.5], [28.5, -13.4, 6.5], [28.5, -11, 6.5]], COURT);
  if (detail < 2) return;
  for (const [a, b] of [[[3.4, 6.6], [20.6, 4]], [[5, -2.2], [17, -0.6]]]) {
    const F = wallOf(a, b);
    fbox(out, 'rock', F, 0, F.length, 11.4, 12.4, -0.5, 0.5, HEDGE);
  }
  sphere(out, 'rock', [9, 13.2, 1.4], [2.1, 2, 2.1], HEDGE, detail > 2 ? 10 : 7, detail > 2 ? 7 : 5);
  for (const [x, z] of [[15, 1.6], [18.6, 1.4]]) sphere(out, 'rock', [x, 12.1, z], [1.4, 1.1, 1.3], rgb('6c7f45'), 7, 5);
}

/** The roofed timber bridge from the road, on stone piers in the moat. */
function bridge(out, detail) {
  // Axis from the shore to the gate.
  const a = [30.1, -37],
    b = [32.6, -18.6],
    F = wallOf(b, a), // u runs from the gate to the shore, d to the south
    l = F.length,
    w = 2.5,
    deck = 6.3;
  const y0 = 8.6,
    y1 = 10.9,
    e = 3.35,
    q = (u, h, d) => F.P(u, h, d);
  fbox(out, 'wood', F, -0.4, l + 0.2, deck - 0.45, deck, -w, w, TIMBER, { bottom: true });
  const s = 1.6,
    lo = y0 - 0.5,
    ridge = (u) => y1 - 0.35 * (u / l),
    R = [[0, 0], [l - 2.6, 0]].map(([u]) => q(u, ridge(u), 0)),
    A = [q(0, y0, e), q(l + s, lo, e), q(l + s, lo, -e), q(0, y0, -e)];
  sheet(out, 'roof', [A[0], A[1], R[1], R[0]], UP, BRIDGE_TILE);
  sheet(out, 'roof', [A[3], A[2], R[1], R[0]], UP, BRIDGE_TILE);
  sheet(out, 'roof', [A[1], A[2], R[1]], UP, BRIDGE_TILE);
  sheet(out, 'wood', [A[0], A[1], A[2], A[3]], [0, -1, 0], TIMBER_DARK);
  if (!detail) {
    fbox(out, 'trim', F, 5, 9, FLOOR, deck - 0.4, -1.8, 1.8, AGED);
    fbox(out, 'trim', F, l - 3, l + 1.5, FLOOR, deck - 0.1, -2.6, 2.6, AGED);
    return;
  }
  // The abutment and its stair wall on the shore.
  fbox(out, 'stone', F, l - 2.4, l + 2.6, FLOOR, deck - 0.05, -w - 0.4, w + 0.4, AGED);
  fbox(out, 'stone', F, l - 2.4, l + 2.8, deck - 0.1, deck + 0.95, w + 0.1, w + 0.55, STONE);
  const rows = [2.6, 6.2, 9.8, 13.4];
  for (const u of rows) {
    if (u > l - 3) continue;
    for (const d of [-w + 0.35, w - 0.35]) {
      const P = (k, h) => [[-k, -k], [k, -k], [k, k], [-k, k]].map(([x, z]) => q(u + x, h, d + z));
      const ring = [P(0.72, FLOOR), P(0.66, 0.4), P(0.42, 4.7)];
      for (let i = 0; i < 2; i++) brick(out, 'trim', [...ring[i], ...ring[i + 1]], i ? PALE : AGED);
      fbox(out, 'trim', F, u - 0.62, u + 0.62, 4.68, 5.1, d - 0.62, d + 0.62, PALE, { bottom: true });
      fbox(out, 'wood', F, u - 0.2, u + 0.2, 5.05, deck - 0.4, d - 0.5, d + 0.5, TIMBER_DARK);
      if (detail > 1) {
        fbox(out, 'wood', F, u - 0.13, u + 0.13, deck, y0 - 0.1, d + Math.sign(d) * 0.1 - 0.13, d + Math.sign(d) * 0.1 + 0.13, TIMBER);
        for (const s2 of [-1, 1]) beam(out, 'wood', q(u, 7.6, d + Math.sign(d) * 0.1), q(u + s2 * 1.1, 8.5, d + Math.sign(d) * 0.1), 0.14, 0.14, TIMBER);
      }
    }
  }
  for (const d of [-w + 0.05, w - 0.05])
    for (const h of detail > 1 ? [0.45, 0.8, 1.12] : [1]) fbox(out, 'wood', F, 0, l - 2.4, deck + h - 0.06, deck + h + 0.06, d - 0.05, d + 0.05, TIMBER, { bottom: true });
  for (const d of [-w + 0.25, w - 0.25]) fbox(out, 'wood', F, l - 0.2, l + 0.1, deck - 0.1, lo + 0.3, d - 0.15, d + 0.15, TIMBER);
  // The guards' hut beside the bridge.
  const H = [[25.4, -28.6], [29.3, -28.2], [29.6, -22.8], [25.6, -22.4]];
  mass(out, H.map((p) => [...p, 8.3]), PALE);
  roof(out, TILE_NEW, [[...H[0], 8.2], [27.3, -28.9, 10.1], [27.6, -22.2, 10.1], [...H[3], 8.2]], [[...H[1], 8.2], [27.3, -28.9, 10.1], [27.6, -22.2, 10.1], [...H[2], 8.2]]);
  sheet(out, 'wood', [[...H[0], 8.2], [27.3, -28.9, 10.1], [...H[1], 8.2]].map(P3), [0, 0, -1], TIMBER);
  sheet(out, 'wood', [[...H[3], 8.2], [27.6, -22.2, 10.1], [...H[2], 8.2]].map(P3), [0, 0, 1], TIMBER);
}

/** The rock: a shelf round the walls that falls away under the water, and the breakwater of boulders. */
function rock(out, detail) {
  const wall = [L1, L2, G1, G2, L4, L5, K1, K2, K3],
    n = pick(detail, 1, 1, 2, 4);
  // Battered foot of the lake wall, dark at the waterline.
  if (detail) {
    sweep(out, 'stone', wall, [[0.55, 1.4], [0, 6.5]], () => 0, 1, FOOT);
    sweep(out, 'stone', wall, [[1.2, FLOOR], [0.55, 1.4]], () => 0, 1, detail > 1 ? AGED : STONE);
  }
  const edge = [[-59, 1], [-56, 9], [-50.5, 15.5], [-43, 21.6], [-34, 26], [-25.5, 30], [-13, 32.2], [-4, 32], [4.5, 31], [16, 28.6], [27, 26.2], [35, 24.6], [44, 19.6], [49.5, 15.6]];
  const foot = [[-54.4, 1.4], [-53.2, 6.2], [-48.6, 12.8], [-45.2, 17.2], [-34, 21.1], [-25.5, 24.2], [-12.4, 29], [-4.7, 28.7], [4.6, 28], [16, 26], [27, 24.2], [35.6, 22.1], [45.2, 16.5], [48, 11]];
  const rough = (i, j) => Math.sin(i * 2.7 + j * 4.1) * 0.5 + Math.sin(i * 1.3 - j * 2.2) * 0.35;
  const line = (L) => {
    const p = [];
    for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < n; k++) p.push(L[i].map((v, a) => v + ((L[i + 1][a] - v) * k) / n));
    return [...p, L.at(-1)];
  };
  const O = line(edge),
    I = line(foot);
  const rows = [0, 0.45, 0.75, 1.02].map((t, j) =>
    O.map((p, i) => {
      const k = detail > 1 ? rough(i, j) : 0,
        x = I[i][0] + (p[0] - I[i][0]) * (1 - t) * (1 + k * 0.12),
        z = I[i][1] + (p[1] - I[i][1]) * (1 - t) * (1 + k * 0.12);
      return [x, [FLOOR, 0.15, 1.1, 2][j] + k * [0, 0.35, 0.5, 0.7][j], z];
    }),
  );
  const use = detail > 1 ? rows : [rows[0], rows[1], rows[3]];
  for (let j = 0; j + 1 < use.length; j++)
    for (let i = 0; i + 1 < O.length; i++) {
      const q = [use[j][i], use[j][i + 1], use[j + 1][i + 1], use[j + 1][i]];
      for (const t of [[0, 1, 2], [0, 2, 3]]) facing(out, 'rock', t.map((k) => q[k]), [0, 1, 0.2], (i + j) % 3 ? ROCK : ROCK_DARK);
    }
  // Ledge along the moat.
  const ledge = [[-26, -13.4], [-14.4, -17.2], [-6, -18.4], [3, -19.4], [21.8, -18.6]];
  mass(out, [...ledge.map((p) => [...p, 1.6]), [21.8, -16, 1.6], [-14, -15, 1.6], [-26, -12, 1.6]], ROCK_DARK, FLOOR, 'rock');
  sheet(out, 'rock', [...ledge.map((p) => [...p, 1.6]), [21.8, -16, 1.6], [-14, -15, 1.6], [-26, -12, 1.6]].map(P3), UP, ROCK);
  const north = [[-58, -4], [-53, -7.4], [-46, -8.6], [-38, -10.6], [-33, -12.6]];
  mass(out, [...north.map((p) => [...p, 1.7]), [-34, -6, 1.7], [-49, 0, 1.7], [-56, 3, 1.7]], ROCK_DARK, FLOOR, 'rock');
  sheet(out, 'rock', [...north.map((p) => [...p, 1.7]), [-34, -6, 1.7], [-49, 0, 1.7], [-56, 3, 1.7]].map(P3), UP, ROCK);
  // South bank: a paved strip under the wall, boulders outside it.
  const bank = [[46, 17.5], [49.6, 14.8], [55.8, 6.8], [61, -2], [61.6, -8.4], [56, -10.8], [48, -9.4], [46, -7], [53, -4]];
  mass(out, bank.map((p) => [...p, 1.9]), ROCK_DARK, FLOOR, 'rock');
  sheet(out, 'rock', [bank[0], bank[1], bank[2], bank[8]].map((p) => P3([...p, 1.9])), UP, AGED);
  sheet(out, 'rock', [bank[2], bank[3], bank[4], bank[5], bank[8]].map((p) => P3([...p, 1.9])), UP, detail ? LAWN : ROCK);
  sheet(out, 'rock', [bank[5], bank[6], bank[7], bank[8]].map((p) => P3([...p, 1.9])), UP, detail ? LAWN : ROCK);
  if (!detail) return;
  const path = [[50.4, 15.8], [56.8, 7.4], [62.4, -2], [64, -8.4]],
    m = pick(detail, 0, 14, 34, 60);
  for (let i = 0; i < m; i++) {
    const t = ((i + 0.5) / m) * (path.length - 1),
      k = Math.min(path.length - 2, Math.floor(t)),
      f = t - k,
      j = i % 3,
      s = pick(detail, 0, 2.2, 1.45, 1.1) * (0.85 + 0.3 * Math.abs(Math.sin(i * 2.3))),
      x = path[k][0] + (path[k + 1][0] - path[k][0]) * f + (j - 1.2) * 1.5,
      z = path[k][1] + (path[k + 1][1] - path[k][1]) * f + (j - 1.2) * 0.8;
    lathe(out, 'rock', [x, z], [[FLOOR + 0.5, s * 1.2, s], [0.9 - j * 0.45, s, s * 0.85], [1.7 - j * 0.5 + s * 0.3, s * 0.5, s * 0.45]], 5, i % 2 ? rgb('9b978b') : rgb('858178'), { rotation: i * 1.7 });
  }
}

function model(out, detail) {
  fine = detail > 2;
  seed = 0;
  rock(out, detail);
  courts(out, detail);
  lakeRange(out, detail);
  northEnd(out, detail);
  walks(out, detail);
  southWall(out, detail);
  clockTower(out, detail);
  gate(out, detail);
  bridge(out, detail);
  const w = [[4.2, 13.4, 0.8, 1.1, 'plain'], [5.1, 13.2, 0.8, 1.1, 'plain'], [4.7, 7.4, 0.9, 0.35, 'slit'], [5.6, 9.4, 0.3, 1.1, 'slit']];
  drum(out, detail, -29.9, -12.7, 3.9, 18.6, 22, 27.8, { windows: w });
  drum(out, detail, -1.9, -18.6, 3.9, 18.8, 22.1, 27.8, { windows: w });
  drum(out, detail, 25.9, -17.9, 3.9, 18.6, 21.8, 27.2, { windows: w });
  keep(out, detail);
}

export const raw = {
  skyline: (out) => model(out, 0),
  district: (out) => model(out, 1),
  street: (out) => model(out, 2),
  closeup: (out) => model(out, 3),
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
