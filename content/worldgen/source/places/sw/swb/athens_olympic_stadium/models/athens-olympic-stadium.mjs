/**
 * Athens Olympic Stadium with the roof of 2004: a concrete bowl of 1982 whose field and lower stand lie
 * below the plaza, two upper stands on pairs of posts, and two steel double arches from which two curved
 * roof leaves of pale panels hang. X follows the long axis of the field to the south-south-east, +Z points
 * to the west side. Y = 0 is the plaza around the stadium. Plan lines follow OpenStreetMap relations
 * 2990743 and 2990744 and the field; heights come from cameras fitted to photographs of 2008 and 2014.
 */
import * as mesh from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import * as kit from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const { rgb } = kit;
/** All heights below are measured from the field, which lies this far under the plaza. */
const PLAZA = 9.2;
const low = (p) => [p[0], p[1] - PLAZA, p[2]];
const tri = (out, slot, a, b, c, color) => kit.tri(out, slot, low(a), low(b), low(c), color);
const quad4 = (out, slot, a, b, c, d, color) => kit.quad4(out, slot, low(a), low(b), low(c), low(d), color);
const fan = (out, slot, points, color) => kit.fan(out, slot, points.map(low), color);
const abox = (out, slot, a, b, color, options) => kit.abox(out, slot, low(a), low(b), color, options);
const extrude = (out, slot, ring, y0, y1, color) => kit.extrude(out, slot, ring, y0 - PLAZA, y1 - PLAZA, color);
const beam = (out, slot, a, b, w, d, color) => mesh.beam(out, slot, low(a), low(b), w, d, color);

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  leaf: { graph: 'membrane', slot: 'roof', roughness: 0.6, metallic: 0.02 },
  lining: {
    localRef: 'palette:#ffffff',
    name: 'light from below the roof panels',
    slot: 'roof',
    roughness: 0.8,
    metallic: 0,
  },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.05 },
  seats: { graph: 'metal_painted', slot: 'trim', roughness: 0.74, metallic: 0.02 },
  paint: { graph: 'stucco', slot: 'trim', roughness: 0.8, metallic: 0 },
  ground: {
    localRef: 'palette:#ffffff',
    name: 'track and grass',
    slot: 'foundation',
    roughness: 0.95,
    metallic: 0,
  },
  window: {
    localRef: 'palette:#ffffff',
    name: 'dark openings',
    slot: 'window',
    roughness: 0.6,
    metallic: 0.03,
  },
};
const concrete = rgb('c0bcb0'),
  pale = rgb('d2cfc4'),
  soffit = rgb('a29f95'),
  soffitB = rgb('8f8c83'),
  screen = rgb('b4bab1'),
  shade = rgb('4a4d4f'),
  dark = rgb('2c3033'),
  deck = rgb('a9a69d'),
  seatA = rgb('dcd8ca'),
  seatB = rgb('cfcbbd'),
  aisle = rgb('b1ada2'),
  white = rgb('eceae2'),
  tube = rgb('e4e7e6'),
  girder = rgb('dde1e1'),
  panel = rgb('a8bccb'),
  panelFar = rgb('83939e'),
  under = rgb('f6faf9'),
  lamp = rgb('f3f1e6'),
  rail = rgb('b4babc'),
  vip = rgb('6f93b8'),
  brown = rgb('a2604f'),
  track = rgb('a8574a'),
  apron = rgb('7f9d90'),
  grassA = rgb('5d8f3e'),
  grassB = rgb('659645');

/** Bottom of the walls, below the lowest ground around the stadium. */
const BASE = 3;
const PIT = -1;

