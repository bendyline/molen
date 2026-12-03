import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  laterite: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.98 },
  carved: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.93 },
  foundation: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  moss: { slot: 'trim', localRef: 'palette:#ffffff', name: 'gopura-patina', roughness: 0.98 },
};
const { east, south } = site.axes;
const clean = rgb('a49a82'),
  limestone = rgb('887d6a'),
  sand = rgb('9d8871');
const later = rgb('786550'),
  wash = rgb('665e53'),
  moss = rgb('707b58'),
  shadow = rgb('514941');
const mix = (a, b, t) => a + (b - a) * t;
const rnd = (i, j) =>
  (((Math.imul(i + 137, 1597334677) ^ Math.imul(j + 31, 3812015801)) >>> 0) % 8191) / 8190;
const tint = (c, t) => c.map((v) => Math.min(0.99, v * t));
const xz = (x, z) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const F = (x0, z0, x1, z1) => wallFace(xz(x0, z0), xz(x1, z1));
const across = (x, z) => south[0] * x + south[1] * z;
const grade = (z) => -0.09 + Math.min(0, z + 11) * 0.074 - Math.max(0, z - 10) * 0.04;
const platformHeight = ([x, z]) => grade(across(x, z));
const band = (o, s, f, a, b, y, h, d, c) => fbox(o, s, f, a, b, y, y + h, -0.03, d, c);
function face(o, s, f, a, b, lo, hi, d, c) {
  quad4(o, s, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), c);
}

function footprint(o, level) {
  const out = withFootprintCaps(o);
  const plan = site.outline;
  const ordered =
    plan.reduce((s, [x, z], i) => {
      const [a, b] = plan[(i + 1) % plan.length];
      return s + x * b - z * a;
    }, 0) < 0
      ? plan
      : plan.toReversed();
  const top = (p) => platformHeight(p) + 0.27;
  const bottom = (p) => platformHeight(p) - 0.73;
  for (let i = 0; i < ordered.length; i++) {
    const a = ordered[i],
      b = ordered[(i + 1) % ordered.length];
    quad4(
      out,
      'foundation',
      [a[0], bottom(a), a[1]],
      [b[0], bottom(b), b[1]],
      [b[0], top(b), b[1]],
      [a[0], top(a), a[1]],
      tint(wash, 0.87 + rnd(i, 6) * 0.18),
    );
    if (level === 0) continue;
    const f = wallFace(a, b),
      n = Math.round(f.length / (level === 3 ? 1.7 : 3.8));
    for (let k = 0; k < n; k++) {
      const l = (f.length * k) / n + 0.032,
        r = (f.length * (k + 1)) / n - 0.029;
      const y = bottom(a) + ((bottom(b) - bottom(a)) * (k + 0.5)) / n + 0.67;
      fbox(
        out,
        'foundation',
        f,
        l,
        r,
        y - 0.1,
        y + 0.11,
        -0.014,
        0.05,
        tint(limestone, 0.8 + rnd(i, k) * 0.27),
      );
    }
  }
  out.addCap(
    'foundation',
    'palette:#ffffff',
    ordered,
    [],
    top,
    [0, 1, 0],
    (p) => p,
    tint(limestone, 0.89),
  );
  for (const [x, z, j] of [
    [15.44, 0.99, 0],
    [-15.42, 0.99, 1],
  ]) {
    const f = j === 0 ? F(x, z + 1.71, x, z - 1.71) : F(x, z - 1.71, x, z + 1.71),
      m = f.length / 2;
    for (let i = 0; i < (level === 0 ? 2 : 4); i++) {
      const n = level === 0 ? 2 : 4,
        y = 0.32 - i * 0.118;
      fbox(
        out,
        'foundation',
        f,
        m - 1.58,
        m + 1.58,
        -0.54,
        y,
        (i * 0.271) / n,
        (i + 1) * 0.43,
        tint(clean, 0.8 + rnd(i, j) * 0.15),
      );
    }
  }
}

