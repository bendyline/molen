import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.96 },
  lime: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95 },
  weathered: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
};
const brick = ['87624e', '98725a', '805f50', '957465', '7e6150', '9d775e'].map(rgb);
const lime = ['a69a83', 'b9ad9b', 'a29985', '998973', 'b6a68e'].map(rgb);
const stone = ['696255', '82786a', '8a7c68', '777160'].map(rgb);
const { east, south } = site.axes;
const shade = (color, t) => color.map((v) => Math.min(0.98, v * t));
const mix = (a, b, t) => a + (b - a) * t;
const grain = (i, j) =>
  (((Math.imul(i + 719, 448538041) ^ Math.imul(j + 879, 775618543)) >>> 0) % 4093) / 4092;
const xz = (x, z) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const pos = ([x, z], y) => [x, y, z];
const square = (x, z) =>
  [
    [-x, -z],
    [-x, z],
    [x, z],
    [x, -z],
  ].map((p) => xz(...p));
const soften = (x, z, inset) =>
  [
    [-x, -z + inset],
    [-x, z - inset],
    [-x + inset, z],
    [x - inset, z],
    [x, z - inset],
    [x, -z + inset],
    [x - inset, -z],
    [-x + inset, -z],
  ].map((p) => xz(...p));
const reentrant = (x, z, depth) =>
  [
    [-x + depth, -z],
    [-x + depth, -z + depth],
    [-x, -z + depth],
    [-x, z - depth],
    [-x + depth, z - depth],
    [-x + depth, z],
    [x - depth, z],
    [x - depth, z - depth],
    [x, z - depth],
    [x, -z + depth],
    [x - depth, -z + depth],
    [x - depth, -z],
  ].map((p) => xz(...p));
const face = (ring, i) => wallFace(ring[i], ring[(i + 1) % ring.length]);
function slab(out, slot, footprint, lo, hi, c) {
  extrude(withFootprintCaps(out), slot, footprint, lo, hi, c, { bottom: true });
}

function courseWear(out, f, lo, hi, level, key) {
  const columns = Math.ceil(f.length / (level === 3 ? 0.84 : 1.37));
  const rows = Math.ceil((hi - lo) / (level === 3 ? 0.24 : 0.43));
  const w = f.length / columns,
    dy = (hi - lo) / rows;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const g = grain(i + j * 29, key);
      const smear = grain(Math.floor(i / 3), key + Math.floor(j / 3) * 17);
      if (g > 0.67 && smear > 0.29) continue;
      const u = Math.max(0, (i - (j % 2) * 0.48) * w) + 0.024;
      const v = Math.min(f.length, (i + 1 - (j % 2) * 0.48) * w) - 0.025;
      if (v - u < 0.085) continue;
      const a = lo + dy * (j + 0.08),
        b = lo + dy * (j + 0.91);
      const d = 0.015 + g * 0.018;
      const residue = g < 0.16 && smear < 0.54;
      const color = residue ? lime[(i + j) % lime.length] : brick[(i + j) % brick.length];
      quad4(
        out,
        residue ? 'lime' : 'brick',
        f.P(u, a, d),
        f.P(v, a, d),
        f.P(v, b, d),
        f.P(u, b, d),
        shade(color, 0.76 + 0.3 * smear + 0.1 * g),
      );
    }
  }
}

