/**
 * Arthur Ravenel Jr. Bridge (Parsons Brinckerhoff, built by Palmetto Bridge Constructors, opened 16 July
 * 2005), which carries US 17 over the Cooper River between Charleston and Mount Pleasant, South Carolina:
 * a 1,546 ft (471 m) cable-stayed main span between two 575 ft diamond towers of pale concrete, 128 white
 * stays in two planes, and high viaducts on two-column piers on both sides.
 *
 * Frame (footprint.json): origin at the middle of the main span, +X to Mount Pleasant (8.8 degrees south of
 * east), +Z downstream to the harbour, Y above sea level. The bridge is straight between X0 and X1; its road's
 * middle is z = 0.3 and the shared path (Wonders' Way) runs outside the southern stays. Beyond X0 one curved
 * deck goes on over Town Creek, and beyond X1 the carriageways part and fork (DECKS), each falling evenly to
 * 8 m, where the map's own viaducts take the roads over.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  rock: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
};

const TOWER = rgb('b3aa99'),
  TOWER_LIGHT = rgb('bdb4a3'),
  TOWER_SHADE = rgb('9d9485'),
  PIER = rgb('a8a294'),
  BARRIER = rgb('cfccc2'),
  FASCIA = rgb('c6c8c4');
const GIRDER = rgb('9ba3a5'),
  SOFFIT = rgb('8b9190'),
  STAY = rgb('eceeec'),
  ANCHOR = rgb('d9dcda'),
  LAMP = rgb('a9adad');
const ROAD = rgb('8a8982'),
  SHOULDER = rgb('9b9990'),
  PATH = rgb('b1ada1'),
  WHITE = rgb('eceae0'),
  YELLOW = rgb('d9b23c'),
  ROCK = rgb('9b968b');

/** Ends of the straight bridge; the curved decks of the approaches go on from there. */
export const X0 = -1195,
  X1 = 812;
const TOWERS = [-235.5, 235.5],
  END = 433.5; // the piers that hold the outermost stays
const MIDDLE = 0.3,
  STAYS = 18.7;
/** Road height over the sea: a flat curve over the river, then an even fall of 4.1 % to Charleston and 5 % to Mount Pleasant. */
export function deck(x) {
  const a = Math.abs(x);
  if (a <= END) return 62.5 - 0.000044 * x * x;
  return 62.5 - 0.000044 * END * END - (a - END) * (x < 0 ? 0.041 : 0.05);
}
/** Piers beyond the towers. */
const PIERS = [-1186.5, -1110.5, -1034.5, -958.5, -882.5, -806.5, -730.5, -654.5, -578.5, -502.5, -END, END, 502.5, 578.5, 654.5, 730.5, 806.5];

const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const move = (p, d, k) => p.map((v, i) => v + d[i] * k);
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  fan(out, key, dot(n, dir) < 0 ? [...points].reverse() : points, color);
}
/** A straight round member drawn with `sides` faces. */
function rod(out, key, a, b, r, sides, color) {
  const d = unit(sub(b, a)),
    s = unit(cross(d, [0, 1, 0])),
    v = cross(d, s);
  const ring = (p) => Array.from({ length: sides }, (_, k) => {
    const t = (2 * Math.PI * k) / sides;
    return move(move(p, s, r * Math.cos(t)), v, r * Math.sin(t));
  });
  const [A, B] = [ring(a), ring(b)];
  for (let k = 0; k < sides; k++) {
    const m = (k + 1) % sides,
      t = (2 * Math.PI * (k + 0.5)) / sides;
    face(out, key, [A[k], A[m], B[m], B[k]], move(s.map((q) => q * Math.cos(t)), v, Math.sin(t)), color);
  }
}

