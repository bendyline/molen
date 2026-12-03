import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
const [
  limed,
  warm,
  dark,
  stone,
  mortar,
  rose,
  roseLight,
  roof,
  roofShade,
  grey,
  timber,
  iron,
  pane,
] = [
  'd6cbac',
  'b6a68b',
  '686453',
  'b5ab93',
  'efe1c8',
  'aa6f61',
  'c39079',
  'b47866',
  'ab6e5f',
  '797666',
  '674738',
  '545047',
  '4a514f',
].map(rgb);
const { east, south } = site.axes;
const { ring, frontZ, left, right, tower, courts } = site;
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

function pointedMerlons(o, f, level, count, from, to, y, span = 0.68, height = 0.94) {
  const step = (to - from) / count;
  for (let i = 0; i < count; i++) {
    const x = from + step * (i + 0.5);
    const a = f.P(x - span, y, 0.12),
      b = f.P(x + span, y, 0.12),
      c = f.P(x, y + height, 0.08);
    const d = f.P(x - span, y, -0.61),
      e = f.P(x + span, y, -0.61),
      g = f.P(x, y + height, -0.58);
    tri(o, 'limestone', a, b, c, mortar);
    tri(o, 'limestone', e, d, g, limed);
    quad4(o, 'limestone', a, c, g, d, limed);
    quad4(o, 'limestone', c, b, e, g, mortar);
    if (level >= 2) {
      const r = 0.115,
        p = f.P(x, y + 0.32, 0.132),
        p0 = f.P(x - r, y + 0.315, 0.131),
        p1 = f.P(x + r, y + 0.315, 0.131);
      tri(o, 'roof', p0, p1, [p[0], p[1] + 0.25, p[2]], rose);
    }
  }
}

