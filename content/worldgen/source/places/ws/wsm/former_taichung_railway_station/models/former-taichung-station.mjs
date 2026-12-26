/**
 * Former Taichung railway station: the red brick house of 1917 with pale stone bands, a slate roof,
 * a gabled middle with one great window, a dark clock turret, and the long iron canopy in front.
 *
 * Plan ends come from the mapped outline (OpenStreetMap way 223056023); all heights and the rhythm
 * of the front were measured with cameras solved together on four open photographs
 * (see reference-rights/open-review.md). +Z faces the forecourt, +X runs to the south-west end;
 * y = 0 is the paving of the forecourt.
 */
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.9 },
  pale: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.86 },
  canopy: { slot: 'roof', graph: 'metal_painted', metallic: 0.05, roughness: 0.82 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.08, roughness: 0.74 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.05, roughness: 0.32 },
  dial: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const brick = rgb('86524a');
const brickDark = rgb('74443e');
const red = rgb('a65a48');
const stone = rgb('c6bca8');
const worn = rgb('a39a88');
const lead = rgb('8d8778');
const slate = rgb('55575b');
const slateEdge = rgb('77756f');
const turret = rgb('5b655c');
const turretDark = rgb('454d47');
const spire = rgb('8c9c80');
const tiles = rgb('887c50');
const tileDark = rgb('6f6541');
const iron = rgb('66767a');
const soffit = rgb('7d8180');
const glazing = rgb('39464a');
const bars = rgb('8f938f');
const white = rgb('d9d8d1');
const granite = rgb('8c8880');
const shutter = rgb('a9aaa6');
const mean = (...list) => list[0].map((_, i) => list.reduce((s, c) => s + c[i], 0) / list.length);

const wallFar = mean(brick, brick, brick, brick, glazing);

/** Middle of the main house, its ends, the far end of the lower wing, and both wall planes. */
const [XC, XL, XR, XE] = [10.73, -8.9, 30.36, -27.6];
const [ZF, ZB] = [6.9, -6.9];
const FOOT = -2.8;
/** Centers of the four upper windows on each side of the middle. */
const BAYS = [8.06, 11.32, 14.57, 17.8];
const LOW_BAYS = [-26.3, -23.2, -20.05, -16.95, -13.8, -10.75];

const front = facade([0, ZF], [1, 0]);
const back = facade([0, ZB], [-1, 0]);
const end = facade([XR, 0], [0, -1]);
const middle = facade([XC, 7.55], [1, 0]);

/** Box on a wall without its hidden back. */
function slab(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom = false } = {}) {
  const [a, b, c, e] = [[u0, d0], [u0, d1], [u1, d1], [u1, d0]];
  for (const [p, q] of [[a, b], [b, c], [c, e]])
    quad4(out, slot, F.P(p[0], y0, p[1]), F.P(q[0], y0, q[1]), F.P(q[0], y1, q[1]), F.P(p[0], y1, p[1]), color);
  const lid = (y) => [a, b, c, e].map(([u, d]) => F.P(u, y, d));
  quad4(out, slot, ...lid(y1), color);
  if (bottom) quad4(out, slot, ...lid(y0).reverse(), color);
}

/** Points of a low arch from the left springing to the right one, ends on the springing line. */
const head = (u, half, rise, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = -1 + (2 * i) / n;
    return [u + half * t, i === 0 || i === n ? 0 : rise * Math.sqrt(1 - t * t * 0.96)];
  });

/** Glass with a low arched head, a grid of bars, and the stone head with an arched cut around it. */
function window(out, F, u, half, y0, spring, rise, tier, look) {
  const { top, reach, grid = [3, 4], d = 0.03, stoneD = 0.1 } = look;
  if (tier === 0) {
    const y1 = spring + rise * 0.8;
    quad4(out, 'glass', F.P(u - half, y0, 0.2), F.P(u + half, y0, 0.2), F.P(u + half, y1, 0.2), F.P(u - half, y1, 0.2), mean(glazing, glazing, glazing, bars));
    return;
  }
  const n = tier === 2 ? 8 : 4;
  const arch = head(u, half, rise, n);
  const ring = [[u - half, y0], [u + half, y0], ...arch.slice().reverse().map(([x, y]) => [x, spring + y])];
  const g = tier === 2 ? glazing : mean(glazing, glazing, glazing, bars);
  for (let i = 1; i + 1 < ring.length; i++)
    tri(out, 'glass', F.P(...ring[0], d), F.P(...ring[i], d), F.P(...ring[i + 1], d), g);
  if (top) {
    // Stone head: from the arch up to a level line, and beside it to the next pier.
    for (let i = 0; i < n; i++) {
      const [a, b] = [arch[i], arch[i + 1]];
      quad4(out, 'pale', F.P(a[0], spring + a[1], stoneD), F.P(b[0], spring + b[1], stoneD), F.P(b[0], top, stoneD), F.P(a[0], top, stoneD), worn);
      if (tier === 2) quad4(out, 'pale', F.P(a[0], spring + a[1], d), F.P(b[0], spring + b[1], d), F.P(b[0], spring + b[1], stoneD), F.P(a[0], spring + a[1], stoneD), worn);
    }
    for (const [a, b] of [[u - reach, u - half], [u + half, u + reach]])
      if (tier === 2) slab(out, 'pale', F, a, b, spring, top, -0.05, stoneD, worn, { bottom: true });
      else quad4(out, 'pale', F.P(a, spring, stoneD), F.P(b, spring, stoneD), F.P(b, top, stoneD), F.P(a, top, stoneD), worn);
    if (tier === 2) slab(out, 'pale', F, u - 0.14, u + 0.14, spring + rise - 0.08, top + 0.18, stoneD - 0.02, stoneD + 0.12, stone, { bottom: true });
  }
  if (tier < 2) return;
  const [nx, ny] = grid;
  const height = (x) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(((x - u + half) / (2 * half)) * n)));
    const [a, b] = [arch[i], arch[i + 1]];
    return spring + a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  };
  const flat = (x0, x1, a, b) =>
    quad4(out, 'metal', F.P(x0, a, d + 0.035), F.P(x1, a, d + 0.035), F.P(x1, b, d + 0.035), F.P(x0, b, d + 0.035), bars);
  for (let i = 1; i <= nx; i++) {
    const x = u - half + (2 * half * i) / (nx + 1);
    flat(x - 0.025, x + 0.025, y0, height(x) - 0.03);
  }
  for (let i = 1; i <= ny; i++) {
    const y = y0 + ((spring - y0) * i) / ny;
    flat(u - half, u + half, y - 0.025, y + 0.025);
  }
}

