import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  tuff: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  scoria: { slot: 'roof', graph: 'stone_basalt_raw', roughness: 0.98 },
  wall: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  paving: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.99 },
  eye: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Restored eye insert',
    roughness: 0.89,
  },
};

const tau = 2 * Math.PI;
const tuff = rgb('897b67'),
  scoria = rgb('874e41'),
  charcoal = rgb('655e51');
const paving = rgb('7b715e'),
  ashlar = rgb('786f61'),
  chalk = rgb('e2dcc9'),
  pupil = rgb('593e31');
const tone = (color, f) => color.map((v) => v * f);
const peak = (v, m, w) => Math.max(0, 1 - Math.abs(v - m) / w);
const lerp = (a, b, t) => a + (b - a) * t;
const { axis, front, shape, grades, deckDatum, sculpture } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const quad = (out, slot, a, b, c, d, tint) => {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
};

function nativeGrade(u, v) {
  const x = u + 12,
    z = v + 3,
    i = Math.floor(x),
    j = Math.floor(z),
    a = x - i,
    b = z - j;
  return lerp(
    lerp(grades[j][i], grades[j][i + 1], a),
    lerp(grades[j + 1][i], grades[j + 1][i + 1], a),
    b,
  );
}
const deck = (u) => deckDatum - 0.0039 * u;
const capHeight = (u, v) => deck(u) - 0.27 * Math.min(1, Math.max(0, (v - 0.48) / 1.96));

function platform(out, level) {
  const [leftRear, rightRear, rightFront, leftFront] = shape;
  const stations = [0, 0.63, 1];
  const n = [4, 8, 16, 28][level];
  const loc = (column, t) => {
    const x = column / n;
    const a = leftRear.map((v, i) => lerp(v, rightRear[i], x));
    const b = leftFront.map((v, i) => lerp(v, rightFront[i], x));
    return a.map((v, i) => lerp(v, b[i], t));
  };
  const top = (column, t) => {
    const [u, v] = loc(column, t);
    return P(u, capHeight(u, v), v);
  };
  const foot = (column, t) => {
    const [u, v] = loc(column, t);
    return P(u, nativeGrade(u, v) - 0.23, v);
  };
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < stations.length; j++) {
      const a = stations[j - 1],
        b = stations[j];
      quad(
        out,
        'paving',
        top(i, a),
        top(i, b),
        top(i + 1, b),
        top(i + 1, a),
        tone(paving, 0.93 + 0.08 * Math.sin(i * 0.88 + j * 3.2)),
      );
    }
    quad(out, 'wall', foot(i, 0), top(i, 0), top(i + 1, 0), foot(i + 1, 0), charcoal);
    quad(out, 'wall', foot(i, 1), foot(i + 1, 1), top(i + 1, 1), top(i, 1), charcoal);
  }
  quad(out, 'wall', foot(0, 0), foot(0, 1), top(0, 1), top(0, 0), charcoal);
  quad(out, 'wall', foot(n, 0), top(n, 0), top(n, 1), foot(n, 1), charcoal);
  if (level === 0) return;
  const blocks = [0, 13, 19, 24][level];
  const depth = (col, t, layer) => {
    const [u, v] = loc(col, t);
    const y = lerp(nativeGrade(u, v) - 0.15, capHeight(u, v), layer);
    return P(u, y, v + (t - 0.5) * 0.008);
  };
  for (let i = 0; i < blocks; i++) {
    const x = (n / blocks) * i,
      w = n / blocks;
    for (const side of [0, 1]) {
      const courses = side === 0 && level >= 2 ? 2 : 1;
      const offset = (side - 0.5) * 0.2;
      const face = (column, layer) => {
        const [u, v] = loc(column, side);
        return P(u, lerp(nativeGrade(u, v) - 0.14, capHeight(u, v), layer), v + offset);
      };
      for (let j = 0; j < courses; j++) {
        const low = j / courses,
          high = (j + 1) / courses;
        const a = x + 0.07 * w,
          b = x + 0.93 * w;
        const body = [
          face(a, low + 0.044),
          face(b, low + 0.024),
          face(b - 0.045 * w, high - 0.042),
          face(a + 0.055 * w, high - 0.019),
        ];
        const wallEdge = [
          depth(a, side, low + 0.022),
          depth(b, side, low + 0.01),
          depth(b, side, high),
          depth(a, side, high),
        ];
        const tint = tone(ashlar, 0.83 + 0.13 * Math.sin(i * 1.56 + j * 5.84 + side));
        const faceQuad = (points) =>
          quad(out, 'wall', ...(side === 1 ? points : points.reverse()), tint);
        faceQuad(body);
        for (let k = 0; k < 4; k++) {
          const l = (k + 1) % 4;
          faceQuad([wallEdge[k], wallEdge[l], body[l], body[k]]);
        }
      }
    }
  }
  if (level < 2) return;
  const stride = level === 2 ? 0.66 : 0.39;
  let count = 0;
  for (let v = -2.17; v < 2.19; v += stride) {
    for (let u = -10.73; u < 10.72; u += stride) {
      count++;
      const x = u + stride * 0.22 * Math.cos(count * 4.45),
        z = v + stride * 0.19 * Math.sin(count * 7.74);
      if (Math.hypot(x - sculpture.u, z - sculpture.v) < 1.04) continue;
      const y = capHeight(x, z) - 0.021;
      const radius = stride * (0.31 + 0.12 * Math.sin(count * 6.7));
      const steps = level === 2 ? 5 : 7;
      const ring = Array.from({ length: steps }, (_, j) => {
        const a = (-j * tau) / steps + count * 0.61;
        return P(x + radius * Math.cos(a), y, z + radius * 0.9 * Math.sin(a));
      });
      const summit = P(x + 0.08 * radius, y + radius * 0.39, z + 0.08 * radius);
      const tint = tone(paving, 0.83 + 0.19 * Math.sin(count * 1.91));
      for (let j = 0; j < steps; j++)
        tri(out, 'paving', ring[j], ring[(j + 1) % steps], summit, tint);
    }
  }
}

