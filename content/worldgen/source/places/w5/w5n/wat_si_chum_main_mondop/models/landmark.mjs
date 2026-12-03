import {
  beamPath,
  cross,
  loft,
  normalize,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  gilding: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.79 },
};
const brick = ['8a6957', '92735f', '826858', '786354', '967866'].map(rgb);
const lime = ['a89b82', 'bcb19b', 'b2a791', '928873', 'b6aa92'].map(rgb);
const pale = rgb('beb7a8'),
  patina = rgb('817b6c'),
  hair = rgb('6f6656');
const eyes = rgb('575048'),
  gold = rgb('a58951');
const H = 16.42,
  bound = site.half,
  seat = 0.73;
const { east, south } = site.axes;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = (x, z) => {
  const p = world([x, 0, z]);
  return [p[0], p[2]];
};
const rectangle = (a, b, c, d) => [xz(a, c), xz(a, d), xz(b, d), xz(b, c)];
const face = (ring, i) => wallFace(ring[i], ring[(i + 1) % ring.length]);
const tint = (c, t) => c.map((v) => Math.min(0.99, v * t));
const hash = (a, b) =>
  (((Math.imul(a + 759, 515982199) ^ Math.imul(b + 358, 1917422837)) >>> 0) % 2053) / 2052;
const lerp = (a, b, t) => a + (b - a) * t;
const brickFace = (out, f, u, v, lo, hi, d, level, seed) => {
  if (level < 2) return;
  const cols = Math.ceil((v - u) / (level === 2 ? 1.08 : 0.73)),
    rows = Math.ceil((hi - lo) / (level === 2 ? 0.58 : 0.32));
  const w = (v - u) / cols,
    dy = (hi - lo) / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i <= cols; i++) {
      const g = hash(i + j * 21, seed),
        m = hash(Math.floor(i / 3), seed + Math.floor(j / 4));
      const h = lo + (j + 0.04) * dy,
        top = lo + (j + 0.91) * dy;
      const a = Math.max(u, u + (i - (j % 2) * 0.49) * w) + 0.021,
        b = Math.min(v, u + (i + 1 - (j % 2) * 0.49) * w) - 0.023;
      if (b - a < 0.08 || (g > 0.73 && m > 0.37)) continue;
      const residual = (h > 8.4 && g < 0.58) || (h > 3.5 && (m > 0.66 || g > 0.71));
      const c = tint((residual ? lime : brick)[(i + j + seed) % 5], 0.75 + 0.33 * m + 0.081 * g);
      quad4(
        out,
        residual ? 'plaster' : 'brick',
        f.P(a, h, d + 0.019),
        f.P(b, h, d + 0.019),
        f.P(b, top, d + 0.019),
        f.P(a, top, d + 0.019),
        c,
      );
    }
};
function platform(out) {
  const outline = site.outline;
  const inner = rectangle(-8.92, 10.64, -8.26, 8.26);
  extrude(withFootprintCaps(out), 'brick', outline, -1.49, -0.02, brick[2], { bottom: true });
  extrude(withFootprintCaps(out), 'stone', inner, -0.028, 0.15, patina);
  extrude(
    withFootprintCaps(out),
    'stone',
    rectangle(-8.57, 1.25, -6.73, 6.73),
    0.136,
    seat,
    patina,
  );
}
function openEastSection(out, f, mid, frontA, frontB, y0, y1, innerD, c, slot) {
  for (const side of [-1, 1]) {
    const limit = side === -1 ? 0 : f.length;
    const a = mid + side * frontA,
      b = mid + side * frontB;
    const corners =
      side === -1
        ? [
            [limit, y0],
            [a, y0],
            [b, y1],
            [limit, y1],
          ]
        : [
            [a, y0],
            [limit, y0],
            [limit, y1],
            [b, y1],
          ];
    const outer = corners.map(([u, y]) => f.P(u, y, 0)),
      inner = corners.map(([u, y]) => f.P(u, y, -innerD));
    quad4(out, slot, ...outer, c);
    quad4(out, slot, ...inner.toReversed(), tint(c, 0.84));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad4(out, slot, outer[j], outer[i], inner[i], inner[j], tint(c, 0.89));
    }
  }
}
function cornice(out, f, level, crest) {
  const strips =
    level === 0
      ? [[15.91, crest, 0.12]]
      : [
          [15.48, 15.61, 0.041],
          [15.62, 15.75, 0.16],
          [15.75, 16.11, 0.23],
          [16.11, 16.24, 0.1],
          [16.24, crest, 0.04],
        ];
  for (const [lo, hi, d] of strips)
    fbox(out, 'stone', f, 0.014, f.length - 0.014, lo, hi, -0.22, d, patina);
  if (level === 0) return;
  const count = Math.round(f.length / (level === 1 ? 1.81 : 0.81));
  for (let i = 0; i < count; i++) {
    const u = (f.length * (i + 0.5)) / count;
    const a = level === 1 ? 0.27 : 0.24;
    const y = 15.13;
    const d = 0.021;
    const c = tint(lime[i % 5], 0.84 + 0.12 * hash(i, 62));
    const p = [
      f.P(u - a, y, d),
      f.P(u + a, y, d),
      f.P(u + a, y + 0.34, d),
      f.P(u, y + 0.59, d),
      f.P(u - a, y + 0.34, d),
    ];
    tri(out, 'plaster', p[2], p[3], p[4], c);
    quad4(out, 'plaster', p[0], p[1], p[2], p[4], c);
    if (level > 1) {
      const edge = 0.047;
      fbox(out, 'plaster', f, u - a - edge, u - a, y - 0.09, y + 0.39, 0, 0.098, c);
      fbox(out, 'plaster', f, u + a, u + a + edge, y - 0.09, y + 0.39, 0, 0.098, c);
    }
  }
}
function architecture(out, level) {
  platform(out);
  const ring = site.outline.toReversed(),
    rows = [
      [0, 3.3, 'brick', brick[2]],
      [3.3, 5.75, 'brick', brick[4]],
      [5.75, 15.7, 'plaster', lime[0]],
      [15.7, H, 'stone', patina],
    ];
  const eastOpen = [
    [0, 3.3, 1.43, 1.46],
    [3.3, 5.75, 1.46, 1.35],
    [5.75, 8.4, 1.35, 1.19],
    [8.4, 11.6, 1.19, 0.7],
    [11.6, 14.17, 0.7, 0.31],
    [14.17, 15.52, 0.31, 0.12],
  ];
  const wallThickness = [3.32, 3.57, 3.17, 3.98];
  for (let i = 0; i < 4; i++) {
    const f = face(ring, i),
      mid = f.length * 0.5;
    const d = wallThickness[i];
    const crest = H - i * 0.026;
    if (i === 1) {
      for (const [index, [lo, hi, a, b]] of eastOpen.entries()) {
        openEastSection(
          out,
          f,
          mid,
          a,
          b,
          lo,
          hi,
          d,
          index <= 1 ? brick[3] : lime[index % 5],
          index <= 1 ? 'brick' : 'plaster',
        );
        brickFace(
          out,
          f,
          0,
          mid - Math.max(a, b) - 0.055,
          lo,
          Math.min(hi, lo + 3.4),
          0,
          level,
          89 + index,
        );
        brickFace(
          out,
          f,
          mid + Math.max(a, b) + 0.055,
          f.length,
          lo,
          Math.min(hi, lo + 3.4),
          0,
          level,
          140 + index,
        );
      }
      fbox(out, 'plaster', f, 0, f.length, 15.51, crest, -d, 0, lime[2], { bottom: true });
      if (level >= 2)
        for (const sign of [-1, 1]) {
          const u = mid + sign * 2.29;
          fbox(out, 'brick', f, u - 0.49, u + 0.49, 0.28, 9.25, -0.09, 0.052, brick[3]);
          fbox(out, 'plaster', f, u - 0.6, u + 0.6, 9.06, 9.26, -0.08, 0.23, lime[0]);
        }
    } else {
      for (const [j, [lo, hi, slot, c]] of rows.entries()) {
        fbox(out, slot, f, 0, f.length, lo - 0.012, Math.min(hi, crest), -d, 0, c);
        brickFace(
          out,
          f,
          0.022,
          f.length - 0.022,
          lo + 0.01,
          Math.min(hi - 0.02, lo + 4.25),
          0,
          level,
          i * 21 + j,
        );
      }
    }
    cornice(out, f, level, crest + 0.018);
  }
  for (const sign of [-1, 1]) {
    const f = wallFace(xz(6.35, sign * 8.88), xz(-8.46, sign * 8.88));
    const ring = sign === 1 ? f : wallFace(xz(-8.46, sign * 8.88), xz(6.35, sign * 8.88));
    for (const [i, station] of [-7.91, -5.83, -3.41, 2.43].entries()) {
      const width = i === 3 ? 0.59 : 0.72;
      const z = (8.84 - [1.19, 0.99, 0.74, 0.28][i]) * sign;
      const footprint = rectangle(
        station - width,
        station + width,
        Math.min(z, sign * 9.25),
        Math.max(z, sign * 9.25),
      );
      extrude(
        withFootprintCaps(out),
        'brick',
        footprint,
        0.14,
        H - [0.09, 0.28, 0.11, 1.34][i],
        brick[i],
      );
    }
    if (level >= 2)
      brickFace(out, ring, 0.015, ring.length - 0.015, 0.28, 6.85, 0.043, level, sign + 101);
  }
}

