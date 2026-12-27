/**
 * General Rafael Urdaneta Bridge, Lake Maracaibo (Riccardo Morandi, 1957-1962): 8.7 km of reinforced and prestressed concrete
 * between Maracaibo and Punta Iguana, one of the first great cable-stayed bridges. Six towers stand 235 m apart, each two
 * A-frames beside the road, 92.5 m high, with crossing struts between them that carry the road 50 m above the lake. Spans of
 * 85 m on V-shaped piers lead up from both sides; the eastern 4.3 km runs low over the water on frames of four columns.
 *
 * Frame: +X along the bridge from Maracaibo to the east, +Z south, Y above sea level. The map's road is straight, so its middle
 * is z = 0. Metres are Web Mercator metres at the anchor, as the World draws them. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
};
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  gableRoof,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const LIGHT = rgb('c9bfa9'),
  STRUT = rgb('b5aa95'),
  SIDE = rgb('b3ac9d'),
  UNDER = rgb('958d7f'),
  KERB = rgb('c6c0b1'),
  CAP = rgb('b9aa90'),
  WET = rgb('7a6d5b');
const ASPHALT = rgb('5f5f5e'),
  MEDIAN = rgb('9fae9c'),
  LINE = rgb('dcdad2');
const RAIL = rgb('b4b9b6'),
  CABLE = rgb('cfcdc4'),
  WHITE = rgb('e4e1d7'),
  POLE = rgb('c3c7c6'),
  SIGN = rgb('3f6b57');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const lerp = (a, b, t) => a + (b - a) * t;

/** Ends of the mapped bridge, and the middles of the piers: the towers stand where the map has them, the rest follows the spans. */
export const WEST = -4149,
  EAST = 4149;
const TOWERS = range(6).map((i) => -2529.4 + 235 * i);
const VEES = [...range(16).map((i) => -3964.4 + 85 * i), ...range(12).map((i) => -1194.4 + 85 * i)];
const SHORE = [-4123.4, -4076.8, -4030.2];
const EASTERN = range(98).map((i) => -193.6 + 0.99692 * (i < 78 ? 46.6 * i : 46.6 * 77 + 36.6 * (i - 77)));

const TOP = 50.4,
  LOW = 5.8,
  UP = 0.0262,
  DOWN = 0.0245;
const UPPER = WEST + (TOP - 13.2) / UP,
  FALL = -1150,
  FLAT = FALL + (TOP - LOW) / DOWN;
/** Height of the road: up from Maracaibo, level over the six towers, down to the low eastern part; rounded over 300 m. */
export function deck(x) {
  const h = 150;
  if (x < UPPER - h) return 13.2 + UP * (x - WEST);
  if (x < UPPER + h) return TOP - (UP * (UPPER + h - x) ** 2) / (4 * h);
  if (x < FALL - h) return TOP;
  if (x < FALL + h) return TOP - (DOWN * (x - FALL + h) ** 2) / (4 * h);
  if (x < FLAT - h) return TOP - DOWN * (x - FALL);
  if (x < FLAT + h) return LOW + (DOWN * (FLAT + h - x) ** 2) / (4 * h);
  return x > 4049 ? LOW - 0.002 * (x - 4049) : LOW;
}

/** A four-sided face turned towards the direction n. */
function face(out, slot, a, b, c, d, color, n) {
  const u = b.map((v, i) => v - a[i]),
    w = d.map((v, i) => v - a[i]);
  const s = (u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2];
  if (s >= 0) quad4(out, slot, a, b, c, d, color);
  else quad4(out, slot, d, c, b, a, color);
}
/** A leaning column between two level rectangles [x, z, y, half length, half width]. */
function pole(out, slot, p, q, color, { shade = color, top = false, bottom = false } = {}) {
  const ring = ([x, z, y, a, b]) => [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b]];
  const [l, h] = [ring(p), ring(q)];
  const N = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
  range(4).forEach((i) => {
    const j = (i + 1) % 4;
    face(out, slot, l[i], l[j], h[j], h[i], i % 2 ? shade : color, N[i]);
  });
  if (top) face(out, slot, ...h, color, [0, 1, 0]);
  if (bottom) face(out, slot, ...l, shade, [0, -1, 0]);
}
/** The same with three sides, for the skyline. */
function post(out, x, y0, y1, a, b, color, z = 0, x1 = x, z1 = z) {
  const at = (X, Z, y) => [[X + a, y, Z], [X - a, y, Z - b], [X - a, y, Z + b]];
  const [l, h] = [at(x, z, y0), at(x1, z1, y1)];
  const N = [[1, 0, -1], [-1, 0, 0], [1, 0, 1]];
  range(3).forEach((i) => {
    const j = (i + 1) % 3;
    face(out, 'concrete', l[i], l[j], h[j], h[i], color, N[i]);
  });
}

