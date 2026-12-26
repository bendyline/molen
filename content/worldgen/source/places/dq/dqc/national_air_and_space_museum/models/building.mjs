/**
 * The Smithsonian's National Air and Space Museum on the south side of the National Mall in Washington (Gyo Obata, 1976), as it stands
 * after its renewal of 2018-2026: four plain stone blocks with one deep slot under the roof line, glass halls between them under saw-tooth
 * skylights, three lower stone boxes floating over the glazed entrance side on Independence Avenue, and the wing-shaped canopy of the
 * new entrance on the Mall. The sculptures at both doors are in copyright and are left out.
 *
 * Frame (footprint.json): -Z looks to the Mall, +Z to Independence Avenue, +X runs east along the building. Y = 0 is the terrace round
 * the building at 5.85 m. Plan from the map, heights from the 2014 airborne laser survey, the canopy measured off one square-on
 * photograph over its mapped outline. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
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
/**
 * Stone courses as dark joints on a wall: long bed joints and staggered upright ones. `gaps` are openings
 * [u, half, low, spring] (round heads) the lines stop at.
 */
function courses(out, F, a, b, y, Y, detail, { slot = 'stone', color, h = 0.6, w = 1.9, t = 0.09, d = 0.03, gaps = [], seed = 0 } = {}) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((Y - y) / (detail > 2 ? h : h * 2.4)));
  const runs = (v) => {
    let free = [[a, b]];
    for (const [u, half, low, spring] of gaps) {
      if (v < low || v > spring + half) continue;
      const e = (v < spring ? half : Math.sqrt(half * half - (v - spring) * (v - spring))) + 0.02;
      free = free.flatMap(([p, q]) => [[p, Math.min(q, u - e)], [Math.max(p, u + e), q]]).filter(([p, q]) => q - p > 0.15);
    }
    return free;
  };
  for (const i of range(n)) {
    const v = y + ((Y - y) * i) / n,
      top = v + (Y - y) / n;
    if (i) for (const [p, q] of runs(v)) flat(out, slot, F, p, q, v - t / 2, v + t / 2, d, color);
    if (detail < 3) continue;
    const m = Math.floor((b - a) / w);
    for (const k of range(m)) {
      const u = a + ((k + 0.5 + (((i * 7 + k * 5 + seed) % 11) / 11 - 0.5) * 0.8) * (b - a)) / m;
      const clear = (at) => runs(at).some(([p, q]) => u > p + 0.1 && u < q - 0.1);
      if (clear(v + 0.02) && clear(top - 0.02)) flat(out, slot, F, u - t / 2, u + t / 2, v, top, d, color);
    }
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
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.5 },
};

const STONE = rgb('d8d4ce'),
  JOINT = rgb('c2bdb6'),
  PAVE = rgb('b9b3aa'),
  WALL = rgb('cdc8c0');
const ROOF = rgb('bfc0bd'),
  SKY = rgb('5c6a74');
const GLASS = rgb('2b3a48'),
  DARK = rgb('23282d'),
  BAR = rgb('15191d');
const WHITE = rgb('eceae4'),
  CREAM = rgb('eadfc6'),
  STEEL = rgb('9a9b9a');

const Z = 34.3,
  TOP = 24.7;
const BLOCKS = [[17.75, 43.2], [78.7, 104.25]]; // mirrored
const BAYS = [-60.95, 0, 60.95],
  BAY = 17.75;
const GZ = 29.15,
  HALL = 19.2,
  SPINE = 23.5;