// ---------------------------------------------------------------- the towers
/** A tower's leg by height: middle (z), width across the bridge, and depth along it. */
const LEG = [
  [2, 10, 6.6, 9.6],
  [52, 21.6, 6.4, 9],
  [57.6, 22.6, 5.4, 8.8],
  [66, 21.5, 4.8, 8.4],
  [167.5, 3.95, 3.9, 7.4],
  [175.3, 2.6, 5.2, 7.4],
];
function legAt(y) {
  let i = 1;
  while (i < LEG.length - 1 && LEG[i][0] < y) i++;
  const [a, b] = [LEG[i - 1], LEG[i]],
    k = (y - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => v + (b[j] - v) * k);
}
function tower(out, x, detail) {
  const ring = ([y, z, w, d], s, inner) => {
    const [a, b] = [z - w / 2, z + w / 2].map((v) => Math.max(v, 0)),
      h = d / 2,
      c = detail > 1 ? 0.65 : 0;
    const plan = c ? [[-h + c, a], [h - c, a], [h, a + c], [h, b - c], [h - c, b], [-h + c, b], [-h, b - c], [-h, a + c]] : [[-h, a], [h, a], [h, b], [-h, b]];
    return plan.map(([u, v]) => [x + u, y, s * v]);
  };
  const levels = detail === 0 ? [LEG[0], LEG[2], LEG[5]] : LEG;
  for (const s of [-1, 1]) {
    const rings = levels.map((l) => ring(l, s));
    for (let q = 1; q < rings.length; q++) {
      const [A, B] = [rings[q - 1], rings[q]],
        mid = (levels[q - 1][1] + levels[q][1]) / 2;
      for (let k = 0; k < A.length; k++) {
        const m = (k + 1) % A.length;
        const o = [(A[k][0] + A[m][0]) / 2 - x, 0, s * ((A[k][2] + A[m][2]) / 2) * s - s * mid * s * s];
        const dir = [o[0], 0, (A[k][2] + A[m][2]) / 2 - s * ((levels[q - 1][1]))];
        const flatX = Math.abs(A[k][0] - A[m][0]) < 1e-6;
        face(out, 'concrete', [A[k], A[m], B[m], B[k]], flatX ? [dir[0], 0, 0] : dir, flatX ? TOWER : k % 2 ? TOWER_LIGHT : dir[2] * s > 0 ? TOWER_LIGHT : TOWER_SHADE);
      }
    }
    face(out, 'concrete', rings.at(-1), [0, 1, 0], TOWER_LIGHT);
  }
  // The head that joins the legs, the cross beam under the road and the low wall between the feet.
  const h = 3.7;
  if (detail > 0) abox(out, 'concrete', [x - h + 0.02, 168, -2.6], [x + h - 0.02, 175.28, 2.6], TOWER, { bottom: true });
  abox(out, 'concrete', [x - 3.6, 51.2, -20], [x + 3.6, 56.8, 20], TOWER_SHADE, { bottom: true });
  if (detail > 0) abox(out, 'concrete', [x - 3, 2, -8], [x + 3, 9.6, 8], TOWER_SHADE);
  if (detail > 1) for (const s of [-1, 1]) abox(out, 'paint', [x + s * 3 - 0.08, 3.6, -1.1], [x + s * 3 + 0.08, 6.4, 1.1], rgb('4a4a46'));
  if (detail > 1) for (const s of [-1, 1]) abox(out, 'steel', [x - 0.15, 175.2, s * 2 - 0.15], [x + 0.15, 178.2, s * 2 + 0.15], LAMP);
  // Its footing inside a ring of rocks that keeps ships off.
  abox(out, 'concrete', [x - 12, -6, -20], [x + 12, 3.2, 20], PIER);
  island(out, x, detail);
}
function island(out, x, detail) {
  const n = [6, 10, 20, 36][detail];
  const wave = (i, k) => (detail > 1 ? 1 + 0.03 * Math.sin(i * 2.4 + k * 1.7) + 0.02 * Math.sin(i * 5.1 + k) : 1);
  const ring = (rx, rz, y, k) => Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * i) / n,
      p = Math.pow(Math.pow(Math.abs(Math.cos(t)), 3) + Math.pow(Math.abs(Math.sin(t)), 3), -1 / 3);
    return [x + rx * p * Math.cos(t) * wave(i, k), y + (detail > 1 && k ? 0.35 * Math.sin(i * 3.3 + k) : 0), 1 + rz * p * Math.sin(t) * wave(i, k)];
  });
  const rings = detail > 1 ? [ring(30.5, 39.5, -3.5, 0), ring(28, 37, 0.5, 1), ring(23, 31.5, 2.3, 2)] : [ring(30.5, 39.5, -3.5, 0), ring(23, 31.5, 2.3, 0)];
  for (let q = 1; q < rings.length; q++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        [a, b, c, d] = [rings[q - 1][i], rings[q - 1][j], rings[q][j], rings[q][i]],
        out3 = [a[0] - x, 8, a[2] - 1];
      face(out, 'rock', [a, b, c], out3, ROCK);
      face(out, 'rock', [a, c, d], out3, ROCK);
    }
  const top = rings.at(-1);
  for (let i = 0; i < n; i++) face(out, 'rock', [top[i], top[(i + 1) % n], [x, 2.6, 1]], [0, 1, 0], ROCK);
}