/** Stations where the girder is cut: [x, depth under the road]. */
function cuts(detail) {
  const list = [[WEST, 2.4], [EAST, 2.2]];
  const bends = [-3400, -2880, -2800, -2730, -2660, -2580, -1300, -1225, -1150, -1075, -1000, -500, 520, 600, 670, 745, 820, 2400, 4049];
  if (detail === 0) return [WEST, ...bends.filter((_, i) => i !== 0 && i !== 2 && i !== 4 && i !== 7 && i !== 9 && i !== 13 && i !== 15), EAST].map((x) => [x, x > -1000 ? 2.8 : 4]);
  for (const p of VEES) list.push(...(detail === 1 ? [[p - 19.2, 2.5], [p, 4.8], [p + 19.2, 2.5]] : [[p - 19.2, 2.5], [p - 10.8, 4.3], [p + 10.8, 4.3], [p + 19.2, 2.5]]));
  for (const t of TOWERS) list.push([t - 94.55, 2.5], [t - 94.5, 5], [t + 94.5, 5], [t + 94.55, 2.5]);
  for (const x of bends.slice(11)) list.push([x, 2.5]);
  if (detail === 3) for (const x of EASTERN) if (x < 900) list.push([x, 2.5]);
  return list.sort((a, b) => a[0] - b[0]);
}

/** Road, kerbs, girder and railings. */
function girder(out, detail) {
  const list = cuts(detail);
  /** A band along the bridge between two points [z, height over the road] of the cross-section, turned towards n. */
  const band = (a, b, slot, color, n) =>
    list.slice(1).forEach(([x1, d1], i) => {
      const [x0, d0] = list[i],
        [y0, y1] = [deck(x0), deck(x1)];
      const p = (f, x, y, d) => {
        const [z, h] = typeof f === 'function' ? f(d) : f;
        return [x, y + h, z];
      };
      if (x1 - x0 < 0.1 && n[1] !== 0) return;
      face(out, slot, p(a, x0, y0, d0), p(a, x1, y1, d1), p(b, x1, y1, d1), p(b, x0, y0, d0), color, n);
    });
  const foot = (s, z) => (d) => [s * z, -d];
  const over = [0, 1, 0],
    down = [0, -1, 0];
  if (detail < 2) {
    band([-8.7, 0.3], [8.7, 0.3], 'road', ASPHALT, over);
    for (const s of [-1, 1]) band([s * 8.7, 0.3], foot(s, 7.2), 'concrete', SIDE, [0, 0, s]);
    band(foot(-1, 7.2), foot(1, 7.2), 'concrete', UNDER, down);
    return;
  }
  for (const s of [-1, 1]) {
    const side = [0, 0, s];
    band([s * 0.6, 0], [s * 7.85, 0], 'road', ASPHALT, over);
    if (detail === 3) band([s * 7.85, 0], [s * 7.85, 0.3], 'concrete', KERB, [0, 0, -s]);
    band([s * 7.85, 0.3], [s * 8.7, 0.3], 'concrete', KERB, over);
    band([s * 8.7, 0.3], [s * 8.7, -0.7], 'concrete', KERB, side);
    if (detail === 3) band([s * 8.7, -0.7], [s * 7, -1], 'concrete', UNDER, down);
    band(detail === 3 ? [s * 7, -1] : [s * 8.7, -0.7], foot(s, 6.8), 'concrete', SIDE, side);
    if (detail === 3) {
      band([s * 0.6, 0], [s * 0.6, 0.22], 'concrete', KERB, side);
      band([s * 0.42, 0.52], [s * 0.42, 0.86], 'steel', RAIL, side);
      for (const h of [0.68, 1.12]) for (const n of [-1, 1]) band([s * 8.42 + n * 0.05, h], [s * 8.42 + n * 0.05, h + 0.14], 'steel', RAIL, [0, 0, n]);
      for (const z of [1.05, 7.3]) band([s * z - 0.09, 0.03], [s * z + 0.09, 0.03], 'road', LINE, over);
    } else {
      band([s * 8.45, 0.62], [s * 8.45, 1.2], 'steel', RAIL, side);
    }
  }
  band([-0.6, detail === 3 ? 0.22 : 0.05], [0.6, detail === 3 ? 0.22 : 0.05], 'concrete', MEDIAN, over);
  band(foot(-1, 6.8), foot(1, 6.8), 'concrete', UNDER, down);
}

