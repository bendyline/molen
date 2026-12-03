import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  board: { slot: 'wall', graph: 'wood_board_batten', roughness: 0.97 },
  wood: { slot: 'trim', graph: 'wood_vertical', roughness: 0.91 },
  frieze: { slot: 'wall', graph: 'siding_lap', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.94 },
  pane: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.41 },
};
const { axis, front, body } = site;
const { left, right, rail, road, floor, cornice, ridge } = body;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const xz = (u, v) => [P(u, 0, v)[0], P(u, 0, v)[2]];
const nearRoad = (v) => facade(xz(0, v), axis);
const nearTrack = (v) =>
  facade(
    xz(0, v),
    axis.map((x) => -x),
  );
const west = (u) => facade(xz(u, 0), front);
const east = (u) =>
  facade(
    xz(u, 0),
    front.map((x) => -x),
  );
const local = { P };
const color = {
  white: rgb('e6e3d7'),
  newer: rgb('f0ece0'),
  grey: rgb('aaa99e'),
  shadow: rgb('c9c9bf'),
  roof: rgb('8b6658'),
  shingles: rgb('9d7661'),
  stone: rgb('77796f'),
  vent: rgb('584e44'),
  brown: rgb('724c3f'),
  pane: rgb('5b635e'),
  gutter: rgb('a5ada1'),
};
const fade = (a, t) => a.map((x) => x * t);
const mix = (a, b, t) => a + (b - a) * t;
const block = (out, s, x, u, y, h, v, z, c, bottom = false) =>
  fbox(out, s, local, x, u, y, h, v, z, c, { bottom });
function panel(out, s, F, a, b, y, h, z, c) {
  quad4(out, s, F.P(a, y, z), F.P(b, y, z), F.P(b, h, z), F.P(a, h, z), c);
}
const segment = (out, s, F, a, b, len, d, c) =>
  beam(out, s, F.P(...a, d), F.P(...b, d), len, len * 0.94, c);

function window(out, level, F, win) {
  const { x, y, w, h, lights = 2, hood = false, door = false } = win;
  const a = x - w / 2,
    b = x + w / 2,
    t = y + h,
    d = level === 0 ? 0.012 : -0.095;
  panel(
    out,
    door ? 'wood' : 'pane',
    F,
    a,
    b,
    y,
    t,
    d,
    door ? fade(color.shadow, 0.94) : color.pane,
  );
  const m = 0.09;
  if (level === 0) {
    for (const u of [a, b]) panel(out, 'wood', F, u - m, u + m, y - m, t + m, 0.021, color.newer);
    for (const v of [y, t]) panel(out, 'wood', F, a + m, b - m, v - m, v + m, 0.021, color.newer);
    return;
  }
  for (const u of [a, b])
    fbox(out, 'wood', F, u - m, u + m, y - m, t + m, -0.109, 0.05, color.newer);
  for (const v of [y, t])
    fbox(out, 'wood', F, a + m, b - m, v - m, v + m, -0.109, 0.061, color.newer);
  fbox(out, 'wood', F, a - 0.13, b + 0.12, y - 0.126, y - 0.071, -0.06, 0.176, color.newer);
  for (let i = 1; i < lights; i++) {
    const u = mix(a, b, i / lights);
    panel(out, 'wood', F, u - 0.025, u + 0.025, y + 0.038, t - 0.032, d + 0.017, color.newer);
  }
  if (door) {
    fbox(out, 'wood', F, b - 0.214, b - 0.145, y + 1.05, y + 1.1, d + 0.028, d + 0.069, color.vent);
    fbox(out, 'wood', F, a + 0.17, b - 0.14, y + 0.28, y + 0.31, d + 0.022, d + 0.048, color.newer);
  } else if (level > 1) {
    const ys = lights === 3 ? [0.35, 0.67] : [0.51];
    for (const k of ys) {
      const hy = mix(y, t, k);
      panel(out, 'wood', F, a + 0.08, b - 0.08, hy - 0.013, hy + 0.013, d + 0.019, color.shadow);
    }
    if (hood) {
      const [l, r] = [a - 0.112, b + 0.112],
        spring = t + 0.157,
        peak = t + 0.334;
      segment(out, 'wood', F, [l, spring], [x, peak], 0.062, 0.065, color.newer);
      segment(out, 'wood', F, [x, peak], [r, spring], 0.062, 0.065, color.newer);
    }
  }
}

