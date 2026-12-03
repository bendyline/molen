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
    'ddccac',
    '9a896a',
    'd7c8ab',
    '926b42',
    'ba8e52',
    'e4ce9c',
    '42433b',
    '473525',
    '4e473a',
    '956b52',
    '836446',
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
  bodyW = 9.63,
  porch = frontZ - 6.19,
  eave = 4.58,
  high = 11.48,
  floor = 0.69;
const slope = (x) => high - ((high - eave) * Math.abs(x)) / roofW;
const front = edge([-9.6, porch], [9.6, porch]);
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
  const top = slope(bodyW) - 0.053;
  const vestibuleEnd = porch - 4.38,
    doorHalf = 1.35,
    doorTop = 4.63;
  slab(o, 'plaster', -bodyW, bodyW, rearZ + 1.02, vestibuleEnd, floor, top, lime);
  for (const [a, b] of [
    [-bodyW, -doorHalf],
    [doorHalf, bodyW],
  ])
    slab(o, 'plaster', a, b, vestibuleEnd, porch - 0.026, floor, top, lime);
  slab(o, 'plaster', -doorHalf, doorHalf, vestibuleEnd, porch - 0.026, doorTop, top, lime);
  for (const [a, b] of [
    [-roofW + 0.49, -bodyW],
    [bodyW, roofW - 0.49],
  ])
    slab(o, 'stone', a, b, rearZ + 0.41, porch - 0.1, -2.11, floor, beige);
  const tunnel = edge([-doorHalf, vestibuleEnd + 0.012], [doorHalf, vestibuleEnd + 0.012]);
  face(o, wood, tunnel, 0, tunnel.length, floor, doorTop, 0.016, rgb('282621'));
  quad4(
    o,
    wood,
    P(-doorHalf, doorTop, vestibuleEnd),
    P(doorHalf, doorTop, vestibuleEnd),
    P(doorHalf, doorTop, porch),
    P(-doorHalf, doorTop, porch),
    oak,
  );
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
  const z = frontZ - 1.19,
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

const redOchre = rgb('a4613f'),
  burnt = rgb('805139'),
  amber = rgb('c9a76d'),
  chalk = rgb('e1d3b0');
const dark = rgb('342c23'),
  warmDark = rgb('574333');
const doorHalf = 1.35,
  doorTop = 4.63;

function paintLeaf(o, u, y, width, height, tilt, color) {
  const a = front.P(u, y, 0.027),
    b = front.P(u + tilt * width * 0.21, y + height * 0.67, 0.027),
    p = front.P(u + tilt * width, y + height, 0.027),
    q = front.P(u + tilt * width * 0.84, y + height * 0.27, 0.027);
  if (tilt < 0) quad4(o, 'trim', a, b, p, q, color);
  else quad4(o, 'trim', q, p, b, a, color);
}

function scrollBand(o, u, y, h, r, level) {
  face(o, 'trim', front, u - r - 0.035, u - r + 0.035, y, y + h, 0.023, redOchre);
  face(o, 'trim', front, u + r - 0.035, u + r + 0.035, y, y + h, 0.023, redOchre);
  const n = [0, 0, 4, 6][level];
  if (n === 0) {
    face(o, 'trim', front, u - 0.054, u + 0.054, y, y + h, 0.023, amber);
    return;
  }
  for (let i = 0; i < n; i++) {
    const v = y + ((i + 0.11) * h) / n,
      s = i % 2 === 0 ? -1 : 1;
    hoop(
      o,
      'trim',
      front,
      scroll(u, v + (h / n) * 0.35, r * 0.76, s, level === 2 ? 5 : 9),
      0.036,
      0.024,
      redOchre,
    );
    for (const sign of [-1, 1])
      paintLeaf(o, u, v, r * 0.66, (h / n) * 0.56, sign, s === sign ? amber : redOchre);
  }
}

function arch2(u, y, w, h, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / n);
    return [u + Math.cos(t) * w, y + Math.sin(t) * h];
  });
}

