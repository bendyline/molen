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
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['stone', 'limestone'];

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
    name: 'Shaded church openings',
    roughness: 0.77,
  },
};
const [limed, warm, roseLight, iron, pane] = ['e1d8c3', '9b8b76', 'd1a78e', '423936', '342d2b'].map(
  rgb,
);
const { east, south } = site.axes;
const { frontZ, rearZ, left, right, buttresses } = site;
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
  face(o, 'plaster', f, 0, left, base, top, 0, tint);
  face(o, 'plaster', f, right, f.length, base, top, 0, tint);
  const curve = roundArch(half, [2, 4, 7, 11][level]);
  for (let i = 1; i < curve.length; i++) {
    const [a, y] = curve[i - 1],
      [b, h] = curve[i];
    quad4(
      o,
      'plaster',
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

const cream = rgb('e4d7bb'),
  block = rgb('cbc2af'),
  grey = rgb('a19788'),
  red = rgb('906956');
const terra = rgb('b98273'),
  rose = rgb('b98a7d'),
  midRose = rgb('a27769'),
  reddish = rgb('ae806e');
const dark = rgb('5d5860'),
  ochre = rgb('bca281'),
  bronze = rgb('736c53'),
  oak = rgb('5c3c2c');
const eaves = 17.6,
  wall = edge([left, frontZ], [right, frontZ]),
  wallU = (x) => x - left;
const pilasters = [-28.5, -20.28, -13.23, -5.36, 2.04, 10.1, 23.04, 28.58];
const trim = (o, slot, f, p, width, d, c) =>
  beamPath(
    o,
    slot,
    p.map(([x, y]) => f.P(x, y, d)),
    width,
    width * 0.72,
    c,
  );
const spin = (o, slot, p, profile, n, c, turn = 0) =>
  lathe(
    o,
    slot,
    Q(p),
    profile.map(([y, r]) => [y, r, r]),
    n,
    c,
    { rotation: turn + Math.atan2(east[1], east[0]) },
  );
const plinth = 'limestone';

function frontTrim(o, level) {
  face(o, 'plaster', wall, 0, wall.length, 0.3, eaves - 0.25, -0.347, cream);
  for (const [i, x] of pilasters.entries()) {
    const u = wallU(x),
      half = i === 0 || i === 7 ? 0.48 : 0.68,
      a = Math.max(0.015, u - half),
      b = Math.min(wall.length - 0.012, u + half);
    strip(o, 'stone', wall, a, b, 0.09, 17.92, -0.33, 0.39, grey);
    if (level >= 1) {
      const bands =
        level === 1
          ? [
              [0.16, 0.54, 0.46],
              [17.44, 0.54, 0.49],
            ]
          : [
              [0.16, 0.54, 0.46],
              [1.45, 0.27, 0.45],
              [3.05, 0.12, 0.39],
              [16.37, 0.21, 0.41],
              [17.44, 0.54, 0.49],
              [17.95, 0.42, 0.52],
            ];
      for (const [y, h, d] of bands) {
        strip(o, plinth, wall, a, b, y, y + h, -0.23, d, block);
      }
      strip(o, 'trim', wall, a + 0.17, b - 0.17, 3.2, 16.21, -0.015, 0.22, rose);
      if (level >= 2) {
        const n = level === 2 ? 21 : 40,
          h = 12.28 / n;
        for (let j = 0; j < n; j++) {
          const y = 3.25 + j * h,
            c = j % 2 === 0 ? block : grey;
          face(o, 'stone', wall, a, a + 0.16, y, y + h - 0.012, 0.409, c);
          face(o, 'stone', wall, b - 0.16, b, y, y + h - 0.012, 0.409, c);
        }
        for (const [off, c] of [
          [-0.111, block],
          [0.111, block],
        ])
          face(o, 'trim', wall, u + off - 0.027, u + off + 0.027, 3.31, 16.08, 0.222, c);
      }
    }
    if (i !== 0 && i !== 7)
      spin(
        o,
        plinth,
        [x, frontZ - 0.04],
        level === 1
          ? [
              [18.08, 0.57],
              [18.39, 0.43],
              [19.77, 0.04],
            ]
          : [
              [18.08, 0.57],
              [18.24, 0.57],
              [18.39, 0.43],
              [19.51, 0.166],
              [19.63, 0.14],
              [19.77, 0.04],
            ],
        level >= 2 ? 9 : 4,
        limed,
      );
  }
  for (const [y, h, d] of [
    [0.0, 0.39, 0.09],
    [1.13, 0.24, 0.15],
    [1.37, 0.27, 0.09],
    [16.87, 0.2, 0.08],
    [17.52, 0.27, 0.35],
    [17.8, 0.32, 0.25],
    [18.62, 0.13, 0.17],
  ]) {
    strip(
      o,
      y < 2 ? 'stone' : plinth,
      wall,
      0,
      wall.length,
      y,
      y + h,
      -0.35,
      d,
      y < 2 ? red : block,
    );
  }
  if (level >= 1) {
    const n = level === 1 ? 16 : level === 2 ? 26 : 67;
    for (let i = 0; i < n; i++) {
      const x = left + ((right - left) * (i + 0.5)) / n;
      if (Math.abs(x + 24.55) < 2.55) continue;
      if (level === 1)
        strip(o, plinth, wall, wallU(x) - 0.13, wallU(x) + 0.13, 18.06, 18.64, -0.11, 0.092, limed);
      else
        spin(
          o,
          plinth,
          [x, frontZ + 0.051],
          [
            [18.03, 0.135],
            [18.16, 0.14],
            [18.26, 0.091],
            [18.43, 0.14],
            [18.61, 0.082],
            [18.67, 0.103],
          ],
          5,
          limed,
        );
    }
  }
}
function body(o, level) {
  slab(o, 'stone', left, right, rearZ, frontZ + 0.025, -0.55, 0.42, red);
  slab(
    o,
    'plaster',
    left + 0.02,
    right - 0.01,
    rearZ + 0.021,
    frontZ - 0.347,
    0.24,
    eaves + 0.014,
    cream,
  );
  slab(
    o,
    'roof',
    left - 0.05,
    right + 0.05,
    rearZ - 0.11,
    frontZ - 0.14,
    eaves - 0.037,
    eaves + 0.141,
    terra,
  );
  for (const [a, b] of [
    [
      [right, frontZ],
      [right, rearZ],
    ],
    [
      [right, rearZ],
      [left, rearZ],
    ],
    [
      [left, rearZ],
      [left, frontZ],
    ],
  ]) {
    const f = edge(a, b);
    strip(o, 'stone', f, 0.04, f.length - 0.04, -0.071, 1.36, -0.056, 0.105, red);
    strip(o, plinth, f, 0.012, f.length - 0.012, eaves - 0.32, eaves + 0.155, -0.039, 0.19, block);
    if (level === 0) continue;
    const n = f.length > 35 ? 6 : 2;
    for (let i = 0; i < n; i++) {
      const u = (f.length * (i + 0.7)) / (n + 0.42);
      opening(o, f, u, 10.9, 1.31, 2.92, {
        head: 'round',
        frameWidth: level >= 2 ? 0.115 : 0,
        frameSlot: 'trim',
        glassSlot: 'glass',
        frame: block,
        glass: pane,
        d: 0.055,
        mullions: level >= 2 ? 2 : 0,
      });
      if (level >= 2) strip(o, plinth, f, u - 0.2, u + 0.2, 1.4, 16.91, -0.031, 0.122, ochre);
    }
  }
  frontTrim(o, level);
}

function window(o, f, u, y, w, h, level) {
  opening(o, f, u, y, w, h, {
    head: 'flat',
    frameWidth: level >= 2 ? 0.146 : 0.077,
    frameSlot: 'stone',
    glassSlot: 'glass',
    frame: grey,
    glass: pane,
    d: -0.074,
    mullions: level >= 2 ? 3 : 0,
    transoms: level >= 2 ? 3 : 0,
  });
  strip(o, plinth, f, u - w * 0.67, u + w * 0.67, y - 0.119, y - 0.022, -0.167, 0.137, block);
}
function portal(o, x, level) {
  const u = wallU(x),
    g = 2.91,
    doorL = 2.43,
    half = doorL / 2;
  const f = { length: g * 2, P: (x, y, d = 0) => wall.P(u - g + x, y, d + 0.085) };
  const curve = arch(o, f, g, half, 0.39, 4.22, 7.34, level, midRose, 0.27);
  archBorder(o, f, g, half, 0.43, 4.22, curve, level >= 1 ? level : 0, 0.26, reddish);
  opening(o, f, g, 0.43, doorL, 5.0, {
    head: 'round',
    frameWidth: level >= 2 ? 0.086 : 0,
    frameSlot: 'trim',
    glassSlot: 'door',
    frame: rose,
    glass: oak,
    d: -0.291,
  });
  for (const [y, h, d] of [
    [0.48, 0.36, 0.34],
    [6.8, 0.34, 0.5],
    [7.16, 0.22, 0.38],
    [9.84, 0.28, 0.5],
    [10.12, 0.22, 0.58],
    [10.31, 0.14, 0.47],
  ]) {
    if (level === 0 && y < 6.8) continue;
    strip(o, 'trim', f, 0.0, 2 * g, y, y + h, -0.058, d, reddish);
  }
  face(o, 'trim', f, 0.05, g * 2 - 0.05, 7.4, 9.82, 0.082, rose);
  window(o, wall, u, 12.65, 1.68, 2.66, level);
  for (const s of [1, -1]) {
    const a = g + s * 2.13,
      z = frontZ + 0.197;
    const profile =
      level === 1
        ? [
            [0.45, 0.36],
            [1.29, 0.212],
            [6.16, 0.186],
            [6.85, 0.35],
          ]
        : [
            [0.45, 0.36],
            [0.74, 0.39],
            [1.05, 0.283],
            [1.29, 0.212],
            [6.16, 0.186],
            [6.36, 0.24],
            [6.65, 0.31],
            [6.85, 0.35],
          ];
    spin(o, 'trim', [x + s * 2.13, z], profile, level >= 2 ? 10 : 4, rose);
    if (level >= 1) {
      strip(o, 'trim', f, a - 0.34, a + 0.34, 7.39, 9.85, -0.045, 0.26, midRose);
      if (level >= 2) {
        for (const y of [2.3, 3.12, 3.94, 4.77, 5.62]) {
          trim(
            o,
            'trim',
            f,
            [
              [a - 0.112, y - 0.12],
              [a + 0.014, y - 0.18],
              [a + 0.17, y],
              [a + 0.047, y + 0.18],
              [a - 0.113, y + 0.106],
            ],
            0.046,
            0.323,
            red,
          );
        }
      }
    }
  }
  if (level >= 1) {
    opening(o, f, g - 0.11, 7.62, 0.87, 1.75, {
      head: 'round',
      frameWidth: 0.103,
      frameSlot: 'trim',
      glassSlot: 'glass',
      frame: midRose,
      glass: pane,
      d: 0.112,
    });
    spin(
      o,
      plinth,
      [x - 0.11, frontZ + 0.387],
      [
        [7.63, 0.204],
        [7.82, 0.152],
        [8.5, 0.213],
        [8.73, 0.107],
        [8.96, 0.126],
        [9.02, 0.053],
      ],
      level >= 2 ? 8 : 5,
      ochre,
    );
    if (level >= 2) {
      for (const dx of level === 2 ? [-0.77, 0, 0.77] : [-0.85, -0.59, -0.27, 0.12, 0.44, 0.77]) {
        for (const y of level === 2 ? [1.16, 2.27, 3.38] : [1.16, 1.72, 2.27, 2.82, 3.38]) {
          const a = g + dx;
          trim(
            o,
            'door',
            f,
            [
              [a - 0.09, y],
              [a, y + 0.14],
              [a + 0.093, y],
              [a, y - 0.14],
              [a - 0.09, y],
            ],
            0.029,
            -0.277,
            red,
          );
        }
      }
    }
  }
}
function blindBay(o, level) {
  const x = 16.57,
    u = wallU(x),
    half = 5.81,
    W = 6.06;
  const f = { length: W * 2, P: (x, y, d = 0) => wall.P(u - W + x, y, d + 0.01) };
  const curve = arch(o, f, W, half, 1.63, 8.92, 16.7, level, cream, 0.34);
  if (level >= 1) {
    archBorder(o, f, W, half, 1.62, 8.92, curve, level, 0.181, block);
    archBorder(
      o,
      f,
      W,
      half - 0.21,
      1.64,
      8.91,
      roundArch(half - 0.21, level >= 2 ? 10 : 6),
      level,
      0.067,
      rose,
    );
  }
  window(o, wall, u, 10.47, 1.89, 2.89, level);
  if (level >= 2) {
    const n = level === 2 ? 16 : 25,
      rr = 1.29;
    trim(
      o,
      'trim',
      f,
      Array.from({ length: n + 1 }, (_, i) => {
        const t = (i * 2 * Math.PI) / n;
        return [W + rr * Math.cos(t), 6.37 + rr * 1.16 * Math.sin(t)];
      }),
      0.061,
      -0.295,
      rose,
    );
    trim(
      o,
      'trim',
      f,
      [
        [W - 3.51, 7.79],
        [W - 3.18, 8.97],
        [W - 2.24, 9.34],
        [W - 1.68, 9.1],
        [W - 0.63, 9.77],
        [W, 9.41],
        [W + 0.68, 9.77],
        [W + 1.61, 9.09],
        [W + 2.24, 9.34],
        [W + 3.18, 8.97],
        [W + 3.51, 7.8],
      ],
      0.085,
      -0.293,
      rose,
    );
  }
}

function spiral(o, x, level) {
  const baseZ = frontZ + 2.82,
    pierWidth = level === 0 ? 0.99 : 1.22,
    half = pierWidth / 2;
  slab(o, 'stone', x - 0.81, x + 0.81, baseZ - 0.73, baseZ + 0.8, -0.26, 0.49, red);
  slab(o, 'stone', x - half, x + half, baseZ - 0.53, baseZ + 0.58, 0.42, 7.37, block);
  slab(o, plinth, x - 0.75, x + 0.75, baseZ - 0.6, baseZ + 0.67, 7.25, 7.69, block);
  const centerZ = frontZ + 1.63,
    centerY = 9.52;
  const n = [5, 7, 11, 18][level],
    radius = [2.41, 1.89],
    inner = [0.985, 0.625],
    t0 = -0.137,
    t1 = Math.PI * 1.127;
  const at = (i, j, inside) => {
    const t = t0 + ((t1 - t0) * i) / n,
      r = inside ? inner : radius;
    return P(
      x + j * half,
      centerY - r[1] * Math.sin(t) + 0.13 * Math.cos(t),
      centerZ + r[0] * Math.cos(t),
    );
  };
  for (let i = 0; i < n; i++) {
    const tone = i % 3 === 1 ? limed : block;
    for (const j of [-1, 1]) {
      const p = [at(i, j, false), at(i + 1, j, false), at(i + 1, j, true), at(i, j, true)];
      quad4(o, 'stone', ...(j > 0 ? p : p.toReversed()), tone);
    }
    quad4(
      o,
      plinth,
      at(i, -1, false),
      at(i + 1, -1, false),
      at(i + 1, 1, false),
      at(i, 1, false),
      block,
    );
    quad4(
      o,
      plinth,
      at(i, 1, true),
      at(i + 1, 1, true),
      at(i + 1, -1, true),
      at(i, -1, true),
      limed,
    );
  }
  for (const [end, t] of [
    [0, -1],
    [n, 1],
  ]) {
    const p = [at(end, -1, false), at(end, -1, true), at(end, 1, true), at(end, 1, false)];
    quad4(o, plinth, ...(t > 0 ? p : p.toReversed()), block);
    const z = centerZ + (end > 0 ? -0.986 : 1.64),
      y = end > 0 ? 10.53 : 9.89;
    const n = level >= 2 ? 14 : 7,
      r = end > 0 ? 0.87 : 0.75;
    for (const j of [-1, 1]) {
      const p = Array.from({ length: n }, (_, i) => {
        const t = (i * 2 * Math.PI) / n;
        return P(x + j * (half + 0.016), y + r * Math.cos(t), z + r * Math.sin(t));
      });
      fan(o, plinth, j > 0 ? p : p.toReversed(), limed);
      if (level >= 2) {
        const scroll = Array.from({ length: n + 1 }, (_, i) => {
          const t = (i * 2 * Math.PI * 1.13) / n,
            rr = r * (0.76 - (0.73 * i) / n);
          return P(x + j * (half + 0.04), y + rr * Math.cos(t), z + rr * Math.sin(t));
        });
        beamPath(o, 'trim', scroll, 0.06, 0.06, ochre);
      }
    }
  }
  if (level >= 1)
    strip(o, 'stone', wall, wallU(x) - 0.36, wallU(x) + 0.36, 5.8, 10.91, -0.203, 0.3, grey);
}

function belfry(o, level) {
  const x = -24.51,
    z = frontZ - 2.78,
    half = 2.52;
  slab(o, 'stone', x - half, x + half, z - half, z + half, 0.1, 17.88, cream);
  const f0 = edge([x - half, z + half], [x + half, z + half]);
  window(o, f0, half, 3.22, 0.83, 0.92, level);
  if (level >= 1) window(o, f0, half, 13.37, 0.84, 1.39, level);
  const shaft = [
    [
      [x - half, z + half],
      [x + half, z + half],
    ],
    [
      [x + half, z + half],
      [x + half, z - half],
    ],
    [
      [x + half, z - half],
      [x - half, z - half],
    ],
    [
      [x - half, z - half],
      [x - half, z + half],
    ],
  ];
  for (const [i, [a, b]] of shaft.entries()) {
    const f = edge(a, b);
    arch(o, f, half, 1.0, 18.55, 22.25, 24.12, level, rose, 0.49);
    arch(o, f, half, 1.02, 24.66, 27.35, 29.37, level, midRose, 0.44);
    if (level >= 2) {
      for (const [y, s] of [
        [22.25, 1.0],
        [27.35, 1.02],
      ]) {
        archBorder(
          o,
          f,
          half,
          s,
          y - 2.5,
          y,
          roundArch(s, level >= 2 ? 7 : 4),
          level,
          0.167,
          roseLight,
        );
      }
      for (const u of [0.29, f.length - 0.29])
        for (const [y, h] of [
          [17.72, 24.17],
          [24.77, 29.37],
        ]) {
          strip(o, 'trim', f, u - 0.195, u + 0.195, y, h, -0.061, 0.211, roseLight);
        }
    }
    if (i !== 2 || level >= 1) {
      const p = Array.from({ length: level >= 2 ? 24 : 8 }, (_, k) => {
        const t = (2 * Math.PI * k) / (level >= 2 ? 24 : 8);
        return f.P(half + 0.71 * Math.cos(t), 19.57 + 0.71 * Math.sin(t), 0.142);
      });
      fan(o, 'trim', p, limed);
      for (const angle of [0, Math.PI * 0.686])
        beam(
          o,
          'metal',
          f.P(half, 19.57, 0.168),
          f.P(half + 0.45 * Math.cos(angle), 19.57 + 0.45 * Math.sin(angle), 0.168),
          0.048,
          0.037,
          iron,
        );
      if (level >= 2)
        for (let k = 0; k < 12; k++) {
          const a = (2 * Math.PI * k) / 12;
          beam(
            o,
            'metal',
            f.P(half + 0.598 * Math.cos(a), 19.57 + 0.598 * Math.sin(a), 0.161),
            f.P(half + 0.656 * Math.cos(a), 19.57 + 0.656 * Math.sin(a), 0.161),
            0.044,
            0.036,
            iron,
          );
        }
    }
  }
  for (const [y, h, w, c] of [
    [17.43, 18.02, 2.8, grey],
    [18.05, 18.6, 2.81, rose],
    [24.03, 24.56, 2.78, roseLight],
    [29.27, 29.63, 2.75, roseLight],
  ]) {
    slab(o, 'trim', x - w, x + w, z - w, z + w, y, h, c);
  }
  const n = level === 0 ? 5 : level === 1 ? 7 : 11;
  for (const [y, r] of [
    [21.41, 0.61],
    [26.71, 0.57],
  ])
    spin(
      o,
      'metal',
      [x, z],
      [
        [y - 0.49, r],
        [y - 0.36, r],
        [y + 0.045, r * 0.76],
        [y + 0.48, r * 0.49],
        [y + 0.59, r * 0.18],
      ],
      n,
      bronze,
    );
  spin(
    o,
    'roof',
    [x, z],
    [
      [29.5, 2.85],
      [29.83, 2.87],
      [30.17, 2.56],
      [30.8, 2.35],
      [31.37, 1.49],
      [31.57, 1.49],
      [31.86, 1.83],
      [32.2, 1.79],
      [32.4, 1.22],
      [32.68, 0.9],
      [34.83, 0.29],
      [35.14, 0.18],
    ],
    level >= 2 ? 12 : 6,
    dark,
    0.3927,
  );
  const y = 35.11;
  beam(o, 'metal', P(x, y, z), P(x, y + 0.85, z), 0.061, 0.057, iron);
  beam(o, 'metal', P(x - 0.29, y + 0.53, z), P(x + 0.29, y + 0.53, z), 0.051, 0.054, iron);
}

function dome(o, level) {
  const x = 16.62,
    z = 0.82,
    n = [8, 12, 24, 32][level];
  const foot = [
    [17.48, 6.31],
    [17.94, 6.53],
    [18.21, 6.53],
    [18.38, 6.04],
    [23.02, 6.05],
    [23.36, 6.36],
    [23.74, 6.4],
    [23.96, 6.18],
  ];
  spin(o, 'trim', [x, z], foot, 8, rose, 0.3926990817);
  const domeProfile = [
    [23.94, 6.15],
    [24.52, 6.06],
    [25.46, 5.8],
    [26.39, 5.4],
    [27.43, 4.68],
    [28.31, 3.85],
    [29.06, 2.81],
    [29.63, 1.48],
    [29.81, 1.3],
  ];
  spin(
    o,
    'roof',
    [x, z],
    level === 0 ? domeProfile.filter((_, i) => i % 2 === 0) : domeProfile,
    n,
    terra,
    0.3926990817,
  );
  const rings = Array.from({ length: 8 }, (_, i) => (2 * Math.PI * i) / 8 + Math.PI / 8);
  if (level >= 1) {
    for (const [i, t] of rings.entries()) {
      const p = (r) => [x + r * Math.cos(t), z + r * Math.sin(t)];
      const v = p(6.05),
        w = p(6.31);
      if (level >= 2)
        spin(
          o,
          'trim',
          w,
          [
            [18.21, 0.42],
            [18.53, 0.42],
            [18.8, 0.317],
            [22.58, 0.251],
            [22.82, 0.343],
            [23.17, 0.4],
          ],
          8,
          roseLight,
        );
      const u = (2 * Math.PI * (i + 0.5)) / 8 + Math.PI / 8,
        a = 0.79;
      const f = edge(
        [x + 5.66 * Math.cos(u) - a * Math.sin(u), z + 5.66 * Math.sin(u) + a * Math.cos(u)],
        [x + 5.66 * Math.cos(u) + a * Math.sin(u), z + 5.66 * Math.sin(u) - a * Math.cos(u)],
      );
      if (level >= 2 || i % 2 === 0) thinWindow(o, f, a, 19.45, 1.1, 2.26, level, reddish);
      if (level >= 2)
        beamPath(
          o,
          'trim',
          domeProfile.map(([y, r]) => {
            const pnt = p(r + 0.052);
            return P(pnt[0], y + 0.031, pnt[1]);
          }),
          0.201,
          0.102,
          midRose,
        );
      if (level >= 2) {
        const f = edge(
          [v[0] + a * Math.sin(t), v[1] - a * Math.cos(t)],
          [v[0] - a * Math.sin(t), v[1] + a * Math.cos(t)],
        );
        trim(
          o,
          'trim',
          f,
          [
            [a - 0.56, 22.44],
            [a - 0.41, 22.91],
            [a, 23.02],
            [a + 0.39, 22.91],
            [a + 0.57, 22.44],
          ],
          0.104,
          0.093,
          roseLight,
        );
        const pt = (da, y, r) => P(x + r * Math.cos(u + da), y, z + r * Math.sin(u + da));
        const tint = i % 2 === 0 ? dark : cream;
        quad4(
          o,
          'roof',
          pt(0, 28.86, 3.23),
          pt(0.081, 28.0, 4.24),
          pt(0, 27.36, 4.84),
          pt(-0.081, 28.0, 4.24),
          tint,
        );
      }
    }
  }
  spin(
    o,
    'trim',
    [x, z],
    [
      [29.72, 1.38],
      [29.96, 1.41],
      [30.16, 1.16],
      [31.81, 1.13],
      [32.04, 1.29],
      [32.17, 1.25],
      [32.66, 0.67],
      [32.83, 0.12],
    ],
    level >= 2 ? 12 : 6,
    rose,
  );
  if (level >= 2) {
    for (const t of rings) {
      const a = 0.27,
        y = 30.39,
        r = 1.17;
      const f = edge(
        [x + r * Math.cos(t) - a * Math.sin(t), z + r * Math.sin(t) + a * Math.cos(t)],
        [x + r * Math.cos(t) + a * Math.sin(t), z + r * Math.sin(t) - a * Math.cos(t)],
      );
      thinWindow(o, f, a, y, 0.37, 1.19, level, midRose);
    }
  }
  beam(o, 'metal', P(x, 32.83, z), P(x, 33.65, z), 0.055, 0.053, iron);
  beam(o, 'metal', P(x - 0.27, 33.32, z), P(x + 0.27, 33.32, z), 0.049, 0.052, iron);
}

function skyline(out) {
  slab(out, 'stone', left, right, rearZ, frontZ, -0.5, 0.31, red);
  slab(out, 'plaster', left, right, rearZ, frontZ, 0.22, eaves, cream);
  strip(out, plinth, wall, 0, wall.length, 17.24, 17.99, -0.16, 0.36, block);
  for (const x of pilasters.slice(1, -1)) {
    const u = wallU(x);
    strip(out, 'stone', wall, u - 0.37, u + 0.37, 0.25, 17.61, 0.002, 0.095, grey);
  }
  for (const x of [-1.66, 6.02]) {
    const u = wallU(x);
    face(out, 'trim', wall, u - 2.5, u + 2.5, 0.44, 8.97, 0.051, rose);
    opening(out, wall, u, 0.48, 2.61, 4.91, {
      head: 'round',
      frameWidth: 0,
      glassSlot: 'door',
      glass: oak,
      d: 0.061,
    });
  }
  const u = wallU(16.57),
    half = 5.38;
  trim(
    out,
    'trim',
    wall,
    roundArch(half, 4).map(([a, y]) => [u + a, 9.12 + y]),
    0.24,
    0.035,
    ochre,
  );
  face(out, 'glass', wall, u - 0.92, u + 0.92, 10.53, 13.04, 0.039, pane);
  for (const x of buttresses.centers) spiral(out, x, 0);
  const x = -24.51,
    z = frontZ - 2.78,
    r = 2.52;
  slab(out, 'stone', x - r, x + r, z - r, z + r, 0.1, 18.25, ochre);
  for (const [y, h, w] of [
    [17.82, 18.51, 2.83],
    [23.9, 24.52, 2.78],
    [29.16, 29.61, 2.67],
  ])
    slab(out, 'trim', x - w, x + w, z - w, z + w, y, h, rose);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const u = x + a * 1.69,
        w = z + b * 1.69;
      slab(out, 'trim', u - 0.81, u + 0.81, w - 0.81, w + 0.81, 18.49, 29.37, rose);
    }
  spin(
    out,
    'roof',
    [x, z],
    [
      [29.52, 2.7],
      [30.24, 2.34],
      [31.3, 1.48],
      [32.18, 1.68],
      [32.52, 0.87],
      [35.15, 0.12],
    ],
    6,
    dark,
    0.3927,
  );
  const d = 16.62,
    h = 0.82;
  spin(
    out,
    'trim',
    [d, h],
    [
      [17.6, 6.15],
      [18.04, 6.39],
      [18.42, 6.1],
      [23.78, 6.31],
    ],
    8,
    rose,
    0.3927,
  );
  spin(
    out,
    'roof',
    [d, h],
    [
      [23.74, 6.25],
      [24.98, 5.95],
      [26.43, 5.37],
      [28.17, 3.97],
      [29.67, 1.44],
    ],
    8,
    terra,
    0.3927,
  );
  spin(
    out,
    'trim',
    [d, h],
    [
      [29.56, 1.36],
      [31.8, 1.22],
      [32.24, 1.29],
      [32.83, 0.18],
    ],
    6,
    rose,
  );
}
export function buildLevel(out, level) {
  if (level === 0) {
    skyline(out);
    return;
  }
  body(out, level);
  for (const x of [-1.66, 6.02]) portal(out, x, level);
  for (const x of [-16.73, -9.37, 26.07]) {
    window(out, wall, wallU(x), 11.28, 1.96, 2.71, level);
    if (level >= 1) window(out, wall, wallU(x), 3.11, 1.34, 2.2, level);
  }
  blindBay(out, level);
  for (const x of buttresses.centers) spiral(out, x, level);
  belfry(out, level);
  dome(out, level);
}
export const buildSkyline = layered((o) => buildLevel(o, 0), { over: LAYERS });
export const buildDistrict = layered((o) => buildLevel(o, 1), { over: LAYERS });
export const buildStreet = layered((o) => buildLevel(o, 2), { over: LAYERS });
export const buildCloseup = layered((o) => buildLevel(o, 3), { over: LAYERS });
export const buildMaster = buildCloseup;
