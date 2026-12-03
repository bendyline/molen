import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  laterite: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  sandstone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.96 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.98 },
};
const stone = ['62564b', '5f574c', '756656', '4d4a3f', '66634e'].map(rgb);
const brick = ['95694e', 'a87858', '86634f', '865f4c'].map(rgb);
const sand = rgb('908270');
const earth = rgb('675c47');
const ochre = rgb('a28470');
const pigment = rgb('977866');
const joint = rgb('493f35');
const { east, south } = site.axes;
const tint = (c, d) => c.map((x) => Math.min(0.99, x * d));
const mix = (a, b, f) => a + (b - a) * f;
const rnd = (a, b) =>
  (((Math.imul(a + 137, 691221783) ^ Math.imul(b + 59, 1489576723)) >>> 0) % 8219) / 8218;
const xz = (x, z) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const ring = (x, z, w, l) =>
  [
    [x - w, z - l],
    [x - w, z + l],
    [x + w, z + l],
    [x + w, z - l],
  ].map((v) => xz(...v));
const edge = (r, i) => wallFace(r[i], r[(i + 1) % r.length]);
const F = (x, z, a, b) => wallFace(xz(x, z), xz(a, b));
const face = (x, z, w, l, i) => edge(ring(x, z, w, l), i);

const { first, spacing, values } = site.groundGrid;
function grade(x, z) {
  const a = (x - first) / spacing,
    b = (z - first) / spacing;
  const i = Math.floor(a),
    j = Math.floor(b);
  return (
    mix(
      mix(values[j][i], values[j][i + 1], a - i),
      mix(values[j + 1][i], values[j + 1][i + 1], a - i),
      b - j,
    ) - site.terrainDatum
  );
}
function slab(out, slot, x, z, w, l, y, h, c) {
  extrude(withFootprintCaps(out), slot, ring(x, z, w, l), y, y + h, c);
}
function course(out, slot, f, a, b, y, h, depth, c) {
  fbox(out, slot, f, a, b, y, y + h, -depth * 0.49, depth * 0.51, c);
}
function wall(out, slot, f, a, b, y, t, depth, level, seed) {
  const p = slot === 'brick' ? brick : stone;
  fbox(out, slot, f, a, b, y, t, -depth, 0, level < 2 ? p[seed % p.length] : joint);
  if (level < 2) return;
  const n = Math.max(
    1,
    Math.round(
      (b - a) / (slot === 'brick' ? (level === 3 ? 0.54 : 0.88) : level === 3 ? 0.79 : 1.4),
    ),
  );
  const courses = Math.max(
    1,
    Math.round(
      (t - y) / (slot === 'brick' ? (level === 3 ? 0.24 : 0.38) : level === 3 ? 0.53 : 0.91),
    ),
  );
  for (let j = 0; j < courses; j++) {
    const offset = j % 2 === 1 ? 0.48 : 0;
    const bot = mix(y, t, j / courses) + 0.014,
      top = mix(y, t, (j + 1) / courses) - 0.014;
    for (let i = 0; i <= n; i++) {
      const lo = Math.max(a, mix(a, b, (i - offset) / n)) + 0.021,
        hi = Math.min(b, mix(a, b, (i + 1 - offset) / n)) - 0.021;
      if (hi - lo < 0.09 || top - bot < 0.04) continue;
      const roll = rnd(seed + i, j),
        c = tint(p[(seed + i + j * 3) % p.length], 0.87 + roll * 0.27);
      const z = 0.025 + roll * 0.044;
      const bevel = Math.min(0.04, (hi - lo) * 0.14, (top - bot) * 0.16);
      const front = [
        f.P(lo + bevel, bot + bevel, z),
        f.P(hi - bevel, bot + bevel, z),
        f.P(hi - bevel, top - bevel, z),
        f.P(lo + bevel, top - bevel, z),
      ];
      quad4(out, slot, ...front, c);
      if (level === 2) continue;
      const back = [f.P(lo, bot, 0), f.P(hi, bot, 0), f.P(hi, top, 0), f.P(lo, top, 0)];
      for (let k = 0; k < 4; k++) {
        const m = (k + 1) % 4;
        quad4(out, slot, back[k], back[m], front[m], front[k], tint(c, 0.8 + 0.041 * k));
      }
    }
  }
}

