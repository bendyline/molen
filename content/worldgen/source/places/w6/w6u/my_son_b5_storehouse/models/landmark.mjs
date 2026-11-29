import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96 },
  weathered: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.98 },
};
const brick = ['885b47', '92634e', '805a48', '754f40', '986952', '886351'].map(rgb);
const stone = ['8f795e', '8b7664', '9d8973', '7a6f5c'].map(rgb);
const dark = rgb('453a2e'),
  olive = rgb('6b6b44');
const { east, south } = site.axes;
const span = site.half;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const plan = (x, z) => {
  const p = world([x, 0, z]);
  return [p[0], p[2]];
};
const walk = (hx, hz) => [plan(-hx, -hz), plan(-hx, hz), plan(hx, hz), plan(hx, -hz)];
const side = (ring, i) => wallFace(ring[i], ring[(i + 1) % ring.length]);
const tint = (c, t) => c.map((v) => Math.min(0.97, v * t));
const value = (a, b) =>
  (((Math.imul(a + 127, 875721829) ^ Math.imul(b + 769, 538087727)) >>> 0) % 2029) / 2028;
function slab(out, slot, ring, y0, y1, c) {
  extrude(withFootprintCaps(out), slot, ring, y0, y1, c, { bottom: true });
}
function blocks(out, f, u, v, a, b, d, level, salt) {
  if (level < 2) return;
  const n = Math.ceil((v - u) / (level === 2 ? 0.63 : 0.36)),
    rows = Math.ceil((b - a) / (level === 2 ? 0.31 : 0.16));
  const w = (v - u) / n,
    h = (b - a) / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i <= n; i++) {
      const rand = value(i + j * 21, salt),
        group = value(Math.floor(i / 3), salt + Math.floor(j / 4) * 3);
      const x = Math.max(u, u + (i - (j % 2) * 0.48) * w) + 0.012,
        y = Math.min(v, u + (i + 1 - (j % 2) * 0.48) * w) - 0.011;
      if (y - x < 0.07 || (rand > 0.7 && group > 0.36)) continue;
      const lo = a + (j + 0.068) * h,
        hi = a + (j + 0.92) * h;
      const lichened = rand < 0.119 && group < 0.29;
      const c = lichened ? stone[(i + j) % stone.length] : brick[(i + j + salt) % brick.length];
      const wet = group < 0.19 && j < 3;
      const offset = d + 0.012 + 0.018 * rand;
      quad4(
        out,
        lichened ? 'weathered' : 'brick',
        f.P(x, lo, offset),
        f.P(y, lo, offset),
        f.P(y, hi, offset),
        f.P(x, hi, offset),
        tint(wet ? olive : c, 0.77 + 0.29 * group + 0.11 * rand),
      );
    }
}
const lowerPiers = [
  [0.0, 0.14, 1.14, 0.6],
  [0.13, 0.34, 1.03, 0.54],
  [0.33, 2.72, 0.76, 0.24],
  [2.7, 2.92, 1.07, 0.39],
  [2.91, 3.01, 1.15, 0.52],
  [3.0, 3.16, 0.98, 0.41],
  [3.15, 3.4, 1.22, 0.59],
  [3.39, 3.53, 1.26, 0.67],
];
function pier(out, f, u, y, w, l, d, level, salt) {
  const keep =
    level === 0 ? [0, 2, 7] : level === 1 ? [0, 2, 3, 6, 7] : lowerPiers.map((_, i) => i);
  for (const [j, i] of keep.entries()) {
    const [a, b, s, delta] = lowerPiers[i];
    const t = keep[j + 1] === undefined ? b : lowerPiers[keep[j + 1]][0] + 0.015;
    const c = tint(
      i === 2 ? brick[(salt + i) % brick.length] : stone[(salt + i) % stone.length],
      0.83 + 0.25 * value(i, salt),
    );
    fbox(
      out,
      i === 2 ? 'brick' : 'weathered',
      f,
      u - w * s,
      u + w * s,
      y + a * l,
      y + t * l,
      -0.06,
      (0.056 + delta) * d,
      c,
      { bottom: true },
    );
  }
  if (level < 2 || l < 0.5) return;
  const recess = (0.056 + 0.24) * d + 0.018,
    c = tint(brick[3], 0.85);
  for (const sign of [-1, 1]) {
    fbox(
      out,
      'brick',
      f,
      u + w * sign * 0.69 - 0.032,
      u + w * sign * 0.69 + 0.032,
      y + 0.45 * l,
      y + 2.65 * l,
      recess - 0.021,
      recess + 0.026,
      c,
    );
  }
  const scrolls = level === 3 ? 6 : 3;
  for (let i = 0; i < scrolls; i++) {
    const t = y + (0.53 + i * (1.98 / scrolls)) * l;
    const A = [
      [-0.38, 0],
      [-0.24, 0.12],
      [0.12, 0.19],
      [0.35, 0.14],
      [0.24, 0.055],
      [0.07, 0.082],
    ];
    beamPath(
      out,
      'brick',
      A.map(([v, h]) => f.P(u + v * w, t + h * l, recess)),
      0.028,
      0.034,
      tint(brick[(i + salt) % 6], 1.04),
    );
  }
}
function archTrim(out, f, center, low, width, spring, rise, level, reveal) {
  const d = 0.17,
    hw = width / 2;
  if (!reveal) {
    const points = [
      [center - hw, low],
      [center + hw, low],
      ...pointedArch(hw, rise, level > 1 ? 6 : 3)
        .toReversed()
        .map(([u, v]) => [center + u, spring + v]),
    ];
    fan(
      out,
      'brick',
      points.map(([u, y]) => f.P(u, y, 0.034)),
      tint(dark, 0.92),
    );
    if (level === 0) return;
  }
  for (const sign of [-1, 1]) {
    const u = center + (hw + 0.16) * sign;
    fbox(
      out,
      'stone',
      f,
      u - 0.145,
      u + 0.145,
      low - 0.015,
      spring + 0.09,
      -0.026,
      d + 0.13,
      stone[0],
      { bottom: true },
    );
    fbox(
      out,
      'brick',
      f,
      u - 0.21,
      u + 0.21,
      spring - 0.08,
      spring + 0.117,
      -0.032,
      d + 0.19,
      brick[1],
      { bottom: true },
    );
  }
  for (const [lo, h, pad] of [
    [spring - 0.07, 0.12, 0.24],
    [spring + 0.054, 0.105, 0.18],
  ]) {
    fbox(
      out,
      'stone',
      f,
      center - hw - pad,
      center + hw + pad,
      lo,
      lo + h,
      -0.04,
      d + 0.12,
      tint(stone[1], 0.87),
      { bottom: true },
    );
  }
  const stages = level === 0 ? 1 : level === 1 ? 2 : 3;
  for (let k = 0; k < stages; k++) {
    const edge = (k + 0.715) * 0.096;
    const points = pointedArch(hw + edge, rise + edge * 1.36, level > 1 ? 7 : 4);
    const inner = pointedArch(hw + edge - 0.098, rise + edge * 1.36 - 0.093, level > 1 ? 7 : 4);
    for (let j = 1; j < points.length; j++) {
      const A = f.P(center + points[j - 1][0], spring + points[j - 1][1], d + k * 0.043);
      const B = f.P(center + points[j][0], spring + points[j][1], d + k * 0.043);
      const C = f.P(center + inner[j][0], spring + inner[j][1], d + k * 0.043);
      const D = f.P(center + inner[j - 1][0], spring + inner[j - 1][1], d + k * 0.043);
      quad4(out, 'brick', D, C, B, A, brick[(j + k) % brick.length]);
    }
  }
}
const doorX = -0.94,
  sill = 0.67,
  lintel = 2.405;