const naveHeight = 18.34;
const naveRear = [16, 19, 20, 23, 24, 27, 28, 30].map((i) => ring[i]);
function nave(o, level) {
  const start = frontZ - 0.72;
  poly(o, 'stone', [[left, start], ...naveRear, [right, start]], -0.77, naveHeight, stone);
  const innerLeft = left + 0.82,
    innerRight = right - 0.7,
    rear = -25.03;
  const count = [4, 7, 12, 20][level];
  for (let i = 0; i < count; i++) {
    const t = i / count,
      u = (i + 1) / count;
    const a = innerLeft + (innerRight - innerLeft) * t,
      b = innerLeft + (innerRight - innerLeft) * u;
    const y = naveHeight + 0.32 + 1.87 * Math.sin(t * Math.PI),
      h = naveHeight + 0.32 + 1.87 * Math.sin(u * Math.PI);
    const joints = level >= 2 ? [rear, -18.9, -9.02, 1.5, 11.66, 22.14, start] : [rear, start];
    for (let j = 1; j < joints.length; j++) {
      const z = joints[j - 1],
        zz = joints[j],
        c = (i + j) % 5 === 0 ? roofShade : roof;
      quad4(o, 'roof', P(a, y, zz), P(b, h, zz), P(b, h, z), P(a, y, z), c);
      if (level >= 2 && j > 1) {
        quad4(
          o,
          'roof',
          P(a, y + 0.019, z - 0.061),
          P(b, h + 0.019, z - 0.061),
          P(b, h + 0.019, z + 0.076),
          P(a, y + 0.019, z + 0.076),
          roofShade,
        );
      }
    }
    const rearLine = [P(a, naveHeight, rear), P(b, naveHeight, rear), P(b, h, rear), P(a, y, rear)];
    quad4(o, 'roof', ...rearLine.toReversed(), roof);
    quad4(
      o,
      'roof',
      P(a, naveHeight, start),
      P(b, naveHeight, start),
      P(b, h, start),
      P(a, y, start),
      roof,
    );
  }
  const top = 20.17;
  const apex = P((left + right) / 2, top, -24.3);
  const apse = naveRear.map(([x, z]) => P(x, naveHeight + 0.31, z));
  for (let i = 1; i < apse.length; i++)
    tri(o, 'roof', ...[apex, apse[i], apse[i - 1]], i % 3 === 0 ? roofShade : roof);
  const west = edge([left, frontZ], [right, frontZ]);
  const north = edge([left, -25.38], [left, start]);
  const southSide = edge([right, start], [right, -28.51]);
  for (const f of [north, southSide]) {
    strip(o, 'plaster', f, 0, f.length, naveHeight - 0.26, naveHeight + 0.54, -0.93, 0.15, limed);
    if (level >= 1) {
      strip(
        o,
        'limestone',
        f,
        0,
        f.length,
        naveHeight + 0.51,
        naveHeight + 0.7,
        -0.97,
        0.24,
        mortar,
      );
      for (const t of [0.17, 0.43, 0.69, 0.88]) {
        if (f === southSide && t < 0.5) continue;
        thinWindow(o, f, f.length * t, 12.24, 0.77, 2.01, level, mortar);
      }
    }
  }
  for (const [a, b] of [
    [4, 7],
    [8, 11],
    [12, 15],
  ]) {
    const interval = ring.slice(a, b + 1);
    interval.push([left + 0.14, interval.at(-1)[1]], [left + 0.14, interval[0][1]]);
    poly(o, 'stone', interval, -0.74, 18.89, warm);
    if (level >= 1) {
      poly(o, 'limestone', interval, 18.85, 19.08, limed);
      const minX = Math.min(...interval.map(([x]) => x));
      const z = (interval[1][1] + interval[2][1]) / 2;
      if (level >= 2)
        slab(o, 'limestone', minX + 0.19, minX + 0.89, z - 0.37, z + 0.37, 19.08, 20.0, limed);
    }
  }
  for (const [a, b, c] of [
    [16, 17, 18],
    [20, 21, 22],
    [24, 25, 26],
    [28, 29, 30],
  ]) {
    const points = [ring[a], ring[b], ring[c]];
    if (a < 28) points.push(ring[b + 2]);
    poly(o, 'stone', points, -0.75, 18.64, warm);
  }
  const topHeight = 19.1;
  if (level >= 1) {
    for (let i = 0; i < naveRear.length - 1; i++) {
      const f = edge(naveRear[i], naveRear[i + 1]);
      strip(o, 'limestone', f, 0, f.length, 18.15, topHeight, -0.52, 0.14, limed);
      pointedMerlons(o, f, level, 2, 0.02, f.length - 0.03, topHeight, 0.27, 0.66);
    }
  }
  const southShoulder = [
    [right - 2.77, 26.92],
    [right + 0.26, 27.02],
    [right + 0.26, frontZ + 0.52],
    [right - 2.77, frontZ + 0.47],
  ];
  const northShoulder = [
    ring[0],
    ring[1],
    ring[2],
    ring[37],
    [-22.96, frontZ + 0.23],
    [-24.15, frontZ + 1.65],
  ];
  for (const foot of [northShoulder, southShoulder]) {
    poly(o, 'stone', foot, -0.76, 18.88, warm);
    if (level >= 1) poly(o, 'limestone', foot, 18.85, 19.22, limed);
  }
  facade(o, west, level);
}

