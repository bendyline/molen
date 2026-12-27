/**
 * Oracle Park, San Francisco (HOK Sport, 2000): the Giants' ballpark on McCovey Cove, a horseshoe of dark green steel stands behind brick
 * fronts with two copper-roofed clock towers, the arcaded right field wall with its public walk along the water, and the scoreboard between
 * two light towers over the bleachers.
 *
 * Frame (footprint.json): +X runs north-east along King Street, +Z south-east to the water; home plate is at (-56, -19). Y = 0 is 3.4 m above
 * sea level and the pitch lies level with the streets. Plan and heights are read from the public lidar survey of 2023.
 * The stands follow five lines (field wall, back of the lower deck, front of the upper deck, front and back of the canopy), given at
 * matching stations from left field round home plate to right field.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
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
/** Four corners that need not lie in one plane. */
function warp(out, slot, [a, b, c, d], dir, color) {
  const v = [b, c, d].map((p) => p.map((x, i) => x - a[i]));
  const same = (p, q) => Math.hypot(...p.map((x, i) => x - q[i])) < 1e-3;
  if (same(a, b)) return face(out, slot, [b, c, d], dir, color);
  if (same(c, d)) return face(out, slot, [a, b, c], dir, color);
  if (same(b, c)) return face(out, slot, [a, b, d], dir, color);
  if (same(d, a)) return face(out, slot, [a, b, c], dir, color);
  const det = v[0][0] * (v[1][1] * v[2][2] - v[1][2] * v[2][1]) - v[0][1] * (v[1][0] * v[2][2] - v[1][2] * v[2][0]) + v[0][2] * (v[1][0] * v[2][1] - v[1][1] * v[2][0]);
  if (Math.abs(det) < 2e-3) return face(out, slot, [a, b, c, d], dir, color);
  face(out, slot, [a, b, c], dir, color);
  face(out, slot, [a, c, d], dir, color);
}
/** A color taken down or up. */
const dim = (c, f) => c.map((v, i) => (i < 3 ? v * f : v));
/** An open-ended bar of `n` sides from a to b. */
function bar(out, slot, a, b, w, color, n = 4) {
  const v = b.map((x, i) => x - a[i]),
    l = Math.hypot(...v);
  if (l < 1e-6) return;
  const t = v.map((x) => x / l),
    r = Math.abs(t[1]) < 0.95 ? [t[2], 0, -t[0]] : [1, 0, 0],
    k = Math.hypot(...r),
    s = r.map((x) => x / k),
    q = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const h = w / 2 / Math.cos(Math.PI / n);
  const R = (c, i) => {
    const e = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((x, j) => x + (s[j] * Math.cos(e) + q[j] * Math.sin(e)) * h);
  };
  for (const i of range(n)) quad4(out, slot, R(a, i), R(a, i + 1), R(b, i + 1), R(b, i), color);
}
/** An upright prism over a ring, from y to Y. */
const mass = (out, slot, ring, y, Y, color, { roof = color, roofSlot = slot, top = true, bottom = false } = {}) => extrude(out, slot, ring, y, Y, color, { topSlot: roofSlot, topColor: roof, top, bottom });
/** The outward direction of a wall. */
const look = (F) => [F.normal[0], 0, F.normal[1]];
/** A flat rectangle on a wall. */
const plate = (out, slot, F, a, b, y, Y, d, color) => face(out, slot, [F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d)], look(F), color);
/** An arched opening's outline on a wall, [u, y], from its left foot over the head to its right foot; `rise` 0 is flat. */
function head(u, half, low, spring, rise, n) {
  const p = [[u - half, low], [u - half, spring]];
  if (rise > 0) for (let i = 1; i < n; i++) { const a = Math.PI * (1 - i / n); p.push([u + half * Math.cos(a), spring + rise * Math.sin(a)]); }
  p.push([u + half, spring], [u + half, low]);
  return p;
}
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333',
};
/** Writes `text` through map(u, v) → point, u centered, v up from 0; `size` the letters' height. */
function write(out, slot, map, text, size, color, dir, { weight = 0.17, gap = 1.1 + weight * 6, narrow = 1 } = {}) {
  const k = (size / 6) * narrow,
    r = size / 6,
    adv = 4 * k + gap * r,
    w = (size * weight) / 2,
    width = (c) => (c === ' ' ? 0.55 : c === 'I' || c === '.' || c === '1' ? 0.62 : 1) * adv;
  let u = -([...text].reduce((s, c) => s + width(c), 0) - gap * r) / 2;
  for (const c of text) {
    const thin = c === 'I' || c === '.' || c === '1' ? 1 : 0;
    for (const s of (GLYPH[c] ?? '').split(' ').filter(Boolean)) {
      const [a, b, e, f] = [...s].map(Number),
        [x0, y0, x1, y1] = [u + (a - thin) * k, b * r, u + (e - thin) * k, f * r],
        l = Math.hypot(x1 - x0, y1 - y0),
        [tx, ty] = [((x1 - x0) / l) * w, ((y1 - y0) / l) * w];
      const q = [[x0 - tx - ty, y0 - ty + tx], [x0 - tx + ty, y0 - ty - tx], [x1 + tx + ty, y1 + ty - tx], [x1 + tx - ty, y1 + ty + tx]];
      face(out, slot, q.map(([x, y]) => map(x, y + w)), dir, color);
    }
    u += width(c);
  }
}
/** Writes on a wall. */
const sign = (out, slot, F, text, u, y, size, d, color, o) => write(out, slot, (x, v) => F.P(u + x, y + v, d), text, size, color, look(F), o);


