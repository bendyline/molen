import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const ashlar = 'ashlar',
  raw = 'raw',
  shaft = 'shaft';
export const surfaces = {
  ashlar: surface('wall', 'stone_limestone', 0.94),
  raw: surface('foundation', 'stone_limestone_raw', 0.96),
  shaft: surface('trim', 'stone_granite', 0.92),
};
const colors = palette({
  ashlar: 'd5c8b3',
  low: 'b7aa96',
  high: 'e5dfd0',
  chip: 'ebe3d4',
  rose: 'caac94',
  roseDull: 'b49980',
  paleRose: 'd4b89e',
  breaks: 'd3cab8',
  weathered: 'b5ab98',
});
const tone = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function support(x, z) {
  const top = site.platforms.find(
    (p) =>
      Math.abs(x - p.center[0]) < p.halfWidth - 0.28 &&
      Math.abs(z - p.center[1]) < p.halfWidth - 0.28,
  );
  if (top) return top.gradeY + (top.retainedShafts ? 1.43 : 0.64);
  const {
    origin: [a, b],
    resolution: n,
    values,
  } = site.footingGrid;
  const u = x - a,
    v = z - b,
    i = Math.floor(u),
    j = Math.floor(v);
  const k = j * n + i;
  return mix(
    mix(values[k], values[k + 1], u - i),
    mix(values[k + n], values[k + n + 1], u - i),
    v - j,
  );
}

function rectangularCourse(out, slot, center, lo, hi, halfLow, halfHigh, color) {
  const [x, z] = center;
  const corners = (r, y) => [
    [x - r, y, z - r],
    [x + r, y, z - r],
    [x + r, y, z + r],
    [x - r, y, z + r],
  ];
  const a = corners(halfLow, lo),
    b = corners(halfHigh, hi);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(
      out,
      slot,
      [a[i], a[j], b[j], b[i]],
      [a[i][0] + a[j][0] - 2 * x, 0, a[i][2] + a[j][2] - 2 * z],
      color,
    );
  }
  face(out, slot, b, up, color);
}

function rubble(out, [x, z], y, w, d, h, angle, phase, col) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const rough = [
    [0.14, 0],
    [0.88, -0.02],
    [1, 0.59],
    [0.83, 0.96],
    [0.21, 1],
    [0, 0.43],
  ];
  const points = rough.map(([u, v], i) => {
    const a = (u - 0.5) * w,
      b = (v - 0.5) * d;
    return [
      x + c * a - s * b,
      y + h * (0.72 + 0.23 * Math.sin(phase + i * 1.14)),
      z + s * a + c * b,
    ];
  });
  const base = points.map(([a, b, c]) => [a, y, c]);
  const top = [x, y + h * 0.92, z];
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    const n = [base[i][0] + base[j][0] - 2 * x, 0, base[i][2] + base[j][2] - 2 * z];
    face(out, raw, [base[i], base[j], points[j], points[i]], n, col);
    face(out, raw, [points[i], points[j], top], up, tone(col, colors.chip, (i % 3) * 0.17));
  }
}

function platform(out, p, level, index) {
  const { center, foundationY: foot, gradeY: g, halfWidth: w, retainedShafts } = p;
  rectangularCourse(out, ashlar, center, foot, g + 0.11, w, w, colors.low);
  rectangularCourse(out, ashlar, center, g + 0.11, g + 0.42, w, w - 0.11, colors.ashlar);
  rectangularCourse(out, raw, center, g + 0.42, g + 0.63, w - 0.08, w - 0.26, colors.high);
  const inner = w - 0.31;
  if (retainedShafts) {
    rectangularCourse(out, ashlar, center, g + 0.63, g + 1.27, inner, inner - 0.02, colors.ashlar);
    rectangularCourse(
      out,
      raw,
      center,
      g + 1.27,
      g + 1.43,
      inner + 0.011,
      inner - 0.08,
      colors.high,
    );
  } else {
    const [x, z] = center;
    const [east, west] = [
      [x + 0.43, z - 0.75],
      [x - 0.63, z + 0.63],
    ];
    rubble(out, east, g + 0.55, 2.55, 2.13, 0.72, index * 0.48, index, colors.breaks);
    rubble(out, west, g + 0.57, 2.4, 1.83, 0.53, index * 0.38, index + 1, colors.ashlar);
  }
  if (level >= 2) {
    const [x, z] = center;
    for (let i = 0; i < 3; i++) {
      const a = x - 0.98 + i * 0.88,
        b = z + inner + 0.04;
      rubble(out, [a, b], g + 0.39, 0.66, 0.34, 0.21, i * 0.63 + index, i * 2.1, colors.chip);
    }
  }
}

