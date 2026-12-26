/**
 * Exterior of Kahn's National Assembly Building in Dhaka: the mapped outline of the eight joined blocks
 * drawn up to the published height, with the hollow corners, tall triangles, squares and circles of the
 * four office blocks, the clustered cylinders of the south prayer hall, and the taller drum behind.
 * Openings, white marble joints and the split office fronts follow open photographs.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import {
  outwardRing,
  quad4,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

import plan from '../model-footprints.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.86 },
  marble: { slot: 'trim', graph: 'stone_marble', metallic: 0, roughness: 0.56 },
  foundation: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  paving: { slot: 'foundation', graph: 'brick_longformat', metallic: 0, roughness: 0.89 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.63 },
};

const wall = rgb('b9b4a6');
const inside = rgb('87847b');
const shade = rgb('77746b');
const marble = rgb('ebe8df');
const pane = rgb('343b3c');
const dark = rgb('3a3d3a');
const brick = rgb('94604f');
const plazaBrick = rgb('8f5a4b');
const stairStone = rgb('d2cbb9');
const rampStone = rgb('b5a898');
const roof = rgb('a29f95');
/** Published heights: 112 ft for the outer blocks, 155 ft for the middle. One pour is 5 ft. */
const top = 34.1376;
const core = 47.244;
const pour = 1.524;
/** Walls go below the lake bed. */
const footing = -7.5;
/** The South Plaza rises 20 ft from the lawn, as published. */
const courtToe = 4.65;
const plazaLevel = courtToe + 6.1;

