/**
 * Confederation Bridge (Pont de la Confédération, 1993-1997): 12.9 km over the Northumberland Strait between
 * New Brunswick and Prince Edward Island, the longest bridge in the world over water that freezes.
 *
 * The whole bridge is drawn: 44 main piers 250 m apart with haunched concrete box girders, 14 m deep over
 * the piers and 4.5 m in the middle, and spans of 92.4 m on 20 smaller piers at both shores. The road lies
 * 40 m above the sea and climbs to about 60 m over the navigation span. Every pier stands on a cone that
 * breaks the ice.
 *
 * Frame: +X from New Brunswick to Prince Edward Island, +Z south-east, Y above sea level. The line follows
 * the mapped road, projected as the World projects it (metric Web Mercator at the anchor), because the
 * bridge is long enough for the difference to show. Stations `s` run in metres from the western abutment.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
};
const OVER = ['concrete', 'road', 'steel'];

const CONCRETE = rgb('b6b1a6'),
  RAIL = rgb('c0bbb0'),
  UNDER = rgb('9d978c'),
  SHAFT = rgb('a69f93'),
  CONE = rgb('958b80'),
  STAIN = rgb('77655a'),
  JOINT = rgb('6f6a62');
const ASPHALT = rgb('6d6e70'),
  LINE = rgb('dddbd2'),
  YELLOW = rgb('d8ae3a'),
  POLE = rgb('9aa0a2'),
  LAMP = rgb('d9d6c8');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const lerp = (a, b, t) => a + (b - a) * t;

/** The mapped road between its ends, in model metres. */
const LINE_OF_ROAD = [
  [-6460.83, -140.46], [-6094.92, -140.41], [-5813.36, -137.67], [-5541.77, -133.38], [-5261.0, -128.49],
  [-5003.55, -121.64], [-4748.57, -113.29], [-4501.68, -104.02], [-4252.71, -92.68], [-4005.7, -81.12],
  [-3752.64, -67.95], [-3506.75, -52.71], [-3255.97, -38.23], [-3005.26, -23.29], [-2759.0, -8.32],
  [-2505.56, 6.95], [-2254.02, 22.12], [-2007.81, 37.17], [-1757.43, 51.3], [-1507.83, 66.85],
  [-1259.92, 81.89], [-1011.15, 96.84], [-759.41, 110.17], [-510.43, 121.64], [-262.22, 129.88],
  [-10.02, 135.92], [235.39, 139.4], [487.26, 140.46], [612.38, 140.05], [737.47, 139.0],
  [988.4, 135.03], [1236.16, 128.62], [1487.6, 119.65], [1735.36, 108.83], [1989.04, 95.63],
  [2235.98, 82.62], [2487.72, 69.85], [2735.79, 57.16], [2987.24, 43.84], [3243.17, 30.2],
  [3486.24, 17.74], [3733.69, 5.13], [3985.46, -8.51], [4240.21, -21.46], [4486.16, -34.65],
  [4733.49, -47.9], [4984.12, -60.59], [5235.27, -74.05], [5485.11, -86.63], [5735.86, -99.92],
  [5984.92, -114.26], [6271.94, -130.34], [6460.82, -140.47],
];
const STATIONS = [0];
for (const [i, [x, z]] of LINE_OF_ROAD.slice(1).entries()) STATIONS.push(STATIONS[i] + Math.hypot(x - LINE_OF_ROAD[i][0], z - LINE_OF_ROAD[i][1]));
export const LENGTH = STATIONS.at(-1);
export function at(s) {
  let i = 1;
  while (i < STATIONS.length - 1 && STATIONS[i] < s) i++;
  const t = (s - STATIONS[i - 1]) / (STATIONS[i] - STATIONS[i - 1]);
  return [lerp(LINE_OF_ROAD[i - 1][0], LINE_OF_ROAD[i][0], t), lerp(LINE_OF_ROAD[i - 1][1], LINE_OF_ROAD[i][1], t)];
}
/** A point `t` metres to the right of the road's middle, looking to the island. */
export function place(s, t, y) {
  const [x, z] = at(s),
    a = at(Math.max(0, s - 60)),
    b = at(Math.min(LENGTH, s + 60)),
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [x - (t * (b[1] - a[1])) / l, y, z + (t * (b[0] - a[0])) / l];
}
/** Heights of the road: measured at both shores, 40.5 m over the strait, 59.5 m over the shipping lane. */
const ROAD = [[0, 13.8], [100, 16.5], [960, 36.1], [1130, 39.3], [1330, 40.5], [6060, 40.5], [6260, 42.3], [6860, 56.5], [7080, 59.3], [7300, 56.5], [7900, 42.3], [8100, 40.5], [11450, 40.5], [11650, 39.2], [11900, 34], [12500, 21.1], [12830, 14.1], [12920, 12.2], [12950, 11.6]];
export function deck(s) {
  let i = 1;
  while (i < ROAD.length - 1 && ROAD[i][0] < s) i++;
  const [a, b] = [ROAD[i - 1], ROAD[i]];
  return lerp(a[1], b[1], (s - a[0]) / (b[0] - a[0]));
}

