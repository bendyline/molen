import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  skin: { slot: 'wall', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.1 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92, metallic: 0 },
  plinth: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.12 },
};

const red = [0.12, 0.034, 0.024];
const white = [0.62, 0.64, 0.63];
const pane = [0.1, 0.15, 0.185];
const slabLine = [0.27, 0.33, 0.36];
const shade = [0.05, 0.06, 0.07];
const plaster = [0.6, 0.6, 0.57];
const concrete = [0.42, 0.41, 0.38];
const deck = [0.36, 0.355, 0.34];

const foot = -7;
// Plan from the map, heights from two photographs of the long fronts. +Z faces the avenue, +X west.
const top = 35;
const half = 23.1;
const east = -60.65;
const gapEast = 21.7;
const gapWest = 34.95;
const west = 60.65;
const under = 6.4; // lower edge of the red skin above the colonnade on the plaza
const terrace = 2.5;

// Glass bands and white beams, in metres on each face: u from the left edge as seen from outside, height.
const southGlass = [
  [
    [0, 19.4],
    [0, 14.6],
    [82.3, 6.4],
    [82.3, 10.5],
  ],
  [
    [-0.3, 9.4],
    [-0.3, 6.3],
    [7.7, 6.4],
    [77.3, 34.2],
    [64, 34.8],
  ],
  [
    [20, 35],
    [25.7, 34.9],
    [17, 6.3],
    [12, 6.3],
  ],
  [
    [24.3, 34.9],
    [29.3, 35],
    [37.3, 6.4],
    [31.7, 6.3],
  ],
  [
    [43.7, 34.7],
    [49.3, 34.7],
    [43, 6.4],
    [37.3, 6.4],
  ],
  [
    [50.3, 34.6],
    [56, 34.7],
    [72.3, 5.9],
    [66, 5.9],
  ],
  [
    [67.3, 29.9],
    [72.3, 31.9],
    [78.5, 11.8],
    [76.8, 17.7],
  ],
  [
    [78.5, 30.9],
    [82.3, 32.3],
    [82.3, 19.2],
  ],
  [
    [0, 35.1],
    [5.3, 34.9],
    [10.7, 30.7],
    [5.5, 25.9],
  ],
  [
    [0, 35.1],
    [5.5, 25.9],
    [9, 18.8],
    [6.3, 19.1],
  ],
  [
    [0, 35.1],
    [6.3, 19.1],
    [0, 29],
  ],
  [
    [15.7, 34.8],
    [19.7, 34.8],
    [6.7, 24],
    [5.3, 25.9],
  ],
  [
    [30.3, 31],
    [31.3, 28.5],
    [36.3, 24.1],
    [39, 24.7],
  ],
  [
    [47, 17.2],
    [50, 18.6],
    [55.7, 13.7],
    [52, 14.1],
  ],
  [
    [24, 11.8],
    [26.1, 11.7],
    [26.5, 6.4],
    [24.9, 6.4],
  ],
];
const southBeams = [
  [0, 19.4, 82.3, 10.5],
  [0, 14.6, 82.3, 6.4],
  [-0.3, 9.4, 64, 34.8],
  [7.7, 6.4, 77.3, 34.2],
  [20, 35, 12, 6.3],
  [25.7, 34.9, 17, 6.3],
  [24.3, 34.9, 31.7, 6.3],
  [29.3, 35, 37.3, 6.4],
  [43.7, 34.7, 37.3, 6.4],
  [49.3, 34.7, 43, 6.4],
  [50.3, 34.6, 66, 5.9],
  [56, 34.7, 72.3, 5.9],
  [67.3, 29.9, 76.8, 17.7],
  [65, 29.2, 75.9, 15.7],
  [72.3, 31.9, 80, 7.2],
  [77, 34.2, 82.3, 18.6],
  [0, 29, 6.3, 19.1],
  [0, 34.5, 9, 18.8],
  [5.3, 34.9, 10.7, 30.7],
  [7.7, 35.3, 18.1, 29],
  [15.7, 34.8, 5.3, 25.9],
  [19.7, 34.8, 6.7, 24],
  [13, 28.6, 17.3, 25.7],
  [22.7, 21.6, 27, 19.2],
  [9.3, 18.8, 15.7, 21.5],
  [42.3, 35.2, 31.3, 29.7],
  [30.3, 31, 39, 24.7],
  [31.3, 28.5, 36.3, 24.1],
  [23.3, 25.5, 26.7, 27.1],
  [23.5, 26.1, 26.7, 24.2],
  [57.3, 21.3, 54, 16.3],
  [50, 18.6, 55.7, 13.7],
  [46, 19.2, 52, 14.1],
  [46, 17, 50, 18.6],
  [69, 12.1, 76.8, 17.7],
  [71.9, 12.1, 76.1, 14.5],
  [0, 13.8, 4.7, 11.4],
  [24, 11.8, 24.9, 6.4],
  [26.1, 11.7, 26.5, 6.4],
  [59.3, 8.1, 63.3, 5.9],
  [36.7, 17.6, 40, 15.7],
  [78.7, 31.2, 82.3, 32.5],
  [0.1, 35.1, 0.1, 6.2],
  [82.2, 34.6, 82.2, 6.5],
  [0, 35, 5.3, 34.9],
  [15.7, 34.8, 29.3, 35],
  [43.7, 34.6, 56, 34.7],
  [64, 34.8, 82.3, 34.7],
  [0, 6.3, 17.3, 6.3],
  [31.7, 6.3, 43, 6.4],
  [66, 5.9, 82.3, 6],
];
const westGlass = [
  [
    [6.9, 8.4],
    [15.5, 11.1],
    [14.2, 5.8],
    [4.6, 0],
  ],
  [
    [4.6, 0],
    [14.2, 5.8],
    [12.5, 0],
  ],
  [
    [16.6, 9.4],
    [22.7, 6.8],
    [20.8, 0],
    [14.2, 0],
  ],
];
const westBeams = [
  [4.9, 35, 25.7, 20.7],
  [10, 34.9, 14.2, 21.3],
  [13.8, 34.9, 2.6, 3.8],
  [17.8, 35, 12.2, 13.7],
  [11.5, 28.9, 4.6, 0],
  [17.8, 35, 26.4, 26],
  [20.8, 35, 22.7, 32.9],
  [22.7, 32.9, 12.5, 0],
  [23.4, 28.9, 14.2, 0],
  [-0.7, 25, 11.5, 28.3],
  [-0.7, 23, 11.5, 27],
  [-0.7, 23.5, 25.7, 18],
  [-0.7, 18.7, 25.7, 8.4],
  [6.9, 13.7, 22.7, 6.8],
  [-1, 10.1, 15.5, 11.2],
  [25.7, 17, 21.7, 0],
  [8.9, 35, 11.9, 32.6],
];
const northGlass = [
  [
    [37.7, 16.7],
    [62.7, 20.2],
    [62.7, 15.2],
    [44.9, 12.8],
  ],
  [
    [-1.3, 11.1],
    [37.7, 16.7],
    [44.9, 12.8],
    [-1.3, 6.7],
  ],
  [
    [18.7, 35],
    [24.8, 35.3],
    [40, 3.4],
    [35.7, 3.4],
  ],
  [
    [41.2, 35.3],
    [46.7, 35.2],
    [32.8, 3.4],
    [27, 3.5],
  ],
  [
    [64.6, 35.3],
    [66.5, 35.4],
    [63.6, 3.2],
    [61.4, 3.2],
  ],
  [
    [75.3, 35.5],
    [77.3, 35.4],
    [79.7, 3.1],
    [77.7, 3.1],
  ],
  [
    [47, 35.2],
    [82, 24.3],
    [81.1, 22.6],
    [47, 33.8],
  ],
  [
    [61.4, 29.8],
    [75.3, 34.9],
    [75.3, 32.9],
    [62.7, 28.4],
  ],
  [
    [54.3, 25.4],
    [63, 28.5],
    [62.6, 20.7],
  ],
  [
    [43.1, 26],
    [62.1, 9.2],
    [61.4, 7],
    [42.4, 24],
  ],
  [
    [76.5, 17.8],
    [76.7, 14.6],
    [66.6, 3.2],
    [64.4, 3.2],
  ],
  [
    [72.1, 8.4],
    [73.4, 8.3],
    [75.6, 2.8],
    [71.8, 2.9],
  ],
  [
    [16, 35],
    [18, 34.9],
    [2.1, 19.1],
    [1.3, 20],
  ],
  [
    [7.9, 35.2],
    [10.8, 35],
    [16.2, 17.4],
    [15.2, 17.4],
  ],
  [
    [-1.7, 30.4],
    [12.3, 24.5],
    [13.7, 21.1],
    [-1.7, 27.9],
  ],
  [
    [28.8, 35.5],
    [32.2, 35.4],
    [38.4, 29.9],
    [37.3, 28.1],
  ],
  [
    [35.5, 30.2],
    [36, 28.5],
    [32.3, 22.5],
    [30.8, 24.3],
  ],
  [
    [77.9, 23.9],
    [81.9, 23.7],
    [81.9, 11.3],
    [78.7, 12.9],
  ],
];
const northBeams = [
  [-1.3, 11.1, 62.7, 20.2],
  [-1.3, 6.7, 62.7, 15.2],
  [18.7, 35, 35.7, 3.4],
  [24.8, 35.3, 40, 3.4],
  [41.2, 35.3, 27, 3.5],
  [46.7, 35.2, 32.8, 3.4],
  [64.6, 35.3, 61.4, 3.2],
  [66.5, 35.4, 63.6, 3.2],
  [75.3, 35.5, 77.7, 3.1],
  [77.3, 35.4, 79.7, 3.1],
  [47, 35.2, 82, 24.3],
  [47, 33.8, 81.1, 22.6],
  [46.3, 24.3, 75.3, 34.9],
  [47, 22.5, 75.3, 32.9],
  [43.1, 26, 62.1, 9.2],
  [42.4, 24, 61.4, 7],
  [76.5, 17.8, 64.4, 3.2],
  [76.7, 14.6, 66.6, 3.2],
  [72.1, 8.4, 71.8, 2.9],
  [73.4, 8.3, 75.6, 2.8],
  [71.2, 8.7, 82.3, 8.8],
  [16, 35, 1.3, 20],
  [18, 34.9, 2.1, 19.1],
  [7.9, 35.2, 15.2, 17.4],
  [10.8, 35, 16.2, 17.4],
  [-1.7, 30.4, 30.3, 16.9],
  [-1.7, 27.9, 13.8, 21.1],
  [28.8, 35.5, 37.3, 28.1],
  [32.2, 35.4, 38.4, 29.9],
  [35.5, 30.2, 30.8, 24.3],
  [36, 28.5, 32.3, 22.5],
  [37, 34.9, 35.9, 33],
  [53.6, 31.5, 54.3, 19.6],
  [44.6, 29.2, 62.7, 20.9],
  [40.3, 19.9, 44.2, 21.3],
  [65.3, 19.2, 73.8, 15.2],
  [79.9, 12.8, 82.7, 11.1],
  [82, 24.3, 78.6, 20.2],
  [78.1, 28.9, 82.7, 30.3],
  [54.5, 13.5, 55, 5.8],
  [55, 8.1, 61.4, 8.3],
  [81.9, 23.7, 81.9, 11.3],
  [82.2, 35, 82.2, 3.1],
  [-0.2, 35, -0.2, 3.6],
  [18.7, 35, 24.8, 35.3],
  [41.2, 35.3, 46.7, 35.2],
];