function facade(o, f, level) {
  const center = f.length * 0.51,
    half = 1.69,
    base = 0.072,
    spring = 3.64;
  const curve = arch(o, f, center, half, -0.57, spring, naveHeight, level, stone, 0.7);
  fan(
    o,
    'door',
    [
      [center - half, base],
      [center + half, base],
      ...curve.toReversed().map(([x, y]) => [center + x, spring + y]),
    ].map(([u, y]) => f.P(u, y, -0.59)),
    timber,
  );
  const path = [
    [center - half - 0.32, center + half + 0.32, 0, 0.07, 0.83],
    [center - half - 0.28, center + half + 0.28, 0.07, 0.155, 0.55],
    [center - half - 0.23, center + half + 0.23, 0.15, 0.23, 0.31],
  ];
  for (const [a, b, y, h, d] of path)
    strip(o, 'limestone', f, a, b, y - 0.12, h - 0.12, 0, d, limed);
  strip(o, 'plaster', f, 0, f.length, 18.11, 19.18, -0.81, 0.13, limed);
  pointedMerlons(o, f, level, level === 0 ? 6 : 9, 0.71, f.length - 0.61, 19.16, 0.53, 0.96);
  if (level === 0) return;
  archBorder(o, f, center, half, base, spring, curve, level, 0.35, rose);
  for (const x of [center - half - 0.45, center + half + 0.45]) {
    strip(o, 'trim', f, x - 0.27, x + 0.27, 0.01, 7.43, 0, 0.23, rose);
    strip(o, 'trim', f, x - 0.36, x + 0.36, 0.09, 0.32, 0, 0.31, roseLight);
    strip(o, 'trim', f, x - 0.35, x + 0.35, 7.28, 7.53, 0, 0.29, roseLight);
    if (level >= 2) {
      for (let j = 0; j < 12; j++)
        face(
          o,
          'trim',
          f,
          x - 0.255,
          x + 0.256,
          0.48 + j * 0.57,
          0.508 + j * 0.57,
          0.235,
          j % 4 === 3 ? roseLight : rose,
        );
    }
  }
  for (const [y, w, h, d] of [
    [5.52, 2.26, 0.35, 0.35],
    [6.05, 2.26, 0.22, 0.31],
    [7.41, 2.42, 0.3, 0.36],
    [11.19, 2.29, 0.31, 0.36],
    [11.57, 2.37, 0.21, 0.34],
  ]) {
    strip(o, 'trim', f, center - w, center + w, y, y + h, -0.01, d, rose);
  }
  thinWindow(o, f, center, 8.23, 2.23, 2.72, level, roseLight);
  strip(o, 'limestone', f, 0.01, f.length - 0.01, 11.99, 12.36, -0.12, 0.21, limed);
  strip(o, 'limestone', f, 0.01, f.length - 0.01, 17.57, 17.78, -0.09, 0.16, limed);
  if (level < 2) return;
  for (const x of [center - 0.47, center, center + 0.47])
    face(o, 'trim', f, x - 0.027, x + 0.027, 8.31, 10.06, 0.13, mortar);
  for (const y of [8.72, 9.26, 9.82])
    face(o, 'trim', f, center - 0.86, center + 0.86, y - 0.027, y + 0.027, 0.132, mortar);
  for (const [i, x] of [center - 5.11, center + 5.07].entries()) {
    thinWindow(o, f, x, 0.34, 1.21, 1.88, level, mortar);
    strip(o, 'limestone', f, x - 0.82, x + 0.82, 0.15, 0.38, -0.06, 0.28, limed);
    strip(o, 'trim', f, x - 0.79, x + 0.8, 2.12, 2.37, -0.04, 0.23, i === 0 ? warm : limed);
  }
  for (let i = 0; i < 11; i++) {
    const x = center - 1.22 + i * 0.246;
    if (i !== 5)
      face(o, 'door', f, x - 0.019, x + 0.019, base + 0.1, 4.18, -0.565, i % 3 === 2 ? iron : warm);
  }
}