/** Frieze, cornice and balustrade over a wall from u0 to u1; `base` is the lower edge of the band. */
function crown(out, F, u0, u1, base, piers, tier) {
  if (tier === 0) {
    fbox(out, 'pale', F, u0, u1, base, base + 1.72, -0.3, 0.2, mean(worn, worn, lead, red));
    return;
  }
  slab(out, 'pale', F, u0, u1, base, base + 0.36, -0.1, 0.12, worn);
  slab(out, 'brick', F, u0, u1, base + 0.36, base + 0.8, -0.1, 0.06, red);
  slab(out, 'pale', F, u0, u1, base + 0.8, base + 0.94, -0.1, 0.22, worn, { bottom: true });
  slab(out, 'pale', F, u0, u1, base + 0.94, base + 1.12, -0.1, 0.45, lead, { bottom: true });
  fbox(out, 'pale', F, u0, u1, base + 1.12, base + 1.24, -0.3, 0.16, lead);
  fbox(out, 'pale', F, u0, u1, base + 1.58, base + 1.72, -0.3, 0.18, lead, { bottom: true });
  slab(out, 'pale', F, u0, u1, base + 1.24, base + 1.58, -0.24, -0.02, mean(lead, slate));
  for (const u of piers) {
    fbox(out, 'pale', F, u - 0.3, u + 0.3, base + 1.12, base + 1.9, -0.34, 0.24, lead);
    if (tier === 2) slab(out, 'pale', F, u - 0.24, u + 0.24, base - 0.35, base + 0.94, -0.1, 0.28, worn, { bottom: true });
  }
  if (tier < 2) return;
  // Balusters, and the small stone blocks between the red panels.
  const n = Math.round((u1 - u0) / 0.46);
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    if (piers.some((p) => Math.abs(p - u) < 0.42)) continue;
    const [y0, y1] = [base + 1.24, base + 1.58];
    quad4(out, 'pale', F.P(u - 0.08, y0, 0.08), F.P(u + 0.08, y0, 0.08), F.P(u + 0.08, y1, 0.08), F.P(u - 0.08, y1, 0.08), worn);
    quad4(out, 'pale', F.P(u - 0.08, y0, -0.03), F.P(u - 0.08, y0, 0.08), F.P(u - 0.08, y1, 0.08), F.P(u - 0.08, y1, -0.03), worn);
    quad4(out, 'pale', F.P(u + 0.08, y0, 0.08), F.P(u + 0.08, y0, -0.03), F.P(u + 0.08, y1, -0.03), F.P(u + 0.08, y1, 0.08), worn);
  }
  const marks = [u0, ...piers, u1].sort((a, b) => a - b);
  for (let i = 1; i < marks.length; i++) {
    const [a, b] = [marks[i - 1], marks[i]];
    if (b - a < 2) continue;
    const u = (a + b) / 2;
    slab(out, 'pale', F, u - 0.13, u + 0.13, base + 0.36, base + 0.8, -0.02, 0.12, worn);
  }
}

/** One long upper wall: windows with stone heads between brick piers. */
function bays(out, F, list, y, half, tier, low = false) {
  const width = list.length > 1 ? Math.abs(list[1] - list[0]) : 3.2;
  for (const u of list)
    window(out, F, u, half, y.sill, y.spring, y.rise, tier, { top: y.top, reach: width / 2 - 0.45, grid: low ? [3, 1] : [3, 4] });
  const sorted = [...list].sort((a, b) => a - b);
  if (tier === 0) {
    slab(out, 'pale', F, sorted[0] - width / 2 + 0.45, sorted.at(-1) + width / 2 - 0.45, y.spring, y.top, -0.05, 0.1, mean(worn, worn, brick));
    return;
  }
  const piers = [];
  for (let i = 0; i + 1 < sorted.length; i++) piers.push((sorted[i] + sorted[i + 1]) / 2);
  for (const u of piers) {
    slab(out, 'brick', F, u - 0.4, u + 0.4, y.sill - 0.4, y.top, -0.05, 0.2, brick);
    if (tier === 2) slab(out, 'pale', F, u - 0.24, u + 0.24, y.top - 0.5, y.top, 0.1, 0.27, worn, { bottom: true });
  }
}

const UP = { sill: 5.75, spring: 7.2, rise: 0.36, top: 8.12 };
const LOW = { sill: 5.4, spring: 6.1, rise: 0.34, top: 6.95 };

/** Slate hip or gable faces with a raised ridge and hip line. */
function slates(out, faces, ridges, tier) {
  for (const f of faces) {
    if (f.length === 3) tri(out, 'roof', ...f, slate);
    else quad4(out, 'roof', ...f, slate);
  }
  if (tier === 0) return;
  for (const [a, b, w = 0.26] of ridges) {
    // A low three-sided roll, laid along the edge.
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(d[0], d[2]);
    const s = [(-d[2] / l) * w, (d[0] / l) * w];
    const p = (q, k, y) => [q[0] + s[0] * k, q[1] + y, q[2] + s[1] * k];
    const drop = Math.abs(d[1]) > 0.5 ? -0.17 : -0.3;
    for (const k of [1, -1]) {
      const v = [p(a, k, drop), p(b, k, drop), p(b, 0, 0.16), p(a, 0, 0.16)];
      if (k > 0) quad4(out, 'pale', ...v, slateEdge);
      else quad4(out, 'pale', v[1], v[0], v[3], v[2], slateEdge);
    }
  }
}

