/**
 * The Exchange 106: a square glass shaft with slightly bowed sides that narrows evenly to a crown of
 * folded glass diamonds, a fin-clad drum on the south side and two leaf-shaped wings lifted over the
 * drives. Plan from the mapped outlines, heights and details measured in open photographs
 * (reference-rights/open-review.md). Level zero is the plaza.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const glass = (name, roughness, metallic) => ({
  slot: 'window',
  localRef: 'palette:#ffffff',
  name,
  roughness,
  metallic,
});
export const surfaces = {
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  shaft: glass('blue office glass', 0.3, 0.3),
  podium: glass('dark podium glass', 0.32, 0.2),
  crown: glass('folded crown glass', 0.42, 0.25),
  cladding: { slot: 'wall', graph: 'metal_painted', roughness: 0.6, metallic: 0.25 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.35 },
};
const vision = ['235684', '265b8a', '22537f'].map(rgb);
const spandrel = ['35709e', '3873a2', '346d9a'].map(rgb);
const louvre = rgb('223648');
const slat = rgb('64798a');
const line = rgb('8fa3b1');
const lineFar = rgb('6f8fa8');
const mullion = rgb('557a98');
const upper = ['e3e9ea', 'dbe3e6', 'e9edec'].map(rgb);
const lower = ['8fa1ae', '879aa8', '97a8b3'].map(rgb);
const seam = rgb('73838e');
const portal = rgb('a3abb0');
const recess = rgb('1e2b37');
const machine = rgb('c9cfd0');
const grey = rgb('8b8f92');
const greyDark = rgb('5f6468');
const fin = rgb('939797');
const dark = rgb('2b3438');
const pane = rgb('6d8582');
const lobbyPane = rgb('3a4444');
const bronze = rgb('8d8577');
const lit = rgb('f0ead8');
const stone = rgb('a9a69d');
const white = rgb('d9dcda');

const { abs, ceil, hypot, max, min, round, sign } = Math;
const FOOT = -8;
const TOP = 445.5;
// The shaft: corner half width at the soffit and at the foot of the crown, and the bow of a side.
const SOFFIT = 20.6;
const SHOULDER = 379.2;
const HALF = [30.3, 22.9];
const BOW = 1.9;
const half = (y) => HALF[0] + ((HALF[1] - HALF[0]) * (y - SOFFIT)) / (SHOULDER - SOFFIT);
// Floor lines: 4.09 m apart, the five storeys under the crown 5.1 m.
const FLOORS = [
  25.1,
  ...Array.from({ length: 78 }, (_, i) => 29.3 + 4.09 * i),
  348.3,
  352.4,
  356.4,
  361.5,
  366.6,
  371.7,
  376.9,
];
// Rows of crown nodes from the beam upwards: height and half width.
const CROWN = [
  [386, 20.55],
  [390.9, 20.2],
  [396, 19.8],
  [400.6, 19.5],
  [405.4, 19.17],
  [409.9, 18.85],
  [414.2, 18.5],
  [418.2, 18.25],
  [422.3, 18],
  [426.1, 17.75],
  [429.8, 17.5],
  [433.4, 17.25],
  [436.9, 17],
  [442.9, 16.6],
];
const FOLD = 1;

// ---- Mapped outlines in the tower frame, metres. ----
const drumPlan = [
  [-19.5, 30],
  [-19.5, 34.5],
  [-23.2, 46.2],
  [-25, 57.7],
  [-22.3, 71.5],
  [-15.5, 78.7],
  [-5.7, 83.6],
  [4.2, 82.8],
  [12.7, 77.6],
  [19.2, 69.3],
  [21.7, 56.1],
  [17.8, 43.2],
  [16.2, 34.6],
  [16.2, 30],
];
// Each wing: the glazed side from the tower to the tip, then the finned side back to the tower.
const wings = [
  {
    glazed: [
      [-30.3, -16.6],
      [-40.9, -19.4],
      [-51, -9.6],
      [-63.1, 7.1],
      [-69.3, 21.3],
    ],
    finned: [
      [-69.3, 21.3],
      [-56.1, 25.6],
      [-44.5, 25.4],
      [-37.5, 24.3],
      [-30.3, 22.6],
    ],
    posts: [
      [-42, -12],
      [-50, -2],
      [-57, 8],
      [-61, 18],
      [-46, 18],
    ],
  },
  {
    glazed: [
      [30.3, -14.9],
      [37.9, -15.7],
      [51.1, -5],
      [61.2, 9.1],
      [68.7, 23],
    ],
    finned: [
      [68.7, 23],
      [59.2, 26.8],
      [47.5, 27.6],
      [37.9, 25.3],
      [30.3, 20.5],
    ],
    posts: [
      [38, -9],
      [48, 0],
      [55, 10],
      [61, 20],
      [45, 19],
    ],
  },
];
const gallery = [
  [46.4, 50],
  [48.7, 55.8],
  [39.3, 55.4],
  [30.1, 47.7],
  [29.7, 36.7],
  [35.9, 30.1],
  [48.4, 29.6],
  [55.2, 34.3],
  [57.9, 46.9],
  [49.2, 46.7],
  [48.4, 40.6],
  [41.6, 37.8],
  [38.1, 40.5],
  [37.1, 47.9],
  [41.2, 50.5],
];

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const shift = (p, n, d) => p.map((v, i) => v + n[i] * d);
const cross = (u, v) => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0],
];
const normal = ([a, b, c]) => cross(sub(b, a), sub(c, a));
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];

/** Four corners as a quad, or as triangles where they do not lie flat, facing along `way`. */
function patch(out, slot, corners, tone, way) {
  const ring = corners.filter((p, i) => hypot(...sub(p, corners.at(i - 1))) > 1e-3);
  if (ring.length < 3) return;
  const [a, b, c, d] = ring;
  const parts = (d
    ? [
        [a, b, c],
        [a, c, d],
      ]
    : [ring]
  ).filter((t) => hypot(...normal(t)) > 1e-4);
  const [m, n] = parts.map(normal);
  if (n && dot(m, n) > 0.99995 * hypot(...m) * hypot(...n)) {
    quad4(out, slot, ...(dot(m, way) < 0 ? [d, c, b, a] : ring), tone);
    return;
  }
  for (const t of parts)
    tri(out, slot, ...(dot(normal(t), way) < 0 ? [t[0], t[2], t[1]] : t), tone);
}
function cap(out, slot, plan, y, tone, way = UP) {
  const at = earcut(plan.flat(), [], 2);
  for (let i = 0; i < at.length; i += 3)
    patch(out, slot, [0, 1, 2].map((k) => [plan[at[i + k]][0], y, plan[at[i + k]][1]]), tone, way);
}
/** Upright faces along a line of plan points whose left side is outside. */
function wall(out, slot, a, b, tone, way) {
  for (let i = 1; i < a.length; i++) patch(out, slot, [a[i - 1], a[i], b[i], b[i - 1]], tone, way(i));
}

