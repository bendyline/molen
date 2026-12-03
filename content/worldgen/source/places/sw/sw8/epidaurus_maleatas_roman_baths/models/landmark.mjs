import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  wall: surface('wall', 'stone_limestone_weathered', 0.97),
  crown: surface('trim', 'stone_limestone_raw', 0.95),
};

const colors = palette({ wall: 'd2c6b7', mineral: 'bbb1a2', crown: 'ccc4b0', dust: 'c3b49f' });
const { origin, spacing, heights } = plan.grade;

function grade(x, z) {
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

function noise(seed, index) {
  const code = Math.imul(seed + 2731, 135923) + Math.imul(index + 1, 41381);
  return ((Math.imul(code ^ (code >>> 11), 0x45d9f3b) >>> 17) & 1023) / 1023;
}

function masonry(out, slot, segment, range, width, base, height, level, seed) {
  const [start, end] = range;
  const half = width / 2;
  const notch = Math.min(half * 0.35, (end - start) * 0.15, 0.088);
  const chip = (i) => notch * (0.3 + 0.7 * noise(seed, i));
  const outline =
    level > 1
      ? [
          [start + chip(0), -half],
          [start, -half + chip(1)],
          [start, half - chip(2)],
          [start + chip(3), half],
          [end - chip(4), half],
          [end, half - chip(5)],
          [end, -half + chip(6)],
          [end - chip(7), -half],
        ]
      : [
          [start, -half],
          [start, half],
          [end, half],
          [end, -half],
        ];
  const middle = (start + end) / 2;
  const centerX = segment.x + middle * segment.dx;
  const centerZ = segment.z + middle * segment.dz;
  const centerGrade = grade(centerX, centerZ);
  const gradeX = (grade(centerX + 0.3, centerZ) - grade(centerX - 0.3, centerZ)) / 0.6;
  const gradeZ = (grade(centerX, centerZ + 0.3) - grade(centerX, centerZ - 0.3)) / 0.6;
  const ring = (y, taper, planar, wear) =>
    outline.map(([along, across], i) => {
      const u = middle + (along - middle) * taper;
      const v = across * taper;
      const x = segment.x + u * segment.dx - v * segment.dz;
      const z = segment.z + u * segment.dz + v * segment.dx;
      const ground = planar
        ? centerGrade + gradeX * (x - centerX) + gradeZ * (z - centerZ)
        : grade(x, z);
      return [x, ground + y - wear * noise(seed, 10 + i), z];
    });
  const tint = (slot === 'wall' ? colors.wall : colors.crown).map((value, i) =>
    mix(value, (slot === 'wall' ? colors.mineral : colors.dust)[i], noise(seed, 19)),
  );
  const rings = [ring(base, 1, false, 0)];
  if (level > 1 && slot === 'crown') rings.push(ring(height - 0.048, 1, true, 0.024));
  rings.push(ring(height, level > 1 ? 0.91 : 1, true, 0));
  loft(out, slot, rings, tint);
}

function wallSegment(out, a, b, wall, detail, seed) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const segment = { x: a[0], z: a[1], dx: (b[0] - a[0]) / length, dz: (b[1] - a[1]) / length };
  const { width, height } = wall;
  const variation = 0.085 * (noise(seed, 20) - 0.5);
  const top = height + variation;
  const overlap = width * 0.24;
  const span = [7, 2.05, 0.98, 0.65][detail];
  const blocks = Math.ceil(length / span);
  // The continuous core keeps adjacent exposed courses together while their crowns vary.
  masonry(
    out,
    'wall',
    segment,
    [-overlap, length + overlap],
    width * 0.88,
    -0.26,
    top - 0.1,
    0,
    seed,
  );
  for (let i = 0; i < blocks; i++) {
    const stride = length / blocks;
    const first = i > 0 ? i * stride + 0.014 : -overlap;
    const last = i < blocks - 1 ? (i + 1) * stride - 0.014 : length + overlap;
    const stoneSeed = seed * 113 + i;
    const masonryTop = top + (noise(stoneSeed, 21) - 0.5) * 0.13;
    masonry(
      out,
      'crown',
      segment,
      [first, last],
      width,
      Math.max(0.09, top - 0.24),
      masonryTop,
      detail,
      stoneSeed,
    );
    if (detail > 1) {
      const start = first + 0.1 * stride;
      const stop = last - 0.062 * stride;
      const ledge = top * 0.68 + 0.055 * noise(stoneSeed, 24);
      masonry(
        out,
        'wall',
        segment,
        [start, stop],
        width * 0.98,
        -0.17,
        ledge,
        detail,
        stoneSeed + 277,
      );
    }
  }
}

function build(out, detail) {
  for (const [index, wall] of plan.walls.entries()) {
    for (const [segment, b] of wall.axis.slice(1).entries())
      wallSegment(out, wall.axis[segment], b, wall, detail, 19 + index * 31 + segment);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
