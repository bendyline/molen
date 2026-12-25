/** Cairo Opera House: battlemented ranges round two courts, a domed lobby block, the white hall dome and the domed tower. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  body: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.84 },
  plinth: { graph: 'stone_travertine', slot: 'foundation', metallic: 0, roughness: 0.82 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.88 },
  trim: { graph: 'stone_limestone', slot: 'trim', metallic: 0, roughness: 0.74 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'theatre entrance glazing',
    slot: 'window',
    metallic: 0.12,
    roughness: 0.25,
  },
};
const cream = [0.73, 0.66, 0.54],
  pale = [0.8, 0.73, 0.61],
  light = [0.85, 0.78, 0.62],
  white = [0.88, 0.86, 0.8],
  shaded = [0.55, 0.47, 0.34];
const ground = [0.61, 0.56, 0.47],
  roof = [0.6, 0.57, 0.51];
const closed = [0.14, 0.2, 0.2],
  glass = [0.19, 0.27, 0.28];
const scale = (c, f) => c.map((x) => x * f);
function face(out, name, points, color, direction = [0, 0, 1]) {
  const n = normalFor(...points.slice(0, 3));
  const oriented =
    n.reduce((sum, x, i) => sum + x * direction[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, name, oriented, normalFor(...oriented.slice(0, 3)), color);
}
function roofCap(out, rings, y, mat, color) {
  const points = rings.flat();
  const offsets = [];
  for (let i = 1, total = rings[0].length; i < rings.length; i++) {
    offsets.push(total);
    total += rings[i].length;
  }
  const indices = triangulate(points.flat(), offsets, 2);
  for (let i = 0; i < indices.length; i += 3) {
    const tri = indices.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
    if (normalFor(...tri)[1] < 0) tri.reverse();
    out.addTriangle(
      mat,
      'palette:#ffffff',
      tri,
      normalFor(...tri),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  }
}

function walls(out, shapes, low, high, slot, tint) {
  for (const rings of shapes) {
    for (const ring of rings)
      for (const [i, [x, z]] of ring.entries()) {
        const [u, v] = ring[(i + 1) % ring.length];
        if (Math.hypot(u - x, v - z) < 0.004) continue;
        face(
          out,
          slot,
          [
            [x, low, z],
            [u, low, v],
            [u, high, v],
            [x, high, z],
          ],
          tint,
          [v - z, 0, x - u],
        );
      }
  }
}

/**
 * Heights and places scaled from three open photographs: the view of 2004 from the south-west, the
 * frontal night view on the entrance axis and the night view from the garden left of the entrance
 * (see reference-rights/open-review.md).
 */
const FLOOR = 0.5;
const TERRACE = 5; // roof of the arcades, with a solid parapet
const GARDEN = 6.1; // two-storey garden range
const WING = 8.7; // blocks beside the entrance court
const RANGE = 13.1; // rear ranges
const HALL = { x: 5.66, z: -34.08, radius: 19.5, eave: 21.1 };
const STAGE = { x: [22, 44.2], z: [-8.5, 13.7], top: 31.6, drum: 35.8, flat: 10.4, rise: 5.8 };
const LOBBY = { x: [-3.15, 19.05], z: [15.5, 34.5], top: 17.5, drum: 19.8, flat: 5.3, rise: 2.8 };
const COURT = { front: 63.1, back: 59.95, x: [-3.05, 15.9] };
const GRASS_COURT = [
  [23.2, 40.6],
  [49.5, 40.8],
  [49.8, 14.1],
  [23.5, 13.8],
];

function block(out, shapes, low, high, tint) {
  walls(out, shapes, low, high, 'body', tint);
  for (const rings of shapes) roofCap(out, rings, high, 'roof', roof);
}

