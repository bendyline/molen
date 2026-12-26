/**
 * Two haunched box girder decks with ramp bridges and the banks at both ends.
 * Model Y = 0 is the drawn level of the Niger. +X runs from Asaba to Onitsha.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.2 },
  bank: { slot: 'foundation', graph: 'gravel', roughness: 1, metallic: 0 },
};
const tint = (hex) =>
  [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const pale = tint('c4bfb2');
const girder = tint('a39c90');
const under = tint('8b857b');
const pier = tint('aaa498');
const walk = tint('b3ada1');
const asphalt = tint('56585b');
const white = tint('e2e2dd');
const steel = tint('a4a9ab');
const earth = tint('8d8163');
const riprap = tint('8f8577');

export const WEST = -1045; // where the approach road reaches the old bank
export const EAST = 1199; // where the mapped bridge over the Atani road begins
const A = -783; // west abutment
const B = 792; // east abutment
const RAMP_WEST = Array.from({ length: 16 }, (_, i) => A + ((-40 - A) * i) / 15);
const MAIN = [50, 200, 350, 500];
const RAMP_EAST = [590, 640.5, 691, 741.5, B];
const DEPTH = 2.9;

const lerp = (points, s) => {
  let i = 1;
  while (i < points.length - 1 && s > points[i][0]) i++;
  const [[a, u], [b, v]] = [points[i - 1], points[i]];
  return u + ((v - u) * (s - a)) / (b - a);
};
/** Road level above the drawn river: crest over the shipping spans, then the two banks. */
export const deck = (s) => {
  if (s < A) return 8.9 + ((s - WEST) * 2) / (A - WEST);
  if (s > B) return 13.4 - ((s - B) * 1.2) / (EAST - B);
  return 18.4 - (s < 275 ? 7.5 * ((275 - s) / 1058) ** 2 : 5 * ((s - 275) / 517) ** 2);
};
/** Axis of each carriageway, after the two mapped lines. */
const NORTH = [
  [WEST, 12.14],
  [-800, 7.9],
  [B, 7.75],
  [900, 8.6],
  [EAST, 7.4],
];
const SOUTH = [
  [WEST, -9.45],
  [-800, -7.9],
  [B, -7.75],
  [876, -8.8],
  [EAST, -6.9],
];
export const axis = (side, s) => lerp(side > 0 ? NORTH : SOUTH, s);
/** Depth of the box: deep over the four main piers, shallow in mid span. */
const depth = (s) => {
  if (s <= -40 || s >= 590) return DEPTH;
  const near = Math.min(...MAIN.map((p) => Math.abs(s - p)));
  const reach = s < 50 || s > 500 ? 90 : 75;
  return DEPTH + 4.6 * Math.max(0, 1 - near / reach) ** 2;
};

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mid = (points) => [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
function face(out, slot, points, color, hint) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = dot(n, hint) < 0 ? points.toReversed() : points;
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}
/** Closed body between two four-cornered rings. */
function block(out, slot, low, high, color, caps = true) {
  const c = mid([...low, ...high]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const side = [low[i], low[j], high[j], high[i]];
    face(out, slot, side, color, sub(mid(side), c));
  }
  if (!caps) return;
  face(out, slot, low, color, [0, -1, 0]);
  face(out, slot, high, color, [0, 1, 0]);
}
const ring = (s0, s1, z0, z1, y) => [
  [s0, y, z0],
  [s1, y, z0],
  [s1, y, z1],
  [s0, y, z1],
];

const stations = (detail) => {
  const main = [
    [-40, 50],
    [50, 200],
    [200, 350],
    [350, 500],
    [500, 590],
  ].flatMap(([a, b]) => {
    const n = [2, 4, 10, 14][detail];
    return Array.from({ length: n }, (_, i) => a + ((b - a) * i) / n);
  });
  const ramp = detail === 0 ? RAMP_WEST.filter((_, i) => i % 5 === 0) : RAMP_WEST;
  const east = detail === 0 ? [590, B] : RAMP_EAST;
  return [...ramp.slice(0, -1), ...main, ...east];
};

