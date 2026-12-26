/**
 * Miyahara: the brick walls of the eye hospital of 1927 with a folded glass volume above, new in 2012.
 * The long wall stands on Luchuan East Street, a chamfered corner holds the entrance with its
 * four columns, and a low wall with arches follows Zhongshan Road.
 *
 * Plan and heights were measured with the cameras of three open photographs solved together
 * (reference-rights/open-review.md). The long wall came out 30.9 m long, the length of the mapped
 * one (OpenStreetMap way 654378518), and is laid on it. Coordinates below are metres from the
 * corner J between long wall and chamfer: x away from Luchuan East Street, z towards Zhongshan
 * Road. y = 0 is the pavement at that corner.
 */
import {
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.08, roughness: 0.7 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', metallic: 0.08, roughness: 0.78 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.12, roughness: 0.24 },
  timber: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const brick = rgb('a25d49');
const brickDark = rgb('8a4c3d');
const ring = rgb('96543f');
const inner = rgb('6c3d32');
const cement = rgb('b1ab99');
const lintel = rgb('b4b2a8');
const plate = rgb('8d8a7c');
const letters = rgb('5c5a50');
const grey = rgb('9c9b94');
const paving = rgb('8f8c85');
const black = rgb('2b2e30');
const soffit = rgb('1f2224');
const glassLow = rgb('4a6275');
const glassMid = rgb('3a5064');
const glassHigh = rgb('324558');
const bars = rgb('c6ccce');
const shade = rgb('22282a');
const copper = rgb('a8683c');
const doorWood = rgb('7a4a32');
const deckGrey = rgb('5f6262');
const pipe = rgb('26282a');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const ORIGIN = [-7.7, 2.3];
const at = (x, z) => [x + ORIGIN[0], z + ORIGIN[1]];
const p3 = (x, y, z) => [x + ORIGIN[0], y, z + ORIGIN[1]];

const LONG = 30.93;
const M = [7.26, 5.07];
const CHAMFER = Math.hypot(M[0], M[1]);
const TURN = Math.hypot(0.9549, -0.2968);
const E = [0.9549 / TURN, -0.2968 / TURN];
const WING = 11.35;
const END = [M[0] + E[0] * WING, M[1] + E[1] * WING];
const FOOT = -2.8;
/** Heights: low wall, brick and parapet of the long wall, glass edges, roof. */
const LOW = 4.21;
const BRICK = 6.44;
const TOP = 7.48;
const EDGE = 6.45;
const STEP = 9.55;
const ROOF = 15.2;
const STEP_Z = -4.08;
/** Distance of the glass storey behind the low brick walls. */
const SET = 3.6;

const long = facade(at(0, -LONG), [0, 1]);
const chamfer = facade(at(0, 0), M);
const wing = facade(at(...M), E);
/** z of a place on the long wall to its distance from the far end. */
const lu = (z) => z + LONG;

const LONG_ARCHES = [
  [-2.12, 1.06],
  [-6.28, 1.18],
  [-11.1, 1.36],
  [-15.5, 1.24],
  [-20.0, 1.32],
  [-24.35, 1.28],
  [-28.55, 1.26],
].map(([z, w]) => [lu(z), w]);
const WING_ARCHES = [
  [2.5, 0.86],
  [5.58, 0.82],
  [8.75, 0.84],
];
/** Middle of each upper window; the one next to the corner is bricked up behind a grille. */
const WINDOWS = [-2.03, -5.22, -7.38, -10.22, -12.2, -14.58, -16.55, -18.9, -20.8, -23.12, -25.0, -27.44, -29.32].map(lu);
const POSTS = [-3.94, -9.18, -13.82, -18.14, -22.45, -26.98].map(lu);
const [SPRING, CROWN] = [1.93, 3.04];

/** Glass corners: lower edge and roof edge. */
const G2 = [2.05, -1.05];
const G3 = [7.8, 2.97];
const G4 = [18.08, -0.66];
const T1 = [4.54, -LONG];
const T2 = [4.54, -2.65];
const T3 = [8.42, 0.02];
const T4 = [17.94, -3.34];
const slope = (y) => G2[0] + ((T2[0] - G2[0]) * (y - EDGE)) / (ROOF - EDGE);

const minus = (a, b) => a.map((v, i) => v - b[i]);
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const l = Math.hypot(...a);
  return a.map((v) => v / l);
};
const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Lower brick wall with arches, deep reveals and dark rooms behind. */
function arcade(out, F, u0, u1, arches, top, tier) {
  const depth = 0.42;
  const n = tier > 1 ? 10 : 6;
  if (tier === 0) {
    flat(out, 'brick', F, u0, u1, 0, top, 0, mix(brick, shade, 0.16));
    return;
  }
  const sorted = [...arches].sort((a, b) => a[0] - b[0]);
  let u = u0;
  for (const [c, w] of sorted) {
    flat(out, 'brick', F, u, c - w, 0, top, 0, brick);
    const arc = Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI * (1 - i / n);
      return [c + w * Math.cos(a), SPRING + (CROWN - SPRING) * Math.sin(a)];
    });
    arc[0] = [c - w, SPRING];
    arc[n] = [c + w, SPRING];
    for (let i = 0; i < n; i++) {
      const [a, b] = [arc[i], arc[i + 1]];
      quad4(out, 'brick', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], top, 0), F.P(a[0], top, 0), brick);
      if (tier < 2) {
        quad4(out, 'glass', F.P(a[0], 0, 0), F.P(b[0], 0, 0), F.P(b[0], b[1], 0), F.P(a[0], a[1], 0), shade);
        continue;
      }
      quad4(out, 'brick', F.P(b[0], b[1], 0), F.P(a[0], a[1], 0), F.P(a[0], a[1], -depth), F.P(b[0], b[1], -depth), inner);
      quad4(out, 'glass', F.P(a[0], 0, -depth), F.P(b[0], 0, -depth), F.P(b[0], b[1], -depth), F.P(a[0], a[1], -depth), shade);
      const grow = (p) => [c + (p[0] - c) * (1 + 0.27 / w), SPRING + (p[1] - SPRING) * (1 + 0.27 / (CROWN - SPRING))];
      const [e, f] = [grow(a), grow(b)];
      quad4(out, 'brick', F.P(a[0], a[1], 0.035), F.P(b[0], b[1], 0.035), F.P(f[0], f[1], 0.035), F.P(e[0], e[1], 0.035), ring);
    }
    if (tier > 1) {
      quad4(out, 'brick', F.P(c - w, 0, 0), F.P(c - w, 0, -depth), F.P(c - w, SPRING, -depth), F.P(c - w, SPRING, 0), inner);
      quad4(out, 'brick', F.P(c + w, 0, -depth), F.P(c + w, 0, 0), F.P(c + w, SPRING, 0), F.P(c + w, SPRING, -depth), inner);
      quad4(out, 'base', F.P(c - w, 0.02, 0), F.P(c + w, 0.02, 0), F.P(c + w, 0.02, -depth), F.P(c - w, 0.02, -depth), paving);
      // Glazing bars and a dark timber front inside the arch.
      fbox(out, 'metal', F, c - 0.03, c + 0.03, 0.1, CROWN - 0.04, -depth, -depth + 0.06, pipe);
      fbox(out, 'metal', F, c - w, c + w, SPRING - 0.04, SPRING + 0.03, -depth, -depth + 0.06, pipe, { bottom: true });
    }
    u = c + w;
  }
  flat(out, 'brick', F, u, u1, 0, top, 0, brick);
  if (tier < 2) return;
  u = u0;
  for (const [c, w] of [...sorted, [u1 + 0.3, 0.3]]) {
    if (c - w - u > 0.1) {
      fbox(out, 'brick', F, u, c - w, SPRING - 0.1, SPRING + 0.02, -0.05, 0.06, brickDark, { bottom: true });
      fbox(out, 'stone', F, u, c - w, FOOT, 0.42, -0.05, 0.05, cement);
    }
    u = c + w;
  }
}