/** One stone front with the long slot under its top. */
function front(out, F, L, detail) {
  if (detail < 1) {
    flat(out, 'stone', F, 0, L, -3, TOP, 0, STONE);
    return flat(out, 'glass', F, 1.6, L - 1.6, 18.7, 21.6, 0.15, DARK);
  }
  const [a, b, y, Y] = [1.55, L - 1.55, 18.65, 21.6];
  flat(out, 'stone', F, 0, L, -3, y, 0, STONE);
  flat(out, 'stone', F, 0, L, Y, TOP, 0, STONE);
  flat(out, 'stone', F, 0, a, y, Y, 0, STONE);
  flat(out, 'stone', F, b, L, y, Y, 0, STONE);
  const D = -2.6;
  const P = F.P;
  quad4(out, 'stone', P(a, Y, D), P(b, Y, D), P(b, Y, 0), P(a, Y, 0), JOINT);
  quad4(out, 'stone', P(a, y, 0), P(b, y, 0), P(b, y, D), P(a, y, D), JOINT);
  quad4(out, 'stone', P(a, y, 0), P(a, y, D), P(a, Y, D), P(a, Y, 0), JOINT);
  quad4(out, 'stone', P(b, y, D), P(b, y, 0), P(b, Y, 0), P(b, Y, D), JOINT);
  flat(out, 'glass', F, a, b, y, Y, D, DARK);
  if (detail < 2) return;
  stud(out, 'stone', F, a, b, 19.15, 19.65, -0.5, -0.02, STONE, { bottom: true, ends: false });
  if (detail < 3) return;
  const n = 9;
  for (let i = 1; i < n; i++) {
    const u = a + ((b - a) * i) / n;
    stud(out, 'stone', F, u - 0.22, u + 0.22, y, 19.16, -0.45, -0.1, STONE, { top: false });
    flat(out, 'metal', F, u - 0.05, u + 0.05, 19.65, Y, D + 0.05, STEEL);
  }
  courses(out, F, 0.05, L - 0.05, 0, 18.5, detail, { color: JOINT, h: 0.77, w: 2.1, t: 0.05, d: 0.015 });
  courses(out, F, 0.05, L - 0.05, 21.6, TOP - 0.1, detail, { color: JOINT, h: 0.77, w: 2.1, t: 0.05, d: 0.015, seed: 3 });
}

/** A stone wall with its joints. */
function plain(out, a, b, y, Y, detail, joints = true) {
  const F = wallFace(a, b);
  flat(out, 'stone', F, 0, F.length, y, Y, 0, STONE);
  if (joints && detail > 2) courses(out, F, 0.05, F.length - 0.05, Math.max(0, y), Y - 0.1, detail, { color: JOINT, h: 0.77, w: 2.3, t: 0.05, d: 0.015, seed: 5 });
}

/** A curtain wall of dark glass with its slim bars. */
function curtain(out, F, a, b, y, Y, detail, { step = 1.52, rise = 3.05 } = {}) {
  flat(out, 'glass', F, a, b, y, Y, 0, GLASS);
  if (detail < 2) return;
  const n = Math.round((b - a) / (detail > 2 ? step : step * 4)),
    m = Math.round((Y - y) / rise);
  const w = detail > 2 ? 0.05 : 0.1;
  for (const i of range(n + 1)) flat(out, 'metal', F, a + ((b - a) * i) / n - w, a + ((b - a) * i) / n + w, y, Y, 0.05, BAR);
  for (const i of range(m + 1)) flat(out, 'metal', F, a, b, y + ((Y - y) * i) / m - w, y + ((Y - y) * i) / m + w, 0.06, BAR);
}

/** Saw-tooth skylights: prisms running along Z (or X) between two heights. */
function saw(out, [x0, z0, x1, z1], y, Y, n, detail, along = 'z') {
  if (detail < 2) return face(out, 'glass', [[x0, (y + Y) / 2, z0], [x1, (y + Y) / 2, z0], [x1, (y + Y) / 2, z1], [x0, (y + Y) / 2, z1]], UP, SKY);
  const [a, b] = along === 'z' ? [x0, x1] : [z0, z1];
  for (const i of range(n)) {
    const p = a + ((b - a) * i) / n,
      q = a + ((b - a) * (i + 1)) / n,
      c = (p + q) / 2;
    const V = (u, h, e) => (along === 'z' ? [u, h, e ? z1 : z0] : [e ? x1 : x0, h, u]);
    for (const [s, t] of [[p, c], [c, q]]) {
      const [hs, ht] = s === p ? [y, Y] : [Y, y];
      face(out, 'glass', [V(s, hs, 0), V(t, ht, 0), V(t, ht, 1), V(s, hs, 1)], UP, SKY);
    }
    for (const e of [0, 1]) face(out, 'glass', [V(p, y, e), V(q, y, e), V(c, Y, e)], along === 'z' ? [0, 0, e ? 1 : -1] : [e ? 1 : -1, 0, 0], SKY);
  }
}