export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  stone: { slot: 'trim', graph: 'concrete_plain', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const PAINT = ['steel', 'seats', 'turf', 'mark', 'roof', 'shade'];
/** The painted parts share one material; their names only order them where they touch. */
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon', 'addCap']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};

const BRICK = rgb('8d5142'),
  STONE = rgb('cfc7b4'),
  CREAM = rgb('dcd6c6'),
  PAVE = rgb('b9b4a8'),
  STEEL = rgb('3f5a55'),
  STEEL2 = rgb('314743'),
  CANOPY = rgb('5b7472'),
  COPPER = rgb('5d7f73'),
  SEAT = rgb('46614f'),
  SEAT2 = rgb('35493d'),
  AISLE = rgb('b5b0a2'),
  DECK = rgb('9c988c'),
  DARK = rgb('2b3130'),
  GLASS = rgb('4b5a5e'),
  GRILLE = rgb('3c5750'),
  TURF = rgb('4d7f39'),
  TURF2 = rgb('568a40'),
  DIRT = rgb('a8694c'),
  TRACK = rgb('a45f49'),
  LINE = rgb('eef0ea'),
  WHITE = rgb('e6e4dd'),
  ROOF = rgb('d9d7d0'),
  ORANGE = rgb('d9652b'),
  YELLOW = rgb('e2c23c'),
  LAMP = rgb('cdd2d2'),
  SCREEN = rgb('26313c'),
  BOTTLE = rgb('4f8a6b'),
  RED = rgb('a83434');

/** Stations: [field wall, back of the lower deck, front of the upper deck, front of the canopy, its outer edge], each [x, z]. */
const RING = [
  [[50, -29.5], [53.8, -29.5], [58.6, -29.5], [75, -29.5], [82, -29.5]],
  [[46, -30], [53.8, -46], [58.6, -47.2], [75, -51], [82.2, -52.6]],
  [[40, -30.6], [50.6, -49.4], [54.8, -53.6], [66.6, -67.4], [71.4, -73.8]],
  [[19, -32.6], [22, -54.4], [24, -59], [28, -74.8], [31, -81.4]],
  [[0, -34.2], [-2.6, -58.8], [-2.6, -63.5], [-2.6, -80.2], [-2.6, -87]],
  [[-24, -35.6], [-28, -59.1], [-29, -63.8], [-32, -80.2], [-32, -87.2]],
  [[-45, -36], [-54.6, -59.4], [-57, -64.2], [-63.4, -80.2], [-62.6, -87.4]],
  [[-53, -35], [-66.2, -58], [-69, -62], [-79.4, -76], [-83, -82.2]],
  [[-60, -32.6], [-75, -54.6], [-79.2, -57.8], [-92.2, -69], [-97, -74.2]],
  [[-65.5, -28.6], [-83, -48.8], [-88.2, -51], [-102.4, -59.6], [-107.4, -64.6]],
  [[-69, -23], [-90, -40.8], [-95, -42.2], [-110, -49.2], [-116, -52.6]],
  [[-71, -16], [-95, -29], [-99.8, -31], [-116.4, -33], [-123, -34.6]],
  [[-70.4, -8], [-96.4, -15], [-101, -16.6], [-117.4, -12], [-125, -11.4]],
  [[-67, 6], [-92.7, 6], [-97.6, 6], [-114.3, 6], [-121.2, 6]],
  [[-63.6, 26], [-89.1, 26], [-94, 26], [-110.6, 26], [-117.7, 26]],
  [[-60.4, 45], [-85.7, 45], [-90.6, 45], [-107.1, 45], [-114.3, 45]],
  [[-52.6, 58], [-83.6, 56.5], [-88.8, 54], [-105.8, 51.6], [-113.2, 50.6]],
  [[-51, 73.4], [-82.6, 62.6], [-88, 60.8], [-105, 55], [-112.4, 52.5]],
];
const N = RING.length - 1;
/** The point at station f (whole numbers are the list above) on line l, both with fractions, at height y. */
function P(f, l, y) {
  const i = Math.min(N - 1, Math.floor(f)),
    j = Math.min(3, Math.floor(l));
  const [a, b] = [RING[i], RING[i + 1]].map((s) => mix(s[j], s[j + 1], l - j)),
    q = mix(a, b, f - i);
  return [q[0], y, q[1]];
}
/** Which way station f looks out, away from the pitch. */
const outOf = (f) => { const a = P(f, 0, 0), b = P(f, 4, 0), l = Math.hypot(b[0] - a[0], b[2] - a[2]); return [(b[0] - a[0]) / l, 0, (b[2] - a[2]) / l]; };
const inOf = (f) => outOf(f).map((v) => -v);
/** Stations far apart on the straights and closer round the corner behind home plate. */
const STATIONS = [[0, 1, 2, 4, 6, 9, 11, 12, 17], [0, 1, 2, 4, 6, 7, 8, 9, 10, 11, 12, 15, 17], range(N + 1), range(N + 1)];

/** Sweeps a profile of [line, y, color?, slot?] round the stations; a tread looks up, a riser to the pitch (or out). */
function sweep(out, slot, S, profile, color, away = false) {
  for (let k = 0; k + 1 < profile.length; k++) {
    const [[l, y], [m, Y, tint = color, own = slot]] = [profile[k], profile[k + 1]];
    for (let i = 0; i + 1 < S.length; i++) {
      const c = (S[i] + S[i + 1]) / 2,
        flatwise = Math.abs(m - l) > 1e-6,
        d = flatwise ? (away === 'under' ? DOWN : [0, 1, 0]) : away ? outOf(c) : inOf(c);
      warp(out, own, [P(S[i], l, y), P(S[i + 1], l, y), P(S[i + 1], m, Y), P(S[i], m, Y)], d, tint);
    }
  }
}
/** Rows of seats between two lines. */
function rows(out, S, [l, y], [m, Y], n) {
  if (n < 2) return sweep(out, 'seats', S, [[l, y], [m, Y]], SEAT);
  const p = [[l, y]];
  for (const i of range(n)) {
    const h = y + ((Y - y) * (i + 1)) / n;
    p.push([l + ((m - l) * i) / n, h, SEAT2], [l + ((m - l) * (i + 1)) / n, h, SEAT]);
  }
  sweep(out, 'seats', S, p, SEAT);
}
/** Aisles: pale strips up the rows. */
function aisles(out, detail, list, [l, y], [m, Y], n) {
  for (const f of list) {
    const o = outOf(f), w = detail > 2 ? 0.6 : 0.8, h = (Y - y) / n + 0.12;
    const at = (t, s) => { const q = P(f, l + (m - l) * t, y + (Y - y) * t + h); return [q[0] - o[2] * s * w, q[1], q[2] + o[0] * s * w]; };
    const e = 1 - 1.1 / n;
    face(out, 'mark', [at(0.02, -1), at(0.02, 1), at(e, 1), at(e, -1)], UP, AISLE);
  }
}

const TOP = 38,
  CLUB = [10, 11.2],
  LOW = [1, 5.1];

function stands(out, detail) {
  const S = STATIONS[detail];
  const n = pick(detail, [1, 1, 1, 1], [1, 1, 1, 1], [7, 1, 2, 6], [18, 3, 4, 13]);
  // Lower deck, its wall to the field, the club deck, the glazed suites and press box, the two halves of the upper deck, the wind screen.
  sweep(out, 'steel', S, [[0, 0], [0, LOW[0] + 0.5]], STEEL);
  rows(out, S, [0, LOW[0]], [1, LOW[1]], n[0]);
  sweep(out, 'shade', S, [[1, LOW[1]], [1, 8.2]], DARK);
  sweep(out, 'steel', S, [[1, 8.2], [1, CLUB[0] + 0.5]], detail > 1 ? CANOPY : STEEL);
  if (detail > 1) {
    sweep(out, 'mark', S, [[0.97, 8.7], [0.97, 9.3]], rgb('b9bdb4'));
    sweep(out, 'mark', S, [[0.97, 9.3], [1, 9.32]], rgb('b9bdb4'));
  }
  rows(out, S, [1, CLUB[0]], [2, CLUB[1]], n[1]);
  if (detail < 2) sweep(out, 'glass', S, [[2, CLUB[1]], [2, 18.8]], GLASS);
  else {
    sweep(out, 'glass', S, [[2, CLUB[1]], [2, 14.4], [2, 15.3, STEEL, 'steel'], [2, 18.6, GLASS, 'glass']], GLASS);
    const ms = detail > 2 ? 0.125 : 0.25;
    for (let f = ms / 2; f < N; f += ms) {
      const o = outOf(f), w = detail > 2 ? 0.16 : 0.26, v = inOf(f);
      const at = (s, y) => { const q = P(f, 2, y); return [q[0] - o[2] * s * w + v[0] * 0.12, y, q[2] + o[0] * s * w + v[2] * 0.12]; };
      for (const [y, Y] of [[CLUB[1], 14.4], [15.3, 18.6]]) face(out, 'steel', [at(-1, y), at(1, y), at(1, Y), at(-1, Y)], v, STEEL);
    }
  }
  sweep(out, 'steel', S, [[2, 18.6], [2, 21.5]], STEEL);
  if (detail > 1) sweep(out, 'mark', S, [[1.985, 19.4], [1.985, 20.2], [2, 20.22]], rgb('c2c5bb'));
  rows(out, S, [2, 20.8], [2.24, 22.9], n[2]);
  sweep(out, 'mark', S, [[2.24, 22.9], [2.36, 22.9]], DECK);
  if (detail > 1) sweep(out, 'mark', S, [[2.36, 22.9], [2.36, 24.6]], DECK);
  rows(out, S, [2.36, detail > 1 ? 24.6 : 22.9], [3, 30], n[3]);
  sweep(out, 'steel', S, [[3, 30], [3, 31.2], [3.3, 31.2]], STEEL);
  sweep(out, 'shade', S, [[3.3, 31.2], [3.3, TOP - 0.9]], DARK);
  // The canopy: a metal roof with a fascia on both edges.
  const near = detail > 1;
  sweep(out, 'roof', S, [[3, TOP - 0.6], [3, TOP - 0.1], [4.06, TOP]], CANOPY);
  sweep(out, 'roof', S, [[3, TOP - 0.6], [4.06, TOP - 0.9]], STEEL, 'under');
  sweep(out, 'roof', S, [[4.06, TOP - 0.9], [4.06, TOP]], CANOPY, true);
  // The back: a dark wall behind steel columns and rails.
  sweep(out, 'shade', S, [[3.55, 0], [3.55, TOP - 0.6]], STEEL2, true);
  if (detail) {
    const step = pick(detail, 0, 1, 0.5, 0.25);
    for (let f = 0; f <= N + 1e-6; f += step) {
      const a = P(f, 3.95, 0);
      bar(out, 'steel', [a[0], 0, a[2]], [a[0], TOP - 0.9, a[2]], pick(detail, 0, 1.2, 0.9, 0.6), STEEL, 4);
      if (detail > 2) { const b = P(f, 3.55, 27), c = P(f, 3.95, 32.5); bar(out, 'steel', b, c, 0.45, STEEL); }
    }
    if (near) for (const y of [15.2, 22, 28, 33]) sweep(out, 'steel', S, [[3.99, y - 0.45], [3.99, y + 0.45]], STEEL, true);
    if (near) for (const y of [15.2, 22, 28, 33]) sweep(out, 'steel', S, [[3.9, y + 0.45], [3.99, y + 0.45]], STEEL);
  }
  if (near) {
    const list = [0.35, 1.2, 1.75, 2.2, 2.6, 3, 3.4, 3.8, 4.2, 4.6, 5, 5.4, 5.8, 6.4, 7.2, 8, 8.8, 9.6, 10.4, 11.2, 11.8, 12.3, 12.8, 13.2, 13.6, 14, 14.45, 14.9, 15.5, 16.1, 16.55];
    aisles(out, detail, list, [0, LOW[0]], [1, LOW[1]], n[0]);
    aisles(out, detail, list, [2.36, 24.6], [3, 30], n[3]);
    // Mouths of the passages through the upper deck: small dark huts on the walk between its halves.
    for (const f of list.filter((_, i) => i % 2)) {
      const o = outOf(f), q = P(f, 2.37, 0), F = facade([q[0], q[2]], [-o[2], o[0]]);
      const s = F.normal[0] * o[0] + F.normal[1] * o[2] > 0 ? 1 : -1;
      const [a, b] = s > 0 ? [0, 3.2] : [-3.2, 0];
      fbox(out, 'steel', F, -1.6, 1.6, 22.8, 26.9, a, b, STEEL);
      const g = s > 0 ? -0.06 : 0.06;
      face(out, 'shade', [F.P(-1.1, 23, g), F.P(1.1, 23, g), F.P(1.1, 25.8, g), F.P(-1.1, 25.8, g)], o.map((v) => -v), DARK);
    }
  }
  // The two cut ends: steel frames with glazed floors under the seats.
  for (const [f, s] of [[0, 1], [N, 1]]) {
    const [a, b] = [P(f, 0, 0), P(f, 4, 0)], out1 = f ? 1 : -1,
      t = [(b[0] - a[0]), (b[2] - a[2])], l = Math.hypot(...t),
      nrm = f ? [0.33, 0, 1] : [0, 0, 1];
    void s; void out1; void l;
    const E = (slot, pts, color, d = 0) => { const k = Math.hypot(...nrm); face(out, slot, pts.map(([m, y]) => { const q = P(f, m, y); return [q[0] + (nrm[0] / k) * d, y, q[2] + (nrm[2] / k) * d]; }), nrm, color); };
    E('steel', [[0, -0.5], [1, -0.5], [1, LOW[1]], [0, LOW[0]]], STEEL);
    E('steel', [[1, -0.5], [2, -0.5], [2, CLUB[1]], [1, CLUB[0]]], STEEL);
    E('steel', [[2, -0.5], [3, -0.5], [3, 30], [2, 20.8]], STEEL);
    E('steel', [[3, -0.5], [3.55, -0.5], [3.55, TOP - 0.6], [3, 31]], STEEL);
    if (!detail) continue;
    for (const [m, M, y, Y] of [[2.12, 3.45, 8.4, 11], [2.12, 3.45, 12.4, 15], [2.12, 3.45, 16.2, 19]]) {
      E('glass', [[m, y], [M, y], [M, Y], [m, Y]], GLASS, 0.08);
      if (near) for (const i of range(detail > 2 ? 9 : 4)) { const c = m + ((M - m) * (i + 1)) / (detail > 2 ? 10 : 5), w = 0.012; E('steel', [[c - w, y], [c + w, y], [c + w, Y], [c - w, Y]], STEEL, 0.16); }
    }
    if (near) for (const m of [2.05, 2.52, 3, 3.52]) E('steel', [[m - 0.03, 0], [m + 0.03, 0], [m + 0.03, m > 2.9 ? 30 : 20], [m - 0.03, m > 2.9 ? 30 : 20]], CANOPY, 0.24);
  }
}

// ------------------------------------------------------------------------------------- the field

const HOME = [-56, -19];
const e1 = [0.0868, 0.9962], // toward first base
  e3 = [0.9962, -0.0868]; // toward third base
const D = (a, b) => [HOME[0] + e1[0] * a + e3[0] * b, HOME[1] + e1[1] * a + e3[1] * b];
const WALL = [[50, 41], [9.4, 88.2], [-13, 81.4], [-16.6, 84.2], [-50.4, 73.2]];
function field(out, detail) {
  const S = STATIONS[Math.min(3, detail)],
    inner = [[50, -29.5], [50, 41], ...WALL.slice(1), ...S.slice().reverse().map((f) => { const q = P(f, 0, 0); return [q[0], q[2]]; }).slice(0, -1)];
  const cap = (slot, ring, y, color, hole) => out.addCap(slot, 'palette:#ffffff', outwardRing(ring), hole ? [outwardRing(hole).reverse()] : [], () => y, UP, (p) => p, color);
  const lawn = [[43.6, -23], [43.6, 38.6], [7, 80.6], [-13.4, 75.2], [-18, 77.8], [-43.6, 69.6], [-45.6, 58], [-54.4, 44], [-58.6, 26], [-62.4, 4], [-65.6, -10], [-65.6, -18], [-62.8, -25], [-58, -28.6], [-52, -30.2], [-24, -29.6], [0, -28.4], [30, -25.4]];
  if (!detail) return cap('turf', inner, 0.34, TURF);
  cap('mark', inner, 0.32, TRACK);
  cap('turf', lawn, 0.4, TURF);
  const flatten = (pts, y, color, slot = 'mark') => face(out, slot, pts.map(([x, z]) => [x, y, z]), UP, color);
  const m = pick(detail, 0, 10, 20, 36);
  // Mown bands, the skinned infield with its grass square, the circles at home and on the mound, the chalk.
  if (detail > 1) for (const i of range(4)) { const x = -8 + i * 13.2; flatten([[x, -25.4 - (x > 0 ? 0 : 3)], [x + 6.6, -25.6], [x + 6.6, 38], [x, 38]].map(([a, b], k) => [a, k < 2 ? Math.max(b, -24.4) : b]), 0.44, TURF2, 'turf'); }
  const mound = D(13.04, 13.04), R = 28.96, arc = [];
  for (const i of range(m + 1)) {
    const a = -0.62 + ((Math.PI / 2 + 1.24) * i) / m, p = [mound[0] + (e3[0] * Math.cos(a) + e1[0] * Math.sin(a)) * R, mound[1] + (e3[1] * Math.cos(a) + e1[1] * Math.sin(a)) * R];
    const q = [p[0] - HOME[0], p[1] - HOME[1]], A = q[0] * e1[0] + q[1] * e1[1], B = q[0] * e3[0] + q[1] * e3[1];
    if (A > -1.5 && B > -1.5) arc.push(p);
  }
  flatten([D(-1.5, 27), ...arc, D(27, -1.5), D(16, 16)], 0.48, DIRT);
  flatten([D(1.6, 1.6), D(1.6, 25.8), D(25.8, 25.8), D(25.8, 1.6)], 0.53, TURF, 'turf');
  if (detail < 2) return;
  const ring = (c, r, y, color) => flatten(range(20).map((i) => [c[0] + r * Math.cos((i / 20) * 2 * Math.PI), c[1] + r * Math.sin((i / 20) * 2 * Math.PI)]), y, color);
  ring(HOME, 4, 0.58, DIRT);
  for (const [a, b] of [[0, 27.43], [27.43, 0], [27.43, 27.43]]) ring(D(a, b), 3.4, 0.57, DIRT);
  ring(mound, 2.75, 0.62, DIRT);
  const chalk = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w]; flatten([[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], 0.66, LINE); };
  const w = detail > 2 ? 0.09 : 0.16;
  chalk(D(1.5, 0), D(91.6, 0), w);
  chalk(D(0, 1.5), D(0, 103), w);
  if (detail > 2) for (const [a, b] of [[27.43, 0], [27.43, 27.43], [0, 27.43]]) flatten([D(a - 0.4, b - 0.4), D(a - 0.4, b + 0.4), D(a + 0.4, b + 0.4), D(a + 0.4, b - 0.4)], 0.7, LINE);
}