// Each section is (center along facade, elevation, half-width, relief depth).
// A slight shift through the hem and legs gives the surviving walking pose.
function carve(out, f, u, ground, scale, sections, color, fine) {
  const loft = sections.map(([shift, height, half, relief]) => {
    const U = u + shift * scale,
      y = ground + height * scale;
    return fine
      ? [
          [-half, 0],
          [-half * 0.61, relief * 0.85],
          [half * 0.06, relief],
          [half * 0.66, relief * 0.82],
          [half, 0],
        ].map(([dx, d]) => f.P(U + dx * scale, y, 0.008 + d * scale))
      : [
          [-half, 0],
          [0, relief],
          [half, 0],
        ].map(([dx, d]) => f.P(U + dx * scale, y, 0.008 + d * scale));
  });
  for (let j = 1; j < loft.length; j++) {
    for (let i = 0; i < loft[j].length - 1; i++) {
      quad4(
        out,
        'lime',
        loft[j - 1][i],
        loft[j - 1][i + 1],
        loft[j][i + 1],
        loft[j][i],
        shade(color, 0.97 + 0.05 * grain(j, i)),
      );
    }
  }
  for (const cap of [loft[0].toReversed(), loft.at(-1)]) {
    for (let i = 1; i < cap.length - 1; i++) tri(out, 'lime', cap[0], cap[i], cap[i + 1], color);
  }
}
const robe = [
  [-0.08, 0.05, 0.115, 0.08],
  [-0.049, 0.18, 0.157, 0.14],
  [0.013, 0.48, 0.148, 0.17],
  [0, 0.69, 0.109, 0.17],
  [-0.014, 0.9, 0.146, 0.175],
  [-0.031, 1.05, 0.207, 0.155],
  [-0.046, 1.16, 0.116, 0.108],
  [-0.055, 1.219, 0.07, 0.127],
];
const head = [
  [-0.06, 1.17, 0.053, 0.127],
  [-0.078, 1.26, 0.101, 0.166],
  [-0.067, 1.39, 0.118, 0.169],
  [-0.06, 1.49, 0.085, 0.144],
  [-0.062, 1.528, 0.028, 0.086],
];
const joinedHands = [
  [-0.012, 0.83, 0.101, 0.18],
  [-0.022, 0.913, 0.183, 0.229],
  [-0.03, 0.971, 0.147, 0.238],
  [-0.03, 1.03, 0.052, 0.209],
  [-0.035, 1.128, 0.023, 0.188],
];
function procession(out, ring, level) {
  if (level === 0) return;
  for (let side = 0; side < 4; side++) {
    const f = face(ring, side),
      width = f.length - 1.11;
    for (let i = 0; i < 42; i += level === 1 ? 2 : 1) {
      const pattern = grain(i, side + 47),
        preservation = grain(Math.floor(i / 3), side + 72);
      const u = 0.555 + (width * (i + 0.5)) / 42,
        y = 1.18 + pattern * 0.028;
      const color = shade(lime[(i + side) % lime.length], 0.71 + 0.31 * preservation);
      const scale = 0.87 + 0.13 * pattern;
      if (preservation < 0.125 && pattern < 0.55) {
        const a = f.P(u - 0.15, y + 0.18, 0.016);
        const b = f.P(u + 0.181, y + 0.32, 0.029);
        const c = f.P(u + 0.045, y + 0.94 + pattern * 0.2, 0.022);
        tri(out, 'lime', a, b, c, color);
        continue;
      }
      const fine = level === 3;
      const sections = level === 1 ? [robe[0], robe[3], robe[5], robe[7]] : robe;
      carve(out, f, u, y, scale, sections, color, fine);
      if (pattern > 0.12) {
        carve(
          out,
          f,
          u,
          y,
          scale,
          level === 1 ? [head[0], head[2], head[4]] : head,
          shade(color, 0.89),
          fine,
        );
      }
      if (level >= 2 && (pattern > 0.38 || preservation > 0.54)) {
        carve(out, f, u, y, scale, joinedHands, shade(color, 1.04), fine);
      }
    }
  }
}

const deck = [
  [-1.8, 0.18, 13.5, 'weathered', stone[1]],
  [0.16, 0.67, 13.45, 'brick', brick[0]],
  [0.65, 0.83, 13.27, 'brick', brick[2]],
  [0.81, 1.05, 13.12, 'brick', brick[3]],
  [1.03, 1.19, 13.02, 'weathered', stone[3]],
  [1.17, 2.78, 12.94, 'weathered', stone[2]],
  [2.75, 2.93, 13.07, 'weathered', stone[0]],
  [2.91, 3.17, 13.2, 'brick', brick[1]],
  [3.15, 3.3, 13.31, 'brick', brick[3]],
  [3.28, 3.47, 13.02, 'weathered', stone[1]],
];
function platform(out, level) {
  const kept =
    level === 0 ? [0, 1, 5, 9] : level === 1 ? [0, 1, 4, 5, 7, 9] : deck.map((_, i) => i);
  for (const [q, i] of kept.entries()) {
    const [lo, hi, r, slot, c] = deck[i];
    const y = kept[q + 1] === undefined ? hi : deck[kept[q + 1]][0] + 0.021;
    const ring = square(r, r);
    slab(out, slot, ring, lo, y, c);
    if (level >= 2 && i === 1) {
      for (let j = 0; j < 4; j++)
        courseWear(out, face(ring, j), Math.max(lo + 0.02, 0.08), y - 0.024, level, 492 + j);
    }
  }
  procession(out, square(deck[5][2], deck[5][2]), level);
}