// ---- The four sides of the tower: 0 = south (+Z), 1 = east (+X), 2 = north, 3 = west. ----
const SIDES = [
  { across: [1, 0, 0], out: [0, 0, 1] },
  { across: [0, 0, -1], out: [1, 0, 0] },
  { across: [-1, 0, 0], out: [0, 0, -1] },
  { across: [0, 0, 1], out: [-1, 0, 0] },
];
/** Point on a side, `u` metres from its middle, `d` metres in front of the glass. */
const onSide = (side, u, y, d = 0) => {
  const h = half(y);
  return shift(shift([0, y, 0], side.across, u), side.out, h + BOW * (1 - (u / h) ** 2) + d);
};
const flat = (side, u, y, d) => shift(shift([0, y, 0], side.across, u), side.out, d);

function shaft(out, tier) {
  const parts = [2, 4, 4, 6][tier];
  const share = Array.from({ length: parts + 1 }, (_, i) => -1 + (2 * i) / parts);
  const rows =
    tier < 2
      ? Array.from({ length: [9, 15][tier] }, (_, i, { length } = { length: [9, 15][tier] }) => [
          SOFFIT + ((SHOULDER - SOFFIT) * i) / length,
          SOFFIT + ((SHOULDER - SOFFIT) * (i + 1)) / length,
          i % 2,
        ])
      : [SOFFIT, ...FLOORS].flatMap((y, i, all) => {
          const next = all[i + 1] ?? SHOULDER;
          if (tier === 2) return [[y, next, i % 2]];
          if (next - y < 3.2) return [[y, next, 1]];
          return [
            [y, y + 1.6, 1],
            [y + 1.6, next, 0],
          ];
        });
  for (const [n, side] of SIDES.entries()) {
    rows.forEach(([y0, y1, light], r) => {
      for (let i = 1; i <= parts; i++) {
        const [a, b] = [share[i - 1], share[i]];
        const P = (s, y) => onSide(side, s * half(y), y);
        const tone = (light ? spandrel : vision)[(r * 5 + i * (tier > 1 ? 2 : 1) + n) % 3];
        patch(out, 'shaft', [P(a, y0), P(b, y0), P(b, y1), P(a, y1)], tone, side.out);
      }
    });
    // Projecting line at every floor.
    const lines = FLOORS.filter((_, i) => tier > 1 || (tier === 1 && i % 4 === 0));
    for (const y of lines)
      for (let i = 1; i <= parts; i++) {
        const [a, b] = [share[i - 1] * half(y), share[i] * half(y)];
        const e = (u, k) => (abs(abs(u) - half(y)) < 1e-6 ? u + sign(u) * k : u);
        if (tier < 3) {
          const w = tier === 1 ? 0.4 : 0.25;
          patch(out, 'trim', [onSide(side, a, y - w, 0.05), onSide(side, b, y - w, 0.05), onSide(side, b, y + w, 0.05), onSide(side, a, y + w, 0.05)], lineFar, side.out);
          continue;
        }
        const [A, B] = [onSide(side, a, y - 0.12), onSide(side, b, y - 0.12)];
        const [C, D] = [onSide(side, e(b, 0.36), y, 0.36), onSide(side, e(a, 0.36), y, 0.36)];
        const [E, F] = [onSide(side, b, y + 0.12), onSide(side, a, y + 0.12)];
        patch(out, 'trim', [A, B, C, D], line, DOWN);
        patch(out, 'trim', [D, C, E, F], line, UP);
      }
    if (tier === 3)
      for (let k = -19; k <= 19; k++) {
        const w = 0.05;
        for (let j = 0; j < 4; j++) {
          const [y0, y1] = [j, j + 1].map((v) => SOFFIT + ((SHOULDER - SOFFIT) * v) / 4);
          const P = (y, q) => onSide(side, (k / 20) * half(y) + q, y, 0.06);
          patch(out, 'trim', [P(y0, -w), P(y0, w), P(y1, w), P(y1, -w)], mullion, side.out);
        }
      }
    louvres(out, tier, side);
    if (tier) portalFrame(out, tier, side);
  }
  const floor = (y) =>
    SIDES.flatMap((side) =>
      share.slice(0, -1).map((v) => {
        const p = onSide(side, v * half(y), y);
        return [p[0], p[2]];
      }),
    );
  cap(out, 'cladding', floor(SOFFIT), SOFFIT, dark, DOWN);
  cap(out, 'cladding', floor(SHOULDER), SHOULDER, greyDark);
}
/** Louvred bays beside the corners: above the lobby, at mid height and under the crown. */
function louvres(out, tier, side) {
  const bays = [
    [SOFFIT + 0.1, 25, 14.6],
    [198.7, 202.2, 14.5],
    [358.4, SHOULDER, 15.6],
  ];
  for (const [n, [y0, y1, inner]] of bays.entries())
    for (const s of [-1, 1]) {
      if (tier === 0 && n < 2) continue;
      const P = (y, t, d) => onSide(side, s * (inner + (half(y) - inner) * t), y, d);
      const steps = tier > 1 ? 2 : 1;
      for (let i = 0; i < steps; i++)
        patch(out, 'cladding', [P(y0, i / steps, 0.05), P(y0, (i + 1) / steps, 0.05), P(y1, (i + 1) / steps, 0.05), P(y1, i / steps, 0.05)], louvre, side.out);
      if (tier < 2) continue;
      const count = n === 2 ? (tier === 3 ? 16 : 8) : 4;
      for (let k = 0; k < count; k++) {
        const y = y0 + ((y1 - y0) * (k + 0.5)) / count;
        for (let i = 0; i < steps; i++)
          patch(out, 'trim', [P(y - 0.09, i / steps, 0.1), P(y - 0.09, (i + 1) / steps, 0.1), P(y + 0.09, (i + 1) / steps, 0.1), P(y + 0.09, i / steps, 0.1)], slat, side.out);
      }
      if (tier === 3 && n < 2)
        for (let k = 0; k <= 10; k++) {
          const Q = (y, q) => onSide(side, s * (inner + ((half(y) - inner) * k) / 10) + q, y, 0.15);
          patch(out, 'trim', [Q(y0, -0.06), Q(y0, 0.06), Q(y1, 0.06), Q(y1, -0.06)], slat, side.out);
        }
    }
}
/** The gate in front of the upper floors: two wedges, a beam and the open deck behind it. */
function portalFrame(out, tier, side) {
  const FRONT = 25.45;
  const [low, high] = [322.2, 386];
  for (const s of [-1, 1]) {
    const [a, b] = [14.3 * s, 15.5 * s];
    const back = (u, y) => (y > SHOULDER ? flat(side, u, y, 20.8) : onSide(side, u, y, -0.05));
    const front = (u, y) => flat(side, u, y, FRONT);
    const levels = [low, SHOULDER, SHOULDER + 0.001, high];
    patch(out, 'trim', [front(a, low), front(b, low), front(b, high), front(a, high)], portal, side.out);
    for (const [u, way] of [
      [a, -s],
      [b, s],
    ])
      for (const [y0, y1] of [
        [levels[0], levels[1]],
        [levels[2], levels[3]],
      ])
        patch(out, 'trim', [back(u, y0), front(u, y0), front(u, y1), back(u, y1)], portal, shift([0, 0, 0], side.across, way));
    patch(out, 'trim', [back(a, low), back(b, low), front(b, low), front(a, low)], portal, DOWN);
  }
  const P = (u, y, d) => flat(side, u, y, d);
  patch(out, 'trim', [P(-14.3, 385, FRONT), P(14.3, 385, FRONT), P(14.3, high, FRONT), P(-14.3, high, FRONT)], portal, side.out);
  patch(out, 'trim', [P(-15.5, high, 20.4), P(15.5, high, 20.4), P(15.5, high, FRONT), P(-15.5, high, FRONT)], portal, UP);
  patch(out, 'cladding', [P(-14.3, 385, 19), P(14.3, 385, 19), P(14.3, 385, FRONT), P(-14.3, 385, FRONT)], greyDark, DOWN);
  patch(out, 'cladding', [P(-14.3, SHOULDER, 19), P(14.3, SHOULDER, 19), P(14.3, 385, 19), P(-14.3, 385, 19)], recess, side.out);
  if (tier > 1) {
    beam(out, 'trim', P(-8, 381.5, 21.4), P(9, 381.5, 21.4), 0.8, 0.9, machine);
    beam(out, 'trim', P(-8, SHOULDER, 21.4), P(-8, 383, 21.4), 1.6, 1.6, machine);
  }
}
/** Three tall framed openings on the north side only. */
function skyGardens(out, tier) {
  if (tier === 0) return;
  const side = SIDES[2];
  const [low, high] = [197, 212.1];
  // The side counts from east to west, the openings sit a little to the east.
  const posts = [-10.9, -3.75, 3.35, 10.35];
  const D = max(...posts.map((u) => half(low) + BOW * (1 - (u / half(low)) ** 2))) + 0.35;
  const P = (u, y, d = 0) => flat(side, u, y, D + d);
  const slab = (u0, u1, y0, y1) => {
    patch(out, 'trim', [P(u0, y0), P(u1, y0), P(u1, y1), P(u0, y1)], portal, side.out);
    const back = (u, y) => onSide(side, u, y, -0.05);
    patch(out, 'trim', [back(u0, y0), P(u0, y0), P(u0, y1), back(u0, y1)], portal, shift([0, 0, 0], side.across, -1));
    patch(out, 'trim', [back(u1, y0), P(u1, y0), P(u1, y1), back(u1, y1)], portal, side.across);
    patch(out, 'trim', [back(u0, y0), back(u1, y0), P(u1, y0), P(u0, y0)], portal, DOWN);
    patch(out, 'trim', [back(u0, y1), back(u1, y1), P(u1, y1), P(u0, y1)], portal, UP);
  };
  for (const u of posts) slab(u - 0.45, u + 0.45, low, high - 1);
  slab(posts[0] - 0.45, posts[3] + 0.45, high - 1, high);
  for (let i = 1; i < 4; i++) {
    const [a, b] = [posts[i - 1] + 0.45, posts[i] - 0.45];
    const Q = (u, y) => onSide(side, u, y, 0.09);
    patch(out, 'cladding', [Q(a, 207.4), Q(b, 207.4), Q(b, high - 1), Q(a, high - 1)], recess, side.out);
  }
}

