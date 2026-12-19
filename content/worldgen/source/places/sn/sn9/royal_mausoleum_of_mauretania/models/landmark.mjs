import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../mausoleum-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  limestone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.98 },
  core: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  apron: { slot: 'foundation', graph: 'gravel', roughness: 1 },
};
const [cx, cz] = site.center;
const grade = site.baseLevel,
  tau = Math.PI * 2;
const sandstone = [0.545, 0.349, 0.2],
  darkSandstone = [0.419, 0.263, 0.144];
const cutStone = [0.622, 0.459, 0.303],
  rock = [0.411, 0.295, 0.199];
const recess = [0.201, 0.139, 0.075],
  grit = [0.384, 0.323, 0.248];
const scaled = (color, amount) => color.map((v) => v * amount);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (a, b, t) => a + (b - a) * t;
function random(seed) {
  let value = Math.imul(seed + 19317, 0x6eed0e9d);
  value = Math.imul(value ^ (value >>> 13), 0x3b9aca07);
  return ((value ^ (value >>> 15)) >>> 0) / 4294967295;
}
const around = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const smooth = (p) => {
  const s = clamp(p, 0, 1);
  return s * s * (3 - 2 * s);
};
function exposed(theta) {
  const southEast = smooth((1.24 - Math.abs(around(theta, 1.19))) / 0.63);
  const oldLoss = 0.47 * smooth((0.72 - Math.abs(around(theta, 3.76))) / 0.57);
  return clamp(southEast + oldLoss, 0, 1);
}
const p = (radius, theta, y) => [
  cx + radius * Math.cos(theta),
  grade + y,
  cz + radius * Math.sin(theta),
];
const angle = (i, n) => (i * tau) / n;
function panel(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}
function wall(out, slot, a, b, r0, r1, y0, y1, color) {
  panel(out, slot, p(r0, b, y0), p(r0, a, y0), p(r1, a, y1), p(r1, b, y1), color);
}
function lip(out, slot, a, b, r0, r1, y0, y1, color) {
  panel(out, slot, p(r0, a, y0), p(r1, a, y1), p(r1, b, y1), p(r0, b, y0), color);
}

