import {
  abox,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.91 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.66 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.88 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
};
const C = {
  brick: rgb('a76c51'),
  brickShade: rgb('8d573f'),
  lime: rgb('e9e9e0'),
  panels: rgb('d7d8d0'),
  frieze: rgb('b5ac9b'),
  cornice: rgb('e2d9c4'),
  stone: rgb('e6e0d3'),
  ceiling: rgb('dedbd0'),
  slate: rgb('807d77'),
  shallowRoof: rgb('a6a29a'),
  porch: rgb('ac7760'),
  wood: rgb('2c302d'),
  brown: rgb('684e3f'),
  archShade: rgb('d5d1c6'),
  glass: rgb('54616b'),
};
const axis = site.axes;
const orient = ([x, h, z]) => [x * axis.u[0] + z * axis.v[0], h, x * axis.u[1] + z * axis.v[1]];
const wrapped = (out) => ({
  addQuad(s, m, p, n, uv, c) {
    out.addQuad(s, m, p.map(orient), orient(n), uv, c);
  },
  addTriangle(s, m, p, n, uv, c) {
    out.addTriangle(s, m, p.map(orient), orient(n), uv, c);
  },
});
const box = (out, m, a, b, low, high, l, r, c, base) =>
  abox(out, m, [a, low, l], [b, high, r], c, { bottom: base ?? false });
const trim = (out, F, left, right, low, high, d0, d1) =>
  fbox(out, 'plaster', F, left, right, low, high, d0, d1, C.lime);

function face(out, F, u0, u1, y0, y1, c, depth = 0, slot = 'brick') {
  if (u1 - u0 > 0.001 && y1 - y0 > 0.001)
    quad4(
      out,
      slot,
      F.P(u0, y0, depth),
      F.P(u1, y0, depth),
      F.P(u1, y1, depth),
      F.P(u0, y1, depth),
      c,
    );
}
function pane(out, F, a, b, lo, hi, lod, shutters, pediment = false) {
  const depth = -0.1;
  const points = [F.P(a, lo, depth), F.P(b, lo, depth), F.P(b, hi, depth), F.P(a, hi, depth)];
  out.addQuad(
    'glass',
    'metric:uv',
    points,
    [F.normal[0], 0, F.normal[1]],
    [
      [0.11, 0.15],
      [0.89, 0.15],
      [0.89, 0.85],
      [0.11, 0.85],
    ],
    C.glass,
  );
  if (lod === 1) {
    trim(out, F, a - 0.056, b + 0.056, lo - 0.052, lo + 0.018, -0.104, 0.062);
    if (shutters) {
      fbox(out, 'wood', F, a - 0.34, a - 0.06, lo, hi, 0.012, 0.063, C.wood);
      fbox(out, 'wood', F, b + 0.06, b + 0.34, lo, hi, 0.012, 0.063, C.wood);
    }
    return;
  }
  trim(out, F, a - 0.065, a + 0.025, lo, hi, -0.105, 0.035);
  trim(out, F, b - 0.025, b + 0.065, lo, hi, -0.105, 0.035);
  trim(out, F, a - 0.085, b + 0.085, lo - 0.065, lo + 0.035, -0.105, 0.105);
  trim(out, F, a - 0.075, b + 0.075, hi - 0.035, hi + 0.06, -0.105, 0.048);
  if (lod >= 2) {
    for (const fraction of lod === 3 ? [1 / 6, 1 / 3, 0.5, 2 / 3, 5 / 6] : [0.33, 0.67])
      trim(
        out,
        F,
        a,
        b,
        lo + (hi - lo) * fraction,
        lo + (hi - lo) * fraction + 0.032,
        depth + 0.004,
        depth + 0.017,
      );
    trim(
      out,
      F,
      (a + b) * 0.5 - 0.014,
      (a + b) * 0.5 + 0.014,
      lo,
      hi,
      depth + 0.007,
      depth + 0.019,
    );
  }
  if (shutters) {
    fbox(out, 'wood', F, a - 0.39, a - 0.1, lo + 0.01, hi, 0.014, 0.071, C.wood);
    fbox(out, 'wood', F, b + 0.1, b + 0.39, lo + 0.01, hi, 0.014, 0.071, C.wood);
    if (lod === 3) {
      for (let i = 1; i <= 12; i++) {
        const h = lo + ((hi - lo) * i) / 13;
        face(out, F, a - 0.377, a - 0.113, h - 0.011, h + 0.005, rgb('222823'), 0.073, 'wood');
        face(out, F, b + 0.113, b + 0.377, h - 0.011, h + 0.005, rgb('222823'), 0.073, 'wood');
      }
    }
  }
  if (pediment) {
    trim(out, F, a - 0.17, b + 0.17, hi + 0.075, hi + 0.159, -0.01, 0.135);
    tri(
      out,
      'plaster',
      F.P(a - 0.15, hi + 0.16, 0.105),
      F.P(b + 0.15, hi + 0.16, 0.105),
      F.P((a + b) / 2, hi + 0.37, 0.105),
      C.lime,
    );
  }
}
function brickWall(out, F, bottom, top, rows, lod, c = C.brick) {
  let bottomBand = bottom;
  for (const row of lod === 0 ? [] : rows) {
    const { lo, hi, centres, width, shutters = true, pediment = false } = row;
    face(out, F, 0, F.length, bottomBand, lo, c);
    let edge = 0;
    for (const centre of centres) {
      const [a, b] = [centre - width / 2, centre + width / 2];
      face(out, F, edge, a, lo, hi, c);
      pane(out, F, a, b, lo, hi, lod, shutters, pediment);
      edge = b;
    }
    face(out, F, edge, F.length, lo, hi, c);
    bottomBand = hi;
  }
  face(out, F, 0, F.length, bottomBand, top, c);
}
function entrance(out, F, a, b, lo, hi, lod, paint = C.wood) {
  const mid = (a + b) / 2;
  fbox(out, 'wood', F, a, b, lo, hi, -0.142, -0.108, paint);
  for (const j of [a, b]) trim(out, F, j - 0.067, j + 0.067, lo, hi + 0.082, -0.148, 0.064);
  trim(out, F, a - 0.098, b + 0.098, hi - 0.01, hi + 0.1, -0.148, 0.12);
  if (lod > 1) {
    for (const center of [mid - 0.27, mid + 0.27]) {
      for (const [low, high] of [
        [lo + 0.2, lo + 0.76],
        [lo + 1.02, hi - 0.17],
      ])
        fbox(out, 'wood', F, center - 0.17, center + 0.17, low, high, -0.107, -0.077, paint);
    }
    fbox(out, 'wood', F, mid - 0.014, mid + 0.014, lo + 0.045, hi - 0.045, -0.11, -0.073, C.brown);
  }
}

