/**
 * The Anthem and the Channel Apartments, District Wharf, Washington: one block with the music hall
 * behind four concrete pylons and a marquee, a dark steel-and-glass corner, and two brick towers.
 * +Z faces Wharf Street and the Washington Channel (south-west), X runs along the street toward the
 * south-east. Y = 0 is the ground on Maine Avenue and at the doors, 3.9 m above sea level (NAVD 88).
 * Plan from OpenStreetMap, heights from the city's 2018 lidar survey, fronts from open photographs.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.25 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'windows',
    roughness: 0.28,
    metallic: 0.18,
  },
  sign: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'marquee boards and letters',
    roughness: 0.6,
    metallic: 0,
  },
};

const BRICK = rgb('946b57');
const BRICK_B = rgb('875f4d');
const TAN = rgb('b3a08a');
const PANE = rgb('4f6370');
const PANE_B = rgb('43545f');
const LOBBY = rgb('5b7383');
const SPANDREL = rgb('30363a');
const BLACK = rgb('272b2e');
const RAIL = rgb('7f9299');
const CONCRETE = rgb('a7a39a');
const ROOF = rgb('a3a39c');
const ROOF_B = rgb('8b8c87');
const METAL = rgb('9a9c9a');
const BOARD = rgb('ecebe2');
const BULBS = rgb('d8c58e');
const LETTER = rgb('f4f3ee');

/** Foundations reach below the promenade, which lies 0.5 m under the doors. */
const BASE = -3;
const PODIUM = 18.9;
const TOWER = 39.6;

const WEST = [
  [-68.2, -65],
  [-37.7, 1.8],
  [1, 0.3],
  [0.2, -9.1],
  [-11.6, -19.6],
  [-25.1, -19],
  [-34.8, -40.7],
  [-64, -66.4],
];
/** Lowest visible height of each west tower wall: the podium roof hides the rest. */
const WEST_FROM = [0, 0, PODIUM, PODIUM, PODIUM, PODIUM, PODIUM, 0];
const EAST = [
  [33.3, -12.1],
  [37.8, -19.2],
  [47.3, -19.6],
  [43.4, -80.2],
  [-30.7, -75.3],
  [-30.4, -69.6],
  [-16.1, -56.4],
  [20.6, -57.9],
  [24.2, -52.9],
  [26.1, -18.6],
];
const EAST_FROM = [PODIUM, PODIUM, 0, 0, PODIUM, PODIUM, PODIUM, PODIUM, PODIUM, PODIUM];
/** Podium between and in front of the towers; its hidden corners lie inside them. */
const HALL = [
  [1, 0.3],
  [13.2, -0.3],
  [13.2, -5.4],
  [28.8, -5.4],
  [28.8, -1.1],
  [38.1, -1.9],
  [47.4, -16.2],
  [47.3, -19.6],
  [40, -24],
  [36, -70],
  [-24, -70],
  [-30.7, -75.3],
  [-64, -66.4],
  [-60, -57],
  [-40, -25],
  [-8, -8],
];
/** Walls of the podium that show: dark steel frames with small panes. */
const DARK = [
  [0, 1],
  [4, 5],
  [5, 6],
  [6, 7],
  [11, 12],
];

const wall = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Pairs of floors in the towers: 6.6 m each above a 5.8 m ground floor. */
const PAIR = 6.6;
const GROUND = 5.8;