// ------------------------------------------------------------------------------------- the water side: arcade, promenade, bleachers

const S0 = [-123.6, 56.4],
  S1 = [52, 118.4];
const QUAY = wallFace(S0, S1);
const WALK = 7.5;

function waterside(out, detail) {
  // The public walk on the quay, with its white rail.
  const z = (x) => 95 + (x + 40) * 0.353;
  mass(out, 'stone', [[-128, z(-128)], [58, z(58)], [60, 118], [52, 118.4], [-123.6, 56.4], [-128, 56]], -9, 0.35, PAVE);
  if (detail > 1) {
    const F = wallFace([-128, z(-128)], [58, z(58)]), n = detail > 2 ? 62 : 22;
    for (const [y, Y] of detail > 2 ? [[0.72, 0.9], [1.25, 1.45]] : [[1.15, 1.45]]) fbox(out, 'mark', F, 0.3, F.length - 0.3, y, Y, -0.42, -0.28, WHITE, { bottom: true });
    for (const i of range(n + 1)) { const u = 0.4 + ((F.length - 0.8) * i) / n; fbox(out, 'mark', F, u - 0.12, u + 0.12, 0.3, 1.4, -0.45, -0.25, WHITE); }
  }
  // The arcade's block with the promenade on top.
  const block = [S0, S1, [56.6, 109.8], [40, 103.4], [27.4, 96.8], [9.4, 88.2], [-13, 81.4], [-16.6, 84.2], [-50.4, 73.2], [-82.6, 62.6], [-112.4, 52.5], [-124.6, 49]];
  mass(out, 'stone', block, -1.2, WALK, CREAM, { roof: PAVE });
  const L = QUAY.length;
  fbox(out, 'stone', QUAY, 0, L, WALK - 0.1, WALK + 1.1, -0.5, 0.12, CREAM, { bottom: true });
  const bays = 26, w = L / bays;
  for (const i of range(bays)) {
    const u = w * (i + 0.5);
    if (!detail) continue;
    const pane = (h, up, d, slot, color) => face(out, slot, head(u, h, 0.4, 4.5 + up, 1.1, pick(detail, 0, 2, 4, 8)).map(([a, y]) => QUAY.P(a, y, d)), look(QUAY), color);
    pane(2.45, 0, 0.06, 'steel', GRILLE);
    if (detail < 2) continue;
    // The moulded arch, the grille's bars and the pier between two arches.
    const o = head(u, 2.45, 0.4, 4.5, 1.1, detail > 2 ? 8 : 4), W = head(u, 2.8, 0.4, 4.62, 1.35, detail > 2 ? 8 : 4);
    for (let k = 0; k + 1 < o.length; k++) face(out, 'stone', [QUAY.P(...W[k], 0.2), QUAY.P(...o[k], 0.2), QUAY.P(...o[k + 1], 0.2), QUAY.P(...W[k + 1], 0.2)], look(QUAY), STONE);
    for (const b of detail > 2 ? [-1.2, 0, 1.2] : [0]) plate(out, 'steel', QUAY, u + b - 0.08, u + b + 0.08, 0.5, 5.2, 0.12, STEEL2);
    plate(out, 'steel', QUAY, u - 2.4, u + 2.4, 3.3, 3.5, 0.14, STEEL2);
    fbox(out, 'stone', QUAY, u + w / 2 - 0.35, u + w / 2 + 0.35, 0.3, WALK, 0, 0.24, CREAM);
  }
  // Right field wall: brick arches over the green padding.
  const back = [WALL[4], WALL[3], WALL[2], WALL[1]];
  for (let i = 0; i + 1 < back.length; i++) {
    const F = wallFace(back[i + 1], back[i]);
    plate(out, 'brick', F, 0, F.length, 0.3, WALK + 0.9, 0.12, BRICK);
    if (!detail) continue;
    plate(out, 'steel', F, 0, F.length, 0.3, 2.3, 0.2, STEEL);
    plate(out, 'mark', F, 0, F.length, WALK - 0.4, WALK + 0.5, 0.2, rgb('7d3a35'));
    if (F.length < 10 || detail < 2) continue;
    const n = Math.round(F.length / 7);
    for (const k of range(n)) face(out, 'shade', head((F.length * (k + 0.5)) / n, 2, 0.4, 4, 1, 6).map(([a, y]) => F.P(a, y, 0.28)), look(F), DARK);
  }
  if (!detail) return;
  // Brick piers with flags on the promenade, the foul poles.
  if (detail > 1) for (const i of range(5)) {
    const x = -42 + i * 8.4, F = facade([x, 78.4 + (x + 42) * 0.34], [0.943, 0.333]);
    fbox(out, 'brick', F, -0.7, 0.7, WALK, WALK + 3.2, -0.7, 0.7, BRICK);
    fbox(out, 'stone', F, -0.85, 0.85, WALK + 3.2, WALK + 3.6, -0.85, 0.85, STONE, { bottom: true });
    bar(out, 'steel', F.P(0, WALK + 3.6), F.P(0, WALK + 9.6), 0.18, STEEL2, 3);
    face(out, 'mark', [F.P(0.1, WALK + 6.2, 0), F.P(1.1, WALK + 6.2, 0), F.P(1.1, WALK + 9.4, 0), F.P(0.1, WALK + 9.4, 0)], look(F), i % 2 ? WHITE : RED);
  }
  bar(out, 'mark', [-48.4, WALK, 73.6], [-48.4, WALK + 21, 73.6], detail > 1 ? 0.45 : 0.9, YELLOW, 4);
  bar(out, 'mark', [48.6, 0.3, -29.6], [48.6, 26, -29.6], detail > 1 ? 0.45 : 0.9, YELLOW, 4);
}

