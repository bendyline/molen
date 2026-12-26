/**
 * Golden Gate Bridge, San Francisco (Joseph Strauss, Charles Ellis, Leon Moisseiff and Irving Morrow,
 * 1933-1937): the 1,280 m main span and 343 m side spans on two stepped Art Deco towers 227 m high,
 * cables, suspenders and the 7.6 m stiffening truss in International Orange, the concrete pylons, the
 * steel arch over Fort Point, and the curved truss viaducts to San Francisco and to the Marin hills.
 *
 * Frame (footprint.json): origin at midspan, +X to Marin, -X to San Francisco, +Z east to the bay,
 * Y above sea level. The bridge is straight between the pylons (|x| < 1094) and bends west to east at
 * both ends, so everything along the road is placed by `at(s, u, dy)`: `s` is x on the straight part and
 * runs on by arc length along the curves, `u` is the offset toward +Z, `dy` the height over the road.
 * The model's road ends at S0 and S1, flush with the map's own roads there.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

// International Orange (C0362C), a little lighter for weathering and haze, and the same in the lattice's own shade.
const ORANGE = rgb('c64432'),
  ORANGE_DARK = rgb('b03a2b'),
  ORANGE_LIGHT = rgb('ce5240'),
  SHADE = rgb('96332a'),
  CORE = rgb('83352d');
const ROAD = rgb('58595b'),
  WALK = rgb('a5a199'),
  BARRIER = rgb('b4b3ad'),
  LINE = rgb('e9e7dd'),
  LAMP = rgb('e2c48d');
const PYLON = rgb('cbbfa4'),
  PYLON_DARK = rgb('b3a78d'),
  PIER = rgb('a98e75'),
  PIER_DARK = rgb('8f7862');

export const TOWER = 642;
const CABLE_Z = 13.7,
  TRUSS_Z = 13.95,
  VIADUCT_Z = 9.7;
const PANEL = 7.62;
const TOP = 226.2; // middle of the cables at the towers

// Centreline and road height at the centre, from the survey: x on the straight, then [x, z, height].
const STRAIGHT = [
  [-1094, 63.24], [-1040, 64.8], [-1000, 66], [-960, 67.2], [-920, 68.3], [-880, 69.4], [-840, 70.5], [-800, 71.5], [-760, 72.4],
  [-720, 73.3], [-680, 74.15], [-640, 75], [-560, 76.35], [-480, 77.65], [-400, 78.85], [-320, 79.85], [-240, 80.65], [-160, 81.2],
  [-80, 81.55], [0, 81.65], [80, 81.58], [160, 81.3], [240, 80.85], [320, 80.1], [400, 79.1], [480, 77.9], [560, 76.5], [640, 75],
  [680, 74.2], [720, 73.35], [760, 72.5], [800, 71.55], [840, 70.5], [880, 69.5], [920, 68.4], [960, 67.2], [1000, 66.1], [1040, 66.05],
  [1094, 66.95],
];
const SOUTH = [
  [-1094, 0, 63.24], [-1112.4, 0, 62.76], [-1131.6, 0, 62.31], [-1143.3, 0.3, 62], [-1155.3, 1.2, 61.66], [-1167.4, 2.6, 61.33],
  [-1178.8, 4.4, 60.98], [-1190.3, 6.6, 60.65], [-1203.2, 9.9, 60.23], [-1217.4, 14.1, 59.79], [-1230.3, 18.5, 59.37],
  [-1243.4, 23.7, 58.94], [-1255.7, 29.3, 58.52], [-1268.5, 35.6, 58.11], [-1283, 43.2, 57.63], [-1301.3, 53.9, 56.94], [-1310.1, 59.1, 56.58],
];
const NORTH = [
  [1094, 0, 66.95], [1124.9, 0, 67.54], [1158.9, 0, 68.2], [1192.5, 0, 68.92], [1210.3, -0.2, 69.34], [1225.5, -0.7, 69.72],
  [1240.1, -1.7, 70.06], [1255.7, -3.3, 70.38], [1270.4, -5.6, 70.68], [1285.4, -8.6, 70.98], [1299.9, -12.2, 71.3], [1315, -16.7, 71.62],
  [1329, -21.6, 71.93], [1344.8, -28.2, 72.26], [1358.8, -34.8, 72.56], [1371.8, -41.5, 72.86], [1384.7, -49, 73.14], [1400, -59.4, 73.5],
  [1411, -67, 73.85],
];
/** Smooth curve through [t, ...values] rows (cubic Hermite with the neighbours' slope); [value, slope]. */
function smooth(rows, t, column) {
  let i = 1;
  while (i < rows.length - 1 && rows[i][0] < t) i++;
  const slope = (k) => {
    const a = rows[Math.max(0, k - 1)],
      b = rows[Math.min(rows.length - 1, k + 1)];
    return (b[column] - a[column]) / (b[0] - a[0]);
  };
  const [a, b] = [rows[i - 1], rows[i]],
    w = b[0] - a[0],
    q = (t - a[0]) / w,
    m0 = slope(i - 1) * w,
    m1 = slope(i) * w;
  const p = a[column],
    r = b[column];
  return [
    p + m0 * q + (3 * (r - p) - 2 * m0 - m1) * q * q + (2 * (p - r) + m0 + m1) * Math.pow(q, 3),
    (m0 + 2 * (3 * (r - p) - 2 * m0 - m1) * q + 3 * (2 * (p - r) + m0 + m1) * q * q) / w,
  ];
}
const linear = (rows, t) => {
  if (t <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++)
    if (t <= rows[i][0]) return rows[i - 1][1] + ((rows[i][1] - rows[i - 1][1]) * (t - rows[i - 1][0])) / (rows[i][0] - rows[i - 1][0]);
  return rows.at(-1)[1];
};
const arc = (rows, sign) => {
  let s = rows[0][0];
  const out = rows.map((p, i) => {
    if (i) s += sign * Math.hypot(p[0] - rows[i - 1][0], p[1] - rows[i - 1][1]);
    return [s, ...p];
  });
  return sign < 0 ? out.reverse() : out;
};
const SOUTH_ARC = arc(SOUTH, -1),
  NORTH_ARC = arc(NORTH, 1);
export const S0 = SOUTH_ARC[0][0],
  S1 = NORTH_ARC.at(-1)[0];

/** Superelevation: rise per metre toward +Z. Level again at the ends, where the map's flat roads begin. */
const bank = (s) =>
  linear([[S0 + 1, 0], [S0 + 17, -0.031], [-1202, -0.036], [-1120, 0], [1195, 0], [1288, 0.035], [S1 - 19, 0.031], [S1 - 1, 0]], s);
/** Where the mapped roads and walks end, by offset: metres from the square cut through the model's end. */
const SKEW = {
  south: [[-14.6, -0.48], [-5.63, 0.3], [6.05, 1.16], [13.54, 1.87]],
  north: [[-15.35, 2.84], [-4.69, 1.61], [5.68, -4], [14.03, -9.45]],
};
/** Point and direction of the centreline at `s`. */
export function centre(s) {
  if (Math.abs(s) <= 1094) return { x: s, z: 0, h: smooth(STRAIGHT, s, 1)[0], tx: 1, tz: 0, rise: 0 };
  const rows = s < 0 ? SOUTH_ARC : NORTH_ARC;
  const [x, dx] = smooth(rows, s, 1),
    [z, dz] = smooth(rows, s, 2),
    n = Math.hypot(dx, dz);
  const [h, rise] = smooth(rows, s, 3);
  return { x, z, h, rise, tx: dx / n, tz: dz / n };
}
/** The point `u` to the east of the centreline at `s`, `dy` over the road. */
export function at(s, u, dy = 0) {
  const c = centre(s);
  const near = Math.max(0, 1 - Math.min(s - S0, S1 - s) / 26);
  const k = near && near * near * (3 - 2 * near) * linear(s < 0 ? SKEW.south : SKEW.north, u);
  // A little past the mapped ends, so that the map's roads begin at the model's edge.
  const e = near && k + (s < 0 ? -0.22 : 0.4) * near;
  return [c.x - c.tz * u + c.tx * e, c.h + c.rise * e + bank(s) * u + dy, c.z + c.tx * u + c.tz * e];
}
export const deck = (s) => centre(s).h;

