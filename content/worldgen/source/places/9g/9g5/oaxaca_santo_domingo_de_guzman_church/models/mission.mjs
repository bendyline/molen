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
const [limed, warm, stone, mortar, rose, roseLight, roof, roofShade, grey, timber, iron, pane] = [
  'cfc6a8',
  'bfc3a7',
  'bac1a5',
  'efe1c8',
  'bcaa8b',
  'ddd0b0',
  'a55945',
  '8f5546',
  '8d9696',
  '7d5037',
  '545047',
  '383b33',
].map(rgb);
const { east, south } = site.axes;
const { frontZ, left, right, towerWest, towerEast, chapel } = site;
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

const entrySpan = [-2.67, 6.11],
  naveHeight = 16.95;
const blue = rgb('728493'),
  white = rgb('d3d7ce'),
  stain = rgb('adb59c');
const turretRoof = rgb('a1a993'),
  chapelStone = rgb('aebaa4');

const turn = (o, slot, center, profile, count, tint, opts) =>
  lathe(
    o,
    slot,
    Q(center),
    profile.map(([y, r]) => [y, r, r]),
    count,
    tint,
    opts,
  );

function paneledOpening(o, f, u, half, base, spring, top, level, color, depth) {
  const curve = arch(o, f, u, half, -3.2, spring, top, level, color, Math.min(depth, 0.62));
  fan(
    o,
    'door',
    [
      [u - half, base],
      [u + half, base],
      ...curve.toReversed().map(([x, y]) => [u + x, spring + y]),
    ].map(([x, y]) => f.P(x, y, -depth)),
    timber,
  );
  if (level >= 1) archBorder(o, f, u, half, base, spring, curve, level, 0.232, roseLight);
  if (level >= 2) {
    for (let i = -4; i <= 4; i++) {
      const x = u + 0.19 * i;
      face(o, 'door', f, x - 0.016, x + 0.015, base + 0.06, spring - 0.03, -depth + 0.014, iron);
    }
    face(
      o,
      'door',
      f,
      u - 0.031,
      u + 0.026,
      base + 0.03,
      spring + half - 0.04,
      -depth + 0.017,
      iron,
    );
    for (const dx of [-0.22, 0.22]) {
      strip(
        o,
        'metal',
        f,
        u + dx - 0.047,
        u + dx + 0.047,
        base + 1.03,
        base + 1.2,
        -depth,
        -depth + 0.08,
        iron,
      );
    }
  }
}

function narrows(o, f, u, y, width, narrow, height, level) {
  for (const sign of [-1, 1])
    thinWindow(o, f, u + sign * width * 0.25, y, narrow, height, level, limed);
  if (level >= 2) {
    strip(
      o,
      'limestone',
      f,
      u - width * 0.65,
      u + width * 0.65,
      y - 0.23,
      y - 0.03,
      -0.018,
      0.21,
      limed,
    );
    strip(
      o,
      'trim',
      f,
      u - width * 0.67,
      u + width * 0.67,
      y + height + 0.11,
      y + height + 0.31,
      -0.018,
      0.22,
      rose,
    );
  }
}

function ribVault(o, x0, x1, z0, z1, base, raise, level, tint) {
  const n = [4, 7, 13, 20][level];
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n,
      x = x0 + a * (x1 - x0),
      xx = x0 + b * (x1 - x0);
    const y = base + raise * Math.sin(a * Math.PI),
      yy = base + raise * Math.sin(b * Math.PI);
    quad4(o, 'roof', P(x, y, z1), P(xx, yy, z1), P(xx, yy, z0), P(x, y, z0), tint);
    if (i > 0) tri(o, 'limestone', P(x, base, z1), P(xx, yy, z1), P(x, y, z1), stone);
    if (i < n - 1) tri(o, 'limestone', P(x, base, z1), P(xx, base, z1), P(xx, yy, z1), stone);
    if (i > 0) tri(o, 'limestone', P(x, y, z0), P(xx, yy, z0), P(x, base, z0), stone);
    if (i < n - 1) tri(o, 'limestone', P(xx, yy, z0), P(xx, base, z0), P(x, base, z0), stone);
  }
}

