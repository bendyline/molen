/**
 * Disseny Hub Barcelona: the zinc "stapler" that reaches out over the square at both ends, with its
 * stair and window block, the glazed foyer under the long overhang and the glass wall under the short one.
 * +X runs along the building to the southeast end, +Z faces the paved square (southwest), y = 0 is the
 * square. Six glass lanterns light the rooms under the rising lawn deck in the northeast. Openings
 * and overhangs are measured in open photographs; roof levels, both ends of the bar and the deck under
 * the lanterns are set to the laser survey and the aerial images of Catalonia, the lanterns and the
 * roof lights in the square to OpenStreetMap (see reference-rights/open-review.md).
 */
import {
  beamPath,
  cross,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  zinc: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.12 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.79, metallic: 0.03 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.2, metallic: 0.15 },
};
const linear = (hex) =>
  [0, 2, 4].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const color = {
  zinc: linear('87898b'),
  under: linear('5d5e60'),
  dark: linear('2f3236'),
  frame: linear('b4b6b5'),
  glass: linear('6f9ab5'),
  deep: linear('33505c'),
  inner: linear('9fa04a'),
  roof: linear('a7a6a1'),
  stone: linear('c2beb2'),
  lantern: linear('86a596'),
  post: linear('34332f'),
  flashing: linear('c9c8c0'),
  panel: linear('39424f'),
};
const tint = (rgb, k) => rgb.map((v) => v * k);
const noise = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const minus = (a, b) => a.map((v, i) => v - b[i]);
const apart = (a, b) => Math.hypot(...minus(a, b));
const uv = [
  [0, 0],
  [1, 0],
  [0, 1],
];
function polygon(out, slot, input, rgb) {
  const points = input.filter((p, i) => apart(p, input[(i + 1) % input.length]) > 0.004);
  if (points.length < 3) return;
  if (points.length === 4) {
    quad(out, slot, points, normalFor(...points.slice(0, 3)), rgb);
    return;
  }
  for (let i = 1; i + 1 < points.length; i++) {
    const t = [points[0], points[i], points[i + 1]];
    if (Math.hypot(...cross(minus(t[1], t[0]), minus(t[2], t[0]))) < 1e-4) continue;
    out.addTriangle(slot, 'palette:#ffffff', t, normalFor(...t), uv, rgb);
  }
}

// The parts of the building are drawn on the scale of the first photograph solve, which took the
// mapped outline for its length. The laser survey and the aerial images show the building larger;
// `surveyed` carries every point to the surveyed size: x between these stops, y and z evenly.
const stops = [
  [-41.25, -43.05],
  [-3.1, -3.2],
  [28.6, 30.4],
  [40.8, 44.2],
];
const place = ([x, y, z]) => {
  const i = x < stops[1][0] ? 0 : x < stops[2][0] ? 1 : 2;
  const [[a, b], [c, d]] = [stops[i], stops[i + 1]];
  return [b + ((x - a) * (d - b)) / (c - a), y * 1.058, z * 1.017 + 0.47];
};
const surveyed = (out) => {
  const carry = (method) => (slot, ref, points, normal, map, rgb) => {
    const moved = points.map(place);
    const flat = Math.hypot(...cross(minus(moved[1], moved[0]), minus(moved[2], moved[0]))) < 1e-6;
    out[method](slot, ref, moved, flat ? normal : normalFor(...moved.slice(0, 3)), map, rgb);
  };
  return Object.fromEntries(
    ['addQuad', 'addTriangle', 'addConvexPolygon'].map((method) => [method, carry(method)]),
  );
};

// Main dimensions on that scale, metres. The skirt below y = 0 reaches the sloping ground.
const FOOT = -2.4;
const SQUARE = 10.4;
const LAWN = -9.85;
const FRONT = 17.4;
const ROOF = 29.1;
const TIP = [-41.25, ROOF];
const CHIN = [-35.9, 18.1];
const HEEL = [-9.5, 9.7];
const END = 28;
const SOFFIT = 8.65;
const DECK = 20.3;
const LID = 23.15;
const LIDEND = 35.7;
const GLASSEND = 33.5;
const lip = (y) => 39.2 + (1.6 * (y - SOFFIT)) / (DECK - SOFFIT);
const BLOCK = [-2.9, 28.6];
const STOREY = 4.84;
const RAKE = 0.627;
const crest = (x) =>
  x < 1.2 ? 27.6 - ((x + 2.9) * 2.94) / 4.1 : x < 16.7 ? 24.66 : 24.66 - RAKE * (x - 16.7);

