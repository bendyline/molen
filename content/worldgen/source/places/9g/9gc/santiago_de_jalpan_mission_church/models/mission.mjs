import {
  beam,
  beamPath,
  sphere,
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
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  carving: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.94 },
  clay: { slot: 'trim', graph: 'tile_flat', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.86 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark glazing and clock marks',
    roughness: 0.72,
  },
};
const [
  cream,
  chalk,
  earth,
  gold,
  mutedGold,
  terra,
  darkRed,
  pink,
  pavement,
  black,
  glass,
  bronze,
  wood,
] = [
  'e2d7ba',
  'e5ddcb',
  'bab19e',
  'd9ae61',
  'c49652',
  'ae5337',
  '853d2b',
  'd6c3a8',
  '9b8f7d',
  '383633',
  '40504e',
  '5b5344',
  '593c2c',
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
const facePanel = (o, s, f, u0, u1, y0, y1, d, c) =>
  quad4(o, s, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), c);
const poly = (o, s, r, y0, y1, c) =>
  extrude(withFootprintCaps(o), s, outwardRing(r.map((v) => Q(...v))), y0, y1, c, { bottom: true });
const rect = ([w, e, n, s]) => [
  [w, n],
  [w, s],
  [e, s],
  [e, n],
];
const box = (o, s, bounds, y0, y1, c) => poly(o, s, rect(bounds), y0, y1, c);
const turn = (o, s, p, r, n, c, opts) => lathe(o, s, Q(...p), r, n, c, opts);

const entryZ = -20.601,
  baseWall = entryZ + 0.34,
  left = -8.126,
  right = 4.025;
const front = face([right, entryZ], [left, entryZ]);
const mainSpan = front.length / 2;
const bellCenter = [6.405, -18.105];
const domeCenter = [-1.88, 10.85];
const nave = [left, right, baseWall, 12.45];
const transept = [-14.308, 9.321, 8.329, 19.394];
const crest = [
  [0, 15.34],
  [1.11, 15.44],
  [1.76, 15.94],
  [2.25, 16.82],
  [2.72, 16.96],
  [3.05, 16.58],
  [4.08, 16.41],
  [4.62, 16.72],
  [4.91, 17.62],
  [5.43, 17.78],
  [5.59, 18.31],
  [6.075, 18.48],
  [6.57, 18.31],
  [6.72, 17.8],
  [7.24, 17.62],
  [7.53, 16.72],
  [8.08, 16.41],
  [9.11, 16.58],
  [9.44, 16.96],
  [9.91, 16.82],
  [10.41, 15.96],
  [11.05, 15.44],
  [12.15, 15.34],
];

function ring(o, f, u, y, r, slot, color, level, d = 0.12) {
  const n = [10, 16, 24, 36][level];
  const point = (i, rad, offset) =>
    f.P(
      u + rad * Math.cos((i / n) * Math.PI * 2),
      y + rad * Math.sin((i / n) * Math.PI * 2),
      d + offset,
    );
  fan(
    o,
    slot,
    Array.from({ length: n }, (_, i) => point(i, r, 0)),
    color,
  );
  if (level > 0)
    for (let i = 0; i < n; i++)
      quad4(
        o,
        'carving',
        point(i, r, 0.035),
        point(i, r + 0.082, 0.06),
        point(i + 1, r + 0.082, 0.06),
        point(i + 1, r, 0.035),
        gold,
      );
}

function decorativeColumn(o, f, u, base, tall, level) {
  const top = base + tall;
  if (level === 0) {
    facePanel(o, 'clay', f, u - 0.172, u + 0.172, base, top, 0.187, terra);
    return;
  }
  const [x, , z] = f.P(u, 0, 0.227);
  shell(o, 'clay', f, u - 0.27, u + 0.27, base, base + 0.21, 0.049, 0.42, darkRed);
  lathe(
    o,
    'clay',
    [x, z],
    [
      [base + 0.15, 0.19, 0.19],
      [base + tall * 0.42, 0.134, 0.134],
      [base + tall * 0.62, 0.146, 0.146],
      [top - 0.24, 0.119, 0.119],
    ],
    [0, 6, 9, 12][level],
    terra,
    { capTop: false },
  );
  shell(o, 'carving', f, u - 0.22, u + 0.22, top - 0.16, top + 0.02, 0.064, 0.389, gold);
  if (level >= 2) {
    const n = level === 3 ? 15 : 8;
    const line = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        a = t * Math.PI * 4.7;
      return f.P(
        u + 0.15 * Math.cos(a),
        base + 0.26 + (tall - 0.5) * t,
        0.227 + 0.147 * Math.sin(a),
      );
    });
    beamPath(o, 'carving', line, 0.05, 0.049, mutedGold);
  }
}

