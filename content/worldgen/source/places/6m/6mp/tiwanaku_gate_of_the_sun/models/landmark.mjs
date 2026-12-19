import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.93 },
  carving: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.91 },
  bed: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
};
const { axis, front, openingHeight: lintelY, openedPortal } = site;
const P = (x, y, z) => [axis[0] * x + front[0] * z, y, axis[1] * x + front[1] * z];
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const rnd = (n) => ((n * 71 + 9 + (n % 7) * 47) % 91) / 90;
const weathered = rgb('a29489'),
  basalt = rgb('9b8f86'),
  gray = rgb('b3a599'),
  highlight = rgb('c0b1a1'),
  shadow = rgb('766b62'),
  fissure = rgb('514641'),
  gran = rgb('aa9c86');
const F = wallFace([0, 0], axis);
const fromRect = (out, slot, u0, u1, y0, y1, d0, d1, color, bottom = false) =>
  fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom });

function quad(out, slot, a, b, c, d, color) {
  quad4(out, slot, P(...a), P(...b), P(...c), P(...d), color);
}

function face(out, slot, a, b, c, d, z, color, back = false) {
  const points = [P(...a, z), P(...b, z), P(...c, z), P(...d, z)];
  quad4(out, slot, ...(back ? points.toReversed() : points), color);
}

function stroke(out, a, b, width, color, depth = 0.283, slot = 'carving') {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = Math.hypot(dx, dy);
  if (length < 0.001) return;
  const x = (-dy * width * 0.5) / length,
    y = (dx * width * 0.5) / length;
  face(
    out,
    slot,
    [a[0] - x, a[1] - y],
    [b[0] - x, b[1] - y],
    [b[0] + x, b[1] + y],
    [a[0] + x, a[1] + y],
    depth,
    color,
  );
}

function path(out, points, width, color, depth = 0.283, slot = 'carving') {
  for (let i = 1; i < points.length; i++)
    stroke(out, points[i - 1], points[i], width, color, depth, slot);
}

const base = -0.145;
const profileLeft = [
  [base, -1.984],
  [0.62, -1.993],
  [0.91, -1.976],
  [1.016, -1.912],
  [1.137, -1.923],
  [1.255, -1.981],
  [lintelY, -1.977],
];
const profileRight = [
  [base, 1.974],
  [0.71, 1.985],
  [1.395, 1.965],
  [lintelY, 1.967],
];
const frontDepth = 0.207,
  backDepth = -0.334;
const at = (samples, y) => {
  const i = samples.findIndex(([height]) => height >= y);
  if (i < 1) return samples[Math.max(i, 0)][1];
  const [a, x] = samples[i - 1],
    [b, z] = samples[i];
  return lerp(x, z, (y - a) / (b - a));
};

