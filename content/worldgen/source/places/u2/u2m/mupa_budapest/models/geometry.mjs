/**
 * Müpa Budapest, Palace of Arts (Zoboki and Demeter, 2005): a travertine frame runs level round the two
 * city fronts, open on the Ludwig Museum's tall portico and glazed over the lobbies; the concert hall, the
 * theatre and its fly tower stand up behind it, and the bridge side is a stone wall of small windows under
 * a long blue glass band and a hung glass box.
 *
 * Frame (map-frame.json): +X runs east, +Z south, Y = 0 is the forecourt. The plan is the OpenStreetMap
 * outline and its building parts. Heights and the columns' places come from cameras solved on that plan for
 * the open photographs named in reference-rights/open-review.md (two of them agree on the cornice within 0.1 m).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.8 },
  podium: { graph: 'stone_granite', slot: 'foundation', roughness: 0.88 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.85 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.22, metallic: 0.15 },
};

const STONE = rgb('d3c7b2'),
  STONE_PALE = rgb('ddd4c3'),
  STONE_DARK = rgb('c4b69d'),
  SOFFIT = rgb('8f867a'),
  STEP = rgb('7d8386'),
  PLINTH = rgb('86908f'),
  ROOF = rgb('8d8b84'),
  PORTICO_ROOF = rgb('5d5f61'),
  SHED_ROOF = rgb('7f8c99'),
  GRAVEL = rgb('6f5c4b'),
  FLY_ROOF = rgb('a3967e'),
  HALL_ROOF = rgb('5c5a52'),
  BRONZE = rgb('82745a'),
  DARK = rgb('4b463f'),
  FLY = rgb('6b655a'),
  SLIT = rgb('34332f'),
  RED = rgb('9c4a52');
const BLUE = ['4a7186', '557d92', '416578', '5f8799'].map(rgb),
  GREEN = ['3c5653', '46635f', '35504e'].map(rgb),
  PANE = ['3f4a50', '4a565b', '38434a'].map(rgb);

const BASE = -3.75,
  SOFFIT_Y = 19,
  CORNICE_Y = 20.6,
  BLOCK_Y = 28.6,
  HALL_Y = 30.2,
  TOP = 36;

// Mapped corners.
const W0 = [-84.42, 1.3],
  W1 = [-84.09, 4.73],
  A = [-40.78, -22.76],
  Q = [-39.78, 3.36],
  N1 = [-5.27, -42.34],
  N2 = [6.46, -38.84],
  N3 = [52.03, -26.42],
  E1 = [65.82, -0.34],
  E2 = [84.2, 34.21],
  S1 = [20.42, 36.99],
  S4 = [-21.13, 38.55],
  S5 = [-80.58, 41.39];
const MUSEUM = [W1, Q, [-14.46, 2.58], [-12.88, 28.83], [-21.55, 29.21], S4, S5];
const OFFICES = [E1, E2, S1, [20, 27.38], [22.72, 27.23], [22.32, 1.1], [51.89, 0.07]];
const LINK = [[-21.55, 29.21], [20, 27.38], S1, S4];
const HALL = [
  [22.32, 1.1],
  [21.62, -25.08],
  [17.93, -34.63],
  [-12.88, -33.75],
  [-15.71, -23.77],
  [-14.46, 2.58],
  [-12.88, 28.83],
  [20, 27.38],
  [22.72, 27.23],
];
const THEATRE = [
  [33.09, -24.75],
  [49.85, -25.15],
  [51.61, -12.54],
  [51.89, 0.07],
  [32.56, 0.79],
];
const FLY_TOWER = [
  [30.21, 5.13],
  [54.52, 4.6],
  [54.9, 21.84],
  [30.59, 22.37],
];

const pick = (detail, ...values) => values[detail];

/** A wall from a to b, measured from a whichever way it faces; `inside` is a point behind it. */
function side(a, b, inside) {
  let F = wallFace(a, b);
  const mid = [(a[0] + b[0]) / 2 - inside[0], (a[1] + b[1]) / 2 - inside[1]];
  const flip = F.normal[0] * mid[0] + F.normal[1] * mid[1] < 0;
  if (flip) F = wallFace(b, a);
  const L = F.length;
  const range = (s0, s1) => (flip ? [L - s1, L - s0] : [s0, s1]);
  return {
    length: L,
    at: (s, d = 0) => {
      const [x, , z] = F.P(flip ? L - s : s, 0, d);
      return [x, z];
    },
    point: (s, y, d = 0) => F.P(flip ? L - s : s, y, d),
    box: (out, slot, s0, s1, y0, y1, d0, d1, color, options) =>
      fbox(out, slot, F, ...range(s0, s1), y0, y1, d0, d1, color, options),
    pane: (out, slot, s0, s1, y0, y1, d, color) => {
      const [u0, u1] = range(s0, s1);
      quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
    },
    /** A pane whose sill (or head) slopes from s0 to s1. */
    slope: (out, slot, s0, s1, [low0, low1], [high0, high1], d, color) => {
      const p = [
        [s0, low0],
        [s1, low1],
        [s1, high1],
        [s0, high0],
      ].map(([s, y]) => F.P(flip ? L - s : s, y, d));
      if (flip) p.reverse();
      quad4(out, slot, ...p, color);
    },
  };
}

