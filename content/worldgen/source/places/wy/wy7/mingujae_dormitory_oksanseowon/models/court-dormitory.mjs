import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.95 },
  leaf: { slot: 'door', graph: 'wood_vertical', roughness: 0.95 },
  beam: { slot: 'trim', graph: 'wood_plain', roughness: 0.97 },
  ochre: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  base: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  curb: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};

const gold = rgb('cca86d'),
  pale = rgb('d8b67c'),
  white = rgb('d0cab5');
const ochre = rgb('b89258'),
  red = rgb('a2574b'),
  redLit = rgb('ad6456'),
  darkRed = rgb('713d36');
const roofGrey = ['606b77', '687381', '596573', '727982', '656c77', '5a6772'].map(rgb);
const stone = ['958d7a', 'a69c85', 'b1a38a', '8e836e', 'b4a88f', '9a927f'].map(rgb);
const jade = rgb('6a8873'),
  teal = rgb('467767'),
  tealDark = rgb('395d4e');
const wood = rgb('543a2e'),
  shade = rgb('31382e'),
  plaster = rgb('b8a47e'),
  ink = rgb('332d21');

const variants = new Map([
  [
    'mingujae_dormitory_oksanseowon',
    { openBays: [0, 3], plaque: ['studio', 'seek', 'keen'], skirtEnd: -1 },
  ],
  [
    'amsujae_dormitory_oksanseowon',
    { openBays: [1, 4], plaque: ['studio', 'study', 'dark'], skirtEnd: 1 },
  ],
]);

// Simple carved stroke paths read from right to left, as on the two original signs.
const signs = {
  studio: [
    [
      [3, 0],
      [4, 1],
      [4, 2],
    ],
    [
      [0, 2],
      [8, 2],
    ],
    [
      [1, 3],
      [2, 4],
      [1, 5],
    ],
    [
      [3, 3],
      [3, 4],
      [2, 5],
    ],
    [
      [5, 3],
      [6, 4],
      [5, 5],
    ],
    [
      [7, 3],
      [7, 4],
      [6, 5],
    ],
    [
      [0, 6],
      [8, 6],
    ],
    [
      [2, 6],
      [2, 9],
    ],
    [
      [6, 6],
      [6, 9],
    ],
    [
      [2, 7],
      [6, 7],
    ],
    [
      [3, 8],
      [5, 8],
    ],
  ],
  seek: [
    [
      [1, 2],
      [7, 2],
    ],
    [
      [4, 0],
      [4, 9],
      [3, 8],
    ],
    [
      [6, 0],
      [7, 1],
    ],
    [
      [0, 3],
      [2, 5],
    ],
    [
      [8, 3],
      [6, 5],
    ],
    [
      [4, 5],
      [2, 7],
      [0, 8],
    ],
    [
      [5, 5],
      [7, 7],
      [9, 8],
    ],
  ],
  keen: [
    [
      [2, 0],
      [1, 2],
    ],
    [
      [2, 1],
      [4, 1],
    ],
    [
      [1, 3],
      [4, 3],
      [4, 8],
      [1, 8],
      [1, 3],
    ],
    [
      [0, 5],
      [5, 5],
    ],
    [
      [2, 3],
      [3, 7],
    ],
    [
      [7, 0],
      [6, 2],
      [5, 3],
    ],
    [
      [6, 2],
      [9, 2],
    ],
    [
      [8, 3],
      [7, 6],
      [5, 8],
    ],
    [
      [6, 4],
      [7, 6],
      [9, 9],
    ],
  ],
  study: [
    [
      [2, 0],
      [1, 2],
      [0, 4],
    ],
    [
      [1, 3],
      [1, 9],
    ],
    [
      [3, 2],
      [3, 7],
    ],
    [
      [6, 0],
      [4, 3],
    ],
    [
      [5, 2],
      [9, 2],
    ],
    [
      [8, 2],
      [7, 4],
      [5, 5],
    ],
    [
      [5, 3],
      [7, 5],
      [9, 5],
    ],
    [
      [8, 5],
      [5, 7],
    ],
    [
      [9, 6],
      [6, 8],
    ],
    [
      [9, 7],
      [6, 9],
    ],
  ],
  dark: [
    [
      [0, 0],
      [8, 0],
      [8, 9],
      [7, 9],
    ],
    [
      [0, 0],
      [0, 9],
    ],
    [
      [0, 2],
      [2, 2],
    ],
    [
      [0, 4],
      [2, 4],
    ],
    [
      [6, 2],
      [8, 2],
    ],
    [
      [6, 4],
      [8, 4],
    ],
    [
      [4, 1],
      [5, 2],
    ],
    [
      [3, 3],
      [7, 3],
    ],
    [
      [3, 4],
      [6, 4],
    ],
    [
      [2, 5],
      [7, 5],
    ],
    [
      [3, 6],
      [6, 6],
      [6, 8],
      [3, 8],
      [3, 6],
    ],
    [
      [3, 7],
      [6, 7],
    ],
  ],
};

