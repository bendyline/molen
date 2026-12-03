import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tuff: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  wall: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  cobble: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.98 },
  turf: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
};

const { axis, front, shape, grades, sculptures, emptyPlinth } = site;
const tau = Math.PI * 2;
const platformStone = rgb('726858'),
  grout = rgb('575143'),
  tuff = rgb('89765e'),
  turf = rgb('8a825f');
const shade = (color, f) => color.map((value) => value * f);
const lerp = (a, b, t) => a + (b - a) * t;
const peak = (v, m, w) => Math.max(0, 1 - Math.abs(v - m) / w);
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];

function ground(u, v) {
  const px = u + 30,
    pz = v + 5,
    i = Math.floor(px),
    j = Math.floor(pz),
    a = px - i,
    b = pz - j;
  return lerp(
    lerp(grades[j][i], grades[j][i + 1], a),
    lerp(grades[j + 1][i], grades[j + 1][i + 1], a),
    b,
  );
}
const deck = (u) => ground(u, 0) * 0.89 + 0.89;
const floor = (u, v) => {
  const ramp = Math.max(0, Math.min(1, (v + 0.9) / 4.35));
  return lerp(deck(u), ground(u, v) + 0.12, ramp);
};

const quad = (out, slot, a, b, c, d, tint) => {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
};

function platform(out, level) {
  const [a, b, c, d] = shape;
  const n = [7, 12, 24, 40][level];
  const plan = (i, t) =>
    [0, 1].map((j) => lerp(lerp(a[j], b[j], i / n), lerp(d[j], c[j], i / n), t));
  const profile = (i, t, foot = false) => {
    const [u, v] = plan(i, t);
    return P(u, foot ? ground(u, v) - 0.21 : floor(u, v), v);
  };
  for (let i = 0; i < n; i++) {
    quad(
      out,
      'cobble',
      profile(i, 0),
      profile(i, 0.367),
      profile(i + 1, 0.367),
      profile(i + 1, 0),
      platformStone,
    );
    quad(
      out,
      'turf',
      profile(i, 0.367),
      profile(i, 1),
      profile(i + 1, 1),
      profile(i + 1, 0.367),
      shade(turf, 0.97 + 0.022 * Math.sin(i * 2.69)),
    );
    quad(
      out,
      'wall',
      profile(i, 0, true),
      profile(i, 0),
      profile(i + 1, 0),
      profile(i + 1, 0, true),
      grout,
    );
    quad(
      out,
      'wall',
      profile(i, 1, true),
      profile(i + 1, 1, true),
      profile(i + 1, 1),
      profile(i, 1),
      grout,
    );
  }
  quad(out, 'wall', profile(0, 0, true), profile(0, 1, true), profile(0, 1), profile(0, 0), grout);
  quad(out, 'wall', profile(n, 0, true), profile(n, 0), profile(n, 1), profile(n, 1, true), grout);
  if (level === 0) return;
  const blocks = [0, 29, 48, 65][level];
  for (const side of [0, 1]) {
    const courses = side === 0 && level >= 2 ? 2 : 1;
    for (let row = 0; row < courses; row++) {
      const edge = (i) =>
        (n * (i + (i > 0 && i < blocks ? 0.19 * Math.sin(i * 2.413 + row * 5.41) : 0))) / blocks;
      for (let i = 0; i < blocks; i++) {
        const left = edge(i) + 0.008,
          right = edge(i + 1) - 0.008;
        const stone = (column, t, ve) => {
          const [u, v] = plan(column, side);
          const y = lerp(ground(u, v) - 0.14, floor(u, v), (row + t) / courses);
          return P(u, y + 0.013 * Math.sin(u * 4.21 + t * 6.91), v + (2 * side - 1) * ve);
        };
        const bump = 0.055 + 0.055 * Math.sin(i * 3.63 + row * 1.96);
        const face = [
          stone(left + 0.033, 0.11, 0.057 + bump),
          stone(right - 0.027, 0.09, 0.04 + bump),
          stone(right - 0.036, 0.87, 0.044 + bump),
          stone(left + 0.053, 0.89, 0.059 + bump),
        ];
        const edgeFace = [
          stone(left, 0.018, 0.005),
          stone(right, 0.024, 0.005),
          stone(right, 0.983, 0.008),
          stone(left, 0.978, 0.008),
        ];
        const color = shade(
          platformStone,
          0.86 + 0.156 * Math.sin(i * 7.17 + side * 2.813 + row * 0.91),
        );
        const lay = (points) =>
          quad(out, 'wall', ...(side === 0 ? points.reverse() : points), color);
        lay(face);
        for (let k = 0; k < 4; k++) {
          const j = (k + 1) % 4;
          lay([edgeFace[k], edgeFace[j], face[j], face[k]]);
        }
      }
    }
  }
  if (level < 2) return;
  const visibleSurface = (u, v) => {
    const x = ((u - a[0]) / (b[0] - a[0])) * n,
      k = Math.floor(x),
      p = x - k;
    const t = (v - a[1]) / (d[1] - a[1]);
    const near = t < 0.367 ? 0 : 0.367,
      far = t < 0.367 ? 0.367 : 1;
    const q = (t - near) / (far - near);
    const low = profile(k, near)[1],
      high = profile(k + 1, far)[1];
    return q >= p
      ? (1 - q) * low + (q - p) * profile(k, far)[1] + p * high
      : (1 - p) * low + (p - q) * profile(k + 1, near)[1] + q * high;
  };
  const step = level === 2 ? 0.85 : 0.52;
  let count = 0;
  for (let v = -3.12; v < 3.24; v += step) {
    for (let u = -27.61; u < 27.62; u += step) {
      count++;
      const seed = 0.5 + 0.5 * Math.sin(count * 7.97 + v * 0.18);
      if (v > -0.83 && seed > 0.81) continue;
      const x = u + 0.22 * step * Math.sin(count * 8.71),
        z = v + 0.22 * step * Math.cos(count * 5.24);
      if (
        [...sculptures, emptyPlinth].some(
          (p) => Math.abs(p.u - x) < p.width * 0.65 && Math.abs(p.v - z) < 0.7,
        )
      )
        continue;
      const y = visibleSurface(x, z) - 0.026,
        r = step * (0.387 + 0.112 * Math.cos(count * 2.894));
      const edges = level === 2 ? 5 : 7;
      const ring = Array.from({ length: edges }, (_, i) => {
        const a = count * 0.23 - (i * tau) / edges,
          radius = r * (0.94 + 0.119 * Math.sin(i * 3.61 + count));
        return P(x + radius * Math.cos(a), y, z + radius * 0.81 * Math.sin(a));
      });
      const cap = P(x + r * 0.12, y + r * 0.5, z - r * 0.16);
      const color = shade(platformStone, 0.85 + 0.102 * Math.sin(count * 3.82));
      for (let i = 0; i < edges; i++)
        tri(out, 'cobble', ring[i], ring[(i + 1) % edges], cap, color);
    }
  }
}

