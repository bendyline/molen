/**
 * Cape Hatteras Lighthouse's browser levels (skyline, district, street, closeup), authored so the
 * black and white spiral stays exact at every distance.
 *
 * The derived levels (packages/tooling/scripts/landmark-lods.mjs) simplify the master by geometry
 * alone, and the stripes live in vertex colors: merging vertices across a stripe's edge blends the
 * two colors over whole triangles. Measured on the derived set (December 2026): 12% of the shaft's
 * surface in blended triangles at closeup, 53% at street and 69% at district, which a filmed shot
 * shows as a grey, smeared tower from about 60 m out. Here the shaft is built on a helical grid
 * instead: columns run along the stripes (the master's `phase`), so every cell lies wholly inside
 * one stripe and each edge between stripes is a grid line, at any resolution.
 *
 * Every other part follows the master (lighthouse-hatteras-model.mjs) with fewer segments and, at
 * the coarser levels, fewer small parts: the galleries' brackets become plates and then blocks, the
 * railings go, the windows become dark panels on the shaft. The master's normals are smoothed and
 * its shaft UVs continuous; these levels use flat quads with the master's metric UVs.
 *
 * Wired in by the source's review-scope.json (`runtimeLodOverlay`), read by
 * packages/tooling/scripts/source-runtime-lods.mjs.
 *
 * Related files:
 * - packages/worldgen/scripts/lighthouse-hatteras-model.mjs - the master
 * - content/worldgen/source/places/dq/dq6/cape_hatteras_lighthouse/review-scope.json
 */
import earcut from 'earcut';
import { loft, normalFor, radialRing, sphere } from './authored-structure-mesh.mjs';
import { ring, shell } from './lighthouse-expansion-models.mjs';
import { lathe, panel, piercedFacade, transformed } from './lighthouse-models.mjs';
import { box, quad, tube } from './structure-mesh.mjs';

const pale = [0.78, 0.76, 0.65],
  white = [0.88, 0.88, 0.81],
  black = [0.027, 0.034, 0.035],
  brick = [0.51, 0.17, 0.12],
  bronze = [0.13, 0.16, 0.135],
  glass = [0.12, 0.17, 0.165];
const TAU = Math.PI * 2,
  BOTTOM = 6.6421,
  TOP = 47.6,
  R0 = 4.94665,
  R1 = 2.6162;
const P = (r, y, a) => [r * Math.sin(a), y, r * Math.cos(a)];
const radius = (y) => R0 + ((R1 - R0) * (y - BOTTOM)) / (TOP - BOTTOM);
/** The master's stripe phase: stripe k spans phase(y) + kπ/2 to phase(y) + (k+1)π/2, k even black. */
const phase = (y) => -0.14 + (3 * Math.PI * (y - BOTTOM)) / (TOP - BOTTOM);
const windows = [
  ...Array.from({ length: 3 }, (_, i) => ({ a: 0, y: 14.5745 + i * 12.2047 })),
  ...Array.from({ length: 4 }, (_, i) => ({ a: Math.PI, y: 8.47215 + i * 12.2047 })),
].map((h) => ({ ...h, w: 0.7239, h: 1.9558 }));

/** What each level keeps. */
export const HATTERAS_LEVELS = {
  skyline: {
    cols: 16,
    rows: 6,
    windows: 'none',
    base: 'block',
    seg: 16,
    brackets: 'none',
    railings: false,
    lantern: 'solid',
  },
  district: {
    cols: 32,
    rows: 16,
    windows: 'none',
    base: 'simple',
    seg: 24,
    brackets: 'block',
    railings: false,
    lantern: 'solid',
  },
  street: {
    cols: 64,
    rows: 40,
    windows: 'panel',
    base: 'full',
    seg: 48,
    brackets: 'plate',
    railings: 'light',
    lantern: 'panes',
  },
  closeup: {
    cols: 128,
    rows: 96,
    windows: 'framed',
    base: 'full',
    seg: 96,
    brackets: 'pierced',
    railings: 'full',
    lantern: 'framed',
  },
};