// Fractions of the exposed statue height, half widths and profile depths
// are traced separately to keep the square jaw and belly in side elevation.
const rows = [
  [0, 0.7, 0.46, 0.009, 0, 0],
  [0.031, 0.74, 0.45, 0.008, 0, 0],
  [0.122, 0.76, 0.48, 0.009, 0, 0],
  [0.204, 0.79, 0.5, 0.019, 0, 0],
  [0.327, 0.82, 0.5, 0.017, 0, 0],
  [0.403, 0.81, 0.46, 0.009, 0, 0],
  [0.488, 0.75, 0.41, -0.012, 0, 0],
  [0.535, 0.67, 0.39, -0.019, 0, 0],
  [0.563, 0.52, 0.36, -0.016, 0, 0],
  [0.596, 0.56, 0.42, 0.028, 0, 0],
  [0.627, 0.62, 0.48, 0.073, 0.01, 0],
  [0.671, 0.65, 0.47, 0.081, 0.039, 0],
  [0.706, 0.66, 0.47, 0.063, 0.03, 0],
  [0.754, 0.66, 0.45, 0.056, 0.051, 0],
  [0.781, 0.66, 0.44, 0.061, 0.102, 0.008],
  [0.817, 0.67, 0.44, 0.065, 0.163, 0.025],
  [0.853, 0.66, 0.43, 0.059, 0.12, 0.055],
  [0.882, 0.68, 0.43, 0.046, 0.084, 0.063],
  [0.901, 0.69, 0.46, 0.049, 0.068, -0.02],
  [0.927, 0.68, 0.46, 0.045, 0.027, -0.024],
  [0.967, 0.67, 0.43, 0.031, 0.012, 0],
  [1, 0.6, 0.4, 0.015, 0, 0],
];
const profile = [
  [0, 3, 5, 8, 10, 13, 15, 18, 21],
  [0, 2, 4, 6, 8, 9, 11, 13, 14, 15, 17, 18, 20, 21],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
  rows.map((_, i) => i),
];

function eyes(out, facets, put, level) {
  const depth = (x, y) => {
    let best = -Infinity;
    for (const [a, b, c] of facets) {
      const ax = b[0] - a[0],
        ay = b[1] - a[1],
        bx = c[0] - a[0],
        by = c[1] - a[1];
      const det = ax * by - ay * bx;
      if (Math.abs(det) < 1e-10) continue;
      const t = ((x - a[0]) * by - (y - a[1]) * bx) / det;
      const u = ((y - a[1]) * ax - (x - a[0]) * ay) / det;
      if (t >= -1e-6 && u >= -1e-6 && t + u <= 1 + 1e-6)
        best = Math.max(best, a[2] + t * (b[2] - a[2]) + u * (c[2] - a[2]));
    }
    if (!Number.isFinite(best)) throw new Error('Eye geometry leaves the bounds of the moai face');
    return best;
  };
  const sections = [0, 8, 10, 14][level];
  const y0 = sculpture.height * 0.873;
  for (const side of [-1, 1]) {
    const ellipse = (x, y, rx, ry, offset, tint) => {
      const point = (u, v) => put([u, v, depth(u, v) + offset]);
      const mid = point(x, y);
      const ring = Array.from({ length: sections }, (_, j) => {
        const a = (j * tau) / sections;
        return point(x + Math.cos(a) * rx, y + Math.sin(a) * ry - side * 0.115 * Math.cos(a) * rx);
      });
      for (let j = 0; j < sections; j++)
        tri(out, 'eye', mid, ring[j], ring[(j + 1) % sections], tint);
    };
    ellipse(side * 0.264, y0, 0.133, 0.066, 0.021, chalk);
    ellipse(side * 0.254, y0 + 0.018, 0.052, 0.05, 0.035, pupil);
  }
}

