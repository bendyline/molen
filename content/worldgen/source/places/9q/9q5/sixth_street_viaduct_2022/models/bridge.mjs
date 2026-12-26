/** Civil alignment, curved deck, concrete tied arches and three public approach ramps. */
import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { alignment } from './alignment.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const concrete = rgb('cdc8bc');
const pier = rgb('beb8ab');
const soffit = rgb('a29d93');
const joint = rgb('3b3a38');
const travel = rgb('848681');
const white = rgb('d9dbd2');
const silver = rgb('879294');
const yellow = rgb('d6b567');
const cant = Math.tan((9 * Math.PI) / 180);
const deckHalf = 15.24;
const ribOffset = 13.32;
const ribWidth = 3;
/** Depth of the deck's edge beams. */
const edgeBeam = 1.95;

function evaluate(points, x) {
  let next = points.findIndex(([station]) => station >= x);
  if (next <= 0) next = next < 0 ? points.length - 1 : 1;
  const [a, u] = points[next - 1],
    [b, v] = points[next];
  return u + ((v - u) * (x - a)) / (b - a);
}

export function deckPoint(x, offset = 0, lift = 0) {
  const z = evaluate(alignment.points, x);
  const direction = evaluate(alignment.points, x + 0.6) - evaluate(alignment.points, x - 0.6);
  const slope = direction / 1.2;
  const normal = offset / Math.hypot(1, slope);
  return [
    x - normal * slope,
    evaluate(alignment.profile, x) - alignment.elevation + lift,
    z + normal,
  ];
}

export function deckWidth(x) {
  const t = Math.max(0, Math.min(1, (x - alignment.start) / (alignment.abutment - alignment.start)));
  return 11.65 + (deckHalf - 11.65) * t;
}

const sample = (start, end, count) =>
  Array.from({ length: count + 1 }, (_, i) => start + ((end - start) * i) / count);
const stations = [alignment.start, -319, alignment.abutment, ...alignment.archStations];
function pointsFor(detail) {
  const intervals = [1, 2, 6][detail];
  return stations
    .slice(1)
    .flatMap((end, i) => sample(stations[i], end, intervals).slice(0, -1))
    .concat(stations.at(-1));
}

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points), color);
}

/** The same face, turned so that its front looks along `away`. */
function facing(out, slot, points, color, away) {
  const turned = normalFor(...points).reduce((sum, v, i) => sum + v * away[i], 0) < 0;
  face(out, slot, turned ? [...points].reverse() : points, color);
}

/** Posts of the open fence, as thin upright plates. */
function fencePosts(out) {
  for (let x = alignment.start + 4; x < alignment.end - 2; x += 8.6) {
    for (const side of [-1, 1]) {
      const edge = side * (deckWidth(x) - 0.24);
      const plate = [
        deckPoint(x - 0.05, edge, 0.01),
        deckPoint(x + 0.05, edge, 0.01),
        deckPoint(x + 0.05, edge, 1.0),
        deckPoint(x - 0.05, edge, 1.0),
      ];
      facing(out, 'trim', plate, silver, [0, 0, side]);
    }
  }
}

/** Edge beams, raised soffit and the closely set cross beams between them. */
function underside(out, a, b) {
  const inner = 11.5;
  const high = -1.1;
  const strip = (from, to, y0, y1, color, away = [0, -1, 0]) =>
    facing(
      out,
      'concrete',
      [deckPoint(a, from, y0), deckPoint(b, from, y0), deckPoint(b, to, y1), deckPoint(a, to, y1)],
      color,
      away,
    );
  strip(-inner, inner, high, high, soffit);
  for (const side of [-1, 1]) {
    strip(side * inner, side * deckHalf, -edgeBeam, -edgeBeam, concrete);
    strip(side * inner, side * inner, -edgeBeam, high, soffit, [0, 0, -side]);
  }
  const count = Math.round((b - a) / 4.4);
  for (let i = 0; i < count; i++) {
    const x = a + ((b - a) * (i + 0.5)) / count;
    const rib = (dx, y) => [deckPoint(x + dx, -inner, y), deckPoint(x + dx, inner, y)];
    const [p, q] = rib(-0.2, high);
    const [r, s] = rib(-0.2, -1.8);
    const [u, v] = rib(0.2, -1.8);
    const [w, k] = rib(0.2, high);
    facing(out, 'concrete', [p, q, s, r], concrete, [-1, 0, 0]);
    facing(out, 'concrete', [r, s, v, u], concrete, [0, -1, 0]);
    facing(out, 'concrete', [u, v, k, w], concrete, [1, 0, 0]);
  }
}