function rockLoft(out, slot, rings, color) {
  const n = rings[0].length;
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad(
        out,
        slot,
        rings[j - 1][i],
        rings[j - 1][k],
        rings[j][k],
        rings[j][i],
        shade(color, 0.974 + 0.057 * Math.sin(j * 1.81 + i * 4.26)),
      );
    }
  }
  for (const [ring, down] of [
    [rings[0], true],
    [rings.at(-1), false],
  ]) {
    const center = ring[0].map((_, a) => ring.reduce((sum, p) => sum + p[a], 0) / n);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      tri(out, slot, center, ring[down ? k : i], ring[down ? i : k], color);
    }
  }
}

function plinth(out, record, level, index) {
  const { u, v, width, rise } = record;
  const base = deck(u),
    n = [4, 6, 8, 11][level];
  const rims = [
    [-0.12, 1.06],
    [0.04, 1.0],
    [rise * 0.83, 0.91],
    [rise, 0.86],
  ];
  const rings = rims.map(([height, f], j) =>
    Array.from({ length: n }, (_, i) => {
      const a = Math.PI / 2 - (i * tau) / n,
        correction = 1 + 0.082 * Math.sin(i * 4.29 + index * 1.7);
      const r = width * 0.6 * f * correction;
      return P(
        u + r * Math.cos(a),
        base + height + 0.011 * Math.sin(i * 2.31 + j),
        v + r * 0.73 * Math.sin(a),
      );
    }),
  );
  rockLoft(out, 'wall', rings, shade(platformStone, 0.93 + 0.035 * index));
}

