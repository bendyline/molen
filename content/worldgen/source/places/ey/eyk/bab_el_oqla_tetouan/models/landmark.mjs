import {
  fbox,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.956 },
  brick: { slot: 'trim', graph: 'brick_longformat', roughness: 0.948 },
  roof: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.949 },
  steps: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.974 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.989 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.958 },
  iron: { slot: 'window', graph: 'metal_painted', roughness: 0.905 },
};
const {
  axis,
  front,
  shape: { main, bypass },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const field = rgb('c0aa88'),
  pale = rgb('d8c3a1'),
  buff = rgb('c6ab86'),
  cream = rgb('dfc7a1'),
  stone = rgb('938776'),
  warmStone = rgb('b49c7e'),
  red = rgb('b48f6d'),
  baked = rgb('ae7f58'),
  dusty = rgb('ac9270'),
  amber = rgb('c39872'),
  darker = rgb('917555'),
  iron = rgb('4c443a'),
  wood = rgb('9d7955'),
  dip = rgb('837565');
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const base = -1.27;
function face(out, slot, l, r, b, t, v, c, back = false) {
  if (r - l < 0.008 || t - b < 0.008) return;
  const q = [P(l, b, v), P(r, b, v), P(r, t, v), P(l, t, v)];
  quad4(out, slot, ...(back ? q.toReversed() : q), c);
}
function top(out, slot, l, r, a, b, y, c) {
  quad4(out, slot, P(l, y, a), P(l, y, b), P(r, y, b), P(r, y, a), c);
}
function solid(out, slot, l, r, b, t, z0, z1, c) {
  fbox(out, slot, { P }, l, r, b, t, z0, z1, c, { bottom: true });
}
function ellipseArch(half, spring, peak, steps, c) {
  const r = half * 1.13;
  return pointedArch(half, r, steps).map(([x, y]) => [c + x, spring + ((peak - spring) * y) / r]);
}

function nose(out, slot, profile, bottom, f, reverse, t) {
  const l = profile[0][0],
    r = profile.at(-1)[0],
    s = profile[0][1],
    d = f + (reverse ? -0.017 : 0.017);
  const quad = (a, b, c, e, color) => {
    const q = [P(...a, d), P(...b, d), P(...c, d), P(...e, d)];
    quad4(out, slot, ...(reverse ? q.toReversed() : q), color);
  };
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1],
      b = profile[i],
      ext = (x, y) => [x + (t * x) / Math.max(0.3, Math.abs(x) + 0.6), y + t];
    const ctr = (l + r) * 0.5;
    const [x1, y1] = ext(a[0] - ctr, a[1]),
      [x2, y2] = ext(b[0] - ctr, b[1]);
    quad(
      a,
      b,
      [ctr + x2, y2],
      [ctr + x1, y1],
      i % 4 === 0 ? amber : mix(buff, pale, 0.24 + (i % 3) * 0.1),
    );
  }
  face(out, slot, l - t, l, bottom, s, d, warmStone, reverse);
  face(out, slot, r, r + t, bottom, s, d, warmStone, reverse);
}
function archFace(out, l, r, b, t, v, profile, c, back) {
  const left = profile[0][0],
    right = profile.at(-1)[0];
  face(out, 'lime', l, left, b, t, v, c, back);
  face(out, 'lime', right, r, b, t, v, c, back);
  for (let i = 1; i < profile.length; i++) {
    const [x, y] = profile[i - 1],
      [u, z] = profile[i];
    const q = [P(x, y, v), P(u, z, v), P(u, t, v), P(x, t, v)];
    quad4(out, 'lime', ...(back ? q.toReversed() : q), c);
  }
}
function vault(out, pathA, pathB, a, b, ya, yb, slot = 'brick', tone = dusty) {
  for (let i = 1; i < pathA.length; i++) {
    quad4(
      out,
      slot,
      P(...pathA[i], a),
      P(...pathA[i - 1], a),
      P(...pathB[i - 1], b),
      P(...pathB[i], b),
      mix(tone, baked, 0.09 + (i % 7) * 0.023),
    );
  }
  const A = pathA[0],
    B = pathB[0],
    C = pathA.at(-1),
    D = pathB.at(-1);
  quad4(out, 'lime', P(A[0], ya, a), P(B[0], yb, b), P(...B, b), P(...A, a), buff);
  quad4(out, 'lime', P(D[0], yb, b), P(C[0], ya, a), P(...C, a), P(...D, b), field);
}
function sideFace(out, l, r, b, t, near, far) {
  quad4(out, 'lime', P(l, b, far), P(l, b, near), P(l, t, near), P(l, t, far), field);
  quad4(out, 'lime', P(r, b, near), P(r, b, far), P(r, t, far), P(r, t, near), pale);
}
function slits(out, level, y0, y1) {
  const { minU, maxU, minV, maxV } = main,
    positions = [-3.76, -0.98, 1.81],
    half = 0.37;
  const b = 6.75,
    t = 7.56;
  face(out, 'lime', minU, maxU, y0, b, maxV, buff);
  face(out, 'lime', minU, maxU, t, y1, maxV, buff);
  let u = minU;
  for (const c of positions) {
    const l = c - half,
      r = c + half;
    face(out, 'lime', u, l, b, t, maxV, buff);
    face(out, 'lime', l, r, b, t, maxV - 0.33, dip);
    const q = maxV - 0.013,
      z = maxV - 0.33;
    quad4(out, 'roof', P(l, b, q), P(l, b, z), P(l, t, z), P(l, t, q), warmStone);
    quad4(out, 'roof', P(r, b, z), P(r, b, q), P(r, t, q), P(r, t, z), warmStone);
    top(out, 'roof', l, r, z, q, b, warmStone);
    quad4(out, 'roof', P(r, t, z), P(r, t, q), P(l, t, q), P(l, t, z), warmStone);
    solid(out, 'roof', l - 0.14, r + 0.14, t - 0.002, t + 0.14, maxV - 0.08, maxV + 0.061, cream);
    if (level >= 2) {
      for (let i = 1; i <= 4; i++) {
        const x = l + (i * (r - l)) / 5;
        face(out, 'iron', x - 0.014, x + 0.014, b + 0.025, t - 0.017, maxV - 0.137, iron);
      }
      for (const y of [b + 0.19, b + 0.41, b + 0.63])
        face(out, 'iron', l + 0.013, r - 0.013, y - 0.014, y + 0.014, maxV - 0.136, iron);
    }
    u = r;
  }
  face(out, 'lime', u, maxU, b, t, maxV, buff);
  face(out, 'lime', minU, maxU, y0, y1, minV, field, true);
}