function fresco(o, u, level) {
  const y0 = floor + 0.24,
    y1 = 3.89,
    w = 1.68;
  face(o, 'trim', front, u - w, u + w, y0, y0 + 0.1, 0.012, burnt);
  hoop(
    o,
    'trim',
    front,
    [[u - w, y0], ...arch2(u, y1, w, 1.06, level === 0 ? 4 : 14), [u + w, y0]],
    0.113,
    0.045,
    redOchre,
  );
  if (level === 0) return;
  hoop(
    o,
    'trim',
    front,
    [[u - w - 0.14, y0], ...arch2(u, y1, w + 0.14, 1.23, 14), [u + w + 0.14, y0]],
    0.052,
    0.039,
    amber,
  );
  for (const s of [-1, 1]) {
    scrollBand(o, u + s * (w + 0.25), y0, 3.19, 0.111, Math.min(level, 2));
    if (level >= 2) {
      hoop(
        o,
        'trim',
        front,
        scroll(u + s * 0.65, 2.66, 0.59, s, level === 3 ? 14 : 9),
        0.055,
        0.034,
        burnt,
      );
      for (let i = 0; i < 6; i++)
        paintLeaf(
          o,
          u + s * (0.18 + 0.16 * i),
          3.4 - 0.054 * i,
          0.109,
          0.16 + 0.028 * i,
          s,
          i % 2 === 0 ? amber : redOchre,
        );
    }
  }
  for (const y of [1.67, 4.05])
    strip(o, 'trim', front, u - w + 0.13, u + w - 0.13, y, y + 0.055, 0.013, 0.032, amber);
}

function ovalSun(o, level) {
  const y = 6.84,
    rx = 1.43,
    ry = 1.03,
    n = level === 0 ? 14 : level === 1 ? 24 : 36;
  const at = (a, k, d) => front.P(c + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k, d);
  const circ = (k) =>
    Array.from({ length: n + 1 }, (_, i) => [
      c + rx * k * Math.cos((i / n) * Math.PI * 2),
      y + ry * k * Math.sin((i / n) * Math.PI * 2),
    ]);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      b = ((i + 1) / n) * Math.PI * 2;
    tri(o, wood, front.P(c, y, 0.033), at(a, 1, 0.033), at(b, 1, 0.033), dark);
    quad4(
      o,
      'trim',
      at(b, 1.005, 0.059),
      at(a, 1.005, 0.059),
      at(a, 1.18, 0.063),
      at(b, 1.18, 0.063),
      burnt,
    );
  }
  if (level >= 1) {
    hoop(o, wood, front, circ(1.038), 0.082, 0.071, warmDark);
    const bars = level === 1 ? 3 : 5;
    for (let i = -bars; i <= bars; i++) {
      const f = i / (bars + 1),
        g = Math.sqrt(1 - f * f);
      hoop(
        o,
        wood,
        front,
        [
          [c - rx * g, y + ry * f],
          [c + rx * g, y + ry * f],
        ],
        0.084,
        0.084,
        warmDark,
      );
      hoop(
        o,
        wood,
        front,
        [
          [c + rx * f, y - ry * g],
          [c + rx * f, y + ry * g],
        ],
        0.073,
        0.084,
        warmDark,
      );
    }
  }
  const petals = [8, 14, 22, 26][level];
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2,
      delta = Math.PI / petals;
    const d = level >= 2 ? 0.046 : 0.039;
    const color = i % 2 === 0 ? amber : redOchre;
    tri(o, 'trim', at(a - delta, 1.19, d), at(a, 1.73, d), at(a, 1.27, d), color);
    tri(o, 'trim', at(a, 1.27, d), at(a, 1.73, d), at(a + delta, 1.19, d), color);
    if (level >= 2)
      hoop(
        o,
        'trim',
        front,
        [
          [c + rx * 1.21 * Math.cos(a - delta), y + ry * 1.21 * Math.sin(a - delta)],
          [c + rx * 1.64 * Math.cos(a - delta * 0.48), y + ry * 1.64 * Math.sin(a - delta * 0.48)],
          [c + rx * 1.75 * Math.cos(a), y + ry * 1.75 * Math.sin(a)],
          [c + rx * 1.64 * Math.cos(a + delta * 0.48), y + ry * 1.64 * Math.sin(a + delta * 0.48)],
          [c + rx * 1.21 * Math.cos(a + delta), y + ry * 1.21 * Math.sin(a + delta)],
        ],
        0.041,
        0.047,
        redOchre,
      );
  }
}

