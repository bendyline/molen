import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  ashlar: surface('wall', 'stone_limestone', 0.93),
  worn: surface('foundation', 'stone_limestone_weathered', 0.96),
  exposed: surface('trim', 'stone_limestone_raw', 0.96),
};
const colors = palette({
  buff: 'cfaf92',
  light: 'e2c7ab',
  ochre: 'b99a78',
  rose: 'bd9982',
  gray: 'ada697',
  fracture: 'e7d4bb',
  joint: 'b4a099',
});
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const grain = (n) => 0.5 + 0.5 * Math.sin(n * 7.817 + 14.04);
const down = [0, -1, 0];
const normal = (sign) => [0, 0, sign];
const width = 0.82;

function footing(x, z) {
  const {
    origin: [a, b],
    values,
    resolution: n,
    step,
  } = site.footingGrid;
  const u = (x - a) / step,
    v = (z - b) / step,
    i = Math.floor(u),
    j = Math.floor(v);
  const p = j * n + i;
  return mix(
    mix(values[p], values[p + 1], u - i),
    mix(values[p + n], values[p + n + 1], u - i),
    v - j,
  );
}
function top(x) {
  const k = site.profile.findIndex(([a]) => a >= x);
  if (k <= 0) return site.profile[k === 0 ? 0 : site.profile.length - 1][1];
  const [a, lo] = site.profile[k - 1],
    [b, hi] = site.profile[k];
  return mix(lo, hi, (x - a) / (b - a));
}
function p(x, y, z) {
  return [x, footing(x, z) + y, z];
}
const doors = site.portals.map((row) => ({
  ...row,
  a: row.center[0] - row.width * 0.5,
  b: row.center[0] + row.width * 0.5,
}));

function core(out, level) {
  const all = new Set(site.profile.map(([x]) => x));
  for (const { a, b } of doors) {
    all.add(a);
    all.add(b);
  }
  const cuts = [...all].sort((a, b) => a - b);
  const spans = [];
  for (let i = 1; i < cuts.length; i += 1) {
    const a = cuts[i - 1],
      b = cuts[i];
    const door = doors.find((door) => a >= door.a - 1e-7 && b <= door.b + 1e-7);
    if (door && !door.intact) continue;
    const n = level === 0 ? 1 : Math.ceil((b - a) / (level === 1 ? 2 : 1.1));
    for (let j = 0; j < n; j += 1)
      spans.push([mix(a, b, j / n), mix(a, b, (j + 1) / n), door?.clearance ?? -0.64]);
  }
  for (const [i, [a, b, lo]] of spans.entries()) {
    const t = (x) => Math.max(lo + 0.32, top(x));
    const d = (x) => p(x, lo, -width);
    const e = (x) => p(x, lo, width);
    const h = (x) => p(x, t(x), -width * 0.91);
    const j = (x) => p(x, t(x), width * 0.91);
    const sand = tint(colors.buff, colors.ochre, 0.09 + 0.32 * grain(i * 1.15));
    face(out, 'ashlar', [d(a), d(b), h(b), h(a)], normal(-1), sand);
    face(out, 'ashlar', [e(a), j(a), j(b), e(b)], normal(1), sand);
    face(
      out,
      'exposed',
      [h(a), h(b), j(b), j(a)],
      up,
      tint(colors.light, colors.gray, 0.28 * grain(i)),
    );
    if (i === 0 || spans[i - 1][2] !== lo || a - spans[i - 1][1] > 0.0001)
      face(out, 'worn', [d(a), h(a), j(a), e(a)], [-1, 0, 0], colors.gray);
    if (i === spans.length - 1 || spans[i + 1][2] !== lo || spans[i + 1][0] - b > 0.0001)
      face(out, 'worn', [d(b), e(b), j(b), h(b)], [1, 0, 0], colors.gray);
    if (lo > 0) face(out, 'worn', [d(a), e(a), e(b), d(b)], down, colors.ochre);
  }
}