function wallSide(out, i, back, level) {
  const profile = i === 0 ? profileLeft : profileRight;
  const small = i === 0 ? [-1.635, -1.304] : [1.347, 1.667];
  const pocket = i === 0 ? [-1.465, -0.881] : [0.861, 1.479];
  const u0 = back ? 0.248 : 0.945,
    u1 = back ? 1.52 : 1.09;
  const z0 = back ? backDepth : frontDepth,
    z1 = back ? -0.076 : 0.099;
  const hole = back ? pocket : small;
  const edge = (y) => {
    const outer = at(profile, y);
    const inner = lerp(openedPortal.bottom[i], openedPortal.top[i], Math.max(0, y / lintelY));
    return i === 0 ? [outer, inner] : [inner, outer];
  };
  const heights = [...new Set([...profile.map(([y]) => y), u0, u1])].sort((a, b) => a - b);
  for (let j = 1; j < heights.length; j++) {
    const y0 = heights[j - 1],
      y1 = heights[j];
    const p = edge(y0),
      q = edge(y1);
    const color = mix(basalt, weathered, 0.55 + rnd(i * 17 + j) * 0.13);
    if (y0 >= u0 && y1 <= u1) {
      face(out, 'stone', [p[0], y0], [hole[0], y0], [hole[0], y1], [q[0], y1], z0, color, back);
      face(out, 'stone', [hole[1], y0], [p[1], y0], [q[1], y1], [hole[1], y1], z0, color, back);
    } else face(out, 'stone', [p[0], y0], [p[1], y0], [q[1], y1], [q[0], y1], z0, color, back);
  }
  const [l, r] = hole,
    c = mix(shadow, basalt, 0.27);
  face(out, 'stone', [l, u0], [r, u0], [r, u1], [l, u1], z1, c, back);
  const [a, b] = back ? [z1, z0] : [z0, z1];
  quad(out, 'carving', [r, u0, a], [l, u0, a], [l, u0, b], [r, u0, b], weathered);
  quad(out, 'carving', [l, u1, a], [r, u1, a], [r, u1, b], [l, u1, b], shadow);
  const ends = back ? [r, l] : [l, r];
  quad(out, 'stone', [ends[0], u0, b], [ends[0], u0, a], [ends[0], u1, a], [ends[0], u1, b], gray);
  quad(
    out,
    'stone',
    [ends[1], u0, a],
    [ends[1], u0, b],
    [ends[1], u1, b],
    [ends[1], u1, a],
    weathered,
  );
  if (back && level > 0) {
    const lip = -0.406;
    for (const x of [l - 0.054, r + 0.054])
      fromRect(
        out,
        'carving',
        x - 0.06,
        x + 0.06,
        u0 - 0.034,
        u1 + 0.1,
        lip,
        z0 + 0.007,
        mix(gray, basalt, 0.42),
      );
    fromRect(
      out,
      'carving',
      l - 0.117,
      r + 0.117,
      u1 + 0.027,
      u1 + 0.163,
      lip,
      z0 + 0.007,
      weathered,
      true,
    );
    fromRect(
      out,
      'carving',
      l - 0.092,
      r + 0.092,
      u0 - 0.071,
      u0,
      lip,
      z0 + 0.007,
      mix(highlight, basalt, 0.42),
    );
  }
  if (!back) {
    // The edge of each monolithic pier and the recessed aperture jamb.
    for (let j = 1; j < heights.length; j++) {
      const y0 = heights[j - 1],
        y1 = heights[j];
      const p = edge(y0),
        q = edge(y1);
      quad(
        out,
        'stone',
        [p[0], y0, backDepth],
        [p[0], y0, frontDepth],
        [q[0], y1, frontDepth],
        [q[0], y1, backDepth],
        basalt,
      );
      quad(
        out,
        'stone',
        [p[1], y0, frontDepth],
        [p[1], y0, backDepth],
        [q[1], y1, backDepth],
        [q[1], y1, frontDepth],
        weathered,
      );
    }
  }
}

const crownLeft = [
  [-1.988, -1.981, 2.847],
  [-1.64, -1.64, 2.899],
  [-0.98, -0.98, 2.928],
  [-0.6, -0.6, 2.992],
  [-0.18, -0.18, 3.019],
  [0.2, 0.2, 3.017],
  [0.454, 0.925, 2.973],
];
const crownRight = [
  [0.478, 0.951, 2.964],
  [1.27, 1.27, 2.913],
  [1.67, 1.67, 2.876],
  [1.985, 1.984, 2.813],
];
const friezeZ = 0.267;

function lintel(out, crest) {
  for (let i = 1; i < crest.length; i++) {
    const [a, ax, topA] = crest[i - 1],
      [b, bx, topB] = crest[i];
    const color = mix(basalt, weathered, 0.47 + rnd(i) * 0.21);
    face(out, 'stone', [a, lintelY], [b, lintelY], [bx, topB], [ax, topA], friezeZ, color);
    face(
      out,
      'stone',
      [a, lintelY],
      [b, lintelY],
      [bx, topB],
      [ax, topA],
      backDepth,
      mix(color, shadow, 0.18),
      true,
    );
    quad(
      out,
      'stone',
      [ax, topA, friezeZ],
      [bx, topB, friezeZ],
      [bx, topB, backDepth],
      [ax, topA, backDepth],
      mix(gray, basalt, 0.28),
    );
    quad(
      out,
      'stone',
      [b, lintelY, friezeZ],
      [a, lintelY, friezeZ],
      [a, lintelY, backDepth],
      [b, lintelY, backDepth],
      shadow,
    );
  }
  for (const [i, vertex] of [crest[0], crest.at(-1)].entries()) {
    const [a, ax, y] = vertex;
    const ends = [
      [a, lintelY, backDepth],
      [a, lintelY, friezeZ],
      [ax, y, friezeZ],
      [ax, y, backDepth],
    ];
    quad(out, 'stone', ...(i === 0 ? ends : ends.toReversed()), basalt);
  }
}

