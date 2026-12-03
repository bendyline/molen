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
const tile = ['5e6875', '677581', '6f7d88', '5e6d7a', '72818c', '636f7f'].map(rgb);
const lime = ['e3ded1', 'd8d3c7', 'e6ded0', 'ccc6b7'].map(rgb);
const black = rgb('242b2b'),
  chalk = rgb('e3dac2');
const { axis, front, shape } = site,
  { deck, roof, wall, pad, stairs, stoneBowl } = shape;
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

const red = rgb('985f52'),
  garnet = rgb('763e39'),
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
function vessel(out, level) {
  const { u, v, foot, height } = stoneBowl;
  const sections = [
    [0, 0.153],
    [height * 0.63, 0.133],
    [height * 0.663, 0.141],
    [height * 0.746, 0.233],
    [height * 0.907, 0.316],
    [height, 0.337],
    [height, 0.273],
    [height * 0.876, 0.234],
    [height * 0.809, 0.067],
  ];
  const n = level === 0 ? 6 : level === 1 ? 9 : level === 2 ? 14 : 20;
  for (const [i, [y, a]] of sections.slice(0, -1).entries()) {
    const [h, b] = sections[i + 1];
    for (let j = 0; j < n; j++) {
      const t = (j * 2 * Math.PI) / n,
        z = ((j + 1) * 2 * Math.PI) / n;
      const point = (s, r, x) => [u + r * Math.cos(x), foot + s, v + r * Math.sin(x)];
      const w = j % 2 === 0 ? stone[(i + 3) % stone.length] : stone[(i + 4) % stone.length];
      const sign = i < 5 ? 1 : -1,
        m = (t + z) / 2;
      face(out, 'tread', [point(y, a, t), point(y, a, z), point(h, b, z), point(h, b, t)], w, [
        sign * Math.cos(m),
        i === 5 ? 1 : 0,
        sign * Math.sin(m),
      ]);
    }
  }
}
const columns = [-5.199, -2.68, -0.126, 2.469, 5.198];
function frame(out, level) {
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
  const backs = [wall.back + 0.151, wall.front + 0.01];
  for (const [i, u] of columns.entries()) {
    for (const v of backs) {
      box(
        out,
        'tread',
        u - 0.181,
        u + 0.182,
        D - 0.233,
        D - 0.009,
        v - 0.162,
        v + 0.173,
        stone[(i + 2) % stone.length],
      );
      box(
        out,
        'post',
        u - 0.106,
        u + 0.107,
        D + 0.017,
        D + wall.head + 0.091,
        v - 0.11,
        v + 0.111,
        i % 2 ? garnet : red,
        true,
      );
      if (level > 0) {
        box(out, 'post', u - 0.136, u + 0.141, D + 0.041, D + 0.121, v - 0.147, v + 0.145, garnet);
        box(
          out,
          'timber',
          u - 0.249,
          u + 0.239,
          D + 2.339,
          D + 2.474,
          v - 0.167,
          v + 0.194,
          blackGreen,
        );
        box(out, 'timber', u - 0.156, u + 0.157, D + 2.479, D + 2.655, v - 0.245, v + 0.255, green);
        if (level > 1)
          box(out, 'paint', u - 0.067, u + 0.067, D + 2.358, D + 2.432, v + 0.194, v + 0.21, gold);
      }
    }
  }
  for (const v of backs) {
    box(
      out,
      'timber',
      deck.left,
      deck.right,
      D + 2.299,
      D + 2.485,
      v - 0.177,
      v + 0.179,
      red,
      true,
    );
    box(
      out,
      'timber',
      deck.left - 0.112,
      deck.right + 0.112,
      D + 2.469,
      D + 2.626,
      v - 0.198,
      v + 0.214,
      blackGreen,
      true,
    );
  }
  box(
    out,
    'timber',
    deck.left - 0.113,
    deck.right + 0.107,
    D + 2.492,
    D + 2.58,
    deck.back - 0.182,
    deck.front + 0.175,
    cedar[3],
    true,
  );
  if (level > 0) {
    const n = level === 1 ? 12 : level === 2 ? 23 : 31;
    for (let i = 0; i < n; i++) {
      const u = deck.left + ((i + 0.5) * (deck.right - deck.left)) / n;
      box(
        out,
        'timber',
        u - 0.028,
        u + 0.031,
        D + 2.408,
        D + 2.497,
        deck.back - 0.176,
        deck.front + 0.22,
        cedar[(i + 3) % cedar.length],
        true,
      );
      face(
        out,
        'timber',
        [
          [u - 0.005, D + 0.004, deck.back + 0.03],
          [u + 0.005, D + 0.004, deck.back + 0.03],
          [u + 0.005, D + 0.004, deck.front - 0.04],
          [u - 0.005, D + 0.004, deck.front - 0.04],
        ],
        cedar[3],
        [0, 1, 0],
      );
    }
    for (const v of [-1.48, -0.485, 0.562, 1.602])
      box(
        out,
        'timber',
        deck.left - 0.071,
        deck.right + 0.061,
        D + 2.342,
        D + 2.467,
        v - 0.078,
        v + 0.084,
        cedar[3],
        true,
      );
  }
}
function lattice(out, level, a, b, v, back = false) {
  const s = back ? -1 : 1,
    y = D + 0.484,
    h = D + 1.888;
  box(out, 'board', a, b, y, h, v - 0.027, v + 0.034, blackGreen, true);
  if (level === 0) return;
  const n = level === 1 ? 9 : level === 2 ? 14 : 18;
  for (let j = 0; j <= n; j++) {
    const u = a + ((b - a) * j) / n,
      d = v + s * 0.035;
    face(
      out,
      'board',
      [
        [u - 0.013, y, d],
        [u + 0.016, y, d],
        [u + 0.016, h, d],
        [u - 0.013, h, d],
      ],
      j === n / 2 ? green : cedar[j % cedar.length],
      [0, 0, s],
    );
  }
  for (const t of [0, 0.285, 0.514, 0.744, 1]) {
    const z = y + (h - y) * t,
      d = v + s * 0.043;
    face(
      out,
      'board',
      [
        [a, z - 0.022, d],
        [b, z - 0.022, d],
        [b, z + 0.023, d],
        [a, z + 0.023, d],
      ],
      green,
      [0, 0, s],
    );
  }
}
function rooms(out, level) {
  const { left, right, back, front, split, head } = wall;
  for (const v of [front, back]) {
    const side = v === front ? 1 : -1;
    box(
      out,
      'board',
      left - 0.003,
      split + 0.018,
      D + 0.067,
      D + head,
      v - 0.101,
      v + 0.092,
      garnet,
    );
    for (const x of [left + 0.323, split - 0.38, split - 0.144])
      box(out, 'post', x - 0.033, x + 0.034, D + 0.115, D + 2.296, v - 0.115, v + 0.123, red);
    lattice(out, level, left + 0.491, split - 0.471, v + side * 0.127, v === back);
    if (level > 0)
      face(
        out,
        'paint',
        [
          [left + 0.22, D + 1.964, v + side * 0.113],
          [split - 0.211, D + 1.964, v + side * 0.113],
          [split - 0.211, D + 2.278, v + side * 0.113],
          [left + 0.22, D + 2.278, v + side * 0.113],
        ],
        red,
        [0, 0, side],
      );
  }
  box(out, 'lime', left - 0.073, left + 0.019, D + 0.068, D + 2.306, back, front, lime[1]);
  box(out, 'lime', split - 0.047, split + 0.021, D + 0.072, D + 2.298, back, front, lime[2], true);
  const bar = (a, b, v) => {
    box(out, 'timber', a, b, D + 0.087, D + 0.457, v - 0.049, v + 0.058, garnet);
    box(out, 'timber', a, b, D + 1.813, D + 2.308, v - 0.049, v + 0.058, garnet);
  };
  for (const [j, a] of columns.slice(1, -1).entries()) {
    const b = columns[j + 2],
      v = back;
    bar(a, b, v);
    for (const u of [a + 0.163, b - 0.167])
      box(out, 'post', u - 0.037, u + 0.036, D + 0.463, D + 1.813, v - 0.063, v + 0.079, red);
    if (level > 0) {
      // Historic wooden leaves are stored raised so the openings still read as apertures.
      box(
        out,
        'board',
        a + 0.203,
        (a + b) / 2 - 0.037,
        D + 1.77,
        D + 1.909,
        v + 0.054,
        v + 0.62,
        cedar[3],
        true,
      );
      box(
        out,
        'board',
        (a + b) / 2 + 0.037,
        b - 0.196,
        D + 1.773,
        D + 1.913,
        v + 0.056,
        v + 0.615,
        cedar[2],
        true,
      );
    }
  }
  const u = right - 0.01;
  box(out, 'timber', u - 0.062, u + 0.065, D + 0.083, D + 0.464, back, front, garnet);
  box(out, 'timber', u - 0.061, u + 0.067, D + 1.816, D + 2.302, back, front, garnet);
  for (const v of [-2.263, 0.094, 2.254])
    box(out, 'post', u - 0.077, u + 0.078, D + 0.447, D + 1.842, v - 0.067, v + 0.062, red);
  if (level > 0)
    for (const [v, w] of [
      [-2.21, -0.24],
      [0.199, 2.199],
    ])
      box(out, 'board', u - 0.608, u + 0.047, D + 1.76, D + 1.845, v, w, cedar[3], true);
}
const scripts = {
  academy: [
    [
      [3, 0],
      [6, 0],
    ],
    [
      [4, 0],
      [1, 2],
      [8, 2],
    ],
    [
      [0, 3],
      [0, 6],
    ],
    [
      [8, 3],
      [8, 6],
    ],
    [
      [2, 4],
      [7, 4],
    ],
    [
      [2, 6],
      [7, 6],
    ],
    [
      [3, 6],
      [2, 9],
      [1, 9],
    ],
    [
      [5, 6],
      [6, 9],
      [9, 9],
    ],
  ],
  hall: [
    [
      [3, 0],
      [7, 0],
    ],
    [
      [2, 1],
      [8, 1],
    ],
    [
      [5, 0],
      [5, 4],
    ],
    [
      [1, 2],
      [9, 2],
    ],
    [
      [2, 3],
      [8, 3],
    ],
    [
      [1, 4],
      [9, 4],
    ],
    [
      [2, 5],
      [7, 5],
      [7, 9],
      [2, 9],
      [2, 5],
    ],
    [
      [3, 6],
      [7, 6],
    ],
    [
      [3, 7],
      [7, 7],
    ],
  ],
  mountain: [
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
  ],
  pot: [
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
  ],
};
function royalSign(out, level) {
  if (level === 0) return;
  const u = 1.147,
    y = D + 2.358,
    v = 3.182;
  box(out, 'board', u - 1.209, u + 1.209, y - 0.261, y + 0.271, v - 0.08, v, garnet, true);
  box(out, 'paint', u - 1.147, u + 1.147, y - 0.202, y + 0.206, v - 0.008, v + 0.025, chalk, true);
  for (const dx of [-0.88, 0.88])
    box(
      out,
      'timber',
      u + dx - 0.051,
      u + dx + 0.051,
      y + 0.096,
      y + 0.213,
      2.641,
      v - 0.041,
      cedar[3],
      true,
    );
  const words = ['academy', 'hall', 'mountain', 'pot'];
  if (level > 1)
    for (const [i, word] of words.entries())
      for (const line of scripts[word]) {
        for (const [j, [a, b]] of line.slice(0, -1).entries()) {
          const [x, z] = line[j + 1],
            s = u + (i - 1.5) * 0.491;
          const U = s + (a - 4.5) * 0.037,
            V = s + (x - 4.5) * 0.037,
            Y = y + (4.5 - b) * 0.037,
            H = y + (4.5 - z) * 0.037;
          const dx = V - U,
            dy = H - Y,
            k = 0.011 / Math.hypot(dx, dy),
            t = v + 0.032;
          face(
            out,
            'paint',
            [
              [U - dy * k, Y + dx * k, t],
              [V - dy * k, H + dx * k, t],
              [V + dy * k, H - dx * k, t],
              [U + dy * k, Y - dx * k, t],
            ],
            charcoal,
            [0, 0, 1],
          );
        }
      }
  for (const [a, b, v0] of [
    [-1.403, -0.37, -1.811],
    [0.77, 2.257, -1.808],
    [-0.81, 0.688, 0.053],
  ]) {
    box(out, 'board', a, b, D + 1.958, D + 2.294, v0 - 0.09, v0, cedar[3]);
    box(out, 'paint', a + 0.047, b - 0.048, D + 1.994, D + 2.251, v0 - 0.009, v0 + 0.016, black);
    if (level > 1)
      for (let i = 0; i < 14; i++)
        face(
          out,
          'paint',
          [
            [a + 0.08 + (i * (b - a - 0.11)) / 14, D + 2.013, v0 + 0.021],
            [a + 0.091 + (i * (b - a - 0.11)) / 14, D + 2.01, v0 + 0.021],
            [a + 0.091 + (i * (b - a - 0.11)) / 14, D + 2.206, v0 + 0.021],
            [a + 0.08 + (i * (b - a - 0.11)) / 14, D + 2.212, v0 + 0.021],
          ],
          chalk,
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
        [a, b, [b[0], D + 2.614, s * 3.351], [a[0], D + 2.614, s * 3.351]],
        garnet,
        [0, -1, 0],
      );
      face(
        out,
        'timber',
        [
          [a[0], D + 2.611, s * 3.351],
          [b[0], D + 2.611, s * 3.351],
          [w * 5.341, D + 2.486, s * 2.528],
          [u * 5.341, D + 2.486, s * 2.528],
        ],
        green,
        [0, -1, 0],
      );
    }
    if (level > 0) {
      const count = level === 1 ? 25 : level === 2 ? 44 : 57,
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
        toStart = [s * (length - 0.79), D + 2.51, start[2] * 0.81],
        toEnd = [s * (length - 0.79), D + 2.51, end[2] * 0.81];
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
  vessel(out, level);
  frame(out, level);
  rooms(out, level);
  cover(out, level);
  royalSign(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
