import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.96 },
  board: { slot: 'door', graph: 'wood_vertical', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const cedar = ['9f8871', 'aca087', '91785e', '82705a', 'b8a992', '8e755d'].map(rgb);
const stone = ['9b9585', '888675', 'aeaa96', 'a99e85', 'b5a996', '898878'].map(rgb);
const tile = ['5c6c80', '64788b', '6e8295', '5c6e81', '79889a', '667789'].map(rgb);
const lime = ['e3ded1', 'd8d3c7', 'e6ded0', 'ccc6b7'].map(rgb);
const black = rgb('22272a'),
  chalk = rgb('e3dac2');
const { axis, front, shape } = site,
  { deck, roof, wall, pad, stairs } = shape;
const D = deck.top;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
function box(out, slot, a, b, y, h, v, w, color, bottom = false) {
  if (Math.min(b - a, h - y, w - v) > 0.003)
    fbox(out, slot, F, a, b, y, h, v, w, color, { bottom });
}
function face(out, slot, coords, color, direction) {
  const [a, b, c, d] = coords.map((row) => P(...row));
  const x = b.map((n, i) => n - a[i]),
    y = c.map((n, i) => n - a[i]);
  const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]],
    m = P(...direction);
  const invert = n.reduce((s, v, i) => s + v * m[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(invert ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(invert ? [c, b] : [b, c]), color);
}

const red = rgb('a05346'),
  garnet = rgb('773c34'),
  green = rgb('517166'),
  blackGreen = rgb('3c6256'),
  gold = rgb('ad8958'),
  charcoal = rgb('423d32');

const teal = rgb('4e806d'),
  vermilion = rgb('b25442'),
  blue = rgb('4c83a6'),
  lapis = rgb('34567f'),
  jade = rgb('6b947b'),
  cream = rgb('e0d6ba'),
  pale = rgb('d2b58a');

function passage(out, level) {
  box(out, 'stone', pad.left, pad.right, pad.bottom, pad.top, pad.back, pad.front, stone[0]);
  box(
    out,
    'tread',
    pad.left - 0.018,
    pad.right + 0.017,
    pad.top - 0.058,
    pad.top + 0.003,
    pad.back - 0.018,
    pad.front + 0.018,
    stone[2],
  );
  for (const a of stairs) {
    const n = level === 0 ? Math.min(3, a.steps) : a.steps;
    for (let i = 0; i < n; i++) {
      const v = a.front + (a.back - a.front) * ((i + 1) / n),
        t = a.front + (a.back - a.front) * (i / n);
      const lo = Math.min(v, t),
        hi = Math.max(v, t),
        y = a.ground + ((a.rise - a.ground) * (i + 1)) / n;
      box(
        out,
        'tread',
        a.u - a.half,
        a.u + a.half,
        a.ground - 0.11,
        y,
        lo - 0.009,
        hi + 0.009,
        stone[(i + 3) % stone.length],
      );
      if (level > 1)
        face(
          out,
          'tread',
          [
            [a.u - 0.011, y + 0.004, lo + 0.015],
            [a.u + 0.009, y + 0.004, lo + 0.015],
            [a.u + 0.007, y + 0.004, hi - 0.013],
            [a.u - 0.009, y + 0.004, hi - 0.013],
          ],
          stone[0],
          [0, 1, 0],
        );
    }
  }
  if (level > 0) {
    for (let i = 0; i < 6; i++) {
      const u = pad.left + ((pad.right - pad.left) * i) / 6,
        w = pad.left + ((pad.right - pad.left) * (i + 1)) / 6;
      for (const y of [pad.top - 0.483, pad.top - 0.296, pad.top - 0.126])
        face(
          out,
          'stone',
          [
            [u + 0.017, y, pad.front + 0.013],
            [w - 0.019, y + 0.006, pad.front + 0.014],
            [w - 0.022, y + 0.109, pad.front + 0.017],
            [u + 0.02, y + 0.124, pad.front + 0.017],
          ],
          stone[(i + 3) % stone.length],
          [0, 0, 1],
        );
    }
    for (const v of [-1.142, -0.832, -0.444, -0.065, 0.324, 0.716, 1.097, 1.26])
      face(
        out,
        'tread',
        [
          [pad.left + 0.022, D + 0.006, v],
          [pad.right - 0.019, D + 0.006, v],
          [pad.right - 0.019, D + 0.006, v + 0.011],
          [pad.left + 0.022, D + 0.006, v + 0.011],
        ],
        stone[3],
        [0, 1, 0],
      );
  }
}
function squaredFrame(out, level) {
  for (const s of [-1, 1]) {
    const u = s * 1.616;
    for (const v of [-1.042, 0.969]) {
      box(out, 'tread', u - 0.151, u + 0.156, D + 0.003, D + 0.105, v - 0.158, v + 0.161, stone[2]);
      box(
        out,
        'post',
        u - 0.109,
        u + 0.109,
        D + 0.087,
        D + 2.355,
        v - 0.111,
        v + 0.113,
        s > 0 ? red : garnet,
        true,
      );
      if (level > 0) {
        box(
          out,
          'post',
          u - 0.132,
          u + 0.134,
          D + 2.112,
          D + 2.352,
          v - 0.138,
          v + 0.139,
          vermilion,
          true,
        );
        box(
          out,
          'timber',
          u - 0.217,
          u + 0.218,
          D + 2.257,
          D + 2.395,
          v - 0.222,
          v + 0.232,
          blackGreen,
          true,
        );
        box(
          out,
          'timber',
          u - 0.161,
          u + 0.167,
          D + 2.344,
          D + 2.478,
          v - 0.251,
          v + 0.248,
          teal,
          true,
        );
      }
    }
    const blade = s * (wall.portalHalf + 0.119);
    box(
      out,
      'board',
      blade - 0.049,
      blade + 0.048,
      D + 0.071,
      D + 1.922,
      -0.502,
      0.808,
      teal,
      true,
    );
    box(out, 'board', blade - 0.062, blade + 0.057, D + 0.088, D + 1.876, 0.765, 0.873, red, true);
    const a = Math.min(s * 0.933, s * 1.617),
      b = Math.max(s * 0.933, s * 1.617);
    box(out, 'lime', a, b, D + 0.056, D + 1.892, -0.941, -0.764, lime[2]);
    box(out, 'board', a, b, D + 0.048, D + 2.123, 0.832, 1.005, garnet, true);
    box(out, 'board', a + 0.041, b - 0.043, D + 0.146, D + 1.887, 0.998, 1.027, teal, true);
    for (const y of [D + 0.118, D + 0.786, D + 1.453, D + 1.872])
      box(out, 'timber', a + 0.01, b - 0.011, y - 0.029, y + 0.03, 1.014, 1.049, red, true);
    if (level > 0) {
      for (const y of [D + 0.308, D + 0.923, D + 1.542]) {
        box(
          out,
          'timber',
          blade - 0.078,
          blade + 0.076,
          y - 0.026,
          y + 0.029,
          -0.473,
          0.791,
          blackGreen,
          true,
        );
        box(
          out,
          'paint',
          blade - s * 0.062 - 0.01,
          blade - s * 0.062 + 0.011,
          y + 0.039,
          y + 0.065,
          0.628,
          0.685,
          black,
        );
      }
      for (const v of [-0.358, -0.144, 0.058, 0.243, 0.462, 0.651]) {
        face(
          out,
          'board',
          [
            [blade - s * 0.057, D + 0.137, v],
            [blade - s * 0.057, D + 0.137, v + 0.013],
            [blade - s * 0.057, D + 1.889, v + 0.013],
            [blade - s * 0.057, D + 1.889, v],
          ],
          jade,
          [-s, 0, 0],
        );
      }
    }
  }
  for (const v of [-1.039, 1.064]) {
    box(out, 'timber', -1.81, 1.828, D + 2.101, D + 2.262, v - 0.139, v + 0.147, garnet, true);
    box(out, 'timber', -1.942, 1.951, D + 2.259, D + 2.413, v - 0.216, v + 0.174, teal, true);
    if (level > 0)
      for (const [i, y] of [2.172, 2.233, 2.35, 2.4].entries())
        box(
          out,
          'timber',
          -1.814,
          1.836,
          D + y - 0.016,
          D + y + 0.016,
          v + 0.159,
          v + 0.179,
          i % 2 ? red : green,
          true,
        );
  }
  box(out, 'timber', -1.89, 1.871, D + 2.3, D + 2.392, -1.172, 1.188, cedar[3], true);
  if (level > 0) {
    const c = level === 1 ? 12 : level === 2 ? 20 : 29;
    for (let i = 0; i < c; i++) {
      const u = -1.764 + (3.528 * (i + 0.5)) / c;
      box(
        out,
        'timber',
        u - 0.023,
        u + 0.024,
        D + 2.226,
        D + 2.319,
        -1.207,
        1.236,
        i % 2 ? green : cedar[2],
        true,
      );
    }
  }
}
const glyphs = [
  [
    [
      [1, 8],
      [1, 0],
      [8, 0],
      [8, 8],
      [7, 9],
    ],
    [
      [1, 2],
      [3, 2],
    ],
    [
      [1, 4],
      [4, 4],
      [4, 0],
    ],
    [
      [5, 0],
      [5, 4],
      [8, 4],
    ],
    [
      [6, 2],
      [8, 2],
    ],
  ],
  [
    [
      [1, 0],
      [3, 2],
    ],
    [
      [0, 4],
      [2, 4],
      [1, 7],
      [0, 8],
      [3, 8],
      [5, 9],
      [9, 8],
    ],
    [
      [4, 0],
      [4, 2],
    ],
    [
      [7, 0],
      [6, 2],
    ],
    [
      [3, 2],
      [9, 2],
    ],
    [
      [6, 2],
      [5, 3],
    ],
    [
      [4, 3],
      [8, 3],
      [8, 7],
      [4, 7],
      [4, 3],
    ],
    [
      [5, 4],
      [7, 4],
    ],
    [
      [5, 6],
      [7, 6],
    ],
  ],
  [
    [
      [1, 0],
      [2, 1],
    ],
    [
      [0, 4],
      [2, 4],
      [1, 7],
      [3, 8],
      [8, 9],
    ],
    [
      [5, 0],
      [5, 2],
    ],
    [
      [7, 0],
      [8, 1],
    ],
    [
      [4, 2],
      [8, 2],
    ],
    [
      [4, 2],
      [4, 7],
    ],
    [
      [4, 4],
      [8, 4],
    ],
    [
      [4, 5],
      [8, 5],
    ],
    [
      [4, 7],
      [9, 7],
    ],
    [
      [6, 2],
      [6, 7],
    ],
    [
      [4, 1],
      [3, 2],
      [3, 4],
    ],
  ],
];
function sign(out, level) {
  if (level === 0) return;
  const y = D + 2.204,
    v = 1.31;
  box(out, 'timber', -0.661, 0.663, y - 0.239, y + 0.205, 1.157, v, vermilion, true);
  box(out, 'paint', -0.59, 0.591, y - 0.176, y + 0.148, v - 0.005, v + 0.016, black, true);
  if (level === 1) return;
  for (const [i, glyph] of glyphs.entries())
    for (const path of glyph)
      for (const [j, [x, z]] of path.slice(0, -1).entries()) {
        const [a, b] = path[j + 1],
          u = (i - 1) * 0.373;
        const U = u + (x - 4.5) * 0.031,
          W = u + (a - 4.5) * 0.031,
          h = y + (4.5 - z) * 0.029,
          k = y + (4.5 - b) * 0.029;
        const q = 0.012 / Math.hypot(W - U, k - h),
          m = (k - h) * q,
          n = (W - U) * q,
          d = v + 0.021;
        face(
          out,
          'paint',
          [
            [U - m, h + n, d],
            [W - m, k + n, d],
            [W + m, k - n, d],
            [U + m, h - n, d],
          ],
          cream,
          [0, 0, 1],
        );
      }
  const segments = level === 2 ? 32 : 47;
  for (const s of [-1, 1]) {
    for (let i = 0; i < segments; i++) {
      const u = -0.63 + (1.26 * i) / segments,
        w = -0.63 + (1.26 * (i + 1)) / segments;
      const g = (x) => y + s * 0.183 + 0.014 * Math.sin(s * 44 * x),
        d = v + 0.019;
      face(
        out,
        'paint',
        [
          [u, g(u) - 0.012, d],
          [w, g(w) - 0.012, d],
          [w, g(w) + 0.012, d],
          [u, g(u) + 0.012, d],
        ],
        i % 8 < 6 ? blue : lapis,
        [0, 0, 1],
      );
      const h = (x) => y - 0.194 + 0.011 * Math.sin(44 * x + 1.31);
      face(
        out,
        'paint',
        [
          [u, h(u) - 0.004, d + 0.002],
          [w, h(w) - 0.004, d + 0.002],
          [w, h(w) + 0.004, d + 0.002],
          [u, h(u) + 0.004, d + 0.002],
        ],
        pale,
        [0, 0, 1],
      );
    }
    for (let i = 0; i < 12; i++) {
      const h = y - 0.177 + i * 0.027,
        a = s * (0.621 + 0.008 * Math.sin(i * 0.87));
      face(
        out,
        'paint',
        [
          [a - 0.012, h, v + 0.019],
          [a + 0.013, h, v + 0.019],
          [a + 0.013, h + 0.032, v + 0.019],
          [a - 0.012, h + 0.032, v + 0.019],
        ],
        i % 4 === 0 ? gold : blue,
        [0, 0, 1],
      );
    }
  }
}
function tileRoof(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  const T = (u, t, s, y = 0) => [
    u * (length - 0.02 * t),
    D +
      eaves +
      (ridge - eaves) * t * (0.451 + 0.549 * t) +
      endLift * Math.pow(Math.abs(u), 4) * (1 - 0.63 * t) +
      y,
    s * depth * (1 - t),
  ];
  const ts = level === 0 ? [0, 0.477, 1] : [0, 0.122, 0.264, 0.452, 0.662, 0.831, 1];
  const us =
    level === 0
      ? [-1, -0.6, 0, 0.61, 1]
      : [-1, -0.861, -0.642, -0.395, -0.176, 0, 0.18, 0.387, 0.667, 0.862, 1];
  for (const s of [-1, 1]) {
    for (const [j, t] of ts.slice(0, -1).entries()) {
      const k = ts[j + 1];
      for (const [i, u] of us.slice(0, -1).entries())
        face(
          out,
          'tile',
          [T(u, t, s), T(us[i + 1], t, s), T(us[i + 1], k, s), T(u, k, s)],
          tile[(i + j) % tile.length],
          [0, 1, 0],
        );
    }
    for (const [i, u] of us.slice(0, -1).entries()) {
      const w = us[i + 1],
        a = T(u, 0, s, -0.06),
        b = T(w, 0, s, -0.06);
      face(out, 'tile', [T(u, 0, s), T(w, 0, s), b, a], tile[(i + 2) % tile.length], [0, 0, s]);
      face(
        out,
        'timber',
        [a, b, [b[0], D + 2.401, s * 1.348], [a[0], D + 2.401, s * 1.348]],
        garnet,
        [0, -1, 0],
      );
      face(
        out,
        'timber',
        [
          [a[0], D + 2.401, s * 1.348],
          [b[0], D + 2.401, s * 1.348],
          [w * 1.861, D + 2.298, s * 1.11],
          [u * 1.86, D + 2.298, s * 1.11],
        ],
        green,
        [0, -1, 0],
      );
    }
    if (level > 0) {
      const count = level === 1 ? 16 : level === 2 ? 27 : 38,
        seg = level === 1 ? [0, 0.25, 0.53, 1] : ts;
      for (let i = 0; i < count; i++) {
        const u = -0.974 + (1.948 * (i + 0.5)) / count,
          w = level === 1 ? 0.018 : 0.014;
        const [x, y, v] = T(u, 0, s);
        for (const [j, t] of seg.slice(0, -1).entries()) {
          const k = seg[j + 1];
          face(
            out,
            'tile',
            [T(u - w, t, s, 0.006), T(u, t, s, 0.039), T(u, k, s, 0.039), T(u - w, k, s, 0.006)],
            tile[(i + 1) % tile.length],
            [0, 1, 0],
          );
          face(
            out,
            'tile',
            [T(u, t, s, 0.039), T(u + w, t, s, 0.006), T(u + w, k, s, 0.006), T(u, k, s, 0.039)],
            tile[(i + 3) % tile.length],
            [0, 1, 0],
          );
        }
        const sides = level === 1 ? 5 : 8;
        for (let k = 0; k < sides; k++) {
          const a = (2 * Math.PI * k) / sides,
            b = (2 * Math.PI * (k + 1)) / sides;
          const disk = (t, r, h, d) => [x + r * Math.cos(t), y + h + r * Math.sin(t), d];
          face(
            out,
            'tile',
            [
              [x, y - 0.012, v + s * 0.005],
              disk(a, 0.067, -0.012, v + s * 0.005),
              disk(b, 0.067, -0.012, v + s * 0.005),
            ],
            tile[(i + 2) % tile.length],
            [0, 0, s],
          );
          if (level > 1) {
            const z = s * 1.594;
            face(
              out,
              'timber',
              [[x, y - 0.162, z], disk(a, 0.051, -0.162, z), disk(b, 0.051, -0.162, z)],
              teal,
              [0, 0, s],
            );
            face(
              out,
              'paint',
              [
                disk(a, 0.037, -0.162, z + s * 0.006),
                disk(b, 0.037, -0.162, z + s * 0.006),
                disk(b, 0.024, -0.162, z + s * 0.006),
                disk(a, 0.024, -0.162, z + s * 0.006),
              ],
              i % 3 ? gold : vermilion,
              [0, 0, s],
            );
          }
        }
        if (level > 1)
          face(
            out,
            'timber',
            [
              [x - 0.043, D + 2.348, s * 1.22],
              [x + 0.043, D + 2.348, s * 1.22],
              [x + 0.047, y - 0.151, s * 1.55],
              [x - 0.046, y - 0.151, s * 1.55],
            ],
            teal,
            [0, -1, 0],
          );
      }
    }
    for (const [j, t] of ts.slice(0, -1).entries()) {
      const k = ts[j + 1],
        p = [T(s, t, -1), T(s, t, 1), T(s, k, 1)];
      if (k < 1) p.push(T(s, k, -1));
      face(out, 'board', p, j % 2 ? red : garnet, [s, 0, 0]);
    }
    // The gable boards hang on down to the soffit and the beam ends, banded like those above.
    const rows = [
      [T(s, 0, 1)[1], depth],
      [D + 2.401, 1.348],
      [D + 2.298, 1.11],
    ];
    const at = (k) => {
      const row = k < 3 ? rows[0].map((n, i) => n + ((rows[1][i] - n) * k) / 3) : rows[k - 2];
      return [-1, 1].map((side) => [s * length, row[0], side * row[1]]);
    };
    for (let k = 0; k < 4; k++)
      face(
        out,
        'board',
        [...at(k), ...at(k + 1).toReversed()],
        k % 2 ? garnet : red,
        [s, 0, 0],
      );
  }
  for (const [i, u] of us.slice(0, -1).entries()) {
    const v = us[i + 1],
      a = T(u, 1, 1),
      b = T(v, 1, 1);
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [
          T(u, 0.926, s, -0.02),
          T(v, 0.926, s, -0.02),
          [b[0], b[1] + 0.112, 0],
          [a[0], a[1] + 0.111, 0],
        ],
        tile[(i + 4) % tile.length],
        [0, 1, 0],
      );
  }
}
function build(out, level) {
  passage(out, level);
  squaredFrame(out, level);
  sign(out, level);
  tileRoof(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