/** Wall planes seen from outside: u to the right, v up. */
const planes = {
  square: (z) => ({ at: (u, v) => [u, v, z], side: 1 }),
  lawn: (z) => ({ at: (u, v) => [u, v, z], side: -1 }),
  east: (x) => ({ at: (u, v) => [typeof x === 'number' ? x : x(v), v, u], side: -1 }),
  west: (x) => ({ at: (u, v) => [typeof x === 'number' ? x : x(v), v, u], side: 1 }),
};
function wind(points, side) {
  const area = points.reduce((sum, [u, v], i) => {
    const [s, t] = points[(i + 1) % points.length];
    return sum + u * t - s * v;
  }, 0);
  return area * side > 0 ? points : [...points].reverse();
}
const paint = (out, slot, plane, points, rgb) =>
  polygon(
    out,
    slot,
    wind(points, plane.side).map(([u, v]) => plane.at(u, v)),
    rgb,
  );
function clip(points, axis, limit, sign) {
  const kept = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    const a = sign * (limit - p[axis]);
    const b = sign * (limit - q[axis]);
    if (a >= 0) kept.push(p);
    if (a * b < 0) kept.push(p.map((v, k) => v + ((q[k] - v) * a) / (a - b)));
  });
  return kept;
}
const cut = (points, axis, lo, hi) => clip(clip(points, axis, hi, 1), axis, lo, -1);
const tiers = {
  master: { course: STOREY / 8, sheet: 5.2, line: 0.055 },
  district: { course: STOREY / 2, sheet: 11, line: 0 },
  skyline: { course: 0, sheet: 0, line: 0 },
};
/** Convex piece of zinc wall in overlapping horizontal courses with staggered joints. */
function clad(out, tier, plane, points, shade = 1) {
  const { course, sheet, line } = tiers[tier];
  const rgb = tint(color.zinc, shade);
  if (!course) {
    paint(out, 'zinc', plane, points, rgb);
    return;
  }
  const heights = points.map(([, v]) => v);
  const [low, high] = [Math.min(...heights), Math.max(...heights)];
  for (let j = Math.floor(low / course + 1e-6); j * course < high - 1e-6; j++) {
    const row = cut(points, 1, j * course + line, (j + 1) * course);
    if (line)
      paint(out, 'zinc', plane, cut(points, 1, j * course, j * course + line), tint(rgb, 0.62));
    if (row.length < 3) continue;
    const spans = row.map(([u]) => u);
    const [from, to] = [Math.min(...spans), Math.max(...spans)];
    const shift = noise(j, 3) * sheet;
    for (let i = Math.floor((from - shift) / sheet); i * sheet + shift < to - 1e-6; i++) {
      const cell = cut(row, 0, i * sheet + shift, (i + 1) * sheet + shift);
      paint(out, 'zinc', plane, cell, tint(rgb, 0.955 + 0.09 * noise(i, j * 1.7)));
    }
  }
}
const rect = (u0, v0, u1, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];

/** Glass between u0 and u1 with uprights and level bars, set into or hung in front of a plane. */
function curtain(out, tier, plane, points, bays, bars, rgb) {
  paint(out, 'glass', plane, points, rgb);
  if (tier !== 'master') return;
  const us = points.map(([u]) => u);
  const [from, to] = [Math.min(...us), Math.max(...us)];
  const off = (u, v) => {
    const p = plane.at(u, v);
    const [a, b, c] = [plane.at(0, 0), plane.at(1, 0), plane.at(0, 1)];
    const n = cross(minus(b, a), minus(c, a));
    const size = Math.hypot(...n) * plane.side;
    return p.map((value, k) => value + (0.05 * n[k]) / size);
  };
  const strip = (piece) =>
    piece.length > 2 &&
    polygon(
      out,
      'zinc',
      wind(piece, plane.side).map(([u, v]) => off(u, v)),
      color.dark,
    );
  for (let i = 1; i < bays; i++) {
    const u = from + ((to - from) * i) / bays;
    strip(cut(points, 0, u - 0.04, u + 0.04));
  }
  for (const v of bars) strip(cut(points, 1, v - 0.05, v + 0.05));
}

