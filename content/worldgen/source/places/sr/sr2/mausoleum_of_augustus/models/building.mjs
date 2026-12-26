/**
 * The Mausoleum of Augustus as it stands since the restoration of 2016-2021: a low ruined ring wall,
 * the earth terrace with its cypresses, the tall brick and tufa drum with its arched door and window,
 * the open ring court inside it and the round burial chamber under a shallow roof.
 *
 * Frame (footprint.json): the origin is the common center of the rings, +Z runs down the axis of the
 * entrance, a little west of south, +X is east. Y = 0 is the floor of the excavated pit at the door.
 * Everything is laid out in polar terms: `P(r, a, y)` with the angle `a` from +Z toward +X.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  tufa: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  pale: { slot: 'trim', graph: 'stone_travertine', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.8, metallic: 0.05 },
  green: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const TUFA = rgb('a08d76'),
  TUFA2 = rgb('b09c82'),
  BRICK = rgb('ac8b70'),
  RED = rgb('ab7a5e'),
  RUBBLE = rgb('8f7c68'),
  MEND = rgb('c0a086');
const PALE = rgb('d3c3a4'),
  BAND = rgb('cdbd8e'),
  GRAVEL = rgb('b9aa92'),
  GRASS = rgb('8d9058'),
  DRY = rgb('a89c62');
const CYPRESS = [rgb('48573c'), rgb('52623f'), rgb('3f4e39')],
  TRUNK = rgb('6d5a48'),
  LEAD = rgb('8d8a83'),
  DARK = rgb('37302a');

const R = { wall: 44.7, wallIn: 42.6, drum: 28.5, upper: 24.6, court: 20, cella: 9, pillar: 1.9 };
const H = { wall: 5.1, drum: 14.4, upper: 16.5, cella: 9.2 };
const pick = (d, ...v) => v[d];
const P = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)];
const DEG = Math.PI / 180;
/** Repeatable unevenness, -1 to 1, by angle: the broken tops of the walls. */
const WEAR = [0.1, 0.7, 0.35, -0.4, -0.9, -0.2, 0.5, 0.9, 0.2, -0.6, -0.1, 0.4, -0.8, 0.0, 0.6, 1, 0.3, -0.5, -1, -0.3, 0.8, 0.1, -0.7, 0.2];
const wear = (a) => WEAR[((Math.round(a / (15 * DEG)) % 24) + 24) % 24];

/** A wall between two radii from angle a0 to a1, its top height a function of the angle. */
function ring(out, slot, r0, r1, a0, a1, y0, top, n, color, topColor = color, options = {}) {
  const at = (k) => a0 + ((a1 - a0) * k) / n;
  for (let k = 0; k < n; k++) {
    const a = at(k),
      b = at(k + 1),
      ya = top(a),
      yb = top(b);
    quad4(out, slot, P(r1, a, y0), P(r1, b, y0), P(r1, b, yb), P(r1, a, ya), color);
    if (options.inner !== false) quad4(out, slot, P(r0, b, y0), P(r0, a, y0), P(r0, a, ya), P(r0, b, yb), options.inner ?? color);
    tri(out, slot, P(r1, a, ya), P(r1, b, yb), P(r0, b, yb), topColor);
    tri(out, slot, P(r1, a, ya), P(r0, b, yb), P(r0, a, ya), topColor);
  }
  if (a1 - a0 < 2 * Math.PI - 1e-6) {
    quad4(out, slot, P(r0, a0, y0), P(r1, a0, y0), P(r1, a0, top(a0)), P(r0, a0, top(a0)), color);
    quad4(out, slot, P(r1, a1, y0), P(r0, a1, y0), P(r0, a1, top(a1)), P(r1, a1, top(a1)), color);
  }
}

