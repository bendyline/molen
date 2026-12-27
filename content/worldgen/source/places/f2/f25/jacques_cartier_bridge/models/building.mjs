/**
 * Jacques Cartier Bridge, Montreal (P. L. Pratley, Dominion Bridge Company; opened 14 May 1930): a riveted steel bridge
 * of 40 spans, 2.8 km long and 23 m wide, from Avenue De Lorimier over the St. Lawrence and Ile Sainte-Helene to
 * Longueuil. A pale green cantilever truss of 128, 334 and 128 m crosses the river, with a small Eiffel Tower on each of
 * its four peaks; a masonry pavilion with four corner towers stands under the road on the island; a curved through truss
 * carries the road over the Seaway; the other spans are deck trusses on steel towers and concrete piers.
 *
 * Frame (footprint.json): origin at (-73.535, 45.5208) on the island, +X to Longueuil (14.3 degrees south of east), +Z up
 * the river, Y above sea level. MAIN is the middle of the road by distance `s`, with its height from the 2023 lidar
 * survey; both ends come down more steeply than the real ones, because the World's ground lies 5 and 12 m lower there.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.05 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};

const GREEN = rgb('8fc0ae'),
  GREEN_LIT = rgb('9ecbba'),
  GREEN_LOW = rgb('74a594'),
  GREEN_DIM = rgb('5f8c7e');
const PIER = rgb('b9ad97'),
  PIER_SIDE = rgb('ada08a'),
  PIER_CAP = rgb('c4b9a5'),
  PIER_IN = rgb('9a8e79'),
  PIER_GRAY = rgb('b4b2ab'),
  PIER_GRAY_CAP = rgb('c1bfb8'),
  STONE = rgb('8f8c84'),
  STONE_LIT = rgb('a5a29a');
const FASCIA = rgb('bab7ae'),
  SOFFIT = rgb('6c7570'),
  WALK = rgb('a9a69d'),
  ASPHALT = rgb('5b5c5f'),
  BARRIER = rgb('b9b6ac'),
  FENCE = rgb('9aa3a2'),
  LAMP = rgb('8f9694'),
  WHITE = rgb('eceae0'),
  YELLOW = rgb('d9b23c');
const HALL = rgb('d3ccbb'),
  HALL_LOW = rgb('b7b0a0'),
  TOWER = rgb('e6e1d5'),
  TOWER_CAP = rgb('d9d3c5'),
  PANE = rgb('4a5a63'),
  BLUE = rgb('4d7f9e'),
  GOLD = rgb('c6a457');

// ---------------------------------------------------------------- the line of the road
/** The middle of the road: [distance, x, z, height of the road, half width]. */
export const MAIN = [
  [12, -1594.1, -147.84, 21, 11.6], [24, -1582.71, -144.05, 21.3, 11.6], [40.5, -1567.04, -138.84, 22.03, 11.6], [48, -1559.9, -136.64, 22.48, 11.6],
  [55.5, -1552.67, -134.73, 22.93, 11.6], [62.9, -1545.37, -133.13, 23.38, 11.6], [70.4, -1538.01, -131.85, 23.82, 11.6],
  [85.9, -1522.62, -129.98, 24.75, 11.6], [273, -1336.68, -109.33, 35.95, 11.6], [283.9, -1325.91, -107.82, 36.41, 11.6],
  [289.7, -1320.17, -106.81, 36.65, 11.6], [296.5, -1313.56, -105.14, 36.93, 11.6], [311, -1299.8, -100.54, 37.54, 11.6],
  [400, -1215.97, -70.74, 41.15, 11.6], [600, -1027.38, -4.14, 49.5, 11.6], [640, -989.67, 9.2, 51.1, 11.6], [655.4, -975.06, 14.19, 51.54, 11.6],
  [662.9, -967.89, 16.26, 51.75, 11.6], [675, -956.11, 19, 52.1, 11.6], [685.3, -945.99, 20.8, 52.24, 11.6], [692.7, -938.59, 21.76, 52.35, 11.6],
  [700.2, -931.17, 22.43, 52.45, 11.6], [713, -918.4, 22.91, 52.74, 11.6], [722, -909.38, 22.92, 52.93, 11.6], [734, -897.38, 22.95, 53.34, 13.4],
  [861, -770.38, 23.4, 58.35, 13.4], [905, -726.38, 23.71, 60, 13.4], [925, -706.38, 23.86, 60.6, 13.4], [950, -681.38, 24.04, 61, 13.4],
  [975, -656.38, 24.22, 61.1, 13.4], [1080, -551.38, 24.98, 61.05, 13.4], [1105, -526.38, 25.16, 60.95, 13.4], [1132.8, -498.63, 25.36, 60.47, 13.4],
  [1150, -481.38, 25.21, 60, 13.4], [1250, -381.39, 24.32, 56.1, 13.4], [1319, -312.39, 23.71, 53.32, 13.4], [1331, -300.39, 23.6, 52.83, 11.6],
  [1400, -231.39, 23.07, 49.95, 11.6], [1527, -104.39, 23.09, 44.49, 11.6], [1551.9, -79.48, 22.93, 43.54, 11.6],
  [1570.1, -61.34, 21.94, 43.14, 11.6], [1589.7, -41.81, 20.11, 43.09, 11.6], [1605.8, -25.92, 17.78, 43.08, 11.6],
  [1625.6, -6.38, 14.19, 43.07, 11.6], [1644.5, 11.98, 9.97, 43.06, 11.6], [1657.4, 24.39, 6.4, 43.02, 11.6], [1678.9, 44.74, -0.46, 42.75, 11.6],
  [1715.7, 79.16, -13.62, 42.34, 11.6], [1985, 330.26, -110.91, 39.6, 11.6], [2005, 348.91, -118.13, 39.5, 11.6],
  [2025, 367.56, -125.36, 39.75, 11.6], [2050, 390.87, -134.39, 40.5, 11.6], [2300, 623.93, -224.86, 50.05, 11.6],
  [2323, 645.36, -233.2, 50.95, 11.6], [2343, 664, -240.46, 51.55, 11.6], [2360, 679.84, -246.62, 51.75, 11.6], [2378, 696.63, -253.12, 51.55, 11.6],
  [2398, 715.3, -260.29, 50.85, 11.6], [2420, 735.83, -268.21, 49.75, 11.6], [2636.5, 937.67, -346.41, 36.1, 11.6],
  [2740.4, 1034.72, -383.69, 29.54, 11.6], [2806, 1095.82, -407.5, 25.4, 11.6], [2837.9, 1125.62, -418.87, 23.02, 11.6],
  [2862, 1148.36, -426.87, 21.05, 11.6], [2866.6, 1152.7, -428.4, 20.74, 11.6], [2873, 1158.83, -430.23, 20.3, 11.6],
].map(([s, x, z, y, h]) => ({ s, x, z, y, h }));
/** The ramps to the island: [x, z, height, half width]; the last `walls` metres stand on walls. */
export const RAMPS = {
  north: { walls: 34, piers: [20, 44, 68, 92, 128, 150],
    line: [[-34.5, 2.5, 43, 6.5], [-31.8, -7.5, 42.85, 5.6], [-29.4, -17.5, 42.25, 5], [-25, -24.1, 41.5, 5], [-20.1, -29.2, 40.85, 5], [-12.5, -35.1, 39.9, 5], [-4.4, -39.5, 39, 5], [2.4, -42.2, 38.3, 5], [10.3, -43.9, 37.5, 5], [19.2, -44.9, 36.6, 5], [26.3, -44.9, 35.9, 5], [33.4, -43.5, 35.2, 5], [39.9, -41.5, 34.5, 5], [46.3, -38.6, 33.8, 5], [52.7, -35, 33.1, 5], [59.3, -29.9, 32.3, 5], [64.7, -23.9, 31.5, 5], [68.6, -19.1, 30.9, 5], [71.8, -14.4, 30.35, 5], [74, -9.6, 29.8, 5], [80, 6.1, 28.05, 5], [85.5, 20.4, 26.35, 5], [89.9, 31.9, 25, 5]] },
  south: { walls: 40, piers: [24, 56],
    line: [[2.5, 27, 43, 7], [5.2, 34.6, 42.85, 5.8], [8.4, 45.2, 42.1, 5.4], [36.4, 101, 36.95, 5.4], [53.4, 138.2, 33.6, 5.4]] },
};
/** Panel points of the cantilever truss and the height of its top chord there; the towers stand at 861 and 1194. */
const TOPS = [
  [734, 0], [748, 65.2], [759, 68], [769, 70.6], [780, 73.7], [793, 77.7], [807, 82.4], [824, 88.8], [841, 95.4], [861, 104.2],
  [880, 98.6], [898, 93], [914, 88.4], [928, 84.9], [941, 82], [952, 79.8], [969, 77.9], [986, 76.5], [1002.5, 75.6], [1019, 75.2], [1036, 75.2], [1053, 75.6],
  [1069.5, 76.4], [1086, 77.9], [1103, 80], [1114, 82], [1127, 84.8], [1141, 88.2], [1157, 92.6], [1175, 98.2], [1194, 104.4],
  [1214, 95.8], [1231, 89], [1248, 82.8], [1262, 78.2], [1274, 74.4], [1286, 70.9], [1296, 68.2], [1306, 65.6], [1319, 0],
];
const PEAKS = [861, 1194],
  TRUSS = 10.4,
  LOW = -4.5;