function templeMass(o, level) {
  const top = naveHeight,
    z = -36.212,
    portalReturn = frontZ - 0.82,
    porticoReturn = frontZ - 3.12;
  poly(
    o,
    'stone',
    [
      [-20.043, z],
      [4.743, z],
      [4.743, -7.133],
      [13.107, -7.133],
      [13.107, portalReturn],
      [left, portalReturn],
      [left, porticoReturn],
      [-20.041, porticoReturn],
    ],
    -4.69,
    top,
    stone,
  );
  ribVault(o, -15.37, 4.5, z + 0.14, portalReturn - 0.11, top - 0.038, 2.79, level, turretRoof);
  const front = edge([left, frontZ], [entrySpan[0], frontZ]);
  const opposite = edge([entrySpan[1], frontZ], [right, frontZ]);
  const endFaces = [front, opposite];
  for (const f of endFaces) face(o, 'stone', f, 0, f.length, -4.59, naveHeight, 0, stone);
  const f = edge([right, frontZ], [right, portalReturn]);
  face(o, 'stone', f, 0, f.length, -4.86, naveHeight, 0, stone);
  if (level === 0) return;
  for (const f of endFaces) {
    narrows(o, f, f.length * 0.5, 7.14, 2.06, 0.62, 1.79, level);
    if (level >= 2) {
      for (const u of [0.31, f.length - 0.29]) {
        strip(o, 'stone', f, u - 0.145, u + 0.145, 0.1, 17.09, -0.042, 0.095, stain);
      }
    }
  }
  const naveSides = [
    edge([-20.041, z + 0.025], [-20.04, 21.88]),
    edge([13.107, 21.88], [13.107, -7.125]),
    edge([4.743, -7.126], [4.743, z + 0.025]),
  ];
  for (const f of naveSides) {
    strip(o, 'limestone', f, 0, f.length, 16.61, 17.21, -0.22, 0.23, limed);
    if (level >= 2) {
      for (const u of [0.18, 0.48, 0.72, 0.9]) {
        const x = u * f.length;
        thinWindow(o, f, x, 11.83, 0.76, 1.78, level);
        if (u < 0.9) strip(o, 'stone', f, x + 1.45, x + 2.14, 0, 15.92, -0.07, 0.55, stain);
      }
    }
  }
  for (const [x, z] of [
    [-16.93, -32.06],
    [1.96, -32.04],
  ]) {
    slab(o, 'stone', x - 0.89, x + 0.89, z - 1.03, z + 1.03, 15.98, 19.05, warm);
    slab(o, 'limestone', x - 0.94, x + 0.94, z - 1.09, z + 1.09, 18.88, 19.17, limed);
  }
}

function sculptFrame(o, f, x, y, level, h, ornately = true) {
  for (const [w, division, tint] of [
    [0.241, 0, rose],
    [0.198, 0.44, roseLight],
    [0.271, 1, limed],
  ]) {
    const yy = y + h * division;
    strip(o, 'trim', f, x - w, x + w, yy, yy + 0.145, 0.044, 0.36, tint);
  }
  strip(o, 'trim', f, x - 0.164, x + 0.164, y + 0.115, y + h - 0.041, 0.043, 0.253, limed);
  if (level >= 2 && ornately) {
    for (const t of [0.23, 0.42, 0.62, 0.8]) {
      const yy = y + h * t;
      const f0 = [
        f.P(x - 0.108, yy, 0.255),
        f.P(x, yy - 0.096, 0.301),
        f.P(x + 0.105, yy, 0.255),
        f.P(x, yy + 0.104, 0.335),
      ];
      quad4(o, 'trim', ...f0, roseLight);
    }
  }
}
function relief(o, f, u, y, w, h, level) {
  const count = [0, 6, 10, 14][level];
  if (!count) return;
  const outline = (i) => {
    const a = (i / count) * Math.PI * 2;
    return f.P(u + w * Math.cos(a), y + h * Math.sin(a), 0.178);
  };
  fan(
    o,
    'trim',
    Array.from({ length: count }, (_, i) => outline(i)),
    roseLight,
  );
  if (level >= 2) {
    const p = f.P(u, y, 0.228);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const reach = f.P(u + w * 0.49 * Math.cos(a), y + h * 0.63 * Math.sin(a), 0.292);
      const lead = f.P(u + w * 0.24 * Math.cos(a + 0.29), y + h * 0.39 * Math.sin(a + 0.29), 0.331);
      tri(o, 'trim', p, reach, lead, limed);
    }
  }
}

