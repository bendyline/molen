/** Engenhão: open athletics bowl, two high side stands and a roof hung from four steel arches. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const plain = (name, slot, roughness, metallic = 0) => ({
  slot,
  localRef: 'palette:#ffffff',
  name,
  roughness,
  metallic,
});
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.59, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.53, metallic: 0.12 },
  shade: plain('shadowed concourse bays', 'window', 0.72, 0.05),
  seats: plain('blue seating bands', 'wall', 0.86),
  track: plain('blue running track', 'foundation', 0.97),
  turf: plain('playing surface', 'foundation', 0.96),
  line: plain('track and playing field marks', 'trim', 0.84),
};
const LAYERS = ['foundation', 'wall', 'roof', 'window', 'trim'];

const concrete = rgb('a8a49b');
const dim = rgb('8b8780');
const dark = rgb('3a3f42');
const glazing = rgb('35506a');
const white = rgb('e4e5e0');
const sheet = rgb('dcdcd4');
const soffit = rgb('b3aea3');
const truss = rgb('8b8a84');
const track = rgb('4a70b4');
const verge = rgb('6f7752');
const green = rgb('4f7f3c');
const greenLight = rgb('5c8d45');
const mark = rgb('e6e6de');
const lowerSeats = [rgb('2f56b8'), rgb('3a63c6'), rgb('3259b4')];
const upperSeats = [rgb('5b74b4'), rgb('6880be'), rgb('5570b0')];

// Roof edge and roof opening: the main outer ring (without the attached ramps and platforms) and the
// inner ring of OSM relation 2339171, in the model's axes.
const EDGE = [
  [-63.8, -114.3], [-76, -110.9], [-94.7, -102.7], [-110.1, -89.7], [-120.2, -78], [-132.1, -61],
  [-141.1, -39.3], [-146, -18.4], [-147.9, 3], [-145.4, 24.7], [-138.9, 46.5], [-130.7, 66.7],
  [-119.5, 83.3], [-108.5, 93.1], [-92.8, 104.1], [-75.2, 111.8], [-57.7, 116.6], [-37.8, 119.1],
  [-31.4, 120.5], [34, 118.6], [59, 117.5], [74.9, 113.6], [95, 106.1], [111.9, 94.5], [123.1, 83.8],
  [135, 68], [144.3, 48.5], [148.2, 27.5], [150, 5.7], [149.4, -15.8], [147, -31], [141.7, -44.6],
  [135.8, -57.1], [122.6, -75.1], [107, -88.8], [92.2, -100.6], [64.6, -113.9], [33.4, -119.9],
  [14.6, -121.1], [-15.8, -120.2], [-30.9, -119.7],
];
const OPENING = [
  [96.4, 14.8], [97.4, 0.7], [96.4, -12.6], [93.9, -23.1], [88.4, -35.3], [81.9, -44.2], [72.6, -52.4],
  [65, -57.7], [55.4, -62.1], [44.5, -64], [21.7, -66.7], [-5.9, -67.7], [-30.2, -67.2], [-49.8, -64.7],
  [-62.6, -60.5], [-72.8, -54.8], [-82.1, -47.1], [-89.4, -36.7], [-94.6, -24], [-97.8, -10.6],
  [-98.9, 2], [-97.1, 15.5], [-92.9, 29.5], [-87.6, 42.5], [-79.8, 51.9], [-70.8, 58.3], [-62.5, 61.9],
  [-50, 64.8], [-21, 67.1], [3.6, 67.2], [28.7, 66.4], [45.2, 64.3], [56.2, 61.7], [69.1, 55.7],
  [79.8, 47.1], [88.7, 36.1], [93.7, 26.4],
];
// The east concourse and the north platform: OSM building parts 11385220 and 11385224.
const EAST_PLATFORM = [
  [-31.4, 120.5], [-29.9, 133.6], [-27.8, 137.6], [-30.4, 141.2], [-31.6, 145.4], [-31.4, 149.8],
  [-29.7, 153.9], [-26.9, 157.3], [-23.1, 159.6], [-18.8, 160.5], [21.4, 158.5], [25.8, 158],
  [29.8, 156], [33, 152.9], [34.9, 148.8], [35.4, 144.4], [34.4, 140], [32.1, 136.2], [33.6, 133.7],
  [34, 118.6],
];
const NORTH_PLATFORM = [
  [147, -31], [150.5, -32.2], [154.1, -32.4], [157.4, -31.2], [160.8, -28.1], [162.8, -24.2],
  [163.4, 43.4], [162.1, 46.4], [159.6, 48.7], [156.9, 49.9], [153.6, 50.5], [150, 50.3], [144.3, 48.5],
];
/** The mapped edge is centred one meter toward +X of the pitch. */
const MID = 1;
/** Concourse floor behind the lower tier. */
const CONCOURSE = 7;
/** Side stands: half length, and the height of their frames. */
const STAND = 90;
const STAND_TOP = 28.5;
/** Arches: half span, distance from the pitch center, height of the column tops and rise. */
const SIDE_ARCH = { half: 109.5, out: 93.6, rise: 30.8 };
const END_ARCH = { half: 82, out: 121.5, rise: 23 };
const COLUMN = 35;

