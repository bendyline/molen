/**
 * Caracol, Cayo, Belize: Caana, the "sky place" of the Maya city (7th-9th century), 43 m high, as restored: six broad terraces with the
 * great southern stair, the row of vaulted rooms half way up, the upper terraces and stair, and the plaza on the summit with its three
 * temple pyramids. The neighbouring ruins of the B, Central and A groups stand as plain stepped masses on their mapped plans.
 *
 * Frame (footprint.json, heading -12.9 degrees): +Z is the front of Caana, south by a little west, +X east; Y = 0 is the lawn of the B
 * plaza at its foot. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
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

/** A ragged run of wall: `n` pieces of changing height. */
function ragged(o, x0, z0, x1, z1, y, h, n, seed = 0, color = STONE) {
  const long = x1 - x0 > z1 - z0;
  for (const i of range(n)) {
    const a = i / n,
      b = (i + 1) / n,
      k = h * (0.62 + (((i + seed) * 37) % 11) * 0.036);
    if (long) block(o, 'stone', x0 + (x1 - x0) * a, z0, x0 + (x1 - x0) * b, z1, y, y + k, (i + seed) % 2 ? color : RUBBLE);
    else block(o, 'stone', x0, z0 + (z1 - z0) * a, x1, z0 + (z1 - z0) * b, y, y + k, (i + seed) % 2 ? color : RUBBLE);
  }
}

/** A steady value in 0..1 from two whole numbers, for uneven masonry. */
const chance = (i, j = 0) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** A rectangle with worn (cut) corners. */
const worn = (x0, z0, x1, z1, c) => (c ? [[x0 + c, z0], [x0, z0 + c], [x0, z1 - c], [x0 + c, z1], [x1 - c, z1], [x1, z1 - c], [x1, z0 + c], [x1 - c, z0]] : rect(x0, z0, x1, z1));
/**
 * Masonry rising in courses from plan `a` at y to plan `b` at Y (same number of points): every course stands upright and its tread
 * steps back to the next. `tones` colour the risers and `treads` the treads by chance; `seg` cuts the sides into stretches about that
 * long and `rough` shifts their ends, never so far that two courses cross.
 */
function courses(out, a, b, y, Y, n, { tones, treads, slot = 'stone', treadSlot = slot, rough = 0, seg = 0, seed = 0, top = true, topColor = treads[0], foot = 0 }) {
  // How far each side steps back per course, which limits its unevenness.
  const back = a.map((p, k) => {
    const q = a[(k + 1) % a.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return n > 1 ? Math.abs((b[k][0] - p[0]) * (q[1] - p[1]) - (b[k][1] - p[1]) * (q[0] - p[0])) / l / (n - 1) : 1;
  });
  const sway = [];
  const cut = (ring) => ring.flatMap((p, k) => {
    const j = (k + 1) % a.length,
      m = seg ? Math.max(1, Math.round(Math.hypot(a[j][0] - a[k][0], a[j][1] - a[k][1]) / seg)) : 1;
    const q = ring[j];
    if (ring === a) for (const i of range(m)) sway.push(Math.min(rough, 0.3 * (i ? back[k] : Math.min(back[k], back[(k + a.length - 1) % a.length]))));
    return range(m).map((i) => [p[0] + ((q[0] - p[0]) * i) / m, p[1] + ((q[1] - p[1]) * i) / m]);
  });
  const [from, to] = [cut(a), cut(b)];
  const mid = [0, 1].map((i) => a.reduce((m, v) => m + v[i], 0) / a.length);
  const ringAt = (i) => from.map((p, k) => {
    const t = n > 1 ? i / (n - 1) : 0;
    const q = [p[0] + (to[k][0] - p[0]) * t, p[1] + (to[k][1] - p[1]) * t];
    const l = Math.hypot(q[0] - mid[0], q[1] - mid[1]),
      s = ((chance(seed + i, k) - 0.5) * 2 * sway[k]) / l;
    return [q[0] + (q[0] - mid[0]) * s, q[1] + (q[1] - mid[1]) * s];
  });
  let low = ringAt(0);
  for (const i of range(n)) {
    const y0 = i ? y + ((Y - y) * i) / n : y - foot,
      y1 = y + ((Y - y) * (i + 1)) / n;
    const next = i + 1 < n ? ringAt(i + 1) : null;
    low.forEach((p, k) => {
      const j = (k + 1) % low.length,
        q = low[j];
      quad4(out, slot, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], tones[Math.floor(chance(seed + i * 3, k + 5) * tones.length)]);
      if (next) quad4(out, treadSlot, [p[0], y1, p[1]], [q[0], y1, q[1]], [next[j][0], y1, next[j][1]], [next[k][0], y1, next[k][1]], treads[Math.floor(chance(seed + i * 7, k + 11) * treads.length)]);
    });
    if (next) low = next;
  }
  if (top) cap(out, treadSlot, low, Y, topColor);
}

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  pale: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const STONE = rgb('a7a296'),
  LIGHT = rgb('b8b2a3'),
  PALE = rgb('cbc2ad'),
  DARK = rgb('938f83'),
  STEP = rgb('b3ad9f'),
  TREAD = rgb('a19c8a'),
  MOSS = rgb('83815f'),
  RUBBLE = rgb('9a958a'),
  GRASS = rgb('6d7a45'),
  SHADE = rgb('3d3a33');
