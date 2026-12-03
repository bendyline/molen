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
    'd5c29a',
    '9a896a',
    'c4ac85',
    '926b42',
    'ba8e52',
    'ddc9a0',
    '42433b',
    '644b36',
    '685a49',
    'a16c42',
    '9b6440',
    '51544b',
  ].map(rgb);
const { east, south } = site.axes;
const { frontZ, rearZ, halfWidth } = site;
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
  bodyW = 10.58,
  porch = frontZ - 5.74,
  eave = 4.03,
  high = 12.8,
  floor = 0.57;
const slope = (x) => high - ((high - eave) * Math.abs(x)) / roofW;
const front = edge([-10.54, porch], [10.54, porch]);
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
    slab(o, 'limestone', -12.9 + i * 0.28, 12.9 - i * 0.28, z - 0.81, z, 0.012, h, beige);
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
        [-5.39, slope(5.39) - 0.44, z],
        [5.39, slope(5.39) - 0.44, z],
        0.26,
        0.31,
        timber,
      );
      line(o, wood, [-12.0, slope(12) - 0.36, z], [0, high - 0.31, z], 0.15, 0.225, timber);
      line(o, wood, [12.0, slope(12) - 0.36, z], [0, high - 0.31, z], 0.15, 0.225, timber);
      line(o, wood, [0, slope(5.39) - 0.43, z], [0, high - 0.37, z], 0.16, 0.14, timber);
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

const pigment = rgb('aa6138'),
  deep = rgb('814a32'),
  chalk = rgb('e7d6b5'),
  teak = rgb('75533a');
