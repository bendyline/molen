/** Serra Dourada: sunken pitch, two long stands under crescent roof slabs, and a curved ribbon-window block at each end. */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { courts, pitchFloor, pitchIndices, rim } from './site-outline.mjs';

export const surfaces = {
  podium: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86 },
  apron: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.46, roughness: 0.69 },
  pitch: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.95 },
  seats: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.89 },
  opening: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.4 },
};
export const floorFooting = -2.1;
const cement = rgb('b7b2a6');
const pale = rgb('dad8d0');
const white = rgb('e6e4dc');
const stone = rgb('a29d90');
const paving = rgb('aaa596');
const soffit = rgb('756b5f');
const shadow = rgb('4b4844');
const peach = rgb('cf9c74');
const rail = rgb('4a93c4');
const signBlue = rgb('2f6fc0');
const seatBlue = rgb('3a69a8');
const seatPale = rgb('93b1c4');
const seatGreen = rgb('9fc2ba');
const ochre = rgb('c08d4a');
const yellow = rgb('d0a452');
const glass = rgb('46545f');
const chalk = rgb('dad9c8');
const steel = rgb('8f979c');
const turf = rgb('738852');
const lawn = rgb('718250');
// Below the concourse the wall stands in the grass bank round the stadium.
const bank = rgb('8a8a66');
const grass = ['748a52', '6f814e', '788d56'].map(rgb);
const rimOutline = rim.map(([x, , z]) => [x, z]);

// Heights above the pitch, from proportions in photographs taken on the pitch; the mapped outline sets the scale.
const DECK = 12.6;
const BLOCK_TOP = 26.4;
const ROOF = 27.3;
const LOWER = 0.31;
const UPPER = 0.74;
const BLOCK = 0.79;

const len = (v) => Math.hypot(v[0], v[1], v[2]);
/** Quad (or triangle when d is null) whose winding is chosen so that its normal follows the hint vector. */
function face(out, slot, a, b, c, d, color, hint) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (len(n) < 1e-9 && !d) return;
  const keep = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] >= 0;
  if (!d) tri(out, slot, a, keep ? b : c, keep ? c : b, color);
  else if (keep) quad4(out, slot, a, b, c, d, color);
  else quad4(out, slot, a, d, c, b, color);
}
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];

function radial([x, z], outline) {
  let best = Infinity;
  for (let i = 0; i < outline.length; i++) {
    const [ax, az] = outline[i],
      [bx, bz] = outline[(i + 1) % outline.length];
    const dx = bx - ax,
      dz = bz - az;
    const d = x * dz - z * dx;
    if (Math.abs(d) < 0.000001) continue;
    const l = (ax * dz - az * dx) / d,
      u = (ax * z - az * x) / d;
    if (l > 0 && u >= 0 && u <= 1) best = Math.min(l, best);
  }
  if (!Number.isFinite(best)) throw new Error('The stadium outline must enclose the pitch origin');
  return [x * best, z * best];
}

/** One direction from the middle of the pitch, with the bowl edge and the outer rim on it. */
function needRay(a) {
  const d = [Math.cos(a), Math.sin(a)];
  return { a, d, rim: radial(d, rimOutline), floor: radial(d, pitchFloor) };
}

function fromRay(ray, y, t) {
  const [x, z] = ray.floor,
    [X, Z] = ray.rim;
  return [x + (X - x) * t, y, z + (Z - z) * t];
}

function flatCap(out, slot, ring, indices, y, color) {
  for (let i = 0; i < indices.length; i += 3) {
    const a = ring[indices[i]],
      b = ring[indices[i + 2]],
      c = ring[indices[i + 1]];
    tri(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], color);
  }
}