function mainHouse(out, tier) {
  extrude(out, 'foundation', [[XL, ZB - 0.15], [XL, ZF + 0.15], [XR + 0.15, ZF + 0.15], [XR + 0.15, ZB - 0.15]], FOOT, 0.5, granite);
  extrude(out, 'brick', [[XL, ZB], [XL, ZF], [XR, ZF], [XR, ZB]], 0.4, 9.3, tier === 0 ? wallFar : brick);
  const right = BAYS.map((b) => XC + b);
  const left = BAYS.map((b) => XC - b);
  const piers = (side) => [...[0, 1, 2].map((i) => side * (BAYS[i] + BAYS[i + 1]) / 2), side * (BAYS[3] + 1.6)];
  for (const [F, s] of [[front, 1], [back, -1]]) {
    bays(out, F, right.map((u) => u * s), UP, 0.73, tier);
    bays(out, F, left.map((u) => u * s), UP, 0.73, tier);
    for (const side of [1, -1]) {
      const [a, b] = side > 0 ? [XC + 6.36, XR] : [XL, XC - 6.36];
      crown(out, F, Math.min(a * s, b * s), Math.max(a * s, b * s), 8.12, piers(side).map((p) => (XC + p) * s), tier);
    }
  }
  // The end wall beside its own gable: a pair of windows under one stone head on each side.
  for (const u of [-4.35, 4.35]) {
    for (const k of [-0.72, 0.72])
      window(out, end, u + k, 0.52, UP.sill, UP.spring, 0.34, tier, { top: UP.top, reach: 0.72, grid: [2, 4] });
    const [a, b] = u < 0 ? [-ZF, -2.5] : [2.5, ZF];
    crown(out, end, a, b, 8.12, [u < 0 ? -6.6 : 6.6], tier);
  }
  if (tier > 0) {
    // The other end wall shows only its crown over the roof of the lower wing.
    const far = facade([XL, 0], [0, 1]);
    crown(out, far, -ZF, ZF, 8.12, [-6.6, 6.6], tier);
  }
  const [x0, x1, zf, y0] = [XL + 0.12, XR - 0.12, 6.75, 9.72];
  const [r0, r1, yr] = [XC - 13.4, XC + 13.4, 16.5];
  const A = [x0, y0, zf], B = [x1, y0, zf], C = [x1, y0, -zf], D = [x0, y0, -zf];
  const P = [r0, yr, 0], Q = [r1, yr, 0];
  slates(out, [[A, B, Q, P], [B, C, Q], [C, D, P, Q], [D, A, P]], [[P, Q, 0.3], [Q, B], [Q, C], [P, A], [P, D]], tier);
}

/**
 * The gabled middle: two piers a side, one great window in three lights, stone gable with a relief.
 * No open photograph shows the track side; it repeats the front without the reliefs.
 */