function deck(out, detail) {
  const points = pointsFor(detail);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    const upper = [
      deckPoint(a, -deckWidth(a)),
      deckPoint(a, deckWidth(a)),
      deckPoint(b, deckWidth(b)),
      deckPoint(b, -deckWidth(b)),
    ];
    // West of the abutment the ramp is filled down to the ground.
    const filled = b < alignment.abutment + 1;
    const under = (y) => (filled ? alignment.fillBase - alignment.elevation : y - edgeBeam);
    const lower = upper.map(([x, y, z]) => [x, under(y), z]);
    face(out, 'concrete', upper, concrete);
    face(out, 'concrete', [lower[0], upper[0], upper[3], lower[3]], concrete);
    face(out, 'concrete', [lower[2], upper[2], upper[1], lower[1]], concrete);
    if (filled) {
      if (b > alignment.abutment - 1)
        facing(out, 'concrete', [lower[2], lower[3], upper[3], upper[2]], pier, [1, 0, 0]);
    } else if (detail < 2) face(out, 'concrete', [...lower].reverse(), soffit);
    else underside(out, a, b);
    if (!detail) continue;
    const panel = [
      deckPoint(a, -8.44, 0.02),
      deckPoint(a, 8.44, 0.02),
      deckPoint(b, 8.44, 0.02),
      deckPoint(b, -8.44, 0.02),
    ];
    face(out, 'deck', panel, travel);
    for (const side of [-1, 1]) {
      const aWidth = side * (deckWidth(a) - 0.21),
        bWidth = side * (deckWidth(b) - 0.21);
      // Two rails of the open fence; `outward` gives them their backs.
      for (const [low, high] of detail === 2 ? [[0.98, 1.14], [0.5, 0.6]] : [[0.5, 1.12]]) {
        const rail = [
          deckPoint(a, aWidth, low),
          deckPoint(a, aWidth, high),
          deckPoint(b, bWidth, high),
          deckPoint(b, bWidth, low),
        ];
        facing(out, 'trim', rail, silver, [0, 0, side]);
      }
      if (detail === 2) {
        face(
          out,
          'concrete',
          [
            deckPoint(a, side * 8.6, 0.03),
            deckPoint(a, side * 8.6, 0.74),
            deckPoint(b, side * 8.6, 0.74),
            deckPoint(b, side * 8.6, 0.03),
          ],
          concrete,
        );
      }
    }
  }
  for (const [x, sign] of [
    [alignment.start, -1],
    [alignment.end, 1],
  ]) {
    const a = deckPoint(x, sign * deckWidth(x)),
      b = deckPoint(x, -sign * deckWidth(x));
    const low = (y) => (sign < 0 ? alignment.fillBase - alignment.elevation : y - edgeBeam);
    const closed = [a, b, [b[0], low(b[1]), b[2]], [a[0], low(a[1]), a[2]]];
    facing(out, 'concrete', closed, concrete, [sign, 0, 0]);
  }
  if (detail < 2) return;
  fencePosts(out);
  for (const [offset, tint] of [
    [-3.85, white],
    [0, yellow],
    [3.85, white],
  ]) {
    const interval = offset === 0 ? 12 : 13.1;
    for (let x = alignment.start + 0.9; x < alignment.end - 5; x += interval) {
      const end = Math.min(x + (offset === 0 ? interval : 3.45), alignment.end);
      face(
        out,
        'trim',
        [
          deckPoint(x, offset - 0.075, 0.031),
          deckPoint(x, offset + 0.075, 0.031),
          deckPoint(end, offset + 0.075, 0.031),
          deckPoint(end, offset - 0.075, 0.031),
        ],
        tint,
      );
    }
  }
}

/**
 * Outline of a leg below the deck: pairs of the upper and the lower edge of the rib, as distance
 * from the pier and height over the deck, read from a photograph of the river span. Where the upper
 * edge is at the pier, the legs of two neighboring arches have joined to one column.
 */
const leg = [
  [[0, -13.2], [2.3, -13.2]],
  [[0, -12.2], [2.8, -12.2]],
  [[0, -9.6], [4.4, -9.6]],
  [[0, -6.6], [7.3, -6.7]],
  [[4.9, -5.3], [10.8, -4.6]],
  [[9.7, -2.6], [15.4, -2.3]],
];
/** Distance from the pier at which the middle of the rib passes the deck, by the arch's rise. */
const springing = (rise) => 26 - rise * 0.93;

