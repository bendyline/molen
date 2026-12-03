import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_travertine', roughness: 0.93 },
  footing: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.87 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.85 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark leaded glazing',
    roughness: 0.75,
  },
};
const [ashlar, pale, old, shadow, ledge, foundation, tile, door, dark, glass, bronze] = [
  'b8a68a',
  'd2cab8',
  'c1b59b',
  'a6967c',
  'b6a484',
  '948065',
  '986249',
  '534539',
  '605447',
  '495258',
  '5c5140',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const face = (a, b) => wallFace(Q(...a), Q(...b));
const shell = (o, s, f, u0, u1, y0, y1, d0, d1, c) =>
  fbox(o, s, f, u0, u1, y0, y1, d0, d1, c, { bottom: true });
const poly = (o, s, ring, y0, y1, c) =>
  extrude(withFootprintCaps(o), s, outwardRing(ring.map((v) => Q(...v))), y0, y1, c, {
    bottom: true,
  });
const rect = ([w, e, n, s]) => [
  [w, n],
  [w, s],
  [e, s],
  [e, n],
];
const box = (o, s, bounds, y0, y1, c) => poly(o, s, rect(bounds), y0, y1, c);
const arc = (f, profile, u, y, d) => profile.map(([x, h]) => f.P(u + x, y + h, d));

const front = -18.509,
  xMin = -10.437,
  xMax = 12.413,
  center = (xMin + xMax) / 2;
const naveBack = 14.94,
  eaves = 17.15,
  pinnacle = 24.06;
const ring = site.ring;
const apse = ring.slice(9, 13);
const plaza = face([xMax, front], [xMin, front]);
const plazaWindows = [4.6, plaza.length / 2, plaza.length - 4.61];
const belfryCenter = [13.34, -4.9];

function molding(o, f, y, h, width, tint = pale) {
  shell(o, 'stone', f, -0.06, f.length + 0.06, y, y + h, -0.36, width, tint);
}

function turn(o, slot, center, forms, n, tint, opts) {
  lathe(o, slot, Q(...center), forms, n, tint, opts);
}

function column(o, f, u, base, top, level) {
  if (level === 0) {
    facePanel(o, 'stone', f, u - 0.26, u + 0.26, base, top, 0.36, pale);
    return;
  }
  const x0 = u - 0.36,
    x1 = u + 0.36;
  shell(o, 'stone', f, x0 - 0.16, x1 + 0.16, base, base + 0.25, 0.027, 0.64, old);
  const dv = 0.39,
    [X, , Z] = f.P(u, 0, dv);
  const n = [6, 9, 13, 20][level];
  lathe(
    o,
    'stone',
    [X, Z],
    [
      [base + 0.17, 0.284, 0.284],
      [top - 0.31, 0.246, 0.246],
    ],
    n,
    pale,
    { capTop: false },
  );
  shell(o, 'stone', f, x0 - 0.095, x1 + 0.095, top - 0.23, top + 0.035, 0.06, 0.74, pale);
  if (level >= 2) {
    lathe(
      o,
      'stone',
      [X, Z],
      [
        [base + 0.2, 0.307, 0.307],
        [base + 0.29, 0.28, 0.28],
      ],
      n,
      old,
      { capTop: false },
    );
    for (const [z, w] of [
      [top - 0.43, 0.3],
      [top - 0.329, 0.28],
      [top - 0.245, 0.36],
    ])
      shell(o, 'stone', f, u - w, u + w, z, z + 0.059, 0.053, 0.62, old);
  }
}

function circle(o, f, u, y, r, level, disc, fill, depth = 0) {
  const n = [12, 18, 26, 40][level];
  const p = (i, rad, d) =>
    f.P(
      u + rad * Math.cos((i / n) * Math.PI * 2),
      y + rad * Math.sin((i / n) * Math.PI * 2),
      depth + d,
    );
  fan(
    o,
    disc,
    Array.from({ length: n }, (_, i) => p(i, r, 0.064)),
    fill,
  );
  if (level > 0)
    for (let i = 0; i < n; i++)
      quad4(
        o,
        'stone',
        p(i, r, 0.08),
        p(i, r + 0.2, 0.16),
        p(i + 1, r + 0.2, 0.16),
        p(i + 1, r, 0.08),
        pale,
      );
}

function blindArcade(o, f, level) {
  const r = 2.33,
    spring = 13.48,
    cap = 16.88;
  let previous = 0;
  for (const u of plazaWindows) {
    const profile = roundArch(r, [4, 6, 10, 17][level]);
    shell(o, 'stone', f, previous, u - r, 8.99, cap, -0.34, 0.135, pale);
    const front = arc(f, profile, u, spring, 0.135),
      recess = arc(f, profile, u, spring, -0.37);
    for (let i = 1; i < front.length; i++) {
      const [a] = profile[i - 1],
        [b] = profile[i];
      quad4(
        o,
        'stone',
        front[i - 1],
        front[i],
        f.P(u + b, cap, 0.135),
        f.P(u + a, cap, 0.135),
        pale,
      );
      quad4(o, 'stone', front[i], front[i - 1], recess[i - 1], recess[i], old);
    }
    for (const d of [-r, r]) column(o, f, u + d, 8.92, spring + 0.05, level);
    if (level >= 1) beamPath(o, 'stone', arc(f, profile, u, spring, 0.25), 0.24, 0.2, old);
    previous = u + r;
  }
  shell(o, 'stone', f, previous, f.length, 8.99, cap, -0.34, 0.135, pale);
}

function doorways(o, f, level) {
  for (const [i, u] of plazaWindows.entries()) {
    const central = i === 1,
      r = central ? 1.32 : 1.01,
      head = central ? 5.46 : 4.33;
    if (level === 0) {
      facePanel(o, 'wood', f, u - r, u + r, 0.26, head, 0.041, door);
      continue;
    }
    shell(o, 'wood', f, u - r, u + r, 0.26, head, -0.028, 0.034, door);
    shell(o, 'stone', f, u - r - 0.42, u + r + 0.42, head + 0.1, head + 0.44, -0.046, 0.36, old);
    const profile = roundArch(r * 0.985, [5, 8, 12, 17][level]);
    fan(o, 'stone', arc(f, profile.toReversed(), u, head + 0.49, 0.049), shadow);
    if (level >= 1) {
      beamPath(o, 'stone', arc(f, profile, u, head + 0.49, 0.11), 0.156, 0.278, old);
      for (const s of [-1, 1])
        shell(
          o,
          'stone',
          f,
          u + s * r - 0.13,
          u + s * r + 0.13,
          0.24,
          head + 0.21,
          -0.062,
          0.29,
          pale,
        );
    }
    if (level >= 2) {
      const h = (head - 0.42) / 4;
      shell(o, 'wood', f, u - 0.033, u + 0.033, 0.25, head + 0.017, 0.031, 0.083, old);
      for (const s of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const u2 = u + s * r * 0.51,
            y = 0.42 + j * h;
          shell(
            o,
            'wood',
            f,
            u2 - r * 0.355,
            u2 + r * 0.355,
            y,
            y + h * 0.72,
            0.028,
            0.091,
            rgb('5d4b36'),
          );
        }
    }
  }
}

function frontArchitecture(o, level) {
  const f = plaza;
  shell(o, 'stone', f, 0, f.length, 0.17, 8.99, -0.47, 0, pale);
  shell(o, 'stone', f, 0, f.length, 8.99, eaves, -0.47, -0.36, old);
  blindArcade(o, f, level);
  doorways(o, f, level);
  for (const u of [0.72, 7.61, 15.1, f.length - 0.7]) {
    shell(o, 'stone', f, u - 0.67, u + 0.67, 0.24, 3.02, -0.046, 0.29, old);
    if (level >= 1) shell(o, 'stone', f, u - 0.74, u + 0.74, 2.8, 3.02, -0.046, 0.38, pale);
    column(o, f, u, 2.89, 8.88, level);
  }
  for (const [y, h, w] of [
    [0.21, 0.24, 0.25],
    [8.73, 0.28, 0.49],
    [16.82, 0.31, 0.49],
  ])
    molding(o, f, y, h, w);
  const fCenter = f.length / 2;
  const a = f.P(-0.12, eaves, 0.13),
    b = f.P(f.length + 0.12, eaves, 0.13),
    peak = f.P(fCenter, pinnacle, 0.13);
  tri(o, 'stone', a, b, peak, pale);
  beamPath(
    o,
    'stone',
    [
      f.P(-0.13, eaves - 0.03, 0.29),
      f.P(fCenter, pinnacle + 0.08, 0.29),
      f.P(f.length + 0.13, eaves - 0.03, 0.29),
    ],
    0.32,
    0.48,
    pale,
  );
  if (level >= 1)
    beamPath(
      o,
      'stone',
      [
        f.P(0.14, eaves + 0.09, 0.19),
        f.P(fCenter, pinnacle - 0.31, 0.19),
        f.P(f.length - 0.14, eaves + 0.09, 0.19),
      ],
      0.18,
      0.32,
      old,
    );
  circle(o, f, fCenter, 12.42, 1.18, level, 'glass', glass, -0.37);
  circle(o, f, fCenter, 20.24, 1.97, level, 'stone', old, 0.095);
  if (level >= 2) {
    const shield = [
      [-0.57, 0.67],
      [0.57, 0.67],
      [0.48, -0.09],
      [0, -0.52],
      [-0.48, -0.09],
    ];
    fan(o, 'stone', shield.map(([x, y]) => f.P(fCenter + x, 20.12 + y, 0.194)).toReversed(), pale);
    beamPath(
      o,
      'stone',
      shield.map(([x, y]) => f.P(fCenter + x, 20.12 + y, 0.226)),
      0.095,
      0.13,
      pale,
      true,
    );
    const laurels = level === 3 ? 35 : 19;
    for (let i = 0; i < laurels; i++) {
      const angle = (i / laurels) * Math.PI * 2;
      const pc = [fCenter + Math.cos(angle) * 2.19, 20.24 + Math.sin(angle) * 2.19];
      beam(
        o,
        'stone',
        f.P(pc[0] - 0.068, pc[1] - 0.06, 0.16),
        f.P(pc[0] + 0.068, pc[1] + 0.06, 0.25),
        0.066,
        0.075,
        old,
      );
    }
    for (const u of [4.6, f.length - 4.61]) {
      const n = 0.64,
        d = -0.22;
      const profile = roundArch(n, level === 3 ? 16 : 8);
      const points = [
        [-n, 10.09],
        [n, 10.09],
        ...profile.toReversed().map(([x, h]) => [x, 13.13 + h]),
      ];
      fan(
        o,
        'stone',
        points.map(([x, y]) => f.P(u + x, y, d)),
        shadow,
      );
      beamPath(
        o,
        'stone',
        [
          f.P(u - n, 10.09, d + 0.14),
          ...arc(f, profile, u, 13.13, d + 0.14),
          f.P(u + n, 10.09, d + 0.14),
        ],
        0.145,
        0.19,
        old,
      );
      shell(o, 'stone', f, u - 0.83, u + 0.83, 10.03, 10.23, d - 0.08, 0.19, pale);
      beamPath(
        o,
        'stone',
        [f.P(u - 1.0, 13.95, 0.13), f.P(u, 14.59, 0.13), f.P(u + 1.0, 13.95, 0.13)],
        0.178,
        0.193,
        pale,
      );
    }
    const count = level === 3 ? 62 : 32;
    for (let i = 0; i < count; i++) {
      const p = (i + 0.5) / count;
      const z = eaves + (p < 0.5 ? p : 1 - p) * 2 * (pinnacle - eaves) - 0.29;
      const u = f.length * p;
      shell(o, 'stone', f, u - 0.058, u + 0.058, z - 0.067, z + 0.067, 0.083, 0.295, old);
    }
  }
  // Two narrow steps stop within the plaza approach.
  shell(o, 'footing', f, 0, f.length, -0.1, 0.1, -0.27, 0.76, foundation);
  shell(o, 'stone', f, 0, f.length, 0.065, 0.27, -0.25, 0.47, old);
  beam(
    o,
    'bronze',
    f.P(fCenter, pinnacle + 0.12, 0.289),
    f.P(fCenter, pinnacle + 1.82, 0.289),
    0.104,
    0.087,
    bronze,
  );
  beam(
    o,
    'bronze',
    f.P(fCenter - 0.43, pinnacle + 1.37, 0.289),
    f.P(fCenter + 0.43, pinnacle + 1.37, 0.289),
    0.086,
    0.075,
    bronze,
  );
}

function window(o, f, u, base, height, width, level) {
  opening(o, f, u, base, width, height, {
    head: 'pointed',
    rise: width * 0.67,
    glassSlot: 'glass',
    frameSlot: 'stone',
    glass,
    frame: old,
    frameWidth: level >= 1 ? 0.17 : 0,
    frameDepth: 0.14,
    d: 0.04,
    sill: level >= 1,
    mullions: level >= 2 ? 2 : 0,
    transoms: level >= 2 ? 1 : 0,
    mullionColor: pale,
  });
  if (level >= 2) {
    const h = base + height - width * 0.66;
    for (const slide of [-0.26, 0.26]) {
      const trace = pointedArch(width * 0.21, width * 0.31, [0, 0, 4, 8][level]);
      beamPath(o, 'stone', arc(f, trace, u + width * slide, h, 0.156), 0.061, 0.053, pale);
    }
    circle(o, f, u, h + width * 0.35, width * 0.13, level, 'glass', glass);
  }
}

function rearWalls(o, level) {
  const perimeter = ring.slice(2);
  poly(o, 'footing', ring, -9.7, -0.84, foundation);
  const raised = perimeter.map(([x, z]) => [x * 0.983, z * 0.985]);
  for (let i = 0; i < perimeter.length - 1; i++) {
    const f = face(perimeter[i], perimeter[i + 1]);
    const a = perimeter[i],
      b = perimeter[i + 1],
      c = raised[i + 1],
      d = raised[i];
    const order = [
      P(b[0], -8.96, b[1]),
      P(a[0], -8.96, a[1]),
      P(d[0], -0.62, d[1]),
      P(c[0], -0.62, c[1]),
    ];
    if (i >= 6 && i <= 11) quad4(o, 'footing', ...order, foundation);
    if (i >= 6 && i <= 11 && f.length > 4.5) {
      const ff = face(c, d);
      shell(o, 'stone', ff, 0, ff.length, -0.76, -0.29, -0.22, 0.19, ledge);
      if (level >= 1)
        opening(o, ff, ff.length * 0.51, -3.58, f.length * 0.13, 1.58, {
          head: 'round',
          glassSlot: 'glass',
          frameSlot: 'stone',
          glass: shadow,
          frame: old,
          frameWidth: level >= 2 ? 0.11 : 0,
          d: 0.115,
          frameDepth: 0.2,
        });
    }
  }
  const bodyRing = ring.map(([x, z]) => [x, Math.max(z, front + 0.465)]);
  poly(o, 'wall', bodyRing, -0.887, eaves, ashlar);
  const rearEdges = ring.slice(7, 15);
  for (let i = 0; i < rearEdges.length - 1; i++) {
    const [a, b] = rearEdges.slice(i);
    const f = face(b, a);
    if (f.length < 4.14) continue;
    const u = f.length * 0.515,
      w = f.length * 0.32;
    window(o, f, u, 2.59, 11.38, w, level);
    shell(o, 'stone', f, -0.05, f.length + 0.05, 1.94, 2.23, -0.09, 0.175, ledge);
    shell(o, 'stone', f, -0.05, f.length + 0.06, 15.92, 16.17, -0.11, 0.245, pale);
    if (level >= 1) {
      for (const u of [0.26, f.length - 0.31]) {
        shell(o, 'wall', f, u - 0.22, u + 0.22, -0.36, 16.62, -0.08, 0.23, ashlar);
        shell(o, 'stone', f, u - 0.27, u + 0.27, 7.49, 7.68, -0.07, 0.3, old);
      }
    }
  }
  const eastFace = face(ring[7], ring[3]);
  const westFace = face(ring[16], ring[15]);
  for (const f of [eastFace, westFace]) {
    window(o, f, f.length * 0.68, 3.14, 9.96, 2.32, level);
    if (level >= 1) window(o, f, f.length * 0.32, 3.14, 9.96, 2.16, level);
    shell(o, 'stone', f, 0, f.length, 16.01, 16.24, -0.17, 0.14, ledge);
  }
}

function tileRoof(o, level) {
  const width = xMax - xMin;
  gableRoof(
    o,
    'tile',
    Q(center, front + 0.26),
    Q(center, naveBack),
    width,
    eaves,
    pinnacle - 0.6,
    tile,
    {
      overhang: 0.42,
      endSlot: 'wall',
      endColor: ashlar,
      ends: [false, true],
    },
  );
  beam(
    o,
    'tile',
    P(center, pinnacle - 0.54, front + 0.08),
    P(center, pinnacle - 0.54, naveBack + 0.29),
    0.24,
    0.2,
    tile,
  );
  const ridge = P(center, eaves + 3.76, naveBack - 0.25);
  const end = apse.map(([x, z]) => P(x, eaves - 0.034, z + 0.16));
  for (let i = 1; i < end.length; i++) tri(o, 'tile', end[i], end[i - 1], ridge, tile);
  for (const wing of [
    [xMin - 4.75, xMin + 1.2, -6.19, 11.99],
    [xMax - 1.1, xMax + 3.17, -7.2, 12.85],
  ]) {
    const [w, e, n, s] = wing;
    const lower = e > xMax ? e : w,
      upper = e > xMax ? w : e;
    const points = [
      P(lower, 17.16, n - 0.16),
      P(lower, 17.16, s + 0.12),
      P(upper, 19.74, s + 0.12),
      P(upper, 19.74, n - 0.16),
    ];
    quad4(o, 'tile', ...(e > xMax ? points.toReversed() : points), tile);
  }
  if (level >= 2) {
    const spacing = level === 3 ? 1.13 : 2.54;
    for (let z = front + 0.49; z < naveBack; z += spacing)
      for (const sign of [-1, 1])
        beam(
          o,
          'tile',
          P(center + sign * (width / 2 + 0.3), eaves - 0.131, z),
          P(center, pinnacle - 0.55, z),
          0.055,
          0.059,
          tile,
        );
  }
}

function facePanel(o, mat, f, u0, u1, y0, y1, d, color) {
  quad4(o, mat, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), color);
}