function stairRun(out, from, to, lowY, highY, center, half, bulge, n, facets) {
  const step = (i, j) => {
    const t = j / facets,
      u = (2 * t - 1) * half;
    const v = lerp(from, to, i / n) + bulge * (1 - (2 * t - 1) * (2 * t - 1)) * (1 - i / n);
    return [u + center, v];
  };
  const rise = (highY - lowY) / n,
    exterior = from > to;
  for (let i = 0; i < n; i++) {
    const y = lowY + rise * (i + 1);
    for (let j = 0; j < facets; j++) {
      const [a, x] = step(i, j),
        [b, z] = step(i, j + 1),
        [c, v] = step(i + 1, j),
        [d, w] = step(i + 1, j + 1);
      const topFace = [P(a, y, x), P(b, y, z), P(d, y, w), P(c, y, v)];
      quad4(
        out,
        'steps',
        ...(exterior ? topFace : topFace.toReversed()),
        mix(cream, stone, 0.57 + 0.035 * (i % 4)),
      );
      const noseFace = [P(a, y - rise, x), P(b, y - rise, z), P(b, y, z), P(a, y, x)];
      quad4(
        out,
        'steps',
        ...(exterior === rise > 0 ? noseFace : noseFace.toReversed()),
        mix(warmStone, stone, 0.31),
      );
    }
    for (const [j, reverse] of [
      [0, exterior],
      [facets, !exterior],
    ]) {
      const [u, f] = step(i, j),
        [v, d] = step(i + 1, j);
      const q = [P(u, base, f), P(v, base, d), P(v, y, d), P(u, y, f)];
      quad4(out, 'stone', ...(reverse ? q.toReversed() : q), stone);
    }
  }
  const [l, f] = step(n, 0),
    [r, b] = step(n, facets);
  const q = [P(r, base, b), P(l, base, f), P(l, highY, f), P(r, highY, b)];
  quad4(out, 'steps', ...(exterior ? q : q.toReversed()), warmStone);
}

