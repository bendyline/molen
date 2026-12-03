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
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.98 },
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
  'e9ca94',
  'bfaf96',
  'f8e1b5',
  'dfb275',
  'bf874e',
  'a4503c',
  '853a2e',
  '654733',
  '625244',
  'ba8849',
  '312f2c',
  '8c8275',
].map(rgb);
const basalt = rgb('72655a'),
  moss = rgb('6c7a66'),
  goldWall = rgb('d59c53');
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
const trimSpan = [-4.52, 3.56];
const frontWall = edge([trimSpan[0], frontZ], [trimSpan[1], frontZ]);
const facadeScale = 1;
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
  const frontLine = frontZ - 0.675,
    roofY = 9.98;
  const main = [
    [-4.446, -11.546],
    [-4.623, -11.539],
    [-4.623, frontLine],
    [4.447, frontLine],
    [4.389, -10.395],
    [4.385, -16.569],
    [-4.447, -16.567],
  ];
  poly(o, 'basalt', main, -2.55, roofY, basalt);
  box(o, 'basalt', -7.686, left, -11.539, -2.385, -2.49, 6.85, basalt);
  box(o, 'basalt', right, 7.476, -10.395, -3.124, -1.86, 6.83, basalt);
  box(o, 'stone', -7.708, left, -11.563, -2.365, 6.71, 7.002, goldWall);
  box(o, 'stone', right, 7.502, -10.416, -3.1, 6.69, 6.983, goldWall);
  const n = [4, 6, 12, 18][level];
  for (let i = 0; i < n; i++) {
    const x = left + ((right - left) * i) / n,
      xx = left + ((right - left) * (i + 1)) / n;
    const y = roofY + 1.63 * Math.sin((Math.PI * i) / n),
      yy = roofY + 1.63 * Math.sin((Math.PI * (i + 1)) / n);
    quad4(
      o,
      'stone',
      P(x, y, frontZ - 0.211),
      P(xx, yy, frontZ - 0.211),
      P(xx, yy, -16.557),
      P(x, y, -16.557),
      limed,
    );
    for (const [z, reverse] of [
      [frontZ - 0.211, false],
      [-16.557, true],
    ]) {
      if (i > 0) {
        const t = [P(x, roofY, z), P(xx, yy, z), P(x, y, z)];
        tri(o, 'basalt', ...(reverse ? t.toReversed() : t), basalt);
      }
      if (i < n - 1) {
        const t = [P(x, roofY, z), P(xx, roofY, z), P(xx, yy, z)];
        tri(o, 'basalt', ...(reverse ? t.toReversed() : t), basalt);
      }
    }
  }
  const rightFront = edge([trimSpan[1], frontZ], [right, frontZ]);
  panel(o, 'plaster', rightFront, 0, rightFront.length, -1.2, 10.72, 0, cream);
  const buttress = edge([right, frontZ], [right, frontLine]);
  panel(o, 'plaster', buttress, 0, buttress.length, -1.2, 10.72, 0, cream);
  if (level === 0) return;
  const rightWall = edge([right, frontLine], [right, -3.11]);
  const leftWall = edge([left, -2.386], [left, 10.754]);
  for (const f of [rightWall, leftWall]) {
    panel(o, 'stone', f, 0, f.length, 9.71, 10.04, 0.032, goldWall);
    for (const u of [f.length * 0.28, f.length * 0.72]) {
      block(o, 'plaster', f, u - 0.31, u + 0.31, -0.97, 9.61, -0.012, 0.27, cream);
      if (level >= 2) {
        block(o, 'stone', f, u - 0.4, u + 0.4, 9.42, 9.68, 0.016, 0.36, goldWall);
        block(o, 'stone', f, u - 0.4, u + 0.4, -0.05, 0.28, 0.024, 0.36, red);
      }
    }
    opening(o, f, f.length * 0.48, 6.57, 0.79, 1.64, {
      head: 'round',
      frameWidth: level >= 2 ? 0.079 : 0.031,
      frameSlot: 'stone',
      glassSlot: 'glass',
      frame: cream,
      glass: dark,
      d: 0.075,
    });
  }
  if (level >= 2) {
    const rearHalls = [
      edge([4.389, -10.42], [7.475, -10.42]),
      edge([-7.692, -11.55], [-4.447, -11.55]),
    ];
    for (const f of rearHalls)
      opening(o, f, f.length * 0.47, 3.45, 0.67, 1.42, {
        head: 'round',
        frameWidth: 0.074,
        frameSlot: 'stone',
        glassSlot: 'glass',
        frame: cream,
        glass: dark,
        d: 0.073,
      });
  }
}

