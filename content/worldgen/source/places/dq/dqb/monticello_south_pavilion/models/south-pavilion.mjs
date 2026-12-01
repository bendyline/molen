import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.83 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.67 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
};

const colors = {
  brick: rgb('a26950'),
  chimney: rgb('a66a50'),
  roof: rgb('d3d2ca'),
  roofEdge: rgb('b2b4af'),
  ivory: rgb('eee5cd'),
  reveal: rgb('84614d'),
  shutter: rgb('526655'),
  shutterShade: rgb('394b3e'),
  glass: rgb('58605d'),
  door: rgb('4b574a'),
  metal: rgb('666656'),
};

const xMin = -3.635;
const xMax = 3.636;
const halfDepth = 3.31;
const foundation = -0.73;
const eave = 5.42;
const ridge = 7.23;
const { u, v } = site.axes;
const orient = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const wrap = (out) => ({
  addQuad: (slot, mode, points, normal, uv, color) =>
    out.addQuad(slot, mode, points.map(orient), orient(normal), uv, color),
  addTriangle: (slot, mode, points, normal, uv, color) =>
    out.addTriangle(slot, mode, points.map(orient), orient(normal), uv, color),
});

const south = facade([0, -halfDepth], [-1, 0]);
const north = facade([0, halfDepth], [1, 0]);
const west = facade([xMax, 0], [0, -1]);
const east = facade([xMin, 0], [0, 1]);
const windows = [
  [
    south,
    xMin,
    xMax,
    [
      { x: 0.35, lo: 2.91, hi: 4.94, width: 1.19, columns: 3, rows: 4 },
      { x: 0.27, lo: -0.21, hi: 0.62, width: 1.29, columns: 3, rows: 1 },
    ],
  ],
  [
    north,
    xMin,
    xMax,
    [{ x: 0.02, lo: 2.79, hi: 4.78, width: 1.13, columns: 3, rows: 4, shutters: true }],
  ],
  [
    west,
    -halfDepth,
    halfDepth,
    [
      { x: -1.73, lo: 2.76, hi: 4.84, width: 1.05, columns: 3, rows: 4, shutters: true },
      { x: 1.65, lo: 2.76, hi: 4.84, width: 1.05, columns: 3, rows: 4, shutters: true },
    ],
  ],
  [
    east,
    -halfDepth,
    halfDepth,
    [{ x: 1.9, lo: 1.64, hi: 3.83, width: 0.95, columns: 2, rows: 4, door: true }],
  ],
];

function strip(out, slot, face, left, right, low, high, depth, color) {
  if (right - left < 0.001 || high - low < 0.001) return;
  const p = face.P;
  quad4(
    out,
    slot,
    p(left, low, depth),
    p(right, low, depth),
    p(right, high, depth),
    p(left, high, depth),
    color,
  );
}

