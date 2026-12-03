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
const stone = ['817767', '6d6654', '84756a', '625e4e', '77775a'].map(rgb);
const brick = ['a57e64', 'b08467', '936f59', '8d6c55', '8c7961'].map(rgb);
const sand = rgb('9f9482');
const earth = rgb('766d54');
const moss = rgb('737553');
const joint = rgb('61564a');
const tint = (c, d) => c.map((x) => Math.min(0.99, x * d));
const mix = (a, b, f) => a + (b - a) * f;
const rnd = (a, b) =>
  (((Math.imul(a + 137, 691221783) ^ Math.imul(b + 59, 1489576723)) >>> 0) % 8219) / 8218;
const ring = (x, z, w, l) => [
  [x - w, z - l],
  [x - w, z + l],
  [x + w, z + l],
  [x + w, z - l],
];
const edge = (r, i) => wallFace(r[i], r[(i + 1) % r.length]);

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

const [halfX, halfZ] = site.half;
const deck = 1.76;
const layers = [
  [-0.43, 0.39, 0, 0],
  [-0.052, 0.237, 0.19, 0.17],
  [0.174, 0.19, 0.46, 0.43],
  [0.358, 0.29, 0.59, 0.55],
  [0.625, 0.156, 0.43, 0.41],
  [0.771, 0.217, 0.66, 0.62],
  [0.974, 0.325, 0.81, 0.73],
  [1.288, 0.164, 0.72, 0.64],
  [1.44, 0.19, 0.93, 0.89],
  [1.619, 0.141, 1.07, 0.98],
];
function platform(out, level) {
  const slices =
    level === 0 ? [0, 3, 6, 9] : level === 1 ? [0, 2, 4, 6, 8, 9] : layers.map((_, i) => i);
  for (const [order, i] of slices.entries()) {
    const [y, h, x, z] = layers[i];
    const top = level > 1 || i === 9 ? y + h : layers[slices[order + 1]][0] + 0.018;
    const j = i % stone.length;
    slab(
      out,
      i % 3 === 1 ? 'brick' : 'plinth',
      0,
      0,
      halfX - x,
      halfZ - z,
      y,
      top - y,
      tint(j === 2 ? moss : stone[j], 0.94),
    );
  }
  const perimeter = ring(0, 0, halfX - 1.025, halfZ - 0.935);
  for (let i = 0; i < 4; i++) {
    const f = edge(perimeter, i),
      m = f.length / 2;
    const n = [2, 4, 6, 8][level],
      width = i === 2 ? 1.43 : 1.22,
      distance = i === 2 ? 2.38 : 1.61;
    const surface = i === 2 ? 0.04 : -0.23;
    for (let j = 0; j < n; j++) {
      const y = mix(deck - 0.004, surface + 0.05, j / n);
      fbox(
        out,
        'plinth',
        f,
        m - width + j * 0.021,
        m + width - j * 0.021 + 0.038,
        surface - 0.16,
        y,
        (j * distance) / n - 0.025,
        ((j + 1) * distance) / n + 0.016,
        tint(stone[(j + 1) % stone.length], 0.83 + rnd(i, j) * 0.17),
      );
    }
    if (level > 0)
      for (const k of [-1, 1]) {
        const x = m + k * (width + 0.218);
        fbox(
          out,
          'brick',
          f,
          x - 0.206,
          x + 0.206,
          surface - 0.19,
          1.2,
          -0.09,
          1.44,
          tint(brick[(i + 1) % brick.length], 0.89),
        );
        for (const [h, depth] of [
          [0.17, 1.53],
          [0.67, 1.44],
          [1.09, 1.36],
        ]) {
          fbox(
            out,
            'sandstone',
            f,
            x - 0.235,
            x + 0.235,
            h,
            h + 0.12,
            -0.13,
            depth,
            tint(sand, 0.91),
          );
        }
      }
  }
  if (level < 2) return;
  for (let i = 0; i < 4; i++) {
    const f = edge(ring(0, 0, halfX - 0.75, halfZ - 0.69), i),
      m = f.length / 2;
    for (let j = 1; j < Math.floor(f.length / 0.31); j++) {
      const x = j * 0.31,
        q = rnd(i + 3, j);
      if (Math.abs(x - m) < 1.48 || q < 0.14) continue;
      fbox(
        out,
        'sandstone',
        f,
        x - 0.109,
        x + 0.116,
        0.985,
        1.185,
        -0.061,
        0.116,
        tint(q > 0.85 ? moss : sand, 0.81 + q * 0.21),
      );
    }
  }
}

