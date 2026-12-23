import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const steel = [0.66, 0.098, 0.048];
const shadedSteel = [0.46, 0.064, 0.037];
const railing = [0.57, 0.114, 0.067];
const concrete = [0.5, 0.48, 0.42];
const road = [0.2, 0.21, 0.22];
const walkway = [0.43, 0.41, 0.37];
const markings = [0.72, 0.64, 0.42];
const uv = [
  [0, 0],
  [1, 0],
  [0, 1],
];
const ref = 'palette:#ffffff';

function section(spec) {
  const towerX = spec.mainSpanMeters / 2;
  const side = spec.sideSpanMeters;
  const deck = spec.deckHeightMeters;
  const height = spec.towerHeightMeters;
  const halfWidth = spec.widthMeters / 2;
  const end = towerX + side;
  const cableZ = halfWidth - 1.45;
  const crest = height - 1.3;
  const cableY = (x) => {
    const distance = Math.abs(x);
    if (distance <= towerX) {
      return deck + 25 + (crest - deck - 25) * Math.pow(distance / towerX, 2);
    }
    return crest + (deck + 12 - crest) * ((distance - towerX) / side);
  };
  return { towerX, end, deck, height, halfWidth, cableZ, cableY };
}

/** Include each tower saddle as a station, with no double rings between spans. */
function stations({ towerX, end }, mainCount, sideCount) {
  const boundaries = [-end, -towerX, towerX, end];
  const counts = [sideCount, mainCount, sideCount];
  return [
    ...counts.flatMap((count, part) =>
      Array.from(
        { length: count },
        (_, i) => boundaries[part] + ((boundaries[part + 1] - boundaries[part]) * i) / count,
      ),
    ),
    end,
  ];
}

/** Repeat the proven shared-ring sweep for the economical four-sided cable. */
function continuousCable(out, xValues, cableY, z, radius) {
  const rings = xValues.map((x) => {
    const y = cableY(x);
    return [
      [x, y - radius, z - radius],
      [x, y + radius, z - radius],
      [x, y + radius, z + radius],
      [x, y - radius, z + radius],
    ];
  });
  quad(out, 'wall', [...rings[0]].reverse(), [-1, 0, 0], steel);
  quad(out, 'wall', rings.at(-1), [1, 0, 0], steel);
  for (let i = 0; i < rings.length - 1; i++) {
    const a = rings[i],
      b = rings[i + 1];
    const run = b[0][0] - a[0][0],
      rise = b[0][1] - a[0][1],
      length = Math.hypot(run, rise);
    const normals = [
      [0, 0, -1],
      [-rise / length, run / length, 0],
      [0, 0, 1],
      [rise / length, -run / length, 0],
    ];
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4;
      quad(out, 'wall', [a[side], a[next], b[next], b[side]], normals[side], steel);
    }
  }
}

function crossbar(out, x, width, bottom, top, corner, depth) {
  const profile = [
    [-width, bottom - corner],
    [-width + corner, bottom],
    [width - corner, bottom],
    [width, bottom - corner],
    [width, top + corner],
    [width - corner, top],
    [-width + corner, top],
    [-width, top + corner],
  ];
  const face = (position) => profile.map(([z, y]) => [position, y, z]);
  const lo = face(x - depth / 2),
    hi = face(x + depth / 2);
  const indices = triangulate(profile.flat());
  for (const [ring, sign] of [
    [lo, -1],
    [hi, 1],
  ]) {
    for (let i = 0; i < indices.length; i += 3) {
      const points = indices.slice(i, i + 3).map((index) => ring[index]);
      if (normalFor(...points)[0] * sign < 0) points.reverse();
      out.addTriangle('wall', ref, points, [sign, 0, 0], uv, steel);
    }
  }
  for (let i = 0; i < profile.length; i++) {
    const next = (i + 1) % profile.length;
    const points = [lo[i], hi[i], hi[next], lo[next]];
    quad(out, 'trim', points, normalFor(...points.slice(0, 3)), shadedSteel);
  }
}

function tower(out, x, dimensions, level) {
  const { deck, height, cableZ } = dimensions;
  const span = height - deck;
  const profile =
    level === 'skyline'
      ? [
          [5.5, 4.5, 3.03],
          [height, 3.18, 2.14],
        ]
      : [
          [5.5, 4.8, 3.25],
          [deck - 6, 4.67, 3.12],
          [deck + 0.46 * span, 4.17, 2.84],
          [deck + 0.79 * span, 3.74, 2.51],
          [height, 3.18, 2.14],
        ];
  const bars = [
    [0.218, 0.081],
    [0.469, 0.077],
    [0.675, 0.067],
    [0.903, 0.055],
  ];
  for (const z of [-cableZ, cableZ]) {
    box(out, 'foundation', [x - 7, 0, z - 4.2], [x + 7, 5.9, z + 4.2], concrete);
    const rings = profile.map(([y, a, b]) => [
      [x - a, y, z - b],
      [x - a, y, z + b],
      [x + a, y, z + b],
      [x + a, y, z - b],
    ]);
    loft(out, 'wall', rings, steel);
    if (level === 'master') {
      for (const sign of [-1, 1]) {
        for (const [t] of bars) {
          const y = deck + t * span;
          const reach = 3.18 + (1 - t) * 1.4;
          box(
            out,
            'trim',
            [x - reach - 0.17, y - 0.2, z + sign * 2.1 - 0.38],
            [x + reach + 0.17, y + 0.31, z + sign * 2.1 + 0.38],
            shadedSteel,
          );
        }
      }
    }
  }
  for (const [t, h] of bars) {
    const bottom = deck + t * span;
    crossbar(
      out,
      x,
      cableZ - 1.1,
      bottom,
      bottom + h * span,
      3.25,
      level === 'skyline' ? 6.8 : 7.75,
    );
  }
  const low = deck - 52,
    high = deck - 9;
  if (level !== 'skyline') {
    const middle = (low + high) / 2;
    box(
      out,
      'wall',
      [x - 3.9, low - 1.4, -cableZ + 0.7],
      [x + 3.9, low + 1.4, cableZ - 0.7],
      steel,
    );
    box(
      out,
      'wall',
      [x - 3.9, middle - 0.7, -cableZ + 0.7],
      [x + 3.9, middle + 0.7, cableZ - 0.7],
      steel,
    );
    for (const [bottom, top] of [
      [low, middle],
      [middle, high],
    ]) {
      for (const sign of [-1, 1]) {
        beam(
          out,
          'wall',
          [x + sign * 0.37, bottom, -(cableZ - 1.75) * sign],
          [x + sign * 0.37, top, (cableZ - 1.75) * sign],
          1.75,
          1.45,
          steel,
        );
      }
    }
  }
}