function outfield(out, detail) {
  // The raised plaza behind the bleachers and its fence toward the parking lot.
  const plaza = [[73, -29.4], [93.6, -29.4], [93.6, 91], [85, 95.5], [75, 96], [62.3, 92.4], [52, 104.5], [56.6, 109.8], [38.5, 102.5], [78.5, 54.5], [73, 51]];
  mass(out, 'stone', plaza, -1.2, WALK, CREAM, { roof: PAVE });
  mass(out, 'mark', [[81, 5], [93.2, 3], [93.2, 45], [82, 45]], WALK - 0.1, WALK + 3, rgb('b4544c'), { roof: rgb('c96f66') });
  const F = wallFace([93.6, 91], [93.6, -29.4]);
  if (detail) {
    fbox(out, 'steel', F, 0, F.length, WALK - 0.1, WALK + 1.2, -0.3, 0.05, STEEL, { bottom: true });
    for (const i of range(16)) { const u = 3.7 + 7.5 * i; plate(out, 'brick', F, u - 3.1, u + 3.1, 0.6, 6.4, 0.08, BRICK); if (detail > 1) plate(out, 'shade', F, u - 1.6, u + 1.6, 0.7, 4.4, 0.16, STEEL2); }
  }
  // Center field: the green wall, the bleachers and the grandstand's end wall.
  const n = pick(detail, 1, 1, 6, 15);
  const bench = (A, B, C, Q, y, Y, m) => {
    // A-B is the front edge, Q-C the back one.
    const at = (s, t, h) => { const p = mix(mix(A, Q, t), mix(B, C, t), s); return [p[0], h, p[1]]; }, dir = [A[0] - Q[0], 0, A[1] - Q[1]];
    warp(out, 'steel', [at(0, 0, 0), at(1, 0, 0), at(1, 0, y + 0.8), at(0, 0, y + 0.8)], dir, STEEL);
    for (const i of range(m)) {
      const h = m > 1 ? y + ((Y - y) * (i + 1)) / m : y, H = m > 1 ? h : Y;
      if (m > 1) warp(out, 'seats', [at(0, i / m, h - (Y - y) / m), at(1, i / m, h - (Y - y) / m), at(1, i / m, h), at(0, i / m, h)], dir, SEAT2);
      warp(out, 'seats', [at(0, i / m, h), at(1, i / m, h), at(1, (i + 1) / m, H), at(0, (i + 1) / m, H)], UP, SEAT);
    }
    for (const s of [0, 1]) { const d = [at(s, 0, 0)[0] - at(1 - s, 0, 0)[0], 0, at(s, 0, 0)[2] - at(1 - s, 0, 0)[2]]; warp(out, 'steel', [at(s, 0, -0.5), at(s, 1, -0.5), at(s, 1, Y), at(s, 0, y)], d, STEEL); }
    warp(out, 'steel', [at(0, 1, -0.5), at(1, 1, -0.5), at(1, 1, Y), at(0, 1, Y)], dir.map((v) => -v), STEEL);
    if (m > 1) for (const k of range(Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 9))) {
      const c = (k + 0.5) / Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 9), e = 0.6 / Math.hypot(B[0] - A[0], B[1] - A[1]), lift = (Y - y) / m + 0.12;
      face(out, 'mark', [at(c - e, 0.02, y + lift), at(c + e, 0.02, y + lift), at(c + e, 1 - 1.1 / m, Y - (1.1 / m) * (Y - y) + lift), at(c - e, 1 - 1.1 / m, Y - (1.1 / m) * (Y - y) + lift)], UP, AISLE);
    }
  };
  bench([50.4, -20.4], [50.4, 41.6], [73.2, 53.6], [73.2, -20.4], 1.4, WALK, n);
  mass(out, 'mark', [[50, -29.4], [73.1, -29.4], [73.1, -20.3], [50, -20.3]], 0.05, 0.34, DECK);
  bench([54.6, 58], [66.4, 68.2], [79, 54.4], [66, 47.8], 3.2, WALK, pick(detail, 1, 1, 4, 8));
  bench([26.6, 81.6], [37.4, 91.6], [51, 87], [36, 73.6], 3, WALK - 0.4, pick(detail, 1, 1, 4, 8));
  // The cut diagonal: the fence, the bullpens behind it and a paved court.
  const G = wallFace([9.4, 88.2], [50, 41.2]), g = facade([50, 41.2], [9.4 - 50, 88.2 - 41.2]);
  void G;
  const s = g.normal[0] * -1 + g.normal[1] * -1 > 0 ? 1 : -1;
  fbox(out, 'steel', g, 0, 62, 0.2, 2.7, s > 0 ? -0.5 : 0, s > 0 ? 0 : 0.5, STEEL);
  mass(out, 'mark', [[50, 41.6], [66, 47.8], [78.5, 54.6], [38.6, 102.4], [27.4, 96.8], [9.4, 88.4]], 0.05, 0.36, DECK);
  if (detail) for (const [a, b, c, d] of [[8, 20, 1, 8], [42, 54, 1, 8]]) face(out, 'turf', [g.P(a, 0.44, -s * c), g.P(b, 0.44, -s * c), g.P(b, 0.44, -s * d), g.P(a, 0.44, -s * d)], UP, TURF);
}