export function buildDormitory(out, site, level) {
  const { axis, front, shape } = site;
  const { openBays, plaque, skirtEnd } = variants.get(site.id);
  const { deck, foundation, base, wall, roof } = shape;
  const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
  const D = deck.top;
  const F = { P };
  /** The end walls over the ceiling, 3 cm behind the face of the walls below. */
  const wallEnd = wall.right + 0.055;
  const box = (slot, a, b, y, h, v, w, color, bottom = false) => {
    if (Math.min(b - a, h - y, w - v) > 0.003)
      fbox(out, slot, F, a, b, y, h, v, w, color, { bottom });
  };
  function face(slot, coords, color, desired) {
    const [a, b, c, d] = coords.map((p) => P(...p));
    const A = b.map((x, i) => x - a[i]),
      B = c.map((x, i) => x - a[i]);
    const n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
    const expected = P(...desired);
    const reverse = n.reduce((sum, x, i) => sum + x * expected[i], 0) < 0;
    if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), color);
    else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), color);
  }
  function panel(u0, u1, y0, y1, v, tone, frame) {
    face(
      'ochre',
      [
        [u0, y0, v],
        [u1, y0, v],
        [u1, y1, v],
        [u0, y1, v],
      ],
      tone,
      [0, 0, 1],
    );
    if (level === 0) return;
    const b = 0.025,
      d = 0.042,
      x = u0 + d,
      w = u1 - d,
      y = y0 + d,
      h = y1 - d;
    const rectangles = [
      [x, x + b, y, h],
      [w - b, w, y, h],
      [x + b, w - b, y, y + b],
      [x + b, w - b, h - b, h],
    ];
    for (const [a, r, m, n] of rectangles)
      face(
        'paint',
        [
          [a, m, v + 0.006],
          [r, m, v + 0.006],
          [r, n, v + 0.006],
          [a, n, v + 0.006],
        ],
        frame,
        [0, 0, 1],
      );
  }
  function portal(i) {
    const u = 2.114 * (i - 2),
      l = u - 1.057,
      r = u + 1.057,
      v = wall.front;
    box('beam', l + 0.099, r - 0.099, D + 1.707, D + 1.791, 1.15, 1.335, tealDark);
    box('beam', l + 0.094, r - 0.094, D + 1.799, D + 2.018, 1.126, 1.299, teal);
    if (level > 0)
      for (const e of [1.823, 1.924])
        box('beam', l + 0.107, r - 0.107, D + e, D + e + 0.031, 1.298, 1.315, tealDark);
    if (openBays.includes(i)) {
      box('ochre', l + 0.119, r - 0.119, D, D + 1.82, wall.back, wall.back + 0.062, ochre);
      if (level > 0) {
        for (const s of [-1, 1]) {
          const u2 = u + s * 0.942;
          face(
            'ochre',
            [
              [u2, D, -1.49],
              [u2, D, 1.067],
              [u2, D + 1.7, 1.067],
              [u2, D + 1.7, -1.49],
            ],
            ochre,
            [-s, 0, 0],
          );
          const q = u2 - s * 0.006;
          const a = -1.356,
            b = 0.943,
            y = D + 0.121,
            h = D + 1.585,
            k = 0.045;
          for (const [p, z, m, n] of [
            [a, a + k, y, h],
            [b - k, b, y, h],
            [a + k, b - k, y, y + k],
            [a + k, b - k, h - k, h],
          ])
            face(
              'paint',
              [
                [q, m, p],
                [q, m, z],
                [q, n, z],
                [q, n, p],
              ],
              s === 1 ? darkRed : wood,
              [-s, 0, 0],
            );
          box('beam', u2 - 0.054, u2 + 0.054, D + 0.011, D + 0.081, -1.44, 1.07, darkRed);
        }
        for (const a of [-0.58, 0, 0.58])
          panel(u + a - 0.255, u + a + 0.255, D + 0.19, D + 1.568, wall.back + 0.071, ochre, wood);
      }
      return;
    }
    box('ochre', l + 0.128, r - 0.128, D + 0.058, D + 1.75, v - 0.103, v + 0.022, ochre);
    box('leaf', u - 0.669, u + 0.669, D + 0.227, D + 1.538, v + 0.005, v + 0.058, tealDark);
    if (level === 0) return;
    const inset = 0.055;
    box('paint', u - 0.64, u + 0.64, D + 0.254, D + 1.518, v + 0.057, v + 0.069, rgb('909074'));
    for (const s of [-1, 1]) {
      const c = u + s * 0.332,
        a = c - 0.311,
        b = c + 0.311,
        y = D + 0.269,
        h = D + 1.5;
      box('leaf', a, a + inset, y, h, v + 0.066, v + 0.117, teal);
      box('leaf', b - inset, b, y, h, v + 0.066, v + 0.117, teal);
      for (const d of [y, y + 0.405, y + 0.844, h - inset])
        box('leaf', a, b, d, d + inset, v + 0.066, v + 0.117, jade);
      if (level > 0) {
        const slats = level === 1 ? 8 : level === 2 ? 11 : 15;
        for (let j = 1; j < slats; j++) {
          const x = a + inset + ((b - a - 2 * inset) * j) / slats;
          // Two visible grain-bearing faces keep the lattice narrow at runtime.
          face(
            'leaf',
            [
              [x - 0.009, y + 0.041, v + 0.111],
              [x + 0.01, y + 0.041, v + 0.112],
              [x + 0.01, h - 0.04, v + 0.112],
              [x - 0.009, h - 0.04, v + 0.111],
            ],
            j % 3 === 0 ? jade : teal,
            [0, 0, 1],
          );
          if (level > 1)
            face(
              'leaf',
              [
                [x + 0.01, y + 0.041, v + 0.112],
                [x + 0.016, y + 0.041, v + 0.074],
                [x + 0.016, h - 0.04, v + 0.074],
                [x + 0.01, h - 0.04, v + 0.112],
              ],
              tealDark,
              [1, 0, 0],
            );
        }
        const crossbars = level === 1 ? 3 : level === 2 ? 5 : 8;
        for (let j = 1; j < crossbars; j++) {
          const h0 = y + (j * (h - y)) / crossbars;
          face(
            'leaf',
            [
              [a + 0.035, h0 - 0.006, v + 0.092],
              [b - 0.036, h0 - 0.006, v + 0.092],
              [b - 0.036, h0 + 0.008, v + 0.092],
              [a + 0.035, h0 + 0.008, v + 0.092],
            ],
            tealDark,
            [0, 0, 1],
          );
        }
        box(
          'paint',
          u + s * 0.07 - 0.012,
          u + s * 0.07 + 0.012,
          D + 0.772,
          D + 0.835,
          v + 0.112,
          v + 0.149,
          ink,
        );
      }
    }
    panel(l + 0.169, u - 0.728, D + 0.24, D + 1.534, v + 0.034, gold, darkRed);
    panel(u + 0.727, r - 0.169, D + 0.24, D + 1.534, v + 0.034, gold, darkRed);
    box('beam', l + 0.11, r - 0.11, D + 0.153, D + 0.233, v + 0.002, v + 0.099, red);
    box('leaf', l + 0.166, r - 0.166, D + 0.057, D + 0.145, v + 0.029, v + 0.055, teal);
    panel(l + 0.122, r - 0.122, D + 1.562, D + 1.731, 1.092, gold, wood);
  }
  function mainFrame() {
    box('beam', deck.left, deck.right, D - deck.thickness, D, deck.back, deck.front, redLit, true);
    if (level > 0) {
      for (let i = 1; i < 26; i++) {
        const u = deck.left + (i * (deck.right - deck.left)) / 26;
        face(
          'beam',
          [
            [u - 0.006, D + 0.004, deck.back + 0.025],
            [u + 0.006, D + 0.004, deck.back + 0.025],
            [u + 0.006, D + 0.004, deck.front - 0.018],
            [u - 0.006, D + 0.004, deck.front - 0.018],
          ],
          wood,
          [0, 1, 0],
        );
      }
      box(
        'beam',
        deck.left - 0.013,
        deck.right + 0.013,
        D - 0.104,
        D - 0.06,
        deck.front - 0.026,
        deck.front + 0.014,
        darkRed,
      );
    }
    for (const [i, p] of foundation.entries()) {
      const { u, front, rear } = p;
      for (const [v, g] of [
        [1.479, front],
        [-1.476, rear],
      ]) {
        const step = Math.min(D - 0.356, g + 0.095);
        box(
          'base',
          u - 0.153,
          u + 0.158,
          step - 0.6,
          D - 0.141,
          v - 0.134,
          v + 0.134,
          stone[(i + 1) % stone.length],
        );
        if (level > 0)
          box(
            'curb',
            u - 0.172,
            u + 0.177,
            step - 0.05,
            step + 0.073,
            v - 0.154,
            v + 0.157,
            stone[(i + 3) % stone.length],
          );
      }
      const col = [wall.back + 0.049, 1.281];
      for (const v of col) {
        const y = D + 0.073;
        box(
          'post',
          u - 0.115,
          u + 0.115,
          y,
          D + 2.044,
          v - 0.124,
          v + 0.124,
          i % 2 === 0 ? red : redLit,
        );
        if (level > 0) {
          box('post', u - 0.14, u + 0.141, D + 0.017, y, v - 0.146, v + 0.149, darkRed);
          box('post', u - 0.155, u + 0.156, D + 1.914, D + 2.061, v - 0.165, v + 0.166, darkRed);
          box('beam', u - 0.238, u + 0.243, D + 1.954, D + 2.112, v - 0.168, v + 0.172, tealDark);
          box('beam', u - 0.151, u + 0.153, D + 2.073, D + 2.136, v - 0.263, v + 0.247, teal);
        }
      }
    }
    for (let i = 0; i < 5; i++) portal(i);
    box('beam', wall.left - 0.068, wall.right + 0.071, D + 1.993, D + 2.061, 1.215, 1.46, darkRed);
    box(
      'ochre',
      wall.left,
      wall.right,
      D + 0.071,
      D + 2.05,
      wall.back - 0.04,
      wall.back + 0.012,
      plaster,
    );
    for (const s of [-1, 1]) {
      const u = s * wall.right;
      box('ochre', u - 0.083, u + 0.085, D + 0.049, D + 2.08, wall.back, 1.18, ochre);
      if (level > 0) {
        for (const v of [-0.66, 0.26])
          box('post', u - 0.109, u + 0.109, D + 0.052, D + 1.94, v - 0.046, v + 0.051, red);
        box('beam', u - 0.131, u + 0.129, D + 0.044, D + 0.116, wall.back, 1.24, darkRed);
        box('beam', u - 0.131, u + 0.129, D + 1.801, D + 1.934, wall.back, 1.24, red);
      }
    }
  }
  function grading() {
    const list = level === 0 ? base.filter((_, i) => i % 4 === 0) : base;
    for (const [i, A] of list.slice(0, -1).entries()) {
      const B = list[i + 1];
      const bench = (p) => Math.min(D - 0.334, Math.max(D - 0.676, p.front + 0.038));
      const ya = bench(A),
        yb = bench(B),
        a = A.u,
        b = B.u,
        v = 2.115,
        w = 1.486;
      face(
        'curb',
        [
          [a, ya, w],
          [b, yb, w],
          [b, yb, v],
          [a, ya, v],
        ],
        stone[2],
        [0, 1, 0],
      );
      face(
        'base',
        [
          [a, Math.min(ya - 0.077, A.outer - 0.11), v],
          [b, Math.min(yb - 0.077, B.outer - 0.11), v],
          [b, yb, v],
          [a, ya, v],
        ],
        stone[i % stone.length],
        [0, 0, 1],
      );
      if (level > 1) {
        for (let j = 0; j < 3; j++) {
          const a1 = a + ((b - a) * (j + 0.025)) / 3,
            b1 = a + ((b - a) * (j + 0.967)) / 3;
          const y1 = ya + ((yb - ya) * (j + 0.025)) / 3,
            y2 = ya + ((yb - ya) * (j + 0.967)) / 3;
          const d0 = Math.min(0.33, y1 - A.outer + 0.12),
            d1 = Math.min(0.31, y2 - B.outer + 0.12);
          if (d0 < 0.09 || d1 < 0.09) continue;
          face(
            'base',
            [
              [a1, y1 - d0, v + 0.019],
              [b1, y2 - d1 + 0.023, v + 0.022],
              [b1, y2 - 0.027, v + 0.021],
              [a1, y1 - 0.032, v + 0.017],
            ],
            stone[(j + i + 2) % stone.length],
            [0, 0, 1],
          );
        }
      }
    }
    // A fitted screen sits below the original upper timber wall where raw stock rises through the deck.
    const left = skirtEnd < 0 ? -5.52 : 2.61,
      right = skirtEnd < 0 ? -2.8 : 5.52;
    box('base', left, right, D - 0.943, D - 0.149, -1.612, -1.491, stone[0]);
  }
  function nameBoard() {
    if (level === 0) return;
    const dy = D + 1.838,
      v = 1.354;
    box('beam', -0.484, 0.484, dy - 0.056, dy + 0.249, 1.309, v, darkRed);
    box('beam', -0.441, 0.441, dy - 0.026, dy + 0.218, v, v + 0.012, ink);
    if (level === 1) return;
    for (const [i, glyph] of plaque.entries()) {
      const u = -0.362 + i * 0.252;
      for (const segment of signs[glyph]) {
        for (const [j, [a, b]] of segment.slice(0, -1).entries()) {
          const [x, y] = segment[j + 1],
            dx = x - a,
            d = b - y;
          const k = 0.0102 / Math.hypot(dx, d),
            A = u + a * 0.0228,
            B = u + x * 0.0228,
            h = dy + 0.195 - b * 0.0224,
            m = dy + 0.195 - y * 0.0224;
          face(
            'paint',
            [
              [A - d * k, h + dx * k, v + 0.016],
              [B - d * k, m + dx * k, v + 0.016],
              [B + d * k, m - dx * k, v + 0.016],
              [A + d * k, h - dx * k, v + 0.016],
            ],
            gold,
            [0, 0, 1],
          );
        }
      }
    }
  }
  function roofMesh() {
    const { length, depth, eaves, rise, endLift, hip } = roof;
    const T = (u, t, s) => [
      u * (length - hip * t),
      D +
        eaves +
        rise * t * (0.46 + 0.54 * t) +
        endLift * Math.pow(Math.abs(u), 4) * (1 - 0.47 * t),
      s * depth * (1 - t),
    ];
    const ts = level === 0 ? [0, 0.48, 1] : [0, 0.115, 0.254, 0.431, 0.633, 0.825, 1];
    const xs =
      level === 0
        ? [-1, -0.54, 0, 0.54, 1]
        : [-1, -0.874, -0.683, -0.48, -0.262, 0, 0.226, 0.48, 0.67, 0.86, 1];
    /** Height of the tile sheet over x, on the line of its quads at t. */
    const roofAt = (x, t) => {
      const u = x / (length - hip * t),
        j = Math.max(
          1,
          xs.findIndex((w) => w >= u - 1e-9),
        ),
        [a, b] = [T(xs[j - 1], t, 1), T(xs[j], t, 1)];
      return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    };
    for (const s of [-1, 1]) {
      for (const [i, t] of ts.slice(0, -1).entries()) {
        const k = ts[i + 1];
        for (const [j, u] of xs.slice(0, -1).entries()) {
          const w = xs[j + 1];
          face(
            'tile',
            [T(u, t, s), T(w, t, s), T(w, k, s), T(u, k, s)],
            roofGrey[(i + j) % roofGrey.length],
            [0, 1, 0],
          );
        }
      }
      for (const [j, u] of xs.slice(0, -1).entries()) {
        const w = xs[j + 1],
          a = T(u, 0, s),
          b = T(w, 0, s);
        face('beam', [a, b, [b[0], b[1] - 0.118, b[2]], [a[0], a[1] - 0.118, a[2]]], red, [
          0,
          0,
          s,
        ]);
      }
      // The eaves are lined back to the ceiling; past the end walls only a board runs under the tiles.
      const stops = [...xs.map((u) => u * length), -wallEnd, wallEnd].sort((a, b) => a - b);
      for (const [j, a] of stops.slice(0, -1).entries()) {
        const b = stops[j + 1],
          [y, z] = [a, b].map((x) => roofAt(x, 0)),
          inside = Math.abs(a + b) < 2 * wallEnd;
        const back = (x, h) =>
          inside ? [x, D + 2.075, s * 1.735] : [x, h - 0.17, s * depth * 0.86];
        face(
          'beam',
          [[a, y - 0.11, s * depth], [b, z - 0.11, s * depth], back(b, z), back(a, y)],
          tealDark,
          [0, -1, 0],
        );
      }
      const rolls = level === 0 ? 0 : level === 1 ? 24 : level === 2 ? 43 : 57;
      for (let i = 0; i < rolls; i++) {
        const u = -0.986 + (1.972 * (i + 0.5)) / rolls;
        const seg = level === 1 ? [0, 0.23, 0.52, 0.75, 1] : ts;
        const roll = (t, z, h) => {
          const p = T(u + z, t, s);
          return [p[0], p[1] + h, p[2]];
        };
        const w = level === 1 ? 0.015 : 0.0104;
        const tone = roofGrey[(2 * i + 1) % roofGrey.length];
        for (const [j, t] of seg.slice(0, -1).entries()) {
          const k = seg[j + 1];
          face(
            'tile',
            [roll(t, -w, 0.013), roll(t, 0, 0.054), roll(k, 0, 0.054), roll(k, -w, 0.013)],
            tone,
            [0, 1, 0],
          );
          face(
            'tile',
            [roll(t, 0, 0.054), roll(t, w, 0.014), roll(k, w, 0.014), roll(k, 0, 0.054)],
            roofGrey[(2 * i + 3) % roofGrey.length],
            [0, 1, 0],
          );
        }
        const [x, y, v] = T(u, 0, s),
          r = level === 1 ? 0.083 : 0.075;
        const disk = (a, rad, h, pos) => [x + rad * Math.cos(a), y + h + rad * Math.sin(a), pos];
        const steps = level === 1 ? 5 : 8;
        for (let j = 0; j < steps; j++) {
          const a = (2 * Math.PI * j) / steps,
            b = (2 * Math.PI * (j + 1)) / steps,
            z = v + s * 0.006;
          face(
            'paint',
            [[x, y - 0.015, z], disk(a, r, -0.015, z), disk(b, r, -0.015, z)],
            i % 3 === 0 ? white : stone[2],
            [0, 0, s],
          );
          if (level > 1) {
            const p = v * 0.962;
            face(
              'beam',
              [[x, y - 0.181, p], disk(a, 0.051, -0.181, p), disk(b, 0.051, -0.181, p)],
              darkRed,
              [0, 0, s],
            );
            face(
              'paint',
              [
                disk(a, 0.031, -0.181, p + s * 0.004),
                disk(b, 0.031, -0.181, p + s * 0.004),
                disk(b, 0.018, -0.181, p + s * 0.004),
                disk(a, 0.018, -0.181, p + s * 0.004),
              ],
              (i + j) % 3 ? gold : teal,
              [0, 0, s],
            );
          }
        }
      }
    }
    for (const side of [-1, 1]) {
      for (const [i, t] of ts.slice(0, -1).entries()) {
        const next = ts[i + 1],
          points = [T(side, t, -1), T(side, t, 1), T(side, next, 1)];
        if (next < 1) points.push(T(side, next, -1));
        face('post', points, i % 2 ? darkRed : red, [side, 0, 0]);
      }
      // The end wall goes on over the ceiling to the underside of the tiles, plastered between the
      // purlins and boarded under the two eaves.
      const x = side * wallEnd,
        eave = 1.735,
        at = 1 - eave / depth,
        k = ts.findIndex((t) => t > at);
      const rise0 = roofAt(x, ts[k - 1]),
        head = rise0 + ((roofAt(x, ts[k]) - rise0) * (at - ts[k - 1])) / (ts[k] - ts[k - 1]);
      const foot = D + 2;
      const fan = (slot, color, points) => {
        for (const [i, q] of points.slice(1, -1).entries())
          face(
            slot,
            [points[0], q, points[i + 2]].map(([v, y]) => [x, y, v]),
            color,
            [side, 0, 0],
          );
      };
      const slope = ts.slice(k).map((t) => [depth * (1 - t), roofAt(x, t)]);
      fan('ochre', ochre, [
        [0, foot],
        [eave, foot],
        [eave, head],
        ...slope,
        ...slope
          .slice(0, -1)
          .reverse()
          .map(([v, y]) => [-v, y]),
        [-eave, head],
        [-eave, foot],
      ]);
      for (const s of [-1, 1])
        fan('beam', tealDark, [
          [s * eave, foot],
          [s * depth, roofAt(x, 0) - 0.11],
          ...ts.slice(0, k).map((t) => [s * depth * (1 - t), roofAt(x, t)]),
          [s * eave, head],
        ]);
      const [a, h] = T(side, 1, 1);
      box('tile', a - 0.074, a + 0.074, h - 0.053, h + 0.201, -0.161, 0.161, roofGrey[0]);
    }
    for (const [i, u] of xs.slice(0, -1).entries()) {
      const [a, y] = T(u, 1, 1),
        [b, z] = T(xs[i + 1], 1, 1);
      for (const s of [-1, 1])
        face(
          'tile',
          [
            [a, y - 0.1, s * 0.115],
            [b, z - 0.1, s * 0.115],
            [b, z + 0.134, 0],
            [a, y + 0.134, 0],
          ],
          roofGrey[(2 + i) % roofGrey.length],
          [0, 1, 0],
        );
    }
  }
  function soffit() {
    const a = wall.left - 0.205,
      b = wall.right + 0.205;
    // The opaque roof lining is visible from inside the open rooms. It ends in the end walls.
    box('beam', 0.03 - wallEnd, wallEnd - 0.03, D + 2.044, D + 2.105, -1.742, 1.731, wood, true);
    if (level === 0) return;
    const count = level === 1 ? 11 : level === 2 ? 21 : 31;
    for (let i = 0; i < count; i++) {
      const u = wallEnd * ((2 * i + 1) / count - 1);
      box('beam', u - 0.021, u + 0.021, D + 2.006, D + 2.047, -1.751, 1.745, darkRed, true);
    }
    for (const v of [-1.308, -0.521, 0.326, 1.197])
      box(
        'beam',
        a,
        b,
        D + 1.918,
        D + 2.018,
        v - 0.056,
        v + 0.058,
        v > 0.5 ? tealDark : wood,
        true,
      );
  }
  grading();
  soffit();
  mainFrame();
  nameBoard();
  roofMesh();
}

export function dormitoryLevels(site) {
  return {
    buildSkyline: (out) => buildDormitory(out, site, 0),
    buildDistrict: (out) => buildDormitory(out, site, 1),
    buildStreet: (out) => buildDormitory(out, site, 2),
    buildCloseup: (out) => buildDormitory(out, site, 3),
    buildMaster: (out) => buildDormitory(out, site, 3),
  };
}
