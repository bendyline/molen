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
    name: 'Shaded theatre openings',
    roughness: 0.77,
  },
};
const [limed, warm, roseLight, iron, pane] = ['e6e0cf', 'aa9276', 'e0d4bc', '3d3a35', '342d26'].map(
  rgb,
);
const { east, south } = site.axes;
const { frontZ, rearZ, left, right, aligned } = site;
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
  face(o, 'plaster', f, 0, left, base, top, 0, tint);
  face(o, 'plaster', f, right, f.length, base, top, 0, tint);
  const curve = roundArch(half, [2, 4, 7, 11][level]);
  for (let i = 1; i < curve.length; i++) {
    const [a, y] = curve[i - 1],
      [b, h] = curve[i];
    quad4(
      o,
      'plaster',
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

const cream = rgb('e5d0b0'),
  shadow = rgb('c0a68a'),
  peach = rgb('d5b792'),
  base = rgb('b5a58f');
const line = rgb('9a8063'),
  red = rgb('995f4a'),
  oak = rgb('644837');
const W = right - left,
  eaves = 7.78,
  back = frontZ - 4.0;
const rearLeft = aligned[0][0],
  rearRight = aligned[3][0];
const faceFront = edge([left, frontZ], [right, frontZ]);
const faceBack = edge([left + 0.055, back], [right - 0.055, back]);
const bayWidths = [6, 2.06, 4.9, 2.06, 6].map((v) => (W * v) / 21.02);
const ends = bayWidths.reduce((a, n) => [...a, a.at(-1) + n], [0]);
const pierCenters = [
  0.63,
  ends[1] - 0.27,
  ends[1] + 0.26,
  ends[2] - 0.21,
  ends[2] + 0.27,
  ends[3] - 0.28,
  ends[3] + 0.21,
  ends[4] - 0.26,
  ends[4] + 0.27,
  W - 0.63,
];
const trim = (o, slot, f, p, width, d, c) =>
  beamPath(
    o,
    slot,
    p.map(([x, y]) => f.P(x, y, d)),
    width,
    width * 0.74,
    c,
  );
const turn = (o, slot, p, profile, n, color) =>
  lathe(
    o,
    slot,
    Q(p),
    profile.map(([y, r]) => [y, r, r]),
    n,
    color,
    {},
  );

function laminatedRoof(o, level) {
  const front = back + 0.005,
    roofY = 9.1;
  const rearA = aligned[0][1],
    rearB = aligned[3][1];
  const corners = [
    [rearLeft, rearA],
    [rearRight, rearB],
    [right, back],
    [left, back],
  ];
  poly(o, 'plaster', corners, 0.05, eaves, peach);
  const panels = [
    [
      [left, eaves, front],
      [0, roofY, front - 2.6],
      [0, roofY, rearZ + 1.95],
      [rearLeft, eaves, rearA],
    ],
    [
      [rearRight, eaves, rearB],
      [0, roofY, rearZ + 1.95],
      [0, roofY, front - 2.6],
      [right, eaves, front],
    ],
  ];
  for (const q of panels) quad4(o, 'roof', ...q.map((a) => P(...a)), red);
  tri(
    o,
    'roof',
    P(rearRight, eaves, rearB),
    P(rearLeft, eaves, rearA),
    P(0, roofY, rearZ + 1.95),
    red,
  );
  tri(o, 'roof', P(left, eaves, front), P(right, eaves, front), P(0, roofY, front - 2.6), red);
  slab(o, 'limestone', left + 0.07, right - 0.07, back + 0.02, frontZ, 7.37, 7.52, base);
  const edges = [
    [
      [rearRight, rearB],
      [rearLeft, rearA],
    ],
    [
      [right, back],
      [rearRight, rearB],
    ],
    [
      [rearLeft, rearA],
      [left, back],
    ],
  ];
  for (const [i, [a, b]] of edges.entries()) {
    const f = edge(a, b);
    strip(o, 'stone', f, 0.08, f.length - 0.08, -0.29, 0.58, -0.034, 0.091, base);
    if (level === 0) continue;
    for (const [y, h, p] of [
      [0.56, 0.12, 0.071],
      [7.41, 0.14, 0.081],
      [7.75, 0.12, 0.118],
    ])
      strip(o, 'limestone', f, 0.1, f.length - 0.1, y, y + h, -0.021, p, cream);
    const count = i === 0 || level === 1 ? 3 : 7;
    for (let j = 0; j < count; j++) {
      const u = (f.length * (j + 0.65)) / (count + 0.29);
      if (i === 0 || j % 3 !== 2) {
        opening(o, f, u, 4.65, i === 0 ? 1.25 : 0.91, 1.97, {
          head: 'round',
          frameWidth: level === 1 ? 0 : 0.091,
          frameSlot: 'trim',
          glassSlot: 'glass',
          frame: limed,
          glass: pane,
          d: 0.047,
          mullions: level >= 2 ? 1 : 0,
        });
        if (level >= 2) strip(o, 'limestone', f, u - 0.59, u + 0.59, 4.57, 4.68, 0.022, 0.14, base);
      }
      if (level >= 2 && i > 0 && j % 3 !== 1)
        opening(o, f, u, 0.61, 1.12, 2.82, {
          head: 'flat',
          frameWidth: 0.092,
          frameSlot: 'trim',
          glassSlot: 'door',
          frame: cream,
          glass: oak,
          d: 0.04,
        });
    }
  }
}

function capital(o, x, level) {
  const u = left + x,
    z = frontZ - 0.025,
    n = [4, 5, 18, 24][level];
  slab(o, 'stone', u - 0.281, u + 0.281, z - 0.218, z + 0.232, -0.02, 0.54, base);
  const profile =
    level === 0
      ? [
          [0.54, 0.19],
          [6.83, 0.153],
        ]
      : level === 1
        ? [
            [0.5, 0.26],
            [0.81, 0.177],
            [6.52, 0.147],
            [6.83, 0.235],
          ]
        : [
            [0.48, 0.27],
            [0.55, 0.27],
            [0.66, 0.198],
            [0.81, 0.202],
            [0.91, 0.16],
            [6.51, 0.143],
            [6.6, 0.19],
            [6.74, 0.19],
            [6.82, 0.25],
          ];
  if (level < 2) turn(o, 'limestone', [u, z], profile, n, limed);
  if (level >= 1) slab(o, 'limestone', u - 0.26, u + 0.26, z - 0.214, z + 0.274, 6.8, 6.94, limed);
  if (level < 2) return;
  const fluted = [...profile.slice(0, 5), [1.03, 0.164], [6.39, 0.146], ...profile.slice(5)];
  const point = ([y, r], i) => {
    const a = (i * 2 * Math.PI) / n,
      d = r - ((y === 1.03 || y === 6.39) && i % 2 === 1 ? 0.013 : 0);
    return P(u + d * Math.cos(a), y, z + d * Math.sin(a));
  };
  for (let j = 1; j < fluted.length; j++) {
    for (let i = 0; i < n; i++) {
      quad4(
        o,
        'limestone',
        point(fluted[j - 1], i),
        point(fluted[j], i),
        point(fluted[j], i + 1),
        point(fluted[j - 1], i + 1),
        limed,
      );
    }
  }
}
function screen(o, level) {
  slab(o, 'stone', left, right, back, frontZ + 0.025, -0.38, 0.111, base);
  for (let i = 0; i < 3; i++) {
    slab(
      o,
      'limestone',
      left + 0.01,
      right - 0.01,
      frontZ - 1.13,
      frontZ + 0.035 - i * 0.272,
      0.16 * i,
      0.175 * (i + 1),
      cream,
    );
  }
  slab(o, 'limestone', left + 0.045, right - 0.045, back, frontZ - 0.83, 0.06, 0.5, base);
  for (let i = 0; i < 5; i++) {
    const a = ends[i],
      b = ends[i + 1],
      w = b - a,
      c = w * 0.5;
    const f = { length: w, P: (x, y, d) => faceFront.P(x + a, y, d) };
    const narrow = i % 2 === 1,
      half = narrow ? 0.68 : i === 2 ? 1.92 : 2.27;
    const spring = narrow ? 3.84 : i === 2 ? 3.91 : 4.01;
    const curve = arch(o, f, c, half, 0.47, spring, 6.99, level, cream, 0.39);
    if (level >= 1) archBorder(o, f, c, half, 0.47, spring, curve, level, 0.109, limed);
    if (level >= 2 && narrow) {
      opening(o, f, c, 5.46, 0.32, 0.48, {
        head: 'round',
        frameWidth: 0.04,
        frameSlot: 'trim',
        glassSlot: 'glass',
        frame: base,
        glass: pane,
        d: 0.013,
      });
    }
  }
  for (const x of pierCenters) capital(o, x, level);
  for (const [y, h, d] of [
    [6.93, 0.089, 0.28],
    [7.02, 0.14, 0.2],
    [7.16, 0.09, 0.31],
    [8.07, 0.143, 0.25],
    [8.21, 0.09, 0.34],
    [8.3, 0.119, 0.39],
  ]) {
    if (level === 0 && ![6.93, 8.3].includes(y)) continue;
    strip(o, 'limestone', faceFront, -0.027, W + 0.025, y, y + h, -0.24, d, line);
  }
  const apertures = [0.75, 1.91, 3.08, 4.25, W - 5.36, W - 4.2, W - 3.04, W - 1.87, W - 0.71];
  if (level === 0) {
    face(o, 'plaster', faceFront, 0, W, 7.23, 8.1, 0, cream);
    return;
  }
  const radius = 0.163,
    lo = 7.23,
    hi = 8.09,
    cY = 7.65,
    halfCell = 0.302,
    n = level === 1 ? 8 : 12;
  let end = 0;
  for (const at of apertures) {
    const a = at - halfCell,
      b = at + halfCell;
    face(o, 'plaster', faceFront, end, a, lo, hi, 0, cream);
    const outer = (t) => {
      const h = Math.cos(t),
        v = Math.sin(t),
        d = Math.min(
          halfCell / Math.max(0.001, Math.abs(h)),
          (hi - lo) / 2 / Math.max(0.001, Math.abs(v)),
        );
      return faceFront.P(at + d * h, cY + d * v, 0);
    };
    const angles = Array.from({ length: n }, (_, i) => (i * 2 * Math.PI) / n);
    const t = Math.atan2((hi - lo) / 2, halfCell);
    const all = angles.concat([t, Math.PI - t, Math.PI + t, 2 * Math.PI - t]).sort((a, b) => a - b);
    for (let i = 0; i < all.length; i++) {
      const a1 = all[i],
        a2 = all[(i + 1) % all.length];
      const f = (t, d, r = radius) => faceFront.P(at + r * Math.cos(t), cY + r * Math.sin(t), d);
      quad4(o, 'plaster', outer(a1), outer(a2), f(a2, 0), f(a1, 0), cream);
      quad4(o, 'limestone', f(a1, 0), f(a2, 0), f(a2, -0.38), f(a1, -0.38), base);
      if (level >= 2)
        quad4(
          o,
          'trim',
          f(a1, 0.018, 0.198),
          f(a2, 0.018, 0.198),
          f(a2, 0.029),
          f(a1, 0.029),
          limed,
        );
    }
    end = b;
  }
  face(o, 'plaster', faceFront, end, W, lo, hi, 0, cream);
  if (level >= 2) {
    const n = level === 2 ? 42 : 76;
    for (let i = 0; i < n; i++) {
      const u = (W * (i + 0.5)) / n;
      strip(o, 'limestone', faceFront, u - 0.036, u + 0.036, 8.095, 8.174, 0.012, 0.098, line);
    }
  }
}
const letters = {
  T: [
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0.5, 1],
      [0.5, 0],
    ],
    [
      [0.3, 0],
      [0.7, 0],
    ],
  ],
  E: [
    [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
    ],
    [
      [0, 0.53],
      [0.78, 0.53],
    ],
  ],
  A: [
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    [
      [0.22, 0.41],
      [0.79, 0.41],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.73, 1],
      [1, 0.82],
      [0.99, 0.64],
      [0.72, 0.51],
      [0, 0.51],
    ],
    [
      [0.54, 0.51],
      [1, 0],
    ],
  ],
  O: [
    [
      [0.24, 0],
      [0.75, 0],
      [1, 0.21],
      [1, 0.77],
      [0.75, 1],
      [0.24, 1],
      [0, 0.77],
      [0, 0.21],
      [0.24, 0],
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
  Z: [
    [
      [0, 1],
      [1, 1],
      [0, 0],
      [1, 0],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 0],
      [1, 1],
    ],
    [
      [0, 0.52],
      [1, 0.52],
    ],
  ],
  U: [
    [
      [0, 1],
      [0, 0.19],
      [0.23, 0],
      [0.77, 0],
      [1, 0.19],
      [1, 1],
    ],
  ],
  L: [
    [
      [0.12, 1],
      [0.12, 0],
      [1, 0],
    ],
  ],
  C: [
    [
      [1, 0.89],
      [0.68, 1],
      [0.25, 0.94],
      [0, 0.72],
      [0, 0.28],
      [0.25, 0.08],
      [0.72, 0],
      [1, 0.13],
    ],
  ],
  Y: [
    [
      [0, 1],
      [0.5, 0.47],
      [1, 1],
    ],
    [
      [0.5, 0.47],
      [0.5, 0],
    ],
  ],
};
function sign(o, level) {
  if (level < 2) return;
  const phrase = 'TEATRO NETZAHUALCOYOTL',
    h = 0.43,
    w = 0.366,
    step = 0.454;
  for (const [i, char] of Array.from(phrase).entries()) {
    const x = W / 2 + (i - (phrase.length - 1) / 2) * step - w / 2;
    for (const s of letters[char] ?? []) {
      trim(
        o,
        'trim',
        faceFront,
        s.map(([p, q]) => [x + p * w, 7.402 + q * h]),
        0.045,
        0.039,
        iron,
      );
    }
  }
}
function lantern(o, x, z, level) {
  if (level === 0) return;
  const n = level === 1 ? 4 : 8,
    r = 0.43,
    hanging = 4.99;
  beam(o, 'metal', P(x, hanging, z), P(x, 7.338, z), 0.034, 0.032, iron);
  turn(
    o,
    'metal',
    [x, z],
    [
      [hanging - 0.44, 0.03],
      [hanging - 0.4, 0.24],
      [hanging - 0.29, 0.32],
      [hanging - 0.12, 0.23],
      [hanging, 0.055],
    ],
    n,
    iron,
  );
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      dx = Math.cos(a),
      dz = Math.sin(a),
      ux = x + r * dx,
      uz = z + r * dz;
    beam(
      o,
      'metal',
      P(x + 0.18 * dx, hanging - 0.35, z + 0.18 * dz),
      P(ux, hanging - 0.16, uz),
      0.039,
      0.04,
      iron,
    );
    turn(
      o,
      'metal',
      [ux, uz],
      [
        [hanging - 0.2, 0.1],
        [hanging - 0.12, 0.085],
        [hanging - 0.07, 0.065],
        [hanging + 0.14, 0.069],
        [hanging + 0.18, 0.102],
      ],
      n,
      iron,
    );
    if (level >= 2)
      turn(
        o,
        'limestone',
        [ux, uz],
        [
          [hanging - 0.07, 0.073],
          [hanging + 0.14, 0.072],
        ],
        n,
        limed,
      );
  }
}
function gallery(o, level) {
  const u = faceBack.length / 2;
  opening(o, faceBack, u, 0.5, 2.5, 3.33, {
    head: 'flat',
    frameWidth: 0.137,
    frameSlot: 'trim',
    glassSlot: 'door',
    frame: shadow,
    glass: oak,
    d: 0.048,
    mullions: 2,
    transoms: 2,
  });
  opening(o, faceBack, u, 3.96, 1.62, 2.26, {
    head: 'round',
    frameWidth: 0.092,
    frameSlot: 'trim',
    glassSlot: 'glass',
    frame: cream,
    glass: pane,
    d: 0.049,
    mullions: level >= 2 ? 1 : 0,
  });
  for (const x of [1.89, 4.81, u - 1.77, u + 3.79, u + 6.1]) {
    if (level === 0 && x !== 4.81) continue;
    thinWindow(o, faceBack, x, x === u - 1.77 ? 3.53 : 5.3, 1.02, 1.45, level, base);
  }
  strip(o, 'limestone', faceBack, u - 1.53, u + 1.53, 3.76, 3.93, 0.041, 0.57, limed);
  strip(o, 'limestone', faceBack, u - 1.4, u + 1.4, 3.91, 3.98, 0.028, 0.68, base);
  if (level >= 1) {
    for (const x of [u - 1.34, u + 1.34])
      beam(o, 'metal', faceBack.P(x, 3.99, 0.63), faceBack.P(x, 4.69, 0.63), 0.041, 0.039, iron);
    for (let i = 0; i < 7; i++) {
      const x = u - 1.37 + i * 0.445;
      beam(o, 'metal', faceBack.P(x, 3.98, 0.63), faceBack.P(x, 4.67, 0.63), 0.021, 0.023, iron);
    }
    beam(
      o,
      'metal',
      faceBack.P(u - 1.37, 4.68, 0.63),
      faceBack.P(u + 1.38, 4.68, 0.63),
      0.045,
      0.044,
      iron,
    );
  }
  const z = back + 0.14,
    top = 2.52,
    run = 5.69,
    n = level === 0 ? 5 : 13;
  for (let i = 0; i < n; i++) {
    const a = left + 0.26 + (run * i) / n,
      b = left + 0.26 + (run * (i + 1)) / n;
    slab(o, 'limestone', a, b, z, z + 1.18, 0.5, 0.5 + top * (1 - i / n), base);
  }
  if (level >= 1) {
    const lineZ = z + 1.16;
    beam(
      o,
      'metal',
      P(left + 0.26, 3.77, lineZ),
      P(left + 0.26 + run, 1.36, lineZ),
      0.049,
      0.045,
      iron,
    );
    beam(
      o,
      'metal',
      P(left + 0.26, 3.23, lineZ),
      P(left + 0.26 + run, 0.83, lineZ),
      0.027,
      0.029,
      iron,
    );
    for (let i = 0; i < 15; i++) {
      const s = i / 14,
        x = left + 0.26 + s * run,
        y = top * (1 - s) + 0.557;
      beam(o, 'metal', P(x, y, lineZ), P(x, y + 0.66, lineZ), 0.026, 0.026, iron);
    }
  }
  lantern(o, 0, frontZ - 2.36, level);
  if (level >= 2) lantern(o, left + 3.16, frontZ - 2.45, level);
}
export function buildLevel(out, level) {
  laminatedRoof(out, level);
  screen(out, level);
  sign(out, level);
  gallery(out, level);
}
export const buildSkyline = outward((o) => buildLevel(o, 0));
export const buildDistrict = outward((o) => buildLevel(o, 1));
export const buildStreet = outward((o) => buildLevel(o, 2));
export const buildCloseup = outward((o) => buildLevel(o, 3));
export const buildMaster = buildCloseup;
