import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.98 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  shutter: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  sheet: { slot: 'roof', graph: 'metal_painted', roughness: 0.84 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
};
const ochre = [0.749, 0.505, 0.181],
  richOchre = [0.653, 0.406, 0.127];
const pale = [0.818, 0.768, 0.639],
  ash = [0.346, 0.271, 0.188];
const brick = [0.506, 0.244, 0.136],
  timber = [0.289, 0.169, 0.088],
  black = [0.073, 0.046, 0.031];
const greyRoof = [0.349, 0.383, 0.362],
  greenRoof = [0.213, 0.325, 0.264],
  terracotta = [0.605, 0.225, 0.095];
const {
  frame: { offset, across, into },
  floor,
  width,
  depth,
} = site;
const ct = width / 2,
  towerWidth = 7.61,
  t0 = ct - towerWidth / 2,
  t1 = ct + towerWidth / 2;
const towerEnd = 7.34,
  towerEave = 13.01,
  chancel = 32.73;
const rnd = (i) => ((i * 43 + (i % 13) * 81 + 37) % 151) / 150;
const tint = (c, q) => c.map((v) => v * q);
const lerp = (a, b, q) => a + (b - a) * q;
const blend = (a, b, q) => a.map((v, i) => lerp(v, b[i], q));
const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const xz = (u, v) => offset.map((x, i) => x + u * across[i] + v * into[i]);
const P = (u, v, y) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const at = (f, [u, y], d) => f.P(u, floor + y, d);
const rect = (a, b, y, h) => [
  [a, y],
  [b, y],
  [b, h],
  [a, h],
];
const walk = (points) => points.map((a, i) => [a, points[(i + 1) % points.length]]);
const face = (a, b) => {
  const p = xz(...a),
    q = xz(...b);
  return facade(
    p,
    q.map((v, i) => v - p[i]),
  );
};
const box = (out, slot, f, a, b, y, h, d0, d1, color) =>
  fbox(out, slot, f, a, b, floor + y, floor + h, d0, d1, color);

function surface(out, slot, points, color, underside = false) {
  const [a, b, c] = points;
  const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) >= 0;
  const p = up !== underside ? points : points.toReversed();
  if (p.length === 3) tri(out, slot, ...p, color);
  else quad4(out, slot, ...p, color);
}

function strip(out, slot, f, a, b, d, w, color) {
  const g = length(a, b),
    x = ((a[1] - b[1]) * w) / (2 * g),
    y = ((b[0] - a[0]) * w) / (2 * g);
  quad4(
    out,
    slot,
    at(f, [a[0] + x, a[1] + y], d),
    at(f, [a[0] - x, a[1] - y], d),
    at(f, [b[0] - x, b[1] - y], d),
    at(f, [b[0] + x, b[1] + y], d),
    color,
  );
}

function plane(out, slot, f, rings, d, color) {
  const points = [],
    holes = [];
  rings.forEach((ring, i) => {
    if (i) holes.push(points.length);
    points.push(...ring);
  });
  const ix = earcut(points.flat(), holes);
  for (let j = 0; j < ix.length; j += 3)
    tri(out, slot, ...ix.slice(j, j + 3).map((i) => at(f, points[i], d)), color);
}

function arch(x, low, spring, rise, w, segments, extra = 0) {
  const a = w / 2 + extra;
  return [
    [x - a, low - extra],
    [x + a, low - extra],
    ...Array.from({ length: segments + 1 }, (_, i) => {
      const theta = (Math.PI * i) / segments;
      return [x + a * Math.cos(theta), spring + (rise + extra) * Math.sin(theta)];
    }),
  ];
}

function rim(out, f, opening, d0, d1, color) {
  for (const [a, b] of walk(opening)) {
    quad4(out, 'brick', at(f, a, d1), at(f, b, d1), at(f, b, d0), at(f, a, d0), color);
  }
}

