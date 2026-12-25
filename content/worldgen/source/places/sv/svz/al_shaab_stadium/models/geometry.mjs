/**
 * Al-Shaab Stadium, Baghdad: a C-shaped open bowl on inclined concrete frames, a straight covered
 * grandstand in its open side, a blue running track and four lattice floodlight masts.
 *
 * Meters. +Z is south along the pitch, +X east, y = 0 the ground outside; the origin is the middle of
 * the pitch. Pitch, track and both stands follow outlines mapped in OpenStreetMap (ways 1494484765 to
 * 1494484769). The rake of the bowl, its rim, the entrances in the tiers, the masts and the frames under
 * the tiers were measured in open photographs; the grandstand follows the architect's model.
 */
import {
  band,
  beam,
  box,
  chairRows,
  face,
  pitch,
  rod,
  seats,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  plastic: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Seats and painted lines', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.85 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', name: 'Grass, track and paving', roughness: 0.95 },
};

const C = {
  concrete: rgb('c9c4b6'),
  light: rgb('d8d4c8'),
  shade: rgb('a9a598'),
  ribbed: rgb('b3ad9d'),
  dark: rgb('2c3134'),
  blue: rgb('2f62a8'),
  blueB: rgb('386db3'),
  white: rgb('e4e6e4'),
  edge: rgb('2b6db4'),
  step: rgb('8fa3b5'),
  steel: rgb('b9bfc1'),
  lamp: rgb('e9eceb'),
  board: rgb('24282c'),
  track: rgb('6b8299'),
  lane: rgb('dbe1e2'),
  paving: rgb('c3b9a4'),
  apron: rgb('b9b2a2'),
  roof: rgb('cfcabd'),
  grass: rgb('5d8237'),
};