function scoreboard(out, detail) {
  const A = [79, 52.5], B = [39, 103.5], F = facade(A, [B[0] - A[0], B[1] - A[1]]), L = 64.8;
  const s = F.normal[0] * -1 + F.normal[1] * -1 > 0 ? 1 : -1,
    dir = [F.normal[0] * s, 0, F.normal[1] * s];
  const slab = (slot, a, b, y, Y, d, e, color) => fbox(out, slot, F, a, b, y, Y, Math.min(d * s, e * s), Math.max(d * s, e * s), color, { bottom: true });
  const pl = (slot, a, b, y, Y, d, color) => face(out, slot, [F.P(a, y, d * s), F.P(b, y, d * s), F.P(b, Y, d * s), F.P(a, Y, d * s)], dir, color);
  slab('steel', 9, 56, 12, 34.6, -3, 0, STEEL2);
  slab('steel', 14, 51, 7, 12, -4, -1, STEEL);
  pl('mark', 10, 55, 12.8, 33.8, 0.1, SCREEN);
  if (detail > 1) {
    // Picture, line score and side panels, dimmed.
    pl('mark', 11, 40, 14.8, 32.8, 0.2, rgb('38506a'));
    pl('mark', 41, 54, 24, 32.8, 0.2, rgb('4a3a35'));
    pl('mark', 41, 54, 14.8, 23.2, 0.2, rgb('2f4a40'));
    for (const i of range(5)) slab('steel', 16 + i * 8, 16.5 + i * 8, 6.9, 12, -1, -0.4, STEEL2);
  }
  if (detail) {
    // The arch with the club's clock and the park's name.
    const m = detail > 1 ? 12 : 5, at = (i) => { const u = -15 + (30 * i) / m; return F.P(32.5 + u, 34.6 + 9.4 * Math.sqrt(Math.max(0, 1 - (u / 15.4) ** 2)), -1 * s); };
    for (const i of range(m)) bar(out, 'steel', at(i), at(i + 1), detail > 1 ? 0.4 : 0.9, STEEL2, 3);
    if (detail > 1) for (const i of [2, 4, 8, 10]) { const p = at(i); bar(out, 'steel', [p[0], 34.5, p[2]], p, 0.3, STEEL2, 3); }
    const c = (r, d, color) => face(out, 'mark', range(detail > 1 ? 20 : 8).map((i) => { const a = (i / (detail > 1 ? 20 : 8)) * 2 * Math.PI; return F.P(32.5 + r * Math.cos(a), 38.6 + r * Math.sin(a), d * s); }), dir, color);
    slab('steel', 30, 35, 34.5, 36, -1.4, -0.6, STEEL2);
    c(3.3, -0.4, ORANGE);
    face(out, 'steel', range(detail > 1 ? 20 : 8).map((i) => { const a = (i / (detail > 1 ? 20 : 8)) * 2 * Math.PI; return F.P(32.5 + 3.3 * Math.cos(a), 38.6 + 3.3 * Math.sin(a), -0.7 * s); }), dir.map((v) => -v), STEEL2);
    c(2.7, -0.3, LINE);
    if (detail > 1) { pl('shade', 32.35, 32.65, 38.6, 40.8, -0.2, DARK); pl('shade', 32.5, 34, 38.45, 38.75, -0.2, DARK); }
    if (detail > 1) write(out, 'mark', (x, v) => F.P(32.5 - x * s * -1, 44.6 + v, -0.4 * s), 'ORACLE PARK', 2.2, ORANGE, dir, { weight: 0.2 });
  }
  // Light towers at both ends.
  for (const u of [4.6, 60.6]) lights(out, detail, F.P(u, 0, -1.4 * s), F, s, WALK, 56, 7);
}