function decorateOpening(out, f, s, stage, inside) {
  const { x, low, spring, rise, w, type } = s,
    n = stage >= 2 ? 12 : stage ? 8 : 5;
  const opening = arch(x, low, spring, rise, w, n);
  const backing = inside ? -0.157 : 0.016;
  const faceDepth = inside ? -0.051 : 0.027;
  const front = 0.038;
  plane(
    out,
    type === 'vent' ? 'stone' : 'shutter',
    f,
    [opening],
    backing,
    type === 'vent' ? tint(ash, 0.49) : black,
  );
  if (!stage) return;
  const surround = arch(x, low, spring, rise, w, n, stage >= 2 ? 0.148 : 0.115);
  const outerBand = type === 'bell' ? tint(brick, 1.075) : brick;
  plane(out, 'brick', f, [surround, opening], front, outerBand);
  if (inside) rim(out, f, opening, backing, front, brick);
  if (type === 'bell') {
    const rows = [0, 7, 20, 30][stage];
    const step = (spring - (low + 0.08)) / rows;
    const last = spring + rise * 0.65;
    for (let i = 0; i < rows; i++) {
      const y = low + 0.064 + i * step;
      strip(
        out,
        'shutter',
        f,
        [x - w * 0.485, y],
        [x + w * 0.485, y],
        faceDepth,
        Math.min(0.074, step * 0.76),
        tint(timber, 0.76 + 0.24 * rnd(i)),
      );
    }
    for (let i = 1; i < 4; i++) {
      const y = lerp(spring, last, i / 5);
      const a = (w / 2) * Math.sqrt(1 - ((y - spring) / rise) ** 2);
      strip(out, 'shutter', f, [x - a, y], [x + a, y], faceDepth, 0.059, tint(timber, 0.87));
    }
    return;
  }
  if (type === 'vent') {
    const rx = w * 0.43,
      fy = low + (spring - low) * 0.54;
    const spokeDepth = inside ? -0.006 : 0.068;
    for (const h of [0.51, 1]) {
      const ring = Array.from({ length: n * 2 }, (_, i) => {
        const a = (Math.PI * i) / n;
        return [x + h * rx * Math.cos(a), fy + h * rx * Math.sin(a) * 0.77];
      });
      for (const [a, b] of walk(ring)) strip(out, 'stone', f, a, b, spokeDepth, 0.057, pale);
    }
    for (let i = 0; i < n; i++) {
      const t = (2 * Math.PI * i) / n;
      strip(
        out,
        'stone',
        f,
        [x, fy],
        [x + rx * Math.cos(t), fy + 0.77 * rx * Math.sin(t)],
        spokeDepth + 0.005,
        0.055,
        pale,
      );
    }
    strip(
      out,
      'stone',
      f,
      [x - w / 2, fy - 0.52],
      [x + w / 2, fy - 0.52],
      spokeDepth + 0.002,
      0.086,
      pale,
    );
    return;
  }
  if (type === 'niche') {
    const cy = low + 0.15,
      d = inside ? -0.041 : 0.062;
    plane(
      out,
      'wall',
      f,
      [
        [
          [x - 0.228, cy],
          [x + 0.216, cy],
          [x + 0.154, spring - 0.18],
          [x + 0.122, spring + 0.026],
          [x + 0.058, spring + 0.118],
          [x - 0.103, spring + 0.118],
          [x - 0.196, spring - 0.018],
        ],
      ],
      d,
      [0.594, 0.071, 0.048],
    );
    const halo = Array.from({ length: stage >= 2 ? 12 : 8 }, (_, i) => {
      const a = (i * 2 * Math.PI) / (stage >= 2 ? 12 : 8);
      return [x + 0.101 * Math.cos(a), spring + 0.175 + 0.126 * Math.sin(a)];
    });
    plane(out, 'stone', f, [halo], d + 0.008, pale);
    plane(
      out,
      'stone',
      f,
      [
        [
          [x - 0.117, spring + 0.131],
          [x - 0.236, spring - 0.103],
          [x - 0.225, cy + 0.31],
          [x - 0.13, cy + 0.39],
          [x - 0.055, spring - 0.057],
          [x + 0.005, spring + 0.116],
        ],
      ],
      d + 0.018,
      pale,
    );
    plane(
      out,
      'stone',
      f,
      [
        [
          [x + 0.08, spring + 0.132],
          [x + 0.118, spring - 0.131],
          [x + 0.181, cy + 0.35],
          [x + 0.247, cy + 0.33],
          [x + 0.216, spring - 0.03],
          [x + 0.146, spring + 0.054],
        ],
      ],
      d + 0.013,
      tint(pale, 0.88),
    );
    return;
  }
  const board = type === 'door' ? tint(timber, 0.67) : tint(ash, 0.72);
  if (type === 'door') {
    for (const side of [-1, 1]) {
      const c = x + side * w * 0.242;
      box(
        out,
        'shutter',
        f,
        c - w * 0.195,
        c + w * 0.195,
        low + 0.02,
        spring - 0.08,
        backing,
        backing + 0.05,
        board,
      );
      if (stage >= 2)
        for (const q of [0.18, 0.56]) {
          box(
            out,
            'shutter',
            f,
            c - w * 0.153,
            c + w * 0.153,
            lerp(low, spring, q),
            lerp(low, spring, q + 0.25),
            backing + 0.05,
            backing + 0.081,
            tint(board, 0.82),
          );
        }
    }
    strip(
      out,
      'sheet',
      f,
      [x - 0.102, low + 0.96],
      [x - 0.102, low + 1.05],
      backing + 0.092,
      0.044,
      tint(brick, 1.02),
    );
  } else {
    for (const offset of [-0.26, 0, 0.26])
      strip(
        out,
        'shutter',
        f,
        [x + w * offset, low + 0.07],
        [x + w * offset, spring + 0.2 * rise],
        faceDepth,
        0.052,
        board,
      );
    strip(
      out,
      'shutter',
      f,
      [x - w * 0.474, spring - 0.135],
      [x + w * 0.474, spring - 0.135],
      faceDepth + 0.006,
      0.05,
      board,
    );
    box(
      out,
      'stone',
      f,
      x - w * 0.61,
      x + w * 0.61,
      low - 0.137,
      low + 0.004,
      -0.048,
      0.115,
      tint(ash, 0.98),
    );
  }
}

