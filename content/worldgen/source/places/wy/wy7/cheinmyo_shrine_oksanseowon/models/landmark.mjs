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
  door: { slot: 'wall', graph: 'wood_vertical', roughness: 0.97 },
  beam: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.99 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.98 },
};
const { axis, front, shape } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const V = (u, v) => P(u, 0, v);
const F = { P };
const red = rgb('964039'),
  warm = rgb('ac574b'),
  dark = rgb('643934'),
  shaded = rgb('49352d'),
  teal = rgb('468675'),
  jade = rgb('398c80'),
  tealShadow = rgb('355b50'),
  ochre = rgb('c09b60'),
  amber = rgb('c5a25c'),
  ivory = rgb('c7b59b'),
  gold = rgb('d7bb75'),
  black = rgb('33332a');
const stone = ['aa9b81', 'bcae93', '93846a', 'a29579', '887a65', 'b1a186'].map(rgb);
const tile = ['536272', '626d7b', '5b6876', '6b7581', '697380'].map(rgb);
const box = (out, slot, u0, u1, y0, y1, v0, v1, color, bottom = false) =>
  fbox(out, slot, F, u0, u1, y0, y1, v0, v1, color, { bottom });
function face(out, slot, points, color, normal) {
  const [a, b, c, d] = points,
    x = b.map((v, i) => v - a[i]),
    y = c.map((v, i) => v - a[i]);
  const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const reverse = n.reduce((s, v, i) => s + v * normal[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), color);
}
function terrace(out, level) {
  const { stage, stairs, backSeats } = shape;
  box(
    out,
    'stone',
    -stage.half,
    stage.half,
    stage.min,
    stage.top,
    stage.back,
    stage.front,
    stone[0],
  );
  box(
    out,
    'tread',
    -stage.half - 0.028,
    stage.half + 0.025,
    stage.top - 0.147,
    stage.top,
    stage.back - 0.01,
    stage.front + 0.044,
    stone[1],
  );
  const m = [0, 9, 16, 20][level];
  for (let i = 0; i < m; i++) {
    const a = -stage.half + (2 * stage.half * i) / m,
      b = -stage.half + (2 * stage.half * (i + 1)) / m;
    for (let j = 0; j < 3; j++) {
      const y = stage.min + ((stage.top - 0.15 - stage.min) * j) / 3,
        z = stage.min + ((stage.top - 0.15 - stage.min) * (j + 1)) / 3;
      const shift = 0.035 * (((i * 13 + j * 7) % 5) - 2);
      face(
        out,
        'stone',
        [
          P(a + 0.035, y + 0.012, stage.front + 0.018),
          P(b - 0.044, y + 0.032, stage.front + 0.015),
          P(b - 0.039 + shift, z - 0.027, stage.front + 0.037),
          P(a + 0.051 + shift, z - 0.009, stage.front + 0.037),
        ],
        stone[(i * 7 + 2 * j) % stone.length],
        V(0, 1),
      );
    }
    if (level > 1)
      box(
        out,
        'tread',
        a + 0.007,
        b - 0.014,
        stage.top - 0.011,
        stage.top + 0.003,
        stage.front - 0.391,
        stage.front + 0.042,
        stone[(i + 3) % stone.length],
      );
  }
  for (const { u, half, inner, outer, top, bottom, count } of stairs) {
    const n = level === 0 ? Math.min(3, count) : count;
    for (let i = 0; i < n; i++) {
      const a = outer - ((outer - inner) * (i + 1)) / n,
        b = outer - ((outer - inner) * i) / n;
      const y = bottom + ((top - bottom) * (i + 1)) / n,
        side = 0.012 * ((i % 3) - 1);
      box(
        out,
        'tread',
        u - half + side,
        u + half + side,
        bottom - 0.143,
        y,
        a - 0.019,
        b,
        stone[(i + 2) % stone.length],
      );
      if (level > 1) {
        const notch = u + 0.12 * ((i % 4) - 1.5);
        box(
          out,
          'tread',
          u - half + side + 0.018,
          notch - 0.012,
          y - 0.038,
          y + 0.006,
          a + 0.01,
          b - 0.014,
          stone[(i + 1) % stone.length],
        );
        box(
          out,
          'tread',
          notch + 0.016,
          u + half + side - 0.019,
          y - 0.041,
          y + 0.008,
          a + 0.011,
          b - 0.013,
          stone[(i + 4) % stone.length],
        );
      }
    }
  }
  const back = shape.wall.back - 0.111;
  for (const [i, { u, y }] of backSeats.slice(0, -1).entries()) {
    const b = backSeats[i + 1];
    face(
      out,
      'stone',
      [
        P(u, stage.top - 0.06, back),
        P(b.u, stage.top - 0.06, back),
        P(b.u, b.y, back),
        P(u, y, back),
      ],
      stone[i % stone.length],
      V(0, -1),
    );
    face(
      out,
      'tread',
      [P(u, y, back), P(b.u, b.y, back), P(b.u, b.y, back + 0.131), P(u, y, back + 0.131)],
      stone[(i + 2) % stone.length],
      [0, 1, 0],
    );
  }
}
function canopy(out, level) {
  const { half, depth, eaves, ridge, endRise } = shape.roof;
  const us =
    level === 0 ? [-1, -0.55, 0.55, 1] : [-1, -0.869, -0.635, -0.309, 0, 0.309, 0.635, 0.869, 1];
  const ts = level === 0 ? [0, 0.487, 1] : [0, 0.203, 0.411, 0.631, 0.833, 1];
  const up = [0, 1, 0],
    down = [0, -1, 0];
  const lift = (u, t) => endRise * Math.pow(Math.abs(u), 4) * (1 - 0.41 * t);
  const point = (u, t, s, dy = 0) =>
    P(
      u * (half - 0.1 * t),
      eaves + (ridge - eaves) * t * (0.49 + 0.51 * t) + lift(u, t) + dy,
      s * depth * (1 - t),
    );
  for (const side of [-1, 1]) {
    for (const [i, u] of us.slice(0, -1).entries()) {
      const w = us[i + 1];
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const q = ts[j + 1];
        face(
          out,
          'tile',
          [point(u, t, side), point(w, t, side), point(w, q, side), point(u, q, side)],
          tile[(i + j * 2) % tile.length],
          up,
        );
        face(
          out,
          'beam',
          [
            point(u, t, side, -0.098),
            point(w, t, side, -0.098),
            point(w, q, side, -0.098),
            point(u, q, side, -0.098),
          ],
          dark,
          down,
        );
      }
      face(
        out,
        'tile',
        [
          point(u, 0, side),
          point(w, 0, side),
          point(w, 0, side, -0.112),
          point(u, 0, side, -0.112),
        ],
        tile[1],
        V(0, side),
      );
      face(
        out,
        'beam',
        [
          point(u, 0.019, side, -0.095),
          point(w, 0.019, side, -0.095),
          point(w, 0.019, side, -0.177),
          point(u, 0.019, side, -0.177),
        ],
        red,
        V(0, side),
      );
    }
    const count = [0, 19, 30, 38][level];
    for (let i = 0; i < count; i++) {
      const u = -0.967 + (1.934 * (i + 0.5)) / count,
        r = 0.435 / count,
        cap = 0.06 + (i % 4) * 0.003;
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const q = ts[j + 1];
        for (const [a, h, b, k] of [
          [u - r, 0.007, u, cap],
          [u, cap, u + r, 0.007],
        ])
          face(
            out,
            'tile',
            [
              point(a, t, side, h),
              point(b, t, side, k),
              point(b, q, side, k),
              point(a, q, side, h),
            ],
            tile[(i + j) % tile.length],
            up,
          );
      }
      const x = u * half,
        y = point(u, 0, side)[1] - 0.018,
        v = side * (depth - 0.004),
        n = level === 1 ? 4 : 8,
        rx = 0.106 + (i % 3) * 0.005;
      for (let j = 0; j < n; j++) {
        const a = (j * Math.PI * 2) / n,
          b = ((j + 1) * Math.PI * 2) / n;
        face(
          out,
          'tile',
          [
            P(x, y, v),
            P(x + rx * Math.cos(a), y + 0.069 * Math.sin(a), v),
            P(x + rx * Math.cos(b), y + 0.069 * Math.sin(b), v),
          ],
          j % 3 ? tile[3] : tile[2],
          V(0, side),
        );
      }
    }
  }
  for (const end of [-1, 1]) {
    const x = end * (half - 0.022),
      near = point(end, 0, -1),
      far = point(end, 0, 1),
      ridge = point(end, 1, 1);
    face(
      out,
      'door',
      [
        P(x, near[1] - 0.127, -depth),
        P(x, far[1] - 0.127, depth),
        P(end * (half - 0.112), ridge[1] - 0.068, 0),
      ],
      dark,
      V(end, 0),
    );
    const xx = end * (shape.wall.half + 0.032);
    face(
      out,
      'door',
      [P(xx, eaves - 0.21, -2.078), P(xx, eaves - 0.21, 1.518), P(xx, ridge[1] - 0.318, 0)],
      red,
      V(end, 0),
    );
    for (const side of [-1, 1])
      for (const [j, t] of ts.slice(0, -1).entries()) {
        const q = ts[j + 1];
        face(
          out,
          'tile',
          [
            point(end, t, side, 0.025),
            point(end, q, side, 0.025),
            point(end, q, side, -0.102),
            point(end, t, side, -0.102),
          ],
          tile[(j + 1) % tile.length],
          V(end, 0),
        );
      }
  }
  for (const [i, u] of us.slice(0, -1).entries()) {
    const w = us[i + 1],
      x = half - 0.1,
      h = (n) => ridge + lift(n, 1);
    face(
      out,
      'tile',
      [
        P(u * x, h(u) + 0.142, -0.105),
        P(w * x, h(w) + 0.142, -0.105),
        P(w * x, h(w) + 0.142, 0.105),
        P(u * x, h(u) + 0.142, 0.105),
      ],
      tile[2],
      up,
    );
    for (const side of [-1, 1])
      face(
        out,
        'tile',
        [
          P(u * x, h(u) - 0.069, side * 0.121),
          P(w * x, h(w) - 0.069, side * 0.121),
          P(w * x, h(w) + 0.142, side * 0.105),
          P(u * x, h(u) + 0.142, side * 0.105),
        ],
        tile[0],
        V(0, side),
      );
  }
}
function column(out, u, v, bottom, top, level) {
  const n = [5, 8, 12, 14][level],
    r = 0.162;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n;
    const p = (y, rad, t) => P(u + rad * Math.cos(t), y, v + rad * Math.sin(t));
    face(
      out,
      'post',
      [p(bottom, r, a), p(bottom, r, b), p(top, r * 0.905, b), p(top, r * 0.905, a)],
      i % 4 ? red : warm,
      V(Math.cos((a + b) / 2), Math.sin((a + b) / 2)),
    );
  }
}
function closure(out, u, level) {
  const d = shape.wall.front + 0.055,
    low = 0.346,
    high = 2.572,
    half = 0.81;
  box(
    out,
    'beam',
    u - half - 0.087,
    u + half + 0.086,
    low - 0.045,
    high + 0.083,
    d - 0.029,
    d + 0.057,
    red,
  );
  for (const s of [-1, 1]) {
    const left = u + (s < 0 ? -half : 0.016),
      right = u + (s > 0 ? half : -0.016);
    box(out, 'door', left, right, low, high, d + 0.056, d + 0.072, jade);
    for (const [lo, hi] of [
      [0.482, 1.187],
      [1.324, 2.401],
    ])
      box(out, 'door', left + 0.066, right - 0.058, lo, hi, d + 0.072, d + 0.092, teal);
    if (level > 0) {
      for (const a of [left + 0.034, right - 0.034])
        box(out, 'post', a - 0.016, a + 0.017, low, high, d + 0.086, d + 0.106, jade);
      for (const y of [0.419, 1.249, 2.508])
        box(out, 'beam', left, right, y - 0.027, y + 0.027, d + 0.086, d + 0.102, tealShadow);
    }
    if (level > 1)
      box(
        out,
        'beam',
        u + s * 0.058 - 0.022,
        u + s * 0.058 + 0.024,
        1.389,
        1.467,
        d + 0.104,
        d + 0.147,
        gold,
      );
  }
  if (level === 0) return;
  for (const s of [-1, 1]) {
    const a = u + s * (half + 0.18);
    box(out, 'beam', a - 0.087, a + 0.088, 0.491, 2.501, d - 0.035, d + 0.012, dark);
    box(
      out,
      'door',
      a - 0.071,
      a + 0.073,
      0.537,
      2.436,
      d + 0.011,
      d + 0.023,
      s > 0 ? tealShadow : jade,
    );
  }
}
function plaque(out, level) {
  const d = shape.wall.front + 0.431,
    y = 2.68,
    h = 0.299,
    L = 0.616;
  box(out, 'beam', -L, L, y, y + h, d - 0.048, d + 0.033, dark);
  box(out, 'door', -L + 0.034, L - 0.034, y + 0.028, y + h - 0.028, d + 0.034, d + 0.043, black);
  if (level < 2) return;
  // Classical plaque order from the viewer's left: 廟 仁 體.
  const glyphs = [
    [
      [
        [0.53, 0.91],
        [0.58, 0.807],
      ],
      [
        [0.202, 0.739],
        [0.813, 0.748],
      ],
      [
        [0.249, 0.73],
        [0.205, 0.348],
        [0.159, 0.183],
      ],
      [
        [0.434, 0.7],
        [0.435, 0.546],
        [0.344, 0.483],
      ],
      [
        [0.34, 0.607],
        [0.565, 0.605],
      ],
      [
        [0.33, 0.486],
        [0.533, 0.493],
        [0.523, 0.358],
        [0.327, 0.356],
        [0.33, 0.486],
      ],
      [
        [0.429, 0.364],
        [0.431, 0.181],
      ],
      [
        [0.306, 0.265],
        [0.566, 0.263],
      ],
      [
        [0.654, 0.505],
        [0.806, 0.503],
        [0.797, 0.203],
        [0.729, 0.214],
      ],
      [
        [0.671, 0.42],
        [0.797, 0.422],
      ],
      [
        [0.664, 0.337],
        [0.796, 0.336],
      ],
    ],
    [
      [
        [0.38, 0.864],
        [0.29, 0.648],
        [0.151, 0.505],
      ],
      [
        [0.27, 0.624],
        [0.264, 0.204],
      ],
      [
        [0.484, 0.658],
        [0.78, 0.662],
      ],
      [
        [0.435, 0.317],
        [0.843, 0.323],
      ],
    ],
    [
      [
        [0.16, 0.551],
        [0.2, 0.782],
        [0.388, 0.782],
        [0.414, 0.548],
      ],
      [
        [0.245, 0.786],
        [0.239, 0.653],
        [0.352, 0.652],
        [0.352, 0.555],
      ],
      [
        [0.136, 0.537],
        [0.423, 0.532],
      ],
      [
        [0.19, 0.471],
        [0.372, 0.475],
        [0.37, 0.207],
        [0.3, 0.182],
      ],
      [
        [0.211, 0.399],
        [0.366, 0.401],
      ],
      [
        [0.208, 0.312],
        [0.36, 0.315],
      ],
      [
        [0.552, 0.813],
        [0.552, 0.663],
      ],
      [
        [0.689, 0.833],
        [0.679, 0.663],
      ],
      [
        [0.494, 0.651],
        [0.808, 0.647],
      ],
      [
        [0.51, 0.545],
        [0.785, 0.55],
        [0.782, 0.417],
        [0.512, 0.418],
        [0.51, 0.545],
      ],
      [
        [0.545, 0.358],
        [0.594, 0.258],
      ],
      [
        [0.75, 0.371],
        [0.695, 0.256],
      ],
      [
        [0.49, 0.218],
        [0.839, 0.217],
      ],
    ],
  ];
  for (const [i, glyph] of glyphs.entries())
    for (const stroke of glyph)
      for (let j = 1; j < stroke.length; j++) {
        const [a, b] = stroke[j - 1],
          [c, e] = stroke[j];
        const x = -0.57 + (i + a) * 0.382,
          w = -0.57 + (i + c) * 0.382,
          z = y + 0.022 + b * 0.255,
          k = y + 0.022 + e * 0.255,
          n = Math.hypot(w - x, k - z);
        const dx = ((z - k) * 0.0069) / n,
          dy = ((w - x) * 0.0069) / n;
        face(
          out,
          'beam',
          [
            P(x - dx, z - dy, d + 0.046),
            P(w - dx, k - dy, d + 0.046),
            P(w + dx, k + dy, d + 0.046),
            P(x + dx, z + dy, d + 0.046),
          ],
          gold,
          V(0, 1),
        );
      }
}
function hall(out, level) {
  const { wall, posts } = shape,
    { half, back, front: edge, base, ceiling } = wall;
  box(out, 'plaster', -half, half, base, ceiling, back, edge, ochre);
  box(
    out,
    'tread',
    -half - 0.035,
    half + 0.034,
    shape.stage.top,
    base,
    back - 0.02,
    edge + 0.077,
    ivory,
  );
  for (const [i, u] of posts.entries()) {
    box(
      out,
      'tread',
      u - 0.236,
      u + 0.236,
      base - 0.034,
      base + 0.052,
      edge - 0.078,
      edge + 0.309,
      stone[(i + 2) % stone.length],
    );
    column(out, u, edge + 0.108, base + 0.052, 2.935, level);
    column(out, u, back - 0.019, base - 0.006, 3.084, level);
  }
  for (const side of [-1, 1]) {
    const [a, b] = side > 0 ? [half + 0.005, half + 0.026] : [-half - 0.026, -half - 0.005];
    box(out, 'door', a, b, 0.427, 1.419, back + 0.04, edge - 0.025, teal);
    for (const v of [back + 0.049, -0.346, edge - 0.039])
      box(out, 'post', a - 0.043, b + 0.041, base, 3.127, v - 0.093, v + 0.092, red);
    for (const y of [0.423, 1.48, 2.463, 3.079])
      box(
        out,
        'beam',
        a - 0.046,
        b + 0.046,
        y - 0.064,
        y + 0.061,
        back - 0.026,
        edge + 0.061,
        dark,
      );
  }
  for (const [i, a] of posts.slice(0, -1).entries()) {
    const b = posts[i + 1],
      u = (a + b) / 2;
    box(
      out,
      'door',
      a + 0.082,
      b - 0.079,
      0.445,
      2.548,
      back - 0.038,
      back - 0.006,
      i % 2 ? tealShadow : teal,
    );
    closure(out, u, level);
    box(out, 'beam', u - 0.918, u + 0.918, 2.623, 2.778, edge - 0.038, edge + 0.174, dark);
    if (i !== 1)
      box(out, 'beam', u - 0.756, u + 0.756, 2.651, 2.74, edge + 0.168, edge + 0.193, amber);
  }
  for (const side of [-1, 1]) {
    const v = side > 0 ? edge : back;
    box(out, 'beam', -half - 0.101, half + 0.101, 2.747, 2.957, v - 0.135, v + 0.154, red);
    box(out, 'beam', -half - 0.191, half + 0.193, 2.929, 3.192, v - 0.221, v + 0.221, teal);
    const n = [0, 17, 26, 37][level];
    for (let i = 0; i < n; i++) {
      const u = -4.218 + (8.436 * (i + 0.5)) / n,
        y = 3.125 + 0.182 * Math.pow(Math.abs(u / 4.3), 4),
        r = 0.045;
      const [a, b] = side > 0 ? [v - 0.244, 2.695] : [-2.695, v + 0.232];
      box(out, 'beam', u - r, u + r, y - 0.042, y + 0.063, a, b, i % 3 ? red : dark);
      if (level > 1)
        for (let j = 0; j < 6; j++) {
          const t = (j * Math.PI) / 3,
            q = ((j + 1) * Math.PI) / 3,
            z = side * 2.699;
          face(
            out,
            'beam',
            [
              P(u, y, z),
              P(u + r * Math.cos(t), y + r * Math.sin(t), z),
              P(u + r * Math.cos(q), y + r * Math.sin(q), z),
            ],
            j % 2 ? gold : teal,
            V(0, side),
          );
        }
    }
  }
  for (const u of posts) {
    box(out, 'beam', u - 0.23, u + 0.23, 2.847, 2.976, edge + 0.058, edge + 0.567, dark);
    box(out, 'beam', u - 0.318, u + 0.319, 2.972, 3.12, edge + 0.036, edge + 0.708, teal);
    if (level > 0) {
      box(out, 'beam', u - 0.369, u + 0.368, 3.11, 3.178, edge + 0.046, edge + 0.837, warm);
      box(out, 'beam', u - 0.152, u + 0.153, 2.925, 3.084, edge + 0.708, edge + 0.749, ochre);
      for (const s of [-1, 1])
        box(
          out,
          'beam',
          u + s * 0.22 - 0.058,
          u + s * 0.22 + 0.058,
          3.021,
          3.111,
          edge + 0.713,
          edge + 0.743,
          amber,
        );
    }
  }
  plaque(out, level);
}
function build(out, level) {
  terrace(out, level);
  hall(out, level);
  canopy(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
