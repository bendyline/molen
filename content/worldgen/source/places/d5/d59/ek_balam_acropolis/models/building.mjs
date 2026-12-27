/**
 * Ek' Balam, Yucatan, Mexico (8th-10th century): the Acropolis, about 150 m long and 31 m high, with its long front ranges of rooms, the
 * broad lower flights and the narrow stair to the summit, the stepped levels of rooms on both sides and the palm-thatch roofs that shelter
 * the painted stucco facade of the tomb of Ukit Kan Lek Tok' and the carved serpents beside the stair. To the south the Oval Palace, the
 * Twins, the entrance arch, the ball court and Structure 10 on their mapped plans.
 *
 * Frame (footprint.json, heading 0): +Z south, the front of the Acropolis, +X east; x = 0 is the axis of the stair; Y = 0 is the plaza.
 * Levels: 0 skyline … 3 closeup.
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
  thatch: { slot: 'roof', graph: 'thatch', roughness: 0.96 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const STONE = rgb('b0a896'),
  LIGHT = rgb('bfb7a5'),
  DARK = rgb('989080'),
  BUFF = rgb('c6b99f'),
  STEP = rgb('b9b19f'),
  TREAD = rgb('a19a86'),
  RUBBLE = rgb('8f8879'),
  STUCCO = rgb('dcc79c'),
  THATCH = rgb('8d8272'),
  STRAW = rgb('9b8b70'),
  POLE = rgb('75644e'),
  GRASS = rgb('56663f'),
  SHADE = rgb('38342c');
const TONES = [STONE, LIGHT, DARK, STONE, LIGHT],
  TREADS = [TREAD, STEP, TREAD, STONE];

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

/** A flight between two heights: fine steps up close, a plain ramp of a few steps farther off. */
function climb(out, F, a, b, y, Y, d0, d1, detail, color = STEP) {
  stairs(out, 'pale', F, a, b, y, Y, d0, d1, detail > 2 ? Math.round((Y - y) / 0.38) : pick(detail, 1, 4, Math.round((Y - y) / 0.95)), color);
}

/** A range of rooms: a wall with doorways and a sloping rubble upper zone under a flat roof. */
function range2(out, detail, [x0, z0, x1, z1], y, mid, Y, { seed = 1, foot = 0, topColor = TREAD, topSlot = 'stone', back = 0.7, rubble = [RUBBLE, DARK, RUBBLE, STONE] } = {}) {
  const o = { treads: TREADS, seg: pick(detail, 0, 0, 14, 5), rough: 0, topColor };
  if (detail < 1) return hull(out, [x0, z0, x1, z1], y - foot, [x0 + back, z0 + back, x1 - back, z1 - back], Y, STONE, topColor, 'stone', topSlot);
  courses(out, rect(x0, z0, x1, z1), rect(x0 + 0.02, z0 + 0.02, x1 - 0.02, z1 - 0.02), y, mid, pick(detail, 1, 1, 1, 2), { ...o, tones: [LIGHT, STONE, BUFF, LIGHT], seed, foot, top: false });
  const a = rect(x0 - 0.18, z0 - 0.18, x1 + 0.18, z1 + 0.18);
  courses(out, a, rect(x0 + back, z0 + back, x1 - back, z1 - back), mid, Y, pick(detail, 1, 1, 2, 3), { ...o, tones: rubble, seed: seed + 5, topSlot });
}
/** Doorways along a facade, each a dark opening with a pale lintel. */
function doors(out, detail, F, us, y, w, h, d = 0.06) {
  if (detail < 2) return;
  for (const u of us) {
    flat(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, d, SHADE);
    if (detail > 2) stud(out, 'pale', F, u - w / 2 - 0.25, u + w / 2 + 0.25, y + h, y + h + 0.28, 0, d + 0.12, LIGHT, { bottom: true });
  }
}
/** A palm-thatch roof: eaves in front, a ridge behind, hipped ends and a back slope, on thin poles. */
function palapa(out, detail, { x0, x1, eave, ye, ridge, yr, back, yb, hipL = 2, hipR = 2, color = THATCH, poles = 0, foot = 0, zp = eave - 0.9 }) {
  const t = 0.42;
  const E = [[x0, ye, eave], [x1, ye, eave]],
    R = [[x0 + hipL, yr, ridge], [x1 - hipR, yr, ridge]],
    B = [[x0, yb, back], [x1, yb, back]];
  const down = (p) => [p[0], p[1] - t, p[2]];
  face(out, 'thatch', [E[0], E[1], R[1], R[0]], [0, 1, 1], color);
  face(out, 'thatch', [B[0], B[1], R[1], R[0]], [0, 1, -1], color);
  face(out, 'thatch', [E[0], R[0], B[0]], [-1, 0.5, 0], color);
  face(out, 'thatch', [E[1], R[1], B[1]], [1, 0.5, 0], color);
  if (detail < 1) return;
  // The underside, dark with smoke-brown palm, and the thick edge of the eaves.
  const u = [...E, ...R, ...B].map(down);
  face(out, 'thatch', [u[0], u[1], u[3], u[2]], [0, -1, -1], POLE);
  face(out, 'thatch', [u[4], u[5], u[3], u[2]], [0, -1, 1], POLE);
  face(out, 'thatch', [u[0], u[2], u[4]], [1, -0.5, 0], POLE);
  face(out, 'thatch', [u[1], u[3], u[5]], [-1, -0.5, 0], POLE);
  for (const [a, b, n] of [[E[0], E[1], [0, 0, 1]], [B[0], B[1], [0, 0, -1]], [E[0], B[0], [-1, 0, 0]], [E[1], B[1], [1, 0, 0]]]) face(out, 'thatch', [down(a), down(b), b, a], n, color);
  if (detail > 1)
    for (const i of range(poles)) {
      const x = x0 + 0.9 + ((x1 - x0 - 1.8) * i) / (poles - 1);
      block(out, 'pale', x - 0.1, zp - 0.1, x + 0.1, zp + 0.1, foot, ye + 0.25, POLE, { top: false });
    }
}
/** An oval plan. */
const oval = (x, z, a, b, n) => range(n).map((i) => [x - a * Math.sin((2 * Math.PI * i) / n), z - b * Math.cos((2 * Math.PI * i) / n)]);