// ---------------------------------------------------------------- the stays
/** Where the stays of one fan meet the road, counted from their tower: along the main span and to the side. */
const MAIN = Array.from({ length: 16 }, (_, i) => 13 + 14.1 * i),
  SIDE = [...Array.from({ length: 11 }, (_, i) => 13 + 13.7 * i), 158.5, 167.5, 177, 186.5, 196.5];
function stays(out, detail) {
  const pickOf = (list) => (detail === 0 ? [0, 5, 10, 15] : detail === 1 ? [0, 2, 4, 6, 8, 10, 12, 14, 15] : list.map((_, i) => i));
  const [r, sides] = [[0.62, 3], [0.42, 3], [0.27, 3], [0.18, 4]][detail];
  for (const t of TOWERS)
    for (const d of [-1, 1]) {
      const list = Math.sign(d) === -Math.sign(t) ? MAIN : SIDE;
      for (const i of pickOf(list)) {
        const x = t + d * list[i],
          y = 118 + (46.5 * i) / 15,
          [, z, , depth] = legAt(y);
        for (const s of [-1, 1]) {
          const foot = [x, deck(x) + 0.2, s * STAYS],
            head = [t + d * (depth / 2 - 0.4), y, s * z];
          rod(out, 'steel', foot, head, r, sides, STAY);
          if (detail < 2) continue;
          // The thicker sleeve at the road and its anchor on the edge girder.
          const u = unit(sub(head, foot));
          if (detail === 3) rod(out, 'steel', move(foot, u, -0.6), move(foot, u, 4.2), 0.27, 6, ANCHOR);
          abox(out, 'steel', [x - 0.9, deck(x) - 1.6, s * STAYS - 0.35], [x + 0.9, deck(x) + 0.75, s * STAYS + 0.35], ANCHOR);
        }
      }
    }
}