function body(out, tier) {
  const square = planes.square(SQUARE);
  const lawn = planes.lawn(LAWN);
  const reach = [TIP, CHIN, HEEL, [HEEL[0], ROOF]];
  const chest = [
    [END, SOFFIT],
    [lip(SOFFIT), SOFFIT],
    [lip(DECK), DECK],
    [END, DECK],
  ];
  // Side to the square: hidden parts behind the stair block are left out
  clad(out, tier, square, reach);
  clad(out, tier, square, rect(HEEL[0], FOOT, BLOCK[0], ROOF));
  const slit = BLOCK[0] + 0.65;
  clad(
    out,
    tier,
    square,
    [
      [BLOCK[0], FOOT],
      [slit, FOOT],
      [slit, crest(slit)],
      [BLOCK[0], crest(BLOCK[0])],
    ],
    0.7,
  );
  for (const [a, b] of [
    [BLOCK[0], 1.2],
    [1.2, 16.7],
    [16.7, 20.8],
  ])
    clad(out, tier, square, [
      [a, crest(a + 1e-9)],
      [b, crest(b)],
      [b, ROOF],
      [a, ROOF],
    ]);
  clad(out, tier, square, rect(20.8, FOOT, END, ROOF));
  clad(out, tier, square, chest);
  clad(out, tier, square, rect(END, DECK, 29.6, LID));
  clad(out, tier, square, rect(END, LID, LIDEND, ROOF));
  // Side to the lawn
  clad(out, tier, lawn, reach);
  clad(out, tier, lawn, rect(HEEL[0], FOOT, END, DECK));
  clad(out, tier, lawn, rect(HEEL[0], DECK, 20.7, LID));
  clad(out, tier, lawn, rect(HEEL[0], LID, LIDEND, ROOF));
  clad(out, tier, lawn, chest);

  // Window band around the upper southeast corner, under the lid
  const blue = color.glass;
  curtain(out, tier, planes.square(SQUARE - 0.3), rect(29.6, DECK, GLASSEND, LID), 2, [], blue);
  curtain(out, tier, planes.lawn(LAWN + 0.3), rect(20.7, DECK, GLASSEND, LID), 7, [], blue);
  curtain(
    out,
    tier,
    planes.east(GLASSEND),
    rect(LAWN + 0.3, DECK, SQUARE - 0.3, LID),
    10,
    [],
    blue,
  );
  polygon(
    out,
    'zinc',
    [
      [29.6, DECK, SQUARE],
      [29.6, DECK, SQUARE - 0.3],
      [29.6, LID, SQUARE - 0.3],
      [29.6, LID, SQUARE],
    ],
    color.under,
  );
  polygon(
    out,
    'zinc',
    [
      [20.7, DECK, LAWN + 0.3],
      [20.7, DECK, LAWN],
      [20.7, LID, LAWN],
      [20.7, LID, LAWN + 0.3],
    ],
    color.under,
  );
  // Deck in front of the band and the sheltered underside of the lid
  const level = (slot, x0, x1, z0, z1, y, up, rgb) =>
    polygon(
      out,
      slot,
      up
        ? [
            [x0, y, z1],
            [x1, y, z1],
            [x1, y, z0],
            [x0, y, z0],
          ]
        : [
            [x0, y, z0],
            [x1, y, z0],
            [x1, y, z1],
            [x0, y, z1],
          ],
      rgb,
    );
  if (tier === 'skyline') level('roof', GLASSEND, lip(DECK), LAWN, SQUARE, DECK, true, color.roof);
  else {
    // Terrace on the jaw, a meter below its parapet
    const [low, e, w0, w1] = [DECK - 1, lip(DECK) - 0.45, LAWN + 0.45, SQUARE - 0.45];
    level('zinc', GLASSEND, lip(DECK), LAWN, w0, DECK, true, color.zinc);
    level('zinc', GLASSEND, lip(DECK), w1, SQUARE, DECK, true, color.zinc);
    level('zinc', e, lip(DECK), w0, w1, DECK, true, color.zinc);
    level('roof', GLASSEND, e, w0, w1, low, true, color.roof);
    paint(out, 'zinc', planes.square(w0), rect(GLASSEND, low, e, DECK), color.under);
    paint(out, 'zinc', planes.lawn(w1), rect(GLASSEND, low, e, DECK), color.under);
    paint(out, 'zinc', planes.west(e), rect(w0, low, w1, DECK), color.under);
    paint(out, 'zinc', planes.east(GLASSEND), rect(w0, low, w1, DECK), color.under);
  }
  level('roof', 20.7, GLASSEND, LAWN, LAWN + 0.3, DECK, true, color.roof);
  level('roof', 29.6, GLASSEND, SQUARE - 0.3, SQUARE, DECK, true, color.roof);
  level('zinc', GLASSEND, LIDEND, LAWN, SQUARE, LID, false, color.under);
  level('zinc', 20.7, GLASSEND, LAWN, LAWN + 0.3, LID, false, color.under);
  level('zinc', 29.6, GLASSEND, SQUARE - 0.3, SQUARE, LID, false, color.under);
  clad(out, tier, planes.east(LIDEND), rect(LAWN, LID, SQUARE, ROOF), 0.96);

  // Leaning southeast face with its long loggia
  const face = planes.east(lip);
  const [l0, l1, b0, b1] = [-9, 9.6, 10.6, 13.5];
  clad(out, tier, face, rect(LAWN, SOFFIT, SQUARE, b0), 0.96);
  clad(out, tier, face, rect(LAWN, b1, SQUARE, DECK), 0.96);
  clad(out, tier, face, rect(LAWN, b0, l0, b1), 0.96);
  clad(out, tier, face, rect(l1, b0, SQUARE, b1), 0.96);
  const back = 36.9;
  curtain(out, tier, planes.east(back), rect(l0, b0, l1, b1), 8, [], color.deep);
  level('concrete', back, lip(b0), l0, l1, b0, true, color.under);
  level('zinc', back, lip(b1), l0, l1, b1, false, color.under);
  polygon(
    out,
    'zinc',
    [
      [back, b0, l0],
      [lip(b0), b0, l0],
      [lip(b1), b1, l0],
      [back, b1, l0],
    ],
    color.under,
  );
  polygon(
    out,
    'zinc',
    [
      [lip(b0), b0, l1],
      [back, b0, l1],
      [back, b1, l1],
      [lip(b1), b1, l1],
    ],
    color.under,
  );
  // Underside and the tall glass wall under it
  level('zinc', END, lip(SOFFIT), LAWN, SQUARE, SOFFIT, false, color.under);
  const wall = planes.east(END);
  clad(out, tier, wall, rect(LAWN, FOOT, -8.8, SOFFIT), 0.8);
  clad(out, tier, wall, rect(9.9, FOOT, SQUARE, SOFFIT), 0.8);
  curtain(out, tier, wall, rect(-8.8, 0, 9.9, SOFFIT), 13, [3.7, 4.95], color.deep);
  paint(out, 'concrete', wall, rect(-8.8, FOOT, 9.9, 0), color.stone);

  // Northwest tip: slats over a glazed foot, both within a thin zinc rim
  const slope = (v) => CHIN[0] + ((TIP[0] - CHIN[0]) * (v - CHIN[1])) / (TIP[1] - CHIN[1]);
  const front = planes.west(slope);
  const inner = planes.west((v) => slope(v) + 0.35);
  const [n0, n1, f0, f1, f2] = [LAWN + 0.45, SQUARE - 0.45, CHIN[1] + 0.5, 21.9, ROOF - 0.5];
  paint(out, 'zinc', front, rect(LAWN, CHIN[1], SQUARE, f0), color.zinc);
  paint(out, 'zinc', front, rect(LAWN, f2, SQUARE, ROOF), color.zinc);
  paint(out, 'zinc', front, rect(LAWN, f0, n0, f2), color.zinc);
  paint(out, 'zinc', front, rect(n1, f0, SQUARE, f2), color.zinc);
  const rim = (a, b) => {
    const [p, q] = [a, b].map(([u, v]) => [front.at(u, v), inner.at(u, v)]);
    polygon(out, 'zinc', [p[0], q[0], q[1], p[1]], color.under);
  };
  const corners = rect(n0, f0, n1, f2);
  corners.forEach((p, i) => rim(p, corners[(i + 1) % 4]));
  curtain(out, tier, inner, rect(n0, f0, n1, f1), 10, [], blue);
  paint(out, 'zinc', inner, rect(n0, f1, n1, f2), color.dark);
  const slats = tier === 'master' ? 24 : tier === 'district' ? 8 : 0;
  for (let i = 1; i < slats; i++) {
    const u = n0 + ((n1 - n0) * i) / slats;
    const w = tier === 'master' ? 0.13 : 0.4;
    paint(
      out,
      'zinc',
      planes.west((v) => slope(v) + 0.12),
      rect(u - w, f1, u + w, f2),
      color.zinc,
    );
  }
  // Rising underside
  const steps = tier === 'master' ? 7 : 1;
  for (let i = 0; i < steps; i++) {
    const at = (k) => CHIN.map((v, axis) => v + ((HEEL[axis] - v) * k) / steps);
    const [a, b] = [at(i), at(i + 1)];
    polygon(
      out,
      'zinc',
      [
        [...a, LAWN],
        [...b, LAWN],
        [...b, SQUARE],
        [...a, SQUARE],
      ],
      tint(color.under, 0.93 + 0.14 * noise(i, 9)),
    );
  }
  // Foyer hung below it
  const under = (x) => CHIN[1] + ((HEEL[1] - CHIN[1]) * (x - CHIN[0])) / (HEEL[0] - CHIN[0]);
  const [x0, x1, y0, y1] = [-20.8, HEEL[0], SOFFIT, 9.35];
  box(out, 'zinc', [x0, y0, LAWN + 0.2], [x1, y1, SQUARE - 0.2], color.dark);
  const side = [
    [x0 + 0.15, y1],
    [x1, y1],
    [x1, under(x1)],
    [x0 + 0.15, under(x0 + 0.15)],
  ];
  curtain(out, tier, planes.square(SQUARE - 0.35), side, 7, [], blue);
  curtain(out, tier, planes.lawn(LAWN + 0.35), side, 7, [], blue);
  curtain(
    out,
    tier,
    planes.west(x0 + 0.15),
    rect(LAWN + 0.35, y1, SQUARE - 0.35, under(x0 + 0.15)),
    9,
    [],
    blue,
  );
  clad(out, tier, planes.west(HEEL[0]), rect(LAWN, FOOT, SQUARE, HEEL[1]), 0.8);

  // Roof behind a low parapet
  const [r0, r1, s0, s1, sunk] = [
    TIP[0] + 0.8,
    LIDEND - 0.45,
    LAWN + 0.45,
    SQUARE - 0.45,
    ROOF - 0.6,
  ];
  const outer = [
    [TIP[0], SQUARE],
    [LIDEND, SQUARE],
    [LIDEND, LAWN],
    [TIP[0], LAWN],
  ];
  const well = [
    [r0, s1],
    [r1, s1],
    [r1, s0],
    [r0, s0],
  ];
  outer.forEach((p, i) => {
    const k = (i + 1) % 4;
    const at = ([x, z], y) => [x, y, z];
    polygon(
      out,
      'zinc',
      [at(p, ROOF), at(outer[k], ROOF), at(well[k], ROOF), at(well[i], ROOF)],
      color.zinc,
    );
    polygon(
      out,
      'zinc',
      [at(well[i], ROOF), at(well[k], ROOF), at(well[k], sunk), at(well[i], sunk)],
      color.under,
    );
  });
  level('roof', r0, r1, s0, s1, sunk, true, color.roof);
}