function crest(o, level) {
  const f = front,
    mid = span / 2,
    count = [6, 9, 14, 22][level];
  const crown = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    return [t * span, 10.635 + 1.81 * Math.sin(Math.PI * t)];
  });
  for (let i = 1; i < crown.length; i++) {
    const [u, y] = crown[i - 1],
      [v, h] = crown[i];
    quad4(o, 'plaster', f.P(u, 10.5), f.P(v, 10.5), f.P(v, h), f.P(u, y), goldWall);
    quad4(o, 'stone', f.P(u, y), f.P(v, h), f.P(v, h, -0.32), f.P(u, y, -0.32), ochre);
    quad4(
      o,
      'plaster',
      f.P(v, 9.97, -0.32),
      f.P(u, 9.97, -0.32),
      f.P(u, y, -0.32),
      f.P(v, h, -0.32),
      chalk,
    );
    quad4(
      o,
      'tile',
      f.P(u, y - 0.125, 0.078),
      f.P(v, h - 0.125, 0.078),
      f.P(v, h + 0.13, 0.197),
      f.P(u, y + 0.13, 0.197),
      red,
    );
  }
  for (const [u, direction] of [
    [0, -1],
    [span, 1],
  ]) {
    const flank = [f.P(u, 9.97), f.P(u, 9.97, -0.32), f.P(u, 10.635, -0.32), f.P(u, 10.635)];
    quad4(o, 'plaster', ...(direction > 0 ? flank : flank.toReversed()), cream);
  }
  if (level === 0) return;
  beamPath(
    o,
    'carving',
    crown.map(([u, y]) => f.P(u, y - 0.163, 0.194)),
    0.054,
    0.062,
    gold,
  );
  beamPath(
    o,
    'tile',
    crown.map(([u, y]) => f.P(u, y + 0.104, 0.275)),
    0.106,
    0.113,
    red,
  );
  opening(o, f, mid, 10.7, 0.79, 1.16, {
    head: 'round',
    frameWidth: level >= 2 ? 0.083 : 0.04,
    frameSlot: 'carving',
    glassSlot: 'carving',
    frame: gold,
    glass: red,
    d: 0.143,
  });
  for (const x of [mid - 0.253, mid + 0.253]) {
    block(o, 'carving', f, x - 0.056, x + 0.056, 10.81, 11.71, 0.109, 0.28, gold);
    if (level >= 2) block(o, 'carving', f, x - 0.092, x + 0.092, 11.06, 11.36, 0.248, 0.318, chalk);
  }
  const crestX = trimSpan[0] + mid;
  turn(
    o,
    'tile',
    [crestX, frontZ + 0.1],
    [
      [12.47, 0.39],
      [12.64, 0.41],
      [12.81, 0.33],
    ],
    8,
    red,
  );
  for (const dx of [-0.27, 0, 0.27]) {
    turn(
      o,
      'carving',
      [crestX + dx, frontZ + 0.12],
      [
        [12.76, 0.1],
        [12.95, 0.104],
        [13.09, 0.072],
        [13.24, 0.017],
      ],
      level === 1 ? 5 : 8,
      gold,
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

function checks(o, f, x0, x1, y0, y1, depth, level) {
  panel(o, 'plaster', f, x0, x1, y0, y1, depth, cream);
  if (level === 0) return;
  const width = level === 1 ? 0.61 : level === 2 ? 0.31 : 0.243,
    high = level === 1 ? 0.52 : level === 2 ? 0.265 : 0.208;
  const cols = Math.round((x1 - x0) / width),
    rows = Math.floor((y1 - y0) / high);
  const w = (x1 - x0) / (cols + 0.5),
    h = (y1 - y0) / (rows + 0.25);
  for (let row = 0; row < rows; row++) {
    const v = y0 + (row + 0.61) * h;
    for (let col = 0; col < cols; col++) {
      const u = x0 + (col + (row % 2 ? 0.87 : 0.53)) * w;
      if (u + w * 0.485 >= x1) continue;
      quad4(
        o,
        'tile',
        f.P(u - w * 0.48, v, depth + 0.008),
        f.P(u, v - h * 0.51, depth + 0.008),
        f.P(u + w * 0.48, v, depth + 0.008),
        f.P(u, v + h * 0.51, depth + 0.008),
        red,
      );
    }
  }
}

function retabloCrest(o, f, u, y, level) {
  const n = [0, 10, 18, 28][level];
  if (n === 0) return;
  const rim = (i, m, d) => {
    const a = (i / n) * Math.PI * 2,
      shape = 1 + 0.033 * Math.cos(a * 6);
    return f.P(u + Math.cos(a) * 1.08 * m * shape, y + Math.sin(a) * 1.34 * m * shape, d);
  };
  fan(
    o,
    'carving',
    Array.from({ length: n }, (_, i) => rim(i, 0.79, 0.163)),
    goldWall,
  );
  for (let i = 0; i < n; i++) {
    quad4(
      o,
      'carving',
      rim(i, 1, 0.158),
      rim(i + 1, 1, 0.158),
      rim(i + 1, 0.746, 0.202),
      rim(i, 0.746, 0.202),
      moss,
    );
    if (level >= 2)
      quad4(
        o,
        'carving',
        rim(i, 1.075, 0.169),
        rim(i + 1, 1.075, 0.169),
        rim(i + 1, 1, 0.216),
        rim(i, 1, 0.216),
        chalk,
      );
  }
  const cross = [
    [u - 0.27, y - 0.58],
    [u, y - 0.69],
    [u + 0.27, y - 0.58],
    [u + 0.2, y + 0.31],
    [u + 0.03, y + 0.62],
    [u - 0.23, y + 0.26],
  ];
  fan(
    o,
    'carving',
    cross.map(([x, h]) => f.P(x, h, 0.226)),
    gold,
  );
  if (level < 2) return;
  const trim = [
    [u - 0.24, y + 0.24],
    [u - 0.03, y + 0.36],
    [u + 0.22, y + 0.24],
    [u + 0.07, y + 0.1],
    [u + 0.16, y - 0.06],
    [u - 0.12, y - 0.25],
  ];
  beamPath(
    o,
    'carving',
    trim.map(([x, h]) => f.P(x, h, 0.273)),
    0.063,
    0.067,
    chalk,
  );
  for (const sign of [-1, 1]) {
    const path = Array.from({ length: level === 3 ? 11 : 7 }, (_, i) => {
      const a = (1 - i / 11) * Math.PI * 1.01;
      return f.P(u + sign * (0.47 + 0.21 * Math.sin(a)), y - 0.16 + 0.51 * Math.cos(a), 0.257);
    });
    beamPath(o, 'carving', path, 0.055, 0.065, coral);
  }
}

function altarpiece(o, level) {
  const f = front,
    mid = span * 0.5,
    half = 0.956;
  archedWall(o, f, mid, half, -0.44, 2.87, 10.68, level, coral, 0.215);
  doorPanel(o, f, mid, half, 0.08, 2.87, level, -0.53);
  for (const [i, depth] of [0.82, 0.6, 0.39].entries()) {
    box(
      o,
      'stone',
      trimSpan[0] + 1.94 + i * 0.12,
      trimSpan[1] - 1.94 - i * 0.12,
      frontZ - 0.035,
      frontZ + depth,
      -0.14 + i * 0.083,
      0.017 + i * 0.085,
      limed,
    );
  }
  crest(o, level);
  const rightFront = edge([3.55, frontZ], [4.447, frontZ]);
  checks(o, rightFront, 0.023, rightFront.length - 0.024, 0.27, 10.43, 0.044, level);
  block(o, 'tile', rightFront, 0, rightFront.length, -0.14, 0.3, 0, 0.127, red);
  if (level === 0) return;
  insetRound(o, f, mid, 8.44, 0.61, 0.77, level, chalk);
  retabloCrest(o, f, mid, 6.02, level);
  for (const [y, thick] of [
    [0.34, 0.15],
    [4.37, 0.125],
    [4.64, 0.135],
  ]) {
    block(o, 'tile', f, 0.042, span - 0.041, y, y + thick, 0.014, 0.326, red);
  }
  for (const [u, h] of [
    [0.4, 9.98],
    [span - 0.38, 10.01],
    [1.57, 4.1],
    [span - 1.56, 4.1],
  ]) {
    engaged(o, f, u, 0.48, h, level, true);
  }
  for (const [dx, y, h] of [
    [-2.23, 2.02, 1.23],
    [2.23, 2.04, 1.24],
    [-2.18, 6.16, 1.32],
    [2.18, 6.21, 1.32],
  ]) {
    const u = mid + dx;
    opening(o, f, u, y, 0.66, h, {
      head: 'round',
      frameWidth: level >= 2 ? 0.071 : 0.036,
      frameSlot: 'carving',
      glassSlot: 'carving',
      frame: gold,
      glass: red,
      d: 0.123,
    });
    if (level >= 2) {
      block(o, 'carving', f, u - 0.112, u + 0.112, y + 0.07, y + h * 0.64, 0.142, 0.27, chalk);
      block(o, 'carving', f, u - 0.077, u + 0.073, y + h * 0.6, y + h * 0.78, 0.239, 0.327, gold);
    }
  }
  if (level < 2) return;
  plasterRelief(o, f, mid, level);
  wingedReliefs(o, f, mid, level);
  for (const sign of [-1, 1]) {
    for (const x of [1.02, 2.95]) {
      const n = level === 3 ? 22 : 11;
      const sprig = Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        return f.P(
          mid + sign * (x + 0.161 * Math.sin(7 * Math.PI * t)),
          0.75 + t * 9.79,
          0.178 + 0.026 * Math.sin(Math.PI * t),
        );
      });
      beamPath(o, 'carving', sprig, 0.052, 0.081, gold);
      for (let i = 1; i < n - 1; i++) {
        const t = i / (n - 1),
          u = mid + sign * (x + 0.161 * Math.sin(7 * Math.PI * t)),
          y = 0.75 + t * 9.79;
        const leaf = [
          f.P(u, y, 0.242),
          f.P(u + sign * 0.222, y + 0.12, 0.253),
          f.P(u + sign * 0.095, y + 0.282, 0.282),
        ];
        tri(o, 'carving', ...(sign === 1 ? leaf : leaf.toReversed()), chalk);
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
    [-1.54, 11.47, 0.33],
    [1.54, 11.47, 0.33],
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
    [mid - 0.33, 9.46],
    [mid + 0.34, 9.46],
    [mid + 0.37, 9.92],
    [mid + 0.3, 10.14],
    [mid - 0.31, 10.14],
    [mid - 0.39, 9.88],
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
  if (level < 2) return;
  for (const [a, b] of [
    [
      [left, -2.383],
      [-7.689, -2.383],
    ],
    [
      [right, -3.12],
      [7.473, -3.12],
    ],
  ]) {
    const f = edge(a, b);
    panel(o, 'plaster', f, 0, f.length, -1.08, 6.69, 0.012, cream);
    panel(o, 'tile', f, 0, f.length, -0.18, 0.27, 0.036, red);
    opening(o, f, f.length * 0.51, 1.9, 0.83, 1.45, {
      head: 'round',
      frameWidth: level >= 2 ? 0.091 : 0.043,
      frameSlot: 'stone',
      glassSlot: 'glass',
      frame: goldWall,
      glass: dark,
      d: 0.232,
    });
  }
}

function towerParts(o, level) {
  const s = 11.8,
    r = 2.16,
    top = 17.07,
    rot = Math.PI / 8,
    frontEdge = frontZ - 0.012;
  box(o, 'plaster', -8.522, left, 10.751, frontEdge - 0.075, -2.31, s, goldWall);
  const f = edge([-8.522, frontEdge], [left, frontEdge]);
  panel(o, 'plaster', f, 0, f.length, -1.48, s, 0, goldWall);
  checks(o, f, 0.16, f.length - 0.18, 0.22, 7.65, 0.056, level);
  block(o, 'tile', f, 0, f.length, -0.21, 0.37, 0.012, 0.18, red);
  if (level >= 1) {
    const u = f.length * 0.5,
      radius = 1.48;
    const arch = [
      f.P(u - radius, 4.39, 0.104),
      ...roundArch(radius, level === 1 ? 7 : 14).map(([x, y]) => f.P(u + x, 7.13 + y, 0.111)),
      f.P(u + radius, 4.39, 0.104),
    ];
    beamPath(o, 'plaster', arch, 0.182, 0.09, cream);
    for (const [y, h] of [
      [1.7, 0.5],
      [7.15, 0.63],
    ]) {
      const pts = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2,
          rr = i % 2 === 0 ? 1 : 0.6;
        return f.P(u + h * 0.6 * rr * Math.cos(a), y + h * rr * Math.sin(a), 0.079);
      });
      fan(o, 'glass', pts, dark);
      if (level >= 2)
        beamPath(
          o,
          'carving',
          pts.map((p) => [p[0] + 0.026 * south[0], p[1], p[2] + 0.026 * south[1]]),
          0.075,
          0.07,
          red,
          true,
        );
    }
  }
  for (const [i, [y, h, p]] of [
    [9.58, 0.28, 0.11],
    [9.82, 0.17, 0.19],
    [10.71, 0.22, 0.13],
    [11.17, 0.16, 0.2],
    [11.47, 0.36, 0.34],
  ].entries()) {
    if (level === 0 && i < 3) continue;
    box(
      o,
      i % 2 === 1 ? 'carving' : 'tile',
      -8.522 - p,
      left + p,
      10.75 - p,
      frontEdge + p,
      y,
      y + h,
      i % 2 === 1 ? gold : red,
    );
  }
  const ring = Array.from({ length: 8 }, (_, i) => {
    const a = rot + (i * 2 * Math.PI) / 8;
    return [tower[0] + r * Math.cos(a), tower[1] + r * Math.sin(a)];
  }).reverse();
  const start = 12.04;
  turn(
    o,
    'tile',
    tower,
    [
      [s, r - 0.035],
      [s + 0.105, r + 0.1],
      [start, r - 0.03],
    ],
    8,
    red,
    { rotation: rot },
  );
  for (let i = 0; i < ring.length; i++) {
    const side = edge(ring[i], ring[(i + 1) % ring.length]),
      u = side.length * 0.5;
    if (i % 2 === 1) {
      archedWall(o, side, u, u * 0.72, start, 15.73, top, level === 1 ? 0 : level, goldWall, 0.105);
    } else {
      panel(o, 'plaster', side, 0, side.length, start, top, 0, goldWall);
      if (level >= 2)
        opening(o, side, u, 12.69, 0.48, 2.55, {
          head: 'round',
          frameWidth: level >= 2 ? 0.074 : 0.039,
          frameSlot: 'carving',
          glassSlot: 'tile',
          frame: cream,
          glass: coral,
          d: 0.077,
        });
    }
    if (level >= 2) {
      for (const x of [0.125, side.length - 0.127])
        engaged(o, side, x, start - 0.025, top - start + 0.023, level, true);
    }
  }
  turn(
    o,
    'tile',
    tower,
    level === 0
      ? [
          [top - 0.034, r],
          [top + 0.265, r + 0.16],
          [top + 0.32, r - 0.08],
        ]
      : [
          [top - 0.034, r],
          [top + 0.03, r + 0.08],
          [top + 0.163, r + 0.14],
          [top + 0.265, r + 0.19],
          [top + 0.332, r - 0.055],
        ],
    8,
    red,
    { rotation: rot },
  );
  turn(
    o,
    'tile',
    tower,
    [
      [17.38, 1.8],
      [17.51, 1.92],
      [17.78, 1.62],
      [18.01, 1.04],
      [18.12, 0.77],
      [18.71, 0.65],
      [19.14, 0.35],
      [19.24, 0.06],
    ],
    8,
    terracotta,
    { rotation: rot },
  );
  for (const i of [0, 2, 4, 6]) {
    const a = rot + (i * 2 * Math.PI) / 8,
      local = [tower[0] + (r - 0.24) * Math.cos(a), tower[1] + (r - 0.24) * Math.sin(a)];
    if (level >= 1)
      turn(
        o,
        'carving',
        local,
        [
          [17.29, 0.21],
          [17.49, 0.21],
          [17.62, 0.132],
          [17.83, 0.201],
          [18.01, 0.176],
          [18.13, 0.105],
          [18.24, 0.014],
        ],
        level >= 2 ? 9 : 6,
        gold,
      );
  }
  turn(
    o,
    'bronze',
    tower,
    [
      [13.01, 0.49],
      [13.19, 0.46],
      [13.52, 0.3],
      [13.94, 0.247],
      [14.05, 0.04],
    ],
    [6, 8, 10, 16][level],
    iron,
    { capBottom: true },
  );
  beam(o, 'bronze', P(tower[0], 19.23, tower[1]), P(tower[0], 20.43, tower[1]), 0.061, 0.061, iron);
  beam(
    o,
    'bronze',
    P(tower[0] - 0.51, 20.0, tower[1]),
    P(tower[0] + 0.51, 20.0, tower[1]),
    0.061,
    0.059,
    iron,
  );
}

function cupola(o, level) {
  const pedestal = [
    [10.92, 3.05],
    [11.32, 3.12],
    [11.6, 3.02],
    [13.72, 3.0],
    [13.94, 3.09],
    [14.16, 3.22],
  ];
  turn(
    o,
    'stone',
    dome,
    level === 0 ? [pedestal[0], pedestal[3], pedestal[5]] : pedestal,
    8,
    cream,
    { rotation: Math.PI / 8 },
  );
  const bowl = [
    [14.14, 3.19],
    [14.31, 3.21],
    [14.93, 2.94],
    [15.58, 2.55],
    [16.12, 1.94],
    [16.48, 1.31],
    [16.63, 0.73],
  ];
  turn(
    o,
    'stone',
    dome,
    level === 0 ? bowl.filter((_, i) => i % 2 === 0) : bowl,
    [10, 18, 30, 44][level],
    limed,
    { rotation: Math.PI / 8 },
  );
  turn(
    o,
    'plaster',
    dome,
    [
      [16.61, 0.683],
      [16.74, 0.731],
      [17.03, 0.65],
      [18.38, 0.62],
      [18.53, 0.75],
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
      [18.53, 0.756],
      [18.62, 0.715],
      [18.84, 0.55],
      [19.02, 0.21],
      [19.06, 0.031],
    ],
    8,
    gold,
    { rotation: Math.PI / 8 },
  );
  if (level === 0) return;
  const ring = Array.from({ length: 8 }, (_, i) => {
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    return [dome[0] + 3.01 * Math.cos(a), dome[1] + 3.01 * Math.sin(a)];
  }).reverse();
  for (let i = 0; i < ring.length; i++) {
    const f = edge(ring[i], ring[(i + 1) % ring.length]),
      u = f.length * 0.5;
    if (level >= 2 || i % 2 === 1)
      opening(o, f, u, 11.84, 0.98, 1.79, {
        head: 'round',
        frameWidth: level >= 2 ? 0.112 : 0.064,
        frameSlot: 'carving',
        glassSlot: 'glass',
        frame: chalk,
        glass: dark,
        d: 0.086,
      });
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    const path = bowl.map(([y, r]) =>
      P(dome[0] + (r + 0.032) * Math.cos(a), y + 0.041, dome[1] + (r + 0.032) * Math.sin(a)),
    );
    beamPath(o, 'tile', path, 0.111, 0.084, red);
    if (level >= 2) {
      const point = [dome[0] + 3.03 * Math.cos(a), dome[1] + 3.03 * Math.sin(a)];
      turn(
        o,
        'tile',
        point,
        [
          [13.67, 0.155],
          [13.75, 0.182],
          [13.9, 0.108],
          [14.04, 0.184],
          [14.19, 0.175],
          [14.38, 0.093],
          [14.55, 0.024],
        ],
        level === 2 ? 7 : 9,
        terracotta,
      );
      for (const x of [u - 0.19, u + 0.19]) {
        panel(o, 'carving', f, x - 0.018, x + 0.018, 11.94, 13.08, 0.117, gold);
      }
      for (const y of [12.19, 12.57, 12.95]) {
        panel(o, 'carving', f, u - 0.37, u + 0.37, y - 0.016, y + 0.016, 0.117, gold);
      }
    }
  }
  beam(o, 'bronze', P(dome[0], 19.05, dome[1]), P(dome[0], 19.96, dome[1]), 0.049, 0.049, iron);
  beam(
    o,
    'bronze',
    P(dome[0] - 0.36, 19.7, dome[1]),
    P(dome[0] + 0.36, 19.7, dome[1]),
    0.049,
    0.057,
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