function bell(o, level) {
  const [x, z] = tower,
    r = 1.71,
    base = 19.56,
    top = 25.01;
  slab(o, 'stone', x - r - 0.44, x + r + 0.39, z - r - 0.22, z + r + 0.35, 16.49, base, warm);
  slab(
    o,
    'limestone',
    x - r - 0.24,
    x + r + 0.25,
    z - r - 0.24,
    z + r + 0.24,
    base - 0.286,
    base + 0.17,
    limed,
  );
  const box = [
    [x - r, z + r],
    [x + r, z + r],
    [x + r, z - r],
    [x - r, z - r],
  ];
  for (let i = 0; i < 4; i++) {
    const f = edge(box[i], box[(i + 1) % 4]),
      center = f.length * 0.5;
    const u = arch(o, f, center, 0.88, base + 0.16, top - 1.4, top, level, limed, 0.4);
    if (level >= 2) {
      archBorder(o, f, center, 0.88, base + 0.16, top - 1.4, u, level, 0.144, warm);
      for (const x of [0.22, f.length - 0.23])
        strip(o, 'limestone', f, x - 0.115, x + 0.115, base + 0.19, top - 0.11, 0, 0.17, mortar);
    }
  }
  slab(
    o,
    'limestone',
    x - r - 0.21,
    x + r + 0.21,
    z - r - 0.21,
    z + r + 0.21,
    top - 0.09,
    top + 0.24,
    limed,
  );
  slab(
    o,
    'stone',
    x - r - 0.05,
    x + r + 0.05,
    z - r - 0.05,
    z + r + 0.05,
    top + 0.22,
    top + 0.62,
    stone,
  );
  for (const [dx, dz] of [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ]) {
    slab(
      o,
      'limestone',
      x + dx * r - 0.22,
      x + dx * r + 0.22,
      z + dz * r - 0.22,
      z + dz * r + 0.22,
      top + 0.58,
      top + 0.94,
      mortar,
    );
  }
  lathe(
    o,
    'metal',
    Q(tower),
    [
      [21.47, 0.621, 0.621],
      [21.62, 0.586, 0.586],
      [22.02, 0.349, 0.349],
      [22.24, 0.322, 0.322],
      [22.38, 0.047, 0.047],
    ],
    [6, 8, 12, 16][level],
    iron,
    { capBottom: true },
  );
  if (level >= 1) beam(o, 'metal', P(x, 25.61, z), P(x, 26.34, z), 0.046, 0.046, iron);
}

function arcade(o, f, count, level, base, top) {
  const bay = f.length / count;
  const scale = 0.32;
  if (level === 0) {
    face(o, 'limestone', f, 0, f.length, top - 0.58, top, 0, limed);
    for (let i = 0; i <= count; i++) {
      const u = i * bay,
        a = Math.max(0, u - 0.265),
        b = Math.min(f.length, u + 0.265);
      face(o, 'stone', f, a, b, base, top - 0.53, 0.08, warm);
    }
    return;
  }
  for (let i = 0; i < count; i++) {
    const bayFace = { length: bay, P: (u, y, d) => f.P(i * bay + u, y, d) };
    const center = bay * 0.5,
      half = bay * scale,
      spring = top - 0.46 - half;
    const path = arch(o, bayFace, center, half, base, spring, top, level, limed, 0.32);
    if (level >= 2) archBorder(o, bayFace, center, half, base, spring, path, level, 0.172, warm);
  }
  strip(o, 'stone', f, 0, f.length, top - 0.09, top + 0.19, -0.42, 0.14, warm);
}