/** Repeatable scatter for the irregular windows and panel strips. */
function scatter(seed) {
  let v = seed >>> 0;
  return () => {
    v = (Math.imul(v, 1664525) + 1013904223) >>> 0;
    return v / 4294967296;
  };
}

/** Rows of narrow windows with uneven gaps, as on the bridge side. Far levels join them into runs. */
function windowRows(out, S, rows, s0, s1, detail, seed, height = 2.3) {
  if (detail === 0) return;
  for (const [r, y] of rows.entries()) {
    const roll = scatter(seed + r * 7919);
    if (detail === 1) {
      const count = Math.max(2, Math.round((s1 - s0) / 5.2));
      const step = (s1 - s0) / count;
      for (let i = 0; i < count; i++)
        S.pane(out, 'glass', s0 + i * step + step * 0.3, s0 + i * step + step * 0.62, y, y + height, 0.05, PANE[(i + r) % 3]);
      continue;
    }
    let s = s0 + roll() * 1.2;
    while (s < s1 - 1.6) {
      const width = roll() < 0.35 ? 0.55 : 1.05 + roll() * 0.5;
      const color = roll() < 0.11 ? RED : PANE[Math.floor(roll() * 3)];
      S.pane(out, 'glass', s, s + width, y, y + height, 0.05, color);
      if (detail === 3) {
        S.box(out, 'frame', s - 0.08, s, y, y + height, 0, 0.1, DARK);
        S.box(out, 'limestone', s - 0.1, s + width + 0.1, y - 0.12, y, 0, 0.14, STONE_PALE);
      }
      s += width + 1.3 + roll() * roll() * 3.6;
    }
  }
}

/** Travertine panels of uneven tone and the short dark cuts in them. */
function panels(out, S, s0, s1, y0, y1, detail, seed, cuts = true) {
  if (detail < 2) return;
  const roll = scatter(seed);
  for (let s = s0 + roll() * 2; s < s1 - 0.9; s += 1.5 + roll() * 2.6) {
    const low = y0 + (y1 - y0) * roll() * 0.55,
      high = Math.min(y1, low + (y1 - y0) * (0.35 + roll() * 0.5));
    S.pane(out, 'limestone', s, s + 0.75 + roll() * 0.55, low, high, 0.04, roll() < 0.6 ? STONE_PALE : STONE_DARK);
  }
  if (!cuts || detail < 3) return;
  const count = Math.round(((s1 - s0) * (y1 - y0)) / 16);
  for (let i = 0; i < count; i++) {
    const s = s0 + 0.6 + roll() * (s1 - s0 - 2),
      y = y0 + 0.5 + roll() * (y1 - y0 - 1.2),
      rise = roll() < 0.4 ? 0 : 0.35;
    S.slope(out, 'frame', s, s + 0.9, [y, y - rise], [y + 0.14, y + 0.14 - rise], 0.09, SLIT);
  }
}

/** Round travertine columns; the far levels take fewer sides. */
const column = (out, [x, z], y0, y1, radius, detail) =>
  lathe(out, 'limestone', [x, z], [[y0, radius, radius], [y1, radius * 0.94, radius * 0.94]], pick(detail, 5, 6, 12, 18), STONE, { capTop: false });