// ---------------------------------------------------------------- the road
/** The slab's edges: wider where the stays hold it. */
const edges = (x) => (Math.abs(x) < END + 6 ? [-20.7, 23.3] : [-18.3, 22]);
function stations(detail) {
  const marks = [X0, -END - 6, END + 6, X1],
    counts = [[3, 4, 1], [6, 8, 3], [14, 20, 8], [22, 34, 12]][detail];
  return marks.slice(1).map((b, i) => line(marks[i], b, counts[i]));
}
function road(out, detail) {
  const p = (x, y, z) => [x, deck(x) + y, z];
  const strip = (xs, z0, z1, y, key, color) => {
    for (let i = 1; i < xs.length; i++) face(out, key, [p(xs[i - 1], y, z0), p(xs[i], y, z0), p(xs[i], y, z1), p(xs[i - 1], y, z1)], [0, 1, 0], color);
  };
  const upright = (xs, z, y0, y1, dir, key, color) => {
    for (let i = 1; i < xs.length; i++) face(out, key, [p(xs[i - 1], y0, z), p(xs[i], y0, z), p(xs[i], y1, z), p(xs[i - 1], y1, z)], [0, 0, dir], color);
  };
  const under = (xs, z0, z1, y, key, color) => {
    for (let i = 1; i < xs.length; i++) face(out, key, [p(xs[i - 1], y, z0), p(xs[i], y, z0), p(xs[i], y, z1), p(xs[i - 1], y, z1)], [0, -1, 0], color);
  };
  const parts = stations(detail);
  parts.forEach((xs, part) => {
    const [n, s] = edges((xs[0] + xs.at(-1)) / 2),
      held = part === 1;
    strip(xs, n, s, 0, 'road', detail > 1 ? SHOULDER : ROAD);
    const low = detail > 1 ? -0.6 : -2.9;
    under(xs, n, s, low, 'steel', SOFFIT);
    for (const [z, d] of [[n, -1], [s, 1]]) upright(xs, z, low, detail === 0 ? 0.8 : 0, d, 'concrete', FASCIA);
    if (held) for (const [x, d] of [[xs[0], -1], [xs.at(-1), 1]]) face(out, 'concrete', [p(x, low, n), p(x, low, s), p(x, 0, s), p(x, 0, n)], [d, 0, 0], FASCIA);
    if (detail === 0) return;
    // Barriers: at the northern edge of the road, along its middle, between road and path, and the path's rail.
    const walls = [[-17.5, -17.05, 0.95], [MIDDLE - 0.3, MIDDLE + 0.3, 0.95], [17.6, 18.05, 0.95], [s - 0.35, s, 0.6]];
    if (!held) walls[0] = [n, n + 0.45, 0.95];
    for (const [a, b, h] of detail > 1 ? walls : [walls[0], walls[1], walls[3]]) {
      upright(xs, a, 0, h, -1, 'concrete', BARRIER);
      upright(xs, b, 0, h, 1, 'concrete', BARRIER);
      strip(xs, a, b, h, 'concrete', BARRIER);
    }
    if (detail < 2) return;
    strip(xs, 18.1, s - 0.4, 0.06, 'road', PATH);
    for (const [a, b] of [[-15.6, -0.9], [1.5, 16.2]]) {
      strip(xs, a, b, 0.05, 'road', ROAD);
      strip(xs, a, a + 0.18, 0.1, 'paint', b < 0 ? WHITE : YELLOW);
      strip(xs, b - 0.18, b, 0.1, 'paint', b < 0 ? YELLOW : WHITE);
    }
    // Under the slab: plate girders on the viaducts, edge girders and floor beams where the stays hold it.
    const girders = held ? [-STAYS, STAYS] : detail === 3 ? line(-16, 19.7, 7) : [-16, -8.8, 1.8, 12.4, 19.7];
    for (const z of girders) {
      const depth = held ? -2.7 : -3.1;
      upright(xs, z - 0.3, depth, -0.6, -1, 'steel', GIRDER);
      upright(xs, z + 0.3, depth, -0.6, 1, 'steel', GIRDER);
      under(xs, z - 0.3, z + 0.3, depth, 'steel', GIRDER);
    }
  });
  if (detail < 2) return;
  const step = detail === 3 ? 7.05 : 14.1;
  for (let x = -END + 4; x < END; x += step) abox(out, 'steel', [x - 0.25, deck(x) - 2.2, -STAYS + 0.3], [x + 0.25, deck(x) - 0.55, STAYS - 0.3], GIRDER, { bottom: true });
  // The path swings out round each tower's southern leg, with a lookout.
  for (const t of TOWERS) {
    const y = deck(t);
    abox(out, 'road', [t - 12, y - 1.3, 23.3], [t + 12, y + 0.05, 29.6], PATH, { bottom: true });
    for (const [a, b] of [[[t - 12, 23.3], [t - 11.7, 29.6]], [[t + 11.7, 23.3], [t + 12, 29.6]], [[t - 12, 29.3], [t + 12, 29.6]]]) abox(out, 'concrete', [a[0], y + 0.05, a[1]], [b[0], y + 1.25, b[1]], BARRIER);
  }
  // Lamps on both edges of the road.
  for (let x = X0 + 20; x < X1; x += detail === 3 ? 50 : 100)
    for (const [z, d] of [[Math.abs(x) < END + 6 ? -17.3 : -18, 1], [17.8, -1]]) {
      if (Math.abs(Math.abs(x) - 235.5) < 8) continue;
      const y = deck(x);
      rod(out, 'steel', [x, y + 0.9, z], [x, y + 11, z + d * 0.4], 0.13, 3, LAMP);
      rod(out, 'steel', [x, y + 11, z + d * 0.4], [x, y + 11.8, z + d * 3.4], 0.1, 3, LAMP);
    }
  if (detail < 3) return;
  for (const z of [-11.9, -8.25, -4.6, 5.2, 8.85, 12.5]) for (let x = X0 + 6; x < X1 - 6; x += 24.4) face(out, 'paint', [p(x, 0.1, z - 0.09), p(x + 6, 0.1, z - 0.09), p(x + 6, 0.1, z + 0.09), p(x, 0.1, z + 0.09)], [0, 1, 0], WHITE);
  // The rail of the path.
  parts.forEach((xs, part) => {
    const z = edges((xs[0] + xs.at(-1)) / 2)[1] - 0.18;
    for (let i = 1; i < xs.length; i++) if (part !== 1 || Math.abs(Math.abs((xs[i - 1] + xs[i]) / 2) - 235.5) > 16) for (const y of [1, 1.4]) rod(out, 'steel', p(xs[i - 1], y, z), p(xs[i], y, z), 0.05, 3, LAMP);
  });
}

