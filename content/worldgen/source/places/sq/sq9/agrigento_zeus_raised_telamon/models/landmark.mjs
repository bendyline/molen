/**
 * The raised telamon beside the Temple of Olympian Zeus: a giant pieced together from rough old blocks
 * and smooth new stone, hung on shelves before a dark steel tower under a projecting cap, on two
 * low platforms edged with rusty steel. The front looks to -Z; y = 0 is the ground before it.
 * Tower, cap, platforms and every block are measured in one open photograph (see
 * reference-rights/open-review.md); the frame of 12 m gives the scale.
 */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';

export const surfaces = {
  stone: surface('wall', 'stone_limestone_raw', 0.98),
  repair: surface('trim', 'stone_limestone_raw', 0.92),
  support: surface('trim', 'metal_painted', 0.83),
  pad: surface('wall', 'concrete_plain', 0.96),
};
const color = palette({
  rough: 'cf9a57',
  pale: 'dcaf70',
  repair: 'c08a48',
  steel: '66686e',
  cap: '787b82',
  dark: '2c2c2e',
  rust: '5a4038',
  sand: 'd3b680',
  board: 'e4e4e0',
  red: 'b04a42',
});

// Local plan of the photograph: x to the viewer's right, z toward the viewer
const point = (x, y, z) => [-x, y, -z];
const PAD = 0.35;
const PLINTH = 0.95;
const FRAME = 12;
const HALF = 1.44;
const BACK = -1.1;
const CAP = { front: 1.49, height: 1.27 };

/**
 * The stones, traced in the frontal photograph: rows from bottom to top, each with its left and right
 * end [x, y, x, y]; then the depth of the middle before the tower, half the thickness, whether the
 * stone is new, and whether it goes without a shelf.
 */