function jamb(out, f, x, y, h, level, size = 1) {
  const w = 0.19 * size;
  fbox(out, 'sandstone', f, x - w, x + w, y, y + h, -0.075, 0.32 * size, tint(sand, 0.81));
  if (level === 0) return;
  const heights = level === 1 ? [0.1, 0.89] : [0.08, 0.14, 0.27, 0.48, 0.69, 0.83, 0.9, 0.96];
  for (const k of heights) {
    const t = y + k * h;
    course(
      out,
      'sandstone',
      f,
      x - w - 0.036 * size,
      x + w + 0.036 * size,
      t,
      0.058 * size,
      0.65 * size,
      tint(sand, 0.86 + 0.14 * k),
    );
  }
}
function portal(out, f, w, y, h, level, blind = false, size = 1) {
  const mid = f.length / 2;
  if (blind) fbox(out, 'laterite', f, mid - w, mid + w, y, y + h, -0.009, 0.17, tint(joint, 0.83));
  for (const k of [-1, 1]) jamb(out, f, mid + k * (w + 0.15 * size), y, h, level, size);
  const width = w + 0.44 * size;
  course(
    out,
    'sandstone',
    f,
    mid - width,
    mid + width,
    y + h,
    0.47 * size,
    0.73 * size,
    tint(sand, 0.96),
  );
  if (level < 2) return;
  const top = y + h;
  for (const k of [0.045, 0.371]) {
    course(
      out,
      'sandstone',
      f,
      mid - width - 0.054 * size,
      mid + width + 0.054 * size,
      top + k * size,
      0.052 * size,
      0.8 * size,
      tint(sand, 0.86),
    );
  }
  for (let i = 0; i < (level === 3 ? 13 : 7); i++) {
    const n = level === 3 ? 13 : 7;
    const x = mid + 1.77 * w * ((i + 0.5) / n - 0.5);
    const m = top + 0.23 * size;
    const A = f.P(x - 0.069 * size, m, 0.379 * size),
      B = f.P(x, m - 0.068 * size, 0.399 * size),
      C = f.P(x + 0.07 * size, m, 0.38 * size),
      D = f.P(x, m + 0.082 * size, 0.43 * size);
    tri(out, 'sandstone', A, B, D, tint(sand, 0.81 + 0.14 * rnd(i, 74)));
    tri(out, 'sandstone', B, C, D, tint(sand, 0.86 + 0.103 * rnd(i, 32)));
  }
}

function step(out, f, mid, width, y, h, reach, level) {
  const n = [1, 3, 4, 6][level];
  for (let i = 0; i < n; i++) {
    const top = mix(y + h, y + 0.045, i / n);
    fbox(
      out,
      'plinth',
      f,
      mid - width + 0.038 * i,
      mid + width - 0.037 * i,
      y - 0.19,
      top,
      (reach * i) / n - 0.024,
      (reach * (i + 1)) / n,
      tint(earth, 0.86 + 0.019 * i),
    );
  }
}

function trapezoid(out, f, u0, u1, l0, l1, y0, y1, c, depth = 0.57) {
  const s = (a, h, d) => f.P(a, h, d);
  const a = s(u0, y0, 0.13),
    b = s(u1, y0, 0.13),
    c1 = s(l1, y1, 0.13),
    d = s(l0, y1, 0.13);
  const e = s(u0, y0, -depth),
    g = s(u1, y0, -depth),
    h = s(l1, y1, -depth),
    i = s(l0, y1, -depth);
  quad4(out, 'sandstone', a, b, c1, d, c);
  quad4(out, 'sandstone', g, e, i, h, tint(c, 0.81));
  quad4(out, 'sandstone', e, a, d, i, tint(c, 0.81));
  quad4(out, 'sandstone', b, g, h, c1, tint(c, 0.87));
  quad4(out, 'sandstone', d, c1, h, i, tint(c, 0.96));
  quad4(out, 'sandstone', e, g, b, a, tint(c, 0.79));
}

