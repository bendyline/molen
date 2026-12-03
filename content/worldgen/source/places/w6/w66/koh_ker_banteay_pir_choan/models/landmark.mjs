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

const towerFloor = 0.98;
function stairs(out, f, mid, u, depth, y, top, level) {
  const n = level === 0 ? 1 : level === 1 ? 3 : 6;
  for (let i = 0; i < n; i++) {
    const h = mix(top, y + 0.12, i / n);
    fbox(
      out,
      'plinth',
      f,
      mid - u + 0.043 * i,
      mid + u - 0.034 * i,
      y - 0.21,
      h,
      (i * depth) / n,
      ((i + 1) * depth) / n + 0.014,
      tint(earth, 0.86 + i * 0.026),
    );
  }
}

function sanctuary(out, level) {
  slab(out, 'plinth', 0, 0, 8.78, 8.43, -0.87, 1.33, tint(earth, 0.87));
  slab(out, 'plinth', 0, 0, 8.41, 8.09, 0.46, 0.23, sand);
  slab(out, 'laterite', 0, 0, 7.57, 7.21, 0.69, towerFloor - 0.69, tint(earth, 0.9));
  const base = ring(0, 0, 6.34, 6.23);
  const west = edge(base, 0);
  stairs(out, west, west.length / 2, 2.16, 4.15, grade(-10.3, 0), towerFloor, level);
  const crown = [7.12, 7.92, 8.63, 8.17];
  for (let i = 0; i < 4; i++) {
    const f = edge(base, i);
    const m = f.length / 2;
    const top = crown[i];
    if (i === 0) {
      wall(out, 'laterite', f, 0.016, m - 1.18, towerFloor, top, 1.49, level, 31);
      wall(out, 'laterite', f, m + 1.18, f.length - 0.022, towerFloor, top - 0.97, 1.49, level, 29);
      wall(out, 'laterite', f, m - 1.18, m + 1.18, 4.29, 6.15, 1.39, level, 42);
      portal(out, f, 1.135, towerFloor, 2.84, level);
    } else {
      wall(
        out,
        'laterite',
        f,
        0.025,
        f.length - 0.021,
        towerFloor,
        top - 0.75,
        1.53,
        level,
        31 + i * 13,
      );
      wall(out, 'laterite', f, 0.85, f.length - 1.33, top - 0.75, top, 1.34, level, 35 + i * 7);
      if (level > 0) portal(out, f, 1.08, towerFloor, 2.55, level, true, 0.95);
    }
    if (level === 0) continue;
    const profiles = [
      [0.08, 0.17, 0.73],
      [0.29, 0.093, 0.89],
      [0.41, 0.16, 0.76],
      [0.61, 0.15, 0.56],
      [0.81, 0.084, 0.41],
    ];
    for (const [y, h, d] of profiles) {
      const lengths =
        i === 0
          ? [
              [0.034, m - 1.24],
              [m + 1.25, f.length - 0.044],
            ]
          : [[0.025, f.length - 0.024]];
      for (const [a, b] of lengths)
        course(out, 'sandstone', f, a, b, towerFloor + y, h, d, tint(sand, 0.78 + y * 0.18));
    }
    if (level >= 2) {
      for (const k of [-1, 1]) {
        const x = m + k * (i === 0 ? 3.52 : 3.11);
        course(
          out,
          'sandstone',
          f,
          x - 0.24,
          x + 0.24,
          1.74,
          Math.min(top - 2.3, 4.11),
          0.56,
          tint(sand, 0.81),
        );
      }
    }
  }
  // The remaining higher courses step into the roof cavity. The missing roof stays open.
  for (const [side, start, end, base, heights] of [
    [1, 2.45, 10.19, 7.79, [0.81, 0.71, 0.46]],
    [2, 2.63, 10.76, 8.45, [1.02, 0.81, 0.63, 0.49]],
    [3, 2.26, 10.87, 8.06, [0.96, 0.91, 0.65, 0.58]],
  ]) {
    let y = base;
    const f = edge(baseRing(), side);
    const levels = level === 0 ? 1 : heights.length;
    for (let j = 0; j < levels; j++) {
      const h = level === 0 ? heights.reduce((sum, v) => sum + v, 0) * 0.9 : heights[j];
      const a = start + 0.44 * j,
        b = end - 0.57 * j;
      fbox(
        out,
        'laterite',
        f,
        a,
        b,
        y,
        y + h,
        -1.46 - 0.28 * j,
        -0.18 - 0.24 * j,
        tint(stone[(side + j) % stone.length], 0.88 + rnd(side, j) * 0.17),
        { bottom: true },
      );
      if (level >= 2) {
        const n = Math.max(2, Math.round((b - a) / 1.06));
        for (let k = 0; k < n; k++) {
          const g = rnd(side + j, k),
            x = mix(a, b, (k + 0.041) / n),
            z = mix(a, b, (k + 0.94) / n);
          if (g < 0.22) continue;
          const depth = -0.18 - 0.24 * j;
          fbox(
            out,
            'sandstone',
            f,
            x,
            z,
            y + h - 0.09,
            y + h + (g > 0.77 ? 0.13 : 0.03),
            depth - 0.16,
            depth + 0.047,
            tint(stone[(j + k) % stone.length], 0.83 + g * 0.17),
          );
        }
      }
      y += h - 0.075;
    }
  }
}
const baseRing = () => ring(0, 0, 6.34, 6.23);

