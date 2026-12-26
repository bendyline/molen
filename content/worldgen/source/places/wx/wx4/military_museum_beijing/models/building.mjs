/**
 * Military Museum of the Chinese People's Revolution, Beijing (1959, rebuilt behind its front 2012 to 2017): a stepped
 * centre of seven storeys with a spire and the army's star in a gold ring, four-storey wings, lower side pavilions
 * that frame a forecourt, and a new north front with a loggia of six piers.
 *
 * Frame (footprint.json): origin in the middle of the mapped outline, +Z to the south (the main front), +X to the
 * east, Y = 0 the forecourt. Heights come from two photographs of the front with cameras fitted together, held to the
 * published total of 94.7 m and the 6 m of the star's ring; widths from the same fit and the mapped outline. The north
 * front follows one photograph. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, fbox, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_granite', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.42 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.82 },
  ground: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.16, metallic: 0.1 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const STONE = rgb('cdc5b8'),
  STONE2 = rgb('c2b9ab'),
  PALE = rgb('d6cfc3'),
  JOINT = rgb('8f877a'),
  NORTH = rgb('c5c1b9'),
  GOLD = rgb('b3904a'),
  GOLD2 = rgb('9a7a3a'),
  ORANGE = rgb('b9743f'),
  UNDER = rgb('55402b'),
  TERRA = rgb('c4773f'),
  GLASS = rgb('3f5668'),
  GLASS2 = rgb('7c9caa'),
  BAR = rgb('5d666a'),
  BRONZE = rgb('5b4a2c'),
  BRIGHT = rgb('d0a040'),
  COPPER = rgb('a8683f'),
  SIGN = rgb('2f3331'),
  RED = rgb('8e2620'),
  MARBLE = rgb('e8e5de'),
  DARK = rgb('2a2b2b'),
  ROOF = rgb('a9a79f'),
  PAVING = rgb('b4b0a7'),
  PAVING2 = rgb('a49f95'),
  LAWN = rgb('6f7f4b'),
  HEDGE = rgb('4f6239'),
  WATER = rgb('6d8a92');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scatter = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + 1.9) * 43758.5453;
  return v - Math.floor(v);
};
const LIFT = [0.14, 0.1, 0.06, 0.035];
const FOOT = -1.5;
const rect = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/**
 * A wall with a grid of windows. cols and rows list the openings; the glass stands back by `depth` behind real
 * reveals at the two near levels and lies on the wall at the far ones.
 */
function gridWall(out, detail, F, [u0, u1], [y0, y1], cols, rows, { color = STONE, depth = 0.4, bars = [3, 5], seed = 0, joints = true, plain = false } = {}) {
  const pane = (i, j) => mix(GLASS, GLASS2, 0.75 * scatter(i + seed, j + 3));
  if (detail < (plain ? 3 : 2)) {
    rect(out, 'wall', F, u0, u1, y0, y1, 0, color);
    cols.forEach(([a, b], i) => {
      if (detail === 0 && i % 2 === 0 && cols[i + 1] && cols[i + 1][0] - b < 1.2) return;
      const left = detail === 0 && i && a - cols[i - 1][1] < 1.2 ? cols[i - 1][0] : a;
      if (detail === 0) rect(out, 'glass', F, left, b, rows[0][0], rows[rows.length - 1][1], LIFT[0], mix(GLASS, color, 0.35));
      else rows.forEach(([c, d], j) => rect(out, 'glass', F, a, b, c, d, LIFT[detail], pane(i, j)));
    });
    return;
  }
  // Upright strips of wall beside the openings, and the pieces over and under them.
  const edges = [u0, ...cols.flat(), u1];
  for (let i = 0; i < edges.length; i += 2) if (edges[i + 1] - edges[i] > 0.01) rect(out, 'wall', F, edges[i], edges[i + 1], y0, y1, 0, color);
  cols.forEach(([a, b], i) => {
    const heights = [y0, ...rows.flat(), y1];
    for (let j = 0; j < heights.length; j += 2) if (heights[j + 1] - heights[j] > 0.01) rect(out, 'wall', F, a, b, heights[j], heights[j + 1], 0, color);
    rows.forEach(([c, d], j) => {
      quad4(out, 'trim', F.P(a, c, 0), F.P(a, c, -depth), F.P(a, d, -depth), F.P(a, d, 0), STONE2);
      quad4(out, 'trim', F.P(b, c, -depth), F.P(b, c, 0), F.P(b, d, 0), F.P(b, d, -depth), STONE2);
      quad4(out, 'trim', F.P(a, c, 0), F.P(b, c, 0), F.P(b, c, -depth), F.P(a, c, -depth), PALE);
      quad4(out, 'trim', F.P(a, d, -depth), F.P(b, d, -depth), F.P(b, d, 0), F.P(a, d, 0), STONE2);
      rect(out, 'glass', F, a, b, c, d, -depth, pane(i, j));
      const [nx, ny] = detail === 3 ? bars : [1, 2],
        w = detail === 3 ? 0.045 : 0.07;
      for (const k of range(nx - 1)) {
        const u = a + ((b - a) * (k + 1)) / nx;
        rect(out, 'paint', F, u - w, u + w, c, d, -depth + LIFT[detail], BAR);
      }
      for (const k of range(ny - 1)) {
        const y = c + ((d - c) * (k + 1)) / ny;
        rect(out, 'paint', F, a, b, y - w, y + w, -depth + LIFT[detail], BAR);
      }
      if (detail === 3) {
        fbox(out, 'trim', F, a - 0.12, b + 0.12, c - 0.22, c, -0.05, 0.1, PALE, { bottom: true });
        if (joints && j < rows.length - 1 && rows[j + 1][0] - d > 2)
          for (const k of range(2)) rect(out, 'paint', F, a + ((b - a) * (k + 1)) / 3 - 0.02, a + ((b - a) * (k + 1)) / 3 + 0.02, d + 0.15, rows[j + 1][0] - 0.35, LIFT[3], JOINT);
      }
    });
  });
}

/** A pilaster with a fluted cap; clay-red tile block over it when `block` gives its height. */
function pilaster(out, detail, F, u, w, y0, y1, { cap = 1.4, d = 0.3, color = STONE } = {}) {
  fbox(out, 'trim', F, u - w / 2, u + w / 2, y0, y1 - cap + 0.03, -0.05, d, color);
  fbox(out, 'trim', F, u - w / 2 - 0.3, u + w / 2 + 0.3, y1 - cap, y1, -0.05, d + 0.15, PALE, { bottom: true });
  if (detail === 3)
    for (const k of range(6)) {
      const x = u - w / 2 + (w * (k + 0.5)) / 6;
      rect(out, 'paint', F, x - 0.05, x + 0.05, y1 - cap + 0.25, y1 - 0.35, d + 0.15 + LIFT[3], JOINT);
    }
}