function drum(out, slot, a, b, rs, rt, n, main, phase = 0) {
  const along = b.map((v, i) => v - a[i]),
    d = Math.hypot(...along),
    v = along.map((x) => x / d);
  const band = Math.hypot(v[0], v[1]);
  const n1 = band > 0.0001 ? [v[1] / band, -v[0] / band, 0] : [0, 1, 0];
  const n2 = [
    v[1] * n1[2] - v[2] * n1[1],
    v[2] * n1[0] - v[0] * n1[2],
    v[0] * n1[1] - v[1] * n1[0],
  ];
  const nAt = (t) => n1.map((x, i) => x * Math.cos(t) + n2[i] * Math.sin(t));
  const p = (o, n, r, offset = 0) => o.map((x, i) => x + n[i] * r + v[i] * offset);
  for (let i = 0; i < n; i++) {
    const f = (i * Math.PI * 2) / n,
      t = ((i + 1) * Math.PI * 2) / n;
    const A = nAt(f),
      B = nAt(t),
      m = nAt((f + t) * 0.5);
    const chip = (a) => Math.sin(a * 3 + phase) * 0.096 + Math.cos(a * 5 + phase) * 0.044;
    const c1 = p(a, A, rs),
      c2 = p(a, B, rs),
      c3 = p(b, B, rt, chip(t)),
      c4 = p(b, A, rt, chip(f));
    const dirty = 0.1 + 0.22 * (0.5 + 0.5 * Math.sin(i * 1.71 + phase));
    face(out, slot, [c1, c2, c3, c4], m, tone(main, colors.roseDull, dirty));
    face(
      out,
      slot,
      [a, c2, c1],
      v.map((k) => -k),
      main,
    );
    face(out, slot, [b, c4, c3], v, colors.breaks);
  }
}

function column(out, { center: [x, z], rise: h, baseY: y }, level, index) {
  const n = [5, 8, 14, 22][level];
  const profile =
    level === 0
      ? [
          [0, 0.59],
          [0.22, 0.44],
          [h - 0.22, 0.34],
          [h, 0.4],
        ]
      : [
          [0, 0.57],
          [0.14, 0.56],
          [0.25, 0.47],
          [0.4, 0.405],
          [h * 0.6 - 0.029, 0.359],
          [h * 0.6, 0.359],
          [h - 0.27, 0.315],
          [h - 0.16, 0.37],
          [h, 0.42],
        ];
  const shift = index % 3 === 0 ? 0.035 : -0.028;
  const p = ([height, radius], a) => {
    const tilt = height / h;
    return [
      x + Math.cos(a) * radius + shift * tilt,
      y + height,
      z + Math.sin(a) * radius + shift * 0.61 * tilt,
    ];
  };
  for (let j = 1; j < profile.length; j++)
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n,
        b = ((i + 1) * Math.PI * 2) / n,
        m = (a + b) * 0.5;
      const col =
        j === 1 || j > profile.length - 3
          ? colors.high
          : level > 1 && j === 5
            ? colors.roseDull
            : tone(colors.rose, colors.paleRose, 0.33 + 0.36 * Math.sin(i * 0.78 + index * 1.91));
      face(
        out,
        j === 1 || j === profile.length - 1 ? raw : shaft,
        [p(profile[j - 1], a), p(profile[j - 1], b), p(profile[j], b), p(profile[j], a)],
        [Math.cos(m), 0, Math.sin(m)],
        col,
      );
    }
  const crest = y + h;
  rubble(
    out,
    [x + shift, z + shift * 0.61],
    crest - 0.044,
    index === 1 ? 0.6 : 0.85,
    0.75,
    0.2 + index * 0.027,
    index * 0.27,
    index * 0.67,
    colors.chip,
  );
  if (level > 1)
    for (let k = 0; k < 4; k++) {
      const angle = Math.PI * k * 0.5 + 0.25;
      const u = x + shift + Math.cos(angle) * 0.3,
        v = z + shift * 0.61 + Math.sin(angle) * 0.3;
      rubble(out, [u, v], crest - 0.37, 0.25, 0.24, 0.27, angle, k * 1.7 + index, colors.breaks);
    }
}

