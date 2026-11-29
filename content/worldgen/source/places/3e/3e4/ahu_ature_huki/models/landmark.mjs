import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tuff: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  wall: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  rubble: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.99 },
};

const tau = 2 * Math.PI;
const volcanicTuff = rgb('746658');
const slab = rgb('746b5d');
const inner = rgb('5c5447');
const tone = (color, f) => color.map((v) => v * f);
const peak = (v, m, w) => Math.max(0, 1 - Math.abs(v - m) / w);
const { center, axis, front, shape, baseGrades, centerGrade, moaiHeight, moaiBaseWidth } = site;
const P = (u, y, v) => [
  center[0] + u * axis[0] + v * front[0],
  y,
  center[1] + u * axis[1] + v * front[1],
];

function grade(u, v) {
  const x = u + 6,
    z = v + 4,
    i = Math.floor(x),
    j = Math.floor(z),
    a = x - i,
    b = z - j;
  return (
    (baseGrades[j][i] * (1 - a) + baseGrades[j][i + 1] * a) * (1 - b) +
    (baseGrades[j + 1][i] * (1 - a) + baseGrades[j + 1][i + 1] * a) * b
  );
}
const moundTop = (u, v) =>
  grade(u, v) +
  0.42 +
  0.24 * peak(u, 0, 2.6) * peak(v, 0, 1.8) +
  0.034 * Math.sin(u * 3.78 + v * 2.41);
const footY = centerGrade + 0.75;
function rubbleGrade(u, v) {
  for (let i = 0; i < shape.length; i++) {
    const [a, b] = shape[i],
      [c, d] = shape[(i + 1) % shape.length];
    const det = a * d - b * c;
    const left = (u * d - v * c) / det,
      right = (v * a - u * b) / det;
    if (left >= 0 && right >= 0 && left + right <= 1) {
      return (1 - left - right) * (footY - 0.09) + left * moundTop(a, b) + right * moundTop(c, d);
    }
  }
  return undefined;
}
const quad = (out, slot, a, b, c, d, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
};
function platform(out, level) {
  const top = shape.map(([u, v]) => P(u, moundTop(u, v), v));
  const dry = shape.map(([u, v]) => P(u, grade(u, v) - 0.24, v));
  for (let i = 0; i < shape.length; i++) {
    const j = (i + 1) % shape.length;
    const color = tone(inner, 0.94 + 0.07 * Math.sin(i * 4.72));
    quad(out, 'wall', dry[i], top[i], top[j], dry[j], color);
    tri(out, 'rubble', P(0, footY - 0.09, 0), top[j], top[i], color);
  }
  const baseRings = [
    [footY - 0.19, 0.96, 0.74],
    [footY - 0.118, 1.015, 0.78],
    [footY - 0.037, 1.035, 0.7],
    [footY, 0.88, 0.611],
  ];
  loft(
    out,
    'wall',
    baseRings.map(([y, rx, rz]) =>
      [
        [-0.82, 1],
        [0.77, 1],
        [1, 0.64],
        [1, -0.62],
        [0.76, -1],
        [-0.77, -1],
        [-1, -0.67],
        [-1, 0.68],
      ].map(([u, v]) => P(u * rx, y, v * rz)),
    ),
    tone(slab, 0.95),
  );
  if (level === 0) return;
  const stations = [-4.45, -3.55, -2.69, -1.93, -1.09, -0.25, 0.5, 1.27, 2.03, 2.88, 3.67, 4.19];
  for (let i = 1; i < stations.length; i++) {
    const u0 = stations[i - 1] + 0.019,
      u1 = stations[i] - 0.019;
    const v = (u) => 2.489 - (u + 4.49) * 0.0333;
    const A = (u, r, t) => P(u, moundTop(u, v(u)) - 0.56 + r, v(u) + t);
    const a = A(u0, 0, 0.011),
      b = A(u1, 0, 0.011),
      c = A(u1, 0.53, 0.022),
      d = A(u0, 0.48, 0.022);
    const mask = 0.06 + 0.085 * Math.sin(i * 4.523);
    const p = [
      A(u0 + 0.04, 0.1, 0.054),
      A(u1 - 0.036, 0.104, 0.048),
      A(u1 - 0.029, 0.44 + mask, 0.07),
      A(u0 + 0.04, 0.44 + mask, 0.069),
    ];
    const color = tone(slab, 0.85 + 0.16 * Math.sin(i * 3.93));
    quad(out, 'wall', ...p, color);
    quad(out, 'wall', a, b, p[1], p[0], color);
    quad(out, 'wall', b, c, p[2], p[1], color);
    quad(out, 'wall', c, d, p[3], p[2], color);
    quad(out, 'wall', d, a, p[0], p[3], color);
  }
  const step = [0, 1.1, 0.63, 0.43][level];
  let k = 0;
  for (let v = -2.01; v < 2.23; v += step) {
    for (let u = -4.56; u < 4.44; u += step) {
      k++;
      const x = u + 0.26 * step * Math.cos(k * 5.63),
        z = v + 0.21 * step * Math.sin(k * 4.13);
      if (x * x + z * z < 0.97) continue;
      const h = rubbleGrade(x, z);
      if (h === undefined) continue;
      const r = step * (0.39 + 0.125 * (0.5 + 0.5 * Math.sin(k * 2.64)));
      const n = level === 1 ? 4 : level === 2 ? 6 : 8;
      const ring = Array.from({ length: n }, (_, i) => {
        const a = k * 0.94 - (i * tau) / n,
          rr = r * (0.86 + 0.19 * Math.cos(k * 3.14 + i * 6.24));
        return P(x + rr * Math.cos(a), h - 0.029, z + rr * 0.78 * Math.sin(a));
      });
      const crown = P(x + r * 0.13, h + r * 0.56, z - r * 0.11);
      const tint = tone(k % 4 === 0 ? slab : inner, 0.86 + 0.2 * Math.sin(k * 9.91));
      for (let i = 0; i < n; i++) tri(out, 'rubble', ring[i], ring[(i + 1) % n], crown, tint);
    }
  }
}

