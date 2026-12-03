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
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  carving: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.94 },
  tile: { slot: 'trim', graph: 'tile_flat', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.84 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark door and window panes',
    roughness: 0.76,
  },
};
const [cream, limed, chalk, gold, coral, terracotta, red, wood, iron, ochre, dark, roof] = [
  'e0ca93',
  'd3be97',
  'efe1c6',
  'd7ae70',
  'b86653',
  'b05245',
  '963d35',
  '654733',
  '625244',
  'ba8849',
  '334247',
  '8c8275',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const Q = ([x, z]) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const edge = (a, b) => wallFace(Q(a), Q(b));
const poly = (o, s, coords, y, z, c) =>
  extrude(withFootprintCaps(o), s, outwardRing(coords.map(Q)), y, z, c, { bottom: true });
const box = (o, s, w, e, n, z, y, yy, c) =>
  poly(
    o,
    s,
    [
      [w, n],
      [w, z],
      [e, z],
      [e, n],
    ],
    y,
    yy,
    c,
  );
const panel = (o, s, f, a, b, y, yy, d, c) =>
  quad4(o, s, f.P(a, y, d), f.P(b, y, d), f.P(b, yy, d), f.P(a, yy, d), c);
const block = (o, s, f, a, b, y, yy, d, dd, c) =>
  fbox(o, s, f, a, b, y, yy, d, dd, c, { bottom: true });
const turn = (o, s, point, profile, n, tint, opts) =>
  lathe(
    o,
    s,
    Q(point),
    profile.map(([y, r, rz]) => [y, r, rz ?? r]),
    n,
    tint,
    opts,
  );
const { frontZ, left, right, dome, tower } = site;
const trimSpan = [-5.18, 3.16];
const frontWall = edge([trimSpan[0], frontZ], [trimSpan[1], frontZ]);
const facadeScale = 1.085;
const front = { ...frontWall, P: (u, y, d) => frontWall.P(u, y * facadeScale, d) };
const span = front.length;

function archedWall(o, f, u, half, base, spring, top, level, tint, rim = 0.12) {
  panel(o, 'plaster', f, 0, u - half, base, top, 0, tint);
  panel(o, 'plaster', f, u + half, f.length, base, top, 0, tint);
  const arch = roundArch(half, [2, 4, 8, 12][level]);
  for (let i = 1; i < arch.length; i++) {
    const [a, y] = arch[i - 1],
      [b, yy] = arch[i];
    quad4(
      o,
      'plaster',
      f.P(u + a, spring + y),
      f.P(u + b, spring + yy),
      f.P(u + b, top),
      f.P(u + a, top),
      tint,
    );
    if (level < 1) continue;
    quad4(
      o,
      'stone',
      f.P(u + b, spring + yy),
      f.P(u + a, spring + y),
      f.P(u + a, spring + y, -0.31),
      f.P(u + b, spring + yy, -0.31),
      limed,
    );
  }
  if (level < 1) return;
  if (level === 1) {
    const scale = 1 + rim / half;
    for (const sign of [-1, 1]) {
      const edge = u + sign * half;
      panel(o, 'carving', f, edge - rim * 0.5, edge + rim * 0.5, base, spring, 0.062, gold);
    }
    for (let i = 1; i < arch.length; i++) {
      const [a, y] = arch[i - 1],
        [b, yy] = arch[i];
      quad4(
        o,
        'carving',
        f.P(u + a, spring + y, 0.063),
        f.P(u + b, spring + yy, 0.063),
        f.P(u + b * scale, spring + yy * scale, 0.063),
        f.P(u + a * scale, spring + y * scale, 0.063),
        chalk,
      );
    }
    return;
  }
  for (const [v, outer] of [
    [u - half, u - half - rim],
    [u + half, u + half + rim],
  ]) {
    block(
      o,
      'carving',
      f,
      Math.min(v, outer),
      Math.max(v, outer),
      base,
      spring,
      -0.16,
      0.093,
      gold,
    );
  }
  const path = [
    f.P(u - half, base, 0.075),
    ...arch.map(([a, y]) => f.P(u + a, spring + y, 0.075)),
    f.P(u + half, base, 0.075),
  ];
  beamPath(o, 'carving', path, rim, 0.12, chalk);
}

function insetRound(o, f, u, y, rx, ry, level, surround) {
  const n = 8,
    point = (j, scale, d) => {
      const a = (j / n) * Math.PI * 2 + Math.PI / n;
      return f.P(u + rx * scale * Math.cos(a), y + ry * scale * Math.sin(a), d);
    };
  fan(
    o,
    'glass',
    Array.from({ length: n }, (_, i) => point(i, 0.92, 0.072)),
    dark,
  );
  for (let i = 0; i < n; i++) {
    quad4(
      o,
      'carving',
      point(i, 1.24, 0.104),
      point(i + 1, 1.24, 0.104),
      point(i + 1, 0.88, 0.235),
      point(i, 0.88, 0.235),
      surround,
    );
    if (level < 2) continue;
    quad4(
      o,
      'tile',
      point(i, 1.37, 0.089),
      point(i + 1, 1.37, 0.089),
      point(i + 1, 1.235, 0.101),
      point(i, 1.235, 0.101),
      red,
    );
  }
  if (level >= 2) {
    beam(o, 'wood', f.P(u - rx * 0.7, y, 0.244), f.P(u + rx * 0.7, y, 0.244), 0.047, 0.045, wood);
    beam(o, 'wood', f.P(u, y - ry * 0.76, 0.242), f.P(u, y + ry * 0.76, 0.242), 0.05, 0.046, wood);
  }
}

function shoulders(o, level) {
  const bodyFront = frontZ - 0.66,
    wallTop = 11.65;
  const main = edge([trimSpan[1], frontZ], [right, frontZ]);
  const gap = edge([left, frontZ], [trimSpan[0], frontZ]);
  panel(o, 'plaster', main, 0, main.length, -1.3, 12.24, 0, cream);
  panel(o, 'plaster', gap, 0, gap.length, -1.3, 12.24, 0, cream);
  box(o, 'plaster', left, right, -15.6, bodyFront, -2.07, wallTop, cream);
  box(o, 'plaster', -9.365, left, -15.6, -4.931, -1.98, 10.76, limed);
  box(o, 'stone', right, 10.627, -15.603, -4.061, -1.92, 9.68, limed);
  quad4(
    o,
    'plaster',
    P(left, -1.26, bodyFront),
    P(left, -1.26, frontZ),
    P(left, 12.24, frontZ),
    P(left, 12.24, bodyFront),
    cream,
  );
  quad4(
    o,
    'plaster',
    P(right, -1.28, frontZ),
    P(right, -1.28, bodyFront),
    P(right, 12.24, bodyFront),
    P(right, 12.24, frontZ),
    cream,
  );
  const w = right - left,
    n = level < 2 ? 5 : 12;
  for (let i = 0; i < n; i++) {
    const x = left + (w * i) / n,
      xx = left + (w * (i + 1)) / n;
    const y = wallTop + 1.33 * Math.sin((i * Math.PI) / n),
      yy = wallTop + 1.33 * Math.sin(((i + 1) * Math.PI) / n);
    quad4(
      o,
      'stone',
      P(x, y, frontZ - 0.26),
      P(xx, yy, frontZ - 0.26),
      P(xx, yy, -15.6),
      P(x, y, -15.6),
      limed,
    );
    for (const [z, rear] of [
      [frontZ - 0.26, false],
      [-15.6, true],
    ]) {
      if (i > 0) {
        const t = [P(x, wallTop, z), P(xx, yy, z), P(x, y, z)];
        tri(o, 'stone', ...(rear ? t.toReversed() : t), limed);
      }
      if (i < n - 1) {
        const t = [P(x, wallTop, z), P(xx, wallTop, z), P(xx, yy, z)];
        tri(o, 'stone', ...(rear ? t.toReversed() : t), limed);
      }
    }
  }
  if (level === 0) return;
  for (const [x, sign] of [
    [left, -1],
    [right, 1],
  ]) {
    for (const z of [-2.9, 3.91, 9.66]) {
      const lo = sign === 1 ? x - 0.04 : x - 0.54,
        hi = sign === 1 ? x + 0.54 : x + 0.04;
      box(o, 'stone', lo, hi, z - 0.42, z + 0.43, -1.7, 9.21, limed);
      box(o, 'stone', lo + 0.06, hi - 0.06, z - 0.36, z + 0.37, 9.18, 10.87, cream);
    }
  }
  for (const f of [edge([right, frontZ], [right, -4.1]), edge([left, -4.93], [left, 11.04])]) {
    panel(o, 'tile', f, 0, f.length, -0.08, 0.16, 0.026, terracotta);
    block(o, 'stone', f, 0, f.length, 11.24, 11.52, -0.042, 0.137, cream);
    if (level >= 2) {
      for (const u of [f.length * 0.25, f.length * 0.69])
        opening(o, f, u, 8.45, 0.45, 1.1, {
          head: 'round',
          frameWidth: 0.065,
          frameSlot: 'stone',
          glassSlot: 'glass',
          frame: chalk,
          glass: dark,
          d: 0.041,
        });
    }
  }
}

function crest(o, level) {
  const mid = span * 0.5,
    f = front;
  const line = [
    [0, 11.65],
    [0.58, 11.69],
    [1.3, 11.84],
    [2.14, 11.95],
    [2.85, 12.19],
    [3.35, 12.65],
    [3.83, 12.76],
    [mid, 12.98],
    [4.58, 12.77],
    [5.02, 12.68],
    [5.46, 12.18],
    [6.24, 12.0],
    [7.1, 11.81],
    [7.76, 11.65],
    [span, 11.61],
  ];
  const profile = level === 0 ? line.filter((_, i) => i % 3 === 0 || i === line.length - 1) : line;
  for (let i = 1; i < profile.length; i++) {
    const [x, y] = profile[i - 1],
      [xx, yy] = profile[i];
    quad4(o, 'plaster', f.P(x, 11.33), f.P(xx, 11.33), f.P(xx, yy), f.P(x, y), coral);
    quad4(o, 'tile', f.P(x, y), f.P(xx, yy), f.P(xx, yy, -0.49), f.P(x, y, -0.49), terracotta);
  }
  if (level === 0) return;
  beamPath(
    o,
    'tile',
    profile.map(([x, y]) => f.P(x, y, 0.12)),
    0.14,
    0.16,
    red,
  );
  opening(o, f, mid, 11.59, 0.87, 1.14, {
    head: 'round',
    frameWidth: 0.08,
    frameSlot: 'carving',
    glassSlot: 'carving',
    frame: gold,
    glass: red,
    d: 0.123,
  });
  block(o, 'carving', f, mid - 0.09, mid + 0.09, 11.71, 12.42, 0.13, 0.248, chalk);
  const cross = [f.P(mid, 12.9, -0.14), f.P(mid, 14.09, -0.14)];
  beam(o, 'bronze', cross[0], cross[1], 0.064, 0.064, iron);
  beam(
    o,
    'bronze',
    f.P(mid - 0.42, 13.79, -0.14),
    f.P(mid + 0.42, 13.79, -0.14),
    0.06,
    0.065,
    iron,
  );
  if (level < 2) return;
  for (const [u, y] of [
    [0.62, 11.66],
    [1.38, 11.84],
    [2.26, 12.02],
    [3.23, 12.53],
    [5.02, 12.55],
    [6.04, 12.02],
    [7.04, 11.79],
    [7.74, 11.63],
  ]) {
    const p = f.P(u, y, 0.11),
      local = [p[0] * east[0] + p[2] * east[1], p[0] * south[0] + p[2] * south[1]];
    const r = 0.16;
    turn(
      o,
      'tile',
      local,
      [
        [p[1] - 0.06, r],
        [p[1] + 0.125, r * 0.93],
        [p[1] + 0.26, r * 0.72],
        [p[1] + 0.47, 0.035],
      ],
      level === 3 ? 8 : 5,
      terracotta,
    );
  }
}

function engaged(o, f, u, y, h, level, warmShaft = false) {
  const tint = warmShaft ? coral : level === 1 ? chalk : gold;
  block(o, 'tile', f, u - 0.27, u + 0.27, y, y + 0.16, 0.06, 0.34, red);
  block(o, 'carving', f, u - 0.19, u + 0.19, y + 0.143, y + h - 0.23, 0.1, 0.25, tint);
  block(
    o,
    'carving',
    f,
    u - 0.27,
    u + 0.27,
    y + h - 0.22,
    y + h - 0.018,
    0.08,
    0.36,
    warmShaft ? red : chalk,
  );
  if (level < 2) return;
  const beads = level === 3 ? 10 : 5;
  for (let i = 0; i < beads; i++) {
    const yy = y + 0.24 + ((h - 0.45) * (i + 0.5)) / beads;
    const d = 0.066 + 0.019 * (i % 3);
    const corners = [
      f.P(u - 0.115, yy, 0.255),
      f.P(u - 0.032, yy - 0.101, 0.263),
      f.P(u + 0.112, yy, 0.26),
      f.P(u + 0.032, yy + 0.1, 0.288),
    ];
    const center = f.P(u, yy, 0.3 + d);
    for (let k = 0; k < corners.length; k++)
      tri(
        o,
        'carving',
        center,
        corners[k],
        corners[(k + 1) % corners.length],
        i % 3 === 0 ? chalk : gold,
      );
  }
}

function altarpiece(o, level) {
  const f = front,
    mid = span * 0.5,
    half = 1.054;
  archedWall(o, f, mid, half, -0.23, 2.87, 11.34, level, coral, 0.22);
  doorPanel(o, f, mid, half, 0.24, 2.87, level, -0.53);
  for (const [i, depth] of [0.97, 0.71, 0.47].entries()) {
    box(
      o,
      'stone',
      trimSpan[0] + 0.23 + i * 0.05,
      trimSpan[1] - 0.2 - i * 0.05,
      frontZ - 0.04,
      frontZ + depth,
      -0.12 + i * 0.12,
      0.121 + i * 0.102,
      i === 0 ? limed : cream,
    );
  }
  if (level >= 1) {
    for (const [y, thick] of [
      [0.38, 0.13],
      [4.37, 0.198],
      [7.16, 0.254],
      [9.15, 0.2],
      [11.27, 0.198],
    ]) {
      const depth = y === 7.16 ? 0.41 : 0.34;
      const segments =
        y === 7.16
          ? [
              [0.045, mid - 1.104],
              [mid + 1.104, span - 0.045],
            ]
          : [[0.045, span - 0.045]];
      for (const [a, b] of segments) {
        block(o, 'tile', f, a, b, y, y + thick, 0.02, depth, red);
        if (level >= 2)
          block(
            o,
            'carving',
            f,
            a + 0.048,
            b - 0.048,
            y + 0.011,
            y + 0.053,
            depth - 0.046,
            depth + 0.022,
            gold,
          );
      }
    }
    insetRound(o, f, mid, 7.72, 0.73, 0.95, level, chalk);
  }
  crest(o, level);
  if (level === 0) return;
  for (const [y, h] of [
    [0.55, 3.69],
    [4.61, 2.41],
    [7.45, 1.62],
    [9.43, 1.75],
  ]) {
    for (const x of [0.58, 1.75, span - 1.75, span - 0.58]) engaged(o, f, x, y, h, level);
  }
  for (const [x, y, h] of [
    [mid - 1.964, 2.18, 1.06],
    [mid + 1.964, 2.18, 1.06],
    [mid - 1.95, 5.48, 0.88],
    [mid + 1.95, 5.48, 0.9],
    [mid - 1.99, 8.5, 0.67],
    [mid + 1.99, 8.5, 0.67],
    [mid, 10.21, 0.84],
  ]) {
    const w = 0.34;
    block(o, 'carving', f, x - w, x + w, y - 0.09, y + 0.054, 0.045, 0.223, terracotta);
    opening(o, f, x, y, w * 1.57, h, {
      head: 'round',
      frameWidth: level === 1 ? 0 : 0.056,
      frameSlot: 'carving',
      glassSlot: 'carving',
      glass: red,
      frame: gold,
      d: 0.167,
    });
    if (level >= 2) {
      block(o, 'carving', f, x - 0.094, x + 0.094, y + 0.08, y + h * 0.58, 0.178, 0.285, chalk);
      const a = f.P(x, y + h * 0.72, 0.257),
        local = [a[0] * east[0] + a[2] * east[1], a[0] * south[0] + a[2] * south[1]];
      turn(
        o,
        'carving',
        local,
        [
          [(y + h * 0.66) * facadeScale, 0.089],
          [(y + h * 0.768) * facadeScale, 0.116],
          [(y + h * 0.84) * facadeScale, 0.048],
        ],
        level === 3 ? 7 : 5,
        chalk,
      );
    }
  }
  if (level < 2) return;
  plasterRelief(o, f, mid, level);
  const rounds = level === 3 ? 20 : 10;
  for (const edge of [1.02, span - 1.03]) {
    const path = Array.from({ length: rounds }, (_, i) => {
      const t = i / (rounds - 1);
      return f.P(
        edge + 0.21 * Math.sin(t * 7 * Math.PI),
        0.8 + 10.1 * t,
        0.244 + 0.025 * Math.cos(t * 3),
      );
    });
    beamPath(o, 'carving', path, 0.051, 0.088, gold);
    for (let k = 1; k < path.length - 1; k++) {
      const t = k / (rounds - 1),
        x = edge + 0.21 * Math.sin(t * 7 * Math.PI),
        y = 0.8 + 10.1 * t;
      for (const side of [-1, 1]) {
        const a = f.P(x, y, 0.258),
          b = f.P(x + side * 0.2, y + 0.157, 0.27),
          c = f.P(x + side * 0.088, y + 0.26, 0.284);
        tri(o, 'carving', ...(side > 0 ? [a, b, c] : [c, b, a]), chalk);
      }
    }
  }
}

function doorPanel(o, f, u, half, base, spring, level, depth) {
  const arch = roundArch(half, level < 2 ? 4 : 12);
  const outline = [
    [u - half, base],
    [u + half, base],
    ...arch.toReversed().map(([x, y]) => [u + x, spring + y]),
  ];
  fan(
    o,
    'wood',
    outline.map(([x, y]) => f.P(x, y, depth)),
    wood,
  );
  if (level >= 2) {
    panel(o, 'wood', f, u - 0.034, u + 0.031, base, spring + half - 0.04, depth + 0.018, iron);
    for (let i = -3; i <= 3; i++) {
      const x = u + i * half * 0.235;
      panel(
        o,
        'wood',
        f,
        x + 0.08,
        x + 0.108,
        base + 0.08,
        spring - 0.06,
        depth + 0.011,
        i % 3 === 0 ? ochre : dark,
      );
    }
  }
}

function plasterRelief(o, f, mid, level) {
  const n = level === 3 ? 11 : 6;
  for (const [dx, y, r] of [
    [-0.85, 5.14, 0.43],
    [0.85, 5.14, 0.43],
    [-1.07, 6.66, 0.31],
    [1.07, 6.66, 0.31],
    [-0.77, 9.65, 0.42],
    [0.77, 9.65, 0.42],
    [-0.83, 10.69, 0.42],
    [0.83, 10.69, 0.42],
    [-2.55, 1.36, 0.29],
    [2.55, 1.36, 0.29],
    [-2.43, 3.61, 0.35],
    [2.43, 3.61, 0.35],
    [-2.52, 6.48, 0.33],
    [2.52, 6.48, 0.33],
    [-1.54, 12.29, 0.33],
    [1.54, 12.29, 0.33],
  ]) {
    const sym = Math.sign(dx),
      oX = mid + dx;
    const path = Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1),
        a = t * Math.PI * 1.72,
        fade = (1 - 0.71 * t) * r;
      return f.P(oX + sym * fade * Math.cos(a), y + fade * Math.sin(a), 0.184 + 0.06 * (1 - t));
    });
    beamPath(o, 'carving', path, 0.069, 0.079, chalk);
    beam(
      o,
      'carving',
      f.P(oX + sym * r * 0.91, y - 0.11, 0.176),
      f.P(oX + sym * r * 1.29, y - 0.29, 0.16),
      0.078,
      0.093,
      gold,
    );
  }
  const shield = [
    [mid - 0.33, 5.7],
    [mid + 0.34, 5.7],
    [mid + 0.37, 6.28],
    [mid + 0.3, 6.45],
    [mid - 0.31, 6.45],
    [mid - 0.39, 6.21],
  ];
  fan(
    o,
    'carving',
    shield.map(([x, y]) => f.P(x, y, 0.173)),
    gold,
  );
  beamPath(
    o,
    'tile',
    shield.map(([x, y]) => f.P(x, y, 0.201)),
    0.058,
    0.073,
    terracotta,
    true,
  );
  for (const [u, y] of [
    [mid - 1.47, 10.42],
    [mid + 1.47, 10.42],
    [mid - 1.49, 7.85],
    [mid + 1.49, 7.85],
  ]) {
    const count = level === 3 ? 14 : 8;
    const point = (i, s, d) => {
      const a = (i / count) * Math.PI * 2;
      return f.P(u + Math.cos(a) * 0.3 * s, y + Math.sin(a) * 0.4 * s, d);
    };
    fan(
      o,
      'carving',
      Array.from({ length: count }, (_, i) => point(i, 0.87, 0.204)),
      red,
    );
    for (let i = 0; i < count; i++) {
      quad4(
        o,
        'carving',
        point(i, 1.08, 0.202),
        point(i + 1, 1.08, 0.202),
        point(i + 1, 0.82, 0.242),
        point(i, 0.82, 0.242),
        chalk,
      );
    }
    beamPath(
      o,
      'carving',
      [
        f.P(u - 0.115, y - 0.21, 0.244),
        f.P(u + 0.08, y - 0.13, 0.273),
        f.P(u + 0.089, y + 0.087, 0.279),
        f.P(u - 0.027, y + 0.19, 0.259),
      ],
      0.052,
      0.071,
      gold,
    );
  }
}

