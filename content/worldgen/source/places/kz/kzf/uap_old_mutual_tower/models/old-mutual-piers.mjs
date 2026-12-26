/**
 * UAP Old Mutual Tower: a stepped cross of pale granite on a red granite base, blue glass in the
 * north and south arms, a slate-grey pyramid with a spire, and an open-framed car park around it.
 *
 * +X points east-northeast (24.2 degrees north of east), +Z south-southeast. The spire stands at
 * X = Z = 0; y = 0 is the ground at the western entrance.
 */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Old Mutual blue glazing',
    slot: 'window',
    metallic: 0.1,
    roughness: 0.3,
  },
  concrete: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.82 },
  podium: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.7 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.12, roughness: 0.55 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
};
const PLAIN = 'palette:#ffffff';
const CREAM = [0.56, 0.49, 0.395],
  CORNICE = [0.61, 0.54, 0.44],
  RIB = [0.6, 0.53, 0.43];
const RED = [0.19, 0.056, 0.047],
  RED_TRIM = [0.225, 0.07, 0.058];
const DARK = [0.022, 0.03, 0.038],
  LOUVRE = [0.035, 0.035, 0.036],
  PANE = [0.075, 0.13, 0.18],
  BAND = [0.028, 0.034, 0.044],
  RAIL_GLASS = [0.25, 0.4, 0.38];
const ROOF = [0.42, 0.45, 0.46],
  STEEL = [0.4, 0.41, 0.41],
  DECK = [0.34, 0.33, 0.3];

/** Storey height read from the photographs against the published 163 m; y of the base's top. */
const STOREY = 3.78,
  BASE_TOP = 33.3;
const floor = (k) => BASE_TOP + STOREY * k;
const ARM_TOP = 75.2,
  WING_TOP = 86.4,
  PIER_TOP = 113.7,
  SHAFT_TOP = 118.2;

/* Faces of the plan. */
const W = -21.7,
  E = 19.4,
  N0 = -13.2,
  N1 = 11.2,
  S0 = -10.9,
  S1 = 11.4;
const NZ = -19.6,
  AZ = -13.6,
  BZ = 5.2,
  SZ = 13.6;
const AXIS = -1;

function face(out, slot, points, color, toward) {
  let p = points,
    n = normalFor(p[0], p[1], p[2]);
  if (toward && n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    p = [...points].reverse();
    n = n.map((v) => -v);
  }
  if (p.length === 4) quad(out, slot, p, n, color);
  else
    out.addTriangle(
      slot,
      PLAIN,
      p,
      n,
      p.map((q) => [q[0], q[2]]),
      color,
    );
}
const areaOf = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [u, w] = ring[(i + 1) % ring.length];
    return sum + (x * w - u * z) / 2;
  }, 0);
const ordered = (ring) => (areaOf(ring) > 0 ? ring : [...ring].reverse());
function plate(out, slot, ring, y, color, { down = false, holes = [] } = {}) {
  const all = [...ring, ...holes.flat()];
  const starts = holes.map((_, i) => ring.length + holes.slice(0, i).flat().length);
  const cut = earcut(all.flat(), starts, 2);
  for (let i = 0; i < cut.length; i += 3) {
    const p = [0, 1, 2].map((k) => [all[cut[i + k]][0], y, all[cut[i + k]][1]]);
    face(out, slot, p, color, [0, down ? -1 : 1, 0]);
  }
}
function walls(out, slot, ring, y0, y1, color, skip = () => false) {
  const r = ordered(ring);
  r.forEach(([x, z], i) => {
    const [u, w] = r[(i + 1) % r.length];
    if (skip([x, z], [u, w])) return;
    face(out, slot, [[x, y0, z], [u, y0, w], [u, y1, w], [x, y1, z]], color, [w - z, 0, x - u]);
  });
}
/** The outline moved outward by `d`, corners kept sharp. */
function grown(ring, d) {
  const r = ordered(ring);
  const normal = (i) => {
    const [x, z] = r[i],
      [u, w] = r[(i + 1) % r.length];
    const l = Math.hypot(u - x, w - z);
    return [(w - z) / l, (x - u) / l];
  };
  return r.map(([x, z], i) => {
    const a = normal((i + r.length - 1) % r.length),
      b = normal(i);
    const k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k];
  });
}
/** A storey block that ends in a projecting cornice, which is also its roof. */
function block(out, tier, ring, y0, y1, color, { skip, slot = 'concrete', trim = CORNICE } = {}) {
  const lip = tier ? 0.95 : 0;
  walls(out, slot, ring, y0, y1 - lip, color, skip);
  if (!lip) return plate(out, 'base', ring, y1, DECK);
  const wide = grown(ring, 0.42);
  walls(out, slot, wide, y1 - lip, y1, trim);
  plate(out, slot, wide, y1 - lip, trim, { down: true, holes: [ring] });
  plate(out, 'base', wide, y1, DECK);
}