/** One of the four tall blocks; `s` mirrors it to the west. */
function tower(out, s, [a, b], end, detail) {
  const [x0, x1] = s > 0 ? [a, b] : [-b, -a];
  const L = x1 - x0;
  front(out, facade([x0, Z - 0.3], [1, 0]), L, detail);
  front(out, facade([x1, -Z], [-1, 0]), L, detail);
  const south = Z - 0.3;
  const inner = s > 0 ? x0 : x1,
    outer = s > 0 ? x1 : x0;
  const side = (x, p, q, y, joints) => (x === x0 ? plain(out, [x, p], [x, q], y, TOP, detail, joints) : plain(out, [x, q], [x, p], y, TOP, detail, joints));
  side(inner, -Z, south, -3, false);
  if (!end) side(outer, -Z, south, -3, false);
  const deep = end && detail > 0;
  const [n, k] = [outer - s * 3.6, outer - s * 13];
  if (end && !deep) {
    side(outer, -Z, south, -3, false);
    const F = s > 0 ? facade([outer, 8.4], [0, -1]) : facade([outer, -8.4], [0, 1]);
    flat(out, 'glass', F, 0, 16.8, 0, SPINE, 0.12, GLASS);
  }
  let ringPts = rect(x0, -Z, x1, south);
  if (deep) {
    side(outer, -Z, -8.35, -3, true);
    side(outer, 8.35, south, -3, true);
    const F = s > 0 ? facade([n, 8.35], [0, -1]) : facade([n, -8.35], [0, 1]);
    curtain(out, F, 0, 16.7, -3, 23.2, detail);
    for (const e of [-1, 1]) {
      face(out, 'stone', [[outer, -3, e * 8.35], [n, -3, e * 8.35], [n, 23.2, e * 8.35], [outer, 23.2, e * 8.35]], [0, 0, -e], STONE);
      face(out, 'stone', [[outer, 23.2, e * 8.35], [k, 23.2, e * 8.35], [k, TOP, e * 8.35], [outer, TOP, e * 8.35]], [0, 0, -e], STONE);
    }
    face(out, 'stone', [[k, 23, -8.35], [k, 23, 8.35], [k, TOP, 8.35], [k, TOP, -8.35]], [s, 0, 0], STONE);
    saw(out, [Math.min(n, k), -8.35, Math.max(n, k), 8.35], 23.15, 24.15, 7, detail, 'x');
    ringPts = s < 0 ? [[x0, -Z], [x0, -8.35], [k, -8.35], [k, 8.35], [x0, 8.35], [x0, south], [x1, south], [x1, -Z]] : [[x0, -Z], [x0, south], [x1, south], [x1, 8.35], [k, 8.35], [k, -8.35], [x1, -8.35], [x1, -Z]];
  }
  if (detail < 2) return cap(out, 'roof', ringPts, TOP, ROOF);
  sweep(out, 'stone', ringPts, [[0, TOP], [-0.45, TOP], [-0.45, TOP - 0.4]], STONE);
  const well = !end && s > 0 ? [offset(rect(21.2, -12, 36.6, 7.1), 0)] : [];
  cap(out, 'roof', offset(ringPts, -0.45), TOP - 0.4, ROOF, { holes: well.map((r) => r.slice().reverse()) });
  if (well.length) {
    const r = rect(21.2, -12, 36.6, 7.1);
    for (const i of range(4)) {
      const [p, q] = [r[i], r[(i + 1) % 4]];
      const G = wallFace(q, p);
      flat(out, 'stone', G, 0, G.length, 19.6, TOP - 0.4, 0, JOINT);
    }
    face(out, 'roof', [[21.2, 19.6, -12], [36.6, 19.6, -12], [36.6, 19.6, 7.1], [21.2, 19.6, 7.1]], UP, ROOF);
  }
  const box = end ? [[s * 88, 10.5], [s * 88, -12.5]] : [[s * 25.5, 10.3]];
  for (const [x, z] of box) block(out, 'roof', x - 2.4, z - 2.2, x + 2.4, z + 2.2, TOP - 0.45, TOP + 0.9, ROOF);
}

