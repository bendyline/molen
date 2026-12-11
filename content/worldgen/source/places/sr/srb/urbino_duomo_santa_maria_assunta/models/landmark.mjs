import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, wallFace, opening } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.74 },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};
const C = {
    brick: rgb('eee3d3'),
    stone: rgb('ece8da'),
    roof: rgb('c1a992'),
    lead: rgb('535a60'),
    dark: rgb('434a45'),
    glass: rgb('69787e'),
  },
  floor = 6.4;
const ring = [
  [-17.18, 30.99],
  [-16.8, 18.29],
  [-21.44, 17.86],
  [-21.03, 5.38],
  [-15.93, -29.34],
  [-13.25, -28.85],
  [-5.56, -28.42],
  [-5.19, -30.43],
  [-3.72, -32.38],
  [-0.76, -33.02],
  [2.14, -32.56],
  [4.06, -31.3],
  [5.55, -28.47],
  [12.39, -29.43],
  [20.9, -29.33],
  [21.17, -19.78],
  [20.82, -12.98],
  [21.39, 4.81],
  [15.92, 4.72],
  [16.22, 19.06],
  [14.08, 19.36],
  [13.55, 30.99],
  [-4.91, 31.43],
].reverse();
function face(o, k, p, n, color = C[k]) {
  if (n && normalFor(...p.slice(0, 3)).reduce((s, v, i) => s + v * n[i], 0) < 0) p.reverse();
  quad(o, k, p, normalFor(...p.slice(0, 3)), color);
}
function tri(o, k, p, n, color = C[k]) {
  if (n && normalFor(...p).reduce((s, v, i) => s + v * n[i], 0) < 0) p.reverse();
  o.addTriangle(
    k,
    'palette:#ffffff',
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}
function cylinder(o, k, x, z, r, y0, y1, n) {
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    face(
      o,
      k,
      [
        [x + r * Math.cos(a), y0, z + r * Math.sin(a)],
        [x + r * Math.cos(b), y0, z + r * Math.sin(b)],
        [x + r * Math.cos(b), y1, z + r * Math.sin(b)],
        [x + r * Math.cos(a), y1, z + r * Math.sin(a)],
      ],
      [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
    );
  }
}
function radial(o, k, x, z, p, n) {
  for (let j = 1; j < p.length; j++)
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n,
        b = (2 * Math.PI * (i + 1)) / n,
        [r0, y0] = p[j - 1],
        [r1, y1] = p[j],
        q = [
          [x + r0 * Math.cos(a), y0, z + r0 * Math.sin(a)],
          [x + r0 * Math.cos(b), y0, z + r0 * Math.sin(b)],
          [x + r1 * Math.cos(b), y1, z + r1 * Math.sin(b)],
          [x + r1 * Math.cos(a), y1, z + r1 * Math.sin(a)],
        ];
      if (r1 === 0) tri(o, k, q.slice(0, 3), [Math.cos((a + b) / 2), 1, Math.sin((a + b) / 2)]);
      else face(o, k, q, [Math.cos((a + b) / 2), r0 - r1, Math.sin((a + b) / 2)]);
    }
}
function gable(o, x0, x1, z0, z1, y, ridge, tier) {
  const xm = (x0 + x1) / 2;
  face(
    o,
    'roof',
    [
      [x0 - 0.2, y, z0 - 0.2],
      [x0 - 0.2, y, z1 + 0.2],
      [xm, ridge, z1 + 0.2],
      [xm, ridge, z0 - 0.2],
    ],
    [-1, 1, 0],
  );
  face(
    o,
    'roof',
    [
      [xm, ridge, z0 - 0.2],
      [xm, ridge, z1 + 0.2],
      [x1 + 0.2, y, z1 + 0.2],
      [x1 + 0.2, y, z0 - 0.2],
    ],
    [1, 1, 0],
  );
  for (const [z, s] of [
    [z0, -1],
    [z1, 1],
  ])
    tri(
      o,
      'brick',
      [
        [x0, y, z],
        [x1, y, z],
        [xm, ridge, z],
      ],
      [0, 0, s],
    );
  if (tier > 0) beam(o, 'roof', [xm, ridge + 0.05, z0], [xm, ridge + 0.05, z1], 0.2, 0.24, C.roof);
}
function statue(o, x, y, z, tier) {
  const n = tier > 1 ? 8 : 4;
  box(o, 'stone', [x - 0.55, y, z - 0.5], [x + 0.55, y + 0.45, z + 0.5], C.stone);
  radial(
    o,
    'stone',
    x,
    z,
    [
      [0.55, y + 0.45],
      [0.4, y + 1.0],
      [0.32, y + 1.95],
      [0.43, y + 2.05],
      [0.23, y + 2.2],
    ],
    n,
  );
  radial(
    o,
    'stone',
    x,
    z,
    [
      [0.22, y + 2.15],
      [0.31, y + 2.4],
      [0.25, y + 2.65],
      [0, y + 2.75],
    ],
    n,
  );
  if (tier > 1) {
    beam(o, 'stone', [x - 0.28, y + 1.9, z], [x - 0.6, y + 1.15, z + 0.15], 0.2, 0.23, C.stone);
    beam(o, 'stone', [x + 0.28, y + 1.9, z], [x + 0.63, y + 1.7, z + 0.1], 0.2, 0.23, C.stone);
  }
}
function front(o, tier) {
  const z = 31.45,
    x0 = -17.1,
    x1 = 13.5,
    mid = -1.8,
    y0 = floor,
    yl = floor + 15.5,
    yh = floor + 24.6;
  // Separate wall strips leave the three deep entrance panels visible.
  const doors = [-11.6, mid, 8.0],
    widths = [2.7, 3.4, 2.7];
  let edge = x0;
  for (let i = 0; i < 3; i++) {
    const x = doors[i],
      r = widths[i] / 2;
    box(o, 'stone', [edge, y0, z - 0.6], [x - r, yl, z], C.stone);
    box(o, 'stone', [x - r, y0 + 5.1, z - 0.6], [x + r, yl, z], C.stone);
    face(
      o,
      'dark',
      [
        [x - r, y0, z - 0.28],
        [x + r, y0, z - 0.28],
        [x + r, y0 + 5.1, z - 0.28],
        [x - r, y0 + 5.1, z - 0.28],
      ],
      [0, 0, 1],
    );
    for (const s of [-1, 1])
      face(
        o,
        'stone',
        [
          [x + s * r, y0, z - 0.28],
          [x + s * r, y0, z + 0.03],
          [x + s * r, y0 + 5.1, z + 0.03],
          [x + s * r, y0 + 5.1, z - 0.28],
        ],
        [s, 0, 0],
      );
    edge = x + r;
  }
  box(o, 'stone', [edge, y0, z - 0.6], [x1, yl, z], C.stone);
  box(o, 'stone', [mid - 8, y0 + 15.5, z - 0.65], [mid + 8, yh, z], C.stone);
  tri(
    o,
    'stone',
    [
      [mid - 8, yh, z],
      [mid + 8, yh, z],
      [mid, yh + 4.25, z],
    ],
    [0, 0, 1],
  );
  for (const [a, b] of [
    [x0, mid - 8],
    [mid + 8, x1],
  ])
    tri(
      o,
      'stone',
      [
        [a, yl, z],
        [b, yl, z],
        [a < mid ? b : a, yl + 5.0, z],
      ],
      [0, 0, 1],
    );
  if (tier === 0) return;
  for (const [y, left, right, depth] of [
    [yl - 0.4, x0, x1, 0.45],
    [yl, x0, x1, 0.65],
    [yh - 0.35, mid - 8.2, mid + 8.2, 0.45],
    [yh, mid - 8.3, mid + 8.3, 0.68],
  ])
    box(o, 'stone', [left, y, z - 0.1], [right, y + 0.22, z + depth], C.stone);
  const F = wallFace([x0, z + 0.04], [x1, z + 0.04]);
  for (const x of [-11.6, 8])
    opening(o, F, x - x0, y0 + 8.5, 2.6, 4.6, {
      frameSlot: 'stone',
      frame: C.stone,
      glass: C.glass,
      mullions: tier > 1 ? 2 : 0,
      transoms: tier > 1 ? 3 : 0,
    });
  opening(o, F, mid - x0, y0 + 17.4, 3.0, 4.55, {
    frameSlot: 'stone',
    frame: C.stone,
    glass: C.glass,
    mullions: tier > 1 ? 2 : 0,
    transoms: tier > 1 ? 3 : 0,
  });
  for (const x of [
    x0 + 0.8,
    x0 + 2.6,
    mid - 7,
    mid - 4.4,
    mid + 4.4,
    mid + 7,
    x1 - 2.6,
    x1 - 0.8,
  ]) {
    const tall = x > mid - 8 && x < mid + 8,
      top = tall ? yh - 0.5 : yl - 0.55;
    box(o, 'stone', [x - 0.44, y0 + 0.35, z], [x + 0.44, top, z + 0.54], C.stone);
    box(o, 'stone', [x - 0.64, y0 + 0.1, z - 0.03], [x + 0.64, y0 + 0.65, z + 0.7], C.stone);
    box(o, 'stone', [x - 0.7, top - 0.2, z - 0.02], [x + 0.7, top + 0.35, z + 0.8], C.stone);
    if (tier > 1) {
      for (let j = -2; j <= 2; j++)
        box(
          o,
          'stone',
          [x + j * 0.15 - 0.018, y0 + 1.3, z + 0.55],
          [x + j * 0.15 + 0.018, top - 0.45, z + 0.59],
          rgb('c9c6bc'),
        );
      for (const s of [-1, 1])
        radial(
          o,
          'stone',
          x + s * 0.46,
          z + 0.52,
          [
            [0.18, top + 0.02],
            [0.24, top + 0.12],
            [0.13, top + 0.3],
          ],
          6,
        );
    }
  }
  for (const [x, r] of doors.map((x, i) => [x, widths[i] / 2])) {
    for (const s of [-1, 1])
      box(o, 'stone', [x + s * r - 0.15, y0, z], [x + s * r + 0.15, y0 + 5.7, z + 0.3], C.stone);
    box(o, 'stone', [x - r - 0.3, y0 + 5.4, z], [x + r + 0.3, y0 + 5.75, z + 0.4], C.stone);
    if (tier > 1) {
      beam(o, 'dark', [x, y0 + 0.1, z - 0.23], [x, y0 + 5.05, z - 0.23], 0.075, 0.075, C.dark);
      for (const y of [1.1, 2.7, 4.3])
        beam(
          o,
          'dark',
          [x - r + 0.1, y0 + y, z - 0.22],
          [x + r - 0.1, y0 + y, z - 0.22],
          0.1,
          0.08,
          C.dark,
        );
    }
  }
  for (let j = 0; j < 12; j++) {
    const a = (Math.PI * j) / 12,
      b = (Math.PI * (j + 1)) / 12;
    beam(
      o,
      'stone',
      [mid + 3.0 * Math.cos(a), y0 + 6.1 + 1.25 * Math.sin(a), z + 0.45],
      [mid + 3.0 * Math.cos(b), y0 + 6.1 + 1.25 * Math.sin(b), z + 0.45],
      0.18,
      0.28,
      C.stone,
    );
  }
  for (const s of [-1, 1]) {
    beam(
      o,
      'stone',
      [mid + s * 8.5, yh + 0.25, z + 0.55],
      [mid, yh + 4.5, z + 0.55],
      0.35,
      0.45,
      C.stone,
    );
    beam(
      o,
      'stone',
      [s < 0 ? x0 : x1, yl + 0.25, z + 0.55],
      [mid + s * 8, yl + 5.2, z + 0.55],
      0.35,
      0.45,
      C.stone,
    );
  }
  if (tier > 1)
    for (let x = mid - 8; x < mid + 8; x += 0.65)
      box(o, 'stone', [x - 0.1, yh - 0.46, z + 0.35], [x + 0.1, yh - 0.2, z + 0.75], C.stone);
  for (const [x, y] of [
    [mid, yh + 4.5],
    [mid - 8.3, yh + 0.45],
    [mid + 8.3, yh + 0.45],
    [x0 + 0.7, yl + 0.5],
    [x1 - 0.7, yl + 0.5],
  ])
    statue(o, x, y, z, tier);
}
export function build(o, tier = 4) {
  const n = [8, 12, 20, 24, 28][tier];
  // Exact named footprint supplies the body; west-facing exposed masonry reflects the hill.
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    if (a[1] > 30 && b[1] > 30) continue;
    face(
      o,
      'brick',
      [F.P(0, -0.8), F.P(F.length, -0.8), F.P(F.length, floor + 13.8), F.P(0, floor + 13.8)],
      [...F.normal.slice(0, 1), 0, F.normal[1]],
    );
    if (tier > 1 && F.length > 8) {
      for (let u = 3; u < F.length - 1; u += 5.2)
        opening(o, F, u, floor + 7.3, 1.25, 2.6, {
          head: 'round',
          frameSlot: 'brick',
          frame: C.brick,
          glass: C.glass,
          mullions: tier > 1 ? 1 : 0,
          transoms: tier > 1 ? 1 : 0,
          frameWidth: 0.1,
        });
    }
  }
  // Lower aisle roofs, upper nave and crossing. The palace/museum beyond this owner stay stock.
  box(o, 'brick', [-8.3, floor + 13.6, -25], [8.1, floor + 23.0, 31.0], C.brick);
  gable(o, -8.3, 8.1, -25, 31.0, floor + 23, floor + 27, tier);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (
      Math.min(a[1], b[1]) < 4.7 ||
      a[0] * b[0] < 0 ||
      Math.min(Math.abs(a[0]), Math.abs(b[0])) < 13
    )
      continue;
    const s = a[0] < 0 ? -1 : 1,
      ix = s < 0 ? -8.3 : 8.1;
    if (Math.abs(a[1] - b[1]) < 0.01) continue;
    face(
      o,
      'roof',
      [
        [a[0], floor + 13.81, a[1]],
        [b[0], floor + 13.81, b[1]],
        [ix, floor + 19, b[1]],
        [ix, floor + 19, a[1]],
      ],
      [s, 1, 0],
    );
  } // Shed eaves follow the stepped aisle owner, closing the previous open seam.
  for (const s of [-1, 1]) {
    const ix = s < 0 ? -8.3 : 8.1,
      ox = s < 0 ? -21.03 : 21.39,
      z = s < 0 ? 5.38 : 4.81;
    tri(
      o,
      'brick',
      [
        [ix, floor + 13.8, z],
        [ox, floor + 13.8, z],
        [ix, floor + 19, z],
      ],
      [0, 0, -1],
    );
  }
  for (const [a, b] of [
    [-21, -8.3],
    [8.1, 21],
  ]) {
    gable(o, a, b, -29.2, 4.9, floor + 13.8, floor + 17.4, tier);
  }
  // South side portico roof tucked between the aisle and original mapped wall.
  // The south portico is covered by the same owner-following aisle shed.
  radial(
    o,
    'lead',
    0,
    -27.8,
    [
      [5.8, floor + 22],
      [5.5, floor + 22.4],
      [0, floor + 27],
    ],
    n,
  );
  cylinder(o, 'brick', 0, -27.8, 5.6, -0.65, floor + 22, n);
  // Crossing drum and lead dome.
  const dz = -12.3;
  box(o, 'brick', [-10.2, floor + 15, -22.5], [10.2, floor + 25.8, -2.1], C.brick);
  radial(
    o,
    'stone',
    0,
    dz,
    [
      [9.1, floor + 25.7],
      [9.45, floor + 26.15],
      [9.1, floor + 26.4],
    ],
    n,
  );
  cylinder(o, 'brick', 0, dz, 8.8, floor + 26.2, floor + 32.2, n);
  if (tier > 0)
    for (let i = 0; i < 8; i++) {
      const a = (2 * Math.PI * i) / 8,
        x = 8.81 * Math.cos(a),
        z = dz + 8.81 * Math.sin(a),
        F = wallFace(
          [x - Math.sin(a) * 2, z + Math.cos(a) * 2],
          [x + Math.sin(a) * 2, z - Math.cos(a) * 2],
        );
      opening(o, F, 2, floor + 27.5, 2.2, 3.4, {
        head: 'round',
        frameSlot: 'stone',
        frame: C.stone,
        glass: C.glass,
        mullions: tier > 1 ? 2 : 0,
        transoms: tier > 1 ? 2 : 0,
      });
    }
  radial(
    o,
    'stone',
    0,
    dz,
    [
      [9.1, floor + 32.1],
      [9.4, floor + 32.45],
      [9.1, floor + 32.7],
    ],
    n,
  );
  radial(
    o,
    'lead',
    0,
    dz,
    [
      [9.1, floor + 32.7],
      [8.7, floor + 35],
      [7.4, floor + 37.5],
      [5.5, floor + 39.7],
      [2.2, floor + 41],
    ],
    n,
  );
  cylinder(o, 'stone', 0, dz, 1.65, floor + 41, floor + 44, n === 8 ? 8 : 12);
  if (tier > 1)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        x = 1.68 * Math.cos(a),
        z = dz + 1.68 * Math.sin(a),
        F = wallFace(
          [x - Math.sin(a) * 0.6, z + Math.cos(a) * 0.6],
          [x + Math.sin(a) * 0.6, z - Math.cos(a) * 0.6],
        );
      opening(o, F, 0.6, floor + 41.4, 0.55, 1.9, {
        head: 'round',
        frameSlot: 'stone',
        frame: C.stone,
        glass: C.dark,
        frameWidth: 0.08,
      });
    }
  radial(
    o,
    'lead',
    0,
    dz,
    [
      [2.05, floor + 44],
      [1.5, floor + 45],
      [0.3, floor + 45.6],
      [0, floor + 46],
    ],
    n,
  );
  beam(o, 'dark', [0, floor + 45.9, dz], [0, floor + 48, dz], 0.11, 0.11, C.dark);
  if (tier > 0)
    beam(o, 'dark', [-0.55, floor + 47.5, dz], [0.55, floor + 47.5, dz], 0.1, 0.1, C.dark);
  // Rear north campanile, within the exact northern corner.
  const tx = 16.1,
    tz = -10.0,
    w = 3.8;
  box(o, 'brick', [tx - w, -0.8, tz - w], [tx + w, floor + 38.7, tz + w], C.brick);
  if (tier > 0)
    for (let s = 0; s < 4; s++) {
      const p = [
          [tx - w, tz + w],
          [tx + w, tz + w],
          [tx + w, tz - w],
          [tx - w, tz - w],
        ],
        F = wallFace(p[s], p[(s + 1) % 4]);
      for (const y of [floor + 26.8, floor + 33.8])
        opening(o, F, w, y, 3.3, 4.0, {
          head: 'round',
          frameSlot: 'stone',
          frame: C.stone,
          glass: C.dark,
          mullions: 0,
          transoms: 0,
          frameWidth: 0.18,
        });
      if (tier > 1)
        for (const y of [floor + 27.4, floor + 34.4])
          for (let k = 0; k < 4; k++)
            beam(
              o,
              'dark',
              F.P(w - 1.55, y + k * 0.45, 0.14),
              F.P(w + 1.55, y + k * 0.45, 0.14),
              0.12,
              0.15,
              C.dark,
            );
    }
  for (const y of [floor + 26.3, floor + 33.1, floor + 38.7])
    box(
      o,
      'stone',
      [tx - w - 0.3, y, tz - w - 0.3],
      [tx + w + 0.3, y + 0.35, tz + w + 0.3],
      C.stone,
    );
  radial(
    o,
    'lead',
    tx,
    tz,
    [
      [4.8, floor + 39.1],
      [3.6, floor + 39.8],
      [3.35, floor + 42.3],
      [2.2, floor + 43.8],
      [0, floor + 44.6],
    ],
    8,
  );
  if (tier > 0) beam(o, 'dark', [tx, floor + 44.6, tz], [tx, floor + 46.3, tz], 0.12, 0.12, C.dark);
  front(o, tier);
  // Photographed variable-rise stair: higher ground at south/left, lower north/right.
  const steps = tier === 0 ? 4 : 12,
    x0 = -17.1,
    x1 = 13.5,
    z0 = 31.15,
    z1 = 35.2;
  const low = (x) => 4.78 - 0.078 * x;
  for (let j = 0; j < steps; j++) {
    const t = j / steps,
      tn = (j + 1) / steps,
      za = z1 - (z1 - z0) * tn,
      zb = z1 - (z1 - z0) * t,
      ya = (x) => low(x) + (floor - low(x)) * tn;
    face(
      o,
      'stone',
      [
        [x0, ya(x0), za],
        [x1, ya(x1), za],
        [x1, ya(x1), zb],
        [x0, ya(x0), zb],
      ],
      [0, 1, 0],
    );
    face(
      o,
      'stone',
      [
        [x0, low(x0) + (floor - low(x0)) * t, zb],
        [x1, low(x1) + (floor - low(x1)) * t, zb],
        [x1, ya(x1), zb],
        [x0, ya(x0), zb],
      ],
      [0, 0, 1],
    );
  }
  for (const x of [x0, x1])
    face(
      o,
      'stone',
      [
        [x, -0.8, z0],
        [x, -0.8, z1],
        [x, low(x), z1],
        [x, floor, z0],
      ],
      [x < 0 ? -1 : 1, 0, 0],
    );
}
export const buildSkyline = (o) => build(o, 0),
  buildDistrict = (o) => build(o, 1),
  buildStreet = (o) => build(o, 2),
  buildCloseup = (o) => build(o, 3),
  buildMaster = (o) => build(o, 4);
