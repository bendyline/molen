import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  boards: { slot: 'wall', graph: 'wood_board_batten', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'wood_vertical', roughness: 0.87 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.41 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.92 },
};

const { axis, front, geometry } = site;
const { a, b, c, d, platform, eave, ridge } = geometry;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const xz = (u, v) => [P(u, 0, v)[0], P(u, 0, v)[2]];
const track = facade(xz(0, d), axis);
const lake = facade(
  xz(0, c),
  axis.map((x) => -x),
);
const clockEnd = facade(
  xz(b, 0),
  front.map((x) => -x),
);
const westEnd = facade(xz(a, 0), front);
const local = { P };
const color = {
  red: rgb('a74538'),
  shade: rgb('873e37'),
  off: rgb('e3dfd2'),
  cream: rgb('f0eadb'),
  metal: rgb('a2aeb6'),
  granite: rgb('97968c'),
  black: rgb('47504d'),
  green: rgb('516567'),
  zinc: rgb('adb5b8'),
  mortar: rgb('b6b8b0'),
};
const nudge = (base, amount) => base.map((x) => x * amount);
const mix = (a, b, t) => a + (b - a) * t;
const box = (out, s, x, y, h, k, u, v, t, bottom = false) =>
  fbox(out, s, local, x, y, h, k, u, v, t, { bottom });
function panel(out, s, F, a, b, y, h, z, c) {
  quad4(out, s, F.P(a, y, z), F.P(b, y, z), F.P(b, h, z), F.P(a, h, z), c);
}
function bar(out, s, F, [x, y], [u, h], d, w, c) {
  beam(out, s, F.P(x, y, d), F.P(u, h, d), w, w * 0.7, c);
}
function slot(out, level, F, x, y, w, h, { ornament = false, door = false } = {}) {
  const l = x - w / 2,
    r = x + w / 2,
    t = y + h,
    g = level === 0 ? 0.016 : -0.096;
  const field = door ? color.shade : color.green;
  panel(out, door ? 'trim' : 'glass', F, l, r, y, t, g, field);
  const k = ornament ? 0.117 : 0.089;
  for (const u of [l, r])
    fbox(out, 'trim', F, u - k, u + k, y - k, t + k, -0.109, 0.081, color.off);
  for (const v of [y, t])
    fbox(out, 'trim', F, l + 0.002, r - 0.002, v - k, v + k, -0.109, 0.081, color.off);
  if (level > 0) {
    fbox(
      out,
      'trim',
      F,
      l - k - 0.057,
      r + k + 0.057,
      y - k - 0.066,
      y - k,
      0.006,
      0.143,
      color.cream,
    );
    if (door) {
      fbox(
        out,
        'metal',
        F,
        r - 0.22,
        r - 0.149,
        y + 0.99,
        y + 1.08,
        g + 0.06,
        g + 0.123,
        color.black,
      );
      fbox(out, 'trim', F, l + 0.096, r - 0.096, t - 0.85, t - 0.73, g + 0.024, 0.01, color.off);
      return;
    }
    const mid = ornament ? mix(y, t, 0.72) : mix(y, t, 0.48);
    const segments = ornament ? 3 : 2,
      crossbars = level > 1 ? [0.32, 0.62] : [0.49];
    for (let i = 1; i < segments; i++) {
      const u = mix(l, r, i / segments);
      panel(
        out,
        'trim',
        F,
        u - 0.027,
        u + 0.027,
        y + 0.081,
        ornament ? mid : t - 0.082,
        g + 0.022,
        color.cream,
      );
    }
    for (const u of crossbars) {
      const h = mix(y, ornament ? mid : t, u);
      panel(out, 'trim', F, l + 0.081, r - 0.081, h - 0.025, h + 0.025, g + 0.024, color.cream);
    }
    if (ornament) {
      panel(out, 'trim', F, l + 0.064, r - 0.064, mid - 0.035, mid + 0.035, g + 0.04, color.cream);
      if (level > 1) {
        const s = 0.31;
        const p = [
          [x - s, mid + 0.041],
          [x - 0.48 * s, mid + 0.24],
          [x, mid + 0.37],
          [x + 0.48 * s, mid + 0.24],
          [x + s, mid + 0.041],
        ];
        const mirrored = p.map(([x, y]) => [x, t - 0.077 - (y - (mid + 0.045))]);
        for (const b of [p, mirrored])
          for (let j = 0; j < b.length - 1; j++)
            bar(out, 'trim', F, b[j], b[j + 1], g + 0.054, 0.031, color.cream);
      }
    }
  }
}
function wallWithSlots(out, level, F, left, right, base, head, openings) {
  let end = left;
  for (const s of openings) {
    const { x, y, w, h } = s,
      half = w * 0.5;
    panel(out, 'boards', F, end, x - half, base, head, 0, color.red);
    if (y - base > 0.001) panel(out, 'boards', F, x - half, x + half, base, y, 0, color.red);
    panel(out, 'boards', F, x - half, x + half, y + h, head, 0, color.red);
    slot(out, level, F, x, y, w, h, s);
    end = x + half;
  }
  panel(out, 'boards', F, end, right, base, head, 0, color.red);
}