const lerp = (a, b, t) => a + (b - a) * t;
/** Piecewise-linear table lookup. */
function table(rows, x) {
  if (x <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++)
    if (x <= rows[i][0])
      return lerp(rows[i - 1][1], rows[i][1], (x - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]));
  return rows.at(-1)[1];
}
/** How far a ring lies from the pitch center in direction `a`. */
function reach(ring, a) {
  const ux = Math.cos(a);
  const uz = Math.sin(a);
  let best = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i];
    const [u, v] = ring[(i + 1) % ring.length];
    const ex = u - x;
    const ez = v - z;
    const den = ux * ez - uz * ex;
    if (Math.abs(den) < 1e-9) continue;
    const r = (x * ez - z * ex) / den;
    const t = (x * uz - z * ux) / den;
    if (r > 0 && t >= -1e-9 && t <= 1 + 1e-9) best = Math.max(best, r);
  }
  return best;
}
const at = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
/** z of the roof edge at `x` on the side `s`. */
function edgeZ(x, s) {
  let best = 0;
  for (let i = 0; i < EDGE.length; i++) {
    const [x0, z0] = EDGE[i];
    const [x1, z1] = EDGE[(i + 1) % EDGE.length];
    if ((x0 - x) * (x1 - x) > 0 || x0 === x1) continue;
    best = Math.max(best, s * lerp(z0, z1, (x - x0) / (x1 - x0)));
  }
  return best;
}
const oval = (rx, rz) =>
  Array.from({ length: 96 }, (_, i) => {
    const a = (2 * Math.PI * i) / 96;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return [
      rx * Math.sign(c) * Math.pow(Math.abs(c), 0.69),
      rz * Math.sign(s) * Math.pow(Math.abs(s), 0.69),
    ];
  });
const TIER_FRONT = oval(91.4, 51.4);
const TIER_BACK = oval(113, 75);

// Heights of the roof edge by distance from the middle, read off the 2007 photograph.
const EDGE_HEIGHT = [[82, 36.2], [95, 34.5], [106, 32.6], [120, 30.5], [127, 27.8], [136, 25], [147, 23.6]];
const OPENING_HEIGHT = [[45, 42.4], [70, 40.5], [97, 35.5]];
const outerY = (a) => table(EDGE_HEIGHT, Math.abs(at(a, reach(EDGE, a), 0)[0] - MID));
const innerY = (a) => table(OPENING_HEIGHT, Math.abs(at(a, reach(OPENING, a), 0)[0]));
/** Height of the roof over a spot. */
function roofY(x, z) {
  const a = Math.atan2(z, x);
  const t = (reach(EDGE, a) - Math.hypot(x, z)) / (reach(EDGE, a) - reach(OPENING, a));
  return lerp(outerY(a), innerY(a), Math.min(1, Math.max(0, t)));
}