const windows = [
  [
    [-2.1, 26.95],
    [-2.1, 24.26],
    [4.5, 19.74],
    [4.5, 22.34],
  ],
  ...[0, 1, 2].flatMap((k) =>
    [
      [
        [-2.1, 18.17],
        [-2.1, 15.6],
        [3.4, 15.6],
        [4.5, 14.92],
        [4.5, 17.57],
        [3.4, 18.17],
      ],
      [
        [5.6, 21.48],
        [5.6, 18.95],
        [10.4, 15.65],
        [12.1, 15.62],
        [12.1, 18.2],
        [10.4, 18.23],
      ],
      [
        [13.2, 18.25],
        [13.2, 15.7],
        [19.8, 17.3],
        [19.8, 18.22],
      ],
    ].map((points) => points.map(([u, v]) => [u, v - k * STOREY])),
  ),
  [
    [5.6, 6.95],
    [5.6, 4.45],
    [9.25, 4.45],
  ],
];
/** Convex halves of a bent window. */
function halves(points) {
  if (points.length !== 6) return [points];
  const bend = points[0][1] < points[2][1] + 3 ? 3.4 : 10.4;
  return [cut(points, 0, -99, bend), cut(points, 0, bend, 99)];
}

/** Stair and window block on the side of the square. */
function stairs(out, tier) {
  const front = planes.square(FRONT);
  const [left, right] = BLOCK;
  const open = 20.8;
  const piece = (a, b, low, high) =>
    clad(out, tier, front, [
      [a, low(a)],
      [b, low(b)],
      [b, high(b)],
      [a, high(a)],
    ]);
  const flat = (y) => () => y;
  piece(left, 1.2, flat(FOOT), (x) => crest(Math.min(x, 1.2 - 1e-9)));
  piece(1.2, 16.7, flat(FOOT), crest);
  piece(16.7, open, flat(FOOT), crest);
  // Raking bands between the open flights
  const head = (k) => (x) => 18.7 - k * STOREY - Math.min(Math.max(x - 23.1, 0), 3.35) * RAKE;
  const sill = (k) => (x) => 17.2 - k * STOREY - RAKE * (x - open);
  const knots = [open, 23.1, 26.45, right];
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 3; i++) piece(knots[i], knots[i + 1], head(k), k ? sill(k - 1) : crest);
  // Thickness of the bands, inner walls and flights
  const deep = FRONT - 0.35;
  const dark = tint(color.under, 0.8);
  const strip = (a, b, ya, yb, z0, z1, up, rgb, slot = 'zinc') =>
    polygon(
      out,
      slot,
      up
        ? [
            [a, ya, z1],
            [b, yb, z1],
            [b, yb, z0],
            [a, ya, z0],
          ]
        : [
            [a, ya, z0],
            [b, yb, z0],
            [b, yb, z1],
            [a, ya, z1],
          ],
      rgb,
    );
  polygon(
    out,
    'zinc',
    [
      [open, FOOT, FRONT],
      [open, FOOT, SQUARE],
      [open, crest(open), SQUARE],
      [open, crest(open), FRONT],
    ],
    dark,
  );
  const wide = tier === 'master' ? 3 : 1;
  for (let k = 0; k < 4; k++) {
    if (tier !== 'skyline') {
      for (let i = 0; i < 3; i++) {
        const [a, b] = [knots[i], knots[i + 1]];
        strip(a, b, head(k)(a), head(k)(b), deep, FRONT, false, dark);
        const top = k ? sill(k - 1) : crest;
        if (k) strip(a, b, top(a), top(b), deep, FRONT, true, color.zinc);
        polygon(
          out,
          'zinc',
          [
            [b, head(k)(b), deep],
            [a, head(k)(a), deep],
            [a, top(a), deep],
            [b, top(b), deep],
          ],
          dark,
        );
      }
      const end = (y) => [
        [right, head(k)(right), FRONT],
        [right, head(k)(right), deep],
        [right, y, deep],
        [right, y, FRONT],
      ];
      polygon(out, 'zinc', end((k ? sill(k - 1) : crest)(right)), color.zinc);
    }
    if (k > 2) continue;
    // One flight behind the band, one crossing it along the wall
    const drop = STOREY * 1.0;
    const foot = 16.2 - k * STOREY;
    const plate = (x0, x1, ya, yb, z0, z1) => {
      strip(x0, x1, ya, yb, z0, z1, true, color.dark, 'zinc');
      strip(x0, x1, ya - 0.3, yb - 0.3, z0, z1, false, dark);
      for (const [z, turn] of [
        [z0, false],
        [z1, true],
      ]) {
        const p = [
          [x0, ya - 0.3, z],
          [x1, yb - 0.3, z],
          [x1, yb, z],
          [x0, ya, z],
        ];
        polygon(out, 'zinc', turn ? p : p.reverse(), dark);
      }
      polygon(
        out,
        'zinc',
        [
          [x1, yb - 0.3, z1],
          [x1, yb - 0.3, z0],
          [x1, yb, z0],
          [x1, yb, z1],
        ],
        dark,
      );
    };
    plate(open, right, foot, foot - drop, 14.5, deep - 0.05);
    plate(open, right, foot - drop, foot, 11, 13.6);
    // Landing with its perforated guard
    const floor = foot + 0.35;
    const outer = 29.15;
    box(out, 'zinc', [right, floor - 0.3, 11], [outer, floor, FRONT], color.dark);
    const guard = floor + 1.45;
    const sheet = tint(color.under, 1.25);
    box(out, 'zinc', [outer - 0.12, floor, 11], [outer, guard, FRONT], sheet);
    box(out, 'zinc', [right, floor, FRONT - 0.12], [outer - 0.12, guard, FRONT], sheet);
    box(out, 'zinc', [right, floor, 11], [outer - 0.12, guard, 11.12], sheet);
    if (tier === 'master')
      for (let i = 1; i < 5; i++) {
        const z = 11 + (i * (FRONT - 11)) / 5;
        box(
          out,
          'zinc',
          [outer, floor - 0.1, z - 0.04],
          [outer + 0.06, guard, z + 0.04],
          color.dark,
        );
      }
  }
  // Northwest side with the glass slit beside the main wall
  const west = planes.west(left);
  clad(out, tier, west, rect(11.7, FOOT, FRONT, crest(left)), 0.94);
  paint(
    out,
    'glass',
    planes.west(left + 0.6),
    rect(SQUARE, FOOT, 11.7, crest(left + 0.6)),
    color.inner,
  );
  polygon(
    out,
    'zinc',
    [
      [left + 0.6, FOOT, 11.7],
      [left, FOOT, 11.7],
      [left, crest(left), 11.7],
      [left + 0.6, crest(left + 0.6), 11.7],
    ],
    dark,
  );
  if (tier === 'master')
    for (let y = STOREY; y < 25; y += STOREY)
      box(out, 'zinc', [left + 0.35, y - 0.3, SQUARE], [left + 0.6, y + 0.3, 11.7], color.dark);
  strip(left, left + 0.6, crest(left) - 0.02, crest(left + 0.6) - 0.02, SQUARE, 11.7, false, dark);
  // Raking roof
  strip(left, 1.2, crest(left), 24.66, SQUARE, FRONT, true, tint(color.zinc, 1.12));
  strip(1.2, 16.7, 24.66, 24.66, SQUARE, FRONT, true, color.zinc);
  strip(16.7, right, 24.66, crest(right), SQUARE, FRONT, true, color.zinc);
  if (tier !== 'skyline') {
    box(out, 'zinc', [19, 20.6, SQUARE], [20.6, 24.7, 12.6], color.zinc);
    strip(
      right,
      right + 0.02,
      24.66 - RAKE * 11.9 - 0.25,
      24.66 - RAKE * 11.9 - 0.25,
      SQUARE,
      FRONT,
      false,
      dark,
    );
  }
  strip(open, right, crest(open) - 0.25, crest(right) - 0.25, SQUARE, deep, false, dark);
  polygon(
    out,
    'zinc',
    [
      [right, crest(right) - 0.25, deep],
      [right, crest(right) - 0.25, SQUARE],
      [right, crest(right), SQUARE],
      [right, crest(right), deep],
    ],
    color.zinc,
  );

  for (const points of windows)
    for (const half of halves(points)) {
      const pane = planes.square(FRONT + 0.05);
      const us = half.map(([u]) => u);
      const width = Math.max(...us) - Math.min(...us);
      curtain(
        out,
        tier,
        pane,
        half,
        width < 2 ? 1 : width > 6.55 && half.length === 4 && us[0] < 0 ? 3 : 2,
        [],
        color.glass,
      );
    }
  if (tier === 'master')
    for (const points of windows)
      beamPath(
        out,
        'zinc',
        points.map(([u, v]) => [u, v, FRONT + 0.06]),
        0.13,
        0.16,
        color.frame,
        true,
      );
  // Dark folding gates along the foot
  const gates = tier === 'master' ? 8 : 1;
  for (let i = 0; i < gates; i++) {
    const [a, b] = [i, i + 1].map((n) => left + 0.3 + ((open - left - 0.3) * n) / gates);
    paint(
      out,
      'zinc',
      planes.square(FRONT + 0.05),
      rect(a + 0.03, FOOT, b - 0.03, 2.2),
      tint(color.under, 0.72),
    );
  }
  paint(out, 'zinc', planes.square(FRONT - 0.2), rect(open, FOOT, right, 2.0), color.dark);
  paint(out, 'zinc', planes.east(right - 0.1), rect(SQUARE, FOOT, FRONT - 0.2, 2.0), color.dark);

  strip(open, right, 2, 2, SQUARE, FRONT, true, dark);
  paint(out, 'zinc', planes.lawn(SQUARE), rect(END, FOOT, right - 0.1, 2), color.dark);

  // Open stair up the wall to the roof
  if (tier === 'skyline') return;
  const [a, b] = [
    [22.6, 20.9],
    [32.6, 27.25],
  ];
  const [z0, z1] = [SQUARE, 11.6];
  strip(a[0], b[0], a[1], b[1], z0, z1, true, color.dark);
  strip(a[0], b[0], a[1] - 0.3, b[1] - 0.3, z0, z1, false, color.dark);
  polygon(
    out,
    'zinc',
    [
      [a[0], a[1] - 0.3, z1],
      [b[0], b[1] - 0.3, z1],
      [b[0], b[1], z1],
      [a[0], a[1], z1],
    ],
    color.dark,
  );
  polygon(
    out,
    'zinc',
    [
      [b[0], b[1] - 0.3, z1],
      [b[0], b[1] - 0.3, z0],
      [b[0], b[1], z0],
      [b[0], b[1], z1],
    ],
    color.dark,
  );
  if (tier !== 'master') return;
  const n = wide * 14;
  for (let i = 0; i <= n; i += 2) {
    const [x, y] = a.map((v, k) => v + ((b[k] - v) * i) / n);
    box(out, 'zinc', [x - 0.03, y, z1 - 0.08], [x + 0.03, y + 1.1, z1 - 0.02], color.dark);
  }
  beamPath(
    out,
    'zinc',
    [
      [a[0], a[1] + 1.1, z1 - 0.05],
      [b[0], b[1] + 1.1, z1 - 0.05],
    ],
    0.07,
    0.07,
    color.dark,
  );
}

