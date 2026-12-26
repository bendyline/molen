/**
 * Estádio Brinco de Ouro da Princesa. Model +X is east and +Z is south; the pitch lies 0.5 m above y=0.
 *
 * The bowl runs between two ovals fitted to OpenStreetMap relation 13958095: a point of a stand is
 * given by its direction `t` (0 = south, a quarter turn = east) and its share `s` of the way from the
 * inner oval (0) to the outer (1). The raised "tobogã" is the east side, the roofed stand the west.
 */
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  green: { graph: 'concrete_plain', slot: 'trim', roughness: 0.89, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.73, metallic: 0.11 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.13 },
  turf: {
    localRef: 'palette:#ffffff',
    name: 'grass pitch and field markings',
    slot: 'foundation',
    roughness: 0.91,
    metallic: 0,
  },
};

const srgb = (hex) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const SEAT = srgb('#4f9a78');
const SEAT_DEEP = srgb('#46906e');
const RISER = srgb('#3b7a5e');
const AISLE = srgb('#d9d8cd');
const PALE = srgb('#d3d0c5');
const CONCRETE = srgb('#b9b5a9');
const CLADDING = srgb('#a2aaa2');
const SHADE = srgb('#5d655f');
const TEAL = srgb('#3f8a78');
const BAND = srgb('#dfe5df');
const LIME = srgb('#a9c987');
const SHEET = srgb('#c3cdc8');
const GRASS = srgb('#76a05a');
const MOWN = srgb('#84ac64');
const LINE = srgb('#eeeee4');
const METAL = srgb('#aab0ae');
const LAMP = srgb('#e6e8e2');

const RAD = Math.PI / 180;
/** The two mapped ovals: half sizes and centre, meters from the anchor. */
const INNER = { a: 64.1, b: 92.7, x: -1.7, z: 0.3 };
const OUTER = { a: 86.35, b: 110.2, x: 0.75, z: -0.4 };
const FOUNDATION = -6;
/** Rim of the bowl, and the arcs of the two special stands (degrees). */
const RIM = 11.5;
const EAST = [48.5, 131.5];
const WEST = [238, 302];