function stoneDoor(out, f, level, side) {
  const m = f.length / 2;
  const opening = side === 2 ? 0.84 : 0.74;
  const H = side === 2 ? 4.28 : side === 0 ? 4.13 : 4.07;
  for (const k of [-1, 1]) {
    const x = m + k * (opening + 0.12);
    fbox(
      out,
      'sandstone',
      f,
      x - 0.14,
      x + 0.14,
      deck,
      H + 0.06,
      -0.31,
      0.198,
      tint(sand, 0.81 + rnd(k + 1, side) * 0.14),
    );
    if (level > 0) {
      fbox(
        out,
        'sandstone',
        f,
        x - 0.185,
        x + 0.185,
        deck + 0.024,
        deck + 0.146,
        -0.34,
        0.234,
        tint(sand, 0.8),
      );
      fbox(
        out,
        'sandstone',
        f,
        x - 0.177,
        x + 0.177,
        H - 0.093,
        H + 0.023,
        -0.32,
        0.241,
        tint(sand, 0.86),
      );
    }
    if (level > 1) {
      fbox(
        out,
        'sandstone',
        f,
        x - k * 0.082 - 0.02,
        x - k * 0.082 + 0.02,
        deck + 0.11,
        H - 0.06,
        0.192,
        0.242,
        tint(sand, 0.95),
      );
    }
  }
  fbox(
    out,
    'sandstone',
    f,
    m - opening - 0.31,
    m + opening + 0.31,
    H - 0.033,
    H + 0.31,
    -0.39,
    0.221,
    tint(sand, 0.89),
    { bottom: true },
  );
  if (level > 0)
    fbox(
      out,
      'sandstone',
      f,
      m - opening - 0.35,
      m + opening + 0.32,
      H + 0.245,
      H + 0.367,
      -0.39,
      0.262,
      tint(sand, 0.81),
    );
}

function miniatureRelief(out, f, u, y, size, level, salt) {
  if (level === 0) return;
  const stoneShade = tint(brick[(salt + 3) % brick.length], 0.86);
  const band = (w, b, h, d) =>
    course(
      out,
      'sandstone',
      f,
      u - w * size,
      u + w * size,
      y + b * size,
      h * size,
      d * size,
      stoneShade,
    );
  band(0.72, 0.06, 0.17, 0.26);
  band(0.63, 0.23, 0.11, 0.22);
  for (const k of [-1, 1]) {
    const pos = u + k * 0.43 * size;
    fbox(
      out,
      'brick',
      f,
      pos - 0.112 * size,
      pos + 0.112 * size,
      y + 0.32 * size,
      y + 1.0 * size,
      -0.03,
      0.16 * size,
      tint(brick[(salt + 1) % brick.length], 0.94),
    );
  }
  const tiers = level === 1 ? 2 : 5;
  for (let i = 0; i < tiers; i++) {
    const p = i / tiers,
      w = 0.66 - 0.46 * p,
      h = 1.0 + 0.53 * p;
    band(w, h, 0.55 / tiers, 0.23 - 0.056 * p);
  }
  if (level < 2) return;
  band(0.53, 0.92, 0.091, 0.35);
  band(0.32, 0.51, 0.086, 0.29);
  const arch = [
    [0.34, 0.64],
    [0.289, 0.78],
    [0.19, 0.907],
    [0.08, 1.024],
  ];
  for (const k of [-1, 1]) {
    for (let j = 1; j < arch.length; j++) {
      const [p, h] = arch[j - 1],
        [q, v] = arch[j];
      const d = 0.12 * size;
      const a = f.P(u + k * p * size, y + h * size, 0.186),
        b = f.P(u + k * q * size, y + v * size, 0.193);
      const c = f.P(u + k * q * size, y + (v - 0.075) * size, 0.204),
        e = f.P(u + k * p * size, y + (h - 0.076) * size, 0.193);
      const shade = tint(brick[(j + salt) % brick.length], 0.77 + rnd(j, salt) * 0.17);
      if (k === 1) {
        tri(out, 'brick', a, c, b, shade);
        tri(out, 'brick', a, e, c, shade);
      } else {
        tri(out, 'brick', a, b, c, shade);
        tri(out, 'brick', a, c, e, shade);
      }
      if (level === 3)
        fbox(
          out,
          'brick',
          f,
          u + k * p * size - d * 0.31,
          u + k * p * size + d * 0.31,
          y + h * size - d,
          y + h * size + d * 0.18,
          0.043,
          0.17,
          tint(sand, 0.81),
        );
    }
  }
  for (let i = 0; i < (level === 3 ? 9 : 4); i++) {
    const q = (i + 0.41) / (level === 3 ? 9 : 4),
      x = u + size * (q - 0.5) * 1.03,
      h = y + (0.29 + 0.038 * rnd(salt, i)) * size;
    fbox(
      out,
      'sandstone',
      f,
      x - 0.037 * size,
      x + 0.035 * size,
      h,
      h + 0.071 * size,
      0.08,
      0.154,
      tint(stoneShade, 0.83 + rnd(i, salt) * 0.29),
    );
  }
}

