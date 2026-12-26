/**
 * The Cathedral of Christ the Light: two leaning glass shells on a battered concrete base, a pointed
 * window between them at each end, a roof that folds down to the middle, and the raised plaza.
 *
 * Frame: +Z runs south-southeast along the nave to the vestibule, Y = 0 is the ground at the anchor
 * and the plaza lies at `terraceHeight`. Each shell is a strip of a cone about its own upright axis
 * on the far side of the nave, so every mullion is a straight meridian that leans in toward the
 * top. The shells end short of each other; between their ends stands the arch, whose apex lies
 * further in than its foot, and the roof runs from the shells' high corners down to those apexes.
 * Sizes come from the mapped outline and from open photographs (reference-rights/open-review.md).
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const white = 'palette:#ffffff';
export const surfaces = {
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.78, metallic: 0.04 },
  timber: { slot: 'door', localRef: white, name: 'Timber', roughness: 0.7, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: white,
    name: 'Fritted glazing',
    roughness: 0.32,
    metallic: 0.12,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.18 },
};

const SHELL = ['84a9a1', '90b5ac', '7b9f98', '9cbdb4', '88aca6'].map(rgb),
  WINDOW = ['b4d3c5', 'a3c6b7', 'bddacd'].map(rgb),
  ROOF = ['5f7f7e', '6d8d8a'].map(rgb),
  DUSK = rgb('4d5f58'), // the glass of the end bays, dark against the timber behind it
  TIMBER = rgb('8a6440'),
  DOOR = rgb('a8683a'),
  CROSS = rgb('6d4b34'),
  MULLION = rgb('d3dad7'),
  FIN = rgb('e6e9e8'),
  RIB = rgb('b7bbb8'),
  CONCRETE = rgb('a7a297'),
  CANOPY = rgb('b3aea3'),
  DARK = rgb('2c3436');
const stone = rgb('aca598');

function face(out, material, points, color) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), color);
}
// Native review of retained elevation tile 15/5255/12661 fixes the skirt controls.
const deckOutline = [
  [-28.05793, 56.37196],
  [-22.89841, 60.36529],
  [-58.39907, 107.52915],
  [-57.21902, 108.34542],
  [-51.59315, 100.82581],
  [-46.96096, 104.83161],
  [-7.26603, 52.08139],
  [-0.422, 42.52805],
  [2.62894, 42.13932],
  [7.97763, 40.74655],
  [12.87453, 38.0982],
  [48.8138, -3.90546],
  [12.89816, -32.28561],
  [2.18902, -34.45933],
  [-4.02582, -33.99577],
  [-8.39541, -31.35989],
  [-14.1841, -26.26343],
  [-23.60235, -14.01115],
  [-25.20924, -15.02837],
  [-48.45342, 14.96207],
  [-37.59461, 23.46358],
  [-55.31341, 46.14783],
  [-66.05927, 37.96022],
  [-83.13781, 60.94589],
  [-86.2144, 64.71193],
  [-55.04391, 88.77238],
  [-65.39136, 101.89082],
  [-63.55858, 103.53583],
];
const deckFooting = [
  [-28.05793, 2.337, 56.37196],
  [-26.33809, 2.386, 57.70307],
  [-24.61825, 2.159, 59.03418],
  [-22.89841, 1.61, 60.36529],
  [-34.73196, 0.171, 76.08658],
  [-46.56552, -0.919, 91.80786],
  [-58.39907, -2.308, 107.52915],
  [-58.00572, -2.334, 107.80124],
  [-57.61237, -2.36, 108.07333],
  [-57.21902, -2.386, 108.34542],
  [-55.34373, -2.309, 105.83888],
  [-53.46844, -2.21, 103.33235],
  [-51.59315, -1.995, 100.82581],
  [-50.04909, -2.244, 102.16108],
  [-48.50502, -2.467, 103.49634],
  [-46.96096, -2.658, 104.83161],
  [-33.72932, -2.321, 87.2482],
  [-20.49767, -2.058, 69.6648],
  [-7.26603, -0.882, 52.08139],
  [-4.98469, -0.462, 48.89694],
  [-2.70334, -0.259, 45.7125],
  [-0.422, -0.209, 42.52805],
  [0.59498, -0.507, 42.39847],
  [1.61196, -0.803, 42.2689],
  [2.62894, -1.097, 42.13932],
  [4.41184, -1.494, 41.67506],
  [6.19473, -1.83, 41.21081],
  [7.97763, -2.16, 40.74655],
  [9.60993, -2.236, 39.86377],
  [11.24223, -2.323, 38.98098],
  [12.87453, -2.416, 38.0982],
  [24.85429, -2.335, 24.09698],
  [36.83404, -2.293, 10.09576],
  [48.8138, -2.335, -3.90546],
  [36.84192, -2.065, -13.36551],
  [24.87004, -1.78, -22.82556],
  [12.89816, -1.286, -32.28561],
  [9.32845, -1.065, -33.01018],
  [5.75873, -0.865, -33.73476],
  [2.18902, -0.76, -34.45933],
  [0.11741, -0.735, -34.30481],
  [-1.95421, -0.71, -34.15029],
  [-4.02582, -0.739, -33.99577],
  [-5.48235, -0.749, -33.11714],
  [-6.93888, -0.743, -32.23852],
  [-8.39541, -0.731, -31.35989],
  [-10.32497, -0.648, -29.66107],
  [-12.25454, -0.557, -27.96225],
  [-14.1841, -0.44, -26.26343],
  [-17.32352, 0.032, -22.17934],
  [-20.46293, 0.422, -18.09524],
  [-23.60235, 1.461, -14.01115],
  [-24.13798, 1.347, -14.35022],
  [-24.67361, 1.283, -14.6893],
  [-25.20924, 1.274, -15.02837],
  [-32.9573, 2.41, -5.03156],
  [-40.70536, 2.427, 4.96526],
  [-48.45342, 2.289, 14.96207],
  [-44.83382, 2.352, 17.79591],
  [-41.21421, 2.411, 20.62974],
  [-37.59461, 2.412, 23.46358],
  [-43.50088, 2.425, 31.025],
  [-49.40714, 2.443, 38.58641],
  [-55.31341, 2.419, 46.14783],
  [-58.89536, 2.448, 43.41863],
  [-62.47732, 2.335, 40.68942],
  [-66.05927, 1.864, 37.96022],
  [-71.75212, 1.946, 45.62211],
  [-77.44496, 2.009, 53.284],
  [-83.13781, 1.462, 60.94589],
  [-84.16334, 1.265, 62.20124],
  [-85.18887, 1.061, 63.45658],
  [-86.2144, 0.843, 64.71193],
  [-75.82424, 2.185, 72.73208],
  [-65.43407, 2.215, 80.75223],
  [-55.04391, -0.255, 88.77238],
  [-58.49306, -0.988, 93.14519],
  [-61.94221, -1.594, 97.51801],
  [-65.39136, -1.889, 101.89082],
  [-64.78043, -1.919, 102.43916],
  [-64.16951, -1.949, 102.98749],
  [-63.55858, -1.981, 103.53583],
  [-51.72503, -0.522, 87.81454],
  [-39.89148, 0.96, 72.09325],
];
const deckTriangles = [
  [1, 2, 3],
  [1, 3, 4],
  [1, 4, 5],
  [1, 5, 6],
  [0, 1, 6],
  [0, 6, 7],
  [7, 8, 9],
  [7, 9, 10],
  [7, 10, 11],
  [0, 7, 11],
  [0, 11, 12],
  [0, 12, 13],
  [0, 13, 14],
  [0, 14, 15],
  [0, 15, 16],
  [0, 16, 17],
  [0, 17, 18],
  [18, 19, 20],
  [0, 18, 20],
  [0, 20, 21],
  [21, 22, 23],
  [0, 21, 23],
  [0, 23, 24],
  [0, 24, 25],
  [27, 0, 25],
  [25, 26, 27],
];
const pilgrimApproach = [
  [
    [-28.05793, 3.04, 56.37196],
    [-22.89841, 3.04, 60.36529],
  ],
  [
    [-32.49551, 2.4468, 62.26744],
    [-27.33599, 2.4059, 66.26077],
  ],
  [
    [-36.93309, 1.8535, 68.16293],
    [-31.77358, 1.7718, 72.15626],
  ],
  [
    [-41.37067, 1.2603, 74.05841],
    [-36.21116, 1.1376, 78.05174],
  ],
  [
    [-45.80826, 0.667, 79.9539],
    [-40.64874, 0.5035, 83.94722],
  ],
  [
    [-50.24584, 0.0738, 85.84938],
    [-45.08632, -0.1306, 89.8427],
  ],
  [
    [-54.68342, -0.5195, 91.74486],
    [-49.5239, -0.7647, 95.73819],
  ],
  [
    [-59.121, -1.1127, 97.64035],
    [-53.96149, -1.3988, 101.63367],
  ],
  [
    [-63.55858, -1.706, 103.53583],
    [-58.39907, -2.033, 107.52915],
  ],
];
const terraceHeight = 3.04;
function podium(out, tier) {
  const top = deckOutline.map(([x, z]) => [x, terraceHeight, z]);
  for (const indices of deckTriangles) {
    const p = indices.map((i) => top[i]);
    out.addTriangle(
      'stone',
      'palette:#ffffff',
      p,
      [0, 1, 0],
      p.map(([x, , z]) => [x, z]),
      stone,
    );
  }
  for (let i = 1; i < pilgrimApproach.length; i++) {
    const [upperLeft, upperRight] = pilgrimApproach[i - 1];
    const [lowerLeft, lowerRight] = pilgrimApproach[i];
    face(out, 'concrete', [upperRight, upperLeft, lowerLeft, lowerRight], rgb('bdb8aa'));
  }
  // The sampled foot of the wall, carried 2 m down so that it also meets the lower ground of the planet terrain.
  const points = (tier === 0 ? deckFooting.filter((_, i) => i % 3 === 0) : deckFooting).map(
    ([x, y, z]) => [x, y - 2, z],
  );
  for (let i = 0; i < points.length; i++) {
    const bottom = points[i],
      next = points[(i + 1) % points.length];
    face(
      out,
      'stone',
      [bottom, next, [next[0], terraceHeight, next[2]], [bottom[0], terraceHeight, bottom[2]]],
      stone,
    );
  }
}
// Heights above the plaza: the concrete base 4.5 m, the high edge of the glass 36.9 m, the fins
// 41.45 m (the published 136 ft).
const BASE_TOP = terraceHeight + 4.5;
const GLASS_FOOT = BASE_TOP - 0.1;
const CREST = terraceHeight + 36.9;
const FIN_TOP = terraceHeight + 41.45;
/** Half axes of the mapped base, and its batter toward the glass. */
const BASE = [21.7, 31.3];
const BATTER = 0.976;
/** A shell's upright axis across the nave, its radius at the foot, lean, bulge and half angle. */
const AXIS = 17.6,
  RADIUS = 38.2,
  LEAN = 5,
  BULGE = 0.4,
  SPAN = Math.asin(27.6 / 38.2);