/** Brick frame of 5.5 m bays and two-storey openings, each split by a pale pier. */
function brickFace(out, F, from) {
  const L = F.length;
  const n = Math.max(1, Math.round(L / 5.5));
  const w = L / n;
  const y0 = from > 0 ? from - 0.5 : BASE;
  for (let k = 0; k <= n; k++) {
    const u = k * w;
    const [a, b] = [Math.max(-0.07, u - 0.7), Math.min(L + 0.07, u + 0.7)];
    fbox(out, 'brick', F, a, b, y0, TOWER + 0.06, -0.1, 0.32, BRICK);
  }
  for (let g = 0; g <= 5; g++) {
    const y = GROUND + g * PAIR;
    const [lo, hi] = g === 5 ? [y - 0.7, TOWER] : [y - 0.45, y + 0.55];
    if (hi < y0) continue;
    fbox(out, 'brick', F, 0, L, Math.max(lo, y0), hi, -0.2, 0.26, BRICK_B, { bottom: g === 0 });
    if (g === 5) continue;
    const mid = y + PAIR / 2;
    if (mid > y0) wall(out, 'steel', F, 0, L, mid - 0.35, mid + 0.45, 0.06, SPANDREL);
  }
  for (let k = 0; k < n && w > 3.4; k++)
    fbox(
      out,
      'concrete',
      F,
      (k + 0.5) * w - 0.24,
      (k + 0.5) * w + 0.24,
      Math.max(y0, GROUND),
      TOWER - 0.6,
      0,
      0.18,
      TAN,
    );
}

/** Dark steel frame: posts, floor beams and a fine net of panes. */
function steelFace(out, F, y0, y1, fine) {
  const L = F.length;
  const n = Math.max(1, Math.round(L / 5.2));
  const w = L / n;
  for (let k = 0; k <= n; k++) {
    const u = k * w;
    fbox(
      out,
      'steel',
      F,
      Math.max(0, u - 0.28),
      Math.min(L, u + 0.28),
      BASE,
      y1,
      -0.1,
      0.34,
      BLACK,
    );
  }
  const floors = [4.4, 9, 13.6];
  for (const y of floors)
    fbox(out, 'steel', F, 0, L, y - 0.3, y + 0.3, -0.1, 0.26, BLACK, { bottom: true });
  fbox(out, 'steel', F, 0, L, y1 - 1.5, y1, -0.1, 0.4, BLACK, { bottom: true });
  if (!fine) return;
  const levels = [0, ...floors, y1 - 1.5];
  for (let k = 0; k < n; k++)
    for (let m = 1; m < 5; m++) {
      const u = (k + m / 5) * w;
      wall(out, 'steel', F, u - 0.06, u + 0.06, y0, y1 - 1.5, 0.1, BLACK);
    }
  for (let i = 1; i < levels.length; i++)
    for (const t of [1 / 3, 2 / 3]) {
      const y = levels[i - 1] + (levels[i] - levels[i - 1]) * t;
      wall(out, 'steel', F, 0, L, y - 0.05, y + 0.05, 0.14, BLACK);
    }
}

function tower(out, ring, from, level) {
  extrude(out, level ? 'brick' : 'glass', ring, BASE, TOWER - 0.5, level ? BRICK : PANE, {
    topSlot: 'roof',
    topColor: ROOF,
  });
  ring.forEach((p, i) => {
    const F = wallFace(p, ring[(i + 1) % ring.length]);
    if (level === 0) {
      brickFace(out, F, from[i]);
      return;
    }
    const n = level === 1 ? Math.max(1, Math.round(F.length / 5.5)) : 1;
    const w = F.length / n;
    if (level === 2 && F.length < 12) return;
    for (let g = 0; g < 5; g++) {
      const y = GROUND + g * PAIR;
      if (y + PAIR < from[i] + 2) continue;
      for (let k = 0; k < n; k++)
        wall(out, 'glass', F, k * w + 0.8, (k + 1) * w - 0.8, y + 0.6, y + 6.1, 0.1, PANE_B);
    }
    if (from[i] === 0) wall(out, 'glass', F, 0.8, F.length - 0.8, 0, 5.2, 0.1, PANE_B);
  });
}

