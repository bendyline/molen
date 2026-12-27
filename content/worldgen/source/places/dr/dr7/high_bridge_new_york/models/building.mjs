/**
 * High Bridge, New York: the bridge of the Old Croton Aqueduct over the Harlem River (John B. Jervis, 1848), since
 * 2015 a footbridge again, and the High Bridge Water Tower (1872) on the height behind its Manhattan end. One small
 * masonry arch, a steel arch of 1928 in place of the old river arches, then three arches of 80 ft and six of 50 ft
 * across the railway, the expressway and Sedgwick Avenue, and a long solid abutment up to the Bronx gatehouse.
 *
 * Frame (footprint.json): the origin is on the bridge's axis over the river, +X along the bridge to the Bronx (east,
 * 7 degrees south), +Z downstream to the south; Y = 0 is sea level and the path lies at DECK. Lengths come from state
 * orthophotos, the arches' levels and the posts of the steel span from a photograph square on, scaled by its 450 ft.
 *
 * The World's hillside falls away sooner than the real one at both ends, so the terrace round the Manhattan
 * gatehouse and the Bronx abutment go deep. The water tower stands on its own ground at TOWER.
 * Levels of detail: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.8, metallic: 0.05 },
  brick: { slot: 'foundation', graph: 'brick', roughness: 0.95 },
  paving: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  iron: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.65 },
};

const STONE = rgb('c4b7a4'),
  STONE_DARK = rgb('b4a897'),
  STONE_PALE = rgb('d0c5b4'),
  PILASTER = rgb('c9bdab'),
  COPING = rgb('cac0b0'),
  GRANITE = rgb('d4cec2');
const STEEL = rgb('b4c0c2'),
  STEEL_DARK = rgb('98a6a9'),
  COPPER = rgb('86aa9c'),
  COPPER_DARK = rgb('6d8f83');
const RED = rgb('bd9282'),
  BROWN = rgb('ab9a8b'),
  PAVE = rgb('c9c1b1'),
  ROOF = rgb('dad2bf');
const IRON = rgb('2d3032'),
  POST = rgb('80878a'),
  DARK = rgb('2a2f34'),
  BLIND = rgb('807d74'),
  LAMP = rgb('e9e2cc');

// ---------------------------------------------------------------- the bridge's measures
const DECK = 39.2,
  HALF = 3.75, // from the axis to the face of the masonry
  WALL = 38.45, // top of the wall, under the coping
  FOOT = -3;
/** Arches: middle, radius, springing. All crowns lie near 32.5 m. */
const ARCHES = [
  [-101.6, 7.4, 25.1],
  [68.6, 12.1, 20.4],
  [98.2, 12.1, 20.4],
  [126.6, 12.1, 20.4],
  ...[0, 1, 2, 3, 4, 5].map((i) => [151.3 + 17.7 * i, 7.4, 25.1]),
];
/** Piers of the arcade on land: x0, x1, springing on the west and on the east. */
const PIERS = ARCHES.slice(1, -1).map(([c, r, s], i) => [c + r, ARCHES[i + 2][0] - ARCHES[i + 2][1], s, ARCHES[i + 2][2]]);
const STEEL_X0 = -87.3,
  STEEL_X1 = 49.6,
  MID = (STEEL_X0 + STEEL_X1) / 2,
  RIB = 2.95; // the two arch ribs, from the axis
/** Middle line of the steel arch. */
const rise = (x) => 33.9 - 23.9 * ((x - MID) / 66.4) ** 2;
const EAST = 302,
  TERRACE = -115.2;

/** What the road replacement needs: a point on the deck, its ends and its height (see the bridge's landing file). */
export const at = (s, y, w = 0) => [s, y, w];
export const S0 = -151,
  S1 = EAST;
export const deck = () => DECK;

// ---------------------------------------------------------------- shapes
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const l = Math.hypot(...a);
  return a.map((v) => v / l);
};
const move = (p, d, k) => p.map((v, i) => v + d[i] * k);

/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  fan(out, key, dot(n, dir) < 0 ? [...points].reverse() : points, color);
}

/** A straight member from a to b, `w` deep across `side` and `t` thick along it; `plate` leaves two faces back to back. */
function bar(out, a, b, w, t, { side = [0, 0, 1], color = STEEL, key = 'steel', plate = false } = {}) {
  const d = unit(sub(b, a)),
    s = unit(move(side, d, -dot(side, d))),
    v = cross(d, s);
  if (plate) {
    const p = [move(a, v, -w / 2), move(b, v, -w / 2), move(b, v, w / 2), move(a, v, w / 2)];
    for (const k of [-1, 1]) face(out, key, p.map((q) => move(q, s, (k * t) / 2)), move([0, 0, 0], s, k), color);
    return;
  }
  const shape = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
  const ring = (p) => shape.map(([i, j]) => move(move(p, v, i * w), s, j * t));
  const [A, B] = [ring(a), ring(b)];
  for (let k = 0; k < 4; k++) {
    const m = (k + 1) % 4;
    face(out, key, [A[k], A[m], B[m], B[k]], move(move([0, 0, 0], v, shape[k][0] + shape[m][0]), s, shape[k][1] + shape[m][1]), color);
  }
}