function chapel(out, { center: [x, z], opening, height, seed }, level) {
  const y = grade(x, z),
    w = 1.72,
    l = 1.64;
  slab(out, 'plinth', x, z, w, l, y - 0.57, 0.84, tint(earth, 0.98));
  if (level === 0) return;
  const local = ring(x, z, w - 0.14, l - 0.15);
  const door = ['west', 'south', 'east', 'north'].indexOf(opening);
  for (let j = 0; j < 4; j++) {
    const f = edge(local, j);
    const m = f.length / 2;
    const h = height * (0.59 + 0.41 * rnd(seed, j));
    if (j === door) {
      wall(out, 'laterite', f, 0.039, m - 0.47, y + 0.245, y + 0.25 + h, 0.53, level, seed + j);
      wall(
        out,
        'laterite',
        f,
        m + 0.48,
        f.length - 0.08,
        y + 0.245,
        y + 0.25 + h * 0.81,
        0.59,
        level,
        seed + j + 1,
      );
      if (height > 2.3) portal(out, f, 0.44, y + 0.24, Math.min(h, 1.49), level, false, 0.49);
    } else
      wall(
        out,
        'laterite',
        f,
        0.03,
        f.length - 0.038,
        y + 0.25,
        y + 0.27 + h,
        0.66,
        level,
        seed + j,
      );
  }
}

function library(out, [x, z], level, index) {
  const y = grade(x, z),
    w = 2.8,
    l = 2.08;
  slab(out, 'plinth', x, z, w + 0.31, l + 0.24, y - 0.49, 0.94, tint(earth, 0.92));
  const W = ring(x, z, w, l);
  const heights = index === 0 ? [2.54, 2.7, 3.52, 3.63] : [1.87, 1.3, 2.49, 2.26];
  for (let i = 0; i < 4; i++) {
    const f = edge(W, i),
      H = heights[i],
      m = f.length / 2;
    if (i === 0) {
      wall(out, 'brick', f, 0.02, m - 0.66, y + 0.42, y + H, 0.81, level, 103 + jSeed(i, index));
      wall(
        out,
        'brick',
        f,
        m + 0.66,
        f.length - 0.025,
        y + 0.42,
        y + H * 0.94,
        0.81,
        level,
        113 + jSeed(i, index),
      );
      if (index === 0 && level > 0) {
        wall(out, 'brick', f, m - 0.66, m + 0.66, y + 2.26, y + H, 0.79, level, 130);
        portal(out, f, 0.62, y + 0.42, 1.58, level, false, 0.77);
      }
    } else
      wall(
        out,
        'brick',
        f,
        0.015,
        f.length - 0.04,
        y + 0.42,
        y + H,
        0.81,
        level,
        123 + jSeed(i, index),
      );
    if (level < 1 || i === 0) continue;
    for (const [shift, h] of [
      [0, 0.17],
      [0.16, 0.11],
      [0.252, 0.098],
    ]) {
      course(
        out,
        'brick',
        f,
        0.14 + shift,
        f.length - 0.12 - shift,
        y + H + shift - 0.042,
        h,
        0.38 - shift,
        brick[(i + index) % brick.length],
      );
    }
    if (level >= 2) {
      const start = f.length * 0.21;
      for (let j = 0; j < 5; j++) {
        const q = start + j * 0.48;
        if (rnd(i + index, j) < 0.38) continue;
        fbox(
          out,
          'brick',
          f,
          q,
          q + 0.43,
          y + H + 0.24,
          y + H + 0.46 + rnd(i, j) * 0.26,
          -0.57,
          -0.04,
          tint(brick[(index + j) % brick.length], 0.87),
        );
      }
    }
  }
}
const jSeed = (i, j) => i * 8 + j * 29;

