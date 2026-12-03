import {
  fbox,
  quad4,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  coping: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  step: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96 },
  earth: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
};
const stone = [0.566, 0.477, 0.349],
  weathered = [0.64, 0.564, 0.426],
  bed = [0.603, 0.538, 0.408];
const tread = [0.617, 0.526, 0.389],
  slate = [0.507, 0.482, 0.421],
  seam = [0.387, 0.329, 0.255],
  dirt = [0.597, 0.527, 0.381];
const { u, v } = site.frame;
const toXz = (x, z) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const P = (x, y, z) => {
  const [a, b] = toXz(x, z);
  return [a, y, b];
};
const tint = (c, s) => c.map((q) => q * s);
const mix = (a, b, t) => a + (b - a) * t;
const noise = (i) => ((i * 59 + (i % 11) * 71 + 23) % 137) / 136;
const { x: gX, z: gZ, height: heights } = site.grade;
function interval(p, keys) {
  const index = Math.max(
    0,
    keys.findLastIndex((x) => x <= p),
  );
  const i = Math.min(index, keys.length - 2);
  return [i, Math.max(0, Math.min(1, (p - keys[i]) / (keys[i + 1] - keys[i])))];
}
function grade(x, z) {
  const [ix, tx] = interval(x, gX),
    [iz, tz] = interval(z, gZ);
  return (
    mix(
      mix(heights[iz][ix], heights[iz][ix + 1], tx),
      mix(heights[iz + 1][ix], heights[iz + 1][ix + 1], tx),
      tz,
    ) - site.terrainDatum
  );
}

function wall(out, a, b, width, courseHeight, i, detail, opts = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[0] - a[0]) / len,
    dz = (b[1] - a[1]) / len;
  const at = (s, d) => [a[0] + s * dx - d * dz, a[1] + s * dz + d * dx];
  const A = (s, d, y) => {
    const [x, z] = at(s, d);
    return P(x, y, z);
  };
  const yAt = (s) => opts.base ?? grade(...at(s, 0));
  const capAt = (s, index) =>
    (opts.top ?? yAt(s) + courseHeight) +
    (detail < 1 ? 0 : (opts.top ? 0.074 : 0.19) * (noise(index + 11 * i) - 0.41));
  const strips =
    detail < 1 ? 1 : Math.ceil(len / (detail === 1 ? 4.2 : detail === 2 ? 1.75 : 1.13));
  const hWidth = width * 0.5;
  const edge = hWidth * 0.88;
  for (let j = 0; j < strips; j++) {
    const s0 = (j * len) / strips,
      s1 = ((j + 1) * len) / strips;
    const low0 = yAt(s0) - 0.45,
      low1 = yAt(s1) - 0.45;
    const hi0 = capAt(s0, j),
      hi1 = capAt(s1, j + 1);
    const co = tint(stone, 0.91 + 0.19 * noise(i * 13 + j));
    quad4(
      out,
      'rubble',
      A(s0, -edge, hi0),
      A(s1, -edge, hi1),
      A(s1, -hWidth, low1),
      A(s0, -hWidth, low0),
      co,
    );
    quad4(
      out,
      'rubble',
      A(s1, edge, hi1),
      A(s0, edge, hi0),
      A(s0, hWidth, low0),
      A(s1, hWidth, low1),
      tint(co, 0.98),
    );
    quad4(
      out,
      'coping',
      A(s1, edge, hi1),
      A(s1, -edge, hi1),
      A(s0, -edge, hi0),
      A(s0, edge, hi0),
      tint(weathered, 0.91 + 0.14 * noise(i * 13 + j + 11)),
    );
    if (detail >= 2 && width > 0.65) {
      const ledges =
        opts.base !== undefined && opts.top === 1.77 && detail === 3 ? [0.27, 0.64, 1.07] : [0.315];
      for (const depth of ledges)
        for (const dir of [-1, 1]) {
          const h0 = hi0 - depth,
            h1 = hi1 - depth;
          const d = dir * (edge + 0.031 + depth * 0.061);
          const band = [A(s0, d, h0), A(s1, d, h1), A(s1, d, h1 + 0.024), A(s0, d, h0 + 0.024)];
          quad4(out, 'rubble', ...(dir > 0 ? band : band.reverse()), tint(seam, 1.07));
        }
    }
  }
  const end = (s, direction, j) => {
    const y = yAt(s) - 0.45,
      h = capAt(s, j);
    const points = [A(s, hWidth, y), A(s, -hWidth, y), A(s, -edge, h), A(s, edge, h)];
    quad4(out, 'rubble', ...(direction > 0 ? points : points.reverse()), tint(stone, 0.94));
  };
  end(0, -1, 0);
  end(len, 1, strips);
}

