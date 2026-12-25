/**
 * India Gate, New Delhi (Edwin Lutyens, 1921-1931): the All India War Memorial, a sandstone arch 42 m
 * high on a low red foot. A great arch of 30 ft span runs through it along Kartavya Path; a lower arch
 * opens in each short side above a blocked foot with a doorway and a carved stone. The wall round the
 * great arch lies back between broad piers with raised panels and round shields. Mouldings run round it
 * where the two sizes of arch spring, a frieze of rising suns and a deep bracketed cornice lie over
 * them, and the attic steps in at both ends up to a shallow bowl. INDIA stands on a panel between two
 * shields over both great arches.
 *
 * Frame: the middle of the gate, +X north along its long side and +Z east towards the canopy, y = 0 on
 * the paving. Plan from OpenStreetMap (way 361709652 and its parts); height and span are published;
 * the other heights are measured in the photographs named in reference-rights/open-review.md.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const STONE = rgb('d3b489'),
  PALE = rgb('dfc59c'),
  SHADE = rgb('b9986c'),
  RED = rgb('b27c5e'),
  LETTER = rgb('7d6243'),
  DARK = rgb('4a3b2d'),
  ROOF = rgb('c4ab84');

export const SIZE = {
  halfWidth: 13.65,
  halfDepth: 8.85,
  // The great arch: 30 ft wide; the small one stands on the mapped gap between the corner blocks.
  great: { half: 4.57, spring: 18.9 },
  small: { half: 2.85, spring: 13.5, foot: 4.8 },
  base: 1.3,
  frieze: 26.5,
  cornice: 28.6,
  attic: 29.7,
  // Attic steps from below: [top, half length].
  steps: [[32.7, 13.3], [34.9, 12.65], [38.3, 10.35], [40.2, 10.15], [41.1, 5.4]],
  top: 42,
};
const { halfWidth: W, halfDepth: D, great, small } = SIZE;
const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The outline of a round-headed opening from its left foot over the head to its right foot. */
const arch = (u, half, low, spring, steps) => [
  [u - half, low],
  ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]),
  [u + half, low],
];

/** A wall u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color) {
  const [left, low] = hole[0],
    right = hole.at(-1)[0],
    inner = hole.slice(1, -1);
  if (left > u0 + 0.005) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (u1 > right + 0.005) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** A raised ring round an arch head. */