/** A lattice mast with its rack of lamps; F gives the direction it faces (normal times s). */
function lights(out, detail, [x, , z], F, s, y0, Y, w) {
  const g = facade([x, z], F.along), h = Y - 9;
  const r = pick(detail, 1.6, 0.8, 0.5, 0.36);
  if (!detail) bar(out, 'steel', g.P(0, y0 - 0.5), g.P(0, h), r, STEEL2, 3);
  else {
    const legs = detail > 1 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[-1, 0], [1, 0]];
    for (const [a, b] of legs) bar(out, 'steel', g.P(a * 2.2, y0 - 0.5, b * 1.4), g.P(a * 2.2, Y, b * 1.4), r, STEEL2, detail > 2 ? 4 : 3);
    const k = pick(detail, 0, 3, 5, 7);
    for (const i of range(k)) for (const b of detail > 1 ? [-1.4, 1.4] : [0]) {
      const [p, q] = [y0 + ((h - y0) * i) / k, y0 + ((h - y0) * (i + 1)) / k], e = i % 2 ? 1 : -1;
      bar(out, 'steel', g.P(-2.2 * e, p, b), g.P(2.2 * e, q, b), r * 0.7, STEEL2, 3);
    }
  }
  rack(out, detail, g, s, 0, w, h, Y);
}
/** Rows of lamps on a frame, u +- w / 2 along a wall and y to Y high. */
function rack(out, detail, g, s, u, w, y, Y) {
  const near = detail > 1, m = pick(detail, 1, 1, 3, 5);
  if (!near) return fbox(out, 'mark', g, u - w / 2, u + w / 2, y, Y, -0.6, 0.6, dim(LAMP, 0.75), { bottom: true });
  for (const i of range(m)) {
    const a = y + ((Y - y) * i) / m, h = (Y - y) / m;
    fbox(out, 'steel', g, u - w / 2, u + w / 2, a, a + 0.24, -0.3, 0.3, STEEL2, { bottom: true });
    const k = Math.round(w / (detail > 2 ? 1.3 : 2.4));
    for (const j of range(k)) { const c = u - w / 2 + (w * (j + 0.5)) / k, e = (w / k) * 0.38; fbox(out, 'mark', g, c - e, c + e, a + 0.24, a + h * 0.86, s > 0 ? -0.2 : -0.6, s > 0 ? 0.6 : 0.2, LAMP); }
  }
}
/** The three long banks of lights behind the canopy. */
function banks(out, detail) {
  for (const [a, b] of [[[-48, -87.8], [-14, -87.8]], [[11, -86.4], [46, -80.4]], [[-121.8, 0], [-113.6, 46]]]) {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = F.P(0, 0, 0),
      s = F.normal[0] * (-20 - c[0]) + F.normal[1] * (10 - c[2]) > 0 ? 1 : -1;
    const legs = pick(detail, [0.5], [0.12, 0.88], [0.04, 0.35, 0.65, 0.96], [0.04, 0.35, 0.65, 0.96]);
    for (const t of legs) {
      if (detail < 2) { bar(out, 'steel', F.P(l * t, 13), F.P(l * t, 52), 1.3, STEEL2, 3); continue; }
      const e = 1.3;
      for (const k of [-1, 1]) bar(out, 'steel', F.P(l * t + k * e, 13), F.P(l * t + k * e, 51), detail > 2 ? 0.4 : 0.55, STEEL2, detail > 2 ? 4 : 3);
      for (const i of range(detail > 2 ? 9 : 5)) { const h = 38 / (detail > 2 ? 9 : 5), q = i % 2 ? 1 : -1; bar(out, 'steel', F.P(l * t - e * q, 13 + h * i), F.P(l * t + e * q, 13 + h * (i + 1)), 0.32, STEEL2, 3); }
    }
    if (detail > 1) for (const i of range(detail > 2 ? 14 : 7)) { const h = l / (detail > 2 ? 14 : 7), q = i % 2; bar(out, 'steel', F.P(h * i, q ? 47.6 : 50.6), F.P(h * (i + 1), q ? 50.6 : 47.6), 0.3, STEEL2, 3); }
    if (detail > 1) for (const y of [47.6, 50.6]) bar(out, 'steel', F.P(0, y), F.P(l, y), 0.4, STEEL2, 4);
    rack(out, Math.min(detail, detail > 2 ? 3 : 2), F, s, l / 2, l, 51, 56.6);
  }
}

