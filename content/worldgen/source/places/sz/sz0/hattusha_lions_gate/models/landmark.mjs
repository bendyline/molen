import { createRequire } from 'node:module';
import {
  facade,
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.98 },
  mortar: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  relief: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  shadow: { slot: 'door', graph: 'stone_limestone_raw', roughness: 0.97 },
  pedestal: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
};
const { axis, front, grades, nativePlans, plan } = controls;
const tau = 2 * Math.PI;
const slab = rgb('9e9281'),
  gray = rgb('8e8578'),
  joint = rgb('5e554a');
const pale = rgb('c4b8a6'),
  weathered = rgb('a59785'),
  dark = rgb('6a6052');
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, t) => c.map((v) => v * t);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const local = (u, v) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const Aligned = (u, v) => facade(local(u, v), axis);
const jitter = (n, m) =>
  0.55 * Math.sin(n * 4.631 + m * 15.151) + 0.45 * Math.cos(n * 8.217 + m * 7.611);

function grade([x, z]) {
  const i = Math.floor(x + 35),
    j = Math.floor(z + 35),
    u = x + 35 - i,
    v = z + 35 - j;
  return mix(
    mix(grades[j][i], grades[j][i + 1], u),
    mix(grades[j + 1][i], grades[j + 1][i + 1], u),
    v,
  );
}
function height(u, v, side) {
  const stony = 4.64 - 0.196 * Math.abs(u) - 0.126 * Math.abs(v);
  return Math.max(1.08, stony + 0.115 * Math.sin(u * 1.99 + side));
}

function laidStone(out, F, x, y, w, h, depth, seed, c, detail, slot = 'stone') {
  const chamfer = 0.21 * w,
    notch = 0.23 * h;
  const profile = [
    [-w * 0.5 + chamfer, -h * 0.5],
    [w * 0.5 - chamfer, -h * 0.5],
    [w * 0.5, -h * 0.5 + notch],
    [w * 0.5, h * 0.5 - notch],
    [w * 0.5 - chamfer, h * 0.5],
    [-w * 0.5 + chamfer, h * 0.5],
    [-w * 0.5, h * 0.5 - notch],
    [-w * 0.5, -h * 0.5 + notch],
  ];
  const projected = profile.map(([u, v], i) => [
    x + u + 0.068 * w * jitter(seed, i),
    y + v + 0.104 * h * jitter(seed, i + 7.2),
  ]);
  const edges = projected.map(([u, v]) => F.P(u, v, depth * 0.27));
  const bevel = projected.map(([u, v], i) =>
    F.P(mix(x, u, 0.785), mix(y, v, 0.783), depth * (0.88 + 0.18 * jitter(seed, i + 1.4))),
  );
  for (let i = 0; i < edges.length; i++) {
    const j = (i + 1) % edges.length;
    quad4(
      out,
      slot,
      edges[i],
      edges[j],
      bevel[j],
      bevel[i],
      tint(c, 0.965 + 0.1 * jitter(seed, i + 0.2)),
    );
  }
  if (detail > 1) {
    const center = F.P(
      x + 0.066 * w * jitter(seed, 0.65),
      y + 0.097 * h * jitter(seed, 3),
      depth * 1.13,
    );
    for (let i = 0; i < bevel.length; i++)
      tri(
        out,
        slot,
        center,
        bevel[i],
        bevel[(i + 1) % bevel.length],
        tint(c, 0.98 + 0.04 * jitter(seed, 6.8 + i)),
      );
  } else fan(out, slot, bevel, c);
}

