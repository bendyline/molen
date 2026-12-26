/**
 * Tsing Ma Bridge (Mott MacDonald, 1997), Hong Kong: a suspension bridge of 1,377 m between the towers that carries
 * six lanes of road on its deck and the railway to the airport inside it, 62 m over the Ma Wan channel. The deck is a
 * steel box 7.6 m deep and 41 m wide with pointed edges. On the Ma Wan side it hangs from the cables as far as a pier
 * on the shore, where the cables bend over saddles down to two pale wedge-shaped anchorages; on Tsing Yi it rests on
 * piers 72 m apart, and the cables run free to their anchorages in the hillside. The concrete towers have two legs,
 * four cross-beams and rounded metal hoods over the cables.
 *
 * Frame (footprint.json): origin at the middle between the towers, +X east to Tsing Yi, +Z south, Y above sea level.
 * The bridge is straight; everything along the road is placed by `at(x, u, dy)`: `x` is the station, `u` the offset
 * toward +Z, `dy` the height over the road. The model's road ends at S0 (Ma Wan) and S1 (Tsing Yi), where the slip
 * roads leave. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const LEG_TONE = rgb('c6c2b4'),
  LEG_LIGHT = rgb('cbc7ba'),
  BEAM_TONE = rgb('bfbaa9'),
  PIER = rgb('b3aea1'),
  BLOCK = rgb('a29d91'),
  BLOCK_RIB = rgb('918c81'),
  WEDGE = rgb('d3d0c4');
const FAIRING = rgb('bfb9b0'),
  UNDERSLOPE = rgb('7d8184'),
  SOFFIT = rgb('6a6e71'),
  CABLE = rgb('8a959a'),
  CLAMP = rgb('75808a'),
  HANGER = rgb('a3aba9'),
  HOOD = rgb('b9c4c9'),
  HOOD_DARK = rgb('50575c'),
  PARAPET = rgb('b7b5ae'),
  POST = rgb('4f5456'),
  LAMP = rgb('a6abab'),
  GANTRY = rgb('d9dbd8'),
  SIGN = rgb('2f7a5c');
const ROAD = rgb('5f6164'),
  VENT = rgb('45484a'),
  LINE = rgb('e9e8e3');

/** Ends of the model's road: inside the abutment on Ma Wan, and before the slip roads leave on Tsing Yi. */
export const S0 = -1195,
  S1 = 850;
const TOWER = 689.5,
  SADDLE = 203, // middle of the cables on the towers
  LOW = 78.5, // and at midspan
  BENT = -1045, // pier on the shore of Ma Wan, with the lower saddles
  BENT_Y = 66.4,
  CABLE_Z = 18,
  FLAT = 14.8, // half the road
  NOSE = 20.5, // pointed edges of the deck
  NOSE_Y = -3.4,
  FOOT_Z = 13, // half the underside
  DEPTH = -7.6;
const HEIGHT = through([[S0, 63], [-1045, 66.6], [-867, 69.2], [-689.5, 71.6], [-345, 74.1], [0, 75], [345, 74.1], [689.5, 71.4], [780, 69.6], [S1, 68.2]]);
/** Road height at the centreline. */
export const deck = (x) => HEIGHT(x).value;
/** The point `u` toward +Z from the centreline at station x, `dy` over the road. */
export const at = (x, u, dy = 0) => [x, deck(x) + dy, u];
/** The deck widens toward the slip roads, most of it on the north side. */
const spread = (x, s) => ease(x, 796, S1) * (s < 0 ? 8.6 : 1.8);
export const edge = (x, s) => s * (NOSE + spread(x, s));
const FRONT = -1121, // of the anchorages on Ma Wan
  FRONT_Y = 37.5,
  EAST = 986, // where the cables enter the hillside on Tsing Yi
  EAST_Y = 66;