const blocks = [
  [
    [
      [-0.7, 10.85, 0.58, 10.85],
      [-0.76, 11.39, 0.58, 11.39],
      [-0.7, 11.58, 0.56, 11.58],
    ],
    0.2,
    0.19,
    true,
    true,
  ], // plate behind the head
  [
    [
      [-1.22, 11.03, -0.68, 10.98],
      [-1.31, 11.28, -0.65, 11.2],
      [-1.25, 11.44, -0.78, 11.44],
      [-1.14, 11.58, -0.89, 11.58],
    ],
    1.0,
    0.42,
    false,
  ], // fist l
  [
    [
      [-1.1, 10.24, -0.68, 10.47],
      [-1.21, 10.6, -0.63, 10.64],
      [-1.26, 10.86, -0.61, 10.84],
      [-1.26, 11.1, -0.81, 11.1],
    ],
    0.72,
    0.4,
    true,
  ], // arm l
  [
    [
      [-0.67, 10.42, -0.35, 10.36],
      [-0.62, 10.63, -0.36, 10.59],
      [-0.59, 10.75, -0.48, 10.74],
    ],
    0.8,
    0.28,
    false,
    true,
  ], // chip
  [
    [
      [-0.52, 11.17, -0.26, 11.19],
      [-0.53, 11.28, -0.06, 11.26],
      [-0.51, 11.43, -0.06, 11.43],
      [-0.43, 11.51, -0.08, 11.52],
    ],
    0.86,
    0.4,
    false,
    true,
  ], // hair l
  [
    [
      [0.08, 10.97, 0.38, 10.94],
      [-0.05, 11.2, 0.46, 11.15],
      [-0.05, 11.41, 0.41, 11.35],
      [-0.06, 11.58, 0.26, 11.48],
    ],
    0.88,
    0.42,
    false,
    true,
  ], // hair r
  [
    [
      [-0.36, 10.54, 0.28, 10.55],
      [-0.36, 11.16, 0.29, 11.16],
    ],
    0.55,
    0.36,
    true,
    true,
  ], // neck
  [
    [
      [0.64, 11.1, 1.22, 11.16],
      [0.57, 11.3, 1.24, 11.33],
      [0.62, 11.45, 1.23, 11.44],
      [0.68, 11.5, 1.19, 11.48],
    ],
    0.86,
    0.4,
    false,
  ], // fist r
  [
    [
      [0.29, 10.46, 1.14, 10.15],
      [0.35, 10.59, 1.22, 10.46],
      [0.56, 10.84, 1.24, 10.77],
      [0.67, 11.06, 1.22, 11.05],
    ],
    0.72,
    0.42,
    true,
  ], // arm r
  [
    [
      [-0.93, 9.41, -0.04, 9.71],
      [-1.03, 9.63, -0.03, 9.79],
      [-1.1, 9.97, -0.03, 10.0],
      [-1.08, 10.08, -0.04, 10.15],
    ],
    0.68,
    0.48,
    false,
  ], // chest l
  [
    [
      [0.01, 9.81, 1.0, 9.37],
      [-0.0, 9.9, 1.13, 9.67],
      [0.0, 10.01, 1.14, 9.85],
      [0.05, 10.06, 0.95, 9.99],
    ],
    0.68,
    0.48,
    false,
  ], // chest r
  [
    [
      [-0.81, 8.69, 0.73, 8.99],
      [-0.92, 9.03, 0.76, 9.09],
      [-0.89, 9.29, 0.67, 9.3],
      [-0.79, 9.44, 0.56, 9.48],
      [-0.64, 9.53, 0.37, 9.53],
    ],
    0.68,
    0.48,
    false,
  ], // torso
  [
    [
      [-0.82, 8.34, -0.05, 8.33],
      [-0.84, 8.45, -0.04, 8.43],
      [-0.79, 8.67, -0.04, 8.68],
      [-0.74, 8.84, -0.05, 8.86],
      [-0.57, 8.94, -0.1, 8.94],
    ],
    0.64,
    0.42,
    false,
  ], // belly l
  [
    [
      [0.01, 8.33, 0.85, 8.07],
      [0.0, 8.52, 0.87, 8.28],
      [-0.01, 8.77, 0.82, 8.62],
      [-0.01, 8.93, 0.73, 8.84],
    ],
    0.66,
    0.44,
    true,
  ], // belly r
  [
    [
      [-0.9, 7.56, -0.05, 7.57],
      [-0.89, 7.74, -0.05, 7.86],
      [-0.86, 8.04, -0.14, 8.07],
      [-0.84, 8.21, -0.24, 8.21],
    ],
    0.62,
    0.42,
    true,
  ], // hip l
  [
    [
      [0.2, 7.61, 0.85, 7.56],
      [0.07, 7.75, 0.87, 7.7],
      [-0.04, 7.92, 0.84, 7.94],
      [-0.13, 8.09, 0.78, 8.1],
      [-0.18, 8.19, 0.7, 8.19],
    ],
    0.62,
    0.42,
    false,
  ], // hip r
  [
    [
      [-0.86, 6.78, -0.03, 6.76],
      [-0.9, 7.04, -0.04, 7.04],
      [-0.91, 7.34, -0.04, 7.34],
      [-0.88, 7.5, -0.08, 7.5],
    ],
    0.6,
    0.4,
    true,
  ], // thigh l1
  [
    [
      [0.05, 6.76, 0.86, 6.75],
      [0.02, 6.94, 0.92, 6.93],
      [0.02, 7.2, 0.94, 7.22],
      [0.07, 7.38, 0.9, 7.41],
      [0.18, 7.47, 0.79, 7.47],
    ],
    0.6,
    0.4,
    false,
  ], // thigh r1
  [
    [
      [-0.77, 6.07, -0.16, 6.09],
      [-0.82, 6.27, -0.11, 6.25],
      [-0.87, 6.53, -0.08, 6.44],
      [-0.87, 6.68, -0.19, 6.57],
      [-0.79, 6.77, -0.42, 6.67],
    ],
    0.56,
    0.36,
    false,
  ], // thigh l2
  [
    [
      [0.09, 6.06, 0.7, 6.12],
      [0.08, 6.27, 0.76, 6.31],
      [0.07, 6.56, 0.83, 6.55],
      [0.11, 6.69, 0.85, 6.67],
      [0.21, 6.73, 0.76, 6.73],
    ],
    0.56,
    0.36,
    false,
  ], // thigh r2
  [
    [
      [-0.06, 6.07, 0.17, 6.08],
      [-0.21, 6.17, 0.2, 6.22],
      [-0.12, 6.5, 0.2, 6.5],
      [0.02, 6.75, 0.2, 6.75],
    ],
    0.3,
    0.27,
    false,
  ], // lobe
  [
    [
      [-0.59, 5.4, -0.14, 5.38],
      [-0.67, 5.49, -0.12, 5.5],
      [-0.71, 5.73, -0.05, 5.66],
      [-0.72, 5.93, -0.05, 5.84],
      [-0.67, 5.99, -0.11, 5.88],
    ],
    0.52,
    0.32,
    false,
  ], // knee l
  [
    [
      [0.12, 5.41, 0.6, 5.37],
      [-0.05, 5.52, 0.63, 5.51],
      [-0.06, 5.71, 0.66, 5.77],
      [-0.04, 5.88, 0.68, 5.95],
      [0.17, 5.93, 0.63, 6.03],
    ],
    0.52,
    0.32,
    false,
  ], // knee r
  [
    [
      [-0.62, 4.68, -0.17, 4.69],
      [-0.66, 4.88, -0.12, 4.88],
      [-0.68, 5.23, -0.11, 5.22],
      [-0.66, 5.33, -0.13, 5.33],
    ],
    0.48,
    0.29,
    false,
  ], // shin l1
  [
    [
      [0.15, 4.69, 0.64, 4.67],
      [0.06, 4.99, 0.62, 4.95],
      [0.04, 5.27, 0.6, 5.28],
      [0.07, 5.38, 0.58, 5.38],
    ],
    0.48,
    0.29,
    true,
  ], // shin r1
  [
    [
      [-0.49, 3.98, -0.28, 3.98],
      [-0.57, 4.06, -0.24, 4.06],
      [-0.67, 4.36, -0.18, 4.36],
      [-0.7, 4.56, -0.16, 4.57],
      [-0.61, 4.64, -0.21, 4.64],
    ],
    0.46,
    0.27,
    false,
  ], // shin l2
  [
    [
      [0.22, 3.99, 0.53, 3.98],
      [0.17, 4.27, 0.57, 4.27],
      [0.14, 4.53, 0.61, 4.51],
      [0.15, 4.64, 0.58, 4.61],
    ],
    0.46,
    0.27,
    false,
  ], // shin r2
  [
    [
      [-0.5, 3.22, -0.09, 3.22],
      [-0.53, 3.4, -0.12, 3.4],
      [-0.54, 3.71, -0.2, 3.71],
      [-0.55, 3.9, -0.22, 3.9],
    ],
    0.5,
    0.32,
    true,
  ], // foot l
  [
    [
      [0.11, 3.22, 0.52, 3.22],
      [0.11, 3.37, 0.53, 3.4],
      [0.16, 3.54, 0.53, 3.57],
      [0.19, 3.73, 0.56, 3.74],
      [0.18, 3.89, 0.57, 3.89],
    ],
    0.5,
    0.32,
    false,
  ], // foot r
];

