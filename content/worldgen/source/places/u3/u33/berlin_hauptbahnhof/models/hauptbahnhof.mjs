/**
 * Berlin Hauptbahnhof: a glass train shed curving from west to east, crossed by a glass entrance hall
 * between two office slabs that bridge the tracks. +Z is the Washingtonplatz end of the hall (south by
 * east). Meters; y = 0 is the street. The plan is drawn from OpenStreetMap: outlines are listed there
 * as meters east and south of 13.369398, 52.525085 and turned here onto the axis of the hall.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.92, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.19 },
  cap: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  rail: { graph: 'metal_stainless_beadblasted', slot: 'trim', roughness: 0.46, metallic: 0.22 },
  office: {
    localRef: 'palette:#ffffff',
    name: 'Office glass',
    slot: 'window',
    roughness: 0.22,
    metallic: 0.12,
  },
  canopy: {
    localRef: 'palette:#fefefe',
    name: 'Roof glass',
    slot: 'window',
    baseColorFactor: [0.62, 0.74, 0.78, 0.72],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.2,
    metallic: 0.05,
  },
};

const concrete = [0.66, 0.65, 0.61],
  paving = [0.6, 0.59, 0.57],
  ballast = [0.42, 0.4, 0.37],
  silver = [0.72, 0.75, 0.76],
  dark = [0.3, 0.34, 0.36],
  frameGrey = [0.47, 0.5, 0.53],
  glass = [0.28, 0.43, 0.5],
  glassPale = [0.4, 0.56, 0.59],
  sky = [0.62, 0.74, 0.78],
  solar = [0.09, 0.13, 0.2],
  roofGrey = [0.36, 0.39, 0.42];

/** The axis of the hall, from the drawn outline: 23.1 degrees from south toward east. */
const TURN = 0.4034;
const [C, S] = [0.9197405, 0.392529];
const CENTER = [4, 8.2];
function plan([east, south]) {
  const [e, s] = [east - CENTER[0], south - CENTER[1]];
  return [e * C - s * S, e * S + s * C];
}

const HALL = { half: 20.2, spring: 22.5, crown: 28 };
/** The ends of the hall run due east and west, across its axis. */
const hallEnd = (x, side) => side * 103 + x * (S / C);
/** The glass fronts stand this far back under the roof. */
const PORCH = 14;
const SHED_FOOT = 8;

/** Matching points on the two long edges of the train shed, west to east. */
const EDGES = [
  [-191.2, 39.2, -162.5, 96.2],
  [-163, 24.1, -134.8, 83.9],
  [-130.6, 7.3, -106.7, 72.7],
  [-100, -2.6, -83.4, 64.7],
  [-71.1, -11.8, -60.1, 56.5],
  [-52.1, -18, -40, 51.4],
  [-31.2, -22.7, -18, 46.5],
  [-5, -27, 10, 42.2],
  [20, -30.4, 39, 38],
  [45, -33.7, 58, 34],
  [72, -34.9, 78.9, 32.2],
  [97.7, -35.5, 102, 30],
  [126.8, -34.8, 130.3, 28.1],
].map(([ne, ns, se, ss], i, all) => {
  const t = i / (all.length - 1);
  // The roof is highest beside the hall and sinks toward both ends.
  return { north: plan([ne, ns]), south: plan([se, ss]), crown: 26.6 - 3.6 * (2 * t - 1) ** 2, t };
});
function station(t) {
  const i = Math.min(EDGES.length - 2, Math.floor(t * (EDGES.length - 1)));
  const k = t * (EDGES.length - 1) - i;
  const mix = (a, b) => a.map((v, j) => v + (b[j] - v) * k);
  const [a, b] = [EDGES[i], EDGES[i + 1]];
  return {
    north: mix(a.north, b.north),
    south: mix(a.south, b.south),
    crown: a.crown + (b.crown - a.crown) * k,
  };
}
/** A point of the shed roof: `t` along it from the west, `q` across it from the north edge. */
function shedPoint(t, q, lift = 0) {
  const { north, south, crown } = station(t);
  const u = 2 * q - 1;
  const rise = (crown - SHED_FOOT) * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.3), 1 / 2.1);
  return [
    north[0] + (south[0] - north[0]) * q,
    SHED_FOOT + rise + lift,
    north[1] + (south[1] - north[1]) * q,
  ];
}
/** A point of the hall roof: `z` along it, `q` across it from west to east. */
function hallPoint(z, q, lift = 0) {
  const u = 2 * q - 1;
  return [u * HALL.half, HALL.spring + (HALL.crown - HALL.spring) * Math.cos((u * Math.PI) / 2) + lift, z];
}

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
/** A flat bar on a surface: from `a` to `b`, half as wide as `half`, facing `up`. */
function strip(out, slot, a, b, half, up, color) {
  const along = b.map((v, i) => v - a[i]);
  const side = [
    along[1] * up[2] - along[2] * up[1],
    along[2] * up[0] - along[0] * up[2],
    along[0] * up[1] - along[1] * up[0],
  ];
  const k = half / Math.hypot(...side);
  const at = (p, s) => p.map((v, i) => v + side[i] * k * s);
  face(out, slot, [at(a, 1), at(b, 1), at(b, -1), at(a, -1)], color);
}

