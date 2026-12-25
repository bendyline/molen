/** Exposed eastern altar of Temple D, Agrigento. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  treads: surface('trim', 'stone_limestone_raw', 0.93),
  courses: surface('wall', 'stone_limestone_weathered', 0.98),
};
const tone = palette({
  cream: 'cfb28b',
  buff: 'c4aa81',
  sand: 'c2a279',
  coarse: 'a99473',
  honey: 'b59a70',
  gray: 'af9d81',
});
const dressed = [tone.cream, tone.buff, tone.sand, tone.buff];
const weathered = [tone.coarse, tone.honey, tone.gray, tone.honey, tone.sand];
const p = (x, y, z) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];

// Blocks go this far below the sampled ground, so none stands free where another open terrain
// source has a steeper slope here.
const FOOTING = 1.1;
function grade(x, z) {
  const u = x + 7,
    v = z + 17,
    i = Math.floor(u),
    j = Math.floor(v);
  const a = site.grade[j],
    b = site.grade[j + 1];
  return mix(mix(a[i], a[i + 1], u - i), mix(b[i], b[i + 1], u - i), v - j);
}

function stone(out, slot, x, z, w, d, a, b, seed, color, erosion) {
  const chips = Math.min(w * 0.145, d * 0.13, (b - a) * 0.31, erosion);
  const corners = [
    [-0.5, -0.5],
    [-0.5, 0.5],
    [0.5, 0.5],
    [0.5, -0.5],
  ];
  function ring(y, worn) {
    return corners.map(([u, v], i) => {
      const v0 = ((seed + i * 13 + 1) % 19) / 19,
        v1 = ((seed + i * 5 + 11) % 21) / 21,
        v2 = ((seed + i * 7 + 2) % 17) / 17;
      return p(
        x + u * w + (worn ? v0 * chips : 0),
        y - (worn ? v2 * chips * 0.51 : 0),
        z + v * d - (worn ? v1 * chips : 0),
      );
    });
  }
  loft(out, slot, [ring(a, false), ring(b, true)], color);
}

function run(
  out,
  tier,
  slot,
  x,
  w,
  z0,
  z1,
  height,
  seed,
  { cap, base, depth = FOOTING, pace = 1.15 } = {},
) {
  const size = z1 - z0;
  const count = Math.max(1, Math.round(size / (pace * [9.4, 4.2, 1.64, 1][tier])));
  const tints = slot === 'courses' ? weathered : dressed;
  let z = z0;
  for (let i = 0; i < count; i++) {
    const joint = 0.017 + (tier > 1 ? ((i * 7 + seed) % 8) * 0.005 : 0);
    const next =
      i === count - 1
        ? z1
        : z0 + (size / count) * (i + 1) + (tier > 1 ? (((i * 11 + seed) % 7) - 3) * 0.046 : 0);
    const center = (z + next) / 2;
    const y = grade(x, center);
    const high = cap ?? y + height;
    const low = base ?? Math.min(high - 0.15, y - depth);
    const wear = tier >= 2 ? 0.075 + ((i * 13 + seed) % 7) * 0.027 : 0;
    stone(
      out,
      slot,
      x,
      center,
      w,
      next - z - joint,
      low,
      high,
      i + seed,
      tints[(i + seed) % tints.length],
      wear,
    );
    z = next;
  }
}

// Generic layout on the published 29.45 × 7.50 m envelope (site.length × site.width): no open plan
// of the surviving courses is used. Seven 0.6 m step bands rise 0.16 m each from the west edge,
// each 0.3 m shorter at both ends than the one below; five equal east support blocks with 0.4 m
// joints; ten fallen crown blocks evenly spaced along the axis.
const halfL = site.length / 2;
const halfW = site.width / 2;

function steppedFront(out, tier) {
  for (let i = 0; i < 7; i++) {
    const x = -halfW + 0.3 + 0.55 * i;
    const inset = 0.4 + 0.3 * i;
    const slot = i === 0 ? 'courses' : 'treads';
    run(out, tier, slot, x, 0.6, -halfL + inset, halfL - inset, 0.15 + 0.16 * i, 11 + i, {
      pace: 1.42,
    });
  }
}

function eastSupport(out, tier) {
  const joint = 0.4;
  const span = (site.length - 0.8 - 4 * joint) / 5;
  for (let i = 0; i < 5; i++) {
    const z0 = -halfL + 0.4 + i * (span + joint);
    const z1 = z0 + span;
    const center = (z0 + z1) / 2;
    const g = grade(halfW - 0.6, center);
    const cap = g + 0.79 + (i % 3) * 0.15;
    run(out, tier, 'courses', halfW - 0.6, 1.2, z0, z1, 0, 26 + i, {
      base: g - FOOTING,
      cap: tier === 0 ? cap : g + 0.22,
      pace: 1.44,
    });
    if (tier > 0)
      run(out, tier, 'courses', halfW - 0.75, 1.16, z0 + 0.03, z1 - 0.11, 0, 37 + i, {
        base: g + 0.19,
        cap,
        pace: 1.54,
      });
    if (i % 2 === 0)
      run(out, tier, 'courses', halfW - 0.9, 1.06, z0 + 0.38, z1 - 0.42, 0, 43 + i, {
        base: cap - 0.04,
        cap: cap + 0.3,
        pace: 1.61,
      });
  }
}

const fragments = Array.from({ length: 10 }, (_, i) => [
  1.0 + 0.8 * (i % 2),
  -halfL + 1.5 + (i * (site.length - 3)) / 9,
  1.3,
  1.4,
  0.5 + 0.1 * (i % 3),
]);

function brokenCrown(out, tier) {
  for (const [i, [x, z, w, d, h]] of fragments.entries()) {
    if (tier === 0 && i % 2 !== 0) continue;
    const y = grade(x, z);
    stone(
      out,
      'courses',
      x,
      z,
      w,
      d,
      y - FOOTING,
      y + h,
      i + 76,
      weathered[i % 5],
      tier >= 2 ? 0.19 : 0,
    );
    if (tier === 3 && i % 3 !== 0) {
      const a = x + 0.68,
        b = z + 0.49,
        floor = grade(a, b);
      stone(
        out,
        'courses',
        a,
        b,
        w * 0.52,
        d * 0.57,
        floor - FOOTING,
        floor + h * 0.46,
        i + 91,
        weathered[(i + 2) % 5],
        0.17,
      );
    }
  }
}

function build(out, tier) {
  steppedFront(out, tier);
  eastSupport(out, tier);
  brokenCrown(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
