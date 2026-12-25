/** Palais de la Culture, Bamako: broad venue of salmon-pink cast panels on its mapped outline, with paired louvred windows, an aged ledge over the ground storey and a raised hall. */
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
  BASE = -5;
/** Mapped outline, meters east and south of the anchor. */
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
  [33.6, 32.7],
  [-20, 36.6],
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
/** Raised hall over the wide middle part. */
const HALL = [
  [33.4, -26.5],
  [36.9, 20.6],
  [-12.2, 24.2],
  [-15.6, -22.9],
];
const TOP = 8.2,
  HALL_TOP = 12.6;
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
function band(out, ring, e, y0, y1, slot, color, full) {
  const o = inset(ring, -e),
    n = ring.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      l = Math.hypot(ring[j][0] - ring[i][0], ring[j][1] - ring[i][1]),
      w = [(ring[j][1] - ring[i][1]) / l, (ring[i][0] - ring[j][0]) / l];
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

function wall(out, a, b, tier, doors) {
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
    for (const y of [1, 3.72, 5.52, 6.17, 6.49, 7.14])
      plate(0, l, y, y + 0.04, 0.03, 'trim', JOINT);
  for (let k = 0; k < count; k++) {
    const at = (s) => 0.3 + (k * BAY + s) * scale,
      door = doors && Math.abs(k - (count - 1) / 2) < 2.6;
    if (tier === 2)
      for (const s of SEAMS)
        plate(at(s) - 0.02, at(s) + 0.02, door && s > 1 ? 3.76 : 0.35, 4.1, 0.045, 'trim', JOINT);
    if (tier === 2)
      for (const [i, s] of [0.9, 2.95].entries())
        for (const y of i ? [5.56, 6.53] : [6.21, 7.18])
          plate(
            at(s) - 0.02,
            at(s) + 0.02,
            y,
            y + (y === 7.18 ? 0.72 : y === 6.21 ? 0.28 : 0.61),
            0.045,
            'trim',
            JOINT,
          );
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
    if (door) {
      plate(at(1.21) + 0.15, at(4.06) - 0.15, 0, 3.1, 0.05, 'window', DARK);
      if (tier === 2)
        for (const s of [1.42, 2.05, 2.7, 3.3, 3.86])
          plate(at(s) - 0.05, at(s) + 0.05, 0, 3.1, 0.1, 'trim', SLAT);
      continue;
    }
    for (const s of WINDOWS) {
      plate(at(s) - 0.39, at(s) + 0.39, 1.25, 3.42, 0.05, 'window', DARK);
      if (tier === 2)
        for (let q = 0; q < 9; q++)
          plate(at(s) - 0.36, at(s) + 0.36, 1.3 + q * 0.235, 1.42 + q * 0.235, 0.1, 'trim', SLAT);
    }
  }
}

function build(out, tier) {
  const ring = turn(OUTLINE),
    hall = turn(HALL),
    n = ring.length;
  for (let i = 0; i < n; i++)
    wall(
      out,
      ring[i],
      ring[(i + 1) % n],
      tier,
      Math.abs(ring[i][1] + ring[(i + 1) % n][1] - 69.3) < 0.5,
    );
  if (tier) {
    band(out, ring, 0.27, 4.1, 4.42, 'panel', LEDGE, true);
    band(out, ring, 0.13, 4.55, 5.2, 'panel', PINK, tier === 2);
    band(out, ring, 0.18, TOP - 0.3, TOP, 'panel', LEDGE, tier === 2);
  }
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
      for (let y = 8.45; y < HALL_TOP - 0.4; y += 0.97)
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