function fanshell(o, f, u, y, r, level, broad = 1) {
  const count = [6, 10, 15, 21][level];
  const point = (t, d) => f.P(u + r * broad * Math.cos(t), y + r * Math.sin(t), d);
  const foot = f.P(u, y, 0.129);
  for (let i = 0; i < count; i++) {
    const a = Math.PI * (1 - i / count),
      b = Math.PI * (1 - (i + 1) / count),
      mid = (a + b) / 2;
    const p = point(a, 0.128),
      q = point(b, 0.128),
      c = point(mid, 0.202);
    tri(o, 'clay', foot, q, c, i % 2 === 0 ? terra : mutedGold);
    tri(o, 'carving', foot, c, p, i % 3 === 0 ? gold : mutedGold);
  }
  if (level >= 1)
    beamPath(
      o,
      'carving',
      Array.from({ length: count + 1 }, (_, i) => point(Math.PI * (1 - i / count), 0.18)),
      0.076,
      0.098,
      gold,
    );
}

function figure(o, f, u, y, level) {
  const head = roundArch(0.465, [3, 5, 7, 10][level]);
  const p = [
    f.P(u - 0.465, y, 0.072),
    f.P(u + 0.465, y, 0.072),
    ...head.toReversed().map(([x, v]) => f.P(u + x, y + 1.32 + v, 0.072)),
  ];
  fan(o, 'carving', p, mutedGold);
  if (level === 0) return;
  shell(o, 'clay', f, u - 0.54, u + 0.54, y - 0.082, y + 0.104, 0.066, 0.26, terra);
  const [x, , z] = f.P(u, 0, 0.245),
    axis = [x, z];
  lathe(
    o,
    'carving',
    axis,
    [
      [y + 0.092, 0.216, 0.113],
      [y + 0.38, 0.167, 0.094],
      [y + 0.81, 0.102, 0.08],
      [y + 1.02, 0.143, 0.089],
      [y + 1.16, 0.087, 0.077],
    ],
    [0, 6, 9, 12][level],
    gold,
  );
  if (level >= 2)
    sphere(
      o,
      'carving',
      f.P(u, y + 1.245, 0.237),
      [0.105, 0.121, 0.092],
      gold,
      level === 3 ? 10 : 6,
      4,
    );
  beamPath(
    o,
    'clay',
    head.map(([x, v]) => f.P(u + x, y + 1.32 + v, 0.168)),
    0.103,
    0.137,
    terra,
  );
}