function frontage(o, level) {
  const w = front.length;
  face(o, 'plaster', front, 0, c - doorHalf, floor, slope(bodyW), 0.002, lime);
  face(o, 'plaster', front, c + doorHalf, w, floor, slope(bodyW), 0.002, lime);
  face(o, 'plaster', front, c - doorHalf, c + doorHalf, doorTop, slope(bodyW), 0.002, lime);
  for (const sign of [-1, 1]) {
    const u = c + sign * doorHalf;
    strip(o, wood, front, u - 0.096, u + 0.096, floor, doorTop, 0.012, 0.117, warmDark);
    strip(
      o,
      'trim',
      front,
      u + sign * 0.34 - 0.125,
      u + sign * 0.34 + 0.125,
      floor,
      doorTop + 0.26,
      0.017,
      0.092,
      amber,
    );
    const a = sign < 0 ? 0.039 : c + doorHalf + 0.142,
      b = sign < 0 ? c - doorHalf - 0.142 : w - 0.039;
    strip(o, 'trim', front, a, b, floor + 0.029, floor + 0.177, 0.014, 0.041, redOchre);
    for (const h of [5.32, 5.48, 5.61])
      strip(o, 'trim', front, a, b, h, h + 0.071, 0.014, 0.051, h === 5.48 ? amber : redOchre);
    fresco(o, c + sign * 5.2, level);
    for (const x of [2.18, 3.02, 7.53, 8.93])
      scrollBand(o, c + sign * x, floor + 0.12, 4.4, x === 7.53 ? 0.27 : 0.18, level);
    if (level >= 2)
      for (let i = 0; i < 5; i++) {
        const x = c + sign * (3.24 + i * 0.76),
          y = 6.39 - i * 0.11;
        hoop(
          o,
          'trim',
          front,
          scroll(x, y, 0.31, sign, level === 3 ? 11 : 7),
          0.036,
          0.033,
          redOchre,
        );
      }
  }
  strip(
    o,
    wood,
    front,
    c - doorHalf - 0.09,
    c + doorHalf + 0.09,
    doorTop,
    doorTop + 0.155,
    0.018,
    0.116,
    warmDark,
  );
  hoop(
    o,
    'trim',
    front,
    arch2(c, doorTop + 0.48, 1.69, 0.6, level === 0 ? 7 : 18),
    0.086,
    0.048,
    redOchre,
  );
  ovalSun(o, level);
}

function railsAndBraces(o, level) {
  const z = frontZ - 1.49;
  for (const [a, b] of [
    [-12.46, -1.64],
    [1.64, 12.48],
  ]) {
    line(o, wood, [a, floor + 0.12, z], [b, floor + 0.12, z], 0.086, 0.109, warmDark);
    line(o, wood, [a, floor + 0.84, z], [b, floor + 0.84, z], 0.093, 0.107, dark);
    const n = [2, 8, 21, 29][level];
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n,
        sz = i === 0 || i === n ? 0.1 : 0.047;
      line(o, wood, [x, floor + 0.085, z], [x, floor + 0.85, z], sz, sz, dark);
    }
  }
  if (level >= 1) {
    const z = frontZ - 1.46;
    for (const s of [-1, 1]) {
      const at = (a, b) => P(s * a, b, z);
      beamPath(
        o,
        wood,
        [at(4.22, 6.23), at(5.12, 6.14), at(6.02, 5.8), at(6.87, 5.3), at(7.46, 4.95)],
        0.21,
        0.22,
        warmDark,
      );
      const n = level === 1 ? 4 : level === 2 ? 7 : 10;
      for (let j = 1; j <= n; j++) {
        const x = (s * (j - 0.4) * roofW) / n,
          y = slope(x);
        line(
          o,
          'trim',
          [x, y - 0.169, frontZ - 0.173],
          [x, y - 0.465, frontZ + 0.031],
          0.082,
          0.083,
          chalk,
        );
      }
    }
  }
}