// The east end follows the one photographed corner; the west end borrows the pattern of the small block.
const eastGlass = [
  [
    [44.9, 4.3],
    [46.2, 3.2],
    [47.3, 12.9],
    [45.9, 13.9],
  ],
];
const eastBeams = [
  [44.9, 4.3, 45.9, 13.9],
  [46.2, 3.2, 47.3, 12.9],
  [44.9, 4.3, 46.2, 3.2],
  [45.9, 13.9, 47.3, 16.2],
  [45.6, 10.7, 46.8, 2.6],
  [38.6, 4, 39.6, 34.8],
  [40, 4, 41, 34.8],
  [38.6, 4, 40, 4],
  [30, 7.1, 41.6, 7.1],
  [28, 6, 46, 26],
  [26, 27, 42, 15.4],
  [43.6, 34.8, 45.7, 14],
  [3, 34.8, 14, 3],
  [5, 34.8, 16, 3],
  [0.2, 24, 30, 33],
  [0.2, 12, 24, 5],
  [18, 34.8, 30, 14],
  [0.2, 17, 26, 27],
];

const put = (out, slot, x0, x1, y0, y1, z0, z1, color) =>
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);

/** Upright planes: `u` starts at the left edge as seen from outside, `d` points outward. */
const northFace = (x0) => (u, y, d) => [x0 + u, y, half + d];
const southFace = (x0) => (u, y, d) => [x0 - u, y, -half - d];
const eastFace = (x) => (u, y, d) => [x - d, y, u - half];
const westFace = (x) => (u, y, d) => [x + d, y, half - u];

