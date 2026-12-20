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
  box(out, 'stone', pad.left, pad.right, pad.bottom, pad.top - 0.04, pad.back, pad.front, stone[0]);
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

const pillars = [-3.181, -1.067, 1.074, 3.183];
/** How far the ceiling runs past the end walls, under the gables. */
const CEILING = 3.3;
const bays = [-2.122, 0.006, 2.124];
function structure(out, level) {
  box(out, 'tread', deck.left, deck.right, D - deck.thickness, D, deck.back, deck.front, stone[2]);
  box(
    out,
    'stone',
    deck.left - 0.019,
    deck.right + 0.024,
    pad.top,
    D - 0.019,
    deck.back + 0.03,
    deck.front - 0.03,
    stone[1],
  );
  box(
    out,
    'tread',
    deck.left - 0.036,
    deck.right + 0.037,
    D - 0.067,
    D - 0.023,
    deck.front - 0.063,
    deck.front + 0.065,
    stone[0],
  );
  if (level > 0) {
    for (let i = 1; i < 16; i++) {
      const u = deck.left + ((deck.right - deck.left) * i) / 16;
      face(
        out,
        'tread',
        [
          [u - 0.006, D + 0.004, deck.back + 0.06],
          [u + 0.006, D + 0.004, deck.back + 0.06],
          [u + 0.006, D + 0.004, deck.front - 0.071],
          [u - 0.006, D + 0.004, deck.front - 0.071],
        ],
        stone[i % stone.length],
        [0, 1, 0],
      );
    }
  }
  for (const [i, u] of pillars.entries()) {
    for (const v of [-1.532, 1.871]) {
      const y = v > 0 ? pad.top : D;
      box(
        out,
        'tread',
        u - 0.153,
        u + 0.151,
        y - 0.019,
        y + 0.091,
        v - 0.155,
        v + 0.153,
        stone[i % stone.length],
      );
      box(
        out,
        'post',
        u - 0.099,
        u + 0.101,
        y + 0.068,
        D + 2.019,
        v - 0.106,
        v + 0.106,
        i % 2 ? garnet : red,
        true,
      );
      if (level > 0) {
        box(
          out,
          'timber',
          u - 0.202,
          u + 0.203,
          D + 1.862,
          D + 2.025,
          v - 0.199,
          v + 0.221,
          blackGreen,
          true,
        );
        box(
          out,
          'timber',
          u - 0.226,
          u + 0.218,
          D + 2.015,
          D + 2.135,
          v - 0.232,
          v + 0.24,
          green,
          true,
        );
        box(
          out,
          'timber',
          u - 0.132,
          u + 0.132,
          D + 2.096,
          D + 2.174,
          v - 0.265,
          v + 0.263,
          garnet,
        );
        if (level > 1)
          box(out, 'paint', u - 0.06, u + 0.059, D + 1.93, D + 2.011, v + 0.223, v + 0.237, gold);
      }
    }
  }
  box(
    out,
    'timber',
    wall.left - 0.129,
    wall.right + 0.142,
    D + 1.887,
    D + 2.109,
    1.741,
    2.026,
    garnet,
    true,
  );
  box(
    out,
    'timber',
    wall.left - 0.153,
    wall.right + 0.158,
    D + 2.079,
    D + 2.156,
    1.675,
    2.018,
    blackGreen,
    true,
  );
  box(
    out,
    'timber',
    wall.left - 0.119,
    wall.right + 0.124,
    D + 1.904,
    D + 2.095,
    -1.754,
    -1.369,
    garnet,
    true,
  );
  box(
    out,
    'timber',
    -CEILING - 0.01,
    CEILING + 0.018,
    D + 2.015,
    D + 2.101,
    -1.876,
    1.874,
    cedar[3],
    true,
  );
  if (level > 0) {
    const count = level === 1 ? 13 : level === 2 ? 21 : 31;
    for (let i = 0; i < count; i++) {
      const u = wall.left + ((wall.right - wall.left) * (i + 0.5)) / count;
      box(
        out,
        'timber',
        u - 0.025,
        u + 0.024,
        D + 1.966,
        D + 2.037,
        -1.972,
        1.934,
        cedar[i % cedar.length],
        true,
      );
    }
    for (const v of [-1.28, -0.462, 0.642, 1.462])
      box(
        out,
        'timber',
        wall.left - 0.105,
        wall.right + 0.107,
        D + 1.909,
        D + 2.019,
        v - 0.063,
        v + 0.071,
        garnet,
        true,
      );
  }
}
const greenDoor = rgb('5a846f'),
  cream = rgb('d3cfb6'),
  darkBoard = rgb('634338');
