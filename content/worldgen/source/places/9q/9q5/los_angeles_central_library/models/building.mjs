/**
 * Los Angeles Central Library (Bertram Goodhue and Carleton Winslow, 1926; Tom Bradley Wing by Hardy Holzman Pfeiffer, 1993): stacked cubes of
 * smooth pale stucco with deep plain windows, a square tower with five slots a side and over it a pyramid of colored tile with a sunburst on
 * every face. The wing to the east repeats the masses in panels with bands of green, its atrium lies under a long glass roof.
 *
 * Frame (footprint.json): +Z looks north-east over Fifth Street, +X to the gardens on Flower Street, -Z to the head of Hope Street, -X to Grand
 * Avenue. Y = 0 is 92.2 m, the ground round the old building. Heights are those of the public lidar survey of 2016, given here in metres over
 * 85.7 m (`L`) where they were read; `y()` turns them into the model's.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const RAD = Math.PI / 180;
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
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
/** A color taken down. */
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

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};
const PAINT = ['roof', 'mark', 'mark2', 'paving', 'shade'];
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon', 'addCap']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};
const STUCCO = rgb('ecdcb4'),
  STUCCO2 = rgb('e4d2a8'),
  STONE = rgb('d9c6a2'),
  WING = rgb('dcc797'),
  WING2 = rgb('d2bb8a'),
  JOINT = rgb('a8946c'),
  GREENSTONE = rgb('7f8f7f'),
  GREENSTONE2 = rgb('6a7a6c'),
  ROOF = rgb('d8cdb4'),
  ROOF2 = rgb('8d8a84'),
  GLASS = rgb('4c595c'),
  SKYGLASS = rgb('7f9399'),
  FRAME = rgb('56645a'),
  DARK = rgb('2a2826'),
  PAVE = rgb('cfc3ad'),
  STEPS = rgb('b9ad98'),
  HEDGE = rgb('566b3a'),
  BLUE = rgb('45589c'),
  TILEGREEN = rgb('4f8a6c'),
  WHITE = rgb('f0ead8'),
  GOLD = rgb('dca650'),
  ORANGE = rgb('d2743c'),
  TEAL = rgb('6fa79b'),
  GILT = rgb('c89a3c');
const y = (L) => L - 6.5;

/** The four walls of a box: frame, length and the coordinate its `u` is measured from. `u` of an absolute coordinate c is `s * (c - from)`. */
function sides(x0, x1, z0, z1) {
  return {
    n: { F: facade([x0, z1], [1, 0]), l: x1 - x0, u: (c) => c - x0 },
    s: { F: facade([x1, z0], [-1, 0]), l: x1 - x0, u: (c) => x1 - c },
    w: { F: facade([x1, z1], [0, -1]), l: z1 - z0, u: (c) => z1 - c },
    e: { F: facade([x0, z0], [0, 1]), l: z1 - z0, u: (c) => c - z0 },
  };
}
/** The seams in rising order, without doubles. */
const steps = (list) => list.slice().sort((a, b) => a - b).filter((v, i, all) => !i || v - all[i - 1] > 1e-4);

/**
 * A wall with openings let into it. `holes` are { a, b, c, d, deep, glass, bars: [across, up], frame }: from a to b along the wall, c to d in
 * height. Far off the panes lie on the wall instead.
 */
function skin(out, F, u0, u1, y0, y1, holes, color, detail, slot = 'stucco') {
  const N = [F.normal[0], 0, F.normal[1]];
  const quad = (s, a, b, c, d, k, tint) => face(out, s, [F.P(a, c, k), F.P(b, c, k), F.P(b, d, k), F.P(a, d, k)], N, tint);
  if (detail < 2) {
    quad(slot, u0, u1, y0, y1, 0, color);
    if (detail) for (const h of holes) if ((h.b - h.a) * (h.d - h.c) > 5) quad(h.slot ?? 'glass', h.a, h.b, h.c, h.d, 0.1, h.glass ?? GLASS);
    return;
  }
  const us = steps([u0, u1, ...holes.flatMap((h) => [h.a, h.b])]), ys = steps([y0, y1, ...holes.flatMap((h) => [h.c, h.d])]);
  for (let i = 1; i < us.length; i++) for (let j = 1; j < ys.length; j++) {
    const [u, v] = [(us[i] + us[i - 1]) / 2, (ys[j] + ys[j - 1]) / 2];
    if (!holes.some((h) => u > h.a && u < h.b && v > h.c && v < h.d)) quad(slot, us[i - 1], us[i], ys[j - 1], ys[j], 0, color);
  }
  for (const h of holes) {
    const k = -(h.deep ?? 0.45), side = dim(color, 0.93);
    const reveal = (p, dir) => face(out, slot, p, dir, side);
    const ax = [F.P(1, 0, 0)[0] - F.P(0, 0, 0)[0], 0, F.P(1, 0, 0)[2] - F.P(0, 0, 0)[2]];
    const cut = (list, lo, hi) => list.filter((v) => v >= lo - 1e-4 && v <= hi + 1e-4);
    const vs = cut(ys, h.c, h.d), hs = cut(us, h.a, h.b);
    for (let j = 1; j < vs.length; j++) {
      reveal([F.P(h.a, vs[j - 1], 0), F.P(h.a, vs[j], 0), F.P(h.a, vs[j], k), F.P(h.a, vs[j - 1], k)], ax);
      reveal([F.P(h.b, vs[j - 1], 0), F.P(h.b, vs[j], 0), F.P(h.b, vs[j], k), F.P(h.b, vs[j - 1], k)], ax.map((v) => -v));
    }
    for (let i = 1; i < hs.length; i++) {
      reveal([F.P(hs[i - 1], h.c, 0), F.P(hs[i], h.c, 0), F.P(hs[i], h.c, k), F.P(hs[i - 1], h.c, k)], UP);
      reveal([F.P(hs[i - 1], h.d, 0), F.P(hs[i], h.d, 0), F.P(hs[i], h.d, k), F.P(hs[i - 1], h.d, k)], [0, -1, 0]);
    }
    for (let i = 1; i < hs.length; i++) for (let j = 1; j < vs.length; j++) quad(h.slot ?? 'glass', hs[i - 1], hs[i], vs[j - 1], vs[j], k, h.glass ?? GLASS);
    const [nx, ny] = h.bars ?? [0, 0], t = detail > 2 ? 0.045 : 0.07;
    for (let i = 1; i <= nx; i++) { const u = h.a + ((h.b - h.a) * i) / (nx + 1); quad('mark', u - t, u + t, h.c, h.d, k + 0.07, h.frame ?? FRAME); }
    if (detail > 2) for (let j = 1; j <= ny; j++) { const v = h.c + ((h.d - h.c) * j) / (ny + 1); quad('mark2', h.a, h.b, v - t, v + t, k + 0.13, h.frame ?? FRAME); }
  }
}