function vines(o, f, level) {
  if (level < 2) return;
  const places = [
    [0.82, 2.83],
    [3.5, 3.37],
    [8.65, 3.37],
    [11.34, 2.83],
    [1.27, 6.6],
    [3.17, 6.85],
    [4.39, 7.3],
    [7.78, 7.3],
    [8.99, 6.85],
    [10.87, 6.6],
    [0.82, 8.94],
    [2.38, 9.06],
    [3.52, 9.85],
    [8.63, 9.85],
    [9.79, 9.06],
    [11.34, 8.94],
    [1.06, 12.93],
    [2.85, 12.87],
    [4.19, 13.04],
    [7.96, 13.04],
    [9.28, 12.87],
    [11.1, 12.93],
    [0.91, 14.83],
    [2.48, 14.72],
    [3.67, 15.16],
    [8.48, 15.16],
    [9.66, 14.72],
    [11.24, 14.83],
    [2.37, 15.87],
    [3.82, 15.56],
    [8.4, 15.56],
    [9.83, 15.87],
  ];
  const turns = level === 3 ? 20 : 8;
  for (const [i, [u, y]] of places.entries()) {
    if (level === 2 && i % 3 === 0) continue;
    const h = 0.43 + 0.085 * (i % 5),
      dir = i % 2 === 0 ? 1 : -1;
    const spiral = Array.from({ length: turns + 1 }, (_, j) => {
      const p = j / turns,
        t = Math.PI * 2.48 * p,
        r = h * (1 - 0.84 * p);
      return f.P(u + r * Math.cos(t) * dir, y + r * Math.sin(t), 0.115 + 0.019 * (i % 4));
    });
    beamPath(o, 'carving', spiral, 0.079, 0.057, i % 3 === 0 ? gold : mutedGold);
    const x = u + dir * h * 0.43;
    const leaf = [
      f.P(x - 0.134, y - 0.37, 0.153),
      f.P(x + 0.142, y - 0.44, 0.151),
      f.P(x + 0.066, y - 0.157, 0.153),
      f.P(x - 0.077, y - 0.13, 0.152),
    ];
    quad4(o, 'carving', ...leaf, gold);
  }
}

function latticeOculus(o, f, u, y, level) {
  const n = [12, 20, 24, 40][level];
  const rim = Array.from({ length: n }, (_, i) => {
    const a = (i / n + 0.125) * Math.PI * 2,
      r = 1.055 + 0.15 * Math.cos(a * 8);
    return [u + r * Math.cos(a), y + r * Math.sin(a)];
  });
  fan(
    o,
    'glass',
    rim.map(([u, y]) => f.P(u, y, 0.234)),
    glass,
  );
  if (level === 0) return;
  beamPath(
    o,
    'carving',
    rim.map(([u, y]) => f.P(u, y, 0.267)),
    0.127,
    0.116,
    cream,
    true,
  );
  if (level >= 2) {
    for (const direction of [-1, 1])
      for (const offset of [-0.65, -0.33, 0, 0.33, 0.65]) {
        const dx = Math.sqrt(0.92 - offset * offset) * 0.7071,
          v = offset * 0.7071;
        beam(
          o,
          'bronze',
          f.P(u + v - dx, y + direction * (v + dx), 0.268),
          f.P(u + v + dx, y + direction * (v - dx), 0.268),
          0.037,
          0.036,
          bronze,
        );
      }
  }
}

