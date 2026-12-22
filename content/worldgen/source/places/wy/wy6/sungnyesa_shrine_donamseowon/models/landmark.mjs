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
const red = rgb('a04c43'),
  warm = rgb('b36051'),
  dark = rgb('643934'),
  teal = rgb('427f70'),
  tealShadow = rgb('355b50'),
  ochre = rgb('c09b60'),
  amber = rgb('c5a25c'),
  ivory = rgb('c7b59b'),
  black = rgb('33332a');
const tile = ['49545e', '535d67', '4b5560', '5b646c', '55616c'].map(rgb);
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
    const count = [0, 12, 31, 43][level];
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
      if (level > 1) {
        for (const [j, t] of [0, 0.142, 0.283, 0.424].slice(0, -1).entries()) {
          const q = [0.142, 0.283, 0.424][j],
            w = 0.049 / half;
          face(
            out,
            'beam',
            [
              point(u - w, t, side, -0.179),
              point(u + w, t, side, -0.179),
              point(u + w, q, side, -0.179),
              point(u - w, q, side, -0.179),
            ],
            i % 5 === 0 ? tealShadow : dark,
            down,
          );
        }
      }
      const x = u * half,
        y = point(u, 0, side)[1] - 0.018,
        v = side * (depth + 0.012),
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
          j % 3 ? paleTip : tile[3],
          V(0, side),
        );
      }
    }
  }
  for (const end of [-1, 1]) {
    const x = end * (half - 0.105),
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
      [
        P(xx, shape.wall.ceiling, shape.wall.back),
        P(xx, shape.wall.ceiling, shape.wall.front),
        P(xx, ridge[1] - 0.091, 0),
      ],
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

  const { half: wallHalf, front, back, ceiling } = shape.wall;
  const baseY = ceiling + 0.009;
  const xStops = [-wallHalf - 0.08, -wallHalf * 0.56, 0, wallHalf * 0.56, wallHalf + 0.08];
  for (const side of [-1, 1]) {
    const v = side === 1 ? front : back,
      t = 1 - Math.abs(v) / depth;
    const high = (u) => point(u / (half - 0.1 * t), t, side, -0.053)[1];
    for (const [i, x] of xStops.slice(0, -1).entries()) {
      const next = xStops[i + 1];
      face(
        out,
        'beam',
        [P(x, baseY, v), P(next, baseY, v), P(next, high(next), v), P(x, high(x), v)],
        dark,
        V(0, side),
      );
    }
  }
}
const { slab, wall, posts, stairs } = shape;
const stoneC = ['8b7d65', '98896f', '867764', '938878', '9b8f76', '837766'].map(rgb);
const tread = ['bfc0b4', 'c6c5b8', 'b7b8ae', 'c1beb0'].map(rgb);
const clay = rgb('b78c6f');
const moss = rgb('a4aa8c');
const lattice = rgb('638676');
const blue = rgb('557992');
const paleTip = rgb('bdb5a1');
const granite = rgb('a99b86');
const plaster = rgb('c9bdab');

function base(out, level) {
  const { half, bottom, top, front, back } = slab;
  box(out, 'stone', -half, half, bottom, top, back, front, stoneC[1]);
  box(
    out,
    'tread',
    -half - 0.048,
    half + 0.042,
    top - 0.097,
    top,
    back - 0.033,
    front + 0.036,
    tread[3],
  );
  const bands = level === 0 ? 0 : level === 1 ? 2 : 5;
  for (const side of [-1, 0, 1]) {
    const span = side === 0 ? half * 2 : front - back;
    const count = level === 1 ? 9 : level === 2 ? 15 : 20;
    const locate = (i, y, d) =>
      side === 0 ? P(-half + i, y, front + d) : P(side * (half + d), y, back + i);
    for (let j = 0; j < bands; j++)
      for (let i = 0; i < count; i++) {
        const a = ((i + 0.043) * span) / count,
          b = ((i + 0.956) * span) / count;
        const y = bottom + 0.043 + ((top - 0.15 - bottom) * j) / bands;
        const z = bottom + ((top - 0.15 - bottom) * (j + 1)) / bands;
        const crack = 0.019 * (((i * 3 + j * 7) % 5) - 2);
        face(
          out,
          'stone',
          [
            locate(a + crack, y, 0.015),
            locate(b + crack, y + 0.013, 0.016),
            locate(b - 0.017 - crack, z - 0.012, 0.03),
            locate(a + 0.02 - crack, z - 0.016, 0.035),
          ],
          stoneC[(i * 5 + j * 3) % stoneC.length],
          side === 0 ? V(0, 1) : V(side, 0),
        );
      }
  }
  for (const stair of stairs) {
    const { u, half, outer, inner, top, bottom, count } = stair;
    for (let i = 0; i < count; i++) {
      const n = outer - ((outer - inner) * i) / count,
        m = outer - ((outer - inner) * (i + 1)) / count;
      const h = bottom + ((top - bottom) * (i + 1)) / count;
      box(
        out,
        'tread',
        u - half,
        u + half,
        bottom - 0.109,
        h,
        m - 0.003,
        n,
        tread[(i + 1) % tread.length],
      );
      if (level > 1)
        box(
          out,
          'tread',
          u - half - 0.011,
          u + half + 0.008,
          h - 0.037,
          h,
          m - 0.012,
          n + 0.024,
          tread[i % tread.length],
        );
    }
  }
}