function gable(out, F, tier, main) {
  const W = 6.36;
  const depth = main ? 7.2 : 3.6;
  const h = main ? 0 : -0.35;
  const body = main ? brick : brickDark;
  slab(out, 'brick', F, -W + 0.06, W - 0.06, 0.4, 13.9, -depth, -0.25, tier === 0 ? wallFar : body);
  slab(out, 'foundation', F, -W, W, FOOT, 0.5, -0.8, 0.12, granite);
  // Wall panel between the towers, with the arched window cut out of the stone above the brick.
  const n = tier === 2 ? 12 : tier === 1 ? 6 : 4;
  const [half, spring, rise] = [2.4, 11.05, 1.55];
  const slope = (u) => 16.12 - (Math.abs(u) * 2.35) / 3.85;
  const arch = Array.from({ length: n + 1 }, (_, i) => {
    const t = -1 + (2 * i) / n;
    return [half * t, spring + (i === 0 || i === n ? 0 : rise * Math.sqrt(1 - t * t * 0.9))];
  });
  const marks = arch;
  for (let i = 0; i < n; i++) {
    const [a, b] = [marks[i], marks[i + 1]];
    if (a[0] < 0 && b[0] > 0) {
      const y = (a[1] + b[1]) / 2;
      quad4(out, 'pale', F.P(a[0], a[1], 0), F.P(0, y, 0), F.P(0, slope(0), 0), F.P(a[0], slope(a[0]), 0), stone);
      quad4(out, 'pale', F.P(0, y, 0), F.P(b[0], b[1], 0), F.P(b[0], slope(b[0]), 0), F.P(0, slope(0), 0), stone);
    } else quad4(out, 'pale', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], slope(b[0]), 0), F.P(a[0], slope(a[0]), 0), stone);
    if (tier > 0) quad4(out, 'pale', F.P(a[0], a[1], -0.24), F.P(b[0], b[1], -0.24), F.P(b[0], b[1], 0), F.P(a[0], a[1], 0), worn);
  }
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-3.85, -half] : [half, 3.85];
    quad4(out, 'pale', F.P(a, spring, 0), F.P(b, spring, 0), F.P(b, slope(b), 0), F.P(a, slope(a), 0), stone);
    slab(out, 'brick', F, a, b, 6.85, spring, -0.25, 0, body);
  }
  // Glass in one sheet behind the two brick posts.
  const g = tier === 2 ? glazing : mean(glazing, glazing, glazing, bars);
  const ring = [[-half, 6.85], [half, 6.85], ...arch.slice().reverse()];
  for (let i = 1; i + 1 < ring.length; i++)
    tri(out, 'glass', F.P(...ring[0], -0.2), F.P(...ring[i], -0.2), F.P(...ring[i + 1], -0.2), g);
  for (const s of [-1, 1]) {
    const [a, b] = [s * 0.82 - 0.2, s * 0.82 + 0.2];
    slab(out, 'brick', F, a, b, 6.85, tier ? 10.95 : 12.3, -0.2, -0.04, tier ? body : mean(body, stone));
    if (tier) for (let k = 0; k < 5; k++) slab(out, k % 2 ? 'brick' : 'pale', F, a, b, 10.95 + k * 0.29, 10.95 + (k + 1) * 0.29 + (k === 4 ? 0.12 : 0), -0.2, -0.04, k % 2 ? red : stone);
  }
  if (tier === 2) {
    const roofAt = (u) => {
      const i = Math.min(n - 1, Math.floor(((u + half) / (2 * half)) * n));
      const [a, b] = [arch[i], arch[i + 1]];
      return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]);
    };
    const flat = (u0, u1, y0, y1) => quad4(out, 'metal', F.P(u0, y0, -0.165), F.P(u1, y0, -0.165), F.P(u1, y1, -0.165), F.P(u0, y1, -0.165), bars);
    for (const c of [-1.71, 0, 1.71]) for (const k of [-0.33, 0, 0.33]) flat(c + k - 0.025, c + k + 0.025, 6.85, roofAt(c + k) - 0.05);
    for (let y = 7.4; y < 12; y += 0.55) for (const [a, b] of [[-half, -1.02], [-0.62, 0.62], [1.02, half]]) if (y < Math.min(roofAt(a + 0.02), roofAt(b - 0.02)) - 0.05) flat(a, b, y - 0.022, y + 0.022);
  }
  // Pale base with thin red courses, and the relief panels below the window.
  slab(out, 'pale', F, -W - 0.1, W + 0.1, 5.3, 6.85, -0.6, 0.3, tier === 2 ? stone : mean(stone, stone, stone, red));
  if (tier === 2) {
    for (const y of [6.05, 6.55]) for (const [a, b] of [[-W - 0.13, -3.2], [3.2, W + 0.13]]) slab(out, 'brick', F, a, b, y, y + 0.13, 0.1, 0.335, red, { bottom: true });
    for (let i = 0; i < 7; i++) slab(out, 'pale', F, -2.55 + i * 0.75, -1.95 + i * 0.75, 6, 6.6, 0.2, 0.42, worn, { bottom: true });
  }
  // Towers.
  for (const s of [-1, 1]) {
    const box = (slot, a, b, y0, y1, d0, d1, color, options) => slab(out, slot, F, s < 0 ? -b : a, s < 0 ? -a : b, y0, y1, d0, d1, color, options);
    if (tier === 0) {
      box('brick', 3.85, W, 6.85, 11.1, -0.6, 0.25, body);
      box('pale', 3.85, W, 11.1, 13.9, -0.6, 0.25, mean(stone, stone, red));
    } else {
      for (const [a, b] of [[3.85, 4.72], [5.42, W]]) {
        box('brick', a, b, 6.85, 11.1, -0.6, 0.25, body);
        for (let k = 0; k < 6; k++) box(k % 2 ? 'brick' : 'pale', a, b, 11.1 + k * 0.3, 11.1 + (k + 1) * 0.3, -0.6, 0.25, k % 2 ? red : stone);
        box('pale', a, b, 12.9, 13.9, -0.6, 0.25, worn);
      }
      box('brick', 4.72, 5.42, 6.85, 11.5, -0.6, -0.12, brickDark);
      // Relief with a round head over the slit.
      box('pale', 4.62, 5.52, 11.5, 14.1, -0.6, 0.42, worn, { bottom: true });
      if (tier === 2 && main) {
        for (let k = 0; k < 4; k++) box('pale', 4.6 + k * 0.08, 5.54 - k * 0.08, 11.65 + k * 0.62, 12.05 + k * 0.62, 0.3, 0.52 + (k % 2) * 0.07, k % 2 ? stone : worn, { bottom: true });
        fbox(out, 'pale', F, s * 5.07 - 0.62, s * 5.07 + 0.62, 14.25, 14.75, 0, 0.72, lead, { bottom: true });
      }
    }
    // Cornice, blocking course and flat top; the side runs back into the slates.
    box('pale', 3.7, W + 0.42, 13.9, 14.16, -6, 0.7, lead, { bottom: true });
    if (tier) box('pale', 3.78, W + 0.6, 14.16, 14.4, -6, 0.86, lead, { bottom: true });
    box('pale', 3.9, W + 0.1, tier ? 14.4 : 14.16, 14.8, -6, 0.2, worn);
    if (tier) {
      // Stripes on the side wall over the lower roof, down to the slates.
      const S = { P: (u, y, d) => F.P(s * (W + d), y, -u) };
      for (let k = 0; k < 6; k++) {
        const y = 11.1 + k * 0.3;
        const run = 7.55 - (16.5 - y - 0.1);
        const pts = [S.P(0.0, y, 0.0), S.P(run, y, 0), S.P(run + 0.3, y + 0.3, 0), S.P(0.0, y + 0.3, 0)];
        const v = s > 0 ? pts : [pts[1], pts[0], pts[3], pts[2]];
        quad4(out, k % 2 ? 'brick' : 'pale', ...v, k % 2 ? red : stone);
      }
    }
  }
  // Raking cornice, end block and relief of the gable.
  for (const s of [-1, 1]) {
    const q = (u, y, d) => F.P(s * u, y, d);
    const face = (a, b, c, e, color) => (s > 0 ? quad4(out, 'pale', a, b, c, e, color) : quad4(out, 'pale', b, a, e, c, color));
    const [y0, y1, t] = [16.0, 13.7, 0.5];
    face(q(0, y0, 0.55), q(3.9, y1, 0.55), q(3.9, y1 + t, 0.55), q(0, y0 + t, 0.55), lead);
    face(q(0, y0, -0.1), q(3.9, y1, -0.1), q(3.9, y1, 0.55), q(0, y0, 0.55), worn);
    face(q(0, y0 + t, 0.55), q(3.9, y1 + t, 0.55), q(3.9, y1 + t, -0.4), q(0, y0 + t, -0.4), lead);
    face(q(3.9, y1, 0.55), q(3.9, y1, -0.4), q(3.9, y1 + t, -0.4), q(3.9, y1 + t, 0.55), lead);
    face(q(3.9, y1, -0.4), q(0, y0, -0.4), q(0, y0 + t, -0.4), q(3.9, y1 + t, -0.4), lead);
  }
  fbox(out, 'pale', F, -0.78, 0.78, 15.75, 16.8, -0.5, 0.72, lead, { bottom: true });
  if (tier === 2 && main) {
    const oval = Array.from({ length: 14 }, (_, i) => [Math.sin((i / 14) * 2 * Math.PI), Math.cos((i / 14) * 2 * Math.PI)]);
    const disc = (w, h2, y, d0, d1, slot, color) => {
      const p = oval.map(([a, b]) => [a * w, y + b * h2]);
      for (let i = 0; i < p.length; i++) {
        const [a, b] = [p[i], p[(i + 1) % p.length]];
        tri(out, slot, F.P(0, y, d1), F.P(...b, d1), F.P(...a, d1), color);
        quad4(out, slot, F.P(...b, d0), F.P(...a, d0), F.P(...a, d1), F.P(...b, d1), color);
      }
    };
    disc(0.72, 1.4, 14.35, 0, 0.26, 'pale', worn);
    disc(0.46, 0.6, 14.75, 0.2, 0.36, 'pale', stone);
    disc(0.24, 0.3, 14.75, 0.3, 0.42, 'glass', glazing);
    disc(0.5, 0.34, 13.5, 0.2, 0.36, 'pale', stone);
  }
  // Slates behind the gable, back to the main ridge.
  const [ye, yt] = [14.05 + h, 16.3 + h];
  const roofBack = -7.4;
  const R = (u, y, d) => F.P(u, y, d);
  quad4(out, 'roof', R(0, yt, -0.3), R(3.95, ye, -0.3), R(3.95, ye, roofBack), R(0, yt, roofBack), slate);
  quad4(out, 'roof', R(-3.95, ye, -0.3), R(0, yt, -0.3), R(0, yt, roofBack), R(-3.95, ye, roofBack), slate);
}

