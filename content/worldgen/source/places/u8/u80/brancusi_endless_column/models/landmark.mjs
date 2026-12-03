/** Brâncuși's square, convex-sided cast modules and the park-grade aggregate footing. */
import { readFileSync } from 'node:fs';
import {
  fan,
  lathe,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
const dimensions = site.geometry;
const broad = dimensions.maximumWidth;
const neck = dimensions.neckWidth;
const corner = [
  [0.5, -0.5],
  [-0.5, -0.5],
  [-0.5, 0.5],
  [0.5, 0.5],
];
const brass = rgb('cfb973');
const basement = rgb('b8a978');
const aggregate = rgb('b9ae9d');

export const surfaces = {
  brass: { slot: 'wall', graph: 'metal_bronze_cast', roughness: 0.53, metallic: 0.57 },
  gravel: { slot: 'foundation', graph: 'gravel', roughness: 0.95 },
};

function strip(out, lower, upper, tiers, color, convex) {
  const [vertical, lateral] = tiers;
  for (let side = 0; side < corner.length; side++) {
    const a = corner[side],
      b = corner[(side + 1) % corner.length];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const sample = (j, k) => {
      const u = j / lateral,
        v = k / vertical;
      // The cast profiles bow slightly between their defined widths. The corner crease remains.
      const w = lower[1] * (1 - v) + upper[1] * v + 4 * v * (1 - v) * convex;
      const face = 4 * u * (1 - u) * convex * 0.32;
      return [
        w * (a[0] + dx * u) - dz * face,
        lower[0] + (upper[0] - lower[0]) * v,
        w * (a[1] + dz * u) + dx * face,
      ];
    };
    for (let j = 0; j < lateral; j++) {
      for (let k = 0; k < vertical; k++) {
        const a = sample(j, k),
          b = sample(j + 1, k),
          c = sample(j + 1, k + 1),
          d = sample(j, k + 1);
        tri(out, 'brass', a, b, c, color);
        tri(out, 'brass', a, c, d, color);
      }
    }
  }
}

function silhouette(out, tier) {
  const detail = [
    [1, 1],
    [2, 1],
    [4, 2],
    [6, 3],
  ][tier];
  const lower = dimensions.lowerHalfHeight;
  const full = dimensions.fullModuleHeight;
  const pitch = full / 2;
  const upper = dimensions.totalHeight;
  strip(out, [-0.23, broad], [dimensions.lowerPrism, broad], [1, 1], basement, 0);
  strip(out, [dimensions.lowerPrism, broad], [lower, neck], detail, brass, 0.031);
  for (let i = 0; i < dimensions.count; i++) {
    const start = lower + i * full,
      shoulder = start + pitch,
      end = start + full;
    strip(out, [start, neck], [shoulder, broad], detail, brass, 0.031);
    strip(out, [shoulder, broad], [end, neck], detail, brass, 0.031);
  }
  strip(out, [upper - dimensions.upperHalfHeight, neck], [upper, broad], detail, brass, 0.031);
  fan(
    out,
    'brass',
    corner.map(([x, z]) => [x * broad, upper, z * broad]),
    brass,
  );
  fan(
    out,
    'brass',
    corner.toReversed().map(([x, z]) => [x * broad, -0.23, z * broad]),
    basement,
  );
}

function build(out, tier) {
  silhouette(out, tier);
  const radius = site.padRadius;
  const sides = [10, 16, 24, 40][tier];
  // The narrow edge stands just above the native +0.18 m semantic cover.
  lathe(
    out,
    'gravel',
    [0, 0],
    [
      [-0.19, radius, radius],
      [0.255, radius, radius],
      [0.275, radius - 0.018, radius - 0.018],
    ],
    sides,
    aggregate,
    { top: true },
  );
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
export const buildCloseup = buildMaster;
