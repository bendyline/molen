import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const {
  axis,
  front,
  shape: { roof, platform, frame, stairs },
} = site;
const H = platform.top;
const stones = ['a8a18e', '9b947f', 'b2a893', 'aaa895', '9e998a', 'aaa79a'].map(rgb);
const tiles = ['4f5d70', '5d6b7f', '566579', '5e6f82', '536377', '697687'].map(rgb);
const caps = ['a6a69d', 'ada99d', 'a7abac', 'b2b2a7'].map(rgb);
const wood = ['8b5145', '894d42', '81584a', '97544a', '91564b', '776054', '705648'].map(rgb);
const boards = ['8a5a4e', '836354', '80594d', '8d5c4f'].map(rgb);
const aged = rgb('745144'),
  russet = rgb('92594a'),
  deep = rgb('6e433a'),
  muted = rgb('507268');
const green = rgb('526c5c'),
  charcoal = rgb('2e3130'),
  sage = rgb('6b7967'),
  blue = rgb('567384');
const softened = rgb('c9c3ab'),
  ochre = rgb('a98961'),
  clay = rgb('955b49');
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

function threshold(out, level) {
  const { left: a, right: b, bottom: y, top: h, back: v, front: w } = platform;
  box(out, 'stone', a, b, y, h - 0.077, v, w, stones[1]);
  box(out, 'tread', a - 0.016, b + 0.016, h - 0.089, h, v - 0.016, w + 0.015, stones[3]);
  if (level > 0)
    for (const [i, z] of [-1.253, -0.862, -0.439, 0.025, 0.453, 0.931, 1.403].entries())
      face(
        out,
        'tread',
        [
          [a + 0.023, h + 0.001, z],
          [b - 0.024, h + 0.001, z],
          [b - 0.026, h + 0.001, z + 0.014],
          [a + 0.024, h + 0.001, z + 0.011],
        ],
        stones[i % stones.length],
        [0, 1, 0],
      );
  for (const a of stairs) {
    const { toe, arrival, center, half, ground, top } = a;
    const n = level === 0 ? Math.min(3, a.steps) : a.steps;
    for (let i = 0; i < n; i++) {
      const u = toe + ((arrival - toe) * i) / n,
        q = toe + ((arrival - toe) * (i + 1)) / n,
        s = Math.min(u, q),
        t = Math.max(u, q);
      const y = ground + ((top - ground) * (i + 1)) / n;
      box(
        out,
        'tread',
        center - half,
        center + half,
        ground - 0.143,
        y,
        s,
        t,
        stones[(i + 2) % stones.length],
      );
    }
  }
}
function cheek(out, { point, side }, level) {
  const [u, v] = point;
  const points = [
    [u, v],
    [side * 2.753, v + 0.161],
    [side * 1.711, v + 0.144],
    [side * 1.709, v - 0.143],
    [side * 2.754, v - 0.16],
  ];
  const center = points.reduce((sum, p) => sum.map((x, i) => x + p[i] / points.length), [0, 0]);
  const G = (p, y) => [p[0], y, p[1]],
    h = 1.365,
    low = -0.282;
  for (let i = 1; i < points.length - 1; i++)
    face(
      out,
      'tread',
      [G(points[0], h), G(points[i], h), G(points[i + 1], h)],
      stones[(i + 2) % stones.length],
      [0, 1, 0],
    );
  for (const [i, p] of points.entries()) {
    const q = points[(i + 1) % points.length];
    const n = [q[1] - p[1], 0, p[0] - q[0]];
    const sign = n[0] * (p[0] - center[0]) + n[2] * (p[1] - center[1]) > 0 ? 1 : -1;
    const N = n.map((x) => x * sign);
    face(out, 'stone', [G(p, low), G(q, low), G(q, h), G(p, h)], stones[i % stones.length], N);
    if (level > 0)
      for (const [j, y] of [0.12, 0.349, 0.568, 0.796, 1.001, 1.208].entries()) {
        const shift = N.map((x) => x * 0.005);
        const P = (u, y) => [
          p[0] + (q[0] - p[0]) * u + shift[0],
          y,
          p[1] + (q[1] - p[1]) * u + shift[2],
        ];
        face(
          out,
          'stone',
          [P(0.025, y), P(0.972, y + 0.017), P(0.968, y + 0.134), P(0.028, y + 0.127)],
          stones[(i + j + 2) % stones.length],
          N,
        );
      }
  }
}
function portalFrame(out, level) {
  for (const junction of frame.wallJunctions) {
    const { side: s } = junction,
      u = frame.supportXs[s > 0 ? 1 : 0];
    cheek(out, junction, level);
    for (const z of frame.supportVs) {
      box(out, 'tread', u - 0.172, u + 0.175, H, H + 0.112, z - 0.192, z + 0.193, stones[3]);
      box(
        out,
        'post',
        u - 0.13,
        u + 0.129,
        H + 0.087,
        3.312,
        z - 0.124,
        z + 0.125,
        z > 0 ? russet : aged,
        true,
      );
      if (level > 0) {
        box(out, 'timber', u - 0.176, u + 0.176, 2.95, 3.156, z - 0.194, z + 0.194, deep, true);
        box(out, 'timber', u - 0.206, u + 0.206, 3.129, 3.285, z - 0.213, z + 0.222, muted, true);
        box(out, 'timber', u - 0.194, u + 0.193, 3.272, 3.417, z - 0.268, z + 0.269, green, true);
      }
    }
    const d = s * (frame.portalHalf + 0.101);
    box(out, 'plank', d - 0.046, d + 0.047, H + 0.073, 2.801, -1.344, 1.112, deep, true);
    for (const h of [0.686, 1.302, 2.126, 2.667])
      box(out, 'timber', d - 0.066, d + 0.065, h - 0.039, h + 0.038, -1.288, 1.106, russet, true);
    if (level > 0) {
      const n = level === 1 ? 6 : 12;
      for (let i = 0; i < n; i++) {
        const x = -1.23 + (2.277 * (i + 0.5)) / n;
        face(
          out,
          'plank',
          [
            [d - s * 0.049, H + 0.106, x],
            [d - s * 0.049, H + 0.106, x + 0.008],
            [d - s * 0.049, 2.722, x + 0.008],
            [d - s * 0.049, 2.722, x],
          ],
          russet,
          [-s, 0, 0],
        );
      }
      for (const h of [0.714, 1.438, 2.132])
        box(
          out,
          'accent',
          d - 0.048,
          d + 0.047,
          h - 0.012,
          h + 0.052,
          0.858,
          0.902,
          charcoal,
          true,
        );
    }
  }
  const { beamBottom } = frame;
  for (const z of frame.supportVs) {
    const s = z > 0 ? 1 : -1;
    box(out, 'timber', -1.91, 1.927, beamBottom, 3.125, z - 0.155, z + 0.156, deep, true);
    box(out, 'timber', -2.073, 2.075, 3.119, 3.28, z - 0.207, z + 0.21, muted, true);
    box(out, 'timber', -2.261, 2.259, 3.267, 3.412, z - 0.219, z + 0.219, green, true);
    if (level > 0) {
      for (const [i, y] of [3.031, 3.153, 3.257, 3.334, 3.393].entries())
        face(
          out,
          'accent',
          [
            [-2.027, y, z + s * 0.222],
            [2.028, y, z + s * 0.222],
            [2.02, y + 0.013, z + s * 0.222],
            [-2.025, y + 0.014, z + s * 0.222],
          ],
          i % 2 ? clay : sage,
          [0, 0, s],
        );
      const n = level === 1 ? 11 : 21;
      for (let i = 0; i < n; i++) {
        const x = -2.002 + (4.006 * (i + 0.5)) / n,
          y = 3.302,
          d = z + s * 0.224;
        face(
          out,
          'accent',
          [
            [x - 0.036, y, d],
            [x, y - 0.026, d],
            [x + 0.037, y, d],
            [x, y + 0.027, d],
          ],
          i % 4 === 0 ? ochre : blue,
          [0, 0, s],
        );
        if (level > 1)
          for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
            const F = (t) => [x + 0.032 * Math.cos(t), y + 0.032 * Math.sin(t), d + s * 0.003];
            face(
              out,
              'accent',
              [[x, y, d + s * 0.003], F(a - 0.29), F(a), F(a + 0.29)],
              i % 3 ? clay : softened,
              [0, 0, s],
            );
          }
      }
    }
  }
  box(out, 'timber', -2.147, 2.16, 3.132, 3.257, -1.543, 1.539, aged, true);
  if (level > 0) {
    const n = level === 1 ? 10 : 19;
    for (let i = 0; i < n; i++) {
      const x = -2.009 + (4.013 * (i + 0.5)) / n;
      box(
        out,
        'timber',
        x - 0.024,
        x + 0.024,
        3.108,
        3.164,
        -1.546,
        1.544,
        i % 3 ? green : deep,
        true,
      );
    }
  }
}
const glyphs = [
  [
    [1, 0, 1, 9],
    [1, 0, 3.8, 0],
    [1, 2, 3.8, 2],
    [1, 4, 3.8, 4],
    [3.8, 0, 3.8, 4],
    [5.7, 0, 8.2, 0],
    [5.7, 0, 5.7, 4],
    [5.7, 2, 8.2, 2],
    [5.7, 4, 8.2, 4],
    [8.2, 0, 8.2, 8.8],
    [8.2, 8.8, 7.1, 9.4],
  ],
  [
    [2, 1, 1, 0],
    [1, 4, 2, 4],
    [2, 4, 2, 7],
    [2, 7, 0, 8.8],
    [2, 7, 4.4, 9],
    [4.4, 9, 8.9, 8.55],
    [4.4, 1, 7.7, 1],
    [5.1, 0, 5.8, 1],
    [7.8, 0, 7.2, 1.1],
    [4.1, 3, 8.3, 3],
    [4.1, 3, 4.1, 7.2],
    [8.3, 3, 8.3, 7.2],
    [4.1, 7.2, 8.3, 7.2],
    [4.1, 5, 8.3, 5],
  ],
  [
    [4.5, 0, 4.5, 4],
    [1, 1.8, 8, 1.8],
    [2.2, 4, 6.9, 4],
    [0.7, 6.25, 0, 8.35],
    [2.4, 6.3, 2.4, 8.6],
    [2.4, 8.6, 6.8, 8.6],
    [6.8, 8.6, 7, 7.25],
    [4.1, 5.3, 5.6, 6.98],
    [7.5, 5.9, 9, 7.7],
  ],
];
function plaque(out, level) {
  const x = 0.029,
    y = 3.25,
    v = 1.644;
  box(out, 'timber', x - 0.618, x + 0.617, y - 0.189, y + 0.192, v - 0.14, v - 0.031, aged, true);
  box(out, 'accent', x - 0.567, x + 0.567, y - 0.152, y + 0.157, v - 0.038, v, charcoal, true);
  if (level < 2) return;
  for (const [i, letter] of glyphs.entries())
    for (const [a, b, c, d] of letter) {
      const u = x + (i - 1) * 0.342 + 0.026 * (a - 4.5),
        w = x + (i - 1) * 0.342 + 0.026 * (c - 4.5);
      const h = y + 0.026 * (4.5 - b),
        k = y + 0.026 * (4.5 - d),
        l = Math.hypot(w - u, k - h);
      const A = (0.009 * (k - h)) / l,
        B = (0.009 * (w - u)) / l,
        z = v + 0.003;
      face(
        out,
        'accent',
        [
          [u - A, h + B, z],
          [w - A, k + B, z],
          [w + A, k - B, z],
          [u + A, h - B, z],
        ],
        softened,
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
  const n = level === 0 ? 0 : level === 1 ? 12 : level === 2 ? 23 : 29;
  const longRows = n ? ribRows(n) : uu.map((u) => [u, 0]);
  const shortRows =
    level > 1
      ? ribRows(level === 2 ? 12 : 15)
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
        [a, b, [w[0] * 2.306, 3.281, s * 1.613], [u[0] * 2.306, 3.281, s * 1.613]],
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
          [s * 2.306, 3.281, q * 1.613],
          [s * 2.306, 3.281, u * 1.613],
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
            i % 4 === 0 ? softened : sage,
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
              i % 4 === 0 ? muted : green,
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
          i % 4 === 0 ? softened : sage,
          [s, 0, 0],
        );
      }
    }
  }
}

function build(out, level) {
  threshold(out, level);
  portalFrame(out, level);
  plaque(out, level);
  canopy(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