/** Small gable in the south-west end wall: two banded piers, a tall slit window, a stone gable. */
function endGable(out, tier) {
  const F = facade([XR + 0.55, 0], [0, -1]);
  const W = 2.47;
  slab(out, 'foundation', F, -W - 0.05, W + 0.05, FOOT, 0.5, -0.8, 0.08, granite);
  slab(out, 'brick', F, -W, W, 0.4, 9.95, -0.8, -0.02, brick);
  slab(out, 'pale', F, -W, W, 9.95, 12.0, -2.4, -0.02, tier ? stone : mean(stone, brick));
  for (const s of [-1, 1]) {
    const box = (slot, a, b, y0, y1, d0, d1, color, options) => slab(out, slot, F, s < 0 ? -b : a, s < 0 ? -a : b, y0, y1, d0, d1, color, options);
    box('brick', 0.95, W + 0.02, 0.4, 9.95, -0.4, 0.14, brick);
    if (tier) {
      for (let k = 0; k < 4; k++) box(k % 2 ? 'brick' : 'pale', 0.95, W + 0.02, 9.95 + k * 0.26, 9.95 + (k + 1) * 0.26, -2.4, 0.14, k % 2 ? red : stone);
      box('pale', 0.95, W + 0.02, 10.99, 11.75, -2.4, 0.2, worn);
    }
    box('pale', 0.75, W + 0.5, 11.75, 12.0, -3.2, 0.6, lead, { bottom: true });
    if (tier) box('pale', 0.7, W + 0.62, 12.0, 12.2, -3.2, 0.72, lead, { bottom: true });
  }
  // Slit with a pale frame and a round head.
  const n = tier === 2 ? 8 : 4;
  const ring = [[-0.42, 6.6], [0.42, 6.6]];
  for (let i = 0; i <= n; i++) ring.push([0.42 * Math.cos((Math.PI * i) / n), 11 + 0.42 * Math.sin((Math.PI * i) / n)]);
  for (let i = 1; i + 1 < ring.length; i++) tri(out, 'glass', F.P(...ring[0], 0.02), F.P(...ring[i], 0.02), F.P(...ring[i + 1], 0.02), glazing);
  if (tier) {
    for (const s of [-1, 1]) slab(out, 'pale', F, s < 0 ? -0.72 : 0.42, s < 0 ? -0.42 : 0.72, 6.4, 11, -0.1, 0.16, stone);
    slab(out, 'pale', F, -0.72, 0.72, 6.2, 6.6, -0.1, 0.24, stone, { bottom: true });
    for (let i = 2; i + 1 < ring.length; i++) {
      const [a, b] = [ring[i], ring[i + 1]];
      const k = (p) => [p[0] * 1.7, 11 + (p[1] - 11) * 1.7];
      quad4(out, 'pale', F.P(...b, 0.16), F.P(...a, 0.16), F.P(...k(a), 0.16), F.P(...k(b), 0.16), stone);
      quad4(out, 'pale', F.P(...b, 0.02), F.P(...a, 0.02), F.P(...a, 0.16), F.P(...b, 0.16), worn);
      quad4(out, 'pale', F.P(...k(a), -0.02), F.P(...k(b), -0.02), F.P(...k(b), 0.16), F.P(...k(a), 0.16), stone);
    }
  }
  // Gable wall, raking stones and block.
  tri(out, 'pale', F.P(-W, 12, 0.05), F.P(W, 12, 0.05), F.P(0, 13.2, 0.05), stone);
  for (const s of [-1, 1]) {
    const q = (u, y, d) => F.P(s * u, y, d);
    const face = (a, b, c, e, color) => (s > 0 ? quad4(out, 'pale', a, b, c, e, color) : quad4(out, 'pale', b, a, e, c, color));
    face(q(0, 13.0, 0.62), q(3.0, 11.9, 0.62), q(3.0, 12.3, 0.62), q(0, 13.4, 0.62), lead);
    face(q(0, 13.0, 0), q(3.0, 11.9, 0), q(3.0, 11.9, 0.62), q(0, 13.0, 0.62), worn);
    face(q(0, 13.4, 0.62), q(3.0, 12.3, 0.62), q(3.0, 12.3, -0.3), q(0, 13.4, -0.3), lead);
    face(q(3.0, 11.9, 0.62), q(3.0, 11.9, -0.3), q(3.0, 12.3, -0.3), q(3.0, 12.3, 0.62), lead);
    face(q(3.0, 11.9, -0.3), q(0, 13.0, -0.3), q(0, 13.4, -0.3), q(3.0, 12.3, -0.3), lead);
    // Slates back to the hip, and the dark cheeks below them.
    face(q(0, 13.15, -0.2), q(2.95, 12.05, -0.2), q(2.95, 12.05, -5.4), q(0, 13.15, -5.4), slate);
    face(q(2.95, 12.05, -0.2), q(2.3, 12.05, -0.2), q(2.3, 12.05, -5.4), q(2.95, 12.05, -5.4), slateEdge);
    face(q(2.4, 9.4, -2.3), q(2.4, 9.4, -5.4), q(2.4, 12.1, -5.4), q(2.4, 12.1, -2.3), slateEdge);
  }
  fbox(out, 'pale', F, -0.78, 0.78, 12.9, 13.75, -0.5, 0.7, lead, { bottom: true });
}