/** The level frame of the city fronts: portico, museum foyer glass, lobby curtain and entrance loggia. */
function cityFronts(out, detail) {
  const inside = [0, 0];
  const north = side(N3, N2, inside),
    corner = side(N2, N1, inside),
    west = side(N1, A, inside),
    portico = side(A, W0, inside),
    east = side(E1, N3, inside),
    foyer = side(A, Q, [-30, -8]);
  // Loggia recess on the north front, 3.6 m deep.
  const l0 = north.at(34.2, -0.6),
    l1 = north.at(34.2, -3.8),
    l2 = corner.at(9.6, -3.8),
    l3 = corner.at(9.6, -0.6);
  const ring = [
    east.at(0.2, -0.6),
    north.at(0.6, -0.6),
    l0,
    l1,
    north.at(north.length, -3.8),
    l2,
    l3,
    west.at(0.7, -0.6),
    west.at(39.9, -0.6),
    foyer.at(26, -0.6),
    [-14.4, 2.7],
    [22.4, 1.2],
    [51.9, 0.2],
  ];
  extrude(out, 'limestone', ring, BASE, SOFFIT_Y, STONE_DARK, { top: false });
  // The frame: one level band, 1.6 m high, over lobby and portico.
  const slab = [W0, A, N1, N2, N3, E1, [51.89, 0.07], [22.32, 1.1], [-14.46, 2.58], Q, W1];
  extrude(out, 'limestone', slab, SOFFIT_Y, CORNICE_Y, STONE, { bottom: true, topSlot: 'roof', topColor: PORTICO_ROOF });

  // North front: stone end, plinth, finned curtain wall and the dark joint under the frame.
  north.box(out, 'limestone', 0, 0.7, BASE, SOFFIT_Y, -0.62, 0, STONE);
  north.box(out, 'podium', 0.7, 19.6, BASE, 4, -0.62, -0.05, PLINTH);
  north.box(out, 'podium', 19.6, 34.2, BASE, 1.25, -0.62, -0.05, PLINTH);
  north.slope(out, 'podium', 19.6, 27.5, [1.25, 1.25], [4, 2.1], -0.1, PLINTH);
  north.slope(out, 'podium', 27.5, 34.2, [1.25, 1.25], [2.1, 1.4], -0.1, PLINTH);
  const curtain = pick(detail, 1, 6, 20, 41);
  for (let i = 0; i < curtain; i++) {
    const a = 0.7 + (32.7 * i) / curtain,
      b = 0.7 + (32.7 * (i + 1)) / curtain;
    const foot = (s) => (s < 19.6 ? 4 : s < 27.5 ? 4 - (1.9 * (s - 19.6)) / 7.9 : 2.1 - (0.7 * (s - 27.5)) / 6.7);
    if (detail === 0) north.pane(out, 'glass', a, b, 4, 18.2, -0.2, BLUE[0]);
    else north.slope(out, 'glass', a, b, [foot(a), foot(b)], [18.2, 18.2], -0.2, BLUE[(i * 3) % 4]);
  }
  if (detail > 0) {
    const fins = pick(detail, 0, 14, 41, 41);
    for (let i = 0; i <= fins; i++) {
      const s = 0.8 + (32.5 * i) / fins,
        w = detail === 1 ? 0.3 : 0.13;
      north.box(out, 'frame', s - w / 2, s + w / 2, s < 19.6 ? 4 : s < 27 ? 2.6 : 1.4, 18.2, -0.2, 0.05, BRONZE);
    }
    if (detail > 1) for (const y of [7.4, 11.2, 15]) north.box(out, 'frame', 0.7, 33.4, y - 0.04, y + 0.04, -0.2, -0.12, DARK);
  }
  north.box(out, 'frame', 33.4, 34.3, 1.25, 18.4, -0.6, 0.05, BRONZE);
  north.pane(out, 'frame', 0.7, 34.2, 18.2, SOFFIT_Y, -0.45, SLIT);

  // Entrance loggia: tall columns on the line of the front, glass behind, a stone gallery between.
  const loggia = [
    [north, 34.2, north.length],
    [corner, 0, 9.6],
  ];
  for (const [S, s0, s1] of loggia) {
    S.pane(out, 'glass', s0, s1, 1.25, 5.1, -3.72, GREEN[0]);
    const bays = Math.max(1, Math.round((s1 - s0) / pick(detail, 20, 7, 2.6, 2.6)));
    for (let i = 0; i < bays; i++) {
      const a = s0 + ((s1 - s0) * i) / bays,
        b = s0 + ((s1 - s0) * (i + 1)) / bays;
      S.pane(out, 'glass', a, b, 6.9, 18.4, -3.72, BLUE[(i + 1) % 4]);
      if (detail > 1) S.box(out, 'frame', a - 0.05, a + 0.05, 6.9, 18.4, -3.72, -3.6, DARK);
    }
    if (detail > 1)
      for (let y = 8.6; y < 18; y += 1.7) S.box(out, 'frame', s0, s1, y - 0.04, y + 0.04, -3.72, -3.62, DARK);
    S.pane(out, 'frame', s0, s1, 18.4, SOFFIT_Y, -3.7, SLIT);
    S.box(out, 'limestone', s0, s1, 5.1, 6.9, -3.75, -0.45, STONE, { bottom: true });
    S.pane(out, 'podium', s0, s1, 1.25, 1.26, -0.5, STEP);
  }
  for (const s of [38, 43.2]) column(out, north.at(s, -0.62), 1.2, SOFFIT_Y, 0.56, detail);
  for (const s of [1.2, 6.4]) column(out, corner.at(s, -0.62), 1.2, SOFFIT_Y, 0.56, detail);
  corner.box(out, 'limestone', 9.6, corner.length, BASE, SOFFIT_Y, -3.8, 0, STONE);

  // Museum foyer front to the Danube side: louvres, a blue glass field and the broad pier.
  west.box(out, 'limestone', 0, 1.9, BASE, SOFFIT_Y, -3.2, 0, STONE);
  west.box(out, 'limestone', 1.9, 33.7, BASE, 0.4, -0.62, -0.05, STONE_DARK);
  west.pane(out, 'frame', 1.9, 17.2, 0.4, 17.9, -0.25, BRONZE);
  if (detail > 0) {
    const ribs = pick(detail, 0, 12, 34, 50);
    for (let i = 0; i < ribs; i++) {
      const s = 2 + (15.1 * (i + 0.5)) / ribs;
      west.box(out, 'frame', s - 0.07, s + 0.07, 0.4, 17.9, -0.25, -0.02, BRONZE);
    }
  }
  const columns = pick(detail, 1, 3, 8, 8),
    lines = pick(detail, 1, 2, 11, 11);
  for (let i = 0; i < columns; i++)
    west.pane(out, 'glass', 17.4 + (16.2 * i) / columns, 17.4 + (16.2 * (i + 1)) / columns, 0.4, 18.2, -0.25, BLUE[(i * 2 + 3) % 4]);
  if (detail > 1) {
    for (let i = 1; i < columns; i++) west.box(out, 'frame', 17.36 + (16.2 * i) / columns, 17.44 + (16.2 * i) / columns, 0.4, 18.2, -0.25, -0.17, DARK);
    for (let i = 1; i < lines; i++) {
      const y = 0.4 + (17.8 * i) / lines;
      west.box(out, 'frame', 17.4, 33.6, y - 0.04, y + 0.04, -0.25, -0.17, DARK);
    }
  }
  west.box(out, 'frame', 17.1, 17.4, 0.4, 18.2, -0.4, 0, BRONZE);
  west.pane(out, 'frame', 1.9, 33.7, 18.2, SOFFIT_Y, -0.45, SLIT);
  west.box(out, 'limestone', 33.7, west.length, BASE, SOFFIT_Y, -2.4, 0, STONE);
  panels(out, west, 34, 40, 1, 18.6, detail, 4127, false);

  // Lobby end towards the car park: dark glass between slender ribs.
  east.pane(out, 'glass', 0.3, east.length - 0.3, 0.6, 18.4, -0.5, GREEN[2]);
  if (detail > 0) {
    const ribs = pick(detail, 0, 7, 18, 26);
    for (let i = 0; i <= ribs; i++) {
      const s = 0.5 + ((east.length - 1) * i) / ribs;
      east.box(out, 'frame', s - 0.09, s + 0.09, 0.6, 18.4, -0.5, -0.12, DARK);
    }
  }
  east.box(out, 'frame', 0.2, east.length - 0.2, BASE, 0.6, -0.6, -0.1, DARK);

  // Portico: end pier, foyer glass with the lettered gallery, seven tall columns.
  const pierIn = portico.at(46, 0),
    museumWall = side(Q, W1, [-60, 20]);
  extrude(out, 'limestone', [W0, pierIn, museumWall.at(40.8, 0), W1], BASE, SOFFIT_Y, STONE, { top: false });
  const panes = pick(detail, 1, 3, 10, 14);
  for (let i = 0; i < panes; i++)
    foyer.pane(out, 'glass', 2.6 + (23 * i) / panes, 2.6 + (23 * (i + 1)) / panes, 1.3, 18.4, -0.45, i % 3 === 1 ? BLUE[2] : GREEN[i % 3]);
  if (detail > 1) {
    for (let i = 1; i < panes; i++) foyer.box(out, 'frame', 2.56 + (23 * i) / panes, 2.64 + (23 * i) / panes, 1.3, 18.4, -0.45, -0.36, DARK);
    for (let y = 7.5; y < 18; y += 1.65) foyer.box(out, 'frame', 2.6, 25.6, y - 0.04, y + 0.04, -0.45, -0.36, DARK);
  }
  foyer.box(out, 'limestone', 0.6, 26, 4.2, 5.7, -0.6, 1.1, STONE, { bottom: true });
  if (detail === 3)
    for (let i = 0; i < 22; i++) if (i % 8 !== 6) foyer.box(out, 'limestone', 4 + i * 0.86, 4.5 + i * 0.86, 4.7, 5.2, 1.1, 1.16, DARK);
  for (const [x, z, r, y] of [
    [-42.6, -20, 0.42, 1.2],
    [-42.7, -16.6, 0.42, 1.2],
    [-43, -12.6, 0.42, 1.2],
    [-46, -2.4, 0.42, 1.2],
    [-62.8, -6.2, 0.45, 1.2],
    [-52.2, -13.6, 0.5, 0.6],
    [-61.5, -10.1, 0.5, 0.2],
    [-72.3, -2.9, 0.5, 0.6],
    [-77.6, -1.2, 0.5, 0.2],
  ])
    column(out, [x, z], y, SOFFIT_Y, r, detail);

  // Museum wall under the portico: uneven tall windows in four storeys.
  if (detail > 0) {
    const set =
      detail === 1
        ? [[0.6, 4.2], [5.4, 3.4], [21, 3.6], [25.4, 4.8], [31.8, 5.2]]
        : [[0.6, 1.3], [2.1, 1.3], [3.6, 1.2], [5.4, 1.5], [7.2, 1.6], [12, 0.45], [13.6, 0.45], [19.6, 0.5], [21, 1.4], [22.6, 0.9], [23.7, 1], [25.4, 2.5], [28.3, 1.9], [31.8, 1.9], [34.9, 1], [36.1, 1]];
    for (const [y0, y1] of [[1.35, 3.6], [5.9, 9.8], [11.8, 16], [18, 18.9]])
      for (const [i, [s, w]] of set.entries()) {
        museumWall.pane(out, 'glass', s, s + w, y0, y1, 0.05, GREEN[(i + 1) % 3]);
        if (detail === 3) museumWall.box(out, 'frame', s - 0.1, s, y0, y1, 0, 0.12, DARK);
      }
    panels(out, museumWall, 9.2, 19.4, 4.4, 18.6, detail, 811, false);
  }

  // Floor and broad steps down to the forecourt, on both fronts.
  const steps = pick(detail, 2, 3, 9, 9);
  extrude(out, 'podium', [portico.at(1.2, -3), portico.at(46, -3), museumWall.at(40.8, -0.2), Q], BASE, 1.25, STEP);
  for (let i = 0; i < steps; i++) {
    const d0 = -3 + (5 * i) / steps,
      d1 = -3 + (5 * (i + 1)) / steps,
      y = 1.25 - (1.25 * (i + 1)) / (steps + 0.6);
    portico.box(out, 'podium', 0.1, d0 < -0.1 ? 46 : 49.4, BASE, y, d0, d1, i % 2 ? PLINTH : STEP);
  }
  for (const [S, s0, s1] of [
    [north, 34.2, north.length],
    [corner, 0, 9.4],
  ]) {
    S.box(out, 'podium', s0, s1, BASE, 1.25, -3.78, 3.6, STEP);
    for (let i = 0; i < steps; i++)
      S.box(out, 'podium', s0, s1, BASE, 1.25 - (1.25 * (i + 1)) / (steps + 0.6), 3.6 + (2.8 * i) / steps, 3.6 + (2.8 * (i + 1)) / steps, i % 2 ? PLINTH : STEP);
  }
}

