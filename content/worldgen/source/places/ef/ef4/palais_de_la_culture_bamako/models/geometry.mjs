/** Palais de la Culture, Bamako: broad venue of salmon-pink cast panels on its mapped outline, with a tall windowless block, a porch and round windows at the front, a lower wing with pale pilasters beside it, and paired louvred windows on the other sides. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  trim: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Panel joints and louvres',
    roughness: 0.85,
    metallic: 0,
  },
  window: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark openings',
    roughness: 0.6,
    metallic: 0,
  },
};
const PINK = rgb('cf9a7f'),
  FOOT = rgb('a98068'),
  LEDGE = rgb('aa9f83'),
  PALE = rgb('cdbb93'),
  ROOF = rgb('a79c8c'),
  JOINT = rgb('7d5949'),
  SLAT = rgb('8d7560'),
  DARK = rgb('3a332d'),
  DOOR = rgb('5a3228'),
  SIGN = rgb('c9a83a'),
  WHITE = rgb('d9d5ca'),
  BASE = -5;
/** Mapped outline without the front block, meters east and south of the anchor. */
const OUTLINE = [
  [23.5, -36.4],
  [23.6, -35.4],
  [39.7, -35.7],
  [39.7, -37.1],
  [48.5, -37.4],
  [49.1, -28.9],
  [44.7, -28.7],
  [45.7, -10.8],
  [46.9, -10.7],
  [47.4, -2.5],
  [46.4, -2.5],
  [47.3, 13.5],
  [49.1, 13.4],
  [49.7, 24.3],
  [32.8, 25.7],
  [-20.28, 29.57],
  [-20.7, 18.9],
  [-16.2, 18.9],
  [-19.1, -24.2],
  [-49.7, -22.6],
  [-50.2, -31.3],
  [-41.4, -31.8],
  [-41.4, -30.7],
  [-24.3, -31.6],
  [-24.5, -33.1],
];
/** Front block, the southern projection of the mapped outline: inner corner, east corner, west corner, back. */
const BLOCK = [
  [32.8, 25.7],
  [33.6, 32.7],
  [-20, 36.6],
  [-20.28, 29.57],
];
/** Raised roof over the hall, where the front picture cannot see it. */
const HALL = [
  [27.5, -25.9],
  [30.2, 11.5],
  [-14, 14.7],
  [-16.7, -22.7],
];
const TOP = 9.6,
  HALL_TOP = 12.2,
  BLOCK_TOP = 12.5;
/** One bay of the photographed wall: blank panel, window panel, narrow strip, window panel. */
const BAY = 4.06,
  SEAMS = [0, 1.21, 2.41, 2.87],
  WINDOWS = [1.87, 3.42];

const area = (p) =>
  p.reduce((s, [x, z], i) => {
    const [u, v] = p[(i + 1) % p.length];
    return s + x * v - u * z;
  }, 0) / 2;
const turn = (p) => (area(p) < 0 ? [...p].reverse() : p);
/** A flat face turned toward `want`, whichever way its corners were listed. */
function face(out, slot, points, want, color) {
  const n = normalFor(...points.slice(0, 3)),
    p = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0 ? [...points].reverse() : points;
  if (p.length === 4) quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
}
function cap(out, slot, ring, y, color) {
  const index = earcut(ring.flat());
  for (let i = 0; i < index.length; i += 3)
    face(
      out,
      slot,
      index.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]),
      [0, 1, 0],
      color,
    );
}
/** Outline moved inward by d (outward when negative), corners kept sharp. */
function inset(ring, d) {
  const n = ring.length;
  return ring.map((b, i) => {
    const a = ring[(i + n - 1) % n],
      c = ring[(i + 1) % n],
      u = [b[0] - a[0], b[1] - a[1]],
      v = [c[0] - b[0], c[1] - b[1]],
      lu = Math.hypot(...u),
      lv = Math.hypot(...v);
    const m = [-u[1] / lu, u[0] / lu],
      k = [-v[1] / lv, v[0] / lv],
      s = Math.max(0.35, 1 + m[0] * k[0] + m[1] * k[1]);
    return [b[0] + ((m[0] + k[0]) * d) / s, b[1] + ((m[1] + k[1]) * d) / s];
  });
}
const strip = (out, p, q, y0, r, s, y1, want, slot, color) =>
  face(
    out,
    slot,
    [
      [p[0], y0, p[1]],
      [q[0], y0, q[1]],
      [s[0], y1, s[1]],
      [r[0], y1, r[1]],
    ],
    want,
    color,
  );
