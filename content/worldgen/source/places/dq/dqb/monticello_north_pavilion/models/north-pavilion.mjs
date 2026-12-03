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
  mortar: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.83 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.67 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
};

const colors = {
  brick: rgb('ad6a44'),
  chimney: rgb('ae6a43'),
  mortar: rgb('be9c71'),
  stone: rgb('b28b63'),
  stoneShades: [rgb('b69370'), rgb('a57f59'), rgb('ad8157'), rgb('ba9970')],
  brickShades: [rgb('a46242'), rgb('995639'), rgb('ac6947'), rgb('b6794c'), rgb('854b35')],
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

const xMin = -3.6804;
const xMax = 3.6804;
const halfDepth = 3.2757;
const foundation = -0.63;
const baseTop = 0.64;
const eave = 5.12;
const ridge = 6.91;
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
const west = facade([xMin, 0], [0, 1]);
const east = facade([xMax, 0], [0, -1]);
const windows = [
  [
    south,
    xMin,
    xMax,
    [{ x: 0.3, lo: 2.66, hi: 4.73, width: 1.13, rows: 4, columns: 3, shutters: true }],
  ],
  [
    north,
    xMin,
    xMax,
    [{ x: 0.35, lo: 2.62, hi: 4.68, width: 1.13, rows: 4, columns: 3, shutters: true }],
  ],
  [
    west,
    -halfDepth,
    halfDepth,
    [
      { x: -1.51, lo: 2.55, hi: 4.72, width: 1.13, rows: 4, columns: 3, shutters: true },
      { x: 1.59, lo: 2.55, hi: 4.72, width: 1.13, rows: 4, columns: 3, shutters: true },
    ],
  ],
  [
    east,
    -halfDepth,
    halfDepth,
    [{ x: 0, lo: 2.04, hi: 4.49, width: 1.39, rows: 5, columns: 2, door: true, french: true }],
  ],
];

const stoneStep = 0.035;
function brickBand(out, face, left, right, low, high, detail) {
  if (detail < 2 || (detail === 2 && face !== west && face !== north) || right - left < 0.055) {
    strip(out, 'brick', face, left, right, low, high, 0, colors.brick);
    return;
  }
  strip(out, 'mortar', face, left, right, low, high, 0, colors.mortar);
  const pitch = 0.078;
  const pair = 0.36;
  const joint = 0.0105;
  const p = face.P;
  for (let row = Math.floor(low / pitch); row * pitch < high; row++) {
    const y = Math.max(low, row * pitch + joint / 2);
    const h = Math.min(high, (row + 1) * pitch - joint / 2);
    if (h - y < 0.002) continue;
    const shift = row % 2 === 0 ? 0 : pair * 0.467;
    for (let i = Math.floor((left - shift) / pair); i * pair + shift < right; i++) {
      const a = i * pair + shift;
      const splits = [a, a + 0.246, a + pair];
      for (let j = 0; j < 2; j++) {
        const x = Math.max(left, splits[j] + joint * 0.5),
          b = Math.min(right, splits[j + 1] - joint * 0.5);
        if (b - x < 0.002) continue;
        const shade = ((row * 19349663) ^ (i * 73856093) ^ (j * 83492791)) >>> 0;
        out.addQuad(
          'brick',
          'metric:uv',
          [p(x, y, 0.008), p(b, y, 0.008), p(b, h, 0.008), p(x, h, 0.008)],
          [face.normal[0], 0, face.normal[1]],
          [
            [0.07, 0.023],
            [0.15, 0.023],
            [0.15, 0.052],
            [0.07, 0.052],
          ],
          colors.brickShades[shade % colors.brickShades.length],
        );
      }
    }
  }
}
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
  const solidDoor = door && !row.french;
  const y0 = lo + (solidDoor ? 0.56 : 0.065),
    y1 = hi - inner;
  const glassSlot = solidDoor ? 'trim' : 'glass';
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
  if (solidDoor) fbox(out, 'trim', face, left, right, lo, y0, -0.19, -0.153, colors.door);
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

function plinthStones(out, face, left, right) {
  const colorKey = (r, c) => ((r * 73856093) ^ (c * 19349663)) >>> 0;
  const p = face.P;
  const pitch = 0.29;
  for (let r = 0; r < 4; r++) {
    const from = foundation + r * pitch + 0.024;
    const to = Math.min(baseTop - 0.025, from + pitch - 0.037);
    const start = left - (r % 2) * 0.21;
    for (let i = 0, x = start; x < right; i++) {
      const hash = colorKey(r, i);
      const width = 0.31 + (hash % 11) * 0.024;
      const a = Math.max(left + 0.015, x + 0.012);
      const b = Math.min(right - 0.015, x + width - 0.016);
      x += width;
      if (b - a < 0.07) continue;
      const d = stoneStep + 0.009 + (hash % 5) * 0.004;
      const stoneColor = colors.stoneShades[hash % colors.stoneShades.length];
      const half = (a + b) / 2;
      quad4(
        out,
        'stone',
        p(a, from, d),
        p(b - 0.018, from + 0.009, d),
        p(b, to - 0.027, d),
        p(a + 0.018, to, d),
        stoneColor,
      );
      if (b - a > 0.27) {
        const upper = (hash % 9) * 0.001;
        quad4(
          out,
          'stone',
          p(a + 0.018, to, d),
          p(b, to - 0.027, d),
          p(b - 0.048, to + upper, d - 0.004),
          p(half, to + 0.014, d - 0.008),
          stoneColor,
        );
      }
    }
  }
}
function elevation(out, face, left, right, rows, detail) {
  strip(
    out,
    'stone',
    face,
    left - stoneStep,
    right + stoneStep,
    foundation,
    baseTop,
    stoneStep,
    colors.stone,
  );
  const p = face.P;
  quad4(
    out,
    'stone',
    p(left - stoneStep, baseTop, stoneStep),
    p(right + stoneStep, baseTop, stoneStep),
    p(right + stoneStep, baseTop, 0),
    p(left - stoneStep, baseTop, 0),
    colors.stone,
  );
  if (detail > 1) plinthStones(out, face, left, right);
  const bands = [baseTop, ...rows.flatMap((row) => [row.lo, row.hi]), eave].sort((a, b) => a - b);
  for (let i = 1; i < bands.length; i++) {
    const low = bands[i - 1],
      high = bands[i],
      mid = (low + high) / 2;
    const gaps = rows.filter((r) => r.lo < mid && r.hi > mid).sort((a, b) => a.x - b.x);
    let start = left;
    for (const gap of gaps) {
      brickBand(out, face, start, gap.x - gap.width / 2, low, high, detail);
      start = gap.x + gap.width / 2;
    }
    brickBand(out, face, start, right, low, high, detail);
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
      const drop = xMax - 0.2;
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
  for (const face of [west, east]) {
    fbox(
      out,
      'trim',
      face,
      -halfDepth - 0.071,
      halfDepth + 0.071,
      eave - 0.084,
      eave + 0.028,
      0,
      0.042,
      colors.ivory,
    );
    if (detail)
      fbox(
        out,
        'trim',
        face,
        -halfDepth - 0.092,
        halfDepth + 0.092,
        eave + 0.014,
        eave + 0.072,
        0.039,
        0.069,
        colors.ivory,
      );
  }
  abox(out, 'roof', [left, ridge - 0.018, -0.046], [right, ridge + 0.042, 0.046], colors.roof);
  abox(out, 'brick', [-3.08, 6.48, -0.56], [-2.24, 8.23, 0.51], colors.chimney);
  abox(out, 'metal', [-3.18, 6.66, -0.67], [-2.13, 6.81, 0.62], colors.roofEdge);
  if (detail) abox(out, 'brick', [-3.13, 8.18, -0.62], [-2.18, 8.23, 0.57], colors.chimney);
  abox(out, 'brick', [-3.2, 8.23, -0.69], [-2.1, 8.34, 0.64], colors.chimney);
  abox(out, 'metal', [-3.21, 8.34, -0.7], [-2.09, 8.374, 0.65], colors.roofEdge);
  if (detail > 2) {
    for (const side of [-1, 1]) {
      for (const y of [1.45, 2.98, 4.72]) {
        const z = side * (halfDepth + 0.092);
        abox(
          out,
          'metal',
          [xMax - 0.241, y, z - 0.04],
          [xMax - 0.159, y + 0.038, z + 0.042],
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