/** Pier base: a plinth like a boat, with raised ends, out of the water. */
function plinth(out, p, a, b, top, detail) {
  const deep = -5;
  if (detail < 2) {
    pole(out, 'concrete', [p, 0, deep, a, b], [p, 0, top, a, b], CAP, { top: true });
    return;
  }
  // Along the long side: the ends rise a little.
  const prof = [[-1, top + 0.9], [-0.66, top], [0.66, top], [1, top + 0.9]];
  const P = (u, w, y) => [p + u * a, y, w * b];
  prof.slice(1).forEach(([v1, y1], i) => {
    const [v0, y0] = prof[i];
    for (const s of [-1, 1]) {
      face(out, 'concrete', P(v0, s * 1.03, 1.1), P(v1, s * 1.03, 1.1), P(v1, s, y1), P(v0, s, y0), CAP, [0, 0, s]);
      if (detail === 3) face(out, 'concrete', P(v0, s * 1.04, deep), P(v1, s * 1.04, deep), P(v1, s * 1.03, 1.1), P(v0, s * 1.03, 1.1), WET, [0, 0, s]);
    }
    face(out, 'concrete', P(v0, -1, y0), P(v1, -1, y1), P(v1, 1, y1), P(v0, 1, y0), CAP, [0, 1, 0]);
  });
  if (detail === 2) for (const s of [-1, 1]) face(out, 'concrete', P(-1, s * 1.03, deep), P(1, s * 1.03, deep), P(1, s * 1.03, 1.1), P(-1, s * 1.03, 1.1), WET, [0, 0, s]);
  for (const s of [-1, 1]) {
    face(out, 'concrete', P(s, -1.03, 1.1), P(s, 1.03, 1.1), P(s, 1, top + 0.9), P(s, -1, top + 0.9), CAP, [s, 0, 0]);
    face(out, 'concrete', P(s, -1.04, deep), P(s, 1.04, deep), P(s, 1.03, 1.1), P(s, -1.03, 1.1), WET, [s, 0, 0]);
  }
}

/** A pier of the 85 m spans: two leaning rows of four struts, on legs of their own where the road is high. */
function vee(out, p, detail) {
  const y = deck(p) - 4.3,
    cap = 4.4;
  let low = y - 20;
  if (low < cap + 7) low = cap;
  const u = 3 + 7.4 * Math.min(1, (y - low) / 20) ** 0.5;
  if (detail === 0) {
    post(out, p, -5, deck(p) - 1, 5.5, 7.8, STRUT);
    return;
  }
  if (detail > 1 || low === cap) plinth(out, p, 8, 10.4, cap, detail === 3 ? 3 : 1);
  const rows = detail === 1 ? [[0, 8]] : [-7.4, -2.5, 2.5, 7.4].map((z) => [z, 0.7]);
  for (const s of [-1, 1]) for (const [z, w] of rows) {
    pole(out, 'concrete', [p + s * 2.9, z, low - (low > cap ? 0.1 : 0), 0.85, w], [p + s * u, z, y + 0.1, 0.8, w], LIGHT, { shade: STRUT });
    if (low > cap && detail > 1) pole(out, 'concrete', [p + s * 5.7, z, cap - 0.1, 0.8, w], [p + s * 3.1, z, low - 3.1, 0.85, w], LIGHT, { shade: STRUT });
  }
  if (low > cap) {
    if (detail > 1) pole(out, 'concrete', [p, 0, low - 3.2, 4.3, 8.4], [p, 0, low, 4.1, 8.4], LIGHT, { top: true, bottom: true });
    else pole(out, 'concrete', [p, 0, -5, 7, 8.6], [p, 0, low, 3.8, 8], STRUT);
  }
}