function acropolis(out, detail) {
  const far = detail < 1;
  const o = { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 14, 5), rough: pick(detail, 0, 0, 0.08, 0.14) };
  const S = facade([0, 0], [1, 0]);
  // The platform, its northern court walls and the wings at both ends.
  block(out, 'stone', -80.5, -73, 77, -4.6, -3, 1.3, STONE, { topSlot: 'grass', topColor: GRASS });
  range2(out, detail, [-80, -70, -71, -26], 1.2, 3.6, 4.7, { seed: 201 });
  range2(out, detail, [67, -70, 76.4, -26], 1.2, 3.6, 4.7, { seed: 203 });
  doors(out, detail, facade([-71, 0], [0, -1]), [32, 40, 48, 56, 64], 1.3, 1.6, 2.1);
  doors(out, detail, facade([67, 0], [0, 1]), [-64, -56, -48, -40, -32], 1.3, 1.6, 2.1);
  // The long front ranges either side of the stair.
  for (const s of [-1, 1]) {
    const end = s < 0 ? 80 : 76.4;
    const box = s < 0 ? [-end, -25, -12, -6] : [12, -25, end, -6];
    range2(out, detail, box, 1.2, 4, 5.6, { seed: 211 + s, topSlot: far ? 'stone' : 'grass', topColor: far ? TREAD : GRASS });
    doors(out, detail, facade([0, -6], [1, 0]), range(8).map((i) => s * (17 + i * 7.4)).filter((u) => Math.abs(u) < end - 3), 1.3, 1.9, 2.5);
  }
  // The broad lower flights and the terrace behind them.
  if (far) face(out, 'pale', [S.P(-11.8, -0.5, 3), S.P(11.8, -0.5, 3), S.P(11.8, 4.8, -8), S.P(-11.8, 4.8, -8)], [0, 1, 1], STEP);
  else {
    climb(out, S, -11.8, 11.8, 0, 1.6, -0.8, 3, detail);
    climb(out, S, -11.4, 11.4, 1.6, 4.8, -8, -1.8, detail);
    block(out, 'pale', -11.8, -5, 11.8, -0.8, -1, 1.6, STEP);
  }
  block(out, 'stone', -12, -17, 12, -7.9, 0, 4.8, STONE, { topColor: TREAD });
  // The second and third levels of rooms, with small windows on the left.
  range2(out, detail, [-44, -64, 44, -16], 1.2, 8.5, 10, { seed: 221 });
  range2(out, detail, [-38, -62, 38, -25], 9.9, 13.2, 14.7, { seed: 223 });
  if (detail > 1) {
    const A = facade([0, -16], [1, 0]),
      B = facade([0, -25], [1, 0]);
    doors(out, detail, A, [-9.5, -6.6, 6.6, 9.5], 4.9, 1.7, 2.3);
    for (const u of [-40, -36, -31, -27, -22, -17, 17, 22, 27, 33, 39]) flat(out, 'dark', A, u - 0.6, u + 0.6, 6.9, 7.7, 0.06, SHADE);
    for (const u of [-33, -26, -12, -8, 9, 15, 24, 32]) flat(out, 'dark', B, u - 0.8, u + 0.8, 10.9, 12.5, 0.06, SHADE);
  }
  // The western side stair up to the second level and its fellow in the east.
  if (!far) for (const s of [-1, 1]) climb(out, facade([s * 44, -42], [0, -s]), -5, 5, 1.3, 9.9, -0.6, 11, Math.min(detail, 2));
  // Fourth level: the tomb called Sak Xok Naah on the left with its stucco front, rooms on the right.
  range2(out, detail, [-26.4, -56, -3.6, -36], 14.6, 19.4, 20.4, { seed: 231 });
  range2(out, detail, [3.6, -56, 25, -37], 14.6, 18.6, 20, { seed: 233 });
  if (detail > 0) {
    const N = facade([0, -36], [1, 0]);
    stud(out, 'pale', N, -26, -4.2, 14.7, 20.2, -0.2, 0.24, STUCCO);
    if (detail > 1) {
      // The great mouth: door, fangs along the ledge, brow and relief panels.
      const M = facade([0, -35.76], [1, 0]);
      flat(out, 'dark', M, -13.1, -10.9, 15.6, 18.2, 0.03, SHADE);
      for (const u of [-24.5, -19.4, -6.4]) flat(out, 'dark', M, u - 0.8, u + 0.8, 15.2, 17.4, 0.03, SHADE);
      stud(out, 'pale', M, -17, -7.6, 14.7, 15.5, 0, 2, STUCCO);
      for (const i of range(9)) if (detail > 2) stud(out, 'pale', M, -16.8 + i * 1.08, -16.3 + i * 1.08, 15.5, 16.1, 1.5, 1.9, LIGHT);
      for (const [a, b, y, Y, d] of [[-14.8, -9.2, 18.6, 19.3, 0.5], [-16.6, -13.7, 15.7, 18.4, 0.28], [-10.3, -7.6, 15.7, 18.4, 0.28], [-13, -11, 19.3, 20.2, 0.6], [-17.8, -15.6, 18.7, 20, 0.4], [-8.4, -6.2, 18.7, 20, 0.4]]) stud(out, 'pale', M, a, b, y, Y, 0, d, STUCCO);
    }
    doors(out, detail, facade([0, -37], [1, 0]), [8, 13.5, 20], 14.8, 1.8, 2.4);
    // The rubble parapet along the edge of the terrace.
    if (detail > 1) for (const [a, b] of [[-36, -4.4], [4.4, 35]]) ragged(out, a, -27.4, b, -26.4, 14.6, 1.1, detail > 2 ? 9 : 5, 3, RUBBLE);
  }
  // The core behind, rising to the summit with the low walls of the last temple.
  terraces(out, [-31, -70, 31, -44], [-15, -62, 15, -46.5], 9.9, 26.4, pick(detail, 1, 3, 5, 9), { ...o, tones: [STONE, DARK, RUBBLE, LIGHT], seed: 241 }, far);
  terraces(out, [-12.5, -61, 12.5, -46.4], [-11, -60, 11, -47], 26.3, 29.2, pick(detail, 1, 1, 2, 3), { ...o, seed: 243, topColor: STEP }, far);
  if (detail > 0) {
    ragged(out, -8, -58, 8, -57, 29.1, 2, 6, 4, LIGHT);
    ragged(out, -8, -57, -7, -51, 29.1, 1.6, 3, 1, STONE);
    ragged(out, 7, -57, 8, -51, 29.1, 1.6, 3, 2, STONE);
  }
  // The worn back of the building, never cleared: earth against the masonry.
  hull(out, [-46, -72.4, 46, -50], 1.2, [-27, -66, 27, -50], 17, GRASS, GRASS, 'grass');
  // The stair to the summit: neat steps between cheek walls, then the rough upper flight.
  if (far) face(out, 'pale', [S.P(-4.4, 4.2, -7), S.P(4.4, 4.2, -7), S.P(4, 29.4, -47), S.P(-4, 29.4, -47)], [0, 1, 1], STEP);
  else {
    climb(out, S, -3.8, 3.8, 4.8, 10.8, -17.6, -8, detail);
    climb(out, S, -3.6, 3.6, 10.8, 29.2, -47, -17.6, detail, BUFF);
    for (const s of [-1, 1])
      for (const i of range(pick(detail, 0, 1, 3, 6))) {
        const n = pick(detail, 0, 1, 3, 6),
          a = s < 0 ? -5.1 : 3.8;
        stud(out, 'pale', S, a, a + 1.3, 2, 5.4 + (6 * (i + 1)) / n, -18.4, -8.2 - (9.2 * i) / n, LIGHT);
      }
    if (detail > 1) for (const s of [-1, 1]) for (const i of range(4)) stud(out, 'stone', S, s < 0 ? -4.9 : 3.6, s < 0 ? -3.6 : 4.9, 9, 14.6 + i * 4.6, -48, -22.4 - i * 7.2, [STONE, LIGHT, STONE, DARK][i]);
  }
  // The thatched shelters: over the serpents beside the stair, over the stucco facade, over the rooms on the right and at the sides.
  palapa(out, detail, { x0: -12.6, x1: -4.6, eave: -4.6, ye: 4.5, ridge: -15.6, yr: 11.4, back: -17.4, yb: 9.6, hipL: 1.6, hipR: 0.4, poles: 3, foot: 1.6 });
  palapa(out, detail, { x0: 4.6, x1: 14.6, eave: -4.6, ye: 4.4, ridge: -15.4, yr: 11, back: -17.4, yb: 9.4, hipL: 0.4, hipR: 2.4, poles: 4, foot: 1.6 });
  palapa(out, detail, { x0: -28.6, x1: -13.4, eave: -29, ye: 18.8, ridge: -40.4, yr: 26, back: -50, yb: 21.4, hipL: 7, hipR: 0.1, color: STRAW, poles: 4, foot: 14.6 });
  palapa(out, detail, { x0: -14.4, x1: -3.9, eave: -28.7, ye: 19, ridge: -41, yr: 28.8, back: -50, yb: 22.4, hipL: 1.6, hipR: 0.1, color: STRAW, poles: 3, foot: 14.6 });
  palapa(out, detail, { x0: 5.2, x1: 18, eave: -32, ye: 17.7, ridge: -39.6, yr: 22.9, back: -47, yb: 20.2, hipL: 0.6, hipR: 2.4, color: STRAW, poles: 4, foot: 14.6 });
  palapa(out, detail, { x0: 17.4, x1: 29, eave: -16.8, ye: 10.9, ridge: -21.4, yr: 15, back: -26, yb: 11.4, hipL: 4, hipR: 4, color: STRAW, poles: 4, foot: 9.8, zp: -18 });
  palapa(out, detail, { x0: -37, x1: -29, eave: -14.6, ye: 7.9, ridge: -16.4, yr: 9.3, back: -17, yb: 8.7, hipL: 0.6, hipR: 0.6 });
}