function facade(o, level) {
  const f = front,
    u = mainSpan;
  shell(o, 'carving', f, 0, f.length, 0.23, 15.43, -0.36, 0.055, gold);
  shell(o, 'clay', f, 0.08, f.length - 0.08, 0.22, 1.44, -0.05, 0.205, terra);
  for (const [y, h, depth] of [
    [1.48, 0.283, 0.251],
    [2.08, 0.173, 0.283],
    [6.19, 0.285, 0.274],
    [7.07, 0.206, 0.269],
    [11.67, 0.213, 0.262],
    [12.12, 0.17, 0.25],
    [14.75, 0.165, 0.274],
  ]) {
    if (level === 0 && y !== 1.48 && y !== 6.19 && y !== 11.67) continue;
    const segments =
      y === 11.67 || y === 12.12
        ? [
            [-0.099, u - 2.31],
            [u + 2.31, f.length + 0.07],
          ]
        : [[-0.099, f.length + 0.07]];
    for (const [a, b] of segments) {
      if (level === 0) facePanel(o, 'clay', f, a, b, y, y + h, depth, terra);
      else shell(o, 'clay', f, a, b, y, y + h, -0.1, depth, terra);
    }
  }
  const profile = level === 0 ? crest.filter((_, i) => i % 2 === 0) : crest;
  for (let i = 1; i < profile.length; i++) {
    const [a, y] = profile[i - 1],
      [b, t] = profile[i];
    quad4(
      o,
      'carving',
      f.P(a, 15.17, 0.057),
      f.P(b, 15.17, 0.057),
      f.P(b, t, 0.057),
      f.P(a, y, 0.057),
      gold,
    );
    if (level >= 1)
      quad4(
        o,
        'plaster',
        f.P(b, 15.17, -0.288),
        f.P(a, 15.17, -0.288),
        f.P(a, y, -0.288),
        f.P(b, t, -0.288),
        cream,
      );
    quad4(
      o,
      'carving',
      f.P(b, t, 0.057),
      f.P(a, y, 0.057),
      f.P(a, y, -0.288),
      f.P(b, t, -0.288),
      gold,
    );
  }
  beamPath(
    o,
    'clay',
    profile.map(([x, y]) => f.P(x, y, 0.127)),
    0.248,
    0.302,
    terra,
  );
  if (level >= 2)
    beamPath(
      o,
      'carving',
      crest.map(([x, y]) => f.P(x, y - 0.189, 0.157)),
      0.082,
      0.153,
      mutedGold,
    );
  // Relief shells over the inner entry and scalloped eye window.
  fanshell(o, f, u, 4.02, 2.05, level, 1.31);
  fanshell(o, f, u, 10.77, 2.09, level, 1.08);
  latticeOculus(o, f, u, 10.62, level);
  const yClock = 15.87;
  shell(o, 'clay', f, u - 1.21, u + 1.21, 14.57, 14.86, 0.07, 0.31, terra);
  if (level >= 1) {
    const arch = roundArch(1.02, level === 3 ? 15 : 8);
    const shape = [
      f.P(u - 1.02, 14.83, 0.187),
      f.P(u + 1.02, 14.83, 0.187),
      ...arch.toReversed().map(([x, y]) => f.P(u + x, 16.015 + y, 0.187)),
    ];
    fan(o, 'plaster', shape, chalk);
    if (level >= 2)
      beamPath(
        o,
        'clay',
        [
          f.P(u - 1.02, 14.84, 0.205),
          ...arch.map(([x, y]) => f.P(u + x, 16.015 + y, 0.205)),
          f.P(u + 1.02, 14.84, 0.205),
        ],
        0.139,
        0.162,
        terra,
      );
  }
  ring(o, f, u, yClock, 0.633, 'plaster', chalk, level, 0.196);
  if (level >= 1) {
    const ticks = 12;
    for (let i = 0; i < ticks; i++) {
      const a = (i * Math.PI * 2) / ticks;
      const ray = (r) => f.P(u + r * Math.cos(a), yClock + r * Math.sin(a), 0.249);
      beam(o, 'glass', ray(0.48), ray(0.557), 0.029, 0.029, black);
    }
    for (const [x, z] of [
      [0.084, 0.439],
      [-0.31, 0.079],
    ])
      beam(o, 'glass', f.P(u, yClock, 0.26), f.P(u + x, yClock + z, 0.26), 0.048, 0.041, black);
  }
  for (const x of [1.06, 3.46, 8.69, 11.08]) {
    decorativeColumn(o, f, x, 2.22, 3.71, level);
    decorativeColumn(o, f, x, 7.27, 3.86, level);
    if (level >= 1) decorativeColumn(o, f, x, 12.47, 2.09, level === 1 ? 0 : level);
  }
  for (const index of [2.21, 9.95]) {
    figure(o, f, index, 3.35, level);
    if (level >= 1) figure(o, f, index, 8.45, level);
  }
  if (level >= 1) {
    const cross = [
      [u - 0.69, 7.73],
      [u + 0.66, 8.35],
      [u + 0.15, 8.02],
      [u + 0.03, 8.74],
    ];
    beamPath(
      o,
      'carving',
      cross.map(([x, y]) => f.P(x, y, 0.18)),
      0.112,
      0.156,
      gold,
    );
  }
  vines(o, f, level);
}