const split = (y) => lerp(0.466, 0.94, (y - lintelY) / (2.968 - lintelY));
const centerTop = 3.009;
function fracture(out, level) {
  const upper = [
    [0.465, lintelY],
    [0.53, 1.99],
    [0.59, 2.15],
    [0.69, 2.38],
    [0.79, 2.594],
    [0.861, 2.801],
    [0.935, 2.967],
  ];
  path(out, upper, 0.018, mix(shadow, fissure, 0.42), 0.259);
  if (level > 0) {
    path(
      out,
      [
        [0.452, 1.553],
        [0.48, 1.624],
        [0.427, 1.742],
        [0.459, lintelY],
      ],
      0.013,
      shadow,
      0.214,
    );
    for (let i = 1; i < upper.length; i++) {
      const [x, y] = upper[i - 1],
        [u, v] = upper[i];
      const edge = Math.max(0.008, 0.011 - rnd(i) * 0.006);
      stroke(out, [x - edge, y], [u - edge, v], 0.008, mix(gray, highlight, 0.31), 0.269);
    }
  }
}

function relief(out, level) {
  const levelDepth = level === 0 ? 0.024 : level === 1 ? 0.036 : 0.045;
  const shades = [
    mix(gray, basalt, 0.39),
    mix(gray, basalt, 0.58),
    mix(highlight, basalt, 0.54),
    weathered,
  ];
  // The frontal Staff God occupies the full height of the three upper registers.
  const body = [
    [-0.126, 2.594],
    [0.125, 2.594],
    [0.141, 2.502],
    [0.131, 2.369],
    [0.187, 2.321],
    [-0.187, 2.321],
    [-0.125, 2.414],
  ];
  for (let i = 1; i < body.length - 1; i++)
    tri(
      out,
      'carving',
      P(...body[0], friezeZ + levelDepth),
      P(...body[i + 1], friezeZ + levelDepth),
      P(...body[i], friezeZ + levelDepth),
      shades[0],
    );
  fromRect(
    out,
    'carving',
    -0.107,
    0.103,
    2.707,
    2.896,
    friezeZ - 0.008,
    friezeZ + levelDepth + 0.011,
    shades[0],
    true,
  );
  for (const side of [-1, 1]) {
    const x = side * 0.214;
    fromRect(
      out,
      'carving',
      x - 0.018,
      x + 0.018,
      2.303,
      2.986,
      friezeZ - 0.005,
      friezeZ + levelDepth,
      shades[2],
      true,
    );
    fromRect(
      out,
      'carving',
      side < 0 ? -0.202 : 0.081,
      side < 0 ? -0.079 : 0.202,
      2.505,
      2.553,
      friezeZ,
      friezeZ + levelDepth * 0.78,
      shades[1],
      true,
    );
    fromRect(
      out,
      'carving',
      side < 0 ? -0.159 : 0.05,
      side < 0 ? -0.055 : 0.15,
      2.263,
      2.324,
      friezeZ,
      friezeZ + levelDepth * 0.94,
      shades[2],
      true,
    );
  }
  if (level === 0) return;
  const reliefZ = friezeZ + levelDepth + 0.013;
  for (const x of [-0.048, 0.048])
    fromRect(
      out,
      'carving',
      x - 0.02,
      x + 0.02,
      2.803,
      2.817,
      reliefZ - 0.01,
      reliefZ + 0.007,
      shadow,
      true,
    );
  fromRect(
    out,
    'carving',
    -0.015,
    0.013,
    2.765,
    2.809,
    reliefZ - 0.009,
    reliefZ + 0.021,
    shades[2],
    true,
  );
  stroke(out, [-0.034, 2.737], [0.033, 2.737], 0.013, shadow, reliefZ);
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (0.05 + (0.9 * i) / 12),
      sin = Math.sin(a),
      cos = Math.cos(a);
    stroke(
      out,
      [0.116 * cos, 2.785 + 0.116 * sin],
      [0.177 * cos, Math.min(centerTop, 2.797 + 0.19 * sin)],
      0.011,
      shades[1 + (i % 2)],
      friezeZ + 0.02,
    );
  }
  for (const y of [2.286, 2.314, 2.804])
    if (y < 2.75) stroke(out, [-0.248, y], [0.248, y], 0.01, shades[2], friezeZ + 0.013);
  for (let i = 0; i < (level === 1 ? 4 : 8); i++) {
    const x = lerp(-0.11, 0.105, i / (level === 1 ? 3 : 7));
    stroke(out, [x, 2.348], [x + 0.009, 2.388], 0.008, shades[1], friezeZ + levelDepth + 0.003);
  }
}

