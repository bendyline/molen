import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.87 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.94 },
  door: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.83 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Historic window and shaded recesses',
    roughness: 0.77,
  },
};
const [limed, warm, stone, mortar, rose, roseLight, roof, roofShade, grey, timber, iron, pane] = [
  'cabbab',
  'ab9a87',
  'a9a395',
  'e3d5c0',
  'ad8980',
  'dec4b3',
  '9d4e44',
  '8b4940',
  '7d5037',
  '545047',
  '383b33',
].map(rgb);
const { east, south } = site.axes;
const { frontZ, left, right, tower, domes } = site;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = ([x, z]) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const edge = (a, b) => wallFace(Q(a), Q(b));
const poly = (o, slot, coords, y, h, c) =>
  extrude(withFootprintCaps(o), slot, outwardRing(coords.map(Q)), y, h, c, { bottom: true });
const slab = (o, slot, x0, x1, z0, z1, y, h, c) =>
  poly(
    o,
    slot,
    [
      [x0, z0],
      [x0, z1],
      [x1, z1],
      [x1, z0],
    ],
    y,
    h,
    c,
  );
const strip = (o, slot, f, u, v, y, h, d, dd, c) =>
  fbox(o, slot, f, u, v, y, h, d, dd, c, { bottom: true });
const face = (o, slot, f, u, v, y, h, d, c) =>
  quad4(o, slot, f.P(u, y, d), f.P(v, y, d), f.P(v, h, d), f.P(u, h, d), c);

function arch(o, f, cx, half, base, spring, top, level, tint, depth) {
  const left = cx - half,
    right = cx + half;
  face(o, 'stone', f, 0, left, base, top, 0, tint);
  face(o, 'stone', f, right, f.length, base, top, 0, tint);
  const curve = roundArch(half, [2, 4, 7, 11][level]);
  for (let i = 1; i < curve.length; i++) {
    const [a, y] = curve[i - 1],
      [b, h] = curve[i];
    quad4(
      o,
      'stone',
      f.P(cx + a, spring + y),
      f.P(cx + b, spring + h),
      f.P(cx + b, top),
      f.P(cx + a, top),
      tint,
    );
    if (level >= 1)
      quad4(
        o,
        'limestone',
        f.P(cx + b, spring + h),
        f.P(cx + a, spring + y),
        f.P(cx + a, spring + y, -depth),
        f.P(cx + b, spring + h, -depth),
        warm,
      );
  }
  if (level === 0) return curve;
  for (const [u, sign] of [
    [left, -1],
    [right, 1],
  ]) {
    const j = [f.P(u, base), f.P(u, base, -depth), f.P(u, spring, -depth), f.P(u, spring)];
    quad4(o, 'limestone', ...(sign < 0 ? j : j.toReversed()), warm);
  }
  return curve;
}

function archBorder(o, f, cx, half, base, spring, curve, level, rim, material) {
  const scale = 1 + rim / half;
  const d = 0.079;
  for (const [a, b] of [
    [cx - half - rim, cx - half],
    [cx + half, cx + half + rim],
  ]) {
    strip(o, 'trim', f, a, b, base, spring, -0.026, d, material);
  }
  for (let i = 1; i < curve.length; i++) {
    const [a, y] = curve[i - 1],
      [b, h] = curve[i];
    quad4(
      o,
      'trim',
      f.P(cx + a, spring + y, d),
      f.P(cx + b, spring + h, d),
      f.P(cx + b * scale, spring + h * scale, d + 0.018),
      f.P(cx + a * scale, spring + y * scale, d + 0.018),
      level >= 2 && i % 3 === 0 ? roseLight : material,
    );
  }
}

function thinWindow(o, f, u, y, w, h, level, color = limed) {
  opening(o, f, u, y, w, h, {
    head: 'round',
    frameWidth: level >= 2 ? 0.102 : 0.065,
    frameSlot: 'trim',
    glassSlot: 'glass',
    frame: color,
    glass: pane,
    d: 0.045,
  });
}

const yTop = 8.28,
  bayLow = 6.13,
  trimSpan = [-4.701, 3.21],
  roofStone = rgb('aa9f8b');
const upper = rgb('bc9f96'),
  baseRock = rgb('918e7c');
const turn = (o, slot, c, r, n, t, opts) =>
  lathe(
    o,
    slot,
    Q(c),
    r.map(([y, v]) => [y, v, v]),
    n,
    t,
    opts,
  );
