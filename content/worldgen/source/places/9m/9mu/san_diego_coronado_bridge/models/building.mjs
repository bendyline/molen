/**
 * San Diego-Coronado Bridge (Robert Mosher; opened 3 August 1969), which carries State Route 75 over San
 * Diego Bay: a steel girder bridge 11,179 ft (3,407 m) long that rises at 4.67 %, turns through about 80
 * degrees and crosses the shipping channel on three box-girder spans of 660, 660 and 560 ft. Its piers are
 * pale concrete, each with a round "mission" arch between two battered legs; its girders are Coronado blue.
 *
 * Frame (footprint.json): origin at (-117.1535, 32.6893), +X to San Diego (32.6 degrees north of east), +Z
 * to the south-east, Y above sea level. MAIN is the middle of the road from the toll plaza's embankment to
 * the interchange in Barrio Logan, by distance; RAMPS are the interchange's decks. Heights come from the
 * 2014 lidar survey; the last metres of each deck come down to the World's ground, where the mapped road goes on.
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
};

const PIER = rgb('c4bcac'),
  PIER_SIDE = rgb('b5ad9d'),
  PIER_IN = rgb('a39c8e'),
  FOOT = rgb('b0a99b'),
  WET = rgb('6f6a5e'),
  FENDER = rgb('3f3c38'),
  FENDER_TOP = rgb('8d8778');
const BLUE = rgb('2f86bb'),
  BLUE_LOW = rgb('27739f'),
  BLUE_RIB = rgb('3a93c6'),
  BARRIER = rgb('cdc9be'),
  FASCIA = rgb('bdb8ac'),
  SOFFIT = rgb('a8a397'),
  LAMP = rgb('b4b9ba');
const ROAD = rgb('a09c92'),
  ASPHALT = rgb('5b5c5f'),
  WHITE = rgb('eceae0'),
  YELLOW = rgb('d9b23c');

// ---------------------------------------------------------------- the lines of the decks
/** The bridge's middle: [distance, x, z, height of the road, half width]. */
export const MAIN = [
  [-95, -904.8, -572.3, 15.35, 15], [-80, -900.3, -558.2, 16.25, 13.8], [-68, -896.7, -546.7, 16.6, 13], [-40, -888.4, -520.2, 16.3, 11.2],
  [-20, -883.5, -500.6, 15.9, 10.6], [0, -878.8, -481.2, 15.85, 10.4], [40, -866.6, -443.1, 17.75, 10.4], [80, -854.6, -404.8, 19.65, 10.4],
  [120, -842.6, -366.7, 21.62, 10.4], [160, -830.5, -328.6, 23.52, 10.4], [200, -817, -290.8, 25.42, 10.4], [240, -800.9, -254.2, 27.32, 10.4],
  [280, -781.6, -219.2, 29.2, 10.4], [320, -760.8, -184.9, 31.08, 10.4], [360, -737.7, -152.3, 33, 10.4], [400, -711.4, -122.2, 34.88, 10.4],
  [440, -683.5, -93.6, 36.74, 10.4], [480, -653.2, -67.5, 38.58, 10.4], [520, -621.1, -43.6, 40.44, 10.4], [560, -587.6, -21.9, 42.28, 10.4],
  [600, -552.5, -2.8, 44.12, 10.4], [640, -516, 13.7, 45.98, 10.4], [680, -478.5, 27.5, 47.84, 10.4], [720, -439.9, 38.3, 49.7, 10.4],
  [760, -400.8, 46.7, 51.56, 10.4], [800, -361.1, 51.7, 53.42, 10.4], [840, -321.2, 54, 55.28, 10.4], [880, -281.2, 53.5, 57.14, 10.4],
  [920, -241.4, 49.9, 59, 10.4], [960, -201.7, 43.8, 60.86, 10.4], [1000, -162.8, 34.5, 62.72, 10.4], [1040, -124.5, 22.9, 64.6, 10.4],
  [1080, -86.4, 10.8, 66.48, 10.4], [1127, -41.7, -4.1, 68.53, 10.4], [1165, -5.5, -15.8, 70.02, 10.4], [1200, 27.8, -26.6, 71.25, 10.4],
  [1240, 65.9, -38.9, 72.48, 10.4], [1280, 104, -51.3, 73.5, 10.4], [1327, 148.7, -65.8, 74.42, 10.4], [1360, 180.1, -76, 74.83, 10.4],
  [1400, 218.3, -88.4, 75.08, 10.4], [1440, 256.3, -100.7, 75.08, 10.4], [1480, 294.4, -113.1, 74.85, 10.4], [1529, 341.1, -128.2, 74.25, 10.4],
  [1560, 370.6, -137.9, 73.72, 10.4], [1600, 408.7, -150.2, 72.83, 10.4], [1640, 446.7, -162.5, 71.72, 10.4], [1698, 502, -180.4, 69.72, 10.4],
  [1750, 551.5, -196.5, 67.43, 10.4], [1800, 599.2, -211.9, 65.1, 10.4], [1900, 694.3, -242.8, 60.44, 10.4], [2000, 789.6, -273.4, 55.78, 10.4],
  [2100, 885, -304.1, 51.12, 10.4], [2200, 980.2, -335.1, 46.46, 10.4], [2280, 1056.2, -360, 42.73, 10.4], [2300, 1075.2, -366.2, 41.8, 11.1],
  [2350, 1122.7, -382.3, 39.47, 12.8], [2405, 1174.8, -399.8, 36.91, 14.75],
].map(([s, x, z, y, h]) => ({ s, x, z, y, h }));
const END = [0.3183, 0.948];
/**
 * The interchange: [x, z, height, half width], the columns under each deck, and `n0`, the direction across
 * its first end where that end lies on the cut of a wider deck (`n1`: the same for its last end). The last
 * `ground` stretches of a ramp stand on walls: there it has reached its embankment, and ends on the mapped road.
 */