function column(out, u, v, level, topY) {
  const y = slab.top,
    r = 0.163,
    s = 0.216;
  const n = [5, 7, 12, 16][level];
  const p = (r, y, a) => P(u + r * Math.sin(a), y, v + r * Math.cos(a));
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n,
      angle = (a + b) / 2;
    const norm = V(Math.sin(angle), Math.cos(angle));
    face(
      out,
      'tread',
      [p(s, y, a), p(s, y, b), p(r * 0.98, y + 0.128, b), p(r * 0.98, y + 0.128, a)],
      granite,
      norm,
    );
    const levels =
      level > 0
        ? [
            [y + 0.128, topY - 0.28, red],
            [topY - 0.28, topY - 0.203, tealShadow],
            [topY - 0.203, topY - 0.144, amber],
            [topY - 0.144, topY - 0.065, blue],
            [topY - 0.065, topY, teal],
          ]
        : [[y + 0.128, topY, red]];
    for (const [floor, cap, c] of levels)
      face(
        out,
        'post',
        [p(r, floor, a), p(r, floor, b), p(r * 0.99, cap, b), p(r * 0.99, cap, a)],
        c,
        norm,
      );
  }
}

function doors(out, left, right, v, level) {
  const { threshold, beam } = wall;
  const h = beam - 0.427,
    w = right - left;
  box(out, 'door', left, right, threshold, h, v - 0.08, v, moss);
  for (const f of [0, 0.5, 1]) {
    const u = left + w * f;
    box(out, 'post', u - 0.037, u + 0.037, threshold, h, v - 0.035, v + 0.032, tealShadow);
  }
  for (const y of [threshold + 0.033, threshold + 0.527, h - 0.023])
    box(out, 'beam', left, right, y - 0.032, y + 0.034, v - 0.03, v + 0.038, tealShadow);
  for (const [a, b] of [
    [left, left + w * 0.5],
    [left + w * 0.5, right],
  ]) {
    box(
      out,
      'door',
      a + 0.048,
      b - 0.05,
      threshold + 0.069,
      threshold + 0.476,
      v - 0.01,
      v + 0.014,
      lattice,
    );
    if (level === 0) continue;
    const slats = [0, 9, 15, 19][level];
    for (let j = 0; j < slats; j++) {
      const u = a + 0.083 + ((j + 0.5) * (b - a - 0.168)) / slats;
      face(
        out,
        'door',
        [
          P(u - 0.009, threshold + 0.547, v + 0.022),
          P(u + 0.009, threshold + 0.547, v + 0.022),
          P(u + 0.009, h - 0.054, v + 0.022),
          P(u - 0.009, h - 0.054, v + 0.022),
        ],
        j % 5 === 0 ? tealShadow : lattice,
        V(0, 1),
      );
    }
    for (const y of level === 1
      ? [1.68, 2.95, 3.1]
      : [1.64, 1.686, 1.742, 2.07, 2.816, 2.88, 2.97, 3.033, 3.1, 3.154])
      face(
        out,
        'beam',
        [
          P(a + 0.045, y - 0.012, v + 0.025),
          P(b - 0.046, y - 0.012, v + 0.025),
          P(b - 0.046, y + 0.012, v + 0.025),
          P(a + 0.045, y + 0.012, v + 0.025),
        ],
        tealShadow,
        V(0, 1),
      );
  }
}