/** The end arch: half width and distance out at its foot, and how far its apex draws back in. */
const ARCH = { half: 6.9, foot: 27.2, recess: 10.4, top: CREST - 4.3 };
const VALLEY = CREST - 3.7;
/** Its outline from foot to apex: [height, half width, recess], each as a share. */
const ARCH_LINE = [
  [0, 1, 0],
  [0.2, 0.975, 0.08],
  [0.415, 0.866, 0.2],
  [0.56, 0.723, 0.33],
  [0.71, 0.53, 0.46],
  [0.86, 0.3, 0.67],
  [1, 0, 1],
];
/** The fold down the middle of the end window stands this far out at its foot. */
const FOLD_FOOT = 21.4;

const mix = (a, b, t) => a + (b - a) * t;
const steps = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);

/** A point of a shell: side 1 east, -1 west; angle from abreast (radians, + toward the entry). */
function shell(side, angle, y, proud = 0) {
  const t = (y - GLASS_FOOT) / (CREST - GLASS_FOOT);
  const bulge = t < 1 ? 4 * BULGE * t * (1 - t) : 0;
  const r = RADIUS - LEAN * t + bulge + proud;
  return [side * (r * Math.cos(angle) - AXIS), y, r * Math.sin(angle)];
}
/** A point of the arch at one end; side 1 or -1, t from foot to apex. */
function arch(end, side, t) {
  const k = Math.max(1, ARCH_LINE.findIndex(([h]) => h >= t));
  const [a, b] = [ARCH_LINE[k - 1], ARCH_LINE[k]];
  const u = (t - a[0]) / (b[0] - a[0]);
  return [
    side * ARCH.half * mix(a[1], b[1], u),
    mix(GLASS_FOOT, ARCH.top, t),
    end * (ARCH.foot - ARCH.recess * mix(a[2], b[2], u)),
  ];
}
const apexOut = ARCH.foot - ARCH.recess;
const fold = (end, t) => [0, mix(GLASS_FOOT, ARCH.top, t), end * mix(FOLD_FOOT, apexOut, t)];
const valley = (angle) => [0, VALLEY, (apexOut * Math.sin(angle)) / Math.sin(SPAN)];