// ------------------------------------------------------------------------------------- the brick fronts

/** A brick front in bays: a stone band and coping, tall paired windows in two rows. */
function brickFront(out, detail, F, u0, u1, y, Y, { bay = 9.6, band = 11, pair = true } = {}) {
  const n = Math.max(1, Math.round((u1 - u0) / bay)), w = (u1 - u0) / n;
  fbox(out, 'stone', F, u0, u1, Y - 1, Y + 0.3, -0.5, 0.22, STONE, { bottom: true });
  if (!detail) return;
  fbox(out, 'stone', F, u0, u1, band, band + 0.9, -0.1, 0.18, STONE, { bottom: true });
  for (const i of range(n)) for (const k of pair ? [-1, 1] : [0]) for (const [a, b] of [[y + 0.9, band - 1.4], [band + 1.7, Y - 2.4]]) {
    if (b - a < 2) continue;
    const c = u0 + w * (i + 0.5) + k * w * 0.2, h = pair ? w * 0.145 : w * 0.3;
    plate(out, 'glass', F, c - h, c + h, a, b, 0.07, GLASS);
    if (detail < 2) continue;
    if (a < band) plate(out, 'steel', F, c - h, c + h, a + (b - a) * 0.4, a + (b - a) * 0.56, 0.13, STEEL);
    const t = detail > 2 ? 0.09 : 0.13;
    for (const e of detail > 2 ? [-h / 3, h / 3] : [0]) plate(out, 'steel', F, c + e - t, c + e + t, a, b, 0.18, STEEL2);
    if (detail > 2) for (const e of [0.2, 0.8]) plate(out, 'steel', F, c - h, c + h, a + (b - a) * e - 0.09, a + (b - a) * e + 0.09, 0.22, STEEL2);
    if (detail > 2) fbox(out, 'stone', F, c - h - 0.2, c + h + 0.2, a - 0.35, a, 0, 0.24, STONE, { bottom: true });
  }
}

/** One of the two corner towers: brick, stone bands, a clock on each side and a copper pyramid with a mast. */
function clockTower(out, detail, [x, z], eaves, peak) {
  const r = 6.75;
  abox(out, 'brick', [x - r, -1.5, z - r], [x + r, eaves - 0.6, z + r], BRICK, { bottom: false });
  abox(out, 'stone', [x - r - 0.4, eaves - 1.6, z - r - 0.4], [x + r + 0.4, eaves, z + r + 0.4], STONE);
  const roof = [[x - r + 1, z - r + 1], [x + r - 1, z - r + 1], [x + r - 1, z + r - 1], [x - r + 1, z + r - 1]];
  for (const i of range(4)) { const [a, b] = [roof[i], roof[(i + 1) % 4]]; face(out, 'roof', [[a[0], eaves, a[1]], [b[0], eaves, b[1]], [x, peak, z]], [(a[0] + b[0]) / 2 - x, 4, (a[1] + b[1]) / 2 - z], COPPER); }
  if (!detail) return;
  bar(out, 'steel', [x, peak - 0.4, z], [x, peak + 4.4, z], detail > 1 ? 0.24 : 0.5, STEEL2, 4);
  for (const i of range(4)) {
    const a = (i * Math.PI) / 2, c = [Math.round(Math.cos(a)), Math.round(Math.sin(a))], F = facade([x + c[0] * r, z + c[1] * r], [c[1], -c[0]]);
    const G = F.normal[0] * c[0] + F.normal[1] * c[1] > 0 ? F : facade([x + c[0] * r, z + c[1] * r], [-c[1], c[0]]);
    fbox(out, 'stone', G, -r, r, 11, 11.9, -0.1, 0.18, STONE, { bottom: true });
    fbox(out, 'stone', G, -r, r, 19, 19.9, -0.1, 0.18, STONE, { bottom: true });
    const disc = (q, d, color, slot = 'mark') => face(out, slot, range(detail > 1 ? 24 : 8).map((k) => { const t = (k / (detail > 1 ? 24 : 8)) * 2 * Math.PI; return G.P(q * Math.cos(t), 24.6 + q * Math.sin(t), d); }), look(G), color);
    disc(2.2, 0.12, STONE, 'stone');
    disc(1.75, 0.2, LINE);
    if (detail < 2) { plate(out, 'glass', G, -1.8, 1.8, 2, 17.6, 0.08, GLASS); continue; }
    plate(out, 'shade', G, -0.12, 0.12, 24.5, 25.9, 0.28, DARK);
    plate(out, 'shade', G, 0, 0.95, 24.48, 24.72, 0.28, DARK);
    for (const k of range(12)) { const t = (k / 12) * 2 * Math.PI, p = (q, w) => G.P(q * Math.sin(t) + w * Math.cos(t), 24.6 + q * Math.cos(t) - w * Math.sin(t), 0.28); face(out, 'shade', [p(1.3, -0.08), p(1.3, 0.08), p(1.62, 0.08), p(1.62, -0.08)], look(G), DARK); }
    sign(out, 'mark', G, 'ORACLE PARK', 0, 28, 1.15, 0.14, RED, { weight: 0.2 });
    // The tall window in its stone frame over the gate.
    fbox(out, 'stone', G, -2.4, 2.4, 1, 17.8, 0, 0.16, STONE);
    plate(out, 'glass', G, -1.7, 1.7, 1.2, 17, 0.24, GLASS);
    plate(out, 'steel', G, -1.7, 1.7, 5.6, 7.4, 0.3, STEEL);
    for (const e of [-0.57, 0.57]) plate(out, 'steel', G, e - 0.09, e + 0.09, 1.2, 17, 0.36, STEEL2);
    for (const y of [3.4, 9.6, 11.8, 14.2]) plate(out, 'steel', G, -1.7, 1.7, y - 0.09, y + 0.09, 0.36, STEEL2);
  }
}