/** Straight-line interpolation in a table of [x, value]. */
const look = (table, x) => {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 0; i + 1 < table.length; i++) {
    const [a, u] = table[i],
      [b, v] = table[i + 1];
    if (x <= b) return u + ((v - u) * (x - a)) / (b - a);
  }
  return table.at(-1)[1];
};
/** Triangle or quad turned so that it faces `dir`; quads may be slightly twisted. */
function face(out, slot, pts, dir, color) {
  const parts = pts.length === 4 ? [[pts[0], pts[1], pts[2]], [pts[0], pts[2], pts[3]]] : [pts];
  for (const [a, b, c] of parts) {
    const u = b.map((v, i) => v - a[i]),
      w = c.map((v, i) => v - a[i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (Math.hypot(...n) < 1e-5) continue;
    if (n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] > 0) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  }
}

// ---- Bowl ------------------------------------------------------------------------------------------

/** Ovals [half length, half width, exponent]: front wall, back of the lower stand, front and rim of the upper one. */
const WALL = [95.5, 54, 2.8];
const BACK = [121, 78, 2];
const FRONT = [116, 74.5, 2];
const RIM = [148, 98, 2];
const mix = (a, b, s) => a.map((v, i) => v + (b[i] - v) * s);
const point = (oval, t, y) => {
  const c = Math.cos(t),
    d = Math.sin(t),
    e = 2 / oval[2];
  return [oval[0] * Math.sign(c) * Math.abs(c) ** e, y, oval[1] * Math.sign(d) * Math.abs(d) ** e];
};
/** Angles that cut the arc from t0 to t1 of the middle oval into equal lengths. */
const cuts = (t0, t1, n) => {
  const m = 3000,
    len = [0];
  let p = point(BACK, t0, 0);
  for (let i = 1; i <= m; i++) {
    const q = point(BACK, t0 + ((t1 - t0) * i) / m, 0);
    len.push(len[i - 1] + Math.hypot(q[0] - p[0], q[2] - p[2]));
    p = q;
  }
  const out = [];
  for (let k = 0, i = 0; k <= n; k++) {
    while (i < m && len[i] < (len[m] * k) / n) i++;
    out.push(t0 + ((t1 - t0) * i) / m);
  }
  return out;
};
const HALVES = 72;
const ROUND = cuts(0, 2 * Math.PI, HALVES);
/** The upper stands leave both ends open; their end frames run parallel to the long axis, 15 m from it. */
const BAYS = 32;
const FIRST = Math.asin(14 / 74.5);
const LAST = Math.asin(15 / 98);
const SPLIT = cuts(FIRST, Math.PI - FIRST, BAYS);
/** Point on an upper stand: cut k from the south end (0 to 32), s from its front (0) to its rim (1). */
const upper = (side, k, s, y) => {
  const n = Math.min(BAYS - 1, Math.floor(k)),
    t = SPLIT[n] + (SPLIT[n + 1] - SPLIT[n]) * (k - n);
  const turn = (FIRST - LAST) * s * Math.max(0, 1 - Math.min(k, BAYS - k) / 5) * (k < BAYS / 2 ? -1 : 1);
  const oval = mix(FRONT, RIM, s);
  return [oval[0] * Math.cos(t + turn), y, side * oval[1] * Math.sin(t + turn)];
};
/** Surface between two ovals along a list of angles; it faces inward and up, or outward and down. */
function band(out, slot, angles, step, a, ya, b, yb, color, away = false) {
  for (let k = 0; k + 1 < angles.length; k += step) {
    const t = angles[k],
      e = angles[Math.min(k + step, angles.length - 1)];
    const q = [point(a, t, ya), point(a, e, ya), point(b, e, yb), point(b, t, yb)];
    quad4(out, slot, ...(away ? q.reverse() : q), color);
  }
}
/** Point on the straight slope between two ovals. */
const slope = (a, ya, b, yb, t, f) => {
  const p = point(a, t, ya),
    q = point(b, t, yb);
  return p.map((v, i) => v + (q[i] - v) * f);
};
/** Rows of seats between two ovals, with a stair at every `every`th cut. */
function seats(out, angles, step, a, ya, b, yb, rows, every) {
  for (let k = 0; k + 1 < angles.length; k += step) {
    const t = angles[k],
      e = angles[Math.min(k + step, angles.length - 1)];
    for (let i = 0; i < rows; i++) {
      const at = (u, f) => slope(a, ya, b, yb, u, f / rows);
      face(out, 'seats', [at(t, i), at(e, i), at(e, i + 1), at(t, i + 1)], [0, 1, 0], i % 2 ? seatB : seatA);
    }
  }
  if (!every) return;
  for (let k = every; k < angles.length - 1; k += every) {
    const w = 0.55;
    const p = point(a, angles[k], ya + 0.08),
      q = point(b, angles[k], yb + 0.08);
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]),
      nx = (-(q[2] - p[2]) / l) * w,
      nz = ((q[0] - p[0]) / l) * w;
    face(out, 'paint', [[p[0] - nx, p[1], p[2] - nz], [p[0] + nx, p[1], p[2] + nz], [q[0] + nx, q[1], q[2] + nz], [q[0] - nx, q[1], q[2] - nz]], [0, 1, 0], aisle);
  }
}

/** Ground around the stadium over the plaza, every 15 degrees from the south end over the west side. */
const AROUND = [0.5, 0.6, 0.4, 0, -0.4, 0.2, -0.1, -0.8, 0.2, 0.55, -0.2, -1.05, -1.3, -0.95, -0.45, 0, 0.9, 2.5, 3.3, 3.7, 3.65, 0.9, 0.8, 0.75, 0.5];
const EDGE = mix(BACK, RIM, 1.02);
/** Plan outline of the opening in the terrain: the middle of the curb around the gallery. */
export const outline = (count = 72) =>
  Array.from({ length: count }, (_, i) => {
    const [x, , z] = point([EDGE[0] + 0.25, EDGE[1] + 0.25, 2], (2 * Math.PI * i) / count, 0);
    return [+x.toFixed(2), +z.toFixed(2)];
  });
const curb = (t) => {
  const v = (t / (2 * Math.PI)) * 24,
    i = Math.min(23, Math.floor(v));
  return PLAZA + Math.max(0.4, AROUND[i] + (AROUND[i + 1] - AROUND[i]) * (v - i) + 0.35);
};

/** Cuts of the bowl on the skyline level: equal rise of the arc over each chord, about 2 m. */
const FAR = [0, 3, 6, 9, 13, 18, 23, 27, 30, 33].flatMap((k) => [k, k + 36]).sort((a, b) => a - b).concat(72);

/** Skyline bowl: one slope of seats, then gallery and curb in one; its edge stays outside the opening in the terrain. */
function farStand(out) {
  const angles = FAR.map((k) => ROUND[k]);
  const wide = [EDGE[0] + 2.6, EDGE[1] + 2.6, 2];
  seats(out, angles, 1, WALL, 0, BACK, PLAZA, 1, 0);
  for (let k = 0; k + 1 < angles.length; k++) {
    const [t, e] = [angles[k], angles[k + 1]];
    face(out, 'concrete', [point(BACK, t, PLAZA), point(BACK, e, PLAZA), point(wide, e, curb(e)), point(wide, t, curb(t))], [0, 1, 0], deck);
    quad4(out, 'concrete', point(wide, e, BASE), point(wide, t, BASE), point(wide, t, curb(t)), point(wide, e, curb(e)), pale);
  }
}