const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const move = (p, d, k) => p.map((v, i) => v + d[i] * k);
const mid = (a, b, k = 0.5) => a.map((v, i) => v + (b[i] - v) * k);
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  fan(out, key, dot(n, dir) < 0 ? [...points].reverse() : points, color);
}
/** A straight steel member: `deep` in the upright plane it lies in, `wide` across it. `flat` draws its two large faces only. */
function bar(out, a, b, deep, wide, color, { flat = false, key = 'steel', across = null } = {}) {
  const d = unit(sub(b, a)),
    w = unit(across ?? cross(d, Math.abs(d[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0])),
    u = unit(cross(w, d));
  const c = (p, i, j) => move(move(p, u, (i * deep) / 2), w, (j * wide) / 2);
  for (const j of [-1, 1]) face(out, key, [c(a, -1, j), c(b, -1, j), c(b, 1, j), c(a, 1, j)], w.map((v) => v * j), color);
  if (!flat) for (const i of [-1, 1]) face(out, key, [c(a, i, -1), c(b, i, -1), c(b, i, 1), c(a, i, 1)], u.map((v) => v * i), color);
}
/** A closed box between two level rectangles [half across, half along] at two heights, round a point of the line. */
function frustum(out, p, [b0, b1], [e0, e1], y0, low, y1, high, key, color, { top = true, sideColor = color } = {}) {
  const q = (b, y, e) => [p.x + p.n[0] * b + p.d[0] * e, y, p.z + p.n[1] * b + p.d[1] * e];
  const [B, E] = [(b0 + b1) / 2, (e0 + e1) / 2],
    [hb, he] = [(b1 - b0) / 2, (e1 - e0) / 2];
  const ring = (y, k) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => q(B + i * (hb + k[0]), y, E + j * (he + k[1])));
  const [A, C] = [ring(y0, low), ring(y1, high)];
  const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([b, e]) => [p.n[0] * b + p.d[0] * e, 0, p.n[1] * b + p.d[1] * e]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, key, [A[i], A[j], C[j], C[i]], dirs[i], i % 2 ? sideColor : color);
  }
  if (top) face(out, key, C, [0, 1, 0], color);
}

/** Points of a ramp with their distance along it. */
export const nodesOf = (line) => {
  let s = 0;
  return line.map(([x, z, y, h], i) => {
    if (i) s += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]);
    return { x, z, y, h, s };
  });
};
const spot = (nodes, s) => {
  const i = Math.max(1, Math.min(nodes.length - 1, nodes.findIndex((p) => p.s >= s - 1e-6) < 0 ? nodes.length - 1 : nodes.findIndex((p) => p.s >= s - 1e-6))),
    [a, b] = [nodes[i - 1], nodes[i]],
    t = (s - a.s) / (b.s - a.s);
  return { s, x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, y: a.y + (b.y - a.y) * t, h: a.h + (b.h - a.h) * t };
};
/** The line at distance `s`: place, height, half width, `d` along it and `n` across it, to its +Z side. */
export function pointAt(nodes, s) {
  const [lo, hi] = [nodes[0].s, nodes.at(-1).s],
    [a, b] = [spot(nodes, Math.max(lo, s - 4)), spot(nodes, Math.min(hi, s + 4))],
    l = Math.hypot(b.x - a.x, b.z - a.z),
    d = [(b.x - a.x) / l, (b.z - a.z) / l];
  return { ...spot(nodes, s), d, n: [-d[1], d[0]] };
}
/** Points along a line that keep it within `tol` metres, at most `step` apart, with every distance in `keep`. */
export function along(nodes, step, tol, keep = [], from = nodes[0].s, to = nodes.at(-1).s) {
  const S = [...new Set([from, to, ...nodes.map((p) => p.s), ...keep])].filter((s) => s >= from && s <= to).sort((a, b) => a - b);
  const pts = S.map((s) => spot(nodes, s)),
    out = [pts[0]];
  for (let i = 0; i < pts.length - 1; ) {
    let j = i + 1;
    while (j + 1 < pts.length && !keep.includes(pts[j].s)) {
      const [a, b] = [pts[i], pts[j + 1]];
      const near = pts.slice(i + 1, j + 1).every((p) => {
        const t = (p.s - a.s) / (b.s - a.s);
        return ['x', 'z', 'y', 'h'].every((c) => Math.abs(a[c] + (b[c] - a[c]) * t - p[c]) < tol);
      });
      if (!near) break;
      j++;
    }
    const n = Math.max(1, Math.ceil((pts[j].s - pts[i].s) / step - 0.15));
    for (let k = 1; k <= n; k++) out.push(k === n ? pts[j] : spot([pts[i], pts[j]], pts[i].s + ((pts[j].s - pts[i].s) * k) / n));
    i = j;
  }
  return out.map((p) => {
    const q = pointAt(nodes, p.s);
    return { ...p, d: q.d, n: q.n };
  });
}
const main = (s) => pointAt(MAIN, s);
const at = (p, b, y, e = 0) => [p.x + p.n[0] * b + (p.d ? p.d[0] * e : 0), p.y + y, p.z + p.n[1] * b + (p.d ? p.d[1] * e : 0)];
const val = (f, p) => (typeof f === 'function' ? f(p) : f);

/** A long strip that follows a line between two edges [across, up], looking toward [across, up]. */
function strip(out, ps, [b0, y0], [b1, y1], [db, dy], key, color, both = false) {
  for (let i = 1; i < ps.length; i++) {
    const [p, q] = [ps[i - 1], ps[i]];
    const f = [at(p, val(b0, p), val(y0, p)), at(q, val(b0, q), val(y0, q)), at(q, val(b1, q), val(y1, q)), at(p, val(b1, p), val(y1, p))];
    const dir = [p.n[0] * db, dy, p.n[1] * db];
    face(out, key, f, dir, color);
    if (both) face(out, key, f, dir.map((v) => -v), color);
  }
}
/** The face across an end of a deck, from `y0` up to `y1`. */
function cap(out, p, end, b0, b1, y0, y1, key, color) {
  face(out, key, [at(p, val(b0, p), val(y0, p)), at(p, val(b1, p), val(y0, p)), at(p, val(b1, p), val(y1, p)), at(p, val(b0, p), val(y1, p))], [p.d[0] * end, 0, p.d[1] * end], color);
}
/** Dashes between lanes, one to every `gap` metres. */
function dashes(out, nodes, from, to, b, gap) {
  for (let s = from + 5; s + 4 < to; s += gap) {
    const [p, q] = [pointAt(nodes, s), pointAt(nodes, s + 3.7)];
    face(out, 'paint', [at(p, b - 0.09, 0.08), at(q, b - 0.09, 0.08), at(q, b + 0.09, 0.08), at(p, b + 0.09, 0.08)], [0, 1, 0], WHITE);
  }
}