const TONES = [STONE, LIGHT, DARK, STONE, LIGHT, STONE],
  TREADS = [TREAD, STEP, TREAD, DARK];

// ------------------------------------------------------------------------------------ parts

/** A frustum from one rectangle to a smaller one above it. */
function hull(out, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, topColor, slot = 'stone', topSlot = slot) {
  const lo = [[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]],
    hi = [[a0, Y, b0], [a0, Y, b1], [a1, Y, b1], [a1, Y, b0]];
  for (const i of range(4)) quad4(out, slot, lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], color);
  quad4(out, topSlot, hi[0], hi[1], hi[2], hi[3], topColor);
}
/** Terraces from rectangle a to rectangle b, or a plain frustum far away. */
const terraces = (out, a, b, y, Y, n, o, far) => (far ? hull(out, a, y - (o.foot ?? 0), b, Y, STONE, o.topColor ?? TREAD, 'stone', o.topSlot ?? 'stone') : courses(out, rect(...a), rect(...b), y, Y, n, o));

/** A dark doorway with the stepped head of a Maya vault. */
function doorway(out, F, u, y, w, h, d = 0.12) {
  fan(out, 'dark', [[u - w / 2, y], [u + w / 2, y], [u + w / 2, y + h * 0.7], [u + w * 0.16, y + h], [u - w * 0.16, y + h], [u - w / 2, y + h * 0.7]].map(([a, b]) => F.P(a, b, d)), SHADE);
}

/** A flight between two heights: fine steps up close, a plain ramp of a few steps farther off. */
function climb(out, F, a, b, y, Y, d0, d1, detail, color = STEP) {
  stairs(out, 'pale', F, a, b, y, Y, d0, d1, detail > 2 ? Math.round((Y - y) / 0.38) : pick(detail, 1, 4, Math.round((Y - y) / 0.95)), color);
}

