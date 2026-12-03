import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../cave-plan.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.97 },
  cover: { slot: 'roof', graph: 'earth_rammed', roughness: 0.97 },
  slab: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.91 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.98 },
  carve: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  relief: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  rope: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.84 },
};
const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');

const basalt = rgb('625b51');
const stepStone = rgb('89837a');
const sculpture = rgb('817468');
const pale = rgb('b2a38e');
const caveDark = rgb('3a342c');
const moss = rgb('7b8054');
const earth = rgb('887f65');
const {
  xs,
  zs,
  grade,
  frame: { origin, along, across },
} = plan;
const front = zs[4],
  rear = 15.1,
  side = 10.5;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (t) => Math.min(1, Math.max(0, t));
const smooth = (t) => {
  const w = clamp(t);
  return w * w * (3 - 2 * w);
};
const noise = (i) => ((37 * i + 52 * (i % 13) + 44) % 163) / 163;
const tint = (c, k) => c.map((v) => v * k);
const ground = (u, z) => origin.map((v, i) => v + along[i] * u + across[i] * z);
const P = (u, z, y) => {
  const [x, v] = ground(u, z);
  return [x, y, v];
};
const line = (u, z, dx, dz) =>
  facade(
    ground(u, z),
    along.map((v, i) => v * dx + across[i] * dz),
  );
const F = line(0, 0, 1, 0);
const box = (out, slot, u, v, z, q, y, h, c, bottom = false) =>
  fbox(out, slot, F, u, v, y, h, z, q, c, { bottom });

function top(out, slot, a, b, c, d, color) {
  tri(out, slot, a, c, b, color);
  tri(out, slot, a, d, c, color);
}

// The sampled perimeter never moves. The lower landing and rock brow only change inside it.
function finishHeight(u, z, original, back) {
  const outer = 1 - smooth((Math.abs(u) - 10.3) / 6.0);
  if (!back) {
    const blend = smooth((z - zs[0]) / 3.55) * outer;
    return mix(
      original,
      -0.82 - 0.14 * (1 - smooth((z + 4.4) / 3.62)) + (0.051 * Math.abs(u)) / 10,
      blend,
    );
  }
  const blend = outer * (1 - smooth((z - 13.3) / (zs.at(-1) - 13.3)));
  const rise = 6.28 + 0.41 * Math.sin(0.28 * u + 0.6) + 0.19 * Math.cos(0.55 * z) + 0.059 * z;
  return original + blend * Math.max(0, rise - original);
}

function grid(out, detail, back) {
  const selected = (arr) =>
    arr.map((_, i) => i).filter((i) => detail > 1 || i % 2 === 0 || i === arr.length - 1);
  const U = selected(xs);
  const Z = selected(zs).filter((i) => (back ? i >= 4 : i <= 4));
  const pt = (i, j) => P(xs[i], zs[j], finishHeight(xs[i], zs[j], grade[j][i], back));
  for (let row = 0; row < Z.length - 1; row++)
    for (let col = 0; col < U.length - 1; col++) {
      const [i, k] = U.slice(col, col + 2),
        [j, q] = Z.slice(row, row + 2);
      const a = pt(i, j),
        b = pt(k, j),
        c = pt(k, q),
        d = pt(i, q);
      const v = noise(i * 9 + j * 11),
        x = (xs[i] + xs[k]) * 0.5,
        z = (zs[j] + zs[q]) * 0.5;
      const streak =
        0.47 +
        0.23 * Math.sin(x * 0.26 + z * 0.43) +
        0.12 * Math.cos(x * 0.49 - z * 0.33) +
        0.06 * v;
      const boundary = Math.min(x - xs[0], xs.at(-1) - x, z - zs[0], zs.at(-1) - z);
      const cover = (back && streak > 0.4) || (!back && Math.abs(x) > 12.0);
      const native = smooth((boundary - 0.9) / 4.2);
      const detailTint = tint(cover ? moss : back ? basalt : earth, 0.94 + 0.13 * streak);
      const shade = earth.map((v, i) => mix(v, detailTint[i], native));
      top(out, cover || native < 0.24 ? 'cover' : 'rock', a, b, c, d, shade);
    }
  // Small buried skirt on the perimeter covers the difference between host terrain resolutions.
  const pairs = [
    [U.map((i) => [i, Z[0]]), !back],
    [U.map((i) => [i, Z.at(-1)]).reverse(), back],
    [Z.map((j) => [U.at(-1), j]), true],
    [Z.map((j) => [U[0], j]).reverse(), true],
  ];
  for (const [edge, perimeter] of pairs) {
    if (!perimeter) continue;
    for (let i = 0; i < edge.length - 1; i++) {
      const a = pt(...edge[i]),
        b = pt(...edge[i + 1]),
        drop = (p) => [p[0], p[1] - 1.12, p[2]];
      quad4(out, 'rock', a, b, drop(b), drop(a), tint(basalt, 0.87));
    }
  }
}

