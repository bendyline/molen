import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  slab: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.94 },
};
const { axis, front, grade, targets } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const detail = (i) => ((i * 31 + 19 + (i % 7) * 29) % 73) / 72;
const red = rgb('9e7757'),
  tan = rgb('b39472'),
  rust = rgb('946a53');
const shadow = rgb('6c5f4f'),
  moss = rgb('797451'),
  weather = rgb('8e7a64');

function ground(u, v) {
  const x = (u - grade.origin[0]) / grade.spacing,
    z = (v - grade.origin[1]) / grade.spacing;
  const i = Math.floor(x),
    j = Math.floor(z);
  return lerp(
    lerp(grade.values[j][i], grade.values[j][i + 1], x - i),
    lerp(grade.values[j + 1][i], grade.values[j + 1][i + 1], x - i),
    z - j,
  );
}

function rock(out, slot, x, v, y, h, width, length, seed, level, c) {
  const b = Math.min(width, length) * (level > 0 ? 0.11 + detail(seed) * 0.06 : 0.02);
  const a = width * 0.5,
    d = length * 0.5;
  const plan = [
    [-a + b, -d],
    [a - b, -d],
    [a, -d + b],
    [a, d - b],
    [a - b, d],
    [-a + b, d],
    [-a, d - b],
    [-a, -d + b],
  ];
  const lean = (detail(seed + 3) - 0.46) * 0.08;
  const rings = plan.map(([x, z], i) => [x, z, i]);
  const low = rings.map(([u, v0]) => P(x + u, y, v + v0));
  const high = rings.map(([u, v0, i]) =>
    P(
      x + u * 0.96 + lean,
      y + h + (detail(i + seed * 2) - 0.48) * Math.min(0.06, h * 0.28),
      v + v0 * 0.94,
    ),
  );
  for (let i = 0; i < rings.length; i++) {
    const j = (i + 1) % rings.length;
    quad4(out, slot, low[i], high[i], high[j], low[j], mix(c, shadow, detail(seed + i) * 0.41));
  }
  const middle = P(x + lean, y + h + 0.008, v);
  for (let i = 0; i < high.length; i++)
    tri(
      out,
      slot,
      middle,
      high[(i + 1) % high.length],
      high[i],
      mix(c, moss, detail(seed + i + 4) * 0.32),
    );
}

function stairs(out, level) {
  const [u, v] = targets.stepCenter;
  const rows = 3;
  const half = 4.13,
    depth = 0.63;
  for (let i = 0; i < rows; i++) {
    const a = v - 0.98 + i * depth,
      b = a + depth + 0.12;
    const y = 0.2 + i * 0.17;
    const width = half - i * 0.2;
    const pieces = [2, 4, 6, 8][level];
    for (let j = 0; j < pieces; j++) {
      const left = u - width + (j / pieces) * width * 2;
      const right = u - width + ((j + 1) / pieces) * width * 2;
      const dent = level > 0 ? detail(i * 8 + j) * 0.085 : 0;
      const x0 = left + 0.013,
        x1 = right - 0.014;
      const near0 = a + dent,
        near1 = a + dent * 0.28;
      const y0 = ground(x0, a) + y + 0.035,
        y1 = ground(x1, a) + y + 0.021;
      const A = P(x0, y0, near0),
        B = P(x1, y1, near1);
      const C = P(x1, y1 + 0.018, b),
        D = P(x0, y0 + 0.03, b);
      const black = mix(shadow, weather, 0.21 + detail(i + j) * 0.31),
        col = mix(rust, tan, 0.39 + detail(i * 13 + j + 2) * 0.55);
      tri(out, 'slab', A, D, C, col);
      tri(out, 'slab', A, C, B, col);
      quad4(out, 'rubble', A, B, P(x1, y1 - 0.28, near1), P(x0, y0 - 0.28, near0), black);
      if (level > 1) {
        const x = (left + right) * 0.5,
          t = (near0 + near1) * 0.5 + 0.06;
        const h = lerp(y0, y1, 0.5) + 0.018;
        const d = 0.03 + detail(j + i * 2) * 0.091;
        quad4(
          out,
          'ashlar',
          P(x - d, h, t),
          P(x + d * 0.66, h, t + 0.16),
          P(x + d, h, t + 0.04),
          P(x - d * 0.57, h, t - 0.03),
          mix(moss, weather, 0.23),
        );
      }
    }
  }
}

function pier(out, level) {
  const [u, v] = targets.pillarArea;
  const y = ground(u, v);
  rock(out, 'slab', u + 0.008, v, y - 0.17, 0.38, 1.27, 1.1, 3, level, weather);
  const stones = [0.28, 0.37, 0.35, 0.35, 0.34, 0.39, 0.29, 0.32, 0.28, 0.31];
  const groups =
    level === 0
      ? [
          [0, 3],
          [3, 6],
          [6, 8],
          [8, 10],
        ]
      : stones.map((_, i) => [i, i + 1]);
  let base = y + 0.2;
  for (const [i, j] of groups) {
    const h = stones.slice(i, j).reduce((a, b) => a + b, 0);
    const width = 1.06 - i * 0.033 + detail(i + 8) * 0.1;
    const x = u + (detail(i + 5) - 0.5) * 0.15,
      z = v + (detail(i * 7 + 6) - 0.5) * 0.092;
    const c = mix(
      i % 4 === 0 ? moss : rust,
      i % 3 === 0 ? weather : tan,
      0.34 + detail(i + 14) * 0.41,
    );
    rock(
      out,
      'ashlar',
      x,
      z,
      base - 0.047,
      Math.max(0.18, h + 0.062),
      width,
      1.04 - i * 0.025,
      i + 13,
      level,
      c,
    );
    base += h;
  }
}

