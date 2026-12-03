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
    '956b52',
    '8f664f',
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
  porch = frontZ - 6.4,
  eave = 4.81,
  high = 13.2,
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

function paintedPortal(o, level) {
  const d = 0.052,
    sill = floor + 0.045;
  opening(o, front, c, sill, 3.31, 4.39, {
    head: 'flat',
    frameWidth: 0.16,
    frameSlot: wood,
    glassSlot: wood,
    frame: oak,
    glass: pane,
    d: 0.071,
  });
  for (const [y, h, w] of [
    [sill - 0.03, 0.13, 1.89],
    [5.01, 0.32, 1.93],
    [5.31, 0.13, 2.02],
    [5.46, 0.093, 2.13],
  ]) {
    strip(o, 'trim', front, c - w, c + w, y, y + h, 0.012, 0.1, pale);
  }
  for (const s of [-1, 1]) {
    const a = c + s * 1.98;
    strip(o, 'trim', front, a - 0.247, a + 0.247, sill, 5.29, 0.018, 0.132, gold);
    if (level > 0) {
      for (const x of [-0.13, 0.13])
        face(o, 'trim', front, a + x - 0.027, a + x + 0.027, sill + 0.21, 5.21, 0.14, paint);
      for (const y of [sill + 0.29, 1.4, 4.66, 4.8, 5.0])
        strip(o, 'trim', front, a - 0.343, a + 0.343, y, y + 0.103, 0.055, 0.138, pale);
    }
  }
  if (level >= 2) {
    const halves = level === 2 ? 4 : 5;
    for (let k = 0; k < halves; k++)
      for (let j = 0; j < halves; j++) {
        const w = 3.11 / halves,
          u = c - 1.55 + w * (k + 0.5),
          v = sill + 0.19 + ((j + 0.45) * 3.9) / halves,
          h = (0.71 * 3.9) / halves;
        const a = u - w * 0.42,
          b = u + w * 0.42;
        face(o, wood, front, a, b, v, v + h, 0.083, j % 3 === 0 ? oak : timber);
        hoop(
          o,
          wood,
          front,
          [
            [u, v + 0.07],
            [b - 0.036, v + h / 2],
            [u, v + h - 0.05],
            [a + 0.036, v + h / 2],
            [u, v + 0.07],
          ],
          0.038,
          0.102,
          ochreColor,
        );
        strip(
          o,
          'metal',
          front,
          u - 0.026,
          u + 0.026,
          v + h * 0.47,
          v + h * 0.54,
          0.107,
          0.119,
          iron,
        );
      }
  }
  for (const s of [-1, 1]) {
    const u = c + s * 4.83;
    const a = u - 1.33,
      b = u + 1.33;
    face(o, 'plaster', front, a, b, 1.6, 3.9, 0.052, beige);
    const curve = roundArch(1.3, level >= 2 ? 10 : 4).map(([u, v]) => [u + c + s * 4.83, v + 3.94]);
    hoop(o, 'trim', front, curve, 0.108, 0.074, gold);
    if (level >= 1) {
      for (const x of [a, b])
        strip(o, 'trim', front, x - 0.036, x + 0.063, sill + 0.26, 3.92, 0.048, 0.071, paint);
      strip(o, 'trim', front, a - 0.08, b + 0.08, 3.88, 3.97, 0.05, 0.079, pale);
      const n = level === 2 ? 7 : level === 3 ? 11 : 4;
      for (let i = 1; i < n; i++) {
        const t = (i * Math.PI) / n;
        hoop(
          o,
          'trim',
          front,
          [
            [u, 4.01],
            [u + 1.17 * Math.cos(t), 3.98 + 1.19 * Math.sin(t)],
          ],
          0.034,
          0.081,
          paint,
        );
      }
    }
  }
}
function oval(o, level) {
  const width = 1.68,
    height = 0.96,
    y = 7.95,
    n = [8, 12, 22, 30][level],
    d = 0.082;
  const point = (a, r = 1) => [c + r * width * Math.cos(a), y + r * height * Math.sin(a)];
  const points = Array.from({ length: n }, (_, i) => point((i / n) * 2 * Math.PI));
  fan(
    o,
    'glass',
    points.map(([x, y]) => front.P(x, y, d)),
    pane,
  );
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const walk = ([x, y]) => front.P(x, y, d + 0.019);
    quad4(
      o,
      'trim',
      walk(point(a)),
      walk(point(a, 1.15)),
      walk(point(b, 1.15)),
      walk(point(b)),
      pale,
    );
    if (level >= 1) {
      const step = (a + b) * 0.5,
        factor = level >= 2 ? 1.56 : 1.41;
      const p0 = point(a, 1.16),
        p1 = point(step, factor),
        p2 = point(b, 1.16);
      hoop(
        o,
        'trim',
        front,
        [p0, p1, p2],
        level >= 2 ? 0.038 : 0.046,
        d + 0.025,
        i % 3 === 1 ? paint : gold,
      );
    }
  }
  if (level >= 2) {
    for (let i = -3; i <= 3; i++) {
      const j = i * 0.39,
        v = Math.sqrt(Math.max(0, 1 - (j / width) * (j / width))) * height * 0.96;
      hoop(
        o,
        wood,
        front,
        [
          [c + j, y - v],
          [c + j, y + v],
        ],
        0.032,
        d + 0.037,
        oak,
      );
    }
    for (let i = -2; i <= 2; i++) {
      const j = i * 0.26,
        u = Math.sqrt(Math.max(0, 1 - (j / height) * (j / height))) * width * 0.96;
      hoop(
        o,
        wood,
        front,
        [
          [c - u, y + j],
          [c + u, y + j],
        ],
        0.035,
        d + 0.04,
        oak,
      );
    }
  }
}
function portico(o, level) {
  face(o, 'plaster', front, 0, front.length, floor, slope(bodyW), 0, lime);
  for (const x of [-11.07, -5.07, 5.07, 11.07]) column(o, x, level);
  paintedPortal(o, level);
  oval(o, level);
  if (level === 0) return;
  const bands = [
    [0.79, 0.108],
    [1.04, 0.085],
    [5.59, 0.105],
    [5.81, 0.091],
    [6.03, 0.16],
    [6.24, 0.092],
  ];
  for (const [y, h] of bands)
    face(o, 'trim', front, 0.12, front.length - 0.12, y, y + h, 0.054, y < 2 ? paint : gold);
  for (const u of [1.05, 2.5, 6.81, 14.27, 18.58, 20.14]) {
    face(o, 'trim', front, u - 0.087, u + 0.087, 1.19, 5.51, 0.063, paint);
    if (level === 1) continue;
    face(o, 'trim', front, u - 0.185, u - 0.116, 1.2, 5.5, 0.071, gold);
    face(o, 'trim', front, u + 0.122, u + 0.18, 1.2, 5.5, 0.071, gold);
    if (level === 3) {
      for (const y of [1.74, 2.59, 3.46, 4.31, 5.13]) {
        hoop(
          o,
          'trim',
          front,
          [
            [u - 0.138, y],
            [u, y + 0.2],
            [u + 0.14, y],
            [u, y - 0.201],
            [u - 0.138, y],
          ],
          0.034,
          0.075,
          pale,
        );
      }
    }
  }
  if (level >= 2) {
    const n = level === 2 ? 22 : 43;
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * front.length) / n;
      hoop(
        o,
        'trim',
        front,
        [
          [u - 0.12, 6.24],
          [u, 6.38],
          [u + 0.12, 6.24],
        ],
        0.036,
        0.064,
        paint,
      );
    }
    for (const s of [-1, 1]) {
      hoop(
        o,
        'trim',
        front,
        scroll(c + s * 2.4, 6.66, level >= 3 ? 0.52 : 0.45, s),
        0.047,
        0.068,
        paint,
      );
      hoop(
        o,
        'trim',
        front,
        [
          [c + s * 2.53, 6.74],
          [c + s * 5.68, 7.51],
          [c + s * 8.29, 6.94],
        ],
        0.041,
        0.069,
        gold,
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
