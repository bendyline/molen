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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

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
const [limed, warm, stone, roseLight, roofShade, timber, iron, pane] = [
  'e0dfd4',
  'bfcbd4',
  'e5e0d7',
  'd5e2e7',
  '345a76',
  '7d5037',
  '545047',
  '383b33',
].map(rgb);
const { east, south } = site.axes;
const { ring, frontZ, clock, belfry, dome } = site;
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

const blue = rgb('4b7599'),
  midBlue = rgb('6589a3'),
  white = rgb('e3e1d7'),
  gold = rgb('c3a875'),
  fade = rgb('c2c4bd');
const yEaves = 11.64,
  panels = [-4.92, 4.81];
const turn = (o, slot, c, profile, n, color, opts) =>
  lathe(
    o,
    slot,
    Q(c),
    profile.map(([y, r]) => [y, r, r]),
    n,
    color,
    opts,
  );
const path = (o, slot, f, points, w, d, color) =>
  beamPath(
    o,
    slot,
    points.map(([x, y]) => f.P(x, y, d)),
    w,
    w * 0.67,
    color,
  );
const corners = (x, z, r, n, rot) =>
  Array.from({ length: n }, (_, i) => {
    const a = rot + (i * Math.PI * 2) / n;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  }).reverse();

function nave(o, level) {
  const roofLine = frontZ - 0.735;
  poly(o, 'plaster', [ring[0], ring[1], [-13.36, roofLine], [14.55, roofLine]], -1.37, 6.44, stone);
  slab(o, 'plaster', -9.98, 9.38, -20.08, roofLine, -0.84, yEaves, white);
  const n = [4, 7, 13, 22][level],
    x0 = -9.95,
    x1 = 9.36;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n,
      x = x0 + a * (x1 - x0),
      xx = x0 + b * (x1 - x0);
    const y = yEaves + 2.23 * Math.sin(a * Math.PI),
      yy = yEaves + 2.23 * Math.sin(b * Math.PI);
    quad4(
      o,
      'limestone',
      P(x, y, roofLine + 0.16),
      P(xx, yy, roofLine + 0.16),
      P(xx, yy, -20.15),
      P(x, y, -20.15),
      white,
    );
    for (const [z, back] of [
      [roofLine + 0.16, false],
      [-20.15, true],
    ]) {
      if (i > 0) {
        const p = [P(x, yEaves, z), P(xx, yy, z), P(x, y, z)];
        tri(o, 'plaster', ...(back ? p.toReversed() : p), white);
      }
      if (i < n - 1) {
        const p = [P(x, yEaves, z), P(xx, yEaves, z), P(xx, yy, z)];
        tri(o, 'plaster', ...(back ? p.toReversed() : p), white);
      }
    }
  }
  for (const [inner, west, east] of [
    [-9.95, -13.48, -15.89],
    [9.37, 14.52, 14.83],
  ]) {
    const front = roofLine - 0.84;
    const back = -20.04;
    const points = [
      P(inner, 7.91, front),
      P(west, 6.47, front),
      P(east, 6.46, back),
      P(inner, 7.91, back),
    ];
    quad4(o, 'limestone', ...(inner < 0 ? points.toReversed() : points), fade);
  }
  const arcades = [
    [
      [-13.36, frontZ],
      [panels[0], frontZ],
    ],
    [
      [panels[1], frontZ],
      [14.55, frontZ],
    ],
  ];
  for (const [i, [a, b]] of arcades.entries()) {
    const f = edge(a, b);
    face(o, 'plaster', f, 0, f.length, -1.33, 6.43, 0, stone);
    strip(o, 'roof', f, 0, f.length, 6.34, 6.53, -0.147, 0.139, blue);
    if (i === 1 && level >= 1) {
      const u = f.length * 0.79;
      opening(o, f, u, 0.3, 1.4, 3.04, {
        head: 'round',
        frameWidth: 0.121,
        frameSlot: 'roof',
        glassSlot: 'door',
        frame: midBlue,
        glass: roofShade,
        d: 0.111,
      });
    }
  }
  for (const f of [
    edge([9.39, roofLine], [9.39, -20.08]),
    edge([-9.98, -20.08], [-9.98, roofLine]),
  ]) {
    strip(o, 'roof', f, 0, f.length, 11.33, 11.71, -0.32, 0.194, blue);
    if (level === 0) continue;
    // One window to each bay between the buttresses.
    if (level >= 2)
      for (const v of [0.09, 0.27, 0.465, 0.675, 0.85])
        thinWindow(o, f, v * f.length, 8.08, 0.84, 1.89, level, limed);
    for (const v of [0.18, 0.36, 0.57, 0.78, 0.92]) {
      const x = v * f.length;
      const a = f.P(x - 0.56, 11.26, 0.009),
        b = f.P(x + 0.56, 11.26, 0.009);
      const c = f.P(x + 0.55, 7.14, 2.12),
        d = f.P(x - 0.55, 7.14, 2.12);
      quad4(o, 'plaster', a, b, c, d, white);
      tri(o, 'plaster', a, d, f.P(x - 0.55, 7.14, 0.008), white);
      tri(o, 'plaster', b, f.P(x + 0.55, 7.14, 0.008), c, fade);
    }
  }
}
function facade(o, level) {
  const f = edge([panels[0], frontZ], [panels[1], frontZ]),
    u = f.length * 0.5,
    half = 1.37,
    base = 0.233,
    spring = 2.92;
  const curve = arch(o, f, u, half, -1.03, spring, 10.75, level, white, 0.61);
  fan(
    o,
    'door',
    [
      [u - half, base],
      [u + half, base],
      ...curve.toReversed().map(([u0, y]) => [u + u0, spring + y]),
    ].map(([x, y]) => f.P(x, y, -0.62)),
    timber,
  );
  if (level >= 1) archBorder(o, f, u, half, base, spring, curve, level, 0.24, limed);
  const cap = [
    [0.08, 10.42],
    [u, 12.12],
    [f.length - 0.08, 10.42],
  ];
  for (const [a, b] of [
    [cap[0], cap[1]],
    [cap[1], cap[2]],
  ]) {
    const points = [
      f.P(a[0], 10.21, 0.06),
      f.P(b[0], 10.21, 0.06),
      f.P(b[0], b[1], 0.06),
      f.P(a[0], a[1], 0.06),
    ];
    quad4(o, 'plaster', ...points, white);
  }
  if (level >= 1) path(o, 'roof', f, cap, 0.27, 0.203, blue);
  strip(o, 'roof', f, 0.084, f.length - 0.083, 10.24, 10.47, 0.041, 0.247, blue);
  const n = [4, 8, 13, 19][level],
    crown = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      return [u - 2.66 + 5.32 * t, 10.58 + 3.13 * Math.sin(Math.PI * t)];
    });
  for (let i = 1; i < crown.length; i++) {
    const [x, y] = crown[i - 1],
      [b, h] = crown[i];
    quad4(
      o,
      'plaster',
      f.P(x, 10.55, -0.072),
      f.P(b, 10.55, -0.072),
      f.P(b, h, -0.072),
      f.P(x, y, -0.072),
      white,
    );
    quad4(
      o,
      'plaster',
      f.P(b, 10.55, -0.4),
      f.P(x, 10.55, -0.4),
      f.P(x, y, -0.4),
      f.P(b, h, -0.4),
      stone,
    );
    quad4(
      o,
      'roof',
      f.P(x, y, -0.073),
      f.P(b, h, -0.073),
      f.P(b, h + 0.07, -0.38),
      f.P(x, y + 0.07, -0.38),
      midBlue,
    );
  }
  if (level >= 1) path(o, 'roof', f, crown, 0.182, 0.036, blue);
  for (const [i, d] of [1.14, 0.76, 0.43].entries())
    slab(
      o,
      'limestone',
      -3.14 + i * 0.1,
      3.05 - i * 0.11,
      frontZ - 0.068,
      frontZ + d,
      -0.13,
      0.07 + i * 0.084,
      stone,
    );
  if (level === 0) return;
  const glass = (i, r, d) => {
    const a = (i / (level === 1 ? 10 : 18)) * Math.PI * 2;
    return f.P(u + Math.cos(a) * 0.566 * r, 12.7 + Math.sin(a) * 0.514 * r, d);
  };
  const count = level === 1 ? 10 : 18;
  fan(
    o,
    'glass',
    Array.from({ length: count }, (_, i) => glass(i, 0.8, 0.064)),
    pane,
  );
  for (let i = 0; i < count; i++)
    quad4(
      o,
      'trim',
      glass(i, 1.04, 0.048),
      glass(i + 1, 1.04, 0.048),
      glass(i + 1, 0.77, 0.226),
      glass(i, 0.77, 0.226),
      roseLight,
    );
  for (const x of [0.65, 1.62, f.length - 1.62, f.length - 0.65]) {
    strip(o, 'plaster', f, x - 0.185, x + 0.185, 0.45, 9.96, 0.031, 0.228, white);
    for (const y of [0.44, 9.7])
      strip(o, 'roof', f, x - 0.274, x + 0.272, y, y + 0.213, 0.037, 0.315, blue);
  }
  if (level >= 2) {
    for (let i = -5; i <= 5; i++) {
      const x = u + i * 0.155;
      face(o, 'door', f, x - 0.017, x + 0.016, base + 0.09, spring - 0.07, -0.607, iron);
    }
    for (const x of [u - 2.05, u + 2.04]) thinWindow(o, f, x, 6.07, 0.51, 1.55, level, limed);
  }
}
function crosses(o, center, y, h) {
  const [x, z] = center;
  beam(o, 'metal', P(x, y, z), P(x, y + h, z), 0.068, 0.064, iron);
  beam(
    o,
    'metal',
    P(x - h * 0.29, y + h * 0.68, z),
    P(x + h * 0.29, y + h * 0.68, z),
    0.063,
    0.062,
    iron,
  );
}
function clockDial(o, f, u, y, r, level) {
  if (level === 0) return;
  const n = level === 1 ? 10 : level === 2 ? 17 : 27;
  const at = (i, s, d) => {
    const a = (i / n) * Math.PI * 2;
    return f.P(u + r * s * Math.cos(a), y + r * s * Math.sin(a), d);
  };
  fan(
    o,
    'glass',
    Array.from({ length: n }, (_, i) => at(i, 0.87, 0.102)),
    pane,
  );
  for (let i = 0; i < n; i++)
    quad4(
      o,
      'trim',
      at(i, 1.02, 0.075),
      at(i + 1, 1.02, 0.075),
      at(i + 1, 0.84, 0.132),
      at(i, 0.84, 0.132),
      gold,
    );
  const tickCount = level === 1 ? 4 : 12;
  for (let i = 0; i < tickCount; i++) {
    const a = (i * Math.PI * 2) / tickCount,
      t = 0.034;
    const p = (s, a) => f.P(u + r * s * Math.cos(a), y + r * s * Math.sin(a), 0.141);
    quad4(o, 'trim', p(0.65, a - t), p(0.77, a - t), p(0.77, a + t), p(0.65, a + t), limed);
  }
  const center = f.P(u, y, 0.15);
  for (const [length, a] of [
    [0.61, Math.PI * 0.4],
    [0.47, Math.PI * 0.89],
  ])
    beam(
      o,
      'trim',
      center,
      f.P(u + r * length * Math.cos(a), y + r * length * Math.sin(a), 0.156),
      0.052,
      0.039,
      gold,
    );
}