export const RAMPS = {
  north: { n0: END, n1: [0.358, 0.934], twin: true,
    line: [[1172.46, -406.83, 36.91, 7.4], [1194.92, -413.65, 35.7, 8.2], [1234.96, -427.2, 33.8, 10], [1263.98, -438.24, 32.3, 11.4], [1292, -449.58, 31, 12.6], [1321.03, -460.81, 29.5, 13.8], [1346.05, -470.65, 28.1, 15], [1361.06, -476.37, 27.3, 15.7]],
    piers: [[1203.4, -416.6], [1232.9, -426.5], [1261.9, -437.4], [1293.5, -450.2], [1322.4, -461.3], [1351.4, -472.7]] },
  south: { n0: END, n1: [0.296, 0.955], twin: true,
    line: [[1177.16, -392.79, 36.91, 7.35], [1194.84, -396.92, 35.9, 7.6], [1228.69, -405.64, 34.6, 8.4], [1257.49, -414.13, 33.5, 9.3], [1285.43, -424.85, 32.8, 10.2], [1311.41, -433.18, 32.4, 10.6], [1340.41, -442.01, 32.4, 10.9], [1365.67, -449.83, 32.6, 10.75]],
    piers: [[1204.1, -398.8], [1234.3, -406.2], [1264.1, -415], [1288.9, -424.1], [1318.6, -433.3], [1348.2, -442.5]] },
  west: { n0: [0.358, 0.934], n1: [0.35, 0.938],
    line: [[1362.6, -472.4, 27.3, 11.4], [1383.1, -479.5, 26.8, 8.9], [1404.1, -487.4, 26.3, 7.4], [1426.1, -495.6, 26, 11.2]],
    piers: [[1391.2, -482.5], [1420.2, -493.4]] },
  five_south: { n0: [0.35, 0.938], ground: 2,
    line: [[1428.1, -490.4, 26, 5.6], [1455.9, -500, 26.4, 5.4], [1485.6, -503.4, 26.9, 5.4], [1514, -504, 27.71, 5.6], [1542.8, -499.4, 28.99, 5.6], [1570.1, -489.2, 29.72, 5.6], [1595.6, -475.2, 30.18, 5.6], [1618.6, -457.4, 30.16, 5.6], [1638.6, -436.2, 29.96, 5.6], [1654.3, -411.6, 29.23, 5.6], [1665.1, -384.7, 27.95, 5.6], [1674.1, -356.9, 26.45, 5.6], [1682.7, -329.1, 24.2, 5.6], [1691.2, -301.2, 22.25, 5.6]],
    piers: [[1458.2, -497.9], [1493.6, -499.3], [1524.5, -496.2], [1554.4, -488.7], [1575.9, -479.3], [1603.1, -461.8], [1629.9, -436.4], [1648.7, -409.8], [1666, -382], [1674.5, -355.5]] },
  from_north: { n0: [0.35, 0.938], ground: 1,
    line: [[1424.2, -500.9, 26, 5.6], [1445.5, -519.4, 25.96, 5.4], [1463.8, -538.2, 25.76, 5.4], [1478.7, -559.9, 25.52, 5.4], [1490.5, -583.3, 25.09, 5.4], [1498.1, -608.5, 24.68, 5.4], [1502.2, -634.4, 24.34, 5.4], [1500.6, -660.7, 23.4, 5.4], [1496.2, -686.4, 22.6, 5.4], [1490.3, -711.8, 21.65, 5.4], [1485.1, -737.2, 20.5, 5.4]],
    piers: [[1448.4, -520.2], [1469, -543.2], [1484.8, -569.9], [1494.6, -599.1], [1498.5, -622], [1498.5, -651], [1496, -673], [1491, -707]] },
  street: { n0: [0.358, 0.934], ground: 2,
    line: [[1357, -487, 27.3, 4.3], [1375.6, -494.4, 25.35, 4.3], [1393.9, -503.1, 24.03, 4.3], [1410.5, -514.6, 22.82, 4.3], [1424.3, -529.2, 21.44, 4.3], [1435.6, -546.1, 20.19, 4.3], [1444.5, -564.2, 18.94, 4.3], [1450.3, -583.7, 17.75, 4.3], [1452.8, -603.8, 16.92, 4.3]],
    piers: [[1386.4, -496.6], [1412.1, -513.8], [1432.2, -537.1], [1442.7, -554.3]] },
  south_bound: { n0: [0.296, 0.955], n1: [-0.263, 0.965],
    line: [[1367.2, -444.6, 32.6, 5.4], [1395.8, -452.3, 32.02, 5.6], [1425.5, -456.5, 31.63, 5.6], [1455.5, -456.4, 30.96, 5.6], [1475.6, -452.6, 30.4, 8], [1493.2, -446.9, 29.6, 10]],
    piers: [[1411.9, -450.1], [1442.7, -452.3], [1473.3, -448.5]] },
  south_five: { n0: [-0.263, 0.965], ground: 2,
    line: [[1494.4, -451.4, 29.6, 5.4], [1516.6, -444.5, 28.61, 5.3], [1535.9, -435.5, 27.53, 5.3], [1553.6, -423.5, 26.15, 5.3], [1569.4, -409.1, 24.67, 5.3], [1583.4, -393, 23, 5.3], [1594.2, -374.5, 21.52, 5.3]],
    piers: [[1522.5, -437.1], [1549.8, -422.7], [1562, -416.5]] },
  south_street: { n0: [-0.263, 0.965], ground: 2,
    line: [[1491.8, -441.8, 29.6, 4.6], [1505.7, -429.5, 26.96, 4.2], [1514.7, -420.8, 26.1, 4.2], [1522.4, -410.7, 25.14, 4.2], [1526.5, -399, 23.99, 4.2], [1527.7, -386.5, 22.75, 4.2], [1527.9, -373.9, 21.52, 4.2]],
    piers: [[1514.4, -418.8], [1523.1, -405.7]] },
  north_five: { n0: [0.296, 0.955], ground: 1,
    line: [[1364.05, -454.9, 32.6, 5.4], [1398.6, -467.5, 33.5, 5.4], [1438.9, -482.7, 34.71, 5.4], [1466.7, -494.5, 35.62, 5.4], [1492.5, -510.3, 36.13, 5.4], [1515.6, -529.9, 36.31, 5.4], [1535.5, -552.5, 36.18, 5.4], [1550.9, -578.5, 35.88, 5.4], [1561.5, -606.7, 35.02, 5.4], [1568.3, -636.1, 33.94, 5.4], [1570.1, -666.3, 32.49, 5.4], [1567.1, -696.4, 30.77, 5.4], [1559.4, -725.6, 28.93, 5.4], [1548.5, -753.8, 26.88, 5.4], [1537.6, -782.1, 24.92, 5.4], [1526.7, -810.3, 23.35, 5.4], [1515.7, -838.6, 21.75, 5.4]],
    piers: [[1393.7, -464.2], [1423.1, -474.2], [1452.3, -484.4], [1490.8, -506.8], [1514.3, -527], [1534.3, -550.5], [1546.9, -570.3], [1559, -598.8], [1568.3, -642.4], [1569.3, -673.3], [1565, -703.9], [1556.2, -733.7], [1545, -762.6], [1531.4, -797.2], [1520.5, -826]] },
};
/** Piers of the bridge by distance: the first stands on the Coronado shore, those after 1861 in San Diego. */
const PIERS = [50, 100, 167, 233, 300, 366, 433, 499, 566, 632, 699, 765, 832, 900, 967, 1040, 1127, 1327, 1529, 1698, 1785, 1861, 1930, 1998, 2070, 2140, 2184, 2231, 2274, 2340];
const BOX = [1127, 1698],
  CHANNEL = [1127, 1327, 1529, 1698];

