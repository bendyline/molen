import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.98 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  plank: { slot: 'wall', graph: 'wood_vertical', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const stones = ['a09a87', 'aca694', '9b9583', 'aaa692', 'bbb09c', '898777'].map(rgb);
const tiles = ['4f5c70', '5a6779', '5d6a7c', '536075', '626e80', '556477'].map(rgb);
const caps = ['d3cdb9', 'bfbdae', 'd7d3c6', 'c5c1b2', 'cdc5b7'].map(rgb);
const wood = ['8b7864', '7d6a59', '8b745f', '87715d', '9a866f', '7e6e5d'].map(rgb);
const boards = ['8a7661', '84715f', '8d7e6d', '807261', '94816b', '796a5a'].map(rgb);
const aged = rgb('785f48'),
  grain = rgb('6a5f53'),
  chalk = rgb('cfccc0'),
  teal = rgb('557f7e');
const {
  axis,
  front,
  shape: { platform, frame, roof, stairs },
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

function shorePlatform(out, level) {
  const { left: a, right: b, back: v, front: w, bottom: y, top: h } = platform;
  box(out, 'stone', a, b, y, h - 0.101, v, w, stones[1]);
  box(out, 'tread', a - 0.012, b + 0.011, h - 0.112, h, v - 0.011, w + 0.014, stones[4]);
  if (level > 0) {
    const n = level === 1 ? 8 : 12;
    for (const s of [-1, 1]) {
      const z = s > 0 ? w : v;
      for (let i = 0; i < n; i++) {
        const l = a + ((b - a) * i) / n,
          k = a + ((b - a) * (i + 1)) / n;
        for (const [j, y] of (level === 1
          ? [0.202, 0.353]
          : [-0.451, -0.206, 0.049, 0.296, 0.431]
        ).entries()) {
          const wave = 0.018 * Math.sin(i * 2.31 + j * 0.977),
            offset = s * (0.006 + 0.003 * ((i + j) % 3));
          face(
            out,
            'stone',
            [
              [l + 0.022, y + wave, z + offset],
              [k - 0.027, y + 0.012 + wave, z + offset],
              [k - 0.025, y + 0.124 + wave, z + offset],
              [l + 0.017, y + 0.118 + wave, z + offset],
            ],
            stones[(i + j) % stones.length],
            [0, 0, s],
          );
        }
      }
    }
  }
  const { center, half, toe, arrival, steps, ground } = stairs;
  for (let i = 0; i < steps; i++) {
    const v = toe + ((arrival - toe) * (i + 1)) / steps,
      w = toe + ((arrival - toe) * i) / steps,
      y0 = ground + ((h - ground) * (i + 1)) / steps;
    box(
      out,
      'tread',
      center - half,
      center + half,
      ground - 0.098,
      y0,
      v,
      w,
      stones[(i + 4) % stones.length],
    );
    if (level > 0)
      box(
        out,
        'stone',
        center - half + 0.027,
        center + half - 0.027,
        y0 - 0.033,
        y0 + 0.006,
        w - 0.029,
        w + 0.004,
        stones[i],
      );
  }
}
function roundColumns(out, level) {
  const n = level === 0 ? 5 : level === 1 ? 7 : level === 2 ? 11 : 15;
  for (const [i, u] of frame.postXs.entries())
    for (const v of frame.postVs) {
      for (let j = 0; j < n; j++) {
        const a = (2 * Math.PI * j) / n,
          b = (2 * Math.PI * (j + 1)) / n,
          m = (a + b) / 2;
        const normal = [Math.cos(m), 0, Math.sin(m)];
        const S = (a, h, r) => [u + r * Math.cos(a), h, v + r * Math.sin(a)];
        if (level > 0)
          face(
            out,
            'tread',
            [
              S(a, platform.top, 0.198),
              S(b, platform.top, 0.198),
              S(b, Y - 0.031, 0.138),
              S(a, Y - 0.031, 0.138),
            ],
            stones[i % stones.length],
            normal,
          );
        const y = level === 0 ? platform.top : Y - 0.049,
          h = i % 2 ? 2.962 : 2.94;
        face(
          out,
          'post',
          [S(a, y, 0.135), S(b, y, 0.135), S(b, h, 0.109), S(a, h, 0.109)],
          j % 4 ? wood[i] : wood[i + 1],
          normal,
        );
      }
      if (level > 1) {
        box(
          out,
          'timber',
          u - 0.154,
          u + 0.152,
          2.837,
          2.96,
          v - 0.185,
          v + 0.188,
          boards[i],
          true,
        );
        box(out, 'timber', u - 0.179, u + 0.175, 2.941, 3.074, v - 0.227, v + 0.228, aged, true);
      }
    }
}
function deckAndRails(out, level) {
  const { left: a, right: b, back: v, front: w } = frame;
  box(out, 'timber', a, b, Y - 0.082, Y, v, w, wood[1], true);
  const rails = [
    { axis: 'u', from: a, to: -0.515, fixed: w },
    { axis: 'u', from: 0.521, to: b, fixed: w },
    { axis: 'u', from: a, to: b, fixed: v },
    { axis: 'v', from: v, to: w, fixed: a },
    { axis: 'v', from: v, to: w, fixed: b },
  ];
  for (const r of rails) {
    const { axis, from, to, fixed } = r;
    const B = (f, t, y, h, c, d, shade) =>
      axis === 'u'
        ? box(out, 'timber', f, t, y, h, fixed + c, fixed + d, shade, true)
        : box(out, 'timber', fixed + c, fixed + d, y, h, f, t, shade, true);
    B(from, to, Y + 0.405, Y + 0.453, -0.042, 0.047, wood[1]);
    if (level > 0) B(from, to, Y + 0.06, Y + 0.108, -0.031, 0.035, wood[3]);
    const n = Math.ceil((to - from) / (level === 0 ? 1.684 : level === 1 ? 1.086 : 0.647));
    for (let i = 0; i <= n; i++) {
      const x = from + 0.036 + ((to - from - 0.072) * i) / n;
      B(x - 0.027, x + 0.028, Y - 0.012, Y + 0.462, -0.046, 0.043, i % 3 === 0 ? wood[2] : wood[3]);
    }
  }
  for (const u of [-2.683, -0.915, 0.912, 2.68])
    box(out, 'timber', u - 0.087, u + 0.088, Y - 0.163, Y - 0.07, v - 0.033, w + 0.037, aged, true);
  if (level > 0) {
    const n = level === 1 ? 8 : 23;
    for (let i = 0; i < n; i++) {
      const x = a + 0.087 + ((b - a - 0.174) * (i + 0.5)) / n;
      face(
        out,
        'timber',
        [
          [x, Y + 0.002, v + 0.078],
          [x + 0.013, Y + 0.002, v + 0.075],
          [x + 0.011, Y + 0.002, w - 0.082],
          [x, Y + 0.002, w - 0.082],
        ],
        i % 3 ? grain : wood[4],
        [0, 1, 0],
      );
    }
  }
}
function visibleJoinery(out, level) {
  const { left: a, right: b, back: v, front: w, head: h } = frame;
  for (const s of [-1, 1]) {
    const z = s > 0 ? 1.754 : -1.788;
    box(
      out,
      'timber',
      a - 0.138,
      b + 0.146,
      h - 0.089,
      h + 0.126,
      z - 0.125,
      z + 0.129,
      wood[2],
      true,
    );
    box(
      out,
      'timber',
      a - 0.186,
      b + 0.176,
      h + 0.104,
      h + 0.263,
      z - 0.221,
      z + 0.227,
      aged,
      true,
    );
  }
  box(out, 'cap', a, b, h + 0.102, h + 0.171, v, w, chalk, true);
  for (const u of [-2.733, 0.008, 2.726]) {
    box(
      out,
      'timber',
      u - 0.081,
      u + 0.082,
      h - 0.052,
      h + 0.142,
      v - 0.057,
      w + 0.061,
      aged,
      true,
    );
  }
  if (level > 0) {
    const n = level === 1 ? 10 : level === 2 ? 17 : 24;
    for (let i = 0; i < n; i++) {
      const u = a + 0.097 + ((b - a - 0.195) * (i + 0.5)) / n;
      box(
        out,
        'timber',
        u - 0.03,
        u + 0.032,
        h + 0.066,
        h + 0.144,
        v - 0.103,
        w + 0.106,
        wood[(i + 1) % wood.length],
        true,
      );
    }
  }
}
const letters = [
  [
    [3, 0, 5, 2],
    [0, 2, 9, 2],
    [2, 4, 7, 4],
    [2, 4, 2, 6],
    [7, 4, 7, 6],
    [2, 6, 7, 6],
    [1, 7, 8, 7],
    [1, 7, 0, 8],
    [8, 7, 8, 8],
    [4, 7, 4, 9],
    [3, 9, 4, 9],
  ],
  [
    [0, 3, 2, 4],
    [0, 5, 2, 6],
    [0, 9, 2, 7],
    [4, 0, 5, 2],
    [3, 2, 9, 2],
    [3, 2, 3, 7],
    [3, 7, 2, 9],
    [4, 4, 8, 4],
    [4, 5, 8, 5],
    [4, 6, 8, 6],
    [4, 7, 8, 7],
    [5, 4, 5, 9],
    [7, 4, 7, 9],
    [8, 6, 9, 8],
  ],
  [
    [2, 0, 7, 0],
    [2, 0, 2, 3],
    [7, 0, 7, 3],
    [2, 2, 7, 2],
    [2, 3, 7, 3],
    [4, 4, 5, 5],
    [0, 5, 9, 5],
    [2, 6, 7, 6],
    [2, 6, 2, 8],
    [7, 6, 7, 8],
    [2, 8, 7, 8],
    [4, 8, 4, 10],
    [2, 9, 0, 10],
    [7, 9, 9, 10],
  ],
];
function signedPlaque(out, level) {
  const u = -0.008,
    y = 2.815,
    v = 1.964;
  box(out, 'timber', u - 0.467, u + 0.468, y - 0.206, y + 0.205, v - 0.085, v - 0.022, teal, true);
  box(out, 'accent', u - 0.423, u + 0.421, y - 0.163, y + 0.16, v - 0.025, v + 0.002, chalk, true);
  if (level < 2) return;
  const ink = rgb('33322d');
  for (const [i, g] of letters.entries())
    for (const [a, b, c, d] of g) {
      const x = u + (i - 1) * 0.254 + 0.0188 * (a - 4.5),
        z = u + (i - 1) * 0.254 + 0.0188 * (c - 4.5),
        p = y + 0.021 * (4.9 - b),
        q = y + 0.021 * (4.9 - d);
      const l = Math.hypot(z - x, q - p),
        m = (0.007 * (q - p)) / l,
        n = (0.007 * (z - x)) / l;
      face(
        out,
        'accent',
        [
          [x - m, p + n, v + 0.004],
          [z - m, q + n, v + 0.004],
          [z + m, q - n, v + 0.004],
          [x + m, p - n, v + 0.004],
        ],
        ink,
        [0, 0, 1],
      );
    }
}
function canopy(out, level) {
  const { length, depth, hip, eaves, ridge, endLift } = roof;
  const knee = 0.61;
  const curve = (t) => t * (0.35 + 0.65 * t);
  const edge = (u, t) => [
    u * (length - hip * Math.min(1, t / knee)),
    eaves + (ridge - eaves) * curve(t) + endLift * Math.pow(Math.abs(u), 5) * (1 - 0.62 * t),
    depth * (1 - t),
  ];
  const T = (u, t, s, h = 0) => {
    const [x, y, z] = edge(u, t);
    return [x, y + h, s * z];
  };
  const ss = level === 0 ? [0, 0.278, knee, 1] : [0, 0.119, 0.244, 0.408, knee, 0.748, 0.884, 1];
  const uu =
    level === 0
      ? [-1, -0.517, 0, 0.517, 1]
      : [-1, -0.82, -0.64, -0.42, -0.21, 0, 0.21, 0.42, 0.64, 0.82, 1];
  function ribRows(n) {
    return [
      ...Array.from({ length: n }, (_, i) => [
        [-1 + (2 * i) / n, 0],
        [-1 + (2 * (i + 0.49)) / n, 0.035],
        [-1 + (2 * (i + 0.73)) / n, 0.008],
      ]).flat(),
      [1, 0],
    ];
  }
  const n = level === 0 ? 0 : level === 1 ? 14 : level === 2 ? 31 : 37;
  const longRows = n ? ribRows(n) : uu.map((u) => [u, 0]);
  const shortRows =
    level > 1
      ? ribRows(level === 2 ? 13 : 17)
      : [
          [-1, 0],
          [1, 0],
        ];
  const ts = level === 1 ? [0, 0.244, knee, 1] : ss;
  const horizontal = ([x, , z]) => [x, Math.abs(z) * 1.122];
  const across = ([x, , z]) => [z, (length - Math.abs(x)) * 1.211];
  for (const s of [-1, 1]) {
    const E = ([u, d], t) => T(u, t, s, d * (1 - 0.82 * t));
    for (const [j, t] of ts.slice(0, -1).entries()) {
      const k = ts[j + 1];
      for (const [i, u] of longRows.slice(0, -1).entries()) {
        const w = longRows[i + 1];
        face(
          out,
          'roof',
          [E(u, t), E(w, t), E(w, k), E(u, k)],
          tiles[(Math.floor(i / 3) + j) % tiles.length],
          [0, 1, 0],
          horizontal,
        );
      }
      const pa = T(s, t, -1),
        pb = T(s, t, 1),
        pc = T(s, k, 1);
      if (k <= knee) {
        function H([v, d], t) {
          const [x, y, z] = T(s, t, 1);
          return [x, y + d * 0.9 * (1 - t / knee), v * z];
        }
        for (const [i, v] of shortRows.slice(0, -1).entries()) {
          const w = shortRows[i + 1];
          face(
            out,
            'roof',
            [H(v, t), H(w, t), H(w, k), H(v, k)],
            tiles[(Math.floor(i / 3) + j) % tiles.length],
            [s, 1, 0],
            across,
          );
        }
      } else {
        face(out, 'plank', k < 1 ? [pa, pb, pc, T(s, k, -1)] : [pa, pb, pc], boards[0], [s, 0, 0]);
      }
    }
    for (const [i, u] of longRows.slice(0, -1).entries()) {
      const w = longRows[i + 1],
        a = T(u[0], 0, s, -0.073),
        b = T(w[0], 0, s, -0.073);
      face(out, 'roof', [E(u, 0), E(w, 0), b, a], tiles[Math.floor(i / 3) % tiles.length], [
        0,
        0,
        s,
      ]);
      face(
        out,
        'timber',
        [a, b, [w[0] * 2.925, 2.938, s * 1.935], [u[0] * 2.925, 2.938, s * 1.935]],
        aged,
        [0, -1, 0],
      );
    }
    for (const [i, u] of uu.slice(0, -1).entries()) {
      const w = uu[i + 1];
      face(
        out,
        'roof',
        [T(u, 0.92, s, -0.015), T(w, 0.92, s, -0.015), T(w, 1, s, 0.092), T(u, 1, s, 0.092)],
        tiles[(i + 2) % tiles.length],
        [0, 1, 0],
        horizontal,
      );
    }
    for (const [i, [u, d]] of shortRows.slice(0, -1).entries()) {
      const [q, m] = shortRows[i + 1],
        [x, y, z] = T(s, 0, 1);
      face(
        out,
        'roof',
        [
          [x, y + d * 0.9, u * z],
          [x, y + m * 0.9, q * z],
          [x, y - 0.073, q * z],
          [x, y - 0.073, u * z],
        ],
        tiles[1],
        [s, 0, 0],
      );
      face(
        out,
        'timber',
        [
          [x, y - 0.073, u * z],
          [x, y - 0.073, q * z],
          [s * 2.925, 2.938, q * 1.935],
          [s * 2.925, 2.938, u * 1.935],
        ],
        aged,
        [0, -1, 0],
      );
    }
    face(out, 'cap', [T(s, 0.92, -1, -0.015), T(s, 0.92, 1, -0.015), T(s, 1, 1, 0.092)], caps[1], [
      s,
      0,
      0,
    ]);
    if (level < 1) continue;
    for (let i = 0; i < n; i++) {
      const u = -1 + (2 * (i + 0.49)) / n;
      const [x, y, z] = T(u, 0, s);
      const r = level === 1 ? 0.071 : 0.069,
        nSides = level === 1 ? 5 : level === 2 ? 7 : 9;
      const Q = (q, r, h, v) => [x + r * Math.cos(q), y + h + r * Math.sin(q), z + s * v];
      for (let k = 0; k < nSides; k++) {
        const a = (2 * Math.PI * k) / nSides,
          b = (2 * Math.PI * (k + 1)) / nSides;
        face(
          out,
          'cap',
          [[x, y - 0.014, z + s * 0.008], Q(a, r, -0.014, 0.008), Q(b, r, -0.014, 0.008)],
          caps[i % caps.length],
          [0, 0, s],
        );
      }
      if (i % 2 === 0) {
        const h = -0.161,
          v = -0.066;
        for (let k = 0; k < nSides; k++) {
          const a = (2 * Math.PI * k) / nSides,
            b = (2 * Math.PI * (k + 1)) / nSides;
          face(
            out,
            'timber',
            [[x, y + h, z + s * v], Q(a, 0.076, h, v), Q(b, 0.076, h, v)],
            wood[(i + 2) % wood.length],
            [0, 0, s],
          );
          if (level > 1) {
            face(
              out,
              'timber',
              [
                Q(a, 0.076, h, v),
                Q(b, 0.076, h, v),
                Q(b, 0.062, h - 0.068, v - 0.257),
                Q(a, 0.062, h - 0.068, v - 0.257),
              ],
              i % 2 ? wood[2] : wood[5],
              [0, -1, 0],
            );
          }
        }
      }
    }
    if (level > 1) {
      for (let i = 1; i < shortRows.length; i += 3) {
        const u = shortRows[i][0];
        const [x, y, z0] = T(s, 0, 1, -0.019),
          z = u * z0,
          r = 0.054;
        const C = (q) => [x + s * 0.007, y + r * Math.sin(q), z + r * Math.cos(q)];
        for (let j = 0; j < 8; j++)
          face(
            out,
            'cap',
            [[x + s * 0.007, y, z], C((j * Math.PI) / 4), C(((j + 1) * Math.PI) / 4)],
            caps[i % caps.length],
            [s, 0, 0],
          );
      }
      for (const [i, t] of [knee, 0.649, 0.7, 0.756, 0.809, 0.86, 0.91, 0.954].entries()) {
        const q = T(s, t, 1, 0.006),
          r = T(s, Math.min(0.998, t + 0.013), 1, 0.007);
        face(
          out,
          'timber',
          [
            [q[0] + s * 0.003, q[1] - 0.016, -q[2]],
            [q[0] + s * 0.003, q[1] - 0.016, q[2]],
            [r[0] + s * 0.003, r[1] + 0.011, r[2]],
            [r[0] + s * 0.003, r[1] + 0.011, -r[2]],
          ],
          wood[(i + 2) % wood.length],
          [s, 0, 0],
        );
      }
    }
  }
}

function build(out, level) {
  shorePlatform(out, level);
  roundColumns(out, level);
  deckAndRails(out, level);
  visibleJoinery(out, level);
  signedPlaque(out, level);
  canopy(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