/** Two triangles over four corners in order round the patch, turned to face `toward`. */
function patch(out, slot, [a, b, c, d], toward, color) {
  for (const p of [
    [a, b, c],
    [a, c, d],
  ]) {
    const n = normalFor(...p);
    if (!n.every(Number.isFinite)) continue;
    if (n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) p.reverse();
    tri(out, slot, ...p, color);
  }
}

/** The two glass shells with their mullions, and the fins that carry the mullions past the edge. */
function shells(out, tier) {
  const bays = [8, 12, 36][tier],
    rows = [2, 5, 10][tier];
  const angles = steps(bays).map((t) => mix(-SPAN, SPAN, t)),
    heights = steps(rows).map((t) => mix(GLASS_FOOT, CREST, t));
  for (const side of [1, -1]) {
    // A strip on the shell between two angles and two heights, facing out of the nave.
    const strip = (slot, a0, a1, y0, y1, proud, color) =>
      patch(
        out,
        slot,
        [
          shell(side, a0, y0, proud),
          shell(side, a1, y0, proud),
          shell(side, a1, y1, proud),
          shell(side, a0, y1, proud),
        ],
        [side * Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)],
        color,
      );
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < bays; i++)
        strip('glass', angles[i], angles[i + 1], heights[j], heights[j + 1], 0, SHELL[(i * 7 + j * 3) % 5]);
    if (tier > 0)
      for (const y of heights.slice(1, -1))
        for (let i = 0; i < bays; i++)
          strip('trim', angles[i], angles[i + 1], y - 0.12, y + 0.12, 0.09, MULLION);
    if (tier === 2)
      for (const a of angles)
        for (let j = 0; j < rows; j += 2)
          strip('trim', a - 0.0024, a + 0.0024, heights[j], heights[j + 2], 0.05, MULLION);
    beamPath(out, 'trim', angles.map((a) => shell(side, a, CREST, -0.1)), 0.5, 0.45, RIB);
    for (const a of angles) {
      const size = [0.45, 0.34, 0.22][tier];
      beam(out, 'trim', shell(side, a, CREST - 0.3, 0), shell(side, a, FIN_TOP, 0), size, size, FIN);
    }
  }
}