const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const move = (p, d, k) => p.map((v, i) => v + d[i] * k);
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  fan(out, key, dot(n, dir) < 0 ? [...points].reverse() : points, color);
}
/** A straight member drawn with `sides` faces. */
function rod(out, key, a, b, r, sides, color) {
  const d = unit(sub(b, a)),
    s = unit(cross(d, Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])),
    v = cross(d, s);
  const ring = (p) => Array.from({ length: sides }, (_, k) => {
    const t = (2 * Math.PI * (k + 0.5)) / sides;
    return move(move(p, s, r * Math.cos(t)), v, r * Math.sin(t));
  });
  const [A, B] = [ring(a), ring(b)];
  for (let k = 0; k < sides; k++) {
    const m = (k + 1) % sides,
      t = (2 * Math.PI * (k + 1)) / sides;
    face(out, key, [A[k], A[m], B[m], B[k]], move(s.map((q) => q * Math.cos(t)), v, Math.sin(t)), color);
  }
}

/** Points along a line, at most `step` metres apart: middle, height, half width, distance and the unit vector to its +Z side. */
export function along(nodes, step, n0, n1) {
  const out = [];
  const spline = (i, t, c) => {
    const [a, b, d, e] = [nodes[Math.max(i - 1, 0)], nodes[i], nodes[i + 1], nodes[Math.min(i + 2, nodes.length - 1)]].map((p) => p[c]);
    return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
  };
  for (let i = 0; i + 1 < nodes.length; i++) {
    const [a, b] = [nodes[i], nodes[i + 1]],
      n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / step - 0.2)),
      mix = (c, k) => a[c] + ((b[c] - a[c]) * k) / n;
    for (let k = 0; k < n; k++) out.push({ x: spline(i, k / n, 'x'), z: spline(i, k / n, 'z'), y: mix('y', k), h: mix('h', k), s: mix('s', k) });
  }
  out.push({ ...nodes.at(-1) });
  return out.map((p, i) => {
    const [a, b] = [out[Math.max(i - 1, 0)], out[Math.min(i + 1, out.length - 1)]],
      l = Math.hypot(b.x - a.x, b.z - a.z);
    return { ...p, n: i === 0 && n0 ? n0 : i === out.length - 1 && n1 ? n1 : [-(b.z - a.z) / l, (b.x - a.x) / l] };
  });
}
/** A ramp's points as nodes with distances. */
export const nodesOf = (line) => {
  let s = 0;
  return line.map(([x, z, y, h], i) => {
    if (i) s += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]);
    return { x, z, y, h, s };
  });
};
const thin = (nodes, every, keep = []) => nodes.filter((p, i) => i % every === 0 || i === nodes.length - 1 || keep.includes(p.s));
const at = (p, b, y) => [p.x + p.n[0] * b, p.y + y, p.z + p.n[1] * b];