/** Set-back plant floors on both towers. */
function penthouses(out, level) {
  const blocks = [
    [
      [-39.5, -18],
      [-34, -4.2],
      [-10, -4.8],
      [-10, -17.6],
    ],
    [
      [-55, -51],
      [-39.5, -18],
      [-27, -18.2],
      [-36, -38.5],
      [-50, -53],
    ],
    [
      [-16, -59],
      [18, -59.4],
      [18, -72.5],
      [-16, -71.3],
    ],
    [
      [28.4, -21.6],
      [41, -21.8],
      [40, -73.4],
      [18, -72.5],
      [18, -59.4],
      [27, -58],
    ],
  ];
  blocks.forEach((ring, i) => {
    extrude(out, 'steel', ring, TOWER - 0.6, i % 2 ? 44.6 : 45.2, METAL, {
      topSlot: 'roof',
      topColor: ROOF_B,
    });
    if (level) return;
    for (let k = 0; k < ring.length; k++) {
      const F = wallFace(...order(ring, k));
      if (F.length > 8) wall(out, 'glass', F, 0.8, F.length - 0.8, TOWER + 0.7, 43.2, 0.06, PANE_B);
    }
  });
}

/** Wall k of a ring, turned so that it faces out whichever way the ring runs. */
function order(ring, k) {
  const sum = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const [a, b] = [ring[k], ring[(k + 1) % ring.length]];
  return sum < 0 ? [a, b] : [b, a];
}

/** Letters of the roof sign as [left, right, bottom, top] strokes in a 1 by 1 field. */
const LETTERS = {
  A: [
    [0, 0.24, 0, 1],
    [0.76, 1, 0, 1],
    [0.24, 0.76, 0.8, 1],
    [0.24, 0.76, 0.34, 0.52],
  ],
  N: [
    [0, 0.24, 0, 1],
    [0.76, 1, 0, 1],
    [0.24, 0.76, 0.8, 1],
  ],
  T: [
    [0.38, 0.62, 0, 0.8],
    [0, 1, 0.8, 1],
  ],
  H: [
    [0, 0.24, 0, 1],
    [0.76, 1, 0, 1],
    [0.24, 0.76, 0.42, 0.6],
  ],
  E: [
    [0, 0.24, 0, 1],
    [0.24, 1, 0.82, 1],
    [0.24, 0.8, 0.42, 0.58],
    [0.24, 1, 0, 0.18],
  ],
  M: [
    [0, 0.2, 0, 1],
    [0.8, 1, 0, 1],
    [0.4, 0.6, 0.1, 0.8],
    [0.2, 0.8, 0.8, 1],
  ],
};

const PYLONS = [14.2, 18.3, 24.1, 28.1];