function fascia(out, f, points, radius, depth, color) {
  for (let k = 1; k < points.length; k++) {
    const [x, y] = points[k - 1],
      [u, v] = points[k];
    const d = Math.hypot(u - x, v - y);
    const a = (-(v - y) * radius) / d,
      b = ((u - x) * radius) / d;
    const A = f.P(x - a, y - b, depth),
      B = f.P(u - a, v - b, depth),
      C = f.P(u + a, v + b, depth),
      D = f.P(x + a, y + b, depth);
    quad4(out, 'sandstone', A, B, C, D, color);
    const E = f.P(x - a, y - b, depth - 0.13),
      G = f.P(u - a, v - b, depth - 0.13),
      H = f.P(u + a, v + b, depth - 0.13),
      I = f.P(x + a, y + b, depth - 0.13);
    quad4(out, 'sandstone', E, G, B, A, tint(color, 0.87));
    quad4(out, 'sandstone', D, C, H, I, tint(color, 0.96));
  }
}

const pediment = [
  [0, 2.53, []],
  [0.29, 2.37, []],
  [
    0.47,
    2.06,
    [
      [-1.52, -1.26],
      [1.19, 1.46],
    ],
  ],
  [0.79, 1.78, []],
  [
    0.99,
    1.61,
    [
      [-0.91, -0.67],
      [0.68, 0.92],
    ],
  ],
  [1.28, 1.36, []],
  [1.62, 0.99, [[-0.13, 0.13]]],
  [1.92, 0.78, []],
  [2.28, 0.55, []],
  [2.56, 0.39, []],
  [2.81, 0.16, []],
];
function upperGable(out, f, mid, y, level, scale) {
  const rows = level === 0 ? [pediment[0], pediment[4], pediment[7], pediment.at(-1)] : pediment;
  for (let j = 1; j < rows.length; j++) {
    const [b, l, openings] = rows[j - 1],
      [t, w] = rows[j];
    const slots = level === 0 ? [] : openings;
    const left = [-l, ...slots.flat(), l],
      right = [-w, ...slots.flat(), w];
    for (let i = 0; i < left.length; i += 2) {
      const color = tint(i % 3 === 0 ? ochre : pigment, 0.83 + 0.19 * rnd(i + 7, j));
      trapezoid(
        out,
        f,
        mid + left[i] * scale,
        mid + left[i + 1] * scale,
        mid + right[i] * scale,
        mid + right[i + 1] * scale,
        y + (b - 0.021) * scale,
        y + t * scale,
        color,
        0.66 * scale,
      );
    }
  }
  const ribs = [
    [0.015, 2.4],
    [0.54, 1.89],
    [1.19, 1.1],
    [1.78, 0.46],
    [2.36, 0.24],
    [2.78, 0.49],
    [3.03, 0.98],
    [2.91, 1.26],
    [2.67, 1.13],
    [2.7, 0.91],
  ];
  for (const k of [-1, 1]) {
    const rind = level === 0 ? [ribs[0], ribs[3], ribs[5], ribs[7]] : ribs;
    const curve = rind.map(([u, v]) => [mid + k * u * scale, y + v * scale]);
    fascia(out, f, curve, 0.176 * scale, 0.253 * scale, tint(ochre, 0.9));
    if (level < 2) continue;
    for (const [d, o] of [
      [0.22, 0.09],
      [0.29, 0.15],
      [0.33, 0.19],
    ]) {
      fascia(
        out,
        f,
        curve.map(([a, b]) => [a, b - o * scale]),
        0.026 * scale,
        d * scale,
        tint(sand, 0.92 + o * 0.29),
      );
    }
    const curls = level === 3 ? 13 : 8;
    const roll = Array.from({ length: curls }, (_, i) => {
      const t = i / (curls - 1),
        a = t * 1.67 * Math.PI,
        h = 0.29 - 0.18 * t;
      return [mid + k * (2.82 + h * Math.cos(a)) * scale, y + (1.08 + h * Math.sin(a)) * scale];
    });
    fascia(out, f, roll, 0.044 * scale, 0.318 * scale, tint(ochre, 1.08));
  }
  if (level < 2) return;
  // Shallow relief fields on the face leave the timber sockets open.
  for (let i = 0; i < (level === 3 ? 17 : 8); i++) {
    const n = level === 3 ? 17 : 8;
    const t = (i + 0.51) / n;
    const u = mid + (t - 0.5) * 2.19 * scale,
      h = y + (0.21 + 0.071 * rnd(i, 5)) * scale;
    const c = tint(ochre, 0.86 + 0.16 * rnd(i, 17));
    const a = f.P(u - 0.061 * scale, h, 0.145),
      b = f.P(u, h - 0.052 * scale, 0.17),
      c1 = f.P(u + 0.071 * scale, h, 0.187),
      e = f.P(u, h + 0.07 * scale, 0.181);
    tri(out, 'sandstone', a, b, e, c);
    tri(out, 'sandstone', b, c1, e, tint(c, 0.89));
  }
}

