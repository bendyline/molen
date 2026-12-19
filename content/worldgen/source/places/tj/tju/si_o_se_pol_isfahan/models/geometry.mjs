import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { bankSlope, bridgeLength, bridgeWidth, camber, deckEnds, pierDepths } from './plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'brick_flemish', roughness: 0.91 },
  dressed: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.92 },
  decking: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.89 },
  cornice: { slot: 'trim', graph: 'brick_stack', roughness: 0.9 },
};
const mainBrick = rgb('bf986a');
const trimBrick = rgb('a78159');
const stony = rgb('b8a587');
const darker = rgb('a9987d');
const pavers = rgb('c6b49a');
const halfX = bridgeLength / 2;
const halfZ = bridgeWidth / 2;
const bay = bridgeLength / 33;
const clear = 2.81;
const deck = (x) => {
  const t = (x + halfX) / bridgeLength;
  return deckEnds[0] + (deckEnds[1] - deckEnds[0]) * t + camber * Math.sin(Math.PI * t);
};
const endTransition = 8;
function crossfall(x, z) {
  const atEnd = Math.max(0, 1 - (halfX - Math.abs(x)) / endTransition);
  return z * bankSlope[x < 0 ? 0 : 1] * atEnd;
}

function p(x, y, z) {
  return [x, deck(x) + crossfall(x, z) + y, z];
}
function board(out, slot, x0, x1, y0, y1, z0, z1, tint, ends = [true, true]) {
  const a = p(x0, y0, z0),
    b = p(x1, y0, z0),
    c = p(x1, y0, z1),
    d = p(x0, y0, z1);
  const e = p(x0, y1, z0),
    f = p(x1, y1, z0),
    g = p(x1, y1, z1),
    h = p(x0, y1, z1);
  for (const [points, n] of [
    [
      [e, h, g, f],
      [0, 1, 0],
    ],
    [
      [a, b, c, d],
      [0, -1, 0],
    ],
    [
      [d, c, g, h],
      [0, 0, 1],
    ],
    [
      [b, a, e, f],
      [0, 0, -1],
    ],
  ])
    quad(out, slot, points, n, tint);
  if (ends[0]) quad(out, slot, [a, d, h, e], [-1, 0, 0], tint);
  if (ends[1]) quad(out, slot, [c, b, f, g], [1, 0, 0], tint);
}
function slices(tier) {
  return tier
    ? [-halfX, -halfX + endTransition, -106, -72, -36, 0, 36, 72, 106, halfX - endTransition, halfX]
    : [-halfX, -halfX + endTransition, 0, halfX - endTransition, halfX];
}
function longBoard(out, tier, slot, y0, y1, z0, z1, tint) {
  const cuts = slices(tier);
  for (let i = 1; i < cuts.length; i++)
    board(out, slot, cuts[i - 1], cuts[i], y0, y1, z0, z1, tint, [i === 1, i === cuts.length - 1]);
}
function longSurface(out, tier, slot, y0, y1, z, side, tint) {
  const cuts = slices(tier);
  for (let i = 1; i < cuts.length; i++)
    surface(out, slot, cuts[i - 1], cuts[i], y0, y0, y1, z, side, tint);
}
function surface(out, slot, x1, x2, y1, y2, max, z, side, tint) {
  const top = Array.isArray(max) ? max : [max, max];
  quad(
    out,
    slot,
    [p(x1, y1, z), p(x2, y2, z), p(x2, top[1], z), p(x1, top[0], z)],
    [0, 0, side],
    tint,
  );
}
function profile(x, rise, width) {
  // The two circular segments have offset centres and share a pointed crown.
  const offset = (rise * rise - width * width) / (2 * width);
  return Math.sqrt(
    Math.max(
      0,
      (width + offset) * (width + offset) - (Math.abs(x) + offset) * (Math.abs(x) + offset),
    ),
  );
}
function span(out, bayCenter, tier, number) {
  const n = [4, 6, 10][tier];
  for (let i = 0; i < n; i++) {
    const a = clear * ((2 * i) / n - 1),
      b = clear * ((2 * (i + 1)) / n - 1),
      x1 = bayCenter + a,
      x2 = bayCenter + b;
    const y1 = -4.52 + profile(a, 3.88, clear),
      y2 = -4.52 + profile(b, 3.88, clear);
    if (tier)
      quad(
        out,
        'masonry',
        [p(x1, y1, -halfZ), p(x2, y2, -halfZ), p(x2, y2, halfZ), p(x1, y1, halfZ)],
        [0, -1, 0],
        trimBrick,
      );
    for (const side of [-1, 1]) {
      const z = side * halfZ;
      if (tier === 2) {
        surface(out, 'cornice', x1, x2, y1, y2, [y1 + 0.27, y2 + 0.27], z, side, trimBrick);
        surface(out, 'masonry', x1, x2, y1 + 0.27, y2 + 0.27, -0.36, z, side, mainBrick);
      } else surface(out, 'masonry', x1, x2, y1, y2, -0.36, z, side, mainBrick);
    }
  }
  const x0 = bayCenter - bay / 2,
    x1 = bayCenter - clear,
    x2 = bayCenter + clear,
    x3 = bayCenter + bay / 2;
  for (const [a, b, bottom] of [
    [x0, x1, pierDepths[number]],
    [x2, x3, pierDepths[number + 1]],
  ]) {
    if (tier === 2) {
      board(out, 'dressed', a, b, bottom, -4.56, -halfZ, halfZ, number % 2 ? stony : darker);
      board(out, 'masonry', a, b, -4.56, -0.36, -halfZ, halfZ, mainBrick, [false, false]);
    } else
      for (const side of [-1, 1]) {
        const z = side * halfZ;
        surface(out, 'dressed', a, b, bottom, bottom, tier ? -4.56 : -0.36, z, side, stony);
        if (tier) surface(out, 'masonry', a, b, -4.56, -4.56, -0.36, z, side, mainBrick);
      }
  }
}
function upperOpening(out, center, width, side, tier) {
  const n = tier === 2 ? 6 : 2;
  const half = width * 0.5;
  const wall = side * (halfZ - 0.13);
  const inner = side * (halfZ - 0.77);
  const rise = Math.max(half + 0.09, 1.04);
  for (let i = 0; i < n; i++) {
    const a = half * ((2 * i) / n - 1),
      b = half * ((2 * (i + 1)) / n - 1),
      x1 = center + a,
      x2 = center + b;
    const y1 = 1.46 + profile(a, rise, half),
      y2 = 1.46 + profile(b, rise, half);
    surface(out, 'masonry', x1, x2, y1, y2, 3.34, wall, side, mainBrick);
    if (tier === 2) {
      surface(out, 'masonry', x1, x2, y1, y2, 3.34, inner, -side, mainBrick);
      quad(
        out,
        'cornice',
        [p(x1, y1, wall), p(x2, y2, wall), p(x2, y2, inner), p(x1, y1, inner)],
        [0, -1, 0],
        trimBrick,
      );
    }
  }
}
function arcade(out, tier) {
  for (const side of [-1, 1]) {
    const inner = side * (halfZ - 2.13),
      outer = side * halfZ;
    const near = Math.min(inner, outer),
      far = Math.max(inner, outer);
    longBoard(out, tier, 'cornice', 3.33, 3.55, near, far, trimBrick);
    if (!tier) {
      longSurface(out, tier, 'masonry', 0.15, 3.33, outer, side, mainBrick);
      continue;
    }
    for (let i = 0; i < 33; i++) {
      const x = -halfX + i * bay;
      const lo = side * (halfZ - 0.77),
        hi = side * (halfZ - 0.13);
      const z0 = Math.min(lo, hi),
        z1 = Math.max(lo, hi);
      for (const [from, to, width] of [
        [0, 2.55, 1.36],
        [2.55, 5.72, 1.86],
        [5.72, bay, 1.86],
      ]) {
        const mid = x + (from + to) / 2;
        upperOpening(out, mid, width, side, tier);
        const wallParts = [
          [x + from, mid - width / 2],
          [mid + width / 2, x + to],
        ];
        for (const [a, b] of wallParts) {
          if (tier === 2)
            board(out, 'masonry', a, b, 0.14, 3.34, z0, z1, mainBrick, [false, false]);
          else surface(out, 'masonry', a, b, 0.14, 0.14, 3.34, hi, side, mainBrick);
        }
      }
    }
  }
}
function walkways(out, tier) {
  longBoard(out, tier, 'decking', -0.39, 0, -halfZ, halfZ, pavers);
  for (const side of [-1, 1]) {
    const a = side * 4.31,
      b = side * halfZ;
    if (tier) longBoard(out, tier, 'decking', -0.03, 0.14, Math.min(a, b), Math.max(a, b), stony);
    const z = side * halfZ;
    longSurface(out, tier, 'cornice', -0.52, -0.32, z, side, trimBrick);
    if (tier) {
      const w = side * (halfZ - 0.21);
      longBoard(out, tier, 'cornice', 0.12, 0.7, Math.min(z, w), Math.max(z, w), mainBrick);
      if (tier === 2) longSurface(out, tier, 'cornice', 0.7, 0.83, z, side, trimBrick);
    }
  }
}
function build(out, tier) {
  for (let i = 0; i < 33; i++) span(out, -halfX + bay * (i + 0.5), tier, i);
  arcade(out, tier);
  walkways(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -9, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -9, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -9, maxTriangles: 16000, dropUnseen: true });
export const buildCloseup = buildStreet;