/** A frame of four columns with a beam across, for the short spans. */
function frame(out, x, detail, foot = -5) {
  const top = deck(x) - 2.5;
  if (detail === 0) {
    post(out, x, foot, top + 1, 1.2, 7.6, STRUT);
    return;
  }
  if (detail === 1) {
    post(out, x, foot, top + 0.1, 1, 7.6, STRUT);
    return;
  }
  const high = top > 14,
    low = top < 7;
  const base = foot < 0 && !low ? 1.7 : foot;
  for (const z of [-6.9, -2.3, 2.3, 6.9]) {
    if (detail === 2) post(out, x, base - 0.1, top - 1.2, 0.8, 0.8, LIGHT, z);
    else pole(out, 'concrete', [x, z, base - 0.1, 0.75, 0.75], [x, z, top - 1.2, 0.7, 0.7], LIGHT, { shade: STRUT });
  }
  pole(out, 'concrete', [x, 0, top - 1.3, 1.1, 8.1], [x, 0, top + 0.05, 1.1, 8.1], LIGHT, { bottom: detail === 3 });
  if (high) pole(out, 'concrete', [x, 0, top * 0.5, 0.9, 7.9], [x, 0, top * 0.5 + 1.4, 0.9, 7.9], LIGHT, { top: true, bottom: true });
  if (foot < 0 && !low) pole(out, 'concrete', [x, 0, foot, 2.3, 8.6], [x, 0, base, 2.2, 8.5], detail === 3 ? CAP : WET, { top: true });
}

const LEG = (y) => (y - 5) / 85.6;
/** Middle of a leg of the A-frames at the height y: [along the bridge, across]. */
const leg = (y) => [lerp(14.6, 1.35, LEG(y)), lerp(15.6, 8.9, LEG(y))];