function perimeter(out, detail) {
  const ring = site.perimeter;
  const inward = ([a, b], [c, d]) => {
    const length = Math.hypot(c - a, d - b);
    return [(d - b) / length, (a - c) / length];
  };
  const outer = ring.map((p, i) => {
    const before = inward(ring[(i + ring.length - 1) % ring.length], p);
    const after = inward(p, ring[(i + 1) % ring.length]);
    const miter = 0.88 / (1 + before[0] * after[0] + before[1] * after[1]);
    return p.map((x, j) => x + miter * (before[j] + after[j]));
  });
  const h = [0.61, 0.45, 0.52, 0.66, 0.53, 0.97, 1.04, 0.92, 0.67, 0.61];
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i],
      b = outer[(i + 1) % outer.length];
    if (i === 2) {
      const q = (t) => a.map((x, k) => mix(x, b[k], t));
      wall(out, a, q(0.48), 0.94, h[i], i, detail);
      wall(out, q(0.58), b, 0.94, h[i], i + 20, detail);
    } else wall(out, a, b, i >= 5 ? 1.14 : 0.94, h[i], i, detail);
  }
}

function footingSlab(out, tag, x0, z0, x1, z1, y, color) {
  quad4(out, tag, P(x0, y, z1), P(x1, y, z1), P(x1, y, z0), P(x0, y, z0), color);
}

function wornStone(out, x, y, z, w, l, h, seed) {
  const p = (u, d, v) => P(x + u * w * 0.5, d, z + v * l * 0.5);
  const a = [-0.94, -0.82],
    b = [0.76, -0.99],
    c = [1, 0.59],
    d = [0.66, 0.98],
    e = [-0.72, 0.87],
    f = [-1, 0.34];
  const loop = [a, b, c, d, e, f];
  const center = p(noise(seed) * 0.26 - 0.14, y + h, 0.12);
  for (const [i, [u, v]] of loop.entries()) {
    const [X, Z] = loop[(i + 1) % loop.length];
    const c0 = p(u, y + h * (0.71 + noise(seed + i) * 0.22), v),
      c1 = p(X, y + h * (0.71 + noise(seed + ((i + 1) % loop.length)) * 0.22), Z);
    const color = tint(i % 3 === 0 ? slate : tread, 0.94 + 0.19 * noise(seed + i * 2));
    tri(out, 'step', c1, c0, center, color);
    quad4(out, 'step', p(u, y - 0.046, v), c0, c1, p(X, y - 0.046, Z), tint(color, 0.88));
  }
}