/** Lower wing of the north-east end. */
function lowWing(out, tier) {
  const [zf, zb] = [6.72, -6.72];
  extrude(out, 'foundation', [[XE - 0.12, zb - 0.12], [XE - 0.12, zf + 0.12], [XL, zf + 0.12], [XL, zb - 0.12]], FOOT, 0.5, granite);
  extrude(out, 'brick', [[XE, zb], [XE, zf], [XL, zf], [XL, zb]], 0.4, 8, tier === 0 ? wallFar : brick);
  const F = facade([0, zf], [1, 0]);
  const B = facade([0, zb], [-1, 0]);
  const E = facade([XE, 0], [0, 1]);
  const piers = [0, 1, 2, 3, 4].map((i) => (LOW_BAYS[i] + LOW_BAYS[i + 1]) / 2);
  bays(out, F, LOW_BAYS, LOW, 0.6, tier, true);
  bays(out, B, LOW_BAYS.map((u) => -u), LOW, 0.6, tier, true);
  bays(out, E, [-4.4, -1.47, 1.47, 4.4], LOW, 0.6, tier, true);
  crown(out, F, XE, XL, 6.95, [XE + 0.35, ...piers], tier);
  crown(out, B, -XL, -XE, 6.95, [...piers.map((u) => -u), -XE - 0.35], tier);
  crown(out, E, zb, zf, 6.95, [zb + 0.35, -2.93, 0, 2.93, zf - 0.35], tier);
  const y = 8.45;
  const A = [XE + 0.12, y, zf - 0.15], C = [XL, y, zf - 0.15], D = [XL, y, 0.15 - zf], G = [XE + 0.12, y, 0.15 - zf];
  const P = [-21.05, 11.8, 0], Q = [-6.5, 11.8, 0];
  slates(out, [[A, C, Q, P], [D, G, P, Q], [G, A, P]], [[P, Q, 0.26], [P, A], [P, G]], tier);
}

/** Clock turret on the middle of the ridge. */
function clockTurret(out, tier) {
  const z0 = -0.15;
  const ring = (h, y) => [[XC - h, y, z0 + h], [XC + h, y, z0 + h], [XC + h, y, z0 - h], [XC - h, y, z0 - h]];
  const lift = (h0, y0, h1, y1, color, slot = 'metal') => {
    const [a, b] = [ring(h0, y0), ring(h1, y1)];
    for (let i = 0; i < 4; i++) quad4(out, slot, a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], color);
  };
  const box = (h, y0, y1, color, bottom = true) => abox(out, 'metal', [XC - h, y0, z0 - h], [XC + h, y1, z0 + h], color, { bottom });
  const skirt = tier === 2 ? [[1.95, 15.4], [1.62, 16.3], [1.42, 17.1], [1.33, 17.95]] : [[1.95, 15.4], [1.33, 17.95]];
  for (let i = 1; i < skirt.length; i++) lift(...skirt[i - 1], ...skirt[i], turret);
  box(1.52, 17.95, 18.25, turretDark);
  box(1.05, 18.25, 20.7, turret, false);
  if (tier > 0) {
    for (const a of [-1, 1]) for (const b of [-1, 1]) abox(out, 'metal', [XC + a * 1.0 - 0.17, 18.25, z0 + b * 1.0 - 0.17], [XC + a * 1.0 + 0.17, 20.7, z0 + b * 1.0 + 0.17], turretDark);
    box(1.22, 20.35, 20.7, turretDark);
  }
  // Eave that flares out, then the thin edge and the hollow spire.
  const under = [ring(tier ? 1.2 : 1.05, 20.7), ring(1.75, 21.12)];
  for (let i = 0; i < 4; i++) quad4(out, 'metal', under[0][i], under[0][(i + 1) % 4], under[1][(i + 1) % 4], under[1][i], turretDark);
  lift(1.75, 21.12, 1.78, 21.27, turret);
  const curve = tier === 0 ? [[1.78, 21.27], [0.62, 22.1], [0.05, 23.6]] : [[1.78, 21.27], [1.15, 21.55], [0.72, 22.05], [0.42, 22.65], [0.2, 23.2], [0.07, 23.6]];
  for (let i = 1; i < curve.length; i++) lift(...curve[i - 1], ...curve[i], i === 1 ? turret : spire);
  if (tier < 2) {
    lift(0.07, 23.6, 0.03, 25.27, spire);
  } else lathe(out, 'metal', [XC, z0], [[23.45, 0.08, 0.08], [23.58, 0.16, 0.16], [23.72, 0.09, 0.09], [23.8, 0.045, 0.045], [25.27, 0.02, 0.02]], 6, spire);
  if (tier === 0) return;
  // Four faces: round dormer, dial or window, and the arched panel in the skirt.
  const faces = [facade([XC, z0 + 1.05], [1, 0]), facade([XC + 1.05, z0], [0, -1]), facade([XC, z0 - 1.05], [-1, 0]), facade([XC - 1.05, z0], [0, 1])];
  for (const [i, F] of faces.entries()) {
    const m = tier === 2 ? 8 : 4;
    const bow = Array.from({ length: m + 1 }, (_, k) => [-0.62 * Math.cos((Math.PI * k) / m), 21.16 + 0.62 * Math.sin((Math.PI * k) / m)]);
    for (let k = 0; k < m; k++) {
      const [a, b] = [bow[k], bow[k + 1]];
      quad4(out, 'metal', F.P(a[0], 21.12, 0.68), F.P(b[0], 21.12, 0.68), F.P(...b, 0.68), F.P(...a, 0.68), turretDark);
      quad4(out, 'metal', F.P(...a, 0.68), F.P(...b, 0.68), F.P(...b, -0.6), F.P(...a, -0.6), turret);
    }
    if (i % 2 === 0) {
      const m2 = tier === 2 ? 20 : 10;
      for (const [r, d, color] of [[0.56, 0.1, turretDark], [0.47, 0.14, white]]) {
        for (let k = 0; k < m2; k++) {
          const p = (j) => [r * Math.sin((2 * Math.PI * j) / m2), 19.45 + r * Math.cos((2 * Math.PI * j) / m2)];
          tri(out, 'dial', F.P(0, 19.45, d), F.P(...p(k + 1), d), F.P(...p(k), d), color);
          if (d < 0.12) quad4(out, 'dial', F.P(...p(k + 1), 0), F.P(...p(k), 0), F.P(...p(k), d), F.P(...p(k + 1), d), color);
        }
      }
      if (tier === 2) for (const [ux, uy, len, w] of [[0.5, 0.87, 0.3, 0.035], [-0.77, 0.64, 0.38, 0.026]])
        quad4(out, 'dial', F.P(-uy * w, 19.45 + ux * w, 0.18), F.P(-uy * -w, 19.45 - ux * w, 0.18), F.P(ux * len + uy * w, 19.45 + uy * len - ux * w, 0.18), F.P(ux * len - uy * w, 19.45 + uy * len + ux * w, 0.18), glazing);
    } else {
      quad4(out, 'glass', F.P(-0.48, 18.45, 0.05), F.P(0.48, 18.45, 0.05), F.P(0.48, 20.25, 0.05), F.P(-0.48, 20.25, 0.05), glazing);
      if (tier === 2) for (const u of [-0.16, 0.16]) slab(out, 'metal', F, u - 0.05, u + 0.05, 18.45, 20.25, 0, 0.12, turretDark);
    }
  }
}