/** Smooth curve through [x, value] knots. */
function through(knots) {
  const slope = (k) => {
    if (k === 0 || k === knots.length - 1) {
      const [a, b] = k === 0 ? [knots[0], knots[1]] : [knots.at(-2), knots.at(-1)];
      return (b[1] - a[1]) / (b[0] - a[0]);
    }
    const [a, b, c] = [knots[k - 1], knots[k], knots[k + 1]];
    const [p, q] = [(b[1] - a[1]) / (b[0] - a[0]), (c[1] - b[1]) / (c[0] - b[0])];
    return (p * (c[0] - b[0]) + q * (b[0] - a[0])) / (c[0] - a[0]);
  };
  return (x) => {
    let i = 1;
    while (i < knots.length - 1 && knots[i][0] < x) i++;
    const [a, b] = [knots[i - 1], knots[i]],
      w = b[0] - a[0],
      q = Math.min(1, Math.max(0, (x - a[0]) / w)),
      [m0, m1] = [slope(i - 1) * w, slope(i) * w];
    const c2 = 3 * (b[1] - a[1]) - 2 * m0 - m1,
      c3 = 2 * (a[1] - b[1]) + m0 + m1;
    return { value: a[1] + m0 * q + c2 * q * q + c3 * q * q * q, slope: (m0 + 2 * c2 * q + 3 * c3 * q * q) / w };
  };
}
const line = (a, b, step) => {
  const n = Math.max(1, Math.round(Math.abs(b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  fan(out, key, n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...points].reverse() : points, color);
}
const middle = (ring) => ring.reduce((m, p) => m.map((v, i) => v + p[i] / ring.length), [0, 0, 0]);
/** A convex solid through rings of equal length, each face turned away from the axis between the rings. */
function solid(out, key, rings, color, { top = true, bottom = false } = {}) {
  for (let j = 1; j < rings.length; j++) {
    const [a, b] = [rings[j - 1], rings[j]];
    const [p, q] = [middle(a), middle(b)];
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length;
      const dir = [0, 1, 2].map((m) => (a[i][m] + a[k][m]) / 2 - p[m] + (b[i][m] + b[k][m]) / 2 - q[m]);
      const quad = [a[i], a[k], b[k], b[i]].filter((v, n, all) => n === 0 || v.some((w, m) => Math.abs(w - all[n - 1][m]) > 1e-6));
      face(out, key, quad, dir, color);
    }
  }
  const [first, last] = [rings[0], rings.at(-1)];
  const axis = middle(last).map((v, i) => v - middle(first)[i]);
  if (bottom) face(out, key, first, axis.map((v) => -v), color);
  if (top) face(out, key, last, axis, color);
}
/** A thin sheet seen from both sides. */
function sheet(out, key, points, color) {
  fan(out, key, points, color);
  fan(out, key, [...points].reverse(), color);
}
/** A closed member along the road: `corners(x)` gives [dy, u] clockwise seen from the negative end with +Z to the
 * right, `looks[i]` the [surface, color] of the side from corner i to the next, or null where it stays open. */
function tube(out, xs, corners, looks) {
  const rings = xs.map((x) => corners(x).map(([dy, u]) => at(x, u, dy)));
  for (let i = 1; i < rings.length; i++)
    looks.forEach((look, k) => {
      if (!look) return;
      const m = (k + 1) % looks.length;
      fan(out, look[0], [rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k]], look[1]);
    });
}
/** A box along the road from station a to b, between offsets u0 and u1 and heights y0 and y1 over the road. */
function block(out, key, a, b, u0, u1, y0, y1, color, options) {
  const ring = (y) => [at(a, u0, y), at(b, u0, y), at(b, u1, y), at(a, u1, y)];
  solid(out, key, [ring(y0), ring(y1)], color, options);
}
/** Straight piece between two knots, clamped outside them. */
const ease = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
/** Middle of the main cables at x: a parabola over the main span, the same curve over the hung side span, a nearly
 * straight stay on Tsing Yi and a short straight piece behind the lower saddles. */