/** The way in: four board-marked pylons, the glass foyer and the hung marquee. */
function entrance(out, level) {
  const F = facade([13.2, -0.9], [1, 0]);
  const L = 15.6;
  // Foyer glass with the terrace slab over it.
  extrude(
    out,
    'glass',
    [
      [13.2, -5.5],
      [13.2, -0.9],
      [28.8, -0.9],
      [28.8, -5.5],
    ],
    BASE,
    13.8,
    LOBBY,
    { top: false },
  );
  fbox(out, 'concrete', F, -0.02, L + 0.02, 13.8, 14.9, -4.6, 1.9, CONCRETE, { bottom: true });
  if (level < 2) {
    fbox(out, 'glass', F, 0.1, L - 0.1, 14.9, 16, 1.62, 1.7, RAIL);
    for (const y of [4.4, 9])
      fbox(out, 'steel', F, 0, L, y - 0.18, y + 0.18, -0.1, 0.14, BLACK, { bottom: true });
    if (level === 0)
      for (let k = 1; k < 9; k++)
        wall(out, 'steel', F, (k * L) / 9 - 0.05, (k * L) / 9 + 0.05, 0, 13.8, 0.08, BLACK);
  }
  // Pylons: deeper at the foot than at the top.
  for (const x of PYLONS) {
    const [w, t] = [0.95, 0.75];
    const lo = [
      [x - w, 3.4],
      [x + w, 3.4],
      [x + w, -0.4],
      [x - w, -0.4],
    ];
    const hi = [
      [x - t, 2.9],
      [x + t, 2.9],
      [x + t, 1.5],
      [x - t, 1.5],
    ];
    for (let k = 0; k < 4; k++) {
      const [a, b, c, d] = [lo[k], lo[(k + 1) % 4], hi[(k + 1) % 4], hi[k]];
      quad4(
        out,
        'concrete',
        [a[0], BASE, a[1]],
        [b[0], BASE, b[1]],
        [c[0], 18.9, c[1]],
        [d[0], 18.9, d[1]],
        CONCRETE,
      );
    }
    quad4(out, 'concrete', ...hi.map(([a, b]) => [a, 18.9, b]), CONCRETE);
  }
  // Marquee.
  const M = facade([13.7, 8.5], [1, 0]);
  const W = 13.9;
  fbox(out, 'steel', M, 0, W, 4, 6.5, -6.2, 0, BLACK, { bottom: true });
  fbox(out, 'steel', M, -0.25, W + 0.25, 3.7, 4.05, -6.2, 0.25, BLACK, { bottom: true });
  wall(out, 'sign', M, 1.7, W - 1.7, 4.3, 6.35, 0.06, BULBS);
  wall(out, 'sign', M, 2, W - 2, 4.58, 6.07, 0.1, BOARD);
  for (const S of [facade([13.7, 2.4], [0, 1]), facade([27.6, 8.5], [0, -1])]) {
    wall(out, 'sign', S, 1.2, 5.6, 4.3, 6.35, 0.06, BULBS);
    wall(out, 'sign', S, 1.5, 5.3, 4.58, 6.07, 0.1, BOARD);
  }
  if (level === 2) {
    fbox(out, 'sign', M, 4.4, 10.4, 6.7, 9.1, -0.35, 0, LETTER);
    return;
  }
  fbox(out, 'glass', M, 0.1, W - 0.1, 6.5, 7.6, -0.16, -0.08, RAIL);
  if (level) fbox(out, 'sign', M, 4.4, 10.4, 6.7, 9.1, -0.5, -0.3, LETTER);
  else {
    [...'ANTHEM'].forEach((letter, i) => {
      const [u, w] = [4.2 + i * 1.08, i === 5 ? 1.15 : 0.86];
      for (const [a, b, c, d] of LETTERS[letter])
        fbox(
          out,
          'sign',
          M,
          u + a * w,
          u + b * w,
          6.75 + c * 2.35,
          6.75 + d * 2.35,
          0.02,
          0.3,
          LETTER,
          { bottom: true },
        );
    });
    for (const x of PYLONS) beam(out, 'steel', [x, 12.4, 2.9], [x, 6.6, 7.9], 0.24, 0.24, BLACK);
    // Rows of small lamps under the canopy, written as two pale strips.
    for (const z of [4.4, 6.4])
      quad4(
        out,
        'sign',
        [14.2, 3.66, z - 0.08],
        [27.1, 3.66, z - 0.08],
        [27.1, 3.66, z + 0.08],
        [14.2, 3.66, z + 0.08],
        BULBS,
      );
  }
}