/** Mouldings: boxes [y0, y1, projection] along a face. */
const courses = (out, F, u0, u1, list, color = PALE) => {
  for (const [y0, y1, d] of list) fbox(out, 'trim', F, u0 - d, u1 + d, y0, y1, -0.05, d, color, { bottom: true });
};

/** Four mitred sheets between two rectangles [x0, z0, x1, z1] at two heights. */
function skirt(out, slot, a, ya, b, yb, color, sides = 'frbl') {
  const c = ([x0, z0, x1, z1], y) => [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
  const p = c(a, ya),
    q = c(b, yb);
  range(4).forEach((i) => {
    if (sides.includes('frbl'[i])) quad4(out, slot, p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i], color);
  });
}
const grow = ([x0, z0, x1, z1], d) => [x0 - d, z0 - d, x1 + d, z1 + d];

/** The projecting eave of glazed tiles over a rectangular block, with its frieze and flat roof. */
function eave(out, detail, block, y0, y1, reach, { frieze = 1.4, sides = 'frbl', gold = GOLD, blocks = null, roof = true } = {}) {
  const edge = grow(block, reach);
  if (detail > 0) {
    skirt(out, 'tile', grow(block, 0.1), y0 - frieze, grow(block, 0.1), y0 - frieze + 0.22, ORANGE, sides);
    skirt(out, 'tile', grow(block, 0.32), y0 - 0.42, grow(block, 0.32), y0, UNDER, sides);
    skirt(out, 'tile', grow(block, 0.05), y0 - 0.42, grow(block, 0.32), y0 - 0.42, UNDER, sides);
  }
  skirt(out, 'tile', grow(block, -0.05), y0, edge, y0, UNDER, sides);
  skirt(out, 'tile', edge, y0, grow(edge, 0.08), y1, gold, sides);
  skirt(out, 'tile', grow(edge, 0.08), y1, grow(block, -0.6), y1 + 0.45, GOLD2, sides);
  if (roof) {
    // The roof reaches the edge of the block where another block stands instead of an eave.
    const [a, b, c, d] = grow(block, -0.6).map((v, i) => (sides.includes('lbrf'[i]) ? v : block[i]));
    quad4(out, 'ground', [a, y1 + 0.44, d], [c, y1 + 0.44, d], [c, y1 + 0.44, b], [a, y1 + 0.44, b], ROOF);
  }
  if (blocks && detail >= 2) for (const [F, list] of blocks) for (const u of list) fbox(out, 'tile', F, u - 0.55, u + 0.55, y0 - frieze + 0.05, y0 - 0.4, 0, 0.3, ORANGE, { bottom: true });
  // Drip tiles along the edge.
  if (detail === 3) {
    const [a, b, c, d] = grow(edge, 0.08);
    for (const [F, on] of [[wallFace([a, d], [c, d]), 'f'], [wallFace([c, d], [c, b]), 'r'], [wallFace([a, b], [a, d]), 'l']]) {
      if (!sides.includes(on)) continue;
      const n = Math.min(80, Math.round(F.length / 1.1));
      for (const k of range(n)) {
        const u = (F.length * (k + 0.5)) / n;
        rect(out, 'tile', F, u - 0.12, u + 0.12, y0 + 0.04, y1 - 0.08, LIFT[3], k % 2 ? GOLD2 : mix(GOLD, ORANGE, 0.4));
      }
    }
  }
}

/** The four faces of a block, seen from outside: front, right, back, left. */
const faces = ([x0, z0, x1, z1]) => [wallFace([x0, z1], [x1, z1]), wallFace([x1, z1], [x1, z0]), wallFace([x1, z0], [x0, z0]), wallFace([x0, z0], [x0, z1])];

// ---------------------------------------------------------------- plan
const FRONT = 66.5,
  REAR = -89,
  HALF = 81,
  END = 108.2,
  WING = [[2.3, 7.1], [10.3, 14.9], [17.9, 22.7], [25.95, 30.7]],
  PITCH = 7.85;
const pair = (c) => [[c - 2.25, c - 0.2], [c + 0.2, c + 2.25]];

// ---------------------------------------------------------------- the front wings
function wings(out, detail) {
  for (const side of [-1, 1]) {
    const F = side < 0 ? wallFace([-HALF, FRONT], [-26, FRONT]) : wallFace([26, FRONT], [HALF, FRONT]),
      u = (x) => (side < 0 ? HALF - x : x - 26),
      bays = range(7).map((k) => u(30.5 + PITCH * k)).sort((a, b) => a - b);
    gridWall(out, detail, F, [0, F.length], [FOOT, 32.4], bays.flatMap(pair), WING, { seed: side * 40 });
    if (detail === 0) continue;
    courses(out, F, 0, F.length, [[23.7, 24.3, 0.22], [24.3, 24.85, 0.36], [24.85, 25.3, 0.52]]);
    fbox(out, 'trim', F, 0, F.length, FOOT, 1.9, -0.05, 0.18, STONE2);
    if (detail < 2) continue;
    for (const k of range(6)) {
      const c = (bays[k] + bays[k + 1]) / 2;
      pilaster(out, detail, F, c, 2, 1.9, 22.8);
      pilaster(out, detail, F, c, 2.1, 25.3, 30.85, { cap: 0.45, d: 0.25 });
      if (detail === 3) rect(out, 'paint', F, c - 0.06, c + 0.06, 25.6, 30.2, 0.25 + LIFT[3], JOINT);
    }
  }
}