const power = (v) => Math.sign(v) * Math.abs(v) ** (2 / 2.2);
const oval = (o, t) => [o.x + o.a * power(Math.sin(t * RAD)), o.z + o.b * power(Math.cos(t * RAD))];
function P(t, s, y) {
  const [ix, iz] = oval(INNER, t);
  const [ox, oz] = oval(OUTER, t);
  return [ix + (ox - ix) * s, y, iz + (oz - iz) * s];
}
const LOOK = {
  up: () => [0, 1, 0],
  down: () => [0, -1, 0],
  in: ([x, , z]) => [-x, 0, -z],
  out: ([x, , z]) => [x, 0, z],
  left: ([x, , z]) => [-z, 0, x],
  right: ([x, , z]) => [z, 0, -x],
};
/** One quad, turned to look `way`. */
function face(out, slot, points, way, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const want = LOOK[way](points[0]);
  const turned = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0;
  quad(out, slot, turned ? [...points].reverse() : points, turned ? n.map((v) => -v) : n, color);
}
/** A band round an arc, from (s0, y0) to (s1, y1). */
function band(out, slot, cells, [s0, y0], [s1, y1], way, color) {
  for (const { a, b, aisle } of cells)
    face(out, slot, [P(a, s0, y0), P(b, s0, y0), P(b, s1, y1), P(a, s1, y1)], way, typeof color === 'function' ? color(aisle) : color);
}
/** `n` seat blocks along an arc, each cut in `parts` for the curve, with stairs between them. */
function blocks([from, to], n, parts, stair) {
  const step = (to - from) / n;
  return Array.from({ length: n }, (_, i) => {
    const a = from + i * step;
    const lo = a + (i ? stair / 2 : 0);
    const hi = a + step - (i < n - 1 ? stair / 2 : 0);
    const seats = Array.from({ length: parts }, (_, k) => ({
      a: lo + ((hi - lo) * k) / parts,
      b: lo + ((hi - lo) * (k + 1)) / parts,
    }));
    return i < n - 1 && stair ? [...seats, { a: hi, b: hi + stair, aisle: true }] : seats;
  }).flat();
}
/** Stepped seating from (s0, y0) to (s1, y1): treads and risers, the stairs pale. */
function seats(out, cells, [s0, y0], [s1, y1], rows) {
  for (let r = 0; r < rows; r++) {
    const [u, v] = [r / rows, (r + 1) / rows].map((k) => s0 + (s1 - s0) * k);
    const y = y0 + ((y1 - y0) * r) / Math.max(1, rows - 1);
    const next = y0 + ((y1 - y0) * (r + 1)) / Math.max(1, rows - 1);
    band(out, 'green', cells, [u, y], [v, y], 'up', (aisle) => (aisle ? AISLE : r % 2 ? SEAT_DEEP : SEAT));
    if (r < rows - 1)
      band(out, 'green', cells, [v, y], [v, next], 'in', (aisle) => (aisle ? PALE : RISER));
  }
}
/** An upright concrete blade along a radius, between two heights given by `s`. */
function blade(out, slot, t, thick, stations, low, high, color) {
  const w = thick / 2 / 0.0175 / 98;
  for (let i = 1; i < stations.length; i++) {
    const [u, v] = [stations[i - 1], stations[i]];
    for (const [k, way] of [[t - w, 'right'], [t + w, 'left']])
      face(out, slot, [P(k, u, low(u)), P(k, v, low(v)), P(k, v, high(v)), P(k, u, high(u))], way, color);
    face(out, slot, [P(t - w, u, high(u)), P(t + w, u, high(u)), P(t + w, v, high(v)), P(t - w, v, high(v))], 'up', color);
    face(out, slot, [P(t - w, u, low(u)), P(t + w, u, low(u)), P(t + w, v, low(v)), P(t - w, v, low(v))], 'down', color);
  }
  for (const [s, way] of [[stations[0], 'in'], [stations.at(-1), 'out']])
    face(out, slot, [P(t - w, s, low(s)), P(t + w, s, low(s)), P(t + w, s, high(s)), P(t - w, s, high(s))], way, color);
}
const spread = ([from, to], n) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1));

/** The plain oval: front wall, one tier of seats, a walk under a thin ledge and the flaring rim. */
function bowl(out, cells, rows, { brackets = [], posts = [] } = {}) {
  band(out, 'concrete', cells, [0, 0.5], [0, 1.5], 'in', PALE);
  if (rows > 1) seats(out, cells, [0, 1.5], [0.8, 8], rows);
  else band(out, 'green', cells, [0, 1.5], [0.8, 8], 'up', SEAT);
  band(out, 'concrete', cells, [0.8, 8], [0.97, 8], 'up', CONCRETE);
  band(out, 'green', cells, [0.97, 8], [0.97, RIM - 0.35], 'in', RISER);
  band(out, 'concrete', cells, [0.84, RIM - 0.35], [0.97, RIM - 0.35], 'down', CONCRETE);
  band(out, 'concrete', cells, [0.84, RIM - 0.35], [0.84, RIM], 'in', TEAL);
  band(out, 'concrete', cells, [0.84, RIM], [1, RIM], 'up', PALE);
  for (const t of posts)
    blade(out, 'concrete', t, 0.35, [0.855, 0.87], () => 7.98, () => RIM - 0.33, PALE);
  skirt(out, cells, RIM, brackets);
}
/** The outer face: a clad wall set back under the pale rim that flares out over it. */
function skirt(out, cells, top, brackets) {
  band(out, 'concrete', cells, [1, 8], [1, top], 'out', PALE);
  band(out, 'concrete', cells, [0.9, 6.9], [1, 8], 'down', CONCRETE);
  band(out, 'concrete', cells, [0.9, 2.2], [0.9, 6.9], 'out', CLADDING);
  band(out, 'concrete', cells, [0.9, FOUNDATION], [0.9, 2.2], 'out', CONCRETE);
  for (const t of brackets)
    blade(out, 'concrete', t, 0.45, [0.89, 0.99], (s) => 5.2 + (s - 0.89) * 20, (s) => 6.95 + (s - 0.9) * 11, PALE);
}