function caana(out, detail) {
  const o = { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 14, 5), rough: pick(detail, 0, 0, 0.1, 0.18) };
  const far = detail < 1;
  const S = facade([0, 47.4], [1, 0]);
  // The low platform along the front and the six broad terraces.
  if (!far) courses(out, rect(-49, 8, 49, 50), rect(-48.8, 8, 48.8, 49.9), 0, 1.4, 1, { ...o, seed: 3, foot: 4 });
  terraces(out, [-48.4, -24, 48.4, 47.4], far ? [-39, -20, 39, 29] : [-40.5, -20, 40.5, 31.4], far ? -4 : 1.4, 16, pick(detail, 1, 3, 6, 6), { ...o, seed: 11, topColor: TREAD }, far);
  // The great stair, its foot of pale steps and the worn blocks beside it.
  const [c, w] = [-3, 10.5];
  if (far) face(out, 'pale', [S.P(c - w, 0, 4), S.P(c + w, 0, 4), S.P(c + w, 16, -15.4), S.P(c - w, 16, -15.4)], [0, 1, 1], STEP);
  else {
    climb(out, S, c - w, c + w, 1.4, 16, -16.2, 1.8, detail);
    climb(out, S, c - 9, c + 9, 0, 1.5, 1.9, 7, Math.min(detail, 2), PALE);
  }
  // The row of vaulted rooms on the terrace, eleven doorways wide on either side of the stair.
  if (!far) {
    courses(out, rect(-37, -18, 37, 27.4), rect(-36.8, -18, 36.8, 27.2), 15.9, 19.5, pick(detail, 1, 1, 1, 2), { ...o, tones: [LIGHT, PALE, STONE, LIGHT], seed: 21, topColor: TREAD });
    const R = facade([0, 27.4], [1, 0]);
    if (detail > 1) {
      for (const u of [-32, -27, -22, -17, 11, 16, 21, 26, 31, 35]) doorway(out, R, u, 16.05, 1.5, 2.6);
      stud(out, 'pale', R, -37.2, 37.2, 19.2, 19.62, -0.6, 0.22, LIGHT, { bottom: true });
      // Buttresses and stumps of walls in front of the rooms.
      if (detail > 2) for (const i of range(9)) if (i !== 4 && i !== 5) stud(out, 'pale', R, -29.6 + i * 6.7, -28.4 + i * 6.7, 15.95, 17 + chance(i, 2) * 0.9, 0, 1.4, PALE);
      for (const s of [-1, 1]) doorway(out, facade([s * 37, 14], [0, -s]), 0, 16.05, 1.4, 2.4);
    }
  }
  // The upper terraces: tall broken walls either side of the narrower stair.
  const T = facade([0, 24.6], [1, 0]);
  terraces(out, far ? [-37, -20, 37, 27] : [-34, -26, 34, 24.6], [-27.5, -26, 27.5, 12], far ? 16 : 19.5, 30.8, pick(detail, 1, 2, 3, 3), { ...o, tones: [LIGHT, STONE, PALE, DARK], seed: 31, seg: pick(detail, 0, 0, 9, 3.6), topColor: GRASS, topSlot: 'stone' }, far);
  if (far) face(out, 'pale', [T.P(-9, 18, 2), T.P(4, 18, 2), T.P(4, 31.2, -11.5), T.P(-9, 31.2, -11.5)], [0, 1, 1], STEP);
  else {
    climb(out, T, -8.6, 4.4, 19.5, 30.8, -13, 0.9, detail);
    if (detail > 1)
      for (const [a, b] of [[-10.6, -8.7], [4.5, 6.4]])
        for (const i of range(3)) stud(out, 'stone', T, a, b, 19.4 + i * 3.4, 23.2 + i * 3.6, -14, 0.6 - i * 4.4, [LIGHT, STONE, PALE][i]);
  }
  // The lawn of the summit, the stumps of the front galleries and the three temples.
  if (detail > 1) {
    const g = (x0, z0, x1, z1) => quad4(out, 'grass', [x0, 30.95, z1], [x1, 30.95, z1], [x1, 30.95, z0], [x0, 30.95, z0], GRASS);
    g(-12, -20, 13, 7);
    const wall = (x0, z0, x1, z1, h, n, seed) => ragged(out, x0, z0, x1, z1, 30.6, h, detail > 2 ? n : Math.ceil(n / 2), seed, LIGHT);
    wall(-26.6, 10.2, -9.6, 11.4, 2, 7, 1);
    wall(5.4, 10.2, 26.6, 11.4, 1.9, 8, 4);
    wall(-26.6, 5.6, -9.6, 6.8, 1.5, 5, 7);
    wall(5.4, 5.6, 26.6, 6.8, 1.6, 6, 2);
    for (const x of [-26.6, -19, -10.8, 5.4, 13, 20, 25.4]) wall(x, 6.8, x + 1.2, 10.2, 1.9, 1, x);
  }
  const temple = ({ x, z, turn, base, top, h, stair, seed }, crown) => {
    const t = placed(out, { x, y: 30.7, z, turn });
    terraces(t, base, top, 0, h, pick(detail, 1, 3, 6, 11), { ...o, tones: [STONE, DARK, LIGHT, STONE], seed, seg: pick(detail, 0, 0, 6, 2.6), rough: detail > 1 ? 0.2 : 0 }, far);
    if (!far) climb(t, facade([0, base[3]], [1, 0]), -stair, stair, 0, h - 0.2, top[3] - base[3] + 0.05, 1.2, detail);
    crown(t);
  };
  // North: the tallest, its shrine broken down to the walls either side of the door.
  temple({ x: 0, z: -35.5, turn: 0, base: [-16, -10.5, 16, 12], top: [-9.5, -5, 9.5, 2.4], h: 9.4, stair: 5.6, seed: 50 }, (t) => {
    if (far) return block(t, 'stone', -9, -4, 9, 1, 9.3, 12.2, LIGHT);
    for (const [a, b, h] of [[-9, -1.6, 2.9], [1.6, 9, 2.6]]) block(t, 'stone', a, -0.4, b, 1.1, 9.3, 9.4 + h, LIGHT);
    block(t, 'stone', -8.6, -4.4, 8.6, -3.2, 9.3, 11.4, STONE);
    if (detail > 1) for (const s of [-9, 7.8]) block(t, 'stone', s, -3.2, s + 1.2, -0.4, 9.3, 11, STONE);
  });
  // West and east: smaller ones facing each other, the western still carrying the core of its roof.
  temple({ x: -20.5, z: -10, turn: 90, base: [-9.5, -6, 9.5, 8], top: [-6, -4, 6, 2.6], h: 4.6, stair: 3.4, seed: 60 }, (t) => {
    if (detail > 1) courses(t, worn(-4.6, -3.6, 4.6, 2, 0.6), worn(-2.4, -2.2, 2, 0.8, 0.6), 4.5, 9.2, detail > 2 ? 11 : 5, { ...o, tones: [DARK, STONE], seg: 1.8, rough: 0.2, seed: 65 });
    else hull(t, [-4.6, -3.6, 4.6, 2], 4.5, [-2.4, -2.2, 2, 0.8], 9.2, DARK, STONE);
  });
  temple({ x: 20.5, z: -10, turn: -90, base: [-9.5, -6, 9.5, 8], top: [-6, -4, 6, 2.6], h: 4, stair: 3.4, seed: 70 }, (t) => {
    if (detail > 1) courses(t, worn(-4.8, -3.6, 4.8, 2, 0.6), worn(-2.2, -2.2, 2.2, 0.6, 0.4), 3.9, 7, detail > 2 ? 7 : 4, { ...o, tones: [DARK, STONE], seg: 1.8, rough: 0.2, seed: 75 });
    else hull(t, [-4.8, -3.6, 4.8, 2], 3.9, [-2.2, -2.2, 2.2, 0.6], 7, DARK, STONE);
  });
  // Low vaulted rooms in the northern corners.
  if (!far)
    for (const s of [-1, 1]) {
      const t = placed(out, { x: s * 21.6, y: 30.7, z: -29.4 });
      hull(t, [-4.2, -3, 4.2, 3], 0, [-4.2, -3, 4.2, 3], 2.6, LIGHT, STONE);
      hull(t, [-4.5, -3.3, 4.5, 3.3], 2.55, [-3, -1.8, 3, 1.8], 4.6, STONE, STEP);
      if (detail > 1) for (const u of s > 0 ? [-1.2] : [1.4]) doorway(t, facade([0, 3], [1, 0]), u, 0, 1.2, 2.1);
    }
  // The northern slopes, never cleared: earth and stones with the forest close by.
  hull(out, [-45, -56, 45, -10], far ? 4 : -4, [-31, -47.2, 31, -10], 30.6, MOSS, MOSS, 'grass');
}