/** A face turned toward `to`. */
function face(out, slot, points, color, to) {
  const n = normalFor(...points.slice(0, 3));
  const order = n[0] * to[0] + n[1] * to[1] + n[2] * to[2] < 0 ? points.toReversed() : points;
  quad(out, slot, order, normalFor(...order.slice(0, 3)), color);
}
/** Faces between two lines of equal length. `to(point)` is the side they look to. */
function strip(out, slot, lineA, lineB, color, to, closed = false) {
  const n = lineA.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const k = (i + 1) % n;
    face(out, slot, [lineA[i], lineA[k], lineB[k], lineB[i]], color, to(lineA[i]));
  }
}
const UP = () => [0, 1, 0];
const DOWN = () => [0, -1, 0];
const OUT = (p) => [p[0], 0, p[2]];
const IN = (p) => [-p[0], 0, -p[2]];
const IN_UP = (p) => [-p[0], 200, -p[2]];
const around = (n) => Array.from({ length: n }, (_, i) => (-2 * Math.PI * i) / n);

function bowl(out, detail) {
  const angles = around({ master: 48, district: 20, skyline: 12 }[detail]);
  const rows = { master: 9, district: 3, skyline: 1 }[detail];
  const seat = (t, y) => angles.map((a) => at(a, lerp(reach(TIER_FRONT, a), reach(TIER_BACK, a), t), y));
  const inset = (d, y) => angles.map((a) => at(a, reach(EDGE, a) - d, y));
  const y = (t) => lerp(1.6, CONCOURSE, t);
  strip(out, 'concrete', seat(0, -0.4), seat(0, y(0.4 / rows)), concrete, IN, true);
  for (let i = 0; i < rows; i++) {
    const a = i / rows;
    const b = (i + 1) / rows;
    const color = lowerSeats[i % 3];
    if (detail === 'skyline') strip(out, 'seats', seat(a, y(a)), seat(b, y(b)), color, IN_UP, true);
    else {
      strip(out, 'seats', seat(a, y(a + 0.4 / rows)), seat(b, y(a + 0.6 / rows)), color, UP, true);
      if (i + 1 < rows)
        strip(out, 'seats', seat(b, y(a + 0.6 / rows)), seat(b, y(b + 0.4 / rows)), color, IN, true);
    }
  }
  if (detail !== 'skyline')
    strip(out, 'concrete', seat(1, y(1 - 0.4 / rows)), seat(1, CONCOURSE), concrete, IN, true);
  strip(out, 'base', seat(1, CONCOURSE), inset(9, CONCOURSE), concrete, UP, true);
  strip(out, 'base', inset(9, -3.2), inset(9, CONCOURSE), dim, OUT, true);
  if (detail === 'skyline') return;
  // Openings of the lower rooms.
  const n = angles.length;
  for (let i = 0; i < n; i += detail === 'master' ? 1 : 2) {
    const wall = (t, height) => {
      const p = inset(8.92, height)[i];
      const q = inset(8.92, height)[(i + 1) % n];
      return p.map((v, k) => lerp(v, q[k], t));
    };
    face(out, 'shade', [wall(0.14, 3.6), wall(0.86, 3.6), wall(0.86, 6.2), wall(0.14, 6.2)], dark, OUT(wall(0, 0)));
  }
}

/** Concrete frame in the plane through `P`: its outline as [depth from the roof edge, height]. */
function frame(out, P, outline, along, half, inner) {
  const place = ([d, y], k) => P(d, y).map((v, i) => v + along[i] * half * k);
  const n = outline.length / 2;
  for (let i = 0; i + 1 < n; i++) {
    const [a, b] = [outline[i], outline[i + 1]];
    const [c, d] = [outline[2 * n - 2 - i], outline[2 * n - 1 - i]];
    for (const k of [-1, 1])
      face(out, 'concrete', [a, b, c, d].map((p) => place(p, k)), concrete, along.map((v) => v * k));
    face(out, 'concrete', [place(a, -1), place(a, 1), place(b, 1), place(b, -1)], concrete, OUT(P(0, 0)));
    if (inner)
      face(out, 'concrete', [place(c, -1), place(c, 1), place(d, 1), place(d, -1)], concrete, IN(P(0, 0)));
  }
}
/** Ring beam along stations, `d0` outer and `d1` inner depth. */
function ringBeam(out, stations, d0, d1, y0, y1, inner, below) {
  const line = (d, y) => stations.map((P) => P(d, y));
  strip(out, 'concrete', line(d0, y0), line(d0, y1), concrete, OUT);
  strip(out, 'concrete', line(d0, y1), line(d1, y1), concrete, UP);
  if (inner) strip(out, 'concrete', line(d1, y0), line(d1, y1), concrete, IN);
  if (below) strip(out, 'concrete', line(d0, y0), line(d1, y0), concrete, DOWN);
}