function surface(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

// The office blocks' openings in a wall's own coordinates: u along it, y up.
const triangle = (u) => ({ kind: 'triangle', u, half: 3.4, low: 18, high: 30.8 });
const square = (u) => ({ kind: 'square', u, half: 3.4, low: 1.2, high: 14.8 });
const circle = (u, y = 17, r = 4.1) => ({ kind: 'circle', u, half: r, low: y - r, high: y + r });
const halfWidth = ({ kind, half, low, high }, y) => {
  if (y <= low || y >= high) return 0;
  if (kind === 'triangle') return (half * (high - y)) / (high - low);
  if (kind === 'square') return half;
  const t = (y - (low + high) / 2) / half;
  return half * Math.sqrt(Math.max(0, 1 - t * t));
};
const contour = ({ kind, u, half, low, high }, sides) => {
  if (kind === 'triangle') return [[u - half, low], [u + half, low], [u, high]];
  if (kind === 'square') return [[u - half, low], [u + half, low], [u + half, high], [u - half, high]];
  return Array.from({ length: sides }, (_, i) => {
    const a = (i * 2 * Math.PI) / sides;
    return [u + half * Math.cos(a), (low + high) / 2 + half * Math.sin(a)];
  });
};

/** A wall from u0 to u1 with openings cut through it, seen from the front, or the back as well. */
function cutWall(out, face, [u0, u1], [y0, y1], openings, sides, back) {
  const outline = [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
  const holes = openings.map((o) => contour(o, sides));
  const points = [outline, ...holes].flat();
  let start = 4;
  const starts = holes.map((h) => {
    const at = start;
    start += h.length;
    return at;
  });
  const indices = earcut(points.flat(), starts);
  const thick = 0.5;
  for (let i = 0; i < indices.length; i += 3) {
    let [a, b, c] = [points[indices[i]], points[indices[i + 1]], points[indices[i + 2]]];
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) [b, c] = [c, b];
    const p = ([u, y], d) => face.P(u, y, d);
    tri(out, 'concrete', p(a, 0), p(b, 0), p(c, 0), wall);
    if (back) tri(out, 'concrete', p(c, -thick), p(b, -thick), p(a, -thick), inside);
  }
  for (const hole of holes)
    for (let i = 0; i < hole.length; i++) {
      const [a, b] = [hole[i], hole[(i + 1) % hole.length]];
      quad4(out, 'concrete', face.P(...a, 0), face.P(...b, 0), face.P(...b, -thick), face.P(...a, -thick), shade);
    }
}

/** White marble joints of the pours, and upright ones at `uprights`, broken at the openings. */
function joints(out, face, [u0, u1], high, openings, uprights, detail) {
  const every = detail.pours;
  const width = detail.joint;
  const strip = (a, b, low, up) =>
    quad4(out, 'marble', face.P(a, low, 0.05), face.P(b, low, 0.05), face.P(b, up, 0.05), face.P(a, up, 0.05), marble);
  for (let k = every; k * pour < high - 0.5; k += every) {
    const y = k * pour;
    let from = u0;
    const gaps = openings
      .map((o) => [o.u, Math.max(halfWidth(o, y), halfWidth(o, y + width))])
      .filter(([, w]) => w > 0)
      .sort((a, b) => a[0] - b[0]);
    for (const [u, w] of [...gaps, [u1, 0]]) {
      if (u - w - from > 0.12) strip(from, u - w, y, y + width);
      from = u + w;
    }
  }
  for (const u of uprights) {
    let from = 0;
    const gaps = openings
      .filter((o) => Math.abs(o.u - u) < o.half)
      .sort((a, b) => a.low - b.low)
      .map((o) => [o.low, o.high]);
    for (const [low, up] of [...gaps, [high, high]]) {
      if (low - from > 0.3) strip(u - width / 2, u + width / 2, from, low);
      from = up;
    }
  }
}

const decal = (out, face, opening, sides, tint, d = 0.08) => {
  const ring = contour(opening, sides);
  for (let i = 1; i + 1 < ring.length; i++)
    tri(out, 'glass', face.P(...ring[0], d), face.P(...ring[i], d), face.P(...ring[i + 1], d), tint);
};

/** Dark strip of windows with a concrete band at every floor. */
function windows(out, face, u0, u1, low, high, d, detail, tint = pane) {
  quad4(out, 'glass', face.P(u0, low, d), face.P(u1, low, d), face.P(u1, high, d), face.P(u0, high, d), tint);
  if (!detail.voids) return;
  for (let y = low + 2.1; y + 0.9 < high; y += 2 * pour)
    quad4(out, 'concrete', face.P(u0, y, d + 0.06), face.P(u1, y, d + 0.06), face.P(u1, y + 0.9, d + 0.06), face.P(u0, y + 0.9, d + 0.06), inside);
}

const P = plan.assembly;
/** The outer wall from mapped point i to j, looking out (the outline runs clockwise on the map). */
const edge = (i, j) => wallFace(P[j % P.length], P[i % P.length]);
const plainWall = (out, face, low, high, tint = wall) =>
  quad4(out, 'concrete', face.P(0, low), face.P(face.length, low), face.P(face.length, high), face.P(0, high), tint);
const spaced = (length, step) => {
  const count = Math.round(length / step);
  return Array.from({ length: Math.max(0, count - 1) }, (_, i) => ((i + 1) * length) / count);
};

/** One office block: its long outer front, split by a strip of windows, and the two side walls. */
function office(out, [inner, first, second, last], detail) {
  const front = edge(first, second);
  const L = front.length;
  const middle = L / 2;
  const slit = 1.25;
  const near = 4.6;
  const sides = [
    // Side wall, distance of the block's outer corner along it, and the direction away from the corner.
    [edge(second, last), 'end'],
    [edge(inner, first), 'start'],
  ];
  const pairs = [
    { range: [0, middle - slit], openings: [triangle(near), square(near)], uprights: [near, 11, middle - slit - 2.6] },
    { range: [middle + slit, L], openings: [triangle(L - near), square(L - near)], uprights: [L - near, L - 11, middle + slit + 2.6] },
  ];
  for (const { range, openings, uprights } of pairs) {
    if (detail.voids) cutWall(out, front, range, [0, top], openings, detail.circle, true);
    else {
      quad4(out, 'concrete', front.P(range[0], 0), front.P(range[1], 0), front.P(range[1], top), front.P(range[0], top), wall);
      for (const o of openings) decal(out, front, o, detail.circle, dark);
    }
    quad4(out, 'concrete', front.P(range[0], footing), front.P(range[1], footing), front.P(range[1], 0), front.P(range[0], 0), wall);
    joints(out, front, range, top, openings, uprights, detail);
  }
  // The split between the two halves.
  const inset = -1.7;
  for (const [u, away] of [[middle - slit, 1], [middle + slit, -1]]) {
    const q = [front.P(u, footing, 0), front.P(u, footing, inset), front.P(u, top, inset), front.P(u, top, 0)];
    quad4(out, 'concrete', ...(away > 0 ? q : q.reverse()), shade);
  }
  windows(out, front, middle - slit, middle + slit, footing, top - 2.4, inset, detail);
  quad4(out, 'concrete', front.P(middle - slit, top - 2.4, inset), front.P(middle + slit, top - 2.4, inset), front.P(middle + slit, top, inset), front.P(middle - slit, top, inset), inside);
  for (const [face, corner] of sides) {
    // edge(i, j) runs from j to i: the outer corner is at u = length for the wall after the front.
    const u = corner === 'end' ? face.length - 5.2 : 5.2;
    const round = circle(u);
    const far = corner === 'end' ? face.length - 11.5 : 11.5;
    if (detail.voids) cutWall(out, face, [0, face.length], [0, top], [round], detail.circle, true);
    else {
      plainWall(out, face, 0, top);
      decal(out, face, round, detail.circle, dark);
    }
    quad4(out, 'concrete', face.P(0, footing), face.P(face.length, footing), face.P(face.length, 0), face.P(0, 0), wall);
    joints(out, face, [0, face.length], top, [round], [u, far], detail);
  }
  if (!detail.voids) return;
  // Both outer corners are hollow: windows stand well behind the openings on two inner walls.
  const [a, b] = [9.4, 10];
  for (const [, corner] of sides) {
    const atEnd = corner === 'end';
    // Along the front the hollow lies next to the same corner.
    const c = atEnd ? 0 : L;
    const s = atEnd ? 1 : -1;
    const low = 0.9;
    const high = 32;
    const plan2 = (along, depth) => front.P(c + s * along, 0, -depth);
    const flat = (p) => [p[0], p[2]];
    const [p, q, r] = [plan2(a, 0.5), plan2(a, b), plan2(0.5, b)].map(flat);
    const inner1 = atEnd ? wallFace(q, p) : wallFace(p, q);
    const inner2 = atEnd ? wallFace(r, q) : wallFace(q, r);
    for (const w of [inner1, inner2]) windows(out, w, 0, w.length, low, high, 0, detail);
    const corners = [plan2(0.5, 0.5), plan2(a, 0.5), plan2(a, b), plan2(0.5, b)].map(flat);
    const floor = outwardRing(corners);
    quad4(out, 'paving', ...floor.map(([x, z]) => [x, low, z]), brick);
    quad4(out, 'concrete', ...floor.toReversed().map(([x, z]) => [x, high, z]), shade);
  }
}

/** Mapped points kept for a level: small steps of the curves are dropped far away. */
function run(from, to, tolerance) {
  const kept = [from];
  for (let i = from + 1; i < to; i++) {
    const [a, b, c] = [P[kept.at(-1) % P.length], P[i % P.length], P[(i + 1) % P.length]];
    const off = Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (off > tolerance) kept.push(i);
  }
  kept.push(to);
  return kept;
}

/** A stretch of plain or curved wall with its joints. */
function stretch(out, from, to, detail, { high = top, curved = false, step = 6.2 } = {}) {
  const kept = run(from, to, detail.tolerance);
  for (let k = 0; k + 1 < kept.length; k++) {
    const face = edge(kept[k], kept[k + 1]);
    plainWall(out, face, footing, high);
    const uprights = curved ? (k % 2 ? [] : [0.12]) : spaced(face.length, step);
    joints(out, face, [0, face.length], high, [], detail.uprights ? uprights : [], detail);
  }
}

function body(out, detail) {
  // Office blocks: the point before the block, its two outer corners, and the point after.
  for (const block of [[0, 1, 7, 8], [37, 38, 44, 45], [54, 55, 61, 62], [75, 76, 82, 83]]) office(out, block, detail);
  // The west block: two half-round halls with a gap between them.
  stretch(out, 9, 12, detail);
  stretch(out, 12, 21, detail, { curved: true });
  stretch(out, 21, 24, detail, { step: 7 });
  stretch(out, 24, 34, detail, { curved: true });
  stretch(out, 34, 36, detail);
  // North block with the deep entrance slot, then the plain east block.
  stretch(out, 46, 48, detail);
  stretch(out, 51, 53, detail);
  stretch(out, 63, 67, detail, { curved: true });
  stretch(out, 67, 71, detail);
  stretch(out, 71, 74, detail, { curved: true });
  // South prayer hall, one pour higher.
  const hall = top + pour;
  stretch(out, 84, 88, detail, { curved: true, high: hall });
  stretch(out, 88, 97, detail, { curved: true, high: hall });
  stretch(out, 97, 98, detail, { high: hall });
  stretch(out, 98, 112, detail, { curved: true, high: hall });
  stretch(out, 112, 113, detail, { high: hall });
  stretch(out, 113, 123, detail, { curved: true, high: hall });
  stretch(out, 123, 124, detail, { high: hall });
  stretch(out, 124, 132, detail, { curved: true, high: hall });
  stretch(out, 132, 135, detail, { curved: true, high: hall });
  // Dark joints of windows where the blocks meet.
  for (const [i, j] of [[8, 9], [36, 37], [45, 46], [53, 54], [62, 63], [74, 75], [83, 84], [135, 136]]) {
    const face = edge(i, j);
    windows(out, face, 0, face.length, footing, top - 1.6, 0, detail);
    quad4(out, 'concrete', face.P(0, top - 1.6), face.P(face.length, top - 1.6), face.P(face.length, top), face.P(0, top), inside);
  }
  // North entrance slot: dark to its full height under a deep lintel.
  for (const [i, j] of [[48, 49], [50, 51]]) plainWall(out, edge(i, j), footing, top, shade);
  const slot = edge(49, 50);
  quad4(out, 'glass', slot.P(0, footing), slot.P(slot.length, footing), slot.P(slot.length, top), slot.P(0, top), dark);
  box(out, 'concrete', [-3.6, 29.6, -77.2], [3.3, 32.6, -74], inside);
  // The prayer hall's entrance stands at the level of the plaza.
  const door = edge(112, 113);
  quad4(out, 'glass', door.P(0.7, plazaLevel, 0.1), door.P(door.length - 0.7, plazaLevel, 0.1), door.P(door.length - 0.7, plazaLevel + 4, 0.1), door.P(0.7, plazaLevel + 4, 0.1), dark);
  halls(out, detail);

  // The roof follows the walls: straight office fronts, each with its narrow split.
  const fronts = new Map([[1, 7], [38, 44], [55, 61], [76, 82]]);
  const kept = run(0, P.length - 1, detail.simpleRoof ? detail.tolerance : 0);
  const ring = P.flatMap((point, i) => {
    for (const [first, second] of fronts) {
      if (i > first && i < second) return [];
      if (i !== first) continue;
      const front = edge(first, second);
      const split = [[1, 0], [1, -1.7], [-1, -1.7], [-1, 0]].map(([k, d]) => front.P(front.length / 2 + k * 1.25, 0, d));
      return [point, ...split.map((p) => [p[0], p[2]])];
    }
    return kept.includes(i) || [...fronts.values()].includes(i) ? [point] : [];
  });
  cap(out, ring, top, roof);
  const south = P.slice(87, 134);
  cap(out, detail.simpleRoof ? south.filter((_, i) => i % 2 === 0) : south, hall, roof);
}

function cap(out, ring, y, tint, slot = 'roof') {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    let [a, b, c] = [ring[indices[i]], ring[indices[i + 1]], ring[indices[i + 2]]];
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b];
    tri(out, slot, ...[a, b, c].map(([x, z]) => [x, y, z]), tint);
  }
}

