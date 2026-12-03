/** Visible marble fence and natural stone edging of the open Temenos of the Muses. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = { ...ruinSurfaces, rail: surface('trim', 'wood_plain', 0.96) };
const colors = palette({ timber: '81796c', gray: 'b0ada0', dark: '958f83', pale: 'c0bfb3' });
const { block, course, point, sample } = fitRuinMasonry(site);
const front = -site.width / 2 + 0.68;
const posts = [
  [-6.15, 1.05],
  [-4.66, 1.02],
  [-3.12, 0.96],
  [-1.54, 1.07],
  [-0.03, 0.95],
  [1.52, 0.81],
  [3.09, 0.36],
  [4.65, 0.24],
  [6.17, 0.43],
];

function dressedPost(out, tier, x, z, h, seed) {
  const width = 0.36;
  const depth = 0.32;
  const stone = (z, d, low, high, offset) => {
    block(out, 0, 'dressed', { x, z, w: width, d, low, high }, seed + offset);
  };
  if (tier < 2 || h < 0.75) {
    block(
      out,
      tier,
      'dressed',
      { x, z, w: width, d: depth, low: -0.14, high: h, tilt: 0.027 },
      seed,
    );
    return;
  }
  // Short rails continue through two square openings in the upright.
  const openings = [0.5, 0.75];
  const innerHalf = 0.063;
  const cheekWidth = depth / 2 - innerHalf;
  let bottom = -0.14;
  for (const center of openings) {
    const low = Math.min(h - 0.105, center - 0.056);
    const high = Math.min(h - 0.035, center + 0.056);
    stone(z, depth, bottom, low, 0);
    for (const s of [-1, 1]) {
      stone(z + s * (innerHalf + cheekWidth / 2), cheekWidth, low, high, 0);
    }
    bottom = high;
  }
  stone(z, depth, bottom, h, 0);
}

function enclosure(out, tier) {
  for (const [i, [x, h]] of posts.entries()) {
    if (tier === 0 && h < 0.56 && i % 2 !== 0) continue;
    const z = front + [0.018, -0.012, 0.033, -0.015, 0, 0.018, -0.033, 0.027, -0.038][i];
    dressedPost(out, tier, x, z, h, 41 + i);
  }
  for (const [a, b] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
  ]) {
    const [x0] = posts[a];
    const [x1, h1] = posts[b];
    for (const level of tier === 0 ? [0.64] : [0.5, 0.75]) {
      beam(
        out,
        'rail',
        point(x0 + 0.178, sample(x0, front) + level, front),
        point(x1 - 0.178, sample(x1, front) + Math.min(h1 - 0.069, level), front),
        0.084,
        0.071,
        colors.timber,
      );
    }
  }
  // Low bedding fragments mark the return while keeping the floor open.
  course(out, tier, { from: -6.85, to: -4.28, at: 1.79, width: 0.47, high: 0.15, seed: 162 });
  course(out, tier, { from: 3.4, to: 6.77, at: 1.85, width: 0.58, high: 0.16, seed: 247 });
  for (const [i, z] of [-0.12, 0.66, 1.34].entries()) {
    block(
      out,
      tier,
      'dressed',
      { x: 6.28, z, w: 0.91 - i * 0.1, d: 0.39, high: 0.16 + i * 0.043, angle: 0.067 },
      410 + i,
    );
  }
}

function boulder(out, tier, rock, seed) {
  const [x, z, w, d, h, angle] = rock;
  const sides = [5, 7, 9, 12][tier];
  const shoulder = 0.71 + (seed % 6) * 0.048;
  const crown = 0.28 + (seed % 8) * 0.044;
  const leans = [((seed % 7) - 3) * 0.022, ((seed % 5) - 2) * 0.025];
  const shell = [
    [-0.2, 0.75],
    [h * 0.25, 1],
    [h * 0.63, shoulder],
    [h, crown],
  ];
  const rotate = Math.cos(angle),
    cross = Math.sin(angle);
  const rings = shell.map(([rise, scale], band) => {
    const ring = radialRing(0, w / 2, d / 2, sides, undefined, Math.PI / sides);
    return ring.map(([u, , v], i) => {
      const stretch = 0.86 + ((i * 13 + seed * 7) % 23) * 0.013;
      const east = x + (u * rotate - v * cross) * scale * stretch + (leans[0] * band) / 3;
      const south = z + (u * cross + v * rotate) * scale * stretch + (leans[1] * band) / 3;
      return point(east, sample(east, south) + rise + nudge(i, band, seed, h), south);
    });
  });
  const tint = colors.gray.map((value, i) =>
    mix(value, (seed % 3 === 0 ? colors.pale : colors.dark)[i], 0.21 + (seed % 5) * 0.15),
  );
  loft(out, 'exposed', rings, tint, { cap: false });
  // These irregular radial outlines are star-shaped. Use a central fan so a
  // concave rim corner cannot reverse the entire crown or buried base.
  for (const [index, ring] of [rings[0], rings.at(-1)].entries()) {
    const center = [0, 1, 2].map(
      (axis) => ring.reduce((sum, vertex) => sum + vertex[axis], 0) / ring.length,
    );
    if (index) center[1] += 0.025;
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      const triangle = index ? [center, a, b] : [center, b, a];
      out.addTriangle(
        'exposed',
        'palette:#ffffff',
        triangle,
        normalFor(...triangle),
        [
          [0.5, 0.5],
          [0, 0],
          [1, 0],
        ],
        tint,
      );
    }
  }
}

function nudge(i, band, seed, height) {
  return ((((i * 17 + band * 11 + seed * 3) % 19) - 9) / 9) * Math.min(0.05, height * 0.12);
}

function rockEdge(out, tier) {
  const rocks = [
    [-6.32, 0.96, 1.07, 1.08, 0.61, 0.47],
    [-5.39, 1.4, 1.49, 1.32, 0.91, -0.23],
    [-4.1, 1.09, 1.18, 1.06, 0.31, 0.16],
    [-3.05, 1.43, 1.38, 1.12, 0.52, 0.41],
    [-1.82, 1.28, 1.22, 1.17, 0.64, -0.28],
    [-0.76, 1.31, 0.82, 0.89, 0.39, 0.56],
    [0.39, 1.43, 0.98, 1.04, 0.57, 0.2],
    [1.43, 1.37, 1.09, 0.87, 0.28, -0.42],
    [2.41, 1.13, 0.79, 0.83, 0.37, 0.18],
    [3.35, 1.11, 1.1, 1.06, 0.86, -0.24],
    [4.63, 1.49, 1.06, 1.0, 0.36, 0.35],
    [5.62, 1.14, 1.02, 1.01, 0.55, -0.53],
    [6.51, 0.91, 0.87, 0.83, 0.49, 0.15],
  ];
  for (const [i, rock] of rocks.entries()) {
    if (tier === 0 && i % 2 && rock[4] < 0.55) continue;
    boulder(out, tier, rock, 37 + i * 19);
  }
  if (tier < 2) return;
  for (const [i, x] of [-5.4, -2.8, 0.74, 3.51, 5.96].entries()) {
    block(
      out,
      tier,
      i % 2 ? 'dressed' : 'exposed',
      { x: x + 0.18, z: 0.61, w: 0.46, d: 0.37, high: 0.115 + i * 0.017, angle: 0.26 },
      641 + i,
    );
  }
}

function build(out, tier) {
  enclosure(out, tier);
  rockEdge(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