function carvedFacade(o, level) {
  const f = edge([entrySpan[0], frontZ], [entrySpan[1], frontZ]),
    u = f.length * 0.5;
  paneledOpening(o, f, u, 1.51, 0.23, 3.78, 17.82, level, stone, 0.64);
  const cornice = [
    [0.22, 0.14],
    [5.91, 0.22],
    [10.24, 0.21],
    [13.86, 0.21],
    [17.48, 0.31],
  ];
  for (const [i, [y, h]] of cornice.entries()) {
    if (level > 0 || i % 2 === 0)
      strip(o, 'trim', f, 0.08, f.length - 0.08, y, y + h, -0.03, 0.38, roseLight);
  }
  const crown = Array.from({ length: [4, 7, 12, 17][level] + 1 }, (_, i) => i);
  const steps = crown.length - 1;
  for (let i = 1; i < crown.length; i++) {
    const a = (i - 1) / steps,
      b = i / steps,
      v = a * f.length,
      w = b * f.length;
    const y = 17.72 + 1.97 * Math.sin(Math.PI * a),
      h = 17.72 + 1.97 * Math.sin(Math.PI * b);
    quad4(o, 'stone', f.P(v, 17.54), f.P(w, 17.54), f.P(w, h), f.P(v, y), stone);
    quad4(
      o,
      'limestone',
      f.P(v, y - 0.103, 0.018),
      f.P(w, h - 0.103, 0.018),
      f.P(w, h + 0.165, 0.16),
      f.P(v, y + 0.165, 0.16),
      limed,
    );
    quad4(
      o,
      'stone',
      f.P(w, 16.945, -0.47),
      f.P(v, 16.945, -0.47),
      f.P(v, y, -0.47),
      f.P(w, h, -0.47),
      warm,
    );
    quad4(o, 'limestone', f.P(v, y), f.P(w, h), f.P(w, h, -0.48), f.P(v, y, -0.48), limed);
  }
  for (const [k, w] of [
    [0.71, 0.08],
    [0.52, 0.04],
    [0.32, 0.0],
  ]) {
    if (level === 0 && k < 0.6) continue;
    strip(
      o,
      'limestone',
      f,
      u - 2.0 - k * 0.18,
      u + 2.0 + k * 0.18,
      w - 0.12,
      w + 0.108,
      0,
      k,
      limed,
    );
  }
  if (level >= 1) {
    opening(o, f, u, 10.71, 2.05, 2.8, {
      head: 'round',
      frameWidth: level >= 2 ? 0.14 : 0.075,
      frameSlot: 'limestone',
      glassSlot: 'glass',
      frame: limed,
      glass: pane,
      d: 0.145,
    });
    for (const [y, h] of [
      [0.38, 5.42],
      [6.21, 3.9],
      [10.52, 3.17],
      [14.12, 3.14],
    ]) {
      for (const x of [0.62, 1.75, f.length - 1.75, f.length - 0.62])
        sculptFrame(o, f, x, y, level, h);
    }
    for (const sign of [-1, 1]) {
      for (const [y, w, h] of [
        [7.27, 0.39, 0.68],
        [11.36, 0.37, 0.64],
        [15.32, 0.4, 0.63],
      ]) {
        opening(o, f, u + sign * 2.49, y, w * 1.37, h * 1.7, {
          head: 'round',
          frameWidth: level >= 2 ? 0.061 : 0,
          frameSlot: 'trim',
          glassSlot: 'trim',
          frame: roseLight,
          glass: rose,
          d: 0.151,
        });
        if (level >= 2) relief(o, f, u + sign * 2.49, y + h * 0.55, w * 0.44, h * 0.57, level);
      }
    }
    relief(o, f, u, 8.03, 0.99, 1.14, level);
    relief(o, f, u, 15.62, 1.19, 0.98, level);
    if (level >= 2) {
      for (const dx of [-0.52, -0.24, 0.04, 0.31, 0.61])
        face(o, 'metal', f, u + dx - 0.018, u + dx + 0.017, 10.76, 12.7, 0.175, iron);
      for (const y of [11.31, 11.89, 12.43])
        face(o, 'metal', f, u - 0.69, u + 0.69, y - 0.021, y + 0.022, 0.179, iron);
      for (const y of [6.49, 9.65, 14.51, 16.9]) {
        for (const dx of [-0.73, -0.36, 0, 0.36, 0.73]) relief(o, f, u + dx, y, 0.105, 0.16, level);
      }
    }
  }
}

