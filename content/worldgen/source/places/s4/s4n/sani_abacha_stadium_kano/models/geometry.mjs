/**
 * Sani Abacha Stadium, Kano. The plan is OpenStreetMap: pitch 162043199, track 613753749, ten open
 * stands 654889395 to 654889404 and the roof 620984820 over the middle of the west side. +X runs
 * along the pitch to the south-south-east, +Z points to the roofed stand (west-south-west).
 */
import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad as unitQuad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  step: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  field: { slot: 'foundation', localRef: 'palette:#ffffff', name: 'Track and grass', roughness: 0.95 },
};
const C = {
  concrete: rgb('b9b3a6'),
  tread: rgb('c6c0b3'),
  aisle: rgb('d8d3c8'),
  wall: rgb('d2c9b6'),
  pier: rgb('bdb39f'),
  shade: rgb('8d8678'),
  steel: rgb('8f9698'),
  roof: rgb('a9b2b5'),
  grass: rgb('6f8750'),
  verge: rgb('86925f'),
  track: rgb('a8664e'),
  apron: rgb('b7aa92'),
  line: rgb('e8e8e0'),
};
const REF = 'palette:#ffffff';
const quad = (out, slot, points, normal, color) =>
  unitQuad(out, slot, points, normalize(normal), color);
const up = ([x, z], y) => [x, y, z];

/** Horizontal lid on a plan outline, cut into triangles so that inward corners stay open. */
function lid(out, slot, ring, y, color, down = false) {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const area = ring.reduce((s, p, i) => s + cross([0, 0], p, ring[(i + 1) % ring.length]), 0);
  const left = area > 0 ? [...ring] : [...ring].reverse();
  const n3 = [0, down ? -1 : 1, 0];
  while (left.length > 2) {
    const n = left.length;
    const ear = left.findIndex((b, i) => {
      const [a, c] = [left[(i + n - 1) % n], left[(i + 1) % n]];
      if (cross(a, b, c) <= 1e-9) return false;
      const inside = (p) => cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
      return !left.some((p) => p !== a && p !== b && p !== c && inside(p));
    });
    const i = Math.max(0, ear);
    const three = [left[(i + n - 1) % n], left[i], left[(i + 1) % n]];
    if (ear >= 0)
      out.addConvexPolygon(
        slot,
        REF,
        three.map((p) => up(p, y)),
        n3,
        (p) => p,
        color,
      );
    left.splice(i, 1);
  }
}
/** A vertical working plane: `a` runs along it from `from` to `to`, `d` stands off it outward. */
function plane(from, to, side) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const u = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const n = [u[1] * side, -u[0] * side];
  const at = (a, y, d) => [from[0] + u[0] * a + n[0] * d, y, from[1] + u[1] * a + n[1] * d];
  return { length, u, n, at };
}
/** Flat panel on a plane. */
function rect(out, slot, p, a0, a1, y0, y1, d, color) {
  const q = [p.at(a0, y0, d), p.at(a1, y0, d), p.at(a1, y1, d), p.at(a0, y1, d)];
  quad(out, slot, q, [p.n[0], 0, p.n[1]], color);
}
/** Box standing out of a plane from `d0` to `d1`; `skip` names faces that nothing can see. */
function slab(out, slot, p, a0, a1, y0, y1, d0, d1, color, skip = '') {
  if (!skip.includes('f')) rect(out, slot, p, a0, a1, y0, y1, d1, color);
  for (const [key, a, s] of [
    ['l', a0, -1],
    ['r', a1, 1],
  ])
    if (!skip.includes(key))
      quad(
        out,
        slot,
        [p.at(a, y0, d0), p.at(a, y0, d1), p.at(a, y1, d1), p.at(a, y1, d0)],
        [p.u[0] * s, 0, p.u[1] * s],
        color,
      );
  for (const [key, y, s] of [
    ['b', y0, -1],
    ['t', y1, 1],
  ])
    if (!skip.includes(key))
      quad(
        out,
        slot,
        [p.at(a0, y, d0), p.at(a1, y, d0), p.at(a1, y, d1), p.at(a0, y, d1)],
        [0, s, 0],
        color,
      );
}