/** Flat panels on the four sides: `at` is the plane, `a..b` runs along it. */
const SIDES = {
  W: [(at, u, y, d) => [at - d, y, u], [-1, 0, 0]],
  E: [(at, u, y, d) => [at + d, y, u], [1, 0, 0]],
  N: [(at, u, y, d) => [u, y, at - d], [0, 0, -1]],
  S: [(at, u, y, d) => [u, y, at + d], [0, 0, 1]],
};
function panel(out, slot, side, at, a, b, y0, y1, color, d = 0.05) {
  const [p, n] = SIDES[side];
  face(out, slot, [p(at, a, y0, d), p(at, b, y0, d), p(at, b, y1, d), p(at, a, y1, d)], color, n);
}
/** One column of single windows; far away it becomes a soft vertical stripe. */
function windows(out, tier, side, at, u, k0, k1, { width = 1.05, height = 1.7, wall = CREAM } = {}) {
  if (tier === 0) {
    const soft = wall.map((v, i) => v * 0.58 + DARK[i] * 0.42);
    panel(out, 'glass', side, at, u - width / 2, u + width / 2, floor(k0) + 0.9, floor(k1) + 2.7, soft);
    return;
  }
  for (let k = k0; k <= k1; k++) {
    const y = floor(k) + 1;
    panel(out, 'glass', side, at, u - width / 2, u + width / 2, y, y + height, DARK);
    if (tier > 1)
      panel(out, 'trim', side, at, u - width / 2, u + width / 2, y + height * 0.68, y + height * 0.75, STEEL, 0.09);
  }
}
const slit = (out, side, at, u, y0, y1, width = 0.95) =>
  panel(out, 'glass', side, at, u - width / 2, u + width / 2, y0, y1, DARK);
/** Curtain wall: a tall pane to every storey between dark spandrels. */
function strip(out, tier, side, at, a, b, y0, y1) {
  if (tier === 0) return panel(out, 'glass', side, at, a, b, y0, y1, PANE.map((v, i) => v * 0.72 + BAND[i] * 0.28));
  panel(out, 'glass', side, at, a, b, y0, y1, BAND);
  for (let k = Math.ceil((y0 - BASE_TOP) / STOREY); floor(k) + 3.5 <= y1 + 0.2; k++) {
    const shade = 0.92 + 0.05 * ((((k * 7) % 4) + 4) % 4);
    panel(out, 'glass', side, at, a + 0.12, b - 0.12, floor(k) + 0.95, Math.min(y1 - 0.1, floor(k) + 3.55), PANE.map((v) => v * shade), 0.09);
    if (tier > 1)
      for (const t of [1 / 3, 2 / 3]) {
        const m = a + (b - a) * t;
        panel(out, 'trim', side, at, m - 0.05, m + 0.05, floor(k) + 0.95, Math.min(y1 - 0.1, floor(k) + 3.55), BAND, 0.13);
      }
  }
}
/** Window notches that turn the outer corners of the south arm. */
function notches(out, tier, x, sideX, k0, k1, wall) {
  const inward = sideX === 'W' ? 1 : -1;
  const y = [floor(k0) + 1.6, floor(k1) + 2.5];
  if (tier === 0) return;
  for (let k = k0; k <= k1; k++) {
    const h0 = floor(k) + 1.6,
      h1 = h0 + 0.95;
    if (h1 > y[1] + 0.1) break;
    panel(out, 'glass', sideX, x, SZ - 1.6, SZ + 0.05, h0, h1, DARK);
    panel(out, 'glass', 'S', SZ, Math.min(x - inward * 0.05, x + inward * 1.6), Math.max(x - inward * 0.05, x + inward * 1.6), h0, h1, DARK);
  }
}