function sideStand(out, s, detail) {
  const bays = { master: 18, district: 6, skyline: 3 }[detail];
  const xs = Array.from({ length: bays + 1 }, (_, i) => MID - STAND + (2 * STAND * i) / bays);
  const stations = xs.map((x) => (d, y) => [x, y, s * (edgeZ(x, s) - d)]);
  const line = (d, y) => stations.map((P) => P(d, y));
  const [front, back] = [46, 12];
  const [low, high] = [14.4, 27.6];
  const rows = { master: 9, district: 3, skyline: 1 }[detail];
  // Boxes under the upper tier.
  strip(out, 'shade', line(42, CONCOURSE), line(42, 13.2), dark, IN);
  if (detail === 'master') strip(out, 'concrete', line(41.9, 9.8), line(41.9, 10.5), white, IN);
  strip(out, 'concrete', line(front, 13.2), line(front, low + 0.6), white, IN);
  strip(out, 'concrete', line(front, 13.2), line(42, 13.2), dim, DOWN);
  for (let i = 0; i < rows; i++) {
    const [a, b] = [i / rows, (i + 1) / rows];
    const [da, db] = [lerp(front - 0.6, back, a), lerp(front - 0.6, back, b)];
    const [ya, yb] = [lerp(low, high, a), lerp(low, high, b)];
    const color = upperSeats[i % 3];
    if (detail === 'skyline') {
      strip(out, 'seats', line(da, ya), line(db, yb), color, IN_UP);
      continue;
    }
    strip(out, 'seats', line(da, ya), line(da, yb - 0.15), color, IN);
    strip(out, 'seats', line(da, yb - 0.15), line(db, yb), color, UP);
  }
  strip(out, 'concrete', line(back, high), line(back, STAND_TOP), concrete, IN);
  // Rear wall behind the frames, and the gable ends.
  strip(out, 'shade', line(back - 0.6, CONCOURSE), line(back - 0.6, STAND_TOP), detail === 'skyline' ? dim : dark, OUT);
  strip(out, 'concrete', line(back, STAND_TOP), line(back - 0.6, STAND_TOP), concrete, UP);
  for (const [P, k] of [[stations[0], -1], [stations.at(-1), 1]]) {
    face(out, 'concrete', [P(front, 13.2), P(back - 0.6, 13.2), P(back - 0.6, STAND_TOP), P(front, low + 0.6)], concrete, [k, 0, 0]);
    face(out, 'concrete', [P(42, CONCOURSE), P(back - 0.6, CONCOURSE), P(back - 0.6, 13.2), P(42, 13.2)], concrete, [k, 0, 0]);
  }
  if (detail === 'skyline') {
    ringBeam(out, stations, 4.2, 11.4, 25.2, STAND_TOP);
    return;
  }
  // Raked frames with three lines of beams; blue-tinted glazing in the lower openings.
  for (const P of stations)
    frame(
      out,
      P,
      [[6.4, 0], [6.4, 14], [3.8, 20], [3.8, STAND_TOP + 0.4], [9.2, STAND_TOP + 0.4], [9.2, 20], [9.2, 14], [9.2, 0]],
      [1, 0, 0],
      0.6,
      false,
    );
  ringBeam(out, stations, 4.6, 6.2, 25.4, STAND_TOP, false, detail === 'master');
  ringBeam(out, stations, 5.8, 7.4, 17.6, 20.2, false, detail === 'master');
  ringBeam(out, stations, 7.4, 8.8, 8.6, 11);
  strip(out, 'shade', line(back - 0.68, 11.2), line(back - 0.68, 17), glazing, OUT);
  // Steel struts carry the roof edge.
  for (const [i, P] of stations.entries()) {
    if (i % 2) continue;
    for (const lean of [-3.2, 3.2]) {
      const x = Math.min(xs.at(-1), Math.max(xs[0], xs[i] + lean));
      const z = s * (edgeZ(x, s) - 2.6);
      beam(out, 'steel', P(5.6, STAND_TOP), [x, roofY(x, z) - 1.5, z], 0.5, 0.5, white);
    }
  }
}

