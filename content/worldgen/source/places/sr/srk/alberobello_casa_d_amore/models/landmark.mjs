import { readFileSync } from 'node:fs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const fit = JSON.parse(readFileSync(new URL('./house-fit.json', import.meta.url), 'utf8'));
const { frontLeft, frontage, inward, frontWidth: width, houseDepth: depth } = fit;
export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83, metallic: 0.22 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.39 },
};
const paints = Object.fromEntries(
  Object.entries({
    lime: 'f4f2ea',
    reveal: 'e2dfd0',
    tread: 'cbc4ad',
    sill: 'dcd4bd',
    stone: 'b7ad91',
    roof: '8a8c7c',
    tileLight: 'a5a08a',
    tileDark: '777b70',
    metal: '444747',
    wood: '654832',
    frame: '51392a',
    glass: '414a4a',
    marker: 'ccc3aa',
    blue: '638e98',
  }).map(([key, value]) => [key, rgb(value)]),
);

const direction = ([x, y, z]) => [
  x * frontage[0] + z * inward[0],
  y,
  x * frontage[1] + z * inward[1],
];
const position = (point) => {
  const [x, y, z] = direction(point);
  return [x + frontLeft[0], y, z + frontLeft[1]];
};
function oriented(out) {
  const transform = (method) => (slot, ref, points, normal, uv, color) => {
    // Frontage and inward are a reflected frame. Keep outward winding after projection.
    const transformed = points.map(position).reverse();
    out[method](
      slot,
      ref,
      transformed,
      direction(normal),
      Array.isArray(uv) ? uv.slice().reverse() : uv,
      color,
    );
  };
  return {
    addQuad: transform('addQuad'),
    addTriangle: transform('addTriangle'),
    addConvexPolygon: transform('addConvexPolygon'),
  };
}

const shoulder = 7.36,
  balconyY = 4.88,
  crest = 10.01,
  eave = 0.105;
const mid = width * 0.521;
const roofProfile = [
  [-eave, 7.31],
  [mid - 0.93, crest],
  [mid + 0.93, crest],
  [width + eave, 7.31],
];
const mix = (a, b, t) => a + (b - a) * t;
function quad(out, slot, points, paint, facing) {
  if (facing && normalFor(...points).reduce((sum, x, i) => sum + x * facing[i], 0) < 0)
    points.reverse();
  out.addQuad(slot, '', points, normalFor(...points), null, paint);
}
function panel(out, slot, [left, bottom, right, top], z, paint) {
  quad(
    out,
    slot,
    [
      [left, bottom, z],
      [right, bottom, z],
      [right, top, z],
      [left, top, z],
    ],
    paint,
    [0, 0, -1],
  );
}
function gable(out, z, back) {
  const points = [
    [0, shoulder - 0.001, z],
    [width, shoulder - 0.001, z],
    [mid + 0.93, crest - 0.1, z],
    [mid - 0.93, crest - 0.1, z],
  ];
  quad(out, 'lime', points, paints.lime, [0, 0, back ? 1 : -1]);
}