function face(out, slot, at, points, d, color) {
  const [a, b] = [at(0, 0, 0), at(0, 0, 1)];
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    points.map(([u, y]) => at(u, y, d)),
    b.map((v, i) => v - a[i]),
    (p) => [p[0] + p[2], p[1]],
    color,
  );
}
const rect = (u0, u1, y0, y1) => [
  [u0, y0],
  [u1, y0],
  [u1, y1],
  [u0, y1],
];

const area = (p) =>
  p.reduce((sum, [x, y], i) => {
    const [a, b] = p[(i + 1) % p.length];
    return sum + x * b - a * y;
  }, 0) / 2;
const turned = (p) => (area(p) < 0 ? [...p].reverse() : p);
/** The part of a convex polygon to the left (keep 1) or right (keep -1) of the line a-b. */
function cut(points, a, b, keep) {
  const side = ([x, y]) => keep * ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]));
  const result = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    const [s, t] = [side(p), side(q)];
    if (s >= 0) result.push(p);
    if (s * t < 0)
      result.push([p[0] + ((q[0] - p[0]) * s) / (s - t), p[1] + ((q[1] - p[1]) * s) / (s - t)]);
  });
  // Drop corners that fall together or lie on a straight edge.
  const clean = result.filter(([x, y], i) => {
    const [c, d] = result[(i + 1) % result.length];
    return Math.hypot(c - x, d - y) > 0.02;
  });
  const shape = clean.filter((q, i) => {
    const o = clean[(i + clean.length - 1) % clean.length];
    const n = clean[(i + 1) % clean.length];
    return Math.abs((q[0] - o[0]) * (n[1] - o[1]) - (q[1] - o[1]) * (n[0] - o[0])) > 0.002;
  });
  return shape.length > 2 && Math.abs(area(shape)) > 0.02 ? shape : null;
}
const edges = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const inside = (points, frame) =>
  edges(frame).reduce((rest, [a, b]) => rest && cut(rest, a, b, 1), points);