/** The iron canopy along the whole front. */
function canopy(out, tier) {
  const [z1, y0, y1] = [11.7, 5.62, 4.66];
  const [x0, x1] = [-31.6, 33.9];
  const wall = ZF - 0.1;
  const color = tier === 2 ? tiles : mean(tiles, tiles, tileDark);
  const P = (x, z, y) => [x, y, z];
  const slope = (z) => y0 + ((y1 - y0) * (z - wall)) / (z1 - wall);
  // Free ends turn back to the wall line in a hip.
  const [a, b] = [XE, XR];
  quad4(out, 'canopy', P(x0, z1, y1), P(x1, z1, y1), P(b, wall, y0), P(a, wall, y0), color);
  tri(out, 'canopy', P(x1, z1, y1), P(x1, wall, y1), P(b, wall, y0), color);
  tri(out, 'canopy', P(x0, wall, y1), P(x0, z1, y1), P(a, wall, y0), color);
  // Closed gutter edge and a level underside.
  const low = tier ? 4.4 : 4.3;
  const edge = [[x0, wall], [x0, z1], [x1, z1], [x1, wall]];
  for (let i = 0; i < 4; i++) {
    const [p, q] = [edge[i], edge[(i + 1) % 4]];
    if (i === 3) {
      // Behind the free ends, between the wall corner and the canopy edge.
      for (const [u, v] of [[[x1, wall], [b, wall]], [[a, wall], [x0, wall]]]) {
        const up = (r) => (r[0] === a || r[0] === b ? y0 : y1);
        quad4(out, 'metal', P(...u, low), P(...v, low), P(...v, up(v)), P(...u, up(u)), iron);
      }
    } else quad4(out, 'metal', P(...p, low), P(...q, low), P(...q, y1), P(...p, y1), i === 1 ? soffit : iron);
  }
  quad4(out, 'metal', P(x0, wall, low), P(x1, wall, low), P(x1, z1, low), P(x0, z1, low), soffit);
  const columns = [-30.9, -28.64, -25.61, -22.69, -19.81, -16.4, -13.05, -9.72, -6.62, -3.24, -0.25, 2.72, 6.1, 6.95, 12.75, 13.45, 16.96, 19.55, 22.95, 26.15, 29.55, 33.1];
  const zc = 10.76;
  abox(out, 'metal', [x0 + 0.3, 4.1, zc - 0.09], [x1 - 0.3, 4.42, zc + 0.09], iron);
  // Raised floor under the canopy.
  abox(out, 'foundation', [x0 + 0.4, -0.5, wall], [x1 - 0.4, 0.1, 11.25], granite, { bottom: false });
  for (const [i, x] of columns.entries()) {
    if (tier === 0) {
      if (i % 2) abox(out, 'metal', [x - 0.12, 0.1, zc - 0.12], [x + 0.12, 4.12, zc + 0.12], iron, { bottom: false });
      continue;
    }
    if (tier === 1) {
      abox(out, 'metal', [x - 0.11, 0.1, zc - 0.11], [x + 0.11, 4.12, zc + 0.11], iron, { bottom: false });
      continue;
    }
    abox(out, 'foundation', [x - 0.2, 0.1, zc - 0.2], [x + 0.2, 0.5, zc + 0.2], granite, { bottom: false });
    lathe(out, 'metal', [x, zc], [[0.48, 0.13, 0.13], [1.6, 0.13, 0.13], [1.7, 0.095, 0.095], [3.4, 0.09, 0.09], [3.46, 0.17, 0.17], [3.58, 0.1, 0.1], [4.12, 0.1, 0.1]], 6, iron);
    // Curved brackets along the beam and out to the gutter.
    const bracket = (dx, dz, reach) => {
      const side = [dz * 0.04, dx * 0.04];
      const pts = [[0, 3.55], [0.35, 3.72], [0.7, 3.98], [1, 4.36]];
      for (let k = 1; k < pts.length; k++) {
        const [p, q] = [pts[k - 1], pts[k]];
        const v = (t, y, s) => [x + dx * t * reach + side[0] * s, y, zc + dz * t * reach + side[1] * s];
        for (const s of [1, -1]) {
          const f = [v(p[0], p[1], s), v(q[0], q[1], s), v(q[0], Math.min(q[1] + 0.12, 4.4), s), v(p[0], p[1] + 0.12, s)];
          const turn = dz === 0 ? s > 0 : s < 0;
          if (turn) quad4(out, 'metal', ...f, iron);
          else quad4(out, 'metal', f[1], f[0], f[3], f[2], iron);
        }
        const u = [v(p[0], p[1], 1), v(q[0], q[1], 1), v(q[0], q[1], -1), v(p[0], p[1], -1)];
        if (dz === 0) quad4(out, 'metal', u[3], u[2], u[1], u[0], iron);
        else quad4(out, 'metal', ...u, iron);
        const w = [v(p[0], p[1] + 0.12, 1), v(q[0], Math.min(q[1] + 0.12, 4.4), 1), v(q[0], Math.min(q[1] + 0.12, 4.4), -1), v(p[0], p[1] + 0.12, -1)];
        if (dz === 0) quad4(out, 'metal', ...w, iron);
        else quad4(out, 'metal', w[3], w[2], w[1], w[0], iron);
      }
    };
    bracket(1, 0, 0.95);
    bracket(-1, 0, 0.95);
    bracket(0, 1, 0.85);
  }
  if (tier < 2) return;
  // Rolls of the metal tiles down the slope.
  for (let x = x0 + 0.6; x < x1 - 0.3; x += 0.62) {
    const t = x < a ? (x - x0) / (a - x0) : x > b ? (x1 - x) / (x1 - b) : 1;
    const zTop = z1 - (z1 - wall - 0.12) * t;
    if (z1 - zTop < 0.4) continue;
    const p = (dx, z, dy) => [x + dx, slope(z) + dy, z];
    quad4(out, 'canopy', p(-0.07, z1, 0), p(0, z1, 0.07), p(0, zTop, 0.07), p(-0.07, zTop, 0), tileDark);
    quad4(out, 'canopy', p(0, z1, 0.07), p(0.07, z1, 0), p(0.07, zTop, 0), p(0, zTop, 0.07), tiles);
    tri(out, 'canopy', p(-0.07, z1, 0), p(0.07, z1, 0), p(0, z1, 0.07), tileDark);
  }
}