function front(out, tier) {
  const door = [mid - 0.53, 0.32, mid + 0.53, 3.42];
  const span = 1.92;
  const archLeft = mid - span,
    archRight = mid + span,
    spring = 6.26;
  const [left, bottom, right, top] = door;
  panel(out, 'lime', [0, -0.29, width, bottom], 0, paints.lime);
  panel(out, 'lime', [0, bottom, left, top], 0, paints.lime);
  panel(out, 'lime', [right, bottom, width, top], 0, paints.lime);
  panel(out, 'lime', [0, top, width, balconyY], 0, paints.lime);
  panel(out, 'lime', [0, balconyY, archLeft, shoulder], 0, paints.lime);
  panel(out, 'lime', [archRight, balconyY, width, shoulder], 0, paints.lime);
  panel(out, 'wood', door, 0.22, paints.wood);
  const mullions = tier === 3 ? 6 : 2;
  for (let i = 0; i < mullions; i++) {
    const x = mix(left + 0.08, right - 0.08, (i + 0.5) / mullions);
    box(
      out,
      'wood',
      [x - 0.021, bottom + 0.04, 0.189],
      [x + 0.021, top - 0.05, 0.218],
      paints.frame,
    );
  }
  for (let i = 0; i < 3; i++)
    box(
      out,
      'stone',
      [left - 0.1, 0.1 * i, -0.84 + i * 0.22],
      [right + 0.1, 0.105 * (i + 1), 0.225],
      paints.tread,
    );
  for (const x of [left, right])
    quad(
      out,
      'lime',
      [
        [x, bottom, 0],
        [x, bottom, 0.22],
        [x, top, 0.22],
        [x, top, 0],
      ],
      paints.reveal,
      [x < mid ? 1 : -1, 0, 0],
    );
  quad(
    out,
    'lime',
    [
      [left, top, 0],
      [right, top, 0],
      [right, top, 0.22],
      [left, top, 0.22],
    ],
    paints.reveal,
    [0, -1, 0],
  );

  const inset = 0.32;
  const doorSides = [mid - 0.45, mid + 0.45];
  const upperTop = 6.93;
  panel(out, 'lime', [archLeft, balconyY, doorSides[0], spring], inset, paints.reveal);
  panel(out, 'lime', [doorSides[1], balconyY, archRight, spring], inset, paints.reveal);
  panel(out, 'wood', [doorSides[0], balconyY, doorSides[1], upperTop], inset + 0.045, paints.wood);
  if (tier >= 2) {
    for (const x of [mid - 0.29, mid + 0.08])
      panel(
        out,
        'glass',
        [x, balconyY + 0.49, x + 0.21, upperTop - 0.14],
        inset + 0.039,
        paints.glass,
      );
  }
  for (const x of [archLeft, archRight])
    quad(
      out,
      'lime',
      [
        [x, balconyY, 0],
        [x, balconyY, inset],
        [x, spring, inset],
        [x, spring, 0],
      ],
      paints.reveal,
      [x < mid ? 1 : -1, 0, 0],
    );
  const cuts = [5, 8, 12, 24][tier];
  const stops = [
    ...doorSides,
    ...Array.from({ length: cuts + 1 }, (_, i) => mix(archLeft, archRight, i / cuts)),
  ].sort((a, b) => a - b);
  for (let i = 0; i < stops.length - 1; i++) {
    const x = stops[i],
      x1 = stops[i + 1];
    const curve = (u) => spring + 1.07 * Math.sqrt(Math.max(0, 1 - Math.pow((u - mid) / span, 2)));
    const y = curve(x),
      y1 = curve(x1);
    quad(
      out,
      'lime',
      [
        [x, y, 0],
        [x1, y1, 0],
        [x1, shoulder, 0],
        [x, shoulder, 0],
      ],
      paints.lime,
      [0, 0, -1],
    );
    quad(
      out,
      'lime',
      [
        [x, y, 0],
        [x, y, inset],
        [x1, y1, inset],
        [x1, y1, 0],
      ],
      paints.reveal,
      [0, -1, 0],
    );
    const base = x >= doorSides[0] && x1 <= doorSides[1] ? upperTop : spring;
    const fill = [
      [x, y, inset],
      [x1, y1, inset],
      [x1, base, inset],
      [x, base, inset],
    ];
    if (i === 0) fill.pop();
    if (i === stops.length - 2) fill.splice(2, 1);
    out.addConvexPolygon('lime', '', fill, [0, 0, -1], null, paints.reveal);
  }
  const slab = [archLeft - 0.04, archRight + 0.04];
  box(out, 'stone', [slab[0], balconyY - 0.205, -0.65], [slab[1], balconyY, 0.206], paints.sill);
  if (tier >= 2) {
    for (const x of [mid - 1.34, mid, mid + 1.34])
      box(
        out,
        'stone',
        [x - 0.11, balconyY - 0.49, -0.48],
        [x + 0.11, balconyY - 0.215, -0.08],
        paints.sill,
      );
  }
  rail(out, [slab[0] + 0.04, balconyY, -0.6], [slab[1] - 0.04, balconyY, -0.6], tier);
  rail(out, [slab[0] + 0.04, balconyY, -0.6], [slab[0] + 0.04, balconyY, -0.01], tier);
  rail(out, [slab[1] - 0.04, balconyY, -0.6], [slab[1] - 0.04, balconyY, -0.01], tier);
  if (tier >= 2) {
    box(out, 'stone', [mid - 0.18, 7.1, -0.025], [mid + 0.18, 7.28, 0.035], paints.stone);
    box(out, 'wood', [left - 1.26, 2.54, -0.031], [left - 0.53, 2.96, 0], paints.wood);
    box(out, 'stone', [right + 0.59, 2.32, -0.05], [right + 1.63, 3.02, 0], paints.marker);
  }
  if (tier === 3) {
    box(out, 'metal', [right + 0.72, 1.88, -0.049], [right + 1.22, 2.13, -0.005], paints.blue);
    box(out, 'stone', [right + 0.98, 0.22, -0.36], [right + 2.19, 0.37, -0.04], paints.tread);
  }
}

