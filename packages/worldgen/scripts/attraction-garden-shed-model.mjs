/** 'attraction_garden_shed': a neighbourhood allotment's sage matchboard shed. Its felt pent
 * roof feeds a rain barrel, and a slatted potting bench holds a few seedlings and spare pots. */
import './install-deterministic-math.mjs';
import {
  box,
  lathe,
  linear,
  plate,
  sweep,
  triangle,
  tube,
  verticalFrame,
} from './attraction-structure-kit.mjs';
import { beam } from './authored-structure-mesh.mjs';
import { quad, tubePath } from './structure-mesh.mjs';

const palette = {
  sage: '#8aa58a',
  fadedSage: '#90a990',
  cream: '#efe8d4',
  blue: '#2f4f6f',
  blueRail: '#385976',
  iron: '#2b2b2b',
  pewter: '#58605e',
  glass: '#405963',
  felt: '#3e4245',
  concrete: '#b3afa7',
  bottle: '#2f5b3a',
  lid: '#354e3c',
  clay: '#b9653f',
  clayRim: '#c87950',
  clayInside: '#975338',
  soil: '#544438',
  timber: '#b48a5c',
  timberEdge: '#9e794f',
  leaf: '#719057',
};
const c = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));
const eave = (z) => 2.25 + z * (0.4 / 2.7);

// Draw the shallow V joints as part of the wall itself. Each board contributes three
// facets to the continuous perimeter and a matching fan across the pitched top and base.
function walls(out) {
  const sides = [
    [[-1.5, 1.1], [1.5, 1.1], 18, [0, 1]],
    [[1.5, 1.1], [1.5, -1.1], 14, [1, 0]],
    [[1.5, -1.1], [-1.5, -1.1], 18, [0, -1]],
    [[-1.5, -1.1], [-1.5, 1.1], 14, [-1, 0]],
  ];
  for (const [start, end, count, normal] of sides) {
    const at = (fraction, inset) =>
      start.map((v, k) => v + ((end[k] - v) * fraction) / count - inset * normal[k]);
    for (let i = 0; i < count; i++) {
      const points = [
        at(i, i === 0 ? 0 : 0.006),
        at(i + 0.06, 0),
        at(i + 0.94, 0),
        at(i + 1, i + 1 === count ? 0 : 0.006),
      ];
      const tint = i % 5 === 1 || i % 7 === 3 ? c.fadedSage : c.sage;
      for (let j = 1; j < points.length; j++) {
        const [ax, az] = points[j - 1],
          [bx, bz] = points[j];
        const a = [ax, 0.145, az],
          b = [bx, 0.145, bz];
        const topA = [ax, eave(az) + 0.012, az],
          topB = [bx, eave(bz) + 0.012, bz];
        const length = Math.hypot(bx - ax, bz - az);
        quad(out, 'boards', [a, b, topB, topA], [(az - bz) / length, 0, (bx - ax) / length], tint);
        triangle(out, 'boards', [topA, topB, [0, eave(0) + 0.012, 0]], tint);
        triangle(out, 'boards', [b, a, [0, 0.145, 0]], tint);
      }
    }
  }
}

function roofAndFooting(out) {
  box(out, 'stone', [-1.7, -0.3, -1.3], [1.7, 0.15, 1.3], c.concrete);
  sweep(
    out,
    'stone',
    [
      [1.29, -0.07],
      [1.84, -0.07],
      [1.84, 0.015],
      [1.29, 0.15],
    ],
    -1.02,
    0.08,
    c.concrete,
  );
  for (const x of [-1.49, 1.49]) {
    for (const z of [-1.09, 1.09]) {
      const a = z - 0.04,
        b = z + 0.04;
      sweep(
        out,
        'wood',
        [
          [a, 0.143],
          [b, 0.143],
          [b, eave(b) + 0.018],
          [a, eave(a) + 0.018],
        ],
        x - 0.04,
        x + 0.04,
        c.cream,
      );
    }
  }
  sweep(
    out,
    'roof',
    [
      [-1.35, 2.05],
      [1.35, 2.45],
      [1.35, 2.53],
      [-1.35, 2.13],
    ],
    -1.75,
    1.75,
    c.felt,
  );
  // A narrow, raised lap where each roll of felt covers the one below it.
  for (const z of [0.47, -0.43]) {
    sweep(
      out,
      'roof',
      [
        [z, eave(z) + 0.078],
        [z + 0.042, eave(z + 0.042) + 0.078],
        [z + 0.042, eave(z + 0.042) + 0.082],
        [z, eave(z) + 0.085],
      ],
      -1.748,
      1.748,
      c.felt,
    );
  }
  box(out, 'wood', [-1.735, 2.365, 1.307], [1.735, 2.467, 1.349], c.cream);
}

