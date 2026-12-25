/**
 * Si-o-se-pol: thirty-three water arches of brick on stone piers, a paved way, and a deep arcade on
 * each side of it with three tall niches to a bay.
 *
 * Proportions come from open photographs of both faces (reference-rights/open-review.md), the plan
 * from the open map. X runs south along the bridge. +Z is the upstream side, whose piers end in
 * stone noses under brick half cones; the downstream side is flat. Round stair turrets stand at the
 * same places as in the photographs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { bankSlope, bridgeLength, bridgeWidth, camber, deckEnds, pierDepths } from './plan.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'brick_flemish', roughness: 0.91 },
  dressed: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.92 },
  decking: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.89 },
  cornice: { slot: 'trim', graph: 'brick_stack', roughness: 0.9 },
};
const brick = rgb('c19c70');
const trimBrick = rgb('ab8660');
/** Brick that stands in the shade of a niche or under an arch. */
const shaded = rgb('a47b50');
const doorway = rgb('4d3b2a');
const stony = rgb('c2b294');
const pavers = rgb('c6b49a');
/** The niches and the brick between them, run together for the farthest view. */
const niches = rgb('9c7750');

const bays = 33;
const halfX = bridgeLength / 2;
const halfZ = bridgeWidth / 2;
const bay = bridgeLength / bays;
const at = (index) => -halfX + index * bay;

// Heights over the paved way.
const spring = -3.5;
const crown = -1.2;
const course = -0.14;
const floor = 0.14;
const nicheSpring = 1.5;
const nicheCrown = 3.1;
const wallTop = 4.2;
// Half widths of the water arch and of a niche.
const clear = 2.49;
const niche = 1.2;
// Across the bridge, measured from the middle.
const curb = 4.4;
const inner = 4.7;
const middle = (inner + halfZ) / 2;
const spine = 0.22;

const levels = [
  { arch: 2, niche: 0, nose: 0, turret: 3 },
  { arch: 4, niche: 2, nose: 2, turret: 6 },
  { arch: 8, niche: 4, nose: 6, turret: 10, inside: true, soffits: true },
  { arch: 14, niche: 8, nose: 10, turret: 16, inside: true, soffits: true, fine: true },
];

/** The deck bends only at these bay lines, so that long and short pieces lie in the same planes. */
const bends = [0, 1, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 32, 33];
const level = (x) => {
  const t = (x + halfX) / bridgeLength;
  return deckEnds[0] + (deckEnds[1] - deckEnds[0]) * t + camber * Math.sin(Math.PI * t);
};
const heights = bends.map((index) => level(at(index)));
function deck(x) {
  const index = (x + halfX) / bay;
  let i = 1;
  while (i < bends.length - 1 && index > bends[i]) i++;
  const t = (index - bends[i - 1]) / (bends[i] - bends[i - 1]);
  return heights[i - 1] + (heights[i] - heights[i - 1]) * t;
}
/** The first and the last bay turn to meet the slope of their bank. */
function crossfall(x, z) {
  const near = Math.max(0, 1 - (halfX - Math.abs(x)) / bay);
  return z * bankSlope[x < 0 ? 0 : 1] * near;
}
const p = (x, y, z) => [x, deck(x) + crossfall(x, z) + y, z];

/** A flat face that looks along `normal`, whichever way its corners were listed. */
function face(out, slot, points, normal, tint) {
  const [a, b, c] = points;
  const u = b.map((value, i) => value - a[i]);
  const v = c.map((value, i) => value - a[i]);
  const turn =
    (u[1] * v[2] - u[2] * v[1]) * normal[0] +
    (u[2] * v[0] - u[0] * v[2]) * normal[1] +
    (u[0] * v[1] - u[1] * v[0]) * normal[2];
  quad(out, slot, turn < 0 ? [...points].reverse() : points, normal, tint);
}
/** Upright face along the bridge at `z`, its lower and upper edge given at both ends. */
const wall = (out, slot, x0, x1, [a, b], [c, d], z, way, tint) =>
  face(out, slot, [p(x0, a, z), p(x1, b, z), p(x1, d, z), p(x0, c, z)], [0, 0, way], tint);