const noise = (a, b, c) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
  return v - Math.floor(v);
};
const tint = (rgb, k) => rgb.map((v) => v * k);
const blend = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const bulge = (v, power) => Math.sign(v) * Math.abs(v) ** power;

function box(out, slot, x0, x1, y0, y1, z0, z1, shade) {
  const ring = (y) => [point(x0, y, z0), point(x0, y, z1), point(x1, y, z1), point(x1, y, z0)];
  loft(out, slot, [ring(y0), ring(y1)], shade);
}

/** One stone: a rounded block that keeps the slanting edges of its front; old ones are chipped. */
function block(out, tier, [rows, middle, half, fresh], seed) {
  const at = (t) => {
    const k = Math.min(rows.length - 2, Math.floor(t * (rows.length - 1)));
    return rows[k].map((v, i) => mix(v, rows[k + 1][i], t * (rows.length - 1) - k));
  };
  const around = [8, 12, 18, 28][tier];
  const levels = [
    [0, 1],
    [0, 0.5, 1],
    [0, 0.14, 0.5, 0.86, 1],
    [0, 0.07, 0.24, 0.42, 0.6, 0.78, 0.93, 1],
  ][tier];
  const rough = !fresh && tier > 1;
  const rings = levels.map((t, row) => {
    const end = row === 0 || row === levels.length - 1;
    const [xl, yl, xr, yr] = at(t);
    // the coarsest level keeps the full width of the stone up to its ends
    const [wl, , wr] = at(tier ? t : mix(0.25, 0.75, t));
    const shrink = tier && end ? (fresh ? 0.98 : 0.94) : 1.02;
    return Array.from({ length: around }, (_, i) => {
      const a = (2 * Math.PI * (i + 0.5)) / around;
      const chip = rough ? 1 - 0.09 * noise(i, row, seed) : 1;
      const u = 0.5 + 0.5 * bulge(Math.sin(a), 0.62) * shrink * (rough ? 0.5 + chip / 2 : 1);
      const w = bulge(Math.cos(a), 0.62) * shrink * chip;
      const x = tier ? mix(xl, xr, u) : mix(wl, wr, u);
      const lift = rough && end ? 0.05 * (noise(i, row + 9, seed) - 0.5) : 0;
      const y = mix(yl, yr, u) + lift;
      return point(x, y, middle + half * w);
    });
  });
  const slot = fresh ? 'repair' : 'stone';
  const base = fresh ? color.repair : blend(color.rough, color.pale, 0.6 * noise(seed, 3, 7));
  if (!rough) {
    loft(out, slot, rings, base);
    return;
  }
  const put = (a, b, c, k) => {
    const normal = normalFor(a, b, c);
    const uv = (p) => (Math.abs(normal[1]) > 0.62 ? [p[0], p[2]] : [p[0] - 0.57 * p[2], p[1]]);
    const shade = tint(base, 0.84 + 0.26 * k);
    out.addTriangle(slot, 'palette:#ffffff', [a, b, c], normal, [uv(a), uv(b), uv(c)], shade);
  };
  for (let row = 1; row < rings.length; row++)
    for (let i = 0; i < around; i++) {
      const j = (i + 1) % around;
      const [low, high] = [rings[row - 1], rings[row]];
      const quad = [low[i], low[j], high[j], high[i]];
      put(quad[0], quad[1], quad[2], noise(i, row, seed + 40));
      put(quad[0], quad[2], quad[3], noise(i, row, seed + 41));
    }
  for (const [ring, top] of [
    [rings[0], false],
    [rings.at(-1), true],
  ]) {
    const center = [0, 1, 2].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / around);
    for (let i = 0; i < around; i++) {
      const j = (i + 1) % around;
      if (top) put(center, ring[i], ring[j], 0.5);
      else put(center, ring[j], ring[i], 0.5);
    }
  }
}