function legPairs(rise, station, gap, detail) {
  const spread = springing(rise) / springing(9.144);
  const deep = (gap - evaluate(alignment.profile, station)) / leg[0][0][1];
  const pairs = leg.map(([upper, lower]) => [
    [upper[0] * spread, upper[1] * deep],
    [2.3 + (lower[0] - 2.3) * spread, lower[1] * deep],
  ]);
  // Over high ground the legs are squeezed; pairs that would rise above the foot of the arch go.
  const kept = pairs.filter(([, lower]) => lower[1] < -1.7);
  return [[pairs[0]], [pairs[0], pairs[3]], kept][detail];
}

/** From afar the legs run on into the ground without joints. */
const buried = (index) => Math.min(...alignment.piers[index].feet, alignment.elevation - 3.6);

/** Pairs of upper and lower edge from one pier to the next, as station and height over the deck. */
function ribPairs(i, detail) {
  const [west, east] = alignment.archStations.slice(i, i + 2);
  const rise = alignment.archRises[i];
  const last = !alignment.piers[i + 1];
  const from = west + springing(rise);
  const to = east - (last ? 1.9 : springing(rise));
  const half = (to - from) / 2;
  const crown = rise + 1.05;
  const count = [3, 6, 14][detail];
  const arch = sample(-1, 1, count).map((u) => {
    const slope = (-2 * crown * u) / half;
    const length = Math.hypot(1, slope);
    const thick = (2.1 + 1.1 * u * u) / 2;
    const [x, h] = [from + half * (u + 1), crown * (1 - u * u)];
    return [
      [x - (slope / length) * thick, h + thick / length],
      [x + (slope / length) * thick, h - thick / length],
    ];
  });
  const legAt = (index, x, turn) =>
    legPairs(rise, x, detail ? alignment.piers[index].gap : buried(index), detail).map(
      (pair) => pair.map(([distance, h]) => [x + turn * distance, h]),
    );
  return {
    arch,
    pairs: [...legAt(i, west, 1), ...arch, ...(last ? [] : legAt(i + 1, east, -1).reverse())],
    west,
    east: last ? null : east,
  };
}

const ribPoint = ([x, h], side, across) =>
  deckPoint(x, side * (ribOffset + Math.max(0, h) * cant + across * ribWidth), h);

function arches(out, detail) {
  for (let i = 0; i < alignment.archRises.length; i++) {
    const { arch, pairs, west, east } = ribPairs(i, detail);
    for (const side of [-1, 1]) {
      const at = (point, across) => ribPoint(point, side, across);
      for (let j = 1; j < pairs.length; j++) {
        const [[a, c], [b, d]] = [pairs[j - 1], pairs[j]];
        // Where the legs of two arches have joined, no face lies between them.
        const joined = (i > 0 && a[0] === west && b[0] === west) || (a[0] === east && b[0] === east);
        const sides = (p, q, across) => [at(p, -across), at(p, across), at(q, across), at(q, -across)];
        const up = [a[0] - c[0], a[1] - c[1], 0];
        const down = up.map((v) => -v);
        if (!joined) facing(out, 'concrete', sides(a, b, 0.5), concrete, up);
        facing(out, 'concrete', sides(c, d, 0.5), concrete, down);
        for (const edge of [-0.5, 0.5]) {
          const flank = [at(a, edge), at(c, edge), at(d, edge), at(b, edge)];
          facing(out, 'concrete', flank, concrete, [0, 0, edge * side]);
        }
      }
      if (!detail) continue;
      if (east === null) {
        const [a, c] = pairs.at(-1);
        const end = [at(a, -0.5), at(a, 0.5), at(c, 0.5), at(c, -0.5)];
        facing(out, 'concrete', end, concrete, [1, -1, 0]);
      }
      hangers(out, detail, arch, side);
    }
  }
}

/** Crossing hangers, two from each plate under the rib. */
function hangers(out, detail, arch, side) {
  const [first, final] = [arch[0][1][0] + 2, arch.at(-1)[1][0] - 2];
  const nodes = [0, 3, 9][detail];
  const reach = (final - first) * (detail === 1 ? 0.2 : 0.13);
  const width = detail === 1 ? 0.15 : 0.085;
  for (let k = 1; k <= nodes; k++) {
    const x = first + ((final - first) * k) / (nodes + 1);
    const under = evaluate(
      arch.map(([, lower]) => lower),
      x,
    );
    for (const way of [-1, 1]) {
      const toe = Math.min(final, Math.max(first, x + way * reach));
      const top = ribPoint([x + way * 0.3, under + 0.2], side, 0);
      const foot = deckPoint(toe, side * ribOffset, 0.02);
      const ring = ([px, py, pz]) =>
        [
          [-1, -1],
          [-1, 1],
          [1, 1],
          [1, -1],
        ].map(([u, v]) => [px + u * width, py, pz + v * width]);
      loft(out, 'stays', [ring(foot), ring(top)], silver, { cap: false });
    }
  }
}

