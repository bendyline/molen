import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  broken: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.98 },
  shade: { slot: 'door', graph: 'stone_drywall', roughness: 0.99 },
};

const { axis, front, gradeGrid } = controls;
const grey = rgb('aa9e8b'),
  pale = rgb('ccba98'),
  core = rgb('90816e'),
  dark = rgb('7f715e');
const mix = (a, b, t) => a + (b - a) * t;
const tone = (i, j) =>
  0.58 * Math.sin(i * 3.916 + j * 9.831) + 0.42 * Math.cos(i * 9.93 - j * 7.122);
const tint = (c, f) => c.map((v) => v * f);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = (u, v) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const frontPlane = (z, side = 1) =>
  facade(
    XZ(0.69, z),
    axis.map((n) => side * n),
  );
const half = 1.9,
  outer = 4.44,
  spring = 5.1,
  top = 8.67,
  tau = 2 * Math.PI;

function grade(u, v) {
  const { center, values } = gradeGrid,
    x = u + center,
    z = v + center;
  const i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(values[j][i], values[j][i + 1], x - i),
    mix(values[j + 1][i], values[j + 1][i + 1], x - i),
    z - j,
  );
}

function courseWall(out, F, lo, hi, y0, y1, level, seed) {
  if (level < 2) return;
  const courses = Math.ceil((y1 - y0) / (level === 2 ? 0.87 : 0.57));
  const widths = Math.ceil((hi - lo) / (level === 2 ? 1.13 : 0.75));
  for (let j = 0; j < courses; j++) {
    const y = mix(y0, y1, j / courses),
      h = mix(y0, y1, (j + 1) / courses);
    const edges = [lo];
    for (let i = 1; i < widths; i++)
      edges.push(mix(lo, hi, (i + 0.26 * tone(i + seed, j)) / widths));
    edges.push(hi);
    for (let i = 0; i < widths; i++) {
      const a = edges[i] + 0.016,
        b = edges[i + 1] - 0.018,
        v = 0.065 + 0.055 * tone(i + seed, j);
      quad4(
        out,
        'ashlar',
        F.P(a, y + 0.018, v),
        F.P(b, y + 0.013, v),
        F.P(b - 0.022, h - 0.027, v),
        F.P(a, h - 0.013 + 0.03 * tone(j, i), v),
        tint(grey, 0.94 + 0.14 * tone(j + seed, i)),
      );
    }
  }
}