/** Ludwig Museum block: blank stone, the long slit and its row of windows, saw-tooth roof lights. */
function museum(out, detail) {
  extrude(out, 'limestone', MUSEUM, BASE, BLOCK_Y, STONE, { topSlot: 'roof', topColor: ROOF });
  const c = [-50, 20],
    north = side([-14.46, 2.58], W1, c),
    south = side(S4, S5, c),
    west = side(W1, S5, c);
  // Ribbon of windows under the parapet, a louvre at either end and five small panes below it.
  const ribbon = [[3.1, 8.6], [9.2, 13.4], [14, 24], [24.5, 34.8], [35.4, 45.7], [46.3, 56.5], [57, 61.6], [62.9, 68.1]];
  if (detail === 0) north.pane(out, 'glass', 9.2, 61.6, 25.6, 27.2, 0.05, BLUE[2]);
  else
    for (const [i, [s0, s1]] of ribbon.entries()) {
      const louvre = i === 0 || i === ribbon.length - 1;
      north.pane(out, louvre ? 'frame' : 'glass', s0, s1, 25.6, 27.2, 0.05, louvre ? FLY : BLUE[i % 4]);
      if (detail > 1 && !louvre)
        for (let s = s0 + 1.7; s < s1 - 0.6; s += 1.7) north.box(out, 'frame', s - 0.05, s + 0.05, 25.6, 27.2, 0, 0.11, DARK);
    }
  if (detail > 1) for (const s of [57.3, 58.5, 59.5, 60.6, 61.7]) north.pane(out, 'glass', s, s + 0.75, 22.9, 24.4, 0.05, PANE[0]);
  // Dark slit with its thin hood, from the river corner to two thirds of the wall.
  south.pane(out, 'frame', 25, south.length, 21.2, 23, 0.05, SLIT);
  if (detail > 0) south.box(out, 'frame', 24.6, south.length + 0.5, 23, 23.25, 0, 0.6, DARK, { bottom: true });
  west.pane(out, 'frame', west.length - 3.4, west.length, 21.2, 23, 0.05, SLIT);
  if (detail > 1) for (let s = 27; s < south.length - 1; s += 3.3) south.pane(out, 'glass', s, s + 2.4, 21.35, 22.75, 0.09, BLUE[2]);
  windowRows(out, south, [11.6], 14, 57.5, detail, 30113, 1.9);
  if (detail > 1) {
    const roll = scatter(5501);
    for (let i = 0; i < 12; i++) {
      const s = 3 + i * 4.7 + roll() * 2,
        y = i % 2 ? 6 : 15.6 + roll() * 2;
      south.pane(out, 'glass', s, s + 0.42, y, y + 3.2, 0.05, PANE[i % 3]);
    }
  }
  panels(out, south, 1, 58, 2, 20.6, detail, 7211);
  panels(out, west, 1, 36, 1, 28, detail, 9311);
  // The Danube end is blank but for two sheaves of slits and two hooded windows.
  if (detail > 0)
    for (const [s, w, y0, y1] of [[8.2, 0.4, 14, 23.2], [9, 0.4, 12.2, 21], [9.8, 0.4, 13.2, 19.4], [25.6, 0.4, 18.3, 21.4], [26, 0.4, 14.7, 17.4], [31, 2.9, 18.5, 19.9], [31, 2.9, 13, 14.4]]) {
      west.pane(out, w > 1 ? 'glass' : 'frame', s, s + w, y0, y1, 0.09, w > 1 ? PANE[0] : SLIT);
      if (detail > 1 && w > 1) west.box(out, 'frame', s - 0.1, s + w + 0.1, y1, y1 + 0.12, 0, 0.35, DARK, { bottom: true });
    }
  // Roof lights: ridges run east-west, glass to the north.
  const teeth = 3;
  const lights = side([-73, 12.6], [-32, 11.4], c),
    x0 = lights.length;
  for (let i = 0; i < teeth; i++) {
    const d0 = -(25 * i) / teeth,
      d1 = -(25 * (i + 1)) / teeth + 0.5;
    const p = (s, y, d) => lights.point(s, y, d);
    const L = [p(0, BLOCK_Y, d0), p(0, 31.6, d0), p(0, BLOCK_Y, d1)],
      R = [p(x0, BLOCK_Y, d0), p(x0, 31.6, d0), p(x0, BLOCK_Y, d1)];
    const face = (slot, pts, color, dir) => {
      const [a, b, q] = pts;
      const u = b.map((v, k) => v - a[k]),
        v = q.map((w, k) => w - a[k]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? pts.slice().reverse() : pts;
      if (list.length === 3) out.addTriangle(slot, 'palette:#ffffff', list, unit(cross(list)), [[0, 0], [1, 0], [1, 1]], color);
      else quad4(out, slot, ...list, color);
    };
    face('glass', [L[0], R[0], R[1], L[1]], BLUE[1], [0, 0, -1]);
    face('roof', [L[1], R[1], R[2], L[2]], SHED_ROOF, [0, 1, 0.3]);
    face('frame', L, SHED_ROOF, [-1, 0, 0]);
    face('frame', R, SHED_ROOF, [1, 0, 0]);
  }
}
const cross = ([a, b, c]) => {
  const u = b.map((v, k) => v - a[k]),
    v = c.map((w, k) => w - a[k]);
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
};
const unit = (v) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
};

