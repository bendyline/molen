import {
  fbox,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  slab: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
};
const { axis, front, forms, grade } = site;
const { westV, eastV, northU, southU } = forms;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(xz(a), xz(b));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const n = (i) => ((i * 29 + 17 + (i % 7) * 19) % 73) / 72;
const red = rgb('a46f52'),
  clay = rgb('a07659'),
  fire = rgb('9d644d');
const dark = rgb('6d594a'),
  pale = rgb('af9273'),
  earth = rgb('8b6e50'),
  moss = rgb('747158');
const gradeAt = (u, v) => {
  const x = (u - grade.origin[0]) / grade.spacing,
    z = (v - grade.origin[1]) / grade.spacing;
  const i = Math.floor(x),
    j = Math.floor(z);
  return lerp(
    lerp(grade.values[j][i], grade.values[j][i + 1], x - i),
    lerp(grade.values[j + 1][i], grade.values[j + 1][i + 1], x - i),
    z - j,
  );
};

function slice(
  out,
  f,
  a,
  b,
  low0,
  low1,
  high0,
  high1,
  depth,
  base,
  capStart = false,
  capEnd = false,
) {
  const d = depth * 0.5;
  const p = [f.P(a, low0, d), f.P(b, low1, d), f.P(b, low1, -d), f.P(a, low0, -d)];
  const q = [f.P(a, high0, d), f.P(b, high1, d), f.P(b, high1, -d), f.P(a, high0, -d)];
  quad4(out, 'rubble', p[0], p[1], q[1], q[0], base);
  quad4(out, 'rubble', p[2], p[3], q[3], q[2], mix(base, dark, 0.12));
  quad4(out, 'stone', q[0], q[1], q[2], q[3], mix(base, moss, 0.32));
  if (capStart) quad4(out, 'rubble', p[3], p[0], q[0], q[3], base);
  if (capEnd) quad4(out, 'rubble', p[1], p[2], q[2], q[1], base);
}
function bandedRubble(out, f, lo, hi, depth, range, level, seed) {
  if (!level) return;
  const rows = level === 1 ? 6 : level === 2 ? 12 : 15;
  const tile = level === 1 ? 0.92 : level === 2 ? 0.62 : 0.47;
  const d = depth * 0.5;
  for (const sign of [-1, 1])
    for (let j = 0; j < rows; j++) {
      for (let x = lo + 0.082 + (j % 2) * tile * 0.32, i = 0; x < hi - 0.09; x += tile, i++) {
        const z = Math.min(hi - 0.046, x + tile * (0.57 + 0.33 * n(i + j + seed))),
          k = n(i * 13 + j * 17 + seed);
        if (k < 0.29 || z - x < 0.045) continue;
        const [a, b] = range((x + z) * 0.5);
        const y = lerp(a + 0.103, b - 0.145, (j + 0.09) / rows),
          h = Math.min(0.125 + k * 0.12, b - 0.09 - y);
        if (h < 0.036) continue;
        const color = mix(k > 0.81 ? moss : dark, k > 0.59 ? pale : clay, 0.31 + k * 0.48);
        const d0 = sign * (d + 0.018),
          d1 = sign * (d + 0.028 + 0.026 * k);
        if (level === 3 && k > 0.53)
          fbox(
            out,
            'stone',
            f,
            x,
            z,
            y,
            y + h,
            Math.min(d0, d1) - 0.012,
            Math.max(d0, d1) + 0.012,
            color,
          );
        else {
          const poly = [
            f.P(x, y, d1),
            f.P(z, y + 0.016, d1),
            f.P(z - 0.013, y + h, d1),
            f.P(x + 0.015, y + h * 0.91, d1),
          ];
          quad4(out, 'stone', ...(sign > 0 ? poly : poly.toReversed()), color);
        }
      }
    }
}