/** Long faces that follow a deck: upright ones, level ones and the closing faces of its ends. */
function sweep(out, ps) {
  const val = (f, p) => (typeof f === 'function' ? f(p.h) : f);
  const side = (f, y0, y1, dir, key, color) => {
    for (let i = 1; i < ps.length; i++) {
      const [p, q] = [ps[i - 1], ps[i]];
      face(out, key, [at(p, val(f, p), y0), at(q, val(f, q), y0), at(q, val(f, q), y1), at(p, val(f, p), y1)], [p.n[0] * dir, 0, p.n[1] * dir], color);
    }
  };
  const level = (f, g, y, up, key, color) => {
    for (let i = 1; i < ps.length; i++) {
      const [p, q] = [ps[i - 1], ps[i]];
      face(out, key, [at(p, val(f, p), y), at(q, val(f, q), y), at(q, val(g, q), y), at(p, val(g, p), y)], [0, up, 0], color);
    }
  };
  /** The face across an end: 0 the first, 1 the last. */
  const cap = (end, f, g, y0, y1, key, color) => {
    const p = end ? ps.at(-1) : ps[0],
      d = end ? 1 : -1;
    face(out, key, [at(p, val(f, p), y0), at(p, val(g, p), y0), at(p, val(g, p), y1), at(p, val(f, p), y1)], [d * p.n[1], 0, -d * p.n[0]], color);
  };
  /** A long wall or beam from `a` to `b` across, with closed ends. */
  const beam = (a, b, y0, y1, key, color, { top = true, bottom = false, ends = [true, true] } = {}) => {
    side(a, y0, y1, -1, key, color);
    side(b, y0, y1, 1, key, color);
    if (top) level(a, b, y1, 1, key, color);
    if (bottom) level(a, b, y0, -1, key, color);
    ends.forEach((e, i) => e && cap(i, a, b, y0, y1, key, color));
  };
  return { side, level, cap, beam };
}
/** Dashes between lanes at `across`, one to every `gap` metres. */
function dashes(out, ps, across, gap) {
  let next = 6;
  for (let i = 1; i < ps.length; i++) {
    const [p, q] = [ps[i - 1], ps[i]],
      l = q.s - p.s;
    while (next + 4 < q.s - ps[0].s) {
      const t = (next + ps[0].s - p.s) / l,
        u = t + 3.7 / l;
      const mix = (k, e) => at(p, across(p.h) + e, 0.09).map((v, c) => v + (at(q, across(q.h) + e, 0.09)[c] - v) * k);
      if (t >= 0) face(out, 'paint', [mix(t, -0.09), mix(u, -0.09), mix(u, 0.09), mix(t, 0.09)], [0, 1, 0], WHITE);
      next += gap;
    }
  }
}

// ---------------------------------------------------------------- the bridge
const APPROACH = -5,
  DEEP = -8.9,
  WEBS = [-7.9, -2.63, 2.63, 7.9],
  HALF_BOX = 5.4,
  LANES = [-9, -5.4, 1.8, 5.4, 9];
