import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../barog-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  rock: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.97 },
  bed: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  soil: { slot: 'trim', graph: 'earth_rammed', roughness: 0.98 },
  sign: { slot: 'trim', localRef: 'barog-number-and-entrance-name', roughness: 0.87 },
};
const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
const aqua = rgb('39a8c9'),
  darkAqua = rgb('3b899c'),
  chalk = rgb('c8c3b4'),
  chalkLight = rgb('ddd8cb');
const gravel = rgb('937e67'),
  stone = rgb('777161'),
  soil = rgb('7f7a59'),
  grass = rgb('72834c');
const shadow = rgb('28282c'),
  rust = rgb('b34741'),
  gold = rgb('c4a843'),
  black = rgb('2d2a2c');
const {
  xs,
  zs,
  frame: { origin, along, across },
} = plan;
const front = 0,
  highest = 6.12,
  half = 2.06,
  spring = 2.03,
  archRise = 2.11,
  tunnelLength = 9.83;
const width = 4.83,
  RING_DEPTH = 0.55,
  yFloor = -0.068;
const mix = (a, b, t) => a + (b - a) * t;
/**
 * The World's own ground round the portal, meters over its ground at the threshold, by the distance
 * across (columns) and into the hill (rows). It is drawn from coarser elevation than the plan's
 * grade, which stood up to 2.5 m over it along the uphill side.
 */
const ground = {
  across: [-5.82, -2.48, 2.48, 6.95],
  inward: [-6.25, 0, 4.95, 9.83, 12.5, 15.25],
  heights: [
    [1.85, 1.12, 0.31, -0.18],
    [1.38, 0.53, -0.45, -1.04],
    [0.63, -0.31, -1.43, -2.02],
    [-0.53, -1.58, -2.68, -3],
    [-1.44, -2.59, -3.38, -3.56],
    [-2.58, -3.83, -4.39, -4.35],
  ],
};
/** How far out and down the hillside goes on past the patch, under the ground it joins. */
const bank = { out: 4, down: 3.4 };
const between = (list, v) => {
  const i = Math.max(0, Math.min(list.length - 2, list.filter((a) => a <= v).length - 1));
  return [i, (v - list[i]) / (list[i + 1] - list[i])];
};
const raw = (x, z) => {
  const [i, u] = between(ground.across, x),
    [j, v] = between(ground.inward, z);
  const [a, b] = [ground.heights[j], ground.heights[j + 1]];
  return mix(mix(a[i], a[i + 1], u), mix(b[i], b[i + 1], u), v);
};
const clamped = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => {
  const t = clamped(x);
  return t * t * (3 - 2 * t);
};
const shade = (i, j = 1) => ((i * 61 + j * 80 + Math.abs(i % 11) * 23 + 71) % 167) / 167;
const tint = (c, s) => c.map((v) => v * s);
const G = (x, z) => origin.map((v, i) => v + x * along[i] + z * across[i]);
const P = (x, z, y) => {
  const [a, b] = G(x, z);
  return [a, y, b];
};
const line = (x, z, dx, dz) =>
  facade(
    G(x, z),
    along.map((v, i) => v * dx + across[i] * dz),
  );
const A = line(0, 0, 1, 0),
  facadePlane = line(0, front, -1, 0);
const box = (out, slot, x, X, z, Z, y, Y, color, bottom = false) =>
  fbox(out, slot, A, x, X, y, Y, z, Z, color, { bottom });
const bedY = (z) => yFloor - 0.023 * z;