function ovalPalace(out, detail) {
  const [x, z] = [-18.4, 165.2],
    n = pick(detail, 8, 12, 20, 32);
  const far = detail < 1;
  const o = { tones: TONES, treads: TREADS, rough: detail > 2 ? 0.08 : 0 };
  range2(out, detail, [-33.6, 150.6, -4, 163], 0, 2.7, 3.7, { seed: 301, foot: 3 });
  const tiers = [[14.9, 14.4, 0, 3.6], [13.2, 12.7, 3.6, 5.6], [11.4, 10.8, 5.6, 7.5], [9.4, 8.8, 7.5, 9.3], [7.4, 6.8, 9.3, 10.8]];
  if (far) prism(out, oval(x, z, 14.9, 14.4, n), oval(x, z, 7.4, 6.8, n), -3, 10.8);
  else for (const [i, [a, b, y, Y]] of tiers.entries()) courses(out, oval(x, z, a, b, n), oval(x, z, a - 0.3, b - 0.3, n), y, Y, detail > 2 ? 2 : 1, { ...o, seed: 310 + i * 7, foot: i ? 0 : 3 });
  // The stair on the northern side, the corner rooms with their vaults cut open, and the shrine on top.
  const N = facade([x, z], [-1, 0]);
  if (far) face(out, 'pale', [N.P(-3.2, -0.5, 20.8), N.P(3.2, -0.5, 20.8), N.P(3.2, 10.8, 5.6), N.P(-3.2, 10.8, 5.6)], [0, 1, -1], STEP);
  else climb(out, N, -3.2, 3.2, 0, 10.8, 5.6, 20.8, detail);
  for (const s of [-1, 1]) {
    const c = x + s * 8.6;
    block(out, 'pale', c - 4, 151.6, c + 4, 160, 3.6, 7.3, s < 0 ? LIGHT : STONE, { topColor: TREAD });
    if (detail > 1) {
      const F = facade([c, 151.6], [-1, 0]);
      fan(out, 'dark', [[-1.6, 4.4], [1.6, 4.4], [1.1, 7.1], [-1.1, 7.1]].map(([a, b]) => F.P(a, b, 0.05)), RUBBLE);
      if (detail > 2) stud(out, 'pale', F, -4.1, 4.1, 5.9, 6.1, 0, 0.14, LIGHT, { bottom: true });
    }
  }
  block(out, 'stone', x - 3.4, z - 3, x + 3.4, z + 3, 10.7, 11.3, STONE, { topColor: TREAD });
  block(out, 'pale', x - 2.4, z - 2, x + 2.4, z + 2, 11.2, 13.6, LIGHT, { topColor: DARK });
  doors(out, detail, facade([0, 150.6], [-1, 0]), [28.5, 24.2, 12.6, 8.4], 0.2, 1.5, 2);
  doors(out, detail, facade([-33.6, 0], [0, 1]), [152.6, 156.2, 160.2], 0.2, 1.4, 2);
  doors(out, detail, facade([0, z - 2], [-1, 0]), [-x], 11.35, 0.9, 1.8);
}