/** Upper wall with tall openings. */
function upperWall(out, tier) {
  const F = long;
  const [y0, y1, sill, head] = [3.6, BRICK, 4.21, 6.15];
  if (tier === 0) {
    flat(out, 'brick', F, 0, LONG, y0, y1, 0, mix(brick, shade, 0.2));
    return;
  }
  const half = 0.53;
  const open = [...WINDOWS].sort((a, b) => a - b);
  let u = 0;
  for (const c of open) {
    flat(out, 'brick', F, u, c - half, y0, y1, 0, brick);
    flat(out, 'brick', F, c - half, c + half, y0, sill, 0, brick);
    flat(out, 'brick', F, c - half, c + half, head, y1, 0, brick);
    u = c + half;
    const blind = c === WINDOWS[0];
    if (tier === 1) {
      flat(out, blind ? 'brick' : 'glass', F, c - half, c + half, sill, head, 0, blind ? brickDark : shade);
      continue;
    }
    const d = blind ? -0.12 : -0.2;
    const [a, b] = [c - half, c + half];
    quad4(out, 'brick', F.P(a, sill, 0), F.P(a, sill, d), F.P(a, head, d), F.P(a, head, 0), blind ? brickDark : ring);
    quad4(out, 'brick', F.P(b, sill, d), F.P(b, sill, 0), F.P(b, head, 0), F.P(b, head, d), blind ? brickDark : ring);
    quad4(out, 'brick', F.P(b, head, 0), F.P(a, head, 0), F.P(a, head, d), F.P(b, head, d), inner);
    quad4(out, 'stone', F.P(a, sill, 0), F.P(b, sill, 0), F.P(b, sill, d), F.P(a, sill, d), cement);
    if (!blind) {
      flat(out, 'glass', F, a, b, sill, head, d, shade);
      continue;
    }
    flat(out, 'brick', F, a, b, sill, head, d, brickDark);
    flat(out, 'timber', F, a + 0.05, b - 0.05, 5.62, head - 0.04, d + 0.04, mix(plate, shade, 0.35));
    for (const x of [a + 0.08, c - 0.16, c + 0.16, b - 0.08]) fbox(out, 'metal', F, x - 0.02, x + 0.02, sill - 0.02, 5.24, 0.03, 0.07, lintel);
    for (const y of [4.24, 4.56, 4.9, 5.22]) fbox(out, 'metal', F, a - 0.02, b + 0.02, y - 0.02, y + 0.02, 0.03, 0.08, lintel, { bottom: true });
  }
  flat(out, 'brick', F, u, LONG, y0, y1, 0, brick);
}