function fill2d(out, slot, F, points, depth, color) {
  const ids = earcut(points.flat());
  for (let j = 0; j < ids.length; j += 3) {
    const [a, b, c] = ids.slice(j, j + 3).map((i) => F.P(...points[i], depth));
    tri(out, slot, a, b, c, color);
  }
}
function stroke(out, slot, F, a, b, w, d, c) {
  const v = b[1] - a[1],
    u = b[0] - a[0],
    l = Math.hypot(u, v);
  if (l < 1e-8) return;
  const x = (-v * w) / (2 * l),
    y = (u * w) / (2 * l);
  quad4(
    out,
    slot,
    F.P(a[0] + x, a[1] + y, d),
    F.P(a[0] - x, a[1] - y, d),
    F.P(b[0] - x, b[1] - y, d),
    F.P(b[0] + x, b[1] + y, d),
    c,
  );
}
const axes = [
  [-half * 0.95, yFloor],
  [-half, spring],
];
function opening(n, r = 0) {
  const ring = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [(half + r) * Math.cos(a), spring + (archRise + r) * Math.sin(a)];
  });
  return [[axes[0][0] - r, yFloor - 0.14 * r], ...ring, [-axes[0][0] + r, yFloor - 0.14 * r]];
}
function crossStrip(out, slot, left, right, color) {
  for (let i = 1; i < left.length; i++)
    quad4(
      out,
      slot,
      left[i - 1],
      right[i - 1],
      right[i],
      left[i],
      tint(color, 0.89 + 0.17 * shade(i)),
    );
}
function hatch(out, slot, F, u, v, y, h, d, color) {
  quad4(out, slot, F.P(u, y, d), F.P(v, y, d), F.P(v, h, d), F.P(u, h, d), color);
}

function gradedTerrain(x, z, behind) {
  const natural = raw(x, z);
  const edgeX = Math.min(x - xs[0], xs.at(-1) - x);
  const side = smooth(edgeX / 2.94);
  if (!behind) {
    const fore = smooth((z - zs[0]) / 2.15) * side;
    const approach = bedY(z) + smooth((Math.abs(x) - 2.09) / 3.2) * (0.29 + 0.31 * smooth(-x / 3));
    return mix(natural, approach, fore);
  }
  const near = 1 - smooth((z - 9.83) / (zs.at(-1) - 9.83));
  const crest = 6.19 - 0.195 * z + 0.14 * Math.sin(x * 0.56 + z * 0.93);
  const min = 4.34 - 0.023 * z;
  return natural + side * near * Math.max(Math.max(min, crest) - natural, 0);
}
function patch(out, detail, behind) {
  // The row over the bore's end stays at every level: without it the bore came out of the hill.
  const selected = (list) =>
    list
      .map((_, i) => i)
      .filter(
        (i) => detail > 1 || i % 2 === 0 || i === list.length - 1 || list[i] === tunnelLength,
      );
  const U = selected(xs),
    Z = selected(zs).filter((i) => (behind ? i >= 4 : i <= 4));
  const p = (i, j) => P(xs[i], zs[j], gradedTerrain(xs[i], zs[j], behind));
  for (let j = 1; j < Z.length; j++)
    for (let i = 1; i < U.length; i++) {
      const u = U[i - 1],
        v = U[i],
        z = Z[j - 1],
        w = Z[j],
        a = p(u, z),
        b = p(v, z),
        c = p(v, w),
        d = p(u, w);
      const x = (xs[u] + xs[v]) * 0.5,
        m = (zs[z] + zs[w]) * 0.5;
      const corridor = !behind && Math.abs(x) < 2.32;
      const variation =
        0.57 + 0.22 * Math.cos(x * 0.5 + m * 0.78) + 0.16 * Math.sin(x * 0.64 - m * 0.36);
      const outer = smooth(Math.min(x - xs[0], xs.at(-1) - x, m - zs[0], zs.at(-1) - m) / 3.18);
      const col = corridor
        ? gravel
        : soil.map((g, i) => mix(g, tint(grass, 0.89 + 0.22 * variation)[i], outer));
      tri(out, corridor ? 'bed' : 'soil', a, c, b, col);
      tri(out, corridor ? 'bed' : 'soil', a, d, c, col);
    }
  // The hillside goes on past the patch on every side, down into the ground round it.
  const foot = (i, j) => {
    const x = i === 0 ? -1 : i === xs.length - 1 ? 1 : 0,
      z = j === 0 ? -1 : j === zs.length - 1 ? 1 : 0;
    const [a, y, b] = p(i, j),
      [c, d] = G(x * bank.out, z * bank.out);
    return [a + c - origin[0], y - bank.down, b + d - origin[1]];
  };
  const border = [
    [U.map((i) => [i, Z[0]]), !behind],
    [U.map((i) => [i, Z.at(-1)]).reverse(), behind],
    [Z.map((j) => [U.at(-1), j]), true],
    [Z.map((j) => [U[0], j]).reverse(), true],
  ];
  for (const [path, draw] of border) {
    if (!draw) continue;
    for (let i = 1; i < path.length; i++) {
      const a = p(...path[i - 1]),
        b = p(...path[i]),
        c = foot(...path[i]),
        d = foot(...path[i - 1]);
      tri(out, 'soil', a, b, c, tint(soil, 0.9 + 0.08 * shade(i, 3)));
      tri(out, 'soil', a, c, d, tint(soil, 0.9 + 0.08 * shade(i, 5)));
    }
  }
}