// Front-facing joinery patterns are laid out in world X and Y.
function frontPlate(out, part, z, outline, thickness, tint, holes = []) {
  const frame = { normal: [0, 0, 1], tangent: [1, 0, 0], point: (x, y, d) => [x, y, z + d] };
  plate(out, part, frame, outline, holes, thickness, tint);
}
const rectangle = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

function front(out) {
  const left = -0.895,
    right = -0.045;
  box(out, 'boards', [left, 0.15, 1.092], [right, 2.05, 1.128], c.blue);
  frontPlate(
    out,
    'wood',
    1.12,
    [
      [left - 0.058, 0.148],
      [left, 0.148],
      [left, 2.05],
      [right, 2.05],
      [right, 0.148],
      [right + 0.058, 0.148],
      [right + 0.058, 2.11],
      [left - 0.058, 2.11],
    ],
    0.06,
    c.cream,
  );
  frontPlate(
    out,
    'wood',
    1.132,
    [
      [-0.873, 0.44],
      [-0.067, 0.44],
      [-0.067, 0.53],
      [-0.75, 0.53],
      [-0.067, 1.69],
      [-0.067, 1.78],
      [-0.873, 1.78],
      [-0.873, 1.69],
      [-0.18, 1.69],
      [-0.873, 0.53],
    ],
    0.024,
    c.blueRail,
  );
  for (const y of [0.485, 1.735]) {
    frontPlate(
      out,
      'fittings',
      1.15,
      [
        [-0.914, y - 0.024],
        [-0.71, y - 0.015],
        [-0.682, y],
        [-0.71, y + 0.015],
        [-0.914, y + 0.024],
      ],
      0.014,
      c.iron,
    );
    tube(out, 'fittings', [-0.895, y - 0.039, 1.16], [-0.895, y + 0.039, 1.16], 0.013, c.pewter);
  }
  box(out, 'fittings', [-0.179, 1.03, 1.124], [-0.123, 1.165, 1.14], c.iron);
  tubePath(
    out,
    'fittings',
    [
      [-0.15, 1.14, 1.135],
      [-0.15, 1.14, 1.183],
      [-0.23, 1.13, 1.187],
    ],
    0.014,
    c.iron,
    8,
  );

  const panes = [];
  for (const [x0, x1] of [
    [0.355, 0.653],
    [0.677, 0.975],
  ]) {
    for (const [y0, y1] of [
      [1.14, 1.338],
      [1.362, 1.56],
    ])
      panes.push(rectangle(x0, y0, x1, y1));
  }
  box(out, 'fittings', [0.326, 1.115, 1.102], [1.004, 1.585, 1.124], c.glass);
  frontPlate(out, 'wood', 1.129, rectangle(0.315, 1.1, 1.015, 1.6), 0.054, c.cream, panes);
  box(out, 'wood', [0.277, 1.065, 1.095], [1.053, 1.107, 1.205], c.cream);
}

function waterButt(out) {
  const center = [1.43, -1.66];
  for (const x of [1.28, 1.58]) {
    box(out, 'stone', [x - 0.103, -0.04, -1.92], [x + 0.103, 0.2, -1.4], c.concrete);
  }
  lathe(
    out,
    'fittings',
    [
      [0, 0.198],
      [0.238, 0.198],
      [0.267, 0.235],
      [0.284, 0.39],
      [0.294, 0.4],
      [0.294, 0.422],
      [0.286, 0.431],
      [0.293, 0.79],
      [0.3, 0.798],
      [0.3, 0.82],
      [0.29, 0.829],
      [0.276, 1.023],
      [0.296, 1.033],
      [0.296, 1.076, 'fittings', c.lid],
      [0.252, 1.1, 'fittings', c.lid],
      [0, 1.1, 'fittings', c.lid],
    ],
    16,
    c.bottle,
    { center },
  );
  tubePath(
    out,
    'fittings',
    [
      [1.69, 0.34, -1.66],
      [1.79, 0.34, -1.66],
      [1.81, 0.288, -1.66],
    ],
    0.019,
    c.pewter,
    8,
  );
  box(out, 'fittings', [1.727, 0.351, -1.7], [1.754, 0.375, -1.62], c.iron);
  // An open trough tucked under the felt drip empties through a swan-neck into the lid.
  sweep(
    out,
    'fittings',
    [
      [-1.452, 2.077],
      [-1.443, 2.077],
      [-1.424, 2.029],
      [-1.389, 2.014],
      [-1.357, 2.028],
      [-1.338, 2.061],
      [-1.329, 2.057],
      [-1.348, 2.013],
      [-1.39, 1.999],
      [-1.432, 2.015],
    ],
    -1.735,
    1.735,
    c.pewter,
  );
  tubePath(
    out,
    'fittings',
    [
      [1.43, 2.005, -1.39],
      [1.43, 1.91, -1.39],
      [1.43, 1.79, -1.51],
      [1.43, 1.09, -1.51],
    ],
    0.037,
    c.pewter,
    8,
  );
}