/**
 * A block with a parapet. `top` and `floor` are the heights of parapet and roof, `foot` where its walls end; `n`, `s`, `w`, `e` list the
 * openings of a side as [center, sill, width, height, options], or are null where another block hides the side.
 */
function mass(out, detail, [x0, x1, z0, z1], top, foot, opts = {}) {
  const { color = STUCCO, rim = 0.45, floor = top - 0.65, roof = ROOF, slot = 'stucco' } = opts, S = sides(x0, x1, z0, z1);
  for (const [k, { F, l, u }] of Object.entries(S)) {
    if (opts[k] === null) continue;
    const holes = (opts[k] ?? []).map(([c, sill, w, h, more]) => ({ a: u(c) - w / 2, b: u(c) + w / 2, c: sill, d: sill + h, ...more }));
    skin(out, F, 0, l, foot, top, holes, color, detail, slot);
    if (opts.joints && detail > 1) joints(out, F, l, foot, top, holes, opts.joints, detail);
  }
  lid(out, detail, [x0, x1, z0, z1], top, floor, rim, color, roof, opts.court);
}
const rectOf = ([x0, x1, z0, z1], h) => [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]];
/** Parapet and roof over a rectangle, with a hole for a court if there is one. */
function lid(out, detail, r, top, floor, rim, color, roof, court) {
  const deep = detail > 1 && floor < top - 0.05, inner = deep ? [r[0] + rim, r[1] - rim, r[2] + rim, r[3] - rim] : r, h = deep ? floor : top;
  const I = rectOf(inner, top);
  if (deep) {
    const O = rectOf(r, top), D = rectOf(inner, h), to = [[0, 0, 1], [-1, 0, 0], [0, 0, -1], [1, 0, 0]];
    for (const i of range(4)) {
      face(out, 'stucco', [O[i], O[(i + 1) % 4], I[(i + 1) % 4], I[i]], UP, dim(color, 0.97));
      face(out, 'stucco', [I[i], I[(i + 1) % 4], D[(i + 1) % 4], D[i]], to[i], color);
    }
  }
  const R = rectOf(inner, h);
  if (!court) return face(out, 'roof', R, UP, roof);
  const C = rectOf(court, h);
  for (const i of range(4)) face(out, 'roof', [R[i], R[(i + 1) % 4], C[(i + 1) % 4], C[i]], UP, roof);
}
/** Score lines of a wall made of panels, `[across, up]` metres apart, broken where an opening is. */
function joints(out, F, l, foot, top, holes, [du, dv], detail) {
  const N = [F.normal[0], 0, F.normal[1]], t = detail > 2 ? 0.045 : 0.08, k = 0.05;
  const line = (a, b, c, d, slot) => face(out, slot, [F.P(a, c, k), F.P(b, c, k), F.P(b, d, k), F.P(a, d, k)], N, JOINT);
  const gaps = (lo, hi, cuts) => { let at = lo; const free = []; for (const [a, b] of cuts.sort((p, q) => p[0] - q[0])) { if (a > at + 0.1) free.push([at, a]); if (b > at) at = b; } if (hi > at + 0.1) free.push([at, hi]); return free; };
  const n = Math.max(1, Math.round(l / du));
  for (let i = 1; i < n; i++) { const u = (l * i) / n; for (const [c, d] of gaps(foot, top, holes.filter((h) => h.a < u + 0.2 && h.b > u - 0.2).map((h) => [h.c, h.d]))) line(u - t, u + t, c, d, 'mark'); }
  for (let v = top - 1.1; v > Math.max(foot, -7) + 0.4; v -= dv) for (const [a, b] of gaps(0, l, holes.filter((h) => h.c < v + 0.2 && h.d > v - 0.2).map((h) => [h.a, h.b]))) line(a, b, v - t, v + t, 'mark2');
}
/** Shallow buttresses on one wall of a block, sloped back at the top. */
function piers(out, detail, S, list, w, y0, y1, d, color = STUCCO) {
  if (detail < 2) return;
  const { F, u } = S;
  for (const c of list) {
    const a = u(c) - w / 2, b = u(c) + w / 2, m = y1 - d * 1.4, N = [F.normal[0], 0, F.normal[1]], ax = F.P(1, 0, 0).map((v, i) => v - F.P(0, 0, 0)[i]);
    face(out, 'stucco', [F.P(a, y0, d), F.P(b, y0, d), F.P(b, m, d), F.P(a, m, d)], N, color);
    face(out, 'stucco', [F.P(a, m, d), F.P(b, m, d), F.P(b, y1, 0), F.P(a, y1, 0)], [N[0], 1, N[2]], color);
    face(out, 'stucco', [F.P(a, y0, 0), F.P(a, y0, d), F.P(a, m, d), F.P(a, y1, 0)], ax.map((v) => -v), color);
    face(out, 'stucco', [F.P(b, y0, 0), F.P(b, y0, d), F.P(b, m, d), F.P(b, y1, 0)], ax, color);
  }
}
const box = (out, slot, [x0, x1, z0, z1], y0, y1, color, more = {}) => extrude(out, slot, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, color, more);