/** Broad merlons with narrow gaps along one wall line, outward on the left of a to b. */
function crenelRow(out, a, b, y, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 2.4) return;
  const pitch = detail === 1 ? 6.5 : 2.6;
  const share = detail === 1 ? 0.62 : 0.7;
  const t = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const inward = [-t[1], t[0]];
  const count = Math.max(1, Math.round(length / pitch));
  const top = y + 0.85;
  for (let n = 0; n < count; n++) {
    const middle = ((n + 0.5) * length) / count;
    const half = (share * length) / count / 2;
    const at = (s, d, h) => [a[0] + t[0] * s + inward[0] * d, h, a[1] + t[1] * s + inward[1] * d];
    const [s0, s1] = [middle - half, middle + half];
    face(out, 'body', [at(s0, 0, y), at(s1, 0, y), at(s1, 0, top), at(s0, 0, top)], cream, [-inward[0], 0, -inward[1]]);
    face(out, 'body', [at(s0, 0.6, y), at(s1, 0.6, y), at(s1, 0.6, top), at(s0, 0.6, top)], cream, [inward[0], 0, inward[1]]);
    face(out, 'trim', [at(s0, 0, top), at(s1, 0, top), at(s1, 0.6, top), at(s0, 0.6, top)], pale, [0, 1, 0]);
    if (detail === 1) continue;
    face(out, 'body', [at(s0, 0, y), at(s0, 0.6, y), at(s0, 0.6, top), at(s0, 0, top)], cream, [-t[0], 0, -t[1]]);
    face(out, 'body', [at(s1, 0, y), at(s1, 0.6, y), at(s1, 0.6, top), at(s1, 0, top)], cream, [t[0], 0, t[1]]);
  }
}

/** Battlements round a closed ring. */
function crenels(out, ring, y, detail) {
  if (detail === 0) return;
  const area = ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0);
  const line = area > 0 ? ring : [...ring].reverse();
  for (const [i, a] of line.entries()) crenelRow(out, a, line[(i + 1) % line.length], y, detail);
}

/** Solid parapet along one wall line from a to b, outward on the left of a to b. */
function parapet(out, a, b, y, height, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [(b[1] - a[1]) / length, (a[0] - b[0]) / length];
  const at = ([x, z], d, h) => [x - n[0] * d, h, z - n[1] * d];
  const [low, top] = [y - 0.01, y + height];
  face(out, 'body', [at(a, 0, low), at(b, 0, low), at(b, 0, top), at(a, 0, top)], cream, [n[0], 0, n[1]]);
  if (detail === 0) return;
  face(out, 'body', [at(a, 0.45, low), at(b, 0.45, low), at(b, 0.45, top), at(a, 0.45, top)], shaded, [-n[0], 0, -n[1]]);
  face(out, 'trim', [at(a, 0, top), at(b, 0, top), at(b, 0.45, top), at(a, 0.45, top)], pale, [0, 1, 0]);
}

/** Shadowed arch on a wall from a to b (outward on the left of a to b), centred s metres along it. */
function archPanel(out, a, b, s, half, base, spring, segments, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const n = [t[1], -t[0]];
  const dir = [n[0], 0, n[1]];
  const at = (u, y, d) => [a[0] + t[0] * (s + u) + n[0] * d, y, a[1] + t[1] * (s + u) + n[1] * d];
  const rise = half * 0.62;
  const arc = (i, r, d) => {
    const w = (Math.PI * i) / segments;
    return at(r * Math.cos(w), spring + (rise / half) * r * Math.sin(w), d);
  };
  face(out, 'glass', [at(-half, base, 0.04), at(half, base, 0.04), at(half, spring, 0.04), at(-half, spring, 0.04)], closed, dir);
  for (let i = 0; i < segments; i++) {
    const triangle = [at(0, spring, 0.04), arc(i, half, 0.04), arc(i + 1, half, 0.04)];
    const m = normalFor(...triangle);
    if (m[0] * dir[0] + m[2] * dir[2] < 0) triangle.reverse();
    out.addTriangle('glass', 'palette:#ffffff', triangle, normalFor(...triangle), [[0, 0], [1, 0], [0, 1]], closed);
    if (detail > 1) face(out, 'trim', [arc(i, half, 0.08), arc(i, half + 0.24, 0.08), arc(i + 1, half + 0.24, 0.08), arc(i + 1, half, 0.08)], pale, dir);
  }
  if (detail > 1) face(out, 'trim', [at(-half - 0.2, base - 0.3, 0.08), at(half + 0.2, base - 0.3, 0.08), at(half + 0.2, base, 0.08), at(-half - 0.2, base, 0.08)], shaded, dir);
}