const bodyStation = -5.38;
const segments = [6, 10, 18, 28];
function profiles(out, layers, level, color, slot = 'plaster') {
  const count = segments[level];
  const rings = layers.map(([y, x, z, dx, dz]) => radialRing(y, dx, dz, count, [x, z]).map(world));
  loft(out, slot, rings, color);
}
function oval(out, center, r, level, color, slot = 'plaster', rows = 6) {
  const layers = Array.from({ length: rows + 1 }, (_, i) => {
    const theta = (i / rows - 0.5) * Math.PI;
    const f = Math.max(0.012, Math.cos(theta));
    return [center[1] + r[1] * Math.sin(theta), center[0], center[2], r[0] * f, r[2] * f];
  });
  profiles(out, layers, level, color, slot);
}
function limb(out, stations, level, c, slot = 'plaster', sides = segments[level]) {
  let alongRing;
  const rings = stations.map(([x, y, z, r, k], i) => {
    const a = stations[Math.max(i - 1, 0)],
      b = stations[Math.min(i + 1, stations.length - 1)];
    const v = normalize([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const reference = Math.abs(v[1]) < 0.92 ? [0, 1, 0] : [0, 0, 1];
    const u = alongRing ? normalize(cross(cross(v, alongRing), v)) : normalize(cross(v, reference));
    alongRing = u;
    const t = cross(v, u);
    return Array.from({ length: sides }, (_, j) => {
      const p = (j / sides) * 2 * Math.PI;
      return world(
        [x, y, z].map((m, l) => m + Math.cos(p) * u[l] * r + Math.sin(p) * t[l] * r * k),
      );
    });
  });
  for (let j = 1; j < rings.length; j++) {
    const previous = rings[j - 1];
    const next = rings[j];
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides;
      // Twisted lofts at elbows and knees need individually shaded faces.
      tri(out, slot, previous[i], previous[k], next[k], c);
      tri(out, slot, previous[i], next[k], next[i], c);
    }
  }
  fan(out, slot, rings[0].toReversed(), c);
  fan(out, slot, rings.at(-1), c);
}
const shorter = (data, level) =>
  level === 0 ? [data[0], data[Math.floor(data.length * 0.5)], data.at(-1)] : data;
const line = (out, data, w, d, c) => beamPath(out, 'plaster', data.map(world), w, d, c);

function sculpture(out, level) {
  profiles(
    out,
    shorter(
      [
        [3.12, -4.86, 0, 2.02, 2.16],
        [4.2, -5.14, 0, 1.43, 1.89],
        [5.36, -5.39, 0, 1.29, 1.46],
        [6.33, -5.4, 0, 1.24, 1.51],
        [7.56, -5.43, 0, 1.48, 1.78],
        [8.8, -5.46, 0, 1.63, 2.45],
        [9.58, -5.61, 0, 1.62, 2.72],
        [10.4, -5.77, 0, 1.32, 2.15],
        [10.82, -5.72, 0, 0.83, 1.22],
        [11.25, -5.63, 0, 0.71, 0.68],
        [11.68, -5.55, 0, 0.73, 0.7],
      ],
      level,
    ),
    level,
    pale,
  );
  // Knees rise at the sides; the crossed shins stack across the lower front.
  if (level === 0) {
    oval(out, [-3.7, 1.93, 2.42], [2.42, 1.2, 3.23], level, pale, 'plaster', 4);
    oval(out, [-3.64, 1.99, -2.43], [2.49, 1.26, 3.22], level, pale, 'plaster', 4);
    oval(out, [-1.87, 1.62, 0], [1.54, 0.91, 3.99], level, patina, 'plaster', 4);
    return;
  }
  limb(
    out,
    [
      [-5.74, 1.96, 1.28, 1.28, 0.9],
      [-5.52, 2.11, 3.21, 1.56, 0.91],
      [-4.4, 1.91, 4.64, 1.59, 0.87],
      [-2.93, 1.78, 4.42, 1.38, 0.86],
      [-1.33, 1.6, 2.23, 1.0, 0.79],
      [0.12, 1.59, 0.25, 0.68, 0.66],
      [0.13, 1.52, -2.79, 0.37, 0.74],
    ],
    level,
    patina,
  );
  limb(
    out,
    [
      [-5.53, 1.92, -1.31, 1.26, 0.89],
      [-5.19, 2.16, -3.41, 1.56, 0.97],
      [-4.14, 1.97, -4.57, 1.7, 0.91],
      [-2.08, 2.12, -3.99, 1.33, 0.86],
      [-1.37, 2.39, -1.64, 1.01, 0.68],
      [-1.42, 2.77, 0.72, 0.64, 0.59],
      [-2.13, 2.99, 2.63, 0.37, 0.67],
    ],
    level,
    tint(pale, 0.93),
  );
  limb(
    out,
    [
      [bodyStation, 9.74, 2.28, 0.86, 1.03],
      [-5.26, 8.59, 2.59, 0.88, 1.14],
      [-4.94, 6.74, 2.72, 0.71, 1.23],
      [-4.12, 4.69, 2.9, 0.63, 1.17],
      [-3.43, 3.95, 2.94, 0.7, 1.02],
      [-2.55, 3.71, 3.4, 0.64, 0.9],
      [-2.04, 3.58, 3.59, 0.47, 0.83],
    ],
    level,
    tint(pale, 0.93),
  );
  limb(
    out,
    [
      [bodyStation, 9.77, -2.33, 0.88, 1.01],
      [-5.26, 8.69, -2.69, 0.91, 1.11],
      [-5.02, 6.55, -2.84, 0.72, 1.22],
      [-4.58, 4.52, -2.98, 0.65, 1.1],
      [-3.86, 3.73, -2.83, 0.66, 1.1],
      [-3.45, 3.58, -1.96, 0.58, 0.96],
      [-3.17, 3.55, -1.04, 0.44, 0.83],
    ],
    level,
    tint(pale, 0.9),
  );
  oval(out, [-1.86, 3.34, 3.55], [0.66, 0.39, 0.66], level, patina);
  oval(out, [-3.08, 3.41, -0.46], [0.51, 0.25, 0.91], level, pale);
  if (level >= 2) {
    for (let i = 0; i < 5; i++) {
      const z = 3.12 + i * 0.249,
        f = 1 - Math.abs(i - 2) * 0.13;
      const end = 1.55 + (1 - f) * 1.33;
      limb(
        out,
        [
          [-1.55, 3.36, z, 0.166, 0.86],
          [-1.13, 3.03, z + 0.11, 0.142, 0.84],
          [-0.93, 2.48, z + 0.14, 0.124, 0.8],
          [-0.79, end, z + 0.17, 0.102, 0.76],
        ],
        level,
        patina,
        'plaster',
        8,
      );
      limb(
        out,
        [
          [-0.81, end + 0.22, z + 0.167, 0.104, 0.85],
          [-0.774, end, z + 0.172, 0.101, 0.81],
          [-0.763, end - 0.091, z + 0.173, 0.048, 0.75],
        ],
        level,
        gold,
        'gilding',
        8,
      );
    }
    for (let i = 0; i < 4; i++) {
      limb(
        out,
        [
          [-3.009 + i * 0.215, 3.31, -0.53, 0.117, 0.79],
          [-2.967 + i * 0.215, 3.33, 0.021, 0.098, 0.82],
          [-3.005 + i * 0.215, 3.39, 0.393, 0.066, 0.78],
        ],
        level,
        pale,
        'plaster',
        8,
      );
    }
    line(
      out,
      [
        [-4.45, 10.04, -1.49],
        [-4.07, 9.88, -1.59],
        [-3.98, 9.14, -1.23],
        [-4.05, 8.16, -0.91],
        [-4.29, 7.03, -0.75],
        [-4.32, 5.32, -0.63],
        [-4.12, 4.44, -0.8],
      ],
      0.34,
      0.1,
      patina,
    );
    line(
      out,
      [
        [-4.35, 9.64, -1.35],
        [-4.02, 9.15, -1.08],
        [-4.01, 8.58, -0.68],
        [-4.06, 8.17, 0.03],
        [-4.15, 7.98, 0.59],
        [-4.24, 7.79, 1.16],
      ],
      0.101,
      0.066,
      tint(pale, 0.88),
    );
    line(
      out,
      [
        [-0.28, 1.45, 3.87],
        [0.14, 1.39, 2.96],
        [0.28, 1.47, 1.27],
        [0.38, 1.51, 0.14],
        [0.14, 1.47, -1.66],
      ],
      0.093,
      0.06,
      tint(pale, 0.81),
    );
  }
}
const headProfile = [
  [11.26, -5.54, 0, 0.54, 0.49],
  [11.58, -5.49, 0, 0.69, 0.78],
  [11.95, -5.48, 0, 0.88, 1.02],
  [12.41, -5.52, 0, 0.99, 1.1],
  [12.88, -5.52, 0, 0.98, 1.12],
  [13.28, -5.59, 0, 0.99, 1.17],
  [13.64, -5.63, 0, 0.97, 1.135],
  [13.98, -5.67, 0, 0.91, 0.98],
  [14.17, -5.77, 0, 0.74, 0.79],
];
function statueHead(out, level) {
  const base = shorter(headProfile, level);
  profiles(out, base, level, pale);
  profiles(
    out,
    shorter(
      [
        [13.48, -5.72, 0, 1.05, 1.18],
        [13.84, -5.74, 0, 1.05, 1.12],
        [14.15, -5.8, 0, 0.97, 0.99],
        [14.43, -5.82, 0, 0.67, 0.7],
        [14.59, -5.86, 0, 0.21, 0.27],
      ],
      level,
    ),
    level,
    hair,
  );
  profiles(
    out,
    shorter(
      [
        [14.35, -5.8, 0, 0.38, 0.36],
        [14.69, -5.77, 0, 0.28, 0.29],
        [15.1, -5.67, 0, 0.16, 0.16],
        [15.48, -5.61, 0, 0.071, 0.084],
        [15.73, -5.55, 0, 0.01, 0.013],
      ],
      level,
    ),
    level,
    tint(pale, 0.84),
  );
  if (level === 0) return;
  for (const side of [-1, 1]) {
    limb(
      out,
      [
        [-5.34, 13.37, side * 1.01, 0.13, 1.31],
        [-5.28, 12.79, side * 1.07, 0.19, 0.96],
        [-5.27, 12.19, side * 1.08, 0.13, 1.06],
        [-5.38, 11.59, side * 0.91, 0.085, 0.93],
      ],
      level,
      pale,
      'plaster',
      8,
    );
    if (level < 2) continue;
    line(
      out,
      [
        [-4.72, 13.158, side * 0.121],
        [-4.6, 13.231, side * 0.42],
        [-4.67, 13.217, side * 0.68],
        [-4.79, 13.1, side * 0.84],
      ],
      0.059,
      0.088,
      patina,
    );
    line(
      out,
      [
        [-4.65, 12.967, side * 0.143],
        [-4.58, 12.941, side * 0.369],
        [-4.67, 12.921, side * 0.66],
        [-4.73, 12.97, side * 0.77],
      ],
      0.045,
      0.057,
      eyes,
    );
  }
  if (level < 2) return;
  limb(
    out,
    [
      [-4.66, 13.17, 0, 0.107, 1.21],
      [-4.52, 12.95, 0, 0.16, 1.12],
      [-4.42, 12.64, 0, 0.152, 1.06],
      [-4.37, 12.483, 0, 0.151, 1.19],
      [-4.51, 12.431, 0, 0.135, 1.09],
    ],
    level,
    tint(pale, 0.9),
    'plaster',
    10,
  );
  line(
    out,
    [
      [-4.628, 12.19, -0.397],
      [-4.529, 12.23, -0.19],
      [-4.497, 12.211, 0],
      [-4.53, 12.23, 0.19],
      [-4.63, 12.19, 0.4],
    ],
    0.053,
    0.055,
    eyes,
  );
  line(
    out,
    [
      [-4.626, 12.141, -0.26],
      [-4.559, 12.119, 0],
      [-4.626, 12.141, 0.26],
    ],
    0.06,
    0.06,
    tint(pale, 0.81),
  );
  for (let j = 0; j < (level === 2 ? 3 : 4); j++) {
    const count = [17, 20, 18, 14][j],
      h = 13.58 + j * 0.235,
      scale = [1.04, 1.02, 0.92, 0.76][j];
    for (let i = 0; i < count; i++) {
      const a = ((i + (j % 2) * 0.5) / count) * 2 * Math.PI;
      const r = 0.095 + 0.034 * hash(i, 100 + j);
      oval(
        out,
        [-5.74 + Math.cos(a) * scale, h, Math.sin(a) * scale * 1.06],
        [r, r * 0.94, r],
        0,
        tint(hair, 0.91 + 0.16 * hash(i, 105 + j * j)),
        'plaster',
        3,
      );
    }
  }
}
function build(out, level) {
  architecture(out, level);
  sculpture(out, level);
  statueHead(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