/** The carved face: broad cheeks, a long wedge of a nose, a thin mouth and a round chin; it has no eyes. */
function giantFace(out, tier) {
  const [x0, x1, y0, y1] = [-0.39, 0.34, 10.38, 11.06];
  const [columns, rows] = [
    [4, 3],
    [6, 6],
    [10, 12],
    [16, 22],
  ][tier];
  const bump = (v, at, wide) => Math.max(0, 1 - Math.abs(v - at) / wide);
  const depth = (u, v) => {
    const cheek = Math.sqrt(Math.max(0, 1 - (u * u) / 1.04));
    let z = 0.72 + 0.44 * cheek ** 0.8 * (0.66 + 0.34 * Math.min(1, v / 0.3) ** 0.6);
    if (tier < 2) return z;
    const up = (v - 0.44) / 0.56;
    if (up > 0)
      z += mix(0.17, 0.08, up) * Math.min(1, 2 * Math.max(0, 1 - Math.abs(u) / mix(0.38, 0.2, up)));
    z -= 0.05 * bump(v, 0.8, 0.3) * bump(Math.abs(u), 0.55, 0.4);
    z +=
      0.025 * bump(v, 0.36, 0.05) * bump(u, 0, 0.5) + 0.03 * bump(v, 0.24, 0.06) * bump(u, 0, 0.42);
    return z;
  };
  const at = (i, j) => {
    const [u, v] = [(2 * i) / columns - 1, j / rows];
    // a round chin below, straight cheeks above
    const wide = v < 0.34 ? Math.sqrt(1 - ((0.34 - v) / 0.4) ** 2) : 1;
    return point(mix(x0, x1, 0.5 + (u * wide) / 2), mix(y0, y1, v), depth(u, v));
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const quad = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      const front = [0, 0, -1];
      const [u, v] = [Math.abs((2 * (i + 0.5)) / columns - 1), (j + 0.5) / rows];
      const mouth = Math.abs(v - 0.3) < 0.024 && u < 0.47;
      const shade = tint(color.repair, tier > 1 ? (mouth ? 0.45 : 1) : 1);
      face(out, 'repair', [quad[0], quad[1], quad[2]], front, shade);
      face(out, 'repair', [quad[0], quad[2], quad[3]], front, shade);
    }
  // sides and chin back to the neck
  const rim = [];
  for (let j = rows; j > 0; j--) rim.push(at(0, j));
  for (let i = 0; i <= columns; i++) rim.push(at(i, 0));
  for (let j = 1; j <= rows; j++) rim.push(at(columns, j));
  const middle = point((x0 + x1) / 2, (y0 + y1) / 2, 0.7);
  for (let i = 0; i + 1 < rim.length; i++) {
    const [a, b] = [rim[i], rim[i + 1]];
    const deep = (p) => [p[0], p[1], -0.62];
    const look = [(a[0] + b[0]) / 2 - middle[0], (a[1] + b[1]) / 2 - middle[1], 0];
    face(out, 'repair', [a, b, deep(b), deep(a)], look, color.repair);
  }
}