// ---------------------------------------------------------------- the deck
/** Where the solid walls of both ends stop, the masonry of the pavilion, and the two trusses that rise above the road. */
const ENDS = [138, 2822],
  HALL_ROAD = [1572, 1656],
  RIVER = [734, 1319],
  SEAWAY = [2323, 2398];
const KEEP = [ENDS[0], RIVER[0], RIVER[1], HALL_ROAD[0], HALL_ROAD[1], SEAWAY[0], SEAWAY[1], ENDS[1]];
const PARK = 9.15,
  KERB = 9.5;

function deck(out, detail) {
  const all = along(MAIN, detail === 3 ? 60 : 1e6, [5, 1.4, 0.3, 0.06][detail], KEEP),
    [first, last] = [MAIN[0].s, MAIN.at(-1).s];
  const part = (a, b) => all.filter((p) => p.s >= a - 0.01 && p.s <= b + 0.01);
  for (const [a, b, kind] of [[first, ENDS[0], 'solid'], [ENDS[0], HALL_ROAD[0], 'span'], [...HALL_ROAD, 'hall'], [HALL_ROAD[1], ENDS[1], 'span'], [ENDS[1], last, 'solid']]) {
    const ps = part(a, b),
      w = (p) => p.h,
      thick = detail === 0 ? -3 : -1.1;
    if (detail < 2) strip(out, ps, [(p) => -p.h, 0], [w, 0], [0, 1], 'road', ASPHALT);
    else strip(out, ps, [-PARK, 0], [PARK, 0], [0, 1], 'road', ASPHALT);
    if (kind === 'hall') continue;
    for (const s of [-1, 1]) {
      const low = kind === 'solid' ? -5.4 - (a > 1000 ? 0.6 : 0) : thick;
      if (kind === 'solid') {
        // The approach stands on walls that go down into the ground.
        for (let i = 1; i < ps.length; i++) face(out, 'concrete', [[at(ps[i - 1], s * w(ps[i - 1]), 0), 15.5], [at(ps[i], s * w(ps[i]), 0), 15.5]].flatMap(([p, y], k) => (k ? [[p[0], y, p[2]], [p[0], p[1] + 0.3, p[2]]] : [[p[0], p[1] + 0.3, p[2]], [p[0], y, p[2]]])), [ps[i].n[0] * s, 0, ps[i].n[1] * s], FASCIA);
      } else strip(out, ps, [(p) => s * p.h, low], [(p) => s * p.h, detail < 2 ? 0.8 : 0.3], [s, 0], 'concrete', FASCIA);
      if (detail < 2) continue;
      strip(out, ps, [s * PARK, 0], [s * PARK, 0.85], [-s, 0], 'concrete', BARRIER);
      strip(out, ps, [s * PARK, 0.85], [s * KERB, 0.85], [0, 1], 'concrete', BARRIER);
      strip(out, ps, [s * KERB, 0.3], [s * KERB, 0.85], [s, 0], 'concrete', BARRIER);
      strip(out, ps, [s * KERB, 0.3], [(p) => s * p.h, 0.3], [0, 1], 'concrete', WALK);
    }
    if (kind === 'span') strip(out, ps, [(p) => -p.h, thick], [w, thick], [0, -1], 'steel', SOFFIT);
    // The end faces: both ends of the bridge, the abutments and the walls of the pavilion.
    for (const [p, end] of [[ps[0], -1], [ps.at(-1), 1]]) {
      if (kind === 'solid') cap(out, p, end, (q) => -q.h, w, 15.5 - p.y, 0, 'concrete', FASCIA);
      else if (detail > 1) cap(out, p, end, (q) => -q.h, w, thick, 0, 'concrete', FASCIA);
    }
  }
  if (detail < 2) return;
  for (const [a, b] of [[first, HALL_ROAD[0]], [HALL_ROAD[1], last]]) {
    const ps = part(a, b);
    fence(out, ps, detail);
    strip(out, ps, [-1.89, 0.08], [-1.71, 0.08], [0, 1], 'paint', YELLOW);
    strip(out, ps, [1.71, 0.08], [1.89, 0.08], [0, 1], 'paint', YELLOW);
    if (detail < 3) continue;
    for (const l of [-5.45, 5.45]) dashes(out, MAIN, a, b, l, 15);
  }
  lamps(out, detail);
}
/** The tall fence at the outer edge of both sidewalks: rails and posts, leaning in at the top. */
function fence(out, ps, detail) {
  const [a, b] = [ps[0].s, ps.at(-1).s];
  for (const s of [-1, 1]) {
    const o = (k) => (p) => s * (p.h - k);
    const rows = detail === 3 ? [[0.45, 0.07], [1.25, 0.09], [2.05, 0.07], [2.85, 0.07]] : [[1.2, 0.14], [2.8, 0.14]];
    for (const [y, t] of rows) strip(out, ps, [o(0.12), y + 0.3], [o(0.12), y + 0.3 + t], [s, 0], 'steel', FENCE, true);
    if (detail < 3) continue;
    strip(out, ps, [o(0.12), 3.2], [o(0.62), 3.55], [-s * 0.5, 1], 'steel', FENCE, true);
    const n = Math.round((b - a) / 5.2);
    for (let i = 1; i < n; i++) {
      const p = pointAt(MAIN, a + ((b - a) * i) / n),
        q = [at(p, s * (p.h - 0.12), 0.3, -0.05), at(p, s * (p.h - 0.12), 0.3, 0.05), at(p, s * (p.h - 0.12), 3.25, 0.05), at(p, s * (p.h - 0.12), 3.25, -0.05)];
      for (const f of [-1, 1]) face(out, 'steel', q, [p.n[0] * f, 0, p.n[1] * f], FENCE);
    }
  }
}
function lamps(out, detail) {
  const step = detail === 3 ? 44 : 88;
  let k = 0;
  for (let s = 34; s < 2860; s += step) {
    const side = k++ % 2 ? 1 : -1;
    if (s > HALL_ROAD[0] - 6 && s < HALL_ROAD[1] + 6) continue;
    const p = main(s),
      [foot, top, arm] = [at(p, side * 9.32, 0.85), at(p, side * 9.32, 10), at(p, side * 6.4, 10.7)];
    bar(out, foot, top, 0.2, 0.2, LAMP);
    bar(out, top, arm, 0.14, 0.14, LAMP, { flat: detail < 3 });
    if (detail === 3) bar(out, arm, at(p, side * 5.6, 10.7), 0.16, 0.34, LAMP);
  }
  // Signals over the lanes, which change direction with the rush hours.
  for (const s of [74, 187, 400, 625, 1697, 2150, 2290, 2550, 2675]) {
    const p = main(s);
    for (const b of [-9.32, 9.32]) bar(out, at(p, b, 0.85), at(p, b, 7.2), 0.36, 0.36, LAMP);
    for (const y of [6.3, 7.2]) bar(out, at(p, -9.32, y), at(p, 9.32, y), 0.24, 0.24, LAMP);
    if (detail === 3) for (const b of [-7.3, -3.65, 0, 3.65, 7.3]) bar(out, at(p, b, 5.3), at(p, b, 6.2), 0.16, 0.9, PIER_IN, { across: [p.n[0], 0, p.n[1]] });
  }
}

// ---------------------------------------------------------------- the trusses under the road
/** Spans between supports: [from, to, depth of the truss under the road, plate girder instead of a truss]. */
const row = (list, deep, plate = false) => list.slice(1).map((s, i) => [list[i], s, deep, plate]);
export const WEST = [172, 207, 262, 300, 352, 386, 424, 460, 494, 534, 612, 648];
export const SPANS = [
  ...row([138, ...WEST, 683], 6.4), [683, 732, 8.6],
  ...row([1322, 1386, 1450, 1514, 1576], 11.5),
  [1654, 1725, 7], ...row([1725, 1800, 1874, 1949, 2024, 2099, 2173.5, 2248, 2323], 11.8),
  ...row([2398, 2443.5, 2489, 2524, 2560, 2612, 2664, 2714], 9), [2714, 2764, 4.6, true], [2764, 2822, 2.6, true],
];
const SIDE = 7.8,
  HEADY = -1.5;