function entryDoor(o, level) {
  const f = front,
    u = mainSpan,
    r = 1.29;
  const from = 0.57,
    spring = 3.76,
    arched = roundArch(r, [5, 8, 14, 20][level]);
  const profile = [
    f.P(u - r, from, 0.182),
    f.P(u + r, from, 0.182),
    ...arched.toReversed().map(([x, y]) => f.P(u + x, spring + y, 0.182)),
  ];
  fan(o, 'wood', profile, wood);
  if (level >= 1) {
    const outline = [
      f.P(u - r, from, 0.213),
      ...arched.map(([x, y]) => f.P(u + x, spring + y, 0.218)),
      f.P(u + r, from, 0.213),
    ];
    beamPath(o, 'stone', outline, 0.211, 0.209, pavement);
  }
  if (level >= 2) {
    shell(o, 'wood', f, u - 0.026, u + 0.026, from + 0.03, spring + 1.115, 0.183, 0.238, darkRed);
    for (const s of [-1, 1])
      for (const y of [1.13, 1.97, 2.81, 3.64]) {
        const x = u + s * 0.6;
        shell(o, 'wood', f, x - 0.45, x + 0.45, y, y + 0.47, 0.181, 0.225, darkRed);
      }
  }
  for (let i = 0; i < 4; i++) {
    const pad = 2.83 - 0.2 * i;
    shell(
      o,
      'stone',
      f,
      u - pad,
      u + pad,
      0.087 + i * 0.104,
      0.199 + i * 0.103,
      -0.26,
      1.55 - i * 0.355,
      pavement,
    );
  }
}

function frameCross(o, point, y, w, h) {
  const [x, z] = point;
  beam(o, 'bronze', P(x, y, z), P(x, y + h, z), 0.075, 0.065, black);
  beam(
    o,
    'bronze',
    P(x - w / 2, y + h * 0.72, z),
    P(x + w / 2, y + h * 0.72, z),
    0.071,
    0.066,
    black,
  );
}

function drumPortal(o, f, from, top, half, level) {
  const u = f.length / 2,
    spring = top - 0.62 - half;
  const low = level < 2,
    profile = roundArch(half, [2, 5, 10, 15][level]);
  if (low) {
    facePanel(o, 'plaster', f, 0, u - half, from, top, 0, cream);
    facePanel(o, 'plaster', f, u + half, f.length, from, top, 0, cream);
  } else {
    shell(o, 'plaster', f, 0, u - half, from, top, -0.29, 0, cream);
    shell(o, 'plaster', f, u + half, f.length, from, top, -0.29, 0, cream);
  }
  for (let i = 1; i < profile.length; i++) {
    const [x, y] = profile[i - 1],
      [z, v] = profile[i];
    const a = f.P(u + x, spring + y),
      b = f.P(u + z, spring + v);
    quad4(o, 'plaster', a, b, f.P(u + z, top), f.P(u + x, top), cream);
    if (!low)
      quad4(
        o,
        'carving',
        b,
        a,
        f.P(u + x, spring + y, -0.29),
        f.P(u + z, spring + v, -0.29),
        mutedGold,
      );
  }
  if (!low) {
    const path = [
      f.P(u - half, from, 0.073),
      ...profile.map(([x, y]) => f.P(u + x, spring + y, 0.073)),
      f.P(u + half, from, 0.073),
    ];
    beamPath(o, 'clay', path, 0.136, 0.132, terra);
    for (const x of [0.18, f.length - 0.18])
      decorativeColumn(o, f, x, from, top - from - 0.12, level === 2 ? 1 : level);
  } else if (level === 1) {
    for (const x of [u - half - 0.063, u + half + 0.064])
      facePanel(o, 'clay', f, x - 0.047, x + 0.047, from, spring, 0.038, terra);
    for (let i = 1; i < profile.length; i++) {
      const [x, y] = profile[i - 1],
        [z, v] = profile[i];
      quad4(
        o,
        'clay',
        f.P(u + x, spring + y, 0.036),
        f.P(u + z, spring + v, 0.036),
        f.P(u + z * 1.16, spring + v * 1.16, 0.036),
        f.P(u + x * 1.16, spring + y * 1.16, 0.036),
        terra,
      );
    }
  }
}