function architrave(out, f, y, level) {
  const m = f.length / 2;
  portal(out, f, 0.86, y, 2.39, level, false, 1.13);
  fbox(out, 'sandstone', f, m - 1.49, m + 1.49, y + 2.87, y + 3.29, -0.38, 0.11, tint(ochre, 0.83));
  for (const [add, h, d] of [
    [0.065, 0.17, 0.81],
    [0.24, 0.091, 0.73],
    [0.34, 0.104, 0.77],
  ]) {
    course(
      out,
      'sandstone',
      f,
      m - 1.57,
      m + 1.57,
      y + 2.84 + add,
      h,
      d,
      tint(ochre, 0.91 + add * 0.1),
    );
  }
}

function westGate(out, level, x) {
  const y = grade(x, 0);
  slab(out, 'plinth', x, 0, 3.2, 2.26, y - 0.56, 0.73, earth);
  const front = F(x - 2.98, -1.92, x - 2.98, 1.92);
  const m = front.length / 2;
  step(out, front, m, 1.73, y - 0.05, 0.28, 1.02, level);
  for (const [k, side] of [-1, 1].entries()) {
    const z = 1.63 * side;
    slab(out, 'laterite', x + 0.17, z, 2.99, 0.49, y + 0.16, 2.83, tint(stone[k], 0.9));
    for (const q of [-1, 1]) {
      const S = F(x + q * 2.18, z - 0.47, x + q * 2.18, z + 0.47);
      wall(
        out,
        'sandstone',
        S,
        0.04,
        0.9,
        y + 0.12,
        y + 2.78,
        0.65,
        level,
        41 + k * 2 + Number(q === 1),
      );
    }
  }
  architrave(out, front, y + 0.11, level);
  upperGable(out, front, m, y + 3.32, level, 0.95);
  const back = F(x + 2.12, -2.03, x + 2.12, 2.03);
  const M = back.length * 0.5;
  for (const k of [-1, 1]) {
    const center = M + k * 1.37;
    wall(
      out,
      'laterite',
      back,
      center - 0.47,
      center + 0.47,
      y + 0.17,
      y + 2.82,
      1.07,
      level,
      37 + Number(k === 1),
    );
  }
  portal(out, back, 0.83, y + 0.18, 2.23, level, false, 0.87);
  if (level > 0) upperGable(out, back, M, y + 2.8, level === 3 ? 2 : 1, 0.59);
  for (const k of [-1, 1]) {
    const G = F(x - 1.79, k < 0 ? -8.2 : 1.97, x - 1.79, k < 0 ? -1.97 : 8.2);
    const mid = G.length / 2;
    for (const p of [0.48, mid, G.length - 0.41]) {
      fbox(
        out,
        'plinth',
        G,
        p - 0.35,
        p + 0.35,
        y - 0.28,
        y + 0.26,
        -0.77,
        0.15,
        tint(earth, 0.89),
      );
      fbox(
        out,
        'sandstone',
        G,
        p - 0.2,
        p + 0.2,
        y + 0.21,
        y + 2.43,
        -0.59,
        0.02,
        tint(sand, 0.71 + 0.13 * rnd(p === mid ? 1 : 7, k)),
      );
    }
    course(out, 'sandstone', G, 0.22, G.length - 0.18, y + 2.4, 0.41, 0.79, tint(pigment, 0.92));
    if (level > 0)
      course(out, 'sandstone', G, 0.15, G.length - 0.12, y + 2.82, 0.123, 0.93, tint(ochre, 0.88));
  }
}

