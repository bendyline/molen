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
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const {
  axis,
  front,
  shape: { roof, pad, deck, frame, room, stair },
} = site;
const stones = ['a9a596', '9e9988', 'bcb6a7', 'a29e90', 'aba497'].map(rgb);
const tiles = ['465569', '566475', '4e5b6d', '556374', '5c697a'].map(rgb);
const caps = ['c0bfb3', 'c8c6ba', 'b5b9b3', 'c2c4bc'].map(rgb);
const boards = ['726659', '776b5c', '8a7d6c', '766957', '7f715f'].map(rgb);
const aged = rgb('6b6051'),
  deep = rgb('4d4539'),
  lattice = rgb('7c715f'),
  grain = rgb('948a76');
const muted = aged,
  green = rgb('706758'),
  softened = rgb('8c816f'),
  sage = rgb('786d5e');
const lime = rgb('c9c5b9'),
  shade = rgb('b4b1a5'),
  dark = rgb('2c2c28'),
  ink = rgb('b6b7aa');
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
const box = (out, slot, a, b, y, h, v, w, tint, bottom = false) =>
  fbox(out, slot, F, a, b, y, h, v, w, tint, { bottom });
function face(out, slot, points, tint, direction, project) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const x = b.map((n, i) => n - a[i]);
  const y = c.map((n, i) => n - a[i]);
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
      normal.map((k) => (flip ? -k : k) / magnitude),
      order.map((i) => project(points[i])),
      tint,
    );
  } else if (d) quad4(out, slot, a, ...(flip ? [d, c, b] : [b, c, d]), tint);
  else tri(out, slot, a, ...(flip ? [c, b] : [b, c]), tint);
}

function approachApron(out) {
  const { center, half, arrival, toe, northTop, southTop, bottom } = stair;
  const a = center - half,
    b = center + half;
  const top = [
    [a, northTop, arrival],
    [b, southTop, arrival],
    [b, southTop, toe],
    [a, northTop, toe],
  ];
  const orientations = [
    [0, 0, -1],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
  ];
  face(out, 'tread', top, stones[3], [0, 1, 0]);
  for (const [i, p] of top.entries()) {
    const q = top[(i + 1) % top.length];
    const groundPoint = ([x, , z]) => [x, bottom, z];
    face(out, 'tread', [p, q, groundPoint(q), groundPoint(p)], stones[3], orientations[i]);
  }
}

function foundations(out, level) {
  const { half, front, back, bottom, top } = pad;
  box(out, 'stone', -half, half, bottom, top - 0.084, back, front, stones[0]);
  box(out, 'tread', -half, half, top - 0.096, top, back, front, stones[2]);
  approachApron(out);
  for (const [i, u] of frame.x.entries()) {
    for (const v of [frame.front, frame.back]) {
      box(
        out,
        'tread',
        u - 0.158,
        u + 0.157,
        top,
        deck.top - 0.081,
        v - 0.171,
        v + 0.168,
        stones[i % stones.length],
      );
    }
  }
  box(
    out,
    'timber',
    -deck.half,
    deck.half,
    deck.top - deck.thickness,
    deck.top,
    deck.back,
    deck.front,
    boards[2],
    true,
  );
  if (level === 0) return;
  for (let i = 0; i < 20; i++) {
    const u = -deck.half + 0.021 + i * 0.368;
    const length = Math.min(0.356, deck.half - u - 0.004);
    if (length <= 0) continue;
    face(
      out,
      'timber',
      [
        [u, deck.top + 0.001, deck.back + 0.013],
        [u + length, deck.top + 0.001, deck.back + 0.012],
        [u + length, deck.top + 0.001, deck.front - 0.01],
        [u, deck.top + 0.001, deck.front - 0.01],
      ],
      boards[i % boards.length],
      [0, 1, 0],
    );
  }
  for (let i = 0; i < 14; i++) {
    const left = -half + 0.03 + i * 0.554;
    const right = Math.min(half - 0.023, left + 0.526);
    face(
      out,
      'tread',
      [
        [left, top + 0.001, 1.665],
        [right, top + 0.001, 1.665],
        [right, top + 0.001, front - 0.014],
        [left, top + 0.001, front - 0.012],
      ],
      stones[i % stones.length],
      [0, 1, 0],
    );
  }
}