function facade(out, F, low, top, rows, lod, tint) {
  let prev = low;
  for (const [lo, hi, bays] of lod === 0 ? [] : rows) {
    face(out, F, 0, F.length, prev, lo, tint);
    let last = 0;
    for (const [center, width, kind] of bays) {
      const a = center - width * 0.5,
        b = center + width * 0.5;
      face(out, F, last, a, lo, hi, tint);
      if (kind === 'door' || kind === 'white') {
        entrance(out, F, a, b, lo, hi, lod, kind === 'white' ? C.panels : C.wood);
      } else {
        pane(out, F, a, b, lo, hi, lod, kind === 'sash');
      }
      last = b;
    }
    face(out, F, last, F.length, lo, hi, tint);
    prev = hi;
  }
  face(out, F, 0, F.length, prev, top, tint);
}
const [x0, x1] = [-5.825, 5.79];
const mainX = -3.54;
const [n, s] = [-3.135, 3.148];
const { floor, upper, apron, stair } = site;
const eave = upper + 2.464;
const ridge = eave + 1.227;
const bottom = -0.455;
const trimColor = rgb('e9e4d9');
const stoneColor = rgb('aaa497');
const ironColor = rgb('3a3a37');

function wallDetail(out, F, lo, hi, ranges, lod) {
  facade(out, F, lo, hi, ranges, lod, C.brick);
  trim(out, F, 0, F.length, hi - 0.146, hi + 0.033, -0.027, 0.109);
  if (lod >= 1) trim(out, F, -0.04, F.length + 0.04, hi - 0.064, hi + 0.038, 0.092, 0.173);
}

function gableFace(out, F, y, apex) {
  tri(out, 'brick', F.P(0, y, 0), F.P(F.length, y, 0), F.P(F.length / 2, apex, 0), C.brick);
}

function roof(out, lo, hi, a, b, e, summit, lod) {
  const z = (a + b) / 2;
  const aa = [lo, e, a],
    ab = [hi, e, a],
    ba = [lo, e, b],
    bb = [hi, e, b];
  const L = [lo, summit, z],
    R = [hi, summit, z];
  quad4(out, 'slate', aa, L, R, ab, C.slate);
  quad4(out, 'slate', ba, bb, R, L, C.slate);
  if (lod < 2) return;
  const count = Math.ceil((hi - lo) / 0.55);
  for (let j = 1; j < count; j++) {
    const x = lo + ((hi - lo) * j) / count;
    for (const end of [a, b]) {
      const rail = [
        [x - 0.013, e + 0.018, end],
        [x - 0.013, summit + 0.018, z],
        [x + 0.013, summit + 0.018, z],
        [x + 0.013, e + 0.018, end],
      ];
      if (end === b) rail.reverse();
      quad4(out, 'slate', ...rail, rgb('696b67'));
    }
  }
}

