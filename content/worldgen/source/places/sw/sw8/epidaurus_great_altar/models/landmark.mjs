/** Surviving masonry of the Great Altar, with disconnected bedding and fallen stones. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  exposed: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  bedding: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
};

const raw = rgb('bebbb2'),
  chalk = rgb('d1d0c8'),
  stain = rgb('a8a79c');
const warm = rgb('aaa596');
const mix = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
// The OSM boundary records the four extant corners. Preserve its true east/south axes
// and interpolate the ordinary Terrarium grades under each fragment.
const [nw, sw, se, ne] = site.corners;
const length = Math.hypot(ne[0] - nw[0], ne[1] - nw[1]);
const width = Math.hypot(sw[0] - nw[0], sw[1] - nw[1]);
function place(x, y, z) {
  const u = x / length + 0.5,
    v = z / width + 0.5;
  const [east, south, grade] = nw.map((a, i) => mix(mix(a, ne[i], u), mix(sw[i], se[i], u), v));
  return [east, grade + y, south];
}
function noise(seed, i) {
  const n = Math.imul(seed + 15, 426271) ^ Math.imul(i + 33, 60573);
  return (Math.imul(n ^ (n >>> 13), 668265263) >>> 0) / 4294967295;
}

function stone(out, tier, { x, z, w, d, h, turn = 0, tilt = 0, kind = 'exposed' }, seed) {
  const a = w / 2,
    b = d / 2;
  const bevel = Math.min(a, b, 0.22) * (kind === 'bedding' ? 0.26 : 0.65);
  const chip = (i) => bevel * (0.5 + noise(seed, i));
  const footprint = [
    [-a + chip(0), -b],
    [-a, -b + chip(1)],
    [-a, b - chip(2)],
    [-a + chip(3), b],
    [a - chip(4), b],
    [a, b - chip(5)],
    [a, -b + chip(6)],
    [a - chip(7), -b],
  ];
  const c = Math.cos(turn),
    s = Math.sin(turn);
  const ring = (level, taper, irregular) =>
    footprint.map(([u, v], i) => {
      const ux = u * taper,
        vz = v * taper;
      const wear = irregular ? h * 0.13 * (noise(seed, 10 + i) - 0.5) + (u / a) * tilt : 0;
      return place(x + ux * c - vz * s, level + wear, z + ux * s + vz * c);
    });
  const topTaper = kind === 'bedding' ? 0.96 : 0.86;
  const rings = [ring(-0.075, 0.97, false), ring(h, topTaper, tier > 0)];
  if (tier > 1) rings.splice(1, 0, ring(h - Math.min(0.065, h * 0.32), 1, true));
  const neutral = kind === 'bedding' ? tint(raw, warm, 0.6) : chalk;
  const color = tint(neutral, stain, noise(seed, 31) * 0.78);
  loft(out, kind, rings, color);
}

const courses = [
  // Low surviving beds: broken long courses, a short return and the central stepping stones.
  { a: -3.89, b: 3.94, z: -2.08, d: 0.56, h: 0.16, gaps: [2] },
  { a: -2.95, b: 2.79, z: -0.97, d: 0.78, h: 0.28, gaps: [1, 4] },
  { a: -4.08, b: 3.88, z: 0.54, d: 0.72, h: 0.32, gaps: [0, 5] },
  { a: -2.67, b: 2.93, z: 1.62, d: 0.69, h: 0.24, gaps: [2] },
  { a: -1.68, b: 1.37, z: 3.65, x: 3.77, d: 0.62, h: 0.27, return: true, gaps: [1] },
];

function beds(out, tier) {
  for (const [course, { a, b, x, z, d, h, return: turned, gaps }] of courses.entries()) {
    const count = [4, 5, 6, 7][tier] - (turned ? 2 : 0);
    const split = (i) =>
      mix(a, b, (i === 0 || i === count ? i : i + 0.31 * (noise(course + 16, i) - 0.5)) / count);
    for (let i = 0; i < count; i++) {
      if (gaps.includes(i)) continue;
      const seed = course * 33 + i,
        start = split(i),
        end = split(i + 1),
        at = (start + end) / 2;
      const w = end - start - 0.043;
      const extent = d * (0.83 + 0.17 * noise(seed, 24));
      stone(
        out,
        tier,
        {
          x: turned ? x : at,
          z: turned ? at : z,
          w: turned ? extent : w,
          d: turned ? w : extent,
          h: h * (0.69 + noise(seed, 22) * 0.65),
          tilt: (noise(seed, 21) - 0.5) * 0.06,
          turn: (noise(seed, 19) - 0.5) * 0.06,
          kind: 'bedding',
        },
        seed,
      );
    }
  }
}

const scattered = [
  { x: -3.38, z: 1.78, w: 1.16, d: 0.9, h: 0.46, turn: 0.19, tilt: -0.13 },
  { x: -1.13, z: 2.62, w: 0.93, d: 0.74, h: 0.68, turn: -0.3, tilt: 0.12 },
  { x: 2.43, z: 2.76, w: 1.19, d: 0.87, h: 0.29, turn: 0.13, tilt: 0.03 },
  { x: 3.25, z: -2.69, w: 1.13, d: 0.74, h: 0.37, turn: -0.06, tilt: 0.06 },
  { x: -0.36, z: -2.97, w: 0.77, d: 0.51, h: 0.12, turn: 0.14 },
  { x: -4.03, z: -0.24, w: 0.53, d: 0.48, h: 0.43, turn: 0.21, tilt: -0.07 },
  { x: 2.39, z: -0.38, w: 0.67, d: 0.46, h: 0.19, turn: 0.19, tilt: 0.06 },
  { x: 0.79, z: 2.95, w: 0.35, d: 0.3, h: 0.08, turn: 0.22 },
  { x: -3.71, z: 2.93, w: 0.69, d: 0.35, h: 0.1, turn: 0.18 },
  { x: -0.68, z: 1.2, w: 0.44, d: 0.33, h: 0.28, turn: 0.15, tilt: -0.04 },
  { x: 3.25, z: 1.83, w: 0.32, d: 0.3, h: 0.12, turn: -0.23 },
  { x: 1.04, z: -2.73, w: 0.51, d: 0.27, h: 0.19, turn: -0.6 },
  { x: -2.55, z: -2.78, w: 0.32, d: 0.25, h: 0.14, turn: 0.19 },
  { x: 2.38, z: 3.15, w: 0.3, d: 0.25, h: 0.1, turn: 0.4 },
];

function socketFragment(out, tier) {
  const { x, z, w, d, h } = scattered[2];
  const count = tier === 2 ? 12 : 16;
  const angles = Array.from({ length: count }, (_, i) => (-i * 2 * Math.PI) / count);
  const ring = (r, y, outer) =>
    angles.map((a, i) => {
      const edge = outer ? 1 + 0.12 * Math.sin(3 * a + 0.4) + 0.04 * Math.cos(5 * a) : 1;
      return place(
        x + Math.cos(a) * w * 0.5 * r * edge,
        y + (outer ? 0.022 * Math.sin(4 * a + i * 0.3) : 0),
        z + Math.sin(a) * d * 0.5 * r * edge,
      );
    });
  // A worn circular hollow remains inside an irregular broken bedding block.
  const layers = [
    ring(1, -0.075, true),
    ring(1, h - 0.043, true),
    ring(0.89, h, true),
    ring(0.67, h - 0.012, false),
    ring(0.61, h - 0.084, false),
  ];
  loft(out, 'exposed', layers, tint(chalk, stain, 0.23));
}

function build(out, tier) {
  beds(out, tier);
  const count = [4, 8, 12, scattered.length][tier];
  for (let i = 0; i < count; i++) {
    if (i === 2 && tier >= 2) socketFragment(out, tier);
    else stone(out, tier, scattered[i], 207 + i);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