// ---- Crown: pyramids between staggered nodes, folded along their level middle line. ----
function node(row, k, push = 0) {
  const [y, h] = CROWN[row];
  const side = SIDES[((k >> 2) + 4) % 4];
  const next = SIDES[((k >> 2) + 5) % 4];
  const step = ((k % 4) + 4) % 4;
  // Step 0 is the middle of a side, 2 the corner, 1 and 3 the places between them.
  if (step === 2) return shift(shift([0, y, 0], side.out, h + push), next.out, h + push);
  if (step === 3) return shift(shift([0, y, 0], next.out, h + push), side.out, 0.54 * h);
  return shift(shift([0, y, 0], side.out, h + push), side.across, step * 0.54 * h);
}
function crown(out, tier) {
  const last = CROWN.length - 1;
  const way = (p) => [p[0], 0, p[2]];
  for (let row = 0; row <= last; row++)
    for (let k = 0; k < 16; k++) {
      // Even rows hold nodes at middles and corners, odd rows between them.
      if ((k + row) % 2 === 0) continue;
      const m = node(row, k, FOLD);
      const [l, r] = [node(row, k - 1), node(row, k + 1)];
      const t = (row * 3 + k) % 3;
      if (row < last) {
        const top = node(row + 1, k);
        patch(out, 'crown', [l, m, top], upper[t], way(m));
        patch(out, 'crown', [m, r, top], upper[(t + 1) % 3], way(m));
      }
      if (row > 0) {
        const foot = node(row - 1, k);
        patch(out, 'crown', [foot, m, l], lower[t], way(m));
        patch(out, 'crown', [foot, r, m], lower[(t + 1) % 3], way(m));
      }
      if (tier === 3 && row < last) {
        const top = shift(node(row + 1, k), [0, 0, 0], 0);
        for (const q of [l, r]) beam(out, 'trim', q, top, 0.16, 0.24, seam);
      }
    }
  // Closing the crown at the top and the slanted legs below it.
  const yTop = CROWN[last][0];
  const edge = (row) =>
    Array.from({ length: 16 }, (_, k) => node(row, k, (k + row) % 2 ? FOLD : 0)).map((p) => [p[0], p[2]]);
  cap(out, 'cladding', edge(last), yTop, greyDark);
  const [y0, w0] = CROWN[0];
  for (const side of SIDES)
    for (const s of [-1, 1]) {
      const P = (u, y, d) => flat(side, u * s, y, d);
      patch(out, 'crown', [P(15.5, SHOULDER, HALF[1]), P(HALF[1], SHOULDER, HALF[1]), P(w0, y0, w0), P(15.5, y0, w0)], upper[0], side.out);
    }
  cap(out, 'cladding', edge(0), y0, greyDark, DOWN);
  // Plant storey on the roof.
  const box = 11.4;
  for (const side of SIDES)
    patch(out, 'cladding', [flat(side, -box, yTop, box), flat(side, box, yTop, box), flat(side, box, TOP, box), flat(side, -box, TOP, box)], grey, side.out);
  patch(out, 'cladding', [[-box, TOP, box], [box, TOP, box], [box, TOP, -box], [-box, TOP, -box]], greyDark, UP);
}