function vault(out, detail) {
  const n = detail === 0 ? 8 : detail === 1 ? 13 : detail === 2 ? 20 : 30;
  const profile = opening(n);
  const grade = (z) => bedY(z) - yFloor;
  const length = detail === 0 ? [0, 2.9, tunnelLength] : [0, 0.6, 2.73, 5.29, 7.45, tunnelLength];
  for (let j = 1; j < length.length; j++) {
    const a = length[j - 1],
      b = length[j];
    const shell = (z, fall = grade(z)) => profile.map(([u, y]) => P(u, z, y + fall));
    // The ring's white stones line the first stretch, so the bore's own lining starts behind them.
    const L = j === 1 ? shell(RING_DEPTH, 0) : shell(a),
      R = shell(b),
      floor = shell(a);
    const c = tint(shadow, 0.74 + (1 - j / length.length) * 0.22);
    crossStrip(out, 'rock', R, L, c);
    quad4(out, 'bed', floor[0], R[0], R.at(-1), floor.at(-1), tint(gravel, 0.53 - 0.045 * j));
    if (detail > 1 && j > 1) {
      const rib = profile.map(([u, y]) => P(u * 0.994, a - 0.027, y + grade(a) - 0.025));
      const back = profile.map(([u, y]) => P(u * 0.994, a + 0.06, y + grade(a) - 0.025));
      crossStrip(out, 'rock', back, rib, tint(shadow, 0.61));
    }
  }
  // Close the distant view after the modeled bore, where hillside samples no longer contain it.
  const end = tunnelLength;
  fill2d(
    out,
    'rock',
    line(0, end, -1, 0),
    profile.map(([u, y]) => [u * 1.005, y + grade(end)]),
    0,
    tint(shadow, 0.42),
  );
}

function shoulders(out, detail) {
  const n =
      detail > 1
        ? xs.map((_, i) => i)
        : xs.map((_, i) => i).filter((i) => i % 2 === 0 || i === xs.length - 1);
  const below = (i) => gradedTerrain(xs[i], 0, false);
  const cap = (i) => gradedTerrain(xs[i], 0, true);
  for (let c = 1; c < n.length; c++) {
    const i = n[c - 1],
      j = n[c],
      u = xs[i],
      v = xs[j];
    if (u >= -4.83 && v <= 4.83) continue;
    const hi = Math.max(cap(i), below(i) + 0.04),
      hi2 = Math.max(cap(j), below(j) + 0.04);
    if (Math.abs(u) > width || Math.abs(v) > width) {
      quad4(
        out,
        'rock',
        P(v, 0, below(j) - 0.1),
        P(u, 0, below(i) - 0.1),
        P(u, 0, hi),
        P(v, 0, hi2),
        tint(stone, 0.86 + 0.19 * shade(c)),
      );
    }
  }
}