/** Arcades in the garden walls, the entrance court and the rear walls. */
function arcades(out, detail) {
  if (detail === 0) return;
  const segments = detail === 1 ? 2 : 8;
  const low = { base: 0.62, spring: 3.3, half: 0.75 };
  const high = { base: 4.35, spring: 5.05, half: 0.75 };
  const wide = { base: 0.62, spring: 3.6, half: 1.05 };
  const giant = { base: 0.62, spring: 5.9, half: 1.25 };
  const upper = { base: 5, spring: 6.2, half: 0.7 };
  const rear = { base: 7.3, spring: 9.6, half: 1.2 };
  for (const { a, b, pitch, rows } of [
    // Garden range left of the entrance, in two storeys.
    { a: [-18.29, 42.08], b: [-43.96, 41.98], pitch: 2.1, rows: [low, high] },
    // One-storey arcades of the entrance wing and of the garden right of it.
    { a: [-18.27, 64.37], b: [-18.29, 42.08], pitch: 2.65, rows: [wide] },
    { a: [52.31, 43.0], b: [22.56, 42.91], pitch: 2.65, rows: [wide] },
    { a: [22.56, 42.91], b: [22.45, 64.49], pitch: 3.6, rows: [giant] },
    // Sides of the entrance court.
    { a: [15.85, 59.94], b: [16.72, 40.46], pitch: 2.8, rows: [wide, upper] },
    { a: [-1.69, 39.39], b: [-2.77, 58.73], pitch: 2.8, rows: [wide, upper] },
    // Rear walls.
    { a: [29.09, -37.64], b: [42.28, -37.66], pitch: 3.2, rows: [rear] },
    { a: [9.0, -70.0], b: [23.7, -69.92], pitch: 3.2, rows: [rear] },
    { a: [-29.86, -70.08], b: [-7.56, -70.1], pitch: 3.2, rows: [rear] },
  ]) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.round(length / (pitch * (detail === 1 ? 1.8 : 1)));
    for (let i = 0; i < count; i++)
      for (const { base, spring, half } of rows)
        archPanel(out, a, b, ((i + 0.5) * length) / count, detail === 1 ? half * 1.5 : half, base, spring, segments, detail);
  }
}

/** The white hall dome on its ring of windows. */
function hallDome(out, detail) {
  const { x, z, radius, eave } = HALL;
  const sides = [16, 28, 56][detail];
  const ring = (y, r) => radialRing(y, r, r, sides, [x, z], Math.PI / sides);
  loft(out, 'trim', [ring(RANGE - 0.1, radius), ring(eave - 0.5, radius), ring(eave - 0.5, radius + 0.45), ring(eave, radius + 0.45)], white, { cap: false });
  // Height over width of the dome, read from its outline in the view of 2004.
  const outline = [[1.02, 0], [0.97, 0.15], [0.89, 0.36], [0.8, 0.47], [0.63, 0.62], [0.46, 0.75], [0.29, 0.88], [0.12, 0.985], [0.01, 1]];
  const kept = detail === 0 ? outline.filter((_, i) => i % 2 === 0) : outline;
  loft(out, 'trim', kept.map(([w, h]) => ring(eave + 10.5 * h, radius * w)), white, { cap: false });
  if (detail === 0) return;
  const windows = 28;
  for (let i = 0; i < windows; i++) {
    const middle = ((i + 0.5) * 2 * Math.PI) / windows;
    const half = (Math.PI / windows) * 0.68;
    // The flat pane has to stand clear of the wall's own facets.
    const at = (w, y) => [x + (radius + 0.12) * Math.cos(w), y, z + (radius + 0.12) * Math.sin(w)];
    face(out, 'glass', [at(middle - half, 16.8), at(middle + half, 16.8), at(middle + half, 20), at(middle - half, 20)], closed, [Math.cos(middle), 0, Math.sin(middle)]);
  }
}