function section(out, detail) {
  const half = side + 0.85;
  const cutPoint = (u, y) => P(u, front, y);
  const indices = xs
    .map((_, i) => i)
    .filter((i) => detail > 1 || i % 2 === 0 || i === xs.length - 1);
  for (let j = 0; j + 1 < indices.length; j++) {
    const i = indices[j],
      k = indices[j + 1];
    const u = xs[i],
      v = xs[k];
    const U = finishHeight(u, front, grade[4][i], true),
      V = finishHeight(v, front, grade[4][k], true);
    const low = (u, j) =>
      Math.abs(u) < 9.55 ? 4.7 : finishHeight(u, front, grade[4][j], false) - 0.16;
    const a = Math.min(U - 0.014, low(u, i)),
      b = Math.min(V - 0.014, low(v, k));
    const n = noise(j + 1);
    quad4(
      out,
      'rock',
      cutPoint(v, b),
      cutPoint(u, a),
      cutPoint(u, U),
      cutPoint(v, V),
      tint(basalt, 0.86 + 0.25 * n),
    );
    if (detail < 2 || Math.abs((u + v) * 0.5) > 14.8) continue;
    for (let level = 0; level < (detail === 3 ? 3 : 2); level++) {
      const m = noise(j * 11 + level),
        w = noise(j * 13 + level * 3);
      if (m < 0.43) continue;
      const offset = 0.16 + level * 0.23 + 0.18 * m;
      const ay = mix(a, U, offset),
        by = mix(b, V, offset + 0.09 * (w - 0.5));
      const depth = 0.022 + 0.049 * m,
        x = u + 0.02 + (v - u) * 0.082 * w,
        y = v - 0.02 - (v - u) * 0.105 * m;
      const p = (x, h, d) => P(x, front - d, h);
      quad4(
        out,
        'rock',
        p(y, by - 0.041, 0.004),
        p(x, ay - 0.048, 0.005),
        p(x, ay + 0.059, depth),
        p(y, by + 0.051, depth * 0.83),
        tint(basalt, 0.91 + 0.15 * m),
      );
    }
  }
  for (const sign of [-1, 1]) {
    const inner = sign * side;
    const [a, b] = sign < 0 ? [inner - 0.54, inner] : [inner, inner + 0.54];
    box(out, 'rock', a, b, front + 0.071, rear - 0.11, -1.21, 4.82, tint(basalt, 0.94), false);
  }
  box(
    out,
    'rock',
    -side - 0.6,
    side + 0.6,
    front,
    front + 0.24,
    4.6,
    4.88,
    tint(basalt, 0.88),
    true,
  );
  box(out, 'rock', -half, half, front + 0.18, rear, 4.67, 4.83, tint(caveDark, 1.14), true);
  box(out, 'rock', -side, side, rear - 0.34, rear + 0.9, -0.18, 4.84, caveDark, false);
}