function aperture(out, face, row, detail) {
  const { lo, hi, columns, rows, shutters, door } = row;
  const left = row.x - row.width / 2,
    right = row.x + row.width / 2;
  const p = face.P;
  const recess = -0.16;
  const jambs = [
    [p(left, lo, 0), p(left, lo, recess), p(left, hi, recess), p(left, hi, 0)],
    [p(right, lo, recess), p(right, lo, 0), p(right, hi, 0), p(right, hi, recess)],
    [p(left, lo, 0), p(right, lo, 0), p(right, lo, recess), p(left, lo, recess)],
    [p(left, hi, recess), p(right, hi, recess), p(right, hi, 0), p(left, hi, 0)],
  ];
  for (const q of jambs) quad4(out, 'brick', ...q, colors.reveal);
  const height = hi - lo;
  const inner = 0.065;
  const y0 = lo + (door ? 0.56 : 0.065),
    y1 = hi - inner;
  const glassSlot = door ? 'trim' : 'glass';
  out.addQuad(
    glassSlot,
    'metric:uv',
    [p(left, y0, recess), p(right, y0, recess), p(right, y1, recess), p(left, y1, recess)],
    [face.normal[0], 0, face.normal[1]],
    [
      [0.1, 0.1],
      [0.9, 0.1],
      [0.9, 0.9],
      [0.1, 0.9],
    ],
    colors.glass,
  );
  if (door) fbox(out, 'trim', face, left, right, lo, y0, -0.19, -0.153, colors.door);
  const trim = (a, b, c, d) =>
    detail > 0
      ? fbox(out, 'trim', face, a, b, c, d, -0.164, -0.067, colors.ivory)
      : strip(out, 'trim', face, a, b, c, d, -0.066, colors.ivory);
  trim(left, right, lo, lo + inner);
  trim(left, right, hi - inner, hi);
  trim(left, left + inner, lo + inner, hi - inner);
  trim(right - inner, right, lo + inner, hi - inner);
  if (detail) {
    for (let i = 1; i < columns; i++) {
      const x = left + (i * row.width) / columns;
      trim(x - 0.018, x + 0.018, y0, y1);
    }
    for (let i = 1; i < rows; i++) {
      const y = y0 + (i * (y1 - y0)) / rows;
      trim(left + inner, right - inner, y - 0.015, y + 0.015);
    }
  }
  if (!door) {
    fbox(
      out,
      'trim',
      face,
      left - 0.047,
      right + 0.047,
      lo - 0.059,
      lo + 0.002,
      -0.139,
      0.055,
      colors.ivory,
    );
    if (detail > 1)
      fbox(
        out,
        'brick',
        face,
        left - 0.075,
        right + 0.075,
        hi + 0.015,
        hi + 0.106,
        -0.04,
        0.016,
        colors.chimney,
      );
  } else {
    fbox(
      out,
      'trim',
      face,
      left - 0.06,
      right + 0.06,
      lo - 0.07,
      lo + 0.006,
      -0.146,
      0.085,
      colors.ivory,
    );
    if (detail > 1)
      fbox(
        out,
        'metal',
        face,
        right - 0.19,
        right - 0.13,
        lo + 0.85,
        lo + 0.92,
        -0.141,
        -0.104,
        colors.metal,
      );
  }
  if (shutters) {
    for (const [a, b] of [
      [left - 0.46, left - 0.068],
      [right + 0.068, right + 0.46],
    ]) {
      fbox(out, 'trim', face, a, b, lo + 0.035, hi - 0.018, 0.014, 0.056, colors.shutter);
      if (detail > 1)
        for (let i = 1; i < 11; i++) {
          const y = lo + (i * height) / 11;
          strip(
            out,
            'trim',
            face,
            a + 0.027,
            b - 0.027,
            y - 0.012,
            y + 0.002,
            0.057,
            colors.shutterShade,
          );
        }
    }
  }
}

function elevation(out, face, left, right, rows, detail) {
  const bands = [foundation, ...rows.flatMap((row) => [row.lo, row.hi]), eave].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < bands.length; i++) {
    const low = bands[i - 1],
      high = bands[i],
      mid = (low + high) / 2;
    const gaps = rows.filter((r) => r.lo < mid && r.hi > mid).sort((a, b) => a.x - b.x);
    let start = left;
    for (const gap of gaps) {
      strip(out, 'brick', face, start, gap.x - gap.width / 2, low, high, 0, colors.brick);
      start = gap.x + gap.width / 2;
    }
    strip(out, 'brick', face, start, right, low, high, 0, colors.brick);
  }
  for (const row of rows) aperture(out, face, row, detail);
}