function turfAndCourts(out, tier) {
  flatCap(out, 'pitch', pitchFloor, pitchIndices, 0.069, turf);
  for (let i = 0; tier && i < pitchFloor.length; i++) {
    const [x, z] = pitchFloor[i],
      [X, Z] = pitchFloor[(i + 1) % pitchFloor.length];
    if (Math.hypot(x - X, z - Z) < 0.02) continue;
    quad4(
      out,
      'podium',
      [x, floorFooting, z],
      [x, 0.071, z],
      [X, 0.071, Z],
      [X, floorFooting, Z],
      stone,
    );
  }
  const slices = [0, 5, 9, 11][tier];
  for (let i = 0; i < slices; i++) {
    const a = -59 + (118 * i) / slices,
      b = -59 + (118 * (i + 1)) / slices;
    box(out, 'pitch', [-40, 0.075, a], [40, 0.108, b], grass[i % grass.length]);
  }
  const mark = (a, b) =>
    beam(out, 'metal', [a[0], 0.14, a[1]], [b[0], 0.14, b[1]], 0.15, 0.03, chalk);
  if (!tier) return courtLawns(out, tier);
  mark([-37.5, -55], [-37.5, 55]);
  mark([37.5, -55], [37.5, 55]);
  for (const z of [-55, 0, 55]) mark([-37.5, z], [37.5, z]);
  if (tier) {
    for (const end of [-1, 1]) {
      const goal = end * 55,
        seam = end * 38.5;
      mark([-20.16, goal], [-20.16, seam]);
      mark([20.16, goal], [20.16, seam]);
      mark([-20.16, seam], [20.16, seam]);
      for (const x of [-3.66, 3.66])
        tube(out, 'metal', [x, 0.106, goal], [x, 2.55, goal], 0.055, white, tier > 1 ? 8 : 4);
      tube(out, 'metal', [-3.66, 2.55, goal], [3.66, 2.55, goal], 0.055, white, tier > 1 ? 8 : 4);
    }
    const radius = 9.15,
      n = [0, 12, 20, 28][tier];
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n,
        b = (2 * Math.PI * (i + 1)) / n;
      mark(
        [radius * Math.cos(a), radius * Math.sin(a)],
        [radius * Math.cos(b), radius * Math.sin(b)],
      );
    }
  }
  courtLawns(out, tier);
}
function courtLawns(out, tier) {
  for (const court of courts) {
    flatCap(out, 'pitch', court.ring, court.triangles, DECK + 0.2, lawn);
    if (!tier) continue;
    for (let v = 0; v < court.ring.length; v++) {
      const [x, z] = court.ring[v];
      const [X, Z] = court.ring[(v + 1) % court.ring.length];
      const out2 = [z - Z, 0, X - x];
      face(
        out,
        'podium',
        [x, DECK, z],
        [X, DECK, Z],
        [X, DECK + 0.2, Z],
        [x, DECK + 0.2, z],
        stone,
        out2,
      );
    }
  }
}

// The mapped rim steps in where each end block meets the roofs; those four corners divide the ring.
const corner = (x, z) => Math.atan2(z, x);
const NE = corner(58.8, -133.4);
const SE = corner(57.7, 122.9);
const SW = corner(-57, 122.7);
const NW = corner(-57.1, -133.5) + 2 * Math.PI;
const parts = [
  { kind: 'side', from: NE, to: SE, end: ochre },
  { kind: 'end', from: SE, to: SW },
  { kind: 'side', from: SW, to: NW, end: seatGreen },
  { kind: 'end', from: NW, to: NE + 2 * Math.PI },
];
const raysOf = ({ from, to }, n) =>
  Array.from({ length: n + 1 }, (_, i) => needRay(from + ((to - from) * i) / n));
const outOf = (p, q) => [p.d[0] + q.d[0], 0, p.d[1] + q.d[1]];
const inTo = (p, q) => outOf(p, q).map((v) => -v);

/** Strip between two points of the ring section, repeated between neighbouring rays. */
function strip(out, slot, p, q, [t0, y0], [t1, y1], color, hint) {
  face(
    out,
    slot,
    fromRay(p, y0, t0),
    fromRay(q, y0, t0),
    fromRay(q, y1, t1),
    fromRay(p, y1, t1),
    color,
    hint,
  );
}
/** Stepped (near) or smooth (far) rows of seats. */
function rowsOf(out, p, q, [t0, y0], [t1, y1], rows, stepped, color, slot = 'seats') {
  if (!stepped) return strip(out, slot, p, q, [t0, y0], [t1, y1], color, UP);
  const [dt, dy] = [(t1 - t0) / rows, (y1 - y0) / rows];
  for (let r = 0; r < rows; r++) {
    const [t, y] = [t0 + r * dt, y0 + r * dy];
    strip(out, slot, p, q, [t, y], [t, y + dy], color.map((v) => v * 0.8), inTo(p, q));
    strip(out, slot, p, q, [t, y + dy], [t + dt, y + dy], color, UP);
  }
}