function porchScreen(o, level) {
  if (level === 0) return;
  const z = porch + 0.18,
    x = 11.16,
    radius = 0.7,
    spring = 2.12,
    top = 4.28,
    depth = 0.41;
  slab(o, 'plaster', 9.59, x - radius, z - depth, z, floor, top, chalk);
  slab(o, 'plaster', x + radius, 12.64, z - depth, z, floor, top, chalk);
  const ring = arch2(x, spring, radius, radius, level === 1 ? 5 : 10);
  for (let i = 1; i < ring.length; i++) {
    const [a, y] = ring[i - 1],
      [b, h] = ring[i];
    quad4(o, 'plaster', P(a, y, z), P(b, h, z), P(b, top, z), P(a, top, z), chalk);
    quad4(
      o,
      'plaster',
      P(b, h, z - depth),
      P(a, y, z - depth),
      P(a, top, z - depth),
      P(b, top, z - depth),
      beige,
    );
    quad4(o, 'limestone', P(a, y, z - depth), P(b, h, z - depth), P(b, h, z), P(a, y, z), pale);
    if (level >= 2) line(o, 'limestone', [a, y, z + 0.032], [b, h, z + 0.032], 0.128, 0.117, pale);
  }
  slab(o, 'limestone', 9.58, 12.67, z - depth - 0.056, z + 0.054, top - 0.098, top + 0.085, pale);
  slab(o, 'plaster', -12.55, -9.59, z - depth, z, floor, 1.48, chalk);
}

function connectedWing(o, level) {
  const x = Math.max(...wing.map((p) => p[0])),
    u = 9.54,
    n = Math.min(...wing.map((p) => p[1])),
    s = Math.max(...wing.map((p) => p[1]));
  const mid = (n + s) / 2,
    h = 4.16,
    ridge = 6.38;
  slab(o, 'stone', u, x, n, s, -2.71, 0.24, stone);
  slab(o, 'plaster', u, x - 0.42, n + 0.41, s - 0.4, 0.24, h, chalk);
  quad4(o, 'roof', P(u, h, n), P(u, ridge, mid), P(x, ridge, mid), P(x, h, n), terracotta);
  quad4(o, 'roof', P(u, ridge, mid), P(u, h, s), P(x, h, s), P(x, ridge, mid), terracottaDark);
  const g = edge([x - 0.42, s - 0.4], [x - 0.42, n + 0.41]);
  tri(
    o,
    'plaster',
    g.P(0, h - 0.02),
    g.P(g.length, h - 0.02),
    P(x - 0.42, ridge - 0.12, mid),
    beige,
  );
  line(o, 'roof', [u, ridge + 0.012, mid], [x, ridge + 0.012, mid], 0.19, 0.186, terracottaDark);
  if (level >= 1) {
    const f = edge([u, s - 0.39], [x - 0.42, s - 0.39]);
    for (const v of [7.3, 12.8, 18.3, 23.8])
      opening(o, f, v, 0.29, 1.35, 2.12, {
        head: 'flat',
        frameWidth: level >= 2 ? 0.09 : 0,
        frameSlot: wood,
        glassSlot: wood,
        frame: oak,
        glass: warmDark,
        d: 0.069,
      });
  }
}

export function buildLevel(o, level) {
  body(o, level);
  roof(o, level);
  connectedWing(o, level);
  for (const x of [-10.79, -4.1, 4.1, 10.79]) column(o, x, level);
  frontage(o, level);
  railsAndBraces(o, level);
  porchScreen(o, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