/** Projecting band round a ring, open toward the wall. */
function band(out, ring, e, y0, y1, slot, color, full, skip = () => false) {
  const o = inset(ring, -e),
    n = ring.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      l = Math.hypot(ring[j][0] - ring[i][0], ring[j][1] - ring[i][1]),
      w = [(ring[j][1] - ring[i][1]) / l, (ring[i][0] - ring[j][0]) / l];
    if (skip(ring[i], ring[j])) continue;
    for (const [at, before] of [
      [i, ring[(i + n - 1) % n]],
      [j, ring[(j + 1) % n]],
    ])
      if (skip(at === i ? before : ring[j], at === i ? ring[i] : before))
        face(
          out,
          slot,
          [
            [ring[at][0], y0, ring[at][1]],
            [o[at][0], y0, o[at][1]],
            [o[at][0], y1, o[at][1]],
            [ring[at][0], y1, ring[at][1]],
          ],
          at === i ? [w[1], 0, -w[0]] : [-w[1], 0, w[0]],
          color,
        );
    strip(out, o[i], o[j], y0, o[i], o[j], y1, [w[0], 0, w[1]], slot, color);
    strip(out, ring[i], ring[j], y1, o[i], o[j], y1, [0, 1, 0], slot, color);
    if (full) strip(out, ring[i], ring[j], y0, o[i], o[j], y0, [0, -1, 0], slot, color);
  }
}
/** Parapet top, its inner side and the flat roof behind it. */
function lid(out, ring, top, tier, color) {
  if (!tier) return cap(out, 'roof', ring, top, ROOF);
  const inner = inset(ring, 0.35),
    n = ring.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      l = Math.hypot(ring[j][0] - ring[i][0], ring[j][1] - ring[i][1]),
      w = [(ring[j][1] - ring[i][1]) / l, (ring[i][0] - ring[j][0]) / l];
    strip(out, ring[i], ring[j], top, inner[i], inner[j], top, [0, 1, 0], 'panel', color);
    strip(
      out,
      inner[i],
      inner[j],
      top - 0.6,
      inner[i],
      inner[j],
      top,
      [-w[0], 0, -w[1]],
      'panel',
      PINK,
    );
  }
  cap(out, 'roof', inner, top - 0.6, ROOF);
}

function wall(out, a, b, tier) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
    w = [t[1], -t[0]],
    want = [w[0], 0, w[1]];
  const P = (s, y, e) => [a[0] + t[0] * s + w[0] * e, y, a[1] + t[1] * s + w[1] * e];
  const plate = (s0, s1, y0, y1, e, slot, color) =>
    face(out, slot, [P(s0, y0, e), P(s1, y0, e), P(s1, y1, e), P(s0, y1, e)], want, color);
  strip(out, a, b, BASE, a, b, 0.35, want, 'panel', FOOT);
  strip(out, a, b, 0.35, a, b, TOP, want, 'panel', PINK);
  if (!tier || l < 3) return;
  const count = Math.max(1, Math.round((l - 0.6) / BAY)),
    scale = (l - 0.6) / count / BAY;
  if (tier === 2)
    for (const y of [1, 3.72, 5.52, 6.17, 6.49, 7.14, 7.46, 8.11, 8.43, 9.08])
      plate(0, l, y, y + 0.04, 0.03, 'trim', JOINT);
  for (let k = 0; k < count; k++) {
    const at = (s) => 0.3 + (k * BAY + s) * scale;
    if (tier === 2)
      for (const s of SEAMS)
        plate(at(s) - 0.02, at(s) + 0.02, 0.35, 4.1, 0.045, 'trim', JOINT);
    if (tier === 2)
      for (const [i, s] of [0.9, 2.95].entries())
        for (const y of i ? [5.56, 6.53, 7.5, 8.47] : [6.21, 7.18, 8.15])
          plate(at(s) - 0.02, at(s) + 0.02, y, y + (i ? 0.61 : 0.28), 0.045, 'trim', JOINT);
    if (tier === 2)
      for (const s of [0, 1.21, 2.87])
        plate(at(s) - 0.02, at(s) + 0.02, 4.57, 5.18, 0.17, 'trim', JOINT);
    // Pale pilaster of the upper storey.
    const p0 = at(1.82) - 0.26,
      p1 = at(1.82) + 0.26;
    plate(p0, p1, 5.2, TOP - 0.3, 0.14, 'panel', PALE);
    if (tier === 2)
      for (const [s, d] of [
        [p0, -1],
        [p1, 1],
      ])
        face(
          out,
          'panel',
          [P(s, 5.2, 0), P(s, 5.2, 0.14), P(s, TOP - 0.3, 0.14), P(s, TOP - 0.3, 0)],
          [t[0] * d, 0, t[1] * d],
          PALE,
        );
    for (const s of WINDOWS) {
      plate(at(s) - 0.39, at(s) + 0.39, 1.25, 3.42, 0.05, 'window', DARK);
      if (tier === 2)
        for (let q = 0; q < 9; q++)
          plate(at(s) - 0.36, at(s) + 0.36, 1.3 + q * 0.235, 1.42 + q * 0.235, 0.1, 'trim', SLAT);
    }
  }
}