// ---------------------------------------------------------------------------------- the building of 1926

const TOPY = 17.4,
  FLOOR = 16.75;
const small = (c, w = 1.65) => [c, 12.1, w, 1.85, { bars: [1, 1] }],
  big = (c, w = 2.3) => [c, 6.2, w, 3.7, { bars: [2, 3] }],
  low = (c, w = 1.8) => [c, 1.3, w, 1.6, { bars: [1, 1] }];
const bays = (list) => list.flatMap((c) => [small(c), big(c), low(c)]);

function old(out, detail) {
  const d = detail;
  const M = [-6, 66.3, -33, 15.5], S = sides(...M);
  mass(out, d, M, TOPY, -1.6, {
    floor: FLOOR,
    court: [14, 46, -20, 6],
    n: bays([3.5, 8, 12.4, 16.4, 46, 50.5, 55, 59.5, 63.9]).concat([[-2.4, 9.9, 1.7, 3.6, { bars: [1, 3] }], [-2.4, 2.2, 1.9, 2.2, { bars: [1, 1] }]]),
    w: bays([-30, -25.6, -21.3, -3.5, 0.4, 13.3]).concat([-17.1, -8.1].flatMap((c) => [small(c, 1.5), [c, 8.1, 1.1, 1.7, { bars: [1, 1] }], [c, 4.6, 1.1, 1.5, { bars: [1, 1] }]])),
    s: [],
    e: [[-1, 12.1, 1.65, 1.85, { bars: [1, 1] }], [4.4, 12.1, 1.65, 1.85, { bars: [1, 1] }], [10.4, 9.9, 1.7, 3.6, { bars: [1, 3] }], [10.4, 2.2, 1.9, 2.2, { bars: [1, 1] }]],
  });
  piers(out, d, S.w, [-32.1, -27.8, -23.4, -5.6, -1.6], 1.25, -1.6, 15.9, 0.5);
  piers(out, d, S.n, [5.75, 10.2, 14.4, 48.2, 52.7, 57.2, 61.7], 1.2, -1.6, 15.9, 0.45);
  // Light courts round the foot of the tower.
  const W = [14, 46, -20, 6];
  for (const [r, L] of [[[14, 19, -20, -2], 12.1], [[41, 46, -20, -2], 12.1], [[14, 46, -2.5, 6], 9.3]]) face(out, 'roof', rectOf(r, L), UP, ROOF2);
  const inner = [[[W[1], W[2]], [W[1], W[3]], [-1, 0, 0]], [[W[0], W[2]], [W[0], W[3]], [1, 0, 0]], [[W[0], W[3]], [W[1], W[3]], [0, 0, -1]]];
  const h = d > 1 ? FLOOR : TOPY;
  for (const [p, q, n] of inner) face(out, 'stucco', [[p[0], 9, p[1]], [q[0], 9, q[1]], [q[0], h, q[1]], [p[0], h, p[1]]], n, STUCCO2);

  // West: the raised middle with the inscription, the stone frontispiece with its arched door, two figures and the relief.
  const m = [62, 66.9, -20.6, -5];
  mass(out, d, m, 18.1, -1.6, { n: d > 1 ? [] : null, s: d > 1 ? [] : null, e: d > 1 ? [] : null, floor: 17.6,
    w: [...[-17.1, -8.1].flatMap((c) => [small(c, 1.5), [c, 8.1, 1.1, 1.7, { bars: [1, 1] }], [c, 4.6, 1.1, 1.5, { bars: [1, 1] }]]), small(-12.8, 1.7)] });
  portalWest(out, d);
  mass(out, d, [65, 68.8, 2, 11.2], 18.9, -1.6, { floor: 18.5, w: [] });
  mass(out, d, [65, 71.2, 2.9, 7.2], 6.4, -1.6, { floor: 6, w: [[5, 1.4, 1.3, 2.2, { bars: [1, 1] }]] });

  // North: the block over the Fifth Street entrance between two broad piers.
  const five = range(5).map((i) => 31 + (i - 2) * 2.95);
  mass(out, d, [22, 40, 7, 19.1], 18.6, -1.6, { floor: 18, s: d > 1 ? [] : null, w: null, e: null,
    n: five.flatMap((c) => [[c, 13.4, 1.45, 2.1, { bars: [1, 2] }], [c, 9.3, 1.45, 2, { bars: [1, 2] }]]) });
  for (const [a, b, c] of [[18.6, 23.2, 20.9], [38.8, 43.4, 41.1]]) {
    mass(out, d, [a, b, 7.6, 20], 19.2, -1.6, { floor: 18.8, n: [[c, 15.8, 0.8, 1.3, { glass: DARK, slot: 'shade' }], [c, 9.8, 1.4, 2.1, { bars: [1, 2] }], [c, 2.6, 1.4, 2.1, { bars: [1, 2] }]] });
  }
  portalNorth(out, d);
  south(out, d);
}

