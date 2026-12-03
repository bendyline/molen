import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
  dressed: { slot: 'wall', graph: 'stone_basalt', roughness: 0.96 },
  carving: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.97 },
  caps: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  steps: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.99 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
};

const [body, stone, light, dark, sand, etched, iron] = [
  '777470',
  '8a8580',
  'a9a29a',
  '696662',
  'a09989',
  '858174',
  '3f4943',
].map(rgb);
const mottles = ['8e8980', '9a958c', 'aaa39a', '9a9588', '817d73', 'b2aa9b', '877e74'].map(rgb);
const treadTones = ['8c8580', '8f8a85', '938a81', '898581'].map(rgb);
const riserTones = ['716c67', '7f7971', '746f68', '847d75'].map(rgb);
const { east, south } = site.axes;
const S = site.stair;
const top = S.rise;
const mix = (a, b, t) => a + (b - a) * t;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = ([x, z]) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const vol = (o, slot, ring, y, yy, tint) =>
  extrude(withFootprintCaps(o), slot, outwardRing(ring.map(Q)), y, yy, tint, { bottom: true });
const box = (o, slot, w, e, n, s, y, yy, tint) =>
  vol(
    o,
    slot,
    [
      [w, n],
      [w, s],
      [e, s],
      [e, n],
    ],
    y,
    yy,
    tint,
  );
const stairNorth = S.centerZ - S.clearWidth / 2 - 0.41;
const stairSouth = S.centerZ + S.clearWidth / 2 + 0.41;
const profiles = [
  [-0.99, -0.02, 'rock', body],
  [0.17, 0, 'caps', light],
  [0.31, 0.11, 'dressed', stone],
  [2.28, 1.32, 'dressed', sand],
  [2.41, 1.29, 'caps', stone],
  [2.57, 1.12, 'caps', light],
  [2.73, 0.99, 'dressed', dark],
  [3.33, 0.97, 'dressed', stone],
  [3.46, 0.77, 'caps', light],
  [top, 0.64, 'caps', stone],
];

function ring(inset) {
  const w = -9.28 + inset,
    e = 10.44 - inset,
    n = -9.5 + inset,
    s = 10.2 - inset;
  return [
    [w, n],
    [w, stairNorth],
    [S.xEnd, stairNorth],
    [S.xEnd, stairSouth],
    [w, stairSouth],
    [w, s],
    [e, s],
    [e, n],
  ];
}

function shell(o, level) {
  vol(o, 'rock', site.ring, -1.07, -0.91, body);
  for (let row = 1; row < profiles.length; row++) {
    const [y, inset] = profiles[row - 1],
      [yy, insetTop, slot, tint] = profiles[row];
    const bottom = ring(inset),
      upper = ring(insetTop);
    for (let i = 0; i < bottom.length; i++) {
      const j = (i + 1) % bottom.length;
      const mapped = (u, v, depth = 0) => {
        const [x1, z1] = [0, 1].map((a) => mix(bottom[i][a], bottom[j][a], u));
        const [x2, z2] = [0, 1].map((a) => mix(upper[i][a], upper[j][a], u));
        const dx = bottom[j][0] - bottom[i][0],
          dz = bottom[j][1] - bottom[i][1];
        const d = depth / Math.hypot(dx, dz);
        return P(mix(x1, x2, v) - dz * d, mix(y, yy, v), mix(z1, z2, v) + dx * d);
      };
      const length = Math.hypot(bottom[j][0] - bottom[i][0], bottom[j][1] - bottom[i][1]);
      const segmented = level >= 2 && (row === 3 || row === 7);
      const rows = segmented ? (row === 3 ? 4 : 2) : 1;
      const cols = segmented ? Math.max(1, Math.floor(length / (level === 3 ? 0.43 : 0.85))) : 1;
      for (let r = 0; r < rows; r++) {
        const edge = (c) =>
          c <= 0
            ? 0
            : c >= cols
              ? 1
              : (c + 0.19 * (((c * 13 + r * 17 + i * 19) % 9) / 4 - 1)) / cols;
        for (let c = 0; c < cols; c++) {
          const lo = edge(c),
            hi = edge(c + 1);
          const t = segmented ? mottles[(i * 17 + r * 11 + c * 13 + i * r) % mottles.length] : tint;
          quad4(
            o,
            slot,
            mapped(lo, r / rows),
            mapped(hi, r / rows),
            mapped(hi, (r + 1) / rows),
            mapped(lo, (r + 1) / rows),
            t,
          );
        }
      }
      const isOuter = i === 0 || i >= 4;
      if (isOuter && (row === 3 || row === 7) && level >= 1) {
        const panels = length > 13 ? (row === 3 ? 2 : 8) : row === 3 ? 1 : 3;
        for (let f = 0; f < panels; f++) {
          const u0 = 0.017 + (0.966 * f) / panels,
            u1 = 0.017 + (0.966 * (f + 1)) / panels;
          const m = (u, v, d) => mapped(mix(u0, u1, (i + f) % 3 === 0 ? 1 - u : u), v, d);
          const flip = (i + f) % 3 === 0;
          if (row === 3) serpent(o, m, flip, length / panels, level, i * 7 + f);
          if (row === 7 && level >= 2) glyph(o, m, flip, level, f + i * 5);
        }
      }
    }
  }
  vol(o, 'caps', ring(profiles.at(-1)[1]), top - 0.09, top + 0.006, sand);
}

