import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  sandstone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  walk: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.96 },
};

export const halfWidth = 1.3375;
const radius = 12.51;
const deck = [
  [-18.2, 12.12, -3.626],
  [-16.49, 12.11, -0.724],
  [-14.901, 11.9, 0],
  [-12.5, 11.67, 0],
  [-9.5, 11.87, 0],
  [-6, 12.44, 0],
  [-3, 13.05, 0],
  [-0.3, 13.3, 0],
  [2.8, 13.09, 0],
  [6.3, 12.38, 0],
  [9.5, 11.47, 0],
  [12.5, 10.49, 0],
  [14.901, 9.74, 0],
  [16.963, 7.95, 0.048],
  [18.2, 7.8, 0.082],
];
const rubble = rgb('88877c'),
  mortar = rgb('73766e'),
  frame = rgb('b1ad9c'),
  passage = rgb('9a9785');
const cap = rgb('a5a191'),
  soot = rgb('766e60'),
  lichens = rgb('858673');
const color = (c, key, weight = 0.14) =>
  c.map((k, i) => Math.max(0, Math.min(1, k * (1 + weight * Math.sin(key * 4.216 + i * 0.37)))));
const p = (x, y, z) => [x, y, z + sampleDeck(x, 2)];

function sampleDeck(x, column) {
  const index = deck.findIndex((row) => row[0] >= x);
  if (index === 0) return deck[0][column];
  if (index < 0) return deck.at(-1)[column];
  const a = deck[index - 1],
    b = deck[index],
    t = (x - a[0]) / (b[0] - a[0]);
  return a[column] + t * (b[column] - a[column]);
}

export const deckY = (x) => sampleDeck(x, 1);
export const deckZ = (x) => sampleDeck(x, 2);
const soffit = (x) =>
  Math.abs(x) < radius ? Math.sqrt(Math.max(0, radius * radius - x * x)) : -1.5;

// A polygonal body with the semicircle cut out of the whole barrel rather than a facade silhouette.
function body(out, tier) {
  const n = [22, 38, 64, 88][tier];
  const arc = Array.from({ length: n + 1 }, (_, i) => {
    const theta = Math.PI - (i * Math.PI) / n;
    return { x: radius * Math.cos(theta), y: radius * Math.sin(theta) };
  });
  const rows = [
    { x: deck[0][0], y: -1.5 },
    { x: -16.49, y: -1.5 },
    { x: -14.901, y: -1.5 },
    { x: -radius, y: -1.5 },
    ...arc,
    { x: radius, y: -1.5 },
    { x: 14.901, y: -1.5 },
    { x: 16.963, y: -1.5 },
    { x: deck.at(-1)[0], y: -1.5 },
  ];
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]];
    if (b.x - a.x < 0.00001) continue;
    const at = deckY(a.x),
      bt = deckY(b.x);
    for (const side of [-1, 1]) {
      const edge = (x, y) => p(x, y, side * halfWidth);
      const face = [edge(a.x, a.y), edge(b.x, b.y), edge(b.x, bt), edge(a.x, at)];
      if (side < 0) face.reverse();
      quad4(out, 'rubble', ...face, color(rubble, i, 0.055));
    }
    const opening = [
      p(a.x, a.y, -halfWidth),
      p(b.x, b.y, -halfWidth),
      p(b.x, b.y, halfWidth),
      p(a.x, a.y, halfWidth),
    ];
    quad4(out, 'rubble', ...opening, color(mortar, i, 0.12));
    quad4(
      out,
      'walk',
      p(a.x, at, halfWidth),
      p(b.x, bt, halfWidth),
      p(b.x, bt, -halfWidth),
      p(a.x, at, -halfWidth),
      color(passage, i, 0.08),
    );
  }
  for (const side of [-1, 1]) {
    const x = side * 18.2,
      y = deckY(x);
    const face = [
      p(x, -1.5, -halfWidth),
      p(x, y, -halfWidth),
      p(x, y, halfWidth),
      p(x, -1.5, halfWidth),
    ];
    if (side < 0) face.reverse();
    quad4(out, 'rubble', ...face, rubble);
  }
}