/** Plain block with cut corners, an eight-sided drum and a low white dome. */
function domedBlock(out, { x: [x0, x1], z: [z0, z1], top, drum, flat, rise }, foot, cut, detail) {
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  const corners = [
    [x0 + cut, z0],
    [x1 - cut, z0],
    [x1, z0 + cut],
    [x1, z1 - cut],
    [x1 - cut, z1],
    [x0 + cut, z1],
    [x0, z1 - cut],
    [x0, z0 + cut],
  ];
  block(out, [[detail === 0 ? rect(x0, x1, z0, z1) : corners]], foot, top, light);
  const octagon = (y, r) => radialRing(y, r / Math.cos(Math.PI / 8), r / Math.cos(Math.PI / 8), 8, [cx, cz], Math.PI / 8);
  loft(out, 'body', [octagon(top - 0.05, flat), octagon(drum - 0.35, flat)], light, { cap: false });
  loft(out, 'trim', [octagon(drum - 0.35, flat + 0.35), octagon(drum, flat + 0.35)], pale);
  const sides = [12, 20, 40][detail];
  const outline = [[1, 0], [0.97, 0.2], [0.84, 0.45], [0.64, 0.67], [0.44, 0.82], [0.24, 0.93], [0.02, 1]];
  const kept = detail === 0 ? outline.filter((_, i) => i % 2 === 0) : outline;
  const wide = flat * 0.87;
  loft(out, 'trim', kept.map(([w, h]) => radialRing(drum - 0.02 + rise * h, wide * w, wide * w, sides, [cx, cz])), white, { cap: false });
  if (detail > 0) box(out, 'trim', [cx - 0.12, drum + rise - 0.1, cz - 0.12], [cx + 0.12, drum + rise + 0.4, cz + 0.12], pale);
  return [cx, cz];
}

function domedBlocks(out, detail) {
  const [cx, cz] = domedBlock(out, STAGE, RANGE - 0.1, 1.6, detail);
  domedBlock(out, LOBBY, WING - 0.1, 1.1, detail);
  // Two broad piers on the front of the lobby block leave a recess with a balcony between them.
  const front = 35.4;
  for (const [a, b] of [
    [-3.15 + 1.1, 4.1],
    [11.6, 19.05 - 1.1],
  ])
    block(out, [[rect(a, b, LOBBY.z[1] - 0.1, front)]], WING - 0.1, LOBBY.top + 0.2, light);
  if (detail === 0) return;
  box(out, 'body', [3.3, 10.9, LOBBY.z[1] - 0.1], [12.3, 12.3, front + 0.7], cream);
  archPanel(out, [11.6, LOBBY.z[1]], [4.1, LOBBY.z[1]], 3.75, 2.9, 12.3, 13.4, detail === 1 ? 3 : 10, 1);
  // Three small windows in each side of the stage tower's drum.
  for (let i = 0; i < 8; i++) {
    const w = (i * Math.PI) / 4;
    const n = [Math.cos(w), Math.sin(w)],
      t = [-n[1], n[0]];
    for (const s of detail === 1 ? [0] : [-1.6, 0, 1.6]) {
      const half = detail === 1 ? 1.6 : 0.5;
      const at = (u, y) => [cx + n[0] * 10.45 + t[0] * (s + u), y, cz + n[1] * 10.45 + t[1] * (s + u)];
      face(out, 'glass', [at(-half, 32.2), at(half, 32.2), at(half, 34.4), at(-half, 34.4)], closed, [n[0], 0, n[1]]);
    }
  }
}