const CROSS = [
  [N0, NZ],
  [N1, NZ],
  [N1, AZ],
  [E, AZ],
  [E, BZ],
  [S1, BZ],
  [S1, SZ],
  [S0, SZ],
  [S0, BZ],
  [W, BZ],
  [W, AZ],
  [N0, AZ],
];
const ARM_AXIS = (AZ + BZ) / 2;
const LOGGIA = [68.3, 73.4];

/** West and east arms: a projecting bay with two slits, and an open loggia over it. */
function armFront(out, tier, side) {
  const s = side === 'W' ? -1 : 1,
    at = side === 'W' ? W : E,
    bay = at + s * 1.5,
    half = 4.35,
    open = 3.2;
  const c = ARM_AXIS;
  // The wall around the loggia opening.
  const wall = (a, b, y0, y1, color = CREAM) => panel(out, 'concrete', side, at, a, b, y0, y1, color, 0);
  const top = tier ? ARM_TOP - 0.95 : ARM_TOP;
  wall(AZ, c - open, BASE_TOP, top);
  wall(c + open, BZ, BASE_TOP, top);
  wall(c - open, c + open, BASE_TOP, LOGGIA[0]);
  wall(c - open, c + open, LOGGIA[1], top);
  const back = at - s * 2.6;
  const [p] = SIDES[side];
  panel(out, 'concrete', side, back, c - open, c + open, ...LOGGIA, CREAM.map((v) => v * 0.62), 0);
  for (const t of [-1, 1]) {
    const z = c + t * open;
    face(out, 'concrete', [p(at, z, LOGGIA[0], 0), p(back, z, LOGGIA[0], 0), p(back, z, LOGGIA[1], 0), p(at, z, LOGGIA[1], 0)], CREAM, [0, 0, -t]);
  }
  for (const [y, up] of [
    [LOGGIA[0], 1],
    [LOGGIA[1], -1],
  ])
    face(out, 'base', [p(at, c - open, y, 0), p(back, c - open, y, 0), p(back, c + open, y, 0), p(at, c + open, y, 0)], DECK, [0, up, 0]);
  if (tier) panel(out, 'glass', side, back, c - 0.9, c + 0.9, LOGGIA[0] + 0.1, LOGGIA[0] + 2.8, DARK);
  // The bay, red below and pale above.
  const ring = [
    [at - s * 0.4, c - half],
    [bay, c - half],
    [bay, c + half],
    [at - s * 0.4, c + half],
  ];
  const inner = (a, b) => Math.abs(a[0] - (at - s * 0.4)) < 1e-6 && Math.abs(b[0] - a[0]) < 1e-6;
  walls(out, 'podium', ring, -2.5, BASE_TOP, RED, inner);
  block(out, tier, ring, BASE_TOP, 67.9, CREAM, { skip: inner });
  if (tier > 1) box(out, 'glass', [Math.min(bay, bay - s * 0.08), 67.9, c - half + 0.1], [Math.max(bay, bay - s * 0.08), 69.1, c + half - 0.1], RAIL_GLASS);
  for (const t of [-1.85, 1.85]) {
    slit(out, side, bay, c + t, 37.6, 59);
    slit(out, side, bay, c + t, 60.6, 66.3);
    for (const [y0, y1] of [
      [15.5, 20.3],
      [21.6, 26.4],
    ])
      slit(out, side, bay, c + t, y0, y1);
  }
  for (const t of [-6.7, 6.7]) {
    windows(out, tier, side, at, c + t, 0, 10);
    windows(out, tier, side, at, c + t, -5, -1, { wall: RED });
  }
}

