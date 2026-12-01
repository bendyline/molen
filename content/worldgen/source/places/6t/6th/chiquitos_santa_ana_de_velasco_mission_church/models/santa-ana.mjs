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
const [lime, stone, beige, paint, gold, pale, pane, oak, timber, terracotta, terracottaDark, iron] =
  [
    'd8b67a',
    '9a896a',
    'c4ac85',
    '926b42',
    'ba8e52',
    'e9d3a1',
    '42433b',
    '644b36',
    '736c5c',
    'a27352',
    '986a49',
    '51544b',
  ].map(rgb);
const { east, south } = site.axes;
const { frontZ, rearZ, halfWidth, wing } = site;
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

const roofW = halfWidth,
  bodyW = 9.1,
  porch = frontZ - 5.08,
  eave = 3.76,
  high = 10.55,
  floor = 0.78;
const slope = (x) => high - ((high - eave) * Math.abs(x)) / roofW;
const front = edge([-9.08, porch], [9.08, porch]);
const c = front.length / 2;
const hoop = (o, slot, f, p, w, d, c) =>
  beamPath(
    o,
    slot,
    p.map(([x, y]) => f.P(x, y, d)),
    w,
    w * 0.71,
    c,
  );
const line = (o, slot, a, b, w, d, c) => beam(o, slot, P(...a), P(...b), w, d, c);
const turn = (o, slot, p, profile, n, c) =>
  lathe(
    o,
    slot,
    Q(p),
    profile.map(([y, r]) => [y, r, r]),
    n,
    c,
    {},
  );
const wood = 'door';
const scroll = (u, y, r, s = 1, n = 11) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * 2 * Math.PI * 1.28,
      a = r * (1 - (0.94 * i) / n);
    return [u + s * a * Math.cos(t), y + a * Math.sin(t)];
  });