/** A block on one flank of the bridge (side 1 south, -1 north), its depth measured out from the masonry's face. */
function flank(out, key, side, x0, x1, y0, y1, d0, d1, color, options) {
  const z = [side * (HALF + d0), side * (HALF + d1)];
  abox(out, key, [x0, y0, Math.min(...z)], [x1, y1, Math.max(...z)], color, options);
}

/** A block drawn in toward its top: half sizes at the foot and at the top, round a middle in plan. */
function taper(out, key, [x, z], [a, b], y, [A, B], Y, color, { top = true } = {}) {
  const ring = (h, i, j) => [[x - i, h, z - j], [x + i, h, z - j], [x + i, h, z + j], [x - i, h, z + j]];
  const [lo, hi] = [ring(y, a, b), ring(Y, A, B)];
  [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]].forEach((dir, k) => face(out, key, [lo[k], lo[(k + 1) % 4], hi[(k + 1) % 4], hi[k]], dir, color));
  if (top) face(out, key, hi, [0, 1, 0], color);
}

/** A closed prism of eight sides round the water tower's axis; layers are [height, distance to a side]. */
const T = [-199.5, -0.3];
const corner = (r, k) => {
  const a = ((k + 0.5) * Math.PI) / 4,
    q = r / Math.cos(Math.PI / 8);
  return [T[0] + q * Math.cos(a), T[1] + q * Math.sin(a)];
};
function eight(out, key, layers, color, { top = true, bottom = false } = {}) {
  const rings = layers.map(([y, r]) => Array.from({ length: 8 }, (_, k) => [corner(r, k)[0], y, corner(r, k)[1]]));
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < 8; k++) {
      const a = ((k + 1) * Math.PI) / 4,
        m = (k + 1) % 8,
        lift = layers[i][1] - layers[i + 1][1];
      face(out, key, [rings[i][k], rings[i][m], rings[i + 1][m], rings[i + 1][k]], [Math.cos(a) + 1e-6, Math.abs(lift) > 1e-6 && layers[i + 1][0] === layers[i][0] ? Math.sign(lift) * 9 : 0, Math.sin(a)], color);
    }
  if (top) face(out, key, rings.at(-1), [0, 1, 0], color);
  if (bottom) face(out, key, rings[0], [0, -1, 0], color);
}

// ---------------------------------------------------------------- masonry
/** One arch: the wall over it on both flanks, its barrel and, near by, the ring of voussoirs. */
function arch(out, [c, r, s], n, detail) {
  const p = (q, i) => [c - q * Math.cos((Math.PI * i) / n), s + q * Math.sin((Math.PI * i) / n)];
  for (let i = 0; i < n; i++) {
    const [a, b] = [p(r, i), p(r, i + 1)],
      m = p(1, i + 0.5);
    const inward = [c - m[0], s - m[1], 0];
    for (const k of [-1, 1]) face(out, 'stone', [[a[0], a[1], k * HALF], [b[0], b[1], k * HALF], [b[0], WALL, k * HALF], [a[0], WALL, k * HALF]], [0, 0, k], STONE);
    face(out, 'stone', [[a[0], a[1], -HALF], [b[0], b[1], -HALF], [b[0], b[1], HALF], [a[0], a[1], HALF]], inward, STONE_DARK);
    if (detail < 2) continue;
    // The ring of voussoirs stands a little forward.
    const w = r > 10 ? 0.95 : 0.7,
      [A, B] = [p(r + w, i), p(r + w, i + 1)],
      z = HALF + 0.12,
      color = detail > 2 && i % 2 ? STONE_PALE : COPING;
    for (const k of [-1, 1]) {
      face(out, 'stone', [[a[0], a[1], k * z], [b[0], b[1], k * z], [B[0], B[1], k * z], [A[0], A[1], k * z]], [0, 0, k], color);
      face(out, 'stone', [[A[0], A[1], k * HALF], [B[0], B[1], k * HALF], [B[0], B[1], k * z], [A[0], A[1], k * z]], inward.map((v) => -v), color);
      face(out, 'stone', [[a[0], a[1], k * HALF], [b[0], b[1], k * HALF], [b[0], b[1], k * z], [a[0], a[1], k * z]], inward, color);
    }
  }
}