/** The glass hall, the plant spine and the floating stone box between two blocks. */
function bay(out, c, detail) {
  const [a, b] = [c - BAY, c + BAY];
  const N = facade([b, -GZ], [-1, 0]);
  curtain(out, N, 0, 2 * BAY, -3, HALL - 0.2, detail);
  if (detail > 1) stud(out, 'metal', N, 0, 2 * BAY, HALL - 0.2, HALL + 0.05, -0.4, 0.12, STEEL, { ends: false });
  saw(out, [a, -GZ + (detail > 1 ? 0.3 : 0), b, 7.4], HALL, 20.1, 12, detail);
  block(out, 'roof', a, 7.4, b, 15.3, HALL - 0.2, SPINE, JOINT, { topColor: ROOF });
  // Southern box.
  const h = 11.2,
    south = Z - 0.3;
  if (detail < 1) {
    extrude(out, 'stone', rect(c - h, 15, c + h, south), 3.6, 19.3, STONE, { top: true });
    face(out, 'roof', [[a, 18.9, 15], [b, 18.9, 15], [b, 18.9, GZ], [a, 18.9, GZ]], UP, ROOF);
    return flat(out, 'glass', facade([a, GZ], [1, 0]), 0, 2 * BAY, -3, 18.9, 0, GLASS);
  }
  const F = facade([c - h, south], [1, 0]);
  flat(out, 'stone', F, 0, 2 * h, 3.6, 19.3, 0, STONE);
  if (detail > 2) courses(out, F, 0.05, 2 * h - 0.05, 3.6, 19.2, detail, { color: JOINT, h: 0.77, w: 2.1, t: 0.05, d: 0.015, seed: 7 });
  plain(out, [c - h, 28.5], [c - h, south], 3.6, 19.3, detail);
  plain(out, [c + h, south], [c + h, 28.5], 3.6, 19.3, detail);
  face(out, 'stone', [[c - h, 3.6, GZ - 0.1], [c + h, 3.6, GZ - 0.1], [c + h, 3.6, south], [c - h, 3.6, south]], DOWN, JOINT);
  const S = facade([a, GZ], [1, 0]);
  curtain(out, S, 0, BAY - h, -3, 18.7, detail);
  curtain(out, S, BAY + h, 2 * BAY, -3, 18.7, detail);
  curtain(out, S, BAY - h, BAY + h, -3, 3.6, detail, { step: 1.6, rise: 3.3 });
  face(out, 'roof', [[a, 18.9, 15.3], [b, 18.9, 15.3], [b, 18.9, GZ], [a, 18.9, GZ]], UP, ROOF);
  if (detail > 1) stud(out, 'metal', S, 0, 2 * BAY, 18.7, 18.95, -0.3, 0.1, STEEL, { ends: false });
  if (detail < 2) block(out, 'stone', c - h, 15.3, c + h, south, 18.9, 19.3, STONE, { topSlot: 'roof', topColor: ROOF });
  else {
    sweep(out, 'stone', [[c - h, 15.4], [c - h, south], [c + h, south], [c + h, 15.4]], [[0, 18.85], [0, 19.3], [-0.4, 19.3], [-0.4, 19]], STONE, { closed: false });
    face(out, 'roof', [[c - h + 0.35, 19, 15.3], [c + h - 0.35, 19, 15.3], [c + h - 0.35, 19, south - 0.35], [c - h + 0.35, 19, south - 0.35]], UP, ROOF);
    for (const s of [-1, 1]) saw(out, [c + s * 14.5 - 2.7, 20, c + s * 14.5 + 2.7, GZ - 0.6], 18.95, 19.7, 2, detail);
  }
}

