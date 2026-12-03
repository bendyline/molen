/** The two surviving low fragments of the coarse lower south-terrace masonry. */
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
const colors = palette({ old: 'b9ad9e', dark: '9c9181', pale: 'c4b8a4', buff: 'a99c86' });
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
  stone(
    out,
    'old',
    wall,
    [-0.043, length + 0.043, 0.13, width * 0.66],
    [-0.45, 0.73, 0.96],
    0,
    seed,
  );
  const count = Math.ceil(length / [2.4, 1.33, 0.92, 0.73][detail]);
  const step = length / count;
  const edge = (i) => (i + (i && i < count ? (random(seed, i + 20) - 0.5) * 0.34 : 0)) * step;
  for (let i = 0; i < count; i++) {
    const id = seed * 77 + i;
    const from = edge(i),
      to = edge(i + 1);
    const along = [from + 0.025, to - 0.022];
    const crown = 0.86 + 0.2 * random(id, 18);
    const light = (i === 0 && seed % 2 === 1) || random(id, 21) > 0.81;
    stone(
      out,
      light ? 'pale' : 'old',
      wall,
      [...along, -0.09, width * (0.91 + 0.08 * random(id, 9))],
      [-0.38, detail > 1 ? 0.68 : crown, 0.89],
      detail,
      id,
    );
    if (detail < 2) continue;
    const left = mix(from, to, 0.025 + 0.12 * random(id, 24)),
      right = mix(from, to, 0.87 + 0.1 * random(id, 25));
    stone(
      out,
      light ? 'pale' : 'old',
      wall,
      [left, right, 0.02 + 0.16 * random(id, 10), width * (0.52 + 0.32 * random(id, 8))],
      [0.46, crown, 0.81],
      detail,
      id + 230,
    );
    if (detail === 3 && i % 2 === 0) {
      stone(
        out,
        'old',
        wall,
        [mix(from, to, 0.35), mix(from, to, 0.74), -0.37, width * 0.34],
        [-0.42, 0.44, 0.8],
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