function portal(out, level) {
  const F = frontPlane(1.19),
    R = frontPlane(-1.12, -1),
    segments = [7, 13, 22, 35][level];
  const base =
    Math.min(grade(-3.75, 1.8), grade(-3.75, -1.2), grade(5.13, 1.8), grade(5.13, -1.2)) - 0.14;
  for (const [i, [a, b]] of [
    [-outer, -half],
    [half, outer],
  ].entries()) {
    fbox(out, 'ashlar', F, a, b, base, top, -2.31, 0, tint(core, 0.99 + i * 0.06));
    courseWall(out, F, a, b, base + 0.18, top - 0.52, level, 11 + i);
    courseWall(out, R, -b, -a, base + 0.18, top - 0.5, level, 31 + i);
    const z = (a + b) * 0.5;
    const niche = (plane, X) => {
      const s = 0.53,
        low = 2.53,
        mid = 4.81;
      const aperture = [
        plane.P(X - s, low, 0.14),
        plane.P(X + s, low, 0.14),
        ...Array.from({ length: 8 }, (_, k) => {
          const a = (Math.PI * k) / 7;
          return plane.P(X + s * Math.cos(a), mid + s * 0.86 * Math.sin(a), 0.14);
        }),
      ];
      fan(out, 'shade', aperture, tint(dark, 0.82));
      for (const edge of [-1, 1])
        fbox(
          out,
          'trim',
          plane,
          X + edge * s - 0.045,
          X + edge * s + 0.045,
          low,
          mid,
          -0.021,
          0.16,
          tint(grey, 0.97),
        );
    };
    if (level > 0) {
      niche(F, z);
      niche(R, -z);
    }
  }
  const row = (r, j) => {
    const a = (Math.PI * (segments - j)) / segments;
    return [r * Math.cos(a), spring + r * Math.sin(a)];
  };
  for (let i = 0; i < segments; i++) {
    const [a, h] = row(half, i),
      [b, k] = row(half, i + 1);
    const c = tint(grey, 0.985 + 0.021 * tone(i, 4.8));
    quad4(out, 'ashlar', F.P(a, h), F.P(b, k), F.P(b, top), F.P(a, top), c);
    quad4(
      out,
      'ashlar',
      F.P(b, k, -2.31),
      F.P(a, h, -2.31),
      F.P(a, top, -2.31),
      F.P(b, top, -2.31),
      tint(c, 0.97),
    );
    quad4(
      out,
      'broken',
      F.P(b, k),
      F.P(a, h),
      F.P(a, h, -2.31),
      F.P(b, k, -2.31),
      tint(pale, 0.87 + 0.1 * tone(i, 7)),
    );
    for (const [facadePlane, flip] of [
      [F, 1],
      [R, -1],
    ]) {
      for (const [min, max, d, color] of [
        [half + 0.013, half + 0.28, 0.083, tint(pale, 0.93 + 0.09 * tone(i, 1))],
        [half + 0.29, half + 0.42, 0.14, tint(grey, 1.025 + 0.09 * tone(i, 11))],
      ]) {
        const endpoints = [row(min, i), row(min, i + 1), row(max, i + 1), row(max, i)];
        const points = endpoints.map(([x, y]) => facadePlane.P(x * flip, y, d));
        quad4(out, 'trim', ...(flip === 1 ? points : points.toReversed()), color);
      }
    }
  }
  for (const x of [-half, half])
    for (const [plane, flip] of [
      [F, 1],
      [R, -1],
    ])
      fbox(
        out,
        'trim',
        plane,
        x * flip - 0.3,
        x * flip + 0.29,
        spring - 0.33,
        spring + 0.027,
        -0.014,
        0.37,
        tint(pale, 0.96),
      );
  if (level < 2) return;
  for (const [face, side] of [
    [F, 1],
    [R, -1],
  ]) {
    const clear = half + 0.43;
    for (let row = 0; row < 6; row++) {
      const start = spring + row * 0.57,
        topY = Math.min(top - 0.035, start + 0.548);
      for (let j = 0; j < 8; j++) {
        const a = -half + j * half * 0.25 + 0.014,
          b = a + half * 0.25 - 0.032;
        const low = (x) =>
          Math.max(start + 0.026, spring + Math.sqrt(clear * clear - x * x) + 0.017);
        const aa = low(a),
          bb = low(b),
          color = tint(grey, 0.971 + 0.095 * tone(j, row + side));
        if (Math.max(aa, bb) > topY - 0.04) continue;
        quad4(
          out,
          'ashlar',
          face.P(a, aa, 0.031),
          face.P(b, bb, 0.031),
          face.P(b, topY, 0.031),
          face.P(a, topY, 0.031),
          color,
        );
      }
    }
  }
  courseWall(
    out,
    facade(XZ(0.69 - outer, -1.12), front),
    0,
    2.31,
    base + 0.18,
    top - 0.39,
    level,
    71,
  );
  courseWall(
    out,
    facade(
      XZ(0.69 + outer, 1.19),
      front.map((n) => -n),
    ),
    0,
    2.31,
    base + 0.18,
    top - 0.39,
    level,
    79,
  );
}