const INNER = [[-43.2, -79.3], [-39.4, -82.7], [-31.9, -87.8], [-21.7, -92.6], [-13, -95.2], [-4, -96.9], [4.4, -97], [12.7, -96.1], [22.2, -93.5], [32.6, -89.1], [41, -83.6], [46.9, -77.4], [52.4, -69.8], [56.5, -59.2], [59.7, -49], [62.5, -38.1], [64.5, -26.2], [65.6, -15.4], [65.9, -6.8], [65.9, 3.5], [65.3, 15.5], [63.5, 32.2], [59.9, 48.1], [56.9, 58], [53.8, 65.9], [49.9, 72.7], [45.6, 77.9], [40.9, 82.4], [35.3, 86.6], [23, 92], [10.3, 94.6], [-2.3, 94.6], [-12.6, 92.7], [-22.7, 89.3], [-31.8, 84.7], [-42.7, 76.8]];
const OUTER = [[-44, -88], [-34.3, -97.8], [-28, -102.4], [-21.1, -106.4], [-14.2, -109.4], [-6.7, -111.6], [0.1, -112.9], [6.6, -113.5], [13.1, -113.5], [19.5, -113], [32.6, -110.3], [40.6, -107.6], [49.4, -102.7], [57.5, -97.1], [63.9, -91.4], [69.5, -86], [74.7, -78.9], [81.6, -64.4], [88.2, -45.2], [92.8, -21.2], [94.5, -8], [95.3, 8.7], [94.3, 22.6], [93.1, 34.3], [90.7, 45.7], [87.4, 58.2], [82.8, 73], [76, 84.7], [69.3, 93.6], [62.5, 100.9], [55.1, 107.2], [46.4, 112.2], [39.5, 115.4], [30.8, 117.7], [22.6, 118.5], [12.7, 118.6], [4, 117.6], [-4, 115.9], [-9.7, 113.6], [-16.9, 110.2], [-25.1, 105.2], [-31, 100.8], [-39.2, 93.1], [-43.5, 88.1]];
const TRACK_OUT = [[-35.9, -70.6], [-35.8, -72.5], [-44.8, -72.8], [-45.4, 42.6], [-44.8, 49.8], [-42.6, 57.8], [-37.5, 68.2], [-30.1, 76.8], [-22.8, 82.3], [-12.4, 86.9], [-1.3, 88.5], [4.3, 88.7], [16.7, 85.9], [27.6, 80.2], [37, 70.7], [42.8, 60.5], [45.5, 51], [46, 46.8], [45.5, -46], [44.3, -54.5], [41, -63.1], [34.3, -73.6], [24.7, -81.5], [12.9, -87.2], [2.6, -89.1], [-6.1, -88.6], [-15, -86.4], [-25.7, -81.1], [-33.5, -73.9]];
const TRACK_IN = [[-31.3, -62.4], [-34.7, -53.8], [-36.1, -46.5], [-36.8, -39.4], [-36.6, 39.7], [-35.7, 49.1], [-33.4, 57.7], [-28.4, 65.8], [-21.3, 73], [-14.8, 76.9], [-6.9, 79.8], [-1.4, 80.5], [6, 80.2], [13.8, 78.1], [20.5, 74.6], [29.5, 66.4], [35.1, 56.4], [37.3, 45.9], [37.2, -45.3], [35.8, -53.6], [32, -62.5], [24.5, -71.3], [14.3, -77.6], [6.4, -80], [-1.7, -80.5], [-8.5, -79.2], [-17.1, -75.9], [-24.6, -70.3]];

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Points at equal steps along an open line, smoothed a little; its ends stay. */
function even(line, count, passes) {
  const length = [0];
  for (let i = 1; i < line.length; i++)
    length.push(length[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  let points = [];
  for (let k = 0, i = 1; k <= count; k++) {
    const want = (length.at(-1) * k) / count;
    while (i < line.length - 1 && length[i] < want) i++;
    points.push(mix(line[i - 1], line[i], (want - length[i - 1]) / (length[i] - length[i - 1])));
  }
  for (let pass = 0; pass < passes; pass++)
    points = points.map((p, k) =>
      k === 0 || k === count ? p : p.map((v, a) => (points[k - 1][a] + 2 * v + points[k + 1][a]) / 4),
    );
  return points;
}
const N = 160;
const inner = even(INNER, N, 10);
const outer = even(OUTER, N, 10);
let depth = inner.map((p, i) => Math.hypot(outer[i][0] - p[0], outer[i][1] - p[1]));
for (let pass = 0; pass < 24; pass++)
  depth = depth.map((v, i) => (depth[Math.max(0, i - 1)] + 2 * v + depth[Math.min(N, i + 1)]) / 4);
const along = (list, s) => {
  const at = Math.min(N - 1e-6, Math.max(0, s * N));
  const i = Math.floor(at);
  const [a, b] = [list[i], list[i + 1]];
  return Array.isArray(a) ? mix(a, b, at - i) : a + (b - a) * (at - i);
};

const FOOT = 1.7; // top of the wall in front of the first row
const RAKE = 0.49; // rise of the bowl for each meter of depth
const rim = (s) => FOOT + RAKE * along(depth, s);
/** The line round the bowl at depth t (0 first row, 1 rim), `lift` meters over the tier. */
const bowl =
  (t, lift = 0) =>
  (s) => {
    const [x, z] = mix(along(inner, s), along(outer, s), t);
    return [x, FOOT + (rim(s) - FOOT) * t + lift, z];
  };
const level =
  (t, y) =>
  (s) => {
    const [x, , z] = bowl(t)(s);
    return [x, y, z];
  };

const BLOCKS = 26;
const isWhite = (block) => block % 5 === 2;
function blockCuts(perBlock, share) {
  const cuts = [0];
  for (let i = 0; i < BLOCKS; i++) {
    if (i) cuts.push((i + share) / BLOCKS);
    for (let j = 1; j <= perBlock; j++)
      cuts.push((i + (i ? share : 0) + ((1 - (i ? share : 0)) * j) / perBlock) / BLOCKS);
  }
  return cuts;
}

/** A plate of even thickness from four corners, for end walls and side walls. */
function plate(out, slot, corners, push, color) {
  const other = corners.map((p) => p.map((v, a) => v + push[a]));
  face(out, slot, corners, color, push.map((v) => -v));
  face(out, slot, other, color, push);
  const middle = [0, 1, 2].map((a) => (corners[0][a] + corners[2][a] + other[0][a] + other[2][a]) / 4);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const side = [corners[i], corners[j], other[j], other[i]];
    const away = [0, 1, 2].map((a) => side.reduce((sum, p) => sum + p[a], 0) / 4 - middle[a]);
    face(out, slot, side, color, away);
  }
}

function bowlStand(out, L) {
  const share = 0.13;
  const cuts = L > 0 ? blockCuts([0, 1, 2, 3][L], share) : Array.from({ length: 27 }, (_, i) => i / 26);
  const blockOf = (s) => Math.min(BLOCKS - 1, Math.floor(s * BLOCKS + 1e-9));
  const isAisle = (s) => {
    const i = blockOf(s);
    return L > 0 && i > 0 && s * BLOCKS - i < share;
  };
  const color = (_cell, row, s) => (isWhite(blockOf(s)) ? C.white : row % 2 ? C.blueB : C.blue);
  if (L > 1) {
    const rows = L > 2 ? 26 : 10;
    const mid = (cell) => {
      const s = (cuts[cell] + cuts[cell + 1]) / 2;
      return isAisle(s) ? C.step : undefined;
    };
    chairRows(out, {
      cuts,
      rows,
      rake: (t) => bowl(t, -0.34),
      color,
      aisle: mid,
      share: 0.72,
      slot: 'plastic',
      floorSlot: 'concrete',
      floor: C.concrete,
    });
  } else {
    const parts = L ? [0, 0.34, 0.67, 1] : [0, 1];
    for (let i = 1; i < parts.length; i++)
      band(out, 'plastic', cuts, bowl(parts[i - 1]), bowl(parts[i]), (_c, s) => (isAisle(s) ? C.step : color(0, 0, s)), 'up');
  }
  band(out, 'concrete', cuts, level(0, -0.6), bowl(0), C.light, 'in');
  const ring = L > 1 ? Array.from({ length: 105 }, (_, i) => i / 104) : cuts;
  // The rim: a painted parapet above, a concrete edge below.
  const tip = 0.75;
  band(out, 'metal', ring, bowl(1, 0.02), bowl(1, 1.15), C.edge, 'out');
  band(out, 'concrete', ring, bowl(1, -tip), bowl(1, 0.02), C.light, 'out');
  if (L > 0) {
    band(out, 'metal', ring, bowl(0.991, -0.1), bowl(0.991, 1.15), C.edge, 'in');
    band(out, 'metal', ring, bowl(0.991, 1.15), bowl(1, 1.15), C.edge, 'up');
  } else band(out, 'metal', ring, bowl(1, 0.02), bowl(1, 1.15), C.edge, 'in');
  // Underside of the tiers and the wall that stands back below them.
  const wall = 0.52;
  band(out, 'concrete', ring, bowl(wall, -tip), bowl(1, -tip), C.shade, 'down');
  band(out, 'panel', ring, level(wall, -0.6), bowl(wall, -tip), C.ribbed, 'out');
  // End walls beside the grandstand.
  for (const s of [0, 1]) {
    const [a, b] = [bowl(0, 0.75)(s), bowl(1, 1.15)(s)];
    const step = bowl(0.5)(s ? 0.99 : 0.01);
    const at = bowl(0.5)(s);
    const push = [at[0] - step[0], 0, at[2] - step[2]];
    const size = Math.hypot(push[0], push[2]);
    plate(out, 'concrete', [[a[0], -0.6, a[2]], [b[0], -0.6, b[2]], b, a], push.map((v) => (v / size) * 0.35), C.light);
  }
  if (L === 0) return;

  // Frames: two legs meet in a node under the tier, from where a beam carries the rim.
  const frames = [0, 26, 60, 78][L];
  for (let i = 0; i < frames; i++) {
    const s = (i + 0.5) / frames;
    const node = bowl(0.83, -tip - 0.35)(s);
    const width = L > 1 ? 0.42 : 0.7;
    const outerFoot = level(0.75, -0.4)(s);
    beam(out, 'concrete', outerFoot, node, width, 0.75, C.light);
    if (L > 1) {
      beam(out, 'concrete', level(0.57, -0.4)(s), node, width, 0.7, C.light);
      beam(out, 'concrete', bowl(0.53, -tip - 0.4)(s), bowl(0.985, -tip - 0.12)(s), width, 0.8, C.concrete);
    }
  }
  // Upright ribs on the wall below the tiers, and a door in every third bay.
  if (L > 1) {
    const put = (s, y) => {
      const [x, , z] = level(wall + 0.005, 0)(s);
      return [x, y, z];
    };
    const strip = (s0, s1, y0, y1, slot, color) => {
      const [a, b] = [put(s0, y0), put(s1, y0)];
      face(out, slot, [a, b, put(s1, y1), put(s0, y1)], color, [a[0], 0, a[2]]);
    };
    const ribs = L > 2 ? 7 : 3;
    for (let i = 0; i < frames; i++) {
      const s0 = (i + 0.62) / frames;
      const s1 = (i + 1.38) / frames;
      if (s1 > 0.99) continue;
      const door = i % 3 === 0;
      if (door) strip(s0, s1, 0, 2.7, 'metal', C.dark);
      const top = Math.min(bowl(wall, -tip)(s0)[1], bowl(wall, -tip)(s1)[1]) - 0.15;
      if (top < 3.2) continue;
      for (let k = 0; k < ribs; k++) {
        const at = s0 + ((s1 - s0) * (k + 0.25)) / ribs;
        strip(at, at + ((s1 - s0) * 0.5) / ribs, door ? 3 : 0.3, top, 'panel', C.light);
      }
    }
  }
  // Entrances in the tiers, one beside every flight of steps.
  for (let i = 1; i < BLOCKS; i++) {
    const s = (i + share * 0.5) / BLOCKS;
    const [p, q] = [bowl(0.27)(s), bowl(0.42)(s)];
    const [ux, uz] = [q[0] - p[0], q[2] - p[2]];
    const reach = Math.hypot(ux, uz);
    const [dx, dz] = [ux / reach, uz / reach];
    const half = 1.9;
    const corner = (side, end, y) => {
      const o = end ? q : p;
      return [o[0] - dz * side * half, y, o[2] + dx * side * half];
    };
    const [y0, y1] = [p[1] - 0.3, q[1] + 0.75];
    face(out, 'plastic', [corner(-1, 0, y0), corner(1, 0, y0), corner(1, 0, y1 - 0.65), corner(-1, 0, y1 - 0.65)], C.dark, [-dx, 0, -dz]);
    face(out, 'metal', [corner(-1, 0, y1 - 0.65), corner(1, 0, y1 - 0.65), corner(1, 0, y1), corner(-1, 0, y1)], C.edge, [-dx, 0, -dz]);
    face(out, 'metal', [corner(-1, 0, y1), corner(1, 0, y1), corner(1, 1, y1), corner(-1, 1, y1)], C.edge, [0, 1, 0]);
    face(out, 'metal', [corner(-1, 1, y0), corner(1, 1, y0), corner(1, 1, y1), corner(-1, 1, y1)], C.edge, [dx, 0, dz]);
    for (const side of [-1, 1])
      face(out, 'metal', [corner(side, 0, y0), corner(side, 1, y0), corner(side, 1, y1), corner(side, 0, y1)], C.edge, [-dz * side, 0, dx * side]);
  }
  // Fence on the wall in front of the first row.
  if (L > 1) {
    const posts = L > 2 ? 130 : 40;
    const line = Array.from({ length: posts + 1 }, (_, i) => i / posts);
    for (const y of L > 2 ? [0.55, 1.05] : [1.05])
      for (const way of ['in', 'out']) band(out, 'metal', line, bowl(0.004, y), bowl(0.004, y + 0.07), C.lamp, way);
    for (const s of line) rod(out, 'metal', bowl(0.004, -0.05)(s), bowl(0.004, 1.1)(s), 0.09, C.lamp);
  }
}

const Z0 = -69.8;
const Z1 = 65.6;
const BACK = -66.8;
/** The roof of the grandstand: its height over x, from the rear edge up to the thin front edge. */
const ROOF = [
  [BACK, 16.2],
  [-64.6, 18.6],
  [-61, 20.4],
  [-55.5, 21.9],
  [-49.6, 22.8],
];
function grandstand(out, L) {
  const [x0, y0, x1, y1] = [-47.6, FOOT, -63.6, 13.4];
  const bays = 18;
  const cell = L > 2 ? 3 : L > 1 ? 2 : 1;
  const cuts = [];
  for (let i = 0; i < bays; i++) {
    if (L > 1) cuts.push(i / bays);
    for (let j = 0; j < (L > 1 ? cell : 0); j++) cuts.push((i + 0.16 + (0.84 * j) / cell) / bays);
    if (L <= 1 && (L || i % 9 === 0)) cuts.push(i / bays);
  }
  cuts.push(1);
  const line =
    (t, lift = 0) =>
    (s) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + lift, Z0 + 0.4 + (Z1 - Z0 - 0.8) * s];
  const bayOf = (s) => Math.min(bays - 1, Math.floor(s * bays + 1e-9));
  const color = (_cell, row, s) => (bayOf(s) % 6 === 2 || bayOf(s) % 6 === 3 ? C.white : row % 2 ? C.blueB : C.blue);
  const steps = (s) => L > 1 && s * bays - bayOf(s) < 0.16;
  const rows = [1, 2, 8, 18][L];
  if (L > 1)
    chairRows(out, {
      cuts,
      rows,
      rake: (t) => line(t, -0.34),
      color,
      share: 0.72,
      aisle: (i) => (steps((cuts[i] + cuts[i + 1]) / 2) ? C.step : undefined),
      slot: 'plastic',
      floorSlot: 'concrete',
      floor: C.concrete,
    });
  else seats(out, { cuts, rows, rake: line, color, slot: 'plastic', floorSlot: 'concrete', floor: C.concrete });
  const flat = (x, y) => (s) => [x, y, Z0 + 0.4 + (Z1 - Z0 - 0.8) * s];
  const ends = [0, 1];
  // Front wall, gangway behind the last row, rear wall and the two side walls.
  band(out, 'concrete', ends, flat(x0, -0.6), flat(x0, y0), C.light, [1, 0, 0]);
  band(out, 'concrete', ends, flat(x1, y1), flat(-65.4, y1), C.concrete, 'up');
  band(out, 'concrete', ends, flat(-65.4, -0.6), flat(-65.4, 17.2), C.ribbed, [-1, 0, 0]);
  band(out, 'concrete', ends, flat(-65.4, y1), flat(-65.4, 17.2), C.concrete, [1, 0, 0]);
  for (const [z, push] of [
    [Z0, 0.4],
    [Z1, -0.4],
  ])
    plate(out, 'concrete', [[x0, -0.6, z], [-65.6, -0.6, z], [-65.6, y1 + 1.2, z], [x0, y0 + 1.1, z]], [0, 0, push], C.light);
  // Roof slab.
  const points = L > 0 ? ROOF : [ROOF[0], ROOF[2], ROOF[4]];
  for (let i = 1; i < points.length; i++) {
    const [[a, ya], [b, yb]] = [points[i - 1], points[i]];
    const quad = (drop) => [[a, ya - drop, Z0], [b, yb - drop, Z0], [b, yb - drop, Z1], [a, ya - drop, Z1]];
    face(out, 'roof', quad(0), C.roof, [0, 1, 0]);
    face(out, 'concrete', quad(0.3), C.shade, [0, -1, 0]);
    for (const [z, n] of [
      [Z0, -1],
      [Z1, 1],
    ])
      face(out, 'concrete', [[a, ya - 0.3, z], [b, yb - 0.3, z], [b, yb, z], [a, ya, z]], C.light, [0, 0, n]);
  }
  for (const [[x, y], n] of [
    [ROOF[0], -1],
    [ROOF.at(-1), 1],
  ])
    face(out, 'concrete', [[x, y - 0.3, Z0], [x, y - 0.3, Z1], [x, y, Z1], [x, y, Z0]], C.light, [n, 0, 0]);
  if (L === 0) return;
  // Ribs under the roof, carried by pairs of raking legs behind the stand.
  const ribs = L > 1 ? bays + 1 : 7;
  for (let i = 0; i < ribs; i++) {
    const z = Z0 + 0.35 + ((Z1 - Z0 - 0.7) * i) / (ribs - 1);
    for (let k = 1; k < ROOF.length; k++) {
      const deep = 1.25 - 0.2 * k;
      const [a, b] = [ROOF[k - 1], ROOF[k]];
      beam(out, 'concrete', [a[0] + (k > 1 ? 0 : 0.2), a[1] - 0.3 - deep / 2, z], [b[0] - (k > 3 ? 0.25 : 0), b[1] - 0.3 - deep / 2, z], 0.4, deep, C.light);
    }
    beam(out, 'concrete', [-66.5, -0.4, z], [-66.4, 15.6, z], 0.4, 0.6, C.light);
    if (L > 1) beam(out, 'concrete', [-65.9, 8.4, z], [-66.4, 15.6, z], 0.35, 0.5, C.light);
  }
  // Commentary boxes high in the middle, and the entrances in the tier.
  box(out, 'concrete', [-65.2, y1, -12.6], [-61.9, 17.4, 8.4], C.light);
  if (L > 1)
    for (let i = 0; i < 7; i++) box(out, 'metal', [-61.95, 14.6, -12.1 + i * 2.95], [-61.82, 16.7, -9.6 + i * 2.95], C.dark);
  if (L > 1)
    for (const i of [2, 5, 8, 11, 14, 16]) {
      const z = Z0 + 0.4 + ((Z1 - Z0 - 0.8) * (i + 0.08)) / bays;
      box(out, 'metal', [-57.6, 6.6, z - 1.8], [-54.6, 9.6, z + 1.8], C.edge);
      box(out, 'plastic', [-54.62, 6.4, z - 1.55], [-54.52, 8.95, z + 1.55], C.dark);
    }
  if (L > 1)
    for (let i = 0; i < bays; i++) {
      const z = Z0 + 0.35 + ((Z1 - Z0 - 0.7) * (i + 0.5)) / bays;
      box(out, 'metal', [-65.48, i % 4 === 1 ? 0 : 1.2, z - 1.5], [-65.38, 3, z + 1.5], C.dark);
      box(out, 'metal', [-65.48, 5.2, z - 2.6], [-65.38, 6.6, z + 2.6], C.dark);
      box(out, 'metal', [-65.48, 9.4, z - 2.6], [-65.38, 10.8, z + 2.6], C.dark);
    }
  if (L > 1) {
    for (const y of [0.5, 1.02]) box(out, 'metal', [x0 - 0.05, y0 + y, Z0 + 0.4], [x0 + 0.03, y0 + y + 0.07, Z1 - 0.4], C.lamp);
    const posts = L > 2 ? 45 : 20;
    for (let i = 0; i <= posts; i++) {
      const z = Z0 + 0.5 + ((Z1 - Z0 - 1) * i) / posts;
      rod(out, 'metal', [x0, y0 - 0.05, z], [x0, y0 + 1.08, z], 0.09, C.lamp);
    }
  }
}