function body(o, level) {
  slab(o, 'stone', -bodyW - 0.32, bodyW + 0.32, rearZ + 0.92, porch + 0.17, -4.22, floor, stone);
  slab(o, 'stone', -roofW + 0.47, roofW - 0.46, porch - 0.37, frontZ + 0.09, 0.02, floor, beige);
  for (const [i, [h, z]] of [
    [0.18, frontZ + 0.35],
    [0.35, frontZ + 0.17],
  ].entries()) {
    slab(o, 'limestone', -10.91 + i * 0.28, 10.91 - i * 0.28, z - 0.81, z, 0.012, h, beige);
  }
  slab(o, 'plaster', -bodyW, bodyW, rearZ + 1.02, porch - 0.026, floor, slope(bodyW) - 0.039, lime);
  const back = edge([bodyW, rearZ + 0.985], [-bodyW, rearZ + 0.985]);
  const side = [
    edge([bodyW, porch], [bodyW, rearZ + 0.98]),
    edge([-bodyW, rearZ + 0.98], [-bodyW, porch]),
  ];
  face(o, 'plaster', back, 0, back.length, floor, slope(bodyW), 0, beige);
  const crest = (f, z, c) =>
    tri(o, 'plaster', f.P(0, slope(bodyW)), f.P(f.length, slope(bodyW)), P(0, high - 0.17, z), c);
  crest(back, rearZ + 0.985, beige);
  crest(front, porch, lime);
  for (const [i, f] of side.entries()) {
    if (level >= 1)
      strip(o, 'trim', f, 0.15, f.length - 0.15, floor - 0.15, floor + 0.08, 0.014, 0.051, paint);
    if (level >= 1) strip(o, 'trim', f, 0.15, f.length - 0.15, 3.86, 4.055, 0.016, 0.048, paint);
    const n = [0, 5, 7, 8][level];
    for (let j = 0; j < n; j++) {
      const u = (f.length * (j + 0.8)) / (n + 0.52),
        y = j % 3 === 0 ? floor + 0.035 : 2.11,
        w = j % 3 === 0 ? 1.41 : 1.22,
        h = j % 3 === 0 ? 3.05 : 1.62;
      opening(o, f, u, y, w, h, {
        head: 'flat',
        frameWidth: level >= 2 ? 0.16 : 0,
        frameSlot: 'trim',
        glassSlot: j % 3 === 0 ? wood : 'glass',
        frame: paint,
        glass: j % 3 === 0 ? oak : pane,
        d: 0.041,
        mullions: level >= 2 ? 2 : 0,
        transoms: level >= 2 ? 2 : 0,
      });
      if (level >= 2) {
        for (const s of [-1, 1]) {
          const x = u + s * (w * 0.78 + 0.1);
          hoop(
            o,
            'trim',
            f,
            [
              [x, y + 0.02],
              [x, y + h + 0.49],
              [u + s * 0.28, y + h + 0.49],
            ],
            0.055,
            0.078,
            gold,
          );
          if (level >= 2)
            hoop(o, 'trim', f, scroll(x, y + h + 0.45, 0.34, s, 8), 0.043, 0.082, paint);
        }
      }
    }
    const repeats = [0, 6, 9, 11][level];
    for (let j = 0; j < repeats; j++) {
      const x = (roofW - 1.21) * (i === 0 ? 1 : -1),
        z = porch - 3.02 - ((porch - rearZ - 6) * j) / (repeats - 1);
      turn(
        o,
        wood,
        [x, z],
        [
          [floor, 0.16],
          [floor + 0.13, 0.16],
          [slope(x) - 0.39, 0.114],
          [slope(x) - 0.21, 0.157],
        ],
        level >= 2 ? 6 : 4,
        timber,
      );
    }
  }
  if (level >= 1) {
    opening(o, back, back.length / 2, 2.0, 1.53, 2.42, {
      head: 'round',
      frameWidth: 0.108,
      frameSlot: 'trim',
      glassSlot: 'glass',
      frame: ochreColor,
      glass: pane,
      d: 0.069,
      mullions: level >= 2 ? 2 : 0,
    });
  }
}
const ochreColor = rgb('a9824a');
function roof(o, level) {
  const stations = level === 0 ? [rearZ, frontZ] : [rearZ, -19.5, -2.0, 15.4, porch, frontZ];
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1],
      b = stations[i],
      shade = i % 2 === 1 ? terracotta : terracottaDark;
    quad4(o, 'roof', P(-roofW, eave, a), P(-roofW, eave, b), P(0, high, b), P(0, high, a), shade);
    quad4(o, 'roof', P(0, high, a), P(0, high, b), P(roofW, eave, b), P(roofW, eave, a), shade);
    quad4(
      o,
      wood,
      P(-roofW, eave - 0.15, a),
      P(0, high - 0.15, a),
      P(0, high - 0.15, b),
      P(-roofW, eave - 0.15, b),
      oak,
    );
    quad4(
      o,
      wood,
      P(0, high - 0.15, a),
      P(roofW, eave - 0.15, a),
      P(roofW, eave - 0.15, b),
      P(0, high - 0.15, b),
      oak,
    );
  }
  for (const z of [rearZ, frontZ])
    for (const t of [-1, 1])
      line(o, wood, [0, high - 0.073, z], [roofW * t, eave - 0.08, z], 0.22, 0.41, timber);
  for (const t of [-1, 1])
    line(
      o,
      'roof',
      [roofW * t, eave - 0.035, rearZ],
      [roofW * t, eave - 0.035, frontZ],
      0.166,
      0.183,
      terracottaDark,
    );
  line(o, 'roof', [0, high + 0.02, rearZ], [0, high + 0.02, frontZ], 0.31, 0.2, terracottaDark);
  if (level >= 1) {
    const rafters = [frontZ - 0.12, frontZ - 2.1, frontZ - 4.19, porch + 0.19];
    for (const z of rafters) {
      line(
        o,
        wood,
        [-4.64, slope(4.64) - 0.44, z],
        [4.64, slope(4.64) - 0.44, z],
        0.26,
        0.31,
        timber,
      );
      line(o, wood, [-10.7, slope(10.7) - 0.36, z], [0, high - 0.31, z], 0.15, 0.225, timber);
      line(o, wood, [10.7, slope(10.7) - 0.36, z], [0, high - 0.31, z], 0.15, 0.225, timber);
      line(o, wood, [0, slope(4.64) - 0.43, z], [0, high - 0.37, z], 0.16, 0.14, timber);
    }
    if (level >= 2) {
      const count = level === 2 ? 12 : 22;
      for (let i = 0; i < count; i++) {
        const x = -roofW + (roofW * 2 * (i + 0.5)) / count,
          y = slope(x) - 0.193;
        line(
          o,
          wood,
          [x, y, porch],
          [x, y, frontZ - 0.068],
          0.104,
          0.125,
          i % 3 === 0 ? timber : oak,
        );
      }
    }
  }
  line(
    o,
    wood,
    [0, high - 0.025, frontZ - 0.042],
    [0, high + 1.18, frontZ - 0.03],
    0.13,
    0.15,
    iron,
  );
  line(
    o,
    wood,
    [-0.39, high + 0.84, frontZ - 0.04],
    [0.39, high + 0.84, frontZ - 0.04],
    0.119,
    0.131,
    iron,
  );
}