function underTruss(out, [a, b, deep, plate], detail) {
  if (detail === 0) return;
  const ends = [a + 0.5, b - 0.5],
    P = (s, side, y) => at(main(s), side * SIDE, y),
    low = -deep;
  if (plate || (detail === 1 && deep < 7)) {
    const ps = along(MAIN, 1e6, detail === 1 ? 1.4 : 0.3, [], ...ends);
    for (const s of [-1, 1]) strip(out, ps, [s * SIDE, low], [s * SIDE, -1.1], [s, 0], 'steel', GREEN, detail > 1);
    if (detail > 1) for (const s of [-1, 1]) strip(out, ps, [s * SIDE - 0.3, low], [s * SIDE + 0.3, low], [0, -1], 'steel', GREEN_LOW);
    else strip(out, ps, [-SIDE, low], [SIDE, low], [0, -1], 'steel', GREEN_DIM);
    return;
  }
  const want = [0, 19, Math.max(8.6, deep), Math.max(6.6, deep * 0.86)][detail],
    n = 2 * Math.max(1, Math.round((b - a) / want / 2)),
    S = Array.from({ length: n + 1 }, (_, i) => ends[0] + ((ends[1] - ends[0]) * i) / n);
  const bent = [[180, 690], [1500, 1730]].some(([u, v]) => b > u && a < v && (a < 300 || a > 640));
  const line = (y, wide, from, to, color, flat) => {
    const stops = bent ? S.slice(from, to + 1) : [S[from], S[to]];
    for (const s of [-1, 1]) for (let i = 1; i < stops.length; i++) bar(out, P(stops[i - 1], s, y), P(stops[i], s, y), wide, detail === 1 ? 0.5 : 0.55, color, { flat });
  };
  const deepbar = detail === 1 ? 1 : 0.62;
  line(HEADY, deepbar, 0, n, GREEN, true);
  line(low + 0.3, deepbar, 1, n - 1, GREEN, detail < 3);
  // Warren: diagonals from the ends of the top chord down and up again, with a post at every panel point.
  for (const s of [-1, 1]) for (let i = 1; i <= n; i++) {
    const up = (k) => P(S[k], s, k % 2 ? low + 0.3 : HEADY);
    bar(out, up(i - 1), up(i), detail === 1 ? 1 : 0.55, 0.45, GREEN, { flat: detail < 3 });
    if (detail > 1 && i < n) bar(out, P(S[i], s, HEADY), P(S[i], s, low + 0.3), 0.34, 0.34, GREEN_LIT, { flat: true });
  }
  if (detail < 2) return;
  for (let i = detail === 3 ? 0 : 1; i <= n; i += detail === 3 ? 1 : 2) {
    // Cross frames, and the brackets that carry the sidewalks.
    const p = main(S[i]),
      foot = i === 0 || i === n ? HEADY - 0.2 : low + 0.3,
      along3 = [p.d[0], 0, p.d[1]];
    if (foot < HEADY - 1) {
      bar(out, P(S[i], -1, foot), P(S[i], 1, HEADY), 0.3, 0.26, GREEN_LOW, { flat: true, across: along3 });
      if (detail === 3) bar(out, P(S[i], 1, foot), P(S[i], -1, HEADY), 0.3, 0.26, GREEN_LOW, { flat: true, across: along3 });
      bar(out, P(S[i], -1, foot), P(S[i], 1, foot), 0.34, 0.26, GREEN_LOW, { flat: true, across: along3 });
    }
    if (detail === 3) for (const s of [-1, 1]) for (const e of [-1, 1])
      face(out, 'steel', [at(p, s * SIDE, -2.6, e * 0.1), at(p, s * 11.4, -1.35, e * 0.1), at(p, s * 11.4, -1.1, e * 0.1), at(p, s * SIDE, -1.1, e * 0.1)], along3.map((v) => v * e), GREEN_LOW);
  }
}