function bank(out, input, level, side) {
  const aligned = outwardRing(input);
  const world = aligned.map(([u, v]) => local(u, v));
  const elevations = aligned.map(([u, v], i) => grade(world[i]) + height(u, v, side));
  for (let index = 0; index < world.length; index++) {
    const [a, b] = [world[index], world[(index + 1) % world.length]],
      F = wallFace(a, b);
    const top = (f) => mix(elevations[index], elevations[(index + 1) % elevations.length], f);
    const bottom = (f) => grade(a.map((r, i) => mix(r, b[i], f)));
    const count = level === 0 ? 1 : Math.ceil(F.length / [1, 2.96, 1.53, 1.26][level]);
    for (let i = 0; i < count; i++) {
      const f = i / count,
        g = (i + 1) / count,
        aa = F.length * f,
        bb = F.length * g;
      quad4(
        out,
        'mortar',
        F.P(aa, bottom(f) - 0.29, -0.035),
        F.P(bb, bottom(g) - 0.29, -0.035),
        F.P(bb, top(g), -0.035),
        F.P(aa, top(f), -0.035),
        tint(gray, 0.87 + 0.095 * jitter(side + index, i)),
      );
    }
    if (level === 0) continue;
    const rows = level === 1 ? 2 : level === 2 ? 4 : 5;
    for (let r = 0; r < rows; r++) {
      const edge = [0];
      for (let i = 1; i < count; i++)
        edge.push(i / count + (0.22 / count) * jitter(r + side, index * 31 + i));
      edge.push(1);
      for (let i = 0; i < count; i++) {
        const t = (edge[i] + edge[i + 1]) * 0.5,
          w = (edge[i + 1] - edge[i]) * F.length,
          z = bottom(t),
          h = (top(t) - z) / rows;
        const shade = 0.96 + 0.182 * jitter(i * 9.21 + side, r * 3.9 + index);
        const seed = side * 217 + index * 27 + r * 39 + i * 17;
        laidStone(
          out,
          F,
          t * F.length,
          z + (r + 0.45) * h,
          w * (0.984 + 0.095 * jitter(seed, 1.2)),
          h * (0.97 + 0.13 * jitter(seed, 1.8)),
          0.148 + 0.18 * (0.5 + 0.5 * jitter(seed, 4.21)),
          seed,
          tint(slab, shade),
          level,
        );
      }
    }
    if (level > 1) {
      const amount = Math.max(1, Math.floor(F.length / (level === 2 ? 3.4 : 2.37)));
      const start = aligned[index],
        end = aligned[(index + 1) % aligned.length];
      for (let i = 0; i < amount; i++) {
        const f = (i + 0.55 + 0.23 * jitter(index * 7 + side, i)) / amount;
        const [u, v] = start.map((n, j) => mix(n, end[j], f));
        const nx = (end[1] - start[1]) / F.length,
          nz = (start[0] - end[0]) / F.length;
        const x = u + nx * 0.22,
          z = v + nz * 0.22;
        const size = 0.2 + 0.27 * (0.5 + 0.5 * jitter(index * 6 + i, side));
        const y = top(f) - 0.19,
          tilt = jitter(i, index + side);
        rise(
          out,
          'stone',
          [
            [x, y, z, size, 0.29],
            [x + 0.032 * tilt, y + 0.17, z - 0.025, 1.14 * size, 0.33],
            [x + 0.057 * tilt, y + 0.26 + 0.053 * tilt, z - 0.051, size * 0.68, 0.19],
          ],
          level === 2 ? 5 : 7,
          tint(slab, 0.88 + 0.12 * jitter(i + 8, side + index)),
          0.103,
        );
      }
    }
  }
  const cap = earcut(aligned.flat());
  for (let i = 0; i < cap.length; i += 3) {
    const p = cap.slice(i, i + 3).map((j) => [world[j][0], elevations[j] - 0.014, world[j][1]]);
    const [a, b, c] = p;
    const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    const [A, B, C] = ny > 0 ? [a, b, c] : [a, c, b];
    if (level < 2) {
      tri(out, 'mortar', A, B, C, tint(gray, 0.91 + 0.08 * jitter(i, side)));
    } else {
      const hub = A.map((v, j) => (v + B[j] + C[j]) / 3);
      hub[1] -= 0.24 + 0.116 * jitter(i, side + 4);
      for (const [j, [p, q]] of [
        [A, B],
        [B, C],
        [C, A],
      ].entries())
        tri(out, 'mortar', p, q, hub, tint(gray, 0.91 + 0.095 * jitter(i + j, side + 2.18)));
    }
  }
}