// Edges of the road and of the walks, by s: the walks widen along the curves.
const EDGE = {
  eastIn: [[S0, 11.8], [S0 + 12, 11.3], [S0 + 31, 10.5], [-1240, 10.15], [1230, 10.15], [1258, 10.5], [1290, 10.8], [1355, 11.6], [S1, 12.4]],
  eastOut: [[S0, 14.8], [S0 + 12, 14], [S0 + 31, 13.5], [-1240, 13.2], [1230, 13.2], [1258, 13.6], [1355, 14.5], [S1, 15.4]],
  westIn: [[S0, 12.8], [S0 + 14, 11.7], [S0 + 31, 10.8], [-1240, 10.15], [1230, 10.15], [1258, 11.3], [1290, 12], [1355, 12.7], [S1, 13.6]],
  westOut: [[S0, 15.8], [S0 + 14, 14.7], [S0 + 31, 13.9], [-1240, 13.2], [1230, 13.2], [1258, 14.3], [1290, 15], [1355, 16.2], [S1, 17]],
};
const inner = (s, side) => side * linear(side > 0 ? EDGE.eastIn : EDGE.westIn, s);
const outer = (s, side) => side * linear(side > 0 ? EDGE.eastOut : EDGE.westOut, s);
/** The walks lie 0.35 m over the road and come down to it at the ends. */
const kerb = (s) => 0.35 - 0.3 * Math.max(0, 1 - Math.min(s - S0, S1 - s) / 4);

/** Stations from a to b: long steps on the straight, `curve` steps on the bends. */
function span(a, b, straight, curve) {
  const cuts = [a, ...[-1094, 1094].filter((c) => c > a + 1 && c < b - 1), b];
  return cuts.slice(1).flatMap((end, i) => {
    const from = cuts[i],
      step = Math.abs(from + end) / 2 < 1094 ? straight : curve,
      n = Math.max(1, Math.round((end - from) / step));
    return Array.from({ length: n + (i === cuts.length - 2 ? 1 : 0) }, (_, k) => from + ((end - from) * k) / n);
  });
}
const STEP = [340, 160, 120, 61];
const CURVE = [110, 55, 24, 15];
/** A long member along the road: `section(s)` gives its [dy, u] corners. */
function run(out, slot, ss, section, color, cap = true) {
  loft(out, slot, ss.map((s) => section(s).map(([dy, u]) => at(s, u, dy))), color, { cap });
}
const rect = (y0, y1, u0, u1) => [
  [y0, Math.min(u0, u1)],
  [y1, Math.min(u0, u1)],
  [y1, Math.max(u0, u1)],
  [y0, Math.max(u0, u1)],
];
/**
 * A closed member along the road whose sides have looks of their own: `section(s)` gives the corners in
 * the order of `rect`, `looks[i]` is the [slot, color] of the side from corner i to the next.
 */
function tube(out, ss, section, looks) {
  const rings = ss.map((s) => section(s).map(([dy, u]) => at(s, u, dy)));
  for (let i = 1; i < rings.length; i++)
    looks.forEach(([slot, color], k) => {
      const m = (k + 1) % looks.length;
      quad4(out, slot, rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k], color);
    });
}
/** A thin rail: three-sided, flat side up. */
const rail = (y, u, w) => [
  [y - w, u],
  [y, u - w / 2],
  [y, u + w / 2],
];

const minus = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
};
/** A bar between two points: `w` wide in the plane square to `side`, `d` deep along it; its ends are open
 * where they lie inside other members, closed with `cap`. */
function strut(out, a, b, w, d, color, sides = 4, side = [1, 0, 0], cap = false) {
  const axis = unit(minus(b, a));
  const across = unit(cross(axis, side)),
    up = cross(axis, across);
  const section =
    sides === 3
      ? [[-w / 2, -d / 2], [w / 2, -d / 2], [0, d / 2]]
      : [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  loft(
    out,
    'steel',
    [a, b].map((p) => section.map(([u, v]) => p.map((c, i) => c + across[i] * u + up[i] * v))),
    color,
    { cap },
  );
}
/** A bent chord in an upright plane along x through [x, y] points: `w` high, `d` deep. */
function chord(out, points, z, w, d, color) {
  const rings = points.map(([x, y], i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(points.length - 1, i + 1)];
    const h = (w / 2) * Math.hypot(1, (b[1] - a[1]) / (b[0] - a[0]));
    return [[x, y - h, z - d / 2], [x, y + h, z - d / 2], [x, y + h, z + d / 2], [x, y - h, z + d / 2]];
  });
  loft(out, 'steel', rings, color);
}
/** A flat bar for the coarse levels, seen from both sides: `w` wide in the plane square to `side`. */
function flat(out, a, b, w, color, side = [1, 0, 0]) {
  const o = unit(cross(unit(minus(b, a)), side)).map((v) => (v * w) / 2);
  const p = [a, b, b, a].map((q, i) => q.map((v, k) => v + (i < 2 ? -1 : 1) * o[k]));
  quad4(out, 'steel', p[0], p[1], p[2], p[3], color);
  quad4(out, 'steel', p[3], p[2], p[1], p[0], color);
}
/** A bar in the upright plane along the road at offset u; two-sided and flat where `sides` is 2. */
const web = (out, a, b, w, d, color, sides, s, u, cap = false) => {
  const c = centre(s);
  if (sides === 2) return flat(out, a, b, w, color, [-c.tz, 0, c.tx]);
  const e = u < 0 ? -1 : 1;
  strut(out, a, b, w, d, color, sides, [-c.tz * e, 0, c.tx * e], cap);
};