function carvingTri(o, surface, f, a, b, c, tint, flip) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-10) return;
  const corners = area < 0 !== flip ? [a, c, b] : [a, b, c];
  tri(o, surface, ...corners.map((p) => f(...p)), tint);
}

function ribbon(o, surface, f, path, thick, lift, rim, center, flip) {
  const points = path.map(([u, v], i) => {
    const p = path[Math.max(0, i - 1)],
      n = path[Math.min(path.length - 1, i + 1)];
    const du = (n[0] - p[0]) * 3,
      dv = n[1] - p[1];
    const width = (path[i][2] ?? 1) * thick;
    const h = Math.hypot(du, dv);
    const a = (-dv * width) / (3 * h),
      b = (du * width) / h;
    return [
      [u - a, v - b, 0.011],
      [u - a * 0.72, v - b * 0.72, lift],
      [u + a * 0.72, v + b * 0.72, lift],
      [u + a, v + b, 0.011],
    ];
  });
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    for (let j = 0; j < 3; j++) {
      const tint = j === 1 ? center : rim;
      carvingTri(o, surface, f, a[j], b[j], b[j + 1], tint, flip);
      carvingTri(o, surface, f, a[j], b[j + 1], a[j + 1], tint, flip);
    }
  }
}

function patch(o, f, poly, depth, color, flip) {
  const pts = poly.map(([x, y]) => [x, y, depth]);
  for (let i = 1; i < pts.length - 1; i++) {
    carvingTri(o, 'carving', f, pts[0], pts[i], pts[i + 1], color, flip);
  }
}