const pedestalCourses = [
  [3.43, 3.99, 0.995, 0.19, 'weathered', stone[2]],
  [3.96, 4.32, 0.962, 0.25, 'brick', brick[1]],
  [4.29, 5.37, 0.938, 0.32, 'brick', brick[2]],
  [5.34, 5.64, 0.968, 0.4, 'brick', brick[3]],
  [5.61, 6.04, 0.916, 0.45, 'weathered', stone[1]],
  [6.01, 6.58, 0.865, 0.47, 'brick', brick[3]],
  [6.56, 7.46, 0.78, 0.54, 'brick', brick[1]],
  [7.43, 7.72, 0.799, 0.59, 'weathered', stone[2]],
  [7.7, 8.13, 0.746, 0.61, 'brick', brick[2]],
  [8.1, 8.49, 0.694, 0.64, 'weathered', stone[1]],
  [8.47, 9.54, 0.664, 0.68, 'brick', brick[4]],
  [9.52, 9.79, 0.681, 0.71, 'weathered', stone[3]],
  [9.77, 10.18, 0.632, 0.77, 'brick', brick[3]],
  [10.16, 10.6, 0.593, 0.81, 'weathered', stone[1]],
  [10.58, 11.67, 0.555, 0.88, 'brick', brick[2]],
  [11.65, 11.93, 0.571, 0.97, 'weathered', stone[2]],
  [11.91, 12.31, 0.508, 1.01, 'brick', brick[3]],
  [12.29, 13.11, 0.448, 1.09, 'weathered', stone[1]],
];
function pedestal(out, level) {
  const keep =
    level === 0
      ? [0, 2, 6, 9, 13, 17]
      : level === 1
        ? [0, 2, 4, 6, 8, 10, 12, 14, 16, 17]
        : pedestalCourses.map((_, i) => i);
  for (const [q, i] of keep.entries()) {
    const [lo, hi, r, d, slot, c] = pedestalCourses[i];
    const y = keep[q + 1] === undefined ? hi : pedestalCourses[keep[q + 1]][0] + 0.021;
    const hw = site.half[0] * r,
      hz = site.half[1] * r;
    const ring = level === 0 ? soften(hw, hz, d) : reentrant(hw, hz, d);
    slab(out, slot, ring, lo, y, c);
    if (level >= 2 && [2, 6, 10, 14].includes(i)) {
      for (let j = 0; j < ring.length; j++) {
        const f = face(ring, j);
        if (f.length > 2) courseWear(out, f, lo + 0.029, y - 0.033, level, 600 + i + j * 9);
      }
    }
  }
}