/** Long window box on the side of the lawn. */
function oriel(out, tier) {
  const far = LAWN - 2.6;
  const lawn = planes.lawn(far);
  const [x0, x1, x2, x3, x4] = [-15, 4.2, 7.4, 10.4, 14.1];
  const [y0, y1, y2, y3] = [12.6, 13.95, 16.3, 17.8];
  clad(out, tier, lawn, rect(x0, y1, x3, y3));
  clad(out, tier, lawn, [
    [x1, y1],
    [x2, y0],
    [x4, y0],
    [x4, y1],
  ]);
  curtain(out, tier, lawn, rect(x3, y1, x4, y2), 2, [], color.glass);
  curtain(
    out,
    tier,
    planes.lawn(far - 0.05),
    rect(-3.2, y1 + 1.1, -0.6, y3 - 0.1),
    2,
    [],
    color.glass,
  );
  curtain(out, tier, planes.east(x4), rect(far, y1, LAWN, y2), 1, [], color.deep);
  const slab = (a, b, ya, yb, up, rgb) =>
    polygon(
      out,
      'zinc',
      up
        ? [
            [a, ya, LAWN],
            [b, yb, LAWN],
            [b, yb, far],
            [a, ya, far],
          ]
        : [
            [a, ya, far],
            [b, yb, far],
            [b, yb, LAWN],
            [a, ya, LAWN],
          ],
      rgb,
    );
  slab(x0, x3, y3, y3, true, color.zinc);
  slab(x3, x4, y2, y2, true, color.zinc);
  slab(x0, x1, y1, y1, false, color.under);
  slab(x1, x2, y1, y0, false, color.under);
  slab(x2, x4, y0, y0, false, color.under);
  paint(out, 'zinc', planes.east(x4), rect(far, y0, LAWN, y1), color.zinc);
  paint(out, 'zinc', planes.east(x3), rect(far, y2, LAWN, y3), color.zinc);
  paint(out, 'zinc', planes.west(x0), rect(far, y1, LAWN, y3), color.zinc);
}

