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
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.97 },
  yard: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const {
  axis,
  front,
  shape: { roof, pad, deck, frame, room, apron, gradePatch },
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

const sand = ['aaa082', 'a79d81', 'afa486', 'aca183'].map(rgb);
function latticePanel(out, level, a, b, y, h, at) {
  const U = (x, y, d) => [x, y, at + d];
  const orientation = [0, 0, 1];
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

function column(out, u, v, i, level) {
  const y = pad.top + 0.114;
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

function terrainBench(out, level) {
  const { us, vs, gradeSamples } = gradePatch;
  const xi =
    level === 0
      ? [0, 2, 3, 10, 17, 18, 20]
      : level === 1
        ? [0, 1, 2, 3, 6, 10, 14, 17, 18, 19, 20]
        : us.map((_, i) => i);
  const zi =
    level === 0
      ? [0, 3, 6, 8, 10, 11]
      : level === 1
        ? [0, 1, 2, 3, 5, 7, 8, 9, 10, 11]
        : vs.map((_, i) => i);
  const pt = (i, j) => [us[xi[i]], gradeSamples[zi[j]][xi[i]], vs[zi[j]]];
  for (let j = 0; j < zi.length - 1; j++) {
    for (let i = 0; i < xi.length - 1; i++) {
      face(
        out,
        'yard',
        [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)],
        sand[(i + 3 * j) % sand.length],
        [0, 1, 0],
      );
    }
  }
}

function graniteAndDeck(out, level) {
  const { half, front, back, bottom, top } = pad;
  box(out, 'tread', -half, half, bottom, top, back, front, stones[1]);
  const { x, half: stairHalf, toe, arrival, ground, top: stairTop } = apron;
  for (let i = 0; i < 2; i++) {
    const v = toe + ((arrival - toe) * i) / 2;
    const rear = toe + ((arrival - toe) * (i + 1)) / 2;
    box(
      out,
      'tread',
      x - stairHalf,
      x + stairHalf,
      ground - 0.045,
      ground + ((stairTop - ground) * (i + 1)) / 2,
      rear,
      v,
      stones[i + 2],
    );
  }
  for (const u of frame.x) {
    for (const v of [frame.front, frame.back]) {
      box(out, 'tread', u - 0.19, u + 0.188, top, top + 0.124, v - 0.166, v + 0.166, stones[3]);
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
    boards[1],
    true,
  );
  if (level === 0) return;
  for (const z of [front, back]) {
    const sign = Math.sign(z);
    const count = level > 1 ? 26 : 17;
    for (let i = 0; i < count; i++) {
      const a = -half + (2 * half * i) / count + 0.017;
      const b = -half + (2 * half * (i + 1)) / count - 0.014;
      const v = z + sign * 0.0015;
      const tint = stones[(i + (sign < 0 ? 1 : 0)) % stones.length];
      for (const [y, h] of [
        [0.015, 0.235],
        [0.243, top - 0.015],
      ]) {
        face(
          out,
          'tread',
          [
            [a, y, v],
            [b, y, v],
            [b, h, v],
            [a, h, v],
          ],
          tint,
          [0, 0, sign],
        );
      }
    }
  }
  const count = level === 1 ? 24 : 52;
  for (let i = 0; i < count; i++) {
    const a = -deck.half + (2 * deck.half * i) / count + 0.009;
    const b = -deck.half + (2 * deck.half * (i + 1)) / count - 0.008;
    const h = deck.top + 0.002;
    face(
      out,
      'timber',
      [
        [a, h, room.front + 0.016],
        [b, h, room.front + 0.016],
        [b, h, deck.front - 0.012],
        [a, h, deck.front - 0.012],
      ],
      boards[(i % 7 === 0 ? 3 : i % 3) % boards.length],
      [0, 1, 0],
    );
  }
}

function porchRails(out, lo, hi, level) {
  const y = deck.top,
    v = deck.front - 0.115;
  const posts = (x, width, bottom, height, depth = 0.055) =>
    box(
      out,
      'timber',
      x - width,
      x + width,
      y + bottom,
      y + height,
      v - depth,
      v + depth,
      boards[1],
      true,
    );
  box(out, 'timber', lo, hi, y + 0.712, y + 0.787, v - 0.087, v + 0.065, boards[2], true);
  box(out, 'timber', lo, hi, y + 0.093, y + 0.145, v - 0.071, v + 0.052, aged, true);
  for (const x of [lo + 0.062, (lo + hi) / 2, hi - 0.06]) posts(x, 0.05, 0.014, 0.731);
  const count = level < 2 ? 6 : 8;
  for (let j = 0; j < count; j++) {
    const a = lo + ((hi - lo) * j) / count,
      b = lo + ((hi - lo) * (j + 1)) / count;
    const w = a + (b - a) * 0.31;
    const x = a + (b - a) * 0.68;
    posts(w, 0.027, 0.145, 0.442, 0.033);
    posts(x, 0.027, 0.393, 0.719, 0.033);
    box(out, 'timber', w, x, y + 0.392, y + 0.443, v - 0.039, v + 0.041, boards[2], true);
    if (level > 1) {
      box(out, 'timber', a + 0.026, w, y + 0.255, y + 0.29, v - 0.035, v + 0.037, aged, true);
      box(out, 'timber', x, b - 0.023, y + 0.543, y + 0.577, v - 0.035, v + 0.037, aged, true);
    }
  }
}

function hallWalls(out, level) {
  const { x } = frame;
  const { half, front, centerFront, back, head, sill } = room;
  const base = deck.top + 0.008;
  box(out, 'cap', -half, half, base, head, back, back + 0.123, shade, true);
  for (const [i, a] of x.slice(0, -1).entries()) {
    const b = x[i + 1];
    const center = (a + b) / 2;
    const central = i === 2 || i === 3;
    const frontPlane = central ? centerFront : front;
    const width = central ? 1.82 : 1.54;
    const lo = center - width * 0.5,
      hi = center + width * 0.5;
    const headY = central ? 3.202 : 3.104;
    const panel = (a, b, y, h) => box(out, 'cap', a, b, y, h, frontPlane - 0.105, frontPlane, lime);
    panel(a, lo, base, head);
    panel(hi, b, base, head);
    panel(lo, hi, base, sill);
    panel(lo, hi, headY, head);
    box(
      out,
      'timber',
      lo - 0.061,
      hi + 0.061,
      headY - 0.025,
      headY + 0.067,
      frontPlane - 0.055,
      frontPlane + 0.035,
      boards[2],
    );
    box(
      out,
      'timber',
      lo - 0.066,
      hi + 0.066,
      sill - 0.029,
      sill + 0.05,
      frontPlane - 0.061,
      frontPlane + 0.046,
      boards[2],
    );
    box(
      out,
      'timber',
      center - 0.024,
      center + 0.024,
      sill,
      headY,
      frontPlane - 0.032,
      frontPlane + 0.022,
      aged,
    );
    for (const [l, r] of [
      [lo, center - 0.018],
      [center + 0.018, hi],
    ]) {
      const z = frontPlane + 0.007;
      const kick = sill + (central ? 0.356 : 0.258);
      latticePanel(out, level, l, r, kick, headY - 0.021, z);
      box(
        out,
        'plank',
        l,
        r,
        sill + 0.007,
        kick,
        frontPlane - 0.034,
        frontPlane + 0.021,
        boards[0],
      );
      if (level > 1) {
        face(
          out,
          'plank',
          [
            [l + 0.075, sill + 0.072, z + 0.019],
            [r - 0.069, sill + 0.072, z + 0.019],
            [r - 0.069, kick - 0.054, z + 0.019],
            [l + 0.075, kick - 0.054, z + 0.019],
          ],
          boards[2],
          [0, 0, 1],
        );
      }
    }
    if (level > 0) {
      box(
        out,
        'post',
        a - 0.052,
        a + 0.056,
        base,
        head + 0.008,
        frontPlane - 0.061,
        frontPlane + 0.011,
        boards[i % boards.length],
      );
    }
  }
  for (const sign of [-1, 1]) {
    const a = sign * (half - 0.071),
      b = a + sign * 0.115;
    box(out, 'cap', Math.min(a, b), Math.max(a, b), base, head, back, front, shade, true);
    const mid = sign < 0 ? x[2] : x[4];
    box(out, 'cap', mid - 0.047, mid + 0.047, base, head, front - 0.04, centerFront, shade, true);
    const at = sign * (half + 0.05);
    for (const y of [base + 0.153, base + 1.5, head - 0.108]) {
      box(
        out,
        'timber',
        at - 0.05,
        at + 0.05,
        y,
        y + 0.073,
        back + 0.031,
        front - 0.013,
        boards[1],
        true,
      );
    }
  }
  porchRails(out, x[0] + 0.166, x[2] - 0.17, level);
  porchRails(out, x[4] + 0.168, x[6] - 0.17, level);
}

function hallTimbers(out, level) {
  for (const [i, u] of frame.x.entries()) {
    for (const v of [frame.front, frame.back]) {
      column(out, u, v, i, level);
      box(
        out,
        'timber',
        u - 0.214,
        u + 0.214,
        frame.beam - 0.098,
        frame.beam + 0.068,
        v - 0.201,
        v + 0.199,
        boards[i % boards.length],
        true,
      );
    }
    box(
      out,
      'timber',
      u - 0.111,
      u + 0.113,
      frame.beam - 0.019,
      frame.upper - 0.06,
      frame.back - 0.104,
      frame.front + 0.17,
      boards[0],
      true,
    );
  }
  for (const v of [frame.front, frame.back]) {
    box(out, 'timber', -8.47, 8.479, frame.beam, frame.upper, v - 0.133, v + 0.163, aged, true);
  }
  box(
    out,
    'timber',
    -8.382,
    8.395,
    frame.upper - 0.065,
    frame.upper - 0.006,
    frame.back,
    frame.front,
    deep,
    true,
  );
  if (level < 2) return;
  for (let i = 0; i < 56; i++) {
    const x = -8.29 + 0.301 * i;
    box(
      out,
      'timber',
      x - 0.024,
      x + 0.024,
      frame.upper - 0.106,
      frame.upper - 0.062,
      frame.back + 0.097,
      frame.front - 0.074,
      boards[i % boards.length],
      true,
    );
  }
}
const zhai = [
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
];
const ji = [
  [
    [0.11, 0.21],
    [0.9, 0.2],
  ],
  [
    [0.51, 0.05],
    [0.49, 0.36],
  ],
  [
    [0.24, 0.36],
    [0.76, 0.36],
    [0.77, 0.83],
  ],
  [
    [0.24, 0.37],
    [0.23, 0.89],
  ],
  [
    [0.27, 0.53],
    [0.72, 0.53],
  ],
  [
    [0.26, 0.68],
    [0.72, 0.69],
  ],
  [
    [0.26, 0.84],
    [0.77, 0.84],
  ],
  [
    [0.12, 0.91],
    [0.9, 0.91],
  ],
];
const bang = [
  [
    [0.42, 0.07],
    [0.56, 0.2],
  ],
  [
    [0.08, 0.3],
    [0.9, 0.28],
  ],
  [
    [0.45, 0.31],
    [0.44, 0.55],
    [0.2, 0.88],
  ],
  [
    [0.45, 0.52],
    [0.75, 0.53],
    [0.73, 0.85],
    [0.67, 0.91],
    [0.55, 0.9],
  ],
];
const il = [
  [
    [0.23, 0.19],
    [0.76, 0.19],
    [0.75, 0.88],
    [0.23, 0.87],
    [0.23, 0.19],
  ],
  [
    [0.24, 0.52],
    [0.73, 0.53],
  ],
];
const sin = [
  [
    [0.26, 0.07],
    [0.37, 0.18],
  ],
  [
    [0.06, 0.24],
    [0.53, 0.23],
  ],
  [
    [0.15, 0.31],
    [0.21, 0.49],
  ],
  [
    [0.42, 0.29],
    [0.35, 0.47],
  ],
  [
    [0.08, 0.49],
    [0.52, 0.48],
  ],
  [
    [0.09, 0.66],
    [0.52, 0.65],
  ],
  [
    [0.29, 0.51],
    [0.28, 0.95],
  ],
  [
    [0.26, 0.69],
    [0.09, 0.9],
  ],
  [
    [0.34, 0.68],
    [0.51, 0.83],
  ],
  [
    [0.64, 0.22],
    [0.92, 0.12],
  ],
  [
    [0.65, 0.23],
    [0.66, 0.65],
    [0.56, 0.91],
  ],
  [
    [0.68, 0.45],
    [0.98, 0.44],
  ],
  [
    [0.81, 0.45],
    [0.81, 0.96],
  ],
];
function plaque(out, level, u, symbols) {
  const v = frame.front + 0.135,
    y = 3.464;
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
  const n = level === 0 ? 0 : level === 1 ? 14 : level === 2 ? 59 : 72;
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
        [a, b, [w[0] * 8.408, 3.987, s * 1.651], [u[0] * 8.408, 3.987, s * 1.651]],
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
          [s * 8.408, 3.987, q * 1.651],
          [s * 8.408, 3.987, u * 1.651],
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

function skylineWalls(out) {
  const base = deck.top;
  const walls = [
    [-8.082, -2.694, room.front],
    [-2.694, 2.814, room.centerFront],
    [2.814, 8.082, room.front],
  ];
  for (const [left, right, z] of walls)
    box(out, 'cap', left, right, base, room.head, z - 0.12, z, lime, true);
  box(out, 'cap', -8.082, 8.082, base, room.head, room.back, room.back + 0.12, shade, true);
  for (const x of [-8.082, 8.082])
    box(out, 'cap', x - 0.049, x + 0.049, base, room.head, room.back, room.front, shade, true);
  for (const [i, a] of frame.x.slice(0, -1).entries()) {
    const center = (a + frame.x[i + 1]) * 0.5;
    const z = i === 2 || i === 3 ? room.centerFront : room.front;
    box(out, 'plank', center - 0.75, center + 0.75, base + 0.108, 3.104, z, z + 0.013, boards[0]);
  }
  for (const a of frame.x)
    for (const z of [frame.front, frame.back])
      box(
        out,
        'post',
        a - 0.112,
        a + 0.112,
        pad.top + 0.09,
        frame.upper,
        z - 0.108,
        z + 0.108,
        boards[1],
        true,
      );
  for (const [lo, hi] of [
    [-8.106, -2.866],
    [2.987, 8.103],
  ]) {
    const y = deck.top,
      z = deck.front - 0.115;
    box(out, 'timber', lo, hi, y + 0.718, y + 0.784, z - 0.06, z + 0.06, boards[1], true);
    for (let i = 0; i < 7; i++) {
      const x = lo + 0.055 + ((hi - lo - 0.11) * i) / 6;
      box(
        out,
        'timber',
        x - 0.029,
        x + 0.029,
        y + 0.008,
        y + 0.722,
        z - 0.039,
        z + 0.039,
        aged,
        true,
      );
    }
  }
}
function build(out, level) {
  terrainBench(out, level);
  graniteAndDeck(out, level);
  if (level > 0) {
    hallWalls(out, level);
    hallTimbers(out, level);
  } else {
    skylineWalls(out);
  }
  plaque(out, level, -5.552, [zhai, bang, ji]);
  plaque(out, level, 5.657, [zhai, sin, il]);
  canopy(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['yard'], grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['yard'], grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['yard'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['yard'], grade: -2 });
export const buildMaster = buildCloseup;