function plaque(out, level, F, x, y, scale = 1) {
  fbox(
    out,
    'trim',
    F,
    x - 0.56 * scale,
    x + 0.56 * scale,
    y - 0.218 * scale,
    y + 0.218 * scale,
    -0.018,
    0.068,
    color.cream,
  );
  if (level < 2) return;
  const text = [
    [
      [-0.326, -0.112],
      [-0.326, 0.112],
      [-0.236, 0.012],
      [-0.142, 0.112],
      [-0.142, -0.112],
    ],
    [
      [-0.1, -0.112],
      [0.026, 0.112],
      [0.146, 0.112],
    ],
    [
      [-0.045, -0.017],
      [0.143, -0.017],
    ],
    [
      [0.033, 0.111],
      [0.033, -0.111],
      [0.15, -0.111],
    ],
    [
      [0.21, 0.108],
      [0.21, -0.111],
      [0.336, -0.111],
    ],
  ];
  for (const stroke of text)
    for (let j = 0; j < stroke.length - 1; j++) {
      const [a, b] = stroke[j],
        [c, d] = stroke[j + 1];
      bar(
        out,
        'metal',
        F,
        [x + a * scale, y + b * scale],
        [x + c * scale, y + d * scale],
        0.082,
        0.026 * scale,
        color.black,
      );
    }
}
function railwaySign(out, level, u, y) {
  fbox(out, 'trim', track, u - 1.69, u + 1.69, y - 0.216, y + 0.211, -0.017, 0.068, color.cream);
  if (level < 2) return;
  const shapes = {
    R: [
      [
        [0, 0],
        [0, 1],
        [0.72, 1],
        [1, 0.76],
        [0.69, 0.53],
        [0, 0.53],
      ],
      [
        [0.5, 0.53],
        [1, 0],
      ],
    ],
    J: [
      [
        [0.98, 1],
        [0.98, 0.2],
        [0.66, 0],
        [0.23, 0],
        [0, 0.17],
      ],
    ],
    U: [
      [
        [0, 1],
        [0, 0.24],
        [0.18, 0.04],
        [0.5, 0],
        [0.83, 0.05],
        [1, 0.24],
        [1, 1],
      ],
    ],
    K: [
      [
        [0, 1],
        [0, 0],
      ],
      [
        [1, 1],
        [0, 0.39],
        [1, 0],
      ],
    ],
    A: [
      [
        [0, 0],
        [0.48, 1],
        [1, 0],
      ],
      [
        [0.18, 0.37],
        [0.82, 0.37],
      ],
    ],
    N: [
      [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ],
    ],
    B: [
      [
        [0, 0],
        [0, 1],
        [0.65, 1],
        [1, 0.76],
        [0.65, 0.52],
        [0, 0.52],
        [0.68, 0.52],
        [1, 0.29],
        [0.66, 0],
        [0, 0],
      ],
    ],
    E: [
      [
        [1, 0],
        [0, 0],
        [0, 1],
        [1, 1],
      ],
      [
        [0, 0.53],
        [0.76, 0.53],
      ],
    ],
  };
  for (const [i, ch] of [...'RJUKANBANEN'].entries()) {
    const x = u - 1.52 + i * 0.28;
    const place = ([u, v]) => [x + 0.202 * u, y - 0.103 + 0.202 * v];
    for (const stroke of shapes[ch])
      for (let j = 0; j + 1 < stroke.length; j++) {
        bar(out, 'metal', track, place(stroke[j]), place(stroke[j + 1]), 0.083, 0.024, color.black);
      }
  }
}

