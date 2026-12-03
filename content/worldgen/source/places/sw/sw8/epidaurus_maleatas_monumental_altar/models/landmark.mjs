import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.93),
  weathered: surface('wall', 'stone_limestone_weathered', 0.96),
};

const colors = palette({
  dressed: 'ded9cd',
  cap: 'e7e4db',
  bed: 'bdb2a1',
  footing: 'a99e8b',
  remnant: 'c5bbad',
  worn: 'b3a89d',
});
const [north, east] = plan.axes;
const point = (x, y, z) => [
  plan.center[0] + x * north[0] + z * east[0],
  y,
  plan.center[1] + x * north[1] + z * east[1],
];
const tint = (a, b, fraction) => a.map((value, index) => mix(value, b[index], fraction));
const tone = (index) => ((index * 53 + 7) % 23) / 22;

function grade(x) {
  const samples = plan.stockCenterline;
  const index = Math.max(0, Math.min(samples.length - 2, Math.floor((x - samples[0][0]) / 0.5)));
  const [a, lo] = samples[index];
  const [b, hi] = samples[index + 1];
  return mix(lo, hi, (x - a) / (b - a));
}

function bounds(x, inset) {
  const [start, end] = plan.bed.extent;
  const [south, north] = plan.bed.halfWidths;
  const half = mix(south, north, (x - start) / (end - start));
  return [-half + inset, half - inset * 0.15];
}

// The closeup bevels edge wear while the lower levels retain straight silhouettes.
function stone(out, slot, [start, end], zRange, bottom, top, color, bevel = 0, lip = 0) {
  const ring = (height, inset) => {
    const a = start + inset;
    const b = end - inset;
    const [lo, hi] = zRange(a);
    const [left, right] = zRange(b);
    const coords = bevel
      ? [
          [a + bevel, lo + inset],
          [a, lo + inset + bevel],
          [a, hi - inset - bevel],
          [a + bevel, hi - inset],
          [b - bevel, right - inset],
          [b, right - inset - bevel],
          [b, left + inset + bevel],
          [b - bevel, left + inset],
        ]
      : [
          [a, lo],
          [a, hi],
          [b, right],
          [b, left],
        ];
    return coords.map(([x, z]) => point(x, height(x), z));
  };
  const rings = [ring(bottom, 0)];
  if (lip) rings.push(ring((x) => top(x) - lip, 0));
  rings.push(ring(top, lip * 0.55));
  loft(out, slot, rings, color);
}

function bed(out, level) {
  const [start, end] = plan.bed.extent;
  stone(
    out,
    'weathered',
    [start, end],
    (x) => bounds(x, 0.1),
    (x) => grade(x) - 0.67,
    (x) => grade(x) + 0.105,
    colors.footing,
  );
  for (const [course, [inset, low, high]] of plan.bed.courses.entries()) {
    const pieces = [1, 3, 9, 12][level];
    const a = start + course * 0.09;
    const b = end - course * 0.09;
    for (let index = 0; index < pieces; index++) {
      const left = mix(a, b, index / pieces) + (index ? 0.003 : 0);
      const right = mix(a, b, (index + 1) / pieces) - (index + 1 < pieces ? 0.003 : 0);
      stone(
        out,
        'dressed',
        [left, right],
        (x) => bounds(x, inset),
        (x) => grade(x) + low,
        (x) => grade(x) + high,
        tint(colors.bed, colors.dressed, 0.08 + tone(course * 3 + index) * 0.15),
        level > 1 ? 0.012 : 0,
        level === 3 ? 0.015 : 0,
      );
    }
  }
}

function endGroups(out, level) {
  for (const { extent, fromEast, height } of plan.endGroups) {
    const [start, end] = extent;
    const top = (x) => grade(x) + 0.635 + height;
    const zRange = () => fromEast;
    if (level === 0) {
      stone(out, 'dressed', extent, zRange, (x) => grade(x) + 0.61, top, colors.dressed);
      continue;
    }
    const join = (x) => grade(x) + 0.72;
    const coping = (x) => top(x) - 0.13;
    stone(out, 'dressed', extent, zRange, (x) => grade(x) + 0.614, join, colors.bed, 0.031);
    const pieces = level === 1 ? 1 : 3;
    for (let index = 0; index < pieces; index++) {
      const a = mix(start, end, index / pieces) + 0.05;
      const b = mix(start, end, (index + 1) / pieces) - 0.05;
      // Match the end group while keeping only narrow joints between the large dressed blocks.
      const inset = index > 0 ? 0.043 : 0;
      stone(
        out,
        'dressed',
        [a - inset, b + (index + 1 < pieces ? 0.043 : 0)],
        () => [fromEast[0] + 0.046, fromEast[1] - 0.046],
        (x) => join(x) - 0.015,
        (x) => coping(x) + 0.013,
        tint(colors.dressed, colors.cap, tone(index) * 0.36),
        level > 1 ? 0.042 : 0,
      );
    }
    stone(
      out,
      'dressed',
      extent,
      zRange,
      coping,
      top,
      colors.cap,
      level > 1 ? 0.048 : 0,
      level === 3 ? 0.038 : 0,
    );
  }
}

function centerBlocks(out, level) {
  for (const [index, [x, z, length, width, height]] of plan.centerBlocks.entries()) {
    if (level === 0 && index % 2 === 0) continue;
    const crest = grade(x) + 0.63 + height;
    const slope = level > 1 ? (tone(index) - 0.5) * 0.13 : 0;
    stone(
      out,
      'weathered',
      [x - length / 2, x + length / 2],
      () => [z - width / 2, z + width / 2],
      (u) => grade(u) + 0.606,
      (u) => crest + (u - x) * slope,
      tint(colors.remnant, colors.worn, tone(index + 8) * 0.55),
      level > 1 ? 0.045 + tone(index) * 0.055 : 0,
      level === 3 ? 0.068 : 0,
    );
  }
}

function build(out, level) {
  bed(out, level);
  endGroups(out, level);
  centerBlocks(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