function octagon(y, apothem) {
  return radialRing(y, apothem / Math.cos(Math.PI / 8), apothem / Math.cos(Math.PI / 8), 8).map(
    ([x, yy, z]) => [
      x * Math.cos(Math.PI / 8) + z * Math.sin(Math.PI / 8),
      yy,
      -x * Math.sin(Math.PI / 8) + z * Math.cos(Math.PI / 8),
    ],
  );
}

/** The octagonal granite and brick pedestal: the master's at `full`, plainer below it. */
function base(out, level) {
  const lower = [
    [0, 5.7023],
    [0.34, 5.7023],
    [0.51, 5.55],
    [1.35, 5.42],
    [1.63, 5.21],
    [1.83, 5.14],
  ];
  const upper = [
    [5.99, 4.953],
    [6.1, 5.15],
    [6.26, 5.24],
    [6.4, 5.23],
    [6.49, 5.34],
    [6.6421, 5.34],
  ];
  if (level.base === 'block') {
    loft(
      out,
      'granite',
      [
        [0, 5.7023],
        [1.83, 5.14],
      ].map(([y, r]) => octagon(y, r)),
      pale,
    );
    loft(
      out,
      'brick',
      [
        [1.83, 4.953],
        [5.99, 4.953],
      ].map(([y, r]) => octagon(y, r)),
      brick,
      { cap: false },
    );
    loft(
      out,
      'granite',
      [
        [5.99, 5.15],
        [6.6421, 5.34],
      ].map(([y, r]) => octagon(y, r)),
      pale,
    );
    return;
  }
  loft(
    out,
    'granite',
    lower.map(([y, r]) => octagon(y, r)),
    pale,
  );
  const apothem = 4.953,
    half = apothem * Math.tan(Math.PI / 8),
    doorY = 1.8288,
    doorW = 2.6416,
    doorH = 3.1877;
  for (let i = 0; i < 8; i++) {
    const o = transformed(out, (i * Math.PI) / 4);
    piercedFacade(o, {
      half,
      y0: 1.83,
      y1: 6.01,
      z: apothem,
      holes: i === 0 ? [{ x: 0, y: doorY, w: doorW, h: doorH, depth: 0.46, trim: 0 }] : [],
      slot: 'brick',
      color: brick,
    });
    if (level.base === 'full')
      for (let row = 0; row < 9; row++)
        for (const s of [-1, 1]) {
          const w = row % 2 ? 0.42 : 0.73,
            y = 1.9 + row * 0.443;
          box(
            o,
            'granite',
            [s < 0 ? -half : -w + half, y, apothem - 0.09],
            [s < 0 ? -half + w : half, y + 0.397, apothem + 0.11],
            pale.map((v) => v * (row % 3 === 0 ? 0.94 : 1)),
          );
        }
    if (i === 0) {
      for (const x of [-doorW / 2 - 0.2032, doorW / 2 + 0.2032])
        box(
          o,
          'granite',
          [x - 0.2032, doorY, apothem - 0.13],
          [x + 0.2032, doorY + doorH + 0.36, apothem + 0.2],
          pale,
        );
      box(
        o,
        'granite',
        [-doorW / 2 - 0.4064, doorY + doorH, apothem - 0.15],
        [doorW / 2 + 0.4064, doorY + doorH + 0.405, apothem + 0.29],
        pale,
      );
      panel(o, 'metal', -doorW / 2, doorW / 2, doorY, doorY + doorH, apothem - 0.451, bronze);
    }
  }
  loft(
    out,
    'granite',
    upper.map(([y, r]) => octagon(y, r)),
    pale,
  );
  // The entrance steps: nine at `full`, one flight below it.
  const depths = [...Array(7).fill(0.2794), 0.8382, 0.9144],
    total = depths.reduce((s, v) => s + v, 0);
  if (level.base !== 'full') {
    box(
      out,
      'granite',
      [-1.91, 0, 4.968],
      [1.91, 1.83, 4.968 + total],
      pale.map((v) => v * 0.87),
    );
    return;
  }
  let z = 4.968 + total;
  for (let i = 0; i < depths.length; i++) {
    const d = depths[i],
      y = (i + 1) * 0.2032;
    box(
      out,
      'granite',
      [-1.91, 0, z - d],
      [1.91, y, z],
      pale.map((v) => v * 0.87),
    );
    for (const s of [-1, 1])
      box(out, 'granite', [s * 2.07 - 0.15, 0, z - d], [s * 2.07 + 0.15, y + 0.19, z], pale);
    z -= d;
  }
}

