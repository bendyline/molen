import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  upright: { slot: 'trim', graph: 'wood_vertical', roughness: 0.94 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  drywall: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tip: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  soil: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
};
const {
  axis,
  front,
  shape: { slab, columns, roofs, wallJoins, gradePatch },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const palette = (s) => s.split(' ').map(rgb);
const roofsColor = palette('535e69 566473 616d78 485866 53616d');
const stone = palette('928673 777984 949283 9b8d75 7d7470 929d98');
const earth = palette('b29f81 b5a182 b4a087 b6a587');
const red = rgb('a05344'),
  redLight = rgb('a86350'),
  deepRed = rgb('784438'),
  coal = rgb('3a3830');
const board = rgb('967254'),
  linen = rgb('dfdcd1'),
  cream = rgb('c8bda2'),
  stroke = rgb('5e6259');
const jade = rgb('476b61'),
  jadeDark = rgb('3c5a50'),
  blue = rgb('527b92');
const ochre = rgb('bb955e'),
  dullOrange = rgb('ba7555'),
  bright = rgb('cabb9c'),
  tileTip = rgb('a8a9a3');
const box = (o, s, a, b, y, h, v, w, c, bottom = false) =>
  fbox(o, s, { P }, a, b, y, h, v, w, c, { bottom });
function face(out, slot, points, tint, n) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const normal = P(...n);
  const x = b.map((n, i) => n - a[i]),
    y = c.map((n, i) => n - a[i]);
  const v = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const reverse = v.reduce((s, t, i) => s + t * normal[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), tint);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), tint);
}
function foundation(out, level) {
  const { us, vs, gradeSamples } = gradePatch;
  const a =
    level === 0 ? [0, 3, 7, 11, 14] : level === 1 ? [0, 2, 4, 7, 10, 12, 14] : us.map((_, i) => i);
  const b =
    level === 0
      ? [0, 1, 3, 9, 11, 12]
      : level === 1
        ? [0, 1, 3, 6, 9, 11, 12]
        : vs.map((_, i) => i);
  const vertex = (i, j) => [us[a[i]], gradeSamples[b[j]][a[i]], vs[b[j]]];
  for (let j = 1; j < b.length; j++)
    for (let i = 1; i < a.length; i++) {
      const [p, q, r, t] = [vertex(i - 1, j - 1), vertex(i, j - 1), vertex(i, j), vertex(i - 1, j)];
      const c = earth[(i + j * 3) % earth.length];
      face(out, 'soil', [p, q, r], c, [0, 1, 0]);
      face(out, 'soil', [p, r, t], c, [0, 1, 0]);
    }
  const { half, back, front, bottom, top } = slab;
  box(out, 'drywall', -half, half, bottom, top - 0.041, back, front, stone[2]);
  box(
    out,
    'stone',
    -half - 0.015,
    half + 0.015,
    top - 0.049,
    top,
    back - 0.02,
    front + 0.025,
    cream,
  );
  for (const side of [-1, 1]) {
    const d = side > 0 ? front : back;
    const [v, w] = side > 0 ? [d - 0.003, d + 0.422] : [d - 0.366, d + 0.003];
    box(out, 'stone', -1.071, 1.061, -0.251, 0.103, v, w, stone[3]);
    if (level > 0) {
      const count = level === 1 ? 12 : 19;
      for (let i = 0; i < count; i++) {
        const u = -half + ((i + 0.069) * 2 * half) / count,
          x = -half + ((i + 0.94) * 2 * half) / count;
        const z = d + side * 0.013;
        const y = -0.061 - (i % 3) * 0.021;
        face(
          out,
          'stone',
          [
            [u, y, z],
            [x - 0.02, y + 0.014, z],
            [x, top - 0.062, z + side * 0.012],
            [u + 0.019, top - 0.052, z + side * 0.013],
          ],
          stone[(i * 7 + (side > 0 ? 1 : 4)) % stone.length],
          [0, 0, side],
        );
      }
    }
  }
  for (const { side, u, v } of wallJoins) {
    const s = side * columns.outer,
      a = Math.min(s, u),
      b = Math.max(s, u),
      topY = side < 0 ? 1.247 : 1.376;
    box(out, 'drywall', a, b, -0.487, topY, v - 0.216, v + 0.219, stone[2]);
    box(out, 'tile', a, b, topY - 0.015, topY + 0.083, v - 0.246, v + 0.247, roofsColor[2]);
  }
}
function post(out, u, v, high, level) {
  const bottom = slab.top,
    foot = 0.166,
    half = 0.127;
  box(
    out,
    'stone',
    u - 0.192,
    u + 0.194,
    bottom - 0.003,
    bottom + 0.112,
    v - 0.168,
    v + 0.166,
    stone[0],
  );
  const n = [4, 5, 8, 10][level];
  const p = (h, r, a) => [u + r * Math.sin(a), h, v + r * Math.cos(a)];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n,
      m = (a + b) / 2;
    const normal = [Math.sin(m), 0, Math.cos(m)];
    const end = high - (level === 0 ? 0 : 0.215);
    face(
      out,
      'upright',
      [p(bottom + 0.109, foot, a), p(bottom + 0.109, foot, b), p(end, half, b), p(end, half, a)],
      i % 3 === 0 ? redLight : red,
      normal,
    );
    if (level > 0)
      for (const [dy, h, tint] of [
        [-0.215, -0.145, blue],
        [-0.145, -0.081, dullOrange],
        [-0.081, 0, jade],
      ])
        face(
          out,
          'upright',
          [
            p(high + dy, half, a),
            p(high + dy, half, b),
            p(high + h, half, b),
            p(high + h, half, a),
          ],
          tint,
          normal,
        );
  }
}
function framing(out, level) {
  const { outer, inner, front, back, top, threshold } = columns;
  for (const z of [front, back])
    for (const u of [-outer, -inner, inner, outer])
      post(out, u, z, top + (Math.abs(u) === inner ? 0.21 : 0), level);
  for (const s of [-1, 1]) {
    const a = s < 0 ? -outer - 0.012 : inner + 0.103,
      b = s < 0 ? -inner - 0.103 : outer + 0.012;
    for (const z of [front, back]) {
      const d = z > 0 ? 1 : -1;
      box(out, 'lime', a, b, threshold, top, z - 0.108, z + 0.103, linen);
      const k = z + d * 0.104;
      for (const [y, h, c] of [
        [0.339, 0.549, cream],
        [0.556, 0.688, red],
        [1.726, 1.852, red],
        [2.349, 2.508, red],
        [2.865, 2.993, red],
      ])
        box(out, 'timber', a, b, y, h, z - 0.116, z + 0.115, c);
      if (level > 0)
        for (const [y, h, lineColor] of [
          [0.723, 1.681, stroke],
          [1.894, 2.311, stroke],
          [2.536, 2.825, jadeDark],
        ]) {
          const w = 0.027,
            l = a + 0.081,
            r = b - 0.079,
            m = k + d * 0.016;
          face(
            out,
            'lime',
            [
              [l, y, m],
              [r, y, m],
              [r, y + w, m],
              [l, y + w, m],
            ],
            lineColor,
            [0, 0, d],
          );
          face(
            out,
            'lime',
            [
              [l, h - w, m],
              [r, h - w, m],
              [r, h, m],
              [l, h, m],
            ],
            lineColor,
            [0, 0, d],
          );
          face(
            out,
            'lime',
            [
              [l, y + w, m],
              [l + w, y + w, m],
              [l + w, h - w, m],
              [l, h - w, m],
            ],
            lineColor,
            [0, 0, d],
          );
          face(
            out,
            'lime',
            [
              [r - w, y + w, m],
              [r, y + w, m],
              [r, h - w, m],
              [r - w, h - w, m],
            ],
            lineColor,
            [0, 0, d],
          );
        }
    }
    const u = s * outer;
    box(out, 'lime', u - 0.083, u + 0.082, threshold, top, back + 0.044, front - 0.047, linen);
    for (const h of [0.425, 1.12, 1.879, 2.691])
      box(out, 'timber', u - 0.091, u + 0.09, h, h + 0.098, back + 0.022, front - 0.022, red);
    const jamb = s * inner;
    box(
      out,
      'timber',
      jamb - 0.102,
      jamb + 0.102,
      threshold,
      top + 0.088,
      back + 0.043,
      front - 0.042,
      deepRed,
    );
    box(
      out,
      'timber',
      a - 0.119,
      b + 0.116,
      top - 0.067,
      top + 0.269,
      back - 0.117,
      front + 0.119,
      jadeDark,
      true,
    );
    leaf(out, level, s);
  }
  for (const z of [front, back]) {
    box(
      out,
      'timber',
      -inner - 0.223,
      inner + 0.219,
      2.939,
      3.245,
      z - 0.143,
      z + 0.152,
      deepRed,
      true,
    );
    box(
      out,
      'timber',
      -inner - 0.274,
      inner + 0.277,
      3.242,
      3.489,
      z - 0.202,
      z + 0.204,
      jadeDark,
      true,
    );
  }
  const g = roofs.head;
  box(
    out,
    'timber',
    g.a + 0.273,
    g.b - 0.268,
    3.452,
    3.867,
    back + 0.22,
    front - 0.115,
    deepRed,
    true,
  );
  const low = 3.792,
    a = g.a + 0.271,
    b = g.b - 0.266,
    near = back + 0.222,
    far = front - 0.118;
  const topY = (u, v) => {
    const t = 1 - v / (v > 0 ? g.front : g.back);
    const x = (2 * u - g.a - g.b) / (g.b - g.a);
    return (
      g.eaves +
      (g.ridge - g.eaves) * t * (0.56 + 0.44 * t) +
      g.endLift * Math.pow(Math.abs(x), 4) * (1 - 0.47 * t) -
      0.058
    );
  };
  for (const [z, s] of [
    [near, -1],
    [far, 1],
  ])
    face(
      out,
      'timber',
      [
        [a, low, z],
        [b, low, z],
        [b, topY(b, z), z],
        [a, topY(a, z), z],
      ],
      deepRed,
      [0, 0, s],
    );
  for (const [u, s] of [
    [a, -1],
    [b, 1],
  ])
    for (const [v, w] of [
      [near, -0.562],
      [-0.562, 0],
      [0, 0.581],
      [0.581, far],
    ])
      face(
        out,
        'timber',
        [
          [u, low, v],
          [u, low, w],
          [u, topY(u, w), w],
          [u, topY(u, v), v],
        ],
        deepRed,
        [s, 0, 0],
      );
  if (level > 0) {
    const z = front + 0.219,
      y = 3.344;
    box(out, 'timber', -0.938, 0.92, y, y + 0.388, z - 0.027, z + 0.014, coal, true);
    const chars = [
      [
        [0.16, 0.9, 0.16, 0.12],
        [0.16, 0.89, 0.45, 0.89],
        [0.45, 0.88, 0.45, 0.58],
        [0.45, 0.57, 0.16, 0.58],
        [0.18, 0.74, 0.44, 0.74],
        [0.56, 0.89, 0.84, 0.89],
        [0.84, 0.89, 0.84, 0.13],
        [0.57, 0.88, 0.56, 0.58],
        [0.56, 0.57, 0.82, 0.57],
        [0.57, 0.73, 0.83, 0.73],
      ],
      [
        [0.09, 0.8, 0.23, 0.69],
        [0.09, 0.54, 0.23, 0.54],
        [0.23, 0.54, 0.23, 0.31],
        [0.23, 0.3, 0.13, 0.17],
        [0.13, 0.17, 0.32, 0.23],
        [0.29, 0.24, 0.88, 0.13],
        [0.39, 0.88, 0.89, 0.88],
        [0.42, 0.71, 0.84, 0.71],
        [0.43, 0.56, 0.84, 0.56],
        [0.44, 0.56, 0.44, 0.42],
        [0.84, 0.56, 0.84, 0.42],
        [0.44, 0.42, 0.84, 0.42],
        [0.52, 0.33, 0.56, 0.23],
        [0.71, 0.32, 0.67, 0.22],
      ],
      [
        [0.44, 0.9, 0.58, 0.73],
        [0.57, 0.73, 0.66, 0.53],
        [0.66, 0.53, 0.89, 0.23],
        [0.56, 0.71, 0.39, 0.51],
        [0.39, 0.51, 0.13, 0.24],
      ],
    ];
    for (const [i, c] of chars.entries())
      for (const [a, b, cx, d] of c) {
        const width = 0.407,
          height = 0.28;
        const point = (x, h) => [-0.817 + i * 0.573 + x * width, y + 0.047 + h * height, z + 0.018];
        const length = Math.hypot((cx - a) * width, (d - b) * height);
        const x = (((-(d - b) * height) / length) * 0.014) / width,
          h = ((((cx - a) * width) / length) * 0.014) / height;
        face(
          out,
          'timber',
          [point(a - x, b - h), point(cx - x, d - h), point(cx + x, d + h), point(a + x, b + h)],
          bright,
          [0, 0, 1],
        );
      }
  }
}
function leaf(out, level, s) {
  const y = columns.threshold + 0.028,
    t = 2.831;
  const p = (f, h, d = 0) => [s * (1.078 - 0.127 * f - d), h, 1.02 - 2.06 * f];
  for (const q of [-1, 1])
    face(
      out,
      'upright',
      [p(0, y, q * 0.028), p(1, y, q * 0.028), p(1, t, q * 0.028), p(0, t, q * 0.028)],
      q > 0 ? deepRed : board,
      [-s * q, 0, 0],
    );
  for (const f of [0, 1])
    face(out, 'upright', [p(f, y, -0.028), p(f, y, 0.028), p(f, t, 0.028), p(f, t, -0.028)], red, [
      0,
      0,
      f === 0 ? 1 : -1,
    ]);
  if (level === 0) return;
  const steps = level === 1 ? 10 : 20;
  for (let i = 0; i < steps; i++) {
    const a = (i * Math.PI * 2) / steps,
      b = ((i + 1) * Math.PI * 2) / steps;
    const edge = (k) => p(0.53 + 0.252 * Math.cos(k), 1.368 + 0.52 * Math.sin(k), 0.033);
    face(
      out,
      'upright',
      [p(0.53, 1.368, 0.034), edge(a), edge(b)],
      i < steps / 2 ? dullOrange : blue,
      [-s, 0, 0],
    );
  }
  for (const h of [0.654, 2.271])
    face(
      out,
      'timber',
      [p(0.06, h, 0.036), p(0.94, h, 0.036), p(0.94, h + 0.053, 0.036), p(0.06, h + 0.053, 0.036)],
      deepRed,
      [-s, 0, 0],
    );
}