/** Offices on the bridge side: five rows of windows, the blue band round the corner, the hung glass box. */
function bridgeSide(out, detail) {
  extrude(out, 'limestone', OFFICES, BASE, BLOCK_Y, STONE, { topSlot: 'roof', topColor: GRAVEL });
  extrude(out, 'limestone', LINK, BASE, BLOCK_Y, STONE, { topSlot: 'roof', topColor: ROOF });
  const c = [40, 15],
    south = side(S1, E2, c),
    east = side(E2, E1, c),
    link = side(S4, S1, [0, 25]);
  windowRows(out, south, pick(detail, [], [17.6, 13.8, 10, 6.2, 2.4], [17.6, 13.8, 10, 6.2, 2.4], [17.6, 13.8, 10, 6.2, 2.4]), 2, 62, detail, 1201);
  windowRows(out, link, [13.8, 10, 6.2, 2.4], 1.5, 40, detail, 2203);
  panels(out, south, 1, 62.5, 0.5, 21, detail, 3301);
  // Two storeys of blue glass, framed, turning the corner.
  south.box(out, 'frame', 2.4, south.length + 0.35, 21.4, 27.6, 0, 0.35, DARK, { bottom: true });
  east.box(out, 'frame', -0.35, 6.2, 21.4, 27.6, 0, 0.35, DARK, { bottom: true });
  const panes = pick(detail, 1, 6, 30, 30);
  for (let i = 0; i < panes; i++) {
    const s0 = 2.7 + (61 * i) / panes,
      s1 = 2.7 + (61 * (i + 1)) / panes;
    const louvre = (s0 > 7 && s1 < 21) || (s0 > 40 && s1 < 53);
    for (const [y0, y1] of detail > 1 ? [[21.7, 24.4], [24.6, 27.3]] : [[21.7, 27.3]])
      south.pane(out, louvre && y0 > 24 ? 'frame' : 'glass', s0 + (detail > 1 ? 0.06 : 0), s1 - (detail > 1 ? 0.06 : 0), y0, y1, 0.4, louvre && y0 > 24 ? BRONZE : BLUE[(i * 3) % 4]);
  }
  east.pane(out, 'glass', 0, 5.9, 21.7, 27.3, 0.4, BLUE[1]);
  if (detail > 0) {
    const slits = detail === 1 ? [[8, 5, 22.2], [16, 6, 22.2]] : [[8, 0.6, 22.2], [9.6, 0.6, 22.2], [11.6, 0.6, 22.2], [13, 0.6, 22.2], [16, 0.6, 22.2], [17.6, 0.6, 22.2], [19.6, 0.6, 22.2], [21.2, 0.6, 22.2], [9, 0.6, 17], [10.6, 0.6, 17], [12.2, 0.6, 17], [3, 0.7, 13.4], [3, 0.7, 9.6], [5.4, 0.6, 11.4], [5.4, 0.6, 7.6]];
    for (const [s, w, y] of slits) east.pane(out, 'glass', s, s + w, y, y + 2.6, 0.05, PANE[0]);
    east.box(out, 'frame', 16.5, 24.5, 12, 17.6, 0, 0.12, DARK);
    east.pane(out, 'glass', 16.8, 24.2, 12.3, 17.3, 0.16, BLUE[3]);
  }
  panels(out, east, 1, 38, 1, 21, detail, 4409);

  // Rehearsal block above the link, dark, and the glass box hung before it.
  extrude(out, 'frame', [[-7.5, 28.8], [20, 27.6], [20.35, 36.4], [-7.2, 37.5]], BLOCK_Y, 35.3, FLY, { topSlot: 'roof', topColor: ROOF });
  const box = side([-21, 41.46], [20.54, 39.64], [0, 30]);
  extrude(out, 'frame', [S1, [20.54, 39.64], [-21, 41.46], S4], 19.2, 31.9, BRONZE, { bottom: true, topSlot: 'roof', topColor: ROOF });
  const across = pick(detail, 1, 5, 20, 26),
    up = pick(detail, 1, 2, 9, 9);
  for (let i = 0; i < across; i++)
    box.pane(out, 'glass', 0.3 + ((box.length - 0.6) * i) / across, 0.3 + ((box.length - 0.6) * (i + 1)) / across, 19.7, 31.5, 0.06, BLUE[(i * 5 + 2) % 4]);
  if (detail > 1) {
    for (let i = 0; i <= across; i++) {
      const s = 0.3 + ((box.length - 0.6) * i) / across;
      box.box(out, 'frame', s - 0.04, s + 0.04, 19.7, 31.5, 0.06, 0.16, BRONZE);
    }
    for (let i = 1; i < up; i++) box.box(out, 'frame', 0.3, box.length - 0.3, 19.66 + (11.8 * i) / up, 19.74 + (11.8 * i) / up, 0.06, 0.14, BRONZE);
  }
}

