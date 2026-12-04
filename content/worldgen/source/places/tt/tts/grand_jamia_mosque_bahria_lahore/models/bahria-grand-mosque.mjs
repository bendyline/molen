/** Circular brick prayer hall, Mughal-revival domes and its four minarets. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.89, metallic: 0 },
  tile: { graph: 'clay_fired', slot: 'roof', roughness: 0.88, metallic: 0 },
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  trim: { graph: 'brick_glazed', slot: 'trim', roughness: 0.56, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.48, metallic: 0 },
};

const tau = 2 * Math.PI;
const ref = 'palette:#ffffff';
const terracotta = [0.567, 0.337, 0.263];
const matte = [0.502, 0.277, 0.21];
const rim = [0.727, 0.532, 0.396];
const shadow = [0.193, 0.224, 0.213];
const tile = [0.278, 0.409, 0.347];
const stone = [0.622, 0.577, 0.494];
const brass = [0.702, 0.577, 0.4];

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function dome(out, center, y, r, h, tier, large = false) {
  const master = tier === 'master';
  const skyline = tier === 'skyline';
  const sides = large ? (master ? 44 : skyline ? 14 : 26) : master ? 12 : skyline ? 5 : 8;
  const full =
    large || !skyline
      ? [
          [0, r, 'brick', matte],
          [0.12, r, 'trim', rim],
          [0.25, r * 1.065, 'tile', terracotta],
          [0.44, r * 0.994, 'tile', terracotta],
          [0.65, r * 0.791, 'tile', terracotta],
          [0.83, r * 0.49, 'tile', rim],
          [0.96, r * 0.105, 'tile', rim],
        ]
      : [
          [0, r, 'brick', matte],
          [0.49, r, 'tile', terracotta],
        ];
  const layers =
    (large && skyline) || (!large && tier === 'district')
      ? full.filter((_, index) => [0, 1, 3, 4, 6].includes(index))
      : full;
  const point = (theta, [f, radius]) => [
    center[0] + radius * Math.cos(theta),
    y + f * h,
    center[1] + radius * Math.sin(theta),
  ];
  const tip = [center[0], y + h, center[1]];
  const step = -tau / sides;
  for (let i = 0; i < sides; i++) {
    const a = i * step;
    const b = a + step;
    for (let j = 1; j < layers.length; j++) {
      const [, , slot, color] = layers[j];
      const lower = layers[j - 1];
      const upper = layers[j];
      panel(out, slot, [point(a, lower), point(b, lower), point(b, upper), point(a, upper)], color);
    }
    const points = [point(a, layers.at(-1)), point(b, layers.at(-1)), tip];
    out.addTriangle(
      'tile',
      ref,
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      large ? brass : rim,
    );
  }
  if (large && !skyline) {
    profile(
      out,
      [
        [y + h - 0.1, 0.22, 0.22, 'trim', brass],
        [y + h + 0.73, 0.16, 0.16, 'trim', brass],
        [y + h + 1.34, 0.033, 0.033, 'trim', brass],
      ],
      8,
      center,
    );
  }
}

function minaret(out, x, z, tier) {
  const sides = tier === 'master' ? 14 : tier === 'district' ? 9 : 4;
  const rings = [
    [0, 2.56, 'stone', stone],
    [3.08, 2.56, 'brick', matte],
    [5.52, 2.7, 'brick', rim],
    [7.13, 1.96, 'brick', matte],
    [25.9, 1.54, 'brick', terracotta],
    [26.15, 2.05, 'trim', tile],
    [27.17, 2.11, 'brick', rim],
    [28.15, 1.52, 'brick', terracotta],
    [40.61, 1.3, 'brick', matte],
    [41.01, 1.84, 'trim', tile],
    [42.07, 1.72, 'brick', rim],
    [43.25, 1.16, 'brick', matte],
    [45.94, 1.13, 'brick', matte],
    [46.91, 1.3, 'tile', terracotta],
    [48.86, 0.79, 'tile', terracotta],
    [50.02, 0.18, 'tile', rim],
    [50.292, 0.06, 'trim', brass],
  ];
  const shape =
    tier === 'skyline' ? rings.filter((_, i) => [0, 2, 4, 6, 10, 13, 16].includes(i)) : rings;
  profile(
    out,
    shape.map(([y, r, slot, clr]) => [y, r, r, slot, clr]),
    sides,
    [x, z],
  );
}

function pointedOpening(out, point, half, bottom, shoulder, top, steps, trim, reverse = false) {
  const outward = (points) => (reverse ? points.reverse() : points);
  const center = point(0, shoulder, 0);
  const opening = [
    point(-half, bottom, 0),
    point(half, bottom, 0),
    point(half, shoulder, 0),
    point(-half, shoulder, 0),
  ];
  panel(out, 'glass', outward(opening), shadow);
  const arch = (fraction, offset = 0) => {
    const u = 2 * fraction - 1;
    return point(
      u * (half + offset),
      shoulder + (top - shoulder + offset) * Math.pow(Math.max(0, 1 - u * u), 0.77),
      offset * 0.19,
    );
  };
  for (let i = 0; i < steps; i++) {
    const a = i / steps;
    const b = (i + 1) / steps;
    const face = outward([center, arch(b), arch(a)]);
    out.addTriangle(
      'glass',
      ref,
      face,
      normalFor(...face),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      shadow,
    );
    if (trim) {
      panel(out, 'trim', outward([arch(b), arch(b, 0.23), arch(a, 0.23), arch(a)]), tile);
    }
  }
}

function hall(out, tier) {
  const count = tier === 'master' ? 50 : tier === 'district' ? 32 : 14;
  profile(
    out,
    [
      [0, 45.2, 44.9, 'stone', stone],
      [0.95, 45.2, 44.9, 'stone', stone],
      [1.31, 43.8, 43.5, 'brick', rim],
      [3.33, 43.2, 42.9, 'brick', terracotta],
      [3.88, 42.54, 42.24, 'stone', stone],
      [4.22, 38.83, 38.5, 'brick', matte],
      [20.29, 38.54, 38.24, 'brick', terracotta],
      [20.84, 39.12, 38.65, 'trim', tile],
      [21.39, 38.72, 38.42, 'tile', rim],
    ],
    count,
  );
  if (tier !== 'skyline') {
    const openings = tier === 'master' ? 25 : 16;
    for (let i = 0; i < openings; i++) {
      const angle = ((i + 0.5) * tau) / openings;
      const x = Math.cos(angle);
      const z = Math.sin(angle);
      const point = (u, y, v) => [(38.98 + v) * x - u * z, y, (38.64 + v) * z + u * x];
      pointedOpening(
        out,
        point,
        2.18,
        7.24,
        13.76,
        17.2,
        tier === 'master' ? 8 : 4,
        tier === 'master',
        true,
      );
    }
  }
  const stairs = tier === 'master' ? 20 : tier === 'district' ? 12 : 5;
  for (let i = 0; i < stairs; i++) {
    const z = 40.4 + (i * 10.8) / stairs;
    box(out, 'stone', [-5.8, 0, z], [5.8, 4.58 * (1 - i / stairs), z + 10.8 / stairs], stone);
  }
  box(out, 'brick', [-8.44, 4.23, 36.84], [8.44, 21.76, 41.9], matte);
  box(out, 'brick', [-8.74, 21.64, 36.62], [8.74, 22.25, 42.15], rim);
  if (tier !== 'skyline') {
    const point = (u, y, v) => [u, y, 41.95 + v];
    pointedOpening(out, point, 4.13, 4.66, 14.4, 19.5, tier === 'master' ? 12 : 8, true);
    for (const x of [-5.2, 5.2])
      box(out, 'trim', [x - 0.17, 4.66, 41.95], [x + 0.17, 19.7, 42.09], tile);
  } else {
    const point = (u, y, v) => [u, y, 41.95 + v];
    pointedOpening(out, point, 4.13, 4.66, 14.4, 19.5, 4, false);
  }
}

function mosque(out, tier) {
  hall(out, tier);
  dome(out, [0, 0], 21.35, 7.6, 12.2, tier, true);
  for (const [count, spread, base, offset] of [
    [6, 14.5, 21.22, 0],
    [14, 28.3, 21.01, 0.16],
  ]) {
    for (let i = 0; i < count; i++) {
      const a = offset + (tau * i) / count;
      dome(
        out,
        [spread * Math.cos(a), spread * Math.sin(a)],
        base,
        2.44,
        count === 6 ? 4.83 : 4.35,
        tier,
      );
    }
  }
  for (const x of [-26.5, 26.5]) for (const z of [-27, 27]) minaret(out, x, z, tier);
}

export const buildMaster = (out) => mosque(out, 'master');
export const buildDistrict = (out) => mosque(out, 'district');
export const buildSkyline = (out) => mosque(out, 'skyline');