/** Pilaster over a pier, from its foot at y to the coping, with the string course breaking forward round it. */
function pilaster(out, c, w, y, detail) {
  for (const k of [-1, 1]) {
    flank(out, 'stone', k, c - w / 2, c + w / 2, y, WALL, -0.1, 0.42, PILASTER);
    flank(out, 'stone', k, c - w / 2 - 0.12, c + w / 2 + 0.12, WALL, DECK + 0.14, 0.4, 0.98, COPING, { bottom: true });
    if (detail > 1) flank(out, 'stone', k, c - w / 2 - 0.12, c + w / 2 + 0.12, 34.2, 34.78, 0.1, 0.6, COPING, { bottom: true });
  }
}

/** Coping, corbels and string course along both flanks (or one) from x0 to x1. */
function crown(out, x0, x1, detail, sides = [-1, 1]) {
  for (const k of sides) {
    flank(out, 'stone', k, x0, x1, WALL, DECK + 0.1, -0.45, 0.55, COPING, { bottom: true });
    if (detail > 1) flank(out, 'stone', k, x0, x1, 34.25, 34.72, -0.1, 0.18, COPING, { bottom: true });
    if (detail === 2) flank(out, 'stone', k, x0, x1, WALL - 0.55, WALL, -0.1, 0.22, STONE_DARK, { bottom: true });
    if (detail < 3) continue;
    const n = Math.round((x1 - x0) / 1.55);
    for (let i = 0; i < n; i++) {
      const c = x0 + ((x1 - x0) * (i + 0.5)) / n;
      flank(out, 'stone', k, c - 0.34, c + 0.34, WALL - 0.6, WALL, -0.05, 0.36, STONE_PALE, { bottom: true });
    }
  }
}

/** The great piers on both sides of the river; `toRiver` is the side the steel arch leans on. */
function riverPier(out, x0, x1, toRiver, detail) {
  const c = (x0 + x1) / 2,
    w = (x1 - x0) / 2,
    shift = toRiver * 1.1;
  if (!detail) return abox(out, 'stone', [x0, -6, -5.4], [x1, WALL, 5.4], STONE);
  abox(out, 'stone', [x0, 6.8, -4.9], [x1, WALL, 4.9], STONE);
  taper(out, 'stone', [c + shift, 0], [w + 2.1, 6.5], 1.6, [w + 1.7, 6.1], 6.8, GRANITE);
  abox(out, 'stone', [c + shift * 1.3 - w - 3.4, -6, -7.7], [c + shift * 1.3 + w + 3.4, 2, 7.7], GRANITE);
  for (const k of [-1, 1]) {
    abox(out, 'stone', [x0 + 0.9, 7.1, k > 0 ? 4.7 : -5.5], [x1 - 0.9, WALL, k > 0 ? 5.5 : -4.7], STONE);
    abox(out, 'stone', [x0 - 0.2, WALL, k > 0 ? 3.7 : -5.95], [x1 + 0.2, DECK + 0.18, k > 0 ? 5.95 : -3.7], GRANITE, { bottom: true });
  }
  if (detail < 2) return;
  for (const [y, Y, d, color] of [[6.8, 7.35, 0.35, GRANITE], [19.85, 20.4, 0.22, COPING], [34.2, 34.78, 0.22, COPING]]) {
    abox(out, 'stone', [x0 + 0.9 - d, y, -5.5 - d], [x1 - 0.9 + d, Y, 5.5 + d], color, { bottom: true });
    abox(out, 'stone', [x0 - d, y + 0.03, -4.9 - d], [x1 + d, Y - 0.03, 4.9 + d], color, { bottom: true });
  }
}