function statue(out, level) {
  const { u, v, height, pukaoHeight, pukaoWidth } = sculpture;
  const foot = deck(u) + 0.134;
  const P0 = (x, y, z) => P(u + x, foot + y, v + z);
  const put = ([x, y, z]) => P0(x, y, z);
  const sides = [7, 12, 18, 26][level];
  const ring = profile[level].map((j) => {
    const [h, w, d, bend, nose, orbit] = rows[j];
    return Array.from({ length: sides }, (_, i) => {
      const phi = Math.PI / 2 - (i * tau) / sides;
      const c = Math.cos(phi),
        s = Math.sin(phi),
        a = Math.abs(c);
      const ear = 0.111 * peak(s, 0.21, 0.37) * peak(h, 0.81, 0.19);
      const arm = 0.064 * peak(h, 0.325, 0.3) * peak(a, 0.84, 0.29);
      const fingers = 0.037 * peak(h, 0.132, 0.091) * peak(a, 0.59, 0.34);
      const mouth = -0.02 * peak(h, 0.714, 0.027) * peak(a, 0.18, 0.48);
      const sculpt =
        nose * peak(a, 0.02, 0.43) - orbit * peak(a, 0.42, 0.34) + mouth + arm + fingers;
      const chip = level >= 2 ? 0.01 * Math.cos(i * 4.11 + j * 2.35) : 0;
      return [
        Math.sign(c) * Math.pow(a, 0.88) * (w + ear) + h * 0.045 + chip,
        height * h + h * 0.023 * c + chip,
        0.87 * d * s + bend + Math.max(0, s) * sculpt + chip,
      ];
    });
  });
  const facets = [];
  for (let j = 1; j < ring.length; j++) {
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides,
        a = ring[j - 1],
        b = ring[j];
      facets.push([a[i], a[k], b[k]], [a[i], b[k], b[i]]);
    }
  }
  for (const [points, down] of [
    [ring[0], true],
    [ring.at(-1), false],
  ]) {
    const y = points.reduce((sum, p) => sum + p[1], 0) / sides;
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      facets.push([[y * 0.01, y, 0], points[down ? j : i], points[down ? i : j]]);
    }
  }
  for (const f of facets) tri(out, 'tuff', ...f.map(put), tuff);
  if (level > 0) eyes(out, facets, put, level);

  const big = [
    [-0.035, 0.88],
    [0.055, 1],
    [0.67, 0.98],
    [0.765, 0.92],
    [0.794, 0.49],
    [0.92, 0.46],
    [1, 0.39],
  ];
  const cap = big.map(([h, r], j) =>
    Array.from({ length: sides }, (_, i) => {
      const a = Math.PI / 2 - (i * tau) / sides;
      const r0 = r * pukaoWidth * 0.5 * (1 + 0.018 * Math.sin(i * 2.98 + j * 0.35));
      return P0(
        0.037 + r0 * Math.cos(a),
        height - 0.045 + h * pukaoHeight,
        -0.069 + r0 * 0.895 * Math.sin(a),
      );
    }),
  );
  loft(out, 'scoria', cap, scoria);
  const rim = [
    [-0.145, 0.86, 0.64],
    [-0.07, 0.91, 0.69],
    [-0.015, 0.82, 0.59],
  ];
  const stones = rim.map(([y, x, z]) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 2 - (i * tau) / 8;
      return P0(x * Math.cos(a), y, z * Math.sin(a));
    }),
  );
  loft(out, 'wall', stones, charcoal);
}

function build(out, level) {
  platform(out, level);
  statue(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['paving'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['paving'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['paving'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['paving'] });
export const buildMaster = buildCloseup;
