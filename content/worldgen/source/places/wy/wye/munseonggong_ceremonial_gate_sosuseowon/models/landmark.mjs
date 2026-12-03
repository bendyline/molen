import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.98 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.97 },
  door: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const stones = ['938c77', 'a29a83', 'afa491', '9d937b', 'aaa28c'].map(rgb);
const slate = ['4d5665', '586473', '505868', '5c6674', '606b77'].map(rgb);
const ceramic = ['a8a39a', 'b3ad9e', 'a39f97', 'aaa99f'].map(rgb);
const oldRed = rgb('805144'),
  red = rgb('9a4d3b'),
  russet = rgb('985645');
const dark = rgb('483c32'),
  warm = rgb('79604d'),
  deepGreen = rgb('475e4e'),
  sage = rgb('5b7161');
const matteRed = rgb('ca5b34'),
  matteBlue = rgb('425da8'),
  ivory = rgb('bcb08f'),
  iron = rgb('3b3a31');
const {
  axis,
  front,
  shape: { platform, frame, roof },
} = site;
const Y = platform.top;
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

function originalSill(out, level) {
  const { left: a, right: b, back: v, front: w, bottom: y, top: h } = platform;
  box(out, 'stone', a, b, y, h - 0.07, v, w, stones[1]);
  box(out, 'tread', a - 0.012, b + 0.013, h - 0.079, h, v - 0.018, w + 0.014, stones[3]);
  if (level > 0) {
    for (let i = 0; i < 6; i++) {
      const u = a + ((b - a) * i) / 6,
        k = a + ((b - a) * (i + 1)) / 6;
      face(
        out,
        'stone',
        [
          [u + 0.013, 0.074, w + 0.002],
          [k - 0.012, 0.062, w + 0.002],
          [k - 0.019, 0.188, w + 0.002],
          [u + 0.017, 0.178, w + 0.002],
        ],
        stones[i % stones.length],
        [0, 0, 1],
      );
    }
  }
  for (const { points, direction: s } of frame.cheeks) {
    const C = (p, h) => [p[0], h, p[1]];
    const top = 0.923 + (s < 0 ? 0.054 : 0);
    const bottom = -0.246;
    const center = points.reduce((sum, p) => sum.map((v, i) => v + p[i] / points.length), [0, 0]);
    for (let i = 1; i < points.length - 1; i++)
      face(
        out,
        'tread',
        [C(points[0], top), C(points[i], top), C(points[i + 1], top)],
        stones[2],
        [0, 1, 0],
      );
    for (const [i, p] of points.entries()) {
      const q = points[(i + 1) % points.length],
        normal = [q[1] - p[1], 0, p[0] - q[0]];
      const sign = normal[0] * (p[0] - center[0]) + normal[2] * (p[1] - center[1]) > 0 ? 1 : -1;
      const outside = normal.map((n) => n * sign);
      face(
        out,
        'stone',
        [C(p, bottom), C(q, bottom), C(q, top), C(p, top)],
        stones[(i + 2) % stones.length],
        outside,
      );
      if (level > 0)
        for (const [j, y] of [0.161, 0.392, 0.63, 0.807].entries()) {
          const d = outside.map((n) => n * 0.011);
          const Q = (p, y) => [p[0] + d[0], y, p[1] + d[2]];
          const A = [p[0] * 0.935 + q[0] * 0.065, p[1] * 0.935 + q[1] * 0.065],
            B = [p[0] * 0.065 + q[0] * 0.935, p[1] * 0.065 + q[1] * 0.935];
          face(
            out,
            'stone',
            [Q(A, y), Q(B, y + 0.011), Q(B, y + 0.084), Q(A, y + 0.079)],
            stones[(i + j) % stones.length],
            d,
          );
        }
    }
  }
}
function lockedFrame(out, level) {
  const { a, b, depth: d, head, doorYTop: h, doorPlane: v, center: c } = frame;
  for (const u of [a, b]) {
    for (const z of [-d, d]) {
      box(out, 'tread', u - 0.129, u + 0.129, Y, Y + 0.104, z - 0.137, z + 0.139, stones[1]);
      box(
        out,
        'post',
        u - 0.094,
        u + 0.094,
        Y + 0.085,
        2.496,
        z - 0.091,
        z + 0.093,
        u < 0 ? oldRed : russet,
        true,
      );
      if (level > 0) {
        box(
          out,
          'timber',
          u - 0.166,
          u + 0.167,
          2.271,
          2.405,
          z - 0.163,
          z + 0.166,
          deepGreen,
          true,
        );
        box(out, 'timber', u - 0.205, u + 0.205, 2.392, 2.49, z - 0.207, z + 0.208, sage, true);
      }
    }
  }
  for (const s of [-1, 1]) {
    const z = s * d;
    box(
      out,
      'timber',
      a - 0.161,
      b + 0.158,
      head,
      head + 0.135,
      z - 0.086,
      z + 0.092,
      oldRed,
      true,
    );
    box(
      out,
      'timber',
      a - 0.199,
      b + 0.205,
      head + 0.134,
      head + 0.263,
      z - 0.139,
      z + 0.144,
      deepGreen,
      true,
    );
    if (level > 0)
      for (const [i, y] of [head + 0.048, head + 0.163, head + 0.227].entries())
        face(
          out,
          'accent',
          [
            [a - 0.177, y, z + s * 0.145],
            [b + 0.176, y, z + s * 0.145],
            [b + 0.177, y + 0.011, z + s * 0.145],
            [a - 0.176, y + 0.011, z + s * 0.145],
          ],
          i % 2 ? sage : ivory,
          [0, 0, s],
        );
  }
  box(
    out,
    'timber',
    a - 0.15,
    b + 0.154,
    head + 0.217,
    head + 0.288,
    -d - 0.096,
    d + 0.095,
    dark,
    true,
  );
  const half = 0.828;
  box(out, 'timber', c - 0.009, c + 0.009, Y + 0.079, h, v - 0.057, v - 0.04, dark, true);
  const leaves = [
    { a: c - half, b: c - 0.006 },
    { a: c + 0.006, b: c + half },
  ];
  box(
    out,
    'timber',
    c - half - 0.06,
    c + half + 0.061,
    Y + 0.006,
    Y + 0.114,
    v - 0.088,
    v + 0.096,
    warm,
    true,
  );
  for (const [i, l] of leaves.entries()) {
    box(out, 'door', l.a, l.b, Y + 0.079, h, v - 0.051, v + 0.035, i ? oldRed : red, true);
    box(
      out,
      'post',
      l.a + 0.008,
      l.a + 0.077,
      Y + 0.113,
      h - 0.019,
      v + 0.025,
      i === 0 ? v + 0.066 : v + 0.034,
      russet,
      true,
    );
    box(
      out,
      'post',
      l.b - 0.076,
      l.b - 0.008,
      Y + 0.113,
      h - 0.021,
      v + 0.025,
      i === 0 ? v + 0.034 : v + 0.066,
      russet,
      true,
    );
    if (level > 0)
      for (const y of [Y + 0.135, 0.763, 1.728, 2.055])
        box(
          out,
          'timber',
          l.a + 0.034,
          l.b - 0.032,
          y - 0.028,
          y + 0.028,
          v - 0.082,
          v - 0.04,
          i ? warm : oldRed,
          true,
        );
    if (level > 0)
      for (let j = 1, n = level > 1 ? 8 : 4; j < n; j++) {
        const u = l.a + ((l.b - l.a) * j) / n;
        face(
          out,
          'door',
          [
            [u - 0.006, Y + 0.133, v + 0.037],
            [u + 0.003, Y + 0.133, v + 0.037],
            [u + 0.003, h - 0.057, v + 0.037],
            [u - 0.006, h - 0.058, v + 0.037],
          ],
          oldRed,
          [0, 0, 1],
        );
      }
  }
  box(
    out,
    'timber',
    c - half - 0.065,
    c - half + 0.014,
    h - 0.026,
    h + 0.128,
    v - 0.081,
    v + 0.066,
    dark,
    true,
  );
  box(
    out,
    'timber',
    c + half - 0.014,
    c + half + 0.076,
    h - 0.026,
    h + 0.128,
    v - 0.081,
    v + 0.068,
    dark,
    true,
  );
  box(
    out,
    'timber',
    c - half - 0.064,
    c + half + 0.071,
    h - 0.004,
    h + 0.142,
    v - 0.081,
    v + 0.066,
    oldRed,
    true,
  );
  if (level > 0) {
    for (const s of [-1, 1]) {
      const x = c + s * 0.134;
      const y = 0.91;
      for (let i = 0; i < 11; i++) {
        const a = (2 * Math.PI * i) / 11,
          b = (2 * Math.PI * (i + 1)) / 11;
        const R = (t, h) => [x + h * Math.cos(t), y + h * Math.sin(t), v + 0.068];
        face(out, 'accent', [R(a, 0.043), R(b, 0.043), R(b, 0.027), R(a, 0.027)], iron, [0, 0, 1]);
      }
    }
    box(out, 'accent', c - 0.218, c + 0.217, 1.451, 1.496, v - 0.101, v - 0.078, iron, true);
  }
}
function paintedCrest(out, level) {
  const x = frame.center + 0.013,
    y = 1.383,
    z = frame.doorPlane + 0.041;
  const radius = 0.367;
  const angle = 0.914;
  const P = (u, v, r = radius) => [
    x + r * (u * Math.cos(angle) - v * Math.sin(angle)),
    y + r * (u * Math.sin(angle) + v * Math.cos(angle)),
    z,
  ];
  const half = (q) =>
    Math.sign(q) * Math.sqrt(Math.max(0, 0.25 - (Math.abs(q) - 0.5) * (Math.abs(q) - 0.5)));
  const n = [12, 21, 40, 58][level];
  for (let i = 0; i < n; i++) {
    const a = -Math.cos((i * Math.PI) / n),
      b = -Math.cos(((i + 1) * Math.PI) / n);
    const A = Math.sqrt(Math.max(0, 1 - a * a)),
      B = Math.sqrt(Math.max(0, 1 - b * b));
    const sa = half(a),
      sb = half(b);
    for (const [lowA, highA, lowB, highB, tint] of [
      [sa, A, sb, B, matteRed],
      [-A, sa, -B, sb, matteBlue],
    ]) {
      const pts =
        i === 0
          ? [P(a, lowA), P(b, lowB), P(b, highB)]
          : i === n - 1
            ? [P(a, lowA), P(b, lowB), P(a, highA)]
            : [P(a, lowA), P(b, lowB), P(b, highB), P(a, highA)];
      face(out, 'accent', pts, tint, [0, 0, 1]);
    }
  }
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const A = Math.cos(a),
      B = Math.sin(a),
      C = Math.cos(b),
      D = Math.sin(b);
    face(
      out,
      'accent',
      [P(A, B, radius + 0.019), P(C, D, radius + 0.019), P(C, D), P(A, B)].map(([a, b, c]) => [
        a,
        b,
        c - 0.0015,
      ]),
      ivory,
      [0, 0, 1],
    );
  }
  // The painted disk crosses the two leaves. Preserve the dark groove between them.
  face(
    out,
    'accent',
    [
      [frame.center - 0.005, y - radius - 0.022, z + 0.002],
      [frame.center + 0.005, y - radius - 0.022, z + 0.002],
      [frame.center + 0.005, y + radius + 0.021, z + 0.002],
      [frame.center - 0.005, y + radius + 0.021, z + 0.002],
    ],
    iron,
    [0, 0, 1],
  );
}
function tiedGable(out, level) {
  const { center: c, length, depth, eaves, ridge, endLift } = roof;
  const T = (u, t, s, h = 0) => [
    c + u * length,
    eaves +
      (ridge - eaves) * t * (0.358 + 0.642 * t) +
      endLift * Math.pow(Math.abs(u), 4) * (1 - 0.49 * t) +
      h,
    s * depth * (1 - t),
  ];
  const ts = level === 0 ? [0, 0.47, 1] : [0, 0.147, 0.305, 0.51, 0.702, 0.867, 1];
  const bands = level === 0 ? 0 : level === 1 ? 9 : level === 2 ? 13 : 18;
  const inner = [
    [-1, 0],
    [-0.515, 0],
    [0, 0],
    [0.515, 0],
    [1, 0],
  ];
  const rows = bands
    ? [
        ...Array.from({ length: bands }, (_, i) => [
          [-1 + (2 * i) / bands, 0],
          [-1 + (2 * (i + 0.5)) / bands, 0.027],
          [-1 + (2 * (i + 0.747)) / bands, 0.006],
        ]).flat(),
        [1, 0],
      ]
    : inner;
  const uv = ([x, , z]) => [x, Math.abs(z) * 1.157];
  for (const s of [-1, 1]) {
    const E = ([u, h], t) => T(u, t, s, h * (1 - 0.67 * t));
    for (const [j, t] of ts.slice(0, -1).entries()) {
      const k = ts[j + 1];
      for (const [i, u] of rows.slice(0, -1).entries()) {
        const w = rows[i + 1];
        face(
          out,
          'roof',
          [E(u, t), E(w, t), E(w, k), E(u, k)],
          slate[(Math.floor(i / 3) + j) % slate.length],
          [0, 1, 0],
          uv,
        );
      }
      const a = T(s, t, -1),
        b = T(s, t, 1),
        d = T(s, k, 1);
      face(out, 'timber', k < 1 ? [a, b, d, T(s, k, -1)] : [a, b, d], warm, [s, 0, 0]);
    }
    for (const [i, u] of rows.slice(0, -1).entries()) {
      const w = rows[i + 1],
        a = T(u[0], 0, s, -0.051),
        b = T(w[0], 0, s, -0.051);
      face(out, 'roof', [E(u, 0), E(w, 0), b, a], slate[Math.floor(i / 3) % slate.length], [
        0,
        0,
        s,
      ]);
      face(
        out,
        'timber',
        [a, b, [c + w[0] * 1.069, 2.489, s * 0.565], [c + u[0] * 1.069, 2.489, s * 0.565]],
        oldRed,
        [0, -1, 0],
      );
    }
    for (const [i, u] of inner.slice(0, -1).entries()) {
      const w = inner[i + 1];
      face(
        out,
        'roof',
        [
          T(u[0], 0.895, s, -0.019),
          T(w[0], 0.895, s, -0.019),
          T(w[0], 1, s, 0.077),
          T(u[0], 1, s, 0.077),
        ],
        slate[(i + 1) % slate.length],
        [0, 1, 0],
        uv,
      );
    }
    const a = T(s, 0, -1),
      b = T(s, 0, 1),
      d = T(s, 0, 1, -0.051),
      e = T(s, 0, -1, -0.051);
    face(out, 'timber', [a, b, d, e], oldRed, [s, 0, 0]);
    face(
      out,
      'timber',
      [e, d, [c + s * 1.069, 2.489, 0.565], [c + s * 1.069, 2.489, -0.565]],
      oldRed,
      [s, 0, 0],
    );
    face(
      out,
      'roof',
      [T(s, 0.895, -1, -0.019), T(s, 0.895, 1, -0.019), T(s, 1, 1, 0.077)],
      slate[1],
      [s, 0, 0],
    );
    for (let i = 0; i < bands; i++) {
      const u = -1 + (2 * (i + 0.5)) / bands,
        [x, y, v] = T(u, 0, s);
      const r = 0.049,
        n = level === 1 ? 6 : 8;
      for (let j = 0; j < n; j++) {
        const a = (2 * Math.PI * j) / n,
          b = (2 * Math.PI * (j + 1)) / n;
        const D = (q, r, h, d) => [x + r * Math.cos(q), y + h + r * Math.sin(q), v + s * d];
        face(
          out,
          'accent',
          [[x, y - 0.006, v + s * 0.007], D(a, r, -0.006, 0.007), D(b, r, -0.006, 0.007)],
          ceramic[i % ceramic.length],
          [0, 0, s],
        );
        if (level > 1 && i % 2 === 0)
          face(
            out,
            'timber',
            [
              [x, y - 0.096, v - s * 0.038],
              D(a, 0.035, -0.096, -0.038),
              D(b, 0.035, -0.096, -0.038),
            ],
            i % 4 ? ivory : sage,
            [0, 0, s],
          );
      }
    }
  }
}
function build(out, level) {
  originalSill(out, level);
  lockedFrame(out, level);
  paintedCrest(out, level);
  tiedGable(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