/** Restaurant fronts, terraces and awnings at the foot of the block. */
function shops(out, level) {
  const F = facade([-39, 1.75], [0.9992, -0.0388]);
  fbox(out, 'glass', F, 0, 17.6, BASE, 8.8, -0.3, 3.7, PANE_B);
  fbox(out, 'steel', F, -0.15, 17.75, 8.8, 9.8, -0.3, 3.9, BLACK);
  fbox(out, 'steel', F, -4, 17.8, 5.1, 5.5, -0.3, 7, BLACK, { bottom: true });
  const C = wallFace(HALL[5], HALL[6]);
  fbox(out, 'glass', C, 1, 15.6, 6.4, 9.6, 0, 3, PANE_B);
  fbox(out, 'steel', C, 0.8, 15.8, 9.6, 10.4, 0, 3.2, BLACK);
  fbox(out, 'steel', C, 0.8, 15.8, 5.9, 6.4, 0, 3.2, BLACK, { bottom: true });
  fbox(out, 'steel', C, -2, 17, 3.5, 3.8, 0, 6, BLACK, { bottom: true });
  const E = wallFace(EAST[2], EAST[3]);
  fbox(out, 'steel', E, 9, 60.4, 4.8, 5.2, 0, 2.9, BLACK, { bottom: true });
  // Roof pavilion over the corner.
  extrude(
    out,
    'steel',
    [
      [34.6, -9.5],
      [39, -7.2],
      [44.4, -14.6],
      [43.8, -18.8],
      [38.6, -18.8],
    ],
    PODIUM - 0.2,
    22,
    SPANDREL,
  );
  if (level) return;
  const post = (G, u, d, y) => {
    const p = G.P(u, 0, d);
    beam(out, 'steel', [p[0], BASE, p[2]], [p[0], y, p[2]], 0.22, 0.22, BLACK);
  };
  for (const u of [-3.7, 1.6, 7, 12.3, 17.5]) post(F, u, 6.7, 5.2);
  for (const u of [-1.7, 4.4, 10.5, 16.7]) post(C, u, 5.7, 3.6);
  for (let k = 0; k <= 5; k++) wall(out, 'steel', F, k * 3.4, k * 3.4 + 0.5, 0, 8.8, 3.75, BLACK);
  for (let k = 0; k <= 4; k++)
    wall(out, 'steel', C, 1 + k * 3.5, 1.4 + k * 3.5, 6.4, 9.6, 3.05, BLACK);
}

function hall(out, level) {
  extrude(out, 'glass', HALL, BASE, PODIUM - 0.4, PANE_B, { topSlot: 'roof', topColor: ROOF });
  for (const [i, j] of DARK) {
    const F = wallFace(HALL[i], HALL[j]);
    if (level < 2) steelFace(out, F, 0, PODIUM + 0.3, level === 0);
    else {
      fbox(out, 'steel', F, 0, F.length, PODIUM - 1.2, PODIUM + 0.3, -0.1, 0.3, BLACK);
      for (const y of [4.4, 9, 13.6])
        wall(out, 'steel', F, 0, F.length, y - 0.4, y + 0.4, 0.12, BLACK);
    }
  }
  // Wall between the terrace over the foyer and the hall roof.
  const B = facade([13.2, -5.4], [1, 0]);
  fbox(out, 'steel', B, 0, 15.6, 14.8, PODIUM + 0.1, -0.4, 0.12, SPANDREL);
  if (level) return;
  // Glass rail on the corner roof and the plant on the hall roof.
  for (const [i, j] of [
    [4, 5],
    [5, 6],
  ]) {
    const F = wallFace(HALL[i], HALL[j]);
    fbox(out, 'glass', F, 0.1, F.length - 0.1, PODIUM + 0.3, PODIUM + 1.4, -0.2, -0.12, RAIL);
  }
  extrude(
    out,
    'steel',
    [
      [11, -46],
      [19, -46],
      [19, -31],
      [11, -31],
    ],
    PODIUM - 0.5,
    22.2,
    METAL,
    { topSlot: 'roof', topColor: ROOF_B },
  );
}

const parts = (level) => (out) => {
  hall(out, level);
  tower(out, WEST, WEST_FROM, level);
  tower(out, EAST, EAST_FROM, level);
  penthouses(out, level);
  entrance(out, level);
  shops(out, level);
};

export const buildModel = outward(parts(0), { maxTriangles: 16000 });
export const buildDistrict = outward(parts(1), { maxTriangles: 4000 });
export const buildSkyline = outward(parts(2), { maxTriangles: 1000 });