function masonry(out, detail) {
  ARCHES.forEach((a) => arch(out, a, a[1] > 10 ? [4, 8, 12, 24][detail] : [3, 6, 8, 16][detail], detail));
  for (const [x0, x1, west, east] of PIERS) {
    const c = (x0 + x1) / 2,
      w = (x1 - x0) / 2,
      low = Math.min(west, east),
      wide = w > 2;
    for (const k of [-1, 1]) face(out, 'stone', [[x0, west, k * HALF], [x1, east, k * HALF], [x1, WALL, k * HALF], [x0, WALL, k * HALF]], [0, 0, k], STONE);
    taper(out, 'stone', [c, 0], [w + 0.75, HALF + 1], FOOT, [w + 0.22, HALF + 0.36], low, STONE, { top: detail > 0 });
    if (east > west) {
      abox(out, 'stone', [x0 + 1.05, west - 0.1, -HALF - 0.36], [x1 + 0.22, east, HALF + 0.36], STONE);
      if (detail) abox(out, 'stone', [x0 + 0.03, west - 0.1, -HALF + 0.05], [x0 + 1.2, east, HALF - 0.05], STONE);
    }
    if (detail > 0) pilaster(out, c, wide ? w * 2 - 2.2 : 1.5, low, detail);
    if (detail > 1) {
      abox(out, 'stone', [c - w - 0.42, low - 0.55, -HALF - 0.62], [c + w + 0.42, low + 0.04, HALF + 0.62], COPING, { bottom: true });
      if (east > west) abox(out, 'stone', [x0 + 0.9, east - 0.55, -HALF - 0.62], [x1 + 0.42, east + 0.04, HALF + 0.62], COPING, { bottom: true });
    }
  }
  riverPier(out, -94.2, STEEL_X0, 1, detail);
  riverPier(out, STEEL_X1, 56.5, -1, detail);

  // Manhattan: the pier of the small arch grows into the terrace round the gatehouse.
  abox(out, 'stone', [-115.2, FOOT, -HALF], [-109, WALL, HALF], STONE);
  // The Bronx: a solid abutment up the hill, wider on the north from the ramp on.
  abox(out, 'stone', [247.2, 12, -HALF], [EAST, WALL, HALF], STONE);
  abox(out, 'stone', [277.4, 24, -7.7], [EAST, WALL, -HALF + 0.2], STONE);
  if (detail > 0) {
    pilaster(out, -112.1, 4.6, 3, detail);
    pilaster(out, 249.8, 4.4, 14, detail);
    crown(out, TERRACE, -94, detail);
    crown(out, 56.3, 277.4, detail);
    crown(out, 277.4, EAST, detail, [1]);
    abox(out, 'stone', [277.1, WALL, -8.2], [EAST, DECK + 0.1, -7.2], COPING, { bottom: true });
    abox(out, 'stone', [277.1, WALL, -8.2], [278, DECK + 0.1, -HALF], COPING, { bottom: true });
  }
}

// ---------------------------------------------------------------- the steel span
const POSTS = Array.from({ length: 24 }, (_, i) => MID + (i - 11.5) * 5.483);
function steel(out, detail) {
  const n = [6, 16, 24, 48][detail],
    a = STEEL_X0 + 1.4,
    b = STEEL_X1 - 1.4;
  const on = (i) => a + ((b - a) * i) / n;
  for (const k of detail ? [-1, 1] : [0]) {
    const z = k * RIB,
      half = detail ? 0.38 : RIB + 0.38;
    // The rib, 2.2 m deep, and its shoes on the foot of the piers.
    const edge = (x, s) => {
      const g = (-2 * 23.9 * (x - MID)) / 66.4 ** 2,
        l = Math.hypot(1, g);
      return [x - (s * 1.1 * g) / l, rise(x) + (s * 1.1) / l];
    };
    for (let i = 0; i < n; i++) {
      const [p, q, P, Q] = [edge(on(i), -1), edge(on(i + 1), -1), edge(on(i), 1), edge(on(i + 1), 1)];
      for (const s of [-1, 1]) face(out, 'steel', [p, q, Q, P].map(([x, y]) => [x, y, z + s * half]), [0, 0, s], STEEL);
      for (const [u, v, s] of [[p, q, -1], [P, Q, 1]]) face(out, 'steel', [[u[0], u[1], z - half], [v[0], v[1], z - half], [v[0], v[1], z + half], [u[0], u[1], z + half]], [0, s, 0], STEEL_DARK);
      if (detail > 2) {
        const x = on(i + 0.5);
        bar(out, [...edge(x, -0.98), z + k * 0.42], [...edge(x, 0.98), z + k * 0.42], 0.16, 0.14, { color: STEEL_DARK });
      }
    }
    if (detail > 1) for (const [x, X] of [[STEEL_X0 + 0.02, a + 1.6], [b - 1.6, STEEL_X1 - 0.02]]) abox(out, 'steel', [x, 6.9, z - 0.75], [X, 10.2, z + 0.75], STEEL_DARK);
    // Plate girder along the edge of the deck.
    if (!detail) abox(out, 'steel', [STEEL_X0, 35.85, -HALF], [STEEL_X1, DECK - 0.4, HALF], STEEL, { bottom: true });
    const g = (y0, y1, d0, d1, color) => abox(out, 'steel', [STEEL_X0, y0, k > 0 ? HALF + d0 : -HALF - d1], [STEEL_X1, y1, k > 0 ? HALF + d1 : -HALF - d0], color, { bottom: true });
    if (detail) g(35.85, DECK + 0.1, -0.35, 0.1, STEEL);
    if (detail > 1) {
      g(38.95, DECK + 0.14, -0.4, 0.42, STEEL);
      g(35.75, 35.98, -0.4, 0.3, STEEL_DARK);
    }
    if (detail > 2)
      for (let i = 0; i < 49; i++) {
        const x = MID + (i - 24) * 2.7415;
        abox(out, 'steel', [x - 0.09, 35.98, k > 0 ? HALF + 0.05 : -HALF - 0.24], [x + 0.09, 38.95, k > 0 ? HALF + 0.24 : -HALF - 0.05], STEEL_DARK);
      }
    POSTS.forEach((x, i) => {
      if (detail === 0 && i % 4 !== 1) return;
      const y = rise(x) + 0.9,
        w = detail ? 0.55 : 0.9;
      bar(out, [x, y, z], [x, 35.9, z], w, detail ? 0.5 : 2 * RIB, { side: [0, 0, 1], plate: detail < 1 });
    });
  }
  if (detail < 1) return;
  // Across the bridge: floor beams, crossed bracing between the posts, and lacing between the two ribs.
  POSTS.forEach((x) => {
    const y = rise(x);
    if (detail > 1) bar(out, [x, 36.75, -HALF + 0.3], [x, 36.75, HALF - 0.3], 1.7, 0.24, { side: [1, 0, 0], color: STEEL_DARK, plate: detail < 3 });
    const h = 35.7 - (y + 1),
      m = Math.max(0, Math.round(h / 6));
    if (detail < 2) return;
    for (let j = 0; j < m; j++) {
      const [p, q] = [y + 1 + (h * j) / m, y + 1 + (h * (j + 1)) / m];
      for (const s of [-1, 1]) bar(out, [x, p, -s * RIB], [x, q, s * RIB], 0.24, 0.14 + s * 0.02, { side: [1, 0, 0], color: STEEL_DARK, plate: detail < 3 });
      bar(out, [x, p, -RIB], [x, p, RIB], 0.3, 0.2, { side: [1, 0, 0], color: STEEL_DARK, plate: detail < 3 });
    }
  });
  const m = detail > 1 ? 24 : 12;
  for (let i = 0; i < m; i++) {
    const [x, X] = [a + ((b - a) * i) / m, a + ((b - a) * (i + 1)) / m];
    for (const lift of detail > 2 ? [-0.95, 0.85] : [-0.3])
      for (const s of [-1, 1]) bar(out, [x, rise(x) + lift, -s * RIB], [X, rise(X) + lift, s * RIB], 0.26, 0.14 + s * 0.02, { side: [0, 1, 0], color: STEEL_DARK, plate: detail < 3 });
  }
}

