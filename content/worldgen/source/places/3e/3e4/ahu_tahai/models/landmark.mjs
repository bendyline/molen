import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tuff: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  wall: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  rubble: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.99 },
  turf: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
};

const tau = 2 * Math.PI;
const tuff = rgb('81725e'),
  basalt = rgb('6f6455'),
  seam = rgb('544e41'),
  moss = rgb('7d7958');
const tint = (color, f) => color.map((v) => v * f);
const peak = (v, m, w) => Math.max(0, 1 - Math.abs(v - m) / w);
const lerp = (a, b, t) => a + (b - a) * t;
const { axis, front, shape, grades, deckDatum, sculpture } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const quad = (out, slot, a, b, c, d, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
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
const deck = (u, v, t) => deckDatum + 0.011 * u - 0.12 * t + 0.018 * Math.sin(u * 0.63 + v * 0.8);

function terrace(out, level) {
  const [leftRear, rightRear, rightFront, leftFront] = shape;
  const n = [4, 8, 16, 27][level];
  const plan = (i, t) => {
    const f = i / n;
    return [0, 1].map((a) =>
      lerp(lerp(leftRear[a], rightRear[a], f), lerp(leftFront[a], rightFront[a], f), t),
    );
  };
  const upper = (i, t) => {
    const [u, v] = plan(i, t);
    return P(u, deck(u, v, t), v);
  };
  const bottom = (i, t) => {
    const [u, v] = plan(i, t);
    return P(u, nativeGrade(u, v) - 0.23, v);
  };
  for (let i = 0; i < n; i++) {
    quad(
      out,
      'turf',
      upper(i, 0),
      upper(i, 0.5),
      upper(i + 1, 0.5),
      upper(i + 1, 0),
      tint(moss, 0.94 + 0.08 * Math.sin(i * 2.8)),
    );
    quad(
      out,
      'turf',
      upper(i, 0.5),
      upper(i, 1),
      upper(i + 1, 1),
      upper(i + 1, 0.5),
      tint(moss, 0.93 + 0.072 * Math.sin(i * 3.1 + 1.3)),
    );
    quad(out, 'wall', bottom(i, 0), upper(i, 0), upper(i + 1, 0), bottom(i + 1, 0), seam);
    quad(out, 'wall', bottom(i, 1), bottom(i + 1, 1), upper(i + 1, 1), upper(i, 1), seam);
  }
  quad(out, 'wall', bottom(0, 0), bottom(0, 1), upper(0, 1), upper(0, 0), seam);
  quad(out, 'wall', bottom(n, 0), upper(n, 0), upper(n, 1), bottom(n, 1), seam);
  if (level === 0) return;
  const count = [0, 18, 27, 40][level];
  for (const side of [0, 1]) {
    const courses = level >= 2 ? 2 : 1;
    for (let layer = 0; layer < courses; layer++) {
      const edge = (k) => {
        const r = k === 0 || k === count ? 0 : 0.29 * Math.sin(k * 4.25 + layer * 1.23);
        return ((k + r) * n) / count;
      };
      for (let k = 0; k < count; k++) {
        const lo = edge(k) + 0.013,
          hi = edge(k + 1) - 0.016;
        const lithic = (column, t, depth) => {
          const [u, v] = plan(column, side);
          const h = lerp(nativeGrade(u, v) - 0.18, deck(u, v, side), (layer + t) / courses);
          return P(u, h + 0.02 * Math.sin(u * 3.2 + t * 7.1), v + (side - 0.5) * 2 * depth);
        };
        const face = [
          lithic(lo + 0.032, 0.12, 0.07),
          lithic(hi - 0.031, 0.14, 0.05),
          lithic(hi - 0.04, 0.88, 0.072),
          lithic(lo + 0.051, 0.9, 0.058),
        ];
        const outer = [
          lithic(lo, 0.025, 0.007),
          lithic(hi, 0.033, 0.007),
          lithic(hi, 0.97, 0.012),
          lithic(lo, 0.95, 0.011),
        ];
        const color = tint(basalt, 0.86 + 0.14 * Math.sin(k * 4.32 + side * 1.28 + layer * 3.9));
        const draw = (p) => quad(out, 'wall', ...(side ? p : p.reverse()), color);
        draw(face);
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          draw([outer[i], outer[j], face[j], face[i]]);
        }
      }
    }
  }
  if (level < 2) return;
  const rowCount = level === 2 ? 5 : 10;
  const cols = level === 2 ? 32 : 53;
  let stone = 0;
  for (let row = 0; row < rowCount; row++) {
    for (let col = 0; col < cols; col++) {
      stone++;
      const variation = 0.5 + 0.5 * Math.sin(stone * 19.445);
      if (row > 1 && row < rowCount - 2 && variation > 0.57) continue;
      const i = (n * (col + 0.5 + 0.26 * Math.sin(stone * 5.32))) / cols,
        t = (row + 0.5 + 0.24 * Math.cos(stone * 3.86)) / rowCount;
      const [u, v] = plan(i, t);
      if (Math.hypot(u - sculpture.u, v - sculpture.v) < 1.12) continue;
      const y = deck(u, v, t) - 0.025;
      const r = (level === 2 ? 0.3 : 0.23) * (0.61 + 0.46 * variation);
      const sides = level === 2 ? 5 : 7;
      const ring = Array.from({ length: sides }, (_, s) => {
        const a = stone * 0.82 - (s * tau) / sides;
        const size = r * (0.84 + 0.14 * Math.cos(s * 2.96 + stone));
        return P(u + size * Math.cos(a), y, v + size * 0.84 * Math.sin(a));
      });
      const top = P(u + r * 0.13, y + r * 0.47, v - r * 0.13);
      const color = tint(basalt, 0.86 + 0.18 * Math.sin(stone * 2.98));
      for (let s = 0; s < sides; s++)
        tri(out, 'rubble', ring[s], ring[(s + 1) % sides], top, color);
    }
  }
}