function column(o, x, level) {
  const z = frontZ - 1.33,
    h = slope(x) - 0.23;
  slab(o, 'stone', x - 0.275, x + 0.275, z - 0.275, z + 0.275, floor - 0.025, floor + 0.21, stone);
  const n = [4, 6, 12, 18][level],
    rows = [2, 4, 14, 28][level];
  const y0 = floor + 0.18,
    y1 = h - 0.34;
  const p = (i, j) => {
    const t = (i / n) * Math.PI * 2,
      u = j / rows,
      r = 0.256 - 0.049 * u + (level >= 2 ? 0.032 * Math.cos(6 * t - u * 11.6) : 0);
    return P(x + r * Math.cos(t), y0 + (y1 - y0) * u, z + r * Math.sin(t));
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++)
      quad4(o, wood, p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), timber);
  if (level >= 1) {
    for (const y of [y0, y1])
      turn(
        o,
        wood,
        [x, z],
        [
          [y, 0.284],
          [y + 0.108, 0.278],
          [y + 0.188, 0.234],
        ],
        n,
        timber,
      );
    for (const s of [-1, 1]) {
      const zz = z - 0.17,
        xx = x + s * 1.95;
      line(o, wood, [x, h - 1.71, zz], [xx, slope(xx) - 0.39, zz], 0.177, 0.216, oak);
    }
  }
}

const cream = rgb('e1c88f'),
  red = rgb('8e553a'),
  golden = rgb('bd9762'),
  faded = rgb('b9aa8c'),
  grayWood = rgb('a5a396');
