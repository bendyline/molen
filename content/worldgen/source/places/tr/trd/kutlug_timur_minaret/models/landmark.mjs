import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  brick: surface('wall', 'brick_longformat', 0.91),
  repair: surface('wall', 'brick_stack', 0.94),
  relief: surface('trim', 'brick_stack', 0.92),
  paving: surface('foundation', 'stone_limestone_weathered', 0.97),
  joints: surface('foundation', 'brick_longformat', 0.95),
  opening: {
    slot: 'window',
    localRef: 'color:#534035',
    name: 'Recessed minaret opening',
    roughness: 1,
  },
};
const C = palette({
  clay: 'bf9c7b',
  dark: '9e7859',
  ochre: 'c1a17f',
  pale: 'c6b298',
  wear: 'bf9b7e',
  band: 'ae8b6a',
  shade: '9d7757',
  stone: 'c2b19c',
  joints: 'a5876d',
  recess: '4e3a2c',
});
const {
  height: HEIGHT,
  baseRadius: BASE,
  footingRadius: FOOT,
  outerCurbHalfExtents: [GX, GZ],
  plinthDeck: DECK,
} = JSON.parse(readFileSync(new URL('../kutlug-plan.json', import.meta.url), 'utf8'));
const TAU = Math.PI * 2;
const limits = [4.6, 11.8, 16.4, 21, 26.6, 32.2, 37.8, 43, 46.6, 49.5, 52.1, 54.4];
const wrappedDistance = (a, b) => Math.abs(((((a - b + Math.PI) % TAU) + TAU) % TAU) - Math.PI);
const reliefBelts = [
  { from: 13.38, to: 15.04, cells: 62 },
  { from: 43.28, to: 44.38, cells: 36 },
  { from: 46.85, to: 48.01, cells: 30 },
  { from: 52.48, to: 53.98, cells: 25 },
];
const windows = [
  { y: 22.8, size: 1.04, facing: -1.98, angular: 0.059 },
  { y: 38.2, size: 0.69, facing: 0.23, angular: 0.071 },
  { y: 56.9, size: 1.2, facing: -1.69, angular: 0.143 },
];
const wiggle = (i, j) => ((((i * 703 + j * 179 + i * j * 83 + 227) % 1327) + 1327) % 1327) / 1327;
const tint = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const radius = (y) => mix(BASE, 0.98, Math.max(0, Math.min(1, y / HEIGHT)));
const point = (angle, y, d = 0) => [
  (radius(y) + d) * Math.cos(angle),
  y,
  (radius(y) + d) * Math.sin(angle),
];
const normal = (a) => [Math.cos(a), 0.085, Math.sin(a)];
const uv = (angle, height, key) => [
  angle * radius(height) * (key === 'brick' ? 1.65 : 1),
  height * (key === 'brick' ? 0.87 : 1),
];

function curvedQuad(out, key, lowAngle, highAngle, lowY, highY, lowD, highD, color) {
  out.addQuad(
    key,
    'metric:uv',
    [
      point(lowAngle, lowY, lowD),
      point(lowAngle, highY, highD),
      point(highAngle, highY, highD),
      point(highAngle, lowY, lowD),
    ],
    normal((lowAngle + highAngle) / 2),
    [
      uv(lowAngle, lowY, key),
      uv(lowAngle, highY, key),
      uv(highAngle, highY, key),
      uv(highAngle, lowY, key),
    ],
    color,
  );
}

function jointRecess(out, range, from, to, a, b) {
  const lowA = point(a, from),
    lowB = point(b, from),
    highA = point(a, to),
    highB = point(b, to);
  const recessLowA = point(a, from, -0.19),
    recessLowB = point(b, from, -0.19);
  const recessHighA = point(a, to, -0.19),
    recessHighB = point(b, to, -0.19);
  curvedQuad(out, 'opening', a, b, from, to, -0.19, -0.19, C.recess);
  const left = [-Math.sin(a), 0, Math.cos(a)],
    right = [Math.sin(b), 0, -Math.cos(b)];
  face(out, 'brick', [lowA, highA, recessHighA, recessLowA], left, C.dark);
  face(out, 'brick', [lowB, recessLowB, recessHighB, highB], right, C.dark);
  if (from === range.y) face(out, 'brick', [lowA, recessLowA, recessLowB, lowB], up, C.band);
  if (to === range.y + range.size)
    face(out, 'brick', [highA, highB, recessHighB, recessHighA], [0, -1, 0], C.dark);
}

function shaft(out, lod, rings) {
  const sectors = [18, 30, 48, 72][lod];
  const openings = lod > 1 ? windows : [];
  const edges = [
    ...Array.from({ length: sectors + 1 }, (_, i) => -Math.PI + (TAU * i) / sectors),
    ...openings.flatMap(({ facing, angular }) => [facing - angular, facing + angular]),
  ].sort((a, b) => a - b);
  for (let j = 1; j < rings.length; j++) {
    const from = rings[j - 1],
      to = rings[j],
      h = (from + to) / 2;
    for (let i = 1; i < edges.length; i++) {
      const a = edges[i - 1],
        b = edges[i],
        angle = (a + b) / 2;
      const hole = openings.find(
        (w) => h > w.y && h < w.y + w.size && wrappedDistance(angle, w.facing) < w.angular,
      );
      if (hole) {
        jointRecess(out, hole, from, to, a, b);
        continue;
      }
      const dusty = h < 4.6 || h > 54.4;
      const scale = lod > 1 ? 0.24 : 0.14;
      const color = dusty
        ? tint(C.pale, C.wear, wiggle(i, j) * 0.46)
        : tint(C.clay, C.dark, wiggle(i, j) * scale);
      curvedQuad(out, dusty ? 'repair' : 'brick', a, b, from, to, 0, 0, color);
    }
  }
  const peak = Array.from({ length: sectors }, (_, i) => point((i * TAU) / sectors, HEIGHT));
  for (let i = 0; i < sectors; i++) {
    face(out, 'repair', [[0, HEIGHT, 0], peak[i], peak[(i + 1) % sectors]], up, C.pale);
  }
}