/** One of the Twins: a temple with three doors on a stepped base, a broad stair in front of it. */
function twin(out, detail, seed) {
  const far = detail < 1;
  const o = { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 10, 4), rough: pick(detail, 0, 0, 0.08, 0.14) };
  terraces(out, [-9.6, -8.6, 9.6, 9], [-8.6, -7.8, 8.6, 6], 0, 4.6, pick(detail, 1, 2, 2, 5), { ...o, seed, foot: 3 }, far);
  if (far) face(out, 'pale', [[-6, -0.5, 16.6], [6, -0.5, 16.6], [6, 4.8, 7], [-6, 4.8, 7]], [0, 1, 1], STEP);
  else {
    const F = facade([0, 9], [1, 0]);
    climb(out, F, -5.6, 5.6, 0, 4.7, -2.4, 7, detail);
    for (const s of [-1, 1]) for (const i of range(2)) stud(out, 'stone', F, s < 0 ? -6.9 : 5.6, s < 0 ? -5.6 : 6.9, -1, 2.6 + i * 2.3, -2.4, 6 - i * 4.4, LIGHT);
  }
  range2(out, detail, [-7.8, -7, 7.8, 1.4], 4.5, 7.4, 9.2, { seed: seed + 3, rubble: [LIGHT, STONE, LIGHT, DARK] });
  doors(out, detail, facade([0, 1.4], [1, 0]), [-4.6, 0, 4.6], 4.7, 1.4, 2);
  if (detail > 0) for (const u of [-6.4, 0.6, 6.2]) block(out, 'stone', u - 0.8, -3.6, u + 0.8, -2.4, 9.1, 10.6 + (u > 6 ? -0.5 : 0.2), STONE);
}