function rail(out, start, end, tier) {
  const offset = ([x, y, z], h) => [x, y + h, z];
  const amount = Math.max(
    1,
    Math.ceil(Math.hypot(end[0] - start[0], end[2] - start[2]) / [1.8, 0.6, 0.27, 0.16][tier]),
  );
  beam(out, 'metal', offset(start, 0.94), offset(end, 0.94), 0.042, 0.037, paints.metal);
  if (tier > 0)
    beam(out, 'metal', offset(start, 0.11), offset(end, 0.11), 0.029, 0.028, paints.metal);
  for (let i = 0; i <= amount; i++) {
    const p = start.map((x, axis) => mix(x, end[axis], i / amount));
    const thick = i === 0 || i === amount ? 0.038 : 0.022;
    beam(out, 'metal', p, offset(p, 0.93), thick, thick, paints.metal);
  }
}

function sides(out, tier) {
  const sideOpening = [0.25, 1.27];
  const x = 0;
  const wall = (bottom, top, front, back) =>
    quad(
      out,
      'lime',
      [
        [x, bottom, front],
        [x, top, front],
        [x, top, back],
        [x, bottom, back],
      ],
      paints.lime,
      [-1, 0, 0],
    );
  wall(-0.31, balconyY, 0, depth);
  wall(balconyY, 7.0, 0, sideOpening[0]);
  wall(balconyY, 7.0, sideOpening[1], depth);
  wall(7.0, shoulder, 0, depth);
  quad(
    out,
    'wood',
    [
      [0.13, balconyY, sideOpening[0]],
      [0.13, 7.0, sideOpening[0]],
      [0.13, 7.0, sideOpening[1]],
      [0.13, balconyY, sideOpening[1]],
    ],
    paints.wood,
    [-1, 0, 0],
  );
  for (const z of sideOpening)
    quad(
      out,
      'lime',
      [
        [0, balconyY, z],
        [0, 7.0, z],
        [0.13, 7.0, z],
        [0.13, balconyY, z],
      ],
      paints.reveal,
      [0, 0, z < 0.5 ? 1 : -1],
    );
  quad(
    out,
    'lime',
    [
      [width, -0.31, 0],
      [width, shoulder, 0],
      [width, shoulder, depth],
      [width, -0.31, depth],
    ],
    paints.lime,
    [1, 0, 0],
  );
  quad(
    out,
    'lime',
    [
      [0, -0.31, depth],
      [width, -0.31, depth],
      [width, shoulder, depth],
      [0, shoulder, depth],
    ],
    paints.lime,
    [0, 0, 1],
  );

  // The narrow stone stair rises along the left wall, with a distinct top landing.
  const start = -4.05,
    end = -0.5,
    edge = 0.08,
    back = 1.33;
  const treads = tier === 0 ? 8 : 20;
  for (let i = 0; i < treads; i++) {
    const a = mix(start, end, i / treads),
      b = mix(start, end, (i + 1) / treads);
    const h = (balconyY * (i + 1)) / treads;
    box(out, 'lime', [a, -0.25, edge], [b, h - 0.059, back], paints.lime);
    box(out, 'stone', [a - 0.018, h - 0.068, edge - 0.012], [b, h, back], paints.tread);
  }
  box(out, 'stone', [end, balconyY - 0.23, edge], [0, balconyY, back], paints.sill);
  box(out, 'lime', [end, -0.25, edge], [0, balconyY - 0.228, back], paints.lime);
  rail(out, [start, 0.1, edge], [end, balconyY, edge], tier);
  rail(out, [end, balconyY, edge], [0, balconyY, edge], tier);
}

function roof(out, tier) {
  gable(out, 0, false);
  gable(out, depth, true);
  for (let side = 0; side < roofProfile.length - 1; side++) {
    const [x1, y1] = roofProfile[side],
      [x2, y2] = roofProfile[side + 1];
    quad(
      out,
      'roof',
      [
        [x1, y1, -eave],
        [x1, y1, depth + eave],
        [x2, y2, depth + eave],
        [x2, y2, -eave],
      ],
      paints.roof,
      [0, 1, 0],
    );
    const courses =
      tier === 3 ? Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.24) : tier === 2 ? 8 : 0;
    for (let i = 0; i < courses; i++) {
      const low = i / courses,
        high = (i + 0.62) / courses;
      const x = mix(x1, x2, low),
        y = mix(y1, y2, low) + 0.031;
      const xx = mix(x1, x2, high),
        yy = mix(y1, y2, high) + 0.016;
      const stripe = i % 5 === 0 ? paints.tileLight : paints.tileDark;
      quad(
        out,
        'roof',
        [
          [x, y, -eave],
          [x, y, depth + eave],
          [xx, yy, depth + eave],
          [xx, yy, -eave],
        ],
        stripe,
        [0, 1, 0],
      );
    }
  }
}

function build(raw, tier) {
  const out = oriented(raw);
  front(out, tier);
  sides(out, tier);
  roof(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