function pot(out, x, z, base, diameter, height, planted) {
  const r = diameter / 2;
  const floor = planted ? height * 0.83 : 0.023;
  lathe(
    out,
    'fittings',
    [
      [0, base],
      [r * 0.61, base],
      [r * 0.91, base + height * 0.76],
      [r, base + height * 0.78],
      [r, base + height, 'fittings', c.clayRim],
      [r * 0.86, base + height, 'fittings', c.clayRim],
      [r * (planted ? 0.82 : 0.53), base + floor, 'fittings', c.clayInside],
      [0, base + floor, 'fittings', planted ? c.soil : c.clayInside],
    ],
    diameter < 0.2 ? 10 : 12,
    c.clay,
    { center: [x, z] },
  );
  if (planted) {
    const y = base + floor;
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4 + z,
        dx = Math.cos(a),
        dz = Math.sin(a);
      const point = (length, side, rise) => [
        x + dx * length - dz * side,
        y + rise,
        z + dz * length + dx * side,
      ];
      // A folded leaf, thickest at its midrib and tapering at both ends.
      const root = point(0, 0, -0.005),
        tip = point(r * 0.83, 0, 0.092 + 0.012 * i);
      const left = point(r * 0.52, 0.023, 0.079),
        right = point(r * 0.52, -0.023, 0.079);
      const ridge = point(r * 0.48, 0, 0.094),
        underside = point(r * 0.48, 0, 0.074);
      const outline = [root, left, tip, right];
      for (let k = 0; k < 4; k++) {
        const next = outline[(k + 1) % 4];
        triangle(out, 'fittings', [outline[k], next, ridge], c.leaf);
        triangle(out, 'fittings', [next, outline[k], underside], c.leaf);
      }
    }
    beam(
      out,
      'wood',
      [x + r * 0.4, y - 0.006, z],
      [x + r * 0.7, y + 0.164, z + 0.02],
      0.023,
      0.008,
      c.cream,
    );
  }
}

function bench(out) {
  for (const x of [-2.105, -1.628]) {
    for (const z of [-0.823, 0.823]) {
      box(
        out,
        'wood',
        [x - 0.033, x > -1.7 ? 0.148 : -0.02, z - 0.033],
        [x + 0.033, 0.856, z + 0.033],
        c.timberEdge,
      );
    }
    box(out, 'wood', [x - 0.022, 0.761, -0.874], [x + 0.022, 0.862, 0.874], c.timber);
  }
  for (const z of [-0.816, 0.816]) {
    box(out, 'wood', [-2.132, 0.243, z - 0.025], [-1.601, 0.313, z + 0.025], c.timberEdge);
  }
  for (let i = 0; i < 4; i++) {
    const x = -2.126 + i * 0.137;
    box(out, 'wood', [x, 0.312, -0.85], [x + 0.116, 0.344, 0.85], c.timber);
  }
  for (let i = 0; i < 3; i++) {
    const x = -2.17 + i * 0.201;
    box(out, 'wood', [x, 0.854, -0.9], [x + 0.198, 0.9, 0.9], c.timber);
  }
  pot(out, -1.75, -0.74, 0.899, 0.21, 0.18, false);
  pot(out, -2.01, -0.42, 0.899, 0.17, 0.15, false);
  pot(out, -1.78, -0.15, 0.899, 0.25, 0.225, true);
  pot(out, -1.82, 0.28, 0.899, 0.19, 0.17, true);
  pot(out, -2.0, 0.61, 0.899, 0.16, 0.15, false);
  pot(out, -1.9, 1.1, -0.005, 0.25, 0.22, false);
  pot(out, -2.15, 1.23, -0.005, 0.19, 0.17, false);
}