function masonry(out, detail) {
  const n = detail === 0 ? 8 : detail === 1 ? 12 : detail === 2 ? 20 : 30;
  const inner = opening(n),
    outer = opening(n, 0.34);
  const shoulder = 4.67;
  const F = facadePlane;
  fill2d(
    out,
    'wall',
    F,
    [[-width, -0.39], ...inner, [width, -0.39], [width, shoulder], [-width, shoulder]],
    0.0,
    aqua,
  );
  fbox(
    out,
    'trim',
    F,
    -width,
    width,
    shoulder - 0.013,
    highest - 0.42,
    -0.74,
    0.034,
    tint(chalk, 0.97),
    { bottom: true },
  );
  fbox(
    out,
    'trim',
    F,
    -width - 0.027,
    width + 0.027,
    highest - 0.47,
    highest - 0.19,
    -0.86,
    0.08,
    chalkLight,
    { bottom: true },
  );
  for (const s of [-1, 1]) {
    const a = s * 3.71;
    fbox(out, 'wall', F, a - 0.48, a + 0.48, -0.35, shoulder + 0.014, -0.8, 0.18, tint(aqua, 0.94));
    fbox(out, 'trim', F, a - 0.48, a + 0.48, shoulder - 0.01, highest - 0.145, -0.8, 0.21, chalk);
    fbox(
      out,
      'trim',
      F,
      a - 0.59,
      a + 0.59,
      highest - 0.26,
      highest + 0.043,
      -0.87,
      0.27,
      tint(chalkLight, 0.93),
    );
  }
  const profile = (q, d) => q.map(([u, y]) => F.P(u, y, d));
  crossStrip(out, 'trim', profile(outer, 0.031), profile(inner, 0.031), chalk);
  crossStrip(out, 'trim', profile(inner, 0.031), profile(inner, -RING_DEPTH), tint(chalk, 0.75));
  if (detail > 0) {
    for (let i = 1; i < n + 2; i++) {
      if (detail === 1 && i % 2) continue;
      const A = inner[i - 1],
        B = inner[i],
        C = outer[i],
        D = outer[i - 1];
      const p = (a, b, t) => a.map((v, j) => mix(v, b[j], t));
      const d = 0.041 + 0.071 * shade(i);
      const ring = [p(A, B, 0.038), p(A, B, 0.963), p(D, C, 0.963), p(D, C, 0.038)];
      fill2d(out, 'trim', F, ring, d, tint(chalkLight, 0.79 + 0.33 * shade(i, 7)));
    }
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const span = s < 0 ? [-width + 0.04, -2.33] : [2.33, width - 0.04];
    const rows = detail === 3 ? 19 : 10;
    for (let j = 0; j < rows; j++) {
      const y = 0.03 + (j * (shoulder - 0.14)) / rows,
        h = ((shoulder - 0.14) / rows) * 0.88;
      let front = span[0] + 0.052;
      while (front < span[1] - 0.11) {
        const k = Math.round((front + 6) * 83);
        const w = 0.31 + 0.29 * shade(j, k),
          v = Math.min(front + w, span[1] - 0.037);
        if (Math.abs(front) > 2.43 || Math.abs(v) > 2.43) {
          const d = 0.024 + 0.022 * shade(k, j);
          fill2d(
            out,
            'wall',
            F,
            [
              [front, y + 0.021],
              [v - 0.026, y + 0.01],
              [v, y + h * 0.84],
              [front + 0.042, y + h],
            ],
            d,
            tint(aqua, 0.85 + 0.21 * shade(j, k + 12)),
          );
        }
        front = v + 0.048;
      }
    }
  }
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < 15; i++) {
      const a = mix(-4.73, 4.73, i / 15) + 0.034,
        b = a + 0.53 + 0.096 * shade(i, j),
        y = shoulder + 0.067 + j * 0.191;
      hatch(
        out,
        'trim',
        F,
        a,
        b,
        y,
        y + 0.171,
        0.042 + 0.025 * shade(i + 9, j),
        tint(chalk, 0.85 + 0.2 * shade(i, j + 8)),
      );
    }
  }
}

