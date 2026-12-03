import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
  rock: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  jamb: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  shadow: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  bands: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.95 },
  steps: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.99 },
};
const [deep, grey, cream, eroded, rim, bed, lichens, brass] = [
  '5d5548',
  '878070',
  'a49a83',
  '968b73',
  '787268',
  '756d5c',
  '8a896d',
  'b1a087',
].map(rgb);
const blocks = ['8a8273', '98907e', '898575', 'a29b86', '7f796c', '8c8370', '979078'].map(rgb);
const stairsPalette = ['787268', '82796b', '898170', '938978'].map(rgb);
const { east, south } = site.axes;
const S = site.stair,
  centerX = -0.1035;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = ([x, z]) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const mix = (a, b, u) => a + (b - a) * u;
const stairWidth = S.width / 2;
const z0 = S.centerZ - stairWidth - 0.63,
  z1 = S.centerZ + stairWidth + 0.63;
const rear = S.topX;

function steppedRing(r) {
  const w = centerX - r,
    e = centerX + r,
    n = S.centerZ - r * 1.033,
    s = S.centerZ + r * 1.033;
  return [
    [w, n],
    [w, s],
    [e, s],
    [e, z1],
    [rear, z1],
    [rear, z0],
    [e, z0],
    [e, n],
  ];
}
function volume(o, slot, ring, base, top, tint) {
  extrude(withFootprintCaps(o), slot, outwardRing(ring.map(Q)), base, top, tint, { bottom: true });
}
function box(o, slot, w, e, n, s, y, yy, tint) {
  volume(
    o,
    slot,
    [
      [w, n],
      [w, s],
      [e, s],
      [e, n],
    ],
    y,
    yy,
    tint,
  );
}
function wall(o, slot, f, a, b, y, yy, d, tint) {
  quad4(o, slot, f.P(a, y, d), f.P(b, y, d), f.P(b, yy, d), f.P(a, yy, d), tint);
}

function tapered(o, a, b, low, high, slot, tint, level, row) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const f = (u, v) =>
      P(
        mix(mix(a[i][0], a[j][0], u), mix(b[i][0], b[j][0], u), v),
        mix(low, high, v),
        mix(mix(a[i][1], a[j][1], u), mix(b[i][1], b[j][1], u), v),
      );
    const length = Math.hypot(a[i][0] - a[j][0], a[i][1] - a[j][1]);
    const xs = level === 3 && i !== 4 ? Math.max(1, Math.floor(length / 1.11)) : 1;
    const ys = level === 3 && high - low > 0.43 ? 3 : 1;
    for (let y = 0; y < ys; y++) {
      for (let x = 0; x < xs; x++) {
        const shade =
          xs > 1 ? blocks[(i * 9 + x * 7 + y * 3 + row * 17 + x * y) % blocks.length] : tint;
        quad4(
          o,
          slot,
          f(x / xs, y / ys),
          f((x + 1) / xs, y / ys),
          f((x + 1) / xs, (y + 1) / ys),
          f(x / xs, (y + 1) / ys),
          shade,
        );
      }
    }
  }
}

function cut(o, f, left, right, lo, hi, depth, level, shade) {
  const p = (u, y, d = 0) => f.P(u, y, d);
  wall(o, 'shadow', f, left, right, lo, hi, -depth, deep);
  if (level === 0) return;
  quad4(o, 'rock', p(left, lo), p(left, lo, -depth), p(left, hi, -depth), p(left, hi), rim);
  quad4(o, 'rock', p(right, lo, -depth), p(right, lo), p(right, hi), p(right, hi, -depth), bed);
  quad4(o, 'jamb', p(left, lo), p(right, lo), p(right, lo, -depth), p(left, lo, -depth), shade);
  quad4(o, 'rock', p(right, hi), p(left, hi), p(left, hi, -depth), p(right, hi, -depth), rim);
}