function ridge(out, lowY, highY, n, depth, color, beveled) {
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n,
      b = ((i + 1) * TAU) / n;
    if (!beveled) {
      curvedQuad(out, 'relief', a, b, lowY, highY, depth, depth, color);
      continue;
    }
    curvedQuad(out, 'relief', a, b, lowY, lowY + 0.045, -0.006, depth, color);
    curvedQuad(out, 'relief', a, b, lowY + 0.045, highY - 0.045, depth, depth, color);
    curvedQuad(out, 'relief', a, b, highY - 0.045, highY, depth, -0.006, color);
  }
}

function interlacedBelt(out, belt, lod) {
  const { from, to, cells } = belt;
  const rows = lod === 3 ? 5 : 3;
  const course = (to - from) / rows;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cells; col++) {
      const center = ((col + (row % 2) * 0.5) * TAU) / cells;
      const d = (TAU / cells) * 0.24;
      const y = from + (row + 0.5) * course;
      const s = course * 0.39;
      const color = tint(C.band, C.shade, wiggle(row, col) * 0.78);
      const diamond = [
        [center - d, y],
        [center, y + s],
        [center + d, y],
        [center, y - s],
      ];
      const outer = diamond.map(([a, b]) => point(a, b, 0.069));
      const inner = diamond.map(([a, b]) => point(a, b, -0.032));
      face(out, 'relief', outer, normal(center), color);
      const origin = point(center, y);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        const normalToSide = outer[i].map(
          (value, axis) => (value + outer[j][axis]) / 2 - origin[axis],
        );
        face(out, 'relief', [inner[i], outer[i], outer[j], inner[j]], normalToSide, color);
      }
      if (lod === 3 && row % 2 === 0) {
        const t = course * 0.09;
        curvedQuad(
          out,
          'relief',
          center - d * 0.5,
          center + d * 0.5,
          y - t,
          y + t,
          0.082,
          0.082,
          tint(C.ochre, C.band, wiggle(col, row)),
        );
      }
    }
  }
}

function base(out, lod) {
  const y = DECK;
  block(out, 'paving', -GX, -0.24, -GZ, GX * 2, y + 0.24, GZ * 2, C.stone);
  const curb = 0.19;
  for (const z of [-GZ + 0.1, GZ - 0.29]) {
    block(out, 'joints', -GX + 0.1, y, z, 2 * GX - 0.2, 0.17, curb, C.joints);
  }
  for (const x of [-GX + 0.1, GX - 0.29]) {
    block(out, 'joints', x, y, -GZ + 0.29, curb, 0.17, 2 * GZ - 0.58, C.joints);
  }
  const n = [18, 30, 48, 72][lod];
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n,
      b = (TAU * (i + 1)) / n;
    const lip = y + 0.15,
      outer = FOOT - BASE;
    curvedQuad(
      out,
      'paving',
      a,
      b,
      -0.27,
      lip,
      outer,
      outer,
      tint(C.stone, C.joints, wiggle(i, 0) * 0.36),
    );
    face(
      out,
      'paving',
      [point(a, lip, outer), point(a, lip, -0.041), point(b, lip, -0.041), point(b, lip, outer)],
      up,
      C.stone,
    );
    if (lod > 1) {
      const angle = (a + b) / 2 - 0.013;
      curvedQuad(
        out,
        'joints',
        angle,
        angle + 0.025,
        y + 0.005,
        lip - 0.014,
        outer + 0.002,
        outer + 0.002,
        C.joints,
      );
    }
  }
}

function spalledBrick(out) {
  for (const [start, height, columns, courses] of [
    [-2.3, 4.9, 9, 9],
    [2.5, 11.18, 7, 4],
    [-1.87, 51.3, 8, 12],
    [-1.45, 54.6, 5, 13],
  ]) {
    for (let j = 0; j < courses; j++) {
      for (let i = 0; i < columns; i++) {
        const value = wiggle(i, j);
        if (value < 0.39) continue;
        const y = height + j * 0.103;
        const a = start + ((i + (j % 2) * 0.5) * 0.27) / radius(y),
          b = a + 0.25 / radius(y);
        const color = tint(C.dark, C.pale, value * 0.8);
        curvedQuad(out, 'repair', a, b, y, y + 0.087, 0.018, 0.019, color);
      }
    }
  }
}

function build(out, lod) {
  const bands = lod === 0 ? [16.4, 32.2, 46.6, 54.4] : limits;
  const courses = [0.22, HEIGHT, 4.6, 54.4, ...bands];
  if (lod > 1) {
    courses.push(...windows.flatMap(({ y, size }) => [y, y + size]));
  }
  shaft(
    out,
    lod,
    [...new Set(courses)].sort((a, b) => a - b),
  );
  base(out, lod);
  const sectors = [18, 30, 48, 72][lod];
  for (const y of bands)
    ridge(out, y, y + 0.186, sectors, lod === 0 ? 0.038 : 0.067, C.ochre, lod > 1);
  if (lod > 0) {
    for (const belt of reliefBelts) {
      const { from, to } = belt;
      ridge(out, from - 0.125, from + 0.04, sectors, 0.066, C.pale, lod > 1);
      ridge(out, to - 0.04, to + 0.125, sectors, 0.066, C.pale, lod > 1);
      if (lod > 1) interlacedBelt(out, belt, lod);
    }
  }
  if (lod === 3) spalledBrick(out);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