function shed(out, tier) {
  const along = [12, 24, 48][tier];
  const across = [6, 8, 14][tier];
  for (let i = 0; i < along; i++) {
    const [t0, t1] = [i / along, (i + 1) / along];
    for (let j = 0; j < across; j++) {
      const [q0, q1] = [j / across, (j + 1) / across];
      face(
        out,
        'canopy',
        [shedPoint(t0, q0), shedPoint(t0, q1), shedPoint(t1, q1), shedPoint(t1, q0)],
        // Far away the glass takes on the tone of the ribs and platforms seen through it.
        tier ? sky : [0.4, 0.5, 0.54],
      );
    }
  }
  solarFields(out, tier);
  if (!tier) return;
  const ribs = tier === 2 ? 24 : 12;
  for (let i = 0; i <= ribs; i++) {
    const t = i / ribs;
    const edge = i === 0 || i === ribs;
    const half = edge ? 0.55 : tier === 2 ? 0.2 : 0.3;
    for (let j = 0; j < across; j++) {
      const [a, b] = [shedPoint(t, j / across, 0.06), shedPoint(t, (j + 1) / across, 0.06)];
      const m = (j + 0.5) / across - 0.5;
      strip(out, 'steel', a, b, half, [0, Math.sqrt(Math.max(0.05, 1 - 4 * m * m)), m * 2], silver);
    }
  }
  if (tier < 2) return;
  for (let j = 1; j < across; j++)
    for (let i = 0; i < 24; i++)
      strip(
        out,
        'steel',
        shedPoint(i / 24, j / across, 0.05),
        shedPoint((i + 1) / 24, j / across, 0.05),
        0.09,
        [0, 1, (2 * j) / across - 1],
        dark,
      );
}

/** Solar cells on the south side of the shed: nine fields west of the hall and four east of it. */
function solarFields(out, tier) {
  const bays = [0, 1, 2, 3, 4, 5, 6, 7, 8, 20, 21, 22, 23];
  const fields = tier
    ? bays.map((bay) => [(bay + 0.14) / 24, (bay + 0.88) / 24])
    : [
        [0.02, 0.36],
        [0.84, 0.98],
      ];
  const rows = [1, 2, 5][tier];
  for (const [t0, t1] of fields)
    for (let k = 0; k < rows; k++) {
      const [q0, q1] = [k, k + 1].map((v) => 0.57 + (0.27 * v) / rows);
      const lift = tier === 2 ? 0.16 : 0.45;
      face(
        out,
        'office',
        [shedPoint(t0, q0, lift), shedPoint(t0, q1, lift), shedPoint(t1, q1, lift), shedPoint(t1, q0, lift)],
        solar,
      );
    }
}

function tracks(out, tier) {
  const count = [6, 12, 12][tier];
  for (let i = 0; i < count; i++) {
    const [a, b] = [station(i / count), station((i + 1) / count)];
    const ring = [a.north, b.north, b.south, a.south];
    const at = (y) => ring.map(([x, z]) => [x, y, z]);
    face(out, 'cap', at(8).reverse(), ballast);
    face(out, 'stone', at(6.4), concrete);
    const wall = (p, q) =>
      face(out, 'stone', [[p[0], 6.4, p[1]], [q[0], 6.4, q[1]], [q[0], 8.7, q[1]], [p[0], 8.7, p[1]]], concrete);
    wall(a.south, b.south);
    wall(b.north, a.north);
    // Piers under the deck; between the slabs the station rooms stand there instead.
    const mid = (a.north[0] + a.south[0]) / 2;
    if (tier && Math.abs(mid) > 44)
      for (const q of [0.12, 0.5, 0.88]) {
        const [x, z] = a.north.map((v, k) => v + (a.south[k] - v) * q);
        box(out, 'stone', [x - 0.9, -3, z - 2.6], [x + 0.9, 6.4, z + 2.6], concrete);
      }
    if (tier === 2)
      for (const q of [0.14, 0.38, 0.62, 0.86]) {
        const edge = (s, side) => s.north.map((v, k) => v + (s.south[k] - v) * (q + side * 0.045));
        const [p, r, t, u] = [edge(a, -1), edge(b, -1), edge(b, 1), edge(a, 1)];
        const slab = [p, r, t, u];
        face(out, 'stone', slab.map(([x, z]) => [x, 8.9, z]).reverse(), paving);
        for (const [m, n] of [
          [t, u],
          [r, p],
        ])
          face(out, 'stone', [[n[0], 8, n[1]], [m[0], 8, m[1]], [m[0], 8.9, m[1]], [n[0], 8.9, n[1]]].reverse(), concrete);
      }
  }
}