/** Wall of open arches across the entrance court, from x0 to x1 between two z planes. */
function screenWall(out, [x0, x1], top, [back, front], openings, segments, detail) {
  const both = (points, tint) => {
    face(out, 'body', points.map(([x, y]) => [x, y, front]), tint, [0, 0, 1]);
    face(out, 'body', points.map(([x, y]) => [x, y, back]), tint, [0, 0, -1]);
  };
  let x = x0;
  for (const { c, half, spring, rise } of openings) {
    both([[x, FLOOR], [c - half, FLOOR], [c - half, top], [x, top]], cream);
    const at = (i) => {
      const u = 1 - (2 * i) / segments;
      return [c - half * u, spring + rise * Math.sqrt(Math.max(0, 1 - u * u * 0.96))];
    };
    for (let i = 0; i < segments; i++) {
      const [a, b] = [at(i), at(i + 1)];
      both([a, b, [b[0], top], [a[0], top]], cream);
      face(out, 'body', [[...a, front], [...b, front], [...b, back], [...a, back]], shaded, [0, -1, 0]);
      if (detail > 1)
        face(out, 'trim', [[a[0], a[1], front + 0.04], [b[0], b[1], front + 0.04], [b[0], b[1] + 0.2, front + 0.04], [a[0], a[1] + 0.2, front + 0.04]], pale);
    }
    for (const side of [-1, 1]) {
      const edge = c + side * half;
      const high = at(side < 0 ? 0 : segments)[1];
      face(out, 'body', [[edge, FLOOR, back], [edge, FLOOR, front], [edge, high, front], [edge, high, back]], shaded, [-side, 0, 0]);
    }
    x = c + half;
  }
  both([[x, FLOOR], [x1, FLOOR], [x1, top], [x, top]], cream);
  face(out, 'trim', [[x0, top, back], [x1, top, back], [x1, top, front], [x0, top, front]], pale, [0, 1, 0]);
}

/** Entrance: a low arcaded gallery between the two tall blocks, higher over the middle arch. */
function entrance(out, segments, detail) {
  const { front, back, x } = COURT;
  const side = { half: 0.98, spring: 3.35, rise: 0.5 };
  const left = [{ c: -1.75, ...side }, { c: 0.85, ...side }];
  const right = [{ c: 11.55, ...side }, { c: 14.25, ...side }];
  const middle = { c: 6.2, half: 2.2, spring: 3.35, rise: 0.65 };
  const round = detail === 0 ? 2 : segments;
  screenWall(out, [x[0], 1.9], 5.5, [front - 0.6, front], detail === 0 ? [] : left, round, detail);
  screenWall(out, [10.5, x[1]], 5.5, [front - 0.6, front], detail === 0 ? [] : right, round, detail);
  screenWall(out, [1.9, 10.5], 6.8, [front - 0.85, front + 0.25], [middle], round, detail);
  for (const [edge, n] of [[1.9, -1], [10.5, 1]])
    face(out, 'body', [[edge, FLOOR, front - 0.85], [edge, FLOOR, front + 0.25], [edge, 6.8, front + 0.25], [edge, 6.8, front - 0.85]], cream, [n, 0, 0]);
  // Gallery floor, roof and its open side towards the court.
  box(out, 'plinth', [x[0], site.foot, 58.9], [x[1], FLOOR, front + 0.3], ground);
  face(out, 'roof', [[x[0], 5, back], [x[1], 5, back], [x[1], 5, front - 0.5], [x[0], 5, front - 0.5]], roof, [0, 1, 0]);
  if (detail === 0) return;
  face(out, 'body', [[x[0], 4.7, back], [x[1], 4.7, back], [x[1], 4.7, front - 0.5], [x[0], 4.7, front - 0.5]], shaded, [0, -1, 0]);
  if (detail > 1) screenWall(out, x, 5.5, [back - 0.6, back], [...left, middle, ...right], round, 1);
  // Tall flat niches in the outer blocks and the dark joint beside each inner block.
  const niche = (c, half) => archPanel(out, [22.45, 64.49], [-18.27, 64.375], 22.45 - c, half, FLOOR, 5.7, detail === 1 ? 3 : 10, 1);
  niche(-9.6, 2.3);
  niche(20.75, 1.05);
  for (const c of [-6, 18.75])
    face(out, 'glass', [[c - 0.18, FLOOR, 64.53], [c + 0.18, FLOOR, 64.53], [c + 0.18, WING, 64.53], [c - 0.18, WING, 64.53]], closed);
  // Doors at the far end of the court.
  for (const [c, half, top] of [[7.4, 0.95, 3.1], [5.3, 0.45, 3], [9.5, 0.45, 3]]) {
    const z = 39.39 + ((c + 1.69) / 18.41) * 1.067 + 0.06;
    face(out, 'glass', [[c - half, 0.3, z - 0.05], [c + half, 0.3, z + 0.05], [c + half, top, z + 0.05], [c - half, top, z - 0.05]], c === 7.4 ? closed : light);
  }
}