// ---------------------------------------------------------------- the trusses above the road
/** One panel point of a truss: its place on side `s`, at the bottom chord, the top chord and halfway. */
function panelPoints(tops, low, across) {
  return tops.map(([s, top]) => {
    const p = main(s),
      base = p.y + low;
    const on = (y) => (side) => [p.x + p.n[0] * side * across, y, p.z + p.n[1] * side * across];
    return { s, p, tall: top > 0, bottom: on(base), top: on(top || base), middle: on((base + (top || base)) / 2), base, high: top || base };
  });
}
/** Portal and sway bracing between the two trusses at a panel point, above the clear height of the road. */
function sway(out, { p, high }, across, detail, portal = false) {
  const clear = p.y + 6.6;
  if (high < clear + 1.2) return;
  const q = (b, y) => [p.x + p.n[0] * b, y, p.z + p.n[1] * b],
    along3 = [p.d[0], 0, p.d[1]],
    put = (a, b, deep, wide, flat) => bar(out, a, b, deep, wide, GREEN_LOW, { flat, across: along3 });
  put(q(-across, high), q(across, high), 0.7, 0.6, detail < 3);
  if (detail < 2) return;
  const tall = high - clear;
  if (tall < 2.4) return;
  put(q(-across, clear), q(across, clear), 0.6, 0.5, detail < 3);
  const steps = tall > 26 ? 3 : tall > 13 ? 2 : 1,
    w = steps === 1 ? 2 : 1;
  for (let i = 0; i < steps; i++) {
    const [y0, y1] = [clear + (tall * i) / steps, clear + (tall * (i + 1)) / steps];
    if (i) put(q(-across, y0), q(across, y0), 0.5, 0.4, true);
    for (let j = 0; j < w; j++) {
      const [b0, b1] = [-across + (2 * across * j) / w, -across + (2 * across * (j + 1)) / w];
      put(q(b0, y0), q(b1, y1), 0.4, 0.34, true);
      put(q(b1, y0), q(b0, y1), 0.4, 0.34, true);
    }
  }
  // The portal's corners bend into the posts.
  if (portal && detail === 3) for (const b of [-1, 1]) put(q(b * across, clear - 3), q(b * (across - 3.4), clear), 0.5, 0.4, true);
}
function cantilever(out, detail) {
  const pick = { 0: [734, 793, 861, 952, 1027, 1103, 1194, 1262, 1319], 1: [734, 759, 780, 807, 834, 861, 898, 928, 952, 986, 1027, 1069.5, 1103, 1127, 1157, 1194, 1231, 1262, 1286, 1306, 1319] }[detail];
  const height = (s) => {
    const i = TOPS.findIndex(([t]) => t >= s),
      [[a, u], [b, v]] = [TOPS[Math.max(0, i - 1)], TOPS[i]];
    return b === s ? v : u + ((v - u) * (s - a)) / (b - a);
  };
  const pts = panelPoints(pick ? pick.map((s) => [s, s === 734 || s === 1319 ? 0 : height(s)]) : TOPS, LOW, TRUSS);
  // The end of a panel nearer the tower that holds it; the hung span in the middle turns the other way.
  const inner = (a, b) => ((a + b) / 2 < 861 || ((a + b) / 2 > 1027.5 && (a + b) / 2 < 1194) ? 1 : 0);
  for (const s of [-1, 1]) {
    for (let k = 1; k < pts.length; k++) {
      const [a, b] = [pts[k - 1], pts[k]],
        [i, j] = inner(a.s, b.s) ? [b, a] : [a, b];
      const ends = !a.tall || !b.tall;
      if (detail < 2) {
        const w = detail === 0 ? 2.2 : 1.35;
        bar(out, a.top(s), b.top(s), w, 1, GREEN, { flat: true });
        if (!ends || detail === 1) bar(out, a.bottom(s), b.bottom(s), w, 1, GREEN, { flat: true });
        if (!ends) bar(out, k % 2 ? a.top(s) : a.bottom(s), k % 2 ? b.bottom(s) : b.top(s), detail === 0 ? 1.5 : 0.95, 0.7, GREEN, { flat: true });
        continue;
      }
      const full = detail === 3;
      bar(out, a.top(s), b.top(s), 1.3, 1.05, GREEN_LIT);
      bar(out, a.bottom(s), b.bottom(s), 1.2, 1, GREEN, { flat: !full });
      if (ends) continue;
      if (a.s === 1019) {
        bar(out, a.top(s), b.bottom(s), 0.7, 0.6, GREEN, { flat: true });
        bar(out, b.top(s), a.bottom(s), 0.7, 0.6, GREEN, { flat: true });
        continue;
      }
      bar(out, i.top(s), j.middle(s), 0.9, 0.7, GREEN, { flat: !full });
      bar(out, j.middle(s), i.bottom(s), 1.05, 0.8, GREEN, { flat: !full });
      if (!full) continue;
      const m = mid(j.middle(s), i.bottom(s)),
        foot = mid(j.bottom(s), i.bottom(s));
      bar(out, i.middle(s), m, 0.4, 0.4, GREEN_LIT, { flat: true });
      bar(out, m, foot, 0.36, 0.36, GREEN_LIT, { flat: true });
    }
    for (const q of pts) {
      if (!q.tall) continue;
      const tower = PEAKS.includes(q.s);
      if (detail < 2 && !tower && detail === 0) continue;
      bar(out, q.bottom(s), q.top(s), tower ? [2.4, 1.9, 1.7, 1.7][detail] : [1, 0.7, 0.55, 0.55][detail], tower ? 1.2 : 0.5, tower ? GREEN : GREEN_LIT, { flat: detail < 2 || (!tower && detail < 3) });
    }
    if (detail < 2) continue;
    // Horizontal struts beside the towers, halfway up.
    for (const t of PEAKS) {
      const k = pts.findIndex((q) => q.s === t);
      for (const e of [-1, 1]) bar(out, pts[k].middle(s), pts[k + e].middle(s), 0.55, 0.5, GREEN_LIT, { flat: true });
    }
  }
  pts.forEach((q, k) => {
    if (q.tall && (detail > 0 || PEAKS.includes(q.s))) sway(out, q, TRUSS, detail, k === 1 || k === pts.length - 2);
    if (detail === 3) {
      // Floor beams across the truss under the road.
      const [a, b] = [q.bottom(-1), q.bottom(1)];
      bar(out, move(a, [0, 1, 0], 2.4), move(b, [0, 1, 0], 2.4), 1.6, 0.5, GREEN_LOW, { flat: true, across: [q.p.d[0], 0, q.p.d[1]] });
    }
    if (detail < 2 || !k) return;
    const o = pts[k - 1];
    if (o.tall && q.tall) for (const s of [-1, 1]) bar(out, o.top(s), q.top(-s), 0.4, 0.4, GREEN_LOW, { flat: true, across: [0, 1, 0] });
    if (detail === 3) for (const s of [-1, 1]) bar(out, o.bottom(s), q.bottom(-s), 0.4, 0.4, GREEN_DIM, { flat: true, across: [0, 1, 0] });
  });
  if (detail > 1) {
    // Beams that carry the road between the cross beams.
    const ps = along(MAIN, 200, 0.3, [], ...RIVER);
    for (const b of [-7, -3.5, 0, 3.5, 7]) if (detail === 3 || Math.abs(b) !== 3.5) strip(out, ps, [b, -2.2], [b, -1.1], [1, 0], 'steel', GREEN_DIM, true);
  }
  if (detail > 0) for (const s of [-1, 1]) for (const t of PEAKS) finial(out, pts.find((q) => q.s === t), s, detail);
}
/** A little Eiffel Tower on each peak: four legs that curve together, a platform and a mast. */
function finial(out, q, s, detail) {
  const [x, y, z] = q.top(s),
    o = { x, y: 0, z, n: q.p.n, d: q.p.d },
    b = y + 0.6;
  const leg = (y0, r0, y1, r1, key = 'steel') => frustum(out, o, [-r1, r1], [-r1, r1], b + y0, [r0 - r1, r0 - r1], b + y1, [0, 0], key, GREEN_LIT, { top: false });
  if (detail < 3) return leg(-0.6, 0.8, 3, 0.05);
  frustum(out, o, [-1.05, 1.05], [-1.05, 1.05], b - 0.6, [0, 0], b, [0, 0], 'steel', GREEN);
  leg(0, 0.86, 0.9, 0.5);
  leg(0.9, 0.5, 1.7, 0.24);
  leg(1.7, 0.24, 2.9, 0.08);
  frustum(out, o, [-0.6, 0.6], [-0.6, 0.6], b + 0.84, [0, 0], b + 0.98, [0, 0], 'steel', GREEN);
  frustum(out, o, [-0.32, 0.32], [-0.32, 0.32], b + 1.66, [0, 0], b + 1.78, [0, 0], 'steel', GREEN);
}
/** The curved truss that carries the road over the Seaway. */
function seaway(out, detail) {
  const n = detail < 2 ? 4 : 8,
    [a, b] = SEAWAY;
  const tops = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [a + (b - a) * t, i === 0 || i === n ? 0 : 58.4 + 4 * (1 - Math.pow(2 * t - 1, 2))];
  });
  const pts = panelPoints(tops, -1.7, 10.1);
  for (const s of [-1, 1]) for (let k = 1; k <= n; k++) {
    const [p, q] = [pts[k - 1], pts[k]],
      flat = detail < 3;
    bar(out, p.top(s), q.top(s), detail ? 0.95 : 1.6, 0.8, GREEN_LIT, { flat: detail < 2 });
    bar(out, p.bottom(s), q.bottom(s), detail ? 0.95 : 1.6, 0.8, GREEN, { flat });
    if (p.tall && q.tall) bar(out, k <= n / 2 ? p.top(s) : q.top(s), k <= n / 2 ? q.bottom(s) : p.bottom(s), detail ? 0.6 : 1.2, 0.5, GREEN, { flat });
    if (q.tall && detail) bar(out, q.bottom(s), q.top(s), 0.5, 0.5, GREEN_LIT, { flat });
  }
  if (detail === 0) return;
  pts.forEach((q, k) => {
    if (q.tall) sway(out, q, 10.1, detail, k === 1 || k === n - 1);
    if (detail < 2 || !k) return;
    const o = pts[k - 1];
    if (o.tall && q.tall) for (const s of [-1, 1]) bar(out, o.top(s), q.top(-s), 0.35, 0.35, GREEN_LOW, { flat: true, across: [0, 1, 0] });
    if (detail === 3) bar(out, move(q.bottom(-1), [0, 1, 0], 0.1), move(q.bottom(1), [0, 1, 0], 0.1), 1.2, 0.4, GREEN_LOW, { flat: true, across: [q.p.d[0], 0, q.p.d[1]] });
  });
}

// ---------------------------------------------------------------- towers and piers
/** The World's ground under the bridge, by distance; the river lies at 6.9 m and its bed a few metres lower. */
const GROUND = [[100, 19.9], [655, 19.9], [738, 17], [778, 14.5], [818, 12], [861, 2], [1290, 2], [1322, 9.5], [1353, 12], [1412, 14.9], [1472, 18], [1517, 21], [1700, 17], [1789, 16], [1869, 10], [1909, 2], [2060, 2], [2120, 8], [2170, 11.5], [2295, 10.5], [2440, 9.8], [2586, 14], [2657, 16], [2737, 18], [2817, 19.7]];
const groundAt = (s) => {
  const i = Math.max(1, GROUND.findIndex(([t]) => t >= s)),
    [[a, u], [b, v]] = [GROUND[i - 1], GROUND[i]];
  return u + ((v - u) * (s - a)) / (b - a);
};
/** An upright solid between two outlines [across, along] with the same number of corners, round a point of the line. */
function solid(out, p, low, high, y0, y1, key, color, { top = true, side = color } = {}) {
  const q = ([b, e], y) => [p.x + p.n[0] * b + p.d[0] * e, y, p.z + p.n[1] * b + p.d[1] * e];
  const [A, C] = [low.map((c) => q(c, y0)), high.map((c) => q(c, y1))];
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length,
      [b, e] = [low[j][1] - low[i][1], low[i][0] - low[j][0]];
    face(out, key, [A[i], A[j], C[j], C[i]], [p.n[0] * b + p.d[0] * e, 0, p.n[1] * b + p.d[1] * e], Math.abs(b) > Math.abs(e) ? side : color);
  }
  if (top) face(out, key, C, [0, 1, 0], color);
}
const box4 = (b, e) => [[-b, -e], [b, -e], [b, e], [-b, e]];
const prow = (b, e, tip) => [[-b, -e], [b, -e], [b + tip, 0], [b, e], [-b, e], [-b - tip, 0]];