function archFront(out, level) {
  const f = F([northU, westV], [southU, westV]),
    width = f.length,
    depth = 1.04,
    d = depth * 0.5;
  const middle = width * 0.494,
    half = forms.openingWidth * 0.5;
  const low = gradeAt(0, westV) - 0.43,
    spring = 2.76;
  const lowEdge = middle - half,
    highEdge = middle + half;
  const h = (x) => {
    const shape = x < middle ? x / middle : (width - x) / (width - middle);
    const worn = (level > 1 ? 0.11 : 0) * Math.sin(x * 13.12) * Math.sin((x / width) * Math.PI);
    return 3.64 + (forms.roofline - 3.64) * (1 - Math.pow(1 - shape, 1.42)) + worn;
  };
  const s = [4, 8, 12, 18][level];
  const arc = roundArch(half, s).map(([x, y]) => [middle + x, spring + y * 1.12]);
  for (const [a, b, seed] of [
    [0, lowEdge, 11],
    [highEdge, width, 27],
  ]) {
    const count = [1, 3, 5, 8][level];
    for (let i = 1; i <= count; i++) {
      const x = lerp(a, b, (i - 1) / count),
        z = lerp(a, b, i / count);
      slice(
        out,
        f,
        x,
        z,
        low,
        low,
        h(x),
        h(z),
        depth,
        mix(dark, red, 0.73 + n(i + seed) * 0.23),
        i === 1,
        i === count,
      );
    }
    bandedRubble(out, f, a, b, depth, (x) => [low, h(x)], level, seed);
  }
  const scale = level === 0 ? 0.16 : 0.24;
  const outer = roundArch(half + scale, s).map(([x, y]) => [middle + x, spring + y * 1.11]);
  for (let i = 1; i < arc.length; i++) {
    const [a, k] = arc[i - 1],
      [b, w] = arc[i];
    slice(out, f, a, b, k, w, h(a), h(b), depth, mix(red, clay, 0.29 + n(i) * 0.29));
    quad4(
      out,
      'brick',
      f.P(b, w, d),
      f.P(a, k, d),
      f.P(a, k, -d),
      f.P(b, w, -d),
      mix(fire, dark, 0.39 + n(i + 8) * 0.26),
    );
    const r = [arc[i - 1], arc[i], outer[i], outer[i - 1]];
    const color = mix(fire, dark, n(i + 18) * 0.28);
    quad4(out, 'brick', ...r.map(([x, y]) => f.P(x, y, d + 0.022)), color);
    if (level > 1)
      quad4(out, 'brick', ...r.toReversed().map(([x, y]) => f.P(x, y, -d - 0.022)), color);
  }
  for (const flip of [-1, 1]) {
    const u = middle + flip * half;
    const a = Math.min(u, u + flip * scale),
      b = Math.max(u, u + flip * scale);
    fbox(out, 'brick', f, a, b, low, spring, d + 0.006, d + 0.053, mix(red, fire, 0.68));
  }
  if (level > 1) {
    const traces = [
      [-0.47, 4.96, 0.72, 0.23],
      [1.34, 4.72, 0.74, 0.18],
      [0.25, 5.41, 0.49, 0.14],
      [-0.84, 4.58, 0.66, 0.17],
    ];
    for (const [u, y, range, rise] of traces) {
      const a = middle + u - range * 0.47,
        b = middle + u + range * 0.52;
      quad4(
        out,
        'stone',
        f.P(a, y, d + 0.022),
        f.P(b, y - 0.03, d + 0.022),
        f.P(b + 0.041, y + rise, d + 0.022),
        f.P(a + 0.02, y + rise * 0.94, d + 0.022),
        mix(moss, clay, 0.46 + n(a * 100) * 0.33),
      );
    }
  }
  // Low shoulder buttresses appear on each side of the standing chancel.
  for (const [a, b, t] of [
    [0.049, 0.73, 3.39],
    [width - 0.67, width - 0.042, 3.26],
  ])
    fbox(out, 'rubble', f, a, b, low, t, -0.57, 0.641, mix(clay, dark, 0.33));
}

function wall(out, a, b, depth, heights, seed, level) {
  const f = F(a, b),
    nSeg = [1, 4, 7, 13][level];
  const ground = (t) => gradeAt(lerp(a[0], b[0], t), lerp(a[1], b[1], t));
  const crest = (t) => lerp(heights[0], heights[1], t);
  const breakTop = (i) => (i === 0 || i === nSeg ? 0 : (n(seed + i * 6) - 0.51) * 0.51);
  for (let i = 1; i <= nSeg; i++) {
    const t = (i - 1) / nSeg,
      z = i / nSeg;
    const a = ground(t),
      b = ground(z);
    slice(
      out,
      f,
      t * f.length,
      z * f.length,
      a - 0.5,
      b - 0.5,
      a + crest(t) + breakTop(i - 1),
      b + crest(z) + breakTop(i),
      depth,
      mix(dark, clay, 0.55 + n(seed + i) * 0.34),
      i === 1,
      i === nSeg,
    );
  }
  bandedRubble(
    out,
    f,
    0,
    f.length,
    depth,
    (x) => {
      const t = x / f.length,
        y = ground(t);
      return [y - 0.15, y + crest(t)];
    },
    level,
    seed,
  );
}

function floor(out, level) {
  if (!level) return;
  const f = F([2.8, westV + 0.77], [-2.75, westV + 0.77]),
    depth = 0.67;
  const x = f.length;
  const n = level === 1 ? 3 : 6;
  for (let i = 0; i < n; i++) {
    const a = (x * i) / n + 0.018,
      b = (x * (i + 1)) / n - 0.015;
    const t = 0.115 + 0.033 * (i % 3),
      middle = lerp(northU, southU, (a + b) / (2 * x));
    const y = gradeAt(middle, westV + 0.87);
    fbox(
      out,
      'slab',
      f,
      a,
      b,
      y - 0.22,
      y + t,
      -depth,
      0.045,
      mix(earth, pale, 0.34 + n * 0.03 + i * 0.025),
    );
  }
}
function build(out, level) {
  archFront(out, level);
  wall(
    out,
    [southU, westV + 0.15],
    [southU, eastV],
    [0.88, 0.86, 0.82, 0.8][level],
    [3.49, 2.94],
    41,
    level,
  );
  wall(out, [northU, eastV], [northU, westV + 0.11], 0.92, [3.02, 3.74], 53, level);
  wall(out, [southU, eastV], [northU, eastV], 0.95, [3.43, 3.52], 69, level);
  floor(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
