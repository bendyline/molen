/**
 * Tanzanite Bridge: four pairs of inward-leaning concrete pylons, the tall A-shaped gate in the
 * middle with its red-barred tanzanite, and a curved deck on slim approach piers.
 * Frame: +X runs north to Coco Beach, +Z faces the sea, y = 0 lies 3 m below sea level.
 */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  mast: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  rail: { graph: 'metal_painted', slot: 'trim', metallic: 0.25, roughness: 0.6 },
  stay: { graph: 'metal_painted', slot: 'trim', metallic: 0.1, roughness: 0.55 },
  road: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.93 },
  gem: {
    localRef: 'palette:#ffffff',
    name: 'dark blue glass of the tanzanite',
    slot: 'window',
    metallic: 0.25,
    roughness: 0.22,
  },
};
const gray = [0.55, 0.545, 0.52],
  shade = [0.48, 0.475, 0.455],
  pale = [0.7, 0.695, 0.665],
  dark = [0.17, 0.17, 0.17];
const asphalt = [0.14, 0.14, 0.15],
  white = [0.88, 0.88, 0.85],
  steel = [0.66, 0.69, 0.7],
  paint = [0.86, 0.84, 0.76];
const red = [0.5, 0.13, 0.12],
  blue = [0.05, 0.09, 0.22];

/** Main bridge 85 + 4 x 125 + 85 m; approaches of 4 and 5 spans of 40 m. */
const SOUTH = -494.5,
  NORTH = 535.5;