// ---------------------------------------------------------------- the body behind, its roof and the north front
function hall(out, detail) {
  const body = [-HALF, -60, HALF, FRONT],
    north = [-HALF, REAR, HALF, -60];
  const F = wallFace([-HALF, FRONT], [HALF, FRONT]);
  const at = [...range(6).flatMap((k) => [30.5 + PITCH * (k + 0.5), -(30.5 + PITCH * (k + 0.5))])].map((x) => x + HALF);
  // Side walls over the roofs of the pavilions.
  for (const [a, b] of [[[HALF, FRONT], [HALF, REAR]], [[-HALF, REAR], [-HALF, FRONT]]]) rect(out, 'wall', wallFace(a, b), 0, FRONT - REAR, 24, 32.4, 0, STONE);
  eave(out, detail, body, 32.3, 33.1, 1.75, { blocks: [[F, at]], sides: 'frl' });
  // Glazed roof over the middle hall.
  const lights = [-33, -50, 33, 26];
  skirt(out, 'trim', lights, 33.4, lights, 35.2, PALE);
  const [a, b, c, d] = lights;
  quad4(out, 'glass', [a, 35.2, d], [c, 35.2, d], [c, 35.2, b], [a, 35.2, b], mix(GLASS2, MARBLE, 0.35));
  if (detail >= 2) {
    for (const k of range(9)) abox(out, 'trim', [a + (66 * k) / 8 - 0.35, 35.1, b], [a + (66 * k) / 8 + 0.35, 35.55, d], PALE, { bottom: false });
    for (const k of range(10)) abox(out, 'trim', [a, 35.1, b + (76 * k) / 9 - 0.35], [c, 35.5, b + (76 * k) / 9 + 0.35], PALE, { bottom: false });
  }
  // North front. u runs from east to west; the middle lies at u = HALF.
  const N = wallFace([HALF, REAR], [-HALF, REAR]),
    m = HALF,
    gap = 21;
  for (const s of [-1, 1]) {
    const [p, q] = s < 0 ? [0, m - gap] : [m + gap, 2 * m];
    const bays = range(5).map((k) => (s < 0 ? 4 + PITCH * k + 2 : 2 * m - 6 - PITCH * k)).sort((x, y) => x - y);
    gridWall(out, detail, N, [p, q], [FOOT, 30.5], bays.flatMap(pair), WING.slice(0, 3), { color: NORTH, seed: 200 + s * 30 });
    // Return into the loggia.
    const x = s < 0 ? gap : -gap;
    quad4(out, 'wall', [x, FOOT, REAR], [x, FOOT, REAR + 7], [x, 30.5, REAR + 7], [x, 30.5, REAR], NORTH);
    if (detail === 0) continue;
    // Lower cornice in burnt clay, wrapped round the corner of the loggia.
    const [u0, u1] = s < 0 ? [p, q + 0.6] : [p - 0.6, q];
    for (const [y0, y1, d] of [[22.8, 24.3, 0.3], [24.3, 24.9, 0.9], [24.9, 25.4, 1.4]]) fbox(out, 'tile', N, u0 - (s > 0 ? d : 0), u1 + (s < 0 ? d : 0), y0, y1, -0.3, d, d === 0.3 ? mix(TERRA, NORTH, 0.25) : TERRA, { bottom: true });
    fbox(out, 'trim', N, p, q, FOOT, 5.2, -0.05, 0.35, NORTH);
    if (detail >= 2) {
      // Carved panel with a star between wheat ears.
      const c = s < 0 ? q - 8 : p + 8;
      fbox(out, 'trim', N, c - 5.6, c + 5.6, 26.3, 29, -0.05, 0.12, PALE, { bottom: true });
      for (const k of range(10)) {
        const o = (k < 5 ? k - 6.2 : k - 2.8) * 0.85;
        rect(out, 'trim', N, c + o - 0.26, c + o + 0.26, 26.7, 28.6, 0.12 + LIFT[detail], STONE2);
      }
    }
  }
  loggia(out, detail, N, m, gap);
  // Upper cornice right across, attic behind it.
  const over = [-HALF, REAR - 0.4, HALF, -60];
  if (detail > 0) {
    // Clay-red beams above and below a band of pale panels, tied by blocks.
    skirt(out, 'wall', grow(over, 0.25), 30.3, grow(over, 0.25), 31.9, NORTH, 'rbl');
    skirt(out, 'tile', grow(over, 0.45), 30.3, grow(over, 0.45), 30.6, TERRA, 'rbl');
    skirt(out, 'tile', grow(over, 0.25), 30.6, grow(over, 0.45), 30.6, TERRA, 'rbl');
    skirt(out, 'tile', grow(over, 0.55), 31.35, grow(over, 0.55), 31.9, mix(TERRA, UNDER, 0.2), 'rbl');
    skirt(out, 'tile', grow(over, 0.25), 31.35, grow(over, 0.55), 31.35, TERRA, 'rbl');
    if (detail >= 2) for (const k of range(25)) fbox(out, 'tile', N, m + (k - 12) * 6.1 - 0.6, m + (k - 12) * 6.1 + 0.6, 30.5, 31.4, 0, 0.85, TERRA, { bottom: true });
  }
  skirt(out, 'tile', grow(north, -0.5), 30.3, grow(over, 0.25), 30.3, TERRA, 'rbl');
  skirt(out, 'tile', grow(over, 0.2), 31.9, grow(over, 1.7), 31.9, TERRA, 'rbl');
  skirt(out, 'tile', grow(over, 1.7), 31.9, grow(over, 1.8), 33.3, TERRA, 'rbl');
  skirt(out, 'tile', grow(over, 1.8), 33.3, grow(over, -0.8), 33.45, mix(TERRA, UNDER, 0.3), 'rbl');
  const attic = [-HALF + 0.5, REAR + 0.2, HALF - 0.5, -64];
  skirt(out, 'wall', attic, 33.2, attic, 37, NORTH);
  const deck = detail ? 36.6 : 37;
  quad4(out, 'ground', [attic[0], deck, attic[3]], [attic[2], deck, attic[3]], [attic[2], deck, attic[1]], [attic[0], deck, attic[1]], ROOF);
  if (detail >= 2) courses(out, wallFace([attic[2], attic[1]], [attic[0], attic[1]]), 0, attic[2] - attic[0], [[35.5, 35.75, 0.12], [36.7, 37.05, 0.2]], NORTH);
  quad4(out, 'ground', [-HALF, 33.54, -60], [HALF, 33.54, -60], [HALF, 33.54, -64], [-HALF, 33.54, -64], ROOF);
}

/** Gold brush characters stand for the inscription: each a few strokes. */
function inscription(out, detail, F, u0, u1, y0, y1, d) {
  if (detail < 2) return;
  const step = (u1 - u0) / 11,
    h = y1 - y0;
  for (const k of range(11)) {
    const c = u0 + step * (k + 0.5),
      w = step * 0.3;
    const strokes = [[-0.12, 0, 0.12, 1], [-0.9, 0.74, 0.9, 0.86], [-0.75, 0.4, 0.7, 0.5], [-0.95, 0.05, -0.68, 0.55], [0.62, 0.02, 0.9, 0.6], [-0.6, 0.12, 0.62, 0.21], [0.2, 0.55, 0.42, 0.98], [-0.5, 0.52, -0.28, 0.92]];
    strokes.forEach(([a, b, e, f], i) => {
      if ((detail === 2 && i > 2) || (i > 0 && scatter(k * 3, i + 5) < 0.35)) return;
      const lean = (scatter(k, i) - 0.4) * 0.22 * h;
      quad4(out, 'paint', F.P(c + a * w, y0 + b * h - lean, d), F.P(c + e * w, y0 + b * h + lean, d), F.P(c + e * w, y0 + f * h + lean, d), F.P(c + a * w, y0 + f * h - lean, d), BRIGHT);
    });
  }
}