// Ring profile: elevation, radius, redentation strength, shared stone tint.
const profile = [
  [12.98, 4.74, 0.17, stone[2]],
  [13.27, 4.78, 0.17, stone[1]],
  [13.61, 4.43, 0.2, stone[0]],
  [14.12, 4.22, 0.17, stone[1]],
  [14.49, 3.87, 0.19, stone[2]],
  [14.93, 3.67, 0.21, stone[0]],
  [15.29, 3.56, 0.24, stone[2]],
  [15.64, 3.73, 0.24, stone[1]],
  [15.97, 3.7, 0.24, stone[0]],
  [16.23, 3.4, 0.17, stone[2]],
  [16.58, 3.18, 0.2, stone[1]],
  [17.0, 3.04, 0.2, stone[2]],
  [17.45, 3.11, 0.22, stone[0]],
  [17.72, 2.97, 0.19, stone[1]],
  [18.02, 2.68, 0.16, stone[2]],
  [18.3, 2.48, 0.14, stone[0]],
  [18.62, 2.43, 0.18, stone[1]],
  [18.86, 2.55, 0.18, stone[1]],
  [19.06, 2.44, 0.2, stone[0]],
  [20.56, 2.35, 0.2, stone[1]],
  [21.25, 2.39, 0.2, stone[2]],
  [21.61, 2.59, 0.18, stone[0]],
  [21.86, 2.74, 0.17, stone[1]],
  [22.14, 2.63, 0.14, stone[2]],
  [22.54, 2.53, 0.12, stone[3]],
  [22.91, 2.59, 0.1, stone[1]],
  [23.33, 2.69, 0.084, stone[1]],
  [23.72, 2.64, 0.061, stone[2]],
  [24.21, 2.49, 0.045, stone[1]],
  [24.72, 2.24, 0.035, stone[2]],
  [25.26, 1.93, 0.026, stone[1]],
  [25.73, 1.59, 0.012, stone[1]],
  [26.2, 1.21, 0.007, stone[2]],
  [26.45, 1.03, 0.0, stone[0]],
  [26.58, 1.04, 0.0, stone[2]],
  [26.68, 0.91, 0.0, stone[1]],
  [26.81, 0.81, 0.0, stone[2]],
  [27.03, 0.72, 0.0, stone[1]],
  [27.27, 0.58, 0.0, stone[1]],
  [27.63, 0.41, 0.0, stone[2]],
  [28.16, 0.27, 0.0, stone[1]],
  [28.69, 0.132, 0.0, stone[2]],
  [28.94, 0.047, 0.0, stone[1]],
];
function crownRing(y, r, indent, sides, level) {
  return Array.from({ length: sides }, (_, i) => {
    const a = -(i * 2 * Math.PI) / sides - Math.PI / 4;
    const cx = Math.cos(a),
      sz = Math.sin(a);
    const squareWeight = indent * 2.0;
    const folded = 1 - indent * (0.8 - 0.8 * Math.cos(12 * a));
    const scale = mix(1, 1 / Math.max(Math.abs(cx), Math.abs(sz)), squareWeight) * folded;
    const wear = 1 + (grain(i, 42) - 0.5) * (level > 1 ? 0.035 : 0.011);
    return pos(xz(cx * r * scale * wear, sz * 0.965 * r * scale * wear), y);
  });
}
function crown(out, level) {
  const keep =
    level === 0
      ? [0, 3, 6, 8, 13, 17, 19, 21, 24, 26, 29, 33, 38, 42]
      : level === 1
        ? [
            0, 1, 3, 5, 7, 9, 11, 13, 15, 17, 18, 19, 20, 22, 24, 26, 27, 29, 31, 33, 34, 36, 39,
            41, 42,
          ]
        : profile.map((_, i) => i);
  const sides = [10, 16, 24, 32][level];
  let prev;
  for (const index of keep) {
    const [y, r, indent, color] = profile[index];
    const ring = crownRing(y, r, indent, sides, level);
    if (prev) {
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides;
        const variant = 0.92 + 0.08 * grain(i, 900) + 0.042 * grain(i, index + 1400);
        const isBrick =
          level > 1 &&
          grain(i, index + 340) < 0.21 &&
          grain(Math.floor(i / 3), Math.floor(index / 4) + 91) < 0.4;
        quad4(
          out,
          isBrick ? 'brick' : 'weathered',
          prev[i],
          prev[j],
          ring[j],
          ring[i],
          shade(isBrick ? brick[i % brick.length] : color, variant),
        );
      }
    } else {
      for (let i = 0; i < sides; i++)
        tri(out, 'weathered', ring[i], [0, y, 0], ring[(i + 1) % sides], color);
    }
    prev = ring;
  }
  for (let i = 0; i < sides; i++)
    tri(out, 'weathered', prev[i], prev[(i + 1) % sides], [0, 29, 0], stone[3]);
}

function build(out, level) {
  platform(out, level);
  pedestal(out, level);
  crown(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