const pylons = [-250, -125, 0, 125, 250];
const approachPiers = [-455, -415, -375, -335, 335, 375, 415, 455, 495];
const evenly = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** Road level: 17.5 m above the sea at the gate, falling in a parabola to both landings. */
export const roadLevel = (x) => {
  const t = x < 0 ? x / SOUTH : x / NORTH;
  return 20.5 - (x < 0 ? 12.6 : 11.5) * t * t;
};
/** Plan curve of the mapped outline: straight, then turning seaward at the southern landing. */
const curve = [
  [SOUTH, 13.8],
  [-460, 8.2],
  [-424, 3.6],
  [-375, -0.3],
  [-335, -0.6],
  [-250, 0],
  [NORTH, 0],
];
export const centerline = (x) => {
  const next = curve.findIndex(([v]) => v > x);
  const i = next < 0 ? curve.length - 2 : Math.max(0, next - 1);
  const [a, b] = [curve[i], curve[i + 1]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
const at = (x, y, z) => [x, roadLevel(x) + y, centerline(x) + z];
const face = (out, slot, points, color) =>
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);

/** One strip of the deck between two stations: a cross-section line from (y0, z0) to (y1, z1). */
function strip(out, slot, a, b, [y0, z0], [y1, z1], color) {
  face(out, slot, [at(a, y0, z0), at(b, y0, z0), at(b, y1, z1), at(a, y1, z1)], color);
}
function bar(out, slot, a, b, z0, z1, y0, y1, color) {
  strip(out, slot, a, b, [y1, z1], [y1, z0], color);
  strip(out, slot, a, b, [y0, z1], [y1, z1], color);
  strip(out, slot, a, b, [y1, z0], [y0, z0], color);
}
function deck(out, tier) {
  const marks =
    tier === 0
      ? [SOUTH, -424, -335, -125, 0, 125, 335, NORTH]
      : [SOUTH, -460, -424, -375, -335, -250, -125, 0, 125, 250, 335, 435, NORTH];
  const per = [1, 2, 4][tier];
  const stations = marks.slice(0, -1).flatMap((v, i) => evenly(v, marks[i + 1], per).slice(0, -1));
  stations.push(NORTH);
  const half = 10.9;
  for (let i = 0; i + 1 < stations.length; i++) {
    const [a, b] = [stations[i], stations[i + 1]];
    const deep = a >= -336 && b <= 336 ? 3.4 : 2.2,
      foot = a >= -336 && b <= 336 ? 6.2 : 8.4;
    const ring =
      tier === 0
        ? [
            [0, half],
            [-0.8, half],
            [-deep, 0],
            [-0.8, -half],
            [0, -half],
          ]
        : [
            [0, half],
            [-0.65, half],
            [-1.15, foot + 1.4],
            [-deep, foot],
            [-deep, -foot],
            [-1.15, -foot - 1.4],
            [-0.65, -half],
            [0, -half],
          ];
    for (let k = 0; k + 1 < ring.length; k++)
      strip(out, 'concrete', a, b, ring[k + 1], ring[k], k === 3 && tier ? shade : pale);
    strip(out, 'concrete', a, b, [0, half], [0, -half], pale);
    for (const s of [-1, 1]) {
      strip(out, 'road', a, b, [0.05, s > 0 ? 7.4 : -0.6], [0.05, s > 0 ? 0.6 : -7.4], asphalt);
      if (tier === 0) continue;
      bar(out, 'rail', a, b, s * 10.2 - 0.09, s * 10.2 + 0.09, 0.95, 1.12, steel);
      bar(out, 'concrete', a, b, s * 7.6 - 0.18, s * 7.6 + 0.18, 0, 0.55, pale);
      if (tier === 1) continue;
      for (const y of [0.42, 0.68])
        bar(out, 'rail', a, b, s * 10.2 - 0.05, s * 10.2 + 0.05, y, y + 0.09, steel);
      bar(out, 'rail', a, b, s * 7.6 - 0.09, s * 7.6 + 0.09, 0.82, 0.98, steel);
      strip(out, 'road', a, b, [0.09, s * 7 + 0.07], [0.09, s * 7 - 0.07], paint);
    }
    if (tier > 0) bar(out, 'concrete', a, b, -0.3, 0.3, 0, 0.95, pale);
  }
  for (const [end, sign] of [
    [SOUTH, -1],
    [NORTH, 1],
  ]) {
    const z = centerline(end);
    face(
      out,
      'concrete',
      [
        [end, 0, z - 10.9 * sign],
        [end, 0, z + 10.9 * sign],
        [end, roadLevel(end), z + 10.9 * sign],
        [end, roadLevel(end), z - 10.9 * sign],
      ],
      pale,
    );
    const inner = end - sign * 7;
    box(
      out,
      'concrete',
      [Math.min(end, inner) + 0.05, 0, centerline(inner) - 10.4],
      [Math.max(end, inner) - 0.05, roadLevel(end) - 0.7, centerline(inner) + 10.4],
      gray,
    );
  }
  if (tier < 2) return;
  // Lane dashes, railing posts and curved lamps.
  for (let x = SOUTH + 6; x < NORTH - 6; x += 12)
    for (const z of [-4, 4]) strip(out, 'road', x, x + 3, [0.09, z + 0.07], [0.09, z - 0.07], paint);
  for (let x = SOUTH + 3; x < NORTH; x += 6)
    for (const z of [-10.2, 10.2]) {
      const [px, py, pz] = at(x, 0, z);
      box(out, 'rail', [px - 0.06, py - 0.05, pz - 0.05], [px + 0.06, py + 1, pz + 0.05], steel);
    }
  for (let x = -480; x < NORTH; x += 40)
    for (const s of [-1, 1]) {
      const [px, py, pz] = at(x + 14, 0.4, s * 7.75);
      tube(out, 'rail', [px, py, pz], [px, py + 8.2, pz], 0.09, steel, 4);
      tube(out, 'rail', [px, py + 8.2, pz], [px, py + 9.1, pz - s * 2.2], 0.07, steel, 4);
      box(
        out,
        'rail',
        [px - 0.16, py + 9.04, pz - s * 2.6 - 0.45],
        [px + 0.16, py + 9.18, pz - s * 2.6 + 0.45],
        steel,
      );
    }
}
/** A leaning leg: rectangles normal to Y whose center moves toward the bridge axis. */
const LEAN = 0.28,
  FOOT = 12.55,
  HALF_Z = 1.5,
  HALF_X = 2.2;
const legZ = (h) => FOOT - LEAN * h;
function leg(out, x, side, top, tier) {
  const base = roadLevel(x),
    cz = (h) => side * legZ(h);
  const ring = (heights) =>
    [
      [-HALF_X, -side],
      [HALF_X, -side],
      [HALF_X, side],
      [-HALF_X, side],
    ].map(([dx, sz], i) => [x + dx, base + heights[i], cz(heights[i]) + sz * HALF_Z]);
  const low = ring([-1.5, -1.5, -1.5, -1.5]),
    high = ring(top);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'mast', [low[j], low[i], high[i], high[j]], i === 0 ? pale : gray);
  }
  face(out, 'mast', [high[3], high[2], high[1], high[0]], pale);
  // Dark slots from which six stays leave toward either span.
  const slot = (h, w) => cz(h) + side * w;
  for (const s of [-1, 1]) {
    const px = x + s * (HALF_X + 0.05);
    if (tier > 0)
      face(
        out,
        'mast',
        [
          [px, base + 6.4, slot(6.4, 0.05)],
          [px, base + 6.4, slot(6.4, 0.95)],
          [px, base + 12, slot(12, 0.95)],
          [px, base + 12, slot(12, 0.05)],
        ],
        dark,
      );
    const n = tier === 0 ? 2 : 6;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        h = 7 + 4.3 * t,
        tail = x + s * (17 + 32.5 * t);
      tube(
        out,
        'stay',
        at(tail, -0.05, side * 10.62),
        [px, base + h, slot(h, 0.5)],
        [0.22, 0.13, 0.1][tier],
        white,
        [3, 3, 6][tier],
      );
    }
  }
}
/** Columns that rise from the pile cap, swing out around the deck and carry the pylon legs. */
function pier(out, x, tier) {
  const road = roadLevel(x);
  box(out, 'concrete', [x - 10.5, 0, -12.75], [x + 10.5, 4, 12.75], shade);
  const line = [
    [3.9, 7.6],
    [8.6, 7.9],
    [road - 6, 10.2],
    [road - 1.4, FOOT + LEAN * 1.4],
  ];
  const points = tier === 0 ? [line[0], line[3]] : line;
  for (const side of [-1, 1])
    for (let i = 0; i + 1 < points.length; i++) {
      const ring = ([y, z]) => [
        [x - HALF_X, y, side * z - HALF_Z],
        [x + HALF_X, y, side * z - HALF_Z],
        [x + HALF_X, y, side * z + HALF_Z],
        [x - HALF_X, y, side * z + HALF_Z],
      ];
      const [a, b] = [ring(points[i]), ring(points[i + 1])];
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4;
        face(out, 'mast', [a[j], a[k], b[k], b[j]], k % 2 ? shade : gray);
      }
    }
  if (tier > 0)
    box(out, 'mast', [x - 1.9, road - 6.6, -10.4], [x + 1.9, road - 3.3, 10.4], shade);
}
/** The gate's crown: a cut stone of dark blue glass inside a rising ring of red bars. */
function crown(out, tier) {
  const y = roadLevel(0) + 40;
  box(out, 'mast', [-2.6, y - 1.1, -2.2], [2.6, y + 0.15, 2.2], pale);
  const n = tier === 0 ? 5 : 8,
    turn = Math.PI / n;
  const rings = [
    [y + 0.1, 0.7],
    [y + 3.7, 2.3],
    [y + 5, 2.2],
    [y + 6.2, 1.2],
  ].map(([h, r]) => radialRing(h, r, r, n, [0, 0], turn));
  loft(out, 'gem', rings, blue);
  const bars = [7, 14, 26][tier];
  for (let i = 0; i < bars; i++) {
    const a = (2 * Math.PI * i) / bars,
      sea = (1 + Math.cos(a)) / 2,
      h = 1.7 + 6.4 * sea * sea * sea;
    const foot = [2.15 * Math.sin(a), y + 0.1, 1.95 * Math.cos(a)];
    const r = 1 + 0.105 * h;
    tube(
      out,
      'rail',
      foot,
      [foot[0] * r, y + h, foot[2] * r],
      [0.34, 0.19, 0.14][tier],
      red,
      [3, 3, 4][tier],
    );
  }
}
function build(out, tier) {
  deck(out, tier);
  for (const x of approachPiers) {
    const [y, z] = [roadLevel(x) - (Math.abs(x) === 335 ? 3.4 : 2.2), centerline(x)];
    box(out, 'concrete', [x - 1.1, 0, z - 5.2], [x + 1.1, tier ? y - 1.5 : y, z + 5.2], gray);
    if (tier > 0)
      box(out, 'concrete', [x - 1.35, y - 1.6, z - 8.6], [x + 1.35, y, z + 8.6], pale);
  }
  for (const x of pylons) {
    pier(out, x, tier);
    for (const side of [-1, 1])
      leg(out, x, side, x === 0 ? [38.9, 38.9, 38.9, 38.9] : [14.9, 16, 14.2, 13.2], tier);
  }
  const y = roadLevel(0);
  box(out, 'mast', [-1.7, y + 35.2, -2.4], [1.7, y + 38.85, 2.4], shade);
  crown(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