/** A tower: two A-frames that lean together, struts that cross under the road, and the stays. */
function tower(out, p, detail) {
  const base = 5,
    y = deck(p);
  if (detail === 0) {
    pole(out, 'concrete', [p, 0, -5, 17.85, 21.75], [p, 0, base, 17.85, 21.75], CAP, { top: true });
    for (const s of [-1, 1]) for (const e of [-1, 1]) post(out, p + s * 14.4, base, 92, 2, 1.9, LIGHT, e * 15.6, p + s * 0.6, e * 8.9);
    face(out, 'concrete', [p, 86, -8], [p, 86, 8], [p, 91, 8], [p, 91, -8], LIGHT, [1, 0, 0]);
    pole(out, 'concrete', [p, 0, base, 11, 6.8], [p, 0, y - 3, 17, 6.8], STRUT);
  } else {
    plinth(out, p, 17.85, 21.75, base, detail);
    for (const s of [-1, 1]) for (const e of [-1, 1]) {
      const [u0, w0] = leg(base),
        [u1, w1] = leg(90.6);
      pole(out, 'concrete', [p + s * u0, e * w0, base - 0.1, 1.85, 1.9], [p + s * u1, e * w1, 90.6, 1.35, 1.5], LIGHT, { shade: STRUT });
      if (detail === 1) continue;
      for (const z of [-4.45, 4.45]) if (e > 0) {
        pole(out, 'concrete', [p + s * 1.4, z, base - 0.1, 1, 3], [p + s * 20.6, z, y - 4.95, 1.15, 3], STRUT, { shade: LIGHT });
        pole(out, 'concrete', [p + s * 11.3, z, base - 0.1, 1.05, 3], [p + s * 5.8, z, y - 4.95, 1.05, 3], STRUT, { shade: LIGHT });
      }
    }
    if (detail === 1) for (const s of [-1, 1]) {
      pole(out, 'concrete', [p + s * 1.4, 0, base, 1, 7.4], [p + s * 20.6, 0, y - 4.95, 1.15, 7.4], STRUT);
      pole(out, 'concrete', [p + s * 11.3, 0, base, 1.05, 7.4], [p + s * 5.8, 0, y - 4.95, 1.05, 7.4], STRUT);
    }
    // Beams between the frames, at the top and under the road.
    pole(out, 'concrete', [p, 0, 86.3, 1.3, 8.2], [p, 0, 90.6, 1.3, 8.2], LIGHT, { top: true, bottom: true });
    const [u, w] = leg(41.8);
    if (detail > 1) for (const s of [-1, 1]) pole(out, 'concrete', [p + s * u, 0, 39.6, 1.25, w - 1], [p + s * u, 0, 44.2, 1.25, w - 1], LIGHT, { top: true, bottom: true });
    for (const e of [-1, 1]) {
      pole(out, 'concrete', [p, e * 8.9, 90.5, 2.8, 1.65], [p, e * 8.9, 91.5, 2.8, 1.65], LIGHT, { bottom: detail > 1, top: detail === 1 });
      if (detail > 1) gableRoof(out, 'steel', [p - 3, e * 8.9], [p + 3, e * 8.9], 3.4, 91.45, 92.5, WHITE, { overhang: 0.3, endSlot: 'steel', endColor: WHITE });
    }
    if (detail === 3) {
      for (const s of [-1, 1]) for (const [z, h] of [[0, 1.05], [0, 0.55]]) beam(out, 'steel', [p + s * 1.2, 90.6 + h, z - 6.9], [p + s * 1.2, 90.6 + h, z + 6.9], 0.07, 0.07, WHITE);
      for (const s of [-1, 1]) for (const k of range(7)) beam(out, 'steel', [p + s * 1.2, 90.5, -6.6 + 2.2 * k], [p + s * 1.2, 91.7, -6.6 + 2.2 * k], 0.07, 0.07, WHITE);
      // Joints of the leg's lifts.
      for (const h of [16, 27, 38, 60, 71]) for (const s of [-1, 1]) for (const e of [-1, 1]) {
        const [a, b] = leg(h),
          t = LEG(h);
        pole(out, 'concrete', [p + s * a, e * b, h - 0.12, lerp(1.85, 1.35, t) + 0.03, lerp(1.9, 1.5, t) + 0.03], [p + s * a, e * b, h + 0.12, lerp(1.85, 1.35, t) + 0.03, lerp(1.9, 1.5, t) + 0.03], UNDER);
      }
    }
  }
  stays(out, p, y, detail);
}
function stays(out, p, y, detail) {
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    const head = [p + s * 1.9, 90.9, e * 8.9],
      end = [p + s * 77.5, y - 0.4, e * 10.7];
    if (detail === 0) {
      face(out, 'steel', [head[0], head[1] - 0.6, head[2]], [head[0], head[1] + 0.6, head[2]], [end[0], end[1] + 0.6, end[2]], [end[0], end[1] - 0.6, end[2]], CABLE, [0, 0, e]);
      continue;
    }
    if (detail < 3) beam(out, 'steel', head, end, detail === 1 ? 1 : 0.9, 0.5, CABLE);
    else for (const i of range(4)) for (const j of [-1, 1]) beam(out, 'steel', [head[0], head[1] + j * 0.16, head[2] + (i - 1.5) * 0.4], [end[0] + j * 0.5, end[1], end[2] + (i - 1.5) * 0.62], 0.15, 0.15, CABLE);
    if (detail === 1) continue;
    // The cross-girder to which the stays are tied, standing out beside the road.
    const [z0, z1] = [8.6, 12.4].map((v) => v * e);
    const q = (u, h, z) => [p + s * u, y + h, z];
    const ring = (z, k) => [q(75.6, -4.2 * k, z), q(77.6, -4.6 * k, z), q(80, 0.1, z), q(77.9, 1.1, z)];
    const [m, n] = [ring(z0, 1), ring(z1, 0.8)];
    const N = [[-s * 0.3, -1, 0], [s, -0.3, 0], [s * 0.2, 1, 0], [-s, 0.3, 0]];
    range(4).forEach((i) => {
      const k = (i + 1) % 4;
      face(out, 'steel', m[i], m[k], n[k], n[i], WHITE, N[i]);
    });
    face(out, 'steel', ...n, WHITE, [0, 0, e]);
  }
}