function courses(out, level) {
  const remnants = [
    { span: [-11.78, -7.79], v: 8.87, depth: 1.12, top: [2.69, 3.34, 3.28, 2.64, 0.94] },
    { span: [-6.93, -2.18], v: 8.87, depth: 0.94, top: [0.57, 0.94, 0.7, 0.47, 0.34] },
    { span: [-12.43, -9.31], v: 4.26, depth: 0.9, top: [0.89, 0.64, 0.57, 0.45, 0.36] },
    { span: [-2.16, 0.71], v: 6.9, depth: 0.89, top: [0.35, 0.42, 0.72, 0.64, 0.27] },
  ];
  for (const [i, r] of remnants.entries()) {
    const [a, b] = r.span,
      n = level > 1 ? 8 : 5;
    const pitch = (b - a) / n;
    for (let j = 0; j < n; j++) {
      const u = a + (j + 0.5) * pitch,
        y = ground(u, r.v);
      const at = Math.min(r.top.length - 1, Math.round((j / (n - 1)) * (r.top.length - 1)));
      const top = r.top[at];
      const rows = level === 0 ? 1 : Math.max(1, Math.ceil(top / (level === 1 ? 0.67 : 0.36)));
      const h = (top + 0.15) / rows;
      if (level > 0)
        rock(
          out,
          'rubble',
          u,
          r.v,
          y - 0.18,
          top + 0.145,
          pitch * 1.145,
          r.depth * 0.82,
          i * 17 + j,
          0,
          mix(shadow, moss, 0.46),
        );
      for (let k = 0; k < rows; k++) {
        const q = detail(i * 17 + j * 13 + k * 19);
        rock(
          out,
          'rubble',
          u + (q - 0.5) * pitch * 0.081,
          r.v + (q - 0.5) * 0.12,
          y - 0.15 + k * h,
          h + 0.031,
          pitch * (0.89 + q * 0.1),
          r.depth * (0.92 + q * 0.092),
          i * 15 + j + k * 7,
          level,
          mix(q > 0.81 ? moss : shadow, q > 0.61 ? weather : red, 0.42 + q * 0.5),
        );
      }
    }
  }
  const fragments = [
    [-11.04, 6.56, 0.92],
    [-6.84, 7.4, 0.64],
    [-1.84, 7.67, 1.04],
    [-8.97, 6.58, 0.4],
    [-1.81, 4.43, 0.41],
  ];
  for (const [i, [u, v, height]] of fragments.entries()) {
    const y = ground(u, v);
    const n = level === 0 ? 1 : Math.ceil(height / 0.29);
    for (let k = 0; k < n; k++)
      rock(
        out,
        'ashlar',
        u + (detail(i + k) - 0.49) * 0.11,
        v,
        y - 0.11 + (k * (height + 0.12)) / n,
        ((height + 0.12) / n) * 0.97,
        0.6 + 0.04 * detail(k + i),
        0.62 + (i % 2) * 0.077,
        i * 21 + k,
        level,
        mix(shadow, tan, 0.39 + detail(i + k) * 0.34),
      );
  }
}

function exposedSurface(out, level) {
  if (!level) return;
  const outlines = [
    [-11.76, -7.67, 1.9, 3.85],
    [-1.82, 0.9, 2.1, 4.11],
    [-4.8, -2.71, 0.3, 1.28],
    [-10.27, -7.93, 6.27, 7.42],
  ];
  const segments = level === 1 ? 2 : 4;
  for (const [k, [left, right, a, b]] of outlines.entries()) {
    const width = (right - left) / segments;
    for (let i = 0; i < segments; i++) {
      const u = left + (i + 0.5) * width;
      const y = ground(u, (a + b) * 0.5);
      rock(
        out,
        'slab',
        u,
        (a + b) * 0.5 + 0.09 * detail(i + 7),
        y - 0.086,
        0.155,
        width * (0.91 + detail(i) * 0.06),
        (b - a) * (0.74 + detail(i + 3) * 0.19),
        29 + i + k * 17,
        level,
        mix(moss, tan, 0.37 + detail(i * k + 5) * 0.54),
      );
    }
  }
  if (level === 1) return;
  const count = level === 2 ? 15 : 23;
  for (let i = 0; i < count; i++) {
    const u = -12.05 + detail(i * 5 + 3) * 12.9;
    const v = 6.75 + detail(i * 7 + 2) * 2.5;
    const r = 0.21 + detail(i * 13 + 15) * 0.41;
    rock(
      out,
      'rubble',
      u,
      v,
      ground(u, v) - 0.035,
      0.15 + detail(i + 11) * 0.23,
      r,
      r * 0.89,
      19 + i * 3,
      level,
      mix(moss, red, 0.48 + detail(i + 7) * 0.42),
    );
  }
}

function model(out, level) {
  stairs(out, level);
  pier(out, level);
  courses(out, level);
  exposedSurface(out, level);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