function latticePanel(out, level, a, b, y, h, at, inward = false) {
  const U = (x, y, d) => (inward ? [at + d, y, x] : [x, y, at + d]);
  const orientation = inward ? [1, 0, 0] : [0, 0, 1];
  const panel = (left, right, bottom, top, shift, tint) =>
    face(
      out,
      'plank',
      [U(left, bottom, shift), U(right, bottom, shift), U(right, top, shift), U(left, top, shift)],
      tint,
      orientation,
    );
  const width = b - a;
  panel(a, b, y, h, 0, deep);
  if (level === 0) return;
  const rim = 0.052;
  for (const x of [a, b - rim]) panel(x, x + rim, y, h, 0.006, boards[2]);
  for (const z of [y, h - rim, y + (h - y) * 0.38, y + (h - y) * 0.64])
    panel(a + rim, b - rim, z, z + rim, 0.008, lattice);
  const count = level === 1 ? 8 : level === 2 ? 14 : 19;
  for (let i = 1; i < count; i++) {
    const x = a + 0.055 + ((width - 0.11) * i) / count;
    panel(x, x + 0.01, y + rim, h - rim, 0.009, i % 6 ? lattice : grain);
    if (level > 1) {
      const z = y + rim + ((h - y - 2 * rim) * i) / count;
      panel(a + rim, b - rim, z, z + 0.009, 0.012, i % 4 ? boards[0] : grain);
    }
  }
}

function enclosedBay(out, level) {
  const {
    left: a,
    right: b,
    front: v,
    back: w,
    head,
    window: [u, q],
    door: [l, r],
  } = room;
  const y = deck.top,
    winBase = 1.098,
    winTop = 2.013;
  const frontPanel = (a, b, l, h) => box(out, 'cap', a, b, l, h, v - 0.084, v, lime);
  frontPanel(a, u, y, head);
  frontPanel(q, b, y, head);
  frontPanel(u, q, y, winBase);
  frontPanel(u, q, winTop, head);
  box(out, 'cap', a, a + 0.083, y, head, w, v, shade, true);
  box(out, 'cap', a, b, y, head, w, w + 0.09, shade, true);
  for (const [c, d] of [
    [w, l],
    [r, v],
  ])
    box(out, 'cap', b - 0.091, b, y, head, c, d, shade);
  box(out, 'cap', b - 0.09, b, 2.55, head, l, r, shade);
  latticePanel(out, level, u, q, winBase, winTop, v + 0.008);
  latticePanel(out, level, l, r, y, 2.55, b + 0.013, true);
  for (const u of [a, b]) {
    for (const z of [v - 0.012, w + 0.012])
      box(out, 'post', u - 0.047, u + 0.047, y, head + 0.021, z - 0.043, z + 0.043, boards[1]);
  }
  for (const h of [0.79, 2.073, 2.939]) {
    box(out, 'timber', a - 0.042, b + 0.043, h - 0.038, h + 0.041, v - 0.051, v + 0.025, boards[2]);
  }
  box(
    out,
    'timber',
    u - 0.063,
    q + 0.063,
    winBase - 0.051,
    winBase + 0.012,
    v - 0.041,
    v + 0.055,
    boards[0],
  );
  box(out, 'timber', b - 0.042, b + 0.033, y + 0.018, y + 0.092, l - 0.061, r + 0.063, aged);
}

function column(out, u, v, i, level) {
  const y = deck.top - 0.088;
  const count = [5, 7, 10, 13][level],
    bottomRadius = 0.133 + 0.009 * (i % 3),
    topRadius = bottomRadius * 0.88;
  const edge = (q, r, h, lean) => [u + lean + r * Math.cos(q), h, v + r * Math.sin(q)];
  for (let j = 0; j < count; j++) {
    const q = (2 * Math.PI * j) / count,
      s = (2 * Math.PI * (j + 1)) / count;
    const mid = (q + s) / 2;
    face(
      out,
      'post',
      [
        edge(q, bottomRadius, y, 0),
        edge(s, bottomRadius, y, 0),
        edge(s, topRadius, frame.beam + 0.061, 0.013),
        edge(q, topRadius, frame.beam + 0.061, 0.013),
      ],
      boards[(j % 6 === 0 ? i + 1 : i) % boards.length],
      [Math.cos(mid), 0, Math.sin(mid)],
      ([x, h, z]) => [(x - u) * -Math.sin(mid) + (z - v) * Math.cos(mid), h],
    );
  }
}

function timbers(out, level) {
  for (const [i, u] of frame.x.entries())
    for (const v of [frame.front, frame.back]) {
      column(out, u, v, i, level);
      box(
        out,
        'timber',
        u - 0.194,
        u + 0.199,
        frame.beam - 0.092,
        frame.beam + 0.07,
        v - 0.187,
        v + 0.187,
        boards[i],
        true,
      );
    }
  for (const v of [frame.front, frame.back]) {
    box(out, 'timber', -3.79, 3.792, frame.beam, frame.upper, v - 0.126, v + 0.136, aged, true);
  }
  for (const u of frame.x) {
    box(
      out,
      'timber',
      u - 0.126,
      u + 0.127,
      frame.beam - 0.005,
      frame.upper - 0.056,
      frame.back - 0.161,
      frame.front + 0.16,
      boards[1],
      true,
    );
  }
  box(out, 'timber', -3.669, 3.679, 3.237, 3.293, frame.back, frame.front, deep, true);
  if (level > 1) {
    for (let j = 0; j < 27; j++) {
      const u = -3.624 + 0.278 * j;
      box(
        out,
        'timber',
        u - 0.022,
        u + 0.022,
        3.211,
        3.239,
        frame.back + 0.08,
        frame.front - 0.081,
        boards[j % boards.length],
        true,
      );
    }
  }
}