/** The two tilted concrete roof lights in the square. */
function lights(out, tier) {
  for (const { x, z, half, y, glazed } of [
    { x: 3.8, z: 28.2, half: 2.05, y: 1.8, glazed: true },
    { x: 17.3, z: 25.5, half: 2.7, y: 1.2, glazed: false },
  ]) {
    const lean = half * 0.85;
    const low = y - 1.4;
    const rise = half * 1.55;
    const base = [
      [-half, half],
      [half, half],
      [half, -half],
      [-half, -half],
    ].map(([a, b]) => [x + a, low, z + b]);
    const top = base.map(([a, , b], i) => {
      const east = i === 1 || i === 2;
      return [a - lean, y + (east ? rise * 1.55 : rise * 0.62), b];
    });
    base.forEach((p, i) => {
      const k = (i + 1) % 4;
      polygon(out, 'concrete', [p, base[k], top[k], top[i]], tint(color.stone, 0.95 + 0.04 * i));
    });
    polygon(out, 'concrete', top, color.stone);
    if (!glazed || tier === 'skyline') continue;
    const n = normalFor(...top.slice(0, 3));
    const middle = top[0].map((_, axis) => top.reduce((sum, p) => sum + p[axis], 0) / 4);
    const pane = top.map((p) =>
      p.map((v, axis) => middle[axis] + (v - middle[axis]) * 0.72 + n[axis] * 0.05),
    );
    polygon(out, 'glass', pane, color.deep);
  }
}