/** Convex pieces of `points` outside the convex polygon `hole`. */
function outside(points, hole) {
  const pieces = [];
  let rest = points;
  for (const [a, b] of edges(hole)) {
    const piece = cut(rest, a, b, -1);
    if (piece) pieces.push(piece);
    rest = cut(rest, a, b, 1);
    if (!rest) return pieces;
  }
  return pieces;
}

/** Glass bands without overlaps, floor lines behind them, and the white beams of one face. */
function pattern(out, at, width, low, glass, beams, detail) {
  const frame = rect(0.1, width - 0.1, low, top - 0.15);
  const pieces = [];
  for (const band of glass) {
    let parts = [inside(turned(band), frame)].filter(Boolean);
    for (const old of [...pieces]) parts = parts.flatMap((p) => outside(p, old));
    pieces.push(...parts);
  }
  for (const p of pieces) face(out, 'glass', at, p, 0.1, pane);
  if (detail)
    for (let y = 1.7; y < top; y += 4.7)
      for (const p of pieces) {
        const line = inside(rect(-1, width + 1, y, y + 0.55), p);
        if (line) face(out, 'glass', at, line, 0.16, slabLine);
      }
  if (detail > 1)
    for (let u = 1; u < width; u += detail === 3 ? 1.55 : 3.1)
      for (const p of pieces) {
        const line = inside(rect(u - 0.05, u + 0.05, low, top), p);
        if (line) face(out, 'frame', at, line, 0.22, white);
      }
  beams.forEach(([a, b, c, d], i) => {
    const length = Math.hypot(c - a, d - b);
    if (!detail && length < 14) return;
    const [x, y] = [(c - a) / length, (d - b) / length];
    const w = detail ? 0.27 : 0.36;
    const [e, f] = [0.12, 0.12];
    const strip = turned([
      [a - x * e - y * w, b - y * e + x * w],
      [a - x * e + y * w, b - y * e - x * w],
      [c + x * f + y * w, d + y * f - x * w],
      [c + x * f - y * w, d + y * f + x * w],
    ]);
    const depth = 0.62 + (i % 5) * 0.045;
    if (!detail) {
      const flat = inside(strip, rect(0, width, low, top));
      if (flat) face(out, 'frame', at, flat, 0.2, white);
      return;
    }
    loft(
      out,
      'frame',
      [strip.map(([u, v]) => at(u, v, -0.05)), strip.map(([u, v]) => at(u, v, depth))],
      white,
    );
  });
}