function lowerStand(out, detail) {
  if (detail < 1) return farStand(out);
  const step = detail > 1 ? 1 : 3;
  band(out, 'paint', ROUND, step, WALL, 0, WALL, 2.3, pale);
  seats(out, ROUND, step, WALL, 2.3, BACK, PLAZA, detail > 2 ? 10 : detail > 1 ? 4 : 1, detail > 1 ? 2 : 0);
  // Gallery behind the last row, level with the plaza, and the wall that holds the ground around it.
  band(out, 'concrete', ROUND, step, BACK, PLAZA, EDGE, PLAZA, deck);
  const wide = [EDGE[0] + 0.5, EDGE[1] + 0.5, 2];
  // The curb keeps all cuts on every level, because the opening in the terrain follows it.
  if (step > 1) for (let k = 0; k < HALVES; k += step) face(out, 'concrete', [0, 1, 2, 3].map((i) => point(EDGE, ROUND[k + i], PLAZA)), [0, 1, 0], deck);
  for (let k = 0; k < HALVES; k++) {
    const t = ROUND[k],
      e = ROUND[k + 1];
    const p = (o, u, y) => point(o, u, y);
    quad4(out, 'concrete', p(EDGE, t, PLAZA), p(EDGE, e, PLAZA), p(EDGE, e, curb(e)), p(EDGE, t, curb(t)), pale);
    quad4(out, 'concrete', p(EDGE, t, curb(t)), p(EDGE, e, curb(e)), p(wide, e, curb(e)), p(wide, t, curb(t)), pale);
    quad4(out, 'concrete', p(wide, e, BASE), p(wide, t, BASE), p(wide, t, curb(t)), p(wide, e, curb(e)), pale);
  }
  // Blue seats in the middle of the west side.
  if (detail > 1)
    for (let k = 0; k + 1 < HALVES; k++) {
      const x = point(BACK, (ROUND[k] + ROUND[k + 1]) / 2, 0);
      if (x[2] < 0 || x[0] < 4 || x[0] > 54) continue;
      const at = (u, f, y) => slope(WALL, 2.3 + y, BACK, PLAZA + y, u, f);
      const g = (ROUND[k + 1] - ROUND[k]) * 0.09;
      face(out, 'seats', [at(ROUND[k] + g, 0.45, 0.09), at(ROUND[k + 1] - g, 0.45, 0.09), at(ROUND[k + 1] - g, 0.97, 0.09), at(ROUND[k] + g, 0.97, 0.09)], [0, 1, 0], vip);
    }
  // Way to the field on the west side: a light box in the stand with a dark door.
  abox(out, 'paint', [-3.5, 0, 53.3], [7, 3.3, 59], pale, { bottom: false });
  quad4(out, 'window', [3.4, 0.05, 53.24], [1, 0.05, 53.24], [1, 2.9, 53.24], [3.4, 2.9, 53.24], dark);
  // A video board with side braces at each end, where the upper stand is left out.
  for (const s of [-1, 1]) {
    const x = s * 127;
    abox(out, 'steel', [x - 0.7, 11.5, -7.4], [x + 0.7, 21.3, 7.4], rail);
    const w = (z, y) => [x - s * 0.75, y, z];
    face(out, 'window', [w(-7, 11.9), w(7, 11.9), w(7, 20.9), w(-7, 20.9)], [-s, 0, 0], dark);
    if (detail < 2) continue;
    for (const z of [-6.6, 6.6]) {
      abox(out, 'steel', [x - 0.35, PLAZA, z - 0.35], [x + 0.35, 11.6, z + 0.35], rail, { bottom: false });
      beam(out, 'steel', [x + s * 0.4, 20.8, z], [x + s * 0.4, 15, z * 1.9], 0.35, 0.35, rail);
      beam(out, 'steel', [x + s * 0.4, 15, z * 1.9], [x + s * 0.4, PLAZA - 0.1, z * 1.9], 0.35, 0.35, rail);
    }
  }
}