const sideData = [
  { heights: [6.44, 7.38], crest: [1.2, 0.89], seed: 21 },
  { heights: [6.65, 6.82], crest: [1.08, 1.28], seed: 59 },
  { heights: [6.14, 6.71], crest: [1.05, 1.45], seed: 111 },
  { heights: [6.69, 7.53], crest: [0.97, 1.16], seed: 167 },
];
function ruinCrest(out, f, a, b, y, height, level, seed) {
  const n = [1, 2, 4, 6][level];
  let levelY = y - 0.021;
  for (let i = 0; i < n; i++) {
    const thickness = 0.99 - 0.058 * i;
    const next = y + (height * (i + 1)) / n;
    const p = a + i * (0.068 + 0.08 * rnd(seed, 20)),
      bound = b - i * (0.079 + 0.06 * rnd(seed, 27));
    wall(out, 'brick', f, p, bound, levelY, next, thickness, level, seed + i * 7);
    levelY = next - 0.044;
  }
  if (level < 2) return;
  for (let i = 0; i < (level === 3 ? 7 : 4); i++) {
    const n = level === 3 ? 7 : 4;
    const q = rnd(i, seed);
    if (q < 0.39) continue;
    const u = mix(a + (n === 7 ? 0.52 : 0.33), b - (n === 7 ? 0.57 : 0.38), (i + 0.11) / n),
      v = u + 0.19 + q * 0.16;
    fbox(
      out,
      'brick',
      f,
      u,
      v,
      y + height - 0.095,
      y + height + 0.09 + q * 0.28,
      -0.74,
      -0.17,
      tint(q > 0.87 ? moss : brick[(i + seed) % brick.length], 0.91),
      { bottom: true },
    );
  }
}

function interiorMasonry(out, f, a, b, ceiling, level, seed) {
  const n = level === 3 ? 9 : 5;
  const courses = level === 3 ? 16 : 9;
  for (let j = 0; j < courses; j++) {
    const shift = (j % 2) * 0.47;
    const y = mix(deck, ceiling, j / courses) + 0.012;
    const top = mix(deck, ceiling, (j + 1) / courses) - 0.019;
    for (let i = 0; i <= n; i++) {
      const from = Math.max(a, mix(a, b, (i - shift) / n)) + 0.023;
      const to = Math.min(b, mix(a, b, (i + 1 - shift) / n)) - 0.025;
      if (to - from < 0.071) continue;
      const q = rnd(seed + i, j),
        depth = -1.191 - 0.029 * q;
      const tintBrick = tint(brick[(seed + i + j) % brick.length], 0.78 + 0.17 * q);
      quad4(
        out,
        'brick',
        f.P(to, y, depth),
        f.P(from, y, depth),
        f.P(from, top, depth),
        f.P(to, top, depth),
        tintBrick,
      );
    }
  }
}

