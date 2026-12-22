import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  fan,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.91 },
  stone: { slot: 'foundation', graph: 'stone', roughness: 0.96 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.89 },
  deck: { slot: 'foundation', graph: 'stone_checker_fine', roughness: 0.93 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
  glass: { slot: 'window', localRef: 'palette:#c3bca2', name: 'lantern glass', roughness: 0.31 },
};

const [red, lighterRed, molding, under, mottledStone, lightStone, road, sidewalk, iron, glass] = [
  'ad674b',
  'b57153',
  'c68059',
  '875b48',
  'b7a894',
  'c5bba8',
  '766e63',
  'a39e91',
  '343a36',
  'b8b5a1',
].map(rgb);
const { design } = controls;
const { endA, endB, deckProfile, archCenters, archWidth, archRise, spanPitch } = design;
const blend = (a, b, t) => a + (b - a) * t;
const tAt = (x, a, b) => (x - a) / (b - a);
const bankEdge = (x, side) => {
  const [a, b] = side < 0 ? [-5.943, -6.12] : [5.587, 5.411];
  return blend(a, b, tAt(x, endA, endB));
};
function grade(x) {
  let i = 1;
  while (x > deckProfile[i][0] && i + 1 < deckProfile.length) i++;
  const [a, y] = deckProfile[i - 1],
    [b, z] = deckProfile[i];
  return blend(y, z, tAt(x, a, b));
}

function sidePanel(out, surface, side, a, b, lowA, lowB, highA, highB, inset, color) {
  const points = [
    [a, lowA, bankEdge(a, side) + side * inset],
    [b, lowB, bankEdge(b, side) + side * inset],
    [b, highB, bankEdge(b, side) + side * inset],
    [a, highA, bankEdge(a, side) + side * inset],
  ];
  if (side < 0) points.reverse();
  quad4(out, surface, ...points, color);
}

function deckTop(out, a, b, sideA, sideB, dy, color) {
  quad4(
    out,
    'deck',
    [a, grade(a) + dy, sideA(a)],
    [a, grade(a) + dy, sideB(a)],
    [b, grade(b) + dy, sideB(b)],
    [b, grade(b) + dy, sideA(b)],
    color,
  );
}

function solidCourse(out, surface, a, b, side, bottom, height, width, color) {
  const low = (x) => grade(x) + bottom;
  const high = (x) => low(x) + height;
  const outer = (x) => bankEdge(x, side) + side * width * 0.22;
  const inner = (x) => outer(x) - side * width;
  const faces = [
    [
      [a, low(a), outer(a)],
      [b, low(b), outer(b)],
      [b, high(b), outer(b)],
      [a, high(a), outer(a)],
    ],
    [
      [b, low(b), inner(b)],
      [a, low(a), inner(a)],
      [a, high(a), inner(a)],
      [b, high(b), inner(b)],
    ],
    [
      [a, high(a), outer(a)],
      [b, high(b), outer(b)],
      [b, high(b), inner(b)],
      [a, high(a), inner(a)],
    ],
    [
      [a, low(a), inner(a)],
      [a, low(a), outer(a)],
      [a, high(a), outer(a)],
      [a, high(a), inner(a)],
    ],
    [
      [b, low(b), outer(b)],
      [b, low(b), inner(b)],
      [b, high(b), inner(b)],
      [b, high(b), outer(b)],
    ],
  ];
  for (const face of faces) quad4(out, surface, ...(side < 0 ? face.toReversed() : face), color);
}