// ---------------------------------------------------------------- the approaches
/** A deck by its middle line: [x, z, half width], with the road's height at both ends. `path` is on the +Z side. */
const line3 = (points, y0, y1) => {
  let s = 0;
  const at = points.map((p, i) => (s += i ? Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0));
  return points.map(([x, z, h], i) => [x, z, y0 + ((y1 - y0) * at[i]) / s, h]);
};
const WEST = line3([[-1815, 48.3, 24.6], [-1750, 32.7, 22.4], [-1700, 24.2, 22], [-1650, 18.3, 21.7], [-1600, 13.4, 21.2], [-1550, 8.8, 20.9], [-1500, 5.6, 20.4], [-1450, 3.4, 20.15], [-1400, 2.4, 20.15], [-1300, 1.9, 20.15], [X0, 1.85, 20.15]], 8, deck(X0));
/** Westbound to its fork, 453 m; then the main road and the ramp from Coleman Boulevard. */
const WB_FORK = 16.75,
  EB_FORK = 16.3;
const WEST_BOUND = line3([[X1, -9.15, 9.15], [870, -8.65, 8.95], [950, -7.7, 9.2], [1000, -6.75, 9.55], [1050, -5.65, 9.85], [1100, -4.8, 9.8], [1150, -4.1, 9.5], [1200, -3.85, 9.85], [1240, -4.1, 10.9], [1265, -4, 12]], deck(X1), WB_FORK);
const EAST_BOUND = line3([[X1, 11.3, 10.7], [870, 12.05, 11.15], [950, 13.9, 11.2], [1000, 16.2, 11.2], [1050, 18.2, 11.6], [1100, 20.2, 11.2], [1150, 23, 12], [1186, 25, 13.4]], deck(X1), EB_FORK);
const forked = (points, y) => {
  const [a, b] = points,
    k = 6 / Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = line3(points, y, 8);
  // The first 6 m lie inside the wide deck, level with it.
  d[0][2] = y + (6 * (deck(X1) - y)) / 450;
  d.splice(1, 0, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, y, a[2] + (b[2] - a[2]) * k]);
  return d;
};
/** What each deck carries: walls and paved strips, across it from its middle, by its half width. */
const EDGE = 0.45;
const WALLS = {
  plain: (h) => [[-h, -h + EDGE, 0.95], [h - EDGE, h, 0.95]],
  path: (h) => [[-h, -h + EDGE, 0.95], [h - 4.4, h - 3.95, 0.95], [h - 0.35, h, 0.6]],
  both: (h) => [[-h, -h + EDGE, 0.95], [-1.85, -1.25, 0.95], [h - 4.4, h - 3.95, 0.95], [h - 0.35, h, 0.6]],
};
const ROADS = {
  plain: (h) => [[-h + 2.4, h - 1]],
  path: (h) => [[-h + 0.9, h - 5.8]],
  both: (h) => [[-h + 2.7, -2.75], [-0.35, h - 5.8]],
};
export const DECKS = {
  west: { line: WEST, kind: 'both', piers: line(-1788.5, -1228, 13), ends: [true, false] },
  westbound: { line: WEST_BOUND, kind: 'plain', piers: [847, 888, 929, 967, 1010, 1051, 1092, 1133, 1174, 1222, 1262], ends: [false, true] },
  westboundMain: { line: forked([[1259, -9.6, 5.9], [1300, -15.9, 7.6], [1340, -23.2, 7.3], [1400, -35.7, 7.3], [1440, -47.2, 7.2], [1478, -59.6, 7.3]], WB_FORK), kind: 'plain', piers: [1303, 1344, 1385, 1426, 1466], ends: [false, true] },
  ramp: { line: forked([[1259, 2, 5.9], [1300, 4, 6.4], [1340, 7, 6], [1380, 16.6, 6], [1420, 36, 6.8], [1460, 64.4, 7], [1500, 100.4, 7.2], [1530, 136, 7.2]], WB_FORK), kind: 'plain', piers: [1299, 1331, 1394, 1426, 1456, 1484, 1510], ends: [false, true] },
  eastbound: { line: EAST_BOUND, kind: 'path', piers: [847, 888, 929, 967, 1010, 1051, 1092, 1133, 1174], ends: [false, true] },
  eastboundMain: { line: forked([[1180, 17.5, 5.9], [1220, 18.3, 6.2], [1260, 18.3, 6.6], [1300, 17.1, 6.5], [1345, 13.9, 6.1]], EB_FORK), kind: 'plain', piers: [1222, 1262, 1302, 1334], ends: [false, true] },
  exit: { line: forked([[1180, 31, 6.9], [1200, 34.4, 7.2], [1250, 46.8, 8.6], [1300, 61, 10.2], [1345, 82.5, 10.7]], EB_FORK), kind: 'path', piers: [1222, 1262, 1302, 1336], ends: [false, true] },
};
/** Points along a deck, about `step` metres apart: middle, height, half width and the unit vector to its +Z side. */
export function along(points, step) {
  const out = [];
  const spline = (i, t, c) => {
    const [a, b, d, e] = [points[Math.max(i - 1, 0)], points[i], points[i + 1], points[Math.min(i + 2, points.length - 1)]].map((p) => p[c]);
    return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
  };
  for (let i = 0; i + 1 < points.length; i++) {
    const n = Math.max(1, Math.round(Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]) / step));
    for (let k = 0; k < n; k++) out.push([spline(i, k / n, 0), spline(i, k / n, 1), points[i][2] + ((points[i + 1][2] - points[i][2]) * k) / n, points[i][3] + ((points[i + 1][3] - points[i][3]) * k) / n]);
  }
  out.push(points.at(-1));
  return out.map(([x, z, y, h], i) => {
    const [a, b] = [out[Math.max(i - 1, 0)], out[Math.min(i + 1, out.length - 1)]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { x, z, y, h, n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] };
  });
}
/** Fewer points for the coarse levels: the marks of the line itself, thinned. */
function coarse(points, every) {
  const kept = points.filter((_, i) => i % every === 0 || i === points.length - 1);
  return along(kept, 1e6);
}
function approach(out, { line: middle, kind, piers, ends }, detail) {
  const ps = detail === 0 ? coarse(middle, 4) : detail === 1 ? coarse(middle, 2) : along(middle, detail === 2 ? 42 : 25);
  const at = (p, b, y) => [p.x + p.n[0] * b, p.y + y, p.z + p.n[1] * b];
  const low = detail > 1 ? -0.6 : -2.9;
  const side = (f, y0, y1, dir, key, color) => {
    for (let i = 1; i < ps.length; i++) {
      const [p, q] = [ps[i - 1], ps[i]];
      face(out, key, [at(p, f(p.h), y0), at(q, f(q.h), y0), at(q, f(q.h), y1), at(p, f(p.h), y1)], [p.n[0] * dir, 0, p.n[1] * dir], color);
    }
  };
  const level = (f, g, y, up, key, color) => {
    for (let i = 1; i < ps.length; i++) {
      const [p, q] = [ps[i - 1], ps[i]];
      face(out, key, [at(p, f(p.h), y), at(q, f(q.h), y), at(q, g(q.h), y), at(p, g(p.h), y)], [0, up, 0], color);
    }
  };
  level((h) => -h, (h) => h, 0, 1, 'road', detail > 1 ? SHOULDER : ROAD);
  level((h) => -h, (h) => h, low, -1, 'steel', SOFFIT);
  for (const d of [-1, 1]) side((h) => d * h, low, detail === 0 ? 0.8 : 0, d, 'concrete', FASCIA);
  const closed = [ps[0], ps.at(-1)].map((p, i) => ({ p, d: i ? 1 : -1, open: ends[i] })).filter((e) => e.open);
  const cap = (p, d, a, b, y0, y1, color) => face(out, 'concrete', [at(p, a, y0), at(p, b, y0), at(p, b, y1), at(p, a, y1)], [d * p.n[1], 0, -d * p.n[0]], color);
  for (const { p, d } of closed) cap(p, d, -p.h, p.h, low, 0, FASCIA);
  if (detail > 0) {
    const walls = WALLS[kind](10);
    for (let w = 0; w < walls.length; w++) {
      if (detail === 1 && w > 0 && w < walls.length - 1) continue;
      const [a, b, top] = [(h) => WALLS[kind](h)[w][0], (h) => WALLS[kind](h)[w][1], walls[w][2]];
      side(a, 0, top, -1, 'concrete', BARRIER);
      side(b, 0, top, 1, 'concrete', BARRIER);
      level(a, b, top, 1, 'concrete', BARRIER);
      for (const { p, d } of closed) cap(p, d, a(p.h), b(p.h), 0, top, BARRIER);
    }
  }
  if (detail > 1) {
    if (kind !== 'plain') level((h) => h - 3.9, (h) => h - 0.4, 0.06, 1, 'road', PATH);
    for (let r = 0; r < ROADS[kind](10).length; r++) {
      const [a, b] = [(h) => ROADS[kind](h)[r][0], (h) => ROADS[kind](h)[r][1]];
      level(a, b, 0.05, 1, 'road', ROAD);
      level(a, (h) => a(h) + 0.18, 0.1, 1, 'paint', kind === 'path' || r ? YELLOW : WHITE);
      level((h) => b(h) - 0.18, b, 0.1, 1, 'paint', kind === 'path' || r ? WHITE : YELLOW);
      if (detail === 3) {
        // Dashes between the lanes, one to a 25 m length.
        const lanes = Math.max(2, Math.round((b(ps[0].h) - a(ps[0].h)) / 4));
        for (let i = 1; i < ps.length; i++) {
          const [p, q] = [ps[i - 1], ps[i]],
            mix = (t, f, e) => at(p, f(p.h) + e, 0.1).map((v, c) => v + (at(q, f(q.h) + e, 0.1)[c] - v) * t);
          for (let l = 1; l < lanes; l++) {
            const f = (h) => a(h) + ((b(h) - a(h)) * l) / lanes;
            face(out, 'paint', [mix(0.35, f, -0.09), mix(0.6, f, -0.09), mix(0.6, f, 0.09), mix(0.35, f, 0.09)], [0, 1, 0], WHITE);
          }
        }
      }
    }
    // Girders under the slab.
    const rows = detail === 2 ? 2 : kind === 'both' ? 5 : 3;
    for (let g = 0; g < rows; g++) {
      const f = (e) => (h) => (h - 2) * (-1 + (2 * g) / (rows - 1)) + e;
      side(f(-0.3), -2.6, -0.6, -1, 'steel', GIRDER);
      side(f(0.3), -2.6, -0.6, 1, 'steel', GIRDER);
      level(f(-0.3), f(0.3), -2.6, -1, 'steel', GIRDER);
    }
  }
  const fine = along(middle, 5);
  piers.forEach((x, i) => {
    if (detail === 0 && (i % 3 !== 1 || x > 1100)) return;
    if (detail === 1 && i % 2) return;
    pier(out, fine.reduce((best, p) => (Math.abs(p.x - x) < Math.abs(best.x - x) ? p : best)), detail);
  });
  if (detail < 3) return;
  for (let i = 3; i < fine.length - 2; i += 10) {
    const p = fine[i];
    for (const b of kind === 'both' ? [-p.h + 0.3, p.h - 4.2] : [kind === 'path' ? p.h - 4.2 : -p.h + 0.3]) {
      const d = b < 0 ? 1 : -1;
      rod(out, 'steel', at(p, b, 0.9), at(p, b + d * 0.4, 11), 0.13, 3, LAMP);
      rod(out, 'steel', at(p, b + d * 0.4, 11), at(p, b + d * 3.4, 11.8), 0.1, 3, LAMP);
    }
  }
  if (kind !== 'plain') for (let i = 1; i < ps.length; i++) for (const y of [1, 1.4]) rod(out, 'steel', at(ps[i - 1], ps[i - 1].h - 0.18, y), at(ps[i], ps[i].h - 0.18, y), 0.05, 3, LAMP);
}