function paintedBeam(out, u0, u1, y, z, level, flip) {
  const faceZ = z + flip * 0.003;
  face(
    out,
    'beam',
    [P(u0, y, faceZ), P(u1, y, faceZ), P(u1, y + 0.152, faceZ), P(u0, y + 0.152, faceZ)],
    tealShadow,
    V(0, flip),
  );
  if (level < 2) return;
  const count = Math.ceil((u1 - u0) / 0.263);
  for (let i = 0; i < count; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / count,
      r = 0.098;
    const point = (x, h) => P(u + x, y + h, faceZ + flip * 0.002);
    face(
      out,
      'beam',
      [point(-r, 0.059), point(0, 0.021), point(r, 0.063), point(0, 0.128)],
      i % 2 === 0 ? blue : teal,
      V(0, flip),
    );
    face(
      out,
      'beam',
      [point(-r * 0.56, 0.061), point(0, 0.043), point(r * 0.59, 0.065), point(0, 0.11)],
      i % 3 === 0 ? amber : clay,
      V(0, flip),
    );
  }
}

function hall(out, level) {
  const { half, front, back, threshold, ceiling, beam } = wall;
  const closureZ = 0.863;
  box(
    out,
    'tread',
    -half - 0.075,
    half + 0.073,
    slab.top,
    threshold,
    back - 0.061,
    front + 0.077,
    tread[2],
  );
  box(out, 'plaster', -half, half, threshold, beam, back, back + 0.102, plaster);
  box(out, 'door', -half, half, threshold, threshold + 0.574, back - 0.029, back + 0.006, lattice);
  box(out, 'beam', -half, half, beam, ceiling, back - 0.09, back + 0.115, red, true);
  for (const [i, u] of posts.entries()) {
    column(out, u, front, level, beam + 0.055);
    if (level > 0) column(out, u, back, level, beam + 0.034);
    box(
      out,
      'beam',
      u - 0.217,
      u + 0.218,
      beam - 0.207,
      beam - 0.051,
      front - 0.169,
      front + 0.227,
      red,
      true,
    );
    box(
      out,
      'beam',
      u - 0.303,
      u + 0.301,
      beam - 0.052,
      beam + 0.125,
      front - 0.165,
      front + 0.362,
      teal,
      true,
    );
    if (level > 0) {
      box(
        out,
        'beam',
        u - 0.383,
        u + 0.387,
        beam + 0.125,
        beam + 0.221,
        front - 0.197,
        front + 0.477,
        tealShadow,
        true,
      );
      paintedBeam(out, u - 0.32, u + 0.326, beam - 0.055, front + 0.364, level, 1);
      box(
        out,
        'beam',
        u - 0.132,
        u + 0.137,
        beam + 0.044,
        beam + 0.134,
        front + 0.469,
        front + 0.501,
        i % 2 === 0 ? ochre : warm,
      );
    }
  }
  for (const [i, u] of posts.slice(0, -1).entries()) {
    const q = posts[i + 1];
    doors(out, u + 0.171, q - 0.167, closureZ, level);
    box(
      out,
      'plaster',
      u + 0.185,
      q - 0.185,
      beam - 0.427,
      beam - 0.174,
      closureZ - 0.061,
      closureZ,
      ivory,
    );
    box(
      out,
      'beam',
      u + 0.158,
      q - 0.152,
      beam - 0.181,
      beam + 0.096,
      closureZ - 0.098,
      closureZ + 0.071,
      red,
      true,
    );
  }
  for (const s of [-1, 1]) {
    const u = s * half;
    box(out, 'plaster', u - 0.075, u + 0.072, threshold, beam, back + 0.072, front - 0.22, plaster);
    box(
      out,
      'door',
      u - 0.091,
      u + 0.093,
      threshold,
      threshold + 0.548,
      back + 0.081,
      front - 0.278,
      lattice,
    );
    for (const h of [threshold + 0.548, beam - 0.144])
      box(
        out,
        'beam',
        u - 0.101,
        u + 0.107,
        h - 0.043,
        h + 0.049,
        back - 0.024,
        front - 0.076,
        red,
      );
    box(
      out,
      'beam',
      u - 0.15,
      u + 0.155,
      beam,
      ceiling + 0.079,
      back - 0.111,
      front + 0.18,
      red,
      true,
    );
    if (level > 0)
      for (const z of [back, -1.426, 0.335, front])
        box(out, 'post', u - 0.092, u + 0.094, threshold, beam, z - 0.063, z + 0.065, red);
  }
  for (const s of [-1, 1]) {
    const z = s === 1 ? front : back;
    box(
      out,
      'beam',
      -half - 0.21,
      half + 0.218,
      beam + 0.083,
      ceiling + 0.072,
      z - 0.139,
      z + 0.144,
      tealShadow,
      true,
    );
    paintedBeam(out, -half - 0.205, half + 0.205, beam + 0.109, z + s * 0.144, level, s);
  }
  if (level > 0) {
    const y = beam - 0.281,
      v = front + 0.399;
    box(out, 'beam', -0.975, 1.013, y, y + 0.443, v - 0.037, v, black, true);
    box(out, 'beam', -0.979, 1.011, y + 0.411, y + 0.452, v - 0.032, v + 0.008, warm);
    const characters = [
      [
        [0.17, 0.91, 0.24, 0.83],
        [0.06, 0.72, 0.36, 0.73],
        [0.32, 0.73, 0.12, 0.46],
        [0.24, 0.56, 0.24, 0.13],
        [0.25, 0.57, 0.38, 0.48],
        [0.46, 0.86, 0.88, 0.87],
        [0.88, 0.9, 0.88, 0.19],
        [0.88, 0.19, 0.73, 0.17],
        [0.45, 0.68, 0.76, 0.69],
        [0.51, 0.54, 0.73, 0.54],
        [0.51, 0.54, 0.51, 0.32],
        [0.73, 0.53, 0.73, 0.32],
        [0.51, 0.33, 0.73, 0.33],
      ],
      [
        [0.14, 0.9, 0.21, 0.81],
        [0.07, 0.72, 0.34, 0.73],
        [0.32, 0.72, 0.12, 0.46],
        [0.23, 0.56, 0.24, 0.14],
        [0.23, 0.56, 0.37, 0.48],
        [0.46, 0.86, 0.92, 0.85],
        [0.46, 0.72, 0.92, 0.72],
        [0.46, 0.85, 0.46, 0.63],
        [0.91, 0.86, 0.91, 0.64],
        [0.61, 0.95, 0.61, 0.66],
        [0.75, 0.96, 0.75, 0.67],
        [0.45, 0.59, 0.93, 0.59],
        [0.53, 0.49, 0.84, 0.49],
        [0.53, 0.49, 0.53, 0.35],
        [0.84, 0.49, 0.84, 0.35],
        [0.53, 0.35, 0.84, 0.35],
        [0.6, 0.28, 0.64, 0.18],
        [0.77, 0.28, 0.72, 0.19],
        [0.45, 0.15, 0.91, 0.15],
      ],
      [
        [0.21, 0.88, 0.2, 0.72],
        [0.49, 0.94, 0.49, 0.73],
        [0.8, 0.88, 0.79, 0.72],
        [0.2, 0.72, 0.79, 0.72],
        [0.07, 0.58, 0.49, 0.69],
        [0.49, 0.68, 0.92, 0.59],
        [0.14, 0.57, 0.14, 0.4],
        [0.83, 0.6, 0.88, 0.49],
        [0.28, 0.52, 0.72, 0.51],
        [0.19, 0.41, 0.83, 0.42],
        [0.5, 0.41, 0.5, 0.17],
        [0.43, 0.17, 0.5, 0.17],
        [0.36, 0.32, 0.24, 0.18],
        [0.63, 0.32, 0.76, 0.2],
      ],
    ];
    for (const [i, strokes] of characters.entries()) {
      const u = -0.838 + i * 0.565;
      for (const [a, b, c, d] of strokes) {
        const p = (x, h) => P(u + x * 0.439, y + 0.048 + h * 0.326, v + 0.006);
        const q = Math.hypot((c - a) * 0.439, (d - b) * 0.326);
        const x = (((-(d - b) * 0.326) / q) * 0.015) / 0.439,
          z = ((((c - a) * 0.439) / q) * 0.013) / 0.326;
        face(
          out,
          'beam',
          [p(a - x, b - z), p(c - x, d - z), p(c + x, d + z), p(a + x, b + z)],
          paleTip,
          V(0, 1),
        );
      }
    }
  }
  const y = ceiling + 0.069;
  box(
    out,
    'beam',
    -half - 0.143,
    half + 0.151,
    y - 0.09,
    y + 0.061,
    back - 0.158,
    front + 0.157,
    tealShadow,
    true,
  );
}

function build(out, level) {
  base(out, level);
  hall(out, level);
  canopy(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
