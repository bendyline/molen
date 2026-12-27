/**
 * Bonampak, Chiapas, Mexico: the Acropolis of the Classic Maya town, built against a forested hill, over its plaza. Broad flights of
 * steps climb from the lawn past two sheltered steles to the first terrace, with the white Structure 3 on the left and the building of
 * the murals (Structure 1, three doors under a modern flat shelter) on the right above seven high grass-grown tiers; behind them the
 * worn upper stair leads to a row of small temples. In the plaza stands the great Stele 1 under its roof, at the far end two low ruins.
 *
 * Frame (footprint.json, heading 140.7 degrees): +Z is the front, to the north-east, +X the viewer's right; Y = 0 is the plaza.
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
function courses(out, a, b, y, Y, n, { tones, treads, slot = 'stone', treadSlot = slot, topSlot = treadSlot, rough = 0, seg = 0, seed = 0, top = true, topColor = treads[0], foot = 0 }) {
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
  if (top) cap(out, topSlot, rough ? low : n > 1 ? b : a, Y, topColor);
}

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  pale: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  sheet: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.7 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const STONE = rgb('a39c8d'),
  LIGHT = rgb('b5ae9f'),
  DARK = rgb('8c8678'),
  STEP = rgb('aaa394'),
  TREAD = rgb('979180'),
  RUBBLE = rgb('948d7e'),
  WHITE = rgb('dcd5c4'),
  STAIN = rgb('bfb6a2'),
  WARM = rgb('cdbfa4'),
  GRASS = rgb('56663f'),
  MOSS = rgb('74775a'),
  ROOF = rgb('a9a99f'),
  POLE = rgb('8d8b84'),
  SHADE = rgb('332e27');
const TONES = [STONE, LIGHT, DARK, STONE, RUBBLE],
  TREADS = [TREAD, MOSS, STEP, MOSS];

// ------------------------------------------------------------------------------------ parts

/** A flight between two heights: fine steps up close, a plain ramp of a few steps farther off. */
function climb(out, F, a, b, y, Y, d0, d1, detail, color = STEP) {
  stairs(out, 'pale', F, a, b, y, Y, d0, d1, detail > 2 ? Math.round((Y - y) / 0.38) : pick(detail, 1, 4, Math.round((Y - y) / 0.95)), color);
}

/** A flat roof on thin poles, as put up over the steles and the murals. */
function shelter(out, detail, [x0, z0, x1, z1], foot, y, { tilt = 0.5, nx = 2 } = {}) {
  const t = 0.16;
  const p = (x, z, d = 0) => [x, y + (z === z1 ? tilt : 0) + d, z];
  const q = [p(x0, z0), p(x0, z1), p(x1, z1), p(x1, z0)];
  face(out, 'sheet', q.map((v) => [v[0], v[1] + t, v[2]]), [0, 1, 0], ROOF);
  face(out, 'sheet', q, [0, -1, 0], POLE);
  q.forEach((a, i) => {
    const b = q[(i + 1) % 4];
    face(out, 'sheet', [a, b, [b[0], b[1] + t, b[2]], [a[0], a[1] + t, a[2]]], [a[0] + b[0] - x0 - x1, 0, a[2] + b[2] - z0 - z1], ROOF);
  });
  if (detail < 2) return;
  for (const i of range(nx)) for (const z of [z0 + 0.4, z1 - 0.4]) {
    const x = x0 + 0.4 + ((x1 - x0 - 0.8) * i) / (nx - 1);
    block(out, 'sheet', x - 0.07, z - 0.07, x + 0.07, z + 0.07, foot, y + (z > (z0 + z1) / 2 ? tilt : 0) * 0.9 + 0.05, POLE, { top: false });
  }
}