/** Face across the bridge between `z0` and `z1`, following an arch or a floor. */
const across = (out, slot, x0, y0, x1, y1, z0, z1, normal, tint) =>
  face(out, slot, [p(x0, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y0, z1)], normal, tint);

/** The low pointed arch of the bridge: upright at its foot, with a soft point at the crown. */
function arc(t, rise) {
  const s = Math.min(1, Math.abs(t));
  return rise * (0.8 * Math.sqrt(1 - s * s) + 0.2 * (1 - s));
}

function longParts(out, tier) {
  const cuts = tier ? bends : [0, 1, 5, 9, 13, 17, 21, 25, 29, 32, 33];
  for (let i = 1; i < cuts.length; i++) {
    const [x0, x1] = [at(cuts[i - 1]), at(cuts[i])];
    const long = (slot, y, z0, z1, tint) => across(out, slot, x0, y, x1, y, z0, z1, [0, 1, 0], tint);
    long('decking', 0, -curb, curb, pavers);
    for (const side of [-1, 1]) {
      const face0 = side * halfZ;
      long('decking', floor, side * curb, side * (tier ? halfZ : inner), stony);
      long('cornice', wallTop, side * inner, face0, trimBrick);
      if (!levels[tier].inside)
        wall(out, 'masonry', x0, x1, [floor, floor], [wallTop, wallTop], side * inner, -side, brick);
      if (!tier) {
        wall(out, 'masonry', x0, x1, [course, course], [2.8, 2.8], face0, side, niches);
        wall(out, 'masonry', x0, x1, [2.8, 2.8], [wallTop, wallTop], face0, side, brick);
        continue;
      }
      wall(out, 'decking', x0, x1, [0, 0], [floor, floor], side * curb, -side, stony);
      // A flat band closes the top of the wall and another one runs under the niches.
      wall(out, 'cornice', x0, x1, [wallTop - 0.3, wallTop - 0.3], [wallTop, wallTop], face0, side, trimBrick);
      wall(out, 'cornice', x0, x1, [course, course], [floor, floor], face0, side, trimBrick);
      wall(out, 'masonry', x0, x1, [floor, floor], [wallTop - 0.3, wallTop - 0.3], side * (middle + spine), side, shaded);
      if (levels[tier].inside)
        wall(out, 'masonry', x0, x1, [floor, floor], [wallTop - 0.3, wallTop - 0.3], side * (middle - spine), -side, shaded);
    }
  }
}

