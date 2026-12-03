import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'brick_longformat', roughness: 0.99 },
  band: { slot: 'trim', graph: 'metal_painted', roughness: 0.95 },
};

const { height, footRadius, shaftRoot, shaftRadius, rimRadius, baseY } = site.shape;
const palette = (a) => a.split(' ').map(rgb);
const color = {
  base: palette('946854 986e59 8b624d 9e735d 8e654e'),
  lower: palette('8b6553 86604f 906a58 946a54 825a48'),
  mid: palette('805f51 795b4d 896656 846454 7e5b4d'),
  high: palette('6e5549 72574d 77594c 704f44 745d50'),
  trim: palette('a28976 aa8d77 9a836e a4866f a99580'),
  soot: palette('625248 635248 69564a 695945 69574d'),
  inner: palette('493a31 4b3c33 4d3e36 514238 524238'),
  steel: palette('827a6e 867969 817362 7b7265 8a7d6c'),
};
const rAt = (y) => shaftRoot + ((shaftRadius - shaftRoot) * (y - 5.71)) / (58.33 - 5.71);
const P = (r, y, a) => [r * Math.cos(a), y, r * Math.sin(a)];
const crownWall = (lower, upper, i, n) => {
  const a = (2 * Math.PI * i) / n;
  const b = (2 * Math.PI * (i + 1)) / n;
  return [
    P(lower.r, lower.y, a),
    P(upper.r, upper.y, a),
    P(upper.r, upper.y, b),
    P(lower.r, lower.y, b),
  ];
};
function ringWall(out, lower, upper, n, slot, pigments, phase) {
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    const b = (2 * Math.PI * (i + 1)) / n;
    const points = crownWall(lower, upper, i, n);
    const height = upper.y - lower.y;
    const delta = lower.r - upper.r;
    const norm = Math.hypot(height, delta);
    const x = (a + b) / 2;
    const normal = [(Math.cos(x) * height) / norm, delta / norm, (Math.sin(x) * height) / norm];
    const repeat = (lower.r + upper.r) / 2;
    const brickWidth = slot === 'band' ? 1 : 1.82;
    const courseHeight = slot === 'band' ? 1 : 0.79;
    const uv = [
      [a * repeat * brickWidth, lower.y * courseHeight],
      [a * repeat * brickWidth, upper.y * courseHeight],
      [b * repeat * brickWidth, upper.y * courseHeight],
      [b * repeat * brickWidth, lower.y * courseHeight],
    ];
    out.addQuad(slot, 'metric:uv', points, normal, uv, pigments[(i + phase) % pigments.length]);
  }
}

const R = (y, r) => ({ y, r });
function profile(out, n, rings, slot, tint, phase = 0) {
  for (const [i, lower] of rings.slice(0, -1).entries()) {
    ringWall(out, lower, rings[i + 1], n, slot, tint, phase);
  }
}

function shaft(out, level, n) {
  const sections =
    level === 0
      ? [5.71, 18.75, 36.42, 50.7, 58.33]
      : [5.71, 9.52, 16.15, 25.49, 34.7, 42.36, 49.26, 55.12, 58.33];
  for (const [i, y] of sections.slice(0, -1).entries()) {
    const h = sections[i + 1],
      v = (y + h) / 2;
    const pigment = v < 22 ? color.lower : v < 42 ? color.mid : color.high;
    profile(out, n, [R(y, rAt(y)), R(h, rAt(h))], 'brick', pigment, 1);
  }
  if (level === 0) return;
  const bands = level === 1 ? 10 : level === 2 ? 20 : 34;
  const width = level === 1 ? 0.085 : level === 2 ? 0.064 : 0.055;
  for (let i = 0; i < bands; i++) {
    const y = 7.48 + i * (49.88 / bands),
      h = y + width;
    profile(out, n, [R(y, rAt(y) + 0.014), R(h, rAt(h) + 0.016)], 'band', color.steel, 2);
  }
}

function top(out, level, n) {
  const profileLines =
    level === 0
      ? [R(58.33, shaftRadius), R(59.42, rimRadius), R(height, rimRadius - 0.017)]
      : [
          R(58.33, shaftRadius),
          R(58.517, shaftRadius - 0.011),
          R(58.598, rimRadius),
          R(58.716, rimRadius + 0.101),
          R(58.801, rimRadius + 0.094),
          R(58.932, rimRadius + 0.024),
          R(59.061, rimRadius + 0.018),
          R(59.132, rimRadius + 0.106),
          R(59.254, rimRadius + 0.106),
          R(59.385, rimRadius + 0.039),
          R(59.511, rimRadius + 0.041),
          R(59.612, rimRadius + 0.129),
          R(59.765, rimRadius + 0.141),
          R(59.858, rimRadius + 0.076),
          R(59.946, rimRadius + 0.065),
          R(height, rimRadius + 0.011),
        ];
  profile(out, n, profileLines, 'trim', color.soot, 4);
  if (level > 1)
    for (const y of [55.25, 56.016, 57.06, 57.99, 59.405, 59.87]) {
      const r = y < 58.33 ? rAt(y) : rimRadius + 0.071;
      profile(out, n, [R(y, r + 0.012), R(y + 0.055, r + 0.013)], 'band', color.steel, 2);
    }
  const outer = profileLines.at(-1).r,
    inner = level === 0 ? 1.11 : 1.113;
  const hole = level === 0 ? 58.662 : 56.12;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const A = P(outer, height, a),
      B = P(outer, height, b);
    const L = P(inner, height, a),
      R = P(inner, height, b);
    const p = P(inner - 0.042, hole, a),
      q = P(inner - 0.042, hole, b);
    quad4(out, 'trim', A, L, R, B, color.trim[(i + 4) % color.trim.length]);
    quad4(out, 'brick', p, q, R, L, color.inner[(i + 3) % color.inner.length]);
    tri(out, 'brick', [0, hole, 0], q, p, color.inner[1]);
  }
}

function build(out, level) {
  const n = [15, 22, 32, 44][level];
  profile(
    out,
    n,
    [R(baseY, footRadius - 0.014), R(0.1, footRadius), R(4.84, footRadius - 0.058)],
    'brick',
    color.base,
  );
  const ledges =
    level === 0
      ? [R(4.84, footRadius - 0.058), R(5.16, footRadius + 0.028), R(5.71, shaftRoot)]
      : [
          R(4.84, footRadius - 0.058),
          R(4.928, footRadius + 0.009),
          R(5.05, footRadius + 0.056),
          R(5.16, footRadius + 0.056),
          R(5.239, footRadius + 0.037),
          R(5.35, footRadius + 0.047),
          R(5.438, footRadius + 0.046),
          R(5.51, footRadius - 0.009),
          R(5.61, shaftRoot - 0.015),
          R(5.71, shaftRoot),
        ];
  profile(out, n, ledges, 'trim', color.trim, 4);
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    tri(
      out,
      'brick',
      [0, baseY, 0],
      P(footRadius - 0.014, baseY, a),
      P(footRadius - 0.014, baseY, b),
      color.base[0],
    );
  }
  shaft(out, level, n);
  top(out, level, n);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