function blocks(out, detail) {
  // Large block: a lower storey set back on the plaza side, the red skin above it.
  put(out, 'skin', east, gapEast, under, top, -half, half, red);
  put(
    out,
    'plinth',
    east + 0.05,
    gapEast - 0.05,
    foot,
    under + 0.05,
    -half + 7,
    half - 0.02,
    shade,
  );
  face(out, 'skin', northFace(east), rect(0, gapEast - east, terrace - 6, under), 0, red);
  put(out, 'skin', east, east + 0.4, foot, under + 0.05, -half + 6.6, half, red);
  put(out, 'skin', gapWest, west, foot, top, -half, half, red);
  for (const [a, b] of [
    [east, gapEast],
    [gapWest, west],
  ])
    put(out, 'roof', a + 0.35, b - 0.35, top - 0.1, top + 0.06, -half + 0.35, half - 0.35, deck);
  pattern(out, northFace(east), gapEast - east, terrace, northGlass, northBeams, detail);
  pattern(out, southFace(gapEast), gapEast - east, under, southGlass, southBeams, detail);
  pattern(out, northFace(gapWest), west - gapWest, terrace, westGlass, westBeams, detail);
  pattern(out, southFace(west), west - gapWest, 0, westGlass, westBeams, detail);
  pattern(out, eastFace(east), 2 * half, terrace, eastGlass, eastBeams, detail);
  const wide = (2 * half) / (west - gapWest);
  pattern(
    out,
    westFace(west),
    2 * half,
    0,
    westGlass.map((p) => p.map(([u, y]) => [u * wide, y])),
    westBeams.map(([a, b, c, d]) => [a * wide, b, c * wide, d]),
    detail,
  );
  // Colonnade on the plaza: round columns before a wall of plaster and glass.
  const wall = southFace(gapEast);
  const back = (u, y, d) => {
    const p = wall(u, y, d);
    return [p[0], p[1], p[2] + 7];
  };
  face(out, 'plinth', back, rect(0.2, 34, 0, under), 0.06, plaster);
  face(out, 'glass', back, rect(34, 82, 0, under), 0.06, pane);
  if (detail) {
    face(out, 'glass', back, rect(3, 31, 0.3, 2.6), 0.14, pane);
    face(out, 'frame', back, rect(0.2, 82, 2.7, 3.1), 0.14, white);
  }
  const sides = [4, 8, 12, 20][detail];
  for (let i = 0; i < 9; i++) {
    const x = gapEast - 0.9 - i * 10.05;
    tube(out, 'plinth', [x, foot, -half + 1], [x, under + 0.02, -half + 1], 0.62, concrete, sides);
  }
  // Plant rooms and mast.
  put(out, 'plinth', 47, 57, top, top + 2.3, -12, -4, plaster);
  put(out, 'plinth', 5, 15, top, top + 1.7, -17, -9, plaster);
  put(out, 'plinth', -13.5, -2, top, top + 3.2, 5, 14, plaster);
  put(out, 'skin', -59, -50, top, top + 2.7, 8, 20, red);
  if (detail) {
    face(
      out,
      'glass',
      (u, y, d) => [u, y, 14 + d],
      rect(-12.6, -3, top + 0.5, top + 2.6),
      0.06,
      shade,
    );
    const mast = [-6.5, 9.5];
    for (const [a, b] of [
      [-0.25, -0.15],
      [0.25, -0.15],
      [0, 0.28],
    ])
      tube(
        out,
        'frame',
        [mast[0] + a, top + 3.1, mast[1] + b],
        [mast[0] + a * 0.4, top + 11, mast[1] + b * 0.4],
        0.05,
        white,
        4,
      );
    if (detail > 1)
      for (let k = 0; k < 6; k++)
        put(
          out,
          'frame',
          mast[0] - 0.24,
          mast[0] + 0.24,
          top + 3.8 + k * 1.2,
          top + 3.9 + k * 1.2,
          mast[1] - 0.16,
          mast[1] + 0.2,
          white,
        );
  }
}