function wallBand(out, level, F, a, b, y, h, parts = []) {
  let p = a;
  for (const win of parts) {
    const [x, u] = [win.x - win.w / 2, win.x + win.w / 2];
    panel(out, 'board', F, p, x, y, h, 0, color.white);
    if (win.y > y + 0.001) panel(out, 'board', F, x, u, y, win.y, 0, color.white);
    if (win.y + win.h < h - 0.001) panel(out, 'board', F, x, u, win.y + win.h, h, 0, color.white);
    window(out, level, F, win);
    p = u;
  }
  panel(out, 'board', F, p, b, y, h, 0, color.white);
}

function facadeBanding(out, F, a, b, h = cornice) {
  fbox(out, 'frieze', F, a, b, h - 0.424, h, -0.04, 0.03, color.white);
  fbox(out, 'wood', F, a - 0.069, b + 0.076, h - 0.072, h + 0.068, -0.04, 0.135, color.newer);
  for (const x of [a + 0.071, b - 0.072])
    fbox(out, 'wood', F, x - 0.077, x + 0.077, floor, h - 0.042, -0.056, 0.033, color.newer);
}
function twoStoreys(out, level, F, a, b, low, upper) {
  wallBand(out, level, F, a, b, floor, 3.28, low);
  wallBand(out, level, F, a, b, 3.28, cornice - 0.42, upper);
  fbox(out, 'wood', F, a, b, 3.29, 3.38, -0.013, 0.061, color.shadow);
  facadeBanding(out, F, a, b);
}