function endFrames(out, s, detail) {
  const bays = { master: 14, district: 7, skyline: 3 }[detail];
  const spread = 0.76;
  const angles = Array.from({ length: bays + 1 }, (_, i) => (s > 0 ? 0 : Math.PI) + lerp(-spread, spread, i / bays));
  const stations = angles.map((a) => {
    const r = reach(EDGE, a);
    return (d, y) => at(a, r - d, y);
  });
  // Stair towers between the side stands and the open ends.
  for (const z of [-1, 1]) {
    const x0 = MID + s * (STAND + 1.5);
    const x1 = MID + s * (STAND + 11);
    const near = Math.min(edgeZ(x0, z), edgeZ(x1, z)) - 6.5;
    box(out, 'concrete', [Math.min(x0, x1), CONCOURSE - 0.2, Math.min(z * near, z * (near - 14))], [Math.max(x0, x1), 25.4, Math.max(z * near, z * (near - 14))], concrete);
  }
  if (detail === 'skyline') {
    ringBeam(out, stations, 3.2, 4.8, 17.4, 20.2, true);
    ringBeam(out, stations, 8, 9.4, 9.2, 12.2);
    return;
  }
  for (const [i, P] of stations.entries()) {
    const a = angles[i];
    const along = [-Math.sin(a), 0, Math.cos(a)];
    frame(
      out,
      P,
      [[8.3, -1], [8.3, 12.6], [3.0, 17.6], [3.0, 20.4], [5.4, 20.4], [5.8, 18.2], [11.4, 12.2], [11.4, -1]],
      along,
      0.55,
      detail === 'master',
    );
    if (detail === 'district' && i % 2) continue;
    for (const lean of i % 2 ? [0] : [-0.022, 0.022]) {
      const [x, , z] = at(a + lean, reach(EDGE, a + lean) - 2.4, 0);
      beam(out, 'steel', P(4.2, 20.3), [x, roofY(x, z) - 1.5, z], 0.45, 0.45, white);
    }
  }
  ringBeam(out, stations, 3.4, 4.8, 17.4, 20.2, true, detail === 'master');
  ringBeam(out, stations, 8.7, 9.8, 9.2, 12.2, true, detail === 'master');
}

function canopy(out, detail) {
  const angles = around({ master: 64, district: 28, skyline: 16 }[detail]);
  const edge = (d) => angles.map((a) => at(a, reach(EDGE, a), outerY(a) - d));
  const rim = (d) => angles.map((a) => at(a, reach(OPENING, a), innerY(a) - d));
  strip(out, 'roof', edge(0), rim(0), sheet, UP, true);
  strip(out, 'steel', edge(1.7), edge(0), truss, OUT, true);
  strip(out, 'steel', rim(1.7), rim(0), truss, IN, true);
  if (detail === 'skyline') return;
  strip(out, 'concrete', edge(1.7), rim(1.7), soffit, DOWN, true);
  if (detail !== 'master') return;
  // Chords and zigzag of the edge truss.
  for (const [ring, height, push, to] of [[EDGE, outerY, 0.09, OUT], [OPENING, innerY, -0.09, IN]]) {
    const line = (d) => angles.map((a) => at(a, reach(ring, a) + push, height(a) - d));
    strip(out, 'steel', line(1.76), line(1.5), white, to, true);
    strip(out, 'steel', line(0.26), line(-0.04), white, to, true);
    for (let i = 0; i < angles.length; i++) {
      const [low, high] = [line(1.5), line(0.26)];
      const k = (i + 1) % angles.length;
      const mid = high[i].map((v, j) => (v + high[k][j]) / 2);
      const wide = (p, q, t) => p.map((v, j) => lerp(v, q[j], t));
      face(out, 'steel', [low[i], wide(low[i], low[k], 0.035), wide(mid, high[k], 0.05), mid], white, to(mid));
      face(out, 'steel', [wide(low[k], low[i], 0.035), low[k], mid, wide(mid, high[i], 0.05)], white, to(mid));
    }
  }
}