function loggia(out, detail, N, m, gap) {
  const back = -7,
    floor = 1.65;
  // Lintel, broad band for the inscription, recessed frieze up to the cornice.
  fbox(out, 'wall', N, m - gap, m + gap, 21.6, 26.4, -2.6, -0.6, NORTH, { bottom: true });
  fbox(out, 'wall', N, m - gap, m + gap, 19.1, 21.6, -2.4, -0.9, NORTH, { bottom: true });
  rect(out, 'wall', N, m - gap, m + gap, 26.4, 30.5, -1.6, NORTH);
  quad4(out, 'wall', N.P(m - gap, 30.4, -1.6), N.P(m + gap, 30.4, -1.6), N.P(m + gap, 30.4, 0), N.P(m - gap, 30.4, 0), NORTH);
  quad4(out, 'trim', N.P(m - gap, 19.2, back), N.P(m + gap, 19.2, back), N.P(m + gap, 19.2, -2), N.P(m - gap, 19.2, -2), STONE2);
  // Glass wall in bronze.
  const tall = detail >= 2 ? 8 : 1,
    across = detail >= 2 ? 14 : 1;
  for (const i of range(across))
    for (const j of range(tall)) rect(out, 'glass', N, m - gap + (2 * gap * i) / across, m - gap + (2 * gap * (i + 1)) / across, j ? 7.4 + (11.9 * j) / tall : floor - 0.3, 7.4 + (11.9 * (j + 1)) / tall, back, mix(GLASS, detail < 2 ? DARK : GLASS2, 0.2 + 0.6 * scatter(i, j + 60)));
  quad4(out, 'ground', N.P(m - gap, floor, back), N.P(m - gap, floor, 2.2), N.P(m + gap, floor, 2.2), N.P(m + gap, floor, back), PAVING);
  const piers = [5.18, 11, 16.85].flatMap((x) => [m - x, m + x]);
  for (const c of piers) {
    fbox(out, 'trim', N, c - 1, c + 1, floor, 19.3, -2.6, -0.6, NORTH);
    if (detail > 0) fbox(out, 'trim', N, c - 1.25, c + 1.25, floor - 0.1, 5.1, -2.85, -0.35, mix(NORTH, PALE, 0.4));
  }
  // Steps between two low walls.
  const n = detail >= 2 ? 11 : 2;
  for (const i of range(n)) fbox(out, 'ground', N, m - gap + 2, m + gap - 2, FOOT, floor - (floor * i) / n, 2 + i * (detail >= 2 ? 0.36 : 2), 2 + (i + 1) * (detail >= 2 ? 0.36 : 2), i % 2 ? PAVING : PAVING2);
  for (const s of [-1, 1]) {
    const [p, q] = s < 0 ? [m - gap - 9, m - gap + 2.05] : [m + gap - 2.05, m + gap + 9];
    fbox(out, 'ground', N, p, q, FOOT, 2.4, 0, 5.6, NORTH);
  }
  inscription(out, detail, N, m - 9.3, m + 9.3, 22.9, 25, -0.6 + LIFT[detail]);
  if (detail < 2) return;
  for (const c of [...piers, m - gap + 0.9, m + gap - 0.9]) fbox(out, 'trim', N, c - 0.95, c + 0.95, 26.4, 30.4, -1.65, -1.1, PALE);
  // Pentagon stars in the frieze.
  if (detail === 3)
    for (const c of [m, m - 8.1, m + 8.1, m - 13.9, m + 13.9, m - 19, m + 19]) star(out, 'trim', (x, y, d) => N.P(c + x, 28.1 + y, -1.6 + d), 0.85, 0.1, STONE2);
  // Doors and glazing bars.
  const bays = [m - gap, ...piers.slice().sort((a, b) => a - b), m + gap];
  for (const k of range(7)) {
    const [p, q] = [bays[k] + (k ? 1 : 0), bays[k + 1] - (k < 6 ? 1 : 0)],
      mid = (p + q) / 2,
      w = Math.min(2.2, (q - p) / 2 - 0.2);
    fbox(out, 'paint', N, mid - w, mid + w, floor, 7.4, back, back + 0.12, BRONZE);
    if (k > 0 && k < 6) rect(out, 'paint', N, mid - w + 0.5, mid + w - 0.5, floor, 5.9, back + 0.12 + LIFT[detail], DARK);
    for (const u of [mid - w, mid + w]) fbox(out, 'paint', N, u - 0.14, u + 0.14, floor, 19.2, back, back + 0.2, BRONZE);
    const rows = detail === 3 ? 8 : 4;
    for (const j of range(rows)) fbox(out, 'paint', N, k ? p - 1 : p, k < 6 ? q + 1 : q, 7.4 + (11.8 * (j + 1)) / rows - 0.09, 7.4 + (11.8 * (j + 1)) / rows + 0.09, back, back + 0.1, BRONZE, { bottom: true });
  }
}

/** Five-pointed star as ten faceted triangles; P maps (x, y, depth) to the model. */
function star(out, slot, P, r, rise, color, shade = color) {
  const tip = (i, q) => [q * Math.sin((i * Math.PI) / 5), q * Math.cos((i * Math.PI) / 5)];
  for (const i of range(10)) {
    const a = tip(i, i % 2 ? r * 0.4 : r),
      b = tip(i + 1, i % 2 ? r : r * 0.4);
    tri(out, slot, P(0, 0, rise), P(b[0], b[1], 0.01), P(a[0], a[1], 0.01), i % 2 ? color : shade);
  }
}

