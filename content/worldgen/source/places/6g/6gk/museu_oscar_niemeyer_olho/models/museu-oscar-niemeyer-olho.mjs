import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  shell: { slot: 'wall', graph: 'concrete_plain', roughness: 0.75 },
  core: { slot: 'wall', graph: 'tile_ceramic', roughness: 0.74 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.81 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const white = rgb('dedcd3'),
  soffit = rgb('cbc7bc'),
  paving = rgb('9d9c96'),
  yellow = rgb('e2b81f'),
  seam = rgb('8c7420'),
  ink = rgb('25231d'),
  lattice = rgb('56636e'),
  glass = ['27303a', '2b3540'].map(rgb);

// OSM way 171653980 gives the plan: 70.5 m long, 29.2 m deep. y = 0 is the level of the basin.
const HALF = 35.2,
  DEPTH = 14.6,
  CORNER = 16.7,
  RIM = 0.38,
  FOOT = -3.4;
/** The two curves that meet in the corners of the eye; the upper lid is much the rounder one. */
const low = (x) => CORNER - 0.25 - 3.75 * (1 - (x / HALF) ** 2);
const high = (x) => {
  const t = x / HALF;
  return CORNER + 0.25 + 10.65 * (0.8 * (1 - t * t) + 0.2 * (1 - t * t) ** 2);
};

/** The part of the slanted line x = c + k (y - CORNER) that lies on the glass. */
function clip(c, k) {
  const inside = (y) => {
    const x = c + k * (y - CORNER);
    return Math.abs(x) < HALF - 1.2 && y > low(x) + RIM && y < high(x) - RIM;
  };
  const steps = 160,
    y0 = CORNER - 5,
    dy = 17 / steps;
  let first, last;
  for (let i = 0; i <= steps; i++)
    if (inside(y0 + i * dy)) {
      first ??= y0 + i * dy;
      last = y0 + i * dy;
    }
  return last > first + 0.6 ? [first, last] : undefined;
}

function eye(out, detail) {
  const n = [14, 24, 44][detail];
  const xs = Array.from({ length: n + 1 }, (_, i) => -HALF + (2 * HALF * i) / n);
  for (let i = 0; i < n; i++) {
    const a = xs[i],
      b = xs[i + 1];
    const at = (x, y, z) => [x, y, z];
    quad4(
      out,
      'roof',
      at(a, high(a), DEPTH),
      at(b, high(b), DEPTH),
      at(b, high(b), -DEPTH),
      at(a, high(a), -DEPTH),
      white,
    );
    quad4(
      out,
      'shell',
      at(a, low(a), -DEPTH),
      at(b, low(b), -DEPTH),
      at(b, low(b), DEPTH),
      at(a, low(a), DEPTH),
      soffit,
    );
    for (const s of [-1, 1]) {
      const z = s * DEPTH,
        g = s * (DEPTH - 0.3);
      const face = (slot, za, zb, ya0, yb0, yb1, ya1, color) => {
        const p = [at(a, ya0, za), at(b, yb0, za), at(b, yb1, zb), at(a, ya1, zb)];
        quad4(out, slot, ...(s > 0 ? p : p.reverse()), color);
      };
      // Near the corners the two white edges run together.
      const mid = (x, y) => (high(x) - low(x) < 2 * RIM ? (high(x) + low(x)) / 2 : y);
      const la = mid(a, low(a) + RIM),
        lb = mid(b, low(b) + RIM),
        ha = mid(a, high(a) - RIM),
        hb = mid(b, high(b) - RIM);
      face('trim', z, z, low(a), low(b), lb, la, white);
      face('trim', z, z, ha, hb, high(b), high(a), white);
      if (ha - la > 1e-6 || hb - lb > 1e-6) {
        const p = [at(a, la, g), at(b, lb, g), at(b, hb, g), at(a, ha, g)].filter(
          (q, j, list) => j === 0 || Math.hypot(...q.map((v, k) => v - list[j - 1][k])) > 1e-6,
        );
        if (p.length > 3 && Math.hypot(...p[3].map((v, k) => v - p[0][k])) < 1e-6) p.pop();
        fan(out, 'glass', s > 0 ? p : p.reverse(), glass[i % 2]);
      }
      if (detail === 2) {
        // The glass sits a hand behind the white edge.
        face('shell', z, g, la, lb, lb, la, soffit);
        face('shell', g, z, ha, hb, hb, ha, soffit);
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = s * HALF;
    const p = [
      [x, low(x), DEPTH],
      [x, low(x), -DEPTH],
      [x, high(x), -DEPTH],
      [x, high(x), DEPTH],
    ];
    quad4(out, 'trim', ...(s > 0 ? p : p.reverse()), white);
  }
  if (detail) {
    // Diamond net of the glazing.
    const step = detail === 2 ? 3.2 : 6.4,
      k = 0.75,
      w = detail === 2 ? 0.07 : 0.11;
    for (let c = -48; c <= 48; c += step)
      for (const slope of [-k, k]) {
        const range = clip(c, slope);
        if (!range) continue;
        const [y0, y1] = range;
        const x = (y) => c + slope * (y - CORNER);
        for (const s of [-1, 1]) {
          const z = s * (DEPTH - 0.24);
          const p = [
            [x(y0) - w, y0, z],
            [x(y0) + w, y0, z],
            [x(y1) + w, y1, z],
            [x(y1) - w, y1, z],
          ];
          quad4(out, 'trim', ...(s > 0 ? p : p.reverse()), lattice);
        }
      }
    abox(out, 'shell', [-3, high(0) - 0.4, -2.6], [3, high(0) + 0.75, 2.6], white);
  }
}

/** One brush stroke of Niemeyer's drawing: a flat band along a polyline on an end wall. */
function stroke(out, F, points, width) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      nu = (-(b[1] - a[1]) / l) * width,
      ny = ((b[0] - a[0]) / l) * width;
    const taper = (j) => (j === 0 || j === points.length - 1 ? 0.35 : 1);
    const p = taper(i),
      q = taper(i + 1);
    quad4(
      out,
      'trim',
      F.P(a[0] - nu * p, a[1] - ny * p, 0.05),
      F.P(b[0] - nu * q, b[1] - ny * q, 0.05),
      F.P(b[0] + nu * q, b[1] + ny * q, 0.05),
      F.P(a[0] + nu * p, a[1] + ny * p, 0.05),
      ink,
    );
  }
}
function tower(out, detail) {
  // The support is a 10 by 20 m block whose long side runs under the eye, across its long axis.
  const top = low(5) + 0.5;
  abox(out, 'core', [-5, FOOT, -10], [5, top, 10], yellow, { bottom: false });
  if (!detail) return;
  abox(out, 'trim', [-5.03, 5.3, -10.03], [5.03, 5.42, 10.03], seam);
  for (const F of [facade([-5, 0], [0, 1]), facade([5, 0], [0, -1])]) {
    stroke(
      out,
      F,
      [
        [-9.2, 11.4],
        [-7.2, 11.1],
        [-5.6, 9.9],
        [-4.6, 8.5],
      ],
      0.32,
    );
    stroke(
      out,
      F,
      [
        [-8.4, 8.2],
        [-6.6, 8.5],
        [-5.6, 9.3],
        [-4.6, 8.6],
      ],
      0.26,
    );
    stroke(
      out,
      F,
      [
        [-4.4, 7.6],
        [-1.2, 7.8],
        [0.8, 8.9],
        [1.6, 10.6],
        [3.6, 11.4],
        [7.2, 12.5],
      ],
      0.36,
    );
    stroke(
      out,
      F,
      [
        [8.4, 4.9],
        [7.4, 4.3],
        [8.4, 2.4],
        [9.1, 0.3],
      ],
      0.3,
    );
    stroke(
      out,
      F,
      [
        [-6.2, 4.4],
        [-4.9, 3.2],
        [-4.6, 1.8],
        [-5.3, 0.4],
      ],
      0.3,
    );
    const ring = Array.from({ length: 9 }, (_, i) => [
      2.6 + 1.05 * Math.cos((i / 8) * Math.PI * 2),
      2.7 + 0.95 * Math.sin((i / 8) * Math.PI * 2),
    ]);
    for (let i = 0; i < 8; i++) stroke(out, F, [ring[i], ring[i + 1]], 0.75);
  }
  const E = facade([0, 10], [1, 0]);
  quad4(
    out,
    'glass',
    E.P(-1.5, 5.45, 0.05),
    E.P(1.5, 5.45, 0.05),
    E.P(1.5, 7.7, 0.05),
    E.P(-1.5, 7.7, 0.05),
    glass[0],
  );
}

/** White curved ramps on the mapped footbridges. The inner one bends round the tower ... */
const INNER = [
  // x, z, deck height
  [-6.05, 41.6, 3.35],
  [-6.2, 33.5, 3.9],
  [-1.6, 25.6, 4.5],
  [4.1, 20.7, 4.9],
  [10.6, 16.4, 5.0],
  [16.2, 12.4, 4.9],
  [19.8, 7.2, 4.5],
  [21, 1.6, 4.0],
  [19.8, -3.8, 3.4],
  [16.6, -7.2, 2.8],
  [12.4, -8.3, 2.3],
  [5, -8.4, 1.8],
];
/** ... and the outer one leaves it near the street and comes down to the path along the old museum. */
const OUTER = [
  [-6.2, 33.5, 3.86],
  [1, 29, 4.16],
  [7.5, 25.8, 4.1],
  [13.9, 22.4, 3.8],
  [21.6, 16.8, 3.1],
  [28, 10, 2.2],
  [31.6, 4.2, 1.6],
  [33, -2.8, 1],
  [31.4, -14.8, 0.35],
  [28.4, -26.3, 0],
  [27.8, -36.2, -0.25],
];
/** The parapets on the sides that face each other begin where the two ramps part, at x = 0. */
function ribbon(out, detail, RAMP, shared) {
  const pts = [];
  for (let i = 0; i + 1 < RAMP.length; i++) {
    const at = (j) => RAMP[Math.max(0, Math.min(RAMP.length - 1, j))];
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const parts = [1, 1, 3][detail];
    for (let k = 0; k < parts; k++) {
      const t = k / parts;
      pts.push(
        [0, 1, 2].map(
          (a) =>
            0.5 *
            (2 * p1[a] +
              (p2[a] - p0[a]) * t +
              (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t +
              (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t),
        ),
      );
    }
  }
  pts.push(RAMP.at(-1));
  const side = pts.map(([x, z], i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, x, z];
  });
  const at = (i, d, y) => {
    const [nx, nz, x, z] = side[i];
    return [x + nx * d, pts[i][2] + y, z + nz * d];
  };
  // The bridge's cross-section, clockwise seen along the way: trough with two parapets.
  const R = 2.6,
    r = 2.35,
    P = 0.95;
  const section = [
    [-R, -0.75],
    [-R, P],
    [-r, P],
    [-r, 0],
    [r, 0],
    [r, P],
    [R, P],
    [R, -0.75],
  ];
  for (let i = 0; i + 1 < pts.length; i++)
    for (let j = 0; j < section.length; j++) {
      const open = pts[i + 1][0] < 0.5 && pts[i][1] < 34 && pts[i][1] > 20;
      if (open && (shared > 0 ? j > 3 && j < 7 : j < 3)) continue;
      const [d0, y0] = section[j],
        [d1, y1] = section[(j + 1) % section.length];
      quad4(
        out,
        j === 3 ? 'slab' : 'shell',
        at(i, d0, y0),
        at(i, d1, y1),
        at(i + 1, d1, y1),
        at(i + 1, d0, y0),
        j === 3 ? paving : white,
      );
    }
  // End faces.
  for (const [i, turn] of [
    [0, false],
    [pts.length - 1, true],
  ])
    for (const p of [
      [
        [-R, -0.75],
        [R, -0.75],
        [R, 0],
        [-R, 0],
      ],
      [
        [-R, 0],
        [-r, 0],
        [-r, P],
        [-R, P],
      ],
      [
        [r, 0],
        [R, 0],
        [R, P],
        [r, P],
      ],
    ]) {
      if (i === 0 && shared < 0 && p[0][1] === 0 && p[0][0] < 0) continue;
      const q = p.map(([d, y]) => at(i, d, y));
      quad4(out, 'shell', ...(turn ? q.reverse() : q), white);
    }
}
function ramps(out, detail) {
  ribbon(out, detail, INNER, 1);
  ribbon(out, detail, OUTER, -1);
  // The street end stands on an abutment, the rest on slim round posts in the basin.
  extrude(
    out,
    'shell',
    [
      [-8.65, 41.6],
      [-3.45, 41.6],
      [-3.6, 36.5],
      [-8.8, 36.5],
    ],
    FOOT + 2,
    3.1,
    white,
  );
  if (detail === 0) return;
  for (const [x, z, h] of [
    [-4.3, 28.8, 4.1],
    [4.1, 20.7, 4.6],
    [12.4, 15.2, 4.6],
    [19.2, 8.4, 4.2],
    [20.6, -1.2, 3.3],
    [9.5, 24.8, 3.8],
    [19.8, 18.2, 3],
    [28, 10, 1.9],
  ])
    lathe(
      out,
      'shell',
      [x, z],
      [
        [FOOT, 0.38, 0.38],
        [h, 0.38, 0.38],
      ],
      detail === 2 ? 12 : 6,
      white,
      {
        capTop: false,
      },
    );
  // The branch from the ramp to the door in the east side.
  abox(out, 'slab', [-1.9, 4.6, 9.9], [1.9, 5.05, 21.4], paving);
  for (const x of [-2.15, 1.9]) abox(out, 'shell', [x, 4.3, 9.9], [x + 0.25, 5.95, 21], white);
}

const wrap = (detail, maxTriangles) =>
  layered(
    outward(
      (out) => {
        eye(out, detail);
        tower(out, detail);
        ramps(out, detail);
      },
      { grade: FOOT, maxTriangles },
    ),
    { over: ['slab', 'shell', 'core', 'roof', 'glass', 'trim'], grade: FOOT },
  );
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildMaster = wrap(2, 16000);