/** A flat bay with one arched opening through it: front, back, reveals and soffit. */
function archBay(out, F, half, y0, y1, open, spring, sill, depth, detail, color, w = 0.42) {
  const steps = pick(detail, 2, 4, 8, 14),
    head = roundArch(open, steps);
  for (const s of [-1, 1]) fbox(out, 'brick', F, s < 0 ? -half : open, s < 0 ? -open : half, y0, y1, -depth, 0, color);
  if (sill > y0) fbox(out, 'brick', F, -open, open, y0, sill, -depth, 0, color);
  for (let k = 0; k < steps; k++) {
    const [a, b] = head[k],
      [c, d] = head[k + 1];
    quad4(out, 'brick', F.P(a, spring + b, 0), F.P(c, spring + d, 0), F.P(c, y1, 0), F.P(a, y1, 0), color);
    quad4(out, 'brick', F.P(c, spring + d, -depth), F.P(a, spring + b, -depth), F.P(a, y1, -depth), F.P(c, y1, -depth), color);
    quad4(out, 'brick', F.P(a, spring + b, -depth), F.P(c, spring + d, -depth), F.P(c, spring + d, 0), F.P(a, spring + b, 0), DARK);
    quad4(out, 'brick', F.P(a, y1, 0), F.P(c, y1, 0), F.P(c, y1, -depth), F.P(a, y1, -depth), color);
  }
  if (detail < 1) return;
  // The surround of new pale brick round the arch.
  const big = roundArch(open + w, steps);
  for (const s of [-1, 1]) fbox(out, 'pale', F, s < 0 ? -open - w : open, s < 0 ? -open : open + w, sill, spring, 0, 0.16, PALE);
  for (let k = 0; k < steps; k++)
    quad4(out, 'pale', F.P(head[k][0], spring + head[k][1], 0.14), F.P(head[k + 1][0], spring + head[k + 1][1], 0.14), F.P(big[k + 1][0], spring + big[k + 1][1], 0.14), F.P(big[k][0], spring + big[k][1], 0.14), PALE);
}

/** How far the terrace has risen at an angle: little in front, fully at the sides and the back. */
const rise = (a) => {
  const t = Math.min(1, Math.max(0, (Math.abs(a > Math.PI ? a - 2 * Math.PI : a) / DEG - 25) / 45));
  return 0.25 + 0.75 * t * t * (3 - 2 * t);
};
const terraceY = (r, a) => H.wall - 0.25 + (3.4 * rise(a) * (R.wallIn - r)) / (R.wallIn - R.drum);

function terrace(out, detail) {
  const n = pick(detail, 12, 24, 40, 72),
    outer = R.wallIn + pick(detail, 1.6, 0.9, 0.6, 0.4),
    inner = R.drum - pick(detail, 1.6, 0.9, 0.6, 0.4),
    rings = pick(detail, [outer, inner], [outer, 35, inner], [outer, 38, 33, inner], [outer, 39, 35.5, 32, inner]);
  const start = (r) => Math.asin(4 / r);
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < n; k++) {
      const q = [[rings[i], k], [rings[i], k + 1], [rings[i + 1], k + 1], [rings[i + 1], k]].map(([r, j]) => {
        const a = start(r) + ((2 * Math.PI - 2 * start(r)) * j) / n;
        return P(r, a, terraceY(r, a));
      });
      const c = (k * 7 + i * 5) % 6 < 2 ? DRY : GRASS;
      tri(out, 'green', q[0], q[1], q[2], c);
      tri(out, 'green', q[0], q[2], q[3], c);
      // The earth's edge reaches down behind the broken top of the ring wall.
      if (i === 0) quad4(out, 'green', [q[0][0], q[0][1] - 1.6, q[0][2]], [q[1][0], q[1][1] - 1.6, q[1][2]], q[1], q[0], c);
    }
}