// ---------------------------------------------------------------- the piers
/** Two round columns under a cap beam that tapers below toward its ends, square to the deck at `p`. */
function pier(out, p, detail, held = false) {
  const top = p.y - (held ? 2.8 : p.wide ? 3.15 : detail > 1 ? 2.65 : 2.95),
    r = held ? 2.3 : p.h > 15 ? 1.75 : 1.35,
    a = held ? 10 : Math.min(9.3, p.h * 0.52),
    m = p.wide ? 1.85 - p.z : 0;
  const [z0, z1] = held ? [-20 - p.z, 21.4 - p.z] : p.wide ? [-16.6 - p.z, 20.3 - p.z] : [-p.h + 1, p.h - 1];
  const at = (u, y, b) => [p.x + p.n[1] * u + p.n[0] * b, y, p.z - p.n[0] * u + p.n[1] * b];
  const foot = (b) => [p.x + p.n[0] * b, p.z + p.n[1] * b];
  if (detail === 0) {
    for (const b of p.h > 15 ? [m - a, m + a] : [m]) lathe(out, 'concrete', foot(b), [[-6, r * 1.15, r * 1.15], [top, r * 1.15, r * 1.15]], 3, PIER, { capTop: false });
    return;
  }
  if (detail === 1 && !p.wide) {
    for (const b of [m - a, m + a]) lathe(out, 'concrete', foot(b), [[-6, r, r], [top, r, r]], 3, PIER, { capTop: false });
    return;
  }
  const drop = p.h > 15 ? 1.9 : 1.3,
    d = held ? 2.6 : p.h > 15 ? 2 : 1.6;
  const plan = [[z0, top], [z1, top], [z1, top - drop], [m + a + r, top - 2 * drop], [m - a - r, top - 2 * drop], [z0, top - drop]];
  for (const s of [-1, 1]) face(out, 'concrete', plan.map(([b, y]) => at(s * d, y, b)), [s * p.n[1], 0, -s * p.n[0]], TOWER_LIGHT);
  for (let i = 0; i < plan.length; i++) {
    const [v, w] = [plan[i], plan[(i + 1) % plan.length]],
      up = i === 0 ? 1 : i === 1 || i === 5 ? 0 : -1,
      out2 = i === 1 || i === 2 ? 1 : i === 5 || i === 4 ? -1 : 0;
    face(out, 'concrete', [at(-d, v[1], v[0]), at(d, v[1], v[0]), at(d, w[1], w[0]), at(-d, w[1], w[0])], [p.n[0] * out2, up, p.n[1] * out2], i === 0 ? PIER : TOWER_SHADE);
  }
  const sides = p.wide ? [3, 6, 10, 16][detail] : [3, 3, 6, 10][detail];
  for (const b of [m - a, m + a]) lathe(out, 'concrete', foot(b), [[-6, r, r], [top - 2 * drop + 0.3, r, r]], sides, PIER, { capTop: false });
  if (top > 40 && detail > 0) abox(out, 'concrete', [p.x - 0.9, top * 0.52, p.z + m - a + r * 0.8], [p.x + 0.9, top * 0.52 + 2.4, p.z + m + a - r * 0.8], TOWER_SHADE, { bottom: true });
  if (detail > 1 && p.wide) for (const b of [m - a, m + a]) abox(out, 'concrete', [p.x - r - 1.6, -6, p.z + b - r - 1.6], [p.x + r + 1.6, 1.8, p.z + b + r + 1.6], PIER);
}

function build(out, detail) {
  road(out, detail);
  for (const x of TOWERS) tower(out, x, detail);
  stays(out, detail);
  PIERS.forEach((x, i) => {
    if (detail > 0 || i % 2 === 1 || Math.abs(x) === END) pier(out, { x, y: deck(x), z: 1.85, h: 20, n: [0, 1], wide: true }, detail, Math.abs(x) === END);
  });
  for (const d of Object.values(DECKS)) approach(out, d, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['paint', 'road', 'steel'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
