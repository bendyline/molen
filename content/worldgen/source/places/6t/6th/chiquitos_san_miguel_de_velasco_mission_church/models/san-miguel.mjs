import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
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
    'e3cda1',
    '9a896a',
    'c4ac85',
    '9c5435',
    'ba8e52',
    'e8c98d',
    '42433b',
    '644b36',
    '685a49',
    '856044',
    '795239',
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
  bodyW = 10.99,
  porch = frontZ - 6.15,
  eave = 5.11,
  high = 13.38,
  floor = 1.16;
const slope = (x) => high - ((high - eave) * Math.abs(x)) / roofW;
const front = edge([-10.96, porch], [10.96, porch]);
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
  slab(
    o,
    'brick',
    -roofW + 0.47,
    roofW - 0.46,
    porch - 0.37,
    frontZ - 1.66,
    -0.7,
    floor,
    rgb('a36a49'),
  );
  const steps = level === 0 ? 3 : 7;
  for (let i = 0; i < steps; i++) {
    const bot = (i * floor) / steps;
    const z = frontZ + 0.06 - (1.8 * i) / (steps - 1);
    const inset = (i / steps) * 0.19;
    slab(
      o,
      'brick',
      -13.77 + inset,
      13.62 - inset,
      z - 1.03,
      z,
      bot - 0.23,
      bot + floor / steps,
      i % 2 === 0 ? rgb('ab704e') : rgb('9d6445'),
    );
  }
  slab(o, 'plaster', -bodyW, bodyW, rearZ + 1.02, porch - 0.026, floor, slope(bodyW) - 0.039, lime);
  for (const [a, b] of [
    [-roofW + 0.47, -bodyW],
    [bodyW, roofW - 0.46],
  ]) {
    slab(o, 'stone', a, b, rearZ + 0.37, porch + 0.02, -2.9, floor, beige);
  }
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

const red = rgb('a04430'),
  redDark = rgb('6f3629'),
  goldLeaf = rgb('c49540'),
  cream = rgb('ead4a5');

function leaf(o, u, y, w, h, sign, tone) {
  const p = (x, v) => front.P(x, v, 0.032);
  const a = p(u, y),
    b = p(u + sign * w * 0.83, y + h * 0.24),
    c = p(u + sign * w, y + h * 0.79),
    d = p(u + sign * w * 0.44, y + h * 0.56);
  if (sign > 0) quad4(o, 'trim', a, b, c, d, tone);
  else quad4(o, 'trim', d, c, b, a, tone);
}

function vine(o, u, y, height, width, level) {
  for (const s of [-1, 1])
    face(
      o,
      'trim',
      front,
      u + s * width - 0.033,
      u + s * width + 0.033,
      y,
      y + height,
      0.023,
      redDark,
    );
  const n = [0, 0, 4, 7][level];
  if (!n) {
    face(o, 'trim', front, u - width * 0.52, u + width * 0.52, y, y + height, 0.023, red);
    return;
  }
  const step = height / n;
  for (let i = 0; i < n; i++) {
    const v = y + i * step;
    const a = u + width * 0.23 * (i % 2 === 0 ? -1 : 1),
      b = 2 * u - a;
    hoop(
      o,
      'trim',
      front,
      [
        [a, v],
        [a, v + step * 0.24],
        [u, v + step * 0.49],
        [b, v + step * 0.74],
        [b, v + step],
      ],
      0.04,
      0.026,
      redDark,
    );
    for (const side of [-1, 1]) {
      leaf(o, u, v + step * 0.08, width * 0.88, step * 0.74, side, red);
      if (level === 3) leaf(o, u, v + step * 0.33, width * 0.72, step * 0.65, side, goldLeaf);
    }
  }
}

function rosette(o, u, y, r, level) {
  const n = level === 3 ? 9 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const p = (angle, d) => front.P(u + d * Math.cos(angle), y + d * Math.sin(angle), 0.044);
    quad4(
      o,
      'trim',
      p(a, r * 0.13),
      p(a - 0.19, r * 0.61),
      p(a, r),
      p(a + 0.19, r * 0.61),
      i % 2 === 0 ? red : goldLeaf,
    );
  }
}

