/**
 * Auditorio Metropolitano: a tall curtain of black and dark blue glass that runs in an S from the
 * tail in the west round the front, printed with a white pattern on its right half, over a recessed
 * glazed foyer. Local +Z is the front. Measures: reference-rights/open-review.md.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { eastWing, front, northWing, rear } from './retained-plan.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.87 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.24, roughness: 0.6 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.87 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark printed glass',
    metallic: 0.2,
    roughness: 0.3,
  },
  print: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'White print and letters',
    roughness: 0.6,
  },
};
const panes = ['2b3b4d', '34485f', '42596f', '4c6479', '303f50', '5c6b75', '263341', '3a5066'].map(rgb);
const stripes = ['31455c', '3b526b', '2a394b', '455d75', '35495f'].map(rgb);
const black = rgb('20292f');
const soot = rgb('1c2e40');
const foyer = ['4b5b65', '596a74', '3e4d57', '64757e'].map(rgb);
const fin = rgb('8ba0ab');
const joint = rgb('56687a');
const fixing = rgb('9fb0bd');
const white = rgb('e6eaec');
const mark = rgb('c3ccd2');
const coping = rgb('20262b');
const rearDark = rgb('3b4248');
const rearSeam = rgb('525a60');
const pale = rgb('c4c2b7');
const paleJoint = rgb('a5a39a');
const stone = rgb('a9a79f');
const paving = rgb('b8b5ac');
const deck = rgb('85888a');
const window = rgb('2b363e');

const low = -1.614;
const floor = 0.32;
const roofline = 30.3;
const wing = 14;
const top = 32.5;
const glassTop = 31.8;
const rows = 18;
const row = 27.5 / rows;
const recess = 1.28;
const columns = 60;
// Seen from the front the glass right of this column comes down lower and is held at points.
const middle = 35;
const lastRow = (i) => (i < middle ? rows : 16);
const height = (j) => glassTop - j * row;

const mix = (a, b, f) => a + (b - a) * f;
const minus = (a, b) => a.map((v, i) => v - b[i]);
const blend = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const flatUv = [
  [0, 0],
  [1, 0],
  [1, 1],
];
/** A flat convex polygon, turned so that it looks along `toward`. */
function face(out, slot, points, tint, toward) {
  let area = [0, 0, 0];
  for (let i = 1; i < points.length - 1; i++) {
    const n = cross(minus(points[i], points[0]), minus(points[i + 1], points[0]));
    area = area.map((c, axis) => c + n[axis]);
  }
  const p = dot(area, toward) < 0 ? [...points].reverse() : points;
  for (let i = 1; i < p.length - 1; i++) {
    const t = [p[0], p[i], p[i + 1]];
    const n = cross(minus(t[1], t[0]), minus(t[2], t[0]));
    if (dot(n, n) < 1e-8) continue;
    out.addTriangle(slot, 'palette:#ffffff', t, normalFor(...t), flatUv, tint);
  }
}
const up = [0, 1, 0];
const down = [0, -1, 0];

/** Outward side of a wall that runs from a to b with the building on its right hand. */
const outwardOf = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
};
/** A wall plane: point at share `f` of the way from a to b, height y, d in front of it. */
function plane(a, b) {
  const [nx, nz] = outwardOf(a, b);
  return {
    length: Math.hypot(b[0] - a[0], b[1] - a[1]),
    outward: [nx, 0, nz],
    at: (f, y, d = 0) => [mix(a[0], b[0], f) + nx * d, y, mix(a[1], b[1], f) + nz * d],
  };
}
function panel(out, slot, wall, f0, f1, y0, y1, d, tint) {
  face(out, slot, [wall.at(f0, y0, d), wall.at(f1, y0, d), wall.at(f1, y1, d), wall.at(f0, y1, d)], tint, wall.outward);
}