/** One end between the shells: bays of glass over timber louvers, the arch and its folded window. */
function end(out, at, tier) {
  const rows = [6, 10, 20][tier];
  const ts = steps(rows);
  for (const side of [1, -1]) {
    const edge = (y) => shell(side, at * SPAN, y);
    for (let j = 0; j < rows; j++) {
      const lo = arch(at, side, ts[j]),
        hi = arch(at, side, ts[j + 1]);
      if (tier === 0) {
        patch(out, 'glass', [edge(lo[1]), lo, hi, edge(hi[1])], [0, 0, at], j % 2 ? DUSK : TIMBER);
        continue;
      }
      // Two courses a row: dark glass, then the louver behind it.
      const m = arch(at, side, mix(ts[j], ts[j + 1], 0.62));
      patch(out, 'glass', [edge(lo[1]), lo, m, edge(m[1])], [0, 0, at], DUSK);
      patch(out, 'timber', [edge(m[1]), m, hi, edge(hi[1])], [0, 0, at], TIMBER);
    }
    const apex = arch(at, side, 1);
    patch(out, 'glass', [edge(apex[1]), apex, valley(at * SPAN), edge(CREST)], [0, 0, at], DUSK);
    // The window folds inward along the middle of the nave.
    const panes = [1, 2, 4][tier],
      courses = [3, 5, 10][tier];
    const pane = (u, t) => {
      const a = fold(at, t),
        b = arch(at, side, t);
      return a.map((v, k) => mix(v, b[k], u));
    };
    const facing = [-side * 0.6, 0, at];
    for (let j = 0; j < courses; j++)
      for (let i = 0; i < panes; i++) {
        const [u0, u1, t0, t1] = [i / panes, (i + 1) / panes, j / courses, (j + 1) / courses];
        const p = [pane(u0, t0), pane(u1, t0), pane(u1, t1), pane(u0, t1)];
        patch(out, 'glass', p, facing, WINDOW[(i + j * 2 + (side > 0 ? 1 : 0)) % 3]);
      }
    if (tier === 2) {
      const proud = (p) => [p[0] - side * 0.1, p[1], p[2] + at * 0.16];
      for (let j = 1; j < courses; j++)
        beam(out, 'trim', proud(pane(0.02, j / courses)), proud(pane(0.98, j / courses)), 0.14, 0.14, RIB);
      // Slanting rods between the courses.
      for (let j = 0; j < courses - 2; j++)
        for (let i = 0; i < panes; i++) {
          const rod = [pane(i / panes, j / courses), pane((i + 1) / panes, (j + 1) / courses)];
          beam(out, 'trim', proud(rod[0]), proud(rod[1]), 0.09, 0.09, RIB);
        }
    }
    beamPath(
      out,
      'timber',
      steps(tier === 0 ? 1 : 4).map((t) => edge(mix(GLASS_FOOT, CREST - 0.2, t))),
      0.5,
      0.4,
      TIMBER,
    );
    beam(out, 'trim', edge(CREST), valley(at * SPAN), 0.55, 0.5, RIB);
  }
  const line = steps(tier === 0 ? 5 : 12);
  const rib = [
    ...line.map((t) => arch(at, -1, t)),
    ...line.slice(0, -1).reverse().map((t) => arch(at, 1, t)),
  ].map(([x, y, z]) => [x, y, z + at * 0.12]);
  beamPath(out, 'trim', rib, 0.9, 0.7, RIB);
}