/** Cement cornice and parapet of the long wall, with its rounded posts. */
function parapet(out, tier) {
  const F = long;
  if (tier === 0) {
    fbox(out, 'stone', F, 0, LONG, BRICK, TOP, -0.4, 0.08, cement, { bottom: true });
    return;
  }
  fbox(out, 'stone', F, 0, LONG + 0.02, BRICK, BRICK + 0.13, -0.45, 0.14, cement, { bottom: true });
  fbox(out, 'stone', F, 0, LONG + 0.05, BRICK + 0.13, BRICK + 0.3, -0.45, 0.24, cement, { bottom: true });
  fbox(out, 'stone', F, 0, LONG, BRICK + 0.3, TOP - 0.13, -0.34, 0.05, mix(cement, plate, 0.35));
  fbox(out, 'stone', F, 0, LONG + 0.02, TOP - 0.13, TOP, -0.4, 0.12, cement, { bottom: true });
  for (const c of POSTS) {
    fbox(out, 'stone', F, c - 0.2, c + 0.2, BRICK + 0.3, TOP + 0.17, -0.42, 0.17, cement);
    if (tier < 2) continue;
    fbox(out, 'stone', F, c - 0.13, c + 0.13, TOP + 0.17, TOP + 0.26, -0.36, 0.13, cement);
    for (const s of [-0.09, 0.05]) fbox(out, 'stone', F, c + s, c + s + 0.04, BRICK + 0.34, TOP + 0.1, 0.17, 0.21, plate);
  }
  if (tier < 2) return;
  for (const c of [POSTS[0], POSTS[2], POSTS[4]]) fbox(out, 'metal', F, c + 0.3, c + 0.39, 0.1, BRICK, 0.04, 0.13, pipe);
}