const BEND_Y = (2 * (SADDLE - LOW)) / TOWER ** 2;
export function cable(x) {
  if (Math.abs(x) <= TOWER) return LOW + (SADDLE - LOW) * (x / TOWER) ** 2;
  if (x < BENT) return BENT_Y + ((FRONT_Y - BENT_Y) * (x - BENT)) / (FRONT - BENT);
  const [end, y, load] = x < 0 ? [BENT, BENT_Y, 1] : [EAST, EAST_Y, 0.25],
    span = Math.abs(end) - TOWER,
    t = (Math.abs(x) - TOWER) / span;
  return SADDLE + (y - SADDLE) * t - (BEND_Y / 2) * load * span * span * t * (1 - t);
}
/** Behind the lower saddles the cables open toward the anchorages. */
const cableSide = (s) => (x) => s * (CABLE_Z + 3.3 * ease(-x, -BENT, -FRONT));
/** Pieces of a round rope; `z` is a number or gives the offset at x. */
function rope(out, key, xs, height, z, radius, sides, color) {
  const side = typeof z === 'function' ? z : () => z;
  const rings = xs.map((x, i) => {
    const e = i === xs.length - 1 ? -0.4 : 0.4,
      rise = (height(x + e) - height(x)) / e,
      n = Math.hypot(1, rise);
    return Array.from({ length: sides }, (_, k) => {
      const w = (2 * Math.PI * (k + 0.5)) / sides,
        r = radius * Math.cos(w);
      return [x - (rise / n) * r, height(x) + r / n, side(x) - radius * Math.sin(w)];
    });
  });
  solid(out, key, rings, color, { top: false });
}
/** An upright member of three sides, or a sheet in the far levels. */
function strand(out, key, x, z, y0, y1, r, detail, color) {
  if (y1 - y0 < 0.8) return;
  if (detail < 3) return sheet(out, key, [[x - r, y0, z], [x + r, y0, z], [x + r, y1, z], [x - r, y1, z]], color);
  const ring = (h) => [[x - r, h, z + r * 0.6], [x + r, h, z + r * 0.6], [x, h, z - r]];
  solid(out, key, [ring(y0), ring(y1)], color, { top: false });
}
const lerp = (rows, y, column) => {
  let i = 1;
  while (i < rows.length - 1 && rows[i][0] < y) i++;
  const [a, b] = [rows[i - 1], rows[i]];
  return a[column] + ((b[column] - a[column]) * Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))));
};
/** End faces of a member: convex pieces [dy, u] of its section at station x, looking along `dir`. */
function cap(out, x, dir, pieces, [key, color]) {
  for (const piece of pieces) face(out, key, piece.map(([dy, u]) => at(x, u, dy)), [dir, 0, 0], color);
}

const STEP = [345, 172.5, 72, 36];
/** Where the deck's edges draw in: at the towers' legs and at the pier with the lower saddles. */
const DRAWN = [[-TOWER, 8.2, 14], [TOWER, 8.2, 14], [BENT, 5, 10]];
const nose = (x, detail) => {
  if (detail === 0) return NOSE;
  const keep = Math.min(...DRAWN.map(([c, near, far]) => ease(Math.abs(x - c), near, far)));
  return 15.25 + (NOSE - 15.25) * keep;
};
function stations(a, b, detail) {
  const marks = [a, 0, 796, b];
  if (detail > 0) for (const [c, near, far] of DRAWN) for (const d of [-far, -near, near, far]) marks.push(c + d);
  else marks.push(-TOWER, TOWER);
  const sorted = [...new Set(marks)].filter((x) => x >= a && x <= b).sort((p, q) => p - q);
  const out = [a];
  for (let i = 1; i < sorted.length; i++) out.push(...line(sorted[i - 1], sorted[i], STEP[detail]).slice(1));
  return out;
}