/** Cypresses on the terrace: angle from the entrance, radius, height. */
const TREES = [
  [52, 38, 14], [57, 35, 16], [61, 39, 15], [66, 36, 17], [72, 38, 13], [79, 35, 15], [88, 38, 16], [94, 36, 14], [106, 38, 15], [112, 35, 13],
  [128, 38, 14], [136, 36, 16], [143, 39, 13], [158, 37, 15], [164, 35, 13], [181, 38, 14], [188, 36, 15], [203, 38, 16], [209, 35, 13], [217, 38, 14],
  [232, 36, 15], [238, 39, 16], [246, 36, 14], [259, 38, 15], [265, 35, 16], [272, 38, 13], [283, 36, 15], [289, 39, 17], [295, 36, 15], [300, 38, 13], [306, 35, 14],
];

function trees(out, detail) {
  const sides = pick(detail, 3, 4, 5, 7);
  TREES.forEach(([deg, r, h], i) => {
    if (detail === 0 && i % 3) return;
    const a = deg * DEG,
      [x, , z] = P(r, a, 0),
      y = terraceY(r, a) - 0.3,
      w = (1.65 + 0.25 * WEAR[i % 24]) * (detail === 0 ? 1.7 : 1);
    if (detail === 3) lathe(out, 'green', [x, z], [[y, 0.24, 0.24], [y + 1.4, 0.2, 0.2]], 5, TRUNK, { capTop: false });
    const b = y + pick(detail, 0, 0, 0.8, 1.1);
    const p = pick(
      detail,
      [[b, w, w], [b + h * 0.5, w * 0.9, w * 0.9], [b + h, 0.1, 0.1]],
      [[b, w * 0.8, w * 0.8], [b + h * 0.35, w, w], [b + h, 0.1, 0.1]],
      [[b, w * 0.6, w * 0.6], [b + h * 0.25, w, w], [b + h * 0.7, w * 0.7, w * 0.7], [b + h, 0.1, 0.1]],
      [[b, w * 0.4, w * 0.4], [b + h * 0.1, w * 0.85, w * 0.85], [b + h * 0.32, w, w], [b + h * 0.6, w * 0.82, w * 0.82], [b + h * 0.83, w * 0.45, w * 0.45], [b + h, 0.08, 0.08]],
    );
    lathe(out, 'green', [x, z], p, sides, CYPRESS[i % 3], { rotation: i * 0.7, capBottom: detail > 1 });
  });
}

function outerWall(out, detail) {
  const n = pick(detail, 14, 28, 48, 96),
    a = Math.asin(2.7 / R.wall);
  ring(out, 'tufa', R.wallIn, R.wall, a, 2 * Math.PI - a, -1.2, (t) => H.wall + 0.35 * wear(t) - (Math.cos(t) > 0.3 ? 0.35 : 0), n, TUFA, TUFA2);
  // The passage to the door between rough walls that climb toward the drum.
  const cuts = pick(detail, 1, 2, 4, 7);
  for (const s of [-1, 1])
    for (let k = 0; k < cuts; k++) {
      const z1 = 44.6 - (16.2 * k) / cuts,
        z0 = 44.6 - (16.2 * (k + 1)) / cuts;
      const y = 4.7 + (2.6 * (k + 0.5)) / cuts + 0.4 * WEAR[(k * 3 + (s > 0 ? 5 : 0)) % 24];
      abox(out, 'tufa', [s > 0 ? 2.65 : -4.4, -1.2, z0], [s > 0 ? 4.4 : -2.65, y, z1 + 0.02], k % 2 ? RUBBLE : TUFA);
    }
  if (detail < 2) return;
  // Marble fragments set in the ring wall and lying before it.
  for (let i = 0; i < 26; i++) {
    const t = (18 + i * 12.6) * DEG,
      F = facade([(R.wall - 0.05) * Math.sin(t), (R.wall - 0.05) * Math.cos(t)], [Math.cos(t), -Math.sin(t)]);
    const y = 1.2 + 1.5 * (1 + WEAR[(i * 5) % 24]);
    fbox(out, 'pale', F, -0.45, 0.35, y, y + 0.7, 0, 0.14, PALE, { bottom: true });
  }
}