function registerMotif(out, u, y, w, h, toward, row, lod, n) {
  const at = ([x, z]) => [u + toward * x * w, y + z * h];
  const localPath = (points, width, color, z = 0.277) => {
    const p = points.map(at);
    for (let i = 1; i < p.length; i++)
      if (
        (p[i - 1][0] < split(p[i - 1][1]) - 0.029 && p[i][0] < split(p[i][1]) - 0.029) ||
        (p[i - 1][0] > split(p[i - 1][1]) + 0.029 && p[i][0] > split(p[i][1]) + 0.029)
      )
        stroke(out, p[i - 1], p[i], width, color, z);
  };
  const worn = mix(weathered, gray, 0.15 + rnd(n) * 0.34),
    line = mix(shadow, basalt, 0.62);
  localPath(
    [
      [-0.41, -0.45],
      [-0.41, 0.42],
      [0.42, 0.42],
    ],
    0.008,
    line,
  );
  if (lod < 2) {
    localPath(
      [
        [-0.23, 0.18],
        [-0.07, 0.11],
        [0.09, 0.11],
        [0.17, 0.28],
      ],
      0.015,
      worn,
    );
    localPath(
      [
        [-0.06, 0.1],
        [0.01, -0.15],
        [0.3, -0.26],
      ],
      0.017,
      worn,
    );
    return;
  }
  localPath(
    [
      [-0.3, 0.18],
      [-0.25, 0.3],
      [-0.11, 0.3],
      [-0.06, 0.23],
      [-0.02, 0.1],
      [0.095, 0.07],
    ],
    0.011,
    worn,
  );
  localPath(
    [
      [-0.06, 0.1],
      [-0.02, -0.11],
      [0.14, -0.02],
      [0.25, -0.28],
      [0.31, -0.29],
    ],
    0.017,
    worn,
  );
  localPath(
    [
      [-0.02, -0.04],
      [0.03, -0.28],
      [-0.15, -0.29],
    ],
    0.012,
    worn,
  );
  localPath(
    [
      [0.04, 0.09],
      [0.19, 0.25],
      [0.3, 0.17],
      [0.31, -0.21],
    ],
    0.01,
    worn,
  );
  localPath(
    [
      [-0.12, 0.29],
      [-0.05, 0.24],
      [0.04, 0.248],
      [0.11, 0.18],
    ],
    0.01,
    line,
  );
  localPath(
    row === 1
      ? [
          [0.16, 0.29],
          [0.26, 0.34],
          [0.36, 0.25],
          [0.27, 0.22],
          [0.16, 0.29],
        ]
      : [
          [0.14, 0.25],
          [0.17, 0.37],
          [0.28, 0.36],
          [0.29, 0.21],
          [0.21, 0.19],
          [0.14, 0.25],
        ],
    0.012,
    worn,
  );
  if (lod === 3) {
    localPath(
      [
        [-0.31, 0.155],
        [-0.19, 0.13],
        [-0.16, 0.25],
      ],
      0.008,
      line,
    );
    localPath(
      [
        [0.13, 0.07],
        [0.22, 0.01],
        [0.17, -0.049],
        [0.11, -0.023],
      ],
      0.009,
      line,
    );
    localPath(
      [
        [0.0, -0.25],
        [0.092, -0.32],
        [0.16, -0.3],
      ],
      0.008,
      line,
    );
    localPath(
      [
        [0.22, 0.303],
        [0.25, 0.308],
      ],
      0.01,
      line,
    );
    localPath(
      [
        [0.32, 0.24],
        [0.351, 0.26],
        [0.342, 0.34],
      ],
      0.007,
      worn,
    );
  }
}