/** The deck: a road on top, light upper slopes to the pointed edges, dark lower slopes and an open slot below. */
function girder(out, detail) {
  const upper = ['steel', FAIRING],
    lower = ['steel', UNDERSLOPE],
    under = ['steel', SOFFIT],
    slot = ['steel', VENT],
    top = ['road', ROAD],
    middle = ['road', VENT];
  const half = (x, s) => {
    const more = spread(x, s),
      tip = nose(x, detail) + more;
    const rows = [[DEPTH, FOOT_Z + more], [NOSE_Y, tip], [0, FLAT + more]];
    return (detail < 2 ? rows : [[DEPTH, 1.6], ...rows, [0, 1.5]]).map(([y, u]) => [y, s * u]);
  };
  const looks = detail < 2 ? [lower, upper, top, upper, lower, under] : [under, lower, upper, top, middle, top, upper, lower, under, slot];
  const section = (x) => [...half(x, -1), ...half(x, 1).reverse()];
  tube(out, stations(S0, S1, detail), section, looks);
  for (const [x, dir] of [[S0, -1], [S1, 1]]) cap(out, x, dir, [section(x).filter((p) => Math.abs(p[1]) > 2)], under);
}

/** Markings, parapets, median, lamps along both edges and the sign gantries. */
function road(out, detail) {
  if (detail === 0) return;
  const xs = stations(S0, S1, detail);
  const flat = (x0, x1, u, w) => fan(out, 'paint', [at(x0, u(x0) + w, 0.05), at(x1, u(x1) + w, 0.05), at(x1, u(x1) - w, 0.05), at(x0, u(x0) - w, 0.05)], LINE);
  const band = (u, y0, y1, color, key = 'steel') => {
    for (let i = 1; i < xs.length; i++) sheet(out, key, [at(xs[i - 1], u(xs[i - 1]), y0), at(xs[i], u(xs[i]), y0), at(xs[i], u(xs[i]), y1), at(xs[i - 1], u(xs[i - 1]), y1)], color);
  };
  const side = (s, back) => (x) => s * (FLAT + spread(x, s) - back);
  if (detail === 1) {
    for (const s of [-1, 1]) band(side(s, 0.05), 0, 1.3, PARAPET);
    return;
  }
  const bar = (u, y, h, d, color) => tube(out, xs, (x) => [[y, u(x) - d], [y + h, u(x) - d], [y + h, u(x) + d], [y, u(x) + d]], Array.from({ length: 4 }, () => ['steel', color]));
  const w = detail === 3 ? 0.09 : 0.15;
  const [dash, gap] = detail === 3 ? [6, 12] : [12, 24];
  for (const s of [-1, 1]) {
    for (const u of [() => s * 2.75, side(s, 1)]) for (let i = 1; i < xs.length; i++) flat(xs[i - 1], xs[i], u, w);
    for (const u of [6.4, 10.1]) for (let x = S0 + 4; x + dash < S1 - 2; x += dash + gap) flat(x, x + dash, () => s * u, w);
    // The edge: a low kerb with rails on posts; the median is a pair of barriers beside the open slot.
    bar(side(s, 0.16), 0, 0.5, 0.15, PARAPET);
    if (detail === 2) {
      band(side(s, 0.16), 0.72, 0.95, PARAPET);
      band(side(s, 0.16), 1.18, 1.4, PARAPET);
    } else for (const [y, h] of [[0.72, 0.13], [1.2, 0.15]]) bar(side(s, 0.16), y, h, 0.07, PARAPET);
    bar(() => s * 1.75, 0, 0.82, 0.16, PARAPET);
    for (let x = S0 + 2.25; x < S1 - 1; x += detail === 3 ? 4.5 : 18) {
      const k = detail === 3 ? 0.09 : 0.2;
      sheet(out, 'steel', [at(x - k, side(s, 0.02)(x), 0.4), at(x + k, side(s, 0.02)(x), 0.4), at(x + k, side(s, 0.02)(x), 1.5), at(x - k, side(s, 0.02)(x), 1.5)], POST);
    }
    // Lamps, every other one on the far side.
    for (let x = S0 + 14; x < S1 - 6; x += detail === 3 ? 36 : 72) {
      if (DRAWN.some(([c]) => Math.abs(x - c) < 6)) continue;
      const r = detail === 3 ? 0.11 : 0.18,
        z = side(s, -0.12)(x);
      const post = (y, k) => [at(x - k, z - k, y), at(x + k, z - k, y), at(x + k, z + k, y), at(x - k, z + k, y)];
      solid(out, 'paint', [post(-0.1, r), post(11.4, r * 0.6)], LAMP, { top: false });
      const arm = (u, y, k, h) => [at(x - k, z - s * u, y - h), at(x + k, z - s * u, y - h), at(x + k, z - s * u, y + h), at(x - k, z - s * u, y + h)];
      solid(out, 'paint', [arm(-0.1, 11.3, r * 0.7, r * 0.6), arm(2.3, 11.6, 0.2, 0.08)], LAMP, { bottom: true });
    }
  }
  for (const x of [-1171, 392]) {
    for (const s of [-1, 1]) for (const d of [-1.4, 1.4]) {
      const foot = (y, k) => [at(x + k - 0.18, side(s, 0.55)(x) - 0.18, y), at(x + k + 0.18, side(s, 0.55)(x) - 0.18, y), at(x + k + 0.18, side(s, 0.55)(x) + 0.18, y), at(x + k - 0.18, side(s, 0.55)(x) + 0.18, y)];
      solid(out, 'paint', [foot(0, d), foot(6.4, d * 0.25)], GANTRY, { top: false });
    }
    block(out, 'paint', x - 0.55, x + 0.55, -14.9, 14.9, 6.3, 7.5, GANTRY, { bottom: true });
    for (const [a, b] of [[-12.6, -8.4], [-7, -2.8], [3.4, 8.2], [9, 13]]) block(out, 'paint', x - 0.72, x + 0.72, a, b, 7.4, 10.2, SIGN, { bottom: true });
  }
}