function belt(out, a, b, y, rise, baseZ, sign, col, tier) {
  const n = Math.ceil((b - a) / (tier === 0 ? 7 : tier === 1 ? 2.9 : 1.75));
  for (let i = 0; i < n; i += 1) {
    const u = mix(a, b, i / n) + (tier > 1 && i > 0 ? 0.012 : 0),
      v = mix(a, b, (i + 1) / n) - (tier > 1 && i < n - 1 ? 0.011 : 0);
    const d = p(u, y(u), sign * baseZ),
      e = p(v, y(v), sign * baseZ);
    const f = p(v, y(v) + rise, sign * (baseZ + 0.028)),
      g = p(u, y(u) + rise, sign * (baseZ + 0.028));
    const h = p(v, y(v) + rise - 0.02, sign * (width - 0.075)),
      j = p(u, y(u) + rise - 0.02, sign * (width - 0.075));
    face(out, 'ashlar', [d, e, f, g], normal(sign), col);
    face(out, 'exposed', [g, f, h, j], up, tint(col, colors.fracture, 0.35));
    if (i === 0) face(out, 'worn', [j, g, d, p(u, y(u), sign * width)], [-1, 0, 0], col);
    if (i === n - 1) face(out, 'worn', [h, p(v, y(v), sign * width), e, f], [1, 0, 0], col);
  }
}

function moldings(out, level) {
  for (const sign of [-1, 1]) {
    for (const { a, b, clearance, intact } of doors) {
      if (!intact) continue;
      const h = clearance;
      if (level > 0 || h > 4) {
        belt(out, a - 0.31, b + 0.29, () => h, 0.2, 1.008, sign, colors.light, level);
        belt(out, a - 0.36, b + 0.34, () => h + 0.19, 0.13, 1.069, sign, colors.buff, level);
      }
      if (level === 0) continue;
      const z = 1.014;
      for (const [lo, hi, x, reveal] of [
        [a - 0.36, a, a, 1],
        [b, b + 0.35, b, -1],
      ]) {
        const n = level === 1 ? 3 : Math.round(h / 0.56);
        for (let i = 0; i < n; i += 1) {
          const l = (i * h) / n + 0.016,
            f = ((i + 1) * h) / n - 0.012;
          const shade = tint(colors.light, colors.ochre, 0.12 + 0.38 * grain(i + lo * 0.72));
          face(
            out,
            'ashlar',
            [p(lo, l, sign * z), p(hi, l, sign * z), p(hi, f, sign * z), p(lo, f, sign * z)],
            normal(sign),
            shade,
          );
        }
        face(
          out,
          'worn',
          [
            p(x, 0.04, sign * z),
            p(x, h, sign * z),
            p(x, h, sign * width * 0.82),
            p(x, 0.04, sign * width * 0.82),
          ],
          [reveal, 0, 0],
          colors.gray,
        );
      }
    }
    if (level === 0) continue;
    for (const [a, b] of [
      [-11.82, -8.44],
      [-8.35, -4.11],
      [-4.0, 2.85],
      [2.98, 6.76],
    ]) {
      belt(out, a, b, (x) => top(x) - 0.42, 0.13, 0.956, sign, colors.ochre, level);
      belt(out, a + 0.045, b - 0.03, (x) => top(x) - 0.25, 0.153, 1.013, sign, colors.light, level);
      if (level > 1)
        belt(out, a + 0.14, b - 0.1, (x) => top(x) - 0.09, 0.15, 1.062, sign, colors.buff, level);
    }
  }
}