function mainLine(detail) {
  if (detail === 0) return along(MAIN.filter((p) => [-95, -68, 0, 240, 440, 640, 840, 1127, 1400, 1698, 2280, 2405].includes(p.s)), 1e6, null, END);
  if (detail === 1) return along(MAIN.filter((p) => p.s < 1100 ? p.s % 80 === 0 && p.s > -80 || p.s === -68 || p.s === -95 : [1127, 1240, 1400, 1560, 1698, 1800, 2280, 2405].includes(p.s)), 1e6, null, END);
  return along(MAIN, detail === 2 ? 42 : 21, null, END);
}
const between = (ps, a, b) => ps.filter((p) => p.s >= a - 0.01 && p.s <= b + 0.01);

function deck(out, detail) {
  const ps = mainLine(detail);
  const spans = [[-95, 0, 'solid'], [0, BOX[0], 'girders'], [BOX[0], BOX[1], 'box'], [BOX[1], 2405, 'girders']];
  for (const [a, b, kind] of spans) {
    const part = between(ps, a, b),
      { side, level, cap } = sweep(out, part),
      wide = (h) => h,
      left = (h) => -h;
    level(left, wide, 0, 1, 'road', kind === 'box' ? ASPHALT : ROAD);
    if (kind === 'solid') {
      // The end of the toll plaza's embankment, walled to the ground.
      for (const [f, d] of [[left, -1], [wide, 1]]) side(f, -13, 0, d, 'concrete', FASCIA);
      cap(1, left, wide, -14, 0, 'concrete', FASCIA);
      cap(0, left, wide, -11, 0, 'concrete', FASCIA);
      continue;
    }
    if (detail === 0) {
      const d = kind === 'box' ? DEEP : APPROACH;
      for (const s of [-1, 1]) side((h) => s * (h - 0.6), d, 0, s, 'steel', BLUE);
      level((h) => 0.6 - h, (h) => h - 0.6, d, -1, 'steel', BLUE_LOW);
      if (kind === 'box') for (const e of [0, 1]) cap(e, (h) => 0.6 - h, (h) => h - 0.6, d, 0, 'steel', BLUE);
      if (b === 2405) cap(1, (h) => 0.6 - h, (h) => h - 0.6, d, 0, 'steel', BLUE);
      continue;
    }
    const slab = kind === 'box' ? ['steel', BLUE] : ['concrete', FASCIA];
    for (const [f, d] of [[left, -1], [wide, 1]]) side(f, -0.6, 0, d, ...slab);
    level(left, wide, -0.6, -1, kind === 'box' ? 'steel' : 'concrete', kind === 'box' ? BLUE_LOW : SOFFIT);
    if (b === 2405) cap(1, left, wide, -0.6, 0, 'concrete', FASCIA);
    if (kind === 'box') {
      for (const s of [-1, 1]) side(s * HALF_BOX, DEEP, -0.6, s, 'steel', BLUE);
      level(-HALF_BOX, HALF_BOX, DEEP, -1, 'steel', BLUE_LOW);
      for (const e of [0, 1]) cap(e, -HALF_BOX, HALF_BOX, DEEP, -0.6, 'steel', BLUE);
      if (detail > 1) for (const s of [-1, 1]) for (const y of detail === 3 ? [-3.2, -5.6] : [-3.6]) {
        const [f, g] = [s * HALF_BOX, s * (HALF_BOX + 0.22)];
        side(g, y - 0.18, y + 0.18, s, 'steel', BLUE_RIB);
        level(Math.min(f, g), Math.max(f, g), y + 0.18, 1, 'steel', BLUE_RIB);
        level(Math.min(f, g), Math.max(f, g), y - 0.18, -1, 'steel', BLUE_LOW);
      }
    } else if (detail === 1) {
      for (const s of [-1, 1]) side(s * 7.9, APPROACH, -0.6, s, 'steel', BLUE);
      level(-7.9, 7.9, APPROACH, -1, 'steel', BLUE_LOW);
      if (b === 2405) cap(1, -7.9, 7.9, APPROACH, -0.6, 'steel', BLUE);
    } else {
      const { beam } = sweep(out, part);
      for (const w of WEBS) {
        beam(w - 0.2, w + 0.2, APPROACH, -0.6, 'steel', BLUE, { top: false, bottom: true });
        if (detail === 3) beam(w - 0.42, w + 0.42, APPROACH - 0.06, APPROACH + 0.1, 'steel', BLUE_RIB, { bottom: true, ends: [false, false] });
      }
    }
  }
  rails(out, ps, detail);
  if (detail > 1) under(out, detail);
  if (detail > 1) lamps(out, along(MAIN, 5), 25, detail);
}
/** Barriers along both edges and the movable one between the lanes, and the paint. */
function rails(out, ps, detail) {
  if (detail === 0) return;
  const { beam } = sweep(out, ps);
  for (const s of [-1, 1]) {
    const [a, b] = [(h) => s * h, (h) => s * (h - 0.42)];
    beam(s < 0 ? a : b, s < 0 ? b : a, 0, 0.88, 'concrete', BARRIER);
  }
  if (detail < 2) return;
  beam(-1.98, -1.62, 0, 0.85, 'concrete', BARRIER);
  const body = between(ps, 0, 2300);
  const lines = sweep(out, body);
  lines.level(-9.09, -8.91, 0.09, 1, 'paint', WHITE);
  lines.level(8.91, 9.09, 0.09, 1, 'paint', WHITE);
  if (detail === 3) for (const l of LANES.slice(1, 4)) dashes(out, body, () => l, 14.6);
}
/** Cross frames between the approach girders, stiffeners on their outer faces, and brackets under the box girder's wings. */
function under(out, detail) {
  const step = detail === 3 ? 6.7 : 20;
  const fine = along(MAIN, 6.7);
  let next = 4;
  for (const p of fine) {
    if (p.s < next || p.s > 2398) continue;
    next = p.s + step - 0.5;
    const d = [p.n[1], -p.n[0]],
      up = (b, y, e = 0) => [p.x + p.n[0] * b + d[0] * e, p.y + y, p.z + p.n[1] * b + d[1] * e];
    const inBox = p.s > BOX[0] && p.s < BOX[1];
    for (const s of [-1, 1]) {
      // A bracket (box) or a stiffener (girder), with its two faces and its outer edge.
      const shape = inBox ? [[HALF_BOX, -0.6], [HALF_BOX, -3], [10, -1], [10, -0.6]] : [[8.08, -0.7], [8.08, APPROACH + 0.1], [8.42, APPROACH + 0.1], [8.42, -0.7]];
      const t = 0.14;
      for (const e of [-1, 1]) face(out, 'steel', shape.map(([b, y]) => up(s * b, y, e * t)), [e * d[0], 0, e * d[1]], BLUE_RIB);
      const [q, r] = inBox ? [shape[1], shape[2]] : [shape[2], shape[3]];
      face(out, 'steel', [up(s * q[0], q[1], -t), up(s * q[0], q[1], t), up(s * r[0], r[1], t), up(s * r[0], r[1], -t)], inBox ? [0, -1, 0] : [s * p.n[0], 0, s * p.n[1]], BLUE_RIB);
    }
    if (inBox || detail < 3 || p.s > 2300) continue;
    for (let g = 1; g < WEBS.length; g++) {
      const [a, b] = [WEBS[g - 1] + 0.2, WEBS[g] - 0.2];
      rod(out, 'steel', up(a, -1), up(b, APPROACH + 0.4), 0.13, 3, BLUE_RIB);
      rod(out, 'steel', up(a, APPROACH + 0.4), up(b, -1), 0.13, 3, BLUE_RIB);
    }
  }
}
function lamps(out, fine, first, detail) {
  let next = first,
    k = 0;
  for (const p of fine) {
    if (p.s < next || p.s > fine.at(-1).s - 8) continue;
    next = p.s + (detail === 3 ? 48 : 96);
    const s = k++ % 2 ? 1 : -1;
    const [foot, top, arm] = [at(p, s * (p.h - 0.21), 0.85), at(p, s * (p.h - 0.35), 9.6), at(p, s * (p.h - 2.9), 10.4)];
    rod(out, 'steel', foot, top, 0.12, 4, LAMP);
    rod(out, 'steel', top, arm, 0.1, 3, LAMP);
    if (detail === 3) rod(out, 'steel', arm, at(p, s * (p.h - 3.7), 10.4), 0.2, 4, LAMP);
  }
}

