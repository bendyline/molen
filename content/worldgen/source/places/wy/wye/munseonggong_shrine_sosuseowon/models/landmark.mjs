import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.97 },
  door: { slot: 'door', graph: 'wood_vertical', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.99 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.98 },
  yard: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const stones = ['a2a293', 'aea795', 'b4ad98', 'aba995', '999889', 'b1ab9a'].map(rgb);
const slate = ['4b5261', '545e6d', '586373', '515b6a', '616d7d', '545f70'].map(rgb);
const ceramic = ['afaba1', 'b7b1a4', '94948c', 'a5a49a', 'a09e91'].map(rgb);
const red = ['985744', '9d5c4d', 'a76351', '8f5144', 'a56453', 'a15e4a'].map(rgb);
const jade = ['56796c', '5d8275', '628679', '516e64', '51766d'].map(rgb);
const plaster = ['b4a073', 'b3a176', 'baa77b', 'a89a72', 'b6a781', 'ae9d7a'].map(rgb);
const sand = ['aa9f83', 'ada284', 'aa9f83', 'aca082'].map(rgb);
const aged = rgb('755144');
const woodShade = rgb('644e3e');
const jadeShade = rgb('456658');
const green = rgb('4d6e5d');
const dark = rgb('252826');
const oliveGold = rgb('b2a37c');
const ivory = rgb('ded5b7');
const shadowBlue = rgb('52717c');
const saffron = rgb('b68d55');
const clay = rgb('9f5c4d');
const {
  axis,
  front,
  shape: { platform, frame, roof, gradePatch },
} = site;
const Y = frame.floor;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
function box(out, slot, a, b, y, h, v, w, tint, bottom = false) {
  fbox(out, slot, F, a, b, y, h, v, w, tint, { bottom });
}
function face(out, slot, points, tint, direction, project) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const x = b.map((n, i) => n - a[i]),
    y = c.map((n, i) => n - a[i]);
  const normal = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const wanted = P(...direction);
  const flip = normal.reduce((sum, n, i) => sum + n * wanted[i], 0) < 0;
  if (d && project) {
    const order = flip ? [0, 3, 2, 1] : [0, 1, 2, 3];
    const rendered = [a, b, c, d];
    const magnitude = Math.hypot(...normal);
    out.addQuad(
      slot,
      'metric:uv',
      order.map((i) => rendered[i]),
      normal.map((v) => (flip ? -v : v) / magnitude),
      order.map((i) => project(points[i])),
      tint,
    );
  } else if (d) quad4(out, slot, a, ...(flip ? [d, c, b] : [b, c, d]), tint);
  else tri(out, slot, a, ...(flip ? [c, b] : [b, c]), tint);
}
function terrainBench(out, level) {
  const { us, vs, gradeSamples } = gradePatch;
  const ci =
    level === 0
      ? [0, 2, 3, 7, 11, 12, 14]
      : level === 1
        ? [0, 1, 2, 3, 5, 7, 9, 11, 12, 13, 14]
        : us.map((_, i) => i);
  const ri =
    level === 0 ? [0, 2, 5, 8, 10] : level === 1 ? [0, 1, 2, 4, 6, 8, 10] : vs.map((_, i) => i);
  const M = (i, j) => [us[ci[i]], gradeSamples[ri[j]][ci[i]], vs[ri[j]]];
  for (let j = 0; j < ri.length - 1; j++) {
    for (let i = 0; i < ci.length - 1; i++) {
      const tint = sand[(i + 3 * j) % sand.length];
      face(out, 'yard', [M(i, j), M(i, j + 1), M(i + 1, j + 1), M(i + 1, j)], tint, [0, 1, 0]);
    }
  }
}