const symbols = [
  // 齋 樂 至 are read from the right on the original sign.
  [
    [
      [0.38, 0.05],
      [0.49, 0.17],
    ],
    [
      [0.1, 0.24],
      [0.89, 0.24],
    ],
    [
      [0.27, 0.25],
      [0.37, 0.4],
      [0.16, 0.5],
    ],
    [
      [0.71, 0.25],
      [0.61, 0.4],
      [0.87, 0.5],
    ],
    [
      [0.22, 0.57],
      [0.79, 0.57],
    ],
    [
      [0.27, 0.57],
      [0.25, 0.87],
      [0.14, 0.96],
    ],
    [
      [0.73, 0.57],
      [0.75, 0.88],
      [0.66, 0.93],
    ],
    [
      [0.5, 0.65],
      [0.5, 0.93],
    ],
    [
      [0.38, 0.73],
      [0.61, 0.73],
    ],
    [
      [0.33, 0.83],
      [0.66, 0.83],
    ],
  ],
  [
    [
      [0.4, 0.1],
      [0.62, 0.1],
      [0.62, 0.45],
      [0.39, 0.45],
      [0.4, 0.1],
    ],
    [
      [0.4, 0.28],
      [0.62, 0.28],
    ],
    [
      [0.15, 0.1],
      [0.05, 0.28],
      [0.25, 0.24],
      [0.09, 0.46],
      [0.28, 0.38],
    ],
    [
      [0.77, 0.11],
      [0.69, 0.28],
      [0.89, 0.23],
      [0.73, 0.46],
      [0.93, 0.38],
    ],
    [
      [0.09, 0.61],
      [0.92, 0.61],
    ],
    [
      [0.51, 0.49],
      [0.5, 0.96],
    ],
    [
      [0.47, 0.65],
      [0.14, 0.91],
    ],
    [
      [0.55, 0.65],
      [0.85, 0.91],
    ],
  ],
  [
    [
      [0.13, 0.18],
      [0.88, 0.18],
    ],
    [
      [0.47, 0.2],
      [0.24, 0.45],
      [0.75, 0.4],
    ],
    [
      [0.6, 0.26],
      [0.82, 0.48],
    ],
    [
      [0.5, 0.49],
      [0.5, 0.87],
    ],
    [
      [0.22, 0.63],
      [0.77, 0.63],
    ],
    [
      [0.08, 0.88],
      [0.92, 0.88],
    ],
  ],
];
function plaque(out, level) {
  const u = -0.305,
    v = frame.front + 0.135,
    y = 2.699;
  box(out, 'timber', u - 0.485, u + 0.481, y - 0.008, y + 0.365, v - 0.077, v, aged, true);
  box(out, 'accent', u - 0.462, u + 0.462, y + 0.012, y + 0.344, v - 0.007, v + 0.006, dark, true);
  if (level === 0) return;
  for (const [i, strokes] of symbols.entries())
    for (const stroke of strokes) {
      for (const [j, [x, z]] of stroke.slice(0, -1).entries()) {
        const [q, t] = stroke[j + 1];
        const point = (x, h) => [
          u - 0.424 + i * 0.293 + 0.249 * x,
          y + 0.31 - h * 0.258,
          v + 0.008,
        ];
        const a = point(x, z),
          b = point(q, t);
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          inv = 0.01 / Math.hypot(dx, dy);
        const shift = ([x, y, z], s) => [x - s * dy * inv, y + s * dx * inv, z];
        face(out, 'accent', [shift(a, -1), shift(b, -1), shift(b, 1), shift(a, 1)], ink, [0, 0, 1]);
      }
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
  const n = level === 0 ? 0 : level === 1 ? 16 : level === 2 ? 33 : 40;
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
        [a, b, [w[0] * 3.786, 3.214, s * 1.656], [u[0] * 3.786, 3.214, s * 1.656]],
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
          [s * 3.786, 3.214, q * 1.656],
          [s * 3.786, 3.214, u * 1.656],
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
      const r = level === 1 ? 0.087 : 0.073,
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
  foundations(out, level);
  enclosedBay(out, level);
  timbers(out, level);
  plaque(out, level);
  canopy(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