function drum(o, p, r, from, top, stage, level) {
  const [x, z] = p,
    sides = 8;
  const points = Array.from({ length: sides }, (_, i) => {
    const a = Math.PI / 8 + (i / sides) * Math.PI * 2;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  }).reverse();
  for (const [i, a] of points.entries()) {
    const f = face(a, points[(i + 1) % sides]);
    drumPortal(o, f, from, top, stage === 0 ? 0.47 : 0.407, level);
    if (level >= 1 && i % 2 === 0)
      facePanel(o, 'carving', f, 0.126, f.length - 0.126, from - 0.004, top, -0.242, mutedGold);
  }
  const ring = (low) => [
    [low, r, r],
    [low + 0.125, r + 0.11, r + 0.11],
    [low + 0.31, r + 0.24, r + 0.24],
    [low + 0.45, r + 0.18, r + 0.18],
  ];
  const options = { rotation: Math.PI / 8 };
  const edge = [
    [from - 0.23, r + 0.14, r + 0.14],
    [from - 0.05, r + 0.2, r + 0.2],
    [from + 0.09, r, r],
  ];
  turn(o, 'clay', p, level === 0 ? [edge[0], edge[2]] : edge, sides, terra, options);
  turn(
    o,
    'clay',
    p,
    level === 0 ? [ring(top - 0.08)[0], ring(top - 0.08)[3]] : ring(top - 0.08),
    sides,
    darkRed,
    options,
  );
}

function campanile(o, level) {
  const [x, z] = bellCenter;
  box(o, 'plaster', [4.023, 8.795, entryZ, -13.68], -0.23, 13.15, pink);
  box(o, 'clay', [3.84, 8.96, entryZ - 0.14, -13.54], 12.83, 13.25, terra);
  const f = face([8.79, entryZ], [4.026, entryZ]);
  ring(o, f, f.length * 0.48, 3.11, 0.49, 'glass', glass, level, 0.014);
  if (level >= 1) {
    for (const side of [0, 1])
      for (let i = 0; i < (level === 3 ? 28 : 14); i++) {
        const step = level === 3 ? 0.42 : 0.83,
          y = 0.49 + i * step;
        const u = side === 0 ? 0.18 : f.length - 0.175;
        facePanel(o, 'clay', f, u - 0.21, u + 0.21, y, y + step * 0.51, 0.02, terra);
      }
  }
  drum(o, bellCenter, 2.39, 13.26, 18.46, 0, level);
  drum(o, bellCenter, 1.87, 18.91, 23.71, 1, level);
  const c =
    level === 0
      ? [
          [24.04, 1.8, 1.8],
          [28.95, 0.11, 0.11],
        ]
      : [
          [24.04, 1.8, 1.8],
          [24.3, 1.82, 1.82],
          [28.87, 0.22, 0.22],
          [29.14, 0.11, 0.11],
        ];
  turn(o, 'plaster', bellCenter, c, 8, cream, { rotation: Math.PI / 8 });
  for (const [y, r] of [
    [15.01, 0.62],
    [20.48, 0.46],
  ]) {
    const profile = [
      [y, r, r],
      [y + 0.18, r * 0.95, r * 0.95],
      [y + 0.61, r * 0.56, r * 0.56],
      [y + 1.0, r * 0.29, r * 0.29],
    ];
    turn(
      o,
      'bronze',
      bellCenter,
      level === 0 ? [profile[0], profile[3]] : profile,
      level === 0 ? 5 : level === 1 ? 9 : 16,
      bronze,
      {
        capBottom: true,
      },
    );
  }
  if (level >= 1) {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 8 + (i / n) * Math.PI * 2,
        at = (dx, y) => P(x + dx * Math.cos(a), y, z + dx * Math.sin(a));
      beam(o, 'clay', at(1.79, 24.29), at(0.194, 28.91), 0.113, 0.118, terra);
      const p = [x + 2.03 * Math.cos(a), z + 2.03 * Math.sin(a)];
      turn(
        o,
        'clay',
        p,
        [
          [23.83, 0.14, 0.14],
          [24.35, 0.09, 0.09],
          [24.52, 0, 0],
        ],
        level === 3 ? 9 : 5,
        terra,
      );
    }
  }
  frameCross(o, bellCenter, 28.99, 1.26, 1.39);
}