/** A pointed or round arch of the door: jambs and a half circle of `n` pieces, a dark face `k` metres in front of the wall. */
function archFace(out, slot, F, c, y0, w, spring, k, color, n) {
  const N = [F.normal[0], 0, F.normal[1]], ring = [[c - w, y0], [c + w, y0]];
  for (const i of range(n + 1)) { const t = (Math.PI * i) / n; ring.push([c + w * Math.cos(t), spring + w * Math.sin(t)]); }
  face(out, slot, ring.map(([u, v]) => F.P(u, v, k)), N, color);
}
function portalWest(out, d) {
  const F = facade([66.9, 0], [0, -1]), c = 12.6; // u runs towards -Z; the axis lies at z = -12.6
  if (d < 1) return;
  // Stone frontispiece in three steps, the lowest widest.
  for (const [w, top, k] of [[3.3, 6.2, 2.3], [2.9, 9.2, 1.9], [2.55, 12.3, 1.5]]) fbox(out, 'stucco', F, c - w, c + w, -1.6, top, 0, k, STONE);
  if (d < 2) return;
  archFace(out, 'shade', F, c, 0.6, 1.15, 3.2, 2.36, DARK, d > 2 ? 12 : 6);
  if (d > 2) {
    const n = 12; // archivolt
    for (const i of range(n)) { const [a, b] = [(Math.PI * i) / n, (Math.PI * (i + 1)) / n], at = (r, t, k) => F.P(c + r * Math.cos(t), 3.2 + r * Math.sin(t), k); face(out, 'stucco', [at(1.15, a, 2.5), at(1.55, a, 2.5), at(1.55, b, 2.5), at(1.15, b, 2.5)], [1, 0, 0], STUCCO2); face(out, 'stucco', [at(1.55, a, 2.5), at(1.55, a, 2.3), at(1.55, b, 2.3), at(1.55, b, 2.5)], [0, Math.sin((a + b) / 2), -Math.cos((a + b) / 2)], STUCCO2); face(out, 'shade', [at(1.15, a, 2.5), at(1.15, a, 2.3), at(1.15, b, 2.3), at(1.15, b, 2.5)], [0, -Math.sin((a + b) / 2), Math.cos((a + b) / 2)], STONE); }
  }
  fbox(out, 'mark', F, c - 0.16, c + 0.16, 5.2, 5.8, 2.3, 2.7, GILT, { bottom: true });
  // The relief with its corbels and, in niches either side, the two figures.
  fbox(out, 'stucco', F, c - 1.35, c + 1.35, 6.9, 8.6, 1.9, 2.35, STONE, { bottom: true });
  if (d > 2) for (const [u, v, w, h] of [[-0.95, 7.2, 0.32, 1], [-0.45, 7.35, 0.4, 0.8], [0.12, 7.25, 0.34, 1.05], [0.65, 7.4, 0.42, 0.75], [1.05, 7.2, 0.24, 0.9]]) fbox(out, 'stucco', F, c + u - w / 2, c + u + w / 2, v, v + h, 2.3, 2.5, dim(STONE, 0.86), { bottom: true });
  fbox(out, 'shade', F, c - 0.75, c + 0.75, 9.6, 11.6, 1.5, 1.56, dim(STONE, 0.7), { bottom: true });
  for (const s of [-1, 1]) {
    const u = c + s * 1.85;
    fbox(out, 'stucco', F, u - 0.62, u + 0.62, 8.4, 12.6, 1.5, 1.95, STONE, { bottom: true });
    fbox(out, 'shade', F, u - 0.42, u + 0.42, 8.8, 12.3, 1.9, 2, dim(STONE, 0.72), { bottom: true });
    fbox(out, 'stucco', F, u - 0.36, u + 0.36, 8.8, 11.4, 1.95, 2.2, STUCCO2, { bottom: true });
    fbox(out, 'stucco', F, u - 0.17, u + 0.17, 11.4, 12, 1.95, 2.25, STUCCO2, { bottom: true });
  }
  // Steps and the parapets beside them.
  for (const i of range(d > 2 ? 4 : 2)) { const n = d > 2 ? 4 : 2, k = 2.3 + 1.6 * ((n - i) / n); fbox(out, 'paving', F, c - 2.6, c + 2.6, -1.2, 0.6 * ((i + 1) / n), 0, k + 0.9, STEPS); }
}
function portalNorth(out, d) {
  const F = facade([0, 19.1], [1, 0]), c = 31;
  if (d < 1) return;
  for (const [w, top, k] of [[7, 5.6, 0.7], [5, 7.6, 1.05], [2.9, 8.6, 1.4]]) fbox(out, 'stucco', F, c - w, c + w, -1.6, top, 0, k, STONE);
  if (d < 2) return;
  archFace(out, 'shade', F, c, 0.3, 1.35, 2.7, 1.46, DARK, d > 2 ? 12 : 6);
  fbox(out, 'stucco', F, c - 1.25, c + 1.25, 6, 8.1, 1.4, 1.55, STUCCO2, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'stucco', F, c + s * 3.6 - 0.45, c + s * 3.6 + 0.45, 7.5, 8.6, 0.6, 1.1, STONE, { bottom: true });
  fbox(out, 'mark', F, c - 0.16, c + 0.16, 5, 5.6, 1.4, 1.8, TILEGREEN, { bottom: true });
  fbox(out, 'paving', F, c - 3.4, c + 3.4, -1.2, 0.3, 0, 3, STEPS);
}
function south(out, d) {
  // The wall over Hope Street: seven bays, six piers that end in figures, the frieze with the names of the arts between them.
  const p = 4.78, c0 = 30.4, seven = range(7).map((i) => c0 + (i - 3) * p);
  mass(out, d, [13.6, 46.8, -40, -32], 13.7, -5, { floor: 12.2, w: null, e: null, n: null, s: seven.flatMap((c) => [[c, 6.2, 2.75, 4.2, { bars: [3, 5], deep: 0.6 }], c === c0 ? [c, 0.2, 2, 2.7, { glass: DARK, slot: 'shade', deep: 0.6 }] : [c, 2.35, 1.9, 1.35, { bars: [1, 1] }]]) });
  const F = facade([46.8, -40], [-1, 0]), u = (x) => 46.8 - x;
  if (d > 1) {
    for (const i of range(6)) {
      const c = u(c0 + (i - 2.5) * p);
      fbox(out, 'stucco', F, c - 0.62, c + 0.62, -5, 9.6, 0, 0.55, STUCCO2);
      fbox(out, 'stucco', F, c - 0.5, c + 0.5, 9.6, 12.75, 0, 0.75, STONE, { bottom: true });
      if (d > 2) fbox(out, 'stucco', F, c - 0.36, c + 0.36, 10.4, 12.3, 0.75, 0.95, STUCCO2, { bottom: true });
      fbox(out, 'stucco', F, c - 0.24, c + 0.24, 12.75, 13.6, 0.1, 0.72, STONE, { bottom: true });
    }
    for (const c of seven) { fbox(out, 'stucco', F, u(c) - 1.75, u(c) + 1.75, 10.95, 12.25, 0, 0.14, STONE, { bottom: true }); fbox(out, 'stucco', F, u(c) - 1.75, u(c) + 1.75, 5.7, 5.95, 0, 0.25, STONE, { bottom: true }); }
    fbox(out, 'stucco', F, 0, 33.2, 13.3, 13.7, 0, 0.2, STUCCO2, { bottom: true });
    fbox(out, 'stucco', F, u(c0) - 1.5, u(c0) + 1.5, 3.2, 4.1, 0, 0.35, STONE, { bottom: true });
    if (d > 2) for (const i of range(7)) { const t = (Math.PI * (i + 0.5)) / 7, r = 1.25; bar(out, 'stucco', F.P(u(c0), 4.1, 0.2), F.P(u(c0) + r * Math.cos(t), 4.1 + r * Math.sin(t), 0.2), 0.3, STONE); }
  }
  // Blocks at its ends and the low corner pavilions.
  mass(out, d, [5, 13.8, -41.3, -32], 16.8, -5, { floor: 16.2, n: null, s: [small(9.6), big(9.6), low(9.6)] });
  mass(out, d, [46.6, 56, -41.3, -32], 16.8, -5, { floor: 16.2, n: null, s: [small(50.6), big(50.6), low(50.6)] });
  mass(out, d, [-6, 5.4, -37, -32], TOPY, -5, { floor: FLOOR, n: null, e: [] });
  mass(out, d, [55.6, 66.3, -37, -32], TOPY, -5, { floor: FLOOR, n: null, w: [] });
  mass(out, d, [-6, 5.2, -45.6, -36.6], 13, -6, { floor: 12.1, n: null, s: [[-0.4, 6.2, 2.3, 3.7, { bars: [2, 3] }], low(-0.4)], e: [big(-41), low(-41)] });
  mass(out, d, [54.4, 66.5, -45.8, -36.6], 13, -5, { floor: 12.1, n: null, s: [57.6, 63.2].flatMap((c) => [big(c), low(c)]), w: [big(-41), low(-41)] });
  if (d > 1) for (const c of [57.6, 63.2]) balcony(out, d, facade([66.5, -45.8], [-1, 0]), 66.5 - c, 6);
}
function balcony(out, d, F, c, h) {
  fbox(out, 'mark', F, c - 1.4, c + 1.4, h - 0.12, h, 0, 0.75, FRAME, { bottom: true });
  for (const v of [0.35, 0.85]) bar(out, 'mark', F.P(c - 1.4, h + v, 0.72), F.P(c + 1.4, h + v, 0.72), 0.06, FRAME);
  if (d > 2) for (const i of range(8)) { const u = c - 1.4 + (2.8 * i) / 7; bar(out, 'mark', F.P(u, h, 0.72), F.P(u, h + 0.85, 0.72), 0.05, FRAME); }
}