/** Heights and plan of the entrance canopy: `s` runs -2..2 from tip to tip, `v` 0..1 from its front edge to the back. */
function shell(s, v) {
  const m = Math.abs(s),
    g = Math.sign(s) || 1;
  let front3, back3;
  if (m <= 1) {
    const k = 0.25 * (1 - m * m) + 0.75 * (0.5 + 0.5 * Math.cos(Math.PI * m));
    front3 = [14.6 * m, 3.3 + 7.3 * k, -47.6 - 2.6 * Math.pow(1 - m, 1.2)];
    back3 = [13.6 * m, 2.8 + 3.4 * k, -34.9 - (m > 0.8 ? (m - 0.8) * 5.5 : 0)];
  } else {
    const t = m - 1;
    front3 = [14.6 + 12.7 * t, 3.3 + 3 * (1 - Math.pow(1 - t, 2.6)), -47.6 + 0.2 * t];
    back3 = [13.6 + 9.8 * t, 1 + 1.8 * (1 - t * t * t), -36];
  }
  const w = Math.pow(v, 0.9);
  return [g * (front3[0] + (back3[0] - front3[0]) * v), front3[1] + (back3[1] - front3[1]) * w, front3[2] + (back3[2] - front3[2]) * v];
}

function canopy(out, detail) {
  const nu = pick(detail, 8, 16, 28, 56),
    nv = pick(detail, 1, 1, 3, 6),
    t = 0.3;
  const S = (i, j, d = 0) => {
    const p = shell(-2 + (4 * i) / nu, j / nv);
    return [p[0], p[1] + d, p[2]];
  };
  for (const i of range(nu)) {
    for (const j of range(nv)) {
      face(out, 'metal', [S(i, j), S(i + 1, j), S(i + 1, j + 1), S(i, j + 1)], UP, WHITE);
      face(out, 'metal', [S(i, j, -t), S(i + 1, j, -t), S(i + 1, j + 1, -t), S(i, j + 1, -t)], DOWN, CREAM);
    }
    face(out, 'metal', [S(i, 0, -t), S(i + 1, 0, -t), S(i + 1, 0), S(i, 0)], [0, 0, -1], STEEL);
    face(out, 'metal', [S(i, nv, -t), S(i + 1, nv, -t), S(i + 1, nv), S(i, nv)], [0, 0, 1], STEEL);
  }
  for (const [i, g] of [[0, -1], [nu, 1]]) for (const j of range(nv)) face(out, 'metal', [S(i, j, -t), S(i, j + 1, -t), S(i, j + 1), S(i, j)], [g, 0, 0], STEEL);
  if (detail < 1) return;
  // The glazed vestibule under it.
  const V = 0.37,
    zf = -45,
    half = 12.1;
  const top = (x) => shell(x / 14.24, V)[1] - t;
  const n = pick(detail, 2, 6, 12, 12);
  for (const i of range(n)) {
    const [p, q] = [-half + (2 * half * i) / n, -half + (2 * half * (i + 1)) / n];
    face(out, 'glass', [[p, -0.1, zf], [q, -0.1, zf], [q, top(q), zf], [p, top(p), zf]], [0, 0, -1], GLASS);
    if (detail > 2) face(out, 'metal', [[p - 0.05, 0, zf - 0.05], [p + 0.05, 0, zf - 0.05], [p + 0.05, top(p), zf - 0.05], [p - 0.05, top(p), zf - 0.05]], [0, 0, -1], STEEL);
  }
  for (const g of [-1, 1]) face(out, 'glass', [[g * half, -0.1, zf], [g * half, -0.1, -GZ], [g * half, 2.6, -GZ], [g * half, 3.0, -36], [g * half, top(half), zf]], [g, 0, 0], GLASS);
  block(out, 'metal', -10.8, -35.2, 10.8, -GZ, 2.4, 3.6, WHITE);
  if (detail < 2) return;
  const G = facade([6.5, zf - 0.02], [-1, 0]);
  // Door surround.
  stud(out, 'metal', G, 0, 13, 2.5, 3.1, 0, 0.9, STEEL, { bottom: true });
  for (const u of [0, 12.5]) stud(out, 'metal', G, u, u + 0.5, 0, 2.5, 0, 0.9, STEEL, { top: false });
  if (detail > 2) for (const u of [0.5, 1.6, 2.7, 3.8, 9.2, 10.3, 11.4, 12.5]) flat(out, 'metal', G, u - 0.05, u + 0.05, 0, 2.5, 0.1, WHITE);
  // Splayed struts at the valleys.
  for (const g of [-1, 1])
    for (const [x, z, X] of [[15, -46.4, 13.4], [15.3, -46.4, 17], [15, -45.6, 13.2], [15.3, -45.6, 16.8]]) strut(out, 'metal', [g * x, -0.05, z], [g * X, shell(g * (X < 14.6 ? X / 14.5 : 1 + (X - 14.6) / 12.5), 0.1)[1] - 0.2, -46.5], 0.26, WHITE);
  if (detail < 3) return;
  // Ribs of the soffit.
  const R = (s, v, d) => {
    const p = shell(s, v);
    return [p[0], p[1] - t - d, p[2]];
  };
  for (const v of [0.17, 0.34, 0.51, 0.68, 0.85]) for (const i of range(nu)) face(out, 'metal', [R(-2 + (4 * i) / nu, v - 0.008, 0.06), R(-2 + (4 * (i + 1)) / nu, v - 0.008, 0.06), R(-2 + (4 * (i + 1)) / nu, v + 0.008, 0.06), R(-2 + (4 * i) / nu, v + 0.008, 0.06)], DOWN, STEEL);
  for (const i of range(23)) for (const j of range(6)) face(out, 'metal', [R(-1.83 + i / 6 - 0.008, j / 6, 0.09), R(-1.83 + i / 6 + 0.008, j / 6, 0.09), R(-1.83 + i / 6 + 0.008, (j + 1) / 6, 0.09), R(-1.83 + i / 6 - 0.008, (j + 1) / 6, 0.09)], DOWN, STEEL);
}