/** The two piers of the river: tan concrete with a coping, on granite with an edge against the ice. */
function riverPier(out, s, detail) {
  const p = main(s),
    top = p.y - 6.5;
  if (detail === 0) return solid(out, p, box4(15, 7.5), box4(12.6, 5), 0, top + 1, 'concrete', PIER, { side: PIER_SIDE });
  solid(out, p, prow(14.2, 7.8, 5), prow(13.6, 6.6, 4.2), -2, 18, 'concrete', STONE, { side: STONE_LIT });
  if (detail > 1) solid(out, p, prow(14, 6.9, 4.4), prow(14, 6.9, 4.4), 18, 19, 'concrete', STONE_LIT);
  solid(out, p, box4(13.3, 6), box4(12.2, 4.8), 18, top - 2.2, 'concrete', PIER, { side: PIER_SIDE, top: false });
  solid(out, p, box4(12.9, 5.4), box4(12.9, 5.4), top - 2.2, top, 'concrete', PIER_CAP);
  if (detail > 1) face(out, 'concrete', box4(12.9, 5.4).map(([b, e]) => [p.x + p.n[0] * b + p.d[0] * e, top - 2.2, p.z + p.n[1] * b + p.d[1] * e]), [0, -1, 0], PIER_IN);
  if (detail === 3) {
    solid(out, p, box4(12.45, 5), box4(12.45, 5), top - 4.4, top - 3.9, 'concrete', PIER_CAP);
  }
  // Steel shoes under the towers.
  for (const b of [-TRUSS, TRUSS]) frustum(out, p, [b - 0.9, b + 0.9], [-1.2, 1.2], top, [0.5, 0.6], p.y - 5, [0, 0], 'steel', GREEN_LOW, { top: false });
}
/** Two concrete legs under a round arch. */
function archPier(out, s, detail, deep, step) {
  const p = main(s),
    top = p.y - deep - 0.5,
    foot = groundAt(s) - 3,
    H = top - foot;
  const put = (b, y, e) => [p.x + p.n[0] * b + p.d[0] * e, y, p.z + p.n[1] * b + p.d[1] * e];
  const outer = (k) => 10.2 + k / 14,
    thick = (k) => 1.9 + k / 26;
  const R = 5.4,
    turn = [null, [0, 1], [0, 0.4, 0.8, 1], [0, 0.18, 0.36, 0.55, 0.75, 0.9, 1]][detail];
  if (detail > 0) solid(out, p, box4(11, 2.5), box4(11, 2.5), top - 1.3, top, 'concrete', PIER_CAP);
  else return solid(out, p, box4(11.5, 3), box4(10.2, 2), foot, top, 'concrete', PIER, { side: PIER_SIDE });
  const rows = [[1.3, 0], ...turn.map((t) => [3.4 + R * (1 - Math.cos((t * Math.PI) / 2)), R * Math.sin((t * Math.PI) / 2)]), [H, R]];
  for (let r = 1; r < rows.length; r++) {
    const [[k0, i0], [k1, i1]] = [rows[r - 1], rows[r]],
      [y0, y1] = [top - k0, top - k1];
    for (const b of [-1, 1]) {
      for (const e of [-1, 1]) {
        const f = i1 === 0 ? [put(0, y0, e * thick(k0)), put(b * outer(k0), y0, e * thick(k0)), put(b * outer(k1), y1, e * thick(k1)), put(0, y1, e * thick(k1))] : [put(b * i0, y0, e * thick(k0)), put(b * outer(k0), y0, e * thick(k0)), put(b * outer(k1), y1, e * thick(k1)), put(b * i1, y1, e * thick(k1))];
        face(out, 'concrete', f, [p.d[0] * e, 0, p.d[1] * e], PIER);
      }
      face(out, 'concrete', [put(b * outer(k0), y0, -thick(k0)), put(b * outer(k0), y0, thick(k0)), put(b * outer(k1), y1, thick(k1)), put(b * outer(k1), y1, -thick(k1))], [p.n[0] * b, 0, p.n[1] * b], PIER_SIDE);
      if (i1 > 0) face(out, 'concrete', [put(b * i0, y0, -thick(k0)), put(b * i0, y0, thick(k0)), put(b * i1, y1, thick(k1)), put(b * i1, y1, -thick(k1))], [-p.n[0] * b, i1 - i0 > 0.2 ? -1.5 : 0, -p.n[1] * b], PIER_IN);
    }
  }
  if (detail < 2) return;
  // The shallower truss beside it rests on a step across the whole pier.
  const [e0, e1] = step[0] < 0 ? [-2.1, 0] : [0, 2.1],
    high = p.y - step[1];
  frustum(out, p, [-10.3, 10.3], [e0, e1], top, [0, 0], high, [0, 0], 'concrete', PIER, { sideColor: PIER_SIDE });
  if (high - top > 3) frustum(out, p, [-10.8, 10.8], [e0 - (step[0] < 0 ? 0.4 : 0), e1 + (step[0] < 0 ? 0 : 0.4)], high - 1.2, [0, 0], high + 0.02, [0, 0], 'concrete', PIER_CAP);
}
/** A plain wall of concrete on a granite foot, with a coping and, in the river, a sharp edge upstream and down. */
function wallPier(out, s, detail, deep) {
  const p = main(s),
    top = p.y - deep - 0.5,
    ground = groundAt(s),
    wet = ground < 9,
    foot = ground - 3;
  if (detail === 0) return solid(out, p, box4(11, 2.6), box4(9.6, 1.7), foot, top, 'concrete', PIER_GRAY);
  const base = ground + (wet ? 9.5 : 2.5);
  if (detail === 1) solid(out, p, box4(10.9, 2.6), box4(9.6, 1.7), foot, top, 'concrete', PIER_GRAY, { side: PIER_GRAY_CAP });
  else {
    solid(out, p, wet ? prow(11.2, 3, 3) : box4(11, 2.8), wet ? prow(10.8, 2.6, 2.6) : box4(10.8, 2.6), foot, base, 'concrete', STONE, { side: STONE_LIT });
    solid(out, p, box4(10.5, 2.3), box4(9.7, 1.6), base, top - 1.2, 'concrete', PIER_GRAY, { side: PIER_GRAY_CAP, top: false });
    solid(out, p, box4(10.2, 2), box4(10.2, 2), top - 1.2, top, 'concrete', PIER_GRAY_CAP);
  }
  if (detail === 3) for (const b of [-SIDE, SIDE]) frustum(out, p, [b - 0.6, b + 0.6], [-1.3, 1.3], top, [0, 0], top + 0.5, [0, 0], 'steel', GREEN_DIM);
}
/** A braced tower of four legs over the streets of Montreal. */
function steelTower(out, s, detail) {
  const p = main(s),
    top = p.y - 6.75,
    ground = groundAt(s),
    y0 = ground + 1.1,
    H = Math.max(0.5, top - y0);
  const P = (b, e, y) => {
    const k = top - y;
    return [p.x + p.n[0] * b * (SIDE + k * 0.07) + p.d[0] * e * (1.25 + k * 0.1), y, p.z + p.n[1] * b * (SIDE + k * 0.07) + p.d[1] * e * (1.25 + k * 0.1)];
  };
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  if (detail === 0) return;
  for (const [b, e] of legs) {
    bar(out, P(b, e, y0), P(b, e, top), detail === 1 ? 1.1 : 0.7, detail === 1 ? 1.1 : 0.7, GREEN, { flat: detail === 1 });
    if (detail > 1) {
      const c = P(b, e, y0);
      frustum(out, { x: c[0], z: c[2], n: p.n, d: p.d }, [-0.9, 0.9], [-0.9, 0.9], ground - 2.5, [0.3, 0.3], y0, [0, 0], 'concrete', STONE_LIT);
    }
  }
  if (H < 2.5) return;
  const n = H > 15 ? 2 : 1;
  for (let i = 0; i < 4; i += detail === 1 ? 2 : 1) {
    const [u, v] = [legs[i], legs[(i + 1) % 4]];
    for (let k = 0; k < n; k++) {
      const [a, b] = [y0 + (H * k) / n + 0.3, y0 + (H * (k + 1)) / n - 0.2];
      bar(out, P(...u, a), P(...v, b), detail === 1 ? 0.7 : 0.4, 0.34, GREEN_LIT, { flat: true });
      if (detail === 3) bar(out, P(...v, a), P(...u, b), 0.4, 0.34, GREEN_LIT, { flat: true });
      if (detail > 1) bar(out, P(...u, b), P(...v, b), 0.45, 0.4, GREEN, { flat: true });
    }
  }
}
/** The two rusticated granite pillars beside De Lorimier. */
function pillars(out, s, detail) {
  const p = main(s),
    top = p.y - 6.75,
    y0 = groundAt(s) - 2.5;
  if (detail === 0) return;
  for (const b of [-SIDE, SIDE]) {
    const q = { ...p, x: p.x + p.n[0] * b, z: p.z + p.n[1] * b };
    if (detail < 3) { solid(out, q, box4(1.9, 1.9), box4(1.9, 1.9), y0, top, 'concrete', STONE_LIT, { side: STONE }); continue; }
    solid(out, q, box4(1.75, 1.75), box4(1.75, 1.75), y0, top - 0.7, 'concrete', STONE, { top: false });
    for (let y = y0 + 1.9; y + 0.8 < top - 0.7; y += 1) solid(out, q, box4(1.9, 1.9), box4(1.9, 1.9), y, y + 0.8, 'concrete', STONE_LIT);
    solid(out, q, box4(2.1, 2.1), box4(2.1, 2.1), top - 0.7, top, 'concrete', STONE_LIT);
  }
}
function supports(out, detail) {
  const deepAt = (s) => Math.max(...SPANS.filter(([a, b]) => Math.abs(a - s) < 1 || Math.abs(b - s) < 1).map((q) => q[2]));
  for (const s of WEST) (s === 207 ? pillars : steelTower)(out, s, detail);
  archPier(out, 683, detail, 8.6, [-1, 6.7]);
  archPier(out, 732, detail, 8.6, [1, 5.3]);
  archPier(out, 1322, detail, 11.5, [-1, 5.3]);
  for (const s of PEAKS) riverPier(out, s, detail);
  for (const s of new Set(SPANS.flatMap((q) => q.slice(0, 2)))) if (s > 1330 && ![1576, 1654, 2822].includes(s) && (detail || ![2443.5, 2524, 2612, 2714, 1874, 2024].includes(s))) wallPier(out, s, detail, deepAt(s));
}