function field(out, L) {
  const count = [28, 44, 72, 96][L];
  const loop = (line) => {
    const points = even([...line, line[0]], count, 0);
    return (y, t = 0, other = points) =>
      (s) => {
        const i = Math.round(s * count);
        const [x, z] = mix(points[i], other[i], t);
        return [x, y, z];
      };
  };
  const [oval, edge] = [loop(TRACK_IN), loop(TRACK_OUT)];
  const outerPoints = even([...TRACK_OUT, TRACK_OUT[0]], count, 0);
  const cuts = Array.from({ length: count + 1 }, (_, i) => i / count);
  band(out, 'turf', cuts, oval(0.2), edge(0.2), C.track, 'up');
  // Paving between the track and the stands; it runs a little under the stands.
  const reach = [...INNER.map(([x, z]) => [x * 1.012, z * 1.012]), [-48.4, 77.5], [-48.4, -80]];
  const ray = (angle) => {
    const [dx, dz] = [Math.sin(angle), Math.cos(angle)];
    let best = 0;
    reach.forEach((a, i) => {
      const b = reach[(i + 1) % reach.length];
      const [ex, ez] = [b[0] - a[0], b[1] - a[1]];
      const det = dx * -ez + dz * ex;
      if (Math.abs(det) < 1e-9) return;
      const r = (a[0] * -ez + a[1] * ex) / det;
      const u = (dx * a[1] - dz * a[0]) / det;
      if (r > best && u >= -1e-6 && u <= 1 + 1e-6) best = r;
    });
    return [dx * best, dz * best];
  };
  const far = outerPoints.map(([x, z]) => ray(Math.atan2(x, z)));
  const farAt = (y) => (s) => {
    const [x, z] = far[Math.round(s * count)];
    return [x, y, z];
  };
  band(out, 'turf', cuts, edge(0.2), farAt(0.2), C.apron, 'up');
  band(out, 'turf', cuts, farAt(-0.6), farAt(0.2), C.apron, 'out');
  // The two half circles inside the track, and the grass beside the pitch.
  for (let i = 0; i < count; i++) {
    const [a, b] = [oval(0.2)(i / count), oval(0.2)((i + 1) / count)];
    const beside = Math.abs(a[2] + b[2]) < 106;
    tri(out, 'turf', [0, 0.2, 0], a, b, beside ? C.grass : C.paving);
  }
  if (L > 1) {
    // Lane lines at equal steps outward from the inner edge, and the straight lanes of the sprint start.
    const lanes = 8;
    const ring = even([...TRACK_IN, TRACK_IN[0]], count, 0);
    const lane = (reach) => (s) => {
      const i = Math.round(s * count) % count;
      const [a, b, c] = [ring[(i + count - 1) % count], ring[(i + 1) % count], ring[i]];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [nx, nz] = [(b[1] - a[1]) / length, (a[0] - b[0]) / length];
      const side = nx * c[0] + nz * c[1] < 0 ? -reach : reach;
      return [c[0] + nx * side, 0.225, c[1] + nz * side];
    };
    for (let i = 0; i <= lanes; i++) {
      const reach = 0.3 + (7.4 * i) / lanes;
      band(out, 'plastic', cuts, lane(reach - 0.05), lane(reach + 0.05), C.lane, 'up');
      if (L < 3) continue;
      const x = -36.8 - reach;
      const straight = (at) => (s) => [at, 0.23, -44 - 24.6 * s];
      band(out, 'plastic', [0, 1], straight(x + 0.05), straight(x - 0.05), C.lane, 'up');
    }
  }
  pitch(out, L, {
    y: 0.32,
    apron: [35.6, 53.4],
    grass: [rgb('5f8c36'), rgb('6d9a41')],
    surround: C.grass,
    chalk: C.white,
    depth: 0.3,
  });
}

