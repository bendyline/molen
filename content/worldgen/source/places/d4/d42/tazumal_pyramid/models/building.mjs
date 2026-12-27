/**
 * Tazumal, Chalchuapa, El Salvador: Structure B1-1 of the Maya town, consolidated with cement in the 1940s and 1950s. On a great platform
 * stands the 24 m stepped pyramid with its broad front stair between sloping cheeks, the little temple with two pillars half way up and
 * two grass-grown knolls on top. The platform shows a smooth sloping bastion with bare rubble above it, a sunk row of square pillars with
 * a small stair, a stepped north side with a stair, and at its foot Structure B1-2, a smaller stepped pyramid partly left as rubble.
 *
 * Frame (footprint.json, heading -107.8 degrees): +Z is the front, to the west-north-west, +X the viewer's right (south); Y = 0 is the
 * lawn in front of the platform, the lawn behind the pyramid lies 5.2 m higher. Levels: 0 skyline … 3 closeup.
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
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  pale: { slot: 'trim', graph: 'concrete_plain', roughness: 0.92 },
  sheet: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.6 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const STONE = rgb('7b7467'),
  LIGHT = rgb('8b8475'),
  DARK = rgb('676056'),
  STEP = rgb('868070'),
  TREAD = rgb('8f8878'),
  RUBBLE = rgb('70685b'),
  WALL = rgb('77705f'),
  WALL2 = rgb('6d6657'),
  WALL3 = rgb('827a69'),
  CRACK = rgb('b9b2a2'),
  GRASS = rgb('56663f'),
  MOSS = rgb('74775a'),
  ROOF = rgb('8f9190'),
  POLE = rgb('77756f'),
  SHADE = rgb('2b2722');
const TONES = [STONE, LIGHT, DARK, RUBBLE, STONE],
  TREADS = [RUBBLE, MOSS, STONE, MOSS],
  CEMENT = [WALL, WALL2, WALL3, WALL];

// ------------------------------------------------------------------------------------ parts

/** A frustum from one rectangle to a smaller one above it. */
function hull(out, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, topColor, slot = 'stone', topSlot = slot) {
  const lo = [[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]],
    hi = [[a0, Y, b0], [a0, Y, b1], [a1, Y, b1], [a1, Y, b0]];
  for (const i of range(4)) quad4(out, slot, lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], color);
  quad4(out, topSlot, hi[0], hi[1], hi[2], hi[3], topColor);
}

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

/** Pale mended cracks wandering up an upright wall. */
function cracks(out, F, a, b, y, Y, n, seed) {
  for (const i of range(n)) {
    let u = a + ((b - a) * (i + 0.2 + 0.6 * chance(seed, i))) / n;
    const m = 3;
    for (const k of range(m)) {
      const v = u + (chance(seed + 3, i * 5 + k) - 0.5) * 1.1,
        w = 0.05 + 0.05 * chance(seed + 7, i + k);
      const [p, q] = [y + ((Y - y) * k) / m, y + ((Y - y) * (k + 1)) / m];
      quad4(out, 'pale', F.P(u - w, p, 0.03), F.P(u + w, p, 0.03), F.P(v + w, q, 0.03), F.P(v - w, q, 0.03), CRACK);
      u = v;
    }
  }
}

/** Sloping cement tiers on a rectangle: each [height, slope, ledge]; returns the rectangle left on top. */
function taluds(out, [x0, z0, x1, z1], y, list, { back = [1, 1, 1, 1], foot = 2, tones = CEMENT, topSlot = 'pale', topColor = TREAD } = {}) {
  let r = [x0, z0, x1, z1];
  const by = (q, d) => [q[0] + d * back[0], q[1] + d * back[1], q[2] - d * back[2], q[3] - d * back[3]];
  list.forEach(([h, s, ledge], i) => {
    const hi = by(r, s);
    hull(out, r, y - (i ? 0 : foot), hi, y + h, tones[i % tones.length], i + 1 < list.length ? TREAD : topColor, 'pale', i + 1 < list.length ? 'pale' : topSlot);
    y += h;
    r = by(hi, ledge);
  });
  return r;
}

/** A flight between sloping cheeks. */
function flight(out, F, detail, a, b, y, Y, d0, d1, cheek) {
  climb(out, F, a + cheek * 0.8, b - cheek * 0.8, y, Y, d0, d1, detail);
  if (detail < 1) return;
  for (const [u, v] of [[a, a + cheek], [b - cheek, b]]) {
    const lo = [[u, y - 1.2, d1 + 0.5], [v, y - 1.2, d1 + 0.5]],
      P = (p) => F.P(...p);
    const [e, f, g, h] = [[u, y + 0.35, d1 + 0.5], [v, y + 0.35, d1 + 0.5], [v, Y + 0.45, d0 + 0.3], [u, Y + 0.45, d0 + 0.3]];
    quad4(out, 'pale', P(lo[0]), P(lo[1]), P(f), P(e), WALL3);
    quad4(out, 'pale', P(e), P(f), P(g), P(h), LIGHT);
    for (const [w, s] of [[u, -1], [v, 1]]) face(out, 'pale', [P([w, y - 1.2, d1 + 0.5]), P([w, y + 0.35, d1 + 0.5]), P([w, Y + 0.45, d0 + 0.3]), P([w, y - 1.2, d0 + 0.3])], [F.along[0] * s, 0, F.along[1] * s], WALL2);
  }
}