// The head overhangs a broad, uninterrupted neck and belly. The surviving
// brow, oxide-colored ear scars and projecting nose are all part of one mesh.
const outline = [
  [0, 0.73, 0.47, -0.083, 0, 0],
  [0.028, 0.77, 0.51, -0.068, 0, 0],
  [0.085, 0.82, 0.53, -0.047, 0, 0],
  [0.141, 0.85, 0.55, -0.037, 0, 0],
  [0.242, 0.9, 0.56, -0.022, 0, 0],
  [0.335, 0.87, 0.54, -0.014, 0, 0],
  [0.412, 0.8, 0.49, -0.021, 0, 0],
  [0.485, 0.68, 0.44, -0.026, 0, 0],
  [0.535, 0.619, 0.422, -0.031, 0, 0],
  [0.575, 0.61, 0.41, -0.014, 0, 0],
  [0.608, 0.62, 0.43, -0.009, 0.017, 0],
  [0.634, 0.68, 0.49, 0.069, 0.014, 0],
  [0.657, 0.7, 0.51, 0.09, 0.027, 0],
  [0.694, 0.71, 0.51, 0.077, 0.034, 0],
  [0.733, 0.73, 0.497, 0.058, 0.064, 0],
  [0.773, 0.735, 0.48, 0.052, 0.164, 0.013],
  [0.797, 0.726, 0.477, 0.05, 0.239, 0.024],
  [0.829, 0.713, 0.464, 0.05, 0.206, 0.057],
  [0.866, 0.704, 0.459, 0.044, 0.139, 0.074],
  [0.892, 0.71, 0.455, 0.041, 0.079, 0.079],
  [0.917, 0.73, 0.47, 0.043, 0.048, -0.028],
  [0.946, 0.72, 0.468, 0.037, 0.027, -0.016],
  [0.971, 0.66, 0.434, 0.022, 0.013, 0],
  [1, 0.53, 0.36, 0.014, 0, 0],
];
const profiles = [
  [0, 3, 5, 8, 11, 14, 16, 20, 23],
  [0, 2, 4, 6, 8, 10, 11, 13, 15, 16, 18, 20, 22, 23],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
  outline.map((_, i) => i),
];

function statue(out, level) {
  const { u, v, height } = sculpture;
  const foot = deck(u, v, 0.36) + 0.33;
  const R = (a, y, b) => P(u + a, foot + y, v + b);
  const sides = [7, 11, 19, 27][level];
  const rings = profiles[level].map((j) => {
    const [h, w, d, bend, nose, eyelid] = outline[j];
    return Array.from({ length: sides }, (_, i) => {
      const a = Math.PI / 2 - (i * tau) / sides;
      const c = Math.cos(a),
        s = Math.sin(a),
        q = Math.abs(c);
      const ear = 0.075 * peak(s, 0.24, 0.38) * peak(h, 0.825, 0.153) * (c < 0 ? 1 : 0.77);
      const shoulder = 0.085 * peak(h, 0.326, 0.31) * peak(q, 0.86, 0.29);
      const lips = -0.018 * peak(h, 0.735, 0.036) * peak(q, 0.11, 0.48);
      const facial = nose * peak(q, 0.02, 0.38) - eyelid * peak(q, 0.46, 0.41) + lips + shoulder;
      const grain = level >= 2 ? 0.014 * Math.cos(i * 2.19 + j * 6.11) : 0;
      return R(
        c * (w + ear + grain) + 0.067 * Math.pow(h, 1.44),
        height * h + 0.032 * h * c + grain,
        d * s + bend + Math.max(0, s) * facial + 0.057 * Math.pow(h, 1.67) + grain,
      );
    });
  });
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      const tone = tint(tuff, 0.95 + 0.059 * Math.sin(i * 2.42 + j * 1.72));
      quad(out, 'tuff', rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i], tone);
    }
  }
  for (const [ring, down] of [
    [rings[0], true],
    [rings.at(-1), false],
  ]) {
    const center = ring[0].map((_, a) => ring.reduce((sum, p) => sum + p[a], 0) / sides);
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      tri(out, 'tuff', center, ring[down ? k : i], ring[down ? i : k], tuff);
    }
  }
  const foundation = [
    [-0.35, 1.18, 0.91],
    [-0.26, 1.13, 0.9],
    [-0.087, 1.04, 0.8],
    [-0.018, 0.94, 0.7],
  ];
  const base = foundation.map(([y, rx, rz]) =>
    Array.from({ length: 9 }, (_, i) => {
      const p = Math.PI / 2 - (i * tau) / 9;
      const offset = 1 + 0.119 * Math.sin(i * 4.53);
      return R(rx * offset * Math.cos(p), y, rz * offset * Math.sin(p));
    }),
  );
  loft(out, 'wall', base, tint(basalt, 0.96));
}

function build(out, level) {
  terrace(out, level);
  statue(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