// ---------------------------------------------------------------- the piers
/** Half width of the pier outside and of its arch, by depth below the girders. */
const HEAD = {
  3: [[0, 9.2, 0], [1.9, 9.2, 0], [2.3, 7.9, 0], [2.8, 6.95, 0], [2.92, 6.75, 0.8], [3.35, 6.2, 1.55], [3.95, 5.65, 2], [4.9, 5.15, 2.2]],
  2: [[0, 9.2, 0], [1.9, 9.2, 0], [2.8, 6.95, 0], [3.4, 6.15, 1.6], [4.9, 5.15, 2.2]],
  1: [[0, 9.2, 0], [1.9, 9.2, 0], [3.4, 5.9, 0], [4.9, 5.15, 2.2]],
  0: [[0, 7, 0], [4.4, 5.15, 2.2]],
};
function pier(out, s, detail, fine) {
  const p = fine.reduce((best, q) => (Math.abs(q.s - s) < Math.abs(best.s - s) ? q : best)),
    channel = CHANNEL.includes(s),
    water = s > 60 && s < 1900,
    d = [p.n[1], -p.n[0]];
  const top = p.y + (s >= BOX[0] && s <= BOX[1] ? DEEP : APPROACH) - 0.35,
    foot = water && detail > 0 ? 4 : -1.4,
    grow = p.h > 10.5 ? p.h - 10.4 : 0;
  const put = (b, y, e) => [p.x + p.n[0] * b + d[0] * e, y, p.z + p.n[1] * b + d[1] * e];
  const across = (k) => [k * p.n[0], 0, k * p.n[1]],
    lengthways = (k) => [k * d[0], 0, k * d[1]];
  const slab = (hb, he, y0, y1, color, bottom = false) => {
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [i * hb, j * he]);
    const top4 = c.map(([b, e]) => put(b, y1, e)),
      low4 = c.map(([b, e]) => put(b, y0, e));
    face(out, 'concrete', top4, [0, 1, 0], color);
    if (bottom) face(out, 'concrete', low4, [0, -1, 0], color);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      face(out, 'concrete', [low4[i], low4[j], top4[j], top4[i]], i % 2 ? across(i === 1 ? 1 : -1) : lengthways(i === 0 ? -1 : 1), color);
    }
  };
  const H = top - foot,
    deep0 = channel ? 2.75 : 2.25;
  const rows = HEAD[detail].filter(([k]) => k < H - 0.5).map(([k, o, i]) => [k, o + grow, i]);
  const last = rows.at(-1);
  // Below the arch the legs lean outward, 1 in 18 on the outside and a little less inside.
  rows.push([H, last[1] + (H - last[0]) / 18, last[2] ? last[2] + (H - last[0]) / 21 : 0]);
  const deep = (k) => deep0 + k / 60;
  face(out, 'concrete', [put(-rows[0][1], top, -deep0), put(rows[0][1], top, -deep0), put(rows[0][1], top, deep0), put(-rows[0][1], top, deep0)], [0, 1, 0], PIER);
  for (let r = 1; r < rows.length; r++) {
    const [[k0, o0, i0], [k1, o1, i1]] = [rows[r - 1], rows[r]],
      [y0, y1, e0, e1] = [top - k0, top - k1, deep(k0), deep(k1)];
    for (const e of [-1, 1]) {
      if (!i1) face(out, 'concrete', [put(-o0, y0, e * e0), put(o0, y0, e * e0), put(o1, y1, e * e1), put(-o1, y1, e * e1)], lengthways(e), PIER);
      else for (const b of [-1, 1]) face(out, 'concrete', [put(b * i0, y0, e * e0), put(b * o0, y0, e * e0), put(b * o1, y1, e * e1), put(b * i1, y1, e * e1)], lengthways(e), PIER);
    }
    for (const b of [-1, 1]) {
      const out3 = o1 < o0 - 0.01 ? [across(b)[0], -2, across(b)[2]] : across(b);
      face(out, 'concrete', [put(b * o0, y0, -e0), put(b * o0, y0, e0), put(b * o1, y1, e1), put(b * o1, y1, -e1)], out3, PIER_SIDE);
      if (i1) face(out, 'concrete', [put(b * i0, y0, -e0), put(b * i0, y0, e0), put(b * i1, y1, e1), put(b * i1, y1, -e1)], i1 - i0 > 0.5 ? [across(-b)[0] * 0.5, -1, across(-b)[2] * 0.5] : across(-b), PIER_IN);
    }
  }
  if (detail > 1 && (s === BOX[0] || s === BOX[1])) {
    // Where the box girder meets the shallower approach girders, a step carries those.
    const e = s === BOX[0] ? -1 : 1,
      [e0, e1, y1] = [e * 0.4, e * 2.5, p.y + APPROACH - 0.02];
    face(out, 'concrete', [put(-8.6, y1, e0), put(8.6, y1, e0), put(8.6, y1, e1), put(-8.6, y1, e1)], [0, 1, 0], PIER);
    face(out, 'concrete', [put(-8.6, top, e1), put(8.6, top, e1), put(8.6, y1, e1), put(-8.6, y1, e1)], lengthways(e), PIER);
    for (const b of [-8.6, 8.6]) face(out, 'concrete', [put(b, top, e0), put(b, top, e1), put(b, y1, e1), put(b, y1, e0)], across(b), PIER_SIDE);
  }
  if (!water) return;
  // The footing in two steps, and round the piers beside the channel the dark timber that keeps ships off.
  const reach = rows.at(-1)[1] + 2,
    thick = deep(H) + 1.4;
  if (detail > 0) slab(reach, thick, 1.5, 4, FOOT);
  if (detail > 0) slab(reach + 1.8, thick + 0.9, detail > 1 ? -0.2 : -5, 2.6, FOOT);
  if (detail > 1) slab(reach + 1.86, thick + 0.96, -5, 0.5, WET);
  if (!channel) return;
  const plan = [[-24, -5], [-19, -9.5], [19, -9.5], [24, -5], [24, 5], [19, 9.5], [-19, 9.5], [-24, 5]].slice(0, 8);
  const [hi, lo] = [plan.map(([b, e]) => put(b, 3.4, e)), plan.map(([b, e]) => put(b, -5, e))];
  face(out, 'concrete', hi, [0, 1, 0], FENDER_TOP);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8,
      [b, e] = [(plan[i][0] + plan[j][0]) / 2, (plan[i][1] + plan[j][1]) / 2],
      o = [p.n[0] * b + d[0] * e * 3, 0, p.n[1] * b + d[1] * e * 3];
    face(out, 'concrete', [lo[i], lo[j], hi[j], hi[i]], o, FENDER);
  }
}