function suspendedDeck(out, dimensions, level) {
  const { deck, halfWidth, end } = dimensions;
  const edge = halfWidth - 0.82;
  const top = deck - 1.57,
    bottom = deck - 7.42;
  box(out, 'roof', [-end, deck - 1.31, -halfWidth + 2.2], [end, deck, halfWidth - 2.2], road);
  for (const sign of [-1, 1]) {
    const z = edge * sign;
    const side = halfWidth * sign;
    const inner = (halfWidth - 2.2) * sign;
    box(
      out,
      'roof',
      [-end, deck - 1.27, Math.min(side, inner)],
      [end, deck + 0.02, Math.max(side, inner)],
      walkway,
    );
    box(out, 'wall', [-end, top - 0.38, z - 0.46], [end, top + 0.58, z + 0.46], steel);
    box(out, 'wall', [-end, bottom - 0.42, z - 0.45], [end, bottom + 0.42, z + 0.45], steel);
    const intervals =
      level === 'master'
        ? stations(dimensions, 78, 20)
        : level === 'district'
          ? stations(dimensions, 22, 5)
          : stations(dimensions, 4, 1);
    for (let i = 0; i < intervals.length - 1; i++) {
      const a = [Math.max(-end + 0.5, intervals[i]), i % 2 ? top : bottom, z];
      const b = [Math.min(end - 0.5, intervals[i + 1]), i % 2 ? bottom : top, z];
      const width = level === 'skyline' ? 0.65 : 0.42;
      beam(out, 'wall', a, b, width, width, steel);
    }
    if (level === 'master') {
      const rail = (halfWidth - 0.2) * sign;
      box(out, 'trim', [-end, deck + 1.31, rail - 0.1], [end, deck + 1.51, rail + 0.1], railing);
      for (let i = 2; i < intervals.length - 1; i += 2) {
        const x = intervals[i];
        box(
          out,
          'trim',
          [x - 0.075, deck + 0.013, rail - 0.096],
          [x + 0.075, deck + 1.34, rail + 0.096],
          railing,
        );
        if (sign === 1)
          beam(
            out,
            'wall',
            [x, bottom, -edge + 0.3],
            [x, bottom, edge - 0.3],
            0.62,
            0.65,
            shadedSteel,
          );
      }
    }
  }
  if (level === 'master') {
    for (let x = -end + 14; x < end - 8; x += 36) {
      box(out, 'trim', [x, deck + 0.018, -0.09], [x + 7, deck + 0.042, 0.09], markings);
    }
  }
}

function suspension(out, dimensions, level) {
  const { deck, cableZ, cableY, towerX, end } = dimensions;
  const cable =
    level === 'master'
      ? stations(dimensions, 68, 15)
      : level === 'district'
        ? stations(dimensions, 44, 6)
        : stations(dimensions, 20, 1);
  for (const z of [-cableZ, cableZ]) {
    if (level === 'master')
      tubePath(
        out,
        'wall',
        cable.map((station) => {
          const x = Math.max(-end + 0.45, Math.min(end - 0.45, station));
          return [x, cableY(x), z];
        }),
        0.9,
        steel,
        6,
      );
    else continuousCable(out, cable, cableY, z, level === 'skyline' ? 1.28 : 0.98);
    const count =
      level === 'master'
        ? stations(dimensions, 63, 16)
        : level === 'district'
          ? stations(dimensions, 32, 8)
          : [];
    for (const x of count.slice(1, -1)) {
      if (Math.abs(x) === towerX) continue;
      const width = level === 'master' ? 0.3 : 0.58;
      beam(out, 'trim', [x, deck - 0.4, z], [x, cableY(x) - 0.27, z], width, width, railing);
    }
  }
}

function build(out, spec, level) {
  const dimensions = section(spec);
  suspendedDeck(out, dimensions, level);
  for (const x of [-dimensions.towerX, dimensions.towerX]) tower(out, x, dimensions, level);
  suspension(out, dimensions, level);
}

const readSpec = () => JSON.parse(readFileSync(new URL('../spec.json', import.meta.url), 'utf8'));

export function buildMaster(out, spec) {
  build(out, spec, 'master');
}

export function buildSkyline(out) {
  build(out, readSpec(), 'skyline');
}

export function buildDistrict(out) {
  build(out, readSpec(), 'district');
}