function body(o, level) {
  poly(o, 'stone', site.ring, -2.0, 0.48, pavement);
  box(o, 'stone', nave, 0.38, 11.21, earth);
  box(o, 'plaster', transept, 0.38, 10.68, cream);
  box(o, 'plaster', [-14.31, -8.127, 6.42, 18.98], 0.4, 8.68, cream);
  box(o, 'clay', [-14.37, -8.092, 6.41, 19.01], 8.49, 8.75, terra);
  gableRoof(o, 'stone', Q(-2.055, baseWall + 0.03), Q(-2.055, 8.82), 12.13, 11.21, 12.85, earth, {
    overhang: 0.11,
    endSlot: 'stone',
    endColor: earth,
    ends: [false, true],
  });
  if (level >= 2) {
    for (const f of [face([left, baseWall], [left, 6.41]), face([right, 8.31], [right, -13.63])]) {
      shell(o, 'plaster', f, 0, f.length, 10.87, 11.21, -0.034, 0.174, cream);
      for (const u of [0.18, 0.81]) {
        const x = f.length * u;
        opening(o, f, x, 5.73, 1.02, 2.82, {
          head: 'round',
          glassSlot: 'glass',
          frameSlot: 'plaster',
          glass,
          frame: cream,
          frameWidth: 0.104,
          d: 0.057,
          frameDepth: 0.124,
        });
      }
    }
    const rear = face([-14.308, 19.394], [9.321, 19.394]);
    shell(o, 'clay', rear, 0, rear.length, 10.37, 10.68, -0.064, 0.105, terra);
    for (const u of [3.25, 18.29]) {
      opening(o, rear, u, 4.98, 1.16, 2.62, {
        head: 'round',
        glassSlot: 'glass',
        frameSlot: 'clay',
        glass,
        frame: terra,
        frameWidth: 0.119,
        d: 0.041,
        frameDepth: 0.15,
      });
    }
  }
  const [x, z] = domeCenter,
    r = 4.23;
  const options = { rotation: Math.PI / 8 };
  turn(
    o,
    'clay',
    domeCenter,
    [
      [10.65, r, r],
      [11.04, r + 0.12, r + 0.12],
      [11.3, r + 0.05, r + 0.05],
    ],
    8,
    terra,
    options,
  );
  turn(
    o,
    'plaster',
    domeCenter,
    [
      [11.3, r, r],
      [14.08, r, r],
    ],
    8,
    cream,
    options,
  );
  turn(
    o,
    'clay',
    domeCenter,
    [
      [14.06, r + 0.07, r + 0.07],
      [14.25, r + 0.16, r + 0.16],
      [14.48, r - 0.11, r - 0.11],
    ],
    8,
    terra,
    options,
  );
  turn(
    o,
    'plaster',
    domeCenter,
    level === 0
      ? [
          [14.46, r, r],
          [17.38, 2.23, 2.23],
          [18.28, 0.84, 0.84],
        ]
      : [
          [14.46, r, r],
          [15.31, 4.03, 4.03],
          [16.4, 3.43, 3.43],
          [17.37, 2.56, 2.56],
          [18.12, 1.48, 1.48],
          [18.27, 0.74, 0.74],
        ],
    level === 0 ? 8 : level === 1 ? 16 : 32,
    chalk,
    options,
  );
  turn(
    o,
    'clay',
    domeCenter,
    [
      [18.19, 0.79, 0.79],
      [19.45, 0.72, 0.72],
      [19.72, 0.89, 0.89],
      [20.06, 0.41, 0.41],
    ],
    level >= 2 ? 12 : 8,
    terra,
    options,
  );
  frameCross(o, domeCenter, 19.95, 1.07, 1.31);
  if (level >= 1) {
    const ring = Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      return [x + r * Math.cos(a), z + r * Math.sin(a)];
    }).reverse();
    for (const [i, p] of ring.entries()) {
      const f = face(p, ring[(i + 1) % 8]),
        u = f.length / 2;
      opening(o, f, u, 11.65, 0.79, 1.99, {
        head: 'round',
        glassSlot: 'glass',
        frameSlot: 'clay',
        glass,
        frame: terra,
        frameWidth: level >= 2 ? 0.09 : 0,
        d: 0.031,
        frameDepth: 0.13,
      });
    }
  }
}

function build(o, level) {
  body(o, level);
  campanile(o, level);
  facade(o, level);
  entryDoor(o, level);
  frameCross(o, [-2.055, entryZ - 0.11], 18.39, 0.95, 1.34);
}

export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
