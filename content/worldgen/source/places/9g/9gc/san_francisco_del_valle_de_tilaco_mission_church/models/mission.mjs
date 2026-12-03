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
  'e1d9c4',
  'c7c0ad',
  'efe1c6',
  'd7ae70',
  '9c8058',
  'ad644e',
  '865d42',
  '654733',
  '625244',
  'ba8849',
  '373c38',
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
const trimSpan = [-2.99, 4.56];
const frontWall = edge([trimSpan[0], frontZ], [trimSpan[1], frontZ]);
const facadeScale = 1.046;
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
  for (const side of [-1, 1]) {
    const v = u + side * half;
    const a = [f.P(v, base), f.P(v, base, -0.31), f.P(v, spring, -0.31), f.P(v, spring)];
    quad4(o, 'stone', ...(side < 0 ? a : a.toReversed()), limed);
  }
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
  const n = f === front ? 4 : 8,
    point = (j, scale, d) => {
      const a = (j / n) * Math.PI * 2 + (f === front ? 0 : Math.PI / n);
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
  const frontLine = frontZ - 0.69,
    h = 11.1;
  const p0 = edge([left, frontZ], [trimSpan[0], frontZ]),
    p1 = edge([trimSpan[1], frontZ], [right, frontZ]);
  panel(o, 'plaster', p0, 0, p0.length, -0.86, 10.93, 0, chalk);
  panel(o, 'plaster', p1, 0, p1.length, -0.96, 10.93, 0, chalk);
  box(o, 'plaster', left, right, -12.94, frontLine, -1.53, h, chalk);
  const apse = [
    [-4.275, -12.89],
    [-4.275, -15.673],
    [-2.762, -17.972],
    [2.703, -17.972],
    [4.628, -16.036],
    [4.628, -12.89],
  ];
  poly(o, 'stone', apse, -1.54, 10.34, limed);
  box(o, 'plaster', -8.507, left, -12.303, -3.53, -1.43, 9.98, cream);
  box(o, 'plaster', right, 10.146, -12.985, -3.49, -1.32, 10.38, chalk);
  quad4(
    o,
    'plaster',
    P(left, -0.86, frontLine),
    P(left, -0.86, frontZ),
    P(left, 10.93, frontZ),
    P(left, 10.93, frontLine),
    cream,
  );
  quad4(
    o,
    'plaster',
    P(right, -0.86, frontZ),
    P(right, -0.86, frontLine),
    P(right, 10.93, frontLine),
    P(right, 10.93, frontZ),
    chalk,
  );
  const n = level < 2 ? 4 : 13,
    w = right - left;
  for (let i = 0; i < n; i++) {
    const x = left + (w * i) / n,
      xx = left + (w * (i + 1)) / n,
      y = h + 1.36 * Math.sin((Math.PI * i) / n),
      yy = h + 1.36 * Math.sin((Math.PI * (i + 1)) / n);
    quad4(
      o,
      'plaster',
      P(x, y, frontZ - 0.216),
      P(xx, yy, frontZ - 0.216),
      P(xx, yy, -12.94),
      P(x, y, -12.94),
      limed,
    );
    for (const [z, reverse] of [
      [frontZ - 0.216, false],
      [-12.94, true],
    ]) {
      if (i > 0) {
        const triPoints = [P(x, h, z), P(xx, yy, z), P(x, y, z)];
        tri(o, 'stone', ...(reverse ? triPoints.toReversed() : triPoints), cream);
      }
      if (i < n - 1) {
        const triPoints = [P(x, h, z), P(xx, h, z), P(xx, yy, z)];
        tri(o, 'stone', ...(reverse ? triPoints.toReversed() : triPoints), cream);
      }
    }
  }
  if (level === 0) return;
  for (const [f, tint] of [
    [p0, dark],
    [p1, terracotta],
  ]) {
    opening(o, f, f.length * 0.52, 4.54, 0.61, 1.26, {
      head: 'round',
      frameWidth: level >= 2 ? 0.082 : 0,
      frameSlot: 'carving',
      glassSlot: 'glass',
      frame: tint,
      glass: dark,
      d: 0.046,
    });
    panel(o, 'tile', f, 0, f.length, -0.04, 0.18, 0.025, terracotta);
  }
  for (const [x, sign] of [
    [left, -1],
    [right, 1],
  ]) {
    const f = sign === 1 ? edge([x, frontZ - 0.7], [x, -3.51]) : edge([x, -3.51], [x, 11.104]);
    panel(o, 'tile', f, 0, f.length, -0.045, 0.16, 0.017, terracotta);
    block(o, 'stone', f, 0, f.length, 10.62, 10.86, -0.05, 0.12, limed);
    if (level >= 2) {
      for (const [i, u] of [f.length * 0.26, f.length * 0.57, f.length * 0.8].entries()) {
        block(o, 'stone', f, u - 0.33, u + 0.33, -0.62, 8.53, -0.06, 0.38, cream);
        block(o, 'stone', f, u - 0.26, u + 0.26, 8.53, 9.71, -0.06, 0.29, limed);
        if (i < 2)
          opening(o, f, u + 0.65, 7.92, 0.37, 0.78, {
            head: 'round',
            frameWidth: 0.053,
            frameSlot: 'stone',
            glassSlot: 'glass',
            frame: chalk,
            glass: dark,
            d: 0.024,
          });
      }
    }
  }
}