function westGate(out, level) {
  const x = site.inner[0],
    y = grade(x, 0);
  slab(out, 'plinth', x, 0, 4.15, 3.12, y - 0.57, 0.72, earth);
  slab(out, 'plinth', x, 0, 1.89, 5.08, y - 0.46, 0.73, tint(earth, 0.84));
  for (const k of [-1, 1]) {
    const z = 2.0 * k;
    const f = F(x - 2.62, z - 0.62, x - 2.62, z + 0.62);
    slab(out, 'plinth', x - 1.1, z, 2.98, 0.87, y - 0.49, 0.86, tint(earth, 0.91));
    const top = y + (k === 1 ? 3.61 : 4.19);
    wall(out, 'laterite', f, 0, f.length, y + 0.34, y + 1.25, 0.79, level, 113 + Number(k === 1));
    jamb(out, f, 0.54, y + 1.19, top - y - 1.19, level, 1.14);
    const G = F(x + 1.37, z + k * 1.26 - 0.55, x + 1.37, z + k * 1.26 + 0.55);
    wall(
      out,
      'laterite',
      G,
      0.01,
      G.length - 0.025,
      y + 0.18,
      y + 1.44,
      0.9,
      level,
      117 + Number(k === 1),
    );
  }
  if (level > 0) {
    const f = F(x - 3.88, -1.95, x - 3.88, 1.95);
    stairs(out, f, 1.95, 1.57, 1.69, y - 0.08, y + 0.19, level);
  }
}

function enclosure(out, level) {
  const [w, e, n, s] = site.inner;
  const boundary = ring((w + e) / 2, 0, (e - w) / 2, (s - n) / 2);
  for (let j = 0; j < 4; j++) {
    const f = edge(boundary, j);
    const n =
      level === 0 ? 2 : level === 1 ? 7 : Math.round(f.length / (level === 3 ? 2.16 : 3.62));
    for (let i = 0; i < n; i++) {
      const a = (f.length * i) / n,
        b = (f.length * (i + 1)) / n;
      const m = f.length * 0.5;
      const intervals =
        j === 0
          ? [
              [a, Math.min(b, m - 4.3)],
              [Math.max(a, m + 4.3), b],
            ]
          : [[a, b]];
      for (const [s, t] of intervals) {
        if (t - s < 0.44) continue;
        const q = f.P((s + t) * 0.5, 0, -0.4);
        const x = east[0] * q[0] + east[1] * q[2],
          z = south[0] * q[0] + south[1] * q[2];
        const y = grade(x, z) - 0.35,
          r = rnd(j + 31, i);
        const h = 0.83 + 0.43 * r;
        fbox(
          out,
          'laterite',
          f,
          s + 0.038,
          t - 0.039,
          y,
          y + h,
          -0.74,
          0.047,
          tint(stone[(i + j) % stone.length], 0.91 + 0.16 * r),
        );
        if (level >= 1 && r > 0.12)
          fbox(
            out,
            'sandstone',
            f,
            s + 0.098,
            t - 0.095,
            y + h - 0.028,
            y + h + 0.084,
            -0.79,
            0.071,
            tint(earth, 0.89 + 0.12 * r),
          );
      }
    }
  }
}
function fallen(out, level) {
  const zones = [
    [-14, 0, 7.1, 6],
    [-23, -4, 4.3, 7.1],
    [-11, -12, 7.2, 3.1],
    [11, 4, 3.8, 6],
    [-8, 14, 2.9, 4.5],
  ];
  if (level === 0) return;
  for (const [k, [x, z, W, L]] of zones.entries()) {
    const n = level === 1 ? 6 : level === 2 ? 26 : 49;
    for (let i = 0; i < n; i++) {
      const u = x + (rnd(i, k + 7) - 0.5) * W,
        v = z + (rnd(i, k + 11) - 0.5) * L;
      if (Math.abs(v) < 1.15 && u < -9.3) continue;
      const y = grade(u, v) - 0.072,
        p = 0.77 * rnd(k, i) + 0.15,
        l = p * (0.69 + 0.38 * rnd(i, k));
      const A = ring(u, v, p, l),
        zeta = rnd(i, k + 22),
        H = 0.17 + 0.61 * zeta;
      const B = ring(u - 0.11 * zeta, v + 0.17 * zeta, p * (0.72 + 0.16 * zeta), l * 0.81);
      const c = tint(stone[(k + i) % stone.length], 0.85 + 0.22 * zeta);
      for (let j = 0; j < 4; j++) {
        const p = (j + 1) % 4,
          q = (j + 2) % 4;
        const a = [A[j][0], y, A[j][1]],
          b = [A[p][0], y, A[p][1]];
        const u = [B[j][0], y + H * (0.78 + 0.22 * rnd(i + j, 4)), B[j][1]],
          v = [B[p][0], y + H * (0.78 + 0.22 * rnd(i + p, 4)), B[p][1]];
        tri(out, 'plinth', a, b, v, c);
        tri(out, 'plinth', a, v, u, c);
        if (j % 2 === 0)
          tri(
            out,
            'plinth',
            u,
            v,
            [B[q][0], y + H * (0.78 + 0.22 * rnd(i + q, 4)), B[q][1]],
            tint(c, 0.93),
          );
      }
    }
  }
}

function build(out, level) {
  enclosure(out, level);
  westGate(out, level);
  sanctuary(out, level);
  for (const s of site.shrines) chapel(out, s, level);
  for (const [i, l] of site.libraries.entries()) library(out, l, level, i);
  fallen(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