function tower(o, level, center) {
  const [x, z] = center,
    base = 17.29,
    r = 3.4,
    top = 25.88;
  const line = [
    [x - r, z + r],
    [x + r, z + r],
    [x + r, z - r],
    [x - r, z - r],
  ];
  slab(o, 'stone', x - r, x + r, z - r, z + r, -3.87, base, stone);
  for (const [i, [y, h, p, tint]] of [
    [16.69, 0.22, 0.21, rose],
    [17.06, 0.23, 0.24, limed],
    [top - 0.14, 0.24, 0.2, roseLight],
    [top + 0.16, 0.22, 0.27, limed],
  ].entries()) {
    if (level > 0 || i % 2 === 1)
      slab(o, 'limestone', x - r - p, x + r + p, z - r - p, z + r + p, y, y + h, tint);
  }
  for (let i = 0; i < line.length; i++) {
    const f = edge(line[i], line[(i + 1) % line.length]),
      u = f.length * 0.5;
    const curve = arch(o, f, u, 1.15, base + 0.19, top - 2.02, top, level, warm, 0.58);
    if (level >= 1) {
      archBorder(o, f, u, 1.15, base + 0.19, top - 2.02, curve, level, 0.196, limed);
      for (const dx of [-2.07, 2.07]) {
        opening(o, f, u + dx, base + 1.12, 0.56, 4.91, {
          head: 'round',
          frameWidth: level >= 2 ? 0.095 : 0,
          frameSlot: 'trim',
          glassSlot: 'glass',
          frame: roseLight,
          glass: pane,
          d: 0.072,
        });
      }
    }
    if (level >= 2) {
      for (const p of [0.34, f.length - 0.34])
        sculptFrame(o, f, p, base + 0.16, level, top - base - 0.47, false);
      for (const dx of [-1.57, 1.57])
        sculptFrame(o, f, u + dx, base + 0.27, level, top - base - 0.68, false);
    }
  }
  const rot = Math.PI / 8,
    p = [
      [top + 0.32, 3.25],
      [top + 0.7, 3.27],
      [top + 1.56, 2.99],
      [top + 2.34, 2.47],
      [top + 2.91, 1.7],
      [top + 3.28, 1.02],
      [top + 3.45, 0.46],
    ];
  turn(
    o,
    'roof',
    center,
    level === 0 ? [p[0], p[2], p[4], p[6]] : p,
    [8, 14, 24, 36][level],
    white,
    { rotation: rot },
  );
  if (level >= 2) {
    const count = level === 2 ? 22 : 29;
    for (let j = 1; j < p.length - 1; j++) {
      const [y, r] = p[j],
        [yy, rr] = p[j + 1],
        [prev, pr] = p[j - 1],
        dy = 0.3 * Math.min(yy - y, y - prev);
      const q = (angle, hh, rad) => P(x + Math.cos(angle) * rad, hh, z + Math.sin(angle) * rad);
      for (let k = 0; k < count; k++) {
        const a = rot + ((k + (j % 2) * 0.5) * 2 * Math.PI) / count,
          step = (0.69 * Math.PI) / count;
        const a0 = q(a - step, y, r + 0.027),
          a1 = q(a, y - dy, r + (pr - r) * (dy / (y - prev)) + 0.033),
          a2 = q(a + step, y, r + 0.027),
          a3 = q(a, y + dy, r + (rr - r) * (dy / (yy - y)) + 0.033);
        quad4(o, 'roof', a3, a2, a1, a0, blue);
      }
    }
  }
  const y = top + 3.42;
  turn(
    o,
    'trim',
    center,
    [
      [y, 0.58],
      [y + 0.21, 0.58],
      [y + 0.45, 0.44],
      [y + 1.43, 0.43],
      [y + 1.54, 0.56],
      [y + 1.87, 0.48],
      [y + 2.1, 0.08],
    ],
    8,
    limed,
    { rotation: rot },
  );
  if (level >= 1) {
    beam(o, 'metal', P(x, y + 2.07, z), P(x, y + 2.88, z), 0.051, 0.05, iron);
    beam(o, 'metal', P(x - 0.29, y + 2.58, z), P(x + 0.29, y + 2.58, z), 0.05, 0.053, iron);
  }
  turn(
    o,
    'metal',
    center,
    [
      [base + 1.71, 0.6],
      [base + 1.96, 0.56],
      [base + 2.32, 0.38],
      [base + 2.76, 0.3],
      [base + 2.87, 0.044],
    ],
    [6, 8, 12, 16][level],
    iron,
    { capBottom: true },
  );
}