function archFrame(out, tier) {
  const n = [27, 49, 67, 89][tier];
  for (let i = 0; i < n; i++) {
    const sector = Math.PI / n,
      a = i * sector + 0.00075,
      b = (i + 1) * sector - 0.00075;
    const depth = 0.43 + 0.06 * Math.sin(i * 1.841);
    for (const side of [-1, 1]) {
      const q = (angle, r, offset) =>
        p(r * Math.cos(angle), r * Math.sin(angle), side * (halfWidth + offset));
      const m0 = q(a, radius + 0.018, 0.044),
        m1 = q(b, radius + 0.018, 0.044);
      const o0 = q(a, radius + depth, 0.07),
        o1 = q(b, radius + depth, 0.07);
      const outer = [m0, o0, o1, m1];
      if (side < 0) outer.reverse();
      quad4(out, 'sandstone', ...outer, color(frame, i + (side + 1) * 39, 0.18));
      if (tier > 0) {
        const returnFace = [q(a, radius - 0.003, -0.19), m0, m1, q(b, radius - 0.003, -0.19)];
        if (side < 0) returnFace.reverse();
        quad4(out, 'sandstone', ...returnFace, color(soot, i, 0.165));
      }
    }
  }
}

function parapet(out, tier) {
  const n = [32, 64, 98, 134][tier];
  const edge = (x) => (x < -14.8 || x > 15.2 ? 0.27 : 0.45);
  for (let i = 0; i < n; i++) {
    const x = -17.97 + (i * 35.85) / n,
      x2 = -17.97 + ((i + 1) * 35.85) / n;
    if (x > 15.9) continue;
    const a = deckY(x) - 0.04,
      b = deckY(x2) - 0.04;
    const h = edge((x + x2) / 2) + 0.068 * Math.sin(i * 7.51) + 0.035 * Math.cos(i * 1.71);
    for (const side of [-1, 1]) {
      const f = (v, y) => p(v, y, side * halfWidth + 0.012 * side);
      const g = (v, y) => p(v, y, side * (halfWidth - 0.17));
      const outside = [f(x, a), f(x2, b), f(x2, b + h), f(x, a + h)];
      const inside = [g(x, a + h), g(x2, b + h), g(x2, b), g(x, a)];
      const top = [f(x, a + h), f(x2, b + h), g(x2, b + h), g(x, a + h)];
      if (side < 0) {
        outside.reverse();
        inside.reverse();
        top.reverse();
      }
      const tint = color(cap, i + (side + 1) * 5, 0.19);
      quad4(out, 'rubble', ...outside, tint);
      quad4(out, 'rubble', ...inside, tint);
      quad4(out, 'sandstone', ...top, color(tint, 14, 0.08));
      if (tier > 0) {
        const left = [g(x, a), f(x, a), f(x, a + h), g(x, a + h)];
        const right = [f(x2, b), g(x2, b), g(x2, b + h), f(x2, b + h)];
        if (side < 0) {
          left.reverse();
          right.reverse();
        }
        quad4(out, 'rubble', ...left, tint);
        quad4(out, 'rubble', ...right, tint);
      }
    }
  }
}

function masonry(out, tier) {
  const dx = [0, 0.82, 0.48, 0.34][tier],
    dy = [0, 0.43, 0.28, 0.205][tier];
  for (const side of [-1, 1]) {
    for (let row = 0, y = 0.22; y < 13.22; y += dy, row++) {
      for (let col = 0, x = -18.04 + (row % 2) * dx * 0.46; x < 18 - dx; x += dx, col++) {
        const key = row * 37 + col * 11 + side * 17;
        const a = x + 0.024 + (x % 2) * 0.005,
          b = x + dx - 0.022 - 0.024 * Math.sin(key);
        const low = y + 0.018 * Math.sin(key * 1.7),
          high = y + dy - 0.024 - 0.033 * Math.cos(key);
        if (
          low <= Math.max(soffit(a), soffit(b), soffit((a + b) / 2)) + 0.48 ||
          high >= Math.min(deckY(a), deckY(b)) - 0.025
        )
          continue;
        if (side < 0 && tier >= 2 && a < -12.87 && b > -14.25 && high > 7.31 && low < 8.46)
          continue;
        const offset = 0.007 + 0.025 * (0.5 + 0.5 * Math.sin(key * 0.98));
        const corners = [
          [a + 0.012, low],
          [b - 0.024, low + 0.018],
          [b, high - 0.017],
          [a, high],
        ].map(([v, h]) => p(v, h, side * (halfWidth + offset)));
        if (side < 0) corners.reverse();
        quad4(out, 'rubble', ...corners, color(key % 19 === 0 ? lichens : rubble, key, 0.2));
      }
    }
  }
}