/** A small vaulted temple: plastered wall with doorways to the front, a heavy moulding, a sloping upper zone, a broken roof. */
function shrine(out, detail, { x, z, y, w, d, low = 2.4, high = 1.5, doors = [0], comb = 0, tone = WHITE, dw = 0.9, turn = 0, seed = 1, slope = 0.5 }) {
  const t = placed(out, { x, y, z, turn });
  const [a, b] = [w / 2, d / 2];
  if (detail < 1) return block(t, 'pale', -a, -b, a, b, -1.5, low + high, tone, { topColor: TREAD, topSlot: 'stone' });
  courses(t, rect(-a, -b, a, b), rect(-a + 0.02, -b + 0.02, a - 0.02, b - 0.02), 0, low, pick(detail, 1, 1, 1, 2), { slot: 'pale', tones: [tone, tone, STAIN], treads: TREADS, seg: pick(detail, 0, 0, 0, 2), seed, foot: 1.2, top: false });
  sweep(t, 'stone', rect(-a, -b, a, b), [[0, low], [0.28, low + 0.05, LIGHT], [0.28, low + 0.35, LIGHT], [-0.1, low + 0.4, DARK]], LIGHT);
  courses(t, rect(-a + 0.08, -b + 0.08, a - 0.08, b - 0.08), rect(-a + slope, -b + slope, a - slope, b - slope), low + 0.38, low + high, pick(detail, 1, 1, 1, 2), { slot: 'pale', tones: [STAIN, tone, LIGHT], treads: TREADS, seg: pick(detail, 0, 0, 0, 1.8), seed: seed + 3, topSlot: 'stone', topColor: DARK });
  const F = facade([0, b], [1, 0]);
  for (const u of doors) flat(t, 'dark', F, u - dw / 2, u + dw / 2, 0.1, Math.min(low - 0.3, 2), 0.06, SHADE);
  if (detail < 2) return;
  ragged(t, -a + slope + 0.1, -b + slope + 0.1, a - slope - 0.1, -b + slope + 0.8, low + high - 0.05, 0.6, 4, seed, DARK);
  if (comb) for (const i of range(5)) block(t, 'stone', -a + 0.7 + (i * (w - 1.9)) / 4, -0.35, -a + 1.2 + (i * (w - 1.9)) / 4, 0.35, low + high - 0.05, low + high + comb, i % 2 ? STONE : LIGHT);
  if (comb) block(t, 'stone', -a + 0.6, -0.35, a - 0.6, 0.35, low + high + comb - 0.6, low + high + comb - 0.1, LIGHT, { bottom: true });
}

/** A stele: a tall slab with a rounded top on a small base. */
function stele(out, x, z, y, w, h, color = WARM) {
  block(out, 'stone', x - w * 0.8, z - 0.7, x + w * 0.8, z + 0.7, y - 0.4, y + 0.35, STONE);
  const pts = [[-w / 2, 0.3], [w / 2, 0.3], [w / 2, h * 0.93], [w * 0.28, h], [-w * 0.28, h], [-w / 2, h * 0.93]];
  for (const d of [0.16, -0.16]) face(out, 'pale', pts.map(([u, v]) => [x + u, y + v, z + d]), [0, 0, d], color);
  pts.forEach(([u, v], i) => {
    const [p, q] = pts[(i + 1) % pts.length];
    if (i) face(out, 'pale', [[x + u, y + v, z + 0.16], [x + u, y + v, z - 0.16], [x + p, y + q, z - 0.16], [x + p, y + q, z + 0.16]], [u + p, i > 1 && i < 5 ? 1 : 0, 0], color);
  });
}