/** Doors, shutters and tall white windows under the canopy, and plain openings on the track side. */
function groundFloor(out, tier) {
  if (tier === 0) return;
  const pane = (F, u0, u1, y0, y1, d, color, posts, frame = white) => {
    quad4(out, 'glass', F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
    if (tier < 2) return;
    for (const [a, b, c, e] of [[u0 - 0.09, u0 + 0.04, y0, y1], [u1 - 0.04, u1 + 0.09, y0, y1], [u0 - 0.09, u1 + 0.09, y1, y1 + 0.12]]) slab(out, 'metal', F, a, b, c, e, 0, d + 0.09, frame, { bottom: true });
    for (let i = 1; i <= posts; i++) {
      const u = u0 + ((u1 - u0) * i) / (posts + 1);
      slab(out, 'metal', F, u - 0.04, u + 0.04, y0, y1, 0, d + 0.06, frame);
    }
    const y = y0 + (y1 - y0) * 0.72;
    slab(out, 'metal', F, u0, u1, y - 0.04, y + 0.04, 0, d + 0.055, frame, { bottom: true });
  };
  const frameBrown = rgb('8a7f63');
  pane(middle, -2.05, 2.05, 0.5, 3.1, 0.16, glazing, 3, frameBrown);
  for (const s of [-1, 1]) if (tier === 2) {
    // Niche beside the middle door.
    slab(out, 'pale', middle, s * 3.35 - 0.3, s * 3.35 + 0.3, 1.1, 3.2, -0.2, 0.18, worn, { bottom: true });
    slab(out, 'pale', middle, s * 3.35 - 0.42, s * 3.35 + 0.42, 0.9, 1.1, -0.2, 0.34, worn, { bottom: true });
  }
  pane(front, 18.2, 22.9, 0.5, 3.2, 0.05, glazing, 4, frameBrown);
  for (const [a, b] of [[24.65, 25.9], [27.95, 29.2]]) {
    quad4(out, 'metal', front.P(a, 0.5, 0.05), front.P(b, 0.5, 0.05), front.P(b, 3, 0.05), front.P(a, 3, 0.05), shutter);
    if (tier === 2) for (let y = 0.7; y < 3; y += 0.25) slab(out, 'metal', front, a, b, y, y + 0.05, 0, 0.09, bars, { bottom: true });
  }
  for (const u of [-7.35, -4.2, -0.6, 2.75]) pane(front, u - 0.55, u + 0.55, 1.1, 3.7, 0.05, glazing, 1);
  const track = facade([XC, -7.4], [-1, 0]);
  for (const u of [-3.9, 0, 3.9]) pane(track, u - 1.2, u + 1.2, 0.5, 3.4, 0.16, glazing, 1);
  const low = facade([0, 6.72], [1, 0]);
  for (const u of [-26.3, -23.2, -20, -13.8, -10.8]) pane(low, u - 0.55, u + 0.55, 1.1, 3.7, 0.05, glazing, 1);
  pane(low, -17.6, -16.2, 0.5, 3.1, 0.05, glazing, 1);
  // Granite course below the windows.
  if (tier === 2) for (const [F, a, b] of [[front, XL, XC - 6.4], [front, XC + 6.4, 18], [low, XE, -17.8], [low, -16, XL]]) slab(out, 'pale', F, a, b, 0.5, 1, -0.05, 0.06, worn);
  for (const u of [-28, -24.8, -21.5, -18.3, -3.2, 0, 3.2, 6.4]) pane(back, u - 0.6, u + 0.6, 1.1, 3.7, 0.05, glazing, 1);
  const rear = facade([0, -6.72], [-1, 0]);
  for (const u of [10.8, 13.8, 17, 20, 23.2, 26.3]) pane(rear, u - 0.55, u + 0.55, 1.1, 3.7, 0.05, glazing, 1);
  const lowEnd = facade([XE, 0], [0, 1]);
  for (const u of [-4.4, -1.47, 1.47, 4.4]) pane(lowEnd, u - 0.55, u + 0.55, 1.1, 3.7, 0.05, glazing, 1);
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  mainHouse(out, tier);
  gable(out, middle, tier, true);
  gable(out, facade([XC, -7.4], [-1, 0]), tier, false);
  endGable(out, tier);
  lowWing(out, tier);
  clockTurret(out, tier);
  canopy(out, tier);
  groundFloor(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
