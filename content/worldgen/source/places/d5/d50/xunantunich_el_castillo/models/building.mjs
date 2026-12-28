/**
 * Xunantunich, Cayo, Belize: El Castillo (Structure A-6, 7th-9th century), 40 m above its plaza: the stair and side terraces from the
 * lawn, the platform with its row of ruined rooms, the great battered body of rubble courses, the building on top in two storeys with the
 * stucco frieze (modern casts over the originals) on its eastern and western ends, and the stump of the roof comb. The pyramid A-1
 * across the plaza, A-4 beside it and the palace A-11 and range A-13 to the north stand on their mapped plans.
 *
 * Frame (footprint.json, heading -170.5 degrees): +Z is the front of El Castillo, north by a little west, +X west; Y = 0 is the lawn of
 * plaza A-I at the foot of the stair. Levels: 0 skyline … 3 closeup.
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
  stucco: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const STONE = rgb('a09b8e'),
  LIGHT = rgb('b2ab9c'),
  DARK = rgb('8c877b'),
  BUFF = rgb('c2b69c'),
  STEP = rgb('b9b1a0'),
  TREAD = rgb('9e9781'),
  RUBBLE = rgb('969083'),
  FRIEZE = rgb('d8d1c2'),
  HOLLOW = rgb('8b8374'),
  GRASS = rgb('6d7a45'),
  SHADE = rgb('3d3a33');
const TONES = [STONE, LIGHT, DARK, STONE, RUBBLE],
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

/** A flight between two heights: fine steps up close, a plain ramp of a few steps farther off. */
function climb(out, F, a, b, y, Y, d0, d1, detail, color = STEP) {
  stairs(out, 'pale', F, a, b, y, Y, d0, d1, detail > 2 ? Math.round((Y - y) / 0.38) : pick(detail, 1, 4, Math.round((Y - y) / 0.95)), color);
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

/** The stucco frieze over a run of wall: a base and a top band, framed panels and the great masks between them. */
function frieze(out, F, a, b, y, Y, detail) {
  const h = Y - y;
  stud(out, 'stucco', F, a, b, y, Y, -0.6, 0.32, FRIEZE);
  if (detail < 2) return;
  const E = facade(F.P(0, 0, 0.32).filter((v, i) => i !== 1), F.along);
  const n = Math.max(3, Math.round((b - a) / 2.7)),
    w = (b - a) / n;
  stud(out, 'stucco', E, a - 0.1, b + 0.1, y - 0.1, y + 0.42, -0.05, 0.3, FRIEZE);
  stud(out, 'stucco', E, a, b, y + h * 0.6, y + h * 0.6 + 0.3, -0.05, 0.28, FRIEZE);
  for (const i of range(n)) {
    const [u, v, m] = [a + w * i, a + w * (i + 1), a + w * (i + 0.5)];
    // Hollows behind the reliefs, dark from the plaza.
    flat(out, 'dark', E, u + 0.32, v - 0.32, y + 0.5, y + h * 0.58, 0.02, HOLLOW);
    stud(out, 'stucco', E, u - 0.17, u + 0.17, y + 0.4, y + h * 0.6, -0.05, 0.26, FRIEZE);
    if (i % 3 === 1) {
      // A mask: headdress, brow, eyes, nose and ear flares, rising through the upper register.
      stud(out, 'stucco', E, m - 0.75, m + 0.75, y + 0.6, y + h * 0.42, 0, 0.42, FRIEZE);
      stud(out, 'stucco', E, m - 0.22, m + 0.22, y + 0.75, y + h * 0.36, 0.42, 0.78, FRIEZE);
      stud(out, 'stucco', E, m - 0.95, m + 0.95, y + h * 0.42, y + h * 0.54, 0, 0.56, FRIEZE);
      stud(out, 'stucco', E, m - 0.62, m + 0.62, y + h * 0.7, Y + 0.35, -0.05, 0.3, FRIEZE);
      if (detail > 2) for (const s of [-1, 1]) stud(out, 'stucco', E, m + s * 1.02 - 0.16, m + s * 1.02 + 0.16, y + 0.75, y + h * 0.4, 0, 0.34, FRIEZE);
    } else {
      // A framed sign with a round-cornered field.
      stud(out, 'stucco', E, m - 0.62, m + 0.62, y + 0.62, y + h * 0.53, 0, 0.2, FRIEZE);
      if (detail > 2) {
        flat(out, 'dark', E, m - 0.42, m + 0.42, y + 0.85, y + h * 0.47, 0.22, HOLLOW);
        stud(out, 'stucco', E, m - 0.2, m + 0.2, y + 1, y + h * 0.42, 0.2, 0.32, FRIEZE);
      }
      if (i % 3 === 0) flat(out, 'dark', E, m - 0.5, m + 0.5, y + h * 0.74, Y - 0.25, 0.02, HOLLOW);
      stud(out, 'stucco', E, m - 0.75, m - 0.52, y + h * 0.68, Y + (i % 2 ? 0.1 : 0.25), -0.05, 0.22, FRIEZE);
    }
  }
  stud(out, 'stucco', E, b - 0.17, b + 0.17, y + 0.4, y + h * 0.6, -0.05, 0.26, FRIEZE);
}

function castillo(out, detail) {
  const far = detail < 1,
    fine = detail > 2;
  const o = { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 12, 4), rough: pick(detail, 0, 0, 0.1, 0.2) };
  const S = facade([0, 0], [1, 0]);
  // The two flights from the lawn with the cheek blocks and the five side terraces.
  if (far) face(out, 'pale', [S.P(-9.5, -0.4, 34), S.P(9.5, -0.4, 34), S.P(9.5, 10, 17), S.P(-9.5, 10, 17)], [0, 1, 1], STEP);
  else {
    climb(out, S, -8.8, 8.8, 0, 2.6, 30.4, 34, detail, STEP);
    climb(out, S, -10.4, 10.4, 2.6, 10, 18.4, 29.4, detail, STEP);
    stud(out, 'pale', S, -12, 12, -1.2, 2.6, 25, 30.6, STEP);
    for (const s of [-1, 1]) stud(out, 'stone', S, s < 0 ? -12.2 : 8.8, s < 0 ? -8.8 : 12.2, -1.2, 2.15, 30.6, 33.6, LIGHT);
  }
  terraces(out, [-19.5, 8, 19.5, 30], [-16.5, 8, 16.5, 20], 0, 9.8, pick(detail, 1, 3, 5, 5), { ...o, seed: 3, foot: 3, topColor: TREAD }, far);
  // The platform with the stumps of its long row of rooms.
  terraces(out, [-33, -10, 33, 19.2], [-32.6, -10, 32.6, 18.8], 6, 10.2, 1, { ...o, seed: 5, foot: 4, topColor: TREAD }, far);
  courses(out, rect(-32, -9, 32, 14.6), rect(-31.8, -9, 31.8, 14.4), 10.1, 13.3, pick(detail, 1, 1, 1, 2), { ...o, tones: [LIGHT, STONE, STEP, LIGHT], seed: 7, topColor: TREAD });
  if (detail > 1) {
    const R = facade([0, 14.6], [1, 0]);
    for (const i of range(13)) {
      const u = -30 + i * 5;
      if (Math.abs(u) > 6 || i === 6) stud(out, 'pale', R, u - 1.1, u + 1.1, 10.1, 11.5 + chance(i, 4) * 0.7, 1.4, 3.2, LIGHT);
      if (i < 12 && Math.abs(u + 2.5) > 3) flat(out, 'dark', R, u + 1.7, u + 3.2, 10.25, 12.3, 0.24, SHADE);
    }
  }
  // The battered body in three stages with narrow ledges and worn corners.
  const body = (a, b, y, Y, n, seed) => {
    const plan = ([x0, z0, x1, z1]) => (detail > 1 ? worn(x0, z0, x1, z1, 2.2) : rect(x0, z0, x1, z1));
    if (far) hull(out, a, y, b, Y, STONE, TREAD);
    else courses(out, plan(a), plan(b), y, Y, n, { ...o, seed, topColor: TREAD });
  };
  if (far) body([-31, -32, 31, 13], [-20.5, -23, 20.5, 2.6], 6, 25.8);
  else {
    body([-30.4, -31.5, 30.4, 12.6], [-29.6, -30.8, 29.6, 11.6], 6, 15.9, pick(detail, 1, 1, 3, 6), 11);
    body([-28.6, -30, 28.6, 10.4], [-26.2, -28, 26.2, 8], 15.8, 20.3, pick(detail, 1, 1, 3, 5), 23);
    body([-25.4, -27.2, 25.4, 7.2], [-21.4, -23.8, 21.4, 3.2], 20.2, 25.8, pick(detail, 1, 1, 4, 6), 37);
  }
  // The building on top, lower storey: five doorways to the plaza between stumps of rooms, the frieze round its ends.
  const lower = [-17, -21.6, 17, 1.6];
  courses(out, rect(...lower), rect(-16.6, -21.2, 16.6, 1.2), 25.7, 29.4, pick(detail, 1, 1, 1, 3), { ...o, tones: [LIGHT, STONE, STEP, STONE], seed: 41, topColor: TREAD });
  terraces(out, [-15.8, -20.6, 15.8, 0.2], [-13.4, -17.6, 13.4, -1.6], 29.3, 32.7, pick(detail, 1, 1, 3, 6), { ...o, tones: [RUBBLE, STONE, DARK, LIGHT], seed: 43, topColor: TREAD }, far);
  if (!far) {
    const L = facade([0, 1.6], [1, 0]);
    if (detail > 1) {
      for (const [u, w, h] of [[-11.4, 1.7, 2.1], [-5.8, 1.9, 2.3], [0, 2.3, 2.5], [5, 1.9, 2.3], [11.6, 1.7, 2.1]]) {
        flat(out, 'dark', L, u - w / 2, u + w / 2, 25.85, 25.85 + h, 0.24, SHADE);
        stud(out, 'pale', L, u - w / 2 - 0.3, u + w / 2 + 0.3, 25.85 + h, 26.25 + h, 0, 0.4, BUFF, { bottom: true });
      }
      for (const u of [-8.6, -2.9, 2.6, 8.2]) stud(out, 'stone', L, u - 1.1, u + 1.1, 25.7, 28.6 + chance(u, 1), 0, 1.3, LIGHT);
    }
    // East (left) and west friezes.
    frieze(out, facade([-17, 0], [0, 1]), -20.6, 0.2, 26.9, 30.5, detail);
    frieze(out, facade([17, 0], [0, -1]), 0.4, 12.4, 26.9, 30.5, detail);
  } else for (const x of [-17.4, 17.3]) block(out, 'stucco', x, x < 0 ? -20.6 : -12.4, x + 0.1, x < 0 ? 0.2 : -0.4, 26.9, 30.5, FRIEZE);
  // Upper storey: two parallel vaulted rooms, seen open at the western end, with doors north and south.
  courses(out, rect(-12.4, -15.6, 12.8, -2.4), rect(-10.6, -14.8, 12.2, -3.2), 32.6, 37.8, pick(detail, 1, 1, 2, 4), { ...o, tones: [BUFF, LIGHT, BUFF, STONE], seed: 53, topColor: STONE });
  if (detail > 1) {
    const N = facade([0, -2.4], [1, 0]),
      B = facade([0, -15.6], [-1, 0]),
      Wd = facade([12.8, 0], [0, -1]);
    for (const [F, us] of [[N, [-7, 0.2, 7]], [B, [-6, 0.4, 7]]])
      for (const u of us) {
        stud(out, 'dark', F, u - 1.15, u + 1.15, 32.75, 35.1, -0.6, 0.24, SHADE);
        stud(out, 'pale', F, u - 1.5, u + 1.5, 35.1, 35.5, -0.8, 0.4, LIGHT, { bottom: true });
      }
    // The vaults cut open: tall dark triangles.
    for (const u of [5.6, 12.2]) fan(out, 'dark', [[u - 1.25, 33.2], [u + 1.25, 33.2], [u + 0.25, 37.2], [u - 0.25, 37.2]].map(([a, b]) => Wd.P(a, b, 0.1 - (b - 33.2) * 0.13 + 0.14)), SHADE);
  }
  // The spine of the roof comb: a worn core with a row of piers along its northern side.
  terraces(out, [-6.4, -11, 9.4, -6.6], [-3.2, -10, 5.2, -7.6], 37.7, 40.4, pick(detail, 1, 2, 3, 5), { ...o, tones: [RUBBLE, STONE, DARK], seed: 61, topColor: DARK }, far);
  if (detail > 0) for (const i of range(5)) block(out, 'stone', -6.2 + i * 3.5, -5.9, -3.7 + i * 3.5, -4.6, 37.7, 39 + (i % 2 ? 0.35 : 0.1), i % 2 ? LIGHT : STONE);
}