/** Concert hall with its low vault, theatre with the tapering stage window, and the fly tower. */
function halls(out, detail) {
  // The north front leans out 1.6 m over the lobby roof.
  const lean = [[21.72, -21.5], [18.6, -33], [-13.35, -32.1], [-15.71, -23.77]];
  const foot = [HALL[0], [21.62, -25.08], lean[1], lean[2], ...HALL.slice(4)];
  extrude(out, 'limestone', HALL, HALL_Y - 0.4, HALL_Y, STONE, { topSlot: 'roof', topColor: ROOF });
  for (let i = 0; i < HALL.length; i++) {
    const k = (i + 1) % HALL.length;
    let corners = [foot[i], foot[k], HALL[k], HALL[i]].map(([x, z], n) => [x, n < 2 ? SOFFIT_Y : HALL_Y - 0.4, z]);
    const n = cross(corners);
    if (n[0] * (corners[0][0] - 3) + n[2] * corners[0][2] < 0) corners = corners.reverse();
    tri(out, 'limestone', corners[0], corners[1], corners[2], STONE);
    tri(out, 'limestone', corners[0], corners[2], corners[3], STONE);
  }
  const c = [3, 0];
  for (let i = 0; i < HALL.length; i++) {
    if (i > 0 && i < 4) continue;
    const S = side(HALL[i], HALL[(i + 1) % HALL.length], c);
    if (S.length > 4) panels(out, S, 0.4, S.length - 0.4, 21, HALL_Y, detail, 6007 + i * 131);
  }
  leaningFront(out, lean[1], lean[2], HALL[3], HALL[2], detail);
  const steps = pick(detail, 4, 6, 12, 18),
    [x0, x1, z0, z1] = [-9.6, 15.2, -29.2, 24];
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return [x0 + (x1 - x0) * t, 33.3 + 1.7 * (1 - (2 * t - 1) ** 2)];
  });
  const outline = [[x0, HALL_Y - 0.05], ...arc, [x1, HALL_Y - 0.05]];
  for (let i = 0; i + 1 < outline.length; i++) {
    const [a, b] = [outline[i], outline[i + 1]];
    const wall = i === 0 || i + 2 === outline.length;
    quad4(out, wall ? 'frame' : 'roof', [a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0], [a[0], a[1], z0], wall ? FLY : HALL_ROOF);
  }
  const end = (z, dir) => {
    const ring = outline.map(([x, y]) => [x, y, z]);
    out.addConvexPolygon('frame', 'palette:#ffffff', dir > 0 ? ring.slice().reverse() : ring, [0, 0, dir], ([x, y]) => [x, y], DARK);
  };
  end(z0, -1);
  end(z1, 1);
  if (detail > 1)
    for (let z = z0 + 2; z < z1; z += 4.4)
      for (let i = 0; i + 1 < arc.length; i++) beam(out, 'frame', [arc[i][0], arc[i][1] + 0.03, z], [arc[i + 1][0], arc[i + 1][1] + 0.03, z], 0.12, 0.1, DARK);

  extrude(out, 'limestone', THEATRE, SOFFIT_Y, 29.8, STONE, { topSlot: 'roof', topColor: HALL_ROOF });
  const front = side([49.85, -25.15], [33.09, -24.75], [42, -10]);
  front.slope(out, 'glass', 6.1, 12.6, [CORNICE_Y, CORNICE_Y], [29.5, 29.5], 0.05, GREEN[1]);
  if (detail > 0) {
    panels(out, front, 0.3, 5.8, 21, 29.6, detail, 7703);
    panels(out, front, 13, 16.4, 21, 29.6, detail, 7717);
    if (detail > 1) for (let i = 1; i < 6; i++) front.box(out, 'frame', 6.05 + (6.5 * i) / 6, 6.13 + (6.5 * i) / 6, CORNICE_Y, 29.5, 0, 0.14, RED);
    for (const y of [23.4, 26.6]) front.box(out, 'frame', 6.1, 12.6, y, y + 0.3, 0, 0.12, DARK);
  }
  extrude(out, 'frame', FLY_TOWER, BLOCK_Y - 0.2, TOP, FLY, { topSlot: 'roof', topColor: FLY_ROOF });
}