function missionHalls(o, level) {
  const w = 5.857,
    e = 10.625,
    n = -15.604,
    s = -4.063,
    y = 9.68,
    mid = (w + e) / 2,
    r = 1.02;
  quad4(o, 'tile', P(w, y, n), P(w, y, s), P(mid, y + r, s), P(mid, y + r, n), roof);
  quad4(o, 'tile', P(e, y, s), P(e, y, n), P(mid, y + r, n), P(mid, y + r, s), roof);
  tri(o, 'plaster', P(w, y, s), P(e, y, s), P(mid, y + r, s), cream);
  tri(o, 'plaster', P(e, y, n), P(w, y, n), P(mid, y + r, n), cream);
  if (level < 1) return;
  for (const f of [edge([w, s], [e, s]), edge([e, s], [e, n])]) {
    panel(o, 'tile', f, 0, f.length, 0.1, 0.32, 0.027, terracotta);
    for (const u of [f.length * 0.28, f.length * 0.72]) {
      opening(o, f, u, 6.08, 1.06, 1.3, {
        frameSlot: 'carving',
        glassSlot: 'glass',
        frameWidth: level === 3 ? 0.071 : 0,
        frame: gold,
        glass: dark,
      });
    }
  }
}

function towerSection(o, r, start, end, level, sides) {
  const rot = Math.PI / sides;
  const ring = Array.from({ length: sides }, (_, i) => {
    const a = rot + (i / sides) * Math.PI * 2;
    return [tower[0] + r * Math.cos(a), tower[1] + r * Math.sin(a)];
  }).reverse();
  for (let i = 0; i < ring.length; i++) {
    const face = edge(ring[i], ring[(i + 1) % sides]);
    const waves = sides === 4 ? 2 : 1,
      length = face.length / waves;
    const pt = (u) => [face.origin[0] + u * face.along[0], face.origin[1] + u * face.along[1]];
    for (let j = 0; j < waves; j++) {
      const f = wallFace(pt(j * length), pt((j + 1) * length));
      const u = f.length * 0.5,
        half = u * (sides === 4 ? 0.58 : 0.55);
      archedWall(o, f, u, half, start, end - 0.51 - half, end, level, coral, 0.102);
      if (level >= 2) {
        for (const x of [0.123, f.length - 0.127])
          engaged(o, f, x, start, end - start - 0.11, level === 3 ? 3 : 1, true);
      }
    }
  }
  const foot =
    level === 0
      ? [
          [start - 0.18, r + 0.14],
          [start, r],
        ]
      : [
          [start - 0.23, r + 0.12],
          [start - 0.077, r + 0.18],
          [start + 0.045, r],
          [start + 0.1, r],
        ];
  turn(o, 'tile', tower, foot, sides, terracotta, { rotation: rot });
  const trim =
    level === 0
      ? [
          [end - 0.11, r],
          [end + 0.26, r + 0.15],
        ]
      : [
          [end - 0.08, r],
          [end + 0.08, r + 0.15],
          [end + 0.25, r + 0.198],
          [end + 0.35, r - 0.052],
        ];
  turn(o, 'tile', tower, trim, sides, red, { rotation: rot });
  if (level < 2) return;
  for (let i = 0; i < sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2;
    const pos = [tower[0] + (r + 0.06) * Math.cos(a), tower[1] + (r + 0.06) * Math.sin(a)];
    turn(
      o,
      'carving',
      pos,
      [
        [end + 0.22, 0.137],
        [end + 0.36, 0.17],
        [end + 0.56, 0.137],
        [end + 0.8, 0.032],
      ],
      level === 3 ? 7 : 5,
      chalk,
    );
  }
}
function towerParts(o, level) {
  box(o, 'plaster', -9.393, -5.56, 11.063, frontZ, -1.35, 12.8, cream);
  box(o, 'tile', -9.52, -5.43, 10.97, frontZ + 0.06, 12.55, 12.89, terracotta);
  const f = edge([-9.393, frontZ], [-5.56, frontZ]);
  insetRound(o, f, f.length * 0.5, 2.89, 0.38, 0.38, level, terracotta);
  if (level >= 1) {
    for (const u of [0.18, f.length - 0.18]) {
      block(o, 'tile', f, u - 0.14, u + 0.14, -1, 12.72, 0, 0.104, terracotta);
      for (const y of [1.91, 7.02, 11.93])
        block(o, 'carving', f, u - 0.22, u + 0.22, y, y + 0.19, 0.031, 0.178, gold);
    }
  }
  towerSection(o, 2.59, 12.99, 17.42, level, 4);
  towerSection(o, 1.71, 17.83, 22.46, level, 8);
  turn(
    o,
    'tile',
    tower,
    [
      [22.7, 1.49],
      [22.82, 1.43],
      [26.21, 0.065],
    ],
    8,
    red,
    { rotation: Math.PI / 8 },
  );
  for (const [y, r] of [
    [13.84, 0.64],
    [19.19, 0.5],
  ]) {
    turn(
      o,
      'bronze',
      tower,
      [
        [y, r],
        [y + 0.19, r * 0.96],
        [y + 0.64, r * 0.58],
        [y + 0.89, r * 0.34],
      ],
      level === 0 ? 6 : level === 1 ? 9 : 15,
      iron,
      { capBottom: true },
    );
  }
  if (level >= 2) {
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      const point = (r, y) => P(tower[0] + r * Math.cos(a), y, tower[1] + r * Math.sin(a));
      beam(o, 'tile', point(1.43, 22.85), point(0.091, 26.17), 0.067, 0.078, ochre);
    }
  }
  beam(o, 'bronze', P(tower[0], 26.17, tower[1]), P(tower[0], 27.59, tower[1]), 0.062, 0.061, iron);
  beam(
    o,
    'bronze',
    P(tower[0] - 0.64, 27.13, tower[1]),
    P(tower[0] + 0.64, 27.13, tower[1]),
    0.065,
    0.062,
    iron,
  );
}