function southGroup(out, detail) {
  const far = detail < 1;
  const o = { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 12, 4.5), rough: pick(detail, 0, 0, 0.08, 0.14) };
  ovalPalace(out, detail);
  twin(placed(out, { x: -41.6, y: 0, z: 121.6, turn: 81 }), detail, 401);
  twin(placed(out, { x: -44.4, y: 0, z: 141.6, turn: 81 }), detail, 431);
  // The entrance arch on its low platform with ramps, open on all four sides under one vault.
  const a = placed(out, { x: -57.5, y: 0, z: 160.2, turn: -4 });
  hull(a, [-6.2, -7.4, 6.2, 7.4], -1, [-4.9, -3.4, 4.9, 3.4], 1.3, STONE, STEP);
  if (far) block(a, 'stone', -4.6, -3, 4.6, 3, 1.2, 6.8, LIGHT);
  else {
    for (const s of [-1, 1]) block(a, 'pale', s < 0 ? -4.6 : 1.3, -3, s < 0 ? -1.3 : 4.6, 3, 1.2, 4.2, LIGHT, { top: false });
    for (const [F, k] of [[facade([0, 3], [1, 0]), 1], [facade([0, -3], [-1, 0]), 1]]) {
      for (const s of [-1, 1]) face(a, 'stone', [F.P(s * 4.6, 4.2, 0), F.P(s * 1.3, 4.2, 0), F.P(0, 6 * k, 0), F.P(0, 6.9, 0), F.P(s * 4.6, 6.9, 0)], F.P(0, 0, 1).map((v, i) => v - F.P(0, 0, 0)[i]), DARK);
    }
    for (const s of [-1, 1]) {
      face(a, 'stone', [[s * 4.6, 4.2, 3], [s * 4.6, 4.2, -3], [s * 4.6, 6.9, -3], [s * 4.6, 6.9, 3]], [s, 0, 0], RUBBLE);
      face(a, 'stone', [[s * 1.3, 4.2, 3], [s * 1.3, 4.2, -3], [0, 6, -3], [0, 6, 3]], [-s, -0.6, 0], RUBBLE);
    }
    face(a, 'stone', [[-4.6, 6.9, 3], [4.6, 6.9, 3], [4.6, 6.9, -3], [-4.6, 6.9, -3]], [0, 1, 0], TREAD);
  }
  // The ball court: two long buildings with sloping benches along the alley.
  for (const [x, z, s, w, d, h] of [[-52.6, 89.8, 1, 17, 27, 4.4], [-26.6, 93.6, -1, 14, 25.6, 4.6]]) {
    const t = placed(out, { x, y: 0, z, turn: 11 });
    const i = (s * w) / 2;
    terraces(t, s > 0 ? [-w / 2, -d / 2, i - 5, d / 2] : [i + 5, -d / 2, w / 2, d / 2], s > 0 ? [-w / 2 + 2.4, -d / 2 + 1.4, i - 5.4, d / 2 - 1.4] : [i + 5.4, -d / 2 + 1.4, w / 2 - 2.4, d / 2 - 1.4], 0, h, pick(detail, 1, 1, 2, 4), { ...o, seed: 500 + s, foot: 3 }, far);
    face(t, 'stone', [[i, 0.9, -d / 2], [i, 0.9, d / 2], [i - s * 5.1, 2.3, d / 2], [i - s * 5.1, 2.3, -d / 2]], [s * 0.3, 1, 0], STEP);
    face(t, 'stone', [[i, -2, -d / 2], [i, -2, d / 2], [i, 0.9, d / 2], [i, 0.9, -d / 2]], [s, 0, 0], STONE);
    for (const e of [-1, 1]) face(t, 'stone', [[i, -2, (e * d) / 2], [i - s * 5.1, -2, (e * d) / 2], [i - s * 5.1, 2.3, (e * d) / 2], [i, 0.9, (e * d) / 2]], [0, 0, e], STONE);
  }
  // Structure 10: a grass-topped platform with a wide stair towards the plaza and the low walls of its shrines.
  const t = placed(out, { x: 54, y: 0, z: 152.6, turn: -102 });
  terraces(t, [-24.6, -13.4, 24.6, 13], [-23.6, -12.4, 23.6, 11.6], 0, 4.4, pick(detail, 1, 1, 3, 4), { ...o, seed: 521, foot: 3, topColor: GRASS, topSlot: 'grass' }, far);
  if (!far) {
    climb(t, facade([0, 13], [1, 0]), -19, 19, 0, 4.3, -2, 4, Math.min(detail, 2));
    block(t, 'stone', -4, 2, 4, 9, 4.3, 5.3, STONE, { topColor: TREAD });
    ragged(t, -20, -9, -8, -8, 4.3, 1.4, 5, 2, LIGHT);
    ragged(t, 8, -9, 20, -8, 4.3, 1.2, 5, 5, LIGHT);
    ragged(t, -3, -9, 3, -5, 4.3, 2.2, 3, 7, LIGHT);
  }
}

function prism(out, a, b, y, Y) {
  a.forEach((p, i) => {
    const j = (i + 1) % a.length;
    quad4(out, 'stone', [p[0], y, p[1]], [a[j][0], y, a[j][1]], [b[j][0], Y, b[j][1]], [b[i][0], Y, b[i][1]], STONE);
  });
  cap(out, 'stone', b, Y, TREAD);
}

function build(out, detail) {
  acropolis(out, detail);
  southGroup(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['stone', 'pale', 'grass', 'dark', 'thatch'];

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