function serpent(o, f, flip, metres, level, seed) {
  const pulse = 0.018 * ((seed % 5) - 2);
  const path = [
    [0.03, 0.19, 0.63],
    [0.12, 0.31],
    [0.17, 0.67 + pulse],
    [0.26, 0.78 + pulse],
    [0.34, 0.75 + pulse],
    [0.39, 0.56],
    [0.44, 0.32],
    [0.52, 0.23],
    [0.64, 0.24],
    [0.7, 0.45],
    [0.69, 0.67],
    [0.62, 0.73],
    [0.57, 0.6],
    [0.6, 0.48],
  ];
  const head = [
    [0.69, 0.31],
    [0.88, 0.31],
    [0.954, 0.44],
    [0.956, 0.53],
    [0.875, 0.6],
    [0.79, 0.65],
    [0.72, 0.72],
    [0.65, 0.68],
    [0.66, 0.5],
  ];
  const width = metres < 5 ? 0.051 : 0.072;
  ribbon(
    o,
    'carving',
    f,
    level === 1 ? path.filter((_, i) => i % 2 === 0 || i === path.length - 1) : path,
    width,
    0.089,
    etched,
    light,
    flip,
  );
  patch(o, f, head, 0.093, sand, flip);
  if (level < 2) return;
  ribbon(
    o,
    'carving',
    f,
    [
      [0.783, 0.5],
      [0.917, 0.49],
      [0.955, 0.53],
    ],
    0.018,
    0.106,
    dark,
    etched,
    flip,
  );
  for (let g = 0; g < 3; g++) {
    const u = 0.789 + g * 0.042;
    patch(
      o,
      f,
      [
        [u, 0.49],
        [u + 0.014, 0.455],
        [u + 0.025, 0.492],
      ],
      0.111,
      light,
      flip,
    );
  }
  for (let r = 0; r < (level === 3 ? 11 : 7); r++) {
    const t = r / (level === 3 ? 11 : 7);
    const i = Math.min(9, Math.floor(t * 10));
    const [x, y] = path[i].map((a, e) => mix(a, path[i + 1][e], t * 10 - i));
    const u = x + (seed % 2 ? 0.026 : -0.027),
      v = Math.min(0.95, y + 0.18 + (r % 3) * 0.017);
    ribbon(
      o,
      'carving',
      f,
      [
        [x, y],
        [u, v - 0.047],
        [u + 0.045, v, 0.08],
      ],
      0.021,
      0.063 + (r % 3) * 0.004,
      etched,
      sand,
      flip,
    );
  }
  const arc = [
    [0.809, 0.6],
    [0.821, 0.671],
    [0.856, 0.697],
    [0.886, 0.655],
    [0.879, 0.607],
    [0.842, 0.592],
    [0.82, 0.617],
  ];
  ribbon(o, 'carving', f, arc, 0.023, 0.115, dark, light, flip);
  if (level === 3) {
    ribbon(
      o,
      'carving',
      f,
      path.map(([u, v, w]) => [u + 0.013, v + 0.01, w]),
      0.012,
      0.105,
      dark,
      sand,
      flip,
    );
    const nested = [
      [
        [0.05, 0.27],
        [0.12, 0.48],
        [0.14, 0.69],
        [0.2, 0.87],
        [0.31, 0.89],
        [0.39, 0.76],
      ],
      [
        [0.73, 0.29],
        [0.74, 0.18],
        [0.84, 0.16],
        [0.9, 0.25],
        [0.91, 0.3],
      ],
      [
        [0.51, 0.43],
        [0.48, 0.6],
        [0.52, 0.76],
        [0.63, 0.83],
        [0.7, 0.77],
      ],
      [
        [0.65, 0.78],
        [0.69, 0.88],
        [0.77, 0.91],
        [0.81, 0.81],
      ],
    ];
    for (let g = 0; g < nested.length; g++) {
      ribbon(o, 'carving', f, nested[g], 0.016, 0.07 + 0.004 * g, etched, sand, flip);
    }
    for (const [x, y] of [
      [0.21, 0.3],
      [0.35, 0.29],
      [0.48, 0.69],
      [0.92, 0.8],
      [0.105, 0.72],
    ]) {
      ribbon(
        o,
        'carving',
        f,
        [
          [x - 0.032, y],
          [x, y + 0.05],
          [x + 0.032, y],
          [x, y - 0.05],
          [x - 0.032, y],
        ],
        0.014,
        0.054,
        etched,
        light,
        flip,
      );
    }
  }
}

function glyph(o, f, flip, level, seed) {
  const lean = (seed % 3) * 0.069;
  const outline = [
    [0.13, 0.2],
    [0.25, 0.18],
    [0.26, 0.55],
    [0.44, 0.56],
    [0.44, 0.83],
    [0.65, 0.84],
    [0.66, 0.51],
    [0.81, 0.48],
    [0.84, 0.17],
    [0.66, 0.16],
  ];
  ribbon(
    o,
    'carving',
    f,
    outline.map(([u, v]) => [u + lean, v]),
    0.028,
    0.047,
    etched,
    stone,
    flip,
  );
  if (level === 3) {
    ribbon(
      o,
      'carving',
      f,
      [
        [0.32, 0.27],
        [0.53, 0.29],
        [0.56, 0.7],
        [0.71, 0.7],
      ],
      0.026,
      0.061,
      etched,
      light,
      flip,
    );
  }
}