/** Entrance corner: white piers, columns, lintel with the old name, porch and doors. */
function entrance(out, tier) {
  const F = chamfer;
  const L = CHAMFER;
  // Tall pier at the end of the long wall and low pier at the wing.
  fbox(out, 'stone', F, -0.02, 0.36, FOOT, BRICK, -0.46, 0.03, lintel);
  fbox(out, 'stone', F, L - 0.34, L + 0.02, FOOT, LOW + 0.03, -0.4, 0.03, lintel);
  fbox(out, 'brick', F, 0.36, L - 0.34, 3.59, LOW, -0.36, 0, brick, { bottom: true });
  fbox(out, 'stone', F, 1.07, 8.08, 2.74, 3.59, -0.42, 0.05, lintel, { bottom: true });
  for (const [a, b] of [[0.36, 1.07], [8.08, L - 0.34]]) fbox(out, 'brick', F, a, b, 0.43, 3.59, -0.36, 0, brick);
  for (const [a, b] of [[1.07, 1.36], [7.8, 8.08]]) fbox(out, 'brick', F, a, b, 0.43, 2.74, -0.36, 0, brick);
  for (const [a, b] of [[-0.05, 2.51], [6.64, L + 0.05]]) fbox(out, 'base', F, a, b, FOOT, 0.43, -0.5, 0.14, cement);
  if (tier === 0) {
    flat(out, 'glass', F, 1.36, 7.8, 0, 2.74, -0.3, shade);
    return;
  }
  const back = -2.3;
  const sides = tier > 1 ? 14 : 6;
  for (const c of [1.48, 2.19, 6.94, 7.66]) {
    const [x, , z] = F.P(c, 0, -0.18);
    if (tier > 1) {
      lathe(out, 'stone', [x, z], [[0.43, 0.24, 0.24], [0.5, 0.24, 0.24], [0.54, 0.2, 0.2], [2.36, 0.165, 0.165], [2.4, 0.19, 0.19], [2.5, 0.2, 0.2]], sides, lintel, { capTop: false });
      fbox(out, 'stone', F, c - 0.27, c + 0.27, 2.62, 2.74, -0.42, 0.06, lintel, { bottom: true });
      for (const s of [-1, 1]) {
        fbox(out, 'stone', F, c + (s > 0 ? 0.1 : -0.3), c + (s > 0 ? 0.3 : -0.1), 2.42, 2.62, -0.4, 0.05, cement, { bottom: true });
      }
      fbox(out, 'stone', F, c - 0.1, c + 0.1, 2.5, 2.62, -0.38, 0.04, cement);
    } else lathe(out, 'stone', [x, z], [[0.43, 0.2, 0.2], [2.74, 0.18, 0.18]], sides, lintel, { capTop: false });
  }
  // Porch: paving, ceiling, side walls and the doors at the back.
  quad4(out, 'base', F.P(0.36, 0.06, 0.1), F.P(L - 0.34, 0.06, 0.1), F.P(L - 0.34, 0.06, back), F.P(0.36, 0.06, back), paving);
  quad4(out, 'metal', F.P(L - 0.34, 2.74, -0.36), F.P(0.36, 2.74, -0.36), F.P(0.36, 2.74, back), F.P(L - 0.34, 2.74, back), soffit);
  quad4(out, 'brick', F.P(1.0, 0, 0), F.P(1.0, 0, back), F.P(1.0, 2.74, back), F.P(1.0, 2.74, 0), brickDark);
  quad4(out, 'brick', F.P(7.9, 0, back), F.P(7.9, 0, 0), F.P(7.9, 2.74, 0), F.P(7.9, 2.74, back), brickDark);
  flat(out, 'brick', F, 1.0, 3.0, 0, 2.74, back, brickDark);
  flat(out, 'brick', F, 6.3, 7.9, 0, 2.74, back, brickDark);
  flat(out, 'glass', F, 3.0, 6.3, 0, 2.74, back, shade);
  if (tier < 2) return;
  for (const u of [3.0, 3.86, 4.62, 5.38, 6.2]) fbox(out, 'timber', F, u, u + 0.1, 0.06, 2.5, back, back + 0.12, doorWood);
  fbox(out, 'timber', F, 3.0, 6.3, 2.42, 2.54, back, back + 0.14, doorWood, { bottom: true });
  fbox(out, 'timber', F, 3.0, 6.3, 0.06, 0.24, back, back + 0.1, doorWood);
  for (const u of [4.42, 4.86]) fbox(out, 'metal', F, u, u + 0.06, 0.9, 1.5, back + 0.16, back + 0.2, copper, { bottom: true });
  // The name of the old city health office on the lintel, six signs.
  fbox(out, 'stone', F, 3.12, 5.96, 2.93, 3.47, 0.05, 0.09, mix(plate, lintel, 0.4), { bottom: true });
  flat(out, 'stone', F, 3.2, 5.88, 2.99, 3.41, 0.12, plate);
  for (let k = 0; k < 6; k++) {
    const u = 3.34 + k * 0.42;
    for (const y of [3.08, 3.19, 3.3]) flat(out, 'stone', F, u, u + 0.26, y, y + 0.035, 0.155, letters);
    flat(out, 'stone', F, u + 0.11, u + 0.15, 3.05, 3.36, 0.19, letters);
  }
}

