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
  'ddc498',
  'ccba96',
  'efe1c6',
  'd7ae70',
  'c98769',
  'aa5238',
  '893e33',
  '654733',
  '625244',
  'ba8849',
  '403d37',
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
const trimSpan = [-4.65, 2.84];
const front = edge([trimSpan[0], frontZ], [trimSpan[1], frontZ]),
  span = front.length;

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
  const n = [8, 10, 16, 22][level],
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
  const leftWall = edge([left, frontZ], [trimSpan[0], frontZ]);
  panel(o, 'stone', leftWall, 0, leftWall.length, -0.3, 11.36, 0, cream);
  const rightWall = edge([trimSpan[1], frontZ], [right, frontZ]);
  panel(o, 'stone', rightWall, 0, rightWall.length, -0.3, 11.36, 0, limed);
  for (const y of [2.38, 5.58]) {
    opening(o, rightWall, 0.72, y, 0.67, 0.83, {
      frameWidth: level === 3 ? 0.074 : 0,
      frameSlot: 'carving',
      glassSlot: 'glass',
      frame: gold,
      glass: dark,
      d: 0.025,
    });
  }
  box(o, 'stone', left, right, -30.145, frontZ - 0.71, -1.5, 10.78, cream);
  const seam = frontZ - 0.71;
  quad4(
    o,
    'stone',
    P(left, -0.3, seam),
    P(left, -0.3, frontZ),
    P(left, 11.36, frontZ),
    P(left, 11.36, seam),
    limed,
  );
  quad4(
    o,
    'stone',
    P(right, -0.3, frontZ),
    P(right, -0.3, seam),
    P(right, 11.36, seam),
    P(right, 11.36, frontZ),
    cream,
  );
  const r = 10.36,
    apex = 12.13,
    center = 0.05,
    n = level < 2 ? 5 : 12;
  for (let i = 0; i < n; i++) {
    const t = (Math.PI * i) / n,
      v = (Math.PI * (i + 1)) / n;
    const a = center - r * 0.5 * Math.cos(t),
      b = center - r * 0.5 * Math.cos(v),
      y = 10.78 + (apex - 10.78) * Math.sin(t),
      yy = 10.78 + (apex - 10.78) * Math.sin(v);
    quad4(
      o,
      'stone',
      P(a, y, frontZ - 0.36),
      P(b, yy, frontZ - 0.36),
      P(b, yy, -29.72),
      P(a, y, -29.72),
      limed,
    );
    if (i > 0) {
      tri(
        o,
        'stone',
        P(a, 10.78, frontZ - 0.36),
        P(b, yy, frontZ - 0.36),
        P(a, y, frontZ - 0.36),
        cream,
      );
      tri(o, 'stone', P(a, 10.78, -29.72), P(a, y, -29.72), P(b, yy, -29.72), limed);
    }
    if (i < n - 1) {
      tri(
        o,
        'stone',
        P(a, 10.78, frontZ - 0.36),
        P(b, 10.78, frontZ - 0.36),
        P(b, yy, frontZ - 0.36),
        cream,
      );
      tri(o, 'stone', P(a, 10.78, -29.72), P(b, yy, -29.72), P(b, 10.78, -29.72), limed);
    }
  }
  box(o, 'stone', -9.9, left, -24.72, -11.93, -1.37, 10.89, limed);
  box(o, 'stone', right, 10.42, -24.01, -12.333, -1.36, 10.75, cream);
  box(o, 'plaster', -6.21, left, -30.145, -24.73, -1, 8.43, limed);
  if (level === 0) return;
  for (const [s, x] of [
    [1, right],
    [-1, left],
  ]) {
    for (const z of [-9.9, -3.9, 2.42]) {
      box(
        o,
        'stone',
        x + (s > 0 ? -0.08 : -0.67),
        x + (s > 0 ? 0.67 : 0.08),
        z - 0.52,
        z + 0.52,
        -0.71,
        8.71,
        limed,
      );
      box(
        o,
        'stone',
        x + (s > 0 ? -0.04 : -0.55),
        x + (s > 0 ? 0.55 : 0.04),
        z - 0.44,
        z + 0.44,
        8.62,
        9.73,
        cream,
      );
    }
  }
  for (const f of [edge([right, 5.9], [right, -11.92]), edge([left, -11.92], [left, 8.24])]) {
    block(o, 'stone', f, 0, f.length, 10.19, 10.52, -0.08, 0.11, limed);
    panel(o, 'tile', f, 0, f.length, 0.16, 0.37, 0.014, terracotta);
    if (level >= 2) {
      for (const u of [f.length * 0.26, f.length * 0.73]) {
        opening(o, f, u, 7.26, 0.48, 1.11, {
          head: 'round',
          frameWidth: 0.068,
          frameSlot: 'stone',
          glassSlot: 'glass',
          frame: limed,
          glass: dark,
          d: 0.031,
        });
      }
    }
  }
}

