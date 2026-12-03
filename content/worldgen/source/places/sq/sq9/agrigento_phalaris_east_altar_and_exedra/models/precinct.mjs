/** Present altar bed and exedra foundations east of the Phalaris oratory. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  exposed: surface('wall', 'stone_limestone_weathered', 0.98),
  cut: surface('trim', 'stone_limestone_raw', 0.94),
  fill: surface('foundation', 'plaster_lime', 0.98),
};
const colors = palette({
  buff: 'bca887',
  light: 'c5b594',
  worn: 'ab9c83',
  fault: 'b7a587',
  paleFloor: 'b8ac95',
  ash: 'aea493',
  mortar: 'ae9684',
  brick: 'a9907b',
  roughStone: 'd3c5a6',
});
const grade = floorSampler(site.supportGrid);
const lowest = floorSampler(site.beddingGrid);
const [c, s] = site.axis;
const world = (x, y, z) => [x * c - z * s, y, x * s + z * c];
const shade = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const grain = (i, phase) => 0.5 + 0.46 * Math.sin(i * 12.991 + phase * 8.019);

function chamfers(x, z, w, d, seed, strength = 0.15) {
  const a = w * 0.5,
    b = d * 0.5;
  const corner = (i) => Math.min(a, b) * strength * (0.65 + 0.68 * grain(seed, i));
  return [
    [-a + corner(0), -b],
    [-a, -b + corner(1)],
    [-a, b - corner(2)],
    [-a + corner(3), b],
    [a - corner(4), b],
    [a, b - corner(5)],
    [a, -b + corner(6)],
    [a - corner(7), -b],
  ].map(([u, v]) => [u + x, v + z]);
}

function stone(out, tier, slot, cx, cz, w, d, low, high, seed, tint) {
  const outline =
    tier === 0
      ? [
          [cx - w * 0.5, cz - d * 0.5],
          [cx - w * 0.5, cz + d * 0.5],
          [cx + w * 0.5, cz + d * 0.5],
          [cx + w * 0.5, cz - d * 0.5],
        ]
      : chamfers(cx, cz, w, d, seed, tier >= 2 ? 0.28 : 0.18);
  const rings = [
    outline.map(([x, z]) => world(x, low(x, z), z)),
    outline.map(([x, z], i) => {
      const y = high(x, z) + (grain(seed, i + 12) - 0.5) * (tier >= 2 ? 0.075 : 0.029);
      return world(mix(cx, x, 0.96), y, mix(cz, z, 0.96));
    }),
  ];
  loft(out, slot, rings, tint);
}

function courses(out, ring, cx, profile, tint) {
  const shell = profile.map(([spread, blend, rise]) =>
    ring.map(([x, z]) => {
      const u = mix(cx, x, spread),
        v = z * spread;
      const y = mix(lowest([u, v]), grade([u, v]), blend) + rise;
      return world(u, y, v);
    }),
  );
  loft(out, 'cut', shell, tint);
}

function platform(out, tier) {
  const outline = chamfers(-0.04, -0.02, 3.13, 3.02, 9, 0.13);
  courses(
    out,
    outline,
    -0.04,
    [
      [1.085, 0, -0.12],
      [1.085, 0.26, 0.044],
      [1.02, 0.29, 0.047],
      [1.015, 0.54, 0.068],
      [0.963, 0.58, 0.073],
      [0.959, 0.84, 0.101],
      [0.924, 0.87, 0.106],
      [0.918, 1, 0.219],
      [0.887, 1, 0.296],
    ],
    colors.fault,
  );
  const apron = chamfers(-2.69, 0.005, 2.42, 2.79, 126, 0.18);
  courses(
    out,
    apron,
    -2.69,
    [
      [1.11, 0, -0.12],
      [1.11, 0.32, 0.042],
      [1.01, 0.36, 0.046],
      [1.01, 0.67, 0.069],
      [0.968, 0.73, 0.077],
      [0.959, 1, 0.163],
    ],
    colors.worn,
  );
  const y = (x, z) => grade([x, z]);
  const cut = [
    [-1.04, -1.06, 0.67, 0.44, 0.59],
    [-0.32, -1.12, 0.73, 0.41, 0.63],
    [0.45, -1.11, 0.79, 0.43, 0.61],
    [1.11, -0.81, 0.48, 0.7, 0.56],
    [1.15, -0.1, 0.42, 0.66, 0.48],
    [1.1, 0.67, 0.51, 0.76, 0.54],
    [0.62, 1.12, 0.57, 0.43, 0.51],
    [-0.6, 1.14, 0.61, 0.49, 0.57],
    [-1.11, 0.72, 0.42, 0.69, 0.55],
    [-1.15, -0.38, 0.48, 0.68, 0.58],
    [-3.49, -1.12, 0.74, 0.37, 0.37],
    [-2.59, -1.15, 0.96, 0.38, 0.36],
    [-3.54, 1.02, 0.71, 0.39, 0.32],
    [-2.75, 1.17, 0.78, 0.36, 0.36],
    [-1.97, 1.12, 0.62, 0.53, 0.4],
    [-3.68, -0.35, 0.39, 0.71, 0.34],
    [-3.59, 0.43, 0.49, 0.69, 0.35],
  ];
  for (const [i, [x, z, w, d, h]] of cut.entries()) {
    if (tier === 0 && i % 3 === 1 && i >= 10) continue;
    const onBasin = i < 10;
    stone(
      out,
      tier,
      'cut',
      x,
      z,
      w,
      d,
      (u, v) => y(u, v) + (onBasin ? 0.235 : 0.145),
      (u, v) => y(u, v) + h,
      79 + i,
      shade(colors.buff, colors.light, 0.18 + 0.58 * grain(i, 2)),
    );
  }
  const inset = [
    [-0.89, -0.85],
    [-0.95, 0.81],
    [0.87, 0.91],
    [0.83, -0.93],
  ];
  face(
    out,
    'fill',
    inset.map(([x, z]) => world(x, y(x, z) + 0.307, z)),
    [0, 1, 0],
    shade(colors.ash, colors.mortar, 0.35),
  );
  if (tier < 2) return;
  const debris = [
    [-0.46, -0.42, 0.51, 0.46, 0.39],
    [0.29, 0.21, 0.36, 0.44, 0.42],
    [0.63, -0.44, 0.32, 0.4, 0.37],
    [-0.72, 0.14, 0.31, 0.39, 0.38],
    [0.61, 0.75, 0.35, 0.32, 0.41],
    [-2.98, 0.21, 0.53, 0.53, 0.23],
    [-2.35, -0.33, 0.63, 0.51, 0.28],
    [-2.33, 0.44, 0.31, 0.42, 0.25],
    [-1.94, 0.12, 0.33, 0.28, 0.22],
  ];
  for (const [i, [x, z, w, d, h]] of debris.entries()) {
    if (tier === 2 && i % 3 === 1) continue;
    const inside = x > -1;
    stone(
      out,
      tier,
      'exposed',
      x,
      z,
      w,
      d,
      (u, v) => y(u, v) + (inside ? 0.284 : 0.166),
      (u, v) => y(u, v) + h,
      173 + i,
      shade(colors.roughStone, colors.light, grain(i, 10) * 0.36),
    );
  }
}

const {
  center: [cx, cz],
  innerRadius,
  outerRadius,
  floor,
} = site.components.exedra;
const arcPoint = (radius, angle) => {
  const a = (angle * Math.PI) / 180;
  return [cx + Math.sin(a) * radius, cz - Math.cos(a) * radius];
};
function archStone(out, tier, band, start, end, seed, radius1, radius2, bottom, top) {
  const center = (start + end) * 0.5;
  const plan = [
    arcPoint(radius1, start),
    arcPoint(radius1, end),
    arcPoint(radius2, end),
    arcPoint(radius2, start),
  ];
  const [x, z] = arcPoint((radius1 + radius2) * 0.5, center);
  const ring = (getHeight, inset) =>
    plan.map(([u, v], i) => {
      u = mix(u, x, inset);
      v = mix(v, z, inset);
      return world(u, getHeight(u, v) + (inset ? (grain(seed, i) - 0.5) * 0.062 : 0), v);
    });
  const tone = band === 'exposed' ? shade(colors.roughStone, colors.light, 0.34) : colors.buff;
  loft(
    out,
    band,
    [ring(bottom, 0), ring(top, tier >= 2 ? 0.076 : 0.039)],
    shade(tone, colors.light, 0.08 + 0.48 * grain(seed, 14)),
  );
}

function exedra(out, tier) {
  const n = tier === 0 ? 8 : tier === 1 ? 12 : 14;
  const weights = Array.from({ length: n }, (_, i) => 0.72 + 0.52 * grain(i, 6));
  const total = weights.reduce((a, b) => a + b, 0);
  let end = -97;
  for (let i = 0; i < n; i++) {
    const a = end,
      b = a + (190 * weights[i]) / total;
    end = b;
    const wear = grain(i, 3);
    archStone(
      out,
      tier,
      'exposed',
      a + 0.12,
      b - 0.12,
      41 + i,
      innerRadius + 0.02,
      outerRadius * (0.968 + 0.037 * wear),
      (u, v) => lowest([u, v]) - 0.093,
      (u, v) => grade([u, v]) + 0.16 + 0.08 * wear,
    );
    if (i === Math.floor(n * 0.37) || i === Math.floor(n * 0.77)) continue;
    const gap = tier >= 2 ? 0.86 : 0.58;
    archStone(
      out,
      tier,
      'cut',
      a + gap,
      b - gap,
      61 + i,
      innerRadius + 0.17 + 0.12 * wear,
      outerRadius - 0.24 - 0.12 * wear,
      (u, v) => grade([u, v]) + 0.124,
      (u, v) => grade([u, v]) + 0.31 + 0.22 * wear,
    );
  }
  const center = world(cx, grade([cx, cz]) + 0.046, cz - 0.45);
  for (const [i, [x, z]] of floor.entries()) {
    const [u, v] = floor[(i + 1) % floor.length];
    const y = (a, b) => grade([a, b]) + 0.038;
    face(
      out,
      'fill',
      [center, world(x, y(x, z), z), world(u, y(u, v), v)],
      [0, 1, 0],
      shade(colors.paleFloor, colors.mortar, 0.25 + 0.16 * grain(i, 11)),
    );
  }
  const returns = [
    [cx + 3.8, cz - 0.15, 1.2, 0.64, 0.3],
    [cx + 3.87, cz - 0.72, 1.13, 0.49, 0.28],
    [cx + 3.45, cz - 0.94, 0.8, 0.46, 0.35],
    [cx + 2.49, cz + 0.62, 0.81, 0.62, 0.33],
    [cx + 2.49, cz + 1.27, 0.84, 0.65, 0.27],
    [cx - 2.4, cz + 0.22, 0.75, 0.56, 0.24],
    [cx + 1.67, cz + 1.75, 0.41, 0.92, 0.19],
    [cx + 1.22, cz + 1.75, 0.4, 0.87, 0.23],
    [cx + 0.72, cz + 1.75, 0.39, 0.67, 0.18],
  ];
  for (const [i, [x, z, w, d, h]] of returns.entries()) {
    stone(
      out,
      tier,
      'cut',
      x,
      z,
      w,
      d,
      (u, v) => lowest([u, v]) - 0.054,
      (u, v) => grade([u, v]) + h,
      201 + i,
      shade(colors.buff, colors.worn, grain(i, 41) * 0.72),
    );
  }
  if (tier === 0) return;
  for (const [i, [x, z, w, d]] of [
    [-2.77, -7.46, 0.61, 0.57],
    [-2.23, -7.54, 0.43, 0.54],
    [-1.84, -7.56, 0.35, 0.42],
    [-1.25, -7.74, 0.58, 0.46],
    [-0.94, -7.24, 0.41, 0.43],
    [-0.52, -6.94, 0.44, 0.51],
  ].entries()) {
    stone(
      out,
      tier,
      'fill',
      x,
      z,
      w,
      d,
      (u, v) => grade([u, v]) + 0.026,
      (u, v) => grade([u, v]) + 0.064,
      98 + i,
      shade(colors.paleFloor, colors.brick, grain(i, 48) * 0.44),
    );
  }
}

function build(out, tier) {
  platform(out, tier);
  exedra(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
