/** Stones in the erosion-exposed Early Helladic foundation traces. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../foundation-plan.json' with { type: 'json' };

export const surfaces = {
  old: surface('wall', 'stone_limestone_weathered', 0.98),
  pale: surface('trim', 'stone_limestone_raw', 0.97),
};
const colors = palette({ old: 'cabfaa', dark: 'afa18e', pale: 'c6baa5', buff: 'b2a58f' });
const { origin, spacing, heights } = plan.grade;

function grade(x, z) {
  const u = (x - origin[0]) / spacing,
    v = (z - origin[1]) / spacing;
  const i = Math.floor(u),
    j = Math.floor(v);
  return mix(
    mix(heights[j][i], heights[j][i + 1], u - i),
    mix(heights[j + 1][i], heights[j + 1][i + 1], u - i),
    v - j,
  );
}

function random(seed, axis) {
  const v = Math.imul(seed + 2569, 141371) + Math.imul(axis + 1, 40739);
  return ((Math.imul(v ^ (v >>> 11), 0x45d9f3b) >>> 16) & 1023) / 1023;
}

function stone(out, slot, wall, range, section, detail, seed) {
  const [start, end, center, width] = range;
  const [bottom, top, shrink] = section;
  const w = width / 2;
  const middle = (start + end) / 2;
  const notch = Math.min(w * 0.35, (end - start) * 0.2, 0.115);
  const chip = (i) => notch * (0.22 + 0.71 * random(seed, i));
  const corners =
    detail > 0
      ? [
          [start + chip(0), -w],
          [start, -w + chip(1)],
          [start, w - chip(2)],
          [start + chip(3), w],
          [end - chip(4), w],
          [end, w - chip(5)],
          [end, -w + chip(6)],
          [end - chip(7), -w],
        ]
      : [
          [start, -w],
          [start, w],
          [end, w],
          [end, -w],
        ];
  const { x, z, ux, uz, h0, h1, length } = wall;
  function ring(y, taper) {
    return corners.map(([p, q]) => {
      const along = middle + (p - middle) * taper,
        across = center + q * taper;
      const u = x + along * ux - across * uz,
        v = z + along * uz + across * ux;
      const height = mix(h0, h1, along / length) * y;
      return [u, grade(u, v) + height, v];
    });
  }
  const startRing = ring(bottom, 1);
  const endRing = ring(top, shrink);
  const body =
    detail > 1 ? [startRing, ring(mix(bottom, top, 0.68), 1.02), endRing] : [startRing, endRing];
  const bright = slot === 'old' ? colors.old : colors.pale;
  const muted = slot === 'old' ? colors.dark : colors.buff;
  loft(
    out,
    slot,
    body,
    bright.map((c, i) => mix(c, muted[i], random(seed, 15))),
  );
}

function segment(out, a, b, h0, h1, width, detail, seed) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const wall = { x: a[0], z: a[1], ux: dx / length, uz: dz / length, h0, h1, length };
  stone(out, 'old', wall, [-0.035, length + 0.035, 0, width * 0.79], [-1.18, 0.63, 0.93], 0, seed);
  const count = Math.ceil(length / [1.35, 0.87, 0.62, 0.43][detail]);
  const step = length / count;
  const edge = (i) => (i + (i && i < count ? (random(seed, i + 20) - 0.5) * 0.32 : 0)) * step;
  for (let i = 0; i < count; i++) {
    const id = seed * 77 + i;
    const from = edge(i),
      to = edge(i + 1);
    const crown = 0.68 + 0.36 * random(id, 18);
    const slot = (i === 0 && seed % 2 === 1) || random(id, 21) > 0.64 ? 'pale' : 'old';
    const l = from + (to - from) * (0.025 + 0.1 * random(id, 8)),
      r = to - (to - from) * (0.024 + 0.075 * random(id, 9));
    if (detail < 2) {
      stone(
        out,
        slot,
        wall,
        [l, r, 0, width * (0.88 + 0.12 * random(id, 10))],
        [-1.16, crown, 0.85],
        detail,
        id,
      );
      continue;
    }
    // The two faces are irregular large fragments with a low rough backing between them.
    stone(
      out,
      slot,
      wall,
      [l, r, -width * 0.24, width * (0.4 + 0.09 * random(id, 30))],
      [-1.16, crown, 0.8],
      detail,
      id,
    );
    const upper = 0.66 + 0.41 * random(id, 23);
    const second = random(id, 24) > 0.83 ? 'pale' : 'old';
    const rearLeft = mix(from, to, 0.026 + 0.15 * random(id, 25)),
      rearRight = mix(from, to, 0.8 + 0.17 * random(id, 26));
    stone(
      out,
      second,
      wall,
      [rearLeft, rearRight, width * 0.24, width * (0.4 + 0.09 * random(id, 31))],
      [-1.14, upper, 0.83],
      detail,
      id + 230,
    );
    if (detail === 3 && random(id, 27) > 0.74) {
      const left = mix(from, to, 0.23),
        right = mix(from, to, 0.67);
      stone(
        out,
        'old',
        wall,
        [left, right, -width * 0.46, width * 0.22],
        [-1.24, 0.43, 0.74],
        detail,
        id + 503,
      );
    }
  }
}

function build(out, detail) {
  for (const [row, wall] of plan.walls.entries()) {
    for (const [i, b] of wall.axis.slice(1).entries())
      segment(
        out,
        wall.axis[i],
        b,
        wall.heights[i],
        wall.heights[i + 1],
        wall.width,
        detail,
        37 + row * 71 + i * 19,
      );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