/** A grass-grown knoll. */
function knoll(out, x, z, rx, rz, y, h, n, m) {
  const ring = (k) => {
    const t = (k / m) * (Math.PI / 2);
    return range(n).map((i) => {
      const a = (-i / n) * 2 * Math.PI;
      return [x + rx * Math.cos(t) * Math.cos(a), y + h * Math.sin(t), z + rz * Math.cos(t) * Math.sin(a)];
    });
  };
  for (const k of range(m)) {
    const [lo, hi] = [ring(k), ring(k + 1)];
    for (const i of range(n)) {
      const j = (i + 1) % n;
      if (k + 1 < m) face(out, 'grass', [lo[i], lo[j], hi[j], hi[i]], [lo[i][0] - x, h * 2, lo[i][2] - z], GRASS);
      else face(out, 'grass', [lo[i], lo[j], [x, y + h, z]], [0, 1, 0], GRASS);
    }
  }
}

function pyramid(out, detail) {
  const o = { tones: CEMENT, treads: [TREAD, STEP, TREAD], slot: 'pale' };
  if (detail < 1) {
    hull(out, [-27, -19.6, 27, 18], -1, [-13.3, -6.6, 13.3, 6], 22.4, WALL, GRASS, 'pale', 'grass');
  } else {
    courses(out, rect(-27, -19.6, 27, 18), rect(-25.4, -18, 25.4, 16.6), 5.2, 7.6, 3, { ...o, foot: 3 });
    courses(out, rect(-24.5, -16.4, 24.5, 15.6), rect(-24.4, -16.3, 24.4, 15.5), 7.6, 10.8, 1, { ...o, seed: 3 });
    courses(out, rect(-22.9, -15, 22.9, 14.2), rect(-13.3, -6.6, 13.3, 6), 10.8, 22.4, 7, { ...o, seed: 5, seg: pick(detail, 0, 0, 0, 9), topSlot: 'grass', topColor: GRASS });
  }
  knoll(out, 5.6, -0.4, 7.4, 6, 22.3, 1.9, pick(detail, 6, 8, 12, 18), pick(detail, 1, 2, 3, 4));
  knoll(out, -7.6, -0.4, 5.4, 5.6, 22.3, 1.2, pick(detail, 6, 8, 12, 18), pick(detail, 1, 2, 3, 4));
  const S = facade([-2.7, 0], [1, 0]);
  flight(out, S, detail, -5.4, 5.4, 6.6, 12.4, 15.6, 26, 1.1);
  if (detail < 1) return;
  // The landing at the head of the stair, a few steps, and the small temple with its two pillars.
  block(out, 'pale', -9.4, 8, 4, 15.7, 9, 12.4, WALL, { topColor: STEP });
  climb(out, S, -3.6, 3.6, 12.4, 14.3, 12.4, 14.4, detail);
  block(out, 'pale', -7.4, 5, 2, 12.5, 12, 14.3, WALL2, { topColor: STEP });
  if (detail < 2) return block(out, 'pale', -5.6, 6, 0.2, 11, 14.2, 17.4, WALL3);
  block(out, 'pale', -5.6, 5, 0.2, 8.6, 14.2, 16.9, SHADE);
  flat(out, 'dark', facade([-2.7, 8.6], [1, 0]), -2.1, 2.1, 14.3, 16.8, 0.04, SHADE);
  for (const [a, b] of [[-5.6, -4.9], [-0.5, 0.2]]) block(out, 'pale', a, 8.4, b, 10.8, 14.2, 16.9, WALL3);
  for (const x of [-3.7, -1.7]) block(out, 'pale', x - 0.35, 10, x + 0.35, 10.7, 14.2, 16.9, LIGHT);
  block(out, 'pale', -6.1, 4.8, 0.7, 11.2, 16.9, 17.5, WALL3, { bottom: true, topColor: TREAD });
  block(out, 'pale', -5.7, 5, 0.3, 10.8, 17.5, 17.9, WALL, { topColor: MOSS });
  // The narrow steps in the recesses on both sides of the temple.
  for (const s of [-1, 1]) climb(out, S, s < 0 ? -6.8 : 4.8, s < 0 ? -4.8 : 6.8, 12.4, 17.4, 8.4, 12.8, detail);
  if (detail < 3) return;
  const W = [facade([0, 15.55], [1, 0]), facade([24.45, 0], [0, -1]), facade([0, -16.35], [-1, 0]), facade([-24.45, 0], [0, 1])];
  cracks(out, W[0], -23, -10, 7.7, 10.7, 4, 1);
  cracks(out, W[0], 5, 23, 7.7, 10.7, 5, 2);
  cracks(out, W[1], -14, 15, 7.7, 10.7, 8, 3);
  cracks(out, W[2], -23, 23, 7.7, 10.7, 13, 4);
  cracks(out, W[3], -15, 14, 7.7, 10.7, 8, 5);
  for (const i of range(6)) {
    const [t, y] = [i / 6, 10.8 + (11.6 * i) / 7];
    const [hx, z0, z1] = [22.9 - 9.6 * t, -15 + 8.4 * t, 14.2 - 8.2 * t];
    const f = (a, b, F, n, s) => cracks(out, F, a, b, y + 0.05, y + 1.6, n, 10 + i * 5 + s);
    f(-hx + 1, hx - 1, facade([0, z0], [-1, 0]), 7 - i, 1);
    f(-hx + 1, -10, facade([0, z1], [1, 0]), 3, 2);
    f(8, hx - 1, facade([0, z1], [1, 0]), 3, 3);
    f(-z1 + 1, -z0 - 1, facade([hx, 0], [0, -1]), 5, 4);
    f(z0 + 1, z1 - 1, facade([-hx, 0], [0, 1]), 5, 0);
  }
}