function passage(out, detail) {
  box(out, 'slab', -side, side, 0.025, rear, -0.21, 0.021, stepStone, false);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-side, -3.11] : [3.11, side];
    for (const [j, [z, w]] of [
      [-1.12, -0.61],
      [-0.64, -0.12],
      [-0.15, 0.043],
    ].entries()) {
      box(out, 'slab', a, b, z, w, -0.91, -0.51 + j * 0.254, tint(stepStone, 0.93 + j * 0.025));
    }
  }
  const steps = detail === 0 ? 2 : 4;
  for (let j = 0; j < steps; j++) {
    const start = mix(-3.13, 0.03, j / steps),
      end = mix(-3.13, 0.03, (j + 1) / steps);
    const half = 2.76 - (0.075 * j) / (steps - 1);
    const h = mix(-0.82, 0.01, (j + 1) / steps);
    box(
      out,
      'slab',
      -half,
      half,
      start,
      end + 0.021,
      -0.92,
      h,
      tint(stepStone, 0.84 + 0.24 * noise(j * 13)),
    );
    if (detail > 1) {
      box(
        out,
        'carve',
        -half,
        half,
        start - 0.03,
        start + 0.095,
        h - 0.073,
        h + 0.009,
        tint(stepStone, 0.91),
      );
      for (const sx of [-1, 1])
        box(
          out,
          'stone',
          sx * (half + 0.21) - 0.21,
          sx * (half + 0.21) + 0.21,
          start - 0.035,
          end + 0.04,
          -0.93,
          h + 0.085,
          tint(basalt, 0.92 + 0.12 * noise(j + 43)),
        );
    }
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    for (const z of [-3.67, -1.86]) {
      const u = s * (3.31 + 0.05 * noise(Math.abs(z) * 10));
      box(out, 'rope', u - 0.029, u + 0.029, z - 0.03, z + 0.03, -0.78, -0.165, rgb('6b8f7a'));
      box(out, 'rope', u - 0.045, u + 0.045, z - 0.046, z + 0.046, -0.21, -0.15, pale);
    }
    const u = s * 3.31;
    for (const [a, b, c] of [
      [-3.66, -2.76, -0.27],
      [-2.76, -1.87, -0.19],
    ]) {
      const origin = ground(u, a + 1e-5),
        d = ground(u, b),
        C = facade(
          origin,
          d.map((v, i) => v - origin[i]),
        );
      const len = b - a;
      fbox(out, 'rope', C, 0.003, len - 0.002, c - 0.013, c + 0.013, -0.019, 0.019, pale);
    }
  }
  if (detail === 3) {
    for (let j = 1; j < 11; j++)
      for (let k = 1; k < 7; k++) {
        const u = (j - 5.5) * 1.65 - 0.24 + 0.35 * noise(j * 11 + k);
        const z = k * 1.93 - 0.17;
        top(
          out,
          'stone',
          P(u, z, 0.024),
          P(u + 0.055, z, 0.024),
          P(u + 0.01, z + 1.19, 0.024),
          P(u - 0.024, z + 1.01, 0.024),
          tint(basalt, 0.9),
        );
      }
  }
}

function lathe(out, slot, u, z, layers, sides, color, grooved = false) {
  const rings = layers.map(([y, w, d, shift = 0]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = ((i + 0.5) * Math.PI * 2) / sides,
        m = grooved && i % 2 ? 0.96 : 1;
      return P(u + w * m * Math.cos(a), z + shift + d * m * Math.sin(a), y);
    }),
  );
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides,
        [a, b] = [rings[j][i], rings[j][k]],
        [c, d] = [rings[j + 1][k], rings[j + 1][i]];
      const shade = tint(color, 0.91 + 0.18 * noise(i + j * 7));
      if (layers[j + 1][1] === 0) tri(out, slot, a, d, b, shade);
      else quad4(out, slot, a, d, c, b, shade);
    }
}

function column(out, u, z, wide, near, detail) {
  const s = wide ? 1 : 0.88,
    c = near ? stepStone : tint(stepStone, 0.72);
  box(
    out,
    'stone',
    u - 0.83 * s,
    u + 0.83 * s,
    z - 0.76 * s,
    z + 0.76 * s,
    0.026,
    0.18,
    tint(c, 0.91),
  );
  box(out, 'stone', u - 0.68 * s, u + 0.68 * s, z - 0.63 * s, z + 0.63 * s, 0.171, 2.22, c);
  const n = detail === 0 ? 6 : detail === 1 ? 8 : detail === 2 ? 12 : 24;
  if (detail === 0) {
    lathe(
      out,
      'carve',
      u,
      z,
      [
        [2.1, 0.7 * s, 0.66 * s],
        [3.75, 0.62 * s, 0.58 * s],
        [4.31, 0.82 * s, 0.81 * s],
        [4.48, 0.62 * s, 0.58 * s],
      ],
      n,
      c,
    );
  } else {
    lathe(
      out,
      'carve',
      u,
      z,
      [
        [2.14, 0.73 * s, 0.69 * s],
        [2.34, 0.64 * s, 0.61 * s],
        [3.53, 0.58 * s, 0.55 * s],
        [3.73, 0.67 * s, 0.63 * s],
      ],
      n,
      c,
      detail > 1,
    );
    lathe(
      out,
      'carve',
      u,
      z,
      [
        [3.68, 0.62 * s, 0.59 * s],
        [3.84, 0.69 * s, 0.66 * s],
        [3.98, 0.89 * s, 0.82 * s],
        [4.16, 0.94 * s, 0.86 * s],
        [4.36, 0.84 * s, 0.78 * s],
        [4.49, 0.62 * s, 0.61 * s],
      ],
      n,
      tint(c, 1.08),
      detail > 1,
    );
    if (detail > 1) {
      for (const y of [2.31, 3.56, 3.64, 3.744]) {
        const r = y < 2.5 ? 0.68 : 0.65;
        lathe(
          out,
          'relief',
          u,
          z,
          [
            [y - 0.028, r * s, r * 0.96 * s],
            [y + 0.025, (r + 0.072) * s, (r + 0.032) * s],
            [y + 0.062, r * s, r * 0.96 * s],
          ],
          detail === 3 ? 16 : 8,
          tint(c, 0.91),
        );
      }
      const F = line(u, z - 0.635 * s, -1, 0);
      fbox(out, 'relief', F, -0.655 * s, 0.655 * s, 0.95, 0.974, 0.009, 0.014, tint(c, 0.73));
    }
  }
  box(
    out,
    'stone',
    u - 0.75 * s,
    u + 0.75 * s,
    z - 0.69 * s,
    z + 0.69 * s,
    4.43,
    4.63,
    tint(c, 1.03),
  );
  if (detail > 0)
    box(
      out,
      'carve',
      u - 0.96 * s,
      u + 0.96 * s,
      z - 0.81 * s,
      z + 0.81 * s,
      4.56,
      4.69,
      tint(c, 1.07),
      true,
    );
}