function archivolt(out, F, half, spring, wide, steps, d, color) {
  const at = (r) => roundArch(r, steps).map(([a, y]) => [a, spring + y]);
  const inner = at(half),
    outer = at(half + wide);
  for (let i = 0; i + 1 < inner.length; i++) {
    quad4(out, 'trim', F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
    quad4(out, 'trim', F.P(...outer[i + 1], d), F.P(...outer[i + 1], 0), F.P(...outer[i], 0), F.P(...outer[i], d), color);
  }
}

/** The four outer walls: [facade with u = 0 in the middle, half length]. */
const FRONTS = [
  facade([0, D], [1, 0]),
  facade([0, -D], [-1, 0]),
];
const ENDS = [
  facade([W, 0], [0, -1]),
  facade([-W, 0], [0, 1]),
];

/** A course round the whole gate: a box ring drawn as one block, proud of the wall by d. */
const course = (out, y0, y1, d, color, slot = 'trim') =>
  abox(out, slot, [-W - d, y0, -D - d], [W + d, y1, D + d], color);

/** Half width of the wall that lies back round the great arch, and the raised panel strip on a pier. */
const BAY = 5.75,
  PIER = [7.9, 12.7];

/** A course broken by the arches: on the fronts beside the great arch, on the ends whole or broken. */
function brokenCourse(out, y0, y1, d, color, gapFront, gapEnd) {
  for (const F of FRONTS)
    for (const s of [-1, 1]) {
      const side = (u0, u1, depth) => fbox(out, 'trim', F, ...(s < 0 ? [-u1, -u0] : [u0, u1]), y0, y1, 0, depth, color, { bottom: true });
      side(gapFront, W + d, d + 0.18);
      side(PIER[0] - 0.12, PIER[1] + 0.12, d + 0.4);
    }
  for (const F of ENDS)
    if (!gapEnd) fbox(out, 'trim', F, -D, D, y0, y1, 0, d, color, { bottom: true });
    else
      for (const s of [-1, 1])
        fbox(out, 'trim', F, ...(s < 0 ? [-D, -gapEnd] : [gapEnd, D]), y0, y1, 0, d, color, { bottom: true });
}

const LETTERS = {
  I: [[0.5, 0, 0.5, 1]],
  N: [[0.12, 0, 0.12, 1], [0.12, 1, 0.88, 0], [0.88, 0, 0.88, 1]],
  D: [[0.12, 0, 0.12, 1], [0.12, 1, 0.6, 0.96], [0.6, 0.96, 0.9, 0.6], [0.9, 0.6, 0.9, 0.4], [0.9, 0.4, 0.6, 0.04], [0.6, 0.04, 0.12, 0]],
  A: [[0.05, 0, 0.5, 1], [0.5, 1, 0.95, 0], [0.24, 0.34, 0.76, 0.34]],
};
/** A round shield, proud of the wall by d. */
function shield(out, F, u, y, r, d, k, color, from = 0) {
  const ring = (depth) => Array.from({ length: k }, (_, j) => F.P(u + r * Math.cos((j / k) * 2 * Math.PI), y + r * Math.sin((j / k) * 2 * Math.PI), depth));
  const outer = ring(d),
    foot = ring(from);
  fan(out, 'trim', outer, color);
  for (let j = 0; j < k; j++) quad4(out, 'trim', foot[j], foot[(j + 1) % k], outer[(j + 1) % k], outer[j], color);
}
/** A rising sun of the frieze: rays from the middle of its foot. */
function sun(out, F, u, y, r, rays) {
  for (let i = 0; i < rays; i++) {
    const a = Math.PI * ((i + 0.5) / rays),
      w = (Math.PI / rays) * 0.3,
      at = (rr, b) => F.P(u + rr * Math.cos(b), y + rr * Math.sin(b), 0.07);
    quad4(out, 'trim', at(r * 0.28, a - w), at(r, a - w), at(r, a + w), at(r * 0.28, a + w), PALE);
  }
}
function word(out, F, text, u, y, h, gap, w, d) {
  const width = (c) => (c === 'I' ? 0.32 : 0.78) * h,
    total = [...text].reduce((s, c) => s + width(c) + gap, -gap);
  let at = u - total / 2;
  for (const c of text) {
    const k = width(c);
    for (const [a, b, p, q] of LETTERS[c]) {
      const from = [at + a * k, y + b * h],
        to = [at + p * k, y + q * h],
        len = Math.hypot(to[0] - from[0], to[1] - from[1]),
        nx = (-(to[1] - from[1]) / len) * (w / 2),
        ny = ((to[0] - from[0]) / len) * (w / 2);
      quad4(out, 'dark', F.P(from[0] - nx, from[1] - ny, d), F.P(to[0] - nx, to[1] - ny, d), F.P(to[0] + nx, to[1] + ny, d), F.P(from[0] + nx, from[1] + ny, d), LETTER);
    }
    at += k + gap;
  }
}

/** The carved stone in the side arches: a pedestal with a tall bud. */
function vase(out, x, z, detail) {
  const y = small.foot;
  abox(out, 'trim', [x - 1, y, z - 1], [x + 1, y + 0.7, z + 1], PALE, { bottom: false });
  lathe(out, 'trim', [x, z], [[y + 0.7, 0.8, 0.8], [y + 1, 0.42, 0.42], [y + 1.35, 0.62, 0.62], [y + 1.9, 0.86, 0.86], [y + 2.6, 0.7, 0.7], [y + 3.3, 0.12, 0.12]], detail === 3 ? 14 : 8, PALE);
}

/** The passages: jambs of the great arch pierced by the small ones, and both vaults. */
function passages(out, detail) {
  const n = pick(detail, 6, 10, 16, 24),
    m = pick(detail, 4, 6, 12, 16);
  const smallHole = arch(0, small.half, small.foot, small.spring, m);
  for (const s of [-1, 1]) {
    // Jamb of the great arch, looking into the passage.
    const J = facade([s * great.half, 0], [0, s]);
    flat(out, 'base', J, -D - 0.62, D + 0.62, 0.2, SIZE.base, 0.03, RED);
    if (detail === 0) flat(out, 'stone', J, -D, D, SIZE.base, great.spring, 0, SHADE);
    else pierced(out, 'stone', J, -D, D, SIZE.base, great.spring, smallHole, 0, STONE);
  }
  // The great vault, a coffered strip in every second bay of the near levels.
  const G = roundArch(great.half, n).map(([x, y]) => [x, great.spring + y]);
  for (let i = 0; i + 1 < G.length; i++) {
    const [a, y] = G[i],
      [b, Y] = G[i + 1];
    quad4(out, 'stone', [a, y, D], [a, y, -D], [b, Y, -D], [b, Y, D], detail === 0 ? SHADE : STONE);
  }
  if (detail > 1) {
    const rows = 4,
      cells = 5,
      R = great.half - 0.05;
    for (let i = 0; i < cells; i++)
      for (let j = 0; j < rows; j++) {
        const mid = Math.PI * ((i + 0.5) / cells),
          z = -D + ((2 * D) * (j + 0.5)) / rows;
        const at = (a, zz, rr) => [rr * Math.cos(a), great.spring + rr * Math.sin(a), zz];
        const plate = (h, rr, color) => quad4(out, 'stone', at(mid - h / R, z - h, rr), at(mid + h / R, z - h, rr), at(mid + h / R, z + h, rr), at(mid - h / R, z + h, rr), color);
        plate(1.02, R, SHADE);
        if (detail === 3) plate(0.62, R - 0.04, STONE);
      }
  }
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    if (detail > 1) {
      // Impost moulding along the great passage, and the doorway under the side arch.
      const J = facade([s * great.half, 0], [0, s]);
      fbox(out, 'trim', J, -D, D, great.spring - 0.45, great.spring + 0.2, 0, 0.3, PALE, { bottom: true });
      flat(out, 'dark', J, -0.85, 0.85, SIZE.base, 3.4, 0.05, DARK);
      vase(out, s * (great.half + 1.5), 0, detail);
    }
    // The side passage from the great arch to the end wall, over its blocked foot.
    const x0 = s * great.half,
      x1 = s * W;
    const [near, far] = s > 0 ? [x0, x1] : [x1, x0];
    const S = roundArch(small.half, m).map(([z, y]) => [z, small.spring + y]);
    for (let i = 0; i + 1 < S.length; i++) {
      const [a, y] = S[i],
        [b, Y] = S[i + 1];
      quad4(out, 'stone', [near, y, a], [far, y, a], [far, Y, b], [near, Y, b], STONE);
    }
    for (const k of [-1, 1]) {
      const F = facade([(x0 + x1) / 2, k * small.half], [-k, 0]);
      flat(out, 'stone', F, -(far - near) / 2, (far - near) / 2, small.foot, small.spring, 0, STONE);
    }
    quad4(out, 'stone', [near, small.foot, small.half], [far, small.foot, small.half], [far, small.foot, -small.half], [near, small.foot, -small.half], SHADE);
  }
}