function clock(out, level, F, u, y) {
  const r = 0.242,
    n = [8, 12, 22, 34][level];
  const p = (a, w, d) => F.P(u + w * Math.cos(a), y + w * Math.sin(a), d);
  for (let j = 0; j < n; j++) {
    const a = (2 * Math.PI * j) / n,
      b = (2 * Math.PI * (j + 1)) / n;
    tri(out, 'trim', F.P(u, y, 0.061), p(a, r, 0.061), p(b, r, 0.061), color.off);
    quad4(
      out,
      'metal',
      p(b, r, 0.081),
      p(a, r, 0.081),
      p(a, r + 0.039, 0.09),
      p(b, r + 0.039, 0.09),
      color.black,
    );
  }
  for (const [x, z] of [
    [0.061, 0.1],
    [-0.124, -0.049],
  ])
    bar(out, 'metal', F, [u, y], [u + x, y + z], 0.078, 0.021, color.black);
  if (level > 1)
    for (let j = 0; j < 12; j++) {
      const a = (2 * Math.PI * j) / 12;
      bar(
        out,
        'metal',
        F,
        [u + 0.185 * Math.cos(a), y + 0.185 * Math.sin(a)],
        [u + 0.216 * Math.cos(a), y + 0.216 * Math.sin(a)],
        0.078,
        0.012,
        color.black,
      );
    }
}

function gables(out, level) {
  const prefix = 3.39,
    portalY = 3.14;
  const windows = [
    { x: -2.12, y: 1.18, w: 1.64, h: 1.65, ornament: true },
    { x: 0.82, y: 1.18, w: 1.63, h: 1.65, ornament: true },
  ];
  wallWithSlots(out, level, clockEnd, -d, prefix, platform, eave, windows);
  panel(out, 'boards', clockEnd, prefix, -c, portalY, eave, 0, color.red);
  const porch = facade(
    xz(b - 1.71, 0),
    front.map((x) => -x),
  );
  panel(out, 'boards', porch, prefix, -c, platform, portalY, 0, color.shade);
  box(out, 'stone', b - 1.74, b + 0.036, platform - 0.09, platform, c, -prefix, color.granite);
  box(out, 'trim', b - 0.13, b + 0.042, platform, portalY, c + 0.028, c + 0.164, color.off);
  box(
    out,
    'trim',
    b - 1.71,
    b + 0.047,
    portalY - 0.084,
    portalY + 0.047,
    c + 0.021,
    -prefix + 0.034,
    color.off,
  );
  box(
    out,
    'boards',
    b - 1.69,
    b - 0.015,
    platform,
    portalY,
    -prefix - 0.09,
    -prefix + 0.04,
    color.shade,
  );

  if (level > 0) {
    box(out, 'trim', b - 1.66, b - 0.16, platform + 0.034, 1.42, c + 0.022, c + 0.087, color.cream);
    if (level > 1)
      for (let j = 1; j < 15; j++) {
        const x = mix(b - 1.65, b - 0.17, j / 15);
        box(
          out,
          'trim',
          x - 0.012,
          x + 0.012,
          platform + 0.052,
          1.402,
          c + 0.01,
          c + 0.024,
          nudge(color.off, 0.91),
        );
      }
    box(out, 'trim', b - 1.71, b - 0.13, 1.388, 1.452, c + 0.001, c + 0.106, color.off);
  }
  const aw = [-0.65, 0.97],
    ah = [5.37, 6.69];
  const roofY = (u) => eave + (ridge - eave) * (1 - Math.abs(u) / d);
  for (const seg of [
    [-d, aw[0]],
    [aw[1], -c],
  ]) {
    const [x, u] = seg;
    const A = clockEnd.P(x, eave, 0),
      B = clockEnd.P(u, eave, 0);
    const C = clockEnd.P(u, roofY(u), 0),
      D = clockEnd.P(x, roofY(x), 0);
    if (x < 0) tri(out, 'boards', A, B, C, color.red);
    else tri(out, 'boards', A, B, D, color.red);
  }
  panel(out, 'boards', clockEnd, aw[0], aw[1], eave, ah[0], 0, color.red);
  for (const [x, u] of [
    [aw[0], 0],
    [0, aw[1]],
  ])
    quad4(
      out,
      'boards',
      clockEnd.P(x, ah[1], 0),
      clockEnd.P(u, ah[1], 0),
      clockEnd.P(u, roofY(u), 0),
      clockEnd.P(x, roofY(x), 0),
      color.red,
    );
  slot(out, level, clockEnd, 0.16, ah[0], 1.62, ah[1] - ah[0]);
  plaque(out, level, clockEnd, 2.38, 3.55, 0.82);
  clock(out, level, clockEnd, 2.39, 2.94);

  wallWithSlots(out, level, westEnd, c, d, platform, eave, [
    { x: -0.17, y: 0.43, w: 1.2, h: 2.6, door: true },
  ]);
  tri(
    out,
    'boards',
    westEnd.P(c, eave, 0),
    westEnd.P(d, eave, 0),
    westEnd.P(0, ridge, 0),
    color.red,
  );
}

