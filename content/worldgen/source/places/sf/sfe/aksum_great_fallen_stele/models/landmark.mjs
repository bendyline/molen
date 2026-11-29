import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  shaft: { slot: 'wall', graph: 'stone_granite', roughness: 0.94 },
  fracture: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  masonry: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
};

const granite = [0.56, 0.515, 0.449];
const chipped = [0.65, 0.596, 0.504];
const ridge = [0.604, 0.562, 0.486];
const recess = [0.425, 0.391, 0.344];
const dryStone = [0.586, 0.548, 0.461];
const palette = 'palette:#ffffff';
const { u, v } = site.frame;

const tone = (color, scale) => color.map((value) => value * scale);
const pattern = (i) => ((i * 41 + (i % 9) * 61 + 32) % 127) / 126;
const mix = (a, b, t) => a + (b - a) * t;
const toWorld = (x, y, z) => [u[0] * x + v[0] * z, y, u[1] * x + v[1] * z];
const section = [
  [-0.8, 1],
  [0.78, 1],
  [1, 0.76],
  [1, 0.19],
  [0.78, 0],
  [-0.77, 0],
  [-1, 0.21],
  [-1, 0.76],
];

const fragments = [
  {
    x: -1.26,
    z: -13.5,
    bottom: 1.25,
    length: 8.8,
    widths: [4.15, 3.84],
    depth: 2.31,
    slope: -0.115,
    roll: 0.095,
    skew: 0.072,
    tiers: [2.05, 4.46, 6.65],
    ends: [
      [0.18, -0.27, -0.38, -0.21, 0.15, 0.49, 0.45, 0.32],
      [0.42, 0.06, -0.37, -0.46, -0.05, 0.23, 0.58, 0.62],
    ],
  },
  {
    x: -0.38,
    z: -4.25,
    bottom: 1.14,
    length: 11.35,
    widths: [3.72, 3.13],
    depth: 2.21,
    slope: -0.337,
    roll: -0.16,
    skew: 0.027,
    tiers: [1.25, 3.14, 5.13, 7.08, 9.05],
    ends: [
      [-0.31, 0.13, 0.45, 0.4, 0.02, -0.3, -0.68, -0.59],
      [0.5, 0.4, -0.08, -0.55, -0.63, -0.28, 0.09, 0.48],
    ],
  },
  {
    x: -0.62,
    z: 7.45,
    bottom: -1.6,
    length: 7.14,
    widths: [3.14, 2.64],
    depth: 1.92,
    slope: -0.198,
    roll: 0.22,
    skew: -0.064,
    tiers: [1.48, 3.04, 4.63, 6.02],
    ends: [
      [-0.24, -0.02, 0.54, 0.52, 0.1, -0.38, -0.65, -0.55],
      [0.61, 0.55, 0.16, -0.34, -0.48, -0.51, -0.15, 0.53],
    ],
  },
  {
    x: 1.08,
    z: 15.1,
    bottom: -2.42,
    length: 4.58,
    widths: [2.48, 2.17],
    depth: 1.4,
    slope: -0.17,
    roll: -0.2,
    skew: 0.29,
    tiers: [1.04],
    crown: true,
    ends: [
      [-0.31, 0.02, 0.47, 0.26, -0.07, -0.33, -0.38, -0.34],
      [0, 0, -0.52, -0.7, -0.42, -0.54, -0.82, -0.58],
    ],
  },
];

function face(out, tag, points, tint) {
  if (points.length === 4) {
    face(out, tag, points.slice(0, 3), tint);
    face(out, tag, [points[0], points[2], points[3]], tint);
    return;
  }
  const normal = normalFor(points[0], points[1], points[2]);
  const uv = points.map(([x, y, z]) =>
    Math.abs(normal[1]) > 0.74 ? [x, z] : Math.abs(normal[0]) > 0.66 ? [z, y] : [x, y],
  );
  out.addTriangle(tag, palette, points, normal, uv, tint);
}

function frame(fragment) {
  return (x, h, s) =>
    toWorld(
      fragment.x + x + fragment.skew * s,
      fragment.bottom + fragment.slope * s + h + fragment.roll * x,
      fragment.z + s,
    );
}