/** Measures along one wall: P(along, up, out), with the direction of the wall and its outside. */
function frame(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
    w = [t[1], -t[0]];
  const P = (s, y, e) => [a[0] + t[0] * s + w[0] * e, y, a[1] + t[1] * s + w[1] * e];
  return { l, t, w, P };
}
/** Upright plate on a wall. */
const plate = (out, { P, w }, s0, s1, y0, y1, e, slot, color) =>
  face(out, slot, [P(s0, y0, e), P(s1, y0, e), P(s1, y1, e), P(s0, y1, e)], [w[0], 0, w[1]], color);
/** Box standing out from a wall, open toward it unless `back` is set. */
function box(out, F, s0, s1, y0, y1, e0, e1, slot, color, { bottom = false, top = true, back = false } = {}) {
  const { P, t, w } = F;
  plate(out, F, s0, s1, y0, y1, e1, slot, color);
  for (const [s, d] of [
    [s0, -1],
    [s1, 1],
  ])
    face(out, slot, [P(s, y0, e0), P(s, y0, e1), P(s, y1, e1), P(s, y1, e0)], [t[0] * d, 0, t[1] * d], color);
  if (top) face(out, slot, [P(s0, y1, e0), P(s1, y1, e0), P(s1, y1, e1), P(s0, y1, e1)], [0, 1, 0], color);
  if (bottom) face(out, slot, [P(s0, y0, e0), P(s1, y0, e0), P(s1, y0, e1), P(s0, y0, e1)], [0, -1, 0], color);
  if (back)
    face(out, slot, [P(s0, y0, e0), P(s1, y0, e0), P(s1, y1, e0), P(s0, y1, e0)], [-w[0], 0, -w[1]], color);
}
/** Round window: a dark disc on the wall. */
function round(out, F, s, y, r, e, n) {
  const at = (k) => F.P(s + r * Math.cos((2 * Math.PI * k) / n), y + r * Math.sin((2 * Math.PI * k) / n), e);
  for (let k = 1; k + 1 < n; k++) face(out, 'window', [at(0), at(k), at(k + 1)], [F.w[0], 0, F.w[1]], DARK);
}
/** Windowless wall of the front block: large panels between thin pale strips, a band along the top. */
function blank(out, a, b, y0, tier, from) {
  const F = frame(a, b),
    { l } = F;
  plate(out, F, 0, l, y0, BLOCK_TOP, 0, 'panel', PINK);
  if (!tier) return;
  for (let s = from; s < l - 0.6; s += 6.2) box(out, F, s - 0.14, s + 0.14, Math.max(y0, 4.1), from === 2.8 ? 11.55 : 12.2, 0, 0.07, 'panel', PALE, { top: false });
  if (tier === 2) {
    if (from === 2.8) plate(out, F, 0, l, 11.5, 11.6, 0.1, 'trim', JOINT);
    for (let s = from + 3.1; s < l - 0.4; s += 6.2) plate(out, F, s - 0.03, s + 0.03, Math.max(y0, 4.1), from === 2.8 ? 11.5 : BLOCK_TOP, 0.03, 'trim', JOINT);
  }
}
/** The front: tall windowless block over a porch, round windows under its east side. */
function front(out, tier) {
  const [inner, east, west, back] = BLOCK,
    RECESS = 0.9,
    SOFFIT = 3.5,
    SLAB = 4.05;
  const S = frame(east, west),
    R = frame(inner, east),
    W = frame(west, back),
    N = frame(back, inner);
  blank(out, east, west, SOFFIT, tier, 2.8);
  blank(out, west, back, 0.35, tier, 3.5);
  plate(out, W, 0, W.l, BASE, 0.35, 0, 'panel', FOOT);
  blank(out, inner, east, SOFFIT, tier, 3.5);
  plate(out, N, 0, N.l, TOP, BLOCK_TOP, 0, 'panel', PINK);
  if (tier) band(out, BLOCK, 0.22, 11.6, BLOCK_TOP, 'panel', PINK, true, (a) => a !== east);
  lid(out, BLOCK, BLOCK_TOP, tier, LEDGE);
  // Ground storey: the south wall, and the east wall set back under the block.
  plate(out, S, RECESS, S.l, BASE, 0.35, 0, 'panel', FOOT);
  plate(out, S, RECESS, S.l, 0.35, SOFFIT, 0, 'panel', PINK);
  plate(out, R, 0, R.l, BASE, SOFFIT, -RECESS, 'panel', PINK);
  face(out, 'panel', [S.P(0, SOFFIT, 0), S.P(RECESS, SOFFIT, 0), S.P(RECESS, SOFFIT, -R.l), S.P(0, SOFFIT, -R.l)], [0, -1, 0], PINK);
  face(out, 'panel', [R.P(0, BASE, 0), R.P(0, BASE, -RECESS), R.P(0, SOFFIT, -RECESS), R.P(0, SOFFIT, 0)], [S.w[0], 0, S.w[1]], PINK);
  for (const s of [1.7, 3.9, 6.1]) round(out, R, s, 1.45, 0.85, -RECESS + 0.04, tier === 2 ? 20 : tier ? 10 : 6);
  // Porch slab on broad piers, and its ledge round the corner.
  box(out, S, -0.4, 28.5, SOFFIT, SLAB, 0, 2.2, 'panel', PALE, { bottom: true });
  box(out, S, -0.4, 2.7, BASE, SOFFIT, 1.1, 2.2, 'panel', PALE, { top: false, back: true });
  box(out, S, 22.4, 26, BASE, SOFFIT, 1.1, 2.2, 'panel', PALE, { top: false, back: true });
  if (tier) box(out, R, 0, R.l, SOFFIT, SLAB, 0, 0.4, 'panel', PALE, { bottom: true });
  box(out, S, 14, 27.6, SLAB, 5.35, 1.7, 1.9, 'trim', SIGN, { back: true });
  // Doors, a yellow notice wall and small openings under the porch.
  plate(out, S, 5.4, 13, 0.05, 3.2, 0.05, 'window', DOOR);
  plate(out, S, 15.4, 18.6, 0.05, 2.9, 0.05, 'trim', SIGN);
  if (tier === 2) {
    for (const s of [5.4, 7.3, 9.2, 11.1, 13]) plate(out, S, s - 0.06, s + 0.06, 0.05, 3.2, 0.09, 'trim', DARK);
    for (const s of [20, 27.4, 29.4]) plate(out, S, s - 0.4, s + 0.4, 0.9, 2.6, 0.05, 'window', DARK);
  }
  // Low lean-to beside the porch.
  box(out, S, 32.6, 42.6, BASE, 3.2, 0, 1.6, 'panel', PINK, {});
  if (tier) {
    box(out, S, 32.4, 42.8, 3.2, 3.42, 0, 1.85, 'panel', LEDGE, { bottom: tier === 2 });
    for (let k = 0; k < 5; k++) plate(out, S, 33.4 + k * 1.95, 34.4 + k * 1.95, 1, 2.6, 1.65, 'window', DARK);
  }
}
/** Front of the wing beside the block: pale pilasters over both storeys, tall windows, cooling units. */
function wing(out, a, b, tier) {
  const F = frame(a, b),
    { l } = F;
  plate(out, F, 0, l, BASE, 0.35, 0, 'panel', FOOT);
  plate(out, F, 0, l, 0.35, TOP, 0, 'panel', PINK);
  if (!tier) return;
  for (const s of [0.26, 3.6, 7.2, 10.8, 14.1, l - 0.26]) box(out, F, l - s - 0.26, l - s + 0.26, BASE, 9.95, 0, 0.32, 'panel', PALE, { back: tier === 2 });
  box(out, F, 0, l, 8.55, 8.75, 0, 0.18, 'panel', LEDGE, { bottom: tier === 2 });
  for (const [s, y0, y1] of [
    [1.85, 0.75, 2.75],
    [5.5, 0.75, 2.75],
    [9.1, 0.75, 2.75],
    [1.85, 4.55, 6.65],
    [5.5, 4.55, 6.65],
    [9.1, 4.55, 6.65],
    [12.5, 4.55, 6.65],
  ]) {
    plate(out, F, l - s - 0.8, l - s + 0.8, y0, y1, 0.05, 'window', DARK);
    if (tier === 2)
      for (const d of [-0.76, 0, 0.76]) plate(out, F, l - s + d - 0.04, l - s + d + 0.04, y0, y1, 0.09, 'trim', SLAT);
  }
  if (tier === 2) {
    for (const [s, y] of [
      [1, 3.75],
      [2.7, 3.75],
      [12.9, 1.2],
    ])
      box(out, F, l - s - 0.42, l - s + 0.42, y, y + 0.65, 0, 0.4, 'trim', WHITE, { bottom: true });
    for (const y of [3.35, 7.6]) plate(out, F, 0, l, y, y + 0.04, 0.03, 'trim', JOINT);
  }
}

