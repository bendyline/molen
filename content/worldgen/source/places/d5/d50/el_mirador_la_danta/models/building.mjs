/**
 * El Mirador, Petén, Guatemala: La Danta, the main pyramid of the Preclassic Maya city, as it stands today. The first two platforms are
 * part of the forested ground (terrain/site-grades.json). The model is the third platform, 26 m high with its overgrown steps, the
 * cleared way up its western side and the grassy mounds of the two small temples facing each other, and on it the excavated pyramid of
 * 25 m: a worn mass of rough limestone courses with the remains of the western stair, a ledge, the upper block with its broken walls,
 * the tunnel door at the foot and the wooden stair and rails that lead visitors to the top.
 *
 * Frame (footprint.json, heading -8 degrees): -X is the front, west by a little south; Y = 0 is the second platform, the third platform is at Y = 26.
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
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  pale: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
};

const STONE = rgb('8b887e'),
  LIGHT = rgb('a29e93'),
  DARK = rgb('74726a'),
  STEP = rgb('97938a'),
  MOSS = rgb('6d6b4c'),
  PATH = rgb('a89c84'),
  WOOD = rgb('8d7b63'),
  GRASS = rgb('56663f'),
  LEDGE = rgb('4c5b38'),
  EARTH = rgb('7d7a60'),
  DOOR = rgb('a59a86');
const TONES = [STONE, LIGHT, DARK, STONE],
  TREADS = [STEP, STONE, DARK, STEP, MOSS];

// ------------------------------------------------------------------------------------ parts

/** A railing of posts and one or two bars along a line of [x, y, z] points. */
function rail(out, points, detail, h = 1.05) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const F = facade([a[0], a[2]], [(b[0] - a[0]) / l, (b[2] - a[2]) / l]);
    const Y = (u) => a[1] + ((b[1] - a[1]) * u) / l;
    for (const k of detail > 2 ? [0.55, h] : [h]) {
      const p = (u, d, up) => F.P(u, Y(u) + k + up, d);
      for (const [d, e] of [[0.05, 1], [-0.05, -1]]) face(out, 'wood', [p(0, d, -0.1), p(l, d, -0.1), p(l, d, 0), p(0, d, 0)], [F.normal[0] * e, 0, F.normal[1] * e], WOOD);
      face(out, 'wood', [p(0, 0.05, 0), p(l, 0.05, 0), p(l, -0.05, 0), p(0, -0.05, 0)], [0, 1, 0], WOOD);
      face(out, 'wood', [p(0, 0.05, -0.1), p(l, 0.05, -0.1), p(l, -0.05, -0.1), p(0, -0.05, -0.1)], [0, -1, 0], WOOD);
    }
    const n = Math.max(1, Math.round(l / 2.2));
    for (const k of range(n + 1)) {
      const [x, , z] = F.P((l * k) / n, 0, 0);
      block(out, 'wood', x - 0.07, z - 0.07, x + 0.07, z + 0.07, Y((l * k) / n) - 0.6, Y((l * k) / n) + h + 0.05, WOOD);
    }
  }
}

/** The pyramid: a low foot, the long worn slope, a ledge, and the upper block in two broken stages. */
function pyramid(out, detail) {
  const o = { tones: TONES, treads: TREADS, rough: detail > 1 ? 0.3 : 0, seg: pick(detail, 0, 0, 7, 3) };
  const c = detail ? 2.6 : 0;
  // The foot with its ledge, the path visitors take round the pyramid.
  courses(out, worn(-26, -24.5, 24, 24.5, c), worn(-24.4, -23.4, 23, 23.4, c), 0, 3.6, pick(detail, 1, 2, 4, 6), { ...o, seed: 1, foot: 8, topColor: PATH });
  if (detail < 1) {
    for (const [r, s, y, Y] of [[[-22.6, -21.8, 21.4, 21.8], [-11.4, -11.4, 11, 11.4], 3.5, 16.4], [[-9.4, -9.6, 9.2, 9.6], [-7.4, -7.6, 7.2, 7.6], 16.4, 25]]) hull(out, r, y, s, Y, y < 5 ? STONE : LIGHT, PATH);
    return;
  }
  courses(out, worn(-22.6, -21.8, 21.4, 21.8, c), worn(-11.4, -11.4, 11, 11.4, 1.6), 3.55, 16.4, pick(detail, 1, 5, 12, 27), { ...o, seed: 20, topColor: PATH });
  // The upper block: nearly upright walls, broken back at the top.
  const u = { ...o, tones: [LIGHT, STONE, LIGHT] };
  courses(out, worn(-9.6, -9.8, 9.4, 9.8, 1.2), worn(-8.2, -8.4, 8, 8.4, 1.2), 16.35, 21.6, pick(detail, 1, 1, 4, 9), { ...u, seed: 60 });
  courses(out, worn(-7.4, -7.8, 7.6, 7.8, 1.2), worn(-6.2, -6.7, 6.6, 6.7, 1.2), 21.55, 25, pick(detail, 1, 1, 3, 6), { ...u, seed: 90, topColor: PATH });
}

