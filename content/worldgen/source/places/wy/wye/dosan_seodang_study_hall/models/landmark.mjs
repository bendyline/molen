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
const tile = ['5e6875', '677581', '6f7d88', '5e6d7a', '72818c', '636f7f'].map(rgb);
const lime = ['e3ded1', 'd8d3c7', 'e6ded0', 'ccc6b7'].map(rgb);
const black = rgb('242b2b'),
  navy = rgb('435d7d'),
  chalk = rgb('e3dac2'),
  amber = rgb('a77d57');
const { axis, front, shape } = site,
  { deck, roof, wall, piers, masonry } = shape;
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
function flooring(out, level) {
  box(
    out,
    'timber',
    deck.left,
    deck.right,
    D - deck.thickness,
    D,
    deck.back,
    deck.front,
    cedar[2],
    true,
  );
  box(
    out,
    'timber',
    wall.split,
    deck.right + 0.035,
    D - 0.177,
    D - 0.063,
    1.578,
    1.738,
    cedar[5],
    true,
  );
  for (const { u, front, rear, id } of piers) {
    for (const [v, h] of [
      [1.489, front],
      [-1.461, rear],
    ]) {
      const y = Math.min(D - 0.265, h + 0.087);
      box(
        out,
        'stone',
        u - 0.142,
        u + 0.135,
        y - 0.17,
        D - 0.146,
        v - 0.136,
        v + 0.149,
        stone[id % stone.length],
      );
      if (level > 0)
        box(
          out,
          'tread',
          u - 0.19,
          u + 0.185,
          y - 0.066,
          y + 0.079,
          v - 0.167,
          v + 0.175,
          stone[(id + 2) % stone.length],
        );
    }
  }
  const terrain = level === 0 ? masonry.filter((_, i) => i % 2 === 0) : masonry;
  for (const [i, a] of terrain.slice(0, -1).entries()) {
    const b = terrain[i + 1],
      v = 2.238,
      t = 1.433;
    const height = (x) => Math.min(D - 0.086, Math.max(x.front + 0.049, D - 0.365));
    const ya = height(a),
      yb = height(b);
    face(
      out,
      'tread',
      [
        [a.u, ya, t],
        [b.u, yb, t],
        [b.u, yb, v],
        [a.u, ya, v],
      ],
      stone[2],
      [0, 1, 0],
    );
    face(
      out,
      'stone',
      [
        [a.u, a.front - 0.137, v],
        [b.u, b.front - 0.137, v],
        [b.u, yb, v],
        [a.u, ya, v],
      ],
      stone[i % stone.length],
      [0, 0, 1],
    );
    if (level > 1) {
      for (let j = 0; j < 3; j++) {
        const f = (j + 0.031) / 3,
          g = (j + 0.972) / 3;
        const u = a.u + f * (b.u - a.u),
          w = a.u + g * (b.u - a.u);
        const lo = a.front + f * (b.front - a.front) - 0.06,
          hi = a.front + g * (b.front - a.front) - 0.06;
        const y = ya + f * (yb - ya),
          z = ya + g * (yb - ya);
        face(
          out,
          'stone',
          [
            [u, Math.max(lo, y - 0.24), v + 0.018],
            [w, Math.max(hi, z - 0.23), v + 0.018],
            [w, z - 0.025, v + 0.022],
            [u, y - 0.022, v + 0.018],
          ],
          stone[(i + j + 2) % stone.length],
          [0, 0, 1],
        );
      }
    }
  }
  if (level > 0) {
    const count = level === 1 ? 12 : level === 2 ? 22 : 30;
    for (let i = 1; i < count; i++) {
      const u = wall.split + (i * (deck.right - wall.split)) / count;
      face(
        out,
        'timber',
        [
          [u - 0.006, D + 0.004, deck.back],
          [u + 0.006, D + 0.004, deck.back],
          [u + 0.006, D + 0.004, deck.front],
          [u - 0.006, D + 0.004, deck.front],
        ],
        cedar[3],
        [0, 1, 0],
      );
    }
  }
}
function wallFrames(out, level) {
  const { left, right, back, front, split, head } = wall;
  const C = (slot, a, b, y, h, v, w, tone, bottom = false) =>
    box(out, slot, a, b, D + y, D + h, v, w, tone, bottom);
  for (const [u, j] of [
    [left, 0],
    [-1.68, 1],
    [split, 2],
    [3.74, 3],
  ]) {
    for (const v of [back + 0.035, 1.319]) {
      C('post', u - 0.089, u + 0.092, -0.011, head + 0.224, v - 0.109, v + 0.109, cedar[j], true);
      if (level > 0) {
        C('stone', u - 0.107, u + 0.113, -0.017, 0.077, v - 0.127, v + 0.124, stone[j]);
        C(
          'timber',
          u - 0.142,
          u + 0.142,
          head + 0.179,
          head + 0.235,
          v - 0.155,
          v + 0.151,
          cedar[(j + 4) % cedar.length],
        );
      }
    }
  }
  C('post', right - 0.098, right + 0.105, 0.004, head + 0.158, -0.031, 0.177, cedar[0], true);
  C(
    'timber',
    left - 0.065,
    right + 0.067,
    head - 0.021,
    head + 0.153,
    1.206,
    1.445,
    cedar[2],
    true,
  );
  C(
    'timber',
    left - 0.06,
    right + 0.06,
    head - 0.013,
    head + 0.164,
    back - 0.064,
    back + 0.115,
    cedar[4],
    true,
  );
  // South kitchen and middle ondol room. Each opening has its own lintel, sill and face.
  const y0 = 0.027,
    y1 = 1.809,
    v = front;
  const openings = [
    [-3.343, -2.874, 0.624, 1.092, 'kitchen'],
    [-1.475, -0.571, 0.071, 1.353, 'ondol'],
    [-0.435, 0.299, 0.117, 1.283, 'door'],
  ];
  let cursor = left;
  for (const [i, [a, b, y, h, type]] of openings.entries()) {
    C('lime', cursor, a, y0, y1, v - 0.131, v, lime[i]);
    C('lime', a, b, h, y1, v - 0.131, v, lime[i]);
    C('lime', a, b, y0, y, v - 0.131, v, lime[(i + 1) % lime.length]);
    C(
      'board',
      a,
      b,
      y,
      h,
      v - 0.15,
      v - 0.08,
      type === 'ondol' ? cedar[3] : type === 'door' ? lime[2] : cedar[5],
      true,
    );
    if (level > 0) {
      C('post', a - 0.035, a + 0.024, y - 0.019, h + 0.018, v - 0.033, v + 0.021, cedar[0]);
      C('post', b - 0.026, b + 0.035, y - 0.019, h + 0.018, v - 0.033, v + 0.021, cedar[2]);
      for (const d of [y, h])
        C('timber', a - 0.039, b + 0.038, d - 0.031, d + 0.029, v - 0.022, v + 0.031, cedar[0]);
      if (type === 'kitchen') {
        C('paint', a + 0.035, b - 0.034, y + 0.036, h - 0.02, v - 0.082, v - 0.074, black);
        for (let j = 1; j < (level === 1 ? 6 : 9); j++) {
          const u = a + 0.043 + ((b - a - 0.086) * j) / (level === 1 ? 6 : 9);
          C(
            'board',
            u - 0.013,
            u + 0.013,
            y + 0.032,
            h - 0.017,
            v - 0.074,
            v - 0.039,
            cedar[j % cedar.length],
          );
        }
      }
      if (type === 'door') {
        const u = b - 0.106;
        C(
          'paint',
          u - 0.011,
          u + 0.013,
          (h + y) / 2 - 0.047,
          (h + y) / 2 + 0.067,
          v + 0.012,
          v + 0.027,
          black,
        );
      }
    }
    cursor = b;
  }
  C('lime', cursor, split, y0, y1, v - 0.132, v, lime[1]);
  C('timber', left, split, y1 - 0.027, head + 0.018, v - 0.112, v + 0.043, cedar[1]);
  C('lime', left, left + 0.127, y0, head + 0.043, back, front, lime[2]);
  // Reverse aperture of the open maru shows the individual wall behind the academy.
  const aperture = [1.347, 2.623, 0.265, 1.187];
  const [a, b, y, h] = aperture;
  C('lime', left, a, y0, head + 0.061, back - 0.029, back + 0.074, lime[1]);
  C('lime', b, right, y0, head + 0.061, back - 0.029, back + 0.074, lime[2]);
  C('lime', a, b, y0, y, back - 0.029, back + 0.074, lime[2]);
  C('lime', a, b, h, head + 0.071, back - 0.029, back + 0.074, lime[0]);
  C('post', split - 0.064, split + 0.04, 0.016, head + 0.125, back + 0.072, -0.964, cedar[1]);
  C('board', split - 0.017, split + 0.021, 0.071, 1.711, -0.96, 0.681, cedar[3], true);
  if (level > 0) {
    const slats = level === 1 ? 9 : 17;
    for (let i = 1; i < slats; i++) {
      const v = -0.958 + (1.635 * i) / slats;
      C(
        'board',
        split + 0.02,
        split + 0.033,
        0.073,
        1.71,
        v - 0.008,
        v + 0.008,
        cedar[i % cedar.length],
      );
    }
    C('timber', a - 0.04, b + 0.05, y - 0.039, y + 0.038, back - 0.059, back + 0.113, cedar[3]);
    C('timber', a - 0.04, b + 0.05, h - 0.035, h + 0.038, back - 0.052, back + 0.113, cedar[4]);
    for (const u of [a, (a + b) / 2, b])
      C('post', u - 0.021, u + 0.025, y, h, back - 0.018, back + 0.111, cedar[2]);
  }
  box(
    out,
    'timber',
    left - 0.119,
    right + 0.172,
    D + 2.015,
    D + 2.081,
    back - 0.135,
    1.57,
    cedar[3],
    true,
  );
  if (level > 0) {
    const count = level === 1 ? 12 : level === 2 ? 21 : 30;
    for (let i = 0; i < count; i++) {
      const u = left + ((right - left) * (i + 0.5)) / count;
      box(
        out,
        'timber',
        u - 0.029,
        u + 0.029,
        D + 1.954,
        D + 2.019,
        back - 0.125,
        1.687,
        cedar[i % cedar.length],
        true,
      );
    }
    for (const v of [back + 0.017, -0.57, 0.426, 1.359])
      box(
        out,
        'timber',
        left - 0.122,
        right + 0.168,
        D + 1.886,
        D + 1.994,
        v - 0.07,
        v + 0.078,
        cedar[3],
        true,
      );
  }
}