// ---------------------------------------------------------------- the path
const LAMPS = [-104, -68, -31, 3, 37, 70.5, 100, 129, 164, 198.5, 232.5, 268];
function path(out, detail) {
  // Brick between granite kerbs, brighter over the steel span.
  for (const [x, X, color] of [[TERRACE, -94.2, BROWN], [-94.2, 56.5, RED], [56.5, 298.6, BROWN]]) abox(out, 'brick', [x, 38.75, -HALF + 0.4], [X, DECK, HALF - 0.4], color);
  if (detail) abox(out, 'steel', [STEEL_X0, 38.45, -HALF + 0.3], [STEEL_X1, 38.72, HALF - 0.3], STEEL_DARK, { bottom: true });
  if (detail < 1) return;
  abox(out, 'paving', [298.6, 38.6, -HALF], [EAST, DECK, HALF], PAVE);
  abox(out, 'paving', [277.6, 38.6, -7.4], [EAST, DECK - 0.02, -HALF + 0.3], PAVE);
  if (detail < 2) return;
  if (detail > 2) abox(out, 'paving', [-111, 39, -3.2], [-94.8, DECK + 0.16, -0.7], PAVE);
  // Railings: flat rails and balusters, with the taller posts of the safety net outside them.
  const run = (z, x0, x1, k) => {
    abox(out, 'iron', [x0, DECK + 1.16, z - 0.05], [x1, DECK + 1.24, z + 0.05], IRON, { bottom: true });
    abox(out, 'iron', [x0, DECK + 0.24, z - 0.035], [x1, DECK + 0.3, z + 0.035], IRON, { bottom: true });
    const n = Math.round((x1 - x0) / 3);
    for (let i = 0; i <= n; i++) {
      const x = x0 + 0.05 + ((x1 - x0 - 0.1) * i) / n;
      if (detail > 2) abox(out, 'iron', [x - 0.05, DECK + 0.05, z - 0.055], [x + 0.05, DECK + 1.3, z + 0.055], IRON);
      if (k && (detail > 2 || i % 2)) abox(out, 'iron', [x + 0.6, DECK - 0.1, z + k * 0.45 - 0.05], [x + 0.7, DECK + 2.9, z + k * 0.45 + 0.05], POST);
      if (detail < 3 || i === n) continue;
      const m = 6;
      for (let j = 1; j < m; j++) bar(out, [x + ((x1 - x0) / n / m) * j, DECK + 0.29, z], [x + ((x1 - x0) / n / m) * j, DECK + 1.18, z], 0.045, 0.045, { side: [0, 0, 1], color: IRON, key: 'iron' });
    }
  };
  run(HALF - 0.12, -120, EAST - 3.4, 1);
  run(-HALF + 0.12, TERRACE, 277.6, -1);
  run(-7.7, 277.6, EAST - 0.2, 0);
  for (const k of [-1, 1])
    LAMPS.forEach((x) => {
      const z = k * (HALF - 0.62);
      abox(out, 'iron', [x - 0.16, DECK, z - 0.16], [x + 0.16, DECK + 0.7, z + 0.16], IRON);
      abox(out, 'iron', [x - 0.06, DECK + 0.7, z - 0.06], [x + 0.06, DECK + 3.7, z + 0.06], IRON);
      if (detail < 3) return abox(out, 'iron', [x - 0.2, DECK + 3.7, z - 0.2], [x + 0.2, DECK + 4.6, z + 0.2], IRON, { bottom: true });
      lathe(out, 'iron', [x, z], [[DECK + 3.7, 0.12, 0.12], [DECK + 4.3, 0.24, 0.24]], 6, LAMP);
      lathe(out, 'iron', [x, z], [[DECK + 4.3, 0.3, 0.3], [DECK + 4.55, 0.12, 0.12], [DECK + 4.85, 0.03, 0.03]], 6, IRON, { capBottom: true });
    });
}