function stairs(out, detail, center, side, width, start, end, high) {
  const run = Math.abs(end - start),
    count = [4, 6, 8, 8][detail];
  const low = grade(center, start) - 0.07;
  for (let i = 0; i < count; i++) {
    const z0 = mix(start, end, i / count),
      z1 = mix(start, end, (i + 1) / count);
    const a0 = center - width * 0.5,
      a1 = center + width * 0.5;
    const f = wallFace(...(side > 0 ? [toXz(a0, z0), toXz(a1, z0)] : [toXz(a1, z0), toXz(a0, z0)]));
    const yy = mix(low, high, (i + 1) / count);
    fbox(
      out,
      'step',
      f,
      0,
      f.length,
      Math.min(low - 0.23, grade(center, z0) - 0.36),
      yy,
      -run / count - 0.04,
      0,
      tint(tread, 0.92 + noise(i + 5) * 0.14),
    );
    if (detail >= 2) {
      const blocks = detail === 3 ? 6 : 4;
      for (let k = 0; k < blocks; k++) {
        const x = mix(a0, a1, (k + 0.5) / blocks) + (noise(i * 9 + k) - 0.5) * 0.15;
        wornStone(
          out,
          x,
          yy - 0.071,
          (z0 + z1) * 0.5,
          (width / blocks) * 0.94,
          Math.abs(z1 - z0) * 0.9,
          0.105,
          i * 17 + k,
        );
      }
    }
  }
}

const coreWalls = [
  [-9, -9, -2.2, -9],
  [2.2, -9, 9, -9],
  [-9, 9, -2.3, 9],
  [2.3, 9, 9, 9],
  [-9, -9, -9, -5.0],
  [-9, 5.0, -9, 9],
  [9, -9, 9, -5.0],
  [9, 5.0, 9, 9],
  [-9, -5, -11.4, -5],
  [-11.4, -5, -11.4, 5],
  [-11.4, 5, -9, 5],
  [9, -5, 11.3, -5],
  [11.3, -5, 11.3, 5],
  [11.3, 5, 9, 5],
];
function podium(out, detail) {
  for (const [i, [x, z, X, Z]] of coreWalls.entries()) {
    const base = Math.min(grade(x, z), grade(X, Z)) + 0.02;
    wall(out, [x, z], [X, Z], 0.82, 1.8, 45 + i, detail, { base, top: 1.77 });
  }
  footingSlab(out, 'earth', -8.76, -8.8, 8.76, 8.8, 1.727, dirt);
  footingSlab(out, 'earth', -11.22, -4.77, -8.61, 4.77, 1.711, tint(dirt, 0.97));
  footingSlab(out, 'earth', 8.61, -4.77, 11.11, 4.77, 1.711, tint(dirt, 1.02));
  stairs(out, detail, 0, 1, 4.72, 13.35, 8.93, 1.779);
  stairs(out, detail, 0, -1, 4.28, -13.09, -8.96, 1.779);
  if (detail === 0) return;
  const inside = [
    [-7.77, -7.58, -7.77, -2.62],
    [-7.77, 2.63, -7.77, 7.63],
    [7.77, -7.58, 7.77, -2.62],
    [7.77, 2.63, 7.77, 7.63],
    [-7.78, -7.61, -2.15, -7.61],
    [2.08, -7.61, 7.78, -7.61],
    [-7.78, 7.61, -2.23, 7.61],
    [2.23, 7.61, 7.78, 7.61],
    [-6.0, -2.41, -1.5, -2.41],
    [1.48, -2.41, 6, -2.41],
    [-6.0, 2.46, -1.48, 2.46],
    [1.48, 2.46, 6, 2.46],
    [-9.27, -1.41, -11.14, -1.41],
    [9.21, 1.41, 11.13, 1.41],
    [-9.29, 1.73, -11.19, 1.73],
    [9.21, -1.49, 11.12, -1.49],
  ];
  for (const [i, [x, z, X, Z]] of inside.entries())
    wall(out, [x, z], [X, Z], i < 8 ? 0.66 : 0.53, 0.54, 75 + i, detail, {
      base: 1.74,
      top: 2.24 + noise(i + 32) * 0.39,
    });
  if (detail >= 2) {
    for (const x of [-5.4, -3.4, 3.4, 5.4])
      for (const z of [-4.49, 4.56])
        wornStone(out, x, 1.75, z, 0.78, 0.84, 0.28, Math.round(81 + x * 6 + z * 7));
  }
  if (detail === 3) {
    for (const [i, [x, z, X, Z]] of coreWalls.entries()) {
      for (const f of [0.17, 0.43, 0.75]) {
        const seed = 181 + i * 11 + Math.round(f * 17);
        const a = mix(x, X, f),
          b = mix(z, Z, f);
        const size = 0.25 + 0.2 * noise(seed);
        wornStone(out, a, 1.764, b, size, size * 0.85, 0.078 + 0.067 * noise(seed + 15), seed);
      }
    }
  }
}