const patterns = [
  [
    [0, 0],
    [3, 0],
    [2, 3],
    [2, 8],
    [1, 9],
  ],
  [
    [1, 4],
    [3, 4],
  ],
  [
    [4, 1],
    [6, 0],
    [9, 0],
    [8, 9],
  ],
  [
    [5, 2],
    [8, 2],
  ],
  [
    [4, 4],
    [8, 4],
  ],
  [
    [4, 6],
    [7, 6],
    [7, 8],
    [4, 8],
    [4, 6],
  ],
  [
    [5, 5],
    [5, 8],
  ],
  [
    [4, 0],
    [4, 8],
  ],
  [
    [1, 3],
    [1, 8],
    [8, 8],
    [8, 2],
  ],
  [
    [3, 1],
    [7, 1],
    [7, 4],
    [2, 4],
  ],
  [
    [1, 2],
    [9, 2],
  ],
  [
    [3, 3],
    [7, 3],
  ],
  [
    [4, 0],
    [4, 6],
  ],
  [
    [1, 5],
    [8, 5],
  ],
  [
    [2, 6],
    [7, 6],
    [7, 9],
    [2, 9],
    [2, 6],
  ],
  [
    [3, 7],
    [7, 7],
  ],
  [
    [4, 0],
    [4, 2],
  ],
  [
    [1, 0],
    [2, 2],
  ],
  [
    [7, 0],
    [6, 2],
  ],
  [
    [0, 4],
    [0, 2],
    [8, 2],
    [8, 4],
  ],
  [
    [2, 4],
    [7, 4],
    [7, 6],
    [2, 6],
    [2, 4],
  ],
  [
    [4, 6],
    [4, 9],
  ],
  [
    [2, 8],
    [7, 8],
  ],
  [
    [1, 9],
    [8, 9],
  ],
];
function signage(out, level) {
  if (level === 0) return;
  box(
    out,
    'board',
    wall.split - 0.101,
    wall.split + 0.105,
    D + 1.045,
    D + 1.833,
    1.424,
    1.468,
    navy,
  );
  box(
    out,
    'board',
    wall.split - 0.075,
    wall.split + 0.079,
    D + 1.072,
    D + 1.806,
    1.466,
    1.476,
    black,
  );
  box(
    out,
    'board',
    1.565,
    2.423,
    D + 1.527,
    D + 1.753,
    wall.back + 0.076,
    wall.back + 0.115,
    amber,
  );
  box(out, 'board', 1.609, 2.38, D + 1.558, D + 1.719, wall.back + 0.11, wall.back + 0.12, black);
  if (level === 1) return;
  const groups = [
    patterns.slice(0, 7),
    patterns.slice(7, 9),
    patterns.slice(9, 16),
    patterns.slice(16),
  ];
  for (const [i, group] of groups.entries())
    for (const path of group)
      for (const [j, [x, y]] of path.slice(0, -1).entries()) {
        const [u, v] = path[j + 1],
          a = wall.split - 0.062 + x * 0.014,
          b = wall.split - 0.062 + u * 0.014,
          h = D + 1.762 - i * 0.169 - y * 0.014,
          k = D + 1.762 - i * 0.169 - v * 0.014;
        const t = 0.006 / Math.hypot(b - a, k - h),
          dx = (k - h) * t,
          dy = (b - a) * t;
        face(
          out,
          'paint',
          [
            [a - dx, h + dy, 1.48],
            [b - dx, k + dy, 1.48],
            [b + dx, k - dy, 1.48],
            [a + dx, h - dy, 1.48],
          ],
          chalk,
          [0, 0, 1],
        );
      }
  const roomName = [
    [
      [
        [1, 1],
        [1, 8],
        [5, 8],
      ],
      [
        [2, 3],
        [5, 3],
      ],
      [
        [2, 5],
        [5, 5],
      ],
      [
        [3, 2],
        [3, 9],
      ],
      [
        [5, 2],
        [8, 2],
      ],
      [
        [7, 2],
        [7, 9],
      ],
      [
        [5, 6],
        [9, 6],
      ],
    ],
    [
      [
        [2, 0],
        [2, 9],
      ],
      [
        [0, 3],
        [4, 3],
      ],
      [
        [2, 4],
        [1, 6],
      ],
      [
        [2, 4],
        [4, 6],
      ],
      [
        [5, 1],
        [9, 1],
      ],
      [
        [7, 0],
        [7, 8],
      ],
      [
        [5, 3],
        [9, 3],
      ],
      [
        [5, 5],
        [9, 5],
      ],
      [
        [6, 7],
        [9, 7],
      ],
      [
        [5, 9],
        [9, 9],
      ],
    ],
    [
      [
        [4, 0],
        [4, 2],
      ],
      [
        [2, 1],
        [2, 2],
        [7, 2],
        [7, 1],
      ],
      [
        [2, 3],
        [0, 6],
      ],
      [
        [2, 3],
        [8, 3],
        [8, 6],
        [2, 6],
        [2, 3],
      ],
      [
        [3, 4],
        [7, 4],
      ],
      [
        [5, 6],
        [3, 9],
      ],
      [
        [6, 7],
        [9, 9],
      ],
    ],
  ];
  for (const [i, char] of roomName.entries())
    for (const path of char)
      for (const [j, [x, y]] of path.slice(0, -1).entries()) {
        const [u, v] = path[j + 1],
          a = 1.667 + i * 0.237 + x * 0.017,
          b = 1.667 + i * 0.237 + u * 0.017,
          h = D + 1.696 - y * 0.013,
          k = D + 1.696 - v * 0.013;
        const t = 0.006 / Math.hypot(b - a, k - h),
          dx = (k - h) * t,
          dy = (b - a) * t,
          w = wall.back + 0.124;
        face(
          out,
          'paint',
          [
            [a - dx, h + dy, w],
            [b - dx, k + dy, w],
            [b + dx, k - dy, w],
            [a + dx, h - dy, w],
          ],
          chalk,
          [0, 0, 1],
        );
      }
}
function roofHeight(u, v) {
  const q = 1 - Math.abs(v) / roof.front;
  const main =
    roof.eaves +
    roof.rise * q * (0.47 + 0.53 * q) +
    0.192 * Math.pow(Math.abs(u) / roof.right, 4) * (1 - 0.463 * q);
  const t = 1 - Math.abs(u - roof.crossCentre) / roof.crossHalf;
  const cross =
    roof.eaves +
    0.036 +
    roof.crossRidge * t * (0.52 + 0.48 * t) +
    0.109 * Math.pow(Math.max(0, v / roof.front), 2);
  return D + (v >= 0 && t >= 0 ? Math.max(main, cross) : main);
}
function roofMesh(out, level) {
  const xs =
    level === 0
      ? [-4.5, -2.89, -1.14, 0.142, 1.17, 2.32, 3.437, 4.5]
      : Array.from(
          { length: level === 1 ? 17 : 31 },
          (_, i) => roof.left + ((roof.right - roof.left) * i) / (level === 1 ? 16 : 30),
        )
          .concat(roof.crossCentre)
          .sort((a, b) => a - b);
  const vs =
    level === 0
      ? [-2.497, -1.234, 0, 1.48, 2.495]
      : [-2.497, -2.084, -1.571, -0.986, -0.49, 0, 0.396, 0.843, 1.283, 1.672, 2.092, 2.495];
  const T = (u, v, y = 0) => [u, roofHeight(u, v) + y, v];
  for (const [i, v] of vs.slice(0, -1).entries()) {
    const next = vs[i + 1];
    for (const [j, u] of xs.slice(0, -1).entries()) {
      const b = xs[j + 1];
      face(
        out,
        'tile',
        [T(u, v), T(b, v), T(b, next), T(u, next)],
        tile[(i + j) % tile.length],
        [0, 1, 0],
      );
    }
  }
  for (const s of [-1, 1]) {
    const v = s === -1 ? roof.back : roof.front;
    const underside = s === 1 ? 1.41 : -1.558;
    const edge = v * 0.9;
    const inset = D + 2.014;
    const outboard = D + 2.1;
    face(
      out,
      'timber',
      [
        [wall.left - 0.117, inset, underside],
        [wall.right + 0.165, inset, underside],
        [roof.right, outboard, edge],
        [roof.left, outboard, edge],
      ],
      cedar[3],
      [0, -1, 0],
    );
    box(
      out,
      'timber',
      wall.left - 0.13,
      wall.right + 0.166,
      D + 1.967,
      D + 2.111,
      underside - 0.026,
      underside + 0.045,
      cedar[3],
      true,
    );
    if (level > 0) {
      const count = level === 1 ? 13 : level === 2 ? 21 : 34;
      for (let i = 0; i < count; i++) {
        const u = wall.left + ((i + 0.5) * (wall.right - wall.left)) / count;
        face(
          out,
          'timber',
          [
            [u - 0.025, D + 1.96, underside],
            [u + 0.025, D + 1.96, underside],
            [u + 0.024, D + 2.048, edge],
            [u - 0.024, D + 2.048, edge],
          ],
          cedar[i % cedar.length],
          [0, -1, 0],
        );
      }
    }
    for (const [j, u] of xs.slice(0, -1).entries()) {
      const b = xs[j + 1];
      face(
        out,
        'tile',
        [T(u, v), T(b, v), T(b, v, -0.073), T(u, v, -0.073)],
        tile[(j + 2) % tile.length],
        [0, 0, s],
      );
      face(
        out,
        'timber',
        [T(u, v, -0.073), T(b, v, -0.073), [b, D + 2.1, v * 0.9], [u, D + 2.1, v * 0.9]],
        cedar[j % cedar.length],
        [0, -0.666, s],
      );
      if (u >= 0 && s === 1)
        face(
          out,
          'board',
          [T(u, v, -0.079), T(b, v, -0.079), [b, D + 2.104, v * 0.93], [u, D + 2.104, v * 0.93]],
          cedar[(j + 2) % cedar.length],
          [0, 0, 1],
        );
    }
    if (level > 0) {
      const count = level === 1 ? 23 : level === 2 ? 39 : 49;
      for (let i = 0; i < count; i++) {
        const u = roof.left + ((roof.right - roof.left) * (i + 0.5)) / count,
          k = 0.06;
        const point = (t) => T(u, v * (1 - t), 0.033);
        const bend = level === 1 ? [0, 0.45, 1] : [0, 0.2, 0.4, 0.64, 0.81, 1];
        for (const [j, b] of bend.slice(0, -1).entries()) {
          const c = bend[j + 1],
            a = point(b),
            n = point(c);
          // The grooves continue to follow the roof through the handmade tile courses.
          const [x, h, d] = a,
            [y, top, z] = n;
          face(
            out,
            'tile',
            [[x - k, h - 0.019, d], a, n, [y - k, top - 0.019, z]],
            tile[(i + 2) % tile.length],
            [0, 1, 0],
          );
          face(
            out,
            'tile',
            [a, [x + k, h - 0.019, d], [y + k, top - 0.019, z], n],
            tile[(i + 4) % tile.length],
            [0, 1, 0],
          );
        }
        const [x, y, d] = T(u, v, -0.015);
        const steps = level === 1 ? 5 : 7;
        for (let j = 0; j < steps; j++) {
          const a = (2 * Math.PI * j) / steps,
            b = (2 * Math.PI * (j + 1)) / steps;
          const roll = (t) => [x + 0.065 * Math.cos(t), y + 0.065 * Math.sin(t), d + s * 0.004];
          face(
            out,
            'tile',
            [[x, y, d + s * 0.004], roll(a), roll(b)],
            tile[(i + 5) % tile.length],
            [0, 0, s],
          );
          if (level > 1) {
            const z = d * 0.936;
            const timber = (t) => [x + 0.044 * Math.cos(t), y - 0.12 + 0.044 * Math.sin(t), z];
            face(
              out,
              'timber',
              [[x, y - 0.12, z], timber(a), timber(b)],
              cedar[(i + 4) % cedar.length],
              [0, 0, s],
            );
          }
        }
      }
    }
  }
  for (const u of [roof.left, roof.right])
    for (const [i, v] of vs.slice(0, -1).entries()) {
      const z = vs[i + 1],
        s = Math.sign(u);
      face(
        out,
        'board',
        [T(u, v), T(u, z), [u * 0.974, D + 2.103, z], [u * 0.974, D + 2.103, v]],
        cedar[(i + 1) % cedar.length],
        [s, 0, 0],
      );
    }
  for (const [i, u] of xs.slice(0, -1).entries()) {
    const b = xs[i + 1],
      Y = roofHeight(u, 0),
      H = roofHeight(b, 0);
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [
          [u, roofHeight(u, 0.128 * s) - 0.02, 0.128 * s],
          [b, roofHeight(b, 0.128 * s) - 0.02, 0.128 * s],
          [b, H + 0.126, 0],
          [u, Y + 0.126, 0],
        ],
        tile[(i + 3) % tile.length],
        [0, 1, 0],
      );
  }
  for (const [i, v] of vs.slice(vs.indexOf(0), -1).entries()) {
    const b = vs[vs.indexOf(0) + i + 1],
      u = roof.crossCentre;
    const y = roofHeight(u, v),
      h = roofHeight(u, b);
    for (const s of [-1, 1]) {
      if (v === 0) continue;
      face(
        out,
        'tile',
        [
          [u + 0.095 * s, roofHeight(u + 0.095 * s, v) - 0.02, v],
          [u + 0.095 * s, roofHeight(u + 0.095 * s, b) - 0.02, b],
          [u, h + 0.123, b],
          [u, y + 0.123, v],
        ],
        tile[(i + 1) % tile.length],
        [0, 1, 0],
      );
    }
  }
}
function build(out, level) {
  flooring(out, level);
  wallFrames(out, level);
  signage(out, level);
  roofMesh(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