// ---------------------------------------------------------------- the two gatehouses
/** A small flat-roofed granite house: walls, base, cornice and a sunk roof behind the parapet. */
function house(out, blocks, y, Y, detail) {
  blocks.forEach(([x0, z0, x1, z1], i) => {
    if (i > 0 && !detail) return;
    const l = i * 0.03;
    abox(out, 'stone', [x0, y - (i || Y > 44 ? 5 : 1), z0], [x1, Y - 0.6 - l, z1], GRANITE);
    if (detail < 1) return;
    abox(out, 'paving', [x0 + 0.5, Y - 0.62, z0 + 0.5], [x1 - 0.5, Y - 0.32 - l, z1 - 0.5], ROOF);
    const e = 0.32,
      rim = (a, b, A, B) => abox(out, 'stone', [a, Y - 0.75, b], [A, Y - l, B], COPING, { bottom: true });
    rim(x0 - e, z0 - e, x1 + e, z0 + 0.5);
    rim(x0 - e, z1 - 0.5, x1 + e, z1 + e);
    rim(x0 - e, z0 + 0.5, x0 + 0.5, z1 - 0.5);
    rim(x1 - 0.5, z0 + 0.5, x1 + e, z1 - 0.5);
    if (detail > 1) abox(out, 'stone', [x0 - 0.14, y - 1, z0 - 0.14], [x1 + 0.14, y + 0.9, z1 + 0.14], STONE_PALE);
  });
}
/** A framed opening on a wall: a pale surround standing forward and a dark leaf in it. */
function opening(out, F, u, w, y0, y1, d = 0) {
  fbox(out, 'stone', F, u - w / 2 - 0.3, u + w / 2 + 0.3, y1, y1 + 0.45, d - 0.1, d + 0.2, COPING, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'stone', F, u + s * (w / 2 + 0.15) - 0.15, u + s * (w / 2 + 0.15) + 0.15, y0, y1, d - 0.1, d + 0.16, COPING);
  quad4(out, 'iron', F.P(u - w / 2, y0, d + 0.06), F.P(u + w / 2, y0, d + 0.06), F.P(u + w / 2, y1, d + 0.06), F.P(u - w / 2, y1, d + 0.06), DARK);
}