function base(out) {
  const {
    north: [a, b, n],
    south: [x, u, s],
  } = body;
  block(out, 'stone', left, right, -1.02, floor, rail, road, color.stone, true);
  block(out, 'stone', a, b, -1.02, floor, n, rail, color.stone, true);
  block(out, 'stone', x, u, -0.23, floor, road, s, fade(color.stone, 1.06), true);
}
function mainFaces(out, level) {
  const N = nearTrack(rail),
    S = nearRoad(road);
  const {
    north: [a, b, n],
    south: [x, u, s],
  } = body;
  // Wall is physically split at each joined projection so there is no coplanar façade.
  twoStoreys(out, level, N, -right, -b, [{ x: -3.98, y: 1.43, w: 1.82, h: 1.22, lights: 3 }], []);
  twoStoreys(out, level, N, -a, -left, [{ x: 3.38, y: 1.45, w: 1.87, h: 1.22, lights: 3 }], []);
  twoStoreys(
    out,
    level,
    west(left),
    rail,
    road,
    [
      { x: -2.04, y: 1.27, w: 1.2, h: 1.35, hood: true },
      { x: 2.09, y: 1.28, w: 1.23, h: 1.34, hood: true },
    ],
    [
      { x: -2.04, y: 3.84, w: 1.52, h: 1.32, lights: 3 },
      { x: 2.09, y: 3.83, w: 1.55, h: 1.33, lights: 3 },
    ],
  );
  twoStoreys(
    out,
    level,
    east(right),
    -road,
    -rail,
    [
      { x: -2.02, y: 1.27, w: 1.21, h: 1.34, hood: true },
      { x: 2.12, y: 1.31, w: 1.19, h: 1.35, hood: true },
    ],
    [
      { x: -2.02, y: 3.83, w: 1.57, h: 1.3, lights: 3 },
      { x: 2.12, y: 3.83, w: 1.56, h: 1.33, lights: 3 },
    ],
  );
  twoStoreys(
    out,
    level,
    S,
    left,
    right,
    [
      { x: 2.4, y: 1.34, w: 0.78, h: 1.16 },
      { x: 4.79, y: 1.42, w: 1.01, h: 1.17 },
    ],
    [
      { x: -2.67, y: 3.81, w: 1.68, h: 1.38, lights: 3 },
      { x: 2.63, y: 3.9, w: 1.13, h: 1.26 },
    ],
  );

  const railEnd = nearTrack(n),
    yGable = cornice + 0.95;
  wallBand(out, level, railEnd, -b, -a, floor, 3.32, [
    { x: -0.25, y: 1.42, w: 1.53, h: 1.37, lights: 3 },
  ]);
  wallBand(out, level, railEnd, -b, -a, 3.32, cornice - 0.42, [
    { x: -0.25, y: 3.87, w: 1.69, h: 1.18, lights: 3 },
  ]);
  facadeBanding(out, railEnd, -b, -a);
  const p = (b + a) / 2;
  tri(out, 'board', P(b, cornice, n), P(a, cornice, n), P(p, yGable, n), color.white);
  quad4(
    out,
    'slate',
    P(a, cornice, n - 0.16),
    P(a, cornice, rail + 0.35),
    P(p, yGable, rail + 0.4),
    P(p, yGable, n - 0.16),
    color.roof,
  );
  quad4(
    out,
    'slate',
    P(p, yGable, n - 0.16),
    P(p, yGable, rail + 0.4),
    P(b, cornice, rail + 0.35),
    P(b, cornice, n - 0.16),
    fade(color.roof, 0.92),
  );
  for (const k of [a, b])
    beam(out, 'wood', P(k, cornice, n - 0.175), P(p, yGable, n - 0.175), 0.092, 0.103, color.newer);
  wallBand(out, level, west(a), n, rail, floor, cornice, [
    { x: (rail + n) / 2, y: 1.48, w: 0.7, h: 1.13 },
  ]);
  wallBand(out, level, east(b), -rail, -n, floor, cornice, []);
  const extra = nearRoad(s);
  wallBand(out, level, extra, x, u, floor, 3.13, [
    { x: -3.94, y: 1.81, w: 0.67, h: 0.69 },
    { x: -2.5, y: 1.81, w: 0.71, h: 0.74 },
  ]);
  wallBand(out, level, west(x), road, s, floor, 3.13, []);
  wallBand(out, level, east(u), -s, -road, floor, 3.13, [
    { x: -(road + s) / 2, y: floor + 0.053, w: 0.88, h: 1.9, door: true },
  ]);
  fbox(
    out,
    'stone',
    east(u),
    -s + 0.05,
    -road - 0.04,
    floor - 0.28,
    floor + 0.026,
    0.02,
    0.262,
    color.stone,
  );
  roofCap(out, level, x - 0.1, u + 0.105, road - 0.042, s + 0.185, 3.13, 3.94, -2.2, -1.19);
}