/** Above the arms: two piers with single windows and a recess with two broken slits. */
const pierFace = (side) => (side === 'W' ? -18.6 : 16.3);
const recessFace = (side) => (side === 'W' ? -15.4 : 13.1);
function upperSide(out, tier, side) {
  const pier = pierFace(side),
    recess = recessFace(side);
  for (const z of [-8.8, 2.6]) windows(out, tier, side, pier, z, 11, 20, { width: 0.95 });
  for (const z of [-4.7, -1.7]) {
    slit(out, side, recess, z, 80.6, 90);
    slit(out, side, recess, z, 91.8, 101.2);
    slit(out, side, recess, z, 103.2, 109);
    windows(out, tier, side, recess, z, 21, 21, { width: 0.8 });
  }
  const s = side === 'W' ? S0 : S1;
  slit(out, side, s, BZ + 1.35, 76.6, 116.2, 0.9);
  slit(out, side, s, BZ + 1.35, 35, 73.2, 0.9);
  notches(out, tier, s, side, -5, 21);
}

/** North arm: two window bays each side of a projecting glass strip. */
function northArm(out, tier) {
  const half = 3.9,
    front = NZ - 2.6;
  for (const s of [-1, 1]) {
    const mid = AXIS + s * 8.05;
    for (const t of [-1.55, 1.55]) {
      windows(out, tier, 'N', NZ, mid + t, 0, 13);
      windows(out, tier, 'N', NZ, mid + t, -4, -1, { wall: RED });
    }
    // The north walls of the west and east arms.
    const arm = s < 0 ? (W + N0) / 2 : (E + N1) / 2;
    for (const t of [-1.6, 1.6]) {
      windows(out, tier, 'N', AZ, arm + t, 0, 10);
      windows(out, tier, 'N', AZ, arm + t, -4, -1, { wall: RED });
      windows(out, tier, 'S', BZ, (s < 0 ? (W + S0) / 2 : (E + S1) / 2) + t * 1.25, -4, 10);
    }
    // Set-back bays above.
    for (const t of [-1.3, 1.3]) windows(out, tier, 'N', -17.2, AXIS + s * 8.9 + t, 13, 20, { width: 0.8 });
  }
  const ring = [
    [AXIS - half, NZ + 0.4],
    [AXIS - half, front],
    [AXIS + half, front],
    [AXIS + half, NZ + 0.4],
  ];
  const inner = (a, b) => a[1] > NZ && b[1] > NZ;
  walls(out, 'glass', ring, 6, ARM_TOP - 0.02, BAND, inner);
  plate(out, 'base', ring, ARM_TOP - 0.02, DECK);
  strip(out, tier, 'N', front, AXIS - half, AXIS + half, 14.5, ARM_TOP - 0.3);
  if (tier) {
    strip(out, 1, 'W', AXIS - half, front, NZ - 0.05, 14.5, ARM_TOP - 0.3);
    strip(out, 1, 'E', AXIS + half, front, NZ - 0.05, 14.5, ARM_TOP - 0.3);
  }
  // The ribbed middle over the strip.
  for (let i = 0; i < 6; i++) {
    const x = AXIS - 4.4 + i * 1.76;
    for (const [y0, y1] of [
      [77, 87.5],
      [89, 101.2],
      [102.6, 113],
      [114.2, 116.6],
    ])
      if (tier || y0 < 114) slit(out, 'N', -15, x, y0, y1, 0.85);
    if (tier && i) box(out, 'concrete', [x - 0.88 - 0.24, 76, -15.45], [x - 0.88 + 0.24, 117, -15], RIB);
  }
}

