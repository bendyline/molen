import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  weathered: surface('wall', 'stone_limestone_weathered', 0.97),
  dressed: surface('trim', 'stone_limestone_raw', 0.94),
  sediment: surface('foundation', 'gravel', 0.99),
};

const colors = palette({
  grayBuff: 'b2aa99',
  lichen: '8f887a',
  chalk: 'b9ae9e',
  stoneShade: 'a3998b',
  baySilt: '8b7c5f',
  channelBed: 'a28968',
});
const [east, south] = plan.axes;
const point = (u, y, v) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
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

function stone(out, slot, footprint, bottom, top, detail, seed) {
  const [x, z, length, width] = footprint;
  const a = length / 2;
  const b = width / 2;
  const n = Math.min(a * 0.32, b * 0.32, detail > 1 ? 0.14 : 0.07);
  const chip = (i) => n * (0.19 + 0.78 * pick(seed, i));
  const corners = detail
    ? [
        [-a + chip(0), -b],
        [-a, -b + chip(1)],
        [-a, b - chip(2)],
        [-a + chip(3), b],
        [a - chip(4), b],
        [a, b - chip(5)],
        [a, -b + chip(6)],
        [a - chip(7), -b],
      ]
    : [
        [-a, -b],
        [-a, b],
        [a, b],
        [a, -b],
      ];
  const ring = (dy, taper, relief) =>
    corners.map(([px, pz], i) => {
      const u = x + px * taper;
      const v = z + pz * taper;
      return point(u, ground(u, v) + dy - relief * pick(seed, i + 13), v);
    });
  const rings = [ring(bottom, 1, 0)];
  if (detail > 1) rings.push(ring(top - Math.min((top - bottom) * 0.25, 0.094), 1, 0.055));
  rings.push(ring(top, detail ? 0.95 : 1, detail ? 0.055 : 0));
  const [light, shade] =
    slot === 'dressed' ? [colors.chalk, colors.stoneShade] : [colors.grayBuff, colors.lichen];
  const color = light.map((v, i) => mix(v, shade[i], pick(seed, 16)));
  loft(out, slot, rings, color);
}

function run(
  out,
  [axis, start, end, cross, width, height],
  detail,
  seed,
  bottom = -0.26,
  slot = 'weathered',
) {
  const parts = Math.ceil((end - start) / [6.9, 2.8, 1.61, 1.13][detail]);
  const step = (end - start) / parts;
  const cut = (i) =>
    i === 0 || i === parts ? start + step * i : start + step * (i + (pick(seed, i) - 0.5) * 0.29);
  for (let i = 0; i < parts; i++) {
    const a = cut(i);
    const b = cut(i + 1);
    const code = seed * 123 + i;
    const near = (a + b) / 2;
    const length = b - a - 0.018 - pick(code, 8) * 0.021;
    const thickness = width * (0.91 + pick(code, 6) * 0.09);
    const footprint =
      axis === 'u' ? [near, cross, length, thickness] : [cross, near, thickness, length];
    stone(out, slot, footprint, bottom, height + (pick(code, 9) - 0.5) * 0.14, detail, code);
  }
}

function floor(out, bounds, offset, color) {
  const [u0, v0, u1, v1] = bounds;
  const at = (u, v) => point(u, ground(u, v) + offset, v);
  quad4(out, 'sediment', at(u0, v0), at(u0, v1), at(u1, v1), at(u1, v0), color);
}

function retainBasinBanks(out, room) {
  const [u0, v0, u1, v1] = room.rect;
  const rear = room.width * 0.26;
  const ring = [
    [u0 - rear, v0 - rear],
    [u1 + rear, v0 - rear],
    [u1 + rear, v1 + rear],
    [u0 - rear, v1 + rear],
  ];
  const at = ([u, v], offset) => point(u, ground(u, v) + offset, v);
  // The bank behind the visible stone joints meets undisturbed grade and the buried courses.
  for (const [index, a] of ring.entries()) {
    const b = ring[(index + 1) % ring.length];
    quad4(
      out,
      'weathered',
      at(a, -room.depth - 0.12),
      at(b, -room.depth - 0.12),
      at(b, 0.05),
      at(a, 0.05),
      colors.lichen,
    );
  }
}

function basin(out, room, detail, seed) {
  const [u0, v0, u1, v1] = room.rect;
  const { depth, width, lip } = room;
  const margin = width * 0.24;
  floor(out, [u0 - margin, v0 - margin, u1 + margin, v1 + margin], -depth, colors.baySilt);
  const courses = [
    ['u', u0, u1, v0, width, lip],
    ['u', u0, u1, v1, width, lip + 0.05],
    ['v', v0 + width * 0.41, v1 - width * 0.41, u0, width, lip + 0.08],
    ['v', v0 + width * 0.41, v1 - width * 0.41, u1, width, lip],
  ];
  for (const [index, course] of courses.entries())
    run(out, course, detail, seed + index, -depth - 0.21, index === 1 ? 'dressed' : 'weathered');
  retainBasinBanks(out, room);
}

function conduit(out, detail) {
  const [u0, u1, z, width] = plan.conduit;
  const rail = 0.23;
  floor(out, [u0, z - width * 0.28, u1, z + width * 0.28], 0.04, colors.channelBed);
  for (const [index, side] of [-1, 1].entries()) {
    run(
      out,
      ['u', u0, u1, z + (side * (width - rail)) / 2, rail, 0.16],
      detail,
      258 + index,
      -0.12,
      'dressed',
    );
  }
}

function build(out, detail) {
  for (const [i, wall] of plan.walls.entries()) run(out, wall, detail, i + 1);
  for (const [i, room] of plan.basins.entries()) basin(out, room, detail, 140 + i * 9);
  for (const [i, [x, z, length, width, height]] of plan.bases.entries())
    stone(out, 'weathered', [x, z, length, width], -0.24, height, detail, 303 + i);
  for (const [i, [x, z, length, width]] of plan.paving.entries())
    stone(out, 'dressed', [x, z, length, width], -0.16, 0.095, detail, 351 + i);
  conduit(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