function nave(o, level) {
  const frontLine = frontZ - 0.635;
  const wall = [
    [left, -11.914],
    [left, frontLine],
    [3.185, frontLine],
    [3.185, 15.42],
    [right, 15.42],
    [right, -11.914],
  ];
  poly(o, 'stone', wall, -1.14, yTop, stone);
  poly(
    o,
    'stone',
    [
      [-3.988, -11.893],
      [-4.154, -20.884],
      [3.918, -21.034],
      [4.088, -11.9],
    ],
    -0.81,
    bayLow,
    stone,
  );
  poly(o, 'limestone', wall, yTop - 0.153, yTop + 0.11, roofStone);
  for (const [a, b, L] of [
    [[left, -11.9], [left, frontLine], yTop],
    [[right, frontLine], [right, -11.9], yTop],
    [[3.92, -21.03], [-4.15, -20.88], bayLow],
    [[-4.15, -20.88], [-3.99, -11.9], bayLow],
    [[4.09, -11.9], [3.92, -21.03], bayLow],
  ]) {
    const f = edge(a, b);
    if (level >= 1) strip(o, 'limestone', f, 0, f.length, L - 0.23, L + 0.13, -0.025, 0.115, limed);
    if (level >= 2) {
      for (const t of [0.2, 0.51, 0.79]) {
        if (f.length < 10 && t !== 0.51) continue;
        thinWindow(o, f, f.length * t, L - 2.27, 0.57, 1.24, level, limed);
        if (f.length > 10)
          strip(
            o,
            'stone',
            f,
            f.length * t - 1.2,
            f.length * t - 0.86,
            -0.72,
            L + 0.04,
            -0.025,
            0.29,
            warm,
          );
      }
    }
  }
  const northReturn = edge([left, frontLine], [left, frontZ]),
    southReturn = edge([right, frontZ], [right, frontLine]);
  face(o, 'stone', northReturn, 0, northReturn.length, -0.68, yTop, 0, stone);
  face(o, 'stone', southReturn, 0, southReturn.length, -0.68, 6.11, 0, stone);
  const p = edge([left, frontZ], [trimSpan[0], frontZ]);
  face(o, 'stone', p, 0, p.length, -0.94, 4.28, 0, stone);
  face(o, 'stone', p, 0, p.length, 4.28, yTop, 0, upper);
}
function steps(o, level) {
  const n = [3, 4, 7, 8][level];
  for (let i = 0; i < n; i++) {
    const reach = 1.034 * (1 - i / n),
      y = 0.06 + (i + 1) * 0.048;
    slab(
      o,
      'limestone',
      -2.72 + i * 0.043,
      2.58 - i * 0.043,
      frontZ - 0.08,
      frontZ + reach,
      -0.145,
      y,
      limed,
    );
  }
}
function facade(o, level) {
  const f = edge([trimSpan[0], frontZ], [trimSpan[1], frontZ]),
    u = f.length * 0.539;
  const h = 1.139,
    base = 0.38,
    spring = 2.46;
  const curve = arch(o, f, u, h, -0.57, spring, 4.45, level, stone, 0.453);
  fan(
    o,
    'door',
    [
      [u - h, base],
      [u + h, base],
      ...curve.toReversed().map(([u0, y]) => [u + u0, spring + y]),
    ].map(([x, y]) => f.P(x, y, -0.472)),
    timber,
  );
  face(o, 'stone', f, 0, f.length, 4.39, yTop, 0, upper);
  if (level >= 1) archBorder(o, f, u, h, base, spring, curve, level, 0.227, roseLight);
  for (const [y, d, t] of [
    [1.56, 0.145, 0.11],
    [4.42, 0.22, 0.12],
    [8.08, 0.29, 0.14],
  ]) {
    const intervals =
      y < 2
        ? [
            [0, u - h - 0.17],
            [u + h + 0.17, f.length],
          ]
        : [[0, f.length]];
    for (const [x, xx] of intervals) {
      strip(o, 'trim', f, x, xx, y, y + t, 0, d, rose);
      if (level >= 2)
        strip(o, 'limestone', f, x, xx, y + t - 0.023, y + t + 0.049, 0.07, d + 0.036, limed);
    }
  }
  steps(o, level);
  if (level === 0) return;
  for (const [x, y, yy] of [
    [0.43, 0.4, 4.38],
    [1.42, 0.4, 4.38],
    [f.length - 1.41, 0.4, 4.38],
    [f.length - 0.43, 0.4, 4.38],
    [0.42, 4.6, 8.16],
    [1.38, 4.61, 8.16],
    [f.length - 1.37, 4.61, 8.16],
    [f.length - 0.425, 4.6, 8.16],
  ]) {
    strip(o, 'trim', f, x - 0.139, x + 0.139, y + 0.12, yy - 0.093, 0.024, 0.183, rose);
    for (const b of [y, yy - 0.16])
      strip(o, 'limestone', f, x - 0.21, x + 0.21, b, b + 0.14, 0.023, 0.214, limed);
    if (level >= 2) {
      for (let i = 1; i < 5; i++) {
        const h = y + ((yy - y) * i) / 5;
        face(
          o,
          'trim',
          f,
          x - 0.144,
          x + 0.144,
          h - 0.021,
          h,
          0.185,
          i % 2 === 0 ? roseLight : rose,
        );
      }
    }
  }
  opening(o, f, u, 5.28, 0.91, 1.36, {
    head: 'flat',
    frameWidth: level >= 2 ? 0.095 : 0.041,
    frameSlot: 'trim',
    glassSlot: 'glass',
    frame: limed,
    glass: pane,
    d: 0.04,
    mullions: 1,
    transoms: 2,
  });
  if (level >= 2) {
    for (const [x, y] of [
      [u - 1.95, 2.02],
      [u + 1.95, 2.02],
      [u - 2.02, 5.08],
      [u + 2.02, 5.08],
    ]) {
      opening(o, f, x, y, 0.3, 0.88, {
        head: 'round',
        frameWidth: 0.056,
        frameSlot: 'trim',
        glassSlot: 'stone',
        frame: roseLight,
        glass: warm,
        d: 0.078,
      });
      strip(o, 'trim', f, x - 0.19, x + 0.19, y - 0.083, y + 0.025, 0.04, 0.126, rose);
    }
    for (let i = -4; i <= 4; i++) {
      const x = u + 0.158 * i,
        y = base + 0.067;
      face(o, 'door', f, x - 0.012, x + 0.012, y, spring - 0.062, -0.453, iron);
    }
    const n = level === 3 ? 24 : 14;
    for (let i = 0; i < n; i++) {
      const x = 0.32 + ((f.length - 0.64) * i) / (n - 1),
        y = 4.489;
      for (const sign of [-1, 1]) {
        const p = [
          f.P(x, y - 0.05, 0.238),
          f.P(x + sign * 0.12, y + 0.012, 0.239),
          f.P(x + sign * 0.054, y + 0.079, 0.255),
        ];
        tri(o, 'trim', ...(sign > 0 ? p : p.toReversed()), roseLight);
      }
    }
  }
}
function lantern(o, level, center, y, r, shade) {
  const rot = Math.PI / 8;
  const wall = [
    [y - 0.05, r * 1.16],
    [y + 0.12, r * 1.12],
    [y + 0.206, r],
    [y + 1.14, r * 0.95],
    [y + 1.24, r * 1.14],
  ];
  turn(
    o,
    'plaster',
    center,
    level === 0 ? [wall[0], wall[2], wall[4]] : wall,
    level === 0 ? 5 : 8,
    limed,
    { rotation: rot },
  );
  const cap = [
    [y + 1.23, r * 1.17],
    [y + 1.31, r * 1.156],
    [y + 1.54, r * 0.694],
    [y + 1.61, r * 0.203],
    [y + 1.64, 0.032],
  ];
  turn(o, 'roof', center, level === 0 ? [cap[0], cap[4]] : cap, level === 0 ? 5 : 8, shade, {
    rotation: rot,
  });
  if (level >= 1) {
    const [x, z] = center;
    beam(o, 'metal', P(x, y + 1.61, z), P(x, y + 2.06, z), 0.04, 0.042, iron);
    beam(o, 'metal', P(x - 0.19, y + 1.91, z), P(x + 0.19, y + 1.91, z), 0.043, 0.039, iron);
  }
  if (level >= 2) {
    const ring = Array.from({ length: 8 }, (_, i) => {
      const a = rot + (i * Math.PI) / 4;
      return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
    }).reverse();
    for (let i = 1; i < 8; i += 2) {
      const f = edge(ring[i], ring[(i + 1) % ring.length]);
      thinWindow(o, f, f.length * 0.5, 0.0 + y + 0.3, r * 0.45, 0.68, level, limed);
    }
  }
}
function dome(o, level, { center, radius: r, y, rise }, i) {
  const rot = Math.PI / 8,
    profile = [
      [y - 0.19, r * 0.994],
      [y + 0.03, r * 1.024],
      [y + 0.18, r * 1.022],
      [y + 0.27, r * 0.987],
    ];
  turn(o, 'limestone', center, level === 0 ? [profile[0], profile[3]] : profile, 8, limed, {
    rotation: rot,
  });
  const cap = [
    [y + 0.25, r * 0.989],
    [y + 0.46, r * 0.995],
    [y + rise * 0.38, r * 0.937],
    [y + rise * 0.62, r * 0.81],
    [y + rise * 0.81, r * 0.635],
    [y + rise * 0.935, r * 0.388],
    [y + rise, r * 0.158],
  ];
  turn(
    o,
    'roof',
    center,
    level === 0 ? cap.filter((_, i) => i % 2 === 0) : cap,
    [8, 12, 24, 35][level],
    i === 3 ? rgb('b16655') : roof,
    { rotation: rot },
  );
  if (level >= 2) {
    const count = level === 2 ? 7 : 14,
      [x, z] = center;
    for (let j = 1; j < cap.length - 1; j++) {
      const [h, s] = cap[j],
        d = 0.014 + (j % 2) * 0.012;
      for (let i = 0; i < count; i++) {
        const a = rot + ((i + (j % 2) * 0.49) * Math.PI * 2) / count;
        const point = (angle, H, R) => P(x + Math.cos(angle) * R, H, z + Math.sin(angle) * R);
        const arc = (0.17 * Math.PI) / count;
        quad4(
          o,
          'roof',
          point(a - arc, h - 0.084, s + 0.047),
          point(a + arc, h - 0.072, s + 0.047),
          point(a + arc, h + 0.045, s + d),
          point(a - arc, h + 0.05, s + d),
          j % 3 === 0 ? roofShade : rgb('aa5f4f'),
        );
      }
    }
  }
  lantern(o, level, center, y + rise - 0.008, i === 3 ? 0.39 : 0.49, roof);
}
function belfry(o, level) {
  const [x, z] = tower,
    r = 1.28,
    start = 6.11,
    y = 9.38;
  slab(o, 'stone', 3.19, right, 15.5, frontZ - 0.032, -1.17, start, baseRock);
  const facade = edge([3.205, frontZ], [right, frontZ]);
  face(o, 'stone', facade, 0, facade.length, -1.02, start, 0, stone);
  if (level >= 1)
    opening(o, facade, 1.25, 3.22, 0.32, 0.72, {
      head: 'flat',
      frameWidth: 0,
      glassSlot: 'glass',
      glass: pane,
      d: 0.042,
    });
  slab(
    o,
    'limestone',
    x - r - 0.085,
    x + r + 0.11,
    z - r - 0.12,
    z + r + 0.135,
    start - 0.077,
    start + 0.15,
    limed,
  );
  const ring = [
    [x - r, z + r],
    [x + r, z + r],
    [x + r, z - r],
    [x - r, z - r],
  ];
  for (let i = 0; i < 4; i++) {
    const f = edge(ring[i], ring[(i + 1) % 4]),
      u = f.length * 0.5;
    const curve = arch(o, f, u, 0.593, start + 0.149, 8.27, y, level, mortar, 0.19);
    if (level >= 2) archBorder(o, f, u, 0.593, start + 0.13, 8.27, curve, level, 0.093, limed);
  }
  slab(
    o,
    'limestone',
    x - r - 0.08,
    x + r + 0.087,
    z - r - 0.11,
    z + r + 0.104,
    y - 0.111,
    y + 0.161,
    limed,
  );
  slab(
    o,
    'limestone',
    x - r + 0.047,
    x + r - 0.051,
    z - r + 0.044,
    z + r - 0.04,
    y + 0.143,
    y + 0.356,
    stone,
  );
  if (level >= 1)
    for (const [dx, dz] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ]) {
      const point = [x + dx * r * 0.83, z + dz * r * 0.83];
      turn(
        o,
        'plaster',
        point,
        [
          [y + 0.2, 0.15],
          [y + 0.31, 0.174],
          [y + 0.59, 0.095],
          [y + 0.64, 0.012],
        ],
        level === 0 ? 4 : 7,
        limed,
        {},
      );
    }
  turn(
    o,
    'metal',
    tower,
    [
      [6.83, 0.431],
      [7.02, 0.4],
      [7.26, 0.257],
      [7.51, 0.194],
      [7.62, 0.065],
    ],
    level >= 2 ? 14 : 7,
    iron,
    { capBottom: true },
  );
  lantern(o, level, tower, y + 0.313, 0.376, roofShade);
}
export function buildLevel(out, level) {
  nave(out, level);
  facade(out, level);
  domes.forEach((d, i) => {
    dome(out, level, d, i);
  });
  belfry(out, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