/** Solar panels on the roof in nineteen rows, with the skylight between them. */
function panels(out, tier) {
  const [from, step, wide, top] = [-39.8, 4.06, 3.6, 30.55];
  if (tier === 'skyline') {
    box(out, 'glass', [from, 30, -8.2], [from + 19 * step - 0.5, top, 9.9], color.panel);
    return;
  }
  for (let i = 0; i < 19; i++) {
    const x = from + i * step;
    const start = i === 12 || i === 13 ? -1.9 : -8.2;
    box(out, 'glass', [x, 30.1, start], [x + wide, top, 9.9], tint(color.panel, 0.95 + 0.1 * (i % 2)));
  }
  box(out, 'roof', [12.5, 30, -6.9], [15.5, 30.6, -3.9], color.flashing);
  box(out, 'glass', [13.2, 30.5, -6.2], [14.8, 30.7, -4.6], color.glass);
}

/** Glass lanterns on the lawn deck: middle of the mapped square [x, z] and level of the deck there. */
const lanterns = [
  [26.16, -34.33, 0.1],
  [26.35, -44.04, 0.15],
  [26.22, -53.82, 0.25],
  [26.07, -63.5, 0.8],
  [26.08, -73.31, 1.35],
  [25.95, -82.73, 1.95],
];
function lawnLights(out, tier) {
  const half = 1.86;
  for (const [x, z, deck] of lanterns) {
    const layer = (slot, reach, low, high, rgb) =>
      box(out, slot, [x - reach, low, z - reach], [x + reach, high, z + reach], rgb);
    const top = deck + 3;
    layer('concrete', half + 0.04, deck - 0.8, deck + 0.3, color.stone);
    layer('glass', half - 0.05, deck + 0.25, top - 0.22, color.lantern);
    layer('zinc', half, top - 0.24, top - 0.08, color.post);
    layer('zinc', half + 0.05, top - 0.08, top, color.flashing);
    if (tier === 'skyline') continue;
    const w = tier === 'master' ? 0.06 : 0.1;
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        box(
          out,
          'zinc',
          [x + a * (half - w) - w, deck + 0.28, z + b * (half - w) - w],
          [x + a * (half - w) + w, top - 0.2, z + b * (half - w) + w],
          color.post,
        );
    if (tier !== 'master') continue;
    // Joint between the two panes of each side
    for (const s of [-1, 1]) {
      const [n, f] = [half - 0.06, half - 0.02].map((v) => v * s).sort((p, q) => p - q);
      box(out, 'zinc', [x - 0.9, deck + 0.28, z + n], [x - 0.86, top - 0.2, z + f], color.dark);
      box(out, 'zinc', [x + n, deck + 0.28, z + 0.86], [x + f, top - 0.2, z + 0.9], color.dark);
    }
  }
}

function build(out, tier) {
  const building = surveyed(out);
  body(building, tier);
  stairs(building, tier);
  oriel(building, tier);
  panels(out, tier);
  lights(out, tier);
  lawnLights(out, tier);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