function roof(out, detail) {
  const left = xMin - 0.18,
    right = xMax + 0.18,
    heel = halfDepth + 0.18;
  const lower = eave + 0.04,
    upper = ridge;
  for (const side of [-1, 1]) {
    const a = [left, lower, side * heel],
      b = [right, lower, side * heel],
      c = [right, upper, 0],
      d = [left, upper, 0];
    const span = right - left,
      run = Math.hypot(heel, upper - lower);
    const uv = [
      [0, 0],
      [span, 0],
      [span, run],
      [0, run],
    ];
    const n = [0, heel / run, (side * (upper - lower)) / run];
    out.addQuad(
      'roof',
      'metric:uv',
      side === 1 ? [a, b, c, d] : [b, a, d, c],
      n,
      side === 1 ? uv : [uv[1], uv[0], uv[3], uv[2]],
      colors.roof,
    );
    abox(
      out,
      'trim',
      [left, eave - 0.065, side * heel - 0.039],
      [right, eave + 0.041, side * heel + 0.065],
      colors.ivory,
    );
    if (detail) {
      abox(
        out,
        'metal',
        [left - 0.008, eave - 0.099, side * heel - 0.078],
        [right + 0.008, eave - 0.066, side * heel + 0.089],
        colors.roofEdge,
      );
      const drop = xMin + 0.2;
      abox(
        out,
        'metal',
        [drop - 0.027, foundation, side * (halfDepth + 0.091) - 0.026],
        [drop + 0.028, eave - 0.089, side * (halfDepth + 0.091) + 0.025],
        colors.metal,
      );
    }
  }
  tri(out, 'trim', [xMin, eave, heel], [xMin, ridge, 0], [xMin, eave, -heel], colors.ivory);
  tri(out, 'trim', [xMax, eave, -heel], [xMax, ridge, 0], [xMax, eave, heel], colors.ivory);
  for (const side of [-1, 1]) {
    const x = side < 0 ? left : right;
    const toward = side * 0.053;
    for (const z of [-heel, heel]) {
      const edge = [
        [x, lower, z],
        [x, upper, 0],
        [x, upper - 0.105, 0],
        [x, lower - 0.105, z],
      ];
      quad4(out, 'trim', ...(side * z > 0 ? [...edge].reverse() : edge), colors.ivory);
      const end = edge.map((p) => [p[0] - toward, p[1], p[2]]);
      quad4(out, 'trim', edge[0], end[0], end[1], edge[1], colors.ivory);
    }
  }
  for (const x of [xMin, xMax]) {
    const lip = x < 0 ? left : right;
    const a = Math.min(x, lip);
    const b = Math.max(x, lip);
    for (const side of [-1, 1]) {
      const start = side * heel;
      const points = [
        [a, eave - 0.056, start],
        [b, eave - 0.056, start],
        [b, ridge - 0.09, 0],
        [a, ridge - 0.09, 0],
      ];
      quad4(out, 'trim', ...(side > 0 ? points.reverse() : points), colors.ivory);
    }
  }
  abox(out, 'roof', [left, ridge - 0.018, -0.046], [right, ridge + 0.042, 0.046], colors.roof);
  abox(out, 'brick', [2.38, 6.77, -0.56], [3.2, 8.45, 0.51], colors.chimney);
  abox(out, 'metal', [2.25, 7.0, -0.67], [3.33, 7.15, 0.62], colors.roofEdge);
  if (detail) abox(out, 'brick', [2.32, 8.33, -0.62], [3.26, 8.45, 0.57], colors.chimney);
  abox(out, 'brick', [2.24, 8.45, -0.69], [3.34, 8.57, 0.64], colors.chimney);
  abox(out, 'metal', [2.23, 8.57, -0.7], [3.35, 8.607, 0.65], colors.roofEdge);
  if (detail > 2) {
    for (const side of [-1, 1]) {
      for (const y of [1.45, 2.98, 4.72]) {
        const z = side * (halfDepth + 0.092);
        abox(
          out,
          'metal',
          [xMin + 0.159, y, z - 0.04],
          [xMin + 0.241, y + 0.038, z + 0.042],
          colors.metal,
        );
      }
    }
  }
}

function build(output, detail) {
  const out = wrap(output);
  for (const [face, left, right, rows] of windows) elevation(out, face, left, right, rows, detail);
  roof(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