function timeTower(o, level) {
  const [x, z] = clock,
    r = 2.46,
    rot = Math.PI / 8;
  slab(o, 'plaster', x - r - 0.24, x + r + 0.21, z - r - 0.1, z + r + 0.14, -1.4, 11.45, white);
  slab(o, 'roof', x - r - 0.43, x + r + 0.43, z - r - 0.19, z + r + 0.35, 10.91, 11.38, blue);
  const wall = edge([x - r - 0.24, frontZ], [x + r + 0.22, frontZ]);
  face(o, 'plaster', wall, 0, wall.length, -1.05, 11.4, 0, white);
  if (level >= 1) {
    opening(o, wall, wall.length * 0.5, 4.36, 0.54, 2.21, {
      head: 'flat',
      frameWidth: 0.09,
      frameSlot: 'trim',
      glassSlot: 'glass',
      frame: limed,
      glass: pane,
      d: 0.065,
    });
    for (const y of [1.43, 3.01, 6.59, 8.33])
      strip(o, 'trim', wall, 0.06, wall.length - 0.06, y, y + 0.069, -0.019, 0.109, midBlue);
  }
  const blocks = [
    [11.36, 17.22, 2.57],
    [17.2, 22.25, 2.28],
    [22.19, 26.76, 2.07],
  ];
  for (const [i, [a, b, r]] of blocks.entries()) {
    turn(
      o,
      'plaster',
      clock,
      [
        [a, r],
        [b, r],
      ],
      8,
      white,
      { rotation: rot },
    );
    turn(
      o,
      'roof',
      clock,
      level === 0
        ? [
            [b - 0.15, r],
            [b + 0.22, r + 0.19],
          ]
        : [
            [b - 0.25, r],
            [b - 0.14, r + 0.15],
            [b + 0.024, r + 0.22],
            [b + 0.24, r + 0.19],
          ],
      8,
      blue,
      { rotation: rot },
    );
    const frames = corners(x, z, r + 0.008, 8, rot);
    if (level === 0) continue;
    for (let j = 1; j < frames.length; j += 2) {
      const f = edge(frames[j], frames[(j + 1) % frames.length]),
        u = f.length * 0.5;
      if (i === 2) {
        clockDial(o, f, u, a + (b - a) * 0.56, 0.79, level);
        continue;
      }
      opening(o, f, u, a + (b - a) * 0.32, 0.42, (b - a) * 0.31, {
        head: 'flat',
        frameWidth: 0.052,
        frameSlot: 'trim',
        glassSlot: 'glass',
        frame: limed,
        glass: pane,
        d: 0.044,
      });
      if (level >= 2)
        for (const x of [0.172, f.length - 0.171])
          strip(o, 'roof', f, x - 0.066, x + 0.063, a + 0.31, b - 0.21, 0, 0.086, midBlue);
    }
  }
  turn(
    o,
    'roof',
    clock,
    [
      [26.88, 1.9],
      [27.19, 1.75],
      [28.34, 0.93],
      [28.58, 0.68],
      [28.71, 0.16],
    ],
    8,
    limed,
    { rotation: rot },
  );
  crosses(o, clock, 28.68, 1.14);
}
function openTower(o, level) {
  const [x, z] = belfry,
    r = 2.3,
    start = 11.61,
    top = 17.75;
  slab(o, 'plaster', x - r, x + r, z - r + 0.03, z + r + 0.09, -1.26, 11.62, white);
  const f0 = edge([x - r, frontZ], [x + r, frontZ]);
  face(o, 'plaster', f0, 0, f0.length, -1.24, start, 0, white);
  slab(
    o,
    'roof',
    x - r - 0.14,
    x + r + 0.14,
    z - r - 0.11,
    z + r + 0.13,
    start - 0.22,
    start + 0.093,
    blue,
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
    const c = arch(o, f, u, 0.94, start + 0.093, top - 1.37, top, level, white, 0.44);
    if (level >= 1) archBorder(o, f, u, 0.94, start + 0.094, top - 1.37, c, level, 0.14, limed);
    if (level >= 2) {
      for (const q of [0.247, f.length - 0.248])
        strip(o, 'roof', f, q - 0.08, q + 0.081, start + 0.25, top - 0.19, 0, 0.097, blue);
    }
  }
  const cap = [
    [top - 0.07, 2.21],
    [top + 0.21, 2.37],
    [top + 0.49, 2.37],
    [top + 0.68, 2.16],
    [top + 1.14, 1.91],
    [top + 1.8, 0.97],
    [top + 1.96, 0.21],
  ];
  turn(
    o,
    'roof',
    belfry,
    level === 0 ? [cap[0], cap[2], cap[4], cap[6]] : cap,
    [8, 12, 20, 24][level],
    blue,
  );
  turn(
    o,
    'metal',
    belfry,
    [
      [start + 0.81, 0.56],
      [start + 0.99, 0.55],
      [start + 1.51, 0.34],
      [start + 1.81, 0.245],
      [start + 1.89, 0.05],
    ],
    level <= 1 ? 6 : 13,
    iron,
    { capBottom: true },
  );
  crosses(o, belfry, top + 1.92, 0.72);
}
function domeOut(o, level) {
  const rot = Math.PI / 8,
    [x, z] = dome;
  const profile = [
    [13.08, 5.43],
    [13.24, 5.44],
    [13.53, 5.31],
    [15.78, 5.25],
    [15.97, 5.49],
  ];
  turn(o, 'plaster', dome, level === 0 ? [profile[0], profile[3], profile[4]] : profile, 8, white, {
    rotation: rot,
  });
  const rim = [
    [15.94, 5.48],
    [16.27, 5.47],
    [17.64, 5.08],
    [19.05, 4.37],
    [20.23, 3.24],
    [21.02, 2.08],
    [21.29, 1.04],
    [21.38, 0.64],
  ];
  turn(
    o,
    'plaster',
    dome,
    level === 0 ? [rim[0], rim[2], rim[4], rim[7]] : rim,
    [9, 16, 28, 40][level],
    white,
    { rotation: rot },
  );
  for (let i = 0; i < 8; i++) {
    if (level === 0 && i % 2 === 1) continue;
    const ang = rot + (i * Math.PI) / 4;
    const path = (level === 0 ? [rim[0], rim[3], rim[6], rim[7]] : rim).map(([y, r]) =>
      P(x + (r + 0.021) * Math.cos(ang), y + 0.026, z + (r + 0.021) * Math.sin(ang)),
    );
    beamPath(o, 'roof', path, level < 2 ? 0.134 : 0.109, 0.114, blue);
  }
  turn(
    o,
    'roof',
    dome,
    [
      [21.36, 0.668],
      [21.57, 0.77],
      [22.14, 0.694],
      [22.51, 0.23],
    ],
    8,
    blue,
    { rotation: rot },
  );
  turn(
    o,
    'plaster',
    dome,
    [
      [22.48, 0.23],
      [22.62, 0.29],
      [22.93, 0.102],
    ],
    6,
    white,
    {},
  );
  if (level >= 1) {
    crosses(o, dome, 22.91, 0.58);
    const ring = corners(x, z, 5.25, 8, rot);
    for (let i = 1; i < 8; i += 2) {
      const f = edge(ring[i], ring[(i + 1) % 8]);
      thinWindow(o, f, f.length * 0.5, 14.07, 0.96, 1.09, level, limed);
    }
  }
}
export function buildLevel(out, level) {
  nave(out, level);
  facade(out, level);
  timeTower(out, level);
  openTower(out, level);
  domeOut(out, level);
}
export const buildSkyline = outward((o) => buildLevel(o, 0), { ground: ['limestone'], maxTriangles: 1000 });
export const buildDistrict = outward((o) => buildLevel(o, 1), { ground: ['limestone'], maxTriangles: 4000 });
export const buildStreet = outward((o) => buildLevel(o, 2), { ground: ['limestone'] });
export const buildCloseup = outward((o) => buildLevel(o, 3), { ground: ['limestone'] });
export const buildMaster = buildCloseup;