/** Rings that run round the whole pitch: low blue wall, plain terrace, second blue wall, lower rows. */
function lowerBowl(out, p, q, tier, kind, i, n) {
  const inward = inTo(p, q);
  strip(out, 'apron', p, q, [0, 0.05], [0, tier ? 1.25 : 0.6], rail, inward);
  if (tier) {
    strip(out, 'apron', p, q, [0, 1.25], [0.007, 1.25], rail, UP);
    strip(out, 'apron', p, q, [0.007, 1.25], [0.007, 0.6], rail, outOf(p, q));
    strip(out, 'apron', p, q, [0.125, 5.4], [0.133, 5.4], rail, UP);
    strip(out, 'apron', p, q, [0.133, 5.4], [0.133, 4.7], rail, outOf(p, q));
  }
  rowsOf(out, p, q, [tier ? 0.007 : 0, 0.6], [0.125, 3.9], [1, 1, 3, 5][tier], tier > 1, paving, 'podium');
  strip(out, 'apron', p, q, [0.125, 3.9], [0.125, 5.4], rail, inward);
  const far = Math.abs((i + 0.5) / n - 0.5) > 0.36;
  const color = kind === 'end' ? paving : far ? seatPale : i % 4 < 2 ? seatPale : seatBlue;
  const top = kind === 'end' ? DECK : tier ? 11.6 : 13;
  rowsOf(
    out,
    p,
    q,
    [tier ? 0.133 : 0.125, tier ? 4.7 : 5.4],
    [LOWER, top],
    [1, 1, 4, 7][tier],
    tier > 1,
    color,
    kind === 'end' ? 'podium' : 'seats',
  );
}

