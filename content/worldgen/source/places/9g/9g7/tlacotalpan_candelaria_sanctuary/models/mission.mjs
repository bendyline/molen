import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  'ded2bc',
  'cc9e86',
  'ddb7a1',
  'eadcca',
  'c6a996',
  'f2ddc6',
  'cda28b',
  '9e735e',
  '7d5037',
  '545047',
  '383b33',
].map(rgb);
const { east, south } = site.axes;
const { ring, frontZ, left, right, tower, dome } = site;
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

const yEaves = 8.14;
const trimRange = [-4.37, 2.98];
const mainFront = edge([trimRange[0], frontZ], [trimRange[1], frontZ]);
const cream = rgb('e9dfca'),
  salmon = rgb('d4a891'),
  blueGrey = rgb('4b5251'),
  shellTint = rgb('dfc4a9');
const turn = (o, slot, c, profile, n, tint, opts) =>
  lathe(
    o,
    slot,
    Q(c),
    profile.map(([y, r]) => [y, r, r]),
    n,
    tint,
    opts,
  );

function vault(o, level) {
  const front = frontZ - 0.688;
  const nave = [
    ring[7],
    ring[6],
    ring[5],
    ring[4],
    ring[3],
    ring[2],
    [right, front],
    [left, front],
    ring[11],
    ring[10],
    ring[9],
    ring[8],
  ];
  poly(o, 'plaster', nave, -0.92, yEaves, stone);
  const a = -5.474,
    b = 5.398,
    z = -21.26,
    count = [4, 7, 12, 19][level];
  for (let i = 0; i < count; i++) {
    const t = i / count,
      u = (i + 1) / count,
      x = a + (b - a) * t,
      xx = a + (b - a) * u;
    const y = yEaves + 1.18 * Math.sin(Math.PI * t),
      h = yEaves + 1.18 * Math.sin(Math.PI * u);
    quad4(o, 'roof', P(x, y, front + 0.21), P(xx, h, front + 0.21), P(xx, h, z), P(x, y, z), roof);
    for (const [plane, reverse] of [
      [front + 0.21, false],
      [z, true],
    ]) {
      if (i > 0) {
        const p = [P(x, yEaves, plane), P(xx, h, plane), P(x, y, plane)];
        tri(o, 'plaster', ...(reverse ? p.toReversed() : p), stone);
      }
      if (i < count - 1) {
        const p = [P(x, yEaves, plane), P(xx, yEaves, plane), P(xx, h, plane)];
        tri(o, 'plaster', ...(reverse ? p.toReversed() : p), stone);
      }
    }
  }
  const wing = ring.slice(2, 6);
  for (const r of [wing, ring.slice(8, 12)]) {
    poly(o, 'limestone', r, yEaves - 0.15, yEaves + 0.12, cream);
    if (level >= 1) {
      const f = edge(r[1], r[2]);
      thinWindow(o, f, f.length * 0.54, 4.36, 0.88, 1.71, level, limed);
      if (level >= 2) {
        for (const x of [0.23, f.length - 0.24])
          strip(o, 'plaster', f, x - 0.2, x + 0.2, -0.55, 7.97, -0.03, 0.23, warm);
      }
    }
  }
  if (level >= 1) {
    for (const f of [edge([right, 20.51], [right, 1.88]), edge([left, 0.51], [left, 20.79])]) {
      strip(o, 'limestone', f, 0, f.length, 7.82, 8.182, -0.041, 0.12, cream);
      if (level >= 2) {
        for (const t of [0.24, 0.5, 0.78])
          thinWindow(o, f, f.length * t, 4.89, 0.62, 1.37, level, cream);
      }
    }
  }
}
function reliefPath(o, f, p, w, d, c) {
  beamPath(
    o,
    'trim',
    p.map(([x, y]) => f.P(x, y, d)),
    w,
    w * 0.73,
    c,
  );
}
function quatrefoil(o, f, u, y, rx, ry, level) {
  const n = [0, 12, 24, 32][level];
  if (n === 0) return;
  const pos = (i, r, d) => {
    const a = (i / n) * Math.PI * 2,
      m = (1 + 0.17 * Math.cos(4 * a)) * r;
    return f.P(u + rx * Math.cos(a) * m, y + ry * Math.sin(a) * m, d);
  };
  fan(
    o,
    'glass',
    Array.from({ length: n }, (_, i) => pos(i, 0.81, 0.049)),
    blueGrey,
  );
  for (let i = 0; i < n; i++) {
    quad4(
      o,
      'trim',
      pos(i, 1.13, 0.068),
      pos(i + 1, 1.13, 0.068),
      pos(i + 1, 0.78, 0.184),
      pos(i, 0.78, 0.184),
      cream,
    );
    if (level >= 2)
      quad4(
        o,
        'trim',
        pos(i, 1.27, 0.05),
        pos(i + 1, 1.27, 0.05),
        pos(i + 1, 1.13, 0.092),
        pos(i, 1.13, 0.092),
        shellTint,
      );
  }
  if (level >= 2) {
    face(o, 'metal', f, u - 0.025, u + 0.026, y - ry * 0.81, y + ry * 0.8, 0.084, iron);
    face(o, 'metal', f, u - rx * 0.87, u + rx * 0.86, y - 0.023, y + 0.024, 0.085, iron);
  }
}
function balustrade(o, f, a, b, base, level) {
  const length = b - a;
  strip(o, 'limestone', f, a, b, base, base + 0.115, 0.022, 0.236, cream);
  strip(o, 'limestone', f, a, b, base + 0.608, base + 0.714, 0.02, 0.237, cream);
  const n = level === 0 ? 3 : level === 1 ? 4 : Math.max(4, Math.round(length / 0.3));
  for (let i = 1; i < n; i++) {
    const x = a + (length * i) / n;
    if (level <= 1) {
      strip(
        o,
        'limestone',
        f,
        x - 0.054,
        x + 0.055,
        base + 0.109,
        base + 0.615,
        0.046,
        0.189,
        limed,
      );
      continue;
    }
    const W = f.P(x, 0, 0.114),
      center = [W[0] * east[0] + W[2] * east[1], W[0] * south[0] + W[2] * south[1]];
    const p = [
      [base + 0.09, 0.069],
      [base + 0.19, 0.069],
      [base + 0.264, 0.098],
      [base + 0.465, 0.048],
      [base + 0.55, 0.074],
      [base + 0.61, 0.072],
    ];
    turn(o, 'limestone', center, p, level === 2 ? 5 : 7, cream, {});
  }
}
function facade(o, level) {
  const f = mainFront,
    u = f.length * 0.53,
    half = 1.267,
    base = 0.18,
    spring = 2.58,
    y = 8.2;
  const c = arch(o, f, u, half, -0.65, spring, y, level, stone, 0.58);
  fan(
    o,
    'door',
    [
      [u - half, base],
      [u + half, base],
      ...c.toReversed().map(([v, w]) => [u + v, spring + w]),
    ].map(([x, y]) => f.P(x, y, -0.557)),
    timber,
  );
  if (level >= 1) archBorder(o, f, u, half, base, spring, c, level, 0.177, cream);
  const north = edge([left, frontZ], [trimRange[0], frontZ]),
    southFace = edge([trimRange[1], frontZ], [right, frontZ]);
  face(o, 'plaster', north, 0, north.length, -0.87, y, 0, stone);
  face(o, 'plaster', southFace, 0, southFace.length, -0.87, y, 0, stone);
  for (const f of [
    edge([left, frontZ - 0.68], [left, frontZ]),
    edge([right, frontZ], [right, frontZ - 0.68]),
  ])
    face(o, 'plaster', f, 0, f.length, -0.9, y, 0, stone);
  for (const [i, d] of [0.88, 0.59, 0.33].entries())
    slab(
      o,
      'limestone',
      -2.27 + i * 0.11,
      2.25 - i * 0.11,
      frontZ - 0.04,
      frontZ + d,
      -0.15,
      0.084 + i * 0.082,
      limed,
    );
  const count = [4, 8, 13, 18][level],
    wide = 1.47,
    points = Array.from({ length: count + 1 }, (_, i) => {
      const t = i / count;
      return [u - wide + 2 * wide * t, 8.12 + 0.86 * Math.sin(Math.PI * t)];
    });
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [x, h] = points[i];
    quad4(o, 'plaster', f.P(a, 8.09), f.P(x, 8.09), f.P(x, h), f.P(a, b), salmon);
    quad4(
      o,
      'plaster',
      f.P(x, 8.04, -0.32),
      f.P(a, 8.04, -0.32),
      f.P(a, b, -0.32),
      f.P(x, h, -0.32),
      stone,
    );
    quad4(o, 'limestone', f.P(a, b), f.P(x, h), f.P(x, h, -0.32), f.P(a, b, -0.32), cream);
  }
  for (const [a, b] of [
    [0.03, u - wide - 0.03],
    [u + wide + 0.035, f.length - 0.045],
  ])
    balustrade(o, f, a, b, 8.09, level);
  if (level === 0) return;
  reliefPath(o, f, points, 0.103, 0.143, cream);
  quatrefoil(o, f, u, 6.28, 0.71, 0.77, level);
  const bands = [
    [u - 2.46, 4.39],
    [u - 1.84, 4.39],
    [u - 1.69, 4.58],
    [u - 1.14, 4.58],
    [u - 0.99, 4.74],
    [u + 0.01, 4.74],
    [u + 0.98, 4.74],
    [u + 1.15, 4.58],
    [u + 1.69, 4.58],
    [u + 1.83, 4.39],
    [u + 2.47, 4.39],
  ];
  reliefPath(
    o,
    f,
    level === 1 ? bands.filter((_, i) => i % 3 === 0 || i === bands.length - 1) : bands,
    0.1,
    0.167,
    cream,
  );
  for (const sign of [-1, 1]) {
    for (const [x, y, h] of [
      [2.19, 0.48, 3.86],
      [1.95, 4.67, 3.06],
      [2.718, 0.57, 7.26],
    ]) {
      const c = u + sign * x;
      strip(o, 'trim', f, c - 0.083, c + 0.082, y, y + h, 0.022, 0.157, roseLight);
      if (level >= 2) {
        for (const z of [y + 0.06, y + h - 0.18])
          strip(o, 'limestone', f, c - 0.149, c + 0.149, z, z + 0.143, 0.018, 0.217, cream);
      }
    }
    if (level >= 2) {
      const c = u + sign * 1.95,
        s = sign;
      reliefPath(
        o,
        f,
        [
          [c - s * 0.33, 3.32],
          [c - s * 0.33, 3.69],
          [c - s * 0.61, 4.07],
          [c - s * 0.97, 4.17],
        ],
        0.066,
        0.173,
        cream,
      );
    }
  }
  opening(o, f, u, 7.49, 0.67, 0.93, {
    head: 'round',
    frameWidth: level >= 2 ? 0.096 : 0.04,
    frameSlot: 'trim',
    glassSlot: 'trim',
    frame: cream,
    glass: warm,
    d: 0.062,
  });
  if (level >= 2) {
    for (const y of [7.64, 7.88, 8.12])
      strip(o, 'trim', f, u - 0.11, u + 0.11, y, y + 0.084, 0.101, 0.197, cream);
    for (let i = -4; i <= 4; i++) {
      const x = u + i * 0.156;
      face(o, 'door', f, x - 0.015, x + 0.014, base + 0.08, spring - 0.04, -0.54, iron);
    }
  }
}