/** South face: a bay with a glass strip, then the strip again in the wall above it. */
function southFace(out, tier) {
  const x0 = -2.9,
    x1 = 5.5,
    front = SZ + 2.6,
    mid = (x0 + x1) / 2;
  const ring = [
    [x0, SZ - 0.4],
    [x0, front],
    [x1, front],
    [x1, SZ - 0.4],
  ];
  const inner = (a, b) => a[1] < SZ && b[1] < SZ;
  block(out, tier, ring, 9, 85.6, CREAM, { skip: inner });
  strip(out, tier, 'S', front, mid - 2.8, mid + 2.8, 14.5, 73.4);
  strip(out, tier, 'S', SZ, mid - 2.2, mid + 2.2, 86.6, 111);
  slit(out, 'S', SZ, S0 + 3, 76.6, 116.2, 0.9);
  slit(out, 'S', SZ, S0 + 3, 35, 73.2, 0.9);
  slit(out, 'S', SZ, S1 - 2.9, 35, 116.2, 0.9);
  // The advertising screen on the crown.
  box(out, 'trim', [mid - 4.6, 114.2, SZ + 0.05], [mid + 4.6, 122.6, SZ + 0.5], LOUVRE);
}

const SHAFT = [
  [-13, -17.2],
  [-6.7, -17.2],
  [-6.7, -15],
  [4.7, -15],
  [4.7, -17.2],
  [11, -17.2],
  [11, -11.4],
  [16.3, -11.4],
  [16.3, -6.3],
  [13.1, -6.3],
  [13.1, -0.1],
  [16.3, -0.1],
  [16.3, BZ - 0.05],
  [S1, BZ - 0.05],
  [S1, SZ],
  [S0, SZ],
  [S0, BZ - 0.05],
  [-18.6, BZ - 0.05],
  [-18.6, -0.1],
  [-15.4, -0.1],
  [-15.4, -6.3],
  [-18.6, -6.3],
  [-18.6, -11.4],
  [-13, -11.4],
];
const HEAD = [
  [-10.2, -15],
  [8.2, -15],
  [8.2, -10.4],
  [13.1, -10.4],
  [13.1, BZ - 0.05],
  [S1, BZ - 0.05],
  [S1, SZ],
  [S0, SZ],
  [S0, BZ - 0.05],
  [-15.4, BZ - 0.05],
  [-15.4, -10.4],
  [-10.2, -10.4],
];

function tower(out, tier) {
  // The cross, red below: the loggia fronts are built apart above the base.
  walls(out, 'podium', CROSS, -2.5, BASE_TOP - (tier ? 0.9 : 0), RED);
  if (tier) {
    const lip = grown(CROSS, 0.3);
    walls(out, 'podium', lip, BASE_TOP - 0.9, BASE_TOP, RED_TRIM);
    plate(out, 'podium', lip, BASE_TOP - 0.9, RED_TRIM, { down: true, holes: [CROSS] });
    plate(out, 'podium', lip, BASE_TOP, RED_TRIM, { holes: [CROSS] });
  }
  const front = (a, b) => a[0] === b[0] && (a[0] === W || a[0] === E);
  block(out, tier, CROSS, BASE_TOP, ARM_TOP, CREAM, { skip: front });
  for (const side of ['W', 'E']) {
    armFront(out, tier, side);
    upperSide(out, tier, side);
  }
  // North wings that rise three storeys over the arms.
  for (const s of [-1, 1]) {
    const a = s < 0 ? N0 + 0.03 : AXIS + 3.9,
      b = s < 0 ? AXIS - 3.9 : N1 - 0.03;
    block(
      out,
      tier,
      [
        [a, NZ + 0.03],
        [b, NZ + 0.03],
        [b, -14.6],
        [a, -14.6],
      ],
      ARM_TOP,
      WING_TOP,
      CREAM,
    );
  }
  northArm(out, tier);
  block(out, tier, SHAFT, ARM_TOP, PIER_TOP, CREAM);
  block(out, tier, HEAD, PIER_TOP, SHAFT_TOP, CREAM);
  southFace(out, tier);
}

