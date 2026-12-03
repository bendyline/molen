import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  retaining: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
  painted: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  mosaic: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.95 },
  pier: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.98 },
  floor: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
};
const [buff, chalk, warm, shade, red, redLow, reed, slate, stone, light] = [
  'c9bea1',
  'ddd2b2',
  'b8aa8c',
  '8e8067',
  'ad5140',
  'a45243',
  'a8987b',
  '79715f',
  'a69c88',
  'c0b5a1',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const Q = ([x, z]) => [x * east[0] + z * south[0], x * east[1] + z * south[1]];
const edge = (a, b) => wallFace(Q(a), Q(b));
const strip = (o, slot, f, x, xx, y, yy, d, dd, c) =>
  fbox(o, slot, f, x, xx, y, yy, d, dd, c, { bottom: true });
const face = (o, slot, f, x, xx, y, yy, d, c) =>
  quad4(o, slot, f.P(x, y, d), f.P(xx, y, d), f.P(xx, yy, d), f.P(x, yy, d), c);

const wallLoop = site.ring.map(Q),
  courtRings = [site.hall, site.patio].map((r) => r.map(Q));
const southZ = 13.372,
  yFloor = 2.16,
  yLintel = 4.87,
  yCrown = 6.69;
const body = (o, slot, r, y0, y1, c, opts = {}) =>
  extrude(withFootprintCaps(o), slot, r, y0, y1, c, { bottom: true, ...opts });
function box(o, slot, x, xx, z, zz, y, yy, c) {
  body(
    o,
    slot,
    [
      [x, z],
      [x, zz],
      [xx, zz],
      [xx, z],
    ].map(Q),
    y,
    yy,
    c,
  );
}
function platform(o, level) {
  body(o, 'retaining', wallLoop, -1.75, yFloor - 0.11, warm, { topSlot: 'floor', topColor: stone });
  const f = edge([-22.378, southZ + 0.018], [22.932, southZ + 0.018]);
  for (const [a, b] of [
    [0, 0.5 * f.length - 7.52],
    [0.5 * f.length + 7.52, f.length],
  ]) {
    face(o, 'painted', f, a, b, 0.37, yFloor - 0.12, 0.018, red);
    strip(o, 'retaining', f, a, b, 0.15, 0.35, -0.021, 0.147, reed);
    strip(o, 'retaining', f, a, b, yFloor - 0.12, yFloor + 0.015, -0.021, 0.153, slate);
    if (level >= 2) {
      const n = level === 2 ? 18 : 32;
      for (let i = 0; i < n; i++) {
        const x = a + ((b - a) * (i + 0.43 + 0.28 * Math.sin(i * 3.214))) / n,
          w = 0.009 + 0.044 * (Math.sin(i * 2.641) * 0.5 + 0.5),
          h = 0.33 + 1.25 * (Math.cos(i * 1.12) * 0.5 + 0.5);
        face(
          o,
          'painted',
          f,
          x - w,
          x + w,
          yFloor - 0.135 - h,
          yFloor - 0.133,
          0.022,
          i % 5 === 0 ? rgb('bb7562') : redLow,
        );
      }
    }
  }
  const stairs = level === 0 ? 4 : level === 1 ? 7 : 12;
  for (let i = 0; i < stairs; i++) {
    const t = (i + 1) / stairs,
      z = southZ + 3.31 * (1 - i / stairs);
    box(
      o,
      'retaining',
      -7.55,
      7.54,
      southZ - 0.16,
      z,
      -0.16,
      t * yFloor,
      i % 4 === 0 ? reed : stone,
    );
    if (level === 3) {
      const n = 13;
      for (let k = 1; k < n; k++) {
        const x = -7.52 + (15.02 * k) / n + 0.07 * Math.sin(i + k);
        quad4(
          o,
          'floor',
          P(x - 0.017, t * yFloor + 0.011, z - 0.09),
          P(x + 0.014, t * yFloor + 0.017, z - 0.09),
          P(x + 0.014, t * yFloor + 0.017, z - 0.014),
          P(x - 0.017, t * yFloor + 0.011, z - 0.014),
          reed,
        );
      }
    }
  }

  for (const court of courtRings) {
    const r = outwardRing(court),
      c = withFootprintCaps(o);
    if (
      !c.addCap(
        'floor',
        'molen.worldgen.procedural',
        r,
        [],
        () => yFloor - 0.079,
        [0, 1, 0],
        (p) => p,
        light,
      )
    )
      throw new Error('Could not cap Mitla court floor');
  }
}
function enclosure(o, level) {
  // The upper lintels retain the two open rings. Below, the photo-aligned doorways meet the large hall.
  for (const [outer, ...holes] of site.passageGeometry) {
    body(o, 'wall', outer.map(Q), yFloor - 0.113, yLintel, buff, {
      holes: holes.map((h) => h.map(Q)),
      topSlot: 'mosaic',
      topColor: buff,
    });
  }
  body(o, 'wall', wallLoop, yLintel - 0.001, yCrown, buff, {
    holes: courtRings,
    topSlot: 'mosaic',
    topColor: reed,
  });
  const f = edge([-22.37, southZ], [22.91, southZ]);
  if (level >= 1) {
    for (const { center, half } of site.doorways) {
      const c = center + 22.37;
      for (const sign of [-1, 1]) {
        const u = c + sign * (half + 0.172);
        strip(
          o,
          'mosaic',
          f,
          u - 0.17,
          u + 0.17,
          yFloor - 0.02,
          yLintel + 0.01,
          -0.018,
          0.18,
          light,
        );
      }
      strip(
        o,
        'mosaic',
        f,
        c - half - 0.32,
        c + half + 0.32,
        yLintel - 0.016,
        yLintel + 0.34,
        -0.02,
        0.24,
        reed,
      );
      strip(
        o,
        'mosaic',
        f,
        c - half - 0.28,
        c + half + 0.28,
        yLintel + 0.31,
        yLintel + 0.45,
        -0.03,
        0.19,
        chalk,
      );
    }
  }
  // The remaining walls are roofless. Their stepped coping and battered ends set the skyline.
  const sides = [
    [
      [-22.363, -2.465],
      [-22.376, 13.347],
    ],
    [
      [22.928, 13.347],
      [22.928, -2.0],
    ],
    [
      [9.8, -2.02],
      [9.8, -19.87],
    ],
    [
      [-10.704, -19.87],
      [-10.704, -13.045],
    ],
    [
      [-10.18, -13.0],
      [-10.18, -2.5],
    ],
    [
      [9.8, -19.88],
      [-10.703, -19.88],
    ],
  ];
  for (const [i, [a, b]] of sides.entries()) {
    const f = edge(a, b),
      L = f.length;
    strip(o, 'mosaic', f, 0, L, yCrown - 0.14, yCrown + 0.12, -0.11, 0.16, reed);
    if (level >= 1) {
      const n = level === 1 ? 3 : 7;
      for (let k = 1; k < n; k++) {
        const x = (L * k) / n,
          h = 0.08 + 0.21 * Math.abs(Math.sin(k * 0.91 + i * 0.62));
        strip(
          o,
          'wall',
          f,
          x - 0.235,
          x + 0.235,
          yCrown + 0.09,
          yCrown + 0.1 + h,
          -0.31,
          0.107,
          stone,
        );
      }
    }
  }
}
const keys = [
  [
    [0, 0.18],
    [0.24, 0.18],
    [0.24, 0.58],
    [0.51, 0.58],
    [0.51, 0.83],
    [0.91, 0.83],
    [0.91, 0.32],
    [0.66, 0.32],
    [0.66, 0.61],
    [0.78, 0.61],
  ],
  [
    [0, 0.5],
    [0.23, 0.77],
    [0.54, 0.5],
    [0.79, 0.25],
    [1, 0.5],
    [0.79, 0.76],
    [0.53, 0.5],
    [0.26, 0.23],
    [0, 0.5],
  ],
  [
    [0, 0.22],
    [0.22, 0.22],
    [0.22, 0.49],
    [0.44, 0.49],
    [0.44, 0.72],
    [0.66, 0.72],
    [0.66, 0.49],
    [0.84, 0.49],
    [0.84, 0.22],
    [1, 0.22],
  ],
];
function pattern(o, f, x, xx, y, yy, level, variant) {
  const width = xx - x,
    height = yy - y,
    n = Math.max(1, Math.round(width / (level === 1 ? 2.59 : 1.73)));
  const key = keys[variant % keys.length];
  const h = level === 1 ? 0.044 : 0.058;
  for (let i = 0; i < n; i++) {
    const left = x + (width * i) / n,
      right = x + (width * (i + 0.9)) / n;
    const pos = ([a, b]) => [left + (right - left) * a, y + height * b];
    for (let j = 1; j < key.length; j++) {
      const [a, b] = pos(key[j - 1]),
        [c, d] = pos(key[j]),
        dx = c - a,
        dy = d - b,
        norm = Math.hypot(dx, dy),
        u = (h * dy) / norm,
        v = (-h * dx) / norm;
      const depth = 0.123 + (variant % 2) * 0.013;
      quad4(
        o,
        'mosaic',
        f.P(a + u, b + v, depth),
        f.P(c + u, d + v, depth),
        f.P(c - u, d - v, depth),
        f.P(a - u, b - v, depth),
        chalk,
      );
      if (level === 3) {
        quad4(
          o,
          'mosaic',
          f.P(a - u, b - v, depth),
          f.P(c - u, d - v, depth),
          f.P(c - u * 1.34, d - v * 1.34, 0.087),
          f.P(a - u * 1.34, b - v * 1.34, 0.087),
          warm,
        );
      }
    }
  }
}
function panel(o, f, x, xx, y, yy, level, variant) {
  const h = yy - y,
    w = xx - x;
  if (w < 0.43) return;
  face(o, 'mosaic', f, x, xx, y, yy, 0.054, shade);
  strip(o, 'mosaic', f, x, xx, y - h * 0.14, y + 0.006, 0.015, 0.162, light);
  strip(o, 'mosaic', f, x, xx, yy, yy + h * 0.16, 0.015, 0.163, chalk);
  if (level >= 1) {
    face(o, 'mosaic', f, x + 0.035, x + 0.107, y, yy, 0.157, light);
    face(o, 'mosaic', f, xx - 0.107, xx - 0.035, y, yy, 0.157, reed);
    pattern(o, f, x + 0.177, xx - 0.171, y + 0.045, yy - 0.045, level, variant);
  }
}
function fretwork(o, level) {
  const full = edge([-22.37, southZ], [22.92, southZ]);
  const outside = [
    [
      full,
      [
        [0.49, 13.9],
        [31.12, 44.91],
      ],
      0,
    ],
    [edge([22.94, southZ], [22.94, -2.01]), [[0.25, 15.11]], 1],
    [edge([-22.37, -2.48], [-22.38, southZ]), [[0.23, 15.57]], 2],
    [edge([9.82, -2.02], [9.82, -19.88]), [[0.49, 17.57]], 0],
    [edge([-10.2, -18.62], [-10.2, -2.49]), [[0.24, 15.82]], 2],
  ];
  for (const [f, ranges, v] of outside) {
    for (const [a, b] of ranges) {
      const rows = level === 0 ? [5.53] : level === 1 ? [3.28, 5.77] : [3.28, 4.54, 5.77];
      for (const [row, y] of rows.entries()) {
        const n = level === 0 ? 1 : Math.ceil((b - a) / (level === 1 ? 5.9 : 4.3));
        for (let i = 0; i < n; i++) {
          const u = a + ((b - a) * (i + 0.082)) / n,
            uu = a + ((b - a) * (i + 0.918)) / n;
          const offset = (i + row) % 2 === 0 ? 0.13 : -0.14;
          panel(o, f, u, uu, y + offset, y + 0.59 + offset, level, v + row + i);
        }
      }
    }
  }
  panel(o, full, 14.21, 31.09, 5.55, 6.11, level, 1);
  if (level < 2) return;
  // Visible inner court decoration is masonry, and the larger hall keeps its raw wall surfaces.
  const r = outwardRing(site.patio).reverse();
  for (let i = 0; i < r.length; i++) {
    const f = edge(r[i], r[(i + 1) % r.length]);
    for (let j = 0; j < 2; j++)
      panel(
        o,
        f,
        (f.length * j) / 2 + 0.21,
        (f.length * (j + 1)) / 2 - 0.21,
        4.9,
        5.54,
        level,
        j + i,
      );
  }
}
function monoliths(o, level) {
  for (const [i, { xy, meanRadius: r }] of site.pillars.entries()) {
    const h = [2.86, 3.04, 3.16, 3.12, 2.93, 2.67][i],
      base = yFloor - 0.076;
    const shape = [
      [base, r * 1.05, r],
      [base + 0.083, r * 1.07, r * 1.04],
      [base + 0.2, r, r * 0.976],
      [base + h - 0.16, r * 0.88, r * 0.91],
      [base + h - 0.044, r * 0.81, r * 0.84],
      [base + h, r * 0.66, r * 0.67],
      [base + h + 0.008, 0.018, 0.019],
    ];
    lathe(
      o,
      'pier',
      Q(xy),
      level === 0 ? [shape[0], shape[3], shape[6]] : shape,
      [7, 9, 15, 26][level],
      i % 3 === 0 ? stone : i % 3 === 1 ? reed : warm,
      { capBottom: true },
    );
  }
}
export function buildLevel(out, level) {
  platform(out, level);
  enclosure(out, level);
  fretwork(out, level);
  monoliths(out, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
