import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const ref = 'palette:#ffffff';
const peg = [0.762, 0.633, 0.455];
const crest = [0.814, 0.686, 0.497];
const impressed = [0.613, 0.527, 0.379];
const striped = [0.735, 0.618, 0.446];

const section = [
  [0.13, 0.03],
  [0.05, 0.22],
  [0.08, 0.52],
  [0.21, 0.77],
  [0.39, 0.91],
  [0.59, 0.9],
  [0.79, 0.8],
  [0.9, 0.65],
  [0.89, 0.41],
  [0.75, 0.14],
  [0.59, 0.04],
  [0.34, 0.0],
];
const skim = section.filter((_, i) => i % 2 === 0);

function plate(out, wall, x, height, shape, low, high, colors) {
  const y = 0.785;
  const face = ([u, v], d) => wall.point(x + u * 0.67, y + v * height, d);
  const shrunk = shape.map(([u, v]) => [(u - 0.49) * 0.88 + 0.49, (v - 0.52) * 0.925 + 0.52]);
  // Each raised silhouette has a sloped bevel and a clearly shaded face.
  for (let i = 0; i < shape.length; i++) {
    const j = (i + 1) % shape.length;
    const p = [
      face(shape[i], low),
      face(shape[j], low),
      face(shrunk[j], high),
      face(shrunk[i], high),
    ];
    const n = normalFor(...p);
    const inward = wall.normal.reduce((v, q, j) => v + q * n[j], 0) > 0;
    quad(out, 'relief', p, inward ? n : n.map((q) => -q), colors[0]);
  }
  out.addConvexPolygon(
    'relief',
    ref,
    shrunk.map((p) => face(p, high)),
    wall.normal,
    (p) => [p[0], p[1]],
    colors[1],
  );
  return (u, v, d) => face([u, v], d);
}

function reliefStroke(out, wall, point, curve, width, depth, color) {
  for (let i = 0; i < curve.length - 1; i++) {
    const [a, y] = curve[i],
      [b, z] = curve[i + 1];
    const h = Math.hypot(a - b, y - z);
    const du = ((z - y) * width) / h,
      dv = ((a - b) * width) / h;
    quad(
      out,
      'relief',
      [
        point(a + du, y + dv, depth),
        point(b + du, z + dv, depth),
        point(b - du, z - dv, depth),
        point(a - du, y - dv, depth),
      ],
      wall.normal,
      color,
    );
  }
}

function roundedMotif(out, wall, x, level, seed) {
  const height = 0.747 + 0.041 * Math.sin(seed * 0.747);
  const depth = 0.064 + 0.014 * Math.sin(seed * 0.315);
  const points = level === 3 ? section : skim;
  const shape = plate(out, wall, x, height, points, 0.015, depth, [peg, crest]);
  if (level === 1) return;
  const spiral =
    level === 3
      ? [
          [0.71, 0.36],
          [0.59, 0.3],
          [0.4, 0.31],
          [0.29, 0.4],
          [0.31, 0.52],
          [0.44, 0.57],
          [0.56, 0.54],
          [0.56, 0.46],
          [0.46, 0.42],
        ]
      : [
          [0.71, 0.36],
          [0.5, 0.31],
          [0.3, 0.49],
          [0.46, 0.57],
          [0.56, 0.46],
        ];
  reliefStroke(out, wall, shape, spiral, 0.018, depth + 0.019, impressed);
  for (const y of level === 3 ? [0.61, 0.71, 0.81] : [0.68, 0.8]) {
    const stroke = [
      [0.21, y - 0.018],
      [0.31, y + 0.027],
      [0.48, y + 0.04],
      [0.65, y + 0.016],
      [0.76, y - 0.019],
    ];
    const ridges = level === 2 ? [stroke[0], stroke[2], stroke[4]] : stroke;
    reliefStroke(out, wall, shape, ridges, 0.014, depth + 0.018, impressed);
    if (level === 3) {
      reliefStroke(
        out,
        wall,
        shape,
        stroke.map(([x, y]) => [x, y + 0.028]),
        0.01,
        depth + 0.017,
        crest,
      );
    }
  }
  if (level === 3) {
    const eye = Array.from({ length: 6 }, (_, i) => {
      const angle = (2 * Math.PI * i) / 6;
      return shape(0.64 + 0.037 * Math.cos(angle), 0.46 + 0.036 * Math.sin(angle), depth + 0.02);
    });
    out.addConvexPolygon('relief', ref, eye, wall.normal, (p) => [p[0], p[1]], impressed);
  }
}

export function buildMarineFrieze(out, wall, level) {
  const len = wall.length;
  const bands = [0, 4, 9, 15][level];
  if (level === 0) return;
  const y0 = 0.71,
    y1 = 1.65;
  const trim = (a, b, y, d, color) =>
    quad(
      out,
      'relief',
      [
        wall.point(a, y, d),
        wall.point(b, y, d),
        wall.point(b, y + 0.054, d),
        wall.point(a, y + 0.054, d),
      ],
      wall.normal,
      color,
    );
  for (const y of [y0, y1]) trim(0.08, len - 0.08, y, 0.039, crest);
  for (let i = 0; i < bands; i++) {
    const y = 1.72 + i * (1.52 / bands),
      span = len - 0.13;
    trim(0.065, span, y, 0.037, striped);
    if (level >= 2) {
      quad(
        out,
        'relief',
        [
          wall.point(0.065, y + 0.047, 0.038),
          wall.point(span, y + 0.047, 0.038),
          wall.point(span, y + 0.069, 0.008),
          wall.point(0.065, y + 0.069, 0.008),
        ],
        wall.normal,
        crest,
      );
    }
  }
  const pitch = level === 1 ? 1.61 : 0.765;
  for (let i = 0; i < Math.max(0, Math.floor((len - 0.2) / pitch)); i++) {
    const x = i * pitch + 0.17;
    roundedMotif(out, wall, x, level, i + wall.ordinal * 57);
  }
}