function roofCap(out, level, a, b, c, d, e, peak, coreA, coreB) {
  const v = (c + d) / 2;
  const [A, B, C, D, L, R] = [
    P(a, e, d),
    P(b, e, d),
    P(b, e, c),
    P(a, e, c),
    P(coreA, peak, v),
    P(coreB, peak, v),
  ];
  quad4(out, 'slate', A, B, R, L, color.roof);
  quad4(out, 'slate', C, D, L, R, fade(color.roof, 0.936));
  tri(out, 'slate', D, A, L, fade(color.roof, 0.97));
  tri(out, 'slate', B, C, R, fade(color.roof, 1.054));
  for (const [p, q] of [
    [A, B],
    [B, C],
    [C, D],
    [D, A],
  ])
    beam(out, 'wood', p, q, 0.151, 0.168, color.newer);
  if (level > 0) {
    beam(out, 'slate', L, R, 0.114, 0.13, fade(color.roof, 0.9));
    for (const [p, q] of [
      [A, L],
      [B, R],
      [C, R],
      [D, L],
    ])
      beam(out, 'slate', p, q, 0.098, 0.104, fade(color.roof, 0.94));
  }
}
function dormer(out, level, F, x, y, height, w, inward) {
  const a = x - w / 2,
    b = x + w / 2,
    t = y + height;
  blockFrame(out, level, F, a, b, y, t, x);
  for (const [x, dir] of [
    [a, 1],
    [b, -1],
  ]) {
    const p = F.P(x, y, 0),
      q = F.P(x, t, 0),
      r = F.P(x, t, -inward);
    tri(out, 'board', ...(dir > 0 ? [p, r, q] : [p, q, r]), color.newer);
  }
  const mid = x,
    peak = t + 0.385;
  tri(out, 'board', F.P(a, t, 0), F.P(b, t, 0), F.P(mid, peak, 0), color.newer);
  for (const [u, k, order] of [
    [a, mid, 0],
    [mid, b, 1],
  ]) {
    const first = order === 0 ? t : peak,
      second = order === 0 ? peak : t;
    quad4(
      out,
      'slate',
      F.P(u, first, 0.123),
      F.P(k, second, 0.123),
      F.P(k, second, -inward),
      F.P(u, first, -inward),
      fade(color.roof, 1.06),
    );
    segment(out, 'wood', F, [u, first], [k, second], 0.093, 0.106, color.newer);
  }
}
function blockFrame(out, level, F, a, b, y, t, center) {
  panel(out, 'board', F, a, b, y, t, 0, color.white);
  const l = center - 0.56,
    r = center + 0.56;
  if (level === 0) {
    panel(out, 'pane', F, l, r, y + 0.205, t - 0.16, 0.012, color.pane);
    return;
  }
  fbox(out, 'wood', F, l - 0.043, r + 0.043, y + 0.154, t - 0.106, -0.005, 0.058, color.newer);
  panel(out, 'pane', F, l, r, y + 0.207, t - 0.159, 0.062, color.pane);
  for (const x of [l + 0.17, center, r - 0.17])
    panel(out, 'wood', F, x - 0.024, x + 0.024, y + 0.207, t - 0.159, 0.065, color.newer);
  panel(out, 'wood', F, l, r, mix(y, t, 0.48), mix(y, t, 0.53), 0.068, color.newer);
  if (level > 2) {
    fbox(out, 'wood', F, l - 0.055, r + 0.055, y + 0.148, y + 0.193, -0.036, 0.104, color.newer);
    fbox(out, 'wood', F, l - 0.055, r + 0.055, t - 0.159, t - 0.113, -0.032, 0.099, color.newer);
  }
}

function roofAndDetail(out, level) {
  const y = cornice + 0.051,
    c = rail - 0.29,
    d = road + 0.29;
  roofCap(out, level, left - 0.29, right + 0.29, c, d, y, ridge, -2.36, 2.71);
  block(out, 'brick', 0.71, 1.39, 7.42, 9.62, -0.26, 0.42, color.brown);
  block(out, 'brick', 0.615, 1.495, 9.37, 9.55, -0.354, 0.521, fade(color.brown, 0.86));
  block(out, 'slate', 0.746, 1.37, 9.54, 9.67, -0.217, 0.395, color.vent);
  if (level > 0) {
    dormer(out, level, nearRoad(2.87), 0.47, 6.84, 1.03, 1.64, 1.48);
    dormer(out, level, west(-4.32), 0.085, 6.9, 1.07, 1.82, 0.98);
    const w = rail + 1.96;
    for (const u of [-3.24, 3.34]) {
      const y = 7.09;
      quad4(
        out,
        'pane',
        P(u + 0.26, y, w),
        P(u - 0.26, y, w),
        P(u - 0.26, y + 0.36, w + 0.49),
        P(u + 0.26, y + 0.36, w + 0.49),
        color.pane,
      );
      if (level > 1)
        for (const k of [u - 0.27, u + 0.27])
          beam(
            out,
            'wood',
            P(k, y + 0.007, w),
            P(k, y + 0.367, w + 0.49),
            0.035,
            0.041,
            color.shadow,
          );
    }
  }
}

function model(out, level) {
  base(out);
  mainFaces(out, level);
  roofAndDetail(out, level);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