const WEST = range(14).map((i) => 92.4 * (i + 1)),
  MAIN = range(44).map((i) => 1457.9 + 250 * i),
  EAST = range(6).map((i) => 12373 + 92.4 * i);
const SEA = 2.1;

/** Depth of the girder under the road, `d` metres from the nearest pier. */
const haunch = (d) => 4.5 + 9.5 * Math.pow(Math.max(0, 1 - d / 96), 1.9);
const shallow = (d) => 3 + 2.1 * Math.pow(Math.max(0, 1 - d / 40), 1.7);

/** Stations where the girder is cut, with its depth, for a detail level. */
function cuts(detail) {
  const list = [[0, 3]];
  const half = [[125], [40, 125], [48, 125], [10, 24, 42, 64, 96, 125]][detail],
    small = [[46.2], [], [46.2], [8, 20, 46.2]][detail];
  for (const p of WEST) {
    if (detail > 0 || p > 1290) for (const d of small.slice(0, -1).reverse()) list.push([p - d, shallow(d)]);
    if (p > 1290) list.push([p, 5.1]);
    else if (detail > 0) list.push([p, 5.1], ...small.map((d) => [p + d, shallow(d)]));
  }
  list.push([1332, 4.5]);
  MAIN.forEach((p, i) => {
    for (const d of half.slice(0, -1).reverse()) list.push([p - d, haunch(d)]);
    list.push([p, 14]);
    for (const d of i === 43 ? half.slice(0, -1) : half) list.push([p + d, haunch(d)]);
  });
  if (detail > 0) list.push([12333, 4.5]);
  for (const p of EAST) {
    if (detail === 0 && p > 12400) continue;
    list.push([p, 5.1]);
    if (detail > 0) for (const d of small) if (p + d < 12900) list.push([p + d, shallow(d)]);
    if (detail > 0 && p < 12800) for (const d of small.slice(0, -1).reverse()) list.push([p + 92.4 - d, shallow(d)]);
  }
  list.push([LENGTH, 3]);
  return list.sort((a, b) => a[0] - b[0]);
}

/** The girder with its road and walls. */
function girder(out, detail) {
  const list = cuts(detail);
  const sections = list.map(([s, d]) => {
    const y = deck(s);
    const p = (t, h) => place(s, t, y + h);
    return { p, d };
  });
  /** One lengthwise band between two points of the cross-section, looking left of the way a to b. */
  const band = (a, b, slot, color) =>
    sections.slice(1).forEach((q, i) => {
      const o = sections[i];
      quad4(out, slot, o.p(...a(o)), o.p(...b(o)), q.p(...b(q)), q.p(...a(q)), color);
    });
  const k = (t, h) => () => [t, h];
  const bottom = (s) => (o) => [s * 2.7, -o.d];
  if (detail < 2) {
    // Seen from afar: the road between two plain sides.
    band(k(-5.5, 0.7), k(5.5, 0.7), 'road', ASPHALT);
    if (detail === 0) {
      const keel = (o) => [0, -o.d];
      band(k(5.5, 0.7), keel, 'concrete', CONCRETE);
      band(keel, k(-5.5, 0.7), 'concrete', CONCRETE);
      return;
    }
    band(k(5.5, 0.7), k(5.5, -0.5), 'concrete', RAIL);
    band(k(-5.5, -0.5), k(-5.5, 0.7), 'concrete', RAIL);
    band(k(5.5, -0.5), bottom(1), 'concrete', CONCRETE);
    band(bottom(-1), k(-5.5, -0.5), 'concrete', CONCRETE);
    band(bottom(1), bottom(-1), 'concrete', UNDER);
    return;
  }
  band(k(-5.15, 0), k(5.15, 0), 'road', ASPHALT);
  for (const s of [-1, 1]) {
    const both = (a, b, slot, color) => (s > 0 ? band(a, b, slot, color) : band(b, a, slot, color));
    both(k(s * 5.15, 0), k(s * 5.2, 1.1), 'concrete', RAIL);
    both(k(s * 5.2, 1.1), k(s * 5.5, 1.1), 'concrete', RAIL);
    both(k(s * 5.5, 1.1), k(s * 5.5, -0.4), 'concrete', RAIL);
    both(k(s * 5.5, -0.4), k(s * 3.75, -0.95), 'concrete', UNDER);
    both(k(s * 3.75, -0.95), bottom(s), 'concrete', CONCRETE);
  }
  band(bottom(1), bottom(-1), 'concrete', UNDER);
  const stripes = detail === 3 ? [[-4.55, 0.13, LINE], [-0.2, 0.1, YELLOW], [0.2, 0.1, YELLOW], [4.55, 0.13, LINE]] : [[0, 0.3, YELLOW]];
  for (const [t, w, c] of stripes) band(k(t - w, 0.025), k(t + w, 0.025), 'road', c);
}