/** One glazed wall with floor bands and posts; `a` to `b` runs to the right as seen from outside. */
function curtain(out, a, b, y0, y1, tier, color = glass) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const at = (u, y, v = 0) => [a[0] + ux * u - uz * v, y, a[1] + uz * u + ux * v];
  const panel = (slot, u0, u1, h0, h1, v, tint) =>
    face(out, slot, [at(u0, h0, v), at(u1, h0, v), at(u1, h1, v), at(u0, h1, v)], tint);
  panel('office', 0, length, y0, y1, 0, color);
  if (!tier) return;
  // A heavy steel grid two storeys high stands in front of the glass; fine bars divide the panes.
  const rows = Math.max(1, Math.round((y1 - y0) / 7.7));
  const bays = Math.max(1, Math.round(length / 9));
  const lines = (count, split, along) => {
    for (let i = 0; i <= count * split; i++) {
      const heavy = i % split === 0;
      const half = heavy ? 0.42 : 0.07;
      const v = heavy ? (along ? 0.4 : 0.46) : 0.06;
      const t = i / (count * split);
      if (along) {
        const y = y0 + (y1 - y0) * t;
        panel('steel', 0, length, Math.max(y0, y - half), Math.min(y1, y + half), v, frameGrey);
      } else panel('steel', Math.max(0, length * t - half), Math.min(length, length * t + half), y0, y1, v, frameGrey);
    }
  };
  lines(rows, tier === 2 ? 2 : 1, true);
  lines(bays, tier === 2 ? 3 : 1, false);
}
function block(out, corners, y0, y1, tier, open = []) {
  corners.forEach((a, i) => {
    if (!open.includes(i)) curtain(out, a, corners[(i + 1) % 4], y0, y1, tier);
  });
}

/** Two office slabs, each on two legs with the tracks passing between. Corners from the map. */
const SLABS = [
  { x: [-41.5, -20.6], north: [-104.5, -96.2], gap: [-51.1, -44.2, 28.6, 33.2], south: [69.2, 78.1] },
  { x: [20.9, 41.3], north: [-76.8, -68.7], gap: [-36.4, -31.4, 43.2, 54], south: [95.8, 105] },
];
function slab(out, { x, north, gap, south }, tier) {
  const [w, e] = x;
  const [head, foot, roof] = [32, 0.2, 46];
  const leg = (z0, z1, z2, z3) => [
    [w, z2],
    [e, z3],
    [e, z1],
    [w, z0],
  ];
  const sides = [leg(north[0], north[1], gap[0], gap[1]), leg(gap[2], gap[3], south[0], south[1])];
  for (const ring of sides) block(out, ring, foot, head, tier);
  block(out, leg(north[0], north[1], south[0], south[1]), head, roof, tier);
  const at = (y) => [
    [w, y, gap[0]],
    [e, y, gap[1]],
    [e, y, gap[3]],
    [w, y, gap[2]],
  ];
  face(out, 'cap', at(head), dark);
  const top = [
    [w, roof, north[0]],
    [w, roof, south[0]],
    [e, roof, south[1]],
    [e, roof, north[1]],
  ];
  face(out, 'cap', top, roofGrey);
  // The set-back plant floor, drawn on the map as a roof of its own.
  const inset = [
    [w + 5.8, north[0] + 10],
    [e - 5.2, north[1] + 6],
    [e - 5.2, south[1] - 10],
    [w + 5.8, south[0] - 6],
  ];
  prism(out, 'cap', inset, roof, 48, [0.46, 0.5, 0.54]);
}