function upperStands(out, detail) {
  const step = detail > 1 ? 1 : detail > 0 ? 4 : 8;
  for (const side of [1, -1]) {
    const at = (k, s, y) => upper(side, k, s, y);
    const strip = (slot, s0, y0, s1, y1, color, way, every = step) => {
      for (let k = 0; k < BAYS; k += every) {
        const m = at(k + every / 2, 1, 0);
        const dir = way === 'in' ? [-m[0], 0.01, -m[2]] : way === 'out' ? [m[0], 0, m[2]] : [0, way === 'up' ? 1 : -1, 0];
        face(out, slot, [at(k, s0, y0), at(k + every, s0, y0), at(k + every, s1, y1), at(k, s1, y1)], dir, color);
      }
    };
    // Front parapet: it stands above the first row, so its back and its top show over the rim.
    strip('paint', 0, 11.7, 0, 13.6, pale, 'in');
    strip('paint', 0.012, 12.9, 0.012, 13.6, pale, 'out');
    strip('paint', 0, 13.6, 0.012, 13.6, pale, 'up');
    const rows = detail > 2 ? 14 : detail > 1 ? 4 : 1;
    const seatY = (s) => 12.9 + 13.3 * s;
    for (let i = 0; i < rows; i++) strip('seats', i / rows, seatY(i / rows), (i + 1) / rows, seatY((i + 1) / rows), i % 2 ? seatB : seatA, 'up');
    const ribs = detail > 2 ? 9 : 1;
    for (let i = 0; i < ribs; i++) strip('concrete', i / ribs, 11.7 + (12.6 * i) / ribs, (i + 1) / ribs, 11.7 + (12.6 * (i + 1)) / ribs, i % 2 ? soffitB : soffit, 'down');
    strip('concrete', 1, 24.3, 1, 27.2, pale, 'out');
    if (detail < 2) {
      // One sheet for all screens; its inner side shows at the ends of the stands.
      strip('paint', 0.84, PLAZA, 0.62, 19.35, screen, 'out');
      strip('paint', 0.834, PLAZA, 0.614, 19.35, screen, 'in');
    }
    if (detail > 0) {
      strip('concrete', 0.985, 25.9, 0.985, 27.2, pale, 'in');
      strip('concrete', 0.985, 27.2, 1, 27.2, pale, 'up');
    }
    // Pairs of leaning beams on posts at every second cut; the outermost ones close the ends.
    const every = detail > 1 ? 2 : detail > 0 ? 4 : 32;
    for (let k = 0; k <= BAYS; k += every) {
      const p = at(k, 0, 0),
        q = at(k, 1, 0),
        l = Math.hypot(q[0] - p[0], q[2] - p[2]),
        d = [(q[0] - p[0]) / l, (q[2] - p[2]) / l];
      const near = at(Math.max(0, k - 1), 0, 0),
        far = at(Math.min(BAYS, k + 1), 0, 0);
      let n = [-d[1], d[0]];
      if (n[0] * (far[0] - near[0]) + n[1] * (far[2] - near[2]) < 0) n = [d[1], -d[0]];
      const end = k === 0 ? 1 : k === BAYS ? -1 : 0;
      const offsets = end ? [end * 0.4, end * 4.6] : [-2.1, 2.1];
      offsets.forEach((o, j) => {
        const spot = (s, y, e) => [p[0] + d[0] * l * s + n[0] * (o + e), y, p[2] + d[1] * l * s + n[1] * (o + e)];
        const plate = (shape, w = 0.4) => {
          const c = shape.reduce((v, [s, y]) => [v[0] + s / shape.length, v[1] + y / shape.length], [0, 0]);
          for (const e of [-w, w]) face(out, 'concrete', shape.map(([s, y]) => spot(s, y, e)), [n[0] * e, 0, n[1] * e], concrete);
          shape.forEach((a, i) => {
            const b = shape[(i + 1) % shape.length],
              m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]];
            // Normal of the edge in the plane of the plate, turned away from its middle.
            const r0 = [(b[0] - a[0]) * l, b[1] - a[1]],
              nn = [r0[1], -r0[0]],
              f = nn[0] * m[0] * l + nn[1] * m[1] > 0 ? 1 : -1;
            face(out, 'concrete', [spot(...a, -w), spot(...a, w), spot(...b, w), spot(...b, -w)], [d[0] * nn[0] * f, nn[1] * f, d[1] * nn[0] * f], concrete);
          });
        };
        const outer = end && j === 0;
        if (detail < 1 && !outer) return;
        plate(outer ? [[-0.01, 10.6], [1.01, 23], [1.01, 28], [-0.01, 14.4]] : [[0, 10.6], [1, 23], [1, 24.25], [0, 11.65]]);
        if (detail > 0) plate([[0.76, 7], [0.88, 7], [0.88, 22.6], [0.76, 21.1]], 0.45);
      });
      if (detail < 2) continue;
      // Between the two posts: a low wall and a light screen that leans in above it.
      const o = end ? end * 2.5 : 0;
      const t = (s, y, e) => [p[0] + d[0] * l * s + n[0] * (o + e), y, p[2] + d[1] * l * s + n[1] * (o + e)];
      for (const [s0, y0, s1, y1, color] of [[0.82, PLAZA, 0.82, 11.4, pale], [0.8, 11.4, 0.66, 17.2, white]]) {
        // Narrow sides of the wall and of the screen.
        for (const e of [1.6, -1.6]) face(out, 'paint', [t(s0 - 0.006, y0, e), t(s0 + 0.006, y0, e), t(s1 + 0.006, y1, e), t(s1 - 0.006, y1, e)], [n[0] * e, 0, n[1] * e], color);
        for (const e of [1, -1]) face(out, 'paint', [t(s0 + e * 0.006, y0, -1.6), t(s0 + e * 0.006, y0, 1.6), t(s1 + e * 0.006, y1, 1.6), t(s1 + e * 0.006, y1, -1.6)], [d[0] * e, 0, d[1] * e], color);
      }
      face(out, 'paint', [t(0.794, 11.4, -1.6), t(0.794, 11.4, 1.6), t(0.826, 11.4, 1.6), t(0.826, 11.4, -1.6)], [0, 1, 0], pale);
    }
    // Three press boxes on the west rim.
    if (side > 0 && detail > 0)
      for (const [x0, x1] of [[22.5, 38], [2, 18], [-18.5, -3]]) {
        const z = (x) => 98 * Math.sqrt(1 - (x / 148) ** 2) - 0.6;
        const p = (x, d, y) => [x, y, z(x) + d];
        const block = (d0, d1, y0, y1, e, color) => {
          const [a, b] = [x0 - e, x1 + e];
          const ring = [[a, d0], [b, d0], [b, d1], [a, d1]],
            m = p((a + b) / 2, (d0 + d1) / 2, 0);
          ring.forEach((v, i) => {
            const w = ring[(i + 1) % 4],
              g = [(p(...v, 0)[0] + p(...w, 0)[0]) / 2 - m[0], 0, (p(...v, 0)[2] + p(...w, 0)[2]) / 2 - m[2]];
            face(out, 'paint', [p(...v, y0), p(...w, y0), p(...w, y1), p(...v, y1)], g, color);
          });
          face(out, 'paint', ring.map((v) => p(...v, y1)), [0, 1, 0], color);
          face(out, 'paint', ring.map((v) => p(...v, y0)), [0, -1, 0], color);
        };
        block(-1.5, 5, 26.4, 27.6, 0.9, white);
        block(0, 4.8, 27.6, 33, 0, white);
        face(out, 'window', [p(x0 + 0.6, -0.06, 28.4), p(x1 - 0.6, -0.06, 28.4), p(x1 - 0.6, -0.06, 32.3), p(x0 + 0.6, -0.06, 32.3)], [0, 0, -1], dark);
      }
    if (detail < 2) continue;
    // Stairs between the seats.
    for (let k = 1; k < BAYS; k += 2) {
      const a = at(k, 0, seatY(0) + 0.08),
        b = at(k, 0.982, seatY(0.982) + 0.08);
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]),
        nx = (-(b[2] - a[2]) / l) * 0.6,
        nz = ((b[0] - a[0]) / l) * 0.6;
      face(out, 'paint', [[a[0] - nx, a[1], a[2] - nz], [a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], [b[0] - nx, b[1], b[2] - nz]], [0, 1, 0], aisle);
    }
    // Eight gates open in the slope just above the front: a dark mouth inside a low wall on three sides.
    for (let k = 2; k < BAYS; k += 4) {
      const p = at(k, 0, 0),
        q = at(k, 1, 0),
        l = Math.hypot(q[0] - p[0], q[2] - p[2]),
        d = [(q[0] - p[0]) / l, (q[2] - p[2]) / l],
        n = [-d[1], d[0]];
      const run = 5.4,
        w = 2.4,
        rise = (13.3 / l) * run;
      // Point u along the front, f from the front (0) to the back (1) of the gate, h above the seats.
      const spot = (u, f, h) => [p[0] + d[0] * (0.5 + run * f) + n[0] * u, 13.1 + rise * f + h, p[2] + d[1] * (0.5 + run * f) + n[1] * u];
      face(out, 'window', [spot(-w, 0, 0.12), spot(w, 0, 0.12), spot(w, 1, 0.12), spot(-w, 1, 0.12)], [0, 1, 0], dark);
      const low3 = (u0, f0, u1, f1, inside) => {
        const o = [inside[0] * 0.3, inside[1] * (0.3 / run)];
        const a = [u0, f0],
          b = [u1, f1],
          c = [u1 - o[0], f1 - o[1]],
          e = [u0 - o[0], f0 - o[1]];
        const T = 1.05;
        const turn = [n[0] * inside[0] + d[0] * inside[1], 0, n[1] * inside[0] + d[1] * inside[1]];
        face(out, 'paint', [spot(...a, 0), spot(...b, 0), spot(...b, T), spot(...a, T)], turn, white);
        face(out, 'paint', [spot(...e, 0), spot(...c, 0), spot(...c, T), spot(...e, T)], turn.map((v) => -v), white);
        face(out, 'paint', [spot(...a, T), spot(...b, T), spot(...c, T), spot(...e, T)], [0, 1, 0], white);
      };
      low3(-w, 0, -w, 1, [1, 0]);
      low3(w, 0, w, 1, [-1, 0]);
      low3(-w, 1, w, 1, [0, -1]);
    }
    if (side > 0) {
      // Rooms with wide windows on the west gallery, one between each two pairs of posts.
      for (let k = 6; k < 26; k += 2) {
        const c = (u, s, y) => at(k + u, s, y);
        const [a, b, e, f] = [[0.42, 0.3], [1.58, 0.3], [1.58, 0.56], [0.42, 0.56]];
        const m = at(k + 1, 0.4, 0),
          top = (s) => 11.6 + 12.6 * s;
        for (const [v, w] of [[a, b], [b, e], [e, f], [f, a]]) {
          const g = [(c(...v, 0)[0] + c(...w, 0)[0]) / 2 - m[0], 0, (c(...v, 0)[2] + c(...w, 0)[2]) / 2 - m[2]];
          face(out, 'paint', [c(...v, PLAZA), c(...w, PLAZA), c(...w, top(w[1])), c(...v, top(v[1]))], g, pale);
        }
        face(out, 'window', [c(0.5, 0.294, 10), c(1.5, 0.294, 10), c(1.5, 0.294, 12.9), c(0.5, 0.294, 12.9)], [-m[0], 0, -m[2]], dark);
      }
    }
    // Leaning screens close the gallery between the pairs of posts.
    for (let k = 0; k < BAYS; k += 2) {
      const m = at(k + 1, 1, 0);
      for (const e of [1, -1]) {
        const v = (u, s, y) => at(k + u, s + e * 0.004, y);
        face(out, 'paint', [v(0.34, 0.62, 19.35), v(1.66, 0.62, 19.35), v(1.66, 0.84, PLAZA + 0.9), v(0.34, 0.84, PLAZA + 0.9)], [m[0] * e, 0, m[2] * e], screen);
      }
    }
    if (detail < 3) continue;
    for (let k = 0; k < BAYS; k += 2) {
      // Bars of the leaning screens, and nine flag poles on the rim of each bay.
      for (const u of [0.34, 0.6, 0.87, 1.13, 1.4, 1.66]) beam(out, 'steel', at(k + u, 0.625, 19.3), at(k + u, 0.852, PLAZA), 0.2, 0.2, rail);
      for (let j = 0; j < 9; j++) {
        const [x, , z] = at(k + 0.28 + j * 0.18, 0.992, 0);
        if (side > 0 && x > -20 && x < 39.5) continue;
        abox(out, 'steel', [x - 0.05, 27, z - 0.05], [x + 0.05, 30.6, z + 0.05], rail, { bottom: false });
      }
    }
  }
}