/** Mended and bare areas of the drum seen in the photographs: angles from the entrance, bottom, top, color. */
const PATCHES = [
  [-32, -9, 7.2, 12.1, RED], [-56, -36, 5, 9.4, RUBBLE], [9, 40, 4.4, 8.6, RUBBLE], [18, 31, 9.2, 11.8, MEND],
  [44, 66, 6.2, 12.3, RED], [84, 112, 8, 11.6, MEND], [150, 186, 8, 12.2, RED], [218, 246, 8.2, 11.4, MEND], [262, 288, 8, 12, RUBBLE],
  [9, 351, 13.2, 14.05, MEND],
];

function drum(out, detail) {
  const n = pick(detail, 14, 28, 48, 96),
    a = Math.asin(3.7 / R.drum);
  const top = (t) => H.drum + 0.18 * wear(t);
  ring(out, 'brick', R.court, R.drum, a, 2 * Math.PI - a, -1.2, top, n, BRICK, RUBBLE, { inner: TUFA2 });
  ring(out, 'brick', R.court - 0.02, R.upper, 0, 2 * Math.PI, H.drum - 0.4, (t) => H.upper + 0.45 * wear(t + 1), n, RED, TUFA2, { inner: BRICK });
  const F = facade([0, R.drum - 0.12], [1, 0]);
  archBay(out, F, 3.72, -1.2, 9.6, 1.65, 7.1, -1.2, 8.4, detail, BRICK, 0.75);
  archBay(out, F, 3.72, 9.6, H.drum + 0.05, 1.3, 11.5, 9.9, 8.4, detail, BRICK);
  if (detail > 0) {
    fan(out, 'dark', [[-1.3, 9.9], [1.3, 9.9], ...roundArch(1.3, 6).slice().reverse().map(([x, y]) => [x, 11.5 + y])].filter((p, i, q) => i === 0 || Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) > 1e-3).map(([x, y]) => F.P(x, y, -1.4)), DARK);
    if (detail > 1) for (const y of [10.5, 11]) fbox(out, 'dark', F, -1.3, 1.3, y, y + 0.09, -0.5, -0.4, DARK, { bottom: true });
  }
  if (detail === 0) return;
  // The drum is a patchwork: smooth red mends, bare rubble low on the east, paler courses under the ledge.
  for (const [d0, d1, y0, y1, color] of PATCHES) {
    const m = Math.max(1, Math.round(((d1 - d0) * DEG * n) / (2 * Math.PI)));
    for (let k = 0; k < m; k++) {
      const s = (d0 + ((d1 - d0) * k) / m) * DEG,
        t = (d0 + ((d1 - d0) * (k + 1)) / m) * DEG,
        up = y1 - (y1 < 12.5 && detail > 1 ? 0.55 * Math.abs(WEAR[(k * 5 + Math.round(d0 + 360)) % 24]) : 0),
        r = R.drum + 0.07;
      quad4(out, 'brick', P(r, s, y0), P(r, t, y0), P(r, t, up), P(r, s, up), color);
    }
  }
  // Square holes of the upper ring, windows of the court wall and its pale restored band.
  const holes = pick(detail, 0, 10, 22, 22);
  for (let i = 0; i < holes; i++) {
    const t = ((i + 0.5) / holes) * 2 * Math.PI,
      r = R.upper * Math.cos(Math.PI / n) - 0.02;
    const G = facade([r * Math.sin(t), r * Math.cos(t)], [Math.cos(t), -Math.sin(t)]);
    quad4(out, 'dark', G.P(-0.55, 14.9, 0.12), G.P(0.55, 14.9, 0.12), G.P(0.55, 15.7, 0.12), G.P(-0.55, 15.7, 0.12), DARK);
    if (i % 2) continue;
    const q = (R.court - 0.14) * 1;
    const I = facade([q * Math.sin(t), q * Math.cos(t)], [-Math.cos(t), Math.sin(t)]);
    quad4(out, 'dark', I.P(-0.7, 10.4, 0.06), I.P(0.7, 10.4, 0.06), I.P(0.7, 12, 0.06), I.P(-0.7, 12, 0.06), DARK);
  }
  if (detail > 1) {
    const r = R.court - 0.14;
    for (let k = 0; k < n; k++) {
      const s = a + ((2 * Math.PI - 2 * a) * k) / n,
        t = a + ((2 * Math.PI - 2 * a) * (k + 1)) / n;
      quad4(out, 'brick', P(r, t, 5.2), P(r, s, 5.2), P(r, s, 7.3), P(r, t, 7.3), BAND);
      quad4(out, 'brick', P(r, s, 7.3), P(r + 0.2, s, 7.3), P(r + 0.2, t, 7.3), P(r, t, 7.3), BAND);
    }
  }
  // What is left of the inner ring walls in front of the drum, higher on the west side.
  const m = pick(detail, 0, 2, 4, 8);
  ring(out, 'tufa', 33, 34.6, -44 * DEG, -10 * DEG, 0, (t) => 7.2 + 0.7 * wear(t * 3), m, TUFA, RUBBLE);
  ring(out, 'tufa', 33, 34.4, 10 * DEG, 24 * DEG, 0, (t) => 6.6 + 0.5 * wear(t * 4), m, TUFA2, RUBBLE);
  const X = (deg, y) => {
    const W = wallFace([28 * Math.sin(deg * DEG), 28 * Math.cos(deg * DEG)], [35.5 * Math.sin(deg * DEG), 35.5 * Math.cos(deg * DEG)]);
    const k = pick(detail, 1, 2, 3, 5);
    for (let i = 0; i < k; i++) fbox(out, 'brick', W, (W.length * i) / k, (W.length * (i + 1)) / k, 2, y - (2.2 * i) / k, -0.8, 0.8, BRICK);
  };
  X(-54, 11.2);
  X(-33, 8.4);
  X(27, 7.6);
}