function bellOpen(o, f, level) {
  const u = f.length / 2,
    r = 0.44,
    spring = 27.49,
    from = 21.77,
    top = 29.04,
    depth = -0.29;
  if (level === 0) {
    facePanel(o, 'stone', f, 0, u - r, from, top, 0, pale);
    facePanel(o, 'stone', f, u + r, f.length, from, top, 0, pale);
    facePanel(o, 'stone', f, u - r, u + r, spring + 0.36, top, 0, pale);
    return;
  }
  shell(o, 'stone', f, 0, u - r, from, top, depth, 0, pale);
  shell(o, 'stone', f, u + r, f.length, from, top, depth, 0, pale);
  const profile = roundArch(r, [6, 8, 12, 16][level]);
  const a = arc(f, profile, u, spring, 0),
    b = arc(f, profile, u, spring, depth);
  for (let i = 1; i < a.length; i++) {
    const x = profile[i - 1][0],
      z = profile[i][0];
    quad4(o, 'stone', a[i - 1], a[i], f.P(u + z, top), f.P(u + x, top), pale);
    quad4(o, 'stone', a[i], a[i - 1], b[i - 1], b[i], old);
  }
  for (const d of [-r, r]) {
    const q = u + d,
      p = [f.P(q, from), f.P(q, from, depth), f.P(q, spring, depth), f.P(q, spring)];
    quad4(o, 'stone', ...(d < 0 ? p : p.toReversed()), old);
  }
}