/** Strips and slanted cuts on the leaning north front of the concert hall. */
function leaningFront(out, footEast, footWest, topWest, topEast, detail) {
  if (detail < 2) return;
  const roll = scatter(6271);
  const at = (t, y) => {
    const k = (y - SOFFIT_Y) / (HALL_Y - 0.4 - SOFFIT_Y);
    const p = [0, 1].map((n) => (footEast[n] * (1 - t) + footWest[n] * t) * (1 - k) + (topEast[n] * (1 - t) + topWest[n] * t) * k);
    return [p[0], y, p[1] - 0.05];
  };
  const patch = (slot, t0, t1, y0, y1, color, slant = 0) =>
    quad4(out, slot, at(t0, y0 - slant), at(t1, y0), at(t1, y1), at(t0, y1 - slant), color);
  for (let t = 0.01; t < 0.97; t += 0.045 + roll() * 0.06) {
    const y0 = 21 + roll() * 4.5;
    patch('limestone', t, t + 0.022 + roll() * 0.012, y0, Math.min(29.7, y0 + 3 + roll() * 4), roll() < 0.5 ? STONE_PALE : STONE_DARK);
  }
  if (detail === 3)
    for (let i = 0; i < 26; i++) {
      const t = 0.02 + roll() * 0.92,
        y = 21.6 + roll() * 7.4;
      const p = at(t, y),
        q = at(t + 0.028, y);
      for (const v of [p, q]) v[2] -= 0.05;
      const drop = roll() < 0.4 ? 0 : 0.35;
      quad4(out, 'frame', [p[0], p[1] - drop, p[2]], q, [q[0], q[1] + 0.14, q[2]], [p[0], p[1] + 0.14 - drop, p[2]], SLIT);
    }
}

function build(sink, detail) {
  const out = withFootprintCaps(sink);
  cityFronts(out, detail);
  museum(out, detail);
  bridgeSide(out, detail);
  halls(out, detail);
}
const OVER = { over: ['window', 'trim'] };
export const buildSkyline = layered((out) => build(out, 0), OVER);
export const buildDistrict = layered((out) => build(out, 1), OVER);
export const buildStreet = layered((out) => build(out, 2), OVER);
export const buildCloseup = layered((out) => build(out, 3), OVER);