const PANEL = 18, // between the pairs of ropes
  ROPES = [...Array.from({ length: 19 }, (_, i) => -TOWER - PANEL * (19 - i)), ...Array.from({ length: 76 }, (_, i) => PANEL * (i - 37.5))];
function cables(out, detail) {
  const radius = [1.15, 0.85, 0.62, 0.56][detail],
    sides = [3, 4, 6, 8][detail],
    pace = [230, 98.5, 54, 27][detail];
  for (const s of [-1, 1]) {
    const z = s * CABLE_Z;
    for (const [a, b, step] of [[FRONT - 1, BENT, 80], [BENT, -TOWER, pace], [-TOWER, TOWER, pace], [TOWER, EAST, pace * 1.5]]) rope(out, 'paint', line(a, b, step), cable, cableSide(s), radius, sides, CABLE);
    if (detail === 0) continue;
    ROPES.forEach((x, n) => {
      if (detail === 1 && n % 2) return;
      const [y0, y1] = [deck(x) + (NOSE_Y * (CABLE_Z - FLAT)) / (NOSE - FLAT) - 0.05, cable(x) - radius * 0.7];
      if (detail < 3) return strand(out, 'steel', x, z, y0, y1, [0, 0.24, 0.17][detail], detail, HANGER);
      for (const e of [-0.55, 0.55]) strand(out, 'steel', x + e, z, y0, y1, 0.07, 3, HANGER);
      const rise = (cable(x + 0.3) - cable(x - 0.3)) / 0.6;
      const ring = (d) => [[-0.64, 0.64], [0.64, 0.64], [0.3, -0.95], [-0.3, -0.95]].map(([p, q]) => [x + d, cable(x) + q + d * rise, z + p]);
      solid(out, 'paint', [ring(-0.85), ring(0.85)], CLAMP, { bottom: true });
      abox(out, 'steel', [x - 0.8, y0 - 0.15, z - 0.2], [x + 0.8, y0 + 0.6, z + 0.2], CLAMP);
    });
    if (detail < 3) continue;
    for (let x = TOWER + 16; x < EAST - 20; x += 24) {
      const rise = (cable(x + 0.3) - cable(x - 0.3)) / 0.6;
      const ring = (e) => [[-0.62, 0.62], [0.62, 0.62], [0.62, -0.62], [-0.62, -0.62]].map(([p, q]) => [x + e, cable(x) + q + e * rise, z + p]);
      solid(out, 'paint', [ring(-0.5), ring(0.5)], CLAMP, { bottom: true });
    }
  }
}