// Height fraction, shoulder width, depth, forward bend, nose and orbit relief.
// Ature Huki has an unusually short, wide crown over a thick torso.
const sculpture = [
  [0, 0.77, 0.54, 0.01, 0, 0],
  [0.028, 0.84, 0.6, 0.01, 0, 0],
  [0.092, 0.88, 0.65, 0.01, 0, 0],
  [0.157, 0.91, 0.68, 0.03, 0, 0],
  [0.248, 0.94, 0.69, 0.022, 0, 0],
  [0.342, 0.96, 0.63, 0.005, 0, 0],
  [0.431, 1, 0.65, -0.013, 0, 0],
  [0.508, 1.02, 0.63, -0.025, 0, 0],
  [0.581, 0.98, 0.6, -0.031, 0, 0],
  [0.641, 0.87, 0.58, -0.017, 0, 0],
  [0.682, 0.56, 0.49, 0.018, 0.018, 0],
  [0.706, 0.61, 0.56, 0.061, 0.034, 0],
  [0.739, 0.71, 0.61, 0.053, 0.071, 0],
  [0.774, 0.74, 0.63, 0.048, 0.052, 0],
  [0.803, 0.74, 0.62, 0.041, 0.12, 0.008],
  [0.828, 0.75, 0.61, 0.039, 0.16, 0.026],
  [0.865, 0.77, 0.6, 0.035, 0.13, 0.105],
  [0.899, 0.76, 0.59, 0.029, 0.075, 0.114],
  [0.916, 0.77, 0.67, 0.03, 0.052, -0.041],
  [0.945, 0.75, 0.64, 0.027, 0.029, -0.02],
  [0.975, 0.72, 0.6, 0.019, 0.014, 0],
  [1, 0.66, 0.55, 0.015, 0, 0],
];
const profile = [
  [0, 4, 7, 9, 11, 14, 18, 21],
  [0, 2, 4, 7, 9, 10, 11, 13, 15, 17, 18, 20, 21],
  [0, 1, 2, 4, 5, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21],
  sculpture.map((_, i) => i),
];
function statue(out, level) {
  const sides = [7, 10, 16, 24][level];
  const rings = profile[level].map((index) => {
    const [y, r, d, bend, nose, eye] = sculpture[index];
    return Array.from({ length: sides }, (_, i) => {
      const a = Math.PI / 2 - (i * tau) / sides;
      const c = Math.cos(a),
        s = Math.sin(a),
        absolute = Math.abs(c);
      const square = Math.sign(c) * Math.pow(absolute, 0.84);
      const arm = peak(y, 0.425, 0.27) * peak(absolute, 0.83, 0.28) * 0.083;
      const hand = peak(y, 0.163, 0.132) * peak(absolute, 0.58, 0.32) * 0.028;
      const boulderShoulder = 0.025 * Math.sin(i * 8.38 + index * 2.65) * r;
      const brokenEar = 0.065 * peak(s, 0.29, 0.32) * peak(y, 0.852, 0.117) * (c > 0 ? 0.71 : 1.04);
      const face =
        Math.max(0, s) *
        (nose * peak(absolute, 0.055, 0.29) - eye * 0.67 * peak(absolute, 0.46, 0.36) + arm + hand);
      const chipped = level >= 2 ? 0.01 * Math.sin(i * 5.21 + index * 3.97) : 0;
      const lean = 0.06 * Math.pow(y, 1.53);
      return P(
        (square * (boulderShoulder + r + brokenEar) * moaiBaseWidth) / 2 - lean + chipped,
        footY + moaiHeight * y - y * 0.034 * c + chipped,
        0.702 * d * s + bend + face + chipped,
      );
    });
  });
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      quad(out, 'tuff', rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i], volcanicTuff);
    }
  }
  for (const [ring, reverse] of [
    [rings[0], true],
    [rings.at(-1), false],
  ]) {
    const middle = ring[0].map((_, axis) => ring.reduce((sum, p) => sum + p[axis], 0) / sides);
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      tri(out, 'tuff', middle, ring[reverse ? k : i], ring[reverse ? i : k], volcanicTuff);
    }
  }
}

function build(out, level) {
  platform(out, level);
  statue(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