/** A frustum from one rectangle to a smaller one above it. */
function hull(out, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, topColor, slot = 'stone') {
  const lo = [[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]],
    hi = [[a0, Y, b0], [a0, Y, b1], [a1, Y, b1], [a1, Y, b0]];
  for (const i of range(4)) quad4(out, slot, lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], color);
  quad4(out, slot, hi[0], hi[1], hi[2], hi[3], topColor);
}

/** The western front: the projecting body of the lost stair, the steps cleared at its foot, the masks' stumps and the tunnel door. */
function front(out, detail) {
  const W = facade([-26, 0], [0, 1]);
  // The core of the stair stands out of the slope and climbs to the upper block.
  const o = { tones: TONES, treads: TREADS, rough: detail > 1 ? 0.3 : 0, seg: pick(detail, 0, 0, 5, 2.4) };
  if (detail < 1) hull(out, [-24.8, -5.4, -14, 5.4], 3, [-12.4, -4, -8, 4], 16.3, LIGHT, PATH);
  else courses(out, worn(-24.8, -5.4, -16, 5.4, 0.8), worn(-13, -4, -9, 4, 0.8), 3.5, 16.7, pick(detail, 1, 4, 11, 24), { ...o, seed: 33, foot: 0.4 });
  if (detail < 1) return;
  // Steps cleared on the southern half of the foot, broken towards the middle; a shorter flight on the northern.
  const k = pick(detail, 1, 3, 5, 8);
  stairs(out, 'pale', W, 2.6, 14.5, 0, 4.4, -2.6, 2.6, k, STEP);
  if (detail > 1) stairs(out, 'pale', W, -14, -8.6, 0, 3.6, -1.4, 2.2, k, STEP);
  if (detail < 2) return;
  // The tunnel door in the middle, under a low lintel, between boulders of fallen masonry.
  courses(out, worn(-27.2, -8.6, -24.6, 2.6, 0), worn(-26.8, -8.4, -24.6, 2.5, 0), 0, 3.9, detail > 2 ? 7 : 3, { ...o, tones: [DARK, STONE], seed: 11, foot: 1, seg: detail > 2 ? 1.8 : 4 });
  flat(out, 'wood', W, 1, 1.95, 0.4, 2.45, 1.32, DOOR);
  stud(out, 'pale', W, 0.6, 2.3, 2.45, 2.75, 1.1, 1.6, LIGHT, { bottom: true });
  courses(out, worn(-30.4, -4.4, -26.4, -0.6, 1), worn(-29, -3.4, -26.4, -1.6, 0.6), 0, 1.7, detail > 2 ? 4 : 2, { tones: [LIGHT, STONE], treads: [STEP], foot: 1.5, seed: 7, rough: 0.2, seg: 1.6 });
  // Stumps of the great masks beside the stair, one stage above the other.
  for (const s of [-1, 1])
    for (const [y, x, z] of [[3.5, -24.4, 9.2], [9.4, -18.6, 7.2]])
      courses(out, worn(x, s * z - 1.8, x + 4, s * z + 1.8, 0.5), worn(x + 1.4, s * z - 1.2, x + 4, s * z + 1.2, 0.4), y, y + 3.2, pick(detail, 1, 1, 3, 6), { ...o, tones: [LIGHT, STONE], seed: 40 + y + s, foot: 0.4 });
}

/** The timber stair at the south-western corner, its landings and the rail round the summit. */
function timber(out, detail) {
  if (detail < 2) return;
  const run = [[-20.5, 3.6, 22.9], [-9.2, 9.9, 17.6], [2.6, 16.5, 11.6]];
  // The first two flights climb eastwards along the southern slope, the last two zigzag up the upper block.
  const flight = (a, b, w) => {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const F = facade([a[0], a[2]], [(b[0] - a[0]) / l, (b[2] - a[2]) / l]);
    const n = Math.round((b[1] - a[1]) / (detail > 2 ? 0.3 : 0.75));
    for (const i of range(n)) {
      const u = (l * i) / n,
        y = a[1] + ((b[1] - a[1]) * (i + 1)) / n;
      stud(out, 'wood', F, u, u + l / n + 0.06, y - 0.4, y, -w / 2, w / 2, WOOD, { bottom: true });
      face(out, 'wood', [F.P(u, y - 0.4, -w / 2), F.P(u + l / n + 0.06, y - 0.4, -w / 2), F.P(u + l / n + 0.06, y, -w / 2), F.P(u, y, -w / 2)], [-F.normal[0], 0, -F.normal[1]], WOOD);
    }
    for (const s of [-1, 1]) rail(out, [F.P(0, a[1], (s * w) / 2), F.P(l, b[1], (s * w) / 2)], detail);
    // Posts down into the slope.
    for (const u of [0.05, l / 2, l - 0.05]) for (const s of [-1, 1]) {
      const [x, , z] = F.P(u, 0, (s * w) / 2 - s * 0.1);
      const y = a[1] + ((b[1] - a[1]) * u) / l;
      block(out, 'wood', x - 0.09, z - 0.09, x + 0.09, z + 0.09, y - 4.5, y, WOOD);
    }
  };
  flight(run[0], run[1], 1.4);
  flight(run[1], run[2], 1.4);
  flight([3.4, 16.4, 10.8], [-4.6, 21.6, 9.4], 1.1);
  flight([-5.2, 21.6, 8.6], [1.4, 25.05, 7.3], 1);
  rail(out, [[-5.6, 25, 6.2], [-5.8, 25, -6], [5.8, 25, -6.2], [6.2, 25, 5.8]], detail);
}