/**
 * The shaft on a helical grid: column edges run along the stripes, so no cell straddles one.
 * `cols` must be a multiple of four (the four stripes round the shaft).
 */
function shaft(out, { cols, rows }) {
  if (cols % 4 !== 0) throw new Error('Hatteras shaft columns must be a multiple of four');
  const slope = (R0 - R1) / (TOP - BOTTOM),
    length = Math.hypot(1, slope);
  for (let j = 0; j < rows; j++) {
    const y0 = BOTTOM + ((TOP - BOTTOM) * j) / rows,
      y1 = BOTTOM + ((TOP - BOTTOM) * (j + 1)) / rows,
      ym = (y0 + y1) / 2;
    for (let i = 0; i < cols; i++) {
      const s0 = (i * TAU) / cols,
        s1 = ((i + 1) * TAU) / cols,
        stripe = Math.floor((i * 4) / cols),
        color = stripe % 2 === 0 ? black : white;
      const corners = [
        [s0, y0],
        [s1, y0],
        [s1, y1],
        [s0, y1],
      ];
      const points = corners.map(([s, y]) => P(radius(y), y, s + phase(y)));
      const a = (s0 + s1) / 2 + phase(ym);
      const normal = [Math.sin(a) / length, slope / length, Math.cos(a) / length];
      out.addQuad(
        'plaster',
        'metric:uv',
        points,
        normal,
        corners.map(([s, y]) => [(s + phase(y)) * radius(y), y]),
        color,
      );
    }
  }
}

/** The seven windows, as dark panels standing just proud of the shaft, framed at closeup. */
function shaftWindows(out, framed) {
  for (const h of windows) {
    const o = transformed(out, h.a),
      w = h.w / 2,
      y0 = h.y,
      y1 = h.y + h.h,
      z0 = radius(y0) + 0.025,
      z1 = radius(y1) + 0.025;
    const pane = [
      [-w, y0, z0],
      [w, y0, z0],
      [w, y1, z1],
      [-w, y1, z1],
    ];
    quad(o, 'glass', pane, normalFor(...pane.slice(0, 3)), glass);
    if (!framed) continue;
    const near = radius(y1) - 0.03,
      far = radius(y0) + 0.07;
    for (const s of [-1, 1])
      box(o, 'plaster', [s * w - 0.055, y0 - 0.07, near], [s * w + 0.055, y1 + 0.07, far], pale);
    for (const y of [y0, y1])
      box(o, 'plaster', [-w - 0.052, y - 0.05, near], [w + 0.052, y + 0.05, far], pale);
    box(
      o,
      'granite',
      [-w - 0.07, y0 - 0.105, near],
      [w + 0.07, y0 - 0.045, far + 0.04],
      pale.map((v) => v * 0.85),
    );
  }
}

const OUTER = [
  [2.6, 47.25],
  [2.75, 47.25],
  [3.14, 48.48],
  [3.43, 49.08],
  [3.7, 49.2],
  [3.93, 49.11],
  [4.18, 49.26],
  [4.34, 49.63],
  [4.35, 50.2],
  [2.6, 50.2],
];