function eastGate(out, level, x) {
  const y = grade(x, 0);
  slab(out, 'plinth', x, 0, 2.78, 2.14, y - 0.52, 0.71, tint(earth, 0.93));
  const F0 = F(x - 1.05, -1.94, x - 1.05, 1.94),
    m = F0.length / 2;
  for (const k of [-1, 1]) {
    const u = m + k * 1.34;
    wall(
      out,
      'laterite',
      F0,
      u - 0.44,
      u + 0.44,
      y + 0.17,
      y + (k === 1 ? 2.58 : 2.37),
      1.31,
      level,
      24 + Number(k === 1),
    );
    jamb(out, F0, u - 0.067 * k, y + 0.15, 2.09, level, 0.77);
  }
  portal(out, F0, 0.78, y + 0.17, 2.04, level, false, 0.78);
  if (level > 0) upperGable(out, F0, m, y + 2.59, level === 3 ? 2 : 1, 0.54);
  for (const k of [-1, 1]) {
    const z = k * 3.9;
    slab(out, 'laterite', x + 0.09, z, 1.23, 1.79, y - 0.25, 0.89, tint(earth, 0.91));
  }
}

function ruinChamber(out, x, z, w, l, heights, level, seed, { rear = false, lintel = false } = {}) {
  const y = grade(x, z);
  const base = y + 0.4;
  slab(out, 'plinth', x, z, w + 0.19, l + 0.15, y - 0.42, 0.86, tint(earth, 0.97));
  const p = ring(x, z, w, l);
  for (let i = 0; i < 4; i++) {
    const f = edge(p, i),
      H = heights[i],
      m = f.length / 2;
    if (i === 0 || (i === 2 && rear)) {
      const h = i === 0 ? H : H * 0.92;
      const d = rear ? 0.76 : 0.58;
      wall(out, 'brick', f, 0.019, m - d, base, base + h, 0.58, level, seed + i);
      wall(
        out,
        'brick',
        f,
        m + d,
        f.length - 0.021,
        base,
        base + h * 0.72,
        0.51,
        level,
        seed + i + 1,
      );
      if (lintel && level > 0 && h > 1.9)
        portal(out, f, d - 0.034, base, Math.min(1.88, H - 0.44), level, false, 0.83);
    } else {
      wall(
        out,
        'brick',
        f,
        0.023,
        f.length - 0.029,
        base,
        base + H - 0.27,
        0.69,
        level,
        seed + i * 3,
      );
      if (level === 0) continue;
      wall(
        out,
        'brick',
        f,
        f.length * (i % 2 === 0 ? 0.19 : 0.31),
        f.length * 0.8,
        base + H - 0.28,
        base + H + 0.07,
        0.52,
        level,
        seed + i * 17,
      );
      if (level >= 2 && H > 1.7)
        portal(out, f, 0.48, base + 0.059, Math.min(H - 0.46, 1.42), level, true, 0.59);
    }
    if (level < 2) continue;
    const n = level === 3 ? 7 : 4;
    for (let j = 0; j < n; j++) {
      const q = rnd(seed + i, j),
        a = (f.length * (j + 0.08)) / n,
        b = (f.length * (j + 0.87)) / n;
      if (q < 0.38 || ((i === 0 || (i === 2 && rear)) && a < m + 0.79 && b > m - 0.79)) continue;
      const top = i === 0 || (i === 2 && rear) ? (j < n / 2 ? H : H * 0.72) : H - 0.27;
      fbox(
        out,
        'brick',
        f,
        a,
        b,
        base + top - 0.18,
        base + top + q * 0.17,
        -0.47 - q * 0.12,
        -0.042,
        tint(brick[(i + j + seed) % brick.length], 0.79 + q * 0.25),
      );
    }
  }
}