/** Glass hall between the blocks: end walls set back, a curved glass roof on white ribs. */
function atrium(out, detail) {
  const [a, b] = [gapEast - 0.05, gapWest + 0.05];
  const [north, south] = [12.25, -13.75];
  put(out, 'plinth', a, b, foot, terrace, south - 1, half + 0.9, concrete);
  put(out, 'glass', a, b, terrace, 32.4, south, north, pane);
  const n = [2, 4, 8, 12][detail];
  const crown = (i) => {
    const t = i / n;
    return [a + (b - a) * t, 32.3 + 2 * (1 - (2 * t - 1) ** 2)];
  };
  for (let i = 0; i < n; i++) {
    const [p, q] = [crown(i), crown(i + 1)];
    loft(
      out,
      'glass',
      [
        [
          [p[0], p[1], half - 1],
          [q[0], q[1], half - 1],
          [q[0], q[1], -half + 1],
          [p[0], p[1], -half + 1],
        ],
        [
          [p[0], p[1] + 0.16, half - 1],
          [q[0], q[1] + 0.16, half - 1],
          [q[0], q[1] + 0.16, -half + 1],
          [p[0], p[1] + 0.16, -half + 1],
        ],
      ],
      pane,
    );
    if (!detail) continue;
    const ribs = detail === 1 ? 4 : detail === 2 ? 8 : 14;
    for (let k = 0; k <= ribs; k++) {
      const z = -half + 1.2 + ((2 * half - 2.4) * k) / ribs;
      const ring = (dz) => [
        [p[0], p[1] - 0.3, z + dz],
        [q[0], q[1] - 0.3, z + dz],
        [q[0], q[1] + 0.24, z + dz],
        [p[0], p[1] + 0.24, z + dz],
      ];
      loft(out, 'frame', [ring(-0.1), ring(0.1)], white);
    }
  }
  if (!detail) return;
  // White rails, posts and the lettered panel over the doors on both glass walls.
  for (const at of [(u, y, d) => [a + u, y, north + d], (u, y, d) => [b - u, y, south - d]]) {
    const width = b - a;
    for (let y = 6.6; y < 32; y += 4.7)
      face(out, 'frame', at, rect(0, width, y, y + 0.36), 0.12, white);
    const posts = detail === 1 ? 2 : 5;
    for (let i = 1; i <= posts; i++) {
      const u = (width * i) / (posts + 1);
      face(out, 'frame', at, rect(u - 0.07, u + 0.07, terrace, 32.2), 0.08, white);
    }
    face(out, 'frame', at, rect(2.4, width - 2.4, 7.4, 10.8), 0.16, slabLine);
    face(out, 'glass', at, rect(1, width - 1, terrace, 5.4), 0.12, shade);
  }
}

/** Terrace along the avenue with its stair and railings. */
function approach(out, detail) {
  const [z0, z1] = [half, 28];
  put(out, 'plinth', -12, 17.5, foot, terrace, z0 - 0.02, z1, concrete);
  put(out, 'plinth', 17.45, 39, foot, terrace, z0 - 0.02, z1 - 0.6, concrete);
  put(out, 'plinth', 38.95, 58, foot, terrace, z0 - 0.02, z1, concrete);
  const steps = [2, 4, 8, 8][detail];
  for (let i = 0; i < steps; i++)
    put(
      out,
      'plinth',
      17.5,
      39,
      foot,
      terrace - ((i + 1) * terrace) / (steps + 1),
      z1 - 0.65,
      z1 - 0.6 + ((i + 1) * 3) / steps,
      deck,
    );
  // Low plinth under the small block and its doorway on the plaza.
  put(out, 'plinth', gapWest + 0.1, west - 0.1, foot, 0.5, -half - 0.5, -half + 0.1, concrete);
  if (detail < 2) return;
  for (const [x0, x1] of [
    [-11.8, 17.3],
    [39.2, 57.8],
  ]) {
    const n = Math.round((x1 - x0) / 2.4);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      tube(out, 'frame', [x, terrace, z1 - 0.2], [x, terrace + 1.1, z1 - 0.2], 0.035, white, 5);
    }
    put(
      out,
      'frame',
      x0 - 0.04,
      x1 + 0.04,
      terrace + 1.06,
      terrace + 1.13,
      z1 - 0.24,
      z1 - 0.16,
      white,
    );
    put(out, 'glass', x0, x1, terrace + 0.12, terrace + 0.95, z1 - 0.215, z1 - 0.185, slabLine);
  }
  for (const x of [18.2, 25, 31.6, 38.3]) {
    for (const [y, z] of [
      [terrace, z1 - 0.8],
      [0.3, z1 + 2.3],
    ])
      tube(out, 'frame', [x, y - 0.3, z], [x, y + 1, z], 0.035, white, 5);
    tube(out, 'frame', [x, terrace + 1, z1 - 0.8], [x, 1.3, z1 + 2.3], 0.035, white, 5);
  }
}

function library(out, detail) {
  blocks(out, detail);
  atrium(out, detail);
  approach(out, detail);
}

export const buildSkyline = (out) => library(out, 0);
export const buildDistrict = (out) => library(out, 1);
export const buildStreet = (out) => library(out, 2);
export const buildCloseup = (out) => library(out, 3);