function nicheRow(o, f, y, yy, count, level, faceSeed) {
  if (count < 1) {
    wall(o, 'rock', f, 0, f.length, y, yy, 0, grey);
    return;
  }
  const lo = mix(y, yy, 0.2),
    hi = mix(y, yy, 0.82);
  const cell = f.length / count;
  if (level === 0) {
    wall(o, 'rock', f, 0, f.length, y, lo, 0, grey);
    wall(o, 'jamb', f, 0, f.length, hi, yy, 0, cream);
    wall(o, 'shadow', f, 0, f.length, lo, hi, -0.1, deep);
    for (let k = 0; k <= count; k++) {
      const u = cell * k;
      wall(
        o,
        'jamb',
        f,
        Math.max(0, u - 0.13 * cell),
        Math.min(f.length, u + 0.13 * cell),
        lo,
        hi,
        0,
        cream,
      );
    }
    return;
  }
  wall(o, 'rock', f, 0, f.length, y, lo, 0, eroded);
  wall(o, 'bands', f, 0, f.length, hi, yy, 0, grey);
  for (let k = 0; k < count; k++) {
    const start = k * cell,
      end = (k + 1) * cell,
      shift = level === 3 ? (((k * 17 + faceSeed) % 7) - 3) * 0.006 : 0;
    const left = start + cell * (0.205 + shift),
      right = end - cell * (0.205 - shift);
    const shade = blocks[(k * 13 + faceSeed) % blocks.length];
    wall(o, 'jamb', f, start, left, lo, hi, 0, shade);
    wall(o, 'jamb', f, right, end, lo, hi, 0, shade);
    cut(o, f, left, right, lo, hi, level === 1 ? 0.47 : 0.64, level, shade);
    if (level < 2) continue;
    const frame = Math.min(0.105, 0.062 * cell);
    if (level === 2) {
      wall(o, 'jamb', f, left - frame, left, lo - 0.05, hi + 0.02, 0.065, cream);
      wall(o, 'jamb', f, right, right + frame, lo - 0.05, hi + 0.02, 0.065, eroded);
      wall(o, 'bands', f, left - frame, right + frame, hi + 0.02, hi + 0.12, 0.067, cream);
      wall(o, 'jamb', f, left - frame, right + frame, lo - 0.075, lo - 0.011, 0.066, brass);
      continue;
    }
    const cap = 0.66 + ((k * 7 + faceSeed) % 5) * 0.01;
    const inset = 0.035;
    fbox(o, 'jamb', f, left - frame, left, lo - 0.05, hi + 0.018, inset, cap * 0.115, cream);
    fbox(o, 'jamb', f, right, right + frame, lo - 0.05, hi + 0.018, inset, cap * 0.115, eroded);
    fbox(
      o,
      'bands',
      f,
      left - frame,
      right + frame,
      hi + 0.018,
      hi + 0.12,
      0.014,
      0.061 + frame * 0.19,
      cream,
    );
    fbox(o, 'jamb', f, left - frame, right + frame, lo - 0.074, lo - 0.011, 0.01, 0.07, brass);
    if (level === 3) {
      const cutLine = mix(lo, hi, 0.34 + ((k + faceSeed) % 4) * 0.088);
      wall(
        o,
        'bands',
        f,
        start + 0.053,
        left - frame - 0.018,
        cutLine,
        cutLine + 0.017,
        0.005,
        grey,
      );
      wall(
        o,
        'bands',
        f,
        right + frame + 0.019,
        end - 0.045,
        cutLine + 0.047,
        cutLine + 0.066,
        0.005,
        grey,
      );
    }
  }
}