function platform(out, detail) {
  const o = { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 7, 2.2), rough: pick(detail, 0, 0, 0.12, 0.22) };
  const S = facade([0, 0], [1, 0]);
  // The body in front of the pyramid, under its lawn, running out to the south in an earth slope that was never dug.
  block(out, 'stone', -27, 6, 5, 27.6, -1, 6.6, WALL2, { topSlot: 'grass', topColor: GRASS });
  const bank = [[3, 34], [29, 34], [40, 28], [45, 14], [42, -6], [32, -17]];
  sweep(out, 'grass', bank, detail > 0 ? [[0, -1.5], [-3, 2.4], [-7, 5.4], [-11, 6.6]] : [[0, -1.5], [-9, 6.6]], GRASS, { closed: false });
  cap(out, 'grass', [...offset(bank, detail > 0 ? -11 : -9, false), [3, -8]], 6.6, GRASS);
  // The bastion at the north-west corner: two smooth sloping tiers and bare rubble above.
  taluds(out, [-51, 11, -26.4, 36], 0, [[2.2, 0.7, 0.9], [4.8, 2, 0.4]], { back: [1, 1, 0, 1], topSlot: 'stone', topColor: RUBBLE });
  courses(out, rect(-46.6, 15.6, -26.2, 31.4), rect(-43.6, 18, -26.2, 28), 6.9, 8.8, pick(detail, 1, 1, 2, 4), { ...o, seed: 21, topSlot: 'grass', topColor: MOSS });
  if (detail > 1) {
    // Rubble laid bare where the cement of the bastion is lost, toward the stair on the north side.
    courses(out, rect(-51.2, 10.6, -38, 20), rect(-48.2, 14.4, -38, 19.6), 2.2, 6.2, pick(detail, 1, 1, 4, 8), { ...o, seed: 27, foot: 0.4, topColor: MOSS });
  }
  // The sunk terrace of the pillars with its small stair.
  taluds(out, [-26.6, 25, 5.4, 35.4], 0, [[1.4, 0.35, 0.3], [1.6, 0.3, 0]], { back: [0, 0, 0, 1], topColor: STEP });
  flight(out, facade([-16.4, 0], [1, 0]), detail, -4.2, 4.2, 0, 3, 34.4, 38.6, 0.8);
  if (detail > 0) {
    if (detail > 1) flat(out, 'dark', S, -26.4, 5, 3, 6.1, 27.75, DARK);
    for (const i of range(pick(detail, 0, 5, 10, 10))) {
      const x = pick(detail, 0, -23.4 + i * 6.4, -25 + i * 3.15, -25 + i * 3.15);
      block(out, 'pale', x - 0.6, 31, x + 0.6, 32.2, 2.9, 5.7 + (i % 3) * 0.12, i % 2 ? WALL : WALL3);
    }
    block(out, 'pale', -4.4, 30.8, 5, 32.4, 5.6, 6.3, WALL3, { bottom: true, topSlot: 'grass', topColor: GRASS });
    block(out, 'grass', -4.4, 27, 5, 30.9, 5.9, 6.5, GRASS, { bottom: true });
    if (detail > 1) for (const x of [-20.6, -11, -1.2]) block(out, 'pale', x - 0.3, 27.5, x + 0.3, 30.6, 2.9, 5.6, WALL2);
    courses(out, rect(-26.4, 24, -4, 28.4), rect(-26.4, 24.6, -4.6, 26.4), 6, 7.7, pick(detail, 1, 1, 2, 3), { ...o, seed: 31, foot: 0.2, topSlot: 'grass', topColor: GRASS });
  }
  // The north side: low broad steps, a stair between cheeks, broken walls, and the court behind them with three small platforms.
  courses(out, rect(-56, -9, -26, 12), rect(-50.6, -9, -26, 12), 0, 4.2, pick(detail, 1, 2, 4, 4), { tones: CEMENT, treads: [TREAD, STEP, MOSS], slot: 'pale', foot: 3, seed: 35, topSlot: 'grass', topColor: GRASS });
  courses(out, rect(-55, -52, -25.6, -8.8), rect(-50, -48, -25.6, -9), 0, 5.3, pick(detail, 1, 2, 4, 7), { ...o, seed: 37, foot: 3, topSlot: 'grass', topColor: GRASS });
  const N = facade([-50.6, 1], [0, 1]);
  flight(out, N, detail, -5, 5, 0, 4.2, 0.2, 7.4, 0.9);
  if (detail < 1) return;
  for (const [x, z, w, d, h] of [[-42, 8.4, 6, 4.6, 1.5], [-34, -0.6, 6.4, 5, 1.5], [-34.6, -9.6, 8, 7.6, 2]]) {
    const t = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
    taluds(out, t, 4.1, [[h, 0.25, 0]], { foot: 0.5, tones: [WALL3] });
  }
  if (detail > 1) {
    climb(out, facade([-31.4, -0.6], [0, 1]), -1.2, 1.2, 4.2, 5.6, -3.2 + 3.2, 0.2, 2);
    ragged(out, -49.6, -46, -48.4, -14, 5.2, 1.6, pick(detail, 0, 0, 7, 11), 41, STONE);
    ragged(out, -47, -47.4, -28, -46.2, 5.2, 1.2, pick(detail, 0, 0, 5, 8), 43, LIGHT);
    climb(out, facade([-43, -27], [0, 1]), -6, 6, 5.2, 6.6, -1.2, 1.4, 2);
  }
  // The roof over the open excavation beside the pyramid.
  if (detail > 0) shelter(out, detail, [-31, -39.6, -13.6, -25], 5, 8.2, { tilt: 0.6, nx: 5 });
}