function crown(out, tier) {
  const r = 8.8;
  const square = (h) => [
    [-h, -h],
    [h, -h],
    [h, h],
    [-h, h],
  ];
  const top = 128.9;
  walls(out, 'concrete', square(r), SHAFT_TOP, top, CREAM);
  // Glazed on the north and round both corners; two storeys between square piers.
  const spans = tier
    ? [
        ['N', -r, r, [-7.6, -5.2, -4.2, 4.2, 5.2, 7.6]],
        ['W', -r, 0, [-7.9, -3.4]],
        ['E', -r, 0, [-7.9, -3.4]],
      ]
    : [
        ['N', -r, r, [-7.4, 7.4]],
        ['W', -r, 0, [-7.9, -3.4]],
        ['E', -r, 0, [-7.9, -3.4]],
      ];
  for (const [side, , , cuts] of spans)
    for (let i = 0; i < cuts.length; i += 2)
      for (const [y0, y1] of [
        [119.4, 122],
        [123, 127.9],
      ])
        panel(out, 'glass', side, side === 'E' ? r : -r, cuts[i], cuts[i + 1], y0, y1, PANE.map((v) => v * 0.8));
  if (tier) for (const side of ['W', 'E']) panel(out, 'concrete', side, side === 'E' ? r : -r, -2.4, 7, 121.6, 127.9, RIB.map((v) => v * 1.12));
  // The southern part of the crown carries on to the south face.
  block(
    out,
    tier,
    [
      [-r + 0.3, r - 0.2],
      [r - 0.3, r - 0.2],
      [r - 0.3, SZ - 0.1],
      [-r + 0.3, SZ - 0.1],
    ],
    SHAFT_TOP,
    127.6,
    CREAM,
  );
  const eave = [square(r + 0.5), square(r + 1.5)];
  walls(out, 'concrete', eave[0], top - 0.6, top + 0.35, CORNICE);
  walls(out, 'concrete', eave[1], top + 0.35, top + 1.4, CORNICE);
  plate(out, 'concrete', eave[1], top + 0.35, CORNICE, { down: true });
  plate(out, 'concrete', eave[0], top - 0.6, CORNICE, { down: true, holes: [square(r)] });
  plate(out, 'base', eave[1], top + 1.4, DECK);
  // Metal pyramid.
  const y0 = top + 1.4,
    y1 = 143.2,
    a = 9,
    b = 1.3;
  const at = (h, y) => square(h).map(([x, z]) => [x, y, z]);
  const low = at(a, y0),
    high = at(b, y1);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const m = [low[i][0] + low[j][0], 6, low[i][2] + low[j][2]];
    face(out, 'trim', [low[i], low[j], high[j], high[i]], ROOF, m);
  }
  const sides = [6, 8, 14][tier];
  tube(out, 'trim', [0, y1 - 0.4, 0], [0, 145.4, 0], 1.25, STEEL, sides);
  tube(out, 'trim', [0, 145.3, 0], [0, 148, 0], 2.05, STEEL.map((v) => v * 1.15), sides);
  // Tapering square lattice spire.
  const steps = [2, 3, 6][tier];
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps,
      t1 = (i + 1) / steps;
    const w = 0.88 - 0.62 * t0;
    box(out, 'trim', [-w, 148 + 15 * t0, -w], [w, 148 + 15 * t1, w], i % 2 ? STEEL : STEEL.map((v) => v * 0.8));
  }
  if (tier > 1) {
    // Glass balustrades of the roof terraces.
    const rail = (x0, z0, x1, z1, y) =>
      box(out, 'glass', [Math.min(x0, x1) - 0.03, y, Math.min(z0, z1) - 0.03], [Math.max(x0, x1) + 0.03, y + 1.15, Math.max(z0, z1) + 0.03], RAIL_GLASS);
    for (const x of [W + 0.2, E - 0.2]) rail(x, AZ + 0.4, x, BZ - 0.4, ARM_TOP);
    rail(-9.9, -14.7, 7.9, -14.7, SHAFT_TOP);
    for (const x of [-18.3, 16]) rail(x, -11, x, 4.9, PIER_TOP);
  }
}