// ---------------------------------------------------------------------------------------------- the tower

const CX = 30,
  CZ = -12;
function tower(out, d) {
  const b = 26, base = 9;
  // Shoulders on the south with their little windows, the cross-shaped base, the shaft.
  const three = (c) => range(3).map((i) => [c + (i - 1) * 1.05, 17.9, 0.5, 1.6]);
  mass(out, d, [13.9, 46.1, -24.6, -19], 20.8, 12, { floor: 20.4, s: d > 1 ? [...three(18), ...three(42)] : [], n: d > 1 ? [...three(16.6), ...three(43.4)] : [], w: d > 1 ? [[-21.8, 17.9, 1.3, 1.6]] : [], e: d > 1 ? [[-21.8, 17.9, 1.3, 1.6]] : [] });
  mass(out, d, [22.8, 37.2, -23.1, 1.1], b, base, { floor: b, s: [], n: [] });
  mass(out, d, [18.4, 41.6, -19.2, -4.8], b, base, { floor: b });
  if (d > 1) for (const [x0, x1, z0, z1] of [[19.8, 22.8, 1, 4], [37.2, 40.2, 1, 4]]) box(out, 'stucco', [x0, x1, z0 - 6, z1 - 3], 9, 19.6, STUCCO2);
  const h = 6.9, top = 37.6, slot = (c) => range(5).map((i) => [c + (i - 2) * 1.04, 27.2, 0.56, 7.2, { deep: 0.7, glass: rgb('55615f') }]);
  mass(out, d, [CX - h, CX + h, CZ - h, CZ + h], 36.9, b - 0.2, { floor: 36.9, n: slot(CX), s: slot(CX), w: slot(CZ), e: slot(CZ) });
  for (const [k, { F, l }] of Object.entries(sides(CX - h, CX + h, CZ - h, CZ + h))) {
    // Broad corners a little forward and higher than the panel with the slots, at their inner edges the carved figures.
    for (const [a, e] of [[-0.3, 3.6], [l - 3.6, l + 0.3]]) if (d) fbox(out, 'stucco', F, a, e, b - 0.2, top, -1.4, 0.3, STUCCO);
    if (d > 1) for (const u of [3.75, l - 3.75]) { fbox(out, 'stucco', F, u - 0.42, u + 0.42, 34.9, 37.3, 0, 0.5, STONE, { bottom: true }); fbox(out, 'stucco', F, u - 0.25, u + 0.25, 37.3, 37.95, 0, 0.45, STONE, { bottom: true }); }
    if (d > 1) fbox(out, 'stucco', F, 4.2, l - 4.2, 35.5, 36.4, 0, 0.12, STONE, { bottom: true });
    if (d > 2 && k) for (const i of range(6)) fbox(out, 'stucco', F, l / 2 + (i - 2.5) * 1.04 - 0.12, l / 2 + (i - 2.5) * 1.04 + 0.12, 26.6, 34.9, 0, 0.12, STUCCO2, { bottom: true });
  }
  pyramid(out, d);
}
function pyramid(out, d) {
  const g = 5.25, y0 = 36.8, eave = 41.5, r = 5.6, apex = 46.15;
  const S = sides(CX - g, CX + g, CZ - g, CZ + g);
  for (const { F, l } of Object.values(S)) {
    const N = [F.normal[0], 0, F.normal[1]], P = (a, b, c, e, k, col, slot = 'mark') => face(out, slot, [F.P(a, c, k), F.P(b, c, k), F.P(b, e, k), F.P(a, e, k)], N, col);
    P(0, l, y0, 40.3, 0, BLUE, 'shade');
    P(0, l, 40.3, eave, 0, TILEGREEN, 'shade');
    if (d < 1) continue;
    P(0, l, 40.2, 40.45, 0.06, WHITE);
    P(0, l, 41.2, eave, 0.06, WHITE);
    if (d < 2) continue;
    const n = d > 2 ? 12 : 6;
    for (const i of range(n + 1)) fbox(out, 'mark', F, (l * i) / n - 0.13, (l * i) / n + 0.13, y0, 40.2, 0, 0.16, WHITE);
    for (const i of [1, 3, 5, 6, 8, 10]) if (d > 2) P((l * (i + 0.28)) / 12, (l * (i + 0.72)) / 12, 37.6, 39.4, 0.07, DARK, 'mark2');
    if (d > 2) for (const i of range(16)) { const [a, b] = [(l * i) / 16, (l * (i + 1)) / 16]; face(out, 'mark', [F.P(a, 40.55, 0.07), F.P(b, 40.55, 0.07), F.P((a + b) / 2, 41.1, 0.07)], N, rgb('2f5f52')); }
  }
  // Its faces: gold field with bands along the edges and the sunburst in the middle.
  const C = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => [CX + a, eave, CZ + b]), top = [CX, apex, CZ];
  face(out, 'shade', C, [0, -1, 0], WHITE);
  for (const i of range(4)) {
    const [a, b] = [C[i], C[(i + 1) % 4]], mid = lerp(a, b, 0.5), n = [(mid[0] - CX) / r, r / (apex - eave), (mid[2] - CZ) / r], q = Math.hypot(...n), s = Math.hypot(r, apex - eave);
    // (u, v): metres from the middle of the eave along it and up the slope.
    const at = (u, v, k) => { const f = v / s, m = lerp(mid, top, f), e = b.map((x, j) => (x - a[j]) / (2 * r)); return m.map((x, j) => x + e[j] * u + (n[j] / q) * k); };
    face(out, 'roof', [a, b, top], n, d ? rgb('b9b06e') : GOLD);
    if (!d) continue;
    const tri3 = (inset, k, col, slot) => { const w = r - inset * 1.9, h = s - inset * 2.2; face(out, slot, [at(-w, inset * 0.8, k), at(w, inset * 0.8, k), at(0, h, k)], n, col); };
    tri3(0.32, 0.06, WHITE, 'mark');
    tri3(0.45, 0.1, GOLD, 'mark');
    if (d < 2) continue;
    const disc = (cu, cv, ru, rv, k, col, m) => face(out, 'mark2', range(m).map((j) => at(cu + ru * Math.cos((2 * Math.PI * j) / m), cv + rv * Math.sin((2 * Math.PI * j) / m), k)), n, col);
    const m = d > 2 ? 24 : 12, cv = 2.35;
    disc(0, cv, 2.55, 1.62, 0.16, ORANGE, m);
    disc(0, cv, 2.35, 1.46, 0.2, TEAL, m);
    disc(0, cv, 2.0, 1.2, 0.24, WHITE, m);
    const rays = d > 2 ? 16 : 8;
    for (const j of range(rays)) { const t = (2 * Math.PI * (j + 0.5)) / rays, w = 0.17, p = (t1, k) => at(k * 1.85 * Math.cos(t1), cv + k * 1.1 * Math.sin(t1), 0.29); face(out, 'mark2', [p(t - w, 0.45), p(t + w, 0.45), p(t, 1)], n, ORANGE); }
    disc(0, cv, 0.85, 0.52, 0.32, GOLD, rays);
    if (d > 2) for (const e of [-1, 1]) disc(e * 3.75, 0.95, 0.55, 0.4, 0.16, ORANGE, 8);
  }
  if (d) { box(out, 'mark', [CX - 0.35, CX + 0.35, CZ - 0.35, CZ + 0.35], apex - 0.6, apex + 0.35, GILT); bar(out, 'mark', [CX, apex, CZ], [CX, 48.6, CZ], 0.26, GILT, 6); box(out, 'mark', [CX - 0.24, CX + 0.24, CZ - 0.24, CZ + 0.24], 48.4, 49.3, GILT); }
}