/** Long stand: upper tier, stepped concourse behind it and the outer parapets under the roof. */
function sideStand(out, part, rays, tier) {
  const n = rays.length - 1;
  for (let i = 0; i < n; i++) {
    const [p, q] = [rays[i], rays[i + 1]];
    const outward = outOf(p, q);
    lowerBowl(out, p, q, tier, 'side', i, n);
    if (tier) strip(out, 'seats', p, q, [LOWER, 11.6], [LOWER, 13], yellow, inTo(p, q));
    if (tier) strip(out, 'podium', p, q, [LOWER, 13], [LOWER + 0.03, 13], paving, UP);
    const share = Math.abs((i + 0.5) / n - 0.5) * 2;
    const color = share > 0.72 ? part.end : share > 0.5 && part.end === ochre ? seatPale : seatBlue;
    rowsOf(out, p, q, [LOWER + (tier ? 0.03 : 0), 13], [UPPER, 25], [1, 1, 7, 12][tier], tier > 1, color);
    strip(out, 'podium', p, q, [UPPER, 25], [UPPER + 0.02, 25], cement, UP);
    strip(out, 'concrete', p, q, [UPPER + 0.02, 25], [UPPER + 0.02, 19.4], shadow, outward);
    strip(out, 'podium', p, q, [UPPER + 0.02, 19.4], [0.88, 19.4], paving, UP);
    if (tier) {
      strip(out, 'concrete', p, q, [0.88, 19.4], [0.88, 17.5], cement, outward);
      strip(out, 'seats', p, q, [0.88, 17.5], [0.88, 14.3], peach, outward);
      strip(out, 'podium', p, q, [0.88, 14.3], [0.99, 14.3], paving, UP);
      strip(out, 'concrete', p, q, [0.99, 14.3], [0.99, 15.5], cement, inTo(p, q));
      strip(out, 'concrete', p, q, [0.99, 15.5], [1, 15.5], cement, UP);
      strip(out, 'concrete', p, q, [1, 15.5], [1, 13.7], cement, outward);
      strip(out, 'seats', p, q, [1, 13.7], [1, 12], peach, outward);
    } else {
      strip(out, 'concrete', p, q, [0.88, 19.4], [0.88, 15.5], cement, outward);
      strip(out, 'podium', p, q, [0.88, 15.5], [1, 15.5], paving, UP);
      strip(out, 'concrete', p, q, [1, 15.5], [1, 12], cement, outward);
    }
    strip(out, 'pitch', p, q, [1, 12], [1, 0], bank, outward);
    if (tier && i % (tier > 1 ? 3 : 4) === 1) aisle(out, p, tier);
  }
  // Closing walls where the stand stops beside the end block.
  for (const [ray, next] of [
    [rays[0], rays[1]],
    [rays[n], rays[n - 1]],
  ]) {
    const away = [ray.d[0] - next.d[0], 0, ray.d[1] - next.d[1]];
    const at = (t, y) => fromRay(ray, y, t);
    face(
      out,
      'concrete',
      at(LOWER, 11.6),
      at(LOWER + 0.03, 13),
      at(UPPER, 25),
      at(UPPER, 11.6),
      cement,
      away,
    );
    face(
      out,
      'concrete',
      at(UPPER, 11.6),
      at(UPPER, 25),
      at(UPPER + 0.02, 25),
      at(UPPER + 0.02, 11.6),
      cement,
      away,
    );
    face(
      out,
      'concrete',
      at(UPPER + 0.02, 11.6),
      at(UPPER + 0.02, 19.4),
      at(0.88, 19.4),
      at(0.88, 11.6),
      cement,
      away,
    );
  }
}
/** Ochre stair between two seat blocks, laid just above the rows. */
function aisle(out, ray, tier) {
  const side = [-ray.d[1], ray.d[0]];
  const w = tier > 1 ? 0.7 : 1;
  const at = (t, y, s) => {
    const [x, , z] = fromRay(ray, 0, t);
    return [x + side[0] * w * s, y, z + side[1] * w * s];
  };
  for (const [t0, y0, t1, y1, rows] of [
    [0.133, 4.7, LOWER, 11.6, [1, 1, 4, 7][tier]],
    [LOWER + 0.03, 13, UPPER, 25, [1, 1, 7, 12][tier]],
  ]) {
    const lift = tier > 1 ? (y1 - y0) / rows + 0.08 : 0.12;
    face(
      out,
      'seats',
      at(t0, y0 + lift, -1),
      at(t0, y0 + lift, 1),
      at(t1, y1 + lift * 0.4, 1),
      at(t1, y1 + lift * 0.4, -1),
      yellow,
      UP,
    );
  }
}