/** The wide glazed triangle of a half-round west hall, with a slit over it and a doorway below. */
function halls(out, detail) {
  for (const [from, to, centre] of [[12, 21, 20], [24, 34, 24]]) {
    const kept = run(from, to, detail.tolerance);
    let start = 0;
    for (let k = 0; k + 1 < kept.length; k++) {
      const face = edge(kept[k], kept[k + 1]);
      // Distance along the outline runs against u, which goes from the later point to the earlier.
      const u = (s) => face.length - (s - start);
      const cuts = [centre - 7.3, centre, centre + 7.3].filter((s) => s > start && s < start + face.length);
      const stops = [start, ...cuts, start + face.length];
      const high = (s) => 14.5 + Math.max(0, 9.5 * (1 - Math.abs(s - centre) / 7.3));
      for (let i = 0; i + 1 < stops.length; i++) {
        const [s0, s1] = [stops[i], stops[i + 1]];
        const mid = (s0 + s1) / 2;
        if (Math.abs(mid - centre) > 7.3 || s1 - s0 < 0.02) continue;
        const [h0, h1] = [high(s0), high(s1)];
        const p = (s, y) => face.P(u(s), y, 0.09);
        if (h1 < 14.51) tri(out, 'glass', p(s1, 14.5), p(s0, 14.5), p(s0, h0), dark);
        else if (h0 < 14.51) tri(out, 'glass', p(s1, 14.5), p(s0, 14.5), p(s1, h1), dark);
        else quad4(out, 'glass', p(s1, 14.5), p(s0, 14.5), p(s0, h0), p(s1, h1), dark);
      }
      if (centre >= start && centre < start + face.length) {
        const c = Math.min(face.length - 0.7, Math.max(0.7, u(centre)));
        for (const [low, up] of [[0.4, 12.4], [25.4, top - 1.6]])
          quad4(out, 'glass', face.P(c - 0.6, low, 0.09), face.P(c + 0.6, low, 0.09), face.P(c + 0.6, up, 0.09), face.P(c - 0.6, up, 0.09), dark);
      }
      start += face.length;
    }
  }
}