/** The raised east stand: a raked deck on concrete frames that leans out past the rim. */
const DECK = { front: 0.25, back: 1.06, end: 1.1, low: 9.8, high: 25, board: 30.4 };
const rake = (s) => DECK.low + ((s - DECK.front) * (DECK.high - DECK.low)) / (DECK.back - DECK.front);
function toboga(out, lower, cells, lowRows, rows, frames, booth) {
  band(out, 'concrete', cells, [0, 0.5], [0, 1.5], 'in', PALE);
  if (lowRows > 1) seats(out, lower, [0, 1.5], [0.28, 4.1], lowRows);
  else band(out, 'green', lower, [0, 1.5], [0.28, 4.1], 'up', (aisle) => (aisle ? AISLE : SEAT));
  band(out, 'concrete', cells, [0.28, 4.1], [0.42, 4.1], 'up', CONCRETE);
  band(out, 'concrete', cells, [0.42, 4.1], [0.42, 6.4], 'in', CONCRETE);
  band(out, 'concrete', cells, [0.42, 6.4], [0.42, rake(0.42) - 1.1], 'in', SHADE);
  // Deck: seats above, its underside below, a pale board along the front and the top.
  if (rows > 1) seats(out, cells, [DECK.front, DECK.low], [DECK.back, DECK.high], rows);
  else
    band(out, 'green', cells, [DECK.front, DECK.low], [DECK.back, DECK.high], 'up', (aisle) => (aisle ? AISLE : SEAT));
  band(out, 'concrete', cells, [DECK.front, rake(DECK.front) - 1], [DECK.front, DECK.low], 'in', PALE);
  band(out, 'concrete', cells, [DECK.front, rake(DECK.front) - 1], [DECK.end, rake(DECK.end) - 1.6], 'down', CONCRETE);
  // Two rows of boards stand on the top step.
  const middle = (DECK.high + DECK.board) / 2;
  band(out, 'roof', cells, [DECK.back, DECK.high], [DECK.back, middle], 'in', BAND);
  band(out, 'roof', cells, [DECK.back, middle], [DECK.back, DECK.board], 'in', LIME);
  band(out, 'roof', cells, [DECK.back, DECK.board], [DECK.end, DECK.board], 'up', LIME);
  band(out, 'concrete', cells, [DECK.end, rake(DECK.end) - 1.6], [DECK.end, DECK.board], 'out', PALE);
  // The bowl's own wall goes on below the deck.
  band(out, 'concrete', cells, [0.9, FOUNDATION], [0.9, 11], 'out', CONCRETE);
  band(out, 'concrete', cells, [0.42, 11], [0.9, 11], 'up', CONCRETE);
  const crest = (s) => (s < DECK.back - 0.02 ? rake(s) + 1.6 : DECK.board);
  for (const t of EAST)
    blade(out, 'concrete', t, 0.6, [DECK.front, 0.62, DECK.back - 0.03, DECK.end], (s) => rake(s) - 1.7, crest, PALE);
  for (const t of spread([EAST[0] + 0.4, EAST[1] - 0.4], frames)) {
    blade(out, 'concrete', t, 0.6, [0.6, 0.85, DECK.end - 0.01], (s) => rake(s) - (s < 0.9 ? 4 : 2.4), (s) => rake(s) - 1.2, CONCRETE);
    blade(out, 'concrete', t, 0.9, [0.95, 1], () => FOUNDATION, (s) => rake(s) - 2.2, CONCRETE);
  }
  if (booth) {
    // The awning over the boxes at the middle of the front.
    const [x] = P(90, DECK.front, 0);
    const [z0, z1] = [-14.5, 12.5];
    face(out, 'roof', [[x - 0.4, 11.4, z0], [x - 0.4, 11.4, z1], [x + 4.6, 14.4, z1], [x + 4.6, 14.4, z0]], 'up', BAND);
    face(out, 'roof', [[x - 0.4, 11.1, z0], [x - 0.4, 11.1, z1], [x + 4.6, 14.1, z1], [x + 4.6, 14.1, z0]], 'down', BAND);
    box(out, 'green', [x - 0.6, 9, z0], [x - 0.3, 11.4, z1], TEAL);
  }
}