function shaft(out, F, x, d, base, height, r, level, seed, broken = false) {
  const sides = [5, 8, 12, 21][level],
    color = tint(pale, 0.967 + 0.07 * tone(seed, x));
  const profile = broken
    ? [
        [0, 1.25],
        [0.05, 1.25],
        [0.13, 1.12],
        [0.32, 0.96],
        [1, 0.87],
      ]
    : [
        [0, 1.38],
        [0.042, 1.38],
        [0.058, 1.11],
        [0.103, 1],
        [0.133, 0.79],
        [0.82, 0.63],
        [0.847, 0.72],
        [0.872, 0.9],
        [0.909, 1.06],
        [0.951, 1.23],
        [1, 1.3],
      ];
  const levels =
    level === 0
      ? profile.filter(
          (_, i) => i === 0 || i === Math.floor(profile.length * 0.5) || i === profile.length - 1,
        )
      : level === 1
        ? profile.filter((_, i) => i % 2 === 0 || i === profile.length - 1)
        : profile;
  const points = levels.map(([y, s], j) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (i * tau) / sides,
        v = s * r * (1 + 0.026 * tone(i, seed + j));
      const brokenJitter = broken && j === levels.length - 1 ? 0.155 * tone(i, seed) : 0;
      return F.P(x + v * Math.sin(a), base + y * height + brokenJitter, d + v * Math.cos(a));
    }),
  );
  for (let j = 0; j + 1 < points.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      quad4(
        out,
        'trim',
        points[j][i],
        points[j][k],
        points[j + 1][k],
        points[j + 1][i],
        tint(color, 0.98 + 0.1 * tone(i, seed + j)),
      );
    }
  fan(out, broken ? 'broken' : 'trim', points.at(-1), tint(color, 0.94));
  if (!broken && level > 1) {
    const leafCount = level === 2 ? 6 : 12;
    for (let j = 0; j < leafCount; j++) {
      const a = (j * tau) / leafCount,
        y = base + height * 0.91;
      const p = (t, h, k) => F.P(x + r * k * Math.sin(a + t), y + h, d + r * k * Math.cos(a + t));
      quad4(
        out,
        'trim',
        p(-0.16, -0.19, 0.87),
        p(0.11, -0.14, 1.04),
        p(0.25, 0.23, 1.4),
        p(-0.12, 0.28, 1.32),
        tint(color, 1.1 + 0.07 * tone(j, seed)),
      );
    }
  }
}

function frontDetails(out, level, side) {
  const F = frontPlane(side > 0 ? 1.19 : -1.12, side);
  const stock = [
    [side * -3.66, true],
    [side * -2.49, true],
    [side * 2.48, false],
    [side * 3.72, false],
  ];
  for (const [i, [x, standing]] of stock.entries()) {
    const y = grade(0.69 + x * side, side * 1.42) - 0.04;
    const c = tint(grey, 1 + 0.13 * tone(i, 3.2 + side));
    fbox(out, 'ashlar', F, x - 0.55, x + 0.55, y, 1.93, -0.04, 0.84, c);
    fbox(out, 'trim', F, x - 0.64, x + 0.64, y + 0.12, y + 0.43, -0.045, 0.95, tint(c, 1.12));
    fbox(
      out,
      'trim',
      F,
      x - 0.62,
      x + 0.62,
      1.78,
      2.13,
      -0.05,
      0.94,
      tint(pale, 0.92 + 0.058 * tone(i, side)),
    );
    if (level === 0 && side < 0) continue;
    const tall = standing;
    const h = tall ? 5.63 + (side < 0 ? -0.19 : 0) : i === 2 ? 2.53 : 2.75;
    shaft(out, F, x, 0.66, 2.12, h, 0.31, level, 13 + i * 3 + side, !tall);
    if (level > 1 && !tall) {
      fbox(out, 'trim', F, x - 0.33, x + 0.33, 7.48, 7.86, 0.035, 0.39, tint(grey, 1.09));
    }
  }
  for (const [base, height, projection] of [
    [7.86, 0.18, 0.33],
    [8.04, 0.15, 0.44],
    [8.19, 0.19, 0.59],
    [8.38, 0.14, 0.5],
    [8.53, 0.16, 0.67],
  ]) {
    if (level === 0 && projection < 0.52) continue;
    const bounds =
      level < 2 ? [-outer - 0.073, outer + 0.07] : [-outer - 0.073, -2.45, 1.88, outer + 0.07];
    for (let i = 0; i + 1 < bounds.length; i++) {
      const elevation = base + 0.022 * (level > 1 ? tone(base, i) : 0),
        edge = projection * (1 + 0.078 * (level > 1 ? tone(i, side) : 0));
      fbox(
        out,
        'trim',
        F,
        bounds[i],
        bounds[i + 1] - 0.01,
        elevation,
        elevation + height,
        -0.112,
        edge,
        tint(pale, 0.95 + 0.11 * tone(base + i, side)),
      );
    }
  }
}