// ---- Podium. ----
/** Rounded line through plan points, with even steps. */
function smooth(points, step, open = true) {
  const at = (i) => points[min(points.length - 1, max(0, i))];
  const fine = [];
  for (let i = 0; i < points.length - 1; i++)
    for (let k = 0; k < 12; k++) {
      const t = k / 12;
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      fine.push(
        b.map(
          (_, q) =>
            0.5 *
            (2 * b[q] +
              (c[q] - a[q]) * t +
              (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
              (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3),
        ),
      );
    }
  if (open) fine.push(points.at(-1));
  const walk = [0];
  for (let i = 1; i < fine.length; i++) walk.push(walk[i - 1] + hypot(...sub(fine[i], fine[i - 1])));
  const count = max(2, round(walk.at(-1) / step));
  return Array.from({ length: count + 1 }, (_, k) => {
    if (k === 0) return fine[0];
    if (k === count) return fine.at(-1);
    const s = (walk.at(-1) * k) / count;
    const i = walk.findIndex((w) => w >= s);
    return mix(fine[i - 1], fine[i], (s - walk[i - 1]) / (walk[i] - walk[i - 1]));
  });
}
/** Outside directions of an open line that runs with the outside on the given hand. */
const normals = (points, hand) =>
  points.map((_, i) => {
    const [a, b] = [points[max(0, i - 1)], points[min(points.length - 1, i + 1)]];
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    return [(hand * (b[1] - a[1])) / l, (-hand * (b[0] - a[0])) / l];
  });
/** The barrel of the fins: how far they lean in from the mapped outline. */
const barrel = (y) => (y > 13 ? 3.1 * ((y - 13) / 18) ** 2 : 0.8 * (min(13, 13 - y) / 10) ** 2);

function finRow(out, tier, points, sides, top, bottom) {
  const levels = tier === 3 ? 6 : 3;
  const ys = Array.from({ length: levels + 1 }, (_, i) => bottom + ((top - bottom) * i) / levels);
  points.forEach((p, i) => {
    const n = sides[i];
    const across = [n[1], -n[0]];
    const at = (y, d, w) => {
      const lean = barrel(y) + (y === top ? 0.35 : 0);
      return [p[0] - n[0] * (lean + d) + across[0] * w, y, p[1] - n[1] * (lean + d) + across[1] * w];
    };
    for (let k = 1; k < ys.length; k++) {
      const [a, b] = [ys[k - 1], ys[k]];
      patch(out, 'trim', [at(a, 0, -0.11), at(a, 0, 0.11), at(b, 0, 0.11), at(b, 0, -0.11)], fin, [n[0], 0, n[1]]);
      patch(out, 'trim', [at(a, 0.75, -0.11), at(a, 0.75, 0.11), at(b, 0.75, 0.11), at(b, 0.75, -0.11)], fin, [-n[0], 0, -n[1]]);
      for (const w of [-0.11, 0.11])
        patch(out, 'trim', [at(a, 0.75, w), at(a, 0, w), at(b, 0, w), at(b, 0.75, w)], fin, [across[0] * sign(w), 0, across[1] * sign(w)]);
    }
  });
}
/** Storeys along a line: [from, to, slot, tone] with an inset that may follow the barrel. */
function storeys(out, points, sides, bands, inset) {
  for (const [y0, y1, slot, tone, extra = 0] of bands) {
    const at = (y) => points.map((p, i) => [p[0] - sides[i][0] * (inset(y) + extra), y, p[1] - sides[i][1] * (inset(y) + extra)]);
    wall(out, slot, at(y0), at(y1), tone, (i) => [sides[i][0], 0, sides[i][1]]);
  }
}
function plinth(out, plan, y) {
  const area = plan.reduce((s, [x, z], i) => s + x * plan[(i + 1) % plan.length][1] - z * plan[(i + 1) % plan.length][0], 0);
  const hand = area > 0 ? 1 : -1;
  plan.forEach((a, i) => {
    const b = plan[(i + 1) % plan.length];
    patch(out, 'footing', [[a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], stone, [hand * (b[1] - a[1]), 0, -hand * (b[0] - a[0])]);
  });
  cap(out, 'footing', plan, y, stone);
}

function drum(out, tier) {
  const line = smooth(drumPlan.slice(1, -1), [13, 6.5, 4.4, 2.7][tier]);
  const plan = [drumPlan[0], ...line, drumPlan.at(-1)];
  const sides = normals(plan, -1);
  sides[0] = [-1, 0];
  sides[sides.length - 1] = [1, 0];
  const inset = (y) => barrel(y) + 0.95;
  const back = tier > 1 ? 0.3 : 0;
  const slabs = [
    [0, 4, 'podium', dark, back],
    [4, 4.9, 'cladding', grey],
    [4.9, 10.4, 'podium', pane, back],
    [10.4, 11.3, 'cladding', grey],
    [11.3, 15.3, 'podium', dark, back],
    [15.3, 16.2, 'cladding', grey],
    [16.2, 20, 'podium', dark, back],
    [20, 20.9, 'cladding', grey],
    [20.9, 25.6, 'podium', pane, back],
    [25.6, 28.2, 'cladding', grey],
  ];
  const bands =
    tier === 0
      ? [
          [0, 13, 'cladding', greyDark],
          [13, 28.2, 'cladding', greyDark],
        ]
      : slabs;
  storeys(out, plan, sides, bands, tier === 0 ? barrel : inset);
  const ringAt = (y, extra = 0) => plan.map((p, i) => [p[0] - sides[i][0] * ((tier ? inset(y) : barrel(y)) + extra), p[1] - sides[i][1] * ((tier ? inset(y) : barrel(y)) + extra)]);
  if (tier > 1)
    for (const y of [4, 4.9, 10.4, 11.3, 15.3, 16.2, 20, 20.9, 25.6]) {
      // Slabs stand 0.3 m proud of the panes.
      const [a, b] = [ringAt(y), ringAt(y, 0.3)].map((r) => r.map(([x, z]) => [x, y, z]));
      const up = [4.9, 11.3, 16.2, 20.9].includes(y);
      wall(out, 'cladding', a, b, grey, () => (up ? UP : DOWN));
    }
  cap(out, 'cladding', ringAt(28.2), 28.2, greyDark);
  // The plain upper drum, set back.
  const centre = [-1.7, 59.3];
  const upperPlan = smooth([...drumPlan.slice(2, -2), drumPlan[2]], [14, 7, 5, 3][tier]).map(([x, z]) => [
    centre[0] + (x - centre[0]) * 0.8,
    centre[1] + (z - centre[1]) * 0.76,
  ]);
  const at = (y) => upperPlan.map(([x, z]) => [x, y, z]);
  const away = (i) => [upperPlan[i][0] - centre[0], 0, upperPlan[i][1] - centre[1]];
  wall(out, 'cladding', at(28.2), at(tier ? 34.6 : 37.1), greyDark, away);
  if (tier) wall(out, 'cladding', at(34.6), at(37.1), grey, away);
  cap(out, 'cladding', upperPlan.slice(0, -1), 37.1, greyDark);
  if (tier > 1) {
    const [x0, x1, z0, z1] = [-9, 6, 48.5, 70.5];
    boxOn(out, x0, x1, z0, z1, 37.1, 39.2, grey);
  }
  if (tier === 0) return;
  const blades = smooth(drumPlan.slice(1, -1), [0, 6.5, 2.05, 1.36][tier]);
  const way = normals(blades, -1);
  if (tier === 1) {
    // From afar the fins read as light strips.
    blades.forEach((p, i) => {
      const n = way[i];
      const t = [n[1], -n[0]];
      const Q = (y, w) => [p[0] - n[0] * barrel(y) + t[0] * w, y, p[1] - n[1] * barrel(y) + t[1] * w];
      for (const [a, b] of [
        [1, 16],
        [16, 31],
      ])
        patch(out, 'trim', [Q(a, -0.5), Q(a, 0.5), Q(b, 0.5), Q(b, -0.5)], fin, [n[0], 0, n[1]]);
    });
    return;
  }
  finRow(out, tier, blades, way, 31.1, -0.5);
}
function boxOn(out, x0, x1, z0, z1, y0, y1, tone) {
  const ring = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    patch(out, 'cladding', [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], tone, [b[1] - a[1], 0, a[0] - b[0]].map((v) => -v));
  });
  cap(out, 'cladding', ring, y1, tone);
}

function wing(out, tier, { glazed, finned, posts }, hand) {
  const front = [glazed[0], ...smooth(glazed.slice(1), [20, 9, 5, 3][tier])];
  const back = smooth(finned, [20, 10, 6, 4][tier]);
  const sides = normals(front, hand);
  const rear = normals(back, hand);
  // One outside direction where the glazed side meets the first, straight piece.
  const LOW = 11.5;
  const bands =
    tier === 0
      ? [[LOW, 23.3, 'cladding', greyDark]]
      : [
          [LOW, 12.9, 'cladding', grey],
          [12.9, 16.9, 'podium', dark, tier > 1 ? 0.25 : 0],
          [16.9, 17.8, 'cladding', grey],
          [17.8, 21.8, 'podium', dark, tier > 1 ? 0.25 : 0],
          [21.8, 23.3, 'cladding', grey],
        ];
  storeys(out, front, sides, bands, () => 0);
  if (tier > 1)
    for (const y of [12.9, 16.9, 17.8, 21.8]) {
      const at = (d) => front.map((p, i) => [p[0] - sides[i][0] * d, y, p[1] - sides[i][1] * d]);
      wall(out, 'cladding', at(0), at(0.25), grey, () => (y === 12.9 || y === 17.8 ? UP : DOWN));
    }
  // Window posts on both glazed storeys.
  if (tier === 3) {
    const marks = smooth(glazed.slice(1), 1.5);
    const way = normals(marks, hand);
    marks.slice(1, -1).forEach((p, i) => {
      const n = way[i + 1];
      const q = [p[0] - n[0] * 0.13, p[1] - n[1] * 0.13];
      for (const [a, b] of [
        [12.9, 16.9],
        [17.8, 21.8],
      ])
        beam(out, 'trim', [q[0], a, q[1]], [q[0], b, q[1]], 0.09, 0.12, greyDark);
    });
  }
  // Roof and underside end behind the leaning sheet of the closed side.
  const plan = (y) => [
    ...front,
    ...back.slice(1).map((p, i) => {
      const d = tier === 0 ? 0 : barrel(y) + 0.85;
      return [p[0] - rear[i + 1][0] * d, p[1] - rear[i + 1][1] * d];
    }),
  ];
  cap(out, 'cladding', plan(23.3), 23.3, greyDark);
  cap(out, 'cladding', plan(LOW), LOW, greyDark, DOWN);
  // The closed side: a dark sheet behind a row of curved blades that reach the ground.
  const ys = tier === 0 ? [0, 23.3] : [0, 6, 13, 18.5, 24.4];
  const lean = (y) => (tier === 0 ? 0 : barrel(y) + 0.72);
  const sheet = ys.map((y) => back.map((p, i) => [p[0] - rear[i][0] * lean(y), y, p[1] - rear[i][1] * lean(y)]));
  for (let k = 1; k < ys.length; k++) {
    wall(out, 'cladding', sheet[k - 1], sheet[k], greyDark, (i) => [rear[i][0], 0, rear[i][1]]);
    wall(out, 'cladding', sheet[k - 1].map((p, i) => [p[0] - rear[i][0] * 0.3, p[1], p[2] - rear[i][1] * 0.3]), sheet[k].map((p, i) => [p[0] - rear[i][0] * 0.3, p[1], p[2] - rear[i][1] * 0.3]), greyDark, (i) => [-rear[i][0], 0, -rear[i][1]]);
  }
  if (tier > 1) {
    const blades = smooth(finned, tier === 3 ? 1.4 : 2.1);
    finRow(out, tier, blades, normals(blades, hand), 26.1, -0.5);
  }
  if (tier > 0)
    for (const [x, z] of posts) beam(out, 'cladding', [x, -0.5, z], [x, LOW, z], 1.1, 1.1, grey);
}

/** The tall lobby under the shaft and the glass hall between tower and mall. */
function lobby(out, tier) {
  const h = 29.6;
  for (const side of SIDES) {
    const P = (u, y, d = 0) => flat(side, u, y, h + d);
    patch(out, 'podium', [P(-h, 0), P(h, 0), P(h, SOFFIT), P(-h, SOFFIT)], lobbyPane, side.out);
    if (tier < 2) continue;
    const count = tier === 3 ? 20 : 12;
    for (let k = 0; k <= count; k++) {
      const u = -h + (2 * h * k) / count;
      beam(out, 'trim', P(u, 0, 0.2), P(u, SOFFIT, 0.2), 0.24, 0.4, bronze);
    }
    for (const y of [5.2, 10.4, 15.6]) patch(out, 'trim', [P(-h, y, 0.04), P(h, y, 0.04), P(h, y + 0.2, 0.04), P(-h, y + 0.2, 0.04)], bronze, side.out);
    // The lit columns beside the corners.
    for (const u of [-25.2, 25.2]) patch(out, 'trim', [P(u - 0.35, 0.3, 0.04), P(u + 0.35, 0.3, 0.04), P(u + 0.35, SOFFIT - 0.2, 0.04), P(u - 0.35, SOFFIT - 0.2, 0.04)], lit, side.out);
  }
  const [x, z0, z1, top] = [21, -29, -34.8, 28.9];
  const N = [0, 0, -1];
  patch(out, 'podium', [[-x, 0, z1], [x, 0, z1], [x, 27.4, z1], [-x, 27.4, z1]], lobbyPane, N);
  patch(out, 'cladding', [[-x, 27.4, z1], [x, 27.4, z1], [x, top, z1], [-x, top, z1]], white, N);
  for (const s of [-1, 1]) {
    patch(out, 'podium', [[s * x, 0, z0], [s * x, 0, z1], [s * x, 27.4, z1], [s * x, 27.4, z0]], lobbyPane, [s, 0, 0]);
    patch(out, 'cladding', [[s * x, 27.4, z0], [s * x, 27.4, z1], [s * x, top, z1], [s * x, top, z0]], white, [s, 0, 0]);
  }
  patch(out, 'cladding', [[-x, top, z0], [x, top, z0], [x, top, z1], [-x, top, z1]], white, UP);
  if (tier > 1)
    for (let k = 0; k <= 12; k++) {
      const u = -x + (2 * x * k) / 12;
      beam(out, 'trim', [u, 0, z1 - 0.1], [u, 27.4, z1 - 0.1], 0.2, 0.3, bronze);
    }
}

function canopy(out, tier) {
  const y = 6.2;
  const ring = gallery;
  const area = ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - z * ring[(i + 1) % ring.length][0], 0);
  const hand = area > 0 ? 1 : -1;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    patch(out, 'trim', [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 0.35, b[1]], [a[0], y + 0.35, a[1]]], white, [hand * (b[1] - a[1]), 0, -hand * (b[0] - a[0])]);
  });
  cap(out, 'trim', ring, y + 0.35, white);
  cap(out, 'trim', ring, y, grey, DOWN);
  for (const [x, z] of [
    [33, 34.5],
    [33, 46],
    [40.5, 53],
    [51.5, 34],
    [54.5, 44],
  ]) {
    beam(out, 'trim', [x, FOOT, z], [x, y, z], 0.4, 0.4, white);
    if (tier > 1) beam(out, 'trim', [x, y + 0.35, z], [x + 1.4, y + 3.3, z - 0.8], 0.16, 0.4, white);
  }
}