/** A neighbouring ruin on its mapped plan: a stepped mass with a stair on one side and the stumps of its building. */
function ruin(out, detail, { x, z, y, w, d, h, turn = 0, n = 4, spread = 0.55, stair = 0, turf = false, walls = true, seed = 1 }) {
  const t = placed(out, { x, y, z, turn });
  const [a, b] = [w / 2, d / 2],
    k = Math.min(h * spread, Math.min(a, b) * 0.72);
  const top = [-a + k, -b + k, a - k, b - k];
  const low = turf ? h * 0.24 : h;
  const mid = (r) => [-a + k * r, -b + k * r, a - k * r, b - k * r];
  const o = { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 12, 5), rough: pick(detail, 0, 0, 0.1, 0.16), seed, foot: 5, topColor: GRASS };
  terraces(t, [-a, -b, a, b], mid(low / h), 0, low, detail > 1 ? n : 1, o, detail < 1 || !turf && detail < 2);
  if (turf) hull(t, mid(low / h + 0.03), low - 0.1, top, h, GRASS, GRASS, 'grass');
  if (stair && detail > 0) climb(t, facade([0, b], [1, 0]), -stair / 2, stair / 2, 0, low - 0.1, -k * (low / h) + 0.1, 1.6, Math.min(detail, 2));
  if (walls && detail > 0) {
    const [p, q] = [Math.max(1.6, (a - k) * 0.8), Math.max(1.4, (b - k) * 0.7)];
    if (detail < 2) return block(t, 'stone', -p, -q, p, q, h - 0.1, h + 1.8, LIGHT);
    ragged(t, -p, -q, p, -q + 1, h - 0.1, 2.6, 5, seed, LIGHT);
    ragged(t, -p, q - 1, -p * 0.2, q, h - 0.1, 1.9, 3, seed + 2, LIGHT);
    ragged(t, p * 0.2, q - 1, p, q, h - 0.1, 2.2, 3, seed + 4, LIGHT);
  }
}