function rise(out, slot, rows, sides, color, vary = 0.05) {
  const rings = rows.map(([u, y, v, rx, rz], row) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (tau * i) / sides;
      const r = 1 + vary * jitter(row, i);
      return W(u + r * rx * Math.sin(a), y, v + r * rz * Math.cos(a));
    }),
  );
  for (let r = 1; r < rings.length; r++)
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      quad4(
        out,
        slot,
        rings[r - 1][i],
        rings[r - 1][j],
        rings[r][j],
        rings[r][i],
        tint(color, 0.976 + 0.046 * jitter(i, r * 2.91)),
      );
    }
  fan(out, slot, rings.at(-1), color);
  fan(out, slot, rings[0].slice().reverse(), tint(color, 0.88));
}

function roundedRock(out, slot, c, r, color, level, rough) {
  const [x, y, z] = c,
    [rx, ry, rz] = r;
  const rows = level <= 1 ? 3 : level === 2 ? 7 : 9,
    sides = [7, 9, 14, 18][level];
  const ring = Array.from({ length: rows }, (_, i) => {
    const phi = Math.PI * (i / (rows - 1) - 0.5) * 0.969;
    return [x, y + ry * Math.sin(phi), z, rx * Math.cos(phi), rz * Math.cos(phi)];
  });
  rise(out, slot, ring, sides, color, rough);
}

function pillars(out, level, gate) {
  const { u, v, base, crest, half, restored } = gate,
    s = restored ? -1 : 1;
  const rubble = tint(slab, restored ? 1.05 : 0.93);
  rise(
    out,
    'pedestal',
    [
      [u, base - 0.16, v - 0.11, half * 0.94, 0.6],
      [u, base + 0.03, v - 0.07, half * 1.05, 0.7],
      [u - 0.06 * s, base + 0.32, v + 0.02, half * 0.95, 0.66],
      [u - 0.07 * s, base + 0.45, v - 0.08, half * 0.83, 0.53],
    ],
    level === 0 ? 6 : 10,
    rubble,
    0.052,
  );
  rise(
    out,
    'stone',
    [
      [u, base + 0.3, v - 0.4, half * 0.89, 1.05],
      [u + 0.01 * s, base + 0.71, v - 0.36, half * 0.98, 1.02],
      [u + 0.05 * s, base + 1.44, v - 0.33, half * 1.07, 0.94],
      [u - 0.12 * s, base + 2.75, v - 0.29, half * 0.99, 0.9],
      [u - 0.29 * s, crest - 0.45, v - 0.16, half * 0.92, 0.79],
      [u - 0.35 * s, crest - 0.15, v - 0.11, half * 0.78, 0.7],
      [u - 0.44 * s, crest, v - 0.21, half * 0.5, 0.48],
    ],
    level === 0 ? 6 : level === 1 ? 8 : 12,
    rubble,
    0.079,
  );
}