/** Terraces, set-back glass storey and the dark undersides of the glass volume. */
function middle(out, tier) {
  const dark = mix(shade, black, 0.5);
  const x = 3.5;
  const deck = BRICK - 0.02;
  // Roof terrace on the long wing and its set-back wall.
  quad4(out, 'base', p3(0.3, deck, -0.1), p3(x, deck, -0.1), p3(x, deck, -LONG), p3(0.3, deck, -LONG), deckGrey);
  quad4(out, 'glass', p3(x, deck, -LONG), p3(x, deck, STEP_Z), p3(x, STEP, STEP_Z), p3(x, STEP, -LONG), dark);
  quad4(out, 'metal', p3(slope(STEP), STEP, STEP_Z), p3(slope(STEP), STEP, -LONG), p3(x, STEP, -LONG), p3(x, STEP, STEP_Z), soffit);
  // Fascia under the long glass.
  const edge = facade(at(slope(STEP) - 0.06, -LONG), [0, 1]);
  fbox(out, 'metal', edge, 0, LONG + STEP_Z, STEP - 0.16, STEP, -0.3, 0, black, { bottom: true });
  // Return of the lower glass towards the terrace.
  const cut = [[slope(EDGE), EDGE], [slope(STEP), STEP], [x, STEP], [x, EDGE]].map(([a, y]) => p3(a, y, STEP_Z));
  quad4(out, 'glass', cut[0], cut[1], cut[2], cut[3], glassMid);
  // Brick end of the long wing above the porch, and the set-back storey behind the corner.
  quad4(out, 'brick', p3(0.2, 3.9, -0.1), p3(x, 3.9, -0.1), p3(x, EDGE, -0.1), p3(0.2, EDGE, -0.1), brick);
  quad4(out, 'brick', p3(x, 3.9, -0.1), p3(x, 3.9, -2.1), p3(x, EDGE, -2.1), p3(x, EDGE, -0.1), brick);
  const lower = (F, u0, u1) => flat(out, 'glass', F, u0, u1, 3.9, EDGE, -SET, dark);
  // Both glass planes meet at this distance from the corner of the brick walls.
  const miter = SET * Math.tan((Math.atan2(M[1], M[0]) - Math.atan2(E[1], E[0])) / 2);
  lower(chamfer, 0.4, CHAMFER - miter);
  lower(wing, miter, WING);
  if (tier > 1) {
    // Copper alcove between pale frames, posts of the glass storey.
    fbox(out, 'stone', chamfer, 2.55, 6.5, 4.0, 5.8, -SET, -SET + 0.1, plate);
    flat(out, 'metal', chamfer, 2.9, 6.15, 4.0, 5.5, -SET + 0.14, copper);
    for (const u of [2.9, 5.95]) fbox(out, 'metal', chamfer, u, u + 0.2, 4.0, 5.5, -SET + 0.1, -SET + 0.22, mix(copper, shade, 0.35));
    for (const u of [0.9, 1.7]) fbox(out, 'metal', chamfer, u, u + 0.08, 3.9, EDGE, -SET, -SET + 0.1, black);
    for (const u of [2.4, 4.2, 6.0, 7.8, 9.6]) fbox(out, 'metal', wing, u, u + 0.08, 3.9, EDGE, -SET, -SET + 0.1, black);
  }
  // Slab under the glass volume, dark from below.
  extrude(out, 'metal', [at(slope(EDGE) - 0.05, STEP_Z), at(G2[0] - 0.05, G2[1] + 0.05), at(G3[0], G3[1] + 0.08), at(...G4), at(16.5, -7.9), at(x, -7.9), at(x, STEP_Z)], EDGE - 0.17, EDGE, black, { bottom: true });
  // Roof of porch and wing behind the low brick walls.
  const roofRing = [[0.3, -0.1], [M[0] - 0.1, M[1] - 0.38], [END[0] - 0.2, END[1] - 0.34], [16.55, -7.9], [15.5, -7.9], [14.5, -3.2], [3.4, -3.2], [3.4, -0.1]];
  extrude(out, 'base', roofRing.map((p) => at(...p)), 3.6, 3.92, deckGrey, { bottom: false });
}