function body(out, detail) {
  const n = pick(detail, 6, 10, 16, 24),
    m = pick(detail, 4, 6, 12, 16);
  const greatHole = arch(0, great.half, SIZE.base, great.spring, n),
    smallHole = arch(0, small.half, small.foot, small.spring, m);
  for (const F of FRONTS) {
    pierced(out, 'stone', F, -W, W, SIZE.base, SIZE.frieze, greatHole, 0, STONE);
    if (detail > 0)
      for (const s of [-1, 1]) {
        const side = (u0, u1, y0, y1, d0, d1, color = STONE, slot = 'stone') => fbox(out, slot, F, ...(s < 0 ? [-u1, -u0] : [u0, u1]), y0, y1, d0, d1, color);
        side(BAY, W, SIZE.base, SIZE.frieze, 0, 0.18);
        side(...PIER, SIZE.base, 21.2, 0.18, 0.4);
        if (detail === 1) continue;
        side(PIER[0] - 0.15, PIER[1] + 0.15, 21.2, 21.45, 0.18, 0.6, PALE, 'trim');
        side(PIER[0] + 0.45, PIER[1] - 0.45, 14.6, 17.6, 0.4, 0.47, PALE, 'trim');
        side(PIER[0] - 0.1, PIER[1] + 0.1, 3.3, 3.55, 0.18, 0.55, PALE, 'trim');
        shield(out, F, s * 10.1, 23.7, 1.6, 0.24, detail === 3 ? 28 : 14, STONE, 0.18);
        shield(out, F, s * 10.1, 23.8, 1.25, 0.42, detail === 3 ? 28 : 14, PALE, 0.18);
      }
    if (detail > 1) {
      archivolt(out, F, great.half, great.spring, 0.95, n, 0.16, PALE);
      fbox(out, 'trim', F, -0.62, 0.62, great.spring + great.half - 0.1, SIZE.frieze - 0.45, 0, 0.42, PALE, { bottom: true });
    }
  }
  for (const F of ENDS) {
    if (detail === 0) {
      flat(out, 'stone', F, -D, D, SIZE.base, SIZE.frieze, 0, STONE);
      fan(out, 'dark', arch(0, small.half, small.foot, small.spring, m).map(([u, y]) => F.P(u, y, 0.08)).reverse(), SHADE);
      continue;
    }
    pierced(out, 'stone', F, -D, D, SIZE.base, SIZE.frieze, smallHole, 0, STONE);
    // The doorway in the blocked foot and the carved stone over it.
    flat(out, 'dark', F, -0.85, 0.85, SIZE.base, 3.4, 0.05, DARK);
    if (detail < 2) continue;
    // A long framed panel over the arch and a small one on each side of it.
    fbox(out, 'trim', F, -6.6, 6.6, 20.4, 24.6, 0, 0.07, PALE);
    for (const s of [-1, 1]) fbox(out, 'trim', F, ...(s < 0 ? [-7.3, -4.4] : [4.4, 7.3]), 14.6, 17.6, 0, 0.07, PALE);
    archivolt(out, F, small.half, small.spring, 0.62, m, 0.14, PALE);
    fbox(out, 'trim', F, -0.45, 0.45, small.spring + small.half - 0.06, great.spring, 0, 0.36, PALE, { bottom: true });
    for (const s of [-1, 1]) fbox(out, 'trim', F, ...(s < 0 ? [-1.25, -0.85] : [0.85, 1.25]), SIZE.base, 3.4, 0, 0.14, PALE);
    fbox(out, 'trim', F, -1.5, 1.5, 3.4, 3.8, 0, 0.3, PALE, { bottom: true });
    fbox(out, 'trim', F, -small.half, small.half, small.foot - 0.35, small.foot, 0, 0.22, PALE, { bottom: true });
    const [x, , z] = F.P(0, 0, -1.5);
    vase(out, x, z, detail);
  }
}