function canopy(out, a, b, d, level, isHead) {
  const { back, front, eaves, ridge, endLift } = d;
  const tile = roofsColor;
  const x = (u) => (b + a) / 2 + ((b - a) * u) / 2;
  const y = (u, t) =>
    eaves +
    (ridge - eaves) * t * (0.56 + 0.44 * t) +
    endLift * Math.pow(Math.abs(u), 4) * (1 - 0.47 * t);
  const point = (s, u, t, h = 0) => [x(u), y(u, t) + h, (s > 0 ? front : back) * (1 - t)];
  const rows =
    level === 0
      ? [0, 0.54, 1]
      : level === 1
        ? [0, 0.226, 0.52, 0.78, 1]
        : [0, 0.146, 0.322, 0.511, 0.704, 0.872, 1];
  const lane = level === 0 ? [-1, 0, 1] : [-1, -0.749, -0.379, 0, 0.379, 0.749, 1];
  for (const s of [-1, 1]) {
    for (const [i, u] of lane.slice(0, -1).entries()) {
      const w = lane[i + 1],
        p = (u, t, h) => point(s, u, t, h);
      for (const [j, t] of rows.slice(0, -1).entries()) {
        const q = rows[j + 1];
        face(
          out,
          'tile',
          [p(u, t), p(w, t), p(w, q), p(u, q)],
          tile[(i + 2 * j) % tile.length],
          [0, 1, 0],
        );
        face(
          out,
          'timber',
          [p(u, t, -0.087), p(w, t, -0.087), p(w, q, -0.087), p(u, q, -0.087)],
          deepRed,
          [0, -1, 0],
        );
      }
      face(out, 'tile', [p(u, 0), p(w, 0), p(w, 0, -0.097), p(u, 0, -0.097)], tile[0], [0, 0, s]);
      face(
        out,
        'timber',
        [p(u, 0, -0.102), p(w, 0, -0.102), p(w, 0, -0.204), p(u, 0, -0.204)],
        jadeDark,
        [0, 0, s],
      );
    }
    const ribCount = [0, 11, 18, 23][level];
    for (let i = 0; i < ribCount; i++) {
      const u = -0.952 + ((i + 0.5) * 1.904) / ribCount,
        r = 0.443 / ribCount;
      const p = (f, t, h) => point(s, f, t, h);
      for (const [j, t] of rows.slice(0, -1).entries()) {
        const q = rows[j + 1],
          h = 0.031 + 0.004 * (i % 3);
        face(
          out,
          'tile',
          [p(u - r, t, 0.008), p(u, t, h), p(u, q, h), p(u - r, q, 0.008)],
          tile[(i + j) % tile.length],
          [0, 1, 0],
        );
        face(
          out,
          'tile',
          [p(u, t, h), p(u + r, t, 0.008), p(u + r, q, 0.008), p(u, q, h)],
          tile[(i + j + 1) % tile.length],
          [0, 1, 0],
        );
      }
      const c = p(u, 0, -0.032),
        d = 0.049 + (i % 3) * 0.004;
      const cap = (q) => [c[0] + d * Math.cos(q), c[1] + d * Math.sin(q), c[2] + s * 0.011];
      const count = level === 1 ? 4 : 8;
      for (let j = 0; j < count; j++)
        face(
          out,
          'tip',
          [c, cap((j * Math.PI * 2) / count), cap(((j + 1) * Math.PI * 2) / count)],
          j % 2 === 0 ? tileTip : stone[4],
          [0, 0, s],
        );
      if (level > 1) {
        const c = p(u, 0, -0.151);
        const dot = (f, k) => [c[0] + 0.034 * f, c[1] + 0.023 * k, c[2] + s * 0.012];
        face(
          out,
          'timber',
          [dot(-1, 0), dot(0, -1), dot(1, 0), dot(0, 1)],
          i % 3 === 0 ? ochre : dullOrange,
          [0, 0, s],
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    const end = x(s),
      e = y(s, 0),
      r = y(s, 1);
    face(
      out,
      'upright',
      [
        [end, e - 0.151, back],
        [end, e - 0.151, front],
        [end, r - 0.035, 0],
      ],
      isHead ? deepRed : red,
      [s, 0, 0],
    );
  }
  for (const [i, u] of lane.slice(0, -1).entries()) {
    const v = lane[i + 1],
      p = (f, h, z) => [x(f), y(f, 1) + h, z];
    face(
      out,
      'tile',
      [p(u, 0.103, -0.076), p(v, 0.103, -0.076), p(v, 0.103, 0.076), p(u, 0.103, 0.076)],
      tile[1],
      [0, 1, 0],
    );
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [
          p(u, -0.013, s * 0.07),
          p(v, -0.013, s * 0.07),
          p(v, 0.103, s * 0.076),
          p(u, 0.103, s * 0.076),
        ],
        tile[0],
        [0, 0, s],
      );
  }
  if (isHead && level > 0)
    for (const s of [-1, 1]) {
      const end = x(s),
        h = y(s, 0),
        v = d.front;
      box(
        out,
        'stone',
        end - 0.068,
        end + 0.068,
        h - 0.027,
        h + 0.047,
        v - 0.113,
        v - 0.015,
        stone[0],
      );
      face(
        out,
        'tile',
        [
          [end - 0.074, h + 0.045, v - 0.087],
          [end + 0.072, h + 0.045, v - 0.087],
          [end + 0.039, h + 0.217, v - 0.087],
          [end - 0.038, h + 0.24, v - 0.087],
        ],
        tile[3],
        [0, 0, 1],
      );
    }
}

function build(out, level) {
  foundation(out, level);
  framing(out, level);
  for (const [a, b] of roofs.wings.wings) canopy(out, a, b, roofs.wings, level, false);
  canopy(out, roofs.head.a, roofs.head.b, roofs.head, level, true);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['soil'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['soil'], maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['soil'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['soil'] });
export const buildMaster = buildCloseup;