// ------------------------------------------------------------------------------- the Tom Bradley Wing of 1993

const J = [4.6, 3.6];
function wing(out, d) {
  const foot = -9, B = { color: WING, joints: J }, dark = (c, sill, w, h, bars = [3, 3]) => [c, sill, w, h, { bars, glass: rgb('3b4648'), frame: GREENSTONE2, deep: 0.6 }];
  const rowOf = (a, b, n, sill, w = 0.8, h = 0.8) => range(n).map((i) => [a + ((b - a) * (i + 0.5)) / n, sill, w, h]);
  // Its large southern block over the reading rooms and the bar that joins it to the old building.
  mass(out, d, [-73, -17, -39.7, -17.4], 17.9, foot, { ...B, floor: 17.3, n: null, e: [], w: [], s: range(6).flatMap((i) => [dark(-68 + i * 6.6, 12, 3, 3), dark(-68 + i * 6.6, 6, 3, 3)]).filter(([c]) => c < -36).concat([dark(-30, 12.4, 3, 2.6), dark(-23, 12.4, 3, 2.6)]) });
  mass(out, d, [-19.2, -5.5, -31.2, 3.3], 18.9, -3, { ...B, floor: 18, s: [], n: [dark(-12.4, 1.5, 6, 10.5, [5, 6]), ...rowOf(-17, -7.8, 4, 14.6)], e: [] });
  for (const [r, h] of [[[-16.2, -5.9, -25.2, -13.8], 21.5], [[-15.4, -5.9, -7.4, 1.4], 21.5]]) mass(out, d, r, h, 17.8, { ...B, joints: null, floor: h - 0.4, color: WING2 });
  // The atrium: glass on both slopes, a flat glazed strip and the lower link on the side of the street.
  const A = [-71.6, -18.6, -17.6, -3.6], zr = -10.6, ridge = 19.5, eave = 17.3;
  for (const [z, nz] of [[A[2], -1], [A[3], 1]]) {
    face(out, 'glass', [[A[0], eave, z], [A[1], eave, z], [A[1], ridge, zr], [A[0], ridge, zr]], [0, 1, nz * 0.3], SKYGLASS);
    if (d > 1) {
      const n = d > 2 ? 24 : 12, k = 0.06;
      for (const i of range(n + 1)) { const x = A[0] + ((A[1] - A[0]) * i) / n, t = i % 4 ? 0.07 : 0.16; face(out, 'mark', [[x - t, eave + k, z], [x + t, eave + k, z], [x + t, ridge + k, zr], [x - t, ridge + k, zr]], [0, 1, nz * 0.3], WHITE); }
      if (d > 2) for (const f of [0.02, 0.33, 0.66, 0.98]) { const m = (s) => [z + (zr - z) * s, eave + (ridge - eave) * s + 0.1]; const [p, q] = [m(f - 0.015), m(f + 0.015)]; face(out, 'mark2', [[A[0], p[1], p[0]], [A[1], p[1], p[0]], [A[1], q[1], q[0]], [A[0], q[1], q[0]]], [0, 1, nz * 0.3], WHITE); }
    }
  }
  mass(out, d, [-73, -18, -4.4, 0.6], 13.9, foot, { ...B, s: null, w: null, e: null, floor: 13.3, n: range(4).map((i) => dark(-52 + i * 8.6, 6.8, 5.4, 5.6, [5, 4])) });
  if (d > 1) face(out, 'glass', [[-71.6, eave, -3.6], [-18.6, eave, -3.6], [-18.6, 13.3, -3.6], [-71.6, 13.3, -3.6]], [0, 0, 1], SKYGLASS);
  else face(out, 'glass', [[-73, 17.3, -3.6], [-18, 17.3, -3.6], [-18, 13.9, -3.6], [-73, 13.9, -3.6]], [0, 0, 1], SKYGLASS);
  mass(out, d, [-58, -18.4, 0, 3.2], 6.1, foot + 4, { ...B, floor: 5.6, s: null, e: null, w: null, n: [dark(-44, 0.4, 7.5, 3.6, [5, 1]), dark(-28, 0.4, 7.5, 3.6, [5, 1])] });
  // The corner on Fifth Street and Grand Avenue: a block set back behind another, small windows under the edge.
  mass(out, d, [-76, -58, -2, 16.6], 13.9, 0, { ...B, floor: 13.3, w: [], s: null, n: rowOf(-75, -59, 6, 11.4), e: rowOf(1, 15.6, 5, 11.4) });
  mass(out, d, [-80, -57.4, 0, 20.6], 9.4, foot, { ...B, floor: 9.2, s: null, n: [dark(-73, 1.2, 4.2, 5.4, [3, 4]), dark(-64.6, 1.2, 4.2, 5.4, [3, 4])], w: [dark(9, 2, 4, 4.6, [3, 3])], e: [] });
  // Pavilions of the little court towards Fifth Street with its pergola.
  mass(out, d, [-57.8, -51, 1.8, 16.6], 7, -1.6, { ...B, floor: 6.6, s: null, e: null, n: [dark(-54.4, 0.8, 3.2, 4)], w: [dark(10, 0.8, 4.2, 4)] });
  mass(out, d, [-39.2, -34, 1.6, 16.6], 7, -1.6, { ...B, floor: 6.6, s: null, n: [dark(-36.6, 0.8, 2.6, 4)], w: [dark(10, 0.8, 4.2, 4)], e: [dark(10, 0.8, 4.2, 4)] });
  if (d > 1) for (const i of range(d > 2 ? 7 : 4)) { const z = 4.4 + (11.2 * i) / (d > 2 ? 6 : 3); box(out, 'mark', [-51, -39.2, z - 0.12, z + 0.12], 5.6, 6, GREENSTONE2, { bottom: true }); }
  if (d) box(out, 'paving', [-51.2, -39, 2.6, 16.6], -1.6, 0.3, rgb('a87a62'));
  // Grand Avenue: the tall pavilion with its slot of glass between lower walls of green stone.
  mass(out, d, [-80.6, -70.6, -21.4, 0], 17.9, foot, { ...B, floor: 17.3, w: null, s: [], n: [], e: [[-10.8, -5.6, 3.2, 21.2, { bars: [2, 9], glass: rgb('4b6466'), frame: GREENSTONE2, deep: 1.3 }], ...[-18.6, -16.6, -4.8, -2.8].map((c) => [c, -2.4, 0.8, 2.6])] });
  mass(out, d, [-79.7, -70, -43.6, -20], 13.9, foot, { color: GREENSTONE, slot: 'stucco', floor: 13.2, n: null, w: null, s: null, e: range(4).flatMap((i) => [-37, -32.5, -28, -23.8].slice(i, i + 1).flatMap((c) => [[c, 6.2, 1.5, 3.8, { bars: [1, 3], frame: DARK }], [c, -1.4, 1.5, 3.8, { bars: [1, 3], frame: DARK }]])) });
  if (d > 1) for (const z of (d > 2 ? range(9) : range(5)).map((i) => -39.3 + i * (d > 2 ? 2.2 : 4.4))) fbox(out, 'stucco', facade([-79.7, z], [0, 1]), -0.32, 0.32, foot, 12.4, 0, 0.55, GREENSTONE2);
  mass(out, d, [-80.6, -56.6, -46.8, -39.6], 10.4, foot, { ...B, floor: 9.4, n: null, w: [], s: [dark(-73, 3, 3, 3), dark(-65, 3, 3, 3)], e: [[-43.2, 4, 2, 2]] });
  mass(out, d, [-79.7, -57, -43.6, -38.6], 13.2, 9, { ...B, joints: null, floor: 12.7, n: null, s: [], w: [], e: null });
  mass(out, d, [-34.4, -5.5, -48.2, -39], 10.4, -6.5, { ...B, floor: 9.9, n: null, w: [], e: [dark(-43.6, 1.6, 3, 4)], s: range(5).map((i) => dark(-31 + i * 5.7, 1.8, 3.2, 4)) });
  // The loading court along the alley.
  if (d) box(out, 'paving', [-57, -5.6, -52, -39], foot + 1, 0.15, PAVE);
}

