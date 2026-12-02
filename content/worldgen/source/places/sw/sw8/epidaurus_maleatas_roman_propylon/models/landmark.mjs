import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.95),
  rubble: surface('wall', 'stone_limestone_weathered', 0.97),
};

const colors = palette({
  tread: 'b4ada1',
  treadLight: 'c3b9a7',
  rubble: 'beb4a6',
  rubbleLight: 'd1c9bd',
  bed: 'b9ae9f',
});
const [outward, across] = plan.axes;
const point = (x, y, z) => [x * outward[0] + z * across[0], y, x * outward[1] + z * across[1]];
const shade = (a, b, fraction) => a.map((value, i) => mix(value, b[i], fraction));
const noise = (seed, lane) => ((seed * 83 + lane * 49 + 19) % 47) / 46;

function stone(out, slot, [a, b], [c, d], low, high, tint, bevel = 0, chamfer = 0, seed = 0) {
  const ring = (y, inset) => {
    const x = a + inset;
    const z = c + inset;
    const end = b - inset;
    const edge = d - inset;
    const chip = (lane) => bevel * (0.55 + noise(seed, lane) * 0.6);
    const section = bevel
      ? [
          [x + chip(0), z],
          [x, z + chip(1)],
          [x, edge - chip(2)],
          [x + chip(3), edge],
          [end - chip(4), edge],
          [end, edge - chip(5)],
          [end, z + chip(6)],
          [end - chip(7), z],
        ]
      : [
          [x, z],
          [x, edge],
          [end, edge],
          [end, z],
        ];
    return section.map(([u, v]) => point(u, y, v));
  };
  const rings = [ring(low, 0)];
  if (chamfer) rings.push(ring(high - chamfer, 0));
  rings.push(ring(high, chamfer * 0.63));
  loft(out, slot, rings, tint);
}

function support(out, detail, extent, [left, right], bottom, top, seed) {
  const bands = detail > 1 ? 3 : 1;
  for (let band = 0; band < bands; band++) {
    const low = mix(bottom, top, band / bands);
    const high = mix(bottom, top, (band + 1) / bands);
    const inset = bands > 1 ? band * 0.016 : 0;
    const tint = shade(colors.bed, colors.rubbleLight, 0.12 + noise(seed, band) * 0.35);
    stone(
      out,
      'rubble',
      extent,
      [left + inset, right - inset],
      low,
      high,
      tint,
      detail > 1 ? 0.028 : 0,
      detail === 3 ? 0.028 : 0,
      seed + band,
    );
  }
}

function staircase(out, detail) {
  const { outside, treadDepths, width, outerRise, stepRise, base } = plan.stair;
  let boundary = outside;
  for (const [i, depth] of treadDepths.entries()) {
    const outside = boundary;
    boundary -= depth;
    const top = outerRise + stepRise * i;
    stone(
      out,
      'rubble',
      [boundary, outside],
      [-width / 2 + 0.026, width / 2 - 0.026],
      base,
      top - 0.12,
      colors.bed,
    );
    const segments = detail === 3 && [1, 3, 6, 7].includes(i) ? 2 : 1;
    for (let segment = 0; segment < segments; segment++) {
      const left = mix(-width / 2, width / 2, segment / segments);
      const right = mix(-width / 2, width / 2, (segment + 1) / segments);
      const gap = segments > 1 ? 0.007 : 0;
      const wear = detail > 1 ? (noise(i, segment + 4) - 0.5) * 0.018 : 0;
      stone(
        out,
        'dressed',
        [boundary + 0.003, outside + 0.014],
        [left + gap, right - gap],
        top - (i === 0 ? 0.2 : 0.147),
        top + wear,
        shade(colors.tread, colors.treadLight, 0.15 + noise(i, 0) * 0.41),
        detail > 1 ? 0.018 : 0,
        detail === 3 ? 0.017 : 0,
        i + segment * 12,
      );
    }
  }
}

function reception(out, detail) {
  const { a, b, across, top } = plan.landing;
  support(out, detail, [a, b], across, -0.59, top - 0.095, 32);
  const divisions = [1, 3, 5, 6][detail];
  for (let i = 0; i < divisions; i++) {
    const start = mix(a, b, i / divisions) + (i ? 0.007 : 0);
    const end = mix(a, b, (i + 1) / divisions) - (i + 1 < divisions ? 0.007 : 0);
    const tint = shade(colors.tread, colors.treadLight, 0.15 + noise(i + 19, 10) * 0.35);
    stone(
      out,
      'dressed',
      [start, end],
      across,
      top - 0.101,
      top + (noise(i, 3) - 0.5) * 0.021,
      tint,
      detail > 1 ? 0.023 : 0,
      detail === 3 ? 0.019 : 0,
      i + 17,
    );
  }
  const recess = plan.reception;
  support(out, detail, recess.extent, recess.across, -0.57, recess.top, 80);
  for (const [i, center] of [-1.25, 1.11].entries()) {
    const extent = [-1.57 + i * 0.08, -0.91 + i * 0.08];
    stone(
      out,
      'dressed',
      extent,
      [center - 0.23, center + 0.23],
      1.495,
      1.86 - i * 0.09,
      shade(colors.tread, colors.treadLight, 0.22),
      detail > 1 ? 0.045 : 0,
      detail === 3 ? 0.032 : 0,
      29 + i,
    );
  }
  stone(
    out,
    'rubble',
    [-3.37, -2.02],
    [-2.19, -1.72],
    1.36,
    1.93,
    colors.rubbleLight,
    detail > 1 ? 0.072 : 0,
    detail === 3 ? 0.044 : 0,
    17,
  );
}

function cheeks(out, detail) {
  for (const [side, { across, breaks, crests }] of plan.cheeks.entries()) {
    for (let i = 1; i < breaks.length; i++) {
      const start = breaks[i - 1];
      const end = breaks[i];
      const crest = crests[i - 1] * 0.51 + crests[i] * 0.49;
      const footing = -0.62;
      const bed = crest - 0.19;
      support(out, detail, [start, end], across, footing, detail ? bed : crest, i + side * 92);
      const blocks = [0, 1, 2, 3][detail];
      for (let j = 0; j < blocks; j++) {
        const left = mix(start, end, j / blocks) + 0.011;
        const right = mix(start, end, (j + 1) / blocks) - 0.011;
        const seed = 35 + side * 17 + i * 7 + j;
        stone(
          out,
          'rubble',
          [left, right],
          [across[0] - 0.008, across[1] + 0.008],
          bed - 0.035,
          crest + (noise(seed, 5) - 0.5) * 0.135,
          shade(colors.rubble, colors.rubbleLight, noise(seed, 0) * 0.62),
          detail > 1 ? 0.035 + noise(seed, 7) * 0.02 : 0,
          detail === 3 ? 0.047 : 0,
          seed,
        );
      }
    }
  }
  if (detail > 0) {
    stone(
      out,
      'rubble',
      [3.98, 4.35],
      [1.34, 1.86],
      -0.22,
      0.35,
      shade(colors.rubble, colors.rubbleLight, 0.35),
      detail > 1 ? 0.07 : 0,
      detail === 3 ? 0.065 : 0,
      214,
    );
  }
}

function build(out, detail) {
  staircase(out, detail);
  reception(out, detail);
  cheeks(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