function suspension(out, detail) {
  const steps = { master: 22, district: 10, skyline: 5 }[detail];
  const sides = { master: 6, district: 4, skyline: 3 }[detail];
  for (const s of [-1, 1]) {
    const side = (t) => [MID + SIDE_ARCH.half * t, COLUMN + SIDE_ARCH.rise * (1 - t * t), s * SIDE_ARCH.out];
    const end = (t) => [MID + s * END_ARCH.out, COLUMN + END_ARCH.rise * (1 - t * t), END_ARCH.half * t];
    for (const [curve, nodes] of [[side, 10], [end, 7]]) {
      const points = Array.from({ length: steps + 1 }, (_, i) => curve(-1 + (2 * i) / steps));
      tubePath(out, 'steel', points, detail === 'skyline' ? 1.15 : 1.02, white, sides);
      for (const t of [-1, 1]) {
        const [x, , z] = curve(t);
        const ring = (r) => radialRing(0, r, r, { master: 14, district: 6, skyline: 4 }[detail], [x, z]).map(([u, , v]) => [u, v]);
        extrude(out, 'concrete', ring(2.4), -3, detail === 'master' ? 32.8 : COLUMN, concrete);
        if (detail === 'master') extrude(out, 'concrete', ring(2.52), 32.8, COLUMN + 0.1, white, { bottom: true });
      }
      // Lattice legs from the arch down to the roof, one outward and one inward of it.
      const legs = detail === 'master' ? nodes : detail === 'district' ? Math.ceil(nodes / 2) : 2;
      for (let i = 0; i < legs; i++) {
        const t = lerp(-1, 1, i / (legs - 1)) * (detail === 'skyline' ? 0.45 : 0.86);
        const top = curve(t);
        for (const k of [-1, 1]) {
          const foot =
            curve === side
              ? [top[0] + k * 7.5, 0, top[2] + k * s * 13]
              : [top[0] + k * s * 12, 0, top[2] + k * 7.5];
          foot[1] = roofY(foot[0], foot[2]) - 0.1;
          const spot = Math.atan2(foot[2], foot[0]);
          if (top[1] - foot[1] < 2 || Math.hypot(foot[0], foot[2]) > reach(EDGE, spot) - 1.5) continue;
          if (detail === 'master') beam(out, 'steel', top, foot, 0.85, 0.5, white);
          else tube(out, 'steel', top, foot, detail === 'skyline' ? 0.6 : 0.45, white, 3);
        }
      }
      if (curve === side || detail === 'skyline') continue;
      // The end arches are tied: one tube between the column tops, one raised on hangers.
      beam(out, 'steel', [curve(-1)[0], COLUMN - 0.4, curve(-1)[2]], [curve(1)[0], COLUMN - 0.4, curve(1)[2]], 0.6, 0.6, white);
      if (detail === 'district') continue;
      const tie = 39.6;
      const high = 5;
      const posts = Array.from({ length: high }, (_, i) => curve(lerp(-0.6, 0.6, i / (high - 1))));
      const path = [curve(-0.95), ...posts.map(([x, , z]) => [x, tie, z]), curve(0.95)];
      for (let i = 1; i < path.length; i++) beam(out, 'steel', path[i - 1], path[i], 0.55, 0.55, white);
      for (const [x, y, z] of posts) beam(out, 'steel', [x, y, z], [x, tie, z], 0.4, 0.4, white);
      for (let i = 1; i < posts.length; i++) {
        const inward = i > posts.length / 2 - 0.5;
        const [a, b] = inward ? [posts[i], posts[i - 1]] : [posts[i - 1], posts[i]];
        beam(out, 'steel', a, [b[0], tie, b[2]], 0.28, 0.28, white);
      }
    }
  }
}