function mainGate(out, level) {
  const {
    minU: l,
    maxU: r,
    minV: v0,
    maxV: v1,
    halfOpening: h,
    bottomY: y,
    upperOpening: peak,
    height,
  } = main;
  const A = ellipseArch(h, 2.91, peak, [2, 3, 6, 10][level], 0);
  const B = ellipseArch(h * 0.955, 3.17, peak - 0.18, [2, 3, 6, 10][level], 0.12);
  archFace(out, l, r, y, 5.92, v1, A, buff, false);
  archFace(out, l, r, y + 0.36, 5.92, v0, B, field, true);
  face(out, 'stone', l, r, base, y, v1, warmStone);
  face(out, 'stone', l, r, base, y + 0.36, v0, stone, true);
  sideFace(out, l, r, base, height, v1, v0);
  vault(out, A, B, v1, v0, y, y + 0.36, 'brick', dusty);
  if (level > 0) {
    nose(out, 'brick', A, y, v1, false, 0.27);
    nose(out, 'brick', B, y + 0.36, v0, true, 0.18);
    if (level >= 2) {
      face(out, 'brick', -2.78, 2.78, 5.42, 5.52, v1 + 0.013, dusty);
      for (const x of [-2.78, 2.68])
        face(out, 'brick', x, x + 0.1, y + 0.105, 5.45, v1 + 0.012, dusty);
      for (let j = 1; j < A.length; j++) {
        const [u, b] = A[j - 1],
          [v, t] = A[j],
          m = (u + v) * 0.5,
          k = (b + t) * 0.5;
        face(out, 'brick', m - 0.043, m + 0.043, k + 0.19, k + 0.249, v1 + 0.024, red);
      }
    }
  }
  const held = level < 2 ? [3, 4][level] : 5;
  stairRun(out, 4.2, v1 - 0.04, -0.35, y, 0, 4.1, 0.23, held, level > 1 ? 6 : 2);
  stairRun(out, v1 - 0.035, v0 - 0.023, y, y + 0.36, 0.07, h * 0.94, 0, level > 0 ? 2 : 1, 1);
  stairRun(out, v0 - 0.02, -6.1, y + 0.36, 0.63, 0.12, 1.68, 0, level > 0 ? 2 : 1, 1);
  slits(out, level, 5.92, height);
  if (level >= 1) {
    solid(out, 'roof', l - 0.07, r + 0.067, 5.99, 6.11, v1 - 0.11, v1 + 0.12, pale);
    // Exposed brick and oak boards flare with the actual arch jambs.
    for (const w of [-1, 1]) {
      const left = w < 0 ? -h + 0.04 : h - 0.145,
        right = left + 0.105;
      solid(out, 'wood', left, right, y + 0.06, 2.48, v1 - 1.3, v1 - 0.013, wood);
      const c = w * 2.42;
      face(out, 'brick', c - 0.125, c + 0.125, 4.89, 5.14, v1 + 0.025, red);
    }
    if (level >= 2) {
      for (const w of [-1, 1])
        for (const v of [-0.93, -0.74, -0.55, -0.36, -0.17, 0.02]) {
          const u = w * (h - 0.098);
          solid(out, 'wood', u - 0.022, u + 0.022, y + 0.095, 2.46, v, v + 0.032, darker);
        }
    }
  }
  solid(
    out,
    'roof',
    l - 0.072,
    r + 0.107,
    height - 0.09,
    height + 0.14,
    v0 - 0.08,
    v1 + 0.12,
    cream,
  );
  if (level > 0) {
    face(out, 'roof', l + 0.07, r - 0.07, height - 0.77, height - 0.64, v1 + 0.012, pale);
    const n = level === 1 ? 10 : 19;
    for (let i = 0; i < n; i++) {
      const x = lerp(l + 0.295, r - 0.32, (i + 0.5) / n),
        v = v1 + 0.021;
      tri(
        out,
        'brick',
        P(x - 0.176, height - 0.6, v),
        P(x + 0.176, height - 0.6, v),
        P(x, height - 0.285, v),
        warmStone,
      );
      tri(
        out,
        'roof',
        P(x - 0.132, height - 0.582, v + 0.004),
        P(x + 0.132, height - 0.582, v + 0.004),
        P(x, height - 0.371, v + 0.004),
        pale,
      );
    }
  }
}
function bypassGate(out, level) {
  const { minU: l, maxU: r, minV: v0, maxV: v1, centerU: u, halfOpening: h, height } = bypass;
  const y = 0.65,
    Y = 0.84,
    A = ellipseArch(h, 2.03, 3.37, [1, 2, 4, 6][level], u);
  const B = ellipseArch(h * 0.967, 2.22, 3.43, [1, 2, 4, 6][level], u + 0.49);
  archFace(out, l, r, y, height, v1, A, field, false);
  archFace(out, l, r, Y, height, v0, B, pale, true);
  face(out, 'stone', l, r, base, y, v1, stone);
  face(out, 'stone', l, r, base, Y, v0, stone, true);
  sideFace(out, l, r, base, height, v1, v0);
  vault(out, A, B, v1, v0, y, Y, 'roof', darker);
  if (level > 0) nose(out, 'brick', A, y, v1, false, 0.15);
  stairRun(out, 3.28, v1 - 0.01, 0.42, y, u - 0.55, 1.29, 0.07, level > 0 ? 3 : 1, 1);
  stairRun(out, v1 - 0.01, v0 - 0.02, y, Y, u + 0.28, 1.06, 0, level > 0 ? 2 : 1, 1);
  const angle = level === 0 ? 4 : 9;
  top(out, 'roof', l, r, v0, v1, height, pale);
  for (let i = 0; i < angle; i++) {
    const x = lerp(l + 0.22, r - 0.24, (i + 0.5) / angle);
    solid(
      out,
      'roof',
      x - 0.145,
      x + 0.145,
      height - 0.038,
      height + 0.27,
      v0 + 0.086,
      v1 - 0.055,
      mix(buff, pale, 0.48),
    );
  }
}

function build(out, level) {
  mainGate(out, level);
  bypassGate(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