function enclosure(out, level) {
  const [w, e, n, s] = site.inner;
  const p = ring((w + e) / 2, 0, (e - w) / 2, (s - n) / 2);
  for (let j = 0; j < 4; j++) {
    const f = edge(p, j),
      m = f.length * 0.5;
    const N =
      level === 0
        ? 1
        : level === 1
          ? 5
          : Math.max(3, Math.round(f.length / (level === 3 ? 1.85 : 3.9)));
    for (let i = 0; i < N; i++) {
      const a = (f.length * i) / N,
        b = (f.length * (i + 1)) / N;
      const sections =
        j % 2 === 0
          ? [
              [a, Math.min(b, m - 2.15)],
              [Math.max(a, m + 2.15), b],
            ]
          : [[a, b]];
      for (const [u, v] of sections) {
        if (v - u < 0.45) continue;
        const q = f.P((u + v) / 2, 0, -0.42),
          x = east[0] * q[0] + east[1] * q[2],
          z = south[0] * q[0] + south[1] * q[2];
        const y = grade(x, z) - 0.31,
          r = rnd(i, j),
          h = 0.75 + 0.49 * r;
        fbox(
          out,
          'laterite',
          f,
          u + 0.025,
          v - 0.027,
          y,
          y + h,
          -0.71,
          0.049,
          tint(stone[(i + j) % stone.length], 0.88 + r * 0.15),
        );
        if (level > 0)
          fbox(
            out,
            'sandstone',
            f,
            u + 0.068,
            v - 0.072,
            y + h - 0.052,
            y + h + 0.073,
            -0.79,
            0.073,
            tint(earth, 0.84 + r * 0.15),
          );
      }
    }
  }
}

function rubble(out, level) {
  const zones = [
    [-7.6, -4.4, 5.5, 3.7],
    [-13.6, 4.0, 3.6, 5.9],
    [8.61, -6.04, 6.6, 3.75],
    [-2.38, 4.1, 8.81, 2.65],
    [-19.3, 9.68, 5.1, 2.96],
  ];
  for (const [j, [x, z, s, t]] of zones.entries()) {
    for (let i = 0; i < [0, 4, 19, 38][level]; i++) {
      const u = x + (rnd(j + 8, i) - 0.5) * s,
        v = z + (rnd(j + 2, i) - 0.5) * t,
        y = grade(u, v) - 0.065;
      const h = 0.14 + rnd(i + 6, j) * 0.47,
        w = 0.14 + rnd(i, j) * 0.57,
        l = 0.18 + rnd(i, j + 59) * 0.43;
      const A = ring(u, v, w, l),
        B = ring(u + 0.18 * h, v - 0.21 * h, w * 0.8, l * 0.82),
        c = tint(i % 3 === 0 ? brick[3] : stone[i % stone.length], 0.83 + rnd(i, j) * 0.24);
      const top = B.map(([q, r], k) => [q, y + h * (0.77 + 0.23 * rnd(i + k, j)), r]);
      for (let k = 0; k < 4; k++) {
        const a = [A[k][0], y, A[k][1]],
          g = (k + 1) % 4,
          b = [A[g][0], y, A[g][1]];
        tri(out, 'plinth', a, b, top[g], c);
        tri(out, 'plinth', a, top[g], top[k], c);
      }
      tri(out, 'plinth', top[0], top[1], top[2], c);
      tri(out, 'plinth', top[0], top[2], top[3], c);
    }
  }
}

function build(out, level) {
  enclosure(out, level);
  westGate(out, level, site.inner[0]);
  eastGate(out, level, site.inner[1]);
  const y = grade(0, 0);
  slab(out, 'plinth', -0.43, 0, 5.47, 3.27, y - 0.61, 0.96, tint(earth, 0.91));
  ruinChamber(out, -2.52, 0, 2.28, 2.32, [2.91, 2.47, 2.77, 2.24], level, 31, {
    rear: true,
    lintel: true,
  });
  ruinChamber(out, 1.8, 0, 2.04, 2.72, [2.85, 3.31, 3.87, 3.44], level, 87, { lintel: true });
  for (const [
    i,
    {
      center: [x, z],
      w,
      l,
      h,
    },
  ] of site.shrines.entries())
    ruinChamber(out, x, z, w, l, h, level, 71 + 31 * i, { lintel: i === 1 || i === 2 });
  rubble(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