/** Terraces with steps at both doors and the low stone walls along both streets. */
function ground(out, detail) {
  block(out, 'stone', -21.5, -49.8, 21.5, -GZ + 0.2, -3, 0, WALL, { topColor: PAVE });
  block(out, 'stone', -21.5, GZ - 0.2, 21.5, 42, -3, 0.02, WALL, { topColor: PAVE });
  for (const c of [-60.95, 60.95]) block(out, 'stone', c - BAY + 0.1, GZ - 0.2, c + BAY - 0.1, 37, -3, 0.02, WALL, { topColor: PAVE });
  if (detail < 1) return;
  const N = facade([21.5, -49.8], [-1, 0]),
    S = facade([-21.5, 42], [1, 0]);
  const n = pick(detail, 1, 2, 4, 8);
  stairs(out, 'stone', N, 1.5, 41.5, -1.6, 0, 0, 3.6, n, PAVE);
  stairs(out, 'stone', S, 1.5, 41.5, -1.2, 0.02, 0, 3, n, PAVE);
  for (const F of [N, S]) for (const u of [0.2, 41.7]) stud(out, 'stone', F, u, u + 1.1, -3, 0.9, 0, 3.4, WALL);
  for (const g of [-1, 1]) {
    const [a, b] = g > 0 ? [21.6, 103] : [-103, -21.6];
    block(out, 'stone', a, -49.7, b, -49.1, -3, 0.75, WALL);
    block(out, 'stone', a, 41.3, b, 41.9, -3, 0.7, WALL);
  }
}

function build(out, detail) {
  ground(out, detail);
  for (const s of [-1, 1]) {
    tower(out, s, BLOCKS[0], false, detail);
    tower(out, s, BLOCKS[1], true, detail);
  }
  for (const c of BAYS) bay(out, c, detail);
  canopy(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'glass', 'metal'] });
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