function neighbours(out, detail) {
  // B group: the pyramid range opposite Caana and the one on the eastern side of the plaza.
  ruin(out, detail, { x: -1.4, z: 122, y: -0.2, w: 59, d: 29, h: 4, turn: 184.5, stair: 14, n: 3, walls: false, seed: 2 });
  ruin(out, detail, { x: -2, z: 124, y: 3.6, w: 28, d: 21, h: 6.4, turn: 184.5, stair: 9, n: 4, seed: 3 });
  ruin(out, detail, { x: 128, z: 20, y: 1.2, w: 14, d: 29, h: 7, turn: 11, n: 4, seed: 4 });
  ruin(out, detail, { x: 144, z: 36, y: 0.8, w: 20, d: 11, h: 4, turn: 11, n: 3, seed: 5 });
  // Central acropolis: a broad platform with buildings round its court.
  ruin(out, detail, { x: -136.8, z: 246.6, y: 8, w: 46.5, d: 69, h: 3.4, turn: 6.5, n: 2, spread: 0.3, walls: false, seed: 6 });
  for (const [x, z, w, d, h, turn, seed] of [[-122, 246, 26, 13, 5.4, -83.5, 7], [-139, 222, 26, 11, 3.6, 6.5, 8], [-135, 271, 24, 11, 3.4, 186.5, 9], [-154, 250, 22, 9, 2.8, 96.5, 10]]) ruin(out, detail, { x, z, y: 11.2, w, d, h, turn, stair: 5, n: 3, seed });
  // A group: the long eastern platform with the temple of the wooden lintel, and the pyramids west, north and south of the plaza.
  ruin(out, detail, { x: -269, z: 235, y: 3, w: 37, d: 93, h: 3.6, turn: 1, n: 2, spread: 0.4, walls: false, seed: 11 });
  ruin(out, detail, { x: -268, z: 236, y: 6.4, w: 32, d: 25, h: 8.4, turn: -89, n: 5, stair: 8, seed: 12 });
  for (const z of [203, 268]) ruin(out, detail, { x: -269, z, y: 6.4, w: 18, d: 12, h: 3.2, turn: -89, n: 3, stair: 5, seed: z });
  ruin(out, detail, { x: -352, z: 231, y: 3, w: 46, d: 38, h: 18, turn: 95, n: 4, stair: 9, turf: true, seed: 14 });
  ruin(out, detail, { x: -316.3, z: 196.6, y: 3, w: 29, d: 13.5, h: 8, turn: -2, n: 5, spread: 0.4, stair: 8, seed: 15 });
  ruin(out, detail, { x: -318, z: 267.4, y: 3.6, w: 33.5, d: 10.4, h: 4.4, turn: 174, n: 3, stair: 7, seed: 16 });
  ruin(out, detail, { x: -243.6, z: 192.4, y: 3, w: 21, d: 8.2, h: 3, turn: 0, n: 2, seed: 17 });
}

function build(out, detail) {
  caana(out, detail);
  neighbours(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['stone', 'pale', 'grass', 'dark'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