function lower(out, level) {
  slab(out, 'stone', outwardRing(site.outline), -0.72, 0.13, stone[3]);
  const skirt = [
    [0.11, 0.33, span[0] - 0.09, span[1] - 0.092],
    [0.31, 0.48, 5.02, 2.84],
    [0.46, 0.67, 4.83, 2.68],
    [0.64, 0.79, 4.65, 2.51],
  ];
  const levels = level === 0 ? [0, 3] : skirt.map((_, i) => i);
  for (const [j, i] of levels.entries()) {
    const [lo, hi, x, z] = skirt[i],
      t = levels[j + 1] === undefined ? hi : skirt[levels[j + 1]][0] + 0.025,
      ring = walk(x, z);
    slab(out, 'brick', ring, lo, t, brick[i % 6]);
    if (i === 1)
      for (let k = 0; k < 4; k++)
        blocks(
          out,
          side(ring, k),
          0.016,
          side(ring, k).length - 0.016,
          lo + 0.011,
          t - 0.015,
          0,
          level,
          k + 33,
        );
  }
  const ring = walk(4.59, 2.287);
  for (let i = 0; i < 4; i++) {
    const f = side(ring, i),
      mid = f.length / 2;
    const u = mid - doorX;
    if (i === 3) {
      const a = 0.55;
      fbox(out, 'brick', f, 0, u - a, sill, lintel, -0.66, 0, brick[2]);
      fbox(out, 'brick', f, u + a, f.length, sill, lintel, -0.66, 0, brick[2]);
      fbox(out, 'brick', f, 0, f.length, lintel - 0.012, 3.99, -0.66, 0, brick[0], {
        bottom: true,
      });
      blocks(out, f, 0.05, u - a - 0.01, 0.79, lintel - 0.021, 0, level, 214);
      blocks(out, f, u + a + 0.01, f.length - 0.05, 0.79, lintel - 0.021, 0, level, 311);
      blocks(out, f, 0.04, f.length - 0.04, lintel + 0.022, 3.89, 0, level, 126);
      archTrim(out, f, u, sill, 1.09, lintel, 0.76, level, true);
      for (let j = 0; j < (level === 0 ? 2 : 4); j++) {
        const k = level === 0 ? j * 2 : j;
        fbox(
          out,
          'stone',
          f,
          u - 0.71 - k * 0.085,
          u + 0.71 + k * 0.085,
          0.16,
          sill - k * 0.13,
          -0.025,
          k * 0.208 + 0.2,
          stone[2],
          { bottom: true },
        );
      }
    } else {
      fbox(out, 'brick', f, 0, f.length, sill, 3.99 - i * 0.013, -0.65, 0, brick[(i + 2) % 6]);
      quad4(
        out,
        'brick',
        f.P(f.length - 0.02, sill + 0.01, -0.653),
        f.P(0.02, sill + 0.01, -0.653),
        f.P(0.02, 3.8, -0.653),
        f.P(f.length - 0.02, 3.8, -0.653),
        dark,
      );
      blocks(out, f, 0.018, f.length - 0.018, 0.76, 3.77, 0, level, i + 133);
      archTrim(out, f, mid, 1.23, i === 1 ? 0.81 : 0.78, 2.23, 0.69, level, false);
    }
    const xs =
      i === 3
        ? [-4.03, -2.67, -1.43, -0.36, 2.25, 3.98]
        : i === 1
          ? [-4.08, -2.78, -1.35, 1.35, 2.78, 4.08]
          : [-1.81, 1.81];
    const capColor = brick[(i + 1) % 6];
    for (const [k, x] of xs.entries())
      if (level > 0 || k === 0 || k === xs.length - 1) {
        pier(out, f, mid + x, 0.63, i % 2 === 1 ? 0.208 : 0.245, 1, 1, level, k + i);
      }
    for (const [lo, hi, depth] of [
      [3.87, 4.11, 0.094],
      [4.105, 4.21, 0.19],
      [4.19, 4.35, 0.29],
      [4.32, 4.49, 0.42],
      [4.47, 4.562, 0.33],
    ]) {
      if (level === 0 && lo < 4.32) continue;
      fbox(out, 'brick', f, 0.025, f.length - 0.021, lo, hi - i * 0.013, -0.34, depth, capColor, {
        bottom: true,
      });
    }
  }
  slab(out, 'brick', walk(4.81, 2.568), 4.45, 4.71, brick[2]);
  slab(out, 'weathered', walk(4.44, 2.34), 4.695, 4.83, stone[0]);
}
function upper(out, level) {
  const plate = [
    [4.8, 5.09, 3.91, 1.82],
    [5.08, 5.88, 3.61, 1.61],
    [5.87, 6.03, 3.82, 1.79],
    [6.018, 6.18, 3.96, 1.93],
  ];
  const keep = level === 0 ? [0, 1, 3] : plate.map((_, i) => i);
  for (const [j, i] of keep.entries()) {
    const [a, b, x, z] = plate[i],
      y = keep[j + 1] === undefined ? b : plate[keep[j + 1]][0] + 0.019,
      ring = walk(x, z);
    slab(out, 'brick', ring, a, y, brick[(i + 2) % brick.length]);
    if (i !== 1 || level === 0) continue;
    for (let k = 0; k < 4; k++) {
      const f = side(ring, k),
        count = k % 2 === 1 ? (level === 1 ? 3 : 6) : 2;
      for (let m = 0; m < count; m++) {
        const u = (f.length * (m + 0.51)) / count;
        pier(out, f, u, 4.89, k % 2 === 1 ? 0.158 : 0.191, 0.29, 0.47, level, 52 + m);
        if (level >= 2) {
          fbox(
            out,
            'stone',
            f,
            u - 0.16,
            u + 0.16,
            5.09,
            5.46,
            0.103,
            0.144,
            tint(stone[m % 4], 0.91),
            { bottom: true },
          );
          fbox(out, 'brick', f, u - 0.21, u + 0.21, 5.49, 5.55, 0.097, 0.174, brick[(k + m) % 6], {
            bottom: true,
          });
        }
      }
    }
  }
}
function rimPoints(x, z, m, n) {
  const p = [];
  for (let i = 0; i < n; i++) p.push([-x, -z + (2 * z * i) / n]);
  for (let i = 0; i < m; i++) p.push([-x + (2 * x * i) / m, z]);
  for (let i = 0; i < n; i++) p.push([x, z - (2 * z * i) / n]);
  for (let i = 0; i < m; i++) p.push([x - (2 * x * i) / m, -z]);
  return p;
}
function roof(out, level) {
  const courses = [6, 12, 19, 27][level],
    m = [3, 5, 8, 12][level],
    n = [1, 2, 3, 4][level];
  function ring(y, ro, along, salt) {
    return rimPoints(ro, along, m, n).map(([x, z], i) => {
      const t = Math.abs(x) / ro;
      const shape = Math.pow(t, 2.8);
      const wy = y + 0.82 * shape * Math.min(1, (y - 6.17) * 0.78);
      const chips = (value(i, salt) - 0.5) * Math.min(0.036, (y - 6.155) * 0.025);
      return world([x, wy + chips, z]);
    });
  }
  let prev = ring(6.167, 3.91, 1.91, 4);
  for (let j = 1; j <= courses; j++) {
    const q = j / courses,
      theta = (q * Math.PI) / 2;
    const h = 6.17 + 2.23 * Math.sin(theta);
    const z = 0.07 + 1.85 * Math.cos(theta),
      x = 3.91 - 0.29 * q;
    const lower = ring(h - 0.024, x, z + 0.034, 8 + j);
    const next = ring(h, x, z, 8 + j);
    for (let i = 0; i < next.length; i++) {
      const k = (i + 1) % next.length;
      const g = value(i, j + 41),
        v = value(Math.floor(i / 2), Math.floor(j / 3) + 77);
      const wet = level >= 2 && j > courses * 0.28 && g < 0.35 && v < 0.26;
      const salt = tint(brick[(i + j) % 6], 0.79 + 0.25 * v + 0.14 * g);
      const color = wet ? tint(olive, 0.7 + 0.22 * g) : salt;
      // Curving the ridge along its length makes these courses non-planar.
      tri(out, 'brick', prev[i], prev[k], lower[k], color);
      tri(out, 'brick', prev[i], lower[k], lower[i], color);
      if (level >= 2) {
        tri(out, 'brick', lower[i], lower[k], next[k], tint(color, 0.87));
        tri(out, 'brick', lower[i], next[k], next[i], tint(color, 0.87));
      }
    }
    prev = level >= 2 ? next : lower;
  }
  // Bridge the thin timber-free crown along its swept ridge.
  const a = 2 * n + m;
  for (let i = 0; i < m; i++) {
    const k = n + i;
    quad4(
      out,
      'brick',
      prev[k],
      prev[k + 1],
      prev[(a + m - i - 1) % prev.length],
      prev[(a + m - i) % prev.length],
      brick[2],
    );
  }
}
function build(out, level) {
  lower(out, level);
  upper(out, level);
  roof(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