function frame(out, tier) {
  const top = PLINTH + FRAME;
  const soffit = top - CAP.height;
  // Panels of the tower, one band above the other
  const bands = [1, 1, 8, 15][tier];
  for (let i = 0; i < bands; i++) {
    const [y0, y1] = [
      mix(PLINTH - 0.05, soffit, i / bands),
      mix(PLINTH - 0.05, soffit, (i + 1) / bands),
    ];
    const ring = (y) => [
      point(-HALF, y, BACK),
      point(HALF, y, BACK),
      point(HALF, y, 0),
      point(-HALF, y, 0),
    ];
    const [low, high] = [ring(y0), ring(y1)];
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      const look = [low[k][0] + low[j][0], 0, (low[k][2] + low[j][2]) / 2 - 0.55];
      face(
        out,
        'support',
        [low[k], low[j], high[j], high[k]],
        look,
        tint(color.steel, 0.94 + 0.12 * noise(i, k, 5)),
      );
    }
  }
  box(out, 'support', -HALF, HALF, soffit, top, BACK, CAP.front, color.cap);
}

/** Dark shelves and straps that carry the stones, from the tower to under each block. */
function shelves(out) {
  for (const [rows, middle, half, , bare] of blocks) {
    if (bare) continue;
    const [xl, yl, xr, yr] = rows[0];
    const ends = [0.12, 0.88].map((u) => [mix(xl, xr, u), mix(yl, yr, u)]);
    const front = middle + half * 0.3;
    const quad = (drop) => [
      point(ends[0][0], ends[0][1] - drop, -0.03),
      point(ends[0][0], ends[0][1] - drop, front),
      point(ends[1][0], ends[1][1] - drop, front),
      point(ends[1][0], ends[1][1] - drop, -0.03),
    ];
    loft(out, 'support', [quad(0.045), quad(0.015)], color.dark);
  }
  // cheek plate beside the chest, and the open grate between the thighs
  box(out, 'support', 0.8, 0.84, 9.25, 9.85, -0.03, 0.95, color.dark);
  box(out, 'support', -0.08, 0.07, 6.9, 8.3, -0.03, 0.035, color.dark);
}