function terraces(o, level) {
  const [nw, ne, se, sw] = site.ring;
  const eastAt = (z) => mix(ne[0], se[0], (z - ne[1]) / (se[1] - ne[1]));
  const apron = [nw, sw, se, [eastAt(z1), z1], [rear, z1], [rear, z0], [eastAt(z0), z0], ne];
  volume(o, 'foundation', site.ring, -3.45, -0.91, bed);
  volume(o, 'foundation', apron, -0.91, 0.11, bed);
  for (const [index, t] of site.tiers.entries()) {
    const { y, h, r, count } = t;
    const lower = steppedRing(r),
      shoulder = steppedRing(r - 0.59),
      upper = steppedRing(r - 0.21);
    const lo = y + 0.91,
      hi = y + h - 0.5;
    tapered(o, lower, shoulder, y, lo, 'rock', index % 3 === 0 ? grey : bed, level, index);
    for (let i = 0; i < shoulder.length; i++) {
      const j = (i + 1) % shoulder.length;
      const f = wallFace(Q(shoulder[i]), Q(shoulder[j]));
      const outer = i === 0 || i === 1 || i === 2 || i === 6 || i === 7;
      const scale = level === 0 ? 0.16 : level === 1 ? 0.54 : 1;
      const cells = outer ? Math.max(1, Math.round(((count * f.length) / (2 * r)) * scale)) : 0;
      nicheRow(o, f, lo, hi, cells, level, index * 19 + i * 7);
    }
    if (level === 0) {
      tapered(o, shoulder, upper, hi, y + h, 'bands', rim, 0, index);
    } else {
      const small = steppedRing(r - 0.43),
        eave = steppedRing(r - 0.06);
      tapered(o, shoulder, small, hi, hi + 0.13, 'jamb', cream, 0, index);
      tapered(o, small, small, hi + 0.13, hi + 0.23, 'rock', bed, 0, index);
      tapered(o, small, eave, hi + 0.23, hi + 0.4, 'bands', rim, 0, index);
      tapered(o, eave, upper, hi + 0.4, y + h, 'jamb', eroded, 0, index);
    }
    if (
      !withFootprintCaps(o).addCap(
        'rock',
        'palette:#ffffff',
        outwardRing(upper.map(Q)),
        [],
        () => y + h,
        [0, 1, 0],
        (p) => p,
        level === 3 ? lichens : eroded,
      )
    ) {
      throw new Error('Pyramid terrace cap failed');
    }
  }
}

const tStair = (x) => (S.footX - x) / (S.footX - S.topX);
const stairY = (x) => mix(S.footY, S.topY, tStair(x));
function steps(o, level) {
  const count = [17, 30, 48, 56][level],
    zmin = S.centerZ - stairWidth,
    zmax = S.centerZ + stairWidth;
  for (let i = 0; i < count; i++) {
    const x = mix(S.footX, S.topX, i / count),
      xx = mix(S.footX, S.topX, (i + 1) / count);
    const y = stairY(x),
      yy = stairY(xx);
    const blocksCount = level >= 2 ? 6 : 1;
    for (let s = 0; s < blocksCount; s++) {
      const a = mix(zmin, zmax, s / blocksCount),
        b = mix(zmin, zmax, (s + 1) / blocksCount);
      const tone = stairsPalette[(i * 7 + s * 5) % stairsPalette.length];
      quad4(o, 'rock', P(x, y, b), P(x, y, a), P(x, yy, a), P(x, yy, b), i % 5 === 0 ? rim : tone);
      quad4(o, 'steps', P(x, yy, b), P(x, yy, a), P(xx, yy, a), P(xx, yy, b), tone);
    }
  }
  for (const [inside, outside] of [
    [zmin, z0],
    [zmax, z1],
  ]) {
    const lo = P(S.footX, S.footY + 0.18, inside),
      hi = P(S.topX, S.topY + 0.18, inside);
    const a = P(S.footX, S.footY + 0.18, outside),
      b = P(S.topX, S.topY + 0.18, outside);
    const north = outside < inside;
    const top = [lo, a, b, hi];
    quad4(o, 'rock', ...(north ? top : top.toReversed()), grey);
    const side = [P(S.footX, -1.7, inside), P(S.topX, -1.7, inside), hi, lo];
    quad4(o, 'rock', ...(north ? side : side.toReversed()), bed);
    const other = [P(S.footX, -1.7, outside), P(S.topX, -1.7, outside), b, a];
    quad4(o, 'foundation', ...(north ? other.toReversed() : other), grey);
    if (level < 2) continue;
    const n = level === 3 ? 18 : 13;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.48) / n,
        x = mix(S.footX, S.topX, t);
      const q = (dx, w, d) => P(x + dx, stairY(x + dx) + 0.18 + d, mix(inside, outside, w));
      for (const [x1, x2, w1, w2, d] of [
        [-0.17, 0.18, 0.15, 0.33, 0.036],
        [-0.17, -0.04, 0.29, 0.79, 0.043],
        [-0.06, 0.17, 0.63, 0.79, 0.05],
        [0.02, 0.16, 0.47, 0.65, 0.057],
      ]) {
        const face = [q(x1, w1, d), q(x2, w1, d), q(x2, w2, d), q(x1, w2, d)];
        quad4(o, 'jamb', ...(north ? face : face.toReversed()), i % 4 === 0 ? rim : cream);
      }
    }
  }
}