function lion(out, level, gate) {
  const { u, v, base, restored } = gate;
  const s = restored ? -1 : 1,
    x = u + s * 0.038,
    y = base;
  const old = restored ? 1 : 0.94;
  const c = restored ? pale : weathered;
  const bodyStone = restored ? tint(slab, 1.01) : weathered;
  const R = (slot, c0, r, color, rough) => roundedRock(out, slot, c0, r, color, level, rough);
  const chest = [
    [x, y + 0.52, v + 0.18, 0.527, 0.281],
    [x + 0.018 * s, y + 0.83, v + 0.26, 0.557, 0.374],
    [x + 0.027 * s, y + 1.16, v + 0.375, 0.688, 0.414],
    [x + 0.044 * s, y + 1.67, v + 0.395, 0.692, 0.427],
    [x + 0.047 * s, y + 2.02, v + 0.435, 0.564, 0.371],
    [x + 0.061 * s, y + 2.34, v + 0.454, 0.414, 0.282],
  ];
  rise(
    out,
    'relief',
    chest,
    level === 0 ? 8 : level === 1 ? 11 : 16,
    tint(bodyStone, old * 0.96),
    restored ? 0.034 : 0.064,
  );
  if (level > 0)
    for (const t of [-1, 1]) {
      const q = x + t * 0.227;
      rise(
        out,
        'relief',
        [
          [q, y + 0.44, v + 0.62, 0.194, 0.224],
          [q + 0.029, y + 0.53, v + 0.64, 0.182, 0.224],
          [q + 0.023, y + 1.08, v + 0.63, 0.144, 0.166],
        ],
        level === 0 ? 5 : 8,
        tint(bodyStone, 0.96),
        0.04,
      );
    }
  const hx = x + 0.047 * s,
    hy = y + (restored ? 2.6 : 2.537),
    hz = v + (restored ? 0.695 : 0.63);
  R('relief', [hx, hy, hz], [0.45 * old, 0.455 * old, 0.341], c, restored ? 0.032 : 0.071);
  const muzzle = restored ? 0.249 : 0.229;
  const mouthZ = hz + 0.318;
  R(
    'relief',
    [hx - 0.013 * s, hy - 0.076, hz + 0.274],
    [muzzle, 0.224, 0.19],
    tint(c, restored ? 1.022 : 0.964),
    0.06,
  );
  if (level > 0) {
    R(
      'shadow',
      [hx, hy - 0.136, mouthZ + 0.127],
      [muzzle * 0.78, 0.112, 0.027],
      tint(dark, restored ? 0.88 : 0.91),
      0.036,
    );
    R(
      'relief',
      [hx + 0.018 * s, hy - 0.227, mouthZ + 0.1],
      [muzzle * 0.74, 0.074, 0.066],
      tint(c, 1.008),
      0.043,
    );
  }
  R(
    'relief',
    [hx - 0.008 * s, hy + 0.083, hz + 0.361],
    [0.173 * old, 0.092, 0.112],
    tint(c, restored ? 0.973 : 0.92),
    0.053,
  );
  for (const t of [-1, 1]) {
    R(
      'relief',
      [hx + t * 0.344 * old, hy + 0.266 * old, hz - 0.036],
      [0.148, 0.138, 0.136],
      tint(c, 0.985),
      restored ? 0.025 : 0.081,
    );
    if (level === 0) continue;
    R(
      'relief',
      [hx + t * 0.187, hy + 0.159, hz + 0.239],
      [0.116, 0.061, 0.101],
      tint(c, 1.014),
      0.041,
    );
    R(
      'shadow',
      [hx + t * 0.157, hy + 0.137, hz + 0.331],
      [0.058 * old, 0.037, 0.021],
      tint(dark, restored ? 1 : 0.9),
      0.034,
    );
    if (level > 1) {
      R(
        'shadow',
        [hx + t * 0.052, hy + 0.046, hz + 0.464],
        [0.045, 0.024, 0.012],
        tint(dark, 0.94),
        0.036,
      );
      R(
        'relief',
        [hx + t * 0.115, hy - 0.19, mouthZ + 0.105],
        [0.035, 0.061, 0.02],
        tint(c, 1.036),
        0.031,
      );
    }
  }
}

function rearStubs(out, level) {
  for (const [side, { u, v, base, crest }] of plan.rear.entries()) {
    const s = side === 0 ? -1 : 1;
    rise(
      out,
      'stone',
      [
        [u, base - 0.15, v, 0.72, 0.69],
        [u + s * 0.06, base + 0.3, v - 0.04, 0.83, 0.72],
        [u + s * 0.14, crest - 0.44, v + 0.1, 0.731, 0.6],
        [u + s * 0.13, crest - 0.12, v + 0.03, 0.46, 0.405],
        [u + s * 0.17, crest, v + 0.09, 0.32, 0.281],
      ],
      level === 0 ? 5 : level === 1 ? 8 : 11,
      tint(slab, 0.92 + 0.07 * side),
      0.084,
    );
  }
}

function build(out, level) {
  for (const [i, ring] of nativePlans.entries()) bank(out, ring, level, i);
  for (const gate of plan.front) {
    pillars(out, level, gate);
    lion(out, level, gate);
  }
  rearStubs(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