/** Upper part of the assembly chamber: eight piers round a mapped octagon (OSM relation 22181599). */
const drum = outwardRing([
  [-29.85, 5.68], [-25.52, 16.67], [-18.69, 10.55], [-10.91, 18.77], [-17.29, 25.74], [-6.74, 31.22],
  [-6.48, 21.02], [5.3, 21.31], [5.28, 30.6], [16.33, 26.3], [10.05, 19.36], [18.36, 11.06],
  [25.18, 17.95], [29.83, 6.55], [20.46, 6.78], [20.62, -4.95], [30.76, -4.83], [26.1, -16.55],
  [18.8, -9.81], [11.32, -18.38], [17.98, -25.47], [6.34, -30.94], [6.08, -21.61], [-5.37, -21.66],
  [-5.61, -30.98], [-16.54, -26.4], [-10.14, -19.44], [-18.36, -11.7], [-25, -18.2], [-29.13, -6.92],
  [-20.55, -6.28], [-21.01, 5.38],
]);
function chamber(out, detail) {
  const shoulder = core - 1.4;
  for (let i = 0; i < drum.length; i++) {
    const face = wallFace(drum[i], drum[(i + 1) % drum.length]);
    const mid = face.P(face.length / 2, 0);
    const reach = Math.hypot(mid[0], mid[2]);
    const outer = reach > 26;
    plainWall(out, face, top, shoulder);
    if (outer) {
      // Broad round openings, read as a shaded disc within the pier's face.
      const eye = circle(face.length / 2, 40.2, 4.7);
      decal(out, face, eye, detail.circle, inside, 0.07);
      decal(out, face, { ...eye, u: eye.u - 0.7, half: 3.9, low: 36.3, high: 44.1 }, detail.circle, dark, 0.12);
    } else if (reach < 21.8 && detail.uprights)
      quad4(out, 'glass', face.P(1.6, 39.6, 0.08), face.P(face.length - 1.6, 39.6, 0.08), face.P(face.length - 1.6, 43.4, 0.08), face.P(1.6, 43.4, 0.08), dark);
    if (!detail.uprights) continue;
    for (const y of detail.voids ? [35.8, 37.3, 38.9, 40.4, 41.9, 43.4, 45] : [37.3, 45]) {
      if (outer && Math.abs(y - 40.2) < 4.7) {
        const w = 4.7 * Math.sqrt(1 - ((y - 40.2) / 4.7) ** 2);
        for (const [a, b] of [[0, face.length / 2 - w], [face.length / 2 + w, face.length]])
          if (b - a > 0.2) quad4(out, 'marble', face.P(a, y, 0.05), face.P(b, y, 0.05), face.P(b, y + 0.16, 0.05), face.P(a, y + 0.16, 0.05), marble);
      } else if (outer || reach >= 21.8 || y < 39.4 || y > 43.5)
        quad4(out, 'marble', face.P(0, y, 0.05), face.P(face.length, y, 0.05), face.P(face.length, y + 0.16, 0.05), face.P(0, y + 0.16, 0.05), marble);
    }
  }
  cap(out, drum, shoulder, roof);
  // The octagon in the middle rises a little over the piers.
  const eight = Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 4;
    return [18.4 * Math.sin(a), 18.4 * Math.cos(a)];
  });
  const ring = outwardRing(eight);
  for (let i = 0; i < 8; i++) plainWall(out, wallFace(ring[i], ring[(i + 1) % 8]), shoulder, core);
  cap(out, ring, core, roof);
}