// ---------------------------------------------------------------- the pavilion on the island
/** Its own frame: u along the bridge from the north-west corner, v to the south. */
const at2 = (u, v, y) => [-49.98 + u * 0.9831 + v * 0.1831, y, -0.49 - u * 0.1831 + v * 0.9831];
const turn2 = ([u, y, v]) => [u * 0.9831 + v * 0.1831, y, -u * 0.1831 + v * 0.9831];
const SQUARE = 42.9,
  LOWEST = 19;
/** One wall in the pavilion's frame, from `a` to `b` in plan; `put(t, y, k)` is a point on it, `k` metres proud. */
function wallOn(a, b, look) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return {
    l,
    dir: turn2([look[0], 0, look[1]]),
    put: (t, y, k = 0) => at2(a[0] + ((b[0] - a[0]) * t) / l + look[0] * k, a[1] + ((b[1] - a[1]) * t) / l + look[1] * k, y),
  };
}
const pane = (out, w, t0, t1, y0, y1, k, key, color) => face(out, key, [w.put(t0, y0, k), w.put(t1, y0, k), w.put(t1, y1, k), w.put(t0, y1, k)], w.dir, color);
/** A raised block on a wall. */
function raise(out, w, t0, t1, y0, y1, k, color) {
  pane(out, w, t0, t1, y0, y1, k, 'concrete', color);
  for (const [t, s] of [[t0, -1], [t1, 1]]) {
    const e = w.put(1, 0).map((v, i) => (v - w.put(0, 0)[i]) * s);
    face(out, 'concrete', [w.put(t, y0, 0), w.put(t, y0, k), w.put(t, y1, k), w.put(t, y1, 0)], e, color);
  }
  face(out, 'concrete', [w.put(t0, y1, 0), w.put(t1, y1, 0), w.put(t1, y1, k), w.put(t0, y1, k)], [0, 1, 0], color);
  face(out, 'concrete', [w.put(t0, y0, 0), w.put(t1, y0, 0), w.put(t1, y0, k), w.put(t0, y0, k)], [0, -1, 0], HALL_LOW);
}
function window(out, w, t0, t1, y0, y1, detail, [across, up]) {
  pane(out, w, t0, t1, y0, y1, 0.05, 'glass', PANE);
  if (detail < 3) return;
  const bar2 = (a, b, c, d) => pane(out, w, a, b, c, d, 0.1, 'paint', TOWER_CAP);
  for (let i = 1; i < across; i++) bar2(t0 + ((t1 - t0) * i) / across - 0.05, t0 + ((t1 - t0) * i) / across + 0.05, y0, y1);
  for (let i = 1; i < up; i++) bar2(t0, t1, y0 + ((y1 - y0) * i) / up - 0.05, y0 + ((y1 - y0) * i) / up + 0.05);
}
function pavilion(out, detail) {
  const [U0, U1, V0, V1, UL, UR] = [-7, 65, 0, 42, 0.2, 57.8];
  // The square on its roof, which the road crosses.
  const ring = detail === 0 ? [[U0, -4.8], [U1, -4.8], [U1, 47.2], [U0, 47.2]] : [[U0, 2.4], [UL, 2.4], [UL, V0], [UR, V0], [UR, 2.4], [U1, 2.4], [U1, 40.2], [UR, 40.2], [UR, V1], [UL, V1], [UL, 40.2], [U0, 40.2]];
  if (detail === 0) face(out, 'road', ring.map(([u, v]) => at2(u, v, SQUARE)), [0, 1, 0], ASPHALT);
  else for (const q of [[[U0, 2.4], [U1, 2.4], [U1, 40.2], [U0, 40.2]], [[UL, V0], [UR, V0], [UR, 2.4], [UL, 2.4]], [[UL, 40.2], [UR, 40.2], [UR, V1], [UL, V1]]]) face(out, 'road', q.map(([u, v]) => at2(u, v, SQUARE)), [0, 1, 0], ASPHALT);
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]],
      look = [Math.sign(b[1] - a[1]), Math.sign(a[0] - b[0])],
      w = wallOn(a, b, look);
    pane(out, w, 0, w.l, LOWEST, SQUARE, 0, 'concrete', HALL);
    if (detail === 0 || w.l < 5) continue;
    const long = w.l > 50;
    if (long) {
      // The two long fronts: three storeys of windows between piers, a cornice and a parapet with room for the ramps.
      const n = 11,
        gap = look[1] < 0 ? [11, 25] : [57.6 - 54, 57.6 - 41],
        bay = w.l / n;
      for (const [t0, t1] of [[0, gap[0]], [gap[1], w.l]]) {
        raise(out, w, t0, t1, SQUARE - 1.2, SQUARE + 1.15, 0.45, TOWER);
        pane(out, { ...w, dir: w.dir.map((v) => -v) }, t0, t1, SQUARE, SQUARE + 1.15, 0.01, 'concrete', TOWER);
      }
      raise(out, w, gap[0], gap[1], SQUARE - 1.2, SQUARE - 0.1, 0.45, TOWER);
      for (let k = 0; k <= n && detail > 1; k++) {
        const t = Math.min(w.l - 0.7, Math.max(0.7, bay * k));
        raise(out, w, t - 0.7, t + 0.7, LOWEST, SQUARE - 1.2, 0.35, TOWER);
      }
      for (let k = 0; k < n; k++) for (const [y0, y1] of [[37.6, 40.6], [32.6, 36], [27.6, 31]]) {
        if (detail === 1) { if (k % 2 === 0) pane(out, w, bay * k + 1, bay * (k + 1.6), y0, y1, 0.08, 'glass', PANE); continue; }
        window(out, w, bay * k + 1.35, bay * (k + 1) - 1.35, y0, y1, detail, [2, 3]);
      }
      if (detail > 1) raise(out, w, 0.01, w.l - 0.01, 25.6, 26.4, 0.4, HALL_LOW);
    } else if (w.l > 30) {
      // The ends, where the trusses of the bridge come in.
      raise(out, w, 0, w.l, 30.2, 31.2, 0.4, TOWER);
      for (const t of [2.2, 6, w.l - 6, w.l - 2.2]) for (const y of [25, 32.6, 37.2]) if (detail > 1) window(out, w, t - 0.9, t + 0.9, y, y + 3, detail, [2, 3]);
    }
  }
  for (const [u, su] of [[U0, -1], [UR, 1]]) for (const [v, sv] of [[-4.8, -1], [40.2, 1]]) corner(out, u, v, su, sv, detail);
}
/** A corner tower: tall latticed windows above the road, round reliefs with blue and gold mosaic, and a stepped top. */
function corner(out, u0, v0, su, sv, detail) {
  const [u1, v1] = [u0 + 7.2, v0 + 7];
  const walls = [[[u0, v0], [u1, v0], [0, -1]], [[u1, v0], [u1, v1], [1, 0]], [[u1, v1], [u0, v1], [0, 1]], [[u0, v1], [u0, v0], [-1, 0]]];
  const cover = (k, y, color) => face(out, 'concrete', [[u0 - k, v0 - k], [u1 + k, v0 - k], [u1 + k, v1 + k], [u0 - k, v1 + k]].map(([u, v]) => at2(u, v, y)), [0, 1, 0], color);
  for (const [a, b, look] of walls) {
    const w = wallOn(a, b, look),
      l = w.l,
      free = look[0] * su + look[1] * sv > 0;
    pane(out, w, 0, l, free ? LOWEST : detail ? 40 : SQUARE, 53, 0, 'concrete', TOWER);
    if (detail === 0) continue;
    pane(out, w, detail > 1 ? 1.9 : 1.6, l - (detail > 1 ? 1.9 : 1.6), 44.6, 50.2, 0.05, 'glass', PANE);
    if (free) pane(out, w, 2.2, l - 2.2, 31.5, 40, 0.05, 'glass', PANE);
    if (detail < 2) continue;
    // Piers at the corners, sills and the belt at the level of the road.
    for (const t of [[0, 1.3], [l - 1.3, l]]) raise(out, w, ...t, free ? 27 : 43, 52, 0.22, TOWER_CAP);
    raise(out, w, 1.3, l - 1.3, 50.4, 50.7, 0.16, TOWER_CAP);
    raise(out, w, 1.3, l - 1.3, 44, 44.5, 0.22, TOWER_CAP);
    if (free) {
      raise(out, w, -0.3, l + 0.3, 41.8, 42.9, 0.42, TOWER_CAP);
      raise(out, w, -0.3, l + 0.3, 26, 27, 0.42, HALL_LOW);
    }
    if (detail < 3) continue;
    const lattice = (t0, t1, y0, y1, nt, ny) => {
      for (let i = 1; i < nt; i++) pane(out, w, t0 + ((t1 - t0) * i) / nt - 0.07, t0 + ((t1 - t0) * i) / nt + 0.07, y0, y1, 0.12, 'paint', TOWER_CAP);
      for (let i = 1; i < ny; i++) pane(out, w, t0, t1, y0 + ((y1 - y0) * i) / ny - 0.07, y0 + ((y1 - y0) * i) / ny + 0.07, 0.12, 'paint', TOWER_CAP);
    };
    lattice(1.9, l - 1.9, 44.6, 50.2, 4, 7);
    if (free) lattice(2.2, l - 2.2, 31.5, 40, 3, 9);
    // The relief above the window: a blue disc with a gold star.
    const disc = (r, k, n, color, first = 0, inner = r) => face(out, 'paint', Array.from({ length: n }, (_, i) => { const t = first + (2 * Math.PI * i) / n, q = i % 2 ? inner : r; return w.put(l / 2 + q * Math.cos(t), 51.75 + q * Math.sin(t), k); }), w.dir, color);
    disc(0.95, 0.1, 14, GOLD);
    disc(0.8, 0.14, 14, BLUE);
    disc(0.42, 0.18, 6, GOLD);
  }
  if (detail < 2) return cover(0, 53, TOWER_CAP);
  const slab = (k, y0, y1, color) => {
    for (const [a, b, look] of [[[u0 - k, v0 - k], [u1 + k, v0 - k], [0, -1]], [[u1 + k, v0 - k], [u1 + k, v1 + k], [1, 0]], [[u1 + k, v1 + k], [u0 - k, v1 + k], [0, 1]], [[u0 - k, v1 + k], [u0 - k, v0 - k], [-1, 0]]]) { const w = wallOn(a, b, look); pane(out, w, 0, w.l, y0, y1, 0, 'concrete', color); }
    cover(k, y1, color);
    face(out, 'concrete', [[u0 - k, v0 - k], [u1 + k, v0 - k], [u1 + k, v1 + k], [u0 - k, v1 + k]].map(([u, v]) => at2(u, v, y0)), [0, -1, 0], HALL_LOW);
  };
  slab(0.5, 52.6, 53.2, TOWER_CAP);
  slab(-0.6, 53.2, 54, TOWER);
}