function wall(out, f, w, top, openings, stage, options = {}) {
  const { color = ochre, gable = 0, low = -0.06 } = options;
  const shape = gable
    ? [
        [0, low],
        [w, low],
        [w, top],
        [w / 2, top + gable],
        [0, top],
      ]
    : rect(0, w, low, top);
  const cut = stage >= 2;
  const segments = stage >= 2 ? 12 : stage ? 8 : 5;
  const holes = cut
    ? openings.map(({ x, low, spring, rise, w }) => arch(x, low, spring, rise, w, segments))
    : [];
  plane(out, 'wall', f, [shape, ...holes], 0, color);
  for (const op of openings) decorateOpening(out, f, op, stage, cut);
}

function sheetRoof(out, a, b, c, d, slot, color, stage) {
  const corners = [a, b, c, d];
  surface(
    out,
    slot,
    corners.map((q) => P(...q)),
    color,
  );
  surface(
    out,
    'shutter',
    corners.map(([u, v, y]) => P(u, v, y - 0.073)),
    tint(timber, 0.76),
    true,
  );
  for (const [left, right] of [
    [a, b],
    [b, c],
    [c, d],
    [d, a],
  ]) {
    const low = (p) => P(p[0], p[1], p[2] - 0.078);
    const p1 = P(...left),
      p2 = P(...right);
    quad4(out, 'shutter', low(left), low(right), p2, p1, tint(timber, 0.68));
  }
  if (stage < 2) return;
  const run = Math.ceil(length(a, b) * (stage === 2 ? 2.45 : 3.85));
  for (let i = 0; i < run; i++) {
    const p = (i + 0.15) / run,
      q = (i + 0.38) / run;
    const stripCorners = [blend(a, b, p), blend(a, b, q), blend(d, c, q), blend(d, c, p)];
    surface(
      out,
      slot,
      stripCorners.map(([u, v, y]) => P(u, v, y + 0.017)),
      tint(color, 0.75 + 0.25 * rnd(i)),
    );
  }
}