/** Dark joints and bases below the legs. */
function piers(out, detail) {
  if (!detail) return;
  alignment.piers.forEach(({ gap, feet }, i) => {
    // The first pier carries one leg only, so its base is half as long.
    const x = alignment.archStations[i] + (i ? 0 : 1.15);
    const less = i ? 0 : 1.15;
    const block = (side, long, wide, low, high, color) => {
      const ring = (y) =>
        [
          [-1, -1],
          [-1, 1],
          [1, 1],
          [1, -1],
        ].map(([u, v]) => {
          const [px, , pz] = deckPoint(x + u * long, side * ribOffset + v * wide);
          return [px, y - alignment.elevation, pz];
        });
      loft(out, 'tower', [ring(low), ring(high)], color);
    };
    for (const [j, side] of [
      [0, -1],
      [1, 1],
    ]) {
      block(side, 2.55 - less, 1.65, feet[j], gap - 0.3, pier);
      const base = [
        [-2.3, -1.5],
        [2.3, -1.5],
        [2.3, 1.5],
        [-2.3, 1.5],
      ].map(([u, v]) => {
        const [px, , pz] = deckPoint(x + Math.sign(u) * (2.3 - less), side * ribOffset + v);
        return [px, gap - alignment.elevation, pz];
      });
      facing(out, 'concrete', base, pier, [0, -1, 0]);
      if (detail === 2) block(side, 2.05 - less, 1.3, gap - 0.31, gap + 0.01, joint);
    }
  });
}

function approachTrack(plan, bottom, top) {
  const lengths = [0];
  for (let i = 1; i < plan.length; i++)
    lengths.push(
      lengths.at(-1) + Math.hypot(plan[i][0] - plan[i - 1][0], plan[i][1] - plan[i - 1][1]),
    );
  const total = lengths.at(-1);
  return plan.map(([x, z], i) => [
    x,
    bottom + ((top - bottom) * lengths[i]) / total - alignment.elevation,
    z,
  ]);
}

function guardrail(out, points, width) {
  for (const side of [-1, 1]) {
    const line = points.map(([x, y, z], i) => {
      const before = points[Math.max(i - 1, 0)],
        after = points[Math.min(i + 1, points.length - 1)];
      const dx = after[0] - before[0],
        dz = after[2] - before[2],
        f = (width * side) / Math.hypot(dx, dz) / 2;
      return [x - f * dz, y + 1.03, z + f * dx];
    });
    beamPath(out, 'trim', line, 0.105, 0.13, silver);
  }
}

function accessiblePaths(out, detail) {
  if (!detail) return;
  const info = alignment.eastHelix;
  const top = evaluate(alignment.profile, info.deckJoin);
  const helixEnd = deckPoint(info.deckJoin, -14.5).filter((_, i) => i !== 1);
  const helix = approachTrack([...info.points, helixEnd], info.baseY, top);
  const southEnd = alignment.southRamp.points.at(-1);
  const merge =
    helix.find(([x, , z]) => Math.hypot(x - southEnd[0], z - southEnd[1]) < 0.26) ?? helix[35];
  const south = approachTrack(
    alignment.southRamp.points,
    evaluate(alignment.profile, alignment.southRamp.points[0][0]),
    merge[1] + alignment.elevation,
  );
  const west = alignment.westRamp.centerline.map(([x, z, y]) => [x, y - alignment.elevation, z]);
  for (const [sequence, width] of [
    [helix, info.width],
    [south, alignment.southRamp.width],
    [west, 3.66],
  ]) {
    const points =
      detail === 1 ? sequence.filter((_, i) => i % 3 === 0 || i === sequence.length - 1) : sequence;
    beamPath(out, 'concrete', points, width, 0.54, concrete);
    if (detail === 2) guardrail(out, points, width);
  }
  // Posts below the helix, the west ramp and the south ramp; their places are estimates.
  const ground = info.baseY - alignment.elevation - 0.5;
  for (const [x, y, z, foot] of [
    ...[15, 29, 44, 58].map((i) => [...helix[i], ground]),
    ...[2, 3, 4].map((i) => [...west[i], -1.6]),
    ...[3, 4, 10, 11].map((i) => [...south[i], ground]),
  ]) {
    beam(
      out,
      'tower',
      [x, foot, z],
      [x, y - 0.13, z],
      1.0,
      1.1,
      pier,
    );
  }
}

function build(out, detail) {
  deck(out, detail);
  arches(out, detail);
  piers(out, detail);
  accessiblePaths(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