/** Curved office block: open ground level on columns, then two ribbon-window floors between pale bands. */
function endBlock(out, rays, tier) {
  const n = rays.length - 1;
  const bands = [
    [16.6, 18.7, false],
    [18.7, 20.2, true],
    [20.2, 22.3, false],
    [22.3, 23.9, true],
    [23.9, BLOCK_TOP, false],
  ];
  for (let i = 0; i < n; i++) {
    const [p, q] = [rays[i], rays[i + 1]];
    lowerBowl(out, p, q, tier, 'end', i, n);
    strip(out, 'podium', p, q, [LOWER, DECK], [1, DECK], paving, UP);
    strip(out, 'pitch', p, q, [1, DECK], [1, 0], bank, outOf(p, q));
    strip(out, 'concrete', p, q, [1, DECK], [1, 13.7], cement, outOf(p, q));
    if (tier) {
      strip(out, 'concrete', p, q, [0.99, DECK], [0.99, 13.7], cement, inTo(p, q));
      strip(out, 'concrete', p, q, [0.99, 13.7], [1, 13.7], cement, UP);
    }
    for (const [t, recess, wall, hint] of [
      [BLOCK, BLOCK + 0.05, white, inTo(p, q)],
      [0.985, 0.935, pale, outOf(p, q)],
    ]) {
      strip(out, 'concrete', p, q, [recess, DECK], [recess, 16.6], shadow, hint);
      for (const [y0, y1, window] of bands)
        strip(out, window ? 'opening' : 'concrete', p, q, [t, y0], [t, y1], window ? glass : wall, hint);
    }
    strip(out, 'concrete', p, q, [BLOCK, 16.6], [0.985, 16.6], soffit, DOWN);
    strip(out, 'roof', p, q, [BLOCK, BLOCK_TOP], [0.985, BLOCK_TOP], cement, UP);
    if (!tier) continue;
    // Columns of the open level, and mullions in the window bands.
    for (const t of [BLOCK + 0.012, 0.97]) {
      const [x, , z] = fromRay(p, 0, t);
      if (i) tube(out, 'concrete', [x, DECK, z], [x, 16.6, z], 0.35, pale, [4, 4, 6, 8][tier]);
    }
    if (tier < 2) continue;
    const m = tier === 2 ? 3 : 5;
    for (let k = 0; k < m; k++) {
      const ray = needRay(p.a + ((q.a - p.a) * (k + 0.5)) / m);
      for (const [t, sign, wall] of [
        [BLOCK, -1, white],
        [0.985, 1, pale],
      ])
        for (const [y0, y1] of [
          [18.7, 20.2],
          [22.3, 23.9],
        ]) {
          const [x, , z] = chordPoint(p, q, t, (k + 0.5) / m);
          const o = 0.07 * sign;
          const s = 0.09;
          const [dx, dz] = ray.d;
          face(
            out,
            'concrete',
            [x + dx * o - dz * s, y0, z + dz * o + dx * s],
            [x + dx * o + dz * s, y0, z + dz * o - dx * s],
            [x + dx * o + dz * s, y1, z + dz * o - dx * s],
            [x + dx * o - dz * s, y1, z + dz * o + dx * s],
            wall,
            [dx * sign, 0, dz * sign],
          );
        }
    }
  }
  for (const [ray, next] of [
    [rays[0], rays[1]],
    [rays[n], rays[n - 1]],
  ]) {
    const away = [ray.d[0] - next.d[0], 0, ray.d[1] - next.d[1]];
    const at = (t, y) => fromRay(ray, y, t);
    // The paved rows climb a little higher than the seats beside them; close the step between the two.
    const rows = [1, 1, 4, 7][tier];
    const [t0, y0] = tier ? [0.133, 4.7] : [0.125, 5.4];
    for (let r = 0; tier && r < rows; r++) {
      const [a, b] = [t0 + ((LOWER - t0) * r) / rows, t0 + ((LOWER - t0) * (r + 1)) / rows];
      const low = (k) => y0 + ((11.6 - y0) * k) / rows;
      const high = (k) => y0 + ((DECK - y0) * k) / rows;
      const start = tier > 1 ? r + 1 : r;
      const wall = [at(a, low(start)), at(b, low(r + 1)), at(b, high(r + 1)), at(a, high(start))];
      if (tier > 1) face(out, 'podium', ...wall, stone, away);
      else face(out, 'podium', wall[0], wall[1], wall[2], null, stone, away);
    }
    face(
      out,
      'concrete',
      at(BLOCK, DECK),
      at(BLOCK, BLOCK_TOP),
      at(0.985, BLOCK_TOP),
      at(0.985, DECK),
      pale,
      away,
    );
  }
}
/** Point on the straight wall between two rays. */
function chordPoint(p, q, t, share) {
  const a = fromRay(p, 0, t);
  const b = fromRay(q, 0, t);
  return a.map((v, i) => v + (b[i] - v) * share);
}