/** Mapped outline of the car park, stepped back where the tower's west front reaches the ground. */
const PARK = [
  [-22.9, -29.5],
  [32.3, -30.1],
  [35.7, -24.6],
  [36.2, -7.8],
  [44.2, -8.1],
  [49.6, 3],
  [50.5, 23.7],
  [46.1, 23.9],
  [46.2, 27.3],
  [41.9, 33.3],
  [37.8, 33.3],
  [37.9, 40.5],
  [29.3, 40.5],
  [29.5, 50.6],
  [20.7, 50.7],
  [20.7, 53.8],
  [-6.4, 54],
  [-6.7, 27],
  [-21.9, 27.2],
  [-22.6, 5.9],
  [-20.6, 5.9],
  [-20.6, -14.3],
  [-22.8, -14.3],
];
const FOOT = -15,
  PARK_DECK = 10.9,
  FRAME = 15.3;
function podium(out, tier) {
  walls(out, 'podium', PARK, FOOT, PARK_DECK, RED);
  plate(out, 'base', PARK, PARK_DECK, DECK);
  const ring = ordered(PARK);
  ring.forEach(([x, z], i) => {
    const [u, w] = ring[(i + 1) % ring.length];
    const l = Math.hypot(u - x, w - z);
    if (l < 3.5 || (x === -20.6 && u === -20.6)) return;
    const d = [(u - x) / l, (w - z) / l],
      n = [d[1], -d[0]];
    const p = (t, y, k) => [x + d[0] * t + n[0] * k, y, z + d[1] * t + n[1] * k];
    const count = Math.max(1, Math.round(l / 8.2)),
      step = l / count;
    // Dark louvred openings between granite piers, storey by storey.
    for (let j = 0; j < (tier ? count : l > 9 ? 1 : 0); j++) {
      const a = tier ? j * step + 0.75 : 0.75,
        b = tier ? (j + 1) * step - 0.75 : l - 0.75;
      for (let y = 7.4; y > (tier ? -13 : -1); y -= 3.6)
        face(out, 'glass', [p(a, y, 0.05), p(b, y, 0.05), p(b, y + 2.3, 0.05), p(a, y + 2.3, 0.05)], LOUVRE, [n[0], 0, n[1]]);
    }
    // The open top storey: piers and a beam.
    const bar = (a, b, y0, y1, depth) => {
      const ends = [p(a, 0, 0), p(b, 0, 0), p(b, 0, -depth), p(a, 0, -depth)].map((q) => [q[0], q[2]]);
      walls(out, 'podium', ends, y0, y1, RED_TRIM);
      plate(out, 'podium', ends, y1, RED_TRIM);
      if (y0 > PARK_DECK) plate(out, 'podium', ends, y0, RED, { down: true });
    };
    bar(0, l, FRAME - 1.35, FRAME, 1.1);
    if (tier) {
      for (let j = 0; j < count; j++) bar(j * step + 0.02, j * step + 1.12, PARK_DECK, FRAME - 1.36, 1.06);
      if (tier > 1)
        for (const y of [0.45, 1.05])
          face(out, 'trim', [p(1.1, PARK_DECK + y, -0.2), p(l, PARK_DECK + y, -0.2), p(l, PARK_DECK + y + 0.08, -0.2), p(1.1, PARK_DECK + y + 0.08, -0.2)], STEEL, [n[0], 0, n[1]]);
    }
  });
  // Entrance canopy on the west, over the mapped drive.
  box(out, 'podium', [-29.2, 4, -6.7], [-23.25, 5, 5], RED_TRIM);
  for (const z of [-5.9, 4.2]) box(out, 'podium', [-28.6, -1.5, z - 0.4], [-27.8, 4, z + 0.4], RED);
  if (tier) box(out, 'glass', [-23.35, 0, -5.2], [-23.15, 3.6, -3.2], PANE);
}
function build(out, tier) {
  podium(out, tier);
  tower(out, tier);
  crown(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