function hall(out, tier) {
  const along = [4, 10, 28][tier];
  const across = [6, 8, 12][tier];
  const point = (i, q, lift) => {
    const x = (2 * q - 1) * HALL.half;
    const [z0, z1] = [hallEnd(x, -1), hallEnd(x, 1)];
    return hallPoint(z0 + ((z1 - z0) * i) / along, q, lift);
  };
  for (let i = 0; i < along; i++)
    for (let j = 0; j < across; j++)
      face(
        out,
        'canopy',
        [point(i, j / across), point(i + 1, j / across), point(i + 1, (j + 1) / across), point(i, (j + 1) / across)],
        tier ? sky : [0.4, 0.5, 0.54],
      );
  if (tier) {
    const step = tier === 2 ? 2 : 5;
    for (let i = 0; i <= along; i += tier === 2 ? 1 : 2)
      for (let j = 0; j < across; j++)
        strip(
          out,
          'steel',
          point(i, j / across, 0.06),
          point(i, (j + 1) / across, 0.06),
          i % step ? 0.1 : 0.24,
          [(j + 0.5) / across - 0.5, 1, 0],
          silver,
        );
    if (tier === 2)
      for (let j = 1; j < across; j++)
        for (let i = 0; i < along; i += 4)
          strip(out, 'steel', point(i, j / across, 0.05), point(i + 4, j / across, 0.05), 0.09, [0, 1, 0], dark);
  }
  // Side walls, where the hall reaches past the slabs, and the two arched fronts.
  const [l, r] = [-HALL.half, HALL.half];
  const walls = [
    [[l, hallEnd(l, -1) + PORCH], [l, -97]],
    [[r, -69], [r, hallEnd(r, -1) + PORCH]],
    [[l, 78], [l, hallEnd(l, 1) - PORCH]],
    [[r, hallEnd(r, 1) - PORCH], [r, 105]],
  ];
  for (const [a, b] of walls) if (b[1] !== a[1] && Math.sign(b[1] - a[1]) === (a[0] < 0 ? 1 : -1) && Math.abs(a[1] - b[1]) > 1) curtain(out, a, b, 0.2, HALL.spring, tier, glassPale);
  const bays = [6, 8, 12][tier];
  for (const side of [-1, 1]) {
    const at = (q, y, v = 0) => {
      const x = (2 * q - 1) * HALL.half;
      return [x, y, hallEnd(x, side) + side * (v - PORCH)];
    };
    const top = (q) => hallPoint(0, q)[1];
    const front = (slot, corners, color) => face(out, slot, side > 0 ? corners : corners.reverse(), color);
    for (let j = 0; j < bays; j++) {
      const [a, b] = [j / bays, (j + 1) / bays];
      front('office', [at(a, 0.2, -0.6), at(b, 0.2, -0.6), at(b, top(b), -0.6), at(a, top(a), -0.6)], glassPale);
      if (tier) {
        const w = j % 3 ? 0.0032 : 0.007;
        front(
          'steel',
          [at(a, 0.2, -0.45), at(a + w, 0.2, -0.45), at(a + w, top(a) - 0.1, -0.45), at(a, top(a) - 0.1, -0.45)],
          silver,
        );
        const lip = PORCH + 0.04;
        // Edge of the vault.
        front('steel', [at(a, top(a) - 0.7, lip), at(b, top(b) - 0.7, lip), at(b, top(b) + 0.1, lip), at(a, top(a) + 0.1, lip)], frameGrey);
      }
    }
    if (tier)
      for (const y of tier === 2 ? [4.2, 8, 11.6, 15.2, 18.8, 22.4] : [4.2, 11.6, 18.8])
        front('steel', [at(0, y, -0.38), at(1, y, -0.38), at(1, y + 0.26, -0.38), at(0, y + 0.26, -0.38)], silver);
    // Dark doorways under a canopy.
    if (tier === 2) {
      for (const q of [0.14, 0.3, 0.5, 0.7, 0.86])
        front('office', [at(q - 0.055, 0.2, -0.3), at(q + 0.055, 0.2, -0.3), at(q + 0.055, 3.6, -0.3), at(q - 0.055, 3.6, -0.3)], [0.12, 0.15, 0.17]);
      const [a, b] = [at(0.03, 0, -0.3), at(0.97, 0, -0.3)];
      const [c, d] = [at(0.97, 0, 3.4), at(0.03, 0, 3.4)];
      const ring = side > 0 ? [a, b, c, d] : [d, c, b, a];
      prism(out, 'steel', ring.map((p) => [p[0], p[2]]), 4.1, 4.45, silver);
    }
  }
}

/** Low station rooms under and beside the tracks, and the paved base that reaches the lower ground. */
function base(out, tier) {
  const ring = [
    [-43, -107],
    [43, -71],
    [43, 113],
    [-43, 77],
  ];
  prism(out, 'stone', ring, -5.6, 0.2, paving);
  const rooms = [
    [[-41.4, -51], [-20.6, -44], [-20.6, 33], [-41.4, 28.5]],
    [[20.9, -36], [41.2, -31], [41.2, 54], [20.9, 43]],
  ];
  for (const room of rooms) block(out, room.map(([x, z]) => [x, z]).reverse(), 0.2, 8, tier ? 1 : 0);
}

function build(out, tier) {
  base(out, tier);
  tracks(out, tier);
  for (const one of SLABS) slab(out, one, tier);
  hall(out, tier);
  shed(out, tier);
}

const open = ['canopy'];
export const heading = TURN;
export const buildMaster = outward((out) => build(out, 2), { open, maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 1), { open, maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 0), { open, maxTriangles: 1000 });