/** Terraces over the head of Hope Street, with the walls that hold them. */
function terraces(out, d) {
  if (d < 1) return;
  box(out, 'paving', [5, 54.6, -45, -39.5], -5, 0.2, PAVE);
  if (d < 2) return box(out, 'stucco', [5, 62, -61.4, -45], -6.5, -1.6, STUCCO2);
  const wall = (r, h, c = STUCCO2) => box(out, 'stucco', r, -6.5, h, c);
  box(out, 'mark', [5, 62, -51.4, -45], -6.5, -1.2, HEDGE);
  box(out, 'mark', [5, 62, -54.6, -51.4], -6.5, -1.5, HEDGE);
  box(out, 'paving', [5, 62, -61.2, -54.6], -6.5, -2, PAVE);
  wall([5, 54.4, -45.5, -45], 1.1);
  wall([5, 62, -51.7, -51.3], -0.8);
  wall([5, 62, -54.8, -54.4], -1.1);
  wall([5, 62, -61.6, -61.1], -1.2, STUCCO);
  // Stairs up the middle and the landing over the tunnel's door.
  wall([24.8, 36, -62.2, -58.4], -0.7, STONE);
  const n = d > 2 ? 8 : 4;
  for (const s of [20.2, 37.8]) for (const i of range(n)) box(out, 'paving', [s, s + 2.8, -54.6 + (9 * i) / n - 0.05, -45], -6.5, -2 + (2.15 * (i + 1)) / n, STEPS);
  for (const x of [19.7, 22.95, 37.35, 40.6]) wall([x, x + 0.4, -54.9, -45], -0.2);
}

function build(out, detail) {
  old(out, detail);
  tower(out, detail);
  wing(out, detail);
  terraces(out, detail);
}

const wrap = (draw, maxTriangles) => folded(layered(outward(draw, { maxTriangles }), { over: ['stucco', 'roof', 'paving', 'glass', 'shade', 'mark', 'mark2'] }));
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