function platforms(out, tier) {
  box(out, 'support', -3.72, 3.72, -1.2, PAD - 0.05, -2.3, 3.63, color.rust);
  box(out, 'pad', -3.7, 3.7, PAD - 0.05, PAD, -2.28, 3.61, color.sand);
  box(out, 'support', -1.83, 1.83, PAD - 0.05, PLINTH - 0.05, -1.4, 1.43, color.rust);
  box(out, 'pad', -1.81, 1.81, PLINTH - 0.05, PLINTH, -1.38, 1.41, color.sand);
  if (tier < 2) return;
  // Posts with ropes along the front and sides
  const line = [
    [-4, -2.6],
    [-4, 0.6],
    [-4, 3.95],
    [-1.35, 3.95],
    [1.35, 3.95],
    [4, 3.95],
    [4, 0.6],
    [4, -2.6],
  ];
  for (const [i, [x, z]] of line.entries()) {
    beam(out, 'support', point(x, -0.6, z), point(x, 1, z), 0.04, 0.04, color.dark);
    const next = line[i + 1];
    if (!next) continue;
    const steps = tier > 2 ? 6 : 3;
    for (let k = 0; k < steps; k++) {
      const at = (t) => point(mix(x, next[0], t), 0.95 - 0.5 * t * (1 - t), mix(z, next[1], t));
      beam(out, 'support', at(k / steps), at((k + 1) / steps), 0.02, 0.02, color.dark);
    }
  }
  // Two boards on slanting desks, and lamps for the evening
  for (const [x, turn] of [
    [-3.75, 0.16],
    [3.2, -0.05],
  ]) {
    for (const k of [-0.09, 0.09])
      beam(
        out,
        'support',
        point(x + k, -0.6, 4.2),
        point(x + k, 0.98, 4.12),
        0.07,
        0.07,
        color.dark,
      );
    const corner = (u, v, y) => point(x + u * Math.cos(turn), y, 4.15 + v + u * Math.sin(turn));
    const plate = (drop) => [
      corner(-0.44, -0.2, 1.36 - drop),
      corner(-0.44, 0.24, 0.98 - drop),
      corner(0.44, 0.24, 0.98 - drop),
      corner(0.44, -0.2, 1.36 - drop),
    ];
    loft(out, 'support', [plate(0.045), plate(0)], color.board);
    const band = [
      corner(-0.1, -0.215, 1.405),
      corner(0.44, -0.215, 1.405),
      corner(0.44, -0.165, 1.362),
      corner(-0.1, -0.165, 1.362),
    ];
    face(out, 'support', band, up, color.red);
  }
  for (const x of [-3.35, 3.55])
    box(out, 'support', x - 0.09, x + 0.09, PAD, PAD + 0.3, 3.2, 3.38, color.dark);
}

function build(out, tier) {
  platforms(out, tier);
  frame(out, tier);
  if (tier) shelves(out);
  for (const [i, b] of blocks.entries()) block(out, tier, b, i + 5);
  giantFace(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