/** One facet of the glass with its crossing bars. Corners run lower left, lower right, upper right, upper left. */
function facet(out, corners, nodes, tier, { from = 0, bands = 3 } = {}) {
  const [a, b, c, d] = corners;
  const lerp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  const tones = [glassLow, glassMid, glassHigh];
  const n = tier > 0 ? bands : 1;
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [i / n, (i + 1) / n];
    quad4(out, 'glass', lerp(a, d, t0), lerp(b, c, t0), lerp(b, c, t1), lerp(a, d, t1), n === 1 ? mix(glassMid, bars, 0.05) : mix(tones[Math.min(2, i + (from ? 1 : 0))], bars, tier === 1 ? 0.05 : 0));
  }
  if (tier < 2) return;
  const u = unit(minus(b, a));
  const normal = unit(cross(minus(b, a), minus(d, a)));
  const w = cross(normal, u);
  const uv = (p) => [dot(minus(p, a), u), dot(minus(p, a), w)];
  const [B, C, D] = [uv(b), uv(c), uv(d)];
  const H = Math.min(C[1], D[1]);
  const point = (s, h, o) => a.map((v, i) => v + u[i] * s + w[i] * h + normal[i] * o);
  const LEAN = 0.63;
  const half = 0.035;
  for (const lean of [-LEAN, LEAN])
    for (const node of nodes) {
      const s0 = node + lean * from;
      // Keep the part between the sloping sides.
      let [lo, hi] = [0, H];
      const clip = (k, m) => {
        // k * h + m >= 0
        if (Math.abs(k) < 1e-9) {
          if (m < 0) hi = -1;
        } else if (k > 0) lo = Math.max(lo, -m / k);
        else hi = Math.min(hi, -m / k);
      };
      clip(lean - D[0] / D[1], s0);
      clip((C[0] - B[0]) / C[1] - lean, B[0] - s0);
      if (hi - lo < 0.35) continue;
      const across = half * Math.hypot(1, lean);
      const q = [[s0 + lean * lo - across, lo], [s0 + lean * lo + across, lo], [s0 + lean * hi + across, hi], [s0 + lean * hi - across, hi]];
      quad4(out, 'metal', ...q.map(([s, h]) => point(s, h, lean > 0 ? 0.05 : 0.085)), bars);
    }
  for (const [p, q, side] of [[a, d, 1], [b, c, -1]]) {
    const [P, Q] = [uv(p), uv(q)];
    const e = [P, [P[0] + side * 0.09, P[1]], [Q[0] + side * 0.09, Q[1]], Q];
    quad4(out, 'metal', ...(side > 0 ? e : [e[1], e[0], e[3], e[2]]).map(([s, h]) => point(s, h, 0.12)), bars);
    const foot = [point(P[0], P[1], 0), point(P[0] + side * 0.09, P[1], 0), point(P[0] + side * 0.09, P[1], 0.12), point(P[0], P[1], 0.12)];
    quad4(out, 'metal', ...(side > 0 ? foot : [foot[1], foot[0], foot[3], foot[2]]), bars);
    // Both flanks of this cover strip, so that no slit shows below it.
    for (const [s, turn] of [[0, side], [side * 0.09, -side]]) {
      const cheek = [point(P[0] + s, P[1], 0), point(P[0] + s, P[1], 0.12), point(Q[0] + s, Q[1], 0.12), point(Q[0] + s, Q[1], 0)];
      quad4(out, 'metal', ...(turn > 0 ? cheek : [cheek[1], cheek[0], cheek[3], cheek[2]]), bars);
    }
  }
}