function mast(out, L, x, z) {
  const height = 55;
  const half = 1.5;
  const reach = Math.hypot(x, z);
  const [fx, fz] = [-x / reach, -z / reach]; // towards the pitch
  const at = (u, y, d) => [x - fz * u + fx * d, y, z + fx * u + fz * d];
  const [low, top] = [height - 8, height];
  if (L < 2) beam(out, 'metal', [x, -0.5, z], [x, low, z], L ? 2 : 2.4, L ? 2 : 2.4, C.steel);
  else {
    const corners = [[-half, -half], [half, -half], [half, half], [-half, half]];
    const stages = L > 2 ? 11 : 6;
    for (const [u, d] of corners) beam(out, 'metal', at(u, -0.5, d), at(u, low, d), 0.24, 0.24, C.steel);
    for (let i = 1; i <= stages; i++) {
      const [ya, yb] = [((i - 1) * low) / stages, (i * low) / stages];
      corners.forEach(([u, d], k) => {
        const [v, e] = corners[(k + 1) % 4];
        rod(out, 'metal', at(u, yb, d), at(v, yb, e), 0.14, C.steel);
        rod(out, 'metal', at(u, (i + k) % 2 ? ya : yb, d), at(v, (i + k) % 2 ? yb : ya, e), 0.12, C.steel);
      });
    }
  }
  // Lamp frame, leaning a little towards the pitch.
  const lean = (u, y, d) => at(u, y, d + (top - y) * -0.12 + 1.6);
  const [w, a] = [4.6, low - 0.2];
  const slab = (u0, u1, y0, y1, d0, d1, slot, color) => {
    const p = (u, y, d) => lean(u, y, d);
    face(out, slot, [p(u0, y0, d1), p(u1, y0, d1), p(u1, y1, d1), p(u0, y1, d1)], color, [fx, 0, fz]);
    face(out, slot, [p(u0, y0, d0), p(u1, y0, d0), p(u1, y1, d0), p(u0, y1, d0)], color, [-fx, 0, -fz]);
    face(out, slot, [p(u0, y1, d0), p(u1, y1, d0), p(u1, y1, d1), p(u0, y1, d1)], color, [0, 1, 0]);
    face(out, slot, [p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1)], color, [0, -1, 0]);
    face(out, slot, [p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0)], color, [fz, 0, -fx]);
    face(out, slot, [p(u1, y0, d0), p(u1, y0, d1), p(u1, y1, d1), p(u1, y1, d0)], color, [-fz, 0, fx]);
  };
  slab(-w, w, a, top, -0.25, 0, 'metal', L > 1 ? C.board : C.steel);
  if (L > 1) {
    beam(out, 'metal', at(-w, a - 0.1, 0.9), at(w, a - 0.1, 0.9), 1.6, 0.16, C.steel);
    const rows = 7;
    const columns = 8;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < columns; c++) {
        const [u, y] = [-w + 0.35 + (c * (2 * w - 0.7)) / columns, a + 0.4 + (r * (top - a - 0.6)) / rows];
        const q = [lean(u, y, 0.06), lean(u + 0.72, y, 0.06), lean(u + 0.72, y + 0.72, 0.06), lean(u, y + 0.72, 0.06)];
        face(out, 'plastic', q, C.lamp, [fx, 0, fz]);
      }
  }
}

/** The score board on the rim behind the southern goal. */
function board(out, L) {
  const [cx, w, z] = [7, 12, 117.4];
  const y = rim(0.79) + 1.9;
  box(out, 'metal', [cx - w, y, z - 0.4], [cx + w, y + 8.4, z + 0.9], C.board);
  if (L === 0) return;
  for (const x of [-8.5, 0, 8.5]) box(out, 'metal', [cx + x - 0.5, y - 5, z], [cx + x + 0.5, y + 0.1, z + 0.7], C.steel);
}

function build(out, L) {
  field(out, L);
  bowlStand(out, L);
  grandstand(out, L);
  for (const [x, z] of [
    [80, 91],
    [74.5, -91.5],
    [-71, 78],
    [-72, -76],
  ])
    mast(out, L, x, z);
  board(out, L);
}

export const buildCloseup = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