function crown(out, detail) {
  // Frieze and cornice.
  abox(out, 'stone', [-W, SIZE.frieze, -D], [W, SIZE.cornice, D], STONE, { bottom: false });
  if (detail > 1) {
    course(out, SIZE.frieze - 0.4, SIZE.frieze, 0.3, PALE);
    for (const [F, L, suns] of [...FRONTS.map((F) => [F, W, 13]), ...ENDS.map((F) => [F, D, 8])])
      for (let i = 0; i < suns; i++) {
        const u = -L + ((i + 0.5) * 2 * L) / suns;
        sun(out, F, u, SIZE.frieze + 0.12, 0.98, detail === 3 ? 7 : 5);
        // The brackets stand between the suns.
        if (i) fbox(out, 'trim', F, u - L / suns - 0.42, u - L / suns + 0.42, SIZE.cornice - 0.62, SIZE.cornice, 0, 0.95, STONE, { bottom: true });
      }
    course(out, SIZE.cornice, SIZE.cornice + 0.5, 1.05, PALE);
    course(out, SIZE.cornice + 0.5, SIZE.attic, 1.28, STONE);
  } else course(out, SIZE.cornice, SIZE.attic, 1.25, PALE);
  // The attic: its long faces rise almost plumb, its ends step in.
  let from = SIZE.attic;
  for (const [i, [y, half]] of SIZE.steps.entries()) {
    const depth = i < 4 ? D - 0.25 - i * 0.12 : D - 2.6;
    if (detail === 0 && i === 3) continue;
    abox(out, 'stone', [-half, from, -depth], [half, y, depth], STONE, { bottom: false });
    if (!(detail === 0 && i === 2)) from = y;
    else from = SIZE.steps[2][0];
  }
  if (detail > 1)
    for (const s of [1, -1]) {
      const F = facade([0, s * (D - 0.49)], [s, 0]);
      fbox(out, 'trim', F, -4.85, 4.85, 35.7, 38.27, 0, 0.12, PALE, { bottom: true });
      fbox(out, 'trim', F, -2.6, 2.6, 35.45, 35.7, 0, 0.12, PALE, { bottom: true });
      for (const k of [-1, 1]) shield(out, F, k * 6.1, 36.95, 1.24, 0.09, detail === 3 ? 24 : 12, PALE);
      word(out, F, 'INDIA', 0, 36.45, 1.15, 0.36, 0.16, 0.16);
    }
  const n = pick(detail, 6, 10, 16, 28),
    y = SIZE.steps[4][0];
  lathe(out, 'trim', [0, 0], [[y, 3.2, 3.2], [y + 0.3, 2.35, 2.35], [y + 0.62, 1.95, 1.95], [SIZE.top - 0.06, 1.8, 1.8], [SIZE.top, 1.2, 1.2]], n, PALE);
}

function base(out, detail) {
  // One low paved step round the gate, then the red foot under each pier; the way through stays low.
  abox(out, 'base', [-W - 1.1, -0.8, -D - 1.1], [W + 1.1, 0.22, D + 1.1], RED, { bottom: false });
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-W - 0.28, -great.half - 0.02] : [great.half + 0.02, W + 0.28];
    abox(out, 'base', [a, 0.2, -D - 0.62], [b, SIZE.base, D + 0.62], RED, { bottom: false });
  }
}

function build(out, detail) {
  base(out, detail);
  body(out, detail);
  passages(out, detail);
  if (detail > 1) {
    brokenCourse(out, great.spring - 0.45, great.spring + 0.2, 0.3, PALE, great.half, 0);
    brokenCourse(out, small.spring - 0.45, small.spring + 0.15, 0.34, PALE, BAY, small.half);
  } else if (detail === 1) brokenCourse(out, great.spring - 0.45, great.spring + 0.2, 0.3, PALE, great.half, 0);
  crown(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['base', 'stone', 'trim', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