function brickChimney(out, x, z, h, lod) {
  box(out, 'brick', x - 0.274, x + 0.274, ridge - 0.48, h, z - 0.24, z + 0.258, rgb('8a513e'));
  box(out, 'brick', x - 0.315, x + 0.315, h - 0.06, h + 0.065, z - 0.292, z + 0.301, C.brickShade);
  if (lod > 1) {
    box(out, 'brick', x - 0.328, x + 0.328, h + 0.064, h + 0.121, z - 0.305, z + 0.314, C.brick);
    box(out, 'iron', x - 0.201, x + 0.201, h + 0.119, h + 0.187, z - 0.173, z + 0.182, ironColor);
  }
}

function mainHouse(out, lod) {
  const south = wallFace([mainX, s], [x1, s]),
    north = wallFace([x1, n], [mainX, n]);
  const east = wallFace([x1, s], [x1, n]),
    west = wallFace([mainX, n], [mainX, s]);
  const mk = (F, fs, w, type = 'window') => fs.map((f) => [f * F.length, w, type]);
  const southUpper = mk(south, [0.18, 0.455, 0.715, 0.876], 0.84, 'sash');
  const northUpper = mk(north, [0.175, 0.397, 0.673, 0.878], 0.83);
  wallDetail(
    out,
    south,
    bottom,
    eave,
    [
      [
        floor + 0.62,
        floor + 2.27,
        [
          [6.79, 0.95, 'door'],
          [8.283, 0.71, 'window'],
        ],
      ],
      [upper + 0.39, upper + 2.05, southUpper],
    ],
    lod,
  );
  wallDetail(
    out,
    north,
    bottom,
    eave,
    [
      [floor + 0.54, floor + 2.21, mk(north, [0.208, 0.667, 0.833], 1.01)],
      [upper + 0.39, upper + 2.05, northUpper],
    ],
    lod,
  );
  wallDetail(
    out,
    east,
    bottom,
    eave,
    [
      [floor + 0.72, floor + 2.24, mk(east, [0.61], 0.91)],
      [upper + 0.45, upper + 1.99, mk(east, [0.61], 0.88)],
    ],
    lod,
  );
  wallDetail(
    out,
    west,
    upper - 0.015,
    eave,
    [
      [
        upper + 0.015,
        upper + 2.08,
        [
          [1.8, 1.0, 'window'],
          [4.65, 0.91, 'white'],
        ],
      ],
    ],
    lod,
  );
  gableFace(out, east, eave, ridge);
  gableFace(out, west, eave, ridge);
  roof(out, mainX - 0.177, x1 + 0.174, n - 0.19, s + 0.215, eave + 0.045, ridge + 0.058, lod);
  brickChimney(out, x1 - 0.42, 0.02, ridge + 1.203, lod);
  brickChimney(out, mainX + 0.44, -0.045, ridge + 1.137, lod);
}

function bayWindow(out, lod) {
  if (lod === 0) return;
  const y = floor + 0.577,
    high = floor + 1.98;
  const vertices = [
    [-0.681, s - 0.038],
    [-0.406, s + 0.52],
    [0.906, s + 0.52],
    [1.168, s - 0.038],
  ];
  for (let i = 1; i < vertices.length; i++) {
    const F = wallFace(vertices[i - 1], vertices[i]);
    trim(out, F, -0.023, F.length + 0.026, y - 0.046, y + 0.147, -0.032, 0.031);
    trim(out, F, -0.025, F.length + 0.026, high - 0.058, high + 0.081, -0.023, 0.047);
    if (lod === 1) {
      face(out, F, 0, F.length, y + 0.126, high - 0.029, C.glass, -0.017, 'glass');
    } else {
      pane(out, F, 0.069, F.length - 0.067, y + 0.17, high - 0.067, lod, false);
      for (const u of [0.047, F.length - 0.046])
        trim(out, F, u - 0.042, u + 0.042, y + 0.103, high + 0.014, -0.043, 0.026);
    }
  }
  box(out, 'slate', -0.715, 1.199, high + 0.023, high + 0.108, s - 0.048, s + 0.56, C.slate, false);
  box(out, 'plaster', -0.713, 1.2, y - 0.058, y + 0.015, s - 0.048, s + 0.543, trimColor, false);
}