function tools(out) {
  // The three heads rest on the grass. Each shaft leans back to the siding.
  for (const [z, height, kind] of [
    [0.65, 1.12, 'spade'],
    [0.17, 1.07, 'fork'],
    [-0.46, 1.5, 'rake'],
  ]) {
    const frame = verticalFrame([1.84, 0, z], [1, 0, 0]);
    const teeth = kind === 'rake' ? 9 : 4;
    const width = kind === 'rake' ? 0.36 : 0.17;
    const shoulder = kind === 'rake' ? 0.087 : 0.22;
    const head = [
      [-width / 2, shoulder],
      [width / 2, shoulder],
    ];
    for (let i = 0; i < teeth; i++) {
      const edge = width / 2 - (i * width) / teeth;
      head.push([edge, 0.009], [edge - 0.012, 0.005], [edge - 0.016, shoulder - 0.03]);
      if (i + 1 < teeth) head.push([edge - width / teeth, shoulder - 0.03]);
    }
    plate(
      out,
      'fittings',
      frame,
      kind === 'spade'
        ? [
            [-0.101, 0.255],
            [0.101, 0.255],
            [0.087, 0.074],
            [0, 0.002],
            [-0.087, 0.074],
          ]
        : head,
      [],
      0.017,
      c.pewter,
    );
    const heel = [1.842, kind === 'rake' ? 0.077 : 0.207, z];
    const grip = [1.516, height, z + 0.052];
    tube(out, 'wood', heel, grip, 0.018, c.timber, 8);
    if (kind !== 'rake') {
      const hand = verticalFrame(grip, [1, 0, 0]);
      plate(
        out,
        'fittings',
        hand,
        [
          [-0.022, -0.024],
          [0.022, -0.024],
          [0.077, 0.103],
          [0.071, 0.139],
          [-0.071, 0.139],
          [-0.077, 0.103],
        ],
        [
          [
            [-0.016, 0.032],
            [0.016, 0.032],
            [0.054, 0.105],
            [-0.054, 0.105],
          ],
        ],
        0.03,
        c.iron,
      );
    }
  }
}

function build(out) {
  walls(out);
  roofAndFooting(out);
  front(out);
  waterButt(out);
  bench(out);
  tools(out);
}

export const gardenShed = {
  id: 'attraction_garden_shed',
  recipe: 'attraction-garden-shed-model.mjs',
  title: 'Community garden tool shed',
  category: 'garden-shed',
  brief:
    'Cream edging picks out the sage matchboards, blue ledged door and four-pane sash. A potting bench with seedlings runs down the left side, and the low rear eave feeds a ribbed green rain barrel.',
  origin:
    'The slab center is at ground level in XZ. Its footing reaches Y=-0.30 m and its top is at 0.15 m. The door faces +Z.',
  scaleBasis:
    'A 3.0 by 2.2 m shed on a 3.4 by 2.6 m slab, with eaves falling from 2.45 to 2.05 m. The potting bench is 1.8 m long and 0.9 m high.',
  palette,
  surfaces: {
    stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
    boards: { graph: 'wood_vertical', slot: 'wall', roughness: 0.85, metallic: 0 },
    wood: {
      graph: 'wood_plain',
      slot: 'trim',
      projection: 'long-edge',
      roughness: 0.81,
      metallic: 0,
    },
    roof: { graph: 'membrane', slot: 'roof', roughness: 0.94, metallic: 0 },
    fittings: { name: 'garden-shed-satin', slot: 'trim', roughness: 0.54, metallic: 0 },
  },
  maxRelief: 0.3,
  hostPlacement: {
    overrideSize: [8, 6],
    surface: 'grass',
    notes:
      'Place at the back of the 18 by 14 m garden, door toward the beds. Leave working space along the left of the bench and a path to the rear tap.',
  },
  limits: 'Static exterior with a closed door, opaque tinted panes and a sealed rain barrel.',
  qaCameras: [
    { name: 'eye-30m', position: [-6, 1.65, 29.4], lookAt: [-0.1, 1.25, 0] },
    { name: 'potting-bench', position: [-4.95, 1.68, 1.36], lookAt: [-1.83, 0.77, 0] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 1.1, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