/** Low steps on both sides of the middle arch. */
function stairs(out, detail) {
  const count = detail === 0 ? 1 : 3;
  for (let i = 0; i < count; i++) {
    const y = (FLOOR * (i + 1)) / (count + 1);
    const z = COURT.front + 0.3 + 0.36 * (count - i);
    box(out, 'plinth', [3.2, site.foot, COURT.front + 0.2], [9.2, y, z], ground);
    if (detail > 1) box(out, 'plinth', [3.2, site.foot, 58.9 - 0.36 * (count - i)], [9.2, y, 59], ground);
  }
}

const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const outline = site.outline;
// The mapped outline with the entrance court cut open to the front.
const LOWER = [
  ...outline.slice(0, 19),
  [15.9, 64.4714],
  [15.8513, 59.945],
  [16.7201, 40.4574],
  [-1.689, 39.3898],
  [-2.7707, 58.7308],
  [-3.05, 64.4179],
  ...outline.slice(19),
];
// Tall blocks on both sides of the court, joined behind it.
const COURT_WINGS = [
  [-14.5, 37],
  [22.576, 37],
  [22.4499836, 64.4899762],
  [15.9, 64.4714],
  [15.8513, 59.945],
  [16.7201, 40.4574],
  [-1.689, 39.3898],
  [-2.7707, 58.7308],
  [-3.05, 64.4179],
  [-14.5, 64.3855],
];
const REAR = [
  ...outline.slice(0, 16),
  [52.3134212, 13.75],
  [21.5, 13.75],
  [21.5, 33],
  [-43.9125, 33],
  ...outline.slice(-2),
];

function build(out, segments, detail) {
  // Arcades fill the mapped outline round the entrance court and the grass court.
  const base = [[LOWER, GRASS_COURT]];
  walls(out, base, site.foot, FLOOR, 'plinth', ground);
  walls(out, base, FLOOR, TERRACE, 'body', cream);
  roofCap(out, base[0], TERRACE, 'roof', roof);
  for (const [a, b] of [
    [[52.3134, 43.0041], [22.5618, 42.9118]],
    [[52.3134, 13.75], [52.3134, 43.0041]],
    [[-18.2704, 64.3749], [-18.2911, 42.0777]],
    [[-14.5, 64.3855], [-18.2704, 64.3749]],
  ])
    parapet(out, a, b, TERRACE, 0.7, detail);
  if (detail > 0)
    for (const [i, a] of GRASS_COURT.entries())
      parapet(out, a, GRASS_COURT[(i + 1) % 4], TERRACE, 0.7, 0);
  for (const [ring, foot, top, tint, merlons] of [
    [[[-43.9559, 41.9757], [-43.93, 36.9], [-18.2958, 36.9], [-18.2911, 42.0777]], TERRACE - 0.01, GARDEN, cream, true],
    [COURT_WINGS, TERRACE - 0.01, WING, cream, false],
    [REAR, TERRACE - 0.01, RANGE, cream, true],
    // Stepped fronts of the foyer left of the lobby block.
    [rect(-43.9, -22.5, 32.9, 37), GARDEN - 0.01, 11, cream, false],
    [rect(-19.6, -3, 32.9, 37.1), TERRACE - 0.01, RANGE, cream, true],
    [rect(-15.7, -7.3, 37, 39.2), TERRACE - 0.01, 11.5, cream, true],
    // Block behind the hall on the mapped projection of the rear wall.
    [rect(-7.5, 9.1, -73.2, -56), RANGE - 0.1, 22.5, cream, true],
  ]) {
    block(out, [[ring]], foot, top, tint);
    if (merlons) crenels(out, ring, top - 0.02, detail);
  }
  // Battlements only on the garden sides of the court wings.
  if (detail > 0) {
    crenelRow(out, [-14.5, 64.3855], [-14.5, 39.2], WING - 0.02, detail);
    crenelRow(out, [22.55, 42.9], [22.45, 64.49], WING - 0.02, detail);
  }
  hallDome(out, detail);
  domedBlocks(out, detail);
  arcades(out, detail);
  entrance(out, segments, detail);
  stairs(out, detail);
}
export const buildSkyline = (out) => build(out, 2, 0);
export const buildDistrict = (out) => build(out, 3, 1);
export const buildMaster = (out) => build(out, 10, 2);