function courses(out, level) {
  if (level === 0) return;
  const [x0] = site.profile[0],
    [x1] = site.profile.at(-1);
  const rowHeight = level === 1 ? 0.92 : level === 2 ? 0.63 : 0.54;
  const courseWidth = level === 1 ? 2.15 : level === 2 ? 1.35 : 1.08;
  const n = Math.ceil(7.26 / rowHeight);
  for (let row = 0; row < n; row += 1) {
    const y0 = row * rowHeight + 0.025,
      y1 = (row + 1) * rowHeight - 0.031;
    let left = x0 - (row % 2 === 0 ? 0 : courseWidth * 0.44);
    let i = 0;
    while (left < x1 - 0.01) {
      const g = grain(i + 0.41 * row);
      const a = Math.max(left + 0.035, x0 + 0.03),
        b = Math.min(x1 - 0.03, left + courseWidth * (0.77 + 0.45 * g));
      left = b + 0.014;
      if (left > x1 - 0.04) left = x1;
      i += 1;
      if (
        b - a < 0.16 ||
        doors.some(
          (door) =>
            a < door.b + 0.39 && b > door.a - 0.39 && (!door.intact || y0 < door.clearance + 0.3),
        )
      )
        continue;
      if (Math.min(top(a), top(b)) < y1 + 0.082) continue;
      for (const sign of [-1, 1]) {
        const v = grain(row * 0.81 + i * 0.7 + sign),
          z = 0.817 + 0.082 * v;
        const b0 = p(a + v * 0.023, y0 + (i % 4) * 0.011, sign * z);
        const b1 = p(b - 0.022, y0 + (1 - v) * 0.032, sign * z);
        const t0 = p(a + 0.029 + g * 0.049, y1 - (1 - g) * 0.055, sign * z);
        const t1 = p(b - 0.026 - v * 0.052, y1 - grain(i) * 0.036, sign * z);
        const target = v > 0.58 ? colors.light : v < 0.29 ? colors.rose : colors.ochre;
        const shade = tint(
          row < 2 ? tint(colors.buff, colors.gray, 0.5) : colors.buff,
          target,
          0.26 + 0.64 * g,
        );
        face(out, 'ashlar', [b0, b1, t1, t0], normal(sign), shade);
        if (level >= 2)
          face(
            out,
            'exposed',
            [t0, t1, p(b, y1 + 0.012, sign * (z - 0.13)), p(a, y1 + 0.023, sign * (z - 0.13))],
            up,
            tint(shade, colors.light, 0.21),
          );
        if (level === 3)
          face(
            out,
            'worn',
            [b0, t0, p(a, y1 + 0.023, sign * (z - 0.13)), p(a, y0 - 0.009, sign * (z - 0.13))],
            [-1, 0, 0],
            tint(shade, colors.joint, 0.31),
          );
      }
    }
  }
}

function debris(out, x, z, y, w, d, h, angle, c, level) {
  const sine = Math.sin(angle),
    cosine = Math.cos(angle);
  const hull =
    level >= 2
      ? [
          [-0.49, -0.34],
          [-0.35, -0.5],
          [0.42, -0.45],
          [0.5, 0.24],
          [0.26, 0.48],
          [-0.46, 0.39],
        ]
      : [
          [-0.5, -0.5],
          [0.5, -0.5],
          [0.5, 0.5],
          [-0.5, 0.5],
        ];
  const to = ([u, v], i) => [
    x + cosine * u * w - sine * v * d,
    y + h * (0.7 + 0.3 * grain(i * 0.83 + angle)),
    z + sine * u * w + cosine * v * d,
  ];
  const rim = hull.map(to);
  for (let i = 0; i < rim.length; i += 1) {
    const a = rim[i],
      b = rim[(i + 1) % rim.length];
    face(
      out,
      'worn',
      [[a[0], y, a[2]], [b[0], y, b[2]], b, a],
      [a[0] + b[0] - 2 * x, 0, a[2] + b[2] - 2 * z],
      c,
    );
    face(
      out,
      'exposed',
      [a, b, [x, y + h * 0.87, z]],
      up,
      tint(c, colors.fracture, 0.33 + grain(angle - i) * 0.3),
    );
  }
}