/** A ring of a pier: a rectangle `a` along and `b` across the road with cut corners. */
function ringOf(s, y, a, b, c) {
  return [[a - c, b], [a, b - c], [a, c - b], [a - c, -b], [c - a, -b], [-a, c - b], [-a, b - c], [c - a, b]].map(([u, t]) => {
    const o = place(s, t, y),
      [p, q] = [place(s - 1, 0, 0), place(s + 1, 0, 0)],
      l = Math.hypot(q[0] - p[0], q[2] - p[2]);
    return [o[0] + (u * (q[0] - p[0])) / l, y, o[2] + (u * (q[2] - p[2])) / l];
  });
}
function wall(out, low, high, color) {
  low.forEach((p, i) => {
    const j = (i + 1) % low.length;
    quad4(out, 'concrete', low[j], p, high[i], high[j], color);
  });
}
const four = (s, y, a, b) => [[a, b], [a, -b], [-a, -b], [-a, b]].map(([u, t]) => {
  const o = place(s + u, t, y);
  return o;
});

/** A pier with its cone against the ice. */
function pier(out, s, main, detail) {
  const top = deck(s) - (main ? 14 : 5.1),
    [a, b, a2, b2] = main ? [3.2, 4.3, 4.2, 5] : [1.7, 2.9, 2.1, 3.1];
  const deep = main || (s > 250 && s < 12750);
  const foot = deep ? SEA + (main ? 5.2 : 3.4) : -4;
  if (detail === 0) {
    const low = [[a2, 0], [-a2 * 0.8, -b2], [-a2 * 0.8, b2]].map(([u, t]) => place(s + u, t, -5));
    const high = low.map(([x, , z]) => [x, deck(s) - 0.6, z]);
    low.forEach((p, i) => {
      const j = (i + 1) % 3;
      quad4(out, 'concrete', low[j], p, high[i], high[j], SHAFT);
    });
    return;
  }
  if (detail === 1) {
    wall(out, four(s, main ? SEA + 2 : -4, a2, b2), four(s, top + 0.9, a, b * 0.6), SHAFT);
    if (main) wall(out, four(s, -5, a2 + 4.4, b2 + 4.4), four(s, SEA + 5, a2 + 0.4, b2 + 0.4), CONE);
    return;
  }
  const cut = main ? 1.1 : 0.7;
  const head = ringOf(s, top + 0.05, a, b, cut),
    mid = ringOf(s, top - 2.4, a, b, cut);
  wall(out, mid, head, detail === 3 ? UNDER : SHAFT);
  fan(out, 'concrete', head.slice().reverse(), UNDER);
  // Lifts of the shaft, each with its own tone.
  const n = detail === 3 && main ? Math.max(2, Math.round((top - 2.4 - foot) / 7)) : 1;
  for (const i of range(n)) {
    const ring = (t) => ringOf(s, lerp(foot, top - 2.4, t), lerp(a2, a, t), lerp(b2, b, t), cut);
    wall(out, ring(i / n), ring((i + 1) / n), SHAFT.map((v) => v * (n === 1 ? 1 : 0.97 + 0.03 * ((i * 5 + Math.round(s / 50)) % 3))));
  }
  if (!deep) return;
  // The cone: a collar, its slope and the band the tide keeps wet.
  const sides = detail === 3 ? 16 : 8;
  const [x, z] = at(s);
  const r = main ? 5.9 : 4.1,
    base = main ? 9.6 : 6.6;
  if (detail === 2) {
    lathe(out, 'concrete', [x, z], [[-5, base + 1.6, base + 1.6], [foot, r, r], [foot, 0.4, 0.4]], sides, CONE);
    return;
  }
  lathe(out, 'concrete', [x, z], [[SEA + 1.2, lerp(base, r, 0.35), lerp(base, r, 0.35)], [foot - 0.9, r, r], [foot + 0.15, r, r], [foot + 0.15, 0.4, 0.4]], sides, CONE);
  lathe(out, 'concrete', [x, z], [[-6, base + 2.5, base + 2.5], [SEA + 1.2, lerp(base, r, 0.35), lerp(base, r, 0.35)]], sides, STAIN);
}