function frieze(out, level) {
  const lowY = 1.848,
    reliefY = 2.087;
  const tone = mix(basalt, gray, 0.48);
  for (const [l, r] of [
    [-1.97, 0.452],
    [0.486, 1.969],
  ]) {
    stroke(out, [l, lowY], [r, lowY], 0.026, tone, 0.276);
    stroke(out, [l, reliefY], [r, reliefY], 0.016, tone, 0.269);
  }
  if (level === 0) return;
  const n = 8,
    rows = 3;
  for (let side of [-1, 1])
    for (let row = 0; row < rows; row++)
      for (let i = 0; i < n; i++) {
        const u = side * lerp(0.381, 1.843, i / (n - 1));
        const y = lerp(2.194, 2.739, row / (rows - 1));
        registerMotif(out, u, y, 0.203, 0.265, -side, row, level, i + 14 * row + 37 * side + 42);
      }
  for (let i = 0; i < 17; i++) {
    const u = -1.855 + i * 0.229;
    if (Math.abs(u - split(1.974)) < 0.16) continue;
    const points = [
      [-0.098, 0],
      [-0.055, 0],
      [-0.055, 0.046],
      [-0.018, 0.046],
      [-0.018, 0.086],
      [0.058, 0.086],
      [0.058, 0.134],
      [0.097, 0.134],
    ];
    path(
      out,
      points.map(([x, y]) => [x + u, 1.925 + y]),
      0.012,
      mix(gray, basalt, 0.44),
      0.276,
    );
    if (level > 1) {
      path(
        out,
        points.toReversed().map(([x, y]) => [x + u, 2.052 - y]),
        0.008,
        shadow,
        0.272,
      );
      for (const x of [-0.019, 0.038])
        stroke(out, [u + x, 1.954], [u + x, 1.976], 0.007, shadow, 0.278);
    }
  }
}

function reverse(out, level) {
  const lip = -0.441;
  fromRect(
    out,
    'carving',
    -1.965,
    1.968,
    1.964,
    2.069,
    lip,
    backDepth + 0.005,
    mix(weathered, gray, 0.33),
    true,
  );
  fromRect(out, 'carving', -1.945, 1.945, 2.53, 2.606, lip, backDepth + 0.005, basalt, true);
  for (const [i, x] of [-1.755, -1.211, -0.692, -0.255, 0.267, 0.773, 1.292, 1.741].entries()) {
    const w = i === 0 || i === 7 ? 0.114 : 0.137;
    for (const u of [x - w, x + w])
      fromRect(
        out,
        'carving',
        u - 0.022,
        u + 0.022,
        2.119,
        2.489,
        lip,
        backDepth + 0.006,
        mix(pocketTint(i), gray, 0.13),
      );
    fromRect(
      out,
      'carving',
      x - w - 0.024,
      x + w + 0.024,
      2.409,
      2.472,
      lip,
      backDepth + 0.006,
      weathered,
      true,
    );
    fromRect(
      out,
      'carving',
      x - w - 0.019,
      x + w + 0.019,
      2.137,
      2.174,
      lip,
      backDepth + 0.006,
      basalt,
    );
  }
  if (level > 0)
    fromRect(
      out,
      'carving',
      -1.965,
      1.965,
      2.672,
      2.732,
      -0.385,
      backDepth + 0.005,
      mix(shadow, weathered, 0.36),
      true,
    );
}
const pocketTint = (i) => mix(basalt, weathered, 0.18 + rnd(i) * 0.56);

function baseFlags(out, level) {
  fromRect(out, 'bed', -2.044, 2.039, -0.16, -0.008, -0.456, 0.408, mix(gran, basalt, 0.24));
  if (level === 0) return;
  for (const z of [-0.664, 0.488])
    for (let i = 0; i < 8; i++) {
      const u = -2.118 + i * 0.5295;
      const k = rnd(i + 12);
      const ag = z + (0.02 - 0.04 * k);
      fromRect(
        out,
        'bed',
        u + 0.015,
        u + 0.495,
        -0.08,
        0.006 + k * 0.014,
        ag,
        ag + 0.184,
        mix(gran, gray, k * 0.56),
      );
    }
}

function build(out, level) {
  baseFlags(out, level);
  for (const i of [0, 1]) {
    wallSide(out, i, false, level);
    wallSide(out, i, true, level);
  }
  lintel(out, crownLeft);
  lintel(out, crownRight);
  relief(out, level);
  frieze(out, level);
  fracture(out, level);
  reverse(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
