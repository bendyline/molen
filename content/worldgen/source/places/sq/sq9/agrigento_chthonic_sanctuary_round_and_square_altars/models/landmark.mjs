/** Exposed open-air round and square altar pair on the western terrace. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  stone: surface('trim', 'stone_limestone_raw', 0.96),
  weathered: surface('foundation', 'stone_limestone_weathered', 0.98),
};
const tones = palette({
  honey: 'c5a476',
  buff: 'c6ab84',
  worn: 'c0aa88',
  dark: 'b09772',
  cream: 'cfbea0',
  clay: 'b4a58f',
  cool: 'bab09a',
});
const chance = (n) => ((13 * n * n + 19 * n + 27) % 163) / 162;
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const round = plan.roundAltar;
const sa = plan.squareAltar;
const rad = Math.PI / 180;
const circleGrade = (angle) => {
  const i = (((angle % 360) + 360) % 360) / 4;
  const lower = Math.floor(i);
  return mix(round.outerGrade[lower], round.outerGrade[lower + 1], i - lower);
};
const qPoint = (x, y, z) => [
  sa.center[0] + x * sa.east[0] + z * sa.south[0],
  y,
  sa.center[1] + x * sa.east[1] + z * sa.south[1],
];

function circularBlock(out, tier, s, e, inner, outer, bottom, top, slot, tint, seed) {
  const bevel = Math.min((outer - inner) * 0.145, 0.1);
  const cut = Math.min((e - s) * 0.095, 0.56);
  const ring = (y, k, jitter) => {
    const wi = inner + bevel * k,
      wo = outer - bevel * k,
      a = s + cut * k,
      b = e - cut * k;
    const edge = (b - a) * (0.07 + 0.05 * chance(seed + 7));
    const shape =
      tier >= 2
        ? [
            [wi + bevel, a],
            [wi, a + edge],
            [wi, b - edge],
            [wi + bevel, b],
            [wo - bevel, b],
            [wo, b - edge],
            [wo, a + edge],
            [wo - bevel, a],
          ]
        : [
            [wi, a],
            [wi, b],
            [wo, b],
            [wo, a],
          ];
    return shape.map(([r, t], i) => {
      const a = t * rad;
      const wave = jitter * (chance(seed + i * 7) - 0.5);
      const u = r + 0.19 * wave;
      return [u * Math.cos(a), y(t) + wave, u * Math.sin(a)];
    });
  };
  const plates = [ring(bottom, 0.35, 0), ring(top, tier > 0 ? 1 : 0, tier === 3 ? 0.081 : 0.018)];
  if (tier >= 2)
    plates.splice(
      1,
      0,
      ring((t) => top(t) - 0.086, 0, 0.025),
    );
  loft(out, slot, plates, tint);
}

function segmentedRing(out, tier, args) {
  const {
    begin = 0,
    end = 360,
    buffer = 0.32,
    radius: [inside, outside],
    count,
    bottom,
    top,
    slot,
    seed,
  } = args;
  const step = (end - begin) / count;
  const anchors = Array.from(
    { length: count + 1 },
    (_, i) =>
      begin +
      i * step +
      (i > 0 && i < count && tier >= 2 ? 0.34 * step * (chance(seed + i * 29) - 0.5) : 0),
  );
  for (let i = 0; i < count; i++) {
    const k = seed + i * 7;
    const tint =
      slot === 'weathered'
        ? blend(tones.worn, chance(k) > 0.62 ? tones.cool : tones.dark, 0.19 + 0.48 * chance(k + 4))
        : blend(
            tones.buff,
            chance(k) > 0.64 ? tones.cream : tones.honey,
            0.2 + 0.4 * chance(k + 3),
          );
    const weather = tier >= 2 ? 0.12 * (chance(k + 2) - 0.5) : 0;
    const angularGap = buffer * (0.6 + 0.74 * chance(k + 8));
    circularBlock(
      out,
      tier,
      anchors[i] + angularGap,
      anchors[i + 1] - angularGap,
      inside + weather,
      outside - weather * 0.48,
      bottom,
      (a) => top(a) + weather,
      slot,
      tint,
      k,
    );
  }
}

function roundAltar(out, tier) {
  const h = round.mainTop;
  // Leave the centre open to the host grade. There is a worn lower step and a separate raised mantle.
  // Ring radii come from the plan; the mantle spans the outer half of the upper radius, and four
  // radial stones (Marconi's photograph) sit at generic, evenly spaced diagonals.
  segmentedRing(out, tier, {
    radius: [round.pitRadius, round.baseRadius],
    count: [13, 19, 23, 25][tier],
    buffer: tier === 0 ? 0 : 0.15,
    bottom: (a) => circleGrade(a) - 0.41,
    top: () => h - 0.29,
    slot: 'weathered',
    seed: 10,
  });
  segmentedRing(out, tier, {
    radius: [round.radius / 2, round.radius],
    count: [12, 18, 20, 25][tier],
    buffer: tier === 0 ? 0.07 : 0.21,
    bottom: () => h - 0.3,
    top: () => h,
    slot: 'stone',
    seed: 41,
  });
  segmentedRing(out, tier, {
    radius: [round.pitRadius, round.collarRadius],
    count: [6, 9, 11, 13][tier],
    buffer: 0.33,
    bottom: () => h - 0.291,
    top: () => h + 0.084,
    slot: 'stone',
    seed: 87,
  });
  for (const [i, angle] of [45, 135, 225, 315].entries()) {
    const discolor = blend(tones.worn, tones.buff, chance(i + 17) * 0.62);
    circularBlock(
      out,
      tier,
      angle - 8.5,
      angle + 7.5,
      round.collarRadius + 0.04,
      round.radius / 2 + 0.18,
      () => h - 0.298,
      () => h - 0.043,
      'stone',
      discolor,
      131 + i * 9,
    );
  }
}

function squareBlock(out, tier, x, z, X, Z, y, Y, slot, k) {
  const vary = tier === 3 ? 0.063 : tier === 2 ? 0.026 : 0;
  const cut = Math.min((X - x) * 0.12, (Z - z) * 0.13, 0.102);
  const profile = (h, inset, noise) => {
    const u = x + cut * inset,
      U = X - cut * inset,
      v = z + cut * inset,
      V = Z - cut * inset;
    const points =
      tier > 1
        ? [
            [u, v + cut],
            [u, V - cut],
            [u + cut, V],
            [U - cut, V],
            [U, V - cut],
            [U, v + cut],
            [U - cut, v],
            [u + cut, v],
          ]
        : [
            [u, v],
            [u, V],
            [U, V],
            [U, v],
          ];
    return points.map(([a, b], i) => qPoint(a, h + noise * (chance(k + i * 3) - 0.5), b));
  };
  const tint =
    slot === 'weathered'
      ? blend(tones.clay, tones.worn, chance(k + 3) * 0.42)
      : blend(tones.buff, chance(k) > 0.63 ? tones.cream : tones.worn, 0.22 + 0.46 * chance(k + 9));
  const slices = [profile(y, 0.22, 0), profile(Y, tier >= 1 ? 0.56 : 0, vary)];
  if (tier > 1) slices.splice(1, 0, profile(Y - 0.084, 0, 0.026));
  loft(out, slot, slices, tint);
}
function squareAltar(out, tier) {
  const L = sa.length * 0.5,
    W = sa.width * 0.5,
    h = sa.top,
    bottom = sa.grade - 0.36;
  let k = 0;
  squareBlock(out, tier, -L, -W, L, W, bottom, h - 0.202, 'weathered', 61);
  const course = 0.49;
  const counts = [2, 4, 5, 6];
  for (const [j, [side, flip]] of [
    [-1, false],
    [1, false],
    [-1, true],
    [1, true],
  ].entries()) {
    const span = flip ? W - course : L;
    const edge = flip ? L : W;
    const s = side * (edge - course * 0.5);
    for (let i = 0; i < counts[tier]; i++) {
      const u = -span + (2 * span * i) / counts[tier];
      const U = -span + (2 * span * (i + 1)) / counts[tier];
      const k = 117 + j * 31 + i * 7;
      const gap = tier > 0 ? 0.024 + 0.023 * chance(k + 2) : 0;
      const top = h + 0.096 * (chance(k + 4) - 0.5);
      const sides = flip
        ? [s - course * 0.5, u + gap, s + course * 0.5, U - gap]
        : [u + gap, s - course * 0.5, U - gap, s + course * 0.5];
      squareBlock(out, tier, ...sides, h - 0.22, top, 'stone', k);
    }
  }
  const rows = [2, 3, 4, 5][tier];
  for (let a = 0; a < rows; a++) {
    for (let b = 0; b < rows; b++) {
      const q = L - course - 0.028,
        r = W - course - 0.028;
      const drift = (i, j) =>
        tier > 1 && i > 0 && i < rows ? 0.27 * (chance(i * 21 + j * 32) - 0.5) : 0;
      const x = mix(-q, q, a / rows) + drift(a, b),
        X = mix(-q, q, (a + 1) / rows) + drift(a + 1, b);
      const z = mix(-r, r, b / rows) + drift(b, 1),
        Z = mix(-r, r, (b + 1) / rows) + drift(b + 1, 1);
      const split = tier > 0 ? 0.008 + 0.018 * chance(k + 9) : 0;
      const top = h - 0.08 + 0.09 * (chance(k + 27) - 0.5);
      if (tier >= 2 && ((a === 1 && b === rows - 2) || (a === rows - 2 && b === 1))) {
        squareBlock(
          out,
          tier,
          x + 0.028,
          z + 0.034,
          X - 0.042,
          Z - 0.051,
          h - 0.236,
          top - 0.035,
          'weathered',
          k++,
        );
      } else {
        squareBlock(
          out,
          tier,
          x + split,
          z + split,
          X - split,
          Z - split,
          h - 0.235,
          top,
          'stone',
          k++,
        );
      }
    }
  }
}
function build(out, tier) {
  roundAltar(out, tier);
  squareAltar(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