function sanctuary(out, level) {
  const shell = ring(0, 0, halfX - 1.56, halfZ - 1.37);
  for (const [i, { heights, crest, seed }] of sideData.entries()) {
    const f = edge(shell, i),
      m = f.length / 2;
    for (const [k, a, b] of [
      [0, 0.028, m - 0.97],
      [1, m + 0.98, f.length - 0.026],
    ]) {
      const h = heights[k];
      wall(out, 'brick', f, a, b, deck, h, 1.19, level, seed + k * 7);
      ruinCrest(out, f, a + 0.38, b - 0.21, h, crest[k], level, seed + k * 11);
      if (level >= 2) interiorMasonry(out, f, a + 0.043, b - 0.04, h, level, seed + k * 19);
      if (level === 0) continue;
      const relief = mix(a, b, k === 0 ? 0.42 : 0.57);
      miniatureRelief(out, f, relief, 2.65, i === 2 ? 1.47 : 1.35, level, seed + k * 3);
      const j = k === 0 ? b - 0.38 : a + 0.38;
      fbox(
        out,
        'brick',
        f,
        j - 0.29,
        j + 0.29,
        deck + 0.02,
        h - 0.24,
        -0.045,
        0.16,
        tint(brick[(i + k) % brick.length], 0.87),
      );
      for (const [y, t, d] of [
        [1.93, 0.126, 0.38],
        [2.21, 0.129, 0.29],
        [2.39, 0.108, 0.31],
      ]) {
        course(out, 'sandstone', f, a, b, y, t, d, tint(i === 1 ? moss : sand, 0.88));
      }
    }
    stoneDoor(out, f, level, i);
    const H = i === 2 ? 4.61 : i === 0 ? 4.46 : 4.38;
    wall(
      out,
      'brick',
      f,
      m - 0.91,
      m + 0.93,
      H,
      H + (i === 2 ? 0.52 : 0.59),
      0.97,
      level,
      seed + 49,
    );
    if (level > 0) {
      wall(
        out,
        'brick',
        f,
        m - 0.91,
        m - 0.48,
        H + 0.48,
        H + (i === 2 ? 0.83 : 0.67),
        0.87,
        level,
        seed + 14,
      );
      wall(out, 'brick', f, m + 0.58, m + 0.98, H + 0.48, H + 0.87, 0.79, level, seed + 23);
    }
  }
}

function altar(out, level) {
  slab(out, 'brick', 0, 0, 1.28, 1.22, deck - 0.019, 0.64, tint(stone[2], 0.83));
  slab(out, 'sandstone', 0, 0, 1.39, 1.34, deck + 0.6, 0.21, tint(sand, 0.83));
  if (level === 0) return;
  slab(out, 'sandstone', 0, 0, 1.23, 1.21, deck + 0.801, 0.122, tint(sand, 0.93));
  slab(out, 'sandstone', 1.42, 0, 0.42, 0.19, deck + 0.735, 0.167, tint(stone[2], 0.91));
  if (level < 2) return;
  const n = level === 3 ? 12 : 8;
  for (let j = 0; j < n; j++) {
    const a = (j * 2 * Math.PI) / n,
      b = ((j + 1) * 2 * Math.PI) / n;
    const P = (r, y, t) => [Math.cos(t) * r, y, Math.sin(t) * r];
    const c = tint(stone[(j + 1) % stone.length], 0.9);
    quad4(
      out,
      'laterite',
      P(0.46, deck + 0.928, b),
      P(0.46, deck + 0.928, a),
      P(0.33, deck + 0.928, a),
      P(0.33, deck + 0.928, b),
      c,
    );
  }
  for (let j = -4; j <= 4; j++)
    for (let i = -4; i <= 4; i++) {
      if (Math.abs(i) <= 1 && Math.abs(j) <= 1) continue;
      const h = deck + 0.008 + 0.012 * rnd(i, j),
        s = 0.398 + rnd(j, i) * 0.018;
      slab(
        out,
        'plinth',
        i * 0.863,
        j * 0.863,
        s,
        s,
        deck - 0.038,
        h - deck + 0.038,
        tint(i % 3 === 0 ? moss : stone[(Math.abs(i + j) + 1) % stone.length], 0.89),
      );
    }
}

function build(out, level) {
  platform(out, level);
  sanctuary(out, level);
  altar(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