function stairFlight(out, xMin, xMax, begin, end, low, high, count, material, tint, swap = false) {
  const direction = Math.sign(end - begin);
  const point = (x, y, z) => (swap ? [z, y, -x] : [x, y, z]);
  for (let i = 0; i < count; i++) {
    const tread = begin + (end - begin) * i / count;
    const far = begin + (end - begin) * (i + 1) / count;
    const previous = low + (high - low) * i / count;
    const y = low + (high - low) * (i + 1) / count;
    const top = [point(xMin, y, tread), point(xMin, y, far), point(xMax, y, far), point(xMax, y, tread)];
    const riser = [point(xMin, previous, tread), point(xMin, y, tread), point(xMax, y, tread), point(xMax, previous, tread)];
    surface(out, material, direction > 0 ? top : top.reverse(), tint);
    surface(out, material, direction > 0 ? riser : riser.reverse(), tint);
  }
}

function northPlaza(out, detail) {
  prism(out, 'foundation', plan.presidentialPlaza, -8, 2.15, stairStone, { bottom: false });
  if (detail.uprights) {
    const brickDeck = [[-23, -138.1], [24, -138.1], [25, -124], [25, -86], [-24.5, -86], [-24.5, -124]];
    prism(out, 'paving', brickDeck, 2.15, 2.24, plazaBrick, { bottom: false });
    const northPanels = [[-38, -105, -25, -86], [25.5, -104, 41, -87]];
    for (const [x0, z0, x1, z1] of northPanels) {
      box(out, 'paving', [x0, 2.15, z0], [x1, 2.24, z1], plazaBrick);
    }
    const count = Math.min(detail.steps, 8);
    stairFlight(out, 106, 124, -24.5, -39, 2.18, 3.73, count, 'marble', stairStone, true);
    stairFlight(out, 105, 123, 24.5, 41.2, 2.18, 3.73, count, 'marble', stairStone, true);
    stairFlight(out, -22.5, 23.5, -139, -153.25, 2.18, 4.02, count, 'marble', stairStone);
    for (const z of [-130, -118, -106, -94]) {
      box(out, 'marble', [-23.0, 2.23, z], [24.0, 2.258, z + 0.18], marble);
    }
    box(out, 'marble', [-0.13, 2.23, -138.0], [0.13, 2.261, -86], marble);
  }
  prism(out, 'paving', plan.northEntranceWalk, -1.6, 2.24, plazaBrick, { bottom: false });
}