/** One side of the arcade over one bay: three niches between upright strips of brick. */
function arcade(out, number, side, outside, options) {
  const z = side * (outside ? halfZ : inner);
  const back = side * (outside ? middle + spine : middle - spine);
  const way = outside ? side : -side;
  const top = outside ? wallTop - 0.3 : wallTop;
  const cell = bay / 3;
  const n = options.niche;
  for (let k = 0; k < 3; k++) {
    const x0 = at(number) + k * cell;
    const middleX = x0 + cell / 2;
    const a = middleX - niche;
    const b = middleX + niche;
    // The strip between this niche and the next is one face, as is the half strip at the ends.
    if (!k) wall(out, 'masonry', x0, a, [floor, floor], [top, top], z, way, brick);
    wall(out, 'masonry', b, k < 2 ? b + cell - 2 * niche : x0 + cell, [floor, floor], [top, top], z, way, brick);
    for (const [x, look] of [
      [a, 1],
      [b, -1],
    ]) {
      face(out, 'masonry', [p(x, floor, z), p(x, floor, back), p(x, nicheSpring, back), p(x, nicheSpring, z)], [look, 0, 0], brick);
      if (options.fine && outside) {
        const [z0, z1] = [z - way * 0.35, z - way * 0.8].sort((l, r) => l - r);
        const d = x + look * 0.03;
        face(out, 'masonry', [p(d, floor, z0), p(d, floor, z1), p(d, 1.9 - 0.45, z1), p(d, 1.9 - 0.45, z0)], [look, 0, 0], doorway);
      }
    }
    for (let i = 0; i < n; i++) {
      const [t0, t1] = [(2 * i) / n - 1, (2 * (i + 1)) / n - 1];
      const [u0, u1] = [middleX + t0 * niche, middleX + t1 * niche];
      const y0 = nicheSpring + arc(t0, nicheCrown - nicheSpring);
      const y1 = nicheSpring + arc(t1, nicheCrown - nicheSpring);
      wall(out, 'masonry', u0, u1, [y0, y1], [top, top], z, way, brick);
      if (options.soffits) across(out, 'masonry', u0, y0, u1, y1, z, back, [0, -1, 0], trimBrick);
    }
    if (options.fine && outside) {
      // The raised frame round each niche.
      const edge = x0 + cell;
      const w = 0.13;
      if (k < 2 || number < bays - 1) {
        const f = z + way * 0.07;
        wall(out, 'cornice', edge - w, edge + w, [floor, floor], [top, top], f, way, trimBrick);
        for (const s of [-1, 1])
          face(out, 'cornice', [p(edge + s * w, floor, z), p(edge + s * w, floor, f), p(edge + s * w, top, f), p(edge + s * w, top, z)], [s, 0, 0], trimBrick);
      }
    }
  }
}

/** The two outer faces of a pier: stone below, brick above. */
function pier(out, number, options) {
  const half = bay / 2 - clear;
  const foot = pierDepths[number];
  const [a, x, b] = [at(number) - (number ? half : 0), at(number), at(number) + (number < bays ? half : 0)];
  // The deck may bend over a pier, so the near levels draw it in two halves.
  const parts = options.inside && number && number < bays ? [[a, x], [x, b]] : [[a, b]];
  for (const side of [-1, 1])
    for (const [from, to] of parts) {
      wall(out, 'dressed', from, to, [foot, foot], [spring, spring], side * halfZ, side, stony);
      wall(out, 'masonry', from, to, [spring, spring], [course, course], side * halfZ, side, brick);
    }
}

function waterArch(out, number, options, tier) {
  const x = at(number + 0.5);
  const n = options.arch;
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [(2 * i) / n - 1, (2 * (i + 1)) / n - 1];
    const [u0, u1] = [x + t0 * clear, x + t1 * clear];
    const y0 = spring + arc(t0, crown - spring);
    const y1 = spring + arc(t1, crown - spring);
    across(out, 'masonry', u0, y0, u1, y1, -halfZ, halfZ, [0, -1, 0], shaded);
    for (const side of [-1, 1]) {
      const z = side * halfZ;
      if (!options.fine) {
        wall(out, 'masonry', u0, u1, [y0, y1], [course, course], z, side, brick);
        continue;
      }
      const band = 0.34;
      wall(out, 'cornice', u0, u1, [y0, y1], [y0 + band, y1 + band], z, side, trimBrick);
      wall(out, 'masonry', u0, u1, [y0 + band, y1 + band], [course, course], z, side, brick);
    }
  }
  if (!tier) return;
  for (const [edge, look, foot] of [
    [x - clear, 1, pierDepths[number]],
    [x + clear, -1, pierDepths[number + 1]],
  ])
    face(out, 'dressed', [p(edge, foot, -halfZ), p(edge, foot, halfZ), p(edge, spring, halfZ), p(edge, spring, -halfZ)], [look, 0, 0], stony);
}