function concourseRamps(out, detail) {
  const n = { master: 18, district: 10, skyline: 6 }[detail];
  // Ellipses inscribed in the bounding boxes of OSM building:part relations 11385223 and 11385221.
  // Each deck spans its part's mapped attachment chord at the bowl.
  for (const [x, z, rx, rz, x0, x1] of [
    [52.3, -132.5, 20.7, 18.4, 33.8, 65.1],
    [-48.65, -131.45, 20.75, 17.15, -63.8, -30.8],
  ]) {
    const edge = (y, f) => radialRing(y, rx * f, rz * f, n, [x, z]);
    loft(out, 'base', [edge(-2, 0.97), edge(0.125, 1), edge(13.8, 1)], concrete, { cap: false });
    loft(out, 'concrete', [edge(14.25, 1.01), edge(14.21, 0.44)], dim, { cap: false });
    if (detail === 'skyline') continue;
    loft(out, 'concrete', [edge(13.8, 1.01), edge(14.25, 1.01)], concrete, { cap: false });
    loft(out, 'shade', [edge(14.2, 0.44), edge(1.1, 0.44)], dark, { cap: false });
    box(out, 'concrete', [x0, 8.1, z], [x1, 13.4, -105], concrete);
    // The turns of the ramp show as dark bands between its parapets.
    for (const y of detail === 'master' ? [2.4, 5.4, 8.4, 11.4] : [])
      loft(out, 'shade', [edge(y, 1.004), edge(y + 1.2, 1.004)], dark, { cap: false });
  }
  for (const mapped of [EAST_PLATFORM, NORTH_PLATFORM]) {
    const ring = detail === 'skyline' ? mapped.filter((_, i) => i % 4 === 0 || i === mapped.length - 1) : mapped;
    extrude(out, 'base', ring, -3.2, detail === 'master' ? CONCOURSE - 0.06 : CONCOURSE + 0.8, concrete);
    if (detail !== 'master') continue;
    // Parapet along the free edge and shaded bays below it.
    for (let i = 0; i + 1 < ring.length; i++) {
      const [[x0, z0], [x1, z1]] = [ring[i], ring[i + 1]];
      const length = Math.hypot(x1 - x0, z1 - z0);
      const n0 = [(z0 - z1) / length, (x1 - x0) / length];
      const flip = n0[0] * (x0 + x1) + n0[1] * (z0 + z1) < 0 ? -1 : 1;
      const p = (t, d, y) => [lerp(x0, x1, t) + n0[0] * flip * d, y, lerp(z0, z1, t) + n0[1] * flip * d];
      beam(out, 'concrete', p(0, -0.2, CONCOURSE + 0.5), p(1, -0.2, CONCOURSE + 0.5), 0.36, 1.2, concrete);
      if (length < 20) continue;
      const bays = 7;
      for (let k = 0; k < bays; k++) {
        const [a, b] = [(k + 0.14) / bays, (k + 0.86) / bays];
        face(out, 'shade', [p(a, 0.05, 3.4), p(b, 0.05, 3.4), p(b, 0.05, 5.9), p(a, 0.05, 5.9)], dark, [n0[0] * flip, 0, n0[1] * flip]);
      }
    }
  }
}

function westEntrance(out, detail) {
  if (detail !== 'master') return;
  // Landing on OSM building:part relation 11385222 (half-width 15.2 m, outer edge z -143.6);
  // a generic stair with 12 one-meter steps descends outward from it.
  const half = 15.2;
  const edge = -143.6;
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const z = edge - (steps - i);
    box(out, 'base', [-half, 0.7, z], [half, 3.15 + 3.05 * t, z + 1.01], concrete);
  }
  box(out, 'base', [-half, -3.1, edge], [half, 6.2, -111.4], concrete);
  box(out, 'shade', [-(half - 0.7), 6.19, -116.2], [half - 0.7, 11.65, -114.8], dark);
  box(out, 'roof', [-(half + 2.05), 11.45, -123.4], [half + 2.05, 12.08, -111.3], white);
  const mullions = half - 0.7 - 1.55;
  for (let i = 0; i < 9; i++) {
    const x = -mullions + (2 * mullions * i) / 8;
    box(out, 'steel', [x - 0.105, 6.21, -116.42], [x + 0.105, 11.44, -115.81], white);
  }
}