/** Crescent slab: deep over the middle of the stand, narrow beside the end blocks, with a blue edge. */
function crescent(out, part, rays, tier) {
  const n = rays.length - 1;
  const inner = (i) => 0.36 + 0.36 * Math.abs((2 * i) / n - 1) ** 3;
  const top = (t) => ROOF + 1.5 * (1 - t);
  const thick = 1;
  for (let i = 0; i < n; i++) {
    const [p, q] = [rays[i], rays[i + 1]];
    const [a, b] = [inner(i), inner(i + 1)];
    const P = (t, drop = 0) => fromRay(p, top(t) - drop, t);
    const Q = (t, drop = 0) => fromRay(q, top(t) - drop, t);
    face(out, 'roof', P(a), Q(b), Q(1), P(1), cement, UP);
    face(out, 'roof', P(a, thick), Q(b, thick), Q(1, thick), P(1, thick), soffit, DOWN);
    face(out, 'apron', P(1), Q(1), Q(1, thick), P(1, thick), rail, outOf(p, q));
    face(out, 'apron', P(a), Q(b), Q(b, thick), P(a, thick), rail, inTo(p, q));
    if (tier && i % 2 === 1) {
      const [x, , z] = fromRay(p, 0, 0.84);
      const sides = [4, 5, 6, 8][tier];
      tube(out, 'concrete', [x, 19.3, z], [x, top(0.84) - thick + 0.05, z], 0.6, stone, sides);
    }
  }
  for (const [ray, next, t] of [
    [rays[0], rays[1], inner(0)],
    [rays[n], rays[n - 1], inner(n)],
  ]) {
    const away = [ray.d[0] - next.d[0], 0, ray.d[1] - next.d[1]];
    face(
      out,
      'apron',
      fromRay(ray, top(t), t),
      fromRay(ray, top(1), 1),
      fromRay(ray, top(1) - thick, 1),
      fromRay(ray, top(t) - thick, t),
      rail,
      away,
    );
  }
  // One long lighting rack on six posts stands on each roof.
  const middle = needRay((part.from + part.to) / 2);
  const [x, , z] = fromRay(middle, 0, 0.62);
  const base = top(0.62) - 0.5;
  for (let i = 0; i < 6; i++) {
    const at = z - 25 + i * 10;
    if (tier) beam(out, 'metal', [x, base, at], [x, RACK - 1, at], 0.45, 0.45, steel);
    else
      for (const sign of [-1, 1])
        face(
          out,
          'metal',
          [x, base, at - 0.3],
          [x, base, at + 0.3],
          [x, RACK - 1, at + 0.3],
          [x, RACK - 1, at - 0.3],
          steel,
          [sign, 0, 0],
        );
  }
  box(out, 'metal', [x - 0.55, RACK - 1.4, z - 26.5], [x + 0.55, RACK, z + 26.5], steel);
  const face1 = Math.sign(-x);
  const X = x + face1 * 0.6;
  if (tier)
    face(
      out,
      'opening',
      [X, RACK - 1.25, z - 26.2],
      [X, RACK - 1.25, z + 26.2],
      [X, RACK - 0.15, z + 26.2],
      [X, RACK - 0.15, z - 26.2],
      white,
      [face1, 0, 0],
    );
}
export const RACK = 38;

/** Blue roof house with the scoreboard screens on its pitch side. */
function roofHouse(out, z, tier) {
  const inward = Math.sign(-z);
  box(out, 'metal', [-11.5, BLOCK_TOP - 0.1, z - 4], [11.5, 31, z + 4], signBlue);
  const Z = z + inward * 4.06;
  const panels = tier
    ? [
        [-10.8, -5.6],
        [-5.2, 5.2],
        [5.6, 10.8],
      ]
    : [[-10.8, 10.8]];
  for (const [a, b] of panels)
    face(
      out,
      'opening',
      [a, 27.1, Z],
      [b, 27.1, Z],
      [b, 30.4, Z],
      [a, 30.4, Z],
      shadow,
      [0, 0, inward],
    );
  if (tier > 1 && z < 0) {
    // Lattice mast behind the name wall of the north block.
    for (const [x, d] of [
      [-1.2, -1.2],
      [1.2, -1.2],
      [1.2, 1.2],
      [-1.2, 1.2],
    ])
      beam(out, 'metal', [x, 30.9, z + d], [x, 37.4, z + d], 0.14, 0.14, steel);
    for (const y of [33, 35.2, 37.3]) {
      for (const d of [-1.2, 1.2]) {
        beam(out, 'metal', [-1.2, y, z + d], [1.2, y, z + d], 0.12, 0.12, steel);
        beam(out, 'metal', [d, y, z - 1.2], [d, y, z + 1.2], 0.12, 0.12, steel);
      }
    }
  }
}

function build(out, tier) {
  turfAndCourts(out, tier);
  const counts = {
    side: [8, 14, 24, 29][tier],
    end: [3, 8, 10, 14][tier],
  };
  for (const part of parts) {
    const rays = raysOf(part, counts[part.kind]);
    if (part.kind === 'side') {
      sideStand(out, part, rays, tier);
      crescent(out, part, rays, tier);
    } else endBlock(out, rays, tier);
  }
  roofHouse(out, -139, tier);
  roofHouse(out, 127, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