function roundel(out, level, u, h, v) {
  if (level === 0) return;
  const count = level === 1 ? 15 : level === 2 ? 23 : 33;
  const radius = 0.349,
    angle = 0.21,
    c = Math.cos(angle),
    s = Math.sin(angle);
  const xyz = (x, y) => [u + radius * (x * c - y * s), h + radius * (x * s + y * c), v];
  const middle = (x) =>
    0.5 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * Math.abs(x) - 1, 2))) * (x < 0 ? 1 : -1);
  const edge = (x) => Math.sqrt(Math.max(0, 1 - x * x));
  for (let i = 0; i < count; i++) {
    const a = -Math.cos((i * Math.PI) / count),
      b = -Math.cos(((i + 1) * Math.PI) / count);
    const l = middle(a),
      r = middle(b),
      h0 = edge(a),
      h1 = edge(b);
    for (const d of [-1, 1]) {
      const coordinates = [xyz(a, l), xyz(b, r), xyz(b, d * h1), xyz(a, d * h0)];
      if (i === 0) coordinates.pop();
      if (i === count - 1) coordinates.splice(2, 1);
      face(out, 'paint', coordinates, d > 0 ? cream : greenDoor, [0, 0, 1]);
    }
  }
}
function gate(out, level) {
  const v = wall.front,
    y = D + 0.097,
    h = D + 1.806;
  const sideY = D - 0.018,
    sideTop = D + 2.03;
  for (const [i, u] of pillars.entries()) {
    box(
      out,
      'post',
      u - 0.093,
      u + 0.093,
      D + 0.004,
      D + 1.997,
      v - 0.099,
      v + 0.118,
      i % 2 ? red : garnet,
      true,
    );
    if (level > 0)
      box(
        out,
        'timber',
        u - 0.144,
        u + 0.149,
        D + 1.849,
        D + 1.997,
        v - 0.132,
        v + 0.176,
        blackGreen,
        true,
      );
  }
  for (const u of pillars) {
    box(
      out,
      'board',
      u - 0.218,
      u + 0.209,
      D + 0.034,
      D + 1.855,
      v - 0.108,
      v - 0.018,
      garnet,
      true,
    );
    if (level > 0)
      for (const s of [-1, 1]) {
        const x = u + s * 0.159;
        box(
          out,
          'board',
          x - 0.037,
          x + 0.037,
          D + 0.15,
          D + 1.767,
          v - 0.019,
          v + 0.009,
          blackGreen,
        );
      }
  }
  for (const [i, u] of bays.entries()) {
    const a = u - 0.832,
      b = u + 0.831;
    box(out, 'timber', u - 0.931, u + 0.929, D + 0.001, D + 0.115, v - 0.175, v + 0.21, stone[1]);
    box(out, 'post', u - 0.932, u - 0.81, D + 0.103, h + 0.027, v - 0.121, v + 0.125, garnet);
    box(out, 'post', u + 0.809, u + 0.933, D + 0.103, h + 0.027, v - 0.122, v + 0.124, garnet);
    box(
      out,
      'timber',
      u - 0.917,
      u + 0.916,
      h - 0.011,
      D + 1.967,
      v - 0.166,
      v + 0.136,
      blackGreen,
      true,
    );
    const d = v - 0.009;
    // The closed leaves meet: no daylight between them.
    box(out, 'board', u - 0.012, u + 0.012, y, h, d - 0.07, d - 0.01, darkBoard, true);
    for (const side of [-1, 1]) {
      const p = side < 0 ? a + 0.018 : u + 0.009,
        z = side < 0 ? u - 0.009 : b - 0.024;
      box(out, 'board', p, z, y, h, d - 0.09, d + 0.011, i % 2 ? red : garnet, true);
      if (level > 0) {
        for (const t of [D + 0.152, D + 0.786, D + 1.494, D + 1.727]) {
          box(out, 'timber', p, z, t - 0.029, t + 0.033, d - 0.132, d - 0.077, cedar[2]);
          if (level > 1)
            box(
              out,
              'paint',
              p + 0.028,
              p + 0.049,
              t + 0.015,
              t + 0.034,
              d + 0.016,
              d + 0.023,
              black,
            );
        }
        const n = level === 1 ? 6 : level === 2 ? 9 : 13;
        for (let j = 1; j < n; j++) {
          const x = p + ((z - p) * j) / n;
          face(
            out,
            'board',
            [
              [x - 0.005, y + 0.027, d + 0.013],
              [x + 0.006, y + 0.027, d + 0.013],
              [x + 0.005, h - 0.031, d + 0.013],
              [x - 0.004, h - 0.031, d + 0.013],
            ],
            j % 2 ? garnet : darkBoard,
            [0, 0, 1],
          );
        }
      }
    }
    roundel(out, level, u, D + 0.957, d + 0.02);
    if (level > 0) {
      face(
        out,
        'paint',
        [
          [u - 0.008, D + 0.597, d + 0.024],
          [u + 0.008, D + 0.597, d + 0.024],
          [u + 0.008, D + 1.315, d + 0.024],
          [u - 0.008, D + 1.315, d + 0.024],
        ],
        darkBoard,
        [0, 0, 1],
      );
      for (const side of [-1, 1]) {
        const x = u + side * 0.082;
        box(out, 'paint', x - 0.024, x + 0.024, D + 0.603, D + 0.692, d + 0.017, d + 0.043, black);
      }
    }
  }
  for (const s of [-1, 1]) {
    const u = s < 0 ? wall.left : wall.right;
    box(out, 'lime', u - 0.082, u + 0.082, sideY, sideTop, wall.back, v - 0.149, red, true);
    if (level > 0) {
      for (const z of [wall.back + 0.157, -0.781, 0.091])
        box(out, 'post', u - 0.101, u + 0.102, D + 0.014, D + 1.893, z - 0.051, z + 0.053, garnet);
      for (const h of [D + 0.111, D + 0.471, D + 1.817])
        box(
          out,
          'board',
          u - 0.102,
          u + 0.101,
          h - 0.035,
          h + 0.035,
          wall.back + 0.07,
          v + 0.009,
          garnet,
        );
    }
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
        [a, b, [b[0], D + 2.102, s * 2.085], [a[0], D + 2.102, s * 2.085]],
        garnet,
        [0, -1, 0],
      );
      face(
        out,
        'timber',
        [
          [a[0], D + 2.1, s * 2.085],
          [b[0], D + 2.1, s * 2.085],
          [w * 3.325, D + 2.014, s * 1.684],
          [u * 3.325, D + 2.014, s * 1.684],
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
      face(out, 'board', verts, i % 2 === 0 ? red : garnet, [s, 0, 0]);
      const start = T(s, t, -1),
        end = T(s, t, 1),
        toStart = [s * CEILING, D + 2.09, -1.87],
        toEnd = [s * CEILING, D + 2.09, 1.87];
      // The gable is lined back to the edge of the ceiling, and the two eaves end against it.
      if (t === 0) {
        face(out, 'timber', [start, end, toEnd, toStart], cedar[3], [0, -1, 0]);
        for (const [outer, inner, k] of [
          [start, toStart, -1],
          [end, toEnd, 1],
        ]) {
          const low = [s * length, D + 2.101, k * 2.085],
            back = [s * 3.325, D + 2.014, k * 1.684];
          face(out, 'timber', [outer, T(s, 0, k, -0.054), low], garnet, [s, 0, 0]);
          face(out, 'timber', [outer, low, back], garnet, [s, 0, 0]);
          face(out, 'timber', [outer, back, inner], garnet, [s, 0, 0]);
        }
      }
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
          [a[0], a[1] - 0.13, 0.137 * s],
          [b[0], b[1] - 0.13, 0.137 * s],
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
  structure(out, level);
  gate(out, level);
  cover(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