/** One of the sixteen gallery brackets: pierced and turned at closeup, a plate at street, a block at district. */
function bracket(out, angle, level) {
  const o = transformed(out, angle);
  if (level.brackets === 'block') {
    box(o, 'metal', [-0.07, 48.3, 2.6], [0.07, 50.2, 4.3], black);
    return;
  }
  const pierced = level.brackets === 'pierced';
  const hole = pierced
    ? Array.from({ length: 20 }, (_, i) => [
        3.16 + 0.395 * Math.cos((i * TAU) / 20),
        49.32 + 0.395 * Math.sin((i * TAU) / 20),
      ])
    : [];
  const points = [...OUTER, ...hole],
    indices = earcut(points.flat(), pierced ? [OUTER.length] : undefined, 2);
  for (const s of [-1, 1])
    for (let i = 0; i < indices.length; i += 3) {
      const ps = indices.slice(i, i + 3).map((k) => [s * 0.065, points[k][1], points[k][0]]);
      if (normalFor(...ps)[0] * s < 0) ps.reverse();
      o.addTriangle(
        'metal',
        'metric:uv',
        ps,
        [s, 0, 0],
        ps.map((p) => [p[2], p[1]]),
        black,
      );
    }
  for (const [p, inside] of [
    [OUTER, false],
    [hole, true],
  ])
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length];
      const ps = [
        [-0.065, a[1], a[0]],
        [0.065, a[1], a[0]],
        [0.065, b[1], b[0]],
        [-0.065, b[1], b[0]],
      ];
      if (inside) ps.reverse();
      quad(o, 'metal', ps, normalFor(...ps.slice(0, 3)), black);
    }
  const pendant = transformed(o, 0, [0, 0, 4.19]);
  if (!pierced) {
    lathe(
      pendant,
      'metal',
      [
        [48.89, 0.06],
        [49.3, 0.12],
        [50.27, 0.12],
      ],
      black,
      8,
    );
    return;
  }
  lathe(
    pendant,
    'metal',
    [
      [48.89, 0.032],
      [48.98, 0.087],
      [49.07, 0.101],
      [49.2, 0.125],
      [49.34, 0.085],
      [49.43, 0.105],
      [49.89, 0.075],
      [50.05, 0.13],
      [50.27, 0.13],
    ],
    black,
    14,
  );
  const post = transformed(o, 0, [0, 0, 4.46]);
  lathe(
    post,
    'metal',
    [
      [50.3, 0.06],
      [50.49, 0.11],
      [50.65, 0.068],
      [51.02, 0.047],
      [51.2, 0.076],
      [51.47, 0.04],
    ],
    black,
    10,
  );
  sphere(post, 'metal', [0, 51.49, 0], [0.055, 0.065, 0.055], black, 10, 6);
}