/** Half round of `n` sides against the wall at `z`: a nose with its cone, or a turret. */
function halfRound(out, x, z, side, radius, n, y0, y1, slot, tint, tip, tipTint) {
  const point = (i, r, y) => {
    const angle = (Math.PI * i) / n;
    const [dx, dz] = [-Math.cos(angle) * r, Math.sin(angle) * r * side];
    return p(x + dx, y, z + dz);
  };
  for (let i = 0; i < n; i++) {
    const mid = (Math.PI * (i + 0.5)) / n;
    const normal = [-Math.cos(mid), 0, Math.sin(mid) * side];
    face(out, slot, [point(i, radius, y0), point(i + 1, radius, y0), point(i + 1, radius, y1), point(i, radius, y1)], normal, tint);
    // The cone leans back on the wall; a turret's lid is a cone without height.
    const [a, b, c] = [point(i, radius, y1), point(i + 1, radius, y1), p(x, tip, z)];
    const up = tip > y1 ? [normal[0] * 0.65, 0.76, normal[2] * 0.65] : [0, 1, 0];
    const u = b.map((value, k) => value - a[k]);
    const v = c.map((value, k) => value - a[k]);
    const turn = (u[1] * v[2] - u[2] * v[1]) * up[0] + (u[2] * v[0] - u[0] * v[2]) * up[1] + (u[0] * v[1] - u[1] * v[0]) * up[2];
    out.addTriangle(tip > y1 ? 'masonry' : slot, 'palette:#ffffff', turn < 0 ? [a, c, b] : [a, b, c], up, turn < 0 ? [[a[0], a[2]], [c[0], c[2]], [b[0], b[2]]] : [[a[0], a[2]], [b[0], b[2]], [c[0], c[2]]], tipTint);
  }
}

function roundParts(out, options) {
  // Upstream noses on the piers between the arches.
  for (let i = 1; i < bays && options.nose; i++) {
    if (i === 30 || i === 16 || i === 17) continue;
    halfRound(out, at(i), halfZ, 1, 1.6, options.nose, pierDepths[i], spring, 'dressed', stony, -1.75, trimBrick);
  }
  // Stair turrets: after the third arch from the south on both faces, two round the middle bay
  // upstream, and two at the north end downstream.
  for (const [index, side, radius] of [
    [30, 1, 1.4],
    [16, 1, 1.4],
    [17, 1, 1.4],
    [30, -1, 1.4],
    [1, -1, 1.4],
    [0.16, -1, 1.4],
  ]) {
    const foot = pierDepths[Math.round(index)];
    halfRound(out, at(index), side * halfZ, side, radius, options.turret, foot, wallTop + 0.15, 'dressed', stony, wallTop + 0.15, stony);
  }
}

/** The ends of the arcades and the short walls under the first and the last arch. */
function ends(out) {
  for (const [x, look, foot] of [
    [-halfX, -1, pierDepths[0]],
    [halfX, 1, pierDepths[bays]],
  ]) {
    const upright = (slot, y0, y1, z0, z1, tint) =>
      face(out, slot, [p(x, y0, z0), p(x, y0, z1), p(x, y1, z1), p(x, y1, z0)], [look, 0, 0], tint);
    upright('dressed', foot, 0, -halfZ, halfZ, stony);
    for (const side of [-1, 1]) {
      upright('decking', 0, floor, side * curb, side * halfZ, stony);
      upright('masonry', floor, wallTop, side * inner, side * halfZ, brick);
    }
  }
}

function build(out, tier) {
  const options = levels[tier];
  for (let i = 0; i <= bays; i++) pier(out, i, options);
  for (let i = 0; i < bays; i++) {
    waterArch(out, i, options, tier);
    if (!options.niche) continue;
    for (const side of [-1, 1]) {
      arcade(out, i, side, true, options);
      if (options.inside) arcade(out, i, side, false, options);
    }
  }
  longParts(out, tier);
  roundParts(out, options);
  ends(out);
}

const drawn = (tier, maxTriangles, more = {}) =>
  layered(outward((out) => build(out, tier), { grade: -10, maxTriangles, ...more }), {
    over: ['masonry', 'decking', 'cornice', 'dressed'],
    maxTriangles,
  });

export const buildSkyline = drawn(0, 1000);
export const buildDistrict = drawn(1, 4000);
export const buildStreet = drawn(2, 16000, { dropUnseen: true });
export const buildCloseup = drawn(3, 64000);