/** Small tilted window of the glass volume. */
function vent(out, corners, s, h, width = 0.7, height = 1.1) {
  const [a, b, , d] = corners;
  const u = unit(minus(b, a));
  const normal = unit(cross(minus(b, a), minus(d, a)));
  const w = cross(normal, u);
  const point = (x, y, o) => a.map((v, i) => v + u[i] * x + w[i] * y + normal[i] * o);
  const box = (x0, x1, y0, y1, o, color, slot) => quad4(out, slot, point(x0, y0, o), point(x1, y0, o), point(x1, y1, o), point(x0, y1, o), color);
  box(s, s + width, h, h + height, 0.16, black, 'metal');
  box(s + 0.06, s + width - 0.06, h + 0.06, h + height - 0.06, 0.2, mix(glassMid, bars, 0.12), 'glass');
}

function glassVolume(out, tier) {
  const triples = (first, last) => {
    const list = [];
    for (let k = Math.floor((first - 1.24) / 3.0); 1.24 + 3.0 * k < last; k++) for (const o of [0, 0.78, 1.53]) list.push(1.24 + 3.0 * k + o);
    return list;
  };
  const upper = [p3(slope(STEP), STEP, -LONG), p3(slope(STEP), STEP, STEP_Z), p3(T1[0], ROOF, STEP_Z), p3(T1[0], ROOF, -LONG)];
  const lower = [p3(G2[0], EDGE, STEP_Z), p3(G2[0], EDGE, G2[1]), p3(T2[0], ROOF, T2[1]), p3(T2[0], ROOF, STEP_Z)];
  const front = [p3(G2[0], EDGE, G2[1]), p3(G3[0], EDGE, G3[1]), p3(T3[0], ROOF, T3[1]), p3(T2[0], ROOF, T2[1])];
  const right = [p3(G3[0], EDGE, G3[1]), p3(G4[0], EDGE, G4[1]), p3(T4[0], ROOF, T4[1]), p3(T3[0], ROOF, T3[1])];
  const rise = Math.hypot(slope(STEP) - G2[0], STEP - EDGE);
  facet(out, upper, triples(-5, LONG + 5), tier, { from: rise, bands: 2 });
  facet(out, lower, triples(-7, 10).map((s) => s - ((LONG + STEP_Z) % 3.0)), tier);
  facet(out, front, triples(-7, 14), tier);
  facet(out, right, triples(-7, 18), tier);
  if (tier > 1) {
    vent(out, front, 3.12, 4.55);
    vent(out, upper, 9.2, 1.7);
    vent(out, upper, 20.6, 1.7);
    vent(out, right, 7.4, 4.4);
  }
  // Roof slab, rear walls after the mapped outline, and the end next to the neighbor.
  const ringTop = [T1, T2, T3, T4, [16.6, -8], [4.9, -8], [4.9, -16.5], [11.9, -16.5], [11.9, -LONG]];
  extrude(out, 'roof', ringTop.map((p) => at(...p)), ROOF - 0.02, ROOF + 0.16, black, { topColor: deckGrey });
  const wall = (p, q, y0, y1, color) =>
    quad4(out, 'stone', p3(p[0], y0, p[1]), p3(q[0], y0, q[1]), p3(q[0], y1, q[1]), p3(p[0], y1, p[1]), color);
  const top = ROOF - 0.02;
  wall([4.9, -8], [4.9, -16.5], 0.02, top, grey);
  wall([4.9, -16.5], [11.9, -16.5], 0.02, top, grey);
  wall([11.9, -16.5], [11.9, -LONG], 0.02, top, grey);
  wall([11.9, -LONG], [3.5, -LONG], 0.02, STEP, grey);
  quad4(out, 'stone', p3(11.9, STEP, -LONG), p3(slope(STEP), STEP, -LONG), p3(T1[0], top, -LONG), p3(11.9, top, -LONG), grey);
  wall([3.5, -LONG], [0, -LONG], 0.02, BRICK, mix(brick, grey, 0.4));
  wall([16.6, -8], [4.9, -8], 0.02, top, grey);
  // East end beside the neighboring house; the upper part starts at the set-back glass storey.
  const [sx, sz] = [END[0] + E[1] * SET, END[1] - E[0] * SET];
  quad4(out, 'stone', p3(END[0], 0.02, END[1]), p3(16.6, 0.02, -8), p3(16.6, 3.9, -8), p3(END[0], 3.9, END[1]), grey);
  quad4(out, 'stone', p3(sx, 3.9, sz), p3(16.6, 3.9, -8), p3(16.6, EDGE, -8), p3(sx, EDGE, sz), grey);
  quad4(out, 'stone', p3(G4[0], EDGE, G4[1]), p3(16.6, EDGE, -8), p3(16.6, top, -8), p3(T4[0], top, T4[1]), grey);
}