function recess(out, tier) {
  if (tier < 1) return;
  // South abutment's distinctive little arched drain on the west frontage.
  const x = -13.52,
    y = 7.54,
    z = -halfWidth - 0.047,
    n = tier === 1 ? 8 : 16;
  const poly = [
    [x - 0.34, y - 0.37, z],
    [x + 0.34, y - 0.37, z],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const theta = (Math.PI * i) / n;
      return [x + 0.34 * Math.cos(theta), y + 0.34 * Math.sin(theta), z];
    }),
  ];
  for (let i = 1; i < poly.length - 1; i++)
    tri(out, 'rubble', poly[0], poly[i + 1], poly[i], rgb('504f46'));
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    const q = (r, t) => [x + r * Math.cos(t), y + r * Math.sin(t), z - 0.013];
    quad4(out, 'sandstone', q(0.34, a), q(0.34, b), q(0.45, b), q(0.45, a), color(frame, i, 0.16));
  }
  for (const side of [-1, 1])
    beam(
      out,
      'sandstone',
      [x + side * 0.38, y - 0.38, z],
      [x + side * 0.38, y, z],
      0.1,
      0.09,
      frame,
    );
}

function paving(out, tier) {
  if (tier < 1) return;
  const n = [0, 30, 51, 77][tier];
  for (let i = 0; i < n; i++) {
    const x = -17.94 + (i * 35.8) / n,
      x2 = x + 35.8 / n - 0.035,
      y = deckY(x) + 0.012,
      y2 = deckY(x2) + 0.012;
    const ribs = tier === 1 ? 4 : tier === 2 ? 7 : 11;
    for (let j = 0; j < ribs; j++) {
      const width = 2.46 / ribs,
        z = -1.23 + j * width + 0.017;
      const va = 0.005 * (1 + Math.sin(i * 2 + j * 3));
      const vz = z + width - 0.025;
      quad4(
        out,
        'walk',
        p(x, y + va, vz),
        p(x2, y2 + va, vz),
        p(x2, y2 + va, z),
        p(x, y + va, z),
        color(passage, i * 9 + j, 0.18),
      );
    }
  }
  for (const x of [12.2, 12.8, 13.4, 14, 14.6, 15.2, 15.7, 16.2, 16.72]) {
    const z = deckZ(x);
    beam(
      out,
      'sandstone',
      [x, deckY(x) + 0.02, z - 1.14],
      [x, deckY(x) + 0.02, z + 1.14],
      0.1,
      0.13,
      cap,
    );
  }
}

// Join the stock path on its diagonal at the foot of the south abutment.
function southThreshold(out) {
  const centerA = [-18.59, 12.16, -4.288],
    centerB = [-17.97, 12.121, -3.236];
  const offset = (point, sign) => [point[0] + sign * 0.86, point[1], point[2] - sign * 0.506];
  quad4(
    out,
    'walk',
    offset(centerA, -1),
    offset(centerB, -1),
    offset(centerB, 1),
    offset(centerA, 1),
    passage,
  );
}

function build(out, tier) {
  body(out, tier);
  archFrame(out, tier);
  parapet(out, tier);
  if (tier > 0) masonry(out, tier);
  recess(out, tier);
  paving(out, tier);
  southThreshold(out);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