function acropolis(out, detail) {
  const far = detail < 1;
  const S = facade([0, 0], [1, 0]);
  const o = { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 11, 4), rough: pick(detail, 0, 0, 0.12, 0.2) };
  // The right-hand side: seven high tiers grown with grass, up to the terrace of the murals.
  courses(out, rect(-11, -46, 31, -12.8), rect(-9.4, -46, 28.4, -25), 0, 10, pick(detail, 1, 7, 7, 7), { ...o, treads: [GRASS, MOSS, GRASS], treadSlot: 'grass', seed: 11, foot: 4, topColor: GRASS });
  // The left-hand side under Structure 3, with its own steep stair, and the lower tiers that run out into the forest.
  courses(out, rect(-51.4, -46, -36.6, -13.6), rect(-50, -46, -38, -17), 0, 8.6, pick(detail, 1, 1, 3, 6), { ...o, seed: 21, foot: 4, topColor: MOSS });
  courses(out, rect(-57.6, -50, -50, -15), rect(-52.6, -50, -50, -24), 0, 7.4, pick(detail, 1, 1, 4, 6), { ...o, seed: 25, foot: 4, topSlot: 'grass', topColor: GRASS });
  // The middle: the broad lower flight between low walls, a landing, and the second flight to the terrace.
  block(out, 'stone', -37, -46, -10.4, -13.4, -3, 3.4, STONE, { topColor: MOSS });
  block(out, 'stone', -16.4, -13.6, -10.2, -9.6, -2, 3.3, LIGHT, { topColor: MOSS });
  if (far) {
    face(out, 'stone', [[-36, -0.5, -7.4], [-16.4, -0.5, -7.4], [-16.4, 3.5, -13.6], [-36, 3.5, -13.6]], [0, 1, 1], STEP);
    face(out, 'stone', [[-37, 3.3, -17.6], [-10.4, 3.3, -17.6], [-10.4, 10, -28], [-37, 10, -28]], [0, 1, 1], STEP);
  } else {
    stairs(out, 'stone', S, -36, -16.4, 0, 3.42, -13.6, -7.6, pick(detail, 1, 3, 6, 8), STEP);
    climb(out, S, -37, -10.4, 3.4, 10, -28.4, -17.8, detail);
    climb(out, facade([-45.4, 0], [1, 0]), -4.6, 4.6, 0, 8.65, -17.4, -9.8, detail);
    for (const s of [-1, 1]) for (const i of range(pick(detail, 0, 1, 2, 3))) stud(out, 'stone', facade([-45.4, 0], [1, 0]), s < 0 ? -5.8 : 4.6, s < 0 ? -4.6 : 5.8, -1, (8.6 * (i + 1)) / pick(detail, 1, 1, 2, 3) + 0.2, -17, -11 - (6 * i) / pick(detail, 1, 1, 2, 3), LIGHT);
  }
  block(out, 'stone', -51, -47, -9, -28.2, 2, 10, STONE, { topSlot: 'grass', topColor: GRASS });
  // The upper slope in low broken walls, its worn stair, and the ground of the little temples.
  courses(out, rect(-51, -56, -6, -32.6), rect(-43, -56, -10, -48.4), 10, 21, pick(detail, 1, 3, 7, 13), { ...o, tones: [STONE, RUBBLE, DARK, STONE, LIGHT], treads: [MOSS, TREAD, MOSS, GRASS], seed: 41, foot: 1, topColor: MOSS });
  if (!far) climb(out, S, -33, -23, 10, 21.1, -48.8, -30.8, detail, LIGHT);
  courses(out, rect(-6.6, -58, 29, -40.6), rect(-6, -58, 24, -50), 9.8, 17, pick(detail, 1, 1, 3, 5), { ...o, tones: [GRASS, RUBBLE, MOSS, GRASS], treads: [GRASS, MOSS], treadSlot: 'grass', seed: 47, foot: 1, topColor: GRASS });
  // Foundations on the first terrace.
  if (detail > 1) {
    ragged(out, -40, -31.4, -34, -30.6, 9.95, 1, 4, 3, STONE);
    ragged(out, -22, -32, -13, -31.2, 9.95, 0.9, 5, 5, LIGHT);
    ragged(out, -22, -31.2, -21.2, -28.8, 9.95, 0.8, 2, 7, STONE);
    ragged(out, -13.8, -31.2, -13, -28.8, 9.95, 0.8, 2, 8, STONE);
  }
  // The row of small temples on top.
  shrine(out, detail, { x: -39.6, z: -52, y: 21, w: 4.4, d: 3.6, low: 2.2, high: 1, seed: 51, tone: STAIN });
  shrine(out, detail, { x: -33.4, z: -51.6, y: 21, w: 4.6, d: 4, low: 2.4, high: 2, seed: 53, slope: 0.8 });
  shrine(out, detail, { x: -25, z: -51.6, y: 21, w: 5.4, d: 4.4, low: 2.5, high: 1.9, seed: 57 });
  shrine(out, detail, { x: -17, z: -51.8, y: 21, w: 4.8, d: 3.8, low: 2.5, high: 1.6, seed: 61, doors: [-0.8, 1], comb: 2, dw: 0.8 });
  shrine(out, detail, { x: -11.9, z: -52.6, y: 21, w: 3.4, d: 3.4, low: 2.3, high: 1.6, seed: 63, tone: STAIN });
  if (detail > 0) block(out, 'stone', -41.6, -54.6, -10, -49.4, 20, 21.05, LIGHT, { topColor: MOSS });
  // Structure 3: white, with three doors between piers, a thick moulding and an upright upper wall.
  shrine(out, detail, { x: -44.4, z: -20.2, y: 8.6, w: 9.4, d: 4.4, low: 2.8, high: 2.1, doors: [-2.6, 0, 2.6], dw: 1.2, slope: 0.25, seed: 71 });
  // The building of the murals on its plinth, three doors, niches in the upper zone, and the shelter over all of it.
  const [mx, mz] = [3.4, -32];
  block(out, 'stone', mx - 9.4, mz - 4, mx + 9.4, mz + 4.2, 9.9, 10.9, LIGHT, { topColor: STEP });
  shrine(out, detail, { x: mx, z: mz, y: 10.8, w: 16.6, d: 4.6, low: 3.1, high: 3.1, doors: [-5.4, 0, 5.4], dw: 1.2, tone: WARM, slope: 0.6, seed: 81 });
  if (detail > 1) {
    const M = facade([mx, mz + 2], [1, 0]);
    for (const u of [-5.4, 0, 5.4]) flat(out, 'dark', M, u - 0.5, u + 0.5, 14.7, 15.9, 0.16, DARK);
    climb(out, facade([mx, mz + 4.2], [1, 0]), -3.4, 3.4, 10, 10.9, 0, 1.4, 2);
  }
  shelter(out, detail, [mx - 11.4, mz - 5.4, mx + 11.4, mz + 6.2], 9.9, 18.6, { tilt: 0.9, nx: 5 });
}