function portal(o, u, width, height, level) {
  const y = floor + 0.036,
    half = width / 2,
    d = 0.078;
  opening(o, front, u, y, width, height, {
    head: 'flat',
    frameWidth: 0.16,
    frameSlot: wood,
    glassSlot: wood,
    frame: oak,
    glass: rgb('8c6741'),
    d,
  });
  const frame = [0.32, 0.42, 0.47][Math.min(level, 2)],
    outer = half + frame;
  for (const s of [-1, 1]) {
    const v = u + s * outer;
    strip(o, 'trim', front, v - 0.124, v + 0.124, y, y + height + 0.14, 0.024, 0.124, red);
    strip(
      o,
      'trim',
      front,
      v - 0.25,
      v + 0.25,
      y + height - 0.047,
      y + height + 0.18,
      0.014,
      0.15,
      goldLeaf,
    );
    vine(o, v, y + 0.11, height - 0.27, 0.1, level);
  }
  strip(
    o,
    'trim',
    front,
    u - outer - 0.27,
    u + outer + 0.27,
    y + height + 0.12,
    y + height + 0.22,
    0.026,
    0.11,
    goldLeaf,
  );
  if (level >= 1) {
    const n = level === 1 ? 4 : 8;
    for (let after = 1; after < n; after++) {
      const v = u - half + (width * after) / n;
      face(o, wood, front, v - 0.027, v + 0.027, y + 0.04, y + height - 0.056, d + 0.015, timber);
    }
    const crown = y + height + 0.22,
      rise = Math.min(0.84, width * 0.29);
    const arc = Array.from({ length: 13 }, (_, i) => {
      const a = Math.PI * (1 - i / 12);
      return [u + outer * Math.cos(a), crown + rise * Math.sin(a)];
    });
    hoop(o, 'trim', front, arc, 0.115, 0.093, red);
    if (level >= 2) {
      hoop(
        o,
        'trim',
        front,
        arc.map(([x, v]) => [u + (x - u) * 0.89, crown + (v - crown) * 0.73]),
        0.048,
        0.085,
        goldLeaf,
      );
      for (const a of [y + 0.31 * height, y + 0.65 * height])
        strip(o, wood, front, u - half + 0.127, u + half - 0.127, a, a + 0.087, 0.101, 0.036, oak);
    }
  }
}

function paintFront(o, level) {
  const w = front.length;
  face(o, 'plaster', front, 0, w, floor, slope(bodyW), 0.002, lime);
  strip(o, 'trim', front, 0.05, w - 0.05, floor + 0.06, floor + 0.49, 0.014, 0.066, redDark);
  for (const y of [5.62, 6.04])
    strip(o, 'trim', front, 0.06, w - 0.06, y, y + 0.14, 0.018, 0.083, red);
  portal(o, c, 3.45, 4.22, level);
  for (const s of [-1, 1]) {
    const u = c + s * 6.49;
    portal(o, u, 1.91, 3.03, level);
    for (const x of [3.93, 8.05, 10.61])
      vine(o, c + s * x, floor + 0.52, 3.8, x === 3.93 ? 0.43 : 0.25, level);
    if (level >= 1) {
      const a = c + s * 8.91,
        r = 0.53;
      opening(o, front, a, 4.84, 0.79, 0.72, {
        head: 'round',
        frameWidth: 0.085,
        frameSlot: 'trim',
        glassSlot: wood,
        frame: goldLeaf,
        glass: oak,
        d: 0.058,
      });
      for (const y of [2.03, 3.46, 5.32]) rosette(o, c + s * (y > 5 ? 3.05 : 9.0), y, r, level);
      vine(o, c + s * 2.93, 6.27, 1.8, 0.29, level);
      hoop(
        o,
        'trim',
        front,
        scroll(c + s * 1.61, 7.43, 0.67, s, level >= 2 ? 13 : 7),
        0.085,
        0.052,
        red,
      );
    }
  }
  if (level >= 1) {
    opening(o, front, c, 6.88, 1.3, 1.74, {
      head: 'round',
      frameWidth: 0.175,
      frameSlot: 'trim',
      glassSlot: wood,
      frame: red,
      glass: oak,
      d: 0.065,
    });
    rosette(o, c, 9.02, 0.43, level);
  }
  if (level >= 2)
    for (let i = 0; i < 25; i++) {
      const u = ((i + 0.5) * w) / 25;
      leaf(o, u, 5.81, 0.159, 0.181, 1, i % 2 ? red : goldLeaf);
      if (level === 3) leaf(o, u, 5.82, 0.159, 0.162, -1, red);
    }
}

