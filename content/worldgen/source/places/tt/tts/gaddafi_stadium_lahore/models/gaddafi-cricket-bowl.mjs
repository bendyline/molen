/**
 * Gaddafi Stadium as it stands since the rebuilding of 2024-25: the open bowl with green and white
 * seats, the red-brick arcade under the stands, the Far End building with its row of canopies, the
 * new pavilion and six light towers.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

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
const brick = rgb('a5604a');
const turf = [0.126, 0.263, 0.083];
const apron = [0.63, 0.62, 0.51];
const moat = [0.25, 0.32, 0.306];
const pitch = [0.52, 0.433, 0.247];
const cage = [0.646, 0.692, 0.694];
const glaze = [0.216, 0.355, 0.394];
const screen = [0.157, 0.202, 0.225];
const standColors = [rgb('2f9259'), rgb('37995f'), rgb('2b8a53'), rgb('3a9c65')];
const seat = rgb('dcdcd2');
const fascia = rgb('9ba2a4');
const ribbon = rgb('4f9f86');
const boxes = rgb('c9b48c');
const canopy = rgb('dcd8c6');
const shop = rgb('3a3431');
const surround = rgb('b98268');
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

/** Part of a convex ring between two values of x. */
function between(ring, from, to) {
  const cut = (points, inside, at) =>
    points.flatMap((p, i) => {
      const q = points[(i + 1) % points.length];
      const kept = inside(p[0]) ? [p] : [];
      if (inside(p[0]) === inside(q[0])) return kept;
      const s = (at - p[0]) / (q[0] - p[0]);
      return [...kept, [at, p[1], p[2] + s * (q[2] - p[2])]];
    });
  return cut(
    cut(ring, (x) => x > from, from),
    (x) => x < to,
    to,
  );
}

function field(out, sides, tier) {
  const ring = Array.from({ length: sides }, (_, i) => bowlPoint((-i * tau) / sides, 0.1, 0));
  // The mown strips lie side by side in one plane, so that no strip covers another.
  const strips =
    tier === 'skyline'
      ? [ring]
      : Array.from({ length: 16 }, (_, i) => between(ring, i * 10 - 80.3, i * 10 - 70.3));
  for (const [i, strip] of strips.entries()) {
    out.addConvexPolygon(
      'turf',
      'palette:#ffffff',
      strip,
      [0, 1, 0],
      ([x, , z]) => [x, z],
      i % 2 ? tint(turf, 1.13) : turf,
    );
  }
  const patches = tier === 'master' ? 5 : 1;
  const width = 16.8 / patches;
  for (let strip = 0; strip < patches; strip++) {
    const x = (strip - (patches - 1) / 2) * width;
    box(
      out,
      'turf',
      [x - width / 2 + 0.07, 0.11, -10.06],
      [x + width / 2 - 0.07, 0.15, 10.06],
      tint(pitch, patches === 1 ? 0.98 : 0.88 + 0.048 * strip),
    );
  }
  for (const side of [-1, 1]) {
    box(out, 'turf', [-1.6, 0.16, side * 8.93 - 0.043], [1.6, 0.19, side * 8.93 + 0.043], cream);
  }
}

/** One bay of the brick arcade: a dark shop front in a round arch with a paler brick surround. */
function arch(out, t, fine) {
  const steps = fine ? 6 : 2;
  const half = 1.95;
  const spring = 5.5;
  const at = (u, y, d) => bowlPoint(t - u / 119, y, 40.8 + d);
  const curve = (size, d) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const angle = (Math.PI * i) / steps;
      return at(size * Math.cos(angle), spring + size * Math.sin(angle), d);
    });
  const inner = curve(half, 0.14);
  fan(out, 'glass', [at(-half, 0.4, 0.05), at(half, 0.4, 0.05), ...curve(half, 0.05)], shop);
  if (!fine) return;
  const outer = curve(half + 0.5, 0.14);
  const foot = (u) => at(u, 0.4, 0.14);
  panel(out, 'brick', [foot(half), foot(half + 0.5), outer[0], inner[0]], surround);
  panel(out, 'brick', [foot(-half - 0.5), foot(-half), inner[steps], outer[steps]], surround);
  for (let i = 0; i < steps; i++)
    panel(out, 'brick', [inner[i], outer[i], outer[i + 1], inner[i + 1]], surround);
}