function build(out, tier) {
  const podium = [
    [30.5, -34.9],
    [30.6, 27.2],
    [23.4, 34.9],
    [-30.6, 34.7],
    [-30.5, -34.9],
  ];
  plinth(out, podium, 0);
  plinth(out, [[-19.6, 34.6], ...smooth(drumPlan.slice(2, -2), tier < 2 ? 14 : 5), [16.2, 34.7]], 0);
  for (const { glazed, finned } of wings) plinth(out, [...glazed, ...finned.slice(1)], 0);
  lobby(out, tier);
  drum(out, tier);
  wing(out, tier, wings[0], -1);
  wing(out, tier, wings[1], 1);
  if (tier) canopy(out, tier);
  shaft(out, tier);
  skyGardens(out, tier);
  crown(out, tier);
}
const level = (tier, options) =>
  layered(
    outward((out) => build(out, tier), { grade: FOOT, ...options }),
    { over: ['footing', 'podium', 'cladding', 'shaft', 'crown', 'trim'], grade: FOOT },
  );
export const buildSkyline = level(0, { maxTriangles: 1000, dropUnseen: true });
export const buildDistrict = level(1, { maxTriangles: 4000, dropUnseen: true });
export const buildStreet = level(2, { maxTriangles: 16000 });
export const buildCloseup = level(3, {});