function splitFace(out, p, f, first, last, level) {
  const sections =
    level < 2
      ? [0, 0.19, 0.43, 0.71, 1]
      : [0, 0.07, 0.18, 0.28, 0.39, 0.48, 0.62, 0.73, 0.86, 0.94, 1];
  const rings = sections.map((t, i) => {
    const s = t * f.length;
    const width = mix(...f.widths, t);
    const [west, east] =
      i === 0
        ? [first[0], first[1]]
        : t === 1
          ? [last[0], last[1]]
          : [p(-0.4 * width, f.depth, s), p(0.39 * width, f.depth, s)];
    const split = (-0.334 * width) / 2 + 0.14 * (pattern(i * 11) - 0.5);
    const aperture = 0.052 + 0.088 * pattern(i * 3 + 17);
    const inset = i === 0 || t === 1 ? 0 : 0.26 + 0.18 * pattern(i * 7 + 9);
    const [start, end] = t === 0 ? f.ends[0] : t === 1 ? f.ends[1] : [0, 0];
    const point = (x, h) => p(x, h, s + mix(start, end, (x / width + 0.4) / 0.79));
    return [
      west,
      point(split - aperture, f.depth),
      point(split - aperture * 0.63, f.depth - inset),
      point(split + aperture * 0.52, f.depth - inset * 0.8),
      point(split + aperture, f.depth),
      east,
    ];
  });
  for (let i = 1; i < rings.length; i++) {
    for (let k = 0; k < 5; k++) {
      const sectionTints = [
        tone(granite, 0.91),
        tone(chipped, 0.81),
        tone(recess, 0.85),
        tone(chipped, 0.81),
        tone(granite, 1.03),
      ];
      face(
        out,
        k === 0 || k === 4 ? 'shaft' : 'fracture',
        [rings[i - 1][k + 1], rings[i - 1][k], rings[i][k], rings[i][k + 1]],
        sectionTints[k],
      );
    }
  }
}

function fragmentMesh(out, f, i, level) {
  const p = frame(f);
  const widthAt = (s) => mix(...f.widths, s / f.length);
  const ringAt = (s, offsets, taper = 1) =>
    section.map(([x, h], j) => {
      const at = s + (offsets?.[j] ?? 0);
      return p(x * widthAt(at) * 0.5 * taper, h * f.depth, at);
    });
  const first = ringAt(0, f.ends[0]);
  const last = ringAt(f.length, f.ends[1], f.crown ? 0.61 : 1);
  const rings = f.crown
    ? [first, ringAt(f.length - 1.42), ringAt(f.length - 0.73, undefined, 0.9), last]
    : level < 2
      ? [first, last]
      : [first, ringAt(0.72), ringAt(f.length - 0.72), last];
  for (let r = 1; r < rings.length; r++) {
    for (let j = 0; j < section.length; j++) {
      if (i === 1 && j === 0) continue;
      const k = (j + 1) % section.length;
      const tint = tone(granite, 0.87 + pattern(i * 25 + j) * 0.19);
      face(out, 'shaft', [rings[r - 1][k], rings[r - 1][j], rings[r][j], rings[r][k]], tint);
    }
  }
  if (i === 1) splitFace(out, p, f, first, last, level);
  for (const [ring, direction, s] of [
    [first, -1, 0],
    [last, 1, f.length],
  ]) {
    const center = p(direction * 0.31, f.depth * 0.43, s + direction * (f.crown ? 0.08 : 0.29));
    for (let j = 0; j < ring.length; j++) {
      const k = (j + 1) % ring.length;
      const tint = tone(chipped, 0.79 + 0.3 * pattern(19 * i + 7 * j + direction));
      const edge = direction === -1 ? [ring[j], ring[k]] : [ring[k], ring[j]];
      face(out, 'fracture', [...edge, center], tint);
    }
  }
}

function reliefFace(f, side) {
  const p = frame(f);
  const widthAt = (s) => mix(...f.widths, s / f.length);
  return side === 0
    ? (t, s, d) => p(t * widthAt(s) * 0.5, f.depth + d, s)
    : (t, s, d) => p(side * (widthAt(s) * 0.5 + d), (0.475 + t * 0.293) * f.depth, s);
}

function reliefQuad(out, p, side, left, right, start, end, depth, tint) {
  const corners = [
    p(left, start, depth),
    p(right, start, depth),
    p(right, end, depth),
    p(left, end, depth),
  ];
  face(out, 'shaft', side === 1 ? corners : corners.reverse(), tint);
}

function reliefBar(out, p, side, left, right, start, end, depth, color, solid) {
  reliefQuad(out, p, side, left, right, start, end, depth, color);
  if (!solid) return;
  const a = [p(left, start, 0), p(right, start, 0), p(right, start, depth), p(left, start, depth)];
  const b = [p(right, end, 0), p(left, end, 0), p(left, end, depth), p(right, end, depth)];
  const c = [p(left, end, 0), p(left, start, 0), p(left, start, depth), p(left, end, depth)];
  const d = [p(right, start, 0), p(right, end, 0), p(right, end, depth), p(right, start, depth)];
  for (const [i, corners] of [a, b, c, d].entries()) {
    face(out, 'shaft', side === 1 ? corners : corners.reverse(), tone(color, 0.87 + i * 0.043));
  }
}