function crest(o, level) {
  const line = [
    [0, 11.31],
    [0.51, 11.52],
    [0.83, 12.05],
    [1.24, 12.15],
    [1.51, 12.62],
    [2.1, 12.57],
    [2.53, 13.21],
    [3.1, 13.48],
    [3.54, 13.34],
    [3.78, 13.77],
    [4.09, 13.45],
    [4.5, 13.45],
    [5.06, 13.19],
    [5.46, 12.55],
    [5.99, 12.62],
    [6.25, 12.09],
    [6.62, 12.02],
    [6.95, 11.51],
    [span, 11.29],
  ];
  const f = front;
  const profile = level === 0 ? line.filter((_, i) => i % 3 === 0) : line;
  for (let i = 1; i < profile.length; i++) {
    const [u, y] = profile[i - 1],
      [v, yy] = profile[i];
    quad4(o, 'plaster', f.P(u, 11.09), f.P(v, 11.09), f.P(v, yy), f.P(u, y), coral);
    quad4(o, 'stone', f.P(u, y), f.P(v, yy), f.P(v, yy, -0.42), f.P(u, y, -0.42), red);
  }
  if (level < 1) return;
  beamPath(
    o,
    'tile',
    profile.map((p) => f.P(...p, 0.1)),
    0.12,
    0.158,
    terracotta,
  );
  const x = span * 0.5;
  block(o, 'carving', f, x - 0.17, x + 0.17, 11.63, 13.16, 0.12, 0.29, chalk);
  block(o, 'carving', f, x - 0.74, x + 0.74, 12.35, 12.65, 0.12, 0.28, chalk);
  if (level < 2) return;
  for (const [u, y] of [
    [0.91, 12.11],
    [1.62, 12.66],
    [2.72, 13.37],
    [4.79, 13.4],
    [5.8, 12.67],
    [6.51, 12.11],
  ]) {
    const pos = f.P(u, y, 0.1),
      seed = [pos[0] * east[0] + pos[2] * east[1], pos[0] * south[0] + pos[2] * south[1]];
    turn(
      o,
      'tile',
      seed,
      [
        [y, 0.16],
        [y + 0.13, 0.205],
        [y + 0.29, 0.13],
        [y + 0.52, 0],
      ],
      level === 3 ? 8 : 5,
      terracotta,
    );
  }
}

function engaged(o, f, u, y, h, level) {
  const tint = level === 1 ? chalk : gold;
  block(o, 'tile', f, u - 0.27, u + 0.27, y, y + 0.16, 0.06, 0.34, red);
  block(o, 'carving', f, u - 0.19, u + 0.19, y + 0.143, y + h - 0.23, 0.1, 0.25, tint);
  block(o, 'carving', f, u - 0.27, u + 0.27, y + h - 0.22, y + h - 0.018, 0.08, 0.36, chalk);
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
          [y + h * 0.66, 0.089],
          [y + h * 0.768, 0.116],
          [y + h * 0.84, 0.048],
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
}

function missionHalls(o, level) {
  box(o, 'plaster', 5.19, 17.263, 5.908, frontZ - 0.61, -1.4, 4.43, cream);
  box(o, 'stone', 10.423, 16.471, -29.95, -24.015, -1.3, 4.88, cream);
  box(o, 'plaster', 5.196, 10.4, -31.82, -24.08, -1.4, 5.03, limed);
  const f = edge([5.197, frontZ], [17.263, frontZ]),
    u = 2.06;
  archedWall(o, f, u, 1.66, -0.48, 2.74, 4.7, level, cream, 0.2);
  doorPanel(o, f, u, 1.631, 0.16, 2.74, level, -0.53);
  const z = -0.05,
    w = 5.197,
    e = 17.263,
    n = 5.908,
    s = frontZ;
  const g = (w, e, n, s, y, r) => {
    const mid = (n + s) / 2;
    quad4(o, 'tile', P(w, y, s), P(e, y, s), P(e, y + r, mid), P(w, y + r, mid), roof);
    quad4(o, 'tile', P(e, y, n), P(w, y, n), P(w, y + r, mid), P(e, y + r, mid), roof);
    tri(o, 'plaster', P(w, y, n), P(w, y, s), P(w, y + r, mid), limed);
    tri(o, 'plaster', P(e, y, s), P(e, y, n), P(e, y + r, mid), limed);
  };
  g(w, e, n - 0.052, s + 0.054, 4.71, 1.13);
  g(5.15, 16.55, -31.02, -24, 5.02, 0.79);
  for (const x of [5.26, 12.89, 16.89]) {
    const p = x - w;
    if (p > 0.47)
      opening(o, f, p, 1.24, 0.41, 0.57, {
        frameSlot: 'carving',
        glassSlot: 'glass',
        frameWidth: level === 3 ? 0.04 : 0,
        frame: gold,
        glass: dark,
      });
  }
  block(o, 'tile', f, 0.016, f.length - 0.01, -0.25, 0.18, z, 0.089, red);
}