function gableRoof(out, u0, u1, v0, v1, eave, ridge, slot, color, stage) {
  const c = (u0 + u1) / 2;
  sheetRoof(
    out,
    [u0, v0, eave],
    [u0, v1, eave],
    [c, v1, eave + ridge],
    [c, v0, eave + ridge],
    slot,
    color,
    stage,
  );
  sheetRoof(
    out,
    [u1, v1, eave],
    [u1, v0, eave],
    [c, v0, eave + ridge],
    [c, v1, eave + ridge],
    slot,
    tint(color, 0.87),
    stage,
  );
}

function tower(out, stage) {
  const front = face([t0, 0], [t1, 0]),
    right = face([t1, 0], [t1, towerEnd]);
  const back = face([t1, towerEnd], [t0, towerEnd]),
    left = face([t0, towerEnd], [t0, 0]);
  for (const [i, [f, w]] of [
    [front, towerWidth],
    [right, towerEnd],
    [back, towerWidth],
    [left, towerEnd],
  ].entries()) {
    const bellLow = 8.56,
      bellSpring = 10.98;
    const apertures = [0.18, 0.39, 0.61, 0.82].map((x) => ({
      x: x * w,
      low: bellLow,
      spring: bellSpring,
      rise: 0.38,
      w: 0.77,
      type: 'bell',
    }));
    if (!i)
      apertures.push(
        { x: w / 2, low: 0.24, spring: 2.86, rise: 0.62, w: 1.74, type: 'door' },
        { x: w / 2, low: 4.4, spring: 5.52, rise: 0.37, w: 0.92, type: 'niche' },
        ...[0.205, 0.795].map((k) => ({
          x: k * w,
          low: 0.52,
          spring: 2.52,
          rise: 0.43,
          w: 1.06,
          type: 'vent',
        })),
      );
    wall(out, f, w, towerEave, apertures, stage, { color: i === 0 ? ochre : tint(ochre, 0.95) });
    for (const h of [6.16, 12.14])
      box(out, 'brick', f, 0, w, h, h + 0.094, -0.028, 0.052, tint(brick, 1.07));
    if (stage)
      for (const x of [0.18, w - 0.18]) {
        box(out, 'wall', f, x - 0.091, x + 0.091, 0.25, 12.6, -0.043, 0.126, tint(ochre, 0.94));
      }
  }
  const a = [t0 - 0.45, -0.52, towerEave],
    b = [t1 + 0.45, -0.52, towerEave];
  const c = [t1 + 0.45, towerEnd + 0.45, towerEave],
    d = [t0 - 0.45, towerEnd + 0.45, towerEave];
  const e = [ct - 0.74, towerEnd / 2, towerEave + 1.45],
    f = [ct + 0.74, towerEnd / 2, towerEave + 1.45];
  sheetRoof(out, a, b, f, e, 'tile', terracotta, stage);
  sheetRoof(out, c, d, e, f, 'tile', tint(terracotta, 0.94), stage);
  for (const [l, r, p] of [
    [b, c, f],
    [d, a, e],
  ]) {
    surface(
      out,
      'tile',
      [l, r, p].map((q) => P(...q)),
      tint(terracotta, 0.88),
    );
    surface(
      out,
      'shutter',
      [l, r, p].map(([u, v, y]) => P(u, v, y - 0.073)),
      timber,
      true,
    );
  }
  const cross = face([ct - 0.41, towerEnd / 2], [ct + 0.41, towerEnd / 2]);
  box(
    out,
    'sheet',
    cross,
    0.383,
    0.437,
    towerEave + 1.44,
    towerEave + 2.42,
    -0.026,
    0.026,
    tint(pale, 0.78),
  );
  box(
    out,
    'sheet',
    cross,
    0.046,
    0.775,
    towerEave + 2.04,
    towerEave + 2.104,
    -0.029,
    0.029,
    tint(pale, 0.9),
  );
  if (stage) {
    for (const j of [-1, 1]) {
      const c = towerWidth / 2 + j * 2.7;
      box(out, 'brick', front, c - 0.115, c + 0.115, 0.2, 3.08, -0.017, 0.086, tint(brick, 0.96));
    }
  }
}