function capsule(y, r, n) {
  return [0, 1].flatMap((side) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const angle = Math.PI / 2 - Math.PI * (side + i / n);
      return [(side === 0 ? 42.195 : -42.195) + r * Math.cos(angle), y, r * Math.sin(angle)];
    }),
  );
}

function field(out, detail) {
  const n = { master: 15, district: 7, skyline: 3 }[detail];
  const lane = 1.22;
  loft(out, 'turf', [oval(92.5, 52.5), oval(92.5, 52.5)].map((ring, i) => ring.toReversed().filter((_, k) => detail === 'master' || k % (detail === 'district' ? 4 : 12) === 0).map(([x, z]) => [x, i ? 0.19 : -0.2, z])), verge);
  loft(out, 'turf', [capsule(0.2, 36.51, n), capsule(0.42, 36.51, n)], green);
  loft(out, 'track', [capsule(0.2, 36.5 + 9 * lane, n), capsule(0.42, 36.5 + 9 * lane, n), capsule(0.42, 36.49, n)], track, { cap: false });
  if (detail === 'skyline') return;
  const skips = detail === 'master' ? 1 : 9;
  for (let i = 0; i <= 9; i += skips) {
    const r = 36.52 + i * lane;
    loft(out, 'line', [capsule(0.482, r + 0.054, n), capsule(0.482, r - 0.054, n)], mark, { cap: false });
  }
  const stripes = detail === 'master' ? 10 : 6;
  for (let i = 0; i < stripes; i += 2) {
    const x = -53.5 + (107 * i) / stripes;
    face(out, 'turf', [[x, 0.46, -34.3], [x, 0.46, 34.3], [x + 107 / stripes, 0.46, 34.3], [x + 107 / stripes, 0.46, -34.3]], greenLight, [0, 1, 0]);
  }
  const w = 0.14;
  const line = (x0, z0, x1, z1) =>
    face(out, 'line', [[x0, 0.505, z0], [x0, 0.505, z1], [x1, 0.505, z1], [x1, 0.505, z0]], mark, [0, 1, 0]);
  for (const z of [-34, 34]) line(-52.5, z - w, 52.5, z + w);
  for (const x of [-52.5, 0, 52.5]) line(x - w, -34, x + w, 34);
  loft(out, 'line', [radialRing(0.515, 9.27, 9.27, n), radialRing(0.515, 9.09, 9.09, n)], mark, { cap: false });
  for (const side of [-1, 1]) {
    const x = side * 52.5;
    const inner = x - side * 16.5;
    const [a, b] = [x, inner].sort((p, q) => p - q);
    for (const z of [-20.16, 20.16]) line(a, z - w, b, z + w);
    line(inner - w, -20.16, inner + w, 20.16);
    if (detail !== 'master') continue;
    for (const z of [-3.66, 3.66]) beam(out, 'line', [x, 0.42, z], [x, 2.86, z], 0.13, 0.13, mark);
    beam(out, 'line', [x, 2.86, -3.66], [x, 2.86, 3.66], 0.13, 0.13, mark);
  }
}

function stadium(out, detail) {
  field(out, detail);
  bowl(out, detail);
  for (const s of [-1, 1]) {
    sideStand(out, s, detail);
    endFrames(out, s, detail);
  }
  canopy(out, detail);
  suspension(out, detail);
  concourseRamps(out, detail);
  westEntrance(out, detail);
}
const level = (detail, maxTriangles) =>
  layered(outward((out) => stadium(out, detail), { grade: -2, maxTriangles, bowl: true }), { over: LAYERS, grade: -2 });
export const buildModel = level('master', 16000);
export const buildDistrict = level('district', 4000);
export const buildSkyline = level('skyline', 1000);