function convent(o, level) {
  const bridge = site.frontZ + 0.03,
    y = 8.41,
    divider = courts[0].maxZ,
    gallery = 1.34;
  const [a, b] = courts;
  // Split the covered ranges around both mapped clearings to keep the court floors open to the sky.
  slab(o, 'stone', right, a.minX - gallery, -28.47, bridge - 1.21, -0.76, y, warm);
  poly(
    o,
    'stone',
    [
      [a.minX - gallery, -29.03],
      ring[31],
      [27.82, a.minZ - gallery],
      [a.minX - gallery, a.minZ - gallery],
    ],
    -0.78,
    y,
    warm,
  );
  poly(
    o,
    'stone',
    [
      [a.maxX + gallery, a.minZ - gallery],
      [27.82, a.minZ - gallery],
      ring[32],
      [20.85, 4.947],
      [20.61, bridge - 1.21],
      [b.maxX + gallery, bridge - 1.21],
      [b.maxX + gallery, b.minZ - gallery],
      [a.maxX + gallery, b.minZ - gallery],
    ],
    -0.76,
    y,
    warm,
  );
  slab(
    o,
    'stone',
    a.minX - gallery,
    a.maxX + gallery,
    divider + gallery,
    b.minZ - gallery,
    -0.76,
    y,
    stone,
  );
  const last = b.maxZ + 0.12;
  slab(
    o,
    'stone',
    b.minX - gallery,
    b.maxX + gallery,
    last + gallery,
    bridge - 1.21,
    -0.76,
    y,
    stone,
  );
  for (const [x0, x1, z0, z1] of [
    [right, a.minX, -27.9, bridge - 0.34],
    [a.minX, 27.71, -28.45, a.minZ],
    [a.maxX, 27.71, a.minZ, 4.86],
    [b.maxX, 20.5, 4.86, bridge - 0.25],
    [a.minX, a.maxX, divider, b.minZ],
    [b.minX, b.maxX, last, bridge - 0.38],
  ]) {
    slab(o, 'limestone', x0, x1, z0, z1, y - 0.02, y + 0.236, grey);
  }
  for (const [i, { minX, maxX, minZ, maxZ }] of courts.entries()) {
    // The arcade remains exposed along each open rectangular court.
    const faces = [
      [edge([minX, minZ], [maxX, minZ]), 5],
      [edge([maxX, minZ], [maxX, maxZ]), 5],
      [edge([maxX, maxZ], [minX, maxZ]), i === 0 ? 5 : 4],
      [edge([minX, maxZ], [minX, minZ]), 5],
    ];
    for (const [j, [f, count]] of faces.entries()) {
      arcade(o, f, level < 2 ? 3 : count, level, 0.122, 4.73);
      if (level >= 1 && (i === 0 || j < 2))
        arcade(o, f, level === 1 ? 3 : count, level, 4.72, 8.27);
      if (level === 0) face(o, 'stone', f, 0, f.length, 4.55, 8.36, -0.012, warm);
      if (level >= 2) strip(o, 'limestone', f, 0, f.length, 4.55, 4.7, -gallery, 0.06, limed);
    }
  }
  const portal = edge([right, bridge], [20.55, bridge]);
  // The covered portería faces the atrium. Recess its backing behind the separate arch.
  arcade(o, portal, 3, level, 0, 4.93);
  face(o, 'stone', portal, 0, portal.length, 4.91, y, -0.016, warm);
  strip(o, 'limestone', portal, 0, portal.length, y - 0.22, y + 0.16, -1.26, 0.038, grey);
  strip(o, 'limestone', portal, 0, portal.length, y - 0.28, y + 0.25, -0.69, 0.17, limed);
  if (level < 2) return;
  for (const u of [4.5, 11.36, 16.54, 21.69]) {
    thinWindow(o, portal, u, 6.03, 0.88, 1.5, level, limed);
  }
  const side = edge([27.89, -28.82], [27.71, 4.95]);
  for (const t of [0.19, 0.48, 0.76]) {
    thinWindow(o, side, side.length * t, 5.53, 0.91, 1.57, level, limed);
  }
  for (const [x, z, w] of [
    [1.72, -24.72, 3.41],
    [23.4, -12.31, 3.26],
    [12.2, 4.1, 5.6],
    [18.58, 23.9, 2.35],
    [0.4, 22.87, 1.68],
  ]) {
    slab(o, 'roof', x - w * 0.5, x + w * 0.5, z - 0.11, z + 0.092, y + 0.24, y + 0.29, roofShade);
  }
}

export function buildLevel(out, level) {
  nave(out, level);
  bell(out, level);
  convent(out, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