// ---------------------------------------------------------------- the ramps to the island
function ramp(out, { line, walls, piers }, detail) {
  const nodes = nodesOf(line),
    end = nodes.at(-1).s,
    solidFrom = nodes.reduce((best, p) => (Math.abs(p.s - (end - walls)) < Math.abs(best - (end - walls)) ? p.s : best), 0),
    ps = along(nodes, detail === 3 ? 16 : 1e6, [3, 1.2, 0.3, 0.08][detail], [solidFrom]);
  const w = (p) => p.h;
  strip(out, ps, [(p) => -p.h, 0], [w, 0], [0, 1], 'road', ASPHALT);
  const [up, down] = [ps.filter((p) => p.s <= solidFrom + 0.01), ps.filter((p) => p.s >= solidFrom - 0.01)];
  strip(out, up, [(p) => -p.h, -1.5], [w, -1.5], [0, -1], 'concrete', SOFFIT);
  for (const s of [-1, 1]) {
    const e = (p) => s * p.h;
    strip(out, up, [e, -1.5], [e, 0.9], [s, 0], 'concrete', FASCIA);
    strip(out, down, [e, -9], [e, 0.9], [s, 0], 'concrete', FASCIA);
    if (detail < 2) { strip(out, ps, [e, 0], [e, 0.9], [-s, 0], 'concrete', BARRIER); continue; }
    strip(out, ps, [(p) => s * (p.h - 0.35), 0], [(p) => s * (p.h - 0.35), 0.9], [-s, 0], 'concrete', BARRIER);
    strip(out, ps, [(p) => s * (p.h - 0.35), 0.9], [e, 0.9], [0, 1], 'concrete', BARRIER);
  }
  cap(out, down[0], -1, (p) => -p.h, w, -9, 0, 'concrete', FASCIA);
  cap(out, ps.at(-1), 1, (p) => -p.h, w, -5, 0, 'concrete', FASCIA);
  if (detail === 0) return;
  for (const s of piers) {
    const p = pointAt(nodes, s);
    for (const b of [-3, 3]) frustum(out, { ...p, x: p.x + p.n[0] * b, z: p.z + p.n[1] * b }, [-0.6, 0.6], [-0.6, 0.6], line[0][1] > 20 ? 24 : 16, [0, 0], p.y - 1.45, [0, 0], 'concrete', PIER_GRAY, { top: false });
    if (detail > 1) frustum(out, p, [-4.4, 4.4], [-0.75, 0.75], p.y - 2.7, [0, 0], p.y - 1.45, [0, 0], 'concrete', PIER_GRAY_CAP, { top: false });
  }
}

function build(out, detail) {
  deck(out, detail);
  for (const span of SPANS) underTruss(out, span, detail);
  cantilever(out, detail);
  seaway(out, detail);
  supports(out, detail);
  pavilion(out, detail);
  for (const r of Object.values(RAMPS)) ramp(out, r, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const OVER = ['paint', 'glass'];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over: OVER });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over: OVER });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over: OVER });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over: OVER });