/** The west stand: one tier, cabins along the back and a flat roof on curved brackets. */
const COVER = { front: 0.42, wall: 0.66, y: 11.6, thick: 0.6 };
function covered(out, cells, rows, ribs) {
  band(out, 'concrete', cells, [0, 0.5], [0, 1.5], 'in', PALE);
  if (rows > 1) seats(out, cells, [0, 1.5], [0.56, 6.6], rows);
  else band(out, 'green', cells, [0, 1.5], [0.56, 6.6], 'up', (aisle) => (aisle ? AISLE : SEAT));
  band(out, 'concrete', cells, [0.56, 6.6], [COVER.wall, 6.6], 'up', CONCRETE);
  band(out, 'concrete', cells, [COVER.wall, 6.6], [COVER.wall, 7.7], 'in', PALE);
  band(out, 'green', cells, [COVER.wall, 7.7], [COVER.wall, 9.7], 'in', RISER);
  band(out, 'concrete', cells, [COVER.wall, 9.7], [COVER.wall, COVER.y], 'in', PALE);
  const top = COVER.y + COVER.thick;
  band(out, 'roof', cells, [COVER.front, COVER.y], [COVER.wall, COVER.y], 'down', PALE);
  band(out, 'roof', cells, [COVER.front, COVER.y - 0.35], [COVER.front, top], 'in', TEAL);
  band(out, 'roof', cells, [COVER.front, top], [1, top], 'up', SHEET);
  skirt(out, cells, top, ribs.length > 8 ? spread(WEST, 9).slice(1, -1) : []);
  for (const t of WEST)
    blade(out, 'concrete', t, 0.6, [COVER.front, 0.99], (s) => (s < 0.5 ? 10.6 : 6.4), () => top - 0.05, PALE);
  for (const t of ribs) {
    blade(out, 'concrete', t, 0.5, [0.6, COVER.wall], () => 6.6, () => COVER.y + 0.02, PALE);
    blade(out, 'concrete', t, 0.5, [0.44, 0.52, 0.6], (s) => (s < 0.5 ? 11.4 : s < 0.58 ? 10.9 : 9.4), () => COVER.y + 0.02, PALE);
  }
}