// ---------------------------------------------------------------- side pavilions
function pavilions(out, detail) {
  for (const s of [-1, 1]) {
    const block = s < 0 ? [-END, REAR, -HALF, FRONT + 22.7] : [HALF, REAR, END, FRONT + 22.7],
      [front, right, back, left] = faces(block),
      rows = WING.slice(0, 3),
      outer = s < 0 ? left : right,
      inner = s < 0 ? right : left,
      L = outer.length,
      high = detail ? 23.6 : 24.55; // from far away the wall itself runs up to the eave
    // Lay out bays from the front corner: plain corner, one broad window, then pairs.
    const u = (F, d) => (F === left ? F.length - d : d);
    const wide = (F, d) => [[u(F, d) - 1.9, u(F, d) + 1.9]];
    const list = (F, n, end) => [...wide(F, 10.4), ...range(n).flatMap((k) => pair(u(F, 18.4 + PITCH * k))), ...(end ? wide(F, L - 10.4) : [])].sort((a, b) => a[0] - b[0]);
    gridWall(out, detail, outer, [0, L], [FOOT, high], list(outer, 19, true), rows, { seed: 300 + s, plain: true });
    // The inner side is seen as far back as the wing; beyond it both blocks touch.
    const near = inner === left ? [L - 22.7, L] : [0, 22.7];
    gridWall(out, detail, inner, near, [FOOT, high], list(inner, 1, false), rows, { seed: 330 + s });
    const mid = front.length / 2;
    gridWall(out, detail, front, [0, front.length], [FOOT, high], [-5.4, 0, 5.4].flatMap((o) => pair(mid + o)), rows, { seed: 350 + s });
    gridWall(out, detail, back, [0, back.length], [FOOT, high], [-5.4, 0, 5.4].flatMap((o) => pair(mid + o)), rows, { seed: 370 + s, color: NORTH, plain: true });
    eave(out, detail, block, 24.5, 25.3, 1.6, { frieze: 1.3, sides: s < 0 ? 'fbl' : 'frb' });
    // Short return of the eave towards the forecourt.
    const court = s < 0 ? [-HALF - 0.6, FRONT, -HALF, FRONT + 22.7] : [HALF, FRONT, HALF + 0.6, FRONT + 22.7],
      face = s < 0 ? 'r' : 'l';
    const E = grow(court, 1.6);
    skirt(out, 'tile', court, 24.5, E, 24.5, UNDER, face);
    skirt(out, 'tile', E, 24.5, grow(E, 0.08), 25.3, GOLD, face);
    skirt(out, 'tile', grow(E, 0.08), 25.3, grow(court, -0.3), 25.75, GOLD2, face);
    if (detail === 0) continue;
    for (const F of [outer, front, back]) fbox(out, 'trim', F, 0, F.length, FOOT, 1.9, -0.05, 0.18, STONE2);
    if (detail < 2) continue;
    // Plain corners stand a little proud; pilasters between the bays.
    for (const F of [front, back]) for (const c of [2.7, front.length - 2.7]) fbox(out, 'trim', F, c - 2.6, c + 2.6, 1.9, 23.2, -0.05, 0.15, STONE);
    for (const o of [-2.7, 2.7]) pilaster(out, detail, front, mid + o, 0.7, 1.9, 22.9, { cap: 1.1, d: 0.22 });
    for (const k of range(20)) {
      const d = 14.4 + PITCH * k;
      if (d < L - 13) pilaster(out, detail, outer, u(outer, d), 1.6, 1.9, 22.9, { d: 0.22 });
    }
    // Porch of the side entrance.
    for (const o of [-4.6, -1.7, 1.7, 4.6]) fbox(out, 'trim', front, mid + o - 0.4, mid + o + 0.4, 0, 7.6, 1.7, 2.6, PALE);
    fbox(out, 'trim', front, mid - 5.4, mid + 5.4, 7.6, 8.7, 0, 2.8, PALE, { bottom: true });
    fbox(out, 'trim', front, mid - 5.7, mid + 5.7, 8.7, 9.2, 0, 3.1, STONE, { bottom: true });
    fbox(out, 'ground', front, mid - 6, mid + 6, FOOT, 0.45, 0, 3.6, PAVING2);
  }
}

// ---------------------------------------------------------------- the stepped centre
function centre(out, detail) {
  // Shoulders, five storeys.
  const five = [[2.4, 7], [10.2, 14.8], [17.85, 22.45], [25.55, 30.1], [33.3, 37.9]];
  for (const s of [-1, 1]) {
    const block = s < 0 ? [-26.2, 47.8, -13.8, 73.8] : [13.8, 47.8, 26.2, 73.8],
      [front, right, back, left] = faces(block),
      outer = s < 0 ? left : right,
      inner = s < 0 ? right : left;
    const cols = [[3.8, 5.7], [6.7, 8.6]];
    gridWall(out, detail, front, [0, 12.4], [FOOT, 39.4], cols, five, { seed: 60 + s, joints: true });
    rect(out, 'wall', inner, 0, inner.length, FOOT, 39.4, 0, STONE);
    const top = [5, 13, 21].flatMap((c) => [[c - 2, c - 0.2], [c + 0.2, c + 2]]);
    rect(out, 'wall', outer, 0, outer.length, FOOT, 32, 0, STONE);
    gridWall(out, detail, outer, [0, outer.length], [32, 39.4], top, [[34.6, 37.9]], { seed: 70 + s });
    gridWall(out, detail, back, [0, 12.4], [32, 39.4], cols, [[34.6, 37.9]], { seed: 80 + s });
    const u = [1, 2.6, 9.8, 11.4];
    eave(out, detail, block, 39.4, 40.2, 1.5, { frieze: 1.1, blocks: [[front, u]] });
    if (detail === 0) continue;
    for (const F of [front, outer]) courses(out, F, 0, F.length, [[30.3, 31.4, 0.2], [31.4, 31.95, 0.35], [31.95, 32.6, 0.55]]);
    if (detail >= 2) for (const c of u) pilaster(out, detail, front, c, 1.25, 32.6, 38.2, { cap: 1.2, d: 0.2 });
  }
  // Tower: five bays, seven storeys, the lowest behind the porch.
  const block = [-15.6, 40.4, 15.6, 71.8],
    [front, right, back, left] = faces(block);
  const bays = (c) => range(5).map((k) => [c + (k - 2) * 5.75 - 1.65, c + (k - 2) * 5.75 + 1.65]);
  const high = [[41.1, 43.9], [45.5, 48.25]],
    low = [[18.35, 22.6], [25.6, 30.3], [33.35, 38.05]];
  gridWall(out, detail, front, [0, 31.2], [FOOT, 50.6], bays(15.6), [...low, ...high], { bars: [5, 6], seed: 90 });
  for (const [k, F] of [right, back, left].entries()) gridWall(out, detail, F, [0, F.length], [32, 50.6], bays(F.length / 2), k === 1 ? [[34.6, 38.05], ...high] : high, { bars: [5, 4], seed: 95 + 6 * k });
  const posts = range(6).map((k) => 15.6 + (k - 2.5) * 5.75);
  eave(out, detail, block, 50.6, 51.3, 1.8, { frieze: 1.5, blocks: [front, right, back, left].map((F) => [F, posts.map((p) => p + F.length / 2 - 15.6)]) });
  if (detail > 0) {
    courses(out, front, 1.9, 29.3, [[38.3, 39.2, 0.2], [39.2, 39.9, 0.35], [39.9, 40.75, 0.5]]);
    // Tiled parapet with raised blocks.
    const [x0, z0, x1, z1] = grow(block, -0.1);
    skirt(out, 'tile', [x0, z0, x1, z1], 51.4, [x0, z0, x1, z1], 52.75, GOLD);
    skirt(out, 'tile', [x0, z0, x1, z1], 52.75, grow(block, -1), 52.75, GOLD2);
    skirt(out, 'tile', grow(block, -1), 52.75, grow(block, -1), 51.6, GOLD2);
    for (const F of faces([x0, z0, x1, z1])) for (const u of detail > 1 ? [1, 6.8, F.length - 6.8, F.length - 1] : [1, F.length - 1]) fbox(out, 'tile', F, u - 1.05, u + 1.05, 51.5, 53.4, -1.1, 0.12, mix(GOLD, ORANGE, 0.35));
  }
  if (detail >= 2)
    for (const F of [front, right, back, left])
      for (const p of posts.map((v) => v + F.length / 2 - 15.6)) {
        const w = p < 2 || p > F.length - 2 ? 1.7 : 2;
        pilaster(out, detail, F, p, w, 40.8, 49, { cap: 0.4, d: 0.22 });
        if (F === front && p > 1.9 && p < 29.3) pilaster(out, detail, F, p, w, 17.8, 38.2, { cap: 1.2, d: 0.22 });
      }
  spire(out, detail);
}