function fallen(out, level) {
  const fragments = [
    [[0.25, 0.45, -1.81], [3.49, 0.74, -0.77], 0.37, 0.31],
    [[0.25, 0.39, 1.57], [4.42, 0.65, 1.68], 0.36, 0.3],
    [[2.44, 0.79, 4.43], [5.63, 1.17, 2.36], 0.33, 0.27],
    [[-6.55, 0.35, 0.95], [-3.4, 0.65, 2.0], 0.36, 0.29],
    [[-3.26, 0.35, -0.02], [-0.8, 0.52, -1.23], 0.34, 0.3],
    [[6.28, 1.13, -1.08], [2.98, 0.88, -0.62], 0.35, 0.27],
    [[2.27, 0.24, 5.93], [0.75, 0.17, 5.2], 0.33, 0.25],
    [[-0.18, 0.3, 2.05], [0.88, 0.52, 3.0], 0.28, 0.24],
  ];
  const contact = ([x, y, z], radius) => [x, support(x, z) + radius * 0.9 + y * 0.04, z];
  for (const [i, [a, b, r, R]] of fragments.slice(0, [4, 6, 8, 8][level]).entries())
    drum(
      out,
      shaft,
      contact(a, r),
      contact(b, R),
      r,
      R,
      [5, 8, 13, 18][level],
      i % 2 === 0 ? colors.rose : colors.roseDull,
      i * 2.1,
    );
  const count = [9, 29, 59, 103][level];
  for (let i = 0; i < count; i++) {
    const p = site.platforms[i % 4],
      f = 0.5 + 0.5 * Math.sin(i * 13.989 + 18.12),
      g = 0.5 + 0.5 * Math.sin(i * 23.107 + 4.11);
    const [a, b] = p.center;
    const x = a + (f - 0.5) * 2.89,
      z = b + (g - 0.5) * 2.74;
    const height = p.gradeY + (p.retainedShafts ? 1.42 : 0.62);
    if (p.retainedShafts && x < a - 0.77 && (z < b - 0.67 || z > b + 0.67)) continue;
    const size = 0.44 + f * 0.72;
    rubble(
      out,
      [x, z],
      height,
      size,
      0.36 + g * 0.83,
      0.17 + g * 0.4,
      i * 1.21,
      i * 2.7,
      i % 3 === 0 ? colors.weathered : colors.breaks,
    );
  }
  const groundCount = [12, 21, 43, 78][level];
  for (let i = 0; i < groundCount; i++) {
    const f = 0.5 + 0.5 * Math.sin(i * 12.11 + 2),
      g = 0.5 + 0.5 * Math.sin(i * 8.71 + 27);
    const p = site.platforms[i % 4];
    const a = i * 2.4,
      padding = 2.1 + 1.61 * f;
    const x = p.center[0] + padding * Math.cos(a),
      z = Math.max(-3.77, p.center[1] + padding * Math.sin(a));
    if (
      site.platforms.some(
        ({ center: [u, v], halfWidth: w }) =>
          Math.abs(x - u) < w + 0.12 && Math.abs(z - v) < w + 0.12,
      )
    )
      continue;
    const width = 0.25 + f * 0.94,
      depth = 0.24 + g * 0.59;
    rubble(
      out,
      [x, z],
      support(x, z) - 0.055,
      width,
      depth,
      0.19 + g * 0.29,
      a,
      i * 1.23,
      i % 2 === 0 ? colors.chip : colors.breaks,
    );
  }
}

function build(out, level) {
  for (const [i, p] of site.platforms.entries()) platform(out, p, level, i);
  for (const [i, p] of site.shafts.entries()) column(out, p, level, i);
  fallen(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