function court(out, detail) {
  const n = pick(detail, 12, 20, 32, 56);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 2 * Math.PI,
      b = ((k + 1) / n) * 2 * Math.PI;
    quad4(out, 'pale', P(R.court + 0.4, a, 0.3), P(R.court + 0.4, b, 0.3), P(R.cella - 0.5, b, 0.3), P(R.cella - 0.5, a, 0.3), GRAVEL);
  }
  quad4(out, 'pale', [-2.7, 0.3, 45.5], [2.7, 0.3, 45.5], [2.7, 0.3, 19.4], [-2.7, 0.3, 19.4], GRAVEL);
  // The burial chamber: ruined wall, shallow boarded roof, the top of the central pillar.
  const a = Math.asin(1.6 / R.cella);
  ring(out, 'tufa', R.cella - 1.6, R.cella, a, 2 * Math.PI - a, -0.5, (t) => H.cella + 0.4 * wear(t * 2), n, TUFA2, RUBBLE, { inner: false });
  const F = facade([0, R.cella - 0.1], [1, 0]);
  fbox(out, 'tufa', F, -1.62, 1.62, 3.6, H.cella, -1.4, 0, TUFA2, { bottom: true });
  quad4(out, 'dark', F.P(-1.62, 0.3, -1.2), F.P(1.62, 0.3, -1.2), F.P(1.62, 3.7, -1.2), F.P(-1.62, 3.7, -1.2), DARK);
  lathe(out, 'roof', [0, 0], [[H.cella - 0.7, R.cella - 0.9, R.cella - 0.9], [H.cella + 0.8, R.pillar, R.pillar]], n, LEAD, { capTop: false });
  lathe(out, 'pale', [0, 0], [[H.cella + 0.6, R.pillar, R.pillar], [H.cella + 1.9, R.pillar, R.pillar]], pick(detail, 6, 8, 12, 20), PALE);
}

function build(out, detail) {
  outerWall(out, detail);
  terrace(out, detail);
  drum(out, detail);
  court(out, detail);
  trees(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['tufa', 'brick', 'pale', 'roof', 'green', 'dark'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