function cupola(o, level) {
  const profile = [
    [12.24, 3.47],
    [13.13, 3.66],
    [13.28, 3.66],
    [13.58, 3.33],
    [15.72, 3.29],
    [15.91, 3.55],
    [16.05, 3.57],
  ];
  turn(
    o,
    'plaster',
    dome,
    level === 0 ? [profile[0], profile[3], profile[4], profile[6]] : profile,
    8,
    coral,
    { rotation: Math.PI / 8 },
  );
  const bowl = [
    [16.05, 3.54],
    [16.11, 3.5],
    [16.77, 3.22],
    [17.56, 2.69],
    [18.22, 1.94],
    [18.76, 1.0],
    [18.91, 0.72],
  ];
  turn(
    o,
    'tile',
    dome,
    level === 0 ? bowl.filter((_, i) => i % 2 === 0) : bowl,
    [10, 18, 30, 44][level],
    terracotta,
    { rotation: Math.PI / 8 },
  );
  turn(
    o,
    'plaster',
    dome,
    [
      [18.91, 0.73],
      [19.31, 0.64],
      [20.24, 0.61],
      [20.42, 0.73],
    ],
    8,
    cream,
    { rotation: Math.PI / 8 },
  );
  turn(
    o,
    'tile',
    dome,
    [
      [20.42, 0.76],
      [20.69, 0.56],
      [20.91, 0.135],
    ],
    8,
    terracotta,
    { rotation: Math.PI / 8 },
  );
  if (level === 0) return;
  const ring = Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    return [dome[0] + 3.32 * Math.cos(a), dome[1] + 3.32 * Math.sin(a)];
  }).reverse();
  for (let i = 0; i < ring.length; i++) {
    const f = edge(ring[i], ring[(i + 1) % ring.length]);
    if (i % 2 === 0) {
      opening(o, f, f.length * 0.5, 13.84, 0.8, 1.55, {
        head: 'round',
        frameWidth: level === 1 ? 0 : 0.115,
        frameSlot: 'carving',
        glassSlot: 'glass',
        frame: chalk,
        glass: dark,
        d: 0.052,
      });
    }
    if (level < 2) continue;
    const a = Math.PI * 0.25 * i + Math.PI / 8;
    const path = bowl.map(([y, r]) =>
      P(dome[0] + (r + 0.028) * Math.cos(a), y + 0.045, dome[1] + (r + 0.028) * Math.sin(a)),
    );
    beamPath(o, 'tile', path, 0.115, 0.088, gold);
  }
  beam(o, 'bronze', P(dome[0], 20.9, dome[1]), P(dome[0], 21.74, dome[1]), 0.049, 0.052, iron);
  beam(
    o,
    'bronze',
    P(dome[0] - 0.28, 21.44, dome[1]),
    P(dome[0] + 0.28, 21.44, dome[1]),
    0.055,
    0.051,
    iron,
  );
}

export function buildLevel(out, level) {
  shoulders(out, level);
  altarpiece(out, level);
  missionHalls(out, level);
  towerParts(out, level);
  cupola(out, level);
}
export const buildSkyline = (out) => buildLevel(out, 0);
export const buildDistrict = (out) => buildLevel(out, 1);
export const buildStreet = (out) => buildLevel(out, 2);
export const buildCloseup = (out) => buildLevel(out, 3);
export const buildMaster = buildCloseup;