const FOOT = -5;
/** Stands as [outer start, outer end, inner end, inner start], height of the top row. */
const STANDS = [
  { p: [[67.8, -73], [-66.8, -73], [-66.9, -52.6], [67.7, -52.5]], h: 9.6 },
  { p: [[-53, 70.2], [-19.6, 70.2], [-19.6, 52.6], [-53, 52.6]], h: 8.4 },
  { p: [[25.4, 69], [60.1, 68.7], [60, 52], [25.4, 52.2]], h: 8.4 },
  { p: [[-99.9, 33.5], [-82.3, 57.3], [-69.8, 47.3], [-84.4, 26.3]], h: 7.6 },
  { p: [[-106.4, 10.8], [-101.5, 29.4], [-85.9, 22.2], [-89.8, 6.5]], h: 7.6 },
  { p: [[-107.2, -8], [-106.4, 10.8], [-89.8, 6.5], [-89.9, -6.9]], h: 7.6 },
  { p: [[-102.6, -29.4], [-107.2, -8], [-89.9, -6.9], [-86.5, -22.7]], h: 7.6 },
  { p: [[-83.4, -57.5], [-99.8, -35.1], [-84.3, -26.7], [-71.4, -44.6]], h: 7.6 },
  { p: [[86.8, 55], [101.7, 32.5], [85.9, 25.3], [73.7, 44.2]], h: 7.6 },
  { p: [[105, 26.1], [109.8, 1.6], [92.9, 2.3], [88.7, 21.3]], h: 7.6 },
  { p: [[110.1, -3.4], [104.7, -29.7], [89, -22.9], [93.6, -3]], h: 7.6 },
  { p: [[102.3, -35.4], [85.1, -58.8], [73.3, -47.2], [86.9, -27.5]], h: 7.6 },
];
const TRACK = [
  [-68.2, 47.1], [67.6, 46.6], [76.5, 42], [83.5, 26.9], [90.6, 1.9], [88, -17.2], [76.3, -35.6],
  [55, -47.1], [-56.6, -45.1], [-74.4, -32.6], [-84.7, -16.1], [-85.6, 5.2], [-80.7, 23.2], [-73, 40],
];
const middle = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Plane of the wall a-b that faces away from `from`. */
function facing(a, b, from) {
  const p = plane(a, b, 1);
  const c = middle(a, b);
  return p.n[0] * (c[0] - from[0]) + p.n[1] * (c[1] - from[1]) > 0 ? p : plane(a, b, -1);
}
/** Stepped open terrace between an outer and an inner edge. */
function terrace(out, { p, h }, detail, closed = [true, true]) {
  const [oa, ob, ib, ia] = p;
  const heart = middle(middle(oa, ob), middle(ia, ib));
  const front = 1.3;
  const depth = length(middle(oa, ob), middle(ia, ib));
  const rows = [1, 5, Math.round(depth / 0.92)][detail];
  const at = (side, t, y) => up(side ? middle(ib, ob, t) : middle(ia, oa, t), y);
  const rise = (h - front) / rows;
  const inward = facing(ia, ib, heart);
  rect(out, 'wall', inward, 0, inward.length, -1, front, 0, C.wall);
  const n = [inward.n[0], 0, inward.n[1]];
  if (!detail) {
    quad(out, 'step', [at(0, 0, front), at(1, 0, front), at(1, 1, h), at(0, 1, h)], [n[0] * h, depth, n[2] * h], C.concrete);
  } else
    for (let i = 0; i < rows; i++) {
      const [t0, t1] = [i / rows, (i + 1) / rows];
      const y = front + rise * i;
      quad(out, 'step', [at(0, t0, y), at(1, t0, y), at(1, t1, y), at(0, t1, y)], [0, 1, 0], C.tread);
      quad(out, 'step', [at(0, t1, y), at(1, t1, y), at(1, t1, y + rise), at(0, t1, y + rise)], n, C.concrete);
    }
  // Aisles of half steps, about every 11 m.
  if (detail > 1) {
    const wide = length(ia, ib);
    const count = Math.max(1, Math.round(wide / 11) - 1);
    for (let k = 1; k <= count; k++) {
      const s = k / (count + 1);
      const half = 0.6 / wide;
      const on = (u, t, y) => {
        const [a, b] = [middle(ia, ib, u), middle(oa, ob, u)];
        return up(middle(a, b, t), y);
      };
      for (let i = 0; i < rows; i++) {
        const [t0, t1] = [(i + 0.5) / rows, (i + 1) / rows];
        const y = front + rise * i;
        const top = y + rise / 2;
        const q = [on(s - half, t0, top), on(s + half, t0, top), on(s + half, t1, top), on(s - half, t1, top)];
        quad(out, 'step', q, [0, 1, 0], C.aisle);
        quad(out, 'step', [on(s - half, t0, y), on(s + half, t0, y), q[1], q[0]], n, C.aisle);
      }
    }
  }
  // Outer wall with piers, and the raked end walls.
  const back = facing(oa, ob, heart);
  rect(out, 'wall', back, 0, back.length, FOOT, h + 1.1, 0, C.wall);
  const inside = facing(ob, oa, [2 * oa[0] - heart[0] + ob[0] - heart[0], 2 * oa[1] - heart[1] + ob[1] - heart[1]]);
  rect(out, 'wall', inside, 0, inside.length, h - 0.02, h + 1.1, 0.25, C.wall);
  const rim = [up(oa, h + 1.1), up(ob, h + 1.1), inside.at(0, h + 1.1, 0.25), inside.at(inside.length, h + 1.1, 0.25)];
  quad(out, 'wall', rim, [0, 1, 0], C.pier);
  if (detail) {
    const bays = Math.max(2, Math.round(back.length / 5.6));
    for (let i = 0; i <= bays; i++) {
      const a = 0.35 + ((back.length - 0.7) * i) / bays;
      slab(out, 'wall', back, a - 0.3, a + 0.3, FOOT, h + 0.5, 0, 0.45, C.pier, 'b');
    }
    slab(out, 'wall', back, 0, back.length, h - 0.5, h, 0, 0.3, C.pier, 'lr');
  }
  for (const [k, [o, i]] of [
    [oa, ia],
    [ob, ib],
  ].entries()) {
    if (!closed[k]) continue;
    const side = facing(i, o, heart);
    const q = [up(i, FOOT), up(o, FOOT), up(o, h + 0.9), up(i, front + 0.9)];
    quad(out, 'wall', q, [side.n[0], 0, side.n[1]], C.pier);
    const inner = [0, 1].map((e) => (e ? o : i)).map((v) => [v[0] - side.n[0] * 0.25, v[1] - side.n[1] * 0.25]);
    const w = [up(inner[0], front - 0.1), up(inner[1], h - 0.1), up(inner[1], h + 0.9), up(inner[0], front + 0.9)];
    if (detail) {
      quad(out, 'wall', w, [-side.n[0], 0, -side.n[1]], C.pier);
      quad(out, 'wall', [q[3], q[2], w[2], w[3]], [0, 1, 0], C.wall);
    }
  }
}
/** Flat ring or patch of ground inside the stands. */
function patch(out, ring, y, color, slot = 'field') {
  lid(out, slot, ring, y, color);
}
const scaled = (ring, dx, dz) => ring.map(([x, z]) => [x * dx, z * dz]);
function ground(out, detail) {
  // The stands sit round one level apron that also closes the gaps between them.
  const apron = [
    [-53, 70.2], [60.1, 68.7], [86.8, 55], [101.7, 32.5], [109.8, 1.6], [104.7, -29.7], [85.1, -58.8],
    [67.8, -73], [-66.8, -73], [-83.4, -57.5], [-99.8, -35.1], [-107.2, -8], [-106.4, 10.8], [-99.9, 33.5],
    [-82.3, 57.3],
  ];
  patch(out, apron, 0, C.apron, 'base');
  for (let i = 0; i < apron.length; i++) {
    const p = facing(apron[i], apron[(i + 1) % apron.length], [0, 0]);
    rect(out, 'base', p, 0, p.length, FOOT, 0, -0.05, C.shade);
  }
  patch(out, TRACK, 0.05, C.track);
  patch(out, scaled(TRACK, 0.9, 0.79), 0.1, C.verge);
  const [px, pz] = [52, 33];
  const pitch = (k) => [[-px, -pz], [px, -pz], [px, pz], [-px, pz]].map(([x, z]) => [x * k, z * k]);
  patch(out, pitch(1), 0.15, C.grass);
  if (!detail) return;
  const strip = (x0, x1, z0, z1) => patch(out, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0.19, C.line);
  const w = detail > 1 ? 0.12 : 0.25;
  for (const s of [-1, 1]) {
    strip(-px, px, s * pz - w, s * pz + w);
    strip(s * px - w, s * px + w, -pz, pz);
    if (detail < 2) continue;
    // Penalty and goal areas, goals.
    for (const [d, half] of [[16.5, 20.15], [5.5, 9.15]]) {
      const x = s * (px - d);
      strip(x - w, x + w, -half, half);
      for (const e of [-1, 1]) strip(Math.min(x, s * px), Math.max(x, s * px), e * half - w, e * half + w);
    }
    const goal = plane([s * px, -3.66], [s * px, 3.66], s);
    for (const a of [0, 7.32]) slab(out, 'trim', goal, a - 0.06, a + 0.06, 0.15, 2.6, -0.06, 0.06, C.line, 'b');
    slab(out, 'trim', goal, 0, 7.32, 2.5, 2.62, -0.06, 0.06, C.line);
  }
  strip(-w, w, -pz, pz);
  if (detail < 2) return;
  const n = 32;
  for (let i = 0; i < n; i++) {
    const at = (r, k) => {
      const a = ((i + k) / n) * 2 * Math.PI;
      return [r * Math.cos(a), r * Math.sin(a)];
    };
    patch(out, [at(9.03, 0), at(9.27, 0), at(9.27, 1), at(9.03, 1)], 0.19, C.line);
  }
  // Lane lines on both straights.
  for (const z of [38.6, 40, 41.4, 42.8, 44.2, 45.6]) strip(-58, 58, z - 0.05, z + 0.05);
  for (const z of [-37.5, -38.9, -40.3, -41.7, -43.1]) strip(-52, 50, z - 0.05, z + 0.05);
}
/** Middle of the west side: terrace, enclosed rear and a sheet roof on columns. */
function covered(out, detail) {
  const [x0, x1, z0, z1] = [-19.6, 25.4, 52.4, 70.1];
  terrace(out, { p: [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], h: 8.4 }, detail, [false, false]);
  const [r0, r1, f0, f1] = [-16, 21.8, 51.4, 74.3];
  const y = (z) => 12.4 + ((f1 - z) / (f1 - f0)) * 1.6;
  const ring = [[r0, f0], [r1, f0], [r1, f1], [r0, f1]];
  const roof = (e) => ring.map(([x, z]) => [x, y(z) + e, z]);
  quad(out, 'roof', roof(0), [0, 1, 0.07], C.roof);
  quad(out, 'roof', roof(-0.45), [0, -1, -0.07], C.steel);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % 4]];
    const p = facing(a, b, [2.9, 62]);
    quad(out, 'trim', [[a[0], y(a[1]) - 0.45, a[1]], [b[0], y(b[1]) - 0.45, b[1]], [b[0], y(b[1]), b[1]], [a[0], y(a[1]), a[1]]], [p.n[0], 0, p.n[1]], C.pier);
  }
  const bays = [2, 4, 6][detail];
  for (let i = 0; i <= bays; i++) {
    const x = r0 + 0.8 + ((r1 - r0 - 1.6) * i) / bays;
    for (const z of [73.4, 61.5]) {
      const p = plane([x - 0.3, z + 0.3], [x + 0.3, z + 0.3], -1);
      slab(out, 'wall', p, 0, 0.6, z > 70 ? FOOT : 4, y(z) - 0.4, -0.6, 0, C.pier, 'bt');
      const back = plane([x + 0.3, z - 0.3], [x - 0.3, z - 0.3], -1);
      rect(out, 'wall', back, 0, 0.6, z > 70 ? FOOT : 4, y(z) - 0.4, 0, C.pier);
    }
    if (detail) {
      const p = plane([x, f0 + 0.5], [x, f1 - 0.5], 1);
      for (const s of [-1, 1]) {
        const q = plane(s > 0 ? [x + 0.15, f0 + 0.5] : [x - 0.15, f0 + 0.5], s > 0 ? [x + 0.15, f1 - 0.5] : [x - 0.15, f1 - 0.5], s);
        const w = q.length;
        const at = (a, e) => q.at(a, y(f0 + 0.5 + a) + e, 0);
        quad(out, 'trim', [at(0, -1), at(w, -1), at(w, -0.45), at(0, -0.45)], [q.n[0], 0, q.n[1]], C.steel);
      }
      const under = [p.at(0, y(f0) - 1, -0.15), p.at(0, y(f0) - 1, 0.15), p.at(p.length, y(f1) - 1, 0.15), p.at(p.length, y(f1) - 1, -0.15)];
      quad(out, 'trim', under, [0, -1, 0], C.steel);
    }
  }
}
function build(out, detail) {
  ground(out, detail);
  for (const s of STANDS) terrace(out, s, detail);
  covered(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 2);