/** The glass roof: from the high edge of each shell down to the fold over the nave. */
function roof(out, tier) {
  const bays = [8, 12, 36][tier];
  const angles = steps(bays).map((t) => mix(-SPAN, SPAN, t));
  for (const side of [1, -1])
    for (let i = 0; i < bays; i++)
      patch(
        out,
        'glass',
        [
          shell(side, angles[i], CREST),
          shell(side, angles[i + 1], CREST),
          valley(angles[i + 1]),
          valley(angles[i]),
        ],
        [0, 1, 0],
        ROOF[i % 2],
      );
}

/** The mapped front of the vestibule, west to east; it is closed inside the base. */
const VESTIBULE = [
  [-9.1, 28.3],
  [-15.5, 34.7],
  [-12.2, 37],
  [-4.8, 39.7],
  [-1.3, 40],
  [3.1, 39.5],
  [7.9, 38.1],
  [10.5, 36.5],
  [6.1, 29.7],
  [4, 26],
  [-7, 26],
];

/** The battered concrete base, the vestibule in front of the arch and the cross on its roof. */
function base(out, tier) {
  const n = [16, 24, 40][tier];
  const ring = (y, scale) =>
    Array.from({ length: n }, (_, i) => {
      const a = (-2 * Math.PI * i) / n;
      return [BASE[0] * scale * Math.cos(a), y, BASE[1] * scale * Math.sin(a)];
    });
  loft(out, 'concrete', [ring(terraceHeight - 0.05, 1), ring(BASE_TOP, BATTER)], CONCRETE);
  extrude(out, 'concrete', VESTIBULE, terraceHeight - 0.05, terraceHeight + 5, CANOPY);
  // Openings on a wall of the vestibule: shares of its length, heights above the plaza.
  const hole = (i, slot, u0, u1, y0, y1, d, color) => {
    const F = wallFace(VESTIBULE[i], VESTIBULE[i + 1]);
    const corner = (u, y) => F.P(u * F.length, terraceHeight + y, d);
    quad4(out, slot, corner(u0, y0), corner(u1, y0), corner(u1, y1), corner(u0, y1), color);
  };
  // The open portal with its timber doors, the long window beside it and a slit further east.
  hole(2, 'glass', 0.06, 0.94, 0, 4.1, 0.05, DARK);
  if (tier > 0) for (const u of [0.2, 0.52]) hole(2, 'timber', u, u + 0.27, 0, 3.7, 0.1, DOOR);
  hole(3, 'glass', 0.12, 1, 0.8, 4, 0.05, DARK);
  hole(4, 'glass', 0, 0.96, 0.8, 4, 0.05, DARK);
  if (tier > 0) hole(5, 'glass', 0.72, 0.84, 0.4, 4.1, 0.05, DARK);
  if (tier > 0) {
    const post = [-5, terraceHeight + 4.9, 36.6],
      arm = terraceHeight + 13.7;
    beam(out, 'timber', post, [post[0], terraceHeight + 16, post[2]], 0.36, 0.36, CROSS);
    beam(out, 'timber', [post[0] - 3, arm, post[2]], [post[0] + 3, arm, post[2]], 0.34, 0.34, CROSS);
  }
}

function cathedral(out, tier) {
  podium(out, tier);
  base(out, tier);
  shells(out, tier);
  roof(out, tier);
  for (const at of [1, -1]) end(out, at, tier);
}
const level = (tier, maxTriangles) =>
  layered(outward((out) => cathedral(out, tier), { maxTriangles }), {
    over: ['stone', 'concrete', 'glass', 'timber', 'trim'],
  });
export const buildModel = level(2, 16000);
export const buildDistrict = level(1, 4000);
export const buildSkyline = level(0, 1000);