function granitePlinth(out, level) {
  const { left: a, right: b, bottom: y, top: h, back: v, front: w } = platform;
  box(out, 'stone', a, b, y, h - 0.047, v, w, stones[1]);
  box(out, 'stone', a - 0.016, b + 0.017, h - 0.058, h, v - 0.014, w + 0.016, stones[3]);
  if (level < 1) return;
  const n = level === 1 ? 7 : 13;
  for (const s of [-1, 1]) {
    const z = s > 0 ? w : v;
    for (let i = 0; i < n; i++) {
      const x = a + ((b - a) * i) / n,
        u = a + ((b - a) * (i + 1)) / n;
      face(
        out,
        'stone',
        [
          [x + 0.014, y + 0.01, z + s * 0.006],
          [u - 0.01, y + 0.014, z + s * 0.006],
          [u - 0.014, h - 0.065, z + s * 0.006],
          [x + 0.024, h - 0.068, z + s * 0.006],
        ],
        stones[(i + 2) % stones.length],
        [0, 0, s],
      );
      const { porch } = frame;
      if (s === 1)
        for (const v of [porch - 0.062, porch + 0.273, w - 0.152])
          face(
            out,
            'stone',
            [
              [x + 0.012, h + 0.002, v],
              [u - 0.012, h + 0.002, v],
              [u - 0.016, h + 0.002, v + 0.046],
              [x + 0.018, h + 0.002, v + 0.049],
            ],
            stones[(i + 1) % stones.length],
            [0, 1, 0],
          );
    }
  }
}
function turnedPost(out, u, v, r, tint, level) {
  const n = level === 0 ? 4 : level === 1 ? 6 : level === 2 ? 9 : 12;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n,
      m = (a + b) / 2;
    const p = (t, h, wide) => [u + wide * Math.cos(t), h, v + wide * Math.sin(t)];
    if (level > 0)
      face(
        out,
        'stone',
        [
          p(a, 0.246, r * 1.13),
          p(b, 0.246, r * 1.13),
          p(b, 0.352, r * 0.98),
          p(a, 0.352, r * 0.98),
        ],
        stones[i % stones.length],
        [Math.cos(m), 0, Math.sin(m)],
      );
    const courses =
      level === 0
        ? [
            [0.245, r * 0.94],
            [3.242, r * 0.777],
          ]
        : [
            [0.345, r * 0.94],
            [1.362, r],
            [2.456, r * 0.94],
            [3.242, r * 0.795],
          ];
    for (const [j, [y, width]] of courses.slice(0, -1).entries()) {
      const [h, w] = courses[j + 1];
      face(
        out,
        'post',
        [p(a, y, width), p(b, y, width), p(b, h, w), p(a, h, w)],
        i % 6 === 2 ? red[3] : tint,
        [Math.cos(m), 0, Math.sin(m)],
      );
    }
  }
}
function latticePair(out, l, r, v, level) {
  const lower = 0.448,
    upper = 2.523,
    sill = 0.96,
    postTop = 2.7;
  box(
    out,
    'timber',
    l - 0.064,
    r + 0.06,
    lower - 0.035,
    upper + 0.069,
    v - 0.081,
    v + 0.058,
    aged,
    true,
  );
  box(
    out,
    'door',
    l + 0.042,
    r - 0.042,
    lower + 0.006,
    upper - 0.008,
    v + 0.057,
    v + 0.114,
    jadeShade,
    true,
  );
  const c = (l + r) / 2;
  for (const [i, u] of [l, c, r].entries())
    box(
      out,
      'door',
      u - 0.027,
      u + 0.028,
      lower + 0.006,
      upper + 0.002,
      v + 0.102,
      v + 0.147,
      jade[i + 1],
      true,
    );
  box(out, 'door', l + 0.018, r - 0.016, lower + 0.031, sill, v + 0.115, v + 0.139, jade[0], true);
  for (const y of [lower + 0.042, sill, upper - 0.045])
    box(
      out,
      'timber',
      l - 0.002,
      r + 0.001,
      y - 0.022,
      y + 0.022,
      v + 0.131,
      v + 0.157,
      green,
      true,
    );
  const n = level === 0 ? 3 : level === 1 ? 6 : level === 2 ? 13 : 21;
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const width = (r - l) / 2 - 0.05,
        u = c + s * (0.022 + (width * (i + 0.5)) / n);
      if (level < 2)
        face(
          out,
          'door',
          [
            [u - 0.011, sill + 0.008, v + 0.15],
            [u + 0.013, sill + 0.008, v + 0.15],
            [u + 0.013, upper - 0.062, v + 0.15],
            [u - 0.011, upper - 0.062, v + 0.15],
          ],
          jade[(i + 2) % jade.length],
          [0, 0, 1],
        );
      else
        box(
          out,
          'door',
          u - 0.012,
          u + 0.012,
          sill + 0.006,
          upper - 0.06,
          v + 0.135,
          v + 0.16,
          jade[(i + 2) % jade.length],
          true,
        );
    }
  if (level > 0) {
    const cuts = level === 1 ? [1.33, 1.96] : [1.075, 1.161, 1.258, 1.892, 2.129, 2.234, 2.346];
    for (const k of cuts)
      box(
        out,
        'timber',
        l + 0.024,
        r - 0.025,
        k - 0.012,
        k + 0.011,
        v + 0.147,
        v + 0.171,
        jade[2],
        true,
      );
    for (const s of [-1, 1]) {
      const u = c + s * 0.048;
      box(out, 'accent', u - 0.011, u + 0.011, 1.317, 1.377, v + 0.16, v + 0.18, woodShade, true);
    }
  }
  box(
    out,
    'timber',
    l - 0.025,
    r + 0.026,
    postTop - 0.033,
    postTop + 0.015,
    v + 0.113,
    v + 0.157,
    aged,
    true,
  );
}
function shrineFrame(out, level) {
  const { left: a, right: b, back: v, front: w, porch, postXs, sideVs } = frame;
  box(out, 'timber', a, b, Y - 0.075, Y, v, w, aged, true);
  box(out, 'plaster', a, b, Y, 3.181, v - 0.026, v + 0.079, plaster[0], true);
  for (const s of [-1, 1]) {
    const u = s < 0 ? a : b;
    box(
      out,
      'plaster',
      u - 0.063,
      u + 0.061,
      Y,
      3.181,
      v + 0.049,
      w + 0.071,
      plaster[s > 0 ? 2 : 3],
      true,
    );
    for (const [i, z] of sideVs.slice(0, -1).entries()) {
      const c = u + s * 0.065,
        bay = sideVs[i + 1];
      if (level > 0) {
        for (const h of [0.446, 2.506, 3.082])
          box(
            out,
            'timber',
            c - 0.02,
            c + 0.021,
            h - 0.051,
            h + 0.051,
            z + 0.031,
            Math.min(w, bay) - 0.02,
            aged,
            true,
          );
      }
      turnedPost(out, u, z, 0.109, red[i + 1], level);
    }
  }
  for (const [i, u] of postXs.entries()) {
    turnedPost(out, u, porch, 0.149, red[i + 1], level);
    turnedPost(out, u, w, 0.116, red[i], level);
    if (level > 0) {
      for (const [j, h] of [3.081, 3.234, 3.394].entries()) {
        const len = [0.167, 0.225, 0.289][j];
        box(
          out,
          'timber',
          u - len,
          u + len,
          h,
          h + 0.176,
          porch - len - 0.044,
          porch + len + 0.031,
          j % 2 ? jade[2] : green,
          true,
        );
      }
      const z = porch + 0.34;
      for (const s of [-1, 1]) {
        const x = u + s * 0.12;
        const q = u + s * 0.299;
        face(
          out,
          'accent',
          [
            [x, 3.195, z],
            [q, 3.395, z],
            [q + s * 0.012, 3.462, z],
            [x + s * 0.035, 3.354, z],
          ],
          shadowBlue,
          [0, 0, 1],
        );
        face(
          out,
          'accent',
          [
            [x, 3.193, z + 0.003],
            [q, 3.394, z + 0.003],
            [q, 3.416, z + 0.003],
            [x, 3.226, z + 0.003],
          ],
          oliveGold,
          [0, 0, 1],
        );
      }
    }
  }
  for (const [i, l0] of postXs.slice(0, -1).entries()) {
    const r0 = postXs[i + 1];
    const l = l0 + 0.168,
      r = r0 - 0.168;
    box(
      out,
      'plaster',
      l0 - 0.016,
      r0 + 0.019,
      2.59,
      3.153,
      w - 0.067,
      w + 0.021,
      plaster[i + 1],
      true,
    );
    for (const u of [l0 + 0.077, r0 - 0.078])
      box(out, 'plaster', u - 0.042, u + 0.041, Y, 2.615, w - 0.052, w + 0.107, plaster[i], true);
    latticePair(out, l, r, w, level);
    if (level > 0) {
      for (const u of [l + 0.011, r - 0.009])
        face(
          out,
          'accent',
          [
            [u - 0.012, 2.644, w + 0.025],
            [u + 0.012, 2.644, w + 0.025],
            [u + 0.012, 3.064, w + 0.025],
            [u - 0.012, 3.064, w + 0.025],
          ],
          oliveGold,
          [0, 0, 1],
        );
      for (const h of [2.642, 3.065])
        face(
          out,
          'accent',
          [
            [l, h, w + 0.026],
            [r, h, w + 0.026],
            [r, h + 0.016, w + 0.026],
            [l, h + 0.016, w + 0.026],
          ],
          oliveGold,
          [0, 0, 1],
        );
    }
  }
  for (const z of [porch, frame.back, -0.066])
    box(out, 'timber', -3.311, 3.324, 3.129, 3.36, z - 0.141, z + 0.146, green, true);
  for (const z of [porch + 0.041, -2.645]) {
    box(out, 'timber', -3.569, 3.579, 3.322, 3.524, z - 0.206, z + 0.218, jadeShade, true);
    if (level > 0) {
      const s = z > 0 ? 1 : -1,
        k = z + s * 0.222;
      for (const [i, h] of [3.354, 3.448, 3.495].entries())
        face(
          out,
          'accent',
          [
            [-3.514, h, k],
            [3.53, h, k],
            [3.53, h + 0.013, k],
            [-3.514, h + 0.013, k],
          ],
          i % 2 ? clay : oliveGold,
          [0, 0, s],
        );
      const n = level === 1 ? 9 : 23;
      for (let i = 0; i < n; i++) {
        const x = -3.451 + (6.922 * (i + 0.5)) / n,
          h = 3.408;
        face(
          out,
          'accent',
          [
            [x - 0.042, h, k],
            [x, h - 0.037, k],
            [x + 0.043, h, k],
            [x, h + 0.036, k],
          ],
          i % 4 ? jade[1] : saffron,
          [0, 0, s],
        );
      }
    }
  }
  box(out, 'timber', -3.505, 3.504, 3.478, 3.585, -2.821, 2.867, aged, true);
}
const strokes = [
  [
    [1, 0, 5, 0],
    [0, 1, 8, 1],
    [1, 1, 1, 8],
    [1, 8, 0, 9],
    [2, 3, 5, 3],
    [3, 2, 3, 7],
    [2, 5, 5, 5],
    [2, 7, 5, 7],
    [6, 3, 8, 3],
    [6, 3, 6, 8],
    [8, 3, 8, 8],
    [6, 6, 8, 6],
    [6, 8, 8, 8],
  ],
  [
    [2, 1, 0, 5],
    [6, 1, 8, 5],
    [4, 4, 2, 8],
    [2, 8, 7, 8],
    [6, 6, 8, 9],
  ],
  [
    [1, 2, 8, 2],
    [2, 2, 2, 6],
    [2, 6, 0, 9],
    [2, 5, 5, 5],
    [5, 5, 5, 8],
    [5, 8, 3, 8],
    [5, 0, 6, 6],
    [6, 6, 8, 9],
    [8, 9, 9, 7],
    [8, 3, 4, 8],
  ],
  [
    [4, 0, 5, 1],
    [0, 2, 9, 2],
    [2, 3, 4, 6],
    [7, 3, 5, 6],
    [4, 6, 0, 9],
    [5, 6, 9, 9],
  ],
];
function plaque(out, level) {
  const u = 0.042,
    y = 3.203,
    v = 2.954;
  box(out, 'timber', u - 0.928, u + 0.929, y - 0.253, y + 0.255, v - 0.104, v - 0.031, aged, true);
  box(out, 'accent', u - 0.869, u + 0.863, y - 0.199, y + 0.201, v - 0.037, v, dark, true);
  if (level < 2) return;
  for (const [i, g] of strokes.entries())
    for (const [a, b, c, d] of g) {
      const x = u + (i - 1.5) * 0.361 + 0.031 * (a - 4),
        z = u + (i - 1.5) * 0.361 + 0.031 * (c - 4),
        m = y + 0.031 * (4.5 - b),
        n = y + 0.031 * (4.5 - d);
      const len = Math.hypot(z - x, n - m),
        w = (0.01 * (n - m)) / len,
        h = (0.01 * (z - x)) / len;
      face(
        out,
        'accent',
        [
          [x - w, m + h, v + 0.003],
          [z - w, n + h, v + 0.003],
          [z + w, n - h, v + 0.003],
          [x + w, m - h, v + 0.003],
        ],
        ivory,
        [0, 0, 1],
      );
    }
}
function gable(out, level) {
  const { length, depth, eaves, ridge, endLift } = roof;
  const T = (u, t, s, h = 0) => [
    u * length,
    eaves +
      (ridge - eaves) * t * (0.361 + 0.639 * t) +
      endLift * Math.pow(Math.abs(u), 5) * (1 - 0.51 * t) +
      h,
    s * depth * (1 - t),
  ];
  const range =
    level === 0
      ? [0, 0.35, 0.69, 1]
      : level === 1
        ? [0, 0.216, 0.488, 0.739, 1]
        : [0, 0.12, 0.254, 0.427, 0.612, 0.786, 0.901, 1];
  const count = level === 0 ? 0 : level === 1 ? 14 : level === 2 ? 30 : 42;
  const coarse = [
    [-1, 0],
    [-0.58, 0],
    [0, 0],
    [0.58, 0],
    [1, 0],
  ];
  const lanes = count
    ? [
        ...Array.from({ length: count }, (_, i) => [
          [-1 + (2 * i) / count, 0],
          [-1 + (2 * (i + 0.5)) / count, 0.04],
          [-1 + (2 * (i + 0.735)) / count, 0.008],
        ]).flat(),
        [1, 0],
      ]
    : coarse;
  const metric = ([x, , z]) => [x, Math.abs(z) * 1.186];
  for (const s of [-1, 1]) {
    const U = ([x, d], t) => T(x, t, s, d * (1 - 0.72 * t));
    for (const [j, t] of range.slice(0, -1).entries()) {
      const k = range[j + 1];
      for (const [i, u] of lanes.slice(0, -1).entries()) {
        const w = lanes[i + 1];
        face(
          out,
          'roof',
          [U(u, t), U(w, t), U(w, k), U(u, k)],
          slate[(Math.floor(i / 3) + j * 2) % slate.length],
          [0, 1, 0],
          metric,
        );
      }
      const a = T(s, t, -1),
        b = T(s, t, 1),
        c = T(s, k, 1);
      const pts = k < 1 ? [a, b, c, T(s, k, -1)] : [a, b, c];
      face(out, 'timber', pts, j % 2 ? aged : woodShade, [s, 0, 0]);
    }
    for (const [i, u] of lanes.slice(0, -1).entries()) {
      const w = lanes[i + 1],
        a = T(u[0], 0, s, -0.086),
        b = T(w[0], 0, s, -0.086);
      face(out, 'roof', [U(u, 0), U(w, 0), b, a], slate[Math.floor(i / 3) % slate.length], [
        0,
        0,
        s,
      ]);
      face(
        out,
        'timber',
        [a, b, [w[0] * 3.516, 3.567, s * 2.833], [u[0] * 3.516, 3.567, s * 2.833]],
        aged,
        [0, -1, 0],
      );
    }
    for (const [i, u] of coarse.slice(0, -1).entries()) {
      const w = coarse[i + 1];
      face(
        out,
        'roof',
        [
          T(u[0], 0.915, s, -0.013),
          T(w[0], 0.915, s, -0.013),
          T(w[0], 1, s, 0.109),
          T(u[0], 1, s, 0.109),
        ],
        slate[(i + 2) % slate.length],
        [0, 1, 0],
        metric,
      );
    }
    const pair = [T(s, 0, -1), T(s, 0, 1), T(s, 0, 1, -0.086), T(s, 0, -1, -0.086)];
    face(out, 'timber', pair, aged, [s, 0, 0]);
    face(
      out,
      'timber',
      [pair[3], pair[2], [s * 3.516, 3.567, 2.833], [s * 3.516, 3.567, -2.833]],
      aged,
      [s, 0, 0],
    );
    face(
      out,
      'roof',
      [T(s, 0.915, -1, -0.013), T(s, 0.915, 1, -0.013), T(s, 1, 1, 0.109)],
      slate[2],
      [s, 0, 0],
    );
    if (level === 0) continue;
    for (const [j, t] of range.slice(0, -1).entries()) {
      const k = range[j + 1];
      for (const q of [-1, 1]) {
        const a = T(s, t, q),
          b = T(s, k, q);
        face(
          out,
          'timber',
          [
            [a[0] + s * 0.008, a[1] - 0.106, a[2]],
            [b[0] + s * 0.008, b[1] - 0.106, b[2]],
            [b[0] + s * 0.008, b[1] - 0.025, b[2]],
            [a[0] + s * 0.008, a[1] - 0.026, a[2]],
          ],
          j % 2 ? aged : woodShade,
          [s, 0, 0],
        );
      }
    }
    for (let i = 0; i < count; i++) {
      const u = -1 + (2 * (i + 0.5)) / count;
      const [x, y, z] = T(u, 0, s),
        n = level === 1 ? 5 : 8,
        r = level === 1 ? 0.076 : 0.066;
      for (let j = 0; j < n; j++) {
        const a = (2 * Math.PI * j) / n,
          b = (2 * Math.PI * (j + 1)) / n;
        const P = (t, h, l, o) => [x + l * Math.cos(t), y + h + l * Math.sin(t), z + s * o];
        face(
          out,
          'accent',
          [[x, y - 0.021, z + s * 0.008], P(a, -0.021, r, 0.008), P(b, -0.021, r, 0.008)],
          ceramic[i % ceramic.length],
          [0, 0, s],
        );
        if (i % 2 === 0) {
          const d = -0.081,
            h = -0.176,
            q = 0.058;
          face(
            out,
            'timber',
            [[x, y + h, z + s * d], P(a, h, q, d), P(b, h, q, d)],
            i % 4 ? jade[2] : oliveGold,
            [0, 0, s],
          );
        }
      }
      if (level > 1) {
        const k = s * (depth - 0.098),
          v = s * 2.941,
          h = y - 0.176;
        const x0 = u * (length - 0.048),
          x1 = u * 3.561;
        const a = [x0 - 0.044, h, k],
          b = [x0 + 0.044, h, k],
          c = [x1 + 0.041, 3.508, v],
          d = [x1 - 0.041, 3.508, v];
        const cap = (p) => [p[0], p[1] + 0.072, p[2]];
        face(out, 'timber', [a, b, c, d], i % 4 ? green : woodShade, [0, -1, 0]);
        face(out, 'timber', [a, d, cap(d), cap(a)], jadeShade, [-1, 0, 0]);
        face(out, 'timber', [b, c, cap(c), cap(b)], jadeShade, [1, 0, 0]);
        face(out, 'accent', [a, b, cap(b), cap(a)], i % 4 ? oliveGold : saffron, [0, 0, s]);
      }
    }
    if (level > 0) {
      const v = s * 3.039;
      box(out, 'timber', -3.653, 3.662, 3.521, 3.629, v - 0.072, v + 0.072, green, true);
    }
  }
}
function build(out, level) {
  terrainBench(out, level);
  granitePlinth(out, level);
  shrineFrame(out, level);
  plaque(out, level);
  gable(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['yard'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['yard'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['yard'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['yard'] });
export const buildMaster = buildCloseup;