const houses = [
  [-24, -30, -24, -19],
  [-16.2, -30, -16.2, -20],
  [-9.3, -30, -9.3, -19.4],
  [-2.4, -30, -2.4, -22.0],
  [5.25, -30, 5.25, -19.3],
  [13.2, -30, 13.2, -18.5],
  [20.4, -30, 20.4, -21.8],
  [-24, -20.6, -19, -20.6],
  [-17.2, -20.6, -12.6, -20.6],
  [-10.8, -20.6, -4.8, -20.6],
  [-2.5, -20.6, 2.1, -20.6],
  [4.5, -20.6, 10.4, -20.6],
  [12.8, -20.6, 18.2, -20.6],
  [20.3, -20.6, 25.3, -20.6],
  [-24.5, -17.1, -17.0, -17.1],
  [-17.0, -17.1, -17.0, -11.4],
  [-22.0, -11.4, -17.0, -11.4],
  [-23.3, -10, -23.3, 8.2],
  [-23.3, -6, -16.1, -6],
  [-16.1, -6, -16.1, -1.1],
  [-23.3, 4.75, -17.1, 4.75],
  [-20.1, 8.08, -17.1, 8.08],
  [-17.1, 4.75, -17.1, 8.08],
  [17.5, -17, 24.6, -17],
  [17.5, -17, 17.5, -11],
  [17.5, -11, 21.7, -11],
  [21.7, -11, 21.7, -8.1],
  [17.8, -6.7, 25.3, -6.7],
  [17.8, -6.7, 17.8, -1.1],
  [19.5, -1.1, 25.9, -1.1],
  [18.2, 2.5, 24.8, 2.5],
  [18.2, 2.5, 18.2, 11.44],
  [18.2, 11.44, 24.7, 11.44],
  [22.4, 2.5, 22.4, 11.44],
  [-22.4, 12.4, -14.3, 12.4],
  [-14.3, 12.4, -14.3, 21.3],
  [-22.4, 12.4, -22.4, 21.3],
  [-21.7, 17.9, -14.3, 17.9],
  [-10.6, 16.1, -4.6, 16.1],
  [-10.6, 16.1, -10.6, 21.4],
  [5.9, 16.0, 13.7, 16.0],
  [13.7, 16.0, 13.7, 21.35],
  [5.9, 17.9, 5.9, 21.44],
];
function rooms(out, detail) {
  for (const [i, [x, z, X, Z]] of houses.entries()) {
    if (detail === 0 && i % 3 !== 0) continue;
    const width = 0.65 + 0.23 * noise(i + 42);
    wall(out, [x, z], [X, Z], width, 0.45 + 0.61 * noise(i + 93), 103 + i, detail);
  }
  if (detail < 2) return;
  const n = detail === 2 ? 32 : 104;
  for (let i = 0; i < n; i++) {
    const [x, z, X, Z] = houses[i % houses.length];
    const s = 0.12 + 0.77 * noise(i * 9 + 15);
    const d = (noise(i + 23) - 0.5) * 1.37;
    const px = mix(x, X, s) + (Math.abs(z - Z) < 0.02 ? 0 : d);
    const pz = mix(z, Z, s) + (Math.abs(x - X) < 0.02 ? 0 : d);
    const g = grade(px, pz);
    const r = 0.145 + 0.37 * noise(7 * i + 15);
    wornStone(out, px, g - 0.03, pz, r, r * 0.83, 0.044 + 0.115 * noise(i + 37), 141 + i);
  }
}

function build(out, detail) {
  perimeter(out, detail);
  podium(out, detail);
  rooms(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
