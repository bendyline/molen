import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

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
const black = rgb('242b2b'),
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

function platform(out, level) {
  box(out, 'stone', pad.left, pad.right, pad.bottom, pad.top, pad.back, pad.front, stone[0]);
  box(
    out,
    'tread',
    pad.left - 0.019,
    pad.right + 0.019,
    pad.top - 0.079,
    pad.top,
    pad.back - 0.023,
    pad.front + 0.022,
    stone[2],
  );
  for (const step of stairs) {
    const count = level === 0 ? 3 : step.steps;
    for (let i = 0; i < count; i++) {
      const z = step.front - ((step.front - step.back) * i) / count,
        v = step.front - ((step.front - step.back) * (i + 1)) / count;
      const y = step.ground + ((step.rise - step.ground) * (i + 1)) / count;
      box(
        out,
        'tread',
        step.u - step.half,
        step.u + step.half,
        step.ground - 0.093,
        y,
        v - 0.017,
        z,
        stone[(i + 2) % stone.length],
      );
      if (level > 1) {
        for (const s of [-1, 1])
          face(
            out,
            'tread',
            [
              [step.u + s * 0.031, y + 0.004, v + 0.006],
              [step.u + s * (step.half - 0.017), y + 0.004, v + 0.006],
              [step.u + s * (step.half - 0.024), y + 0.004, z - 0.011],
              [step.u + s * 0.019, y + 0.004, z - 0.013],
            ],
            stone[(i + (s > 0 ? 3 : 4)) % stone.length],
            [0, 1, 0],
          );
      }
    }
  }
  if (level > 0) {
    for (const s of [-1, 0, 1]) {
      const count = level === 1 ? 9 : 16;
      const length = s === 0 ? pad.right - pad.left : pad.front - pad.back;
      for (let i = 0; i < count; i++) {
        const a = ((i + 0.022) * length) / count,
          b = ((i + 0.984) * length) / count;
        const x = (k, y, d) =>
          s === 0 ? [pad.left + k, y, pad.front + d] : [s * (pad.right + d), y, pad.back + k];
        for (const [j, y] of [pad.bottom + 0.109, -0.561, -0.015, 0.375].entries()) {
          const h = j === 3 ? pad.top - 0.047 : y + 0.33;
          const tone = stone[(i * 7 + j * 2 + 2) % stone.length];
          face(
            out,
            'stone',
            [
              x(a, y, 0.013),
              x(b, y + 0.022, 0.017),
              x(b - 0.017, h - 0.018, 0.025),
              x(a + 0.011, h, 0.024),
            ],
            tone,
            [s, 0, s === 0 ? 1 : 0],
          );
        }
      }
    }
  }
}

const bay = [-2.181, 0, 2.181],
  columns = [-3.273, -1.092, 1.091, 3.285];