// ---- Roof ------------------------------------------------------------------------------------------

/** Plan lines of the two leaves as [x, distance from the long axis]; the leaves touch at both ends. */
const LEAVES = [
  {
    s: 1,
    tube: [[-154, 68.5], [150, 68.5]],
    inner: [[-136.7, 0.05], [-133.4, 9.6], [-127.1, 18.3], [-118, 25.7], [-104.4, 33.4], [-85, 43.7], [-59.6, 53.4], [-31.1, 60.3], [-4.3, 63.1], [17.8, 62.9], [40, 60.7], [59.7, 54.1], [80.5, 43.7], [96.3, 34], [108.7, 24.1], [116.8, 11.6], [122.2, 2.4]],
    outer: [[-134.4, 79.4], [-130.5, 80.8], [-118.1, 84.6], [-70.8, 94.5], [-25.7, 98], [17, 98.2], [73.1, 93.4], [126.2, 82.1]],
  },
  {
    s: -1,
    tube: [[-154, 69.5], [150, 67]],
    inner: [[-136.7, 0.05], [-134.3, 13.1], [-129.9, 22.3], [-122.1, 31.7], [-110.5, 39.4], [-94.7, 47.3], [-74.5, 55.8], [-52, 60.9], [-32.6, 64.8], [-9.1, 65.8], [13.5, 64.8], [35.5, 61.4], [55.9, 55.2], [73.1, 48.3], [91.1, 39.3], [107.1, 29.3], [115.7, 21.5], [120.4, 11.5], [122.2, -1.6]],
    outer: [[-134, 80.9], [-125.1, 83.4], [-106.9, 88.5], [-84.6, 94.5], [-62.5, 98.5], [-36.2, 102], [-13.2, 103.2], [15.4, 102], [41.1, 98.4], [70.3, 92.3], [102.5, 84], [129, 76.3]],
  },
];
/** Heights over the distance from the middle, read from two photographs through fitted cameras. */
const LOW_TUBE = [[0, 46.5], [15, 45.9], [25, 44.8], [35, 43.1], [52, 39.3], [71, 35.1], [94, 30.1], [107, 27.5], [120, 24.7], [130, 22.4], [141, 20.8], [153, 19.6]];
const INNER_EDGE = [[0, 49.4], [20, 48.9], [35, 47.9], [48, 46.4], [58, 44.6], [70, 42.9], [80, 41.6], [90, 40.6], [100, 39.7], [111, 38.8], [111.5, 38.8], [120, 38.6], [131, 39.2]];
const OUTER_EDGE = [[0, 37], [20, 36.4], [35, 34.9], [45, 33.7], [55, 32.3], [65, 30.9], [90, 27.5], [110, 25], [131, 22]];
const MID = -2;
/** Upper arch: part of a circle, 304 m between the feet, its top 72 m above the plaza. */
const RISE = 70.4;
const RADIUS = (152 ** 2 + RISE ** 2) / (2 * RISE);
const arch = (x) => PLAZA + Math.sqrt(RADIUS ** 2 - (x - MID) ** 2) - RADIUS + RISE;
/** The arch ends on the lower tube, 141 m from the middle. */
const JOIN = 141;