function colonnade(out, detail) {
  const rows = [0.2, 4.7, 9.17, 13.12],
    outer = detail === 0 ? [-6.89, 0, 6.89] : [-8.11, -4.71, -1.56, 1.56, 4.71, 8.11];
  for (const [i, z] of rows.entries()) {
    if (detail === 0 && i > 1) break;
    const columns = i === 0 ? [-7.81, -3.14, 3.14, 7.81] : outer;
    for (const u of columns) {
      if (detail === 1 && i >= 2 && Math.abs(u) > 7) continue;
      column(out, u, z, i === 0 ? Math.abs(u) < 4 : Math.abs(u) < 2, i === 0, detail);
    }
    box(
      out,
      'rock',
      -side,
      side,
      z - 0.51,
      z + 0.71,
      4.46,
      4.68,
      tint(i === 0 ? basalt : caveDark, i === 0 ? 1.14 : 1.1),
      true,
    );
  }
  if (detail === 0) return;
  for (const u of [-8.12, -3.14, 3.16, 8.11])
    box(out, 'rock', u - 0.13, u + 0.17, 0.1, rear - 0.35, 4.51, 4.67, tint(caveDark, 1.03), true);
}

// Raised carved outlines are built as inset stone volumes inside the two visible entrance panels.
function reliefShape(out, F, points, offset, deep, color) {
  const front = earcut(points.flat());
  for (let j = 0; j < front.length; j += 3) {
    const [a, b, c] = front.slice(j, j + 3).map((i) => F.P(...points[i], offset + deep));
    tri(out, 'relief', a, b, c, color);
  }
  for (const [j, [a, b]] of points.entries()) {
    const [u, y] = points[(j + 1) % points.length];
    const lo = F.P(a, b, offset),
      hi = F.P(u, y, offset);
    quad4(
      out,
      'relief',
      hi,
      lo,
      F.P(a, b, offset + deep),
      F.P(u, y, offset + deep),
      tint(color, 0.84),
    );
  }
}

function stoneOval(out, F, u, y, w, h, base, depth, detail, color) {
  const n = detail === 3 ? 12 : 7;
  const ring = (r, d) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return F.P(u + w * r * Math.cos(a), y + h * r * Math.sin(a), base + d);
    });
  const large = ring(1, 0.021),
    small = ring(0.59, depth * 0.81),
    tip = F.P(u + 0.03 * w, y + 0.08 * h, base + depth);
  for (let k = 0; k < n; k++) {
    const j = (k + 1) % n;
    quad4(
      out,
      'relief',
      large[k],
      large[j],
      small[j],
      small[k],
      tint(color, 0.89 + 0.23 * noise(k)),
    );
    tri(out, 'relief', small[k], small[j], tip, color);
  }
}