function frame(out, level) {
  box(
    out,
    'tread',
    deck.left,
    deck.right,
    D - deck.thickness,
    D,
    deck.back,
    deck.front,
    stone[1],
    true,
  );
  for (const [i, u] of columns.entries())
    for (const v of [wall.back + 0.099, 1.423]) {
      box(
        out,
        'tread',
        u - 0.165,
        u + 0.162,
        D - 0.059,
        D + 0.068,
        v - 0.139,
        v + 0.153,
        stone[(i + 2) % stone.length],
      );
      box(
        out,
        'post',
        u - 0.101,
        u + 0.101,
        D + 0.039,
        D + 2.295,
        v - 0.102,
        v + 0.102,
        i % 2 ? garnet : red,
        true,
      );
      if (level > 0) {
        box(out, 'post', u - 0.139, u + 0.137, D + 2.141, D + 2.271, v - 0.138, v + 0.142, garnet);
        box(
          out,
          'timber',
          u - 0.24,
          u + 0.23,
          D + 2.239,
          D + 2.367,
          v - 0.251,
          v + 0.245,
          blackGreen,
        );
        box(out, 'timber', u - 0.199, u + 0.205, D + 2.346, D + 2.433, v - 0.275, v + 0.274, red);
        if (level > 1)
          box(out, 'paint', u - 0.052, u + 0.053, D + 2.307, D + 2.348, v + 0.237, v + 0.255, gold);
      }
    }
  for (const v of [wall.back + 0.084, 1.423]) {
    box(
      out,
      'timber',
      wall.left - 0.123,
      wall.right + 0.111,
      D + 2.103,
      D + 2.231,
      v - 0.112,
      v + 0.154,
      red,
      true,
    );
    box(
      out,
      'timber',
      wall.left - 0.169,
      wall.right + 0.174,
      D + 2.222,
      D + 2.317,
      v - 0.198,
      v + 0.206,
      green,
      true,
    );
  }
  box(
    out,
    'timber',
    wall.left - 0.147,
    wall.right + 0.159,
    D + 2.213,
    D + 2.307,
    wall.back - 0.109,
    1.522,
    cedar[3],
    true,
  );
  if (level > 0) {
    const n = level === 1 ? 13 : level === 2 ? 24 : 31;
    for (let i = 0; i < n; i++) {
      const u = wall.left + ((i + 0.5) * (wall.right - wall.left)) / n;
      box(
        out,
        'timber',
        u - 0.021,
        u + 0.024,
        D + 2.19,
        D + 2.254,
        wall.back - 0.155,
        1.634,
        i % 3 ? cedar[2] : garnet,
        true,
      );
    }
    const rows = level === 1 ? 3 : 5;
    for (let i = 1; i < rows; i++) {
      const d = wall.front + ((deck.front - wall.front) * i) / rows;
      face(
        out,
        'tread',
        [
          [deck.left + 0.075, D + 0.004, d - 0.006],
          [deck.right - 0.081, D + 0.004, d - 0.006],
          [deck.right - 0.081, D + 0.004, d + 0.005],
          [deck.left + 0.075, D + 0.004, d + 0.005],
        ],
        stone[i % stone.length],
        [0, 1, 0],
      );
    }
    for (let i = 0; i < 11; i++) {
      const u = deck.left + ((i + 0.5) * (deck.right - deck.left)) / 11;
      face(
        out,
        'tread',
        [
          [u - 0.005, D + 0.004, wall.front],
          [u + 0.006, D + 0.004, wall.front],
          [u + 0.006, D + 0.004, deck.front],
          [u - 0.005, D + 0.004, deck.front],
        ],
        stone[(i + 2) % stone.length],
        [0, 1, 0],
      );
    }
  }
}
function paintPanel(out, level, u0, u1, y0, y1, d, back = false) {
  const s = back ? -1 : 1;
  face(
    out,
    'board',
    [
      [u0, y0, d],
      [u1, y0, d],
      [u1, y1, d],
      [u0, y1, d],
    ],
    red,
    [0, 0, s],
  );
  if (level === 0) return;
  const a = u0 + 0.018,
    b = u1 - 0.019,
    y = y0 + 0.023,
    h = y1 - 0.022,
    k = 0.018,
    v = d + s * 0.004;
  for (const [x, w, t, j] of [
    [a, b, y, y + k],
    [a, b, h - k, h],
    [a, a + k, y + k, h - k],
    [b - k, b, y + k, h - k],
  ])
    face(
      out,
      'paint',
      [
        [x, t, v],
        [w, t, v],
        [w, j, v],
        [x, j, v],
      ],
      gold,
      [0, 0, s],
    );
}
function doors(out, level) {
  const v = wall.front;
  box(out, 'board', wall.left, wall.right, D + 0.071, D + wall.head, v - 0.09, v, red, true);
  box(
    out,
    'lime',
    wall.left - 0.026,
    wall.right + 0.025,
    D + 0.057,
    D + 2.182,
    wall.back - 0.047,
    wall.back + 0.067,
    red,
    true,
  );
  for (const u of [wall.left, wall.right])
    box(out, 'lime', u - 0.064, u + 0.064, D + 0.067, D + 2.198, wall.back, wall.front, red, true);
  for (const [i, u] of bay.entries()) {
    const d = v + 0.073,
      sideU = [u - 0.373, u + 0.373];
    box(out, 'board', u - 0.641, u + 0.641, D + 0.098, D + 1.833, v + 0.004, d, blackGreen, true);
    for (const c of sideU) {
      const a = c - 0.289,
        b = c + 0.289,
        y = D + 0.112,
        h = D + 1.812;
      box(out, 'board', a, b, y, D + 0.468, d - 0.044, d + 0.027, i % 2 ? green : blackGreen);
      if (level === 0) continue;
      const q = d + 0.031;
      face(
        out,
        'paint',
        [
          [a + 0.031, D + 0.477, q],
          [b - 0.027, D + 0.477, q],
          [b - 0.027, h - 0.018, q],
          [a + 0.031, h - 0.018, q],
        ],
        rgb('77766a'),
        [0, 0, 1],
      );
      for (const k of [a, a + 0.039, b - 0.043, b])
        box(out, 'board', k - 0.011, k + 0.011, y, h, d + 0.013, d + 0.042, blackGreen);
      for (const k of [D + 0.477, D + 0.679, D + 0.912, D + 1.611, D + 1.793])
        box(out, 'board', a, b, k - 0.018, k + 0.02, d + 0.015, d + 0.045, blackGreen);
      const slats = level === 1 ? 9 : level === 2 ? 15 : 19;
      for (let j = 1; j < slats; j++) {
        const x = a + 0.038 + ((b - a - 0.072) * j) / slats;
        face(
          out,
          'board',
          [
            [x - 0.006, D + 0.482, q + 0.006],
            [x + 0.008, D + 0.482, q + 0.006],
            [x + 0.008, h - 0.016, q + 0.006],
            [x - 0.006, h - 0.016, q + 0.006],
          ],
          j % 4 ? blackGreen : green,
          [0, 0, 1],
        );
      }
      const crosses = level === 1 ? 4 : level === 2 ? 8 : 11;
      for (let j = 1; j < crosses; j++) {
        const y = D + 0.482 + (1.299 * j) / crosses,
          q2 = q + 0.011;
        face(
          out,
          'board',
          [
            [a + 0.034, y - 0.007, q2],
            [b - 0.037, y - 0.007, q2],
            [b - 0.037, y + 0.008, q2],
            [a + 0.034, y + 0.008, q2],
          ],
          blackGreen,
          [0, 0, 1],
        );
      }
      box(out, 'paint', c + 0.205, c + 0.235, D + 0.738, D + 0.794, d + 0.04, d + 0.064, black);
    }
    paintPanel(out, level, u - 0.908, u - 0.684, D + 0.119, D + 1.821, d + 0.009);
    paintPanel(out, level, u + 0.684, u + 0.91, D + 0.119, D + 1.821, d + 0.009);
    paintPanel(out, level, u - 0.693, u + 0.69, D + 1.9, D + 2.137, d + 0.013);
    if (level > 0)
      for (const x of [u - 0.917, u + 0.922])
        box(
          out,
          'post',
          x - 0.035,
          x + 0.035,
          D + 0.096,
          D + 2.16,
          v + 0.004,
          d + 0.021,
          garnet,
          true,
        );
  }
  if (level > 0) {
    for (const u of columns) {
      box(
        out,
        'post',
        u - 0.079,
        u + 0.082,
        D + 0.073,
        D + 2.209,
        wall.back - 0.099,
        wall.back - 0.01,
        garnet,
        true,
      );
      box(
        out,
        'post',
        u - 0.079,
        u + 0.08,
        D + 0.073,
        D + 2.221,
        v + 0.01,
        v + 0.109,
        garnet,
        true,
      );
    }
    for (const s of [-1, 1]) {
      const u = s < 0 ? wall.left : wall.right;
      for (const z of [-1.114, -0.024, 0.701])
        box(out, 'post', u - 0.089, u + 0.089, D + 0.072, D + 2.199, z - 0.041, z + 0.043, garnet);
      for (const h of [D + 0.109, D + 0.468, D + 2.091])
        box(
          out,
          'timber',
          u - 0.089,
          u + 0.089,
          h - 0.039,
          h + 0.036,
          wall.back,
          wall.front,
          garnet,
        );
    }
    paintPanel(out, level, -3.049, -1.207, D + 0.573, D + 1.925, wall.back - 0.058, true);
    paintPanel(out, level, -0.933, 0.927, D + 0.573, D + 1.925, wall.back - 0.058, true);
    paintPanel(out, level, 1.188, 3.051, D + 0.573, D + 1.925, wall.back - 0.058, true);
  }
}
const signs = [
  [
    [
      [1, 0],
      [1, 8],
    ],
    [
      [0, 2],
      [3, 2],
    ],
    [
      [2, 0],
      [1, 3],
    ],
    [
      [0, 4],
      [3, 4],
    ],
    [
      [1, 5],
      [2, 6],
    ],
    [
      [2, 5],
      [1, 8],
    ],
    [
      [4, 1],
      [8, 1],
    ],
    [
      [7, 0],
      [7, 8],
    ],
    [
      [4, 4],
      [8, 4],
    ],
    [
      [5, 5],
      [6, 6],
    ],
    [
      [7, 8],
      [6, 9],
    ],
  ],
  [
    [
      [2, 0],
      [1, 2],
      [0, 3],
    ],
    [
      [2, 3],
      [1, 5],
      [1, 9],
    ],
    [
      [5, 0],
      [5, 2],
    ],
    [
      [4, 2],
      [9, 2],
    ],
    [
      [4, 4],
      [8, 4],
      [8, 6],
      [4, 6],
      [4, 4],
    ],
    [
      [4, 7],
      [9, 7],
    ],
    [
      [4, 8],
      [4, 9],
    ],
    [
      [7, 7],
      [7, 9],
    ],
  ],
  [
    [
      [4, 0],
      [4, 2],
    ],
    [
      [2, 1],
      [2, 3],
    ],
    [
      [6, 1],
      [6, 3],
    ],
    [
      [0, 5],
      [0, 3],
      [8, 3],
      [8, 5],
    ],
    [
      [2, 5],
      [6, 5],
      [6, 8],
      [2, 8],
      [2, 5],
    ],
    [
      [3, 6],
      [5, 6],
    ],
  ],
];
function plaque(out, level) {
  if (level === 0) return;
  const y = D + 2.101,
    v = 1.639;
  box(out, 'board', -0.688, 0.688, y - 0.228, y + 0.239, 1.528, v, garnet, true);
  box(out, 'board', -0.635, 0.634, y - 0.179, y + 0.191, v - 0.014, v + 0.017, black, true);
  if (level === 1) return;
  for (const [i, char] of signs.entries())
    for (const path of char)
      for (const [j, [a, b]] of path.slice(0, -1).entries()) {
        const [x, z] = path[j + 1],
          u = -0.448 + i * 0.441;
        const x0 = u + (a - 4.5) * 0.032,
          x1 = u + (x - 4.5) * 0.032,
          h0 = y + (4.5 - b) * 0.031,
          h1 = y + (4.5 - z) * 0.031;
        const k = 0.011 / Math.hypot(x1 - x0, h1 - h0),
          p = (h1 - h0) * k,
          r = (x1 - x0) * k,
          d = v + 0.021;
        face(
          out,
          'paint',
          [
            [x0 - p, h0 + r, d],
            [x1 - p, h1 + r, d],
            [x1 + p, h1 - r, d],
            [x0 + p, h0 - r, d],
          ],
          gold,
          [0, 0, 1],
        );
      }
}
function cover(out, level) {
  const { length, depth, eaves, ridge, endLift, hip } = roof;
  const T = (u, t, s, dy = 0) => [
    u * (length - hip * Math.min(1, t / 0.58)),
    D +
      eaves +
      (ridge - eaves) * t * (0.44 + 0.56 * t) +
      endLift * Math.pow(Math.abs(u), 4) * (1 - 0.49 * t) +
      dy,
    s * depth * (1 - t),
  ];
  const ts = level === 0 ? [0, 0.58, 1] : [0, 0.151, 0.298, 0.47, 0.58, 0.752, 1];
  const us =
    level === 0
      ? [-1, -0.5, 0, 0.5, 1]
      : [-1, -0.865, -0.664, -0.421, -0.218, 0, 0.21, 0.42, 0.66, 0.86, 1];
  for (const s of [-1, 1]) {
    for (const [i, a] of ts.slice(0, -1).entries()) {
      const b = ts[i + 1];
      for (const [j, u] of us.slice(0, -1).entries()) {
        const w = us[j + 1];
        face(
          out,
          'tile',
          [T(u, a, s), T(w, a, s), T(w, b, s), T(u, b, s)],
          tile[(i + j) % tile.length],
          [0, 1, 0],
        );
      }
    }
    for (const [i, u] of us.slice(0, -1).entries()) {
      const w = us[i + 1],
        a = T(u, 0, s, -0.054),
        b = T(w, 0, s, -0.054);
      face(out, 'tile', [T(u, 0, s), T(w, 0, s), b, a], tile[(i + 2) % tile.length], [0, 0, s]);
      face(
        out,
        'timber',
        [a, b, [b[0], D + 2.338, s * 1.926], [a[0], D + 2.338, s * 1.926]],
        garnet,
        [0, -1, 0],
      );
      face(
        out,
        'timber',
        [
          [a[0], D + 2.336, s * 1.926],
          [b[0], D + 2.336, s * 1.926],
          [w * 3.325, D + 2.228, s * 1.45],
          [u * 3.325, D + 2.228, s * 1.45],
        ],
        green,
        [0, -1, 0],
      );
    }
    if (level > 0) {
      const count = level === 1 ? 21 : level === 2 ? 36 : 47,
        segments = level === 1 ? [0, 0.24, 0.58, 1] : ts;
      for (let i = 0; i < count; i++) {
        const u = -0.976 + (1.952 * (i + 0.5)) / count,
          w = level === 1 ? 0.014 : 0.009;
        for (const [j, t] of segments.slice(0, -1).entries()) {
          const b = segments[j + 1];
          face(
            out,
            'tile',
            [T(u - w, t, s, 0.011), T(u, t, s, 0.05), T(u, b, s, 0.05), T(u - w, b, s, 0.011)],
            tile[(i + 1) % tile.length],
            [0, 1, 0],
          );
          face(
            out,
            'tile',
            [T(u, t, s, 0.05), T(u + w, t, s, 0.011), T(u + w, b, s, 0.011), T(u, b, s, 0.05)],
            tile[(i + 3) % tile.length],
            [0, 1, 0],
          );
        }
        const [x, y, v] = T(u, 0, s, -0.011),
          n = level === 1 ? 5 : 7;
        for (let j = 0; j < n; j++) {
          const a = (2 * Math.PI * j) / n,
            b = (2 * Math.PI * (j + 1)) / n;
          const disk = (t, r, z, d) => [x + r * Math.cos(t), y + z + r * Math.sin(t), d];
          face(
            out,
            'tile',
            [
              [x, y, v + s * 0.004],
              disk(a, 0.073, 0, v + s * 0.004),
              disk(b, 0.073, 0, v + s * 0.004),
            ],
            i % 3 === 0 ? tile[2] : tile[i % tile.length],
            [0, 0, s],
          );
          if (level > 1) {
            const z = v * 0.957;
            face(
              out,
              'timber',
              [[x, y - 0.155, z], disk(a, 0.047, -0.155, z), disk(b, 0.047, -0.155, z)],
              j % 3 === 0 ? gold : garnet,
              [0, 0, s],
            );
          }
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    for (const [i, t] of ts.slice(0, -1).entries()) {
      const b = ts[i + 1],
        verts = [T(s, t, -1), T(s, t, 1), T(s, b, 1)];
      if (b < 1) verts.push(T(s, b, -1));
      face(
        out,
        t >= 0.58 ? 'board' : 'tile',
        verts,
        t >= 0.58 ? red : tile[(i + 2) % tile.length],
        t >= 0.58 ? [s, 0, 0] : [s, 0.5, 0],
      );
      const start = T(s, t, -1),
        end = T(s, t, 1),
        toStart = [s * (length - 0.573), D + 2.238, start[2] * 0.81],
        toEnd = [s * (length - 0.573), D + 2.238, end[2] * 0.81];
      if (t === 0) face(out, 'timber', [start, end, toEnd, toStart], cedar[3], [0, -1, 0]);
    }
  }
  for (const [i, u] of us.slice(0, -1).entries()) {
    const w = us[i + 1],
      a = T(u, 1, 1),
      b = T(w, 1, 1);
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [
          [a[0], a[1] - 0.065, 0.137 * s],
          [b[0], b[1] - 0.065, 0.137 * s],
          [b[0], b[1] + 0.141, 0],
          [a[0], a[1] + 0.141, 0],
        ],
        tile[(i + 4) % tile.length],
        [0, 1, 0],
      );
  }
}

function build(out, level) {
  platform(out, level);
  frame(out, level);
  doors(out, level);
  cover(out, level);
  plaque(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