/** Lamp posts in turn on both sides, railing posts, lane marks, joints and the sign gantry on the eastern slope. */
function fittings(out, detail) {
  for (const i of range(184)) {
    const x = WEST + 24 + i * 45,
      e = i % 2 ? 1 : -1,
      y = deck(x) + 0.3;
    if (TOWERS.some((t) => Math.abs(x - t) < 6)) continue;
    if (detail === 2) {
      face(out, 'steel', [x - 0.13, y, e * 8.1], [x + 0.13, y, e * 8.1], [x + 0.13, y + 9, e * 8.1], [x - 0.13, y + 9, e * 8.1], POLE, [0, 0, 1]);
      continue;
    }
    beam(out, 'steel', [x, y, e * 8.1], [x, y + 8.4, e * 8.1], 0.17, 0.17, POLE);
    beam(out, 'steel', [x, y + 8.4, e * 8.1], [x, y + 9.3, e * 7.1], 0.12, 0.12, POLE);
    beam(out, 'steel', [x, y + 9.3, e * 7.1], [x, y + 9.4, e * 5.5], 0.24, 0.13, POLE);
  }
  const g = -870,
    y = deck(g);
  for (const e of [-1, 1]) pole(out, 'steel', [g, e * 8.95, y - 0.6, 0.25, 0.25], [g, e * 8.95, y + 7.2, 0.25, 0.25], POLE);
  pole(out, 'steel', [g, 0, y + 6.4, 0.35, 9.2], [g, 0, y + 7.2, 0.35, 9.2], POLE, { top: true, bottom: true });
  pole(out, 'steel', [g - 0.5, 4, y + 5.4, 0.08, 2.6], [g - 0.5, 4, y + 7.4, 0.08, 2.6], SIGN, { top: true, bottom: true });
  if (detail === 2) return;
  for (const i of range(Math.floor((EAST - WEST) / 14) - 1)) for (const e of [-1, 1]) {
    const x = WEST + 7 + i * 14,
      h = deck(x) + 0.3;
    face(out, 'concrete', [x - 0.14, h, e * 8.5], [x + 0.14, h, e * 8.5], [x + 0.14, h + 0.98, e * 8.5], [x - 0.14, h + 0.98, e * 8.5], KERB, [0, 0, e]);
    const a = deck(x - 1.6) + 0.03,
      b = deck(x + 1.6) + 0.03;
    face(out, 'road', [x - 1.6, a, e * 4.1], [x + 1.6, b, e * 4.1], [x + 1.6, b, e * 4.25], [x - 1.6, a, e * 4.25], LINE, [0, 1, 0]);
  }
  // Joints at both ends of the hung-in beams between the towers.
  for (const t of TOWERS) for (const s of [-1, 1]) {
    const x = t + s * 94.7,
      q = deck(x);
    face(out, 'road', [x - 0.2, q + 0.025, -7.8], [x + 0.2, q + 0.025, -7.8], [x + 0.2, q + 0.025, 7.8], [x - 0.2, q + 0.025, 7.8], UNDER, [0, 1, 0]);
  }
}

function build(out, detail) {
  girder(out, detail);
  for (const t of TOWERS) tower(out, t, detail);
  for (const p of VEES) vee(out, p, detail);
  for (const x of SHORE) if (detail) frame(out, x, detail, x < -4050 ? 1 : 0);
  EASTERN.forEach((x, i) => {
    if (detail > 0 || i % 9 === 1) frame(out, x, detail);
  });
  if (detail) for (const [x, y] of [[WEST + 1.6, 1], [EAST - 1.6, -5]]) pole(out, 'concrete', [x, 0, y, 1.6, 9], [x, 0, deck(x) - 0.8, 1.6, 9], SIDE);
  if (detail) for (const [x, s] of [[WEST, -1], [EAST, 1]]) face(out, 'concrete', [x, deck(x) - 2.4, -8.7], [x, deck(x) - 2.4, 8.7], [x, deck(x) - 0.03, 8.7], [x, deck(x) - 0.03, -8.7], SIDE, [s, 0, 0]);
  if (detail > 1) fittings(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['concrete', 'road', 'steel'], GROUND = [];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: GROUND }), { over: OVER });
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