function fronts(out, detail) {
  // King Street: the high block toward Third Street, the lower one toward the bay.
  mass(out, 'brick', [[-107, -88.2], [7, -88.2], [7, -78], [-60, -78], [-84, -73], [-100, -60], [-107, -60]], -1.5, 19.6, BRICK, { roof: DECK, roofSlot: 'mark' });
  mass(out, 'brick', [[6.9, -88.2], [74.4, -88.2], [74.4, -66], [40, -72], [6.9, -78]], -1.5, 13.9, BRICK, { roof: DECK, roofSlot: 'mark' });
  brickFront(out, detail, facade([7, -88.2], [-1, 0]), 0, 114, 1.2, 19.6);
  brickFront(out, detail, facade([74.4, -88.2], [-1, 0]), 0, 67.4, 1.2, 13.9, { band: 9.6 });
  // Left field: the front toward the bay, with its stair pylon.
  mass(out, 'brick', [[74, -74], [93.4, -82.4], [93.4, -29.4], [80, -29.4], [80, -52], [71, -70]], -1.5, 21.2, BRICK, { roof: DECK, roofSlot: 'mark' });
  brickFront(out, detail, facade([93.4, -34.6], [0, -1]), 0, 39, 0.4, 21.2, { band: 11 });
  abox(out, 'brick', [87.6, -1.5, -34.6], [93.7, 27, -28.9], BRICK, { bottom: false });
  if (detail) abox(out, 'stone', [87.4, 26, -34.8], [93.9, 27.3, -28.7], STONE);
  clockTower(out, detail, [80.6, -80.2], 32, 36.8);
  clockTower(out, detail, [-113.8, -81.2], 31.4, 36.8);
  // The plaza side: the curved wall behind Willie Mays Plaza and the offices on Third Street.
  mass(out, 'brick', [[-119.8, -75], [-120.4, -70.6], [-125, -67], [-126.2, -57], [-145.6, -53.4], [-138.6, -9.6], [-119, -9.6], [-121, -34], [-114, -53], [-100, -66], [-107, -75]], -1.5, 22, BRICK, { roof: DECK, roofSlot: 'mark' });
  mass(out, 'roof', [[-143.6, -47], [-137.4, -48], [-131.4, -11.4], [-137.8, -10.6]], 21.9, 26.6, WHITE, { roof: ROOF });
  mass(out, 'brick', [[-178, -56], [-145.4, -62], [-144.6, -53.6], [-138.6, -9.6], [-178, -8.4]], -1.5, 14.8, BRICK, { roof: ROOF, roofSlot: 'mark' });
  mass(out, 'brick', [[-147.6, -9.8], [-119, -9.8], [-113.6, 52], [-124.8, 55], [-126, 52], [-141, 46.6], [-144.6, 26]], -1.5, 7.6, BRICK, { roof: ROOF, roofSlot: 'mark' });
  mass(out, 'mark', [[-144.4, 6], [-119.4, 6], [-117.4, 21.6], [-141.8, 23]], 7.5, 11, WHITE, { roof: ROOF });
  mass(out, 'steel', [[-125, 40], [-117.4, 40], [-116.4, 52], [-123.2, 52.4]], 7.5, 24, STEEL, { roof: CANOPY });
  if (!detail) return;
  brickFront(out, detail, wallFace([-178, -56], [-178, -8.4]), 0, 47.6, 0.4, 14.8, { band: 5.4, bay: 8 });
  brickFront(out, detail, wallFace([-145.4, -62], [-178, -56]), 0, 33.1, 0.4, 14.8, { band: 5.4, bay: 8 });
  brickFront(out, detail, wallFace([-178, -8.4], [-138.6, -9.6]), 0, 30, 0.4, 14.8, { band: 5.4, bay: 8 });
  brickFront(out, detail, wallFace([-126.2, -57], [-145.6, -53.4]), 1, 18, 1, 22, { bay: 8.6 });
  if (detail > 1) {
    // The park's name on the steel at the end of the left field stands, seen from the Embarcadero.
    const F = facade([82.4, -31], [0, -1]);
    const G = F.normal[0] > 0 ? F : facade([82.4, -52], [0, 1]);
    fbox(out, 'steel', G, 0, 21, 25.4, 31, 0.1, 0.5, STEEL2, { bottom: true });
    sign(out, 'mark', G, 'ORACLE PARK', 10.5, 26.8, 2.4, 0.6, ORANGE, { weight: 0.2 });
  }
}

/** The slides shaped like a bottle of soda, lying on the play area behind left field; the glove beside it is a sculpture and is left out. */
function bottle(out, detail) {
  if (!detail) return;
  const a = [82.6, 13.4, 9], b = [91.4, 20.6, 33], prof = [[0, 1.9], [0.03, 2.5], [0.2, 2.45], [0.32, 2.05], [0.46, 2.5], [0.6, 2.35], [0.78, 1.25], [0.93, 0.95], [1, 1]];
  const n = pick(detail, 0, 6, 8, 14), u = b.map((v, i) => v - a[i]), l = Math.hypot(...u), t = u.map((v) => v / l), k = Math.hypot(t[0], t[2]), s = [t[2] / k, 0, -t[0] / k], q = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const at = ([f, r], i) => { const e = (i / n) * 2 * Math.PI; return a.map((v, j) => v + u[j] * f + (s[j] * Math.cos(e) + q[j] * Math.sin(e)) * r); };
  for (let i = 0; i + 1 < prof.length; i++) for (const j of range(n)) {
    const p = [at(prof[i], j), at(prof[i], j + 1), at(prof[i + 1], j + 1), at(prof[i + 1], j)], c = a.map((v, m) => v + u[m] * (prof[i][0] + prof[i + 1][0]) / 2), m = p.reduce((x, y) => x.map((v, e) => v + y[e] / 4), [0, 0, 0]);
    warp(out, 'mark', p, m.map((v, e) => v - c[e]), i === 4 ? RED : i % 2 ? BOTTLE : dim(BOTTLE, 0.82));
  }
  for (const [e, d] of [[0, -1], [prof.length - 1, 1]]) face(out, 'mark', range(n).map((j) => at(prof[e], j)), t.map((v) => v * d), dim(BOTTLE, 0.7));
  for (const f of [0.2, 0.62]) { const p = a.map((v, i) => v + u[i] * f); bar(out, 'steel', [p[0], WALK, p[2]], [p[0], p[1] - 1, p[2]], 0.8, STEEL2, 4); }
}

export const parts = { stands, field, waterside, outfield, scoreboard, banks, fronts, bottle };
function build(out, detail) {
  for (const draw of Object.values(parts)) draw(out, detail);
}

const wrap = (draw, maxTriangles) => folded(layered(outward(draw, { maxTriangles, bowl: true, ground: ['turf'] }), { over: ['shade', 'brick', 'stone', 'steel', 'glass', 'roof', 'seats', 'turf', 'mark'] }));
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