function pipe(out, path, r, sides, color) {
  const rings = path.map((p, i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    return Array.from({ length: sides }, (_, k) => {
      const t = (2 * Math.PI * (k + 0.5)) / sides,
        c = Math.cos(t) * r,
        d = Math.sin(t) * r;
      return [p[0] + n[0] * d, p[1] + n[1] * d, p[2] + c];
    });
  });
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const j = (k + 1) % sides;
      const q = [rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]];
      const m = [0, 1, 2].map((v) => (q[0][v] + q[1][v] + q[2][v] + q[3][v]) / 4 - (path[i][v] + path[i + 1][v]) / 2);
      face(out, 'steel', q, m, color);
    }
  for (const [ring, e] of [[rings[0], -1], [rings.at(-1), 1]]) for (let k = 1; k + 1 < sides; k++) face(out, 'steel', [ring[0], ring[k], ring[k + 1]], [e, 0, 0], color);
}

/** Tube along any path. */
function rod(out, path, r, sides, color) {
  const rings = path.map((p, i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      d = b.map((v, c) => (v - a[c]) / l);
    const h = Math.hypot(d[0], d[2]),
      u = [-d[2] / h, 0, d[0] / h],
      w = [d[1] * u[2], d[2] * u[0] - d[0] * u[2], -d[1] * u[0]];
    return Array.from({ length: sides }, (_, k) => {
      const t = (2 * Math.PI * (k + 0.5)) / sides;
      return p.map((v, c) => v + r * (u[c] * Math.cos(t) + w[c] * Math.sin(t)));
    });
  });
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const q = [rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]];
      face(out, 'steel', q, [0, 1, 2].map((c) => (q[0][c] + q[1][c] + q[2][c] + q[3][c]) / 4 - (path[i][c] + path[i + 1][c]) / 2), color);
    }
  for (const [ring, a, b] of [[rings[0], path[1], path[0]], [rings.at(-1), path.at(-2), path.at(-1)]])
    for (let k = 1; k + 1 < sides; k++) face(out, 'steel', [ring[0], ring[k], ring[k + 1]], b.map((v, c) => v - a[c]), color);
}