function panel(out, p, side, center, lo, hi, half, level, door) {
  const left = center - half,
    right = center + half;
  const margin = half * (door ? 0.21 : 0.29);
  const ds = door ? 0.16 : 0.097;
  reliefQuad(
    out,
    p,
    side,
    left + margin * 0.5,
    right - margin * 0.5,
    lo + ds * 0.55,
    hi - ds * 0.55,
    0.008,
    recess,
  );
  reliefBar(out, p, side, left, right, lo, lo + ds, 0.034, ridge, level >= 2);
  reliefBar(out, p, side, left, right, hi - ds, hi, 0.043, ridge, level >= 2);
  reliefBar(out, p, side, left, left + margin, lo + ds, hi - ds, 0.039, ridge, level >= 2);
  reliefBar(out, p, side, right - margin, right, lo + ds, hi - ds, 0.036, ridge, level >= 2);
  if (level >= 2 && !door) {
    reliefBar(
      out,
      p,
      side,
      center - margin * 0.275,
      center + margin * 0.275,
      lo + ds,
      hi - ds,
      0.028,
      ridge,
      true,
    );
    reliefBar(
      out,
      p,
      side,
      left + margin,
      right - margin,
      mix(lo, hi, 0.46),
      mix(lo, hi, 0.46) + 0.036,
      0.031,
      ridge,
      true,
    );
  }
  if (level >= 2 && door) {
    reliefBar(
      out,
      p,
      side,
      center - 0.028,
      center + 0.028,
      lo + 0.19,
      hi - 0.19,
      0.027,
      tone(granite, 0.91),
      true,
    );
    reliefBar(
      out,
      p,
      side,
      center + 0.065,
      center + 0.13,
      mix(lo, hi, 0.57),
      mix(lo, hi, 0.57) + 0.108,
      0.058,
      ridge,
      true,
    );
  }
}

function carving(out, f, index, level) {
  for (const side of level === 0 ? [0] : [0, -1, 1]) {
    const p = reliefFace(f, side);
    const split = side === 0 && index === 1;
    const bands = split
      ? [
          [-0.744, -0.446],
          [-0.214, 0.74],
        ]
      : [[-0.744, 0.74]];
    for (const [i, s] of f.tiers.entries()) {
      const shade = tone(ridge, 0.95 + 0.075 * pattern(index * 11 + i * 7 + side));
      for (const [a, b] of bands)
        reliefBar(out, p, side, a, b, s - 0.15, s - 0.034, 0.044, shade, level >= 1);
      if (level === 0) {
        if (i % 2 === 0)
          reliefQuad(out, p, side, split ? -0.19 : -0.45, 0.43, s + 0.18, s + 0.78, 0.011, recess);
        continue;
      }
      for (const [a, b] of bands)
        reliefBar(out, p, side, a, b, s + 0.034, s + 0.094, 0.035, shade, level >= 2);
      const centers = split
        ? [-0.595, -0.044, 0.407]
        : side === 0 && index === 0 && i !== 0
          ? [-0.42, 0, 0.42]
          : [-0.25, 0.25];
      for (const center of centers) {
        const height = 0.68 + 0.09 * (index === 0);
        panel(
          out,
          p,
          side,
          center,
          s + 0.21,
          s + 0.21 + height,
          split ? 0.14 : 0.166,
          level,
          false,
        );
      }
      if (level >= 2) {
        for (const peg of split
          ? [-0.64, -0.49, -0.12, 0.12, 0.37, 0.64]
          : [-0.64, -0.37, -0.12, 0.12, 0.37, 0.64]) {
          reliefBar(
            out,
            p,
            side,
            peg - 0.044,
            peg + 0.044,
            s + 0.015,
            s + 0.115,
            0.077,
            shade,
            level === 3,
          );
        }
      }
    }
    if (index === 0 && level > 0) panel(out, p, side, -0.012, 0.59, 1.73, 0.43, level, true);
    if (index === 3 && level > 0 && side === 0) {
      reliefBar(out, p, side, -0.53, 0.53, 2.14, 2.26, 0.045, ridge, level >= 2);
      reliefBar(out, p, side, -0.35, 0.35, 2.36, 2.49, 0.053, ridge, level === 3);
    }
  }
}