const frame = 'limestone';
function door(o, u, y, w, h, level) {
  opening(o, front, u, y, w, h, {
    head: 'flat',
    frameWidth: 0.13,
    frameSlot: wood,
    glassSlot: wood,
    frame: oak,
    glass: faded,
    d: 0.073,
  });
  const half = w / 2;
  strip(
    o,
    wood,
    front,
    u - half - 0.13,
    u + half + 0.14,
    y + h - 0.013,
    y + h + 0.168,
    0.066,
    0.086,
    red,
  );
  if (level >= 1) {
    const n = level === 1 ? 3 : 6;
    for (let i = 1; i < n; i++) {
      const x = u - half + (w * i) / n;
      face(o, wood, front, x - 0.024, x + 0.026, y + 0.089, y + h - 0.14, 0.085, timber);
    }
    for (const a of [0.36, 0.68])
      strip(
        o,
        wood,
        front,
        u - half + 0.12,
        u + half - 0.11,
        y + h * a,
        y + h * a + 0.058,
        0.079,
        0.024,
        oak,
      );
  }
  if (level >= 2)
    for (const x of [-0.17, 0.17])
      strip(
        o,
        'metal',
        front,
        u + x - 0.034,
        u + x + 0.034,
        y + 0.93,
        y + 1.031,
        0.117,
        0.029,
        iron,
      );
}
function swirlPilaster(o, u, y0, y1, level) {
  if (level === 0) {
    strip(o, frame, front, u - 0.146, u + 0.146, y0, y1, 0.016, 0.098, cream);
    return;
  }
  const x = u - c,
    z = porch + 0.107,
    n = [4, 6, 9, 12][level],
    r = 0.206;
  turn(
    o,
    frame,
    [x, z],
    [
      [y0, 0.232],
      [y0 + 0.208, 0.219],
      [y1 - 0.17, 0.175],
      [y1, 0.198],
    ],
    n,
    cream,
  );
  turn(
    o,
    frame,
    [x, z],
    [
      [y1 - 0.03, 0.293],
      [y1 + 0.07, 0.296],
      [y1 + 0.14, 0.32],
      [y1 + 0.26, 0.266],
      [y1 + 0.32, 0.195],
    ],
    n,
    red,
  );
  if (level >= 2) {
    const N = level === 2 ? 31 : 49;
    const p = Array.from({ length: N + 1 }, (_, i) => {
      const t = i / N,
        u = t * 2 * Math.PI * 6.36,
        rr = r * (1 - 0.13 * t) + 0.025;
      return P(x + rr * Math.cos(u), y0 + 0.22 + (y1 - y0 - 0.41) * t, z + rr * Math.sin(u));
    });
    beamPath(o, 'trim', p, 0.034, 0.029, golden);
  }
}
function lowerFront(o, level) {
  const w = front.length,
    y = floor + 0.07;
  face(o, 'plaster', front, 0, w, floor, slope(bodyW), 0, lime);
  strip(o, 'trim', front, 0, w, floor - 0.09, floor + 0.261, 0.011, 0.054, red);
  door(o, c, y, 3.26, 3.96, level);
  for (const x of [-5.96, 5.96]) door(o, c + x, y, 1.72, 2.79, level);
  door(o, c, 5.28, 1.49, 1.89, level);
  for (const s of [-1, 1]) {
    swirlPilaster(o, c + s * 1.88, y + 0.16, y + 3.94, level);
    swirlPilaster(o, c + s * 4.69, y + 0.15, y + 2.76, level);
    swirlPilaster(o, c + s * 1.07, 5.34, 7.11, Math.min(level, 2));
    if (level >= 1) {
      const x = c + s * 3.09;
      for (const v of [y + 1.63, y + 3.49]) {
        strip(o, 'trim', front, x - 0.246, x + 0.246, v, v + 0.087, 0.017, 0.16, red);
        const p = [
          front.P(x - 0.16, v - 0.021, 0.147),
          front.P(x + 0.16, v - 0.021, 0.147),
          front.P(x, v - 0.219, 0.143),
        ];
        tri(o, frame, ...p.toReversed(), cream);
      }
    }
  }
  if (level >= 2) {
    const y = 7.84,
      x = c;
    strip(o, 'trim', front, x - 0.32, x + 0.32, y, y + 0.144, 0.018, 0.134, red);
    hoop(
      o,
      'trim',
      front,
      [
        [x - 0.23, 7.78],
        [x, 7.56],
        [x + 0.22, 7.78],
      ],
      0.051,
      0.126,
      golden,
    );
  }
}