function field(out, detail) {
  // The grass reaches a little under the front wall.
  const n = [16, 28, 48][detail];
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => P((360 * k) / n, 0.03, 0.5));
    out.addTriangle('turf', 'palette:#ffffff', [[INNER.x, 0.5, INNER.z], a, b], [0, 1, 0], [[0, 0], [1, 0], [1, 1]], GRASS);
  }
  // The mapped pitch, 105 by 68 m of it marked out.
  const [cx, cz] = [-3.1, 1.2];
  const flat = (x0, z0, x1, z1, y, color) =>
    face(out, 'turf', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]].map(([x, h, z]) => [cx + x, h, cz + z]), 'up', color);
  if (!detail) return flat(-34, -52.5, 34, 52.5, 0.6, MOWN);
  for (let i = 0; i < 7; i++) flat(-34, -52.5 + i * 15, 34, -45 + i * 15, 0.55, MOWN);
  const w = 0.14;
  for (const z of [-52.5, 0, 52.5]) flat(-34, z - w, 34, z + w, 0.62, LINE);
  for (const x of [-34, 34]) flat(x - w, -52.5, x + w, 52.5, 0.62, LINE);
  if (detail < 2) return;
  for (const side of [-1, 1]) {
    for (const [half, deep] of [[20.16, 16.5], [9.16, 5.5]]) {
      const z = side * (52.5 - deep);
      flat(-half, z - w, half, z + w, 0.62, LINE);
      for (const x of [-half, half]) flat(x - w, Math.min(z, side * 52.94), x + w, Math.max(z, side * 52.94), 0.62, LINE);
    }
    const goal = (x, y) => [cx + x, y, cz + side * 52.7];
    for (const [a, b] of [[goal(-3.66, 0.5), goal(-3.66, 2.94)], [goal(3.66, 0.5), goal(3.66, 2.94)], [goal(-3.72, 2.94), goal(3.72, 2.94)]])
      tube(out, 'steel', a, b, 0.09, LAMP, 6);
  }
  const circle = Array.from({ length: 28 }, (_, i) => (i * Math.PI) / 14);
  circle.forEach((a, i) => {
    const b = circle[(i + 1) % 28];
    const at = (t, r) => [cx + Math.sin(t) * r, 0.62, cz + Math.cos(t) * r];
    face(out, 'turf', [at(a, 9.0), at(b, 9.0), at(b, 9.28), at(a, 9.28)], 'up', LINE);
  });
  // Team benches before the covered stand.
  for (const z of [-22, 0.5, 19]) box(out, 'green', [cx - 41.5, 0.5, cz + z - 5.5], [cx - 39.6, 2.6, cz + z + 5.5], TEAL);
}

/** Four lamp masts outside the oval, their heads turned to the pitch. */
function masts(out, detail) {
  for (const [x, z] of [[80, -104], [80, 98], [-80, -102], [-80, 102]]) {
    tube(out, 'steel', [x, FOUNDATION, z], [x, 36.4, z], 0.5, METAL, [3, 4, 8][detail]);
    const d = Math.hypot(x, z);
    const [u, v] = [-z / d, x / d];
    const lamp = (half, y, ahead, width, depth, color) =>
      beam(out, 'steel', [x - u * half - (x / d) * ahead, y, z - v * half - (z / d) * ahead], [x + u * half - (x / d) * ahead, y, z + v * half - (z / d) * ahead], width, depth, color);
    lamp(3.3, 39, 0, 0.5, 5.4, METAL);
    if (detail === 2) for (const y of [37.2, 39, 40.8]) lamp(3.1, y, 0.32, 0.16, 1.1, LAMP);
  }
}

function stadium(out, detail) {
  const south = [WEST[1] - 360, EAST[0]];
  const north = [EAST[1], WEST[0]];
  const cells = (arc, n, stair = 1.05) =>
    detail === 2 ? blocks(arc, n, 2, stair) : detail ? blocks(arc, n, 1, stair * 1.15) : blocks(arc, Math.max(3, Math.round(n * 0.6)), 1, 0);
  const rows = [1, 3, 7][detail];
  const fins = (arc) => (detail === 2 ? spread(arc, 13).slice(1, -1) : []);
  field(out, detail);
  for (const arc of [south, north]) bowl(out, cells(arc, 9), rows, { brackets: fins(arc), posts: fins(arc) });
  toboga(out, cells(EAST, 9), cells(EAST, 11, 0.9), [1, 1, 3][detail], [1, 4, 12][detail], [3, 6, 11][detail], detail > 0);
  covered(out, cells(WEST, detail ? 8 : 5), [1, 3, 6][detail], detail ? spread([WEST[0] + 4, WEST[1] - 4], detail === 2 ? 12 : 6) : []);
  masts(out, detail);
}

const LAYERS = { over: ['concrete', 'green', 'roof', 'steel'], grade: FOUNDATION };
export const buildMaster = layered(outward((out) => stadium(out, 2), { bowl: true, maxTriangles: 16000 }), LAYERS);
export const buildDistrict = layered(outward((out) => stadium(out, 1), { bowl: true, maxTriangles: 4000 }), LAYERS);
export const buildSkyline = layered(outward((out) => stadium(out, 0), { bowl: true, maxTriangles: 1000 }), LAYERS);