/** A leg by height: [y, middle z, half width across, half width along the road]. */
const LEG = [[-3, 20.2, 3.1, 8.9], [58, 18.6, 3, 5.2], [192, 18.02, 3, 4.65], [195, 18, 3.15, 4.9], [198, 18, 3.6, 5.3]];
/** Cross-beams: [underside, top]; the lowest lies just under the deck. */
const BEAMS = [[53, 63.4], [100.5, 111], [145, 153.5], [183.5, 191]];
function tower(out, dir, detail) {
  const X = dir * TOWER;
  const lifts = detail === 0 ? [-3, 58, 198] : detail === 1 ? [-3, 58, 192, 198] : [-3, 15, 36, 58, 80, 102, 124, 146, 168, 192, 195, 198];
  const ring = (y, s) => {
    const [z, w, t] = [1, 2, 3].map((i) => lerp(LEG, detail === 0 && y > 190 ? 192 : y, i)),
      c = detail < 2 ? 0 : 0.9;
    const square = [[-t, -w], [t, -w], [t, w], [-t, w]];
    const points = c === 0 ? square : [[-t + c, -w], [t - c, -w], [t, -w + c], [t, w - c], [t - c, w], [-t + c, w], [-t, w - c], [-t, -w + c]];
    return points.map(([p, q]) => [X + p, y, s * z + q]);
  };
  for (const s of [-1, 1]) {
    for (let i = 1; i < lifts.length; i++) solid(out, 'concrete', [ring(lifts[i - 1], s), ring(lifts[i], s)], i % 2 ? LEG_TONE : LEG_LIGHT, { top: i === lifts.length - 1 });
    hood(out, X, s, detail);
    if (detail < 2) continue;
    // The door from the leg to the deck's edge, and the plinth.
    abox(out, 'concrete', [X - 10.4, -3, s * 20.2 - 4.6], [X + 10.4, dir < 0 ? 4.3 : 8.9, s * 20.2 + 4.6], PIER);
    if (detail < 3) continue;
    if (s > 0) solid(out, 'steel', [[206.2, 0.2], [214.5, 0.09]].map(([y, k]) => [[X - k, y, s * 18 - k], [X + k, y, s * 18 - k], [X + k, y, s * 18 + k], [X - k, y, s * 18 + k]]), LAMP);
  }
  for (const [n, [y0, y1]] of BEAMS.entries()) {
    const slab = (y) => {
      const t = lerp(LEG, y, 3) - 0.7,
        z = lerp(LEG, y, 1) - lerp(LEG, y, 2) + 0.1;
      return [[X - t, y, -z], [X + t, y, -z], [X + t, y, z], [X - t, y, z]];
    };
    solid(out, 'concrete', [slab(y0), slab(y1)], BEAM_TONE, { bottom: true });
    if (detail < 2) continue;
    // The beams widen where they meet the legs.
    const [q] = slab(y0),
      t = X - q[0],
      z = -q[2];
    for (const s of [-1, 1]) {
      for (const e of [-1, 1]) face(out, 'concrete', [[X + e * t, y0, s * z], [X + e * t, y0 - 1.7, s * (z + 0.05)], [X + e * t, y0, s * (z - 1.7)]], [e, 0, 0], BEAM_TONE);
      face(out, 'concrete', [[X - t, y0 - 1.7, s * (z + 0.05)], [X + t, y0 - 1.7, s * (z + 0.05)], [X + t, y0, s * (z - 1.7)], [X - t, y0, s * (z - 1.7)]], [0, -1, -s], BEAM_TONE);
    }
    if (detail < 3 || n === 0) continue;
    const [p] = slab(y1);
    for (const e of [-1, 1]) for (const h of [0.55, 1.08]) abox(out, 'steel', [X + e * (X - p[0] - 0.25) - 0.04, y1 + h, p[2]], [X + e * (X - p[0] - 0.25) + 0.04, y1 + h + 0.08, -p[2]], LAMP);
  }
}