/**
 * The third platform: five overgrown steps, each a broken wall of grey stone under a sloping ledge of grass, and the lawn on top with
 * the mounds of two small temples north and south of the court. A worn way climbs the cleared western side.
 */
function platform(out, detail) {
  const TOP = [-56, -49, 44, 49],
    FOOT = [-90, -77, 74, 77],
    n = 5;
  const at = (t) => FOOT.map((v, i) => v + (TOP[i] - v) * t);
  const ring = ([x0, z0, x1, z1]) => worn(x0, z0, x1, z1, 7);
  const H = 26;
  for (const i of range(n)) {
    const y = (H * i) / n,
      wall = H / n - 1.5;
    const o = { tones: [STONE, MOSS, DARK, STONE, EARTH], treads: [GRASS, LEDGE], treadSlot: 'grass', seg: pick(detail, 0, 0, 17, 9), rough: pick(detail, 0, 0, 0.5, 0.7), topColor: LEDGE };
    const [a, b] = [ring(at(i / n)), ring(at((i + 0.34) / n))];
    courses(out, a, b, y, y + wall, pick(detail, 1, 1, 2, 3), { ...o, seed: 200 + i * 9, foot: i ? 1.2 : 7 });
    // The ledge: earth and grass up to the foot of the next wall.
    const c = ring(at((i + 1) / n));
    b.forEach((p, k) => {
      const j = (k + 1) % b.length;
      quad4(out, 'grass', [p[0], y + wall, p[1]], [b[j][0], y + wall, b[j][1]], [c[j][0], y + H / n, c[j][1]], [c[k][0], y + H / n, c[k][1]], (i + k) % 3 ? GRASS : LEDGE);
    });
  }
  cap(out, 'grass', ring(TOP), H, GRASS);
  for (const s of [-1, 1]) {
    hull(out, [-52, s * 36 - 9, -34, s * 36 + 9], H - 0.2, [-46, s * 36 - 3.4, -40, s * 36 + 3.4], H + 6.4, LEDGE, GRASS, 'grass');
    if (detail > 1) courses(out, worn(-45.4, s * 36 - 3, -40.6, s * 36 + 3, 0.8), worn(-45, s * 36 - 2.6, -41, s * 36 + 2.6, 0.8), H + 6.3, H + 8, pick(detail, 1, 1, 2, 3), { tones: TONES, treads: TREADS, seed: 71 + s, seg: detail > 2 ? 2.4 : 0, rough: 0.1 });
  }
  // The way up: a broad worn stair with a ramp of earth and rubble under it, and the cleared floor of the court.
  const W = facade([-56, 0], [0, 1]);
  if (detail < 1) face(out, 'pale', [W.P(-6, -1, 42), W.P(6, -1, 42), W.P(6, H + 0.1, 2), W.P(-6, H + 0.1, 2)], [-1, 1, 0], STEP);
  else {
    stairs(out, 'pale', W, -5.4, 5.4, 0, H + 0.05, 1.8, 41, pick(detail, 1, 9, 22, 58), STEP);
    for (const s of [-1, 1]) for (const i of range(n)) stud(out, 'stone', W, s < 0 ? -7.4 : 5.4, s < 0 ? -5.4 : 7.4, -1, (H * (i + 1)) / n - 0.4, -0.6, 40.4 - i * 7.6, [STONE, LIGHT, DARK, STONE, LIGHT][i]);
  }
  if (detail > 0) face(out, 'pale', [[-57.8, H + 0.08, -5.4], [-57.8, H + 0.08, 5.4], [-24, H + 0.08, 9], [-24, H + 0.08, -9]], [0, 1, 0], PATH);
}

function build(out, detail) {
  platform(out, detail);
  const crown = placed(out, { y: 26 });
  pyramid(crown, detail);
  front(crown, detail);
  timber(crown, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['stone', 'pale', 'wood', 'grass'];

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