function ends(out, detail) {
  // The terrace on the Manhattan side: masonry down to the hillside, paved, with a rail along its open edges.
  const edge = [[-151, -5], [-142, -5.4], [-142, -9.2], [TERRACE, -9.2], [TERRACE, 4.05], [-120.2, 4.05], [-120.2, 6.4], [-133.5, 6.4], [-139.5, 12.5], [-146, 12.5], [-144.4, 4], [-147, 0]];
  extrude(out, 'stone', detail ? edge : [[-151, -5], [TERRACE, -9.2], [TERRACE, 6.4], [-144, 12.5]], 0, WALL + 0.1, STONE);
  if (detail) extrude(out, 'paving', edge, WALL + 0.1, DECK - 0.02, PAVE);
  if (detail > 1) {
    const rail = (a, b) => {
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]],
        l = Math.hypot(dx, dz),
        n = Math.round(l / 2.2),
        p = (t, y) => [a[0] + dx * t, y, a[1] + dz * t],
        side = [-dz / l, 0, dx / l];
      for (const y of [0.28, 1.18]) bar(out, p(0, DECK + y), p(1, DECK + y), 0.08, 0.08, { side, color: IRON, key: 'iron' });
      for (let i = 0; i <= n; i++) abox(out, 'iron', [p(i / n, 0)[0] - 0.05, DECK - 0.05, p(i / n, 0)[2] - 0.05], [p(i / n, 0)[0] + 0.05, DECK + 1.26, p(i / n, 0)[2] + 0.05], IRON);
      if (detail > 2) for (let i = 0; i < n * 4; i++) if (i % 4) bar(out, p(i / n / 4, DECK + 0.3), p(i / n / 4, DECK + 1.16), 0.045, 0.045, { side, color: IRON, key: 'iron' });
    };
    rail([-141.8, -9], [TERRACE - 0.2, -9]);
    rail([TERRACE - 0.2, -9], [TERRACE - 0.2, -4]);
    rail([-120.4, 6.2], [-133.4, 6.2]);
    rail([-133.4, 6.2], [-139.4, 12.3]);
  }
  house(out, [[-132.4, -3.6, -122.1, 4.6]], DECK, 43.9, detail);
  house(out, [[EAST + 0.1, -4, 315.6, 4.05], [306.2, 3.5, 313.6, 6.3]], DECK, 44.5, detail);
  if (detail < 2) return;
  opening(out, facade([-122.1, 0.5], [0, -1]), 0, 1.7, DECK, DECK + 2.7);
  opening(out, facade([-132.4, 0.5], [0, 1]), 0, 2.2, DECK, DECK + 2.7);
  const F = facade([EAST + 0.1, 0], [0, 1]);
  opening(out, F, 0, 1.8, DECK, DECK + 2.9);
  for (const u of [-2.5, 2.5]) opening(out, F, u, 0.9, DECK + 1.2, DECK + 2.9);
  if (detail < 3) return;
  opening(out, facade([309.9, 6.3], [1, 0]), 0, 1.4, DECK + 1.2, DECK + 3);
  for (const u of [-3, 0, 3]) opening(out, facade([-127.2, 4.6], [1, 0]), u, 0.9, DECK + 1.2, DECK + 2.8);
  // The round granite curb by the Manhattan gatehouse.
  lathe(out, 'stone', [-117.4, 0.7], [[DECK - 0.1, 0.8, 0.8], [DECK + 0.7, 0.75, 0.75]], 8, GRANITE);
}

// ---------------------------------------------------------------- the water tower
const TOWER = 61.2;
/** A tall round-headed window on a face of the tower. */
function lancet(out, F, u, y, w, h, detail, { d = 0, frame = 0.22, pane = DARK } = {}) {
  const n = detail > 2 ? 8 : 4,
    line = (r, foot) => [[u - r, foot], ...Array.from({ length: n + 1 }, (_, i) => [u - r * Math.cos((Math.PI * i) / n), y + h - w / 2 + r * Math.sin((Math.PI * i) / n)]), [u + r, foot]];
  const [a, b] = [line(w / 2, y), line(w / 2 + frame, y)];
  const look = [F.P(0, 0, 1)[0] - F.P(0, 0, 0)[0], 0, F.P(0, 0, 1)[2] - F.P(0, 0, 0)[2]];
  face(out, 'iron', a.slice(1, -1).map(([p, q]) => F.P(p, q, d + 0.05)).concat([F.P(u + w / 2, y, d + 0.05), F.P(u - w / 2, y, d + 0.05)]), look, pane);
  if (detail < 2) return;
  for (let i = 0; i + 1 < a.length; i++) {
    if (Math.hypot(a[i][0] - a[i + 1][0], a[i][1] - a[i + 1][1]) < 1e-6) continue;
    face(out, 'stone', [F.P(...a[i], d + 0.16), F.P(...a[i + 1], d + 0.16), F.P(...b[i + 1], d + 0.16), F.P(...b[i], d + 0.16)], look, STONE_PALE);
    const mid = [(b[i][0] + b[i + 1][0]) / 2 - u, (b[i][1] + b[i + 1][1]) / 2 - (y + h / 2)],
      o = F.P(0, 0, 0),
      q = F.P(mid[0], mid[1], 0);
    const away = [q[0] - o[0], q[1] - o[1], q[2] - o[2]];
    face(out, 'stone', [F.P(...b[i], d - 0.02), F.P(...b[i + 1], d - 0.02), F.P(...b[i + 1], d + 0.16), F.P(...b[i], d + 0.16)], away, STONE_PALE);
    face(out, 'stone', [F.P(...a[i], d + 0.02), F.P(...a[i + 1], d + 0.02), F.P(...a[i + 1], d + 0.16), F.P(...a[i], d + 0.16)], away.map((v) => -v), STONE_PALE);
  }
  fbox(out, 'stone', F, u - w / 2 - frame - 0.1, u + w / 2 + frame + 0.1, y - 0.3, y, d - 0.05, d + 0.24, STONE_PALE, { bottom: true });
}