function ashlar(o, f, l, r, base, top, depth, level, seed, c = limestone, slot = 'masonry') {
  fbox(o, slot, f, l, r, base, top, -depth, 0, tint(c, 0.87 + rnd(seed, 4) * 0.15));
  if (level < 2) return;
  const N = Math.max(1, Math.round((r - l) / (level === 3 ? 1.1 : 1.7)));
  const rows = Math.max(1, Math.round((top - base) / (level === 3 ? 0.55 : 0.83)));
  for (let i = 0; i < rows; i++) {
    const y = mix(base, top, i / rows) + 0.012,
      Y = mix(base, top, (i + 1) / rows) - 0.013;
    for (let j = 0; j < N; j++) {
      const a = mix(l, r, j / N) + 0.018,
        b = mix(l, r, (j + 1) / N) - 0.019;
      const rand = rnd(i * 19 + j, seed);
      const d = 0.017 + rand * 0.046;
      const co = tint(rand > 0.67 ? sand : c, 0.82 + rnd(j + i * 31, seed + 8) * 0.27);
      if (level === 2) face(o, slot, f, a, b, y, Y, d, co);
      else {
        const v = Math.min(0.035, (Y - y) * 0.08, (b - a) * 0.12);
        const outer = [f.P(a, y, 0), f.P(b, y, 0), f.P(b, Y, 0), f.P(a, Y, 0)];
        const inner = [
          f.P(a + v, y + v, d),
          f.P(b - v, y + v, d),
          f.P(b - v, Y - v, d),
          f.P(a + v, Y - v, d),
        ];
        quad4(o, slot, ...inner, co);
        for (let k = 0; k < 4; k++) {
          const next = (k + 1) % 4;
          quad4(o, slot, outer[k], outer[next], inner[next], inner[k], tint(co, 0.9));
        }
      }
      if (rand > 0.87) {
        const u = mix(a, b, 0.25 + rnd(j, i + seed) * 0.47);
        const v = mix(y, Y, 0.19 + rnd(i, j + seed) * 0.44);
        const w = Math.min(0.1, (b - a) * 0.14);
        quad4(
          o,
          'moss',
          f.P(u - w, v - 0.022, d + 0.002),
          f.P(u + w, v - 0.038, d + 0.002),
          f.P(u + w * 0.38, v + 0.066, d + 0.002),
          f.P(u - w * 0.63, v + 0.035, d + 0.002),
          tint(moss, 0.93 + rnd(j, seed) * 0.16),
        );
      }
    }
  }
}
function post(o, f, u, y, h, w, depth, level, seed) {
  if (level === 0) {
    fbox(o, 'masonry', f, u - w * 0.4, u + w * 0.4, y, y + h, -depth, 0.04, clean);
    return;
  }
  const body = w * 0.73;
  ashlar(
    o,
    f,
    u - body * 0.5,
    u + body * 0.5,
    y + 0.21,
    y + h - 0.2,
    depth,
    level,
    seed,
    tint(clean, 0.93),
  );
  fbox(
    o,
    'carved',
    f,
    u - w * 0.5,
    u + w * 0.5,
    y + 0.02,
    y + 0.24,
    -depth - 0.08,
    0.11,
    tint(limestone, 0.91),
  );
  fbox(
    o,
    'carved',
    f,
    u - w * 0.49,
    u + w * 0.49,
    y + h - 0.24,
    y + h - 0.058,
    -depth - 0.062,
    0.113,
    clean,
  );
  if (level > 0) {
    band(o, 'carved', f, u - w * 0.45, u + w * 0.45, y + 0.228, 0.071, 0.061, tint(sand, 0.94));
    band(
      o,
      'carved',
      f,
      u - w * 0.48,
      u + w * 0.48,
      y + h - 0.079,
      0.075,
      0.128,
      tint(clean, 0.93),
    );
  }
}
function relief(o, f, u, y, half, level, depth) {
  if (level < 2) return;
  const n = level === 3 ? 23 : 11;
  for (let j = 0; j < n; j++) {
    const t = j / (n - 1) - 0.5,
      a = u + t * half * 1.88,
      h = y + 0.085 * Math.cos(5 * t);
    const p = (dx, dy) => f.P(a + dx, h + dy, depth);
    quad4(
      o,
      'carved',
      p(-0.064, 0),
      p(0, -0.105),
      p(0.064, 0),
      p(0, 0.084),
      tint(wash, 0.79 + rnd(j, 7) * 0.21),
    );
    if (level === 3)
      tri(o, 'carved', p(-0.047, 0.08), p(0.054, 0.08), p(0.018, 0.15), tint(clean, 1.03));
  }
}

