/** The 2025 cricket bowl, seated terraces, end pavilions and six light towers. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  brick: { graph: 'brick', slot: 'foundation', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.15 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0 },
  turf: { localRef: 'palette:#efffee', slot: 'wall', roughness: 0.95, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.37, metallic: 0.12 },
};

const tau = 2 * Math.PI;
const cream = [0.77, 0.78, 0.745];
const side = [0.63, 0.645, 0.617];
const brick = [0.58, 0.36, 0.29];
const turf = [0.126, 0.263, 0.083];
const apron = [0.63, 0.62, 0.51];
const moat = [0.25, 0.32, 0.306];
const pitch = [0.52, 0.433, 0.247];
const cage = [0.646, 0.692, 0.694];
const glaze = [0.216, 0.355, 0.394];
const screen = [0.157, 0.202, 0.225];
const standColors = [
  [0.26, 0.49, 0.365],
  [0.31, 0.54, 0.405],
  [0.28, 0.484, 0.385],
  [0.366, 0.55, 0.391],
];
const tint = (color, k) => color.map((v) => v * k);
// Mapped OpenStreetMap lighting-tower nodes and numbered gate pairs in the model frame, whose +Z
// follows the short edges of the mapped cricket square (way 1039582505).
const lights = [
  [-132.33, 2.237, 1.755],
  [-64.336, 115.527, 2.241],
  [70.24, 110.714, 3.112],
  [133.172, -1.333, 2.097],
  [-69.941, -110.177, 1.978],
  [67.571, -113.165, 2.639],
];
const gateLandings = [
  [-121.244, 42.451, 1.55],
  [-41.895, 122.991, 2.15],
  [-120.725, -42.554, 2.45],
  [-42.996, -123.739, 1.95],
  [42.449, -124.796, 2.51],
  [121.871, -49.017, 2.64],
  [123.83, 39.935, 1.54],
  [53.585, 116.402, 3.58],
].map(([x, z, grade]) => {
  const angle = Math.atan2(z, x);
  return { angle: angle > 0 ? angle - tau : angle, grade };
});

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

// East-west field semi-axis: mean distance to the inner edges of the mapped east and west grandstands
// along the transverse axis (88.0 m) less the 9 m moat and apron.
function bowlPoint(t, y, r) {
  return [(79 + r) * Math.cos(t), y, (75 + 1.11 * r) * Math.sin(t)];
}

function field(out, sides, tier) {
  const ring = Array.from({ length: sides }, (_, i) => bowlPoint((-i * tau) / sides, 0.08, 0));
  out.addConvexPolygon('turf', 'palette:#ffffff', ring, [0, 1, 0], ([x, , z]) => [x, z], turf);
  if (tier !== 'skyline') {
    for (let x = -69; x <= 61; x += 20) {
      const right = x + 9.85;
      const reach = (at) => 73.9 * Math.sqrt(1 - (at * at) / (78.5 * 78.5));
      panel(
        out,
        'turf',
        [
          [x, 0.084, -reach(x)],
          [x, 0.084, reach(x)],
          [right, 0.084, reach(right)],
          [right, 0.084, -reach(right)],
        ],
        tint(turf, 1.13),
      );
    }
  }
  const patches = tier === 'master' ? 5 : 3;
  for (let strip = 0; strip < patches; strip++) {
    const x = (strip - (patches - 1) / 2) * 3.38;
    box(
      out,
      'turf',
      [x - 1.62, 0.088, -10.06],
      [x + 1.62, 0.096, 10.06],
      tint(pitch, 0.88 + 0.048 * strip),
    );
  }
  for (const side of [-1, 1]) {
    box(out, 'turf', [-1.6, 0.097, side * 8.93 - 0.043], [1.6, 0.105, side * 8.93 + 0.043], cream);
  }
}

function grandstands(out, tier) {
  const master = tier === 'master';
  const skyline = tier === 'skyline';
  const sectors = master ? 104 : skyline ? 20 : 45;
  const rows = master ? 14 : skyline ? 3 : 7;
  const step = -tau / sectors;
  for (let i = 0; i < sectors; i++) {
    const a = i * step;
    const b = a + step;
    const mid = (a + b) / 2;
    const inPavilion = Math.abs(Math.sin(mid)) > 0.949;
    const aisle = !skyline && (i % 8 === 0 || i % 12 === 2);
    const face = (slot, y0, y1, r0, r1, color, from = a, to = b) =>
      panel(
        out,
        slot,
        [
          bowlPoint(from, y0, r0),
          bowlPoint(to, y0, r0),
          bowlPoint(to, y1, r1),
          bowlPoint(from, y1, r1),
        ],
        color,
      );
    face('stone', 0.09, 0.08, 3.1, 0, moat);
    face('stone', 0.5, 0.09, 9, 3.1, apron);
    const wall = tint(brick, 0.96 + (i % 5) * 0.018);
    const gate = master && gateLandings.find(({ angle }) => angle + 0.019 > b && angle - 0.019 < a);
    if (gate) {
      const from = Math.min(a, gate.angle + 0.019);
      const to = Math.max(b, gate.angle - 0.019);
      const lintel = gate.grade + 2.75;
      if (a - from > 0.00001) face('brick', -2.5, 8.5, 40.8, 40.8, wall, a, from);
      if (to - b > 0.00001) face('brick', -2.5, 8.5, 40.8, 40.8, wall, to, b);
      face('brick', -2.5, gate.grade, 40.8, 40.8, wall, from, to);
      face('brick', lintel, 8.5, 40.8, 40.8, wall, from, to);
      face('frame', gate.grade, lintel, 40.4, 40.4, screen, from, to);
    } else {
      face('brick', -2.5, 8.5, 40.8, 40.8, wall);
    }
    face('glass', 8.5, 12.6, 40.4, 40.4, tint(glaze, 0.66 + (i % 4) * 0.054));
    face('stone', 12.6, 15.5, 40.8, 40.6, cream);
    if (!skyline) {
      const c = a + step * 0.14;
      panel(
        out,
        'stone',
        [
          bowlPoint(a, 8.4, 40.82),
          bowlPoint(c, 8.4, 40.82),
          bowlPoint(c, 12.8, 40.8),
          bowlPoint(a, 12.8, 40.8),
        ],
        side,
      );
    }
    for (let row = 0; row < rows; row++) {
      const f0 = row / rows;
      const f1 = (row + 1) / rows;
      const r0 = 9 + (inPavilion ? 18 : 31.6) * f0;
      const r1 = 9 + (inPavilion ? 18 : 31.6) * f1;
      const y0 = 0.53 + (inPavilion ? 7.7 : 14.67) * f0;
      const y1 = 0.53 + (inPavilion ? 7.7 : 14.67) * f1;
      const shade =
        aisle || f0 >= 0.65
          ? tint(cream, 0.93 + (row % 3) * 0.035)
          : tint(standColors[Math.floor((i * 8) / sectors) % 4], 0.94 + (row % 3) * 0.048);
      const inner = (slot, lo, hi, p, q, color) =>
        panel(
          out,
          slot,
          [bowlPoint(b, lo, p), bowlPoint(a, lo, p), bowlPoint(a, hi, q), bowlPoint(b, hi, q)],
          color,
        );
      inner('stone', y0, y1, r0, r0, side);
      inner('stone', y1, y1, r0, r1, shade);
    }
  }
  field(out, sectors, tier);
}

function pavilion(out, sideSign, tier) {
  const detail = tier !== 'skyline';
  const main = sideSign === 1;
  // Centred on the mapped Main Pavilion (way 1530864410) and Far End media centre (way 1530881947).
  const center = main ? 2.56 : 0.21;
  const half = main ? 29.7 : 32.2;
  const front = main ? 100.2 : 107.4;
  const width = main ? 17.9 : 27.15;
  const top = main ? 20 : 21.2;
  const count = tier === 'master' ? 14 : detail ? 9 : 5;
  const levels = detail ? (main ? 4 : 3) : 1;
  const form = (x, y, depth) => [
    x + center + (x / half) * (depth / width) * (main ? 5.5 : 8.3),
    y,
    sideSign * (front + depth - (5.0 * x * x) / (half * half) + (main ? 0.037 * x : 0)),
  ];
  const face = (slot, x0, x1, y0, y1, dep, clr, reverse = sideSign === 1) => {
    const points = [form(x0, y0, dep), form(x1, y0, dep), form(x1, y1, dep), form(x0, y1, dep)];
    panel(out, slot, reverse ? points.reverse() : points, clr);
  };
  for (let i = 0; i < count; i++) {
    const x0 = -half + (2 * half * i) / count;
    const x1 = -half + (2 * half * (i + 1)) / count;
    face('brick', x0, x1, -2.5, 6.1, width, brick, !main);
    for (let level = 0; level < levels; level++) {
      const y = 6.1 + (level * (top - 6.1)) / levels;
      const dy = (top - 6.1) / levels;
      face('glass', x0, x1, y, y + dy, 0, tint(glaze, 0.9 + (i % 7) * 0.035));
      face('glass', x0, x1, y, y + dy, width, tint(glaze, 0.75 + (i % 5) * 0.05), !main);
      if (detail && i % 2 === 0) face('stone', x0, x0 + 0.4, y, y + dy, width + 0.13, cream, !main);
      if (detail) {
        face('frame', x0, x0 + 0.2, y, y + dy, -0.1, cage);
      }
      const projection = tier === 'master' ? -1.05 : -0.38;
      face('stone', x0, x1, y + dy - 0.48, y + dy, projection, cream);
      if (tier === 'master') {
        const ledge = [
          form(x0, y + dy, 0.02),
          form(x1, y + dy, 0.02),
          form(x1, y + dy, projection),
          form(x0, y + dy, projection),
        ];
        panel(out, 'stone', main ? ledge : ledge.reverse(), cream);
      }
      face('stone', x0, x1, y + dy - 0.4, y + dy, width + 0.22, cream, !main);
    }
    const roof = [
      form(x0, top + 0.14, -0.95),
      form(x1, top + 0.14, -0.95),
      form(x1, top + 0.14, width + 0.24),
      form(x0, top + 0.14, width + 0.24),
    ];
    panel(out, 'roof', sideSign === 1 ? roof.reverse() : roof, cream);
  }
  for (const x of [-half, half]) {
    const wall = [
      form(x, -2.5, 0),
      form(x, -2.5, width),
      form(x, top + 0.14, width),
      form(x, top + 0.14, 0),
    ];
    panel(out, 'stone', x * sideSign > 0 ? wall.reverse() : wall, side);
  }
}

function towers(out, tier) {
  const skyline = tier === 'skyline';
  const h = 49.5;
  for (const [x, z, base] of lights) {
    const radius = Math.sqrt(x * x + z * z);
    const e = x / radius;
    const s = z / radius;
    const at = (offset, y, inward) => [x - e * inward - s * offset, y, z - s * inward + e * offset];
    profile(
      out,
      [
        [base - 1.1, 1.04, 1.04, 'stone', side],
        [base + 0.45, 1.04, 1.04, 'stone', side],
        [base + 0.58, 0.68, 0.68, 'frame', cage],
        [h - 3.9, 0.32, 0.32, 'frame', cage],
      ],
      skyline ? 4 : 8,
      [x, z],
    );
    tube(out, 'frame', at(0, h - 4.15, 0), at(0, h + 0.55, 2.2), 0.25, cage, 4);
    if (skyline) {
      const board = [
        at(-3.0, h - 1.85, 2.05),
        at(3.0, h - 1.85, 2.05),
        at(3.0, h + 3.05, 2.65),
        at(-3.0, h + 3.05, 2.65),
      ];
      panel(out, 'frame', board, cage);
      panel(out, 'frame', board.reverse(), cream);
      continue;
    }
    for (let i = 0; i < 4; i++) {
      const y = h - 1.65 + i * 1.5;
      tube(out, 'frame', at(-3.05, y, 2.4), at(3.05, y, 2.4), 0.105, cage, 4);
      for (let j = 0; j < 5; j++) {
        const left = -2.85 + 1.2 * j;
        const lens = [
          at(left, y, 2.6),
          at(left + 0.75, y, 2.6),
          at(left + 0.75, y + 0.55, 2.6),
          at(left, y + 0.55, 2.6),
        ];
        panel(out, 'frame', lens.reverse(), cream);
      }
    }
    for (const atX of [-2.95, 0, 2.95]) {
      tube(out, 'frame', at(atX, h - 1.82, 2.34), at(atX, h + 3.18, 2.34), 0.085, cage, 4);
    }
  }
}

function scoreboards(out) {
  for (const sign of [-1, 1]) {
    const x = sign * 118;
    for (const z of [-5, 5]) {
      box(out, 'frame', [x - 0.19, 14.75, z - 0.17], [x + 0.19, 21.43, z + 0.17], cage);
    }
    box(out, 'glass', [x - 0.34, 17, -6.2], [x + 0.34, 21.67, 6.2], screen);
  }
}

function stadium(out, tier) {
  grandstands(out, tier);
  pavilion(out, 1, tier);
  pavilion(out, -1, tier);
  towers(out, tier);
  scoreboards(out);
}

export const buildMaster = outward((out) => stadium(out, 'master'));
export const buildDistrict = outward((out) => stadium(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => stadium(out, 'skyline'), { maxTriangles: 1000 });