/** How far the string course under the parapet reaches in from the bridge's side, meters. */
const COURSE_INSIDE = 0.46 * 0.78;
/** From the bridge's side to the curb, meters. */
const WALK = 1.84;
const half = archWidth * 0.5;
const arcRadius = (half * half + archRise * archRise) / (2 * archRise);
const arcAngle = Math.asin(half / arcRadius);
const springing = (x) => grade(x) - design.dropToSpring;
const archPoint = (c, angle, raise = 0) => {
  const x = c + (arcRadius + raise) * Math.sin(angle);
  return [x, springing(x) + (arcRadius + raise) * Math.cos(angle) - arcRadius + archRise];
};
function bridgeVault(out, center, level) {
  const segments = [5, 10, 20, 36][level];
  const tint = center > 32 ? lighterRed : red;
  for (let i = 0; i < segments; i++) {
    const angleA = blend(-arcAngle, arcAngle, i / segments);
    const angleB = blend(-arcAngle, arcAngle, (i + 1) / segments);
    const [a, y0] = archPoint(center, angleA);
    const [b, y1] = archPoint(center, angleB);
    quad4(
      out,
      'brick',
      [a, y0, bankEdge(a, 1)],
      [a, y0, bankEdge(a, -1)],
      [b, y1, bankEdge(b, -1)],
      [b, y1, bankEdge(b, 1)],
      under,
    );
    for (const side of [-1, 1]) {
      sidePanel(out, 'brick', side, a, b, y0, y1, grade(a) - 0.1, grade(b) - 0.1, 0, tint);
      if (level === 0) continue;
      const [c, y2] = archPoint(center, angleA, 0.66);
      const [d, y3] = archPoint(center, angleB, 0.66);
      const at = (x, y, depth) => [x, y, bankEdge(x, side) + side * depth];
      const band = [at(a, y0, 0.09), at(b, y1, 0.09), at(d, y3, 0.09), at(c, y2, 0.09)];
      const u0 = arcRadius * angleA,
        u1 = arcRadius * angleB;
      const uv = [
        [u0, 0],
        [u1, 0],
        [u1, 0.66],
        [u0, 0.66],
      ];
      const dz = (bankEdge(b, side) - bankEdge(a, side)) / (b - a);
      const n = [-dz * side, 0, side].map((v) => v / Math.hypot(dz, 1));
      out.addQuad(
        'brick',
        'metric:uv',
        side > 0 ? band : band.toReversed(),
        n,
        side > 0 ? uv : uv.toReversed(),
        molding,
      );
      if (level < 2) continue;
      const [e, y4] = archPoint(center, angleA, 0.79),
        [f, y5] = archPoint(center, angleB, 0.79);
      const trim = [at(c, y2, 0.16), at(d, y3, 0.16), at(f, y5, 0.16), at(e, y4, 0.16)];
      out.addQuad(
        'brick',
        'metric:uv',
        side > 0 ? trim : trim.toReversed(),
        n,
        side > 0
          ? [
              [u0, 0],
              [u1, 0],
              [u1, 0.13],
              [u0, 0.13],
            ]
          : [
              [u0, 0.13],
              [u1, 0.13],
              [u1, 0],
              [u0, 0],
            ],
        tint,
      );
      const reveal = [at(b, y1, 0.09), at(a, y0, 0.09), at(a, y0, 0), at(b, y1, 0)];
      quad4(out, 'brick', ...(side > 0 ? reveal : reveal.toReversed()), under);
    }
  }
}

const pierShape = (x, y, halfX, edge, nose) => [
  [x - halfX, y, -edge],
  [x, y, -edge - nose],
  [x + halfX, y, -edge],
  [x + halfX, y, edge],
  [x, y, edge + nose],
  [x - halfX, y, edge],
];
function stoneCourse(out, lower, upper, color, surface = 'stone') {
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    quad4(out, surface, lower[j], lower[i], upper[i], upper[j], color);
  }
}
function pier(out, x, level) {
  const y = springing(x),
    width = spanPitch * 0.5 - half;
  const base = pierShape(x, -0.9, width + 0.7, 5.68, 1.65);
  const shoe = pierShape(x, y - 0.88, width + 0.14, 5.58, 1.04);
  const collar = pierShape(x, y - 0.78, width + 0.19, 5.62, 1.09);
  const cap = pierShape(x, y + 0.22, width - 0.06, 5.19, 0.42);
  if (level === 0) stoneCourse(out, base, cap, mottledStone);
  else {
    stoneCourse(out, base, shoe, mottledStone);
    stoneCourse(out, shoe, collar, lightStone, 'granite');
    stoneCourse(out, collar, cap, lightStone, 'granite');
  }
  fan(out, 'stone', cap.toReversed(), mottledStone);
}

function supportSpandrel(out, a, b, y, level, bank = false) {
  for (const side of [-1, 1]) {
    sidePanel(
      out,
      'brick',
      side,
      a,
      b,
      y(a),
      y(b),
      grade(a) - 0.09,
      grade(b) - 0.09,
      0,
      bank ? lighterRed : red,
    );
    if (level < 1 || bank) continue;
    const x = (a + b) / 2;
    const z = bankEdge(x, side);
    abox(
      out,
      'brick',
      [x - 0.39, y(x) + 0.35, z - 0.19],
      [x + 0.39, grade(x) + 0.94, z + 0.19],
      lighterRed,
    );
  }
}

/** The brick face across the bridge's end, from its stone footing up to the road between the side walls. */
function endWall(out, x, bottom) {
  // The string course under the parapet closes the corners, and the sidewalks start at its inner side.
  const [left, right] = [bankEdge(x, -1), bankEdge(x, 1)],
    road = grade(x);
  const strips = [
    ['brick', bottom, road - 0.38, left, right, lighterRed],
    ['brick', road - 0.38, road, left + COURSE_INSIDE, right - COURSE_INSIDE, lighterRed],
    ['granite', road, road + 0.105, left + COURSE_INSIDE, left + WALK, lightStone],
    ['granite', road, road + 0.105, right - WALK, right - COURSE_INSIDE, lightStone],
  ];
  for (const [surface, low, high, a, b, color] of strips) {
    const face = [
      [x, low, a],
      [x, low, b],
      [x, high, b],
      [x, high, a],
    ];
    quad4(out, surface, ...(x === endA ? face : face.toReversed()), color);
  }
}