// The surviving tympanum is assembled in stepped sandstone bands above a through door.
function pediment(o, f, u, base, scale, level, seed) {
  const shape = [
    [-3.69, 0.06],
    [-3.41, 0.33],
    [-3.22, 0.96],
    [-3.01, 1.21],
    [-2.8, 0.68],
    [-2.26, 0.66],
    [-1.61, 1.23],
    [-0.98, 1.93],
    [-0.47, 2.37],
    [-0.15, 2.68],
    [0.17, 2.77],
    [0.47, 2.4],
    [0.92, 1.97],
    [1.48, 1.39],
    [2.11, 0.78],
    [2.6, 0.57],
    [2.94, 0.7],
    [3.18, 1.28],
    [3.46, 0.97],
    [3.67, 0.18],
  ];
  const profile =
    level === 0 ? shape.filter((_, i) => [0, 3, 5, 10, 15, 17, 19].includes(i)) : shape;
  const p = (x, y, d) => f.P(u + x * scale, base + y * scale, d);
  const depth = 0.283 * scale;
  for (let i = 1; i < profile.length; i++) {
    const [a, ha] = profile[i - 1],
      [b, hb] = profile[i];
    const c = tint(i % 3 === 0 ? sand : clean, 0.83 + rnd(i, seed) * 0.18);
    quad4(o, 'carved', p(a, 0, depth), p(b, 0, depth), p(b, hb, depth), p(a, ha, depth), c);
    quad4(
      o,
      'masonry',
      p(b, 0, -0.24),
      p(a, 0, -0.24),
      p(a, ha, -0.24),
      p(b, hb, -0.24),
      tint(limestone, 0.86),
    );
    quad4(
      o,
      'carved',
      p(a, ha, depth),
      p(b, hb, depth),
      p(b, hb, -0.24),
      p(a, ha, -0.24),
      tint(c, 0.81),
    );
    if (level >= 1)
      quad4(
        o,
        'carved',
        p(a, ha * 0.87, depth + 0.068),
        p(b, hb * 0.87, depth + 0.068),
        p(b, hb * 0.94, depth + 0.068),
        p(a, ha * 0.94, depth + 0.068),
        tint(sand, 0.9),
      );
    if (level >= 2 && i % 2 === 0) {
      const t = (a + b) / 2;
      tri(
        o,
        'carved',
        p(t - 0.052, mix(ha, hb, 0.5) * 0.89, depth + 0.081),
        p(t + 0.073, mix(ha, hb, 0.5) * 0.87, depth + 0.081),
        p(t + 0.014, mix(ha, hb, 0.5) * 0.979, depth + 0.083),
        tint(clean, 0.9),
      );
    }
  }
  if (level >= 1) {
    for (const [a, b, y] of [
      [-1.74, 1.69, 0.415],
      [-1.22, 1.23, 1.095],
      [-0.63, 0.6, 1.74],
    ]) {
      face(
        o,
        'carved',
        f,
        u + a * scale,
        u + b * scale,
        base + y * scale,
        base + (y + 0.024) * scale,
        depth + 0.005,
        tint(wash, 0.76),
      );
    }
    // Three mortise recesses remain in the sandstone above the lintel.
    for (const [x, y] of [
      [-0.66, 0.56],
      [0.68, 0.56],
      [0.01, 1.34],
    ]) {
      face(
        o,
        'carved',
        f,
        u + (x - 0.153) * scale,
        u + (x + 0.153) * scale,
        base + y * scale,
        base + (y + 0.29) * scale,
        depth + 0.012,
        shadow,
      );
    }
  }
}
function portal(o, x, z, front, height, depth, level, seed, gabled) {
  const side = 3.62;
  const f = front ? F(x, z + side, x, z - side) : F(x, z - side, x, z + side);
  const y = grade(z) + 0.28,
    u = f.length * 0.5,
    half = 1.28,
    top = y + height;
  const shoulder = top + 0.87;
  ashlar(o, f, 0.086, u - half, y, shoulder, depth, level, seed, sand);
  ashlar(o, f, u + half, f.length - 0.081, y, shoulder, depth, level, seed + 15, sand);
  ashlar(o, f, u - half, u + half, top, shoulder, depth * 0.93, level, seed + 27, limestone);
  for (const k of [-1, 1]) {
    const v = u + k * (half + 0.14);
    fbox(
      o,
      'carved',
      f,
      v - 0.122,
      v + 0.122,
      y,
      top + 0.048,
      -depth + 0.1,
      0.207,
      tint(clean, 0.9),
    );
    post(o, f, u + k * side * 0.828, y, height + 0.64, 0.84, 0.76, level, seed + k + 65);
  }
  fbox(
    o,
    'carved',
    f,
    u - half - 0.31,
    u + half + 0.31,
    top - 0.023,
    top + 0.278,
    -depth * 0.26,
    0.256,
    clean,
  );
  fbox(
    o,
    'carved',
    f,
    u - half - 0.405,
    u + half + 0.405,
    top + 0.235,
    top + 0.38,
    -0.088,
    0.315,
    tint(sand, 0.96),
  );
  relief(o, f, u, top + 0.2, half + 0.22, level, 0.27);
  const ledge = y + height + 0.643;
  band(o, 'carved', f, 0.025, f.length - 0.024, ledge, 0.136, 0.206, tint(clean, 0.85));
  if (gabled) pediment(o, f, u, shoulder, front ? 0.94 : 0.67, level, seed);
}
function axial(o, level) {
  const passage = 0.98;
  portal(o, 15.18, passage, true, 3.5, 1.19, level, 42, true);
  portal(o, 7.97, passage, true, 3.2, 1.02, level, 76, false);
  portal(o, -6.97, passage, false, 3.21, 0.98, level, 91, false);
  portal(o, -14.97, passage, false, 3.08, 1.14, level, 112, true);
  const h = level === 0 ? 1.47 : 1.87;
  for (const k of [-1, 1]) {
    const z = passage + k * 3.22;
    const f = k === 1 ? F(-14.38, z, 14.57, z) : F(14.57, z, -14.38, z);
    ashlar(
      o,
      f,
      0.08,
      f.length - 0.079,
      grade(z) + 0.228,
      grade(z) + h,
      0.68,
      level,
      287 + k * 27,
      limestone,
    );
    if (level > 0)
      band(
        o,
        'carved',
        f,
        0.04,
        f.length - 0.04,
        grade(z) + h - 0.1,
        0.123,
        0.18,
        tint(clean, 0.96),
      );
  }
}
function hall(o, level, name, outerWest, outerEast, north, south) {
  const span = south - north;
  const count = name === 'north' ? 7 : 6,
    H = name === 'north' ? 2.32 : 2.56;
  const layers = level === 0 ? Math.ceil(count * 0.5) : count;
  const standing = (i) => level === 0 || i % 5 !== 3;
  function section(z0, z1, i) {
    const ze = (z0 + z1) * 0.5,
      base = grade(ze) + 0.261;
    const rear = F(outerEast, z1, outerEast, z0);
    const r = 0.78 + rnd(i, 11) * 0.25;
    ashlar(
      o,
      rear,
      0.016,
      rear.length - 0.012,
      base,
      base + H * r,
      0.81,
      level,
      i + 400,
      limestone,
    );
    if (level > 0)
      band(
        o,
        'carved',
        rear,
        0.015,
        rear.length - 0.013,
        base + H * r - 0.082,
        0.134,
        0.137,
        tint(clean, 0.84),
      );
    const front = F(outerWest, z0, outerWest, z1),
      run = front.length;
    const postAt = (u, j) => {
      const y = grade(z0 + u) + 0.261;
      if (standing(j)) post(o, front, u, y, H + 0.12, 0.67, 0.64, level, j + 643);
      else fbox(o, 'masonry', front, u - 0.36, u + 0.36, y, y + 0.6, -0.61, 0.09, tint(sand, 0.9));
    };
    postAt(i === 0 ? 0.27 : 0, i);
    if (i === layers - 1) postAt(run - 0.26, layers);
    if (standing(i) && standing(i + 1) && i % 3 !== 1) {
      const P = (u, h, d) => front.P(u, grade(z0 + u) + 0.261 + H + h, d);
      const a = i === 0 ? 0.27 : 0,
        b = i === layers - 1 ? run - 0.25 : run;
      const col = tint(clean, 0.87);
      quad4(
        o,
        'masonry',
        P(a, -0.13, 0.08),
        P(b, -0.13, 0.08),
        P(b, 0.28, 0.08),
        P(a, 0.28, 0.08),
        col,
      );
      quad4(
        o,
        'masonry',
        P(b, -0.13, -0.68),
        P(a, -0.13, -0.68),
        P(a, 0.28, -0.68),
        P(b, 0.28, -0.68),
        tint(col, 0.85),
      );
      quad4(
        o,
        'masonry',
        P(a, 0.28, 0.08),
        P(b, 0.28, 0.08),
        P(b, 0.28, -0.68),
        P(a, 0.28, -0.68),
        col,
      );
      quad4(
        o,
        'masonry',
        P(b, -0.13, 0.08),
        P(a, -0.13, 0.08),
        P(a, -0.13, -0.68),
        P(b, -0.13, -0.68),
        tint(col, 0.78),
      );
      quad4(
        o,
        'masonry',
        P(a, -0.13, -0.68),
        P(a, -0.13, 0.08),
        P(a, 0.28, 0.08),
        P(a, 0.28, -0.68),
        col,
      );
      quad4(
        o,
        'masonry',
        P(b, -0.13, 0.08),
        P(b, -0.13, -0.68),
        P(b, 0.28, -0.68),
        P(b, 0.28, 0.08),
        col,
      );
      if (level > 0)
        quad4(
          o,
          'carved',
          P(a, 0.18, 0.118),
          P(b, 0.18, 0.118),
          P(b, 0.24, 0.118),
          P(a, 0.24, 0.118),
          tint(sand, 0.96),
        );
    }
    if (i !== 0 && i !== layers - 1 && i % 2 === 0 && level >= 2) {
      const wall = F(outerWest + 0.56, ze, outerEast - 0.46, ze);
      ashlar(
        o,
        wall,
        0.05,
        wall.length - 0.04,
        base,
        base + 0.61,
        0.66,
        level,
        701 + i,
        later,
        'laterite',
      );
    }
  }
  for (let i = 0; i < layers; i++)
    section(north + (i * span) / layers, north + ((i + 1) * span) / layers, i);
  for (const [z, inv] of [
    [north, false],
    [south, true],
  ]) {
    const f = inv ? F(outerWest, z, outerEast, z) : F(outerEast, z, outerWest, z);
    const y = grade(z) + 0.264;
    ashlar(
      o,
      f,
      0.013,
      f.length - 0.013,
      y,
      y + H * 0.61,
      0.67,
      level,
      642 + (inv ? 3 : 0),
      later,
      'laterite',
    );
  }
}
function wings(o, level) {
  hall(o, level, 'north', -6.29, 2.04, -35.24, -10.99);
  hall(o, level, 'south', -6.91, 7.11, 9.16, 29.34);
  const left = F(-15.18, -10.72, -6.41, -10.72),
    right = F(-7.17, 8.6, -15.28, 8.6);
  for (const [i, f] of [left, right].entries()) {
    ashlar(o, f, 0.12, f.length - 0.08, 0.12, 1.64, 0.67, level, 573 + i * 62, later, 'laterite');
    if (level >= 1)
      band(o, 'carved', f, 0.03, f.length - 0.08, 1.57, 0.225, 0.117, tint(limestone, 0.97));
  }
}
function fragments(o, level) {
  if (level < 2) return;
  for (let i = 0; i < (level === 3 ? 43 : 20); i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const x = (rnd(i, 41) - 0.55) * 24,
      z = side * (4.21 + rnd(i, 7) * 3.07);
    const y = grade(z) + 0.256,
      w = 0.23 + rnd(i, 13) * 0.49,
      l = 0.24 + rnd(i, 12) * 0.51,
      h = 0.13 + rnd(i, 47) * 0.37;
    const angle = rnd(i, 14) * 3.04;
    const U = Math.cos(angle),
      V = Math.sin(angle),
      f = F(x - U * w, z - V * w, x + U * w, z + V * w);
    fbox(
      o,
      'foundation',
      f,
      0.013,
      f.length - 0.021,
      y - 0.032,
      y + h,
      -l,
      l * 0.67,
      tint(wash, 0.84 + rnd(i, 99) * 0.26),
    );
  }
}
function build(out, level) {
  footprint(out, level);
  axial(out, level);
  wings(out, level);
  fragments(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