/** Structure B1-2: a smaller stepped pyramid, half of it smooth cement, half bare rubble, with low walls on top. */
function second(out, detail) {
  const o = { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 6, 2.8), rough: pick(detail, 0, 0, 0.12, 0.2), foot: 2 };
  if (detail < 1) return hull(out, [5.4, 32, 30, 56], -1, [8.6, 34, 26.8, 52.8], 7, WALL, TREAD, 'pale');
  taluds(out, [5.4, 43, 30, 56], 0, [[2.6, 0.8, 0], [0.7, 0, 0.5], [2, 0.6, 0], [0.6, 0, 0.5], [1.1, 0.3, 0]], { back: [1, 0, 1, 1] });
  courses(out, rect(5.2, 31, 30.2, 43.2), rect(8.4, 33.6, 27, 43.2), 0, 7.02, pick(detail, 1, 3, 6, 11), { ...o, seed: 51, topSlot: 'pale', topColor: TREAD });
  const F = facade([18.4, 0], [1, 0]);
  block(out, 'pale', 13, 52, 23.8, 58, -1, 3.4, WALL3, { topColor: STEP });
  flight(out, F, detail, -3.8, 3.8, 0, 7, 53, 62, 0.8);
  if (detail < 2) return;
  const y = 6.95;
  ragged(out, 10.6, 35.6, 26, 36.6, y, 0.95, pick(detail, 0, 0, 4, 8), 53, LIGHT);
  ragged(out, 10.6, 36.6, 11.6, 50.4, y, 0.9, pick(detail, 0, 0, 3, 7), 55, STONE);
  ragged(out, 25, 36.6, 26, 50.4, y, 0.9, pick(detail, 0, 0, 3, 7), 57, STONE);
  for (const [a, b] of [[11.6, 15.4], [21, 25]]) ragged(out, a, 41.4, b, 42.3, y, 0.8, 2, 59, LIGHT);
  for (const x of [14.6, 16.8, 20, 22.4]) block(out, 'pale', x - 0.35, 46.2, x + 0.35, 46.9, y, y + 0.7, STEP);
}

function build(out, detail) {
  platform(out, detail);
  pyramid(out, detail);
  second(out, detail);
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