function stairBalcony(o, level) {
  const nodes = [
    [-8.83, 3.67],
    [-5.51, 3.67],
    [-3.86, 5.16],
    [3.86, 5.16],
    [5.51, 3.67],
    [8.83, 3.67],
  ];
  const z = porch + 1.23;
  for (let i = 1; i < nodes.length; i++) {
    const [a, y] = nodes[i - 1],
      [b, h] = nodes[i],
      incline = Math.abs(y - h) > 0.01;
    const depth = 1.16;
    if (level >= 2 && incline) {
      const n = level === 2 ? 6 : 9;
      for (let j = 0; j < n; j++) {
        const x = a + ((b - a) * j) / n,
          p = a + ((b - a) * (j + 1)) / n,
          k = y + ((h - y) * (j + 0.5)) / n;
        slab(o, wood, x, p, z - depth, z, k - 0.188, k, oak);
      }
    } else {
      quad4(o, wood, P(a, y, z - depth), P(a, y, z), P(b, h, z), P(b, h, z - depth), timber);
      quad4(o, wood, P(a, y - 0.176, z), P(b, h - 0.176, z), P(b, h, z), P(a, y, z), oak);
    }
    for (const [dy, sz] of [
      [0.14, 0.062],
      [0.92, 0.093],
    ])
      line(o, wood, [a, y + dy, z - 0.037], [b, h + dy, z - 0.037], sz, sz, oak);
    const n =
      level === 0
        ? 1
        : Math.max(2, Math.round((b - a) / (level === 1 ? 1.15 : level === 2 ? 0.46 : 0.32)));
    for (let j = 0; j <= n; j++) {
      const m = j / n,
        x = a + (b - a) * m,
        v = y + (h - y) * m;
      if (j === 0 && i > 1) continue;
      if (level < 2)
        line(
          o,
          wood,
          [x, v + 0.136, z - 0.045],
          [x, v + 0.89, z - 0.045],
          j === 0 ? 0.08 : 0.052,
          0.057,
          oak,
        );
      else
        turn(
          o,
          wood,
          [x, z - 0.044],
          [
            [v + 0.138, 0.047],
            [v + 0.26, 0.038],
            [v + 0.52, 0.047],
            [v + 0.59, 0.031],
            [v + 0.892, 0.039],
          ],
          4,
          timber,
        );
    }
  }
  if (level >= 1) {
    for (const x of [-8.75, -5.6, -3.83, -0.15, 3.83, 5.63, 8.75]) {
      const h = Math.abs(x) < 4.0 ? 5.11 : 3.64;
      const u = x + c;
      strip(o, wood, front, u - 0.115, u + 0.115, h - 0.233, h - 0.048, 0.013, 0.164, oak);
    }
  }
}
function porchRail(o, level) {
  const z = frontZ - 0.62,
    y = floor;
  for (const [a, b, gate] of [
    [-10.65, -2.08, false],
    [-2.08, 2.08, true],
    [2.08, 10.66, false],
  ]) {
    line(o, wood, [a, y + 0.101, z], [b, y + 0.101, z], 0.064, 0.085, grayWood);
    line(o, wood, [a, y + 0.8, z], [b, y + 0.8, z], 0.07, 0.095, grayWood);
    const n = [2, 5, 13, 20][level];
    for (let j = 0; j <= n; j++) {
      const x = a + ((b - a) * j) / n;
      line(o, wood, [x, y + 0.085, z], [x, y + 0.813, z], 0.051, 0.066, grayWood);
    }
    if (gate && level >= 1) {
      line(o, wood, [0, y + 0.81, z], [a, y + 0.1, z], 0.058, 0.049, grayWood);
      line(o, wood, [0, y + 0.81, z], [b, y + 0.1, z], 0.058, 0.049, grayWood);
    }
  }
}
function wingRoof(o, level) {
  const lowZ = Math.min(...wing.map((p) => p[1])),
    highZ = Math.max(...wing.map((p) => p[1]));
  const L = 10.55,
    R = Math.max(...wing.map((p) => p[0])),
    z = (lowZ + highZ) / 2,
    over = 0.61;
  slab(o, 'stone', L, R, lowZ, highZ, -3.86, 0.37, stone);
  slab(o, 'plaster', L, R - 0.22, lowZ + 0.38, highZ - 0.39, 0.37, 3.71, beige);
  quad4(
    o,
    'roof',
    P(L, 5.72, z),
    P(L, 3.77, highZ + over),
    P(R, 3.77, highZ + over),
    P(R, 5.72, z),
    terracottaDark,
  );
  quad4(
    o,
    'roof',
    P(L, 3.77, lowZ - over),
    P(L, 5.72, z),
    P(R, 5.72, z),
    P(R, 3.77, lowZ - over),
    terracotta,
  );
  const f = edge([R - 0.22, highZ - 0.39], [R - 0.22, lowZ + 0.38]);
  tri(o, 'plaster', f.P(0, 3.68), f.P(f.length, 3.68), P(R - 0.22, 5.57, z), beige);
  line(o, 'roof', [L, 5.74, z], [R, 5.74, z], 0.199, 0.183, terracottaDark);
  if (level >= 1) {
    const f = edge([L, highZ - 0.357], [R - 0.22, highZ - 0.357]);
    for (const u of [5.1, 13.4, 21.3, 27.64]) {
      opening(o, f, u, 0.43, 1.38, 2.27, {
        head: 'flat',
        frameWidth: level >= 2 ? 0.092 : 0,
        frameSlot: wood,
        glassSlot: wood,
        frame: timber,
        glass: oak,
        d: 0.062,
      });
    }
  }
}
function portico(o, level) {
  for (const x of [-8.82, -4.12, 4.12, 8.82]) column(o, x, level);
  lowerFront(o, level);
  stairBalcony(o, level);
  porchRail(o, level);
}
export function buildLevel(o, level) {
  body(o, level);
  roof(o, level);
  portico(o, level);
  wingRoof(o, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