function grandstands(out, tier) {
  const master = tier === 'master';
  const skyline = tier === 'skyline';
  const sectors = master ? 96 : skyline ? 20 : 42;
  const rows = master ? 12 : skyline ? 3 : 7;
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
      // The screen and the glass reach behind the wall, so that no slit opens beside them.
      face('frame', gate.grade - 0.4, lintel + 0.4, 40.4, 40.4, screen, from + 0.004, to - 0.004);
    } else {
      face('brick', -2.5, 8.5, 40.8, 40.8, wall);
      if (!skyline && !(Math.sin(mid) < 0 && Math.abs(Math.cos(mid)) < 0.33)) arch(out, mid, master);
    }
    face('glass', 8.1, 13.1, 40.4, 40.4, tint(glaze, 0.66 + (i % 4) * 0.054));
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
        aisle || (f0 >= 0.6 && !(inPavilion && Math.sin(mid) < 0))
          ? tint(aisle ? side : seat, 0.93 + (row % 3) * 0.035)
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
  const width = main ? 16.8 : 27.15;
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
    if (!main && detail) farEnd(face, out, form, x0, x1, i, count, top, width);
    for (let level = 0; level < (main || !detail ? levels : 0); level++) {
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
    panel(out, main ? 'stone' : 'brick', x * sideSign > 0 ? wall.reverse() : wall, main ? side : brick);
  }
  if (main || !detail) return;
  // Ten shallow canopies in a row over the terrace, between eleven flag masts.
  const bays = 10;
  const at = (k) => -half + (2 * half * k) / bays;
  const arcs = tier === 'master' ? 6 : 2;
  for (let k = 0; k < bays; k++) {
    const hump = (i, depth) => {
      const t = (Math.PI * i) / arcs;
      const middle = (at(k) + at(k + 1)) / 2;
      return form(middle - Math.cos(t) * (half / bays) * 0.94, top + 0.16 + 1.75 * Math.sin(t), depth);
    };
    for (let i = 0; i < arcs; i++)
      panel(out, 'roof', [hump(i, -1.5), hump(i + 1, -1.5), hump(i + 1, 4), hump(i, 4)], tint(canopy, 0.9 + 0.1 * Math.sin((Math.PI * (i + 0.5)) / arcs)));
    if (tier === 'master') fan(out, 'roof', Array.from({ length: arcs + 1 }, (_, i) => hump(i, -1.44)), tint(canopy, 0.8));
  }
  if (tier !== 'master') return;
  for (let k = 0; k <= bays; k++) {
    const x = at(k);
    tube(out, 'frame', form(x, top, -0.9), form(x, top + 6, -0.9), 0.08, cream, 4);
    for (const lean of [-0.7, 0.7]) tube(out, 'frame', form(x + lean, top, 0.6), form(x, top + 4, -0.9), 0.06, cream, 3);
  }
}

/** One bay of the Far End building toward the field: two open terraces of white seats over a dark screen. */
function farEnd(face, out, form, x0, x1, i, count, top, width) {
  const slope = (y0, d0, y1, d1, slot, color) =>
    panel(out, slot, [form(x0, y0, d0), form(x1, y0, d0), form(x1, y1, d1), form(x0, y1, d1)], color);
  const middle = i >= count / 3 && i < (2 * count) / 3;
  const shade = 0.94 + (i % 3) * 0.04;
  slope(6.1, -0.6, 7.6, -0.6, 'frame', screen);
  slope(7.6, -0.6, 9.1, 1.6, 'stone', middle ? tint(glaze, 0.8) : tint(seat, shade));
  slope(9.1, 1.6, 12.8, 1.6, middle ? 'glass' : 'stone', middle ? tint(glaze, 0.6 + (i % 4) * 0.1) : tint(boxes, shade));
  slope(12.8, 1.6, 12.8, -1.05, 'stone', tint(side, 0.7));
  slope(12.8, -1.05, 14.3, -1.05, 'frame', ribbon);
  slope(14.3, -1.05, 15.9, 1.2, 'stone', tint(seat, shade));
  slope(15.9, 1.2, 18.8, 1.2, 'glass', tint(glaze, 0.55 + (i % 5) * 0.09));
  slope(18.8, 1.2, 18.8, -1.5, 'stone', tint(side, 0.6));
  slope(18.8, -1.5, top + 0.14, -1.5, 'frame', fascia);
  slope(top + 0.14, -1.5, top + 0.14, -0.95, 'roof', cream);
  if (i % 2 === 0) for (const [y0, y1, d] of [[9.1, 12.8, 1.45], [15.9, 18.8, 1.05]])
    panel(out, 'frame', [form(x0, y0, d), form(x0 + 0.35, y0, d), form(x0 + 0.35, y1, d), form(x0, y1, d)], fascia);
  // Outer side: the brick wall goes up two floors between glazed strips.
  for (const [y0, y1, slot, color] of [[6.1, 9.4, 'glass', tint(glaze, 0.75 + (i % 5) * 0.05)], [9.4, 11.4, 'brick', brick], [11.4, 14.6, 'glass', tint(glaze, 0.7 + (i % 4) * 0.06)], [14.6, 16.6, 'brick', brick], [16.6, 19.4, 'glass', tint(glaze, 0.75 + (i % 3) * 0.07)], [19.4, top + 0.14, 'frame', fascia]])
    face(slot, x0, x1, y0, y1, width, color, true);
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