function crest(o, level) {
  const f = front,
    mid = span * 0.5;
  const line = [
    [0, 11.09],
    [0.071, 11.28],
    [0.104, 11.71],
    [0.188, 11.71],
    [0.243, 11.48],
    [0.321, 12.18],
    [0.382, 12.43],
    [0.414, 12.27],
    [0.458, 12.93],
    [0.5, 13.11],
    [0.542, 12.92],
    [0.586, 12.28],
    [0.631, 12.42],
    [0.683, 12.2],
    [0.751, 11.49],
    [0.811, 11.7],
    [0.895, 11.7],
    [0.931, 11.28],
    [1, 11.09],
  ].map(([x, y]) => [x * span, y]);
  const r = level === 0 ? line.filter((_, i) => i % 3 === 0 || i === line.length - 1) : line;
  for (let i = 1; i < r.length; i++) {
    const [x, y] = r[i - 1],
      [xx, yy] = r[i];
    quad4(o, 'plaster', f.P(x, 10.98), f.P(xx, 10.98), f.P(xx, yy), f.P(x, y), coral);
    quad4(o, 'stone', f.P(x, y), f.P(xx, yy), f.P(xx, yy, -0.42), f.P(x, y, -0.42), gold);
  }
  if (level === 0) return;
  beamPath(
    o,
    'carving',
    r.map((p) => f.P(...p, 0.084)),
    0.104,
    0.115,
    ochre,
  );
  opening(o, f, mid, 11.55, 0.72, 1.29, {
    head: 'round',
    frameWidth: level >= 2 ? 0.087 : 0.036,
    frameSlot: 'carving',
    glassSlot: 'carving',
    frame: gold,
    glass: red,
    d: 0.156,
  });
  block(o, 'carving', f, mid - 0.12, mid + 0.11, 11.73, 12.56, 0.151, 0.284, chalk);
  const pos = f.P(mid, 13.05, 0.102),
    local = [pos[0] * east[0] + pos[2] * east[1], pos[0] * south[0] + pos[2] * south[1]];
  turn(
    o,
    'tile',
    local,
    [
      [pos[1] - 0.09, 0.19],
      [pos[1] + 0.126, 0.231],
      [pos[1] + 0.28, 0.149],
      [pos[1] + 0.52, 0.012],
    ],
    level >= 2 ? 9 : 6,
    terracotta,
  );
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
    insetRound(o, f, mid, 7.72, 0.65, 0.84, level, chalk);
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
  wingedReliefs(o, f, mid, level);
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

function wingedReliefs(o, f, mid, level) {
  for (const [d, y, w] of [
    [-1.4, 6.58, 0.6],
    [1.4, 6.58, 0.6],
    [-2.34, 9.62, 0.51],
    [2.34, 9.62, 0.51],
  ]) {
    const u = mid + d,
      sign = Math.sign(d);
    const broad = [
      [u, y],
      [u + sign * w * 0.48, y + 0.25],
      [u + sign * w * 0.98, y + 0.45],
      [u + sign * w * 0.92, y + 0.12],
      [u + sign * w * 0.63, y - 0.14],
      [u + sign * w * 0.18, y - 0.17],
    ];
    beamPath(
      o,
      'carving',
      broad.map(([x, h]) => f.P(x, h, 0.26)),
      level === 3 ? 0.085 : 0.074,
      0.09,
      chalk,
      true,
    );
    for (let j = 1; j <= 3; j++) {
      const dx = sign * w * (0.2 + j * 0.13);
      beam(
        o,
        'carving',
        f.P(u + dx, y - 0.04, 0.26),
        f.P(u + dx + sign * w * 0.33, y + 0.18 + j * 0.052, 0.283),
        0.039,
        0.064,
        gold,
      );
    }
    block(o, 'carving', f, u - 0.091, u + 0.091, y - 0.22, y + 0.19, 0.222, 0.31, ochre);
    block(o, 'carving', f, u - 0.068, u + 0.069, y + 0.167, y + 0.301, 0.232, 0.339, chalk);
  }
}

function missionHalls(o, level) {
  const f = edge([6.547, -3.49], [10.146, -3.49]);
  if (level === 0) return;
  panel(o, 'tile', f, 0.015, f.length - 0.015, -0.08, 0.15, 0.026, terracotta);
  opening(o, f, f.length * 0.58, 0.22, 1.53, 3.61, {
    head: 'round',
    frameWidth: level >= 2 ? 0.1 : 0.055,
    frameSlot: 'tile',
    glassSlot: 'wood',
    frame: terracotta,
    glass: wood,
    d: 0.035,
  });
}

function towerSection(o, r, start, end, level, sides, stage) {
  const rot = Math.PI / sides;
  const ring = Array.from({ length: sides }, (_, i) => {
    const a = rot + (i / sides) * Math.PI * 2;
    return [tower[0] + r * Math.cos(a), tower[1] + r * Math.sin(a)];
  }).reverse();
  for (let i = 0; i < ring.length; i++) {
    const f = edge(ring[i], ring[(i + 1) % sides]),
      u = f.length * 0.5;
    const half = u * (sides === 4 ? 0.29 : stage === 1 ? 0.44 : 0.46),
      spring = end - 0.5 - half;
    if (stage === 1 && i % 2 === 0) {
      panel(o, 'plaster', f, 0, f.length, start, end, 0, cream);
      opening(o, f, u, start + 0.43, half * 1.56, end - start - 1.01, {
        head: 'round',
        frameWidth: level >= 2 ? 0.074 : 0,
        frameSlot: 'tile',
        glassSlot: 'tile',
        frame: terracotta,
        glass: coral,
        d: 0.07,
      });
    } else {
      archedWall(o, f, u, half, start, spring, end, level, cream, sides === 4 ? 0.15 : 0.083);
    }
    if (level >= 2) {
      for (const x of [0.145, f.length - 0.155])
        engaged(o, f, x, start, end - start - 0.15, stage === 0 ? level : 1);
      if (sides === 4) {
        for (const x of [u * 0.34, f.length - u * 0.34]) {
          opening(o, f, x, start + 0.79, 0.5, end - start - 1.33, {
            head: 'round',
            frameWidth: 0.057,
            frameSlot: 'carving',
            glassSlot: 'tile',
            frame: gold,
            glass: terracotta,
            d: 0.116,
          });
          block(o, 'carving', f, x - 0.31, x + 0.31, start + 0.63, start + 0.79, 0.08, 0.22, chalk);
        }
      }
    }
  }
  const foot =
    level === 0
      ? [
          [start - 0.27, r + 0.14],
          [start, r],
        ]
      : [
          [start - 0.32, r + 0.11],
          [start - 0.12, r + 0.26],
          [start + 0.004, r + 0.22],
          [start + 0.09, r],
        ];
  turn(o, 'tile', tower, foot, sides, terracotta, { rotation: rot });
  const cap =
    level === 0
      ? [
          [end - 0.072, r],
          [end + 0.19, r + 0.16],
        ]
      : [
          [end - 0.12, r],
          [end + 0.018, r + 0.08],
          [end + 0.15, r + 0.2],
          [end + 0.26, r + 0.22],
          [end + 0.37, r - 0.045],
        ];
  turn(o, 'tile', tower, cap, sides, red, { rotation: rot });
}
function towerParts(o, level) {
  box(o, 'plaster', -11.51, -5.623, 11.107, frontZ, -0.97, 13.22, chalk);
  box(o, 'tile', -11.6, -5.53, 11.031, frontZ + 0.1, 12.96, 13.35, terracotta);
  const f = edge([-11.509, frontZ], [-5.623, frontZ]);
  if (level >= 1) {
    for (const u of [0.28, f.length - 0.28]) {
      block(o, 'tile', f, u - 0.19, u + 0.19, -0.55, 13.11, -0.014, 0.18, terracotta);
      for (const y of [2.26, 6.12, 10.81]) {
        block(o, 'carving', f, u - 0.216, u + 0.216, y, y + 0.18, 0.064, 0.222, gold);
      }
    }
  }
  towerSection(o, 3.23, 13.47, 17.89, level, 4, 0);
  towerSection(o, 2.51, 18.27, 21.76, level, 8, 1);
  towerSection(o, 2.03, 22.1, 25.55, level, 8, 2);
  const cap = [
    [25.7, 2.16],
    [25.97, 2.14],
    [26.18, 1.67],
    [26.39, 0.34],
    [26.51, 0.11],
  ];
  turn(o, 'tile', tower, level === 0 ? [cap[0], cap[2], cap[4]] : cap, 8, terracotta, {
    rotation: Math.PI / 8,
  });
  for (const [y, r] of [
    [14.35, 0.67],
    [19.04, 0.52],
    [22.68, 0.46],
  ]) {
    turn(
      o,
      'bronze',
      tower,
      [
        [y, r],
        [y + 0.22, r * 0.93],
        [y + 0.57, r * 0.55],
        [y + 0.96, r * 0.33],
      ],
      level === 0 ? 5 : level === 1 ? 7 : 13,
      iron,
      { capBottom: true },
    );
  }
  beam(o, 'bronze', P(tower[0], 26.48, tower[1]), P(tower[0], 27.77, tower[1]), 0.063, 0.062, iron);
  beam(
    o,
    'bronze',
    P(tower[0] - 0.63, 27.39, tower[1]),
    P(tower[0] + 0.63, 27.39, tower[1]),
    0.065,
    0.063,
    iron,
  );
}

function cupola(o, level) {
  const profile = [
    [11.27, 3.47],
    [12.33, 3.66],
    [12.62, 3.66],
    [12.89, 3.34],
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
    'plaster',
    dome,
    level === 0 ? bowl.filter((_, i) => i % 2 === 0) : bowl,
    [10, 18, 30, 44][level],
    chalk,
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