// The mapped corners of the front as control points of a smooth line, cut into even columns. The
// photograph shows a softer bend than the mapped corners do.
const line = (() => {
  const reflect = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]];
  const p = [reflect(front[0], front[1]), ...front, reflect(front.at(-1), front.at(-2))];
  const dense = [front[0]];
  for (let i = 1; i < p.length - 2; i++)
    for (let n = 1; n <= 24; n++) {
      const t = n / 24;
      const weights = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, 3 * (1 - t) ** 3 - 6 * (1 - t) ** 2 + 4, t ** 3];
      dense.push([0, 1].map((k) => weights.reduce((sum, w, q) => sum + (w / 6) * p[i - 1 + q][k], 0)));
    }
  const run = [0];
  for (let i = 1; i < dense.length; i++)
    run.push(run[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const total = run.at(-1);
  return Array.from({ length: columns + 1 }, (_, c) => {
    const s = (c / columns) * total;
    let i = 1;
    while (i < dense.length - 1 && run[i] < s) i++;
    return blend(dense[i - 1], dense[i], (s - run[i - 1]) / (run[i] - run[i - 1]));
  });
})();
const lineLength = line.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);
/** The line moved outward by `d` (inward when negative). */
const beside = (d) =>
  line.map((p, i) => {
    if (i === columns) {
      const [ax, az] = [rear[0][0] - p[0], rear[0][1] - p[1]];
      const l = Math.hypot(ax, az);
      return [p[0] - (ax / l) * d, p[1] - (az / l) * d];
    }
    const [nx, nz] = outwardOf(line[Math.max(0, i - 1)], line[i + 1]);
    return [p[0] + nx * d, p[1] + nz * d];
  });
const inner = beside(-recess);
const rim = beside(0.35);