function tower(o, level) {
  const [x, z] = belfryCenter,
    r = 2.11,
    sides = 8;
  box(o, 'wall', [x - 2.12, x + 2.12, z - 2.11, z + 2.09], -0.79, 17.94, ashlar);
  turn(
    o,
    'stone',
    belfryCenter,
    [
      [17.52, 2.36, 2.36],
      [19.33, r, r],
      [21.77, r, r],
    ],
    sides,
    old,
    { rotation: Math.PI / 8 },
  );
  const points = Array.from({ length: sides }, (_, i) => {
    const t = Math.PI / 8 + (i / sides) * Math.PI * 2;
    return [x + r * Math.cos(t), z + r * Math.sin(t)];
  }).reverse();
  const rings = points.map((p, i) => face(p, points[(i + 1) % points.length]));
  for (const f of rings) bellOpen(o, f, level);
  turn(
    o,
    'stone',
    belfryCenter,
    [
      [28.93, r, r],
      [29.16, 2.43, 2.43],
      [29.52, 2.47, 2.47],
      [29.79, 1.68, 1.68],
    ],
    sides,
    pale,
    { rotation: Math.PI / 8 },
  );
  turn(
    o,
    'stone',
    belfryCenter,
    [
      [29.78, 1.65, 1.65],
      [30.77, 1.62, 1.62],
      [36.22, 0.26, 0.26],
      [36.72, 0.17, 0.17],
    ],
    sides,
    pale,
    { rotation: Math.PI / 8 },
  );
  turn(
    o,
    'bronze',
    belfryCenter,
    [
      [23.76, 0.61, 0.61],
      [24.04, 0.6, 0.6],
      [24.22, 0.45, 0.45],
      [25.3, 0.25, 0.25],
    ],
    level === 0 ? 7 : 15,
    bronze,
    { capBottom: true },
  );
  beam(o, 'bronze', P(x, 36.59, z), P(x, 37.44, z), 0.073, 0.065, bronze);
  if (level >= 1) {
    for (const [i, f] of rings.entries()) {
      for (const u of [0.2, f.length - 0.21])
        shell(o, 'stone', f, u - 0.067, u + 0.064, 21.62, 29.12, -0.046, 0.082, old);
      const a = points[i],
        n = points[(i + 1) % points.length];
      const p = [(a[0] + n[0]) / 2, (a[1] + n[1]) / 2];
      const d = [p[0] - x, p[1] - z];
      const outside = P(x + d[0] * 0.89, 29.77, z + d[1] * 0.89);
      const inner = P(x + d[0] * 0.67, 32.13, z + d[1] * 0.67);
      beam(o, 'stone', outside, inner, 0.226, 0.358, old);
    }
  }
}

function build(o, level) {
  rearWalls(o, level);
  tileRoof(o, level);
  frontArchitecture(o, level);
  tower(o, level);
}

export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