function leafRoof(out, L, detail) {
  const { s } = L;
  const N = detail > 1 ? 52 : detail > 0 ? 18 : 8;
  const at = (table, x, y) => [x, y, s * look(table, x)];
  const stations = Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N,
      xi = -136.7 + 258.9 * u,
      xt = -134.7 + (s > 0 ? 260.3 : 261.6) * u,
      xo = L.outer[0][0] + (L.outer.at(-1)[0] - L.outer[0][0]) * u;
    return [
      at(L.inner, xi, look(INNER_EDGE, Math.abs(xi + 5)) + 0.7),
      at(L.tube, xt, look(LOW_TUBE, Math.abs(xt - MID)) + 2.1),
      at(L.outer, xo, look(OUTER_EDGE, Math.abs(xo + 5)) + 0.7),
    ];
  });
  const drop = (p, d) => [p[0], p[1] - d, p[2]];
  const T = 0.35;
  for (let i = 0; i < N; i++) {
    const a = stations[i],
      b = stations[i + 1];
    for (let j = 0; j < 2; j++) {
      face(out, 'leaf', [a[j], b[j], b[j + 1], a[j + 1]], [0, 1, 0], detail > 0 ? panel : panelFar);
      face(out, 'lining', [drop(a[j], T), drop(b[j], T), drop(b[j + 1], T), drop(a[j + 1], T)], [0, -1, 0], under);
    }
    for (const [j, z] of [[0, -s], [2, s]]) face(out, 'steel', [a[j], b[j], drop(b[j], T), drop(a[j], T)], [0, 0, z], girder);
  }
  for (const [q, e] of [[stations[0], -1], [stations[N], 1]]) for (let j = 0; j < 2; j++) face(out, 'steel', [q[j], q[j + 1], drop(q[j + 1], T), drop(q[j], T)], [e, 0, 0], girder);

  // The lower tube runs through the leaf; the upper arch ends on it above the piers.
  const zt = (x) => s * look(L.tube, x);
  const n = detail > 2 ? 40 : detail > 1 ? 26 : detail > 0 ? 14 : 8;
  const sides = detail > 2 ? 14 : detail > 1 ? 8 : detail > 0 ? 6 : 4;
  const half = Math.asin(JOIN / RADIUS);
  pipe(out, Array.from({ length: n + 1 }, (_, i) => {
    const x = MID + RADIUS * Math.sin(-half + (2 * half * i) / n);
    return [x, arch(x), zt(x)];
  }), 1.6, sides, tube);
  const m = detail > 2 ? 40 : detail > 1 ? 26 : detail > 0 ? 12 : 6;
  pipe(out, Array.from({ length: m + 1 }, (_, i) => {
    const x = MID - 153 + (306 * i) / m;
    return [x, look(LOW_TUBE, Math.abs(x - MID)), zt(x)];
  }), 1.8, sides, tube);
  // A leaning strut below each end of the lower tube, and the end tube from the tip of the leaf to the arch.
  for (const e of [-1, 1]) {
    const x = MID + e * 135,
      z = zt(x);
    rod(out, [[MID + e * 152, 20.2, zt(MID + e * 152)], [x, 6.8, z]], 2.3, detail > 2 ? 12 : detail > 1 ? 8 : 4, pale);
    if (detail > 0) abox(out, 'concrete', [MID + e * 137.5 - 5, BASE, z - 4.5], [MID + e * 137.5 + 5, PLAZA + 0.7, z + 4.5], pale, { bottom: false });
    const tip = e < 0 ? [-137.8, 42.6, -0.6 + s * 0.3] : [122.4, 41.8, 1.2 + s * 0.3];
    const foot = e < 0 ? -139 : 127;
    const last = [foot, arch(foot), zt(foot)];
    const count = detail > 1 ? 4 : 1;
    rod(out, Array.from({ length: count + 1 }, (_, i) => tip.map((v, c) => v + ((last[c] - v) * i) / count + (c === 1 ? Math.sin((Math.PI * i) / count) * -1.2 * (count > 1 ? 1 : 0) : 0))), 0.85, detail > 2 ? 10 : detail > 1 ? 6 : 4, tube);
  }
  if (detail < 1) return;

  // Girders on both sides of the lower tube, lamps along both edges, and cables from the arch.
  const hanger = (x, to, thick) => beam(out, 'steel', [x, arch(x), zt(x)], to, thick, thick, rail);
  const inner = (x) => at(L.inner, x, look(INNER_EDGE, Math.abs(x + 5)) + 0.6);
  const outer = (x) => at(L.outer, x, look(OUTER_EDGE, Math.abs(x + 5)) + 0.6);
  // Nine heavy hangers about 30 m apart carry the inner edge; those of the outer edge are an estimate.
  for (const x of [102, 78, 49, 19, -14, -43, -71, -94, -116]) hanger(x, inner(x), detail > 1 ? 0.3 : 0.45);
  if (detail > 1) for (let x = -115; x < 113; x += 15) hanger(x, outer(x), 0.2);
  if (detail < 2) return;
  stations.forEach(([a, t, b]) => {
    const lift = (p, d) => [p[0], p[1] - d, p[2]];
    if (Math.abs(a[2] - t[2]) > 4) beam(out, 'steel', lift(t, 0.95), lift(a, 0.65), 0.34, 0.8, girder);
    beam(out, 'steel', lift(t, 0.95), lift(b, 0.65), 0.34, 0.8, girder);
  });
  for (const j of [0, 2]) {
    const z = j ? s * 0.5 : -s * 0.5;
    const edge = stations.map((q) => [q[j][0], q[j][1] - 1.25, q[j][2] + z]);
    for (let i = 0; i < N; i += 2) beam(out, 'steel', edge[i], edge[i + 2], 0.6, 0.14, rail);
    if (detail > 2)
      for (let i = 1; i < N; i++) {
        const [x, y, w] = edge[i];
        abox(out, 'paint', [x - 0.55, y - 0.75, w - 0.35], [x + 0.55, y - 0.1, w + 0.35], lamp);
      }
  }
}