function spire(out, detail) {
  const cz = 56.1;
  const box = (h, y0, y1, color, slot = 'wall') => abox(out, slot, [-h, y0, cz - h], [h, y1, cz + h], color, { bottom: false });
  box(9.1, 51.6, detail ? 56.6 : 57.1, STONE);
  if (detail) {
    box(9.3, 56.6, 57.1, PALE, 'trim');
    box(6.4, 57, 57.6, PALE, 'trim');
    box(5.4, 57.5, 59.4, STONE);
  }
  box(5.15, detail ? 57.5 : 57, 68.2, STONE);
  abox(out, 'trim', [-5.75, 68, cz - 5.75], [5.75, 69.9, cz + 5.75], PALE);
  const F4 = faces([-5.15, cz - 5.15, 5.15, cz + 5.15]);
  for (const F of F4)
    for (const o of [-2.15, 0, 2.15])
      for (const [y0, y1] of detail === 0 ? [[59.9, 66.7]] : [[59.9, 62.4], [64.05, 66.7]]) {
        rect(out, 'paint', F, 5.15 + o - 0.55, 5.15 + o + 0.55, y0, y1, LIFT[detail], detail < 2 ? mix(DARK, STONE, 0.45) : DARK);
        if (detail === 3) {
          // Fretwork: a lattice of small stone bars.
          for (const k of range(4)) rect(out, 'trim', F, 5.15 + o - 0.55, 5.15 + o + 0.55, y0 + ((y1 - y0) * (k + 0.5)) / 4 - 0.07, y0 + ((y1 - y0) * (k + 0.5)) / 4 + 0.07, 2 * LIFT[3], PALE);
          for (const k of [-0.28, 0.28]) rect(out, 'trim', F, 5.15 + o + k - 0.07, 5.15 + o + k + 0.07, y0, y1, 2.5 * LIFT[3], PALE);
        }
      }
  if (detail === 3)
    for (const F of faces([-5.75, cz - 5.75, 5.75, cz + 5.75]))
      for (const k of range(14)) rect(out, 'paint', F, 0.55 + k * 0.8 - 0.03, 0.55 + k * 0.8 + 0.03, 68.5, 69.4, LIFT[3], JOINT);
  // Round base and fluted cone.
  const n = [8, 12, 20, 24][detail];
  const ring = (slot, r0, y0, r1, y1, color) => {
    for (const i of range(n)) {
      const a = (2 * Math.PI * i) / n,
        b = (2 * Math.PI * (i + 1)) / n,
        p = (r, t, y) => [r * Math.cos(t), y, cz + r * Math.sin(t)];
      quad4(out, slot, p(r0, b, y0), p(r0, a, y0), p(r1, a, y1), p(r1, b, y1), typeof color === 'function' ? color(i) : color);
    }
  };
  if (detail === 0) ring('wall', 2.9, 69.9, 1.98, 74.6, STONE);
  else {
    ring('wall', 2.9, 69.9, 2.9, 71.2, STONE);
    ring('wall', 2.9, 71.2, 2.45, 72.2, PALE);
    ring('wall', 2.45, 72.2, 3, 73.9, STONE);
    ring('trim', 3, 73.9, 3.05, 74.6, PALE);
    ring('trim', 3.05, 74.6, 1.9, 74.7, PALE);
  }
  ring('wall', 1.98, 74.6, 0.66, 86.1, (i) => (detail >= 2 && i % 2 ? STONE2 : STONE));
  ring('paint', 0.66, 86.1, 0.85, 86.7, BRIGHT);
  ring('paint', 0.85, 86.7, 0.55, 87.6, BRIGHT);
  // The star in its ring of wheat.
  const cy = 91.65,
    k = [8, 16, 28, 36][detail],
    R = 3.05,
    r = 2.45,
    t = 0.36;
  const P = (q, a, d) => [q * Math.sin(a), cy + q * Math.cos(a), cz + d];
  for (const i of range(k)) {
    const a = (2 * Math.PI * i) / k,
      b = (2 * Math.PI * (i + 1)) / k,
      color = detail === 3 && i % 2 ? mix(BRIGHT, BRONZE, 0.3) : BRIGHT;
    for (const s of [1, -1]) quad4(out, 'paint', P(r, a, s * t), P(r, b, s * t), P(R, b, s * t), P(R, a, s * t), color);
    quad4(out, 'paint', P(R, a, t), P(R, b, t), P(R, b, -t), P(R, a, -t), color);
    quad4(out, 'paint', P(r, b, t), P(r, a, t), P(r, a, -t), P(r, b, -t), color);
  }
  for (const s of [1, -1]) {
    const Q = (x, y, d) => [s * x, cy + y, cz + s * d];
    if (detail > 0) star(out, 'paint', (x, y, d) => Q(x, y, d * 0.6), 2.55, 0.3, BRIGHT);
    star(out, 'paint', (x, y, d) => Q(x, y, detail ? d + 0.08 : d), 2.2, 0.42, RED, mix(RED, DARK, 0.25));
    if (detail === 3) {
      const mark = (x0, y0, x1, y1) => quad4(out, 'paint', Q(x0, y0, 0.55), Q(x1, y0, 0.55), Q(x1, y1, 0.55), Q(x0, y1, 0.55), BRIGHT);
      mark(-0.42, 0.1, -0.26, 0.6);
      mark(0.26, 0.1, 0.42, 0.6);
      mark(-0.5, -0.32, 0.5, -0.18);
    }
  }
  abox(out, 'paint', [-0.75, 87.4, cz - 0.42], [0.75, 89.1, cz + 0.42], BRIGHT);
}