function topBelfry(o, level, center, r, start, y, mini) {
  const [x, z] = center,
    n = mini ? 8 : 4,
    rot = mini ? Math.PI / 8 : Math.PI / 4,
    rad = mini ? r : r * Math.SQRT2;
  const ring = Array.from({ length: n }, (_, i) => {
    const a = rot + (i * 2 * Math.PI) / n;
    return [x + Math.cos(a) * rad, z + Math.sin(a) * rad];
  }).reverse();
  for (let i = 0; i < ring.length; i++) {
    const f = edge(ring[i], ring[(i + 1) % ring.length]),
      u = f.length * 0.5;
    const half = u * (mini ? 0.66 : 0.52);
    const spring = y - (mini ? 0.23 : 0.38) - half;
    if (mini && i % 2 === 0) {
      face(o, 'plaster', f, 0, f.length, start, y, 0, stone);
    } else {
      const curve = arch(o, f, u, half, start, spring, y, level, stone, mini ? 0.09 : 0.179);
      if (level >= 1)
        archBorder(o, f, u, half, start, spring, curve, level, mini ? 0.048 : 0.118, cream);
    }
  }
  turn(
    o,
    'limestone',
    center,
    [
      [start - 0.22, rad],
      [start - 0.1, rad + 0.12],
      [start + 0.01, rad],
    ],
    n,
    cream,
    { rotation: rot },
  );
  const band =
    level === 0
      ? [
          [y - 0.05, rad],
          [y + 0.22, rad + 0.11],
        ]
      : [
          [y - 0.16, rad],
          [y - 0.07, rad + 0.09],
          [y + 0.097, rad + 0.14],
          [y + 0.213, rad + 0.09],
        ];
  turn(o, 'limestone', center, band, n, cream, { rotation: rot });
  if (mini) {
    turn(
      o,
      'roof',
      center,
      [
        [y + 0.18, r],
        [y + 0.5, r * 0.84],
        [y + 0.72, r * 0.499],
        [y + 0.79, 0.07],
      ],
      n,
      limed,
      { rotation: rot },
    );
    slab(o, 'limestone', x - 0.088, x + 0.088, z - 0.087, z + 0.088, y + 0.77, y + 1.03, limed);
  } else {
    const cap = [
      [y + 0.194, rad + 0.005],
      [y + 0.38, rad * 0.93],
      [y + 2.17, 0.177],
      [y + 2.23, 0.062],
    ];
    turn(o, 'roof', center, level === 0 ? [cap[0], cap[2], cap[3]] : cap, 4, mortar, {
      rotation: rot,
    });
    if (level >= 1) {
      for (let i = 0; i < 4; i++) {
        const p = ring[i].map((v, j) => center[j] + (v - center[j]) * 0.86);
        turn(
          o,
          'limestone',
          p,
          [
            [y + 0.11, 0.127],
            [y + 0.31, 0.126],
            [y + 0.42, 0.093],
            [y + 0.58, 0.025],
          ],
          7,
          limed,
          {},
        );
      }
    }
    turn(
      o,
      'metal',
      center,
      [
        [start + 0.46, 0.43],
        [start + 0.57, 0.44],
        [start + 0.86, 0.32],
        [start + 1.28, 0.23],
        [start + 1.33, 0.04],
      ],
      level <= 1 ? 7 : 14,
      iron,
      { capBottom: true },
    );
    beam(o, 'metal', P(x, y + 2.22, z), P(x, y + 3.02, z), 0.063, 0.061, iron);
    beam(o, 'metal', P(x - 0.29, y + 2.79, z), P(x + 0.29, y + 2.79, z), 0.061, 0.053, iron);
  }
}
function towers(o, level) {
  slab(o, 'plaster', 3.03, right, 20.68, frontZ - 0.021, -0.95, 8.47, stone);
  topBelfry(o, level, tower, 1.3, 8.52, 11.13, false);
  const small = [-4.82, 22.57];
  slab(o, 'plaster', left, -4.09, 21.92, frontZ - 0.08, -0.93, 8.68, warm);
  topBelfry(o, level, small, 0.65, 8.72, 10.56, true);
  const f = edge([3.14, frontZ], [right, frontZ]);
  if (level >= 1)
    opening(o, f, f.length * 0.5, 4.1, 0.4, 1.12, {
      head: 'round',
      frameWidth: 0.061,
      frameSlot: 'trim',
      glassSlot: 'trim',
      frame: cream,
      glass: warm,
      d: 0.047,
    });
}
function crossing(o, level) {
  const profile = [
    [8.74, 4.21],
    [9.1, 4.24],
    [9.29, 4.13],
    [10.29, 4.08],
    [10.46, 4.22],
  ];
  turn(o, 'plaster', dome, level === 0 ? [profile[0], profile[4]] : profile, 8, stone, {
    rotation: Math.PI / 8,
  });
  const cap = [
    [10.42, 4.22],
    [10.66, 4.13],
    [11.32, 3.82],
    [11.92, 3.21],
    [12.43, 2.25],
    [12.72, 1.18],
    [12.86, 0.53],
  ];
  turn(
    o,
    'roof',
    dome,
    level === 0 ? cap.filter((_, i) => i % 2 === 0) : cap,
    [8, 15, 26, 39][level],
    roof,
    { rotation: Math.PI / 8 },
  );
  const [x, z] = dome;
  turn(
    o,
    'limestone',
    dome,
    [
      [12.83, 0.523],
      [12.95, 0.55],
      [13.71, 0.536],
      [13.84, 0.6],
    ],
    8,
    cream,
    { rotation: Math.PI / 8 },
  );
  turn(
    o,
    'roof',
    dome,
    [
      [13.84, 0.61],
      [14.0, 0.54],
      [14.23, 0.317],
      [14.34, 0.042],
    ],
    8,
    roofShade,
    { rotation: Math.PI / 8 },
  );
  if (level >= 1) {
    beam(o, 'metal', P(x, 14.34, z), P(x, 14.91, z), 0.045, 0.048, iron);
    beam(o, 'metal', P(x - 0.22, 14.73, z), P(x + 0.22, 14.73, z), 0.047, 0.048, iron);
    const ring = Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      return [x + 4.13 * Math.cos(a), z + 4.13 * Math.sin(a)];
    }).reverse();
    for (let i = 1; i < ring.length; i += 2) {
      const f = edge(ring[i], ring[(i + 1) % ring.length]);
      thinWindow(o, f, f.length * 0.5, 9.37, 0.67, 0.77, level, cream);
    }
  }
}
export function buildLevel(o, level) {
  vault(o, level);
  facade(o, level);
  towers(o, level);
  crossing(o, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