function woodenRail(out, F, Y, lod) {
  trim(out, F, 0.018, F.length - 0.019, Y + 0.059, Y + 0.116, -0.034, 0.032);
  trim(out, F, 0.018, F.length - 0.019, Y + 0.82, Y + 0.891, -0.043, 0.041);
  for (const x of [0.05, F.length - 0.048])
    trim(out, F, x - 0.04, x + 0.04, Y + 0.06, Y + 0.904, -0.056, 0.053);
  if (lod < 2) return;
  const g = F.length * 0.49;
  for (const [a, b, c, d] of [
    [0, g, 0.15, 0.789],
    [0, g, 0.789, 0.15],
    [g, F.length, 0.15, 0.789],
    [g, F.length, 0.789, 0.15],
  ]) {
    const P = [
      F.P(a, Y + c - 0.023, 0.01),
      F.P(b, Y + d - 0.023, 0.01),
      F.P(b, Y + d + 0.023, 0.01),
      F.P(a, Y + c + 0.023, 0.01),
    ];
    quad4(out, 'plaster', ...P, trimColor);
    quad4(out, 'plaster', ...P.toReversed(), trimColor);
  }
}

function westKitchen(out, lod) {
  const N = wallFace([mainX, n], [x0, n]),
    W = wallFace([x0, n], [x0, s]),
    S = wallFace([x0, s], [mainX, s]);
  wallDetail(
    out,
    N,
    bottom,
    upper - 0.149,
    [[floor + 0.49, floor + 1.779, [[1.07, 0.79, 'window']]]],
    lod,
  );
  wallDetail(
    out,
    W,
    bottom,
    upper - 0.149,
    [
      [
        floor + 0.36,
        floor + 1.928,
        [
          [1.028, 0.67, 'window'],
          [3.86, 1.77, 'window'],
        ],
      ],
    ],
    lod,
  );
  wallDetail(
    out,
    S,
    bottom,
    upper - 0.149,
    [[floor + 0.01, floor + 1.96, [[1.01, 0.78, 'door']]]],
    lod,
  );
  box(
    out,
    'slate',
    x0 - 0.06,
    mainX + 0.023,
    upper - 0.155,
    upper,
    n - 0.063,
    s + 0.063,
    rgb('858375'),
    true,
  );
  woodenRail(out, wallFace([stair.highX + 0.024, s], [mainX - 0.053, s]), upper, lod);
  woodenRail(out, wallFace([x0 - 0.026, n], [x0 - 0.026, s]), upper, lod);
  woodenRail(out, wallFace([mainX - 0.055, n], [x0 - 0.026, n]), upper, lod);
}

function stairAndPatio(out, lod) {
  const [x, y, z] = stairDeck();
  const { steps, lowX, highX, z0, z1, floor: grade } = stair;
  for (let i = 0; i < steps; i++) {
    const a = lowX + ((highX - lowX) * i) / steps;
    const b = lowX + ((highX - lowX) * (i + 1)) / steps;
    const y = grade + ((upper - grade) * (i + 1)) / steps;
    box(out, 'paving', b, a + 0.007, bottom, y, z0, z1, C.porch, false);
    if (lod >= 2)
      box(
        out,
        'paving',
        b - 0.002,
        a + 0.025,
        y - 0.027,
        y + 0.009,
        z0 - 0.002,
        z1 + 0.018,
        C.brickShade,
        false,
      );
  }
  box(out, 'paving', x0 - 0.036, x, grade - 0.28, y, z0, z, C.porch, false);
  if (lod >= 1) {
    woodenRail(out, wallFace([x0 - 0.034, z1 + 0.026], [highX - 0.035, z1 + 0.026]), upper, lod);
    for (const z of [z1 - 0.074, z0 + 0.065]) {
      const a = lowX + 0.028,
        b = highX + 0.011,
        h = grade + 0.801,
        k = upper + 0.754;
      for (const [x, y] of [
        [a, h],
        [(a + b) / 2, (h + k) / 2],
        [b, k],
      ]) {
        box(out, 'iron', x - 0.018, x + 0.018, y - 0.81, y, z - 0.019, z + 0.019, ironColor, false);
      }
      const corners = [
        [a, h - 0.016, z],
        [b, k - 0.016, z],
        [b, k + 0.026, z],
        [a, h + 0.026, z],
      ];
      quad4(out, 'iron', ...corners, ironColor);
      quad4(out, 'iron', ...corners.toReversed(), ironColor);
    }
  }
  for (let ix = 0; ix < 2; ix++)
    for (let iz = 0; iz < 2; iz++) {
      const j = iz * 3 + ix,
        [a, b, c, d] = [apron[j], apron[j + 3], apron[j + 4], apron[j + 1]];
      quad4(out, 'stone', a, b, c, d, stoneColor);
    }
}
function stairDeck() {
  return [stair.highX + 0.006, stair.upper, stair.z1 + 0.032];
}

function build(out, lod) {
  const M = wrapped(out);
  mainHouse(M, lod);
  westKitchen(M, lod);
  bayWindow(M, lod);
  stairAndPatio(M, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