/** The metal hood over a saddle: an arch across the cable that is longest at half height, open toward both spans. */
function hood(out, X, s, detail) {
  const z = s * CABLE_Z;
  const arch = [[-3.55, 198, 5.3], [-3.85, 200.4, 6.8], [-3.7, 202.8, 7.9], [-2.75, 204.9, 7.6], [-1.1, 206.1, 6.6], [1.1, 206.1, 6.6], [2.75, 204.9, 7.6], [3.7, 202.8, 7.9], [3.85, 200.4, 6.8], [3.55, 198, 5.3]];
  const rows = detail === 0 ? [arch[0], arch[2], arch[4], arch[5], arch[7], arch[9]] : detail === 1 ? [0, 2, 3, 4, 5, 6, 7, 9].map((i) => arch[i]) : arch;
  const p = ([u, y, l], e) => [X + e * l, y, z + u];
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]];
    const dir = [0, (a[1] + b[1]) / 2 - 201, (a[0] + b[0]) / 2];
    face(out, 'steel', [p(a, -1), p(a, 1), p(b, 1), p(b, -1)], dir, HOOD);
    if (detail > 1) for (const e of [-1, 1]) face(out, 'steel', [p(a, e), p(b, e), [X + e * 4.6, b[1] - (b[1] > 205 ? 0.25 : 0), z + b[0] * 0.95], [X + e * 4.6, a[1] - (a[1] > 205 ? 0.25 : 0), z + a[0] * 0.95]], dir.map((v) => -v), HOOD_DARK);
  }
  // The dark inside, set back under the rim.
  for (const e of [-1, 1]) face(out, 'steel', rows.map(([u, y, l]) => [X + e * (detail > 1 ? 4.6 : l * 0.72), y - (y > 205 ? 0.25 : 0), z + u * 0.95]), [e, 0, 0], HOOD_DARK);
}