// ---------------------------------------------------------------- porch, steps and forecourt
function porch(out, detail) {
  const Z = 79,
    F = wallFace([-15, Z], [15, Z]),
    wall = wallFace([-15.6, 71.8], [15.6, 71.8]),
    base = 1.9;
  const posts = [-13.7, -8.25, -2.7, 2.7, 8.25, 13.7];
  // Beam, cornice and the low wall over it.
  abox(out, 'trim', [-14.5, 12.3, 71.5], [14.5, 14.9, Z], PALE);
  abox(out, 'trim', [-15.2, 14.9, 71.5], [15.2, 15.65, Z + 0.7], STONE);
  abox(out, 'trim', [-14.4, 15.6, 71.5], [14.4, 17.6, Z - 0.4], STONE);
  for (const x of posts) {
    abox(out, 'trim', [x - 0.68, base - 0.2, Z - 1.4], [x + 0.68, 12.4, Z], PALE);
    if (detail > 0) abox(out, 'trim', [x - 0.8, base - 0.2, Z - 1.52], [x + 0.8, 3.2, Z + 0.12], PALE);
  }
  fbox(out, 'paint', F, 15 - 7.85, 15 + 7.85, 12.65, 14.95, -0.1, 0.35, SIGN, { bottom: true });
  inscription(out, detail, F, 15 - 6.9, 15 + 6.9, 13.05, 14.4, 0.35 + LIFT[detail]);
  if (detail === 0) {
    rect(out, 'paint', wall, 7.5, 23.7, base, 12.3, LIFT[0], mix(BRONZE, DARK, 0.4));
    return;
  }
  // Three doors with bronze leaves, a carved panel and a window over each.
  for (const c of [-5.75, 0, 5.75]) {
    const u = 15.6 + c;
    fbox(out, 'trim', wall, u - 2.35, u + 2.35, base, 12.3, -0.05, 0.25, MARBLE);
    rect(out, 'paint', wall, u - 1.85, u + 1.85, base, 7, 0.25 + LIFT[detail], BRONZE);
    rect(out, 'tile', wall, u - 1.85, u + 1.85, 7.1, 9.5, 0.25 + LIFT[detail], COPPER);
    rect(out, 'glass', wall, u - 1.85, u + 1.85, 10, 12.1, 0.25 + LIFT[detail], DARK);
    if (detail < 2) continue;
    fbox(out, 'paint', wall, u - 0.1, u + 0.1, base, 7, 0.2, 0.4, mix(BRONZE, DARK, 0.4));
    for (const k of range(4)) fbox(out, 'paint', wall, u - 1.85, u + 1.85, 1.95 + k * 1.28, 2.15 + k * 1.28, 0.2, 0.36, BRIGHT, { bottom: true });
    fbox(out, 'tile', wall, u - 1.95, u + 1.95, 7, 7.3, 0.2, 0.5, COPPER, { bottom: true });
    fbox(out, 'tile', wall, u - 1.95, u + 1.95, 9.3, 9.6, 0.2, 0.5, COPPER, { bottom: true });
    if (detail === 3) {
      for (const s of [-1, 1]) for (const k of range(4)) fbox(out, 'paint', wall, u + s * 0.95 - 0.45, u + s * 0.95 + 0.45, 2.35 + k * 1.28, 3.05 + k * 1.28, 0.2, 0.34, mix(BRONZE, BRIGHT, 0.25), { bottom: true });
      star(out, 'tile', (x, y, d) => wall.P(u + x, 8.3 + y, 0.3 + d), 0.7, 0.12, mix(COPPER, DARK, 0.3), COPPER);
    }
  }
  if (detail < 2) return;
  // Carved heads on the low wall over the posts, blocks of the cornice, carved panels in the outer bays.
  for (const x of [-13.7, -8.25, -2.75, 2.75, 8.25, 13.7]) {
    abox(out, 'trim', [x - 0.75, 15.6, Z - 1.5], [x + 0.75, 17.8, Z - 0.1], PALE);
    abox(out, 'trim', [x - 0.55, 17.8, Z - 1.3], [x + 0.55, 19.4, Z - 0.3], PALE);
    if (detail === 3) for (const s of [-1, 1]) abox(out, 'trim', [x + s * 0.55 - 0.16, 18.9, Z - 1.1], [x + s * 0.55 + 0.16, 19.65, Z - 0.5], PALE);
    fbox(out, 'trim', F, 15 + x - 1.5, 15 + x + 1.5, 15.05, 15.8, 0, 0.95, PALE, { bottom: true });
  }
  for (const s of [-1, 1]) {
    fbox(out, 'trim', F, 15 + s * 11 - 1.7, 15 + s * 11 + 1.7, 12.8, 14.6, -0.05, 0.15, STONE2, { bottom: true });
    if (detail === 3) star(out, 'trim', (x, y, d) => F.P(15 + s * 11 + x, 13.7 + y, 0.15 + d), 0.7, 0.1, PALE);
  }
}

/** The basin of the fountain: its mapped outline, anticlockwise from above, and its middle. */
const BASIN = [[-3.7, 100.7], [-5.7, 99.8], [-7.3, 100.2], [-8.5, 100.9], [-9.1, 102.5], [-10.3, 102.3], [-12.6, 103], [-13.3, 104.2], [-13.5, 106.9], [-14.1, 106.9], [-15.5, 107.9], [-16, 109.5], [-14.8, 112.2], [-15.7, 113.8], [-15.9, 115.4], [-15.2, 116.8], [-13.4, 118.6], [-12.7, 121.4], [-11.5, 122.3], [-8.7, 122.7], [-6.9, 125], [-5.3, 125.4], [-3.7, 124.7], [-2.8, 123.8], [-1.4, 124.9], [0.4, 125.1], [1.6, 124.4], [2.7, 122.6], [5.2, 122.6], [6.4, 121.7], [7, 120.7], [7.5, 118.2], [9.8, 116.6], [10, 115.4], [9.7, 112.9], [8.8, 112.2], [9.9, 110.6], [9.7, 109], [9.2, 107.9], [8.3, 106.8], [6.9, 106.5], [7.4, 104.7], [6.4, 103.1], [4.8, 102.2], [2.3, 101.8], [1.8, 100.6], [0.5, 99.7], [-2.1, 99.7]],
  POOL = [-3, 112.5];