const glyphs = {
  B: [
    [
      [0, 0],
      [0, 1],
      [0.58, 1],
      [0.83, 0.85],
      [0.83, 0.62],
      [0.58, 0.51],
      [0, 0.51],
    ],
    [
      [0.58, 0.51],
      [0.87, 0.37],
      [0.87, 0.17],
      [0.63, 0],
      [0, 0],
    ],
  ],
  A: [
    [
      [0, 0],
      [0.47, 1],
      [0.93, 0],
    ],
    [
      [0.22, 0.45],
      [0.71, 0.45],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.62, 1],
      [0.84, 0.85],
      [0.84, 0.64],
      [0.62, 0.5],
      [0, 0.5],
    ],
    [
      [0.36, 0.5],
      [0.9, 0],
    ],
  ],
  O: [
    [
      [0.21, 0],
      [0, 0.18],
      [0, 0.82],
      [0.21, 1],
      [0.67, 1],
      [0.88, 0.82],
      [0.88, 0.18],
      [0.67, 0],
      [0.21, 0],
    ],
  ],
  G: [
    [
      [0.87, 0.8],
      [0.69, 1],
      [0.19, 1],
      [0, 0.81],
      [0, 0.21],
      [0.18, 0],
      [0.88, 0],
      [0.88, 0.47],
      [0.52, 0.47],
    ],
  ],
  T: [
    [
      [0, 1],
      [0.92, 1],
    ],
    [
      [0.46, 1],
      [0.46, 0],
    ],
  ],
  U: [
    [
      [0, 1],
      [0, 0.21],
      [0.2, 0],
      [0.69, 0],
      [0.88, 0.21],
      [0.88, 1],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [0.88, 0],
      [0.88, 1],
    ],
  ],
  E: [
    [
      [0.89, 0],
      [0, 0],
      [0, 1],
      [0.89, 1],
    ],
    [
      [0, 0.49],
      [0.73, 0.49],
    ],
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [0.91, 0],
    ],
  ],
  3: [
    [
      [0, 1],
      [0.71, 1],
      [0.88, 0.78],
      [0.67, 0.55],
      [0.35, 0.52],
      [0.69, 0.52],
      [0.88, 0.34],
      [0.88, 0.18],
      [0.69, 0],
      [0, 0],
    ],
  ],
};
function label(out, F, value, x, y, w, h, d, c) {
  const a = x - value.length * w * 0.5;
  for (const [i, k] of [...value].entries()) {
    const symbol = glyphs[k];
    if (!symbol) continue;
    for (const path of symbol) {
      for (let j = 1; j < path.length; j++) {
        const p = ([u, v]) => [a + (i + 0.9 * u) * w, y + v * h];
        stroke(out, 'sign', F, p(path[j - 1]), p(path[j]), w * 0.144, d, c);
      }
    }
  }
}
function circle(out, F, u, y, r, d, c, n) {
  const P = (r, i) =>
    F.P(u + r * Math.cos((i / n) * Math.PI * 2), y + r * Math.sin((i / n) * Math.PI * 2), d);
  for (let i = 0; i < n; i++) tri(out, 'sign', F.P(u, y, d), P(r, i), P(r, i + 1), c);
}
function signs(out, detail) {
  const F = facadePlane,
    n = detail === 0 ? 8 : detail === 1 ? 13 : 24;
  hatch(out, 'sign', F, -0.93, 0.93, 4.97, 5.49, 0.116, gold);
  circle(out, F, 2.23, 3.91, 0.293, 0.151, rust, n);
  circle(out, F, 2.23, 3.91, 0.23, 0.159, chalkLight, n);
  if (detail === 0) return;
  label(out, F, 'BAROG TUNNEL', 0, 5.116, 0.127, 0.218, 0.123, black);
  label(out, F, '33', 2.23, 3.79, 0.153, 0.248, 0.162, black);
  if (detail > 1) {
    hatch(out, 'sign', F, 1.94, 2.53, 3.35, 3.58, 0.056, chalk);
    for (let j = 0; j < 3; j++)
      stroke(
        out,
        'sign',
        F,
        [2.02 + j * 0.02, 3.4 + j * 0.055],
        [2.45, 3.4 + j * 0.055],
        0.014,
        0.061,
        black,
      );
  }
}

function build(out, detail) {
  patch(out, detail, false);
  patch(out, detail, true);
  shoulders(out, detail);
  vault(out, detail);
  masonry(out, detail);
  signs(out, detail);
}
export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
}, { ground: ['rock', 'soil'], grade: -6 });
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
}, { ground: ['rock', 'soil'], grade: -6 });
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
}, { ground: ['rock', 'soil'], grade: -6 });
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
}, { ground: ['rock', 'soil'], grade: -6 });
export const buildMaster = outward(function buildMaster(out) {
  buildCloseup(out);
}, { ground: ['rock', 'soil'], grade: -6 });