function carving(out, F, u, balanced, detail) {
  const c = tint(sculpture, 0.89);
  const o = (x, y) => [u + x, y];
  fbox(out, 'rock', F, u - 1.38, u + 1.38, 0.21, 3.94, -0.17, 0.008, tint(basalt, 0.83));
  fbox(out, 'stone', F, u - 1.42, u + 1.42, 0.2, 0.39, 0.007, 0.15, stepStone);
  fbox(out, 'stone', F, u - 1.44, u + 1.44, 3.73, 3.96, 0.003, 0.105, tint(stepStone, 0.86));
  stoneOval(out, F, u, 2.99, 0.51, 0.61, 0.024, 0.12, detail, tint(c, 0.85));
  stoneOval(out, F, u, 2.96, 0.32, 0.4, 0.11, 0.195, detail, tint(c, 1.05));
  stoneOval(out, F, u, 3.3, 0.31, 0.22, 0.102, 0.18, detail, tint(c, 0.92));
  reliefShape(
    out,
    F,
    [o(-0.38, 2.62), o(-0.55, 2.29), o(-0.29, 1.7), o(0.34, 1.66), o(0.6, 2.3), o(0.27, 2.62)],
    0.03,
    0.13,
    c,
  );
  if (balanced) {
    stoneOval(out, F, u - 0.51, 1.24, 0.67, 0.26, 0.049, 0.194, detail, c);
    stoneOval(out, F, u + 0.54, 1.22, 0.69, 0.29, 0.052, 0.19, detail, c);
    reliefShape(
      out,
      F,
      [o(-0.57, 2.2), o(-0.72, 1.72), o(-0.54, 1.65), o(-0.17, 2.02), o(-0.26, 2.2)],
      0.039,
      0.128,
      c,
    );
    reliefShape(
      out,
      F,
      [o(0.57, 2.2), o(0.29, 1.93), o(0.67, 1.53), o(0.79, 1.67), o(0.67, 2.29)],
      0.039,
      0.119,
      c,
    );
  } else {
    for (const p of [
      [
        o(-0.36, 2.62),
        o(-0.96, 2.52),
        o(-1.02, 2.83),
        o(-1.14, 2.86),
        o(-1.17, 2.19),
        o(-0.72, 2.19),
        o(-0.31, 2.32),
      ],
      [o(0.3, 2.64), o(0.95, 2.79), o(1.16, 3.21), o(1.04, 3.27), o(0.84, 2.94), o(0.32, 2.85)],
      [
        o(-0.3, 1.81),
        o(-0.62, 1.38),
        o(-0.67, 0.86),
        o(-0.46, 0.81),
        o(-0.41, 1.26),
        o(0.09, 1.74),
      ],
      [
        o(0.06, 1.84),
        o(0.79, 1.45),
        o(0.99, 1.88),
        o(1.11, 1.9),
        o(1.02, 1.42),
        o(0.71, 1.17),
        o(0.08, 1.47),
      ],
    ])
      reliefShape(out, F, p, 0.036, 0.12, c);
  }
  if (detail === 3) {
    for (const s of [-1, 1]) {
      stoneOval(out, F, u + s * 0.79, 0.75, 0.22, 0.32, 0.018, 0.12, detail, tint(c, 0.86));
      for (let j = 0; j < 3; j++)
        stoneOval(
          out,
          F,
          u + s * (0.23 + j * 0.07),
          2.25 - j * 0.13,
          0.07,
          0.058,
          0.156,
          0.025,
          detail,
          tint(c, 1.07),
        );
    }
  }
}

function walls(out, detail) {
  for (const s of [-1, 1]) {
    const Pn = line(s * side, 4.9, 0, s);
    fbox(out, 'rock', Pn, -5.29, 9.98, 0.08, 4.69, -0.27, -0.011, tint(basalt, 0.81), false);
    fbox(out, 'stone', Pn, -4.73, 9.52, 0.11, 0.25, -0.016, 0.089, tint(stepStone, 0.85), false);
    if (detail < 2) continue;
    carving(out, Pn, -s * 3.31, s < 0, detail);
    if (detail === 3) carving(out, Pn, s * 3.4, s > 0, detail);
  }
  if (detail === 0) return;
  const back = line(0, rear - 0.34, -1, 0);
  fbox(out, 'stone', back, -6.8, 6.8, 0.1, 4.55, -0.126, 0.06, tint(basalt, 0.71));
  for (const u of [-6.45, -3.81, 3.81, 6.45]) {
    fbox(out, 'stone', back, u - 0.12, u + 0.12, 0.15, 4.6, 0.07, 0.28, tint(stepStone, 0.71));
  }
}

function build(out, detail) {
  grid(out, detail, false);
  grid(out, detail, true);
  section(out, detail);
  passage(out, detail);
  colonnade(out, detail);
  walls(out, detail);
}

export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export function buildMaster(out) {
  buildCloseup(out);
}