function longWalls(out, level) {
  wallWithSlots(out, level, track, a, b, platform, eave, [
    { x: -4.37, y: 1.11, w: 1.23, h: 1.64 },
    { x: -1.04, y: 0.38, w: 1.19, h: 2.44, door: true },
    { x: 2.46, y: 1.15, w: 1.29, h: 1.65 },
  ]);
  wallWithSlots(out, level, lake, -b + 1.71, -a, platform, eave, [
    { x: -1.9, y: 1.13, w: 1.38, h: 1.72 },
    { x: 2.76, y: 1.16, w: 1.41, h: 1.67 },
  ]);
  railwaySign(out, level, 4.48, 3.3);
  for (const [F, limits] of [
    [track, [a, b]],
    [lake, [-b + 1.71, -a]],
  ]) {
    fbox(
      out,
      'trim',
      F,
      limits[0],
      limits[1],
      platform + 0.035,
      platform + 0.173,
      -0.018,
      0.086,
      color.shade,
    );
    fbox(
      out,
      'trim',
      F,
      limits[0],
      limits[1],
      eave - 0.166,
      eave + 0.027,
      -0.047,
      0.071,
      color.off,
    );
    for (const x of limits)
      fbox(out, 'trim', F, x - 0.057, x + 0.057, platform, eave, -0.056, 0.081, color.off);
  }
  const { stockMin } = geometry;
  box(
    out,
    'stone',
    a - 0.025,
    b + 0.025,
    stockMin - 0.24,
    platform,
    c - 0.01,
    d + 0.01,
    color.granite,
  );
  if (level > 0) {
    fbox(
      out,
      'stone',
      track,
      -1.74,
      -0.33,
      platform - 0.066,
      platform + 0.064,
      0.024,
      0.41,
      color.granite,
    );
    fbox(out, 'trim', track, -1.66, -0.39, platform + 0.066, 0.386, 0.02, 0.294, color.off);
  }
}

function roofAndChimneys(out, level) {
  const [A, B, C, D, L, R] = [
    P(a - 0.33, eave, d + 0.28),
    P(b + 0.33, eave, d + 0.28),
    P(b + 0.33, eave, c - 0.28),
    P(a - 0.33, eave, c - 0.28),
    P(a - 0.33, ridge + 0.165, 0),
    P(b + 0.33, ridge + 0.165, 0),
  ];
  quad4(out, 'zinc', A, B, R, L, color.zinc);
  quad4(out, 'zinc', C, D, L, R, nudge(color.zinc, 0.946));
  for (const [a, b] of [
    [A, L],
    [B, R],
    [C, R],
    [D, L],
  ])
    beam(out, 'trim', a, b, 0.151, 0.179, color.off);
  beam(out, 'metal', L, R, 0.102, 0.123, color.metal);
  for (const [p, q] of [
    [A, B],
    [C, D],
  ])
    beam(out, 'trim', p, q, 0.131, 0.161, color.off);
  if (level > 1) {
    for (let j = 1; j < 24; j++) {
      const u = mix(a - 0.25, b + 0.25, j / 24);
      for (const v of [c - 0.24, d + 0.24])
        beam(
          out,
          'metal',
          P(u, ridge + 0.199, 0),
          P(u, eave + 0.029, v),
          0.024,
          0.031,
          nudge(color.zinc, 0.82),
        );
    }
  }
  for (const [u, v, h] of [
    [-2.71, 0.66, 9.19],
    [-0.88, 1.16, 8.89],
  ]) {
    box(out, 'brick', u - 0.309, u + 0.309, 6.42, h, v - 0.32, v + 0.31, color.mortar);
    box(out, 'stone', u - 0.359, u + 0.359, h - 0.18, h - 0.066, v - 0.37, v + 0.36, color.off);
    box(
      out,
      'metal',
      u - 0.281,
      u + 0.292,
      h - 0.066,
      h + 0.031,
      v - 0.281,
      v + 0.275,
      color.black,
    );
  }
}

function model(out, level) {
  gables(out, level);
  longWalls(out, level);
  roofAndChimneys(out, level);
}

export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