/** The piers, the abutment on Ma Wan and the four anchorages. */
function shores(out, detail) {
  const post = (key, x, z, along, across, y0, y1, color) => {
    const c = detail < 2 ? 0 : 0.5;
    const points = c === 0 ? [[-along, -across], [along, -across], [along, across], [-along, across]] : [[-along + c, -across], [along - c, -across], [along, -across + c], [along, across - c], [along - c, across], [-along + c, across], [-along, across - c], [-along, -across + c]];
    solid(out, key, [y0, y1].map((y) => points.map(([p, q]) => [x + p, y, z + q])), color);
  };
  // The pier with the lower saddles.
  for (const s of [-1, 1]) {
    post('concrete', BENT, s * 18.05, 3.7, 2.6, -3, deck(BENT) - 3.7, PIER);
    if (detail > 0) solid(out, 'steel', [[62.7, 2.6, 1.3], [66.6, 1.9, 1.25], [68.3, 1.1, 1.05]].map(([y, a, b]) => [[BENT - a, y, s * CABLE_Z - b], [BENT + a, y, s * CABLE_Z - b], [BENT + a, y, s * CABLE_Z + b], [BENT - a, y, s * CABLE_Z + b]]), CLAMP);
  }
  abox(out, 'concrete', [BENT - 2.7, 45.6, -15.7], [BENT + 2.7, 53.4, 15.7], BEAM_TONE);
  if (detail > 1) for (const s of [-1, 1]) abox(out, 'concrete', [BENT - 1.4, 53.3, s * 9.5 - 1.6], [BENT + 1.4, deck(BENT) + DEPTH + 0.2, s * 9.5 + 1.6], PIER);
  // The piers under the deck, in pairs.
  for (const [x, foot] of [[-1125, 6], [761.5, 5], [833.5, 8]]) for (const s of [-1, 1]) post('concrete', x, s * (9.4 + spread(x, s) * 0.6), 2.2, 3.5, foot, deck(x) + DEPTH + 0.15, PIER);
  // The abutment on Ma Wan: a tall block with upright ribs, its walls as high as the parapets.
  const [a, b] = [S0 - 5, -1179.5];
  abox(out, 'concrete', [a, 5, -21], [b, deck(S0) - 0.3, 21], BLOCK);
  for (const s of [-1, 1]) solid(out, 'concrete', [deck(S0) - 0.35, deck(S0) + 1.7].map((y) => [[S0 + 0.1, y, s * 15.1], [b, y, s * 15.1], [b, y, s * 21], [S0 + 0.1, y, s * 21]]), BLOCK);
  if (detail > 1) {
    for (let u = -18.9; u < 19; u += 4.2) abox(out, 'concrete', [b - 0.05, 5, u - 0.55], [b + 0.16, deck(S0) - 8.2, u + 0.55], BLOCK_RIB);
    for (const s of [-1, 1]) for (let x = a + 2.2; x < b - 1; x += 4.05) abox(out, 'concrete', [x - 0.55, 5, s * 21.05 - 0.13], [x + 0.55, deck(S0) - 0.6, s * 21.05 + 0.13], BLOCK_RIB);
  }
  // The anchorages: pale wedges on Ma Wan, housings in the hillside on Tsing Yi.
  for (const s of [-1, 1]) {
    const wall = (z) => [[-1117.6, 5, s * z], [FRONT - 0.4, FRONT_Y + 3.2, s * z], [-1198, 16, s * z], [-1198, 5, s * z]];
    solid(out, 'concrete', [wall(18.7), wall(24.1)], WEDGE, { bottom: true });
    const house = (z) => [[EAST - 9, 40, s * z], [EAST - 6, EAST_Y + 3.4, s * z], [EAST + 24, EAST_Y - 1, s * z], [EAST + 24, 40, s * z]];
    solid(out, 'concrete', [house(15.9), house(20.6)], BLOCK, { bottom: true });
    if (detail < 3) continue;
    // Railing on the wedge and the clamp where the cable goes in.
    const top = (x) => FRONT_Y + 3.2 + ((16 - FRONT_Y - 3.2) * (x - FRONT + 0.4)) / (-1198 - FRONT + 0.4);
    for (const z of [18.9, 23.9]) {
      for (const h of [0.55, 1.05]) sheet(out, 'steel', [[-1122.4, top(-1122.4) + h, s * z], [-1178, top(-1178) + h, s * z], [-1178, top(-1178) + h + 0.08, s * z], [-1122.4, top(-1122.4) + h + 0.08, s * z]], LAMP);
      for (let x = -1122.4; x > -1179; x -= 3.09) sheet(out, 'steel', [[x - 0.05, top(x), s * z], [x + 0.05, top(x), s * z], [x + 0.05, top(x) + 1.13, s * z], [x - 0.05, top(x) + 1.13, s * z]], LAMP);
    }
    const c = (x, r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([p, q]) => [x, cable(x) + q, cableSide(s)(x) + p]);
    solid(out, 'steel', [c(-1121.5, 1.7), c(-1117.4, 1.15)], CLAMP);
  }
}

function build(out, detail) {
  girder(out, detail);
  road(out, detail);
  cables(out, detail);
  for (const dir of [-1, 1]) tower(out, dir, detail);
  shores(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: Object.keys(surfaces) });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