const hash = (i, j) => {
  let n = (Math.imul(i + 11, 374761393) + Math.imul(j + 5, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
/** Three fields carry the white print; between them stand dark strips. */
const printed = (i) => (i >= 27 && i <= 30) || (i >= 20 && i <= 24) || (i >= 12 && i <= 18);
const printTop = height(4);
const printBottom = height(rows);
/** Size of the printed marks: large at the top of a field, small at its foot. */
const markSize = (y) => mix(0.35, 0.78, (y - printBottom) / (printTop - printBottom));
const paneTint = (i, j) => {
  if (i === middle || i === 19) return soot;
  if (i >= middle && j >= 14) return black;
  if (i < middle && j >= 16) return black;
  if (i >= 51) return stripes[Math.floor(hash(i, 0) * stripes.length)];
  const pane = panes[Math.floor(hash(i, j) * panes.length)];
  return printed(i) && j >= 4 ? blend(pane, black, 0.45) : pane;
};
/** Mean tint of a block of panes; from afar the print is part of it. */
function blockTint(i0, i1, j0, j1, withPrint) {
  let sum = [0, 0, 0];
  for (let i = i0; i < i1; i++)
    for (let j = j0; j < j1; j++) {
      const share = withPrint && printed(i) && j >= 4 ? 0.41 * markSize(height(j + 0.5)) ** 2 : 0;
      sum = sum.map((v, k) => v + mix(paneTint(i, j)[k], mark[k], share));
    }
  return sum.map((v) => v / ((i1 - i0) * (j1 - j0)));
}

function curtain(out, tier) {
  const step = [4, 2, 1, 1][tier];
  const cuts = [
    [0, 4, 9, 14, 18],
    [0, 2, 4, 7, 10, 12, 14, 16, 18],
  ][tier] ?? Array.from({ length: rows + 1 }, (_, j) => j);
  for (let i = 0; i < columns; i += step) {
    const wall = plane(line[i], line[i + step]);
    const last = lastRow(i + step - 1);
    const steps = cuts.filter((j) => j < last).concat(last);
    for (let k = 1; k < steps.length; k++) {
      const [from, to] = [steps[k - 1], steps[k]];
      panel(out, 'glass', wall, 0, 1, height(to), height(from), 0, blockTint(i, i + step, from, to, tier < 2));
    }
    // Underside, foyer behind it and the low step in front.
    const foot = height(last);
    const [a, b, c, d] = [line[i], line[i + step], inner[i + step], inner[i]];
    face(out, 'metal', [a, b, c, d].map(([x, z]) => [x, foot, z]), black, down);
    face(out, 'concrete', [a, b, c, d].map(([x, z]) => [x, floor, z]), paving, up);
    panel(out, 'concrete', wall, 0, 1, low, floor, 0, stone);
    const back = plane(i ? inner[i] : rear.at(-1), inner[i + step]);
    const clear = i + step > middle;
    const tint = clear ? foyer[Math.floor(hash(i, 40) * foyer.length)] : black;
    panel(out, 'glass', back, 0, 1, floor, foot, 0, tint);
    if (tier > 1) foyerParts(out, tier, back, i, clear, foot);
    // Dark edge on top of the glass, its cover and the back that shows above the roof.
    const [p, q] = [rim[i], rim[i + step]];
    const edge = plane(p, q);
    panel(out, 'metal', edge, 0, 1, glassTop, top, 0, coping);
    face(out, 'metal', [p, q, b, a].map(([x, z]) => [x, glassTop, z]), coping, down);
    face(out, 'metal', [p, q, c, d].map(([x, z]) => [x, top, z]), coping, up);
    face(
      out,
      'metal',
      [back.at(0, roofline), back.at(1, roofline), back.at(1, top), back.at(0, top)],
      coping,
      back.outward.map((v) => -v),
    );
    if (tier > 1) joints(out, wall, i, last);
  }
  // Where the glass of the right half comes down lower.
  const foot = height(rows);
  const change = Math.floor(middle / step) * step;
  const cheek = plane(line[change], inner[change]);
  panel(out, 'metal', cheek, 0, 1, foot, height(16), 0, black);
  // Free end in the east with the back of the glass, and the end of the glass in the west.
  const end = plane(inner[0], line[0]);
  panel(out, 'metal', end, 0, 1, foot, top, 0, coping);
  const hidden = plane(rear.at(-1), inner[0]);
  panel(out, 'metal', hidden, 0, 1, foot, top, 0, coping);
  const tail = plane(line[columns], inner[columns]);
  panel(out, 'metal', tail, 0, 1, height(16), top, 0, coping);
  for (const edge of [end, hidden, tail]) panel(out, 'concrete', edge, 0, 1, low, floor, 0, stone);
}

function joints(out, wall, i, last) {
  const share = 1 / wall.length;
  for (let j = 1; j <= last; j++) {
    if (i >= 51 && j % 4 && j < 14) continue;
    const y = height(j);
    if (j < last) panel(out, 'metal', wall, 0, 1, y - 0.035, y + 0.035, 0.035, j >= 14 && i >= middle ? soot : joint);
    if (i < middle + 5 && (i < middle || j >= 14))
      panel(out, 'print', wall, 0, 0.24 * share, y - 0.12, y + 0.12, 0.11, fixing);
  }
  panel(out, 'metal', wall, 0, 0.09 * share, height(last), glassTop, 0.07, joint);
}

function foyerParts(out, tier, back, i, clear, foot) {
  const share = 1 / back.length;
  const post = clear ? fin : rgb('2f3941');
  panel(out, 'metal', back, 0, 0.12 * share, floor, foot, 0.32, post);
  if (tier > 2)
    for (const f of [0, 0.12 * share])
      face(
        out,
        'metal',
        [back.at(f, floor, 0), back.at(f, floor, 0.32), back.at(f, foot, 0.32), back.at(f, foot, 0)],
        post,
        minus(back.at(f ? 1 : 0, 0), back.at(f ? 0 : 1, 0)),
      );
  panel(out, 'metal', back, 0.12 * share, 1, 2.95, 3.07, 0.05, post);
  if (!clear || i % 3 === 0) return;
  // A pair of doors in two of three bays.
  for (const f of [0.18, 0.5, 0.82]) panel(out, 'metal', back, f - 0.03 * share, f + 0.03 * share, floor, 2.95, 0.05, post);
  if (tier > 2)
    for (const f of [0.46, 0.54]) panel(out, 'print', back, f - 0.02 * share, f + 0.02 * share, 1.1, 1.75, 0.12, white);
}

/** White print: diamonds in staggered rows. */
function print(out) {
  for (let i = 0; i < columns; i++) {
    if (!printed(i)) continue;
    const wall = plane(line[i], line[i + 1]);
    const lines = (rows - 4) * 2;
    for (let j = 0; j < lines; j++) {
      const y = printTop - (j + 0.5) * (row / 2);
      const k = markSize(y);
      for (let n = 0; n < 3; n++) {
        const f = (n + (j % 2 ? 0.27 : 0.73)) / 3;
        const [w, h] = [(0.5 * k) / wall.length, 0.33 * k];
        face(
          out,
          'print',
          [wall.at(f - w, y, 0.055), wall.at(f, y - h, 0.055), wall.at(f + w, y, 0.055), wall.at(f, y + h, 0.055)],
          mark,
          wall.outward,
        );
      }
    }
  }
}

// Bold letters, one unit high: convex pieces, and strokes along their middle line.
const box = (x0, x1, y0, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
const arc = (cx, cy, rx, ry, from, to, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (mix(from, to, i / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
const mirrored = (points, width) => points.map(([x, y]) => [width - x, y]);
const leg = [
  [0, 0],
  [0.25, 0],
  [0.45, 0.64],
  [0.45, 1],
  [0.33, 1],
];
const slant = [
  [0.22, 0.6],
  [0.55, 0.08],
  [0.55, 0.46],
  [0.22, 1],
];
const bowl = [[0.22, 0.89], [0.4, 0.89], ...arc(0.4, 0.66, 0.21, 0.23, 60, -60, 4), [0.4, 0.43], [0.22, 0.43]];
const glyphs = {
  A: {
    width: 0.9,
    pieces: [
      leg,
      mirrored(leg, 0.9),
      [
        [0.306, 0.18],
        [0.594, 0.18],
        [0.538, 0.36],
        [0.362, 0.36],
      ],
    ],
  },
  E: { width: 0.6, pieces: [box(0, 0.22, 0, 1), box(0.22, 0.6, 0, 0.2), box(0.22, 0.56, 0.4, 0.6), box(0.22, 0.6, 0.8, 1)] },
  I: { width: 0.22, pieces: [box(0, 0.22, 0, 1)] },
  L: { width: 0.58, pieces: [box(0, 0.22, 0, 1), box(0.22, 0.58, 0, 0.2)] },
  M: { width: 1.1, pieces: [box(0, 0.22, 0, 1), box(0.88, 1.1, 0, 1), slant, mirrored(slant, 1.1)] },
  N: {
    width: 0.88,
    pieces: [
      box(0, 0.22, 0, 1),
      box(0.66, 0.88, 0, 1),
      [
        [0.22, 0.62],
        [0.66, 0],
        [0.66, 0.38],
        [0.22, 1],
      ],
    ],
  },
  O: { width: 1.04, stroke: 0.22, ring: [0.52, 0.5, 0.41, 0.4] },
  P: { width: 0.72, stroke: 0.22, pieces: [box(0, 0.22, 0, 1)], path: bowl },
  R: {
    width: 0.76,
    stroke: 0.22,
    pieces: [
      box(0, 0.22, 0, 1),
      [
        [0.48, 0],
        [0.76, 0],
        [0.52, 0.31],
        [0.25, 0.31],
      ],
    ],
    path: bowl,
  },
  T: { width: 0.72, pieces: [box(0, 0.72, 0.79, 1), box(0.25, 0.47, 0, 0.79)] },
  d: { width: 0.72, stroke: 0.18, pieces: [box(0.54, 0.72, 0, 1)], path: [[0.54, 0.55], ...arc(0.33, 0.33, 0.23, 0.24, 70, 290, 7), [0.54, 0.11]] },
  i: { width: 0.2, pieces: [box(0, 0.2, 0, 0.66), box(0, 0.2, 0.78, 0.98)] },
  o: { width: 0.66, stroke: 0.18, ring: [0.33, 0.33, 0.24, 0.24] },
  r: {
    width: 0.46,
    pieces: [
      box(0, 0.19, 0, 0.66),
      [
        [0.19, 0.38],
        [0.46, 0.48],
        [0.46, 0.67],
        [0.19, 0.58],
      ],
    ],
  },
  t: { width: 0.48, pieces: [box(0.14, 0.33, 0, 0.9), box(0, 0.14, 0.48, 0.66), box(0.33, 0.48, 0.48, 0.66)] },
  u: { width: 0.64, stroke: 0.19, path: [[0.095, 0.66], [0.095, 0.32], ...arc(0.32, 0.32, 0.225, 0.225, 200, 340, 5), [0.545, 0.32], [0.545, 0.66]] },
};
/** Quads along a stroke with mitered joints. */
function strokeQuads(points, half, closed) {
  const n = points.length;
  const sides = points.map((p, i) => {
    const a = points[closed ? (i + n - 1) % n : Math.max(0, i - 1)];
    const b = points[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const before = closed || i ? [p[0] - a[0], p[1] - a[1]] : [b[0] - p[0], b[1] - p[1]];
    const after = closed || i < n - 1 ? [b[0] - p[0], b[1] - p[1]] : before;
    const normals = [before, after].map(([x, y]) => {
      const l = Math.hypot(x, y);
      return [-y / l, x / l];
    });
    const sum = [normals[0][0] + normals[1][0], normals[0][1] + normals[1][1]];
    const scale = (2 / (sum[0] ** 2 + sum[1] ** 2)) * half;
    return [
      [p[0] + sum[0] * scale, p[1] + sum[1] * scale],
      [p[0] - sum[0] * scale, p[1] - sum[1] * scale],
    ];
  });
  return Array.from({ length: closed ? n : n - 1 }, (_, i) => {
    const b = sides[(i + 1) % n];
    return [sides[i][0], b[0], b[1], sides[i][1]];
  });
}
function shapes({ stroke = 0, pieces = [], path, ring }, round) {
  const all = pieces.map((points) => ({ points, open: [] }));
  // Only the long sides of a stroke are drawn in depth.
  if (path) for (const points of strokeQuads(path, stroke / 2, false)) all.push({ points, open: [1, 3] });
  if (ring)
    for (const points of strokeQuads(arc(...ring, 0, 360, round).slice(1), stroke / 2, true))
      all.push({ points, open: [1, 3] });
  return all;
}
/** A word on the glass, from `start` metres along the front toward its free end. */
function word(out, tier, text, start, length, y, size) {
  const gap = 0.1;
  const natural = [...text].reduce((s, name) => s + glyphs[name].width + gap, -gap);
  const wide = length / natural;
  const column = lineLength / columns;
  let x = 0;
  for (const name of text) {
    const glyph = glyphs[name];
    const s = (start - (x + glyph.width / 2) * wide) / column;
    const i = Math.floor(s);
    const wall = plane(line[i], line[i + 1]);
    const put = ([a, b], d) => wall.at(s - i - ((a - glyph.width / 2) * wide) / wall.length, y + b * size, d);
    for (const { points, open } of shapes(glyph, tier > 1 ? 14 : 8)) {
      face(out, 'print', points.map((p) => put(p, 0.36)), white, wall.outward);
      if (tier < 3) continue;
      const center = points.reduce((sum, p) => sum.map((v, k) => v + p[k] / points.length), [0, 0]);
      points.forEach((a, k) => {
        if (open.includes(k)) return;
        const b = points[(k + 1) % points.length];
        face(
          out,
          'print',
          [put(a, 0.16), put(b, 0.16), put(b, 0.36), put(a, 0.36)],
          white.map((v) => v * 0.7),
          minus(put([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0), put(center, 0)),
        );
      });
    }
    x += glyph.width + gap;
  }
}

/** A flat roof over a ring that runs the same way round as the mapped corners, cut ear by ear. */
function flat(out, slot, ring, y, tint) {
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const left = [...ring];
  while (left.length > 2) {
    const n = left.length;
    const ear = left.findIndex((b, i) => {
      const [a, c] = [left[(i + n - 1) % n], left[(i + 1) % n]];
      if (turn(a, b, c) <= 1e-6) return false;
      return !left.some(
        (p) => p !== a && p !== b && p !== c && turn(a, b, p) >= 0 && turn(b, c, p) >= 0 && turn(c, a, p) >= 0,
      );
    });
    if (ear < 0) throw new Error(`Roof at ${y} m: no ear left among ${n} corners`);
    const corners = [left[(ear + n - 1) % n], left[ear], left[(ear + 1) % n]];
    face(out, slot, corners.map(([x, z]) => [x, y, z]), tint, up);
    left.splice(ear, 1);
  }
}

/** Everything behind the glass: hall, tail and the two lower wings. Mostly estimated. */
function body(out, tier) {
  const step = [4, 2, 1, 1][tier];
  const ring = [];
  for (let i = step; i <= columns; i += step) ring.push(inner[i]);
  flat(out, 'membrane', [...ring, ...rear], roofline, deck);
  const corners = [inner[columns], ...rear];
  for (let i = 1; i < corners.length; i++) {
    const wall = plane(corners[i - 1], corners[i]);
    // The wings stand against two of these walls.
    const above = i === 11 || i === 12;
    const tail = i <= 4;
    if (!above) panel(out, 'concrete', wall, 0, 1, low, 0.5, 0, stone);
    if (!above) panel(out, tail ? 'metal' : 'plaster', wall, 0, 1, 0.5, wing, 0, tail ? rearDark : pale);
    panel(out, 'metal', wall, 0, 1, wing, roofline, 0, rearDark);
    if (!tier) continue;
    panel(out, 'metal', wall, 0, 1, roofline - 0.55, roofline + 0.1, 0.08, coping);
    if (tier < 2 || wall.length < 5) continue;
    const parts = Math.max(1, Math.round(wall.length / 3.2));
    for (let k = 1; k < parts; k++) {
      const [f, w] = [k / parts, 0.035 / wall.length];
      panel(out, 'metal', wall, f - w, f + w, tail ? 0.5 : wing, roofline - 0.55, 0.04, rearSeam);
      if (!above && !tail && k % 2 === 0) panel(out, 'plaster', wall, f - w, f + w, 0.5, wing - 0.3, 0.035, paleJoint);
    }
    panel(out, 'metal', wall, 0, 1, 22, 22.08, 0.05, rearSeam);
    if (!above) panel(out, 'metal', wall, 0, 1, wing - 0.3, wing, 0.07, coping);
  }
  for (const [name, corners] of [
    ['north', northWing],
    ['east', eastWing],
  ]) {
    flat(out, 'membrane', corners, wing, deck.map((v) => v * 1.15));
    for (let i = 1; i < corners.length; i++) {
      const wall = plane(corners[i - 1], corners[i]);
      panel(out, 'concrete', wall, 0, 1, low, 0.5, 0, stone);
      panel(out, 'plaster', wall, 0, 1, 0.5, wing, 0, pale);
      if (!tier) continue;
      panel(out, 'metal', wall, 0, 1, wing - 0.5, wing + 0.1, 0.08, coping);
      if (wall.length < 8) continue;
      const side = 1.2 / wall.length;
      for (const y of [4.9, 8.4, 11.3]) {
        panel(out, 'glass', wall, side, 1 - side, y, y + 1.3, 0.05, window);
        if (tier < 2) continue;
        const parts = Math.round(wall.length / 2.4);
        for (let k = 1; k < parts; k++) {
          const f = mix(side, 1 - side, k / parts);
          panel(out, 'plaster', wall, f - 0.12 / wall.length, f + 0.12 / wall.length, y, y + 1.3, 0.09, pale);
        }
      }
      if (tier < 2) continue;
      const doors = name === 'north' && i === 3 ? [0.3, 0.7] : [0.5];
      const half = (name === 'north' && i === 3 ? 2.1 : 1) / wall.length;
      for (const f of doors) panel(out, 'metal', wall, f - half, f + half, 0.5, half * wall.length > 2 ? 4.3 : 2.8, 0.05, rearDark);
    }
  }
}

function build(out, tier) {
  curtain(out, tier);
  body(out, tier);
  if (tier > 1) print(out);
  if (tier) {
    word(out, tier, 'Auditorio', 156.7, 7.8, 25.25, 1.4);
    word(out, tier, 'METROPOLITANO', 154.1, 18.1, 23.1, 1.9);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