function openings(o, level) {
  const baseY = floor + 0.053;
  for (const [x, w, h] of [
    [0, 3.65, 4.52],
    [-7.36, 1.66, 3.38],
    [7.35, 1.66, 3.38],
  ]) {
    const u = c + x,
      q = w * 0.5;
    const main = x === 0;
    const shape = main ? 'flat' : 'round';
    opening(o, front, u, baseY, w, h, {
      head: shape,
      frameWidth: level >= 2 ? 0.112 : 0.086,
      frameSlot: wood,
      glassSlot: wood,
      frame: teak,
      glass: pane,
      d: 0.084,
    });
    const spring = baseY + h - (main ? 0 : q);
    const contour = main
      ? [
          [u - q, baseY],
          [u - q, spring],
          [u + q, spring],
          [u + q, baseY],
        ]
      : [
          [u - q, baseY],
          ...roundArch(q, [3, 4, 8, 12][level]).map(([x, y]) => [u + x, spring + y]),
          [u + q, baseY],
        ];
    hoop(o, 'trim', front, contour, 0.23, 0.065, deep);
    if (level >= 1) {
      const m = main ? 0.128 : 0.087;
      hoop(
        o,
        'trim',
        front,
        contour.map(([x, y]) => [u + (x - u) * (1 + m), baseY + (y - baseY) * (1 + m * 0.55)]),
        0.107,
        0.069,
        chalk,
      );
    }
    if (level >= 2) {
      const n = main ? (level === 2 ? 4 : 6) : 3;
      for (let j = 0; j < n; j++) {
        const y = baseY + 0.14 + ((h - 0.6) * (j + 0.4)) / n,
          v = ((h - 0.61) / n) * 0.55;
        for (let i = 0; i < n; i++) {
          const a = u - q + ((i + 0.5) * w) / n,
            r = (w / n) * 0.36;
          face(o, wood, front, a - r, a + r, y - v, y + v, 0.109, j % 2 === 0 ? oak : teak);
          hoop(
            o,
            wood,
            front,
            [
              [a - r, y],
              [a, y + v],
              [a + r, y],
              [a, y - v],
              [a - r, y],
            ],
            0.025,
            0.116,
            pigment,
          );
        }
      }
    }
  }
}
function paintedWall(o, level) {
  const top = slope(bodyW),
    w = front.length;
  face(o, 'plaster', front, 0, w, floor, top, 0, chalk);
  face(o, 'trim', front, c - 3.58, c + 3.58, floor, 6.12, 0.037, pigment);
  for (const side of [-1, 1]) {
    const a = c + side * 7.36;
    face(o, 'trim', front, a - 2.14, a + 2.14, floor, 5.21, 0.041, pigment);
  }
  for (const [y, h] of [
    [0.81, 0.113],
    [1.09, 0.069],
    [5.24, 0.14],
    [5.45, 0.121],
    [5.79, 0.148],
    [6.16, 0.098],
  ]) {
    face(o, 'trim', front, 0.13, w - 0.13, y, y + h, 0.052, y === 5.79 ? chalk : pigment);
  }
  if (level >= 1) {
    for (const u of [1.43, 3.88, 6.88, 14.2, 17.2, 19.66]) {
      face(o, 'trim', front, u - 0.113, u + 0.113, 0.874, 5.56, 0.062, deep);
      strip(o, 'trim', front, u - 0.236, u + 0.236, 1.14, 5.02, 0.052, 0.08, chalk);
      for (const y of [1.06, 1.35, 4.88, 5.02, 5.21])
        strip(o, 'trim', front, u - 0.31, u + 0.31, y, y + 0.071, 0.065, 0.09, pigment);
    }
    for (const s of [-1, 1]) {
      const a = c + s * 2.36;
      const points = [
        [a, slope(2.4) - 0.38],
        [c + s * 4.61, slope(4.61) - 0.31],
        [c + s * 8.96, slope(8.96) - 0.23],
      ];
      hoop(o, 'trim', front, points, 0.101, 0.074, pigment);
    }
  }
  if (level >= 2) {
    for (const s of [-1, 1]) {
      for (const [x, y, r] of [
        [2.72, 6.72, 1.12],
        [4.25, 7.66, 0.88],
        [4.59, 8.59, 0.64],
        [7.0, 6.38, 0.51],
      ]) {
        const u = c + s * x;
        hoop(o, 'trim', front, scroll(u, y, r, s, level === 2 ? 10 : 18), 0.127, 0.081, pigment);
        hoop(
          o,
          'trim',
          front,
          scroll(u + 0.095 * s, y + 0.045, r * 0.78, s, level === 2 ? 8 : 16),
          0.074,
          0.086,
          chalk,
        );
      }
    }
    const n = level === 2 ? 19 : 35;
    for (let i = 0; i < n; i++) {
      const x = (w * (i + 0.5)) / n;
      hoop(
        o,
        'trim',
        front,
        [
          [x - 0.18, 5.54],
          [x, 5.69],
          [x + 0.18, 5.54],
          [x, 5.48],
          [x - 0.18, 5.54],
        ],
        0.045,
        0.071,
        deep,
      );
    }
  }
}
function roseWindow(o, level) {
  const w = 1.59,
    h = 1.15,
    y = 7.17,
    n = [8, 12, 21, 32][level],
    d = 0.088;
  const at = (angle, r = 1) => [c + r * w * Math.cos(angle), y + r * h * Math.sin(angle)];
  const z = (angle, r) => {
    const p = at(angle, r);
    return front.P(p[0], p[1], d);
  };
  const points = Array.from({ length: n }, (_, i) => z((i / n) * 2 * Math.PI, 1));
  fan(o, 'glass', points, pane);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    quad4(o, 'trim', z(a, 1), z(a, 1.31), z(b, 1.31), z(b, 1), deep);
    if (level >= 1) {
      hoop(
        o,
        'trim',
        front,
        [at(a, 1.33), at((a + b) / 2, 1.63), at(b, 1.33)],
        0.074,
        d + 0.017,
        i % 2 === 1 ? pigment : deep,
      );
    }
    if (level >= 2 && i % 2 === 0) {
      hoop(o, wood, front, [at((a + b) / 2, 0.28), at((a + b) / 2, 0.96)], 0.032, d + 0.023, oak);
    }
  }
  if (level >= 2) {
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n,
        b = (2 * Math.PI * (i + 1)) / n;
      hoop(o, wood, front, [at(a, 0.32), at(b, 0.32)], 0.036, d + 0.025, oak);
    }
  }
}
function porchBoundary(o, level) {
  const z = frontZ - 0.46,
    y = floor;
  for (const [a, b] of [
    [-13.58, -2.31],
    [2.31, 13.58],
  ]) {
    line(o, wood, [a, y + 0.092, z], [b, y + 0.092, z], 0.09, 0.105, oak);
    line(o, wood, [a, y + 0.82, z], [b, y + 0.82, z], 0.095, 0.125, timber);
    const n = level === 0 ? 3 : level === 1 ? 9 : level === 2 ? 16 : 25;
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n,
        t = i % 5 === 0 ? 0.151 : 0.067;
      line(o, wood, [x, y + 0.11, z], [x, y + 0.82, z], t, t, oak);
      if (level >= 2 && i % 5 === 0) {
        turn(
          o,
          wood,
          [x, z],
          [
            [y + 0.82, 0.102],
            [y + 0.9, 0.087],
            [y + 1.013, 0.04],
          ],
          5,
          timber,
        );
      }
    }
  }
}
function portico(o, level) {
  for (const x of [-11.19, -5.25, 5.25, 11.19]) column(o, x, level);
  paintedWall(o, level);
  openings(o, level);
  roseWindow(o, level);
  porchBoundary(o, level);
  if (level >= 2) {
    for (const s of [-1, 1]) {
      const f = edge([s * 10.54, porch], [s * 12.9, frontZ - 1.78]);
      const w = f.length;
      hoop(
        o,
        'trim',
        f,
        [
          [0.12, 1.0],
          [0.12, 3.72],
          [w * 0.13, 4.26],
          [w * 0.84, 4.26],
          [w - 0.12, 3.72],
          [w - 0.12, 1.0],
        ],
        0.055,
        0.04,
        pigment,
      );
    }
  }
}
export function buildLevel(o, level) {
  body(o, level);
  roof(o, level);
  portico(o, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