function vaultedBody(out, level) {
  for (const x of archCenters) bridgeVault(out, x, level);
  for (const x of archCenters.slice(0, -1)) {
    const next = x + spanPitch;
    supportSpandrel(out, x + half, next - half, (p) => springing(p) - 0.12, level);
    pier(out, x + spanPitch * 0.5, level);
  }
  for (const [a, b] of [
    [endA, archCenters[0] - half],
    [archCenters.at(-1) + half, endB],
  ]) {
    const y = springing((a + b) * 0.5) - 0.06;
    supportSpandrel(out, a, b, () => y, level, true);
    endWall(out, a === endA ? a : b, y);
    abox(
      out,
      'stone',
      [a, -0.65, bankEdge(a, -1) + 0.05],
      [b, y, bankEdge(b, 1) - 0.06],
      mottledStone,
    );
    if (level >= 2)
      for (const side of [-1, 1])
        sidePanel(
          out,
          'granite',
          side,
          a,
          b,
          y - 0.18,
          y - 0.18,
          y + 0.04,
          y + 0.04,
          0.026,
          lightStone,
        );
  }
}

function lantern(out, x, side, level) {
  const z = bankEdge(x, side) - side * 0.75,
    y = grade(x) + 0.12,
    seg = level === 1 ? 4 : 8;
  const ring = (surface, layers, color, rotation = 0) =>
    lathe(
      out,
      surface,
      [x, z],
      layers.map(([dy, rx, rz]) => [y + dy, rx, rz]),
      seg,
      color,
      { rotation },
    );
  ring(
    'iron',
    [
      [0, 0.27, 0.25],
      [0.15, 0.23, 0.21],
      [0.41, 0.15, 0.14],
      [0.67, 0.11, 0.1],
      [2.9, 0.061, 0.061],
      [3.22, 0.095, 0.095],
    ],
    iron,
  );
  ring(
    'glass',
    [
      [3.24, 0.13, 0.13],
      [3.76, 0.23, 0.23],
    ],
    glass,
    Math.PI / 4,
  );
  ring(
    'iron',
    [
      [3.7, 0.24, 0.24],
      [3.84, 0.24, 0.24],
      [4.06, 0.1, 0.1],
      [4.16, 0.01, 0.01],
    ],
    iron,
    Math.PI / 4,
  );
  if (level < 2) return;
  ring(
    'iron',
    [
      [3.17, 0.1, 0.1],
      [3.29, 0.16, 0.16],
    ],
    iron,
    Math.PI / 4,
  );
  for (const [dx, dz] of [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ])
    beam(
      out,
      'iron',
      [x + dx * 0.099, y + 3.28, z + dz * 0.099],
      [x + dx * 0.166, y + 3.77, z + dz * 0.166],
      0.029,
      0.029,
      iron,
    );
  if (level === 3)
    for (const sign of [-1, 1])
      beam(
        out,
        'iron',
        [x - 0.24, y + 0.11, z + sign * 0.08],
        [x + 0.07, y + 0.48, z + sign * 0.11],
        0.105,
        0.08,
        iron,
      );
}

function carriageway(out, level) {
  const spans = deckProfile.slice(1).map(([x], i) => [deckProfile[i][0], x]);
  const walk = (side) => (x) => bankEdge(x, side) - side * WALK;
  for (const [a, b] of spans) {
    deckTop(out, a, b, walk(-1), walk(1), 0, road);
    for (const side of [-1, 1]) {
      const edge = (x) => bankEdge(x, side) - side * COURSE_INSIDE;
      const borders = side < 0 ? [edge, walk(-1)] : [walk(1), edge];
      deckTop(out, a, b, ...borders, 0.105, sidewalk);
      const w = walk(side);
      const curb = [
        [a, grade(a), w(a)],
        [b, grade(b), w(b)],
        [b, grade(b) + 0.105, w(b)],
        [a, grade(a) + 0.105, w(a)],
      ];
      quad4(out, 'granite', ...(side < 0 ? curb : curb.toReversed()), lightStone);
      solidCourse(out, 'brick', a, b, side, -0.38, 0.49, 0.46, red);
      solidCourse(out, 'granite', a, b, side, 0.95, 0.1, 0.41, lightStone);
      if (level === 0) solidCourse(out, 'brick', a, b, side, 0.11, 0.84, 0.34, red);
      else solidCourse(out, 'brick', a, b, side, 0.11, 0.23, 0.34, red);
    }
  }
  if (level === 0) return;
  const spacing = [0, 1.98, 0.75, 0.585][level];
  for (const side of [-1, 1]) {
    for (let x = endA + 0.18; x < endB - 0.17; x += spacing) {
      const b = Math.min(endB - 0.075, x + (level === 1 ? 0.92 : spacing * 0.62));
      solidCourse(out, 'brick', x, b, side, 0.34, 0.61, 0.32, red);
    }
    for (const x of archCenters.slice(0, -1).map((c) => c + spanPitch * 0.5))
      solidCourse(out, 'granite', x - 0.43, x + 0.43, side, 1.05, 0.14, 0.67, lightStone);
    for (const x of [-48, 0, 48]) lantern(out, x, side, level);
  }
}

function build(out, level) {
  vaultedBody(out, level);
  carriageway(out, level);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