function handRails(o, level) {
  if (level === 0) return;
  const z = frontZ - 1.81;
  for (const [a, b] of [
    [-13.02, -7.85],
    [-5.12, -1.99],
    [1.99, 5.12],
    [7.85, 13.03],
  ]) {
    line(o, wood, [a, floor + 0.13, z], [b, floor + 0.13, z], 0.094, 0.112, timber);
    line(o, wood, [a, floor + 0.87, z], [b, floor + 0.87, z], 0.093, 0.126, oak);
    const n = level === 1 ? 3 : Math.round((b - a) / (level === 2 ? 0.44 : 0.27));
    for (let j = 0; j <= n; j++) {
      const x = a + ((b - a) * j) / n;
      const sz = j === 0 || j === n ? 0.108 : 0.044;
      line(o, wood, [x, floor + 0.09, z], [x, floor + 0.9, z], sz, sz, timber);
    }
  }
}

function connectedWing(o, level) {
  const l = Math.min(...wing.map((p) => p[0])),
    r = -10.86,
    n = Math.min(...wing.map((p) => p[1])),
    s = Math.max(...wing.map((p) => p[1]));
  const mid = (n + s) / 2,
    edgeHeight = 4.37,
    ridge = 6.56;
  slab(o, 'stone', l, r, n, s, -3.4, 0.22, stone);
  slab(o, 'plaster', l + 0.45, r, n + 0.43, s - 0.41, 0.22, edgeHeight, cream);
  quad4(
    o,
    'roof',
    P(l, edgeHeight, n),
    P(l, ridge, mid),
    P(r, ridge, mid),
    P(r, edgeHeight, n),
    terracotta,
  );
  quad4(
    o,
    'roof',
    P(l, ridge, mid),
    P(l, edgeHeight, s),
    P(r, edgeHeight, s),
    P(r, ridge, mid),
    terracottaDark,
  );
  const end = edge([l + 0.45, n + 0.43], [l + 0.45, s - 0.41]);
  tri(
    o,
    'plaster',
    end.P(0, edgeHeight - 0.02),
    end.P(end.length, edgeHeight - 0.02),
    P(l + 0.45, ridge - 0.15, mid),
    beige,
  );
  line(o, 'roof', [l, ridge + 0.023, mid], [r, ridge + 0.023, mid], 0.192, 0.192, terracottaDark);
  if (level >= 1) {
    const facade = edge([l + 0.45, s - 0.4], [r - 0.16, s - 0.4]);
    for (const u of [4.36, 11.05, 18.74, 26.76, 34.42, 40.04]) {
      opening(o, facade, u, 0.285, 1.45, 2.51, {
        head: 'flat',
        frameWidth: level >= 2 ? 0.103 : 0,
        frameSlot: wood,
        glassSlot: wood,
        frame: timber,
        glass: oak,
        d: 0.064,
      });
    }
    strip(o, 'trim', facade, 0.2, facade.length - 0.22, 0.355, 0.575, 0.019, 0.041, red);
  }
}

export function buildLevel(o, level) {
  body(o, level);
  roof(o, level);
  connectedWing(o, level);
  for (const x of [-11.36, -4.02, 4.02, 11.36]) column(o, x, level);
  paintFront(o, level);
  handRails(o, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