function stoneBlock(out, x, y, z, width, height, length, angle, id, tag, base, level) {
  const corners = level === 0 ? 5 : 7;
  const rotate = (a, b) =>
    toWorld(
      x + a * Math.cos(angle) - b * Math.sin(angle),
      y,
      z + a * Math.sin(angle) + b * Math.cos(angle),
    );
  const ring = (band) =>
    Array.from({ length: corners }, (_, i) => {
      const theta = (i * 2 * Math.PI) / corners;
      const r = 0.69 + band * 0.19 + 0.16 * pattern(id * 5 + i * 3 + band * 17);
      const q = rotate(r * width * 0.5 * Math.cos(theta), r * length * 0.5 * Math.sin(theta));
      q[1] += band === 1 ? height * (0.7 + 0.23 * pattern(i * 8 + id)) : -height * 0.18;
      return q;
    });
  const lo = ring(0),
    hi = ring(1);
  const cap = toWorld(x + 0.17 * width, y + height, z - 0.11 * length);
  for (let j = 0; j < corners; j++) {
    const k = (j + 1) % corners;
    face(out, tag, [lo[j], hi[j], hi[k], lo[k]], tone(base, 0.77 + 0.24 * pattern(id * 7 + j)));
    face(out, tag, [hi[k], hi[j], cap], tone(base, 0.87 + 0.2 * pattern(id * 9 + j)));
  }
}

function restingStones(out, level) {
  const debris = [
    [3.3, -2.75, 10.2, 2.27, 1.32, 2.65, -0.35],
    [3.94, -2.93, 13.3, 2.72, 1.11, 3.01, 0.51],
    [-3.37, -2.43, 13.7, 1.83, 0.94, 2.38, 0.79],
    [4.72, -3.3, 17.4, 3.58, 1.2, 3.15, -0.44],
    [-1.76, -2.84, 19.35, 2.01, 0.84, 2.33, 0.3],
    [2.21, -3.24, 21.1, 2.72, 0.77, 2.18, -0.55],
    [-2.94, -2.79, 17.5, 1.31, 0.72, 1.06, 0.1],
    [2.56, -2.06, 7.76, 1.29, 0.79, 1.42, 0.51],
    [1.94, -2.43, 10.6, 1.13, 0.64, 0.99, 0.44],
  ];
  for (const [i, shape] of debris.entries()) {
    if (level === 0 && i > 4) break;
    stoneBlock(out, ...shape, i, 'fracture', chipped, level);
  }
  if (level < 2) return;
  for (const [i, [x, y, z, w, h, l]] of debris.entries()) {
    const count = level === 3 ? 6 : 2;
    for (let j = 0; j < count; j++) {
      const k = i * 11 + j;
      const px = x + (pattern(k * 3) - 0.5) * (w + 1.46);
      const pz = z + (pattern(k * 3 + 1) - 0.5) * (l + 1.13);
      const size = 0.18 + 0.43 * pattern(k * 3 + 2);
      stoneBlock(
        out,
        px,
        y - 0.18,
        pz,
        size,
        h * 0.19,
        size * 0.88,
        k,
        31 + k,
        'fracture',
        chipped,
        1,
      );
    }
  }
}

function base(out, level) {
  const count = [5, 9, 12, 15][level];
  for (let i = 0; i < count; i++) {
    const a = (i + 0.5) / count;
    const x = mix(-4.46, 3.08, a);
    const offset = pattern(i + 33) - 0.5;
    stoneBlock(
      out,
      x,
      0.79 + 0.22 * offset,
      -6.62 + offset * 0.52,
      8.0 / count,
      0.68 + 0.32 * pattern(i + 42),
      1.88,
      0.22 + offset * 0.21,
      i + 53,
      'masonry',
      dryStone,
      level,
    );
    if (level > 1)
      stoneBlock(
        out,
        x,
        0.23,
        -6.36 + offset * 0.83,
        8.4 / count,
        0.64,
        1.27,
        offset,
        i + 79,
        'masonry',
        dryStone,
        level,
      );
  }
  stoneBlock(out, -1.51, 1.28, -12.23, 4.85, 0.35, 2.9, 0.14, 101, 'masonry', dryStone, level);
  stoneBlock(out, -0.8, 0.84, -9.78, 3.54, 0.39, 2.3, 0.061, 102, 'masonry', dryStone, level);
}

function build(out, level) {
  for (const [i, f] of fragments.entries()) {
    fragmentMesh(out, f, i, level);
    carving(out, f, i, level);
  }
  restingStones(out, level);
  base(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