function apron(out, stage) {
  const slices = [30, 30, 36, 60][stage],
    sample = (n) => {
      const q = (n / slices) * 60,
        i = Math.floor(q),
        f = q - i;
      return lerp(site.apronGrades[i % 60], site.apronGrades[(i + 1) % 60], f) - grade - 0.015;
    };
  for (let i = 0; i < slices; i++) {
    const a = angle(i, slices),
      b = angle(i + 1, slices);
    tri(out, 'apron', p(0, 0, -0.072), p(32.13, b, -0.064), p(32.13, a, -0.064), grit);
    panel(
      out,
      'apron',
      p(site.apronRadius, a, sample(i)),
      p(32.12, a, -0.066),
      p(32.12, b, -0.066),
      p(site.apronRadius, b, sample(i + 1)),
      scaled(grit, 0.957 + 0.076 * random(i * 412)),
    );
  }
}
function foundation(out, stage) {
  const n = [16, 30, 54, 84][stage],
    layers = stage === 0 ? 3 : 4;
  const bandRows = [-0.25, 0.39, 0.82, 1.25, 1.74];
  for (let i = 0; i < layers; i++) {
    const y0 = bandRows[i],
      y1 = bandRows[i + 1],
      r = 32.12 - 0.5 * i;
    for (let j = 0; j < n; j++) {
      const a = angle(j, n),
        b = angle(j + 1, n),
        c = scaled(cutStone, 0.81 + 0.22 * random(i * 811 + j * 273));
      const jigsaw = stage >= 2 ? 0.064 * (random(j * 83 + i * 41) - 0.4) : 0;
      wall(out, 'limestone', a, b, r + jigsaw, r + jigsaw, y0, y1, c);
      lip(out, 'limestone', a, b, r + jigsaw, r - 0.5, y1, y1, scaled(c, 1.07));
    }
  }
}
function body(out, stage) {
  const sectors = [24, 40, 60, 90][stage];
  const base = stage === 0 ? 1.23 : 1.74,
    y1 = 11.97;
  for (let i = 0; i < sectors; i++) {
    const a = angle(i, sectors),
      b = angle(i + 1, sectors),
      t = (a + b) * 0.5;
    const ruin = exposed(t);
    const key = i * 273 + 17;
    const façade = 11.7 - ruin * (4.65 + 0.52 * random(key));
    const intactR = 29.95 - 0.045 * ruin,
      seamR = 29.78 - ruin * 2.59;
    wall(
      out,
      'ashlar',
      a,
      b,
      intactR,
      intactR,
      base,
      façade,
      scaled(sandstone, 0.87 + 0.24 * random(key + 39)),
    );
    if (ruin > 0.002) {
      lip(
        out,
        'limestone',
        a,
        b,
        intactR,
        seamR,
        façade,
        façade,
        scaled(cutStone, 0.79 + 0.19 * random(key + 58)),
      );
      wall(
        out,
        'core',
        a,
        b,
        seamR,
        30.1 - ruin * 2.31,
        façade - 0.035,
        y1 + 0.1,
        scaled(darkSandstone, 0.83 + 0.28 * random(key + 61)),
      );
    } else {
      wall(
        out,
        'ashlar',
        a,
        b,
        intactR,
        30.12,
        façade,
        y1 + 0.08,
        scaled(cutStone, 0.88 + 0.19 * random(key + 53)),
      );
    }
    if (stage === 0) continue;
    const count = stage === 1 ? 4 : stage === 2 ? 8 : 13;
    for (let j = 0; j < count; j++) {
      const y0 = lerp(base, façade, j / count),
        y = lerp(base, façade, (j + 1) / count);
      const blocks = stage === 1 ? 1 : 2;
      for (let k = 0; k < blocks; k++) {
        const seed = key + j * 385 + k * 461;
        const start = lerp(a, b, (k + 0.026 + 0.026 * random(seed)) / blocks),
          end = lerp(a, b, (k + 0.971) / blocks);
        const d = intactR + 0.023 + (stage >= 2 ? 0.085 * random(seed + 73) : 0);
        const color = scaled(sandstone, 0.7 + 0.5 * random(seed));
        const lower = y0 + 0.028 + 0.037 * random(seed + 83),
          upper = y - 0.024 - 0.037 * random(seed + 39);
        wall(out, 'ashlar', start, end, d, d, lower, upper, color);
        if (stage >= 3) {
          const m = (start + end) * 0.5;
          const e = d + 0.044 + random(seed + 23) * 0.057;
          const A = p(d, start, lower),
            B = p(d, end, lower),
            C = p(d, end, upper),
            D = p(d, start, upper);
          const peak = p(e, m, lerp(lower, upper, 0.42 + 0.17 * random(seed + 89)));
          if (random(seed + 761) < 0.26) {
            tri(out, 'ashlar', B, A, peak, color);
            tri(out, 'ashlar', A, D, peak, scaled(color, 0.94));
            tri(out, 'ashlar', D, C, peak, scaled(color, 1.1));
            tri(out, 'ashlar', C, B, peak, scaled(color, 0.96));
          }
        }
      }
    }
    if (ruin > 0.1 && stage >= 2) {
      const rows = stage === 2 ? 5 : 10;
      for (let j = 0; j < rows; j++) {
        const key2 = key + j * 677,
          t0 = (j + 0.022) / rows,
          t1 = (j + 0.92) / rows;
        const d = lerp(seamR, 30.1 - ruin * 2.31, t0) + 0.06 + random(key2 + 11) * 0.21;
        const a0 = lerp(a, b, 0.06 + 0.1 * random(key2 + 49)),
          b0 = lerp(a, b, 0.89 - 0.13 * random(key2 + 26));
        wall(
          out,
          'core',
          a0,
          b0,
          d,
          d,
          lerp(façade, y1, t0),
          lerp(façade, y1, t1),
          scaled(rock, 0.79 + 0.32 * random(key2 + 17)),
        );
      }
    }
    if (ruin < 0.39 && stage >= 1) {
      const y = façade - 0.48;
      wall(out, 'limestone', a, b, 30.15, 30.27, y, y + 0.36, cutStone);
      wall(out, 'limestone', a, b, 30.27, 30.21, y + 0.36, y + 0.72, scaled(cutStone, 1.06));
    }
  }
}
function roof(out, stage) {
  const steps = [6, 14, 33, 33][stage],
    div = [12, 23, 44, 84][stage];
  const start = 12.14,
    top = 32.4;
  for (let i = 0; i < div; i++) {
    const t0 = angle(i, div),
      t1 = angle(i + 1, div);
    const r0 = 29.48 - exposed(t0) * 2.12,
      r1 = 29.48 - exposed(t1) * 2.12;
    const color = scaled(darkSandstone, 0.9 + 0.14 * random(i * 449));
    panel(out, 'core', p(r1, t1, 1.18), p(r0, t0, 1.18), p(r0, t0, 12.51), p(r1, t1, 12.51), color);
  }
  const ring = (theta, f, seed) => {
    const damage = exposed(theta);
    const w =
      lerp(29.77, 5.83, f) -
      damage * (2.11 * (1 - f)) +
      (f > 0.6 ? 0.84 * (f - 0.6) * Math.sin(theta * 5 + f * 8) : 0);
    const t =
      0.12 * Math.sin(theta * 12 + f * 7) + (f > 0.7 ? 0.42 * Math.sin(theta * 5 + f * 7) : 0);
    return [w + (stage >= 2 ? 0.08 * (random(seed) - 0.5) : 0), lerp(start, top, f) + t];
  };
  for (let i = 0; i < steps; i++) {
    const f = i / steps,
      f1 = (i + 1) / steps;
    for (let j = 0; j < div; j++) {
      const t0 = angle(j, div),
        t1 = angle(j + 1, div),
        k = i * 703 + j * 889,
        t = (t0 + t1) * 0.5;
      const a = ring(t0, f, i * 719 + j * 31),
        b = ring(t1, f, i * 719 + ((j + 1) % div) * 31);
      const c = ring(t1, f1, (i + 1) * 719 + ((j + 1) % div) * 31),
        d = ring(t0, f1, (i + 1) * 719 + j * 31);
      const brickShade = scaled(rock, 0.78 + 0.35 * random(k + 70));
      const makeShelf = stage > 0 || i % 2 === 0;
      if (makeShelf) {
        panel(
          out,
          'core',
          p(b[0], t1, b[1]),
          p(a[0], t0, a[1]),
          p(a[0], t0, d[1]),
          p(b[0], t1, c[1]),
          brickShade,
        );
        panel(
          out,
          'limestone',
          p(a[0], t0, d[1]),
          p(d[0], t0, d[1]),
          p(c[0], t1, c[1]),
          p(b[0], t1, c[1]),
          scaled(brickShade, 1.09),
        );
      } else
        panel(
          out,
          'core',
          p(b[0], t1, b[1]),
          p(a[0], t0, a[1]),
          p(d[0], t0, d[1]),
          p(c[0], t1, c[1]),
          brickShade,
        );
      if (stage >= 2 && (stage === 3 || random(k + 95) < 0.33)) {
        const a1 = lerp(t0, t1, 0.055 + 0.046 * random(k + 91)),
          b1 = lerp(t0, t1, 0.954 - 0.06 * random(k + 200));
        const lower = lerp(a[1] + 0.025, b[1] + 0.035, 0.5),
          upper = lerp(c[1] - 0.034, d[1] - 0.025, 0.5);
        const rad = lerp(a[0], b[0], 0.5) + 0.026 + 0.21 * random(k + 163);
        wall(
          out,
          'core',
          a1,
          b1,
          rad,
          rad - 0.045,
          lower,
          upper,
          scaled(rock, 0.73 + 0.47 * random(k + 211)),
        );
      }
      if (i === steps - 1) {
        const h = top - 0.19;
        tri(
          out,
          'limestone',
          p(0, 0, h),
          p(c[0], t1, c[1]),
          p(d[0], t0, d[1]),
          scaled(rock, 1.015),
        );
      }
    }
  }
}
function column(out, theta, stage, key) {
  const ruin = exposed(theta);
  const cap = 10.9 - ruin * (4.95 + 0.69 * random(key + 37));
  const base = 2.01;
  const f = facade(site.center, [Math.sin(theta), -Math.cos(theta)]);
  const y0 = grade + base,
    y1 = grade + cap;
  if (stage < 2) {
    fbox(
      out,
      'limestone',
      f,
      -0.31,
      0.31,
      y0,
      y1,
      29.8,
      30.58,
      scaled(cutStone, 0.86 + 0.14 * random(key)),
    );
    if (stage === 1) {
      fbox(
        out,
        'limestone',
        f,
        -0.51,
        0.51,
        y1 - 0.07,
        y1 + 0.21,
        29.7,
        30.67,
        scaled(cutStone, 0.95),
      );
    }
    return;
  }
  const sides = stage === 2 ? 6 : 10;
  const shape = [
    [base, 0.459],
    [base + 0.22, 0.424],
    [base + 0.39, 0.384],
    [cap - 0.44, 0.345],
    [cap - 0.14, 0.401],
    [cap + 0.085, 0.429],
  ];
  for (let h = 0; h < shape.length - 1; h++) {
    const [ay, ar] = shape[h],
      [by, br] = shape[h + 1];
    const at = (u, r, y) => f.P(r * Math.sin(u), grade + y, 30.033 + r * Math.cos(u));
    for (let j = 0; j < sides; j++) {
      const a = lerp(-Math.PI * 0.61, Math.PI * 0.61, j / sides),
        b = lerp(-Math.PI * 0.61, Math.PI * 0.61, (j + 1) / sides);
      const color = scaled(cutStone, 0.88 + 0.2 * random(key + h * 101 + j * 71));
      quad4(out, 'limestone', at(a, ar, ay), at(b, ar, ay), at(b, br, by), at(a, br, by), color);
    }
  }
  fbox(
    out,
    'limestone',
    f,
    -0.54,
    0.54,
    y0 - 0.28,
    y0 + 0.055,
    29.53,
    30.67,
    scaled(cutStone, 0.91),
  );
  if (ruin < 0.33) {
    fbox(out, 'limestone', f, -0.58, 0.58, y1 - 0.04, y1 + 0.28, 29.7, 30.59, cutStone);
    if (stage >= 3) {
      // Short recessed arcs suggest what remains of the weathered Ionic capitals.
      for (const side of [-1, 1]) {
        const at = (j, r) => {
          const a = (j * Math.PI) / 5;
          return f.P(side * 0.34 + r * Math.cos(a), y1 + 0.104 + r * Math.sin(a), 30.623);
        };
        for (let j = 0; j < 10; j++)
          quad4(
            out,
            'ashlar',
            at(j, 0.117),
            at(j + 1, 0.117),
            at(j + 1, 0.15),
            at(j, 0.15),
            scaled(darkSandstone, 0.95),
          );
      }
    }
  } else {
    fbox(out, 'core', f, -0.29, 0.27, y1 - 0.08, y1 + 0.073, 29.78, 30.46, scaled(rock, 1.04));
  }
}
function portal(out, t, stage, identity) {
  const ruin = exposed(t),
    f = facade(site.center, [Math.sin(t), -Math.cos(t)]);
  const y0 = grade + 1.8,
    h = clamp(8.75 - ruin * 3.81, 4.7, 8.75);
  const a = 29.85,
    b = 30.39;
  fbox(out, 'limestone', f, -1.38, 1.38, y0 + 0.1, y0 + h + 0.27, a, b, scaled(cutStone, 0.91));
  if (stage === 0) return;
  const left = -1.19,
    right = 1.19,
    lo = y0 + 0.13,
    hi = y0 + h - 0.14;
  const frame = (u0, u1, p0, p1, thin) =>
    fbox(out, 'limestone', f, u0, u1, p0, p1, b - 0.06, b + thin, cutStone);
  frame(left - 0.19, left, lo, hi, 0.145);
  frame(right, right + 0.19, lo, hi, 0.145);
  frame(left - 0.22, right + 0.22, hi, hi + 0.24, 0.172);
  frame(left - 0.25, right + 0.25, lo - 0.2, lo, 0.133);
  fbox(
    out,
    'ashlar',
    f,
    left + 0.028,
    right - 0.029,
    lo + 0.056,
    hi - 0.057,
    b - 0.039,
    b + 0.003,
    scaled(sandstone, 0.91),
  );
  if (stage >= 2) {
    frame(-0.115, 0.13, lo + 0.08, hi - 0.03, 0.071);
    frame(left + 0.06, right - 0.06, lo + h * 0.59, lo + h * 0.59 + 0.2, 0.072);
    if (identity === 0) {
      fbox(out, 'core', f, -0.49, 0.49, grade + 0.065, grade + 1.12, 31.3, 31.64, recess);
      frame(-0.63, -0.49, grade + 0.06, grade + 1.31, 1.34);
      frame(0.49, 0.63, grade + 0.06, grade + 1.31, 1.34);
    }
  }
}
function build(out, stage) {
  apron(out, stage);
  foundation(out, stage);
  body(out, stage);
  roof(out, stage);
  for (let i = 0; i < 60; i++) {
    if (stage === 0 && i % 3 !== 0) continue;
    const t = ((i + 0.5) * tau) / 60;
    column(out, t, stage, i * 167 + 31);
  }
  for (let i = 0; i < 4; i++) portal(out, i * Math.PI * 0.5, stage, i);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -9, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -9, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -9, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -9 });
export const buildMaster = buildCloseup;