function tower(out, detail) {
  const y = TOWER;
  if (detail === 0) {
    eight(out, 'stone', [[y - 9, 5], [y + 5.6, 4.45], [y + 44.7, 4.75]], STONE);
    eight(out, 'steel', [[y + 44.7, 5.35], [y + 50.2, 2.1], [y + 60.5, 0.15]], COPPER);
    return;
  }
  eight(out, 'stone', [[y - 9, 5.05], [y + 4.75, 5]], STONE_DARK);
  eight(out, 'stone', [[y + 4.75, 5.12], [y + 5.15, 5.12], [y + 6.4, 4.5]], GRANITE, { bottom: true });
  eight(out, 'stone', [[y + 6.3, 4.42], [y + 33.4, 4.42]], STONE);
  eight(out, 'stone', [[y + 34.6, 4.98], [y + 35.3, 4.98], [y + 35.6, 4.62]], COPING, { bottom: true });
  eight(out, 'stone', [[y + 33.3, 4.5], [y + 42.8, 4.5]], STONE);
  eight(out, 'stone', [[y + 43.8, 5.1], [y + 44.6, 5.2]], COPING, { bottom: true });
  eight(out, 'stone', [[y + 42.7, 4.55], [y + 43.9, 4.55]], STONE);
  eight(out, 'steel', [[y + 44.6, 5.42], [y + 44.85, 5.42], [y + 46.4, 4.1], [y + 48.2, 2.95], [y + 50.2, 2.15]], COPPER, { bottom: true });
  eight(out, 'steel', [[y + 50.1, 1.85], [y + 53.7, 1.85]], COPPER_DARK);
  eight(out, 'steel', [[y + 53.6, 2.5], [y + 53.95, 2.5], [y + 55, 1.55], [y + 56.8, 0.85], [y + 58.8, 0.4], [y + 59.8, 0.22]], COPPER, { bottom: true });
  if (detail > 1) {
    lathe(out, 'steel', T, [[y + 59.7, 0.1, 0.1], [y + 60, 0.4, 0.4], [y + 60.4, 0.42, 0.42], [y + 60.8, 0.08, 0.08]], 8, COPPER, { capBottom: true });
    abox(out, 'iron', [T[0] - 0.05, y + 60.7, T[1] - 0.05], [T[0] + 0.05, y + 62.6, T[1] + 0.05], IRON);
  }
  for (let k = 0; k < 8; k++) {
    const a = ((k + 1) * Math.PI) / 4,
      [nx, nz] = [Math.cos(a), Math.sin(a)],
      F = facade(T, [nz, -nx]);
    // The belfry's paired windows and the louvres of the lantern.
    for (const u of [-0.78, 0.78]) lancet(out, F, u, y + 36.6, 0.95, 4.9, detail, { d: 4.5, pane: BLIND });
    if (detail > 1) lancet(out, F, 0, y + 50.7, 0.8, 2.3, 1, { d: 1.85 });
    // Slits up the stair, alternating from side to side.
    if (detail > 1 && k % 2 === 0) for (const h of k % 4 ? [9.5, 21] : [15, 27]) lancet(out, F, 0, y + h, 0.85, 3, detail, { d: 4.42 });
    if (detail > 1) {
      const n = detail > 2 ? 7 : 0;
      for (const [h, r, w] of [[33.4, 4.5, 3.7], [42.6, 4.5, 3.75]]) {
        if (!n) fbox(out, 'stone', F, -1.95, 1.95, y + h + 0.6, y + h + 1.2, r - 0.1, r + 0.36, STONE_PALE, { bottom: true });
        for (let i = 0; i < n; i++) {
          const u = ((i + 0.5) / n - 0.5) * w;
          fbox(out, 'stone', F, u - 0.16, u + 0.16, y + h - 0.3, y + h + 0.5, r - 0.1, r + 0.2, STONE_PALE, { bottom: true });
          fbox(out, 'stone', F, u - 0.16, u + 0.16, y + h + 0.5, y + h + 1.23, r - 0.1, r + 0.42, STONE_PALE, { bottom: true });
        }
      }
    }
    if (k === 3 || k === 7) lancet(out, F, 0, y, 1.6, 3.4, detail, { d: 5.05, frame: 0.45 });
  }
}

const OVER = ['wall', 'foundation', 'roof', 'trim'];
function build(out, detail) {
  masonry(out, detail);
  steel(out, detail);
  path(out, detail);
  ends(out, detail);
  tower(out, detail);
}
function skyline(out) {
  build(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