/** The slim cauldron of the Games of 2004 on its two legs at the north end, under the meeting roof tips. */
function cauldron(out, detail) {
  if (detail < 1) return;
  const sides = detail > 2 ? 10 : detail > 1 ? 6 : 4;
  const x = -139,
    z = -0.6;
  const body = [[19.8, 0.08], [24, 0.55], [29, 0.85], [35, 0.85], [41, 0.6], [45.6, 0.12]];
  const rings = body.map(([y, r]) => Array.from({ length: sides }, (_, k) => [x + r * Math.cos((2 * Math.PI * k) / sides), y, z + r * Math.sin((2 * Math.PI * k) / sides)]));
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const j = (k + 1) % sides,
        a = (2 * Math.PI * (k + 0.5)) / sides;
      face(out, 'steel', [rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]], [Math.cos(a), 0, Math.sin(a)], tube);
    }
  face(out, 'steel', rings.at(-1).slice(0, 4), [0, 1, 0], tube);
  for (const e of [-1, 1]) {
    beam(out, 'steel', [x, 29, z + e * 1.1], [-146.5, PLAZA - 1.6, z + e * 3], 0.75, 0.75, tube);
    abox(out, 'concrete', [-148, BASE, z + e * 3 - 1.2], [-145, PLAZA + 0.4, z + e * 3 + 1.2], pale, { bottom: false });
  }
}

// ---- Field -----------------------------------------------------------------------------------------

function field(out, detail) {
  const n = detail > 1 ? 14 : detail > 0 ? 6 : 3;
  const oblong = (r) => {
    const pts = [];
    for (const s of [1, -1])
      for (let i = 0; i <= n; i++) {
        const a = (s > 0 ? -Math.PI / 2 : Math.PI / 2) + (Math.PI * i) / n;
        pts.push([s * 42.2 + r * Math.cos(a), r * Math.sin(a)]);
      }
    return pts;
  };
  const cutsHere = detail > 0 ? ROUND.slice(0, HALVES).filter((_, k) => detail > 1 || k % 3 === 0) : FAR.slice(0, -1).map((k) => ROUND[k]);
  const wall = [];
  for (const t of cutsHere) {
    const [x, , z] = point(WALL, t, 0);
    wall.push([x, z]);
  }
  if (detail > 0) extrude(out, 'ground', wall, PIT, 0, brown);
  else fan(out, 'ground', wall.map(([x, z]) => [x, 0, z]).reverse(), brown);
  const flat = (x0, x1, z0, z1, y, color) => quad4(out, 'ground', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  if (detail > 0) {
    for (const s of [-1, 1]) flat(-46, 46, s > 0 ? 46.6 : -52.6, s > 0 ? 52.6 : -46.6, 0.05, apron);
    extrude(out, 'ground', oblong(46.8), 0, 0.09, track);
    extrude(out, 'ground', oblong(36.4), 0.05, 0.13, brown);
  }
  const stripes = detail > 1 ? 14 : detail > 0 ? 7 : 1;
  for (let i = 0; i < stripes; i++) {
    const a = -55.3 + (110.6 * i) / stripes,
      b = -55.3 + (110.6 * (i + 1)) / stripes;
    flat(a, b, -34.9, 34.9, 0.17, i % 2 ? grassB : grassA);
  }
  if (detail < 2) return;
  const w = 0.12,
    y = 0.21;
  for (const z of [-34, 34]) flat(-52.5, 52.5, z - w, z + w, y, white);
  for (const x of [-52.5, 0, 52.5]) flat(x - w, x + w, -34, 34, y, white);
  for (const s of [-1, 1]) {
    const box = (d, h) => {
      const x = s * (52.5 - d);
      flat(x - w, x + w, -h, h, y, white);
      for (const z of [-h, h]) flat(Math.min(x, s * 52.5), Math.max(x, s * 52.5), z - w, z + w, y, white);
    };
    box(16.5, 20.16);
    box(5.5, 9.16);
    for (const z of [-3.66, 3.66]) abox(out, 'steel', [s * 52.5 - 0.06, 0.17, z - 0.06], [s * 52.5 + 0.06, 2.55, z + 0.06], white, { bottom: false });
    abox(out, 'steel', [s * 52.5 - 0.06, 2.49, -3.72], [s * 52.5 + 0.06, 2.61, 3.72], white);
  }
  const loop = (a, b, h) => {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      face(out, 'ground', [[a[i][0], h, a[i][1]], [a[j][0], h, a[j][1]], [b[j][0], h, b[j][1]], [b[i][0], h, b[i][1]]], [0, 1, 0], white);
    }
  };
  const circle = (r) => Array.from({ length: 28 }, (_, i) => [r * Math.cos((2 * Math.PI * i) / 28), r * Math.sin((2 * Math.PI * i) / 28)]);
  loop(circle(9.15 - w), circle(9.15 + w), y);
  for (const r of detail > 2 ? [36.7, 37.84, 39.06, 40.28, 41.5, 42.72, 43.94, 45.16, 46.38] : [36.7, 39.5, 42.7, 46.3]) loop(oblong(r - 0.05), oblong(r + 0.05), 0.125);
  for (const s of [-1, 1]) {
    flat(-24, 18, s * 49.4 - 0.7, s * 49.4 + 0.7, 0.09, track);
    flat(18, 27, s * 49.4 - 1.5, s * 49.4 + 1.5, 0.09, rgb('cdb27a'));
  }
}

function stadium(out, detail) {
  field(out, detail);
  lowerStand(out, detail);
  upperStands(out, detail);
  for (const L of LEAVES) leafRoof(out, L, detail);
  cauldron(out, detail);
}
const OVER = ['concrete', 'leaf', 'lining', 'steel', 'seats', 'paint', 'window', 'ground'];
const level = (detail, maxTriangles) => layered(outward((out) => stadium(out, detail), { grade: PIT - PLAZA, maxTriangles, bowl: true }), { over: OVER });
export const buildMaster = level(3, 64000);
export const buildStreet = level(2, 16000);
export const buildDistrict = level(1, 4000);
export const buildSkyline = level(0, 1000);