function plaza(out, detail) {
  // Steles 2 and 3 on the landing of the great stair, each under a small roof.
  if (detail > 0) for (const [x, z] of [[-30.6, -15.6], [-15.4, -15.8]]) {
    stele(out, x, z, 3.4, 1.2, 2.8);
    shelter(out, detail, [x - 2, z - 1.5, x + 2, z + 1.5], 3.4, 7, { tilt: 0.4 });
  }
  // Stele 1, nearly six metres high, on its platform in the middle of the lawn.
  courses(out, rect(-3.4, 42.4, 4.6, 47.7), rect(-3.2, 42.6, 4.4, 47.5), 0, 0.6, 1, { tones: [STONE, LIGHT], treads: TREADS, seg: detail > 2 ? 2 : 0, seed: 91, foot: 2, topColor: MOSS });
  if (detail > 0) {
    stele(out, 0.6, 45, 0.6, 2.6, 5.4);
    shelter(out, detail, [-3.2, 42.2, 4.4, 47.9], 0.5, 7, { tilt: 0.7 });
    block(out, 'stone', -13.5, 43.2, -10.7, 46.6, -1, 0.5, STONE, { topSlot: 'grass', topColor: MOSS });
  }
  // The two ruins at the far end of the plaza.
  const o = { tones: TONES, treads: [MOSS, TREAD], seg: pick(detail, 0, 0, 7, 3.4), rough: pick(detail, 0, 0, 0.1, 0.16), foot: 3, topSlot: 'grass', topColor: GRASS };
  const a = placed(out, { x: 7.2, z: 99, turn: 183.6 });
  courses(a, rect(-9.2, -12.6, 9.2, 12.6), rect(-7.8, -11, 7.8, 10), 0, 2.6, pick(detail, 1, 1, 2, 3), { ...o, seed: 101 });
  const b = placed(out, { x: -18.4, z: 109.6, turn: 183.6 });
  courses(b, rect(-9.2, -4.6, 9.2, 4.6), rect(-8, -3.8, 8, 3), 0, 1.9, pick(detail, 1, 1, 2, 3), { ...o, seed: 107 });
  if (detail < 1) return;
  climb(a, facade([0, 12.6], [1, 0]), -5.4, 5.4, 0, 2.6, -2.2, 1.6, Math.min(detail, 2));
  climb(b, facade([0, 4.6], [1, 0]), -4.4, 4.4, 0, 1.9, -1.4, 1.2, Math.min(detail, 2));
  for (const [t, w, d, y] of [[a, 6.4, 8, 2.5], [b, 6.6, 2.2, 1.8]]) {
    ragged(t, -w, -d, w, -d + 0.9, y, 1.9, detail > 1 ? 6 : 2, 3, STONE);
    if (detail > 1) for (const s of [-1, 1]) ragged(t, s < 0 ? -w : w - 0.9, -d + 0.9, s < 0 ? -w + 0.9 : w, d * 0.5, y, 1.5, 4, 5 + s, LIGHT);
  }
}

function build(out, detail) {
  acropolis(out, detail);
  plaza(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['stone', 'pale', 'grass', 'dark', 'sheet'];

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