/** Name and emblem that stand on the roof edge above the long wall. */
function sign(out) {
  const F = facade(at(T1[0] + 0.2, -LONG), [0, 1]);
  const base = ROOF + 0.16;
  for (const z of [-10.3, -8.95, -6.1, -4.9]) {
    const u = lu(z);
    for (const [a, b, y0, y1] of [[-0.36, 0.36, 0.02, 0.12], [-0.36, 0.36, 0.36, 0.46], [-0.36, 0.36, 0.72, 0.82], [-0.06, 0.06, 0.02, 0.9], [-0.36, -0.26, 0.02, 0.82], [0.26, 0.36, 0.02, 0.82]])
      fbox(out, 'metal', F, u + a, u + b, base + y0, base + y1, y1 - y0 > 0.3 ? -0.06 : -0.09, y1 - y0 > 0.3 ? 0.06 : 0.09, black, { bottom: true });
  }
  const u = lu(-7.5);
  for (const [x, h] of [[0, 1.7], [-0.22, 1.35], [0.22, 1.35], [-0.44, 1.1], [0.44, 1.1]])
    fbox(out, 'metal', F, u + x - 0.06, u + x + 0.06, base + (x ? 0.5 : 0), base + h, -0.05, 0.05, black, { bottom: true });
  fbox(out, 'metal', F, u - 0.5, u + 0.5, base + 0.42, base + 0.54, -0.08, 0.08, black, { bottom: true });
}

function wingWall(out, tier) {
  arcade(out, wing, 0, WING, WING_ARCHES, LOW, tier);
  // Back and crown of the low wall.
  fbox(out, 'brick', wing, 0, WING, 3.9, LOW, -0.36, -0.002, brick);
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  const ringBase = [[0.02, -LONG], [0.02, -0.02], [M[0], M[1] - 0.03], [END[0] - 0.03, END[1] - 0.03], [16.6, -8], [4.9, -8], [4.9, -16.5], [11.9, -16.5], [11.9, -LONG]];
  extrude(out, 'base', ringBase.map((p) => at(...p)), FOOT, 0.02, cement, { top: false });
  arcade(out, long, 0, LONG, LONG_ARCHES, 3.6, tier);
  upperWall(out, tier);
  parapet(out, tier);
  entrance(out, tier);
  wingWall(out, tier);
  middle(out, tier);
  glassVolume(out, tier);
  if (tier > 1) sign(out);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
