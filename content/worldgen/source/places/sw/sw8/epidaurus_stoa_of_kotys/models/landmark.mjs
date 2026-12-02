import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  course: surface('wall', 'stone_limestone_weathered', 0.97),
  dressed: surface('trim', 'stone_limestone_raw', 0.94),
};

const colors = palette({
  grayBuff: 'b8afa0',
  grayBrown: '9c9487',
  chalk: 'b8afa4',
  ash: '9e9485',
});
const [east, south] = plan.axes;
const point = (x, y, z) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const { spacing, origin, heights } = plan.grade;

function ground(x, z) {
  const u = (x - origin[0]) / spacing;
  const v = (z - origin[1]) / spacing;
  const i = Math.floor(u);
  const j = Math.floor(v);
  return mix(
    mix(heights[j][i], heights[j][i + 1], u - i),
    mix(heights[j + 1][i], heights[j + 1][i + 1], u - i),
    v - j,
  );
}

function pick(seed, index) {
  const integer = Math.imul(seed + 5741, 147251) + Math.imul(index + 1, 36413);
  return ((Math.imul(integer ^ (integer >>> 11), 0x45d9f3b) >>> 16) & 1023) / 1023;
}

function blockCorners(length, width, detail, seed) {
  const halfLength = length / 2;
  const halfWidth = width / 2;
  if (detail === 0) {
    return [
      [-halfLength, -halfWidth],
      [-halfLength, halfWidth],
      [halfLength, halfWidth],
      [halfLength, -halfWidth],
    ];
  }
  const bevel = Math.min(halfLength * 0.34, halfWidth * 0.34, detail > 1 ? 0.17 : 0.075);
  const chip = (i) => bevel * (0.16 + 0.92 * pick(seed, i));
  return [
    [-halfLength + chip(0), -halfWidth],
    [-halfLength, -halfWidth + chip(1)],
    [-halfLength, halfWidth - chip(2)],
    [-halfLength + chip(3), halfWidth],
    [halfLength - chip(4), halfWidth],
    [halfLength, halfWidth - chip(5)],
    [halfLength, -halfWidth + chip(6)],
    [halfLength - chip(7), -halfWidth],
  ];
}

function drumCorners(length, width, detail, seed) {
  const count = [8, 10, 13, 17][detail];
  return Array.from({ length: count }, (_, i) => {
    const angle = (-i / count) * 2 * Math.PI;
    const edge = 0.87 + pick(seed, i) * 0.13;
    return [(Math.cos(angle) * length * edge) / 2, (Math.sin(angle) * width * edge) / 2];
  });
}

function stone(out, slot, footprint, height, detail, seed, drum = false) {
  const [x, z, length, width] = footprint;
  const corners = drum
    ? drumCorners(length, width, detail, seed)
    : blockCorners(length, width, detail, seed);
  const angle = (pick(seed, 26) - 0.5) * (drum ? 0.25 : 0.1);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const ring = (offset, scale, irregular) =>
    corners.map(([a, b], i) => {
      const u = x + (a * c - b * s) * scale;
      const v = z + (a * s + b * c) * scale;
      return point(u, ground(u, v) + offset - irregular * pick(seed, i + 20), v);
    });
  const rings = [ring(-0.22, 1, 0)];
  if (detail > 1) rings.push(ring(height - Math.min((height + 0.22) * 0.27, 0.085), 1, 0.06));
  rings.push(ring(height, drum ? 0.89 : detail > 0 ? 0.95 : 1, detail > 0 ? 0.06 : 0));
  const [base, aged] =
    slot === 'dressed' ? [colors.chalk, colors.ash] : [colors.grayBuff, colors.grayBrown];
  const color = base.map((value, i) => mix(value, aged[i], pick(seed, 18)));
  loft(out, slot, rings, color);
}

function course(out, [kind, start, end, v, width, height], detail, seed) {
  const maxSpan = [5.3, 2.7, 1.65, 1.29][detail];
  const count = Math.ceil((end - start) / maxSpan);
  const step = (end - start) / count;
  const split = (i) =>
    i === 0 || i === count ? start + step * i : start + step * (i + (pick(seed, i) - 0.5) * 0.3);
  for (let i = 0; i < count; i++) {
    const a = split(i);
    const b = split(i + 1);
    const code = 108 * seed + i;
    const dressed = kind === 'edge' || (kind === 'front' && pick(code, 9) > 0.3);
    const gap = (detail > 0 ? 0.036 : 0.02) + pick(code, 3) * 0.031;
    stone(
      out,
      dressed ? 'dressed' : 'course',
      [
        (a + b) / 2,
        v + (pick(code, 15) - 0.5) * width * 0.18,
        b - a - gap,
        width * (0.75 + 0.25 * pick(code, 7)),
      ],
      height + 0.11 * (pick(code, 11) - 0.5),
      detail,
      code,
    );
  }
}

function build(out, detail) {
  for (const [index, run] of plan.courses.entries()) course(out, run, detail, index + 1);
  for (const [index, [x, z, length, width, height, kind]] of plan.bases.entries()) {
    stone(
      out,
      kind === 'drum' && index % 3 === 1 ? 'dressed' : 'course',
      [x, z, length, width],
      height,
      detail,
      2201 + index,
      kind === 'drum',
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