/** One deck as a loft: each entry is an edge of the section from (d, y) to (d, y), d outward. */
function section(detail, D) {
  const box = [
    ['concrete', [3.3, -D], [-3.3, -D], under, [0, -1]],
    ['concrete', [4.4, -0.65], [3.3, -D], girder, [1, -0.3]],
    ['concrete', [-4.4, -0.65], [-3.3, -D], girder, [-1, -0.3]],
  ];
  if (detail < 2)
    return [
      ...box,
      ['road', [-7.25, 0], [7.25, 0], asphalt, [0, 1]],
      ['concrete', [7.25, 1], [7.25, -0.75], pale, [1, 0]],
      ['concrete', [7.25, 1], [7.25, 0], pale, [-1, 0]],
      ['concrete', [7.25, -0.75], [4.4, -0.65], under, [0, -1]],
      ['concrete', [-7.25, 0.9], [-7.25, -0.3], pale, [-1, 0]],
      ['concrete', [-7.25, -0.3], [-4.4, -0.65], under, [0, -1]],
    ].slice(0, detail === 0 ? 5 : 9);
  return [
    ...box,
    ['road', [-6.85, 0], [5.4, 0], asphalt, [0, 1]],
    ['concrete', [5.4, 0], [5.4, 0.15], walk, [-1, 0]],
    ['concrete', [5.4, 0.15], [6.85, 0.15], walk, [0, 1]],
    ['concrete', [6.85, 0.15], [6.85, 1], pale, [-1, 0]],
    ['concrete', [6.85, 1], [7.25, 1], pale, [0, 1]],
    ['concrete', [7.25, 1], [7.25, -0.75], pale, [1, 0]],
    ['concrete', [7.25, -0.75], [6.95, -0.75], pale, [0, -1]],
    ['concrete', [6.95, -0.75], [6.95, -0.3], pale, [-1, 0]],
    ['concrete', [6.95, -0.3], [4.4, -0.65], under, [0, -1]],
    ['concrete', [-4.4, -0.65], [-7.25, -0.3], under, [0, -1]],
    ['concrete', [-7.25, -0.3], [-7.25, 0.9], pale, [-1, 0]],
    ['concrete', [-7.25, 0.9], [-6.85, 0.9], pale, [0, 1]],
    ['concrete', [-6.85, 0.9], [-6.85, 0], pale, [1, 0]],
  ];
}
function decks(out, detail) {
  const list = stations(detail);
  for (const side of [-1, 1])
    for (let i = 1; i < list.length; i++) {
      const [s0, s1] = [list[i - 1], list[i]];
      const at = (s, [d, y]) => [s, deck(s) + y, axis(side, s) + side * d];
      const [from, to] = [section(detail, depth(s0)), section(detail, depth(s1))];
      from.forEach(([slot, p, q, color, hint], k) => {
        const [, u, v] = to[k];
        face(out, slot, [at(s0, p), at(s1, u), at(s1, v), at(s0, q)], color, [
          0,
          hint[1],
          side * hint[0],
        ]);
      });
      if (detail < 2) continue;
      // rails on both parapets
      for (const [d, y] of [
        [7.05, 1.3],
        [-7.05, 1.2],
      ]) {
        const r = (s, h) => at(s, [d, y + h]);
        const w = 0.05;
        const tube = (h) =>
          [
            [s0, -w],
            [s1, -w],
            [s1, w],
            [s0, w],
          ].map(([s, z]) => {
            const p = r(s, h);
            return [p[0], p[1], p[2] + z];
          });
        block(out, 'metal', tube(0), tube(0.1), steel, false);
      }
    }
  // closed ends of the boxes behind the abutments
  if (detail < 2) return;
  for (const [end, sign] of [
    [A, -1],
    [B, 1],
  ])
    for (const side of [-1, 1]) {
      const at = (d, y) => [end, deck(end) + y, axis(side, end) + side * d];
      const cap = [at(-4.4, -0.65), at(4.4, -0.65), at(3.3, -DEPTH), at(-3.3, -DEPTH)];
      face(out, 'concrete', cap, under, [sign, 0, 0]);
    }
}
function piers(out, detail) {
  const caps = detail > 1;
  const wall = (s, side, hx, hz, top, foot, flare) => {
    const z = axis(side, s);
    const r = (y, x, w) => ring(s - x, s + x, z - w, z + w, y);
    const seat = flare ? 3.55 : hz;
    if (detail === 0) {
      block(out, 'concrete', r(foot, hx, hz), r(top, hx, seat), pier, false);
      return;
    }
    const bend = flare ? top - 3.4 : top - 0.4;
    block(out, 'concrete', r(foot, hx, hz), r(bend, hx, hz), pier, false);
    block(out, 'concrete', r(bend, hx, hz), r(top, hx, seat), pier, false);
    if (caps) face(out, 'concrete', r(top, hx, seat), pier, [0, 1, 0]);
    // the two bearings between the wall and the box
    if (detail > 2)
      for (const b of [-1.9, 1.9])
        block(
          out,
          'concrete',
          ring(s - 0.6, s + 0.6, z + b - 0.6, z + b + 0.6, top),
          ring(s - 0.6, s + 0.6, z + b - 0.6, z + b + 0.6, top + 0.3),
          under,
        );
  };
  for (const side of [-1, 1]) {
    for (const s of RAMP_WEST.slice(1))
      wall(s, side, s > -41 ? 1.5 : 1.05, 2.5, deck(s) - DEPTH - 0.28, -4, true);
    for (const s of RAMP_EAST.slice(0, -1))
      wall(s, side, s < 591 ? 1.5 : 1.05, 2.6, deck(s) - DEPTH - 0.28, 3, true);
    // the haunched girder and its walls are one piece
    for (const s of MAIN) wall(s, side, 1.9, 3.3, deck(s) - depth(s) + 0.05, -4, false);
  }
}
/** Earth banks that carry both roads from the abutments to the end of the model. */
function banks(out, detail) {
  for (const [list, slope, base] of [
    [[WEST, -920, A], 1.2, -3],
    [[B, 880, 1000, EAST], 1.35, 0.5],
  ]) {
    const line = detail === 0 ? [list[0], list.at(-1)] : list;
    const at = (s) => {
      const y = deck(s) - 0.06;
      const [n, m] = [axis(1, s) + 7.7, axis(-1, s) - 7.7];
      const w = (y - base) * slope;
      return [
        [s, base, m - w],
        [s, y, m],
        [s, y, n],
        [s, base, n + w],
      ];
    };
    for (let i = 1; i < line.length; i++) {
      const [p, q] = [at(line[i - 1]), at(line[i])];
      // south slope, top and north slope; the slopes twist a little, so each is two flat halves
      for (const [k, look] of [
        [0, [0, 0.4, -1]],
        [1, [0, 1, 0]],
        [2, [0, 0.4, 1]],
      ]) {
        const f = [p[k], q[k], q[k + 1], p[k + 1]];
        triangle(out, 'bank', [f[0], f[1], f[2]], earth, look);
        triangle(out, 'bank', [f[0], f[2], f[3]], earth, look);
      }
    }
    if (list[0] === WEST) face(out, 'bank', at(WEST), earth, [-1, 0, 0]);
    if (detail === 0) continue;
    // both carriageways lie on the bank
    for (const side of [-1, 1])
      for (let i = 1; i < line.length; i++) {
        const [s0, s1] = [line[i - 1], line[i]];
        const e = (s, d) => [s, deck(s), axis(side, s) + side * d];
        face(out, 'road', [e(s0, -6.2), e(s1, -6.2), e(s1, 6), e(s0, 6)], asphalt, [0, 1, 0]);
        if (detail < 2) continue;
        // guard rail at the outer edge
        const g = (s, d, h) => [s, deck(s) + h, axis(side, s) + side * d];
        const low = [g(s0, 6.5, 0.42), g(s1, 6.5, 0.42), g(s1, 6.58, 0.42), g(s0, 6.58, 0.42)];
        const high = low.map(([x, y, z]) => [x, y + 0.36, z]);
        block(out, 'metal', low, high, steel);
        if (detail > 2)
          for (let s = s0 + 2; s < s1; s += 4) {
            const p = [
              g(s, 6.6, -0.1),
              g(s + 0.1, 6.6, -0.1),
              g(s + 0.1, 6.7, -0.1),
              g(s, 6.7, -0.1),
            ];
            block(
              out,
              'metal',
              p,
              p.map(([x, y, z]) => [x, y + 0.9, z]),
              steel,
              false,
            );
          }
      }
    // abutment wall under the girders, with stone paving down the front of the bank
    const west = list[0] === WEST;
    const s = west ? A : B;
    const o = west ? 1 : -1;
    const [n, m] = [axis(1, s) + 7.7, axis(-1, s) - 7.7];
    const y = deck(s);
    const seat = y - DEPTH - 0.35;
    block(
      out,
      'concrete',
      ring(
        Math.min(s - o * 1.2, s + o * 0.9),
        Math.max(s - o * 1.2, s + o * 0.9),
        m,
        n,
        seat - 0.8,
      ),
      ring(Math.min(s - o * 1.2, s + o * 0.9), Math.max(s - o * 1.2, s + o * 0.9), m, n, seat),
      pier,
    );
    const back = [
      [s - o * 0.1, seat - 0.02, m],
      [s - o * 0.1, y - 0.06, m],
      [s - o * 0.1, y - 0.06, n],
      [s - o * 0.1, seat - 0.02, n],
    ];
    face(out, 'concrete', back, pier, [o, 0, 0]);
    const w = (seat - 0.4 - base) * slope;
    const side = (y - 0.06 - base) * slope;
    const [a, b] = [
      [s + o * 0.5, seat - 0.4, m],
      [s + o * 0.5, seat - 0.4, n],
    ];
    const [c, d] = [
      [s + o * w, base, n],
      [s + o * w, base, m],
    ];
    face(out, 'bank', [a, b, c, d], riprap, [o, 0.6, 0]);
    // quarter cones close the corners
    for (const [top, foot, z] of [
      [a, d, m - side],
      [b, c, n + side],
    ]) {
      const e = z < 0 ? -1 : 1;
      const edge = [s - o * 0.1, y - 0.06, top[2]];
      const toe = [s - o * 0.1, base, z];
      const k = [s + o * w * 0.72, base, top[2] + e * side * 0.72];
      triangle(out, 'bank', [top, foot, k], riprap, [o, 0.6, 0.3 * e]);
      triangle(out, 'bank', [top, k, toe], riprap, [o * 0.4, 0.6, e]);
      triangle(out, 'bank', [top, toe, edge], riprap, [o * 0.4, 0.6, e]);
    }
  }
  // the bank ends in a wall below the next bridge
  const y = deck(EAST) - 0.02;
  const [n, m] = [axis(1, EAST) + 7.7, axis(-1, EAST) - 7.7];
  block(
    out,
    'concrete',
    ring(EAST - 0.8, EAST, m, n, 0.5),
    ring(EAST - 0.8, EAST, m, n, y - 0.1),
    pier,
  );
  const w = (y - 0.06 - 0.5) * 1.35;
  for (const [z, e] of [
    [m, -1],
    [n, 1],
  ])
    triangle(
      out,
      'bank',
      [
        [EAST - 0.4, y - 0.05, z],
        [EAST - 0.4, 0.5, z],
        [EAST - 0.4, 0.5, z + e * w],
      ],
      earth,
      [1, 0, 0],
    );
}
function triangle(out, slot, points, color, hint) {
  const n = normalFor(points[0], points[1], points[2]);
  const flip = dot(n, hint) < 0;
  const p = flip ? points.toReversed() : points;
  const f = flip ? n.map((v) => -v) : n;
  out.addConvexPolygon(slot, 'palette:#ffffff', p, f, (w) => [w[0], w[1] + w[2]], color);
}
function lamps(out, detail) {
  if (detail < 2) return;
  for (const side of [-1, 1])
    for (let s = -765; s < 785; s += 40) {
      const z = axis(side, s) + side * 7.38;
      const y = deck(s);
      const r = (h, w, c = z) => ring(s - w, s + w, c - w, c + w, y + h);
      block(out, 'metal', r(-0.55, 0.13), r(11.2, 0.07), steel, false);
      const arm = (h) =>
        ring(s - 0.05, s + 0.05, z - (side > 0 ? 1.5 : 0), z + (side > 0 ? 0 : 1.5), h);
      block(out, 'metal', arm(y + 11.1), arm(y + 11.2), steel, false);
      if (detail < 3) continue;
      const c = z - side * 1.75;
      block(
        out,
        'metal',
        ring(s - 0.14, s + 0.14, c - 0.35, c + 0.35, y + 11.02),
        ring(s - 0.14, s + 0.14, c - 0.35, c + 0.35, y + 11.18),
        steel,
      );
    }
}
function details(out, detail) {
  if (detail < 2) return;
  // lane lines
  for (const side of [-1, 1])
    for (const d of [-2.55, 1.15])
      for (let s = A + 6; s < B - 8; s += 15) {
        const p = (x, w) => [x, deck(x) + 0.05, axis(side, x) + side * d + w];
        face(
          out,
          'road',
          [p(s, -0.09), p(s + 5, -0.09), p(s + 5, 0.09), p(s, 0.09)],
          white,
          [0, 1, 0],
        );
      }
  if (detail < 3) return;
  for (const side of [-1, 1])
    for (let s = A + 1; s < B; s += 2.5)
      for (const [d, y] of [
        [7.05, 1],
        [-7.05, 0.9],
      ]) {
        const z = axis(side, s) + side * d;
        const h = deck(s) + y;
        block(
          out,
          'metal',
          ring(s - 0.04, s + 0.04, z - 0.03, z + 0.03, h - 0.02),
          ring(s - 0.04, s + 0.04, z - 0.03, z + 0.03, h + 0.32),
          steel,
          false,
        );
      }
}
function build(out, detail) {
  decks(out, detail);
  piers(out, detail);
  banks(out, detail);
  lamps(out, detail);
  details(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