function build(out, tier) {
  const ring = turn(OUTLINE),
    hall = turn(HALL),
    n = ring.length;
  // The wall behind the front block is inside the building; the wing beside it has a front of its own.
  const behind = (a, b) => a[1] === 25.7 && b[1] === 29.57,
    beside = (a, b) => a[1] === 24.3 && b[1] === 25.7,
    own = (a, b) => behind(a, b) || beside(a, b);
  for (let i = 0; i < n; i++) {
    const a = ring[i],
      b = ring[(i + 1) % n];
    if (beside(a, b)) wing(out, a, b, tier);
    else if (!behind(a, b)) wall(out, a, b, tier);
  }
  if (tier) {
    band(out, ring, 0.27, 4.1, 4.42, 'panel', LEDGE, true, own);
    band(out, ring, 0.13, 4.55, 5.2, 'panel', PINK, tier === 2, own);
    band(out, ring, 0.18, TOP - 0.3, TOP, 'panel', LEDGE, tier === 2, own);
  }
  front(out, tier);
  lid(out, ring, TOP, tier, LEDGE);
  // Hall walls with the same pale pilasters, no openings.
  for (let i = 0; i < hall.length; i++) {
    const a = hall[i],
      b = hall[(i + 1) % hall.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      w = [t[1], -t[0]],
      want = [w[0], 0, w[1]];
    strip(out, a, b, TOP - 0.7, a, b, HALL_TOP, want, 'panel', PINK);
    if (!tier) continue;
    const P = (s, y, e) => [a[0] + t[0] * s + w[0] * e, y, a[1] + t[1] * s + w[1] * e],
      m = Math.round(l / BAY);
    for (let k = 0; k <= m; k++) {
      const s = 0.3 + ((l - 0.6) * k) / m;
      face(
        out,
        'panel',
        [
          P(s - 0.26, TOP - 0.65, 0.14),
          P(s + 0.26, TOP - 0.65, 0.14),
          P(s + 0.26, HALL_TOP - 0.3, 0.14),
          P(s - 0.26, HALL_TOP - 0.3, 0.14),
        ],
        want,
        PALE,
      );
      if (tier === 2)
        for (const d of [-1, 1])
          face(
            out,
            'panel',
            [
              P(s + d * 0.26, TOP - 0.65, 0),
              P(s + d * 0.26, TOP - 0.65, 0.14),
              P(s + d * 0.26, HALL_TOP - 0.3, 0.14),
              P(s + d * 0.26, HALL_TOP - 0.3, 0),
            ],
            [t[0] * d, 0, t[1] * d],
            PALE,
          );
    }
    if (tier === 2)
      for (let y = TOP + 0.25; y < HALL_TOP - 0.4; y += 0.97)
        for (const [d, e] of [
          [0, 0.03],
          [0.65, 0.03],
        ])
          if (y + d < HALL_TOP - 0.4)
            face(
              out,
              'trim',
              [P(0, y + d, e), P(l, y + d, e), P(l, y + d + 0.04, e), P(0, y + d + 0.04, e)],
              want,
              JOINT,
            );
  }
  if (tier) band(out, hall, 0.18, HALL_TOP - 0.3, HALL_TOP, 'panel', LEDGE, tier === 2);
  lid(out, hall, HALL_TOP, tier, LEDGE);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