/** Gallery, watch room, lantern and roof. */
function galleries(out, level) {
  const seg = level.seg;
  shell(out, {
    profile: [
      [47.6, 2.6162],
      [50.22, 2.69],
    ],
    holes:
      level.windows === 'none'
        ? []
        : [0, -Math.PI / 4, -Math.PI / 2].map((angle) => ({
            angle,
            y: 48.2,
            w: 0.51,
            h: 1.08,
            depth: 0.14,
            trimSlot: 'metal',
            trimColor: black,
          })),
    slot: 'metal',
    color: black,
    segments: seg,
  });
  if (level.brackets !== 'none') for (let i = 0; i < 16; i++) bracket(out, (i * TAU) / 16, level);
  ring(out, 'metal', 50.19, 2.62, 4.5466, 0.1147, black, seg);
  if (level.railings) {
    const posts = level.railings === 'full' ? 96 : 48,
      sides = level.railings === 'full' ? 4 : 3;
    for (const y of level.railings === 'full' ? [51.17, 51.48] : [51.48])
      ring(out, 'metal', y, 4.443, 4.473, 0.032, black, seg);
    for (let i = 0; i < posts; i++)
      tube(
        out,
        'metal',
        P(4.453, 50.3, (i * TAU) / posts),
        P(4.453, 51.49, (i * TAU) / posts),
        0.0125,
        black,
        sides,
      );
  }
  // Watch room.
  shell(out, {
    profile: [
      [50.3, 2.69],
      [53.16, 2.69],
    ],
    holes:
      level.windows === 'none'
        ? []
        : [
            {
              angle: 0,
              y: 50.32,
              w: 0.91,
              h: 2.1,
              depth: 0.1,
              trimSlot: 'metal',
              trimColor: black,
            },
          ],
    slot: 'metal',
    color: black,
    segments: seg,
  });
  if (level.windows !== 'none')
    panel(
      out,
      'metal',
      -0.455,
      0.455,
      50.32,
      52.42,
      2.582,
      black.map((v) => v * 0.7),
    );
  if (level.railings === 'full') {
    for (let i = 0; i < 40; i++) {
      const a = (i * TAU) / 40;
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.2) continue;
      tube(
        out,
        'metal',
        P(2.696, 50.33, a),
        P(2.696, 53.13, a),
        0.013,
        black.map((v) => v * 1.65),
        4,
      );
    }
    for (const y of [50.45, 52.96, 53.1]) ring(out, 'metal', y, 2.67, 2.745, 0.055, black, seg);
  }
  ring(out, 'metal', 53.14, 2.35, 3.12, 0.15, black, seg);
  if (level.railings) {
    const posts = level.railings === 'full' ? 32 : 16;
    for (const y of level.railings === 'full' ? [53.76, 54.34] : [54.34])
      ring(out, 'metal', y, 3.039, 3.075, 0.035, black, seg);
    for (let i = 0; i < posts; i++)
      tube(
        out,
        'metal',
        P(3.058, 53.29, (i * TAU) / posts),
        P(3.058, 54.38, (i * TAU) / posts),
        0.02,
        black,
        level.railings === 'full' ? 6 : 3,
      );
  }
  lathe(
    out,
    'metal',
    [
      [53.29, 2.44],
      [53.45, 2.44],
    ],
    black,
    seg,
  );
  // Lantern: sixteen panes, with their astragals and bars at closeup.
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16,
      b = ((i + 1) * TAU) / 16;
    const p = [P(2.43, 53.45, a), P(2.43, 53.45, b), P(2.43, 56.87, b), P(2.43, 56.87, a)];
    quad(out, 'glass', p, normalFor(...p.slice(0, 3)), [0.2, 0.29, 0.3]);
    if (level.lantern === 'solid') continue;
    tube(
      out,
      'metal',
      P(2.45, 53.44, a),
      P(2.45, 56.96, a),
      0.032,
      black,
      level.lantern === 'framed' ? 6 : 3,
    );
    if (level.lantern !== 'framed') continue;
    const o = transformed(out, a);
    for (const y of [54.16, 55.51, 56.34])
      box(o, 'metal', [-0.047, y - 0.055, 2.46], [0.047, y + 0.055, 2.495], black);
  }
  if (level.lantern !== 'solid')
    for (const y of [53.44, 54.58, 55.72, 56.87])
      ring(out, 'metal', y, 2.39, 2.465, 0.055, black, seg);
  lathe(
    out,
    'metal',
    [
      [56.86, 2.54],
      [56.99, 2.67],
      [57.12, 2.65],
      [58.17, 0.48],
      [58.26, 0.25],
      [58.51, 0.25],
      [58.6, 0.16],
    ],
    black,
    seg,
  );
  if (level.lantern === 'framed')
    for (let i = 0; i < 16; i++)
      tube(
        out,
        'metal',
        P(2.65, 57.12, (i * TAU) / 16),
        P(0.48, 58.17, (i * TAU) / 16),
        0.014,
        black.map((v) => v * 1.7),
        4,
      );
  if (level.lantern !== 'solid') {
    sphere(
      out,
      'metal',
      [0, 58.72, 0],
      [0.14, 0.16736, 0.14],
      black,
      level.lantern === 'framed' ? 16 : 8,
      level.lantern === 'framed' ? 8 : 4,
    );
    tube(out, 'metal', [0, 58.72, 0], [0, 60.49975, 0], 0.018, [0.27, 0.24, 0.16], 4);
  }
}

function buildLevel(out, level) {
  base(out, level);
  shaft(out, level);
  if (level.windows !== 'none') shaftWindows(out, level.windows === 'framed');
  galleries(out, level);
}

export const buildHatterasSkyline = (out) => buildLevel(out, HATTERAS_LEVELS.skyline);
export const buildHatterasDistrict = (out) => buildLevel(out, HATTERAS_LEVELS.district);
export const buildHatterasStreet = (out) => buildLevel(out, HATTERAS_LEVELS.street);
export const buildHatterasCloseup = (out) => buildLevel(out, HATTERAS_LEVELS.closeup);