/** A deck truss from s0 to s1 with chords at `top` and `low` (over the road), planes at ±z. */
function truss(out, nodes, z, top, low, detail, phase = 0) {
  if (detail === 1) {
    // From a kilometre the lattice reads as light lines over the dark between the two trusses. They lie in
    // the plane of the dark box; layered() lifts them.
    const long = span(nodes[0], nodes.at(-1), STEP[1], CURVE[1]);
    run(out, 'steel', long, () => rect(low - 0.6, top + 0.4, -z, z), CORE);
    for (const u of [z, -z]) {
      const face = (p) => quad4(out, 'steel', ...(u > 0 ? p : p.reverse()), ORANGE_LIGHT);
      for (let i = 0; i + 1 < long.length; i++)
        face([at(long[i], u, low - 0.6), at(long[i + 1], u, low - 0.6), at(long[i + 1], u, low + 0.7), at(long[i], u, low + 0.7)]);
      for (let i = 0; i + 1 < nodes.length; i++) {
        const [a, b] = [nodes[i], nodes[i + 1]];
        if (i % 2) face([at(a, u, low + 0.7), at(a + 1.7, u, low + 0.7), at(b, u, top + 0.2), at(b - 1.7, u, top + 0.2)]);
        else face([at(a, u, top + 0.2), at(b - 1.7, u, low + 0.7), at(b, u, low + 0.7), at(a + 1.7, u, top + 0.2)]);
      }
    }
    return;
  }
  const n = detail === 3 ? 4 : 2;
  const w = [0, 0, 0.8, 0.62][detail],
    d = 0.5,
    c = [0, 0, 1, 0.92][detail];
  for (const u of [z, -z]) {
    const ends = detail < 3 ? 2 : 1;
    const chord = nodes.length > 60 ? span(nodes[0], nodes.at(-1), STEP[detail], CURVE[detail]) : nodes.filter((_, i) => i % (ends * 2) === 0 || i === nodes.length - 1);
    for (const y of [top, low]) run(out, 'steel', chord, () => rect(y - c / 2, y + c / 2, u - 0.45, u + 0.45), ORANGE, true);
    for (let i = 0; i + 1 < nodes.length; i++) {
      const [a, b] = [nodes[i], nodes[i + 1]];
      const up = (i + phase) % 2 === 0;
      web(out, at(a, u, up ? top : low), at(b, u, up ? low : top), w, d, ORANGE_LIGHT, n, a, u);
      if (detail === 3 && i > 0) web(out, at(a, u, low), at(a, u, top), 0.46, 0.4, ORANGE, 3, a, u);
    }
  }
  if (detail < 3) return;
  // Floor beams under the road and the bracing between the lower chords.
  nodes.forEach((s, i) => {
    if (i % 2) return;
    strut(out, at(s, -z, top - 0.5), at(s, z, top - 0.5), 1.5, 0.5, SHADE, 4, [1, 0, 0], true);
    if (i + 2 >= nodes.length) return;
    strut(out, at(s, -z, low), at(s, z, low), 0.5, 0.45, ORANGE_DARK, 3, [0, 1, 0]);
    const e = i % 4 ? 1 : -1;
    strut(out, at(s, -z * e, low), at(nodes[i + 2], z * e, low), 0.6, 0.45, ORANGE_DARK, 3, [0, 1, 0]);
  });
}
const nodesFrom = (a, b, step) => {
  const n = Math.max(2, Math.round((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};

const LEG_END = 7; // the trusses stop inside the towers' legs
const SPANS = [
  [-979.5, -TOWER - LEG_END],
  [-TOWER + LEG_END, TOWER - LEG_END],
  [TOWER + LEG_END, 984],
];

function decks(out, detail) {
  const all = span(S0, S1, STEP[detail], CURVE[detail]);
  const [road, walk, edge, under] = [['road', ROAD], ['road', WALK], ['steel', ORANGE], ['steel', SHADE]];
  if (detail < 2) {
    tube(out, all, (s) => rect(-1.4, 0.05, outer(s, -1), outer(s, 1)), [edge, road, edge, under]);
  } else {
    // Road and raised walks in one closed section, with the steel edge beams outside.
    tube(
      out,
      all,
      (s) => {
        const [wo, wi, ei, eo] = [outer(s, -1) - 0.2, inner(s, -1), inner(s, 1), outer(s, 1) + 0.2],
          k = kerb(s);
        return [[-1.3, wo], [k - 0.01, wo], [k, wi], [0, wi], [0, ei], [k, ei], [k - 0.01, eo], [-1.3, eo]];
      },
      [edge, walk, walk, road, walk, walk, edge, under],
    );
  }
  // Ends of the section.
  for (const [s, e] of [[S0, -1], [S1, 1]]) {
    const cap = (u0, u1, y0, y1, y2 = y1) => {
      const p = [[y0, u0], [y1, u0], [y2, u1], [y0, u1]].map(([dy, u]) => at(s, u, dy));
      quad4(out, 'road', ...(e > 0 ? p : p.reverse()), ROAD);
    };
    if (detail < 2) cap(outer(s, -1), outer(s, 1), -1.4, 0.05);
    else {
      const k = kerb(s);
      cap(outer(s, -1) - 0.2, inner(s, -1), -1.3, k - 0.01, k);
      cap(inner(s, -1), inner(s, 1), -1.3, 0);
      cap(inner(s, 1), outer(s, 1) + 0.2, -1.3, k, k - 0.01);
    }
  }
  // Stiffening truss of the suspended spans.
  if (detail === 0) {
    for (const [a, b] of [[SPANS[0][0], SPANS[2][1]]])
      run(out, 'steel', span(a, b, STEP[0], CURVE[0]), () => rect(-8, -0.7, -14.4, 14.4), ORANGE_DARK);
    return;
  }
  for (const [a, b] of SPANS) {
    const main = Math.abs(a + b) < 1;
    const step = PANEL * [0, 2, 1, 1][detail];
    const nodes = main ? nodesFrom(-625.6 - PANEL, 625.6 + PANEL, step) : nodesFrom(a, b, step);
    truss(out, nodes, TRUSS_Z, -0.95, -7.75, detail);
  }
}

/** Middle of the cables over s (they lie in the planes z = ±CABLE_Z). */
const MAIN_CABLE = [[-40, 86.8], [0, 86.2], [40, 86.8], [80, 88.6], [120, 91.5], [160, 95.4], [200, 100.3], [240, 106.4], [280, 113.6], [320, 121.9], [360, 131.3], [400, 142], [440, 153.7], [480, 166.5], [520, 180.5], [560, 195.7], [600, 211.3], [642, TOP + 0.4]];
const SIDE_CABLE = [[642, TOP + 0.4], [680, 209], [720, 187.6], [760, 166.9], [800, 147.3], [840, 128.9], [880, 111.4], [920, 95.2], [960, 80], [995, 66.1]];
const cable = (x) => {
  const a = Math.abs(x);
  if (a <= 642) return smooth(MAIN_CABLE, a, 1)[0] - 0.46;
  if (a <= 995) return smooth(SIDE_CABLE, a, 1)[0] - 0.46;
  return x < 0 ? 65.64 - (a - 995) * 0.327 : 65.64 - (a - 995) * 0.337;
};
const cableStations = (a, b, step) => nodesFrom(a, b, step);

function cables(out, detail) {
  const r = [1.5, 0.95, 0.6, 0.47][detail],
    sides = [3, 4, 4, 8][detail],
    step = [214, 80, 45.72, 30.48][detail];
  const ring = Array.from({ length: sides }, (_, k) => {
    const a = (2 * Math.PI * (k + 0.5)) / sides;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const line = (xs, z) =>
    loft(out, 'steel', xs.map((x) => ring.map(([y, v]) => [x, cable(x) + y, z + v])), ORANGE, { cap: true });
  for (const z of [CABLE_Z, -CABLE_Z]) {
    line(cableStations(-TOWER - 0.6, TOWER + 0.6, step), z);
    line([...cableStations(-995, -TOWER + 0.6, detail ? step : 170)], z);
    line([...cableStations(TOWER - 0.6, 995, detail ? step : 170)], z);
    if (detail > 0) {
      line([-1096, -994.4], z);
      line([994.4, 1018], z);
    }
  }
  if (detail === 0) return;
  // Suspenders at every other panel point.
  const every = detail === 1 ? 4 : 1;
  const xs = [];
  for (let k = -41; k <= 41; k += 1) if (k % every === 0) xs.push(k * 15.24);
  for (let k = 0; k <= 20; k++) if (k % every === 1 % every) xs.push(658.4 + k * 15.24, -658.4 - k * 15.24);
  for (const x of xs)
    for (const z of [CABLE_Z, -CABLE_Z]) {
      const low = [x, deck(x) - 0.7, z],
        high = [x, cable(x), z];
      if (detail < 3) {
        web(out, low, high, detail === 1 ? 0.5 : 0.3, 0.3, ORANGE, 2, x, z);
        continue;
      }
      for (const o of [-0.3, 0.3]) web(out, [x + o, low[1], z], [x + o * 0.6, high[1], z], 0.15, 0.17, ORANGE, 3, x, z);
      web(out, [x - 0.45, cable(x - 0.45), z], [x + 0.45, cable(x + 0.45), z], 1.16, 1.16, ORANGE_LIGHT, 4, x, z, true);
    }
  if (detail < 3) return;
  // Hand ropes over the cables.
  for (const [a, b] of [[-990, -652], [-634, 634], [652, 990]]) {
    const ropes = nodesFrom(a, b, 61);
    for (const z of [CABLE_Z, -CABLE_Z])
      for (const o of [-0.42, 0.42])
        loft(out, 'steel', ropes.map((x) => rail(cable(x) + 1.4, z + o, 0.08).map(([y, v]) => [x, y, v])), ORANGE_DARK);
  }
}

/** Plan of a tower leg: a stepped cross, widest along the road at its middle. */
function legPlan(cx, side, hx, z0, z1, detail) {
  const c = (z0 + z1) / 2,
    hz = (z1 - z0) / 2;
  const quadrant =
    detail === 3
      ? [[0.53, 1], [0.53, 0.71], [0.83, 0.71], [0.83, 0.42], [1, 0.42]]
      : detail === 2
        ? [[0.62, 1], [0.62, 0.55], [1, 0.55]]
        : [[1, 1]];
  const back = [...quadrant].reverse();
  const plan = [
    ...quadrant,
    ...back.map(([a, b]) => [a, -b]),
    ...quadrant.map(([a, b]) => [-a, -b]),
    ...back.map(([a, b]) => [-a, b]),
  ];
  return plan.map(([a, b]) => [cx + a * hx, side * c + b * hz]);
}
// The leg's set-backs: height, half length along the road, inner and outer face.
const SHAFT = [
  [20, 7.05, 9.9, 17.5],
  [121.8, 7.05, 9.9, 17.5],
  [123, 5.95, 10.9, 17.5],
  [163, 5.95, 10.9, 17.5],
  [164.2, 4.9, 11.2, 16.6],
  [194.2, 4.9, 11.2, 16.6],
  [195.4, 4, 11.8, 15.6],
  [225.4, 4, 11.8, 15.6],
];
// Portal struts over the road: top, soffit, leg face, half depth, foot of the brackets, flutes.
const PORTALS = [
  [121, 109.8, 9.9, 5.5, 94.4, 11],
  [160.2, 149.7, 10.9, 4.65, 138, 11],
  [192.4, 183.3, 11.2, 3.85, 176, 9],
  [222.8, 214.4, 11.8, 3.15, 208.6, 9],
];
const BRACKET = [
  [5.3, 0.16],
  [7.3, 0.31],
  [8.4, 0.56],
  [9.15, 1],
];

function leg(out, cx, side, detail) {
  const rings =
    detail === 0
      ? [[12.6, 7.6, 9.5, 18], ...[1, 2, 4, 7].map((i) => SHAFT[i])]
      : detail === 1
        ? [[12.6, 7.9, 9.1, 18.6], ...[1, 2, 3, 4, 7].map((i) => SHAFT[i])]
        : SHAFT;
  loft(
    out,
    'steel',
    rings.map(([y, hx, a, b]) => legPlan(cx, side, hx, a, b, detail).map(([x, z]) => [x, y, z])),
    ORANGE,
    { cap: detail < 2 },
  );
  // Foot on the pier.
  const foot = [
    [12.6, 8.1, 8.9, 18.8],
    [19, 8.1, 8.9, 18.8],
    [21.2, 6.95, 10, 17.4],
  ];
  if (detail < 2) return;
  loft(out, 'steel', foot.map(([y, hx, a, b]) => legPlan(cx, side, hx, a, b, detail).map(([x, z]) => [x, y, z])), ORANGE, { cap: false });
  abox(out, 'steel', [cx - 4.1, 224.9, side > 0 ? 11.7 : -15.7], [cx + 4.1, 225.5, side > 0 ? 15.7 : -11.7], ORANGE);
  // Housing of the cable saddle and the beacon over it.
  const box = (hx, a, b, y0, y1, color = ORANGE) =>
    abox(out, 'steel', [cx - hx, y0, Math.min(side * a, side * b)], [cx + hx, y1, Math.max(side * a, side * b)], color);
  box(3.3, 12.1, 15.3, 225.2, 227.6);
  box(1.6, 12.7, 14.7, 227.4, 228.5, ORANGE_DARK);
  if (detail < 3) return;
  box(0.16, 13.5, 13.86, 228.4, 231, ORANGE_DARK);
  // Inspection galleries round the shaft.
  for (const [y, hx, a, b] of [[127.3, 5.95, 10.9, 17.5], [167.2, 4.9, 11.2, 16.6]]) {
    box(hx + 1, a - 0.85, b + 0.95, y - 0.2, y + 0.12, ORANGE_DARK);
    for (const e of [1, -1]) {
      abox(out, 'steel', [cx + e * (hx + 0.95) - 0.06, y + 1.05, Math.min(side * a, side * (b + 0.95))], [cx + e * (hx + 0.95) + 0.06, y + 1.17, Math.max(side * a, side * (b + 0.95))], ORANGE_DARK);
      for (const z of [a, b + 0.9]) abox(out, 'steel', [cx + e * (hx + 0.95) - 0.07, y, side * z - 0.07], [cx + e * (hx + 0.95) + 0.07, y + 1.1, side * z + 0.07], ORANGE_DARK);
    }
    abox(out, 'steel', [cx - hx - 1, y + 1.05, side * (b + 0.92) - 0.06], [cx + hx + 1, y + 1.17, side * (b + 0.92) + 0.06], ORANGE_DARK);
  }
}

/** A corbel inside the corner of a leg and a strut: its two sides, soffit and inner end. */
function corbel(out, x0, x1, y0, y1, zIn, zOut) {
  const s = Math.sign(zOut - zIn);
  const p = (x, y, z) => [x, y, z];
  const q = (...c) => (s > 0 ? quad4(out, 'steel', ...c, ORANGE) : quad4(out, 'steel', ...c.reverse(), ORANGE));
  q(p(x0, y0, zIn), p(x0, y1, zIn), p(x1, y1, zIn), p(x1, y0, zIn));
  q(p(x0, y0, zIn), p(x0, y0, zOut), p(x0, y1, zOut), p(x0, y1, zIn));
  q(p(x1, y0, zIn), p(x1, y1, zIn), p(x1, y1, zOut), p(x1, y0, zOut));
  q(p(x0, y0, zIn), p(x1, y0, zIn), p(x1, y0, zOut), p(x0, y0, zOut));
}
/** One portal strut: a fluted panel between plain bands, on stepped corner brackets. */
function portal(out, cx, [top, soffit, face, hx, foot, flutes], detail) {
  const reach = face + 1.4,
    k = face / 9.9;
  if (detail === 0) {
    abox(out, 'steel', [cx - hx, soffit - 1.5, -reach], [cx + hx, top, reach], ORANGE);
    return;
  }
  const deep = hx - (detail === 1 ? 0 : 0.62);
  abox(out, 'steel', [cx - deep, soffit + 0.05, -reach], [cx + deep, top - 0.05, reach], detail === 1 ? ORANGE : ORANGE_DARK);
  if (detail > 1) {
    const low = soffit + (top - soffit) * 0.2,
      high = top - (top - soffit) * 0.16;
    abox(out, 'steel', [cx - hx, soffit, -reach], [cx + hx, low, reach], ORANGE);
    abox(out, 'steel', [cx - hx, high, -reach], [cx + hx, top, reach], ORANGE);
    const n = detail === 3 ? flutes : 5;
    const pitch = (2 * face - 1.2) / n;
    for (const e of [1, -1])
      for (let i = 0; i < n; i++) {
        const z = -face + 0.6 + pitch * (i + 0.5),
          w = pitch * 0.36;
        const [x0, x1] = [cx + e * (deep - 0.05), cx + e * (hx - 0.06)];
        for (const k of [-1, 1]) {
          const p = [[x0, low - 0.1, z + k * w], [x1, low - 0.1, z], [x1, high + 0.1, z], [x0, high + 0.1, z + k * w]];
          quad4(out, 'steel', ...(k * e > 0 ? p : p.reverse()), ORANGE_LIGHT);
        }
      }
  }
  for (const side of [1, -1]) {
    const steps = detail === 1 ? [[7.2, 0.42]] : detail === 2 ? [BRACKET[0], BRACKET[1], BRACKET[3]] : BRACKET;
    steps.forEach(([z, f], i) => {
      const a = side * z * k,
        b = side * reach,
        x = hx - 0.14 * (i + 1);
      corbel(out, cx - x, cx + x, soffit - (soffit - foot) * f, soffit + 0.4, a, b);
    });
    if (detail < 3) continue;
    // The sides rise a little over the strut.
    for (const [z, y] of [[face - 1.5, 1.9], [face - 3, 0.9]]) abox(out, 'steel', [cx - hx + 0.3, top - 0.3, Math.min(side * z, side * (reach + 1))], [cx + hx - 0.3, top + y, Math.max(side * z, side * (reach + 1))], ORANGE);
  }
}

function tower(out, dir, detail) {
  const cx = dir * TOWER,
    y = deck(cx),
    n = detail === 3 ? 4 : 3;
  for (const side of [1, -1]) leg(out, cx, side, detail);
  for (const p of PORTALS) portal(out, cx, p, detail);
  // Bracing under the road: two crossed bays between box struts.
  const bays = [
    [26.2, 47],
    [52, 65.6],
  ];
  if (detail === 0) {
    abox(out, 'steel', [cx - 3.5, 45.5, -10.6], [cx + 3.5, 52.5, 10.6], ORANGE);
    abox(out, 'steel', [cx - 3.5, 21.5, -10.6], [cx + 3.5, 26.5, 10.6], ORANGE);
  } else {
    for (const [a, b] of [[23.4, 26.4], [46.8, 52.2], [65.4, 67.6]]) abox(out, 'steel', [cx - 4.6, a, -11.4], [cx + 4.6, b, 11.4], ORANGE);
    for (const [a, b] of bays)
      for (const e of detail === 1 ? [0] : [1, -1]) {
        const x = cx + e * 3.7,
          w = detail === 1 ? 2.4 : 2;
        strut(out, [x, a - 0.6, -10.4], [x, b + 0.6, 10.4], w, detail === 1 ? 4 : 1.5, ORANGE, n);
        strut(out, [x, b + 0.6, -10.4], [x, a - 0.6, 10.4], w, detail === 1 ? 3.9 : 1.44, ORANGE, n);
        if (detail > 1) {
          const m = (a + b) / 2;
          abox(out, 'steel', [x - 0.86, m - 1.9, -1.9], [x + 0.86, m + 1.9, 1.9], ORANGE);
        }
      }
  }
  if (detail >= 2) {
    // The walks go round the outside of the legs.
    const ss = [cx - 10.6, cx + 10.6];
    for (const side of [1, -1]) {
      run(out, 'road', ss, () => rect(-0.55, 0.34, side * 9.6, side * 21.3), WALK);
      run(out, 'steel', ss, () => rect(-1.5, 1.55, side * 21.2, side * 21.42), ORANGE);
      for (const e of [-1, 1]) {
        const s = cx + e * 10.6;
        run(out, 'steel', [s - 0.12, s + 0.12], () => rect(-1.4, 1.5, side * 13.25, side * 21.3), ORANGE);
      }
      for (const e of detail === 3 ? [-9.4, -3.6, 3.6, 9.4] : [-9, 9]) {
        const s = cx + e;
        strut(out, at(s, side * 13.9, -7.6), at(s, side * 21.1, -0.5), 0.7, 0.5, ORANGE, n);
      }
    }
  }
  if (detail === 3 && dir < 0) {
    // Radio dishes on the south tower's top strut.
    for (const z of [-2.2, 1.4]) {
      abox(out, 'steel', [cx - 0.12, 222.6, z - 0.12], [cx + 0.12, 224.6, z + 0.12], ORANGE_DARK);
      loft(out, 'steel', [[0.5, 0.35], [-0.5, 1.25]].map(([o, r]) => Array.from({ length: 10 }, (_, i) => [cx + o, 225 + r * Math.sin((i * Math.PI) / 5), z + r * Math.cos((i * Math.PI) / 5)])), ORANGE_DARK);
    }
  }
  pier(out, cx, dir, detail);
}

function pier(out, cx, dir, detail) {
  const base = dir < 0 ? -18 : -11,
    box = (x, y0, y1, a, b, color) => abox(out, 'concrete', [cx - x, y0, Math.min(a, b)], [cx + x, y1, Math.max(a, b)], color);
  if (detail === 0) {
    box(10.2, base, 13, -20.6, 20.6, PIER);
  } else {
    box(9.1, base, 12.4, -9.5, 9.5, PIER_DARK);
    for (const side of [1, -1]) {
      const ring = (y, x, a, b) => [[-x, a], [-x, b], [x, b], [x, a]].map(([u, v]) => [cx + u, y, side > 0 ? v : -v]);
      const rings = [ring(base, 11, 8.2, 21.6), ring(4, 10.8, 8.4, 21.3), ring(13.2, 9.9, 8.9, 20.2)];
      loft(out, 'concrete', side > 0 ? rings : rings.map((r) => r.reverse()), PIER);
    }
    box(9.5, 12.2, 13.35, -9.4, 9.4, PIER);
    if (detail > 1)
      for (const e of [1, -1])
        for (let i = -3; i <= 3; i++) {
          if (detail === 2 && i % 2 === 0) continue;
          const z = i * 2.35;
          abox(out, 'concrete', [cx + e * 9.1 - 0.5, -3, z - 0.55], [cx + e * 9.1 + 0.5, 12.3, z + 0.55], PIER);
        }
  }
  if (dir > 0) return;
  // The fender round the south pier: an oval concrete wall in the water.
  const n = [8, 10, 20, 32][detail];
  const wall = Array.from({ length: n + 1 }, (_, i) => {
    const a = (2 * Math.PI * (i % n)) / n;
    const p = (rx, rz, y) => [cx + rx * Math.cos(a), y, rz * Math.sin(a)];
    return [p(23.4, 45.6, -8), p(23.4, 45.6, 4), p(18.4, 40.6, 4), p(18.4, 40.6, -8)];
  });
  loft(out, 'concrete', wall, PYLON_DARK, { cap: false });
}

/** A pair of stepped concrete pylons beside the road, between x0 and x1. */
function pylons(out, x0, x1, { base, tops, wide = 0, wall }, detail) {
  const m = (x0 + x1) / 2,
    h = (x1 - x0) / 2;
  for (const side of [1, -1]) {
    const box = (hx, a, b, y0, y1, color = PYLON) =>
      abox(out, 'concrete', [m - hx, y0, Math.min(side * a, side * b)], [m + hx, y1, Math.max(side * a, side * b)], color);
    const ring = (y, hx, a, b) => {
      const r = [[-hx, a], [-hx, b], [hx, b], [hx, a]].map(([u, v]) => [m + u, y, side * v]);
      return side > 0 ? r : r.reverse();
    };
    const a = 12.45 + wide,
      b = 17.5 + wide;
    loft(out, 'concrete', [ring(base, h + 0.5, a - 0.6, b + 1.5), ring(56, h, a, b + 0.1), ring(tops[0], h, a, b)], PYLON);
    if (detail === 0) continue;
    if (detail === 1) {
      box(h - 1.6, a + 0.6, b - 1.5, tops[0] - 3, tops[2]);
      continue;
    }
    box(h - 1.1, a - 0.25, b - 1.1, tops[0] - 4, tops[1]);
    box(h - 2.4, a + 1, b - 1.7, tops[1] - 1, tops[2]);
    // Pilasters of the shaft.
    for (const e of detail === 3 ? [-0.62, 0, 0.62] : [0]) {
      const x = m + e * h;
      abox(out, 'concrete', [x - 0.75, 30, Math.min(side * (b - 1), side * (b + 0.75))], [x + 0.75, tops[0] - 2.4 + (e ? 0 : 1.2), Math.max(side * (b - 1), side * (b + 0.75))], PYLON);
    }
    for (const e of detail === 3 ? [1, -1] : []) abox(out, 'concrete', [m + e * h - 0.35, 34, Math.min(side * (a + 1.4), side * (b - 1.5))], [m + e * h + 0.35, tops[0] - 2, Math.max(side * (a + 1.4), side * (b - 1.5))], PYLON_DARK);
  }
  if (wall) abox(out, 'concrete', [m - h + 2, base, -13], [m + h - 2, wall, 13], PYLON_DARK);
}

/** The arch over Fort Point: thirteen panels, the road's deck truss standing on it. */
const ARCH = [-1093.9, -995.8];
const UPPER = [28.8, 34.5, 40.4, 43.8, 46.4, 48.1, 48.9],
  LOWER = [11.5, 24.3, 31.8, 37.4, 40.8, 43.2, 44.3];
function arch(out, detail) {
  const z = 15.2,
    n = detail === 3 ? 4 : 3;
  const upper = [...UPPER, ...[...UPPER].reverse()],
    lower = [...LOWER, ...[...LOWER].reverse()];
  const x = (i) => ARCH[0] + ((ARCH[1] - ARCH[0]) * i) / 13;
  if (detail === 0) {
    for (const s of [1, -1]) chord(out, [0, 2, 5, 8, 11, 13].map((i) => [x(i), (upper[i] + lower[i]) / 2]), s * z, 5, 2.6, ORANGE_DARK);
    run(out, 'steel', [-1094.5, -994], () => rect(-8.4, -0.7, -14.2, 14.2), ORANGE_DARK);
    return;
  }
  if (detail === 1) {
    for (const s of [1, -1]) {
      const stops = [0, 2, 4, 6.5, 9, 11, 13];
      const y = (row, i) => (row[Math.floor(i)] + row[Math.ceil(i)]) / 2;
      for (const row of [upper, lower]) chord(out, stops.map((i) => [x(i), y(row, i)]), s * z, 1.7, 1.6, ORANGE);
      stops.slice(1).forEach((b, k) => {
        const a = stops[k];
        const left = k < 3;
        flat(out, [x(a), y(left ? upper : lower, a), s * z], [x(b), y(left ? lower : upper, b), s * z], 1.2, ORANGE_LIGHT, [0, 0, 1]);
        const base = deck(x(a)) - 8;
        flat(out, [x(a), y(upper, a), s * z], [x(a), base, s * z], 1.2, ORANGE, [0, 0, 1]);
        flat(out, [x(a), base, s * z], [x((a + b) / 2), base + 7, s * z], 1.2, ORANGE_LIGHT, [0, 0, 1]);
        flat(out, [x((a + b) / 2), base + 7, s * z], [x(b), deck(x(b)) - 8, s * z], 1.2, ORANGE_LIGHT, [0, 0, 1]);
      });
      chord(out, [0, 13].map((i) => [x(i), deck(x(i)) - 8]), s * z, 1.3, 1.2, ORANGE);
    }
    return;
  }
  const w = [0, 1.7, 1.25, 1.1][detail];
  const top = (i) => deck(x(i)) - 1.3,
    low = (i) => deck(x(i)) - 8.1;
  for (const s of [1, -1]) {
    const bar = (a, b, wide, d, color = ORANGE) =>
      detail === 2 && wide < w * 0.8 ? flat(out, [...a, s * z], [...b, s * z], wide, color, [0, 0, 1]) : strut(out, [...a, s * z], [...b, s * z], wide, d, color, n, [0, 0, s]);
    // Ribs and the deck truss's chords, running a little into the pylons.
    for (const [row, k] of [[(i) => upper[i], 1], [(i) => lower[i], 1], [low, 0.85], [top, 0.85]]) {
      const line = Array.from({ length: 14 }, (_, i) => [x(i), row(i)]);
      const past = ([x0, y0], [x1, y1], d) => [x0 + d, y0 + ((y1 - y0) / (x1 - x0)) * d];
      chord(out, [past(line[0], line[1], -0.8), ...line, past(line[13], line[12], 0.8)], s * z, w * k, w * k * 0.95, ORANGE);
    }
    for (let i = 0; i < 13; i++) {
      const left = i < 6 || (i === 6 && 1);
      bar(left ? [x(i), upper[i]] : [x(i), lower[i]], left ? [x(i + 1), lower[i + 1]] : [x(i + 1), upper[i + 1]], w * 0.62, w * 0.5, ORANGE_LIGHT);
      bar(i % 2 ? [x(i), low(i)] : [x(i), top(i)], i % 2 ? [x(i + 1), top(i + 1)] : [x(i + 1), low(i + 1)], w * 0.6, w * 0.5, ORANGE_LIGHT);
    }
    for (let i = 0; i <= 13; i++) {
      bar([x(i), upper[i]], [x(i), top(i)], w * 0.7, w * 0.6);
      bar([x(i), lower[i]], [x(i), upper[i]], w * 0.6, w * 0.52);
      // Tall end posts are tied to their neighbours.
      if (detail === 3 && (i < 3 || i > 10) && i !== 2 && i !== 11) {
        const j = i < 3 ? i + 1 : i - 1;
        bar([x(i), upper[i] + 1], [x(j), (upper[j] + low(j)) / 2 + 3], 0.5, 0.42, ORANGE_LIGHT);
        bar([x(i), low(i) - 0.4], [x(j), (upper[j] + low(j)) / 2 + 3], 0.5, 0.4, ORANGE_LIGHT);
      }
    }
  }
  for (let i = 0; i <= 13; i++) {
    if (detail === 2 && i % 2) continue;
    strut(out, [x(i), upper[i], -z], [x(i), upper[i], z], 0.8, 0.7, ORANGE_DARK, n);
    strut(out, [x(i), lower[i], -z], [x(i), lower[i], z], 0.8, 0.72, ORANGE_DARK, n);
    strut(out, [x(i), low(i), -z], [x(i), low(i), z], 0.7, 0.6, ORANGE_DARK, n);
    strut(out, [x(i), top(i), -z], [x(i), top(i), z], 0.75, 0.5, SHADE, n);
    if (i < 13 && detail === 3) {
      const e = i % 2 ? 1 : -1;
      strut(out, [x(i), lower[i], -z * e], [x(i + 1), lower[i + 1], z * e], 0.6, 0.5, ORANGE_DARK, 3, [0, 1, 0]);
      strut(out, [x(i), upper[i], z * e], [x(i + 1), upper[i + 1], -z * e], 0.6, 0.5, ORANGE_DARK, 3, [0, 1, 0]);
    }
    if (detail === 3 && i % 2 === 0) {
      // Crossed bracing between the two ribs' posts.
      strut(out, [x(i), upper[i], -z], [x(i), low(i), z], 0.6, 0.5, ORANGE_DARK, 3);
      strut(out, [x(i), low(i), -z], [x(i), upper[i], z], 0.6, 0.46, ORANGE_DARK, 3);
    }
  }
}

/** A four-legged braced tower under a viaduct, from the footings at `foot` to the truss. */
function bent(out, s0, s1, foot, ground, detail) {
  const n = detail === 3 ? 4 : 3,
    w = [0, 1.3, 0.9, 0.84][detail];
  const legs = [s0, s1].map((s) => [VIADUCT_Z, -VIADUCT_Z].map((u) => {
    const [x, y, z] = at(s, u, -8);
    return { top: [x, y, z], foot: [x, foot, z] };
  }));
  const point = (l, t) => l.foot.map((v, i) => v + (l.top[i] - v) * t);
  const c = centre((s0 + s1) / 2),
    along = [c.tx, 0, c.tz],
    across = [-c.tz, 0, c.tx];
  const height = Math.min(...legs.flat().map((l) => l.top[1])) - foot;
  const tiers = Math.max(1, Math.round(height / [0, 24, 12, 8][detail]));
  for (const l of legs.flat()) {
    if (detail === 1) {
      strut(out, [l.foot[0], ground, l.foot[2]], l.top, w, w * 0.95, ORANGE, 3, across, true);
      continue;
    }
    strut(out, l.foot, l.top, w, w * 0.95, ORANGE, n, across);
    abox(out, 'concrete', [l.foot[0] - 1.5, ground, l.foot[2] - 1.5], [l.foot[0] + 1.5, foot + 0.3, l.foot[2] + 1.5], PYLON_DARK);
  }
  for (let t = 0; t < tiers; t++) {
    const [a, b] = [t / tiers, (t + 1) / tiers];
    const face = (p, q, side) => {
      if (detail > 1) strut(out, point(p, b), point(q, b), w * 0.62, w * 0.5, ORANGE, 3, side);
      if (detail === 3 && side === across) {
        // Star bracing in the sides seen from beside the bridge.
        const mid = (l, m, f) => point(l, f).map((v, i) => (v + point(m, f)[i]) / 2);
        const m = mid(p, q, (a + b) / 2);
        const [e0, e1] = [mid(p, q, a), mid(p, q, b)];
        for (const [f, l] of [[a, p], [a, q], [b, p], [b, q]]) strut(out, point(l, f), m, 0.5, 0.4, ORANGE_LIGHT, 3, side);
        strut(out, e0, e1, 0.42, 0.36, ORANGE_LIGHT, 3, side);
        return;
      }
      if (detail === 1) {
        flat(out, point(p, a), point(q, b), 0.9, ORANGE_LIGHT, side);
        flat(out, point(q, a), point(p, b), 0.9, ORANGE_LIGHT, side);
        return;
      }
      if (detail === 2) {
        flat(out, point(p, a), point(q, b), 0.62, ORANGE_LIGHT, side);
        flat(out, point(q, a), point(p, b), 0.62, ORANGE_LIGHT, side);
        return;
      }
      strut(out, point(p, a), point(q, b), w * 0.6, w * 0.46, ORANGE_LIGHT, 3, side);
      strut(out, point(q, a), point(p, b), w * 0.6, w * 0.42, ORANGE_LIGHT, 3, side);
    };
    face(legs[0][0], legs[1][0], across);
    face(legs[0][1], legs[1][1], across);
    face(legs[0][0], legs[0][1], along);
    face(legs[1][0], legs[1][1], along);
  }
}

/** Curved truss viaducts and the abutments they end on. */
const VIADUCTS = [
  [S0 + 32, -1104],
  [1093.5, S1 - 13],
];
function viaducts(out, detail) {
  for (const [a, b] of VIADUCTS) {
    if (detail < 2) {
      run(out, 'steel', span(a, b, STEP[detail], CURVE[detail]), () => rect(-8.2, -0.7, -10.2, 10.2), ORANGE_DARK);
      continue;
    }
    const nodes = nodesFrom(a, b, PANEL);
    truss(out, nodes, VIADUCT_Z, -1.3, -8.1, detail);
    // Brackets carry the walks outside the trusses.
    nodes.forEach((s, i) => {
      if (detail === 2 && i % 2) return;
      for (const side of [1, -1]) {
        const along = centre(s);
        const [foot, tip] = [at(s, side * VIADUCT_Z, -3.7), at(s, outer(s, side) - side * 0.3, -1.05)];
        if (detail === 2) flat(out, foot, tip, 0.6, ORANGE, [along.tx, 0, along.tz]);
        else strut(out, foot, tip, 0.55, 0.4, ORANGE, 3, [along.tx, 0, along.tz]);
        if (detail === 3) strut(out, at(s, side * VIADUCT_Z, -0.95), at(s, outer(s, side) - side * 0.2, -0.95), 0.6, 0.36, ORANGE, 3, [along.tx, 0, along.tz]);
      }
    });
  }
  if (detail === 0) return;
  // Towers: along the road, feet, and how deep the footings go under the map's ground.
  for (const [a, b, foot, ground] of [
    [1146.6, 1161.8, 23.8, 9.5],
    [1215.4, 1230.8, 25.6, 9],
    [1281.5, 1297.3, 29.6, 14],
    [1348.5, 1364, 50.4, 30],
    [-1150.2, -1141.5, 27.7, 22],
    [-1198.4, -1189.6, 27.7, 20],
    [-1270.5, -1252.5, 42.4, 30],
  ])
    bent(out, a, b, foot, ground, detail);
}

/** The concrete blocks at both ends of the suspended spans, and the abutments of the viaducts. */
function anchorages(out, detail) {
  const s1 = { base: 0, tops: [72.2, 74.2, 75.9] },
    s2 = { base: 1, tops: [69, 70.9, 72.6], wall: 53.8 },
    n1 = { base: 24, tops: [72.2, 74.1, 75.6], wall: 56 },
    n2 = { base: 14, tops: [72.7, 74.8, 76.2], wide: 5.7, wall: 57 };
  pylons(out, -994.3, -984.3, s1, detail);
  pylons(out, -1104.4, -1094.4, s2, detail);
  pylons(out, 985, 994.4, n1, detail);
  if (detail > 0) pylons(out, 1084.8, 1093.9, n2, detail);
  // San Francisco: the anchorage block beside the fort, with a parapet.
  const block = (y, w, e, s, n) => [[s, w], [s, e], [n, e], [n, w]].map(([x, z]) => [x, y, z]);
  loft(out, 'concrete', [block(0, -27, 20, -1209, -1103), block(27.8, -21.6, 18.2, -1204, -1103)], PYLON);
  // Marin: the housing the cables run into.
  const h = deck(1048);
  loft(
    out,
    'concrete',
    [
      [1003, 1006, 26],
      [1013.4, 1013.5, h - 1],
    ].map(([a, , y]) => [[a, y, -19.2], [a, y, 19.2], [1086, y, 19.2], [1086, y, -19.2]]),
    PYLON,
  );
  if (detail > 0) {
    // The walks widen over it.
    for (const side of [1, -1]) {
      run(out, 'road', nodesFrom(1013.2, 1095, 41), () => rect(-1.1, 0.33, side * 12.9, side * 20.2), WALK);
      // The west parapet opens for the footbridge.
      for (const [a, b] of side > 0 ? [[1013.2, 1086]] : [[1013.2, 1022.4], [1025.6, 1086]]) if (detail > 1) run(out, 'steel', nodesFrom(a, b, 36), () => rect(0.2, 1.55, side * 20, side * 20.16), ORANGE);
    }
    abox(out, 'concrete', [996, 24, -23], [1086.5, 50.6, 23], PYLON_DARK);
  }
  if (detail > 1) {
    for (const [a, b, c, d] of [[-1204, -1202.9, -21.6, 18.2], [-1204, -1104, -21.6, -20.5], [-1204, -1104, 17.1, 18.2]]) abox(out, 'concrete', [a, 27.6, c], [b, 28.9, d], PYLON_DARK);
    // Recessed bays of the housing's long walls.
    for (const side of [1, -1])
      for (let i = 0; i < 6; i++) {
        const x = 1019 + i * 11.4;
        abox(out, 'concrete', [x, 50, Math.min(side * 18.6, side * 19.75)], [x + 2.6, h - 3.2, Math.max(side * 18.6, side * 19.75)], PYLON);
      }
    for (const side of [1, -1])
      for (const s of [1013.35, 1094.8]) run(out, 'steel', [s - 0.1, s + 0.1], () => rect(0.2, 1.5, side * 13.25, side * (s < 1020 ? 20.1 : 18.3)), ORANGE);
  }
  // Abutments: the road's last metres stand on concrete in the bank.
  for (const [a, b, y] of [[S0, S0 + 33, 40], [S1 - 14, S1, 44]]) {
    const ss = span(a, b, 50, detail < 2 ? 40 : 11);
    loft(
      out,
      'concrete',
      ss.map((s) => {
        const w = at(s, outer(s, -1) + 0.6, -0.55),
          e = at(s, outer(s, 1) - 0.6, -0.55);
        return [[w[0], y, w[2]], w, e, [e[0], y, e[2]]];
      }),
      PYLON_DARK,
    );
  }
}

/** Railings, median, lane lines and lamps. */
function furniture(out, detail) {
  if (detail < 2) return;
  const sections = [
    [S0 + 0.3, -TOWER - 10.7],
    [-TOWER + 10.7, TOWER - 10.7],
    [TOWER + 10.7, 1013.3],
    [1095, S1 - 0.3],
  ];
  const step = [0, 0, 120, 61][detail],
    curve = [0, 0, 24, 15][detail];
  for (const side of [1, -1]) {
    for (const [a, b] of sections) {
      const ss = span(a, b, step, curve);
      for (const y of detail === 3 ? [1.6, 1.12, 0.68] : [1.6]) run(out, 'steel', ss, (s) => rail(y, outer(s, side) - side * 0.1, y > 1.5 ? 0.2 : 0.11), ORANGE);
    }
    const ss = span(S0 + 3, S1 - 3, step, curve);
    for (const y of detail === 3 ? [1.55, 0.85] : [1.5]) run(out, 'steel', ss, (s) => rail(y, inner(s, side), y > 1.4 ? 0.2 : 0.12), ORANGE);
    if (detail < 3) continue;
    const posts = (a, b, gap, edge) => {
      for (const s of nodesFrom(a, b, gap)) {
        const u = edge(s);
        const c = centre(s);
        strut(out, at(s, u, -0.2), at(s, u, 1.5), 0.13, 0.13, ORANGE, 3, [c.tx, 0, c.tz]);
      }
    };
    for (const [a, b] of sections) posts(a, b, PANEL, (s) => outer(s, side) - side * 0.1);
    posts(S0 + 3, S1 - 3, 2 * PANEL, (s) => inner(s, side));
  }
  // The movable median, since 2015.
  run(out, 'concrete', span(S0 + 4, S1 - 4, step, curve), () => rect(-0.1, 0.8, -0.22, 0.22), BARRIER);
  if (detail < 3) return;
  const dash = (s, u, length, w) =>
    quad4(out, 'paint', at(s, u + w, 0.05), at(s + length, u + w, 0.05), at(s + length, u - w, 0.05), at(s, u - w, 0.05), LINE);
  for (let s = S0 + 6; s < S1 - 9; s += 14.6) for (const u of [-6.2, -3.1, 3.1, 6.2]) dash(s, u, 3.6, 0.09);
  // Lamps in pairs, leaning in over the road.
  for (let i = 0; i < 60; i++) {
    const s = S0 + 14 + i * 45.72;
    if (s > S1 - 10 || Math.abs(Math.abs(s) - TOWER) < 12 || Math.abs(Math.abs(s) - 989.5) < 6 || Math.abs(Math.abs(s) - 1095) < 9) continue;
    for (const side of [1, -1]) {
      const u = inner(s, side) + side * 0.35,
        c = centre(s),
        along = [c.tx, 0, c.tz];
      strut(out, at(s, u, 0), at(s, u, 7.4), 0.2, 0.2, ORANGE_DARK, 3, along);
      strut(out, at(s, u + side * 0.2, 7.2), at(s, u - side * 1.7, 7.95), 0.3, 0.26, ORANGE_DARK, 3, along);
      const [x, y, z] = at(s, u - side * 1.7, 7.85);
      abox(out, 'steel', [x - 0.26, y - 0.18, z - 0.4], [x + 0.26, y + 0.14, z + 0.4], LAMP);
    }
  }
}

/** The footbridge from the west walk to the hillside above the Marin anchorage. */
function footbridge(out, detail) {
  if (detail < 2) return;
  const [a, b] = [-19.6, -55.4];
  const y = (z) => deck(1024) + 0.33 - ((a - z) / (a - b)) * 1.45;
  const slab = (x0, x1, y0, y1, slot, color) =>
    loft(out, slot, [a, b].map((z) => [[x1, y(z) + y0, z], [x1, y(z) + y1, z], [x0, y(z) + y1, z], [x0, y(z) + y0, z]]).reverse(), color);
  slab(1022.7, 1025.3, -0.35, 0.02, 'road', WALK);
  for (const x of [1022.6, 1025.4]) {
    slab(x - 0.12, x + 0.12, -0.75, 0.1, 'steel', ORANGE);
    slab(x - 0.06, x + 0.06, 1.05, 1.18, 'steel', ORANGE);
    if (detail === 3) for (let z = a - 0.5; z > b; z -= 5.7) abox(out, 'steel', [x - 0.06, y(z) - 0.3, z - 0.06], [x + 0.06, y(z) + 1.1, z + 0.06], ORANGE);
  }
  abox(out, 'concrete', [1023, 48, -38.5], [1025, y(-38) - 0.2, -37.5], PYLON_DARK);
}

function build(out, detail) {
  decks(out, detail);
  cables(out, detail);
  for (const dir of [-1, 1]) tower(out, dir, detail);
  arch(out, detail);
  viaducts(out, detail);
  anchorages(out, detail);
  furniture(out, detail);
  footbridge(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['steel', 'concrete', 'road', 'paint'] });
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