// ---------------------------------------------------------------- the interchange
function ramp(out, { line, piers, n0, n1, twin, ground = 0 }, detail) {
  const nodes = nodesOf(line),
    ps = detail === 0 ? along(thin(nodes, line.length > 12 ? 4 : 5), 1e6, n0, n1) : detail === 1 ? along(thin(nodes, line.length > 7 ? 2 : 3), 1e6, n0, n1) : along(nodes, detail === 2 ? 34 : 15, n0, n1);
  const { side, level, cap, beam } = sweep(out, ps),
    deep = twin ? -2 : -1.8;
  level((h) => -h, (h) => h, 0, 1, 'road', ROAD);
  for (const s of [-1, 1]) {
    if (detail < 2) side((h) => s * h, deep, 0.6, s, 'concrete', FASCIA);
    else {
      // The slab's edge stands out from the box under it.
      side((h) => s * h, -0.45, 0, s, 'concrete', FASCIA);
      side((h) => s * (h - 1.3), deep, -0.45, s, 'concrete', SOFFIT);
      level((h) => (s < 0 ? -h : h - 1.3), (h) => (s < 0 ? -h + 1.3 : h), -0.45, -1, 'concrete', SOFFIT);
    }
  }
  const inset = detail < 2 ? 0 : 1.3;
  level((h) => -h + inset, (h) => h - inset, deep, -1, 'concrete', SOFFIT);
  for (const e of [0, 1]) {
    cap(e, (h) => -h, (h) => h, detail < 2 ? deep : -0.45, 0, 'concrete', FASCIA);
    if (detail > 1) cap(e, (h) => -h + inset, (h) => h - inset, deep, -0.45, 'concrete', SOFFIT);
  }
  if (ground && detail > 0) {
    const from = nodes[nodes.length - 1 - ground].s;
    sweep(out, ps.slice(ps.findLastIndex((p) => p.s <= from + 0.01))).beam((h) => 0.15 - h, (h) => h - 0.15, -6, detail < 2 ? deep + 0.1 : -0.45, 'concrete', FASCIA, { top: false });
  }
  if (detail > 1) for (const s of [-1, 1]) beam((h) => (s < 0 ? -h : h - 0.42), (h) => (s < 0 ? -h + 0.42 : h), 0, 0.88, 'concrete', BARRIER);
  if (detail > 1) {
    level((h) => -h + 1.3, (h) => -h + 1.48, 0.09, 1, 'paint', YELLOW);
    level((h) => h - 1.48, (h) => h - 1.3, 0.09, 1, 'paint', WHITE);
    lamps(out, along(nodes, 5, n0), 30, detail);
  }
  if (detail === 3) {
    const lanes = Math.max(2, Math.round((2 * ps[Math.floor(ps.length / 2)].h - 3) / 3.9));
    for (let l = 1; l < lanes; l++) dashes(out, ps, (h) => -h + 1.4 + ((2 * h - 2.8) * l) / lanes, 14.6);
  }
  const fine = along(nodes, 3, n0);
  piers.forEach(([x, z], i) => {
    if (detail === 0 || (detail === 1 && i % 2)) return;
    const p = fine.reduce((best, q) => (Math.hypot(q.x - x, q.z - z) < Math.hypot(best.x - x, best.z - z) ? q : best));
    const r = twin ? 1.1 : 1.25,
      sides = [4, 4, 6, 10][detail];
    for (const b of twin ? [-0.48, 0.48] : [0]) {
      const c = at(p, b * p.h, deep);
      rod(out, 'concrete', [c[0], 5, c[2]], [c[0], c[1] - (detail > 1 ? 1.4 : 0), c[2]], r, sides, PIER);
      if (detail < 2) continue;
      // The column opens a little into the box it carries.
      const ring = (y, k) => Array.from({ length: sides }, (_, j) => { const t = (2 * Math.PI * j) / sides; return [c[0] + k * Math.cos(t), y, c[2] + k * Math.sin(t)]; });
      const [A, B] = [ring(c[1] - 1.5, r), ring(c[1], r + 0.75)];
      for (let j = 0; j < sides; j++) { const m = (j + 1) % sides, t = (2 * Math.PI * (j + 0.5)) / sides; face(out, 'concrete', [A[j], A[m], B[m], B[j]], [Math.cos(t), -0.4, Math.sin(t)], PIER_SIDE); }
    }
  });
}

function build(out, detail) {
  deck(out, detail);
  const fine = along(MAIN, 3);
  PIERS.forEach((s, i) => {
    if (detail === 0 && !CHANNEL.includes(s) && i % 3 !== 1) return;
    pier(out, s, detail, fine);
  });
  for (const [name, r] of Object.entries(RAMPS)) if (detail > 0 || name !== 'south_street') ramp(out, r, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const OVER = ['paint'];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over: OVER });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over: OVER });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over: OVER });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over: OVER });