function court(out, detail) {
  const slab = (x0, z0, x1, z1, y, color, slot = 'ground') => abox(out, slot, [x0, FOOT, z0], [x1, y, z1], color, { bottom: false });
  if (detail === 0) {
    quad4(out, 'ground', [-73, 0.1, 144.5], [73, 0.1, 144.5], [73, 0.1, 66], [-73, 0.1, 66], PAVING);
    slab(-22, 71, 22, 86, 1.8, PAVING2);
    return;
  }
  slab(-HALF + 0.1, 66, HALF - 0.1, 89, 0.08, PAVING);
  slab(-73, 88.9, 73, 144.5, 0.08, PAVING);
  slab(-21, 144.4, 21, 154, 0.08, PAVING);
  // Landing before the porch and the steps down to the forecourt.
  slab(-22, 66, 22, 84.4, 1.9, PAVING);
  const n = detail >= 2 ? 12 : 2;
  for (const i of range(n)) slab(-22, 84.3, 22, 84.4 + ((i + 1) * 4.3) / n, 1.9 - (1.9 * (i + 1)) / (n + 1), i % 2 ? PAVING : PAVING2);
  // Beds along the wings and lawns in the forecourt, where they are mapped.
  for (const s of [-1, 1]) {
    const bed = (a, z0, b, z1, y) => {
      const [x0, x1] = s < 0 ? [-b, -a] : [a, b];
      slab(x0, z0, x1, z1, y, STONE2);
      quad4(out, 'paint', [x0 + 0.35, y + 0.04, z1 - 0.35], [x1 - 0.35, y + 0.04, z1 - 0.35], [x1 - 0.35, y + 0.04, z0 + 0.35], [x0 + 0.35, y + 0.04, z0 + 0.35], LAWN);
      if (detail >= 2) {
        abox(out, 'paint', [x0 + 0.5, y, z1 - 1.6], [x1 - 0.5, y + 0.8, z1 - 0.5], HEDGE, { bottom: false });
        abox(out, 'paint', [x0 + 0.5, y, z0 + 0.5], [x1 - 0.5, y + 0.8, z0 + 1.6], HEDGE, { bottom: false });
      }
    };
    bed(22.1, 66.6, 79, 76, 1.2);
    bed(s < 0 ? 33 : 31.5, 80, s < 0 ? 60.5 : 65, 101, 0.25);
    bed(36, 118.5, 69, 143.5, 0.25);
  }
  // Fountain in its lobed basin, as mapped.
  const rim = BASIN.filter((_, i) => detail >= 2 || i % 2 === 0),
    basin = rim.map(([x, z]) => [POOL[0] + (x - POOL[0]) * 0.93, POOL[1] + (z - POOL[1]) * 0.93]),
    m = rim.length;
  for (const i of range(m)) {
    const j = (i + 1) % m;
    quad4(out, 'ground', [rim[i][0], 0, rim[i][1]], [rim[j][0], 0, rim[j][1]], [rim[j][0], 0.5, rim[j][1]], [rim[i][0], 0.5, rim[i][1]], PALE);
    quad4(out, 'ground', [rim[i][0], 0.5, rim[i][1]], [rim[j][0], 0.5, rim[j][1]], [basin[j][0], 0.5, basin[j][1]], [basin[i][0], 0.5, basin[i][1]], PALE);
    quad4(out, 'ground', [basin[j][0], 0.2, basin[j][1]], [basin[i][0], 0.2, basin[i][1]], [basin[i][0], 0.5, basin[i][1]], [basin[j][0], 0.5, basin[j][1]], PALE);
  }
  for (const i of range(m)) {
    const [a, b] = [basin[i], basin[(i + 1) % m]];
    tri(out, 'paint', [POOL[0], 0.3, POOL[1]], [a[0], 0.3, a[1]], [b[0], 0.3, b[1]], WATER);
  }
  // Flagpole on a low marble platform.
  abox(out, 'paint', [-0.14, 0, 150.86], [0.14, 22, 151.14], rgb('c8cacb'), { bottom: false });
  if (detail < 2) return;
  abox(out, 'trim', [-2.25, 0, 148.75], [2.25, 0.25, 153.25], MARBLE, { bottom: false });
  abox(out, 'trim', [-1.7, 0.2, 149.3], [1.7, 0.5, 152.7], MARBLE, { bottom: false });
  if (detail === 3)
    for (const s of [-1, 1]) {
      abox(out, 'trim', [s * 1.6 - 0.09, 0.45, 149.3], [s * 1.6 + 0.09, 1.05, 152.7], MARBLE, { bottom: false });
      for (const c of [-1, 1]) abox(out, 'trim', [c * 1.15 - 0.55, 0.45, 151 + s * 1.6 - 0.09], [c * 1.15 + 0.55, 1.05, 151 + s * 1.6 + 0.09], MARBLE, { bottom: false });
    }
  quad4(out, 'paint', [0.14, 20, 151], [2, 19.8, 151], [2, 21.1, 151], [0.14, 21.3, 151], rgb('c4261d'));
  quad4(out, 'paint', [2, 19.8, 150.97], [0.14, 20, 150.97], [0.14, 21.3, 150.97], [2, 21.1, 150.97], rgb('c4261d'));
  // Two groups of figures on plinths beside the steps.
  for (const s of [-1, 1]) {
    const x = s * 17.6,
      z = 81.6;
    abox(out, 'trim', [x - 1.55, 1.85, z - 1.1], [x + 1.55, 3.2, z + 1.1], MARBLE);
    abox(out, 'trim', [x - 1.75, 1.85, z - 1.3], [x + 1.75, 2.25, z + 1.3], MARBLE);
    for (const [dx, dz, h] of [[-0.8, -0.2, 3.9], [0.75, -0.25, 4.25], [0, 0.45, 3.4]]) {
      const c = [x + dx, z + dz],
        q = detail === 3 ? 8 : 5;
      const profile = [[0, 0.5], [h * 0.45, 0.4], [h * 0.75, 0.48], [h * 0.82, 0.2], [h * 0.88, 0.24], [h, 0.12]];
      for (const i of range(profile.length - 1))
        for (const k of range(q)) {
          const a = (2 * Math.PI * k) / q,
            b = (2 * Math.PI * (k + 1)) / q,
            p = ([y, r], t) => [c[0] + r * Math.cos(t), 3.15 + y, c[1] + r * 0.8 * Math.sin(t)];
          quad4(out, 'trim', p(profile[i], b), p(profile[i], a), p(profile[i + 1], a), p(profile[i + 1], b), MARBLE);
        }
      fan(out, 'trim', range(q).map((k) => [c[0] + 0.12 * Math.cos((-2 * Math.PI * k) / q), 3.15 + h, c[1] + 0.1 * Math.sin((-2 * Math.PI * k) / q)]), MARBLE);
    }
  }
}

function build(out, detail) {
  court(out, detail);
  wings(out, detail);
  hall(out, detail);
  pavilions(out, detail);
  centre(out, detail);
  porch(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['ground', 'wall', 'trim', 'tile', 'glass', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