/** Lamps on both walls, in turn. */
function lamps(out, detail) {
  for (const i of range(Math.floor(LENGTH / 31.25))) {
    const s = 15 + i * 31.25,
      e = i % 2 ? 1 : -1,
      y = deck(s) + 1.05;
    const foot = place(s, e * 5.35, y),
      head = place(s, e * 5.35, y + 10.4),
      tip = place(s, e * 3.7, y + 10.55);
    if (detail === 2) {
      const [x, , z] = foot;
      for (const [p, q] of [[0.14, 0], [-0.14, 0]]) quad4(out, 'steel', [x + p, y, z + q], [x - p, y, z - q], [x - p, y + 10.5, z - q], [x + p, y + 10.5, z + q], POLE);
      continue;
    }
    beam(out, 'steel', foot, head, 0.2, 0.2, POLE);
    beam(out, 'steel', head, tip, 0.12, 0.12, POLE);
    beam(out, 'steel', place(s, e * 4.3, y + 10.5), place(s, e * 3.4, y + 10.6), 0.34, 0.16, LAMP);
  }
}

/** Joints where the 60 m drop-in girders rest, and the seams of the cantilevers. */
function joints(out) {
  MAIN.slice(0, -1).forEach((p, i) => {
    if (i % 2) return;
    for (const d of [95, 155]) for (const e of [-1, 1]) {
      const s = p + d,
        y = deck(s);
      const w = (u, h) => {
        const t = h > -0.95 ? 5.54 : lerp(3.8, 2.75, (-0.95 - h) / 3.55) + 0.03;
        return place(s + u, e * t, y + h);
      };
      const put = (u0, u1, h0, h1) => {
        const q = [w(u0, h0), w(u1, h0), w(u1, h1), w(u0, h1)];
        quad4(out, 'concrete', ...(e > 0 ? q.reverse() : q), JOINT);
      };
      put(-0.16, 0.16, -0.4, 1.1);
      put(-0.16, 0.16, -2.7, -1);
      put(0.9, 1.22, -4.4, -2.7);
      put(-0.16, 1.22, -2.95, -2.65);
    }
  });
}

function shores(out, detail) {
  for (const [s, e] of [[0, -1], [LENGTH, 1]]) {
    const y = deck(s);
    const ring = (h, u) => [[1.5 * u, -7.2], [1.5 * u, 7.2], [-1.5 * u, 7.2], [-1.5 * u, -7.2]].map(([a, t]) => {
      const o = place(s, t, h),
        [p, q] = e < 0 ? [at(0), at(20)] : [at(LENGTH - 20), at(LENGTH)],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [o[0] + ((a + e * 1.4) * (q[0] - p[0])) / l, h, o[2] + ((a + e * 1.4) * (q[1] - p[1])) / l];
    });
    extrude(out, 'concrete', ring(0, 1).map(([x, , z]) => [x, z]), -5, y - 0.12, CONCRETE, { top: true });
    if (detail > 1) for (const t of [-5.95, 5.95]) {
      const c = ring(0, 1),
        m = [(c[0][0] + c[3][0]) / 2, (c[0][2] + c[3][2]) / 2],
        v = [(c[1][0] + c[2][0]) / 2, (c[1][2] + c[2][2]) / 2];
      const k = (t + 7.2) / 14.4;
      abox(out, 'concrete', [lerp(m[0], v[0], k) - 1, y - 0.12, lerp(m[1], v[1], k) - 0.8], [lerp(m[0], v[0], k) + 1, y + 1.4, lerp(m[1], v[1], k) + 0.8], RAIL);
    }
  }
}

function build(out, detail) {
  girder(out, detail);
  for (const s of detail === 0 ? [WEST[4], WEST[9], WEST[13], EAST[0], EAST[3]] : [...WEST, ...EAST]) pier(out, s, false, detail);
  for (const s of MAIN) pier(out, s, true, detail);
  if (detail > 1) lamps(out, detail);
  if (detail === 3) joints(out);
  if (detail > 0) shores(out, detail);
}

const skyline = (out) => build(out, 0);


const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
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