function stairPanels(o, level) {
  for (const [i, x] of [16.51, 13.63, 10.93, 8.11, 5.22].entries()) {
    const lo = stairY(x) - 0.12,
      hi = lo + 1.01;
    const width = 1.5 - 0.08 * i;
    const n = S.centerZ - width,
      s = S.centerZ + width;
    const f = wallFace(Q([x, s]), Q([x, n]));
    nicheRow(o, f, lo, hi, 3, Math.min(level, 1), i + 91);
    if (level === 0) {
      wall(o, 'bands', f, -0.08, f.length + 0.08, hi, hi + 0.17, 0.06, cream);
      continue;
    }
    box(o, 'bands', x - 0.76, x + 0.12, n - 0.14, s + 0.14, hi, hi + 0.17, cream);
    box(o, 'rock', x - 0.76, x + 0.02, n - 0.05, s + 0.05, lo - 0.16, lo, grey);
    const nface = wallFace(Q([x - 0.75, n]), Q([x, n]));
    const sface = wallFace(Q([x, s]), Q([x - 0.75, s]));
    wall(o, 'rock', nface, 0, nface.length, lo, hi, 0, eroded);
    wall(o, 'rock', sface, 0, sface.length, lo, hi, 0, eroded);
  }
}

function summit(o, level) {
  for (const [k, [w, e, n, s, h]] of [
    [-4.5, -3.65, -4.05, 3.82, 0.53],
    [-3.65, -0.33, -4.18, -3.42, 0.59],
    [0.12, 3.15, -4.21, -3.44, 0.37],
    [-3.8, -0.55, 3.58, 4.42, 0.51],
    [-0.55, 2.78, 3.63, 4.42, 0.46],
    [-4.2, -3.57, 2.6, 3.62, 0.68],
  ].entries()) {
    box(o, 'rock', w, e, n, s, S.topY, S.topY + h, blocks[k]);
    if (level !== 3) continue;
    for (let x = w + 0.11; x < e - 0.31; x += 0.42) {
      box(
        o,
        'foundation',
        x,
        x + 0.26,
        n + 0.08,
        n + 0.45,
        S.topY + h - 0.05,
        S.topY + h + 0.073,
        blocks[(k + Math.floor(x * 7) + 40) % blocks.length],
      );
    }
  }
}

export function buildLevel(out, level) {
  terraces(out, level);
  steps(out, level);
  stairPanels(out, level);
  summit(out, level);
}
export const buildSkyline = (out) => buildLevel(out, 0);
export const buildDistrict = (out) => buildLevel(out, 1);
export const buildStreet = (out) => buildLevel(out, 2);
export const buildCloseup = (out) => buildLevel(out, 3);
export const buildMaster = buildCloseup;