function attic(out, level) {
  const F = frontPlane(1.1),
    R = frontPlane(-1.03, -1);
  fbox(out, 'ashlar', F, -4.19, 4.07, 8.64, 11.11, -2.13, 0, tint(core, 1.04));
  for (const [P, direction] of [
    [F, 1],
    [R, -1],
  ]) {
    courseWall(out, P, -4.1, 4.01, 8.82, 11.09, level, 71 + direction);
    const [a, b] = direction > 0 ? [-2.53, 2.35] : [-2.35, 2.53];
    fbox(out, 'ashlar', P, a, b, 9.2, 10.75, 0.04, 0.145, tint(grey, 1.03));
    if (level > 1) {
      for (const [j, s] of [
        [a, 0.33],
        [mix(a, b, 0.36), 0.36],
        [mix(a, b, 0.72), 0.28],
      ].entries()) {
        const [from, w] = s;
        fbox(
          out,
          'ashlar',
          P,
          from + 0.03,
          from + (b - a) * w - 0.041,
          9.23,
          10.71,
          0.135,
          0.157,
          tint(grey, 0.981 + 0.07 * tone(j, 7)),
        );
      }
    }
    for (const x of [a, b])
      fbox(out, 'trim', P, x - 0.043, x + 0.043, 9.15, 10.81, 0.105, 0.21, tint(pale, 0.98));
    for (const y of [9.14, 10.78])
      fbox(out, 'trim', P, a - 0.07, b + 0.07, y, y + 0.104, 0.12, 0.205, tint(pale, 1.02));
    const lower = direction * -3.59;
    for (const x of [lower - 0.55, lower + 0.55])
      shaft(out, P, x, 0.25, 8.66, 2.46, 0.145, level, 67 + x);
    fbox(out, 'trim', P, lower - 0.84, lower + 0.83, 11.01, 11.25, -0.03, 0.47, tint(pale, 0.975));
    if (direction === 1 || level > 0) {
      const shape = (d) => [
        P.P(lower - 0.83, 11.23, d),
        P.P(lower + 0.82, 11.23, d),
        P.P(lower + 0.01, 11.81, d),
      ];
      const p = shape(0.47),
        q = shape(-0.25);
      tri(out, 'broken', ...p, tint(pale, 1.05));
      tri(out, 'ashlar', ...q.toReversed(), grey);
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3;
        quad4(out, 'trim', p[j], p[i], q[i], q[j], tint(pale, 0.99));
      }
      if (level > 1) {
        const line = [
            [-0.83, 11.23],
            [0.82, 11.23],
            [0.01, 11.81],
          ],
          inner = [
            [-0.58, 11.33],
            [0.57, 11.33],
            [0.013, 11.72],
          ];
        for (let i = 0; i < 3; i++) {
          const j = (i + 1) % 3;
          quad4(
            out,
            'trim',
            P.P(lower + line[i][0], line[i][1], 0.505),
            P.P(lower + line[j][0], line[j][1], 0.505),
            P.P(lower + inner[j][0], inner[j][1], 0.505),
            P.P(lower + inner[i][0], inner[i][1], 0.505),
            tint(pale, 1.07),
          );
        }
      }
    }
    const broken = direction * 3.55;
    fbox(out, 'broken', P, broken - 0.15, broken + 0.17, 8.72, 10.9, -0.08, 0.31, tint(pale, 0.92));
    fbox(out, 'trim', P, broken - 0.33, broken + 0.32, 10.75, 10.97, -0.11, 0.43, tint(pale, 0.97));
  }
  for (const [i, u] of [-1.8, -0.35, 1.08].entries()) {
    const q = 0.31 + 0.08 * tone(i, 4),
      y = 11.11;
    fbox(
      out,
      'broken',
      F,
      u - q,
      u + q,
      y - 0.026,
      y + 0.42 + 0.18 * tone(i, 1),
      -1.25,
      0.18,
      tint(grey, 1.06 + 0.11 * tone(i, 0)),
    );
  }
  if (level > 0) {
    for (const [i, x] of [-4.04, -3.12, -2.81, 2.18, 2.69, 3.97].entries()) {
      const w = 0.18 + 0.09 * (0.5 + 0.5 * tone(i, 2)),
        y = 8.64 + 0.1 * tone(i, 7),
        c = tint(grey, 0.98 + 0.19 * tone(i, 15));
      fbox(
        out,
        'broken',
        F,
        x - w,
        x + w,
        y - 0.12,
        y + 0.16 + 0.057 * tone(i, 3),
        -0.23,
        0.48 + 0.12 * tone(i, 9),
        c,
      );
    }
  }
}

function build(out, level) {
  portal(out, level);
  frontDetails(out, level, 1);
  frontDetails(out, level, -1);
  attic(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