function church(out, stage) {
  // A narrow construction joint leaves the independently mapped south annex intact.
  const southJoint = 0.285;
  const perimeter = [
    [southJoint, 0],
    [width, 0],
    [width, depth],
    [southJoint, depth],
  ];
  for (const [a, b] of walk(perimeter)) {
    const f = face(a, b);
    box(out, 'stone', f, 0, length(a, b), -0.48, 0.28, -0.048, 0.116, ash);
  }
  const lowEave = 5.0,
    upperLeft = 2.35,
    upperRight = width - 2.35;
  for (const side of [0, 1]) {
    const front = side === 0 ? face([southJoint, 0], [t0, 0]) : face([t1, 0], [width, 0]);
    const fw = side === 0 ? t0 - southJoint : t0;
    wall(
      out,
      front,
      fw,
      lowEave,
      [{ x: fw / 2, low: 0.27, spring: 2.59, rise: 0.43, w: 1.37, type: 'door' }],
      stage,
      { color: richOchre },
    );
    const g =
      side === 0 ? face([southJoint, depth], [southJoint, 0]) : face([width, 0], [width, depth]);
    const atV = (v) => (side === 0 ? depth - v : v);
    const sideOpenings = [6.7, 13.84, 21.05, 28.72].map((v, i) => ({
      x: atV(v),
      low: i === 1 && side === 1 ? 0.29 : 1.26,
      spring: 3.43,
      rise: 0.47,
      w: i === 1 && side === 1 ? 1.24 : 0.8,
      type: i === 1 && side === 1 ? 'door' : 'window',
    }));
    sideOpenings.push(
      { x: atV(35.75), low: 0.72, spring: 2.86, rise: 0.42, w: 0.92, type: 'door' },
      { x: atV(42.15), low: 1.68, spring: 3.1, rise: 0.32, w: 0.89, type: 'window' },
    );
    wall(out, g, depth, lowEave, sideOpenings, stage, {
      color: tint(ochre, side === 1 ? 0.985 : 0.92),
    });
    if (stage >= 1)
      for (const v of [2.3, 10.3, 17.6, 25.2, 32.6]) {
        const x = atV(v);
        box(out, 'brick', g, x - 0.103, x + 0.103, 0.28, 4.96, -0.02, 0.132, tint(brick, 0.94));
      }
    const edge = side === 0 ? 0.14 : width + 0.27;
    const inward = side === 0 ? upperLeft + 0.13 : upperRight - 0.13;
    sheetRoof(
      out,
      [edge, -0.29, lowEave + 0.12],
      [edge, chancel + 0.11, lowEave + 0.12],
      [inward, chancel + 0.11, 6.56],
      [inward, -0.29, 6.56],
      'sheet',
      tint(greyRoof, 1.06),
      stage,
    );
    sheetRoof(
      out,
      [edge, chancel + 0.08, lowEave + 0.14],
      [edge, depth + 0.36, lowEave + 0.14],
      [inward, depth + 0.36, 5.99],
      [inward, chancel + 0.08, 5.99],
      'sheet',
      greenRoof,
      stage,
    );
    const frontOuter = side === 0 ? southJoint : width;
    const nearF = face([Math.min(frontOuter, inward), 0], [Math.max(frontOuter, inward), 0]);
    const farF = face([Math.max(frontOuter, inward), depth], [Math.min(frontOuter, inward), depth]);
    const w = Math.abs(frontOuter - inward);
    const endSection = (inner, outer, flipped) => [
      [0, lowEave - 0.05],
      [w, lowEave - 0.05],
      [w, flipped ? outer : inner],
      [0, flipped ? inner : outer],
    ];
    plane(
      out,
      'wall',
      nearF,
      [endSection(6.55, lowEave + 0.12, side === 1)],
      0,
      tint(ochre, 0.976),
    );
    // From the aisle's front to the nave's, which stands a little behind it.
    const link = side === 0 ? face([inward, 0], [inward, 0.25]) : face([inward, 0.25], [inward, 0]);
    plane(out, 'wall', link, [rect(0, 0.25, lowEave - 0.05, 6.55)], 0, tint(ochre, 0.976));
    plane(out, 'wall', farF, [endSection(5.98, lowEave + 0.14, side === 0)], 0, tint(ochre, 0.913));
    const stepV = chancel + 0.075;
    const stepF = face([Math.max(edge, inward), stepV], [Math.min(edge, inward), stepV]);
    const span = Math.abs(edge - inward),
      upper = 6.56,
      lower = 5.98,
      startY = lowEave + 0.12;
    const infill =
      side === 0
        ? [
            [0, lower],
            [span, startY],
            [0, upper],
          ]
        : [
            [0, startY],
            [span, lower],
            [span, upper],
          ];
    plane(out, 'wall', stepF, [infill], 0, tint(ochre, 0.921));
  }
  const eave = 8.06,
    ridge = 2.85,
    front = face([upperLeft, 0.25], [upperRight, 0.25]);
  wall(out, front, upperRight - upperLeft, eave, [], stage, { gable: ridge });
  for (const [i, [a, b]] of [
    [
      [upperLeft, chancel],
      [upperLeft, 0.25],
    ],
    [
      [upperRight, 0.25],
      [upperRight, chancel],
    ],
  ].entries()) {
    wall(out, face(a, b), chancel - 0.25, eave, [], stage, {
      color: tint(ochre, 0.947 + 0.028 * i),
      low: 6.44,
    });
  }
  const end = face([upperRight, chancel], [upperLeft, chancel]);
  wall(out, end, upperRight - upperLeft, eave, [], stage, { gable: ridge, low: 5.96 });
  gableRoof(
    out,
    upperLeft - 0.35,
    upperRight + 0.35,
    0.2, // Behind the recessed windows in the front of the tower, which the roof runs into.
    chancel + 0.4,
    eave + 0.02,
    ridge,
    'sheet',
    greyRoof,
    stage,
  );
  const chancelEave = 7.64,
    chancelPitch = 1.55,
    chStart = chancel - 0.11;
  for (const [a, b] of [
    [
      [upperLeft, depth],
      [upperLeft, chStart],
    ],
    [
      [upperRight, chStart],
      [upperRight, depth],
    ],
  ]) {
    const w = length(a, b);
    const windows = [0.24, 0.42, 0.6].map((p) => ({
      x: w * p,
      low: 6.07,
      spring: 6.94,
      rise: 0.35,
      w: 0.7,
      type: 'window',
    }));
    wall(out, face(a, b), w, chancelEave, windows, stage, { low: 5.41 });
  }
  wall(
    out,
    face([width, depth], [southJoint, depth]),
    width - southJoint,
    lowEave,
    [{ x: width * 0.26, low: 1.8, spring: 2.66, rise: 0.36, w: 0.97, type: 'window' }],
    stage,
    { color: tint(ochre, 0.91) },
  );
  wall(
    out,
    face([upperRight, depth], [upperLeft, depth]),
    upperRight - upperLeft,
    chancelEave,
    [],
    stage,
    { gable: chancelPitch, low: 4.96, color: tint(ochre, 0.96) },
  );
  gableRoof(
    out,
    upperLeft - 0.22,
    upperRight + 0.22,
    chStart - 0.21,
    depth + 0.43,
    chancelEave + 0.015,
    chancelPitch,
    'sheet',
    tint(greyRoof, 0.911),
    stage,
  );

  const entry = face([t0, 0], [t1, 0]);
  box(out, 'stone', entry, 0.073, towerWidth - 0.073, 0.061, 0.174, -0.078, 0.53, pale);
  box(
    out,
    'stone',
    entry,
    0.227,
    towerWidth - 0.227,
    0.162,
    0.252,
    -0.038,
    0.295,
    tint(pale, 0.95),
  );
  tower(out, stage);
}

export const buildSkyline = outward((out) => church(out, 0));
export const buildDistrict = outward((out) => church(out, 1));
export const buildStreet = outward((out) => church(out, 2));
export const buildCloseup = outward((out) => church(out, 3));
export const buildMaster = buildCloseup;