function returns(out, level) {
  for (const [i, { line, heights }] of site.returns.entries()) {
    for (let j = 1; j < line.length; j += 1) {
      const [a, b] = [line[j - 1], line[j]];
      const [u, v] = b.map((c, k) => c - a[k]),
        len = Math.hypot(u, v);
      const dx = v / len,
        dz = -u / len;
      const n = level === 0 ? 1 : Math.ceil(len / (level === 1 ? 2.4 : 1.1));
      for (let k = 0; k < n; k += 1) {
        const top = (t) =>
          mix(heights[j - 1], heights[j], t) +
          (level > 1 && t % 1 !== 0 ? (grain((t + j + i) * 3) - 0.5) * 0.63 : 0);
        const f = (t, h, off) => p(mix(a[0], b[0], t) + dx * off, h, mix(a[1], b[1], t) + dz * off);
        const t0 = k / n,
          t1 = (k + 1) / n;
        const l = f(t0, -0.49, -0.5),
          r = f(t1, -0.49, -0.5),
          A = f(t0, top(t0), -0.45),
          B = f(t1, top(t1), -0.45);
        const c = f(t0, -0.49, 0.5),
          d = f(t1, -0.49, 0.5),
          C = f(t0, top(t0), 0.45),
          D = f(t1, top(t1), 0.45);
        face(out, 'ashlar', [l, r, B, A], [-dx, 0, -dz], colors.buff);
        face(out, 'ashlar', [c, C, D, d], [dx, 0, dz], colors.buff);
        face(out, 'exposed', [A, B, D, C], up, colors.light);
        if (k === n - 1) face(out, 'worn', [r, d, D, B], [u, 0, v], colors.gray);
      }
    }
  }
}

function rubble(out, level) {
  const groups = [
    [-8.7, -6.1, 4.2, 3.0, 13],
    [5.2, -7.0, 7.4, 3.9, 21],
    [12.2, -4.9, 3.2, 3.9, 14],
    [-5.8, -2.7, 2.9, 2.3, 15],
    [7.0, -2.2, 4.5, 2.9, 15],
  ];
  for (const [k, [x, z, w, d, n]] of groups.entries()) {
    const count = Math.ceil(n * [0.13, 0.28, 0.65, 1][level]);
    for (let i = 0; i < count; i += 1) {
      const q = i + k * 18.91,
        f = grain(q * 0.213),
        g = grain(q * 0.377);
      const a = x + (f - 0.5) * w,
        b = z + (g - 0.5) * d;
      const sand = tint(
        colors.gray,
        grain(q * 0.8) > 0.39 ? colors.fracture : colors.rose,
        0.39 + 0.35 * f,
      );
      const sx = (0.57 + g * 1.6) * (level === 0 ? 1.13 : 1);
      debris(
        out,
        a,
        b,
        footing(a, b) - 0.145,
        sx,
        0.56 + f * 1.1,
        0.27 + f * 0.67,
        q * 0.73,
        sand,
        level,
      );
    }
  }
  if (level < 2) return;
  const [a] = site.profile[0],
    [b] = site.profile.at(-1);
  for (let i = 0; i < Math.ceil((b - a) * 1.1); i += 1) {
    const x = a + i * 0.89,
      z = (grain(i * 0.41) < 0.5 ? -1 : 1) * (0.91 + 0.27 * grain(i * 0.59));
    const h = top(x);
    const door = doors.some((p) => x > p.a - 0.7 && x < p.b + 0.7);
    if (!door && h > 0.3) {
      debris(
        out,
        x,
        z,
        footing(x, z) - 0.18,
        0.49 + 0.57 * grain(i * 0.31),
        0.54,
        0.22 + 0.25 * grain(i * 0.58),
        i * 0.22,
        colors.gray,
        level,
      );
      if ((h < 4.4 || x > 6.7) && i % 2 !== 0)
        debris(
          out,
          x,
          z * 0.36,
          footing(x, z * 0.36) + h - 0.24,
          0.59,
          0.73,
          0.21 + 0.26 * grain(i),
          i * 0.42,
          colors.light,
          level,
        );
    }
  }
}

function build(out, level) {
  core(out, level);
  returns(out, level);
  moldings(out, level);
  courses(out, level);
  rubble(out, level);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