function neighbours(out, detail) {
  // A-1, the pyramid across the plaza: grassy sides and top, stone courses and a stair on the side towards El Castillo.
  const t = placed(out, { x: 5, y: 0, z: 94.5, turn: 180 });
  hull(t, [-25.6, -16, 25.6, 15.4], -4, [-14, -4.6, 14, 5], 11.8, GRASS, GRASS, 'grass');
  const o = { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 10, 4), rough: pick(detail, 0, 0, 0.1, 0.18) };
  if (detail < 1) hull(t, [-19, 0, 19, 16.4], -1, [-15, 0, 15, 5.4], 11.6, STONE, STONE);
  else {
    courses(t, rect(-19.5, 0, 19.5, 16.2), rect(-14.6, 0, 14.6, 5.2), 0, 11.6, pick(detail, 1, 3, 6, 11), { ...o, seed: 71, foot: 2, topColor: GRASS });
    climb(t, facade([0, 16.2], [1, 0]), -5, 5, 0, 11.4, -10.6, 1.4, detail);
  }
  // A-4 at the eastern side of the plaza, the palace A-11 with its two storeys and the vaulted range A-13.
  ruin(out, detail, { x: -33.4, z: 52, y: 0, w: 21.4, d: 20.4, h: 8.6, turn: 90, n: 6, stair: 6, seed: 81 });
  const p = placed(out, { x: 8.6, y: 0, z: 171, turn: 175 });
  const north = (y0, y1, w, d, holes, seed) => {
    courses(p, rect(-w / 2, -d / 2, w / 2, d / 2), rect(-w / 2 + 0.4, -d / 2 + 0.4, w / 2 - 0.4, d / 2 - 0.4), y0, y1, pick(detail, 1, 1, 2, 3), { ...o, tones: [LIGHT, STONE, BUFF, DARK], seed, foot: y0 ? 0 : 4, topColor: y0 ? STONE : TREAD });
    if (detail > 1) for (const s of [1, -1]) for (const u of holes) flat(p, 'dark', facade([0, (s * d) / 2], [s, 0]), u - 0.8, u + 0.8, y0 + 0.1, y0 + 2.4, 0.06, SHADE);
  };
  north(0, 4, 54, 12.4, [-22, -16, -10, 10, 16, 22], 91);
  north(3.9, 8.4, 28, 7.6, [-9, -3, 3, 9], 93);
  if (detail > 0) climb(p, facade([0, 6.2], [1, 0]), -4.4, 4.4, 0, 3.9, -2, 2, detail);
  const g = placed(out, { x: 8.9, y: 0, z: 218.4, turn: 178 });
  for (const [a, b, h] of [[-15, -2, 4.6], [2, 15, 4.2]]) {
    courses(g, rect(a, -5.4, b, 5.4), rect(a + 0.3, -5.1, b - 0.3, 5.1), 0, h, pick(detail, 1, 1, 2, 3), { ...o, tones: [LIGHT, STONE, BUFF, DARK], seed: 95 + a, foot: 3, topColor: TREAD });
    if (detail > 1) for (const u of [a + 3, b - 3.4]) flat(g, 'dark', facade([0, 5.4], [1, 0]), u - 0.8, u + 0.8, 0.1, 2.2, 0.06, SHADE);
  }
  if (detail > 0) block(g, 'stone', -2.1, -4.9, 2.1, 4.9, 2.9, 4.4, STONE, { bottom: true });
}

function build(out, detail) {
  castillo(out, detail);
  neighbours(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['stone', 'pale', 'grass', 'dark', 'stucco'];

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