// Distinct heads share a side-profile scaffold, with per-figure forehead loss,
// neck width, cheek relief, bias and scale supplied by the photograph layout.
const full = [
  [0, 0.76, 0.49, -0.05, 0, 0],
  [0.039, 0.81, 0.55, -0.03, 0, 0],
  [0.101, 0.86, 0.56, -0.03, 0, 0],
  [0.208, 0.97, 0.6, -0.012, 0, 0],
  [0.327, 1, 0.6, 0.014, 0, 0],
  [0.403, 0.97, 0.57, 0.024, 0, 0],
  [0.473, 0.87, 0.51, 0.017, 0, 0],
  [0.524, 0.77, 0.45, 0.012, 0, 0],
  [0.563, 0.68, 0.415, 0.002, 0, 0],
  [0.594, 0.62, 0.37, -0.007, 0, 0],
  [0.625, 0.65, 0.43, 0.041, 0, 0],
  [0.656, 0.7, 0.46, 0.069, 0.017, 0],
  [0.69, 0.71, 0.46, 0.061, 0.036, 0],
  [0.731, 0.72, 0.44, 0.052, 0.029, 0.009],
  [0.773, 0.72, 0.42, 0.047, 0.065, 0.028],
  [0.808, 0.74, 0.44, 0.043, 0.133, 0.05],
  [0.849, 0.74, 0.44, 0.035, 0.108, 0.065],
  [0.892, 0.75, 0.44, 0.027, 0.063, 0.063],
  [0.923, 0.75, 0.46, 0.02, 0.038, -0.031],
  [0.957, 0.72, 0.445, 0.014, 0.018, -0.009],
  [0.982, 0.62, 0.38, 0.009, 0, 0],
  [1, 0.52, 0.334, 0, 0, 0],
];
const fragment = [
  [0, 0.69, 0.47, 0, 0, 0],
  [0.08, 0.79, 0.51, 0, 0, 0],
  [0.21, 0.89, 0.55, 0, 0, 0],
  [0.51, 0.85, 0.52, 0, 0, 0],
  [0.76, 0.78, 0.44, -0.022, 0, 0],
  [0.92, 0.68, 0.38, -0.031, 0, 0],
  [1, 0.59, 0.31, -0.039, 0, 0],
];
const sequences = [
  [0, 3, 5, 8, 11, 14, 17, 21],
  [0, 2, 4, 6, 8, 10, 11, 13, 15, 17, 18, 20, 21],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 21],
  full.map((_, i) => i),
];
function statue(out, record, level, index) {
  const { u, v, height, width, rise, neck, head, crownBias, lean, damage } = record;
  const base = deck(u) + rise - 0.017,
    n = [6, 10, 17, 24][level];
  const rows = damage === 'fragment' ? fragment : sequences[level].map((i) => full[i]);
  const rings = rows.map(([y, rx, rz, bend, nose, orbit], j) =>
    Array.from({ length: n }, (_, i) => {
      const a = Math.PI / 2 - (i * tau) / n,
        c = Math.cos(a),
        s = Math.sin(a),
        q = Math.abs(c);
      const squareness = damage === 'square' ? 0.83 : 1;
      const jaw = y > 0.6 ? head : 1 + peak(y, 0.58, 0.19) * (neck - 1);
      const erosion = level >= 2 ? 0.011 * Math.cos(i * 3.41 + j * 9.811 + index * 1.67) : 0;
      const ear = 0.05 * peak(s, 0.26, 0.37) * peak(y, 0.824, 0.18);
      const ashenNose = nose * (damage === 'wedge' ? 0.58 : 1) * peak(q, 0, 0.4);
      const face = s > 0 ? s * (ashenNose - orbit * peak(q, 0.43, 0.37)) : 0;
      const forearm = 0.049 * peak(y, 0.282, 0.246) * peak(q, 0.84, 0.27) * Math.max(0, s);
      const frontLean = lean * Math.pow(y, 1.72);
      const lostCrown =
        damage === 'wedge' ? -0.33 * c * Math.pow(Math.max(0, (y - 0.83) / 0.17), 1.3) : 0;
      return P(
        u +
          Math.sign(c) * Math.pow(q, squareness) * (rx * jaw + ear) * width * 0.5 +
          crownBias * y * y +
          erosion,
        base + height * y + lostCrown + 0.018 * y * c + erosion,
        v + rz * s * width * 0.49 + bend + face + forearm + frontLean + erosion,
      );
    }),
  );
  rockLoft(out, 'tuff', rings, shade(tuff, 0.89 + 0.084 * Math.sin(index * 3.75)));
}

function build(out, level) {
  platform(out, level);
  plinth(out, emptyPlinth, level, 0);
  sculptures.forEach((form, i) => {
    plinth(out, form, level, i + 1);
    statue(out, form, level, i);
  });
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