function stairs(o, level) {
  const count = [7, 11, 15, 15][level],
    width = S.clearWidth / 2;
  for (let i = 0; i < count; i++) {
    const x = mix(S.xStart, S.xEnd, i / count),
      xx = mix(S.xStart, S.xEnd, (i + 1) / count);
    const y = mix(S.start, top, i / count),
      yy = mix(S.start, top, (i + 1) / count);
    const blocks = level >= 2 ? 9 : 1;
    for (let j = 0; j < blocks; j++) {
      const a = S.centerZ - width + (2 * width * j) / blocks;
      const b = a + (2 * width) / blocks;
      const tone = (j * 17 + i * 11 + j * i) % treadTones.length;
      quad4(o, 'dressed', P(x, y, a), P(x, y, b), P(x, yy, b), P(x, yy, a), riserTones[tone]);
      quad4(o, 'steps', P(x, yy, a), P(x, yy, b), P(xx, yy, b), P(xx, yy, a), treadTones[tone]);
    }
  }
  for (const side of [-1, 1]) {
    const inner = S.centerZ + side * width,
      outer = inner + side * 0.6;
    const start = S.xStart - 0.13,
      end = S.xEnd + 0.08;
    const face = (x, y, z) => P(x, y, z);
    const y0 = S.start + 0.13,
      y1 = top + 0.27;
    const rim = [
      face(start, y0, inner),
      face(start, y0, outer),
      face(end, y1, outer),
      face(end, y1, inner),
    ];
    quad4(o, 'caps', ...(side >= 0 ? rim : rim.toReversed()), light);
    for (const [z, sign] of [
      [inner, -side],
      [outer, side],
    ]) {
      const arr = [P(start, -0.35, z), P(end, -0.35, z), P(end, y1, z), P(start, y0, z)];
      quad4(o, 'rock', ...(sign >= 0 ? arr : arr.toReversed()), body);
    }
    const toe = [P(start, -0.35, inner), P(start, -0.35, outer), rim[1], rim[0]];
    quad4(o, 'carving', ...(side >= 0 ? toe : toe.toReversed()), sand);
  }
}

function summit(o, level) {
  const walls = [
    [-5.9, -0.5, -7.8, -6.86, 0.73],
    [-0.5, 3.5, -7.8, -6.83, 0.63],
    [3.5, 6.62, -7.8, -6.86, 0.55],
    [6.62, 7.82, -7.8, -2.7, 0.49],
    [6.62, 7.82, -2.7, 1.48, 0.24],
    [6.62, 7.82, 1.48, 7.77, 0.4],
    [1.3, 6.62, 6.98, 7.77, 0.53],
    [-5.96, 1.3, 6.98, 7.77, 0.71],
    [-5.96, -4.91, 4.6, 6.98, 0.66],
    [-5.9, -4.85, -6.86, -4.13, 0.62],
  ];
  for (const [w, e, n, s, h] of walls) {
    box(o, 'rock', w, e, n, s, top, top + h, stone);
    if (level < 2) continue;
    const f = wallFace(Q([w, s]), Q([e, s]));
    const nx = Math.max(1, Math.floor(f.length / 0.44));
    for (let c = 0; c < nx; c++) {
      const u = (f.length * c) / nx;
      const v = (f.length * (c + 0.89)) / nx;
      const y = top + h * (0.72 + (c % 5) * 0.045);
      fbox(o, 'dressed', f, u, v, y - 0.12, y + 0.03, -0.15, 0.025, mottles[c % mottles.length]);
    }
  }
  if (level < 2) return;
  const railY = top + 0.6;
  for (const z of [stairNorth - 0.05, stairSouth + 0.05]) {
    const a = -6.5,
      b = -4.72;
    beamPath(o, 'metal', [P(a, railY, z), P(b, railY, z)], 0.041, 0.041, iron);
    for (const x of [a, (a + b) / 2, b]) {
      box(o, 'metal', x - 0.022, x + 0.022, z - 0.022, z + 0.022, top + 0.01, railY, iron);
    }
  }
}

export function buildLevel(out, level) {
  shell(out, level);
  stairs(out, level);
  summit(out, level);
}

export const buildSkyline = (out) => buildLevel(out, 0);
export const buildDistrict = (out) => buildLevel(out, 1);
export const buildStreet = (out) => buildLevel(out, 2);
export const buildCloseup = (out) => buildLevel(out, 3);
export const buildMaster = buildCloseup;