function towerSection(o, r, start, end, level) {
  const n = 8,
    rot = Math.PI / 8;
  const ring = Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * Math.PI * 2;
    return [tower[0] + r * Math.cos(a), tower[1] + r * Math.sin(a)];
  }).reverse();
  for (let i = 0; i < ring.length; i++) {
    const f = edge(ring[i], ring[(i + 1) % n]),
      u = f.length * 0.5,
      half = u * 0.56;
    archedWall(o, f, u, half, start, end - 0.5 - half, end, level, cream, 0.087);
    if (level >= 2) {
      for (const x of [0.126, f.length - 0.136])
        engaged(o, f, x, start, end - start - 0.105, level === 3 ? 3 : 1);
    }
  }
  const y =
    level === 0
      ? [
          [start - 0.16, r + 0.15],
          [start, r],
        ]
      : [
          [start - 0.23, r + 0.17],
          [start - 0.075, r + 0.22],
          [start + 0.053, r],
          [start + 0.11, r],
        ];
  turn(o, 'tile', tower, y, n, terracotta, { rotation: rot });
  const cornice =
    level === 0
      ? [
          [end - 0.04, r],
          [end + 0.25, r + 0.17],
        ]
      : [
          [end - 0.099, r],
          [end + 0.08, r + 0.18],
          [end + 0.22, r + 0.21],
          [end + 0.37, r - 0.048],
        ];
  turn(o, 'tile', tower, cornice, n, red, { rotation: rot });
}
function towerParts(o, level) {
  box(o, 'plaster', -8.589, -4.91, 8.238, frontZ, -0.42, 12.18, chalk);
  const f = edge([-8.586, frontZ], [-4.91, frontZ]);
  insetRound(o, f, f.length * 0.49, 2.43, 0.33, 0.41, level, terracotta);
  if (level >= 1) {
    const d = level === 3 ? 0.22 : level === 2 ? 0.4 : 0.7;
    for (let y = 3.12; y < 10.15; y += d) {
      const i = Math.round((y - 3.12) / d);
      for (let u = 0.32 + (i % 2) * d * 0.42; u < f.length - 0.33; u += d * 0.88) {
        const L = d * 0.2,
          H = d * 0.23;
        fan(
          o,
          'tile',
          [f.P(u - L, y, 0.016), f.P(u, y - H, 0.016), f.P(u + L, y, 0.016), f.P(u, y + H, 0.016)],
          coral,
        );
      }
    }
  }
  box(o, 'tile', -8.78, -4.73, 8.085, 13.53, 11.67, 12.04, terracotta);
  towerSection(o, 1.95, 12.33, 16.73, level);
  towerSection(o, 1.56, 17.15, 21.15, level);
  const n = level === 0 ? 6 : 8;
  turn(
    o,
    'tile',
    tower,
    [
      [21.4, 1.59],
      [21.55, 1.53],
      [25.27, 0.16],
      [25.51, 0.058],
    ],
    n,
    red,
    { rotation: Math.PI / 8 },
  );
  if (level >= 2) {
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      const point = (r, y) => P(tower[0] + r * Math.cos(a), y, tower[1] + r * Math.sin(a));
      beam(o, 'tile', point(1.55, 21.56), point(0.181, 25.27), 0.062, 0.086, ochre);
    }
  }
  for (const [y, r] of [
    [13.42, 0.67],
    [18.2, 0.53],
  ])
    turn(
      o,
      'bronze',
      tower,
      [
        [y, r],
        [y + 0.19, r * 0.94],
        [y + 0.51, r * 0.6],
        [y + 0.91, r * 0.37],
      ],
      level === 0 ? 6 : level === 1 ? 9 : 14,
      iron,
      { capBottom: true },
    );
  beam(o, 'bronze', P(tower[0], 25.34, tower[1]), P(tower[0], 26.84, tower[1]), 0.063, 0.064, iron);
  beam(
    o,
    'bronze',
    P(tower[0] - 0.61, 26.36, tower[1]),
    P(tower[0] + 0.61, 26.36, tower[1]),
    0.064,
    0.065,
    iron,
  );
}

function cupola(o, level) {
  const profile = [
    [11.25, 3.47],
    [12.4, 3.66],
    [12.67, 3.66],
    [12.83, 3.33],
    [15.28, 3.29],
    [15.51, 3.55],
    [15.74, 3.57],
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
    [15.74, 3.54],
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
    ochre,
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
      opening(o, f, f.length * 0.5, 13.24, 0.8, 1.55, {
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