function attachedPortico(o, level) {
  const x0 = -20.04,
    x1 = left,
    z = frontZ - 0.045,
    top = 11.76;
  const f = edge([x0, z], [x1, z]);
  face(o, 'limestone', f, 0, f.length, -2.85, 5.15, -2.89, rgb('706e5d'));
  const n = 2;
  for (let i = 0; i < n; i++) {
    const length = f.length / n,
      bay = { length, P: (u, y, d) => f.P(i * length + u, y, d) };
    const u = length * 0.5,
      half = length * 0.396;
    const c = arch(o, bay, u, half, -2.73, 2.5, top, level, stone, 1.1);
    if (level >= 1) archBorder(o, bay, u, half, 0.14, 2.5, c, level, 0.138, limed);
  }
  slab(o, 'limestone', x0, x1, z - 3.2, z, top - 0.14, top + 0.24, limed);
  const f0 = edge([x0, z - 1.14], [x0, z]);
  face(o, 'stone', f0, 0, f0.length, -2.84, top, 0, warm);
}
function rosary(o, level) {
  const x0 = right,
    x1 = 26.965,
    z0 = -7.131,
    z1 = frontZ - 0.027,
    h = 11.81;
  poly(
    o,
    'stone',
    [
      [x0, z0],
      [x1, z0],
      [x1, z1 - 0.55],
      [x0, z1 - 0.55],
    ],
    -5.06,
    h,
    chapelStone,
  );
  const f = edge([x0, z1], [x1, z1]),
    u = 8.17;
  face(o, 'stone', f, 0, f.length, -5.05, -3.19, 0, chapelStone);
  paneledOpening(o, f, u, 1.05, 0.1, 3.29, 12.34, level, chapelStone, 0.48);
  strip(o, 'limestone', f, 0, f.length, 11.71, 12.25, -0.58, 0.21, limed);
  const side = edge([x1, z1], [x1, z0]);
  face(o, 'stone', side, 0, 0.55, -5.06, h, 0, chapelStone);
  const center = chapel;
  const profile = [
    [11.76, 4.47],
    [12.19, 4.66],
    [12.48, 4.51],
    [14.78, 4.41],
    [14.94, 4.56],
    [15.17, 4.53],
  ];
  turn(
    o,
    'plaster',
    center,
    level === 0 ? [profile[0], profile[3], profile[5]] : profile,
    8,
    mortar,
    { rotation: Math.PI / 8 },
  );
  const cap = [
    [15.15, 4.55],
    [15.39, 4.55],
    [16.02, 4.07],
    [16.62, 3.35],
    [17.09, 2.12],
    [17.32, 0.78],
    [17.37, 0.07],
  ];
  turn(
    o,
    'roof',
    center,
    level === 0 ? cap.filter((_, i) => i % 2 === 0) : cap,
    [10, 18, 30, 42][level],
    roof,
  );
  const [x, z] = [24.79, 23.16],
    r = 1.54,
    b = 12.53,
    t = 17.66;
  slab(o, 'stone', x - r - 0.2, x + r + 0.2, z - r - 0.31, z + r + 0.31, 10.78, b, stain);
  const ring = [
    [x - r, z + r],
    [x + r, z + r],
    [x + r, z - r],
    [x - r, z - r],
  ];
  for (let i = 0; i < 4; i++) {
    const q = edge(ring[i], ring[(i + 1) % 4]),
      mid = q.length * 0.5;
    arch(o, q, mid, 0.77, b, 16.12, t, level, warm, 0.3);
  }
  slab(
    o,
    'limestone',
    x - r - 0.13,
    x + r + 0.13,
    z - r - 0.19,
    z + r + 0.18,
    t - 0.06,
    t + 0.19,
    limed,
  );
  turn(
    o,
    'roof',
    [x, z],
    [
      [t + 0.18, 1.32],
      [t + 0.3, 1.17],
      [t + 0.72, 0.59],
      [t + 0.84, 0.07],
    ],
    8,
    roofShade,
  );
  if (level >= 1) {
    strip(o, 'trim', f, u - 1.57, u + 1.57, 5.1, 5.41, -0.008, 0.29, limed);
    strip(o, 'trim', f, u - 1.45, u + 1.45, 8.18, 8.47, -0.016, 0.24, limed);
    opening(o, f, u, 5.7, 2.29, 2.33, {
      head: 'round',
      frameWidth: 0.137,
      frameSlot: 'trim',
      glassSlot: 'trim',
      frame: limed,
      glass: rose,
      d: 0.116,
    });
    const finial = [f.P(u - 1.55, 8.48, 0.074), f.P(u + 1.55, 8.48, 0.074), f.P(u, 9.45, 0.103)];
    tri(o, 'trim', ...finial, limed);
    relief(o, f, u, 6.82, 0.54, 0.76, level);
  }
  if (level >= 2) {
    const drum = Array.from({ length: 8 }, (_, i) => {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      return [center[0] + 4.43 * Math.cos(a), center[1] + 4.43 * Math.sin(a)];
    }).reverse();
    for (let i = 0; i < 8; i++) {
      const f = edge(drum[i], drum[(i + 1) % 8]),
        u = f.length * 0.5;
      thinWindow(o, f, u, 12.66, 1.06, 1.67, level, limed);
    }
    for (const u of [4.05, 11.84, 21.54]) {
      thinWindow(o, side, u, 6.69, 0.81, 1.91, level, limed);
    }
  }
}
export function buildLevel(out, level) {
  templeMass(out, level);
  attachedPortico(out, level);
  carvedFacade(out, level);
  tower(out, level, towerWest);
  tower(out, level, towerEast);
  rosary(out, level);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