function southPlaza(out, detail) {
  const treads = detail.steps * 2;
  // The raised plaza, the broad flight of stairs and a sloping way on either side of it.
  const o = plan.southPlaza;
  const arms = [
    // The two ways beside the stairs: inner foot, outer foot, outer head, inner head.
    [o[4], o[5], [-83.754, 178.2], [-66.192, 178.2]],
    [o[8], o[9], [67.459, 178.2], [82.806, 178.2]],
  ];
  const upper = [...o.slice(0, 4), arms[0][3], arms[0][2], ...o.slice(6, 8), arms[1][3], arms[1][2], ...o.slice(10)];
  prism(out, 'paving', upper, -11.8, plazaLevel, plazaBrick, { bottom: false });
  for (const arm of arms) {
    const high = arm.map((_, i) => (i < 2 ? courtToe : plazaLevel));
    const [cx, cz] = [0, 1].map((k) => arm.reduce((sum, p) => sum + p[k], 0) / 4);
    for (let i = 0; i < 4; i++) {
      if (i === 2) continue;
      const j = (i + 1) % 4;
      const side = [[arm[i], -11.8], [arm[j], -11.8], [arm[j], high[j]], [arm[i], high[i]]].map(([[x, z], y]) => [x, y, z]);
      const n = normalFor(...side.slice(0, 3));
      const facing = n[0] * ((arm[i][0] + arm[j][0]) / 2 - cx) + n[2] * ((arm[i][1] + arm[j][1]) / 2 - cz);
      surface(out, 'paving', facing > 0 ? side : side.reverse(), plazaBrick);
    }
    const ramp = arm.map(([x, z], i) => [x, high[i], z]);
    surface(out, 'foundation', normalFor(...ramp.slice(0, 3))[1] > 0 ? ramp : ramp.reverse(), rampStone);
  }
  prism(out, 'paving', plan.southBrickCourt, -11.8, courtToe, plazaBrick, { bottom: false });
  stairFlight(out, -59.8, 61.0, 231.3, 178.2, courtToe, plazaLevel, treads, 'paving', plazaBrick);
  for (const x of [-59.8, 61]) {
    const wedge = [[x, courtToe, 231.3], [x, courtToe, 178.2], [x, plazaLevel, 178.2]];
    tri(out, 'paving', ...(x < 0 ? wedge.reverse() : wedge), plazaBrick);
  }
  surface(out, 'paving', [[-59.8, courtToe, 178.2], [61, courtToe, 178.2], [61, plazaLevel, 178.2], [-59.8, plazaLevel, 178.2]].reverse(), plazaBrick);
  // A bridge at plaza level reaches the prayer hall; a low terrace leads to the southwest block.
  const [side, axis] = plan.southEntranceWalks;
  const reach = axis.map(([x, z]) => [x, z > 100 ? 124.9 : z]);
  prism(out, 'paving', reach, footing, plazaLevel, brick, { bottom: false });
  prism(out, 'paving', side, footing, 1.78, brick, { bottom: false });
  box(out, 'paving', [-82.1, footing, 112.5], [reach[2][0] - 6.4, 1.74, 124.2], brick);
  box(out, 'paving', [0.4, footing, 112.5], [82.1, 1.74, 124.2], brick);
}

function build(out, detail) {
  body(out, detail);
  chamber(out, detail);
  northPlaza(out, detail);
  southPlaza(out, detail);
}

/** Every pour shows a joint near by; farther levels draw fewer, wider ones. */
export function buildSkyline(out) {
  build(out, { circle: 6, voids: false, uprights: false, pours: 40, joint: 0.5, tolerance: 2.2, steps: 1, simpleRoof: true });
}
export function buildDistrict(out) {
  build(out, { circle: 12, voids: false, uprights: true, pours: 3, joint: 0.26, tolerance: 0.55, steps: 6, simpleRoof: true });
}
export function buildStreet(out) {
  build(out, { circle: 18, voids: true, uprights: true, pours: 1, joint: 0.18, tolerance: 0.12, steps: 12 });
}
export function buildCloseup(out) {
  build(out, { circle: 28, voids: true, uprights: true, pours: 1, joint: 0.18, tolerance: 0, steps: 20 });
}
