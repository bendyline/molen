/**
 * Sani Abacha Stadium, Kano. The plan is OpenStreetMap: pitch 162043199, track 613753749, ten open
 * stands 654889395 to 654889404 and the roof 620984820 over the middle of the west side. +X runs
 * along the pitch to the south-south-east, +Z points to the roofed stand (west-south-west).
 * Heights, seats and the concrete roof follow an open photograph of 2011 taken from the east stand.
 */
import { normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad as unitQuad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  step: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  seat: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Plastic seats', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Glazing', roughness: 0.3, metallic: 0.1 },
  field: { slot: 'foundation', localRef: 'palette:#ffffff', name: 'Track and grass', roughness: 0.95 },
};
const C = {
  concrete: rgb('aaa497'),
  tread: rgb('b8b2a5'),
  aisle: rgb('c9c3b6'),
  wall: rgb('d6c5a2'),
  pier: rgb('c4b28f'),
  parapet: rgb('b3ada0'),
  shade: rgb('8d8678'),
  beam: rgb('c2bdb0'),
  soffit: rgb('9d998e'),
  roof: rgb('b5afa2'),
  white: rgb('ebe9e2'),
  seat: rgb('cf6a4b'),
  guest: rgb('4f9a76'),
  mixed: rgb('b87a63'),
  glass: rgb('4a5558'),
  grass: rgb('6b8a55'),
  mown: rgb('5a7a4b'),
  track: rgb('bd7560'),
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
/** Stands as [outer start, outer end, inner end, inner start], height of the top row and of the front row. */
const END = { h: 7, front: 1 };
const WEST = { h: 8, front: 1.9, aisles: [0.24, 0.76], gang: 10 };
const STANDS = [
  { p: [[67.8, -73], [-66.8, -73], [-66.9, -52.6], [67.7, -52.5]], h: 8.4, front: 1 },
  { p: [[-53, 70.2], [-19.6, 70.2], [-19.6, 52.6], [-53, 52.6]], ...WEST },
  { p: [[25.4, 69], [60.1, 68.7], [60, 52], [25.4, 52.2]], ...WEST },
  { p: [[-99.9, 33.5], [-82.3, 57.3], [-69.8, 47.3], [-84.4, 26.3]], ...END },
  { p: [[-106.4, 10.8], [-101.5, 29.4], [-85.9, 22.2], [-89.8, 6.5]], ...END },
  { p: [[-107.2, -8], [-106.4, 10.8], [-89.8, 6.5], [-89.9, -6.9]], ...END },
  { p: [[-102.6, -29.4], [-107.2, -8], [-89.9, -6.9], [-86.5, -22.7]], ...END },
  { p: [[-83.4, -57.5], [-99.8, -35.1], [-84.3, -26.7], [-71.4, -44.6]], ...END },
  { p: [[86.8, 55], [101.7, 32.5], [85.9, 25.3], [73.7, 44.2]], ...END },
  { p: [[105, 26.1], [109.8, 1.6], [92.9, 2.3], [88.7, 21.3]], ...END },
  { p: [[110.1, -3.4], [104.7, -29.7], [89, -22.9], [93.6, -3]], ...END },
  { p: [[102.3, -35.4], [85.1, -58.8], [73.3, -47.2], [86.9, -27.5]], ...END },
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
/** Stepped terrace with seat rows between an outer and an inner edge. `open` leaves out the walls. */
function terrace(out, stand, detail, open = false) {
  const { p, h, front, gang = -1, tone = () => C.seat } = stand;
  const [oa, ob, ib, ia] = p;
  const heart = middle(middle(oa, ob), middle(ia, ib));
  const wide = length(ia, ib);
  const depth = length(middle(oa, ob), middle(ia, ib));
  const rows = [1, 5, Math.round(depth / 0.92)][detail];
  const on = (u, t, y) => up(middle(middle(ia, ib, u), middle(oa, ob, u), t), y);
  const rise = (h - front) / rows;
  const inward = facing(ia, ib, heart);
  rect(out, 'wall', inward, 0, inward.length, -1, front, 0, C.wall);
  const n = [inward.n[0], 0, inward.n[1]];
  const count = Math.max(1, Math.round(wide / 16) - 1);
  const aisles = stand.aisles ?? Array.from({ length: count }, (_, k) => (k + 1) / (count + 1));
  const half = 0.7 / wide;
  // Seat blocks between the aisles, as shares of the width.
  const cuts = [0.5 / wide, ...aisles.flatMap((s) => [s - half, s + half]), 1 - 0.5 / wide];
  const blocks = aisles.concat(0).map((_, k) => [cuts[2 * k], cuts[2 * k + 1]]);
  if (!detail) {
    const slope = [n[0] * (h - front), depth, n[2] * (h - front)];
    quad(out, 'step', [on(0, 0, front), on(1, 0, front), on(1, 1, h), on(0, 1, h)], slope, C.mixed);
  } else
    for (let i = 0; i < rows; i++) {
      const [t0, t1] = [i / rows, (i + 1) / rows];
      const y = front + rise * i;
      quad(out, 'step', [on(0, t0, y), on(1, t0, y), on(1, t1, y), on(0, t1, y)], [0, 1, 0], C.tread);
      quad(out, 'step', [on(0, t1, y), on(1, t1, y), on(1, t1, y + rise), on(0, t1, y + rise)], n, C.concrete);
      if (i === gang && detail > 1) continue;
      const [s0, s1] = [t0 + (detail > 1 ? 0.42 : 0.15) / rows, t1 - 0.04 / rows];
      const top = y + (detail > 1 ? 0.25 : 0.75);
      for (const [u0, u1] of blocks) {
        const color = tone(i / rows);
        quad(out, 'seat', [on(u0, s0, top), on(u1, s0, top), on(u1, s1, top), on(u0, s1, top)], [0, 1, 0], color);
        quad(out, 'seat', [on(u0, s0, y), on(u1, s0, y), on(u1, s0, top), on(u0, s0, top)], n, color);
        if (detail > 1)
          for (const [u, k] of [[u0, -1], [u1, 1]]) {
            const e = [((ib[0] - ia[0]) / wide) * k, 0, ((ib[1] - ia[1]) / wide) * k];
            quad(out, 'seat', [on(u, s0, y), on(u, s1, y), on(u, s1, top), on(u, s0, top)], e, color);
          }
      }
    }
  if (detail > 1) {
    // Half steps in the aisles, a rail along the front and one above the middle gangway.
    for (const s of aisles)
      for (let i = 0; i < rows; i++) {
        const [t0, t1] = [(i + 0.5) / rows, (i + 1) / rows];
        const y = front + rise * i;
        const top = y + rise / 2;
        const q = [on(s - half, t0, top), on(s + half, t0, top), on(s + half, t1, top), on(s - half, t1, top)];
        quad(out, 'step', q, [0, 1, 0], C.aisle);
        quad(out, 'step', [on(s - half, t0, y), on(s + half, t0, y), q[1], q[0]], n, C.aisle);
      }
    const rails = [[0.15 / depth, 0, 1, front]];
    if (gang > 0) for (const [u0, u1] of blocks) rails.push([(gang + 1.02) / rows, u0, u1, front + rise * (gang + 1)]);
    for (const [t, u0, u1, y] of rails) {
      const [a, b] = [on(u0, t, 0), on(u1, t, 0)];
      const line = facing([a[0], a[2]], [b[0], b[2]], heart);
      const posts = Math.max(1, Math.round(line.length / 4));
      slab(out, 'trim', line, 0, line.length, y + 0.92, y + 1, 0, 0.08, C.white, 'lr');
      rect(out, 'trim', plane([b[0], b[2]], [a[0], a[2]], line.n[0] * (b[2] - a[2]) - line.n[1] * (b[0] - a[0]) > 0 ? 1 : -1), 0, line.length, y + 0.92, y + 1, 0, C.white);
      for (let i = 0; i <= posts; i++) {
        const c = 0.05 + ((line.length - 0.1) * i) / posts;
        slab(out, 'trim', line, c - 0.04, c + 0.04, y, y + 0.92, 0, 0.08, C.white, 'bt');
      }
    }
  }
  if (open) return;
  // Outer wall with piers, and the raked end walls with their white copings.
  const back = facing(oa, ob, heart);
  rect(out, 'wall', back, 0, back.length, FOOT, h + 0.9, 0, C.wall);
  const inside = facing(ob, oa, [2 * oa[0] - heart[0] + ob[0] - heart[0], 2 * oa[1] - heart[1] + ob[1] - heart[1]]);
  rect(out, 'step', inside, 0, inside.length, h - 0.02, h + 0.9, 0.25, C.parapet);
  const rim = [up(oa, h + 0.9), up(ob, h + 0.9), inside.at(0, h + 0.9, 0.25), inside.at(inside.length, h + 0.9, 0.25)];
  quad(out, 'wall', rim, [0, 1, 0], C.white);
  if (detail) {
    const bays = Math.max(2, Math.round(back.length / 5.6));
    for (let i = 0; i <= bays; i++) {
      const a = 0.35 + ((back.length - 0.7) * i) / bays;
      slab(out, 'wall', back, a - 0.3, a + 0.3, FOOT, h + 0.4, 0, 0.45, C.pier, 'b');
    }
    slab(out, 'wall', back, 0, back.length, h - 0.5, h, 0, 0.3, C.pier, 'lr');
  }
  for (const [o, i] of [
    [oa, ia],
    [ob, ib],
  ]) {
    const side = facing(i, o, heart);
    const q = [up(i, FOOT), up(o, FOOT), up(o, h + 0.9), up(i, front + 0.9)];
    quad(out, 'wall', q, [side.n[0], 0, side.n[1]], C.pier);
    const inner = [i, o].map((v) => [v[0] - side.n[0] * 0.25, v[1] - side.n[1] * 0.25]);
    const w = [up(inner[0], front - 0.1), up(inner[1], h - 0.1), up(inner[1], h + 0.9), up(inner[0], front + 0.9)];
    if (detail) {
      quad(out, 'step', w, [-side.n[0], 0, -side.n[1]], C.parapet);
      quad(out, 'wall', [q[3], q[2], w[2], w[3]], [0, 1, 0], C.white);
    }
  }
}
/** Flat ring or patch of ground inside the stands. */
function patch(out, ring, y, color, slot = 'field') {
  lid(out, slot, ring, y, color);
}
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
  // Turf to the inner edge of the track. The middle of the pitch lies on the axis of the roofed stand.
  const [mx, px, pz] = [2.8, 52.5, 34];
  const corner = [[55.5, 28], [53.3, 34.6], [48.5, 36.2]];
  const turf = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b]) =>
    (a * b > 0 ? corner : [...corner].reverse()).map(([x, z]) => [mx + a * x, b * z]),
  );
  patch(out, turf, 0.1, C.grass);
  if (!detail) return;
  const strip = (x0, x1, z0, z1, y = 0.19, color = C.line) =>
    patch(out, [[mx + x0, z0], [mx + x1, z0], [mx + x1, z1], [mx + x0, z1]], y, color);
  if (detail > 1)
    for (let x = -px + 4.125; x < px; x += 8.25) strip(x, Math.min(px, x + 4.125), -pz, pz, 0.14, C.mown);
  const w = detail > 1 ? 0.12 : 0.25;
  for (const s of [-1, 1]) {
    strip(-px, px, s * pz - w, s * pz + w);
    strip(s * px - w, s * px + w, -pz, pz);
    if (detail < 2) continue;
    // Penalty and goal areas, goals.
    for (const [d, half] of [[16.5, 20.16], [5.5, 9.16]]) {
      const x = s * (px - d);
      strip(x - w, x + w, -half, half);
      for (const e of [-1, 1]) strip(Math.min(x, s * px), Math.max(x, s * px), e * half - w, e * half + w);
    }
    const goal = plane([mx + s * px, -3.66], [mx + s * px, 3.66], s);
    for (const a of [0, 7.32]) slab(out, 'trim', goal, a - 0.06, a + 0.06, 0.15, 2.5, -0.06, 0.06, C.line, 'b');
    slab(out, 'trim', goal, 0, 7.32, 2.5, 2.62, -0.06, 0.06, C.line);
  }
  strip(-w, w, -pz, pz);
  if (detail < 2) return;
  const ring = (cx, from, to, n) => {
    for (let i = 0; i < n; i++) {
      const at = (r, k) => {
        const a = from + ((to - from) * (i + k)) / n;
        return [mx + cx + r * Math.cos(a), r * Math.sin(a)];
      };
      patch(out, [at(9.03, 0), at(9.27, 0), at(9.27, 1), at(9.03, 1)], 0.19, C.line);
    }
  };
  ring(0, 0, 2 * Math.PI, 32);
  const reach = Math.acos(5.5 / 9.15);
  ring(-px + 11, -reach, reach, 10);
  ring(px - 11, Math.PI - reach, Math.PI + reach, 10);
  // Lines of the eight lanes on both straights.
  for (const s of [-1, 1])
    for (let k = 1; k < 8; k++) strip(-44, 44, s * (36.4 + 1.18 * k) - 0.05, s * (36.4 + 1.18 * k) + 0.05, 0.1);
}
/** Middle of the west side: two tiers, a row of boxes and a concrete roof on raking beams. */
function covered(out, detail) {
  const [x0, x1, front, rear] = [-16, 21.8, 52.4, 70.2];
  const boxes = 65.6;
  const seats = { h: 7.2, front: 1.9, gang: 7, aisles: [0.25, 0.5, 0.75], tone: (t) => (t < 0.55 ? C.guest : C.seat) };
  terrace(out, { p: [[x0, 64.4], [x1, 64.4], [x1, front], [x0, front]], ...seats }, detail, true);
  const top = (z) => 12.3 - ((z - 51.4) / (rear - 51.4)) * 1.35;
  const wall = plane([x0, boxes], [x1, boxes], 1);
  quad(out, 'step', [[x0, 7.2, 64.4], [x1, 7.2, 64.4], [x1, 7.2, boxes], [x0, 7.2, boxes]], [0, 1, 0], C.tread);
  rect(out, 'wall', wall, 0, wall.length, 7.2, top(boxes) - 0.3, 0, C.wall);
  // End walls: a raked parapet beside the seats, full height beside the boxes.
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    const face = (d, slot, color, dir) => {
      const on = (z, y) => [x - s * d, y, z];
      quad(out, slot, [on(front, FOOT), on(boxes, FOOT), on(boxes, 7.9), on(front, 2.6)], [dir, 0, 0], color);
      quad(out, slot, [on(boxes, FOOT), on(rear, FOOT), on(rear, top(rear) - 0.3), on(boxes, top(boxes) - 0.3)], [dir, 0, 0], color);
    };
    face(0, 'wall', C.wall, s);
    face(0.35, 'wall', C.pier, -s);
    const lip = (z, y, d) => [x - s * d, y, z];
    quad(out, 'wall', [lip(front, 2.6, 0), lip(boxes, 7.9, 0), lip(boxes, 7.9, 0.35), lip(front, 2.6, 0.35)], [0, 1, -0.4], C.white);
    quad(out, 'wall', [lip(boxes, 7.9, 0), lip(boxes, 7.9, 0.35), lip(boxes, top(boxes) - 0.3, 0.35), lip(boxes, top(boxes) - 0.3, 0)], [0, 0, -1], C.pier);
    quad(out, 'wall', [lip(front, FOOT, 0), lip(front, FOOT, 0.35), lip(front, 2.6, 0.35), lip(front, 2.6, 0)], [0, 0, -1], C.pier);
  }
  const back = plane([x0, rear], [x1, rear], -1);
  rect(out, 'wall', back, 0, back.length, FOOT, top(rear) - 0.3, 0, C.wall);
  // Roof slab with a deep fascia. It ends in a raised gutter behind the rear wall.
  const [r0, r1, z0] = [x0 - 0.15, x1 + 0.15, 51.4];
  const slope = [0, 1, 0.07];
  const sheet = (e, k, slot, color) =>
    quad(out, slot, [[r0, top(z0) + e, z0], [r1, top(z0) + e, z0], [r1, top(rear) + e, rear], [r0, top(rear) + e, rear]], slope.map((v) => v * k), color);
  sheet(0, 1, 'roof', C.roof);
  sheet(-0.35, -1, 'roof', C.soffit);
  const lead = plane([r0, z0], [r1, z0], 1);
  rect(out, 'wall', lead, 0, lead.length, top(z0) - 0.9, top(z0), 0, C.wall);
  const inner = plane([r1, z0 + 0.25], [r0, z0 + 0.25], 1);
  rect(out, 'wall', inner, 0, inner.length, top(z0) - 0.9, top(z0) - 0.34, 0, C.pier);
  quad(out, 'wall', [lead.at(0, top(z0) - 0.9, 0), lead.at(lead.length, top(z0) - 0.9, 0), inner.at(0, top(z0) - 0.9, 0), inner.at(inner.length, top(z0) - 0.9, 0)], [0, -1, 0], C.pier);
  for (const [x, s] of [[r0, -1], [r1, 1]]) {
    const edge = (d, dir, color) =>
      quad(out, 'wall', [[x - s * d, top(z0) - 0.9, z0], [x - s * d, top(rear) - 1.4, rear], [x - s * d, top(rear), rear], [x - s * d, top(z0), z0]], [dir, 0, 0], color);
    edge(0, s, C.wall);
    edge(0.5, -s, C.beam);
    quad(out, 'wall', [[x, top(z0) - 0.9, z0], [x - s * 0.5, top(z0) - 0.9, z0], [x - s * 0.5, top(rear) - 1.4, rear], [x, top(rear) - 1.4, rear]], [0, -1, 0], C.beam);
  }
  const [g0, g1] = [r0 - 0.6, r1 + 0.6];
  const tray = [[rear, 9.7], [74.3, 10.5], [74.3, 11.5], [rear, 11]];
  for (const [x, d] of [[g0, -1], [g1, 1]]) quad(out, 'wall', tray.map(([z, y]) => [x, y, z]), [d, 0, 0], C.wall);
  for (const [i, dir] of [[0, [0, -1, 0.2]], [1, [0, 0, 1]], [2, [0, 1, -0.1]], [3, [0, 0, -1]]]) {
    const [a, b] = [tray[i], tray[(i + 1) % 4]];
    quad(out, i === 2 ? 'roof' : 'wall', [[g0, a[1], a[0]], [g1, a[1], a[0]], [g1, b[1], b[0]], [g0, b[1], b[0]]], dir, i === 2 ? C.roof : C.wall);
  }
  // Raking beams, deep at the boxes and shallow at the front.
  const bays = [0, 4, 8][detail];
  for (let i = 1; i < bays; i++) {
    const x = x0 + ((x1 - x0) * i) / bays;
    const e = 0.2;
    const rake = [[z0 + 0.25, top(z0) - 0.85], [boxes, 9.7], [boxes, top(boxes) - 0.34], [z0 + 0.25, top(z0) - 0.34]];
    for (const s of [-1, 1]) quad(out, 'trim', rake.map(([z, y]) => [x + s * e, y, z]), [s, 0, 0], C.beam);
    quad(out, 'trim', [[x - e, rake[0][1], rake[0][0]], [x + e, rake[0][1], rake[0][0]], [x + e, 9.7, boxes], [x - e, 9.7, boxes]], [0, -1, -0.1], C.beam);
  }
  if (detail) {
    // Two windows and a door for each pair of beams.
    const step = (x1 - x0) / 8;
    for (let i = 0; i < 8; i++) {
      const a = step * i;
      rect(out, 'glass', wall, a + 0.5, a + step - 0.5, 8.1, 9.3, 0.05, C.glass);
      if (detail < 2) continue;
      for (const m of [1.55, 2.95]) slab(out, 'trim', wall, a + m, a + m + 0.18, 8.1, 9.3, 0.05, 0.12, C.wall, 'bt');
      rect(out, 'glass', wall, a + 1.85, a + 2.85, 7.22, 8.1, 0.05, C.glass);
    }
    const bays2 = 7;
    for (let i = 0; i <= bays2; i++) {
      const a = 0.35 + ((back.length - 0.7) * i) / bays2;
      slab(out, 'wall', back, a - 0.3, a + 0.3, FOOT, 9.7, 0, 0.45, C.pier, 'bt');
    }
  }
  if (detail > 1) {
    slab(out, 'trim', wall, 0.36, wall.length - 0.36, 8, 8.06, 1.12, 1.18, C.white, 'lr');
    for (let i = 0; i <= 12; i++) {
      const a = 0.4 + ((wall.length - 0.86) * i) / 12;
      slab(out, 'trim', wall, a, a + 0.06, 7.2, 8, 1.12, 1.18, C.white, 'bt');
    }
    for (const z of [55.2, 58.8, 62.4]) {
      const rib = plane([x0 + 0.36, z], [x1 - 0.36, z], 1);
      const y = top(z) - 0.34;
      slab(out, 'trim', rib, 0, rib.length, y - 0.3, y, -0.25, 0, C.soffit, 'lrt');
      rect(out, 'trim', plane([x1 - 0.36, z + 0.25], [x0 + 0.36, z + 0.25], 1), 0, rib.length, y - 0.3, y, 0, C.soffit);
    }
  }
  // Rooms with a terrace on top join the roofed stand to its open neighbors.
  for (const [a, b] of [[-19.6, x0], [x1, 25.4]]) {
    const [p0, p1] = [56.4, 69];
    const ahead = plane([a, p0], [b, p0], 1);
    rect(out, 'wall', ahead, 0, ahead.length, -1, 3.8, 0, C.wall);
    slab(out, 'step', ahead, 0, ahead.length, 3.8, 4.15, 0, 0.5, C.parapet, 'lr');
    quad(out, 'step', [[a, 4.15, p0], [b, 4.15, p0], [b, 4.15, p1], [a, 4.15, p1]], [0, 1, 0], C.tread);
    rect(out, 'wall', plane([a, p1], [b, p1], -1), 0, b - a, FOOT, 5.1, 0, C.wall);
    rect(out, 'wall', plane([b, p1 - 0.2], [a, p1 - 0.2], -1), 0, b - a, 4.15, 5.1, 0, C.pier);
    quad(out, 'wall', [[a, 5.1, p1], [b, 5.1, p1], [b, 5.1, p1 - 0.2], [a, 5.1, p1 - 0.2]], [0, 1, 0], C.white);
    if (!detail) continue;
    for (const m of [0.5, 2]) rect(out, 'glass', ahead, m, m + 1.1, 2.6, 3.6, 0.05, C.glass);
    if (detail < 2) continue;
    slab(out, 'trim', ahead, 0, ahead.length, 5.1, 5.18, 0.4, 0.48, C.white, 'lr');
    rect(out, 'trim', plane([b, p0 - 0.4], [a, p0 - 0.4], 1), 0, b - a, 5.1, 5.18, 0, C.white);
    for (const m of [0.05, 1.2, 2.35, 3.5]) slab(out, 'trim', ahead, m, m + 0.06, 4.15, 5.1, 0.4, 0.46, C.white, 'bt');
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
